# Decision log

Short records of choices that are not obvious from the code. Add new entries at the end.
Format: context → decision → consequences.

## D1. No Pinia, no vue-router

**Context:** one state object, five pages.
**Decision:** a singleton composable (`useBoard`) and a 40-line hash router (`useRoute`).
**Consequences:** fewer dependencies and concepts. Revisit if state or routing grows a lot.

## D2. Hash routing

**Context:** GitHub Pages cannot rewrite `/MakroLaser/meal/x` to `index.html`.
**Decision:** routes live in the hash (`#/meal/x`).
**Consequences:** refresh and bookmarks work without a 404 fallback page.

## D3. Saved state wins over the seed

**Context:** the user edits quantities and products in the app; the seed files also change.
**Decision:** if valid saved state exists, the seed is ignored, except for the per-meal
reset and the full reset.
**Consequences:** seed edits need a reset or import to appear. Automatic merging of new
seed meals was considered and postponed.

## D4. Ingredients are slots with alternative products

**Context:** the same recipe is made with different brands of the same thing.
**Decision:** an ingredient holds `productIds[]` plus `selectedProductId`; all alternatives
share one unit so the quantity survives a switch.
**Consequences:** no separate "variant" concept; any ingredient can gain alternatives.

## D5. Whole-recipe quantities plus `servings`

**Context:** the first version of multi-serving recipes divided quantities by the serving
count when the meal was created. The user wanted to enter what goes into the pot (two cans
= 800 g) and see macros per serving.
**Decision:** store quantities for the whole recipe and an optional `servings` (default 1);
divide only when displaying nutrition.
**Consequences:** the serving count can be changed later; existing meals without
`servings` behave exactly as before.

## D6. Only user meals can be renamed or deleted

**Context:** seed meals can be reset from `meals.json`; deleting one would be undone by a
full reset anyway.
**Decision:** a meal is a user meal if its id is not in the seed. User meals: rename and
delete. Seed meals: reset to defaults.

## D7. Keep the old `localStorage` keys after renaming the app

**Context:** the app was renamed from MacroBoard to MakroLaser.
**Decision:** keep `macroboard.state` and `macroboard.state.invalid`.
**Consequences:** existing data survives; the key names are an internal detail.

## D8. SHA-256 Git repository

**Context:** the GitHub repository was created with the SHA-256 object format, which
`actions/checkout` does not support.
**Decision:** the deploy workflow clones with plain `git clone --depth 1`.
**Consequences:** Actions that rely on SHA-1 Git may not work in this repository.

## D9. Web app manifest in `public/` with relative URLs, opening full-screen

**Context:** Android needs a web app manifest for a proper home screen icon. Vite rewrites
the manifest's link in `index.html` but not the URLs inside it, and the app runs at
`/MakroLaser/` in production and `/` in development.
**Decision:** keep the manifest and icons in `public/`, use relative URLs inside the
manifest (`start_url` and `scope` `"./"`), and set `display: "standalone"`. The maskable
icon is the logo at 72 % on the dark background `#04060c`, inside Android's safe zone.
**Consequences:** no hard-coded base path and no build step for the manifest; the existing
`base` setting keeps working. On iPhone the installed app may keep `localStorage` separate
from Safari, so data has to be imported inside it once.

## D10. Editing ingredient alternatives keeps the slot always valid

**Context:** spec 007 lets the user add and remove an ingredient's product alternatives.
The default and the selected product must always be in the list, and the list must
never be empty, or the meal fails validation on the next load or import.
**Decision:** the rules live in pure functions in `src/domain/meals.ts`, which return a new
ingredient or `null`. The last product cannot be removed. A newly added alternative
becomes the selected product, so its values show right away, and the default does not
change. Removing the default makes the selected product the default (or the first remaining
one), and removing the selected product selects the default.
**Consequences:** no data model or schema change; old exports and the seed stay valid.
There is no separate "set as default" action. The per-meal reset restores the seed list.
The controls that change a meal's structure (add/remove alternatives, delete or add an
ingredient) appear only in an edit mode ("Edytuj składniki"), which is not saved.
"Anuluj" restores a copy of the meal taken when edit mode starts. Changes are still saved
as they happen, so leaving the page during edit mode keeps them.
