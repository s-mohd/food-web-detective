// عميل CDP بسيط لعارض Calibre (QtWebEngine): node tests/cdp.mjs <name> [expression]
import fs from 'node:fs';
const [, , name = 'cal', expr] = process.argv;
const list = await (await fetch('http://localhost:9333/json')).json();
const t = list.find(x => x.url.startsWith('clbr://'));
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pend = {};
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
await new Promise(r => ws.onopen = r);
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
export { send };
if (expr) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  console.log('eval:', JSON.stringify(r.result && (r.result.result ? r.result.result.value : r.result)));
  await new Promise(r => setTimeout(r, 1800));
}
const s = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync('shots/reader/' + name + '.png', Buffer.from(s.result.data, 'base64'));
console.log('saved', name);
ws.close();
