// اختبار الواقع المعزز بكاميرا وهمية: node tests/ar-test.mjs <page> <out-prefix>
import { chromium } from 'playwright';
const [, , page = 'mid/index.html', out = 'shots/dev/ar', vw = '390', vh = '844'] = process.argv;
const R = new URL('..', import.meta.url).pathname;
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + R + 'tests/' + (process.env.FEED || 'fake-marker.y4m'), '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: +vw, height: +vh }, deviceScaleFactor: 1, permissions: ['camera'] });
const pg = await ctx.newPage();
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto((process.env.BASE || 'http://localhost:8419/') + page, { waitUntil: 'networkidle' });
await pg.click('#ar-start');
const found = await pg.waitForFunction(() => document.getElementById('ar-status').textContent.includes('وجدت'), null, { timeout: 30000 }).then(() => true).catch(() => false);
await pg.waitForTimeout(1500);
const info = await pg.evaluate(() => { const d = document.querySelector('#ar-host iframe').contentWindow.document;
  return { status: document.getElementById('ar-status').textContent, visible: d.querySelector('#fw-marker').object3D.visible, cards: d.querySelectorAll('#fw-world .fw-card').length, badges: d.querySelectorAll('#fw-world .fw-badge').length, arrows: d.querySelectorAll('#fw-world .fw-arrow').length }; });
await pg.screenshot({ path: out + '-1.png' });
console.log(JSON.stringify({ found, ...info, errs }));
if (page.includes('shared')) {
  await pg.click('#chips .chip[data-id="mouse"]'); await pg.waitForTimeout(800);
  await pg.screenshot({ path: out + '-explore.png' });
  await pg.click('#chips .chip[data-id="wheat"]'); await pg.click('#action');
  await pg.click('#chips .chip[data-id="fox"]'); await pg.click('#reveal'); await pg.waitForTimeout(1200);
  const d = () => pg.evaluate(() => { const x = document.querySelector('#ar-host iframe').contentWindow.document; return { badges: x.querySelectorAll('#fw-world .fw-badge').length, energy: x.querySelectorAll('#fw-world .fw-energy').length }; });
  console.log('practice reveal in AR', JSON.stringify(await d()));
  await pg.screenshot({ path: out + '-reveal.png' });
}
// اضغط علاقة وتحقق من ظهور كرة الطاقة في المشهد
const rel = await pg.$('#relations .relbtn');
if (rel) { await rel.click(); await pg.waitForTimeout(900); await pg.screenshot({ path: out + '-2.png' });
  console.log('energy balls', await pg.evaluate(() => document.querySelector('#ar-host iframe').contentWindow.document.querySelectorAll('#fw-world .fw-energy').length)); }
await b.close();
