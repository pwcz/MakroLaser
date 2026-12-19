@AGENTS.md

# Claude Code notes

Everything in AGENTS.md applies. The notes below are specific to Claude Code.

## Specs and phases

- When asked to implement a spec, start in plan mode: read the spec and the docs it links,
  then present the plan for the **current phase only** and wait for approval.
- If a spec is still `Draft`, ask its open questions (AskUserQuestion works well) instead
  of choosing answers yourself.
- After each phase, stop and report as AGENTS.md describes. A new user message about the
  next phase is the approval; anything vaguer is not.

## Running and checking the app

- The user usually has their own dev server running on port 5173, holding their real data
  in that origin's `localStorage`. Do not stop it, and do not test against it.
- To check changes in the browser preview, start a separate server on port **5174**. A
  different port is a different origin, so test data never mixes with the user's data.
  - Vite refuses to start a second dev server for the same project; pass `--bypass-lock`.
  - Add a temporary entry to `.claude/launch.json` and remove it afterwards.
- To check a production build, serve `dist/` from a folder named `MakroLaser` with a plain
  static server (see docs/deployment.md). `vite preview` returned 404 for the JS bundle in
  the in-app browser, so don't rely on it.
- Clean up after checking: stop servers you started, delete `dist/`, and clear any test
  data you created.

## Data files

- After editing `src/data/*.json`, remind the user that the change appears only after
  *Ustawienia → Przywróć konfigurację początkową* (export a backup first) or an import.
- Do not invent nutrition values silently. If a label value is unknown, use a typical
  value, say which values are estimates, and offer to correct them later.

## Git and GitHub

- The repository is SHA-256. `gh` is not installed; the GitHub REST API (unauthenticated,
  public repository) is enough to read workflow runs and their errors.
- Repository settings (Pages, environments) cannot be changed from here: give the user
  the exact steps.
