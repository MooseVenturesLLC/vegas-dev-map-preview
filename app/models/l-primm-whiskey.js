/* Landmark: Whiskey Pete's, Primm, 89019: the castle hotel west of the highway. Closed since 20 December 2024, so it stands dark:
   no lit window, no lit sign, no glow. Not a project: no dot, no card. The tram bridge at its door is l-primm-tram.js.
   Sources, every figure and its error: models/notes-zip-w29.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Fronts, windows, turrets and roofs after photographs of 24 August 2001, 7 January 2006 and 27 August 2008, measured by us with
     cameras fitted to them: places to about 1 to 2 m, heights to about 1 m.
   - Left off: the letters and signs (seen in 2001 to 2008 only; no later picture says whether they still hang).
   - Assumed: every side no photograph shows, which is plain; the roof heights of the north-west part and the block west of the hall.
   Heights below are the map's own; the ground at the zero point is -8.5. */
(function () {
'use strict';
VDMModels.define('L-primm-whiskey', {
  name: 'Whiskey Pete\'s',
  category: 'Tourism',
  lng: -115.391829, lat: 35.611330,
  clear: 0, rot: 0,
  note: 'The castle hotel, closed since 20 December 2024 and shown dark, after photographs of 2001 to 2008 measured by us: places good to about 1 to 2 m, heights to about 1 m. ' +
    'Its signs are left off: no later picture shows whether they still hang. Assumed: the sides no photograph shows, which are plain. Outline is open map data.',
  build: function (K, info) {
    var X0 = 204.2, Y0 = -18.9, G = -99, i, j;
    var R = K.begin(info, { color: '#d8c39a', material: { stone: '#a08c69', glass: '#2b3436', coat: .2, light: '#a08c69' } });
    var P = R.L.paint, SAND = P('#a18e6c', .02), SAND2 = P('#96835f', .02), PALE = P('#b09d7a', .02), WARM = P('#a48f68', .02), LINE = P('#8c7a59', .01), DARK = P('#23221f', .01), PANE = P('#2f3a3c', .02), GLASS = P('#3f625c', .03),
      RED = P('#963832', .02), PINK = P('#a84a58', .02), TEAL = P('#3c7a72', .02), GREEN = P('#2c7452', .02), LAV = P('#7c769b', .02), GOLD = P('#80693a', .02), AWN = P('#24594a', .02), UNIT = P('#7f8a86', .02), WHITE = P('#b9b3a4', .02), SHED = P('#a9a593', .02), BROWN = P('#6f4d38', .02), ROOF = R.L.roof(.42, 0, 1, 1), FLAT = R.L.roof(.3, 0, 1, 1);
    function Z(z) { return z === G ? -1 : z + 8.5; }
    function T(p) { return [p[0] - X0, p[1] - Y0]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; f.rot = Math.atan2(dy, dx); return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, Z(z0), Z(z1), L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, pts, n, L) { R.facePoly(pts.map(function (p) { return [f(p[0], n), Z(p[1])]; }), L, { toward: f.o }); }
    function wall(a, z0, z1, L) { R.walls(ring(a), Z(z0), Z(z1), L, 0); }
    function flat(r, z, L) { K.triangulate(r, []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, Z(z)]; }), L, { toward: [0, 0, 1] }); }); }); }
    function sheet(a, z, L) { flat(ring(a), z, L || ROOF); }
    function rect(f, a, b, n0, n1) { return K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); }
    // a solid piece on a front, from u a to b, n n0 to n1; u: also closed below; k: also closed behind
    function out(f, a, b, z0, z1, n0, n1, L, u, k) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); flat(rect(f, a, b, n0, n1), z1, L); if (u) R.cap(rect(f, a, b, n0, n1), [], Z(z0), L, true); if (k) strip([f(b, n0), f(a, n0)], z0, z1, L); }
    // battlements along a side: small blocks on the wall's top, n0 inner face, n1 outer face
    function merl(f, a, b, z, p, h, L, n0, n1) { var m = Math.max(1, Math.round((b - a) / p / 1.45)), q, w = (b - a) / m; for (q = 0; q < m; q++) out(f, a + w * (q + .25), a + w * (q + .75), z, z + h, n0 == null ? -.35 : n0, n1 || 0, L, 0, 1); }
    // a wall with its inner face, so that a parapet shows from behind and above: roof at zr, wall top at zt
    function para(pts, zr, zt, p, L, h) { var k; for (k = 0; k + 1 < pts.length; k++) { var f = F(pts[k], pts[k + 1]); strip([f(f.L, -.35), f(0, -.35)], zr - .1, zt, L); flat(rect(f, 0, f.L, -.35, 0), zt, L); if (p) merl(f, 0, f.L, zt, p, h || .5, L); } }
    function arch(c, h, z0, zs, m) { var o = [[c - h, z0], [c + h, z0]], q; for (q = 0; q <= m; q++) o.push([c + h * Math.cos(Math.PI * q / m), zs + h * Math.sin(Math.PI * q / m)]); return o; }
    // a round turret: r drum, z0 foot (z00 a taper below it, or none), zt crown top, za point of the cone, col its color, fl flag top
    function tur(x, y, r, z00, z0, zt, za, col, L, fl, bare) { var p = T([x, y]), s = 7, q, c = r * 1.2, a; L = L || SAND;
      var d = z00 == null ? [[r, Z(z0)]] : [[.15, Z(z00)], [r, Z(z0)]]; d.push([r, Z(zt - 1.15)], [c, Z(zt - .85)], [c, Z(zt - .35)]); R.lathe(p[0], p[1], d, s, L);
      R.asRoof(function () { R.lathe(p[0], p[1], [[c, Z(zt - .35)], [0, Z(zt - .35)]], s, L); });
      if (!bare) for (q = 0; q < 4; q++) { a = q * Math.PI / 2 + .3; R.box(p[0] + (c - .14) * Math.cos(a), p[1] + (c - .14) * Math.sin(a), Z(zt - .35), .28, c * .7, .4, a, L); }
      if (col) R.lathe(p[0], p[1], [[r * .98, Z(zt - .4)], [.03, Z(za)]], s, col); if (fl) R.member([p[0], p[1], Z(za - .1)], [p[0], p[1], Z(fl)], .07, .07, LINE); }
    function ngon(x, y, r, n, a0) { var o = [], q; for (q = 0; q < n; q++) o.push([x + r * Math.cos(a0 + q * 2 * Math.PI / n), y + r * Math.sin(a0 + q * 2 * Math.PI / n)]); return o; }
    function sides(a) { return a.map(function (p, k) { return F(p, a[(k + 1) % a.length]); }); }
    function unit(x, y, z, w, d, h, r) { var p = T([x, y]); R.box(p[0], p[1], Z(z), w, d, h, r, UNIT); }

    /* the hotel tower: sixteen rows of windows in eight standing bays on its long south front */
    var TW = [[142.4, -.5], [77.3, -8.8], [77.8, -16], [72.5, -17], [74, -27.2], [79.3, -26.7], [80.7, -33.5], [141, -26.2], [140, -20.9], [142, -10]], S = F([80.7, -33.5], [141, -26.2]), FL = 2.596;
    wall(TW, G, 42.3, SAND); sheet(TW, 41.9);
    for (i = 0; i < 8; i++) { var c = 3.95 + 7.62 * i; strip([S(c - 2.25, 0), S(c - 1.7, 1), S(c + 1.7, 1), S(c + 2.25, 0)], G, 40.6, SAND2);
      for (j = 0; j < 16; j++) { var z = 38.7 - FL * j; on(S, c - 1.7, c + 1.7, z - .5, z - .12, 1.05, PALE); on(S, c - 1.5, c - .06, z, z + 1.6, 1.05, PANE); on(S, c + .06, c + 1.5, z, z + 1.6, 1.05, PANE);
        strip([S(c - 2.13, .3), S(c - 1.87, .78)], z, z + 1.6, PANE); strip([S(c + 1.87, .78), S(c + 2.13, .3)], z, z + 1.6, PANE); }
      [-1.62, 1.62].forEach(function (d) { on(S, c + d - .08, c + d + .08, -.5, 40.6, 1.05, PALE); }); }
    [[9.4, 52.1, 43.2, 1.25], [1.2, 6.7, 42.7, 1.15], [54.5, 60, 42.7, 1.15]].forEach(function (b) { out(S, b[0], b[1], 40.5, b[2], -.5, b[3], WARM, 1, 1); merl(S, b[0], b[1], b[2], 1.5, .4, PALE, b[3] - .35, b[3]); });
    // the pale west end with its crown
    (function () { var f = F([72.5, -17], [74, -27.2]), a = [[77.4, -15.6], [72, -16.6], [73.6, -27.7], [79.6, -27.2]], k; for (k = 0; k < 3; k++) { var g = F(a[k], a[k + 1]); on(g, 0, g.L, 40.7, 42.7, 0, WARM); strip([g(g.L, -.3), g(0, -.3)], 42.2, 42.7, WARM); merl(g, 0, g.L, 42.7, 1.5, .4, PALE); } R.cap(ring(a), [], Z(40.7), WARM, true); on(f, 0, f.L, G, 40.7, .03, PALE); })();

    /* the stair block at its east end, with four corner turrets and a tall pink cone */
    (function () { var B = [[140, -20.9], [149.2, -19.4], [146.3, -3.9], [137.1, -5.4]], q, k; wall(B, G, 47, SAND); sheet(B, 46.5); para(B.concat([B[0]]), 46.5, 47, 1.5, PALE, .45);
      var f = F(B[0], B[1]), e = F(B[1], B[2]);
      on(f, 5.8, 7, 3.6, 43, .04, DARK); for (k = 0; k < 16; k++) out(f, 5.6, 7.2, 3.5 + FL * k, 3.75 + FL * k, 0, .45, PALE, 1);
      for (k = 0; k < 8; k++) { on(e, .1, e.L - .1, .8 + 5.2 * k, .95 + 5.2 * k, .03, LINE); on(f, .1, 5.5, .8 + 5.2 * k, .95 + 5.2 * k, .03, LINE); }
      [[0, LAV], [1, TEAL], [2, LAV], [3, TEAL]].forEach(function (c) { var p = B[c[0]], t = T(p), a = Math.atan2(p[1] + 13.5, p[0] - 144); tur(p[0], p[1], 1.3, 36.9, 38.6, 47.9, 0, null, PALE); tur(p[0], p[1], .68, null, 47.4, 49.9, 53.4, c[1], PALE, 54.7, true);
        [a + .8, a - .8].forEach(function (b) { var x = t[0] + 1.32 * Math.cos(b), y = t[1] + 1.32 * Math.sin(b); R.box(x, y, Z(43.4), .12, .5, 1.7, b, DARK); }); });
      var o = ngon(144, -12.6, 2.6, 8, Math.PI / 8); wall(o, 46.5, 51.5, PALE); sheet(o, 51.5, PALE); sides(o).forEach(function (g, k) { if (k % 2) poly(g, arch(g.L / 2, .55, 47.6, 49.2, 5), .04, DARK); });
      q = T([144, -12.6]); R.lathe(q[0], q[1], [[2.75, Z(51.4)], [2.75, Z(51.6)], [2.25, Z(51.6)], [.04, Z(60.1)]], 12, PINK); R.member([q[0], q[1], Z(60)], [q[0], q[1], Z(62)], .08, .08, LINE); })();

    /* the casino hall: one long low building with battlements all round */
    var N1 = [190.2, 79.3], NW = [[177.6, 84.7], [121.7, 75.9], [124.1, 56.6], [121.2, 56.1], [122.2, 49.8]], ES = [203.7, -11.2],
      H = [[204.2, -18.9], ES, N1].concat(NW, [[117.4, 49.3], [119.3, 34.3], [135.7, 36.7], [141, 1.9], [144.8, 2.4], [149.2, -19.4], [145.3, -19.9], [146.8, -29.1], [179.1, -52.8], [183.4, -47.5], [190.7, -34.9]]);
    // the step in the roof that the photograph of 2006 from the tower shows
    var ST = [[173.2, 63.5], [178, 52.7], [181.4, 42.6], [183.2, 34], [186, -10], [190.7, -34.9]];
    wall(H, G, 4.7, SAND);
    sheet([[204.2, -18.9], ES, N1, NW[0], [170.5, 83.6]].concat(ST), 4.3); sheet(ST.concat([[183.4, -47.5], [179.1, -52.8], [146.8, -29.1], [145.3, -19.9], [149.2, -19.4], [144.8, 2.4], [141, 1.9], [135.7, 36.7], [119.3, 34.3], [117.4, 49.3], [150, 54], [146.5, 79.8], [170.5, 83.6]]), 3.6);
    (function () { var s = [[190.7, -34.9]].concat(ST.slice(0, 5).reverse(), [[170.5, 83.6]]), k; for (k = 0; k + 1 < s.length; k++) { var f = F(s[k + 1], s[k]); on(f, 0, f.L, 3.5, 5, 0, WARM); strip([f(f.L, -.4), f(0, -.4)], 4.2, 5, WARM); flat(rect(f, 0, f.L, -.4, 0), 5, PALE); } })();
    // the corner against the hill stands higher, so that the hill does not come through its roof
    (function () { var q = [[150, 54], [146.5, 79.8]].concat(NW.slice(1), [[117.4, 49.3]]); wall(q, 3, 7.4, SAND); sheet(q, 7); para([[146.5, 79.8], NW[1], NW[2]], 7, 7.4, 2.2, PALE); })();
    para([ES, N1, NW[0], [146.5, 79.8]], 4.3, 4.7, 1.9, PALE); para([[204.2, -18.9], ES], 4.3, 4.7, 1.9, PALE); para([[146.8, -29.1], [179.1, -52.8], [183.4, -47.5], [190.7, -34.9]], 3.6, 4.8, 1.9, PALE);
    var A1 = F([146.8, -29.1], [179.1, -52.8]); on(A1, 0, A1.L, 3.7, 4.05, .06, PALE);
    tur(180.4, -54.4, 1.1, 1.2, 2.3, 7.7, 0, null, WARM);
    // the high wall in the middle of the east front, between two turrets with gold cones
    var E = F(ES, N1); out(E, 19.3, 42, 3.4, 8.5, -.8, .15, SAND, 1, 1); merl(E, 19.6, 41.8, 8.5, 1.5, .45, PALE, -.25, .15); on(E, 0, 90, 3.8, 4.1, .05, PALE); on(E, 20.4, 41, 7.9, 8.15, .2, PALE);
    [19, 42.3].forEach(function (u) { var p = E(u, .4); tur(p[0] + X0, p[1] + Y0, 1.35, 2.7, 3.6, 11.4, 14.4, GOLD, PALE, 17); });
    [[4.9, 8.4, TEAL], [55.3, 8.8, GREEN]].forEach(function (t) { var p = E(t[0], .2); out(E, t[0] - 1.1, t[0] + 1.1, G, 4.7, 0, .7, SAND2); tur(p[0] + X0, p[1] + Y0, 1.25, null, 4.4, 6, t[1], t[2], PALE, t[1] + 2); });
    // its entrance porch
    (function () { var f = F([208.5, 14], [205.6, 32.4]), l = f.L; wall([[199.8, 13], [208.5, 14], [205.6, 32.4], [197.4, 31.4]], G, -2, SAND); sheet([[199.8, 13], [208.5, 14], [205.6, 32.4], [197.4, 31.4]], -2.05); merl(f, 0, l, -2, 1.9, .45, PALE); out(f, 4.2, l - 4.2, -2.4, -.8, -3, .3, SAND2, 1, 1); merl(f, 4.2, l - 4.2, -.8, 1.7, .45, PALE, -.05, .3); poly(f, [[4.6, -8.2], [l - 4.6, -8.2], [l - 4.6, -5], [l / 2 + 2.6, -4], [l / 2 - 2.6, -4], [4.6, -5]], .06, DARK); })();
    // the south-east entrance porch
    (function () { var a = [[183.4, -47.5], [187.3, -49.9], [196.9, -39.3], [190.7, -34.9]], f = F(a[1], a[2]), l = f.L; wall(a, G, -.9, SAND); sheet(a, -.95); merl(f, 0, l, -.9, 1.9, .45, PALE); out(f, 3.2, l - 3.2, -1.4, .1, -3, .3, SAND2, 1, 1); merl(f, 3.2, l - 3.2, .1, 1.7, .45, PALE, -.05, .3); on(f, 3.6, l - 3.6, -8.2, -3.6, .06, DARK); })();
    // turrets standing on the hall's roof
    tur(179.5, 25.6, 1.25, null, 3.6, 11, 13.8, TEAL, PALE, 16); tur(182.1, 10.8, 1.25, null, 3.6, 10.6, 13.5, LAV, PALE, 15.6); tur(191.4, 71.3, 1.45, null, 3.6, 6.2, 9, LAV, PALE, 11); tur(174.6, 60.8, 1.35, null, 3.6, 5.7, 8.9, GREEN, PALE, 11); tur(181.6, 42.2, 1.35, null, 3.6, 5.7, 9, LAV, PALE, 11);
    [[165, 40, 4, 3], [163, 14, 5, 3], [150, 30, 4, 4], [168, -8, 6, 3], [160, 62, 4, 3], [188, 52, 4, 3], [193, 22, 4, 4], [160, -28, 5, 3]].forEach(function (u) { unit(u[0], u[1], u[0] > 185 ? 4.3 : 3.6, u[2], u[3], 2, .15); });

    /* the keep: two eight-sided stages, hanging drums at its corners, a red cone */
    (function () { var cx = 202.8, cy = -29.7, a0 = Math.PI / 8, B = ngon(cx, cy, 7.6, 8, a0), U = ngon(cx, cy, 6.05, 8, a0), C = ngon(cx, cy, 6.35, 8, a0), k, p = T([cx, cy]);
      wall(B, G, 12.1, WARM); sheet(B, 11.9); sides(B).forEach(function (f, k) { var c = f.L / 2; on(f, 0, f.L, 11.4, 11.75, .08, PALE); merl(f, 1, f.L - 1, 12.1, 1.3, .45, PALE); poly(f, arch(c, 1.65, 4.8, 7.6, 8), .05, PALE); poly(f, arch(c, 1.45, 5, 7.6, 8), .1, GLASS);
        [-.72, 0, .72].forEach(function (d) { on(f, c + d - .05, c + d + .05, 5, 8.7, .14, LINE); }); on(f, c - 1.45, c + 1.45, 7.55, 7.68, .14, LINE); on(f, c - 1.45, c + 1.45, 6.2, 6.3, .14, LINE); if (k === 5 || k === 6) poly(f, arch(c, 1.3, -9, -5.6, 6), .05, DARK); });
      ngon(cx, cy, 7.75, 8, a0).forEach(function (q) { tur(q[0], q[1], 1.1, 7.9, 9.2, 12.9, 0, null, WARM); });
      wall(U, 11.8, 17.2, WARM); wall(C, 16.9, 17.8, PALE); R.cap(ring(C), [], Z(16.9), LINE, true); sheet(C, 17.8); sides(C).forEach(function (f) { merl(f, 0, f.L, 17.8, 1.3, .4, PALE); });
      sides(U).forEach(function (f, k) { var c = f.L / 2; [-1.02, 1.02].forEach(function (d) { poly(f, arch(c + d, .56, 13.6, 15.1, 6), .05, GLASS); }); if (k % 2) [-.6, .6].forEach(function (d) { on(f, c + d - .42, c + d + .42, 16, 16.85, .05, DARK); }); });
      var D = ngon(cx, cy, 3.9, 8, a0); wall(D, 17.7, 19.7, WARM); sheet(D, 19.7, PALE); on(F(D[0], D[1]), 0, 1, 19.3, 19.7, .05, PALE); R.lathe(p[0], p[1], [[3.05, Z(19.7)], [3.05, Z(20.2)], [.05, Z(27.3)]], 16, RED); R.member([p[0], p[1], Z(27.2)], [p[0], p[1], Z(30.4)], .1, .1, LINE); })();

    /* the covered drive before the door */
    (function () { var Q = [[232.6, -6.8], [203.7, -11.2], [204.2, -18.9], [194, -31.5], [205.1, -39.8], [236.5, -35.4]], e = [[205.1, -39.8], [236.5, -35.4], [232.6, -6.8], [203.7, -11.2]], k; wall(Q, -.5, 2.5, SAND); sheet(Q, 2.3); R.cap(ring(Q), [], Z(-.5), SAND2, true);
      for (k = 0; k < 3; k++) { var f = F(e[k], e[k + 1]); merl(f, 0, f.L, 2.5, 1.7, .45, PALE); [.25, 1, 1.7].forEach(function (z) { on(f, 0, f.L, z, z + .18, .06, WARM); }); }
      // a broad pier at every outer corner, an archway through each
      [[1, 0], [2, 0], [0, 6], [2, 23]].forEach(function (t) { var f = F(e[t[0]], e[t[0] + 1]), a = t[1] + .3, b = a + 5; out(f, a, b, G, -.4, -5.3, -.3, SAND2, 0, 1); poly(f, arch((a + b) / 2, 1.25, -9, -5.2, 6), -.25, DARK); var g = F([f(b, -.3)[0] + X0, f(b, -.3)[1] + Y0], [f(b, -5.3)[0] + X0, f(b, -5.3)[1] + Y0]); poly(g, arch(2.5, 1.25, -9, -5.2, 6), .05, DARK); }); })();

    /* the north wing: three floors of rooms, green awnings over the top row */
    (function () { var W = [[174.3, 86.1], [195, 77.4], [208.5, 115.6], [213.3, 121], [247.1, 134.5], [239.8, 152.4], [194, 133.5]], fs = [F(W[1], W[2]), F(W[3], W[4])], k; wall(W, G, 7.3, SAND); sheet(W, 6.7); para([W[2], W[3], W[4], W[5], W[6], W[0]], 6.7, 7.3, 2.2, PALE); para([[198, 86], W[2]], 6.7, 7.3, 2.2, PALE);
      fs.forEach(function (f, s) { var a = s ? .6 : 10.2, n = Math.floor((f.L - a - .4) / 4.1), w = (f.L - a - .4) / n; for (k = 0; k < n; k++) { var c = a + w * (k + .5); [[2.4, 4.9], [-1.1, 1.3], [-4.6, -2.2]].forEach(function (z) { on(f, c - 1.45, c - .1, z[0], z[1], .05, PANE); on(f, c + .1, c + 1.45, z[0], z[1], .05, PANE); }); out(f, c - w / 2 - .32, c - w / 2 + .32, G, 6.2, 0, .5, PALE);
          var q = [[c - 1.6, 4.5, 1.2], [c + 1.6, 4.5, 1.2], [c + 1.6, 5.8, .1], [c - 1.6, 5.8, .1]]; R.facePoly(q.map(function (v) { return [f(v[0], v[2]), Z(v[1])]; }), AWN, { toward: [f.o[0], f.o[1], 1] }); } });
      // the high block at its south end and its two round corners
      var B = [[188.4, 80.2], [195, 77.4], [198.2, 86.4], [191.6, 89.2]]; wall(B, G, 12.9, WARM); sheet(B, 12.5); para(B.concat([B[0]]), 12.5, 12.9, 1.7, PALE); var g = F(B[1], B[2]); for (k = 0; k < 4; k++) [2.4, 6.4].forEach(function (u) { on(g, u, u + .7, -4.4 + 4 * k, -3 + 4 * k, .05, PANE); });
      out(g, 1, 8, G, 3, 0, 3, SAND2); merl(g, 1, 8, 3, 1.7, .45, PALE, 2.65, 3); on(g, 2.6, 6.4, -6.5, -1.2, 3.05, DARK);
      on(F(B[0], B[1]), 0, 7, 11.7, 11.95, .05, PALE); tur(195.2, 77.2, 1.2, null, G, 13.6, 16, GREEN, WARM, 18.6); tur(197.2, 82, 1.2, null, G, 13.6, 16, GREEN, WARM, 18.6);
      tur(237.6, 142.2, 1, null, 6.6, 9.4, 11.8, LAV, PALE); tur(229, 147, 1.2, null, 6.6, 7.8, 10.6, GREEN, PALE); })();

    /* the south wing: two floors of rooms in the shape of a V round the pool, turrets on its edge */
    (function () { var W = [[83.1, -75.6], [86, -94.9], [126, -89.1], [163.2, -41.7], [148.2, -30.1], [116.4, -70.7]], a = F(W[2], W[3]), b = F(W[1], W[2]), k; wall(W, G, -.3, SAND2); sheet(W, -.6, FLAT); [a, b].forEach(function (f) { out(f, 0, f.L, -1.1, -.3, 0, .35, PALE, 1); merl(f, 0, f.L, -.3, 1.9, .4, PALE); });
      function pair(f, c) { [-.9, .9].forEach(function (d) { on(f, c + d - .76, c + d + .76, -3.8, -1.7, .05, PANE); on(f, c + d - .76, c + d + .76, -7.1, -4.6, .05, PANE); }); }
      for (k = 0; k < 7; k++) { pair(a, 8.5 + 7.55 * k); if (k < 6) out(a, 11.85 + 7.55 * k, 12.7 + 7.55 * k, G, -1.1, 0, .35, PALE); } for (k = 0; k < 4; k++) pair(b, 3.6 + 7.55 * k);
      // the entrance with the cream turret behind it
      out(b, 35.2, 39.6, G, -.1, 0, 2.2, PALE); poly(b, arch(37.4, 1.1, -9.2, -4.6, 6), 2.25, DARK); tur(125.4, -86.6, 1.45, null, -.6, 6.2, 9.8, PALE, PALE);
      tur(113.1, -89.6, 1.2, null, -.6, 1.9, 4.4, LAV, PALE, 6.4); tur(140.2, -70.2, 1.2, null, -.6, 2.2, 4.7, GREEN, PALE, 6.8); tur(154, -52.6, 1.2, null, -.6, 2.2, 5, LAV, PALE, 7); })();

    /* the garage: rows of dark openings either side of a blank wall, an open stair at its corner */
    (function () { var W = [[91.8, -192.7], [120.2, -192.7], [120.2, -187.9], [125.6, -187.9], [125.1, -111.4], [90.3, -111.4], [90.3, -116.2], [84.1, -116.2], [85, -187.4], [91.8, -187.4]], s = F(W[0], W[1]), t = F(W[2], W[3]), e = F(W[3], W[4]), w = F(W[7], W[8]), v = F(W[8], W[9]), k, q; wall(W, G, 10.9, SAND2); sheet(W, 9.9, FLAT); para(W.concat([W[0]]), 9.9, 10.9, 0, SAND2);
      on(s, 8.6, 19.6, G, 10.9, .05, PALE); [8.8, 5.15, 1.55, -2.1].forEach(function (z) { on(s, .6, 8.4, z - 1.35, z, .05, DARK); on(s, 19.8, 27.7, z - 1.35, z, .05, DARK); on(t, .3, 5.1, z - 1.35, z, .05, DARK); for (q = 0; q < 6; q++) { on(e, 1.5 + 12.5 * q, 12.5 + 12.5 * q, z - 1.35, z, .05, DARK); if (q < 5) on(w, 3 + 13.6 * q, 14.6 + 13.6 * q, z - 1.35, z, .05, DARK); } });
      on(v, .8, 6.6, G, 9.6, .05, DARK); for (k = 0; k < 4; k++) { var z = 8.6 - 3.62 * k; poly(v, [[.8, z], [6.6, z - 2.6], [6.6, z - 1.7], [.8, z + .9]], .1, WARM); }
      tur(126.5, -160, 1.25, 8.2, 9, 14.2, 16.3, TEAL, WARM, 18); tur(124.2, -135, 1.2, null, 9.9, 12.2, 14.3, TEAL, WARM, 16); })();

    /* the yard behind: the plain block west of the hall, three sheds, and the water tanks on the hill */
    (function () { var W = [[135.7, 36.7], [96.6, 31.4], [101.9, -3], [141, 1.9]]; wall(W, G, 5.8, PALE); sheet(W, 5.3); para(W.concat([W[0]]), 5.3, 5.8, 0, PALE); unit(121, 14, 5.3, 4, 4, 3, .14); unit(127, 16, 5.3, 5, 4, 2.6, .14);
      [[[107.2, 75], [105.3, 87.1], [93.2, 85.1], [95.2, 73], 10.6, 12.2, WARM, WHITE], [[119.8, 82.7], [117.4, 95.3], [109.2, 93.9], [111.1, 81.3], 13, 14.4, SHED, SHED], [[86, 68.7], [86, 79.3], [75.4, 79.8], [74.9, 69.2], 7.4, 9, WARM, BROWN]].forEach(function (s) { var f = F(s[3], s[0]), l = f.L, d = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]), g = F(s[1], s[2]); wall(s.slice(0, 4), G, s[4], s[6]); [f, g].forEach(function (h) { poly(h, [[0, s[4]], [l, s[4]], [l / 2, s[5]]], 0, s[6]); });
        [0, 1].forEach(function (k) { R.asRoof(function () { R.facePoly([[f(k * l, .3), Z(s[4])], [f(l / 2, .3), Z(s[5])], [f(l / 2, -d - .3), Z(s[5])], [f(k * l, -d - .3), Z(s[4])]], s[7], { toward: [0, 0, 1] }); }); }); });
      [[79.2, 266, 6.6, 34], [79.5, 241.8, 6.6, 34], [91, 253.2, 4.8, 34], [124.9, 252.3, 12, 35.5], [80.9, 287.3, 12, 34.5]].forEach(function (t) { var p = T(t); R.lathe(p[0], p[1], [[t[2], -1], [t[2], Z(t[3])]], 20, WHITE); R.asRoof(function () { R.lathe(p[0], p[1], [[t[2], Z(t[3])], [0, Z(t[3] + t[2] / 10)]], 20, WHITE); }); }); })();
    var res = R.finish();
    // pinholes: each holds the middle of one of the map's own blocks and no sample point of the far ground
    res.masks = [[160.4, 16.6, 174.6, 29.6], [98.7, -158.1, 112.9, -145.1], [200.0, 112.8, 213.0, 124.7], [117.6, -73.1, 130.6, -61.6], [104.6, -23.4, 117.6, -12.3], [114.1, 10.3, 125.3, 23.3], [211.0, -30.7, 220.9, -17.7], [98.7, 73.6, 106.7, 86.6], [72.8, 259.4, 82.0, 272.4], [72.8, 236.7, 85.8, 248.1], [74.1, 66.3, 87.1, 80.7], [107.9, 81.7, 120.9, 96.1], [83.2, 246.6, 97.5, 259.6], [118.4, 245.8, 128.3, 258.8], [74.4, 283.2, 87.4, 293.8]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(T); });
    res.plants = [H, TW, [[140, -20.9], [149.2, -19.4], [146.3, -3.9], [137.1, -5.4]], [[232.6, -6.8], [203.7, -11.2], [204.2, -18.9], [194, -31.5], [205.1, -39.8], [236.5, -35.4]], [[174.3, 86.1], [195, 77.4], [208.5, 115.6], [213.3, 121], [247.1, 134.5], [239.8, 152.4], [194, 133.5]], [[83.1, -75.6], [86, -94.9], [126, -89.1], [163.2, -41.7], [148.2, -30.1], [116.4, -70.7]],
      [[84.1, -192.7], [125.6, -192.7], [125.1, -111.4], [84.1, -111.4]], [[135.7, 36.7], [96.6, 31.4], [101.9, -3], [141, 1.9]], [[199.8, 13], [208.5, 14], [205.6, 32.4], [197.4, 31.4]], [[74, 68], [121, 68], [121, 96], [74, 96]]].map(function (a) { return K.offset(ring(a), -1.5); });
    return res;
  }
});
})();
