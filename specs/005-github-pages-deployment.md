# 005. GitHub Pages deployment

- **Status:** Done
- **Created:** 2026-12 (written retroactively; phase 5 of the original brief)
- **Related:** [docs/deployment.md](../docs/deployment.md), [decision D8](../docs/decisions.md)

## Problem

The app only ran on `localhost`, so it could not be used on a phone or away from the
computer.

## Goals

- The app is available at a public URL and updates automatically after every push to
  `main`.

## Non-goals

- Custom domain.
- Syncing data between devices (data stays in each browser).

## Requirements

1. Production builds use the base path `/MakroLaser/`; the dev server keeps `/`.
2. A GitHub Actions workflow on push to `main` (and manual runs) installs dependencies,
   runs tests, builds (including the type check) and publishes `dist/` to Pages.
3. Failing tests or type errors prevent deployment.
4. A README documents running, testing and deploying.
5. All pages, the favicon and the logo load under `/MakroLaser/`, including after a refresh
   on `#/meal/<id>`.

## Acceptance criteria

- [x] The production build works when served from `/MakroLaser/` locally.
- [x] Pushing to `main` deploys to https://pwcz.github.io/MakroLaser/.
- [x] The user confirmed the live site works.

## Outcome

Two problems came up that the spec had not anticipated:

1. The GitHub repository had been created with the **SHA-256** object format, while the
   local repository used SHA-1, so the push failed. The local repository was re-created as
   SHA-256. Then `actions/checkout` failed on SHA-256, so the workflow clones with plain
   `git`.
2. The `github-pages` environment did not allow deployments from `main`. The user added
   `main` in *Settings → Environments*.

Lesson: list external setup (repository settings, permissions) as explicit steps in the
spec, with an owner.
