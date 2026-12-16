VERDICT: APPROVED

# QA review: CHORE-005 Repo hygiene: text files and API lockfile, round 1

**Reviewed:** diff vs base_commit 8a1c329 + untracked files
**Reviewer:** GLaDOS (QA Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | minor | `.gitattributes:1` | Unplanned change. The kit's comment `# DevAgents: parallel branches each add a tracker row` was replaced, but step 3 says to add the new line above the union line and keep what is there. It is harmless: `devagents.mjs` (around line 4782) checks only the `merge=union` line, so it will not add the line again. The comment that explains the union line is gone. | Put the comment back above `docs/work/TRACKER.md merge=union`, with `* text=auto eol=lf` as its own first line. |
| Q2 | minor | `docs/security-model.md:57`, `:59` | In T8's Mitigation cell, "depends on branch protection (open question 3)" now appears twice. The Threat text in T8 ("git treats … as binary") and in T10 ("There is no `api/package-lock.json`") still describes the state before the fix, while the mitigation and status say it is fixed. | Remove the first "Depends on branch protection (open question 3)." from T8's mitigation. Change the T8 and T10 threat text to describe the risk in the past tense, or drop the parts that are now fixed. |

## QA evidence
Assurance: standard. The project has no automated tests (A5, CG51), and the plan's **Tests** table lists manual checks only. I checked the item against those manual checks and against my own harness (see Breaks).

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 1: escape the control bytes | `api/src/functions/scores.js:30` `[/\\#?\x00-\x1f]` | done. 0 control bytes left; only line 30 changed |
| Step 2: `.editorconfig` | `.editorconfig:1-8` | done. All 5 settings present |
| Step 3: `.gitattributes` | `.gitattributes:1-2` | done. Union line kept; comment removed (Q1) |
| Step 4: lockfile | `api/package-lock.json` | done. lockfileVersion 3; @azure/functions 4.17.1, @azure/data-tables 13.3.2; 28 packages, all sha512 integrity hashes and registry.npmjs.org URLs; `package.json` unchanged |
| Step 5: README | `README.md:31` (`npm ci`), `:38` (lockfile sentence) | done |
| Step 6: security model | `docs/security-model.md:45` (TB6), `:57` (T8), `:59` (T10), `:82` (Revisions) | done (Q2). TB6 also names the actions, which is plan nit P5 (D1) |
| Step 7: coding guidelines | `docs/coding-guidelines.md:14`, open questions (CG18/19/40 removed; CG20/14/36 kept), `:93` | done |
| Step 8: verify the index | `git ls-files --eol`: only `scores.js` shows `i/-text` (old blob in the index); new files show `i/none`; everything else is `i/lf`; every file has `attr/text=auto eol=lf` | partly. `i/` can only be checked after the commit (see Notes) |
| E1.1 | `git check-attr`: text auto, eol lf. `git diff --no-index --numstat` treats the working file as text (135 lines) | met, apart from `i/lf`, which comes after the commit |
| E1.2 | Tester: 768 cases, 0 differences. Mine: 1029 inputs against an independent oracle, on the base file and on the new file, 0 failures each | met |
| E1.3 | Same harness, with "203.0.113.7" and "2001:db8::1" | met |
| E2.1 | Implementation notes: the renormalize check staged only `scores.js`, `.gitattributes` and `TRACKER.md` | met (from the notes; the index has been reset since, so I could not run it again) |
| E3.1 | `scratch -- npm ci --prefix api` → added 28 packages, exit 0 | met |

File ownership: every changed file belongs to WP1, except `docs/work/TRACKER.md`, which is the PM's file.

### Coverage and CRAP
None: `quality` is not set up in `.devagents/config.json`, and the project has no coverage tool and no tests (A5).

### Mutation testing
Not run: no `quality.mutation` is set up.

### Breaks
The test is my harness `C:/Users/elici/AppData/Local/Temp/claude/s/724786690326/scratchpad/e12-harness.js`. It takes `clientIp` from the scores.js in the current directory and compares it with an independent oracle that replaces `/ \ # ?` and code points 0x00-0x1f with `_`. The inputs are every byte value 0-255 in 4 positions, plus the E1.3 addresses. It passes on the base file and on the new file. The breaks show that the planned E1.2 check would catch a change to the character set.

| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | E1.2 upper bound: 0x1F no longer replaced | api/src/functions/scores.js:30 | harness | caught (exit 1) |
| B2 | E1.2 lower bound: NUL no longer replaced | api/src/functions/scores.js:30 | harness | caught (exit 1) |
| B3 | E1.2: range widened to space (0x20) | api/src/functions/scores.js:30 | harness | caught (exit 1) |
| B4 | same set: # dropped from the class | api/src/functions/scores.js:30 | harness | caught (exit 1) |
| B5 | global flag dropped: only first match replaced | api/src/functions/scores.js:30 | harness | caught (exit 1) |

Breaks file: `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-005-repo-hygiene\docs\work\CHORE-005-repo-hygiene\reviews\qa-r1-breaks.json`

## Checked and fine
- The sanitizer behaves the same on all 256 byte values; the new character set is the same as the old one.
- The lockfile's root dependencies match the caret ranges in `package.json`. No package outside the npm registry and no package without an integrity hash.
- The worktree copy of `scores.js` uses LF line endings. The CRLF warnings on the other docs come from `core.autocrlf` on checkout (step 8 says to expect this), and the diffs show no whole-file line-ending changes.
- `docs/work/TRACKER.md` keeps `merge: union` under the new attributes.
- No other control characters were found in the changed files.

## Notes for the PM
- After the commit, run `git ls-files --eol api/src/functions/scores.js .editorconfig api/package-lock.json`. Each should show `i/lf`; this closes E1.1 and step 8.
- The brief asked me to save the review as `reviews/qa-r1.md`. My role lets me write only the breaks file, so this response is the review for you to save.

Restored: yes
