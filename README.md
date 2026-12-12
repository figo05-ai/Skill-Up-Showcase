# Skill-Up Showcase

**An Arabic-first, frontend-only workforce operations showcase.**
React 19 · TypeScript · Vite · Tailwind CSS 4 · React Router · Recharts

> **Live demo:** [skill-up-showcase.vercel.app](https://skill-up-showcase.vercel.app)
>
> Production build verified. Frontend-only; no backend is required.

[![React](https://img.shields.io/badge/React-19-20232A?style=flat&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat&logo=vite&logoColor=white)](https://vite.dev)
[![Tests](https://img.shields.io/badge/Tests-42_passed-brightgreen)](https://vitest.dev)
[![Backend](https://img.shields.io/badge/Backend-not_required-0A8F5C)](#what-this-is-and-is-not)

---

## Overview

Skill-Up Showcase is an independent frontend demonstration of an enterprise HRMS interface. It
combines a dense operational dashboard with employee and organization management, daily attendance,
a task board, client accounts, analytics, certificate generation and settings — all running locally
in the browser.

The product is **Arabic-first** with full RTL layout and a complete English switcher. A deterministic
synthetic dataset drives every screen, so the demonstration is reproducible without an API, database
or production service. Interactions are persisted locally with `localStorage`, and a Reset Demo Data
action restores the original demo snapshot.

The implementation is intended to show interface engineering depth: responsive information
architecture, a reusable design system, accessible components, calculated metrics, local reporting
and export workflows, and honest handling of simulated behavior.

---

## Relationship to the Original Skill-Up Product

> This is an independent interactive showcase of the Skill-Up platform, built with synthetic data and
> a separate frontend implementation. Its purpose is to demonstrate the product's core workflows and
> user experience without exposing production infrastructure or customer information.

The original Skill-Up application is a separate company product and is not included in this
repository. This Showcase is an independently implemented frontend demonstration with its own
synthetic dataset and browser-side interactions.

- **Independent implementation.** The React/TypeScript application, design system, synthetic data and
  browser workflows in this repository were built for the Showcase.
- **Synthetic data only.** All names, organizations, clients, attendance records, tasks and
  certificates are fictional.
- **Presentation improvements.** Navigation, visual hierarchy, responsive behavior and component
  consistency were intentionally redesigned. These changes do not imply that the original business
  system behaves differently.
- **Simulated browser workflows.** Role switching, certificate batch progress, notifications and
  browser persistence are clearly frontend demonstrations. There is no authentication, database,
  server report generation or background worker.
- **Not a production replacement.** The Showcase must not be used for real employee, attendance,
  payroll or client data.
- **Intentionally scoped.** The Showcase is not a complete reproduction of the company platform; this
  README documents only the independently implemented Showcase.

Private company materials and detailed internal comparison notes are not part of this repository.

---

## Gallery

All screenshots were captured from the implemented application with synthetic data. No production
records, credentials or private source code are shown. Organizations, daily attendance operations,
the Kanban board and the certificate studio are Showcase workflows.

| Dashboard | Employees |
| :---: | :---: |
| <img src="assets/screenshots/01-dashboard.png" alt="Arabic HRMS dashboard with KPI cards, attendance trend and task distribution" width="720" /> | <img src="assets/screenshots/02-employees.png" alt="Employee directory with search, filters, pagination and profile actions" width="720" /> |
| **Organizations** | **Attendance** |
| <img src="assets/screenshots/03-organizations.png" alt="Organization cards with operating metrics and workspace filters" width="720" /> | <img src="assets/screenshots/04-attendance.png" alt="Daily attendance table with status filters, date strip and calculated hours" width="720" /> |
| **Task Board** | **Reports & Analytics** |
| <img src="assets/screenshots/05-tasks.png" alt="Four-column Kanban task board with priorities, progress and overdue states" width="720" /> | <img src="assets/screenshots/06-reports.png" alt="Attendance analytics with date range, KPI cards and charts" width="720" /> |
| **Certificates** | **Mobile Responsive Interface** |
| <img src="assets/screenshots/07-certificates.png" alt="Certificate studio with live Arabic certificate preview and employee selection" width="720" /> | <img src="assets/screenshots/08-mobile-responsive.png" alt="Mobile dashboard layout with RTL navigation and stacked KPI cards" width="260" /> |

---

## What this is and is not

### Implemented frontend behavior

- An interactive frontend demonstration across ten Showcase modules. It is not a complete
  reproduction of every production workflow.
- Arabic RTL and English interfaces with a real language switch.
- Search, filtering, sorting, pagination and detail drawers over a synthetic dataset.
- Add/edit flows for employees, organizations, job titles, clients and tasks.
- Attendance editing with automatic working-hour calculation and validation.
- Task status transitions through drag-and-drop and accessible movement buttons.
- Date-range analytics, Recharts visualizations and browser-side CSV export.
- Certificate selection, preview, PNG generation and a simulated bulk-generation workflow.
- localStorage persistence, deterministic reset, role-based UI restrictions, accessible feedback.

### Explicitly not implemented

- No backend, API server, database, ORM, migrations or server-side persistence.
- No real authentication, sessions, tokens, server-side authorization or tenant isolation.
- No asynchronous queue, worker, scheduled job, email, SMS or notification service.
- No production data, customer records or production infrastructure connection.
- No server-generated PDF/Excel reports; exports happen locally in the browser.
- No real security boundary behind the Admin/Viewer simulation.
- No public landing page or login screen.
- The Showcase is intentionally scoped and does not include the company's production systems or full
  operational scope.

The interface intentionally uses realistic language around reports, certificates and activity, but
every workflow is performed client-side. Nothing here should be presented as a production HR system.

---

## Feature highlights

- **Arabic-first RTL** with mirrored navigation, charts and logical CSS layout.
- **English switcher** with complete typed translation catalogue.
- **Responsive app shell** with desktop sidebar and mobile navigation drawer.
- **Dashboard** with a Showcase analytics layer: workforce KPIs, attendance trend, task distribution,
  department mix, organization overview and recent activity.
- **Employee directory** with normalized Arabic search, organization/department/status filters,
  sorting, page-size control, pagination, profile drawer and validated add/edit forms.
- **Organizations (showcase-only)** with operating metrics, contact details, team and client previews,
  add/edit flows and global workspace filtering.
- **Job titles** with department/level metadata, standard duties and an employee-coverage modal.
- **Attendance** with a date strip, daily summary, status filters, pagination, working-hour math and
  an editable attendance record modal. This daily operations view is a Showcase workflow.
- **Task board** with four workflow columns, drag-and-drop plus keyboard/button transitions,
  priorities, assignee filters, progress, overdue states and a task detail drawer. The board is a
  Showcase workflow.
- **Client directory / companies** with contact information, search/filter/sort controls, linked
  tasks and add/edit forms.
- **Reports** with attendance, employee performance and task views; custom date ranges; organization
  scope; charts; and CSV downloads.
- **Certificate studio** with three templates, three certificate types, live preview, PNG download
  and browser-side simulated batch progress.
- **Settings** with language, role simulation, workspace scope, demo banner, reduced-motion
  preference, data summary and reset confirmation.
- **Accessible interaction system**: focus-trapped modals/drawers, skip link, visible focus states,
  semantic tables, labelled controls, reduced-motion handling and live toast feedback.

---

## Engineering contribution

The original Skill-Up platform is a separate company product and is outside this repository. No
original company platform code, data, or systems are included here. This section documents only the
independently implemented Showcase work.

### Implemented specifically for the Showcase

- Independent React 19 + TypeScript frontend architecture and lazy-loaded route structure.
- Reusable UI system for forms, tables, dialogs, drawers, charts, filters and responsive navigation.
- Deterministic synthetic data modeling across organizations, employees, clients, tasks and attendance.
- Typed state management with localStorage persistence, reset and a single demo-data boundary.
- Arabic-first RTL and complete English language switching.
- Responsive enterprise layouts across mobile, tablet and desktop.
- Local analytics, CSV report export and Canvas-generated certificate PNGs.
- Browser-side certificate batch simulation.
- Automated tests, accessibility checks and production build validation.

The Showcase is evidence of independent frontend engineering. It does not document the original
company platform, which is separate work outside this repository.

---

## Module status matrix

Status below describes the **Showcase implementation**.

| Module | Status | Actual behavior | Simulated / not included |
| --- | --- | --- | --- |
| Dashboard | Implemented | KPIs, attendance trend, task donut, department bars, organization cards, activity feed, scope filtering | No real-time updates or server aggregation |
| Employees | Implemented | Search, filters, sort, pagination, profile drawer, add/edit, validation | No server-side validation, no deletion |
| Organizations | Implemented | Organization metrics, details, add/edit, workspace scope | No real tenant isolation |
| Job Titles | Implemented | Catalogue, duties, employee coverage, add/edit | No deletion |
| Attendance | Implemented | Daily table, date selection, status filters, stats, calculated hours, edit modal | No biometric device, payroll or server timesheet |
| Tasks | Implemented | Kanban board, drag-and-drop, transitions, assignment, priority filters, progress, details | No notifications, automation or background processing |
| Clients | Implemented | Directory, filters, detail drawer, linked tasks, add/edit | Workforce size is a synthetic account metric |
| Reports & Analytics | Implemented | Date range, org scope, attendance/performance/task analytics, CSV | No PDF/Excel server generation, no warehouse |
| Certificates | Implemented | Selection, templates, live preview, PNG, simulated bulk progress and session log | No background job or server-rendered documents |
| Settings | Implemented | Language, role simulation, workspace, banner, motion, reset, data summary | Role is UI simulation only |

---

## Technology stack

| Layer | Technology |
| --- | --- |
| UI runtime | React 19 |
| Language | TypeScript 5.9 |
| Build tool | Vite 7 |
| Styling | Tailwind CSS 4 + local design tokens |
| Routing | React Router 7 (lazy routes) |
| Icons | Lucide React |
| Charts | Recharts 3 |
| Fonts | Tajawal (Arabic), Inter Variable (Latin), self-hosted through Fontsource |
| State | React Context + typed actions |
| Persistence | Browser localStorage |
| Testing | Vitest + Testing Library + jsdom |
| Quality | ESLint, strict TypeScript project build |
| Deployment | Vercel static SPA |

No backend runtime, API client or fake server layer is included.

---

## Frontend architecture

```mermaid
flowchart LR
    subgraph Browser["Browser"]
        SPA["React 19 SPA"]
        Router["React Router 7<br/>lazy-loaded routes"]
        Shell["App Shell<br/>Sidebar · Topbar · banners"]
        Features["Feature modules<br/>Dashboard · Employees · Attendance<br/>Tasks · Clients · Reports · Certificates"]
        UI["Reusable UI system<br/>buttons · forms · tables · modals · drawers"]
        State["DemoContext<br/>typed actions + preferences"]
        Calc["Pure selectors and calculations"]
        Charts["Recharts visualizations"]
        Export["Local exports<br/>CSV Blob · Canvas PNG"]
        Storage[("localStorage<br/>skillup.showcase.demo.v1")]
    end

    SPA --> Router
    Router --> Shell
    Shell --> Features
    Features --> UI
    Features --> Calc
    Features --> Charts
    Features --> Export
    Features --> State
    State <--> Storage
```

### Data flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Admin or Viewer
    participant UI as Feature UI
    participant Actions as Typed demo actions
    participant State as DemoContext state
    participant Storage as localStorage
    participant Export as CSV / Canvas

    User->>UI: search, filter, create, edit or transition
    UI->>Actions: validated local action
    Actions->>State: immutable state update
    State-->>UI: re-render + derived calculations
    State-->>Storage: debounced persistence
    Storage-->>State: hydrate on reload
    User->>UI: request report or certificate
    UI->>Export: generate Blob / canvas PNG
    Export-->>User: browser download
```

### Route map

| Route | Module |
| --- | --- |
| `/` | Dashboard |
| `/employees` | Employees |
| `/organizations` | Organizations |
| `/job-titles` | Job Titles |
| `/attendance` | Attendance |
| `/tasks` | Tasks |
| `/clients` | Clients |
| `/reports` | Reports & Analytics |
| `/certificates` | Certificates |
| `/settings` | Settings |

Routes are code-split through `React.lazy` and wrapped in a shared app shell with a suspense fallback.

---

## Component hierarchy

```text
App
├── ErrorBoundary
├── DemoProvider
│   └── ToastProvider
│       └── BrowserRouter
│           └── AppShell
│               ├── Sidebar
│               │   └── NavLink sections
│               ├── Topbar
│               │   ├── Workspace popover
│               │   ├── Language switch
│               │   ├── Role popover
│               │   ├── Notifications popover
│               │   └── Account popover
│               ├── Demo banner
│               ├── Viewer banner
│               ├── Suspense
│               │   └── lazy page
│               │       ├── PageHeader
│               │       ├── StatCard / SectionCard / DataTable
│               │       ├── feature forms and drawers
│               │       └── chart components
│               └── Footer
└── shared UI primitives
    ├── Button, Badge, Avatar, Card, Progress
    ├── Input, Select, Textarea, SearchInput, Toggle
    ├── Modal, Drawer, ConfirmDialog
    └── Pagination, EmptyState, SegmentedControl
```

### Repository layout

```text
Skill-Up-Showcase/
├── demo/frontend/
│   ├── public/                     # favicon + robots.txt
│   ├── src/
│   │   ├── app/                    # routes, shell composition, error boundary
│   │   ├── components/             # layout, shared and UI primitives
│   │   ├── contexts/               # demo state, actions and toasts
│   │   ├── data/                   # deterministic synthetic seed
│   │   ├── features/               # ten feature modules
│   │   ├── hooks/                  # scope, role and popover hooks
│   │   ├── i18n/                   # typed Arabic/English catalogue
│   │   ├── pages/                  # thin lazy-route wrappers
│   │   ├── services/               # localStorage boundary
│   │   ├── types/                  # domain types
│   │   └── utils/                  # dates, attendance math, CSV, PNG
│   ├── vercel.json                 # SPA rewrite + static security headers
│   └── package.json
├── assets/screenshots/             # eight fresh showcase captures
├── docs/                           # public architecture, boundaries and validation
├── showcase.json                   # dashboard integration metadata
├── README.md
└── .gitignore
```

---

## State management and localStorage strategy

`DemoContext` is the single authoritative state boundary.

```ts
interface DemoState {
  version: number;
  seededAt: string;
  organizations: Organization[];
  jobTitles: JobTitle[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  tasks: Task[];
  clients: Client[];
  activities: ActivityEvent[];
  certificates: CertificateLog[];
  preferences: {
    language: 'ar' | 'en';
    role: 'admin' | 'viewer';
    activeOrganizationId: 'all' | string;
    showDemoBanner: boolean;
    reduceMotion: boolean;
  };
}
```

### Strategy

1. **Single source of truth.** All modules read from the same demo state; there is no per-page
   duplication of employee, task or attendance data.
2. **Typed mutations.** Components call explicit actions (`addEmployee`, `updateAttendance`,
   `updateTask`, `addCertificateLog`, etc.) instead of mutating state directly.
3. **Derived data, not stored summaries.** KPIs, reports, attendance rates and department
   distributions are calculated with pure functions. This keeps data consistent after edits.
4. **Debounced persistence.** State is written to localStorage after a short debounce to avoid
   excessive writes during typing and multi-step interactions.
5. **Safe hydration.** Missing, malformed or version-mismatched stored data falls back to the seed.
   Preferences are merged with defaults.
6. **Deterministic reset.** Reset clears the storage key, regenerates the seed and restores the
   Arabic/admin/all-organizations defaults.
7. **Scope is preference, not data duplication.** Workspace filtering is applied through selectors
   across employees, attendance, tasks, clients and reports.

| Storage detail | Value |
| --- | --- |
| Key | `skillup.showcase.demo.v1` |
| Version | `1` |
| Approximate seed size | ~525 KB |
| Persistence | browser-local, debounced |
| Reset | confirmation dialog → clear + reseed |
| Privacy | no data leaves the browser |

---

## Synthetic dataset design

The dataset is generated deterministically from a fixed PRNG seed and a fixed snapshot date:
**10 December 2026**. It is intentionally synthetic and reproducible.

| Entity | Volume | Design notes |
| --- | --- | --- |
| Organizations | 2 | Different industries, cities and managers |
| Employees | 40 | Bilingual names, departments, titles, statuses and contract targets |
| Job titles | 10 | Department, level and standard duty templates |
| Clients | 8 | Fictional accounts, contacts, registrations and workforce sizes |
| Tasks | 48 | Status, priority, assignee, client and due-date distribution |
| Attendance | 2,774 records | Sunday–Thursday only; present, late, remote, leave and absent |
| Certificate logs | 1 seeded | Demonstrates session history |
| Activity events | 8 seeded | Dashboard activity feed |

Key rules:

- Every record has bilingual Arabic/English fields where it is user-facing.
- Friday and Saturday are treated as the regional weekend.
- Working hours are calculated from check-in/check-out and validated before save.
- Inactive employees do not receive seeded attendance records.
- Task assignees and organizations are always valid; optional client links belong to the same
  organization.
- Arabic search normalizes common orthographic variants (for example Teh Marbuta and diacritics).
- All names, IDs, phone numbers, emails and commercial registrations are fictional. Email addresses
  use `.example` domains.

The deterministic seed is covered by automated integrity tests.

---

## Role simulation

The topbar and Settings include an **Admin / Viewer** switcher.

| Role | UI behavior |
| --- | --- |
| Admin | Add/edit actions and bulk certificate simulation are available |
| Viewer | Read-only banner, no add/edit controls, disabled management actions, no bulk generation |

The preference is stored locally and can be switched at any time.

> **This is UI-level role simulation only.** It does not authenticate a user, enforce authorization,
> isolate tenants or protect data. It exists to demonstrate conditional interface behavior in a
> frontend showcase.

---

## Reporting workflow

```mermaid
flowchart TD
    A[Select date range + organization scope] --> B[Filter synthetic attendance and tasks]
    B --> C[Calculate rates, hours, completion and overdue states]
    C --> D[Render KPI cards, charts and tables]
    C --> E[Build CSV rows]
    E --> F[Blob download in browser]
```

- The date range defaults to the 30 days ending at the demo snapshot.
- Attendance analytics include daily rates, status mix, average hours, late counts and absences.
- Performance combines attendance rate with task completion.
- Task reporting includes status/priority distribution and overdue items.
- CSV exports are generated locally with Arabic values preserved and a UTF-8 BOM.
- No report is rendered or stored on a server.

---

## Certificate workflow

```mermaid
flowchart LR
    A[Select employees] --> B[Choose template + type + issue date]
    B --> C[Live DOM certificate preview]
    C --> D[Generate PNG with Canvas]
    D --> E[Browser download]
    C --> F[Simulated bulk progress]
    F --> G[Ready list with individual downloads]
    G --> H[Session log in demo state]
```

- Three templates: classic, modern, minimal.
- Three certificate types: appreciation, training completion, employee of the month.
- The live preview and downloaded PNG use the same content model.
- Bulk generation is explicitly labelled as a **browser-side simulation**; progress advances locally.
- There is no queue, worker, server renderer or email delivery.

---

## Internationalization and RTL

- Arabic is the default language; `document.documentElement.lang` and `dir` update from persisted
  preferences.
- The translation catalogue is typed and key-complete; a test asserts Arabic/English key parity.
- UI copy, validation messages, empty states, statuses, chart labels, certificate content and export
  headers are translated.
- Directional layout uses logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`,
  `start`/`end`) rather than hard-coded left/right positioning.
- Charts mirror time-series axes where appropriate and use Arabic-aware labels.
- Arabic typography uses Tajawal with adjusted line height and zero letter-spacing; Latin text uses
  Inter.
- Mixed-direction content such as emails and phone numbers is explicitly marked `dir="ltr"`.
- Mobile navigation and modals respect reading direction and keyboard interaction.

---

## Responsive design

- Tested at **390px**, **768px**, **1024px**, **1440px** and mobile DPR conditions.
- No horizontal page overflow on any of the ten routes at 390px or 1440px.
- Desktop: fixed RTL sidebar, dense tables, four-column task board at large widths.
- Tablet: two-column statistics and controls; board columns reflow.
- Mobile: drawer navigation, stacked KPI cards, scrollable tables contained inside cards, and
  touch-friendly actions.
- Modal and drawer focus management includes focus trapping, Escape handling and focus restoration.
- `prefers-reduced-motion` and an explicit demo setting reduce transitions and chart animation.

---

## Engineering decisions and trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| Deterministic seed instead of fake API | Honest frontend-only architecture; reproducible screenshots and tests | No multi-user or server-driven behavior |
| Single `DemoContext` state | Cross-module consistency and simple persistence | A large state tree is acceptable for this demo, not a scalable production store |
| Pure calculations for reports/KPIs | Testable, consistent after edits | Recomputed in the browser; not suited to large datasets |
| localStorage with debounce | Persistence across refresh without a backend | Browser-specific; can be cleared or blocked |
| Feature-first structure | Each module owns its UI and calculations | More files than a small demo would need |
| UI role simulation | Demonstrates conditional interfaces | Not a security model and must never be presented as one |
| Local CSV/Canvas exports | Real downloadable artifacts without a server | No server-side report rendering or audit trail |
| Lazy routes + shared UI primitives | Faster initial route loading and consistent interaction patterns | Shared chart chunk remains relatively large |
| Fixed demo snapshot | Stable screenshots, tests and review | Data does not follow the real current date |
| RTL logical properties | Real bidirectional layout, not mirrored hacks | Requires discipline across all new components |

---

## Automated testing and verified results

Executed in `demo/frontend`:

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | Passed |
| Lint | `npm run lint` | Passed |
| Tests | `npm test` | **8 files · 42 tests passed** |
| Production build | `npm run build` | Passed; `dist/` generated |
| Production dependency audit | `npm audit --omit=dev` | **0 vulnerabilities** |

Test coverage includes:

- deterministic seed integrity, uniqueness and relational validity
- attendance calculations, time-window validation and scoped summaries
- Arabic search normalization, filters, sorting, pagination and tenure
- report aggregation, date scoping, performance ordering and task totals
- Arabic/English key parity and copy completeness
- localStorage round-trip, malformed-data recovery and reset
- CSV escaping and filename handling
- rendered English employee directory, search filtering, language/RTL switching and admin/viewer
  visibility

Additional browser checks performed on the implemented build:

- Employee creation through the modal, including toast and updated totals.
- Viewer mode banner and hidden management controls.
- Full Arabic ↔ English switch with RTL direction update.
- Attendance edit with automatic working-hour recalculation.
- Task movement to the next stage with updated state.
- Certificate PNG generation and simulated batch progress to 100%.
- Reset Demo Data returning the store to the original 40-employee seed.
- CSV download containing Arabic headers and attendance rows.
- Lighthouse audits across all ten routes: **Accessibility 100, Best Practices 100, SEO 100**.
- Responsive geometry checks at 390px and 1440px: no horizontal page overflow.

These are demonstration-quality checks, not a production security assessment, load test or formal
WCAG certification.

---

## Local development

Requirements: **Node.js >= 20.19** (Node 22 recommended; see `demo/frontend/.nvmrc`).

```bash
cd demo/frontend
npm install
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run typecheck` | Strict TypeScript build check |
| `npm run lint` | ESLint |
| `npm test` | Vitest test suite |
| `npm run test:watch` | Vitest watch mode |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Preview production build |

No environment variables are needed and the app makes no backend requests.

---

## Vercel deployment

The repository is configured for a static SPA deployment.

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Root Directory | `demo/frontend` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node.js | 22 |
| Environment variables | none |
| Backend required | false |

`demo/frontend/vercel.json` supplies:

- SPA fallback rewrite to `/index.html` for direct route navigation
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- a restrictive `Permissions-Policy`

The verified production deployment is available at
[skill-up-showcase.vercel.app](https://skill-up-showcase.vercel.app).

---

## Project limitations

- The dataset is a fixed synthetic snapshot dated 10 December 2026.
- State is browser-local; clearing site data removes edits.
- No backend, real authentication, server-side authorization, database or audit persistence exists.
- Admin/Viewer is not a security boundary.
- Bulk certificate generation is a progress simulation, not a queued job.
- Client workforce size is an account metric, not a live employee join.
- Organizations are a demo-only workspace concept.
- Daily attendance editing and the Kanban board are Showcase workflows.
- The Showcase is intentionally scoped and does not include the company's production systems or full
  operational scope.
- Notifications are derived UI alerts, not a push service.
- Reports are computed in the browser and may not be suitable for very large datasets.
- No email, SMS, calendar, biometric, payroll, banking or document-management integrations exist.
- Native date/time inputs and fonts vary slightly by browser and operating system.
- Modern evergreen browsers are required; legacy browsers are not supported.

Do not enter real employee, attendance, payroll or client information into this demo.

---

## Privacy and publication boundaries

- Every record, name, contact detail, identifier and organization in this repository is synthetic.
- The showcase has no connection to production infrastructure, databases or customer systems.
- No credentials, tokens, `.env` files, private API endpoints or production URLs are included.
- Screenshots were captured from the showcase with synthetic data and reviewed before publication.
- Private company documentation, screenshots and reference materials are kept outside this repository
  and are not part of the public release.
- No client-specific implementation details or proprietary source excerpts are published.
- Exports happen locally in the browser; the application sends no data to a server.
- The Admin/Viewer toggle must not be described as real authentication or authorization.
- This repository is provided for portfolio and technical-review purposes. **No open-source license
  has been granted.** All rights reserved unless a separate license is explicitly approved.

---

## Documentation

- [Architecture](docs/architecture.md) — runtime layers, state lifecycle, data model and verification
  strategy.
- [Demo boundaries](docs/demo-boundaries.md) — implemented browser behavior vs. simulated/absent
  backend behavior.
- [Validation report](docs/validation.md) — commands, test inventory, Lighthouse results, responsive
  checks and publication checklist.

## Repository integration

`showcase.json` provides machine-readable metadata for a portfolio dashboard, including repository
URL, screenshot paths, technology list, architecture notes and `backend_required: false`. The verified
production URL is included above and in the metadata file.

---

## License

No open-source license is included or implied. All rights reserved.
