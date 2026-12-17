VERDICT: CHANGES_REQUESTED

# QA review: FEAT-004 Link to the code on GitHub, round 1

**Reviewed:** diff vs base_commit 300a9a2 + untracked files
**Reviewer:** GLaDOS (QA Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | major | feat-004-link.mjs:72-82 (index.html:203, :206) | The plan's AC4 E4.1 row has no assertion. The script works out the colour, outline and `:focus-visible` values (`o`), plus `lum` and `bgs`, but only logs them, and `bgs` is never used. The test report says contrast was "computed by hand". This matters because AC4 is about exactly this. B1 (outline removed) and B2 (colour set to 30% white) both survived. | Assert that the link's contrast against the lightest backdrop is at least 4.5:1, and that the focused outline is at least 2px wide and not `none`. |
| Q2 | major | feat-004-link.mjs:56 (index.html:395) | AC3 "reachable with Tab" is not tested. The script puts focus on the link with `.focus()`, and the Tab presses at :74 assert nothing. This matters because it serves AC3. B3 (`tabindex="-1"` on the Game Over link) survived. | Press Tab from Play again or Change emoji until focus is on the link, then assert that `document.activeElement` is the link. Do this before the Enter check. |
| Q3 | major | feat-004-link.mjs:59-60 (index.html:1367) | Plan step 4 says "keyboard activation keeps focus". After Enter on the focused link, the script calls `.focus()` again before it checks Space, so it never asserts that focus stayed on the link. This matters because it is changed logic that serves AC3 focus behaviour (UX31). B4 (`detail > 0` changed to `>= 0`) survived. | After Enter on the focused link, assert that `document.activeElement` is still the link, and drop the second `.focus()` call. |
| Q4 | major | feat-004-link.mjs:47 (index.html:1141) | The check for E3.3 on the menu also passes when focus is on `document.body`, so it cannot fail when Play does not get focus. This matters because it is a row of the plan's Tests table (AC3 E3.3). B5 (`playBtn.focus()` removed) survived. | Assert that `document.activeElement.id === "play-btn"`, with no fallback to body. |
| Q5 | minor | feat-004-link.mjs:57 | For E2.1, "name input kept" only checks that some `input` exists. It does not check that a typed name survives the click on the link. | Type a name before you click the link, then assert that the input's value is unchanged. |
| Q6 | minor | feat-004-link.mjs:49 | E3.2 tests Enter on the menu but not Space, while the plan row says "Enter/Space". | Add a check that Space from body starts the game. |
| Q7 | nit | docs/ux-guidelines.md:55 | Step 5 asks for UX31 to say "button, link or input". The first sentence now says so, but the global-shortcut sentence still says "not on a button or input". | Make that sentence say "a button, link or input". |

## QA evidence
Assurance: standard

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 1: CSS | index.html:197-206 | done, as planned |
| Step 2: start link | index.html:376 | done |
| Step 3: Game Over link | index.html:396 | done |
| Step 4: blur after a pointer click | index.html:1364-1368 | done |
| Step 5: UX guidelines | docs/ux-guidelines.md:41, :55, :93 | done (see Q7) |
| Step 6: security model | docs/security-model.md:25, :64, :85 | done |
| Step 7: no change to pause or HUD | no changes there | done |
| AC1 E1.1 | feat-004-link.mjs:44 "AC1 start link", :87 | ok |
| AC1 E1.2, E1.3 | :51, :94 | ok |
| AC1 E1.4 | :53-54, :98 | ok |
| AC2 E2.1 | :56-57, :63 | partial (Q5) |
| AC2 E2.2 | :45, :52 | ok |
| AC3 E3.1 | :56-61 | partial: the Tab step is missing (Q2) |
| AC3 E3.2 | :49 | partial: no Space check (Q6) |
| AC3 E3.3 | :47, :50 | Game Over ok; the menu check is weak (Q4) |
| AC3 (focus) | :62-66 | pointer blur ok; focus after keyboard activation not asserted (Q3) |
| AC4 E4.1 | :72-82 | missing: values are logged, not asserted (Q1) |
| AC4 E4.2 | :88-89, :92, :95 | ok |

All changed production hunks map to steps 1-4, and all changed files belong to WP1. `docs/work/TRACKER.md` is PM bookkeeping.

### Coverage and CRAP
No coverage tool: `quality` is declined in `.devagents/config.json`, and the project has none (A5).

### Mutation testing
Not run: no mutation framework is set up (quality tools declined). Breaks were made by hand at the limit for size S, which is 5.

### Breaks
Baseline: the script passed without any break.

| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | AC4 E4.1: focus outline removed | index.html:206 | feat-004-link.mjs | **SURVIVED** |
| B2 | AC4 E4.1: link colour set to 30% white | index.html:203 | feat-004-link.mjs | **SURVIVED** |
| B3 | AC3: Game Over link given `tabindex="-1"` | index.html:395 | feat-004-link.mjs | **SURVIVED** |
| B4 | Step 4: `detail > 0` changed to `>= 0` | index.html:1367 | feat-004-link.mjs | **SURVIVED** |
| B5 | AC3 E3.3: `playBtn.focus()` removed | index.html:1141 | feat-004-link.mjs | **SURVIVED** |

Breaks file: `C:/Projects/bjorndaniel/emoji-in-a-hat/.work/FEAT-004-link-to-the-code-on-github/docs/work/FEAT-004-link-to-the-code-on-github/reviews/qa-r1-breaks.json`

Recheck: breaks

## Checked and fine
- `isControl` (index.html:637) treats a focused `<a>` as a control. The Tester's B5 shows the shortcut guard is tested.
- Both links have the exact href, the text, `target="_blank"` and `rel="noopener noreferrer"`. The Tester's B1 and B4 were caught.
- The pointer-click blur is tested by the Tester's B2, and the 44px height by its B3.
- `index.html` is LF throughout, so the multi-line `find` strings apply.

## Notes for the PM
- The brief's "Save as: reviews/qa-r1.md" is not something my role writes. The only file I wrote is the breaks file above. This review is the content for `qa-r1.md`.

Restored: yes
