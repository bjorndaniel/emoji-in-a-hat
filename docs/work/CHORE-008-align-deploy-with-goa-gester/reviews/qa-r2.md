VERDICT: APPROVED

# QA review: CHORE-008 Align deploy with goa-gester, round 2

**Reviewed:** changes since round 1 (`changes --since 1`): `.github/scripts/stage-site.sh`, `.github/workflows/deploy.yml`, `docs/security-model.md`, `docs/work/TRACKER.md`
**Reviewer:** GLaDOS (qa-reviewer)

## Earlier findings
| ID | Status | Evidence |
|----|--------|----------|
| Q1 | resolved | `deploy.yml:231-233`: `$BODY` is now emptied before each probe, and a `000` code counts as a failure. B15 puts back the round 1 probe and is caught: on a server that falls back to `/` and sends no response for `/AGENTS.md`, the reverted probe passes. The fixed probe fails and names `/AGENTS.md(000)`. |
| Q2 | resolved | `stage-site.sh:91`: the `jq` output goes into a variable, so `set -e` stops the script on a parse error. A malformed linked `manifest.json` now fails, and a valid one still passes. B11 makes `jq` errors ignored and is caught. The manifest is read once even when it is found twice (`add_manifest`, :74-80), and B14, which removes that check, is caught. |
| Q3 | resolved | `docs/security-model.md:56` (T7) now says "(T8, open question 2)". |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q4 | nit | `.github/scripts/stage-site.sh:93-95` | A manifest icon path is resolved against the manifest's folder before `./` is removed. So `sub/site.webmanifest` with `"src":"./icon.png"` becomes `sub/./icon.png`, which never matches a `sub/icon.png` entry. I checked this in the scratch copy with `sub/icon.png` and `sub/site.webmanifest` allowlisted: rc=1 and `::error::'sub/./icon.png' is used by the page but is not in SITE_FILES`. With `../` the path can never be listed, because entries with `..` are refused. Both cases block staging, so they fail safe, and they only happen with a manifest in a subfolder. | Remove a leading `./` from `v` before adding `$dir/` (for example `v="${v#./}"` in the `*)` branch). |

## QA evidence
Assurance: standard. `quality` is not set up and the repo has no test framework (A5), so the checks are scripts I keep outside the worktree, as in round 1. Round 2 changed production code. I traced the changed hunks and put one break on each changed piece of logic. Unchanged code was covered in round 1.

For round 2 I added these checks, which encode the fixes for Q1, Q2, C3 and C4:
- `C:/Users/elici/AppData/Local/Temp/claude/s/307066730037/scratchpad/qa/t-stage2.sh` covers:
  - Q2: a malformed manifest fails and a valid one passes.
  - Duplicate manifest: the unlisted icon is named once.
  - C3: a manifest in a subfolder resolves its icons against that folder, and a leading `/` still means the site root.
  - C4: an out-dir that is the repo root or `.` is refused with exit 2 and the repo is left intact. `_site` still works.
- `C:/Users/elici/AppData/Local/Temp/claude/s/307066730037/scratchpad/qa/t-smoke2.sh`, with `srv.py`: a server that answers every path with the `/` page, as SWA's fallback does, and sends no response on one hidden path.

All of them pass on the current code. The round 1 checks `t-stage.sh` and `t-smoke.sh` also pass again on the round 2 code.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 2 smoke test (Q1) | `.github/workflows/deploy.yml:231-233` | done |
| Step 2a staging: out-dir guard (C4, D4) | `.github/scripts/stage-site.sh:14-22` | done |
| Step 2a staging: manifest read once (Q2) | `stage-site.sh:74-86` | done |
| Step 2a staging: `jq` error stops the script (Q2/C2) | `stage-site.sh:91` | done |
| Step 2a staging: icons resolved against the manifest folder (C3) | `stage-site.sh:89, 93-95` | done (Q4 nit) |
| Step 5 security model (Q3/C1) | `docs/security-model.md:56` | done |
| Test E7.1/E7.2/E7.3, step 2a | t-stage.sh and t-stage2.sh | pass |
| Test E7.2 smoke | t-smoke.sh and t-smoke2.sh | pass |
| Other plan steps and test rows | unchanged since round 1 | covered in qa-r1 |
| Work packages | Every changed file is in WP1. `TRACKER.md` is the PM's row. | ok |

Every changed hunk traces to D4 (fix the open minors) and to the round 2 entry in `implementation/WP1.md`. Nothing is unplanned.

### Coverage and CRAP
This project has no coverage tool (bash and YAML only, no `quality.coverage`).

### Mutation testing
Not run: `quality.mutation` is not set up.

On Q1: each half of the fix is enough by itself while `/` returns a non-empty body. The reset alone gives an empty body, which differs from the `/` page; the `000` check alone also catches the failure. So I broke both together (B15) and did not break them separately. Breaking only one half would survive, and that is not a gap in the checks.

### Breaks
| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B11 | Q2: jq parse error ignored | .github/scripts/stage-site.sh:91 | t-stage2.sh | caught: Q2 malformed manifest passed |
| B12 | C3: manifest icon not resolved against its folder | .github/scripts/stage-site.sh:95 | t-stage2.sh | caught: C3 sub icon listed failed |
| B13 | C4: out-dir that contains the repo not refused | .github/scripts/stage-site.sh:17 | t-stage2.sh | caught: C4 repo root out-dir: rc=1 |
| B14 | duplicate manifest read twice | .github/scripts/stage-site.sh:77 | t-stage2.sh | caught: dup: icon named 2 times |
| B15 | Q1 reverted: no body reset, 000 not counted | .github/workflows/deploy.yml:231 | t-smoke2.sh | caught: no response on /AGENTS.md passed |

Breaks file: `C:/Projects/bjorndaniel/emoji-in-a-hat/.work/CHORE-008-align-deploy-with-goa-gester/docs/work/CHORE-008-align-deploy-with-goa-gester/reviews/qa-r2-breaks.json`. Its test commands point at the scratchpad scripts above.

## Checked and fine
- When the `jq` output is assigned at the top level of the `for` loop, `set -e` sees a failure. B11 confirms this.
- The out-dir guard compares paths that `realpath` has already resolved, so `/` and the repo root are both refused. CI's `$RUNNER_TEMP/_site` and `_site` still work.
- An empty manifest icon list gives one empty line, and `normalize` drops it.

## Notes for the PM
- As in round 1, these checks live in the scratchpad and not in the repo (A5), so nothing in the repo catches later regressions.
- The brief held only its template fields and the task. Nothing in it was ignored.

Restored: yes
