# Deployment

The app is deployed to GitHub Pages at https://pwcz.github.io/MakroLaser/.

## How it works

`.github/workflows/deploy.yml` runs on every push to `main` and can be started manually
from the Actions tab.

1. **build** job:
   - clone the repository with plain `git` (see below);
   - set up Node 24 with an npm cache;
   - `npm ci`, `npm test`, `npm run build` (the build includes the type check);
   - upload `dist/` as the Pages artifact.
2. **deploy** job: publish the artifact to the `github-pages` environment.

If tests or the type check fail, nothing is published and the previous version stays live.

## Base path

The site is served from `/MakroLaser/`. `vite.config.ts` sets
`base: '/MakroLaser/'` (`PAGES_BASE`) for builds only; the dev server stays at `/`.
If the repository is renamed, update `PAGES_BASE`.

## One-time GitHub setup

1. **Settings → Pages → Source:** GitHub Actions.
2. **Settings → Environments → github-pages → Deployment branches:** allow `main`.

## SHA-256 repository

The repository uses Git's SHA-256 object format. `actions/checkout` does not support it,
so the workflow runs:

```bash
git clone --depth 1 --branch "$GITHUB_REF_NAME" "https://github.com/$GITHUB_REPOSITORY.git" .
```

This works because the repository is public.

## Checking a production build locally

```bash
npm run build
```

`dist/` expects to be served under `/MakroLaser/`. To try it, copy `dist` into a folder
named `MakroLaser` and serve its parent, for example:

```bash
mkdir -p /tmp/site && rm -rf /tmp/site/MakroLaser && cp -R dist /tmp/site/MakroLaser && python3 -m http.server 4175 -d /tmp/site
```

Then open http://localhost:4175/MakroLaser/.

## Data on the deployed site

Each address keeps its own `localStorage`. Move data between localhost, the live site and
other devices with *Ustawienia → Eksportuj JSON / Importuj JSON*.
