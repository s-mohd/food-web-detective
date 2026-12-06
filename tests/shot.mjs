// لقطة سريعة: node tests/shot.mjs <path> <out.png> [width] [fullPage]
import { chromium } from 'playwright';
const [, , p, out, w = '390', full = '1'] = process.argv;
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: +w, height: 844 }, deviceScaleFactor: 1 });
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await pg.goto('http://localhost:8419/' + p, { waitUntil: 'networkidle' });
await pg.waitForTimeout(400);
await pg.screenshot({ path: out, fullPage: full === '1' });
console.log(out, errs.length ? 'ERRORS: ' + errs.join(' | ') : 'no errors');
await b.close();
