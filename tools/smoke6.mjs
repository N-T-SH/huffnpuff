// The gym: onboarding with "I train at a gym", a 40-50 minute plan, gym sessions, and kit you switch off
// being swapped out. node tools/smoke6.mjs [base] [out]
import { chromium } from 'playwright';
const base = process.argv[2] || 'http://localhost:8080/';
const out = process.argv[3] || '.';
const errors = [];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true })).newPage();
await p.addInitScript(() => { if ('speechSynthesis' in window) speechSynthesis.speak = () => {}; });
p.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
const click = async (sel) => { await p.locator(sel).first().click(); await p.waitForTimeout(300); };
const shot = async (n) => { await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${n}.png`, fullPage: true }); };
await p.goto(base); await p.waitForTimeout(500);
for (let i = 0; i < 3; i++) await click('[data-next]');
await click('[data-goal="strength"]'); await click('[data-level="intermediate"]');
await click('#eqGym');
await click('[data-eq="smith"]');
console.log('gym picked, smith off:', await p.locator('[data-eq].on').count(), 'on ·', await p.locator('[data-eq="smith"].on').count() === 0);
await shot('g1-equipment');
for (let i = 0; i < 4; i++) await click('[data-next]');
const planNames = await p.locator('.onb-body .li-title').allTextContents();
console.log('plan:', planNames.join(' | '));
await click('[data-finish]');
const W = await p.evaluate(async () => {
  const m = await import('/js/workouts.js');
  const out = {};
  for (const id of ['gym-legs', 'gym-push', 'gym-pull', 'gym-machines', 'gym-conditioning']) {
    const w = m.getWorkout(id);
    out[id] = { min: m.estimateMinutes(w), swaps: (w.swaps || []).map((x) => x.join('→')).join(', ') };
  }
  return out;
});
console.log(JSON.stringify(W));
await p.evaluate(() => (location.hash = '#/workout/gym-legs'));
await p.waitForTimeout(1500);
await shot('g2-gym-legs');
await click('#start');
await p.waitForTimeout(6000);
console.log('playing:', (await p.locator('.p-name').first().textContent()).trim());
await shot('g3-player');
// gym ↔ home: the plan stays the same, the sessions follow where you train
await p.evaluate(() => (location.hash = '#/me')); await p.waitForTimeout(600);
await click('[data-row="equip"]');
await click('[data-home="dumbbell"]'); await click('[data-home="pullupbar"]'); await click('[data-home="bench"]');
await click('#eqSave'); await p.waitForTimeout(400);
await click('[data-a="no"]'); // keep the plan as it is
// make sure today has a session to swap
await p.evaluate(async () => { const st = await import('/js/store.js'); await st.set('plan', { ...st.get('plan'), [new Date().getDay()]: 'gym-pull' }); });
const planBefore = await p.evaluate(async () => JSON.stringify((await import('/js/store.js')).get('plan')));
await p.evaluate(() => (location.hash = '#/')); await p.waitForTimeout(800);
const today = async () => (await p.locator('.hero h2').first().textContent().catch(() => '—')).trim();
console.log('gym today:', await today(), '· switch shown:', await p.locator('#where').count());
await click('[data-where="home"]'); await p.waitForTimeout(800);
console.log('home today:', await today(), '· kicker:', (await p.locator('.hero .kicker').first().textContent().catch(() => '')).trim());
await shot('g4-home');
const mapped = await p.evaluate(async () => { const m = await import('/js/workouts.js'); const plan = (await import('/js/store.js')).get('plan'); return Object.values(plan).map((id) => `${id}→${m.placeFor(id)}`).join(' · '); });
console.log('plan at home:', mapped);
await click('[data-where="gym"]'); await p.waitForTimeout(800);
console.log('back at gym:', await today());
const planAfter = await p.evaluate(async () => JSON.stringify((await import('/js/store.js')).get('plan')));
console.log('plan unchanged:', planBefore === planAfter);
// the Gym filter on Workouts
await p.evaluate(() => (location.hash = '#/workouts')); await p.waitForTimeout(800);
await click('[data-f="gym"], .chip:has-text("Gym")'); await p.waitForTimeout(600);
console.log('gym filter:', await p.locator('.wk-card').count(), 'sessions');
await shot('g5-gym-filter');
// a new week: the plan rebuilds from what was done (pretend the plan was built last week)
const before = await p.evaluate(async () => JSON.stringify((await import('/js/store.js')).get('plan')));
await p.evaluate(async () => { const st = await import('/js/store.js'); await st.set('planWeek', '2000-1-3'); });
await p.reload(); await p.waitForTimeout(2500);
const after = await p.evaluate(async () => JSON.stringify((await import('/js/store.js')).get('plan')));
console.log('rebuilt for the new week:', before !== after, '· toast:', (await p.locator('.toast').allTextContents()).join(' | ').slice(0, 60));
await p.evaluate(() => (location.hash = '#/me')); await p.waitForTimeout(800);
console.log('weekly toggle:', await p.locator('[data-set="autoPlan"]').count());
console.log(errors.length ? errors.join('\n') : 'NO ERRORS');
await b.close();
