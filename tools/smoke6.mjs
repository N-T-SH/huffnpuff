// The gym: onboarding with "I train at a gym", a 40-50 minute plan, gym sessions, and kit you switch off
// being swapped out. node tools/smoke6.mjs [base] [out]
import { chromium } from 'playwright';
const base = process.argv[2] || 'http://localhost:8080/';
const out = process.argv[3] || '.';
const errors = [];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true })).newPage();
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
console.log(errors.length ? errors.join('\n') : 'NO ERRORS');
await b.close();
