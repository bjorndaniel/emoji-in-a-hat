# Plan: BUG-002 Zoom, motion, contrast and small screens

| | |
|---|---|
| **ID** | BUG-002 |
| **Type** | BUG |
| **Status** | implemented 2026-12-16 |
| **Size** | M — seven separate fixes (CSS, markup, script, copy) in `index.html`, one of them a measured contrast change |
| **Security-sensitive** | yes — the save-error path renders an API response value (`retryAfter`) into `innerHTML` across TB3; this item replaces it with constant text via `textContent` |
| **UI-facing** | yes — changes look, layout, motion, hints and messages of both screens and the HUD |
| **Opened** | 2026-12-16 |
| **Plan round** | 1 |

## Summary
All fixes are in `index.html`, CSS-first, with no new dependency.
- **Notable look change (AC3):** today even pure white text is not enough on the brightest aurora spots behind a panel. Measured in Edge across the drift cycle, the lightest panel backdrop is `rgb(143,73,135)`, where 70% white gives 3.86:1 and the title's red stop gives 2.03:1. Raising text opacity alone cannot meet AC3, so panels and HUD pills get a dark tint under their glass (`--shade`: the backdrop's own `#0f0c29` at 50%). The palette stays the same. Panels look darker, and less aurora shows through them. Measured with the tint: lightest `rgb(98,55,103)`, and every text passes. Muted text moves to a `--text-muted` token at the site's 70% white.
- Zoom: drop `maximum-scale`/`user-scalable` from the viewport meta. The canvas keeps `touch-action: none`.
- Reduced motion: one `@media` block stops the aurora, the panel pop and the hover lifts. A `matchMedia` check softens the damage flash.
- Short screens: overlays scroll (`overflow-y: auto`, panel centred with auto margins, so its top is never cut off). The page itself still does not scroll.
- Fonts: the UX14 stack on `body`, plus `button, input { font: inherit }`.
- Hints: `.hint-fine` and `.hint-coarse` are swapped by `@media (pointer: coarse)`.
- Messages: plain wording. The 429 message becomes "Try again in 1 minute", in constant text.
- WP1 only. It updates `docs/ux-guidelines.md` (UX11, UX13, UX45, open questions) and one README line. It builds after BUG-001 (D1).

## Context found
- `index.html`: viewport meta (line 5); `html, body` (`overflow: hidden`, font, `color: #fff`, 15-23); `#game` `touch-action: none` (30-35); `.aurora` drift (46-59); `.overlay`/`.panel`/`pop` (62-90); `.btn`/`.emoji-btn` hover lifts (135, 166); `.hint` 0.6 (169-173); `.stat small` 0.65 (200); `.name-row input` (218-228); `.lb-title` 0.6, `.lb-empty` 0.55 (242, 258); hints (279, 297); `loseLife()` sets `flash = 0.5` (644); `render()` draws the flash at `flash * 0.4` (665-668); `loadLeaderboard()` (757-766), `submitScore()` 429 and catch (779-796). Line numbers are from the base commit. BUG-001 changes this file first, so steps name selectors and functions.
- `docs/ux-guidelines.md`: UX11 (tokens; a touched style moves its literals to tokens; the canvas may keep inline colours), UX13 (glass panels), UX14, UX24, UX26 (inline feedback), UX34, UX36, UX37, UX44, UX45, UX50, UX10 (`color-scheme: dark`, so the new overlay scrollbars render dark). The "Open questions" list holds the departures this item fixes.
- `docs/architecture.md`: A3 (single `index.html`, no build), A5 (no tests), A24.
- `docs/coding-guidelines.md`: CG12, CG13, CG14 (the three `lb-empty` writes become one helper), CG16 (flash peaks as named constants), CG23, CG32 (no data in `innerHTML`), CG38 (evergreen browsers), CG50 and CG51 (manual checks), CG60, CG62, CG20a. `.editorconfig`: LF, 2 spaces.
- `api/src/functions/scores.js:45-46`: `retryAfter` is at most 60 s (`RL_WINDOW_MS`), so "1 minute" is always a true upper bound.
- `README.md:40` says the UI shows "offline".
- Decisions: D1 (build order BUG-001, BUG-002, FEAT-001). From CHORE-003: D4 (no font download).

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | All ACs, plus the doc updates | M | `index.html`, `docs/ux-guidelines.md`, `README.md` | BUG-001 merged (D1) |

