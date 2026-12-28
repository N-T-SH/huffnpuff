// Huff n Puff — built-in routines and the weekly plan generator.
import { getEx, EXERCISES, GYM_KIT } from './exercises.js';
import * as store from './store.js';
import {
  getTaste, patchTaste, bannedSet, alwaysSwaps, likedProfile, moveScore,
  detectHabitDays, noteDaysLearned, clearDaysLearned, dismissHabitDays,
  recordPaceSample, learnedSetupSec, workoutTasteScore,
} from './taste.js';

// mode 'circuit': timed intervals (work/rest) for N rounds.
// mode 'sets': strength style — sets × reps with rest timers and weight logging.
const W = [];
const add = (o) => W.push({ builtin: true, level: 'beginner', equip: ['none'], ...o });
const c = (ex, o = {}) => ({ ex, ...o });
const s = (ex, sets, reps, rest = 60, o = {}) => ({ ex, sets, reps, rest, ...o });

add({
  id: 'starter-7', name: 'The Classic 7', emoji: '⏱️', color: '#ff6b57', focus: 'Full body', tag: 'Quick',
  desc: 'The famous science-backed 7-minute circuit. 12 moves, 30 seconds each, zero equipment.',
  mode: 'circuit', work: 30, rest: 10, rounds: 1, roundRest: 0, equip: ['none', 'chair'],
  items: [c('jumping-jack'), c('wall-sit'), c('push-up'), c('crunch'), c('squat'), c('chair-dip'), c('plank'), c('high-knees'), c('lunge'), c('knee-push-up'), c('bird-dog'), c('mountain-climber')],
});
add({
  id: 'first-steps', name: 'First Steps', emoji: '🌱', color: '#5bc46a', focus: 'Full body', tag: 'Beginner',
  desc: 'A gentle full-body intro. Low impact, lots of rest, big confidence boost.',
  mode: 'circuit', work: 30, rest: 30, rounds: 2, roundRest: 60,
  items: [c('march'), c('squat'), c('wall-push-up'), c('glute-bridge'), c('bird-dog'), c('dead-bug')],
});
add({
  id: 'bw-strength', name: 'Bodyweight Strength', emoji: '💪', color: '#8f7cff', focus: 'Full body', level: 'intermediate',
  desc: 'Classic sets and reps with nothing but your body. Track reps and beat them next time.',
  mode: 'sets',
  items: [s('push-up', 3, 10, 60), s('squat', 3, 15, 60), s('lunge', 3, 10, 60), s('superman', 3, 12, 45), s('glute-bridge', 3, 15, 45), s('plank', 3, 0, 45, { time: 40 })],
});
add({
  id: 'hiit-burn', name: 'HIIT Burner', emoji: '🔥', color: '#ff8a3d', focus: 'Cardio', level: 'intermediate', tag: 'Sweaty',
  desc: '40 seconds on, 20 off. Three rounds of heart-pumping intervals.',
  mode: 'circuit', work: 40, rest: 20, rounds: 3, roundRest: 60,
  items: [c('burpee'), c('mountain-climber'), c('jump-squat'), c('high-knees'), c('shadow-box')],
});
add({
  id: 'core-crusher', name: 'Core Crusher', emoji: '🧱', color: '#8f7cff', focus: 'Core', level: 'intermediate',
  desc: 'Eight core moves hitting abs, obliques and deep stabilisers.',
  mode: 'circuit', work: 40, rest: 15, rounds: 2, roundRest: 45, equip: ['none', 'mat'],
  items: [c('crunch'), c('bicycle'), c('leg-raise'), c('flutter-kick'), c('plank'), c('russian-twist'), c('hollow-hold'), c('dead-bug')],
});
add({
  id: 'mobility-flow', name: 'Mobility Flow', emoji: '🧘', color: '#2ec4b6', focus: 'Mobility', tag: 'Recovery',
  desc: 'Unwind tight hips, hamstrings and spine. Perfect for rest days.',
  mode: 'circuit', work: 45, rest: 10, rounds: 1, roundRest: 0, equip: ['none', 'mat'],
  items: [c('cat-cow'), c('down-dog'), c('cobra'), c('childs-pose'), c('hip-flexor-stretch'), c('hamstring-stretch'), c('arm-circles'), c('knee-hug')],
});
add({
  id: 'desk-break', name: 'Desk Break', emoji: '🪑', color: '#4f9dff', focus: 'Mobility', tag: '5 min',
  desc: 'Undo hours of sitting in five minutes. No sweat, no mat needed.',
  mode: 'circuit', work: 40, rest: 10, rounds: 1, roundRest: 0,
  items: [c('arm-circles'), c('march'), c('squat-reach'), c('toe-touch'), c('calf-raise'), c('hamstring-stretch')],
});
add({
  id: 'morning-wake', name: 'Morning Wake-up', emoji: '☀️', color: '#ffc93c', focus: 'Full body', tag: 'Energise',
  desc: 'Get the blood flowing before coffee kicks in.',
  mode: 'circuit', work: 35, rest: 10, rounds: 1, roundRest: 0,
  items: [c('march'), c('arm-circles'), c('squat-reach'), c('inchworm'), c('jumping-jack'), c('cat-cow'), c('high-plank')],
});
add({
  id: 'bedtime-stretch', name: 'Bedtime Unwind', emoji: '🌙', color: '#3d3a6b', focus: 'Mobility', tag: 'Calm',
  desc: 'Slow stretches to calm the nervous system before sleep.',
  mode: 'circuit', work: 50, rest: 10, rounds: 1, roundRest: 0, equip: ['none', 'mat'],
  items: [c('childs-pose'), c('cat-cow'), c('knee-hug'), c('cobra'), c('hip-flexor-stretch'), c('hamstring-stretch')],
});
add({
  id: 'low-impact', name: 'Quiet Cardio', emoji: '🤫', color: '#ff7eb6', focus: 'Cardio', tag: 'No jumping',
  desc: 'Apartment-friendly cardio — no jumps, no noise, still sweaty.',
  mode: 'circuit', work: 45, rest: 15, rounds: 2, roundRest: 45,
  items: [c('march'), c('shadow-box'), c('squat-reach'), c('reverse-lunge'), c('butt-kick'), c('high-plank')],
});
add({
  id: 'abs-glutes', name: 'Abs & Glutes', emoji: '🍑', color: '#ff6b57', focus: 'Core', level: 'intermediate',
  desc: 'Sculpt your midsection and posterior chain.',
  mode: 'circuit', work: 40, rest: 15, rounds: 2, roundRest: 45, equip: ['none', 'mat'],
  items: [c('glute-bridge'), c('reverse-crunch'), c('single-leg-bridge'), c('bicycle'), c('superman'), c('v-up'), c('sumo-squat')],
});
add({
  id: 'db-upper', name: 'Dumbbell Upper Body', emoji: '🏋️', color: '#ff8a3d', focus: 'Upper body', level: 'intermediate', equip: ['dumbbell'],
  desc: 'Press, row and curl your way to a stronger upper body.',
  mode: 'sets',
  items: [s('db-press', 3, 10, 90), s('db-row', 3, 10, 90), s('floor-press', 3, 10, 90), s('bicep-curl', 3, 12, 60), s('tricep-ext', 3, 12, 60), s('front-raise', 2, 12, 60)],
});
add({
  id: 'db-lower', name: 'Dumbbell Lower Body', emoji: '🦵', color: '#2ec4b6', focus: 'Lower body', level: 'intermediate', equip: ['dumbbell'],
  desc: 'Build strong legs and glutes with a pair of dumbbells.',
  mode: 'sets',
  items: [s('goblet-squat', 4, 10, 90), s('db-rdl', 3, 10, 90), s('reverse-lunge', 3, 10, 75), s('glute-bridge', 3, 15, 60), s('calf-raise', 3, 20, 45)],
});
add({
  id: 'db-full', name: 'Dumbbell Total Body', emoji: '⚡', color: '#8f7cff', focus: 'Full body', level: 'intermediate', equip: ['dumbbell'],
  desc: 'One pair of dumbbells, every major muscle. Efficient and effective.',
  mode: 'sets',
  items: [s('goblet-squat', 3, 12, 75), s('db-press', 3, 10, 75), s('db-rdl', 3, 10, 75), s('db-row', 3, 10, 75), s('plank', 3, 0, 45, { time: 40 })],
});
add({
  id: 'push-day', name: 'Push Day', emoji: '🫸', color: '#ff6b57', focus: 'Upper body', level: 'advanced', equip: ['barbell', 'bench', 'dumbbell'],
  desc: 'Chest, shoulders and triceps. Heavy compounds then accessories.',
  mode: 'sets',
  items: [s('bb-bench', 4, 6, 150), s('bb-ohp', 3, 8, 120), s('db-bench', 3, 10, 90), s('tricep-ext', 3, 12, 60), s('push-up', 2, 15, 60)],
});
add({
  id: 'pull-day', name: 'Pull Day', emoji: '🫷', color: '#4f9dff', focus: 'Upper body', level: 'advanced', equip: ['pullupbar', 'barbell', 'dumbbell'],
  desc: 'Back and biceps. Build a wide, strong back.',
  mode: 'sets',
  items: [s('pull-up', 4, 6, 120), s('bb-row', 4, 8, 120), s('db-row', 3, 10, 75), s('hammer-curl', 3, 12, 60), s('bicep-curl', 2, 12, 60), s('dead-hang', 2, 0, 60, { time: 30 })],
});
add({
  id: 'leg-day', name: 'Leg Day', emoji: '🦿', color: '#2ec4b6', focus: 'Lower body', level: 'advanced', equip: ['barbell', 'dumbbell'],
  desc: 'Squat, hinge and lunge. Never skip it.',
  mode: 'sets',
  items: [s('bb-squat', 5, 5, 180), s('bb-deadlift', 3, 5, 180), s('reverse-lunge', 3, 10, 90), s('calf-raise', 3, 20, 60), s('wall-sit', 2, 0, 60, { time: 45 })],
});
add({
  id: 'kb-power', name: 'Kettlebell Power', emoji: '🔔', color: '#3d3a6b', focus: 'Full body', level: 'intermediate', equip: ['kettlebell'],
  desc: 'Explosive swings and squats for power and conditioning.',
  mode: 'circuit', work: 40, rest: 20, rounds: 3, roundRest: 60,
  items: [c('kb-swing'), c('goblet-squat'), c('push-up'), c('kb-swing'), c('mountain-climber')],
});
add({
  id: 'jump-rope', name: 'Rope Intervals', emoji: '🪢', color: '#ffc93c', focus: 'Cardio', level: 'intermediate', equip: ['rope'],
  desc: 'Skipping intervals mixed with bodyweight moves. Feel like a boxer.',
  mode: 'circuit', work: 45, rest: 15, rounds: 3, roundRest: 60,
  items: [c('jump-rope'), c('squat'), c('jump-rope'), c('push-up'), c('jump-rope'), c('plank')],
});
add({
  id: 'pullup-builder', name: 'Pull-up Builder', emoji: '🧗', color: '#c98b55', focus: 'Upper body', level: 'beginner', equip: ['pullupbar'],
  desc: 'Hangs, chin-ups and core work to earn your first strict pull-up.',
  mode: 'sets',
  items: [s('dead-hang', 3, 0, 60, { time: 25 }), s('chin-up', 3, 4, 120), s('superman', 3, 12, 45), s('hollow-hold', 3, 0, 45, { time: 25 })],
});

