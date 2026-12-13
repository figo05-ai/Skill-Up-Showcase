# Backend Architecture

This document describes the Laravel backend of the original production Skill-Up platform. The source
is private and was inspected read-only; no production source is published here.

## 1. Runtime and structure

| Item | Value |
|---|---|
| Framework | Laravel 13.24.0 |
| PHP constraint | `^8.3` |
| API auth | Sanctum 4.3.3 |
| Queue tooling | Redis-backed Laravel Queue + Horizon 5.48.3 (production) |
| PDF | mPDF, DomPDF fallback |
| Spreadsheets | maatwebsite/excel, PhpSpreadsheet |
| Production DB | MySQL |
| Testing/local DB | SQLite (not production) |

The application is a conventional Laravel monolith. There is no separate backend service or
microservice boundary.

```text
app/
├── Console/Commands/       # report and certificate operations
├── Exports/                # Excel export classes
├── Http/
│   ├── Controllers/Api/    # auth, users, clients, tasks, attendance,
│   │                       # reports, certificates, system logs, job titles
│   ├── Middleware/         # CheckRole
│   ├── Requests/           # Form Request validation
│   ├── Resources/          # API transformations
│   └── Responses/          # ApiResponse envelope
├── Interfaces/             # service contracts
├── Jobs/                   # report and certificate jobs
├── Models/                 # Eloquent models
├── Observers/              # audit logs + report dispatch
├── Providers/              # bindings, observers, Horizon/Telescope gates
└── Services/               # business operations
```

## 2. Request lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Client as React SPA
    participant Route as API route
    participant Auth as Sanctum + role middleware
    participant Request as Form Request
    participant Controller
    participant Service
    participant Model as Eloquent model
    participant Observer
    participant Resource as API Resource

    Client->>Route: HTTP request + Bearer token
    Route->>Auth: authenticate / authorize
    Auth-->>Route: user or 401/403
    Route->>Request: validate payload
    Request-->>Route: validated data or 422
    Route->>Controller: invoke action
    Controller->>Service: business operation
    Service->>Model: query / create / update
    Model->>Observer: created / updated / deleted
    Observer-->>Model: audit log + queued report job
    Service-->>Controller: model / result
    Controller->>Resource: transform
    Resource-->>Client: { status, message, data }
