# Validation Report

> **Scope note:** this is the recorded application validation for the frontend-only showcase
> (12 December 2026). The later documentation-only upgrade did not modify application code,
> dependencies, screenshots, or deployment configuration, and did not rerun the application build.
> Documentation-specific checks are reported in the final task report.

Release candidate validation for the frontend-only Skill-Up Showcase.

- Validation date: 12 December 2026
- Application path: `demo/frontend`
- Runtime: Node.js 22
- Deployment status: live in production
- Production URL: <https://skill-up-showcase.vercel.app>

## Required commands

Executed from `demo/frontend`:

```text
npm run typecheck
npm run lint
npm test
npm run build
npm audit --omit=dev
```

| Check | Result |
| --- | --- |
| TypeScript (`tsc -b`) | Passed |
| ESLint | Passed |
| Vitest | 8 test files, 42 tests passed |
| Vite production build | Passed, output in `dist/` |
| Production dependency audit | 0 vulnerabilities |

## Automated test inventory

- Deterministic seed counts, uniqueness and relational integrity.
- Attendance working-hour math, validation and scoped day summaries.
- Employee search, Arabic normalization, filters, sorting, pagination and tenure.
- Report calculations, date scoping, performance order and task totals.
- Arabic/English translation key parity.
- localStorage round-trip, corrupted data recovery and reset.
- CSV escaping, Arabic content and filename handling.
- Rendered employee directory, English interface, language/RTL switch and admin/viewer visibility.

## Browser validation

Verified on the production build served locally:

- Employee creation, toast feedback and updated totals.
- Viewer banner, hidden management controls and disabled bulk generation.
- Arabic ↔ English switch with RTL document direction.
- Attendance check-out edit with automatic hours recalculation and saved state.
- Task stage transition and updated board state.
- Certificate PNG generation and simulated progress to completion.
- CSV download containing Arabic headers and attendance rows.
- Reset Demo Data restoring the 40-employee seed and default preferences.
- Direct route loading on all ten module URLs.

## Lighthouse

Final audits on all ten routes:

| Route | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- |
| `/` | 100 | 100 | 100 |
| `/employees` | 100 | 100 | 100 |
| `/organizations` | 100 | 100 | 100 |
| `/job-titles` | 100 | 100 | 100 |
| `/attendance` | 100 | 100 | 100 |
| `/tasks` | 100 | 100 | 100 |
| `/clients` | 100 | 100 | 100 |
| `/reports` | 100 | 100 | 100 |
| `/certificates` | 100 | 100 | 100 |
| `/settings` | 100 | 100 | 100 |

These audits are a useful release signal, not a formal WCAG certification.

## Responsive checks

Browser measurement at 390px, 768px, 1024px and 1440px across all ten routes:

- 40 route/viewport combinations checked.
- 0 horizontal page overflows.
- Mobile navigation, stacked cards and table containment verified.

## Screenshot review

Eight fresh screenshots were captured from the final production build:

1. Dashboard
2. Employees
3. Organizations
4. Attendance
5. Tasks
6. Reports
7. Certificates
8. Mobile responsive interface

Review notes:

- Synthetic names, organizations and records only.
- No credentials, tokens, production URLs, customer records or private source.
- No old production screenshots are included.
- Desktop captures are 1440×900; mobile capture is 390×844 CSS pixels at 2× density.

## Publication safety checklist

- [x] Target repository verified as not yet existing.
- [x] Original production repositories and project untouched.
- [x] Old production documentation and screenshots moved outside the publishable repository.
- [x] Root README rewritten for the showcase.
- [x] `showcase.json` prepared with `backend_required: false` and no invented demo URL.
- [x] `.gitignore` excludes dependencies, builds, environment files and tooling output.
- [x] Secrets scan performed on publishable files.
- [x] Exact staged file list reviewed before commit.
- [x] Human approval for public GitHub publication.
- [x] Independent GitHub repository creation and push.
- [x] Independent Vercel project creation and production deployment.
- [x] Live URL verified and added to README and `showcase.json`.

## Post-deployment checklist

- [x] Open the deployed application in a clean browser profile.
- [x] Verify assets, fonts, favicon and `robots.txt`.
- [x] Verify direct navigation to all ten routes.
- [x] Verify Arabic RTL, English switching and responsive layout.
- [x] Verify no console errors and no failed network requests.
- [x] Update `demo_url` in `showcase.json`.
- [x] Replace the pending live-demo note in `README.md`.
- [x] Set the GitHub repository homepage to the verified deployment URL.
