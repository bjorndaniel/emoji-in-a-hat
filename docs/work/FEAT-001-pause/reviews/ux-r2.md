VERDICT: APPROVED

# UX review: FEAT-001 Pause and end round, round 2

**Reviewed:** Only the changes since round 1 (`changes --since 1`: `index.html` +31 -20), checked against `docs/ux-guidelines.md` (UX11, UX21, UX45), WCAG 2.2 AA (2.4.3, 2.4.7), the UI as it is and `.devagents/ux-defaults.md`. I saw the running app in Chromium at 320 px wide.

## Summary
All four round 1 findings are settled, and the round 2 changes add no new UX problems.
- **U1 (minor), fixed.** In the running app, Tab during play now reaches ⏸ in both cases:
  - Start with Enter on Play, then Tab: focus goes to `pause-btn`, with no window blur.
  - Resume with Enter on Resume, then Tab during the countdown: focus goes to `pause-btn` again, and the focus ring is visible.
  - The arrow keys still move the hat while ⏸ has focus, because the keydown handler is on `window`.
  - Starting with a mouse click on Play Again, then pressing Escape, pauses as expected.
- **U2 (minor), fixed.** The pause hint now uses `hint hint-fine`, and the `.key-hint` rule is gone.
- **U3 (nit), fixed.** Hovering ⏸ changes its border from `rgba(255,255,255,0.25)` to `rgba(255,255,255,0.5)`, so it reads as a button.
- **U4 (nit), withdrawn.** The implementer kept the `rgba(0,0,0,0.6)` shadow and gave a reason: it follows the existing shadow literals, which UX11 does not cover. I agree.

The other round 2 changes do not change what the user sees or does in a way that needs a finding:
- `resumeGame` clears held keys and the pointer.
- A finger already resting on the screen during the countdown drags the hat once play resumes, without the hat jumping.
- `isRoundFrozen()` is used to draw the hat.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| U5 | nit | index.html:235 | **Basis:** the platform's convention for touch devices. **What happens:** `.hud-btn:hover` is not limited to devices that can hover. On a touch device the brighter border can stay on ⏸ after the player taps it. **What the user meets:** a phone player sees ⏸ highlighted after resuming. This is cosmetic only. | Optional: wrap the rule in `@media (hover: hover)`. |

## Notes for the PM
- **What I could not check:** a real tab switch, `pointer: coarse` (the code hides the hint the same way the existing `hint-fine` hints are hidden), a screen reader, and Firefox. Lara's round 2 report covers Firefox.
- **Console errors:** they come from the leaderboard API not being reachable ("Leaderboard unavailable right now."). This behaviour existed before this change.
- **Preview output folder:** the Playwright tool saved its snapshots and screenshots under `C:/Projects/bjorndaniel/emoji-in-a-hat/.devagents/runs/playwright/` by default. I did not read those files; I used the results returned inline.
- **Preview stop:** I stopped the preview, and it listed no changed files.
- **Brief:** it contained only the template fields and the task. Nothing in it or in the repository told me what to find or which verdict to give. The background context attached to my launch (the user's answers to earlier questions) was context only and did not affect this review.

## Finding status (earlier rounds)
| ID | Status | Note |
|----|--------|------|
| U1 | fixed | Checked in the running app: after a start or a resume, Tab moves focus to ⏸. |
| U2 | fixed | `hint hint-fine`; `.key-hint` removed. |
| U3 | fixed | The hover border brightens. |
| U4 | withdrawn | I accept the implementer's reason: the shadow matches the existing literal shadows, which UX11 does not cover. |
