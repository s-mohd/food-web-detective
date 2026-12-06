/* يرسم الشبكات والسلاسل الغذائية بصيغة SVG نصية — يعمل في المتصفح وفي Node (لبناء الكتاب). */
(function (root) {
  'use strict';
  var FW = root.FW;
  var INK = '#24323b';
  var CW = 176, CH = 206; // حجم بطاقة الكائن

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // رموز الرسومات تُعرّف مرة واحدة في الصفحة ثم تُستعمل عبر <use>
  function defs(ids) {
    var art = root.FW_ART || {};
    var out = '';
    ids.forEach(function (id) {
      if (!art[id]) return;
      out += '<symbol id="art-' + id + '" viewBox="' + art[id].vb + '">' + art[id].body + '</symbol>';
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>' + out + '</defs></svg>';
  }

  function nodeCard(id, x, y, st, opt) {
    var base = String(id).split('~')[0];
    var o = FW.O[base] || { label: '؟', kind: 'other' };
    var plant = o.kind === 'plant';
    var cls = 'fw-node' + (st.selected && st.selected[id] ? ' is-selected' : '') + (st.disabled && st.disabled[id] ? ' is-disabled' : '') +
      (st.lost === id ? ' is-lost' : '') + (st.affected && st.affected[id] ? ' is-affected' : '') + (st.dim && st.dim[id] ? ' is-dim' : '');
    var stroke = plant ? '#2f9e57' : '#e08a1e';
    if (st.selected && st.selected[id]) stroke = '#2b7fd0';
    var a = opt.interactive ? ' role="button" tabindex="0" aria-label="' + esc(o.name || o.label) + '"' : '';
    var s = '<g class="' + cls + '" data-node="' + id + '" transform="translate(' + (x - CW / 2) + ',' + (y - CH / 2) + ')"' + a + '>';
    s += '<rect class="fw-card" x="0" y="0" width="' + CW + '" height="' + CH + '" rx="22" fill="#fffaf0" stroke="' + stroke + '" stroke-width="' + (st.selected && st.selected[id] ? 7 : 4) + '"/>';
    if (id === '?') {
      s += '<text x="' + CW / 2 + '" y="125" text-anchor="middle" font-size="96" font-weight="800" fill="' + INK + '">؟</text>';
    } else {
      var shrink = st.lost === id ? 30 : 0;
      s += '<use href="#art-' + base + '" x="' + (23 + shrink / 2) + '" y="' + (4 + shrink / 2) + '" width="' + (130 - shrink) + '" height="' + (130 - shrink) + '"/>';
      s += '<rect x="8" y="138" width="' + (CW - 16) + '" height="60" rx="14" fill="' + (plant ? '#e3f4e6' : '#fdebd2') + '"/>';
      var fs = o.label.length > 6 ? 30 : 42;
      s += '<text x="' + CW / 2 + '" y="' + (o.label.length > 6 ? 178 : 182) + '" text-anchor="middle" direction="rtl" font-size="' + fs + '" font-weight="800" fill="' + INK + '">' + esc(o.label) + '</text>';
    }
    if (st.lost === id) s += badge('قلّ عدده ↓', '#d9493b');
    if (st.disabled && st.disabled[id]) {
      s += '<rect x="0" y="0" width="' + CW + '" height="' + CH + '" rx="22" fill="#ffffff" opacity=".62"/>';
      s += '<path d="M28 28 L122 122 M122 28 L28 122" stroke="#d9493b" stroke-width="9" stroke-linecap="round"/>';
      s += badge('معطّل مؤقتًا', '#6b4fa0');
    }
    if (st.affected && st.affected[id]) s += badge(st.affected[id], '#b5520c');
    if (opt.marks && opt.marks[id]) s += '<g transform="translate(' + (CW - 30) + ',-16)"><circle r="26" cx="14" cy="14" fill="' + opt.marks[id].c + '" stroke="#fff" stroke-width="4"/><text x="14" y="26" text-anchor="middle" font-size="32" font-weight="800" fill="#fff">' + opt.marks[id].t + '</text></g>';
    return s + '</g>';
  }
  function badge(t, c, below) {
    var y = below ? CH - 14 : -28;
    var w = Math.max(120, t.length * 19 + 30);
    return '<g transform="translate(' + (CW / 2 - w / 2) + ',' + y + ')"><rect width="' + w + '" height="46" rx="23" fill="' + c + '" stroke="#fff" stroke-width="3"/><text x="' + (w / 2) + '" y="33" text-anchor="middle" direction="rtl" font-size="28" font-weight="800" fill="#fff">' + esc(t) + '</text></g>';
  }

  // نقطة التقاء الخط مع حافة البطاقة
  function edgePoint(cx, cy, tx, ty, pad) {
    var dx = tx - cx, dy = ty - cy;
    var hw = CW / 2 + pad, hh = CH / 2 + pad;
    var t = Math.min(dx !== 0 ? hw / Math.abs(dx) : 1e9, dy !== 0 ? hh / Math.abs(dy) : 1e9);
    return [cx + dx * t, cy + dy * t];
  }

  function arrow(x1, y1, x2, y2, o) {
    o = o || {};
    var a = edgePoint(x1, y1, x2, y2, 4), b = edgePoint(x2, y2, x1, y1, 8);
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, hl = o.head || 30, hw = o.headW || 17;
    var bx = b[0] - ux * hl, by = b[1] - uy * hl;
    var col = o.color || INK, w = o.width || 7;
    var dash = o.dash ? ' stroke-dasharray="14 12"' : '';
    var s = '<g class="fw-edge' + (o.cls ? ' ' + o.cls : '') + '"' + (o.key ? ' data-edge="' + o.key + '"' : '') + '>';
    if (o.halo) s += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="' + o.halo + '" stroke-width="' + (w + 12) + '" stroke-linecap="round" opacity=".45"/>';
    s += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"' + dash + '/>';
    if (!o.noHead) s += '<polygon points="' + b[0].toFixed(1) + ',' + b[1].toFixed(1) + ' ' + (bx - uy * hw).toFixed(1) + ',' + (by + ux * hw).toFixed(1) + ' ' + (bx + uy * hw).toFixed(1) + ',' + (by - ux * hw).toFixed(1) + '" fill="' + col + '"/>';
    if (o.flow) s += '<circle r="10" fill="#ffd23f" stroke="' + INK + '" stroke-width="3"><animateMotion dur="1.6s" repeatCount="indefinite" path="M' + a[0].toFixed(1) + ',' + a[1].toFixed(1) + ' L' + bx.toFixed(1) + ',' + by.toFixed(1) + '"/></circle>';
    return s + '</g>';
  }

  /* web: كائن شبكة من FW.WEBS أو اسمها. st: حالة العرض. */
  function webSVG(web, st, opt) {
    if (typeof web === 'string') web = FW.WEBS[web];
    st = st || {}; opt = opt || {};
    var N = web.nodes;
    var title = opt.title || web.title;
    var xs = [], ys = [];
    Object.keys(N).forEach(function (k) { xs.push(N[k][0]); ys.push(N[k][1]); });
    var padX = (st.lost || (st.affected && Object.keys(st.affected).length)) ? 80 : 14;
    var x0 = Math.min.apply(null, xs) - CW / 2 - padX, y0 = Math.min.apply(null, ys) - CH / 2 - 40;
    var vw = Math.max.apply(null, xs) + CW / 2 + padX - x0, vh = Math.max.apply(null, ys) + CH / 2 + 30 - y0;
    var s = '<svg class="fw-web" xmlns="http://www.w3.org/2000/svg" viewBox="' + x0 + ' ' + y0 + ' ' + vw + ' ' + vh + '" role="img" aria-label="' + esc(title) + '">';
    s += '<title>' + esc(title) + '</title><desc>' + esc(describe(web)) + '</desc>';
    web.edges.forEach(function (e) {
      var k = e[0] + '>' + e[1], f = N[e[0]], t = N[e[1]];
      var off = (st.disabled && (st.disabled[e[0]] || st.disabled[e[1]]));
      var hi = st.hi && st.hi[k];
      var o = { key: k, color: INK };
      if (off) { o.color = '#a9b1b8'; o.dash = true; o.cls = 'is-off'; }
      else if (hi) { o.color = hi.color || '#e07a00'; o.width = 11; o.halo = hi.halo || '#ffd23f'; o.flow = !opt.static; o.head = 36; o.headW = 21; o.cls = 'is-hi'; }
      else if (st.fade) { o.color = '#9aa6af'; }
      s += arrow(f[0], f[1], t[0], t[1], o);
    });
    Object.keys(N).forEach(function (id) { s += nodeCard(id, N[id][0], N[id][1], st, opt); });
    return s + '</svg>';
  }

  // وصف نصي للشبكة (للنص البديل وقارئات الشاشة)
  function describe(web) {
    if (web.chain) return web.chain.map(function (id) { return FW.O[id].name; }).join(' ← ');
    return 'الأسهم من الغذاء إلى الكائن الذي يأكله: ' + web.edges.map(function (e) { return FW.O[e[0]].name + ' ← ' + FW.O[e[1]].name; }).join('، ') + '.';
  }

  /* سلسلة أفقية من اليمين إلى اليسار. dirs[i]: 1 من i إلى i+1، ‎-1 عكسه، 2 باتجاهين، 0 بلا سهم */
  function chainSVG(ids, dirs, opt) {
    opt = opt || {};
    var n = ids.length, gap = opt.gap || 110, step = CW + gap;
    var W = n * CW + (n - 1) * gap + 40, H = CH + 76;
    var st = opt.state || {};
    var label = opt.title || ids.map(function (id) { return id === '?' ? '؟' : FW.O[id].name; }).join(' ، ');
    var s = '<svg class="fw-chain" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">';
    s += '<title>' + esc(label) + '</title>';
    var xs = ids.map(function (_, i) { return W - 20 - CW / 2 - i * step; });
    var y = H / 2 + 14;
    for (var i = 0; i < n - 1; i++) {
      var d = dirs ? dirs[i] : 1;
      var key = ids[i] + '>' + ids[i + 1];
      var hi = st.hi && st.hi[i];
      var o = { color: hi ? '#e07a00' : INK, width: hi ? 10 : 7, halo: hi ? '#ffd23f' : null, flow: hi && !opt.static, key: key };
      if (d === 1) s += arrow(xs[i], y, xs[i + 1], y, o);
      else if (d === -1) s += arrow(xs[i + 1], y, xs[i], y, o);
      else if (d === 2) { s += arrow(xs[i], y - 16, xs[i + 1], y - 16, o); s += arrow(xs[i + 1], y + 16, xs[i], y + 16, o); }
    }
    ids.forEach(function (id, i) { s += nodeCard(id, xs[i], y, st, opt); });
    return s + '</svg>';
  }

  function cardSVG(id, st) {
    st = st || {};
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + CW + ' ' + CH + '" width="' + CW * 2 + '" height="' + CH * 2 + '">' + nodeCard(id, CW / 2, CH / 2, st, {}) + '</svg>';
  }
  function badgeSVG(t, c) {
    var w = Math.max(120, t.length * 19 + 30);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' 46" width="' + w * 2 + '" height="92"><rect width="' + w + '" height="46" rx="23" fill="' + c + '" stroke="#fff" stroke-width="3"/><text x="' + (w / 2) + '" y="33" text-anchor="middle" direction="rtl" font-size="28" font-weight="800" font-family="Tajawal" fill="#fff">' + esc(t) + '</text></svg>';
  }
  root.FWD = { cardSVG: cardSVG, badgeSVG: badgeSVG, defs: defs, webSVG: webSVG, chainSVG: chainSVG, arrow: arrow, describe: describe, esc: esc, CW: CW, CH: CH };
})(typeof window !== 'undefined' ? window : globalThis);
