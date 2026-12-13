# Showcase Frontend Architecture

This document describes the **public showcase frontend only**. The production Skill-Up system is a
separate Laravel + React application documented in [Production Architecture](PRODUCTION-ARCHITECTURE.md),
[Backend Architecture](BACKEND-ARCHITECTURE.md), and [Frontend Architecture](FRONTEND-ARCHITECTURE.md).

The showcase is a browser-only React SPA; it has no API, server, database or background worker.

## Runtime layers

```mermaid
flowchart TB
    subgraph Presentation
        Router[React Router routes]
        Shell[App shell]
        Pages[Feature pages]
        UI[Shared UI primitives]
        Charts[Recharts]
    end

    subgraph Domain
        Selectors[Pure selectors and calculations]
        Actions[Typed demo actions]
        Context[DemoContext]
    end

    subgraph BrowserPersistence
        Storage[(localStorage)]
        Exports[CSV Blob / Canvas PNG]
    end

    Router --> Shell
    Shell --> Pages
    Pages --> UI
    Pages --> Charts
    Pages --> Selectors
    Pages --> Actions
    Actions --> Context
    Context --> Storage
    Pages --> Exports
```

## Directory responsibilities

| Path | Responsibility |
| --- | --- |
| `src/app` | Route composition, error boundary, navigation model |
| `src/components/layout` | Responsive shell, sidebar and topbar |
| `src/components/ui` | Reusable buttons, forms, tables, modals, drawers and feedback |
| `src/components/shared` | Brand mark, status vocabulary and chart tokens |
| `src/contexts` | Demo state, mutation actions and accessible toast feedback |
| `src/data` | Deterministic synthetic seed |
| `src/features` | Ten feature modules with pages, forms, drawers and calculations |
| `src/hooks` | Workspace scope, admin mode and popover behavior |
| `src/i18n` | Typed Arabic/English catalogue and localization hooks |
| `src/pages` | Thin lazy-route wrappers |
| `src/services` | localStorage load/save/reset boundary |
| `src/types` | Domain model and draft types |
| `src/utils` | Date, attendance, formatting, CSV and certificate utilities |

## Route splitting

All ten pages are loaded through `React.lazy`. The shell, navigation, providers and shared UI are
loaded once; feature bundles are fetched on demand. This keeps the initial shell independent of the
largest feature modules.

## State lifecycle

```mermaid
sequenceDiagram
    participant UI as Feature UI
    participant A as Typed action
    participant C as DemoContext
    participant S as localStorage
    participant R as Derived selector

    UI->>A: validated user action
    A->>C: immutable update + activity event
    C->>R: state available to selectors
    R-->>UI: recomputed cards/charts/tables
    C->>S: debounced serialized state
    Note over S: reload or next visit
    S->>C: load + validate + merge defaults
```

`DemoState` contains domain collections and interface preferences. Form-level state stays local to
the form until a validated action is dispatched. Drawer/modal state stays local to the page. Derived
metrics are not stored; they are recalculated from records.

## Synthetic data model

```mermaid
erDiagram
    ORGANIZATION ||--o{ EMPLOYEE : employs
    ORGANIZATION ||--o{ CLIENT : serves
    JOB_TITLE ||--o{ EMPLOYEE : defines
    EMPLOYEE ||--o{ ATTENDANCE : records
    EMPLOYEE ||--o{ TASK : owns
    CLIENT ||--o{ TASK : links
    ORGANIZATION ||--o{ ACTIVITY : produces
    ORGANIZATION ||--o{ CERTIFICATE_LOG : issues
```

The seed uses a fixed PRNG seed and fixed snapshot date. Relationships are validated by automated
tests: employee organizations/job titles, attendance employee references, task assignees, task
organization consistency and optional client ownership.

## Calculation boundaries

- Attendance rates exclude absences and leave.
- Working hours are derived from `check-in` and `check-out`; overnight/reversed windows are rejected.
- Weekend detection excludes Friday and Saturday from seeded attendance.
- Report ranges are inclusive and scoped by the active organization.
- Performance is a composite of attendance and task completion, with attendance-only scoring when an
  employee has no tasks in the range.
- All computations run in the browser and are deterministic for the seeded snapshot.

## UI system and accessibility

Reusable primitives provide consistent focus, disabled, loading, error and responsive behavior.
Modals and drawers:

- use portal rendering
- lock body scroll
- move initial focus into the dialog
- trap Tab/Shift+Tab
- close on Escape
- restore focus on close

Tables have captions and semantic headers. Charts have accessible figures and surrounding labels.
The language switch updates `lang` and `dir` on the document root. Arabic letter spacing is reset
globally because positive tracking breaks connected script shapes.

## RTL implementation

- Layout uses logical CSS utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`).
- Sidebar position, drawer direction, pagination arrows and chart axes respond to direction.
- Numbers use Latin digits for business readability while month names and copy follow the selected
  locale.
- Mixed-direction emails and phone numbers are explicitly isolated as LTR.
- The translation catalogue has full key parity, checked by tests.

## Reporting and exports

Reports are pure calculations over filtered synthetic records. CSV output is assembled in memory,
prefixed with a UTF-8 BOM and downloaded via a Blob URL. Certificate PNGs are rendered to an HTML
Canvas and downloaded locally. There is no upload, network request or server-side rendering.

## Verification strategy

- Unit tests for seed integrity, attendance math, filters, reports, translations, storage and CSV.
- Component test for rendered employee search and language/role behavior.
- TypeScript project check and ESLint.
- Browser QA for persistence, attendance editing, task transitions, exports and reset.
- Lighthouse accessibility, best-practices and SEO audits across all ten routes.
- Responsive overflow checks across 40 route/viewport combinations.
