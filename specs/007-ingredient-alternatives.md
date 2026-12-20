# 007. Manage product alternatives of an ingredient

- **Status:** Done
- **Created:** 2026-12-20
- **Related:** [docs/data-model.md](../docs/data-model.md) (MealIngredient),
  [docs/product.md](../docs/product.md), [001](001-core-meal-calculator.md),
  [003](003-manage-own-meals.md)

## Problem

An ingredient is a *slot* (e.g. "Mleko migdałowe") that several compatible products can
fill; one is selected and counted, the others are offered in a dropdown. The data model
(`productIds`, `defaultProductId`, `selectedProductId`) already supports this, but only
seed meals have alternatives: the app has no way to add or remove them.

So when the user buys a different skyr or a new almond milk, they cannot offer it as an
option in an existing meal. They have to add a second ingredient and delete the first,
which loses the quantity and the ingredient name.

## Goals

- Add a product as an alternative to any ingredient of any meal (seed or user meal),
  inline in the ingredient row.
- Remove an alternative from an ingredient, as long as at least one product remains.

## Non-goals

- **Combined products:** one ingredient made of several products counted together. Only
  the selected product is ever counted.
- Renaming an ingredient (a possible separate spec).
- Managing alternatives while creating a meal in "Nowy posiłek" (`NewMealView`). They can
  be added after the meal is saved.
- Reordering alternatives in the dropdown.
- Choosing the default product by hand. The default changes only as described in R7.
- A data model or `schemaVersion` change, or a migration.
- Undo.

## Requirements

**Edit mode** *(added 2026-12-20 after phase 2, for a more minimal everyday view)*

- **R0.** Below the ingredient list of `MealView`, aligned right, there is one toggle button, "Edytuj
  składniki" (pencil icon), with `aria-pressed`. While it is on, its label is "Gotowe".
  - Off by default. Not saved: opening another meal or reloading the page turns it off.
  - **Off** (everyday view): rows show only the name, the product dropdown (if any), the
    quantity and the values. No "Dodaj alternatywę", no × (R6), no "Usuń składnik"
    trash button and no "Dodaj składnik" (hidden, not disabled).
  - **On**: every row shows "Dodaj alternatywę" (R1), the × (R6) and the trash button, and
    "Dodaj składnik" appears below the list, next to "Gotowe".
  - In edit mode, "Anuluj" sits to the left of "Gotowe". "Gotowe" keeps the changes;
    "Anuluj" puts the meal back exactly as it was when edit mode was turned on (alternatives,
    ingredients, quantities and selected products) and turns edit mode off. No
    confirmation. Changes are still saved as they happen, so leaving the meal or reloading
    while in edit mode keeps them (as "Gotowe" would).

**Adding**

- **R1.** In edit mode, every ingredient row in `MealView` shows a small action "Dodaj
  alternatywę" under the ingredient name (or under the product dropdown). No dialog.
- **R2.** The action opens an inline picker: a product `<select>` with the placeholder
  "Wybierz produkt…", plus the buttons "Dodaj" and "Anuluj". Escape cancels, like
  "Dodaj składnik".
- **R3.** The picker lists only products that:
  - have the **same unit** as the ingredient's products (products with another unit are
    hidden, not disabled), and
  - are **not already** in the ingredient's `productIds`.
- **R4.** If no product meets R3, the picker shows "Brak innych produktów o tej samej
  jednostce" instead of the select, and "Dodaj" is not shown.
- **R5.** Adding appends the product to `productIds` and makes it the **selected**
  product. `defaultProductId`, `quantity`, `step`, `name` and `id` stay unchanged. The
  row immediately shows the product dropdown (R1 of the existing behaviour: more than one
  product leads to a dropdown).

**Removing**

- **R6.** In edit mode, an ingredient with two or more products shows a remove button next to the
  product dropdown, with the aria-label and tooltip "Usuń z alternatyw: <product name>".
  It removes the **currently selected** product. To remove another product, the user
  selects it first. An ingredient with one product shows no such button, because its last
  product cannot be removed (deleting the whole ingredient stays the existing "Usuń"
  button, which R0 also limits to edit mode).
- **R7.** The domain rule for removing product *P* from an ingredient covers any product,
  not just the selected one:
  1. If *P* is the only product, nothing changes (the function reports failure).
  2. *P* is removed from `productIds`; the order of the others is kept.
  3. If *P* was the default, the new default is the selected product if that product is
     still in the list, otherwise the first remaining product.
  4. If *P* was the selected product, the new selection is the (possibly new) default.
  5. `quantity`, `step`, `name` and `id` stay unchanged.
- **R8.** Removing an alternative never deletes the product from the product database.

**Rules and integration**

- **R9.** The domain and board actions reject invalid input without changing state: a
  product that doesn't exist, has a different unit, or is already in the list; an
  unknown meal or ingredient.
- **R10.** Seed meals and user meals behave the same. On a seed meal, "Przywróć domyślne
  wartości" restores the seed ingredient exactly (its original `productIds`, default,
  selection and quantity), so added alternatives disappear and removed ones come back.
