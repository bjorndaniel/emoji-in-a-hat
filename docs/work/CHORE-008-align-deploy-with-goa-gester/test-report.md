<!-- Saved verbatim by Zelda (PM) from Lara (tester) r1's final response; the run did not write this file itself. -->

RESULT: PASS (round 1)
ACs verified: 7/7 (E1.1-E1.4, E3.1-E3.3, E7.1-E7.3 included)
Suite: This repo has no test framework (A5), so I ran the plan's static and script checks in the worktree. All passed.
- **Workflow structure (AC1, AC2, AC4, AC6):** a Python `yaml` script made 37 checks and none failed. They covered:
  - Triggers are push to main plus `workflow_dispatch`, and `checks` calls `./.github/workflows/checks.yml`.
  - `infra` and `deploy` have the plan's `needs`, and `deploy` has no `if` on the infra output.
  - Concurrency is `deploy-${{ github.ref }}` with `cancel-in-progress: false`.
  - Top-level permissions are `contents: read`. `id-token` appears only on `infra` and `deploy`, `actions: read` only on `changes`, and `pull-requests` nowhere.
  - Every job has a timeout, except jobs that use `uses:`.
  - No stored deploy-token or `AZURE_CREDENTIALS` secret, and `add-mask` comes before the `GITHUB_OUTPUT` write.
  - Every action is pinned to a 40-character SHA with a version comment.
  - The upload uses `app_location: _site`, `skip_app_build: true` and `api_location: api`, and the smoke test requires `/api/scores`.
  - `deploy.yml` has no `pull_request` trigger and no `action: close`, and `stagingEnvironmentPolicy` is `'Disabled'`.
- **Bicep (AC3):**
  - `az bicep build` and `build-params` pass, and `lint` gives 0 findings.
  - `namePrefix` resolves to `emojihat`.
  - The resource names are unchanged: the storage name uses `uniqueString(resourceGroup().id)`, the tables are `scores` and `ratelimit`, and the SWA is `{prefix}-swa`.
  - The module deployment name is the literal `emojihat-resources`.
  - `targetScope` is `resourceGroup`. There is no `az deployment sub` and no `roleDefinitions`, and the README assigns Contributor at `resourceGroups/$RG`.
  - I did not run the base-versus-worktree build diff. I checked the compiled output directly and it matches what the plan lists. `stagingEnvironmentPolicy` is the only change visible in `infra/` in the diff.
- **`detect` script (E1.2):** I ran it in a temp git repo with a stub `gh`.
  - `workflow_dispatch`, no earlier run, a failed run, an infra change, and a base SHA missing from history all give `infra=true`.
  - A successful run with only `index.html` changed gives `infra=false`.
- **`stage-site.sh` (AC7, E7.1, E7.3):**
  - `_site/` holds exactly `index.html` and `staticwebapp.config.json`, byte-identical to the sources.
  - With no `index.html` it exits non-zero.
  - With a favicon, a manifest icon, and `<link>`s plus `https://` and `data:` references added, none allowlisted, it fails. Allowlisting all three gives exit 0 and the files are staged.
  - Leaving off `icon-192.png` fails and names it. Leaving off `favicon.ico` fails and names it.
  - The `https://` and `data:` references are ignored.
- **Smoke test (E7.2):** I ran the extracted probe against a local `http.server` serving `_site`, with `/api/scores` stubbed to return 200.
  - A clean site gives exit 0.
  - With `README.md` added, it fails and names `/README.md(200)` after its retries.
- **README (AC5):** it names `deploy.yml`, `checks.yml`, the manual run, and the Contributor role scope. `azure-static-web-apps.yml` is referenced nowhere outside `docs/`.
- Not run: the unit test suite, lint, typecheck and app build, because the repo has none (only the CI jobs above), and no live Azure deployment.
Tests added: 0 repo test files. The checks were temp scripts outside the worktree, because the plan assigns this verification to the Tester run.
Breaks: not run. The plan has no code tests to break, and I may not edit production code.
Failures: none
Pre-existing failures: none
Report: the plan names a `test-report.md` in the item folder, but this run's instructions say not to write report files, so the results are in this message only.

## Round 2
RESULT: PASS

Re-verified Q1, Q2, Q3, C1-C4 (stage-site.sh, deploy.yml, security-model.md). Other ACs keep their round 1 result. No repo test framework (A5), so scratch-copy script checks; no test files added.

| Check | Result |
|---|---|
| `bash -n stage-site.sh` | ok |
| Normal staging | exit 0, only `index.html` + `staticwebapp.config.json` (C4 path ok) |
| Out-dir = repo root | exit 2, repo intact (C4) |
| Malformed linked `manifest.json` | exit 5 (Q2/C2) |
| `sub/site.webmanifest` with `icon.png` | exit 1, names `sub/icon.png` (C3) |
| Smoke probe (deploy.yml:231-233) | body reset per path; `000` counted bad (Q1), by code read |
| T7 cross-reference | points to open question 2 / T8 (Q3/C1) |

Breaks: not run (no code tests). Failures: none. Pre-existing failures: none.
