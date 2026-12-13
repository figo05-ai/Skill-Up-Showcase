# Production System Architecture

This document describes the **original production Skill-Up platform** at a sanitized engineering level.
The production source is private and was inspected read-only; it is not included in this repository.
The public showcase is a separate implementation documented in
[Frontend Architecture](FRONTEND-ARCHITECTURE.md) and [Demo Boundaries](demo-boundaries.md).

## 1. Verified technology baseline

| Layer | Technology | Evidence |
|---|---|---|
| Backend framework | Laravel 13.24.0 (constraint `^13.8`) | `composer.json`, `composer.lock` |
| Language | PHP `^8.3` | `composer.json`; live response reports PHP 8.5.x |
| API authentication | Laravel Sanctum 4.3.3 | `composer.json`, `config/sanctum.php`, `AuthService` |
| Queue tooling | Redis-backed Laravel Queue + Horizon 5.48.3 (production) | Owner-confirmed; `composer.json`, `config/queue.php`, `config/horizon.php` |
| PDF | mPDF (`carlos-meneses/laravel-mpdf`), DomPDF fallback | `composer.json`, `ReportController`, `PhpCertificateRenderer` |
| Spreadsheets | maatwebsite/excel 4.0.2, PhpSpreadsheet 5.9.0 | `composer.json`, `AttendanceExport`, certificate reader |
| Production frontend | React 19.2.8, React Router 7.18.2, Vite 8.2.0, Tailwind CSS 4.3.3, Axios 1.19.0 | `package-lock.json`, `resources/js` |
| Frontend delivery | Laravel Blade shell + Vite assets | `resources/views/app.blade.php`, `vite.config.js` |
| Production database | MySQL | Owner-confirmed; MySQL-specific code paths |
| Testing/local database | SQLite (not production) | `config/database.php`, `.env.example`, `phpunit.xml` |

## 2. System context

```mermaid
flowchart TB
    subgraph Client["Browser"]
        SPA["React 19 SPA<br/>Vite build"]
        Store[("localStorage<br/>token + cached user")]
    end

    subgraph Laravel["Laravel application"]
        Web["Web routes<br/>Blade shell + SPA fallback"]
        API["API routes<br/>/api"]
        Auth["Sanctum authentication<br/>role middleware"]
        Requests["Form Requests<br/>validation"]
        Controllers["API controllers"]
        Services["Service classes<br/>business rules"]
        Models["Eloquent models"]
        Observers["Model observers<br/>logs + report dispatch"]
        Resources["API Resources<br/>response envelope"]
    end

    subgraph Data["Data and asynchronous work"]
        DB[("MySQL production<br/>SQLite testing only")]
        Queue[("Redis + Laravel Horizon<br/>production queue")]
        Worker["Queue worker / scheduler"]
        Files[("Private application storage<br/>reports + certificate artifacts")]
    end

    SPA <--> Store
    SPA -->|same-origin /api| API
    Web --> SPA
    API --> Auth --> Requests --> Controllers --> Services --> Models --> DB
    Models --> Observers
    Observers --> DB
    Observers -->|dispatch jobs| Queue
    Services -->|dispatch jobs| Queue
    Queue --> Worker
    Worker --> Files
    Worker --> DB
    Controllers --> Resources --> SPA
```

## 3. Frontend/backend separation

- The production frontend is a React single-page application built with Vite.
- Laravel serves the SPA shell from a Blade view and exposes JSON APIs under `/api`.
- The SPA calls the API on the same origin with Axios and a Bearer token.
- The production frontend is **not** Next.js and is **not** the public showcase implementation.
- The public showcase is a separate React/TypeScript SPA with synthetic data and no API.

## 4. Application layers

| Layer | Responsibility | Examples |
|---|---|---|
| Routing | Web SPA fallback and API resource groups | `routes/web.php`, `routes/api.php` |
| Middleware | Sanctum authentication and role checks | `auth:sanctum`, `role:admin`, `CheckRole` |
| Validation | Request-shape and field validation | `app/Http/Requests/**` |
| Controllers | HTTP orchestration and response shaping | Auth, User, Client, Task, Attendance, Report, Certificate, SystemLog |
| Services | Business operations and query scoping | `app/Services/**`, bound through interfaces |
| Models | Eloquent persistence and relationships | `User`, `Client`, `Task`, `Attendance`, `JobTitle`, `SystemLog` |
| Observers | Audit logging and report-job dispatch | `UserObserver`, `ClientObserver`, `TaskObserver`, `AttendanceObserver` |
| Jobs | Asynchronous reports and certificate batches | `GenerateCompanyReportsJob`, `GenerateCertificatesJob` |
| Resources | JSON transformation and envelope | `UserResource`, `TaskResource`, `ApiResponse` |

## 5. API communication

- The SPA uses a relative `/api` base URL.
- Axios attaches `Authorization: Bearer <token>` from `localStorage`.
- Request payloads are normalized from camelCase to snake_case for Laravel.
- Responses are unwrapped from the `{ status, message, data }` envelope.
- A `401` response clears local credentials and redirects to `/login`.
- See [API Design](API-DESIGN.md) for the sanitized request/response model.

## 6. Authentication and authorization boundaries

- Login validates email/password, checks the account's `allow_login` flag, and issues a Sanctum
  personal access token.
- Protected API routes use `auth:sanctum`.
- Admin operations are guarded by `role:admin` middleware.
- Staff data visibility is partially scoped in services (own attendance; assigned/created tasks).
- Certificate operations are scoped by user id and signed download links.
- The frontend token guard and role-dependent UI are convenience controls, not the server boundary.
- See [Authentication](AUTHENTICATION.md) and [Authorization](AUTHORIZATION.md).

## 7. Background processing

- Report and certificate generation use Laravel queue jobs.
- Observers dispatch company report jobs after user, attendance, and task changes.
- Certificate generation dispatches a job, supports batching, and has a fallback path for hosts
  without an active worker.
- Scheduled commands clean expired certificate operations and drain certificate batches.
- See [Queue Processing](QUEUE-PROCESSING.md).

## 8. External integrations

Confirmed libraries/engines:

- mPDF and DomPDF for PDF rendering;
- maatwebsite/excel and PhpSpreadsheet for XLSX generation/reading;
- ZipArchive for certificate archives.

No confirmed payment, banking, email, SMS, biometric, payroll, or document-management integration was
found in the inspected application. A report-email route exists but returns a stub response; it is not
documented as a working delivery integration.

## 9. Deployment model (high level)

- A single Laravel deployment serves the SPA shell, API, and Vite-built assets.
- Queue workers and scheduled commands run alongside the application.
- Reports and certificate artifacts are written to private application storage.
- The public production endpoint is <https://skillup01.com> (verified HTTPS 200).
- Internal hostnames, IP addresses, server paths, credentials, and operational procedures are
  intentionally omitted.

## 10. Confirmed architecture and boundaries

| Area | Status |
|---|---|
| Laravel monolith, React SPA, same-origin API | Verified in source |
| Sanctum token auth, role middleware, service layer, observers, jobs | Verified in source |
| MySQL as production database | Owner-confirmed |
| Redis-backed queues + Laravel Horizon in production | Owner-confirmed |
| Worker counts, supervisors, and infrastructure topology | Not documented |
| Microservices, external message broker, payment/email integrations | Not found |
| Public production URL | Verified HTTPS 200 and page title |

See [Backend Architecture](BACKEND-ARCHITECTURE.md), [Database Architecture](DATABASE-ARCHITECTURE.md),
and [Business Logic](BUSINESS-LOGIC.md) for the next level of detail.
