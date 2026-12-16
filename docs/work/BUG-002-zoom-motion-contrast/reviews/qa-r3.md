VERDICT: APPROVED

# QA review: BUG-002 Zoom, motion, contrast and small screens, round 3

**Reviewed:** changes since round 2 (`changes BUG-002-zoom-motion-contrast --since 2`: `index.html` +7 -2; `docs/work/TRACKER.md` belongs to the PM)
**Reviewer:** GLaDOS (QA Reviewer)

## Earlier findings
| ID | Severity | Status | Why |
|----|----------|--------|-----|
| Q1 | major | resolved | Both catches that swallow errors now have a comment saying why: `index.html:838` (`loadLeaderboard`, fail soft, UX2) and `index.html:878` (`submitScore`, the name is kept and Retry sends it again, UX44). This meets CG20 and plan step 9. Nothing else changed in either catch apart from the U2 wording. |
| Q2 | minor | decided | D2 (2026-12-16): E1.2 pinch zoom is recorded as unverified. The user tries it on a phone after deploy. |

## Findings
None.

## QA evidence
Assurance: standard. Quality tools are declined (`.devagents/config.json`), and the project has no automated tests (A5, CG50).

### Traceability
Round 2 traced the unchanged code. These rows cover only what changed since then:

| Plan step / test | Implemented at | Status |
|---|---|---|
| 9 AC7 messages (CG20 comments) | `index.html:838`, `:878` | done (Q1) |
| 9 AC7 messages (U2 wording "select Retry") | `index.html:881` | done. Tester r3 checked it with a stubbed POST 500 in Chrome and Firefox |
| Fix for UX finding U1: keep focused Play Again visible after rows load | `index.html:841-842` | Not in the plan, but it fixes a UX review finding and is recorded in WP1.md round 3. Tester r3 measured Play Again fully on screen at 320x480 and 844x390 in both browsers |
| Fix for code finding C2: flash constants moved under the Render loop heading | `index.html:699-706` | Code moved, no behaviour change. Syntax check of the inline script with `new Function`: ok |
| Tests AC1 E1.2 | not run (it cannot be emulated) | unverified, D2 |
| WP ownership | `index.html` → WP1; `docs/work/TRACKER.md` → PM | fine |

### Coverage and CRAP
The project has no coverage tool and no test suite to measure.

### Mutation testing
Not run: there is no mutation framework (quality tools declined) and no automated tests to kill mutants.

### Breaks
Not run, and no breaks file written: there is no test command, so no break could be caught. The changed behaviour was checked by hand (Tester r3, table above).

## Checked and fine
- The `scrollIntoView` call runs after both the success path and the catch, so it also covers the error message. `loadLeaderboard` has no early return that skips it.
- It runs only when `document.activeElement === againBtn`. If the player has moved focus elsewhere in the meantime, the page does not scroll.
- `block: "nearest"` with the default `behavior` does not smooth-scroll (no `scroll-behavior` anywhere), so it needs no change for reduced motion.
- `loadLeaderboard` is called from one place only (`index.html:793`, game over), so the scroll cannot happen at any other time.
- E1.3 touch drag: test-report r3 marks it unverified, but I ran it in round 2 in Chrome mobile emulation: 10 `pointermove` events reached the canvas, with scale 1 and scrollY 0. Only E1.2 pinch zoom is really unverified.

## Notes for the PM
- The UX44 example in `docs/ux-guidelines.md:71` still says "tap Retry" while the UI now says "select Retry". WP1.md round 3 records this as a guideline example, not UI text. It is a matter for the UX reviewer, not QA.

Restored: yes
