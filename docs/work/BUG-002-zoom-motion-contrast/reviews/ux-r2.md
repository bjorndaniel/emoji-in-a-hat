VERDICT: APPROVED

# UX review: BUG-002 Zoom, motion, contrast and small screens, round 2

**Reviewed:** the diff against base_commit f179bca plus the untracked files. This is my first UX review of this item, so I reviewed the whole change. I reviewed against docs/ux-guidelines.md (UX10, UX11, UX13, UX14, UX24, UX34, UX36, UX37, UX44, UX45, UX50), the plan's UX considerations, the existing UI and .devagents/ux-defaults.md. I saw the running app in Chromium at 390x844, 320x480, 844x390 and 1280x800, with reduced motion on and off.
**Reviewer:** Isabelle (ux-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| U1 | minor | index.html:793 (`againBtn.focus()` in `endGame`), index.html:830 (`loadLeaderboard`) | Basis: UX50 (the primary action stays reachable), WCAG 2.4.7 in spirit, and the default rule "make actions visually obvious". On a short viewport the focused button can end up off screen. Steps: 320x480 (also a 640x400 window at 200% zoom), a keyboard player ends a round and the leaderboard returns 10 rows. Focus goes to Play Again while the list still shows "Loading…", and the overlay scrolls to it. Then the rows arrive and push the button down. Measured: overlay scrollTop 34, Play Again at y 584-641 in a 480px viewport. The focused control, and the hint below it, are fully off screen. At 844x390 the button is half visible (y 353-410). The player can still press Enter, Tab or PageUp to recover, so this is not major. This change made the overlay scroll; before it, the panel was clipped instead. | After `renderLeaderboard` / `renderLbMessage` runs in `loadLeaderboard`, check whether `document.activeElement` is still `againBtn`. If it is, call `againBtn.scrollIntoView({ block: "nearest" })`. |
| U2 | nit | index.html:876 | The save error tells mouse and keyboard players to "tap Retry". The wording is UX44's own example, so this is not a departure. | Optional: "…and try again", or "select Retry". |

## Checked and fine
- AC1: the viewport meta is `width=device-width, initial-scale=1.0`. `#game` keeps `touch-action: none`. During a round at 320x480, `scrollBy` leaves the page at scrollTop 0 (E4.3).
- AC2: with reduced motion on, the aurora, both panels and `#gameover-emoji` all compute to `animation: none`. The hover lifts are removed, a selected emoji keeps its scale, and `.btn:active` still works. The flash uses the live `matchMedia`, and gameplay ran normally with reduced motion on.
- AC3: the placeholder computes to 70% white with opacity 1. Muted text uses `--text-muted`. The darker tinted panels are the look the user approved. The Tester's measurements cover the numbers.
- AC4: at 320x480 the overlays scroll, with no horizontal scroll (scrollWidth equals clientWidth, 320). The panel top is reachable, and PageUp scrolls the overlay while focus stays on Play Again. At 390x844 the start screen has no scrollbar and the panel is centred. Scrollbars render dark (`color-scheme: dark`).
- AC5: the Play button and the name field compute to the UX14 stack. No font is downloaded.
- AC6: with a mouse, only the key hint shows. The `pointer: coarse` swap is in CSS, and the game-over key hint is `hint-fine`.
- AC7, tried with a stubbed `fetch`: a failed POST shows the new message, the button is enabled as "Retry" and the typed name is kept. A second Retry that succeeds shows "Saved ✓" and re-renders 10 rows. The 429 and load messages are constant text written with `textContent`. Copy is plain and in sentence case.
- Guidelines: UX11, UX13 and UX45 are updated, and the resolved open questions are removed.

## Notes for the PM
- I could not emulate `pointer: coarse`, pinch zoom or touch drag in Playwright. AC6 on touch and E1.2/E1.3 were checked in the code only.
- I took the 10-row leaderboard and the save failure from a stubbed `window.fetch` in the page. I did not use the API.
- The preview stopped cleanly and listed no changed files.
- The brief's background held earlier Q&A from the coordinator session (plan approvals, build order). It did not tell me what to find or which verdict to give, and I used none of it as a finding.
