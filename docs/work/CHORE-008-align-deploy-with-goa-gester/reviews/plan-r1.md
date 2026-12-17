VERDICT: CHANGES_REQUESTED

# Plan review: CHORE-008 Align deploy with goa-gester, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (Plan Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | major | Step 3 (`infra/main.bicep` module name `deployment().name`), with step 2 `infra` deploy `--name "infra-$GITHUB_SHA"` | goa-gester can name its module `deployment().name` because its parent deployment runs at subscription scope and the module runs in the resource group. Here both run in `rg-emoji-in-a-hat` (D2). The module becomes a `Microsoft.Resources/deployments` resource named `infra-<sha>` in the same resource group, which is the same resource ID as the parent deployment while that is still running. ARM rejects this (DeploymentActive / Conflict). Microsoft's module docs prefix the name, `'${deployment().name}-…'`, for this reason. The first `deploy.yml` run always deploys infra (no earlier run), so the infra job fails, `deploy` is skipped (`needs: infra`), and every later run forces infra again after the failure. Nothing ever deploys. What-if creates no deployment, so it passes and hides the problem. Bicep build, lint and the plan's AC3 jq test do not catch it either | Keep the module name `'emojihat-resources'`, or use `'${deployment().name}-resources'` (56 chars at most, within the 64 limit). Drop "so the nested deployment carries the `infra-<sha>` name". Add a check to the AC3 test row that the compiled module name differs from the top-level deployment name |
| P2 | minor | Tests, E1.4 row | The row says "Every job in both files has `timeout-minutes`". The `checks` job in `deploy.yml` is a reusable-workflow call (`uses:`), and GitHub does not allow `timeout-minutes` on such a job. If the implementer adds it to pass the test, `deploy.yml` becomes an invalid workflow and nothing runs | Exempt `uses:` jobs. Their timeout is checked on the job inside `checks.yml` |
| P3 | minor | Step 2, smoke-test probes | Only the API check retries (about 60 s). Right after the first allowlisted upload, an edge can still serve the old `/README.md` and other repo files for a short time. goa-gester retries its probes for this reason (`deploy.yml`, "stale edge"). A failure makes the run red and forces infra on the next run | Retry the forbidden-path probes in the same loop as the API check |
| P4 | minor | Step 5 (security model) | AS7 says code "in a same-repo PR branch runs with AS3 and AS4". After this change it no longer does, but step 5 does not list AS7 | Add AS7 to step 5: only `main` runs with AS3/AS4 once the `pull_request` credential is deleted |
| P5 | minor | Whole plan | The plan is 19 KB, about twice the M budget (~10 KB). Context found and Security considerations repeat each other, and the steps spell out details the implementer can take from goa-gester's files | Cut the repetition and refer to goa-gester's file sections instead of paraphrasing them |

## Attacks the plan survived
- E1.1: failing checks. `infra` needs `checks`, so it is skipped, and `deploy` needs `infra`, so it is skipped too. Nothing deploys.
- E1.2 with infra unchanged: `infra` still runs, with every step gated, so it succeeds and `deploy` still runs. A job-level `if` would have skipped `deploy`, but the plan does not use one.
- E1.2 lookup: the first run (no earlier `deploy.yml` run), a cancelled pending run and a manual run all force infra. That is safe.
- E1.3: queued runs execute one at a time, so the `cancel-in-progress: true` concurrency in the called `checks.yml` (group `checks-Deploy-refs/heads/main`) never cancels a deploy's checks.
- OIDC: `workflow_dispatch` on `main` and `push` to `main` share the `ref:refs/heads/main` subject. Jobs are gated on `main`. A same-repo PR that edits `checks.yml` to add `id-token` is covered by the README's required deletion of the `pull_request` credential.
- `azure/cli` v2.2.0 at the pinned SHA: I read `src/main.ts` and `src/utils.ts`. `TEMP_DIRECTORY` is `RUNNER_TEMP`, mounted at the same path, and `RUNNER_TEMP` is in the omit list. The plan's step-`env:` path workaround is correct, and so are SARIF and what-if files written there and read by a host bash step.
- AC7: `index.html` has no local `src`/`href` references, so `index.html` plus `staticwebapp.config.json` is the whole site. The config is read from `app_location` with `skip_app_build`. The API is still built by Oryx from `api/`. Because of the navigation fallback, "404 or same body as `/`" is the right check.
- E3.2: storage name expression, `namePrefix` default and `.bicepparam` values, tables `scores`/`ratelimit`, and SWA `emojihat-swa` are all unchanged. `stagingEnvironmentPolicy` is the only property change. No locks: Contributor could not create them, and the plan leaves them out.
- What-if output may contain the `listKeys` connection string. It goes to a file first, is masked, and is refused if it contains `AccountKey=`. Nothing is printed before the guard.
- A5/A6: the checks job adds no test framework or linter. `node --check`, `npm ci` and Bicep build/lint use the existing toolchain.

## Checked and fine
- Pins checked with `git ls-remote`: checkout v7.0.1 `3d3c42e…`, setup-node v7.1.0 `949feb2…`, azure/login v3.1.0 `a641126…` (peeled tag commit), azure/cli `9f7ce6f…` (current).
- `azure-static-web-apps.yml` is referenced outside `docs/work/` only in README:110, security-model.md:6 and coding-guidelines.md CG43. All three are covered by steps 4-6.
- Classification M / security-sensitive yes / UI-facing no is correct. One work package fits.
- D2 (resource-group scope, no deployer role) and D3 (allowlist) are followed. AC2 still fetches the token at run time and masks it.
- Architecture A7/A12 and CG43 updates are planned, and the new `actions/setup-node` is declared in TB6.

Sources: [Bicep modules (Microsoft Learn)](https://learn.microsoft.com/azure/azure-resource-manager/bicep/modules), [AVM BCPNFR24 deterministic deployment names](https://azure.github.io/Azure-Verified-Modules//spec/BCPNFR24)
