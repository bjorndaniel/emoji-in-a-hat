# Implementation: CHORE-008 Align deploy with goa-gester — WP1

## Round 1
**Plan steps covered:** WP1 steps 1, 2, 2a, 3, 4, 5, 6
**Addresses findings:** P8 (quotes and manifest path handled), P9 (plan Revisions order: plan file is the Planner's, not changed here), P7 (no plan change needed)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `.github/workflows/azure-static-web-apps.yml` | deleted — replaced by deploy.yml |
| `.github/workflows/deploy.yml` | added — checks, changes, infra, deploy jobs, smoke test |
| `.github/workflows/checks.yml` | added — API syntax, site-file guard, Bicep build/lint |
| `.github/scripts/stage-site.sh` | added — allowlist staging and reference guard |
| `infra/main.bicep` | modified — header deploy command with bicepparam |
| `infra/resources.bicep` | modified — `stagingEnvironmentPolicy: 'Disabled'` |
| `infra/main.bicepparam` | added — parameter values |
| `README.md` | modified — layout, deploy, what is published, migration |
| `docs/security-model.md` | modified — step 5 changes, T15, open question 2 removed |
| `docs/architecture.md` | modified — A7, A12, decisions |
| `docs/coding-guidelines.md` | modified — tools table, CG43, revisions |

### Deviations from plan
- P8: the guard matches `'`-quoted and unquoted `src`/`href` values too, and reads icons from the manifest the page links (`*.webmanifest` or `*manifest*.json`) as well as `manifest.json`. `srcset` is not read.
- P9 and P7 concern plan.md, which is not mine to edit.
- Bicep lint SARIF is produced in the `azure/cli` step and checked in a following bash step (jq not assumed inside the container).
- Smoke-test retry budget is read from `SMOKE_TRIES`/`SMOKE_DELAY` (defaults 12 x 5 s).

### Commands run
- `az bicep build`, `build-params`, `lint` on infra: clean.
- YAML parse of both workflows: ok.
- `stage-site.sh`: stages exactly `index.html` and `staticwebapp.config.json`; in a temp copy with a favicon, a linked `site.webmanifest`, single-quoted `src` and an https href, it fails naming each unlisted file, and passes once listed.

## Round 2
**Plan steps covered:** WP1 steps 2 (smoke test) and 2a (staging script), and step 5 (T7 wording)
**Addresses findings:** Q1, Q2, Q3 (qa-r1), C1, C2, C3, C4 (code-r1)
**Disputes findings:** none

### Findings addressed
- Q1 / smoke test (`deploy.yml`): `$BODY` is emptied before each hidden-path probe, and a `000` code (no response) now counts as a failure. A transport error can no longer match the `/` fallback body.
- Q2 = C2 (`stage-site.sh`): `jq` output is assigned to a variable before the loop, so a parse error stops the script under `set -e`. Checked: malformed `manifest.json` exits 5 and names nothing it could not read; valid manifests still check their icons. A manifest found twice (the page links it and it is `manifest.json`) is now read once.
- Q3 = C1 (`docs/security-model.md`): T7 points to open question 2. The gap sentence now says push rights still get RG Contributor (T8, open question 2), and same-repo PRs keep it until the `github-pull-request` credential is deleted.
- C3 (`stage-site.sh`): icon paths in a manifest are resolved against the manifest's own folder, as browsers do; a leading `/` still means the site root. Checked: `sub/site.webmanifest` with `icon.png` is reported as `sub/icon.png`.
- C4 (`stage-site.sh`): the out-dir is resolved with `realpath -m`, and the script refuses (exit 2) an out-dir that contains the repository, so `rm -rf` cannot reach it. Checked: staging into the root of a scratch copy is refused; staging into a scratch folder works.

### Files changed (round 2)
| File | Change |
|------|--------|
| `.github/scripts/stage-site.sh` | modified — C2, C3, C4, Q2 duplicate manifest |
| `.github/workflows/deploy.yml` | modified — Q1 probe reset and `000` failure |
| `docs/security-model.md` | modified — Q3 / C1 cross-reference and gap wording |

### Deviations from plan
- none. `realpath` (GNU coreutils, present on the ubuntu runner) is used for the out-dir guard; on Git Bash the guard compares the same path form, so it still works locally.

### Commands run
- `bash -n .github/scripts/stage-site.sh`: ok.
- Staging into a scratch folder: exactly `index.html` and `staticwebapp.config.json`, exit 0.
- Staging into the root of a scratch copy: refused, exit 2.
- Scratch copy with a malformed linked `manifest.json`: exit 5 (jq parse error).
- Scratch copy with `sub/site.webmanifest` and an unlisted `sub/icon.png`: exit 1, names both.
- Scratch copy with the icon and manifest allowlisted: exit 0, the four files staged.
- Probe logic on an unreachable host (`127.0.0.1:9`): reports `/README.md(000)` as BAD.
- QA staging test script (`t-stage.sh`): all passed.
- No project formatter is configured (no `package.json`, no prettier config); the changed files are plain LF text.
