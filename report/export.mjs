// يصدّر بيانات المحتوى JSON ويحوّل الشبكات إلى صور للتوثيق
import fs from 'node:fs';
import { chromium } from 'playwright';
import { FW, FWD, ctxRef } from '../book/content.mjs';
import { artBundle } from '../book/art.mjs';
const R = new URL('..', import.meta.url).pathname;
const art = artBundle(R); ctxRef.FW_ART = art;
const out = { QUIZ: FW.QUIZ, SKILLS: FW.SKILLS, PATHS: FW.PATHS, FINAL_CASES: FW.FINAL_CASES, OBJECTIVE: FW.OBJECTIVE, OPENING: FW.OPENING, SITE: FW.SITE,
  O: FW.O, LOW_CHECK: FW.LOW_CHECK, MID_CHECK: FW.MID_CHECK, HIGH_CHECK: FW.HIGH_CHECK, WEBS: FW.WEBS };
fs.writeFileSync(R + 'report/data.json', JSON.stringify(out));
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 });
await pg.goto('http://localhost:8419/index.html'); await pg.evaluate(() => document.fonts.ready);
const webs = { garden: [{}, 'شبكة الحديقة'], mid: [{ affected: { sparrow: 'كائن مشترك' } }, ''], desert: [{}, ''], farm: [{}, ''] };
for (const [w, [st]] of Object.entries(webs)) {
  await pg.evaluate(([w, st]) => { document.body.innerHTML = '<div id="x" style="width:820px;background:#fff;padding:10px">' + FWD.webSVG(w, st, { static: true }) + '</div>'; document.body.insertAdjacentHTML('beforeend', FWD.defs(Object.keys(FW_ART))); }, [w, st]);
  await pg.locator('#x').screenshot({ path: R + 'report/img/web-' + w + '.png' });
}
await b.close();
console.log('exported');
