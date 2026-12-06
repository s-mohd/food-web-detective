// اختبار نقر شامل للموقع: node tests/site-test.mjs [baseURL]
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.argv[2] || 'http://localhost:8419/';
const R = new URL('..', import.meta.url).pathname;
const SHOTS = R + (process.env.SHOTS || 'shots/test/'); fs.mkdirSync(SHOTS, { recursive: true });
const results = []; let failed = 0;
function ok(name, cond, extra = '') { results.push((cond ? '✔ ' : '✘ ') + name + (extra ? ' — ' + extra : '')); if (!cond) failed++; }

const browser = await chromium.launch();
async function page(width = 390, height = 844) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: width < 900 });
  const pg = await ctx.newPage();
  pg.errs = [];
  pg.on('pageerror', e => pg.errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error') pg.errs.push(m.text()); });
  return pg;
}
const shot = (pg, n, full = false) => pg.screenshot({ path: SHOTS + n + '.png', fullPage: full });

// ---------- ١. الاختبار التشخيصي وحدود التوجيه ----------
async function runQuiz(nCorrect, width = 390, shotName) {
  const pg = await page(width);
  await pg.goto(BASE + 'quiz/index.html');
  const Q = await pg.evaluate(() => FW.QUIZ.map(q => q.ok));
  ok('الاختبار يضم ٢٠ سؤالًا', Q.length === 20);
  await pg.click('#start');
  ok('زر «التالي» معطّل قبل الاختيار', await pg.isDisabled('#next'));
  for (let i = 0; i < 20; i++) {
    const pick = i < nCorrect ? Q[i] : (Q[i] + 1) % 4;
    await pg.click(`#qbox .opt[data-k="${pick}"]`);
    if (i === 1 && nCorrect === 25 / 5) { // جرّب «السابق» ثم عد
      await pg.click('#prev');
      ok('«السابق» يحفظ الإجابة', await pg.$eval('#qbox .opt.sel', e => e.dataset.k) == Q[0]);
      await pg.click('#next');
    }
    if (shotName && i === 12) await shot(pg, shotName + '-q13');
    if (shotName && i === 17) await shot(pg, shotName + '-q18');
    await pg.click('#next');
  }
  const score = await pg.$eval('#score', e => e.textContent);
  const route = await pg.$eval('#route', e => e.dataset.route);
  if (shotName) await shot(pg, shotName + '-result', true);
  const links = await pg.$$eval('#result .pathcard', as => as.map(a => a.getAttribute('href')));
  await pg.click('#start');
  await pg.waitForLoadState();
  const landed = pg.url();
  const errs = pg.errs;
  await pg.context().close();
  return { score, route, links, landed, errs };
}
const expect = { 4: ['٢٠', 'low'], 5: ['٢٥', 'mid'], 15: ['٧٥', 'mid'], 16: ['٨٠', 'high'] };
for (const n of [4, 5, 15, 16]) {
  const r = await runQuiz(n, 390, n === 16 ? 'quiz-80' : n === 4 ? 'quiz-20' : null);
  ok(`الدرجة ${expect[n][0]} → ${expect[n][1]}`, r.score.startsWith(expect[n][0]) && r.route === expect[n][1], r.score + ' / ' + r.route);
  ok(`روابط المسارات الثلاثة ظاهرة في النتيجة (${expect[n][0]})`, r.links.length === 3);
  ok(`زر الانتقال يفتح ${expect[n][1]}`, r.landed.includes('/' + expect[n][1] + '/'), r.landed);
  ok('لا أخطاء في الصفحة (الاختبار)', r.errs.length === 0, r.errs.join('|'));
}

// ---------- ٢. الواجهة الرئيسية ----------
for (const w of [360, 768, 1280]) {
  const pg = await page(w, w < 900 ? 800 : 900);
  await pg.goto(BASE + 'index.html');
  await pg.click('#reveal');
  ok(`الواجهة (${w}): كشف أسهم الجراد`, (await pg.textContent('#reveal-fb')).includes('السحلية'));
  const hi = await pg.$$eval('#garden .fw-edge.is-hi', e => e.map(x => x.dataset.edge));
  ok(`الواجهة (${w}): السهمان الخارجان من الجراد فقط`, hi.sort().join() === 'grasshopper>lizard,grasshopper>sparrow', hi.join());
  const sw = await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  ok(`الواجهة (${w}): لا تمرير أفقي`, sw);
  await shot(pg, 'hub-' + w, true);
  for (const nav of ['home', 'paths']) ok(`الواجهة (${w}): زر الشريط ${nav} موجود`, !!(await pg.$(`.topbar a[data-nav="${nav}"]`)));
  ok('لا أخطاء (الواجهة)', pg.errs.length === 0, pg.errs.join('|'));
  await pg.context().close();
}

