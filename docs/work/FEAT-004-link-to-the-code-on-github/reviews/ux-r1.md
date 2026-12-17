VERDICT: APPROVED

# UX review: FEAT-004 Link to the code on GitHub, round 1

**Reviewed:** `index.html` (`.code-link` CSS, both links, click-blur listener, global key handler) and the UX21/UX31 updates in `docs/ux-guidelines.md`. Checked against `docs/ux-guidelines.md` (UX12, UX21, UX31–UX35, UX45), the existing panel and hint patterns, `.devagents/ux-defaults.md` and WCAG 2.2 AA. I saw the running app through Playwright at 1000×800 and 320×640.

## What I checked
- **AC1:** On the start menu the link sits below the control hint, and on Game Over below "Press Enter or Space to play again". The text and href are correct. It is not a device hint, so it shows at every size. There is no link on the pause screen or the HUD.
- **AC2:** Both links have `target="_blank"` and `rel="noopener noreferrer"`. I clicked the link with the pointer on Game Over, with a name typed in. I intercepted the navigation, so no external site opened. Game Over stayed on screen and the name field kept "Isa". Focus went back to `BODY`, so the global Enter and Space work again.
- **AC3:** Tab from ▶ Play reaches the link, and the accent focus outline is clearly visible (screenshot checked). Enter on the focused link activates it (a click with detail 0), keeps focus on it, and does not start the game. When Game Over opens, focus goes to `again-btn` as before.
- **AC4:** The link colour is `--text-muted` (70% white) at 13px, the same as the neighbouring hints and well above 4.5:1 on the panel. The target is 190×44 px.
  - At 320 px wide there is no horizontal scroll (`scrollWidth` 320).
  - At 640 px tall the Game Over overlay scrolls (`overflow-y: auto`), so the link can be reached under Change emoji.
- **Look and fit:** The link is muted and underlined, so it reads as a link and does not compete with the primary button (UX12, UX21).
- **Guidelines document:** the diff updates UX21 and UX31 for the new link pattern, as the plan declared.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| U1 | nit | index.html:376, index.html:396 | The link opens a new tab without saying so (WCAG technique G201 is advisory). A player returning from GitHub may not realise the game is still in the other tab. | Optional: add a short cue such as a trailing "↗" or visually hidden "(opens in a new tab)". |

## Notes for the PM
- **Screen sizes:** only the Game Over screen was seen at 320 px (portrait phone size). I did not see the start screen there; the panel width and the link's own code are the same on both screens.
- **No external site opened:** I stopped navigation to github.com, so the GitHub tab itself was not opened. The tester's report covers the new tab opening.
- **Console error:** the one console error was a 404 on `/api/scores`. That is expected, because the local preview has no API, and it is not related to this change.
- **Preview:** I stopped it and it reported no changed files.
- **Brief:** it contained only the template fields and the task.
