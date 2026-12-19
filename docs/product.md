# Product overview

## Purpose

MakroLaser calculates calories and macronutrients (protein, carbohydrates, fat) for
**individual meals and recipes** that the user cooks repeatedly with small variations:
more oats today, a different almond milk, an extra can of beans.

Daily food tracking is done in a separate app (Fitatu). MakroLaser only answers:
*"What are the macros of this meal, as I am making it now?"*

## Users

One person, on desktop and on a phone, without an account. Data lives in that browser.

## In scope

- Meals grouped into four fixed categories: Śniadanie, Obiad, Kolacja, Przekąski.
- Ingredient quantities editable by typing or with −/+ buttons.
- Product alternatives per ingredient (e.g. two almond milks), chosen from a dropdown.
- Multi-serving recipes: quantities for the whole pot, nutrition shown per serving.
- A product database with per-100 g/ml values; custom products can be added.
- Creating, renaming and deleting own meals; resetting seed meals to their defaults.
- Search across all meals with highlighted matches.
- Persistence in `localStorage`, JSON export/import, full reset.
- Can be installed on the iPhone and Android home screen; opens full-screen (spec 006).

## Non-goals (never build these)

- Daily summaries, daily calorie or macro totals.
- Daily targets, goals or progress bars.
- Food diaries or logs over time.
- Accounts, sync between devices, backend services, external food APIs.

Not built yet, but not excluded: offline support (no service worker today).

## UX principles

- Clean, minimal productivity-dashboard look, not a "fitness app".
- Desktop first, comfortable on mobile (sidebar becomes a drawer below `md`).
- The selected meal's nutrition summary is always easy to find.
- No dialogs for simple changes: products are switched inline.
- No unnecessary animations, oversized controls or cards.
- UI text is Polish; numbers use Polish formatting (`62,7 g`).
- Total weight treats 1 ml as 1 g and is labelled as an estimate before cooking.
