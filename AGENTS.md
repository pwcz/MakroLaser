# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Copilot, Cursor, …) working on
MakroLaser. Humans are welcome to read it too.

## What this project is

MakroLaser is a small, static, personal nutrition calculator for **individual meals and
recipes**. It shows calories, protein, carbohydrates and fat for one meal (or one serving
of a recipe) and updates them as ingredient quantities or products change.

It is deliberately **not** a calorie tracker: no daily totals, targets, progress bars or
food diaries. See [docs/product.md](docs/product.md).

Live site: https://pwcz.github.io/MakroLaser/

## Tech stack

Vue 3 (`<script setup>`) · TypeScript (strict) · Vite · Tailwind CSS v4 · Vitest ·
`localStorage`. No backend, no external API, no router or store library.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173/
npm test           # Vitest unit tests
npm run typecheck  # vue-tsc --noEmit
npm run build      # type check + production build (base path /MakroLaser/)
```

Run `npm test` and `npm run typecheck` after every change. Run `npm run build` before
declaring a phase done.

## Repository map

| Path | Contents |
|---|---|
| `src/domain/` | Framework-independent business logic and its tests. **No Vue imports.** |
| `src/data/` | Seed data (JSON) and the code that builds the initial state. |
| `src/state/` | Vue-facing state: `useBoard` (app state + actions), `useRoute` (hash routing), `storage`. |
| `src/components/` | Vue components (UI only; calculations come from `src/domain`). |
| `src/utils/` | Display formatting (Polish number formats, plurals). |
| `docs/` | How the system works: product scope, architecture, data model, calculations, decisions, deployment. |
| `specs/` | Feature specifications, one file per feature, with status. |
| `.github/workflows/` | GitHub Pages deployment. |

## Working with specs (spec-driven workflow)

Every feature starts as a spec in `specs/`. Read [specs/README.md](specs/README.md) for
the full process. In short:

1. **Read before acting.** Read the spec you are asked to implement, plus the docs it
   links to. Inspect the existing code before changing it.
2. **Only implement specs with status `Approved`.** If a spec is `Draft`, help refine it
   (questions, risks, proposed design) but do not write code.
3. **Work phase by phase.** If a spec has phases, implement one phase, verify it, report,
   and stop. Never start the next phase without explicit approval from the user.
   Silence or general praise is not approval.
4. **Stay in scope.** Do not implement anything listed under the spec's *Non-goals*.
   If something important is missing from the spec, ask instead of guessing.
5. **Keep docs true.** If the implementation changes the data model, calculations,
   architecture or deployment, update the matching file in `docs/` in the same change.
   Record non-obvious choices in [docs/decisions.md](docs/decisions.md).
6. **Close the loop.** When a spec is done, tick its acceptance criteria, set its status
   to `Done`, and add an *Outcome* section (what was built, files touched, deviations).

At the end of every phase, report:

1. What was implemented.
2. Created and modified files.
3. Test, type check and build results.
4. Remaining issues and risks.
5. The next phase, waiting for approval.

## Rules

### Development
- Prefer simple, maintainable code. Avoid unnecessary dependencies and abstractions.
- Never add a backend, database, authentication or external API.
- If you find a significant architectural problem, explain it before working around it.

### Code quality
- Strict TypeScript. Do not silence type errors or skip failing tests.
- Business logic lives in `src/domain` and stays framework-independent.
- Every calculation or validation rule gets unit tests next to it (`*.test.ts`).
- Calculate with full precision; round only when displaying.

### Language
- Code, identifiers, comments and documentation: **English**.
- Everything the user sees in the UI (labels, messages, errors): **Polish**.

### Data
- Meals reference products by `id`; never copy nutrition values into meals.
- Saved state in the browser takes priority over the seed files. Changes to
  `src/data/*.json` only show up after a reset or import, so mention that to the user.
- Do not rename the `localStorage` keys (`macroboard.state…`): it would lose user data.

### Git
- Do not commit or push unless the user explicitly asks.
- Do not overwrite unrelated user changes.
- Preserve existing project configuration where possible.
- The repository uses the **SHA-256** object format, so `actions/checkout` does not work in
  GitHub Actions; the workflow clones with plain `git` instead.
