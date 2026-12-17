VERDICT: APPROVED

# Code review: FEAT-004 Link to the code on GitHub, round 2

I reviewed only what changed since round 1 (`node .devagents/devagents.mjs changes FEAT-004-link-to-the-code-on-github --since 1`). Three files changed, all of them documents: `docs/security-model.md`, `docs/ux-guidelines.md` and `docs/work/TRACKER.md`. `index.html` has not changed since round 1, so my round 1 review of it still stands.

## Earlier findings
Round 1 had no `blocker` or `major` findings.
- C1 (nit): **fixed.** The FEAT-004 line now sits after the BUG-003 line in the Revisions list (`docs/security-model.md:86`).
- C2 (nit): optional, left as is. No change needed.

## What I checked
- **`docs/ux-guidelines.md` UX31:** the global-shortcut sentence now says "a button, link or input". That matches `isControl()` in `index.html`, which treats any focused element other than body and html as a control, so a focused link already blocks the shortcuts. The guideline now describes what the code does.
- **`docs/security-model.md` AS7, T7 and Revisions:** AS7 and T7 no longer describe the `github-pull-request` credential gap or the old `emoji-hat-deployer` principal and `AZURE_CREDENTIALS` secret as still present. The implementation notes record the PM's checks on 2026-12-17. The T7 status stays `partly`, which is right because other gaps remain (T8 and open question 2, the unpinned image and Bicep CLI, the `id-token` scope). The two new revision lines match the edits. No table row picked up a stray pipe character.
- **`docs/work/TRACKER.md`:** the status changed to `reviewing`, which is bookkeeping only.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C3 | nit | README.md:175, README.md:183-206 | The migration steps still delete the `github-pull-request` credential, the `emoji-hat-deployer` principal and the `AZURE_CREDENTIALS` secret. According to the updated security model, none of these exist any more. This text was there before this item and still works as a one-time migration guide. | Optional, and better done in a separate item: mark the migration as complete or remove it. |

## Notes for the PM
- The brief held only its template fields and the task. It also carried context from the coordinator session: the user's answers about making the repository public, rewriting the first commit and the force-push. I did not use it in this review. The same decisions are recorded as D1-D4 in `status.md`.
- I did not run the game in a browser. This round changed only documents.
- Review file to save: `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-004-link-to-the-code-on-github\docs\work\FEAT-004-link-to-the-code-on-github\reviews\code-r2.md`
