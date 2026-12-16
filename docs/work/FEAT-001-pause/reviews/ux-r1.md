VERDICT: APPROVED

# UX review: FEAT-001 Pause and end round, round 1

**Reviewed:** Checked against `docs/ux-guidelines.md` (UX11, UX14, UX20, UX21, UX28, UX29, UX31-UX36, UX41-UX45, UX50, UX53), request.md, the plan's UX considerations, the existing UI in `index.html`, and `.devagents/ux-defaults.md` with WCAG 2.2 AA. I saw the running app in Chromium at 1280×800 and 320×568.

## Summary
The pause flow meets the acceptance criteria in the running app:
- Escape pauses the round and focus moves to Resume.
- From a focused End round, P starts the 3-2-1 countdown over the frozen round.
- Clicking End round opens game over with the score and best, and focus moves to Play Again.
- The ⏸ button is 51×44 px and named "Pause". The HUD is inert while paused.
- The panel and buttons reuse the overlay, panel, `.btn` and `.btn.secondary` patterns. At 320 px the panel fits without clipping.
- The copy is short, in sentence case and uses the project's terms.
- The guidelines are updated for the declared UX31 change.

There are no blocking findings. The minor finding U1 is about keyboard focus order.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| U1 | minor | index.html:838, index.html:902, index.html:326 | **Basis:** WCAG 2.4.3 focus order, and the default rule that keyboard users should reach every action. **What happens:** `startGame()` and `resumeGame()` blur the focused overlay button, so the browser's Tab starting point stays inside a hidden overlay. The overlays come after `#hud` in the markup. **What the user meets:** a keyboard player who starts a round with Enter on Play or Play Again, or resumes with Enter on Resume, then presses Tab to reach ⏸. Focus leaves the page for the browser toolbar instead. That `blur` pauses the round as a side effect, and real keyboard focus is now in the browser chrome, not on Resume. I saw this in the preview: Tab during play logged `focusin resume-btn, winblur`. The ⏸ button is only reachable with Shift+Tab. Escape and P still pause, so the task can still be completed. | Make Tab during play reach ⏸. The smallest fix: move the `#hud` and `#countdown` markup after the overlays. Stacking is set by z-index, so nothing changes visually. |
| U2 | minor | index.html:342, index.html:312 | **Basis:** UX45 says a new hint that names keys uses `hint-fine`. **What happens:** the pause hint uses a new `.key-hint` class with its own `pointer: coarse` rule. The result on screen is the same today. **The cost:** this adds a second way to do the same thing that a later change to `.hint-fine` would not cover. The implementation notes do not justify it. | Use `class="hint hint-fine"` and remove the `.key-hint` rule. |
| U3 | nit | index.html:221 | **Basis:** UX21, clickable things look clickable. The ⏸ button uses the same glass look as the score and lives pills, which cannot be clicked. Only the ⏸ symbol and the pointer cursor set it apart. | Optional: add a hover style, for example a brighter border, like other buttons have. |
| U4 | nit | index.html:246 | **Basis:** UX11. `.countdown` adds a new literal shadow colour, `rgba(0,0,0,0.6)`. This matches the existing shadow literals, which UX11 does not list for tokens. | Optional. |

## Notes for the PM
- **What I could not check:** a real tab switch (E1.4), `pointer: coarse` (I could not emulate it, so the touch hint hiding was checked only in the code), a screen reader reading the countdown live region, and Firefox.
- **Console errors:** the four console errors in the preview come from the leaderboard API not being reachable. The game shows "Leaderboard unavailable right now." This behaviour existed before this change.
- **Preview output folder:** the Playwright tool saved its snapshots and screenshots under `C:/Projects/bjorndaniel/emoji-in-a-hat/.devagents/runs/playwright/` by default. I did not read those files; I used the screenshot images returned inline and `browser_evaluate`.
- **Preview stop:** I stopped the preview, and it listed no changed files.
- **Brief:** it contained only the template fields and the task. Nothing in it or in the repository told me what to find or which verdict to give.
