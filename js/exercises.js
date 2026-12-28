// Huff n Puff — exercise library. Every exercise ships its own clay keyframes.
import { swap } from './clay.js';

// Pose shorthand: t torso lean (0 upright, + forward), n head lean,
// ra/la near/far arm [shoulder, elbow] absolute angles (0 down, 90 forward, 180 up),
// rl/ll near/far leg [hip, knee], rfo/lfo foot offsets, lift jump height.
const STAND = { t: 0, ra: [6, 10], la: [-4, 0], rl: [2, 0], ll: [-2, 0] };
const P = (o) => ({ ...STAND, ...o });

// Supine (on back, head left) and prone (face down, head right) helpers
const SUP = { t: -90, n: -90, ra: [92, 92], la: [88, 88], rl: [135, 15], ll: [132, 12] };
const PLANK_HI = { t: 74, n: 82, ra: [-2, -2], la: [3, 3], rl: [-74, -74], ll: [-76, -76], rfo: 78, lfo: 78 };

export const MUSCLES = {
  chest: 'Chest', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms',
  abs: 'Abs', obliques: 'Obliques', lats: 'Lats', traps: 'Traps', lowerback: 'Lower back',
  glutes: 'Glutes', quads: 'Quads', hamstrings: 'Hamstrings', calves: 'Calves', adductors: 'Adductors', hipflexors: 'Hip flexors',
};

export const EQUIPMENT = {
  none: 'No equipment', dumbbell: 'Dumbbells', kettlebell: 'Kettlebell', barbell: 'Barbell',
  bench: 'Bench', pullupbar: 'Pull-up bar', chair: 'Chair / box', rope: 'Jump rope', mat: 'Mat',
  // gym kit
  trapbar: 'Trap bar', landmine: 'Landmine', smith: 'Smith machine', cable: 'Cable machine', dipbars: 'Dip bars',
  legpress: 'Leg press', legmachines: 'Leg extension & curl', calfmachine: 'Calf machine', hipmachines: 'Hip & glute machines', ghd: 'Glute-ham developer',
  pressmachines: 'Chest & shoulder machines', flymachine: 'Pec fly / rear delt', latpull: 'Lat pulldown & row', assist: 'Assisted dip & chin',
  treadmill: 'Treadmill', elliptical: 'Elliptical', bike: 'Exercise bike', airbike: 'Air bike', rower: 'Rower', skierg: 'Ski trainer',
  trx: 'Suspension trainer', bands: 'Resistance bands', sled: 'Sled', sandbag: 'Sandbag', medball: 'Wall ball', battlerope: 'Battle rope',
  plyobox: 'Plyo box', abwheel: 'Ab wheel', foamroller: 'Foam roller',
};
// how the equipment pickers group things (home kit first, then a full gym)
export const EQUIP_GROUPS = [
  ['Home & free weights', ['dumbbell', 'kettlebell', 'barbell', 'bench', 'pullupbar', 'chair', 'rope']],
  ['Bars & racks', ['trapbar', 'landmine', 'smith', 'cable', 'dipbars']],
  ['Machines', ['legpress', 'legmachines', 'calfmachine', 'hipmachines', 'ghd', 'pressmachines', 'flymachine', 'latpull', 'assist']],
  ['Cardio', ['treadmill', 'elliptical', 'bike', 'airbike', 'rower', 'skierg']],
  ['Functional', ['trx', 'bands', 'sled', 'sandbag', 'medball', 'battlerope', 'plyobox', 'abwheel', 'foamroller']],
];
// everything a well-equipped gym has (the "I train at a gym" shortcut)
export const GYM_KIT = EQUIP_GROUPS.flatMap(([, ks]) => ks).filter((k) => k !== 'chair');

export const CATS = { strength: 'Strength', cardio: 'Cardio', core: 'Core', mobility: 'Mobility' };

const EX = [];
const def = (o) => EX.push({ type: 'reps', reps: 10, time: 40, met: 5, equip: ['none'], secondary: [], tips: [], mistakes: [], ...o });

/* ===================== LOWER BODY ===================== */
def({
  id: 'squat', name: 'Bodyweight Squat', cat: 'strength', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'abs'], reps: 15, met: 5,
  steps: ['Stand with feet shoulder-width apart, toes slightly out.', 'Push hips back and bend knees as if sitting into a chair.', 'Lower until thighs are about parallel to the floor, chest proud.', 'Drive through your whole foot to stand back up.'],
  tips: ['Keep your weight over mid-foot.', 'Let knees travel in line with toes.'],
  mistakes: ['Heels lifting off the floor', 'Knees caving inward', 'Rounding the lower back'],
  anim: { tempo: 2.4, frames: [
    P({ t: 4, ra: [70, 78], la: [66, 74], rl: [2, 0], ll: [2, 0], rlab: 5, llab: 5, rto: 12, lto: 12, rz: 7, lz: 7 }),
    P({ t: 38, ra: [92, 92], la: [88, 88], rl: [86, -28], ll: [84, -30], rlsw: 16, llsw: 16, rto: 12, lto: 12, rz: 7, lz: 7 }),
  ] },
});
def({
  id: 'jump-squat', name: 'Jump Squat', cat: 'cardio', primary: ['quads', 'glutes'], secondary: ['calves', 'hamstrings'], reps: 12, met: 8.5,
  steps: ['Start in a squat stance.', 'Sit into a squat with arms swinging back.', 'Explode upward, reaching the arms overhead.', 'Land softly back into the next squat.'],
  tips: ['Land quietly through the balls of your feet.', 'Use your arms to generate height.'],
  mistakes: ['Landing with straight, locked knees', 'Knees collapsing on landing'],
  anim: { tempo: 1.5, ax: 'pelvis', sweep: true /* arms swing forward and up on purpose */, d: [1, 0.6, 0.6, 1], frames: [
    P({ t: 38, ra: [-30, -20], la: [-34, -24], rl: [86, -28], ll: [84, -30] }),
    P({ t: 8, ra: [170, 175], la: [165, 170], rl: [0, -4], ll: [-2, -6], rfo: 45, lfo: 45, lift: 28 }),
    P({ t: 4, ra: [120, 130], la: [115, 125], rl: [10, -6], ll: [8, -8], lift: 6 }),
    P({ t: 30, ra: [-20, -10], la: [-24, -14], rl: [70, -24], ll: [68, -26] }),
  ] },
});
def({
  id: 'lunge', name: 'Forward Lunge', cat: 'strength', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'calves'], reps: 12, perSide: true, met: 5,
  steps: ['Stand tall with hands on hips or by your sides.', 'Step one foot forward and lower both knees to about 90°.', 'Keep the front shin vertical and torso upright.', 'Push through the front heel to return, then switch legs.'],
  tips: ['Take a long enough step so the front knee stays over the ankle.'],
  mistakes: ['Front knee shooting past the toes', 'Leaning the torso forward'],
  anim: { tempo: 4, ax: 'pelvis', frames: [
    P({}),
    P({ t: 4, ra: [10, 10], la: [-6, -4], rl: [82, -2], ll: [-22, -84], lfo: 62 }),
    P({}),
    swap(P({ t: 4, ra: [-6, -4], la: [10, 10], rl: [82, -2], ll: [-22, -84], lfo: 62 })),
  ] },
});
def({
  id: 'reverse-lunge', name: 'Reverse Lunge', cat: 'strength', primary: ['glutes', 'quads'], secondary: ['hamstrings'], reps: 12, perSide: true, met: 5,
  steps: ['Stand tall, feet hip-width.', 'Step one foot back and lower until both knees reach ~90°.', 'Drive through the front foot to return to standing.', 'Alternate legs.'],
  tips: ['Easier on the knees than forward lunges.', 'Brace your core to stay balanced.'],
  mistakes: ['Back knee slamming the floor', 'Short steps that overload the front knee'],
  anim: { tempo: 4, ax: 'rAnkle', frames: [
    P({ ra: [60, 100], la: [56, 96] }),
    P({ t: 8, ra: [70, 110], la: [66, 106], rl: [80, -4], ll: [-24, -84], lfo: 62 }),
    P({ ra: [60, 100], la: [56, 96] }),
    P({ t: 8, ra: [70, 110], la: [66, 106], rl: [80, -4], ll: [-24, -84], lfo: 62 }),
  ] },
});
def({
  id: 'wall-sit', name: 'Wall Sit', cat: 'strength', type: 'time', time: 40, primary: ['quads'], secondary: ['glutes', 'calves'], met: 4,
  steps: ['Lean your back flat against a wall.', 'Slide down until knees are bent to 90°.', 'Keep shins vertical and weight in your heels.', 'Hold and breathe steadily.'],
  tips: ['Press your lower back into the wall.', 'Rest hands on thighs, not pushing on them.'],
  mistakes: ['Hips higher than knees', 'Holding your breath'],
  anim: { tempo: 3, ax: 'pelvis', props: [{ type: 'wall', x: -22 }], frames: [P({ t: 0, n: 4, ra: [60, 92], la: [56, 90], rl: [90, 0], ll: [88, -2] })] },
});
def({
  id: 'glute-bridge', name: 'Glute Bridge', cat: 'strength', primary: ['glutes'], secondary: ['hamstrings', 'lowerback'], reps: 15, met: 3.5, equip: ['none', 'mat'],
  steps: ['Lie on your back, knees bent, feet flat and hip-width.', 'Squeeze your glutes and lift your hips.', 'Form a straight line from shoulders to knees.', 'Pause at the top, then lower with control.'],
  tips: ['Drive through your heels.', 'Tuck your ribs down to avoid arching.'],
  mistakes: ['Over-arching the lower back', 'Pushing through the toes'],
  anim: { tempo: 2.4, lv: ['shoulder', 'rHeel'], ax: 'rHeel', props: [{ type: 'mat' }], frames: [
    { ...SUP, ra: [92, 92], la: [90, 90], rl: [128, -20], ll: [126, -22] },
    { t: -116, n: -95, ra: [96, 96], la: [94, 94], rl: [112, -8], ll: [110, -10] },
  ] },
});
def({
  id: 'single-leg-bridge', name: 'Single-Leg Glute Bridge', cat: 'strength', primary: ['glutes'], secondary: ['hamstrings', 'abs'], reps: 10, perSide: true, met: 3.8, equip: ['none', 'mat'],
  steps: ['Lie on your back with one knee bent and the other leg extended.', 'Drive through the planted heel to lift your hips.', 'Keep the hips level at the top.', 'Lower slowly; switch sides after the set.'],
  tips: ['Keep the extended leg in line with the thigh.'],
  mistakes: ['Hips rotating/dropping on one side'],
  anim: { tempo: 2.4, lv: ['shoulder', 'rHeel'], ax: 'rHeel', props: [{ type: 'mat' }], frames: [
    { ...SUP, ra: [92, 92], la: [90, 90], rl: [128, -20], ll: [140, 140], lfo: 70 },
    { t: -116, n: -95, ra: [96, 96], la: [94, 94], rl: [112, -8], ll: [112, 112], lfo: 70 },
  ] },
});
def({
  id: 'calf-raise', name: 'Calf Raise', cat: 'strength', primary: ['calves'], reps: 20, met: 3,
  steps: ['Stand tall with feet hip-width apart.', 'Rise onto the balls of your feet as high as you can.', 'Pause at the top and squeeze.', 'Lower your heels slowly.'],
  tips: ['Hold a wall for balance if needed.', 'Go slow on the way down.'],
  mistakes: ['Bouncing', 'Rolling onto the outer edge of the foot'],
  anim: { tempo: 1.8, ax: 'rToe', frames: [P({ ra: [4, 4], la: [-2, -2] }), P({ ra: [4, 4], la: [-2, -2], rfo: 38, lfo: 38 })] },
});
def({
  id: 'sumo-squat', name: 'Sumo Squat', cat: 'strength', primary: ['adductors', 'glutes', 'quads'], reps: 15, met: 5,
  steps: ['Take a wide stance with toes turned out 45°.', 'Clasp hands at your chest.', 'Sit straight down, pushing knees out over toes.', 'Stand back up squeezing your glutes.'],
  tips: ['Keep your chest tall throughout.'],
  mistakes: ['Knees caving in', 'Leaning forward'],
  // wide stance, toes out; the knees push out over the toes while the feet stay planted
  anim: { tempo: 2.4, frames: [
    P({ t: 2, ra: [30, 150], la: [30, 150], rl: [2, 0], ll: [2, 0], rlab: 18, llab: 18, rto: 38, lto: 38, rz: 27, lz: 27 }),
    P({ t: 12, ra: [40, 160], la: [40, 160], rl: [74, -10], ll: [74, -10], rlsw: 44, llsw: 44, rto: 38, lto: 38, rz: 27, lz: 27 }),
  ] },
});
def({
  id: 'goblet-squat', name: 'Goblet Squat', cat: 'strength', equip: ['dumbbell', 'kettlebell'], primary: ['quads', 'glutes'], secondary: ['abs', 'forearms'], reps: 12, met: 6, weighted: true,
  steps: ['Hold a kettlebell or dumbbell vertically at your chest.', 'Squat down between your knees, elbows inside the thighs.', 'Keep the weight close and chest up.', 'Drive up through the heels.'],
  tips: ['The weight acts as a counterbalance—sit deep.'],
  mistakes: ['Letting the weight drift away from your chest', 'Heels lifting'],
  anim: { tempo: 2.6, hold: 'goblet', frames: [
    P({ t: 4, ra: [20, 165], la: [16, 160], rl: [2, 0], ll: [2, 0], rlab: 7, llab: 7, rto: 16, lto: 16, rz: 10, lz: 10 }),
    P({ t: 32, ra: [50, 175], la: [46, 170], rl: [86, -28], ll: [84, -30], rlsw: 20, llsw: 20, rto: 16, lto: 16, rz: 10, lz: 10 }),
  ] },
});
def({
  id: 'db-rdl', name: 'Dumbbell Romanian Deadlift', cat: 'strength', equip: ['dumbbell'], primary: ['hamstrings', 'glutes'], secondary: ['lowerback', 'forearms'], reps: 10, met: 6, weighted: true,
  steps: ['Hold dumbbells in front of your thighs.', 'Soften the knees and hinge at the hips, pushing them back.', 'Lower the weights along your legs until you feel a hamstring stretch.', 'Squeeze glutes to return to standing.'],
  tips: ['Keep your back flat and the weights close.', 'Think “hips back”, not “down”.'],
  mistakes: ['Rounding the back', 'Bending the knees into a squat'],
  anim: { tempo: 3, hold: 'dumbbells', frames: [P({ ra: [4, 4], la: [-2, -2] }), P({ t: 78, n: 64, ra: [4, 4], la: [-2, -2], rl: [-10, -20], ll: [-12, -22] })] },
});
def({
  id: 'bb-deadlift', name: 'Barbell Deadlift', cat: 'strength', equip: ['barbell'], primary: ['hamstrings', 'glutes', 'lowerback'], secondary: ['traps', 'forearms', 'quads'], reps: 5, met: 6, weighted: true,
  steps: ['Stand with mid-foot under the bar.', 'Hinge and grip the bar just outside your legs.', 'Brace, flatten your back and push the floor away.', 'Lock out with hips and knees together, then lower under control.'],
  tips: ['Keep the bar dragging close to your legs.', 'Big breath and brace before each rep.'],
  mistakes: ['Jerking the bar off the floor', 'Rounded back', 'Hyperextending at the top'],
  anim: { tempo: 3.2, hold: 'barbell', frames: [P({ t: 60, n: 45, ra: [6, 6], la: [4, 4], rl: [52, -30], ll: [50, -32] }), P({ t: 0, ra: [34, 34], la: [32, 32] })] },
});
def({
  id: 'bb-squat', name: 'Barbell Back Squat', cat: 'strength', equip: ['barbell'], primary: ['quads', 'glutes'], secondary: ['hamstrings', 'lowerback', 'abs'], reps: 6, met: 6, weighted: true,
  steps: ['Set the bar on your upper back, hands just outside shoulders.', 'Brace your core and unrack.', 'Squat to depth keeping chest up.', 'Drive up, exhaling at the top.'],
  tips: ['Squeeze the bar to create upper back tension.'],
  mistakes: ['Good-morning the bar up', 'Knees caving'],
  anim: { tempo: 3, hold: 'barbellBack', elbowsOut: true, frames: [P({ t: 4, ra: [-40, 165], la: [-44, 160] }), P({ t: 34, ra: [-20, 175], la: [-24, 170], rl: [86, -28], ll: [84, -30] })] },
});
def({
  id: 'kb-swing', name: 'Kettlebell Swing', cat: 'cardio', equip: ['kettlebell'], primary: ['glutes', 'hamstrings'], secondary: ['lowerback', 'shoulders', 'abs'], reps: 15, met: 9.8, weighted: true,
  steps: ['Stand with feet wider than hips, bell in both hands.', 'Hike the bell back between your legs with a hip hinge.', 'Snap the hips forward to float the bell to chest height.', 'Let it fall back and hinge into the next rep.'],
  tips: ['It is a hip hinge, not a squat or a front raise.', 'Squeeze glutes hard at the top.'],
  mistakes: ['Lifting with the arms', 'Squatting the swing'],
  anim: { tempo: 1.6, hold: 'kettlebell', frames: [P({ t: 62, n: 50, ra: [-28, -30], la: [-30, -32], rl: [26, -12], ll: [24, -14] }), P({ t: -4, ra: [92, 92], la: [88, 88] })] },
});

