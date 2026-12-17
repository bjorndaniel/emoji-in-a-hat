# Request: BUG-004 Hard to play on a phone

**ID:** BUG-004  **Type:** BUG
**Requested by:** user, 2026-12-17

## What the user asked for
"It works really poorly on a phone, the hat is to bit and it jumps to far so it is almost impossible to catch anything. Desktop works great"

Clarified at intake: "to bit" means too big (D1). Touch control becomes a relative drag (D2).

## Problem / motivation
- The hat is a fixed `HAT_WIDTH = 160` CSS px (`index.html:441`) on every screen: about 43% of a 375 px phone, 50% of a 320 px one.
- Touch sets `hat.targetX` to the finger's x on `pointerdown` and `pointermove` (`index.html:606-608`, `643-651`), so touching anywhere makes the hat jump there, and the finger covers the hat.
- Desktop (mouse and keyboard) plays well and must not change.

## Acceptance criteria
- [ ] AC1: The hat's base width scales with the viewport width: 25% of `W`, at least 90 px, at most 160 px. Power-ups scale from that base. (D1)
  - E1.1: W = 375 (phone portrait) → base width ≈ 94 px (D1)
  - E1.2: W = 320 → 90 px (the minimum; 25% would be 80) (D1)
  - E1.3: W = 640 → 160 px; W = 1920 → 160 px (desktop unchanged) (D1, user: "Desktop works great")
  - E1.4: W = 375 with Bigger hat active → 1.5 × base ≈ 141 px; when it expires → back to ≈ 94 px (D1, FEAT-002 `BIG_HAT_SCALE`)
  - E1.5: rotating the phone or resizing the window mid-round → width recomputed for the new W, hat stays on screen (assumed)
- [ ] AC2: On touch (and pen), dragging moves the hat relative to where it is: the hat moves by the finger's horizontal movement, 1:1, from wherever the finger starts. (D2)
  - E2.1: hat at x = 100, finger touches down at x = 300 → hat stays at 100 (no jump) (D2)
  - E2.2: then the finger slides from 300 to 340 → hat moves to 140 (D2; 1:1 assumed)
  - E2.3: the finger slides past the edge → the hat stops at the edge (clamped) and moves back as soon as the finger reverses, without having to make up the overshoot first (assumed)
  - E2.4: finger lifted and put down elsewhere → no jump; the next drag moves from the hat's current x (D2)
  - E2.5: a finger resting during the countdown after a pause → once play resumes, dragging moves the hat relative, no jump (FEAT-001, `index.html:645`)
  - E2.6: a second finger touching while the first drags → the hat does not jump (assumed)
- [ ] AC3: Desktop control is unchanged.
  - E3.1: mouse move → the hat follows the pointer's x as today (user)
  - E3.2: ← → / A D → the hat moves at `HAT_SPEED` as today (user)
- [ ] AC4: Catching stays fair on a phone: the catch area follows the smaller hat (the mouth is still 60% of `hat.w`, `index.html:861`) and the hat is still clearly visible. (D1, assumed)
  - E4.1: W = 375, an emoji falling into the centre of the ≈ 94 px hat → caught (assumed)
  - E4.2: hat drawing (brim, band, crown) scales with the width and keeps its proportions (assumed)

## Questions
- Q1 → D1, see AC1. Q2 → D2, see AC2. None open.

## Project context
- `docs/ux-guidelines.md`: UX6 (who: phones, touch, portrait first), UX30 (playable by touch drag, mouse move, keyboard), UX45 (touch hint "Drag to move the hat"), UX50 (mobile first, 320 px up), UX37 (`touch-action: none` on the canvas only).
- `docs/work/FEAT-002-power-ups/`: Bigger hat (`BIG_HAT_SCALE = 1.5`, `setHatWidth`), Magnet.
- `docs/work/FEAT-001-pause/`: a finger resting during the countdown must still drag once play resumes.
- `docs/work/BUG-002-*`: small screens and zoom work.
- `docs/architecture.md`, `docs/coding-guidelines.md`: single-file `index.html`, no test framework (manual and scripted checks).

## For bugs: reproduction
- Device: phone in portrait (about 375 × 800 CSS px), live site https://red-desert-083f7c603.6.azurestaticapps.net
- Steps: start a round, touch and drag to catch emoji.
- Actual: the hat fills almost half the width; touching makes it jump to the finger, which hides it; catching is almost impossible.
- Expected: a hat sized for the screen that moves smoothly with the finger's drag, from where it is.

## Constraints and non-goals
- Desktop feel stays the same: mouse absolute follow, keyboard speed, 160 px hat.
- No new on-screen controls. Emoji sizes, fall speeds and spawn rates are not in scope unless the plan shows that they break AC4.
