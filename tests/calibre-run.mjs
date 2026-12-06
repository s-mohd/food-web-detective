// يقود عارض Calibre الحقيقي بنقرات وضغطات مفاتيح عبر CDP ويحفظ لقطات
import fs from 'node:fs';
const list = await (await fetch('http://localhost:9333/json')).json();
const t = list.find(x => x.url.startsWith('clbr://'));
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pend = {};
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
await new Promise(r => ws.onopen = r);
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const wait = ms => new Promise(r => setTimeout(r, ms));
const log = [];
async function shot(n) { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('shots/reader/' + n + '.png', Buffer.from(s.result.data, 'base64')); log.push('📸 ' + n); }
async function key(k, code) { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, code: code || k, windowsVirtualKeyCode: { PageDown: 34, PageUp: 33, Escape: 27, ' ': 32 }[k] || 0 }); await wait(700); }
async function click(x, y) { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await wait(1500); }
async function bookEval(expr) {
  const tree = await send('Page.getFrameTree');
  const child = tree.result.frameTree.childFrames && tree.result.frameTree.childFrames[0].frame;
  const w = await send('Page.createIsolatedWorld', { frameId: child.id, worldName: 'probe' + Math.random() });
  const r = await send('Runtime.evaluate', { expression: expr, contextId: w.result.executionContextId, returnByValue: true, awaitPromise: true });
  return r.result.result && r.result.result.value;
}
async function frameOffset() {
  const r = await send('Runtime.evaluate', { expression: 'JSON.stringify(document.querySelector("iframe").getBoundingClientRect())', returnByValue: true });
  return JSON.parse(r.result.result.value);
}
// انقر رابطًا داخل صفحة الكتاب بحسب نصه
async function clickLink(text) {
  const box = await bookEval(`(() => { const a = [...document.querySelectorAll('a')].find(a => a.textContent.includes(${JSON.stringify(text)}) && a.getBoundingClientRect().width > 0 && a.getBoundingClientRect().left >= 0 && a.getBoundingClientRect().left < innerWidth); if (!a) return null; const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, href: a.getAttribute('href') }; })()`);
  if (!box) { log.push('✘ لم يُعثر على رابط ظاهر: ' + text); return null; }
  const off = await frameOffset();
  await click(off.x + box.x, off.y + box.y);
  log.push('🖱 نقر «' + text + '» → ' + box.href);
  return box;
}
const where = async () => bookEval('document.title + " | " + location.pathname.split("/").pop()');

async function clickVisible(text, maxPages = 8) {
  for (let i = 0; i < maxPages; i++) {
    const ok = await bookEval(`!![...document.querySelectorAll('a')].find(a => a.textContent.includes(${JSON.stringify(text)}) && a.getBoundingClientRect().left >= 0 && a.getBoundingClientRect().left < innerWidth && a.getBoundingClientRect().top >= 0 && a.getBoundingClientRect().bottom <= innerHeight)`);
    if (ok) return clickLink(text);
    await key('PageDown');
  }
  log.push('✘ لم يظهر: ' + text); return null;
}
const MODE = process.argv[2] || 'full';
if (MODE === 'full') {
  await key(' ');
  log.push('الصفحة عند الفتح: ' + await where());
}
await clickVisible('⌂ الفهرس');
log.push('بعد النقر: ' + await where());
await shot('r03-toc');
await clickVisible('الغلاف وبيانات الطالب والمقرر');
log.push('بعد النقر: ' + await where());
await shot('r00-cover');
await key('PageDown');
await shot('r02-cover-data');
await clickVisible('⌂ الفهرس');
const tocLinks = await bookEval(`[...document.querySelectorAll('#toc a')].map(a => a.getAttribute('href'))`);
log.push('روابط الفهرس: ' + (tocLinks || []).length);
await clickVisible('تقييم المعرفة الأولية');
log.push('بعد النقر: ' + await where());
await shot('r04-prior');
const before = fs.existsSync('/home/ubuntu/tools/opened-links.log') ? fs.readFileSync('/home/ubuntu/tools/opened-links.log', 'utf8') : '';
await clickVisible('الاختبار التشخيصي ↗');
await wait(3000);
await shot('r05-prior-quiz-link');
const after = fs.existsSync('/home/ubuntu/tools/opened-links.log') ? fs.readFileSync('/home/ubuntu/tools/opened-links.log', 'utf8') : '';
log.push('الرابط الخارجي سُلّم إلى المتصفح: ' + (after.length > before.length ? after.slice(before.length).trim() : 'لا'));
log.push('ما زلنا في: ' + await where());
await clickVisible('التالي ←');
log.push('بعد «التالي»: ' + await where());
await shot('r06-path-low');
await clickVisible('→ السابق');
log.push('بعد «السابق»: ' + await where());
await clickVisible('⌂ الفهرس');
await clickVisible('واجهة الهدف التعليمي ونشاط الواقع المعزز المشترك');
log.push('بعد النقر: ' + await where());
await shot('r07-hub');
for (let i = 0; i < 3; i++) await key('PageDown');
await shot('r08-hub-farm');
await clickVisible('⌂ الفهرس');
await clickVisible('التقويم النهائي');
log.push('بعد النقر: ' + await where());
await shot('r09-final');
await clickVisible('⌂ الفهرس');
await clickVisible('بيانات التكليف وتعريف بالمشروع');
log.push('بعد النقر: ' + await where());
const media = await bookEval(`(async () => { const r = {}; for (const sel of ['audio', 'video']) { const m = document.querySelector(sel); if (!m) { r[sel] = 'غير موجود'; continue; } m.muted = true; try { await m.play(); await new Promise(z => setTimeout(z, 2500)); r[sel] = 'يعمل: ' + m.currentTime.toFixed(1) + ' من ' + m.duration.toFixed(0) + ' ث'; m.pause(); } catch (e) { r[sel] = 'خطأ: ' + e.message; } } return r; })()`);
log.push('تشغيل الصوت داخل القارئ: ' + media.audio);
log.push('تشغيل الفيديو داخل القارئ: ' + media.video);
await bookEval(`document.querySelector('video').scrollIntoView()`); await wait(800);
await shot('r10-video');
fs.writeFileSync('shots/reader/log.txt', log.join('\n') + '\n');
console.log(log.join('\n'));
ws.close();
