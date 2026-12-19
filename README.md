# MakroLaser

A lightweight personal nutrition calculator for individual meals. It is a static
Vue 3 + TypeScript app with no backend: all data is stored in the browser's
`localStorage`. The UI is in Polish.

## Project documentation

- [AGENTS.md](AGENTS.md): rules and workflow for AI coding agents.
- [docs/](docs/): how the app works (product scope, architecture, data model,
  calculations, decisions, deployment).
- [specs/](specs/): one spec per feature, with its status. Start new features here.

## Local development

Requires Node.js 24.

```bash
npm install
npm run dev        # dev server at http://localhost:5173/
npm test           # unit tests (Vitest)
npm run typecheck  # vue-tsc
npm run build      # type check + production build into dist/
npm run preview    # serve the production build locally
```

The initial meals and products live in `src/data` (see `src/data/README.md`).

## Deployment (GitHub Pages)

The workflow in `.github/workflows/deploy.yml` runs on every push to `main` (or
manually from the Actions tab). It installs dependencies, runs the tests, builds the
app and publishes `dist/` to GitHub Pages.

One-time setup: in the repository go to **Settings → Pages → Source** and choose
**GitHub Actions**.

The production build is served from `/MakroLaser/`, configured as `PAGES_BASE` in
`vite.config.ts`. If the repository is renamed, update that value.

## Data

Each browser and each address (localhost vs. GitHub Pages) keeps its own data. To
move your meals and products, use **Ustawienia → Eksportuj JSON** on one and
**Ustawienia → Importuj JSON** on the other.
