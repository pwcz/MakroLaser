# 002. Multi-serving recipes

- **Status:** Done
- **Created:** 2026-12 (written retroactively)
- **Related:** [docs/data-model.md](../docs/data-model.md), [docs/calculations.md](../docs/calculations.md), [decision D5](../docs/decisions.md)

## Problem

Some meals are cooked as one big pot and eaten over several days: 600 g of turkey, two cans
of tomato pulp (800 g), corn, beans, rice. The user knows what goes into the pot, not what
goes into one serving, and needs macros per serving.

## Goals

- Create a meal by entering whole-recipe amounts and the number of servings.
- See kcal and macros for one serving, plus the whole-recipe totals.
- Change the serving count later.

## Non-goals

- Weighing the cooked dish (cooked weight per serving).
- Tracking how many servings are left.

## Requirements

1. "Nowy posiłek" has fields for the name, category, "Liczba porcji w przepisie" and
   ingredient rows (product + whole-recipe quantity).
2. The serving count must be a number greater than 0; decimals such as 2.5 are allowed.
3. Validation errors are Polish, for example "Liczba porcji musi być liczbą większą od zera."
   and "Składnik nr 2: podaj prawidłową ilość.".
4. Saved meals keep quantities **exactly as entered** and store `servings`.
5. The meal view shows "1 porcja z N porcji", the per-serving summary, a "Liczba porcji"
   input, and "Cały przepis (N porcje): X kcal · Y g".
6. Ingredient rows show per-serving nutrition, so the rows add up to the summary.
7. Meals without `servings` behave as before (1 serving) and show no serving texts.
8. The per-meal reset restores the seed's serving count.

## Design notes

- `Meal.servings?: number` is optional, so no schema version bump is needed.
- `mealServingTotals` in `src/domain/nutrition.ts` returns `whole` and `perServing`.
- `isValidServings` / `getServings` live in `src/domain/meals.ts`; validation of imported
  data accepts only positive numbers.

## Acceptance criteria

- [x] Turkey recipe (600 g turkey, 800 g pulp, …, 3 servings) shows 633 kcal per serving
      and 1898 kcal for the whole recipe.
- [x] Changing servings to 4 shows 475 kcal; 2.5 shows 759 kcal; 0 is rejected.
- [x] Quantities never change when the serving count changes.
- [x] Imported data with `servings: 0` or `"3"` (string) is rejected.
- [x] Tests, type check and build pass.

## Outcome

The first implementation **divided quantities by the serving count** when the meal was
created and did not store `servings`. That matched the literal request but not the user's
intent ("provide amount for whole cooking … macros will be divided by 3"). It was
reworked to store whole-recipe quantities plus `servings`.

Lesson for future specs: state explicitly **what is stored** and **what is only
displayed**. That single sentence would have prevented the rework.
