// Huff n Puff — what's new. Newest first; the first entry is the app's version.
// Every push adds or extends an entry: patch (x.y.Z) for fixes and polish, minor (x.Y.0) for new
// features, major (X.0.0) for a big change in what the app is (like the rename to Huff n Puff).
export const CHANGELOG = [
  { v: '2.13.0', date: '2026-12-28', title: 'Learns your taste', notes: [
    'New Learned from you screen under You → Training: see every rule the app has picked up, why it happened, and undo any of them',
    'Never show a move again: tap 🚫 on a move’s page or toggle it when swapping to replace it across your workouts, warm-ups and cool-downs',
    'Swap the same move twice and the app offers to make it permanent across every workout (without creating duplicates)',
    'Removed and skipped moves rank lower automatically; thumbs-up moves steer suggestions and sit at the top of the workout builder',
    'Weekly plans shift to the days you really train, favour workouts you rate highly or mark “More like this”, and trim back those you rate low or leave early',
    'Session time estimates learn your real setup pace per move after a couple of finished workouts',
  ] },
  { v: '2.12.0', date: '2026-12-17', title: 'A plan that learns your week', notes: [
    'Your weekly plan now rebuilds itself at the start of each week from what you actually did: sessions you missed come first, then whatever you trained longest ago',
    'Nine new gym sessions (Push B, Pull B, Legs B, Full Body Free Weights, Engine Room and more) so the plan alternates versions instead of repeating',
    'It also leans toward muscles that got the least work last week, and you can switch the weekly rebuild off under You → Weekly plan',
    'New 🏢 Gym filter on the Workouts screen',
  ] },
  { v: '2.11.0', date: '2026-12-10', title: 'Cool-downs for what you worked', notes: [
    'Cool-downs now stretch the muscles the session actually worked: triceps, chest and shoulders after a push day, quads and hips after legs',
    'Seven new stretches: chest opener, overhead triceps, cross-body shoulder, standing quad, wall calf, side lunge and forearm & wrist',
    'Adding a cool-down mid-workout follows your swaps and edits, and floor stretches come last so you only get down once',
  ] },
  { v: '2.10.0', date: '2026-12-10', title: 'Edit as you go, honest timings', notes: [
    'Change a workout while you’re doing it: in the overview, swipe a move left to remove it (with undo), or hold and drag it to a new spot',
    'Add a cool-down at the end from the overview',
    'Workout times now include the real gym overheads: walking to the next machine, setting it up, a warm-up set and handling each set',
    'Gym sessions trimmed to fit 40–50 minutes with those included (4–5 moves each, the conditioning circuit to four rounds)',
    'Your swaps stay with the move they replaced, even when a workout is redesigned',
  ] },
  { v: '2.9.0', date: '2026-12-09', title: 'Gym flow & swap anything', notes: [
    'Gym sessions run area by area: cardio machines, racks, free weights, machines, cables, rig, turf, then mats and floor at the end',
    'Each session’s moves are grouped under the area you’ll be in',
    'Swapped-in moves join their own area, so the order still makes sense',
    'Swap any move for any other: suggestions first, then the whole library to search by name, muscle or machine',
  ] },
  { v: '2.8.1', date: '2026-12-08', title: 'Which machine?', notes: [
    'Gym moves now name the exact machine or station, and how to set up cables (pulley height and handle)',
    'Shown on the move’s page, in workout lists and under the move’s name during a workout',
    'Search the Moves tab by machine name',
  ] },
  { v: '2.8.0', date: '2026-12-08', title: 'Gym or home', notes: [
    'A Gym / Home switch at the top of Today: flip to home sessions any day without touching your plan',
    'At home, each planned gym session becomes the closest home workout for the kit you have, and two gym days won’t turn into the same home workout',
    'Tell the app what you have at home under You → Equipment',
  ] },
  { v: '2.7.0', date: '2026-12-07', title: 'The gym floor', notes: [
    '“I train at a gym” selects a full gym’s kit in one tap; switch off anything yours doesn’t have',
    '44 new moves: leg press, lat pulldown, cable rows and crossovers, chest and shoulder machines, Smith squats, dips, trap bar deadlifts, sled pushes, wall balls, battle ropes, box jumps, rowers, bikes, treadmills and more, each with its own clay machine',
    '11 gym sessions of 40–50 minutes, from machine circuits to barbell strength, conditioning and recovery',
    'Your weekly plan uses them when you train at a gym; moves needing kit you’ve switched off are swapped for the closest thing you have',
    'Workout times now count the rest you take between sets, so they’re closer to real life',
  ] },
  { v: '2.6.0', date: '2026-10-16', title: 'Tidier You tab', notes: [
    'Your data, backups, feedback and app info moved to a More settings page at the bottom of You',
    'Tap the version number to see what’s new',
  ] },
  { v: '2.5.1', date: '2026-10-16', title: 'Fixes', notes: [
    'No more crackle on beeps: the sound engine stays awake for the whole workout',
    'Progress: Progression gets its own tab, the muscle map lives under Body, personal records list removed',
  ] },
  { v: '2.5.0', date: '2026-10-14', title: 'Your own clay twin', notes: [
    'Sculpt your own character (body, hair, headwear, face fuzz, glasses, outfit and colours) instead of playing a cast member',
    'The cast keep their own names and moves',
    'Customise your twin from its own screen; progression settings moved to Progress',
  ] },
  { v: '2.4.0', date: '2026-10-14', title: 'Share the sweat', notes: [
    'Share a picture card of a finished workout',
    'Send a workout to a friend as a link, custom workouts included',
    'Link previews with the whole crew',
    'Send feedback from the app, and opt-out anonymous usage stats (no cookies)',
  ] },
  { v: '2.3.1', date: '2026-10-09', title: 'Fixes', notes: ['No more yellow strip under the app'] },
  { v: '2.3.0', date: '2026-10-07', title: 'Progressive overload', notes: [
    'Weekly-plan workouts get a little harder each week you finish them, with a lighter 4th week',
    'Battery saver, and lighter 3D drawing overall',
  ] },
  { v: '2.2.0', date: '2026-10-06', title: 'Smoother sets', notes: [
    'Timed sets start on their own; reps moves are one screen with sets and reps counters',
    'Workout length only counts time actually spent working out',
  ] },
  { v: '2.1.0', date: '2026-10-05', title: 'Make it yours', notes: [
    'Swap any move, before or during a workout',
    'Favourite workouts get their own carousel',
    'Optional two-minute cool-down',
  ] },
  { v: '2.0.0', date: '2026-10-05', title: 'Hello, Huff n Puff', notes: ['New name, logo, icon and home at huffnpuff.club'] },
  { v: '1.3.1', date: '2026-10-03', title: 'Fixes', notes: ['The 3D cast stays alive on phones', 'Smoother clay hands', 'Close-ups frame the action'] },
  { v: '1.3.0', date: '2026-10-02', title: 'The cast comes alive', notes: [
    'Real hands, expressive faces and directed close-ups',
    'Moves in every direction, planted feet and smooth blends between poses',
    'Workouts tailored to injuries and limits, plus a move speed setting',
  ] },
  { v: '1.2.0', date: '2026-10-01', title: 'Voice coach', notes: ['A natural recorded voice coach with a choice of voices', 'Well-timed “next up” calls'] },
  { v: '1.1.0', date: '2026-10-01', title: 'Claymation', notes: [
    'A 3D clay cast, each with their own miniature set',
    'Rest-period films: handovers, breathers and get-ready moments',
    'Muscle map, move feedback and speech-bubble cheers',
  ] },
  { v: '1.0.0', date: '2026-10-01', title: 'First release', notes: ['Guided workouts, a weekly plan, progress tracking and badges', 'Works offline, no account needed'] },
];
export const VERSION = CHANGELOG[0].v;
