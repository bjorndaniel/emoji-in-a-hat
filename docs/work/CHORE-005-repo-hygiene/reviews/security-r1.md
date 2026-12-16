VERDICT: APPROVED

# Security review: CHORE-005 Repo hygiene: text files and API lockfile, round 1

**Reviewed:** diff vs base_commit 8a1c329 + untracked files
**Reviewer:** Snake (Security Reviewer)

## Threat model
- Boundaries crossed: TB1/TB2 (the `x-forwarded-for` sanitizer in `clientIp`, T4: rowKey injection into the `ratelimit` table), TB5/TB6 (npm tree built by SWA/Oryx from `api/`), TB4 (reviewability of `scores.js` in diffs, T8).
- Actors: anonymous API callers (AC1) send the header. Contributors (AC4) are the ones T8 is about.
- Data: client IPs (T13) go into a table key. No credentials or PII are added or moved.
- Security model: updated in the same diff (TB6, T8, T10, Revisions), so the documentation-update rule is met.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | docs/security-model.md:57 | [info] The T8 row contradicts itself. The Threat column still says git treats `scores.js` as binary. The Mitigation column repeats "Depends on branch protection (open question 3)" twice. A reader may think the binary-diff gap is still open, or may miss that the rest of T8 still depends on branch protection. | Change the Threat text to past tense or remove the binary-diff sentence. Keep one "Depends on branch protection" clause. Status stays `open`. |
| S2 | nit | docs/security-model.md:59 | [info] Some T10 risk remains. A PR that changes `api/package-lock.json` can swap a `resolved` URL or bump a transitive package, and reviewers often skip lockfile diffs. Pinning still leaves that gap. | Optionally add to T10: "lockfile changes are reviewed like code (resolved URLs on registry.npmjs.org, integrity present)". |

## Checked and fine
- Sanitizer equivalence: I compared bytes with `od`. The old line 30 had a literal `\0`-`\037` range. The new line has `\x00-\x1f`. Same character class, and every other line of `scores.js` is byte-identical to base. No control bytes are left in the file.
- `api/package-lock.json` (lockfileVersion 3): all 28 packages are fetched from `https://registry.npmjs.org/` with `sha512` integrity, none has `hasInstallScript`, and all licences are MIT or 0BSD. The root dependencies match `api/package.json`, which is unchanged.
- New-looking transitive packages (`anynum`, `is-unsafe`, `xml-naming`, `@nodable/entities`, `path-expression-matcher`, `fast-xml-builder`) come through `fast-xml-parser` 5.x / `strnum` (needed by `@azure/core-xml` ^5.5.9). They share the `fast-xml-parser` author and repositories (NaturalIntelligence), so they are not typosquats. A build without a lockfile resolves the same set.
- `npm audit --omit=dev` in `api/`: 0 vulnerabilities.
- Engines: the highest requirement is `>=22`, which matches the `node:22` pin (CHORE-007).
- `.gitattributes`: `* text=auto eol=lf` is added and the TRACKER `merge=union` line is kept. All tracked files are already `i/lf` (scores.js changes from `-text` once committed). No binary assets are affected.
- No changes to CI or the workflow. SWA still builds `api/` with Oryx, which now installs from the lockfile.
- No secrets, tokens or prompt-injection text in the diff or in the item folder.

## Notes for the PM
- Before merging, re-check E1.1 on the committed tree: `git ls-files --eol api/src/functions/scores.js` must show `i/lf`. The index still holds the old `-text` blob until the commit.