## Steps
### WP1
1. **Tokens and theme** — `index.html` `:root`: add `color-scheme: dark`, `--text: #fff`, `--text-muted: rgba(255, 255, 255, 0.7)` and `--shade: rgba(15, 12, 41, 0.5)`. `html, body` uses `color: var(--text)` (UX11: a touched style moves its literal).
2. **AC1 zoom** — viewport meta becomes `width=device-width, initial-scale=1.0`. `#game` keeps `touch-action: none`. Add no `touch-action` anywhere else.
3. **AC2 reduced motion (CSS)** — at the end of `<style>`, add `@media (prefers-reduced-motion: reduce)`. In it: `.aurora span` and `.panel`, `#gameover-emoji` get `animation: none`. `.btn:hover` and `.emoji-btn:hover:not(.selected)` get `transform: none`, so a selected emoji keeps its scale. Colour and fill changes on hover stay, and so does `.btn:active`.
4. **AC2 damage flash (JS)** — in the section of `render()`, cache `const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")`. Read it live through `.matches`, so an OS toggle mid-session applies. Add constants `FLASH_ALPHA = 0.4` (today's) and `FLASH_ALPHA_REDUCED = 0.15`. Add a small `flashAlpha(level, reduced)`, which takes its inputs as parameters (CG50), and use it in `render()`. Duration and colour stay the same. `loseLife()` is unchanged.
5. **AC3 contrast** — `.panel` and `.stat` get `background: linear-gradient(var(--glass), var(--glass)), var(--shade);`, which puts the glass over the tint. `.hint`, `.lb-title`, `.lb-empty` and `.stat small` drop their `opacity` and use `color: var(--text-muted)`. Add a new rule `.name-row input::placeholder { color: var(--text-muted); opacity: 1; }`. `opacity: 1` is there because Firefox's default placeholder style dims it. Text that already passes with the tint keeps its value: `.subtitle` 0.8, `.label` 0.7, `.best` 0.75, `.lb .rank` 0.8. If the Tester's measurement (Tests, AC3) finds anything below its threshold, raise the alpha of `--shade` in steps of 0.05, up to 0.6. Do not change text colours.
6. **AC4 scrolling overlays** — `.overlay`: `overflow-y: auto` and `justify-content: flex-start`. `.panel`: `margin-block: auto`. This centres the panel when it fits, and when it is too tall its top stays reachable, which `justify-content: center` does not allow. Leave `html, body { overflow: hidden }` as it is (E4.3).
7. **AC5 fonts** — `html, body` font-family becomes `Roboto, "Segoe UI", system-ui, -apple-system, sans-serif`. After the `*` reset, add `button, input { font: inherit; }`. The class rules (`.btn`, `.emoji-btn`, `.name-row input/button`) are more specific, so they keep their own sizes and weights.
8. **AC6 device hints** — on the start screen, split the hint into `<p class="hint hint-fine">` (today's keys-and-mouse text) and `<p class="hint hint-coarse">Drag to move the hat</p>`. Every game-over hint that names keys gets `hint-fine`, whatever wording BUG-001 leaves there. CSS: `.hint-coarse { display: none; }`, and in `@media (pointer: coarse)`, `.hint-fine { display: none; }` and `.hint-coarse { display: block; }`.
9. **AC7 messages** — in the Leaderboard / backend section, add `renderLbMessage(text)`. It builds one `li.lb-empty` with `textContent` and calls `lbEl.replaceChildren(li)`. Use it for "Loading…" in `loadLeaderboard()`, the empty state, and the errors:
   - `loadLeaderboard()` catch: "Leaderboard unavailable right now."
   - `submitScore()` catch: "Couldn't save your score. Check your connection and tap Retry."
   - 429: "Too many saves in a row. Try again in 1 minute." This drops the `res.json()`/`retryAfter` read, which is then unused (CG14). The window is at most 60 s.

   The button states (`Saving…`, `Retry`, `Saved ✓`) stay as they are. The `/* why */` comment on the swallowing catches stays or is added (CG20).
10. **Docs** — `docs/ux-guidelines.md`:
    - UX11: add the three tokens to the token list.
    - UX13: panels and HUD pills are `--glass` over the `--shade` tint, which keeps UX34 contrast over the brightest aurora.
    - UX45: implemented with `.hint-fine` and `.hint-coarse`. New hints that name keys use `hint-fine`.
    - Open questions: remove the zoom, reduced-motion, muted-contrast, offline-message, overflow, Arial and hint bullets.
    - Revisions: add a line for BUG-002.

    `README.md:40`: "offline" becomes "Leaderboard unavailable right now.".

## Tests
There are no automated tests (A5, CG50), so the Tester runs these by hand and records them (CG51), in Chrome or Edge DevTools. The tools: device emulation, Rendering → "Emulate CSS media feature prefers-reduced-motion", and the device toolbar for `pointer: coarse`. For AC7, the Tester also writes a throwaway Node `http` stub, in their scratch space and never committed. It serves `index.html` and answers `/api/scores` (GET `[]`, POST `{rowKey, top}`), with a switch that makes it fail or return 429.

| AC | Test | Type | WP |
|----|------|------|----|
| AC1 | E1.1: view source → meta is `width=device-width, initial-scale=1.0` | manual | WP1 |
| AC1 | E1.2: phone (or emulated touch), pinch on the start panel → the page zooms | manual | WP1 |
| AC1 | E1.3: during a round, drag on the canvas → the hat follows, and the page neither scrolls nor zooms | manual | WP1 |
| AC2 | E2.1: reduced motion on → the aurora is still, the panel appears without pop, hovering Play and an emoji does not lift | manual | WP1 |
| AC2 | E2.2: reduced on vs off, let an emoji fall → the flash peaks at alpha 0.075 (0.5 × 0.15) vs 0.2 (0.5 × 0.4); visibly softer | manual | WP1 |
| AC2 | E2.3 / E2.4: reduced on → emoji fall and the hat moves as before; reduced off → aurora, pop, hover lifts and flash as at base commit | manual | WP1 |
| AC3 | E3.1 / E3.2 and all text: hide the panel contents (`.panel * { visibility: hidden }`, injected into a copy), pin the aurora at drift phases 0, 2, … 16 s (`animation-play-state: paused` + negative delays), screenshot at 320×480, 390×844 and 1280×800, and take the lightest pixel behind the panel and behind the score pill. Compute contrast for: `--text-muted` on panel, `.lb li` row and input fill (≥ 4.5); white, gold `.sc` on row and on `.me` row (≥ 4.5); h1 stops `#ffd86f #fc6262 #ff8ad8 #6fb1ff` and `.final-score` (≥ 3). Planner's run with the tint: panel lightest `rgb(98,55,103)`: muted 5.49, title red 3.12, `.me` gold 4.55; HUD pill lightest `rgb(105,57,103)`: white 8.82 | manual | WP1 |
| AC4 | E4.1: 320×480, finish a round with 10 leaderboard rows → the panel scrolls, its top is visible at scroll 0, and Save and Play Again can be reached and pressed | manual | WP1 |
| AC4 | E4.2: 390×844 start screen → no scrollbar, panel centred as at base commit | manual | WP1 |
| AC4 | E4.3: during a round at 320×480, swipe or wheel → nothing scrolls | manual | WP1 |
| AC5 | E5.1: computed `font-family` of `#name-input`, Save, Play, Play Again and an emoji button is the UX14 stack; none render Arial | manual | WP1 |
| AC6 | E6.1 / E6.3: `pointer: coarse` → start shows only "Drag to move the hat"; game over shows no key hint. E6.2: mouse → start shows the key hint, as today | manual | WP1 |
| AC7 | E7.1: stub GET fails → "Leaderboard unavailable right now." | manual | WP1 |
| AC7 | E7.2: stub POST fails → the message from step 9, and the button is enabled as "Retry" | manual | WP1 |
| AC7 | E7.3: then switch the stub to succeed, press Retry → the list re-renders and the button shows "Saved ✓" | manual | WP1 |
| AC7 | Extra: stub POST returns 429 → "Too many saves in a row. Try again in 1 minute.", Retry enabled; no API (file://) → load message as in E7.1 | manual | WP1 |

## Security considerations
- TB3 (API response → DOM): the 429 branch today puts `secs` from the response into `innerHTML` (CG32 violation). Every status message becomes constant text written with `textContent`. Leaderboard rows keep `escapeHtml` and are unchanged. T3 risk goes down, and the security model needs no update: its line references to `index.html` are approximate, and no boundary, actor or threat changes.
- No new input, network call, authn/authz, secret, storage key or dependency.
- Zoom and font changes request nothing from a third party (D4).

## UX considerations
- Screens: start, game over, and the HUD. The states that change:
  - Loading and empty: wording unchanged, now rendered with `textContent`.
  - Error: new wording (UX44).
  - 429: a wait said in words.
  - Success: unchanged (UX24).
  - Disabled: the "Saving…" and "Saved ✓" buttons keep `opacity: 0.6`. Inactive controls are exempt from WCAG 1.4.3.
- Follows UX10, UX11, UX14, UX34, UX36, UX37, UX44, UX45 and UX50. Copy is in sentence case (UX42) with no emoji (UX41).
- Gameplay feedback stays animated even with reduced motion: the score bump, catch bursts and "+1" (UX27). UX36 lists only the aurora, the pop, the hover lifts and the flash.
- Departure (declared in Summary): the panel and HUD glass gets the `--shade` tint. UX13 is updated in step 10.

## Risks and rollback
- The measured contrast margins are thin (title red stop 3.12, `.me` gold 4.55) and come from one engine. Step 5 lets `--shade` go up to 0.6 without a new plan.
- BUG-001 edits the same markup (hints, Play Again, focus). Build this item on top of merged BUG-001 (D1). Step 8 covers any key hint it leaves.
- `margin-block: auto` centring: if a later overlay adds siblings next to `.panel`, they stack at the top. Only one panel per overlay (UX20).
- Rollback: revert the item's commit. There is no data or API change.

## Out of scope
- Font sizes below 15px (`.hint` 13px, `.lb-empty` 14px, `.stat small` 11px; UX14). These are a separate item.
- Canvas text font (`render` floats use `'Segoe UI'`).
- Safe areas (UX52), focus and keyboard (BUG-001), pause (FEAT-001).

## Revisions
