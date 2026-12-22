/* Landmark: Greenspun Hall, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-unlv.md, section UNLV-2 (2026-12-22).
   - Plan: the architects' own drawings as published by Architectural Record (2010-11-15, "Greenspun Hall"): site plan, floor
     plans and two sections, each with a scale bar. Read off in metres (u along the south front from the south-west corner,
     v north). Stood on OpenStreetMap way 27989850 (the map's footprint): its south front turns 3.58 degrees from east.
   - Heights: the tower 125 ft (38.1 m), the builder's release, clarkconstruction.com, 24 February 2009. The rest scaled off the
     sections by their bar: office wings 69 ft (21 m), stair pier 78 ft (23.9 m), the solar canopy's beams 74 ft (22.5 m) and
     panel tops 79 ft (24 m), the plaza deck 15.6 ft (4.75 m), the studio block 33 ft (10 m).
   - Look: UNLV's photographs (unlv.edu/maps/gua and unlv.edu/urbanaffairs/greenspun-hall): red sandstone base, tower and stair
     piers, pale tan upper floors with ribbon windows under white louvred sunshades, a grey metal and glass second floor, UNLV cut
     into the tower, GREENSPUN HALL on the studio block, ten rows of tilted solar panels on tall steel posts over a planted plaza.
   ASSUMED: window counts, the west wing's height (13 m, from the photographs), stair tread counts, plaza planting places. */
