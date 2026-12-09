# Huff n Puff — notes for contributors (and Claude)

## Shipping
- Every push updates `js/changelog.js`: add an entry at the top (or extend the newest one if it hasn't
  shipped yet) and bump the version. Patch `x.y.Z` for fixes and polish, minor `x.Y.0` for new features,
  major `X.0.0` for a big change in what the app is. Write notes for users, not developers.
- Keep `const VERSION = 'pulse-vX.Y.Z'` in `sw.js` in step (the deploy swaps in the commit hash anyway).
- New files the app loads go in the service worker's `ASSETS` list in `sw.js`.
- Smoke tests: `npx http-server -p 8080 -s -c-1 .` then `node tools/smoke.mjs` (and smoke2–6).
  Playwright must match the browsers in `/opt/pw-browsers` (`npm i --no-save playwright@<version>`).

## Moves (`js/exercises.js`)
- New or changed moves: `node tools/check-poses.mjs <ids>`, and `node tools/contact.mjs out.png id1,id2` for a
  contact sheet of their key poses (`CHAR=pip` renders them all on a human-shaped body). Look at them.
- Give every new move a cast member in `ASSIGN` (`js/cast.js`) whose personality and body suit it
  (Bruno's bean body is too wide for close-to-body bar paths).
- Moves on gym kit get a `MACHINE` entry naming the exact machine or station, with cable setup
  (pulley height, handle) — it shows on the move page, in workout rows and in the player.
- Equipment keys live in `EQUIPMENT` / `EQUIP_GROUPS`; anything new joins a group (and `GYM_KIT` if it's gym kit),
  and gets an area in `ZONE_BY_KIT` (`js/workouts.js`).

## Designing workouts (`js/workouts.js`)
- Gym sessions (`g({...})`) should estimate 40–50 minutes with `estimateMinutes` (it counts each item's
  `rest` between self-paced sets) and open with a few minutes on a cardio machine.
- Order matters: big compound lifts before isolation, hinges before the machines that tire the same muscles,
  floor/mat work at the end. Gym sessions are re-ordered by `flow()` into areas of the gym (cardio, racks,
  free weights, machines, cables, rig, turf, floor) in the order each area is first needed — so author items
  in training order and check the flowed result reads as a sensible walk round the gym.
- Never make a session depend on one piece of kit: gym sessions swap moves needing switched-off kit for the
  closest loaded alternative (`adaptWorkout`), and a plan falls back if a session loses too much.
- The weekly plan is never rewritten by the Gym / Home switch: `placedPlan()` maps each planned session to a
  counterpart for where you train. Any new session should have a sensible counterpart (same focus/level).
- Swaps are stored by the item's original index (`_i`), so re-ordering is safe; keep `_i` when transforming items.