/* ===================== UPPER BODY ===================== */
def({
  id: 'push-up', name: 'Push-up', cat: 'strength', primary: ['chest', 'triceps'], secondary: ['shoulders', 'abs'], reps: 10, met: 8,
  steps: ['Start in a high plank, hands under shoulders.', 'Brace your body into a straight line.', 'Lower your chest toward the floor, elbows ~45° from the body.', 'Press back up to full arm extension.'],
  tips: ['Squeeze glutes to keep hips level.', 'Lead with the chest, not the chin.'],
  mistakes: ['Sagging hips', 'Flared elbows', 'Partial range of motion'],
  anim: { tempo: 2, lv: ['rHand', 'rToe'], ax: 'rHand', props: [{ type: 'mat' }], frames: [{ ...PLANK_HI }, { ...PLANK_HI, t: 86, n: 92, ra: [-128, 16], la: [-124, 18], rl: [-86, -86], ll: [-88, -88] }] },
});
def({
  id: 'knee-push-up', name: 'Knee Push-up', cat: 'strength', primary: ['chest', 'triceps'], secondary: ['shoulders'], reps: 12, met: 5,
  steps: ['Kneel and place hands under your shoulders.', 'Form a line from knees to head.', 'Lower your chest toward the floor.', 'Press back up.'],
  tips: ['Great for building up to full push-ups.'],
  mistakes: ['Hips piking up', 'Head dropping'],
  anim: { tempo: 2, lv: ['rHand', 'rKnee'], ax: 'rHand', props: [{ type: 'mat' }], frames: [
    { t: 66, n: 76, ra: [-2, -2], la: [3, 3], rl: [-66, -102], ll: [-68, -104], rfo: 80, lfo: 80 },
    { t: 82, n: 90, ra: [-128, 16], la: [-124, 18], rl: [-82, -112], ll: [-84, -114], rfo: 80, lfo: 80 },
  ] },
});
def({
  id: 'wall-push-up', name: 'Wall Push-up', cat: 'strength', primary: ['chest', 'triceps'], secondary: ['shoulders'], reps: 15, met: 3.5,
  steps: ['Stand an arm’s length from a wall.', 'Place palms on the wall at shoulder height.', 'Bend elbows to bring your chest toward the wall.', 'Push back to the start.'],
  tips: ['Step further back to make it harder.'],
  mistakes: ['Hips sticking out'],
  anim: { tempo: 2, ax: 'rHand', props: [{ type: 'wall', x: 7, side: 'right' }], frames: [
    P({ t: 28, n: 26, ra: [96, 96], la: [94, 94], rl: [-28, -28], ll: [-28, -28], rfo: 100, lfo: 100 }),
    // hands and feet stay planted; the body tips toward the wall and the elbows drop, head just clear of it
    P({ t: 40, n: 20, ra: [80, 164], la: [78, 162], rl: [-40, -40], ll: [-40, -40], rfo: 100, lfo: 100 }),
  ] },
});
def({
  id: 'chair-dip', name: 'Chair Dip', cat: 'strength', equip: ['chair'], primary: ['triceps'], secondary: ['chest', 'shoulders'], reps: 12, met: 5,
  steps: ['Sit on the edge of a sturdy chair, hands beside your hips.', 'Slide your hips off the seat, legs extended.', 'Bend your elbows to lower straight down.', 'Press back up until arms are straight.'],
  tips: ['Keep your back close to the chair.', 'Bend the knees to make it easier.'],
  mistakes: ['Shoulders shrugging to the ears', 'Going too deep'],
  anim: { tempo: 2, anchor: 'hands', ground: 52, props: [{ type: 'box', x0: -64, x1: 4, top: 0 }], frames: [
    { t: 2, n: 4, ra: [-12, -12], la: [-14, -14], rl: [60, 40], ll: [58, 38] },
    { t: 4, n: 6, ra: [-84, -2], la: [-86, -4], rl: [92, 64], ll: [90, 62] },
  ] },
});
def({
  id: 'db-press', name: 'Dumbbell Shoulder Press', cat: 'strength', equip: ['dumbbell'], primary: ['shoulders'], secondary: ['triceps', 'traps'], reps: 10, met: 5, weighted: true,
  steps: ['Hold dumbbells at shoulder height, palms forward.', 'Brace your core and squeeze your glutes.', 'Press the weights overhead until arms are straight.', 'Lower back to the shoulders with control.'],
  tips: ['Keep ribs down—don’t arch.'],
  mistakes: ['Excessive back arch', 'Elbows drifting far forward'],
  // elbows out to the sides at shoulder height, pressing straight up overhead
  anim: { tempo: 2.2, hold: 'dumbbells', frames: [P({ ra: [8, 8], la: [8, 8], rab: [84, 178], lab: [84, 178] }), P({ ra: [6, 6], la: [6, 6], rab: [164, 170], lab: [164, 170] })] },
});
def({
  id: 'bb-ohp', name: 'Barbell Overhead Press', cat: 'strength', equip: ['barbell'], primary: ['shoulders'], secondary: ['triceps', 'abs'], reps: 6, met: 5.5, weighted: true,
  steps: ['Hold the bar at your collarbones, grip just outside shoulders.', 'Brace and press straight up, moving your head back slightly.', 'Lock out overhead with the bar over mid-foot.', 'Lower under control.'],
  tips: ['Squeeze glutes to protect the lower back.'],
  mistakes: ['Leaning way back', 'Pressing the bar forward instead of up'],
  anim: { tempo: 2.4, hold: 'barbell', frames: [P({ n: -8, ra: [24, 152], la: [22, 150] }), P({ n: -6, ra: [168, 172], la: [166, 170] })] },
});
def({
  id: 'db-row', name: 'Bent-Over Dumbbell Row', cat: 'strength', equip: ['dumbbell'], primary: ['lats'], secondary: ['biceps', 'traps', 'lowerback'], reps: 10, met: 5, weighted: true,
  steps: ['Hinge forward with a flat back, knees soft.', 'Let the dumbbells hang under your shoulders.', 'Row them to your hips, squeezing your shoulder blades.', 'Lower slowly.'],
  tips: ['Lead with the elbows.', 'Keep your neck neutral.'],
  mistakes: ['Jerking the torso up', 'Rounding the back'],
  anim: { tempo: 2.2, hold: 'dumbbells', frames: [P({ t: 68, n: 60, ra: [0, 0], la: [-2, -2], rl: [20, -10], ll: [18, -12] }), P({ t: 66, n: 58, ra: [-118, -12], la: [-120, -14], rl: [20, -10], ll: [18, -12] })] },
});
def({
  id: 'bb-row', name: 'Barbell Row', cat: 'strength', equip: ['barbell'], primary: ['lats', 'traps'], secondary: ['biceps', 'lowerback'], reps: 8, met: 5.5, weighted: true,
  steps: ['Hinge to ~45°, holding the bar with straight arms.', 'Pull the bar to your lower ribs.', 'Squeeze your back at the top.', 'Lower under control.'],
  tips: ['Brace your core like a deadlift.'],
  mistakes: ['Using momentum', 'Standing up as you row'],
  anim: { tempo: 2.2, hold: 'barbell', frames: [P({ t: 62, n: 52, ra: [0, 0], la: [-2, -2], rl: [24, -12], ll: [22, -14] }), P({ t: 60, n: 50, ra: [-54, 20], la: [-56, 18], rl: [24, -12], ll: [22, -14] })] },
});
def({
  id: 'bicep-curl', name: 'Dumbbell Bicep Curl', cat: 'strength', equip: ['dumbbell'], primary: ['biceps'], secondary: ['forearms'], reps: 12, met: 3.5, weighted: true,
  steps: ['Stand tall, dumbbells at your sides, palms forward.', 'Pin your elbows to your ribs.', 'Curl the weights up toward your shoulders.', 'Lower slowly to full extension.'],
  tips: ['Control the lowering phase for 2–3 seconds.'],
  mistakes: ['Swinging the torso', 'Elbows drifting forward'],
  anim: { tempo: 2, hold: 'dumbbells', frames: [P({ ra: [4, 6], la: [-2, 2] }), P({ ra: [10, 150], la: [6, 146] })] },
});
def({
  id: 'hammer-curl', name: 'Hammer Curl', cat: 'strength', equip: ['dumbbell'], primary: ['biceps', 'forearms'], reps: 12, met: 3.5, weighted: true,
  steps: ['Hold dumbbells with palms facing each other.', 'Keep elbows tucked.', 'Curl up without rotating the wrists.', 'Lower with control.'],
  tips: ['Great for forearm and brachialis size.'],
  mistakes: ['Using momentum'],
  anim: { tempo: 2, hold: 'dumbbells', frames: [P({ ra: [2, 2], la: [-2, -2] }), P({ ra: [12, 140], la: [8, 136] })] },
});
def({
  id: 'tricep-ext', name: 'Overhead Tricep Extension', cat: 'strength', equip: ['dumbbell'], primary: ['triceps'], reps: 12, met: 3.5, weighted: true,
  steps: ['Hold one dumbbell overhead with both hands.', 'Keep elbows pointing up and close to your head.', 'Lower the weight behind your head.', 'Extend the arms back to the top.'],
  tips: ['Keep your core braced to avoid arching.'],
  mistakes: ['Elbows flaring wide', 'Arching the back'],
  // both hands share one dumbbell: the arms angle in so the fists meet over the head
  anim: { tempo: 2.2, hold: 'dumbbell1', frames: [P({ ra: [172, 176], la: [172, 176], rab: [17, 30], lab: [17, 30] }), P({ ra: [158, 252], la: [158, 252], rab: [17, 6], lab: [17, 6] })] },
});
def({
  id: 'front-raise', name: 'Dumbbell Front Raise', cat: 'strength', equip: ['dumbbell'], primary: ['shoulders'], reps: 12, met: 3.5, weighted: true,
  steps: ['Stand with dumbbells in front of your thighs.', 'Raise them straight forward to shoulder height.', 'Pause, then lower slowly.'],
  tips: ['Use a lighter weight than you think.'],
  mistakes: ['Swinging', 'Raising above eye level'],
  anim: { tempo: 2.2, hold: 'dumbbells', frames: [P({ ra: [8, 8], la: [4, 4] }), P({ ra: [90, 92], la: [86, 88] })] },
});
def({
  id: 'floor-press', name: 'Dumbbell Floor Press', cat: 'strength', equip: ['dumbbell'], primary: ['chest', 'triceps'], secondary: ['shoulders'], reps: 10, met: 4.5, weighted: true,
  steps: ['Lie on your back with knees bent, dumbbells over your chest.', 'Lower until your upper arms touch the floor.', 'Press the weights back up over your chest.'],
  tips: ['Pause briefly with elbows on the floor.'],
  mistakes: ['Bouncing elbows off the floor'],
  anim: { tempo: 2.2, hold: 'dumbbells', lv: ['shoulder', 'rHeel'], props: [{ type: 'mat' }], frames: [
    { ...SUP, ra: [178, 180], la: [176, 178], rl: [130, -16], ll: [128, -18] },
    { ...SUP, ra: [96, 172], la: [94, 170], rl: [130, -16], ll: [128, -18] },
  ] },
});
def({
  id: 'db-bench', name: 'Dumbbell Bench Press', cat: 'strength', equip: ['dumbbell', 'bench'], primary: ['chest'], secondary: ['triceps', 'shoulders'], reps: 10, met: 5, weighted: true,
  steps: ['Lie on a flat bench with dumbbells at chest level.', 'Plant your feet and squeeze your shoulder blades together.', 'Press the weights up until arms are straight.', 'Lower slowly to chest level.'],
  tips: ['Keep wrists stacked over elbows.'],
  mistakes: ['Lifting hips off the bench', 'Flaring elbows to 90°'],
  anim: { tempo: 2.4, anchor: 'abs', hold: 'dumbbells', props: [{ type: 'bench', x0: -84, x1: 26, top: -42 }], frames: [
    { t: -90, n: -90, y: -56, ra: [178, 180], la: [176, 178], rl: [80, -4], ll: [78, -6] },
    { t: -90, n: -90, y: -56, ra: [94, 170], la: [92, 168], rl: [80, -4], ll: [78, -6] },
  ] },
});
def({
  id: 'bb-bench', name: 'Barbell Bench Press', cat: 'strength', equip: ['barbell', 'bench'], primary: ['chest'], secondary: ['triceps', 'shoulders'], reps: 6, met: 5.5, weighted: true,
  steps: ['Lie under the bar with eyes beneath it.', 'Grip slightly wider than shoulders, retract shoulder blades.', 'Lower the bar to mid-chest.', 'Press back up over your shoulders.'],
  tips: ['Use a spotter or safety pins for heavy sets.'],
  mistakes: ['Bouncing the bar off the chest', 'Flat, loose upper back'],
  anim: { tempo: 2.6, anchor: 'abs', hold: 'barbell', props: [{ type: 'bench', x0: -84, x1: 26, top: -42 }], frames: [
    { t: -90, n: -90, y: -56, ra: [176, 180], la: [174, 178], rl: [80, -4], ll: [78, -6] },
    { t: -90, n: -90, y: -56, ra: [98, 168], la: [96, 166], rl: [80, -4], ll: [78, -6] },
  ] },
});
def({
  id: 'pull-up', name: 'Pull-up', cat: 'strength', equip: ['pullupbar'], primary: ['lats'], secondary: ['biceps', 'forearms', 'traps'], reps: 6, met: 8,
  steps: ['Hang from the bar with an overhand grip, hands shoulder-width.', 'Pull your shoulder blades down and back.', 'Pull your chest toward the bar until the chin clears it.', 'Lower all the way down with control.'],
  tips: ['Use a band or negatives to build up.', 'Squeeze the bar hard.'],
  mistakes: ['Kipping or swinging', 'Half reps'],
  anim: { tempo: 2.6, anchor: 'hands', ground: 238, props: [{ type: 'bar', y: 0 }], frames: [
    { t: -4, n: 0, ra: [156, 160], la: [154, 158], rl: [8, -24], ll: [4, -30] },
    { t: -10, n: -4, ra: [55, 161], la: [52, 158], rl: [16, -26], ll: [12, -32] },
  ] },
});
def({
  id: 'chin-up', name: 'Chin-up', cat: 'strength', equip: ['pullupbar'], primary: ['lats', 'biceps'], secondary: ['forearms'], reps: 6, met: 8,
  steps: ['Hang from the bar with palms facing you.', 'Pull your elbows down to your ribs.', 'Bring your chin above the bar.', 'Lower slowly to a full hang.'],
  tips: ['Slightly easier than pull-ups thanks to the biceps.'],
  mistakes: ['Craning the neck to reach the bar'],
  anim: { tempo: 2.6, anchor: 'hands', ground: 238, props: [{ type: 'bar', y: 0 }], frames: [
    { t: -2, n: 0, ra: [156, 160], la: [154, 158], rl: [4, -10], ll: [0, -14] },
    { t: -10, n: -4, ra: [55, 161], la: [52, 158], rl: [10, -14], ll: [6, -18] },
  ] },
});
def({
  id: 'dead-hang', name: 'Dead Hang', cat: 'mobility', type: 'time', time: 30, equip: ['pullupbar'], primary: ['forearms', 'lats'], secondary: ['shoulders'], met: 3,
  steps: ['Grab the bar overhand, hands shoulder-width.', 'Let your body hang long and relaxed.', 'Breathe deeply and keep a light grip tension.'],
  tips: ['Excellent for grip and shoulder health.'],
  mistakes: ['Shrugging up into the ears for the whole hold'],
  anim: { tempo: 3, anchor: 'hands', ground: 238, props: [{ type: 'bar', y: 0 }], frames: [{ t: -4, n: 0, ra: [156, 160], la: [154, 158], rl: [2, -6], ll: [-2, -10] }] },
});
def({
  id: 'superman', name: 'Superman', cat: 'strength', primary: ['lowerback', 'glutes'], secondary: ['hamstrings', 'shoulders'], reps: 12, met: 3.5, equip: ['none', 'mat'],
  steps: ['Lie face down with arms extended in front.', 'Lift arms, chest and legs off the floor together.', 'Hold for a breath at the top.', 'Lower with control.'],
  tips: ['Look at the floor to keep your neck neutral.'],
  mistakes: ['Cranking the neck up', 'Jerky lifts'],
  anim: { tempo: 2.4, props: [{ type: 'mat' }], frames: [
    { t: 92, n: 94, ra: [92, 92], la: [90, 90], rl: [-90, -90], ll: [-90, -90], rfo: 90, lfo: 90 },
    { t: 80, n: 78, ra: [118, 118], la: [116, 116], rl: [-104, -110], ll: [-102, -108], rfo: 90, lfo: 90 },
  ] },
});
def({
  id: 'shadow-box', name: 'Shadow Boxing', cat: 'cardio', type: 'time', time: 40, primary: ['shoulders'], secondary: ['abs', 'obliques', 'calves'], met: 7.8,
  steps: ['Stand in a staggered stance, hands up guarding your face.', 'Throw quick straight punches, alternating hands.', 'Stay light on your feet and keep the guard up.'],
  tips: ['Exhale sharply with each punch.', 'Rotate through the hips.'],
  mistakes: ['Dropping the guard', 'Locking the elbows hard'],
  anim: { tempo: 1, ax: 'pelvis', fists: true, frames: [
    P({ t: 6, ra: [92, 92], la: [40, 150], rl: [16, 6], ll: [-16, -6], rfo: 80 }),
    P({ t: 6, ra: [40, 150], la: [92, 92], rl: [16, 6], ll: [-16, -6], rfo: 80, lift: 3 }),
  ] },
});
def({
  id: 'arm-circles', name: 'Arm Circles', cat: 'mobility', type: 'time', time: 30, primary: ['shoulders'], met: 2.5,
  steps: ['Stand tall with arms straight out to your sides.', 'Make smooth circles with your arms.', 'Switch direction halfway.'],
  tips: ['Move slowly and use the full range.'],
  mistakes: ['Shrugging the shoulders'],
  // arms held out to the sides, tracing circles (forward, up, back, down)
  anim: { tempo: 1.6, frames: [
    P({ ra: [24, 24], la: [24, 24], rab: [90, 90], lab: [90, 90] }),
    P({ ra: [0, 0], la: [0, 0], rab: [112, 112], lab: [112, 112] }),
    P({ ra: [-24, -24], la: [-24, -24], rab: [90, 90], lab: [90, 90] }),
    P({ ra: [0, 0], la: [0, 0], rab: [68, 68], lab: [68, 68] }),
  ] },
});

