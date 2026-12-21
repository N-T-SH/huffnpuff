# Huff n Puff — guide for agents

Everything another agent (or person) needs to pick this project up: how to get at it, how it fits together,
how to change it safely, and — just as important — the taste and preferences of the owner, learned over many
rounds of feedback. Read this before changing anything. It is self-contained: everything in `CLAUDE.md` (a
short checklist for Claude Code sessions) is covered here too.

---

## 1. What it is

**Huff n Puff** (huffnpuff.club) is an offline-first workout PWA. A crew of seven 3D clay characters perform
every move, a voice coach talks you through it, and it plans and tracks your training. It is used daily by
its owner at a real gym (Game Theory, Bengaluru), so it's tested against real workouts — durations, equipment
and flow matter as much as looks.

- **Vanilla ES modules, no build step, no framework.** Open `index.html` through any static server and it runs.
- **3D:** a vendored, trimmed three.js (`js/vendor/three.js`); every character, prop and set is built in code.
- **Data stays on the device** (IndexedDB, with a localStorage fallback). No accounts, no backend, no cookies.
- **Hosting:** GitHub Pages from the `gh-pages` branch, custom domain via `CNAME`.

## 2. Access & where things live

| What | Where |
|---|---|
| Repository | `N-T-SH/pulse` on GitHub |
| Working + default branch | `claude/pulse-workout-tracker-pwa-70sr3d` (it *is* the default branch; deploys only run for the default branch) |
| Live site | https://huffnpuff.club (served from `gh-pages`, which the deploy force-pushes; never edit `gh-pages` by hand) |
| Deploy | `.github/workflows/pages.yml`, on every push to the default branch, ~1–3 min |
| Domain | registered at Spaceship; `CNAME` file in the repo (a `PAGES_DOMAIN` repo variable would override it) |
| Analytics | GoatCounter, site code in the `GOATCOUNTER_CODE` **repository variable** (not an environment variable); dashboard at huffnpuff.goatcounter.com |
| Feedback | "Send feedback" opens a `mailto:` to `hello@huffnpuff.club` (forwarding is set up by the owner at the registrar; don't assume it works) |
| Voice clips | recorded at deploy time with edge-tts (`tools/build-audio.py`), 7 voices, cached between deploys; repo vars `TTS_VOICES`, `TTS_RATE` |

**Checking what's live:** `curl -sS https://huffnpuff.club/js/changelog.js | grep -m1 "v: '"` shows the
deployed version; `git log -1 origin/gh-pages` shows the deploy commit (its message names the source commit).

**Cloud sandbox notes** (Claude Code on the web): outbound traffic goes through a proxy with an allowlist;
`huffnpuff.club` and `huffnpuff.goatcounter.com` are allowed. Headless Chromium can't load the live site over
HTTPS (the proxy's CA isn't trusted by it) — test against the local server instead, and never disable TLS
checks. Playwright must match the browsers in `/opt/pw-browsers`; at the time of writing that's
`npm i --no-save playwright@1.63.0` (check `browsers.json` revision vs. the folder names if it fails).

## 3. Running it

```bash
npx http-server -p 8080 -s -c-1 .        # any static server works; -c-1 disables caching
open http://localhost:8080
```

Analytics never send from `localhost`. To start fresh in a browser, clear site data (IndexedDB + caches).

## 4. Map of the code

```
index.html              shell, meta/OG tags, the app's <main>, toasts host
manifest.webmanifest    PWA manifest. Keep theme/background colour dark (#1a1524): a yellow value there showed
                        as a yellow strip under the app on Android, which the owner spotted and had removed
sw.js                   service worker: precaches ASSETS (cache-first), network-first navigation
css/app.css             all styles; CSS variables at the top (colours, clay shadows, fonts)
js/app.js               router (hash routes), boot, weekly re-plan, install prompt, VERSION (from changelog)
js/store.js             IndexedDB store: profile, settings (DEFAULT_SETTINGS), sessions, plan, swaps, levels…
js/exercises.js         THE move library: EQUIPMENT, EQUIP_GROUPS, GYM_KIT, every move + its animation, MACHINE labels
js/workouts.js          built-in workouts, limits/swaps/adaptation, gym flow, Gym/Home mapping,
                        progression, cool-downs, estimates, weekly plan generator
js/cast.js              the 7 characters, who performs which move (ASSIGN), the user's clay twin (avatar)
js/clay.js              2D rig (forward kinematics, timing) + SVG fallback renderer + ClayPlayer wrapper
js/clay3d.js            3D stage: Stage, ClayPlayer3D, renderStill (thumbnails), close-ups, power limits
js/c3d/character.js     clay bodies from part specs (body/hair/hat/face/outfit), posing, faces
js/c3d/props.js         exercise props: benches, bars, weights, gym machines, cables, cardio machines…
js/c3d/sets.js          the 7 miniature sets (studio, workbench, aerobics, disco, forest, tower, kitchen)
js/c3d/director.js      rest-period films: handovers between characters, breathers, get-ready acts
js/c3d/acts.js          the little acted moments used in rests
js/c3d/faces.js hands.js kit.js   expressions, clay hands, geometry/material helpers
js/audio.js             beeps (WebAudio), voice clips / device speech, haptics, wake lock
js/voice-lines.js       every line the coach can say (input to the clip recorder)
js/stats.js             totals, streaks, PRs, badges, muscle load
js/analytics.js         GoatCounter beacon (cookie-free, opt-out, DNT/GPC respected, ids stripped)
js/changelog.js         What's new + the app version (first entry)
js/sharecard.js         share-a-workout image card
js/views/*.js           one module per screen (home, workouts, library, player, summary, progress,
                        profile, more, character, cast, builder, onboarding, shared, changelog…)
                        plus shared pieces: avatar-editor, equip-picker, progression
tools/                  dev tools (see §7); never shipped
```

**Views** export `{ tab, title, render(params, query), mount(root) → cleanup }`. Routes are registered in
`js/app.js`. Re-render a view with `go(path, { replace: true })`.

## 5. Data model (what's stored)

All in `store` (`get(key)`, `set(key, val)`, `setSetting(key, val)`, `settings()`):

- `profile`: name, goal, level, equipment (array of `EQUIPMENT` keys), homeEquipment, limits, days, weight…
- `settings`: see `DEFAULT_SETTINGS` in `js/store.js` (units, theme, voice, moveRest, batterySaver, analytics,
  autoPlan, where ('gym'|'home'), avatar, …). Add new settings there with a default.
- `plan`: `{ weekday: workoutId }` — the saved weekly plan. **Never rewritten by the Gym/Home switch.**
- `planWeek`: the week the plan was last (re)built for (drives `weeklyReplan()`).
- `sessions`: finished workouts (entries with done sets, duration = active time only, PRs, rating).
- `swaps`: `{ workoutId: { itemIndex: { from, to } } }` (older entries are a bare move id).
- `levels`: progressive overload state per workout. `favorites`, `custom` (user-built workouts), `active`
  (the in-progress workout, for resume), `attempts`, `badges`, `moveStats`.

Changing a stored shape? Keep reading the old shape too (see how `applySwaps` handles both swap formats).
Users have real history in their browsers; never assume a fresh store.

## 6. How the main systems work

### Moves (`js/exercises.js`)
Each move: id, name, cat (strength/cardio/core/mobility), type ('reps' | 'time'), equip, primary/secondary
muscles, steps/tips/mistakes, and `anim`: keyframes for the 2D rig (side view, facing right; angles in degrees,
0 = down, 90 = forward, 180 = up), `anchor` ('floor' default, 'abs' = pelvis at a fixed spot, 'hands' = hanging),
`hold` (hand-held prop) and `props` (scenery: bench, bar, wall, box, seat, stack, cable, treadmill, bike, rower,
sled, …). The 3D body is posed from the rig. Gym moves also get a `MACHINE` label (exact station + cable setup).

### Workouts (`js/workouts.js`)
- Modes: `circuit` (timed work, rounds) and `sets` (reps moves are one self-paced screen with reps/sets
  steppers; timed sets run on their own).
- Pipeline for showing/playing a workout: `getWorkout(id)` = base → `applySwaps` → `applyProgression` →
  `adaptWorkout` (limits + missing kit) → `flow` (gym area order). Items keep `_i` (original index) throughout.
- **Gym sessions** (`g({...})`, `gym: true`) are 40–50 min by `estimateMinutes`, open on a cardio machine,
  and have a `FAMILY` (A/B variants). `flow()` re-orders them by gym area (`ZONES`: cardio, racks, free weights,
  machines, cables, rig, turf, floor) in the order each area is first needed, floor last. So write items in
  training order (big compound lifts first, hinges before the machines that tire the same muscles) and check
  the flowed result still reads as a sensible walk round the gym.
- **Estimates are real-world time** (calibrated with the owner): gym moves cost ~3½ min setup each (walk,
  wait, set the machine, warm-up set), ~35 s per set, 4 s a rep, plus rests. ≈ 4–5 moves per gym session.
- **Cool-downs** are picked from `STRETCHES` by the session's actual muscle load (main muscles count ×2,
  sets multiply, timed cardio blocks count half): four stretches chosen in turn, each easing off the muscles it
  covers so the next reaches somewhere else; floor stretches last. A new stretch needs honest primary/secondary
  muscles, since that's all the picker matches on.
