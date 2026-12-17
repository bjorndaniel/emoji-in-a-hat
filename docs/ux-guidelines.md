# UX guidelines: Emoji in a Hat

**Last updated:** 2026-12-16, by CHORE-003 (Isabelle)

## Product and users
Casual players of a single-screen arcade game, on phones (touch, portrait first) and desktops (mouse or keyboard). Sessions are short and players are often distracted. Top tasks, in order: play a round, enter a name to save a score, view the leaderboard. (D2)

## Sources
| Source | Where | Decides |
|--------|-------|---------|
| User decisions D1-D5 (CHORE-003) | `docs/work/CHORE-003-ux-guidelines/status.md` | Devices, top tasks, WCAG 2.2 AA, English, playful tone (D2); the game keeps its own palette, and the dark-only theme, typography and plain layout come from bjorndaniel.se (D1, D3); no web-font download (D4); pause is planned (D5) |
| bjorndaniel.se | https://bjorndaniel.se (Vuetify, dark theme) | Dark only, plain and uncluttered layout, Roboto, white text with 70% white for secondary text, sentence-case headings, little decoration. Not its neutral grey palette (D3) |
| The game's UI | `index.html` `<style>` (`:root` tokens `--glass`, `--glass-border`, `--accent`, plus inline colour literals) | Palette (purple aurora, gold-to-pink accent, glass panels), buttons, HUD, leaderboard and state patterns |
| Team default rules | `.devagents/ux-defaults.md`, WCAG 2.2 AA, web platform conventions | Everything the sources above leave open |

## Principles
| ID | Guideline | Source |
|----|-----------|--------|
| UX1 | The start screen is home. **Play** is its one primary action and works at once: a sensible default (Random) is preselected, so one tap, click, Enter or Space starts a round. | D2, code |
| UX2 | A round never depends on the network. The game is fully playable offline. Leaderboard loading and score saving degrade to a visible, plain message (CG23). | code, CG23 |
| UX3 | Dark and uncluttered, like bjorndaniel.se: one panel per screen, one primary action per panel, no extra chrome. Colour comes from the game's own palette: the emoji, the purple aurora and one warm accent (UX12, UX13). | D1, D3 |
| UX4 | Playful, not noisy. Delight comes from emoji, short animations and cheerful short copy, never at the cost of reading, control or accessibility. | D2, default rules |
| UX5 | Keep what the player gave: the name (`eih_name`), the best score (`eih_best`) and the chosen emoji carry over between rounds. | code, A24, default rules |
| UX6 | The player is in control of a round: they can pause it, resume it and end it at any time, and the game never runs on while they cannot see it (UX29). | D5, default rules |

