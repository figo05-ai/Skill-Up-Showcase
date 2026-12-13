# Database Architecture

This document describes the sanitized data model of the production Skill-Up platform. It contains no
records, personal data, credentials, or sensitive column values.

## 1. Database engine

| Environment | Engine | Evidence |
|---|---|---|
| Production | MySQL | Owner-confirmed; MySQL-specific code paths |
| Testing/local-only | SQLite | `config/database.php`, `.env.example`, `phpunit.xml` |
| Automated tests | SQLite in-memory | `phpunit.xml` |

Production uses MySQL. SQLite is used exclusively for local development and automated tests; it is not
a production database.

## 2. Core entities

| Entity | Purpose |
|---|---|
| `users` | Employees and administrative users; includes role, status, job title, client link |
| `clients` | Client/company accounts |
| `tasks` | Work items with assignee, creator, status, progress, deadline |
| `attendances` | Daily attendance per user with check-in/check-out and work hours |
| `job_titles` | Job-title catalogue with a JSON task template |
| `system_logs` | Audit records for user/client/task/attendance actions |
| `personal_access_tokens` | Sanctum API tokens |
| `jobs`, `failed_jobs`, `job_batches` | Queue persistence |
| `cache`, `cache_locks` | Framework cache |
| `sessions` | Database session storage |
| `telescope_entries*` | Development/observability storage |

## 3. Sanitized ER diagram

```mermaid
erDiagram
    CLIENT ||--o{ USER : employs
    USER ||--o{ ATTENDANCE : records
    USER ||--o{ TASK : assigned_to
    USER ||--o{ TASK : created_by
    USER ||--o{ SYSTEM_LOG : performer
    USER ||--o{ SYSTEM_LOG : target

    CLIENT {
        bigint id PK
        string name
        string email UK
        string phone
        string address
        string personal_id
        string commercial_record
        string labor_office_number
    }

    USER {
        bigint id PK
        string name
        string email UK
        string personal_email UK
        string password
        string role
        string phone
        string job_title
        string department
        string status
        bigint client_id
        boolean allow_login
        date joining_date
        int monthly_work_hours
        int attendance_percentage
    }

    ATTENDANCE {
        bigint id PK
        bigint user_id
        date date
        time check_in
        time check_out
        int work_hours
        string status
    }

    TASK {
        bigint id PK
        string title
        text description
        string status
        decimal progress_percentage
        date deadline
        bigint assigned_to
        bigint created_by
    }

    JOB_TITLE {
        bigint id PK
        string title UK
        json tasks
    }

    SYSTEM_LOG {
        bigint id PK
        string action
        text details
        bigint performed_by
        bigint user_id
        string ip_address
    }
```

`JOB_TITLE` is a standalone catalogue. `users.job_title` is a string and does not declare an Eloquent
relationship or database foreign key to `job_titles`.

## 4. Keys, uniqueness, and indexes

Confirmed constraints and indexes:

- `users.id`, `clients.id`, `tasks.id`, `attendances.id`, `job_titles.id`, `system_logs.id` primary keys;
- unique `users.email`, `users.personal_email`, `clients.email`, `job_titles.title`;
- unique `personal_access_tokens.token`;
- primary key `sessions.id`; index on `sessions.user_id` and `sessions.last_activity`;
- cache key uniqueness;
- queue job tables created by the standard Laravel migrations.

Relationships are expressed through Eloquent and application checks; the baseline migration defines
numeric relation columns. Attendance seeding checks for an existing user/date row before creating a
new record.

## 5. Relationships

| Relationship | Cardinality | Enforcement |
|---|---|---|
| Client → users | one-to-many | Eloquent `Client::users` / `User::client` |
| User → attendances | one-to-many | Eloquent `User::attendances` |
| User → assigned tasks | one-to-many | `Task::assignee` via `assigned_to` |
| User → created tasks | one-to-many | `Task::creator` via `created_by` |
| User → system logs | one-to-many | `SystemLog::performer` / `targetUser` |
| Job title → users | none | `users.job_title` string catalogue lookup |

Tasks do not store a `client_id`; company reporting derives the client through the assignee's
`client_id`.

## 6. Transactions and write boundaries

- No explicit `DB::transaction(...)` usage was found in the inspected application code.
- Most writes are single-model create/update/delete operations.
- Observers add audit logs and queue report jobs after model events.
- Certificate operation state is file-based, with temp-file/rename writes and a lock file around
  batch generation.
- Report generation reads database data and writes PDF/XLSX files outside a DB transaction.

These are implementation facts, not a claim of full transactional integrity.

## 7. Data consistency considerations

- Observers keep an audit trail and trigger report refresh jobs.
- Seeders generate attendance/task data for empty report periods.
- Report jobs are unique per client/year/month for a short window and can skip existing files.
- Certificate operations use per-user private directories, a status file, and cleanup TTL.
- Legacy migrations rename camelCase columns to Laravel conventions and add auth/session tables.
- Application-level checks and Eloquent relationships are central to consistency.

## 8. Modeling decisions

| Decision | Effect |
|---|---|
| One `users` table for employees and admins | Role/status/allow_login distinguish access; employee profile fields live on the same record |
| `clients` as company accounts | Employees link to a client; reports and company views group by client |
| Job titles as a separate catalogue | Task templates are reusable; the user's title remains a string snapshot |
| Tasks store assignee and creator | Supports both ownership and audit views |
| Attendance is a daily row | Reports aggregate by user/month; work hours are stored |
| System logs are observer-driven | Audit coverage follows model events rather than explicit controller calls |
| Queue/cache/session tables exist in the framework schema | Production queue processing uses Redis + Horizon; session/cache topology is not documented |

## 9. Schema evolution

The migration history includes:

1. a baseline creation of users, clients, tasks, attendances, and system logs;
2. a legacy rename/fix migration converting camelCase columns to snake_case and adding auth/session
   tables;
3. Sanctum personal access tokens;
4. job titles;
5. Telescope tables;
6. standard cache and queue tables.

The rename migration is evidence that the production schema evolved from an earlier naming
convention; new work should treat the current snake_case model as canonical.

## 10. Privacy

The production schema can contain employee names, contact details, identity numbers, client records,
attendance, and audit data. No rows, values, credentials, or customer records are reproduced here.
The public showcase uses an entirely separate synthetic dataset.