- **Gym / Home:** `placedPlan()` maps the saved plan to counterparts for where you train (`kitNow()`).
- **Weekly plan:** a rotation per goal/level sets the kind of session per day; `planFrom` orders the week
  (missed first, then least recently trained family) and picks versions by recency + last week's muscle load.
  `weeklyReplan()` rebuilds once a week on start-up/foreground (setting `autoPlan`).

### The player (`js/views/player.js`)
Builds a flat list of steps (ready, work, set, rest) from the workout. The overview sheet lets you jump,
swap any move (`js/swap.js`), swipe a future move away (with undo), hold-and-drag to reorder, and add a
cool-down — via `restructure()`, which only touches steps after the current move and re-stitches rests.
State is persisted to `active` on every change so a reload resumes.

### 3D
`Stage` builds a character + props + set per move; `ClayPlayer3D` animates at stop-motion "twos", camera at
≤30 fps (15 for decorative scenes), pauses offscreen, honours Battery saver. `renderStill` makes cached
thumbnails (cache key includes `THUMB_VERSION` in `js/ui.js` — bump it when renders change).

## 7. Tools (in `tools/`, not shipped)

| Tool | Use |
|---|---|
| `smoke.mjs`, `smoke2–7.mjs` | Playwright end-to-end checks. Run all before pushing: `node tools/smokeN.mjs http://localhost:8080/ <screenshot dir>`. Each prints `NO ERRORS` when clean. 6 = gym/plan/Gym-Home/weekly rebuild, 7 = editing mid-workout |
| `check-poses.mjs [ids]` | audits animations for impossible joints and body/prop collisions. Known, accepted flags: hip-thrust bar near the body, split-squat toe on the bench, box-jump return |
| `contact.mjs out.png id1,id2` (+ `contact.html`) | contact sheet of a move's key poses; `CHAR=pip` for a human body. **Look at it** — the checker can't judge whether a pose reads right |
| `render-og.mjs` (+ `og.html`) | renders the link-preview images (`icons/og.jpg`, `icons/og-square.jpg`): the whole crew in one custom group pose |
| `render-icons.mjs` (+ `icon.html`, `hnp-logo.js`) | app icons and logo |
| `voice-lines.mjs`, `build-audio.py` | voice clip list and recorder (used by the deploy) |
| `gallery*.html`, `cast.html`, `faces.html`, `hands.html`, `closeup.html`, `interlude.html`, `filmstrip.html`, `film.mjs` | visual workbenches for characters, faces, hands, close-ups and rest films |