// ---------- ٣. المسار المنخفض ----------
{
  const pg = await page(390);
  await pg.goto(BASE + 'low/index.html');
  await pg.click('summary');
  const rounds = await pg.evaluate(() => FW.LOW_ROUNDS.map(r => r.chain));
  for (let r = 0; r < rounds.length; r++) {
    const c = rounds[r];
    if (r === 0) {
      // خطأ مقصود: ترتيب معكوس
      for (const id of [c[2], c[1], c[0]]) await pg.click(`#pool [data-card="${id}"]`);
      await pg.click('[data-arrow="0"]'); await pg.click('[data-arrow="1"]');
      await pg.click('#action');
      const fb = await pg.textContent('#fb');
      ok('المنخفض: التلميح «حدّد أولًا من يأكل من» عند الخطأ', fb.includes('حدّد أولًا من يأكل من'));
      await shot(pg, 'low-hint');
      for (let i = 0; i < 3; i++) await pg.click('#board .slot.filled');
    }
    for (const id of c) await pg.click(`#pool [data-card="${id}"]`);
    // اضبط الأسهم: نقرة واحدة تعطي ← (صحيح)؛ في الجولة الأولى نقلب أحدها خطأً أولًا
    for (const a of [0, 1]) { const t = await pg.textContent(`[data-arrow="${a}"]`); if (t.trim() !== '←') await pg.click(`[data-arrow="${a}"]`); }
    if (r === 0) {
      await pg.click('[data-arrow="1"]'); // يصبح →
      await pg.click('#action');
      ok('المنخفض: رسالة اتجاه السهم', (await pg.textContent('#fb')).includes('اتجاه السهم'));
      await pg.click('[data-arrow="1"]');
    }
    const before = await pg.evaluate(() => document.activeElement && document.activeElement.dataset.arrow);
    ok('المنخفض: التركيز يبقى على زر السهم بعد النقر', r !== 0 || before === '1', String(before));
    await pg.click('#action');
    ok(`المنخفض: الجولة ${r + 1} صحيحة`, (await pg.textContent('#fb')).includes('أحسنت'));
    if (r === 0) await shot(pg, 'low-success');
    await pg.click('#action');
  }
  // التقويم القصير: خطأ ثم صواب في السؤال الأول
  const CH = await pg.evaluate(() => FW.LOW_CHECK.map(q => q.ok));
  for (let q = 0; q < CH.length; q++) {
    if (q === 0) {
      await pg.click(`#check [data-q="0"] .opt >> nth=${(CH[0] + 1) % 3}`);
      ok('المنخفض: تغذية راجعة تشرح سبب الخطأ والخطوة التالية', (await pg.textContent('#check [data-q="0"] .fbx')).includes('الخطوة التالية'));
    }
    await pg.click(`#check [data-q="${q}"] .opt >> nth=${CH[q]}`);
  }
  await shot(pg, 'low-check', true);
  await pg.click('#action');
  ok('المنخفض: شاشة الإنهاء وروابط المسارات', await pg.isVisible('#done') && (await pg.$$('#done .pathcard')).length === 3);
  await pg.click('#action'); await pg.waitForLoadState();
  ok('المنخفض: ينتقل إلى النشاط المشترك', pg.url().includes('/shared/'));
  ok('لا أخطاء (المنخفض)', pg.errs.length === 0, pg.errs.join('|'));
  await pg.context().close();
}

