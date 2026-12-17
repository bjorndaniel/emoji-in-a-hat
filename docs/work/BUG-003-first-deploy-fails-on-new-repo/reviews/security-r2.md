VERDICT: APPROVED

# Security review: BUG-003 First deploy fails on a new repo, round 2

**Reviewed:** changes since round 1 (`node .devagents/devagents.mjs changes BUG-003-first-deploy-fails-on-new-repo --since 1`). Two files changed: `.github/workflows/deploy.yml` (+1 -1) and `README.md` (+8 -7). I also re-checked the item folder for secrets.
**Reviewer:** Snake (security-reviewer)

## Threat model
- The threat model is the same as in round 1. The change crosses TB4 (GitHub Actions to Azure) and touches AC3 (the CI deploy identity), T6 (the storage key showing up in CI output) and T7 (misuse of the deploy identity).
- In `deploy.yml`, this round changes only the `::error::` message text. The guard logic, the subscription-ID mask, the job conditions, the permissions and the `uses:` lines are all unchanged.
- In `README.md`, the `deploy` bullet and the note about the deploy token move back into the step 4 list. The AADSTS700213 paragraph now asks the user to check the subject before updating the credential.
- Nothing in this round touches the security model, and none of its actors, boundaries or threats change.

## Findings
none

## Checked and fine
- **S1 (round 1, nit) is fixed.** `README.md` (AADSTS700213 paragraph) now says to check that the presented subject names your repo and ends in `:ref:refs/heads/main` before running `az ad app federated-credential update`. That closes the path where `github-main` could be rebound to another ref.
- **The error text change (`deploy.yml:134`) is safe.** The message is static, contains no interpolated what-if content, and still runs before `exit 1`. The refused output is still never printed.
- **The README move is text only.** Commands, JSON and subjects are unchanged, and the moved text is identical to the text it replaces.
- **The item folder holds no secrets.** I searched it for GUIDs, long base64 strings and `AccountKey=<value>`. It contains only descriptions of the fixtures, and the QA files contain local scratchpad paths. There are no keys, tokens or subscription IDs. `docs/work/TRACKER.md` has a one-line addition.
- **Scanners:** none are installed and the project has no package manifest, so the review was manual.

## Notes for the PM
- Besides its template fields, the brief carried background notes from your session (the user's earlier answers about FEAT-003, the Azure setup and the push). I used them only as context, not as review input.
- `reviews/qa-r1-breaks.json`, `qa-r1.md` and `qa-r2-breaks.json` contain absolute local paths that include the Windows user folder name (`C:/Users/elici/...`). It is not a secret, but it will be committed. Replace it with a relative or placeholder path if you don't want it in the repo.
