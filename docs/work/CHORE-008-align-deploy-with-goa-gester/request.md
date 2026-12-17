# Request: CHORE-008 Align deploy with goa-gester

**ID:** CHORE-008  **Type:** CHORE
**Requested by:** user, 2026-12-16

## What the user asked for
"add a github action to publish this to azure static web app, and a bicep to provision the static web app in azure like my other static web apps like "C:\Projects\bjorndaniel\goa-gester""

At intake: this repo already has `.github/workflows/azure-static-web-apps.yml` and `infra/main.bicep`. The user chose to rework both to follow the goa-gester pattern (D1).

## Problem / motivation
Keep the user's static web apps deployed and provisioned the same way.

## Acceptance criteria
- [ ] AC1: The deploy workflow follows goa-gester's `.github/workflows/deploy.yml` structure, adapted to this repo (D1)
  - E1.1: a push to `main` runs the project checks before anything deploys; failing checks → no deploy (goa-gester, D1)
  - E1.2: infra is deployed only when files under `infra/` changed; otherwise infra is skipped and the app still deploys (goa-gester, D1)
  - E1.3: concurrent deploys of the same ref queue rather than cancel (concurrency group, `cancel-in-progress: false`) (goa-gester)
  - E1.4: every job has a timeout and least-privilege `permissions` (goa-gester, docs/security-model.md)
- [ ] AC2: Azure auth stays OIDC with no stored deploy-token secret; the SWA deploy token is fetched at run time (README, CHORE-006)
- [ ] AC3: Bicep follows goa-gester's layout: `infra/main.bicep`, `infra/resources.bicep`, `infra/main.bicepparam`, and a deployer role definition if goa-gester's pattern needs it (goa-gester, D1)
  - E3.1: it still provisions this app's Static Web App, Storage account and scores table (README, current `infra/main.bicep`)
  - E3.2: existing resource names stay the same so deploying it updates the live resources rather than creating new ones (assumed)
  - E3.3: the deployment stays at resource-group scope into the existing rg-emoji-in-a-hat; CI keeps Contributor on that resource group only; no subscription-scope deployer role (D2)
- [ ] AC4: Actions stay pinned to full commit SHAs, as CHORE-006 required (docs/work/CHORE-006-harden-ci)
- [ ] AC5: The README's deploy section describes the new workflow and any setup steps (secrets, role) (assumed)
- [ ] AC6: PR preview environments: follow goa-gester (if it has none, the PR preview and close-PR jobs are removed) (assumed)

- [ ] AC7: Only the game's files are published to the public site (D3)
  - E7.1: after deploy, the site serves index.html and the app's own assets, and the API still deploys from api/ (D3)
  - E7.2: docs/, infra/, .github/, .devagents/ and other repo files are not reachable on the site (D3)
  - E7.3: files the page itself loads are game files and are published too: the app icons, favicon and manifest.json that FEAT-003 App icon and favicon adds (requested 2026-12-16), whichever item merges first (D3, FEAT-003)

## Questions
- Q1: Rework the existing deploy to follow goa-gester? → D1 (yes)
- Q2: Bicep scope? → D2 (resource group), see E3.3
- Q3: Stop publishing docs/? → D3 (yes, in this item), see AC7
- none open

## Project context
- Reference project (read-only, outside this repo): `C:\Projects\bjorndaniel\goa-gester` — `.github/workflows/deploy.yml`, `.github/workflows/checks.yml`, `infra/main.bicep`, `infra/resources.bicep`, `infra/main.bicepparam`, `infra/deployer-role.json`.
- `README.md`: current deploy flow (OIDC login, `az deployment group create` on `infra/main.bicep` into an existing resource group, deploy token fetched at run time).
- `docs/security-model.md`: CI credentials and supply chain rules.
- `docs/architecture.md`: SWA + managed Functions API + Table Storage.
- `docs/work/CHORE-006-harden-ci/`: SHA-pinned actions, least-privilege permissions, OIDC.
- `docs/work/CHORE-007-node-22-runtime/`: API runtime Node 22.

## Constraints and non-goals
- Do not change goa-gester.
- No changes to the game or the API code.
- Must not require a stored SWA deploy-token secret.
