# Plan: CHORE-006 Harden CI credentials and actions

| | |
|---|---|
| **ID** | CHORE-006 |
| **Type** | CHORE |
| **Status** | implemented 2026-12-16 |
| **Size** | M — 6 files, about 150 changed lines, mostly config and docs; one area (CI and deploy), no new dependency |
| **Security-sensitive** | yes — CI/CD credentials, Azure access scope and third-party actions (T7, TB4, TB6) |
| **UI-facing** | no — workflow, Bicep and docs only |
| **Opened** | 2026-12-16 |
| **Plan round** | 1 |

## Summary
The workflow signs in to Azure with OIDC federation (no client secret), deploys `infra/main.bicep` at resource-group scope into `rg-emoji-in-a-hat` (created once by hand), and every action is pinned by commit SHA. The README gets the exact one-time setup commands the user runs before opening the PR, and the security model, architecture (A7, A12) and CG43 are updated.

Choices:
- `main.bicep` becomes resource-group scoped and keeps calling `resources.bicep` as a module. Resource names are unchanged (the storage name comes from the same RG id), so nothing is replaced.
- Actions stay on their current major versions, pinned to the latest release in that major: checkout v4.4.0, login v2.3.1, cli v2.2.0, static-web-apps-deploy v1. Newer majors (v7, v3, v3) are a follow-up. `azcliversion` is pinned to `2.94.1`.
- The README creates a new app registration `emoji-hat-github`. After the first green deploy, the user removes the old `emoji-hat-deployer` (its subscription role, the app and its secret, and `AZURE_CREDENTIALS`).
- CG43 is changed from "major tag" to "full SHA with a version comment" (the request requires this).

WP1 (single package): workflow, Bicep, README, three docs.
Security: the deploy identity drops from subscription to RG Contributor, and the long-lived secret goes away. Remaining: push rights still mean RG Contributor (T8), and the SWA deploy action pulls a mutable `:stable` image.

## Context found
- `.github/workflows/azure-static-web-apps.yml`: two jobs (`build_and_deploy`, `close_pull_request`). Both run `azure/login@v2` with `creds: AZURE_CREDENTIALS`. `azure/cli@v2` with `azcliversion: latest` (three steps). `az deployment sub create` (push only). `env.LOCATION` is used only by that command.
- `infra/main.bicep`: `targetScope = 'subscription'`. It creates the RG and then the module `resources.bicep` (`scope: rg`). `infra/resources.bicep` is already RG scoped, and `storageName` uses `uniqueString(resourceGroup().id)`.
- `README.md` "Deploy to Azure": SP with `--json-auth` at subscription scope, plus the `AZURE_CREDENTIALS` secret.
- Decisions D1 (Contributor on the RG only, the RG is created by hand, RG deployment) and D2 (OIDC, README steps, the user runs them before merging).
- Architecture: A7 (Actions + Bicep deploy), A12 (Bicep, RG-scoped modules), A5 (no automated tests), A6 (no linter).
- Guidelines: CG43 (pinned versions; currently "major version (`@v4`)"), CG63 (README with deploy changes), CG14 (no dead variables: `LOCATION` goes), CG19 (LF, final newline), CG51 (manual checks listed). The Tools table lists `az bicep lint --file infra/main.bicep`, and it passes at the base commit.
- Security model: AS3, AC3, AC4, AC5, R4, R5, TB4, TB6, T6, T7.
- SHAs, checked with `git ls-remote` (annotated tags peeled to the commit):
  - `actions/checkout` v4.4.0 = `11d5960a326750d5838078e36cf38b85af677262`. This is also what `v4` points to.
  - `azure/login` v2.3.1 = `7184910d9eb2b1c5e48f7073824a90609bb9b6d6`. This is also what `v2^{}` points to.
  - `azure/cli` v2.2.0 = `9f7ce6f37c31b777ec6c6b6d1dfe7db79f497956`. This is also what `v2^{}` points to.
  - `Azure/static-web-apps-deploy` v1 branch head = `4d27395796ac319302594769cfe812bd207490b1` (2024-09-11). This is what GitHub's API resolves `v1` to. The `v1` tag is an older commit. Both commits build `FROM mcr.microsoft.com/appsvc/staticappsclient:stable`.
