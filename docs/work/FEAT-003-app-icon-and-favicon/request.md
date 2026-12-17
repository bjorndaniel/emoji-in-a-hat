# Request: FEAT-003 App icon and favicon

**ID:** FEAT-003  **Type:** FEAT
**Requested by:** user, 2026-12-16

## What the user asked for
"add a favicon based of of bjorndaniel.se but add a spin to it that matches this app, like goa-gester did with the hand in front of the globe"

At intake the user chose: the bjorndaniel.se logo falling into a top hat, like a caught emoji (D1); and the full icon set like goa-gester (D2).

## Problem / motivation
The game has no favicon or app icon. The user's apps share the bjorndaniel.se logo, each with its own spin.

## Acceptance criteria
- [ ] AC1: The icon is the bjorndaniel.se logo with an Emoji in a Hat spin: the logo dropping into a black top hat, like a caught emoji (user, D1)
  - E1.1: the logo is recognisably the one on https://bjorndaniel.se (its favicon/logo), in its own colours (user)
  - E1.2: the spin follows goa-gester's approach: the logo kept whole, with one app-specific element added (goa-gester `web/public/icon.svg`, FEAT-008 there) (user)
  - E1.3: at 16×16 and 32×32 the hat and the logo are both still distinguishable (assumed)
- [ ] AC2: The full icon set like goa-gester (D2): `icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `manifest.json` (goa-gester `web/public/`)
  - E2.1: the maskable icon keeps the logo and hat inside the maskable safe zone (centre 80%) (assumed)
  - E2.2: `manifest.json` has the app's name "Emoji in a Hat", start URL `/`, display `standalone`, and theme/background colours that match the game's existing palette (assumed)
- [ ] AC3: `index.html` links the icons and the manifest, so browsers show the favicon in the tab and phones use the apple-touch icon / manifest icons (D2)
  - E3.1: opening the game locally (http-server) → the tab shows the new favicon; no 404 for any icon or manifest request in the console (assumed)
- [ ] AC4: The icons are reachable on the deployed site (assumed)
  - E4.1: `staticwebapp.config.json`'s navigation fallback does not swallow the icon/manifest paths; `manifest.json` is served with a JSON/manifest content type (assumed)
  - E4.2: CHORE-008 Align deploy with goa-gester (in progress) will publish only an allowlist of game files; if it merges first, the new files are added to that allowlist (CHORE-008 D3)

## Questions
- Q1: Which spin? → D1 (logo falling into a hat)
- Q2: Which files? → D2 (full set like goa-gester)
- none open

## Project context
- Reference (read-only, outside this repo): `C:\Projects\bjorndaniel\goa-gester\web\public\` — `icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `manifest.json`; its plan in `docs/work/` of FEAT-008 "Bright and playful look and app icon" (commit d497095).
- Logo source: https://bjorndaniel.se (its favicon / logo).
- `index.html`: the whole game; its colours and fonts.
- `staticwebapp.config.json`: SWA routing, navigation fallback, headers (CSP).
- `docs/ux-guidelines.md`, `docs/coding-guidelines.md`, `docs/security-model.md` (CSP, served files).
- `docs/work/CHORE-008-align-deploy-with-goa-gester/` (in its worktree): publish allowlist (D3).

## Constraints and non-goals
- No change to gameplay.
- No new runtime dependencies for the game. Generating PNG/ICO files may use a one-off local tool; the generated files are committed.
