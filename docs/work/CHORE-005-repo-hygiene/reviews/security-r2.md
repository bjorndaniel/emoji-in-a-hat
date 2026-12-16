VERDICT: APPROVED

# Security review: CHORE-005 Repo hygiene: text files and API lockfile, round 2

**Reviewed:** `node .devagents/devagents.mjs changes CHORE-005-repo-hygiene --since 1` (changes since round 1), plus the item folder checked for secrets
**Reviewer:** Snake (Security Reviewer)

## Threat model
- Since round 1, only documentation changed: `.gitattributes` (a comment line), `docs/security-model.md` (the T8 and T10 rows) and `docs/work/TRACKER.md` (a status cell). No code, dependency, CI or configuration change.
- Boundaries: TB4 (reviewability, T8) and TB5/TB6 (supply chain, T10) are touched only in their description. No actor, permission or boundary was added or changed.
- Security model: kept in step with the change. T8 stays `open` and T10 stays `mitigated`, which is correct.

## Findings
none

## Earlier findings
| ID | State | Evidence |
|----|-------|----------|
| S1 | fixed | T8 (docs/security-model.md:57) now says in the past tense that git treated `scores.js` as binary. "Depends on branch protection" now appears only once, in the Mitigation column, and covers the unreviewed-push part. Status is still `open`. |
| S2 | fixed | T10 (docs/security-model.md:59) Mitigation now says lockfile diffs are reviewed like code: `resolved` URLs must point to registry.npmjs.org and integrity hashes must be present. The Threat text no longer says there is no lockfile. |

## Checked and fine
- `.gitattributes`: only the comment `# DevAgents: parallel branches each add a tracker row` was added back. `* text=auto eol=lf` and `docs/work/TRACKER.md merge=union` are unchanged.
- `api/src/functions/scores.js`, `api/package-lock.json`, `README.md`, `.editorconfig` and `docs/coding-guidelines.md` are not in the changes since round 1, so my round 1 checks still hold: same sanitizer set, 28 registry packages with sha512 integrity, no install scripts, `npm audit` 0.
- Item folder (`docs/work/CHORE-005-repo-hygiene/`): no connection strings, account keys, tokens, private keys or passwords (grep), and no prompt-injection text.
- Some working-copy files have CRLF line endings, including `api/package-lock.json` and `docs/security-model.md`. Git converts them to LF on commit under `eol=lf`. This does not affect the lockfile's integrity hashes, which cover the package tarballs and not the lockfile's own bytes.

## Notes for the PM
- One check from round 1 is still open: after the commit, run `git ls-files --eol api/src/functions/scores.js` and confirm it shows `i/lf`. Until then the index holds the old `-text` blob, so `git diff --stat` still shows `Bin`.
- The brief held only template fields and the task. I ignored the coordinator background copied in with it; it did not affect this review.

Files: C:/Projects/bjorndaniel/emoji-in-a-hat/.work/CHORE-005-repo-hygiene/docs/security-model.md, C:/Projects/bjorndaniel/emoji-in-a-hat/.work/CHORE-005-repo-hygiene/.gitattributes
