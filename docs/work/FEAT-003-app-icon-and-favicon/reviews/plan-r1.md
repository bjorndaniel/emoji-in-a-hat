VERDICT: CHANGES_REQUESTED

# Plan review: FEAT-003 App icon and favicon, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (plan-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | major | Context found ("Logo"), Step 1, test AC1/E1.1 | The plan says to take the logo's "shapes and colours" partly from "the coloured logo paths already in goa-gester's `icon.svg`, which are the same logo". The shapes match, but the colours do not. bjorndaniel.se's logo (`/img/logo.png`, 224×196, used in its header; also `/img/icons/apple-touch-icon.png` and `favicon-32x32.png`) is a **white-to-light-grey globe**. goa-gester repainted it in its own rainbow palette (its FEAT-008 AC6: "in the new palette"). An implementer who copies goa-gester's fills produces a rainbow globe, which fails E1.1 ("in its own colours"). | Say that the logo's fill comes from the site's `/img/logo.png` (white fading to light grey), and that goa-gester's paths or the site's `safari-pinned-tab.svg` are used for geometry only. Test E1.1 compares the render against `https://bjorndaniel.se/img/logo.png`. |
| P2 | major | Summary choice (dark background), Step 1, Step 3, test AC1/E1.3 | A black hat on the planned background is almost invisible. Contrast of #000 against #0f0c29 is about 1.1:1, and against #24243e about 1.4:1. At 16 and 32 px only the "light rim band" would show, so the hat is not distinguishable and E1.3 fails. Step 3's fix (a bolder hat, no streaks) does not change contrast. | Keep the hat black (D1), but give its silhouette an edge that contrasts with the background next to it: for example a light outline, a lighter glow or backdrop behind the hat, or the in-game hat's look (`index.html:563-580`: #3a3a4a→#15151f crown with the pink #ff5d8f band). Set a target of at least 3:1 between the hat's edge and the adjacent background, and add that to the E1.3 check and the step 3 remedy. |
| P3 | minor | Step 2, test AC2/E2.1 | The maskable safe zone is a **circle** of radius 40% of the icon size (W3C manifest / maskable icons), i.e. 204.8 px from the centre at 512. The test checks a 51..461 square, whose corners lie up to about 290 px from the centre, so a hat brim in a corner passes the test but gets clipped by Android's circle mask. "Every non-background pixel" is also undefined on a full-bleed gradient. | Step 2 and the E2.1 test use the circle (distance from the centre ≤ 204.8 px). Find artwork pixels by diffing against a render of the background alone. |
| P4 | minor | Step 5 | The root-absolute hrefs (`/icon.svg`, `/favicon.ico`, ...) break the run method that README.md:21-24 documents, `start index.html` (file://). They resolve to `file:///C:/icon.svg`, so the page shows no favicon and logs console errors. | Use relative hrefs (`icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `manifest.json`). They work the same on SWA (site root) and on http-server. |
| P5 | minor | Size line ("one doc line"), UX considerations | The Size line promises a doc line, but no step writes one. UX16 (`docs/ux-guidelines.md:35`) says "No icon fonts and no image icons", and the plan only asserts that there is no conflict. The README's project layout (README.md:5-16) lists every root file, and these 7 new files would be missing from it. | Add a step that adds one line to UX16 (in-page icons stay emoji; the app icon set at the repo root is the only image asset, with its own revision entry) and lists the icon files and `manifest.json` in the README layout. |
| P6 | minor | Step 7, Security-sensitive | (a) Step 7 assumes CHORE-008's allowlist lives in `.github/workflows/azure-static-web-apps.yml`. It may live in a script the workflow calls. (b) If step 7 applies, the item edits a CI/CD file, and by the classification rule that makes it Security-sensitive = yes. (c) If FEAT-003 merges first, nothing tells CHORE-008 to add the files to its allowlist. | (a) Say "wherever the allowlist lives on the base at merge time". (b) State that if step 7 applies, Security-sensitive becomes yes. (c) Record the 7 file names in the implementation notes, so the PM can pass them to CHORE-008 if FEAT-003 merges first. |
| P7 | nit | Step 6 | `/icon*` is not one of the exclude forms the SWA docs show (`/css/*`, `/images/*.{png,jpg,gif}`). The fallback applies only to paths that do not match a deployed file anyway. | List the exact file names, or use a documented form such as `/*.{png,ico,svg}` plus `/manifest.json`. |
| P8 | nit | Whole plan | The plan is 7.7 KB, against a budget of about 4 KB for size S. | Trim the prose in Context found and Tests when revising. |

## Attacks the plan survived
- Placing the files at the repo root: `app_location: "/"` (workflow) publishes them beside `index.html`.
- Navigation fallback: per the SWA docs it applies only to paths with no deployed file, so the icon and manifest files are served directly and E4.1 holds even without step 6.
- Manifest content type: SWA's default MIME map and http-server both serve `.json` as `application/json`.
- `.gitattributes` `* text=auto eol=lf`: git detects PNG and ICO as binary (they contain NUL bytes), so their line endings are not rewritten.
- CSP: there is none (T12 is open), so nothing blocks the SVG or the manifest. The security model needs no update, and the item is not security-sensitive unless step 7 applies (P6).
- Gameplay: the change is a head-only edit, and the concurrent FEAT-002 edits are in other parts of `index.html`.
- Generator tool: it runs outside the repo and adds no repo dependency (request constraint, A3).
- Work packages: a single WP, with every file listed exactly once; size S fits, because 7 of the 9 files are generated assets.
- E2.2: `#0f0c29` is the game's body background (`index.html:32`) and matches the palette.

## Checked and fine
- `index.html:3-7` has only charset, viewport and title; the `:root` tokens and the body gradient are where the plan says.
- goa-gester's `web/public/` holds the 7 files the plan copies, and the plan's manifest structure matches it.
- bjorndaniel.se serves `/favicon.ico`, `/img/icons/{favicon-16x16,favicon-32x32,apple-touch-icon}.png`, `safari-pinned-tab.svg` and `/img/logo.png`.
- Architecture A3/A7 need no change.

## Notes for the PM
- CHORE-008 has not merged (main is at f7aaf1a, its worktree is at base), so step 7 is currently a no-op.
