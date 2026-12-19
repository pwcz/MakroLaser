# 006. Android home screen install

- **Status:** Done
- **Created:** 2026-12-19
- **Related:** [004](004-branding-and-icons.md), [docs/architecture.md](../docs/architecture.md)

## Problem

On iPhone, "Add to Home Screen" uses the MakroLaser icon. On Android, Chrome looks for a
**web app manifest**, which the app does not have, so the shortcut gets a blurry favicon
or a generic letter icon, and the app opens as an ordinary browser tab.

## Goals

- Adding MakroLaser to an Android home screen shows the MakroLaser icon and name.
- The app opens full-screen (without the browser's address bar) when launched from the
  home screen.

## Non-goals

- Offline support (service worker, caching).
- Push notifications, app store publishing.

## Requirements

1. A web app manifest linked from `index.html` with `name` and `short_name`
   "MakroLaser", `start_url` and `scope` pointing at the app's root, and theme/background
   colours matching the logo's dark background. No hard-coded `/MakroLaser/` path: the
   manifest follows the current path handling (see requirement 3).
2. Icons made from the logo: 192×192 and 512×512 px, plus a 512×512 *maskable* icon with
   extra dark margin so Android's circle or squircle crop does not cut off the picture.
3. Icon and manifest paths work under the `/MakroLaser/` base path in production and at
   `/` in development. Keep the current approach, which already works for the favicon and
   Apple touch icon: `index.html` links files by root paths (`/src/…`) and Vite rewrites
   them to the base path (`base` in `vite.config.ts`). Do not change it.
4. `display` is `"standalone"`: the app opens full-screen, without the browser's address bar.

## Design notes

- Vite rewrites asset paths in `index.html`, but not inside a manifest file. Either put
  the manifest and icons in `public/` and use relative URLs, or generate the manifest at
  build time. Prefer the simplest option that passes requirement 3.
- `display: "standalone"` also affects iPhone when opened from the home screen.
- In standalone mode iOS may keep `localStorage` separate from Safari; users need to
  import their data inside the installed app.

## Phases

1. Use already created icons and manifest; verify in a production build.
2. Deploy and check on a real Android phone.

## Acceptance criteria

- [x] Chrome on Android offers "Install app" or "Add to Home screen" with the MakroLaser
      icon and name. *(Confirmed by the user on an Android phone, 2026-12-19.)*
- [x] The maskable icon looks right in a circle crop (e.g. checked on maskable.app).
      *(Checked against a circle mask with the 80 % safe zone, and on the phone's launcher.)*
- [x] The manifest loads without errors in DevTools → Application → Manifest, in
      production and in development. *(Phase 1: checked with headless Chrome
      `Page.getAppManifest`, no errors and no installability errors.)*
- [x] Tests, type check and build pass.

## Open questions

- ~~Should the app open full-screen (`standalone`) or keep the browser's address bar
  (`browser`)?~~ **Answered 2026-12-19: `standalone`.** Accepted trade-off: on iPhone the
  installed app may keep separate `localStorage`, so data is imported inside it once.

## Outcome

- **Built:** a web app manifest (`display: "standalone"`, theme and background `#04060c`)
  with 192 and 512 px icons and a separate maskable 512 px icon. Installing from Chrome on
  Android shows the MakroLaser icon and name and opens full-screen.
- **Files:** `public/manifest.webmanifest`, `public/icon-192.png`, `public/icon-512.png`,
  `public/icon-maskable-512.png`, `index.html`; docs: `docs/architecture.md` (Assets),
  `docs/decisions.md` (D9). The generator's `src/favicon/` folder was removed after its
  icons moved to `public/`.
- **Deviations:**
  - Requirement 1 originally fixed `start_url` and `scope` to `/MakroLaser/`. It was
    changed before approval to relative URLs (`"./"`), so the existing base-path handling
    keeps working in production and development without changes.
  - The generated icons are full-bleed with transparent rounded corners, so they are used
    as `any` icons; the maskable icon was made from them at 72 % on the dark background.
- **Lesson:** a home screen icon with a small Chrome badge is a shortcut, not an install
  (wrong dialog option or a cached page without the manifest); reinstalling via
  *Install app* fixes it.
- **Shipped in:** commit `e34f261`, deployed to GitHub Pages.
