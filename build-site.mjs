// يبني موقع الأنشطة في docs/ (جذر GitHub Pages) من site-src/ و src/
import fs from 'node:fs';
import path from 'node:path';

const R = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(R, 'docs');
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
const copyDir = (a, b) => {
  for (const f of fs.readdirSync(a, { withFileTypes: true })) {
    const s = path.join(a, f.name), d = path.join(b, f.name);
    if (f.isDirectory()) copyDir(s, d); else cp(s, d);
  }
};

fs.rmSync(OUT, { recursive: true, force: true });
copyDir(path.join(R, 'site-src'), OUT);

// حزمة الرسومات: {id: {vb, body}}
export function artBundle() {
  const dir = path.join(R, 'src/art'), art = {};
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.svg')).sort()) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    const vb = s.match(/viewBox="([^"]+)"/)[1];
    const body = s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
    art[f.replace('.svg', '')] = { vb, body };
  }
  return art;
}
const art = artBundle();
fs.writeFileSync(path.join(OUT, 'assets/art.js'), '/* رسومات أصلية أُنتجت للمشروع */\nwindow.FW_ART=' + JSON.stringify(art) + ';\n');
cp(path.join(R, 'src/data.js'), path.join(OUT, 'assets/data.js'));
cp(path.join(R, 'src/webdiagram.js'), path.join(OUT, 'assets/webdiagram.js'));
for (const f of fs.readdirSync(path.join(R, 'src/art'))) cp(path.join(R, 'src/art', f), path.join(OUT, 'assets/art', f));
for (const f of ['Tajawal-Regular.ttf', 'Tajawal-Bold.ttf', 'Tajawal-ExtraBold.ttf', 'BalooBhaijaan2.ttf', 'OFL-Tajawal.txt', 'OFL-Baloo.txt'])
  cp(path.join(R, 'fonts', f), path.join(OUT, 'assets/fonts', f));
// مكتبات الواقع المعزز (نسخ محلية حتى لا يعتمد النشاط على خوادم خارجية)
cp(path.join(R, 'node_modules/aframe/dist/aframe-v1.6.0.min.js'), path.join(OUT, 'assets/lib/aframe-v1.6.0.min.js'));
cp(path.join(R, 'node_modules/@ar-js-org/ar.js/aframe/build/aframe-ar.js'), path.join(OUT, 'assets/lib/aframe-ar.js'));
cp(path.join(R, 'node_modules/@ar-js-org/ar.js/LICENSE'), path.join(OUT, 'assets/lib/LICENSE-arjs.txt'));
cp(path.join(R, 'node_modules/aframe/LICENSE'), path.join(OUT, 'assets/lib/LICENSE-aframe.txt'));
cp(path.join(process.env.HOME, 'tools/camera_para.dat'), path.join(OUT, 'assets/lib/camera_para.dat'));
// صور الواقع المعزز (تولّدها tests/make-ar-assets.mjs) وملف النمط
if (fs.existsSync(path.join(R, 'src/ar'))) copyDir(path.join(R, 'src/ar'), path.join(OUT, 'assets/ar'));
cp(path.join(R, 'src/marker/marker.patt'), path.join(OUT, 'assets/ar/marker.patt'));
cp(path.join(R, 'src/marker/marker.png'), path.join(OUT, 'marker/marker.png'));
copyDir(path.join(R, 'src/audio'), path.join(OUT, 'assets/audio'));
copyDir(path.join(R, 'src/video'), path.join(OUT, 'assets/video'));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log('site built →', OUT);
