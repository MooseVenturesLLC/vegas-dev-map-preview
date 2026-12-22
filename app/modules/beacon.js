/* The mark on the selected project: a thin shaft of light and a ring on the ground, in the project's category colour.
 * Listens for ctx.emit('select', project or null). project needs lng, lat and optionally color (hex string). */
(function () {
  'use strict';
  VDM.use({ id: 'beacon', init: function (ctx) {
    var T = ctx.THREE, self = this, grp = null;
    var shaftGeo = new T.CylinderGeometry(1.6, 4.5, 1, 20, 1, true); shaftGeo.translate(0, 0.5, 0);
    /* The ring lies ON the land: every point of it takes the ground's own height there (a flat ring sank into any slope
       and showed as a broken arc), a little above it so roads and paint do not cut it. The heights are read again while
       the ring is shown, because the ground under a place just flown to arrives after the ring does. */
    var SEG = 96, LIFT = 1.2;
    /* Whatever stands on the ring (a big model, a raised freeway, a row of shops) hid it in pieces. So the ring is drawn
       twice from the same shape: once on the land and hidden by what is in front, and once faint through everything, so
       the hidden parts still show softly and it reads as one whole circle. Where both show, their sum is today's
       strength (RING), so it never looks doubled. */
    var RING = 0.9, XRAY = 0.1, BIG = 250;
    function ringGeo(r) {
      var pos = new Float32Array((SEG + 1) * 2 * 3), idx = [], i, a, c, s2, ri = r * 0.86;
      for (i = 0; i <= SEG; i++) { a = i / SEG * Math.PI * 2; c = Math.cos(a); s2 = Math.sin(a);
        pos[i * 6] = c * ri; pos[i * 6 + 2] = s2 * ri; pos[i * 6 + 3] = c * r; pos[i * 6 + 5] = s2 * r;
        if (i < SEG) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); return g;
    }
    function drape(d) {
      var pos = d.ring.geometry.attributes.position, arr = pos.array, changed = false, n = arr.length / 3, i, y;
      for (i = 0; i < n; i++) { y = (ctx.ground.height(d.wx + arr[i * 3] * d.kx, d.wz + arr[i * 3 + 2] * d.kz) || 0) - d.y0 + LIFT;
        if (Math.abs(y - arr[i * 3 + 1]) > 0.02) { arr[i * 3 + 1] = y; changed = true; } }
      if (changed) { pos.needsUpdate = true; d.ring.geometry.computeBoundingSphere(); }
      return changed;
    }
    self.drape = function () { if (self.d && drape(self.d)) ctx.requestFrame(); };
    function clear() { if (!grp) return; grp.parent && grp.parent.remove(grp); grp.traverse(function (o) { if (o.material) o.material.dispose(); }); if (self.d) self.d.ring.geometry.dispose(); grp = null; self.mats = null; self.d = null; }
    var last = null, place;
    ctx.on('devmodel-ready', function (e) { if (last && String(last.id) === String(e.id)) place(last); });   // the model arrived after it was selected: move the beam onto it
    ctx.on('select', place = function (p) { last = p;
      clear(); if (!p) { ctx.requestFrame(); return; }
      var dm = window.VDM && VDM.devmodels && VDM.devmodels.items && VDM.devmodels.items[String(p.id)]; if (dm && dm.at && !p.moved /* site controls */) p = Object.assign({}, p, { lng: dm.at[0], lat: dm.at[1], radius: Math.max(40, Math.min(160, (dm.r && dm.r.bounds && dm.r.bounds.r) || 60)) });
      /* a very large site (a whole interchange, an airfield: model radius over BIG m) would have the ring, held to 160 m, lying across the
         middle of the model itself; such a site shows only the shaft, and its own outline round the edge marks it. Every other site
         keeps its ring exactly as before. */
      var big = !!(dm && dm.r && dm.r.bounds && dm.r.bounds.r > BIG && !p.moved);
      var col = new T.Color(p.color || '#ffffff'); col.multiplyScalar(1.6);
      var ms = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
      var mr = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: RING - XRAY, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
      var mx = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: XRAY, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, side: T.DoubleSide, fog: false });
      var shaft = new T.Mesh(shaftGeo, ms); shaft.scale.set(1, 620, 1); shaft.renderOrder = 20;
      var r = p.radius || 60, ring = new T.Mesh(ringGeo(r), mr); ring.renderOrder = 20;
      var xray = new T.Mesh(ring.geometry, mx); xray.renderOrder = 21;
      var g = new T.Group(); g.add(shaft); if (!big) { g.add(ring); g.add(xray); }
      var w = ctx.geo.toWorld(p.lng, p.lat), y0 = ctx.ground.height(w.x, w.z) || 0;
      grp = ctx.addLocal(g, p.lng, p.lat, { y: y0 });
      if (!big) { self.d = { ring: ring, wx: w.x, wz: w.z, kx: w.kx || 1, kz: w.kz || 1, y0: y0 }; drape(self.d); }
      if (big) { ring.geometry.dispose(); mr.dispose(); mx.dispose(); self.d = null; self.mats = [ms]; } else self.mats = [ms, mr, mx];
      self.n = 0; ctx.requestFrame();
    });
    /* a project opened straight from a link (?sel=) is chosen by the menu before this module is listening: mark it now */
    function catchUp() { var s0 = window.VDMUI && VDMUI.selected && VDMUI.selected(); if (s0 && last !== s0) place(s0); }
    catchUp(); ctx.on('ready', catchUp);
  }, frame: function (ctx) { if (this.mats) { var t = ctx.time(); this.mats[0].opacity = 0.4 + 0.12 * Math.sin(t * 2.2); if (this.n++ % 15 === 0) this.drape(); } } });
})();
