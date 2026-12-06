import { chromium } from 'playwright';
const R = new URL('..', import.meta.url).pathname;
const feed = process.env.FEED || 'fake-marker-portrait.y4m';
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + R + 'tests/' + feed, '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, permissions: ['camera'] });
const pg = await ctx.newPage();
await pg.goto('http://localhost:8419/assets/ar-frame.html', { waitUntil: 'networkidle' });
await pg.waitForTimeout(6000);
console.log(JSON.stringify(await pg.evaluate(() => {
  const v = document.querySelector('video'), c = document.querySelector('canvas');
  return { body: document.body.getAttribute('style'), video: v && v.getAttribute('style'), vw: v && v.videoWidth, vh: v && v.videoHeight, canvas: c && c.getAttribute('style'), cw: c && c.width, ch: c && c.height, mk: document.querySelector('a-marker').object3D.visible };
}), null, 1));
await pg.screenshot({ path: R + 'shots/dev/frame.png' });
await b.close();
