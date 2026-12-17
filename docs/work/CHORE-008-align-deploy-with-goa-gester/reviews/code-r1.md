VERDICT: APPROVED

# Code review: CHORE-008 Align deploy with goa-gester, round 1

**Reviewed:** the diff against base_commit b0e51a7, plus the untracked files (`.github/scripts/stage-site.sh`, `.github/workflows/checks.yml`, `.github/workflows/deploy.yml`, `infra/main.bicepparam`)
**Reviewer:** Geralt (code-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | docs/security-model.md:56 | When open question 2 was removed, the questions below it were renumbered. T7 still says "(T8, open question 3)", and question 3 is now the EU-players question. The branch-protection question is now 2, and T8 and TB4 were updated to say so. T7's gap sentence also still says "same-repo PRs still get RG Contributor". That is only true until the README migration deletes the `github-pull-request` credential, which T7's first sentence already says. | Change T7 to "open question 2". Reword the gap to say same-repo PRs keep this access only until the credential is deleted. |
| C2 | minor | .github/scripts/stage-site.sh:78-83 | `jq` runs inside a process substitution (`done < <(jq ...)`), so `set -e` does not catch it when it fails. A malformed `manifest.json`, or one that `jq` cannot parse, gives no icons, and the guard passes without checking anything. Lines 65-68 read `index.html` the same way, but there `\|\| true` makes the swallowing deliberate. | Run `jq` on each manifest into a variable first, for example `icons="$(jq -r '.icons[]?.src // empty' "$m")"`, so a parse error stops the script. Then read from `<<< "$icons"`. |
| C3 | nit | .github/scripts/stage-site.sh:73-77 | Manifest `icons[].src` values are resolved against the site root. Browsers resolve them against the manifest's own URL, so a manifest in a subfolder would be checked against the wrong paths. All current and planned manifests sit at the root. | Optional: put the manifest's folder in front of each icon path, or note the root-only assumption in the header comment. |
| C4 | nit | .github/scripts/stage-site.sh:99 | `rm -rf "$OUT"` would wipe the repository if the script were called with `.` or the repository root. Both callers pass fixed paths. | Optional: refuse an `OUT` equal to `$ROOT` or a folder above it. |

## Checked and fine
- `deploy.yml` matches goa-gester's job graph and `changes` detection. `infra` gates each step, not the job, so `deploy` still runs when `infra=false`, and `needs` holds on main.
- A manual run, no earlier run, a failed or cancelled run, or a missing base SHA all deploy infra. A run cancelled by concurrency is treated the same way, which is the safe choice.
- The token step calls `::add-mask::` before it writes to `GITHUB_OUTPUT`. `azure/login` gets only client, tenant and subscription IDs.
- Paths to `runner.temp` go into the `azure/cli` container through step `env:` as the plan says. The what-if output is masked and checked for `AccountKey=` before anything is printed.
- The `checks.yml` concurrency group matches goa-gester. Deploy's own `cancel-in-progress: false` group stops two Deploy runs from overlapping.
- The smoke test's navigation-fallback comparison works with `staticwebapp.config.json`, which rewrites every path except `/api/*` to `/index.html`. `curl` sends no `Accept-Encoding` header, so the fallback body and `/` are byte-identical. The API route allows GET.
- `stage-site.sh` resolves a relative output folder before its `cd`. Its `${arr[@]+...}` guards are safe under `set -u`. The page-reference regex finds no `src=`/`href=` in today's `index.html`, so the allowlist holds exactly those two files.
- The Bicep change is limited to `stagingEnvironmentPolicy`. The module name stays `emojihat-resources`. `main.bicepparam` repeats the defaults. The README, A7/A12 and the CG43 source match the new files.
- The `Azure/static-web-apps-deploy` pin keeps the earlier SHA, with the same `# v1` comment goa-gester uses (CG43).
