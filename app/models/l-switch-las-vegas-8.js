/* Landmark: Switch LAS VEGAS 8, 5225 West Capovilla Avenue, a data centre near Decatur Boulevard and Warm Springs Road, zip code 89118.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w5.md (2026-12-23).
   - Outline: the open map data (OpenFreeMap tile, OpenStreetMap data): 319 by 77 m, turned 2.4 degrees.
   - Look: the company's own photographs on switch.com: the east end from the air, the east end and the west end from the ground, the
     entrance and the cooling units on the north side. Heights are our own reading of them against the outline.
   Drawn in the building's own grid: x along it toward the east, y toward the north, 0,0 in its middle. */
(function () {
'use strict';
VDMModels.define('L-switch-las-vegas-8', {
  name: 'Switch LAS VEGAS 8',
  category: 'Non-Tourism',
  lng: -115.214259, lat: 36.057834,
  clear: 30, rot: 2.42,
  note: 'Outline: open map data, 319 by 77 m. Look: photographs on switch.com of both ends and of the north side. Heights read from the aerial ' +
    'photograph against the outline: eaves about 10.5 m, top of the roof about 14.5 m. ASSUMED: the row of cooling units in the west half past ' +
    'what the picture resolves, the yards of the west half, the depth of the three units on the south side. IN NO PICTURE: the south wall, left plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#cfcdd0', glass: '#1c2530', coat: .3, light: '#ffe8c4' } });
    var HX = 159.6, HY = 38.5, W = 77, ZG = 2.25, ZE = 10.5, i, k;
    var RED = R.L.paint('#c3202a', .03), DRED = R.L.paint('#7c161c', .02), WHITE = R.L.paint('#e9e7e8', .02), PALE = R.L.paint('#c9c5ca', .02), GREY = R.L.paint('#625e5c', .02), BASE = R.L.paint('#504e50', .02),
      METAL = R.L.paint('#a9a7b0', .02), JNT = R.L.paint('#a19da2', .01), JNTD = R.L.paint('#454244', .01), DARK = R.L.paint('#26272b', .01), DOOR = R.L.paint('#43454b', .01), STEEL = R.L.paint('#c4c8cc', .03), PAD = R.L.concrete(.01, '#9a989a'),
      PLANT = R.L.paint('#6f7378', .02), OUTW = R.L.paint('#dcdcdf', .02), LAMP = R.L.light('#fff0d8', 1.1), FENCE = R.L.mesh('#1d1e21', .72, .16), GLOW = R.L.paint('#e2482a', .12, '#ff6a3a');

    /* a wall line from A to B, its outside on the right hand */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    function poly(f, pts, o, L) { R.facePoly(pts.map(function (q) { return [f.at(q[0], o), q[1]]; }), L, { toward: f.n }); }
    function box(x, y, z, w, d, h, L, top) { R.box(x, y, z, w, d, h, 0, L, top || L); }

    /* ================= the two ends: the same design, the arch of the roof over it ================= */
    function top(t) { var d = (t - W / 2) / (W / 2); return ZE + 4.05 * (1 - d * d); }
    function mid(t) { var d = (t - W / 2) / (W / 2); return 8.8 + 2.05 * (1 - d * d); }
    var PN = [0, 3.8, 7.4, 10.4, 13.4, 16.4, 19.4, 25.6, 31.8, 35, 38.5, 42, 45.2, 51.4, 57.6, 60.6, 63.6, 66.6, 69.6, 73.2, 77];
    /* figures drawn as flat strokes: a ring for 0 (and twice for 8), bars for the rest */
    function ring(f, cs, cz, a, b, w, o, L) { var n = 10, P = [], Q = [], j; for (j = 0; j <= n; j++) { var q = j / n * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), e = function (v) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), .55); }; P.push([cs + a * e(c), cz + b * e(s)]); Q.push([cs + (a - w) * e(c), cz + (b - w) * e(s)]); }
      for (j = 0; j < n; j++) poly(f, [P[j], P[j + 1], Q[j + 1], Q[j]], o, L); }
    function end(f, eight) {
      for (i = 0; i < PN.length - 1; i++) {
        var a = PN[i], b = PN[i + 1], m = (a + b) / 2, z = m > 31.8 && m < 45.2 ? 2 : m > 19.4 && m < 57.6 ? 1 : 0, L = [PALE, WHITE, GREY][z], a2 = i ? a : -.6, b2 = i === PN.length - 2 ? W + .6 : b;
        flat(f, a, b, 0, 0, ZG, z === 2 ? GREY : BASE); poly(f, [[a, ZG], [b, ZG], [b, mid(b)], [a, mid(a)]], 0, L);
        poly(f, [[a2, mid(a)], [b2, mid(b)], [b2, top(b)], [a2, top(a)]], .12, z === 1 ? WHITE : GREY);
        poly(f, [[a2, mid(a) - .1], [b2, mid(b) - .1], [b2, mid(b) + .1], [a2, mid(a) + .1]], .2, RED);
        poly(f, [[a2 - (i ? 0 : .5), top(a) - .14], [b2 + (b === W ? .5 : 0), top(b) - .14], [b2 + (b === W ? .5 : 0), top(b) + .16], [a2 - (i ? 0 : .5), top(a) + .16]], .45, RED);
        if (i) flat(f, a - .03, a + .03, .02, .05, mid(a) - .1, z === 2 || a === 45.2 ? JNTD : JNT);
      }
      [3.75, 5.28, 6.8].forEach(function (z) { flat(f, 0, 19.4, .015, z - .02, z + .02, JNT); flat(f, 57.6, W, .015, z - .02, z + .02, JNT); flat(f, 31.8, 45.2, .015, z - .02, z + .02, JNTD); });
      [3.8, 10.4, 16.4, 60.6, 66.6, 73.2].forEach(function (s) { [.7, 2.25, 3.75, 5.28, 6.8].forEach(function (z) { flat(f, s - .22, s + .22, .05, z - .22, z + .22, RED); }); });
      [22.45, 28.5, 34.65, 41.1, 47.5, 53.65].forEach(function (s) { flat(f, s - 1.28, s + 1.28, .16, 11.48, 13.08, RED); for (var z = 11.68; z < 12.95; z += .3) flat(f, s - 1.12, s + 1.12, .18, z, z + .13, DRED); });
      [34.75, 41.2].forEach(function (s) { flat(f, s - .22, s + .22, .06, 0, 5.55, RED); });
      [16.4, 60.6].forEach(function (s) { var p = f.at(s, .35); box(p[0], p[1], 7.75, .7, .7, .3, DARK); box(p[0], p[1], 7.68, .5, .5, .06, LAMP); R.glow(p[0] + f.n[0] * 1.5, p[1] + f.n[1] * 1.5, .15, 5, 5, 0, '#ffe6c0', .3); });
      if (eight) { ring(f, 28.55, 5.02, 1.98, 1.42, .82, .05, GREY); ring(f, 28.55, 7.75, 1.86, 1.42, .82, .05, GREY); }
      // the company's mark: two arrows round each other, and the name
      var c = 37.2, zc = 9.3; [[WHITE, .15, 1.02], [RED, 1.15, 2.02]].forEach(function (q) { for (var j = 0; j < 6; j++) { var u0 = Math.PI * (q[1] + (q[2] - q[1]) * j / 6), u1 = Math.PI * (q[1] + (q[2] - q[1]) * (j + 1) / 6); poly(f, [[c - 1.6 * Math.cos(u0) * -1, zc + .75 * Math.sin(u0)], [c + 1.6 * Math.cos(u1), zc + .75 * Math.sin(u1)], [c + 1.12 * Math.cos(u1), zc + .42 * Math.sin(u1)], [c + 1.12 * Math.cos(u0), zc + .42 * Math.sin(u0)]], .1, q[0]); }
        var h = Math.PI * q[1], hx = c + 1.36 * Math.cos(h), hz = zc + .58 * Math.sin(h), d = q[0] === WHITE ? 1 : -1; poly(f, [[hx - .1 * d, hz + .62], [hx + .75 * d, hz - .12 * d], [hx - .1 * d, hz - .6]], .11, q[0]); });
      var p = f.at(37.8, 0); R.letters3D(p[0], p[1], 6.15, 2, Math.atan2(f.at(1, 0)[1] - f.at(0, 0)[1], f.at(1, 0)[0] - f.at(0, 0)[0]), { name: 'switch', style: 'painted', albedo: '#f2f1f2', font: '700', depth: .12, out: .05, rows: 9 });
    }
    end(face([HX, -HY], [HX, HY]), true); end(face([-HX, HY], [-HX, -HY]), false);

    /* the roof: one low arch of pale standing-seam metal over the whole length, and the metal band under its eaves */
    var ROOF = R.L.shell('#d9dbe0', .04, 7.9);
    R.surface(function (s, t) { var y = -HY - .9 + (W + 1.8) * t, d = y / HY; return [-HX - .45 + (2 * HX + .9) * s, y, ZE + .12 + 4.05 * (1 - d * d)]; }, 20, 18, ROOF, { roof: true });
    var N = face([HX, HY], [-HX, HY]), S = face([-HX, -HY], [HX, -HY]);
    [N, S].forEach(function (f) { flat(f, -.4, f.l + .4, .6, 8.85, ZE - .1, METAL); flat(f, -.5, f.l + .5, .92, ZE - .32, ZE - .06, STEEL); R.cap(K.orient([f.at(-.4, 0), f.at(f.l + .4, 0), f.at(f.l + .4, .6), f.at(-.4, .6)], true), [], 8.85, JNTD, true);
      flat(f, 0, f.l, 0, 0, ZG, BASE); flat(f, 0, f.l, 0, ZG, 8.85, OUTW);
      for (var s = 7.9; s < f.l; s += 7.98) flat(f, s - .03, s + .03, .015, 0, 8.85, JNT); });

    /* ================= the north side ================= */
    var C1 = 83, C2 = 234;                                      // the two entrances, metres from the east end
    function dark(a, b) { flat(N, a, b, .02, ZG, 8.85, GREY); }
    dark(0, 6.5); dark(312.7, 319.2); [C1, C2].forEach(function (c) { dark(c - 19, c - 12.2); dark(c + 12.2, c + 19); });
    function louvre(s, L) { [4.35, 6.75].forEach(function (z) { flat(N, s - 1.6, s + 1.6, .08, z, z + 1.45, L); for (var j = 0; j < 4; j++) flat(N, s - 1.5, s + 1.5, .1, z + .15 + j * .34, z + .24 + j * .34, RED); }); }
    [C1, C2].forEach(function (c) { louvre(c + 15, OUTW); louvre(c - 15, OUTW); louvre(c - 27.5, PLANT); });
    for (i = 1; i < 20; i++) { var dq = i * 15.75 + 2.4, ds = N.at(dq, .75); if (Math.abs(dq - C1) > 12 && Math.abs(dq - C2) > 12) box(ds[0], ds[1], .1, .22, .22, 8.75, PLANT); }

    /* an entrance: two dark blocks with a red strip of light, a white recess, four red columns, an arched canopy on red beams */
    function entrance(c) {
      var F = 6.8, a, b;
      [[c - 9.3, c - 4.4], [c + 4.4, c + 9.3]].forEach(function (q, j) { var m = N.at((q[0] + q[1]) / 2, F / 2); R.box(m[0], m[1], 0, q[1] - q[0], F, 5.2, 0, GREY, STEEL); for (var z = 1.3; z < 5; z += 1.3) flat(N, q[0], q[1], F + .02, z, z + .05, JNTD);
        var r = j ? c + 6.8 : c - 6.8; flat(N, r - .2, r + .2, F + .06, 1.3, 4.5, RED); });
      flat(N, c - 4.4, c + 4.4, .06, 0, 6.6, WHITE); [1.5, 2.9, 4.3].forEach(function (z) { flat(N, c - 4.4, c + 4.4, .08, z, z + .09, RED); }); flat(N, c - .55, c + .55, .12, 0, 2.15, RED);
      [-3.95, 3.95].forEach(function (d) { [F + .5, 2.2].forEach(function (o) { var p = N.at(c + d, o); R.cyl(p[0], p[1], .27, 0, 5.9, 10, RED); }); });
      function arch(d) { return 6.75 + .75 * (1 - d * d / 44); }
      [F + .5, F - 2, 2.2].forEach(function (o, n) { for (var j = 0; j < 8; j++) { a = -6.4 + j * 1.6; b = a + 1.6; poly(N, [[c + a, arch(a) - 1], [c + b, arch(b) - 1], [c + b, arch(b) - .06], [c + a, arch(a) - .06]], o, RED);
        if (!n) { var q = [], zc = arch((a + b) / 2) - .52; for (k = 0; k < 6; k++) q.push([c + (a + b) / 2 + .33 * Math.cos(k * 1.047), zc + .33 * Math.sin(k * 1.047)]); poly(N, q, o + .02, OUTW); } } });
      R.surface(function (s, t) { var d = -6.8 + 13.6 * s, p = N.at(c + d, -.1 + (F + 1.6) * t); return [p[0], p[1], arch(d)]; }, 8, 1, R.L.shell('#c3cdd6', .04, 1.2), { roof: true, both: true });
      var g = N.at(c, F + 5); R.cap(K.orient([N.at(c - 9.4, F), N.at(c + 9.4, F), N.at(c + 9.4, F + 5), N.at(c - 9.4, F + 5)], true), [], .06, R.L.paving('#b9b0a4', 1.2)); R.glow(g[0], g[1], .2, 9, 7, 0, '#ffdca8', .3);
      for (k = -3; k < 4; k++) { var bp = N.at(c + k * 2.7, F + 4); R.cyl(bp[0], bp[1], .16, 0, 1, 6, OUTW); }
    }
    entrance(C1); entrance(C2);

    /* a cooling unit on its steel legs: white below, red above, two red scoops open to the north */
    var ZF = 1.35, ZW = 5.35, ZR = 7.85, FAR = 16.2;
    function word(f, s, dir, L) {                                 // 'TSC' reading along dir from s
      function b(x0, x1, z0, z1) { var p = s + dir * x0, q = s + dir * x1; flat(f, Math.min(p, q), Math.max(p, q), .05, z0, z1, L); }
      b(0, .85, 6.95, 7.15); b(.33, .53, 5.85, 6.95);
      [[1.15, 1.95], [2.25, 3.05]].forEach(function (g, j) { b(g[0], g[1], 6.95, 7.15); b(g[0], g[1], 5.85, 6.05); b(g[0], g[0] + .2, j ? 6.05 : 6.42, 6.95); if (!j) { b(g[0] + .2, g[1], 6.42, 6.6); b(g[1] - .2, g[1], 6.05, 6.42); } });
    }
    function unit(sc) {
      var x = HX - sc, w = 4.7, E = face([x + w / 2, HY], [x + w / 2, HY + 30]), V = face([x - w / 2, HY + 30], [x - w / 2, HY]), T = face([x + w / 2, HY + FAR], [x - w / 2, HY + FAR]), n;
      function o2(f, o) { return f === E ? o : 30 - o; }
      [E, V].forEach(function (f) { var d = f === E ? 1 : -1, p = function (o) { return o2(f, o); };
        function fl(a, b, y0, y1, L, u) { flat(f, Math.min(p(a), p(b)), Math.max(p(a), p(b)), u || 0, y0, y1, L); }
        fl(.5, FAR, ZF, ZW, OUTW); fl(.5, FAR, ZW, ZR, RED); poly(f, [[p(FAR), ZW], [p(17.9), 9.4], [p(11.4), ZR], [p(FAR), ZR - .01]].map(function (q) { return q; }), 0, RED);
        fl(8.7, 10, 5.85, 7.55, DRED, .04); fl(10.2, 11.5, 5.85, 7.55, DRED, .04);
        word(f, d > 0 ? p(5.3) : p(8.35), 1, R.L.paint('#f4f2f2', .03));
        var n0 = d > 0 ? p(11.2) : p(15.7), st = [0, 1.05, 2.3, 3.55]; flat(f, n0 + .25, n0 + .62, .05, 2.6, 4.85, RED); flat(f, n0, n0 + .3, .05, 4.4, 4.62, RED);
        for (n = 1; n < 4; n++) ring(f, n0 + st[n] + .45, 3.72, .48, 1.13, .28, .05, RED);
        if (d > 0) { [.9, 2.87, 4.6, 6.45, 7.75].forEach(function (o) { fl(o, o + .63, ZF + .1, ZF + 2.15, DOOR, .04); }); fl(9.7, 10.65, ZF + .1, ZF + 2.15, DOOR, .04); } else fl(1.2, 2.1, ZF + .1, ZF + 2.15, DOOR, .04);
        // steel frame and legs
        fl(.5, FAR, ZF - .32, ZF, DARK, .05); [3.2, 7.4, 11.6, 15.9].forEach(function (o) { var q = f.at(p(o), -.15); box(q[0], q[1], 0, .16, .16, ZF - .3, DARK); });
      });
      flat(T, 0, w, 0, ZF, ZW, OUTW); flat(T, 0, w, 0, ZW, ZW + .35, RED); flat(T, 0, w, .05, ZF - .32, ZF, DARK);
      var lp = T.at(w / 2, .25); box(lp[0], lp[1], ZW - .65, .6, .4, .2, DARK); box(lp[0], lp[1], ZW - .7, .45, .3, .05, LAMP); R.glow(lp[0], lp[1] + 1.4, .2, 3.4, 3.4, 0, '#ffeccc', .22);
      R.cap(K.orient([E.at(.5), E.at(11.4), V.at(18.6), V.at(29.5)], true), [], ZR, PLANT); for (n = 1.6; n < 11; n += 1.6) { var a = E.at(n), b = V.at(30 - n); R.cap(K.orient([a, [a[0], a[1] + .12], [b[0], b[1] + .12], b], true), [], ZR + .05, JNTD); }
      // the open mouth: a glowing back, five blades, the sloping lid
      var ex = x + w / 2, wx = x - w / 2, y0 = HY + FAR, y1 = HY + 17.9;
      R.facePoly([[[ex, HY + 11.4], ZR], [[wx, HY + 11.4], ZR], [[wx, y1], 9.4], [[ex, y1], 9.4]], RED, { toward: [0, -.2, 1] });
      R.facePoly([[[ex, y0 - .35], ZW + .35], [[wx, y0 - .35], ZW + .35], [[wx, y1 - .5], 9.25], [[ex, y1 - .5], 9.25]], GLOW, { toward: [0, 1, 0] });
      for (n = 0; n < 5; n++) { var q = (n + .7) / 5, by = y0 + 1.7 * q, bz = ZW + .35 + (9.4 - ZW - .35) * q; R.facePoly([[[ex, by - .3], bz], [[wx, by - .3], bz], [[wx, by + .55], bz - .12], [[ex, by + .55], bz - .12]], RED, { toward: [0, 0, 1] }); }
      // the second scoop, nearer the wall and set to the west half
      var sx = x + .4, E2 = face([sx, HY], [sx, HY + 30]), V2 = face([wx, HY + 30], [wx, HY]);
      poly(E2, [[.8, ZR], [6.1, ZR], [6.8, 10.1], [.8, 8.75]], 0, RED); poly(V2, [[29.2, ZR], [23.9, ZR], [23.2, 10.1], [29.2, 8.75]], 0, RED);
      R.facePoly([[[sx, HY + .8], 8.75], [[wx, HY + .8], 8.75], [[wx, HY + 6.8], 10.1], [[sx, HY + 6.8], 10.1]], RED, { toward: [0, 0, 1] }); R.facePoly([[[sx, HY + 6.1], ZR], [[wx, HY + 6.1], ZR], [[wx, HY + 6.7], 10], [[sx, HY + 6.7], 10]], GLOW, { toward: [0, 1, 0] });
      // the red walkway on the east side
      var c = E.at(8.3, .55); box(c[0], c[1], ZF - .12, 1.1, 15.4, .12, DARK); [.55, 1.1].forEach(function (h) { var a = E.at(.7, 1.05), b = E.at(16, 1.05); R.member([a[0], a[1], ZF + h], [b[0], b[1], ZF + h], .06, .06, RED); }); for (n = .7; n < 16.2; n += 3.06) { var g = E.at(n, 1.05); box(g[0], g[1], ZF, .06, .06, 1.1, RED); }
    }
    /* their places along the wall, measured on the aerial photograph (metres from the east end) */
    [3.7, 12.9, 28.6, 36.6, 44.5, 66.4, 99.5, 107, 122, 136.5, 157.5, 164.6, 171, 185.5, 199.5, 218.5, 249.5, 256, 271, 283.5, 304].forEach(unit);

    /* the yards: pale concrete, black fence, steel cooling towers, pipes on posts, chillers, small canopies */
    function fence(a, b, c, d) { var A = N.at(a, b), B = N.at(c, d); R.walls([A, B], .25, 2.5, FENCE, 0, 0, true); R.walls([B, A], .25, 2.5, FENCE, 0, 0, true); [.3, 2.2].forEach(function (z) { R.member([A[0], A[1], z], [B[0], B[1], z], .06, .06, DARK); }); var l = Math.hypot(A[0] - B[0], A[1] - B[1]), m = Math.max(1, Math.round(l / 5)); for (var j = 0; j <= m; j++) box(A[0] + (B[0] - A[0]) * j / m, A[1] + (B[1] - A[1]) * j / m, 0, .12, .12, 2.6, DARK); }
    function yard(a, b, cut0, cut1) {                            // cut0, cut1: the near ends step in, as at the photographed east end
      var P = [[a, .1], [b, .1], [b, cut1 ? 21.5 : 33], [b - (cut1 ? 11 : 0), cut1 ? 21.5 : 33], [b - (cut1 ? 11 : 0), 33], [a + (cut0 ? 11 : 0), 33], [a + (cut0 ? 11 : 0), cut0 ? 21.5 : 33], [a, cut0 ? 21.5 : 33]].filter(function (p, j, q) { var o = q[(j + 1) % q.length]; return Math.hypot(p[0] - o[0], p[1] - o[1]) > .01; });
      R.cap(K.orient(P.map(function (p) { return N.at(p[0], p[1]); }), true), [], .05, PAD); for (var j = 1; j < P.length - (0); j++) { var u = P[j], v = P[(j + 1) % P.length]; fence(u[0], u[1], v[0], v[1]); }
    }
    yard(-1, C1 - 11, true, false); yard(C1 + 11, C2 - 11, false, false); yard(C2 + 11, 320.2, false, true);
    function tower(s) { var p = N.at(s, 23.8); box(p[0], p[1], .3, 5.4, 3.6, 4.6, STEEL); [-1, 1].forEach(function (d) { box(p[0] + d * 1.3, p[1], 1, 2.1, 3.66, 1, DARK); }); R.cyl(p[0], p[1], 1.6, 4.9, 5.6, 14, STEEL); R.cap(K.circle ? K.circle(p[0], p[1], 1.4, 14) : K.rect(p[0], p[1], 2, 2, 0), [], 5.62, DARK); }
    [33, 39, 45, 51, 57, 109, 115, 185, 191, 197, 203, 208, 260, 266].forEach(tower);
    [[14, 60], [94, 120], [182, 212], [247, 270]].forEach(function (q) { [[20.2, 3.1], [20.9, 3.1]].forEach(function (o) { var a = N.at(q[0], o[0]), b = N.at(q[1], o[0]); R.pipe([a[0], a[1], o[1]], [b[0], b[1], o[1]], .24, STEEL); }); for (var s = q[0]; s <= q[1] + .1; s += 5.8) { var p = N.at(s, 20.55); box(p[0], p[1], 0, .14, 1.1, 2.85, PLANT); } });
    [C1 - 16.5, C1 + 16.5, C2 - 16.5, C2 + 16.5].forEach(function (s) { var p = N.at(s, 25.5); box(p[0], p[1], .2, 6.6, 2.2, 2.2, R.L.paint('#717a76', .02)); });
    [[51.5, 28], [102, 26.5], [202.5, 28], [253, 26.5]].forEach(function (q) { var p = N.at(q[0], q[1]); box(p[0], p[1], 3.7, 9, 4.2, .16, OUTW); box(p[0], p[1], 3.35, 8.6, 3.6, .33, RED); [[-3.8, -1.4], [3.8, -1.4], [-3.8, 1.4], [3.8, 1.4]].forEach(function (d) { box(p[0] + d[0], p[1] + d[1], 0, .22, .22, 3.4, RED); }); });

    /* the south side: three white units with red wings stand off its east end (seen past the corner in the aerial photograph) */
    [-.35, 5.5, 12.5].forEach(function (e) { var x = HX - e - 2.2, y = -HY - 13; box(x, y, 1.35, 4.4, 10, 4, OUTW, PLANT); box(x, y, 1.05, 4.4, 10, .3, DARK); [[-2, -4.6], [2, -4.6], [-2, 4.6], [2, 4.6]].forEach(function (q) { box(x + q[0], y + q[1], 0, .18, .18, 1.1, DARK); });
      var Nf = face([x + 2.2, y + 5], [x - 2.2, y + 5]), Ef = face([x + 2.2, y - 5], [x + 2.2, y + 5]); flat(Nf, 1.5, 2.7, .04, 1.45, 3.6, DOOR); flat(Ef, 7.4, 9.6, .05, 4.15, 4.95, RED);
      [[-4.2, -.6], [.4, 4]].forEach(function (q) { R.facePoly([[[x + 2.4, y + q[0]], 5.6], [[x + 2.4, y + q[1]], 6.9], [[x - 2.4, y + q[1]], 6.9], [[x - 2.4, y + q[0]], 5.6]], PLANT, { toward: [0, 0, 1] }); [1, -1].forEach(function (d) { R.facePoly([[[x + d * 2.4, y + q[0]], 5.35], [[x + d * 2.4, y + q[1]], 5.35], [[x + d * 2.4, y + q[1]], 6.95], [[x + d * 2.4, y + q[0]], 5.65]], RED, { toward: [d, 0, 0] }); });
        R.facePoly([[[x + 2.4, y + q[1]], 5.35], [[x - 2.4, y + q[1]], 5.35], [[x - 2.4, y + q[1]], 6.95], [[x + 2.4, y + q[1]], 6.95]], RED, { toward: [0, 1, 0] }); }); });

    var r = R.finish();
    r.masks = [K.rect(0, 0, 2 * HX + 1, W + 1, 0), K.rect(0, HY + 17, 2 * HX + 1, 33, 0)];
    if (/[?&]lmstats=(1|switch)/.test(location.search)) console.log('LMSTATS L-switch-las-vegas-8 tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
