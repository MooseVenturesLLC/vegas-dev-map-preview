/* Landmark: Boyd Gaming's headquarters, 6465 South Rainbow Boulevard, zip code 89118. Not a project: no dot, no card.
   Sources and every figure: models/notes-zip-w5.md (2026-12-23).
   - Outline: the open map data (OpenFreeMap tile, OpenStreetMap data), a stepped block of about 79 by 40 m, square to the streets.
   - Look: one photograph of the entrance front, Wikimedia Commons, "Boyd Gaming headquarters 2.jpg" (CC BY-SA 3.0), dated there
     4 October 2009. Heights are our own reading of it, with the outline as the scale.
   Model axes: x east, y north, 0,0 in the building's middle. */
(function () {
'use strict';
VDMModels.define('L-boyd-gaming-hq', {
  name: 'Boyd Gaming headquarters',
  category: 'Non-Tourism',
  lng: -115.244822, lat: 36.071803,
  clear: 24, rot: 0,
  note: 'Look: one photograph of the entrance front (Wikimedia Commons, 4 October 2009). Outline: open map data. Heights read from the photograph: ' +
    'middle block 19.6 m under a flat roof slab, four floors. ASSUMED: that the photographed front is the south one (the outline and the sun fit), and ' +
    'that its outer window bays repeat to the ends of the wings. IN NO PICTURE: the north, east and west sides, left plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cf', material: { stone: '#a39184', glass: '#1c2733', coat: .3, light: '#ffe2b8' } });
    var i, GRAN = R.L.paint('#93837a', .02), GRJ = R.L.paint('#a89a91', .01), WHITE = R.L.paint('#dcd6cb', .02), WJ = R.L.paint('#b9b2a6', .01), TAN = R.L.paint('#b9a48c', .02), SLAB = R.L.paint('#b8ab98', .02), EDGE = R.L.paint('#d8d0c2', .02),
      GLASS = R.L.paint('#22303d', .05, '#ffdcae'), GLASS2 = R.L.paint('#2c3e4e', .05, '#ffdcae'), LIT = R.L.paint('#5a4c3a', .5, '#ffd9a0'), MULL = R.L.paint('#4a4038', .01), METAL = R.L.paint('#5d5c5e', .02), FIN = R.L.paint('#574c45', .01),
      CANOPY = R.L.paint('#8c8b8c', .02), SILVER = R.L.paint('#c9ccd0', .03), ROOF = R.L.paint('#aaa49a', .01), LAMP = R.L.light('#fff1da', 1), DARK = R.L.paint('#2a2a2c', .01);
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    function lid(x0, y0, x1, y1, z, L, dn) { R.cap([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], [], z, L, dn); }
    function slab(x0, y0, x1, y1, z) { var r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; R.walls(r, z, z + .28, SLAB); R.walls([[x0 - .06, y0 - .06], [x1 + .06, y0 - .06], [x1 + .06, y1 + .06], [x0 - .06, y1 + .06]], z + .28, z + .42, EDGE); lid(x0, y0, x1, y1, z, SLAB, true); lid(x0 - .06, y0 - .06, x1 + .06, y1 + .06, z + .42, ROOF); }

    /* the plan, stepped the same way at both long sides and at both ends */
    var F0 = 20.1, F1 = 18.8, F2 = 17.4, X0 = 10.6, X1 = 15.65, X2 = 33.7, X3 = 36.8, X4 = 39.6, Z0 = 19.63, Z1 = 18.95, Z2 = 18.75, T4 = 13.9;
    /* a front wall in the picture's own measures: x east from the middle, set at y */
    function front(y) { var f = face([-45, y], [45, y]); return { at: function (x, o) { return f.at(x + 45, o); }, n: f.n, w: function (x0, x1, z0, z1, L, o) { flat(f, x0 + 45, x1 + 45, o || 0, z0, z1, L); } }; }
    /* an opening cut back d into a front: its two cheeks, its head, its sill, and the glass with bars */
    function opening(y, x0, x1, z0, z1, d, cheek, head, bars, trans, lit) {
      R.walls([[x0, y], [x0, y + d]], z0, z1, cheek, z0, 0, true); R.walls([[x1, y + d], [x1, y]], z0, z1, cheek, z0, 0, true);
      lid(x0, y, x1, y + d, z1, head, true); if (z0 > .2) lid(x0, y, x1, y + d, z0, cheek);
      var g = front(y + d), zz = [z0].concat(trans, [z1]), xx = [x0].concat(bars, [x1]), a, b;
      for (a = 0; a < zz.length - 1; a++) for (b = 0; b < xx.length - 1; b++) g.w(xx[b], xx[b + 1], zz[a], zz[a + 1], lit && lit(a, b) ? LIT : (a + b) % 3 ? GLASS : GLASS2);
      bars.forEach(function (x, j) { g.w(x - .06, x + .06, z0, z1, MULL, .05); }); trans.forEach(function (z) { g.w(x0, x1, z - .045, z + .045, MULL, .04); });
    }
    /* granite with its joints */
    function granite(f, x0, x1, z0, z1) { f.w(x0, x1, z0, z1, GRAN); for (var z = Math.ceil(z0 / 1.53) * 1.53; z < z1 - .2; z += 1.53) f.w(x0, x1, z - .02, z + .02, GRJ, .012); for (var x = Math.ceil((x0 + .3) / 1.55) * 1.55; x < x1 - .2; x += 1.55) f.w(x - .02, x + .02, z0, z1, GRJ, .012); }
    function fin(f, x, s) { var p = f.at(x, .45); R.box(p[0], p[1], 14.55, .16, .8, 2.7, 0, FIN); }
    /* a sunshade: a thin frame of blades standing o out */
    function shade(y, x0, x1, z, o) { R.box((x0 + x1) / 2, y - o / 2, z, x1 - x0, o, .07, 0, METAL); R.box((x0 + x1) / 2, y - o, z - .06, x1 - x0, .1, .2, 0, METAL); }

    /* ================= the south front, from the photograph ================= */
    var S0 = front(-F0), S1 = front(-F1), S2 = front(-F2);
    // the middle block: granite, a tall glass bay, a deep balcony on the fourth floor
    granite(S0, -X0, -7.65, 0, Z0); granite(S0, 7.65, X0, 0, Z0); granite(S0, -7.65, 7.65, 12.5, 15.07); granite(S0, -7.65, 7.65, 17.23, Z0);
    opening(-F0, -7.65, 7.65, 0, 12.5, 1.15, GRAN, TAN, [-5.7, -4.7, -2.85, -1, 1.2, 3.05, 4.9, 6.3], [2.2, 3.4, 4.65, 5.57, 7.03, 8.37, 9.1, 10.1, 11.6], function (a, b) { return a < 2 && b > 1 && b < 7; });
    opening(-F0, -7.65, 7.65, 15.07, 17.23, 2.26, GRAN, TAN, [-5.7, -4.7, -2.85, -1, 1.2, 3.05, 4.9, 6.3], [16.1], function (a, b) { return b === 2 || b === 5; });
    [-4.7, -1, 1.2, 4.9].forEach(function (x) { R.box(x, -F0 + 1.0, 0, .3, .24, 12.45, 0, MULL); R.box(x, -F0 - .2, 8.4, .12, .16, 4.1, 0, METAL); R.box(x, -F0 - .15, 16.5, .1, .1, .75, 0, METAL); });
    [8.52, 10.1, 11.62].forEach(function (z) { shade(-F0 + .15, -8.1, 7.9, z, .95); });
    shade(-F0 + .2, -9.2, 9.0, 16.38, .85); S0.w(-7.65, 7.65, 15.75, 15.81, METAL, .05); for (i = -7; i <= 7; i += 1.75) R.box(i, -F0 - .04, 15.07, .05, .05, .72, 0, METAL);
    fin(S0, -9.3); fin(S0, 9.05);
    // the entrance: grey canopy on two round columns, tie rods, doors
    R.box(-.15, -F0 + .1, 3.48, 15.5, 2.2, .95, 0, CANOPY); [-3.6, 2.55].forEach(function (x) { R.cyl(x, -F0 - .45, .36, 0, 3.48, 14, SILVER); [[-.85, 6.96], [2.6, 6.94]].forEach(function (q) { R.member([x + .1, -F0 - .5, 4.5], [x + q[0], -F0 + .95, q[1]], .06, .06, SILVER); }); });
    var G0 = front(-F0 + 1.15); G0.w(-.9, 1.1, 0, 2.2, DARK, .07); G0.w(.07, .13, 0, 2.2, SILVER, .1);
    [-9.2, 9.1].forEach(function (x) { var p = S0.at(x, .12); R.box(p[0], p[1], 2.57, .2, .2, .95, 0, LAMP); R.glow(p[0], p[1] - 1.2, .15, 3, 3, 0, '#ffe6c4', .25); });
    // the name, 15 m wide, white and light blue
    R.letters3D(-4.55, -F0, 17.9, 1.08, 0, { name: 'BOYD', style: 'painted', albedo: '#f1f0ee', font: '700', depth: .2, out: .12, rows: 7 });
    R.letters3D(3.05, -F0, 17.9, 1.08, 0, { name: 'GAMING', style: 'painted', albedo: '#86a9c4', font: '700', depth: .2, out: .12, rows: 7 });
    [-1, 1].forEach(function (d) {
      function m(a, b) { return d > 0 ? [a, b] : [-b, -a]; }
      function g(f, a, b, z0, z1) { var q = m(a, b); granite(f, q[0], q[1], z0, z1); }
      function w(f, a, b, z0, z1, L, o) { var q = m(a, b); f.w(q[0], q[1], z0, z1, L, o); }
      // the step beside it: granite pier and lintel to 13.9 m, white above, a glass slot three floors high
      g(S1, 14.05, X1, 0, T4); g(S1, X0, 14.05, 12.46, T4); w(S1, X0, 14.05, 17.14, Z1, WHITE); w(S1, 14.05, X1, T4, Z1, WHITE); [15.55, 17.14, 18].forEach(function (z) { w(S1, z < 17 ? 14.05 : X0, X1, z - .02, z + .02, WJ, .012); }); w(S1, 14.03, 14.07, 17.14, Z1, WJ, .012);
      var q = m(X0, 14.05), b = d > 0 ? [12.3] : [-12.3]; opening(-F1, q[0], q[1], 0, 12.46, 1.76, GRAN, TAN, b, [2.2, 3.05, 4.58, 5.43, 6.8, 7.7, 9.1, 10.1, 11.5], function (a, k) { return a === 6 && k === 0 && d < 0; });
      opening(-F1, q[0], q[1], T4, 17.14, 1.76, WHITE, TAN, b, [14.75, 16.2], function () { return false; });
      fin(S1, d * 14.95); q = m(X0 + .1, 14.9); shade(-F1 + .2, q[0], q[1], 16.4, .75);
      // the wing: bays of 5.1 m, granite piers to 7.8 m, tan wall over them, white top floor. The first bay is the photographed one
      for (var x = X1, k = 0; k < 4; k++, x += 4.5125) {
        var x1 = x + 3.0, x2 = x + 4.5125; q = m(x, x1);
        opening(-F2, q[0], q[1], 0, 12.4, .6, TAN, TAN, [(q[0] + q[1]) / 2], [2.2, 3.05, 4.58, 5.43, 6.8, 7.7, 9.1, 10.1, 11.5], function (a, j) { return (a * 7 + j * 3 + k * 5 + (d > 0 ? 2 : 0)) % 17 === 0; });
        opening(-F2, q[0], q[1], 14, 17, .6, WHITE, TAN, [(q[0] + q[1]) / 2], [14.75, 16.2], function (a, j) { return (k * 3 + j + (d > 0 ? 1 : 0)) % 7 === 0 && a === 1; });
        w(S2, x, x1, 12.4, 14, TAN); w(S2, x, x1, 17, Z2, WHITE); w(S2, x1, x2, 7.8, 14, TAN); w(S2, x1, x2, 14, Z2, WHITE); w(S2, x, x2, 17.85, 17.89, WJ, .012); w(S2, x1, x2, 15.55, 15.59, WJ, .012);
        g(S2, x1, x2, 0, 7.8); var pc = (x1 + x2) / 2; R.box(d * pc, -F2 - .1, 7.8, x2 - x1, .24, .1, 0, GRJ); if (k < 3) fin(S2, d * pc); q = m(x, pc); shade(-F2 + .1, q[0], q[1], 16.4, .55);
      }
    });

    /* ================= the other three sides: in no picture. The same heights, a plain wall in the picture's colours, no windows drawn ================= */
    function plain(P, zt) { R.walls(P, 0, 7.8, GRAN, 0, 0, true); R.walls(P, 7.8, 14, TAN, 7.8, 0, true); R.walls(P, 14, zt, WHITE, 14, 0, true); }
    [-1, 1].forEach(function (d) { function o(P) { return d > 0 ? P : P.map(function (p) { return [-p[0], p[1]]; }).reverse(); }
      plain(o([[X0, F0], [0, F0]]), Z0); plain(o([[X0, F1], [X0, F0]]), Z0); plain(o([[X1, F1], [X0, F1]]), Z1); plain(o([[X1, F2], [X1, F1]]), Z1);
      plain(o([[X2, -F2], [X2, -14.6], [X3, -14.6], [X3, -11.7], [X4, -11.7], [X4, 11.7], [X3, 11.7], [X3, 14.6], [X2, 14.6], [X2, F2], [X1, F2]]), Z2);
      // the returns of the photographed steps
      R.walls(o([[X0, -F0], [X0, -F1]]), 0, Z0, GRAN, 0, 0, true); R.walls(o([[X1, -F1], [X1, -F2]]), 0, T4, GRAN, 0, 0, true); R.walls(o([[X1, -F1], [X1, -F2]]), T4, Z1, WHITE, T4, 0, true); R.walls(o([[X0, -F1], [X0, F1]]), Z1, Z0, GRAN, Z1, 0, true);
    });

    /* the roof: thin flat slabs at three heights, reaching out about 2 m over the walls */
    slab(-X4 - .6, -11.7 - .8, X4 + .6, 11.7 + .8, Z2 - .28); slab(-X3 - .6, -14.6 - .8, X3 + .6, 14.6 + .8, Z2 - .14); slab(-X2 - .8, -F2 - 1.6, X2 + .8, F2 + 1.6, Z2);
    slab(-X1 - .8, -F1 - 1.7, X1 + .8, F1 + 1.7, Z1); slab(-X0 - .7, -F0 - 2.1, X0 + .7, F0 + 2.1, Z0);

    var r = R.finish();
    r.masks = [K.rect(0, 0, 2 * X4 + 2, 2 * F0 + 2, 0)];
    if (/[?&]lmstats=(1|boyd)/.test(location.search)) console.log('LMSTATS L-boyd-gaming-hq tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
