/* Landmark: the power house at the foot of Hoover Dam: the middle block against the wall and the two long wings on both sides of the river.
   Not a project: no dot, no card. Sources and every figure with its error: models/notes-zip-w27.md (2026-12-23).
   - Plan: the river side of both wings as our own map draws it (open map data), read from our page on 2026-12-23; the middle block, the quay and the Arizona wing's end from two photographs of 22 September 2017 with fitted cameras (good to about 2 to 3 m).
   - Heights and windows of the Arizona wing and the middle block from the same photographs. The whole building stands 12 m HIGHER against the wall than in life, because the river in the height data lies about 24 m higher than the water in the photographs; its own proportions are kept.
   - ASSUMED: the Nevada wing repeats the Arizona wing (photographs of 2005 and 2010 show it from far off: the same white roof, dark row and quay); the exact number and places of the transformers; the steel frames on the roofs in a simple rhythm.
   Needs the cut in the ground. NOT draped; the place point is over the flat river (ground -234.2). */
(function () {
'use strict';
VDMModels.define('L-hoover-power', {
  name: 'Hoover Dam, the power house',
  category: 'Tourism',
  lng: -114.740203, lat: 36.014073,
  clear: 0, rot: 0, drape: false,
  note: 'River side of the wings from the open map; the rest from two aerial photographs of 22 September 2017 (Wikimedia Commons) with fitted cameras, good to about 2 to 3 m. It stands 12 m higher against the wall than in life, because our river lies higher. ' +
    'ASSUMED: the Nevada wing repeats the Arizona wing; transformers and roof steel are a simple rhythm.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#958b78', glass: '#2c3234', coat: .3, light: '#ffe6c4' } });
    var P = function (h, k) { return R.L.paint(h, k == null ? .01 : k); }, D = Math.PI / 180, i;
    var AX = -225, AY = -225, AZ = -234.1;
    var WATER = true;   // the map's own river color stops halfway up the wings, so the water between them is laid here, with the river's own look; false: off
    var CX = -60.3, CY = -77.8, RD = 131.9, ZC = -71.7, ZF = -212, FX = -89.9, FY = -110.9, RF = 89.7, PW = 2.27;   // the wall's face, as in l-hoover-dam.js
    var ZM = -200, ZW = -203.4, ZQ = -229.5, ZB = -239;      // tops of the middle block and the wings, the quay, the lowest edge (under the water)
    var WALLC = P('#938870'), WING = P('#8b806b'), WINGD = P('#7b7160'), BAND = P('#9c927d'), COPE = P('#9a8a6e'), ROOF = P('#939087'), ROOF2 = P('#8c8980'), SLOT = P('#35332f'), QUAY = P('#857a66'), QUAYW = P('#7d725f'), DEEP = P('#3b362f'), STEEL = P('#74777a'), BOXW = P('#96968f'), BOXG = P('#7d807d'), HOUSE = P('#8f8673'), DOOR = P('#5d5546'), LEDGE = P('#7a705d'), CURB = P('#a09683');
    function poly(p, L, o) { R.facePoly(p.map(function (q) { return [[q[0] - AX, q[1] - AY], q[2] - AZ]; }), L, o); }
    function loc(r) { return r.map(function (p) { return [p[0] - AX, p[1] - AY]; }); }
    function deck(r, z, L) { R.cap(K.orient(loc(r), true), [], z - AZ, L); }
    function flat(r, z, L) { R.asRoof(function () { deck(r, z, L); }); }
    function wall(a, b, z0, z1, L, n) { poly([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], L, { toward: [n[0], n[1], 0] }); }
    function on(r, a) { return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
    function foot(a) { var ux = Math.cos(a), uy = Math.sin(a), dx = CX - FX, dy = CY - FY, b = dx * ux + dy * uy, c = dx * dx + dy * dy - RF * RF; return -b + Math.sqrt(Math.max(0, b * b - c)); }
    function face(a, z) { return RD - (RD - foot(a)) * Math.pow(Math.max(0, ZC - z) / (ZC - ZF), PW); }

    /* ---- a line on the ground with a front: u along it, o out of it ---- */
    function F(a, b, sg) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1] * sg, d[0] * sg], f = function (u, o) { return [a[0] + d[0] * u + n[0] * (o || 0), a[1] + d[1] * u + n[1] * (o || 0)]; }; f.L = l; f.d = d; f.n = n; f.rot = Math.atan2(d[1], d[0]); return f; }
    function pane(f, u, w, z0, z1, o, L) { wall(f(u - w / 2, o), f(u + w / 2, o), z0, z1, L, f.n); }
    function box(f, u, o, w, d, h, L, T) { var c = f(u, o); R.box(c[0] - AX, c[1] - AY, ZQ - AZ, w, d, h, f.rot, L, T); }

    /* ---- the middle block: its roof runs back to the wall, its front looks down the river ---- */
    var front = F([-14.1, -127.6], [-98.9, -44.1], 1), e, arc = [];
    for (i = 0; i <= 16; i++) { e = (108 - i * 8.2) * D; arc.push(on(face(e, ZM - 1) + 1.5, e)); }
    flat([front(0), front(front.L)].concat(arc), ZM - 1.1, ROOF);
    wall(front(0), front(front.L), ZB, ZM, WALLC, front.n);
    function cope(f, w, z) { R.asRoof(function () { poly([f(0, 0), f(f.L, 0), f(f.L, -w), f(0, -w)].map(function (p) { return [p[0], p[1], z]; }), COPE, { toward: [0, 0, 1] }); }); wall(f(0, -w), f(f.L, -w), z - 1.1, z, COPE, [-f.n[0], -f.n[1]]); }
    cope(front, 2.2, ZM); pane(front, front.L / 2, front.L, ZM - 4.4, ZM - 3.9, .25, LEDGE); pane(front, front.L / 2, front.L, ZM - .9, ZM - .05, .2, BAND);
    // five tall windows, a small one under each, the big door
    [52.2, 58.9, 65.3, 71.7, 78.4].forEach(function (u) { pane(front, u, 2.7, ZM - 24.2, ZM - 9.2, .08, BAND); pane(front, u, 1.9, ZM - 23.6, ZM - 9.7, .16, SLOT); [-1, 0, 1].forEach(function (q) { pane(front, u, 1.9, ZM - 16.6 + q * 4.6, ZM - 16.3 + q * 4.6, .22, BOXG); }); pane(front, u, 1, ZM - 28.5, ZM - 27.4, .16, SLOT); });
    pane(front, 45.6, 3.6, ZQ, ZQ + 5, .16, DOOR); pane(front, 83.4, 3, ZQ, ZQ + 4, .16, DOOR);
    // the ledge in front of it and the wall down into the water
    deck([front(38, 0), front(88, 0), front(88, 3), front(38, 3)], ZQ, QUAY); wall(front(38, 3), front(88, 3), ZB, ZQ, QUAYW, front.n);

    /* ---- the two wings; f: the river side from the middle block to the far end, back: the rock side from the far end on ---- */
    function wing(f, back) { var m, u;
      flat([f(0), f(f.L)].concat(back), ZW - 1, ROOF2);
      wall(f(0), f(f.L), ZQ - .2, ZW, WING, f.n); wall(f(f.L), back[0], ZB, ZW, WING, f.d);
      for (m = 0; m < back.length - 1; m++) { var a = back[m], b = back[m + 1], nn = [b[1] - a[1], a[0] - b[0]], s = nn[0] * f.n[0] + nn[1] * f.n[1] > 0 ? -1 : 1; wall(a, b, ZB, ZW - 1, WINGD, [nn[0] * s, nn[1] * s]); }
      cope(f, 1.4, ZW); pane(f, f.L / 2, f.L, ZW - 1.5, ZW - .1, .15, BAND);
      // the row of tall dark windows, one bay every 13.4 m, with a flat pier between
      for (u = 17.6; u < f.L - 4; u += 13.4) { pane(f, u, 1.7, ZW - 14.6, ZW - 2, .1, SLOT); pane(f, u - 6.7, .7, ZQ, ZW - 1.5, .12, WINGD); }
      // the quay on its piers, with dark openings between them
      deck([f(0, 0), f(f.L, 0), f(f.L, 9), f(0, 9)], ZQ, QUAY); wall(f(0, 9), f(f.L, 9), ZB, ZQ, QUAYW, f.n); deck([f(0, 8.2), f(f.L, 8.2), f(f.L, 8.7), f(0, 8.7)], ZQ + .06, CURB);
      for (u = 13; u < f.L - 2; u += 6.7) pane(f, u, 4.6, ZB, ZQ - 1.6, 9.06, DEEP);
      // transformers in a simple rhythm along the foot of the wall, and two switch houses
      box(f, 9, 3, 10, 5, 6.4, HOUSE, BAND); box(f, 64, 3, 13.4, 5, 6.6, HOUSE, BAND);
      for (u = 24.3; u < f.L - 8; u += 13.4) { if (Math.abs(u - 64) < 9) continue; [-3.6, 0, 3.6].forEach(function (x) { box(f, u + x, 2.6, 2.3, 3, 3.6, BOXG, BOXW); }); [-5.4, 5.4].forEach(function (x) { box(f, u + x, 2.4, .5, 4.4, 5.4, HOUSE, BAND); }); }
      // steel frames on the roof: posts and beams, no wires
      function rod(p, z0, q, z1, w) { R.member([p[0] - AX, p[1] - AY, z0 - AZ], [q[0] - AX, q[1] - AY, z1 - AZ], w, w, STEEL); }
      for (u = 24.3; u < f.L - 6; u += 13.4) { var a1 = f(u, -3), b1 = f(u, -13); rod(a1, ZW - 1, a1, ZW + 5.4, .34); rod(b1, ZW - 1, b1, ZW + 5.4, .34); rod(a1, ZW + 5.4, b1, ZW + 5.4, .4); }
      [-3, -13].forEach(function (o) { rod(f(24.3, o), ZW + 4.4, f(f.L - 10, o), ZW + 4.4, .26); }); }
    wing(F([-40.4, -101.1], [-165.5, -234.6], -1), [[-147, -254.8], [-137, -263], [-112, -234], [-92, -202.5], [-59, -179.5], [-11, -130.5]]);
    wing(F([-76.5, -65], [-219.2, -173], 1), [[-242.8, -145.1], [-197, -91], [-161, -70], [-129, -46], [-107, -30], [-82, -9], [-74, -14]]);
    // the paved places at the far ends of the wings
    [[[-172.1, -228.4], [-191.5, -239], [-190.8, -256], [-184, -263], [-166, -266], [-147, -254.8], [-165.5, -234.6]], [[-213.8, -180.2], [-229, -192], [-238, -186], [-252, -168], [-242.8, -145.1], [-219.2, -173]]].forEach(function (r) { r = K.orient(r, true); deck(r, ZQ, QUAY); R.walls(loc(r), ZB - AZ, ZQ - AZ, QUAYW, 0); });
    [F([-165.5, -234.6], [-147, -254.8], -1), F([-219.2, -173], [-242.8, -145.1], 1)].forEach(function (f) { pane(f, 9, 5, ZQ, ZQ + 5, .15, DOOR); });