/* ---------- more variety: gentle, no-floor, glutes, arms, quick abs, tabata, lunch break ---------- */
add({
  id: 'standing-strength', name: 'Standing Strength', emoji: '🧍', color: '#22c7b4', focus: 'Full body', tag: 'No floor',
  desc: 'Every move on your feet — kind to knees and wrists, no getting down to the floor.',
  mode: 'circuit', work: 40, rest: 20, rounds: 2, roundRest: 45,
  items: [c('march'), c('squat'), c('wall-push-up'), c('calf-raise'), c('squat-reach'), c('arm-circles')],
});
add({
  id: 'apartment-cardio', name: 'Apartment Cardio', emoji: '🏠', color: '#4f9dff', focus: 'Cardio', tag: 'No jumping',
  desc: 'Heart-rate up without a single jump — the downstairs neighbours will never know.',
  mode: 'circuit', work: 40, rest: 15, rounds: 3, roundRest: 45,
  items: [c('march'), c('shadow-box'), c('squat-reach'), c('calf-raise'), c('squat')],
});
add({
  id: 'glute-lab', name: 'Glute Lab', emoji: '🍑', color: '#ff7eb6', focus: 'Lower body', level: 'intermediate',
  desc: 'Bridges, sumo squats and lunges: a focused session for strong hips and glutes.',
  mode: 'sets', equip: ['none', 'mat'],
  items: [s('glute-bridge', 3, 15, 45), s('sumo-squat', 3, 15, 60), s('reverse-lunge', 3, 10, 60), s('single-leg-bridge', 2, 10, 45), s('bird-dog', 2, 10, 30)],
});
add({
  id: 'arm-day', name: 'Arm Day', emoji: '💪', color: '#ffb21f', focus: 'Upper body', equip: ['dumbbell'],
  desc: 'Curls, extensions and presses with a pair of dumbbells. Pump guaranteed.',
  mode: 'sets',
  items: [s('bicep-curl', 3, 12, 45), s('tricep-ext', 3, 12, 45), s('hammer-curl', 3, 10, 45), s('front-raise', 2, 12, 45), s('db-press', 3, 10, 60)],
});
add({
  id: 'ten-min-abs', name: 'Ten-Minute Abs', emoji: '🎯', color: '#7b3fe4', focus: 'Core', tag: 'Quick', equip: ['none', 'mat'],
  desc: 'Six core moves, no fuss. Short enough for any day.',
  mode: 'circuit', work: 40, rest: 15, rounds: 2, roundRest: 30,
  items: [c('crunch'), c('reverse-crunch'), c('bicycle'), c('plank'), c('dead-bug'), c('hollow-hold')],
});
add({
  id: 'tabata-4', name: 'Tabata Four', emoji: '⚡', color: '#e5484d', focus: 'Cardio', level: 'advanced', tag: 'Intense',
  desc: '20 seconds all-out, 10 seconds rest, four rounds. Short and savage.',
  mode: 'circuit', work: 20, rest: 10, rounds: 4, roundRest: 60,
  items: [c('jump-squat'), c('mountain-climber'), c('high-knees'), c('burpee')],
});
add({
  id: 'lunch-break', name: 'Lunch Break Sweat', emoji: '🥪', color: '#5bc46a', focus: 'Full body', tag: 'Quick',
  desc: 'A balanced 12-minute circuit that fits between meetings.',
  mode: 'circuit', work: 35, rest: 15, rounds: 2, roundRest: 30,
  items: [c('jumping-jack'), c('squat'), c('push-up'), c('reverse-lunge'), c('plank'), c('high-knees')],
});
add({
  id: 'gentle-mobility', name: 'Gentle Joints', emoji: '🌤️', color: '#2ec4b6', focus: 'Mobility', tag: 'Gentle',
  desc: 'Slow, easy movement for stiff joints — a great recovery day.',
  mode: 'circuit', work: 45, rest: 15, rounds: 1,
  items: [c('march'), c('arm-circles'), c('cat-cow'), c('hamstring-stretch'), c('squat-reach'), c('knee-hug')],
});

/* ---------- gym sessions: 40-50 minutes in a well-equipped gym ----------
   Each opens with a few minutes on a cardio machine to warm up. Moves needing kit you've switched off
   are swapped for the closest thing you do have (see adaptWorkout), so excluding one machine never
   loses you the whole session. */