```

## 3. Controllers

| Controller | Responsibility |
|---|---|
| `AuthController` | Login, credential validation, token issuance |
| `UserController` | Employee/admin CRUD, bulk creation, listing by type |
| `ClientController` | Client CRUD |
| `TaskController` | Task CRUD, assignment, creator stamping |
| `AttendanceController` | Attendance CRUD, date-range seeding/deletion |
| `JobTitleController` | Job-title catalogue and task templates |
| `ReportController` | Attendance/task/performance report downloads, generated-file delivery |
| `CertificateController` | Excel inspection, generation start/status, download/link/cancel |
| `SystemLogController` | Admin audit-log listing and per-user history |

Controllers are thin: they validate through Form Requests, delegate to services, and shape responses
through `ApiResponse` and API Resources.

## 4. Validation

Validation is implemented with Laravel Form Requests under `app/Http/Requests`.

Confirmed rules include:

- login: required email, required password, minimum length;
- users: name required, email uniqueness, phone pattern, role/status enums, foreign client existence;
- clients: name required, email uniqueness, phone pattern;
- tasks: title required, status enum, progress 0–100, assignee existence;
- attendance: user existence, date fields, checkout not before check-in, non-negative hours;
- certificates: admin authorization, XLSX/XLS upload, 10 MB limit, UUID operation id, date ordering,
  positive hours.

Most business Form Requests return `true` from `authorize()` and rely on route middleware for access
control. Certificate requests additionally check the admin role inside `authorize()`.

## 5. Services and interfaces

A service layer is present and confirmed:

- `app/Interfaces/*` defines contracts for auth, user, client, task, attendance, and system-log
  operations.
- `app/Services/*` implements those contracts.
- `AppServiceProvider` binds each interface to its implementation.
- Certificate services (`CertificateService`, `CertificateGenerator`, `CertificateOperationStore`,
  `CertificateSpreadsheetReader`, `PhpCertificateRenderer`) are concrete classes used directly.

There is **no repository pattern** in the inspected code. Services use Eloquent models and, in report
queries, the query builder directly.

## 6. Models and Eloquent relationships

| Model | Relationships / role |
|---|---|
| `User` | belongs to `Client`; has many attendances, assigned tasks, created tasks, system logs |
| `Client` | has many users |
| `Task` | belongs to assignee (`assigned_to`) and creator (`created_by`) |
| `Attendance` | belongs to user |
| `SystemLog` | belongs to performer and target user |
| `JobTitle` | catalogue record with a JSON task list; no Eloquent relation to users |

`User` uses Laravel's `#[Fillable]` and `#[Hidden]` attributes, hashed password casting, Sanctum
tokens, and the `allow_login` flag.

## 7. Middleware and authorization

- `auth:sanctum` protects the main API group.
- `role:admin` protects users, system logs, and certificate operations.
- `CheckRole` returns `401` when unauthenticated and `403` when the role is not allowed.
- Service-level scoping:
  - attendance listing: non-admin users see only their own records;
  - task listing: non-admin users see tasks assigned to or created by them;
  - clients: authenticated users can list/create/update/delete;
  - users and system logs: admin-only routes.
- No domain Policies or Gates were found; only Horizon/Telescope access gates exist.
- Certificate ownership is enforced through per-user operation paths and signed download URLs.

See [Authorization](AUTHORIZATION.md) for the complete model and its limits.

## 8. Observers

`AppServiceProvider` registers four observers:

| Observer | Effects |
|---|---|
| `UserObserver` | Normalizes names/job titles, applies default monthly hours, writes system log, dispatches company report job when the user belongs to a client |
| `ClientObserver` | Writes system log on create/update/delete/restore/force-delete |
| `TaskObserver` | Writes system log, dispatches company report job for the assignee's client |
| `AttendanceObserver` | Writes system log, dispatches company report job for the user's client/month |

Observers provide audit and report-refresh side effects. They are not a replacement for domain
events; no `Events/Listeners` directory was found.

## 9. Error handling

- `bootstrap/app.php` renders JSON errors for `api/*`.
- `401`, `404`, `422`, and `500` responses use a consistent `status/message/data` envelope.
- Validation errors are returned as `422` with field errors.
- `UserController` translates common database exceptions into user-facing Arabic messages.
- Controllers return explicit `404` responses when a service lookup returns null.

## 10. Transactions and persistence boundaries

- No explicit `DB::transaction(...)` usage was found in the inspected application code.
- Most writes are single Eloquent create/update/delete operations.
- Report generation writes files and DB reads without a surrounding transaction.
- Certificate operation state is stored in private files; state updates use a temporary file plus
  rename, and the job uses a lock file to prevent concurrent batches.
- This is an honest description of the implementation, not a claim of distributed consistency.

## 11. Confirmed patterns and non-patterns

| Pattern | Status |
|---|---|
| MVC controllers + Eloquent models | Confirmed |
| Service layer with interfaces and container bindings | Confirmed |
| Form Request validation | Confirmed |
| Model observers | Confirmed |
| Queued jobs | Confirmed |
| Repository pattern | Not found |
| Domain events/listeners | Not found |
| Policy/Gate-based domain authorization | Not found |
| API versioning / OpenAPI specification | Not found |
| Explicit multi-statement DB transactions | Not found |

## 12. Related documents

- [Production Architecture](PRODUCTION-ARCHITECTURE.md)
- [API Design](API-DESIGN.md)
- [Database Architecture](DATABASE-ARCHITECTURE.md)
- [Authentication](AUTHENTICATION.md)
- [Authorization](AUTHORIZATION.md)
- [Business Logic](BUSINESS-LOGIC.md)
- [Queue Processing](QUEUE-PROCESSING.md)