// ---------- ٤. المسار المتوسط (النسخة المصوّرة) ----------
{
  const pg = await page(390);
  await pg.goto(BASE + 'mid/index.html');
  ok('المتوسط: «التالي» معطّل قبل التتبّع', await pg.isDisabled('#action'));
  for (let s = 0; s < 2; s++) {
    const n = (await pg.$$('#relations .relbtn')).length;
    for (let k = 0; k < n; k++) await pg.click(`#relations .relbtn >> nth=${k}`);
    if (s === 0) { ok('المتوسط: جملة التتبّع', (await pg.textContent('#step-fb')).includes('السهم يبدأ من')); await shot(pg, 'mid-trace', true); }
    await pg.click('#action');
  }
  ok('المتوسط: السلسلتان منفصلتان قبل الدمج', (await pg.$$('#stage2d svg.fw-chain')).length === 2);
  await pg.click('#merge');
  ok('المتوسط: الشبكة بعد الدمج', (await pg.$$('#stage2d svg.fw-web')).length === 1 && (await pg.textContent('#stage2d')).includes('كائن مشترك'));
  await pg.click('#relations .relbtn >> text=جراد ← عصفور');
  ok('المتوسط: يلزم تتبّع السهمين الداخلين', await pg.isDisabled('#action'));
  await pg.click('#relations .relbtn >> text=قمح ← عصفور');
  await shot(pg, 'mid-merged', true);
  await pg.click('#action');
  const CH = await pg.evaluate(() => FW.MID_CHECK.map(q => q.ok));
  for (let q = 0; q < CH.length; q++) await pg.click(`#check [data-q="${q}"] .opt >> nth=${CH[q]}`);
  await pg.click('#action');
  ok('المتوسط: شاشة الإنهاء', await pg.isVisible('#done'));
  ok('لا أخطاء (المتوسط)', pg.errs.length === 0, pg.errs.join('|'));
  await pg.context().close();
}

// ---------- ٥. المسار المرتفع ----------
{
  const pg = await page(390);
  await pg.goto(BASE + 'high/index.html');
  ok('المرتفع: قائمة المسارات مخفية قبل المهمة ١', (await pg.textContent('#m-paths')).trim() === '؟');
  await pg.click('#mq .opt >> nth=2');
  ok('المرتفع: المهمة ١ (٤ مسارات)', (await pg.textContent('#mq')).includes('صحيح'));
  ok('المرتفع: العدّاد بعد المهمة ١', (await pg.textContent('#m-paths')).includes('٤ من ٤'));
  await pg.click('#action');
  ok('المرتفع: السؤال مخفي حتى يُعطَّل العصفور', !(await pg.isVisible('#mq')));
  await pg.click('#sim .fw-node[data-node="sparrow"]');
  ok('المرتفع: تعطيل العصفور يترك مسارين', (await pg.textContent('#m-paths')).includes('٢ من ٤'));
  ok('المرتفع: مصادر الصقر ٢ من ٣', (await pg.textContent('#m-src')).includes('٢ من ٣'));
  await shot(pg, 'high-disabled', true);
  await pg.click('#mq .opt >> nth=1');
  await pg.click('#action');
  await pg.click('#sim .fw-node[data-node="sparrow"]');
  await pg.click('#sim .fw-node[data-node="grasshopper"]');
  await pg.click('#mq .opt >> nth=0');
  ok('المرتفع: تغذية راجعة لخيار خاطئ', (await pg.textContent('#mq')).includes('القمح'));
  await pg.click('#mq .opt >> nth=1');
  await pg.click('#action');
  const CH = await pg.evaluate(() => FW.HIGH_CHECK.map(q => q.ok));
  for (let q = 0; q < CH.length; q++) await pg.click(`#check [data-q="${q}"] .opt >> nth=${CH[q]}`);
  await pg.click('#action');
  ok('المرتفع: شاشة الإنهاء', await pg.isVisible('#done'));
  // تغيير الكائن المتتبَّع ولوحة المفاتيح
  await pg.click('#targets .chip[data-t="lizard"]');
  await pg.focus('#sim .fw-node[data-node="grasshopper"]');
  await pg.keyboard.press('Enter');
  ok('المرتفع: لوحة المفاتيح تعيد الجراد', !(await pg.$('#sim .fw-node[data-node="grasshopper"].is-disabled')));
  ok('لا أخطاء (المرتفع)', pg.errs.length === 0, pg.errs.join('|'));
  await pg.context().close();
}

