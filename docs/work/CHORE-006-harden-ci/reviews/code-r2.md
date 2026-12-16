VERDICT: CHANGES_REQUESTED

# Code review: CHORE-006 Harden CI credentials and actions, round 2

**Reviewed:** diff vs base_commit 35f7dde + untracked files (full review: I have no earlier code review of this item)
**Reviewer:** Geralt (Code Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | major | README.md:126-128 | Two migration commands are unsafe. Line 126 can set `OLD_ID` to an empty string, and line 127 then runs `az role assignment delete --assignee "" --scope "/subscriptions/$SUBSCRIPTION_ID"`. In Azure CLI `delete_role_assignments` (role/custom.py on azure-cli `dev`), an empty assignee is never resolved, so no principal filter is applied. Because a scope is given, the argument check passes and nothing asks for confirmation. The command deletes every role assignment made directly at subscription scope, which can include the owner's own Owner assignment. That is a state the user may not be able to recover from. `OLD_ID` is empty whenever the lookup finds nothing: the block is run a second time (line 128 has already deleted the app and its SP), the old SP had a different name, or `az` is signed in to another tenant. Separately, the block runs "after the first green deploy", likely in a new shell where `SUBSCRIPTION_ID` is no longer set. | Make the block stop when either value is empty, and narrow the delete to the old role. For example: set `SUBSCRIPTION_ID=<SUBSCRIPTION_ID>` again at the top of the block, then run `az role assignment delete --assignee "${OLD_ID:?emoji-hat-deployer not found}" --role Contributor --scope "/subscriptions/${SUBSCRIPTION_ID:?}"`, and use `"${OLD_ID:?}"` in `az ad app delete` too. |
| C2 | minor | infra/main.bicep:10 | The `@description` of `location` still reads "Region for the resource group + storage", but the template no longer creates the resource group (CG61 asks for a description that matches the param). | Change it to "Region for storage (where high scores live)". Optionally note that the resource group is created by hand in swedencentral (README). |

## Checked and fine
- Workflow: top-level `id-token: write` covers both jobs. Both `Azure login` steps use client-id, tenant-id and subscription-id without `creds:`. No `AZURE_CREDENTIALS` and no `LOCATION` is left; CG14 holds.
- No job uses `environment:`, so the OIDC subjects are `ref:refs/heads/main` (push) and `pull_request` (including the `closed` event in `close_pull_request`). They match the two federated credentials in README step 2.
- All 8 `uses:` lines are pinned by a 40-character SHA with a version comment. The 3 `azcliversion: 2.94.1` match CG43 as changed. The only `latest` is the `ubuntu-latest` runner label, which already existed.
- `az deployment group create --resource-group "$RESOURCE_GROUP"` matches the RG-scoped `main.bicep`. The module name and the `resources.bicep` inputs are unchanged, so the resource names (storage name from `resourceGroup().id`) stay the same.
- README setup: double-quoted JSON expands `$REPO` correctly. The role is assigned by object ID with `ServicePrincipal`, at RG scope only. The 3 secrets are set with `--body`. The `use_default` check is included. CG63 is met.
- `git diff --check` is clean, and the line endings are LF (CG19).
- Security model, A7/A12 and CG43 have Revisions or Decisions lines, and they match the workflow. No "Contributor on the subscription" wording is left for the deploy identity.
