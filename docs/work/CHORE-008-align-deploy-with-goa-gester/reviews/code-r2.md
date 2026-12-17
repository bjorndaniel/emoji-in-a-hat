VERDICT: APPROVED

# Code review: CHORE-008 Align deploy with goa-gester, round 2

**Reviewed:** changes since round 1 (`.github/scripts/stage-site.sh`, `.github/workflows/deploy.yml`, `docs/security-model.md`, `docs/work/TRACKER.md`)
**Reviewer:** Geralt (code-reviewer)

## Earlier findings
| ID | Severity | Status | Why |
|----|----------|--------|-----|
| C1 | minor | resolved | T7 now says "open question 2", and the gap sentence says same-repo PRs keep RG Contributor only until the `github-pull-request` credential is deleted. |
| C2 | minor | resolved | At stage-site.sh:91, `jq` now runs in a command substitution assigned to a variable, so `set -e` stops the script on a parse error. A non-array `.icons` holding strings also makes `jq` fail, which stops the script safely. |
| C3 | nit | resolved | At stage-site.sh:89-96, a relative icon path is now joined to the manifest's folder. Root-absolute, external and `//` paths are excluded before the join. |
| C4 | nit | resolved | At stage-site.sh:14-21, the script refuses an output folder that is the repository root, a folder above it, or `/`. I traced `OUT=/`: `"${OUT%/}/"` becomes `/`, which matches every path, so it is refused. A subfolder of the repository is still allowed, which is what the callers need. |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C5 | nit | .github/scripts/stage-site.sh:95 | A manifest in a subfolder that uses an icon path like `./icon.png` or `../icon.png` gives `sub/./icon.png` or `sub/../icon.png`. `normalize` does not collapse these, so they never match a `SITE_FILES` entry. This can only fail the check, never let a file through, and every current and planned manifest is at the root. | Optional: strip a leading `./` from `v` before the join. You can leave `..` failing. |

## Checked and fine
- Smoke test (deploy.yml:230-235): `$BODY` is emptied before each probe. With `-s` and `\|\| true`, curl still prints `000` when the request fails at the network level, and that is now counted as a failure, so a failed request can no longer pass as an empty or stale body.
- A non-404 status whose body differs from `/` is still flagged. A 404, or a body identical to the navigation-fallback body, still passes.
- `add_manifest` is safe under `set -u` when the array is empty. When the page links `manifest.json` and the file is also found at the root, it is read once.
- An empty `icons` result gives one empty line through `<<<`, and that line is skipped.
- `realpath -m` and `cp --parents` are GNU coreutils and are on the ubuntu runner. Callers pass fixed output paths.
- The TRACKER status change only records the item's progress.
