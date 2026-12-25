/* VDM engine core on the Las Vegas Guide's own engine.
 * The Guide's scene, sun, shadows, haze, sky, landscape, post-processing, camera rig and gestures run unchanged from the
 * copies in app/base/js (see app/base/COPIED-FROM.txt). This file puts the same VDM API that app/engine/core.js offers
 * (VDM.use, VDM.boot, VDM.hold, VDM.DUSK, ctx) on top of them, and a small MapLibre-like ctx.map on the Guide's rig.
 * MapLibre is not loaded.
 *
 * Load order on a page: three r128, app/base/js/{core,landmarks,resortkit,resorts-*,landscape,strip,app}.js, this file,
 * app/engine/tiles.js, modules, then VDM.boot(opts).
 *
 * World frame: the Guide's own linear rule, for the whole region:
 *   X = (lng + 115.1725) * 89900, Z = -(lat - 36.115) * 111000 (metres, X east, Y up, Z south).
 * A true-metre object placed at (lng, lat) is scaled by kx = 89900 / (111319.49 cos lat) across and kz = 111000 / 111319.49
 * north-south (0.99 to 1.01) so it sits exactly on the map data; ctx.addLocal and ctx.geo.tile do that for you.
 * Zoom rule (ctx.map, #v=): eye-to-target distance d = 0.5 * H / tan(fov / 2) * 78271.517 * cos(lat) / 2^zoom, with H the
 * map's height in CSS pixels and fov the Guide camera's vertical field of view (40 degrees on a landscape screen, up to 56
 * on a tall phone). That is MapLibre's own rule (512 px tiles) solved for the same metres per pixel, so a #v= link frames
 * about the same ground as it did in MapLibre. */