## Look
| ID | Guideline | Source |
|----|-----------|--------|
| UX10 | Dark theme only, with no light mode. Declare `color-scheme: dark` so that native controls and scrollbars render dark. This departs from the default rule "adapt to light and dark mode" on purpose. | D1, D3 (the site is dark only) |
| UX11 | Colours are CSS custom properties in `index.html` `:root`. New UI uses them and adds no new literal colours. When a change touches a style that uses a literal (`#ffd86f` gold, `#ff8ad8` pink, `#2a1840` text on accent, `#fff` text, the backdrop gradient `#24243e`/`#302b63`/`#0f0c29`, `rgba(255,60,90,…)` damage flash), it moves that literal to a token. Text and tint tokens: `--text` (white), `--text-muted` (70% white) and `--shade` (the backdrop's `#0f0c29` at 60%). Canvas drawing may keep inline colours. | code, CG16 |
| UX12 | The accent is the gold-to-pink gradient (`#ffd86f` → `#ff8ad8`) with dark text `#2a1840`. It marks only the primary action and the player's own things: the selected emoji, the player's own leaderboard row, the score and the hat rim. | code, D3 |
| UX13 | The backdrop is the dark purple gradient with the slow aurora (`.aurora`). Screens add no other backgrounds. Panels and HUD pills are glass: `--glass` fill, `--glass-border` 1px border, blur, over the `--shade` tint (`--glass` on top of `--shade`), which keeps UX34 contrast over the brightest aurora. The site's neutral greys are not used. | code, D3 |
| UX14 | One font stack, Roboto first as on the site, with no web-font download and no self-hosted font files: `Roboto, "Segoe UI", system-ui, -apple-system, sans-serif`. Roboto shows where the device has it; elsewhere the system font does. Form controls inherit it (`font: inherit`). Body text is at least 15px. Uppercase, letter-spaced 12-13px text is used only for section labels. Gradient text is used only for the screen title (h1) and the final score. | D1, D4, code |
| UX15 | Shapes reuse the existing radii: 28px for panels, 14-16px for buttons and inputs, 12px for list rows. Spacing reuses the existing values (4-32px). Shadows stay soft, as in `.panel` and `.btn`. | code |
| UX16 | Icons in the page are emoji rendered as text. No icon fonts and no image icons in the page. The app icon set at the repo root (`icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `manifest.json`) is the only image asset. | code, FEAT-003 |

## Components and patterns
| ID | Guideline | Source |
|----|-----------|--------|
| UX20 | Screens are full-screen `.overlay` elements, each with one centred `.panel` (max 540px). Only one overlay is visible at a time. During play only the canvas and the HUD show. A new screen (for example pause or a full leaderboard) uses the same overlay and panel. | code |
| UX21 | Buttons: one primary `.btn` per panel (full width, accent gradient, verb label, optional leading symbol such as `▶ Play`). Secondary actions are real buttons with lower emphasis (glass fill and border), never bare text. Clickable things look clickable, and decoration does not. A text link to an external site is a native underlined `<a class="code-link">` in the muted text colour (not gold), opens in a new tab with `rel="noopener noreferrer"`, sits below the hints and is not a device hint (UX45), so it shows on touch and desktop. | code, default rules |
| UX22 | Single-choice grids (the emoji picker) are buttons in a grid. The selected item shows an accent border and fill and exposes its state with `aria-pressed="true"`. One option is always selected by default. | code, WCAG 4.1.2 |
| UX23 | Forms: every input has a visible label or an `aria-label`, not only a placeholder. The name field keeps `maxlength="16"`, which matches the server (CG15). Enter submits. The value is remembered (A24). An empty name becomes `Anon` without an error. Any validation message sits next to its field and keeps what the player typed. | code, CG15, default rules |
| UX24 | Async actions show their state on the button that started them: disabled with a progress label while working (`Saving…`), a success label afterwards (`Saved ✓`), and on failure the button is enabled again as `Retry`, with a message that says what failed and what to do. | code, default rules |
| UX25 | The leaderboard is an ordered list: 🥇🥈🥉 for the top three, numbers after that. Long names are cut with an ellipsis. It has a loading state (`Loading…`), an empty state that invites action (`No scores yet — be the first!`) and an offline or error state. The player's own row is marked by the accent and by something other than colour (for example "you"). | code, WCAG 1.4.1 |
| UX26 | Feedback is inline in the panel it concerns. No `alert()`, no modal dialogs and no toasts. The game has no destructive actions. A future one (for example resetting the best score) gets undo, or a confirmation that names its consequence. | default rules |
| UX27 | Every game event has visible feedback that is not colour alone. A catch shows a burst, a "+1" (or "+2" with double points) and a score bump. Catching a power-up shows its label. A miss shows a flash, and a ❤️ turns 🖤. A new best shows 🏆. | code |
| UX28 | The HUD sits in the top corners and shows only what the player needs during play: score, lives, a pause button (UX29) and, under the score, the active power-ups with their seconds left. Apart from that button it does not respond to pointer input. | code, D5 |
| UX29 | Pause. During play, Escape or P pauses, and so does a ⏸ button in the HUD for touch players (`aria-label="Pause"`, target per UX35). The game also pauses itself when the tab is hidden (`visibilitychange`) or the window loses focus. Pausing freezes the round, its timers and falling emoji, and opens a pause overlay (UX20) with **Resume** as the primary action and **End round** as the secondary one. Resume is always the player's choice, never automatic: Resume, Escape or P start a 3-2-1 countdown (about 1.5 s, shown over the frozen round and announced politely), then the round continues; Escape, P or a hidden tab during the countdown pause again. End round finishes it as if the last life were lost and shows the game-over screen with the score so far, so it can still be saved; this needs no confirmation because nothing is lost. | D5, default rules |

## Accessibility
| ID | Guideline | Source |
|----|-----------|--------|
| UX30 | The target is WCAG 2.2 AA for all overlays and the HUD. Gameplay is real-time, so its timing is essential (2.2.1 exception), but it must be playable with the keyboard alone (← → / A D), with touch (drag) and with a mouse (move). Pause (UX29) lets any player stop the clock. | D2, D5, code |
| UX31 | Every control (button, link or input) is reachable with Tab and works with Enter and Space; links keep their native keys (Enter activates, Space does not), and Safari skips links in Tab order unless its setting or Option+Tab is used. A pointer click on a link blurs it, so the global shortcuts work again on return to the game. Global shortcuts (Enter or Space to start or restart, Escape or P to pause and resume) act only when focus is not on a button, link or input, so they never take over a focused control; Escape and P also work when focus is on a pause control (the ⏸ button, Resume, End round). When an overlay opens, focus moves to its primary button. | WCAG 2.1.1, 2.4.3, default rules |
| UX32 | Focus is always visible: the browser default, or a custom outline at least 2px wide in the accent colour with an offset. Never `outline: none` without an equally visible replacement. | WCAG 2.4.7, 2.4.11 |
| UX33 | Every control and status has an accessible name. Emoji-only buttons rely on the emoji's name or get an `aria-label`. Lives have a text equivalent (for example `aria-label="Lives: 2 of 3"`). The game-over result is announced: focus lands in the panel and the heading and score are readable. Individual catches are not announced. Power-up start, restart and end are announced politely (for example "Bigger hat for 8 seconds"); per-second changes are not. | WCAG 1.1.1, 4.1.2 |
| UX34 | Contrast: text is at least 4.5:1 (3:1 for text 24px and up, or 18.66px bold and up), and control boundaries and focus indicators are at least 3:1. Measure against the lightest backdrop the element can sit on, because the aurora moves, and count opacity. Placeholder text counts. Muted text on panels never goes below the site's 70% white, and only if it still passes. | WCAG 1.4.3, 1.4.11, D1 |
| UX35 | Touch targets are at least 44×44 CSS px for new controls, and never below 24×24 px. The whole visible control is clickable. | WCAG 2.5.8, default rules |
| UX36 | Respect `prefers-reduced-motion: reduce`: stop the aurora drift, the panel pop and hover lifts, and soften the damage flash. The power-up badge pulse stops. Gameplay motion stays, because it is essential. Nothing flashes more than 3 times a second. | WCAG 2.3.1, 2.3.3 (best practice), default rules |
| UX37 | The page allows zoom. Gesture blocking stays on the canvas only (`touch-action: none`), not in the viewport meta. | WCAG 1.4.4 |
| UX38 | `<html lang="en">`, with real headings (one h1 per overlay) and native elements (`button`, `input`, `ol`) instead of ARIA re-creations. | WCAG 3.1.1, 1.3.1 |

## Content and language
| ID | Guideline | Source |
|----|-----------|--------|
| UX40 | English only. Text lives inline in `index.html`, with no translation mechanism. | D2, code |
| UX41 | Tone: playful, warm, short. At most one emoji per message, as seasoning. Few exclamation marks. Talk to the player as "you". Never "user". | D2, code |
| UX42 | Sentence case for new headings, labels, buttons and messages, as on bjorndaniel.se. The game's name "Emoji in a Hat" is a proper name. The existing "Game Over" and "Play Again" may stay as genre phrases. | D1, code |
| UX43 | Terms: emoji (plural "emojis"), hat, catch, power-up, score, best, lives, round, pause, resume, leaderboard, name. Use the same word for the same thing everywhere. | code, D5 |
| UX44 | Errors say what failed and what the player can do, in plain words: no status codes, no hosting or backend terms, no blame. Example: "Couldn't save your score. Check your connection and tap Retry." Waits are said in words ("Try again in 1 minute"). | default rules |
| UX45 | Control hints match the device: "Drag to move the hat" on touch (`pointer: coarse`), keys and mouse on desktop. Implemented with `.hint-fine` and `.hint-coarse`; a new hint that names keys uses `hint-fine`. | default rules |

## Layout and platforms
| ID | Guideline | Source |
|----|-----------|--------|
| UX50 | Mobile first and fluid, from 320px wide up to large desktops, with no fixed breakpoints: a centred panel of at most 540px and type sized with `clamp()`. An overlay taller than the viewport (a short or landscape phone) scrolls, and its primary action stays reachable. | code, D2 |
| UX51 | Supported browsers are current evergreen browsers: Chrome, Edge, Firefox, Safari on desktop and iOS, and Chrome on Android (CG38). | CG38 |
| UX52 | The HUD and the panels respect notch safe areas (`env(safe-area-inset-*)`). | platform conventions |
| UX53 | Follow web conventions: standard HTML controls, standard keys (Tab, Enter, Space; Escape pauses and resumes a round (UX29) and closes or leaves any other overlay that needs it), and no custom widgets that replace native behaviour. | default rules, D5 |

## Open questions
1. **Where the current UI departs from these guidelines.** For later items; this item changes no code:
   - The game-over result (heading and score) is not announced as a whole when the screen opens; only focus moves to Play Again (UX33).

## Revisions
- 2026-12-16 CHORE-003: first version, with the user's answers D3 (keep the game's palette; dark-only theme, typography and plain layout from bjorndaniel.se), D4 (no web-font download) and D5 (pause planned: UX6, UX29, and pause in UX28, UX30, UX31, UX43, UX53). UX29 adds a HUD pause button so touch players, who have no Escape or P, can pause too, and makes End round go to game over with the score so far, so ending a round loses nothing and needs no confirmation.
- 2026-12-16 BUG-001: keyboard and screen reader access built. Removed the open questions it resolves (key handler, Play Again, name field, picker, own row, lives); added `--accent` and an open question for announcing the game-over result.
- 2026-12-16 BUG-002: zoom, reduced motion, contrast (`--shade` tint under panels and HUD pills, `--text-muted`), scrolling overlays, UX14 font stack, device hints and plain messages built. Removed the open questions it resolves.
- 2026-12-16 FEAT-001: pause is built (UX29: Escape, P, ⏸ button, hidden tab or lost focus; Resume with a 3-2-1 countdown; End round to game over). UX31: Escape and P also work from the pause controls. Open question on pause removed.
- 2026-12-16 FEAT-002: power-ups built (UX27, UX28, UX33, UX36, UX43 extended for power-up feedback, HUD pills, announcements, reduced motion and the term "power-up").
- 2026-12-17 FEAT-003: app icon and favicon built. UX16 allows the app icon set at the repo root as the only image asset.
- 2026-12-17 FEAT-004: GitHub link on the start menu and Game Over screen. UX21 covers text links to external sites; UX31 covers links, and a pointer click blurs them.
