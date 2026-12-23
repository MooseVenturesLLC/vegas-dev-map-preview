/* Landmark: Science and Engineering Building, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv3-a.md (2026-12-22).
   - Outline: OpenStreetMap way 1420625543, drawn in a frame turned 2.9 degrees (u east, v north, metres, round lng -115.14154, lat 36.1107).
   - Floors: 4, opened 2009 (UNLV, unlv.edu/maps/seb, read 2026-12-22). No height is published.
   - Heights: ESTIMATED BY US from the photographs (doors as the ruler): ground floor 5 m, upper floors 4.7 m, roof edge about 20 m, plant
     storey 26 m, its top cube 29.3 m, give or take 3 m.
   - Look, south-east and east: UNLV (maps page, research pages, UNLV Magazine) and the architects' own page (dekkerdesign.org).
     Look, north-west: the architects' page. Look, south and south-west: the backgrounds of three UNLV air pictures (360 tour).
   In no picture: the north face's middle and the roof's own detail: plain. */
(function () {
'use strict';
VDMModels.define('L-science-engineering', {
  name: 'Science and Engineering Building, UNLV',
  category: 'Non-Tourism',
  lng: -115.14154, lat: 36.1107,
  clear: 8, rot: 0,
  note: 'Outline: OpenStreetMap way 1420625543. Four floors: UNLV. Heights estimated by us from photographs (roof edge about 20 m, give or take 3 m). ' +
    'Look: UNLV and Dekker photographs of the south-east, east, south and north-west. Middle of the north face plain: no clear picture shows it.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#ddd2bd', glass: '#1f2a3a', coat: .5, light: '#ffe2b4' } });
    var PI = Math.PI, a = .05, ca = Math.cos(a), sa = Math.sin(a);
    function P(p) { return [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]; }
    function ring(r) { return r.map(P); }
    var CREAM = R.L.paint('#d8ccb6', .02), TAN = R.L.paint('#998470', .02), TJ = R.L.paint('#7a6046', .01), CJ = R.L.paint('#a79b86', .01), ORG = R.L.paint('#8e6c50', .02), OJ = R.L.paint('#8f5226', .01), COP = R.L.paint('#735448', .01), CSOF = R.L.paint('#8f5a34', .04, '#ffc890'),
      STONE = R.L.paint('#7b6352', .02), SJ = R.L.paint('#5b473b', .01), PURP = R.L.brick('#8a5d50'), GREY = R.L.paint('#9b958c', .02), BEAM = R.L.paint('#c2bcb1', .02), DARK = R.L.paint('#22252a', .01), GL = R.L.paint('#1a212d', .02), FR = R.L.paint('#2a2f33', .02), POST = R.L.paint('#4e5a56', .02),
      ROOF = R.L.concrete(.005, '#b3ada2'), CAPL = R.L.paint('#8f9092', .03), LOUV = R.L.paint('#8b7b69', .02), GH = R.L.paint('#a9aeab', .03, '#eef6ff'), PLANT = R.L.plant(1), SPOT = R.L.light('#ffe6bc', 1.4), CONC = R.L.concrete(.01, '#a4917d');
    function gl(lit, alb) { return R.facade('glass', { H: 24, lit: lit, albedo: alb || '#1c2738', coat: .35, light: '#ffe0ae' }); }
    var PANE = [gl(0), gl(.6)], LOB = gl(.5, '#2c3a4a');
    var F1 = 5, S = 4.7, TOP = 20, HEAD = [8.5, 13.2, 17.9], WH = 2.05;

    /* a wall from A to B (outside on the right hand) with windows set back in it. holes: [from, to, y0, y1, look, mullion spacing] */
    function wall(A, B, y0, y1, L, holes, dep) {
      var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, nx = uy, ny = -ux, D = dep || .35; holes = holes || [];
      function at(s, o) { return P([A[0] + ux * s + nx * (o || 0), A[1] + uy * s + ny * (o || 0)]); }
      var xs = [0, l], ys = [y0, y1]; holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); });
      function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); } xs = srt(xs); ys = srt(ys);
      for (var j = 0; j < ys.length - 1; j++) { var run = null; for (var i = 0; i < xs.length; i++) { var solid = false;
        if (i < xs.length - 1) { var mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2; solid = !holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; }); }
        if (solid && run === null) run = xs[i]; if (!solid && run !== null) { R.walls([at(run), at(xs[i])], ys[j], ys[j + 1], L, 0, run, true); run = null; } } }
      holes.forEach(function (h) { var p = at(h[0]), q = at(h[1]), p2 = at(h[0], -D), q2 = at(h[1], -D), g = h[4] || GL, k, s;
        R.walls([p2, q2], h[2], h[3], g, h[2] - .9, h[0], true); R.cap([p, q, q2, p2], [], h[2], L); R.cap([p, q, q2, p2], [], h[3], L, true); R.walls([p, p2], h[2], h[3], L, 0, 0, true); R.walls([q2, q], h[2], h[3], L, 0, 0, true);
        var n = h[5] ? Math.max(1, Math.round((h[1] - h[0]) / h[5])) : 1; for (k = 1; k < n; k++) { s = h[0] + (h[1] - h[0]) * k / n; R.walls([at(s - .05, -D + .06), at(s + .05, -D + .06)], h[2], h[3], FR, 0, 0, true); }
        if (g === GL) for (k = 0; k < n; k++) if (R.rand() < .24) { var w0 = (h[1] - h[0]) / n; R.walls([at(h[0] + k * w0 + .06, -D + .03), at(h[0] + (k + 1) * w0 - .06, -D + .03)], h[2] + .05, h[3] - .05, PANE[R.rand() < .5 ? 1 : 0], h[2] - .9, h[0] + k * w0, true); } });
    }
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]); return { l: l, at: function (s, o) { var ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; } }; }
    function strip(A, B, s0, s1, y0, y1, L, o) { var n = line(A, B); R.walls([P(n.at(s0, o || .025)), P(n.at(s1, o || .025))], y0, y1, L, 0, s0, true); }
    /* a solid bar standing off a wall: from s0 to s1 along it, o0 to o1 out from it */
    function bar(A, B, s0, s1, o0, o1, y0, y1, L, T) { var n = line(A, B), g = ring([n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)]); R.walls(g, y0, y1, L); R.cap(g, [], y1, T || L); R.cap(g, [], y0, L, true); }
    function joints(A, B, y0, y1, L, sx, sy) { var l = line(A, B).l, s; for (s = sx; s < l - sx * .4; s += sx) strip(A, B, s - .04, s + .04, y0, y1, L); for (s = y0 + sy; s < y1 - .6; s += sy) strip(A, B, 0, l, s - .04, s + .04, L); }
    function roof(r, top, drop, capL, inL) { var g = ring(r), inn = K.offset(g, .3); R.band(g, inn, top, top, capL || CAPL); R.walls(inn.slice().reverse(), top - drop, top, inL || CREAM); R.cap(inn, [], top - drop, ROOF); }
    function box(u0, u1, v0, v1, y0, y1, L, T) { var c = P([(u0 + u1) / 2, (v0 + v1) / 2]); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, y1 - y0, a, L, T || L); }
    function rib(s0, s1, rows) { return (rows || [0, 1, 2]).map(function (i) { return [s0, s1, HEAD[i] - WH, HEAD[i], GL, 1.7]; }); }
    /* sun shade blades over a ribbon window */
    function shade(A, B, s0, s1, rows) { rows.forEach(function (i) { bar(A, B, s0, s1, .75, .85, HEAD[i] - .62, HEAD[i] - .5, GREY); for (var s = s0 + 1; s < s1; s += 3.4) bar(A, B, s - .05, s + .05, 0, .8, HEAD[i] - .6, HEAD[i] - .52, GREY); }); }
    /* the pale box pushed out over the ground floor, small windows in rows behind dark posts and sun shade bars */
    function screen(A, B, s0, s1, n) {
      var l = line(A, B), a0 = l.at(s0, .9), b0 = l.at(s1, .9), w = s1 - s0, h = []; for (var r = 0; r < 3; r++) for (var i = 0; i < n; i++) { var c = w * (i + .5) / n; h.push([c - .55, c + .55, HEAD[r] - 2.1, HEAD[r] + .1]); }
      wall(a0, b0, F1, 19.3, CREAM, h, .3); R.walls([P(l.at(s0, 0)), P(a0)], F1, 19.3, CREAM, 0, 0, true); R.walls([P(b0), P(l.at(s1, 0))], F1, 19.3, CREAM, 0, 0, true); var g = ring([a0, b0, l.at(s1, 0), l.at(s0, 0)]); R.cap(g, [], F1, TAN, true); R.cap(g, [], 19.3, CAPL);
      bar(A, B, s0, s1, .9, 1.7, 19, 19.3, CREAM); bar(A, B, s0, s1, .9, 1.7, F1, F1 + .3, CREAM); bar(A, B, s0, s0 + .3, .9, 1.7, F1, 19.3, CREAM); bar(A, B, s1 - .3, s1, .9, 1.7, F1, 19.3, CREAM);
      for (i = 0; i <= n; i++) { c = s0 + .5 + (w - 1) * i / n; bar(A, B, c - .07, c + .07, 1.45, 1.6, F1 + .4, 18.9, POST); }
      for (r = 0; r < 3; r++) for (i = 0; i < 4; i++) bar(A, B, s0 + .3, s1 - .3, 1.3, 1.42, HEAD[r] + .15 - i * .32, HEAD[r] + .22 - i * .32, POST);
      strip(A, B, s0, s1, F1 + 1.2, F1 + 1.27, CJ, .925);
    }
    /* an orange clad stack of three corner windows with curved eyebrows; on the wall A to B from s0 to s1; wraps the corner at the end "c" (0 = s0, 1 = s1) */
    function bays(A, B, s0, s1, C, D, t0, t1) {
      [[A, B, s0 - .3, s1], [C, D, t0, t1 + .3]].forEach(function (q) { var l = line(q[0], q[1]), h = HEAD.map(function (y) { return [.25, Math.min(q[3] - q[2] - .25, 5.2), y - 2.2, y + .15, GL, 1.6]; });
        if (q[3] - q[2] > 7) { h = []; HEAD.forEach(function (y) { h.push(q[0] === C ? [q[3] - q[2] - 5.4, q[3] - q[2] - .25, y - 2.2, y + .15, GL, 1.6] : [.25, 5.2, y - 2.2, y + .15, GL, 1.6]); h.push(q[0] === C ? [1.6, 2.4, y - 1.8, y - .1] : [q[3] - q[2] - 2.4, q[3] - q[2] - 1.6, y - 1.8, y - .1]); }); }
        wall(l.at(q[2], .3), l.at(q[3], .3), F1, TOP + .5, ORG, h, .3);
        h.forEach(function (w) { if (w[1] - w[0] < 1.2) return; bar(q[0], q[1], q[2] + w[0] - .2, q[2] + w[1] + .2, .3, 1.15, w[3] + .02, w[3] + .16, GREY); [.7, 1.35].forEach(function (d) { bar(q[0], q[1], q[2] + w[0] - .2, q[2] + w[1] + .2, .55, .8, w[3] - d, w[3] - d + .08, DARK); }); });
        for (var y = F1 + 1.2; y < TOP; y += S) strip(q[0], q[1], q[2], q[3], y, y + .07, OJ, .325); });
    }

    /* ================= the main bar: cream walls, tan ground floor, ribbon windows ================= */
    var SW = [[-53.4, -6.6], [-20.3, -6.5]], IN = [[-20.3, -6.5], [-20.3, 2.8]], SM = [[-20.3, 2.8], [20, 2.8]], SEb = [[20, 11.4], [41.5, 11.4]];
    function two(A, B, holes, base) { wall(A, B, 0, F1, base || TAN, []); wall(A, B, F1, TOP, CREAM, holes || []); joints(A, B, F1, TOP, CJ, 5.6, S); }
    two(SW[0], SW[1], rib(23, 32.4).concat(HEAD.map(function (h) { return [17.6, 18.7, h - 1.5, h - .4]; }))); shade(SW[0], SW[1], 23, 32.4, [0, 1, 2]); screen(SW[0], SW[1], .6, 12.4, 4);
    two(IN[0], IN[1]); two(SM[0], SM[1], rib(.8, 10).concat([[25.4, 28.8, 5.4, 18.6, LOB, 1.7]])); two([20, 2.8], [20, 11.4]);
    two(SEb[0], SEb[1], rib(.6, 19.6, [1, 2])); shade(SEb[0], SEb[1], .6, 19.6, [1, 2]);
    var N1 = [[33, 50.5], [5.5, 50.7]], N2 = [[4.8, 42.7], [-19.8, 42.3]], NW1 = [[-19.8, 42.3], [-20, 32.2]], N3 = [[-20, 32.2], [-47.9, 31.6]], W3 = [[-47.9, 31.6], [-47.6, 21.3]];
    var small = []; HEAD.forEach(function (h) { for (var i = 0; i < 5; i++) small.push([3 + i * 4, 4.2 + i * 4, h - 1.9, h - .1]); });
    two([33.9, 38.7], [33, 50.5]); two(N1[0], N1[1], small); two([5.5, 50.7], [4.8, 42.7]); two(N2[0], N2[1], rib(1, 23)); shade(N2[0], N2[1], 1, 23, [0, 1, 2]); two(NW1[0], NW1[1]); two(N3[0], N3[1], rib(2, 21)); two(W3[0], W3[1]);
    bays([5.5, 50.7], [4.8, 42.7], 0, 8, N1[0], N1[1], 23.2, 27.5);                       // the north-west corner of the north wing
    bays(W3[0], W3[1], 0, 10.3, N3[0], N3[1], 22.6, 27.9);                                 // the corner by the tan tower
    roof([[-53.4, -6.6], [-20.3, -6.5], [-20.3, 2.8], [20, 2.8], [20, 11.4], [41.5, 11.4], [41.5, 38.7], [33.9, 38.7], [33, 50.5], [5.5, 50.7], [4.8, 42.7], [-19.8, 42.3], [-20, 32.2], [-47.9, 31.6], [-47.6, 21.3], [-55.8, 20.8], [-55.8, -1.4], [-53.4, -3.1]], TOP, .7);

    /* the west end: tan stair tower with a slot of glass, the pushed-out box, orange bays at the south-west corner */
    var WE = [[-56.8, 20.8], [-55.8, -1.4]]; two([-55.8, -1.4], [-53.4, -3.1]); two([-53.4, -3.1], [-53.4, -6.6]); wall(WE[0], WE[1], 0, F1, TAN, [[9, 10.4, .1, 2.6, DARK]]); wall(WE[0], WE[1], F1, TOP, CREAM); screen(WE[0], WE[1], 4, 16.4, 4);
    bays([-55.8, -1.4], [-53.4, -3.1], 0, 2.9, WE[0], WE[1], 17, 22.2);
    var tw = [[-57.1, 21.3], [-56.9, 17.2], [-47.4, 17.2], [-47.6, 21.8]], TH = 23;        // the tower stands 3 m over the roof
    wall([-47.6, 21.8], [-57.1, 21.3], 0, TH, TAN, [[5.6, 6.9, 4.6, 21.4, gl(.5, '#33455a'), 0], [5.6, 6.8, .1, 2.4, DARK, 0]], .25); wall([-57.1, 21.3], [-56.9, 17.2], 0, TH, TAN); wall([-56.9, 17.2], [-47.4, 17.2], 19, TH, TAN); wall([-47.4, 17.2], [-47.6, 21.8], 19, TH, TAN); roof(tw, TH, .5, CAPL, TAN);
    joints([-47.6, 21.8], [-57.1, 21.3], 0, TH, TJ, 3.1, 3.4); joints([-57.1, 21.3], [-56.9, 17.2], 0, TH, TJ, 2.4, 3.4); for (var y = 8.2; y < 21; y += 3.3) strip([-47.6, 21.8], [-57.1, 21.3], 5.6, 6.9, y, y + .12, FR, .0);

    /* ================= the tan block at the east end: terrace under a copper roof, the pushed-out box on its east side ================= */
    var A0 = [41.5, 10.7], A1 = [57.4, 10.7], A2 = [55.8, 38.6], A3 = [41.5, 38.7], TF = 14.6;
    wall(A0, A1, 0, TF, TAN, [[1, 1.9, 6.2, 8.4], [1, 1.9, 10.9, 13.1], [5, 8.6, 1.7, 2.9], [5, 8.6, 6, 8.2], [5, 6.8, 11, 13.1], [7.9, 8.8, 12.1, 13.2]]); wall(A0, A1, TF, 20.6, TAN, [[1, 1.9, 16, 18.2]].concat([[4.2, 15.9, TF, 20.6, TAN, 0]]), 4.4);
    joints(A0, A1, 0, TF, TJ, 4.4, 3.6); strip(A0, A1, 0, 4.2, 14.4, 14.48, TJ);
    var T0 = P([49.5, 12.9]); R.box(T0[0], T0[1], TF, 11.6, 4.4, .06, a, CONC);
    for (var s = 4.3; s < 15.9; s += .42) bar(A0, A1, s, s + .05, -.25, -.2, TF, TF + 1.1, BEAM); bar(A0, A1, 4.2, 15.9, -.28, -.16, TF + 1.05, TF + 1.13, BEAM); [[A1, A2]].forEach(function (q) { for (s = .3; s < 4.2; s += .42) bar(q[0], q[1], s, s + .05, -.25, -.2, TF, TF + 1.1, BEAM); bar(q[0], q[1], .1, 4.3, -.28, -.16, TF + 1.05, TF + 1.13, BEAM); });
    var cp = P([56.8, 11.4]); R.cyl(cp[0], cp[1], .42, TF, 19.6, 12, BEAM); bar(A0, A1, 3.9, 16.3, -4.6, .5, 19.6, 20.9, COP, ROOF); for (s = 4.6; s < 16; s += 1.7) bar(A0, A1, s, s + .2, -4.4, .9, 20.9, 21.25, BEAM);
    wall(A1, A2, 0, TF, TAN, [[2.6, 3.9, 8.4, 11.2], [1, 2.4, 5, 7.6], [13, 14.6, .1, 2.6, CREAM, 0]]); wall(line(A1, A2).at(4.4), A2, TF, 20.6, TAN, []); joints(A1, A2, 0, F1, TJ, 4, 2.4); screen(A1, A2, 7.4, 26, 6); bar(A1, A2, 26.1, 27.8, 0, .6, F1, 20, PURP);
    wall(A2, A3, 0, 20.6, TAN, [[3, 5, .1, 2.8, DARK, 0]]); joints(A2, A3, 0, 20.6, TJ, 4.4, 3.6); wall(A3, A0, 19, 20.6, TAN);
    roof([[41.5, 10.7], [45.6, 10.7], [45.6, 15.1], [57.2, 15.1], [55.8, 38.6], [41.5, 38.7]], 20.6, .7, CAPL, TAN);

    /* ================= the plant storey, its cube and the stacks ================= */
    var p0 = [-39, 9], p1 = [-3, 9], p2 = [19, 7.6]; wall(p0, p1, TOP - .7, 26, CREAM); strip(p0, p1, .8, 35.6, 20.9, 25, LOUV); for (y = 21.1; y < 25; y += .42) strip(p0, p1, .8, 35.6, y, y + .12, DARK, .04); for (s = 6; s < 35; s += 6) strip(p0, p1, s, s + .16, 20.9, 25, LOUV, .06);
    box(-3, 19, 7.6, 29, TOP - .7, 26, CREAM, ROOF); wall([-39, 29], p0, TOP - .7, 26, CREAM); wall([-3, 29], [-39, 29], TOP - .7, 26, CREAM); R.cap(ring([p0, p1, [-3, 29], [-39, 29]]), [], 25.9, ROOF); joints([-3, 7.6], [19, 7.6], TOP, 26, CJ, 7.3, 3);
    box(-2, 9, 9.2, 18, 25.9, 29.3, CREAM, ROOF); [[-28, 14], [-22, 21], [-12, 15], [12, 22]].forEach(function (q) { box(q[0], q[0] + 4, q[1], q[1] + 3, 25.9, 27.6, PLANT, PLANT); });
    for (var i = 0; i < 4; i++) { var q0 = P([-9.4 + i * .75, .8]); R.cyl(q0[0], q0[1], .24, 20.4, 29.6, 8, BEAM); } var d0 = P([-14, -4]), d1 = P([-8.3, 1]); R.member([d0[0], d0[1], 15.4], [d1[0], d1[1], 21], .9, .9, BEAM);

    /* ================= the south side: the blank box, the greenhouse on it, the stone walls ================= */
    var b = [[-11.4, -19.7], [3.6, -19.7], [3.6, 2.8], [-11.4, 2.8]]; wall(b[0], b[1], 0, 12.6, CREAM, [[4.6, 6, 9.4, 9.9], [7, 8.4, 9.4, 9.9], [9.4, 10.8, 9.4, 9.9]]); wall(b[1], b[2], 0, 12.6, CREAM); wall(b[3], b[0], 0, 12.6, CREAM); roof(b, 12.6, .4); joints(b[0], b[1], 0, 12.6, CJ, 5, 4.2); joints(b[1], b[2], 0, 12.6, CJ, 5.6, 4.2);
    var gA = [-9.5, -12], gB = [3.4, -12]; R.walls(ring([gA, gB]), 12.2, 14.6, GH, 0, 0, true);  // the lean-to glasshouse
    R.surface(function (x, t) { var p = P([gA[0] + (gB[0] - gA[0]) * x, -12 + 14.7 * t]); return [p[0], p[1], 14.6 + 3 * t]; }, 1, 1, GH);
    R.facePoly([[P([3.4, -12]), 12.2], [P([3.4, 2.7]), 12.2], [P([3.4, 2.7]), 17.6], [P([3.4, -12]), 14.6]], GH, { toward: [1, 0, 0] }); R.facePoly([[P([-9.5, -12]), 12.2], [P([-9.5, 2.7]), 12.2], [P([-9.5, 2.7]), 17.6], [P([-9.5, -12]), 14.6]], GH, { toward: [-1, 0, 0] });
    for (i = 0; i <= 7; i++) { var gx = -9.5 + i * 1.84, m0 = P([gx, -12.05]), m1 = P([gx, 2.6]); R.member([m0[0], m0[1], 14.64], [m1[0], m1[1], 17.64], .1, .1, BEAM); R.member([m0[0], m0[1], 12.2], [m0[0], m0[1], 14.6], .1, .1, BEAM); }
    for (i = 1; i < 4; i++) { var m2 = P([3.48, -12 + i * 3.6]); R.member([m2[0], m2[1], 12.2], [m2[0], m2[1], 14.6 + 3 * i * 3.6 / 14.7], .1, .1, BEAM); }
    box(3.6, 5, -13.5, 2.8, 0, 18.4, PURP, CAPL);                                          // the purple stone wall
    /* the tall stone block with its bay window; its top rises to the east */
    var st = [[9, -3.6], [20.3, -4.4], [20.3, 11.4], [9, 2.8]]; function stT(p) { return 19.4 + (p[0] - 9) * .15; }
    wall(st[0], st[1], 0, 19.4, STONE, [[4.4, 9.4, 13.4, 17.6, GL, 1.6], [2, 3.6, 7, 10.2], [6.6, 8.2, 7, 10.2]]); R.facePoly([[P(st[0]), 19.4], [P(st[1]), 19.4], [P(st[1]), stT(st[1])]], STONE, { toward: [0, -1, 0] }); wall(st[1], [20.3, 11.4], 0, 19.4, STONE); R.walls(ring([st[1], st[2]]), 19.4, stT(st[1]), STONE, 0, 0, true); wall([9, 2.8], st[0], 0, 19.4, STONE);
    R.facePoly(st.map(function (p) { return [P(p), stT(p)]; }), ROOF); bar(st[0], st[1], 4.1, 9.7, 0, .5, 17.6, 17.9, ORG); bar(st[0], st[1], 4.1, 9.7, 0, .5, 13.1, 13.4, ORG); bar(st[0], st[1], 4.1, 4.4, 0, .5, 13.1, 17.9, ORG); bar(st[0], st[1], 9.4, 9.7, 0, .5, 13.1, 17.9, ORG); for (y = 14.4; y < 17.5; y += 1) strip(st[0], st[1], 4.4, 9.4, y, y + .08, FR, -.28);
    /* the two-storey cream piece and the lower stone block beside the lobby */
    var c0 = [5, -15.5], c1 = [17.8, -15.5]; wall(c0, c1, 0, 9.2, CREAM, [[8, 12, 5.9, 8]]); bar(c0, c1, 7.4, 12.6, 0, 1, 8.15, 8.3, GREY); wall([17.8, -15.5], [17.8, -4], 0, 9.2, CREAM); roof([c0, c1, [17.8, -3.8], [5, -3.8]], 9.2, .4);
    box(17.8, 22.4, -17.6, -5.6, 0, 11.2, STONE, CAPL);

    /* ================= the low wing on the plaza: orange panels and stone piers ================= */
    var L0 = [22.2, -34.7], L1 = [22.2, -23.9], L2 = [26.4, -23.9], L3 = [26.4, -15];
    wall([-8, -35], L0, 0, 5.2, CREAM); wall(L0, L1, 0, 5.2, ORG, [[1, 4.8, .5, 3.2, LOB, 1.2], [6.2, 9.6, .1, 3.1, LOB, 1.1]]); wall(L1, L2, 0, 5.2, ORG); wall(L2, L3, 0, 5.2, ORG, [[.8, 8, .1, 3.1, LOB, 1.2]]); wall([-8.2, -19.7], [-8, -35], 0, 5.2, CREAM);
    roof([[-8, -35], L0, L1, L2, L3, [22.4, -15], [22.4, -15.5], [3.6, -15.5], [3.6, -19.7], [-8.2, -19.7]], 5.2, .4); joints(L0, L1, 3.4, 5.2, OJ, 1.4, .9); joints(L2, L3, 3.4, 5.2, OJ, 1.4, .9);
    box(22, 23, -29.7, -28.4, 0, 5.8, STONE, CAPL); box(22.6, 27.4, -26.6, -21.4, 0, 6, STONE, CAPL); strip([27.4, -26.6], [27.4, -21.4], 1.2, 3.6, 1.2, 3, GL); strip([22.6, -26.6], [27.4, -26.6], 1.2, 3.4, 1.2, 3, GL);

    /* ================= the lobby: a leaning glass curve under a grey metal band ================= */
    var c = [[22.4, -8.4], [25.4, -10.6], [28.6, -11.7], [32, -11.9], [35.4, -11.1], [38.6, -9.4], [41.6, -7], [44.3, -3.8]], back = [[44.3, 11], [20.3, 11]];
    function lean(o) { return c.map(function (p, i) { var q = c[Math.max(0, i - 1)], r = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [p[0] + (r[1] - q[1]) / l * o, p[1] - (r[0] - q[0]) / l * o]; }); }
    function lb(oa, ob, ya, yb, L) { var g0 = ring(lean(oa)), g1 = ring(lean(ob)); for (var i = 0; i < g0.length - 1; i++) { R.facePoly([[g0[i], ya], [g0[i + 1], ya], [g1[i + 1], yb], [g1[i], yb]], L, { asGiven: true }); } return [g0, g1]; }
    var gg = lb(-1, .1, 0, 8.6, LOB); lb(.25, .3, 8.6, 10.2, GREY); lb(.1, .25, 8.55, 8.6, GREY);
    for (i = 0; i < c.length - 1; i++) for (var j = 0; j < 2; j++) { var t = j / 2, u0 = [gg[0][i][0] + (gg[0][i + 1][0] - gg[0][i][0]) * t, gg[0][i][1] + (gg[0][i + 1][1] - gg[0][i][1]) * t], u1 = [gg[1][i][0] + (gg[1][i + 1][0] - gg[1][i][0]) * t, gg[1][i][1] + (gg[1][i + 1][1] - gg[1][i][1]) * t]; R.member([u0[0], u0[1], 0], [u1[0], u1[1], 8.6], .1, .14, j ? FR : BEAM); }
    [3, 4.4, 5.8, 7.2].forEach(function (h) { var g = ring(lean(-1 + 1.1 * h / 8.6 + .05)); for (var i = 0; i < g.length - 1; i++) R.member([g[i][0], g[i][1], h], [g[i + 1][0], g[i + 1][1], h], .1, .09, BEAM); });
    var lr = lean(.3).concat(back); R.cap(ring(lr), [], 10.1, ROOF); R.band(ring(lean(.3)).concat(ring(back)), K.offset(ring(lr), .3), 10.2, 10.2, CAPL);
    // the orange door box, leaning top
    var db = [[31.2, -13.6], [38, -11.8], [36.6, -7.2], [29.8, -9]]; wall(db[0], db[1], 0, 4.2, ORG, [[1, 3, .05, 2.4, LOB, 1], [3.9, 5.9, .05, 2.4, LOB, 1]], .2); wall(db[1], db[2], 0, 4.2, ORG); wall(db[3], db[0], 0, 4.2, ORG); R.cap(ring(db), [], 4.2, COP); joints(db[0], db[1], 2.5, 4.2, OJ, 1.4, .85);
    box(44.3, 45.6, -6.2, .6, 0, 11.4, STONE, CAPL);                                       // the stone fin
    wall([44.8, .6], [44.8, 10.7], 0, 9.4, LOB, []); for (y = 1.2; y < 9.4; y += 2) strip([44.8, .6], [44.8, 10.7], 0, 10, y, y + .1, BEAM, .04); for (s = 2.5; s < 10; s += 2.5) strip([44.8, .6], [44.8, 10.7], s, s + .1, 0, 9.4, FR, .05);
    // the orange clerestory with its tilted roof
    var cl = [[24, 2.4], [45.8, .4], [45.8, 11.2], [24, 11.2]]; R.walls(ring(cl), 9.4, 11, GL); R.walls(ring(K.offset(cl, -.7)), 11, 12, ORG); R.cap(ring(K.offset(cl, -.7)), [], 12, COP); R.cap(ring(K.offset(cl, -.7)), [], 11, CSOF, true); R.walls(ring(K.offset(cl, -.85)), 11.8, 12.1, COP);
    // six tapering grey beams carrying dark solar panels over the lobby roof
    for (i = 0; i < 6; i++) { var x0 = 25 + i * 3.45, v0 = -8.6 + Math.abs(i - 1.5) * .5, e0 = P([x0, v0]), e1 = P([x0 + .5, 2.4]), h0 = 13.6, h1 = 11.9;
      R.facePoly([[P([x0 - .12, v0]), h0], [P([x0 + .38, 2.4]), h1 - .2], [P([x0 + .38, 2.4]), h1 + .7], [P([x0 - .12, v0]), h0 + .25]], BEAM, { toward: [-1, 0, 0] }); R.facePoly([[P([x0 + .12, v0]), h0], [P([x0 + .62, 2.4]), h1 - .2], [P([x0 + .62, 2.4]), h1 + .7], [P([x0 + .12, v0]), h0 + .25]], BEAM, { toward: [1, 0, 0] }); R.member([e0[0], e0[1], h0 + .25], [e1[0], e1[1], h1 + .72], .28, .06, BEAM);
      if (i < 5) { var z = function (u, v, h) { var p = P([u, v]); return [p, h]; }; [[-6.6, -4.1], [-3.8, -1.3], [-1, 1.5]].forEach(function (g) { var h2 = 13.35 - (g[0] + 8.6) * .155, h3 = 13.35 - (g[1] + 8.6) * .155, sl = R.L.solar(); R.facePoly([z(x0 + .3, g[0], h2), z(x0 + 3.4, g[0], h2), z(x0 + 3.5, g[1], h3), z(x0 + .4, g[1], h3)], sl); R.facePoly([z(x0 + .3, g[0], h2 - .08), z(x0 + 3.4, g[0], h2 - .08), z(x0 + 3.5, g[1], h3 - .08), z(x0 + .4, g[1], h3 - .08)], DARK, { down: true }); }); } }

    function courses(A, B, y0, y1, o) { for (var y = y0 + .8; y < y1 - .3; y += .8) strip(A, B, .05, line(A, B).l - .05, y, y + .07, SJ, o || .03); }
    courses(st[0], st[1], 11.2, 13); courses(st[0], st[1], 17.9, 19.4); courses(st[1], st[2], 12.2, 19.4); courses([22.4, -17.6], [22.4, -5.6], 0, 11.2); courses([17.8, -17.6], [22.4, -17.6], 5.2, 11.2); courses([44.3, -6.2], [45.6, -6.2], 0, 11.4); courses([45.6, -6.2], [45.6, .6], 0, 11.4); courses([27.4, -26.6], [27.4, -21.4], 2.9, 6); 

    /* ================= the copper sails: at the plaza, and at the north-east and north-west doors ================= */
    function sail(A, B, w, hA, hM, hB, tm, ft) {
      var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, nx = uy, ny = -ux;
      function H(t) { var d = t < tm ? (tm - t) / tm : (t - tm) / (1 - tm); return hM + (t < tm ? hA - hM : hB - hM) * d * d; }
      function f(o) { return function (s, t) { var p = P([A[0] + ux * l * s + nx * w * (t - .5), A[1] + uy * l * s + ny * w * (t - .5)]); return [p[0], p[1], H(s) + o - .5 * (t - .5)]; }; }
      var up = f(.45), dn = f(0); R.surface(up, 18, 1, COP, { from: [P(A)[0], P(A)[1], -60] }); R.surface(dn, 18, 1, CSOF, { from: [P(A)[0], P(A)[1], 90] });
      for (var i = 0; i < 18; i++) for (var k = 0; k < 2; k++) { var s0 = i / 18, s1 = (i + 1) / 18, q = [dn(s0, k), dn(s1, k), up(s1, k), up(s0, k)]; R.facePoly(q.map(function (v) { return [[v[0], v[1]], v[2]]; }), COP, { toward: [(k ? nx : -nx) * ca - (k ? ny : -ny) * sa, (k ? nx : -nx) * sa + (k ? ny : -ny) * ca, 0] }); }
      [0, 1].forEach(function (e) { var q = [dn(e, 0), dn(e, 1), up(e, 1), up(e, 0)]; R.facePoly(q.map(function (v) { return [[v[0], v[1]], v[2]]; }), COP, { toward: [(e ? ux : -ux), (e ? uy : -uy), 0] }); });
      var fp = P([A[0] + ux * l * ft, A[1] + uy * l * ft]); R.cyl(fp[0], fp[1], 1.3, 0, .9, 14, CONC, CONC); [[ft - .3, .3], [ft - .06, .75], [ft + .16, .3], [ft + .24, .75]].forEach(function (g) { var q = dn(Math.max(.03, g[0]), g[1]); R.member([fp[0], fp[1], .9], [q[0], q[1], q[2]], .28, .28, BEAM); });
    }
    sail([25.5, -20.2], [47.6, -12.6], 7, 5.6, 4, 9.6, .3, .5);
    sail([36.5, 45], [59.5, 45.6], 7.5, 6.6, 4.4, 7.4, .45, .55);
    sail([-52, 35.8], [-27, 38], 6, 6.4, 4.8, 7, .5, .5);
    /* the free stone wall at the north-west door: two storeys high at its east end, sweeping down to one */
    var fw = []; for (i = 0; i <= 12; i++) { t = i / 12; fw.push([-21.5 - 27.5 * t, 44.6 - 3.8 * t - 1.6 * Math.sin(PI * t)]); }
    function fh(i, e) { var j = i + e; return i <= 5 ? 9.4 + .2 * j : 5.6 + .03 * (j - 6) * (j - 6); }
    for (i = 0; i < 12; i++) { var g = fw[i], k = fw[i + 1], hh = fh(i, 0), h9 = fh(i, 1), op = { 1: [[.7, 1.7, .1, 3, DARK, 0], [.8, 1.5, 6.6, 9.8, GL, 0]], 3: [[.2, 2.2, .7, 3.4, GL, 1], [.2, 2.2, 6.2, 10, GL, 1]], 6: [[.3, 1.9, .05, 3.7, DARK, 0]], 8: [[.3, 1.9, .05, 3.7, DARK, 0]], 10: [[.3, 1.9, .05, 3.7, DARK, 0]] }[i];
      wall(g, k, 0, hh, STONE, op, .5); if (!op) courses(g, k, 0, Math.min(hh, h9)); var l1 = line(g, k), g2 = l1.at(0, -.8), k2 = l1.at(l1.l, -.8); R.walls(ring([k2, g2]), 0, hh, STONE, 0, 0, true); R.facePoly([[P(g), hh], [P(k), h9], [P(k2), h9], [P(g2), hh]], CAPL); var no = [(k[1] - g[1]), -(k[0] - g[0]), 0]; if (h9 > hh + .02) { R.facePoly([[P(g), hh], [P(k), hh], [P(k), h9]], STONE, { toward: no }); R.facePoly([[P(g2), hh], [P(k2), hh], [P(k2), h9]], STONE, { toward: [-no[0], -no[1], 0] }); } R.walls(ring([k, k2]), 0, h9, STONE, 0, 0, true); if (!i) R.walls(ring([g2, g]), 0, hh, STONE, 0, 0, true); }

    /* the plaza: red-brown concrete, desert planting, four red posts and the disc lamps */
    var gw = P([33, -14]); R.glow(gw[0], gw[1], .5, 12, 6, a + .3, '#ffd29a', .32); gw = P([28, -26]); R.glow(gw[0], gw[1], .4, 5, 7, a, '#ffd29a', .25);
    [[30, -21], [40, -18], [48.6, -8.4], [31, -29]].forEach(function (q) { var p = P(q); R.member([p[0], p[1], 0], [p[0], p[1], 4.4], .16, .16, BEAM); R.cyl(p[0], p[1], .75, 4.4, 4.52, 12, SPOT, GREY); });
    [[33, -18.6], [36.6, -20.4], [30.4, -24.6], [49.5, 5], [52.6, 8]].forEach(function (q) { var p = P(q); R.tree(p[0], p[1], { h: 3.6 + R.rand(), r: 1.9, color: '#5d6b3f' }); });
    for (i = 0; i < 26; i++) { var ps = i < 14 ? P([31 + 8 * R.rand(), -24 + 6 * R.rand()]) : P([49 + 9 * R.rand(), -4 + 13 * R.rand()]); R.lathe(ps[0], ps[1], [[.2, 0], [.5 + .3 * R.rand(), .6], [.05, 1.1]], 5, R.L.leaf('#7b8455', .1)); }

    var res = R.finish();
    res.masks = [K.offset(ring([[-53.4, -6.6], [-20.3, -6.5], [-20.3, 2.8], [-11.4, 2.8], [-11.4, -19.7], [-8.2, -19.7], [-8, -34.6], [22.2, -34.4], [22.2, -26.6], [27.4, -26.6], [27.4, -20], [47, -15], [47.6, -8], [45.6, 10.7], [57.4, 10.7], [57.8, 38.6], [59, 49], [5.5, 50.7], [4.8, 42.7], [-21.5, 44.6], [-49, 40.8], [-52, 33], [-47.9, 31.6], [-47.6, 21.3], [-57.6, 21], [-56.6, -1.4], [-53.4, -3.1]]), -.8)];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-science-engineering tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