## 8. Shipping checklist (every push)

1. Change the code; keep diffs focused and match the surrounding style (comment density, naming).
2. New moves → pose check + contact sheet, cast member in `ASSIGN`, `MACHINE` label if on gym kit, muscles honest.
   New equipment → `EQUIPMENT`, a group in `EQUIP_GROUPS`, `GYM_KIT` if gym, an area in `ZONE_BY_KIT`.
   New gym session → 40–50 min estimate, cardio opener, `FAMILY` entry, sensible home counterpart.
3. New files the app loads → add to `ASSETS` in `sw.js`.
4. Run the smoke tests (all of them for anything touching workouts, the player or the store).
5. Add a `js/changelog.js` entry at the top (user-facing language) and bump the version (patch = fix/polish,
   minor = feature, major = what the app is). Keep `VERSION = 'pulse-vX.Y.Z'` in `sw.js` in step.
6. Commit with a clear message (what and why), push to the default branch, and check it went live.
7. Don't put model names or identifiers in commits, code or docs.

## 9. Taste & preferences (the owner's — follow these)

**How to work with the owner**
- Act, don't ask. Only ask when a decision is genuinely theirs and can't be defaulted. They want things done,
  pushed and live, then a short report.
- Reports: plain language, what changed and where to find it, honest about anything untested (e.g. touch
  gestures only tested with a mouse) or approximate. Screenshots of new UI are welcome. No padding.