const g = (o) => add({ gym: true, mode: 'sets', ...o });
const t = (ex, secs, sets = 1) => s(ex, sets, 0, 0, { time: secs });
g({
  id: 'gym-machines', name: 'Machine Full Body', emoji: '🏗️', color: '#4f9dff', focus: 'Full body', tag: 'Gym',
  desc: 'Legs, chest and back on four guided machines. The easiest way to learn the gym floor.',
  items: [t('spin-bike', 300), s('leg-press', 3, 12, 60), s('chest-press', 3, 12, 60), s('lat-pulldown', 3, 12, 60), s('seated-row', 2, 12, 60)],
});
g({
  id: 'gym-upper-machines', name: 'Upper Body Machines', emoji: '🦾', color: '#8f7cff', focus: 'Upper body', tag: 'Gym',
  desc: 'Chest, back, shoulders and arms on machines and cables. Smooth, safe and steady.',
  items: [t('rower', 300), s('chest-press', 3, 12, 60), s('lat-pulldown', 3, 12, 60), s('shoulder-press-machine', 3, 12, 60), s('cable-pushdown', 2, 12, 45)],
});
g({
  id: 'gym-lower-machines', name: 'Lower Body Machines', emoji: '🦵', color: '#2ec4b6', focus: 'Lower body', tag: 'Gym',
  desc: 'Legs and glutes from every angle on the machines.',
  items: [t('spin-bike', 300), s('leg-press', 3, 12, 75), s('leg-curl', 3, 12, 60), s('leg-extension', 3, 12, 60), s('hip-abduction', 2, 15, 45)],
});
g({
  id: 'gym-push', name: 'Gym Push', emoji: '🫸', color: '#ff6b57', focus: 'Upper body', level: 'intermediate', tag: 'Gym',
  desc: 'Bench, incline, shoulders and triceps. A proper pressing session.',
  items: [t('rower', 300), s('bb-bench', 4, 8, 120), s('incline-db-press', 3, 10, 90), s('shoulder-press-machine', 3, 10, 75), s('cable-pushdown', 2, 12, 45)],
});
g({
  id: 'gym-pull', name: 'Gym Pull', emoji: '🫷', color: '#4f9dff', focus: 'Upper body', level: 'intermediate', tag: 'Gym',
  desc: 'Pulldowns, rows, face pulls and curls for a strong back and arms.',
  items: [t('ski-erg', 240), s('lat-pulldown', 4, 10, 90), s('seated-row', 3, 10, 75), s('face-pull', 3, 15, 45), s('barbell-curl', 2, 10, 45)],
});
g({
  id: 'gym-legs', name: 'Gym Legs', emoji: '🦿', color: '#2ec4b6', focus: 'Lower body', level: 'intermediate', tag: 'Gym',
  desc: 'Squat, press, hinge and isolate. Everything below the belt.',
  items: [t('spin-bike', 300), s('smith-squat', 4, 8, 120), s('db-rdl', 3, 10, 90), s('leg-press', 3, 12, 75), s('leg-curl', 2, 12, 60)],
});
g({
  id: 'gym-strength', name: 'Barbell Strength', emoji: '🏋️', color: '#3d3a6b', focus: 'Full body', level: 'advanced', tag: 'Gym',
  desc: 'Three heavy compound lifts with long rests: deadlift, bench and row.',
  items: [t('rower', 300), s('trap-bar-deadlift', 5, 5, 150), s('bb-bench', 4, 6, 150), s('bb-row', 3, 8, 90)],
});
g({
  id: 'gym-conditioning', name: 'Gym Conditioning', emoji: '🔥', color: '#ff8a3d', focus: 'Cardio', level: 'intermediate', tag: 'Gym',
  desc: 'Rower, wall balls, sled, ropes, swings and box jumps. Four sweaty rounds.',
  mode: 'circuit', work: 50, rest: 15, rounds: 4, roundRest: 60,
  items: [c('rower'), c('wall-ball'), c('sled-push'), c('battle-rope'), c('kb-swing'), c('box-jump'), c('air-bike'), c('sandbag-squat')],
});
g({
  id: 'gym-cardio', name: 'Cardio Machines Tour', emoji: '🚴', color: '#ffc93c', focus: 'Cardio', tag: 'Gym',
  desc: 'Steady cardio across three machines, then a little core.',
  items: [t('treadmill-walk', 600), t('spin-bike', 600), t('elliptical', 480), s('back-extension', 2, 12, 45), s('cable-woodchop', 2, 10, 45)],
});
g({
  id: 'gym-core', name: 'Core & Engine', emoji: '🧱', color: '#7b3fe4', focus: 'Core', level: 'intermediate', tag: 'Gym',
  desc: 'Hanging raises, rollouts and chops between hard cardio intervals.',
  items: [t('ski-erg', 240), s('hanging-knee-raise', 3, 12, 60), s('ab-wheel', 3, 8, 60), s('cable-woodchop', 2, 10, 45), t('air-bike', 30, 4), t('plank', 45, 3)],
});
g({
  id: 'gym-recovery', name: 'Gym Recovery', emoji: '🧘', color: '#2ec4b6', focus: 'Mobility', tag: 'Gym',
  desc: 'Easy cardio, foam rolling, band work and long stretches. Leave feeling better than you came in.',
  items: [t('spin-bike', 480), t('foam-roll', 60, 2), s('band-pull-apart', 2, 15, 30), t('dead-hang', 30, 2), t('hip-flexor-stretch', 45, 2), t('hamstring-stretch', 45, 2), t('childs-pose', 60), t('elliptical', 480)],
});

/* ---------- B sessions: same job, different moves, so the weekly plan can alternate ---------- */
g({
  id: 'gym-machines-b', name: 'Machine Full Body B', emoji: '🏗️', color: '#22b8c9', focus: 'Full body', tag: 'Gym',
  desc: 'A second lap of the machines: legs, chest, back and hamstrings with different kit.',
  items: [t('elliptical', 300), s('leg-press', 3, 12, 60), s('pec-fly', 3, 12, 60), s('assisted-chin', 3, 8, 75), s('leg-curl', 2, 12, 60)],
});
g({
  id: 'gym-upper-machines-b', name: 'Upper Body Machines B', emoji: '🦾', color: '#7b3fe4', focus: 'Upper body', tag: 'Gym',
  desc: 'Shoulders, back, chest and arms on the machines and cables you didn’t use last time.',
  items: [t('spin-bike', 300), s('shoulder-press-machine', 3, 12, 60), s('seated-row', 3, 12, 60), s('pec-fly', 3, 12, 60), s('rear-delt-fly', 2, 15, 45)],
});
g({
  id: 'gym-lower-machines-b', name: 'Lower Body Machines B', emoji: '🦵', color: '#22c7b4', focus: 'Lower body', tag: 'Gym',
  desc: 'Smith squats, glutes and inner thighs, then a quad finisher.',
  items: [t('elliptical', 300), s('smith-squat', 3, 10, 90), s('glute-kickback', 3, 12, 45), s('hip-adduction', 3, 15, 45), s('leg-extension', 3, 12, 60)],
});
g({
  id: 'gym-push-b', name: 'Gym Push B', emoji: '🫸', color: '#e5484d', focus: 'Upper body', level: 'intermediate', tag: 'Gym',
  desc: 'Dumbbell bench, landmine press, cable crossovers and dips.',
  items: [t('rower', 300), s('db-bench', 4, 10, 90), s('landmine-press', 3, 10, 75), s('cable-crossover', 3, 12, 60), s('dip', 3, 8, 90)],
});
g({
  id: 'gym-pull-b', name: 'Gym Pull B', emoji: '🫷', color: '#3d7bff', focus: 'Upper body', level: 'intermediate', tag: 'Gym',
  desc: 'Chin-ups, barbell rows, rear delts and hammer curls.',
  items: [t('rower', 300), s('assisted-chin', 4, 8, 90), s('bb-row', 3, 8, 120), s('rear-delt-fly', 3, 15, 45), s('hammer-curl', 3, 12, 45)],
});
g({
  id: 'gym-legs-b', name: 'Gym Legs B', emoji: '🦿', color: '#1fae9c', focus: 'Lower body', level: 'intermediate', tag: 'Gym',
  desc: 'Trap bar deadlifts, split squats, then quads and calves on the machines.',
  items: [t('spin-bike', 300), s('trap-bar-deadlift', 4, 6, 150), s('split-squat', 3, 8, 90), s('leg-extension', 3, 12, 60), s('seated-calf', 2, 15, 45)],
});
g({
  id: 'gym-full-b', name: 'Full Body Free Weights', emoji: '⚡', color: '#8f7cff', focus: 'Full body', level: 'intermediate', tag: 'Gym',
  desc: 'Squat, incline press, row and hip thrust: the whole body, mostly off the machines.',
  items: [t('rower', 300), s('bb-squat', 3, 8, 120), s('incline-db-press', 3, 10, 90), s('seated-row', 3, 10, 75), s('hip-thrust', 3, 10, 75)],
});
g({
  id: 'gym-conditioning-b', name: 'Engine Room', emoji: '🚂', color: '#ff6b57', focus: 'Cardio', level: 'intermediate', tag: 'Gym',
  desc: 'Ski, ropes, box jumps, rower, wall balls and the sled. Four rounds, keep moving.',
  mode: 'circuit', work: 50, rest: 15, rounds: 4, roundRest: 60,
  items: [c('ski-erg'), c('battle-rope'), c('box-jump'), c('rower'), c('wall-ball'), c('sled-push'), c('air-bike'), c('kb-swing')],
});
g({
  id: 'gym-core-b', name: 'Core & Carry', emoji: '🧱', color: '#5b3fa8', focus: 'Core', level: 'intermediate', tag: 'Gym',
  desc: 'Back extensions, chops and hanging raises with sled pushes in between.',
  items: [t('rower', 240), s('back-extension', 3, 12, 45), s('cable-woodchop', 3, 10, 45), s('hanging-knee-raise', 3, 10, 60), t('sled-push', 30, 4), t('plank', 45, 3)],
});

// sessions that do the same job: the weekly plan picks one of each family per slot, alternating them
const FAMILY = {
  'gym-machines': 'full', 'gym-machines-b': 'full', 'gym-upper-machines': 'upper-m', 'gym-upper-machines-b': 'upper-m',
  'gym-lower-machines': 'lower-m', 'gym-lower-machines-b': 'lower-m', 'gym-push': 'push', 'gym-push-b': 'push',
  'gym-pull': 'pull', 'gym-pull-b': 'pull', 'gym-legs': 'legs', 'gym-legs-b': 'legs', 'gym-strength': 'strength', 'gym-full-b': 'full',
  'gym-conditioning': 'conditioning', 'gym-conditioning-b': 'conditioning', 'gym-cardio': 'cardio', 'gym-core': 'core', 'gym-core-b': 'core',
  'gym-recovery': 'recovery',
};
for (const w of W) w.family = FAMILY[w.id] || `${w.gym ? 'gym' : 'home'}:${w.focus}`;

