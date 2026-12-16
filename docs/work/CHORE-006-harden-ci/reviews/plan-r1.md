VERDICT: APPROVED

# Plan review: CHORE-006 Harden CI credentials and actions, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (plan-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | minor | Step 5 (README federated credentials, role assignment) | (a) `--parameters '<json>'`: if the JSON is written in single quotes as shown, `$REPO` is not expanded. The subject becomes the literal `repo:$REPO:...` and every login fails with AADSTS70021. (b) `az role assignment create --assignee "$APP_ID"` right after `az ad sp create` often fails because Graph has not replicated the new principal yet ("Cannot find user or service principal"). | Build the JSON so that `$REPO` expands (a double-quoted heredoc or escaped quotes), and show the resulting subject in the README. Assign the role with `--assignee-object-id "$(az ad sp show --id "$APP_ID" --query id -o tsv)" --assignee-principal-type ServicePrincipal`. |
| P2 | minor | Step 4, step 6 (TB6), Security considerations | Pinning `azcliversion` does not pin Bicep. `az deployment group create -f *.bicep` installs Bicep on first use if the image does not ship it, and that install takes the latest release. A "latest" therefore remains in the provisioning path. This is not new (CG43 forbids only new ones), but TB6/T7 would claim more than is true. | Either run `az bicep install --version v<x.y.z>` before the deployment in the inline script, or list the unpinned Bicep CLI next to the `staticappsclient:stable` residual in TB6 and T7. |
| P3 | minor | Whole plan | 15.2 KB against the M budget of about 10 KB. The Context found SHA list repeats Step 4 and the Tests table, and Security considerations repeats Step 6. | Next revision (if any): put the SHAs in one place and cut the Security considerations bullets that repeat Step 6. |

## Attacks the plan survived
- SHAs: `git ls-remote` confirms checkout v4.4.0 = `11d5960a…` (a lightweight tag, the same as `v4`), login v2.3.1^{} = `7184910d…`, and cli v2.2.0^{} = `9f7ce6f3…`. None of these is a tag-object SHA.
- SWA deploy has a `v1` branch (`4d27395…`) and a `v1` tag (`1a947af…`, 2021). `gh api commits/v1` resolves to the branch head. The compare shows that only `action.yml` differs (added inputs), and the workflow uses no input that is missing from either. The pin does not change behaviour.
- `azcliversion: 2.94.1` exists in the MCR `azure-cli` tags list. azure/cli at the pinned SHA validates against that list.
- Storage name and resource replacement: `resources.bicep` derives the storage name from `resourceGroup().id`, which is the same RG. The module name stays the same and the deployment is incremental, so nothing is replaced and the old `rg` resource is not deleted.
- RG-only Contributor: the deployment, `listKeys()` in resources.bicep and `az staticwebapp secrets list` are all RG-scoped actions that Contributor has. An RG-level assignment makes the subscription visible to `az login`, so `azure/login` with `subscription-id` works. Provider registration (subscription scope) is handled in the README up front.
- OIDC subjects: the push to main gives `ref:refs/heads/main`. Both the PR-open and PR-closed jobs give `pull_request`, and no `environment:` changes the subject. The plan checks the custom subject template. `REPO` comes from `gh repo view`, so its casing matches the claim.
- Fork PRs (E1.3): GitHub grants fork `pull_request` runs no `id-token` and no secrets. The top-level `id-token: write` does not change that.
- A branch that adds an `on: push` workflow for itself now gets no token, because its subject is not federated. The `pull_request` exposure is documented under R5 and T7.
- Ordering and rollback: setup happens before the PR (stricter than D2's "before merging"), the old SP is removed only after the first green main deploy, and a revert alone works until then.
- Leftover references: the only mentions of `AZURE_CREDENTIALS`, `deployment sub` and "on the subscription" outside the workflow are in README, main.bicep:4 and security-model AS3/AC3/R5/TB4/T7. Steps 1, 5 and 6 cover all of them.
- CG43 currently says "major version (`@v4`)". Step 8 updates it, so SHA pinning is a declared change to a guideline, not an undeclared departure.
- Classification: M, security-sensitive yes, UI-facing no. This matches 6 files in one area with no new dependency. A single WP is right.

## Checked and fine
- AC1–AC5 each map to steps and tests. E1.1–E3.1 each have a static or manual check.
- Workflow: `env.LOCATION` is used only by the `sub create` command, so removing it is correct (CG14).
- Security model IDs named in the plan (AS3, AC3–AC5, R4, R5, TB4, TB6, T6, T7) exist and are the ones affected.
- The architecture and coding-guidelines files have "Last updated", Decisions and Revisions sections, as steps 7 and 8 assume.
- Rollback leaves Azure resources untouched.
