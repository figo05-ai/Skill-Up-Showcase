# Demo Boundaries

Skill-Up Showcase is an interactive frontend demonstration. The production Skill-Up platform is a
separate private Laravel + React system; its sanitized architecture is documented in
[Production Architecture](PRODUCTION-ARCHITECTURE.md).

This document separates genuinely implemented browser behavior from simulated or intentionally absent
backend behavior in the public showcase.

## Implemented in the browser

| Capability | Implementation |
| --- | --- |
| Navigation | React Router SPA routes with direct URL support and Vercel fallback |
| Data source | Deterministic synthetic seed generated in TypeScript |
| Persistence | localStorage with debounced saves, validation and reset |
| Employee management | Add/edit forms, validation, search, filters, sort, pagination and profile drawer |
| Organization management | Add/edit, metrics, contact details, team/client previews and workspace filtering |
| Job titles | Add/edit, duties, department/level metadata and employee coverage |
| Attendance | Daily records, status filtering, date strip, working-hour math and edit modal |
| Tasks | Kanban columns, drag-and-drop, accessible transitions, priorities, assignment and progress |
| Clients | Directory, filters, linked tasks, details and add/edit |
| Reports | Attendance, performance and task analytics with date/org scoping and CSV download |
| Certificates | Employee selection, template/type preview, Canvas PNG and simulated bulk progress |
| Preferences | Language, role simulation, workspace, demo banner, reduced motion and reset |
| Accessibility | Focus-trapped dialogs, labels, semantic tables, skip link, reduced motion, contrast |
| Responsive UI | Mobile drawer, stacked layouts and contained table scrolling |

## Simulated or not implemented

| Area | Status | Clarification |
| --- | --- | --- |
| Authentication | Not implemented | No login, session, token or identity provider |
| Authorization | UI simulation only | Admin/Viewer changes interface controls; it enforces no security |
| Backend/API | Not implemented | No requests leave the browser for application data |
| Database | Not implemented | All records are synthetic and local |
| Server-side validation | Not implemented | Forms validate only in the browser |
| Background jobs | Not implemented | Bulk certificate progress advances with local timers |
| Email/SMS | Not implemented | No delivery service is connected |
| Report rendering | Browser-only | CSV is assembled locally; no PDF/Excel server pipeline |
| Notifications | Derived UI | Alerts are calculated from current demo data |
| Payroll/attendance devices | Not implemented | No hardware, banking or payroll integration |
| Multi-tenancy | Not implemented | Workspace filtering is a UI preference |
| Audit log | Not implemented | Activity feed is demo state, not an immutable audit trail |

## Data and privacy

- All people, organizations, IDs, emails and phone numbers are fictional.
- Email addresses use reserved `.example` domains.
- No production credentials, environment files, customer records or internal endpoints are present.
- Clearing browser site data removes local changes.
- Do not enter real personal, payroll or client data into the demo.

## Role simulation

The role switch exists to demonstrate conditional interface behavior. It can be changed at any time
from the topbar or Settings and must never be represented as real authentication, authorization or
tenant isolation.

## Publication boundary

Original production documentation, reference screenshots and private project materials are excluded
from this repository. Public screenshots were captured from this showcase using synthetic data and
reviewed for sensitive information.