export const BUILTIN_WORKOUTS = W;

/* ---------- limitations: moves to steer around (set in onboarding / profile) ---------- */
const FLOOR = ['push-up', 'knee-push-up', 'high-plank', 'plank', 'mountain-climber', 'burpee', 'inchworm', 'bird-dog', 'down-dog', 'childs-pose', 'cobra', 'cat-cow',
  'glute-bridge', 'single-leg-bridge', 'superman', 'hip-flexor-stretch', 'knee-hug', 'floor-press', 'crunch', 'sit-up', 'bicycle', 'leg-raise', 'flutter-kick',
  'hollow-hold', 'dead-bug', 'russian-twist', 'v-up', 'reverse-crunch'];
export const LIMITS = {
  knees: { label: 'Knees', emoji: '🦵', sub: 'No jumping, deep lunges or kneeling',
    avoid: ['jump-squat', 'lunge', 'reverse-lunge', 'burpee', 'jump-rope', 'high-knees', 'butt-kick', 'bb-squat', 'sumo-squat', 'goblet-squat', 'wall-sit', 'jumping-jack', 'hip-flexor-stretch', 'knee-push-up', 'childs-pose', 'bird-dog', 'mountain-climber'] },
  back: { label: 'Lower back', emoji: '🔙', sub: 'No heavy hinges or sit-ups',
    avoid: ['bb-deadlift', 'db-rdl', 'bb-row', 'db-row', 'kb-swing', 'bb-squat', 'sit-up', 'v-up', 'russian-twist', 'superman', 'toe-touch', 'leg-raise', 'flutter-kick', 'burpee'] },
  shoulders: { label: 'Shoulders', emoji: '🤷', sub: 'Nothing overhead or hanging',
    avoid: ['db-press', 'bb-ohp', 'pull-up', 'chin-up', 'dead-hang', 'chair-dip', 'tricep-ext', 'bb-bench', 'burpee', 'arm-circles', 'front-raise', 'push-up'] },
  wrists: { label: 'Wrists', emoji: '✋', sub: 'No weight on your hands',
    avoid: ['push-up', 'knee-push-up', 'wall-push-up', 'high-plank', 'mountain-climber', 'burpee', 'inchworm', 'bird-dog', 'down-dog', 'cobra', 'chair-dip', 'cat-cow'] },
  impact: { label: 'No jumping', emoji: '🔇', sub: 'Low impact only',
    avoid: ['jumping-jack', 'jump-squat', 'burpee', 'high-knees', 'butt-kick', 'jump-rope', 'mountain-climber'] },
  floor: { label: 'No floor work', emoji: '🪑', sub: 'Everything standing or seated',
    avoid: FLOOR },
};
export function limits() { return store.get('profile')?.limits || []; }
export function avoided(ids = limits()) {
  const out = new Set();
  for (const id of ids) for (const ex of LIMITS[id]?.avoid || []) out.add(ex);
  return out;
}
export function allAvoided(ids = limits()) {
  const out = avoided(ids);
  for (const id of bannedSet()) out.add(id);
  return out;
}
const REGION = { chest: 'upper', shoulders: 'upper', triceps: 'upper', biceps: 'upper', forearms: 'upper', lats: 'upper', traps: 'upper',
  quads: 'lower', hamstrings: 'lower', glutes: 'lower', calves: 'lower', adductors: 'lower', hipflexors: 'lower', abs: 'core', obliques: 'core', lowerback: 'core' };
const regionOf = (m) => REGION[m] || 'core';
const owns = (ex, owned) => ex.equip.some((q) => q === 'none' || q === 'mat' || owned.includes(q));

// safe stand-ins for a move, best first: most muscles in common, then the same part of the body,
// then the same kind of move; nothing to avoid, nothing needing kit you don't have, no thumbs-down
// moves, and moves already in the workout (used) only as a last resort
export function alternativesFor(exId, { avoid = allAvoided(), owned = kitNow(), used = new Set(), n = 3 } = {}) {
  const ex = getEx(exId);
  if (!ex) return [];
  const disliked = store.settings().moveFeedback || {};
  const prof = likedProfile();
  const region = (e) => regionOf(e.primary[0]);
  const all = [...ex.primary, ...ex.secondary];
  return EXERCISES
    .filter((c2) => c2.id !== ex.id && !avoid.has(c2.id) && owns(c2, owned) && !c2.mascot && !(disliked[c2.id] < 0))
    .map((c2) => {
      const share = c2.primary.filter((m) => ex.primary.includes(m)).length * 6 + c2.primary.filter((m) => ex.secondary.includes(m)).length * 2 + c2.secondary.filter((m) => all.includes(m)).length;
      return { ex: c2, sc: share + (region(c2) === region(ex) ? 4 : 0) + (c2.cat === ex.cat ? 2 : 0) + (used.has(c2.id) ? -8 : 0) + (c2.type === ex.type ? 1 : 0) + (!!c2.weighted === !!ex.weighted ? 3 : 0) + moveScore(c2.id, prof) };
    })
    .sort((a, b) => b.sc - a.sc)
    .slice(0, n)
    .map((x) => x.ex);
}
// the closest safe stand-in
export function substituteFor(exId, opts = {}) {
  return alternativesFor(exId, { ...opts, n: 1 })[0] || null;
}

// a workout item doing a different move: reps stay reps, and a timed move gets a time (and back)
export function retarget(it, sub, mode) {
  const n = { ...it, ex: sub.id };
  if (mode === 'sets' && sub.type === 'time' && !it.time) { n.time = sub.time || 30; n.reps = 0; }
  if (mode === 'sets' && sub.type !== 'time' && it.time && !it.reps) { n.reps = sub.reps || 10; delete n.time; }
  return n;
}

/* ---------- your own swaps: a move swapped out of a workout stays swapped (by item position) ---------- */
export const userSwaps = (id) => (store.get('swaps') || {})[id] || {};
export async function swapMove(workoutId, i, exId) {
  const all = { ...(store.get('swaps') || {}) };
  const base = allWorkouts().find((w) => w.id === workoutId);
  const map = { ...(all[workoutId] || {}) };
  const from = base?.items[i]?.ex || null;
  // remember which move it replaced too, so the swap still finds it if the workout is redesigned;
  // if the user picks the original move back while an always-swap is active, keep an explicit override
  if (!base?.items[i] || (base.items[i].ex === exId && !alwaysSwaps()[exId])) delete map[i];
  else map[i] = { from: base.items[i].ex, to: exId };
  if (Object.keys(map).length) all[workoutId] = map; else delete all[workoutId];
  await store.set('swaps', all);
  return { from, to: exId };
}
export function resetSwaps(workoutId) {
  const all = { ...(store.get('swaps') || {}) };
  delete all[workoutId];
  return store.set('swaps', all);
}
// every item remembers its place in the original workout (_i), so a swap can find it again
function applySwaps(w) {
  // older swaps are a bare move id; newer ones say which move they replaced, and follow it if it moved
  const map = {};
  for (const [k, v] of Object.entries(userSwaps(w.id))) {
    if (typeof v === 'string') { map[k] = v; continue; }
    const at = w.items[k]?.ex === v.from ? +k : w.items.findIndex((it, j) => it.ex === v.from && !(j in map));
    if (at >= 0) map[at] = v.to; // gone from the workout: nothing to swap
  }
  const mine = [];
  const items = w.items.map((it, i) => {
    const sub = map[i] && getEx(map[i]);
    if (!sub) return { ...it, _i: i };
    if (sub.id === it.ex) return { ...it, _i: i }; // explicit override back to the original
    mine.push([it.ex, sub.id]);
    return { ...retarget(it, sub, w.mode), _i: i };
  });
  const learned = [];
  if (w.builtin) {
    const rules = alwaysSwaps();
    const avoid = allAvoided();
    const owned = kitNow();
    const used = new Set(items.map((it) => it.ex));
    for (let i = 0; i < items.length; i++) {
      if (i in map) continue;
      const it = items[i];
      const rule = rules[it.ex];
      if (!rule) continue;
      const toEx = getEx(rule.to);
      const canUse = toEx && !used.has(toEx.id) && !avoid.has(toEx.id) && (!w.gym || owns(toEx, owned));
      let sub = canUse ? toEx : null;
      let why = rule.why;
      if (!sub) {
        sub = substituteFor(it.ex, { avoid: new Set([...avoid, it.ex]), used, owned });
        if (sub && toEx && used.has(toEx.id)) why = `${rule.why} (${toEx.name} is already in this workout)`;
      }
      if (!sub) continue;
      used.add(sub.id);
      learned.push({ from: it.ex, to: sub.id, why });
      items[i] = { ...retarget(it, sub, w.mode), _i: i };
    }
  }
  return { ...w, items, mine, ...(learned.length ? { learned } : {}) };
}

