# Implementation: FEAT-003 App icon and favicon — WP1

## Round 1
**Plan steps covered:** WP1 steps 1, 2, 3, 4, 5, 6, 7, 8
**Addresses findings:** n/a
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `icon.svg` | added — 256 px rounded square, logo whole with a tilt, black top hat with light rim and pink band, two gold streaks |
| `favicon.ico` | added — 16, 32 (simplified: bolder rim, no streaks) and 48 px PNG-in-ICO |
| `apple-touch-icon.png` | added — 180 px, opaque full-bleed background |
| `icon-192.png` | added — 192 px |
| `icon-512.png` | added — 512 px |
| `icon-maskable-512.png` | added — 512 px full-bleed, artwork scaled 0.72 about the centre |
| `manifest.json` | added — name and short name "Emoji in a Hat", start_url `/`, standalone, `#0f0c29` colours, four icons |
| `index.html` | modified — head: `theme-color` meta and five icon/manifest links (lines 7-11); nothing else |
| `staticwebapp.config.json` | modified — `navigationFallback.exclude` adds `/*.{png,ico,svg}` and `/manifest.json` |
| `.github/scripts/stage-site.sh` | modified — the 7 new file names added to `SITE_FILES` (plan step 8) |
| `docs/ux-guidelines.md` | modified — UX16 extended; revision line added |
| `README.md` | modified — layout lists the icon files and `manifest.json` |

The PNG/ICO files were rendered by a one-off script outside the repository (`@resvg/resvg-js` in a scratch folder); no dependency was added.

### Deviations from plan
- Logo geometry: the site's own vector mark (`https://bjorndaniel.se/img/icons/safari-pinned-tab.svg`, a traced silhouette of the same globe) is used for the shapes, filled with a white-to-light-grey gradient. The raster `logo.png` was not traced. Visually it matches the site logo (white top, grey lower edge, grid cut-outs).
- `manifest.json` icon `src` values are relative (`icon-192.png`), not root-absolute as in goa-gester, so that `stage-site.sh` checks them against `SITE_FILES`.
- Step 8 applies: the CHORE-008 allowlist is in `.github/scripts/stage-site.sh` on this base, so the item is security-sensitive. The 7 names added to `SITE_FILES`: `icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `manifest.json`.

### Findings with no change, and disputed findings
n/a (round 1)

### Minor findings not fixed
n/a (round 1)

### Measurements (for the Tester)
- Hat rim `#9b9bb8` against the background: contrast 4.7:1 (`#302b63`) to 7.0:1 (`#0f0c29`).
- Maskable 512: pixels that differ from the background-only render lie within radius 196.5 px of the centre (limit 204.8 px); none outside.
- 16 px: hat and logo are distinguishable but the render is small; 32 px shows both clearly. Hard refresh needed to see favicon changes.

### Commands run
- `node gen.js <worktree>` (scratch script) → ok; 7 files written.
- `bash .github/scripts/stage-site.sh <scratch>/stage-out` → "Staged 9 site files" (index.html, staticwebapp.config.json and the 7 icon files).
- `node -e JSON.parse(...)` on `manifest.json` and `staticwebapp.config.json` → ok.
- PNG header check: 180, 192, 512, 512 px as specified; ICO holds 16, 32, 48 px.
- `icon.svg`: no script, `<image>`, `<text>` or external reference; the only `http` string is the SVG namespace.
- No repo formatter is configured (no `package.json` at the root); `.editorconfig` followed (LF, final newline, 2-space JSON).

## Round 2
**Plan steps covered:** n/a (findings only)
**Addresses findings:** Q3, C1, C2, C3, C4, U1
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `icon.svg` | modified — Q3 streaks moved above the logo (`M96 30 q-6 -8 -5 -20`, `M124 26 q-4 -6 -2 -14`); C1 identity wrapper removed; C3 indentation fixed. Logo, hat and gradients unchanged (path data identical apart from the two streaks) |
| `icon-512.png` | modified — re-rendered from `icon.svg` |
| `icon-192.png` | modified — re-rendered from `icon.svg` |
| `apple-touch-icon.png` | modified — re-rendered (180 px, opaque) |
| `icon-maskable-512.png` | modified — re-rendered (0.72 scale, full bleed) |
| `favicon.ico` | modified — 48 px frame re-rendered; 16 and 32 px frames byte-identical |
| `README.md` | modified — C4: `icon.svg` comment column aligned with the other lines |

The renders use the same one-off scratch script as round 1 (`@resvg/resvg-js` in a scratch folder outside the repository; no dependency added). Before editing, the script reproduced the committed round 1 PNGs and the 48 px ICO frame exactly (max difference 0), so only the streak change alters the output.

### Findings addressed
- Q3: fixed. The streaks now sit directly above the logo's upper-left shoulder, trailing it, instead of apart at the left edge. Measured: gaps of about 8 px above the logo; the maskable artwork still lies within 183.1 px of the centre (limit 204.8 px).
- C1: fixed. The identity `translate/scale/translate` wrapper is removed; the render is unchanged apart from the streak move.
- C2: no change (nit, optional). The white-to-grey fill is applied per logo cell (objectBoundingBox), which is the look UX reviewed in round 1 (AC1/D1 checked and fine). A single gradient over the whole globe would change that approved look and every PNG, so I kept it.
- C3: fixed. Gradient stops, logo paths and the logo group are indented to the file's levels. Path data is unchanged, so the renders are unaffected.
- C4: fixed. The `icon.svg` comment column in README.md is now at column 36 like the other lines.
- U1: no change (optional nit). The tab uses `icon.svg` at 16 px, where the streaks are thin, but the streaks are the motion cue and the hat and logo stay distinguishable at 16 and 32 px (UX E1.3 holds). Thicker streaks would change the approved 256 px design, so I left them as they are.

### Findings with no change, and disputed findings
none

### Deviations from plan
none (round 2)

### Local checks
- `icon.svg`: parses (rendered by resvg); no tabs, no CR, final newline (LF).
- PNG sizes 192, 512, 180, 512 and ICO frames 16, 32, 48 as before; corners transparent in 192/512, opaque in 180 and maskable.
- Maskable safe zone: artwork radius 183.1 px at 512 px (limit 204.8 px).
- `manifest.json` still parses.
- No repo formatter is configured (no `package.json`, no Prettier config); `.editorconfig` followed.

## Round 3
**Plan steps covered:** WP1 step 7 (README part)
**Addresses findings:** Q4 (decision D3: accepted as known behaviour; README note added)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `README.md` | modified — one line after the `start index.html` block: the harmless manifest CORS error over `file://` |

### Deviations from plan
none (round 3)

### Findings with no change, and disputed findings
none

### Local checks
- Markdown: one paragraph added, no tables or lists touched; `.editorconfig` followed (LF, final newline unchanged).
- No repo formatter is configured (no `package.json`, no Prettier config).
- The test report correction (Q4) is the Tester's, not in this package.