// ---------- ٦. النشاط المشترك ----------
{
  const pg = await page(390);
  await pg.goto(BASE + 'shared/index.html');
  await pg.click('#chips .chip[data-id="mouse"]');
  ok('المشترك: الفأر يأكل القمح والتمر ويأكله القطة والثعلب', /القمح/.test(await pg.textContent('#step-fb')) && /القطة/.test(await pg.textContent('#step-fb')));
  await pg.click('#chips .chip[data-id="palm"]');
  await pg.click('#action');
  await pg.click('#chips .chip[data-id="cat"]'); // توقع خاطئ
  await pg.click('#reveal');
  ok('المشترك: تصحيح التوقع الخاطئ', (await pg.textContent('#step-fb')).includes('لا يخرج سهم'));
  ok('المشترك: صياغة «أحد مصادر غذاء الثعلب»', (await pg.textContent('#step-fb')).includes('يقلّ أحد مصادر غذاء الثعلب'));
  await shot(pg, 'shared-practice1', true);
  await pg.click('#action');
  for (const id of ['grasshopper', 'mouse', 'chicken']) await pg.click(`#chips .chip[data-id="${id}"]`);
  await pg.click('#reveal');
  const t = await pg.textContent('#step-fb');
  ok('المشترك: القمح مصدر الجراد الوحيد', t.includes('يقلّ غذاء الجراد'));
  ok('المشترك: لا جزم بالاختفاء', !/سيختفي|تختفي|ستموت/.test(t));
  await pg.click('#action'); await pg.waitForLoadState();
  ok('المشترك: ينتقل إلى التقويم النهائي', pg.url().includes('/final/'));
  ok('لا أخطاء (المشترك)', pg.errs.length === 0, pg.errs.join('|'));
  await pg.context().close();
}

// ---------- ٧. التقويم النهائي ----------
async function finalRun(plan, width = 390, name) {
  const pg = await page(width);
  await pg.goto(BASE + 'final/index.html');
  await pg.click('#action');
  const cases = await pg.evaluate(() => FW.FINAL_CASES.map(c => ({ lost: c.lost, ok: c.ok, eaters: FW.eatersOf(FW.WEBS.farm, c.lost) })));
  for (let k = 0; k < 3; k++) {
    const c = cases[k], good = plan[k];
    ok(`النهائي: «التالي» معطّل قبل الإجابة (حالة ${k + 1})`, await pg.isDisabled('#action'));
    const pick = good ? c.eaters[0] : (c.lost === 'grasshopper' ? 'fox' : 'chicken');
    await pg.click(`#web .fw-node[data-node="${pick}"]`);
    await pg.click(`#reasons .opt[data-k="${good ? c.ok : (c.ok + 1) % 3}"]`);
    await pg.click('#why');
    await pg.keyboard.type('قلّ عدده فيقلّ الغذاء');
    const focused = await pg.evaluate(() => document.activeElement.id);
    ok(`النهائي: التركيز يبقى في مربع الكتابة (حالة ${k + 1})`, focused === 'why');
    await pg.mouse.click(5, 300); // نقرة في مساحة فارغة
    ok(`النهائي: النص باقٍ بعد النقر في الفراغ (حالة ${k + 1})`, (await pg.inputValue('#why')).includes('الغذاء'));
    if (name && k === 0) await shot(pg, name + '-case1', true);
    await pg.click('#action');
  }
  const total = await pg.textContent('#total'), verdict = await pg.textContent('#goal-verdict');
  if (name) await shot(pg, name + '-result', true);
  return { pg, total, verdict };
}
{
  const { pg, total, verdict } = await finalRun([true, true, false], 390, 'final-2of3');
  ok('النهائي: حالتان من ثلاث → تحقّق الهدف', total.includes('٢ من ٣') && verdict.includes('تحقّق الهدف'), total);
  await pg.click('.tbtns .chip[data-k="1"][data-v="0"]');
  ok('النهائي: تعديل المعلّم يعيد الحساب', (await pg.textContent('#total')).includes('١ من ٣') && (await pg.textContent('#goal-verdict')).includes('لم يتحقق'));
  ok('النهائي: التقرير يذكر مراجعة المعلّم', (await pg.inputValue('#report')).includes('(المعلّم)'));
  await pg.click('.tbtns .chip[data-k="1"][data-v="0"]');
  ok('النهائي: إلغاء تعديل المعلّم', (await pg.textContent('#total')).includes('٢ من ٣'));
  ok('لا أخطاء (النهائي)', pg.errs.length === 0, pg.errs.join('|'));
  await pg.context().close();
}
{
  const { pg, total, verdict } = await finalRun([false, true, false], 1280);
  ok('النهائي: حالة واحدة → لم يتحقق الهدف', total.includes('١ من ٣') && verdict.includes('لم يتحقق'), total);
  await pg.context().close();
}
{ // انتهاء الوقت: ساعة وهمية
  const pg = await page(390);
  await pg.clock.install();
  await pg.goto(BASE + 'final/index.html');
  await pg.click('#action');
  await pg.click('#web .fw-node[data-node="chicken"]');
  await pg.clock.fastForward(9 * 60 * 1000 + 1000);
  ok('النهائي: المؤقت أحمر في الدقيقة الأخيرة', await pg.$eval('#timer', e => e.classList.contains('low')));
  await pg.clock.fastForward(70 * 1000);
  ok('النهائي: ينتهي تلقائيًا بعد ١٠ دقائق', await pg.isVisible('#result') && (await pg.textContent('#result')).includes('انتهى الوقت'));
  await pg.context().close();
}

