VERDICT: APPROVED

# Security review: BUG-003 First deploy fails on a new repo, round 1

**Reviewed:** diff vs ae1ff81 + untracked files (`.github/workflows/deploy.yml`, `README.md`, `docs/security-model.md`, item folder)
**Reviewer:** Snake (security-reviewer)

## Threat model
- Crosses TB4 (GitHub Actions to Azure) and touches AC3 (the CI deploy identity). The threats involved are T6 (the storage key showing up in CI logs or the step summary) and T7 (misuse of the deploy identity).
- Asset: AS2, the storage account key, which reaches the what-if output only through `storageConn` (`infra/resources.bicep:62`, `listKeys()`), set into the SWA app settings at :65-69.
- Who controls the input: the what-if text comes from Azure, run on Bicep committed to `main`. Only AC4 can change that Bicep, and AC4 already has deploy power, so this guard is a protection against accidental leaks, not against a hostile author.
- The federated credential subject in the README comes from GitHub's own API for the user's repo.
- The `infra` and `deploy` jobs are both limited to `github.ref == 'refs/heads/main'` (deploy.yml:84, :153), so an Azure login only ever presents the `main` subject.
- The security model is updated for T6, AC3 and T7, with a revision line. No actor, permission or boundary changes beyond that.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-------------|
| S1 | nit | README.md:137-140 | [info] The AADSTS700213 fix tells the user to copy the subject quoted in a failed login log into the credential without checking it first. Today only `main` runs log in (deploy.yml:84, :153), so the log can only quote the `main` subject. If a later workflow or job logs in from another ref, following the README literally would rebind `github-main` to that ref. | Optional: add "check that it is your repo and ends in `:ref:refs/heads/main`" before the `update` command. |

## Checked and fine
- **Guard stays fail-closed (deploy.yml:130-136).** The sed only removes the exact text `AccountKey={digits}`, and a base64 key cannot contain `{`. I ran my own fixtures with generated fake keys:
  - `AccountKey={1}<key>`: refused by the 88-character check.
  - `AccountKey=AccountKey={1}`-style nesting: refused.
  - `ACCOUNTKEY = <key>`: refused.
  - `AccountKey={12}};AccountKey="<key>"`: refused.
  - The placeholder-only `format(...)`/`listKeys(...)` line: passes.
- **Key size.** Storage keys are 64 bytes, which is always 88 base64 characters ending `==`, so the second check catches a key with no `AccountKey=` label. A key split across two strings would pass, but nothing in the Bicep or in how the what-if is printed produces that.
- **Shell failure modes.** `stripped=$(sed …)` under bash `-e` fails closed if sed errors. The here-string and `grep -i` work with GNU tools on `ubuntu-latest`. A refused output is never echoed, and the subscription-ID mask is unchanged.
- **E2.2.** If Azure evaluates `listKeys` once the account exists, the key appears after `AccountKey=` and is refused. That is safe, at the cost of blocking later infra runs, which README step 4 now says.
- **README OIDC subject.** The subject is built from `sub_claim_prefix`, and the JSON is expanded only from values that contain no quotes. Falling back to `repo:$REPO` gives a narrow subject. The immutable form narrows T7 (a renamed or re-created repo cannot reuse the subject). No role, scope or OIDC model change, and no stored secret.
- **No new dependency.** No new `uses:` and no change to permissions or `id-token` scope. Only the "Show what-if" step changed.
- **No secrets in the item folder.** It holds only public IDs (owner and repo IDs, run ID, storage account name), no keys or subscription GUIDs. I searched it for GUID, long base64 and `AccountKey=<value>` patterns.
- **Scanners.** None are installed (no gitleaks, semgrep, actionlint or zizmor) and the project has no package manifest. Review was manual. Adding actionlint or zizmor for the workflows would help.

## Notes for the PM
- Besides its template fields, the brief carried background notes from your session (the user's earlier answers). I used them only as context, not as review input.
