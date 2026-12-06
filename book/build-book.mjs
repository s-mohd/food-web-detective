// يبني الكتاب الإلكتروني EPUB3: node book/build-book.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import QRCode from 'qrcode';
import { chromium } from 'playwright';
import { BODY, CHAPTERS, nav, qrs, FW, FWD, ctxRef, TB, SITE, MEDIA } from './content.mjs';
import { artBundle } from './art.mjs';

const R = path.resolve(new URL('..', import.meta.url).pathname);
const OUT = R + '/dist/epub', OE = OUT + '/OEBPS';
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['META-INF', 'OEBPS/text', 'OEBPS/css', 'OEBPS/fonts', 'OEBPS/images']) fs.mkdirSync(OUT + '/' + d, { recursive: true });
const art = artBundle(R); ctxRef.FW_ART = art;

const CSS = fs.readFileSync(R + '/book/book.css', 'utf8');
fs.writeFileSync(OE + '/css/book.css', CSS);
const FONTS = ['Tajawal-Regular.ttf', 'Tajawal-Bold.ttf', 'Tajawal-ExtraBold.ttf', 'BalooBhaijaan2.ttf'];
for (const f of FONTS) fs.copyFileSync(R + '/fonts/' + f, OE + '/fonts/' + f);
fs.copyFileSync(R + '/src/marker/marker.png', OE + '/images/marker.png');
for (const im of (TB && TB.images) || []) fs.copyFileSync(R + '/textbook/' + im.file, OE + '/images/' + im.file);

