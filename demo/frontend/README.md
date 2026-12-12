# Skill-Up Showcase — Frontend

An Arabic-first, frontend-only HRMS demonstration built with React 19, TypeScript, Vite, Tailwind
CSS 4, React Router, Lucide React and Recharts.

## Run locally

```bash
npm install
npm run dev
```

Node.js >= 20.19 is required (Node 22 recommended).

## Verify

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The production build is written to `dist/`.

## Demo boundaries

- All data is synthetic and generated deterministically in `src/data/seed.ts`.
- Edits persist in `localStorage` under `skillup.showcase.demo.v1`.
- There is no backend, API, database, authentication, real authorization or server-side processing.
- Admin/Viewer is a UI simulation only.
- Bulk certificate generation is a browser-side progress simulation.
- CSV exports and certificate PNGs are generated locally in the browser.

The full architecture, module status, deployment notes and limitations are documented in the
[project README](../../README.md) and [public docs](../../docs/).

## Vercel

Set the project Root Directory to `demo/frontend`, use `npm run build`, and set the output directory
to `dist`. `vercel.json` contains the SPA history-routing fallback. No environment variables are
required.
