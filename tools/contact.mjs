// Screenshot of tools/contact.html for the given exercise ids. node tools/contact.mjs out.png id1,id2,...
import { chromium } from 'playwright';
const [out, ids] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 990, height: 400 } });
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`${process.env.BASE || 'http://localhost:8080'}/tools/contact.html?ids=${ids}&char=${process.env.CHAR || ""}`);
await p.waitForFunction(() => window.done, null, { timeout: 300000 });
await p.screenshot({ path: out, fullPage: true });
await b.close();
