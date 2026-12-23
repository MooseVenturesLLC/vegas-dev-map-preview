/* Landmark: Don Laughlin's Riverside Resort, Casino Drive, Laughlin. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w14.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Heights, windows, signs: read by us from four photographs fitted together (June 2008, April 2015, September 2018, January 2022). Heights good to about 1.5 m, places along the walls to about 3 m.
   - Colors: the daylight pictures of 2015 and 2018. The gold metal band looks green in the shade of the 2018 picture.
   - West side of the south tower, the casino's land side and roofs: drawn plainly, assumed.
   Metres east (x) and north (y) of the point -114.571476, 35.166851 (ZX, ZY = that point in the measuring frame). */
(function () {
'use strict';
VDMModels.define('L-riverside', {
  name: 'Riverside Resort',
  category: 'Tourism',
  lng: -114.571476, lat: 35.166851,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Heights, window rows and signs fitted by us on photographs of 2008 to 2022, heights good to about 1.5 m, places along the walls to about 3 m. ' +
    'Assumed: the west side of the south tower, the land side of the casino, all roofs. The pool deck by the river is not drawn.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b0aca2', glass: '#2a2c31', coat: .3, light: '#ffd9a0' } });
    var P = R.L.paint, i, k, m, ZX = 137, ZY = 150, DZ = 4.9;
    var WHITE = P('#aba79d', .02), WHITE2 = P('#98948b', .02), GOLD = P('#726045', .01), GOLD2 = P('#62533c', .01), RED = P('#6b1e20', .02), LET = P('#c4c0b6', .05), PANE = P('#2f3237', .02), PANE2 = P('#3a3d42', .02), LIT = P('#8c7f69', .16, '#ffe6c4'),
      ROOF = P('#85817a', .01), UNIT = P('#77756f', .01), GRAY = P('#6f6d69', .01), BRONZE = P('#40352b', .02), DARK = P('#1d1c1c', .01), SLAT = P('#4d3a2b', .01), RAIL = R.L.mesh('#aba79d', .45, .3);
    function G(q) { return [q[0] - ZX, q[1] - ZY]; }
    function gs(r) { return r.map(G); }
    function strip(pts, z0, z1, L) { R.walls(gs(pts), z0 + DZ, z1 + DZ, L, 0, 0, true); }                    // faces the right of its direction
    function wall(r, z0, z1, L) { R.walls(K.orient(gs(r), true), z0 + DZ, z1 + DZ, L, 0); }
    function cap(r, z, L, down) { var q = K.orient(gs(r), true); if (down) R.cap(q, [], z + DZ, L, true); else R.asRoof(function () { R.cap(q, [], z + DZ, L); }); }
    function block(r, z0, z1, L, T) { wall(r, z0, z1, L); var q = K.orient(gs(r), true), n = K.offset(q, .4); R.asRoof(function () { R.band(q, n, z1 + DZ, z1 + DZ, L); R.walls(n.slice().reverse(), z1 - .7 + DZ, z1 + DZ, WHITE2, 0); R.cap(n, [], z1 - .7 + DZ, T || ROOF); }); }
    function rect(x0, x1, y0, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
    function poly(pts, L, o) { R.facePoly(pts.map(function (q) { return [G(q), q[2] + DZ]; }), L, o); }
    var seed = 7; function glass() { seed = (seed * 1103 + 12345) % 65521; var q = seed / 65521; return q < .033 ? LIT : q < .4 ? PANE2 : PANE; }
    // a wall as a line A to B, outside on the right: at(a, o) = a metres along, o metres out
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; return { l: l, d: d, n: [d[1], -d[0]], at: function (a, o) { return [A[0] + d[0] * a + d[1] * (o || 0), A[1] + d[1] * a - d[0] * (o || 0)]; } }; }
    function on(w, a, b, z0, z1, L, o) { strip([w.at(a, o == null ? .06 : o), w.at(b, o == null ? .06 : o)], z0, z1, L); }
    // letters from plain strokes, each in a box 0..1 wide and high
    var bar = function (a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }, E0 = [bar(0, .3, 0, 1), bar(0, 1, .8, 1), bar(0, .85, .41, .59), bar(0, 1, 0, .2)], GL = {
      R: [bar(0, .3, 0, 1), bar(0, .9, .8, 1), bar(0, .9, .38, .56), bar(.68, 1, .46, .92), [[.42, .42], [.74, .42], [1, 0], [.68, 0]]], I: [bar(.33, .67, 0, 1)], V: [[[0, 1], [.32, 1], [.62, 0], [.38, 0]], [[.68, 1], [1, 1], [.62, 0], [.38, 0]]], E: E0,
      S: [bar(0, 1, .8, 1), bar(0, .3, .45, .9), bar(0, 1, .41, .59), bar(.7, 1, .1, .55), bar(0, 1, 0, .2)], D: [bar(0, .3, 0, 1), bar(0, .88, .8, 1), bar(0, .88, 0, .2), bar(.7, 1, .1, .9)], C: [bar(0, .3, 0, 1), bar(0, 1, .8, 1), bar(0, 1, 0, .2)],
      A: [bar(0, .3, 0, 1), bar(.7, 1, 0, 1), bar(0, 1, .8, 1), bar(.2, .8, .36, .54)], N: [bar(0, .3, 0, 1), bar(.7, 1, 0, 1), [[0, 1], [.32, 1], [1, 0], [.68, 0]]], O: [bar(0, .3, 0, 1), bar(.7, 1, 0, 1), bar(.2, .8, .8, 1), bar(.2, .8, 0, .2)], H: [bar(0, .3, 0, 1), bar(.7, 1, 0, 1), bar(.2, .8, .41, .59)], T: [bar(0, 1, .8, 1), bar(.35, .65, 0, 1)], L: [bar(0, .3, 0, 1), bar(0, 1, 0, .2)] };
    function word(w, s, a, b, z, h, L, o) { var n = s.length, p = (b - a) / n, f = { toward: [w.n[0], w.n[1], 0] }; s.split('').forEach(function (c, q) { (GL[c] || []).forEach(function (g, j) { poly(g.map(function (t) { return w.at(a + p * (q + .1 + .78 * t[0]), (o || .7) + .008 * j).concat(z + t[1] * h); }), L, f); }); }); }
    // a red name board with pointed ends
    function board(w, a, b, z0, z1, o) { var e = (z1 - z0) * .22, c = (z0 + z1) / 2; poly([[a + e, z0], [b - e, z0], [b, c], [b - e, z1], [a + e, z1], [a, c]].map(function (t) { return w.at(t[0], o).concat(t[1]); }), RED, { toward: [w.n[0], w.n[1], 0] }); }

    /* ================= the south tower: 22 rows of rooms on a tall base, gold band, lounge on the south end ================= */
    // s = metres north along its east wall, t = metres in from that wall
    var W0 = [147.7, 113.7], UX = .0705, UY = .9975; function T(s, t) { return [W0[0] + UX * s - UY * (t || 0), W0[1] + UY * s + UX * (t || 0)]; }
    var BODY = [T(1.3, 0), T(87.9, 0), T(87.9, 21.7), T(1.3, 21.7), T(-3, 17.4), T(-3, 4.4)], POD = [T(-3.6, -.3), T(88.2, -.3), T(88.2, 22), T(-3.6, 22)], ZR = 72.2, DR = 2.695;
    wall(POD, -5.6, 14.6, WHITE); cap(POD, 14.6, WHITE2); wall(BODY, 14.6, 73.9, WHITE);
    var EW = line(T(0), T(88)), WW = line(T(88, 21.7), T(0, 21.7)), NW = line(T(87.9, 0), T(87.9, 21.7)), SW = line(T(-3, 17.4), T(-3, 4.4)), CH = line(T(-3, 4.4), T(1.3, 0)), CW = line(T(1.3, 21.7), T(-3, 17.4));
    for (k = 0; k < 22; k++) { var z = ZR - DR * k;
      for (i = 0; i < 19; i++) { var s = 13 + 4 * i; on(EW, s - .95, s + .95, z - 1, z + 1.1, glass()); on(WW, 88 - s - .95, 88 - s + .95, z - 1, z + 1.1, glass()); }
      on(EW, 11.9, 87.2, z - 1.4, z - 1.15, WHITE2, .45); on(EW, 11.9, 87.2, z - 1.15, z - .3, RAIL, .45); on(WW, .7, 76.2, z - 1.4, z - 1.15, WHITE2, .45);
      // corner windows and the balconies of the south end
      on(CH, 1.6, 4.1, z - 1, z + 1.1, PANE); on(CW, 2, 4.5, z - 1, z + 1.1, PANE); on(EW, 3.1, 6.9, z - 1, z + 1.1, PANE2); on(EW, 2.3, 7.5, z - 1.4, z - 1.15, WHITE2, 1.3); on(EW, 2.3, 7.5, z - 1.15, z - .2, WHITE, 1.3); cap([EW.at(2.3), EW.at(7.5), EW.at(7.5, 1.3), EW.at(2.3, 1.3)], z - 1.4, WHITE2, true);
      on(SW, .5, 12.5, z - 1.1, z + 1.1, DARK); on(SW, 0, 13, z - 1.4, z - .25, WHITE, .5); }
    on(SW, 6.2, 6.8, 14.6, 73.9, WHITE, .52);
    // the white shaft on the river side with its gold box
    block([T(7.6, 0), T(7.6, -1.6), T(11.8, -1.6), T(11.8, 0)], 14.6, 85, WHITE); wall([T(5.8, -1.9), T(12.4, -1.9), T(12.4, 4.4), T(5.8, 4.4)], 85, 89.4, GOLD); cap([T(5.8, -1.9), T(12.4, -1.9), T(12.4, 4.4), T(5.8, 4.4)], 89.4, ROOF); cap([T(5.8, -1.9), T(12.4, -1.9), T(12.4, 4.4), T(5.8, 4.4)], 85, GOLD2, true);
    // the gold band
    var CR = K.offset(K.orient(gs(BODY), true), -.7), cz = function (z0, z1, L) { R.walls(CR, z0 + DZ, z1 + DZ, L, 0); }; cz(73.9, 78.4, GOLD); R.cap(CR, [], 73.9 + DZ, WHITE2, true); R.asRoof(function () { R.cap(CR, [], 78.4 + DZ, ROOF); });
    // the lounge over its south end: gold, glass, gold
    var LG = [T(1, -.7), T(28, -.7), T(28, 22.4), T(1, 22.4), T(-3.7, 17.7), T(-3.7, 4.1)], LI = [T(1.7, .6), T(27, .6), T(27, 21.1), T(1.7, 21.1), T(-2.3, 17), T(-2.3, 4.8)];
    wall(LG, 78.4, 79.4, GOLD); cap(LG, 79.4, WHITE2); wall(LI, 79.4, 82.6, PANE); wall(LG, 82.6, 85.4, GOLD); cap(LG, 82.6, GOLD2, true); cap(LG, 85.4, ROOF); [T(27.4, .2), T(27.4, 21.4), T(20, .2)].forEach(function (q) { wall(rect(q[0] - .4, q[0] + .4, q[1] - .4, q[1] + .4), 79.4, 82.6, WHITE); });
    block([T(56, 6), T(77, 6), T(77, 16), T(56, 16)], 77.7, 81.5, GOLD);
    // names: RIVERSIDE on both long sides, the R with its long tail on both ends
    board(EW, 29.8, 68.7, 74, 78.3, .78); word(EW, 'RIVERSIDE', 32.4, 66.6, 74.7, 2.9, LET, .84); board(WW, 19.3, 58.2, 74, 78.3, .78); word(WW, 'RIVERSIDE', 21.9, 55.8, 74.7, 2.9, LET, .84);
    [[NW, 3.2, 19.4], [SW, .2, 12.8]].forEach(function (q) { var w = q[0], l = q[2] - q[1], f = { toward: [w.n[0], w.n[1], 0] }; board(w, q[1], q[2], 74, 78.3, .78); word(w, 'R', q[1] + l * .16, q[1] + l * .42, 74.9, 2.8, LET, .84);
      for (k = 0; k < 6; k++) { var a0 = l * (.36 + .085 * k), a1 = l * (.36 + .085 * (k + 1)), h = function (n) { var x = n / 6; return 75.6 - 2.4 * x * (1 - x) * 1.6 + 1.5 * x * x; }; poly([w.at(q[1] + a0, .85).concat(h(k) - .28), w.at(q[1] + a1, .85).concat(h(k + 1) - .28), w.at(q[1] + a1, .85).concat(h(k + 1) + .28), w.at(q[1] + a0, .85).concat(h(k) + .28)], LET, f); } });
    [15.3, 23.6, 71.7, 79.5].forEach(function (s) { on(EW, s - .6, s + .6, 74.6, 75.6, DARK, .74); });
    // the base: two bands of glass round the south end, big windows and gray vents on the river side, the drive-up entrance below
    var PS = line(T(-3.6, 22), T(-3.6, -.3)), PE = line(T(-3.6, -.3), T(88.2, -.3)); [[8.9, 11.6], [2.8, 5.5]].forEach(function (q, n) { on(PS, .4, 21.9, q[0], q[1], n ? PANE2 : PANE);
      [[.3, 3.2], [4.6, 8.8], [16.4, 22], [23.4, 29.8]].concat(n ? [] : [[39.8, 46]]).forEach(function (a) { on(PE, a[0], a[1], q[0], q[1], n && a[0] > 10 ? LIT : PANE); on(PE, (a[0] + a[1]) / 2 - .08, (a[0] + a[1]) / 2 + .08, q[0], q[1], WHITE2, .1); }); on(PE, 11.8, 14.2, q[0], q[1], DARK); });
    [[17.2, 13.2], [24.2, 13.2], [40.8, 13.2], [48.6, 13.2], [64, 13.2], [17.2, 7.3], [24.6, 7.3], [40.8, 7.3], [48.6, 7.3], [71, 7.3], [17.2, 1.5], [24.6, 1.5], [40.8, 1.5]].forEach(function (q) { on(PE, q[0], q[0] + 3, q[1] - .6, q[1] + .6, GRAY); });
    on(PS, .6, 21.8, -5, -.6, DARK); on(PE, .4, 8.6, -5, -.6, DARK); [0, 5.5, 11, 16.5, 21.6].forEach(function (a) { on(PS, a, a + .9, -5, -.4, WHITE, .3); }); [0, 3, 6, 9].forEach(function (a) { on(PE, a, a + .8, -5, -.4, WHITE, .3); }); on(PS, 0, 22.3, -.6, .9, WHITE, 1.1); on(PE, 0, 10, -.6, .9, WHITE, 1.1); cap([PS.at(0), PS.at(22.3), PS.at(22.3, 1.1), PS.at(0, 1.1)], .9, WHITE); cap([PE.at(0), PE.at(10), PE.at(10, 1.1), PE.at(0, 1.1)], .9, WHITE);

    /* ================= the casino between the towers: two glass floors to the river ================= */
    var CAS = [[131.3, 165.8], [132.2, 202.8], [171.3, 199.4], [171.8, 187.7], [191.1, 186.3], [193, 196], [215.7, 196.5], [216.2, 293.8], [201.7, 294.3], [167.9, 300.7], [67.6, 300.7], [62.3, 297.7], [62.8, 276.8], [67.1, 276.8], [66.7, 216], [69.1, 214], [96.1, 214.5], [95.6, 168.7]];
    block(CAS, -13, 7.7, WHITE);
    var CE = line([215.7, 196.5], [216.2, 293.8]), CS = line([193, 196], [215.7, 196.5]), CN = line([216.2, 293.8], [201.7, 294.3]);
    [[CE, 17], [CS, 4], [CN, 3]].forEach(function (q) { var w = q[0], n = q[1], b = w.l / n; [[2.8, 5.8, BRONZE], [-2, .9, BRONZE], [-8.5, -4, DARK]].forEach(function (r, c) { for (k = 0; k < n; k++) on(w, k * b + .5, (k + 1) * b - .5, r[0], r[1], c < 2 && (k * 5 + c * 3) % 13 === 0 ? LIT : r[2]); on(w, 0, w.l, r[1] + .3, r[1] + .8, WHITE2, .5); });
      for (k = 0; k <= n; k++) on(w, Math.max(0, k * b - .3), Math.min(w.l, k * b + .3), -13, 8.6, WHITE, .5); });
    // the small gabled lounge and the tall blank box beside it
    (function () { var a = 171.5, b = 191.3, y0 = 183, y1 = 200, zr = 11.4, ze = 7.6; wall(rect(a, b, y0, y1), -13, ze, WHITE); poly([[a, y0, ze], [b, y0, ze], [(a + b) / 2, y0, zr]], WHITE, { toward: [0, -1, 0] }); R.asRoof(function () { poly([[a - .4, y0 - .5, ze - .1], [a - .4, y1, ze - .1], [(a + b) / 2, y1, zr], [(a + b) / 2, y0 - .5, zr]], ROOF); poly([[b + .4, y0 - .5, ze - .1], [b + .4, y1, ze - .1], [(a + b) / 2, y1, zr], [(a + b) / 2, y0 - .5, zr]], ROOF); }); })();
    block(rect(196, 212, 200, 212), 6.9, 11.6, WHITE);
    [[80, 225, 14, 8], [110, 240, 10, 7], [150, 220, 16, 9], [150, 250, 9, 6], [185, 225, 12, 7], [185, 262, 10, 8], [90, 258, 12, 6], [118, 190, 8, 6], [205, 240, 6, 9]].forEach(function (q, n) { block(rect(q[0], q[0] + q[2], q[1], q[1] + q[3]), 6.9, 9 + (n % 3) * .7, UNIT, UNIT); });

    /* ================= the older north tower: a high east part with a rounded end, a lower west part ================= */
    var YS = 277, YN = 300.7, Z0 = 6.9, ZN = 31.6, DN = 2.67;
    wall(rect(117.5, 182, YS, YN), Z0, 40.2, WHITE); wall(rect(117.1, 182.4, YS - .4, YN + .4), 40.2, 43.5, GOLD); cap(rect(117.1, 182.4, YS - .4, YN + .4), 40.2, GOLD2, true); cap(rect(117.1, 182.4, YS - .4, YN + .4), 43.5, ROOF);
    wall(rect(70.5, 117.5, YS, YN), Z0, 35.2, WHITE); wall(rect(70.1, 117.4, YS - .4, YN + .4), 35.2, 37.6, GOLD); cap(rect(70.1, 117.4, YS - .4, YN + .4), 35.2, GOLD2, true); cap(rect(70.1, 117.4, YS - .4, YN + .4), 37.6, ROOF); block(rect(97.5, 101.9, YS - 1.1, YS + 1), Z0, 37.7, WHITE); on(line([97.5, YS - 1.1], [101.9, YS - 1.1]), 1.1, 1.8, Z0, 37.5, GRAY); block(rect(96.9, 117.3, YS - 1.4, YS + 7), 37.6, 41.2, WHITE);
    var NN = line([182, YN], [70.5, YN]), NS = line([70.5, YS], [182, YS]);
    // room faces: white frames standing out, dark rooms set between them
    function grid(w, a, b, n, top, rows) { var p = (b - a) / n, q, r; on(w, a - .2, b + .2, Z0, top + 1.6, WHITE2, .05); for (r = 0; r < rows; r++) { var zz = top - DN * r; for (q = 0; q < n; q++) on(w, a + p * q + .5, a + p * (q + 1) - .5, zz - 1.1, zz + 1.1, glass(), .1); on(w, a, b, zz - 1.45, zz - 1.1, WHITE, 1); on(w, a, b, zz - 1.1, zz - .3, RAIL, .95); }
      for (q = 0; q <= n; q++) { var c = w.at(a + p * q), d = w.at(a + p * q, 1); strip([w.at(a + p * q - .14, 1), w.at(a + p * q + .14, 1)], Z0, top + 1.6, WHITE); strip([d, c], Z0, top + 1.6, WHITE2); strip([c, d], Z0, top + 1.6, WHITE2); }
      on(w, a - .14, b + .14, top + 1.6, top + 2.3, WHITE, 1); R.asRoof(function () { cap([w.at(a - .14, 0), w.at(b + .14, 0), w.at(b + .14, 1), w.at(a - .14, 1)], top + 2.3, WHITE); }); }
    grid(NN, 16, 60.4, 14, ZN, 9); grid(NN, 65.4, 110.6, 15, 33, 10); grid(NS, .8, 26, 8, 32.8, 10); grid(NS, 32, 46.8, 5, 32.8, 10); grid(NS, 48.4, 67.6, 6, 28.8, 8); grid(NS, 79, 95.2, 5, 28.8, 8);
    for (k = 0; k < 7; k++) on(NS, 74, 75.4, 27 - DN * k, 27.8 - DN * k, PANE);
    on(NS, 65, 104, 32.6, 35.2, SLAT, .4); on(NN, 12.5, 15.5, 34.4, 39, DARK); board(NS, 56, 102, 40.4, 43.3, .5); word(NS, 'RIVERSIDE CASINO', 58.4, 99.6, 40.9, 1.9, LET, .56); board(NN, 21, 56, 40.4, 43.3, .5); word(NN, 'RIVERSIDE HOTEL', 23.2, 53.8, 40.9, 1.9, LET, .56); word(NN, 'CASINO', 22.4, 42, 35.7, 3.6, RED, .1);
    on(NN, 78, 98, 34.6, 38.4, DARK, .7);
    // the rounded river end
    var NO = [[182, 283], [187.4, 283], [191, 286.4], [191, 297.2], [187.6, 300.4], [182, 300.4]], no = K.offset(K.orient(gs(NO), true), -.6); wall(NO, Z0, 38.4, WHITE); R.walls(no, 38.4 + DZ, 41.4 + DZ, GOLD, 0); R.cap(no, [], 38.4 + DZ, GOLD2, true); R.asRoof(function () { R.cap(no, [], 41.4 + DZ, ROOF); });
    var NE = line([191, 286.4], [191, 297.2]), NC = line([187.4, 283], [191, 286.4]), ND = line([191, 297.2], [187.6, 300.4]), SB = line([182, 283], [187.4, 283]), NB = line([187.6, 300.4], [182, 300.4]);
    board(NE, -.6, 11.4, 38.5, 41.3, .7); word(NE, 'RIVERSIDE', .4, 10.4, 39, 1.8, LET, .76);
    for (k = 0; k < 11; k++) { var zz = 36.6 - DN * k; on(NC, 1, 4, zz - 1.1, zz + 1.1, PANE); on(ND, .7, 3.7, zz - 1.1, zz + 1.1, PANE); if (k < 2) on(NE, .6, 10.2, zz - 1, zz + 1.1, k ? PANE2 : LIT); else on(NE, 4, 6.8, zz - 1, zz + 1.1, PANE2); [[NE, .2, 10.6], [SB, .2, 4.6], [NB, .8, 5.2]].forEach(function (q, n) { if (n) on(q[0], q[1] + 1, q[2] - 1, zz - 1, zz + 1.1, PANE2); on(q[0], q[1], q[2], zz - 1.4, zz - .3, WHITE, .9); }); }
    (function () { var a = G([150, 289]); R.lathe(a[0], a[1], [[.35, 43.5 + DZ], [.08, 54 + DZ]], 4, GRAY); })();

    var r = R.finish();
    // the map's own shapes give way inside these outlines only: the south tower, and the casino with the north tower
    r.masks = [gs([[125.1, 111.3], [148.1, 109.6], [154.4, 201.5], [131.8, 203.2]]), gs(CAS)];
    return r;
  }
});
})();
