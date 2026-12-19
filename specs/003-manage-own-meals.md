# 003. Rename and delete own meals

- **Status:** Done
- **Created:** 2026-12 (written retroactively)
- **Related:** [002](002-multi-serving-recipes.md), [decision D6](../docs/decisions.md)

## Problem

After creating meals with "Nowy posiłek", a typo in the name or a test meal could not be
fixed or removed.

## Goals

- Rename and delete meals the user created.

## Non-goals

- Deleting or renaming seed meals (they have "Przywróć domyślne wartości" instead).
- Changing a meal's category (possible future spec).
- Undo after deleting.

## Requirements

1. A meal is a *user meal* when its id is not in `src/data/meals.json`.
2. User meals show a pencil button next to the title, with the label "Zmień nazwę posiłku".
   It opens an inline input: Enter saves, Escape cancels, and an empty name is not saved.
3. Renaming changes only the name; the id and the meal's address stay the same.
4. User meals show "Usuń posiłek", which asks for confirmation, removes the meal and goes
   back to the welcome screen.
5. Seed meals show neither control.

## Acceptance criteria

- [x] Renamed meal shows the new name in the sidebar and in search.
- [x] Deleted meal disappears from the sidebar and stays deleted after a refresh.
- [x] Seed meals cannot be renamed or deleted, even by calling the actions directly.
- [x] `cleanMealName` has unit tests.
- [x] Tests, type check and build pass.

## Outcome

Implemented as specified in `useBoard` (`isUserMeal`, `renameMeal`, `deleteMeal`) and
`MealView.vue`.