// a copy of the workout with every move the user should avoid swapped for a safe stand-in; gym sessions
// also swap moves that need kit the user doesn't have (or switched off) for the closest thing they do
const myKit = () => store.get('profile')?.equipment || [];
export function adaptWorkout(w, ids = limits(), owned = kitNow()) {
  if (!w) return w;
  const limAvoid = avoided(ids);
  const banned = w.builtin ? bannedSet() : new Set();
  const avoid = new Set([...limAvoid, ...banned]);
  // gym sessions flex around kit you've switched off (home ones only ever ask for kit you have)
  const missing = (it) => w.gym && !owns(getEx(it.ex) || { equip: ['none'] }, owned);
  if (!w.items.some((it) => avoid.has(it.ex) || missing(it))) return w;
  const used = new Set(w.items.map((it) => it.ex));
  const swaps = [];
  const learned = [...(w.learned || [])];
  const bannedMap = getTaste().banned || {};
  const items = w.items.map((it) => {
    if (!avoid.has(it.ex) && !missing(it)) return it;
    const sub = substituteFor(it.ex, { avoid, used, owned });
    if (!sub) return null;
    used.add(sub.id);
    if (banned.has(it.ex) && !limAvoid.has(it.ex) && !missing(it)) {
      learned.push({ from: it.ex, to: sub.id, why: bannedMap[it.ex]?.why || 'Because you banned this move' });
    } else {
      swaps.push([it.ex, sub.id]);
    }
    return retarget(it, sub, w.mode);
  }).filter(Boolean);
  return {
    ...w,
    items: items.length ? items : w.items,
    ...(swaps.length ? { swaps } : {}),
    ...(learned.length ? { learned } : {}),
  };
}

// someone with a gym's worth of kit (beyond what fits at home)
const HOME = ['dumbbell', 'kettlebell', 'barbell', 'bench', 'pullupbar', 'rope'];
export const hasGym = (owned = myKit()) => owned.filter((q) => GYM_KIT.includes(q) && !HOME.includes(q)).length >= 6;

/* ---------- gym or home: one plan, two places ----------
   Gym-goers can flip to home sessions for a day (or a week) without touching their plan: each planned
   session is shown as its counterpart for the place they're training, using that place's kit. */
export const HOME_KIT = ['dumbbell', 'kettlebell', 'barbell', 'bench', 'pullupbar', 'chair', 'rope', 'bands', 'trx', 'abwheel', 'foamroller', 'plyobox'];
export const homeKit = () => store.get('profile')?.homeEquipment || [];
export const where = () => (hasGym() ? store.settings().where || 'gym' : 'home');
// the kit you have where you're training right now
export const kitNow = () => (hasGym() && where() === 'home' ? homeKit() : myKit());
// stand-ins for a session at the other place, best first: same focus, similar level and length
function counterparts(id, place) {
  const w = W.find((x) => x.id === id);
  if (!w || !hasGym() || !!w.gym === (place === 'gym')) return [id];
  const kit = place === 'gym' ? myKit() : homeKit();
  const lv = LEVELS.indexOf(w.level || 'beginner');
  const mins = estimateMinutes(w);
  const pool = W.filter((x) => !!x.gym === (place === 'gym') && canDo(x, kit) && LEVELS.indexOf(x.level || 'beginner') <= lv + 1)
    .map((x) => ({ x, sc: (x.focus === w.focus ? 10 : 0) - Math.abs(LEVELS.indexOf(x.level || 'beginner') - lv) * 2 - Math.abs(estimateMinutes(x) - mins) / 10 + workoutTasteScore(x) * 0.4 }))
    .sort((a, b) => b.sc - a.sc);
  if (!pool.length) return [id];
  // close enough to stand in, so the plan can spread the week across them
  return pool.filter((p) => p.sc >= pool[0].sc - 4).map((p) => p.x.id);
}
// the whole plan for the place you're training: each session's best stand-in, without the same home
// workout landing on two days when there's a decent alternative (push and pull days, say)
export function placedPlan(place = where()) {
  const plan = store.get('plan') || {};
  const out = {};
  const used = new Set();
  for (const d of Object.keys(plan).map(Number).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))) {
    if (!plan[d]) continue;
    const opts = counterparts(plan[d], place);
    out[d] = opts.find((id) => !used.has(id)) || opts[0];
    used.add(out[d]);
  }
  return out;
}
// the session to do instead of a planned one, at the place you're training
export function placeFor(id, place = where()) {
  const plan = store.get('plan') || {};
  const day = Object.keys(plan).find((d) => plan[d] === id);
  return day != null ? placedPlan(place)[day] : counterparts(id, place)[0];
}
// the planned session for a weekday, where you're training today
export const plannedFor = (day) => placedPlan()[day] || null;

/* ---------- fit to the user: equipment, level, goal ---------- */
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const GOAL_FOCUS = { strength: ['Upper body', 'Lower body', 'Full body'], lose: ['Cardio', 'Full body'], mobility: ['Mobility'], fit: ['Full body', 'Core', 'Cardio'] };
export function fitsMe(w, profile = store.get('profile') || {}) {
  if (!canDo(w, profile.equipment || [])) return false;
  const lv = LEVELS.indexOf(profile.level || 'beginner');
  if (LEVELS.indexOf(w.level || 'beginner') > lv + 1) return false;
  // keeps at least half its own moves once the limits are applied (the rest get swapped)
  const avoid = allAvoided(profile.limits || []);
  return w.items.filter((it) => !avoid.has(it.ex)).length >= Math.ceil(w.items.length / 2);
}
// how well a workout suits the user (higher first)
export function suitScore(w, profile = store.get('profile') || {}) {
  let sc = 0;
  if ((GOAL_FOCUS[profile.goal] || []).includes(w.focus)) sc += 3;
  if ((w.level || 'beginner') === (profile.level || 'beginner')) sc += 2;
  const avoid = allAvoided(profile.limits || []);
  sc -= w.items.filter((it) => avoid.has(it.ex)).length;
  sc += workoutTasteScore(w) * 0.6;
  return sc;
}

/* ---------- warm-ups: short, easy, and tailored to the workout and the user ---------- */
const WARM_POOL = {
  default: ['march', 'arm-circles', 'squat-reach', 'inchworm', 'jumping-jack'],
  Mobility: ['march', 'arm-circles', 'cat-cow'],
  'Lower body': ['march', 'squat-reach', 'butt-kick', 'hamstring-stretch', 'calf-raise'],
  'Upper body': ['march', 'arm-circles', 'wall-push-up', 'shadow-box', 'squat-reach'],
  Cardio: ['march', 'butt-kick', 'arm-circles', 'jumping-jack', 'squat-reach'],
  Core: ['march', 'cat-cow', 'arm-circles', 'squat-reach', 'bird-dog'],
};
export function warmupFor(w, ids = limits()) {
  const avoid = allAvoided(ids);
  const rank = (list) => list.slice().sort((a, b) => moveScore(b) - moveScore(a));
  const pool = rank((WARM_POOL[w.focus] || WARM_POOL.default).filter((id) => !avoid.has(id) && getEx(id)));
  const extra = rank(['march', 'squat-reach', 'calf-raise', 'arm-circles'].filter((id) => !avoid.has(id) && !pool.includes(id)));
  let moves = [...pool, ...extra].slice(0, 5);
  if (!moves.length) {
    const fallbackAvoid = avoided(ids);
    moves = WARM_POOL.default.filter((id) => !fallbackAvoid.has(id) && getEx(id)).slice(0, 5);
  }
  // shorter than the main work: 20-25 s each
  const main = w.mode === 'circuit' ? w.work || 40 : 40;
  const d = Math.max(15, Math.min(25, main - 10));
  return moves.map((ex) => ({ ex, dur: d }));
}

/* ---------- progressive overload: planned workouts get a little harder week by week ----------
   Each workout in your weekly plan has a level. Finishing it in a new week earns credit toward the
   next level (how much depends on the pace); quitting early twice in a row steps it back; rating a
   session "Brutal" takes back what it earned; every 4th week is lighter. A level adds work time
   then a round to circuits, and reps then a set (and longer holds) to sets workouts. */
