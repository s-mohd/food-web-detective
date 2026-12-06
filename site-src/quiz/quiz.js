(function () {
  'use strict';
  var FW = window.FW, FWD = window.FWD, U = window.FWU;
  var Q = FW.QUIZ, answers = new Array(Q.length), i = 0;

  function skillText(id) { for (var k = 0; k < FW.SKILLS.length; k++) if (FW.SKILLS[k].id === id) return FW.SKILLS[k].text; return ''; }

  function render() {
    var q = Q[i];
    U.$('#counter').textContent = 'السؤال ' + FW.ar(i + 1) + ' من ' + FW.ar(Q.length);
    U.$('#skill').textContent = 'المستوى: ' + q.level;
    U.$('#bar').style.width = (100 * i / Q.length) + '%';
    var pics = q.opts.some(function (o) { return typeof o !== 'string'; });
    var html = '<p class="q">' + FWD.esc(q.stem) + '</p>';
    if (q.img) html += '<div style="display:flex;gap:10px;justify-content:center">' + q.img.map(function (id) { return '<svg viewBox="0 0 120 120" width="110" height="110" role="img" aria-label="' + FWD.esc(FW.O[id].name) + '"><use href="#art-' + id + '"/></svg>'; }).join('') + '</div>';
    if (q.diagram) html += '<div class="diagram" style="max-width:560px;margin:auto">' + FWD.chainSVG(q.diagram.chain, q.diagram.dirs, { gap: 110 }) + '</div>';
    if (q.web) html += '<div class="diagram" style="max-width:520px;margin:auto">' + FWD.webSVG(q.web, {}, { title: 'رسم السؤال' }) + '</div>';
    html += '<div class="opts' + (pics ? ' pics' : '') + '" role="radiogroup" aria-label="الخيارات">';
    q.opts.forEach(function (o, k) {
      html += '<button type="button" role="radio" aria-checked="' + (answers[i] === k) + '" class="opt' + (pics ? ' pic' : '') + (answers[i] === k ? ' sel' : '') + '" data-k="' + k + '"><span class="letter">' + 'أبجد'[k] + '</span>' + U.optHTML(o) + '</button>';
    });
    html += '</div>';
    U.$('#qbox').innerHTML = html;
    U.$$('#qbox .opt').forEach(function (b) {
      b.addEventListener('click', function () {
        answers[i] = +b.getAttribute('data-k');
        U.$$('#qbox .opt').forEach(function (x) { var on = x === b; x.classList.toggle('sel', on); x.setAttribute('aria-checked', on); });
        U.$('#next').disabled = false;
      });
    });
    U.$('#prev').classList.toggle('hidden', i === 0);
    U.$('#next').disabled = answers[i] === undefined;
    U.$('#next').textContent = i === Q.length - 1 ? 'أنهِ الاختبار واعرض النتيجة' : 'التالي';
  }

  function finish() {
    var score = 0, bySkill = {};
    Q.forEach(function (q, k) {
      var ok = answers[k] === q.ok; if (ok) score += 5;
      var b = bySkill[q.skill] || (bySkill[q.skill] = { ok: 0, n: 0 }); b.n++; if (ok) b.ok++;
    });
    var route = FW.routeFor(score), p = FW.PATHS[route];
    U.store.set('quiz', { score: score, route: route, answers: answers, at: Date.now() });
    U.$('#runner').classList.add('hidden');
    var rows = FW.SKILLS.map(function (s) {
      var b = bySkill[s.id], full = b.ok === b.n;
      return '<tr><td>' + FWD.esc(s.text) + '</td><td>' + FW.ar(b.ok) + ' من ' + FW.ar(b.n) + '</td><td>' + (full ? '✔ أتقنتها' : '↺ أحتاج إلى مراجعتها') + '</td></tr>';
    }).join('');
    var other = ['low', 'mid', 'high'].map(function (r) {
      var x = FW.PATHS[r];
      return '<a class="pathcard ' + r + (r === route ? ' current' : '') + '" href="../' + x.url + 'index.html"><span class="sym" aria-hidden="true">' + x.sym + '</span> <b>' + x.name + '</b><br>' + x.act + '<br><span class="muted">الدرجة ' + x.range + '</span></a>';
    }).join('');
    U.$('#result').innerHTML =
      '<div class="card hero"><div><span class="kicker">نتيجتك</span><h1 id="score">' + FW.ar(score) + ' من ١٠٠</h1>' +
      '<p>مسارك: <span class="path-tag ' + route + '" id="route" data-route="' + route + '">' + p.sym + ' ' + p.name + '</span> — نشاطك: <b>' + p.act + '</b></p>' +
      '<p class="muted">' + (route === 'low' ? 'ستبدأ بترتيب سلاسل قصيرة وتتعلّم اتجاه السهم خطوة بخطوة.' : route === 'mid' ? 'ستتبّع الأسهم في سلسلتين وتكتشف كيف تتكوّن منهما شبكة.' : 'أتقنت الأساسيات! ستبحث عن مسارات بديلة للغذاء في محاكاة.') + '</p></div>' +
      '<svg class="mascot" viewBox="0 0 160 160" role="img" aria-label="الهدهد المحقّق"><use href="#art-mascot-magnifier"/></svg></div>' +
      '<div class="card"><h2>مهاراتي</h2><table><tr><th>المهارة</th><th>إجاباتي الصحيحة</th><th>الحالة</th></tr>' + rows + '</table></div>' +
      '<div class="card" id="paths"><h2>روابط المسارات وحدود الدرجات</h2><div class="paths">' + other + '</div></div>';
    U.$('#result').classList.remove('hidden');
    U.$('#prev').classList.add('hidden');
    var n = U.$('#next'); n.classList.add('hidden');
    var go = U.$('#start'); go.classList.remove('hidden'); go.textContent = 'انتقل إلى ' + p.name;
    go.onclick = function () { location.href = '../' + p.url + 'index.html'; };
    window.scrollTo(0, 0);
  }

  document.addEventListener('DOMContentLoaded', function () {
    U.$('#start').onclick = function () {
      U.$('#intro').classList.add('hidden'); U.$('#runner').classList.remove('hidden');
      U.$('#start').classList.add('hidden'); U.$('#next').classList.remove('hidden');
      render();
    };
    U.$('#prev').onclick = function () { if (i > 0) { i--; render(); window.scrollTo(0, 0); } };
    U.$('#next').onclick = function () {
      if (answers[i] === undefined) return;
      if (i < Q.length - 1) { i++; render(); window.scrollTo(0, 0); } else finish();
    };
  });
})();
