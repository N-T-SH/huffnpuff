// Editing a workout mid-session from the overview: swipe a move away (and undo), hold and drag one to a
// new place, add a cool-down. node tools/smoke7.mjs [base] [out]
import { chromium } from 'playwright';
const base = process.argv[2] || 'http://localhost:8080/';
const out = process.argv[3] || '.';
const errors = [];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 412, height: 860 } })).newPage();
await p.addInitScript(() => { if ('speechSynthesis' in window) speechSynthesis.speak = () => {}; });
p.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' && !/GL Driver/.test(m.text())) errors.push('console: ' + m.text()); });
const click = async (sel) => { await p.locator(sel).first().click(); await p.waitForTimeout(300); };
await p.goto(base); await p.waitForTimeout(500);
for (let i = 0; i < 3; i++) await click('[data-next]');
await click('[data-goal="strength"]'); await click('[data-level="intermediate"]'); await click('#eqGym');
for (let i = 0; i < 4; i++) await click('[data-next]');
await click('[data-finish]');
await p.evaluate(() => (location.hash = '#/workout/gym-push')); await p.waitForTimeout(800);
await click('#start'); await p.waitForTimeout(4500);
const names = async () => (await p.locator('#ovList .ov-row .li-title').allTextContents()).map((t) => t.replace(/^\W+/, '').trim());
const steps = () => p.evaluate(async () => (await import('/js/store.js')).get('active').steps.filter((s) => s.kind === 'set' || s.kind === 'work').map((s) => s.ex));
await click('#ovw'); await p.waitForTimeout(800);
console.log('overview:', (await names()).join(' > '));
// swipe the 4th move (shoulder press) away
const row = async (n) => (await p.locator('#ovList .ov-row').nth(n).boundingBox());
let r = await row(3);
await p.mouse.move(r.x + r.width * 0.7, r.y + r.height / 2); await p.mouse.down();
await p.mouse.move(r.x + r.width * 0.3, r.y + r.height / 2, { steps: 6 }); await p.mouse.move(r.x + 10, r.y + r.height / 2, { steps: 6 }); await p.mouse.up();
await p.waitForTimeout(700);
console.log('after swipe:', (await names()).join(' > '));
console.log('plan steps:', (await steps()).join(', '));
await click('.toast-btn'); await p.waitForTimeout(500);
console.log('after undo:', (await names()).join(' > '));
// hold the last move and drag it above the 3rd
r = await row(4); const t = await row(2);
await p.mouse.move(r.x + 60, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(600);
await p.mouse.move(r.x + 60, t.y + 10, { steps: 12 }); await p.waitForTimeout(200); await p.mouse.up();
await p.waitForTimeout(600);
console.log('after drag:', (await names()).join(' > '));
console.log('plan steps:', (await steps()).join(', '));
await click('#addCool'); await p.waitForTimeout(600);
console.log('after cool-down:', (await names()).join(' > '));
await p.screenshot({ path: `${out}/e1.png` });
console.log('last steps:', (await steps()).slice(-4).join(', '));
console.log(errors.length ? errors.join('\n') : 'NO ERRORS');
await b.close();
