VERDICT: APPROVED

# QA review: BUG-001 Keyboard and screen reader access, round 3

**Reviewed:** changes since round 2 (`changes BUG-001-keyboard-access --since 2 --summary`): only `docs/work/TRACKER.md` changed. No code or test code changed. I also read `test-report.md` round 3 and D2 in `status.md`.
**Reviewer:** GLaDOS (qa-reviewer)

## Earlier findings
| ID | Severity | Status | Why |
|----|----------|--------|-----|
| Q1 | major (item 5) | resolved | Following D2, the Tester ran the plan checks in Playwright Firefox 162 (`test-report.md`, round 3). That covers every check Q1 asked for: E2.1, E2.2, Save + Enter with success, 429 and failure, E1.5, E5.3, and Enter/Space during play. It also re-ran E1.1–E1.4, E3.x, E4.x, E5.x, and the slow-save Enter guard. All behave as in Chrome. I confirmed Firefox is installed: `%LOCALAPPDATA%\ms-playwright\firefox-1586` exists. No screen reader was run. The plan (`plan.md`, Tests section) allows "the browser's accessibility tree" instead, and the DOM attributes were read, so this is not a gap. |
| Q3 | nit | maintained (optional) | `index.html` is unchanged since round 2. Saving with Enter in the name field can still start a second `submitScore()` while a save is running. It is still optional. The required change is the same: `if (saving) return;` at the start of `submitScore`. It does not block approval. |

## Findings
No new findings.

## QA evidence
Assurance: standard. The project has no automated tests, test runner, coverage or mutation tool. `quality` is not configured, and A5 and CG50 rule out automated tests.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| All plan steps 1–11 | traced in round 1; round 2 hunks traced in round 2 | done (no code changed since round 2) |
| Tests table, all rows, Chromium | test-report r1, r2 | run |
| Tests table, all rows, Firefox (`plan.md`, Tests section) | test-report r3 | run, PASS |

### Coverage and CRAP
The project has no coverage tool.

### Mutation testing
Not run: `quality.mutation` is not set up, and there is no test suite for mutants to run against.

### Breaks
Not run: no production code changed since round 2, and the repository has no repeatable test command, so every break would survive by construction. I wrote no breaks file. Rounds 1 and 2 checked the unchanged code by reading it.

## Checked and fine
- The Firefox run follows D2. It covers the Firefox-specific risks the plan names: the blur in step 2, and focus after disable and re-enable in step 5 (`focusAfterSave`).
- The worktree status was the same before and after this review: `index.html`, `docs/ux-guidelines.md` and `docs/work/TRACKER.md` modified, and the item folder untracked.

## Notes for the PM
- The brief contained only the template fields, the task and D2. The coordinator context that came with the spawn held only earlier user decisions. Nothing told me which verdict to give.
- Q3 stays open as an optional nit. Whether to route it to the implementer is your call.

Restored: yes
