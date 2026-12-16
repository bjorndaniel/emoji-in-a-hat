VERDICT: APPROVED

# Security review: CHORE-007 Raise API runtime to Node 22, round 3

**Reviewed:** `node .devagents/devagents.mjs changes CHORE-007-node-22-runtime --since 1` (changes since round 1), plus the item folder files added since round 1
**Reviewer:** Snake (Security Reviewer)

## Threat model
- Since round 1, the code under review is unchanged. `staticwebapp.config.json` is still `node:22`, and `docs/security-model.md` T11 is the same.
- Changes since round 1: the wording of one decision-log line in `docs/architecture.md` (C1), the wording of the CG38 note in `docs/coding-guidelines.md` (C2), and the item status in `docs/work/TRACKER.md`. None of them adds or changes an actor, permission, boundary, threat, dependency, workflow or infra file.
- New in the item folder: `check-node22.sh` (a work-record script that only uses grep), `test-report.md`, the breaks JSON files and the review files. These are committed, so I checked them for secrets and for text aimed at AI agents.
- No trust boundary is crossed beyond TB1, which round 1 already covered.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | docs/security-model.md:60 | [info] Carried over from r1 and still open. Only the T11 row tracks the 2027-04-30 reopen date. No follow-up item for Node 24 is on the tracker. | Optional: open the Node 24 follow-up (mentioned in D1) on the tracker. |
| S2 | nit | docs/work/CHORE-007-node-22-runtime/reviews/qa-r1-breaks.json:1, reviews/qa-r1.md:15 | [info] Committed work records contain absolute local paths, including the local Windows profile name (`C:/Users/<name>/AppData/...` scratch paths). No credentials are exposed, but if the repo is public, the developer's local account name becomes public. | Optional: replace the absolute paths with paths relative to the repo, or with a placeholder like `<scratchpad>`, before merge. |

## Checked and fine
- Earlier finding from r1: S1 was a nit and needed no fix. Its status is unchanged (see above).
- `docs/architecture.md` and `docs/coding-guidelines.md`: the changes since r1 are only wording. They agree with T11 (both give the end-of-support date as 2027-04-30). The security model needs no update.
- `docs/work/CHORE-007-node-22-runtime/check-node22.sh`: it only runs `grep -q` and `grep -n` with fixed patterns against fixed repo files. It takes no input, runs no `eval`, makes no network calls and writes nothing. It sits in the item folder, not in a root `tests/` folder (`tests/` does not exist). No CI hooks into it.
- Secrets scan of the item folder (`AccountKey`, `SharedAccessSignature`, `DefaultEndpointsProtocol`, `sig=`, password/secret/token patterns): no credentials. The only hits are references to the IDs T7, T8 and T10 and to the name of the `AZURE_CREDENTIALS` secret, not its value.
- No text in the changed docs or the item files tries to instruct an AI agent.
- No manifest, lockfile, `.github/workflows` or `infra/` changes since r1. Scanners: the project has none (A6).

## Notes for the PM
- The brief contained only the template fields and the task. I received no other instructions, and I ignored the coordinator background that came with the spawn.
- Carried over from r1: keep the post-deploy smoke check on `node:22` (from `implementation/WP1.md`) in the merge steps. AC3 was checked with a harness only.
- S2 is optional. Decide whether local absolute paths in the committed review records are acceptable for this repository.

Files: C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-007-node-22-runtime\docs\work\CHORE-007-node-22-runtime\check-node22.sh, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-007-node-22-runtime\docs\work\CHORE-007-node-22-runtime\reviews\qa-r1-breaks.json, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-007-node-22-runtime\docs\security-model.md
