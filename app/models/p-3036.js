/* Laughlin Lagoon Marina and Recreation Project (id 3036), Tourism, Planned. Picture: _photos/3036/hero.jpg (an aerial plan
   over a satellite view: a lagoon on the Nevada bank of the Colorado River with older docks along its north shore, and the new
   marina drawn in its south part: one long main dock parallel to the river, four long covered slips with white roofs hanging
   from it toward the river bank at its west end, about a dozen open finger docks full of boats to the east, an island of
   scrub north of the docks).
   GRADE A: built from that plan of THIS design. Research 2026-12-22 found no newer design: Clark County's Laughlin Town
   Advisory Board minutes of 2025-02-11 list a "State of Nevada Laughlin Lagoon Boat Slip project" and a "Laughlin Lagoon
   River Park proposed project" handout (search summary of files.clarkcountynv.gov; the county's file server did not answer
   our reader); Nevada State Parks closed the Big Bend launch from 2026-04-06 for lagoon dredging
   (https://parks.nv.gov/news/boat-launch-closure-at-big-bend-of-the-colorado-state-recreation-area-for-lagoon-dredging-project).
   Drawn in the marina's own frame (the main dock along x); rot and offset stand it on the real lagoon. drape is off: the
   docks float level on the water. */
(function () {
  var ROT = 24.3, OFF = [135.5, -195.7];
  /* the lagoon, traced from the terrain tiles (the lagoon bed lies at the river's level, about 150 m, inside banks of 152 to
     157 m; it is not in the map's water) in map metres from the record's point, east and north */
  var LAGOON = [[-110, 30], [60, 42], [180, 40], [285, 36], [420, 10], [560, -12], [660, -40], [700, -190], [660, -228], [585, -272],
    [520, -300], [450, -326], [398, -352], [348, -377], [318, -402], [270, -428], [218, -452], [150, -477], [98, -502], [72, -527],
    [46, -552], [20, -576], [-28, -602], [-58, -628], [-108, -652], [-175, -640], [-185, -450], [-150, -300], [-110, -180], [-115, -20]];   // carried a little into the banks: the land meets the water where it rises above it
  function toLocal(p) { var a = -ROT * Math.PI / 180, x = p[0] - OFF[0], y = p[1] - OFF[1]; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }

  VDMModels.define('3036', {
    name: 'Laughlin Lagoon Marina and Recreation Project',
    archetype: 'marina (docks on the water)',
    status: 'Planned',
    clear: 0,
    rot: 24.3,
    offset: [135.5, -195.7],
    drape: false,
    note: 'Grade A. Built from the aerial plan, on the real lagoon. The lagoon outline is traced from the terrain tiles (its bed lies at ' +
      'the river\'s level inside higher banks; the map has no water there), so the model draws the lagoon\'s water itself and ' +
      'stands level at the water. The plan is lined up with the lagoon and the river: the main dock runs parallel to the river ' +
      'bank, about 465 m long, with four covered slips about 27 x 120 m with white gabled metal roofs at its west end reaching ' +
      'toward the bank, twelve open finger docks about 100 m long and 20 m apart full of boats to the east, a single dock at ' +
      'the far west, the scrub island north of the docks, lamps along the main dock, a small dock office and a gangway. Scale ' +
      'read from the houses across the river in the picture (about 1.75 m a pixel): all sizes approximate. Planned: a dashed outline round the docks, lying on the water (drawn by us, not surveyed).',
    build: function (K, info) {
      var R = K.begin(info, { color: '#fff2e0', material: 'precast' });
      var PI = Math.PI, W0 = 1.4, fy = W0 + .55;                       // water surface and dock deck above the model's base
      var Ldeck = R.L.mat('#b9b0a0'), Lside = R.L.mat('#d6d2ca'), Lhull = R.L.mat('#eeeeea'), Lcab = R.L.mat('#e2e2de');
      var Lroof = R.L.tile('#dcdedf', 1, .02), Lpost = R.L.mat('paintedSteel'), Lpontoon = R.L.mat('#8c8a86');

      /* ---- the lagoon water: its own surface, dark and mirroring the sky like the river; drawn only inside the traced outline ---- */
      var lag = K.orient(LAGOON.map(toLocal), true), isl = [];
      for (var ii = 0; ii < 30; ii++) { var aa = ii / 30 * 2 * PI, ex = 46 + 3 * Math.sin(aa * 3), ey = 29 + 2 * Math.cos(aa * 2), ca = Math.cos(28 * PI / 180), sa = Math.sin(28 * PI / 180);
        isl.push(toLocal([430 + Math.cos(aa) * ex * ca - Math.sin(aa) * ey * sa, -58 + Math.cos(aa) * ex * sa + Math.sin(aa) * ey * ca])); }
      isl = K.orient(isl, false);
      R._lagoon = { ring: lag, hole: isl, y: W0 };

      /* a floating dock: deck on pontoons from a to b, width w */
      function dock(a, b, w) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), rot = Math.atan2(dy, dx), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        R.box(m[0], m[1], fy - .22, l, w, .22, rot, Lside, Ldeck); R.box(m[0], m[1], W0 - .15, l, w * .8, fy - .22 - W0 + .15, rot, Lpontoon, null, true); }
      /* a moored boat: white hull with a pointed bow, a cabin with dark glass; heading rot, length len */
      function boat(x, y, rot, len) { var c = Math.cos(rot), s = Math.sin(rot), w = len * .34, P = function (u, v) { return [x + u * c - v * s, y + u * s + v * c]; };
        R.box(x - c * len * .1, y - s * len * .1, W0 - .2, len * .8, w, .95, rot, Lhull, R.L.mat('#f2f1ec'));
        var cv = R.rand(); if (cv < .35) R.box(x - c * len * .25, y - s * len * .25, W0 + .75, len * .3, w * .8, .5, rot, R.L.mat(cv < .18 ? '#24466e' : '#2f6f78'), R.L.mat(cv < .18 ? '#24466e' : '#2f6f78'));   // canvas covers
        R.facePoly([[P(len * .3, -w / 2), W0 + .75], [P(len * .5, 0), W0 + .85], [P(len * .3, w / 2), W0 + .75]], Lhull, { toward: [0, 0, 1] });
        if (len > 8) { R.box(x - c * len * .05, y - s * len * .05, W0 + .75, len * .32, w * .7, 1.1, rot, R.facade('glass', { H: 1.2, lit: 0, albedo: '#2a3038' }), Lcab); } }

      /* ---- the main dock, its lamps, the gangway and the dock office at the west end ---- */
      var A = [-232, 40], B = [232, 70], ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
      var on = function (x) { return A[1] + (x - A[0]) * Math.tan(ang); };
      dock(A, B, 4.2);
      R.along([A, B], 30).forEach(function (p) { R.member([p.x, p.y + 1.6, fy], [p.x, p.y + 1.6, fy + 4.5], .14, .14, R.L.mat('#55565a'));
        R.box(p.x, p.y + 1.6, fy + 4.4, .5, .5, .25, 0, R.L.light('#ffe6c4', 1.8), R.L.mat('#2a2a2c')); R.glow(p.x, p.y, W0 + .2, 9, 7, ang, '#ffd9aa', .08); });
      dock([-232, 40], [-262, 84], 2.6);
      R.box(-244, 46, fy, 10, 6, 3.4, ang, R.facade('stone', { H: 3.6, lit: .5, albedo: '#e2ddd2' }), R.L.tile('#b8bcc0', 1, .02));

      /* ---- four covered slips at the west end: white gabled metal roofs on posts, boats inside ---- */
      [-172, -127, -82, -37].forEach(function (x) {
        var y0 = on(x) - 2, y1 = y0 - 120, cy = (y0 + y1) / 2;
        dock([x, y0], [x, y1], 3.2);
        for (var k = 0; k < 2; k++) for (var j = 0; j < 9; j++) { var bx = x + (k ? 1 : -1) * 6.5, by = y0 - 8 - j * 12.4;
          if (j % 3) dock([x + (k ? 1.6 : -1.6), by + 6.2], [x + (k ? 12.5 : -12.5), by + 6.2], 1.1);
          if (R.rand() < .8) boat(bx, by, k ? 0 : PI, 9 + R.rand() * 3); }
        R.along([[x - 13, y0], [x - 13, y1]], 15, { start: 0 }).concat(R.along([[x + 13, y0], [x + 13, y1]], 15, { start: 0 })).forEach(function (p) {
          R.member([p.x, p.y, W0], [p.x, p.y, fy + 5.2], .3, .3, Lpost); });
        R.gable(x, cy, 121, 28, PI / 2, fy + 5.2, 1.6, Lroof);
        R.facePoly([[[x - 14, y0 + .5], fy + 5.2], [[x + 14, y0 + .5], fy + 5.2], [[x + 14, y1 - .5], fy + 5.2], [[x - 14, y1 - .5], fy + 5.2]], R.L.mat('#c8ccd0'), { down: true });
      });

      /* ---- the open finger docks to the east, full of boats ---- */
      for (var i = 0; i < 12; i++) {
        var x = 2 + i * 19.5, y0 = on(x) - 2, y1 = i > 8 ? y0 - 60 : y0 - 100;
        dock([x, y0], [x, y1], 2.6);
        R.along([[x, y0 - 6], [x, y1 + 4]], 7.5).forEach(function (p, n) {
          [-1, 1].forEach(function (sd) { if (R.rand() < .78) boat(x + sd * 5.6, p.y, sd > 0 ? 0 : PI, 6.5 + R.rand() * 4); });
          if (n % 2 === 0) R.box(x - 1.4, p.y, fy, .3, .3, .8, 0, Lpost, R.L.light('#ffe2bc', .9)); });
      }
      dock([-217, on(-217) - 2], [-217, -84], 2.6);
      for (var y = on(-217) - 8; y > -80; y -= 8) [-1, 1].forEach(function (sd) { if (R.rand() < .7) boat(-217 + sd * 5.2, y, sd > 0 ? 0 : PI, 7 + R.rand() * 3); });

      /* ---- the scrub island (low brush on bare earth, a few small trees) ---- */
      var ib = K.centroid(isl);
      R.cap(K.orient(isl, true), [], W0 + .35, R.L.grass('#7a6248'));   // red-brown scrub, as the aerial shows
      R.walls(K.orient(isl, true), W0 - .2, W0 + .35, R.L.mat('#8a7a62'), W0 - .2);
      for (ii = 0; ii < 34; ii++) { var ra = R.rand() * 2 * PI, rr = Math.sqrt(R.rand()) * .85; R.tree(ib[0] + Math.cos(ra) * rr * 40, ib[1] + Math.sin(ra) * rr * 24, { h: 2.5 + R.rand() * 3, y0: W0 + .35, color: R.rand() < .5 ? '#6a5a3c' : '#8a6e4a' }); }

      /* the outline: round the docks themselves, about 13 m outside them, a point every 12 m. It lies on the water: the kit draws an
         outline at the model's base, which here is under the lagoon's surface (that is why half of it was missing). */
      var round = [[-246, 53], [244, 85], [244, -8], [170, -8], [170, -52], [-14, -64], [-14, -84], [-234, -98]], ring = [], v0 = R.M.p.length, g0 = R.G.p.length, vi;
      round.forEach(function (a, i) { var b = round[(i + 1) % round.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12); for (var t = 0; t < n; t++) ring.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]); });
      R.site(K.orient(ring, true), { pad: false });
      for (vi = v0 + 1; vi < R.M.p.length; vi += 3) R.M.p[vi] = W0 + .35;
      for (vi = g0 + 1; vi < R.G.p.length; vi += 3) R.G.p[vi] = W0 + .33;
      var res = R.finish(), water = lagoonMesh(K, R._lagoon);
      res.group.add(water);
      res.masks = [lag.map(function (p) { return [p[0], p[1]]; })];   // the whole lagoon: plants, lots and the city keep off the water
      /* the path along the levee between the lagoon and the river (the light line on the bank in the plan): gravel, a separate
         strip laid on the real ground below (it follows the land, the docks do not) */
      var SEb = LAGOON.slice(9, 25), path = [];
      SEb.forEach(function (p, i) { var a = SEb[Math.max(0, i - 1)], b = SEb[Math.min(SEb.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
        path.push(toLocal([p[0] - dy / l * 16, p[1] + dx / l * 16])); });
      var pv = [], hw = 2.6;
      for (var pi = 0; pi < path.length - 1; pi++) { var p0 = path[pi], p1 = path[pi + 1], ddx = p1[0] - p0[0], ddy = p1[1] - p0[1], ll = Math.hypot(ddx, ddy) || 1, nx = -ddy / ll * hw, ny = ddx / ll * hw;
        var n = Math.max(1, Math.round(ll / 6));
        for (var sgm = 0; sgm < n; sgm++) { var t0 = sgm / n, t1 = (sgm + 1) / n, A0 = [p0[0] + ddx * t0, p0[1] + ddy * t0], A1 = [p0[0] + ddx * t1, p0[1] + ddy * t1];
          var q = [[A0[0] + nx, A0[1] + ny], [A1[0] + nx, A1[1] + ny], [A1[0] - nx, A1[1] - ny], [A0[0] - nx, A0[1] - ny]];
          [[0, 2, 1], [0, 3, 2]].forEach(function (tr) { tr.forEach(function (k) { pv.push(q[k][0], 0, -q[k][1]); }); }); } }
      var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pv, 3)); pg.computeVertexNormals();
      var pathMesh = new THREE.Mesh(pg, new THREE.MeshLambertMaterial({ color: new THREE.Color('#9a8a70') })); pathMesh.name = 'levee-path'; pathMesh.userData.noLevel = true;
      res.group.add(pathMesh);
      /* Level in true elevation. The scene draws the ground as height above a smooth regional floor (ctx.ground.base), and
         that floor tilts by several metres across this lagoon, so a model level in scene units would float at one end and
         sink at the other. Once the terrain is in, every vertex is moved by the floor's change from the model's centre: the
         water and the docks are then level in metres above sea level, at the lagoon bed's height, as real water is. */
      var done = false;
      water.onBeforeRender = function () {
        if (done) return; var V = window.VDM && VDM.ctx, G = V && V.ground; if (!G || !G.base || !V.geo || !V.geo.toLngLat) { done = true; return; }
        res.group.updateMatrixWorld(true); var T = THREE, w = new T.Vector3().setFromMatrixPosition(res.group.matrixWorld); if (Math.abs(w.y) < 1e-6) return;   // not seated yet
        var c = V.geo.toLngLat(w.x, w.z), b0 = G.base(c.lng, c.lat); if (!(b0 > 0) || b0 === 600) return; done = true;
        /* the water stands at a fixed height above sea level (the lagoon bed's 150.1 m in the elevation data, plus 1.5 m), not at
           the ground under the model's centre, so it does not change when the docks are moved */
        var lift = (151.6 - b0) - (w.y + R._lagoon.y);
        var v = new T.Vector3();
        res.group.traverse(function (o) { var P = o.isMesh && o.geometry && o.geometry.attributes.position; if (!P) return; var inv = new T.Matrix4().copy(o.matrixWorld).invert();
          for (var k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld); var g = V.geo.toLngLat(v.x, v.z);
            if (o.userData.noLevel) v.y = G.height(v.x, v.z) + .6; else v.y += lift - (G.base(g.lng, g.lat) - b0); v.applyMatrix4(inv); P.setXYZ(k, v.x, v.y, v.z); }
          P.needsUpdate = true; o.geometry.computeBoundingSphere(); });
        if (V.sunDirty) V.sunDirty(); if (V.requestFrame) V.requestFrame();
      };
      return res;
    }
  });

  /* the lagoon's water: a level sheet inside the outline (with the island as a hole), dark, mirroring the sky with a faint ripple
     and Fresnel, fogged and tone mapped like the scene's own water */
  function lagoonMesh(K, L) {
    var T = THREE, pos = [], tris = K.triangulate(L.ring, [L.hole]);
    tris.forEach(function (t) { t.forEach(function (p) { pos.push(p[0], L.y, -p[1]); }); });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
    // every triangle must face up (counter-clockwise seen from above)
    var P = g.attributes.position.array; for (var i = 0; i < P.length; i += 9) { var ax = P[i + 3] - P[i], az = P[i + 5] - P[i + 2], bx = P[i + 6] - P[i], bz = P[i + 8] - P[i + 2];
      if (az * bx - ax * bz < 0) { for (var k = 0; k < 3; k++) { var tmp = P[i + 3 + k]; P[i + 3 + k] = P[i + 6 + k]; P[i + 6 + k] = tmp; } } }
    var VX = window.VX, sky = VX && VX.sky && VX.sky.glsl && /vec3\s+skyRefl\s*\(/.test(VX.sky.glsl) ? VX.sky.glsl : 'vec3 skyRefl(vec3 d){return mix(vec3(.05,.07,.14),vec3(.25,.33,.55),clamp(d.y*2.,0.,1.));}';
    var m = new T.ShaderMaterial({
      uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { uTime: { value: 0 } }]), fog: true, side: T.FrontSide,
      vertexShader: '#include <fog_pars_vertex>\nvarying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: '#include <fog_pars_fragment>\n' + sky + '\nvarying vec3 vW;uniform float uTime;' +
        'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
        'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}' +
        'void main(){vec3 V=normalize(cameraPosition-vW);vec2 p=vW.xz;float fw=length(fwidth(p));' +
        'float rx=(n2(p/6.+uTime*.1)-.5)*.05*(1.-smoothstep(1.,10.,fw)),rz=(n2(p/5.3-uTime*.08+7.)-.5)*.05*(1.-smoothstep(1.,10.,fw));' +
        'vec3 Rf=reflect(-V,normalize(vec3(rx,1.,rz)));float fr=.06+.94*pow(1.-max(V.y,0.),5.);' +
        'vec3 c=vec3(.008,.02,.035)+skyRefl(vec3(Rf.x,max(Rf.y,.01),Rf.z))*(.3+.7*fr)*.5;' +
        'gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n}'
    });
    var FW = window.VDM && VDM.ctx && VDM.ctx.farview && VDM.ctx.farview.water;
    if (FW && FW.material) m = FW.material({ deep: .9, bank: [0.2, 0.165, 0.13] });   // the map's own water look (the river's): one water with the river
    var mesh = new T.Mesh(g, m); mesh.name = 'lagoon-water'; mesh.renderOrder = -1; 
    return mesh;
  }
})();
