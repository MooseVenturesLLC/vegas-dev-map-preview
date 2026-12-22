/* The Las Vegas Guide's hand-built Strip (48 resorts and venues, 11 landmarks), placed in the region engine.
 * The model code in app/guide/js/ is the Guide's own, copied and never edited. Load order in the page:
 *   <script>window.VX = { wide: 0, LITE: <true on phones> }</script>  then guide/js/landmarks.js, resortkit.js, resorts-*.js, then this file.
 * The ground under every hand-built place is added to ctx.mask so the general city is not drawn there. */
(function () {
  'use strict';
  var LAT0 = 36.115, LON0 = -115.1725, KX = 89900, KY = 111000;   // the Guide's own projection constants
  VDM.use({ id: 'strip', state: { built: false, progress: 0, places: 0 },
    init: function (ctx) {
      var T = ctx.THREE, self = this, updaters = [];
      var root = new T.Group(); root.name = 'guide-strip';
      var fx = ctx.geo.toWorld(LON0 + 1000 / KX, LAT0).x / 1000, fz = ctx.geo.toWorld(LON0, LAT0 - 1000 / KY).z / 1000;
      root.scale.set(fx, 1, fz); root.updateMatrixWorld(true); ctx.scene.add(root);
      this.root = root; this.updaters = updaters;
      function toLngLat(p) { return [LON0 + p[0] / KX, LAT0 + p[1] / KY]; }
      var release = ctx.hold();
      fetch(this.dataUrl || '../guide/data/strip.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (data) {
        var B = (window.StripResorts && window.StripResorts.builders) || {}, LMK = window.StripLandmarks;
        var placeById = {}; (data.places || []).forEach(function (p) { placeById[p.id] = p; });
        var byPlace = {}; (data.buildings || []).forEach(function (b, i) { if (b.place) (byPlace[b.place] = byPlace[b.place] || []).push(Object.assign({ i: i }, b)); });
        var ids = Object.keys(B).filter(function (id) { return placeById[id]; });
        var heroIds = LMK ? Object.keys(data.special || {}).filter(function (id) { return LMK.ids.indexOf(id) >= 0; }) : [];
        var built = {}, total = ids.length + heroIds.length, done = 0;
        var queue = ids.map(function (id) { return function () {
          try { var r = B[id]({ place: Object.assign({}, placeById[id]), buildings: byPlace[id] || [], data: data, special: data.special || {} });
            if (r && r.group) { root.add(r.group); built[id] = r; if (r.update) updaters.push(r); } }
          catch (e) { console.warn('strip: resort ' + id + ' skipped: ' + (e && e.message)); } }; })
          .concat(heroIds.map(function (id) { return function () {
            try { var s = data.special[id], lm = LMK.build(id, s.dims || {}); lm.group.position.set(s.x, 0, -s.y); lm.group.rotation.y = (s.rot || 0) * Math.PI / 180;
              root.add(lm.group); built['hero:' + id] = lm; if (lm.update) updaters.push(lm); }
            catch (e) { console.warn('strip: landmark ' + id + ' skipped: ' + (e && e.message)); } }; }));
        function finish() {
          (data.buildings || []).forEach(function (b) { if (!b.p || b.p.length < 3) return; if (!(b.hero || (b.place && built[b.place]))) return; ctx.mask.add(b.p.map(toLngLat), 'strip'); });
          root.updateMatrixWorld(true); self.state.built = true; self.state.places = Object.keys(built).length; self.built = built; self.places = placeById;
          ctx.emit('strip-ready', self); ctx.requestFrame(); setTimeout(release, 60);
        }
        function step() { var t = performance.now(); while (queue.length && (ctx.shot || performance.now() - t < 24)) { queue.shift()(); done++; }
          self.state.progress = total ? done / total : 1; ctx.emit('strip-progress', self.state); if (queue.length) setTimeout(step, 10); else finish(); }
        step();
      }).catch(function (e) { release(); console.error('strip: could not load: ' + (e && e.message || e)); });
    },
    frame: function (ctx, dt) { if (!this.state.built) return; var t = ctx.time(), u = this.updaters; for (var i = 0; i < u.length; i++) { try { u[i].update(t, dt); } catch (e) {} } }
  });
})();
