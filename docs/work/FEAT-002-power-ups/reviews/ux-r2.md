VERDICT: APPROVED

# UX review: FEAT-002 Power-ups, round 2

**Reviewed:** changes since round 1 (`devagents changes --since 1`: index.html, TRACKER.md), and U1–U4 from round 1. Sources: docs/ux-guidelines.md, the plan's UX considerations, the existing HUD patterns in index.html, .devagents/ux-defaults.md, WCAG 2.2 AA. I saw the running app in Chromium at 320×640.
**Reviewer:** Isabelle (UX Reviewer)

## Earlier findings
| ID | Status | Evidence |
|----|--------|----------|
| U1 | fixed | At 320px with five pills active, the lives box stays 114×46, the same as with no pills, and the hearts stay on one line. The pills wrap to two lines inside the left column (each pill is 105px wide and 54px tall). `.hud-right` starts at x=125, where the column ends, so nothing overlaps. |
| U2 | fixed | A "Double points" catch at x=20 now puts the float at x=86, half the label's width, so the label stays whole. A "Bigger hat" catch at x=310 puts it at x=256. index.html:499-501 |
| U3 | fixed | The Bigger hat badge now shows ↔️, a blue keycap that reads clearly on the dark disc (screenshot). The pill shows the same icon. No doc or README text still refers to 🎩 as this power-up's icon. |
| U4 | fixed | Before End round, the announcer said "Slow-mo for 6 seconds". After End round it is empty, and focus is on Play Again. index.html:581-582. If an announcement is still pending when the round ends, its timer joins an empty queue, so it also writes "". |

## Findings
None.

## Checked and fine
- The badge pulse now follows the game's elapsed time, so it freezes during pause and the countdown. With reduced motion there is still no pulse.
- The shared `.stat, .powerup` styles give the pills the same look as before.
- The renamed variables do not change anything the player sees or hears.

## Notes for the PM
- To trigger power-ups without waiting, I ran a modified copy of index.html in the browser tab only (`document.write` with a debug hook). No file on disk was changed.
- The console showed 404s for /favicon.ico (FEAT-003 adds a favicon) and /api/scores (no leaderboard API in the local preview). Neither comes from this change.
- I checked only the 320px width this round, because the change is about the narrow layout. The wide layout was checked in round 1 and its HUD styles did not change in a way that affects it.
- The preview stopped cleanly and listed no changed files.
- The brief came with background on other requests (deploy, favicon, merging branches). I ignored it.
