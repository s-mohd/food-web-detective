import { chromium } from 'playwright';
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 800 } });
await pg.goto('http://localhost:8419/index.html'); await pg.waitForTimeout(300);
const html = await pg.evaluate(() => ['garden','mid','desert','farm','quizA','quizB'].map(w => '<div class="diagram" style="margin:6px 0">' + FWD.webSVG(w) + '</div>').join('') + FWD.chainSVG(['grass','grasshopper','lizard'],[1,1]));
await pg.evaluate(h => { document.querySelector('main').innerHTML = h; document.querySelector('.actionbar').remove(); }, html);
await pg.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
