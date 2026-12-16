# Request: CHORE-006 Harden CI credentials and actions

**ID:** CHORE-006  **Type:** CHORE
**Requested by:** user, 2026-12-16

## What the user asked for
Follow-up from CHORE-002 (T7): narrow the deploy identity, move to OIDC federated login, pin actions by SHA. User: "yes" to starting it; D1, D2.

## Problem / motivation
See the security model and coding guidelines entries under Project context.

## Acceptance criteria
- [ ] AC1: the workflow signs in to Azure with OIDC federated login (azure/login with client-id, tenant-id, subscription-id; `id-token: write`); no client secret is stored (D2, T7)
  - E1.1: push to main → login uses AZURE_CLIENT_ID, AZURE_TENANT_ID, AZURE_SUBSCRIPTION_ID secrets; AZURE_CREDENTIALS is no longer referenced (D2)
  - E1.2: same-repo pull request → can sign in (needs a federated credential for pull_request) and deploys a preview as today (assumed)
  - E1.3: pull request from a fork → no token, no deploy, as today (docs/security-model.md AC5)
- [ ] AC2: the deploy identity is Contributor on the resource group rg-emoji-in-a-hat only; the user creates the RG once by hand; the workflow deploys at resource-group scope (`az deployment group create`), no longer subscription scope (D1)
  - E2.1: push to main with the RG present → infra deployed into rg-emoji-in-a-hat, then the app (D1)
  - E2.2: the identity tries anything outside the RG → denied by Azure (D1)
- [ ] AC3: every action is pinned to a full commit SHA with its version in a comment, and azcliversion is a fixed version, not latest (T7, CG43)
  - E3.1: `uses: actions/checkout@<40-char sha> # v4.x.y` (assumed)
- [ ] AC4: README has the one-time setup the user runs: create the RG, create the app registration/service principal with Contributor on the RG, federated credentials (main branch, pull_request), the three GitHub secrets; and the old AZURE_CREDENTIALS step is removed (CG63, D2)
- [ ] AC5: docs/security-model.md is updated for the changed actors and threats (AC3, T7) and docs/architecture.md if the deploy scope changes A7/A12 (WORKFLOW.md: a change that alters the model updates it)

## Questions
none open

## Project context
- `docs/architecture.md`: A1 (Node 22 target, code pins node:18), A5 (no automated tests), A6 (no linter), A7 (GitHub Actions + Bicep deploy), A12 (Bicep IaC).
- `docs/coding-guidelines.md`: CG18 (no literal control characters), CG19 (.editorconfig, text=auto eol=lf), CG38 (pinned runtime), CG40 (lockfile committed), CG43 (pinned versions, no new latest), CG51 (manual checks listed), CG63 (README updated with run/deploy changes).
- `docs/security-model.md`: T7 (CI secret, subscription Contributor), T8 (scores.js shown as binary), T10 (no lockfile), T11 (node:18 end of life), TB4, TB6.
- `README.md`: run and deploy steps (service principal with --json-auth, AZURE_CREDENTIALS secret).

## Constraints and non-goals
Not in scope: branch protection on main (a GitHub setting the user changes, T8). The user runs the Azure and GitHub setup commands themselves; no agent touches Azure or GitHub.
