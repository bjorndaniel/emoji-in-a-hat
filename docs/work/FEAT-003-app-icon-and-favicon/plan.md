# Plan: FEAT-003 App icon and favicon

| | |
|---|---|
| **ID** | FEAT-003 |
| **Type** | FEAT |
| **Status** | implemented 2026-12-17 |
| **Size** | S — one HTML head edit, one config edit, 7 new static assets, two doc lines; no logic |
| **Security-sensitive** | no — static public files, no input, no repo dependency (one-off generator not committed). Becomes yes only if step 8 edits the CI file |
| **UI-facing** | yes — tab icon, home-screen icon, install manifest |
| **Opened** | 2026-12-16 |
| **Plan round** | 2 |

## Summary
Build `icon.svg` as goa-gester does: a rounded square holding the bjorndaniel.se logo (white-to-light-grey globe, kept whole) falling into a black top hat. Render the PNG/ICO set from the SVG with a one-off local script (not committed), add `manifest.json`, link it from `index.html`, keep SWA routing from swallowing the files.
- Choice: dark game-palette background (`#24243e`/`#0f0c29`); theme and background colour `#0f0c29`.
- Choice: the hat stays black but gets a light edge (the in-game look: #3a3a4a to #15151f crown, pink #ff5d8f band) so it reads on the dark background (at least 3:1 edge contrast).
- Choice: one `icon.svg` plus a 16/32/48 `favicon.ico`; hat drawn bold for 16 px. WP1 only.

## Context found
- Reference (read-only): `goa-gester/web/public/icon.svg` (256 viewBox, rounded rect `rx=56`, logo paths, one added element) and `manifest.json`. Use its paths, and the site's `/img/icons/safari-pinned-tab.svg`, for geometry only.
- Logo fill: from https://bjorndaniel.se/img/logo.png (white fading to light grey). goa-gester repainted it in a rainbow palette; do not copy those fills.
- `index.html:3-7` head: charset, viewport, title; body gradient `#24243e, #302b63, #0f0c29` (:32-33); hat look `index.html:563-580`.
- `staticwebapp.config.json`: `navigationFallback.rewrite /index.html`, exclude `/api/*` only.
- Docs: `docs/ux-guidelines.md` UX16, `README.md:5-16` layout; `docs/security-model.md` unaffected (T12 open).
- CHORE-008 (publish allowlist) is in another worktree, not merged.

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | Icon set, manifest, head links, SWA exclusions, docs | S | `icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `manifest.json` (repo root), `index.html`, `staticwebapp.config.json`, `docs/ux-guidelines.md`, `README.md` | — |

## Steps
### WP1
1. **`icon.svg`** — 256×256, `rx=56` rounded square in the dark gradient; logo whole, fill per Context, tilted in the upper part as if dropping; black top hat (brim ellipse plus crown) below with a light outline/rim and pink band so its edge has at least 3:1 contrast against the adjacent background; logo's lower edge overlaps the hat opening; 2 short motion streaks above the logo. No text, external references or script.
2. **PNGs** — one-off local script (e.g. sharp or resvg, scratch directory, not committed): `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180, opaque), `icon-maskable-512.png` (full-bleed square; artwork inside the circle of radius 40% of the size, 204.8 px from centre).
3. **`favicon.ico`** — 16, 32, 48 px PNG-in-ICO; for 16/32 use a simplified render (bolder hat, no streaks) if muddy, keeping the hat edge at 3:1. View the 16 and 32 px renders.
4. **`manifest.json`** — goa-gester's structure: `id "/"`, `name`/`short_name` "Emoji in a Hat", `description`, `lang "en"`, `start_url "/"`, `scope "/"`, `display "standalone"`, colours `#0f0c29`, icons 192, 512, maskable 512, `icon.svg` (`sizes any`).
5. **`index.html` head** — relative hrefs (so `start index.html` still works): `<link rel="icon" href="icon.svg" type="image/svg+xml">`, `<link rel="icon" href="favicon.ico" sizes="48x48">`, `<link rel="apple-touch-icon" href="apple-touch-icon.png">`, `<link rel="manifest" href="manifest.json">`, `<meta name="theme-color" content="#0f0c29">`. No other change.
6. **`staticwebapp.config.json`** — add to `navigationFallback.exclude`: `/*.{png,ico,svg}` and `/manifest.json`, so a missing file returns 404, not the HTML page.
7. **Docs** — UX16: add that in-page icons stay emoji and the app icon set at the repo root is the only image asset, plus a revision entry; add the icon files and `manifest.json` to the README layout.
8. **CHORE-008 interplay** — if an allowlist for publishing exists on the base at merge time (in the workflow or a script it calls), add the 7 file names to it; then the item is security-sensitive. Always list the 7 names in the implementation notes so the PM can pass them to CHORE-008 if FEAT-003 merges first.

