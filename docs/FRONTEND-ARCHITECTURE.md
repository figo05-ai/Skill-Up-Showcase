# Frontend Architecture

Skill-Up has **two separate frontends**:

1. the original production React SPA served by Laravel;
2. the independent public showcase in this repository.

They share a product domain but not a codebase. This document identifies each one explicitly.

## 1. Production frontend

### 1.1 Technology

| Layer | Technology | Evidence |
|---|---|---|
| UI runtime | React 19.2.8 | `package-lock.json`, `resources/js` |
| Routing | React Router DOM 7.18.2 | `resources/js/App.jsx` |
| Build | Vite 8.2.0 with `laravel-vite-plugin` | `vite.config.js`, `package-lock.json` |
| Styling | Tailwind CSS 4.3.3 | `package.json`, `resources/css/app.css` |
| HTTP | Axios 1.19.0 | `resources/js/api/axios.js` |
| Charts | Recharts 3.10.1 | `package.json` |
| Shell | Laravel Blade + `@vite` | `resources/views/app.blade.php` |
| State | React Context + component state | `AuthContext`, `LanguageContext` |

### 1.2 Runtime structure

```mermaid
flowchart TB
    Blade["Laravel Blade shell<br/>app.blade.php"] --> Vite["Vite-built JS/CSS"]
    Vite --> Root["main.jsx"]
    Root --> App["App.jsx<br/>BrowserRouter"]
    App --> Auth["AuthProvider"]
    Auth --> Lang["LanguageProvider"]
    Lang --> Routes["Route table"]
    Routes --> Public["Landing / Login"]
    Routes --> Guard["PrivateRoute<br/>token check"]
    Guard --> Layout["Layout<br/>sidebar + topbar"]
    Layout --> Pages["21 page components<br/>dashboard, employees, clients,<br/>attendance, tasks, reports,<br/>certificates, settings, dev tools"]
    Pages --> Axios["Axios client<br/>/api + Bearer token"]
    Pages --> Local["localStorage<br/>token + cached user"]
```

### 1.3 Routing

| Route | Module |
|---|---|
| `/` | Public landing page |
| `/login` | Login |
| `/admin/job-titles` | Job-title editor |
| `/dashboard` | Dashboard |
| `/employees` | Employee directory |
| `/employees/:id` | Employee profile |
| `/companies/:id` | Company details |
| `/clients` | Client directory |
| `/reports` | Attendance reports |
| `/task-reports` | Task reports |
| `/employee-performance` | Performance reports |
| `/certificates` | Certificate generator |
| `/detailed-attendance` | Detailed attendance |
| `/remote-workers` | Remote-worker view |
| `/settings` | Settings and user administration |
| `/dev` | Admin developer tools |
| `*` | Redirect to landing |

`PrivateRoute` checks for a stored token and redirects to `/login` when absent. This is a client-side
convenience guard, not the server authorization boundary.

### 1.4 Components and layouts

- `Layout` provides the responsive sidebar, topbar, language switch, account area, and page outlet.
- Shared components include `ClientSelect`, `DeleteConfirmModal`, and `ReportTemplate`.
- Feature pages own their local forms, tables, filters, drawers, and report controls.
- Styling is primarily Tailwind utility classes with page-level composition; there is no separate
  production design-system package in the repository.
- The application is Arabic-first RTL with a language context and a translation catalogue.

### 1.5 State management

- `AuthContext` owns `user`, `token`, `loading`, login, logout, and local user updates.
- `LanguageContext` owns the selected language and translation function.
- Page-level state handles filters, forms, modals, selected rows, and report parameters.
- Authentication credentials are persisted in `localStorage`; there is no global Redux/Zustand store.

### 1.6 API integration

`resources/js/api/axios.js`:

- uses a relative `/api` base URL;
- attaches the Bearer token from `localStorage`;
- converts outgoing camelCase payloads to snake_case;
- maps legacy frontend paths to the current Laravel resources;
- unwraps the `{ status, message, data }` response envelope;
- clears local credentials and redirects on `401`;
- normalizes error messages for the UI.

### 1.7 Forms and validation

- Forms are controlled React components with local state.
- Client-side checks cover required fields, numeric values, dates, and basic shape.
- The authoritative validation is the Laravel Form Request on the API.
- Server `422` errors are surfaced through the page's error state/toast.
- Some pages use browser confirmation dialogs for destructive actions.

### 1.8 Loading and error states

- `AuthContext` renders a full-page loading state while restoring local credentials.
- Login has a loading button and an inline error panel.
- Feature pages use local loading flags, empty states, and error messages.
- There is no shared production error boundary in the inspected App component; page-level handling
  is the primary strategy.
- A `401` interceptor clears local credentials and redirects to login.

### 1.9 Build and deployment

- `npm run build` runs Vite and emits hashed assets.
- Laravel's Blade shell loads the Vite entry through `@vite`.
- The SPA and API are served from the same Laravel origin.
- Production hosting details are intentionally omitted.

## 2. Public showcase frontend

The public showcase is a separate React/TypeScript SPA in `demo/frontend`.

| Layer | Technology |
|---|---|
| UI | React 19, TypeScript 5.9 |
| Build | Vite 7 |
| Routing | React Router 7 with lazy routes |
| Styling | Tailwind CSS 4 + design tokens |
| Charts | Recharts 3 |
| Icons | Lucide React |
| Fonts | Tajawal + Inter via Fontsource |
| State | `DemoContext` + typed actions |
| Persistence | `localStorage` with debounced writes |
| Tests | Vitest + Testing Library + jsdom |
| Deployment | Vercel static SPA |

It has ten routes (`/`, `/employees`, `/organizations`, `/job-titles`, `/attendance`, `/tasks`,
`/clients`, `/reports`, `/certificates`, `/settings`), no API client, no authentication, and synthetic
data only. Detailed showcase structure is in [Frontend Architecture — Showcase](architecture.md) and
[Demo Boundaries](demo-boundaries.md).

## 3. Production vs showcase frontend

| Dimension | Production frontend | Public showcase |
|---|---|---|
| Source | Private Laravel repository | This public repository |
| Runtime | React SPA served by Laravel | React SPA served by Vercel static host |
| Routing | React Router 7 | React Router 7 with lazy routes |
| API | Same-origin `/api` via Axios | None |
| Auth | Sanctum token + `AuthContext` | No auth; Admin/Viewer UI simulation |
| State | Context + page state | `DemoContext` + localStorage |
| Data | Production database | Deterministic synthetic seed |
| Reports | Server PDF/Excel generation | Browser CSV and Canvas PNG |
| Certificates | Server mPDF/ZIP workflow | Browser preview/PNG + simulated batch |
| Deployment | Laravel host + queue/cron | Vercel static SPA |

The showcase is not a replica of the production UI. Navigation, visual hierarchy, responsive
behavior, and several workflows were independently designed for the demonstration.

## 4. Related documents

- [Production Architecture](PRODUCTION-ARCHITECTURE.md)
- [API Design](API-DESIGN.md)
- [Authentication](AUTHENTICATION.md)
- [Authorization](AUTHORIZATION.md)
- [Showcase Frontend Architecture](architecture.md)
- [Demo Boundaries](demo-boundaries.md)
