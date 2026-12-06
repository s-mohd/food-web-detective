// يعرض صفحات الكتاب بعرض شاشة صغيرة ويتحقق من عدم وجود تمرير أفقي
import { chromium } from 'playwright';
const R = new URL('..', import.meta.url).pathname;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 360, height: 740 } });
const chapters = ['cover', 'project', 'lesson', 'goal', 'prior', 'path-low', 'path-mid', 'path-high', 'hub', 'final', 'plan', 'refs', 'teacher'];
let bad = 0;
for (const c of chapters) {
  await pg.goto('file://' + R + 'dist/epub/OEBPS/text/' + c + '.xhtml'); await pg.waitForTimeout(150);
  const r = await pg.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, imgs: [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src), noAlt: [...document.images].filter(i => !i.alt).length, svgNoLabel: [...document.querySelectorAll('svg.fw-web,svg.fw-chain,svg.mascot')].filter(s => !s.getAttribute('aria-label')).length, minFont: Math.min(...[...document.querySelectorAll('p,li,td')].map(e => parseFloat(getComputedStyle(e).fontSize))) }));
  const ok = r.over <= 1 && !r.imgs.length && !r.noAlt && !r.svgNoLabel;
  if (!ok) bad++;
  console.log((ok ? '✔ ' : '✘ ') + c, JSON.stringify(r));
  await pg.screenshot({ path: R + 'shots/book/' + c + '-360.png', fullPage: true });
}
console.log(bad ? bad + ' FAILED' : 'ALL BOOK PAGES OK');
await b.close();
