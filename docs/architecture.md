# Architecture

A static single-page app. Everything runs in the browser; there is no server code.

```
index.html
└── src/main.ts → App.vue
      ├── AppShell (layout: sidebar + main area, mobile drawer)
      │     └── AppSidebar → CategoryGroup → HighlightText
      └── one page, chosen by the current route:
            ├── WelcomeView        #/
            ├── MealView           #/meal/<id>   → MealSummary, IngredientRow (→ AddAlternative), QuantityInput, AddIngredient
            ├── NewMealView        #/new-meal
            ├── ProductsView       #/products    → ProductForm
            └── SettingsView       #/settings
```

## Layers

| Layer | Folder | May import | Responsibility |
|---|---|---|---|
| Domain | `src/domain` | nothing outside `src/domain` | Types, calculations, validation, search, ID generation. Pure functions, unit-tested. |
| Data | `src/data` | domain | Seed JSON and `createInitialState()`. |
| State | `src/state` | domain, data, Vue | Reactive app state, actions, routing, persistence. |
| UI | `src/components`, `App.vue` | everything above, `src/utils` | Rendering and user input only. |
| Utils | `src/utils` | nothing | Display formatting. |

The rule that matters most: **`src/domain` never imports Vue.** Calculations can be tested
and reused without a browser.

## State: `useBoard`

`src/state/useBoard.ts` is a module-level singleton (a composable that returns the same
reactive objects every time). It holds one `AppState` ref and exposes actions such as
`setQuantity`, `selectProduct`, `addMeal`, `setServings`, `renameMeal`, `addProduct`,
`replaceState` and `resetAll`.

Pinia was not used: one state object and a handful of actions do not need a store library.

Components never mutate state directly; they call these actions, which validate input
(e.g. a serving count must be > 0) before changing anything.

## Persistence

- On start: `loadState()` reads `localStorage['macroboard.state']`, validates it with
  `validateAppState`, and falls back to `createInitialState()` from the seed.
- Invalid saved data is not thrown away: it is copied to `macroboard.state.invalid`.
- A deep `watch` saves the whole state after every change. If saving fails (e.g. storage
  full or disabled), `saveFailed` is set and `App.vue` shows a warning.
- Export downloads the state as JSON; import validates it the same way before replacing
  the state.

Because saved state wins over the seed, edits to `src/data/*.json` only appear after
*Ustawienia → Przywróć konfigurację początkową* or an import.

## Routing

`src/state/useRoute.ts` parses `location.hash` (`#/`, `#/meal/<id>`, `#/new-meal`,
`#/products`, `#/settings`). Hash URLs need no server rewrites, so refreshing or
bookmarking any page works on GitHub Pages. No router library is used.

## Styling

Tailwind CSS v4 through `@tailwindcss/vite`; there is no Tailwind config file. Layout
breakpoints:

- `md` (768 px): persistent sidebar on wider screens, drawer below.
- `lg` (1024 px): ingredient and product rows switch to a table layout.

## Assets

`src/favicon.ico`, `src/apple-touch-icon.png` and `src/makrolaser-logo.png` are referenced
from `index.html` or imported in components, so Vite fingerprints them and applies the
`/MakroLaser/` base path in production builds.

The web app manifest and its icons live in `public/` (`manifest.webmanifest`,
`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) because Vite copies that folder
unchanged and does not rewrite paths inside a manifest. `index.html` links
`/manifest.webmanifest` and Vite adds the base path; inside the manifest every URL is
relative (`"./"`, `"icon-192.png"`), so it resolves to `/MakroLaser/…` in production and
`/…` in development. See [D9](decisions.md).
