// يحوّل بطاقات الكائنات والشارات إلى صور PNG شفافة لنشاطي الواقع المعزز (A-Frame لا يشكّل الحروف العربية)
import { chromium } from 'playwright';
import fs from 'node:fs';
const R = new URL('..', import.meta.url).pathname;
const OUT = R + 'src/ar/'; fs.mkdirSync(OUT + 'cards', { recursive: true });
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 800, height: 800 } });
await pg.goto('http://localhost:8419/index.html', { waitUntil: 'networkidle' });
await pg.evaluate(() => document.fonts.ready);
const ids = ['grass', 'wheat', 'palm', 'grasshopper', 'mouse', 'sparrow', 'chicken', 'cat', 'fox', 'falcon'];
const badges = { lost: ['↓ قلّ العدد', '#d9493b'], one: ['مصدر غذاء يقلّ', '#b5520c'], only: ['الغذاء الوحيد يقلّ', '#8f2d1f'], shared: ['كائن مشترك', '#2b7fd0'] };
await pg.evaluate(() => { document.body.innerHTML = '<div id="s" style="display:inline-block;background:transparent"></div>'; document.body.style.background = 'transparent'; document.body.insertAdjacentHTML('beforeend', FWD.defs(Object.keys(FW_ART))); });
async function snap(html, file) {
  await pg.evaluate(h => { document.getElementById('s').innerHTML = h; }, html);
  await pg.locator('#s svg').screenshot({ path: file, omitBackground: true });
}
for (const id of ids) await snap(await pg.evaluate(i => FWD.cardSVG(i), id), OUT + 'cards/' + id + '.png');
for (const [k, [t, c]] of Object.entries(badges)) await snap(await pg.evaluate(([t, c]) => FWD.badgeSVG(t, c), [t, c]), OUT + 'badge-' + k + '.png');
console.log(fs.readdirSync(OUT + 'cards').length, 'cards');
await b.close();
