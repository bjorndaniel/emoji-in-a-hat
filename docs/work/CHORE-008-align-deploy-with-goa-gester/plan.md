# Plan: CHORE-008 Align deploy with goa-gester

| | |
|---|---|
| **ID** | CHORE-008 |
| **Type** | CHORE |
| **Status** | implemented 2026-12-17 |
| **Size** | M — two workflows, three Bicep files, a site-staging script, README and three project docs; no new dependency, no app code |
| **Security-sensitive** | yes — CI/CD, Azure credentials, the deploy token and GitHub permissions |
| **UI-facing** | no — CI and infrastructure only |
| **Opened** | 2026-12-16 |
| **Plan round** | 3 |

## Summary
Replace `azure-static-web-apps.yml` with goa-gester's two workflows: `checks.yml` (PRs, and called by deploy) and `deploy.yml` (push to `main` and manual run: `checks` → `changes` → `infra` → `deploy`). Infra deploys only when `infra/` changed since the last successful run, or after a failed run. Add `infra/main.bicepparam`. PR previews and the close-PR job go (goa-gester has none); the SWA gets `stagingEnvironmentPolicy: 'Disabled'`.
Choices: sign-in stays OIDC and the deploy token is fetched at run time (AC2; goa-gester stores it). goa-gester's SHA pins where both use the same action; `az` stays in the pinned `azure/cli` image (CG43). A smoke test checks `/` and `/api/scores`. No release job or data guards (no CHANGELOG, no learner data). The Bicep module keeps its fixed name, since both deployments live in the same resource group.
Scope (D2): resource-group scope into `rg-emoji-in-a-hat`, CI stays Contributor there, no deployer role.
Publishing (D3): a new script `.github/scripts/stage-site.sh` holds the allowlist (`index.html`, `staticwebapp.config.json`) and stages it into `_site/`, uploaded with `skip_app_build: true`; the API still deploys from `api/`. The script fails if a file the page loads (local `src`/`href` in `index.html`, `manifest.json` icons, a root `favicon.ico`) is not allowlisted, and it runs in `checks.yml`, so PRs and deploys catch a forgotten icon (E7.3). If FEAT-003 is on `main` first, its icon files join the allowlist in this item. The smoke test checks that repo files are not served.
Security: PRs lose Azure access and `pull-requests: write`; permissions move to job level; the README removes the `pull_request` federated credential. Security model, architecture and coding guidelines are updated. One package, WP1.

## Context found
- Reference (read-only): goa-gester `.github/workflows/deploy.yml`, `checks.yml`, `infra/*`. Its `deployer-role.json` exists only for its subscription scope.
- Current: `azure-static-web-apps.yml` (OIDC, token via `az staticwebapp secrets list` + `::add-mask::`, PR previews); `infra/main.bicep` (RG scope, module `emojihat-resources`, line 30); `infra/resources.bicep` (storage `take(toLower('${namePrefix}${uniqueString(resourceGroup().id)}'), 24)`, tables `scores`, `ratelimit`, SWA `${namePrefix}-swa`, appsettings).
- `docs/architecture.md`: A5 (no test framework), A6, A7, A12 (RG-scope deploy, CHORE-006).
- `docs/security-model.md`: AS3, AS4, AS7, AC3-AC5, R4, R5, TB4-TB6, T7-T9, open question 2.
- `docs/coding-guidelines.md`: CG1, CG19 (`.editorconfig`), CG43, CG61, CG63.
- `azure/cli` v2.2.0 (`src/utils.ts`) mounts the workspace and `RUNNER_TEMP` at the same paths but omits the `RUNNER_TEMP` variable, so a file path in `inlineScript` comes from a step `env:` (`OUT: ${{ runner.temp }}/x`).
- Pins (`git ls-remote`): checkout v7.0.1 `3d3c42e5aac5ba805825da76410c181273ba90b1`, setup-node v7.1.0 `949feb2413d6458794dcd2491c4babbbce0c15c1`, azure/login v3.1.0 `a641126d1b8aa4d1fa005f4f92df94a3a4c4c906`, azure/cli v2.2.0 `9f7ce6f37c31b777ec6c6b6d1dfe7db79f497956`, `Azure/static-web-apps-deploy` `4d27395796ac319302594769cfe812bd207490b1`.
- D3: `app_location: "/"` uploads the whole repo today. At base `f7aaf1a`, `index.html` has no `src`/`href` attributes (inline CSS/JS) and there is no `manifest.json` or `favicon.ico`, so the site is `index.html` plus `staticwebapp.config.json` (read from `app_location`). `navigationFallback` serves `/index.html` with 200 for unknown non-API paths, so "not reachable" means 404 or the `/` body. `skip_app_build` is accepted at the pinned SHA (goa-gester `deploy.yml:195-203`). Docker actions see only the workspace, so `_site/` lives there.
- Base is clean: `az bicep lint` gives no findings; `node --check` passes on the API.

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | Workflows, Bicep, README, project docs | M | `.github/workflows/azure-static-web-apps.yml` (deleted), `.github/workflows/deploy.yml`, `.github/workflows/checks.yml`, `.github/scripts/stage-site.sh`, `infra/main.bicep`, `infra/resources.bicep`, `infra/main.bicepparam`, `README.md`, `docs/security-model.md`, `docs/architecture.md`, `docs/coding-guidelines.md` | — |

