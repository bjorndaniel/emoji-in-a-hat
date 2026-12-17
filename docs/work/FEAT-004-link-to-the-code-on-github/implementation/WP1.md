# Implementation: FEAT-004 Link to the code on GitHub — WP1

## Round 1
**Plan steps covered:** WP1 steps 1, 2, 3, 4, 5, 6
**Addresses findings:** n/a
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified: `.code-link` CSS after `.hint-coarse`; link after the start-screen hints and after the Game Over hint; click listener that blurs the link after a pointer click |
| `docs/ux-guidelines.md` | modified: UX21 covers external text links; UX31 covers links and the blur; revision line for FEAT-004 |
| `docs/security-model.md` | modified: AC5 and T15 note the public repository; revision line for FEAT-004 |

### Deviations from plan
None.

### Commands run
- Parsed the inline `<script>` in `index.html` with `new Function` → parses.
- No formatter, linter or test framework is configured in the repository (no `package.json`, no Prettier config, A5), so no formatter was run. Browser checks are left to the Tester.

## Round 2
**Plan steps covered:** n/a (review fixes only)
**Addresses findings:** Q7 (fixed), C1 (fixed), S1 (fixed through T7); U1 (not changed, see below)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `docs/security-model.md` | modified: T7 gap no longer says the old `emoji-hat-deployer` principal and `AZURE_CREDENTIALS` secret exist; it records that the PM confirmed on 2026-12-17 that neither exists (`az ad app list`, `az ad sp list`, `gh secret list`); FEAT-004 revisions line moved after BUG-003 (C1); AS7 and T7 no longer say the `github-pull-request` federated credential exists (the PM checked on 2026-12-17 that only `github-main` exists, so same-repo PR branches cannot sign in); new revisions line for the T7 and AS7 correction |
| `docs/ux-guidelines.md` | modified: UX31 global-shortcut sentence now says "a button, link or input" (Q7) |

### Findings addressed
- Q7: fixed, `docs/ux-guidelines.md` UX31.
- C1: fixed, FEAT-004 revisions line moved to the end of the list.
- S1: fixed by the T7 and AS7 correction. The old principal and secret are gone, and the `github-pull-request` federated credential does not exist (only `github-main`), so the same-repo PR gap no longer applies. The README migration command at `README.md:175` still deletes that credential; it is outside this package, so I did not change it.
- U1: not changed. It is an optional nit that needs a copy decision (a visible or visually hidden "opens in a new tab" cue on `index.html`), and this round is scoped to the T7 correction. Left for the PM to decide.

### Deviations from plan
None.

### Commands run
- No formatter, linter or test framework is configured (A5), so none was run. Edits are plain text inside existing table cells and list items; no pipe characters were added to table rows.
