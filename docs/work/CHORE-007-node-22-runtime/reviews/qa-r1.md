VERDICT: CHANGES_REQUESTED

# QA review: CHORE-007 Raise API runtime to Node 22, round 1

**Reviewed:** diff vs base_commit 1b23ef0 + untracked files
**Reviewer:** GLaDOS (QA Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | major | `docs/work/CHORE-007-node-22-runtime/test-report.md` (missing) | The status log has the Tester reporting PASS at 15:37 ("AC3 via harness on Node 22"), but the item has no `test-report.md`: `find .work/CHORE-007-node-22-runtime -name "test-report*"` finds only the template. None of the plan's Tests rows (AC1, AC2/E2.1, AC3/E3.1, AC3/E3.2) has a recorded result. The Tester's own breaks are not recorded either. Plan step 6 (a local run under Functions Core Tools v4 with Azurite) was not done by anyone, so this is the only AC3 evidence the item could hold. My own harness passes (see QA evidence), but it is not the Tester's record. | The Tester writes `test-report.md` with the command and result for each Tests row, and its breaks. It must also say plainly what was not run (the real `func` host with Azurite, and the post-deploy smoke check from P2) so the PM can list those as checks left for the user. |
| Q2 | minor | Plan Tests row AC2/E2.1; `README.md:26`, `docs/architecture.md:11` | The planned AC2 check only proves that "node:18"/"Node 18" is gone. It does not prove the docs say Node 22. B3 (README says Node 20) and B4 (A1 says `node:20`) both survived. I rate this minor, not major: it is a one-off manual grep in a project with no test suite (A5, a user decision), and I read the diff and confirmed that all three places now say Node 22. | Extend the AC2 check to also require `Node 22` at README:26, `node:22` in A1 (architecture.md:11) and `node:22` in CG38 (coding-guidelines.md:59). |

## QA evidence
Assurance: standard. `quality` is not set up (`quality-tools` declined in `.devagents/config.json`), and A5 says there are no automated tests. So my evidence is my own check scripts plus deliberate breaks run against them. The scripts are in `C:/Users/elici/AppData/Local/Temp/claude/s/724786690326/scratchpad/qa7/` (`ac1.js`, `ac2.js`, `ac3.js`).

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 1: raise the pin | `staticwebapp.config.json:7` | done |
| Step 2: README | `README.md:26` | done |
| Step 3: A1 + decision log | `docs/architecture.md:11`, `:36-37` | done. The extra EOL date and the rewording of the 2026-12-15 line are listed as deviations in WP1.md (P1, D1) |
| Step 4: CG38 + note | `docs/coding-guidelines.md:59`, `:91`, `:95` | done. The note at :91 was reworded and is now general |
| Step 5: T11 | `docs/security-model.md:60`, `:81` | done. The tense deviation is recorded in WP1.md (P1) |
| Step 6: manual run with Azurite | none | not run (WP1.md, status log). See Q1 |
| Tests AC1 | my `ac1.js` (apiRuntime === node:22) | pass. No Tester record (Q1) |
| Tests AC2/E2.1 | my `ac2.js` (the plan's grep) | pass. Absence-only check (Q2). No Tester record (Q1) |
| Tests AC3/E3.1 | my `ac3.js`: the real `scores.js` and the real `@azure/functions` HttpRequest on Node v22.23.2, with in-memory TableClient | GET → 200 `[{"name":"Bob","score":7}]`. No Tester record (Q1) |
| Tests AC3/E3.2 | the same harness, POST `{"name":"Ada","score":42}` | 201 `{rowKey, top:[Ada 42, Bob 7]}`. No Tester record (Q1) |
| `docs/work/TRACKER.md` row | PM record, no WP | not a finding (PM-owned) |

All changed files belong to WP1. There are no unplanned production hunks.

### Coverage and CRAP
No coverage tool in this project (A5, no test scripts). The only production change is a configuration value.

### Mutation testing
Not run: `quality.mutation` is not set up.

### Breaks
| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | AC1 undo the fix: pin back to node:18 | staticwebapp.config.json:7 | `ac1.js` | caught (exit 1) |
| B2 | AC2 README back to Node 18 | README.md:26 | `ac2.js` | caught (exit 1) |
| B3 | AC2 README says Node 20 instead of Node 22 | README.md:26 | `ac2.js` | **SURVIVED** (Q2) |
| B4 | E2.1 A1 names a wrong pin (node:20) | docs/architecture.md:11 | `ac2.js` | **SURVIVED** (Q2) |
| B5 | AC2 CG38 back to the node:18 wording | docs/coding-guidelines.md:59 | `ac2.js` | caught (exit 1) |

Breaks file: `C:/Projects/bjorndaniel/emoji-in-a-hat/.work/CHORE-007-node-22-runtime/docs/work/CHORE-007-node-22-runtime/reviews/qa-r1-breaks.json`

Recheck: review

## Checked and fine
- `node:22` is a valid SWA managed-API `apiRuntime` value with no announced end of support (Microsoft Learn, "Supported languages and runtimes in Azure Static Web Apps", updated 2026-10-02).
- There is no other Node pin in `.github/workflows`, `api/package.json` or `infra/`.
- `scores.js` uses only syntax that runs on Node 22 (`??`, numeric separators, `for await`). The harness loaded it and ran it on v22.23.2.
- T11 is now `mitigated` with the pin, the 2027-04-30 end-of-support date and a reopen condition. A Revisions line was added.
- The change keeps the JSON valid and formatted. No other config keys were touched.

## Notes for the PM
- The status log names the Tester "Lena". The team roster has "Lara".
- The breaks file points at check scripts in my session scratchpad, which can be cleared. The Tester should put equivalent checks in its report rather than rely on those paths.
- I did not write `reviews/qa-r1.md`. My role writes only the breaks file, so please save this document.

Restored: yes
