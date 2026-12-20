# Specs

A spec describes **one feature or change**: why it is needed, what exactly should happen,
and how we know it is done. Specs are written before code, reviewed by the user, and then
implemented by an agent (or a human) phase by phase.

`docs/` describes how the system works **now**. `specs/` describes **changes** to it.
When a spec is done, anything it changed in the system's design is reflected in `docs/`.

## Files

- `NNN-short-name.md`: one spec per file, numbered in order of creation (`007-…`).
- [`_template.md`](_template.md): copy it to start a new spec.

Specs 001–005 were written **after the fact** from the project history, so they read as
records of what was built. Spec 006 was the first one written before implementation.

## Status lifecycle

```
Draft → Approved → In progress → Done
              ↘ Rejected / Superseded
```

| Status | Meaning | Who changes it |
|---|---|---|
| Draft | Being written; open questions allowed. No code yet. | Anyone |
| Approved | The user agreed with the spec. Implementation may start. | The user |
| In progress | Being implemented, phase by phase. | Agent, when starting |
| Done | Acceptance criteria met and verified; *Outcome* filled in. | Agent, with the user's OK |
| Rejected / Superseded | Not doing it, or replaced by another spec (link it). | The user |

## Writing a good spec

- **Problem first.** Describe the situation and why it is a problem before the solution.
- **Non-goals are as important as goals.** They stop scope creep, for people and agents.
- **Requirements are testable.** "Shows kcal per serving, rounded to whole numbers"
  instead of "shows nutrition nicely".
- **Acceptance criteria are checkboxes** that someone can verify in the app or in tests.
- **Name the UI texts** in Polish when they matter; the code stays in English.
- **Open questions** are listed explicitly and answered before approval.
- **Small specs.** If a spec needs more than three phases, split it.

## Implementing a spec with an agent

A typical prompt:

> Read AGENTS.md and specs/007-meal-categories.md. Propose the design for phase 1 and
> list the files you will change. Wait for my approval before writing code.

Then, phase by phase:

1. The agent proposes, you approve.
2. The agent implements, runs tests, type check and build, and reports.
3. You review in the app and approve the next phase (or ask for changes).
4. When everything is done, the agent ticks the acceptance criteria, sets the status to
   `Done`, writes the *Outcome* and updates `docs/` if needed.

Committing and pushing happen only when you ask.

## Index

| # | Spec | Status |
|---|---|---|
| 001 | [Core meal calculator](001-core-meal-calculator.md) | Done |
| 002 | [Multi-serving recipes](002-multi-serving-recipes.md) | Done |
| 003 | [Rename and delete own meals](003-manage-own-meals.md) | Done |
| 004 | [MakroLaser branding and icons](004-branding-and-icons.md) | Done |
| 005 | [GitHub Pages deployment](005-github-pages-deployment.md) | Done |
| 006 | [Android home screen install](006-android-home-screen.md) | Done |
| 007 | [Manage product alternatives of an ingredient](007-ingredient-alternatives.md) | Done |
