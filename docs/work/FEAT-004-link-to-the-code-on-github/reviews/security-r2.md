VERDICT: APPROVED

# Security review: FEAT-004 Link to the code on GitHub, round 2

**Reviewed:** `node .devagents/devagents.mjs changes FEAT-004-link-to-the-code-on-github --since 1`. Only docs changed: `docs/security-model.md`, `docs/ux-guidelines.md` and `docs/work/TRACKER.md`. `index.html` has not changed since round 1.
**Reviewer:** Snake (Security Reviewer)

## Threat model
- Round 2 changes no code. The shipped surface is the same as in round 1: two static `<a>` links with a fixed https href, `rel="noopener noreferrer"`, and a handler that only calls `blur()`. No trust boundary is crossed.
- What changed is the security model's record of CI identity state, in AS7 and T7 (TB4, TB6; actors AC4 and AC5). These edits now state that there is no `github-pull-request` federated credential and no old `emoji-hat-deployer` principal or `AZURE_CREDENTIALS` secret. The status log records that the PM checked this on 2026-12-17 (`az ad app list`, `az ad sp list`, `gh secret list`, and the federated credential list).
- With the repo public (D1), AC5 (fork PRs) still gets only `checks.yml`, with no secrets and no ID token.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | README.md:175 | [info] The migration step still deletes the `github-pull-request` federated credential. The updated model says that credential does not exist, so the command now fails harmlessly on this deployment. This is a doc accuracy point only: no exposure. | Optional, later item: mark the step as "only if it exists", or drop it. |

## Earlier findings
- S1 (r1, nit, T7 discloses the old deployer principal): resolved. T7 (`docs/security-model.md:56`) now records that the principal and the secret were removed. AS7 (`:16`) and T7 also no longer claim that a same-repo PR branch can sign in. Both edits are consistent with AC4 (`:24`) and AC5 (`:25`), and the revisions list has entries for both (`:87-88`).

## Checked and fine
- The edited model is consistent with itself. No stale reference to `github-pull-request`, `emoji-hat-deployer` or `AZURE_CREDENTIALS` is left in `docs/security-model.md`, except the "removed" and "does not exist" statements. AS7, AC4, AC5 and T7 agree that only `main` can get an OIDC token.
- The UX31 edit only adds "link" to the global-shortcut exemption. That matches the `isControl` behaviour I checked in round 1 and has no security effect.
- The TRACKER change is a phase label only.
- The item folder and changed docs contain no secrets and no personal email addresses. I grepped for storage keys, PATs, private keys, SAS tokens, client secrets and common personal mail domains.
- No AI-agent instructions appear in the changed text.

## Notes for the PM
- The T7 and AS7 claims rest on the checks you logged in `status.md`. I could not verify Azure or GitHub state from the worktree.
- My round 1 notes still apply before the repo goes public. Run `gitleaks detect` over the rewritten history if you can. Also confirm the Actions setting "Require approval for fork pull request workflows" is at least "first-time contributors".
- The brief contained only template fields and the task. Nothing in it or in the files directed a verdict.
