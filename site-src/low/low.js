(function () {
  'use strict';
  var FW = window.FW, FWD = window.FWD, U = window.FWU;
  var R = FW.LOW_ROUNDS, r = 0, slots, dirs, pool, tries, solved, starsTotal = 0, mode = 'play';
  // dirs: 0 = لم يُحدَّد، 1 = من الخانة اليمنى إلى اليسرى (←)، ‎-1 = العكس (→)
  function shuffle(a) {
    var b = a.slice();
    do { for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } }
    while (b.join() === a.join());
    return b;
  }
  function art(id, s) { return '<svg viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true"><use href="#art-' + id + '"/></svg>'; }

  function startRound() {
    var c = R[r].chain; slots = [null, null, null]; dirs = [0, 0]; pool = shuffle(c); tries = 0; solved = false; mode = 'play';
    U.$('#round-title').textContent = 'الجولة ' + FW.ar(r + 1) + ' من ' + FW.ar(R.length);
    U.$('#fb').innerHTML = R[r].demo ? '<div class="feedback hint">💡 ابدأ بالنبات: هو الذي يصنع غذاءه بنفسه.</div>' : '';
    setAction('تحقّق', check);
    draw();
  }
  function draw() {
    var b = '';
    for (var i = 0; i < 3; i++) {
      var id = slots[i];
      b += '<button type="button" class="slot' + (id ? ' filled' : '') + '" data-slot="' + i + '" aria-label="' + (id ? 'الخانة ' + FW.ar(i + 1) + ': ' + FW.O[id].name + '. اضغط لإعادتها' : 'الخانة ' + FW.ar(i + 1) + ' فارغة') + '">' +
        (id ? art(id, 86) + '<span>' + FW.O[id].label + '</span>' : '<span>' + (i === 0 ? 'البداية' : i === 2 ? 'النهاية' : 'الوسط') + '</span>') + '</button>';
      if (i < 2) b += '<button type="button" class="arrowbtn" data-arrow="' + i + '" aria-label="السهم ' + FW.ar(i + 1) + ': ' + (dirs[i] === 0 ? 'لم يُحدَّد' : dirs[i] === 1 ? 'من اليمين إلى اليسار' : 'من اليسار إلى اليمين') + '">' + (dirs[i] === 0 ? '؟' : dirs[i] === 1 ? '←' : '→') + '</button>';
    }
    U.$('#board').innerHTML = b;
    U.$('#pool').innerHTML = pool.map(function (id) {
      return '<button type="button" class="cardbtn" data-card="' + id + '">' + art(id, 90) + '<span>' + FW.O[id].label + '</span></button>';
    }).join('');
    U.$$('#board .slot').forEach(function (el) {
      el.onclick = function () {
        if (solved) return;
        var i = +el.getAttribute('data-slot');
        if (slots[i]) { pool.push(slots[i]); slots[i] = null; draw(); }
      };
    });
    U.$$('#board .arrowbtn').forEach(function (el) {
      el.onclick = function () {
        if (solved) return;
        var i = +el.getAttribute('data-arrow');
        dirs[i] = dirs[i] === 1 ? -1 : 1;
        draw(); U.$('[data-arrow="' + i + '"]').focus();
      };
    });
    U.$$('#pool .cardbtn').forEach(function (el) {
      el.onclick = function () {
        var id = el.getAttribute('data-card'), k = slots.indexOf(null);
        if (k < 0) return;
        slots[k] = id; pool.splice(pool.indexOf(id), 1); draw();
      };
    });
  }

  function check() {
    var c = R[r].chain;
    if (slots.indexOf(null) >= 0 || dirs.indexOf(0) >= 0) {
      U.$('#fb').innerHTML = '<div class="feedback hint">ضع الصور الثلاث في الخانات، واضغط على كل سهم ليظهر اتجاهه.</div>';
      return;
    }
    tries++;
    var orderOk = slots.every(function (id, i) { return id === c[i]; });
    var reversed = slots.every(function (id, i) { return id === c[2 - i]; });
    U.$$('#board .slot').forEach(function (el, i) { el.classList.add(slots[i] === c[i] ? 'good' : 'bad'); });
    if (!orderOk) {
      var why = reversed ? 'رتّبتها من الآكل إلى غذائه. السلسلة تبدأ بالنبات.' : (slots[0] !== c[0] ? 'خانة البداية للنبات الذي يصنع غذاءه.' : 'تحقّق من الكائنين الأخيرين.');
      U.$('#fb').innerHTML = '<div class="feedback no">✘ حدّد أولًا من يأكل من. ' + why + '<span class="next">💡 ' + FWD.esc(R[r].q) + ' اضغط على الخانة الحمراء لتعيد صورتها، ثم جرّب مرة أخرى.</span></div>';
      return;
    }
    var arrowsOk = dirs[0] === 1 && dirs[1] === 1;
    U.$$('#board .arrowbtn').forEach(function (el, i) { el.classList.add(dirs[i] === 1 ? 'good' : 'bad'); });
    if (!arrowsOk) {
      U.$('#fb').innerHTML = '<div class="feedback no">✘ الترتيب صحيح، لكن انتبه لاتجاه السهم.<span class="next">💡 السهم يتجه من الغذاء إلى الكائن الذي يأكله. اضغط على السهم الأحمر لتقلبه، ثم اضغط «تحقّق».</span></div>';
      return;
    }
    solved = true;
    var s = tries === 1 ? 3 : tries === 2 ? 2 : 1; starsTotal += s;
    U.$('#stars').textContent = U.stars(s, 3);
    var o = FW.O;
    U.$('#fb').innerHTML = '<div class="feedback ok">✔ أحسنت! ' + FW.eats(c[1], c[0]) + '، و' + FW.eats(c[2], c[1]) +
      '. تنتقل الطاقة من ' + o[c[0]].name + ' إلى ' + o[c[1]].name + ' ثم إلى ' + o[c[2]].name + '.</div><div class="diagram">' + FWD.chainSVG(c, [1, 1], { state: { hi: { 0: 1, 1: 1 } } }) + '</div>';
    setAction(r < R.length - 1 ? 'الجولة التالية' : 'ابدأ التقويم القصير', function () {
      if (r < R.length - 1) { r++; U.$('#stars').textContent = ''; startRound(); U.$('#game').scrollIntoView(); }
      else startCheck();
    });
  }

  function startCheck() {
    U.$('#game').classList.add('hidden');
    U.$('#check-wrap').classList.remove('hidden');
    setAction('أنهيت التقويم؟ اعرض النتيجة', null);
    U.$('#action').disabled = true;
    U.miniCheck(U.$('#check'), FW.LOW_CHECK, { onDone: function (ok, n) {
      U.store.set('low', { stars: starsTotal, check: ok, of: n });
      U.$('#action').disabled = false;
      setAction('اعرض النتيجة', showDone);
    } });
    window.scrollTo(0, 0);
  }
  function showDone() {
    var st = U.store.get('low', {});
    U.$('#done').classList.remove('hidden');
    U.$('#final-stars').textContent = '★ ' + FW.ar(st.stars) + ' من ' + FW.ar(R.length * 3);
    U.$('#done-msg').innerHTML = 'أجبت من المحاولة الأولى عن <b>' + FW.ar(st.check) + ' من ' + FW.ar(st.of) + '</b> أسئلة. ' +
      (st.check >= 2 ? 'أنت جاهز لنشاط الواقع المعزز المشترك.' : 'راجع المثال في أعلى الصفحة، ثم انتقل إلى النشاط المشترك، وسيساعدك معلّمك.');
    setAction('انتقل إلى النشاط المشترك', function () { location.href = '../shared/index.html'; });
    U.$('#done').scrollIntoView();
  }
  function setAction(t, fn) { var b = U.$('#action'); b.textContent = t; b.disabled = false; b.onclick = fn; }

  document.addEventListener('DOMContentLoaded', function () {
    U.$('#example').innerHTML = FWD.chainSVG(['grass', 'grasshopper', 'lizard'], [1, 1], { title: 'مثال: العشب ← الجراد ← السحلية' });
    startRound();
  });
})();
