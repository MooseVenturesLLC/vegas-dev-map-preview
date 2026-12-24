/* Chains: ONE model of a chain, built once, standing at every real place of that chain (In-N-Out first).
 * Load after modules/buildings.js and modules/landmarks.js. &chains=0 turns it off (the map's own blocks stand again).
 *
 * The list: data/chains.json, { chains: [{ id, model, places: [{ key, lng, lat, turn, mirror, out, box }] }] }
 *   model   the id of a model file: 'L-in-n-out' is models/l-in-n-out.js. Putting another id there is all it takes to change the model.
 *   lng,lat the middle of the building's footprint: the model's origin goes there.
 *   turn    degrees the model is turned, counter-clockwise seen from above. 0: its front (+y) faces north, 90 west, 180 south, -90 east.
 *   mirror  true: the form with the drive-through on the other side. NOT a mirrored matrix (that would turn the letters round): the
 *           model is built a second time with info.mirror = true and must put its parts on the other side itself.
 *   out     [[lng, lat], ...] a point in each footprint of the map's own that goes (left away: lng, lat itself).
 *   box     true: the place lies inside the Guide's Strip scene. There out holds the middles (average of the corners) of the plain
 *           blocks of base/data/strip.json it replaces, to 3 m (VDM.box in modules/devmodels.js), and the ground is flat, at 0.
 *   sign    [right, ahead] metres this place's own tall sign is moved, in the model's frame (+x, +y as built, so to the other side in the
 *           mirrored form): only where the sign's pole would stand in a road. It needs the chain's signBox.
 *   A place may be in the list with "off": "why" : nothing is done there.
 *
 * A chain may carry, both in the model's own frame for the plain form (x is turned over for the mirrored one):
 *   clear   [[x, y], ...] a ring in which the map's trees, palms and bushes do not grow: handed over as a plants-only mask before the first
 *           tile is asked for, so nothing is built twice and there is nothing to draw. In the Strip's box, whose trees are the Guide's, it does nothing.
 *   signBox [[x0, x1, y0, y1, z0, z1], ...] boxes that hold every corner of the tall sign and none of the house: what "sign" moves.
 *
 * How it draws: a chain's model is built with the kit exactly as a landmark is (VDMModels.build), then its shape goes into one
 * THREE.InstancedMesh, a second one only for the mirrored form if a place wants it. The kit's own material is kept; the only change is
 * that its vertex shader reads modelMatrix x instanceMatrix where it read modelMatrix (inst below), so light, windows and signs are the
 * kit's. The mesh stands at the nearest place and each copy is placed from there, in the page's own 64-bit numbers, so letters stay sharp
 * far from the middle of the map. A copy is drawn as far as the map's own blocks are (buildings.js uFar: 10 km, on phones 4.5 km from the
 * eye). In each camera the copies past the last one in view are left out, and with none in view there is no draw call at all.
 * The work each frame is one distance test a place; the list for the card is written again only when a place comes or goes or the eye has
 * moved 300 m.
 *
 * The map's own block: outside the Strip's box its footprint points go to the building layer as one short list (VDM.leaveOut, read by
 * modules/buildings.js), so no clearing mask, no tile built twice, no work each frame; lots, cars and trees stay as they are. The far form
 * (the roof and shadow painted on the ground, from 7 km) keeps the building: past the last copy its roof is still there, so there is no hole.
 * If a model's file does not load or does not build, its blocks are put back.
 *
 * Phones let the page's copy of the shape go once it is on the card (VX.freeObj). */
