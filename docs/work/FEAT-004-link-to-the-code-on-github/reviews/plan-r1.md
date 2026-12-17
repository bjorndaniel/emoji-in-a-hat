VERDICT: CHANGES_REQUESTED

# Plan review: FEAT-004 Link to the code on GitHub, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (Plan Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | major | Steps 1 (`color:var(--accent)`), UX considerations | `docs/ux-guidelines.md` UX12 says the gold accent "marks only the primary action and the player's own things: the selected emoji, the player's own leaderboard row, the score and the hat rim". A gold GitHub link is neither of those, and it would compete with Play / Play Again (UX3: one primary action per panel). The plan does not declare this departure and says "No guideline change". | Colour the link with an existing text token: `var(--text-muted)` as the `.hint` lines use, or `var(--text)`. Keep the underline so the link is not shown by colour alone. Keep the accent focus outline, which UX32 allows. Change the AC4 E4.1 test to measure that colour against the lightest backdrop, as UX34 requires (the aurora moves under the glass panel). Or, if gold is wanted, declare the departure and add a step that updates UX12. |
| P2 | major | UX considerations ("no new pattern", "No guideline change") | `index.html` has no `<a>` today, so this is the UI's first text link, which is a new pattern. It also departs from the guidelines as written. (a) UX31 says every control "works with Enter and Space", but a native link does nothing on Space. (b) UX31 exempts focus "on a button or input" from the global shortcuts. The code's `isControl` (index.html:624) covers any element, but the documented rule does not name links. (c) UX21 says "secondary actions are real buttons … never bare text", and nothing says that external navigation is a link. The workflow says a new UI pattern or a departure updates the guidelines in the same item. | Add a step that updates `docs/ux-guidelines.md`: (1) a row or an addition to UX21: navigation to an external site is a native underlined `<a>` in text colour, opens in a new tab with `rel="noopener noreferrer"`, sits below the hints and is not a device hint (UX45); (2) UX31 says "button, link or input", and links keep native keys (Enter activates, Space does not; Safari's default Tab order skips links unless Option+Tab or the "Press Tab to highlight each item" setting is used); (3) a Revisions line. Remove "No guideline change" from the plan. |
| P3 | minor | Security considerations ("No security-model update") | The item depends on D1 (repo made public), and that changes `docs/security-model.md` even though the code change does not. AC5 now covers any GitHub user, not only people with access. T15's stated impact ("internal plans and the security model become public") becomes true through the repository itself, so the open weaknesses become public: T4b explains how to make the rate limiter fail open, and T7 notes that the old `emoji-hat-deployer` subscription-Contributor secret still exists. | Add a step that updates the security model for the public repo: AC5, the T15 impact and a Revisions line. If you keep it out of this item, say which item will do it. |
| P4 | minor | Tests AC3, UX considerations | In Chrome a mouse click focuses the link. When the player comes back to the game tab on Game Over, Enter opens a second GitHub tab and Space does nothing, while the hint says "Press Enter or Space to play again". This matches UX31 (a focused control keeps its keys), but nothing records or tests it. | Add an e2e check: click the link, return to the tab, press Enter and Space, and record the result. Include this behaviour in the UX31 wording from P2. Optional: blur the link after a pointer click (`e.detail > 0`) so the global shortcut works again. That is a small script change and would replace Step 4's "no script change". |
| P5 | nit | Step 1 | `box-sizing:border-box` is already set globally (`*` rule, index.html:23). `:hover { text-decoration:underline }` has no effect while the link is underlined by default. | Drop both, or give hover a visible change. |

## Attacks the plan survived
- CI page-reference check: `.github/scripts/stage-site.sh` `normalize()` skips `https:*` values, so the external `href` does not fail `checks.yml`.
- E3.1: `isControl` (index.html:624) returns true for a focused `<a>`, so the keydown handler (index.html:645) does not call `startGame`.
- E3.3: `showStartScreen` (1129) and `endGame` (1150) focus Play / Play Again explicitly, and the link comes later in DOM order, so neither initial focus nor Tab order changes.
- E2.1: the window `blur` and `visibilitychange` handlers (1211-1212) call `pauseGame`, which returns early outside PLAY and COUNTDOWN, so opening a tab from MENU or OVER changes no state. The score and the name field are untouched.
- E1.3 / E1.4: the link has neither hint class, so the `pointer: coarse` swap does not hide it. The pause screen markup is not touched.
- E4.2: at 320 px the overlay padding is 24 px and the panel padding 28 px, which leaves about 216 px of content width. The 13 px text is about 180 px wide, and `min-height:44px` with inline-block gives a 44 px tall target.
- URL: matches `git remote` (`https://github.com/bjorndaniel/emoji-in-a-hat`).
- Short landscape phones: `.overlay` has `overflow-y:auto` (UX50), so the extra row scrolls and the primary button stays reachable.

## Checked and fine
- Size S (one file, about 20 lines, an existing pattern), security-sensitive `no` and UI-facing `yes` are correct. One work package, which is right.
- `rel="noopener noreferrer"` with `target="_blank"` is enough for the opener risk. There is no input, no data and no dependency.
- The line references in "Context found" match the worktree.
- No coding-guideline conflict: markup and CSS only, no globals, no new constants.

## Notes for the PM
- About P3, before you make the repo public under D1: `docs/security-model.md` and every `docs/work/*` file become public, including the details of the open weaknesses T4b and T7 (T7: the old `AZURE_CREDENTIALS` secret for a subscription-Contributor principal still exists until the README migration is run). The secret itself is not in the repo, but the user may want to run that migration first.
