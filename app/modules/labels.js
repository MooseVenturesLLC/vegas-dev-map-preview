/* Names on the map: towns, districts and big named places, freeway shields and street names.
 *
 * How it draws: one transparent 2D canvas laid over the 3D map, under the project dots and the menu, redrawn only when
 * the view changes. Chosen over text built into the 3D scene because the browser's own text drawing is crisp at every
 * size and pixel density with real Roboto and Oswald, it adds no draw calls or triangles to the 3D frame (the budget in
 * app/CONTRACT.md is untouched), and a name can give way to the project dots and the menu exactly, since both live in
 * screen space. Street names are laid glyph by glyph along the street's own line as it appears on screen, so in the
 * tilted view they lie along their street, and they are turned so they never read upside down. Town names face the
 * viewer.
 *
 * Data: place names from app/data/places.json (baked by tools/places.py from the same OpenFreeMap tiles the map
 * streams); street names streamed with the map as zoom 13 tiles (transportation_name layer), built in
 * app/modules/labels.worker.js.
 *
 * Rules: what shows is decided by the scale at the name's own spot (metres per pixel turned into a zoom), so the near
 * part of a tilted view shows streets while the far part shows districts. Everything fades in and out (no popping); a
 * name that would sit on another name, a project dot or label, the menu or the map buttons is left out (dots always
 * win). In picture mode (?shot=1) it holds the picture until its data and fonts are in, and the same view always gives
 * the same names in the same places.
 *
 * Switches: &names=0 turns it off.  VDM.labels: { stats, redraw() }.
 */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var WORKER = new URL('labels.worker.js', SRC).href, PLACES = new URL('../data/places.json?v=1223014131', SRC).href;
  var FONT_CSS = ['https://cdn.jsdelivr.net/npm/@fontsource-variable/oswald@5/index.css', 'https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/400.css',
    'https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/500.css', 'https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/700.css', 'https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/400-italic.css'];
  var ROBOTO = 'Roboto, "Helvetica Neue", Arial, sans-serif', OSWALD = '"Oswald Variable", Oswald, "Arial Narrow", sans-serif';
  var Q0 = new URLSearchParams(location.search);
  if (Q0.get('names') === '0') return;

  /* ---------- the looks ---------- */
  /* zoom windows are [fade in from, full at, fade out from, gone at], in the zoom of the name's own spot */
  /* one small set of sizes (2026-12-21, the owner: street names "not too excessively big", "all the fonts should try to be
     the same size"): 10 px for names in spaced capitals, 11 px for every other small name, Oswald 16 px for cities and
     20 px for Las Vegas (14 and 18 on a phone). The shield number is 10 px bold. */
  /* 2026-12-21 evening, the owner: the street names and signs were "overbearing" and "taking away from part of the map";
     zoomed out, "the bigger areas as one label", then "as you zoom in ... the smaller areas", street names close in.
     So the names come in steps, each about a full zoom later than before, by the zoom at the name's own spot:
       out to the whole valley: the cities and five big sectors (Summerlin, Spring Valley, Enterprise, Paradise, Sunrise Manor);
       from about 11: the other towns, the airports with a code, the big parks;
       from about 12: the larger districts; from about 12.2: a few freeway shields;
       from about 13: the rest of the districts, small airfields and parks; from about 13.5: the main streets; from about 14: the neighbourhoods;
       from about 14.5: the secondary streets; from about 15: the tertiary streets and the freeway names;
       from about 16: the side streets.
     Area names dim as the street names arrive. A small district never reads as loud as a city: three ranks of
     brightness (cities and sectors full, towns a little less, districts and neighbourhoods softer). Street names are a
     lighter weight, warm off-white, part see-through, with a soft thin edge in place of the hard dark one, far apart
     and few on screen at once. */
  var ST = {
    city0:  { font: '500 20px ' + OSWALD, size: 20, big: true, sp: 0.03, up: false, a: 1, pad: 9, far: 100, z: [0, 0, 13.0, 13.7], halo: 1.2 },
    city:   { font: '500 16px ' + OSWALD, size: 16, big: true, sp: 0.03, up: false, a: 1, pad: 8, far: 45, z: [8.4, 8.9, 13.0, 13.7], halo: 1.1 },
    sector: { font: '500 10px ' + ROBOTO, size: 10, sp: 0.15, up: true, a: 0.92, pad: 8, far: 30, z: [9.5, 9.9, 13.6, 14.2], dim: 1 },
    town:   { font: '500 10px ' + ROBOTO, size: 10, sp: 0.15, up: true, a: 0.86, pad: 8, far: 30, z: [10.8, 11.3, 13.9, 14.5], dim: 1 },
    townS:  { font: '500 10px ' + ROBOTO, size: 10, sp: 0.15, up: true, a: 0.82, pad: 8, z: [11.3, 11.7, 13.9, 14.5], dim: 1 },
    dist:   { font: '500 10px ' + ROBOTO, size: 10, sp: 0.15, up: true, a: 0.72, pad: 26, z: [12.0, 12.5, 15.2, 15.8], col: '#f1ebe1', hin: 0.5, dim: 1 },
    distS:  { font: '500 10px ' + ROBOTO, size: 10, sp: 0.15, up: true, a: 0.66, pad: 26, z: [13.0, 13.5, 15.4, 16.0], col: '#f1ebe1', hin: 0.5, dim: 1 },
    hood:   { font: '500 10px ' + ROBOTO, size: 10, sp: 0.15, up: true, a: 0.62, pad: 26, z: [14.0, 14.5, 16.5, 17.1], col: '#f1ebe1', hin: 0.5, dim: 1 },
    air:    { font: '500 11px ' + ROBOTO, size: 11, sp: 0.02, up: false, a: 0.86, z: [11.2, 11.6, 15.2, 15.8], hin: 0.55 },
    airS:   { font: '500 11px ' + ROBOTO, size: 11, sp: 0.02, up: false, a: 0.8, z: [13.0, 13.4, 15.8, 16.4], hin: 0.55 },
    park:   { font: 'italic 400 11px ' + ROBOTO, size: 11, sp: 0.03, up: false, a: 0.82, z: [11.4, 11.8, 14.6, 15.2], col: '#e6efd9', hin: 0.5 },
    parkS:  { font: 'italic 400 11px ' + ROBOTO, size: 11, sp: 0.03, up: false, a: 0.78, z: [12.9, 13.3, 14.8, 15.4], col: '#e6efd9', hin: 0.5 },
    water:  { font: 'italic 400 11px ' + ROBOTO, size: 11, sp: 0.12, up: false, a: 0.9, z: [8.4, 8.8, 13.0, 13.6], col: '#d6e9ff' },
    /* streets: [fade in from, full at] only; they stay to the closest view. gap: px between repeats of one name;
       room: px kept clear around each name */
    s0:     { font: '400 11px ' + ROBOTO, size: 11, z: [15.0, 15.4], gap: 760, room: 9, street: 1 },   // freeway names (the shield carries the number)
    s1:     { font: '400 11px ' + ROBOTO, size: 11, z: [13.4, 13.9], gap: 680, room: 9, street: 1 },
    s2:     { font: '400 11px ' + ROBOTO, size: 11, z: [13.5, 14.0], gap: 680, room: 9, street: 1 },
    s3:     { font: '400 11px ' + ROBOTO, size: 11, z: [14.5, 14.9], gap: 620, room: 9, street: 1 },
    s4:     { font: '400 11px ' + ROBOTO, size: 11, z: [15.0, 15.4], gap: 580, room: 9, street: 1 },
    s5:     { font: '400 11px ' + ROBOTO, size: 11, z: [16.0, 16.4], gap: 520, room: 9, street: 1 },
    shield: { z: [12.2, 12.6], gap: 760 }
  };
  var SECTORS = { 'Summerlin': 1, 'Spring Valley': 1, 'Enterprise': 1, 'Paradise': 1, 'Sunrise Manor': 1 };
  var SHIELD_FONT = '700 9px ' + ROBOTO;
  var STREET_COL = '#f4eee3', STREET_A = 0.85, SHIELD_A = 0.78;   // street names warm off-white and part see-through; shields a little see-through   // warm off-white, part see-through
  var HALO_OUT = 'rgba(10,12,20,0.26)', HALO_IN = 'rgba(10,12,20,0.74)';
  /* street names: a soft thin edge, no hard dark rim */
  var SOFT_OUT = 'rgba(14,14,22,0.16)', SOFT_IN = 'rgba(14,14,22,0.5)';

  VDM.use({ id: 'labels', init: function (ctx) {
    var T = ctx.THREE, SHOT = !!ctx.shot, PHONE = !!(ctx.quality && (ctx.quality.phone || ctx.quality.tier === 'low'));
    /* a phone has little room between the dots: city names a size smaller, so they can stay near their true place */
    if (PHONE) { ST.city0.font = '500 18px ' + OSWALD; ST.city0.size = 18; ST.city.font = '500 14px ' + OSWALD; ST.city.size = 14; ST.city.far = 55; ST.city0.far = 60;
      ST.dist.pad = ST.distS.pad = ST.hood.pad = 12; }   // the phone has little room between the dots: districts may sit closer
    var release = SHOT ? ctx.hold() : null, pending = 2;
    function done1() { if (--pending > 0) return; dirty = true; ctx.requestFrame(); if (release) { var r = release; release = null; setTimeout(r, 80); } }

    /* ---------- the canvas ---------- */
    var cv = document.createElement('canvas'); cv.className = 'vdm-names'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:9';
    document.body.appendChild(cv);
    var g = cv.getContext('2d'), W = 0, H = 0, DPR = 1;
    function size() {
      var w = window.innerWidth, h = window.innerHeight, d = Math.min(3, window.devicePixelRatio || 1);
      if (w === W && h === H && d === DPR) return false;
      W = w; H = h; DPR = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';   // exact pixels: a window grown without a layout must not stretch the names
      return true;
    }

    /* ---------- fonts: the menu's own (Roboto, Oswald); loaded here too so the names are right without the menu ---------- */
    FONT_CSS.forEach(function (u) { if (!document.querySelector('link[href="' + u + '"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); } });
    var fontsOk = false;
    (function () {
      var list = [SHIELD_FONT], seenF = {}; for (var n in ST) if (ST[n].font && !seenF[ST[n].font]) { seenF[ST[n].font] = 1; list.push(ST[n].font); }   // every font in ST
      var t0 = Date.now();
      function tryLoad() {
        if (!document.fonts || !document.fonts.load) { fontsOk = true; done1(); return; }
        Promise.all(list.map(function (f) { return document.fonts.load(f, 'Ag'); })).then(function (r) {
          var ok = r.every(function (a) { return a && a.length; });
          if (ok || Date.now() - t0 > 6000) { fontsOk = true; measureCache = {}; done1(); } else setTimeout(tryLoad, 120);
        }, function () { fontsOk = true; done1(); });
      }
      setTimeout(tryLoad, 0);
    })();

    /* ---------- place names ---------- */
    var places = [];
    fetch(PLACES).then(function (r) { return r.json(); }).then(function (d) {
      var list = d.places || [], names = {};
      list.forEach(function (p) { if (p.kind !== 'road' && p.kind !== 'town' && p.kind !== 'city') names[p.name] = 1; });
      list.forEach(function (p, i) {
        if (p.kind === 'road') return;
        if ((p.kind === 'town' || p.kind === 'city') && names[p.name]) return;   // a base that is also an airfield: named once, as the airfield
        var st = styleFor(p); if (!st) return;
        var w = ctx.geo.toWorld(p.lng, p.lat);
        places.push({ id: 'p' + i, text: p.name, st: st, x: w.x, z: w.z, y: null, pri: priFor(p, st, i) });
      });
      places.sort(function (a, b) { return a.pri - b.pri; });
    }).catch(function (e) { console.warn('labels: places.json did not load (' + (e && e.message || e) + ')'); }).then(done1);
    function styleFor(p) {
      switch (p.kind) {
        case 'city': return p.name === 'Las Vegas' ? ST.city0 : ST.city;
        case 'town': return SECTORS[p.name] ? ST.sector : p.seen <= 10 && (p.rank || 99) <= 13 ? ST.town : ST.townS;
        case 'district': return SECTORS[p.name] ? ST.sector : (p.rank || 99) <= 11 ? ST.dist : ST.distS;
        case 'neighbourhood': return ST.hood;
        case 'airport': return p.code ? ST.air : ST.airS;
        case 'airfield': return ST.airS;
        case 'park': return /National|State Park|Wetlands|Conservation Area/.test(p.name) ? ST.park : ST.parkS;
        case 'water': return ST.water;
      }
      return null;
    }
    function priFor(p, st, i) {
      var base = { city0: 0, city: 1, sector: 2, town: 3, air: 4, water: 5, townS: 6, dist: 20, park: 22, distS: 26, airS: 30, parkS: 32, hood: 40 };
      var k = 0; for (var n in ST) if (ST[n] === st) k = n in base ? base[n] : 50;
      return k * 1e4 + (p.seen || 10) * 100 + Math.min(99, p.rank || 50) + i * 1e-4;
    }

    /* ---------- street lines, streamed with the map ---------- */
    var roads = {}, roadVer = 0;
    /* zoom 13 tiles for the wide views; zoom 14 tiles close in, where their exact lines sit on the streets and they carry
       names the zoom 13 tiles sometimes leave out (a stretch of Charleston Boulevard, for one). Where both have a street
       the zoom 14 line is tried first and the same-name gap keeps the other from repeating it. */
    function addRoadLayer(id, z, range, max) {
      ctx.tiles.addLayer({ id: id, source: 'omt', zoom: z, ground: false, skipGuide: false, maxTiles: max, range: range,
        worker: { script: WORKER, fn: 'labels' }, onTile: onRoadTile });
    }
    function rangeFar(V) { return V.zoom < 11.4 ? -1 : Math.min(PHONE ? 9000 : 13000, V.dist * 1.3 + 1500); }
    function rangeNear(V) { return V.zoom < 13.6 ? -1 : Math.min(PHONE ? 2500 : 3600, V.dist * 0.9 + 600); }
    addRoadLayer('labels', 13, rangeFar, PHONE ? 24 : 40);
    addRoadLayer('labels-near', 14, rangeNear, PHONE ? 12 : 20);
    function onRoadTile(tile, d) {
      var src = tile.z, rk = (src === 14 ? 'labels-near' : 'labels') + tile.key;
      var n = d.cls.length, list = [];
      for (var i = 0; i < n; i++) {
        var a = d.off[i], b = d.off[i + 1], m = b - a, xs = new Float64Array(m), zs = new Float64Array(m), cum = new Float64Array(m);
        var x0 = 1e12, x1 = -1e12, z0 = 1e12, z1 = -1e12;
        for (var j = 0; j < m; j++) {
          var x = tile.wx + tile.kx * d.xy[2 * (a + j)], z = tile.wz + tile.kz * d.xy[2 * (a + j) + 1];
          xs[j] = x; zs[j] = z; if (j) cum[j] = cum[j - 1] + Math.hypot(x - xs[j - 1], z - zs[j - 1]);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
        }
        if (cum[m - 1] < 40) continue;
        list.push({ key: rk + ':' + i, src: src, text: d.text[i], ref: d.ref[i], c: d.cls[i], x: xs, z: zs, cum: cum, len: cum[m - 1],
          bb: [x0, z0, x1, z1], cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2, ys: {} });
      }
      roads[rk] = list; roadAt[rk] = { x: tile.wx, z: tile.wz, src: src }; roadVer++; dirty = true;
      return null;   // nothing is drawn in 3D (an object here would also make the Guide redraw its sun maps); kept until pruned
    }
    var roadAt = {};
    /* the tile system only reports a removal for tiles that returned an object, so the names keep their own count: a
       tile's lines go once it lies well outside the range its layer would load now */
    function pruneRoads() {
      var V = ctx.view, r13 = rangeFar(V), r14 = rangeNear(V);
      for (var k in roadAt) { var o = roadAt[k], r = o.src === 14 ? r14 : r13, lim = r < 0 ? -1 : r * 1.6 + 3000;
        if (lim < 0 || Math.hypot(o.x - V.target.x, o.z - V.target.z) > lim) { delete roads[k]; delete roadAt[k]; roadVer++; } }
    }

    /* ---------- measuring text ---------- */
    var measureCache = {};
    function measure(st, text) {
      var k = st.font + '|' + text, m = measureCache[k]; if (m) return m;
      g.font = st.font; var s = st.up ? text.toUpperCase() : text, sp = (st.sp || 0) * st.size, adv = [], w = 0;
      if (sp) { for (var i = 0; i < s.length; i++) { var a = g.measureText(s[i]).width; adv.push(a); w += a + (i < s.length - 1 ? sp : 0); } }
      else { w = g.measureText(s).width; for (var j = 0; j < s.length; j++) adv.push(g.measureText(s[j]).width); }
      m = measureCache[k] = { s: s, w: w, adv: adv, sp: sp };
      return m;
    }
    /* a long place name goes on two balanced lines (never one short word alone) */
    function lines(st, text) {
      var k = 'L|' + st.font + '|' + text; if (measureCache[k]) return measureCache[k];
      var one = measure(st, text), out = [one], words = text.split(' ');
      var maxW = (st.big ? 999 : st.up ? 150 : 140) * (LK.placeK || 1);   /* site controls: placeK */
      if (one.w > maxW && words.length > 1) {
        var best = null;
        for (var i = 1; i < words.length; i++) {
          var a = measure(st, words.slice(0, i).join(' ')), b = measure(st, words.slice(i).join(' ')), worst = Math.max(a.w, b.w);
          if (!best || worst < best.worst) best = { worst: worst, a: a, b: b };
        }
        out = [best.a, best.b];
      }
      measureCache[k] = out; return out;
    }

    /* ---------- projection ---------- */
    var VP = new T.Matrix4(), V4 = new T.Vector4(), eye = new T.Vector3(), fwd = new T.Vector3(), K = 1, LAT_C = Math.cos(36.15 * Math.PI / 180);
    function setCam() {
      var cam = ctx.camera; cam.updateMatrixWorld();
      VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      eye.setFromMatrixPosition(cam.matrixWorld); fwd.set(0, 0, -1).transformDirection(cam.matrixWorld);
      K = 2 * Math.tan(cam.fov * Math.PI / 360) / Math.max(1, H);   // metres per pixel per metre of depth
    }
    var P = { x: 0, y: 0, ok: false };
    function proj(x, y, z) {
      V4.set(x, y, z, 1).applyMatrix4(VP);
      if (V4.w <= 1e-3) { P.ok = false; return P; }
      P.x = (V4.x / V4.w * 0.5 + 0.5) * W; P.y = (-V4.y / V4.w * 0.5 + 0.5) * H; P.ok = V4.z / V4.w < 1; return P;
    }
    /* the zoom at a world point: from the metres one screen pixel covers there */
    function zoomAt(x, y, z) {
      var d = (x - eye.x) * fwd.x + (y - eye.y) * fwd.y + (z - eye.z) * fwd.z; if (d <= 1) return 30;
      return Math.log(78271.517 * LAT_C / (d * K)) / Math.LN2;
    }
    function mppAt(x, y, z) { var d = (x - eye.x) * fwd.x + (y - eye.y) * fwd.y + (z - eye.z) * fwd.z; return Math.max(0.01, d * K); }
    function win(z, w) { var a = w[1] > w[0] ? sm(w[0], w[1], z) : 1; if (w.length > 2) a *= 1 - sm(w[2], w[3], z); return a; }
    function sm(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
    function groundY(o) { if (o.y === null || (o.y === 0 && frameN % 30 === 0)) o.y = ctx.ground.height(o.x, o.z) || 0; return o.y; }

    /* ---------- hidden behind buildings (close views only) ----------
       The Guide's pipeline renders the scene into a target with a depth texture (VX.post.rt). In close views that depth,
       from the frame before, is packed into a small 192 by 120 picture (the nearest of four taps per cell) and read back
       once per layout, so a street name or shield whose own spot is behind a tower is left out instead of being painted
       on the tower's roof. One extra small draw and one small read; skipped when the view is not close. */
    var OCC = { w: 192, h: 120, buf: null, rt: null, mat: null, scene: null, cam: null, on: false, vp: new T.Matrix4(), vpPrev: new T.Matrix4(), near: 1, far: 1e5, nearPrev: 1, farPrev: 1e5, have: false };
    function occInit() {
      if (OCC.rt) return true;
      var post = ctx.VX && ctx.VX.post; if (!post || !post.rt || !post.rt.depthTexture) return false;
      OCC.rt = new T.WebGLRenderTarget(OCC.w, OCC.h, { format: T.RGBAFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, stencilBuffer: false });
      OCC.mat = new T.ShaderMaterial({ uniforms: { tDepth: { value: null }, uCell: { value: new T.Vector2(1 / OCC.w, 1 / OCC.h) } }, depthTest: false, depthWrite: false,
        vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: '#include <packing>\nuniform sampler2D tDepth;uniform vec2 uCell;varying vec2 vUv;void main(){vec2 o=uCell*.25;' +
          'float d=min(min(texture2D(tDepth,vUv+vec2(-o.x,-o.y)).x,texture2D(tDepth,vUv+vec2(o.x,-o.y)).x),min(texture2D(tDepth,vUv+vec2(-o.x,o.y)).x,texture2D(tDepth,vUv+vec2(o.x,o.y)).x));' +
          'gl_FragColor=packDepthToRGBA(min(d,.99999));}' });
      OCC.scene = new T.Scene(); var q = new T.Mesh(new T.PlaneGeometry(2, 2), OCC.mat); q.frustumCulled = false; OCC.scene.add(q);
      OCC.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); OCC.buf = new Uint8Array(OCC.w * OCC.h * 4);
      return true;
    }
    /* read the depth of the frame drawn last (it was drawn with the camera saved at the previous layout) */
    function occRead(want) {
      OCC.on = false;
      if (want && occInit() && OCC.have) {
        try {
          var r = ctx.renderer, prev = r.getRenderTarget(); OCC.mat.uniforms.tDepth.value = ctx.VX.post.rt.depthTexture;
          r.setRenderTarget(OCC.rt); r.render(OCC.scene, OCC.cam); r.readRenderTargetPixels(OCC.rt, 0, 0, OCC.w, OCC.h, OCC.buf); r.setRenderTarget(prev);
          OCC.on = true; OCC.vpPrev.copy(OCC.vp); OCC.nearPrev = OCC.near; OCC.farPrev = OCC.far;
        } catch (e) { OCC.on = false; }
      }
    }
    /* every layout: the camera the coming frame is drawn with, for the next read */
    function occSave() { var cam = ctx.camera; OCC.vp.copy(VP); OCC.near = cam.near; OCC.far = cam.far; OCC.have = true; }
    var V5 = new T.Vector4();
    /* true when the scene in front hides the ground point (x, y, z) by more than a deck or a low wall would */
    function hidden(x, y, z) {
      if (!OCC.on) return false;
      V5.set(x, y, z, 1).applyMatrix4(OCC.vpPrev); if (V5.w <= 1e-3) return false;
      var u = V5.x / V5.w * 0.5 + 0.5, v = V5.y / V5.w * 0.5 + 0.5; if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
      var i = 4 * (Math.floor(v * OCC.h) * OCC.w + Math.floor(u * OCC.w)), b = OCC.buf, F = 255 / 256 / 255;
      var d = b[i] * F / 16777216 + b[i + 1] * F / 65536 + b[i + 2] * F / 256 + b[i + 3] * F;
      if (d > 0.9999) return false;
      var n = OCC.nearPrev, f = OCC.farPrev, lin = function (dd) { var zn = dd * 2 - 1; return 2 * n * f / (f + n - zn * (f - n)); };
      var mine = lin(V5.z / V5.w * 0.5 + 0.5), scene = lin(d);
      return scene < mine - Math.max(22, mine * 0.03);
    }

    /* ---------- collision: boxes in a grid of 48 px cells ---------- */
    var CELL = 48, grid = {}, boxes = [];
    function clearGrid() { grid = {}; boxes.length = 0; }
    function hitIn(G, b) {
      var i0 = Math.floor(b[0] / CELL), i1 = Math.floor(b[2] / CELL), j0 = Math.floor(b[1] / CELL), j1 = Math.floor(b[3] / CELL);
      for (var i = i0; i <= i1; i++) for (var j = j0; j <= j1; j++) { var c = G[(i + 500) * 2000 + j + 500]; if (!c) continue;
        for (var k = 0; k < c.length; k++) { var o = c[k]; if (b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) return true; } }
      return false;
    }
    function hit(b) { return hitIn(grid, b); }
    function addIn(G, b) {
      var i0 = Math.floor(b[0] / CELL), i1 = Math.floor(b[2] / CELL), j0 = Math.floor(b[1] / CELL), j1 = Math.floor(b[3] / CELL);
      for (var i = i0; i <= i1; i++) for (var j = j0; j <= j1; j++) { var k = (i + 500) * 2000 + j + 500; (G[k] = G[k] || []).push(b); }   // number keys: no string built per cell
    }
    function add(b) { addIn(grid, b); }
    function anyHit(list) { for (var i = 0; i < list.length; i++) if (hit(list[i])) return true; return false; }
    function inScreen(list, m) { for (var i = 0; i < list.length; i++) { var b = list[i]; if (b[0] < m || b[1] < m || b[2] > W - m || b[3] > H - m) return false; } return true; }

    /* what the names give way to: the menu, the map buttons, the credit, the project dots and labels, the hover card */
    var TR = /translate3d\(\s*([-\d.]+)px\s*,\s*([-\d.]+)px/;
    var pickNow = false, pickWas = false;
    function obstacles() {
      var out = [], root = document.getElementById('vdm-ui'); pickNow = false;
      function rect(el, pad) { if (!el) return; var r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) out.push([r.left - pad, r.top - pad, r.right + pad, r.bottom + pad]); }
      if (root && getComputedStyle(root).visibility !== 'hidden' && root.style.display !== 'none') {
        rect(root.querySelector('.sc-panel'), 8);   /* site controls */
        rect(root.querySelector('.vdm-side'), 8); rect(root.querySelector('.vdm-ctrl'), 8); rect(root.querySelector('.vdm-north.is-on'), 8); rect(root.querySelector('.vdm-todash'), 8); rect(root.querySelector('.vdm-mbrand'), 8);
        var key = root.querySelector('.vdm-key'); if (key) rect(key, 6);
        var card = root.querySelector('.vdm-card.is-on'); if (card) rect(card, 4);
        var pick = root.querySelector('.vdm-pick:not([hidden])'); if (pick) { rect(pick, 8); pickNow = true; }   // the chooser of a pile of dots, while it is open
        var marks = root.querySelector('.vdm-marks');
        if (marks) for (var el = marks.firstElementChild; el; el = el.nextElementSibling) {
          if (el.hidden) continue;
          var m = TR.exec(el.style.transform || ''); if (!m) continue;
          var x = +m[1], y = +m[2], rr = el.classList.contains('vdm-cl') ? 18 : 12;
          if (el.classList.contains('is-dim')) rr = Math.round(rr * 0.55);   // a mark faded by a search: names may come closer
          out.push([x - rr, y - rr, x + rr, y + rr]);
          if (el.classList.contains('is-lab') && el.lastElementChild) { rect(el.lastElementChild, 4); out[out.length - 1][3] += 16; }   // and the thin leader down to the dot
        }
      }
      rect(document.querySelector('.vdm-credit'), 2);
      return out;
    }

    /* ---------- the open project's own model (2026-12-21) ----------
       With a project open, no street name, freeway name or shield lies over that project's own 3D model on screen (a
       name across the open building reads as a mistake). The model's solid parts (the meshes that cast shadows, less
       the flat ones: paving, paint and water stay open to names) are gathered once per model into at most 36 world
       boxes, one per cell of a 6 by 6 grid over its footprint, each the union of the parts whose centre falls there.
       Every full layout projects the corners of those boxes and the screen rectangle of each, with a small margin, is
       added to what street names and shields give way to. Area names are left as they were. */
    var selId = null, selBoxes = {};
    ctx.on('select', function (p) { selId = p && p.id != null ? String(p.id) : null; dirty = true; ctx.requestFrame(); });
    ctx.on('devmodel-ready', function (e) { if (e && selId && String(e.id) === selId) { delete selBoxes[selId]; dirty = true; ctx.requestFrame(); } });
    function seatY(it) { var p = it && it.node && it.node.parent; return p ? p.position.y : 0; }
    /* the model's outline grid, worked out once per built model and kept (also used by the tall rule below) */
    function modelGrid(id) {
      var DM = VDM.devmodels, it = DM && DM.items && DM.items[id];
      if (!it || !it.r || !it.r.group) return null;
      var c = selBoxes[id]; if (c && c.r === it.r) return c;
      /* the model's solid meshes, in world metres; a model is often one merged mesh holding a whole resort, so its
         outline is worked out from its triangles: each triangle marks the cells of a grid (about 24 by 24 over the
         footprint, cells at least 8 m) that its plan covers, with how high it reaches there. A cell is then a box from
         the model's base to the highest triangle over it; cells that stay low (paving, paint, a pool) are left open. */
      var meshes = [], bb = new T.Box3(), x0 = 1e12, x1 = -1e12, z0 = 1e12, z1 = -1e12, y0 = 1e12;
      try {
        it.r.group.updateMatrixWorld(true);
        it.r.group.traverse(function (o) {
          if (!o.isMesh || !o.userData.casts || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return;
          o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (bb.isEmpty()) return;
          meshes.push(o);
          if (bb.min.x < x0) x0 = bb.min.x; if (bb.max.x > x1) x1 = bb.max.x; if (bb.min.z < z0) z0 = bb.min.z; if (bb.max.z > z1) z1 = bb.max.z; if (bb.min.y < y0) y0 = bb.min.y;
        });
      } catch (e) { meshes = []; }
      var list = [], cs = 8, NX = 0, NZ = 0, top = null;
      if (meshes.length) {
        cs = Math.max(8, Math.max(x1 - x0, z1 - z0) / 24); NX = Math.max(1, Math.ceil((x1 - x0) / cs)); NZ = Math.max(1, Math.ceil((z1 - z0) / cs));
        top = new Float32Array(NX * NZ).fill(-1e9); var v = new T.Vector3(), tx = [0, 0, 0], tz = [0, 0, 0];
        for (var mi = 0; mi < meshes.length; mi++) {
          var o = meshes[mi], P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, mw = o.matrixWorld;
          for (var t = 0; t + 2 < n; t += 3) {
            var ty = -1e9;
            for (var a = 0; a < 3; a++) { v.fromBufferAttribute(P, I ? I.getX(t + a) : t + a).applyMatrix4(mw); tx[a] = v.x; tz[a] = v.z; if (v.y > ty) ty = v.y; }
            if (ty - y0 < 3) continue;
            var i0 = Math.max(0, Math.floor((Math.min(tx[0], tx[1], tx[2]) - x0) / cs)), i1 = Math.min(NX - 1, Math.floor((Math.max(tx[0], tx[1], tx[2]) - x0) / cs));
            var j0 = Math.max(0, Math.floor((Math.min(tz[0], tz[1], tz[2]) - z0) / cs)), j1 = Math.min(NZ - 1, Math.floor((Math.max(tz[0], tz[1], tz[2]) - z0) / cs));
            for (var ci = i0; ci <= i1; ci++) for (var cj = j0; cj <= j1; cj++) { var k = ci * NZ + cj; if (ty > top[k]) top[k] = ty; }
          }
        }
        for (var ci2 = 0; ci2 < NX; ci2++) for (var cj2 = 0; cj2 < NZ; cj2++) { var hk = top[ci2 * NZ + cj2];
          if (hk - y0 >= 3) list.push([x0 + ci2 * cs, y0, z0 + cj2 * cs, x0 + (ci2 + 1) * cs, hk, z0 + (cj2 + 1) * cs]); }
      }
      /* seat: the height the model stood at when this was worked out (devmodels lifts it onto the real ground a little
         later, so the boxes are moved by the difference when used) */
      c = selBoxes[id] = { r: it.r, list: list, top: top, x0: x0, z0: z0, y0: y0, cs: cs, NX: NX, NZ: NZ, seat: seatY(it), parts: null };
      return c;
    }
    /* the screen rectangles of the open model, added to the grid (street names and shields keep off them) */
    function addModelRegion() {
      var id = selId;
      if (!id && window.VDMUI && VDMUI.selected) { var p = VDMUI.selected(); id = p && p.id != null ? String(p.id) : null; }
      if (!id) return;
      var c = modelGrid(id), list = c && c.list; if (!list || !list.length) return;
      var dy = seatY(VDM.devmodels.items[id]) - c.seat, M = 6;
      for (var i = 0; i < list.length; i++) { var q = list[i], sx0 = 1e9, sy0 = 1e9, sx1 = -1e9, sy1 = -1e9, front = 0;
        for (var cc = 0; cc < 8; cc++) {
          V4.set(cc & 1 ? q[3] : q[0], (cc & 2 ? q[4] : q[1]) + dy, cc & 4 ? q[5] : q[2], 1).applyMatrix4(VP);
          if (V4.w <= 1e-3) continue;
          var x = (V4.x / V4.w * 0.5 + 0.5) * W, y = (-V4.y / V4.w * 0.5 + 0.5) * H; front++;
          if (x < sx0) sx0 = x; if (x > sx1) sx1 = x; if (y < sy0) sy0 = y; if (y > sy1) sy1 = y;
        }
        if (!front) continue;
        if (front < 8) sy1 = H + M;   // part of it behind the eye: in this tilted view that part lies past the bottom edge
        if (sx1 < -M || sy1 < -M || sx0 > W + M || sy0 > H + M) continue;
        add([Math.max(-M, sx0 - M), Math.max(-M, sy0 - M), Math.min(W + M, sx1 + M), Math.min(H + M, sy1 + M)]);
      }
    }

    /* ---------- every tall thing in view (2026-12-21 night) ----------
       In close views (where street names show) no street name, freeway name or shield lies across a tall building,
       whether a project is open or not: a name across a tower reads as a mistake. Tall means over TALL_H metres:
         - the placed project models: from the outline grid above, the connected groups of cells over 25 m, kept when
           the group reaches over TALL_H; worked out once per model when it first stands near enough (live, one new
           model per layout; the rest follow on the next frames);
         - the Guide's own scene: every building of a named place (resorts, towers) from VX.strip.places[].rings, its
           hero landmarks (Sphere, wheel, Eiffel Tower, Strat...) from VX.strip.heroes as a circle of their own radius,
           and the plain tall blocks read once from its building meshes (their per-vertex height).
       Each tall thing is kept as an eight-sided outline (8 ground points) with a base and a top. Every full layout
       (never the in-between frames) takes the ones whose nearest part is at street-name scale and on screen, nearest
       first, projects at most TALL_CAP points, and puts the screen rectangle of each in a grid of its own. Street names
       and shields keep off that grid. A main street whose every spot in view touches a tower may still take its least
       covered spot, if at most half of the name lies over one; side streets just go. Area names are left as they were.
       &ntall=0 turns it off (for comparisons). */
    var TALL_H = 45, TALL_CAP = 3200, tallGrid = {}, tallOn = false, tallMore = false, wsC = {}, TQ = [];
    function octStart() { return [1e12, -1e12, 1e12, -1e12, 1e12, -1e12, 1e12, -1e12]; }
    function octGrow(e, x, z) { var s = x + z, d = x - z;
      if (x < e[0]) e[0] = x; if (x > e[1]) e[1] = x; if (z < e[2]) e[2] = z; if (z > e[3]) e[3] = z;
      if (s < e[4]) e[4] = s; if (s > e[5]) e[5] = s; if (d < e[6]) e[6] = d; if (d > e[7]) e[7] = d; }
    /* the eight corners of the outline (the box cut by the two diagonal bands), its centre and radius */
    function octItem(e, y0, top, id) {
      var X0 = e[0], X1 = e[1], Z0 = e[2], Z1 = e[3], S0 = e[4], S1 = e[5], D0 = e[6], D1 = e[7];
      var cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
      var p = [X0, cl(Math.max(Z0, S0 - X0, X0 - D1), Z0, Z1), X0, cl(Math.min(Z1, S1 - X0, X0 - D0), Z0, Z1),
        X1, cl(Math.max(Z0, S0 - X1, X1 - D1), Z0, Z1), X1, cl(Math.min(Z1, S1 - X1, X1 - D0), Z0, Z1),
        cl(Math.max(X0, S0 - Z0, D0 + Z0), X0, X1), Z0, cl(Math.min(X1, S1 - Z0, D1 + Z0), X0, X1), Z0,
        cl(Math.max(X0, S0 - Z1, D0 + Z1), X0, X1), Z1, cl(Math.min(X1, S1 - Z1, D1 + Z1), X0, X1), Z1];
      return { pts: p, y0: y0, top: top, cx: (X0 + X1) / 2, cz: (Z0 + Z1) / 2, r: Math.hypot(X1 - X0, Z1 - Z0) / 2, id: id || null };
    }
    /* the Guide's tall things, gathered once its scene is built */
    var gTall = null, gTallKey = '';
    function guideTall() {
      var S = window.VX && VX.strip; if (!S || !S.places) return null;
      var key = S.places.length + ':' + (S.heroes ? S.heroes.length : 0); if (gTall && key === gTallKey) return gTall;
      var out = [];
      try {
        S.places.forEach(function (pl) { (pl.rings || []).forEach(function (rg) {
          if (!(rg.top > TALL_H) || !rg.o || rg.o.length < 3) return;
          var e = octStart(); for (var i = 0; i < rg.o.length; i++) octGrow(e, rg.o[i][0], -rg.o[i][1]);
          out.push(octItem(e, 0, rg.top, pl.id)); }); });
        (S.heroes || []).forEach(function (h) { var o = h.obj, b = o && o.bounds, g = o && o.group; if (!b || !g || !(b.h > TALL_H)) return;
          var r = b.r || 40, e = octStart(); for (var a = 0; a < 8; a++) octGrow(e, g.position.x + r * Math.cos(a * Math.PI / 4), g.position.z + r * Math.sin(a * Math.PI / 4));
          out.push(octItem(e, 0, b.h, h.id)); });
        /* the plain blocks (no place) are merged into a few meshes named 'context'; each vertex carries its building's
           place (-1), height and seed, so a tall block is the run of vertices with the same height and seed */
        if (S.scene) S.scene.children.forEach(function (m) {
          var A = m.isMesh && m.name === 'context' && m.geometry && m.geometry.attributes, P = A && A.position, I = A && A.aInfo, Mi = A && A.aMisc; if (!P || !I || !Mi) return;
          var by = {};
          for (var k = 0; k < P.count; k++) { var tp = I.getW(k); if (!(tp > TALL_H) || I.getX(k) >= 0) continue;
            var kk = tp + '|' + Mi.getY(k), e = by[kk] || (by[kk] = octStart()); octGrow(e, P.getX(k), P.getZ(k)); e.top = tp; }
          for (var q in by) { var eb = by[q]; if (eb[1] - eb[0] < 400 && eb[3] - eb[2] < 400) out.push(octItem(eb, 0, eb.top, null)); }   // a seed shared by two far-apart blocks is skipped
        });
      } catch (err) { console.warn('labels: the Guide\'s tall buildings could not be read (' + (err && err.message || err) + ')'); }
      gTall = out; gTallKey = key; return out;
    }
    /* phones (VX.SAVE, app/PERFORMANCE.md "Phones"): the page's own copies of shapes are let go once they are drawn, so what the names
       need from them is worked out first: the Guide's tall blocks here, each model's outline when devmodels has seated it */
    if (ctx.quality.save) {
      if (guideTall()) VX.strip.scene.children.forEach(function (m) { if (m.name === 'context') VX.freeObj(m); });
      VDM.modelOutline = modelGrid;
      ctx.on('devmodel-gone', function (e) { if (e) delete selBoxes[e.id]; });
    }
    /* the Guide grows resorts and landmarks about their centre as the camera pulls back (VX.wideScale): the same here */
    function wsOf(id) {
      if (!id || !(window.VX && VX.wide > 0)) return null; if (id in wsC) return wsC[id];
      var w = null; try { w = VX.wideScale && VX.wideScale(id); } catch (e) { w = null; }
      if (w) { var g = window.ResortKit && ResortKit.growOf && ResortKit.growOf[id]; w = { x: w.x, y: w.y, s: w.s, h: w.h, ox: g ? g.x : w.x, oy: g ? g.y : w.y }; }
      return (wsC[id] = w);
    }
    /* how far the nearest part of a tall thing is (metres along the view), or -1 when it is off screen or too far for street names */
    function tallNear(cx, cy, cz, r, h) {
      var d = (cx - eye.x) * fwd.x + (cy - eye.y) * fwd.y + (cz - eye.z) * fwd.z, ext = Math.max(r, h / 2);
      if (d < -ext) return -1;
      var dn = d - ext; if (dn > 1 && Math.log(78271.517 * LAT_C / (dn * K)) / Math.LN2 < 13.3) return -1;
      if (d > 1) { var s = proj(cx, cy, cz); if (s.ok) { var pr = Math.hypot(r, h / 2) / (d * K) + 8; if (s.x + pr < 0 || s.x - pr > W || s.y + pr < 0 || s.y - pr > H) return -1; } }
      return Math.max(0, dn);
    }
    function tallConsider(q, dy) {
      var w = wsOf(q.id), cx = q.cx, cz = q.cz, r = q.r, top = q.top + dy, y0 = q.y0 + dy;
      if (w) { cx = w.x + (cx - w.ox) * w.s; cz = -(w.y + (-cz - w.oy) * w.s); r *= w.s; top = q.y0 + dy + (q.top - q.y0) * w.h; }
      var d = tallNear(cx, (y0 + top) / 2, cz, r, top - y0); if (d < 0) return;
      TQ.push({ q: q, d: d, dy: dy, w: w });
    }
    /* parts of a model taller than TALL_H: connected groups of its outline cells over 25 m */
    function tallParts(c) {
      if (c.parts) return c.parts;
      var out = []; c.parts = out; if (!c.top) return out;
      var NX = c.NX, NZ = c.NZ, seen = new Uint8Array(NX * NZ), st = [];
      for (var k0 = 0; k0 < NX * NZ; k0++) {
        if (seen[k0] || c.top[k0] - c.y0 < 25) continue;
        var e = octStart(), hi = -1e9; seen[k0] = 1; st.length = 0; st.push(k0);
        while (st.length) { var k = st.pop(), ci = Math.floor(k / NZ), cj = k - ci * NZ, x = c.x0 + ci * c.cs, z = c.z0 + cj * c.cs;
          octGrow(e, x, z); octGrow(e, x + c.cs, z); octGrow(e, x, z + c.cs); octGrow(e, x + c.cs, z + c.cs); if (c.top[k] > hi) hi = c.top[k];
          var nb = [ci > 0 ? k - NZ : -1, ci < NX - 1 ? k + NZ : -1, cj > 0 ? k - 1 : -1, cj < NZ - 1 ? k + 1 : -1];
          for (var a = 0; a < 4; a++) { var b = nb[a]; if (b >= 0 && !seen[b] && c.top[b] - c.y0 >= 25) { seen[b] = 1; st.push(b); } } }
        if (hi - c.y0 > TALL_H) out.push(octItem(e, c.y0, hi, null));
      }
      return out;
    }
    function addTallRegion() {
      tallGrid = {}; tallOn = false; tallMore = false; wsC = {}; TQ.length = 0;
      if (Q0.get('ntall') === '0') return;
      var G = guideTall(), i;
      if (G) for (i = 0; i < G.length; i++) tallConsider(G[i], 0);
      var DM = VDM.devmodels, items = DM && DM.items, fresh = SHOT ? 1e9 : 1;
      if (items) for (var id in items) { var it = items[id];
        if (!it.r || !it.node || !it.node.parent || !it.node.parent.visible || !((it.h || 0) > TALL_H)) continue;
        var c = selBoxes[id];
        if (!c || c.r !== it.r) {   /* outline not worked out yet: judged by the model's own spot and size first */
          var at = it.at ? ctx.geo.toWorld(it.at[0], it.at[1]) : { x: it.m.wx, z: it.m.wz }, rr = Math.min(900, (it.r.bounds && it.r.bounds.r) || 60);
          if (tallNear(at.x, seatY(it) + it.h / 2, at.z, rr, it.h) < 0) continue;
          if (fresh <= 0) { tallMore = true; continue; }
          fresh--; c = modelGrid(id); if (!c) continue;
        }
        var parts = tallParts(c), dy = seatY(it) - c.seat;
        for (var k = 0; k < parts.length; k++) tallConsider(parts[k], dy);
      }
      TQ.sort(function (a, b) { return a.d - b.d; });
      var budget = TALL_CAP, M = 4, n = 0;
      for (i = 0; i < TQ.length; i++) {
        var e = TQ[i], q = e.q, w = e.w, np = q.pts.length / 2; if (budget < np * 2) break; budget -= np * 2;
        var y0 = q.y0 + e.dy, y1 = (w ? q.y0 + (q.top - q.y0) * w.h : q.top) + e.dy, sx0 = 1e9, sy0 = 1e9, sx1 = -1e9, sy1 = -1e9, front = 0;
        for (var p = 0; p < np; p++) { var px = q.pts[2 * p], pz = q.pts[2 * p + 1];
          if (w) { px = w.x + (px - w.ox) * w.s; pz = -(w.y + (-pz - w.oy) * w.s); }
          for (var hh = 0; hh < 2; hh++) {
            V4.set(px, hh ? y1 : y0, pz, 1).applyMatrix4(VP); if (V4.w <= 1e-3) continue;
            var x = (V4.x / V4.w * 0.5 + 0.5) * W, y = (-V4.y / V4.w * 0.5 + 0.5) * H; front++;
            if (x < sx0) sx0 = x; if (x > sx1) sx1 = x; if (y < sy0) sy0 = y; if (y > sy1) sy1 = y;
          } }
        if (!front) continue;
        if (front < np * 2) sy1 = H + M;
        if (sx1 < -M || sy1 < -M || sx0 > W + M || sy0 > H + M) continue;
        addIn(tallGrid, [Math.max(-M, sx0 - M), Math.max(-M, sy0 - M), Math.min(W + M, sx1 + M), Math.min(H + M, sy1 + M)]); n++;
      }
      tallOn = n > 0; stats.tall = n; stats.tallPts = TALL_CAP - budget;
    }
    /* the share of a name's boxes that lie over a tall thing (0 when none) */
    function tallCover(list) { if (!tallOn) return 0; var n = 0; for (var i = 0; i < list.length; i++) if (hitIn(tallGrid, list[i])) n++; return n / list.length; }

    /* ---------- fades ---------- */
    var fade = {};   // id -> {a: shown amount 0..1, seen: frame, want: where it is heading}
    var touched = [];   // the fades the last full layout stepped (the in-between frames go on stepping them, see follow())
    function fadeOf(id, want, dt) {
      var f = fade[id]; if (!f) f = fade[id] = { a: SHOT ? want : 0, seen: 0, want: want };
      if (f.seen !== frameN) touched.push(f);
      f.seen = frameN; f.want = want;
      stepFade(f, dt);
      return f.a;
    }
    function stepFade(f, dt) {
      if (SHOT) f.a = f.want; else { var step = dt / 0.28, want = f.want; f.a = want > f.a ? Math.min(want, f.a + step) : Math.max(want, f.a - step * 1.4); }
    }

    /* ---------- laying out ---------- */
    var draws = [], frameN = 0, dirty = true, sig = '', lastT = 0, stats = { places: 0, streets: 0, shields: 0, ms: 0, asks: 0, restAsks: 0, layouts: 0,
      nFull: 0, msFull: 0, nFollow: 0, msFollow: 0, msPaint: 0 };   // running sums: full layouts, in-between frames, painting (ms)
    function camSig() {
      var e = ctx.camera.matrixWorld.elements, s = '';
      for (var i = 0; i < 16; i++) s += (Math.round(e[i] * 1e4) / 1e4) + ',';
      return s + ctx.camera.fov + ',' + W + ',' + H;
    }

    function placeNames(dt) {
      for (var i = 0; i < places.length; i++) {
        var p = places[i], st = p.st, y = groundY(p);
        var z = zoomAt(p.x, y, p.z), za = win(z, st.z);
        if (st.dim) za *= 1 - 0.35 * sm(13.5, 14.6, z);   // area names step back as the street names arrive
        var id = p.id;
        if (za < 0.02) { if (fade[id]) fadeOf(id, 0, dt); continue; }
        var s = proj(p.x, y, p.z); if (!s.ok || s.x < -200 || s.x > W + 200 || s.y < -100 || s.y > H + 100) { if (fade[id]) fadeOf(id, 0, dt); continue; }
        var L = lines(st, p.text), lh = Math.round(st.size * 1.18), bw = 0; L.forEach(function (l) { if (l.w > bw) bw = l.w; });
        var bh = lh * L.length, pad = st.pad || (st.big ? 5 : 3), placed = null;
        /* the spot itself, else nudged a little up, down or sideways (a name gives way to a dot by moving, not by covering it) */
        var tries = offsets(st, bw, bh), f0 = fade[id];
        if (f0 && f0.off && f0.a > 0) tries = [f0.off].concat(tries);   // where it stood last time first, so it does not hop
        for (var t = 0; t < tries.length; t++) {
          var cx = s.x + tries[t][0], cy = s.y + tries[t][1];
          var b = [cx - bw / 2 - pad, cy - bh / 2 - pad, cx + bw / 2 + pad, cy + bh / 2 + pad];
          if (!inScreen([b], 4) || hit(b)) continue;
          placed = { cx: cx, cy: cy, b: b, off: tries[t] }; break;
        }
        var a = fadeOf(id, placed ? 1 : 0, dt);
        if (!placed) {   /* lost its place: fades out where it stood (taking no room) */
          var fo = fade[id].off; if (a > 0.01 && fo) draws.push({ k: 'pt', st: st, L: L, cx: s.x + fo[0], cy: s.y + fo[1], lh: lh, a: a * za * (st.a || 1),
            f: fade[id], wx: p.x, wy: y, wz: p.z, ox: fo[0], oy: fo[1], mul: st.a || 1 });
          continue;
        }
        fade[id].off = placed.off; add(placed.b); stats.places++;
        if (a * za > 0.01) draws.push({ k: 'pt', st: st, L: L, cx: placed.cx, cy: placed.cy, lh: lh, a: a * za * (st.a || 1),
          f: fade[id], wx: p.x, wy: y, wz: p.z, ox: placed.off[0], oy: placed.off[1], mul: st.a || 1 });
      }
    }

    /* the spots a place name may take: its own point first, then rings outward (12 directions, a little wider than tall),
       nearest first, out to st.far px; a phone has room for less, so its city names may go a little further */
    var offCache = {}, XS = PHONE ? 2 : 1.35;   // a phone moves names sideways rather than up or down, so towns keep their order north to south
    function offsets(st, bw, bh) {
      var far = st.far || 0, k = Math.round(bw) + 'x' + Math.round(bh) + 'x' + far; if (offCache[k]) return offCache[k];
      var o = [[0, 0], [0, -(bh / 2 + 9)], [0, bh / 2 + 9], [bw / 2 + 12, 0], [-(bw / 2 + 12), 0], [0, -(bh + 16)], [0, bh + 16]];
      for (var r = 14; r <= far; r += 7) for (var a = 0; a < 16; a++) { var t = a / 16 * Math.PI * 2 - Math.PI / 2; o.push([Math.round(Math.cos(t) * r * XS), Math.round(Math.sin(t) * r)]); }
      o.sort(function (p, q) { return (p[0] * p[0] / (XS * XS) + p[1] * p[1]) - (q[0] * q[0] / (XS * XS) + q[1] * q[1]); });
      return (offCache[k] = o);
    }

    /* a point and the screen direction along a road at world arc length s */
    function at(r, s) {
      var c = r.cum, lo = 0, hi = c.length - 1;
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
      var t = (s - c[lo]) / Math.max(1e-6, c[hi] - c[lo]);
      return { i: lo, x: r.x[lo] + (r.x[hi] - r.x[lo]) * t, z: r.z[lo] + (r.z[hi] - r.z[lo]) * t };
    }
    /* the road's line on screen around world arc length s: points, their arc lengths, and where s falls */
    function screenPath(r, s, y, need) {
      var A = at(r, s), a = proj(A.x, y, A.z); if (!a.ok) return null;
      var fw = [[a.x, a.y]], bw = [], acc = 0, px = a.x, py = a.y, i, q;
      for (i = A.i + 1; i < r.x.length && acc < need; i++) { q = proj(r.x[i], y, r.z[i]); if (!q.ok) return null; acc += Math.hypot(q.x - px, q.y - py); px = q.x; py = q.y; fw.push([q.x, q.y]); }
      if (acc < need) return null;
      acc = 0; px = a.x; py = a.y;
      for (i = A.i; i >= 0 && acc < need; i--) { q = proj(r.x[i], y, r.z[i]); if (!q.ok) return null; var d = Math.hypot(q.x - px, q.y - py); if (d < 1e-3) continue; acc += d; px = q.x; py = q.y; bw.push([q.x, q.y]); }
      if (acc < need) return null;
      var pts = bw.reverse().concat(fw), cum = [0];
      for (i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      var sa = 0; for (i = 1; i <= bw.length; i++) sa += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      return { pts: pts, cum: cum, sa: sa };
    }
    function along(sp, s) {
      var c = sp.cum, n = c.length, i = 1; if (s <= 0) i = 1; else { while (i < n - 1 && c[i] < s) i++; }
      var p0 = sp.pts[i - 1], p1 = sp.pts[i], t = (s - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]);
      return [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
    }

    var sameText = {};   // text -> [[x, y], ...] placed this frame (a name repeats only after a gap)
    function farFromSame(text, x, y, gap) { var l = sameText[text]; if (!l) return true; for (var i = 0; i < l.length; i++) if (Math.abs(l[i][0] - x) < gap && Math.abs(l[i][1] - y) < gap && Math.hypot(l[i][0] - x, l[i][1] - y) < gap) return false; return true; }
    function noteSame(text, x, y) { (sameText[text] = sameText[text] || []).push([x, y]); }

    var S0 = 120;   // anchors sit every 120 m along a road (from its start in the tile); which of them show depends on scale
    function streetCands(cMin, cMax, kind) {
      var out = [], cz = ctx.view.zoom;
      for (var k in roads) { var list = roads[k];
        for (var i = 0; i < list.length; i++) { var r = list[i];
          if (r.c < cMin || r.c > cMax) continue;
          if (kind === 'shield' ? !r.ref : !r.text) continue;
          var st = kind === 'shield' ? ST.shield : ST['s' + r.c];
          /* quick test: the road's nearest possible scale must reach the class's window */
          var dx = Math.max(0, Math.abs(r.cx - eye.x) - r.r), dz = Math.max(0, Math.abs(r.cz - eye.z) - r.r), dmin = Math.max(1, Math.hypot(dx, eye.y, dz));
          var zmax = Math.log(78271.517 * LAT_C / (dmin * K)) / Math.LN2; if (zmax < st.z[0]) continue;
          /* anchors every S0 metres; anchor j stands for a stretch of S0 * 2^(trailing zeros of j) metres and shows when that
             stretch is at least the class's gap in pixels at its own spot, so anchors never move and more appear as you
             come closer. The finest step any part of this road can need comes from its nearest point. */
          var y = groundY0(r), need = st.gap * 0.25 / S0;   // a quarter of the gap: short stretches still get a name; the same-name rule keeps repeats a full gap apart
          var step = Math.max(1, Math.pow(2, Math.ceil(Math.log(Math.max(1e-3, need * dmin * K)) / Math.LN2)));
          var nA = Math.floor(r.len / S0), any = false;
          for (var j = step; j < nA; j += step) {
            var lv = lvl(j), A = at(r, j * S0);
            if (Math.pow(2, lv) < need * mppAt(A.x, y, A.z)) continue;
            any = true; out.push({ r: r, s: j * S0, id: r.key + ':' + j, lvl: lv, st: st, kind: kind });
          }
          if (!any && r.len > 200) out.push({ r: r, s: r.len / 2, id: r.key + ':m', lvl: -1, st: st, kind: kind });
        } }
      out.sort(function (a, b) { return a.r.c - b.r.c || b.r.src - a.r.src || b.lvl - a.lvl || b.r.len - a.r.len || (a.id < b.id ? -1 : 1); });
      return out;
    }
    function lvl(j) { var n = 0; while (!(j & 1) && n < 16) { j >>= 1; n++; } return n; }
    function groundY0(r) { var k = 'c'; if (r.ys[k] === undefined || (r.ys[k] === 0 && frameN % 30 === 0)) r.ys[k] = ctx.ground.height(r.cx, r.cz) || 0; return r.ys[k]; }

    function placeShields(dt) {
      var cands = streetCands(0, 1, 'shield'), n = 0, max = PHONE ? 3 : 4;
      for (var i = 0; i < cands.length && n < max; i++) {
        var c = cands[i], r = c.r, A = at(r, c.s), y = groundY0(r);
        var za = win(zoomAt(A.x, y, A.z), c.st.z); if (za < 0.02) continue;
        var s = proj(A.x, y, A.z); if (!s.ok) continue;
        if (hidden(A.x, y, A.z)) { if (fade[c.id]) fadeOf(c.id, 0, dt); continue; }
        var sh = shieldShape(r.ref), b = [s.x - sh.w / 2 - 10, s.y - sh.h / 2 - 10, s.x + sh.w / 2 + 10, s.y + sh.h / 2 + 10];
        var ok = inScreen([b], 6) && !hit(b) && !(tallOn && hitIn(tallGrid, b)) && farFromSame('#' + r.ref, s.x, s.y, c.st.gap * 0.85);
        var a = fadeOf(c.id, ok ? 1 : 0, dt);
        if (!ok) { if (a > 0.01) draws.push({ k: 'sh', sh: sh, x: Math.round(s.x), y: Math.round(s.y), a: a * za, f: fade[c.id], wx: A.x, wy: y, wz: A.z, st: c.st, mul: 1 }); continue; }
        add(b); noteSame('#' + r.ref, s.x, s.y); n++; stats.shields++;
        draws.push({ k: 'sh', sh: sh, x: Math.round(s.x), y: Math.round(s.y), a: a * za, f: fade[c.id], wx: A.x, wy: y, wz: A.z, st: c.st, mul: 1 });
      }
    }

    function placeStreets(cMin, cMax, dt, maxN) {
      var cands = streetCands(cMin, cMax, 'name'), n = 0, spare = {}, spareL = [];
      /* a name that was judged: shown (taking its room), or fading out where it stands */
      function commit(c, A, y, za, M, need, lay, steep, ok) {
        var r = c.r, st = c.st, a = fadeOf(c.id, ok ? 1 : 0, dt);
        var d = { k: 'st', st: st, M: M, lay: lay, a: a * za * STREET_A, f: fade[c.id], wx: A.x, wy: y, wz: A.z, mul: STREET_A, r: r, s: c.s, need: need, px: lay && lay.cx, py: lay && lay.cy };
        if (!ok) { if (lay && a > 0.01) draws.push(d); return; }
        lay.boxes.forEach(add); noteSame(r.text, lay.cx, lay.cy); n += steep ? 2 : 1; stats.streets++; draws.push(d);
      }
      for (var i = 0; i < cands.length && n < maxN; i++) {
        var c = cands[i], r = c.r, st = c.st, A = at(r, c.s), y = groundY0(r);
        var za = win(zoomAt(A.x, y, A.z), st.z); if (za < 0.02) { if (fade[c.id]) fadeOf(c.id, 0, dt); continue; }
        var M = measure(st, r.text), need = M.w / 2 + 10;
        if (OCC.on) {   /* behind a building: the anchor and the two ends of the name, two of three hidden is out */
          var half = M.w / 2 * mppAt(A.x, y, A.z), B0 = at(r, Math.max(0, c.s - half)), B1 = at(r, Math.min(r.len, c.s + half));
          if ((hidden(A.x, y, A.z) ? 1 : 0) + (hidden(B0.x, y, B0.z) ? 1 : 0) + (hidden(B1.x, y, B1.z) ? 1 : 0) >= 2) { if (fade[c.id]) fadeOf(c.id, 0, dt); continue; }
        }
        var sp = screenPath(r, c.s, y, need), lay = sp && layAlong(sp, M, st);
        /* a name running steeply up the screen is hard to read: it needs half again the gap and counts as two */
        var steep = !!lay && Math.abs(Math.sin(lay.ang)) > 0.77;
        var free = !!lay && inScreen(lay.boxes, 6) && !anyHit(lay.boxes) && farFromSame(r.text, lay.cx, lay.cy, st.gap * (steep ? 1.5 : 1)) && (!steep || n + 2 <= maxN);
        var cov = free ? tallCover(lay.boxes) : 0;
        /* over a tall building: a main street keeps the spot aside (the least covered one may yet be used below) */
        if (free && cov > 0 && r.c >= 1 && r.c <= 2 && cov <= 0.5) {
          var o = { c: c, A: A, y: y, za: za, M: M, need: need, lay: lay, steep: steep, cov: cov }; spareL.push(o);
          var b0 = spare[r.text]; if (!b0 || cov < b0.cov) spare[r.text] = o;
          continue;
        }
        commit(c, A, y, za, M, need, lay, steep, free && cov === 0);
      }
      /* a main street with no name placed in this layout takes its least covered spot (if that is still free) */
      for (var j = 0; j < spareL.length; j++) { var s2 = spareL[j], t = s2.c.r.text;
        var use = spare[t] === s2 && !sameText[t] && n + (s2.steep ? 2 : 1) <= maxN && !anyHit(s2.lay.boxes);
        commit(s2.c, s2.A, s2.y, s2.za, s2.M, s2.need, s2.lay, s2.steep, use); }
    }
    /* glyphs along the screen path, centred on the anchor, turned to read left to right; null if the bend is too sharp */
    function layAlong(sp, M, st) {
      var p0 = along(sp, sp.sa - M.w / 2), p1 = along(sp, sp.sa + M.w / 2), rev = p1[0] < p0[0];
      var n = M.s.length, gl = [], s = rev ? sp.sa + M.w / 2 : sp.sa - M.w / 2, dir = rev ? -1 : 1, prev = null, maxTurn = 0, a0 = null, a1 = null;
      for (var i = 0; i < n; i++) {
        var adv = M.adv[i], sc = s + dir * adv / 2;
        var q0 = along(sp, sc - dir * adv / 2), q1 = along(sp, sc + dir * adv / 2), c = along(sp, sc);
        var ang = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]);
        if (prev !== null) { var d = ang - prev; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) > maxTurn) maxTurn = Math.abs(d); }
        prev = ang; if (a0 === null) a0 = ang; a1 = ang;
        gl.push({ ch: M.s[i], x: c[0], y: c[1], a: ang });
        s += dir * (adv + M.sp);
      }
      if (maxTurn > 0.45) return null;
      var total = a1 - a0; while (total > Math.PI) total -= 2 * Math.PI; while (total < -Math.PI) total += 2 * Math.PI;
      if (Math.abs(total) > 1.0) return null;
      var mid = along(sp, sp.sa), angAll = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + (rev ? Math.PI : 0);
      var straight = maxTurn < 0.035 && Math.abs(total) < 0.06;
      var hb = st.size * 0.62 + (st.room || 0), boxes = [];
      for (var k = 0; k < gl.length; k += 2) boxes.push([gl[k].x - hb, gl[k].y - hb, gl[k].x + hb, gl[k].y + hb]);
      var last = gl[gl.length - 1]; boxes.push([last.x - hb, last.y - hb, last.x + hb, last.y + hb]);
      return { gl: gl, straight: straight, cx: mid[0], cy: mid[1], ang: angAll, boxes: boxes };
    }

    /* ---------- shields ---------- */
    var shieldCache = {};
    function shieldShape(ref) {
      if (shieldCache[ref]) return shieldCache[ref];
      var m = /^(I-|US |NV |AZ |CA |CC |SR )?\s*(.*)$/.exec(ref), pre = (m[1] || '').trim(), num = m[2].replace(/\s+(BUS|EXPR|Truck)$/i, '');
      var kind = pre === 'I-' ? 'i' : pre === 'US' ? 'us' : 'st';
      g.font = SHIELD_FONT; var tw = g.measureText(num).width;
      var w = Math.max(kind === 'st' ? 20 : 17, Math.ceil(tw + (kind === 'st' ? 9 : 8))), h = kind === 'st' ? 14 : 17;
      if (LK.shieldK) { var sk = LK.shieldK; w = Math.max(Math.round((kind === 'st' ? 20 : 17) * sk), Math.ceil(tw + 9 * sk)); h = Math.round(h * sk); }   /* site controls */
      return (shieldCache[ref] = { kind: kind, num: num, w: w, h: h });
    }
    function shieldPath(x0, y0, w, h, kind) {
      var x1 = x0 + w, cx = x0 + w / 2, y1 = y0 + h;
      g.beginPath();
      if (kind === 'st') { var r = 4; g.moveTo(x0 + r, y0); g.arcTo(x1, y0, x1, y1, r); g.arcTo(x1, y1, x0, y1, r); g.arcTo(x0, y1, x0, y0, r); g.arcTo(x0, y0, x1, y0, r); g.closePath(); return; }
      g.moveTo(x0, y0 + 2.2);
      g.quadraticCurveTo(x0 + w * 0.25, y0 - 0.6, cx, y0 + 1.6); g.quadraticCurveTo(x1 - w * 0.25, y0 - 0.6, x1, y0 + 2.2);
      g.lineTo(x1, y0 + h * 0.46);
      g.bezierCurveTo(x1, y0 + h * 0.8, cx + w * 0.22, y0 + h * 0.9, cx, y1);
      g.bezierCurveTo(cx - w * 0.22, y0 + h * 0.9, x0, y0 + h * 0.8, x0, y0 + h * 0.46);
      g.closePath();
    }
    function drawShield(d) {
      var s = d.sh, x0 = d.x - s.w / 2, y0 = d.y - s.h / 2;
      g.globalAlpha = d.a * SHIELD_A;
      shieldPath(x0, y0, s.w, s.h, s.kind); g.lineJoin = 'round';
      g.strokeStyle = 'rgba(8,10,18,0.3)'; g.lineWidth = 2; g.stroke();
      if (s.kind === 'i') {
        g.fillStyle = '#2d4f80'; g.fill();
        g.save(); g.clip(); g.fillStyle = '#9c3b40'; g.fillRect(x0, y0 - 1, s.w, s.h * 0.29 + 1); g.restore();
        shieldPath(x0, y0, s.w, s.h, s.kind); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.9; g.stroke();
        g.fillStyle = '#f4f1ea';
      } else {
        g.fillStyle = '#e9e6de'; g.fill(); g.strokeStyle = 'rgba(20,22,28,0.6)'; g.lineWidth = 0.8; g.stroke();
        g.fillStyle = '#22242a';
      }
      g.font = SHIELD_FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(s.num, d.x, y0 + (s.kind === 'i' ? s.h * 0.62 : s.h / 2 + 0.5));
    }

    /* ---------- drawing ---------- */
    function drawPoint(d, pass) {
      var st = d.st; g.font = st.font; g.globalAlpha = d.a; g.textBaseline = 'middle'; g.textAlign = 'left';
      var y = d.cy - (d.L.length - 1) * d.lh / 2;
      for (var li = 0; li < d.L.length; li++) {
        var M = d.L[li], x = Math.round(d.cx - M.w / 2), yy = Math.round(y + li * d.lh);
        if (!M.sp) { pass < 2 ? g.strokeText(M.s, x, yy) : g.fillText(M.s, x, yy); continue; }
        for (var i = 0; i < M.s.length; i++) { var ch = M.s[i]; if (ch !== ' ') { if (pass < 2) g.strokeText(ch, x, yy); else g.fillText(ch, x, yy); } x += M.adv[i] + M.sp; }
      }
    }
    function drawStreet(d, pass) {
      var L = d.lay; g.font = d.st.font; g.globalAlpha = d.a; g.textBaseline = 'middle';
      if (L.straight) {
        g.save(); g.translate(L.cx, L.cy); g.rotate(L.ang); g.textAlign = 'center';
        if (pass < 2) g.strokeText(d.M.s, 0, 0); else g.fillText(d.M.s, 0, 0);
        g.restore(); return;
      }
      g.textAlign = 'center';
      for (var i = 0; i < L.gl.length; i++) { var q = L.gl[i]; if (q.ch === ' ') continue;
        g.save(); g.translate(q.x, q.y); g.rotate(q.a); if (pass < 2) g.strokeText(q.ch, 0, 0); else g.fillText(q.ch, 0, 0); g.restore(); }
    }
    var blank = false;   // the canvas is already empty
    function paint() {
      if (!draws.length && blank) return;   // nothing to show and nothing shown: no work (a resize clears the canvas itself)
      g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
      blank = !draws.length; if (blank) return;
      g.lineJoin = 'round'; g.miterLimit = 2;
      /* shields first (under the text), then the soft outer halo of every name, the inner halo, the letters */
      for (var i = 0; i < draws.length; i++) if (draws[i].k === 'sh' && draws[i].a > 0) drawShield(draws[i]);
      for (var pass = 0; pass < 3; pass++) {
        for (var j = 0; j < draws.length; j++) { var d = draws[j]; if (d.k === 'sh' || !(d.a > 0)) continue;
          var hk = d.st.halo || 1, soft = !!d.st.street;
          if (pass === 0) { g.strokeStyle = soft ? SOFT_OUT : HALO_OUT; g.lineWidth = (soft ? 4.5 : 6) * hk; }
          else if (pass === 1) { g.strokeStyle = soft ? SOFT_IN : d.st.hin ? 'rgba(10,12,20,' + d.st.hin + ')' : HALO_IN; g.lineWidth = (soft ? 2.2 : 2.9) * hk; }
          else g.fillStyle = soft ? STREET_COL : d.st.col || '#fff';
          if (d.k === 'pt') drawPoint(d, pass); else drawStreet(d, pass); }
      }
      g.globalAlpha = 1;
    }

    function layout(dt, readOcc) {
      var t0 = performance.now();
      frameN++; if (frameN % 20 === 0) pruneRoads(); setCam(); clearGrid(); draws.length = 0; touched.length = 0; sameText = {}; stats.places = stats.streets = stats.shields = 0;
      obstacles().forEach(add);
      /* the pile chooser has just closed: the place names it pushed aside try their own spot first again (they would
         otherwise keep the spot they were pushed to, and a name that lost its place to them would not come back) */
      if (pickWas && !pickNow) for (var pk in fade) if (pk.charAt(0) === 'p' && fade[pk].off) fade[pk].off = null;
      pickWas = pickNow;
      var cz = ctx.view.zoom;
      /* the depth read stalls the graphics card a little: while the camera moves it is read every third layout (the names
         are then judged on a picture a few frames old, which is consistent with itself); at rest, every layout */
      occWant = cz > 14.3 && Q0.get('occ') !== '0';
      if (!occWant) OCC.on = false;
      else if (readOcc) occRead(true);   // otherwise the last read (from the last resting view) is kept: it is judged with the camera it was drawn from
      occSave();
      if (LK.places !== false) placeNames(dt);   /* site controls */
      addModelRegion();   // after the area names: they stay as they were; street names and shields give way to the open model
      tallGrid = {}; tallOn = false; tallMore = false; stats.tall = stats.tallPts = 0;
      if (Object.keys(roads).length && cz > 11.9) {
        addTallRegion();   // and to every tall building in view
        if (LK.shields !== false) placeShields(dt);   /* site controls */
        if (LK.streets !== false) {   /* site controls */
        placeStreets(1, 2, dt, PHONE ? 6 : 12);
        placeStreets(3, 4, dt, PHONE ? 4 : 8);
        placeStreets(0, 0, dt, PHONE ? 2 : 3);
        placeStreets(5, 5, dt, PHONE ? 4 : 8);
        }
      }
      /* forget fades not seen for a while */
      if (frameN % 120 === 0) for (var k in fade) if (frameN - fade[k].seen > 240) delete fade[k];
      var t1 = performance.now();
      paint();
      if (Q0.get('namesdebug') === '1') console.error('NAMES ' + frameN + ' ' + W + 'x' + H + ' ' + draws.filter(function (d) { return d.k === 'pt'; }).map(function (d) { return d.L.map(function (l) { return l.s; }).join(' ') + '@' + Math.round(d.cx) + ',' + Math.round(d.cy); }).join(' | '));
      var t2 = performance.now();
      stats.ms = Math.round((t2 - t0) * 10) / 10;
      stats.nFull++; stats.msFull += t2 - t0; stats.msPaint += t2 - t1;
    }

    /* ---------- the frames in between, while the camera moves (2026-12-21, for slow computers) ----------
       A full layout (choosing names, collisions, reading the page's marks and menu) runs on every 3rd moving frame or so.
       On the frames in between, every name already laid out moves with the camera: its own spot is projected again, a
       street name is laid again along its street as it now lies on screen, the fades go on stepping and the zoom
       windows are judged again at the new scale, then it is painted. Nothing new is chosen and nothing is dropped
       until the next full layout, a frame or two later. At rest every frame is a full layout, as before, so a still
       view is drawn exactly as it was. */
    function follow(dt) {
      var t0 = performance.now();
      setCam(); occSave();
      for (var i = 0; i < touched.length; i++) stepFade(touched[i], dt);
      for (var j = 0; j < draws.length; j++) {
        var d = draws[j], s = proj(d.wx, d.wy, d.wz);
        if (!s.ok) { d.a = 0; continue; }
        var z = zoomAt(d.wx, d.wy, d.wz), za = win(z, d.st.z);
        if (d.k === 'pt') { if (d.st.dim) za *= 1 - 0.35 * sm(13.5, 14.6, z); d.cx = s.x + d.ox; d.cy = s.y + d.oy; }
        else if (d.k === 'sh') { d.x = Math.round(s.x); d.y = Math.round(s.y); }
        else {
          var sx = s.x, sy = s.y, sp = screenPath(d.r, d.s, d.wy, d.need), lay = sp && layAlong(sp, d.M, d.st);
          if (lay) d.lay = lay;
          else {   /* too bent to lay right now: keep its last shape, carried along with its spot (the next layout judges it) */
            var L = d.lay, dx = sx - L.cx, dy = sy - L.cy;
            for (var q = 0; q < L.gl.length; q++) { L.gl[q].x += dx; L.gl[q].y += dy; }
            L.cx = sx; L.cy = sy;
          }
        }
        d.a = d.f.a * za * d.mul;
      }
      var t1 = performance.now();
      paint();
      var t2 = performance.now();
      stats.nFollow++; stats.msFollow += t2 - t0; stats.msPaint += t2 - t1;
    }

    /* site controls: names, shields and street names on or off and their size (1 = as designed). look({}) puts all back. */
    var LK = {}, ST0 = null, SF0 = SHIELD_FONT;
    function look(o) {
      if (!ST0) { ST0 = {}; for (var n in ST) ST0[n] = { font: ST[n].font, size: ST[n].size }; }
      LK = o || {};
      for (var k in ST) { if (!ST0[k].font) continue; var f = (ST[k].street ? LK.streetK : LK.placeK) || 1, sz = Math.round(ST0[k].size * f * 2) / 2;
        ST[k].size = sz; ST[k].font = ST0[k].font.replace(/[\d.]+px/, sz + 'px'); }
      SHIELD_FONT = SF0.replace(/[\d.]+px/, (9 * (LK.shieldK || 1)).toFixed(1) + 'px');
      measureCache = {}; offCache = {}; shieldCache = {}; for (var d in fade) fade[d].off = null;
      dirty = true; ask(false);
    }

    var lastObstSig = '', movingNow = false, occN = -9;
    /* show(false) fades every name out (for an opening move, say), show(true) brings them back */
    VDM.labels = { look: look /* site controls */, stats: stats, canvas: cv, redraw: function () { dirty = true; ask(false); },
      show: function (on, ms) { cv.style.transition = 'opacity ' + (ms == null ? 400 : ms) + 'ms ease'; cv.style.opacity = on === false ? '0' : '1'; } };
    var self = this;
    /* a resize clears the canvas: lay out again at once (the picture tool grows its window just before the picture, and
       no frame may come after that) */
    window.addEventListener('resize', function () { dirty = true; if (pending <= 0 && self._frame) { try { self._frame(ctx, 0); } catch (e) { console.error(e); } } });
    /* When to lay out again, and when to ask for frames. The rule, in picture mode and live: once the view, the marks and
       the data stop changing, no layout runs and no frame is asked for. A frame is asked for only (a) while a fade is
       running (live only; a fade ends in about 0.3 s) and (b) once, right after the camera comes to rest in a close view,
       so the names can be judged against the depth of a frame drawn from where the camera now is. stats.asks counts the
       frames this layer asked for; stats.restAsks those asked for while the view was at rest. */
    var restSig = '', occDoneSig = '', occWant = false, fading = false;
    /* in-between frames (see follow()); never in picture mode; &nfollow=0 turns them off for comparisons */
    var FOLLOW = !SHOT && Q0.get('nfollow') !== '0', followN = 0, lastFull = 0, settle = false;
    function ask(atRest) { stats.asks++; if (atRest) stats.restAsks++; ctx.requestFrame(); }
    this._frame = function (c, dtIn) {
      if (pending > 0) return;
      var resized = size();
      var now = performance.now(), dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0.016; lastT = now;
      var s = camSig();
      var moving = s !== sig; movingNow = moving;
      /* a full layout at rest, on a resize, and while moving on every 3rd frame (at most 5 frames or ~1/16 s apart) */
      var full = !FOLLOW || !moving || resized || followN >= 5 || (followN >= 2 && now - lastFull >= 60);
      var os = full ? marksSig() : lastObstSig;   // reading the marks and the menu forces the page's layout: only when it is used
      var needOcc = occWant && !moving && occDoneSig !== s + '|' + roadVer;   // the camera has rested one frame: read its depth once
      if (!moving && !dirty && !resized && !fading && !needOcc && !settle && os === lastObstSig) return;
      sig = s;
      if (!full) {
        follow(dt); followN++; settle = true;
        fading = false; for (var t = 0; t < touched.length; t++) { var ft = touched[t]; if (ft.a !== ft.want) { fading = true; break; } }
        ask(false);   // one more frame comes in any case: the camera may stop now, and the view at rest gets a full layout
        return;
      }
      lastObstSig = os; dirty = false; settle = false; followN = 0; lastFull = now;
      layout(dt, needOcc);
      if (needOcc) occDoneSig = s + '|' + roadVer;
      fading = false; if (!SHOT) for (var k in fade) { var f = fade[k]; if (f.seen === frameN && f.a > 0 && f.a < 1) { fading = true; break; } }
      if (fading) ask(!moving);
      /* the camera moved this frame in a close view: one more frame once it rests, for the depth read */
      if (moving && occWant) ask(false);
      /* a tall model came near whose outline is not worked out yet (one per layout): lay out again next frame */
      if (tallMore) { dirty = true; ask(!moving); }
      stats.layouts++;
    };
    function marksSig() {
      var root = document.getElementById('vdm-ui'); if (!root) return '';
      var m = root.querySelector('.vdm-marks'), n = 0, lab = 0, h = 0;
      if (m) for (var el = m.firstElementChild; el; el = el.nextElementSibling) { if (el.hidden) continue; n++; if (el.classList.contains('is-lab')) lab++;
        var t = el.style.transform || ''; for (var q = 0; q < t.length; q++) h = (h * 31 + t.charCodeAt(q)) | 0; }
      var side = root.querySelector('.vdm-side'), card = root.querySelector('.vdm-card.is-on'), pick = root.querySelector('.vdm-pick:not([hidden])');
      return (root.querySelector('.sc-panel') ? 'sc' : '') /* site controls */ + n + ':' + lab + ':' + h + ':' + (side ? side.getAttribute('data-view') + side.getAttribute('data-sheet') + side.offsetWidth + 'x' + side.offsetHeight : '') + ':' + (card ? card.style.transform : '') + ':' + root.style.opacity + root.style.visibility +
        ':' + (pick ? pick.style.transform + pick.offsetWidth + 'x' + pick.offsetHeight : '-');
    }
  }, frame: function (ctx, dt) { if (this._frame) this._frame(ctx, dt); } });
})();