- `azure/cli` v2.2.0 checks `azcliversion` against `mcr.microsoft.com/v2/azure-cli/tags/list`. `2.94.1` is listed there and is the latest Azure CLI release (2026-12-07).
- `azure/login` v2.3.1 `action.yml` has the `client-id`/`tenant-id`/`subscription-id` inputs. Without `creds`, it uses OIDC.

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | OIDC login, RG-scope deploy, SHA pins, setup docs | M | `.github/workflows/azure-static-web-apps.yml`, `infra/main.bicep`, `README.md`, `docs/security-model.md`, `docs/architecture.md`, `docs/coding-guidelines.md` | — |

## Steps
### WP1
1. **Bicep to RG scope.** File: `infra/main.bicep`.
   - Set `targetScope = 'resourceGroup'`.
   - Remove the `resourceGroupName` param and the `rg` resource. The `resources` module loses `scope:` and deploys into the target RG.
   - `output resourceGroupName` becomes `resourceGroup().name`.
   - Keep `location` (default `swedencentral`), `swaLocation`, `namePrefix` and the module name `emojihat-resources`.
   - Update the header comment: RG-scoped; the RG is created by hand (README); deploy with `az deployment group create -g rg-emoji-in-a-hat -f infra/main.bicep`.
   - `resources.bicep` is not changed.
2. **Workflow: OIDC.** File: `.github/workflows/azure-static-web-apps.yml`.
   - Add `id-token: write` to the top-level `permissions` (both jobs sign in). Keep `contents: read` and `pull-requests: write`.
   - In both `Azure login` steps, replace `creds:` with `client-id: ${{ secrets.AZURE_CLIENT_ID }}`, `tenant-id: ${{ secrets.AZURE_TENANT_ID }}` and `subscription-id: ${{ secrets.AZURE_SUBSCRIPTION_ID }}`.
3. **Workflow: RG deploy.** Same file.
   - In "Provision infrastructure", run `az deployment group create --resource-group "$RESOURCE_GROUP" --template-file infra/main.bicep`.
   - Update the step comment: storage + SWA in the existing RG.
   - Remove `env.LOCATION`, which is now unused.
4. **Workflow: pins.** Same file.
   - Each `uses:` becomes `owner/repo@<sha> # <version>`, with the SHAs under Context found. The SWA comment reads `# v1 (branch head 2024-09-11)`.
   - All three `azcliversion: latest` become `azcliversion: 2.94.1`.
5. **README.** File: `README.md`. Rewrite "Deploy to Azure" as bash blocks, keeping the existing style. Run before opening the PR (D2):
   - Variables: `SUBSCRIPTION_ID`, `REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)`, `RG=rg-emoji-in-a-hat`.
   - `az account set --subscription "$SUBSCRIPTION_ID"`.
   - Register the `Microsoft.Web` and `Microsoft.Storage` providers. The RG identity cannot do this itself; registering is a no-op if they are already registered.
   - `az group create --name "$RG" --location swedencentral`.
   - `APP_ID=$(az ad app create --display-name emoji-hat-github --query appId -o tsv)`, then `az ad sp create --id "$APP_ID"`.
   - `az role assignment create --assignee "$APP_ID" --role Contributor --scope "/subscriptions/$SUBSCRIPTION_ID/resourceGroups/$RG"`.
   - Two `az ad app federated-credential create --id "$APP_ID" --parameters '<json>'`, both with issuer `https://token.actions.githubusercontent.com` and audience `api://AzureADTokenExchange`:
     - `github-main`: subject `repo:$REPO:ref:refs/heads/main`
     - `github-pull-request`: subject `repo:$REPO:pull_request`
   - `gh secret set` for `AZURE_CLIENT_ID`, `AZURE_TENANT_ID` (from `az account show --query tenantId -o tsv`) and `AZURE_SUBSCRIPTION_ID`.
   - A short "Moving from the old secret" part, done after the first green deploy on `main`:
     - `OLD_ID=$(az ad sp list --display-name emoji-hat-deployer --query "[0].appId" -o tsv)`
     - `az role assignment delete --assignee "$OLD_ID" --scope "/subscriptions/$SUBSCRIPTION_ID"`
     - `az ad app delete --id "$OLD_ID"`
     - `gh secret delete AZURE_CREDENTIALS`
   - Update the "Push to `main`" bullets: logs in with OIDC; `az deployment group create` into the existing RG; the rest as today.
   - Add a note: fork PRs get no token and do not deploy.
   - Remove every mention of `AZURE_CREDENTIALS` and `--json-auth` except in the migration part.
