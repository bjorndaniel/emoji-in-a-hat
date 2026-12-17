VERDICT: APPROVED

# QA review: BUG-003 First deploy fails on a new repo, round 1

**Reviewed:** diff vs base_commit ae1ff81 + untracked files
**Reviewer:** GLaDOS (QA Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | minor | README.md:137-152 | The "If Azure login fails with AADSTS700213" paragraph, its code block and the renamed/transferred note sit inside step 4's list of jobs, between the `infra` bullet (125) and the `deploy` bullet (153). The code block starts at column 0, so it ends the list, and `- deploy:` then shows up as a separate list after the troubleshooting text. WP1.md says the paragraph is "after the step 4 list", which does not match the file. The plan allowed "after step 4". | Move lines 137-152 below the `deploy` bullet and the "No deploy-token secret…" paragraph (line 156-157), so step 4's job list stays together. |

## QA evidence
Assurance: standard. `quality` declines quality tools (`"declined": ["quality-tools"]`) and the project has no test framework (A5). The plan's tests are one-off script runs, and the Tester committed none (test-report: "Tests added: none in the repo"). So there were no project tests to run breaks against. I wrote my own harness in the scratchpad, outside the worktree. It follows the plan's Tests table: it pulls the "Show what-if" `run:` out with Python `yaml`, runs it with `bash -eo pipefail` on fixtures with generated fake 88-char keys, and checks the README step 2 subject lines with a stub `gh`. The breaks below were run against that harness, so they show that the code behaves as the plan says and that the plan's tests are strong enough. They do not show that the Tester's unpersisted script is. The guard has no regression test in the repo. The plan puts "CI checks of workflow contents" out of scope, so this is not a finding.
- Harness: `C:/Users/elici/AppData/Local/Temp/claude/s/307066730037/scratchpad/bug003/guard-test.sh` (13 cases) and `readme-test.sh` (3 subjects + JSON uses `$SUBJECT`). Both pass on the worktree.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 1 Guard | .github/workflows/deploy.yml:130-133 (strip `AccountKey={n}` with `/Ig`, `grep -qi` on the stripped text, or `[A-Za-z0-9+/]{86}==`; same error text and `exit 1`; 2-line comment) | done |
| Step 2 README subject | README.md:88-111 (`SUB_PREFIX`, `SUBJECT` fallback, echo, `$SUBJECT` in JSON, both forms) | done |
| Step 3 README troubleshooting + step 4 note | README.md:130-134 (note, includes plan-r1 P1), 137-152 (AADSTS700213, `federated-credential update … github-main`, rename note) | done, placement Q1 |
| Step 4 Security model | docs/security-model.md:3, AC3 row, T6, T7, revisions line | done |
| E1.1 placeholder | harness E1.1-placeholder: exit 0, printed, in summary, GUID masked | pass |
| E1.2 real key | harness E1.2-key: refused, key not in stdout/summary | pass |
| E1.3 both | harness E1.3-both | pass |
| E1.4 no AccountKey | harness E1.4-none | pass |
| AC1 extra (lower case, line end, `***`, bare key, two placeholders) | harness lower-key, lower-short-label, label-line-end, label-masked, bare-key, two-placeholders, lower-placeholder | pass |
| E2.2 before key / after format() | harness E2.2-before-after | pass |
| E2.3 only the step changed | `git diff -U0` deploy.yml: one hunk `@@ -130 +130,4`; `changes` job and `needs` untouched | pass |
| E2.1 live | manual after push (plan) | not in scope of QA |
| E3.1 / E3.2 subject | readme-test.sh: immutable prefix, classic prefix, empty prefix → expected subjects | pass |
| E3.3 static | README.md:137-145 has AADSTS700213, the `azure/login` log, `--federated-credential-id github-main` | pass |
| all: YAML parses, no new `uses:`, LF + final newline | the YAML extract works; no `uses:` in the diff; `git ls-files --eol` → i/lf w/lf for all three files; no control characters | pass |
| Work packages | all three changed files are WP1's; `docs/work/TRACKER.md` is the PM's tracker row | ok |

No unplanned production hunks.

### Coverage and CRAP
No coverage tool in this project (no `quality.coverage`, no package.json or test runner). The guard is 4 lines of bash. The harness runs both sides of each condition (pass and refuse through the label check and through the base64 check).

### Mutation testing
Not run: no mutation framework configured (quality tools declined).

### Breaks
| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | Undo the fix: label check on the unstripped what-if (E1.1 regression) | .github/workflows/deploy.yml:133 | guard-test.sh | caught: FAIL E1.1-placeholder |
| B2 | Drop the unlabelled 88-char base64 key check | .github/workflows/deploy.yml:133 | guard-test.sh | caught: FAIL bare-key |
| B3 | Base64 run `{86}==` to `{87}==` | .github/workflows/deploy.yml:133 | guard-test.sh | caught: FAIL bare-key |
| B4 | Label check case-sensitive (`grep -qi` to `grep -q`) | .github/workflows/deploy.yml:133 | guard-test.sh | caught: FAIL lower-short-label |
| B5 | Placeholder strip widened to any value up to `;` | .github/workflows/deploy.yml:132 | guard-test.sh | caught: FAIL lower-short-label |
| B6 | README subject ignores `sub_claim_prefix` | README.md:102 | readme-test.sh | caught: FAIL immutable subject |

6 breaks: 6 caught, 0 survived. Breaks file: `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-003-first-deploy-fails-on-new-repo\docs\work\BUG-003-first-deploy-fails-on-new-repo\reviews\qa-r1-breaks.json`

## Checked and fine
- The guard fails closed: a base64 key cannot contain `{`, so only `AccountKey={digits}` gets past the label check. A short, empty or masked value after `AccountKey=` is refused.
- Undoing the fix (B1) brings back the first-deploy refusal from run 50022198048, so the regression is reproducible.
- With GitHub's default `-eo pipefail`, a failing `sed` in `stripped=$(…)` stops the step before anything is printed.
- README fallback `${SUB_PREFIX:-repo:$REPO}` covers a missing `sub_claim_prefix` field (E3.2).
- The security model wording for T6, AC3 and T7 matches plan step 4.

Restored: yes
