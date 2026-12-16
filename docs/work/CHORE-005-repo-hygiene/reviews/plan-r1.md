VERDICT: CHANGES_REQUESTED

# Plan review: CHORE-005 Repo hygiene: text files and API lockfile, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (Plan Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | major | Plan header, **Security-sensitive: no**; WP1 | The classification is understated. Under **Size and sensitivity**, a change that "touches ... dependencies" or "parsing ... of untrusted input" is security-sensitive. This item commits the lockfile that fixes the entire transitive dependency tree that runs with the storage key (T10, High; TB6). It also edits the sanitizer for the untrusted `x-forwarded-for` header (scores.js:30, T4), and changes threat statuses in `docs/security-model.md`. "No new dependency" is not the test. Rated `no`, the item gets a `balanced` Security Reviewer instead of a `deep` one (WORKFLOW Adjustments). | Set **Security-sensitive: yes** for the item and for WP1, and change the header's reason to match. |
| P2 | minor | Step 6; no step for `docs/coding-guidelines.md` | The plan updates only the T8 and T10 rows. Other entries this item makes stale stay as they are: TB6 (`docs/security-model.md:45`, "(no lockfile)", controls "None"); the coding guidelines' **Open questions** list of violations for CG18, CG19 and CG40 (`docs/coding-guidelines.md:85-87`); and the Tools row "`.editorconfig` (CG19), once added" (:14). | Extend step 6 to TB6 and add a Revisions line to the security model. Add a step that removes the CG18/CG19/CG40 bullets and "once added" from `docs/coding-guidelines.md` and adds a Revisions line there. Add that file to WP1. |
| P3 | minor | Step 7; Tests E2.1, E1.1 | On this checkout (`core.autocrlf=true`), every tracked text file except scores.js shows `w/crlf` today, and adding the attribute does not rewrite them. So "`git ls-files --eol` lists no ... `crlf` entries" fails even when the result is correct, which invites a destructive re-checkout. `git add --renormalize .` implies `-u`, so it also stages the PM's modified `docs/work/TRACKER.md`, and "lists only the files in WP1" fails too. | Check only the `i/` and `attr/` columns (no `i/-text`, no `i/crlf`). Run the renormalize check right after step 3, before the other edits, or say that `docs/work/` changes are expected. In E1.1, expect `i/lf ... attr/text=auto eol=lf` and leave the `w/` value out. |
| P4 | minor | Step 4; Risks; Security considerations ("no runtime change") | I resolved `api/package.json` today (npm 10.9.8): `@azure/functions` 4.17.1 (engines `>=20.0`), `@azure/data-tables` 13.3.2 (`>=20.0.0`), and the `@azure/core-*`, `@azure/logger` and `@typespec/ts-http-runtime` packages all `>=22.0.0`. The production runtime is pinned to `node:18` (`staticwebapp.config.json`, A1, CG38 must). A fresh SWA build without a lockfile already gets the same set, so the lockfile adds no new risk. But the plan does not say this, and E3.1 runs `npm ci` only on local Node 22. | Add a Risks bullet: the pinned set declares engines >=20/>=22 against the `node:18` runtime. This matches what every fresh build already deploys, and raising the pin is the later item in A1 and T11. Record any `EBADENGINE` warnings from `npm ci`. Drop "Node 18 or 22" from step 4 in favour of the Node version used, recorded in the implementation notes. |

## Attacks the plan survived
- Regex equivalence: the line 30 bytes are NUL and 0x1F inside `[/\\#?...-...]` (`cat -A`). `[/\\#?\x00-\x1f]` is the same set, so E1.2 and E1.3 hold, and the old-vs-new harness from `git show HEAD:` is a valid test.
- `.gitattributes` order: `* text=auto eol=lf` above `docs/work/TRACKER.md merge=union` keeps the union merge, because the attributes do not overlap.
- Renormalization content: every tracked file is `i/lf` except scores.js, and the scores.js blob has no CR. So renormalize changes no stored content (E2.1's assumption holds).
- Binary files: none are tracked, so `text=auto` misclassifies nothing.
- AC3 ranges: resolution gives 4.x and 13.x within the carets, and `npm install --package-lock-only` leaves `package.json` alone. The lockfile is version 3, which the npm in Node 18 and in Oryx can read.
- README: line 31 is `npm install` in the API run section, so step 5 targets the right line (CG63).
- An alternative approach (escape the regex only and defer the attributes) is not simpler, and the request asks for all three.
- Size S: the changes are small and mostly generated or documentation, so the rating is not understated.

## Checked and fine
- `api/` has no lockfile; `.gitattributes` has only the TRACKER line; there is no `.editorconfig`.
- CG18, CG19 and CG40 wording matches steps 1-4. T8 stays `open` because of open question 3, as the plan says.
- The plan is about 4 KB, within the S budget.
