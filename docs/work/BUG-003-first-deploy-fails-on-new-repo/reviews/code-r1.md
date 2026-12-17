VERDICT: APPROVED

# Code review: BUG-003 First deploy fails on a new repo, round 1

**Reviewed:** diff vs base_commit ae1ff81 + untracked files (the item folder is skipped)
**Reviewer:** Geralt (code-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | README.md:137-154 | The "If Azure login fails with AADSTS700213" paragraph, its code block and the "A repo renamed or transferred…" sentence sit between the `infra` and `deploy` bullets of step 4's job list. The code fence at column 0 ends the list, so `deploy` renders as a separate list that follows the troubleshooting text, and the sentence just before it is about renamed repos. A reader of the job list loses the `deploy` job, and the troubleshooting text reads as if it were part of the jobs. | Move the troubleshooting paragraph, code block and rename sentence to after step 4's closing paragraph ("No deploy-token secret to manage… no PR preview environments."), so the `checks`/`infra`/`deploy` list stays together. |
| C2 | nit | .github/workflows/deploy.yml:133 | When the bare 88-character base64 check is the only match, the step still reports "contains a connection string". | Optional: change the text to "contains a storage key or connection string". |

## Checked and fine
- Guard logic, traced: the only text removed is `AccountKey=\{[0-9]+\}`, and `{` is not in the base64 alphabet, so no key can be removed with it. `AccountKey=` is still refused in any case, at line end, or followed by `***` or a key. The 88-char `==` check runs on the unstripped file, so it also catches a key placed straight after a placeholder or shown without its label. Both checks fail closed.
- Under the Actions default `bash -eo pipefail`, if `sed` fails inside `stripped=$(...)` the step exits non-zero, before anything is printed. The `I` and `g` flags together are valid in GNU sed on ubuntu-latest. Nothing is echoed before the `exit 1`.
- The step's other parts are unchanged: the subscription mask, the print and summary block, and the `changes` job and `deploy.needs`. The `AZURE_CORE_NO_COLOR` what-if output has no ANSI codes that could split a key.
- README step 2: `.sub_claim_prefix // empty` plus `${SUB_PREFIX:-repo:$REPO}` gives the immutable form when GitHub returns it and the classic form otherwise. The `use_default` check and the "stop" for custom templates are kept.
- README AADSTS700213 fix: `az ad app federated-credential update --id … --federated-credential-id github-main --parameters` is valid az CLI syntax and uses the same JSON shape as step 2.
- The README claims (repos created on or after 2026-07-15, or opted in; renamed or transferred repos switch to the new form; the `@` delimiter) match GitHub's changelog and Microsoft Entra's guidance.
- The security model updates for T6, AC3, T7, the Last updated line and the revisions entry are consistent with the code. No new dependency or `uses:`.
- The step 4 note that "the next push runs infra again while the last run failed" matches the CHORE-008 `changes` logic.

## Notes for the PM
- The brief came with background notes from the coordinator session: user answers on FEAT-003 and on the Azure and GitHub setup. They do not touch this review, and I did not use them.

Sources:
- [Immutable subject claims for GitHub Actions OIDC tokens (GitHub changelog)](https://github.blog/changelog/2026-04-23-immutable-subject-claims-for-github-actions-oidc-tokens)
- [GitHub OIDC reference](https://docs.github.com/en/actions/reference/security/oidc)
- [Microsoft Entra: workload identities, GitHub immutable subjects](https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-github-immutable-subjects)

Files reviewed: C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-003-first-deploy-fails-on-new-repo\.github\workflows\deploy.yml, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-003-first-deploy-fails-on-new-repo\README.md, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-003-first-deploy-fails-on-new-repo\docs\security-model.md
