// يتصل بعارض Calibre عبر CDP: node tests/calibre-shot.mjs <name> [js-to-run-in-book-frame]
import { chromium } from 'playwright';
const [, , name = 'cal', js] = process.argv;
const b = await chromium.connectOverCDP('http://localhost:9333');
const pg = b.contexts()[0].pages().find(p => p.url().startsWith('clbr://'));
const frames = pg.frames().map(f => f.url());
const book = pg.frames().find(f => f !== pg.mainFrame() && /book/.test(f.url())) || pg.frames()[1];
if (js) { const r = await book.evaluate(js).catch(e => 'ERR ' + e.message); console.log('eval:', JSON.stringify(r)); await pg.waitForTimeout(1500); }
await pg.screenshot({ path: 'shots/reader/' + name + '.png' });
console.log(JSON.stringify({ frames, size: pg.viewportSize() }));
await b.close().catch(() => {});
