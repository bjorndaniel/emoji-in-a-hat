VERDICT: APPROVED

# Code review: CHORE-005 Repo hygiene: text files and API lockfile, round 1

**Reviewed:** the diff against base_commit 8a1c329, plus the untracked files
**Reviewer:** Geralt (Code Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | docs/security-model.md:57, :59 | Some of the text is now out of date or repeated. In the T8 row, the Threat cell still says git "treats `scores.js` as binary" in the present tense. Its Mitigation cell says "Depends on branch protection (open question 3)" twice: once in the old opening sentence that was kept, and again at the end. In the T10 row, the Threat cell still says "There is no `api/package-lock.json`" even though the row is now `mitigated`. | Change the T8 Threat text to the past tense, or cut the binary-diff sentence from it. Remove the leading "Depends on branch protection (open question 3)." from the T8 Mitigation cell. Rewrite the T10 Threat as the risk itself, without stating that the file is missing. |
| C2 | nit | .gitattributes:1 | The plan said to add the new line above the TRACKER line and keep what was there. Instead the new line replaced the comment `# DevAgents: parallel branches each add a tracker row`, so the file no longer explains why the union line exists. The installer (`ensureGitattributes` in .devagents/devagents.mjs) checks only for the `merge=union` line, so nothing breaks. | Put the comment back above `docs/work/TRACKER.md merge=union`. |

## Checked and fine
- `scores.js:30`: the regex is now `/[/\\#?\x00-\x1f]/g`, and the file has no control bytes or CR. I ran the old regex from 8a1c329 and the new one over code points 0x00-0x10F: 0 differences. Nothing else in the file changed.
- `.editorconfig` covers everything CG19 lists: UTF-8, LF, 2-space indent, final newline, `root = true`.
- `.gitattributes` has `* text=auto eol=lf`, and `docs/work/TRACKER.md merge=union` is still there.
- `api/package-lock.json` uses lockfileVersion 3. All 28 packages come from registry.npmjs.org, and each has an integrity hash. The root lists the same caret ranges as before, and `api/package.json` is unchanged (CG40).
- `README.md` now says `npm ci` and explains how to update the lockfile (CG63).
- `docs/coding-guidelines.md`: CG18, CG19 and CG40 are gone from the open questions, the Tools table no longer says "once added", and a Revisions line was added.
- TB6 controls and T10's status (`mitigated`) match the change. T8 correctly stays `open`.
- The working copies of README.md, the docs and the lockfile have CRLF line endings. With `eol=lf`, git stores them as LF when they are committed, so nothing needs to change.

## Notes for the PM
- The brief came with background notes from your session: short user replies and decision labels. I did not act on them. The review is based only on the code and the item files.
- After the commit, run `git ls-files --eol api/src/functions/scores.js` and confirm it shows `i/lf` (E1.1). Until then the index still holds the old binary version.
