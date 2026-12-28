// On-device personalisation: bans, always-swaps, removal/skip ranking, habit day shift,
// pace calibration, workout votes, backup round-trip, and #/me/learned.
// node tools/smoke8.mjs [base] [out]
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://localhost:8080/';
const out = process.argv[3] || '.';
const errors = [];
const assert = (cond, msg) => { if (!cond) throw new Error('ASSERT FAILED: ' + msg); };

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true })).newPage();
await p.addInitScript(() => { if ('speechSynthesis' in window) speechSynthesis.speak = () => {}; });
p.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' && !/GL Driver/.test(m.text())) errors.push('console: ' + m.text()); });

const click = async (sel) => { await p.locator(sel).first().click(); await p.waitForTimeout(300); };
const shot = async (n) => { await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${n}.png`, fullPage: true }); };

await p.goto(base); await p.waitForTimeout(500);
for (let i = 0; i < 3; i++) await click('[data-next]');
await click('[data-goal="strength"]'); await click('[data-level="intermediate"]');
await click('#eqGym');
for (let i = 0; i < 4; i++) await click('[data-next]');
await click('[data-finish]');

// 1. Ban a move from its page + verify workout, warm-up & cool-down avoid it
await p.evaluate(() => (location.hash = '#/exercise/leg-press'));
await p.waitForTimeout(600);
await click('#banBtn');
await p.waitForTimeout(500);
assert(await p.locator('#banCard').count() === 1, 'banCard should appear on banned move page');
await shot('t3-ex-banned');

const banCheck = await p.evaluate(async () => {
  const wk = await import('/js/workouts.js');
  const t = await import('/js/taste.js');
  const legs = wk.getWorkout('gym-legs');
  const hasLegPress = legs.items.some((it) => it.ex === 'leg-press');
  const learnedCount = (legs.learned || []).length;
  const whyText = (legs.learned || [])[0]?.why || '';
  const swapHasBan = (legs.swaps || []).some(([a]) => a === 'leg-press');
  // also check warm-up and cool-down exclude banned moves
  await t.banMove('march', 'Because I dislike marching');
  await t.banMove('quad-stretch', 'Because my knee dislikes it');
  const warm = wk.warmupFor(wk.getWorkout('gym-push'));
  const cool = wk.cooldownFor(wk.getWorkout('gym-legs'));
  const warmHasMarch = warm.some((x) => x.ex === 'march');
  const coolHasQuad = cool.some((x) => x.ex === 'quad-stretch');
  await t.unbanMove('march');
  await t.unbanMove('quad-stretch');
  return { hasLegPress, learnedCount, whyText, swapHasBan, warmHasMarch, coolHasQuad };
});
console.log('1. ban check:', JSON.stringify(banCheck));
assert(!banCheck.hasLegPress, 'banned leg-press should be replaced in gym-legs');
assert(banCheck.learnedCount >= 1 && /Because/i.test(banCheck.whyText), 'learned reason should appear on gym-legs');
assert(!banCheck.swapHasBan, 'banned move should go in w.learned, not w.swaps');
assert(!banCheck.warmHasMarch, 'banned march should be excluded from warm-up');
assert(!banCheck.coolHasQuad, 'banned quad-stretch should be excluded from cool-down');

await p.evaluate(() => (location.hash = '#/workout/gym-machines'));
await p.waitForTimeout(700);
assert(await p.locator('text=Tailored to you').count() === 1, 'Tailored to you card missing');
await shot('t2-workout-tailored');

// Undo ban on #/me/learned
await p.evaluate(() => (location.hash = '#/me/learned'));
await p.waitForTimeout(500);
await click('[data-unban="leg-press"]');
await p.waitForTimeout(400);
const restoredLegPress = await p.evaluate(async () => (await import('/js/workouts.js')).getWorkout('gym-legs').items.some((it) => it.ex === 'leg-press'));
assert(restoredLegPress, 'unbanning leg-press should restore it in gym-legs');

// 1b. Ban via swap sheet (#swapBan toggle)
await p.evaluate(() => (location.hash = '#/workout/gym-push'));
await p.waitForTimeout(600);
await click('[data-swap="3"]'); // shoulder-press-machine
await p.waitForTimeout(400);
assert(await p.locator('#swapBan').count() === 1, '#swapBan switch should appear in swap sheet');
await shot('t6-swap-sheet');
await p.locator('#swapBan').check({ force: true });
await click('.sheet [data-ex]');
await p.waitForTimeout(500);
const sheetBanned = await p.evaluate(async () => {
  const t = await import('/js/taste.js');
  const wk = await import('/js/workouts.js');
  const b = t.isBanned('shoulder-press-machine');
  await t.unbanMove('shoulder-press-machine');
  await wk.resetSwaps('gym-push');
  return b;
});
console.log('1b. swap-sheet ban:', sheetBanned);
assert(sheetBanned, 'swap sheet #swapBan should ban the replaced move');

// 2. Always-swap offer after swapping the same move in two workouts (and no duplicates!)
await p.evaluate(() => (location.hash = '#/workout/gym-machines'));
await p.waitForTimeout(600);
await click('[data-swap="1"]'); // leg-press
await p.waitForTimeout(300);
if (!(await p.locator('.sheet [data-ex="smith-squat"]').count())) {
  await p.fill('#swapQ', 'Smith');
  await p.waitForTimeout(250);
}
await click('.sheet [data-ex="smith-squat"]');
await p.waitForTimeout(500);

await p.evaluate(() => (location.hash = '#/workout/gym-lower-machines'));
await p.waitForTimeout(600);
await click('[data-swap="1"]'); // leg-press
await p.waitForTimeout(300);
if (!(await p.locator('.sheet [data-ex="smith-squat"]').count())) {
  await p.fill('#swapQ', 'Smith');
  await p.waitForTimeout(250);
}
await click('.sheet [data-ex="smith-squat"]');
await p.waitForTimeout(500);

const offerToast = (await p.locator('.toast').allTextContents()).join(' | ');
console.log('2. swap offer toast:', offerToast);
assert(offerToast.includes('Always use Smith Machine Squat instead of 45° Leg Press'), 'always-swap toast should appear');
await click('.toast-btn'); // accept Always
await p.waitForTimeout(500);

const alwaysCheck = await p.evaluate(async () => {
  const wk = await import('/js/workouts.js');
  const mB = wk.getWorkout('gym-machines-b').items.map((it) => it.ex);
  const legs = wk.getWorkout('gym-legs').items.map((it) => it.ex);
  const smithCountInLegs = legs.filter((id) => id === 'smith-squat').length;
  return { mBHasSmith: mB.includes('smith-squat'), legsHasLegPress: legs.includes('leg-press'), smithCountInLegs };
});
console.log('2. always-swap check:', JSON.stringify(alwaysCheck));
assert(alwaysCheck.mBHasSmith, 'gym-machines-b should get smith-squat via always-swap');
assert(!alwaysCheck.legsHasLegPress, 'gym-legs should replace leg-press');
assert(alwaysCheck.smithCountInLegs === 1, 'gym-legs must NOT duplicate smith-squat');

// Undo always-swap on #/me/learned and verify all workouts revert cleanly
await p.evaluate(() => (location.hash = '#/me/learned'));
await p.waitForTimeout(500);
await click('[data-unswap="leg-press"]');
await p.waitForTimeout(400);
const reverted = await p.evaluate(async () => {
  const wk = await import('/js/workouts.js');
  return ['gym-machines', 'gym-lower-machines', 'gym-machines-b', 'gym-legs'].every((id) => wk.getWorkout(id).items.some((it) => it.ex === 'leg-press'));
});
console.log('2. reverted all 4 workouts:', reverted);
assert(reverted, 'undoing always-swap should restore leg-press across all 4 workouts');

// 3. Mid-workout removal (Undo = no penalty; remove + skip = ranked lower)
await p.evaluate(() => (location.hash = '#/workout/gym-push'));
await p.waitForTimeout(600);
await click('#start');
await p.waitForTimeout(4500);
await click('#ovw');
await p.waitForTimeout(500);
const rowBox = () => p.locator('#ovList .ov-row').nth(3).boundingBox();
let r = await rowBox();
await p.mouse.move(r.x + r.width * 0.7, r.y + r.height / 2); await p.mouse.down();
await p.mouse.move(r.x + 10, r.y + r.height / 2, { steps: 10 }); await p.mouse.up();
await p.waitForTimeout(500);
await click('.toast-btn'); // Undo removal
await p.waitForTimeout(400);
const afterUndoStat = await p.evaluate(async () => {
  const st = await import('/js/store.js');
  const ms = st.get('moveStats') || {};
  return Object.values(ms).every((x) => !x.removed);
});
console.log('3. undo removal left zero penalty:', afterUndoStat);
assert(afterUndoStat, 'undoing swipe-remove should unlog removal penalty');

// Remove for real (no undo)
r = await rowBox();
await p.mouse.move(r.x + r.width * 0.7, r.y + r.height / 2); await p.mouse.down();
await p.mouse.move(r.x + 10, r.y + r.height / 2, { steps: 10 }); await p.mouse.up();
await p.waitForTimeout(600);
const rankCheck = await p.evaluate(async () => {
  const st = await import('/js/store.js');
  const fb = await import('/js/feedback.js');
  const t = await import('/js/taste.js');
  const wk = await import('/js/workouts.js');
  const ms = st.get('moveStats') || {};
  const removedId = Object.keys(ms).find((k) => ms[k].removed > 0);
  const before = wk.alternativesFor('db-press', { n: 20 }).map((e) => e.id).indexOf(removedId);
  await fb.logSkip(removedId);
  const after = wk.alternativesFor('db-press', { n: 20 }).map((e) => e.id).indexOf(removedId);
  const eased = t.easedMoves().find((m) => m.id === removedId);
  return { removedId, before, after, why: eased?.why || '' };
});
console.log('3. eased move:', JSON.stringify(rankCheck));
assert(rankCheck.removedId && rankCheck.why.includes('removed it'), 'removed+skipped move should appear in easedMoves');
assert(rankCheck.after >= rankCheck.before, 'eased move should drop or stay lower in alternativesFor');
// Quit player without saving
await p.keyboard.press('Escape').catch(() => {});
await p.goBack().catch(() => {});
await p.waitForTimeout(400);
await p.evaluate(async () => { (await import('/js/store.js')).set('active', null); });

// 4. Training-day habit shift (Mon/Wed/Fri → Tue/Thu/Sat)
const dayShift = await p.evaluate(async () => {
  const st = await import('/js/store.js');
  const wk = await import('/js/workouts.js');
  const t = await import('/js/taste.js');
  // set Mon/Wed/Fri plan
  await st.set('plan', { 1: 'gym-push', 3: 'gym-legs', 5: 'gym-pull' });
  await st.set('profile', { ...st.get('profile'), days: [1, 3, 5] });
  await st.set('planWeek', '2000-1-3');
  // find the last 2 Tue/Thu/Sat dates before now
  const now = new Date();
  now.setHours(10, 0, 0, 0);
  const sessions = [];
  for (let d = 1; d <= 21; d++) {
    const dt = new Date(now.getTime() - d * 864e5);
    const dow = dt.getDay();
    if (dow === 2 || dow === 4 || dow === 6) {
      sessions.push({
        id: 'hab-' + d, workoutId: dow === 2 ? 'gym-push' : dow === 4 ? 'gym-legs' : 'gym-pull',
        name: 'Gym Test', emoji: '🏋️', color: '#4f9dff', mode: 'sets',
        start: dt.getTime(), end: dt.getTime() + 3360e3, duration: 3360, calories: 300,
        entries: [], early: false, rating: 4,
      });
    }
  }
  await st.set('sessions', sessions.slice(0, 6));
  const rp = await wk.weeklyReplan(now.getTime());
  const planDays = Object.keys(st.get('plan')).map(Number).sort((a, b) => a - b);
  return { shifted: rp?.shifted?.to, planDays, why: t.getTaste().daysLearned?.why || '' };
});
console.log('4. habit shift:', JSON.stringify(dayShift));
assert(JSON.stringify(dayShift.planDays) === '[2,4,6]', 'plan should shift to Tue/Thu/Sat');
assert(/Tue.*Thu.*Sat/.test(dayShift.why), 'habit shift should explain Tue, Thu & Sat');

// 5. Setup-time pace calibration (2 finished 56-min gym-push sessions)
const paceCheck = await p.evaluate(async () => {
  const st = await import('/js/store.js');
  const wk = await import('/js/workouts.js');
  const t = await import('/js/taste.js');
  const w = wk.getWorkout('gym-push');
  const defMin = wk.estimateMinutes(w, { calibrated: false });
  const plannedSets = w.items.reduce((n, it) => n + (it.sets || 1), 0);
  const entries = w.items.map((it) => ({ ex: it.ex, sets: Array.from({ length: it.sets || 1 }, () => ({ reps: it.reps || 10, done: true })) }));
  await wk.noteSessionPace({ duration: 3360, early: false, entries }, w);
  await wk.noteSessionPace({ duration: 3360, early: false, entries }, w);
  const calMin = wk.estimateMinutes(w);
  const info = t.paceInfo(wk.DEFAULT_SETUP).gym;
  return { plannedSets, defMin, calMin, info };
});
console.log('5. pace check:', JSON.stringify(paceCheck));
assert(paceCheck.calMin > paceCheck.defMin, `calibrated estimate (${paceCheck.calMin}) should exceed default (${paceCheck.defMin})`);
assert(paceCheck.info.active, 'gym pace calibration should be active');

// 6. Workout votes on Summary + plan preference + backup round-trip
const sumSessId = await p.evaluate(async () => {
  const st = await import('/js/store.js');
  const id = 'sum-test-1';
  const list = [...(st.get('sessions') || []), {
    id, workoutId: 'gym-push-b', name: 'Gym Push B', emoji: '🫸', color: '#e5484d', mode: 'sets',
    start: Date.now() - 3600e3, end: Date.now(), duration: 2800, calories: 280,
    entries: [{ ex: 'db-bench', sets: [{ reps: 10, weight: 20, done: true }] }], early: false, rating: 5,
  }];
  await st.set('sessions', list);
  return id;
});
await p.evaluate((id) => (location.hash = '#/done/' + id), sumSessId);
await p.waitForTimeout(800);
await click('#wkVote [data-wv="1"]');
await p.waitForTimeout(400);
await shot('t4-summary-vote');

const planAndBackup = await p.evaluate(async () => {
  const st = await import('/js/store.js');
  const wk = await import('/js/workouts.js');
  const t = await import('/js/taste.js');
  // Seed a recent gym-push session and confirm gym-push-b stays strongly favoured via vote + rating
  const prof = st.get('profile');
  await t.banMove('ab-wheel', 'Because I do not enjoy rollouts');
  const exported = st.exportData();
  const hasTaste = Boolean(exported.taste && exported.taste.workoutVotes['gym-push-b']?.v === 1 && exported.taste.banned['ab-wheel']);
  const scoreB = t.workoutTasteScore(wk.allWorkouts().find((x) => x.id === 'gym-push-b'));
  const scoreA = t.workoutTasteScore(wk.allWorkouts().find((x) => x.id === 'gym-push'));
  await st.resetAll();
  await st.importData(exported);
  const restoredVote = t.workoutVote('gym-push-b');
  const restoredBan = t.isBanned('ab-wheel');
  const restoredPace = t.getTaste().pace.gym.length;
  return { hasTaste, scoreB, scoreA, restoredVote, restoredBan, restoredPace };
});
console.log('6. vote + backup:', JSON.stringify(planAndBackup));
assert(planAndBackup.hasTaste, 'exportData must include taste');
assert(planAndBackup.scoreB > planAndBackup.scoreA, 'upvoted/5-star workout should outscore unvoted variant');
assert(planAndBackup.restoredVote === 1 && planAndBackup.restoredBan && planAndBackup.restoredPace >= 2, 'importData must restore taste intact');

// Capture populated #/me/learned and #/me
await p.evaluate(() => (location.hash = '#/me/learned'));
await p.waitForTimeout(700);
await shot('t1-learned-full');

// Undo habit shift & reset pace on #/me/learned
await click('#undoDays');
await p.waitForTimeout(400);
const daysBack = await p.evaluate(async () => Object.keys((await import('/js/store.js')).get('plan')).map(Number).sort((a, b) => a - b));
console.log('4b. days restored:', daysBack.join(','));
assert(daysBack.join(',') === '1,3,5', 'undoing habit shift should restore Mon/Wed/Fri');

await click('[data-reset-pace="gym"]');
await p.waitForTimeout(400);
const paceBack = await p.evaluate(async () => {
  const wk = await import('/js/workouts.js');
  const w = wk.getWorkout('gym-push');
  return wk.estimateMinutes(w) === wk.estimateMinutes(w, { calibrated: false });
});
console.log('5b. pace reset:', paceBack);
assert(paceBack, 'resetting pace should restore default estimateMinutes');

await p.evaluate(() => (location.hash = '#/me'));
await p.waitForTimeout(700);
assert(await p.locator('a[href="#/me/learned"]').count() === 1, 'You screen should link to #/me/learned');
await shot('t5-profile-link');

console.log(errors.length ? errors.join('\n') : 'NO ERRORS');
await b.close();
