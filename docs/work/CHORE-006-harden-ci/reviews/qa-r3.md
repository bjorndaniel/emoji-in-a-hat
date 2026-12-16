VERDICT: APPROVED

# QA review: CHORE-006 Harden CI credentials and actions, round 3

**Reviewed:** the changes since my round 2 (`node .devagents/devagents.mjs changes CHORE-006-harden-ci --since 2`): `README.md`, `infra/main.bicep` and `docs/security-model.md`. `docs/work/TRACKER.md` is the PM's file.
**Reviewer:** GLaDOS (QA Reviewer)

## Earlier findings
| ID | Status | Evidence |
|----|--------|----------|
| Q1 | resolved | `docs/security-model.md:56` (T7 Mitigation) now lists `contents: read`, `pull-requests: write` and `id-token: write`. This matches AC3 and the workflow. |
| Q2 | resolved | `infra/main.bicep:10` now reads `'Region for storage (where high scores live).'` `az bicep lint` gives no warnings, only the notice that a Bicep upgrade is available. |
| Q3 | resolved | The README migration block now starts with `SUBSCRIPTION_ID=<SUBSCRIPTION_ID>`, and the `if` guard deletes nothing in Azure when the variable is empty. |

## Findings
None.

## QA evidence
Assurance: standard

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 1: Bicep at RG scope (description fix only) | `infra/main.bicep:10` | done |
| Step 5: README migration block (moves away from the plan's commands for C1/S1; recorded in WP1 round 3 notes) | `README.md:120-144` | done |
| Step 6: security model T7 | `docs/security-model.md:56` | done |
| Test AC4 review | `AZURE_CREDENTIALS` appears only in the migration section. The block is guarded, finds the principal by its exact name (`--filter "displayName eq ..."`), and deletes the role with `--assignee-object-id` and `--role Contributor`. `az role assignment delete -h` (az 2.90.0) confirms that `--assignee-object-id` is supported. | pass |
| Test AC5 review | T7 matches the workflow's token permissions and names the remaining gaps | pass |
| Steps 2-4, 7, 8 and tests AC1-AC3 | unchanged since round 2, which covered them | not re-traced |

All three changed files belong to WP1. No hunk is unplanned.

### Coverage and CRAP
None. `quality` is not configured, and the project has no tests or coverage tool (A5). The changes are Bicep, Markdown and a README shell block.

### Mutation testing
Not run. `quality.mutation` is not configured, and there are no automated tests (A5).

### Breaks
Not run. There is no automated test suite to catch a break (A5). Static checks I ran instead:
- I took the migration block out of the README, put a dummy subscription ID in place of the placeholder, and ran `bash -n` on it in the scratchpad: SYNTAX_OK.
- `az bicep lint --file infra/main.bicep`: no warnings.
- `git ls-files --eol`: LF in the index and the working copy for the three files.
- `git diff --check 35f7dde` on the three files: clean.

Restored: yes
