// يولّد ملف النمط (patt) وصورة بطاقة المحقّق الكاملة من src/marker/inner.svg بخوارزمية AR.js الرسمية
import { chromium } from 'playwright';
import fs from 'node:fs';
const R = new URL('..', import.meta.url).pathname;
const inner = fs.readFileSync(R + 'src/marker/inner.svg', 'utf8');
const enc = fs.readFileSync(process.env.HOME + '/tools/threex-arpatternfile.js', 'utf8');
const b = await chromium.launch(); const pg = await b.newPage();
await pg.setContent('<html><body></body></html>');
await pg.addScriptTag({ content: enc });
const out = await pg.evaluate(async (svg) => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const img = await load('data:image/svg+xml;base64,' + btoa(svg));
  const c = document.createElement('canvas'); c.width = c.height = 512; c.getContext('2d').drawImage(img, 0, 0, 512, 512);
  const innerImg = await load(c.toDataURL());
  const patt = THREEx.ArPatternFile.encodeImage(innerImg);
  // البطاقة: هامش أبيض + إطار أسود (نسبة النمط 0.5) + الصورة الداخلية
  const S = 1200, m = 100, M = S - 2 * m, k = document.createElement('canvas'); k.width = k.height = S;
  const g = k.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.fillStyle = '#000'; g.fillRect(m, m, M, M);
  g.drawImage(innerImg, m + M / 4, m + M / 4, M / 2, M / 2);
  return { patt, png: k.toDataURL('image/png') };
}, inner);
fs.writeFileSync(R + 'src/marker/marker.patt', out.patt);
fs.writeFileSync(R + 'src/marker/marker.png', Buffer.from(out.png.split(',')[1], 'base64'));
console.log('patt lines', out.patt.split('\n').length);
await b.close();
