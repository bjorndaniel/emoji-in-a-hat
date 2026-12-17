VERDICT: APPROVED

# UX review: FEAT-002 Power-ups, round 1

**Reviewed:** diff vs base_commit + untracked files. Sources: docs/ux-guidelines.md (UX11–UX45), plan UX considerations, the existing HUD and float patterns in index.html, .devagents/ux-defaults.md, WCAG 2.2 AA. I saw the running app in Chromium at 1280×800 and 320×640, with reduced motion on and off.
**Reviewer:** Isabelle (UX Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| U1 | minor | index.html:220-241 (`.hud-left`, `.powerup`, `.hud-right`) | At 320px, a pill such as "2️⃣ Double points 5s" makes the left column wider. That squeezes the lives box, and the 3 hearts wrap onto two lines (lives box 70px tall with a pill, 46px without, measured). The pill text also wraps ("Bigger hat / 1s"). The player on a small phone sees the HUD jump and grow while a power-up is active. Basis: UX50 (fluid from 320px), UX28. | Keep the right side intact: `.hud-right { flex-shrink: 0; }`, and `.lives { white-space: nowrap; }`. Let the pills wrap or cap their width, so they never push the lives. |
| U2 | minor | index.html:577 (`burst(x, y, text)` called with the badge's `x`), float drawing at index.html:781 | The catch label is drawn centred on the badge's x, and badges spawn as close as 28px to the edge. "Double points" is 172px wide in bold 26px, so a catch near an edge cuts off about a third of the label ("ble points"). "Bigger hat" and "Lives full" lose less. UX27 says a power-up catch shows its label. | Clamp the float's x for power-up labels to `[width/2, W - width/2]` with `ctx.measureText`, or clamp it to the hat's x. |
| U3 | minor | index.html:519 (`BIGGER.icon: "🎩"`), drawPowerUpItems fill `rgba(15,12,41,0.75)` | The Bigger hat badge shows a black 🎩 on the badge's dark navy fill, so the icon barely shows. The gold ring tells the player it is a power-up, but not which one. The other icons (🚀 🐢 ❤️ 2️⃣ 🧲) read well. Default rules: distinct, legible game feedback. | Use a lighter fill for the badge, or another icon for Bigger hat (for example ↔️ or 🔍) in the badge and the pill. |
| U4 | nit | index.html:401 (`#announcer`), `clearPowerUps` | After a round ends, the hidden live region still holds the last message (for example "Faster hat for 8 seconds"). A screen reader user browsing the game-over screen can come across this old text. | Empty `announcerEl.textContent` in `clearPowerUps()`, or in `endGame()`. |

## Checked and fine
- Badges are visibly different from normal emoji (gold ring, dark disc). A caught badge adds no score. A missed badge costs no life (checked in the app).
- Pills: glass on shade like the score pill, 15px bold white, under the score, not interactive. No pills when nothing is active. Restarting a power-up resets its seconds without adding a second pill.
- Announcements (seen in the app): "Bigger hat for 8 seconds", "Slow-mo ended", and messages that come together are merged ("Bigger hat ended. Double points for 8 seconds"). Nothing is announced per second. "Lives full" and "Extra life" are announced too.
- Pause: the pills stay visible behind the pause overlay and their seconds stay frozen (checked 2 s apart). End round clears the pills, and focus moves to Play Again.
- Reduced motion: the badge pulse is off (`reducedMotion.matches`), the hat resizes instantly, and nothing flashes.
- The enlarged hat stays inside the canvas at 320px.
- Copy is sentence case, with no exclamation marks, and uses the term "power-up" (UX41–UX43). The list has an accessible name, "Active power-ups".
- docs/ux-guidelines.md is updated for the new patterns (UX27, UX28, UX33, UX36, UX43).

## Notes for the PM
- To see power-ups without waiting 15–20 s, I ran a modified copy of index.html in the browser tab only, through `document.write`. It had shorter spawn delays, no life loss and a debug hook. No file on disk was changed.
- The console showed a 404 for /favicon.ico (FEAT-003 adds a favicon) and a leaderboard API error from the local preview. Neither comes from this change.
- The preview stopped cleanly and listed no changed files.
- The brief also carried background on other requests (deploy, favicon, merging). This review ignored it.
