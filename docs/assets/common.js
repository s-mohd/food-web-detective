/* أدوات مشتركة لصفحات الأنشطة */
(function () {
  'use strict';
  var FW = window.FW, FWD = window.FWD;
  var ROOT = document.documentElement.getAttribute('data-root') || './';

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function h(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

  // الشريط العلوي: «الفهرس» يمينًا و«المسارات» يسارًا في كل صفحة
  function topbar(title) {
    var bar = h('<header class="topbar"><a href="' + ROOT + 'index.html" data-nav="home" aria-label="العودة إلى الفهرس">⌂ <span>الفهرس</span></a>' +
      '<div class="ttl">' + FWD.esc(title) + '</div>' +
      '<a href="' + ROOT + 'index.html#paths" data-nav="paths" aria-label="المسارات الثلاثة">⇄ <span>المسارات</span></a></header>');
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // تعريف رموز الرسومات مرة واحدة
  function injectArt() {
    if (!window.FW_ART) return;
    var holder = document.createElement('div');
    holder.innerHTML = FWD.defs(Object.keys(window.FW_ART));
    document.body.appendChild(holder.firstChild);
  }

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('fwd.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('fwd.' + k, JSON.stringify(v)); } catch (e) { /* التخزين غير متاح */ } }
  };

  // رسم خيار: نص أو صورة أو سلسلة مصغّرة
  function optHTML(o) {
    if (typeof o === 'string') return '<span>' + FWD.esc(o) + '</span>';
    if (o.img) return '<svg viewBox="0 0 120 120" width="110" height="110" role="img" aria-label="' + FWD.esc(FW.O[o.img].name) + '"><use href="#art-' + o.img + '"/></svg><span>' + FWD.esc(FW.O[o.img].label) + '</span>';
    if (o.chain) return FWD.chainSVG(o.chain, o.dirs, { gap: 90 });
    return '';
  }

  /* اختبار قصير بتغذية راجعة فورية لكل خيار.
     items: [{stem, opts, ok, fb[]}] — fb لكل خيار: سبب الخطأ والخطوة التالية. */
  function miniCheck(el, items, opts) {
    opts = opts || {};
    var answered = 0, correct = 0;
    el.innerHTML = '';
    items.forEach(function (it, qi) {
      var pics = it.opts.some(function (o) { return typeof o !== 'string'; });
      var box = h('<div class="card tight" data-q="' + qi + '"><p class="q">' + FW.ar(qi + 1) + '. ' + FWD.esc(it.stem) + '</p><div class="opts' + (pics ? ' pics' : '') + '"></div><div class="fbx" aria-live="polite"></div></div>');
      var wrap = $('.opts', box), fbx = $('.fbx', box), tries = 0, done = false;
      it.opts.forEach(function (o, oi) {
        var b = h('<button type="button" class="opt' + (pics ? ' pic' : '') + '"><span class="letter">' + 'أبجد'[oi] + '</span>' + optHTML(o) + '</button>');
        b.addEventListener('click', function () {
          if (done) return;
          tries++;
          var ok = oi === it.ok;
          b.classList.add(ok ? 'right' : 'wrong');
          fbx.innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✔ ' : '✘ ') + FWD.esc(it.fb[oi]) +
            (ok ? '' : '<span class="next">الخطوة التالية: اقرأ التلميح ثم جرّب خيارًا آخر.</span>') + '</div>';
          if (ok) {
            done = true; answered++; if (tries === 1) correct++;
            $$('.opt', wrap).forEach(function (x) { x.disabled = true; });
            if (answered === items.length && opts.onDone) opts.onDone(correct, items.length);
          }
        });
        wrap.appendChild(b);
      });
      el.appendChild(box);
    });
  }

  function stars(n, of) { var s = ''; for (var i = 0; i < of; i++) s += i < n ? '★' : '☆'; return s; }

  window.FWU = { $: $, $$: $$, h: h, topbar: topbar, injectArt: injectArt, store: store, optHTML: optHTML, miniCheck: miniCheck, stars: stars, ROOT: ROOT };

  document.addEventListener('DOMContentLoaded', function () {
    injectArt();
    var t = document.body.getAttribute('data-title');
    if (t) topbar(t);
    // زر الاستماع إلى التعليمات: في البطاقة الأولى من كل صفحة
    var key = document.body.getAttribute('data-audio'), first = $('main > .card');
    if (key && first) {
      var au = new Audio(ROOT + 'assets/audio/' + key + '.mp3'); au.preload = 'none';
      var b = h('<button type="button" class="btn secondary listen" aria-pressed="false">🔊 استمع إلى التعليمات</button>');
      b.onclick = function () { if (au.paused) { au.play(); } else { au.pause(); au.currentTime = 0; } };
      au.onplay = function () { b.textContent = '⏹ أوقف الصوت'; b.setAttribute('aria-pressed', 'true'); };
      au.onpause = au.onended = function () { b.textContent = '🔊 استمع إلى التعليمات'; b.setAttribute('aria-pressed', 'false'); };
      var host = $('div', first) || first; host.appendChild(b);
      window.__fwAudio = au;
    }
  });
})();
