VERDICT: APPROVED

# Plan review: CHORE-008 Align deploy with goa-gester, round 3

**Reviewed:** plan
**Reviewer:** Phoenix (Plan Reviewer)

## Earlier findings
| ID | Severity | Status | Note |
|----|----------|--------|------|
| P1 | major | resolved | Resolved in round 2. No change since |
| P2 | minor | resolved | Resolved in round 2 |
| P3 | minor | resolved | Resolved in round 2 |
| P4 | minor | resolved | Resolved in round 2 |
| P5 | minor | resolved | Resolved in round 2. The plan grew to 18.9 KB with the P6 fix (see P7) |
| P6 | major | resolved | All four required changes are in the plan. (1) Step 2a puts the guard in `.github/scripts/stage-site.sh`. The guard covers local `src`/`href` in `index.html`, `manifest.json` `icons[].src` and a root `favicon.ico`, and it skips `http(s):`, `//`, `data:`, `mailto:` and `#`. It also fails if an allowlisted file is missing. Step 1 runs it in `checks.yml`, which runs on PRs and gates deploy. (2) Step 2a has the FEAT-003 note, and Context found now says "at base `f7aaf1a`". (3) There is an E7.3 test row, with both negative cases each naming its file and with the `https`/`data:` skips. (4) README (step 4), A7 (step 6), Risks, Summary and Revisions all name the guard |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P7 | minor | whole plan | At 18.9 KB the plan is almost twice the M budget (about 10 KB), up from 16 KB in round 2 | No change needed for approval. In any later revision, trim it rather than grow it |
| P8 | minor | Step 2a "Collect referenced files" | The guard reads only double-quoted `src="…"`/`href="…"` and `manifest.json`. It misses `srcset`, single-quoted or unquoted attributes, and a manifest with another name (for example `site.webmanifest`). That manifest file would still be caught through its `href`, but its icons would not. goa-gester uses double quotes and `manifest.json`, so FEAT-003 most likely does too | Implementer: match `'` as well as `"` quotes. Optionally take the manifest path from `<link rel="manifest" href>` instead of hard-coding `manifest.json` |
| P9 | nit | Revisions | The "r3 P6" line sits between "r2 P4" and "r2 P5" | Move it to the end |

## Attacks the plan survived
- False positives at base: `index.html` in the worktree has no `src` or `href` text at all, not even in its inline JS, so the guard passes at base. E7.1 still gets exactly two files.
- PR gate: the "Site files" step in `checks.yml` runs on the runner, not in the `azure/cli` container. A PR that adds `<link rel="icon">` without allowlisting the file fails before merge, in either merge order with FEAT-003.
- A silent icon miss via `navigationFallback` (the 200 HTML body): it cannot happen for a referenced file now, because the guard fails before upload.
- A root `favicon.ico` the page does not reference (browsers request it implicitly): it is still required in the allowlist. The E7.3 row tests exactly that case.
- Manifest icons with a leading `/` or `./`: the guard strips the prefix before comparing. The manifest sits at the root, so the relative resolution matches.
- Tester tooling: `jq`, Python and GNU `cp` (with `--parents`) are on this machine, and `jq` is on `ubuntu-latest`. The E7.3 script test can run locally.
- `deploy` stages with the same script after `checks` has passed. The guard and the upload cannot disagree, because both read one `SITE_FILES` array.

Paths: plan `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-008-align-deploy-with-goa-gester\docs\work\CHORE-008-align-deploy-with-goa-gester\plan.md`; previous review `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-008-align-deploy-with-goa-gester\docs\work\CHORE-008-align-deploy-with-goa-gester\reviews\plan-r2.md`; page checked `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-008-align-deploy-with-goa-gester\index.html`.
