VERDICT: APPROVED

# Security review: CHORE-008 Align deploy with goa-gester, round 1

**Reviewed:** the diff against base_commit b0e51a7, plus the untracked files (`.github/scripts/stage-site.sh`, `.github/workflows/checks.yml`, `.github/workflows/deploy.yml`, `infra/main.bicepparam`)
**Reviewer:** Snake (security-reviewer)

## Threat model
- Boundaries crossed: TB4 (repo to Actions to Azure control plane), TB5 (Actions to SWA to public site), TB6 (pinned actions, `azcliversion`).
- Actors affected: AC3 (workflow permissions narrowed to job level), AC4 (same-repo PRs lose Azure access), AC5 (fork PRs run checks only).
- Threats: T7 (misuse of the deploy identity) is reduced, T8 is unchanged, T9 is closed, and T15 is new (repo files on the public site). AS2 (storage key in the what-if output) and AS4 (deploy token) are handled.
- `docs/security-model.md` is updated in the diff for every change to an actor, boundary or threat (AS7, AC3-AC5, TB4-TB6, T7-T9, T15). It is consistent with the code.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | README.md:199-211 | [info] The `github-pull-request` federated credential is deleted by hand. Until that step runs, a same-repo PR branch can edit `checks.yml` to add `id-token: write` and `azure/login`, and sign in as RG Contributor. This was already possible before this change and is now smaller. It is recorded in AS7 and T7. | None in code. After the migration, the owner confirms with `az ad app federated-credential list --id "$APP_ID"` that only `github-main` is left. |

## Checked and fine
- **Script injection:** no `${{ }}` expression is placed inside a `run:` or `inlineScript:` body. Untrusted values (the deploy URL, the event name, the API results) go through `env:`. In `changes`, `BASE` is checked to be 40 hex characters and to exist in the history before git uses it.
- **Triggers and permissions:** there is no `pull_request_target` and no PR trigger on `deploy.yml`. Top-level permissions are `contents: read`. `id-token: write` is only on `infra` and `deploy`, and `actions: read` only on `changes`. The `checks` call gets no secrets (no `secrets: inherit`). Every checkout uses `persist-credentials: false`. `deploy` has its own `if:`, which still includes an implicit `success()`, so failed checks or a failed infra job stop the deploy.
- **OIDC subject:** a `workflow_dispatch` on a branch other than main gets a different subject (`ref:refs/heads/<branch>`), which is not federated, so a branch's edited copy of `deploy.yml` cannot reach Azure.
- **Secrets (AS2, AS4):** the deploy token is still fetched at run time and masked with `::add-mask::` before it is written to `GITHUB_OUTPUT`. The what-if output goes to a file under `RUNNER_TEMP`. Subscription IDs are masked, and the output is refused if it contains `AccountKey=` before anything is printed or written to the step summary. `group create` runs with `--output none`, and the Bicep outputs are names and hostnames only.
- **Allowlist (T15):** `stage-site.sh` copies only the fixed `SITE_FILES` list. References found in `index.html` or a manifest are only compared against that list, never copied, so they cannot lead to path traversal or extra files being published. Entries that are absolute or contain `..` are rejected. The upload takes `_site` plus `api/`. Nothing sensitive is tracked under `api/`: `local.settings.json` is git-ignored, and there is only an `.example` file.
- **Smoke test:** the hidden-path probes accept 404, or a body identical to `/`, which is what `navigationFallback` returns. This checks E7.2 correctly.
- **Pins (TB6):** I checked every action SHA with `git ls-remote`. checkout v7.0.1 `3d3c42e5…`, setup-node v7.1.0 `949feb24…`, login v3.1.0 `a641126d…` and cli v2.2.0 `9f7ce6f3…` all match their tags. The SWA deploy SHA is unchanged. `azcliversion` stays 2.94.1.
- **Dependencies and supply chain:** no npm changes. `npm ci --ignore-scripts` runs only in `checks`, which has no credentials. `package-manager-cache: false` rules out cache poisoning.
- **Bicep:** resource-group scope is unchanged (D2). There is no role definition and no `az deployment sub` call. The only property change is `stagingEnvironmentPolicy: 'Disabled'`, which closes T9. `main.bicepparam` holds no secrets.
- **Item folder and docs:** they contain no secrets and no text addressed to AI agents. The only `AccountKey=` matches are the guard itself, the existing Bicep connection-string template and descriptions in the plan.