// ---------- الفصول ----------
const svgFiles = new Set();
for (const ch of CHAPTERS) {
  let body = BODY[ch.id]();
  const used = [...new Set([...body.matchAll(/#art-([a-z-]+)/g)].map(m => m[1]))].filter(id => art[id]);
  const defs = used.length ? '<svg xmlns="http://www.w3.org/2000/svg" class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
    used.map(id => `<symbol id="art-${id}" viewBox="${art[id].vb}">${art[id].body}</symbol>`).join('') + '</defs></svg>' : '';
  let html = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xmlns:xlink="http://www.w3.org/1999/xlink" xml:lang="ar" lang="ar" dir="rtl">
<head><meta charset="UTF-8"/><title>${FWD.esc(ch.title)}</title><link rel="stylesheet" type="text/css" href="../css/book.css"/></head>
<body class="ch-${ch.id}" epub:type="bodymatter">
${defs}
${ch.id === 'cover' ? '' : nav(ch.id, 'top')}
<main>${body}</main>
${nav(ch.id, 'bottom')}
</body></html>`;
  html = html.replace(/<use href="/g, '<use xlink:href="').replace(/<br>/g, '<br/>').replace(/&nbsp;/g, '&#160;');
  if (/<svg/.test(html)) svgFiles.add(ch.id);
  fs.writeFileSync(OE + '/text/' + ch.id + '.xhtml', html);
}

// ---------- الصوت والفيديو ----------
for (const m of MEDIA) { fs.mkdirSync(path.dirname(OE + '/media/' + m), { recursive: true }); fs.copyFileSync(R + '/src/' + m, OE + '/media/' + m); }
// ---------- رموز QR ----------
for (const [url, file] of Object.entries(qrs)) {
  const svg = await QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#24323b', light: '#ffffff' } });
  fs.writeFileSync(OE + '/images/' + file, svg);
}

// ---------- الغلاف ----------
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 800, height: 1200 }, deviceScaleFactor: 2 });
await pg.goto('file://' + R + '/book/cover.html');
await pg.evaluate(([defs, webHtml]) => { document.getElementById('defs').innerHTML = defs; document.getElementById('web').innerHTML = webHtml; },
  [FWD.defs(Object.keys(art)), FWD.webSVG('farm', {}, { static: true })]);
await pg.evaluate(() => document.fonts.ready);
await pg.waitForTimeout(300);
await pg.screenshot({ path: OE + '/images/cover.jpg', type: 'jpeg', quality: 86 });
await b.close();

// ---------- فهرس التنقل ----------
fs.writeFileSync(OE + '/nav.xhtml', `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="ar" lang="ar" dir="rtl">
<head><meta charset="UTF-8"/><title>الفهرس</title><link rel="stylesheet" type="text/css" href="css/book.css"/></head>
<body><main>
<nav epub:type="toc" id="toc"><h1>الفهرس</h1><ol>
${CHAPTERS.map(c => `<li><a href="text/${c.id}.xhtml">${FWD.esc(c.title)}</a></li>`).join('\n')}
</ol></nav>
<nav epub:type="landmarks" hidden=""><h2>معالم الكتاب</h2><ol>
<li><a epub:type="cover" href="text/cover.xhtml">الغلاف</a></li>
<li><a epub:type="toc" href="text/goal.xhtml#toc">الفهرس</a></li>
<li><a epub:type="bodymatter" href="text/project.xhtml">بداية المحتوى</a></li>
</ol></nav>
</main></body></html>`);

// ---------- ملف الحزمة ----------
const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const items = [
  '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
  '<item id="css" href="css/book.css" media-type="text/css"/>',
  ...FONTS.map((f, i) => `<item id="font${i}" href="fonts/${f}" media-type="font/ttf"/>`),
  '<item id="cover-image" href="images/cover.jpg" media-type="image/jpeg" properties="cover-image"/>',
  '<item id="marker" href="images/marker.png" media-type="image/png"/>',
  ...((TB && TB.images) || []).map((im, i) => `<item id="lesson-img${i}" href="images/${im.file}" media-type="image/jpeg"/>`),
  ...[...MEDIA].map((m, i) => `<item id="media${i}" href="media/${m}" media-type="${m.endsWith('.mp3') ? 'audio/mpeg' : m.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg'}"/>`),
  ...Object.values(qrs).map(f => `<item id="${f.replace('.svg', '')}" href="images/${f}" media-type="image/svg+xml"/>`),
  ...CHAPTERS.map(c => `<item id="${c.id}" href="text/${c.id}.xhtml" media-type="application/xhtml+xml"${svgFiles.has(c.id) ? ' properties="svg"' : ''}/>`),
];
fs.writeFileSync(OE + '/content.opf', `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="ar" dir="rtl">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:identifier id="bookid">urn:uuid:5b0e7c1e-4a19-4d6b-9f0e-7a4190000419</dc:identifier>
  <dc:title>محقّق الشبكة الغذائية</dc:title>
  <dc:language>ar</dc:language>
  <dc:creator>طالب مقرر TCIT419</dc:creator>
  <dc:subject>العلوم — الصف الثالث — السلاسل والشبكات الغذائية</dc:subject>
  <dc:description>كتاب إلكتروني تفاعلي متمايز بثلاثة مسارات ونشاط واقع معزز وتقويم نهائي.</dc:description>
  <dc:publisher>مقرر تكنولوجيا التعليم الإبداعية TCIT419</dc:publisher>
  <meta property="dcterms:modified">${now}</meta>
  <meta property="schema:accessMode">textual</meta>
  <meta property="schema:accessMode">visual</meta>
  <meta property="schema:accessModeSufficient">textual,visual</meta>
  <meta property="schema:accessibilityFeature">alternativeText</meta>
  <meta property="schema:accessibilityFeature">tableOfContents</meta>
  <meta property="schema:accessibilityFeature">readingOrder</meta>
  <meta property="schema:accessibilityHazard">none</meta>
  <meta property="schema:accessibilitySummary">نصوص عربية قابلة للتكبير، ونص بديل للرسوم، ومسارات مميّزة بالاسم والرمز إضافة إلى اللون.</meta>
</metadata>
<manifest>
  ${items.join('\n  ')}
</manifest>
<spine page-progression-direction="rtl">
  ${CHAPTERS.map(c => `<itemref idref="${c.id}"/>`).join('\n  ')}
</spine>
</package>`);
fs.writeFileSync(OUT + '/META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
fs.writeFileSync(OUT + '/mimetype', 'application/epub+zip');

const EPUB = R + '/dist/محقق-الشبكة-الغذائية.epub';
fs.rmSync(EPUB, { force: true });
execSync(`python3 "${R}/book/pack.py" "${OUT}" "${EPUB}"`);
console.log('EPUB →', EPUB, (fs.statSync(EPUB).size / 1024).toFixed(0) + ' KB', 'QR:', Object.keys(qrs).length);
void SITE; void FW;
