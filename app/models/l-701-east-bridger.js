/* Landmark: the office building at 701 East Bridger Avenue, corner of 7th Street. Not a project: no dot, no card.
   Sources and every figure: models/notes-701-east-bridger.md (2026-12-23).
   - Outline: OpenStreetMap ways 227014244 (building, 45.7 x 27.8 m) and 227014246 (parking decks behind).
   - Look and heights: one Wikimedia Commons photograph of 2022-03-29, from the corner of Bridger and 7th: the south and west sides, measured on it.
   In no picture, left plain: north side, east side, the roof inside the metal wings, the decks behind but for their west end.
   Drawn in the building's own grid: u along Bridger Avenue toward the east-south-east, v away from Bridger; 0,0 at the corner of Bridger and 7th.
   Heights are read from the photograph with the avenue at the corner at -0.35; all are lifted by that. */
(function () {
'use strict';
VDMModels.define('L-701-east-bridger', {
  name: '701 East Bridger Avenue',
  category: 'Non-Tourism',
  lng: -115.139465, lat: 36.165992,
  clear: 8, rot: -28.36,
  note: 'Outline: OpenStreetMap ways 227014244 and 227014246 (saved 2026-12-22). Look and heights: one Wikimedia Commons photograph of 2022-03-29, south and west sides ' +
    '(parapet 31 m, stair tower 37 m, metal wings 34 m, measured by us; the City of Las Vegas layer gives 90 ft, 27.4 m). ASSUMED: how far the metal wings reach in over the roof ' +
    'and the roof between them. The north and east sides are in no picture and are plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#aaa69d', glass: '#1f4a86', coat: .3, light: '#ffe2ae' } });
    function g(u, v) { return [u - 22.7, v - 13.95]; }
    function zz(y) { return y <= -.34 ? 0 : y + .35; }
    var W = 45.7, D = 27.8, H = 31, HT = 36.57, FR = .35, P = 4.06, i, j, k;

    var CON = R.L.paint('#b3a48b', .02), CONW = R.L.paint('#a59f93', .02), CON2 = R.L.paint('#a3937a', .02), FRW = R.L.paint('#918a7b', .02), FRS = R.L.paint('#ab9b81', .02), CHK = R.L.paint('#918572', .02), JNT = R.L.paint('#6f695d', .01), PALE = R.L.paint('#c6c1b4', .02),
      WHITE = R.L.paint('#d3cbbb', .02), RAIL = R.L.paint('#c4c4be', .02), AWN = R.L.paint('#8f9aa6', .02), SOFF = R.L.paint('#8d877b', .01), CEIL = R.L.paint('#a19a8c', .01), BACK = R.L.paint('#2a2721', .01), FLOOR = R.L.paint('#77736b', .01),
      METAL = R.L.paint('#86847f', .02), EDGE = R.L.paint('#b9b8b2', .02), UND = R.L.paint('#8c877c', .01), RIB = R.L.paint('#5f5a50', .01), RUST = R.L.paint('#75493a', .02), DECK = R.L.paint('#7f796e', .01), MULL = R.L.paint('#b9bcbc', .02), LOUV = R.L.paint('#b9b3a6', .02), DARK = R.L.paint('#1d1c1a', .01), LAMP = R.L.light('#ffe6bd', .9);
    function gl(lit, alb) { return R.facade('glass', { H: 60, lit: lit, albedo: alb, coat: .3, light: '#ffe2ae' }); }
    var GLASS = [gl(.05, '#214f8e'), gl(.18, '#1d4680'), gl(.08, '#28599a')], SHOP = gl(.28, '#22344a');

    function poly(q, L, o) { R.facePoly(q.map(function (p) { return [[p[0], p[1]], p[2]]; }), L, o); }
    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function F(u0, v0, u1, v1) { return face(g(u0, v0), g(u1, v1)); }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], zz(y0), zz(y1), L, zz(y0), s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], zz(y0), zz(y1), L, zz(y0), 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], zz(y), L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, back) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); if (back) R.walls([f.at(s1, o0), f.at(s0, o0)], zz(y0), zz(y1), L, 0, 0, true); }
    function cap(pts, y, L, down) { R.cap(K.orient(pts.map(function (p) { return g(p[0], p[1]); }), true), [], zz(y), L, down); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], zz(y0), zz(y1), L, zz(y0) - 7.45, .12 + 4.5 * (Math.floor(run / 3) % 97) + 1.5 * (run % 3), true); }
    /* cheeks of a hole in a wall whose face stands at o1, back at o0 */
    function cheeks(f, s0, s1, o0, o1, y0, y1, L, topL) { side(f, s0, o0, o1, y0, y1, L); side(f, s1, o0, o1, y0, y1, L, true); lid(f, s0, s1, o0, o1, y1, topL || L, true); }
    function rails(f, s0, s1, o, y, hs) { hs.forEach(function (h) { bar(f, s0, s1, o - .07, o, y + h - .035, y + h + .035, RAIL, true, true); }); var n = Math.max(1, Math.round((s1 - s0) / 2.4)); for (var q = 0; q <= n; q++) { var s = s0 + (s1 - s0 - .07) * q / n; flat(f, s, s + .07, o - .02, y, y + hs[hs.length - 1], RAIL); } }

    /* a wall with a grid of holes: cols [[s0, s1]], rows [[y0, y1]] from the top down; skip(c, r) leaves a hole out */
    function wall(f, s0, s1, y0, y1, cols, rows, L, hole, skip) {
      var y = y1, c, s; rows.forEach(function (r, ri) { flat(f, s0, s1, 0, r[1], y, L); s = s0; cols.forEach(function (q, ci) { if (skip && skip(ci, ri)) return; flat(f, s, q[0], 0, r[0], r[1], L); s = q[1]; hole(q[0], q[1], r[0], r[1], ci, ri); }); flat(f, s, s1, 0, r[0], r[1], L); y = r[0]; });
      flat(f, s0, s1, 0, y0, y, L);
    }
    /* a strip window: deep in the wall, with a sloping sill */
    function strip(f, d, ms, L) { return function (s0, s1, y0, y1, c) { var up = Math.min(.36, d * .52), yg = y0 + up, m = [s0].concat(ms[c] || [], [s1]); side(f, s0, -d, 0, y0, y1, CHK); side(f, s1, -d, 0, y0, y1, CHK, true); lid(f, s0, s1, -d, 0, y1, CHK, true);
      var a = f.at(s0, 0), b = f.at(s1, 0), q = f.at(s1, -d), r = f.at(s0, -d); poly([[a[0], a[1], zz(y0)], [b[0], b[1], zz(y0)], [q[0], q[1], zz(yg)], [r[0], r[1], zz(yg)]], L, { toward: [0, 0, 1] });
      for (var n = 1; n < m.length; n++) { pane(f, m[n - 1], m[n], -d, yg, y1, GLASS[Math.floor(R.rand() * 3)]); if (n > 1) flat(f, m[n - 1] - .035, m[n - 1] + .035, -d + .03, yg, y1, MULL); } flat(f, s0, s1, -d + .03, yg, yg + .06, MULL); flat(f, s0, s1, -d + .03, y1 - .06, y1, MULL); }; }
    var ROWS = []; for (k = 4; k >= 0; k--) ROWS.push([10.68 + 4.01 * k, 12.52 + P * k]); var GRV = [29.62, 25.56, 21.48, 17.4, 13.32];
    function grooves(f, s0, s1) { GRV.forEach(function (z) { flat(f, s0, s1, .012, z - .025, z + .025, JNT); flat(f, s0, s1, .012, z + .27, z + .32, JNT); }); }

    /* ================= Bridger Avenue: five office floors ================= */
    var S = F(0, 0, W, 0), ZF = 10.66, T0 = 19.17, T1 = 27.1;
    wall(S, 0, T0, ZF, H, [[.48, 9.47], [10, 18.89]], ROWS, CON, strip(S, .72, [[1.8, 3.16, 4.48, 5.82, 7.15, 8.43], [11.16, 12.37, 13.67, 15.02, 16.31, 17.67]], CON));
    wall(S, T1 - .13, W, ZF, H, [[26.97, 35.8], [36.42, 45.25]], ROWS, CON, strip(S, .72, [[28.3, 29.62, 30.89, 32.22, 33.57, 34.87], [37.4, 38.73, 40.08, 41.48, 42.84, 44.23]], CON));
    // the stair tower: a blank panel a hand proud of the wall, one window a floor
    var TS = F(T0, -.04, T1 - .13, -.04); wall(TS, 0, TS.l, ZF, HT, [[2.45, 4.42]], [28.7, 24.6, 20.5, 16.45, 12.35].map(function (z) { return [z - 1.95, z]; }), CON2, strip(TS, .28, [[2.95]], CON2));
    side(TS, 0, -.1, 0, ZF, HT, CON2, true); side(TS, TS.l, -.1, 0, ZF, HT, CON2); grooves(S, 0, T0); grooves(TS, 0, TS.l); grooves(S, T1, W);
    var TV = 7; R.walls([g(T0, TV), g(T0, -.04)], zz(30), zz(HT), CON2, 0, 0, true); R.walls([g(T1, -.04), g(T1, TV)], zz(30), zz(HT), CON, 0, 0, true); R.walls([g(T1, TV), g(T0, TV)], zz(30), zz(HT), CON, 0, 0, true); cap([[T0, -.04], [T1, -.04], [T1, TV], [T0, TV]], HT, DECK);

    /* ================= 7th Street: the same floors, a tall slot down to the street under the third bay ================= */
    var Wf = F(0, D, 0, 0), sv = function (v) { return D - v; }, V0 = 15.73, V1 = 20.9, ZS = 11.95;
    function vv(a) { return a.map(sv).reverse(); }
    wall(Wf, 0, D, 14, H, [vv([21.62, 26.68]), vv([15.74, 20.7]), vv([6.61, 14.86]), vv([.83, 5.8])], ROWS.slice(0, 4), CONW, strip(Wf, .45, [vv([22.7, 24.1, 25.55]), vv([17.2, 18.6, 20]), vv([7.6, 8.95, 10.3, 11.7, 13.05, 14.4]), vv([2.2, 3.53, 4.9])], CONW));
    // the fifth row is cut by the slot
    flat(Wf, sv(V1), sv(V0), 0, ZS, 14, CONW);
    wall(Wf, 0, sv(V1), ZF, 14, [vv([21.62, 26.68])], [ROWS[4]], CONW, strip(Wf, .45, [vv([22.7, 24.1, 25.55])], CONW)); wall(Wf, sv(V0), D, ZF, 14, [vv([6.61, 14.86]), vv([.83, 5.8])], [ROWS[4]], CONW, strip(Wf, .45, [vv([7.6, 8.95, 10.3, 11.7, 13.05, 14.4]), vv([2.2, 3.53, 4.9])], CONW));
    grooves(Wf, 0, D); [.38, .87, 6.05, 6.5, 14.95, 15.4, 20.8, 21.2].forEach(function (v) { flat(Wf, sv(v) - .025, sv(v) + .025, .014, 13.3, H, PALE); });

    /* the bare concrete frame of the two parking floors, a step proud, and the piers under it */
    function park(f, s0, s1, y0, y1, d, col) { cheeks(f, s0, s1, -Math.min(d, 1.1), 0, y0, y1, col, CEIL); if (d < 7) { flat(f, s0, s1, -d, y0, y1, BACK); side(f, s0, -d, -1.1, y0, y1, BACK); side(f, s1, -d, -1.1, y0, y1, BACK, true); lid(f, s0, s1, -d, 0, y1 - .002, CEIL, true); lid(f, s0, s1, -d, 0, y0, FLOOR); } for (var s = s0 + 1.6; s < s1 - 1; s += 3.4) { var p = f.at(s, -2.2); R.box(p[0], p[1], zz(y1) - .1, .9, .16, .08, 0, LAMP, LAMP); } }
    /* one open parking floor behind a street side: its ring (counter-clockwise, first edge = the open side) */
    function floorIn(ring, y0, y1) { var q = ring.map(function (p) { return g(p[0], p[1]); }); cap(ring, y0, FLOOR); cap(ring, y1 + .3, CEIL, true); for (var n = 1; n < q.length; n++) R.walls([q[(n + 1) % q.length], q[n]], zz(y0), zz(y1 + .3), BACK, 0, 0, true); }
    [[4.95, 6.74, .02], [7.8, 9.46, -FR + .02]].forEach(function (q) { var o = q[2]; floorIn([[o, o], [45.4, o], [45.4, 7], [7, 7]], q[0], q[1]); floorIn([[o, 15.6], [o, o], [7, 7], [7, 15.6]], q[0], q[1]); });
    function frame(f, s0, s1, holes, L) { var e = { l: f.l, at: function (s, o) { return f.at(s, (o || 0) + FR); } }; wall(e, s0, s1, 7.23, ZF, holes, [[7.8, 9.46]], L, function (a, b, y0, y1) { park(e, a, b, y0, y1, holes.length > 1 ? 7 : 5, CHK); rails(e, a, b, -.12, 7.8, [.16, .38, .6]); }); lid(f, s0, s1, 0, FR, ZF, L);
      var a = f.at(s0, FR), b = f.at(s1, FR), c = f.at(s1, 0), d = f.at(s0, 0); poly([[a[0], a[1], zz(7.23)], [b[0], b[1], zz(7.23)], [c[0], c[1], zz(6.74)], [d[0], d[1], zz(6.74)]], SOFF, { toward: [0, 0, -1] }); }
    frame(S, -FR, W, [[.86, 9.88], [10.44, 18.9], [22.25, 24.42], [27.63, 35.9], [36.5, 45.2]], FRS); side(S, W, 0, FR, 6.74, ZF, FRS);
    frame(Wf, sv(V0), D + FR, [vv([7.1, 15.4]), vv([1.22, 6.15])], FRW); side(Wf, sv(V0), 0, FR, 6.74, ZF, FRW, true);
    frame(Wf, 0, sv(V1), [vv([22.3, 27.4])], FRW); side(Wf, 0, 0, FR, 6.74, ZF, FRW, true); side(Wf, sv(V1), 0, FR, 6.74, ZF, FRW);
    // the open level above the shops: white panels with rails; metal shades; shop glass set back
    function low(f, cols, s0, s1, L, SD) { var s = s0; cols.forEach(function (q) { flat(f, s, q[0], 0, -.35, 6.74, L); s = q[1]; park(f, q[0], q[1], 4.95, 6.74, q[3] ? 5 : 7, CHK); rails(f, q[0], q[1], -.1, 4.95, [.18, .38, .58]); flat(f, q[0], q[1], 0, 3.42, 4.95, WHITE); flat(f, q[0], q[1], .012, 4.2, 4.23, PALE);
      bar(f, q[0] - .15, q[1] + .15, -.05, .5, 3.28, 3.46, AWN, true); cheeks(f, q[0], q[1], -SD, 0, -.35, 3.42, CHK, SOFF); lid(f, q[0], q[1], -SD, 0, -.3, FLOOR);
      if (q[3]) { flat(f, q[0], q[1], -SD, -.35, 3.42, CONW); return; } var g1 = q[2] || q[1], n = Math.max(1, Math.round((g1 - q[0]) / 1.26)); flat(f, g1, q[1], -SD, -.35, 3.42, CONW); flat(f, q[0], g1, -SD, -.35, .1, CON2); for (var m = 0; m < n; m++) { var a = q[0] + (g1 - q[0]) * m / n, b = q[0] + (g1 - q[0]) * (m + 1) / n; pane(f, a, b, -SD, .1, 2.84, SHOP); pane(f, a, b, -SD, 2.84, 3.42, SHOP); flat(f, Math.max(q[0], a - .04), a + .04, -SD + .03, .1, 3.42, MULL); } flat(f, q[0], g1, -SD + .035, 2.8, 2.92, MULL); });
      flat(f, s, s1, 0, -.35, 6.74, L); }
    low(S, [[.83, 9.85], [10.42, 19.1, 17.2]], 0, 19.1, CON, 1); low(S, [[27.6, 36.05], [36.6, 45.1]], 27.6, W, CON, 1);
    // the foot of the stair tower: a slit with a rail, louvres under it
    flat(S, 19.1, 22.28, 0, -.35, 6.74, CON2); flat(S, 24.5, 27.6, 0, -.35, 6.74, CON2); park(S, 22.28, 24.5, 4.45, 6.74, 4, CHK); rails(S, 22.28, 24.5, -.1, 4.45, [.2, .42, .64]); flat(S, 22.28, 24.5, -.12, .5, 4.45, CHK); side(S, 24.5, -.12, 0, .5, 4.45, CHK, true); side(S, 22.28, -.12, 0, .5, 4.45, CHK); for (i = 0; i < 20; i++) flat(S, 22.32, 24.46, -.09, .55 + i * .192, .66 + i * .192, LOUV); flat(S, 22.28, 24.5, 0, -.35, .5, CON2);
    low(Wf, [vv([22.35, 27.4]).concat([0, 1])], 0, sv(V1), CONW, .5); low(Wf, [vv([7.1, 15.4]), vv([1.22, 5.8])], sv(V0), D, CONW, 1);
    // the slot itself
    var SD = 5.2; side(Wf, sv(V1), -SD, 0, -.35, ZS, CONW); side(Wf, sv(V0), -SD, 0, -.35, ZS, CHK, true); flat(Wf, sv(V1), sv(V0), -SD, -.35, ZS, CHK); lid(Wf, sv(V1), sv(V0), -SD, 0, ZS, SOFF, true); lid(Wf, sv(V1), sv(V0), -SD, 0, -.3, FLOOR); pane(Wf, sv(V1) + 1, sv(V0) - 1, -SD + .03, -.2, 3, SHOP);

    /* north and east, in no picture: plain concrete with the floor joints */
    var E = F(W, 0, W, D), N = F(W, D, 0, D); [E, N].forEach(function (f) { flat(f, 0, f.l, 0, -.35, H, CON); grooves(f, 0, f.l); });
    /* parapet and roof */
    var RF = 30; cap([[.3, .3], [W - .3, .3], [W - .3, D - .3], [.3, D - .3]], RF, DECK); [[S, 0, T0], [S, T1, W], [E, 0, D], [N, 0, W], [Wf, 0, D]].forEach(function (q) { var f = q[0]; lid(f, q[1], q[2], -.3, 0, H, PALE); R.walls([f.at(q[2], -.3), f.at(q[1], -.3)], zz(RF), zz(H), CONW, 0, 0, true); });

    /* ================= the metal wings: level tops, bright edges, ribbed undersides falling inward ================= */
    var ZT = 33.95, FA = .3, SL = .27, BD = 6.1;
    /* outer = corners along the outer edge in order (going round with the outside on the right hand), inner = the same corners at the inner edge */
    function wing(outer, inner) { var n = outer.length, zi = ZT - FA - SL * BD;
      for (var q = 0; q + 1 < n; q++) { var a = outer[q], b = outer[q + 1], c = inner[q + 1], d = inner[q], A = g(a[0], a[1]), B = g(b[0], b[1]), C = g(c[0], c[1]), E2 = g(d[0], d[1]);
        R.walls([A, B], zz(ZT - FA), zz(ZT), EDGE, 0, 0, true); R.asRoof(function () { R.cap(K.orient([A, B, C, E2], true), [], zz(ZT), METAL); });
        poly([[A[0], A[1], zz(ZT - FA)], [B[0], B[1], zz(ZT - FA)], [C[0], C[1], zz(zi)], [E2[0], E2[1], zz(zi)]], UND, { toward: [0, 0, -1] });
        R.walls([C, E2], zz(RF), zz(ZT), METAL, 0, 0, true); R.walls([E2, C], zz(RF), zz(zi), DARK, 0, 0, true);
        // ribs square to the edge, stopped at the hips
        var L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy, ny = ux, s0 = (d[0] - a[0]) * ux + (d[1] - a[1]) * uy, s1 = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy;
        for (var s = .3; s < L - .1; s += .42) { var t = Math.min(1, s0 > .01 ? s / s0 : 1, s1 < L - .01 ? (L - s) / (L - s1) : 1), w = .13, pt = function (x, tt) { var pu = a[0] + ux * x + nx * BD * tt, pv = a[1] + uy * x + ny * BD * tt, m = g(pu, pv); return [m[0], m[1], zz(ZT - FA - SL * BD * tt) - .02]; }; if (t > .03) poly([pt(s, .01), pt(s + w, .01), pt(s + w, t), pt(s, t)], RIB, { toward: [0, 0, -1] }); }
      }
      [[0, 1], [n - 1, -1]].forEach(function (e) { var o = outer[e[0]], ii = inner[e[0]], O = g(o[0], o[1]), I = g(ii[0], ii[1]), nb = outer[e[0] + e[1]], G = g(nb[0], nb[1]); poly([[O[0], O[1], zz(ZT - FA)], [O[0], O[1], zz(ZT)], [I[0], I[1], zz(ZT)], [I[0], I[1], zz(zi)]], RUST, { from: [G[0], G[1], zz(ZT)] }); });
    }
    var OW = -2.15, OS = -1.8, ON = 29.65, OE = 47.9, U1 = 19.08, U2 = 27.25, a1 = OW + BD, b1 = OS + BD, b2 = ON - BD, a2 = OE - BD;
    wing([[U1, ON], [OW, ON], [OW, OS], [U1, OS]], [[U1, b2], [a1, b2], [a1, b1], [U1, b1]]);
    wing([[U2, OS], [OE, OS], [OE, ON], [U2, ON]], [[U2, b1], [a2, b1], [a2, b2], [U2, b2]]);
    // hip beams and slim posts on the parapet
    [[OW, OS, a1, b1], [OW, ON, a1, b2], [OE, OS, a2, b1], [OE, ON, a2, b2]].forEach(function (q) { var A = g(q[0], q[1]), B = g(q[2], q[3]); R.member([A[0], A[1], zz(ZT - FA) - .1], [B[0], B[1], zz(ZT - FA - SL * BD) - .1], .2, .14, UND); });
    [[.5, 26.8], [.5, 24.4]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], zz(RF), .12, .12, 2.85, 0, RAIL, RAIL); });

    /* ================= the parking decks behind: a blank stair tower and two open decks on 7th Street ================= */
    var GU = .7, GN = 39.9, GE = 43.5, TU = -1.1, TA = 33.6, GH = 10.2, gw = F(GU, TA, GU, D); wall(gw, 0, gw.l, 3.3, GH, [[0, gw.l]], [[7.1, 8.8], [4.45, 6.15]], CONW, function (a, b, y0, y1) { park(gw, a, b, y0, y1, 6, CHK); rails(gw, a, b, -.1, y0, [.2, .42]); }); flat(gw, 0, gw.l, -2.5, -.35, 3.3, BACK); side(gw, gw.l, -2.5, 0, -.35, 3.3, CHK, true); lid(gw, 0, gw.l, -2.5, 0, 3.3, SOFF, true); lid(gw, 0, gw.l, -2.5, 0, -.3, FLOOR);
    var gt = F(TU, GN, TU, TA), gs = F(TU, TA, GU, TA), gn = F(GE, GN, TU, GN), ge = F(GE, D, GE, GN); [gt, gs].forEach(function (f) { flat(f, 0, f.l, 0, -.35, GH, CONW); [8.9, 6.2, 3.7].forEach(function (z) { flat(f, 0, f.l, .012, z - .03, z + .03, JNT); flat(f, 0, f.l, .012, z + .25, z + .3, JNT); }); }); R.walls([g(GU, TA), g(2.6, TA)], 0, zz(3.3), CHK, 0, 0, true);
    flat(gs, .45, 1.35, .02, -.35, 2.05, PALE);
    [gn, ge].forEach(function (f) { flat(f, 0, f.l, 0, -.35, GH, CON); [8.9, 6.2, 3.7].forEach(function (z) { flat(f, 0, f.l, .012, z - .03, z + .03, JNT); }); });
    cap([[TU, TA], [2.6, TA], [2.6, GN], [TU, GN]], GH, DECK); R.walls([g(2.6, TA), g(2.6, GN)], zz(9.2), zz(GH), CONW, 0, 0, true); cap([[GU, D], [GE, D], [GE, GN], [2.6, GN], [2.6, TA], [GU, TA]], 9.2, DECK); R.walls([g(GE - .25, D), g(GE - .25, GN - .25), g(2.6, GN - .25)].reverse(), zz(9.2), zz(GH), CONW, 0, 0, true); cap([[GE - .25, D], [GE, D], [GE, GN], [2.6, GN], [2.6, GN - .25], [GE - .25, GN - .25]], GH, PALE); cap([[GU, D], [GU + .25, D], [GU + .25, TA], [GU, TA]], GH, PALE); R.walls([g(GU + .25, D), g(GU + .25, TA)], zz(9.2), zz(GH), CONW, 0, 0, true);

    /* the four fan palms on Bridger and the street tree on 7th, as in the photograph */
    var TRK = R.L.paint('#78614c', .02), LEAF = [R.L.leaf('#5c7038', .4), R.L.leaf('#4b6231', .4), R.L.leaf('#6d7a3f', .4)], DRY = R.L.leaf('#857a48', .3);
    function fan(u, v, h, rad) { var p = g(u, v), a0 = R.rand() * 6.28, zc = h - rad * .55; R.lathe(p[0], p[1], [[.42, 0], [.28, .9], [.22, zc]], 6, TRK); R.lathe(p[0], p[1], [[.24, zc - 1.5], [.52, zc - .9], [.3, zc]], 6, DRY);
      for (var q = 0; q < 24; q++) { var a = a0 + q * 2.4, up = 1.25 - q * .095, c = Math.cos(a), s = Math.sin(a), e = Math.cos(up), f = Math.sin(up), l1 = rad * (.42 + .1 * R.rand()), l2 = rad * (.52 + .1 * R.rand());
        (function () { R.surface(function (x, t) { var w = (t - .5) * 2.7, k = x * l2 * (Math.round(t * 8) % 2 ? .66 : 1), d = l1 + k * Math.cos(w), m = k * Math.sin(w); return [p[0] + c * e * d - s * m, p[1] + s * e * d + c * m, zc + f * d - .16 * x * x * rad - Math.abs(m) * .3]; }, 1, 8, LEAF[q % 3], { both: true }); })(); } }
    fan(4.8, -1.9, 8.2, 1.9); fan(14, -2.4, 11.4, 2); fan(30.2, -2.9, 9.4, 1.8); fan(38.8, -2.9, 9.4, 1.8);
    // street tree: a few crowns of leaves, not one ball
    var tr = g(-2.2, 9.6); R.lathe(tr[0], tr[1], [[.13, 0], [.09, 3]], 5, R.L.paint('#5c4a38', .01)); [[0, 0, 3.9, 1.35], [.9, .5, 3.3, 1.05], [-.95, .4, 3.4, 1.1], [.1, -.9, 3.1, 1], [-.3, .7, 4.7, .9]].forEach(function (q, n) { R.lathe(tr[0] + q[0], tr[1] + q[1], [[.1, q[2] - q[3]], [q[3] * .85, q[2] - q[3] * .5], [q[3], q[2]], [q[3] * .7, q[2] + q[3] * .6], [.05, q[2] + q[3] * .95]], 7, R.L.leaf(n % 2 ? '#587238' : '#4c6632', .35), n); });
    [[1.5, -.7], [5.6, -.7], [8.4, -.6], [11.6, -.7], [16, -.7], [24.5, -.8], [26.2, -.9], [-1, 3], [-1, 6.4], [-1.1, 11.4], [-1.1, 13.4]].forEach(function (q, n) { var p = g(q[0], q[1]); [[0, 0, .5, 1], [.35, .2, .36, .75], [-.3, .22, .38, .82]].forEach(function (b, m) { var h = b[3] * (1.05 + (n % 3) * .22); R.lathe(p[0] + b[0], p[1] + b[1], [[b[2] * .5, 0], [b[2], h * .45], [b[2] * .8, h * .8], [.04, h]], 6, R.L.leaf((n + m) % 3 ? '#54632f' : '#77733a', .3), n + m); }); });

    var r = R.finish();
    r.masks = [K.offset(K.orient([[0, 0], [W, 0], [W, D], [0, D]].map(function (q) { return g(q[0], q[1]); }), true), -.15), K.offset(K.orient([[GU, D], [GE, D], [GE, GN], [TU, GN], [TU, TA], [GU, TA]].map(function (q) { return g(q[0], q[1]); }), true), -.15)];
    if (/[?&]lmstats=(1|701)/.test(location.search)) console.log('LMSTATS L-701-east-bridger tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