## Tests
No test framework; scripted and manual checks by the Tester.
| AC | Test | Type | WP |
|----|------|------|----|
| AC1/E1.1 | Render `icon.svg` at 512 and compare with `https://bjorndaniel.se/img/logo.png`: same shapes, white-to-grey fill | manual | WP1 |
| AC1/E1.2 | `icon.svg` has the logo paths whole and one added group (hat plus streaks) | manual | WP1 |
| AC1/E1.3 | View 16 and 32 px renders: hat and logo distinguishable; measured hat-edge contrast at least 3:1 | manual | WP1 |
| AC2 | Script: 7 files exist; PNG sizes 192, 512, 512, 180; ICO holds 16/32/48; `manifest.json` parses | script | WP1 |
| AC2/E2.1 | Script: diff `icon-maskable-512.png` against a render of the background alone; every differing pixel is within 204.8 px of the centre | script | WP1 |
| AC2/E2.2 | Script: manifest name "Emoji in a Hat", `start_url` "/", `display` "standalone", colours `#0f0c29`; icon `src` files exist | script | WP1 |
| AC3/E3.1 | `npx http-server`: tab shows icon; no 404 for icon or manifest; DevTools manifest panel clean; also open via `start index.html`, no icon console errors | manual | WP1 |
| AC4/E4.1 | `staticwebapp.config.json` parses; patterns match the existing files; `manifest.json` served as JSON | script | WP1 |
| AC4/E4.2 | On the merged base, publish allowlist (if present) includes the 7 files | manual | WP1 |

## Security considerations
Static public assets only: no input, auth, secrets, data or repo dependency. No trust boundary crossed (TB1-TB6 unaffected; T12 unchanged). The SVG has no script or external references, so it is safe under a later CSP. If step 8 applies, a CI/CD file is edited (file list only).

## UX considerations
Tab favicon, iOS home-screen icon, Android install icon (any and maskable); no new in-page screens or states. Follows UX16 (updated in step 7) and `.devagents/ux-defaults.md`.

## Risks and rollback
- Logo fetched from a third-party site for reference only; embed shapes, never link.
- 16 px may be muddy; step 3 allows a simplified variant. Hard refresh needed when checking favicons.
- Rollback: revert the commit.

## Out of scope
Service worker, offline mode, splash screens, `safari-pinned-tab.svg`, CSP/header work (T12), gameplay.

## Revisions
- R2 P1: logo fill from site's logo.png; goa-gester paths geometry only; E1.1 compares to it.
- R2 P2: hat gets light edge/pink band, 3:1 target in steps 1, 3 and E1.3.
- R2 P3: maskable safe zone is a circle (204.8 px); test diffs against background render.
- R2 P4: relative hrefs in step 5.
- R2 P5: step 7 updates UX16 and README layout; files added to WP1.
- R2 P6: step 8 reworded (wherever allowlist lives, security-sensitive if applies, notes list).
- R2 P7: step 6 uses documented `/*.{png,ico,svg}` form.
- R2 P8: trimmed prose.