/* ===================== CORE ===================== */
def({
  id: 'plank', name: 'Forearm Plank', cat: 'core', type: 'time', time: 45, primary: ['abs'], secondary: ['shoulders', 'glutes', 'lowerback'], met: 3.8, equip: ['none', 'mat'],
  steps: ['Place forearms on the floor, elbows under shoulders.', 'Extend legs back and lift your body.', 'Form a straight line from head to heels.', 'Hold while breathing steadily.'],
  tips: ['Squeeze glutes and pull belly button in.', 'Push the floor away with your forearms.'],
  mistakes: ['Hips sagging', 'Butt piking up', 'Holding your breath'],
  anim: { tempo: 3, lv: ['rElbow', 'rToe'], ax: 'rElbow', props: [{ type: 'mat' }], frames: [{ t: 82, n: 88, ra: [0, 90], la: [2, 92], rl: [-82, -82], ll: [-84, -84], rfo: 80, lfo: 80 }] },
});
def({
  id: 'high-plank', name: 'High Plank', cat: 'core', type: 'time', time: 40, primary: ['abs'], secondary: ['shoulders', 'chest'], met: 3.8, equip: ['none', 'mat'],
  steps: ['Hands under shoulders, arms straight.', 'Legs extended, weight on the balls of the feet.', 'Keep a long straight line from head to heels.'],
  tips: ['Spread your fingers wide.'],
  mistakes: ['Locking elbows hard', 'Sagging hips'],
  anim: { tempo: 3, lv: ['rHand', 'rToe'], ax: 'rHand', props: [{ type: 'mat' }], frames: [{ ...PLANK_HI }] },
});
def({
  id: 'mountain-climber', name: 'Mountain Climbers', cat: 'cardio', type: 'time', time: 30, primary: ['abs', 'hipflexors'], secondary: ['shoulders', 'quads'], met: 8,
  steps: ['Start in a high plank.', 'Drive one knee toward your chest.', 'Quickly switch legs, like running in place.', 'Keep hips low and shoulders over wrists.'],
  tips: ['Speed up only if form stays solid.'],
  mistakes: ['Bouncing hips up and down', 'Shoulders drifting behind the hands'],
  anim: { tempo: 0.8, lv: ['rHand', ['rToe', 'lToe']], ax: 'rHand', frames: [
    { ...PLANK_HI, rl: [72, -78], ll: [-74, -74], rfo: 100 },
    { ...PLANK_HI, rl: [-74, -74], ll: [72, -78], lfo: 100 },
  ] },
});
def({
  id: 'crunch', name: 'Crunch', cat: 'core', primary: ['abs'], reps: 15, met: 3.8, equip: ['none', 'mat'],
  steps: ['Lie on your back, knees bent, feet flat.', 'Reach your hands toward your knees.', 'Curl your shoulders off the floor using your abs.', 'Lower slowly.'],
  tips: ['Exhale as you crunch up.'],
  mistakes: ['Pulling on the neck', 'Using momentum'],
  anim: { tempo: 2, lv: ['pelvis', 'rHeel'], ax: 'rHeel', props: [{ type: 'mat' }], frames: [
    { ...SUP, ra: [92, 92], la: [90, 90] },
    { ...SUP, t: -58, n: -45, ra: [112, 104], la: [110, 102] },
  ] },
});
def({
  id: 'sit-up', name: 'Sit-up', cat: 'core', primary: ['abs', 'hipflexors'], reps: 12, met: 4.5, equip: ['none', 'mat'],
  steps: ['Lie on your back with knees bent and feet anchored.', 'Cross arms over your chest.', 'Sit all the way up.', 'Roll back down one vertebra at a time.'],
  tips: ['Keep the movement smooth—no yanking.'],
  mistakes: ['Jerking the head forward'],
  anim: { tempo: 2.6, lv: ['pelvis', 'rHeel'], ax: 'rHeel', props: [{ type: 'mat' }], frames: [
    { ...SUP, ra: [120, 255], la: [118, 253] },
    { ...SUP, t: -10, n: 0, ra: [40, 175], la: [38, 173] },
  ] },
});
def({
  id: 'bicycle', name: 'Bicycle Crunch', cat: 'core', primary: ['obliques', 'abs'], reps: 20, met: 5, equip: ['none', 'mat'],
  steps: ['Lie on your back, hands lightly behind your head.', 'Lift shoulders and legs off the floor.', 'Bring one elbow toward the opposite knee while extending the other leg.', 'Alternate sides in a pedalling motion.'],
  tips: ['Slow and controlled beats fast and sloppy.'],
  mistakes: ['Pulling on the neck', 'Only moving the elbows'],
  anim: { tempo: 1.6, lv: ['pelvis', 'pelvis'], elbowsOut: true, props: [{ type: 'mat' }], frames: [
    { t: -62, n: -50, ra: [-150, 40], la: [-150, 40], rl: [140, 50], ll: [100, 100], rfo: 80, lfo: 80 },
    { t: -62, n: -50, ra: [-150, 40], la: [-150, 40], rl: [100, 100], ll: [140, 50], rfo: 80, lfo: 80 },
  ] },
});
def({
  id: 'leg-raise', name: 'Lying Leg Raise', cat: 'core', primary: ['abs', 'hipflexors'], reps: 12, met: 4, equip: ['none', 'mat'],
  steps: ['Lie on your back, legs straight, hands under your hips.', 'Lift your legs to vertical keeping them straight.', 'Lower slowly until just above the floor.'],
  tips: ['Press your lower back into the floor.'],
  mistakes: ['Arching the back', 'Dropping the legs fast'],
  anim: { tempo: 2.6, ax: 'pelvis', props: [{ type: 'mat' }], frames: [
    { t: -90, n: -90, ra: [96, 96], la: [94, 94], rl: [96, 96], ll: [94, 94], rfo: 70, lfo: 70 },
    { t: -90, n: -90, ra: [96, 96], la: [94, 94], rl: [176, 176], ll: [174, 174], rfo: 70, lfo: 70 },
  ] },
});
def({
  id: 'flutter-kick', name: 'Flutter Kicks', cat: 'core', type: 'time', time: 30, primary: ['abs', 'hipflexors'], met: 4.5, equip: ['none', 'mat'],
  steps: ['Lie on your back, legs extended, hands under hips.', 'Lift your heels a few inches off the floor.', 'Kick the legs up and down in small, quick alternating motions.'],
  tips: ['Keep the lower back glued to the floor.'],
  mistakes: ['Arching the back'],
  anim: { tempo: 0.7, ax: 'pelvis', props: [{ type: 'mat' }], frames: [
    { t: -86, n: -70, ra: [96, 96], la: [94, 94], rl: [118, 118], ll: [100, 100], rfo: 70, lfo: 70 },
    { t: -86, n: -70, ra: [96, 96], la: [94, 94], rl: [100, 100], ll: [118, 118], rfo: 70, lfo: 70 },
  ] },
});
def({
  id: 'hollow-hold', name: 'Hollow Body Hold', cat: 'core', type: 'time', time: 30, primary: ['abs'], secondary: ['hipflexors'], met: 4, equip: ['none', 'mat'],
  steps: ['Lie on your back and reach your arms overhead.', 'Lift your shoulders and legs off the floor.', 'Press your lower back down and hold a banana shape.'],
  tips: ['Bend the knees to make it easier.'],
  mistakes: ['Lower back peeling off the floor'],
  anim: { tempo: 3, ax: 'pelvis', props: [{ type: 'mat' }], frames: [{ t: -76, n: -66, ra: [-116, -112], la: [-118, -114], rl: [106, 106], ll: [104, 104], rfo: 70, lfo: 70 }] },
});
def({
  id: 'dead-bug', name: 'Dead Bug', cat: 'core', primary: ['abs'], secondary: ['hipflexors'], reps: 12, met: 3.5, equip: ['none', 'mat'],
  steps: ['Lie on your back with arms straight up and knees bent at 90°.', 'Lower one arm overhead and the opposite leg toward the floor.', 'Return and switch sides.'],
  tips: ['Move slowly and exhale as you extend.'],
  mistakes: ['Lower back arching off the floor'],
  anim: { tempo: 3, ax: 'pelvis', props: [{ type: 'mat' }], frames: [
    { t: -90, n: -88, ra: [180, 180], la: [176, 176], rl: [178, 92], ll: [176, 90] },
    { t: -90, n: -88, ra: [180, 180], la: [260, 260], rl: [100, 100], ll: [176, 90], rfo: 70 },
    { t: -90, n: -88, ra: [180, 180], la: [176, 176], rl: [178, 92], ll: [176, 90] },
    { t: -90, n: -88, ra: [260, 260], la: [176, 176], rl: [178, 92], ll: [100, 100], lfo: 70 },
  ] },
});
def({
  id: 'russian-twist', name: 'Russian Twist', cat: 'core', primary: ['obliques'], secondary: ['abs'], reps: 20, met: 4.5, equip: ['none', 'mat'],
  steps: ['Sit with knees bent and lean back to ~45°.', 'Lift your feet if you can.', 'Rotate your torso to tap your hands beside each hip.'],
  tips: ['Rotate from the ribs, not just the arms.'],
  mistakes: ['Rounding the back', 'Just swinging the arms'],
  anim: { tempo: 1.6, lv: ['pelvis', 'pelvis'], ax: 'pelvis', props: [{ type: 'mat' }], frames: [
    // hands clasped in front; the whole upper body turns to tap beside one hip, then the other
    { t: -38, n: -26, ra: [62, 96], la: [62, 96], rasw: -22, lasw: -22, tw: 48, rl: [130, 20], ll: [128, 18] },
    { t: -38, n: -26, ra: [62, 96], la: [62, 96], rasw: -22, lasw: -22, tw: -48, rl: [130, 20], ll: [128, 18] },
  ] },
});
def({
  id: 'v-up', name: 'V-up', cat: 'core', primary: ['abs'], secondary: ['hipflexors'], reps: 10, met: 6, equip: ['none', 'mat'],
  steps: ['Lie flat with arms overhead.', 'Simultaneously lift legs and torso, reaching hands to toes.', 'Lower back down with control.'],
  tips: ['Bend the knees for a tuck-up variation.'],
  mistakes: ['Flopping back down'],
  anim: { tempo: 2, ax: 'pelvis', props: [{ type: 'mat' }], frames: [
    { t: -92, n: -92, ra: [-90, -90], la: [-92, -92], rl: [92, 92], ll: [90, 90], rfo: 70, lfo: 70 },
    { t: -42, n: -30, ra: [-220, -220], la: [-222, -222], rl: [148, 148], ll: [146, 146], rfo: 70, lfo: 70 },
  ] },
});
def({
  id: 'reverse-crunch', name: 'Reverse Crunch', cat: 'core', primary: ['abs'], reps: 12, met: 4, equip: ['none', 'mat'],
  steps: ['Lie on your back with knees bent, feet lifted.', 'Curl your hips off the floor, bringing knees toward chest.', 'Lower slowly.'],
  tips: ['Think of peeling your tailbone off the floor.'],
  mistakes: ['Swinging the legs'],
  anim: { tempo: 2.2, ax: 'shoulder', props: [{ type: 'mat' }], frames: [
    { t: -90, n: -90, ra: [96, 96], la: [94, 94], rl: [140, 30], ll: [138, 28] },
    { t: -112, n: -92, ra: [100, 100], la: [98, 98], rl: [200, 60], ll: [198, 58] },
  ] },
});
def({
  id: 'bird-dog', name: 'Bird Dog', cat: 'core', primary: ['abs', 'lowerback'], secondary: ['glutes', 'shoulders'], reps: 10, perSide: true, met: 3, equip: ['none', 'mat'],
  steps: ['Start on hands and knees.', 'Extend one arm forward and the opposite leg back.', 'Hold for a breath, keeping hips level.', 'Return and switch sides.'],
  tips: ['Imagine balancing a glass of water on your back.'],
  mistakes: ['Rotating the hips', 'Arching the lower back'],
  anim: { tempo: 3.2, lv: ['rHand', 'rKnee'], ax: 'rHand', props: [{ type: 'mat' }], frames: [
    { t: 74, n: 80, ra: [0, 0], la: [2, 2], rl: [0, -90], ll: [2, -88], rfo: 4, lfo: 4 },
    { t: 74, n: 78, ra: [0, 0], la: [98, 98], rl: [-104, -104], ll: [2, -88], rfo: 90, lfo: 4, lv: ['rHand', 'lKnee'] },
    { t: 74, n: 80, ra: [0, 0], la: [2, 2], rl: [0, -90], ll: [2, -88], rfo: 4, lfo: 4 },
    { t: 74, n: 78, ra: [98, 98], la: [0, 0], rl: [0, -90], ll: [-104, -104], rfo: 4, lfo: 90, lv: ['lHand', 'rKnee'] },
  ] },
});