6. **Security model.** File: `docs/security-model.md`.
   - **Last updated**: 2026-12-16, by CHORE-006.
   - AS3: the OIDC-federated app registration `emoji-hat-github`, Contributor on `rg-emoji-in-a-hat`, no secret. Impact: everything in the RG, including the storage key and the deploy token.
   - AC3: authenticated by a GitHub OIDC token, accepted only for the subjects `main` and `pull_request`. `GITHUB_TOKEN` adds `id-token: write`. May not: anything outside the RG.
   - AC4: its effective power is RG Contributor.
   - AC5: no ID token and no secrets.
   - R4: the GitHub secrets now hold only identifiers; there is no long-lived Azure credential.
   - R5: write access equals Contributor on the RG.
   - TB4: what crosses is a short-lived token.
   - TB6: SHA-pinned actions with versions, az CLI `2.94.1`. Residual risk: the `staticappsclient:stable` image is not pinned.
   - T6: "Contributor on the RG".
   - T7: rewrite impact, mitigation and gaps (push rights and same-repo PRs still get RG Contributor, see T8 / open question 3; the mutable SWA image). Status stays `partly`.
   - Add a Revisions line.
7. **Architecture.** File: `docs/architecture.md`.
   - A7: OIDC federated login, Bicep deployed at RG scope into the hand-made `rg-emoji-in-a-hat`, actions pinned by SHA.
   - A12: `main.bicep` is RG scoped too.
   - Update the "Last updated" line and add a Decisions line: `2026-12-16 A7, A12: OIDC login and RG-scope deploy. Decided by the user, CHORE-006 (D1, D2).`
8. **Coding guidelines.** File: `docs/coding-guidelines.md`.
   - CG43: actions are pinned to a full 40-character commit SHA with the version in a trailing comment (`@<sha> # v4.4.0`); `azcliversion` is a fixed version; Bicep API versions stay pinned; no new `latest`. Source: add `user (CHORE-006)`.
   - Update the "Last updated" line and add a Revisions line.

## Tests
A5: there is no test framework. Static checks run in the worktree. The rest are manual checks the user runs after the README setup; the implementation notes list them (CG51).

