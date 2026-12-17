VERDICT: APPROVED

# QA review: FEAT-003 App icon and favicon, round 2

**Reviewed:** changes since round 1 (`changes --since 1`): `icon.svg`, the 5 re-rendered PNG/ICO files and `README.md`. No test code changed.
**Reviewer:** GLaDOS (QA Reviewer)

## Earlier findings
| ID | Status | Note |
|----|--------|------|
| Q1 | resolved | The Tester ran AC3/E3.1 in headless Edge (round 2 of `test-report.md`). I checked it again myself in headless Edge 159 over CDP, serving the worktree read-only on 127.0.0.1. Results: `/`, `/manifest.json` and `/icon.svg` all returned 200, with no exceptions or console errors. All 7 icon and manifest URLs returned 200 with the right content types. `Page.getAppManifest` returned `errors: []`. The page's `<link>` tags resolve to `icon.svg`, `favicon.ico`, `apple-touch-icon.png` and `manifest.json`. The tab pixels cannot be seen in headless mode, but the links resolve and the files are valid. The `file://` part is not clean (see Q4). |
| Q2 | maintained (minor) | B4 and B5 ran again and both still survive. No change is required under the approved plan. The PM's log records that a CI `jq` guard would be offered to the user. |
| Q3 | resolved | The streaks are now `M96 30 q-6 -8 -5 -20` and `M124 26 q-4 -6 -2 -14` (`icon.svg:102`), directly above the logo. In `icon-512.png` the gold pixels lie at x 175-254 and y 13-66, so none are left at the old upper-left spot. I viewed the 512 px render: the streaks trail the falling logo. |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q4 | minor | `test-report.md` round 2, "`file://` open"; `index.html:10` (`<link rel="manifest">`) | The test report says the `file://` open logged "no console errors or exceptions". That is not accurate. Opening `file:///.../index.html` in headless Edge logs 2 errors, each twice, in the browser log (`Log.entryAdded`): "Access to manifest at 'file:///…/manifest.json' from origin 'null' has been blocked by CORS policy" and "Failed to load resource: net::ERR_FAILED …/manifest.json". The Tester probably watched only `Runtime` console calls and exceptions. A visible DevTools console shows both. The errors come from the new manifest link, so the base had neither. Chromium always blocks manifest fetches over `file://`, and this has no effect on the game or on the icons. The plan row asks for "no icon console errors" on `file://`. A manifest error is arguably outside that wording, so I rate this minor. | Correct the `file://` line in `test-report.md` so the record is accurate. Then either accept this as known Chromium behaviour (for example a line in README.md next to the `start index.html` instructions) or have the user decide. No code change is required. |

## QA evidence
Assurance: standard. `.devagents/config.json` configures no `quality` tools (no mutation framework, coverage or complexity tool). Round 2 changed only static assets and a README line, so there are no functions with logic.

### Traceability
Round 1 covered the traceability of the unchanged files (manifest, index.html, SWA config, stage-site.sh, docs). These are the round 2 changes:

| Plan step / test | Implemented at | Status |
|---|---|---|
| 1 icon.svg (Q3, C1, C3) | `icon.svg`: streaks moved (:102). The identity wrapper is gone, and only indentation changed elsewhere: the 29 logo paths, the hat and the gradients have the same data | done |
| 2 PNGs re-rendered | `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `icon-maskable-512.png` | done. The streaks appear at the new position in all 4 |
| 3 favicon.ico | 48 px frame re-rendered. It holds 16/32/48 PNG entries | done |
| 7 Docs (C4) | `README.md:10` comment column aligned | done |
| T AC1/E1.3 | re-measured by me | rim contrast 5.57 / 4.71 / 7.04:1 (all at least 3:1) |
| T AC2/E2.1 | re-measured by me | maskable artwork max radius 183.1 px (limit 204.8). Outside it, the largest channel difference is 0.5 |
| T AC2 sizes/alpha | re-checked by me | 192/512 have transparent corners. 180 and the maskable 512 are opaque (min alpha 255). The ICO holds 16/32/48 |
| T AC3/E3.1 | Tester r2 (headless Edge), re-run by me | http: pass. `file://`: manifest CORS errors (Q4) |

All changed files belong to WP1.

### Coverage and CRAP
This project has no coverage tool, and the round 2 change has no functions with logic.

### Mutation testing
Not run: `quality` has no mutation framework.

### Breaks
These are the round 1 survivors, run again (`qa-r2-breaks.json`). No new breaks: the changed files hold no logic.

| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B4 | AC4/E4.1: /manifest.json no longer excluded from the navigation fallback | staticwebapp.config.json:4 | `bash .github/scripts/stage-site.sh <scratch>/stage-out` | **SURVIVED** (Q2, minor, no change required under the approved plan) |
| B5 | AC2/E2.2: manifest display standalone to browser | manifest.json:9 | same | **SURVIVED** (Q2, as above) |

Breaks file: `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-003-app-icon-and-favicon\docs\work\FEAT-003-app-icon-and-favicon\reviews\qa-r2-breaks.json`

## Checked and fine
- `icon.svg` keeps all 29 logo paths unchanged. It has no script, `<image>` or external reference.
- The streaks stay inside the rounded square and, in the maskable icon, inside the safe zone.
- All 7 icon/manifest URLs return 200 with `image/x-icon`, `image/png`, `image/svg+xml` or `application/json`. The manifest has `errors: []`.

## Notes for the PM
- Q4 is minor, but the user may want to know that opening the game via `start index.html` now shows a manifest CORS error in the DevTools console. It is Chromium behaviour and harmless. Removing it would mean dropping the manifest link or adding it from script only on http(s), which would be a plan change.
- I wrote only `reviews/qa-r2-breaks.json`. My headless-Edge CDP script and pixel checks are in `C:\Users\elici\AppData\Local\Temp\claude\s\307066730037\scratchpad\qa\r2\`, outside the repository. I stopped the local static server I started, and Edge exited.
- The brief contained nothing beyond its fields and task.

Restored: yes
