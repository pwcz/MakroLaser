# Nutrition calculations

All calculations live in [`src/domain/nutrition.ts`](../src/domain/nutrition.ts) and are
covered by `nutrition.test.ts`. They do not depend on Vue.

## Ingredient

```
nutrition = product.per100 × quantity / 100
```

for each of kcal, protein, carbs and fat, using the ingredient's **selected** product.
Negative or non-finite quantities count as 0 (`sanitizeQuantity`). If the selected product
is missing, the ingredient contributes nothing and its id is reported in
`missingIngredientIds`.

## Meal (whole recipe)

`mealTotals(meal, products)` sums all ingredients:

- `nutrition`: the sum of ingredient nutrition.
- `weight`: the sum of quantities, treating **1 ml as 1 g**. Shown as an estimate of the
  raw ingredient weight before cooking.

## Per serving

`mealServingTotals(meal, products)` returns `{ servings, whole, perServing }`, where
`perServing` is `whole` divided by `servings` (nutrition and weight). Each ingredient row
also shows its own per-serving values, so the rows add up to the summary.

Example: turkey with beans, corn and rice, 3 servings:

| | Whole recipe | 1 serving |
|---|---|---|
| kcal | 1898 | 633 |
| weight | 2105 g | 702 g |

## Precision

Values keep full floating-point precision in the state and in every calculation. Rounding
happens only in `src/utils/format.ts` when displaying:

- kcal: whole numbers;
- macros: up to one decimal place, Polish formatting (`62,7`);
- quantities: up to two decimal places, without thousands separators;
- `-0` is never shown.

## Quantity input

`src/domain/quantity.ts`:

- `parseQuantity` accepts a comma or a dot as the decimal separator and rejects empty or
  negative input.
- `stepQuantity` applies the −/+ step without floating-point drift and never goes below 0.
