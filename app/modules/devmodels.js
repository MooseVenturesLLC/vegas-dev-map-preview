/* The developments: places each project's 3D model (app/models/p-<id>.js, built with app/models/kit/devkit.js) on the map.
 * Load this file BEFORE the page calls VDM.boot (it hooks the Guide's data), after the kit and after core-guide.js.
 * - Outside the Guide's own area: clears the general city off each site with a mask.
 * - Inside it: takes the Guide's plain blocks (and its two plain site models) off the site before the Guide builds its scene.
 * - Builds models near the camera a few at a time, stands them on the ground, hides them when far, and tells the
 *   interface how tall each one is. */
(function () {
  'use strict';
  var HERE = (document.currentScript && document.currentScript.src || '').replace(/modules\/devmodels\.js.*$/, '');
  var LON0 = -115.1725, LAT0 = 36.115, KX = 89900, KY = 111000;
  var REPLACES = { '1483': 'hard-rock-site', '1979': 'ballpark-site' };   // the Guide's plain site models that a development model stands in for
  var MAN = [];
  try { var x = new XMLHttpRequest(); x.open('GET', HERE + 'models/manifest.json?v=1222123407', false); x.send(); MAN = JSON.parse(x.responseText); }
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
  };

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
      this.ctx = ctx; this.queue = []; this.loading = 0; this.sel = null;
      ctx.on('select', function (p) { var id = p && String(p.id); if (self.sel && self.items[self.sel] && self.items[self.sel].r) self.items[self.sel].r.setHover(false);
        self.sel = id || null; var it = id && self.items[id]; if (it) { if (it.r) it.r.setHover(true); else self.want(it, true); } ctx.requestFrame(); });
      if (ctx.shot) this.release = ctx.hold();
    },
    want: function (it, first) { if (it.state) return; it.state = 1; if (first) this.queue.unshift(it); else this.queue.push(it); },
    load: function (it) {
      var self = this, VM = window.VDMModels, id = it.m.id; it.state = 2; this.loading++;
      function done() { self.loading--; self.build(it); }
      if (VM.has(id)) { done(); return; }
      var s = document.createElement('script'); s.src = HERE + 'models/' + VM.file(id) + '?v=1222123407'; s.onload = done; s.onerror = function () { self.loading--; it.state = 9; console.warn('devmodels: no file for ' + id); }; document.head.appendChild(s);
    },
    build: function (it) {
      var ctx = this.ctx, m = it.m, r = window.VDMModels.build(m.id, { id: m.id, name: m.name, category: m.category, status: m.status, description: m.description });
      if (!r) { it.state = 9; return; }
      r.group.traverse(function (o) { if (o.isMesh && o.material && !o.material.transparent && o.material.depthWrite !== false) { o.userData.casts = true; o.userData.castsFar = true; } });
      it.r = r; it.node = ctx.addLocal(r.group, m.lng, m.lat, { rot: r.rot || m.rot || 0, y: 0 }); it.state = 3; this.built++;
      if (ctx.query.get('cuts') !== '0') { var UMW = ctx.THREE.Object3D.prototype.updateMatrixWorld; it.node.parent.updateMatrixWorld = function (force) { if (this.visible || force) UMW.call(this, force); }; }   // a hidden model's matrices are not worked out every frame (app/PERFORMANCE.md)
      if (!m.inGuide && ctx.ground.heightAt) this.seat(it);
      // the model's own site outline (where it really stands, which may be away from the record's map point) clears the general city too
      if (!m.inGuide && r.site && r.site.length > 2 && (r.clear > 0 || m.clear > 0)) { try { r.group.updateMatrixWorld(true); var v3 = new ctx.THREE.Vector3();
        ctx.mask.add(r.site.map(function (q) { v3.set(q[0], 0, -q[1]).applyMatrix4(r.group.matrixWorld); var g = ctx.geo.toLngLat(v3.x, v3.z); return [g.lng, g.lat]; }), 'dev-site'); } catch (e) {} }
      // a model with clear 0 keeps the real city on its site (a renovation, road works), but nothing should grow through its paving and yards: its outline goes out as a plants-only mask
      // (only for sites up to 3 hectares: a whole interchange or pipeline corridor left bare would read as an empty rectangle in the scrub; big works declare their yards with r.masks)
      var siteArea = 0; if (r.site) for (var si = 0; si < r.site.length; si++) { var sa = r.site[si], sb = r.site[(si + 1) % r.site.length]; siteArea += sa[0] * sb[1] - sb[0] * sa[1]; } siteArea = Math.abs(siteArea) / 2;
      if (!m.inGuide && r.site && r.site.length > 2 && siteArea <= 30000 && !(r.clear > 0 || m.clear > 0)) { try { r.group.updateMatrixWorld(true); var v5 = new ctx.THREE.Vector3();
        ctx.mask.add(r.site.map(function (q) { v5.set(q[0], 0, -q[1]).applyMatrix4(r.group.matrixWorld); var g = ctx.geo.toLngLat(v5.x, v5.z); return [g.lng, g.lat]; }), 'plants'); } catch (e) {} }
      // extra outlines a model declares itself (r.masks: rings in the model's own metres, [east, north], e.g. a lagoon it draws): plants, lots and the general city keep off them, whatever `clear` is
      if (!m.inGuide && r.masks && r.masks.length) { try { r.group.updateMatrixWorld(true); var v4 = new ctx.THREE.Vector3();
        r.masks.forEach(function (ring) { if (ring && ring.length > 2) ctx.mask.add(ring.map(function (q) { v4.set(q[0], 0, -q[1]).applyMatrix4(r.group.matrixWorld); var g = ctx.geo.toLngLat(v4.x, v4.z); return [g.lng, g.lat]; }), 'dev-site'); }); } catch (e) { console.error('devmodels: masks of ' + m.id + ': ' + e.message); } }
      // where the model really stands and how tall it is (it may be away from the record's map point): labels, the beam and the camera use this
      try { r.group.updateMatrixWorld(true); var bx = new ctx.THREE.Box3(); r.group.traverse(function (o) { if (o.isMesh && o.userData.casts && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bx.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
        if (!bx.isEmpty()) { var cx = (bx.min.x + bx.max.x) / 2, cz = (bx.min.z + bx.max.z) / 2, g2 = ctx.geo.toLngLat(cx, cz); it.at = [g2.lng, g2.lat]; it.h = Math.max(12, bx.max.y - bx.min.y); } } catch (e) {}
      if (window.VDMUI && VDMUI.setAnchor) VDMUI.setAnchor(m.id, Math.max(20, (it.h || (r.bounds && r.bounds.h) || 30) + 10), it.at);
      if (this.sel === m.id) r.setHover(true);
      ctx.emit('devmodel-ready', { id: m.id, at: it.at, h: it.h });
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
        var h0 = hs[4]; if (!isFinite(h0) || !it.node) return; top.position.y = h0 + 0.1; top.updateMatrixWorld(true);
        if (r.def && r.def.drape === false) { ctx.requestFrame(); return; }
        r.group.traverse(function (o) { var P = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (!o.isMesh || !P || o.userData.seated) return; o.userData.seated = true;
          var inv = new T.Matrix4().copy(o.matrixWorld).invert(), moved = false;
          for (var k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld); var up = v.y - top.position.y; if (up > 4) continue;
            var hg = ctx.ground.height(v.x, v.z); if (!isFinite(hg)) continue; var w = up <= 0.5 ? 1 : 1 - (up - 0.5) / 3.5, dy = (hg - h0) * w; if (Math.abs(dy) < 0.02) continue;
            v.y += dy; v.applyMatrix4(inv); P.setXYZ(k, v.x, v.y, v.z); moved = true; }
          if (moved) { P.needsUpdate = true; o.geometry.computeBoundingSphere(); } });
        if (ctx.sunDirty) ctx.sunDirty(); ctx.requestFrame(); });
    },
    frame: function (ctx) {
      var V = ctx.view, K = window.DevKit, self = this, t = ctx.time(); if (!K) return; K.setTime(t);
      var reach = Math.max(6000, Math.min(14000, V.dist * 2.2)), ids = Object.keys(this.items), near = [];
      /* the light level (app/PERFORMANCE.md): a model smaller than about 3 screen pixels is not drawn (from the whole-valley view every
         model is 1 or 2 pixels, about 150 draws of nothing anyone can see); it comes back from 3.5 pixels, so nothing flickers */
      var TINY = window.VX && VX.TIER === 'light' && !ctx.shot && ctx.query.get('cuts') !== '0', pxK = TINY ? (window.VX.H || 900) / 2 / Math.tan((ctx.camera.fov || 40) * Math.PI / 360) : 0;
      for (var i = 0; i < ids.length; i++) { var it = this.items[ids[i]], m = it.m, d = Math.hypot(m.wx - V.target.x, m.wz - V.target.z), de = Math.hypot(m.wx - V.eye.x, m.wz - V.eye.z);
        if (it.state === 0 && Math.min(d, de) < reach) near.push([d, it]);
        if (it.node && TINY) { var sz = Math.max(it.h || 0, it.r && it.r.bounds && it.r.bounds.r || 0, 20), px = sz * pxK / Math.max(1, Math.hypot(de, V.eye.y)); it.tiny = it.tiny ? px < 3.5 : px < 2.5; } else it.tiny = false;
        if (it.node) { var vis = (Math.min(d, de) < reach * 1.3 && !it.tiny) || this.sel === m.id; if (it.node.parent.visible !== vis) it.node.parent.visible = vis; if (vis && it.r && it.r.update) { try { it.r.update(t, 0.033); } catch (e) {} } } }
      near.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (n) { self.want(n[1]); });
      if (!ctx.shot && !this.queue.length && !this.loading && (this._idle = (this._idle || 0) + 1) > 20) { this._idle = 0; for (var j = 0; j < ids.length; j++) { var o = this.items[ids[j]]; if (o.state === 0) { this.want(o); break; } } }
      var budget = ctx.shot ? 60 : 2; while (this.queue.length && budget-- > 0 && this.loading < 4) this.load(this.queue.shift());
      if (this.release && !this.queue.length && !this.loading && !near.length) { var rel = this.release; this.release = null; setTimeout(rel, 120); }
    } };
  VDM.use(mod); VDM.devmodels = mod;
})();
