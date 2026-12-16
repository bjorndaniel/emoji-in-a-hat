# Plan: CHORE-005 Repo hygiene: text files and API lockfile

**Status:** implemented 2026-12-16
**Size:** S (3 small edits plus a generated lockfile, no new dependency)
**Security-sensitive:** yes (commits the lockfile that fixes the whole transitive dependency tree run with the storage key, T10/TB6; edits the sanitizer for the untrusted `x-forwarded-for` header, T4/T8; changes threat statuses in the security model)
**UI-facing:** no

## Summary
Replace the two literal control bytes (0x00, 0x1F) in the `clientIp` sanitizer regex at `api/src/functions/scores.js:30` with `\x00-\x1f` escapes, so git treats the file as text and behaviour is identical. Add `.editorconfig`, add `* text=auto eol=lf` to `.gitattributes`, and generate and commit `api/package-lock.json`. README gets `npm ci` for the API. The security model (T10 mitigated, TB6 controls, T8 binary-diff part fixed) and the coding guidelines' open questions (CG18/CG19/CG40 resolved) are updated. The lockfile pins what a fresh build already deploys today, including packages declaring engines >=20/>=22 against the `node:18` pin (see Risks). No architecture change.

## Context found
- Guidelines: CG18, CG19, CG40, CG43, CG63 in `docs/coding-guidelines.md`; D3 and D4 of CHORE-004.
- `docs/security-model.md`: T4, T8, T10, T11, TB6.
- Verified: line 30 holds `[/\\#?<NUL>-<US>]` (bytes seen with `cat -A` as `^@` and `^_`); `git ls-files --eol` shows `i/-text`; no `.editorconfig`; `.gitattributes` has only the TRACKER union line; `api/` has no lockfile; `api/package.json` ranges as in AC3; every other tracked file is `i/lf`.

## Work packages
### WP1 (deps: -) Size S, security-sensitive: yes
Files: `api/src/functions/scores.js`, `.editorconfig`, `.gitattributes`, `api/package-lock.json`, `README.md`, `docs/security-model.md`, `docs/coding-guidelines.md`.

## Steps
1. `scores.js:30`: change the class to `/[/\\#?\x00-\x1f]/g` (same set, same replacement `_`). Touch nothing else.
2. Create `.editorconfig`: `root = true`; `[*]` with `charset = utf-8`, `end_of_line = lf`, `indent_style = space`, `indent_size = 2`, `insert_final_newline = true`.
3. `.gitattributes`: add `* text=auto eol=lf` above the existing `docs/work/TRACKER.md merge=union` line (keep it). Right after this step, before steps 4-6, run the renormalize check (E2.1).
4. In `api/`: `npm install --package-lock-only` with the local Node (record its version and any `EBADENGINE` warnings in the implementation notes; registry must be reachable). Check `@azure/functions` resolves to 4.x and `@azure/data-tables` to 13.x, and that `package.json` is unchanged. Commit the lockfile.
5. `README.md` (API run section, line ~31): replace `npm install` with `npm ci` and add one sentence: the lockfile is committed; use `npm install` only to change dependencies, then commit the updated lockfile (CG63).
6. `docs/security-model.md`: T10 mitigation becomes "`api/package-lock.json` committed", status `mitigated`. T8 stays `open` (the unreviewed-push part remains, open question 3); its mitigation text records that the binary-diff part is fixed by escapes and `.gitattributes`. TB6: drop "(no lockfile)" and set controls to "npm tree pinned with integrity hashes by `api/package-lock.json`" (actions unchanged). TB2: no change (the replaced set is the same). Add a Revisions line for CHORE-005.
7. `docs/coding-guidelines.md`: remove the CG18, CG19 and CG40 bullets from **Open questions** (keep CG20, CG14, CG36); in the Tools table's "All text files" row drop ", once added". Add a Revisions line for CHORE-005.
8. Verify: `git ls-files --eol` shows no `i/-text` or `i/crlf` entry and every text file has `attr/text=auto eol=lf`. Ignore the `w/` column: with `core.autocrlf=true`, existing Windows checkouts keep `w/crlf` until files are touched; do not re-checkout to "fix" it.

## Tests
No automated tests (A5, CG51: manual checks listed). Manual checks:

| Example | Check |
|---|---|
| E1.1 | `git ls-files --eol api/src/functions/scores.js` → `i/lf` and `attr/text=auto eol=lf` (the `w/` value is not checked) |
| E1.2 | `node -e` on the old regex (from `git show HEAD:api/src/functions/scores.js`) and the new one over strings with `\x00`, `\x1f`, `/`, `\`, `#`, `?` → identical output; `\x20` and `\x7f` unchanged by both |
| E1.3 | Same harness: "203.0.113.7" and "2001:db8::1" → unchanged by both regexes |
| E2.1 | Right after step 3: `git add --renormalize .` then `git diff --cached --stat` lists only `scores.js` and `.gitattributes` (plus PM changes under `docs/work/`, which `--renormalize` stages as it implies `-u`; expected); the `scores.js` change is the step 1 edit only |
| E3.1 | `cd api && npm ci` exits 0; Node version and any `EBADENGINE` warnings recorded in the implementation notes |

## Security considerations
Touches TB1/TB2 (the `x-forwarded-for` sanitizer, T4) without changing behaviour, and TB6 (dependencies). The sanitizer set is byte-for-byte equivalent, so the rowKey-injection protection (T8 context) is unchanged. The lockfile pins transitive dependencies with integrity hashes, addressing T10; no new dependency, versions within the existing caret ranges. No secrets involved. CI (T7) is not changed; the SWA build may now use the lockfile, which is the intended effect.

## Risks and rollback
- `eol=lf` on a Windows checkout rewrites working files; the repo is already LF so low risk. If `--renormalize` shows changes, stop and investigate.
- Engines: the resolved set declares `>=20` (`@azure/functions` 4.x, `@azure/data-tables` 13.x) and `>=22` (`@azure/core-*`, `@azure/logger`, `@typespec/ts-http-runtime`) while production is pinned to `node:18` (A1, CG38). A fresh build without a lockfile already gets this same set, so the lockfile adds no new risk; raising the pin is the later item in A1 and T11. Do not downgrade packages to satisfy Node 18 here (out of scope).
- Lockfile may resolve newer minors than production runs: acceptable within the ranges.
- Rollback: revert the commit.

## Revisions
- r2 P1: Security-sensitive set to yes for the item and WP1, with reason.
- r2 P2: step 6 extended to TB6 and a Revisions line; new step 7 for `docs/coding-guidelines.md` (added to WP1).
- r2 P3: verification checks only `i/` and `attr/` columns; renormalize check moved to right after step 3; E1.1 and E2.1 updated.
- r2 P4: engines risk added; step 4 records the Node version used and `EBADENGINE` warnings; E3.1 updated.
