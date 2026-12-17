VERDICT: CHANGES_REQUESTED

# QA review: FEAT-003 App icon and favicon, round 1

**Reviewed:** diff vs base_commit abc1c0c + untracked files
**Reviewer:** GLaDOS (QA Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | major | `test-report.md` round 1, "Not run"; plan Tests row AC3/E3.1 | One planned test was never run, by the Tester or anyone else. That test is: serve with `npx http-server`, check that the tab shows the icon, that no icon or manifest request returns 404, and that the DevTools manifest panel is clean; then open with `start index.html` and check for no icon console errors. The Tester skipped it because it needs a browser. AC3 is about exactly this behaviour. I could not substitute for it: I have no browser. The other rows the Tester skipped (E1.1, E1.3, E2.1) I ran myself; they pass (see Checked and fine). | Run AC3/E3.1 in a browser and record what you see in `test-report.md`. Cover the tab icon, the network requests for `icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `manifest.json` and the 4 manifest icons (no 404), the manifest panel (no errors or icon warnings, maskable icon detected), and the `file://` open. The UX reviewer's approved Playwright helper can do this if the Tester cannot. |
| Q2 | minor | `staticwebapp.config.json:4`, `manifest.json:9` | Nothing re-checks the SWA exclusions or the manifest fields after this round. B4 (drop `/manifest.json` from `exclude`) and B5 (`display` `standalone` to `browser`) both survived. The only automated check is `stage-site.sh` in CI, and it only checks file names. Both serve ACs (AC4/E4.1, AC2/E2.2), so the table would rate this `major`. I rated it `minor` because the approved plan chose "No test framework; scripted and manual checks by the Tester". The Tester did check both values once (they are correct today). | None required under the approved plan. If the user wants regression protection: a `jq` assertion in the `checks.yml` "Site files" step for the manifest name, start_url, display and colours, and for the two `exclude` entries. That would be a new planned step. |
| Q3 | minor | `icon.svg:120-121` | Plan step 1 puts "2 short motion streaks above the logo". They sit at x 28-44, y 40-82, in the upper-left corner beside the logo, apart from it. At 512 px they read more like quotation marks than motion streaks. The implementation notes do not record this deviation. It only affects presentation; no AC depends on the streaks. | Move the streaks to trail the logo, above it along its falling path, or record the placement as a deviation. The UX review can decide. |

## QA evidence
Assurance: standard. No `quality` tools are configured in `.devagents/config.json`. The Tester added no tests (none were planned).

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| 1 icon.svg | `icon.svg` (rx 56, dark gradient, 29 logo paths, hat at :118-120, streaks :121) | done; streak placement Q3 |
| 2 PNGs | `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180, opaque), `icon-maskable-512.png` (opaque, full bleed) | done |
| 3 favicon.ico | `favicon.ico`: PNG-in-ICO 16/32/48 | done |
| 4 manifest.json | `manifest.json:1-38` | done; relative `src` values (deviation recorded in WP1.md) |
| 5 index.html head | `index.html:7-11` | done, nothing else changed |
| 6 SWA exclude | `staticwebapp.config.json:4` | done |
| 7 Docs | `docs/ux-guidelines.md:35,92`, `README.md:10-12` | done |
| 8 CHORE-008 allowlist | `.github/scripts/stage-site.sh:28-34` | done; outside WP1's file list but step 8 covers it, recorded in WP1.md |
| T AC1/E1.1 | Tester: visual only | covered by my path comparison below |
| T AC1/E1.2 | none by Tester | verified by me: 29/29 site paths present verbatim |
| T AC1/E1.3 | Tester relied on implementer | verified by me: contrast and 16/32 renders |
| T AC2 | Tester script | done |
| T AC2/E2.1 | Tester relied on implementer | verified by me: max radius 196.5 |
| T AC2/E2.2 | Tester script | done; no regression check (Q2) |
| T AC3/E3.1 | not run | **missing (Q1)** |
| T AC4/E4.1 | Tester: parses, entries present | done; no regression check (Q2) |
| T AC4/E4.2 | Tester: `stage-site.sh` staged 9 files | done |

### Coverage and CRAP
This project has no coverage tool. The change has no functions with logic: the `stage-site.sh` hunk is data only.

### Mutation testing
Not run: no mutation framework is configured under `quality`.

### Breaks
Test command for all breaks: `bash .github/scripts/stage-site.sh <scratchpad>/qa/stage-out` (the CI "Site files" check).

| # | Break | File:line | Result |
|---|---|---|---|
| B1 | AC3: favicon link points at a file that is not published | index.html:9 | caught (exit 1) |
| B2 | AC2: maskable icon src no longer matches the published file | manifest.json:26 | caught (exit 1) |
| B3 | AC4/E4.2: icon-192.png dropped from the publish allowlist | .github/scripts/stage-site.sh:31 | caught (exit 1) |
| B4 | AC4/E4.1: /manifest.json no longer excluded from the navigation fallback | staticwebapp.config.json:4 | **SURVIVED** (Q2) |
| B5 | AC2/E2.2: manifest display standalone to browser | manifest.json:9 | **SURVIVED** (Q2) |

Breaks file: `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-003-app-icon-and-favicon\docs\work\FEAT-003-app-icon-and-favicon\reviews\qa-r1-breaks.json`

Recheck: review

## Checked and fine
- PNG sizes and alpha (my own decoder): 192/512 have transparent rounded corners. `apple-touch-icon.png` (180) and the maskable 512 are fully opaque (min alpha 255). The ICO holds PNG entries of 16, 32 and 48 px.
- E2.1: pixels that differ from the analytic background gradient by more than 6 lie at most 196.5 px from the centre (limit 204.8). Outside the circle, the largest channel difference is 0.5.
- E1.3: the hat rim `#9b9bb8` against the background measures 5.57:1 (`#24243e`), 4.71:1 (`#302b63`) and 7.04:1 (`#0f0c29`), all at least 3:1. I viewed the 16 and 32 px renders upscaled. At 32 px the hat and the globe are clear. At 16 px they are distinguishable but coarse, and the pink band is muddy.
- E1.1/E1.2: I fetched `https://bjorndaniel.se/img/icons/safari-pinned-tab.svg`. All 29 of its paths appear verbatim in `icon.svg`, so the logo is whole. The other 3 paths are the crown and the 2 streaks. The fill is white to `#bfc3cf`, not goa-gester's rainbow.
- `icon.svg` has no script, `<image>`, `<text>` or external reference.
- `manifest.json`: id/scope/start_url `/`, standalone, both colours `#0f0c29`, 4 icons, and every `src` exists.
- With no break applied, `stage-site.sh` passes on the worktree code.

## Notes for the PM
- Q1 needs a browser. Isabelle's approved Playwright helper may close it in the UX review. If her `ux-r1.md` records the network/404 and manifest-panel results, that satisfies AC3/E3.1.
- Q2 is rated below the severity table on purpose, because the approved plan chose manual and scripted checks only. If the user wants these values guarded in CI, that is a plan change for the user to decide.
- I wrote only the breaks file above. My temporary decode and upscale scripts and the fetched site SVG are in `C:\Users\elici\AppData\Local\Temp\claude\s\307066730037\scratchpad\qa\`, outside the repository.

Restored: yes