/* ===================== CARDIO ===================== */
def({
  id: 'jumping-jack', name: 'Jumping Jacks', cat: 'cardio', type: 'time', time: 40, primary: ['calves', 'shoulders'], secondary: ['quads', 'glutes'], met: 8,
  steps: ['Stand with feet together and arms by your sides.', 'Jump your feet out wide while swinging arms overhead.', 'Jump back to the start.', 'Keep a steady rhythm.'],
  tips: ['Stay on the balls of your feet.'],
  mistakes: ['Landing heavily on the heels'],
  // a frontal-plane move: arms sweep out to the sides and overhead, feet jump out wide and back
  anim: { tempo: 0.9, ax: 'pelvis', d: [1, 0.25, 1, 0.25], frames: [
    P({ ra: [2, 2], la: [2, 2], rab: [10, 12], lab: [10, 12], rl: [2, 0], ll: [2, 0], rfo: 70, lfo: 70 }),
    P({ ra: [4, 4], la: [4, 4], rab: [92, 96], lab: [92, 96], rl: [4, -2], ll: [4, -2], rlab: 9, llab: 9, lift: 12 }),
    P({ ra: [4, 4], la: [4, 4], rab: [168, 174], lab: [168, 174], rl: [6, -4], ll: [6, -4], rlab: 17, llab: 17, rto: 14, lto: 14, rfo: 80, lfo: 80 }),
    P({ ra: [4, 4], la: [4, 4], rab: [92, 96], lab: [92, 96], rl: [4, -2], ll: [4, -2], rlab: 9, llab: 9, lift: 12 }),
  ] },
});
def({
  id: 'high-knees', name: 'High Knees', cat: 'cardio', type: 'time', time: 30, primary: ['hipflexors', 'quads'], secondary: ['calves', 'abs'], met: 8,
  steps: ['Stand tall with arms bent.', 'Drive one knee up to hip height.', 'Quickly switch legs, pumping your arms.', 'Stay on the balls of your feet.'],
  tips: ['Lean back very slightly and keep your chest up.'],
  mistakes: ['Knees only reaching halfway'],
  anim: { tempo: 0.7, ax: 'pelvis', frames: [
    P({ t: -2, ra: [-36, 50], la: [40, 120], rl: [92, 0], ll: [-2, 0], rfo: 70, lfo: 60, lift: 4 }),
    P({ t: -2, ra: [40, 120], la: [-36, 50], rl: [-2, 0], ll: [92, 0], rfo: 60, lfo: 70, lift: 4 }),
  ] },
});
def({
  id: 'butt-kick', name: 'Butt Kicks', cat: 'cardio', type: 'time', time: 30, primary: ['hamstrings'], secondary: ['calves', 'quads'], met: 8,
  steps: ['Jog in place.', 'Kick your heels up toward your glutes.', 'Pump your arms and keep a quick pace.'],
  tips: ['Keep your knees pointing down.'],
  mistakes: ['Leaning forward'],
  anim: { tempo: 0.7, ax: 'pelvis', frames: [
    P({ t: 4, ra: [-36, 50], la: [40, 120], rl: [-6, -160], ll: [0, 0], rfo: 60, lfo: 60, lift: 4 }),
    P({ t: 4, ra: [40, 120], la: [-36, 50], rl: [0, 0], ll: [-6, -160], rfo: 60, lfo: 60, lift: 4 }),
  ] },
});
def({
  id: 'march', name: 'Marching in Place', cat: 'cardio', type: 'time', time: 45, primary: ['hipflexors'], secondary: ['calves', 'quads'], met: 3.5,
  steps: ['Stand tall.', 'Lift one knee up to hip height while swinging the opposite arm.', 'Alternate legs at a steady pace.'],
  tips: ['A low-impact way to raise your heart rate.'],
  mistakes: ['Slouching'],
  anim: { tempo: 1.2, ax: 'pelvis', frames: [
    P({ ra: [-26, -10], la: [36, 70], rl: [80, 0], ll: [0, 0], rfo: 80 }),
    P({ ra: [36, 70], la: [-26, -10], rl: [0, 0], ll: [80, 0], lfo: 80 }),
  ] },
});
def({
  id: 'burpee', name: 'Burpee', cat: 'cardio', primary: ['quads', 'chest'], secondary: ['shoulders', 'abs', 'glutes'], reps: 10, met: 10,
  steps: ['From standing, squat and place your hands on the floor.', 'Jump your feet back into a plank.', 'Jump your feet back in toward your hands.', 'Explode up with a jump, reaching overhead.'],
  tips: ['Step back instead of jumping to reduce impact.'],
  mistakes: ['Sagging hips in the plank', 'Landing stiff-legged'],
  anim: { tempo: 2.4, d: [0.8, 1, 0.8, 0.9, 0.6], frames: [
    P({ ra: [6, 6], la: [-2, -2], ax: 'rAnkle' }),
    P({ t: 58, n: 52, ra: [10, 10], la: [8, 8], rl: [98, -30], ll: [96, -32], lv: ['rHand', 'rToe'], ax: 'rHand' }),
    { ...PLANK_HI, ra: [8, 8], la: [10, 10], lv: ['rHand', 'rToe'], ax: 'rHand' },
    P({ t: 58, n: 52, ra: [10, 10], la: [8, 8], rl: [98, -30], ll: [96, -32], lv: ['rHand', 'rToe'], ax: 'rHand' }),
    P({ t: 2, ra: [172, 176], la: [168, 172], rl: [0, -2], ll: [-2, -4], rfo: 45, lfo: 45, lift: 24, ax: 'rAnkle' }),
  ] },
});
def({
  id: 'jump-rope', name: 'Jump Rope', cat: 'cardio', type: 'time', time: 60, equip: ['rope'], primary: ['calves'], secondary: ['shoulders', 'forearms', 'quads'], met: 11,
  steps: ['Hold the handles at hip height, elbows close.', 'Turn the rope with your wrists.', 'Hop just high enough to clear the rope.', 'Land softly on the balls of your feet.'],
  tips: ['Small hops, quick wrists.'],
  mistakes: ['Big arm circles', 'Jumping too high'],
  anim: { tempo: 0.6, ax: 'pelvis', rope: true, frames: [
    P({ ra: [20, 60], la: [16, 56], rl: [2, -2], ll: [0, -4], rfo: 60, lfo: 60, lift: 10 }),
    P({ ra: [22, 70], la: [18, 66], rl: [6, -6], ll: [4, -8] }),
  ] },
});
def({
  id: 'inchworm', name: 'Inchworm', cat: 'mobility', primary: ['hamstrings', 'shoulders'], secondary: ['abs', 'chest'], reps: 6, met: 4,
  steps: ['Stand tall, then fold forward and place hands on the floor.', 'Walk your hands out into a high plank.', 'Walk your hands back toward your feet.', 'Roll up to standing.'],
  tips: ['Keep legs as straight as comfortable.'],
  mistakes: ['Sagging hips in the plank'],
  anim: { tempo: 4.4, ax: 'rToe', frames: [
    P({}),
    P({ t: 118, n: 120, ra: [6, 6], la: [8, 8], rl: [-4, -4], ll: [-6, -6], lv: ['rHand', 'rToe'] }),
    { ...PLANK_HI, lv: ['rHand', 'rToe'] },
    P({ t: 118, n: 120, ra: [6, 6], la: [8, 8], rl: [-4, -4], ll: [-6, -6], lv: ['rHand', 'rToe'] }),
  ] },
});