| AC | Test | Type | WP |
|----|------|------|----|
| AC1, E1.1 | Grep the workflow. `AZURE_CREDENTIALS` and `creds:`: 0 hits. `secrets.AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`: 2 hits each. `id-token: write`: 1 hit. The workflow parses as YAML (`python -c "import yaml; yaml.safe_load(open(...))"`) | static | WP1 |
| AC1, E1.1 | Push to `main` after setup. The `Azure login` step succeeds with OIDC (the log shows federated token login), and the run is green | manual (user) | WP1 |
| AC1, E1.2 | Open the same-repo PR for this item. Login succeeds, the preview is deployed, and closing the PR runs `close_pull_request` green | manual (user) | WP1 |
| AC1, E1.3 | A fork PR gets no token (GitHub behaviour, unchanged; AC5). If one is opened: `Azure login` fails and nothing is deployed | manual (user, if it occurs) | WP1 |
| AC2 | `az bicep lint --file infra/main.bicep` gives no warnings. `az bicep build --file infra/main.bicep --stdout` has a `$schema` ending in `deploymentTemplate.json#` (not `subscriptionDeploymentTemplate`) and no `Microsoft.Resources/resourceGroups` resource. The workflow contains `az deployment group create --resource-group "$RESOURCE_GROUP"` and no `deployment sub` | static | WP1 |
| AC2, E2.1 | Push to `main` with the RG present. "Provision infrastructure" succeeds. `az resource list -g rg-emoji-in-a-hat -o table` shows the same storage account and `emojihat-swa`, nothing new or replaced. The site loads and the leaderboard works | manual (user) | WP1 |
| AC2, E2.2 | `az role assignment list --assignee "$APP_ID" --all -o table` shows exactly one assignment: Contributor at `/subscriptions/<id>/resourceGroups/rg-emoji-in-a-hat` | manual (user) | WP1 |
| AC3, E3.1 | Every `uses:` line matches `@[0-9a-f]{40} # v[0-9]` (4 distinct actions, 8 lines). For each, `git ls-remote` shows the SHA for the commented version, e.g. `actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4.4.0`. `latest`: 0 hits. `azcliversion: 2.94.1`: 3 hits | static | WP1 |
| AC4 | README review: the setup has the RG, the app/SP, the RG role assignment, 2 federated credentials (main, pull_request) and 3 secrets; `AZURE_CREDENTIALS` and `--json-auth` appear only in the migration part | review | WP1 |
| AC5 | Doc review: the security model (AS3, AC3, AC4, AC5, R4, R5, TB4, TB6, T6, T7) and A7, A12 and CG43 match the new workflow; no section still says "Contributor on the subscription" for the deploy identity | review | WP1 |

## Security considerations
- **Boundaries:**
  - TB4: the credential becomes a short-lived OIDC token, issued only for the subjects `main` and `pull_request`, and the scope drops to the RG.
  - TB6: actions are pinned by SHA, and the az CLI image tag is fixed.
- **Actors:**
  - AC3 and AC4 lose all rights outside the RG.
  - AC5 is unchanged: fork PRs get no `id-token` and no secrets.
  - AC6 runs the setup.
- **Threats:**
  - T7 is reduced (no stealable secret, RG blast radius) but stays `partly`.
  - T6 is unchanged: an RG Contributor can still read the storage key.
  - T8 is out of scope.
- **Secrets:**
  - The three new secrets are identifiers, not credentials; they stay in secrets to keep them out of logs.
  - The old client secret is revoked by deleting the old app (README migration).
- **Inputs:** no new inputs. The workflow uses no untrusted event fields in scripts.
- **New dependencies:** none. The pinned versions are those already in use, at their latest patch release.
- **Exposure:** the `pull_request` federated credential lets any same-repo branch get an RG token. This is as today, and is documented in R5 and T7.
- **Document:** updated in step 6.

## UX considerations
None: not UI-facing.

## Risks and rollback
- **Order.** The PR's own run uses the new workflow, so the setup (README) must be done before the PR is opened. If it is not, the preview fails at login. The old secret is removed only after the first green deploy on `main`.
- **Custom OIDC subject claims.** If the repo or org has customised the OIDC subject template, the subjects will not match. The README tells the user to check that `gh api repos/$REPO/actions/oidc/customization/sub` returns `use_default: true`.
- **Unregistered providers.** A fresh subscription has unregistered resource providers, and the RG identity cannot register them; the README registers them up front.
- **Node 20 actions.** The pinned majors (checkout v4, login v2, cli v2) run on Node 20. If GitHub's retirement of Node 20 for actions breaks them, moving to the newer majors is a follow-up.
- **Stale pins.** SHAs do not update themselves. Dependabot for `github-actions` is a follow-up.
- **Rollback.** Revert the commit and recreate `AZURE_CREDENTIALS` with a subscription-scope SP (old README). Before the migration part is run, the old secret still exists, so the revert alone is enough. Azure resources are untouched: the deployment is incremental and the names are unchanged.

## Out of scope
- Branch protection on `main` (T8), managed identity / SAS for storage (T6), raising the action majors, Dependabot, and pinning the `staticappsclient` image (the action does not allow it).

## Revisions
- Round 1: first draft.
