(function () {
  'use strict';
  var FW = window.FW, FWD = window.FWD, U = window.FWU;
  var W = FW.WEBS.farm, C = FW.FINAL_CASES, i = 0, ans = [], deadline = 0, tick = null, finished = false;
  var ANIMALS = Object.keys(W.nodes).filter(function (id) { return FW.O[id].kind === 'animal'; });

  function fmt(sec) { var m = Math.floor(sec / 60), s = sec % 60; return FW.ar(m) + ':' + FW.ar(s < 10 ? '0' + s : s); }
  function startTimer() {
    deadline = Date.now() + FW.FINAL_MINUTES * 60000;
    tick = setInterval(function () {
      var left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      var t = U.$('#timer'); t.textContent = fmt(left); t.classList.toggle('low', left <= 60);
      if (left === 0) { clearInterval(tick); save(); finish(true); }
    }, 250);
  }
  function save() { if (!ans[i]) return; ans[i].text = U.$('#why').value.trim(); }

  function render() {
    var c = C[i], a = ans[i] || (ans[i] = { pick: {}, reason: null, text: '' });
    U.$('#case-k').textContent = 'الحالة ' + FW.ar(i + 1) + ' من ' + FW.ar(C.length);
    U.$('#case-title').textContent = c.title;
    var drawWeb = function () { U.$('#web').innerHTML = FWD.webSVG(W, { lost: c.lost, selected: a.pick }, { interactive: true, title: 'شبكة المزرعة: ' + c.title }); bindWeb(); };
    var bindWeb = function () {
      U.$$('#web .fw-node').forEach(function (g) {
        var id = g.getAttribute('data-node');
        var act = function () { toggle(id); };
        g.addEventListener('click', act);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      });
    };
    var toggle = function (id) {
      if (id === c.lost || FW.O[id].kind !== 'animal') return;
      if (a.pick[id]) delete a.pick[id]; else a.pick[id] = true;
      drawWeb(); drawChips(); update();
    };
    var drawChips = function () {
      U.$('#pick').innerHTML = ANIMALS.filter(function (id) { return id !== c.lost; }).map(function (id) { return '<button type="button" class="chip" data-id="' + id + '" aria-pressed="' + !!a.pick[id] + '">' + FW.O[id].name + '</button>'; }).join('');
      U.$$('#pick .chip').forEach(function (b) { b.onclick = function () { toggle(b.getAttribute('data-id')); U.$('#pick .chip[data-id="' + b.getAttribute('data-id') + '"]').focus(); }; });
    };
    drawWeb(); drawChips();
    U.$('#reasons').innerHTML = c.reasons.map(function (r, k) { return '<button type="button" role="radio" class="opt' + (a.reason === k ? ' sel' : '') + '" aria-checked="' + (a.reason === k) + '" data-k="' + k + '"><span class="letter">' + 'أبج'[k] + '</span><span>' + FWD.esc(r) + '</span></button>'; }).join('');
    U.$$('#reasons .opt').forEach(function (b) {
      b.onclick = function () {
        a.reason = +b.getAttribute('data-k');
        U.$$('#reasons .opt').forEach(function (x) { var on = x === b; x.classList.toggle('sel', on); x.setAttribute('aria-checked', on); });
        update();
      };
    });
    U.$('#why').value = a.text || '';
    update();
  }
  function update() {
    var a = ans[i], b = U.$('#action');
    b.disabled = !(Object.keys(a.pick).length && a.reason !== null);
    b.textContent = i < C.length - 1 ? 'الحالة التالية' : 'أنهِ التقويم واعرض النتيجة';
  }

  function grade(k) {
    var c = C[k], a = ans[k] || { pick: {}, reason: null, text: '' };
    var eaters = FW.eatersOf(W, c.lost), picks = Object.keys(a.pick);
    var selOk = picks.length > 0 && picks.every(function (p) { return eaters.indexOf(p) >= 0; });
    var reasonOk = a.reason === c.ok;
    var fb = [];
    if (!picks.length) fb.push('لم تختر أي كائن.');
    else if (!selOk) fb.push('اخترت ' + picks.filter(function (p) { return eaters.indexOf(p) < 0; }).map(function (p) { return FW.O[p].name; }).join(' و') + '، ولا يخرج سهم من ' + FW.O[c.lost].name + ' إليه. تتبّع الأسهم الخارجة من الكائن الذي قلّ عدده فقط.');
    else if (picks.length < eaters.length) fb.push('اختيارك صحيح، وانتبه إلى أن ' + eaters.filter(function (e) { return !a.pick[e]; }).map(function (e) { return FW.O[e].name; }).join(' و') + ' يتأثر أيضًا.');
    if (a.reason === null) fb.push('لم تختر الدليل.');
    else if (!reasonOk) fb.push(c.fbWrong[a.reason]);
    return { auto: selOk && reasonOk, selOk: selOk, reasonOk: reasonOk, fb: fb, a: a };
  }

  function finish(timeUp) {
    if (finished) return; finished = true;
    clearInterval(tick);
    var used = Math.round((FW.FINAL_MINUTES * 60000 - Math.max(0, deadline - Date.now())) / 1000);
    var G = C.map(function (_, k) { return grade(k); });
    var teacher = U.store.get('finalTeacher', {});
    U.$('#runner').classList.add('hidden');
    var html = '<div class="card"><span class="kicker">' + (timeUp ? 'انتهى الوقت' : 'نتيجتك') + '</span><h1 class="big" id="total"></h1><p id="goal-verdict" class="verdict"></p><p class="muted">الوقت المستغرق: ' + fmt(used) + ' من ' + FW.ar(FW.FINAL_MINUTES) + ' دقائق.</p></div>';
    G.forEach(function (g, k) {
      var c = C[k];
      html += '<div class="card" data-case="' + k + '"><h2>الحالة ' + FW.ar(k + 1) + ': ' + FWD.esc(c.title) + '</h2>' +
        '<p class="verdict">' + (g.auto ? '✔ التصحيح الآلي: صحيحة' : '✘ التصحيح الآلي: غير صحيحة') + '</p>' +
        (!g.fb.length ? '<div class="feedback ok">أحسنت! استدللت بالسهم الصحيح.</div>'
          : g.auto ? '<div class="feedback hint">✔ أحسنت! ' + g.fb.map(FWD.esc).join('<br>') + '</div>'
          : '<div class="feedback no">' + g.fb.map(FWD.esc).join('<br>') + '<span class="next">الخطوة التالية: ابدأ من الكائن الذي قلّ عدده، وتتبّع السهم الخارج منه إلى الكائن الذي يأكله.</span></div>') +
        '<p><b>الإجابة النموذجية:</b> ' + FWD.esc(c.model) + '</p>' +
        '<div class="card tight teacher"><b>🧑‍🏫 مراجعة المعلّم</b><p class="small">اختيار الطالب: ' + (Object.keys(g.a.pick).map(function (p) { return FW.O[p].name; }).join('، ') || '—') +
        ' · الدليل: ' + (g.a.reason === null ? '—' : 'أبج'[g.a.reason]) + '<br>تفسيره المكتوب: «' + FWD.esc(g.a.text || '—') + '»</p>' +
        '<p class="small">تُعدّ الحالة صحيحة إذا (١) سمّى كائنًا يرتبط مباشرة بالكائن الذي قلّ عدده، و(٢) ذكر العلاقة (يأكله / غذاء له / السهم من … إلى …)، و(٣) ذكر الأثر على الغذاء (يقلّ غذاؤه أو أحد مصادر غذائه) دون مبالغة.</p>' +
        '<div class="tbtns"><button type="button" class="chip" data-k="' + k + '" data-v="1">✔ صحيحة</button><button type="button" class="chip" data-k="' + k + '" data-v="0">✘ غير صحيحة</button></div></div></div>';
    });
    html += '<div class="card"><h2>تقرير للمعلّم</h2><textarea id="report" readonly rows="6"></textarea><div class="modebar"><button type="button" class="btn secondary" id="copy">انسخ التقرير</button><button type="button" class="btn secondary" id="print">اطبع</button><a class="btn secondary" href="../index.html">واجهة الهدف التعليمي</a></div></div>';
    U.$('#result').innerHTML = html; U.$('#result').classList.remove('hidden');

    function recompute() {
      var ok = 0, lines = [];
      G.forEach(function (g, k) {
        var v = teacher[k] === undefined ? g.auto : teacher[k] === 1;
        if (v) ok++;
        U.$$('.tbtns .chip[data-k="' + k + '"]').forEach(function (b) { b.setAttribute('aria-pressed', teacher[k] !== undefined && +b.getAttribute('data-v') === teacher[k]); });
        lines.push('الحالة ' + FW.ar(k + 1) + ': ' + (v ? 'صحيحة' : 'غير صحيحة') + (teacher[k] === undefined ? ' (آلي)' : ' (المعلّم)') + ' — اختيار: ' + (Object.keys(g.a.pick).map(function (p) { return FW.O[p].name; }).join('، ') || '—') + ' — تفسير: ' + (g.a.text || '—'));
      });
      var met = ok >= 2;
      U.$('#total').textContent = FW.ar(ok) + ' من ٣ حالات';
      U.$('#goal-verdict').innerHTML = met ? '🎯 تحقّق الهدف التعليمي (حالتان أو أكثر من ثلاث).' : 'لم يتحقق الهدف بعد. راجع المسار المتوسط «اتبع الأسهم»، ثم أعد المحاولة مع معلّمك.';
      U.$('#goal-verdict').style.color = met ? 'var(--forest)' : 'var(--coral)';
      U.$('#report').value = 'التقويم النهائي — محقّق الشبكة الغذائية\nالنتيجة: ' + ok + ' من 3 — ' + (met ? 'تحقّق الهدف' : 'لم يتحقق الهدف') + '\nالوقت: ' + Math.floor(used / 60) + ' دقيقة و' + (used % 60) + ' ثانية\n' + lines.join('\n');
      U.store.set('final', { ok: ok, met: met, used: used, at: Date.now() });
    }
    U.$$('.tbtns .chip').forEach(function (b) {
      b.onclick = function () {
        var k = +b.getAttribute('data-k'), v = +b.getAttribute('data-v');
        if (teacher[k] === v) delete teacher[k]; else teacher[k] = v;
        U.store.set('finalTeacher', teacher); recompute();
      };
    });
    U.$('#copy').onclick = function () { var r = U.$('#report'); r.select(); try { navigator.clipboard.writeText(r.value); } catch (e) { document.execCommand('copy'); } U.$('#copy').textContent = '✔ نُسخ'; };
    U.$('#print').onclick = function () { window.print(); };
    recompute();
    var b = U.$('#action'); b.disabled = false; b.textContent = 'أعد التقويم'; b.onclick = function () { U.store.set('finalTeacher', {}); location.reload(); };
    window.scrollTo(0, 0);
  }

  document.addEventListener('DOMContentLoaded', function () {
    U.$('#objective').textContent = FW.OBJECTIVE;
    U.store.set('finalTeacher', {});
    U.$('#action').onclick = function () {
      U.$('#intro').classList.add('hidden'); U.$('#runner').classList.remove('hidden');
      startTimer(); render();
      U.$('#action').onclick = function () {
        save();
        if (i < C.length - 1) { i++; render(); window.scrollTo(0, 0); } else finish(false);
      };
    };
    U.$('#why').addEventListener('input', save);
  });
})();