/* ===================== MOBILITY ===================== */
def({
  id: 'down-dog', name: 'Downward Dog', cat: 'mobility', type: 'time', time: 40, primary: ['hamstrings', 'calves', 'shoulders'], met: 2.5, equip: ['none', 'mat'],
  steps: ['From hands and knees, tuck your toes.', 'Lift your hips up and back into an inverted V.', 'Press your chest toward your thighs, heels toward the floor.', 'Breathe deeply.'],
  tips: ['Bend the knees if hamstrings are tight.'],
  mistakes: ['Rounding the back to straighten the legs'],
  anim: { tempo: 4, lv: ['rHand', 'rHeel'], ax: 'rHand', props: [{ type: 'mat' }], frames: [{ t: 138, n: 138, ra: [42, 42], la: [44, 44], rl: [-40, -40], ll: [-42, -42], rfo: 92, lfo: 92 }] },
});
def({
  id: 'cobra', name: 'Cobra Stretch', cat: 'mobility', type: 'time', time: 30, primary: ['abs', 'lowerback'], secondary: ['chest'], met: 2.3, equip: ['none', 'mat'],
  steps: ['Lie face down with hands under your shoulders.', 'Press up gently, lifting your chest.', 'Keep hips on the floor and shoulders relaxed.', 'Breathe into the stretch.'],
  tips: ['Only go as high as feels comfortable.'],
  mistakes: ['Shrugging shoulders to ears'],
  // hands and hips on the floor (levelled), thighs sloping down so the knees rest too
  anim: { tempo: 4, ax: 'rHand', lv: ['rHand', 'pelvis'], props: [{ type: 'mat' }], frames: [
    { t: 90, n: 92, ra: [-100, 55], la: [-102, 53], rl: [-82, -90], ll: [-82, -90], rfo: 4, lfo: 4 },
    { t: 34, n: 12, ra: [-10, 40], la: [-8, 42], rl: [-82, -90], ll: [-82, -90], rfo: 4, lfo: 4 },
  ] },
});
def({
  id: 'childs-pose', name: "Child's Pose", cat: 'mobility', type: 'time', time: 40, primary: ['lowerback', 'lats'], secondary: ['glutes'], met: 2, equip: ['none', 'mat'],
  steps: ['Kneel and sit back on your heels.', 'Fold forward and walk your hands out in front.', 'Rest your forehead toward the floor.', 'Breathe slowly and relax.'],
  tips: ['Widen your knees for more space.'],
  mistakes: ['Holding tension in the shoulders'],
  anim: { tempo: 4, lv: ['rKnee', 'rHand'], ax: 'rKnee', props: [{ type: 'mat' }], frames: [{ t: 104, n: 88, ra: [80, 82], la: [82, 84], rl: [62, -90], ll: [60, -92], rfo: 4, lfo: 4 }] },
});
def({
  id: 'cat-cow', name: 'Cat–Cow', cat: 'mobility', type: 'time', time: 40, primary: ['lowerback', 'abs'], met: 2.3, equip: ['none', 'mat'],
  steps: ['Start on hands and knees.', 'Inhale: drop the belly, lift chest and tailbone (cow).', 'Exhale: round the spine, tuck chin and tailbone (cat).', 'Flow slowly with your breath.'],
  tips: ['Move one vertebra at a time.'],
  mistakes: ['Rushing through the movement'],
  anim: { tempo: 4.4, lv: ['rHand', 'rKnee'], ax: 'rHand', props: [{ type: 'mat' }], frames: [
    { t: 70, n: 48, ra: [0, 0], la: [2, 2], rl: [2, -90], ll: [4, -88], rfo: 4, lfo: 4 },
    { t: 78, n: 135, ra: [0, 0], la: [2, 2], rl: [-4, -90], ll: [-2, -88], rfo: 4, lfo: 4 },
  ] },
});
def({
  id: 'hamstring-stretch', name: 'Standing Hamstring Stretch', cat: 'mobility', type: 'time', time: 30, primary: ['hamstrings'], secondary: ['lowerback', 'calves'], met: 2.3,
  steps: ['Stand with feet hip-width.', 'Hinge at the hips and reach toward your toes.', 'Let your head hang heavy.', 'Breathe and relax deeper each exhale.'],
  tips: ['Soft knees are fine.'],
  mistakes: ['Bouncing'],
  anim: { tempo: 4, frames: [P({ t: 108, n: 125, ra: [6, 6], la: [8, 8], rl: [-8, -8], ll: [-10, -10] })] },
});
def({
  id: 'hip-flexor-stretch', name: 'Kneeling Hip Flexor Stretch', cat: 'mobility', type: 'time', time: 30, perSide: true, primary: ['hipflexors'], secondary: ['quads'], met: 2.3, equip: ['none', 'mat'],
  steps: ['Kneel on one knee with the other foot forward.', 'Tuck your pelvis and shift your hips forward.', 'Reach the arm on the kneeling side overhead.', 'Hold, then switch sides.'],
  tips: ['Squeeze the glute of the kneeling leg.'],
  mistakes: ['Arching the lower back instead of moving the hips'],
  anim: { tempo: 4, ax: 'rAnkle', props: [{ type: 'mat' }], frames: [P({ t: -4, ra: [10, 10], la: [150, 158], rl: [70, -10], ll: [-30, -90], lfo: 4 })] },
});
def({
  id: 'toe-touch', name: 'Toe Touches', cat: 'mobility', type: 'time', time: 30, primary: ['hamstrings'], secondary: ['lowerback', 'shoulders'], met: 3,
  steps: ['Stand tall, arms overhead.', 'Hinge and reach down toward your toes.', 'Rise back up reaching tall.', 'Repeat in a smooth rhythm.'],
  tips: ['Exhale on the way down.'],
  mistakes: ['Locking the knees hard'],
  anim: { tempo: 2.6, frames: [P({ ra: [164, 168], la: [158, 162] }), P({ t: 116, n: 130, ra: [0, 0], la: [2, 2], rl: [-8, -8], ll: [-10, -10] })] },
});
def({
  id: 'squat-reach', name: 'Squat to Overhead Reach', cat: 'mobility', primary: ['quads', 'shoulders'], secondary: ['glutes'], reps: 10, met: 4,
  steps: ['Sit into a deep squat with hands at your chest.', 'Stand up and reach both arms overhead.', 'Rise onto your toes at the top.', 'Return to the squat.'],
  tips: ['Breathe in as you reach up.'],
  mistakes: ['Rounding the back in the squat'],
  anim: { tempo: 2.8, frames: [P({ t: 34, ra: [40, 160], la: [36, 156], rl: [92, -30], ll: [90, -32] }), P({ ra: [164, 168], la: [158, 162], rfo: 45, lfo: 45 })] },
});
def({
  id: 'knee-hug', name: 'Lying Knee Hug', cat: 'mobility', type: 'time', time: 30, primary: ['lowerback', 'glutes'], met: 2, equip: ['none', 'mat'],
  steps: ['Lie on your back.', 'Hug both knees to your chest.', 'Gently rock side to side if it feels good.'],
  tips: ['Relax your shoulders into the floor.'],
  mistakes: ['Lifting the head and straining the neck'],
  anim: { tempo: 4, ax: 'pelvis', props: [{ type: 'mat' }], frames: [{ t: -92, n: -90, ra: [73, 153], la: [71, 151], rl: [-168, 72], ll: [-170, 70] }] },
});

/* ===================== STRETCHES (cool-downs pick these for what you worked) ===================== */
const stretch = (o) => def({ cat: 'mobility', type: 'time', time: 30, met: 2.3, perSide: true, ...o });
stretch({
  id: 'chest-stretch', name: 'Chest Opener', primary: ['chest'], secondary: ['shoulders', 'biceps'], perSide: false,
  steps: ['Stand tall and clasp your hands behind your back.', 'Straighten your arms and lift them gently away from you.', 'Open your chest and breathe slowly.'],
  tips: ['Keep your ribs down; lift through the chest, not the lower back.'],
  mistakes: ['Shrugging up to the ears'],
  anim: { tempo: 4, fists: true, frames: [P({ n: -8, ra: [-48, -40], la: [-50, -42], rab: [10, 4], lab: [10, 4] })] },
});
stretch({
  id: 'triceps-stretch', name: 'Overhead Triceps Stretch', primary: ['triceps'], secondary: ['lats', 'shoulders'],
  steps: ['Reach one arm up, then bend the elbow so your hand drops behind your head.', 'Use the other hand to ease the elbow back.', 'Hold, then switch arms.'],
  tips: ['Stand tall; don’t lean to the side.'],
  mistakes: ['Pulling hard on the elbow'],
  anim: { tempo: 4, frames: [P({ ra: [162, 300], la: [150, 236], rab: [12, 8], lab: [30, 40] })] },
});
stretch({
  id: 'shoulder-stretch', name: 'Cross-Body Shoulder Stretch', primary: ['shoulders'], secondary: ['traps'],
  steps: ['Bring one straight arm across your chest.', 'Hook the other forearm under it and draw it in.', 'Hold, then switch arms.'],
  tips: ['Keep the stretching shoulder down, away from your ear.'],
  mistakes: ['Twisting the whole body'],
  anim: { tempo: 4, frames: [P({ ra: [88, 90], la: [70, 150], rasw: -40, lasw: -10 })] },
});
stretch({
  id: 'quad-stretch', name: 'Standing Quad Stretch', primary: ['quads'], secondary: ['hipflexors'],
  steps: ['Stand on one leg, holding a wall or rail if you need to.', 'Bend the other knee and hold that foot behind you.', 'Knees together, hips pushed gently forward. Switch legs.'],
  tips: ['Squeeze the glute of the bent leg for a deeper stretch.'],
  mistakes: ['Arching the lower back', 'Knee drifting out to the side'],
  anim: { tempo: 4, ax: 'lAnkle', frames: [P({ ra: [-34, -24], la: [60, 70], rl: [-6, -168], ll: [0, 0], rfo: 90 })] },
});
stretch({
  id: 'calf-stretch', name: 'Wall Calf Stretch', primary: ['calves'], secondary: ['hamstrings'],
  steps: ['Hands on a wall, step one foot back.', 'Keep the back leg straight and press its heel into the floor.', 'Lean in until you feel the calf. Switch legs.'],
  tips: ['Point both feet straight ahead.'],
  mistakes: ['Lifting the back heel'],
  anim: { tempo: 4, ax: 'rHand', props: [{ type: 'wall', x: 7, side: 'right' }], frames: [P({ t: 22, n: 18, ra: [86, 96], la: [84, 94], rl: [24, -20], ll: [-26, -26], lfo: 116 })] },
});
stretch({
  id: 'adductor-stretch', name: 'Side Lunge Stretch', primary: ['adductors'], secondary: ['hamstrings', 'glutes'],
  steps: ['Stand with your feet very wide, toes forward.', 'Bend one knee and sit your hips toward it, the other leg straight.', 'Hold, then shift to the other side.'],
  tips: ['Keep your chest up and both heels down.'],
  mistakes: ['Rounding the back'],
  anim: { tempo: 4, frames: [P({ t: 20, ra: [40, 60], la: [38, 58], rl: [50, -10], ll: [6, 6], rlab: 30, llab: 34 })] },
});
stretch({
  id: 'wrist-stretch', name: 'Forearm & Wrist Stretch', primary: ['forearms'], secondary: ['biceps'],
  steps: ['Hold one arm straight out, palm up.', 'Use the other hand to ease the fingers down and back.', 'Hold, then turn the palm down and stretch the other way. Switch arms.'],
  tips: ['Gentle pressure is plenty.'],
  mistakes: ['Bending the elbow'],
  anim: { tempo: 4, frames: [P({ ra: [90, 92], la: [66, 118] })] },
});

