# Skill-Up — Production Product Showcase

**Skill-Up is a real production workforce-management platform built for business operations.**
This repository presents a public interactive demonstration of selected Skill-Up workflows using a
separate frontend implementation and synthetic data. It also documents a sanitized, high-level
engineering view of the production system.

> **Production application:** [skillup01.com](https://skillup01.com)<br/>
> **Interactive showcase:** [skill-up-showcase.vercel.app](https://skill-up-showcase.vercel.app)<br/>
> **Public repository:** [github.com/figo05-ai/Skill-Up-Showcase](https://github.com/figo05-ai/Skill-Up-Showcase)

[![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/Showcase_tests-42_passed-brightgreen)](demo/frontend)
[![Backend](https://img.shields.io/badge/Production_backend-private-0A8F5C)](#2-production-product-vs-public-showcase)

---

## 1. Project introduction

Skill-Up supports employee and organization management, attendance, tasks, client accounts, reporting,
and certificate generation. The production platform is a Laravel API with a React single-page
application, a relational database, Sanctum authentication, role-based access, queued report and
certificate jobs, and private file storage.

This repository is **not** the production source. It contains:

1. an independent React/TypeScript showcase with deterministic synthetic data;
2. public documentation of the production architecture, backend, API, database, authentication,
   authorization, business logic, and queue processing at a sanitized engineering level.

The production architecture is documented from read-only source inspection. The repository does not
claim ownership of the company's entire product or include any production code.

## 2. Production product vs public showcase

| Dimension | Original production system | Public showcase |
|---|---|---|
| Purpose | Real company workforce-management product | Public product demonstration |
| Source code | Private | Public independent implementation |
| Backend | Laravel 13 API | None |
| Frontend | React 19 SPA served by Laravel | Separate React 19 + TypeScript SPA |
| Database | MySQL (production) | Synthetic data + localStorage |
| Authentication | Sanctum token authentication | No authentication |
| Authorization | Middleware + service scoping, as verified | Admin/Viewer UI simulation only |
| Integrations | PDF/Excel, private storage, queue | Browser CSV/Canvas exports only |
| Deployment | Laravel host + queue/cron | Vercel static SPA |

The showcase is not a replica, not a production replacement, and not connected to the production
system. See [Demo Boundaries](docs/demo-boundaries.md).

```mermaid
flowchart LR
    subgraph Prod["Production system (private)"]
        PUser[Users] --> PFE["React SPA"]
        PFE --> PAPI["Laravel API"]
        PAPI --> PDB[("Production database")]
        PAPI --> PQueue["Queue / workers"]
        PQueue --> PStorage[("Private storage")]
    end

    subgraph Demo["Public showcase (this repository)"]
        SUser[Visitors] --> SFE["React + TypeScript SPA"]
        SFE --> SDemo["DemoContext"]
        SDemo <--> SLocal[("localStorage<br/>synthetic data")]
    end

    Prod -. "no shared source, data, auth or infrastructure" .- Demo
```

## 3. Project links

| Resource | Link |
|---|---|
| Production application | <https://skillup01.com> |
| Interactive showcase | <https://skill-up-showcase.vercel.app> |
| Public repository | <https://github.com/figo05-ai/Skill-Up-Showcase> |
| Production source | Private; not included |

The production URL was verified over HTTPS (HTTP 200, Skill-Up page title). Internal, administrative,
and infrastructure URLs are intentionally omitted.

## 4. Full-stack system architecture

```mermaid
flowchart TB
    subgraph Client["Browser"]
        SPA["React 19 SPA<br/>Vite build"]
        Store[("localStorage<br/>token + cached user")]
    end

    subgraph Laravel["Laravel 13 application"]
        Web["Blade SPA shell"]
        API["JSON API /api"]
        Auth["Sanctum + role middleware"]
        Requests["Form Requests"]
        Controllers["Controllers"]
        Services["Service layer"]
        Models["Eloquent models"]
        Observers["Observers"]
    end

    subgraph Data["Data and async"]
        DB[("MySQL production<br/>SQLite testing only")]
        Queue[("Redis + Laravel Horizon<br/>production queue")]
        Worker["Workers / scheduler"]
        Files[("Private storage<br/>reports + certificate artifacts")]
    end

    SPA <--> Store
    SPA -->|same-origin /api| API
    Web --> SPA
    API --> Auth --> Requests --> Controllers --> Services --> Models --> DB
    Models --> Observers
    Observers --> DB
    Observers -->|dispatch| Queue
    Services -->|dispatch| Queue
    Queue --> Worker
    Worker --> Files
    Worker --> DB
    Controllers --> SPA
```

Full detail: [Production Architecture](docs/PRODUCTION-ARCHITECTURE.md).

## 5. Backend architecture

The production backend is a conventional Laravel monolith with thin controllers, Form Request
validation, service interfaces bound in the container, Eloquent models, model observers, API
Resources, and a shared response envelope. It does not use a repository pattern, domain events, or
domain Policies in the inspected code.

- Laravel 13.24.0, PHP `^8.3`
- Sanctum 4.3.3, Horizon 5.48.3
- mPDF with DomPDF fallback; maatwebsite/excel + PhpSpreadsheet
- Controllers → services → models → database; observers add audit logs and report dispatch
- Centralized JSON error handling for API requests

Full detail: [Backend Architecture](docs/BACKEND-ARCHITECTURE.md).

## 6. Frontend architecture

Two separate frontends exist:

| | Production | Public showcase |
|---|---|---|
| Framework | React 19.2.8 SPA | React 19 + TypeScript 5.9 |
| Build | Vite 8.2.0 + Laravel plugin | Vite 7 |
| Routing | React Router 7.18.2 | React Router 7 with lazy routes |
| API | Axios to same-origin `/api` | None |
| State | AuthContext, LanguageContext, page state | DemoContext + typed actions |
| Persistence | localStorage token/user | localStorage demo snapshot |
| UI | Tailwind CSS 4, RTL | Tailwind CSS 4, RTL |

The production SPA is served by a Blade shell and uses a token guard. The showcase is an independent
implementation with synthetic data and no backend.

Full detail: [Frontend Architecture](docs/FRONTEND-ARCHITECTURE.md) and
[Showcase Architecture](docs/architecture.md).

## 7. RESTful API design

- Resource-oriented JSON API under `/api`.
- Sanctum Bearer tokens; `role:admin` for administrative operations.
- Form Request validation before controllers.
- `{ status, message, data }` success/error envelope.
- API Resources convert snake_case attributes to the camelCase frontend contract.
- Filters exist for attendance/tasks dates and user type; system logs are paginated.
- No API versioning or OpenAPI specification was found.

Sanitized examples and lifecycle: [API Design](docs/API-DESIGN.md).

## 8. Database architecture

Production uses **MySQL**. SQLite is used exclusively for local development and automated tests.
Core entities are users/employees, clients, tasks, attendances, job titles, system logs, Sanctum
tokens, queue/cache/session tables, and Telescope tables.

Relationships include client → employees, employee → attendance, employee → assigned/created tasks,
and employee → system logs. Job titles are a standalone catalogue; users store a job-title string.

Sanitized ER diagram and integrity notes: [Database Architecture](docs/DATABASE-ARCHITECTURE.md).

## 9. Authentication and authorization

- Login validates email/password, checks `allow_login`, and issues a Sanctum token.
- The SPA stores the token in `localStorage` and attaches it as a Bearer header.
- `auth:sanctum` protects the main API group; `role:admin` protects user, log, and certificate routes.
- Staff attendance and task listings are scoped in services.
- Certificate operations use per-user private storage and signed download links.
- Frontend token/role checks are UI conveniences, not the server boundary.

Full detail: [Authentication](docs/AUTHENTICATION.md) and [Authorization](docs/AUTHORIZATION.md).

## 10. Business logic

Confirmed workflows include:

- employee create/update with validation, normalization, audit logging, and report refresh;
- attendance recording, range seeding/deletion, staff scoping, and report refresh;
- task assignment, status/progress updates, staff scoping, and audit logging;
- client CRUD with audit logging;
- report generation (PDF/XLSX) synchronously and through queued pre-generation;
- certificate spreadsheet inspection, batched PDF generation, ZIP delivery, signed links, cleanup;
- observer-driven system logs for user, client, task, and attendance changes.

Workflow sequences and boundaries: [Business Logic](docs/BUSINESS-LOGIC.md).

## 11. Queue and background processing

- Production background processing uses **Redis-backed queues and Laravel Horizon**.
- `GenerateCompanyReportsJob`: unique per client/year/month, 600s timeout.
- `GenerateCertificatesJob`: 1800s timeout, one try, batch chaining, lock protection, ZIP creation.
- Observers dispatch report refresh jobs; certificate service dispatches generation jobs.
- Scheduled cleanup and certificate queue draining are configured.
- Report downloads are synchronous; report pre-generation and certificate batches are asynchronous.
- Worker counts and infrastructure topology are intentionally not documented.

Full detail: [Queue Processing](docs/QUEUE-PROCESSING.md).

## 12. Public showcase features

The showcase is an independent React/TypeScript SPA with ten modules and synthetic data.

| Module | Showcase behavior |
|---|---|
| Dashboard | Workforce KPIs, attendance trend, task distribution, organization overview |
| Employees | Search, filters, sort, pagination, profile drawer, add/edit, validation |
| Organizations | Metrics, contact details, team/client previews, add/edit, workspace scope |
| Job Titles | Catalogue, duties, employee coverage, add/edit |
| Attendance | Daily table, date strip, status filters, working-hour math, edit modal |
| Tasks | Four-column board, drag-and-drop, keyboard transitions, priorities, details |
| Clients | Directory, filters, linked tasks, detail drawer, add/edit |
| Reports | Date/org scoping, attendance/performance/task analytics, CSV download |
| Certificates | Templates, live preview, Canvas PNG, simulated bulk progress |
| Settings | Language, Admin/Viewer simulation, workspace, motion, reset |

### Showcase module status

| Module | Status | Boundary |
|---|---|---|
| Dashboard | Implemented | Browser-derived KPIs; no server aggregation |
| Employees | Implemented | Local add/edit/search/filter; no server validation |
| Organizations | Implemented | Showcase-only workspace concept; no tenant isolation |
| Job Titles | Implemented | Local catalogue and coverage; no deletion |
| Attendance | Implemented | Local records and hour math; no biometric/payroll integration |
| Tasks | Implemented | Local Kanban and transitions; no notifications/automation |
| Clients | Implemented | Local directory and linked tasks; synthetic workforce size |
| Reports | Implemented | Browser analytics + CSV; no PDF/Excel server generation |
| Certificates | Implemented | Canvas PNG + simulated batch progress; no queue/email |
| Settings | Implemented | Language/role/workspace preferences; role is UI-only |

### Showcase workflows and boundaries

- **Reports:** date-range and organization scoping, KPI cards/charts, and browser-side CSV download with Arabic headers; no server PDF/Excel generation.
- **Certificates:** three templates and types, live preview, Canvas PNG download, and a simulated bulk-progress flow; no queue, email, or server renderer.
- **Roles:** Admin/Viewer changes available controls only; it is not authentication, authorization, or tenant isolation.
- **Localization:** Arabic-first RTL with an English switch, logical CSS direction handling, and self-hosted Tajawal/Inter fonts.
- **Persistence:** one deterministic `DemoContext` snapshot in `localStorage`, with debounced writes and a reset action.

### Showcase limitations

- Fixed synthetic snapshot dated 10 December 2026; not live company data.
- State is browser-local; clearing site data removes edits.
- No backend, authentication, server-side authorization, database, or audit persistence.
- Admin/Viewer is not a security boundary.
- Exports and certificate generation happen in the browser.
- The showcase is intentionally scoped and is not a production replacement.

The full status matrix is in [Demo Boundaries](docs/demo-boundaries.md).

## 13. Showcase architecture

```mermaid
flowchart LR
    Browser --> Router["React Router 7<br/>lazy routes"]
    Router --> Shell["App shell<br/>sidebar + topbar"]
    Shell --> Pages["10 feature modules"]
    Pages --> UI["Shared UI primitives"]
    Pages --> Calc["Pure selectors / calculations"]
    Pages --> Export["CSV Blob / Canvas PNG"]
    Pages --> Context["DemoContext<br/>typed actions"]
    Context <--> Storage[("localStorage<br/>skillup.showcase.demo.v1")]
```

- React 19, TypeScript 5.9, Vite 7, Tailwind CSS 4, React Router 7, Recharts, Lucide.
- Deterministic synthetic seed: 2 organizations, 40 employees, 10 job titles, 8 clients, 48 tasks,
  over 2,000 attendance records (validated by the seed test).
- No API, database, authentication, or server-side persistence.
- Arabic-first RTL with an English switch; responsive checks from 390 to 1440 px.
- Browser-only CSV/Canvas exports; certificate batch progress is simulated.

Full detail: [Showcase Frontend Architecture](docs/architecture.md).

## 14. Data flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Admin or Viewer
    participant UI as Feature UI
    participant Actions as Typed actions
    participant State as DemoContext
    participant LS as localStorage
    participant Export as CSV / Canvas

    User->>UI: search, filter, create, edit, transition
    UI->>Actions: validated local action
    Actions->>State: immutable state update
    State-->>UI: re-render + derived metrics
    State-->>LS: debounced persistence
    LS-->>State: hydrate on reload
    User->>UI: request report or certificate
    UI->>Export: generate Blob / PNG
    Export-->>User: browser download
```

The showcase has no network data path. Production data flow is documented in
[Business Logic](docs/BUSINESS-LOGIC.md) and [API Design](docs/API-DESIGN.md).

## 15. Engineering decisions

| Decision | Why | Trade-off |
|---|---|---|
| Separate showcase implementation | Protect production source and customer data | Not an exact replica |
| Deterministic synthetic seed | Reproducible tests/screenshots; honest frontend-only demo | No multi-user behavior |
| DemoContext + typed actions | Cross-module consistency and simple persistence | Large state tree for a demo |
| localStorage + debounce | Persistence without a backend | Browser-local, clearable |
| Pure report calculations | Testable and consistent after edits | Not suited to large datasets |
| UI role simulation | Demonstrates conditional interfaces | Not a security model |
| Local CSV/Canvas exports | Real artifacts without a server | No server rendering/audit trail |
| Production service layer | Centralizes business operations | No repository abstraction |
| Route middleware + selective scoping | Pragmatic access control | Not a universal policy layer |
| Queue jobs with fallback | Handles large report/certificate workloads | Operational complexity |

Production decisions: [Production Architecture](docs/PRODUCTION-ARCHITECTURE.md) and
[Backend Architecture](docs/BACKEND-ARCHITECTURE.md).

## 16. Testing and validation

The showcase's last recorded application validation (12 December 2026) reports:

| Check | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Vitest | 8 files, 42 tests passed |
| Production build | Passed |
| Production dependency audit | 0 vulnerabilities |
| Lighthouse (10 routes) | Accessibility 100, Best Practices 100, SEO 100 |
| Responsive checks | 40 route/viewport combinations, 0 overflows |

These are demonstration-quality checks, not a production security assessment. This documentation-only
change did not rerun the application build; it was validated with `git diff --check`, Markdown lint,
relative-link checks, Mermaid rendering, and a secret/infrastructure scan.

Full report: [Validation](docs/validation.md).

## 17. Screenshots gallery

All screenshots are captured from the public showcase with synthetic data.

| Dashboard | Employees |
| :---: | :---: |
| <img src="assets/screenshots/01-dashboard.png" alt="Skill-Up showcase dashboard with workforce KPIs and charts" width="640" /> | <img src="assets/screenshots/02-employees.png" alt="Employee directory with search, filters and pagination" width="640" /> |
| **Organizations** | **Attendance** |
| <img src="assets/screenshots/03-organizations.png" alt="Organization cards and workspace metrics" width="640" /> | <img src="assets/screenshots/04-attendance.png" alt="Daily attendance table with status filters and calculated hours" width="640" /> |
| **Tasks** | **Reports** |
| <img src="assets/screenshots/05-tasks.png" alt="Four-column task board with priorities and progress" width="640" /> | <img src="assets/screenshots/06-reports.png" alt="Attendance analytics with date range and charts" width="640" /> |
| **Certificates** | **Mobile** |
| <img src="assets/screenshots/07-certificates.png" alt="Certificate studio with live Arabic certificate preview" width="640" /> | <img src="assets/screenshots/08-mobile-responsive.png" alt="Mobile showcase dashboard at 390px" width="240" /> |

## 18. Development guide

```bash
cd demo/frontend
npm install
npm run dev
```

| Command | Purpose |
|---|---|
| `npm run dev` | Vite development server |
| `npm run typecheck` | Strict TypeScript build check |
| `npm run lint` | ESLint |
| `npm test` | Vitest suite |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Preview the production build |

Node.js `>=20.19` is required. No environment variables or backend are needed. See
[Validation](docs/validation.md) for the recorded application checks.

## 19. Deployment

### Public showcase

| Setting | Value |
|---|---|
| Host | Vercel |
| Root directory | `demo/frontend` |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 22 |
| Environment variables | None |

`demo/frontend/vercel.json` provides the SPA fallback and baseline security headers.

### Production

The production application is a Laravel deployment serving the SPA shell and API, with queue/cron
processes and private file storage. Hostnames, IP addresses, server paths, and operational procedures
are intentionally omitted. The verified public endpoint is <https://skillup01.com>.

## 20. Security and privacy boundaries

- The production source, database, credentials, customer records, and infrastructure are private.
- This repository contains no production source, `.env` files, tokens, private endpoints, customer
  records, or internal security reports.
- The showcase uses fictional names, organizations, emails, phones, and records.
- The showcase sends no application data to a server.
- Admin/Viewer is a UI simulation, not authentication or authorization.
- Production architecture is documented only at a sanitized level; sensitive implementation details
  are withheld.
- No open-source license is granted. All rights reserved.

## 21. Technical documentation index

| Document | Scope |
|---|---|
| [Production Architecture](docs/PRODUCTION-ARCHITECTURE.md) | System context, layers, deployment, confirmed architecture |
| [Backend Architecture](docs/BACKEND-ARCHITECTURE.md) | Laravel structure, controllers, services, models, observers, errors |
| [Frontend Architecture](docs/FRONTEND-ARCHITECTURE.md) | Production React SPA and separate showcase frontend |
| [API Design](docs/API-DESIGN.md) | Resource model, validation, responses, errors, integration |
| [Database Architecture](docs/DATABASE-ARCHITECTURE.md) | Engine caveat, ER model, keys, consistency |
| [Authentication](docs/AUTHENTICATION.md) | Sanctum login, token lifecycle, protected requests |
| [Authorization](docs/AUTHORIZATION.md) | Roles, middleware, scoping, ownership, UI vs server |
| [Business Logic](docs/BUSINESS-LOGIC.md) | Employee, attendance, task, client, report, certificate workflows |
| [Queue Processing](docs/QUEUE-PROCESSING.md) | Queue config, jobs, workers, retries, artifacts |
| [Showcase Architecture](docs/architecture.md) | Frontend-only showcase structure and state |
| [Demo Boundaries](docs/demo-boundaries.md) | Implemented vs simulated vs absent showcase behavior |
| [Validation](docs/validation.md) | Recorded application validation and publication checklist |

## License

No open-source license is included or implied. All rights reserved.
