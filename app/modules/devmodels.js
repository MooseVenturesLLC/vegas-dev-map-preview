/* The developments: places each project's 3D model (app/models/p-<id>.js, built with app/models/kit/devkit.js) on the map.
 * Load this file BEFORE the page calls VDM.boot (it hooks the Guide's data), after the kit and after core-guide.js.
 * - Outside the Guide's own area: clears the general city off each site with a mask.
 * - Inside it: takes the Guide's plain blocks (and its two plain site models) off the site before the Guide builds its scene.
 * - Inside it, a project (manifest "drop": [[lng, lat], ...]) or a landmark (modules/landmarks.js, "box": 1 and "drop") may instead name
 *   the plain blocks it replaces, one by one: each is hidden only in the frames in which that model is drawn (VDM.box below).
 * - Builds models near the camera a few at a time, stands them on the ground, hides them when far, and tells the
 *   interface how tall each one is.
 * - Phones (VX.SAVE, app/PERFORMANCE.md "Phones"): only the models near the view are built, and one that the view has left is taken
 *   down again; a computer builds every one while it is idle and keeps them all, as before. */
(function () {
  'use strict';
  var HERE = (document.currentScript && document.currentScript.src || '').replace(/modules\/devmodels\.js.*$/, '');
  var LON0 = -115.1725, LAT0 = 36.115, KX = 89900, KY = 111000;
  var REPLACES = { '1483': 'hard-rock-site', '1979': 'ballpark-site' };   // the Guide's plain site models that a development model stands in for
  var MAN = [];
  try { var x = new XMLHttpRequest(); x.open('GET', HERE + 'models/manifest.json?v=1224125307', false); x.send(); MAN = JSON.parse(x.responseText); }
  catch (e) { console.error('devmodels: no manifest: ' + e.message); }
  var BY = {}; MAN.forEach(function (m) { BY[m.id] = m; var o = m.offset || [0, 0]; m.clng = m.lng + o[0] / 89900; m.clat = m.lat + o[1] / 111000;   /* where the model really stands: the clearing follows it */
    m.gx = (m.clng - LON0) * KX; m.gy = (m.clat - LAT0) * KY; });

  if (window.VX) VX.onData = function (data) {
    var bb = data.meta && data.meta.bbox || [-2203, -4107, 2203, 4107], B = (window.StripResorts && StripResorts.builders) || {};
    var inBox = MAN.filter(function (m) { return m.gx > bb[0] && m.gx < bb[2] && m.gy > bb[1] && m.gy < bb[3]; });
    var gone = {}; inBox.forEach(function (m) { var pl = REPLACES[m.id]; if (pl) { gone[pl] = 1; delete B[pl]; } });
    var before = data.buildings.length;
    data.buildings = data.buildings.filter(function (b) {
      if (b.place && gone[b.place]) return false;
      if (b.hero || (b.place && B[b.place])) return true;                       // a hand-built place stays, always
      var p = b.p; if (!p || !p.length) return true; var cx = 0, cy = 0; for (var i = 0; i < p.length; i++) { cx += p[i][0]; cy += p[i][1]; } cx /= p.length; cy /= p.length;
      for (var j = 0; j < inBox.length; j++) { var m = inBox[j]; if (m.clear > 0 && Math.hypot(cx - m.gx, cy - m.gy) < m.clear) return false; }
      return true; });
    VDM.devSitesCleared = before - data.buildings.length;
    /* For VDM.box below: the plain blocks whose middle lies within 3 m of a drop point
       (x east, y north, metres). Nothing is taken out of the data here: the block must come back when its model does not stand, and a
       building's look is drawn from its number in the list, so one taken out would change every building after it. Never a hero, a named
       place or a resort. Worked out only when asked, so with no such entry this costs nothing. The numbers are the ones
       base/js/strip.js writes into the merged shapes (its buildings(): base, top, seed). */
    var list = data.buildings;
    VDM.boxBlocks = function (x, y) {
      var out = [];
      list.forEach(function (b, i) {
        var p = b && b.p; if (!p || p.length < 3) return;
        var cx = 0, cy = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        p.forEach(function (q) { cx += q[0]; cy += q[1]; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
        if (Math.hypot(cx / p.length - x, cy / p.length - y) > 3) return;
        if (b.hero || b.place) { console.warn('devmodels: a drop point lies on ' + (b.place || b.hero) + ', a place of the Strip: it stays'); return; }
        var base = Math.max(0, +b.b || 0), top = +b.h || 0; if (!(top > 0)) top = base + (b.kind === 'parking' ? 12 : 9); if (top < base + 1) top = base + 3;
        out.push({ i: i, x0: x0, y0: y0, x1: x1, y1: y1, base: base, top: top, seed: (VX.hash(i) % 997) / 997 }); });
      return out; };
  };

  /* Plain blocks of the Strip's box that a model replaces (projects here, landmarks in modules/landmarks.js).
     take(ctx, name, drop, drawn): name the blocks at the drop points; drawn() says whether the model that replaces them is drawn now.
     cut(ctx, save): each block becomes a small mesh of its own (same material, same numbers, same far cut as the merged mesh it comes
       from). Called in init: later (modules/labels.js) a phone lets the page's copy of the merged shapes go. The block's own small lights
       become a mesh of points beside it (wallsOf, lightOf, lights below), so they come and go with it.
     swap(ctx): every frame, after the building: a block is hidden exactly while a model that replaces it is drawn. So it stands while the
       file loads, when it fails, when a phone does not load the model or takes it down, and from too far to draw the model.
     With no drop point anywhere nothing here runs. */
  /* A block's own small lights. base/js/strip.js hangs them on the walls it has just drawn (its wallPacks and ctxLights) and then puts all
     the city's lamps into one cloud of points, 'lampheads', in the order of its list VX.strip.lamps. The list does not name the building,
     but each light was put down by a fixed rule from one wall: so far out from it, so high over the block's foot, at such a step along it.
     A light is the block's own only when it answers to that rule on one of the block's own walls, to the centimetre across and up; a
     neighbour's light on a shared wall lies on the other side of it, a street or car park lamp answers to none. The shop's sign on a post
     at the kerb goes only for a landmark (take's more.kerb): strip.js writes on it the wall it was made for (wx, wy) and the block's number
     (ws), and its thin post is left out while the lamp is marked off. For a project's block it stays. The pools of light on the ground are painted into the ground's map and stay too.
     If strip.js ever changes these rules, a light that no longer answers simply stays. */
  function wallsOf(m, tri) {   // the walls as drawn, one for each pair of triangles: the first of the pair has two corners at the foot
    var A = m.geometry.attributes, P = A.position.array, N = A.normal.array, I = A.aInfo.array, M = A.aMisc.array, out = [];
    tri.forEach(function (v) { if (M[v * 3 + 2] !== 0 || Math.abs(N[v * 3 + 1]) > 0.01) return;
      var foot = [v, v + 1, v + 2].filter(function (c) { return P[c * 3 + 1] === I[v * 4 + 2]; }); if (foot.length !== 2) return;
      foot.sort(function (a, b) { return M[a * 3] - M[b * 3]; }); var a = foot[0], c = foot[1], x = P[a * 3], y = -P[a * 3 + 2], dx = P[c * 3] - x, dy = -P[c * 3 + 2] - y, l = Math.hypot(dx, dy); if (l < 0.05) return;
      out.push({ x: x, y: y, tx: dx / l, ty: dy / l, nx: N[v * 3], ny: -N[v * 3 + 2], l: l, u: M[a * 3], kind: I[v * 4 + 1] }); });   // u: metres round the block to the wall's start
    return out; }
  function lightOf(p, b, walls, kerb) {
    var H = b.top - b.base, up = p.z - b.base; function at(a, c, e) { return Math.abs(a - c) < (e || 0.01); }
    for (var i = 0; i < walls.length; i++) { var w = walls[i]; if (kerb && at(p.wx, w.x + w.tx * w.l / 2, 0.05) && at(p.wy, w.y + w.ty * w.l / 2, 0.05)) return 'kerb sign';
      var rx = p.x - w.x, ry = p.y - w.y, s = rx * w.tx + ry * w.ty, d = rx * w.nx + ry * w.ny, q, r;
      if (d < 0 || d > 18 || s < -7 || s > w.l + 7) continue;
      if (p.k === 7 && at(d, 0.35) && s > 1.9 && s < w.l - 1.9 && at(up, Math.min(H - 0.8, w.kind === 5 ? 6 : 4.2))) {   // a lamp on the wall, one every 24 or 30 m round the block
        q = w.kind === 5 ? 24 : 30; r = (b.seed * q + w.u + s) % q; if (Math.min(r, q - r) < 0.3) return 'wall lamp'; }
      if (p.k === 8 && at(d, 0.9) && at(up, Math.min(3.4, H - 0.5))) {   // a row along a shop front
        q = (w.l - 3) / Math.max(1, Math.min(7, Math.floor(w.l / 6))); r = (s - 1.5) / q - 0.5; if (at(r, Math.round(r), 0.02)) return 'front lamp'; }
      if (p.k === 8 && at(d, 0.5) && at(up, 2.4) && at(s, w.l / 2, 0.02)) return 'door lamp';
      if (p.k === 9 && p.nopole && at(d, 0.4) && at(up, H - 1.4) && at(s, w.l / 2, 0.02)) return 'wall sign';
      if (p.k === 10 && at(p.z, 5) && (at(d, 11) || at(d, 17)) && at((s - w.l / 2) / 6, Math.max(-1, Math.min(1, Math.round((s - w.l / 2) / 6))), 0.005)) return 'fuel canopy lamp'; }
    return null; }

  /* A street palm or tree of the Strip that hides a landmark's real sign: only one its entry names outright ("palms": [[lng, lat], ...],
     the nearest plant within 3 m of each point), gone while the landmark is drawn. A phone plants fewer, at other places: a point may find none there. js/landscape.js draws a plant four ways: its
     shadow, its far picture and its cast shadow from one fixed list, and its near shape from a short list it fills again only when the
     camera has moved. A plant of height and width 0 is drawn by none of them. */
  function plantsOf(ctx, name, palms) {
    var S = window.VX.strip.scene, land = S.getObjectByName('landscape'), V = land ? land.children.filter(function (m) { return m.isMesh && /^veg-/.test(m.name) && m.geometry.attributes.iA; }) : [];
    var still = V.filter(function (m) { return /^veg-(shadows|sprites|casters)$/.test(m.name); }), near = V.filter(function (m) { return /^veg-(fan|date|tree|pine)$/.test(m.name); }), found = [];
    if (!still.length) throw new Error('the Strip\'s plants were not found');
    var A = still[0].geometry.attributes.iA.array, n = A.length / 4;
    palms.slice(0, 40).forEach(function (q) { if (!q || !isFinite(+q[0]) || !isFinite(+q[1])) return; var w = ctx.geo.toWorld(+q[0], +q[1]), best = -1, bd = 3;
      for (var i = 0; i < n; i++) { var d = Math.hypot(A[i * 4] - w.x, A[i * 4 + 1] + w.z); if (d < bd) { bd = d; best = i; } }
      if (best < 0) { if (!window.VX.LITE) console.warn('box: ' + name + ': no palm or tree of the Strip at ' + JSON.stringify(q)); return; }
      found.push({ i: best, x: A[best * 4], y: A[best * 4 + 1], h: A[best * 4 + 2], r: A[best * 4 + 3], off: false }); });
    function dress(at) { var a = at.array, c = a.length / 4; for (var j = 0; j < c; j++) for (var f = 0; f < found.length; f++) { var p = found[f]; if (a[j * 4] !== p.x || a[j * 4 + 1] !== p.y) continue; a[j * 4 + 2] = p.off ? 0 : p.h; a[j * 4 + 3] = p.off ? 0 : p.r; } }
    if (found.length) near.forEach(function (m) { var at = m.geometry.attributes.iA, up = Object.getOwnPropertyDescriptor(at, 'needsUpdate');   // each time the short list is filled, before it is sent
      Object.defineProperty(at, 'needsUpdate', { configurable: true, set: function (v) { if (v !== true) return; dress(this); if (up && up.set) up.set.call(this, v); else this.version++; } }); });
    return { n: found.length, set: function (off) { found.forEach(function (p) { p.off = off; A[p.i * 4 + 2] = off ? 0 : p.h; A[p.i * 4 + 3] = off ? 0 : p.r; }); still.concat(near).forEach(function (m) { m.geometry.attributes.iA.needsUpdate = true; }); } }; }

  VDM.box = { by: {}, all: [], plants: [],
    /* more (landmarks only): kerb: the made-up signs at the kerb go with the blocks too; palms: see plantsOf */
    take: function (ctx, name, drop, drawn, more) {
      var B = this; if (!VDM.boxBlocks) throw new Error('the Strip\'s data was not seen');
      (Array.isArray(drop) ? drop : []).forEach(function (q) {
        var w = q && isFinite(+q[0]) && isFinite(+q[1]) ? ctx.geo.toWorld(+q[0], +q[1]) : null, L = w ? VDM.boxBlocks(w.x, -w.z) : [];
        if (!L.length) console.warn('box: ' + name + ': no plain block to replace at ' + JSON.stringify(q));
        L.forEach(function (b) { var k = B.by[b.i]; if (!k) { k = B.by[b.i] = { b: b, name: name, owners: [], meshes: [], cut: false, show: true }; B.all.push(k); } k.owners.push(drawn); if (more && more.kerb) k.kerb = true; }); });
      if (more && more.palms && more.palms.length) { try { var P = plantsOf(ctx, name, more.palms); if (P.n) B.plants.push({ name: name, drawn: drawn, off: false, set: P.set }); } catch (e) { console.warn('box: ' + name + ': the palms it names stay: ' + (e && e.message || e)); } } },
    cut: function (ctx, save) {
      var B = this, T = ctx.THREE, S = window.VX.strip.scene, todo = B.all.filter(function (k) { return !k.cut; }), cuts = []; if (!todo.length) return;
      var src = S.children.filter(function (m) { var A = m.isMesh && m.name === 'context' && m.geometry.attributes; return A && A.position && A.aInfo && A.aMisc; });
      // first find everything, then change anything: a fault half way must leave the Strip whole
      try { src.forEach(function (m) { var A = m.geometry.attributes, P = A.position.array, I = A.aInfo.array, M = A.aMisc.array, n = A.position.count;
        if (P.length !== n * 3 || I.length !== n * 4 || M.length !== n * 3) throw new Error('the merged shapes are no longer on the page');
        todo.forEach(function (k) { var b = k.b, base = Math.fround(b.base), top = Math.fround(b.top), seed = Math.fround(b.seed), e = 0.05, tri = [];
          for (var v = 0; v < n; v += 3) { if (M[v * 3 + 1] !== seed || I[v * 4 + 2] !== base || I[v * 4 + 3] !== top) continue;
            var ok = true; for (var c = v; c < v + 3; c++) { var x = P[c * 3], y = -P[c * 3 + 2]; if (x < b.x0 - e || x > b.x1 + e || y < b.y0 - e || y > b.y1 + e) ok = false; }
            if (ok) tri.push(v); }
          if (tri.length) cuts.push({ m: m, k: k, tri: tri }); }); }); }
      catch (e) { B.all = B.all.filter(function (k) { return k.cut; }); todo.forEach(function (k) { delete B.by[k.b.i]; }); throw e; }
      var walls = {}; try { cuts.forEach(function (q) { var i = q.k.b.i; walls[i] = (walls[i] || []).concat(wallsOf(q.m, q.tri)); }); } catch (e) { walls = null; console.warn('box: walls: ' + (e && e.message || e)); }   // before the merged mesh is changed
      cuts.forEach(function (q) { var g0 = q.m.geometry, g = new T.BufferGeometry(), lod = g0.userData.lod;
        Object.keys(g0.attributes).forEach(function (n) { var a = g0.attributes[n], s = a.itemSize, o = new Float32Array(q.tri.length * 3 * s); q.tri.forEach(function (v, j) { o.set(a.array.subarray(v * s, (v + 3) * s), j * 3 * s); }); g.setAttribute(n, new T.BufferAttribute(o, s)); });
        g.boundingSphere = g0.boundingSphere.clone(); g.userData.lod = 3 * q.tri.filter(function (v) { return v < lod; }).length;   // the merged mesh's own sphere: its low walls come and go at the same distance as the neighbours'
        var b = new T.Mesh(g, q.m.material); b.name = 'context-box-block'; b.onBeforeRender = q.m.onBeforeRender; b.renderOrder = q.m.renderOrder; b.layers.mask = q.m.layers.mask; Object.assign(b.userData, q.m.userData);
        S.add(b); q.k.meshes.push(b); if (save) window.VX.freeObj(b); });
      cuts.forEach(function (q) { var P = q.m.geometry.attributes.position.array; q.tri.forEach(function (v) { for (var j = 0; j < 3; j++) P[v * 3 + 3 + j] = P[v * 3 + 6 + j] = P[v * 3 + j]; }); });   // the merged mesh keeps its layout: those triangles become points
      /* sent to the graphics card again as a new shape on the same lists (nothing copied): on a phone a list is let go once it is up,
         and an old one marked as up would be let go before the change got there */
      src.forEach(function (m) { if (!cuts.some(function (q) { return q.m === m; })) return; var g0 = m.geometry, g = new T.BufferGeometry();
        Object.keys(g0.attributes).forEach(function (n) { var a = g0.attributes[n]; g.setAttribute(n, new T.BufferAttribute(a.array, a.itemSize, a.normalized)); });
        g.boundingSphere = g0.boundingSphere; g.userData = g0.userData; g.drawRange = g0.drawRange; m.geometry = g; g0.dispose(); });
      todo.forEach(function (k) { k.cut = true; if (!k.meshes.length) console.warn('box: ' + k.name + ': a plain block it replaces is not drawn by the Strip'); });
      if (walls) { try { this.lights(ctx, todo, walls); } catch (e) { console.warn('box: the small lights of the plain blocks stay: ' + (e && e.message || e)); } } },
    /* each block's own lights out of the Strip's cloud of lamps into points of their own, which join the block's meshes: swap shows and
       hides them in the same frame. The others keep their order and their numbers. */
    lights: function (ctx, blocks, walls) {
      var T = ctx.THREE, S = window.VX.strip.scene, L = this.lamps || window.VX.strip.lamps, src = S.children.filter(function (m) { return m.isPoints && m.name === 'lampheads'; })[0], own = {}, some = false;
      if (!src || !L) throw new Error('the Strip\'s lamps were not found');
      var g0 = src.geometry, A = g0.attributes, P = A.position.array, n = A.position.count, names = Object.keys(A);
      if (n !== L.length || names.some(function (k) { return A[k].array.length !== n * A[k].itemSize; })) throw new Error('the list of lamps and the lamps drawn do not agree');
      var gone = new Uint8Array(n);
      blocks.forEach(function (k) { var b = k.b, W = walls[b.i], ix = []; k.lights = []; if (!W || !W.length) return;
        for (var i = 0; i < n; i++) { var p = L[i], kerb = !!k.kerb && p.ws === b.seed; if (gone[i] || p.k < 7 || !kerb && (p.x < b.x0 - 18 || p.x > b.x1 + 18 || p.y < b.y0 - 18 || p.y > b.y1 + 18)) continue;
          var what = lightOf(p, b, W, kerb); if (!what) continue;
          if (P[i * 3] !== Math.fround(p.x) || P[i * 3 + 1] !== Math.fround(p.z) || P[i * 3 + 2] !== Math.fround(-p.y)) throw new Error('the list of lamps and the lamps drawn do not agree');
          gone[i] = 1; ix.push(i); if (what === 'kerb sign') (k.posts = k.posts || []).push(p); k.lights.push([what, +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]); }
        if (ix.length) { own[b.i] = ix; some = true; } });
      if (!some) return;
      if (!g0.boundingSphere) g0.computeBoundingSphere();
      function part(ix) { var g = new T.BufferGeometry(); names.forEach(function (k) { var a = A[k], s = a.itemSize, o = new Float32Array(ix.length * s); ix.forEach(function (i, j) { for (var c = 0; c < s; c++) o[j * s + c] = a.array[i * s + c]; }); g.setAttribute(k, new T.BufferAttribute(o, s)); });
        g.boundingSphere = g0.boundingSphere.clone(); return g; }
      var left = []; for (var i = 0; i < n; i++) if (!gone[i]) left.push(i);
      var rest = part(left), pts = blocks.filter(function (k) { return own[k.b.i]; }).map(function (k) { var m = new T.Points(part(own[k.b.i]), src.material);
        m.name = 'box-block-lamps'; m.renderOrder = src.renderOrder; m.layers.mask = src.layers.mask; m.visible = k.show; return [k, m]; });
      src.geometry = rest; g0.dispose(); this.lamps = left.map(function (i) { return L[i]; });   // a second call (landmarks after projects) finds list and cloud in step
      pts.forEach(function (q) { S.add(q[1]); q[0].meshes.push(q[1]); }); },
    swap: function (ctx) {
      for (var i = 0; i < this.all.length; i++) { var k = this.all[i], show = !k.owners.some(function (f) { return f(); });
        if (k.show === show) continue; k.show = show; k.meshes.forEach(function (m) { m.visible = show; });
        if (k.posts) { k.posts.forEach(function (p) { p.off = !show; }); if (window.VX.strip.polesAgain) window.VX.strip.polesAgain(); }
        if (ctx.sunDirty) ctx.sunDirty(); ctx.requestFrame(); }
      for (var j = 0; j < this.plants.length; j++) { var e = this.plants[j], off = !!e.drawn(); if (e.off === off) continue; e.off = off; e.set(off); if (ctx.sunDirty) ctx.sunDirty(); ctx.requestFrame(); } } };

  /* phones: the model stands: the names layer reads its outline from its shape, then the page's own copy of the shape can go */
  function slim(it, r) { if (VDM.modelOutline) { try { VDM.modelOutline(it.m.id); } catch (e) { console.warn('devmodels: outline of ' + it.m.id + ': ' + e.message); } } window.VX.freeObj(r.group); }

  var mod = { id: 'devmodels', items: {}, built: 0,
    init: function (ctx) {
      var self = this, T = ctx.THREE, K = window.DevKit, VM = window.VDMModels; if (!K || !VM) { console.error('devmodels: the kit is not loaded'); return; }
      /* design first (owner, 2026-12-21): every model shows its finished design, Planned and Under Construction alike; the kit keeps
         the real status for the outline and one crane. &forms=site in the address gives back the old work-site forms. */
      K.config({ lite: !!ctx.quality.phone, ground: (window.VX && VX.ground) || null, sky: (window.VX && VX.sky) || null, forms: ctx.query.get('forms') === 'site' ? 'site' : 'design' });
      var gb = ctx.guideBox;
      MAN.forEach(function (m) { var w = ctx.geo.toWorld(m.lng, m.lat); m.wx = w.x; m.wz = w.z;
        m.inGuide = !!(gb && w.x > gb.x0 && w.x < gb.x1 && w.z > gb.z0 && w.z < gb.z1);
        if (!m.inGuide && m.clear > 0) ctx.mask.addCircle(m.clng, m.clat, m.clear, 'dev');
        self.items[m.id] = { m: m, state: 0, r: null, node: null }; });
      var bx = MAN.filter(function (m) { return Array.isArray(m.drop) && m.drop.length && (m.inGuide || (console.warn('devmodels: ' + m.id + ' has drop points but stands outside the Strip\'s box: they are left out'), false)); });
      if (bx.length) { try { bx.forEach(function (m) { var it = self.items[m.id]; VDM.box.take(ctx, 'project ' + m.id, m.drop, function () { return it.state === 3 && it.node && it.node.parent.visible; }); }); VDM.box.cut(ctx, !!ctx.quality.save); }
        catch (e) { console.error('devmodels: the plain blocks in the Strip\'s box could not be cut out, they stay: ' + (e && e.message || e)); } }
      this.ctx = ctx; this.queue = []; this.loading = 0; this.sel = null;
      ctx.on('select', function (p) { var id = p && String(p.id); if (self.sel && self.items[self.sel] && self.items[self.sel].r) self.items[self.sel].r.setHover(false);
        self.sel = id || null; var it = id && self.items[id]; if (it) { if (it.r) it.r.setHover(true); else self.want(it, true); } ctx.requestFrame(); });
      if (ctx.shot) this.release = ctx.hold();
      this.save = !!ctx.quality.save; if (this.save) VDM.kitSlim();
    },
    want: function (it, first) { if (it.state) return; it.state = 1; if (first) this.queue.unshift(it); else this.queue.push(it); },
    load: function (it) {
      var self = this, VM = window.VDMModels, id = it.m.id; it.state = 2; this.loading++;
      function done() { self.loading--; self.build(it); }
      if (VM.has(id)) { done(); return; }
      var s = document.createElement('script'); s.src = HERE + 'models/' + VM.file(id) + '?v=1224125307'; s.onload = done; s.onerror = function () { self.loading--; it.state = 9; console.warn('devmodels: no file for ' + id); }; document.head.appendChild(s);
    },
    build: function (it) {
      var ctx = this.ctx, m = it.m, again = !!it.masked, r = window.VDMModels.build(m.id, { id: m.id, name: m.name, category: m.category, status: m.status, description: m.description });
      if (!r) { it.state = 9; return; }
      r.group.traverse(function (o) { if (o.isMesh && o.material && !o.material.transparent && o.material.depthWrite !== false) { o.userData.casts = true; o.userData.castsFar = true; } });
      it.r = r; it.node = ctx.addLocal(r.group, m.lng, m.lat, { rot: r.rot || m.rot || 0, y: 0 }); it.state = 3; this.built++; it.masked = true;   // built again on a phone: its ground is already cleared, no second mask
      if (ctx.query.get('cuts') !== '0') { var UMW = ctx.THREE.Object3D.prototype.updateMatrixWorld; it.node.parent.updateMatrixWorld = function (force) { if (this.visible || force) UMW.call(this, force); }; }   // a hidden model's matrices are not worked out every frame (app/PERFORMANCE.md)
      if (!m.inGuide && ctx.ground.heightAt) this.seat(it);
      // the model's own site outline (where it really stands, which may be away from the record's map point) clears the general city too
      if (!again && !m.inGuide && r.site && r.site.length > 2 && (r.clear > 0 || m.clear > 0)) { try { r.group.updateMatrixWorld(true); var v3 = new ctx.THREE.Vector3();
        ctx.mask.add(r.site.map(function (q) { v3.set(q[0], 0, -q[1]).applyMatrix4(r.group.matrixWorld); var g = ctx.geo.toLngLat(v3.x, v3.z); return [g.lng, g.lat]; }), 'dev-site'); } catch (e) {} }
      // a model with clear 0 keeps the real city on its site (a renovation, road works), but nothing should grow through its paving and yards: its outline goes out as a plants-only mask
      // (only for sites up to 3 hectares: a whole interchange or pipeline corridor left bare would read as an empty rectangle in the scrub; big works declare their yards with r.masks)
      var siteArea = 0; if (r.site) for (var si = 0; si < r.site.length; si++) { var sa = r.site[si], sb = r.site[(si + 1) % r.site.length]; siteArea += sa[0] * sb[1] - sb[0] * sa[1]; } siteArea = Math.abs(siteArea) / 2;
      if (!again && !m.inGuide && r.site && r.site.length > 2 && siteArea <= 30000 && !(r.clear > 0 || m.clear > 0)) { try { r.group.updateMatrixWorld(true); var v5 = new ctx.THREE.Vector3();
        ctx.mask.add(r.site.map(function (q) { v5.set(q[0], 0, -q[1]).applyMatrix4(r.group.matrixWorld); var g = ctx.geo.toLngLat(v5.x, v5.z); return [g.lng, g.lat]; }), 'plants'); } catch (e) {} }
      // extra outlines a model declares itself (r.masks: rings in the model's own metres, [east, north], e.g. a lagoon it draws): plants, lots and the general city keep off them, whatever `clear` is
      if (!again && !m.inGuide && r.masks && r.masks.length) { try { r.group.updateMatrixWorld(true); var v4 = new ctx.THREE.Vector3();
        r.masks.forEach(function (ring) { if (ring && ring.length > 2) ctx.mask.add(ring.map(function (q) { v4.set(q[0], 0, -q[1]).applyMatrix4(r.group.matrixWorld); var g = ctx.geo.toLngLat(v4.x, v4.z); return [g.lng, g.lat]; }), 'dev-site'); }); } catch (e) { console.error('devmodels: masks of ' + m.id + ': ' + e.message); } }
      // a model's own plants-only clearings (r.plants: rings like r.masks): nothing grows there, but the city stays and the far ground is NOT lowered (a plaza or a yard on a site larger than 3 hectares; the map chat, 2026-12-23)
      if (!again && !m.inGuide && r.plants && r.plants.length) { try { r.group.updateMatrixWorld(true); var v6 = new ctx.THREE.Vector3();
        r.plants.forEach(function (ring) { if (ring && ring.length > 2) ctx.mask.add(ring.map(function (q) { v6.set(q[0], 0, -q[1]).applyMatrix4(r.group.matrixWorld); var g = ctx.geo.toLngLat(v6.x, v6.z); return [g.lng, g.lat]; }), 'plants'); }); } catch (e) { console.error('devmodels: plants of ' + m.id + ': ' + e.message); } }
      // where the model really stands and how tall it is (it may be away from the record's map point): labels, the beam and the camera use this
      try { r.group.updateMatrixWorld(true); var bx = new ctx.THREE.Box3(); r.group.traverse(function (o) { if (o.isMesh && o.userData.casts && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bx.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
        if (!bx.isEmpty()) { var cx = (bx.min.x + bx.max.x) / 2, cz = (bx.min.z + bx.max.z) / 2, g2 = ctx.geo.toLngLat(cx, cz); it.at = [g2.lng, g2.lat]; it.h = Math.max(12, bx.max.y - bx.min.y); } } catch (e) {}
      if (window.VDMUI && VDMUI.setAnchor) VDMUI.setAnchor(m.id, Math.max(20, (it.h || (r.bounds && r.bounds.h) || 30) + 10), it.at);
      if (this.sel === m.id) r.setHover(true);
      ctx.emit('devmodel-ready', { id: m.id, at: it.at, h: it.h });
      if (this.save && (m.inGuide || !ctx.ground.heightAt)) slim(it, r);   // the others once they are seated (seat)
      if (ctx.sunDirty) ctx.sunDirty(); ctx.requestFrame();
    },
    /* Stand a model on the real ground. The whole model goes to the ground height at its centre, plus 0.1 m so its paving and paint
       lie over the city's road surface. Then everything near the ground (pads, lawns, lanes, the foot of every wall) follows the
       land under it, fading out by 4 m up, so a long site on a slope neither floats nor sinks while roofs and floors stay level. */
    seat: function (it) {
      var ctx = this.ctx, T = ctx.THREE, m = it.m, r = it.r, top = it.node.parent, R = Math.min(900, Math.max(40, (r.bounds && r.bounds.r) || 60)), ps = [], v = new T.Vector3();
      r.group.updateMatrixWorld(true); var c = new T.Vector3().setFromMatrixPosition(r.group.matrixWorld);
      for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) { var g = ctx.geo.toLngLat(c.x + i * R, c.z + j * R); ps.push(ctx.ground.heightAt(g.lng, g.lat)); }
      Promise.all(ps).then(function (hs) {
        var h0 = hs[4]; if (!isFinite(h0) || !it.node || it.r !== r) return; top.position.y = h0 + 0.1; top.updateMatrixWorld(true);
        if (r.def && r.def.drape === false) { if (ctx.quality.save) slim(it, r); ctx.requestFrame(); return; }
        r.group.traverse(function (o) { var P = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (!o.isMesh || !P || o.userData.seated) return; o.userData.seated = true;
          var inv = new T.Matrix4().copy(o.matrixWorld).invert(), moved = false;
          for (var k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld); var up = v.y - top.position.y; if (up > 4) continue;
            var hg = ctx.ground.height(v.x, v.z); if (!isFinite(hg)) continue; var w = up <= 0.5 ? 1 : 1 - (up - 0.5) / 3.5, dy = (hg - h0) * w; if (Math.abs(dy) < 0.02) continue;
            v.y += dy; v.applyMatrix4(inv); P.setXYZ(k, v.x, v.y, v.z); moved = true; }
          if (moved) { P.needsUpdate = true; o.geometry.computeBoundingSphere(); } });
        if (ctx.quality.save) slim(it, r);
        if (ctx.sunDirty) ctx.sunDirty(); ctx.requestFrame(); });
    },
    /* phones: take a model down that the view has left (its file, its cleared ground and its height stay known) */
    drop: function (it) { VDM.dropLocal(it.node); it.r = null; it.node = null; it.state = 0; it.tiny = false; this.built--; this.ctx.emit('devmodel-gone', { id: it.m.id }); },
    frame: function (ctx) {
      var V = ctx.view, K = window.DevKit, self = this, t = ctx.time(); if (!K) return; K.setTime(t);
      var SAVE = this.save, reach = SAVE ? 5000 : Math.max(6000, Math.min(14000, V.dist * 2.2)), far = [], last = null, pxS = SAVE ? (window.VX.H || 900) / 2 / Math.tan((ctx.camera.fov || 40) * Math.PI / 360) : 0, ids = Object.keys(this.items), near = [];
      /* the light level (app/PERFORMANCE.md): a model smaller than about 3 screen pixels is not drawn (from the whole-valley view every
         model is 1 or 2 pixels, about 150 draws of nothing anyone can see); it comes back from 3.5 pixels, so nothing flickers.
         The other levels always draw the model itself (left out, some bright specks go from the valley view); only its second mesh, the
         faint light on the ground round it, is left out while the model is under 1.5 pixels, and comes back from 2 */
      var CUT = !ctx.shot && ctx.query.get('cuts') !== '0' && !this.whole, TINY = CUT && window.VX && VX.TIER === 'light', pxK = CUT ? (window.VX.H || 900) / 2 / Math.tan((ctx.camera.fov || 40) * Math.PI / 360) : 0;
      for (var i = 0; i < ids.length; i++) { var it = this.items[ids[i]], m = it.m, d = Math.hypot(m.wx - V.target.x, m.wz - V.target.z), de = Math.hypot(m.wx - V.eye.x, m.wz - V.eye.z);
        /* phones: wanted when near and big enough to see (its own size once known, else a middling 80 m: about 4 screen pixels);
           let go past 1.6 times the reach or under 2 pixels; last: the farthest of those that stay */
        var see = !SAVE || Math.max(it.h || 0, 80) * pxS / Math.max(1, Math.hypot(Math.min(d, de), V.eye.y));
        if ((it.state === 0 || (SAVE && it.state === 1)) && Math.min(d, de) < reach && (!SAVE || see > 4)) near.push([d, it]);
        else if (SAVE && it.state === 3 && this.sel !== m.id) { if (Math.min(d, de) > reach * 1.6 || see < 2) far.push(it); else if (!last || d > last[0]) last = [d, it]; }
        var px = 1e9; if (it.node && CUT) px = Math.max(it.h || 0, it.r && it.r.bounds && it.r.bounds.r || 0, 20) * pxK / Math.max(1, Math.hypot(de, V.eye.y));
        it.tiny = TINY && (it.tiny ? px < 3.5 : px < 2.5); var gl = it.node && it.r && it.r.glow;
        if (gl) { it.bare = this.sel !== m.id && !TINY && (it.bare ? px < 2 : px < 1.5); if (gl.visible === it.bare) gl.visible = !it.bare; }
        if (it.node) { var vis = (Math.min(d, de) < reach * 1.3 && !it.tiny) || this.sel === m.id; if (it.node.parent.visible !== vis) it.node.parent.visible = vis; if (vis && it.r && it.r.update) { try { it.r.update(t, 0.033); } catch (e) {} } } }
      if (SAVE) { this.keepNear(near, far, last); near.length = 0; /* a picture waits for the queue only: what is past the cap never comes */ } else near.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (n) { self.want(n[1]); });
      if (!SAVE && !ctx.shot && !this.queue.length && !this.loading && (this._idle = (this._idle || 0) + 1) > 20) { this._idle = 0; for (var j = 0; j < ids.length; j++) { var o = this.items[ids[j]]; if (o.state === 0) { this.want(o); break; } } }
      var budget = ctx.shot ? 60 : SAVE ? ((this._n = (this._n || 0) + 1) % 5 ? 0 : 1) : 2;   /* phones: one model every fifth frame, so the browser can clear up after each */
      while (this.queue.length && budget-- > 0 && this.loading < 4) this.load(this.queue.shift());
      VDM.box.swap(ctx);   // after this frame's building and taking down
      if (this.release && !this.queue.length && !this.loading && !near.length) { var rel = this.release; this.release = null; setTimeout(rel, 120); }
    },
    /* phones: at most MAX models stand at once, the nearest; one leaves a frame, none while the camera flies (the picture on the way stays whole) */
    keepNear: function (near, far, last) {
      var MAX = 30, self = this, fly = this.ctx.flightView && this.ctx.flightView();
      if (fly) near = [];   // on the way nothing is built that is only passed over
      near.sort(function (a, b) { return a[0] - b[0]; });
      // the queue is made afresh: the open project first, then the nearest there is room for
      var old = this.queue, room = Math.max(0, MAX - this.built - this.loading), q = old.filter(function (it) { return it.m.id === self.sel; });
      near.forEach(function (n) { if (q.length < room && q.indexOf(n[1]) < 0) q.push(n[1]); });
      old.forEach(function (it) { if (q.indexOf(it) < 0) it.state = 0; }); q.forEach(function (it) { it.state = 1; }); this.queue = q;
      if (!fly && far.length) this.drop(far[0]);
      else if (!fly && !this.queue.length && !this.loading && this.built >= MAX && near.length && last && last[0] > near[0][0] + 500) this.drop(last[1]);   // full, and something nearer has no model yet: the farthest makes room
    } };
  /* phones: what the kit's models leave behind. Every model's number lists are kept alive by the model's own functions; nothing
     reads them once it is built. VDM.kitSlim() makes VDMModels.build let them go; VDM.dropLocal(node) removes a placed model. */
  VDM.kitSlim = function () {
    var K = window.DevKit, VM = window.VDMModels; if (!K || !VM || K._slim) return; K._slim = true;
    var begin = K.begin, build = VM.build, open = [];
    K.begin = function () { var R = begin.apply(this, arguments); open.push(R); return R; };
    VM.build = function () { open.length = 0; try { return build.apply(this, arguments); }
      finally { open.forEach(function (R) { [R && R.M, R && R.G].forEach(function (m) { if (m) Object.keys(m).forEach(function (k) { if (Array.isArray(m[k])) m[k].length = 0; }); }); }); open.length = 0; } };
  };
  VDM.dropLocal = function (node) { if (!node) return; var top = node.parent;
    node.traverse(function (o) { if (o.geometry) o.geometry.dispose(); (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach(function (m) { m.dispose(); }); });
    if (top && top.parent) top.parent.remove(top); };
  VDM.use(mod); VDM.devmodels = mod;
})();