/* ===================== GYM: MACHINES ===================== */
// seated machines: hips on a pad at knee height (abs anchor: y is the pelvis height above the floor)
const SIT = { t: 0, n: 0, y: -58, ra: [10, 10], la: [8, 8], rl: [90, 0], ll: [88, 2] };
const S = (o) => ({ ...SIT, ...o });
const SEAT = { type: 'seat', x0: -24, x1: 34, top: -43 };
const SEAT_BACK = { ...SEAT, back: [-22, -46, -30, -126] };
def({
  id: 'leg-press', name: '45° Leg Press', cat: 'strength', equip: ['legpress'], primary: ['quads', 'glutes'], secondary: ['hamstrings', 'calves'], reps: 12, met: 5, weighted: true,
  steps: ['Sit back into the pad with your feet hip-width on the platform.', 'Release the safeties and lower the platform until your knees reach about 90°.', 'Press through your whole foot until your legs are almost straight.', 'Lower under control and repeat.'],
  tips: ['Keep your lower back pressed into the pad.', 'Don’t lock the knees at the top.'],
  mistakes: ['Lowering so deep the hips curl off the pad', 'Pushing through the toes'],
  anim: { tempo: 2.6, anchor: 'abs', props: [{ type: 'seat', x0: -30, x1: 16, top: -24, back: [-26, -30, -96, -100] }, { type: 'plate', ang: 40, dx: 4, dy: 2 }, { type: 'stack', x: -70, h: 150 }], frames: [
    { t: -52, n: -40, y: -38, ra: [40, 40], la: [38, 38], rl: [168, 82], ll: [166, 80], rfo: 130, lfo: 130 },
    { t: -52, n: -40, y: -38, ra: [40, 40], la: [38, 38], rl: [130, 126], ll: [128, 124], rfo: 92, lfo: 92 },
  ] },
});
def({
  id: 'leg-extension', name: 'Leg Extension', cat: 'strength', equip: ['legmachines'], primary: ['quads'], reps: 12, met: 4, weighted: true,
  steps: ['Sit with your back against the pad and knees at the edge of the seat.', 'Hook the roller pad just above your ankles.', 'Straighten your legs to lift the pad.', 'Pause at the top, then lower slowly.'],
  tips: ['Line your knees up with the machine’s pivot.', 'Hold the handles to keep your hips down.'],
  mistakes: ['Swinging the weight up', 'Letting the stack crash down'],
  anim: { tempo: 2.2, anchor: 'abs', props: [SEAT_BACK, { type: 'pad', follow: 'ankles', dx: 7, dy: 4 }, { type: 'stack', x: -60, h: 150 }], frames: [
    S({ ra: [12, 30], la: [10, 28] }),
    S({ t: -4, n: -4, ra: [12, 30], la: [10, 28], rl: [92, 86], ll: [90, 84] }),
  ] },
});
def({
  id: 'leg-curl', name: 'Prone Leg Curl', cat: 'strength', equip: ['legmachines'], primary: ['hamstrings'], secondary: ['calves'], reps: 12, met: 4, weighted: true,
  steps: ['Lie face down with your knees just off the end of the pad.', 'Hook your heels under the roller.', 'Curl your heels toward your glutes.', 'Lower slowly to straight legs.'],
  tips: ['Keep your hips pressed into the pad.'],
  mistakes: ['Hips lifting as you curl', 'Rushing the lowering'],
  anim: { tempo: 2.2, anchor: 'abs', props: [{ type: 'bench', x0: -40, x1: 76, top: -48 }, { type: 'pad', follow: 'ankles', dx: 0, dy: 8 }], frames: [
    { t: 90, n: 84, y: -62, ra: [28, 30], la: [26, 28], rl: [-90, -90], ll: [-92, -92], rfo: 90, lfo: 90 },
    { t: 90, n: 84, y: -62, ra: [28, 30], la: [26, 28], rl: [-92, -176], ll: [-94, -178], rfo: 90, lfo: 90 },
  ] },
});
def({
  id: 'seated-calf', name: 'Seated Calf Raise', cat: 'strength', equip: ['calfmachine'], primary: ['calves'], reps: 15, met: 3.5, weighted: true,
  steps: ['Sit with the balls of your feet on the platform and the pad on your thighs.', 'Lower your heels for a deep stretch.', 'Push up onto your toes as high as you can.', 'Pause, then lower slowly.'],
  tips: ['Full range beats heavy weight here.'],
  mistakes: ['Bouncing at the bottom'],
  anim: { tempo: 2, anchor: 'abs', props: [SEAT, { type: 'pad', follow: 'rKnee', dx: -8, dy: 13 }, { type: 'box', x0: 34, x1: 60, top: -6 }], frames: [
    S({ y: -60, ra: [60, 60], la: [58, 58], rl: [92, 2], ll: [90, 4], rfo: 100, lfo: 100 }),
    S({ y: -60, ra: [60, 60], la: [58, 58], rl: [96, 4], ll: [94, 6], rfo: 50, lfo: 50 }),
  ] },
});
def({
  id: 'hip-abduction', name: 'Hip Abduction Machine', cat: 'strength', equip: ['hipmachines'], primary: ['glutes'], reps: 15, met: 3.5, weighted: true,
  steps: ['Sit tall with the pads on the outside of your knees.', 'Push your knees apart as far as is comfortable.', 'Pause, then let them come back together slowly.'],
  tips: ['Lean slightly forward to bias the glutes.'],
  mistakes: ['Letting the weight snap your legs back'],
  anim: { tempo: 2, anchor: 'abs', props: [SEAT_BACK, { type: 'stack', x: -60, h: 150 }], frames: [
    S({ ra: [12, 40], la: [10, 38] }),
    S({ ra: [12, 40], la: [10, 38], rlsw: 36, llsw: 36 }),
  ] },
});
def({
  id: 'hip-adduction', name: 'Hip Adduction Machine', cat: 'strength', equip: ['hipmachines'], primary: ['adductors'], reps: 15, met: 3.5, weighted: true,
  steps: ['Sit tall with the pads on the inside of your knees, legs apart.', 'Squeeze your knees together.', 'Pause, then open back out slowly.'],
  tips: ['Move slowly, especially as the legs open.'],
  mistakes: ['Starting wider than is comfortable'],
  anim: { tempo: 2, anchor: 'abs', props: [SEAT_BACK, { type: 'stack', x: -60, h: 150 }], frames: [
    S({ ra: [12, 40], la: [10, 38], rlsw: 38, llsw: 38 }),
    S({ ra: [12, 40], la: [10, 38] }),
  ] },
});
def({
  id: 'glute-kickback', name: 'Glute Kickback Machine', cat: 'strength', equip: ['hipmachines'], primary: ['glutes'], secondary: ['hamstrings'], reps: 12, perSide: true, met: 4, weighted: true,
  steps: ['Rest your chest on the pad and hold the handles.', 'Place one foot on the kick plate.', 'Drive the foot back and up until your hip is straight.', 'Return slowly, then switch sides.'],
  tips: ['Squeeze the glute at the top; don’t arch the lower back.'],
  mistakes: ['Swinging the leg', 'Over-arching to get extra height'],
  anim: { tempo: 2.2, ax: 'lAnkle', props: [{ type: 'pad', x: 64, y: -96, r: 8, w: 40 }, { type: 'stack', x: 84, h: 150 }], frames: [
    P({ t: 52, n: 40, ra: [66, 70], la: [64, 68], rl: [60, -30], ll: [8, -2], rfo: 100 }),
    P({ t: 52, n: 40, ra: [66, 70], la: [64, 68], rl: [-40, -60], ll: [8, -2], rfo: 110 }),
  ] },
});
def({
  id: 'chest-press', name: 'Chest Press Machine', cat: 'strength', equip: ['pressmachines'], primary: ['chest'], secondary: ['triceps', 'shoulders'], reps: 12, met: 4.5, weighted: true,
  steps: ['Set the seat so the handles line up with mid-chest.', 'Sit back with your shoulder blades against the pad.', 'Press the handles forward until your arms are straight.', 'Bring them back slowly until you feel a stretch.'],
  tips: ['Keep your wrists straight and elbows just below shoulder height.'],
  mistakes: ['Shoulders rolling forward off the pad', 'Locking the elbows hard'],
  anim: { tempo: 2.2, anchor: 'abs', fists: true, props: [SEAT_BACK, { type: 'stack', x: -62, h: 170 }], frames: [
    S({ ra: [-26, 88], la: [-28, 86], rab: [58, 20], lab: [58, 20] }),
    S({ ra: [84, 88], la: [82, 86], rab: [10, 4], lab: [10, 4] }),
  ] },
});
def({
  id: 'shoulder-press-machine', name: 'Shoulder Press Machine', cat: 'strength', equip: ['pressmachines'], primary: ['shoulders'], secondary: ['triceps'], reps: 12, met: 4.5, weighted: true,
  steps: ['Sit with your back flat against the pad, handles at shoulder height.', 'Press the handles overhead until your arms are almost straight.', 'Lower back to shoulder height with control.'],
  tips: ['Keep your ribs down and your back on the pad.'],
  mistakes: ['Arching away from the pad'],
  anim: { tempo: 2.2, anchor: 'abs', fists: true, props: [SEAT_BACK, { type: 'stack', x: -62, h: 190 }], frames: [
    S({ ra: [8, 8], la: [8, 8], rab: [84, 178], lab: [84, 178] }),
    S({ ra: [6, 6], la: [6, 6], rab: [164, 170], lab: [164, 170] }),
  ] },
});
def({
  id: 'pec-fly', name: 'Pec Fly Machine', cat: 'strength', equip: ['flymachine'], primary: ['chest'], secondary: ['shoulders'], reps: 12, met: 4, weighted: true,
  steps: ['Sit tall with your back on the pad and grip the handles out to the sides.', 'Keep a soft bend in your elbows.', 'Sweep the handles together in front of your chest.', 'Open back out slowly until you feel a stretch.'],
  tips: ['Think about hugging a big tree.'],
  mistakes: ['Bending and straightening the elbows (that turns it into a press)'],
  anim: { tempo: 2.4, anchor: 'abs', fists: true, props: [SEAT_BACK, { type: 'stack', x: -62, h: 170 }], frames: [
    S({ ra: [88, 100], la: [86, 98], rasw: 80, lasw: 80 }),
    S({ ra: [88, 96], la: [86, 94], rasw: 6, lasw: 6 }),
  ] },
});
def({
  id: 'rear-delt-fly', name: 'Rear Delt Fly Machine', cat: 'strength', equip: ['flymachine'], primary: ['shoulders'], secondary: ['traps'], reps: 15, met: 4, weighted: true,
  steps: ['Sit facing the pad with your chest against it.', 'Grip the handles in front of you, arms nearly straight.', 'Sweep your arms back and out to the sides.', 'Return slowly to the front.'],
  tips: ['Lead with the backs of your hands, shoulders down.'],
  mistakes: ['Shrugging up to the ears'],
  anim: { tempo: 2.2, anchor: 'abs', fists: true, props: [{ ...SEAT, back: [38, -50, 30, -126] }, { type: 'stack', x: 92, h: 170 }], frames: [
    S({ ra: [88, 92], la: [86, 90], rasw: 4, lasw: 4 }),
    S({ ra: [88, 96], la: [86, 94], rasw: 92, lasw: 92 }),
  ] },
});
def({
  id: 'lat-pulldown', name: 'Lat Pulldown', cat: 'strength', equip: ['latpull'], primary: ['lats'], secondary: ['biceps', 'traps'], reps: 12, met: 4.5, weighted: true,
  steps: ['Sit with your thighs locked under the pads and take a wide grip on the bar.', 'Lean back slightly and lift your chest.', 'Pull the bar down to your upper chest, elbows driving down.', 'Let it rise slowly to full stretch.'],
  tips: ['Think about putting your elbows in your back pockets.'],
  mistakes: ['Pulling the bar behind your neck', 'Swinging back to move the weight'],
  anim: { tempo: 2.4, anchor: 'abs', fists: true, props: [SEAT, { type: 'pad', x: 34, y: -82, r: 7, w: 40 }, { type: 'cable', x: 6, y: -250, handle: 'bar' }, { type: 'stack', x: -40, h: 240 }], frames: [
    S({ t: -8, n: -10, ra: [172, 176], la: [170, 174], rab: [36, 36], lab: [36, 36] }),
    S({ t: -16, n: -12, ra: [8, 158], la: [6, 156], rab: [60, 30], lab: [60, 30] }),
  ] },
});
def({
  id: 'seated-row', name: 'Seated Cable Row', cat: 'strength', equip: ['latpull'], primary: ['lats', 'traps'], secondary: ['biceps', 'lowerback'], reps: 12, met: 4.5, weighted: true,
  steps: ['Sit with your feet on the platform and knees soft.', 'Hold the handle with straight arms and a tall chest.', 'Row the handle to your belly, squeezing your shoulder blades.', 'Reach forward slowly without rounding your back.'],
  tips: ['Keep your torso still; let the arms and back do the work.'],
  mistakes: ['Rocking back and forth', 'Shrugging'],
  anim: { tempo: 2.4, anchor: 'abs', fists: true, props: [{ type: 'seat', x0: -36, x1: 20, top: -26 }, { type: 'box', x0: 100, x1: 114, top: -30 }, { type: 'cable', x: 120, y: -40, handle: 'bar', noColumn: true }, { type: 'stack', x: 132, h: 160 }], frames: [
    { t: 14, n: 10, y: -40, ra: [88, 90], la: [86, 88], rl: [104, 64], ll: [102, 62] },
    { t: -4, n: -4, y: -40, ra: [-38, 88], la: [-40, 86], rl: [104, 64], ll: [102, 62] },
  ] },
});
def({
  id: 'assisted-chin', name: 'Assisted Chin-up', cat: 'strength', equip: ['assist'], primary: ['lats', 'biceps'], secondary: ['forearms'], reps: 8, met: 5,
  steps: ['Kneel on the assist pad and grip the handles, palms facing you.', 'Pull your elbows down until your chin clears your hands.', 'Lower slowly to straight arms.'],
  tips: ['Use less assistance as you get stronger.'],
  mistakes: ['Bouncing off the pad'],
  anim: { tempo: 2.6, anchor: 'hands', ground: 238, props: [{ type: 'bar', y: 0 }, { type: 'pad', follow: 'rKnee', dx: -4, dy: -12, w: 40, r: 8 }, { type: 'stack', x: -50, h: 238 }], frames: [
    { t: -2, n: 0, ra: [156, 160], la: [154, 158], rl: [20, -80], ll: [18, -82] },
    { t: -10, n: -4, ra: [55, 161], la: [52, 158], rl: [26, -76], ll: [24, -78] },
  ] },
});
def({
  id: 'smith-squat', name: 'Smith Machine Squat', cat: 'strength', equip: ['smith'], primary: ['quads', 'glutes'], secondary: ['hamstrings'], reps: 10, met: 5.5, weighted: true,
  steps: ['Set the bar across your upper back and step your feet slightly forward.', 'Unhook the bar by turning it.', 'Squat down until your thighs are about parallel.', 'Drive up through your whole foot.'],
  tips: ['Feet a little in front of the bar lets you sit back.'],
  mistakes: ['Knees caving in', 'Heels lifting'],
  anim: { tempo: 3, hold: 'barbellBack', elbowsOut: true, props: [{ type: 'smith' }], frames: [P({ t: 4, ra: [-40, 165], la: [-44, 160] }), P({ t: 28, ra: [-20, 175], la: [-24, 170], rl: [86, -20], ll: [84, -22] })] },
});
def({
  id: 'back-extension', name: 'Back Extension', cat: 'strength', equip: ['ghd'], primary: ['lowerback', 'glutes'], secondary: ['hamstrings'], reps: 12, met: 3.5,
  steps: ['Set your hips on the pad and lock your heels under the rollers.', 'Cross your arms over your chest.', 'Hinge down until your torso points at the floor.', 'Lift back up until your body is in a straight line.'],
  tips: ['Squeeze your glutes to lift; don’t over-arch at the top.'],
  mistakes: ['Hyperextending the lower back', 'Jerking up fast'],
  anim: { tempo: 2.4, anchor: 'abs', props: [{ type: 'ghd', x: 8, y: -80, foot: [-74, -22] }], frames: [
    { t: 94, n: 92, y: -94, x: 0, ra: [-6, 66], la: [-8, 64], rl: [-62, -64], ll: [-64, -66], rfo: 120, lfo: 120 },
    { t: 134, n: 136, y: -94, x: 0, ra: [34, 106], la: [32, 104], rl: [-62, -64], ll: [-64, -66], rfo: 120, lfo: 120 },
  ] },
});
/* ===================== GYM: CARDIO MACHINES ===================== */
const STRIDE = (a, b) => [
  P({ t: 6, ra: [-24, -10], la: [30, 60], rl: [a, 0], ll: [-b, -b - 14], lfo: 70 }),
  P({ t: 6, ra: [4, 20], la: [4, 20], rl: [8, -20], ll: [8, -40], lfo: 80 }),
  P({ t: 6, ra: [30, 60], la: [-24, -10], rl: [-b, -b - 14], ll: [a, 0], rfo: 70 }),
  P({ t: 6, ra: [4, 20], la: [4, 20], rl: [8, -40], ll: [8, -20], rfo: 80 }),
];
def({
  id: 'treadmill-walk', name: 'Incline Treadmill Walk', cat: 'cardio', type: 'time', time: 300, equip: ['treadmill'], primary: ['glutes', 'calves'], secondary: ['hamstrings', 'quads'], met: 6,
  steps: ['Set a brisk walking pace and raise the incline a few steps.', 'Walk tall with a natural arm swing.', 'Let go of the handrails if you can.'],
  tips: ['Breathing harder but still able to talk is about right.'],
  mistakes: ['Leaning on the handrails'],
  anim: { tempo: 1.2, ax: 'pelvis', ease: 'linear', props: [{ type: 'treadmill', x0: -70, x1: 64 }], frames: STRIDE(26, 18) },
});
def({
  id: 'treadmill-run', name: 'Treadmill Intervals', cat: 'cardio', type: 'time', time: 60, equip: ['treadmill'], primary: ['quads', 'calves'], secondary: ['glutes', 'hamstrings'], met: 9.8,
  steps: ['Warm up at a jog.', 'Speed up to a hard run for the interval.', 'Drop back to a walk or jog to recover between efforts.'],
  tips: ['Step onto the side rails if you need to stop.'],
  mistakes: ['Holding on while running fast'],
  anim: { tempo: 0.7, ax: 'pelvis', ease: 'linear', props: [{ type: 'treadmill', x0: -76, x1: 66 }], frames: [
    P({ t: 12, ra: [-40, 60], la: [50, 140], rl: [50, -10], ll: [-30, -110], lfo: 60, lift: 4 }),
    P({ t: 12, ra: [50, 140], la: [-40, 60], rl: [-30, -110], ll: [50, -10], rfo: 60, lift: 4 }),
  ] },
});
def({
  id: 'elliptical', name: 'Elliptical', cat: 'cardio', type: 'time', time: 300, equip: ['elliptical'], primary: ['quads', 'glutes'], secondary: ['shoulders', 'hamstrings'], met: 5,
  steps: ['Step onto the pedals and hold the moving handles.', 'Push and pull the handles as your legs stride.', 'Keep your heels down and stand tall.'],
  tips: ['Pedal backwards now and then to work the hamstrings more.'],
  mistakes: ['Bouncing on the toes', 'Slumping over the console'],
  anim: { tempo: 1.4, ax: 'pelvis', ease: 'linear', props: [{ type: 'elliptical', x: 70 }], frames: [
    P({ t: 6, ra: [40, 90], la: [20, 60], rl: [30, 0], ll: [-14, -30], lift: 8 }),
    P({ t: 6, ra: [30, 76], la: [30, 76], rl: [10, -12], ll: [10, -12], lift: 14 }),
    P({ t: 6, ra: [20, 60], la: [40, 90], rl: [-14, -30], ll: [30, 0], lift: 8 }),
    P({ t: 6, ra: [30, 76], la: [30, 76], rl: [10, -12], ll: [10, -12], lift: 14 }),
  ] },
});
const SPIN = { t: 34, n: 20, y: -92, ra: [25, 119], la: [23, 117] };
def({
  id: 'spin-bike', name: 'Bike Ride', cat: 'cardio', type: 'time', time: 300, equip: ['bike'], primary: ['quads'], secondary: ['glutes', 'calves', 'hamstrings'], met: 7,
  steps: ['Set the seat so your knee is just bent at the bottom of the pedal stroke.', 'Pedal smoothly at a steady rhythm.', 'Add resistance until it feels like a climb.'],
  tips: ['Push and pull through the whole circle.'],
  mistakes: ['Seat too low (knees ache)', 'Rocking the hips side to side'],
  anim: { tempo: 0.9, anchor: 'abs', ease: 'linear', props: [{ type: 'bike', seat: [-4, -78], bars: [66, -110] }], frames: [
    { ...SPIN, rl: [72, -8], ll: [53, -47] }, { ...SPIN, rl: [85, -34], ll: [46, -16] }, { ...SPIN, rl: [53, -47], ll: [72, -8] }, { ...SPIN, rl: [46, -16], ll: [85, -34] },
  ] },
});
const AIR = { t: 10, n: 6, y: -88 };
def({
  id: 'air-bike', name: 'Air Bike Sprint', cat: 'cardio', type: 'time', time: 30, equip: ['airbike'], primary: ['quads', 'shoulders'], secondary: ['glutes', 'chest', 'lats'], met: 12,
  steps: ['Sit tall and grip the moving handles.', 'Push and pull with your arms as you pedal hard.', 'Go all-out for the sprint, then pedal easy to recover.'],
  tips: ['The harder you go, the harder the fan pushes back.'],
  mistakes: ['Only using the legs'],
  anim: { tempo: 0.8, anchor: 'abs', ease: 'linear', fists: true, props: [{ type: 'bike', seat: [-4, -74], bars: [56, -100], fan: true }], frames: [
    { ...AIR, ra: [46, 107], la: [-10, 109], rl: [78, -7], ll: [59, -47] }, { ...AIR, ra: [18, 108], la: [18, 108], rl: [91, -31], ll: [52, -17] },
    { ...AIR, ra: [-10, 109], la: [46, 107], rl: [59, -47], ll: [78, -7] }, { ...AIR, ra: [18, 108], la: [18, 108], rl: [52, -17], ll: [91, -31] },
  ] },
});
def({
  id: 'rower', name: 'Rowing Machine', cat: 'cardio', type: 'time', time: 300, equip: ['rower'], primary: ['lats', 'quads'], secondary: ['glutes', 'hamstrings', 'biceps', 'lowerback'], met: 7,
  steps: ['Strap your feet in and grab the handle.', 'Push with the legs first, then lean back, then pull the handle to your ribs.', 'Return in reverse: arms, body, then bend the knees.'],
  tips: ['Legs, body, arms on the way out; arms, body, legs on the way back.'],
  mistakes: ['Pulling with the arms before the legs push', 'Hunching forward'],
  anim: { tempo: 2.2, anchor: 'abs', fists: true, d: [1, 1.6], props: [{ type: 'rower', x0: -90, x1: 112 }, { type: 'box', x0: 92, x1: 104, top: -16 }], frames: [
    { t: 26, n: 16, x: 36, y: -36, ra: [75, 77], la: [73, 75], rl: [121, 31], ll: [119, 29] },
    { t: -22, n: -12, x: -10, y: -36, ra: [7, 110], la: [5, 108], rl: [83, 82], ll: [81, 80] },
  ] },
});
def({
  id: 'ski-erg', name: 'Ski Trainer', cat: 'cardio', type: 'time', time: 60, equip: ['skierg'], primary: ['lats', 'abs'], secondary: ['triceps', 'shoulders', 'glutes'], met: 9,
  steps: ['Stand facing the machine and grab both handles overhead.', 'Drive the handles down past your hips, hinging and bending the knees.', 'Stand back up and let the arms rise for the next pull.'],
  tips: ['It’s a crunch and a hinge, not just an arm pull.'],
  mistakes: ['Squatting too deep', 'Arms bending a lot'],
  anim: { tempo: 1.4, fists: true, props: [{ type: 'tower', x: 66, h: 220 }], frames: [
    P({ t: -4, n: -6, ra: [158, 168], la: [156, 166] }),
    P({ t: 48, n: 34, ra: [10, 30], la: [8, 28], rl: [40, -14], ll: [38, -16] }),
  ] },
});

