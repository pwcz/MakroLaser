# Data model

Source of truth: [`src/domain/types.ts`](../src/domain/types.ts). This page explains the
*why*; the types file has the exact fields.

```
AppState
├── schemaVersion: 1
├── products: Product[]          product database
├── meals: Meal[]                each meal → ingredients → product ids
└── ui: { expandedCategoryIds }  which sidebar categories are open
```

Categories are fixed and come from `src/data/categories.json`; they are not part of the
saved state.

## Product

A product is a real item with label values **per 100 g or per 100 ml** (`unit`).

- `id` is a readable slug (`turkey-breast`, `mutti-polpa`). New IDs are generated from the
  name with Polish characters folded and a `-2`, `-3` suffix when needed.
- `isCustom: true` marks products created in the app. Only custom products that no meal
  uses can be deleted, so no ingredient ever points to a missing product.
- The unit of a product cannot change while a meal uses it.

## Meal

- `categoryId`: one of `breakfast`, `lunch`, `dinner`, `snacks`.
- `ingredients`: quantities for the **whole recipe**.
- `servings` (optional, default 1): how many servings the recipe makes. Nutrition is
  displayed per serving; quantities are never divided.

A meal is a **seed meal** if a meal with the same `id` exists in `src/data/meals.json`.
Seed meals can be reset to their defaults; all other meals are **user meals**, which can be
renamed and deleted.

## MealIngredient

An ingredient is a *slot* in a meal (e.g. "Mleko migdałowe") that one of several
compatible products can fill.

| Field | Meaning |
|---|---|
| `id` | Unique within the meal. |
| `name` | Generic role shown to the user. |
| `productIds` | Compatible products. More than one → a product dropdown is shown. All must share one unit. |
| `defaultProductId` | Product restored by the per-meal reset. |
| `selectedProductId` | Product currently used for calculations. |
| `quantity` | Amount in the shared unit. Kept when switching products. |
| `step` | Optional step for the −/+ buttons (default 5). |

Switching the product changes only `selectedProductId`; it never edits the product.

Alternatives can be added and removed in the app (spec 007; rules in
`addAlternative` / `removeAlternative` in `src/domain/meals.ts`):

- Only a product with the same unit that is not in the list yet can be added. It is
  appended and becomes the selected product; the default stays.
- The last product cannot be removed. Removing the default makes the selected product the
  default (or the first remaining one if the selected product was removed too). Removing
  the selected product selects the default.
- Neither changes `quantity`, `step`, `name` or `id`, and neither touches the product
  database. Resetting a seed meal restores its seed alternatives.

## Validation

`validateAppState` (in `src/domain/validation.ts`) checks imported and loaded data:
types, units, categories, positive servings, unique IDs, and that every ingredient's
products exist and share one unit. Errors are Polish sentences shown to the user.

## Schema changes

`schemaVersion` is `1`. A new **optional** field (like `servings`) does not need a new
version: old data simply lacks it. A breaking change (renamed or required field) must
bump the version and add a migration in `loadState`, so existing users keep their data.
