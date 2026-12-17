# Plan: FEAT-004 Link to the code on GitHub

| | |
|---|---|
| **ID** | FEAT-004 |
| **Type** | FEAT |
| **Status** | implemented 2026-12-17 |
| **Size** | S — one file, about 20 lines, existing patterns |
| **Security-sensitive** | no — static external link with noopener; no input, data or access change |
| **UI-facing** | yes — adds a link to two screens |
| **Opened** | 2026-12-17 |
| **Plan round** | 2 |

## Summary
Add one `<a class="code-link">Check out the code on GitHub</a>` to the start screen (after the device hints) and to the Game Over screen (after the "Press Enter or Space" hint), with `target="_blank" rel="noopener noreferrer"`. A small CSS rule styles it (muted text colour, underline, accent focus outline, 44px tap height).
- `isControl()` (index.html:624) already treats a focused link as a control, so Enter on it never starts the game; `playBtn`/`againBtn` keep initial focus. One small script addition: after a pointer click (`e.detail > 0`) the link blurs, so the global Enter/Space shortcut works again when the player returns to the tab.
- The link is outside the hint classes so it shows on touch and desktop.
- Security: external link, `noopener noreferrer`; no model change. UX: this is the UI's first text link, a new pattern: UX21 and UX31 are updated in `docs/ux-guidelines.md`. Security model: AC5 and T15 updated for the public repo.
- Repo visibility (D1) is changed by the PM outside this item.

## Context found
- `index.html`: `#start-screen` (~355-366), `#gameover-screen` (~369-384), `.hint` CSS (190-195), `:focus-visible` pattern at 295, `isControl` 624, keydown handler ~647.
- `docs/ux-guidelines.md` UX31, UX32, UX34, UX35, UX45. `docs/architecture.md` A5 (single file, no test framework). `docs/security-model.md` AC5, T15, T4b, T7.
- Coding guidelines: `docs/coding-guidelines.md` and `.editorconfig` (2-space indent, as in `index.html`).

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | Link markup, style, docs | S | `index.html`, `docs/ux-guidelines.md`, `docs/security-model.md` | - |

## Steps
### WP1
1. **CSS** — `index.html` near `.hint`: add `.code-link { display:inline-block; margin-top:8px; padding:12px 8px; min-height:44px; font-size:13px; color:var(--text-muted); text-decoration:underline; }` and `.code-link:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }` (UX32). Text colour, not gold (UX12); the underline means it is not identified by colour alone.
2. **Start screen** — after the `hint-coarse` paragraph add `<p><a class="code-link" href="https://github.com/bjorndaniel/emoji-in-a-hat" target="_blank" rel="noopener noreferrer">Check out the code on GitHub</a></p>`.
3. **Game Over screen** — same markup after the "Press Enter or Space" hint.
4. **Script** — in the script section add a click listener on `.code-link` elements: `if (e.detail > 0) link.blur()`. Keyboard activation (`detail` 0) keeps focus.
5. **UX guidelines** — `docs/ux-guidelines.md`: add to UX21 that navigation to an external site is a native underlined `<a>` in text colour, opens in a new tab with `rel="noopener noreferrer"`, sits below the hints and is not a device hint (UX45). UX31: "button, link or input"; links keep native keys (Enter activates, Space does not; Safari's default Tab order skips links unless Option+Tab or its setting is used), and a pointer click blurs the link so the global shortcuts work again. Add a Revisions line for FEAT-004.
6. **Security model** — `docs/security-model.md`: AC5 now covers any GitHub user (repo public, D1); T15 impact: the repo itself is public, so `docs/` and open weaknesses (T4b, T7) are readable; Revisions line for FEAT-004.
7. Do not touch the pause screen or HUD.

## Tests
No test framework (A5): checks are browser-driven (Playwright script, as in earlier items' reports).
| AC | Test | Type | WP |
|----|------|------|----|
| AC1 E1.1 | Start menu: link exists with the href, DOM-after the hint paragraphs; desktop and touch emulation both show it | e2e | WP1 |
| AC1 E1.2, E1.3 | Game Over: link after "Press Enter or Space..." hint; visible with `pointer: coarse` | e2e | WP1 |
| AC1 E1.4 | Pause screen and HUD contain no `.code-link` | e2e | WP1 |
| AC2 E2.1 | Click link on unsaved Game Over: popup opens to github.com URL; original page still on Game Over, same score, name input kept | e2e | WP1 |
| AC2 E2.2 | Both links have `target="_blank"`, `rel` contains noopener and noreferrer | e2e | WP1 |
| AC3 E3.1 | Tab to link, press Enter: popup opens; state stays MENU / OVER, game not started | e2e | WP1 |
| AC3 E3.2 | Focus on body, Enter/Space on menu starts the game | e2e | WP1 |
| AC3 E3.3 | Menu and Game Over open with `document.activeElement` = Play / Play again | e2e | WP1 |
| AC3 (focus) | Click link, return to tab: Enter/Space on Game Over restarts (link blurred); Tab to link then Enter opens a tab and Space does nothing; result recorded | e2e | WP1 |
| AC4 E4.1 | Computed link colour (`--text-muted`) contrast >= 4.5:1 against the lightest aurora backdrop (UX34); focused outline >= 2px | e2e | WP1 |
| AC4 E4.2 | At 320 px width: no horizontal scroll, link box height >= 44 | e2e | WP1 |

## Security considerations
Client-only. Crosses no trust boundary in `docs/security-model.md`; the only outward step is a user click to a fixed, hard-coded https URL. `rel="noopener noreferrer"` stops `window.opener` access and referrer leak. No input, secrets, data or new dependency. Security model updated for the public repo (step 6): not by the code, but by D1.

## UX considerations
Screens: start menu and Game Over (no loading, empty or error states added). UX31: link is in Tab order after the primary buttons; focus not stolen; global Enter/Space ignores it. UX12: link is muted text, not gold, so it does not compete with Play. UX32: accent focus outline. UX34: contrast measured on the lightest backdrop. UX35: 44px tall target. UX45: not a device hint, so shown on both. Text: "Check out the code on GitHub". UX21 and UX31 updated (step 5).

## Risks
Link 404s until the repo is made public (PM action). Making it public exposes `docs/` and open weaknesses T7 (old deployer secret); the user may want the README migration first. Rollback: revert the commit.

## Revisions
- P1: link uses `--text-muted`, underline; E4.1 on lightest backdrop.
- P2: step 5 updates UX21 and UX31; "no guideline change" removed.
- P3: step 6 updates the security model.
- P4: step 4 blurs after a pointer click; e2e test added.
- P5: dropped `box-sizing` and hover rule.