/* ===================== GYM: FREE WEIGHTS, BARS & BENCHES ===================== */
def({
  id: 'trap-bar-deadlift', name: 'Trap Bar Deadlift', cat: 'strength', equip: ['trapbar'], primary: ['quads', 'glutes'], secondary: ['hamstrings', 'lowerback', 'traps', 'forearms'], reps: 6, met: 6, weighted: true,
  steps: ['Stand in the middle of the bar and grip the handles.', 'Sit your hips back with a flat back and chest up.', 'Push the floor away until you stand tall.', 'Lower by bending hips and knees together.'],
  tips: ['Easier on the lower back than a straight-bar deadlift.'],
  mistakes: ['Hips shooting up first', 'Rounding the back'],
  anim: { tempo: 3, hold: 'trapbar', frames: [P({ t: 44, n: 30, ra: [-4, -4], la: [-6, -6], rl: [64, -26], ll: [62, -28] }), P({ t: 0, ra: [-2, -2], la: [-4, -4] })] },
});
def({
  id: 'landmine-press', name: 'Landmine Press', cat: 'strength', equip: ['landmine'], primary: ['shoulders', 'chest'], secondary: ['triceps', 'abs'], reps: 10, met: 4.5, weighted: true,
  steps: ['Hold the end of the bar at shoulder height in both hands, feet staggered.', 'Press up and forward until your arms are straight.', 'Lower back to your shoulder with control.'],
  tips: ['Shoulder-friendly: the arc suits most joints.'],
  mistakes: ['Leaning back to finish the press'],
  anim: { tempo: 2.4, hold: 'landmine', pivot: 190, fists: true, frames: [
    P({ t: 8, ra: [20, 150], la: [18, 148], rl: [20, 0], ll: [-14, -14] }),
    P({ t: 12, ra: [128, 132], la: [126, 130], rl: [20, 0], ll: [-14, -14] }),
  ] },
});
def({
  id: 'barbell-curl', name: 'Barbell Curl', cat: 'strength', equip: ['barbell'], primary: ['biceps'], secondary: ['forearms'], reps: 10, met: 3.5, weighted: true,
  steps: ['Hold a fixed or EZ bar with an underhand grip, arms long.', 'Pin your elbows to your sides.', 'Curl the bar up to your shoulders.', 'Lower slowly to straight arms.'],
  tips: ['An EZ bar is kinder to the wrists.'],
  mistakes: ['Swinging the hips', 'Elbows drifting forward'],
  anim: { tempo: 2, hold: 'barbell', frames: [P({ ra: [16, 22], la: [14, 20] }), P({ ra: [14, 150], la: [12, 148] })] },
});
def({
  id: 'incline-db-press', name: 'Incline Dumbbell Press', cat: 'strength', equip: ['dumbbell', 'bench'], primary: ['chest', 'shoulders'], secondary: ['triceps'], reps: 10, met: 5, weighted: true,
  steps: ['Set the bench to about 30–45° and sit back with a dumbbell in each hand.', 'Start with the weights at the sides of your chest.', 'Press up until the arms are straight over your shoulders.', 'Lower slowly.'],
  tips: ['Keep your shoulder blades pinned to the bench.'],
  mistakes: ['Setting the bench too steep (it turns into a shoulder press)'],
  anim: { tempo: 2.4, anchor: 'abs', hold: 'dumbbells', props: [{ type: 'seat', x0: -26, x1: 20, top: -44, back: [-20, -48, -76, -110] }], frames: [
    { t: -46, n: -34, y: -58, ra: [-6, 148], la: [-8, 146], rab: [50, 10], lab: [50, 10], rl: [80, 10], ll: [78, 12] },
    { t: -46, n: -34, y: -58, ra: [150, 154], la: [148, 152], rl: [80, 10], ll: [78, 12] },
  ] },
});
def({
  id: 'hip-thrust', name: 'Barbell Hip Thrust', cat: 'strength', equip: ['barbell', 'bench'], primary: ['glutes'], secondary: ['hamstrings', 'quads'], reps: 10, met: 5, weighted: true,
  steps: ['Sit with your upper back against a bench and a padded bar over your hips.', 'Plant your feet flat, about hip-width.', 'Drive your hips up until your body is flat from shoulders to knees.', 'Squeeze, then lower slowly.'],
  tips: ['Tuck your chin and keep your ribs down at the top.'],
  mistakes: ['Over-arching the lower back', 'Feet too far away'],
  anim: { tempo: 2.4, anchor: 'abs', hold: 'barbell', props: [{ type: 'bench', x0: -110, x1: -40, top: -42 }], frames: [
    { t: -64, n: -40, y: -34, ra: [60, 128], la: [58, 126], rl: [113, 24], ll: [111, 22] },
    { t: -92, n: -60, x: 6, y: -60, ra: [73, 141], la: [71, 139], rl: [82, 11], ll: [80, 9] },
  ] },
});
def({
  id: 'split-squat', name: 'Bulgarian Split Squat', cat: 'strength', equip: ['dumbbell', 'bench'], primary: ['quads', 'glutes'], secondary: ['hamstrings', 'adductors'], reps: 10, perSide: true, met: 6, weighted: true,
  steps: ['Stand a stride in front of a bench and rest one foot on it behind you.', 'Hold dumbbells at your sides.', 'Lower straight down until your back knee nearly touches the floor.', 'Drive up through the front foot. Switch legs after the set.'],
  tips: ['A slight forward lean puts more work into the glutes.'],
  mistakes: ['Front foot too close to the bench', 'Front knee caving in'],
  anim: { tempo: 2.8, hold: 'dumbbells', props: [{ type: 'bench', x0: -124, x1: -76, top: -36 }], frames: [
    P({ t: 4, ra: [2, 2], la: [-2, -2], rl: [18, 16], ll: [-20, -86], lfo: 60 }),
    P({ t: 12, ra: [2, 2], la: [-2, -2], rl: [78, -18], ll: [-29, -131], lfo: 40 }),
  ] },
});
def({
  id: 'dip', name: 'Parallel Bar Dip', cat: 'strength', equip: ['dipbars'], primary: ['triceps', 'chest'], secondary: ['shoulders'], reps: 8, met: 6,
  steps: ['Grip the bars and press up to straight arms, knees bent behind you.', 'Lower until your upper arms are about level with the bars.', 'Press back up to straight arms.'],
  tips: ['Lean forward a little for more chest, stay upright for more triceps.'],
  mistakes: ['Dropping too deep', 'Shrugging'],
  anim: { tempo: 2.4, anchor: 'hands', ground: 150, props: [{ type: 'dips', y: 0 }], frames: [
    { t: 6, n: 4, ra: [-6, -4], la: [-8, -6], rl: [10, -70], ll: [8, -72] },
    { t: 18, n: 12, ra: [-78, 2], la: [-80, 0], rl: [18, -66], ll: [16, -68] },
  ] },
});
def({
  id: 'hanging-knee-raise', name: 'Hanging Knee Raise', cat: 'core', equip: ['pullupbar'], primary: ['abs', 'hipflexors'], secondary: ['forearms'], reps: 10, met: 4,
  steps: ['Hang from the bar with straight arms.', 'Draw your knees up toward your chest.', 'Lower them slowly without swinging.'],
  tips: ['Curl your pelvis up at the top to really hit the abs.'],
  mistakes: ['Swinging for momentum'],
  anim: { tempo: 2.4, anchor: 'hands', ground: 238, props: [{ type: 'bar', y: 0 }], frames: [
    { t: -4, n: 0, ra: [156, 160], la: [154, 158], rl: [4, -6], ll: [0, -10] },
    { t: 4, n: 4, ra: [160, 164], la: [158, 162], rl: [112, 14], ll: [108, 10] },
  ] },
});

/* ===================== GYM: CABLES ===================== */
def({
  id: 'cable-pushdown', name: 'Cable Tricep Pushdown', cat: 'strength', equip: ['cable'], primary: ['triceps'], reps: 12, met: 3.5, weighted: true,
  steps: ['Face the high pulley holding a rope or bar.', 'Pin your elbows to your sides.', 'Push down until your arms are straight.', 'Let it rise slowly to chest height.'],
  tips: ['Only the forearms move.'],
  mistakes: ['Elbows drifting forward', 'Leaning over the handle'],
  anim: { tempo: 2, fists: true, props: [{ type: 'cable', x: 46, y: -220, handle: 'rope' }], frames: [P({ t: 8, ra: [6, 136], la: [4, 134] }), P({ t: 8, ra: [4, 14], la: [2, 12] })] },
});
def({
  id: 'face-pull', name: 'Cable Face Pull', cat: 'strength', equip: ['cable'], primary: ['shoulders', 'traps'], reps: 15, met: 3.5, weighted: true,
  steps: ['Set the pulley at head height with a rope.', 'Step back holding the rope ends, arms straight.', 'Pull toward your face, elbows high and wide.', 'Return slowly.'],
  tips: ['Finish with your hands beside your ears.'],
  mistakes: ['Pulling to the chest', 'Leaning back'],
  anim: { tempo: 2.2, fists: true, props: [{ type: 'cable', x: 120, y: -150, handle: 'rope' }], frames: [P({ ra: [94, 96], la: [92, 94] }), P({ ra: [96, 172], la: [94, 170], rab: [70, 20], lab: [70, 20] })] },
});
def({
  id: 'cable-crossover', name: 'Cable Crossover', cat: 'strength', equip: ['cable'], primary: ['chest'], secondary: ['shoulders'], reps: 12, met: 4, weighted: true,
  steps: ['Stand between two high pulleys holding a handle in each hand.', 'Step forward with a slight lean and soft elbows.', 'Sweep your hands down and together in front of your hips.', 'Open back out slowly.'],
  tips: ['Squeeze your chest as your hands meet.'],
  mistakes: ['Turning it into a press'],
  anim: { tempo: 2.4, fists: true, props: [{ type: 'cable', x: -6, y: -210, z: 80, to: 'rHand' }, { type: 'cable', x: -6, y: -210, z: -80, to: 'lHand' }], frames: [
    P({ t: 14, ra: [110, 118], la: [108, 116], rasw: 70, lasw: 70, rl: [14, 0], ll: [-14, -10] }),
    P({ t: 14, ra: [60, 66], la: [58, 64], rasw: 2, lasw: 2, rl: [14, 0], ll: [-14, -10] }),
  ] },
});
def({
  id: 'cable-woodchop', name: 'Cable Woodchop', cat: 'core', equip: ['cable'], primary: ['obliques'], secondary: ['abs', 'shoulders'], reps: 10, perSide: true, met: 4, weighted: true,
  steps: ['Stand side-on to a high pulley, holding the handle in both hands.', 'Pull it down and across your body to the opposite hip, turning your chest.', 'Return slowly. Switch sides after the set.'],
  tips: ['Rotate through your trunk and pivot the back foot.'],
  mistakes: ['Pulling only with the arms'],
  anim: { tempo: 2.2, fists: true, props: [{ type: 'cable', x: -40, y: -210, z: -70, to: 'hands', handle: 'grip' }], frames: [
    P({ t: 0, tw: -40, ra: [150, 156], la: [148, 154], rab: [-20, -20], lab: [30, 30] }),
    P({ t: 14, tw: 40, ra: [30, 40], la: [28, 38], rab: [30, 30], lab: [-20, -20], rl: [16, -10], ll: [-6, -6] }),
  ] },
});

