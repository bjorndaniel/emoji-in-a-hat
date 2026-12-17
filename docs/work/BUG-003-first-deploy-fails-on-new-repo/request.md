# Request: BUG-003 First deploy fails on a new repo

**ID:** BUG-003  **Type:** BUG
**Requested by:** user, 2026-12-17

## What the user asked for
"Yes and push, i want it up in azure" (merge FEAT-003 and get the game running in Azure). The first push to the new private repo `bjorndaniel/emoji-in-a-hat` failed twice in the Deploy workflow. The user chose "Fix via team": make the what-if check tell a template placeholder apart from a real key, and update README step 2 for GitHub's new OIDC subject format; then push again.

## Problem / motivation
1. **OIDC subject.** GitHub sent `repo:bjorndaniel@802037/emoji-in-a-hat@1500448166:ref:refs/heads/main` (owner and repo IDs in the subject), although `actions/oidc/customization/sub` reports `use_default: true`. README step 2 creates the federated credential with `repo:$REPO:ref:refs/heads/main`, so Azure login failed with AADSTS700213. The PM worked around it by updating the `github-main` credential to the presented subject (operational fix; the repo docs are still wrong).
2. **What-if guard.** With login fixed, the `infra` job's "Show what-if" step failed: "The what-if output contains a connection string; it was not printed". A local what-if (PM, masked) showed that the match is the unevaluated template expression `[format('DefaultEndpointsProtocol=https;AccountName={0};AccountKey={1};EndpointSuffix={2}', 'emojihat6asqw7iw5prtg', listKeys('...` for `AZURE_STORAGE_CONNECTION_STRING`, not a real key: the storage account does not exist yet. So infra and the site deploy can never run on a first deploy.

## Acceptance criteria
- [ ] AC1: The what-if guard refuses (fails the step, prints nothing) when the output holds a real storage account key, and lets the output through when `AccountKey=` is only followed by a template placeholder.
  - E1.1: output contains `AccountKey={1};` inside a `format(...)`/`listKeys(...)` expression, no real key → what-if printed, step passes (run 50022198048)
  - E1.2: output contains `AccountKey=` followed by a base64 key (e.g. 88 chars ending `==`) → step fails, nothing printed (docs/security-model.md T6, CHORE-008)
  - E1.3: output contains both a placeholder and a real key → step fails, nothing printed (assumed)
  - E1.4: output with no `AccountKey=` at all → printed, step passes (CHORE-008)
- [ ] AC2: A push to `main` deploys end to end on a repo whose Azure resources do not exist yet, and on later runs.
  - E2.1: first deploy, empty `rg-emoji-in-a-hat` → infra creates the SWA and storage, deploy publishes the game, smoke test passes (user)
  - E2.2: after the storage account exists, a run with infra (`infra/` changed, last run failed, or manual run) → what-if is printed or refused per AC1, never prints a real key; if Azure evaluates `listKeys` in what-if, the step must still refuse rather than print (docs/security-model.md T6)
  - E2.3: push with no `infra/` change after a successful run → infra skipped, deploy runs (CHORE-008)
- [ ] AC3: README's one-time setup creates a federated credential whose subject matches what GitHub actually sends.
  - E3.1: a repo whose OIDC subject includes IDs (`repo:<owner>@<owner_id>/<repo>@<repo_id>:ref:refs/heads/main`) → the README commands produce that subject (run 50022198048)
  - E3.2: a repo with the classic subject (`repo:<owner>/<repo>:ref:refs/heads/main`) → the README still covers it, or says how to tell which one applies (assumed)
  - E3.3: login fails with AADSTS700213 → README says how to read the presented subject and fix the credential (assumed)

## Questions
none open

## Project context
- `docs/security-model.md`: T6 (storage key exposure, AS2), R4 (secrets only in GitHub secrets and SWA app settings); the what-if guard is a T6 mitigation from CHORE-008.
- `README.md`: "Deploy" one-time setup steps 1-4, step 2 builds the federated credential subject from `$REPO`.
- `docs/work/CHORE-008-align-deploy-with-goa-gester/`: added `deploy.yml` with the masked what-if and `AccountKey=` guard (D2 resource-group scope, OIDC).
- `docs/architecture.md`: deploy via GitHub Actions to Azure SWA with Bicep at resource-group scope.

## For bugs: reproduction
- Environment: new private repo `bjorndaniel/emoji-in-a-hat`, subscription with empty `rg-emoji-in-a-hat`, secrets set per README steps 1-3.
- Steps: push `main` (commit ae1ff81). Workflow run 50022198048.
- Actual: attempt 1, `infra` → Azure login AADSTS700213 (subject mismatch). Attempt 2 (credential subject fixed by hand) → "Show what-if": "::error::The what-if output contains a connection string; it was not printed", exit 1; `deploy` skipped.
- Expected: infra deploys, deploy publishes, smoke test passes.

## Constraints and non-goals
- Keep the guard fail-closed for real keys (T6); never print or log a key.
- No change to Bicep resources, scope (resource group) or OIDC model; no stored deploy token.
- Do not modify goa-gester (read-only reference; its guard may have the same issue, out of scope).
- Live Azure runs happen only after merge and push by the user's say-so.
