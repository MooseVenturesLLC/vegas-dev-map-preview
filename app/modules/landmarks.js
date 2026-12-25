/* Landmarks: hand-built models of places that are NOT projects (no dot, no card, never selected, nothing told to the names layer).
 * Load after the kit (models/kit/devkit.js) and after modules/devmodels.js. &landmarks=0 turns it off.
 * - The list: models/landmarks.json, an array of ids like "L-fremont-canopy". A list that does not exist is skipped quietly.
 * - Each id has its own file models/l-<name>.js that registers itself as a project model does, plus its place:
 *     VDMModels.define('L-<name>', { name, lng, lat, clear: <metres>, rot: <degrees>, note, build: function (K, info) { ... return R.finish(); } })
 *   A file that does not exist yet is skipped quietly (its landmark is simply not drawn).
 * - A file is loaded only when the camera comes near its place; until then the landmark costs nothing. The first time a
 *   landmark is near, the file is read (its place is only known then), the ordinary city inside `clear` metres is cleared with
 *   a mask (tag 'landmark'), the model is built with the kit as a finished, standing building, placed at lng, lat, rot,
 *   seated on the ground the way devmodels.js seats a project, and hidden again when the camera is far.
 * - Computers: while the camera flies somewhere (ctx.flightView), "near" is also measured from where it will land, so the
 *   landmarks there are read and built on the way, not after. The same ones as before, only sooner. Phones wait as they did.
 * - Phones (app/PERFORMANCE.md "Phones"): near is 6 km, not 9, and a landmark the view has left is taken down again.
 * - Inside the Strip's own box (ctx.guideBox, the Guide's scene) nothing is placed, except an entry of the list marked for it:
 *     { "id": "L-<name>", "lng": ..., "lat": ..., "box": 1, "drop": [[lng, lat], ...] }
 *   drop: the middles (average of the corners) of the plain blocks of base/data/strip.json it replaces, to 3 m. It clears nothing
 *   (no circle, no masks) and stands on the Strip's own flat ground. Its blocks are cut out of the Strip's merged buildings into
 *   small meshes of their own when the page starts, and one is hidden only in the frames in which its landmark is drawn: while the
 *   file loads, when it fails, when a phone does not load it or takes it down, and from too far to draw it, the plain block stands.
 *   The made-up signs at the kerb that the Strip hangs before those blocks go and come back with them. "palms": [[lng, lat], ...] (optional)
 *   names single street palms or trees of the Strip, to 3 m, that hide the place's real sign: they too are gone only while it is drawn. */