- **R11.** Changes are saved like any other edit (existing `localStorage` watch) and are
  part of JSON export/import. `validateAppState` needs no change: the result always
  passes the existing integrity rules (non-empty list, shared unit, default and selected
  in the list).
- **R12.** "Produkty" usage rules are unchanged: a custom product used only as an
  alternative cannot be deleted. Once it has been removed from every ingredient, it can.

## Design notes

- `src/domain/meals.ts`: pure functions such as
  `addAlternative(ingredient, product, productIndex)` and
  `removeAlternative(ingredient, productId)`. Each returns a new ingredient or `null`
  when rejected, and has unit tests in `meals.test.ts`.
- `src/state/useBoard.ts`: actions `addAlternative(mealId, ingredientId, productId)` and
  `removeAlternative(mealId, ingredientId, productId)`, returning `boolean`.
- `src/components/IngredientRow.vue`: the add action and picker (or a small new component
  `AddAlternative.vue`, reusing the look of `AddIngredient.vue`), plus the remove button.
  The row currently hides the dropdown when there is one product; that stays.
- No data model change, so no `docs/data-model.md` change beyond one sentence that
  alternatives can be edited in the app. Record the "remove selected → default" rule in
  `docs/decisions.md`.
- Risk: the row is already dense on mobile. The new controls must stay small (text link
  or icon) and not break the `lg` table layout.

## Phases

1. **Phase 1 – domain and state:** `addAlternative` / `removeAlternative` in
   `src/domain/meals.ts` with unit tests (R3, R5, R7, R9), board actions, docs.
2. **Phase 2 – UI:** picker and remove button in the ingredient row (R1, R2, R4, R6),
   checked in the browser on desktop and mobile widths.

## Acceptance criteria

The examples use the seed data. "Owsianka" (`oatmeal`) has the ingredient "Mleko
migdałowe" (250 ml, products in this order: Lovege 46 kcal/100 ml (default and
selected), Vemondo/Lidl 13 kcal and 0,52 / 0 / 1,2 g per 100 ml, Tymbark 44 kcal), and
the ingredient "Skyr" (150 g of Piątnica Skyr naturalny, 63 kcal/100 g, the only
product). A custom product "Skyr waniliowy" is used, unit g, per 100 g: 80 kcal,
B 9 g, W 10 g, T 0,5 g.

All UI steps below start with edit mode on ("Edytuj składniki"), except AC0.

- [x] **AC0 (edit mode).** Opening Owsianka shows "Edytuj składniki" below the list, no
  "Dodaj składnik", and no row has "Dodaj alternatywę", a × or a trash button; the "Mleko
  migdałowe" dropdown can still be switched. Clicking the toggle shows all four controls
  and the label "Gotowe"; clicking
  "Gotowe" hides them again. After a reload, or on opening another meal, edit mode is off.
- [x] **AC0b (cancel).** Edit mode on → add "Skyr waniliowy" to Skyr, remove Lovege from
  Mleko migdałowe, delete the "Kakao" ingredient → "Anuluj". Skyr has one product again,
  Mleko migdałowe has 3 products with Lovege selected, Kakao is back, and the meal's kcal
  total is the same as before edit mode. The same steps with "Gotowe" keep all three
  changes.
- [x] **AC1 (add, row values).** Owsianka → Skyr → "Dodaj alternatywę" → "Skyr
  waniliowy" → "Dodaj". The Skyr row shows a dropdown with "Piątnica Skyr naturalny" and
  "Skyr waniliowy", "Skyr waniliowy" selected, quantity still 150 g, values
  **120 kcal, B 13,5, W 15, T 0,8**.
- [x] **AC2 (add, meal total).** In AC1 the meal's kcal total grows by exactly
  120 − 94,5 = **25,5 kcal** compared with before adding (checked in a unit test at full
  precision). Selecting "Piątnica Skyr naturalny" in the dropdown brings the row back to
  **95 kcal** (94,5 rounded).
- [x] **AC3 (unit filter).** The picker for "Skyr" (g) does not list any of the three
  almond milks or "Sok z cytryny" (ml). The picker for "Mleko migdałowe" (ml) lists no
  g product and none of the three milks already in it.
- [x] **AC4 (nothing to add).** The seed has exactly 4 ml products. With no custom ml
  products, the picker for "Mleko migdałowe" lists exactly one product, "Sok z cytryny".
  After adding it, opening the picker again shows "Brak innych produktów o tej samej
  jednostce" and no "Dodaj" button. Unit test: when every same-unit product is already
  in the ingredient, the list of choices is empty.
- [x] **AC5 (default kept on add).** After AC1, `defaultProductId` of Skyr is still
  `skyr-natural`.
- [x] **AC6 (remove selected default).** Mleko migdałowe with Lovege selected →
  "Usuń z alternatyw: Lovege napój migdałowy bez cukru". The dropdown has 2 entries
  (Vemondo, Tymbark), Vemondo is selected and the new default, quantity 250 ml, row shows
  **33 kcal, B 1,3, W 0, T 3** (32,5 kcal rounded).
