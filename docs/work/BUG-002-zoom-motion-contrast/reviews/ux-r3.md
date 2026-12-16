VERDICT: APPROVED

# UX review: BUG-002 Zoom, motion, contrast and small screens, round 3

**Reviewed:** the changes since my round 2 review (`devagents changes --since 2`). The only user-facing changes are in index.html: the end of `loadLeaderboard` and the save-error message. I reviewed them against docs/ux-guidelines.md (UX44, UX50), my round 2 findings and .devagents/ux-defaults.md. I saw the running app in Chromium at 320x480.
**Reviewer:** Isabelle (ux-reviewer)

## Earlier findings
| ID | Status | Evidence |
|----|--------|----------|
| U1 | fixed | index.html:842: after the leaderboard renders, `againBtn.scrollIntoView({ block: "nearest" })` runs if Play Again still has focus. I tested this at 320x480 with a stubbed `fetch` that returned 10 rows after 800 ms. After the rows arrived, the overlay was at scrollTop 195 and the focused Play Again sat at y 423-480 in the 480px viewport. It was fully visible with its focus ring. It also runs when the load fails, and does nothing when focus is somewhere else, so it does not take over the start screen or a player who has moved on. |
| U2 | fixed | index.html:881: the message now says "…Check your connection and select Retry." I checked it live: a failed POST shows that text, the button is enabled as "Retry", and the typed name "Tester" is kept. |

## Findings
None.

## Checked and fine
- The other changes since round 2 are code comments and a moved section comment (index.html:698, 838, 878). They do not change the UI.

## Notes for the PM
- I stubbed `window.fetch` in the page to get the 10-row leaderboard and the save failure. I did not call the API.
- The preview stopped cleanly and listed no changed files.
- The brief's background held earlier answers from the coordinator session (look, font, pause, plan approvals, build order, Firefox, pinch zoom). None of it told me what to find or which verdict to give, and I used none of it as evidence.
