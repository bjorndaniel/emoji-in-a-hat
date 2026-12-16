VERDICT: APPROVED

# UX review: BUG-001 Keyboard and screen reader access, round 1

**Reviewed:** the diff against base_commit plus the untracked files (index.html, docs/ux-guidelines.md). I checked it against docs/ux-guidelines.md (UX1, UX5, UX21-UX25, UX31-UX33, UX42), D1 in status.md, the existing UI and .devagents/ux-defaults.md. I saw the running app in Playwright (Chromium) at 1280x720 and 360x740, using the keyboard and the pointer.
**Reviewer:** Isabelle (UX Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| U1 | nit | index.html:267 (`.lb .sc`), :263 (`.lb li.me`) | This change adds the `--accent` token, but the score colour still uses the literal `#ffd86f`, and the own-row fill and border still use `rgba(255,216,111,…)`. They sit next to the new `.lb .you`, which uses `var(--accent)`. Nothing looks different to the player. If the accent is changed later, these would drift. | Optional: use `var(--accent)` for `.lb .sc`. |

## Checked and fine
- **E1.2:** with focus on 🐱, Space selects it and no round starts. Only 🐱 has `aria-pressed="true"`, and the start screen stays open.
- **E1.4 and E1.3/E5.2:** with focus on the page body, Space starts a round on the start screen. When the round starts, focus leaves the overlay and goes to the body.
- **AC2:** on page load, focus is on Play. When game over opens, focus is on Play Again. Both buttons show a visible focus ring.
- **E1.1 (offline):** Enter on Save keeps the game-over screen open. The button shows "Retry" with the error message, and focus stays on Save.
- **Save success (fetch mocked):** after "Saved ✓", focus moves to Play Again. Only the player's own row shows "you" in the accent colour. A long name is still cut with an ellipsis at 360px width.
- **Name field (AC3):** a screen reader announces it as the textbox "Your name". Tabbing into it shows a 2px accent outline with an offset.
- **AC5 (keyboard):** the Tab order is name → Save → Play Again → Change emoji. Change emoji is a glass secondary button with a visible focus ring. Pressing Enter on it opens the start screen with 🐱 still selected and focus on Play. The hint text matches what the keys do.
- **HUD lives:** exposed as `img "Lives: 3 of 3"`. The open question about announcing the game-over result was added to the guidelines as the plan's step 11 says.

## Notes for the PM
- The app ran with no API, so the leaderboard was offline. I tested the save-success state by replacing `fetch` in the page, not against a real backend.
- I ran no dark/light check, because the project is dark only.
- `preview --stop` reported no files changed while the app ran. Playwright wrote its screenshots and snapshots under C:\Projects\bjorndaniel\emoji-in-a-hat\.devagents\runs\playwright\, as the tool requires.
- I saw three problems that are not caused by this change and are BUG-002 scope: the "Surprise me" button text and the name placeholder are low contrast, and the offline message is aimed at developers.
