// يصنع فيديو «كيف تنتقل الطاقة في الشبكة الغذائية؟» من مشاهد متحركة + السرد الصوتي
import { chromium } from 'playwright';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const R = new URL('..', import.meta.url).pathname;
const FF = process.argv[2];
const N = JSON.parse(fs.readFileSync(R + 'src/narration.json', 'utf8'));
const FPS = 12, PAD = 0.6, W = 960, H = 540;
const dur = id => { const o = (() => { try { execFileSync(FF, ['-i', R + 'src/audio/' + id + '.mp3'], { stdio: 'pipe' }); } catch (e) { return String(e.stderr); } })(); const m = o.match(/Duration: (\d+):(\d+):([\d.]+)/); return +m[1] * 3600 + +m[2] * 60 + +m[3]; };
const TMP = R + 'dist/video-frames/'; fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
await pg.goto('http://localhost:8419/index.html'); await pg.evaluate(() => document.fonts.ready);
await pg.evaluate(([W, H]) => {
  document.body.innerHTML = `<div id="v" style="position:fixed;inset:0;width:${W}px;height:${H}px;background:linear-gradient(170deg,#fff7e6,#e9f6e4);font-family:Tajawal;direction:rtl;overflow:hidden">
    <div style="position:absolute;top:14px;right:24px;left:24px;display:flex;align-items:center;gap:12px"><span style="background:#1e6b47;color:#fff;font:800 28px &quot;Baloo Bhaijaan 2&quot;,Tajawal;padding:4px 18px;border-radius:14px">كيف تنتقل الطاقة في الشبكة الغذائية؟</span></div>
    <svg viewBox="0 0 160 160" style="position:absolute;left:10px;top:70px;width:160px;height:160px"><use href="#art-mascot-magnifier"/></svg>
    <div id="d" style="position:absolute;right:20px;top:62px;width:760px;height:350px;display:flex;align-items:center;justify-content:center"></div>
    <div id="c" style="position:absolute;bottom:16px;right:24px;left:24px;min-height:92px;background:rgba(36,50,59,.9);color:#fff;font:700 25px/1.6 Tajawal;padding:10px 18px;border-radius:16px;display:flex;align-items:center"></div></div>`;
  document.body.insertAdjacentHTML('beforeend', FWD.defs(Object.keys(FW_ART)));
  document.querySelectorAll('.topbar,.actionbar').forEach(e => e.remove());
}, [W, H]);
const webNodes = { grass: [300, 600], wheat: [780, 600], grasshopper: [300, 300], lizard: [60, 0], sparrow: [620, 0] };
const webEdges = [['grass', 'grasshopper'], ['grasshopper', 'lizard'], ['grasshopper', 'sparrow'], ['wheat', 'sparrow']];
const scenes = {
  v1: `FWD.chainSVG(['sun','grass'],[1],{state:{hi:{0:1},affected:{grass:'المُنتِج'}}})`,
  v2: `FWD.chainSVG(['grass','grasshopper'],[1],{state:{hi:{0:1}}})`,
  v3: `FWD.chainSVG(['grass','grasshopper','lizard'],[1,1],{state:{hi:{0:1,1:1}}})`,
  v4: `FWD.webSVG({title:'شبكة',nodes:${JSON.stringify(webNodes)},edges:${JSON.stringify(webEdges)}},{hi:{'grasshopper>sparrow':{},'wheat>sparrow':{}},affected:{sparrow:'كائن مشترك'}})`,
  v5: `FWD.webSVG({title:'شبكة',nodes:${JSON.stringify(webNodes)},edges:${JSON.stringify(webEdges)}},{lost:'grasshopper',hi:{'grasshopper>lizard':{color:'#d9493b',halo:'#f6b3a8'},'grasshopper>sparrow':{color:'#d9493b',halo:'#f6b3a8'}},affected:{lizard:'الغذاء الوحيد يقلّ',sparrow:'مصدر غذاء يقلّ'}})`,
};
let k = 0;
for (const s of N.video) {
  const d = dur(s.id) + PAD, n = Math.ceil(d * FPS);
  await pg.evaluate(([html, cap]) => {
    const el = document.getElementById('d'); el.innerHTML = eval(html);
    const svg = el.querySelector('svg'); svg.style.maxWidth = '100%'; svg.style.maxHeight = '100%'; svg.style.width = 'auto'; svg.style.height = '100%';
    svg.pauseAnimations(); document.getElementById('c').textContent = cap;
  }, [scenes[s.id], s.text]);
  for (let f = 0; f < n; f++) {
    await pg.evaluate(([t, o]) => { const svg = document.querySelector('#d svg'); svg.setCurrentTime(t); svg.style.opacity = o; }, [f / FPS, Math.min(1, f / 5)]);
    await pg.screenshot({ path: TMP + String(k++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 88 });
  }
  console.log(s.id, d.toFixed(1) + 's', n, 'frames');
}
await b.close();
// الصوت: المقاطع متتالية مع صمت قصير بعد كل مقطع
const ins = N.video.flatMap(s => ['-i', R + 'src/audio/' + s.id + '.mp3']);
const filt = N.video.map((s, i) => `[${i}]apad=pad_dur=${PAD}[a${i}]`).join(';') + ';' + N.video.map((s, i) => `[a${i}]`).join('') + `concat=n=${N.video.length}:v=0:a=1[a]`;
execFileSync(FF, ['-y', ...ins, '-filter_complex', filt, '-map', '[a]', '-ac', '1', '-ar', '24000', R + 'dist/video-audio.m4a'], { stdio: 'ignore' });
fs.mkdirSync(R + 'src/video', { recursive: true });
execFileSync(FF, ['-y', '-framerate', String(FPS), '-i', TMP + '%05d.jpg', '-i', R + 'dist/video-audio.m4a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-vf', 'scale=854:480', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', '-shortest', R + 'src/video/energy-flow.mp4'], { stdio: 'ignore' });
fs.copyFileSync(TMP + '00030.jpg', R + 'src/video/poster.jpg');
console.log('video', (fs.statSync(R + 'src/video/energy-flow.mp4').size / 1024).toFixed(0) + ' KB');
