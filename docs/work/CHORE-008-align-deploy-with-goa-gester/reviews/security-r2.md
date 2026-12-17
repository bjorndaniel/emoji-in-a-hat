VERDICT: APPROVED

# Security review: CHORE-008 Align deploy with goa-gester, round 2

**Reviewed:** the changes since round 1 (`node .devagents/devagents.mjs changes CHORE-008-align-deploy-with-goa-gester --since 1`): `.github/scripts/stage-site.sh`, `.github/workflows/deploy.yml` (smoke test), `docs/security-model.md` (T7) and `docs/work/TRACKER.md`. I also re-read all of `stage-site.sh` and the deploy job's smoke-test step.
**Reviewer:** Snake (security-reviewer)

## Threat model
- Boundaries: TB4 (repo to Actions to Azure) through the staging script that `checks.yml` and `deploy.yml` both run, and TB5 (what gets published) through the allowlist and the smoke test.
- Actors: AC4 and AC5. A PR author controls `index.html` and any manifest, and those files feed the staging script in `checks`, which has no credentials.
- Threats: T15 (repo files on the public site) and T7 (the docs wording only). No actor, permission, boundary or threat changes in this round. The one edit to the security model fixes the T7 cross-reference, so it is now consistent with the code.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | README.md (migration steps) | [info] Same as round 1: a same-repo PR branch can get Azure access until the owner deletes the `github-pull-request` federated credential by hand. This round does not change it. It is recorded in T7. | None in code. After the migration, the owner confirms with `az ad app federated-credential list --id "$APP_ID"` that only `github-main` is left. |

## Checked and fine
- **Output-directory guard (`stage-site.sh:14-21`):** `realpath -m` resolves `..` and symlinks before the check. The script stops if the output directory is the repository root or any folder above it, so `rm -rf "$OUT"` at :116 can no longer delete the checkout. Both callers pass fixed paths (`_site`, `$RUNNER_TEMP/_site`), and no untrusted input reaches `$1`.
- **Manifest icon paths (`stage-site.sh:73-100`):**
  - Adding the manifest's folder to a relative icon path only changes the string compared against `SITE_FILES`. Nothing is copied from it: `cp` at :118 still takes only the fixed list, and that list still rejects absolute entries and entries containing `..` (:31-45). A crafted `src` value, even one with `..`, can only cause a failing check.
  - A manifest path from `index.html` could point outside the repository. It is only read by `jq`, and this was already possible in round 1. A PR author already controls `index.html`, and `checks` holds no secrets.
  - Running `jq` outside a process substitution means a malformed manifest now stops the script (fail-closed), where before it skipped the icon check.
  - The values echoed in `::error::` messages are read one line at a time, so they cannot start a new workflow command.
- **Smoke test (`deploy.yml:230-236`):** `BODY` is emptied before each probe, so a body left from an earlier probe cannot make a path pass. Code `000`, a request that fails at the network level, now counts as a failure. Both changes make the hidden-path check stricter. No `${{ }}` expression was added to any `run:` body.
- **Item folder and changed docs:** no secrets, tokens, GUIDs or connection strings, and no text addressed to AI agents.
- **Scanners:** the project has no security scanners and no helpers are approved. No dependencies changed in this round.

## Notes for the PM
- The brief contained only template fields and the task, with no content to ignore.
