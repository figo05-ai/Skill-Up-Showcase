# Business Logic and Domain Workflows

This document describes workflows confirmed in the production source. Each workflow lists the
business objective, user action, validation, backend processing, database effect, and result.

## 1. Employee management

**Objective:** maintain the employee directory and employee profile data used by attendance, tasks,
reports, and certificates.

**User action:** an admin creates or edits an employee from the production SPA.

**Validation:** `StoreUserRequest` / `UpdateUserRequest` validate name, email uniqueness, phone
pattern, role/status enums, client existence, dates, and numeric fields.

**Processing:**

1. The request passes Sanctum authentication and the admin role middleware.
2. The controller delegates to `UserService`.
3. The model is created or updated.
4. `UserObserver` normalizes whitespace and known job-title spelling, applies a default monthly-hours
   value when absent, writes a system log, and dispatches a company report refresh when the employee
   belongs to a client.

**Database effect:** insert/update in `users`; insert in `system_logs`; queue a report job.

**Result:** the API returns the transformed user resource; the SPA refreshes the directory/profile.

## 2. Attendance processing

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin or staff
    participant SPA
    participant API as AttendanceController
    participant Request as Attendance Request
    participant Service as AttendanceService
    participant Model as Attendance
    participant Observer as AttendanceObserver
    participant DB

    Admin->>SPA: create/edit attendance
    SPA->>API: request + Bearer token
    API->>Request: validate user/date/check-in/out
    Request-->>API: valid or 422
    API->>Service: create/update
    Service->>Model: persist attendance
    Model->>DB: insert/update
    Model->>Observer: created/updated
    Observer->>DB: system log
    Observer->>DB: queue company report job
    API-->>SPA: attendance resource
```

**Objective:** record daily check-in/check-out and work hours for employees.

**Validation:** user existence, date fields, checkout not before check-in, non-negative work hours.

**Scoping:** non-admin listing is restricted to the authenticated user's records; admins can list all.

**Additional operations:** the attendance controller exposes range seeding and range deletion for
administrative operational data. The seeder skips Friday/Saturday, avoids duplicate dates per user,
and can regenerate company reports for affected months.

**Database effect:** `attendances` rows; `system_logs`; queued report job.

## 3. Task management

**Objective:** assign work, track status/progress, and support task reporting.

**User action:** create, assign, update status/progress, or delete a task.

**Validation:** title required, status in `todo | in-progress | completed`, progress 0–100, assignee
must exist, deadline date.

**Processing:**

1. `TaskController` passes the validated payload to `TaskService`.
2. The service stamps `created_by` on creation and persists the task.
3. `TaskObserver` writes a system log and dispatches a report refresh for the assignee's client.
4. Non-admin listings are scoped to tasks assigned to or created by the user; admin listings are not.

**Database effect:** `tasks`; `system_logs`; queued report job.

**Result:** task resource with assignee/creator relationships and progress.

## 4. Client management

**Objective:** maintain client/company accounts used to group employees and reports.

**User action:** create, edit, or delete a client.

**Validation:** name required, email uniqueness, phone pattern, optional commercial/labor fields.

**Processing:** controller → `ClientService` → model; `ClientObserver` writes an audit log.

**Database effect:** `clients`; `system_logs`.

**Result:** client resource; employees can be linked to the client.

## 5. Report generation

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant SPA
    participant Report as ReportController
    participant DB
    participant Job as GenerateCompanyReportsJob
    participant Excel as Excel export
    participant PDF as mPDF/DomPDF
    participant Storage

    Admin->>SPA: choose client + period + report type
    SPA->>Report: request report
    Report->>DB: load client, employees, attendance/tasks
    alt no period data
        Report->>DB: seed attendance/tasks for the period
    end
    Report->>PDF: render report view
    PDF-->>SPA: PDF download
    Note over Job: Observers can pre-generate reports asynchronously
    Job->>DB: load company period data
    Job->>Excel: create XLSX
    Job->>PDF: create attendance/task/performance PDFs
    Job->>Storage: write generated files
```

**Objective:** produce attendance, detailed-attendance, task, and performance reports as PDF/XLSX.

**Paths:**

- **Synchronous download:** the controller loads the requested period, seeds missing data when needed,
  renders a report view, and returns a PDF/Excel download.
- **Asynchronous pre-generation:** `GenerateCompanyReportsJob` builds an XLSX and four PDFs into
  private storage. Observers dispatch it after user/attendance/task changes for the affected client
  and month.
- **Batch command:** a console command iterates clients and periods, invoking the report job.

**Validation:** report type and client/period inputs; invalid report types return `400`.

**Storage:** generated files are private application storage; download routes serve existing files.

**Result:** a downloadable report or a cached file for later retrieval.

## 6. Certificate generation

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant SPA
    participant API as CertificateController
    participant Service as CertificateService
    participant Reader as SpreadsheetReader
    participant Store as OperationStore
    participant Job as GenerateCertificatesJob
    participant Renderer as PhpCertificateRenderer
    participant Storage

    Admin->>SPA: upload employee XLSX
    SPA->>API: inspect file
    API->>Reader: parse sheet + validate columns
    Reader-->>API: employees + row errors
    API->>Store: create private operation
    API-->>SPA: operation id + employees
    Admin->>SPA: start generation (program/dates/hours)
    SPA->>API: start
    API->>Store: mark queued + payload
    API->>Job: dispatch
    Job->>Store: lock + read state
    Job->>Renderer: render PDF batch
    Renderer->>Storage: write certificate PDFs
    Job->>Store: update progress / completed
    Job->>Storage: create ZIP
    Admin->>SPA: poll status + download
```

**Objective:** generate training certificates for a list of employees from an Excel roster.

**Workflow:**

1. Admin uploads an XLSX/XLS file. The reader selects the expected sheet (or first sheet), requires
   employee-name and identity columns, preserves leading zeroes, and reports row errors.
2. The operation is stored in a private per-user directory with a status file.
3. Start validates program name, date order, and positive hours, writes a payload, marks the operation
   queued, and dispatches the certificate job.
4. The job processes a configurable batch, renders A4-landscape PDFs with mPDF and embedded Arabic
   fonts, updates progress, chains the next batch, and creates a ZIP when complete.
5. The admin polls status, obtains a short-lived signed download link, and downloads the ZIP.
6. Download/cancel removes the private operation; expired operations are cleaned hourly.

**Validation:** admin-only access, XLSX/XLS and size limit, required columns, date ordering, positive
hours, operation ownership.

**Database effect:** certificate generation is file-based; no certificate table is used. The queue and
system logs provide operational traces.

## 7. System logs

- Observers write `system_logs` on user, client, task, and attendance events.
- Logs record the action, performer, target user where applicable, and timestamp.
- Admin-only endpoints list logs with pagination and per-user history.
- The log is an operational audit trail, not an immutable compliance ledger.

## 8. Explicitly out of scope

The inspected production code does not establish a complete payroll, banking, biometric, email/SMS,
or document-management workflow. The public showcase's Kanban board, attendance editing, certificate
studio, and organization workspace are independent demonstration workflows, not production claims.