// the water from the middle block out to where the river's own bed lies lower than ours; its far edge dips under the river's surface
    var WF = [[-24, -117], [-90, -52], [-243, -159], [-256, -179], [-250, -214], [-258, -240], [-240, -247], [-215, -250], [-205, -262], [-205, -275], [-215, -290], [-225, -300], [-235, -315], [-245, -337], [-236, -338], [-194, -284], [-168, -272], [-138, -265]],
      SK = [[-262, -262], [-241, -264], [-223, -266], [-219, -271], [-219, -278], [-227, -286], [-238, -296], [-248, -312], [-258, -336]], ZWF = -233.7, tr = [], mesh = null;
    if (WATER) { WF = K.orient(WF, true); K.triangulate(WF, []).forEach(function (t) { tr.push(t.map(function (n) { return typeof n === 'number' ? [WF[n][0], WF[n][1], ZWF] : [n[0], n[1], ZWF]; })); });
      var ED = [[-258, -240], [-240, -247], [-215, -250], [-205, -262], [-205, -275], [-215, -290], [-225, -300], [-235, -315], [-245, -337]]; for (i = 0; i < 8; i++) { var q0 = [ED[i][0], ED[i][1], ZWF], q1 = [ED[i + 1][0], ED[i + 1][1], ZWF], q2 = [SK[i + 1][0], SK[i + 1][1], -237.2], q3 = [SK[i][0], SK[i][1], -237.2]; tr.push([q0, q1, q2], [q0, q2, q3]); }
      var FW = window.VDM && VDM.ctx && VDM.ctx.farview && VDM.ctx.farview.water, pos = [];
      if (FW && FW.material) { tr.forEach(function (t) { var u = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]); (u > 0 ? t : [t[0], t[2], t[1]]).forEach(function (v) { pos.push(v[0] - AX, v[2] - AZ, -(v[1] - AY)); }); });
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox(); mesh = new THREE.Mesh(g, FW.material({ deep: .9, bank: [.1, .085, .07] })); mesh.name = 'hoover-water'; }
      else { var WL = P('#232a46', .02); tr.forEach(function (t) { poly(t, WL, { toward: [0, 0, 1] }); }); } }


    var res = R.finish();
    res.masks = [[-168.4, -107.6, -159.4, -97.6], [-98.9, -189.6, -84.8, -180.6]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(function (p) { return [p[0] - AX, p[1] - AY]; }); });   // small boxes around the middles of the map's own houses that are replaced here; none holds a point of the ground grid
    res.plants = [];
    if (mesh) res.group.add(mesh);
    return res;
  }
});
})();
