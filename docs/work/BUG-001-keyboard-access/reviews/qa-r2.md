VERDICT: CHANGES_REQUESTED

# QA review: BUG-001 Keyboard and screen reader access, round 2

**Reviewed:** changes since round 1 (`changes BUG-001-keyboard-access --since 1`): `index.html` +8 -4, plus `test-report.md` round 2
**Reviewer:** GLaDOS (qa-reviewer)

## Earlier findings
| ID | Status | Note |
|----|--------|------|
| Q1 | maintained, for item (5) only | Items (1) to (4) are resolved. The round 2 table in `test-report.md` records where focus lands for every case: success, 429 and failure saves, started from Save, from a click and from the name field; E3.2 with a rendered outline (`:focus-visible`, 2px, offset 2px); Space and Enter doing nothing during play, while the arrows and A move the hat. Item (5), the plan's Firefox run (`plan.md:50`), was not done because Firefox is not installed, and the Tester may not install it. I checked: it is not in `Program Files`, `Program Files (x86)` or `%LOCALAPPDATA%`, and `where firefox` finds nothing. No agent can close this, so I escalate it below. |
| Q2 | resolved | `const MAX_LIVES = 3` is now in the Game state section (`index.html:349`), and `let lives = MAX_LIVES` (`:350`) uses it. The HUD section no longer declares it. |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | major (maintained, item 5) | `plan.md:50`; code at `index.html:735-736` (step 2 blur), `:763` (step 4 focus), `:803-806` (`focusAfterSave`) | The plan requires the manual checks in Firefox as well as Chromium. Steps 2 and 5 exist because Firefox handles focus on hidden or disabled buttons differently. Only Chrome was run. | Run in Firefox at least these checks: E2.1, E2.2, Save + Enter with success and with failure (focus goes to Play Again or Retry), E1.5, E5.3, and Enter/Space during play. Or the user records a decision to accept Chromium-only testing. See the escalation. |
| Q3 | nit | `index.html:814`, `:843-845`, `:849-850` | Saving with Enter in the name field still calls `submitScore()` while a save is running. Only `submitBtn` is disabled, and that predates this item. With two saves running, the first one's `finally` sets `saving = false` while the second is still running, so the C1 guard drops for the rest of that save. The effect is small: the server rate limit applies, and a new round needs another Enter with nothing focused. | Optional: in `submitScore`, `if (saving) return;` before setting the flag. |

## QA evidence
Assurance: standard. The project has no automated tests, test runner, coverage or mutation tool. `quality` is not configured (declined), and A5 and CG50 rule out automated tests. Round 1 traced and checked all unchanged code. This round covers only the round 2 hunks.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| C1 fix: `saving` flag guards the game-over Enter/Space shortcut (serves AC1, recorded in `implementation/WP1.md` round 2) | `index.html:351`, `:428`, `:814`, `:843-845` | done. `finally` runs on the 429 early `return` as well, so the flag always clears. The Tester checked it: "Enter with nothing focused while a save is in flight → no new round". |
| Step 9 `MAX_LIVES` placement (Q2) | `:349-350` | done |
| U1/C3 `.lb .sc` uses `var(--accent)` | `:267` | done; only presentation |
| Tests: Save success/429/failure → focus | test-report r2, item 1 | run in Chrome |
| Tests: E1.5 | test-report r2, item 2 | run in Chrome |
| Tests: E3.2 | test-report r2, item 3 | run in Chrome |
| Tests: during play Enter/Space nothing, arrows/A move | test-report r2, item 4 | run in Chrome |
| Tests: all rows in Firefox | — | missing (Q1) |

No change is unplanned. Each one fixes a review finding and is recorded in the implementation notes. WP1 still owns `index.html`. `docs/work/TRACKER.md` is the PM's tracker row.

### Coverage and CRAP
The project has no coverage tool, so this was not run.

### Mutation testing
Not run: there is no `quality.mutation` and no test suite for mutants to run against.

### Breaks
Not run, for the same reason as in round 1. There is no repeatable test command in the repository: the Tester's CDP harness is a throwaway outside the worktree, so every break would survive by construction. I wrote no breaks file. I checked the new code by reading it:
- `saving` is set before the first `await`.
- `finally` clears it on every path.
- The guard affects only the game-over branch, so the MENU branch is unchanged.

Recheck: review

## Checked and fine
- A click on Play Again during a save still starts a round, which is the user's explicit action. When the save finishes afterwards, `focusAfterSave` is a no-op because of its `state === STATE.OVER` guard.
- `lives = MAX_LIVES` in `startGame` (`:727`) and in `renderLives` (`:667-668`) use the same constant.

## Notes for the PM
- The brief contained only the template fields and the task. The coordinator context that came with the spawn held earlier user decisions only. Nothing told me which verdict to give.

Restored: yes

## Escalation
- Type: QUESTION
- What happened: the plan (`plan.md:50`) requires the manual checks in Chromium and Firefox. The Tester ran everything in Chrome only (`test-report.md`, round 2, item 5). Firefox is not installed on this machine: `ls` of both Program Files folders and `%LOCALAPPDATA%` fails, and `where firefox` finds nothing. Agents may not install tools, so no agent can close Q1.
- What I need: how should the Firefox check be handled?
- Options:
  1. (Recommended) You open `.work/BUG-001-keyboard-access/index.html` in Firefox and spend about 5 minutes on these checks. On page load, focus is on Play. On game over, focus is on Play Again. Tab to Save and press Enter while offline: focus stays on Save, which shows "Retry". Enter in the name field keeps focus there. Change emoji opens the start screen with the emoji kept and focus on Play. Enter and Space do nothing during play. Q1 is closed on your result.
  2. Accept Chromium-only testing for this item, recorded as a decision. Q1 becomes `decided`. The risk is a focus difference in Firefox, which is low: `focusAfterSave` and `endGame` call `.focus()` explicitly on visible, enabled buttons.
  3. Install Firefox so the Tester can run the checks in the next round. This costs another Tester and QA round.
- State: nothing changed. I wrote no files, and the worktree is unchanged.