- They review on an Android phone from screenshots. They notice small things: a stray coloured strip, knobby
  hands, a character rocking in a static hold, a close-up framing the wrong body part. Polish matters.
- When they report a problem ("crackle since you changed X"), find the real cause and say plainly if a past
  change caused it.

**Product**
- It's a **gym-first** training app for a real person, not a demo. Real-world timing beats flattering numbers
  (they called out "50 min" sessions that took 80–90). Sessions 40–50 minutes. Fewer, better moves.
- Sessions should flow like a walk round the gym: cardio warm-up, big lifts first, areas grouped, floor last.
- Flexibility without friction: swap any move for any other, exclude any piece of kit, edit mid-workout,
  switch Gym/Home without losing the plan. Defaults should be smart; manual setup minimal but available.
- The plan should adapt to what was actually done, not repeat blindly.
- Honest, specific information: name the exact machine and cable setup; don't show redundant numbers
  (they removed a "sets × reps" summary the counters already showed).
- Privacy is a feature: on-device data, no accounts, no cookies; analytics anonymous and opt-out.
- Battery matters: they noticed drain. Keep frame caps, offscreen pausing, Battery saver; don't add always-on work.

**Brand & copy**
- Name: **Huff n Puff**. Logo: graffiti-style "huff / n / puff", pink *huff* layered over teal *puff*, a small
  **yellow "n"**, dark outlines, on the brand **yellow**. Icon zoomed in on the lettering.
- Don't sell it as "claymation characters" — the clay crew is the charm, not the pitch. Positioning line:
  *"A playful workout crew that moves with you."*
- Tone: warm, playful, short. British-leaning spelling in the UI ("favourites", "colour").
- The user's own **clay twin** is separate from the cast; the cast always keep their own names and moves.

**UI conventions (decided with the owner)**
- Clay look: rounded cards, soft "clay" shadows, chunky display font, playful emoji accents.
- Player: swap button is **square**, at the right end of the move-name row; when **paused** it swaps the
  current move, when **resting** it swaps the next. Paused screen keeps "up next" bottom-right, not a second row.
- Timed moves start on their own; reps moves are one screen with reps and sets steppers, no rests between sets.
- Settings live where they belong: character customisation on its own screen; data/backups/about under
  You → More settings; progression and muscles on Progress (Progression tab, Body tab).
- The version line in More settings opens What's new (`js/changelog.js`).
- Link preview: the whole crew in one custom group pose (not stitched single renders), 1200×630 + square.

## 10. Known issues & open threads

- **Player race:** `smoke.mjs` very occasionally (≈1 in 5) failed with "Cannot read properties of null
  (reading 'steps')" in the player — a callback touching the session after it's cleared. Not root-caused.
- **Touch gestures** in the workout overview (swipe to remove, hold-and-drag) were tested with a mouse in
  headless Chromium only; confirm on a phone if you touch them.
- **Props:** the trap bar's frame and the ab wheel are barely visible in renders; machines are simple shapes.
- **Home sessions** are shorter (≈20–45 min) than gym ones; the owner hasn't asked for longer home sessions yet.
- **WhatsApp** may still crop the wide link-preview image for its square thumbnail (multiple `og:image`
  handling is undocumented).
- GoatCounter is wired and accepts hits, but a real phone visit is the only end-to-end proof (see §2).

## 11. Where to look first for common asks

| Ask | Start in |
|---|---|
| "This move looks wrong" | its `anim` in `js/exercises.js`; check with `contact.mjs` + `check-poses.mjs`; props in `js/c3d/props.js` |
| "Change a workout / add one" | `js/workouts.js` (built-ins near the top, gym sessions under `g({...})`, `FAMILY`) |
| "The plan should…" | `generatePlan` / `gymRotation` / `planFrom` / `weeklyReplan` in `js/workouts.js` |
| "Player behaves oddly" | `js/views/player.js` (`buildSteps`, `enterStep`, `restructure`, `paint`) |
| "Swap / alternatives" | `alternativesFor` in `js/workouts.js`, sheet in `js/swap.js` |
| "Equipment" | `EQUIPMENT`/`EQUIP_GROUPS` in `js/exercises.js`, picker in `js/views/equip-picker.js` |
| "Character / twin" | `js/cast.js`, `js/c3d/character.js`, `js/views/character.js`, `js/views/avatar-editor.js` |
| "Battery / performance" | `js/clay3d.js` (fps caps, offscreen pause), `js/power.js`, `js/audio.js` |
| "Copy / What's new" | the view's template literal; `js/changelog.js` |
