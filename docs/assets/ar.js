/* مسرح الشبكة: يعرض الحالة نفسها رسمًا ثنائي الأبعاد (النسخة المصوّرة) وواقعًا معززًا فوق بطاقة المحقّق (AR.js + A-Frame). */
(function () {
  'use strict';
  var FW = window.FW, FWD = window.FWD, U = window.FWU;
  var ROOT = U.ROOT;

  function baseId(id) { return String(id).split('~')[0]; }


  function Stage(opts) {
    this.web = FW.WEBS[opts.web];
    this.el2d = opts.el2d;      // حاوية الرسم المصوّر
    this.arHost = opts.arHost;  // حاوية مشهد الواقع المعزز
    this.onStatus = opts.onStatus || function () {};
    this.scale = opts.scale || 0.42;
    this.state = {};
    this.ar = false;
  }

  // st: {nodes:{id:[x,y]} اختياري، edges:[...] اختياري، hi, lost, affected:{id:'one'|'only'|'shared'}, dim, layout2d: html اختياري}
  Stage.prototype.set = function (st) {
    this.state = st || {};
    this.render2d();
    if (this.ar && this.sceneReady) this.render3d();
  };

  Stage.prototype.view = function () {
    var st = this.state, web = this.web;
    var nodes = st.nodes || web.nodes;
    var edges = (st.edges || web.edges).filter(function (e) { return nodes[e[0]] && nodes[e[1]]; });
    return { nodes: nodes, edges: edges };
  };

  var AFF = { one: 'مصدر غذاء يقلّ', only: 'الغذاء الوحيد يقلّ', shared: 'كائن مشترك' };

  Stage.prototype.render2d = function () {
    var st = this.state;
    if (st.layout2d) { this.el2d.innerHTML = st.layout2d; return; }
    var vw = this.view();
    var aff = {};
    Object.keys(st.affected || {}).forEach(function (k) { aff[k] = AFF[st.affected[k]]; });
    this.el2d.innerHTML = FWD.webSVG({ title: st.title || this.web.title, nodes: vw.nodes, edges: vw.edges },
      { hi: st.hi, lost: st.lost, affected: aff, dim: st.dim, selected: st.selected }, { interactive: !!st.interactive });
  };

  // ---------- الواقع المعزز ----------
  Stage.prototype.canUseCamera = function () {
    return !!(window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  };

  Stage.prototype.startAR = function () {
    var self = this;
    if (!this.canUseCamera()) return Promise.reject(new Error('nocamera'));
    this.onStatus('loading');
    return new Promise(function (res) {
      window.__fwAR = {
        status: function (k) { self.onStatus(k); },
        ready: function () { self.sceneReady = true; self.render3d(); res(); }
      };
      self.arHost.innerHTML = '<iframe id="ar-frame" title="مشهد الواقع المعزز" allow="camera; fullscreen" src="' + ROOT + 'assets/ar-frame.html"></iframe>';
      document.body.classList.add('ar-on');
      self.ar = true;
    });
  };

  Stage.prototype.frame = function () { var f = this.arHost.querySelector('iframe'); return f && f.contentWindow; };

  Stage.prototype.stopAR = function () {
    var w = this.frame();
    try { if (w && w.FWAR) w.FWAR.stop(); } catch (e) { /* تجاهل */ }
    this.arHost.innerHTML = '';
    this.ar = false; this.sceneReady = false;
    document.body.classList.remove('ar-on');
  };

  Stage.prototype.render3d = function () {
    var w = this.frame();
    if (!w || !w.FWAR) return;
    var vw = this.view(), kinds = {};
    Object.keys(vw.nodes).forEach(function (id) { kinds[id] = FW.O[baseId(id)].kind; });
    w.FWAR.render({ nodes: vw.nodes, edges: vw.edges, kinds: kinds }, this.state, this.scale);
  };

  window.FWStage = Stage;
})();
