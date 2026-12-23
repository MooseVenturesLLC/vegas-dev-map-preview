/* Landmark: Rod Lee Bigelow Health Sciences Building, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv4-c.md (2026-12-22).
   - Outline: OpenStreetMap relation 19194176, metres round lng -115.1443, lat 36.1097 (x east, y north).
   - Floors: 5 (UNLV, unlv.edu/maps/bhs, read 2026-12-22). No height is published.
   - Heights: MEASURED BY US on three UNLV photographs whose cameras were worked out from the mapped outline (fit within 1 to 3 pixels): red
     glass block 24.7 m, its base 4.7 m, middle stair tower 27 m, outer towers 23 m, stone block 20.2 m, portico 10 m, vault 13.7 m, grey
     hall 8.2 m, plant storey 28.2 m. Likely error 1 m.
   - Look: UNLV's pictures (two from the air, one from the lawn) and the architects' own page (kga.design) for the south-west, south and
     south-east; the red block's east face also in the distance of a UNLV air picture.
   In no picture: the north side and the hall's north-east wall (both plain). */
(function () {
'use strict';
VDMModels.define('L-health-sciences', {
  name: 'Rod Lee Bigelow Health Sciences Building, UNLV',
  category: 'Non-Tourism',
  lng: -115.1443, lat: 36.1097,
  clear: 0, rot: 0,
  note: 'Outline: OpenStreetMap relation 19194176. Five floors: UNLV. Heights measured by us on UNLV photographs (red glass block 24.7 m, middle ' +
    'tower 27 m, give or take 1 m). Look: UNLV and KGA Architecture photographs of the south-west, south and south-east. North side plain: no picture shows it.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#cfc4b4', glass: '#1b2027', coat: .4, light: '#ffe2b4' } });
    var PI = Math.PI, i, j, s, y;
    var STONE = R.L.paint('#a59079', .02), SJ = R.L.paint('#907d69', .01), RING = R.L.paint('#c9b9a4', .02), FIN = R.L.paint('#a08c76', .02), GREY = R.L.paint('#7f8385', .02), GJ = R.L.paint('#979b9c', .01),
      TILE = R.L.paint('#d6d6d3', .03), TJ = R.L.paint('#a9acad', .02), VAULT = R.L.shell('#d3ccb8', .02, 1.2), VJ = R.L.paint('#4a4a46', .02), LUN = R.L.paint('#d8d0bd', .03),
      RED = R.L.paint('#a3121d', .02), RL = R.L.paint('#c4404a', .02), RF = R.L.paint('#b01622', .03), GL = R.L.paint('#15181d', .02), GLM = R.L.paint('#1d2229', .02), LIT = R.facade('glass', { H: 24, lit: .75, albedo: '#1c222b', coat: .3, light: '#ffe0ae' }),
      ROOF = R.L.concrete(.005, '#a39b90'), CAPL = R.L.paint('#b7a692', .02), DARK = R.L.paint('#26282b', .01), METAL = R.L.paint('#9a9c9d', .02), DOOR = R.L.paint('#a7a6ae', .02);

    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; } }; }
    /* a wall from A to B (outside on the right hand) with windows set back in it. holes: [from, to, y0, y1, look, mullion spacing, depth] */
    function wall(A, B, y0, y1, L, holes, dep) {
      var n = line(A, B), at = n.at, l = n.l; holes = holes || [];
      var xs = [0, l], ys = [y0, y1]; holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); });
      function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); } xs = srt(xs); ys = srt(ys);
      for (var j = 0; j < ys.length - 1; j++) { var run = null; for (var i = 0; i < xs.length; i++) { var solid = false;
        if (i < xs.length - 1) { var mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2; solid = !holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; }); }
        if (solid && run === null) run = xs[i]; if (!solid && run !== null) { R.walls([at(run), at(xs[i])], ys[j], ys[j + 1], L, 0, run, true); run = null; } } }
      holes.forEach(function (h) { var D = h[6] || dep || .3, p = at(h[0]), q = at(h[1]), p2 = at(h[0], -D), q2 = at(h[1], -D), g = h[4] || GL;
        R.walls([p2, q2], h[2], h[3], g, h[2] - .9, h[0], true); R.cap([p, q, q2, p2], [], h[2], L); R.cap([p, q, q2, p2], [], h[3], L, true); R.walls([p, p2], h[2], h[3], L, 0, 0, true); R.walls([q2, q], h[2], h[3], L, 0, 0, true);
        if (h[5]) { var m = Math.max(1, Math.round((h[1] - h[0]) / h[5])), w0 = (h[1] - h[0]) / m; for (var k = 0; k <= m; k++) { var c = Math.min(h[1] - .06, Math.max(h[0] + .06, h[0] + w0 * k)); R.walls([at(c - .06, -D + .05), at(c + .06, -D + .05)], h[2], h[3], RF, 0, 0, true); }
          var r = Math.max(1, Math.round((h[3] - h[2]) / 1.2)); for (k = 0; k <= r; k++) { c = Math.min(h[3] - .05, Math.max(h[2] + .05, h[2] + (h[3] - h[2]) * k / r)); R.walls([at(h[0], -D + .04), at(h[1], -D + .04)], c - .05, c + .05, RF, 0, 0, true); }
          for (k = 0; k < m; k++) if (R.rand() < .14) R.walls([at(h[0] + k * w0 + .08, -D + .02), at(h[0] + (k + 1) * w0 - .08, -D + .02)], h[2] + .06, h[3] - .06, LIT, h[2] - .9, h[0] + k * w0, true); } });
    }
    function strip(A, B, s0, s1, y0, y1, L, o) { var n = line(A, B); R.walls([n.at(s0, o || .025), n.at(s1, o || .025)], y0, y1, L, 0, s0, true); }
    function bar(A, B, s0, s1, o0, o1, y0, y1, L, T) { var n = line(A, B), g = [n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)]; R.walls(g, y0, y1, L); R.cap(g, [], y1, T || L); if (y0 > .3) R.cap(g, [], y0, L, true); }
    function joints(A, B, y0, y1, L, sx, sy, o) { var l = line(A, B).l, s; if (sx) for (s = sx; s < l - sx * .4; s += sx) strip(A, B, s - .03, s + .03, y0, y1, L, o); if (sy) for (s = y0 + sy; s < y1 - .3; s += sy) strip(A, B, 0, l, s - .03, s + .03, L, o); }
    function roof(r, top, drop, capL, inL) { var inn = K.offset(r, .35); R.band(r, inn, top, top, capL || CAPL); R.walls(inn.slice().reverse(), top - drop, top, inL || STONE); R.cap(inn, [], top - drop, ROOF); }
    /* a small square window with its red frame */
    function sq(s, y0) { return [s, s + 1.06, y0, y0 + 1.4, GL, 0, .22]; }
    function sqf(A, B, s, y0) { var n = [[s - .07, s + 1.13, y0 - .07, y0 + .05], [s - .07, s + 1.13, y0 + 1.35, y0 + 1.47], [s - .07, s + .05, y0, y0 + 1.4], [s + 1.01, s + 1.13, y0, y0 + 1.4]]; n.forEach(function (q) { strip(A, B, q[0], q[1], q[2], q[3], RF, .03); }); }
    function tower(x, y, r, top) { R.cyl(x, y, r, 0, top, 28, STONE, ROOF); for (var h = top - 1.35; h > 1; h -= 2.33) R.cyl(x, y, r + .025, h - .05, h + .05, 28, RING, RING); R.lathe(x, y, [[r + .02, top], [r + .02, top + .12], [r - .35, top + .12], [r - .35, top]], 28, CAPL); }

    /* ================= the stone block on the west: small square windows, one long band of glass round the corner ================= */
    var a0 = [-33, 44.5], a1 = [-31.9, 25.8], a2 = [-6.1, 27.7], a3 = [-7.2, 45.9], BT = 20.2, low = [6.05, 15.3], so = [], we = [];
    low.forEach(function (y) { [1.25, 7.4, 9.86, 15.98, 18.5].forEach(function (s) { so.push([s, y]); }); [8.4, 11, 16.4].forEach(function (s) { we.push([s, y]); }); });
    wall(a1, a2, 0, BT, STONE, so.map(function (q) { return sq(q[0], q[1]); }).concat([[.12, 23, 9.75, 12.05, GL, 1.23, .16]])); so.forEach(function (q) { sqf(a1, a2, q[0], q[1]); });
    wall(a0, a1, 0, BT, STONE, we.map(function (q) { return sq(q[0], q[1]); }).concat([[7.2, line(a0, a1).l - .12, 9.75, 12.05, GL, 1.23, .16]])); we.forEach(function (q) { sqf(a0, a1, q[0], q[1]); });
    wall(a3, a0, 0, BT, STONE); roof([a0, a1, a2, a3], BT, .5);
    bar(a0, a1, 3.6, 6.5, 0, 3, 4.2, 20.6, STONE, ROOF);                                   // the bridge to the west tower, open underneath
    [[-22.4, 35.3, .3, 2.3, DARK], [-29.6, 38, .5, 1, METAL]].forEach(function (q) { R.cyl(q[0], q[1], q[2], BT - .5, BT + q[3], 10, q[4]); });
    [[-18.3, 32.6, 2, 1.7, 1.5], [-15.4, 31.2, 2.6, 1.5, 1.2], [-13.2, 31.4, 1.2, 1.2, 1.8]].forEach(function (q) { R.box(q[0], q[1], BT - .5, q[2], q[3], q[4], .07, METAL, R.L.plant(1)); });

    /* the three round stair towers */
    tower(-37.4, 39.2, 3.15, 22.8); tower(-9.9, 23.6, 3.1, 27); tower(23.9, 42.7, 3.1, 23);
    R.box(-6.4, 23.7, 0, 1.6, 3.2, 24.7, .05, STONE, ROOF); R.box(20.4, 42.6, 0, 2.6, 3.1, 22, .05, STONE, ROOF);

    /* ================= the red glass block: a stone base, red panels, four bands of dark windows ================= */
    var r0 = [-5.6, 19.1], r1 = [20.9, 20.5], r2 = [19.2, 47.2], r3 = [-7.2, 45.9], r4 = [-5.8, 22.2], RT = 24.75, BZ = 4.7, BANDS = [4.7, 9.4, 14.05, 18.75], MU = 1.225;
    wall(r0, r1, 0, BZ, STONE, [[.5, 1.5, .05, 2.2, DOOR, 0, .15]]); wall(r1, r2, 0, BZ, STONE); wall(r2, r3, 0, BZ, STONE);
    function redface(A, B, y0, bands) {
      var n = line(A, B), l = n.l, m = Math.max(2, Math.round(l / MU)), w = l / m, k; R.walls([A, B], y0, RT, RED, 0, 0, true);
      if (bands) BANDS.forEach(function (b) { if (b < y0) return; strip(A, B, 0, l, b + .06, b + 2.2, GL, .02); for (var k = 0; k < m; k++) if (R.rand() < .1) strip(A, B, k * w + .08, (k + 1) * w - .08, b + .1, b + 2.15, LIT, .03); });
      for (k = 0; k <= m; k++) { var c = Math.min(l - .05, Math.max(.05, k * w)); strip(A, B, c - .045, c + .045, y0, RT, RL, .045); }
      BANDS.forEach(function (b) { [b + .03, b + 1.13, b + 2.23, b + 3.45].forEach(function (h) { if (h > y0) strip(A, B, 0, l, h - .035, h + .035, RL, .04); }); }); strip(A, B, 0, l, RT - 1.25, RT - 1.18, RL, .04); strip(A, B, 0, l, RT - .12, RT, RF, .05);
    }
    redface(r0, r1, BZ, true); redface(r1, r2, BZ, true); redface(r2, r3, BZ, false); redface(r4, r0, BZ, true); redface(r3, [-6.1, 27.7], BT - .5, true);
    roof([r0, r1, r2, r3, r4], RT, .7, TILE);
    // the plant storey: two pale blocks, the western one set back
    R.box(10.7, 32.2, RT - .7, 12.8, 14.6, 28.2 - RT + .7, .05, STONE, ROOF); R.box(2.7, 35, RT - .7, 3.8, 9, 28 - RT + .7, .05, STONE, ROOF);
    strip([4.7, 24.55], [17.4, 25.2], .9, 1.8, RT - .3, 27.2, DOOR); strip([17.5, 25.2], [16.8, 39.8], 7, 8.6, RT - .3, 27, DOOR); strip([17.5, 25.2], [16.8, 39.8], 11.8, 13.2, RT - .3, 26.6, TILE);
    // the white tiled frame hung on the red front, its tall window, its low gable
    (function () {
      var n = line(r0, r1), s0 = 11.3, s1 = 15.9, o = 2.2, back = -3.6, f0 = n.at(s0, o), f1 = n.at(s1, o), b1 = n.at(s1, back), b0 = n.at(s0, back), y0 = 17.3, y1 = 27;
      wall(f0, f1, y0, y1, TILE, [[1.25, 3.35, 18.65, 25.8, GL, 1.05, .35]]); wall(f1, b1, y0, y1, TILE, [[.9, 4.2, 18.65, 25.8, GL, 1.1, .3]]); wall(b0, f0, y0, y1, TILE, [[1.6, 4.9, 18.65, 25.8, GL, 1.1, .3]]); R.walls([b1, b0], 24, y1, TILE, 0, 0, true);
      R.cap([f0, f1, b1, b0], [], y0, TILE, true); R.cap([f0, f1, b1, b0], [], y1, TILE);
      joints(f0, f1, y0, y0 + 1.3, TJ, .77, .65); joints(f0, f1, 25.8, y1, TJ, .77, .6); [0, 3.4].forEach(function (q) { for (var y = y0 + 1.3; y < 26; y += .75) strip(f0, f1, q, q + 1.2, y, y + .05, TJ); });
      [[b0, f0, 4.95, 5.8], [f1, b1, 0, .85]].forEach(function (q) { for (var y = y0 + .6; y < 26.6; y += .75) strip(q[0], q[1], q[2], q[3], y, y + .05, TJ); });
      var m0 = n.at((s0 + s1) / 2, o - .1), m1 = n.at((s0 + s1) / 2, back), e0 = n.at(s0 + .9, o - .1), e1 = n.at(s1 - .9, o - .1), g0 = n.at(s0 + .9, back), g1 = n.at(s1 - .9, back), h = 27.65;
      R.facePoly([[e0, y1], [m0, h], [m1, h], [g0, y1]], CAPL, { toward: [-.3, 0, 1] }); R.facePoly([[m0, h], [e1, y1], [g1, y1], [m1, h]], CAPL, { toward: [.3, 0, 1] }); R.facePoly([[e0, y1], [e1, y1], [m0, h]], GLM, { toward: [0, -1, 0] });
      R.member([e0[0], e0[1], y1 + .03], [m0[0], m0[1], h], .14, .12, RF); R.member([m0[0], m0[1], h], [e1[0], e1[1], y1 + .03], .14, .12, RF);
    })();

    /* ================= the low wedge in front of the stone block, and the white door frame on the west ================= */
    var w0 = [-31.5, 17.5], w1 = [-14.1, 18.6], w2 = [-28.4, 26], w3 = [-31.9, 25.8];
    wall(w0, w1, 0, 6.15, STONE); wall(w3, w0, 0, 6.15, STONE); wall(w1, w2, 0, 6.15, STONE); roof([w0, w1, w2, w3], 6.15, .9, TILE);
    R.box(-32.6, 29.5, 0, 1.6, 2.8, 3.4, .05, TILE, TILE); strip([-33.42, 30.6], [-33.32, 28.4], .45, 1.75, .05, 2.7, GL, .03); strip([-33.4, 28.08], [-31.8, 28.15], .35, 1.25, .05, 2.7, RF, .03);

    /* ================= the portico: two storeys of deep openings with slanting stone fins ================= */
    var p0 = [-.1, 17.7], p1 = [.7, 2.4], p2 = [15.4, 3.3], p3 = [15.2, 10], PT = 10, UP = [4.95, 8.35], DN = [.12, 3.5];
    var S = [1.8, 12.7], W = [6.7, 13.9];
    wall(p1, p2, 0, PT, STONE, [[S[0], S[1], UP[0], UP[1], GL, 0, 1.9], [S[0], S[1], DN[0], DN[1], GL, 0, 1.9]]);
    wall(p0, p1, 0, PT, STONE, [[.6, 3.4, UP[0], UP[1], FIN, 0, .9], [.6, 3.4, DN[0], DN[1], FIN, 0, .9], [W[0], W[1], UP[0], UP[1], GL, 0, 1.5], [W[0], W[1], DN[0], DN[1], GL, 0, 1.5]]);
    wall(p2, [15.35, 4.5], 0, PT, STONE); wall([15.35, 4.5], [15.3, 6.1], 8.3, PT, STONE); R.box(14.95, 4.45, 0, .9, .2, PT, .05, STONE, STONE, true);
    wall([2.3, 19.4], p0, 0, PT, STONE); wall([10, 19.9], [2.3, 19.4], 8, PT, STONE);
    roof([p0, p1, p2, [15.25, 8], [10, 18.2], [10, 19.9], [2.3, 19.4], [2.3, 17.8]], PT, .7);
    [UP, DN].forEach(function (h) {
      var n = line(p1, p2), m = line(p0, p1);                                           // fins on the south run back toward the north-west, on the west toward the north
      [3.6, 6.4, 9.95].forEach(function (e, k) { var L = k ? 2.95 : 1.85, a = n.at(e, -.12), b = [a[0] - .888 * L, a[1] + .459 * L]; R.walls([b, a], h[0], h[1], FIN, 0, 0, true); R.walls([a, [a[0] + .17, a[1] + .36]], h[0], h[1], FIN, 0, 0, true); R.walls([[a[0] + .17, a[1] + .36], [b[0] + .17, b[1] + .36]], h[0], h[1], FIN, 0, 0, true); });
      [[9.25, 2.4], [11.35, 1.95], [12.8, 1.35], [13.88, 1]].forEach(function (e) { var a = m.at(e[0], -.1), L = e[1], b = [a[0] + .456 * L, a[1] + .89 * L]; R.walls([b, a], h[0], h[1], FIN, 0, 0, true); R.walls([a, [a[0] + .3, a[1] - .15]], h[0], h[1], FIN, 0, 0, true); });
      [6.75, 7.05, 10.3, 11.5, 12.5].forEach(function (s) { strip(p1, p2, s - .06, s + .06, h[0], h[1], RF, -1.8); }); [1.1, 2.2].forEach(function (d) { strip(p1, p2, 10, S[1], h[0] + d - .05, h[0] + d + .05, RF, -1.82); });
    });
    /* the barrel vault, turned 27 degrees: white tiled walls, high windows, glass ends */
    var v0 = [-.9, 12.3], v1 = [14.6, 4.3], v2 = [16.8, 8.6], v3 = [1.3, 16.6], VT = 11.65, VR = 2.1, hs = [0, 1, 2, 3].map(function (k) { return [.65 + k * 4.2, 3.95 + k * 4.2, 9.75, 10.85, GL, 1.1, .2]; });
    var EW = [[1.05, 3.8, 4.65, 10.6, GL, 1.38, .5], [1.05, 3.8, .05, 4.05, GL, 1.38, .5]];
    wall(v0, v1, 0, VT, TILE, hs.concat([[.95, 2.3, 4.7, 8.8, GL, 1.3, .3], [.95, 2.3, .05, 4, GL, 1.3, .3]])); wall(v1, v2, 0, VT, TILE, EW); wall(v2, v3, 0, VT, TILE, hs); wall(v3, v0, 0, VT, TILE, EW);
    joints(v0, v1, 10.9, VT, TJ, .87, .38); [[v1, v2], [v3, v0]].forEach(function (q) { for (var y = .8; y < VT; y += .8) { strip(q[0], q[1], 0, 1, y, y + .04, TJ); strip(q[0], q[1], 3.85, 4.83, y, y + .04, TJ); } }); for (y = .8; y < 9.7; y += .8) strip(v0, v1, 0, .9, y, y + .04, TJ);
    (function () {
      var n = line(v0, v1), l = n.l; function f(o) { return function (a, t) { var th = PI * t, q = n.at(.25 + (l - .5) * a, -2.42 + (2.3 + o) * Math.cos(th)); return [q[0], q[1], VT + (VR + o) * Math.sin(th)]; }; }
      R.surface(f(0), 4, 14, VAULT, { roof: true, from: [7.9, 10.4, 2] });
      [.25, .5, .75].forEach(function (c) { var g = f(.05), pr = null; for (var k = 0; k <= 14; k++) { var q = g(c, k / 14); if (pr) R.member(pr, q, .22, .1, VJ); pr = q; } });
      [[0, v3, v0], [1, v1, v2]].forEach(function (e) { var pts = [], g = f(0); for (var k = 0; k <= 14; k++) pts.push([[g(e[0], k / 14)[0], g(e[0], k / 14)[1]], g(e[0], k / 14)[2]]); R.facePoly(pts, LUN, { toward: [e[0] ? .888 : -.888, e[0] ? -.459 : .459, 0] });
        for (k = 1; k < 6; k++) { var s = 4.84 * k / 6, hh = Math.sqrt(Math.max(0, 1 - Math.pow((s - 2.42) / 2.3, 2))) * VR; strip(e[1], e[2], s - .03, s + .03, VT, VT + hh - .03, TJ, -.2); } });
      R.cap([v0, v1, v2, v3], [], VT, TILE);
    })();

    /* ================= the grey hall on the east: a ribbed blank wall over a band of glass, the white door frame ================= */
    var h0 = [15.2, 10], h1 = [38.2, -2.3], h2 = [51.9, 24.4], h3 = [29, 36.3], HT = 8.2;
    wall(h0, h1, 0, HT, GREY, [[2.3, 14.7, .05, 3.45, GL, 1.2, .25]]); wall(h1, h2, 0, HT, GREY); wall(h2, h3, 0, HT, GREY); wall(h3, [21.4, 22.1], 0, HT, GREY);
    bar(h1, h2, .7, 9.2, 0, .14, 0, 6.2, STONE); bar(h1, h2, 10.9, 19.8, 0, .9, 0, 6.2, STONE); joints(h1, h2, 0, HT, GJ, .8, .8);   // two pale stone panels on the south-east face
    for (s = .8; s < 26; s += .8) strip(h0, h1, s - .035, s + .035, s > 2.2 && s < 14.8 ? 3.5 : 0, HT - .05, GJ, .03);   // square pale-jointed tiles
    for (y = .8; y < HT - .2; y += .8) { if (y > 3.5) strip(h0, h1, 0, line(h0, h1).l, y - .02, y + .02, GJ, .03); else { strip(h0, h1, 0, 2.2, y - .02, y + .02, GJ, .03); strip(h0, h1, 14.8, line(h0, h1).l, y - .02, y + .02, GJ, .03); } }
    roof([h0, h1, h2, h3, [21.4, 22.1], [18.4, 18.4], [15.6, 13.6]], HT, .9, CAPL, GREY);
    var nd = line(h0, h1); function po(s0, s1, o0, o1, y0, y1) { bar(h0, h1, s0, s1, o0, o1, y0, y1, TILE); }
    po(10.4, 11.4, 0, 2, 0, 3.6); po(13.8, 14.8, 1, 2, 0, 3.6); po(10.4, 14.8, 0, 2, 3.6, 4.25);
    strip(h0, h1, 11.4, 14.7, .05, 3.6, GL, 1.1); [11.5, 12.2, 13.3, 14.2].forEach(function (s) { strip(h0, h1, s - .06, s + .06, .05, 3.6, RF, 1.14); }); strip(h0, h1, 11.4, 14.7, 2.35, 2.5, RF, 1.14); strip(nd.at(14.72, 1.1), nd.at(14.72, 0), 0, 1.1, .05, 3.6, GL, .01);
    for (y = .85; y < 3.6; y += .85) { strip(h0, h1, 10.4, 11.4, y, y + .04, TJ, 2.02); strip(h0, h1, 13.8, 14.8, y, y + .04, TJ, 2.02); } for (s = 10.95; s < 14.7; s += .55) strip(h0, h1, s, s + .04, 3.6, 4.25, TJ, 2.02);
    R.box(33.2, 15.6, HT - .9, 5, 2.2, 1.5, -.49, METAL, CAPL); R.cyl(36, 6.2, .35, HT - .9, HT + .5, 8, METAL);

    /* the ground at the foot of the walls: red gravel beds and low shrubs; the lawn's trees are the map's own */
    R.pad([[-34, 14], [-30, 4], [-14, -2], [-1.2, 1.5], [-1.2, 12], [-6, 17.6], [-14, 17.4], [-31, 16.4]], { color: '#8d6450' });
    [[-22.5, 11], [-17, 12.5], [-12, 14.4], [-26, 12], [-8.5, 9], [-5, 3.4], [-14.5, 5], [-24.5, 6.5]].forEach(function (q) { R.lathe(q[0], q[1], [[.25, 0], [.75, .5], [.6, 1], [.05, 1.25]], 6, R.L.leaf('#3f4c2b', .1)); });

    glows(); function glows() { var q = nd.at(12.6, 3); R.glow(q[0], q[1], .25, 4, 3, -.49, '#ffd8a4', .22); R.glow(17.4, 5, .25, 3.4, 3, -.49, '#ffd8a4', .2); }
    var res = R.finish();
    res.masks = [K.offset([[-33.1, 44.6], [-32.7, 41.2], [-35, 41.6], [-37.4, 42.4], [-40.2, 41], [-40.6, 38.6], [-38.8, 36.3], [-36, 36.4], [-34.6, 38], [-33.6, 38], [-33.6, 28], [-31.9, 27.6], [-31.5, 17.5], [-14.1, 18.6], [-5.6, 18.9], [-.2, 17.7], [-1, 12.2], [.7, 2.4], [15.4, 3.3], [17, 8], [38.2, -2.3], [51.9, 24.4], [29, 36.3], [21.6, 24], [20.2, 39.4], [24.6, 39.6], [27, 42.3], [25.6, 45.4], [22.4, 45.4], [19.4, 47.2]], -.8)];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-health-sciences tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