(function () {
  'use strict';
  if (!window.VDM) return;
  if (new URLSearchParams(location.search).get('landmarks') === '0') return;
  var HERE = (document.currentScript && document.currentScript.src || '').replace(/modules\/landmarks\.js.*$/, '');
  var IDS = [];
  try { var x = new XMLHttpRequest(); x.open('GET', HERE + 'models/landmarks.json?v=1225052007', false); x.send();
    if (x.status === 200) { var j = JSON.parse(x.responseText); if (Array.isArray(j)) IDS = j.filter(function (s) {
      if (typeof s === 'string') return /^L-[a-z0-9-]+$/.test(s);
      /* an entry may also be { "id": "L-...", "lng": ..., "lat": ... }: its own place (not the rough point downtown) decides when
         its file is read and when it shows (weekly zip code build, week 3: landmarks away from downtown) */
      return !!s && typeof s === 'object' && typeof s.id === 'string' && /^L-[a-z0-9-]+$/.test(s.id) && isFinite(+s.lng) && isFinite(+s.lat) && s.lng !== null && s.lat !== null; }); } }
  catch (e) { IDS = []; }
  function fileOf(id) { return 'l-' + id.slice(2) + '.js'; }

  /* Where each landmark stands is only known once its file is read, so the "near" test before that uses a rough point: the
     centre of downtown for every id (all six of the first list are downtown). A landmark elsewhere still loads, only a little
     later: once ANY landmark file is near, the others are read too (each is a few kilobytes), then each is placed on its own. */
  var ROUGH = { lng: -115.1440, lat: 36.1700 };

  var mod = { id: 'landmarks', items: [], built: 0,
    init: function (ctx) {
      var self = this; this.ctx = ctx; this.queue = []; this.toClear = []; this.clearT = 0; this.loading = 0; this.pending = 0;
      if (!window.DevKit || !window.VDMModels) { if (IDS.length) console.error('landmarks: the kit is not loaded'); this.items = []; return; }
      this.save = !!ctx.quality.save; if (this.save && VDM.kitSlim) VDM.kitSlim();
      var w0 = ctx.geo.toWorld(ROUGH.lng, ROUGH.lat);
      this.items = IDS.map(function (e) {
        if (typeof e === 'string') return { id: e, state: 0, wx: w0.x, wz: w0.z, rough: true, r: null, node: null };
        var we = ctx.geo.toWorld(+e.lng, +e.lat); return { id: e.id, own: true, state: 0, wx: we.x, wz: we.z, rough: false, r: null, node: null, box: !!e.box, drop: e.box && Array.isArray(e.drop) ? e.drop : null, palms: e.box && Array.isArray(e.palms) ? e.palms : null }; });
      var bx = this.items.filter(function (it) { return it.box; });   // their plain blocks: modules/devmodels.js, "Plain blocks of the Strip's box"
      if (bx.length) { try { if (!VDM.box) throw new Error('modules/devmodels.js is not loaded');
          bx.forEach(function (it) { VDM.box.take(ctx, it.id, it.drop, function () { return it.inBox && it.state === 3 && it.node && it.node.parent.visible; }, { kerb: true, palms: it.palms }); }); VDM.box.cut(ctx, !!ctx.quality.save); }
        catch (e) { bx.forEach(function (it) { it.state = 9; }); console.error('landmarks: the plain blocks in the Strip\'s box could not be cut out, its landmarks are not placed: ' + (e && e.message || e)); } }
      if (ctx.shot && this.items.length) this.release = ctx.hold();
    },
    load: function (it) {
      var self = this, VM = window.VDMModels; it.state = 2; this.loading++;
      function done() { self.loading--; self.placeDef(it); }
      if (VM.has(it.id)) { done(); return; }
      var s = document.createElement('script'); s.src = HERE + 'models/' + fileOf(it.id) + '?v=1225052007'; s.onload = done;
      s.onerror = function () { self.loading--; it.state = 9; if (it.box) console.warn('landmarks: no file for ' + it.id + ': its plain block stays'); };   // not built yet: skipped quietly
      document.head.appendChild(s);
    },
    /* the file is read: its place is known; clear the city there and wait until the camera is near enough to build */
    placeDef: function (it) {
      var ctx = this.ctx, d = window.VDMModels.defs[it.id];
      if (!d || typeof d.build !== 'function' || !isFinite(+d.lng) || !isFinite(+d.lat)) { console.error('landmarks: ' + it.id + ' has no build, lng or lat'); it.state = 9; return; }
      var w = ctx.geo.toWorld(+d.lng, +d.lat), gb = ctx.guideBox; it.wx = w.x; it.wz = w.z; it.rough = false; it.def = d;
      it.inBox = !!(gb && w.x > gb.x0 && w.x < gb.x1 && w.z > gb.z0 && w.z < gb.z1);
      if (it.inBox && !it.box) { it.state = 9; return; }   // the Strip's own box: the Guide's scene draws it
      if (it.box && !it.inBox) console.warn('landmarks: ' + it.id + ' is marked for the Strip\'s box but stands outside it: placed as any other');
      if (!it.inBox && +d.clear > 0) this.clear(function () { ctx.mask.addCircle(+d.lng, +d.lat, +d.clear, 'landmark'); });
      it.state = 4;   // read, waiting to be near
    },
    /* ground to clear is handed over in one go, when every file asked for is read and every landmark waiting is built, or after
       0.7 s at the latest (at once in a picture): every hand-over makes the tile system build the tiles it touches again, and one
       for each of some 30 landmarks downtown kept the same tiles building over and over while roads and houses waited */
    clear: function (f) { if (this.ctx.shot) { f(); return; } if (!this.toClear.length) this.clearT = performance.now(); this.toClear.push(f); },
    build: function (it) {
      var self = this, ctx = this.ctx, d = it.def;
      var r = window.VDMModels.build(it.id, { id: it.id, name: d.name || '', status: 'Planned', category: d.category || 'Tourism', landmark: true });
      if (!r) { it.state = 9; return; }
      r.group.userData.devmodel = null; r.group.userData.landmark = it.id;
      r.group.traverse(function (o) { if (o.isMesh && o.material && !o.material.transparent && o.material.depthWrite !== false) { o.userData.casts = true; o.userData.castsFar = true; } });
      it.r = r; it.node = ctx.addLocal(r.group, +d.lng, +d.lat, { rot: r.rot || 0, y: 0 }); it.state = 3; this.built++; var again = !!it.masked; it.masked = true;
      if (ctx.query.get('cuts') !== '0') { var UMW = ctx.THREE.Object3D.prototype.updateMatrixWorld; it.node.parent.updateMatrixWorld = function (force) { if (this.visible || force) UMW.call(this, force); }; }
      // outlines the model declares itself (r.masks: rings in the model's own metres, [east, north]): the general city keeps off them too
      if (!again && !it.inBox && r.masks && r.masks.length) { try { r.group.updateMatrixWorld(true); var v4 = new ctx.THREE.Vector3();
        r.masks.forEach(function (ring) { if (!ring || ring.length < 3) return; var LL = ring.map(function (q) { v4.set(q[0], 0, -q[1]).applyMatrix4(r.group.matrixWorld); var g = ctx.geo.toLngLat(v4.x, v4.z); return [g.lng, g.lat]; });
          self.clear(function () { ctx.mask.add(LL, 'landmark'); }); }); }
        catch (e) { console.error('landmarks: masks of ' + it.id + ': ' + e.message); } }
      // a landmark's own plants-only clearings (r.plants: rings like r.masks), as project models have them: nothing grows there, but the city stays and the far ground is NOT lowered
      if (!again && !it.inBox && r.plants && r.plants.length) { try { r.group.updateMatrixWorld(true); var v6 = new ctx.THREE.Vector3();
        r.plants.forEach(function (ring) { if (!ring || ring.length < 3) return; var PL = ring.map(function (q) { v6.set(q[0], 0, -q[1]).applyMatrix4(r.group.matrixWorld); var g = ctx.geo.toLngLat(v6.x, v6.z); return [g.lng, g.lat]; }); self.clear(function () { ctx.mask.add(PL, 'plants'); }); }); } catch (e) { console.error('landmarks: plants of ' + it.id + ': ' + e.message); } }
      try { r.group.updateMatrixWorld(true); var bx = new ctx.THREE.Box3(); r.group.traverse(function (o) { if (o.isMesh && o.userData.casts && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bx.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
        if (!bx.isEmpty()) it.h = Math.max(12, bx.max.y - bx.min.y); } catch (e) {}
      if (it.inBox) { if (this.save) window.VX.freeObj(r.group); } else if (ctx.ground.heightAt) this.seat(it);   // the box's ground is flat, at 0: nothing to seat
      if (ctx.sunDirty) ctx.sunDirty(); ctx.requestFrame();
    },
    /* the same seating as devmodels.js: the whole model to the ground at its centre (+0.1 m), and everything within 4 m of the
       ground follows the land under it, so a long landmark on a slope neither floats nor sinks */
    seat: function (it) {
      var self = this, ctx = this.ctx, T = ctx.THREE, r = it.r, top = it.node.parent, R = Math.min(900, Math.max(40, (r.bounds && r.bounds.r) || 60)), ps = [], v = new T.Vector3();
      r.group.updateMatrixWorld(true); var c = new T.Vector3().setFromMatrixPosition(r.group.matrixWorld);
      for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) { var g = ctx.geo.toLngLat(c.x + i * R, c.z + j * R); ps.push(ctx.ground.heightAt(g.lng, g.lat)); }
      this.pending++;
      Promise.all(ps).then(function (hs) {
        var h0 = hs[4]; if (!isFinite(h0) || !it.node || it.r !== r) return; top.position.y = h0 + 0.1; top.updateMatrixWorld(true);
        if (r.def && r.def.drape === false) return;
        r.group.traverse(function (o) { var P = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (!o.isMesh || !P || o.userData.seated) return; o.userData.seated = true;
          var inv = new T.Matrix4().copy(o.matrixWorld).invert(), moved = false;
          for (var k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld); var up = v.y - top.position.y; if (up > 4) continue;
            var hg = ctx.ground.height(v.x, v.z); if (!isFinite(hg)) continue; var w = up <= 0.5 ? 1 : 1 - (up - 0.5) / 3.5, dy = (hg - h0) * w; if (Math.abs(dy) < 0.02) continue;
            v.y += dy; v.applyMatrix4(inv); P.setXYZ(k, v.x, v.y, v.z); moved = true; }
          if (moved) { P.needsUpdate = true; o.geometry.computeBoundingSphere(); } });
      }).catch(function () {}).then(function () { self.pending--; if (self.save && it.r === r) window.VX.freeObj(r.group); if (ctx.sunDirty) ctx.sunDirty(); ctx.requestFrame(); });
    },
    frame: function (ctx) {
      var n = this.items.length; if (!n) return;
      /* near = within 9 km of the eye itself (straight-line, height included), shown up to 10 km: like the city's lit-window
         buildings (full inside 7 km, gone by 10 km). From the whole-valley view nothing is loaded or drawn. */
      var V = ctx.view, t = ctx.time(), reach = this.save ? 6000 : 9000, leave = null, fly = this.save && ctx.flightView && ctx.flightView(), land = !this.save && ctx.flightView && ctx.flightView(), LE = land && land.eye, anyNear = false, waiting = false, ey = Math.max(0, V.eye.y);
      var TINY = window.VX && VX.TIER === 'light' && !ctx.shot && ctx.query.get('cuts') !== '0', pxK = TINY ? (window.VX.H || 900) / 2 / Math.tan((ctx.camera.fov || 40) * Math.PI / 360) : 0;
      for (var i = 0; i < n; i++) { var it = this.items[i]; if (it.state === 9) continue;
        var de = Math.hypot(it.wx - V.eye.x, it.wz - V.eye.z), d3 = Math.hypot(de, ey), near = d3 < reach && !fly || !!LE && Math.hypot(it.wx - LE.x, it.wz - LE.z, LE.y) < reach;
        if (near && !it.own) anyNear = true;   // only plain (downtown) entries read the others; an entry with its own place loads by itself
        if (near && it.own && it.state === 0) { it.state = 1; this.load(it); }
        if (near && it.state === 4) { it.state = 5; this.queue.push(it); }
        if (it.state === 1 || it.state === 2 || it.state === 5 || (near && it.state === 0)) waiting = true;
        if (this.save && !fly && it.state === 3 && d3 > reach + 2500) leave = it;
        if (it.node) { if (TINY) { var sz = Math.max(it.h || 0, it.r.bounds && it.r.bounds.r || 0, 20), px = sz * pxK / Math.max(1, Math.hypot(de, V.eye.y)); it.tiny = it.tiny ? px < 3.5 : px < 2.5; } else it.tiny = false;
          var vis = d3 < reach + 1000 && !it.tiny; if (it.node.parent.visible !== vis) it.node.parent.visible = vis;
          if (vis && it.r.update) { try { it.r.update(t, 0.033); } catch (e) {} } } }
      if (leave) { VDM.dropLocal(leave.node); leave.node = null; leave.r = null; leave.state = 4; this.built--; }   // phones: one a frame; its file, cleared ground and place stay known
      if (anyNear) for (var k = 0; k < n; k++) if (this.items[k].state === 0 && !this.items[k].own) { this.items[k].state = 1; this.load(this.items[k]); }   // read every plain entry's file once one is near (each is small)
      /* nearest first, to the middle of the view (in a flight: of the view it lands on), so what the visitor looks at is built before the rest */
      if (this.queue.length > 1) { var at = land ? land.target : V.target; this.queue.sort(function (a, b) { return Math.hypot(a.wx - at.x, a.wz - at.z) - Math.hypot(b.wx - at.x, b.wz - at.z); }); }
      var budget = ctx.shot ? 20 : this.save && (this._n = (this._n || 0) + 1) % 5 ? 0 : 1; while (this.queue.length && budget-- > 0) this.build(this.queue.shift());
      if (VDM.box) VDM.box.swap(ctx);   // after this frame's building: a landmark and its plain block never stand together, nor both not
      if (this.toClear.length && (!this.loading && !this.queue.length || performance.now() - this.clearT > 700)) { var tc = this.toClear; this.toClear = []; for (var c = 0; c < tc.length; c++) tc[c](); }
      if (this.release && !waiting && !this.queue.length && !this.loading && !this.pending) {
        // in a picture: let go once every landmark near the camera is built and seated (or none is near)
        var rel = this.release; this.release = null; setTimeout(rel, 120); }
    } };
  VDM.use(mod); VDM.landmarks = mod;
})();
