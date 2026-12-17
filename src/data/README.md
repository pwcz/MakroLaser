# Initial dataset

These files are the application's **initial data** (seed). They contain no logic.

- `products.json` – product database. Nutritional values are **per 100 g or 100 ml**
  (`unit`). The current values are typical label values used as examples: replace
  them with the numbers from your own product labels.
- `meals.json` – meals. Ingredients reference products by `id` only; nutritional
  values are never duplicated here. Quantities are for the **whole recipe**; the
  optional `servings` field (default 1) says how many servings it makes, and the app
  shows calories and macros for one serving.
- `categories.json` – the four fixed meal categories (Polish labels).

## Ingredient fields

| Field | Meaning |
|---|---|
| `productIds` | Compatible products. More than one entry shows a product selector. All must share the same unit. |
| `defaultProductId` | Product restored by the per-meal reset. |
| `selectedProductId` | Product selected initially (normally the same as the default). |
| `quantity` | Initial quantity, restored by the per-meal reset. |
| `step` | Optional step for the +/- buttons (default 5). |

`seed.test.ts` checks that every reference is valid, so `npm test` will catch typos
after editing these files.

Note: once the app has saved your configuration in the browser, changes to these
files are only visible after a reset (or a JSON import).