(function () {
  'use strict';
  if (!window.VDM || !window.THREE) return;
  if (new URLSearchParams(location.search).get('chains') === '0') return;
  var HERE = (document.currentScript && document.currentScript.src || '').replace(/modules\/chains\.js.*$/, ''), T = window.THREE, LIST = [];
  function num(v) { return typeof v === 'number' && isFinite(v); }
  /* read now, before the page starts: the building layer must know the footprints before its first tile */
  try { var x = new XMLHttpRequest(); x.open('GET', HERE + 'data/chains.json', false); x.send();
    if (x.status === 200) (JSON.parse(x.responseText).chains || []).forEach(function (c) {
      if (!c || !/^[A-Z]-[a-z0-9-]+$/.test(c.model) || !Array.isArray(c.places)) { console.error('chains: an entry without a model or places is left out'); return; }
      var P = c.places.filter(function (p) { return p && !p.off && num(p.lng) && num(p.lat); }); if (P.length) LIST.push({ id: String(c.id), model: c.model, places: P, clear: Array.isArray(c.clear) && c.clear.length > 2 ? c.clear : null, signBox: Array.isArray(c.signBox) ? c.signBox : null }); }); }
  catch (e) { console.error('chains: data/chains.json: ' + (e && e.message || e)); LIST = []; }
  if (!LIST.length) return;
  var leave = [];
  LIST.forEach(function (c) { c.places.forEach(function (p) { p.at = leave.length; if (!p.box) (p.out || [[p.lng, p.lat]]).forEach(function (q) { leave.push(+q[0], +q[1]); }); p.to = leave.length; }); });
  VDM.leaveOut = new Float64Array(leave);

  /* the kit's material, drawing copies: every modelMatrix in the kit's own lines becomes the copy's */
  function inst(m, sign) {
    var DEF = '#define kitIM (modelMatrix*instanceMatrix)\n' + (sign ? 'attribute float aSg;attribute vec2 aSo;\n' : ''), sub = function (s) { s = s.replace(/\bmodelMatrix\b/g, 'kitIM'); return DEF + (sign ? s.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xz+=aSg*aSo;') : s); };
    if (m.isShaderMaterial) { m.vertexShader = sub(m.vertexShader); return m; }
    var obc = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) { obc.call(this, sh, r); sh.vertexShader = sub(sh.vertexShader); };
    m.customProgramCacheKey = function () { return key.call(this) + '-copies' + (sign ? '-sign' : ''); };
    return m;
  }

  var mod = { id: 'chains', chains: LIST, stats: function () { return LIST.map(function (c) { return { id: c.id, model: c.model, state: c.state, standing: c.places.filter(function (p) { return p.on; }).map(function (p) { return p.key; }), meshes: (c.forms || []).map(function (f) { return { mirror: f.mirror, copies: f.list.length, drawn: f.drawn, triangles: f.tris }; }) }; }); },
    init: function (ctx) {
      var self = this; this.ctx = ctx; this.wait = 0; this.boxes = false;
      if (!window.DevKit || !window.VDMModels) { console.error('chains: the kit is not loaded'); LIST.forEach(function (c) { self.fail(c, null); }); return; }
      LIST.forEach(function (c) { c.state = 0; c.places.forEach(function (p) { var w = ctx.geo.toWorld(p.lng, p.lat); p.x = w.x; p.z = w.z; p.kx = w.kx; p.kz = w.kz; p.y = p.box ? 0 : null; p.on = false;
        if (p.box && !(ctx.guideBox && ctx.guideBox.test(w.x, w.z))) { console.error('chains: ' + p.key + ' is marked for the Strip\'s box but stands outside it: left out'); p.dead = true; }
        if (!p.box && ctx.guideBox && ctx.guideBox.test(w.x, w.z)) { console.error('chains: ' + p.key + ' stands in the Strip\'s box without "box": left out'); p.dead = true; } }); });
      var B = []; LIST.forEach(function (c) { c.places.forEach(function (p) { if (p.box && !p.dead) B.push([c, p]); }); });
      if (B.length) { try { if (!VDM.box) throw new Error('modules/devmodels.js is not loaded');
          B.forEach(function (q) { VDM.box.take(ctx, 'chain ' + q[1].key, q[1].out || [[q[1].lng, q[1].lat]], function () { return q[1].on; }); }); VDM.box.cut(ctx, !!ctx.quality.save); this.boxes = true; }
        catch (e) { B.forEach(function (q) { q[1].dead = true; }); console.error('chains: the plain blocks in the Strip\'s box could not be cut out, no copy stands there: ' + (e && e.message || e)); } }
      /* the map's trees keep off each house and its front (before the first tile, so no tile is built twice) */
      LIST.forEach(function (c) { if (c.clear) c.places.forEach(function (p) { if (p.dead || p.box) return; var t = (+p.turn || 0) * Math.PI / 180, C = Math.cos(t), S = Math.sin(t);
        ctx.mask.add(c.clear.map(function (q) { var x = p.mirror ? -q[0] : q[0], g = ctx.geo.toLngLat(p.x + (x * C - q[1] * S) * p.kx, p.z - (x * S + q[1] * C) * p.kz); return [g.lng, g.lat]; }), 'plants'); }); });
      if (ctx.shot) this.release = ctx.hold();
    },
    reach: function () { var b = VDM.buildings && VDM.buildings.uniforms; return b ? b.uFar.value.y : this.ctx.quality.save ? 4500 : 10000; },
    /* no model: the map's own blocks come back. The list the building layer sends along is changed in place, and a speck of a mask makes the
       tiles that already stand without the block be built again */
    fail: function (c, ctx) { c.state = 9; c.places.forEach(function (p) { p.on = false; for (var i = p.at; i < p.to; i++) VDM.leaveOut[i] = NaN;
      if (ctx && !p.box) ctx.mask.add([[p.lng, p.lat], [p.lng + 1e-6, p.lat], [p.lng, p.lat + 1e-6]], 'chain'); }); },
    load: function (c) {
      var self = this, VM = window.VDMModels; c.state = 1;
      function done() { try { if (!VM.has(c.model)) throw new Error('its file does not define it'); self.build(c); c.state = 3; } catch (e) { console.error('chains: ' + c.id + ': model ' + c.model + ': ' + (e && e.message || e)); self.fail(c, self.ctx); } self.ctx.requestFrame(); }
      if (VM.has(c.model)) { done(); return; }
      var s = document.createElement('script'); s.src = HERE + 'models/' + c.model.charAt(0).toLowerCase() + c.model.slice(1) + '.js'; s.onload = done;
      s.onerror = function () { console.error('chains: ' + c.id + ': no file for ' + c.model); self.fail(c, self.ctx); self.ctx.requestFrame(); }; document.head.appendChild(s);
    },
    build: function (c) {
      var self = this, ctx = this.ctx, forms = [];
      [false, true].forEach(function (mir) {
        var P = c.places.filter(function (p) { return !p.dead && !!p.mirror === mir; }); if (!P.length) return;
        var r = window.VDMModels.build(c.model, { id: c.model, name: window.VDMModels.defs[c.model].name || '', status: 'Planned', category: 'Tourism', landmark: true, mirror: mir });
        if (!r) throw new Error('it could not be built'); r.group.updateMatrixWorld(true);
        var f = { mirror: mir, places: P, list: [], drawn: 0, tris: 0, rot: r.rot || 0, meshes: [] };
        [r.body, r.glow].forEach(function (o) { if (!o) return;   // the glow (soft pools of light) only if the model has any: one more call
          var g = o.geometry, sg = o === r.body && c.signBox && P.some(function (p) { return p.sign; }) && self.signOf(g, c.signBox, mir ? -1 : 1, P.length), m = new T.InstancedMesh(g, inst(o.material, sg), P.length), bs = g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere);
          m.name = 'chain:' + c.id + (mir ? ':mirrored' : '') + (o === r.glow ? ':glow' : ''); m.count = 0; m.visible = false; m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = o.renderOrder; m.userData.noPick = true;
          if (o === r.body) m.userData.casts = true;   // like the map's own low blocks: in the close shadow map, not in the middle one (the far form paints that shadow)
          m.userData.own = o.matrixWorld.clone(); m.userData.ball = bs.clone(); m.userData.ball.applyMatrix4(o.matrixWorld); m.onBeforeRender = self.view(f, m); m.raycast = function () {};
          ctx.scene.add(m); f.meshes.push(m); if (ctx.quality.save) window.VX.freeObj(m); });
        forms.push(f); });
      c.forms = forms; c.dirty = true;
    },
    /* mark the corners of the tall sign (1) and keep room for each copy's own move (x east, z south in the model's frame) */
    signOf: function (g, B, s, n) {
      var P = g.attributes.position.array, a = new Float32Array(P.length / 3), some = false;
      for (var i = 0; i < a.length; i++) { var x = P[3 * i] * s, z = P[3 * i + 1], y = -P[3 * i + 2]; for (var k = 0; k < B.length; k++) { var b = B[k]; if (x > b[0] && x < b[1] && y > b[2] && y < b[3] && z > b[4] && z < b[5]) { a[i] = 1; some = true; break; } } }
      if (!some) { console.warn('chains: signBox holds nothing of the model: the signs stay where the model has them'); return false; }
      g.setAttribute('aSg', new T.BufferAttribute(a, 1)); var o = new T.InstancedBufferAttribute(new Float32Array(2 * n), 2); o.setUsage(T.DynamicDrawUsage); g.setAttribute('aSo', o); return true;
    },
    /* which copies this camera sees (the eye's or the sun's): the copies are sorted by distance from the eye, those past the last one in view
       are left out. The kit's own rule for small parts far away is kept, by the nearest copy in view */
    view: function (f, m) {
      var fr = new T.Frustum(), pm = new T.Matrix4(), s = new T.Sphere(), e = new T.Vector3(), g = m.geometry, L = g.userData.lod, K = window.DevKit;
      return function (rend, scene, cam) {
        fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); e.setFromMatrixPosition(cam.matrixWorld);
        var last = -1, near = 1e9, B = m.userData.ball, R = B.radius + B.center.length();
        for (var i = 0; i < f.list.length; i++) { var p = f.list[i]; s.center.set(p.x, p.y, p.z); s.radius = R; if (!fr.intersectsSphere(s)) continue; last = i; near = Math.min(near, e.distanceTo(s.center) - R); }
        m.count = last + 1; if (L && last >= 0) { near = Math.max(0, near) / (K.lod.scale || 1); g.drawRange.count = (near > K.lod.mid || cam.userData.lod0) ? L[0] : near > K.lod.near ? L[1] : L[2]; }
        if (cam === VDM.ctx.camera) { f.drawn = m.count; f.tris = m.count * (L && last >= 0 ? g.drawRange.count : g.index.count) / 3; }
      };
    },
    /* the ground at a place: the mean of its middle and four points 9 m out (a level floor on a lot that falls a little), 0.1 m up as every model */
    seat: function (p) {
      var self = this, ctx = this.ctx, d = 9, P = [[0, 0], [d, d], [d, -d], [-d, d], [-d, -d]].map(function (q) { var g = ctx.geo.toLngLat(p.x + q[0], p.z + q[1]); return ctx.ground.heightAt(g.lng, g.lat); });
      p.asked = true; this.wait++;
      Promise.all(P).then(function (h) { var y = h.reduce(function (a, b) { return a + b; }, 0) / h.length; if (isFinite(y)) p.y = y + 0.1; else p.asked = false; }).catch(function () { p.asked = false; }).then(function () { self.wait--; ctx.requestFrame(); });
    },
    /* write the copies that stand, nearest first */
    write: function (c, E) {
      var M = new T.Matrix4(), S = new T.Matrix4(), O = new T.Matrix4();
      c.dirty = false; c.ex = E.x; c.ez = E.z;
      c.forms.forEach(function (f) {
        f.list = f.places.filter(function (p) { return p.on; }).sort(function (a, b) { return Math.hypot(a.x - E.x, a.z - E.z) - Math.hypot(b.x - E.x, b.z - E.z); });
        var a = f.list[0]; f.meshes.forEach(function (m) { m.visible = !!a; if (!a) return; var so = m.geometry.attributes.aSo;
          m.matrix.makeTranslation(a.x, a.y, a.z); m.matrixWorld.copy(m.matrix); m.matrixWorldNeedsUpdate = true;
          for (var i = 0; i < f.list.length; i++) { var p = f.list[i];
            M.makeTranslation(p.x - a.x, p.y - a.y, p.z - a.z).multiply(S.makeScale(p.kx, 1, p.kz)).multiply(O.makeRotationY(((+p.turn || 0) + f.rot) * Math.PI / 180)).multiply(m.userData.own); m.setMatrixAt(i, M);
            if (so) so.setXY(i, p.sign ? p.sign[0] * (f.mirror ? -1 : 1) : 0, p.sign ? -p.sign[1] : 0); }
          if (so) so.needsUpdate = true;
          m.instanceMatrix.needsUpdate = true; }); });
    },
    frame: function (ctx) {
      var E = ctx.view.eye, R = this.reach(), ey = Math.max(0, E.y), busy = this.wait > 0;
      for (var i = 0; i < LIST.length; i++) { var c = LIST[i], changed = false; if (c.state === 9) continue;
        for (var j = 0; j < c.places.length; j++) { var p = c.places[j]; if (p.dead) continue;
          var d = Math.hypot(p.x - E.x, p.z - E.z, ey);
          if (d < R * 1.2) { if (c.state === 0) this.load(c); if (p.y === null && !p.asked) this.seat(p); }
          if (d < R && (c.state === 1 || p.y === null)) busy = true;
          var on = c.state === 3 && p.y !== null && d < (p.on ? R * 1.03 : R); if (on !== p.on) { p.on = on; changed = true; } }
        if (c.state === 3 && (changed || c.dirty || Math.hypot(E.x - c.ex, E.z - c.ez) > 300)) { this.write(c, E); if (changed && ctx.sunDirty) ctx.sunDirty(); ctx.requestFrame(); } }
      if (this.boxes) VDM.box.swap(ctx);   // the plain block in the Strip's box goes in the very frame its copy comes
      if (this.release && !busy && !this.wait) { var rel = this.release; this.release = null; setTimeout(rel, 120); }
    } };
  VDM.use(mod); VDM.chains = mod;
})();