/* ===================== GYM: FUNCTIONAL ===================== */
def({
  id: 'sled-push', name: 'Sled Push', cat: 'cardio', type: 'time', time: 30, equip: ['sled'], primary: ['quads', 'glutes'], secondary: ['calves', 'shoulders', 'abs'], met: 10,
  steps: ['Grip the sled poles with straight arms, body leaning in.', 'Drive the sled with short, powerful steps.', 'Keep your back flat and hips low.'],
  tips: ['Push through the balls of your feet.'],
  mistakes: ['Standing up too tall', 'Long, slow strides'],
  anim: { tempo: 0.9, ax: 'pelvis', fists: true, props: [{ type: 'sled', x: 104, y: -96 }], frames: [
    P({ t: 52, n: 34, ra: [118, 124], la: [116, 122], rl: [72, -6], ll: [-30, -50], lfo: 50 }),
    P({ t: 52, n: 34, ra: [118, 124], la: [116, 122], rl: [-30, -50], ll: [72, -6], rfo: 50 }),
  ] },
});
def({
  id: 'wall-ball', name: 'Wall Ball', cat: 'cardio', equip: ['medball'], primary: ['quads', 'shoulders'], secondary: ['glutes', 'abs', 'triceps'], reps: 15, met: 8,
  steps: ['Hold the ball at your chest, feet shoulder-width.', 'Squat down with your chest up.', 'Drive up and throw the ball high against the wall.', 'Catch it and sink straight into the next squat.'],
  tips: ['Use your legs to launch the ball.'],
  mistakes: ['Throwing with only the arms', 'Shallow squats'],
  anim: { tempo: 1.8, hold: 'ball', props: [{ type: 'wall', x: 96, side: 'right' }], frames: [
    P({ t: 30, n: 10, ra: [20, 150], la: [18, 148], rl: [86, -26], ll: [84, -28] }),
    P({ t: 2, n: -10, ra: [160, 166], la: [158, 164], rfo: 60, lfo: 60 }),
  ] },
});
def({
  id: 'battle-rope', name: 'Battle Rope Waves', cat: 'cardio', type: 'time', time: 30, equip: ['battlerope'], primary: ['shoulders'], secondary: ['abs', 'forearms', 'quads'], met: 10,
  steps: ['Hold a rope end in each hand in a half-squat.', 'Whip your arms up and down fast, alternating sides.', 'Keep the waves running all the way to the anchor.'],
  tips: ['Stay low and keep breathing.'],
  mistakes: ['Standing up straight', 'Using only the wrists'],
  anim: { tempo: 0.5, fists: true, props: [{ type: 'anchor', x: 230, y: -12, kind: 'rope' }], frames: [
    P({ t: 24, n: 10, ra: [70, 100], la: [34, 50], rl: [46, -20], ll: [44, -22] }),
    P({ t: 24, n: 10, ra: [34, 50], la: [70, 100], rl: [46, -20], ll: [44, -22] }),
  ] },
});
def({
  id: 'sandbag-squat', name: 'Sandbag Bear-Hug Squat', cat: 'strength', equip: ['sandbag'], primary: ['quads', 'glutes'], secondary: ['abs', 'lowerback', 'biceps'], reps: 10, met: 6, weighted: true,
  steps: ['Hug the sandbag tight to your chest.', 'Squat down between your knees, chest up.', 'Stand up tall, squeezing the bag.'],
  tips: ['A great way to learn to brace your core.'],
  mistakes: ['Letting the bag pull you forward'],
  anim: { tempo: 2.6, hold: 'sandbag', frames: [
    P({ t: 4, ra: [40, 120], la: [38, 118], rab: [30, 10], lab: [30, 10], rl: [2, 0], ll: [2, 0] }),
    P({ t: 30, ra: [56, 130], la: [54, 128], rab: [30, 10], lab: [30, 10], rl: [86, -26], ll: [84, -28] }),
  ] },
});
def({
  id: 'box-jump', name: 'Box Jump', cat: 'cardio', equip: ['plyobox'], primary: ['quads', 'glutes'], secondary: ['calves', 'hamstrings'], reps: 8, met: 8,
  steps: ['Stand facing the box about a foot away.', 'Swing your arms and jump up onto the box.', 'Land softly in a squat with your whole foot on the box.', 'Stand up, then step back down.'],
  tips: ['Step down, don’t jump down.'],
  mistakes: ['Landing on the edge with your heels hanging off', 'Choosing a box that’s too high'],
  anim: { tempo: 2.4, d: [1, 0.6, 1, 1.2], props: [{ type: 'box', x0: 60, x1: 120, top: -56 }], frames: [
    P({ t: 34, ra: [-40, -30], la: [-44, -34], rl: [80, -26], ll: [78, -28] }),
    P({ x: 40, t: 20, ra: [130, 140], la: [128, 138], rl: [100, 10], ll: [98, 8], lift: 74 }),
    P({ x: 84, t: 30, ra: [70, 90], la: [68, 88], rl: [84, -24], ll: [82, -26], lift: 56 }),
    P({ x: 84, ra: [6, 10], la: [-4, 0], lift: 56 }),
  ] },
});
def({
  id: 'trx-row', name: 'Suspension Row', cat: 'strength', equip: ['trx'], primary: ['lats'], secondary: ['biceps', 'traps', 'abs'], reps: 12, met: 4,
  steps: ['Hold the handles and walk your feet forward until you lean back with straight arms.', 'Keep your body in a straight plank.', 'Row your chest up to the handles.', 'Lower slowly.'],
  tips: ['Walk your feet further forward to make it harder.'],
  mistakes: ['Hips sagging', 'Shrugging'],
  anim: { tempo: 2.4, fists: true, props: [{ type: 'anchor', x: 140, y: -240 }], frames: [
    P({ t: -40, n: -36, ra: [128, 130], la: [126, 128], rl: [38, 38], ll: [36, 36], rfo: 70, lfo: 70 }),
    P({ t: -34, n: -30, ra: [40, 140], la: [38, 138], rl: [34, 34], ll: [32, 32], rfo: 74, lfo: 74 }),
  ] },
});
def({
  id: 'band-pull-apart', name: 'Band Pull-Apart', cat: 'strength', equip: ['bands'], primary: ['shoulders', 'traps'], reps: 15, met: 3,
  steps: ['Hold a light band in front of you at shoulder height, arms straight.', 'Pull it apart until it touches your chest.', 'Return slowly.'],
  tips: ['Great between sets of pressing.'],
  mistakes: ['Shrugging', 'Bending the elbows a lot'],
  anim: { tempo: 2, hold: 'band', fists: true, frames: [P({ ra: [90, 92], la: [88, 90], rasw: 6, lasw: 6 }), P({ ra: [88, 92], la: [86, 90], rasw: 88, lasw: 88 })] },
});
def({
  id: 'ab-wheel', name: 'Ab Wheel Rollout', cat: 'core', equip: ['abwheel'], primary: ['abs'], secondary: ['lats', 'shoulders', 'lowerback'], reps: 8, met: 5,
  steps: ['Kneel with the wheel under your shoulders.', 'Brace your abs and roll forward as far as you can control.', 'Pull back with your abs to the start.'],
  tips: ['Squeeze your glutes so your lower back doesn’t sag.'],
  mistakes: ['Hips sagging at full stretch', 'Rolling out too far too soon'],
  anim: { tempo: 2.8, hold: 'abwheel', lv: ['rHand', 'rKnee'], ax: 'rKnee', props: [{ type: 'mat' }], frames: [
    { t: 46, n: 56, ra: [0, 0], la: [-2, -2], rl: [-10, -100], ll: [-12, -102], rfo: 80, lfo: 80 },
    { t: 64, n: 74, ra: [128, 130], la: [126, 128], rl: [-50, -98], ll: [-52, -100], rfo: 80, lfo: 80 },
  ] },
});
def({
  id: 'foam-roll', name: 'Foam Roll: Upper Back', cat: 'mobility', type: 'time', time: 60, equip: ['foamroller'], primary: ['traps', 'lowerback'], secondary: ['lats'], met: 2,
  steps: ['Lie with the roller under your upper back, knees bent, hands behind your head.', 'Lift your hips slightly and roll slowly from mid-back to shoulders.', 'Pause on tight spots and breathe.'],
  tips: ['Keep it off your lower back and neck.'],
  mistakes: ['Rolling fast', 'Rolling the lower back'],
  anim: { tempo: 4, anchor: 'abs', props: [{ type: 'roller', follow: 'shoulder', under: 18, dx: 6 }, { type: 'mat' }], frames: [
    { t: -72, n: -60, x: -10, y: -40, ra: [150, 250], la: [148, 248], rl: [118, 2], ll: [116, 0] },
    { t: -80, n: -66, x: 8, y: -38, ra: [150, 250], la: [148, 248], rl: [130, 18], ll: [128, 16] },
  ] },
});
/* ===================== MASCOT (not listed) ===================== */
const mascot = (o) => def({ hidden: true, cat: 'default', primary: [], steps: [], ...o });
mascot({ id: 'wave', name: 'Hello', anim: { tempo: 1.1, frames: [P({ ra: [150, 175], la: [-4, 0] }), P({ ra: [150, 215], la: [-4, 0] })] } });
mascot({ id: 'celebrate', name: 'Celebrate', anim: { tempo: 1, ax: 'pelvis', frames: [
  P({ t: 10, ra: [60, 150], la: [56, 146], rl: [40, -40], ll: [38, -42] }),
  P({ t: -4, ra: [165, 160], la: [195, 200], rl: [6, -20], ll: [-10, -30], rfo: 50, lfo: 50, lift: 30 }),
] } });
mascot({ id: 'meditate', name: 'Rest', cat: 'mobility', anim: { tempo: 4, frames: [{ t: 0, n: 4, ra: [30, 70], la: [26, 66], rl: [82, -78], ll: [86, -70], rfo: 70, lfo: 70 }] } });
mascot({ id: 'flex', name: 'Strong', anim: { tempo: 1.6, frames: [P({ ra: [92, 175], la: [80, 165] }), P({ ra: [96, 150], la: [84, 140] })] } });

// Moves retired by a library refresh (most skipped / thumbs-down, from the in-app
// move feedback report). They stay defined so past sessions still show their names.
export const ARCHIVED = [];
for (const e of EX) if (ARCHIVED.includes(e.id)) e.archived = true;
// The exact machine or station (and how to set it up) for moves done on gym kit, so you know what to
// walk over to. Shown on the move's page, in workout lists and in the player.
const MACHINE = {
  'leg-press': '45° leg press', 'leg-extension': 'Leg extension machine', 'leg-curl': 'Prone leg curl machine',
  'seated-calf': 'Seated calf machine', 'hip-abduction': 'Abductor machine', 'hip-adduction': 'Adductor machine',
  'glute-kickback': 'Hip / glute machine', 'chest-press': 'Chest press machine', 'shoulder-press-machine': 'Shoulder press machine',
  'pec-fly': 'Pec fly / rear delt machine', 'rear-delt-fly': 'Pec fly / rear delt machine (facing the pad)',
  'lat-pulldown': 'Lat pulldown, wide bar', 'seated-row': 'Seated cable row, V-handle', 'assisted-chin': 'Assisted dip & chin machine',
  'smith-squat': 'Smith machine', 'back-extension': 'Glute-ham developer', 'dip': 'Dip bars on the rig', 'hanging-knee-raise': 'Pull-up bar on the rig',
  'cable-pushdown': 'Cable station: high pulley, rope', 'face-pull': 'Cable station: pulley at head height, rope',
  'cable-crossover': 'Cable crossover: both pulleys high, D-handles', 'cable-woodchop': 'Cable station: high pulley, D-handle',
  'treadmill-walk': 'Treadmill (incline)', 'treadmill-run': 'Treadmill', 'elliptical': 'Elliptical', 'spin-bike': 'Spin or recumbent bike',
  'air-bike': 'Air bike', 'rower': 'Air rower', 'ski-erg': 'Ski trainer', 'sled-push': 'Sled', 'trx-row': 'Suspension trainer',
  'landmine-press': 'Landmine + Olympic bar', 'trap-bar-deadlift': 'Open trap bar + plates', 'barbell-curl': 'Fixed straight or EZ bar',
  'incline-db-press': 'Adjustable bench at 30–45°', 'hip-thrust': 'Flat bench + barbell (with a pad)', 'split-squat': 'Flat bench behind you',
  'wall-ball': 'Wall ball + target wall', 'battle-rope': 'Battle rope', 'box-jump': 'Soft plyo box', 'sandbag-squat': 'Sandbag',
  'ab-wheel': 'Ab wheel + mat', 'foam-roll': 'Foam roller', 'band-pull-apart': 'Light resistance band',
  'pull-up': 'Pull-up bar', 'chin-up': 'Pull-up bar', 'dead-hang': 'Pull-up bar', 'bb-bench': 'Flat bench + barbell', 'db-bench': 'Flat bench + dumbbells',
};
for (const e of EX) if (MACHINE[e.id]) e.machine = MACHINE[e.id];

export const EXERCISES = EX.filter((e) => !e.hidden && !e.archived);
export const EX_BY_ID = Object.fromEntries(EX.map((e) => [e.id, e]));
export const getEx = (id) => EX_BY_ID[id];
