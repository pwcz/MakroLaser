# 001. Core meal calculator

- **Status:** Done
- **Created:** 2026-12 (written retroactively from the original project brief)
- **Related:** [docs/product.md](../docs/product.md), [docs/architecture.md](../docs/architecture.md), [docs/calculations.md](../docs/calculations.md)

## Problem

The user eats similar meals every day but often changes quantities (50 g of oats instead
of 70 g) or products (a different almond milk). Full calorie trackers make this slow, and
daily tracking already happens in Fitatu. A fast calculator for individual meals is
missing.

## Goals

- See kcal, protein, carbs and fat for a chosen meal, updated instantly on every change.
- Edit quantities, switch between alternative products, add and remove ingredients.
- Manage a small product database, including custom products.
- Keep everything in the browser, with backup and reset.

## Non-goals

- Daily summaries, totals, targets, progress bars or food logs.
- Backend, accounts, external food databases.
- Deployment (separate spec: [005](005-github-pages-deployment.md)).

## Requirements

### Layout and navigation
1. A full-height left sidebar with search and the categories "Śniadanie", "Obiad",
   "Kolacja", "Przekąski". Categories expand and collapse without leaving the current page.
2. Clicking a meal opens it in the main area.
3. On mobile (below `md`) the sidebar becomes a drawer.
4. The start page is a welcome screen, not a catalog or a daily overview.

### Search
5. Searching covers all meals, ignores case and Polish diacritics, expands matching
   categories, highlights matches, and Enter opens the first result.

### Meals and ingredients
6. Each ingredient row shows the product name, quantity with unit, kcal and macros.
7. Quantities are editable by typing (comma or dot) and with −/+ buttons using the
   ingredient's step.
8. Ingredients with several products show a dropdown with product names. Switching keeps
   the quantity and recalculates immediately.
9. Ingredients can be added to and removed from a meal.
10. A meal summary shows total kcal, protein, carbs, fat and the estimated weight
    ("1 ml liczony jako 1 g", before cooking).
11. "Przywróć domyślne wartości" restores a seed meal's quantities and default products.

### Products
12. Products have id, name, unit (g/ml) and values per 100 g/ml.
13. Custom products can be added; products can be edited; unused custom products can be
    deleted. A used product's unit cannot change.

### Persistence
14. Quantities, selected products, custom products, meals and expanded categories persist
    in `localStorage` and are restored after a refresh.
15. "Eksportuj JSON" and "Importuj JSON" back up and restore everything; imports are
    validated with Polish error messages.
16. "Przywróć konfigurację początkową" restores the seed data.

### Data
17. Seed data in JSON, separate from logic, starting with one realistic oatmeal recipe
    that has at least two almond milk alternatives.
18. Meals reference products by id; nutrition values are never duplicated in meals.

## Design notes

See [docs/architecture.md](../docs/architecture.md). Key choices: framework-independent
`src/domain`, a singleton composable instead of Pinia, hash routing
([decisions D1–D4](../docs/decisions.md)).

## Phases

1. **Architecture and planning:** inspect the repo, propose types, folders, calculation
   engine, components and risks. No code.
2. **Data model and calculation engine:** types, seed JSON, `nutrition.ts`, unit tests.
3. **Main UI:** layout, sidebar, search, meal view, ingredient editing, product dropdowns.
4. **Persistence and configuration:** `localStorage`, product management, import/export,
   reset.

## Acceptance criteria

- [x] Changing a quantity or product updates the ingredient row and the summary instantly.
- [x] No daily totals or targets anywhere in the UI.
- [x] Search finds "owsianka" when typing "OWS" or "owsianka" without diacritics.
- [x] Data survives a page refresh; a broken saved state does not crash the app.
- [x] Export → reset → import gives back the same configuration.
- [x] Unit tests cover calculations (zero and decimal quantities, substitutions, totals),
      search, quantity parsing, validation and storage.
- [x] Tests, type check and build pass.

## Outcome

Implemented in four approved phases. Adjustments made during the work:

- The "daily overview" from the original brief became a welcome screen (no daily data).
- The seed started with only the oatmeal recipe; the user then replaced the seed with
  their real products and meals.
- Table layouts switch at `lg` instead of `md`, because ingredient names were squeezed to a
  single letter at around 800 px.
- A `pluralize` helper was added for correct Polish plurals ("1 posiłek", "5 posiłków").