- [x] **AC7 (remove selected non-default).** Select Tymbark, then remove it: the
  dropdown has Lovege and Vemondo, and **Lovege** (the default) is selected.
- [x] **AC8 (domain: remove default that isn't selected).** Unit test: products
  [Lovege, Vemondo, Tymbark], default Lovege, selected Tymbark; remove Lovege → list
  [Vemondo, Tymbark], default **Tymbark**, selected **Tymbark**.
- [x] **AC9 (last product).** After removing until one product is left, no remove button
  is shown and the dropdown disappears (the product name shows as before). Unit test:
  removing the only product returns `null` and leaves the ingredient unchanged.
- [x] **AC10 (rejections).** Unit tests: adding a product with a different unit, a
  product already in the list, or an unknown product id is rejected and the ingredient is
  unchanged.
- [x] **AC11 (seed reset).** After AC1 and AC6, "Przywróć domyślne wartości" on Owsianka
  restores Skyr to 1 product (no dropdown, 150 g) and Mleko migdałowe to 3 products with
  Lovege selected.
- [x] **AC12 (persistence).** After AC1, reloading the page keeps the dropdown and the
  selection. Exporting and importing the JSON keeps them as well, and the import passes
  validation.
- [x] **AC13 (product deletion).** While "Skyr waniliowy" is an alternative in Skyr, it
  cannot be deleted in "Produkty". After removing it from the ingredient, it can.
- [x] **AC14 (user meals).** The same add/remove works in a meal created with "Nowy
  posiłek".
- [x] Unit tests cover `addAlternative` and `removeAlternative` (R3, R5, R7, R9).
- [x] `npm test`, `npm run typecheck` and `npm run build` pass.
- [x] `docs/data-model.md` and `docs/decisions.md` updated.

## Open questions

- **Q1.** Picker: a plain `<select>` like "Dodaj składnik", or a search field?
  *(Approved as proposed: plain `<select>`.)*
- **Q2.** Remove control: one button that removes the **selected** product, or a list
  of all products with a × each? *(Approved as proposed: one button for the selected
  product.)*
- **Q3.** UI texts "Dodaj alternatywę", "Usuń z alternatyw: …" and "Brak innych
  produktów o tej samej jednostce". *(Approved as proposed.)*

### Decided (2026-12-20)

- "Multi option" means **alternatives** (one selected and counted), not combined products.
- Adding is **inline in the ingredient row**, with no dialog.
- Products with a different unit are **hidden** in the picker.
- Any product can be removed except the last one. Removing the selected product selects
  the default; removing the default makes the selected product the new default.
- On a seed meal, the per-meal reset **restores the seed alternatives**.
- A newly added alternative **becomes the selected product**; the default stays.
- Renaming an ingredient is **out of scope**.
- After phase 2 (more minimal design): the add/remove controls and the existing trash
  button appear only in an **edit mode** turned on by one toggle per meal (R0).
  The toggle sits below the list, and "Dodaj składnik" is also shown only in edit mode.
  "Anuluj" next to "Gotowe" undoes everything changed in this meal during edit mode.
  Alternatives in "Nowy posiłek" stay **out of scope** (a possible later spec).

## Outcome

Done on 2026-12-20, in two phases plus three design rounds after phase 2.

**What was built**
- Domain (`src/domain/meals.ts`): `alternativeChoices`, `addAlternative` and
  `removeAlternative`, pure functions returning a new ingredient or `null` (R3, R5, R7, R9),
  with 15 unit tests in `meals.test.ts`.
- State (`src/state/useBoard.ts`): actions `addAlternative` and `removeAlternative`, plus
  `snapshotMeal` and `restoreMeal` for "Anuluj".
- UI: new `AddAlternative.vue` (the inline picker). `IngredientRow.vue` gained the × next
  to the dropdown and an `editing` prop. `MealView.vue` gained the edit mode: "Edytuj
  składniki" below the list on the right, and in edit mode "Dodaj składnik" on the left
  with "Anuluj" and "Gotowe" on the right.
- Docs: `docs/data-model.md` (the rules for alternatives), `docs/decisions.md` (D10),
  `docs/architecture.md` (component tree).

**Deviations from the first approved version**
- R0 (edit mode) was added after phase 2, at the user's request for a more minimal
  everyday view. The new alternative controls, and also the existing trash button and
  "Dodaj składnik", now appear only in edit mode, so deleting an ingredient takes one
  extra click. "Anuluj" (AC0b) was added in the same round.
- The domain functions return `null` instead of a boolean "failure" flag (R7.1).

**Verification**
- `npm test` (108 tests), `npm run typecheck` and `npm run build` pass.
- The UI criteria (AC0–AC14) were checked by mounting `MealView` and `ProductsView` in
  happy-dom with `@vue/test-utils`, from a temporary copy of the project, because no
  browser could run in the agent's container. That check is not part of the repository (it
  would need two new dev dependencies). The user checked the layout in the browser.
- The agent's container could not use the macOS `node_modules`, so tests and builds were
  run from a Linux copy with `npm ci`.

**Follow-up**
- Alternatives in "Nowy posiłek" remain a non-goal; a possible spec 008.
