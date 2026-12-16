VERDICT: CHANGES_REQUESTED

# QA review: BUG-002 Zoom, motion, contrast and small screens, round 2

**Reviewed:** diff vs base_commit f179bca + untracked files (whole change: no earlier QA round)
**Reviewer:** GLaDOS (QA Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | major | `index.html:836` (`loadLeaderboard` catch), `index.html:873` (`submitScore` catch) | Plan step 9 says "The `/* why */` comment on the swallowing catches stays or is added (CG20)". Neither bare `catch {` has a comment. Both catches swallow the error on purpose and show a UI message. CG20 is a `must` rule. The implementation notes do not record this as a deviation. Evidence: `grep -n "} catch" index.html` finds only these two lines, and neither has a comment on or above it. | Add a short why-comment to each catch, for example `// Fail soft: the game stays playable without the API (CG23); the player sees the message.` Change nothing else. |
| Q2 | minor | Plan Tests row AC1 E1.2 (`test-report.md` round 1, AC1 row) | The planned "pinch on the start panel → the page zooms" test was never run. The test report marks AC1 as pass on meta-tag and CSS evidence only. I could not run it either. In Chrome 159 with mobile emulation, `Input.synthesizePinchGesture` leaves `visualViewport.scale` at 1 even on a control page that allows zoom, so the emulator cannot pinch. The gap comes from the environment, not from the code. | Before merge, the user or Tester checks on a real phone that pinch on the start panel zooms the page. Otherwise the PM records E1.2 as unverified. |

## QA evidence
Assurance: standard. The project declined the quality tools (`.devagents/config.json` `"declined": ["quality-tools"]`), and there are no automated tests (A5, CG50).

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| 1 Tokens, theme | `index.html:13-16` (`--text`, `--text-muted`, `--shade` 0.6, `color-scheme: dark`), `:26` `color: var(--text)` | done |
| 2 AC1 zoom | `index.html:5` meta; `#game` `touch-action: none` at `:40` is the only `touch-action` | done |
| 3 AC2 reduced motion CSS | `index.html:285-289` | done |
| 4 AC2 flash JS | `index.html:698-704` (constants, `reducedMotion`, `flashAlpha(level, reduced)`), `:718` | done |
| 5 AC3 contrast | `.panel` `:85`, `.stat` `:205`, `.hint` `:188`, `.stat small` `:217`, `.lb-title` `:261`, `.lb-empty` `:278`, placeholder `:245`; `--shade` 0.6 is inside the plan's allowed range (impl round 2, T1) | done |
| 6 AC4 overlays scroll | `.overlay` `:75-76`, `.panel` `margin-block: auto` `:84`; `html, body` still `overflow: hidden` | done |
| 7 AC5 fonts | `index.html:19`, `:25` | done |
| 8 AC6 hints | markup `:310-311`, `:330`; CSS `:190`, `:280-283` | done |
| 9 AC7 messages | `renderLbMessage` `:803-809`; used at `:813`, `:831`, `:837`, `:863`, `:876`; `retryAfter` read removed | done except the CG20 comments (Q1) |
| 10 Docs | `docs/ux-guidelines.md` UX11, UX13, UX45, open questions, Revisions; `README.md:40` | done |
| unplanned `.name-row input` `min-width: 0` | `index.html:237` | plan-review P1, folded in by the PM and recorded in WP1.md; fine |
| unplanned `.name-row input` `color: var(--text)` | `index.html:240` | harmless; follows UX11 (a touched style moves its literal) |
| Tests AC1 E1.1 | test-report r1 (meta read) | done |
| Tests AC1 E1.2 | not run (pinch cannot be emulated) | missing (Q2) |
| Tests AC1 E1.3 | Tester checked computed `touch-action` only. I ran it: emulated touch drag on the canvas mid-round → 10 `pointermove` events reached the canvas, last x 80, `visualViewport.scale` 1, `scrollY` 0 | done (by QA) |
| Tests AC2 E2.1-E2.4 | test-report r1 (flash peak 0.181 vs 0.068) | done |
| Tests AC3 | test-report r1 and r2 (18 phases, 5-6 viewports, Chrome and Firefox; T1 closed at 0.6) | done |
| Tests AC4 E4.1-E4.3 | test-report r1 | done |
| Tests AC5 E5.1 | test-report r1 (computed font-family of all 6 controls) | done |
| Tests AC6 E6.1-E6.3 | test-report r1 | done |
| Tests AC7 E7.1-E7.3, 429, file:// | test-report r1 (stub, plus the 429 `retryAfter` XSS probe) | done |
| WP ownership | `index.html`, `docs/ux-guidelines.md`, `README.md` → WP1; `docs/work/TRACKER.md` → PM | fine |

### Coverage and CRAP
No coverage tool in this project. `quality` is declined, and there is no test suite to measure.

### Mutation testing
Not run: no mutation framework is set up (quality tools declined), and there are no automated tests to kill mutants.

### Breaks
Not run, and no breaks file written. The project has no automated tests, so there is no test command for `breaks` to run and no break could be caught. The manual verification for each AC is the Tester's (test-report r1/r2), plus my E1.3 drag check above. The scratch Playwright scripts are outside the worktree, in `C:\Users\elici\AppData\Local\Temp\claude\s\279990285644\scratchpad\qa\`.

Recheck: review

## Checked and fine
- Reduced motion: `.emoji-btn:hover:not(.selected)` leaves the selected emoji's `scale(1.06)` alone, and `.btn:active` and gameplay feedback (`#score-val`) still animate, as the plan says.
- `button, input { font: inherit }` sits after the `*` reset. Every button has a class rule that sets its own size and weight (`.btn`, `.emoji-btn`, `.name-row button`), so `font: inherit` does not change their sizes.
- Every status message goes through `textContent` and `replaceChildren`. The 429 branch no longer reads the response body (TB3/CG32 closed). The leaderboard rows are unchanged and still use `escapeHtml`.
- `flashAlpha` takes its inputs as parameters (CG50), and `reducedMotion.matches` is read live on each frame.
- Docs: the remaining open questions are BUG-001's and FEAT-001's. The README wording matches the new message.

Restored: yes
