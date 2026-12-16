VERDICT: APPROVED

# Security review: CHORE-006 Harden CI credentials and actions, round 3

**Reviewed:** the changes since round 2 (`node .devagents/devagents.mjs changes CHORE-006-harden-ci --since 2`): `README.md`, `docs/security-model.md` and `infra/main.bicep`. `docs/work/TRACKER.md` changed too, but only PM bookkeeping. The workflow has not changed since round 2. I also re-read the README setup section around the migration block.
**Reviewer:** Snake (Security Reviewer)

## Threat model
- Same as round 2. TB4 (repository to Actions to the Azure control plane) and TB6 (third-party code in CI). AC3, AC4 and AC5 are unchanged. AC6 runs the README migration block by hand against subscription-scope RBAC.
- The only new security-relevant code in this round is the guarded migration block. The rest of the round is text changes to T7 and the Bicep description.
- The T7 text now covers the job-wide `id-token: write` and the window before migration, so the security model matches the change.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S4 | nit | README.md:130-131 | [info] `OLD_OBJECT_ID` and `OLD_APP_ID` come from two separate `az ad sp list` calls, each taking `[0]`. Display names are not unique. If two principals are named exactly `emoji-hat-deployer`, the two results could in theory belong to different principals. The guard and the `--role Contributor` limit at subscription scope still bound the impact. | Optional: read both values from one call, for example `read -r OLD_OBJECT_ID OLD_APP_ID < <(az ad sp list --filter "$OLD_FILTER" --query "[0].[id, appId]" -o tsv)`. |

## Earlier findings
| ID | Status | Evidence |
|----|--------|----------|
| S1 | fixed | README.md:126-144. The Azure deletes run only when `SUBSCRIPTION_ID`, `OLD_OBJECT_ID` and `OLD_APP_ID` are all non-empty. The lookup now matches the exact name (`displayName eq '...'`) instead of a prefix. The delete uses `--assignee-object-id` plus `--role Contributor` plus the subscription scope, so an empty or wrong value can no longer widen into "every assignment at scope". `az role assignment delete -h` confirms that `--assignee-object-id` and `--role` are valid for delete. A re-run after a partial first run deletes nothing in Azure and only runs `gh secret delete`. If `<SUBSCRIPTION_ID>` is left unreplaced, bash fails with a syntax error on that line, and the guard then stops the block. |
| S2 | fixed (justified) | The justification is in implementation/WP1.md round 3: GitHub OIDC grants `id-token: write` per job, not per step. The T7 gaps now state that the SWA deploy container can mint the token itself. |
| S3 | fixed | T7 in docs/security-model.md:56 lists `id-token: write` among the `GITHUB_TOKEN` scopes. It also notes that the old `emoji-hat-deployer` principal and the `AZURE_CREDENTIALS` secret remain until the migration is run. |

## Checked and fine
- **Old and new identity names:** the old principal (`emoji-hat-deployer`) and the new one (`emoji-hat-github`, README.md:66) have different names, so the exact-name filter cannot hit the new OIDC identity.
- **`az ad app delete`:** it runs only inside the guard and on the app ID of the matched principal. If that principal belongs to an app registered in another tenant, the command fails and deletes nothing.
- **`infra/main.bicep`:** only the `location` description changed. There is no change to scope or resources.
- **Workflow:** no changes since round 2. The round 2 checks of the SHA pins, triggers, permissions and federated subjects still hold.
- **Secrets:** none in the changed files or the item folder. The README examples use placeholders and commands, not values.
- **Dependencies:** no dependency or lockfile changes.
- **AI-agent content:** no text that tries to instruct an AI agent.

## Notes for the PM
- The brief held only its template fields and the task. Nothing in it pointed to a finding or a verdict.
- The manual checks E1.2, E1.3, E2.1 and E2.2, the README setup, and the migration (only after the first green deploy on `main`) are still for the user.

Files:
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-006-harden-ci\README.md
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-006-harden-ci\docs\security-model.md
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-006-harden-ci\infra\main.bicep
