(function () {
  'use strict';
  var FW = window.FW, FWD = window.FWD, U = window.FWU;
  var W = FW.WEBS.mid, N = W.nodes, stage, step = 0, traced = {}, merged = false;

  function sub(ids) { var o = {}; ids.forEach(function (id) { o[id] = N[id]; }); return o; }
  var STEPS = [
    { k: 'الخطوة ١ من ٣', title: 'السلسلة الأولى', text: 'اضغط على كل علاقة لتتبّع سهمها. راقب الكرة الصفراء: من أين تبدأ؟ وأين تنتهي؟',
      rel: FW.MID_RELATIONS.filter(function (r) { return r.chain === 1; }), nodes: ['grass', 'grasshopper', 'sparrow'] },
    { k: 'الخطوة ٢ من ٣', title: 'السلسلة الثانية', text: 'تتبّع سهمي السلسلة الثانية. هل ترى كائنًا رأيته في السلسلة الأولى؟',
      rel: FW.MID_RELATIONS.filter(function (r) { return r.chain === 2; }), nodes: ['wheat', 'sparrow', 'falcon'] },
    { k: 'الخطوة ٣ من ٣', title: 'كوِّن الشبكة', text: 'اضغط «ادمج السلسلتين»، ثم تتبّع السهمين اللذين يدخلان إلى العصفور.',
      rel: FW.MID_RELATIONS, nodes: Object.keys(N), need: ['grasshopper>sparrow', 'wheat>sparrow'] }
  ];

  function relLabel(r) { return FW.O[r.from].label + ' ← ' + FW.O[r.to].label; }
  function edgesOf(ids) { return W.edges.filter(function (e) { return ids.indexOf(e[0]) >= 0 && ids.indexOf(e[1]) >= 0; }); }

  function showStep() {
    var s = STEPS[step]; traced = {};
    U.$('#step-k').textContent = s.k; U.$('#step-title').textContent = s.title; U.$('#step-text').textContent = s.text;
    U.$('#step-fb').innerHTML = '';
    var html = '';
    if (step === 2 && !merged) html += '<button type="button" class="btn green" id="merge">ادمج السلسلتين</button>';
    else s.rel.forEach(function (r, i) { html += '<button type="button" class="relbtn" aria-pressed="false" data-i="' + i + '">' + relLabel(r) + '</button>'; });
    U.$('#relations').innerHTML = html;
    if (step === 2 && !merged) {
      showSeparated();
      U.$('#merge').onclick = function () { merged = true; showStep(); U.$('#step-fb').innerHTML = '<div class="feedback ok">العصفور موجود في السلسلتين، فاتصلتا عنده وتكوّنت شبكة غذائية. ابحث عن السهمين الداخلين إليه.</div>'; };
    } else {
      stage.set({ nodes: sub(s.nodes), edges: edgesOf(s.nodes), affected: step === 2 ? { sparrow: 'shared' } : null, title: s.title });
    }
    U.$$('#relations .relbtn').forEach(function (b) {
      b.onclick = function () {
        var r = s.rel[+b.getAttribute('data-i')], key = r.from + '>' + r.to, hi = {};
        hi[key] = {};
        traced[key] = true;
        U.$$('#relations .relbtn').forEach(function (x) { x.setAttribute('aria-pressed', x === b); if (traced[s.rel[+x.getAttribute('data-i')].from + '>' + s.rel[+x.getAttribute('data-i')].to]) x.classList.add('done'); });
        stage.set({ nodes: sub(s.nodes), edges: edgesOf(s.nodes), hi: hi, affected: step === 2 ? { sparrow: 'shared' } : null, title: s.title });
        U.$('#step-fb').innerHTML = '<div class="feedback ok">' + FW.eats(r.to, r.from) + '. السهم يبدأ من ' + FW.O[r.from].name + ' (الغذاء) وينتهي عند ' + FW.O[r.to].name + ' (الآكل)، فتنتقل الطاقة من ' + FW.O[r.from].name + ' إلى ' + FW.O[r.to].name + '.</div>';
        updateAction();
      };
    });
    updateAction();
  }
  function showSeparated() {
    // قبل الدمج: سلسلتان منفصلتان، والعصفور يظهر مرتين
    var nodes = { grass: [120, 910], grasshopper: [120, 602], sparrow: [120, 294], wheat: [700, 910], 'sparrow~2': [700, 602], falcon: [700, 294] };
    stage.set({ nodes: nodes, edges: [['grass', 'grasshopper'], ['grasshopper', 'sparrow'], ['wheat', 'sparrow~2'], ['sparrow~2', 'falcon']], title: 'سلسلتان منفصلتان',
      layout2d: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div>' + FWD.chainSVG(['grass', 'grasshopper', 'sparrow'], [1, 1], { title: 'السلسلة الأولى', gap: 70 }) + '</div><div>' + FWD.chainSVG(['wheat', 'sparrow', 'falcon'], [1, 1], { title: 'السلسلة الثانية', gap: 70 }) + '</div></div><p class="muted" style="text-align:center">العصفور موجود في السلسلتين.</p>' });
  }
  function stepComplete() {
    var s = STEPS[step];
    if (step === 2 && !merged) return false;
    var need = s.need || s.rel.map(function (r) { return r.from + '>' + r.to; });
    return need.every(function (k) { return traced[k]; });
  }
  function updateAction() {
    var b = U.$('#action');
    b.disabled = !stepComplete();
    b.textContent = step < 2 ? 'الخطوة التالية' : 'ابدأ التقويم القصير';
    b.onclick = function () {
      if (!stepComplete()) return;
      if (step < 2) { step++; showStep(); } else startCheck();
    };
  }
  function startCheck() {
    if (stage.ar) stopAR();
    U.$('#panel').classList.add('hidden');
    U.$('#check-wrap').classList.remove('hidden');
    stage.set({ affected: { sparrow: 'shared' }, title: W.title });
    var b = U.$('#action'); b.disabled = true; b.textContent = 'أجب عن الأسئلة الثلاثة';
    U.miniCheck(U.$('#check'), FW.MID_CHECK, { onDone: function (ok, n) {
      U.store.set('mid', { check: ok, of: n, ar: !!window.__usedAR });
      b.disabled = false; b.textContent = 'اعرض النتيجة';
      b.onclick = function () {
        U.$('#done').classList.remove('hidden');
        U.$('#final-stars').textContent = U.stars(ok, n);
        U.$('#done-msg').innerHTML = 'أجبت من المحاولة الأولى عن <b>' + FW.ar(ok) + ' من ' + FW.ar(n) + '</b> أسئلة. ' + (ok >= 2 ? 'أنت جاهز لنشاط الواقع المعزز المشترك.' : 'تتبّع الأسهم مرة أخرى في الخطوة الثالثة، ثم انتقل إلى النشاط المشترك.');
        b.textContent = 'انتقل إلى النشاط المشترك'; b.onclick = function () { location.href = '../shared/index.html'; };
        U.$('#done').scrollIntoView();
      };
    } });
    U.$('#check-wrap').scrollIntoView();
  }

  var STATUS = { loading: 'جارٍ تشغيل الكاميرا…', searching: 'وجّه الكاميرا نحو بطاقة المحقّق 🔍', found: '✔ وجدتُ البطاقة!', lost: 'أعد توجيه الكاميرا نحو بطاقة المحقّق', error: 'تعذّر تشغيل الكاميرا. أكمل بالنسخة المصوّرة.' };
  function status(k) {
    var st = U.$('#ar-status'); st.textContent = STATUS[k] || ''; st.classList.remove('fade'); clearTimeout(window.__stT); if (k === 'found') window.__stT = setTimeout(function () { st.classList.add('fade'); }, 2000);
    if (k === 'error') { stopAR(); U.$('#mode-note').innerHTML = '<b>' + STATUS.error + '</b>'; }
  }
  function stopAR() { stage.stopAR(); U.$('#ar-stop').classList.add('hidden'); U.$('#view-title').textContent = 'النسخة المصوّرة'; }

  document.addEventListener('DOMContentLoaded', function () {
    stage = new window.FWStage({ web: 'mid', scale: 0.3, el2d: U.$('#stage2d'), arHost: U.$('#ar-host'), onStatus: status });
    U.$('#ar-start').onclick = function () {
      if (!stage.canUseCamera()) { U.$('#mode-note').innerHTML = '<b>هذا المتصفح لا يسمح بالكاميرا هنا (تحتاج الصفحة إلى رابط آمن https).</b> أكمل النشاط بالنسخة المصوّرة.'; return; }
      stage.startAR().then(function () { window.__usedAR = true; U.$('#ar-stop').classList.remove('hidden'); U.$('#view-title').textContent = 'الواقع المعزز'; })
        .catch(function () { status('error'); });
    };
    U.$('#ar-stop').onclick = stopAR;
    showStep();
  });
})();