## Steps
### WP1
1. **Checks workflow**: new `.github/workflows/checks.yml`, modelled on goa-gester `checks.yml` (triggers, top-level `contents: read`, concurrency block). One job `checks`, `timeout-minutes: 10`:
   - checkout (`persist-credentials: false`); setup-node `node-version: "22"` (A1), `package-manager-cache: false`.
   - `npm ci --ignore-scripts --no-audit --no-fund` in `api/` (CG40); `node --check` on every `api/src/functions/*.js`.
   - "Site files": `bash .github/scripts/stage-site.sh "$RUNNER_TEMP/_site"` (step 2a), so a PR that adds an unlisted page file fails before merge.
   - `azure/cli` (`azcliversion: 2.94.1`, no login): `az bicep build` of `main.bicep`, `az bicep build-params` of `main.bicepparam`, and `az bicep lint --diagnostics-format sarif` to a file at `${{ runner.temp }}/bicep-lint.sarif`, passed via step `env:`. A bash step fails if the SARIF has any result (goa-gester's jq check).
2. **Deploy workflow**: new `.github/workflows/deploy.yml`; delete `azure-static-web-apps.yml`. Follow goa-gester `deploy.yml` with these adaptations:
   - Top: `push` to `main` and `workflow_dispatch`; `permissions: contents: read`; `concurrency: deploy-${{ github.ref }}`, `cancel-in-progress: false`; `env` `RESOURCE_GROUP`/`SWA_NAME` as today.
   - `checks`: `uses: ./.github/workflows/checks.yml`. `changes`: goa-gester's job verbatim (`contents: read`, `actions: read`, timeout 5).
   - `infra`: `needs: [checks, changes]`, `if` on `main`, `contents: read` + `id-token: write`, timeout 30; every step gated on `needs.changes.outputs.infra == 'true'`. Steps: checkout, sign-in secrets check, azure/login (client/tenant/subscription IDs), what-if, deploy. What-if: `az deployment group what-if -g "$RESOURCE_GROUP" -f infra/main.bicep -p infra/main.bicepparam` into an `env:`-passed file under `runner.temp`, then a bash step applies goa-gester's subscription-ID mask and `AccountKey=` guard before printing anything. Deploy: `az deployment group create ... --name "infra-$GITHUB_SHA" --output none`. No provider-registration step (RG Contributor cannot; README step 1 does it once).
   - `deploy`: `needs: [checks, infra]`, `if` on `main`, `contents: read` + `id-token: write`, timeout 20. Steps: checkout, sign-in check, azure/login, today's "Get SWA deployment token" step (`::add-mask::` before `GITHUB_OUTPUT`).
   - "Stage site files" (D3): `bash .github/scripts/stage-site.sh _site` (step 2a).
   - Upload (`id: deploy`): `action: upload`, `app_location: "_site"`, `output_location: ""`, `skip_app_build: true`, `api_location: "api"`, no `repo_token`.
   - Smoke test on `steps.deploy.outputs.static_web_app_url` (normalised as goa-gester). One retry loop, up to about 60 s (goa-gester's "stale edge" retry): each pass requires 200 from `/` and `GET /api/scores`, and for `/README.md`, `/AGENTS.md`, `/docs/security-model.md`, `/infra/main.bicep`, `/.github/workflows/deploy.yml` and `/.devagents/config.json` a 404 or a body identical to `/`. The step passes on the first pass where all hold, otherwise fails naming the failing paths. No `release` job.
2a. **Site staging script** (D3, E7.3): new `.github/scripts/stage-site.sh <out-dir>`, `set -euo pipefail`, header comment on why it exists.
   - `SITE_FILES` array, commented: `index.html staticwebapp.config.json`. If FEAT-003 (icons, favicon, `manifest.json`) is on `main` when this item is implemented or rebased before merge, add its files here in this item.
   - Fail, naming the file, if an allowlisted file is missing, or contains `..` or starts with `/`.
   - Collect referenced files: every `src="…"`/`href="…"` value in `index.html`; every `icons[].src` in `manifest.json` (`jq`) if that file exists; `favicon.ico` if it exists at the root. Skip values starting with `http:`, `https:`, `//`, `data:`, `mailto:` or `#`; strip `?…`/`#…`, a leading `./` or `/`. Fail, naming each, if a referenced file is not in `SITE_FILES`.
   - Recreate `<out-dir>` and copy `SITE_FILES` into it with their relative paths (`cp --parents`).
3. **Bicep**: `infra/main.bicep`: the header comment shows the deploy command with `-p infra/main.bicepparam`. The module name stays `'emojihat-resources'`: parent and module deployments share `rg-emoji-in-a-hat` (D2), so goa-gester's `deployment().name` would collide with the running `infra-<sha>` deployment. Keep scope, params, defaults and outputs.
   - `infra/resources.bicep`: add `stagingEnvironmentPolicy: 'Disabled'` to the SWA properties, with a one-line why. Nothing else changes (E3.2).
   - New `infra/main.bicepparam`: `using './main.bicep'`, `namePrefix = 'emojihat'`, `location = 'swedencentral'`, `swaLocation = 'westeurope'`.
4. **README**: layout block (both workflows, three infra files). Deploy section: the jobs, infra only on change, checks gate, manual run `gh workflow run deploy.yml --ref main`, no PR previews; step 2 creates only the `github-main` federated credential; RG scope and Contributor unchanged (D2). "What is published": the allowlist in `.github/scripts/stage-site.sh`; a new static file must join it, and `checks.yml` fails if a file the page loads is missing from it (D3, E7.3). New "Moving from the CHORE-006 setup" block: delete the `github-pull-request` credential, and before the first run delete leftover previews (`az staticwebapp environment list`). Keep the `AZURE_CREDENTIALS` block.
5. **Security model**: Scope paragraph (PRs run checks only, no previews). AS7: only `main` runs with AS3/AS4 once the `pull_request` credential is deleted. AC3: job-level permissions, OIDC subject `main` only, no PR deploys or comments. AC4: same-repo PRs get no Azure access; AC5: fork PRs run checks. TB4: main only. TB5: data is the allowlisted files and `api/`. TB6: action list and versions. T7: residual `id-token` only on `infra`/`deploy`. T8: checks gate stops broken infra/API syntax, not unreviewed changes; stays open. T9: mitigated (no previews, staging disabled); remove open question 2. Add T15 "Repository files published on the public site" (TB5, Low-Medium, mitigated by allowlist staging and smoke-test probes). Revisions line.
6. **Architecture**: A7 (two workflows, checks gate, infra on change, no previews, `main.bicepparam`, `_site/` staged by `.github/scripts/stage-site.sh` with its reference guard, `skip_app_build`) and A12 (`main.bicepparam`, still RG scope); Decisions lines for CHORE-008 D1-D3. **Coding guidelines**: Tools table Bicep row adds `az bicep build-params --file infra/main.bicepparam`, GitHub Actions row names the `checks.yml` gate, CG43 source becomes `.github/workflows/*.yml`. Revisions line.

## Tests
No test framework (A5), so the Tester runs the static and script checks below in the worktree and records them in the test report.
| AC | Test | Type | WP |
|----|------|------|----|
| AC1, E1.1 | Parse both workflows with Python `yaml`: deploy `on` is only `push` main and `workflow_dispatch`; `checks.uses` is `./.github/workflows/checks.yml`; `infra.needs` ⊇ {checks, changes}; `deploy.needs` ⊇ {checks, infra}; `checks.yml` has `workflow_call` and `pull_request` | static | WP1 |
| E1.2 | Extract the `detect` script and run it in a temp git repo with a stub `gh` and stub `GITHUB_OUTPUT`/`GITHUB_STEP_SUMMARY`. `workflow_dispatch` → `infra=true`. No completed run → true. Conclusion `failure` → true. `success` with a base SHA and only `index.html` changed since → **false**. `success` with `infra/main.bicepparam` changed → true. Base SHA not in history → true. Also check that `deploy` has no `if` on `needs.changes.outputs.infra`, so infra=false still deploys | script | WP1 |
| E1.3 | `concurrency.group == "deploy-${{ github.ref }}"` and `cancel-in-progress` is `false` | static | WP1 |
| E1.4 | Every job in both files has `timeout-minutes`, except jobs with `uses:` (GitHub forbids it there; `checks.yml`'s own job carries it). Top-level permissions are `{contents: read}`. `id-token: write` appears only on `infra` and `deploy`, `actions: read` only on `changes`, and `pull-requests` nowhere | static | WP1 |
| AC2 | grep: no `AZURE_STATIC_WEB_APPS_API_TOKEN` or `AZURE_CREDENTIALS` secret in workflows. The token comes from `az staticwebapp secrets list`, and `::add-mask::` precedes the `GITHUB_OUTPUT` write. azure/login uses only client, tenant and subscription IDs | static | WP1 |
| AC3, E3.1, E3.2 | `az bicep build` at base (`git show f7aaf1a:infra/...`) and in the worktree. The jq-compared resource types and `name` expressions are identical: storage `take(toLower(...uniqueString(resourceGroup().id)))`, tables `scores` and `ratelimit`, SWA `format('{0}-swa', parameters('namePrefix'))`, appsettings. The only property diff is `stagingEnvironmentPolicy`. `az bicep build-params` resolves `namePrefix` to `emojihat`. The compiled module deployment name is the literal `emojihat-resources`, not `[deployment().name]`, so it never equals the `infra-<sha>` name `deploy.yml` passes. `az bicep lint` gives no findings | static | WP1 |
| AC4 | Every `uses:` matches `@[0-9a-f]{40} # v` and equals a pin listed in Context found (the local reusable-workflow ref excepted) | static | WP1 |
| AC5 | README names `deploy.yml`, `checks.yml`, the manual run and the migration block. `grep -r azure-static-web-apps.yml` outside `docs/work/` finds nothing | static | WP1 |
| E3.3 | `infra/main.bicep` keeps `targetScope = 'resourceGroup'`; `deploy.yml` runs `az deployment group` (what-if and create) with `-g "$RESOURCE_GROUP"` and never `az deployment sub`; no `deployer-role.json` or `roleDefinitions` anywhere in `infra/` or the workflows; README still assigns `Contributor` with a `resourceGroups/$RG` scope | static | WP1 |
| AC7, E7.1 | Run `stage-site.sh` in a temp copy of the worktree: `_site/` holds exactly `index.html` and `staticwebapp.config.json`, byte-identical to the sources. With `index.html` removed from the copy, the step exits non-zero. YAML: both workflows call the script (checks with `$RUNNER_TEMP/_site`, deploy with `_site`); upload has `app_location: _site`, `skip_app_build: true`, `api_location: api`; the smoke test still requires 200 from `/api/scores` | script | WP1 |
| E7.2 | From the same run: `_site/` contains no `docs/`, `infra/`, `.github/`, `.devagents/`, `api/`, `README.md` or `AGENTS.md`. Run the smoke-test probe loop against a local `python -m http.server` serving `_site/` (stub fallback: 404): the probes pass; with `README.md` copied into `_site/`, the probe fails naming `/README.md` after its retries (the retry budget may be read from an env var so the test runs short) | script | WP1 |
| E7.3 | In a temp copy of the worktree add `favicon.ico`, `icon-192.png`, a `manifest.json` with `icons: [{src: "icon-192.png"}]`, and `<link rel="icon" href="/favicon.ico">`, `<link rel="manifest" href="manifest.json">` in `index.html`. With all three allowlisted: exit 0 and `_site/` holds them byte-identical. With `icon-192.png` left off: non-zero, output names `icon-192.png`. With `favicon.ico` left off (still on disk, `<link>` removed): non-zero, names `favicon.ico`. An added `https://…` href and a `data:` src are ignored | script | WP1 |
| AC6 | No `pull_request` trigger and no `action: close` in `deploy.yml`; `stagingEnvironmentPolicy: 'Disabled'` in `resources.bicep` | static | WP1 |

The live run on `main` happens after merge and is the user's to watch (Risks); its smoke test checks E7.1 and E7.2 against the real site.

## Security considerations
- TB4/AS7: PR runs get no secrets, `id-token` or `pull-requests: write`. Until the `pull_request` federated credential is deleted, a same-repo branch could edit `checks.yml` to sign in, so the README marks the deletion as required.
- Azure access is unchanged (D2): Contributor on `rg-emoji-in-a-hat` only, OIDC, no client secret (R4). AS4 is fetched at run time and masked (AC2). What-if output is masked and refused if it contains `AccountKey=` (AS2, T6).
- TB6: goa-gester's newer SHA pins, plus `actions/setup-node` v7.1.0 (new, checks job only, no credentials; needed for Node 22 `npm ci`). No npm dependency. Residual: `staticappsclient:stable` and the Bicep CLI download stay unpinned.
- TB5 narrows (D3, new T15); T9 is closed. Details in step 5.

## UX considerations
None: not UI-facing.

## Risks and rollback
- The first run deploys infra (no earlier run); the what-if should show only `stagingEnvironmentPolicy`.
- Leftover previews may conflict with `Disabled`; the README migration deletes them first.
- `azure/login` v2 → v3: goa-gester runs v3.1.0 with the same inputs.
- Cold API or stale edge: the 60 s retry covers both; a failure marks the run red but does not undo the upload.
- A static file added later but not allowlisted: the `checks.yml` guard fails if the page references it; an unreferenced file would 404, and A7 and the README say to add it.
- Rollback: revert the merge commit. The only Azure change is the staging policy; re-check it in the portal if previews are wanted again.

## Out of scope
- goa-gester's release job, locks, data guards, provider registration and the stored deploy token.
- Game and API code.

## Revisions
- r1 (after user decisions): D2 → resource-group scope confirmed, open question removed, E3.3 test added. D3 → AC7 added: allowlist staging in `deploy.yml` (step 2), smoke-test probes, README, A7, TB5/T15, tests for AC7/E7.1/E7.2; the out-of-scope `app_location` bullet removed.
- r2 P1: step 3 keeps module name `'emojihat-resources'` (no collision with `infra-<sha>` in the same RG); AC3 test checks the compiled name.
- r2 P2: E1.4 test exempts `uses:` jobs.
- r2 P3: step 2 smoke test retries the forbidden-path probes in the same loop as `/` and the API; E7.2 test notes the retry budget.
- r2 P4: step 5 adds AS7.
- r3 P6: new step 2a `.github/scripts/stage-site.sh` (allowlist + reference guard, run by `checks.yml` and `deploy.yml`), FEAT-003 note, Context found qualified to base, E7.3 test row, README/A7/Risks/Summary point at the guard.
- r2 P5: Summary, Context found, steps, Security considerations and Risks trimmed (19 → 16 KB); steps refer to goa-gester's files.
