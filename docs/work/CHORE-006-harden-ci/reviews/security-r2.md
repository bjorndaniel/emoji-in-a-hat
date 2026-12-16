VERDICT: CHANGES_REQUESTED

# Security review: CHORE-006 Harden CI credentials and actions, round 2

**Reviewed:** the whole diff against base_commit 35f7dde, plus the untracked item folder. This is my first security review of this item, so I reviewed the full change.
**Reviewer:** Snake (Security Reviewer)

## Threat model
- Boundaries crossed: TB4 (repository to Actions to the Azure control plane): the credential becomes a GitHub OIDC token, the identity's scope drops from the subscription to `rg-emoji-in-a-hat`, and federated subjects are `main` and `pull_request`. TB6 (third-party code in CI): actions are now pinned by SHA and `azcliversion` is fixed.
- Actors: AC3 and AC4 lose all rights outside the RG. AC5 (fork PRs) still gets no secrets and no ID token. AC6 runs the README setup and migration commands by hand.
- Threats: T7 is reduced but stays `partly`. T6 and T8 are unchanged. The README migration block is a new destructive operation that AC6 runs against subscription-scope RBAC.
- The security model is updated for AS3, AC3-AC5, R4, R5, TB4, TB6, T6 and T7, so no finding for an un-updated model.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | major | README.md:126-128 | [medium] The migration block can delete every role assignment on the subscription. If `az ad sp list --display-name emoji-hat-deployer` finds nothing, `OLD_ID` is empty. Then `az role assignment delete --assignee "" --scope "/subscriptions/$SUBSCRIPTION_ID"` applies no assignee filter. In az 2.94.1 (`role/custom.py:625-671`, `_search_role_assignments:680-714`) an empty `--assignee` counts as not given. The `any(...)` guard passes because `--scope` is set, and the command then deletes **every** role assignment made directly at the subscription. That includes the owner's own Owner assignment and those of other principals. `OLD_ID` is empty in plausible cases: the block is run a second time after `az ad app delete` already succeeded (for example because `gh secret delete` failed the first time), or the old principal has another name. Impact: AC6 is locked out of the subscription, other principals lose access, and recovery needs Entra Global Admin elevation. | Guard the block, for example `if [ -z "$OLD_ID" ]; then echo "emoji-hat-deployer not found"; else ...; fi`. Also narrow the delete with `--role Contributor`, and prefer `--assignee-object-id` taken from `[0].id`. Then an empty or wrong value can never widen into "all assignments at scope". |
| S2 | minor | .github/workflows/azure-static-web-apps.yml:13, :61, :96 | [low] `id-token: write` applies to whole jobs, so the `Azure/static-web-apps-deploy` step can now mint an OIDC token and act as RG Contributor. That step's container is built from the mutable `staticappsclient:stable` image. Before this change, that container could not reach the Azure credential (`creds` went only to `azure/login`). The risk needs a compromised Microsoft image, and T7 already documents it, so it is low. GitHub OIDC cannot narrow this per step. | No code change required. Justify it in the implementation notes. Optionally add to T7 that the deploy container itself can mint the token. |
| S3 | minor | docs/security-model.md:12, :56 | [low] AS3 and T7 describe the end state: "no long-lived secret". The risk only goes down once the README migration has been run. Until then, `AZURE_CREDENTIALS` (subscription Contributor plus a client secret) stays in GitHub secrets, and any same-repo branch can read it by editing the workflow. T7's mitigation text also still lists `GITHUB_TOKEN` as only `contents: read` and `pull-requests: write`; AC3 correctly adds `id-token: write`. | In T7, note that the old principal and secret remain until the migration is done, and add `id-token: write` to the `GITHUB_TOKEN` scopes listed there. |

## Checked and fine
- SHA pins, checked with `git ls-remote`:
  - checkout `11d5960a...` = tag v4.4.0
  - login `7184910d...` = v2.3.1 (peeled)
  - cli `9f7ce6f3...` = v2.2.0 (peeled)
  - static-web-apps-deploy `4d273957...` = head of the upstream `v1` branch
  - All four are commits in the upstream repositories, not fork commits.
- Triggers: only `push` and `pull_request`; no `pull_request_target` and no `workflow_run`. Fork PRs get no `id-token` and no secrets. No event-controlled fields (title, branch name) are interpolated into `run`/`inlineScript`, so there is no script injection.
- Permissions: `contents: read`, `pull-requests: write`, `id-token: write`. Both jobs need the ID token, and nothing broader is granted.
- Federated credentials: the issuer and the `api://AzureADTokenExchange` audience are correct. The subjects are exact, with no wildcards. The README checks `use_default` before creating them. The `pull_request` subject gives same-repo branches RG Contributor, as before; this is documented in R5 and T7 (T8 is out of scope).
- Role assignment: Contributor at RG scope via `--assignee-object-id`, so the identity cannot assign roles or reach anything outside the RG. Registering resource providers is correctly left to AC6.
- Bicep: RG scope; module and resource names are unchanged, so nothing is replaced; no secrets in outputs.
- Secrets: the three new GitHub secrets hold only identifiers. No credentials appear in the diff, README examples or the item folder (`docs/work/CHORE-006-harden-ci/`). The deploy token is still masked before `$GITHUB_OUTPUT`.
- No dependency, manifest or lockfile changes. No AI-agent instruction text found in the changed files.

## Notes for the PM
- S1 is in the README commands the user runs by hand (D2). If the user has already run the migration block, they should check their subscription-scope role assignments now. If not, they should wait for the fix before running it.
- Manual checks E1.2, E1.3, E2.1 and E2.2 are still for the user (plan, Tests).

Files: C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-006-harden-ci\README.md, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-006-harden-ci\.github\workflows\azure-static-web-apps.yml, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-006-harden-ci\docs\security-model.md
