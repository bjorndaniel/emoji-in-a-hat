VERDICT: APPROVED

# Code review: FEAT-004 Link to the code on GitHub, round 1

Scope: the whole change against `300a9a2`, which covers `index.html`, `docs/ux-guidelines.md`, `docs/security-model.md` and `docs/work/TRACKER.md`. I skipped the item folder. The worktree is `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-004-link-to-the-code-on-github`.

## What I checked
- **Correctness.** `isControl()` (index.html:637) returns true for any focused element except body and html. So Enter or Space on a focused `.code-link` never reaches `startGame()` (index.html:658). The click listener (index.html:1366-1368) blurs the link only when `e.detail > 0`, which means a mouse click or a tap. Focus then goes back to the body, and the global shortcuts work again. Keyboard activation has `detail` 0, so the link keeps focus there, as the plan says. `playBtn` and `againBtn` still get focus first because the change does not touch `showStartScreen` or the Game Over code. The pause screen and HUD have no link.
- **Markup and security.** Both links use the fixed https URL with `target="_blank" rel="noopener noreferrer"`. No dynamic data goes into the DOM (CG32).
- **Fit.** The code is inside the IIFE (CG12) and in the wiring block next to the other button listeners (CG13). It uses 2-space indent, double quotes and semicolons (CG20a). The comment explains why (CG60). The CSS reuses `--text-muted` and copies the existing `:focus-visible` outline pattern from `.name-row input` (index.html:306).
- **Docs.** UX21 and UX31 now cover the new link pattern, and the security model updates AC5 and T15 for the public repository, as the plan's steps 5 and 6 require. The README needs no change: the API, layout and run steps are unchanged (CG63).

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | nit | docs/security-model.md:85 | The FEAT-004 Revisions line sits before the BUG-003 line. BUG-003 merged first, and `docs/ux-guidelines.md` appends its line at the end. | Move the FEAT-004 line to the end of the Revisions list. |
| C2 | nit | index.html:376, index.html:396 | The repository URL and link markup appear twice in the HTML. This is acceptable for two static lines; CG16 targets script constants. | Optional: leave as is. |

## Notes for the PM
- The brief held only its template fields and the task. I ignored the coordinator context it carried about the repository's visibility and the force-push, because that is outside this review.
- I did not run the browser script; this verdict rests on reading the code. Behaviour is covered in the Tester's report.
