(function () {
  'use strict';
  var FW = window.FW, FWD = window.FWD, U = window.FWU;
  document.addEventListener('DOMContentLoaded', function () {
    U.$('#objective').textContent = FW.OBJECTIVE;
    U.$('#opening-q').textContent = FW.OPENING;
    var g = U.$('#garden');
    g.innerHTML = FWD.webSVG('garden');
    U.$('#reveal').addEventListener('click', function () {
      var hi = {};
      FW.eatersOf(FW.WEBS.garden, 'grasshopper').forEach(function (e) { hi['grasshopper>' + e] = {}; });
      g.innerHTML = FWD.webSVG('garden', { hi: hi, lost: 'grasshopper', affected: { lizard: 'غذاؤها يقلّ', sparrow: 'غذاؤه يقلّ' } });
      U.$('#reveal-fb').innerHTML = '<div class="feedback ok">يخرج من الجراد سهمان: إلى السحلية وإلى العصفور. الجراد هو غذاؤهما في هذه الشبكة، فإذا قلّ عدده يقلّ الغذاء المتاح للسحلية وللعصفور. هكذا يفكّر المحقّق: يتتبّع السهم الخارج من الكائن الذي قلّ عدده.</div>';
    });
    var res = U.store.get('quiz', null);
    if (res) {
      var p = FW.PATHS[res.route];
      U.$('#mypath').innerHTML = 'درجتك في الاختبار: <b>' + FW.ar(res.score) + ' من ١٠٠</b> — مسارك: <span class="path-tag ' + res.route + '">' + p.sym + ' ' + p.name + '</span>';
      var card = U.$('.pathcard.' + res.route); if (card) card.classList.add('current');
      var a = U.$('#main-action'); a.textContent = 'انتقل إلى ' + p.name; a.href = p.url + 'index.html';
    }
  });
})();
