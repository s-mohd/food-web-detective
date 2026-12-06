(function () {
  'use strict';
  var FW = window.FW, FWD = window.FWD, U = window.FWU;
  var W = FW.WEBS.desert, target = 'falcon', disabled = {}, m = 0, missionDone = false, showPaths = false;
  var TARGETS = ['falcon', 'sparrow', 'lizard'];

  function pathText(p) { return p.map(function (id) { return FW.O[id].label; }).join(' ← '); }
  function draw() {
    var all = FW.pathsTo(W, target), live = FW.pathsTo(W, target, disabled);
    var hi = {};
    live.forEach(function (p) { for (var i = 0; i < p.length - 1; i++) hi[p[i] + '>' + p[i + 1]] = {}; });
    var sel = {}; sel[target] = true;
    U.$('#sim').innerHTML = FWD.webSVG(W, { hi: hi, disabled: disabled, selected: sel }, { interactive: true });
    U.$$('#sim .fw-node').forEach(function (g) {
      var id = g.getAttribute('data-node');
      var act = function () {
        if (id === target) return;
        if (disabled[id]) delete disabled[id]; else disabled[id] = true;
        draw(); checkMission();
        var again = U.$('#sim .fw-node[data-node="' + id + '"]'); if (again) again.focus();
      };
      g.addEventListener('click', act);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    });
    var foods = FW.foodsOf(W, target);
    U.$('#m-src').textContent = FW.ar(foods.filter(function (f) { return !disabled[f]; }).length) + ' من ' + FW.ar(foods.length);
    var liveKeys = live.map(function (p) { return p.join('>'); });
    if (!showPaths) {
      U.$('#m-paths').textContent = '؟';
      U.$('#plist').innerHTML = '<li class="muted">عُدّ المسارات بنفسك في الرسم؛ ستظهر قائمتها هنا بعد المهمة الأولى.</li>';
    } else {
      U.$('#m-paths').textContent = FW.ar(live.length) + ' من ' + FW.ar(all.length);
      U.$('#plist').innerHTML = all.map(function (p) { return '<li class="' + (liveKeys.indexOf(p.join('>')) < 0 ? 'off' : '') + '">' + pathText(p) + '</li>'; }).join('');
    }
    U.$$('#targets .chip').forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-t') === target); });
  }

  function sameSet(a, b) { var ka = Object.keys(a).sort().join(), kb = (b ? [b] : []).join(); return ka === kb; }
  function checkMission() {
    var ms = FW.HIGH_MISSIONS[m]; if (!ms || missionDone) return;
    var ready = target === 'falcon' && sameSet(disabled, ms.need);
    var box = U.$('#mq');
    if (box) box.classList.toggle('hidden', !ready);
    U.$('#m-wait').classList.toggle('hidden', ready);
  }
  function showMission() {
    var ms = FW.HIGH_MISSIONS[m];
    missionDone = false;
    U.$('#mission').innerHTML = '<div class="mission"><span class="kicker">المهمة ' + FW.ar(m + 1) + ' من ' + FW.ar(FW.HIGH_MISSIONS.length) + '</span><p class="q">' + FWD.esc(ms.text) + '</p>' +
      '<p class="muted" id="m-wait">' + (ms.need ? 'تابع الصقر، وعطّل ' + FW.O[ms.need].name + ' وحده في المحاكاة ليظهر السؤال.' : 'تابع الصقر، وأعد كل الكائنات ليظهر السؤال.') + '</p>' +
      '<div id="mq" class="hidden"></div></div>';
    U.miniCheck(U.$('#mq'), [{ stem: ms.ask, opts: ms.opts, ok: ms.ok, fb: ms.fb }], { onDone: function () {
      missionDone = true;
      if (!showPaths) { showPaths = true; draw(); }
      var b = U.$('#action'); b.disabled = false;
      b.textContent = m < FW.HIGH_MISSIONS.length - 1 ? 'المهمة التالية' : 'ابدأ التقويم القصير';
      b.onclick = function () {
        b.disabled = true;
        if (m < FW.HIGH_MISSIONS.length - 1) { m++; showMission(); U.$('#missions').scrollIntoView(); }
        else startCheck();
      };
    } });
    U.$('#action').disabled = true; U.$('#action').textContent = 'أكمل المهمة';
    checkMission();
  }
  function startCheck() {
    U.$('#missions').classList.add('hidden'); U.$('#check-wrap').classList.remove('hidden');
    var b = U.$('#action'); b.disabled = true; b.textContent = 'أجب عن الأسئلة الثلاثة';
    U.miniCheck(U.$('#check'), FW.HIGH_CHECK, { onDone: function (ok, n) {
      U.store.set('high', { check: ok, of: n });
      b.disabled = false; b.textContent = 'اعرض النتيجة';
      b.onclick = function () {
        U.$('#done').classList.remove('hidden');
        U.$('#final-stars').textContent = U.stars(ok, n);
        U.$('#done-msg').innerHTML = 'أجبت من المحاولة الأولى عن <b>' + FW.ar(ok) + ' من ' + FW.ar(n) + '</b> أسئلة. ' + (ok >= 2 ? 'أنت محقّق بارع! انتقل إلى النشاط المشترك.' : 'جرّب تعطيل كائنات أخرى في المحاكاة، ثم انتقل إلى النشاط المشترك.');
        b.textContent = 'انتقل إلى النشاط المشترك'; b.onclick = function () { location.href = '../shared/index.html'; };
        U.$('#done').scrollIntoView();
      };
    } });
    U.$('#check-wrap').scrollIntoView();
  }

  document.addEventListener('DOMContentLoaded', function () {
    U.$('#targets').innerHTML = '<span class="muted" style="align-self:center">أتتبّع غذاء:</span>' + TARGETS.map(function (t) { return '<button type="button" class="chip" data-t="' + t + '" aria-pressed="false">' + FW.O[t].name + '</button>'; }).join('');
    U.$$('#targets .chip').forEach(function (c) { c.onclick = function () { target = c.getAttribute('data-t'); delete disabled[target]; draw(); checkMission(); }; });
    U.$('#reset').onclick = function () { disabled = {}; draw(); checkMission(); };
    draw(); showMission();
  });
})();
