VERDICT: CHANGES_REQUESTED

# QA review: BUG-001 Keyboard and screen reader access, round 1

**Reviewed:** diff vs base_commit 265d0d1 + untracked files
**Reviewer:** GLaDOS (qa-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | major | `test-report.md`; code at `index.html:803-806` (`focusAfterSave`), `:810` (`fromButton`), `:827`, `:835`, `:840` | Some rows in the plan's Tests table were not run, so they are missing planned tests. (1) "Save succeeds → focus on Play Again; Save fails → focus on Retry": the success half was not run. For the failure half, the report records only the "Retry" text, not where focus went. Nothing checks the new `focusAfterSave` logic in any of its three call paths. (2) E1.5 "type a name, Enter → saved" was not run, although `submitScore` changed on this path: a save started from the name field must leave focus in the field. (3) E3.2 was checked only in the CSS; nobody saw the outline when tabbing into the field. (4) "During play, Enter and Space do nothing; arrows/A·D still move the hat" was only partly run (Enter only). (5) The plan requires Chromium and Firefox; Firefox was not run. Firefox handles focus on disabled or hidden buttons differently, and steps 2 and 5 exist for that reason. This matters: AC1, AC2 and AC3, and error handling on the save path. No break can show this gap, because the project has no automated tests (A5, CG50). | The Tester runs rows (1) to (5) as the plan says: success, 429 and failure saves (with `swa start`, or a stubbed `fetch` in a scratch copy), started from Save and from the name field, in Chromium and in Firefox. Record where focus lands in each case in `test-report.md`. |
| Q2 | minor | `index.html:646` | Step 9 puts `MAX_LIVES` in the Game state section. The code declares it in the HUD updates section, among the DOM lookups (CG13). `let lives = 3` (`:349`) still uses a literal. The implementation notes do not record the change. The behaviour is unaffected. | Move `const MAX_LIVES = 3` to the Game state section, next to `let lives` (`:349`), and use it there. Or record the departure in `implementation/WP1.md`. |

## QA evidence
Assurance: standard. The project has no automated tests, test runner, coverage or mutation tool: no `package.json` at the root, `quality` is not configured (`declined: quality-tools`), and A5 and CG50 rule out automated tests. The plan's tests are all manual.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| 1 `isControl`, handler | `index.html:417-430` | done; the P2 deviation (any focused element except body/html) is recorded |
| 2 blur overlay focus in `startGame` | `:735-736` | done |
| 3 Change emoji button, hint, cached buttons, `showStartScreen`, listeners, boot | `:307-308`, `:721-723`, `:739-744`, `:887-889`, `:893` | done |
| 4 focus Play Again on game over | `:763` | done (option A; P1) |
| 5 focus after save (helper) | `:803-806`, `:810`, `:827`, `:835`, `:840` | done; the P3 rule is applied |
| 6 `.btn.secondary` | `:169-176` | done; only glass tokens, `10px` is an existing spacing value |
| 7 name field label and outline, `--accent` | `:11`, `:236-237`, `:301` | done |
| 8 `aria-pressed`, `selectEmojiButton` | `:857`, `:865`, `:874`, `:879-885` | done |
| 9 `MAX_LIVES`, `role="img"`, `livesLabel` | `:278`, `:646`, `:665-672`, `:726` | done; declared in another section (Q2) |
| 10 "you" tag | `:783`, CSS `:266` | done; static literal, names still go through `escapeHtml` |
| 11 guidelines doc | `docs/ux-guidelines.md:13`, `:84-90`, `:96` | done |
| Tests: E1.1, E1.2, Tab+Enter on 🐱, E1.3/E5.2, E1.4 | test-report (CDP, Chrome) | run, Chrome only |
| Tests: E1.5 | — | missing (Q1) |
| Tests: during play Enter/Space nothing, arrows move | Enter only | partial (Q1) |
| Tests: E2.1, E2.2 | test-report | run, Chrome only |
| Tests: focus after Save success and failure | — | missing (Q1) |
| Tests: E3.1 | test-report | run |
| Tests: E3.2 | CSS read only | partial (Q1) |
| Tests: E4.1, E4.2, E4.3, E4.4/E4.5 | test-report | run, Chrome only |
| Tests: E5.1, E5.3, E5.4, E5.5 | test-report | run, Chrome only |
| `docs/work/TRACKER.md` | PM tracker row | not part of a WP; the PM's file |

Every changed hunk of production code maps to a plan step; none is unplanned. WP1 owns `index.html` and `docs/ux-guidelines.md`.

### Coverage and CRAP
The project has no coverage tool (no JS test runner or coverage script), so this was not run.

### Mutation testing
Not run: there is no `quality.mutation` (the project declined quality tools) and no test suite for mutants to run against.

### Breaks
Not run. There is no repeatable test command. The Tester's checks used a throwaway CDP harness outside the repository, so every break would survive by construction, and A5 and CG50 make that a project decision, not a gap in this item. No breaks file was written. I checked the code against the plan by reading it, and it holds:
- Native button activation is no longer blocked, because `preventDefault` runs only in the shortcut branch.
- `focusAfterSave` is guarded by `state === STATE.OVER`.
- `startGame` blurs any focus left on an overlay.
- `showStartScreen` does not touch the selected emoji.

Recheck: review

## Checked and fine
- The keydown handler skips focused controls, so Enter on Save or the name field and Space or Enter on an emoji button act on that control and start no round.
- `endGame` shows the overlay before `againBtn.focus()`, so focus never goes to a hidden button.
- `selectEmojiButton` sets the `selected` class and `aria-pressed` in one loop, so they cannot disagree. At load only Random is pressed.
- `livesLabel` is a pure function with parameters (CG51). `startGame` calls `renderLives`, so the label is set before the HUD shows.
- The 429, failure and success paths each call `focusAfterSave` once. The early `return` on 429 comes after the call.
- No new literal colours: `#ffd86f` in the name-field focus rule became `var(--accent)`.

## Notes for the PM
- The brief contained only the template fields and the task. The `test-report.md` header says the PM saved it, not the Tester; I treated it as the Tester's record.

Restored: yes
