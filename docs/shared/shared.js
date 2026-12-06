(function () {
  'use strict';
  var FW = window.FW, FWD = window.FWD, U = window.FWU;
  var W = FW.WEBS.farm, stage, step = 0, explored = {}, pred = {}, revealed = false;
  var ALL = Object.keys(W.nodes);

  function gen(id, m, f) { return FW.O[id].f ? f : m; }
  // جملة الأثر المباشر بصياغة دقيقة: «يقلّ غذاء…» عند المصدر الوحيد، و«يقلّ أحد مصادر غذاء…» عند تعدّد المصادر
  function effect(lost, e) {
    var foods = FW.foodsOf(W, e), others = foods.filter(function (f) { return f !== lost; });
    var rel = FW.O[lost].name + ' غذاء لل' + FW.O[e].name.replace(/^ال/, '') + ' (السهم من ' + FW.O[lost].name + ' إلى ' + FW.O[e].name + ')';
    if (!others.length) return rel + '، لذلك يقلّ غذاء ' + FW.O[e].name + ' ' + gen(lost, 'لأنه', 'لأنها') + ' مصدر ' + gen(e, 'غذائه', 'غذائها') + ' الوحيد في الشبكة.';
    return rel + '، لذلك يقلّ أحد مصادر غذاء ' + FW.O[e].name + '، ويبقى ' + gen(e, 'له', 'لها') + ' ' + others.map(function (o) { return FW.O[o].name; }).join(' و') + '.';
  }
  function affectedOf(lost) {
    var a = {};
    FW.eatersOf(W, lost).forEach(function (e) { a[e] = FW.foodsOf(W, e).length === 1 ? 'only' : 'one'; });
    return a;
  }

  function chips(list, onTap, pressed) {
    U.$('#chips').innerHTML = list.map(function (id) { return '<button type="button" class="chip" data-id="' + id + '" aria-pressed="' + !!(pressed && pressed[id]) + '">' + FW.O[id].name + '</button>'; }).join('');
    U.$$('#chips .chip').forEach(function (c) { c.onclick = function () { onTap(c.getAttribute('data-id'), c); }; });
  }

  function showExplore() {
    U.$('#step-k').textContent = 'الخطوة ١ من ٣';
    U.$('#step-title').textContent = 'استكشف الشبكة';
    U.$('#step-text').textContent = 'اضغط على كائنين على الأقل. سترى ماذا يأكل كل كائن، ومن يأكله.';
    U.$('#step-extra').innerHTML = ''; U.$('#step-fb').innerHTML = '';
    stage.set({ title: W.title });
    chips(ALL, function (id, c) {
      explored[id] = true;
      U.$$('#chips .chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c); });
      var hi = {}, foods = FW.foodsOf(W, id), eaters = FW.eatersOf(W, id);
      foods.forEach(function (f) { hi[f + '>' + id] = { color: '#2b7fd0', halo: '#9cc8f2' }; });
      eaters.forEach(function (e) { hi[id + '>' + e] = {}; });
      var sel = {}; sel[id] = true;
      stage.set({ hi: hi, selected: sel, title: W.title });
      U.$('#step-fb').innerHTML = '<div class="feedback ok">' +
        (foods.length ? '🔵 ' + FW.O[id].name + ' ' + gen(id, 'يأكل', 'تأكل') + ': ' + foods.map(function (f) { return FW.O[f].name; }).join(' و') + '.' : '🌱 ' + FW.O[id].name + ' نبات يصنع غذاءه بنفسه.') +
        '<br>' + (eaters.length ? '🟠 ' + gen(id, 'يأكله', 'يأكلها') + ': ' + eaters.map(function (e) { return FW.O[e].name; }).join(' و') + '.' : '🟠 لا يأكله أحد في هذه الشبكة.') + '</div>';
      U.$('#action').disabled = Object.keys(explored).length < 2;
    });
    setAction('الخطوة التالية', function () { step = 1; showPractice(0); }, Object.keys(explored).length < 2);
  }

  function showPractice(k) {
    var P = FW.SHARED_PRACTICE[k], lost = P.lost, eaters = FW.eatersOf(W, lost);
    pred = {}; revealed = false;
    U.$('#step-k').textContent = 'الخطوة ' + FW.ar(k + 2) + ' من ٣';
    U.$('#step-title').textContent = 'تدريب: ' + P.title;
    U.$('#step-text').textContent = 'توقّع أولًا: أيّ الكائنات يتأثر غذاؤها مباشرة؟ اختر ثم اضغط «اكشف في النموذج».';
    U.$('#step-fb').innerHTML = '';
    stage.set({ lost: lost, title: P.title });
    chips(ALL.filter(function (id) { return id !== lost && FW.O[id].kind === 'animal'; }), function (id, c) {
      if (revealed) return;
      if (pred[id]) delete pred[id]; else pred[id] = true;
      c.setAttribute('aria-pressed', !!pred[id]);
      U.$('#reveal').disabled = !Object.keys(pred).length;
    });
    U.$('#step-extra').innerHTML = '<button type="button" class="btn green" id="reveal" disabled>🔍 اكشف في النموذج</button>';
    U.$('#reveal').onclick = function () {
      revealed = true;
      var hi = {}; eaters.forEach(function (e) { hi[lost + '>' + e] = { color: '#d9493b', halo: '#f6b3a8' }; });
      stage.set({ lost: lost, hi: hi, affected: affectedOf(lost), title: P.title });
      var right = eaters.filter(function (e) { return pred[e]; }), extra = Object.keys(pred).filter(function (p) { return eaters.indexOf(p) < 0; });
      var verdict = extra.length ? '✘ اخترت ' + extra.map(function (x) { return FW.O[x].name; }).join(' و') + '، ولا يخرج سهم من ' + FW.O[lost].name + ' إلى ' + (extra.length > 1 ? 'أيٍّ منهما' : 'هذا الكائن') + '. الأثر عليه غير مباشر أو غير موجود.'
        : right.length === eaters.length ? '✔ توقّعك صحيح!' : '✔ توقّعك صحيح، وهناك كائن آخر يتأثر أيضًا.';
      U.$('#step-fb').innerHTML = '<div class="feedback ' + (extra.length ? 'no' : 'ok') + '">' + verdict + '<span class="next">' + eaters.map(function (e) { return '• ' + effect(lost, e); }).join('<br>') + '</span></div>';
      U.$('#reveal').disabled = true;
      U.$('#action').disabled = false;
    };
    setAction(k === 0 ? 'الحالة التدريبية التالية' : 'ابدأ التقويم النهائي (١٠ دقائق)', function () {
      if (k === 0) { step = 2; showPractice(1); } else { U.store.set('shared', { done: true, ar: !!window.__usedAR }); location.href = '../final/index.html'; }
    }, true);
  }

  function setAction(t, fn, disabled) { var b = U.$('#action'); b.textContent = t; b.onclick = fn; b.disabled = !!disabled; }

  var STATUS = { loading: 'جارٍ تشغيل الكاميرا…', searching: 'وجّه الكاميرا نحو بطاقة المحقّق 🔍', found: '✔ وجدتُ البطاقة!', lost: 'أعد توجيه الكاميرا نحو بطاقة المحقّق', error: 'تعذّر تشغيل الكاميرا. أكمل بالنسخة المصوّرة.' };
  function status(k) { var st = U.$('#ar-status'); st.textContent = STATUS[k] || ''; st.classList.remove('fade'); clearTimeout(window.__stT); if (k === 'found') window.__stT = setTimeout(function () { st.classList.add('fade'); }, 2000); if (k === 'error') { stopAR(); U.$('#mode-note').innerHTML = '<b>' + STATUS.error + '</b>'; } }
  function stopAR() { stage.stopAR(); U.$('#ar-stop').classList.add('hidden'); U.$('#view-title').textContent = 'النسخة المصوّرة'; }

  document.addEventListener('DOMContentLoaded', function () {
    stage = new window.FWStage({ web: 'farm', scale: 0.25, el2d: U.$('#stage2d'), arHost: U.$('#ar-host'), onStatus: status });
    U.$('#ar-start').onclick = function () {
      if (!stage.canUseCamera()) { U.$('#mode-note').innerHTML = '<b>هذا المتصفح لا يسمح بالكاميرا هنا (تحتاج الصفحة إلى رابط آمن https).</b> أكمل النشاط بالنسخة المصوّرة.'; return; }
      stage.startAR().then(function () { window.__usedAR = true; U.$('#ar-stop').classList.remove('hidden'); U.$('#view-title').textContent = 'الواقع المعزز'; }).catch(function () { status('error'); });
    };
    U.$('#ar-stop').onclick = stopAR;
    showExplore();
  });
})();
