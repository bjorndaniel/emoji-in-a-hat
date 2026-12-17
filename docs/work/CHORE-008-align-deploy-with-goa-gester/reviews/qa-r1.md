VERDICT: APPROVED

# QA review: CHORE-008 Align deploy with goa-gester, round 1

**Reviewed:** diff vs base_commit b0e51a7 + untracked files
**Reviewer:** GLaDOS (qa-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | minor | `.github/workflows/deploy.yml:231-232` | The smoke-test probe reuses one `$BODY` file for every hidden path. When a probe gets no response (curl code `000`), curl does not write `-o`, so `$BODY` still holds the previous path's body. If that body was the `/` fallback, `cmp -s` matches and the path counts as not served. So the T15 probe fails open on a transport error. Evidence: code reading; the probe loop has no reset. Where it matters: a security-control probe, but only on a transient error, and the allowlist is the main control. | Empty `$BODY` before each probe (`: > "$BODY"`), or count a `000` code as a failure. |
| Q2 | minor | `.github/scripts/stage-site.sh:79-83` | `jq` runs inside `< <(...)`, so `set -e` does not see it fail. A malformed manifest skips the icon check and the script exits 0. Evidence: in a scratchpad copy, a linked `manifest.json` with a trailing comma listed the unlisted `icon-192.png`. The script printed `jq: parse error` twice and returned `rc=0`. With valid JSON it returned `rc=1` and named the icon. Low impact, because a browser ignores an unparsable manifest. Side effect: a root `manifest.json` that the page also links is added to `MANIFESTS` twice, so each error prints twice. | Capture the output first (`icons="$(jq -r ... "$m")"`, which `set -e` checks), then loop over it. De-duplicate `MANIFESTS`. |
| Q3 | minor | `docs/security-model.md:56` (T7) | Open question 2 was removed and the others renumbered. T7 still says "(T8, open question 3)", which now points at the EU-players question. TB4 and T8 were correctly changed to "open question 2". | Change it to "open question 2". |

## QA evidence
Assurance: standard. `quality` in `.devagents/config.json` is not set up (`declined: quality-tools`). The repo has no test framework (A5). By the plan's Tests preamble, every test row is a one-off check run by the Tester, and no test files were committed (test-report "Tests added: 0"). The Tester's scripts were not kept. So I re-implemented the plan's test rows as four scripts outside the worktree and used them as the test commands for my breaks:
- `C:/Users/elici/AppData/Local/Temp/claude/s/307066730037/scratchpad/qa/t-static.py`
- `C:/Users/elici/AppData/Local/Temp/claude/s/307066730037/scratchpad/qa/t-stage.sh`
- `C:/Users/elici/AppData/Local/Temp/claude/s/307066730037/scratchpad/qa/t-detect.sh`
- `C:/Users/elici/AppData/Local/Temp/claude/s/307066730037/scratchpad/qa/t-smoke.sh`

All four pass on the unchanged code. None of these checks guards against regressions in the repo. That follows the plan (A5), so it is not a finding.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| 1 checks.yml | `.github/workflows/checks.yml:1-53` (triggers, top-level permissions, concurrency, timeout 10, checkout/setup-node, `npm ci` + `node --check`, Site files, Bicep build/build-params/lint SARIF via `env:`, jq result step) | done |
| 2 deploy.yml; old workflow deleted | `deploy.yml:1-244`: triggers/permissions/concurrency/env :3-17; `checks` :24-25; `changes` :30-80 (same as goa-gester's job; `diff` of the two job blocks prints nothing); `infra` :82-150 (every step gated, what-if into a `runner.temp` file, subscription mask + `AccountKey=` guard, `infra-$GITHUB_SHA`); `deploy` :152-244 (token masked, stage, upload `_site`/`skip_app_build`/`api`, no `repo_token`, smoke loop) | done |
| 2a stage-site.sh | `.github/scripts/stage-site.sh:1-103` (allowlist, `..` and absolute-path guard, refs from src/href + manifest icons + favicon, `cp --parents`) | done; the extra matching for single-quoted and unquoted values and `*.webmanifest` is recorded in WP1.md (P8) |
| 3 Bicep | `infra/main.bicep:5` header; module name `emojihat-resources` kept (:29-30); `resources.bicep:57-58`; `infra/main.bicepparam` | done |
| 4 README | layout :14-19; deploy :49-120; What is published; CHORE-006 migration block; `AZURE_CREDENTIALS` block kept | done |
| 5 Security model | Scope, AS7, AC3-AC5, TB4-TB6, T7-T9, T15, open question 2 removed, Revisions | done (Q3) |
| 6 Architecture, coding guidelines | A7, A12, Decisions; Tools rows, CG43 source, Revisions | done |
| Test AC1/E1.1, E1.3, E1.4, AC2, AC4, AC6, AC7-YAML | t-static.py (triggers, needs, concurrency, timeouts, per-job id-token/actions, no pull-requests, no stored secrets, mask before output, SHA pins with `# v` comment, login inputs, upload settings, no `action: close`, staging policy, both script calls, RG scope only) | pass |
| Test E1.2 | t-detect.sh: dispatch→true, no run→true, failure→true, success + only index.html→false, success + bicepparam→true, unknown SHA→true; deploy has no `if` on the infra output | pass |
| Test AC3/E3.1/E3.2 | Base vs worktree `az bicep build`, compared with jq: the only difference is `stagingEnvironmentPolicy: "Disabled"`; build-params gives `namePrefix=emojihat`; module name is the literal `emojihat-resources`; `az bicep lint` has no findings. The Tester skipped the base comparison; I ran it. | pass |
| Test E3.3 | `targetScope = 'resourceGroup'`; only `az deployment group` (2×); no `roleDefinitions`/deployer role; README :79-80 scope `resourceGroups/$RG` | pass |
| Test AC5 | README names both workflows, the manual run and the migration block; `azure-static-web-apps.yml` appears nowhere outside `docs/work/` | pass |
| Test AC7/E7.1, E7.2 | t-stage.sh: `_site` holds exactly the 2 files, byte-identical, and none of the repo dirs; missing `index.html` fails. t-smoke.sh against `http.server`: a clean site passes; `README.md` or `docs/security-model.md` served makes it fail naming the path; missing `/api/scores` fails | pass |
| Test E7.3 | t-stage.sh: favicon + icon + manifest all allowlisted gives exit 0 and the files staged; leaving out the icon or the favicon fails and names it; `https:` and `data:` refs are ignored | pass |
| Work packages | Every changed file is in WP1. `docs/work/TRACKER.md` is the PM's tracker row. | ok |

### Coverage and CRAP
No coverage tool in this project (no `quality.coverage`; bash and YAML only).

### Mutation testing
Not run: `quality.mutation` is not set up.

### Breaks
| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | E7.3 allowlist membership inverted | .github/scripts/stage-site.sh:90 | t-stage.sh | caught |
| B2 | E7.3 leading / no longer stripped from refs | .github/scripts/stage-site.sh:54 | t-stage.sh | caught |
| B3 | E7.3 root favicon.ico not checked | .github/scripts/stage-site.sh:85 | t-stage.sh | caught |
| B4 | E7.3 manifest icons read from wrong key | .github/scripts/stage-site.sh:82 | t-stage.sh | caught |
| B5 | E7.3 data: refs no longer skipped | .github/scripts/stage-site.sh:49 | t-stage.sh | caught |
| B6 | step 2a: '..' entries allowed | .github/scripts/stage-site.sh:31 | t-stage.sh | caught (on re-run) |
| B7 | E1.2 failed run no longer forces infra | .github/workflows/deploy.yml:61 | t-detect.sh | caught |
| B8 | E1.2 only main.bicep counts as infra change | .github/workflows/deploy.yml:70 | t-detect.sh | caught |
| B9 | E7.2 hidden path served with 200 accepted | .github/workflows/deploy.yml:232 | t-smoke.sh | caught |
| B10 | E7.1 /api/scores status ignored | .github/workflows/deploy.yml:229 | t-smoke.sh | caught |

About B6: on the first run it survived. My check used an output directory next to the repo, so `cp` hit "same file" and failed by itself. I changed the check to stage into `_site` inside the repo, as `deploy.yml` does, and ran B6 again: caught. Breaks file: `C:/Projects/bjorndaniel/emoji-in-a-hat/.work/CHORE-008-align-deploy-with-goa-gester/docs/work/CHORE-008-align-deploy-with-goa-gester/reviews/qa-r1-breaks.json`. Its test commands point at the scratchpad scripts above.

## Checked and fine
- The compiled Bicep differs from base only in `stagingEnvironmentPolicy`, so resource names are unchanged (E3.2).
- The `changes` job is the same as goa-gester's.
- The what-if raw file is never printed before the mask and the `AccountKey=` guard.
- The token is masked before it is written to `GITHUB_OUTPUT`, and the upload has no `repo_token`.
- Every external `uses:` is pinned to a 40-character SHA with a `# v` comment.
- `.gitattributes` `eol=lf` covers the new `.sh` file.

## Notes for the PM
- The plan's tests are all one-off checks (A5), so nothing in the repo would catch a later regression in `stage-site.sh` or the `detect` and smoke scripts. The kit cannot re-run my breaks file without the scratchpad scripts.

Restored: yes
