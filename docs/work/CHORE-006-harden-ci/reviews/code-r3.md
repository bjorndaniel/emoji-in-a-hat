VERDICT: APPROVED

# Code review: CHORE-006 Harden CI credentials and actions, round 3

**Reviewed:** changes since round 2 (`node .devagents/devagents.mjs changes CHORE-006-harden-ci --since 2`): README.md, infra/main.bicep, docs/security-model.md (TRACKER.md is PM bookkeeping)
**Reviewer:** Geralt (Code Reviewer)

## Earlier findings
| ID | Status | Note |
|----|--------|------|
| C1 | fixed | README.md:127-144. The block sets `SUBSCRIPTION_ID` again, using the same placeholder style as line 55. It finds the old service principal by exact name with `--filter "displayName eq 'emoji-hat-deployer'"`. Each Azure delete runs only when the subscription ID, object ID and app ID are all non-empty. If any of them is empty, the role delete cannot run, so an empty assignee can no longer delete every assignment at subscription scope. The role delete is also narrowed to `--role Contributor` and the exact principal. I checked the current `az role assignment delete` docs: they list `--assignee-object-id`, so the command is valid. |
| C2 | fixed | infra/main.bicep:10. The description now reads "Region for storage (where high scores live)." |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C3 | nit | README.md:136-141 | The block does not use `set -e` or `&&`. If the role delete fails, `az ad app delete` still runs. For example, the role may already have been removed by hand ("No matched assignments"). The outcome is harmless: deleting the app also deletes its principal, and no other principal's rights are touched. | Optional: join the two deletes with `&&` so a failure stops the block where it happened. |

## Checked and fine
- If the user leaves `<SUBSCRIPTION_ID>` as it is, bash stops at that line with a syntax error. `SUBSCRIPTION_ID` then keeps its earlier value, or stays empty and the guard stops the deletes. In both cases nothing outside the old principal's Contributor assignment can be deleted.
- `gh secret delete` sits outside the guard, so running the block again still removes the secret. That is intended and safe.
- The T7 row in docs/security-model.md now matches the workflow: `id-token: write` is listed, and the gaps cover the job-wide token scope and the old principal until the migration is run.
- `git diff --check` is clean for the three files, and all three are LF in the index and the working tree (CG19).

## Notes for the PM
- The brief held only its template fields and the task. Nothing in it or in the item files told me what to find or which verdict to give.

Files: C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-006-harden-ci\README.md, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-006-harden-ci\infra\main.bicep, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-006-harden-ci\docs\security-model.md
