VERDICT: APPROVED

# UX review: FEAT-004 Link to the code on GitHub, round 2

**Reviewed:** the changes since round 1 (`node .devagents/devagents.mjs changes FEAT-004-link-to-the-code-on-github --since 1`). The only change a user could notice is the UX31 wording in `docs/ux-guidelines.md`. `index.html` is unchanged since round 1. I checked against `docs/ux-guidelines.md` (UX31) and the key-handler code in `index.html`. I did not open the running app this round, because no UI code changed.

## What I checked
- **Earlier findings:** round 1 had no `blocker` or `major` findings. U1 (nit: no cue that the link opens a new tab) was not changed. That is allowed for a nit, and the PM's log records the reason: the link text is the user's own wording.
- **UX31 (fixes Q7):** the guideline now says global shortcuts act only "when focus is not on a button, link or input". That matches the code. `isControl` (`index.html:637-639`) treats any focused element other than `body` or `html` as a control, so a focused link does not trigger Enter or Space to start or restart. The guideline and the code now agree.
- **Other changes:** `docs/security-model.md` (AS7, T7, revision lines) and `docs/work/TRACKER.md` do not affect the user interface, so I did not review them.

## Findings
None.

## Notes for the PM
- **App preview:** I did not start it, so there was nothing to stop. Round 1 covered the running app, and no UI code has changed since then.
- **U1:** it is still open as an optional nit. Nothing more is needed unless the user wants a "new tab" cue.
- **Brief:** it held only the template fields and the task. The background context attached to the spawn held the user's earlier answers, which are already recorded as D1-D4 in `status.md`. Nothing in it told me what to find or which verdict to give.

Item folder: C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-004-link-to-the-code-on-github\docs\work\FEAT-004-link-to-the-code-on-github (save as reviews/ux-r2.md)