(function () {
  'use strict';
  var T = window.THREE, VX = window.VX;
  var Q = new URLSearchParams(location.search);
  var SHOT = Q.get('shot') === '1';
  var PHONE = !!(VX && VX.LITE);
  var LON0 = -115.1725, LAT0 = 36.115, KX = 89900, KY = 111000, EARTH = 40075016.686, MPD = EARTH / 360, D2R = Math.PI / 180;
  var REGION_LL = { west: -115.65, east: -113.90, south: 35.10, north: 36.82 };

  var VDM = window.VDM = window.VDM || {};
  VDM.modules = VDM.modules || []; VDM.ctx = null; VDM.SHOT = SHOT; VDM.PHONE = PHONE; VDM.engine = 'guide';

  /* ---------- the timing aid (app/PERFORMANCE.md "Where a frame's time goes") ----------
     &perf=1 (or calling VDM.perf() once) times every part of every frame on the main thread: the Guide's camera and scene
     update, its names, each module's frame, the tile system (choosing tiles, putting them on screen), and the drawing split
     by pass (mirror, scene, shadow maps, sun pass, bloom, final). VDM.perf(seconds) returns a summary of the last seconds
     (default 3; VDM.perf(4, 'moving') or 'still': one short line, mean/95th of the 16 biggest parts), moving and still frames apart: frames a second, the gap between frames, and for each part its mean,
     median, 95th percentile and worst in ms, biggest first. Parts starting with "~" or "draw." are inside another part
     ("draw." inside "draw"), so they are not extra time; "msg." is work done between frames (worker results arriving).
     Off: one property check a frame. */
  var PF = { recs: [], pend: {}, cur: null, fs: 0, ls: 0, wrapped: false };
  PF.start = function () { var now = performance.now(); PF.cur = PF.pend; PF.pend = {}; PF.fs = now; return now; };
  PF.lap = function (k, t0) { var n = performance.now(), c = PF.cur || PF.pend; c[k] = (c[k] || 0) + n - t0; return n; };
  PF.add = function (k, ms) { var c = PF.cur || PF.pend; c[k] = (c[k] || 0) + ms; };
  PF.end = function (moving) { var now = performance.now(), c = PF.cur || {}; c.frame = now - PF.fs;
    var inf = VX && VX.sceneInfo; PF.recs.push({ t: PF.fs, iv: PF.ls ? PF.fs - PF.ls : 0, mv: !!(moving || VX.moving), c: c, calls: inf ? inf.calls : 0 }); PF.ls = PF.fs; PF.cur = null;
    while (PF.recs.length && PF.recs[0].t < now - 12000) PF.recs.shift();
    /* the browser's own work after the frame (style, layout, paint of the page and the names canvas, then other queued
       tasks): the time until a message sent now arrives, counted as "after" with the frame's record */
    var rec = PF.recs[PF.recs.length - 1]; PF.after = rec; PF.ae = performance.now(); PF.mc.port2.postMessage(0); };
  PF.mc = new MessageChannel(); PF.mc.port1.onmessage = function () { if (PF.after) { PF.after.c['after'] = performance.now() - PF.ae; PF.after = null; } };
  function perfOn() { if (!VX || SHOT) return false; VX.PF = PF; if (VDM.ctx && VDM.ctx.scene) perfWrap(); return true; }
  /* the drawing, split by pass: renderer.render is timed and named by what it draws into */
  function perfWrap() { if (PF.wrapped || !VX.renderer || !VX.strip) return; PF.wrapped = true;
    var R = VX.renderer, r0 = R.render, sc = VX.strip.scene, rs0 = VX.renderStrip, um0 = sc.updateMatrixWorld;
    R.render = function (s, cam) { if (!VX.PF) return r0.apply(this, arguments); var t = performance.now(); r0.apply(this, arguments); var P = VX.post, k;
      if (s === sc) { var tg = R.getRenderTarget(); k = P && tg === P.rt ? 'draw.scene' : VX.mirror && tg === VX.mirror.rt ? 'draw.mirror' : 'draw.shadowmaps'; }
      else { var m = P && P.quad && P.quad.material, L = P && P.lit; k = L && (m === L.lm || m === L.cm) ? 'draw.sunpass' : P && m === P.fin ? 'draw.final' : 'draw.bloom'; }
      PF.add(k, performance.now() - t); };
    VX.renderStrip = function () { if (!VX.PF) return rs0.apply(this, arguments); var t = performance.now(); rs0.apply(this, arguments); PF.add('draw', performance.now() - t); };
    var UP = VX.strip.updaters || []; UP.forEach(function (f, i) { UP[i] = function (t, dt) { if (!VX.PF) return f(t, dt); var t0 = performance.now(); f(t, dt); PF.add('~guide.u' + i, performance.now() - t0); }; });   // the Guide's moving parts, one by one
    sc.updateMatrixWorld = function () { if (!VX.PF) return um0.apply(this, arguments); var t = performance.now(); um0.apply(this, arguments); PF.add('~draw.matrices', performance.now() - t); };
  }
  function q(a, p) { return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0; }
  function r1(x) { return Math.round(x * 10) / 10; }
  VDM.perf = function (sec, fmt) {
    if (!VX || !VX.PF) return perfOn() ? 'timing is on now: ask again in a few seconds' : 'no timing in picture mode';
    var now = performance.now(), from = sec === 0 && PF.mark ? PF.mark : now - (sec || 3) * 1000, out = { level: VX.TIER, pr: VX.renderer.getPixelRatio(), lite: !!VX.LITE };
    [['moving', true], ['still', false]].forEach(function (g) {
      var rs = PF.recs.filter(function (r) { return r.t >= from && r.mv === g[1]; }); if (!rs.length) return;
      var iv = rs.map(function (r) { return r.iv; }).filter(function (x) { return x > 0; }).sort(function (a, b) { return a - b; }), keys = {};
      rs.forEach(function (r) { for (var k in r.c) keys[k] = 1; });
      var parts = Object.keys(keys).map(function (k) { var a = rs.map(function (r) { return r.c[k] || 0; }).sort(function (x, y) { return x - y; }), s = 0; a.forEach(function (x) { s += x; });
        return [k, r1(s / a.length), r1(q(a, 0.5)), r1(q(a, 0.95)), r1(a[a.length - 1])]; }).sort(function (a, b) { return b[1] - a[1]; });
      var calls = rs.map(function (r) { return r.calls; }).sort(function (a, b) { return a - b; });
      out[g[0]] = { frames: rs.length, fps: iv.length ? r1(1000 / q(iv, 0.5)) : 0, gap: [r1(q(iv, 0.5)), r1(q(iv, 0.95)), r1(iv.length ? iv[iv.length - 1] : 0)], calls: q(calls, 0.5),
        parts: parts.map(function (p) { return p[0] + ' ' + p.slice(1).join('/'); }) };
    });
    if (fmt) { var G = out[fmt]; if (!G) return fmt + ': none'; return fmt + ' n' + G.frames + ' fps ' + G.fps + ' gap ' + G.gap.join('/') + ' calls ' + G.calls + ' | ' +
      G.parts.slice(0, 16).map(function (p) { var a = p.split(' '), v = a[1].split('/'); return a[0].replace(/^mod:/, '').replace(/^draw\./, 'd.') + ' ' + v[0] + '/' + v[2]; }).join(', '); }
    var ctx = VDM.ctx; if (ctx && ctx.scene) { var n = 0, vis = 0; ctx.scene.traverseVisible(function (o) { vis++; }); ctx.scene.traverse(function () { n++; }); out.objects = { all: n, visible: vis }; }
    if (ctx && ctx.tiles && ctx.tiles.stats) { var st = ctx.tiles.stats(); out.tiles = { queued: st.queued, arriving: st.arriving, kept: st.kept }; }
    return out;
  };
  VDM.perfMark = function () { PF.mark = performance.now(); if (!VX.PF) perfOn(); return 'mark'; };   // VDM.perf(0, ...) then sums up since this mark
  /* VDM.perfCalls(): the objects that would be drawn from the camera now (visible and in view), counted by where they
     hang in the scene (the Guide's groups, each tile layer, each module), biggest first: where the draw calls come from */
  VDM.perfCalls = function () {
    var ctx = VDM.ctx; if (!ctx || !ctx.scene) return null; var cam = VX.camera, fr = new T.Frustum(), m = new T.Matrix4(), out = {}, wk = {}, all = 0, tw = 0, td = 0;
    cam.updateMatrixWorld(); m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(m);
    ctx.scene.traverse(function () { all++; });
    function walk(o, key, depth) { if (!o.visible) return; wk[key] = (wk[key] || 0) + 1; tw++;
      if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && (!o.frustumCulled || (o.geometry && (o.geometry.boundingSphere || o.geometry.computeBoundingSphere(), true) && fr.intersectsObject(o)))) { var nd = Array.isArray(o.material) ? o.material.length : 1; out[key] = (out[key] || 0) + nd; td += nd; }
      for (var i = 0; i < o.children.length; i++) { var c = o.children[i], k2 = depth === 0 ? (c.name || c.type) : key;
        if (key === 'tiles' && depth === 1) k2 = c.name;
        else if (depth === 1 && !o.name) k2 = key + '/' + (c.name || c.type);   // an unnamed top group: split by its children
        walk(c, k2, depth + 1); } }
    walk(ctx.scene, '', 0);
    return 'objects ' + all + ' walked ' + tw + ' drawn ' + td + ' | ' + Object.keys(wk).map(function (k) { return [k, out[k] || 0, wk[k]]; }).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 22).map(function (a) { return a[0] + ' ' + a[1] + '/' + a[2]; }).join(', ');
  };
  if (Q.get('perf') === '1') perfOn();
  if (Q.get('walk')) { var wk = document.createElement('script'); wk.src = new URL('../modules/_walk.js', document.currentScript.src).href; document.head.appendChild(wk); }   // test only: the memory walk (app/PERFORMANCE.md "Phones")
  if (VX) { VX.REGION = { x0: (REGION_LL.west - LON0) * KX, x1: (REGION_LL.east - LON0) * KX, z0: -(REGION_LL.north - LAT0) * KY, z1: -(REGION_LL.south - LAT0) * KY };
    var ROOFMARK = Q.get('roofmark') === '1';
    var HIDE = Q.get('hide') ? Q.get('hide').split(',') : null;   // test only: mark every streamed and model material as roof (alpha 0.8)
    VX.MAXD = 90000; if (Q.get('midsun') === '0') VX.noMidSun = true;
    /* test only (&roofmark=1): every material under the streamed tiles and the placed models writes alpha 0.8, the roof mark
       (LOOK.md), so a picture shows the sun pass's roof shade on pitched roofs before their modules adopt it */
    var marked = new WeakSet();
    var roofMark = VDM._roofMark = function () { var ctx = VDM.ctx; [ctx.tiles && ctx.tiles.root, ctx.scene && ctx.scene.getObjectByName('locals')].forEach(function (r) { if (r) r.traverse(function (o) {
      var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(function (m) { if (marked.has(m) || m.transparent || m === (VX.ctxBuildingMat && VX.ctxBuildingMat())) return; marked.add(m);
        var add = function (src) { return src.replace(/#include <tonemapping_fragment>/, '#include <tonemapping_fragment>\ngl_FragColor.a = 0.8;'); };
        if (m.isShaderMaterial) { if (/tonemapping_fragment/.test(m.fragmentShader)) m.fragmentShader = add(m.fragmentShader); }
        else { var ob = m.onBeforeCompile; m.onBeforeCompile = function (sh, r2) { if (ob) ob.call(this, sh, r2); sh.fragmentShader = add(sh.fragmentShader); }; m.customProgramCacheKey = function () { return 'roofmark'; }; }
        m.needsUpdate = true; }); }); }); };
    /* &suncost=1: the frame cost of the sun pass and of redrawing each shadow map, at this page's size (gl.finish timing, 20 frames each) */
    if (Q.get('suncost') === '1') setTimeout(function () {
      /* GPU time with EXT_disjoint_timer_query_webgl2 (the page clocks stand still in the picture tool); 12 frames a case */
      var S = VX.strip, gl = VX.renderer.getContext(), L = VX.post && VX.post.lit, ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), res = {}, cases = [];
      if (!ext) { console.error('SUNCOST no timer query extension'); return; }
      function add(name, before, after) { cases.push({ name: name, before: before, after: after }); }
      add('frame (maps kept)'); add('sun pass off', function () { VX.noSun = true; }, function () { VX.noSun = false; });
      if (L) { add('whole-Strip map redrawn', function () { L.at = -1; }); add('near map redrawn', function () { L.near = null; }); add('mid map redrawn', function () { L.mid = null; }); }
      cases = cases.concat(cases.map(function (c) { return { name: c.name, before: c.before, after: c.after }; }));   // twice: the first round warms up
      cases.forEach(function (c) { c.q = []; for (var i = 0; i < 14; i++) { if (c.before) c.before(); var q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
        VX.renderStrip(S.scene, VX.camera, 0); gl.endQuery(ext.TIME_ELAPSED_EXT); if (i >= 2) c.q.push(q); } if (c.after) c.after(); });
      (function poll(n) { var ready = cases.every(function (c) { return c.q.every(function (q) { return gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE); }); });
        if (!ready && n < 200) { setTimeout(function () { poll(n + 1); }, 20); return; }
        cases.forEach(function (c) { var t = 0, k = 0; c.q.forEach(function (q) { if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) { t += gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; k++; } }); res[c.name] = k ? +(t / k).toFixed(2) : null; });
        console.error('SUNCOST ' + VX.W + 'x' + VX.H + ' pr ' + VX.renderer.getPixelRatio() + ' lite ' + !!VX.LITE + ' dist ' + Math.round(VX.rig.dist) + ' uNK ' + (L && L.lm.uniforms.uNK.value) + ' uMK ' + (L && L.lm.uniforms.uMK.value) + ' mid ' + !!(L && L.smid) + ' ms ' + JSON.stringify(res)); })(0);
    }, +(Q.get('suncostT') || 8000));
    /* &probe=x,y;x,y (CSS pixels from the top left): log what the sun pass sees there (VX.probe), the mesh hit and the fog */
    if (Q.get('probe')) setTimeout(function () {
      var ray = new T.Raycaster(), pr = VX.renderer.getPixelRatio(), out = [], LL = VX.post && VX.post.lit;
      if (Q.get('probeN') === '1' && LL) { LL.lm.uniforms.uDbg.value = 1; VX.renderStrip(VX.strip.scene, VX.camera, 0); }
      Q.get('probe').split(';').forEach(function (q) { var a = q.split(','), x = +a[0], y = +a[1];
        var p = VX.probe(Math.round(x * pr), Math.round((VX.H - y) * pr)) || {};
        ray.setFromCamera(new T.Vector2(x / VX.W * 2 - 1, -(y / VX.H) * 2 + 1), VX.camera);
        var h = ray.intersectObjects(VX.strip.scene.children, true).filter(function (i) { return i.object.visible && i.object.isMesh; })[0];
        var f = VX.strip.scene.fog, D = h ? h.distance : 0;
        p.hit = h ? (h.object.name || '(unnamed)') + '/' + (h.object.parent && h.object.parent.name || '') + ' ' + (h.object.material.type) + ' casts ' + !!(h.object.userData.casts) + ' far ' + !!h.object.userData.castsFar : 'none';
        p.dist = Math.round(D); p.fog = f ? +(1 - Math.exp(-Math.pow(f.density * D, 2))).toFixed(3) : 0; p.fogDensity = f && f.density;
        out.push(x + ',' + y + ' ' + JSON.stringify(p)); });
      if (Q.get('probeN') === '1' && LL) { LL.lm.uniforms.uDbg.value = 0; VX.renderStrip(VX.strip.scene, VX.camera, 0); }
      if (Q.get('probeN') === '1') { var line = 'PN'; out.forEach(function (l) { var m = /^(\S+) (.*)$/.exec(l), d = JSON.parse(m[2]), L2 = d.light || [0, 0, 0, 0];
          var t = ' ' + m[1] + ':' + L2.map(function (v) { return v.toFixed(3); }).join('/'); if (line.length + t.length > 360) { console.error(line); line = 'PN'; } line += t; }); console.error(line); }
      else out.forEach(function (l) { console.error('PROBE ' + l); });
    }, +(Q.get('probeT') || 8000));
    if (Q.get('listT') === '1') setTimeout(function () { var out = [], bb = new T.Box3(), c = new T.Vector3(), sz = new T.Vector3();
      VX.strip.scene.traverse(function (o) { var m = o.material; if (!o.visible || !m || Array.isArray(m)) return; if (!(m.transparent || m.blending === T.AdditiveBlending)) return;
        var p = o, path = []; while (p && p !== VX.strip.scene) { path.unshift(p.name || '?'); p = p.parent; }
        bb.setFromObject(o); bb.getCenter(c); bb.getSize(sz); out.push(path.join('/') + ' [' + (o.isPoints ? 'pts' : o.isMesh ? 'mesh' : o.type) + '] c ' + [c.x, c.y, c.z].map(Math.round) + ' size ' + [sz.x, sz.y, sz.z].map(Math.round)); });
      console.error('LISTT ' + out.length + ' | ' + out.join(' | ')); }, 9000);
    if (Q.get('sundbg') === '1') setTimeout(function () { var L = VX.post && VX.post.lit, n = 0, far = 0; if (VX.strip) VX.strip.scene.traverse(function (o) { if (o.isMesh && o.userData.castsFar) far++; if (o.isMesh) n++; });
      console.error('SUNDBG mid ' + JSON.stringify(VX.midSun) + ' uMK ' + (L && L.lm.uniforms.uMK.value) + ' near ' + JSON.stringify(VX.nearSun) + ' uNK ' + (L && L.lm.uniforms.uNK.value) + ' dist ' + (VX.rig && Math.round(VX.rig.dist)) + ' meshes ' + n + ' castsFar ' + far + ' smid ' + !!(L && L.smid)); }, +(Q.get('sundbgT') || 6000)); VX.TERRAIN_R = 140000; VX.picFrames = 8; VX.PIC_T = parseFloat(Q.get('t') || '12'); }

  /* Picture mode only (?shot=1): VDM.hold() slows the picture tool's virtual clock until the returned function is called. */
  var holds = 0, holding = false, PING = new URL('ping.txt', (document.currentScript && document.currentScript.src) || location.href).href;
  function holdLoop() { if (holds <= 0) { holding = false; return; }
    for (var i = 0; i < 6; i++) { try { var x = new XMLHttpRequest(); x.open('GET', PING + '?' + Math.random(), false); x.send(); } catch (e) {} }
    if (VX && holds > (drawHold ? 1 : 0)) VX.picFrames = Math.max(VX.picFrames || 0, 1);
    setTimeout(holdLoop, 3); }
  VDM.hold = function () { if (!SHOT) return function () {}; var done = false; holds++; if (!holding) { holding = true; setTimeout(holdLoop, 0); }
    var rel = function () { if (!done) { done = true; holds--; if (!rel.quiet) needDraw(3); } }; return rel; };
  /* Picture mode: the picture is never taken before the frames asked for are drawn. Any request for a frame (ctx.requestFrame,
     a resize, a hold ending) holds the clock until a frame has been drawn after it; a resize (the picture tool grows the
     window just before the picture, which clears the canvas) always asks for frames. */
  var drawHold = null;
  function needDraw(n) { if (!SHOT || !VX) return; VX.picFrames = Math.max(VX.picFrames || 0, n || 3); if (!drawHold) { drawHold = VDM.hold(); drawHold.quiet = true; } }
  function drawn() { if (drawHold && !(VX.picFrames > 0)) { var r = drawHold; drawHold = null; setTimeout(r, 30); } }
  VDM.needDraw = needDraw;
  if (SHOT) window.addEventListener('resize', function () { needDraw(3); });
  VDM.use = function (m) { VDM.modules.push(m); if (VDM.ctx && m.init) initMod(m); return m; };
  function initMod(m) { try { m.init(VDM.ctx); } catch (e) { console.error('VDM module ' + m.id + ' init failed: ' + (e && e.stack || e)); } }
  var bootHold = VDM.hold();   // the Guide's model is built from a 2 MB file: keep the picture waiting for it

  /* ---------- geography: the Guide's linear frame ---------- */
  function mercX(lng) { return (lng + 180) / 360; }
  function mercY(lat) { return (180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))) / 360; }
  function latOf(my) { return (360 / Math.PI) * Math.atan(Math.exp((180 - my * 360) * Math.PI / 180)) - 90; }
  function kxAt(lat) { return KX / (MPD * Math.cos(lat * D2R)); }
  var KZ = KY / MPD;
  var geo = {
    origin: { lng: LON0, lat: LAT0 }, KX: KX, KY: KY, linear: true,
    toWorld: function (lng, lat) { var kx = kxAt(lat); return { x: (lng - LON0) * KX, z: -(lat - LAT0) * KY, k: (kx + KZ) / 2, kx: kx, kz: KZ }; },
    toLngLat: function (x, z) { return { lng: LON0 + x / KX, lat: LAT0 - z / KY }; },
    kAt: function (lat) { return (kxAt(lat) + KZ) / 2; },
    /* world <-> web mercator (0..1), for the tile system */
    toMerc: function (x, z) { return { mx: mercX(LON0 + x / KX), my: mercY(LAT0 - z / KY) }; },
    fromMerc: function (mx, my) { return { x: (mx * 360 - 180 - LON0) * KX, z: -(latOf(my) - LAT0) * KY }; },
    /* a map tile: its centre in the world, its true size in metres (at its centre), its scales and the matrix that places
       tile-local metres (X east, Y up, Z south, origin at the tile centre) in the world. X and Z scale differently (kx, kz);
       Y is never scaled. k is their mean, for code written for the old uniform scale. */
    tile: function (z, x, y) { var n = Math.pow(2, z), lng = (x + 0.5) / n * 360 - 180, lat = latOf((y + 0.5) / n), kx = kxAt(lat);
      var w = geo.toWorld(lng, lat), w0 = geo.fromMerc(x / n, y / n), w1 = geo.fromMerc((x + 1) / n, (y + 1) / n);
      return { z: z, x: x, y: y, lat: lat, lng: lng, k: (kx + KZ) / 2, kx: kx, kz: KZ, size: EARTH * Math.cos(lat * D2R) / n, wx: w.x, wz: w.z,
        box: { x0: w0.x, z0: w0.z, x1: w1.x, z1: w1.z },
        matrix: new T.Matrix4().makeScale(kx, 1, KZ).setPosition(w.x, 0, w.z) }; },
    tileAt: function (z, wx, wz) { var n = Math.pow(2, z), m = geo.toMerc(wx, wz); return { z: z, x: Math.floor(m.mx * n), y: Math.floor(m.my * n) }; }
  };
  VDM.geo = geo;

  /* ---------- the Guide's light, as numbers (js/strip.js, js/core.js, js/landscape.js). Keep every module on these. ---------- */
  var DUSK = {
    engine: 'guide',
    // the low sun (added after the scene is drawn, js/core.js "last sun")
    sunDir: [-0.84, 0.25, -0.485],            // towards the sun: azimuth 300 (west-north-west), 14 degrees up; normalise
    sunColor: [2.9, 1.68, 0.84],              // linear, times the surface's albedo estimated from its sky-lit colour
    // the sky light that lights every surface (VX.ground.amb, VX.sky)
    amb: [0.32, 0.43, 0.7],                   // linear irradiance on an up-facing surface
    skyZenith: [0.018, 0.05, 0.2], skyHorizonC: [0.055, 0.085, 0.215], skyWarmC: [0.34, 0.16, 0.06], skyDir: [-0.94, 0.34, 0],
    // scene lights (for built-in three materials)
    hemiSkyC: [0.32, 0.43, 0.7], hemiGroundC: [0.04, 0.045, 0.06], hemiK: 1,
    dirColorC: [0.11, 0.11, 0.14], dirK: 1, dirPos: [-0.94, 0.34, 0],
    // haze (scene.fog is FogExp2, plus the Guide's warm term over the Strip, VX.haze)
    fog: [0.03, 0.045, 0.085], fogDensity: 0.000068, fogWarm: [0.05, 0.031, 0.015],
    // ground and light colours
    ground: [0.032, 0.041, 0.06],             // the valley floor as lit (0.1, 0.095, 0.086 albedo times amb)
    groundAlbedo: [0.1, 0.095, 0.086],
    sodium: [1.0, 0.72, 0.44], led: [1.0, 0.93, 0.82], sodiumFar: [1.0, 0.58, 0.28],
    // post (js/core.js): ACES at exposure 1, bloom threshold .78, strength .8 x .42 (less when pulled back), radius .4
    bloom: [0.336, 0.4, 0.78],
    grade: { vignette: 0.26, saturation: 1.08, lift: [0.005, 0.007, 0.012], grain: 0.012, filmCurve: 0.22 },
    clear: 0x060914
  };
  // the names app/engine/core.js used (city modules were written against them), filled with the Guide's values
  function hex(c) { return new T.Color(c[0], c[1], c[2]).getHex(); }
  DUSK.skyTop = DUSK.skyZenith; DUSK.skyHorizon = DUSK.skyHorizonC; DUSK.skyWarm = DUSK.skyWarmC;
  DUSK.hemiSky = hex(DUSK.hemiSkyC); DUSK.hemiGround = hex(DUSK.hemiGroundC); DUSK.dirColor = hex(DUSK.dirColorC);
  VDM.DUSK = DUSK;

  /* ---------- a lost graphics context: the page must not stay dead (app/PERFORMANCE.md "Phones") ----------
     The browser may take the graphics away (a phone short of memory, a page long in the background, a driver restart). three.js
     asks for it back and refills it from the page's own copies. On a computer that is enough: here only the shadow maps are
     asked for again, and if nothing has come back after 5 s the page reloads. On a phone the copies are gone on purpose
     (VX.SAVE), so the page reloads at once at the light level, at the same place, with the same project open and no opening. Never
     in a loop: one reload in 10 minutes; if the graphics are lost again within that, the page comes back as the flat map (the still
     picture that browsers with no 3D get), which needs none. Lost while the page is out of sight: it waits until it is looked at,
     and that one does not count. Nothing is said on screen. */
  (function () {
    var cv = VX && VX.canvas; if (!cv || !VX.ok || SHOT) return;
    var KEY = 'vdm-lost', URLKEY = 'vdm-lost-url', timer = 0, gone = false, clean = null;
    try { clean = sessionStorage.getItem(URLKEY); sessionStorage.removeItem(URLKEY); } catch (e) {}
    if (clean) { var tidy = function () { try { history.replaceState(history.state, '', clean); } catch (e) {} };   // the address goes back to what it was once the page stands
      window.addEventListener('load', function () { VX.ok && VDM.ready ? VDM.ready().then(tidy) : tidy(); }); }
    function again(counted) {
      if (gone) return; var now = Date.now(), past = null;
      try { past = JSON.parse(sessionStorage.getItem(KEY) || '[]').filter(function (t) { return now - t < 600000; }); } catch (e) {}
      if (!past) return;   // no way to remember a reload: never risk a loop
      gone = true; var flat = counted && past.length > 0, u = new URL(location.href), M = VDM.ctx && VDM.ctx.map;
      if (counted) past.push(now);
      try { sessionStorage.setItem(KEY, JSON.stringify(past)); sessionStorage.setItem('vdm-tier', 'light'); sessionStorage.setItem(URLKEY, clean || location.href); } catch (e) { return; }
      u.searchParams.set('intro', '0'); if (flat) u.searchParams.set('flat3d', '0');
      try { var sel = window.VDMUI && VDMUI.selected && VDMUI.selected(); if (sel) u.searchParams.set('sel', sel.id != null ? sel.id : sel);
        if (M && VDM.ctx.scene && u.hash !== '#dashboard') { var c = M.getCenter(); u.hash = 'v=' + [c.lng.toFixed(5), c.lat.toFixed(5), M.getZoom().toFixed(2), M.getPitch().toFixed(1), M.getBearing().toFixed(1)].join(','); } } catch (e) {}
      history.replaceState(null, '', u.href); location.reload();
    }
    cv.addEventListener('webglcontextlost', function (e) {
      e.preventDefault(); if (VDM.FLAT) return;
      if (document.hidden) { var seen = function () { if (document.hidden) return; document.removeEventListener('visibilitychange', seen); if (VX.SAVE || VX.renderer.getContext().isContextLost()) again(false); }; document.addEventListener('visibilitychange', seen); return; }
      if (VX.SAVE) again(true); else timer = setTimeout(function () { if (VX.renderer.getContext().isContextLost()) again(true); }, 5000);
    });
    cv.addEventListener('webglcontextrestored', function () { clearTimeout(timer); if (VX.SAVE || !VDM.ctx || !VDM.ctx.scene) return; if (VX.sunDirty) VX.sunDirty(); VDM.ctx.requestFrame(); });
  })();

  VDM.boot = function (opts) {
    opts = opts || {};
    if (Q.get('flat3d') === '0') { if (bootHold) bootHold(); flatMap(); return null; }
    if (!VX || !VX.ok) { console.warn('VDM: no 3D in this browser: the flat map is shown'); if (bootHold) bootHold(); flatMap(); return null; }
    VX.GUIDE_LABELS = !!opts.guideLabels;
    VX.TURN = opts.turn || Q.get('turn') || 'guide';
    // the Guide's ground glow eases to the streamed roads' level over the last metres inside its box ([metres, level]; &edge=0 off)
    var eq = Q.get('edge'); VX.EDGE_EASE = eq === '0' ? null : eq ? eq.split(',').map(Number) : (opts.edgeEase || [350, 0.35]);
    // at the box edge the Guide's decks keep their height (they go on as streamed decks) and its cars fade out over the last 250 m
    VX.EDGE_JOIN = eq !== '0'; VX.TRAFFIC_EDGE = eq === '0' ? null : (opts.trafficEdge || [0, 250]);
    // the valley floor outside the box: the Guide's gentle rise (false) or flat at 0 like the streamed ground (true, default)
    VX.LANDSCAPE_FLAT = opts.flatFloor != null ? !!opts.flatFloor : Q.get('flat') !== '0';
    /* top view (the live site's way): opens straight down, north up, the 3D tilt comes in by itself as you zoom in, any heading.
       VDM.boot({ topView: true }) or &topview=1 turns it on; &topview=0 turns it off for comparison. Off: the Guide's own rig. */
    var tq = Q.get('topview'), TOPV = VX.TOPVIEW = tq === '0' ? false : tq === '1' ? true : !!opts.topView;
    if (TOPV) { VX.TURN = 'free'; VX.MAXD = 130000; }
    VX.TOP_WIDE = Q.get('wide') === '1';   // top view: &wide=1 brings back the Guide's growing of resorts when pulled back   // far enough for the whole valley straight down on a tall phone (about 115 km)
    if (opts.maxDist) VX.MAXD = opts.maxDist;
    if (VX.cam && VX.cam.modes) VX.cam.modes();   // the model may already be built (pages that load the interface first)
    if (opts.region) { var R = opts.region; VX.REGION = { x0: (R.west - LON0) * KX, x1: (R.east - LON0) * KX, z0: -(R.north - LAT0) * KY, z1: -(R.south - LAT0) * KY }; }
    PHONE = !!VX.LITE;   // the light level turns on the phone scene on any screen (app/PERFORMANCE.md)
    var LVL = VX.TIER || 'full', LO = VX.TIERO || {};
    var quality = { tier: SHOT ? 'shot' : PHONE ? 'low' : 'high', shot: SHOT, phone: PHONE, msaa: 4, bloom: true, level: LVL,
      arrivalMs: LO.arrivalMs, save: !!VX.SAVE /* phones: app/PERFORMANCE.md "Phones" */, tileCache: (VX.SAVE ? 24 : LVL === 'full' ? 384 : LVL === 'balanced' ? 256 : 96) * 1048576,
      pixelRatio: VX.renderer.getPixelRatio() };
    var masks = [], handlers = {}, localRoot = new T.Group(); localRoot.name = 'locals';
    var fwd = new T.Vector3(), up = new T.Vector3(), right = new T.Vector3();
    var ctx = VDM.ctx = {
      THREE: T, engine: 'guide', map: null, scene: null, camera: VX.camera, renderer: VX.renderer, geo: geo, quality: quality, shot: SHOT, DUSK: DUSK, query: Q, VX: VX,
      uniforms: { uTime: { value: 0 }, uCam: { value: new T.Vector3() }, uViewDist: { value: 1000 }, uPixel: { value: 1 } },
      view: { target: new T.Vector3(), eye: new T.Vector3(), dist: 1000, pitch: 0, bearing: 0, zoom: 14, forward: fwd, up: up, right: right, far: 1e5, near: 1, lng: 0, lat: 0, k: 1 },
      hold: VDM.hold,
      time: function () { return SHOT ? VX.PIC_T : performance.now() / 1000; },
      requestFrame: function () { if (SHOT) needDraw(3); else VX.picFrames = Math.max(VX.picFrames || 0, 3); },
      addLocal: function (obj, lng, lat, o) { var w = geo.toWorld(lng, lat), g = new T.Group(), r = new T.Group();
        g.position.set(w.x, (o && o.y) || 0, w.z); g.scale.set(w.kx, 1, w.kz); g.add(r);
        if (o && o.rot) r.rotation.y = o.rot * Math.PI / 180; if (obj) r.add(obj); r.userData.lngLat = g.userData.lngLat = [lng, lat];
        localRoot.add(g); g.updateMatrixWorld(true); return r; },
      mask: { list: masks, version: 0,
        add: function (ringLngLat, tag) { var r = ringLngLat.map(function (p) { var w = geo.toWorld(p[0], p[1]); return [w.x, w.z]; }), b = [1e12, 1e12, -1e12, -1e12];
          r.forEach(function (p) { if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; });
          masks.push({ ring: r, bbox: b, tag: tag || '' }); ctx.mask.version++; },
        addCircle: function (lng, lat, radius, tag) { var w = geo.toWorld(lng, lat), r = [], n = 20; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, q = geo.toLngLat(w.x + Math.cos(a) * radius * w.kx, w.z + Math.sin(a) * radius * w.kz); r.push([q.lng, q.lat]); } ctx.mask.add(r, tag); },
        test: function (x, z) { for (var i = 0; i < masks.length; i++) { var m = masks[i]; if (x < m.bbox[0] || x > m.bbox[2] || z < m.bbox[1] || z > m.bbox[3]) continue; if (inRing(x, z, m.ring)) return m; } return null; } },
      ground: { height: function () { return 0; } },
      tiles: null, lights: null, fog: null, sky: null, guideBox: null,
      on: function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); },
      off: function (name, fn) { var L = handlers[name] || [], i = L.indexOf(fn); if (i >= 0) L.splice(i, 1); },
      emit: function (name, a) { (handlers[name] || []).slice().forEach(function (fn) { try { fn(a); } catch (e) { console.error(e); } }); },
      stats: { calls: 0, tris: 0, ms: 0 },
      sunDirty: function () { sunDirty(); }
    };
    function inRing(x, z, r) { var c = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { var a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

    /* the shadow maps are redrawn when casters arrive, at most twice a second */
    var sunT = 0, sunWant = false;
    function sunDirty() { sunWant = true; }
    function sunTick() { if (!sunWant) return; var now = performance.now(), every = (VX.TIERO && VX.TIERO.sunEvery) || 500;
      if (!SHOT && (now - sunT < every || (VX.TIER !== 'full' && VX.moving))) return;   /* balanced and light: fewer shadow redraws, none while moving */ sunT = now; sunWant = false;
      /* the close-up and middle shadow maps stay in use until each is drawn again (their place is marked as moved away). They were
         thrown away first, and while something else heavy was drawn, or the camera moved, the city stood without its shadows for a moment */
      var L = !SHOT && VX.post && VX.post.lit; if (L) { L.at = -1; if (L.near) L.near.x = 1e12; if (L.mid) L.mid.x = 1e12; } else if (VX.sunDirty) VX.sunDirty(); }

    /* ---------- ctx.map: the MapLibre calls the interface uses, on the Guide's rig ---------- */
    var C = VX.cam, rig = VX.rig;
    function fovRad() { return C.fov() * D2R; }
    function zoomToDist(z, lat) { return 0.5 * VX.H / Math.tan(fovRad() / 2) * 78271.517 * Math.cos(lat * D2R) / Math.pow(2, z); }
    function distToZoom(d, lat) { return Math.log(0.5 * VX.H / Math.tan(fovRad() / 2) * 78271.517 * Math.cos(lat * D2R) / Math.max(d, 1)) / Math.LN2; }
    function wrap(a) { while (a > 180) a -= 360; while (a < -180) a += 360; return a; }
    function ll(c) { return Array.isArray(c) ? { lng: +c[0], lat: +c[1] } : c && c.lng != null ? { lng: +c.lng, lat: +c.lat } : c && c.lon != null ? { lng: +c.lon, lat: +c.lat } : null; }
    function LngLat(lng, lat) { return { lng: lng, lat: lat, toArray: function () { return [lng, lat]; } }; }
    function pad(p) { p = p == null ? 0 : p; return typeof p === 'number' ? { top: p, bottom: p, left: p, right: p } : { top: p.top || 0, bottom: p.bottom || 0, left: p.left || 0, right: p.right || 0 }; }
    function curBearing() { return wrap((C.AZ + C.curYaw()) / D2R); }
    /* the closest a move may end. rig.minD, always, with &near=0 (app/base/js/app.js). Otherwise (200 m is the rule since 2026-12-24), closer only when the
       visitor's own zoom asks: the + button (`own`), a #v= address, a turn or a pan that keeps the distance, and the way back to where
       the visitor was. A project, a place button or a searched place never comes closer than today. */
    function least(o, w, own) {
      if (!C.near) return rig.minD;
      var U = window.VDMUI, open = !!(U && U.selected && U.selected());
      return own || o.near || o.zoom == null || (o.pitch != null && !open) ? Math.min(C.minAt(w.x, w.z), rig.tdist || rig.dist) : rig.minD;
    }
    /* the rig state {tx, tz, dist, yaw, tilt} for a MapLibre camera (center, zoom, pitch, bearing, padding) */
    function dest(o, own) {
      var c = ll(o.center) || map.getCenter(), w = geo.toWorld(c.lng, c.lat);
      var dist = o.zoom != null ? zoomToDist(+o.zoom, c.lat) : rig.tdist || rig.dist;
      dist = Math.max(least(o, w, own), Math.min(rig.maxD, dist));
      var yaw = C.curYaw();
      if (o.bearing != null) { var cur = C.curYaw() / D2R, want = +o.bearing - C.AZ / D2R; want = cur + wrap(want - cur); yaw = want * D2R;
        if (VX.TURN !== 'free') { var hy = C.hy(), L = C.yawLim(); yaw = Math.max(hy - L, Math.min(hy + L, yaw)); } }
      var save = { tx: rig.tx, tz: rig.tz, dist: rig.dist, yaw: rig.yaw, tilt: rig.tilt };
      rig.dist = dist;
      // autoPitch (top view): the rig's own tilt for that distance, nothing added by the visitor
      var pitch = o.autoPitch && o.pitch == null ? C.tiltFor(dist) : o.pitch != null ? +o.pitch * D2R : C.curTilt();
      pitch = Math.max(C.tiltMin, Math.min(C.tiltMax(), pitch));
      var tilt = pitch - C.tiltFor(dist);
      var d = { tx: w.x, tz: w.z, dist: dist, yaw: yaw, tilt: tilt };
      var P = pad(o.padding);
      if (P.top || P.bottom || P.left || P.right) {   // put the centre in the middle of the uncovered part
        rig.tx = d.tx; rig.tz = d.tz; rig.yaw = d.yaw; rig.tilt = d.tilt; var still = rig.still; rig.still = null;
        var sx = (VX.W + P.left - P.right) / 2, sy = (VX.H + P.top - P.bottom) / 2, g = new T.Vector3();
        for (var it = 0; it < 3; it++) { C.apply(); if (!C.groundAt(sx, sy, g)) break; rig.tx += w.x - g.x; rig.tz += w.z - g.z; }
        d.tx = rig.tx; d.tz = rig.tz; rig.still = still;
      }
      rig.tx = save.tx; rig.tz = save.tz; rig.dist = save.dist; rig.yaw = save.yaw; rig.tilt = save.tilt; C.apply();
      return d;
    }
    var camCalls = 0;
    var evMap = { move: 'move', movestart: 'move', zoom: 'move', rotate: 'move', pitch: 'move', drag: 'move', moveend: 'idle', zoomend: 'idle', idle: 'idle', render: 'frame' };
    var map = ctx.map = {
      jumpTo: function (o) { camCalls++; C.flyTo(dest(o || {}), 0); ctx.requestFrame(); return map; },
      flyTo: function (o) { camCalls++; o = o || {}; var d = dest(o); C.flyTo(d, SHOT || o.animate === false ? 0 : o.duration != null ? o.duration / 1000 : null); ctx.requestFrame(); return map; },
      easeTo: function (o) { camCalls++; o = o || {}; var d = dest(o, o.zoom != null && o.pitch == null); C.flyTo(d, SHOT || o.animate === false ? 0 : o.duration != null ? Math.max(0, o.duration / 1000) : 0.3); ctx.requestFrame(); return map; },
      cameraForBounds: function (b, o) { o = o || {}; var bb = boundsOf(b); if (!bb) return null; var P = pad(o.padding), pts = [];
        [[bb[0], bb[1]], [bb[2], bb[1]], [bb[2], bb[3]], [bb[0], bb[3]]].forEach(function (q) { var w = geo.toWorld(q[0], q[1]); pts.push(new T.Vector3(w.x, 0, w.z)); });
        var r = C.fit(pts, { l: P.left, r: P.right, t: P.top, b: P.bottom }), c = geo.toLngLat(r.tx, r.tz);
        // the pitch the rig will have at the distance the fit ends at (in top view the tilt follows the distance)
        var sd = rig.dist; rig.dist = r.dist; var pt = Math.max(C.tiltMin, Math.min(C.tiltMax(), C.tiltFor(r.dist) + rig.tilt)); rig.dist = sd;
        return { center: LngLat(c.lng, c.lat), zoom: distToZoom(r.dist, c.lat), bearing: curBearing(), pitch: pt / D2R }; },
      fitBounds: function (b, o) { o = o || {}; var cam = map.cameraForBounds(b, o); if (!cam) return map; if (o.maxZoom != null) cam.zoom = Math.min(cam.zoom, o.maxZoom);
        return (o.animate === false || o.duration === 0) ? map.jumpTo({ center: cam.center, zoom: cam.zoom }) : map.flyTo({ center: cam.center, zoom: cam.zoom, duration: o.duration }); },
      getCenter: function () { var c = geo.toLngLat(rig.tx, rig.tz); return LngLat(c.lng, c.lat); },
      getZoom: function () { var c = geo.toLngLat(rig.tx, rig.tz); return distToZoom(rig.dist, c.lat); },
      getPitch: function () { return C.curTilt() / D2R; },
      getBearing: function () { return curBearing(); },
      setZoom: function (z) { return map.jumpTo({ zoom: z }); }, setCenter: function (c) { return map.jumpTo({ center: c }); },
      setBearing: function (b) { return map.jumpTo({ bearing: b }); }, setPitch: function (p) { return map.jumpTo({ pitch: p }); },
      zoomIn: function () { C.zoomBy(1 / 1.6); return map; }, zoomOut: function () { C.zoomBy(1.6); return map; },
      getContainer: function () { return VX.canvas; }, getCanvas: function () { return VX.canvas; }, getCanvasContainer: function () { return VX.canvas.parentNode; },
      project: function (p) { var c = ll(p), w = geo.toWorld(c.lng, c.lat), o = {}; C.project(new T.Vector3(w.x, ctx.ground.height(w.x, w.z), w.z), o); return { x: o.x, y: o.y }; },
      unproject: function (p) { var x = Array.isArray(p) ? p[0] : p.x, y = Array.isArray(p) ? p[1] : p.y, g = C.groundAt(x, y, new T.Vector3()); if (!g) return null; var c = geo.toLngLat(g.x, g.z); return LngLat(c.lng, c.lat); },
      getBounds: function () { var pts = [[0, 0], [VX.W, 0], [VX.W, VX.H], [0, VX.H]].map(function (p) { return map.unproject(p); }).filter(Boolean), b = [180, 90, -180, -90];
        pts.forEach(function (q) { b[0] = Math.min(b[0], q.lng); b[1] = Math.min(b[1], q.lat); b[2] = Math.max(b[2], q.lng); b[3] = Math.max(b[3], q.lat); });
        return window.maplibregl && maplibregl.LngLatBounds ? new maplibregl.LngLatBounds([b[0], b[1]], [b[2], b[3]]) : { toArray: function () { return [[b[0], b[1]], [b[2], b[3]]]; } }; },
      on: function (type, fn) { if (type === 'load' || type === 'style.load') { fn({ target: map }); return map; } var k = evMap[type] || type;
        if (k === 'move' || k === 'idle') VX.on(k, fn); else ctx.on(k, fn); return map; },
      once: function (type, fn) { var f = function (e) { map.off(type, f); fn(e); }; return map.on(type, f); },
      off: function (type, fn) { var k = evMap[type] || type; if (k === 'move' || k === 'idle') VX.off(k, fn); else ctx.off(k, fn); return map; },
      triggerRepaint: function () { ctx.requestFrame(); }, resize: function () { VX.resize(); return map; },
      stop: function () { rig.tween = null; return map; }, isMoving: function () { return C.moving(); },
      loaded: function () { return true; }, isStyleLoaded: function () { return true; },
      addControl: function () { return map; }, removeControl: function () { return map; }, setPadding: function () { return map; },
      getMinZoom: function () { return distToZoom(rig.maxD, LAT0); }, getMaxZoom: function () { return distToZoom(C.minNow(rig.tdist || rig.dist), LAT0); }
    };
    function boundsOf(b) { if (!b) return null; if (b.toArray) b = b.toArray(); if (Array.isArray(b) && Array.isArray(b[0])) return [Math.min(b[0][0], b[1][0]), Math.min(b[0][1], b[1][1]), Math.max(b[0][0], b[1][0]), Math.max(b[0][1], b[1][1])];
      if (Array.isArray(b) && b.length === 4) return b; if (b._sw) return [b._sw.lng, b._sw.lat, b._ne.lng, b._ne.lat]; return null; }
    VDM.zoomToDist = zoomToDist; VDM.distToZoom = distToZoom;

    /* the map credit (the interface keeps clear of this element) */
    var cr = document.createElement('div'); cr.className = 'maplibregl-ctrl-bottom-right vdm-credit';
    cr.innerHTML = 'Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> via <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>. Terrain: Mapzen, USGS 3DEP';
    cr.style.cssText = 'position:fixed;right:8px;bottom:6px;z-index:5;font:11px/1.3 "Helvetica Neue",Helvetica,Arial,sans-serif;color:rgba(255,255,255,.6)';
    Array.prototype.forEach.call(cr.querySelectorAll('a'), function (a) { a.style.color = 'inherit'; });
    document.body.appendChild(cr);

    /* ---------- when the Guide's model is built ---------- */
    VX.ready(function () {
      var S = VX.strip, scene = S.scene;
      ctx.scene = scene; scene.add(localRoot);
      var hemi = null, dir = null; scene.children.forEach(function (o) { if (o.isHemisphereLight && !hemi) hemi = o; if (o.isDirectionalLight && !dir) dir = o; });
      ctx.lights = { hemi: hemi, dir: dir }; ctx.fog = scene.fog; ctx.sky = scene.getObjectByName('sky') || null;
      var b = S.bbox, g0 = geo.toLngLat(b.x0, -b.y1), g1 = geo.toLngLat(b.x1, -b.y0);
      ctx.guideBox = { x0: b.x0, x1: b.x1, z0: -b.y1, z1: -b.y0, west: g0.lng, east: g1.lng, north: g0.lat, south: g1.lat,
        test: function (x, z, m) { m = m || 0; return x > b.x0 - m && x < b.x1 + m && z > -b.y1 - m && z < -b.y0 + m; } };
      ctx.mask.add([[g0.lng, g0.lat], [g1.lng, g0.lat], [g1.lng, g1.lat], [g0.lng, g1.lat]], 'guide');
      VX.onTap = function (x, y, type) { var g = C.groundAt(x, y, new T.Vector3()); var c = g ? geo.toLngLat(g.x, g.z) : null; ctx.emit('tap', { x: x, y: y, type: type, world: g, lng: c && c.lng, lat: c && c.lat }); };
      VX.onFrame = frame; if (Q.get('cuts') !== '0') lazyMatrices(scene); if (VX.PF) perfWrap();
      ctx.edgeDecks = (VX.edgeDecks || []).map(function (d) { var w = { x: d.x, z: -d.y }, ll = geo.toLngLat(w.x, w.z); return { x: w.x, z: w.z, lng: +ll.lng.toFixed(6), lat: +ll.lat.toFixed(6), height: d.H, level: d.level, width: d.w, kind: d.c === 0 ? 'motorway' : 'ramp', name: d.name, outward: [d.out[0], -d.out[1]] }; });
      if (Q.get('decks') === '1') { var dl = ctx.edgeDecks.map(function (d) { return [d.x.toFixed(0), d.z.toFixed(0), d.height, d.width, d.kind].join(' '); }); for (var di = 0; di < dl.length; di += 12) console.error('DECKS ' + dl.slice(di, di + 12).join(' | ')); }
      var camCalls0 = camCalls; VDM.modules.forEach(function (m) { if (m.init) initMod(m); });
      var modView = camCalls !== camCalls0;   // a module (the interface) set its own opening view in its init
      // the opening view: #v=lng,lat,zoom,pitch,bearing, else VDM.boot({view}), else the Guide's own opening
      // (top view: pitch and bearing may be left out or empty, #v=lng,lat,zoom or #v=lng,lat,zoom,,90: the rig's own tilt at that zoom, north up)
      var hv = /[#&]v=([-\d.]+),([-\d.]+),([-\d.]+)(?:,([-\d.]*))?(?:,([-\d.]*))?/.exec(location.hash);
      if (hv) { if (hv[4] === '') hv[4] = null; if (hv[5] === '') hv[5] = null; if (!TOPV && (hv[4] == null || hv[5] == null)) hv = null; }
      var v0 = hv ? { center: [+hv[1], +hv[2]], zoom: +hv[3], pitch: hv[4] != null ? +hv[4] : null, bearing: hv[5] != null ? +hv[5] : 0, autoPitch: hv[4] == null, near: true } : opts.view || null;
      if (!v0 && TOPV && !modView) v0 = topHome();   // the interface's own opening (padded for its menu) wins over topHome
      if (v0 && !/^#shot/.test(location.hash)) map.jumpTo(v0);
      VDM.home = v0; VX.onHome = function () { if (VDM.home) map.flyTo(VDM.home); else VX.cam.flyTo(VX.cam.state.home); };
      updateView(); ctx.emit('ready', ctx); ctx.emit('map', map);
      // the sun is fixed (azimuth 300, 14 degrees up); announced once so a module can read it the same way it would hear a change
      ctx.sun = { dir: VX.sunDir.clone(), color: DUSK.sunColor.slice(), k: VX.sunK == null ? 1 : VX.sunK }; ctx.emit('sun', ctx.sun);
      if (opts.onReady) { try { opts.onReady(ctx); } catch (e) { console.error(e); } }
      ctx.requestFrame(); VX.picFrames = Math.max(VX.picFrames, 6);
      if (bootHold) { var r = bootHold; bootHold = null; setTimeout(r, 120); }
    });

    /* Matrices only where something moved (2026-12-21, app/PERFORMANCE.md). three.js works out the matrix of every object in
       the scene again for every render (the scene forces it down the whole tree): 1.5 to 2 ms a frame on a slow processor,
       for some 1,800 objects of which almost none move. Here an object's matrix is worked out again only when its position,
       rotation or scale changed, when its parent's did, when it moved to another parent, or when it asks
       (matrixWorldNeedsUpdate). Objects with their own updateMatrixWorld (cameras, the tile groups) keep it. &cuts=0: off. */
    function lazyMatrices(root) {
      var OUMW = T.Object3D.prototype.updateMatrixWorld;
      function walk(o, force) {
        if (o !== root && o.updateMatrixWorld !== OUMW) { o.updateMatrixWorld(force); return; }
        if (o.matrixAutoUpdate) { var c = o._lz, p = o.position, q = o.quaternion, sc = o.scale;
          if (!c || o._lzp !== o.parent || c[0] !== p.x || c[1] !== p.y || c[2] !== p.z || c[3] !== q._x || c[4] !== q._y || c[5] !== q._z || c[6] !== q._w || c[7] !== sc.x || c[8] !== sc.y || c[9] !== sc.z) {
            if (!c) c = o._lz = new Float64Array(10); o._lzp = o.parent;
            c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q._x; c[4] = q._y; c[5] = q._z; c[6] = q._w; c[7] = sc.x; c[8] = sc.y; c[9] = sc.z; o.updateMatrix(); } }
        else if (o._lzp !== o.parent) { o._lzp = o.parent; force = true; }
        if (o.matrixWorldNeedsUpdate || force) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); o.matrixWorldNeedsUpdate = false; force = true; }
        var ch = o.children; for (var i = 0; i < ch.length; i++) walk(ch[i], force);
      }
      root.updateMatrixWorld = function (force) { walk(this, !!force); };
    }

    /* the top view's opening when the page gives none: the live site's (centre -115.1398, 36.1699, zoom 10, flat, north up);
       on a screen narrower than it is tall, zoomed out until 0.63 degrees of longitude (about 57 km: the whole valley;
       Lake Mead lies just past the right edge) fills the width, an eye about 115 km up on a 375 by 812 phone */
    function topHome() { var lat = 36.1699, z = 10;
      if (VX.W < VX.H) { var mpp = 0.63 * KX / VX.W; z = Math.log(78271.517 * Math.cos(lat * D2R) / mpp) / Math.LN2; }
      return { center: [-115.1398, lat], zoom: z, pitch: 0, bearing: 0 }; }
    VDM.topHome = topHome;
    function fillView(V) {
      var cam = VX.camera, e = cam.matrixWorld.elements;
      V.eye.copy(cam.position); V.target.set(rig.tx, 0, rig.tz); V.dist = V.eye.distanceTo(V.target);
      V.pitch = C.curTilt() / D2R; V.bearing = curBearing();
      var c = geo.toLngLat(rig.tx, rig.tz); V.lng = c.lng; V.lat = c.lat; V.k = geo.kAt(c.lat); V.zoom = distToZoom(rig.dist, c.lat);
      V.right.set(e[0], e[1], e[2]); V.up.set(e[4], e[5], e[6]); V.forward.set(-e[8], -e[9], -e[10]);
      V.near = cam.near; V.far = cam.far;
    }
    /* where a camera flight will land, as a view like ctx.view (null when the camera is not flying). The tile system asks
       for the landing view's tiles while the camera is still on its way, so a long jump lands on loaded ground. */
    var fl = { tw: null, view: null };
    ctx.flightView = function () {
      var tw = rig.tween; if (!tw || tw.out || !tw.b || SHOT) { fl.tw = null; return null; }
      if (fl.tw === tw) return fl.view;
      fl.tw = tw; fl.view = viewForRig(tw.b); return fl.view;
    };
    /* a view object (like ctx.view) for a rig state { tx, tz, dist, yaw, tilt }, without moving the camera */
    function viewForRig(b) {
      var sv = { tx: rig.tx, tz: rig.tz, dist: rig.dist, tdist: rig.tdist, yaw: rig.yaw, tilt: rig.tilt, tween: rig.tween, still: rig.still };
      rig.tween = null; rig.still = null; rig.tx = b.tx; rig.tz = b.tz; rig.dist = rig.tdist = b.dist; if (b.yaw != null) { rig.yaw = b.yaw; rig.tilt = b.tilt || 0; }
      C.apply(); var V = { target: new T.Vector3(), eye: new T.Vector3(), forward: new T.Vector3(), up: new T.Vector3(), right: new T.Vector3() }; fillView(V);
      rig.tx = sv.tx; rig.tz = sv.tz; rig.dist = sv.dist; rig.tdist = sv.tdist; rig.yaw = sv.yaw; rig.tilt = sv.tilt; rig.tween = sv.tween; rig.still = sv.still; C.apply();
      return V;
    }
    /* VDM.prefetch(camera): load every tile that camera's view needs, on every layer, without moving the camera and without
       showing them. camera is either the map's own form { center: [lng, lat], zoom, pitch, bearing, padding } (as
       ctx.map.jumpTo takes it) or the rig's { tx, tz, dist, yaw, tilt }. Returns a promise that resolves ({ ms }) when all
       have arrived; VDM.isCalm() is false while they load. VDM.prefetchHome(): the same for the page's opening view (the
       interface's own Reset View when it is there). VDM.prefetch(null) stops.
       VDM.pauseLayers(list) / VDM.resumeLayers(): layers whose id equals or starts with an entry of list (strings or RegExps)
       ask for no new tiles for the current view (a prefetch still loads them). */
    VDM.prefetch = function (cam, o) {
      if (!ctx.scene) return new Promise(function (res) { ctx.on('ready', function () { VDM.prefetch(cam, o).then(res); }); });   // asked before the model is built
      if (!ctx.tiles || !ctx.tiles.prefetch) return Promise.resolve({ ms: 0 });
      if (!cam) return ctx.tiles.prefetch(null);
      var b = cam.tx != null ? cam : dest(cam);
      return ctx.tiles.prefetch(viewForRig(b), o);
    };
    VDM.prefetchHome = function (o) { return VDM.prefetch(VDM.homeCamera ? VDM.homeCamera() : VDM.home || topHome(), o).then(function (r) { if (ctx.tiles && ctx.tiles.pinPrefetched && !r.replaced) ctx.tiles.pinPrefetched(); return r; }); };
    var pauseWant = null;
    VDM.pauseLayers = function (list) { pauseWant = list; VDM.pausedNow = !!list; if (ctx.tiles && ctx.tiles.pause) ctx.tiles.pause(list); };
    ctx.on('ready', function () { if (pauseWant && ctx.tiles && ctx.tiles.pause) ctx.tiles.pause(pauseWant); });
    VDM.resumeLayers = function () { pauseWant = null; VDM.pausedNow = false; if (ctx.tiles && ctx.tiles.resume) ctx.tiles.resume(); };
    function updateView() {
      var V = ctx.view; fillView(V);
      ctx.uniforms.uCam.value.copy(V.eye); ctx.uniforms.uViewDist.value = V.dist; ctx.uniforms.uPixel.value = VX.renderer.getPixelRatio();
    }
    /* The eye never goes into a mountain (2026-12-23). The rig aims at the flat valley floor (height 0) and knows nothing of the
       land above it, so close in over the ranges its eye was up to 1,200 m inside the rock: from there no slope faces the eye and
       the screen is one plain colour. Here, before a frame is drawn, an eye lower than the land under and round it (the surface
       the page draws: ctx.farview.surface) is raised straight up to just clear of it, the angle kept, by moving the rig itself
       out (the same line of sight from higher up), so touches, names and the address go on agreeing with the picture. Not inside
       the Strip's own box (flat) and not while a portrait is on. &rise=0: off. */
    var RISE = Q.get('rise') !== '0', RING = [[0, 0, 12], [60, 0, 0], [-60, 0, 0], [0, 60, 0], [0, -60, 0], [180, 0, -60], [-180, 0, -60], [0, 180, -60], [0, -180, -60], [127, 127, -60], [-127, 127, -60], [127, -127, -60], [-127, -127, -60]];   // metres east, south, and to spare there (more over high ground: eyeRoom)
    function eyeRoom(e) {   // how many metres too low the eye is (0 or less: clear of the land)
      var sf = ctx.farview && ctx.farview.surface, need = -1e9; if (!sf) return 0;
      for (var i = 0; i < RING.length; i++) { var r = RING[i], h = sf(e.x + r[0], e.z + r[1]); if (h === null) continue; h += r[2] + Math.min(120, Math.max(0, h - 200) * 0.15); if (h > need) need = h; }
      return need - e.y;
    }
    function aboveLand() {
      var e = VX.camera.position; if (!RISE || rig.still || e.y > 4000 || (ctx.guideBox && ctx.guideBox.test(e.x, e.z))) return;
      for (var n = 0; n < 3; n++) {   // more than once only at the region's edge, where the point aimed at may not move on
        var up = eyeRoom(e); if (!(up > 0.05)) return;
        var t = C.curTilt(), az = C.AZ + C.curYaw(), out = up / Math.max(0.2, Math.cos(t));
        rig.dist = Math.min(rig.maxD, rig.dist + out); rig.tx += Math.sin(az) * Math.sin(t) * out; rig.tz -= Math.cos(az) * Math.sin(t) * out;
        if (!rig.tween) { rig.tdist = rig.dist; rig.anchor = null; }   // a zoom going on ends here
        rig.tilt += t - C.curTilt(); C.clampTarget(); C.apply();
      }
    }
    /* called by the Guide's frame loop (app/base/js/app.js) after its scene update, before it draws */
    function frame(t, dt) {
      aboveLand(); updateView(); ctx.uniforms.uTime.value = ctx.time();
      // haze: the Guide's density up to its own farthest view (about 9 km), then thinner, so the whole valley can be seen
      if (ctx.fog) ctx.fog.density = Math.min(DUSK.fogDensity, DUSK.fogDensity * 9000 / Math.max(ctx.view.dist, 1));
      var P = VX.PF, p0 = P ? performance.now() : 0;
      if (ctx.tiles && ctx.tiles.update) { try { ctx.tiles.update(ctx); } catch (e) { console.error(e); } }
      if (P) p0 = P.lap('tiles', p0);
      for (var i = 0; i < VDM.modules.length; i++) { var m = VDM.modules[i]; if (m.frame) { try { m.frame(ctx, dt); } catch (e) { if (!m._err) { m._err = 1; console.error('VDM module ' + m.id + ' frame failed: ' + (e && e.stack || e)); } } if (P) p0 = P.lap('mod:' + m.id, p0); } }
      if (ROOFMARK) VDM._roofMark();
      if (Q.get('exactmax')) ctx.scene.traverse(function (o) { var u = o.material && o.material.uniforms; if (u && u.uExactMax) u.uExactMax.value = +Q.get('exactmax'); });   // debug: the far view's fallback limit
      if (HIDE) ctx.scene.traverse(function (o) { var u = o.material && o.material.uniforms; if ((o.name && HIDE.indexOf(o.name) >= 0) || (HIDE.indexOf('beam') >= 0 && u && u.uLen && u.uW) || (HIDE.indexOf('*transparent') >= 0 && o.material && !Array.isArray(o.material) && (o.material.transparent || o.material.blending === T.AdditiveBlending)) || (HIDE.indexOf('*nonguide') >= 0 && o.isMesh && !o.userData._guide) || (u && HIDE.some(function (h) { return h.slice(0, 2) === 'u:' && u[h.slice(2)]; }))) o.visible = false; });   // debug: &hide=name,name (beam = the Luxor sky beam; u:uFar = every object whose material has that uniform)
      sunTick(); drawn(); calmTick(); tierTick(); if (P) P.lap('engine', p0);
      var inf = VX.sceneInfo; if (inf) { ctx.stats.calls = inf.calls; ctx.stats.tris = inf.triangles; }
    }
    /* ---------- the map is ready: the model built and every tile the current view wants on screen ---------- */
    function calmTick() {
      var ok = !!ctx.scene && (!ctx.tiles || !ctx.tiles.calm || ctx.tiles.calm()) && !C.moving();
      calmN = ok ? calmN + 1 : 0;
      if (calmN >= 3 && !pinnedOnce && ctx.tiles && ctx.tiles.pinVisible && !VDM.pausedNow) { pinnedOnce = true; ctx.tiles.pinVisible(); }   // the first full view (the opening): its tiles are let go last
      if (calmN >= 3 && readyWait.length) { var info = { ms: Math.round(performance.now()), level: VX.TIER }, w = readyWait; readyWait = []; w.forEach(function (f) { try { f(info); } catch (e) { console.error(e); } }); }
    }

    /* ---------- the level, measured (app/PERFORMANCE.md) ----------
       From 1.5 s after the model is built, frames are timed by the clock in windows of 1 s (a hidden tab, a held map and a
       stall over half a second do not count; a window needs 5 frames). The middle frame of a window decides:
       - over 70 ms (under about 14 a second): at once two levels down if there are two (full -> light), else one;
       - over 50 ms (under 20 a second): at once one level down;
       - over 34 ms (under about 30 a second) in two windows in a row: one level down.
       After a step it waits 2.5 s before judging again (the new level settles). Up again only once a visit, only after a step
       down, and only after 30 s of windows under 20 ms. The level reached is kept for the visit. VDM.level() tells what
       happened. (2026-12-21: was 2 s windows from 3 s, two bad windows a step, 4 s between steps: a wrong guess of full
       on a slow computer took 17 s to reach light.) */
    var TM = { start: 0, win: [], bad: 0, good: 0, upUsed: false, down: 0, log: [] }, ORDER = ['full', 'balanced', 'light'], lastT = 0;
    function tierTick() {
      var now = performance.now(), dt = now - lastT; lastT = now;
      if (SHOT || VDM.levelHeld /* site controls */ || Q.get('tier') || !ctx.scene || document.hidden || VX.paused) return;
      if (!TM.start) { TM.start = now + 1500; TM.built = Math.round(now); return; }   // the model has just been built
      if (now < TM.start) return;
      if (dt > 500 || dt <= 0) { TM.win.length = 0; TM.w0 = now; return; }
      TM.win.push(dt);
      if (!TM.w0) TM.w0 = now; if (now - TM.w0 < 1000 || TM.win.length < 5) return;
      var a = TM.win.slice().sort(function (x, y) { return x - y; }), med = a[a.length >> 1]; TM.win.length = 0; TM.w0 = now;
      var i = ORDER.indexOf(VX.TIER), why = 'frames took ' + Math.round(med) + ' ms';
      if (med > 34) { TM.good = 0; TM.bad++;
        if (i < 2 && (med > 50 || TM.bad >= 2)) { setLevel(ORDER[med > 70 ? Math.min(2, i + 2) : i + 1], why); TM.down++; } }
      else { TM.bad = 0; if (med < 20 && TM.down && !TM.upUsed && i > ORDER.indexOf(VX.TIER0)) { if (++TM.good >= 30) { TM.upUsed = true; setLevel(ORDER[i - 1], '30 s of calm frames'); } } else TM.good = 0; }
    }
    function setLevel(t, why) {
      TM.log.push({ at: Math.round(performance.now()), from: VX.TIER, to: t, why: why }); TM.bad = TM.good = 0; TM.start = performance.now() + 2500; TM.win.length = 0; TM.w0 = 0;
      VX.tierSet(t); quality.level = t; quality.arrivalMs = VX.TIERO.arrivalMs;
      ctx.emit('level', t); ctx.requestFrame();
    }
    VDM.level = function () { return { level: VX.TIER, guessed: VX.TIER0, why: VX.tierWhy, gpu: VX.gpuName, lite: !!VX.LITE, pixelRatio: VX.renderer.getPixelRatio(), built: TM.built, steps: TM.log.slice() }; };
    VDM.setLevel = function (t) { if (ORDER.indexOf(t) >= 0) setLevel(t, 'asked'); };
    return ctx;
  };
  var calmN = 0, readyWait = [], pinnedOnce = false;
  /* ---------- the flat map: when the browser has no 3D at all (app/PERFORMANCE.md) ----------
     A still picture of our own map (the dashboard's, app/dashboard/assets/valley.jpg: flat, north up, corners known) with every
     project's dot on it, a plain line saying the 3D map needs a newer device, and the Project Dashboard one click away. A dot
     opens that project in the dashboard. VDM.FLAT is true and <html> carries the class vdm-flat, so the interface can adapt.
     &flat3d=0 shows it on any browser, for testing. */
  var SRC_CG = (document.currentScript && document.currentScript.src) || location.href;
  function flatMap() {
    if (VDM.FLAT) return; VDM.FLAT = true; document.documentElement.classList.add('vdm-flat');
    calmN = 99; var rw = readyWait; readyWait = []; rw.forEach(function (f) { try { f({ ms: Math.round(performance.now()), level: 'flat', flat: true }); } catch (e) { console.error(e); } });   // the loading screen may leave at once
    var TL = [-115.6889021662194, 36.44785205373382], BR = [-114.59069783378057, 35.891947946266185], COL = { 'Non-Tourism': '#3346c4', 'Tourism': '#5aa832', 'Transportation': '#38c6e0' };
    var box = document.createElement('div'); box.id = 'vdm-flat';
    box.style.cssText = 'position:fixed;inset:0;z-index:1;background:#2a1d17;overflow:hidden';
    var fr = document.createElement('div'); fr.style.cssText = 'position:absolute;left:50%;top:50%;width:max(100vw,160vh);height:max(62.5vw,100vh);transform:translate(-50%,-50%)';
    var img = new Image(); img.src = new URL('../dashboard/assets/valley.jpg', SRC_CG).href; img.alt = 'Our map of the Las Vegas valley'; img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:fill';
    fr.appendChild(img); box.appendChild(fr);
    var note = document.createElement('div');
    note.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:3;max-width:min(92vw,560px);padding:10px 16px;border-radius:12px;background:rgba(20,18,26,.78);color:#f3ece4;font:14px/1.4 Roboto,"Helvetica Neue",Arial,sans-serif;text-align:center;text-wrap:balance';
    note.innerHTML = 'The 3D map needs a newer device or browser, so this is a still picture of it. <a href="' + new URL('../dashboard/', SRC_CG).href + '" style="color:#ffd9a8">Open the Project Dashboard</a>';
    document.body.appendChild(box); document.body.appendChild(note);
    if (flatUI(fr, TL, BR)) return;   // the interface runs on the picture: its own dots, menu, search and project panel
    fetch(new URL('../data/projects.json?v=1225052007', SRC_CG).href).then(function (r) { return r.json(); }).then(function (d) {
      (d.features || []).forEach(function (f) { var c = f.geometry && f.geometry.coordinates, p = f.properties || {}; if (!c) return;
        var x = (c[0] - TL[0]) / (BR[0] - TL[0]), y = (TL[1] - c[1]) / (TL[1] - BR[1]); if (x < 0 || x > 1 || y < 0 || y > 1) return;
        var a = document.createElement('a'); a.href = new URL('../dashboard/?q=' + encodeURIComponent(p.name || ''), SRC_CG).href; a.title = p.name || '';
        a.style.cssText = 'position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;border:1px solid rgba(255,255,255,.8);background:' + (COL[p.category] || '#3346c4') + ';left:' + (x * 100) + '%;top:' + (y * 100) + '%';
        fr.appendChild(a); });
    }).catch(function (e) { console.warn('VDM flat map: ' + (e && e.message || e)); });
  }
  VDM.flatMap = flatMap;
  /* The interface (app/ui/ui.js) on the flat map: it is given a small stand-in for the engine whose camera looks straight down
     on the picture (an orthographic camera fitted to the picture's corners, so a project's dot lands on its place in the
     picture), a map whose moves do nothing, and a frame every 100 ms for its dots. Returns false when the interface or three.js
     is not on the page (then the plain dots are drawn instead). */
  function flatUI(fr, TL, BR) {
    var T3 = window.THREE, ui = null; (VDM.modules || []).forEach(function (m) { if (m.id === 'ui') ui = m; });
    if (!T3 || !ui || !ui.init) return false;
    var x0 = (TL[0] - LON0) * KX, x1 = (BR[0] - LON0) * KX, z0 = -(TL[1] - LAT0) * KY, z1 = -(BR[1] - LAT0) * KY;
    var cam = new T3.OrthographicCamera(-1, 1, 1, -1, 1, 400000), handlers = {};
    function fit() {
      var r = fr.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
      var wx = function (sx) { return x0 + (sx - r.left) / r.width * (x1 - x0); }, wz = function (sy) { return z0 + (sy - r.top) / r.height * (z1 - z0); };
      var L = wx(0), R = wx(W), Tz = wz(0), Bz = wz(H), cx = (L + R) / 2, cz = (Tz + Bz) / 2;
      cam.position.set(cx, 200000, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz);
      cam.left = L - cx; cam.right = R - cx; cam.top = cz - Tz; cam.bottom = cz - Bz; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    }
    fit(); window.addEventListener('resize', fit);
    var map = {}, noop = function () { return map; };
    ['jumpTo', 'flyTo', 'easeTo', 'fitBounds', 'stop', 'resize', 'triggerRepaint', 'setPadding', 'on', 'off', 'once', 'addControl', 'removeControl'].forEach(function (k) { map[k] = noop; });
    map.getCenter = function () { return { lng: -115.1398, lat: 36.1699, toArray: function () { return [-115.1398, 36.1699]; } }; };
    map.getZoom = function () { return 10; }; map.getPitch = function () { return 0; }; map.getBearing = function () { return 0; };
    map.getContainer = map.getCanvas = function () { return fr.parentNode; };   // the window-sized box, which the camera above is fitted to; the picture itself is larger than the window, and gave dots stretched away from their places
    map.isMoving = function () { return false; };
    map.cameraForBounds = function () { return null; }; map.unproject = function () { return null; };
    map.project = function (p) { var q = Array.isArray(p) ? p : [p.lng, p.lat], v = new T3.Vector3((q[0] - LON0) * KX, 0, -(q[1] - LAT0) * KY).project(cam);
      return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight }; };
    var fctx = { THREE: T3, engine: 'flat', flat: true, map: map, camera: cam, geo: geo, query: Q, shot: false, quality: { tier: 'flat', phone: false },
      view: { eye: cam.position, target: new T3.Vector3(), dist: 200000, zoom: 10, pitch: 0, bearing: 0 }, ground: { height: function () { return 0; } },
      uniforms: {}, stats: {}, requestFrame: function () {}, hold: function () { return function () {}; }, off: function () {},
      on: function (n, f) { (handlers[n] = handlers[n] || []).push(f); },
      emit: function (n, a) { (handlers[n] || []).forEach(function (f) { try { f(a); } catch (e) { console.error(e); } }); },
      mask: { list: [], add: function () {}, addCircle: function () {}, test: function () { return null; }, version: 0 } };
    VDM.ctx = fctx;
    try { ui.init(fctx); } catch (e) { console.error('VDM flat map: the interface did not start: ' + (e && e.message || e)); return false; }
    fctx.emit('ready', fctx);
    var err = false;
    setInterval(function () { if (!ui.frame || document.hidden) return; try { ui.frame(fctx, 0.1); } catch (e) { if (!err) { err = true; console.error('VDM flat map: ' + (e && e.message || e)); } } }, 100);
    return true;
  }
  /* VDM.isCalm(): true once the model is built, no tile the current view wants is still queued, building or waiting to go on
     screen, no camera flight is under way, and three frames have been drawn like that.
     VDM.ready(): a promise that resolves the next time that is so ({ ms, level }); it never rejects (a caller keeps its own
     time limit). */
  VDM.isCalm = function () { return calmN >= 3; };
  VDM.ready = function () { return new Promise(function (res) { if (calmN >= 3) res({ ms: Math.round(performance.now()), level: VX && VX.TIER }); else readyWait.push(res); }); };
})();
