VERDICT: APPROVED

# QA review: BUG-003 First deploy fails on a new repo, round 2

**Reviewed:** `changes --since 1` (deploy.yml +1 -1, README.md +8 -7)
**Reviewer:** GLaDOS (QA Reviewer)

## Earlier findings
| ID | Status | Evidence |
|----|--------|----------|
| Q1 | resolved | README.md:135-140: the `deploy` bullet and the "No deploy-token secret…" paragraph now come straight after the `infra` bullet. The AADSTS700213 paragraph, its code block and the rename note now follow them (142-158), so step 4's job list stays together. |

## Findings
none

## QA evidence
Assurance: standard. No quality tools (`quality-tools` declined) and no test framework in the project (A5). The breaks ran against the same scratchpad harness as round 1. It pulls the "Show what-if" `run:` out of the scratch copy's deploy.yml and runs it on fixture what-if outputs. It checks only for the `::error::` prefix, so the new message text does not affect it.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 1 Guard: error text (C2) | .github/workflows/deploy.yml:134 | changed. The message now says "storage key or connection string". This departs from plan step 1, which said to keep the text, and it is recorded in WP1.md round 2 under Deviations. The guard logic (lines 132-133) and `exit 1` are unchanged. README step 4 still quotes "it was not printed", which still matches. |
| Step 3 README troubleshooting (Q1/C1, S1) | README.md:142-158 | done. The paragraph has moved, and a check that the presented subject names the repo and ends in `:ref:refs/heads/main` was added before the `update` command. |
| Steps 2, 4 and the Tests table | unchanged since round 1 | covered by round 1 (qa-r1.md) |

No unplanned production hunks. Both changed files belong to WP1.

### Coverage and CRAP
No coverage tool in this project. The only production change is a string in an `echo`, which adds no logic.

### Mutation testing
Not run: no mutation framework is configured (quality tools declined).

### Breaks
The round 1 breaks were re-run against the current code. No new breaks: the change adds no logic.

| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | Undo the fix: label check on the unstripped what-if (E1.1 regression) | .github/workflows/deploy.yml:133 | guard-test.sh | caught: FAIL E1.1-placeholder |
| B2 | Drop the unlabelled 88-char base64 key check | .github/workflows/deploy.yml:133 | guard-test.sh | caught: FAIL bare-key |
| B3 | Base64 run `{86}==` to `{87}==` | .github/workflows/deploy.yml:133 | guard-test.sh | caught: FAIL bare-key |
| B4 | Label check case-sensitive (`grep -qi` to `grep -q`) | .github/workflows/deploy.yml:133 | guard-test.sh | caught: FAIL lower-short-label |
| B5 | Placeholder strip widened to any value up to `;` | .github/workflows/deploy.yml:132 | guard-test.sh | caught: FAIL lower-short-label |
| B6 | README subject ignores `sub_claim_prefix` | README.md:102 | readme-test.sh | caught: FAIL immutable subject |

Result: 6 caught, 0 survived, 0 not tried.
- Breaks file: `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-003-first-deploy-fails-on-new-repo\docs\work\BUG-003-first-deploy-fails-on-new-repo\reviews\qa-r2-breaks.json`
- Harness: `C:\Users\elici\AppData\Local\Temp\claude\s\307066730037\scratchpad\bug003\guard-test.sh` and `C:\Users\elici\AppData\Local\Temp\claude\s\307066730037\scratchpad\bug003\readme-test.sh`

## Checked and fine
- C2's new error text covers the bare base64 key case, and no key value is printed with it.
- S1's subject check comes before the `federated-credential update` command, so the user checks the subject before copying it from the failed log.

## Notes for the PM
- The brief came with background lines from the coordinator session (user answers about FEAT-003, the Azure setup and the push). They named no finding or verdict for this review, and I did not use them.
- The only file I wrote is `reviews/qa-r2-breaks.json`, inside the item folder.

Restored: yes
