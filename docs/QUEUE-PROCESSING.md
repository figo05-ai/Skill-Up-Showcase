# Queue and Background Processing

This document describes the asynchronous processing found in the production Laravel application. It
distinguishes confirmed production behavior from local/testing fallbacks.

## 1. Queue configuration

| Item | Evidence | Status |
|---|---|---|
| Laravel Queue | `composer.json`, `config/queue.php` | Implemented |
| Production connection | Redis-backed queues + Laravel Horizon | Owner-confirmed |
| Local/testing fallback | Database/sync driver | `config/queue.php`, `.env.example`, `phpunit.xml` |
| Redis/Horizon | Horizon 5.48.3 | Production queue backend |
| Failed-job store | Database (`failed_jobs`) | Configured |
| Worker topology | Not documented | Infrastructure detail intentionally omitted |

Production background processing uses **Redis-backed queues and Laravel Horizon**. The checked-in
example environment and test configuration use database/sync drivers for local execution; those are
not the production topology.

## 2. Jobs

| Job | Purpose | Queue behavior |
|---|---|---|
| `GenerateCompanyReportsJob` | Build company XLSX + attendance/task/performance PDFs | `ShouldQueue`, `ShouldBeUnique`, timeout 600s, unique for 60s |
| `GenerateCertificatesJob` | Render certificate PDFs in batches and build a ZIP | `ShouldQueue`, timeout 1800s, one try, batch chaining |

## 3. Dispatch lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Model as Eloquent model
    participant Observer
    participant Queue as Queue backend
    participant Worker
    participant Job
    participant Storage

    Model->>Observer: created / updated / deleted
    Observer->>Queue: dispatch report job
    Queue->>Worker: reserve job
    Worker->>Job: handle()
    Job->>Storage: write report/certificate artifacts
    Job->>Queue: optionally dispatch next batch
    Job-->>Worker: success or failure
```

Report jobs are dispatched by `UserObserver`, `AttendanceObserver`, and `TaskObserver` when the
affected user belongs to a client. Certificate jobs are dispatched by `CertificateService` after a
validated start request.

## 4. Report generation

`GenerateCompanyReportsJob`:

1. loads the client and period;
2. skips regeneration when the expected files already exist and force is false;
3. writes an XLSX export through maatwebsite/excel;
4. renders attendance, detailed-attendance, task, and performance PDFs through mPDF, with DomPDF as a
   fallback;
5. writes files to private application storage;
6. uses a unique id per client/year/month to suppress duplicate queued work.

A batch report command can iterate all clients and periods; it invokes the job handler directly rather
than dispatching each job. Report downloads in the controller are synchronous.

## 5. Certificate generation

`GenerateCertificatesJob`:

- reads the operation state and payload from private storage;
- takes an exclusive lock so two workers cannot process the same operation;
- renders a batch of certificates (default batch size 100);
- updates progress after each batch;
- dispatches a fresh job for the next batch;
- creates a ZIP only when the count matches the expected total;
- removes the source spreadsheet, payload, and per-certificate files after zipping;
- marks the operation `failed` and reports the exception on error.

`CertificateService` dispatches the job and, when configured or when no worker appears active, starts a
controlled fallback runner so the HTTP request can return while work continues. The implementation is
designed with a fallback for environments where a persistent worker may not be running.

## 6. Workers and scheduling

Confirmed configuration/commands include:

- a queue worker path via Laravel Queue and Horizon;
- scheduled certificate cleanup and certificate queue draining;
- `withoutOverlapping()` on the scheduled certificate commands;
- a certificate batch command that drains the queue with a bounded runtime.

The actual production worker count, supervisor, process manager, and cron cadence are deployment
details and are not published.

## 7. Retry and failure handling

| Concern | Behavior |
|---|---|
| Report job uniqueness | Unique per client/year/month for 60 seconds |
| Report timeout | 600 seconds |
| Certificate timeout | 1800 seconds |
| Certificate retries | 1 try |
| Certificate failure | Catch, mark operation failed, clean partial artifacts, report exception |
| Certificate concurrency | Lock file around the operation |
| Failed jobs | Laravel failed-job table |
| Cleanup | Scheduled removal of expired certificate operations |

## 8. Artifact storage and delivery

- Reports and certificate operations are written to private application storage, not the public web
  root.
- Certificate downloads use short-lived signed URLs and are scoped to the requesting user.
- A successful certificate download can remove the private operation; a separate cleanup command
  removes expired operations after the configured TTL.
- Report downloads serve existing generated files or render synchronously.

## 9. Synchronous vs asynchronous

| Operation | Execution |
|---|---|
| Login, CRUD, validation | Synchronous HTTP |
| Report PDF/XLSX download | Synchronous controller render |
| Report pre-generation via observers | Asynchronous job |
| Batch report command | Synchronous command loop invoking job logic |
| Certificate inspect/start | Synchronous validation + queued job dispatch |
| Certificate batch rendering | Asynchronous job/batches, with a controlled fallback runner |
| Certificate status/download | Synchronous HTTP over completed artifacts |
| System logs | Synchronous observer writes |

## 10. Explicit non-claims

- No email, SMS, payment, or external document-delivery job was confirmed.
- No separate message broker or microservice worker was found.
- Worker counts, supervisor layout, and infrastructure topology are not documented.
- The public showcase has **no queue or worker**; its bulk certificate progress is a browser-side
  simulation.