export const PACES = { gentle: { label: 'Gentle', per: 0.5 }, steady: { label: 'Steady', per: 1 }, bold: { label: 'Bold', per: 1.5 } };
export const MAX_LEVEL = 12;
const progOn = () => store.settings().progOn !== false;
// planned sessions, and what they become at home or at the gym (both level up)
export const plannedIds = () => {
  const ids = Object.values(store.get('plan') || {}).filter(Boolean);
  return new Set([...ids, ...ids.map((id) => placeFor(id, 'gym')), ...ids.map((id) => placeFor(id, 'home'))]);
};
export const levelRec = (id) => (store.get('levels') || {})[id] || { level: 0, credit: 0, weeks: 0 };
function weekKey(t) {
  const d = new Date(t); d.setHours(0, 0, 0, 0);
  const ws = store.settings().weekStart ?? 1;
  d.setDate(d.getDate() - ((d.getDay() - ws + 7) % 7));
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
// this week is the lighter one (every 4th week you train this workout)
export function lighterWeek(id) {
  if (store.settings().progDeload === false) return false;
  const r = levelRec(id);
  return r.level > 0 && r.weeks > 0 && r.weeks % 4 === 3 && r.week !== weekKey(Date.now());
}
// what a level does to a workout
function levelUp(w, lvl) {
  const changes = [];
  if (!lvl) return { w, changes };
  if (w.mode === 'circuit') {
    const work0 = w.work || 40, rounds0 = w.rounds || 1;
    const work = Math.max(work0, Math.min(work0 + 20, 60, work0 + 5 * Math.min(lvl, 4))); // +5 s a level, to +20 s (60 s at most)
    const rounds = Math.min(rounds0 + 2, rounds0 + Math.floor(lvl / 4)); // then a round every 4 levels
    if (work !== w.work) changes.push(`+${work - work0}s work`);
    if (rounds !== rounds0) changes.push(`+${rounds - rounds0} round${rounds - rounds0 > 1 ? 's' : ''}`);
    return { w: { ...w, work, rounds }, changes };
  }
  let dReps = 0, dSets = 0, dTime = 0;
  const items = w.items.map((it) => {
    const ex = getEx(it.ex);
    const timed = !!it.time || (ex?.type === 'time' && !it.reps);
    const n = { ...it };
    if (timed) {
      const t0 = it.time || ex?.time || 30;
      n.time = t0 + 5 * Math.min(lvl, 6); dTime = n.time - t0; // longer holds, to +30 s
    } else {
      const cap = Math.max(2, Math.round((it.reps || 10) * 0.5)); // reps grow by up to half again…
      n.reps = (it.reps || 10) + Math.min(lvl, cap); dReps = Math.max(dReps, n.reps - (it.reps || 10));
    }
    if (lvl >= 6) { n.sets = (it.sets || 3) + 1; dSets = 1; } // …then one more set
    return n;
  });
  if (dReps) changes.push(`+${dReps} reps`);
  if (dTime) changes.push(`+${dTime}s holds`);
  if (dSets) changes.push('+1 set');
  return { w: { ...w, items }, changes };
}
// a planned workout at its current level (lighter week: two levels easier)
function applyProgression(w) {
  if (!progOn() || w.adhoc || !plannedIds().has(w.id)) return w;
  const r = levelRec(w.id);
  const light = lighterWeek(w.id);
  const lvl = Math.max(0, r.level - (light ? 2 : 0));
  const { w: out, changes } = levelUp(w, lvl);
  return { ...out, prog: { level: r.level, light, changes } };
}
// after a planned workout: earn credit (once a week), or step back after two early quits in a row
export async function noteProgress(session) {
  const id = session.workoutId;
  if (!progOn() || !plannedIds().has(id)) return null;
  const all = { ...(store.get('levels') || {}) };
  const r = { level: 0, credit: 0, weeks: 0, strikes: 0, ...(all[id] || {}) };
  const before = r.level;
  let note = null;
  if (session.early) {
    r.strikes = (r.strikes || 0) + 1;
    if (r.strikes >= 2 && r.level > 0) { r.credit = Math.max(0, r.credit - PACES.steady.per); r.level = Math.floor(r.credit + 1e-6); r.strikes = 0; note = 'eased'; }
  } else {
    r.strikes = 0;
    const wk = weekKey(session.start);
    if (r.week !== wk) {
      const light = lighterWeek(id);
      r.week = wk; r.weeks = (r.weeks || 0) + 1;
      if (!light) {
        const per = (PACES[store.settings().progPace] || PACES.steady).per;
        r.credit = Math.min(MAX_LEVEL, (r.credit || 0) + per);
        r.level = Math.floor(r.credit + 1e-6);
        r.lastGain = per;
      } else r.lastGain = 0;
      note = r.level > before ? 'up' : light ? 'light' : 'building';
    }
  }
  all[id] = r;
  await store.set('levels', all);
  return note ? { note, from: before, to: r.level } : null;
}
// a "Brutal" rating takes back what that session earned
export async function undoProgress(id) {
  const all = { ...(store.get('levels') || {}) };
  const r = all[id];
  if (!r?.lastGain) return false;
  r.credit = Math.max(0, r.credit - r.lastGain); r.level = Math.floor(r.credit + 1e-6); r.lastGain = 0;
  await store.set('levels', all);
  return true;
}
export async function setLevel(id, level) {
  const all = { ...(store.get('levels') || {}) };
  const r = { level: 0, credit: 0, weeks: 0, ...(all[id] || {}) };
  r.level = Math.max(0, Math.min(MAX_LEVEL, level)); r.credit = r.level; r.lastGain = 0;
  all[id] = r;
  return store.set('levels', all);
}
// what the next level will change (for the summary)
export function nextChanges(id) {
  const base = allWorkouts().find((w) => w.id === id);
  if (!base) return [];
  const r = levelRec(id);
  return levelUp(base, r.level).changes;
}

/* ---------- cool-downs: about two minutes of slow stretches for what you just worked ----------
   Every move adds up how hard it worked each muscle (its main muscles count double, sets multiply), then
   the four stretches that cover the most of that load are picked in turn, each one easing off the
   muscles it covers so the next pick reaches somewhere else. A swapped-in or edited session gets a
   cool-down for what it really did. */
const STRETCHES = ['chest-stretch', 'triceps-stretch', 'shoulder-stretch', 'quad-stretch', 'calf-stretch', 'adductor-stretch', 'wrist-stretch',
  'hamstring-stretch', 'hip-flexor-stretch', 'knee-hug', 'childs-pose', 'cobra', 'cat-cow', 'down-dog', 'toe-touch', 'foam-roll'];
const COOL_FALLBACK = ['hamstring-stretch', 'cat-cow', 'childs-pose', 'quad-stretch'];
export function muscleLoad(items) {
  const load = {};
  for (const it of items) {
    const ex = getEx(it.ex);
    if (!ex || ex.cat === 'mobility') continue;
    // cardio blocks tire you out more than any one muscle: they count for half
    const sets = (it.sets || 1) * (ex.cat === 'cardio' && (it.time || ex.type === 'time') ? 0.5 : 1);
    for (const m of ex.primary) load[m] = (load[m] || 0) + 2 * sets;
    for (const m of ex.secondary) load[m] = (load[m] || 0) + sets;
  }
  return load;
}
export function cooldownFor(w, ids = limits()) {
  const avoid = allAvoided(ids);
  const kit = new Set(['none', 'mat', ...kitNow()]);
  const ok = (id, av = avoid) => { const e = getEx(id); return e && !av.has(id) && e.equip.some((q) => kit.has(q)); };
  const load = muscleLoad(w.items || []);
  const moves = [];
  for (let k = 0; k < 4; k++) {
    let best = null, bestSc = 0;
    for (const id of STRETCHES) {
      if (moves.includes(id) || !ok(id)) continue;
      const e = getEx(id);
      const rawSc = e.primary.reduce((n, m) => n + (load[m] || 0) * 2, 0) + e.secondary.reduce((n, m) => n + (load[m] || 0), 0);
      const sc = rawSc > 0 ? rawSc + moveScore(id) * 0.5 : 0;
      if (sc > bestSc) { best = id; bestSc = sc; }
    }
    if (!best) break;
    moves.push(best);
    for (const m of getEx(best).primary) load[m] = (load[m] || 0) * 0.25;
    for (const m of getEx(best).secondary) load[m] = (load[m] || 0) * 0.6;
  }
  // nothing much to go on (a mobility day, say): a gentle all-rounder
  for (const id of COOL_FALLBACK) if (moves.length < 4 && !moves.includes(id) && ok(id)) moves.push(id);
  if (moves.length < 2) {
    const limAvoid = avoided(ids);
    for (const id of COOL_FALLBACK) if (moves.length < 4 && !moves.includes(id) && ok(id, limAvoid)) moves.push(id);
  }
  // floor stretches last, so you get down to the mat once
  const floor = (id) => (getEx(id).equip.includes('mat') ? 1 : 0);
  moves.sort((a, c) => floor(a) - floor(c));
  // four moves plus the short gaps between them ≈ 2 minutes
  const mr = store.settings().moveRest ?? 10;
  const d = Math.max(20, Math.min(30, Math.round((120 - (moves.length - 1) * mr) / moves.length)));
  return moves.map((ex) => ({ ex, dur: d }));
}

/* ---------- estimates ---------- */
/* ---------- gym flow: do the moves area by area ----------
   A gym session shouldn't zig-zag across the floor. Every move belongs to an area of the gym, and a
   gym session is done area by area: the warm-up machine first, then each area in the order the
   session first needs it (so the big lifts still come early), floor and mat work at the end, and a
   cool-down machine last. Swapped-in moves join their own area. */
export const ZONES = {
  cardio: '🏃 Cardio machines', rack: '🏋️ Racks & platforms', free: '💪 Free weights', machines: '⚙️ Machines',
  cable: '🔗 Cables', rig: '🧗 Rig', turf: '🛷 Turf', floor: '🧘 Mats & floor',
};
const ZONE_BY_KIT = {
  treadmill: 'cardio', elliptical: 'cardio', bike: 'cardio', airbike: 'cardio', rower: 'cardio', skierg: 'cardio',
  barbell: 'rack', trapbar: 'rack', landmine: 'rack', smith: 'rack',
  dumbbell: 'free', kettlebell: 'free', bench: 'free', sandbag: 'turf', bands: 'free',
  legpress: 'machines', legmachines: 'machines', calfmachine: 'machines', hipmachines: 'machines', ghd: 'machines',
  pressmachines: 'machines', flymachine: 'machines', latpull: 'machines', assist: 'machines',
  cable: 'cable', pullupbar: 'rig', dipbars: 'rig', trx: 'rig',
  sled: 'turf', battlerope: 'turf', medball: 'turf', plyobox: 'turf', rope: 'turf',
  abwheel: 'floor', foamroller: 'floor', chair: 'floor', mat: 'floor',
};
// fixed bars live on the free-weights rack, not a platform
const ZONE_BY_MOVE = { 'barbell-curl': 'free', 'hip-thrust': 'free' };
export function zoneOf(ex) {
  if (!ex) return 'floor';
  if (ZONE_BY_MOVE[ex.id]) return ZONE_BY_MOVE[ex.id];
  const kit = ex.equip.find((q) => q !== 'none' && q !== 'mat');
  if (kit) return ZONE_BY_KIT[kit] || 'free';
  // bodyweight: floor work on the mats, anything standing goes wherever you already are
  return ex.cat === 'core' || ex.cat === 'mobility' || ex.equip.includes('mat') ? 'floor' : null;
}
export function flow(w) {
  if (!w?.gym) return w;
  const items = w.items.map((it) => ({ it, z: zoneOf(getEx(it.ex)) }));
  const cardio = (x) => x?.z === 'cardio';
  const first = cardio(items[0]) ? [items.shift()] : [];
  const last = items.length > 1 && cardio(items.at(-1)) ? [items.pop()] : [];
  // a standing bodyweight move stays next to whatever came before it
  items.forEach((x, i) => { x.z ??= items[i - 1]?.z || 'free'; });
  // cardio blocks in the middle join the warm-up machine (or open the session), floor work goes last
  const rank = (z) => (z === 'cardio' ? -1 : z === 'floor' ? 1 : 0);
  const order = [...new Set(items.map((x) => x.z))].sort((a, b) => rank(a) - rank(b));
  const mid = order.flatMap((z) => items.filter((x) => x.z === z));
  return { ...w, items: [...first, ...mid, ...last].map((x) => x.it) };
}

export function workoutExercises(w) {
  return [...new Set(w.items.map((i) => i.ex))].map(getEx).filter(Boolean);
}

// Real-world time, not just time under load. In a gym every move costs about 3½ minutes before the
// first rep (walking over, waiting, setting the seat or loading the bar, a warm-up set), each set ~35 s of
// unracking, gripping and logging, and the rest you take between sets. At home setting up is quicker.
const SETUP = { gym: 210, home: 60 }, PER_SET = { gym: 35, home: 20 }, PER_REP = 4;
export const DEFAULT_SETUP = SETUP;

function fixedAndSetupCount(w) {
  const mr = store.settings().moveRest ?? 10;
  const k = w.gym ? 'gym' : 'home';
  let fixed = Math.max(0, w.items.length - 1) * mr;
  let moves = 0;
  for (const it of w.items) {
    const ex = getEx(it.ex);
    if (ex?.type === 'time' || it.time) fixed += it.sets * (it.time || ex.time) + (it.sets - 1) * mr + (w.gym ? 60 : 15);
    else {
      moves += 1;
      fixed += it.sets * ((it.reps || 10) * PER_REP * (ex?.perSide ? 2 : 1) + PER_SET[k]) + (it.sets - 1) * (it.rest ?? 60);
    }
  }
  return { k, fixed, moves };
}

export function estimateMinutes(w, { calibrated = true } = {}) {
  const mr = store.settings().moveRest ?? 10;
  if (w.mode === 'circuit') {
    const n = w.items.length;
    // a gym circuit also means moving between stations
    const per = n * (w.work || 40) + Math.max(0, n - 1) * (mr + (w.gym ? 20 : 0));
    return Math.round(((per * (w.rounds || 1)) + (w.rounds - 1) * mr + 10) / 60);
  }
  const { k, fixed, moves } = fixedAndSetupCount(w);
  const setup = calibrated ? learnedSetupSec(k, SETUP[k]) : SETUP[k];
  return Math.max(1, Math.round((fixed + moves * setup) / 60));
}

export async function noteSessionPace(session, w) {
  if (!session || session.early || !w || w.adhoc || w.mode !== 'sets') return false;
  const { k, fixed, moves } = fixedAndSetupCount(w);
  if (moves < 2) return false;
  const plannedSets = w.items.reduce((n, it) => n + (it.sets || 1), 0);
  const doneSets = (session.entries || []).reduce((n, e) => n + (e.sets || []).filter((x) => x?.done).length, 0);
  if (doneSets < plannedSets * 0.8) return false;
  const dur = session.duration || 0;
  if (dur < fixed * 0.5 || dur > fixed + moves * 600) return false;
  const [lo, hi] = k === 'gym' ? [60, 480] : [15, 240];
  const implied = Math.max(lo, Math.min(hi, (dur - fixed) / moves));
  await recordPaceSample(k, implied);
  return true;
}

export async function seedPaceFromHistory() {
  if (getTaste().paceSeeded) return false;
  const all = allWorkouts();
  const list = (store.get('sessions') || []).filter((s) => !s.early).slice(-24);
  for (const s of list) {
    const w = all.find((x) => x.id === s.workoutId);
    if (w) await noteSessionPace(s, w);
  }
  await patchTaste({ paceSeeded: true });
  return true;
}

export function workoutMuscles(w) {
  const m = new Set();
  for (const ex of workoutExercises(w)) ex.primary.forEach((x) => m.add(x));
  return [...m];
}

export function equipmentFor(w) {
  const e = new Set();
  for (const ex of workoutExercises(w)) if (!ex.equip.includes('none')) ex.equip.filter((q) => q !== 'mat').forEach((q) => e.add(q));
  return [...e];
}

export function canDo(w, owned) {
  const have = new Set(['none', 'mat', ...(owned || [])]);
  const ok = (ex) => ex.equip.some((q) => have.has(q));
  const list = workoutExercises(w);
  // gym sessions flex around missing kit, as long as most of it is there
  if (w.gym) return hasGym(owned || []) && list.filter(ok).length >= Math.ceil(list.length * 0.6);
  return list.every(ok);
}

/* ---------- plan generator ---------- */
// days: array of weekday numbers (0=Sun) the user wants to train.
export function generatePlan(profile) {
  const { goal = 'fit', level = 'beginner', equipment = [], days = [1, 3, 5] } = profile;
  const ok = (id) => { const w = W.find((x) => x.id === id); return w && canDo(w, equipment); };
  const pick = (...ids) => ids.find(ok) || 'starter-7';
  const has = (q) => equipment.includes(q);
  let rotation;
  if (hasGym(equipment)) {
    // a session that lost too much of its kit gives way to one that still works
    const doable = (id) => { const w = W.find((x) => x.id === id); return w && canDo(w, equipment); };
    const fallback = ['gym-machines', 'gym-cardio', 'gym-core', 'gym-recovery'].find(doable) || 'starter-7';
    return planFrom(gymRotation(goal, level).map((id) => (doable(id) ? id : fallback)), profile);
  }
  const strengthA = has('barbell') && level !== 'beginner' ? ['push-day', 'leg-day', 'pull-day'] : has('dumbbell') ? ['db-upper', 'db-lower', 'db-full'] : ['bw-strength', 'abs-glutes', 'bw-strength'];
  switch (goal) {
    case 'strength':
      rotation = [...strengthA, pick('core-crusher')];
      break;
    case 'lose':
      rotation = [pick(level === 'beginner' ? 'low-impact' : 'hiit-burn'), strengthA[0], pick(has('rope') ? 'jump-rope' : 'starter-7'), strengthA[1], pick('core-crusher')];
      break;
    case 'mobility':
      rotation = ['mobility-flow', 'desk-break', 'morning-wake', 'bedtime-stretch', 'first-steps'];
      break;
    default:
      rotation = [level === 'beginner' ? 'first-steps' : 'starter-7', strengthA[0], pick('core-crusher'), pick(has('kettlebell') ? 'kb-power' : 'low-impact'), strengthA[1]];
  }
  if (level === 'beginner' && goal !== 'mobility') rotation = rotation.map((id) => (id === 'hiit-burn' ? 'low-impact' : id));
  return planFrom(rotation, profile);
}

// at the gym: 40-50 minute sessions, machines for beginners, free weights as you progress
function gymRotation(goal, level) {
  const split = level === 'beginner' ? ['gym-upper-machines', 'gym-lower-machines', 'gym-machines']
    : level === 'advanced' ? ['gym-strength', 'gym-push', 'gym-legs', 'gym-pull'] : ['gym-push', 'gym-legs', 'gym-pull', 'gym-machines'];
  switch (goal) {
    case 'strength': return [...split, 'gym-core'];
    case 'lose': return level === 'beginner' ? ['gym-machines', 'gym-cardio', 'gym-lower-machines', 'gym-cardio', 'gym-upper-machines'] : ['gym-conditioning', split[0], 'gym-cardio', split[1], 'gym-core'];
    case 'mobility': return ['gym-recovery', 'mobility-flow', 'gym-cardio', 'gym-recovery', 'bedtime-stretch'];
    default: return level === 'beginner' ? ['gym-machines', 'gym-cardio', 'gym-upper-machines', 'gym-lower-machines', 'gym-core'] : [split[0], 'gym-cardio', split[1], 'gym-conditioning', split[2]];
  }
}

// The rotation says what kind of session each training day gets; the week is then fitted to what you've
// actually been doing: sessions you missed come first, the areas you trained longest ago next, and for
// each day the version of that session (A or B) you haven't done lately, leaning toward muscles that
// got the least work in the last week.
function planFrom(rotation, profile) {
  const { days = [1, 3, 5], equipment = [], level = 'beginner' } = profile;
  // with limitations, a workout that would lose most of its moves gives way to a gentler one
  const avoid = avoided(profile.limits || []);
  if (avoid.size) {
    rotation = rotation.map((id) => {
      const w = W.find((x) => x.id === id);
      if (!w || w.items.filter((it) => !avoid.has(it.ex)).length >= w.items.length / 2) return id;
      const alt = ['standing-strength', 'apartment-cardio', 'gentle-mobility', 'desk-break'].find((a) => {
        const aw = W.find((x) => x.id === a);
        return aw && aw.items.filter((it) => !avoid.has(it.ex)).length >= aw.items.length * 0.6 && (w.focus !== 'Cardio' || aw.focus === 'Cardio');
      });
      return alt || id;
    });
  }
  const ws = store.settings().weekStart ?? 1;
  const order = days.slice().sort((a, b) => ((a - ws + 7) % 7) - ((b - ws + 7) % 7));
  let slots = order.map((_, i) => rotation[i % rotation.length]);
  const fam = (id) => W.find((x) => x.id === id)?.family || id;

  // what you've done: when each session and each kind of session last happened
  const now = Date.now();
  const sessions = store.get('sessions') || [];
  const lastDone = {}, famLast = {};
  for (const s of sessions) {
    lastDone[s.workoutId] = Math.max(lastDone[s.workoutId] || 0, s.start);
    famLast[fam(s.workoutId)] = Math.max(famLast[fam(s.workoutId)] || 0, s.start);
  }
  // last week's plan, minus what got done: those come first this week
  const doneFams = new Set(sessions.filter((s) => s.start > now - 7 * 864e5).map((s) => fam(s.workoutId)));
  const missed = Object.values(store.get('plan') || {}).filter(Boolean).map(fam).filter((f) => !doneFams.has(f));
  const kinds = slots.map((id, i) => ({ id, i, f: fam(id) }));
  kinds.sort((a, b) => (missed.includes(a.f) ? 0 : 1) - (missed.includes(b.f) ? 0 : 1) || (famLast[a.f] || 0) - (famLast[b.f] || 0) || a.i - b.i);
  slots = kinds.map((k) => k.id);

  // pick the version of each session: not one already this week, not one done in the last week or so,
  // and one that works muscles that have had little lately
  const load = muscleLoad7();
  const lv = LEVELS.indexOf(level);
  const used = new Set();
  const picked = slots.map((id) => {
    const base = W.find((x) => x.id === id);
    const f = fam(id);
    const cands = W.filter((x) => x.family === f && (x.id === id || (canDo(x, equipment) && LEVELS.indexOf(x.level || 'beginner') <= lv)));
    let best = id, bestSc = -Infinity;
    for (const c of cands) {
      const ago = lastDone[c.id] ? (now - lastDone[c.id]) / 864e5 : Infinity;
      const ms = [...new Set(workoutExercises(c).flatMap((e) => e.primary))];
      const need = ms.reduce((n, m) => n + Math.max(0, 8 - (load[m] || 0)), 0) / Math.max(1, ms.length) * 0.25;
      const sc = (used.has(c.id) ? -10 : 0) - (ago < 7 ? 6 : ago < 14 ? 3 : 0) + (ago === Infinity ? 0.5 : 0) + need + (c.id === base?.id ? 0.3 : 0) + workoutTasteScore(c);
      if (sc > bestSc) { best = c.id; bestSc = sc; }
    }
    used.add(best);
    return best;
  });
  const plan = {};
  order.forEach((d, i) => { plan[d] = picked[i]; });
  return plan;
}
// sets per muscle over the last week (main muscles count fully, the rest half)
function muscleLoad7() {
  const load = {};
  for (const s of store.get('sessions') || []) {
    if (s.start < Date.now() - 7 * 864e5) continue;
    for (const e of s.entries || []) {
      const ex = getEx(e.ex);
      if (!ex) continue;
      const n = (e.sets || []).filter((x) => x?.done).length;
      ex.primary.forEach((m) => (load[m] = (load[m] || 0) + n));
      ex.secondary.forEach((m) => (load[m] = (load[m] || 0) + n * 0.5));
    }
  }
  return load;
}

// A new week, a new plan: rebuilt from what you did last week (you can switch this off in You).
// Your own edits hold until the week is over.
const weekKeyOf = (t) => {
  const d = new Date(t);
  const ws = store.settings().weekStart ?? 1;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() - ws + 7) % 7));
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
export async function weeklyReplan(now = Date.now()) {
  const profile = store.get('profile');
  const plan = store.get('plan');
  if (!profile || !plan || store.settings().autoPlan === false) return false;
  const wk = weekKeyOf(now);
  const last = store.get('planWeek');
  if (last === wk) return false;
  await store.set('planWeek', wk);
  if (!last) return false; // first time we're keeping track: leave this week's plan alone
  const shift = !getTaste().daysOff ? detectHabitDays(now) : null;
  if (shift) {
    await store.set('profile', { ...profile, days: shift.to });
    await noteDaysLearned(shift);
    await store.set('plan', generatePlan({ ...profile, days: shift.to }));
    return { shifted: shift };
  }
  const days = Object.keys(plan).filter((d) => plan[d]).map(Number);
  await store.set('plan', generatePlan({ ...profile, days: days.length ? days : profile.days }));
  return true;
}
export async function applyHabitDaysNow(shift) {
  const profile = store.get('profile');
  if (!profile || !shift?.to?.length) return false;
  await store.set('profile', { ...profile, days: shift.to });
  await noteDaysLearned(shift);
  await store.set('plan', generatePlan({ ...profile, days: shift.to }));
  return true;
}
export async function undoHabitDays() {
  const dl = getTaste().daysLearned;
  if (!dl?.from?.length) return false;
  const profile = store.get('profile');
  if (profile) await store.set('profile', { ...profile, days: dl.from });
  await dismissHabitDays(dl.to.join(','));
  await clearDaysLearned();
  if (profile) await store.set('plan', generatePlan({ ...profile, days: dl.from }));
  return true;
}
export const markPlanWeek = () => store.set('planWeek', weekKeyOf(Date.now()));

/* ---------- lookup (built-ins + user-made) ---------- */
export function allWorkouts() {
  return [...W, ...(store.get('custom') || [])];
}
export function getWorkout(id) {
  if (id?.startsWith('ex:')) {
    // ad-hoc single exercise session
    const ex = getEx(id.slice(3));
    if (!ex) return null;
    const isTime = ex.type === 'time';
    return {
      id, name: ex.name, emoji: '🎯', color: '#ff6b57', focus: 'Single move', mode: 'sets', adhoc: true,
      items: [{ ex: ex.id, sets: 3, reps: isTime ? 0 : ex.reps, time: isTime ? ex.time : undefined, rest: 60 }],
    };
  }
  const base = allWorkouts().find((w) => w.id === id);
  return base ? flow(adaptWorkout(applyProgression(applySwaps(base)))) : null;
}
