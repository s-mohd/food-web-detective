/* داخل إطار الواقع المعزز: يبني الشبكة فوق بطاقة المحقّق ويستقبل الحالة من الصفحة الأم */
(function () {
  'use strict';
  var parentApi = window.parent && window.parent.__fwAR ? window.parent.__fwAR : { status: function () {}, ready: function () {} };
  var THREE = AFRAME.THREE;
  var world = document.getElementById('fw-world'), mk = document.getElementById('fw-marker'), scene = document.querySelector('a-scene');
  var assets = document.getElementById('assets'), loaded = {};
  function baseId(id) { return String(id).split('~')[0]; }
  function tex(id, src) {
    if (loaded[id]) return; loaded[id] = 1;
    var i = document.createElement('img'); i.id = id; i.src = src; assets.appendChild(i);
  }
  ['lost', 'one', 'only', 'shared'].forEach(function (k) { tex('tex-b-' + k, 'ar/badge-' + k + '.png'); });
  function pos3(xy) { var t = (910 - xy[1]) / 910; return { x: (xy[0] - 500) / 240, y: 0.62 + t * 1.45, z: 0.95 - t * 1.9 }; }
  function v(p) { return p.x.toFixed(3) + ' ' + p.y.toFixed(3) + ' ' + p.z.toFixed(3); }
  function ent(tag, attrs, parent) {
    var e = document.createElement(tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    (parent || world).appendChild(e); return e;
  }

  // view: {nodes:{id:[x,y]}, edges:[[a,b]], kinds:{id:'plant'|'animal'}}، st: {hi, lost, affected, dim}
  function render(view, st, scale) {
    world.setAttribute('scale', scale + ' ' + scale + ' ' + scale);
    while (world.firstChild) world.removeChild(world.firstChild);
    Object.keys(view.nodes).forEach(function (id) { tex('tex-' + baseId(id), 'ar/cards/' + baseId(id) + '.png'); });
    ent('a-plane', { rotation: '-90 0 0', width: 5.2, height: 3.6, position: '0 0.01 -0.1', color: '#fff4dc', material: 'side: double; transparent: true; opacity: 0.5' });
    var P = {};
    Object.keys(view.nodes).forEach(function (id) {
      var p = pos3(view.nodes[id]); P[id] = p;
      var lost = st.lost === id, dim = st.dim && st.dim[id], sc = lost ? 0.72 : 1;
      ent('a-cylinder', { position: p.x + ' ' + (p.y / 2) + ' ' + p.z, radius: 0.035, height: p.y, color: '#8a6a3b' });
      ent('a-cylinder', { position: p.x + ' 0.02 ' + p.z, radius: 0.28, height: 0.04, color: view.kinds[id] === 'plant' ? '#2f9e57' : '#e08a1e' });
      ent('a-image', { 'class': 'fw-card', 'data-node': id, src: '#tex-' + baseId(id), position: v(p), width: 0.88 * sc, height: 1.03 * sc, rotation: '-12 0 0',
        material: 'transparent: true; alphaTest: 0.4; opacity: ' + (dim ? 0.35 : 1) });
      var badge = lost ? 'lost' : (st.affected && st.affected[id]);
      if (badge) ent('a-image', { 'class': 'fw-badge', src: '#tex-b-' + badge, position: p.x + ' ' + (p.y + 0.68) + ' ' + (p.z + 0.02), width: 0.9, height: 0.23,
        material: 'transparent: true; alphaTest: 0.4', animation: 'property: position; dir: alternate; loop: true; dur: 700; to: ' + p.x + ' ' + (p.y + 0.76) + ' ' + (p.z + 0.02) });
    });
    view.edges.forEach(function (e) {
      var a = P[e[0]], b = P[e[1]], key = e[0] + '>' + e[1];
      var A = new THREE.Vector3(a.x, a.y, a.z), B = new THREE.Vector3(b.x, b.y, b.z);
      var dir = B.clone().sub(A).normalize();
      var s = A.clone().add(dir.clone().multiplyScalar(0.5)), t = B.clone().sub(dir.clone().multiplyScalar(0.55));
      var len = t.clone().sub(s).length();
      var hi = st.hi && st.hi[key], col = hi ? (hi.color || '#e07a00') : '#24323b';
      var q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      var mid = s.clone().add(t).multiplyScalar(0.5);
      var g = ent('a-entity', { position: mid.x.toFixed(3) + ' ' + mid.y.toFixed(3) + ' ' + mid.z.toFixed(3), 'class': 'fw-arrow', 'data-edge': key });
      var orient = function () { g.object3D.quaternion.copy(q); };
      if (g.hasLoaded) orient(); else g.addEventListener('loaded', orient);
      ent('a-cylinder', { radius: hi ? 0.055 : 0.035, height: len, color: col }, g);
      ent('a-cone', { 'radius-bottom': hi ? 0.13 : 0.1, 'radius-top': 0, height: 0.22, position: '0 ' + (len / 2 + 0.11) + ' 0', color: col }, g);
      if (hi) ent('a-sphere', { 'class': 'fw-energy', radius: 0.09, color: '#ffd23f', position: '0 ' + (-len / 2) + ' 0',
        animation: 'property: position; from: 0 ' + (-len / 2) + ' 0; to: 0 ' + (len / 2) + ' 0; dur: 1300; loop: true; easing: linear' }, g);
    });
  }
  function stop() {
    var vid = document.querySelector('video');
    if (vid && vid.srcObject) vid.srcObject.getTracks().forEach(function (t) { t.stop(); });
  }
  mk.addEventListener('markerFound', function () { parentApi.status('found'); });
  mk.addEventListener('markerLost', function () { parentApi.status('lost'); });
  window.addEventListener('camera-error', function () { parentApi.status('error'); });
  window.addEventListener('arjs-video-loaded', function () { parentApi.status('searching'); });
  window.FWAR = { render: render, stop: stop };
  if (scene.hasLoaded) parentApi.ready(); else scene.addEventListener('loaded', function () { parentApi.ready(); });
})();