(function () {
'use strict';
VDMModels.define('L-greenspun-hall', {
  name: 'Greenspun Hall, UNLV',
  category: 'Non-Tourism',
  lng: -115.13794, lat: 36.10498,
  clear: 12, rot: 0,
  note: 'Plan and sections: Architectural Record, 2010-11-15 (scale bars). Tower 125 ft: Clark Construction, 2009-02-24. Look: UNLV ' +
    'photographs. Outline: OpenStreetMap way 27989850. Assumed: window counts, west wing 13 m, stair treads, planting places.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#d3bd94', glass: '#3f5663', coat: .45, light: '#ffe2b8', podium: '#a24a34' } });
    var PI = Math.PI, a = 3.58 * PI / 180, ca = Math.cos(a), sa = Math.sin(a), OX = -35.8, OY = -39.3;
    function P(u, v) { return [OX + u * ca - v * sa, OY + u * sa + v * ca]; }
    function P3(u, v, h) { var p = P(u, v); return [p[0], p[1], h]; }
    function bx(u0, u1, v0, v1, y0, y1, L, T) { if (L === PLANT) { var nu = Math.max(1, Math.round((u1 - u0) / 2.6)), nv = Math.max(1, Math.round((v1 - v0) / 2.4)), wu = (u1 - u0) / nu, wv = (v1 - v0) / nv; for (var a1 = 0; a1 < nu; a1++) for (var b1 = 0; b1 < nv; b1++) if ((a1 * 7 + b1 * 5 + nu) % 6) { var c1 = P(u0 + (a1 + .5) * wu, v0 + (b1 + .5) * wv); R.box(c1[0], c1[1], y0, wu - .5, wv - .5, (y1 - y0) * (.7 + .3 * ((a1 + b1) % 2)), a, PLANT, PLANT); } return; } var c = P((u0 + u1) / 2, (v0 + v1) / 2); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, y1 - y0, a, L, T || L); }
    function quad(u0, u1, v0, v1) { return [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]; }
    var RED = R.L.paving('#7f4839', .75, 0, true), TAN = R.L.paving('#b8a581', 1.5, 0, true), METAL = R.L.paint('#8d98a3', .02), SHADE = R.L.paint('#d9dde0', .02),
      STEEL = R.L.paint('#8a929b', .02), CONC = R.L.concrete(.01, '#bcb4a4'), ROOF = R.L.concrete(.005, '#a19e96'), PLANT = R.L.plant(1), PAVE = R.L.paving('#b3a596', .6, 6),
      SOIL = R.L.paint('#8e7355', .01), BUSH = R.L.leaf('#4c5d36', .1);
    function gl(lit, alb) { return R.facade('glass', { H: 60, lit: lit, albedo: alb || '#435a68', coat: .5, light: '#ffe2b8', fb: lit === 0 ? 2 : 0 }); }
    var WIN = gl(1), DIM = gl(0), LIT = gl(.9), LOB = gl(.75, '#4d5f68');

    /* windows in a face. side 'S','N','E','W'; at = the face's v (S,N) or u (E,W); from..to along it */
    function win(side, at, f, t, y0, y1, L) { var o = .07;
      if (L === WIN) { var ns = Math.max(1, Math.round((t - f) / 3)), ds = (t - f) / ns; for (var q = 0; q < ns; q++) win(side, at, f + q * ds, f + (q + 1) * ds, y0, y1, R.rand() < .26 ? LIT : DIM); return; }
      if (side === 'S') bx(f, t, at - o, at + .1, y0, y1, L); else if (side === 'N') bx(f, t, at - .1, at + o, y0, y1, L);
      else if (side === 'E') bx(at - .1, at + o, f, t, y0, y1, L); else bx(at - o, at + .1, f, t, y0, y1, L); }
    function mull(side, at, f, t, y0, y1, n) { for (var i = 0; i <= n; i++) { var x = f + (t - f) * i / n; win2(side, at, x - .05, x + .05, y0, y1); }
      win2(side, at, f, t, y0 - .08, y0 + .04); win2(side, at, f, t, y1 - .04, y1 + .08); }
    function win2(side, at, f, t, y0, y1) { var o = .14;
      if (side === 'S') bx(f, t, at - o, at, y0, y1, SHADE); else if (side === 'N') bx(f, t, at, at + o, y0, y1, SHADE);
      else if (side === 'E') bx(at, at + o, f, t, y0, y1, SHADE); else bx(at - o, at, f, t, y0, y1, SHADE); }
    /* a louvred sunshade: three slim blades standing off the wall */
    function shade(side, at, f, t, y) { for (var i = 0; i < 3; i++) { var d0 = .15 + i * .42, d1 = d0 + .26;
      if (side === 'S') bx(f, t, at - d1, at - d0, y, y + .07, SHADE); else if (side === 'N') bx(f, t, at + d0, at + d1, y, y + .07, SHADE);
      else if (side === 'E') bx(at + d0, at + d1, f, t, y, y + .07, SHADE); else bx(at - d1, at - d0, f, t, y, y + .07, SHADE); } }

    var F2 = 4.75, F3 = 8.2, FL = 3.9, FS = [8.2, 12.1, 16.0], RF = 20.4, PT = 21;

    /* ================= the podium under the plaza, and the plaza ================= */
    R.walls(quad(0, 63, 16.3, 60.6), 0, F2, RED, 0);
    R.cap(quad(11.9, 63.2, 16.3, 60.6), [], F2 + .02, PAVE);

    /* ================= north office wing ================= */
    bx(30.5, 75, 60.6, 72.7, 0, F2, RED);                                  // ground floor, red sandstone
    bx(30.5, 74.6, 61, 72.3, F2, F3 - .5, METAL);                          // second floor, grey metal and glass
    win('N', 72.3, 41, 74, F2 + .7, F3 - .9, WIN); mull('N', 72.3, 41, 74, F2 + .7, F3 - .9, 18);
    win('S', 61, 32, 62, F2 + .4, F3 - .9, LOB); mull('S', 61, 32, 62, F2 + .4, F3 - .9, 16);
    bx(14, 31, 61.2, 72.1, .2, F3 - .5, LOB);                              // the two-storey glass lobby at the west end
    mull('N', 72.1, 14, 30.4, .3, F3 - .6, 9); mull('W', 14, 61.2, 72.1, .3, F3 - .6, 6); mull('S', 61.2, 14, 31, F2 + .1, F3 - .6, 9);
    [['N', 72.1, 14, 30.4], ['W', 14, 61.2, 72.1]].forEach(function (q) { win2(q[0], q[1], q[2], q[3], 4.0, 4.4); });
    bx(12.7, 75.8, 59.8, 73.5, F3 - .5, F3 - .1, METAL, ROOF);             // the projecting metal ledge
    bx(13.5, 75, 60.6, 72.7, F3 - .1, PT, TAN, ROOF);                      // three tan floors
    FS.forEach(function (y) { var s = y + 1.15, t = y + 2.85;
      win('N', 72.7, 15.2, 28.5, s, t, WIN); mull('N', 72.7, 15.2, 28.5, s, t, 6);
      win('N', 72.7, 41, 52, s, t, WIN); mull('N', 72.7, 41, 52, s, t, 5); win('N', 72.7, 54, 64, s, t, WIN); mull('N', 72.7, 54, 64, s, t, 5); win('N', 72.7, 66, 75.07, s, t, WIN); mull('N', 72.7, 66, 75, s, t, 4);
      for (var i = 0; i < 5; i++) { var u = 17 + i * 9.4; win('S', 60.6, u, u + 6.4, s, t, WIN); mull('S', 60.6, u, u + 6.4, s, t, 4); }
      // the west end: a narrow window and a glazed corner bay under a sunshade
      win('W', 13.5, 68.4, 69.6, s, t, WIN); mull('W', 13.5, 68.4, 69.6, s, t, 1); bx(12.9, 15.4, 60, 62.6, s - .1, t + .1, DIM, SHADE); mull('W', 12.9, 60, 62.6, s, t, 2); shade('W', 13.4, 60, 70, t + .15); shade('S', 60.2, 13, 17, t + .15);
      // the north-east corner bay
      bx(73, 75.7, 70.6, 73.4, s - .1, t + .1, DIM, SHADE); mull('E', 75.7, 70.6, 73.4, s, t, 2); mull('N', 73.4, 73, 75.7, s, t, 2); });
    bx(30.5, 39.2, 68, 74.9, 0, 23.9, RED, ROOF);                          // the red stair pier
    bx(39.2, 41.2, 72.5, 74.3, 1, 21.5, LOB, SHADE); mull('N', 74.3, 39.2, 41.2, 1, 21.5, 2); for (var k = 1; k < 9; k++) win2('N', 74.3, 39.2, 41.2, 1 + k * 2.3, 1.2 + k * 2.3);

    /* ================= east office wing ================= */
    bx(63, 75, 22.5, 60.6, 0, F2, RED);
    bx(63.4, 74.6, 22.8, 55.2, F2, F3 - .5, METAL);
    win('E', 74.6, 31, 55, F2 + .7, F3 - .9, WIN); mull('E', 74.6, 31, 55, F2 + .7, F3 - .9, 14); win('W', 63.4, 31, 55, F2 + .5, F3 - .9, LOB); mull('W', 63.4, 31, 55, F2 + .5, F3 - .9, 14);
    win('E', 74.6, 61, 72, F2 + .7, F3 - .9, WIN); mull('E', 74.6, 61, 72, F2 + .7, F3 - .9, 6);
    bx(62.4, 75.8, 22, 55.2, F3 - .5, F3 - .1, METAL, ROOF);
    bx(63, 75, 22.5, 55.2, F3 - .1, PT, TAN, ROOF);
    FS.forEach(function (y) { var s = y + 1.15, t = y + 2.85;
      win('E', 75, 30.4, 54, s, t, WIN); mull('E', 75, 30.4, 54, s, t, 13); shade('E', 75, 30.4, 73.8, t + .15);
      win('E', 75, 61.6, 68.4, s, t, WIN); mull('E', 75, 61.6, 68.4, s, t, 4);
      for (var i = 0; i < 3; i++) { var v = 31 + i * 8; win('W', 63, v, v + 6.2, s, t, WIN); mull('W', 63, v, v + 6.2, s, t, 4); }
      // the tan box in front of the tower: a window under a shade at its south-east corner
      win('S', 22.5, 71.6, 73.4, s, t, WIN); mull('S', 22.5, 71.6, 73.4, s, t, 2); shade('S', 22.5, 71.4, 76, t + .15); shade('E', 75, 22, 26, t + .15); });
    // the open stair between the two wings: landings, rails, flights, a grey roof
    bx(64, 74, 55.2, 60.6, RF - .4, PT - .2, METAL, ROOF); bx(73.6, 74.6, 55.2, 60.6, 0, F2 + 1, RED);
    [F2, 8.2, 12.1, 16.0].forEach(function (y, i) { bx(64, 74, 58.2, 60.6, y - .3, y, CONC); bx(64, 65.6, 55.2, 60.6, y - .3, y, CONC); bx(64, 64.1, 55.2, 60.6, y, y + 1.05, STEEL); bx(73.9, 74, 55.2, 60.6, y, y + 1.05, STEEL);
      R.member(P3(65.6, 56.4, y - .1), P3(72.5, 56.4, y + (i ? FL : 3.45) - .1), 2, .3, CONC, true); });

    /* ================= the tower: 125 ft of red sandstone with UNLV cut into both broad faces ================= */
    bx(60.5, 78.6, 26.2, 29.7, 0, 125 * .3048, RED, ROOF);
    var CUT = '#3b1a12', s0 = P(69.5, 26.2), n0 = P(69.5, 29.7);
    R.sign(s0[0], s0[1], 32.6, 14.5, 4, a, { name: 'UNLV', style: 'painted', albedo: CUT, out: .06 });
    R.sign(n0[0], n0[1], 32.6, 14.5, 4, a + PI, { name: 'UNLV', style: 'painted', albedo: CUT, out: .06 });

    /* ================= the studio block on the south front ================= */
    bx(11.9, 59.2, 3.2, 16.3, 0, 10, RED); R.cap(quad(12.4, 58.7, 3.7, 15.8), [], 10.02, ROOF);
    [[16, 6], [22, 11], [46, 8]].forEach(function (q) { bx(q[0], q[0] + 4.5, q[1], q[1] + 2.4, 10, 11.7, PLANT, PLANT); });
    bx(24, 33, 3.0, 3.2, 0, 3.7, R.L.paint('#cdbb9b', .03)); bx(23.4, 33.6, 1.7, 3.2, 3.8, 4.05, CONC);        // the pale door under its slab
    var g1 = P(54, 3.2); R.sign(g1[0], g1[1], 7.5, 8.6, 1.15, a, { name: 'GREENSPUN', style: 'painted', albedo: '#d5d8da', out: .1 }); var g2 = P(56.4, 3.2); R.sign(g2[0], g2[1], 6.1, 4.4, 1.15, a, { name: 'HALL', style: 'painted', albedo: '#d5d8da', out: .1 });
    [16, 38, 46].forEach(function (u) { var p = P(u, 1.6); R.glow(p[0], p[1], .3, 4, 3, a, '#ffd19a', .25); });

    /* ================= the west wing: tan classrooms with a red insert, the stair pier at its south end ================= */
    var WT = 13;
    bx(0, 11.9, 22.2, 52, 0, WT, TAN, ROOF); bx(0, 10, 0, 18.3, 0, WT, TAN, ROOF); bx(0, 11.9, 18.3, 22.2, 8.4, WT, TAN, ROOF);
    bx(-.12, 0, 18.3, 27, 0, 10.4, RED); bx(0, 11.9, 18.3, 22.2, 0, F2, RED, PAVE);
    [[F2 + 1.2, F2 + 2.9], [9.2, 10.9]].forEach(function (w) { [[2, 16], [30, 38], [40, 50.5]].forEach(function (r) { win('W', 0, r[0], r[1], w[0], w[1], WIN); mull('W', 0, r[0], r[1], w[0], w[1], Math.round((r[1] - r[0]) / 1.6)); }); });
    win('E', 11.9, 24, 51, F2 + .1, F2 + 2.9, LOB); mull('E', 11.9, 24, 51, F2 + .1, F2 + 2.9, 14); win('E', 11.9, 24, 51, 9, 11.4, LOB); mull('E', 11.9, 24, 51, 9, 11.4, 14);
    bx(9.7, 12.9, -3.5, 3.2, 0, 14.6, RED, ROOF); win('S', -3.5, 11.1, 12.75, 5.6, 12.6, LOB); mull('S', -3.5, 11.1, 12.75, 5.6, 12.6, 2); [7.3, 9.1, 10.9].forEach(function (y) { win2('S', -3.5, 11.1, 12.75, y, y + .12); });
    [[3, 30], [4, 40], [3, 6]].forEach(function (q) { bx(q[0], q[0] + 4, q[1], q[1] + 3, WT, WT + 1.7, PLANT, PLANT); });
    [[22, 65], [46, 65], [58, 65]].forEach(function (q) { bx(q[0], q[0] + 5, q[1], q[1] + 3, PT, PT + 1.8, PLANT, PLANT); }); bx(66.5, 71, 36, 46, PT, PT + 1.6, PLANT, PLANT);

    /* ================= the solar canopy: posts, beams, ten rows of tilted panels ================= */
    var BM = 22.5, C0 = 13, C1 = 62, cu = [20.5, 33.2, 45.9, 58.4], cv = [4.6, 17.4, 30.1, 42.8, 55.5];
    cu.forEach(function (u) { cv.forEach(function (v) { bx(u - .24, u + .24, v - .24, v + .24, v < 16 ? 10 : F2, BM - .5, STEEL); }); R.member(P3(u, -2, BM - .25), P3(u, 58.8, BM - .25), .35, .55, STEEL, true); });
    [C0, C1].forEach(function (u) { R.member(P3(u, -2, BM - .1), P3(u, 58.8, BM - .1), .22, .35, STEEL, true); });
    var SOL = R.L.paving('#1d222b', 1.05), NR = 10, pitch = 6.25, seg = 8, sw = (C1 - C0) / seg, UND = R.L.paint('#5d6066', .01), DK = R.L.mesh('#b3b9bf', .35, .25);
    for (var r = 0; r < NR; r++) { var vn = 58.8 - r * pitch, vs = vn - 3.9, yn = 24.0, ys = BM + .1;
      R.member(P3(C0, vs, BM), P3(C1, vs, BM), .22, .32, STEEL, true); R.member(P3(C0, vn, BM), P3(C1, vn, BM), .22, .32, STEEL, true);
      for (var j = 0; j < seg; j++) { var x0 = C0 + j * sw + .2, x1 = x0 + sw - .4;
        (function (x0, x1, vn, vs, yn, ys) { R.surface(function (s, t) { return P3(x0 + (x1 - x0) * s, vs + (vn - vs) * t, ys + (yn - ys) * t); }, 1, 1, SOL, { from: P3((x0 + x1) / 2, vn, 10) });
          R.surface(function (s, t) { return P3(x0 + (x1 - x0) * s, vs + (vn - vs) * t, ys + (yn - ys) * t - .1); }, 1, 1, UND, { from: P3((x0 + x1) / 2, vs, 40) }); })(x0, x1, vn, vs, yn, ys);
        R.member(P3(x0, vn, BM), P3(x0, vn, yn - .1), .1, .1, STEEL); }
      if (r) R.surface((function (v0, v1) { return function (s, t) { return P3(C0 + (C1 - C0) * s, v0 + (v1 - v0) * t, BM + .05); }; })(vn + .5, vn + 1.9), 1, 1, DK, { both: true }); }

    /* ================= the plaza: planted beds, a stepped seat, trees ================= */
    function bed(u0, u1, v0, v1) { bx(u0, u1, v0, v1, F2, F2 + .8, CONC, SOIL);
      for (var n = Math.round((u1 - u0) * (v1 - v0) / 5), i = 0; i < n; i++) { var p = P(u0 + .6 + (u1 - u0 - 1.2) * R.rand(), v0 + .6 + (v1 - v0 - 1.2) * R.rand()); R.lathe(p[0], p[1], [[.7, F2 + .75], [.65, F2 + 1.2], [.1, F2 + 1.5]], 5, BUSH); } }
    bed(39.5, 52, 52, 59.6); bed(56.5, 62.4, 31, 41); bed(56.5, 62.4, 44, 54.6); bed(36, 40.4, 48.4, 50.6); bed(24, 29, 17.4, 19.6); bed(41.5, 44, 18, 28);
    [0, 1, 2].forEach(function (i) { bx(27, 38, 21 + i * 1.3, 25.5, F2, F2 + .42 * (i + 1), CONC); });
    [[36.5, 49.4], [40.5, 50], [44, 50], [47.5, 50.2], [51, 50.2], [57.5, 50], [25.5, 32], [34.5, 34.6], [44.5, 37.8], [53.5, 31], [51, 44], [15, 22.7], [19, 22.7], [42.6, 20], [42.6, 26], [19.8, 53]].forEach(function (q) { var p = P(q[0], q[1]); R.tree(p[0], p[1], { y0: F2, h: 5.6 + 2 * R.rand(), color: '#55663c' }); });
    [[17, 45], [30, 42], [42, 33], [53, 38], [28, 28], [50, 22]].forEach(function (q) { var p = P(q[0], q[1]); R.glow(p[0], p[1], F2 + .15, 6, 5, a, '#ffd9a8', .16); });

    /* ================= the two broad corner stairs up to the plaza, between red planter walls ================= */
    var N = 18, i;
    for (i = 0; i < N; i++) { var y = F2 * (i + 1) / N; bx(-2 + i * .82, 13.5, 52, 72.5 - i * .68, y - F2 / N - .02, y, CONC, R.L.paving('#c2baab', .4)); }
    bx(-2.4, -1.4, 52, 58, 0, 1.6, RED); bx(3, 9, 70, 73.4, 0, 1.7, RED, SOIL); bx(-1, 3.4, 53, 57, 0, 2.6, RED, SOIL); bx(9.8, 13.3, 66, 71, 0, 3.4, RED, SOIL);
    for (i = 0; i < N; i++) { y = F2 * (i + 1) / N; bx(59.2, 77.5 - i * .82, 3 + i * .74, 22.5, y - F2 / N - .02, y, CONC, R.L.paving('#c2baab', .4)); }
    bx(59.2, 61.5, 4, 10, 0, 2.2, RED, SOIL); bx(71, 77.6, 19.6, 22.4, 0, 2.4, RED, SOIL); bx(59.2, 60.4, 10, 16, 0, 4.6, RED, SOIL);
    [[1, 55, 2.6], [6, 71.6, 1.7], [11.4, 68.4, 3.4], [60.4, 7, 2.2], [74, 21, 2.4]].forEach(function (q) { var p = P(q[0], q[1]); R.tree(p[0], p[1], { y0: q[2], h: 5.5, color: '#5a6a3e' }); });
    // street trees along the east and north walks and the south front (the site plan's rows)
    for (i = 0; i < 9; i++) { p1(79.5, 6 + i * 7.4); if (i < 6) p1(24 + i * 9, 77.6); if (i < 5) { p1(1.5 + i * 2.4 % 12, -5.5 - (i % 2) * 4); p1(57 + i * 4.4, -5.5); } }
    function p1(u, v) { var p = P(u, v); R.tree(p[0], p[1], { h: 5 + 1.6 * R.rand(), color: '#55663c' }); }

    var res = R.finish();
    res.masks = [K.offset(quad(-1, 78.6, -1, 75), -1)];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-greenspun-hall tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
