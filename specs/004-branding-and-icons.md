# 004. MakroLaser branding and icons

- **Status:** Done
- **Created:** 2026-12-17 (written retroactively)
- **Related:** [decision D7](../docs/decisions.md)

## Problem

The app was called MacroBoard, had no favicon and a text-only welcome screen. The user
designed a MakroLaser logo and wanted the app to use it, including on a phone's home
screen.

## Goals

- One consistent name, **MakroLaser**.
- Logo on the welcome screen, favicon in the browser tab, icon on the iPhone home screen.

## Non-goals

- Android home screen icon and full-screen mode (see [006](006-android-home-screen.md)).
- Renaming internal storage keys.

## Requirements

1. The name "MakroLaser" appears in the tab title, sidebar, mobile header, welcome heading
   ("Witaj w MakroLaser"), import error message and export file name
   (`makrolaser-YYYY-MM-DD.json`).
2. `localStorage` keys stay `macroboard.state…` so existing data is kept.
3. `favicon.ico` is used as the tab icon.
4. The welcome screen shows the logo above the heading, **without** the "MakroLaser"
   lettering (the heading already says it), sharp on Retina screens.
5. The logo file is small enough for the web (not the 2 MB original).
6. A 180×180 opaque `apple-touch-icon.png` and the home screen title "MakroLaser" are set.

## Acceptance criteria

- [x] No visible "MacroBoard" left in the UI.
- [x] Logo shown at 224 px on mobile and 256 px from `sm`, from a 512 px file (2× density).
- [x] Logo file about 340 KB instead of 2.1 MB.
- [x] Favicon and touch icon load on the deployed site under `/MakroLaser/`.

## Outcome

- The name went MacroBoard → MacroLaser → **MakroLaser**, to match the logo's spelling.
  Lesson: settle naming in the spec before implementing.
- The lettering was removed by repainting that area of the image with the dark background.
- Files: `src/makrolaser-logo.png` (512 px), `src/apple-touch-icon.png` (180 px),
  `src/favicon.ico`, `index.html`, `WelcomeView.vue`, `AppShell.vue`, `AppSidebar.vue`,
  `SettingsView.vue`, `validation.ts`.
