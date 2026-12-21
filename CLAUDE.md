# Huff n Puff — notes for contributors (and Claude)

The full guide (architecture, data, tools, the owner's taste and preferences, known issues) is in
`AGENTS.md`. Read it before a non-trivial change; these are the rules you must not skip.

## Shipping
- Every push updates `js/changelog.js`: add an entry at the top (or extend the newest one if it hasn't
  shipped yet) and bump the version. Patch `x.y.Z` for fixes and polish, minor `x.Y.0` for new features,
  major `X.0.0` for a big change in what the app is. Write notes for users, not developers.
- Keep `const VERSION = 'pulse-vX.Y.Z'` in `sw.js` in step (the deploy swaps in the commit hash anyway).
- New files the app loads go in the service worker's `ASSETS` list in `sw.js`.
- Smoke tests: `npx http-server -p 8080 -s -c-1 .` then `node tools/smoke.mjs` (and smoke2–7).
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
- Gym sessions (`g({...})`) should estimate 40–50 minutes with `estimateMinutes` and open with a few minutes on a
  cardio machine. The estimate is real-world time, calibrated against actual sessions: per gym move ~3½ min to get
  to and set up the station (warm-up set included), ~35 s handling per set, 4 s a rep, plus each item's `rest`
  between sets (lighter overheads at home). That means about 4–5 moves per gym session, not 8–9.
- Smoke7 covers editing mid-workout (swipe to remove + undo, hold-and-drag reorder, add a cool-down).
- Cool-downs (`cooldownFor`) are chosen from `STRETCHES` by the muscle load of the session's actual items
  (main muscles ×2, sets multiply, cardio blocks half). A new stretch goes in `STRETCHES` with honest primary /
  secondary muscles; a new move's muscles decide which stretches follow it.
- Order matters: big compound lifts before isolation, hinges before the machines that tire the same muscles,
  floor/mat work at the end. Gym sessions are re-ordered by `flow()` into areas of the gym (cardio, racks,
  free weights, machines, cables, rig, turf, floor) in the order each area is first needed — so author items
  in training order and check the flowed result reads as a sensible walk round the gym.
- Never make a session depend on one piece of kit: gym sessions swap moves needing switched-off kit for the
  closest loaded alternative (`adaptWorkout`), and a plan falls back if a session loses too much.
- The weekly plan is never rewritten by the Gym / Home switch: `placedPlan()` maps each planned session to a
  counterpart for where you train. Any new session should have a sensible counterpart (same focus/level).
- Weekly plan: the rotation (`gymRotation` / the home switch in `generatePlan`) sets the kind of session per day;
  `planFrom` then orders the week (missed sessions first, then the family trained longest ago) and picks a
  version per family (`FAMILY`: A/B variants) by recency and last week's muscle load. `weeklyReplan()` rebuilds it
  once a week (`planWeek`, `autoPlan` setting). A new session needs a `FAMILY` entry to join the rotation.
- Swaps are stored by the item's original index (`_i`), so re-ordering is safe; keep `_i` when transforming items.
