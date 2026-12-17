VERDICT: APPROVED

# Plan review: FEAT-004 Link to the code on GitHub, round 2

**Reviewed:** plan (verification round)
**Reviewer:** Phoenix (Plan Reviewer)

## Earlier findings
| ID | Status | Note |
|----|--------|------|
| P1 | resolved | Step 1 uses `var(--text-muted)` with underline and the accent focus outline. The E4.1 test measures the colour against the lightest backdrop. |
| P2 | resolved | Step 5 updates UX21 and UX31 as required (native underlined link, new tab with `rel`, not a device hint, native keys, Safari note) and adds a Revisions line. "No guideline change" is gone. |
| P3 | resolved | Step 6 updates AC5 and T15 and adds a Revisions line. `docs/security-model.md` is in WP1's file list, and the Risks section notes the T7 exposure. |
| P4 | resolved | Step 4 blurs the link after a pointer click (`e.detail > 0`). The "(focus)" e2e row tests it and the keyboard behaviour. UX31 records it in step 5. |
| P5 | resolved | The `box-sizing` and hover rules are dropped from step 1. |

## Findings
None new.

## Attacks the plan survived
- Step 4 and keyboard activation: Enter on a focused link fires a click with `detail` 0, so focus is kept and the Tab-to-link path still works.
- The blur only runs on a pointer click, so initial focus on Play / Play Again (E3.3) is unchanged.
- WP1 still has exclusive files: `index.html`, `docs/ux-guidelines.md` and `docs/security-model.md`. Size S (3 files, about 20 lines of code) is still right.
- The plan keeps AC1 to AC4 covered by tests. The new step 4 script is the only code change beyond markup and CSS, and it is small and tested.

## Notes for the PM
- Making the repo public (D1) exposes `docs/` and the T4b and T7 details. The user may want the README migration for the old deployer secret first (as in round 1).
