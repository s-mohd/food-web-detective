// يتحقق داخل Calibre من تشغيل الصوت والفيديو المضمّنين في الكتاب
import fs from 'node:fs';
const list = await (await fetch('http://localhost:9333/json')).json();
const t = list.find(x => x.url.startsWith('clbr://'));
const ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
await new Promise(r => ws.onopen = r);
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const wait = ms => new Promise(r => setTimeout(r, ms));
async function bookEval(expr) {
  const tree = await send('Page.getFrameTree'); const child = tree.result.frameTree.childFrames[0].frame;
  const w = await send('Page.createIsolatedWorld', { frameId: child.id, worldName: 'm' + Math.random() });
  const r = await send('Runtime.evaluate', { expression: expr, contextId: w.result.executionContextId, returnByValue: true, awaitPromise: true });
  return r.result.result && r.result.result.value;
}
for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
await wait(800);
// اذهب إلى قسم بيانات التكليف عبر الفهرس الداخلي للقارئ: نستعمل رابطًا من الصفحة الحالية
const res = await bookEval(`(async () => {
  const out = { page: document.title };
  const a = document.querySelector('audio'), v = document.querySelector('video');
  out.audioCan = new Audio().canPlayType('audio/mpeg'); out.videoCan = document.createElement('video').canPlayType('video/mp4; codecs="avc1.64001E, mp4a.40.2"');
  return out; })()`);
console.log(JSON.stringify(res));
ws.close();