// ---------- ٧ب. الصوت والفيديو ----------
for (const p of ['index.html', 'quiz/index.html', 'low/index.html', 'mid/index.html', 'high/index.html', 'shared/index.html', 'final/index.html']) {
  const pg = await page(390);
  await pg.goto(BASE + p);
  const btn = await pg.$('main > .card .listen');
  ok(`${p}: زر «استمع إلى التعليمات» في البطاقة الأولى`, !!btn);
  if (btn) {
    await btn.click();
    const playing = await pg.waitForFunction(() => window.__fwAudio && !window.__fwAudio.paused && window.__fwAudio.currentTime > 0.2, null, { timeout: 8000 }).then(() => true).catch(() => false);
    const dur = await pg.evaluate(() => window.__fwAudio.duration);
    ok(`${p}: الصوت يعمل (${Math.round(dur)} ث)`, playing && dur > 5);
    await btn.click();
    const stopped = await pg.waitForFunction(() => window.__fwAudio.paused && document.querySelector('.listen').getAttribute('aria-pressed') === 'false', null, { timeout: 3000 }).then(() => true).catch(() => false);
    ok(`${p}: الإيقاف يوقف الصوت ويعيد الزر`, stopped);
  }
  await pg.context().close();
}
{
  const pg = await page(390);
  await pg.goto(BASE + 'video/index.html');
  const r = await pg.evaluate(async () => { const v = document.querySelector('video'); const res = await fetch(v.src, { method: 'HEAD' }); return { status: res.status, type: res.headers.get('content-type'), mp4: v.canPlayType('video/mp4; codecs="avc1.64001E, mp4a.40.2"') }; });
  ok('صفحة الفيديو: ملف MP4 متاح', r.status === 200 && /mp4/.test(r.type), JSON.stringify(r));
  await pg.context().close();
}

// ---------- ٨. البطاقة وكل الصفحات بثلاثة عروض ----------
for (const p of ['video/index.html', 'marker/index.html', 'mid/index.html', 'high/index.html', 'shared/index.html', 'final/index.html', 'low/index.html', 'quiz/index.html']) {
  for (const w of [360, 768, 1280]) {
    const pg = await page(w, 900);
    await pg.goto(BASE + p);
    await pg.waitForTimeout(150);
    const noH = await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    ok(`${p} (${w}): لا تمرير أفقي`, noH);
    ok(`${p} (${w}): لا أخطاء`, pg.errs.length === 0, pg.errs.join('|'));
    if (w === 768) await shot(pg, 'page-' + p.split('/')[0] + '-768', true);
    await pg.context().close();
  }
}

await browser.close();
fs.writeFileSync(SHOTS + 'results.txt', results.join('\n') + '\n');
console.log(results.join('\n'));
console.log(failed ? `\n${failed} FAILED` : '\nALL PASSED (' + results.length + ')');
process.exit(failed ? 1 : 0);
