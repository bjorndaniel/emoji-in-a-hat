<!-- Saved verbatim by Zelda (PM) from Lara (tester) r1 final response; the tester did not write this file. -->
RESULT: PASS (round 1)
ACs verified: 5/5 (examples E1.1–E5.3, all with values)
Suite: The project has no automated tests, lint, typecheck or build (A5, CG50). I ran the plan's manual checks with Playwright scripts (not added to the repo) in Chrome 159 (desktop), Chrome 159 (touch emulation, 390x780) and Firefox 162. All passed.
- Tests added: 0. CG50 has no automated tests; the driver scripts are in C:/tmp/pw2.cjs and C:/tmp/pw3.cjs.
- Breaks: not run, because there are no automated tests to break.
- Failures: none.
- Pre-existing failures: none.

Method: the scripts drive `index.html` from a scratch copy in C:/tmp/f1/. The copy only adds a `window.__st()` and `window.__setScore()` hook so I could read state and set the score. Production code is untouched.

Passed in all three browsers unless noted:
- **P1:** Play, then Escape, pauses after a mouse-click start. Play Again by click, then Escape, also pauses. Both work in Chrome and Firefox. Safari was not tested.
- **P2:** `#hud` is inert while paused and not inert after End round or Play Again.
- **P4:** Ctrl+P is ignored.
- **AC1:**
  - E1.1 (Escape) and E1.2 (P) pause the round.
  - E1.3 (⏸ tap, touch emulation).
  - E1.5: a window blur pauses.
  - E1.6: Escape and P do nothing on the start and game-over screens.
  - E1.7: ⏸ is at least 44x44, has the name "Pause", and `.stat` pills have `pointer-events: none`.
- **AC2:**
  - E2.1: after 3 s paused, score, lives, emoji count, hat x and a canvas pixel hash are identical. Holding →, dragging and moving the mouse while paused change nothing.
  - E2.2: `elapsed` is unchanged by the pause. After the countdown it is off by at most one frame (0 ms in Chrome, 15.6 ms in Firefox).
  - E2.3: the hat does not jump after the countdown.
- **AC3:**
  - E3.1: focus is on Resume.
  - E3.2: Escape, P and a click on Resume each start the countdown.
  - E3.3: after a tab-hidden pause and return, the round is still paused.
  - E3.4: still paused after 3 s.
  - E3.5: Enter and Space on a focused End round go to game over, not the countdown.
- **AC4:**
  - E4.1: the overlay closes and #countdown shows "3", "2", "1" then "". In-page timings are 1, 530, 1030 and 1530 ms in Chrome, and 1, 494, 993 and 1527 ms in Firefox.
  - E4.2: Escape and P during the countdown pause again, with the overlay shown and the countdown cleared.
  - E4.3: a blur during the countdown pauses.
  - E4.4: nothing moves during the countdown.
- **AC5:**
  - E5.1: with best set to 20 before load, score 12 and End round show "12" and "Best: 20", and Save is enabled.
  - E5.2: score 25 shows 🏆 and "Best: 25".
  - E5.3: score 0 shows 0.
- **Regression:** losing the last life still ends the round. Play Again starts a clean round with no overlay or countdown text left.

Limits, not failures:
- **E1.4:** a real tab switch (new page, bringToFront) did not fire `visibilitychange` in the headless driver. I simulated it by setting `document.hidden` to true and dispatching `visibilitychange`. The pause path ran, and the round stayed paused after return. A real tab switch in a headed browser is unverified.
- **E3.4:** I waited 3 s, not 5 minutes. The code has no timer that resumes a paused round.
- **E2.2:** I read `elapsed` through the instrumented copy, not a DevTools logpoint (P5). That is equivalent, and it avoids DevTools focus triggering the blur pause.
- **Early timing run:** in the first Firefox run the countdown showed 2303 ms. That figure came from slow Playwright polling, not from the game. The in-page MutationObserver timings above (1527 ms) are the real measurement.
- **E5.1 first run:** my script set `eih_best` after load, but the game reads it only at load. I fixed the script, and the re-run passed.

## Round 2
RESULT: PASS
Suite: no automated tests, lint, typecheck or build exist (A5, CG50). Manual Playwright checks in Chrome 159 and Firefox 162 (scripts in C:/tmp, not in the repo, on an instrumented scratch copy).
Tests added: 0. Breaks: not run (no automated tests).
- Re-run of the round 1 driver (C:/tmp/pw2b.cjs, pw3b.cjs): all ACs AC1-AC5 and P1-P4 still pass. Two known script artifacts: E4.1 wall-clock polling (in-page countdown 3/2/1/"" at 0/483/983/1483 ms Chrome, 0/491/993/1492 ms Firefox) and E5.1 in pw2 (eih_best set after load; pw3 shows "12" and "Best: 20").
- Q3 (pw4.cjs): pause, hold ArrowRight, window blur, Resume: keys and pointerDown are cleared, and the hat does not move after the countdown. Pass in both browsers.
- C1: touch pointerdown during the countdown sets pointerDown with no hat jump. After PLAY starts, a pointermove drags the hat. Pass in both.
- U1: Enter on Play, then Tab, focuses the pause button and the round stays PLAY. Enter on it pauses. After Resume with Enter, Tab again reaches the pause button. Pass in both.
- Limits: real tab switch and `pointer: coarse` unverified, as in round 1.
Failures: none. Pre-existing failures: none.
