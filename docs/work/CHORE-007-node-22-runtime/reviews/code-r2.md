VERDICT: APPROVED

# Code review: CHORE-007 Raise API runtime to Node 22, round 2

**Reviewed:** the changes since round 1 (`node .devagents/devagents.mjs changes CHORE-007-node-22-runtime --since 1`): docs/architecture.md, docs/coding-guidelines.md, and the new untracked tests/check-node22.sh. The item folder and the PM's TRACKER.md bookkeeping were not reviewed.
**Reviewer:** Geralt (Code Reviewer)

## Earlier findings
| ID | Status | Note |
|----|--------|------|
| C1 | fixed | docs/architecture.md:36 has its original 2026-12-15 wording again. The 2026-12-16 line at :37 records that the deferral is over. |
| C2 | fixed | docs/coding-guidelines.md:91 now describes a future raise and gives the 2027-04-30 end-of-support date. |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C3 | minor | tests/check-node22.sh:1 | This adds a new convention at the repository root: a `tests/` folder of shell check scripts. Neither A5 ("Testing: None for now") nor CG50/CG51 (manual checks, listed in the implementation notes) covers it, and the plan does not declare it. The script also only applies to this item: it hard-codes `node:22`, so it fails as soon as the next runtime raise happens, which the CG38 note at docs/coding-guidelines.md:91 already expects. | Pick one: (a) move the script into the item folder (`docs/work/CHORE-007-node-22-runtime/`) as a work record, or (b) keep it at the root and add a rule next to CG51 in docs/coding-guidelines.md (and, if you want, a line in README) saying what `tests/` holds and how to run it. Option (a) fits the "no tests for now" decision best. |
| C4 | nit | tests/check-node22.sh:7 | The `grep -v '^docs/architecture.md:[0-9]*:.*20[0-9][0-9]-'` exclusion is meant to skip dated decision-log lines. It skips any architecture.md line that contains a date, and that includes the A1 row (:11 has "2027-04-30"). So a leftover "Node 18" in the A1 row would pass the absence check. | Narrow the exclusion to decision-log lines, for example `'^docs/architecture.md:[0-9]*:- 20[0-9][0-9]-'`. |

## Checked and fine
- `sh tests/check-node22.sh` in the worktree exits 0. It is POSIX sh and plain ASCII, it uses only `grep`, and it works with the CRLF working tree.
- `git diff --check 1b23ef0` is clean. Both changed docs keep LF in the index.
- Nothing changed in the production config or code since round 1. `staticwebapp.config.json` still has `"apiRuntime": "node:22"`.

## Notes for the PM
- The brief held only its template fields and the task. There was nothing in it to ignore.
- The test script (C3) was added by the Tester to close Q2. Where it should live is a minor point and does not block this item.

Files:
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-007-node-22-runtime\tests\check-node22.sh
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-007-node-22-runtime\docs\architecture.md
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-007-node-22-runtime\docs\coding-guidelines.md
