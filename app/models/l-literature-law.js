/* Landmark: Beverly Rogers Literature and Law Building, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv4-c.md (2026-12-22).
   - Outline: OpenStreetMap way 158777687, metres round lng -115.13986, lat 36.10846 (x east, y north).
   - Floors: 4 (UNLV, unlv.edu/maps/rll, read 2026-12-22). No height is published.
   - Heights: MEASURED BY US on a UNLV air picture whose camera was worked out from the mapped outline and the far Bigelow building: roof 19.5 m,
     curved wall 14 m, its glass 7.2 to 12.2 m, the bridge 14 m over a 4.4 m passage. Likely error 1 m.
   - Look, south-east: that air picture (2023) and UNLV's picture of 2026-03 for the glass as it is now (red panels, the big UNLV).
   In no picture: the west and north sides (plain), the bridge's west side (plain), the ground floor under the west overhang (plain). */
(function () {
'use strict';
VDMModels.define('L-literature-law', {
  name: 'Beverly Rogers Literature and Law Building, UNLV',
  category: 'Non-Tourism',
  lng: -115.13986, lat: 36.10846,
  clear: 0, rot: 0,
  note: 'Outline: OpenStreetMap way 158777687. Four floors: UNLV. Heights measured by us on a UNLV air picture (roof 19.5 m, curved wall 14 m, give or take ' +
    '1 m). Look: UNLV photographs of the south and south-east. West and north sides plain: no picture shows them.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0da', material: { stone: '#d9d5cc', glass: '#2b343f', coat: .4, light: '#ffe6c0' } });
    var PI = Math.PI, i, s, y;
    var WHITE = R.L.paint('#c9c5bc', .02), BAND = R.L.paint('#c2bbae', .02), SID = R.L.paint('#bdbbb7', .02), SEAM = R.L.paint('#adaba8', .01), POST = R.L.paint('#d4d1ca', .03), JNT = R.L.paint('#b1ada4', .01), SOF = R.L.paint('#a9a49a', .04, '#ffe0b4'),
      GL = R.L.paint('#1b2026', .02), PANE = R.L.paint('#3a4149', .02), PAN2 = R.L.paint('#444c55', .02), FR = R.L.paint('#d8d8d5', .03), RED = R.L.paint('#b3202b', .03), LET = R.L.paint('#e6e8ec', .16), LINK = R.L.paint('#8f988c', .03), DARK = R.L.paint('#34373a', .01), LOUV = R.L.paint('#a7a6a2', .01),
      LIT = R.facade('glass', { H: 24, lit: .75, albedo: '#1f262e', coat: .3, light: '#ffe0ae' }), ROOF = R.L.concrete(.005, '#b9b1a4'), GRAV = R.L.concrete(.005, '#6f6c68'), CAPL = R.L.paint('#b9b5ad', .02), STEEL = R.L.paint('#cfcdc8', .02), METAL = R.L.paint('#8f9294', .02), CONC = R.L.concrete(.01, '#a9a39a');

    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; } }; }
    function wall(A, B, y0, y1, L, holes, dep) {
      var n = line(A, B), at = n.at, l = n.l, D = dep || .25; holes = holes || [];
      var xs = [0, l], ys = [y0, y1]; holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); });
      function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); } xs = srt(xs); ys = srt(ys);
      for (var j = 0; j < ys.length - 1; j++) { var run = null; for (var i = 0; i < xs.length; i++) { var solid = false;
        if (i < xs.length - 1) { var mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2; solid = !holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; }); }
        if (solid && run === null) run = xs[i]; if (!solid && run !== null) { R.walls([at(run), at(xs[i])], ys[j], ys[j + 1], L, 0, run, true); run = null; } } }
      holes.forEach(function (h) { var p = at(h[0]), q = at(h[1]), p2 = at(h[0], -D), q2 = at(h[1], -D), g = h[4] || GL; if (g === GL && R.rand() < .15) g = LIT;
        R.walls([p2, q2], h[2], h[3], g, h[2] - .9, h[0], true); R.cap([p, q, q2, p2], [], h[2], L); R.cap([p, q, q2, p2], [], h[3], L, true); R.walls([p, p2], h[2], h[3], L, 0, 0, true); R.walls([q2, q], h[2], h[3], L, 0, 0, true);
        if (h[5]) { var m = Math.max(1, Math.round((h[1] - h[0]) / h[5])); for (var k = 1; k < m; k++) { var c = h[0] + (h[1] - h[0]) * k / m; R.walls([at(c - .05, -D + .05), at(c + .05, -D + .05)], h[2], h[3], FR, 0, 0, true); } } });
    }
    function strip(A, B, s0, s1, y0, y1, L, o) { var n = line(A, B); R.walls([n.at(s0, o || .025), n.at(s1, o || .025)], y0, y1, L, 0, s0, true); }
    function bar(A, B, s0, s1, o0, o1, y0, y1, L, T) { var n = line(A, B), g = [n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)]; R.walls(g, y0, y1, L); R.cap(g, [], y1, T || L); if (y0 > .3) R.cap(g, [], y0, L, true); }

    /* ================= the top floor: a long white metal box, its south-east corner hanging out over the curved wall ================= */
    var A = [-59.5, -2.2], B = [36.45, 2.24], C = [35.35, 25.95], D = [-61.3, 21.5], T0 = 12.6, TOP = 19.5, L1 = 17.2, L0 = 14.25;
    var wn = [2.9, 50.8, 54.75, 58.9, 62.6, 66.1, 70.25, 74.3, 78.05, 88.15, 92.9].map(function (s) { return [s, s + 1.22, 15.47, 16.65]; });
    wn.push([39.6, 48.5, L0, L1 - .1, GL, 1.8]); wall(A, B, T0, TOP, SID, wn); wall(B, C, T0, TOP, SID, [[4.2, 5.3, 15.6, 16.85], [8.9, 10, 15.6, 16.85], [12.3, 13.4, 15.6, 16.85]]); wall(C, D, T0, TOP, SID); wall(D, A, T0, TOP, SID);
    for (s = 1.2; s < 95; s += 1.2) { strip(A, B, s - .02, s + .02, L1 + .1, TOP - .15, SEAM); if (s > 49 && !wn.some(function (w) { return s > w[0] - .1 && s < w[1] + .1; })) strip(A, B, s - .02, s + .02, T0, L1, SEAM); } for (s = 1.2; s < 23; s += 1.2) strip(B, C, s - .02, s + .02, L1 + .1, TOP - .15, SEAM);
    [[A, B], [B, C], [C, D], [D, A]].forEach(function (q, k) { var l = line(q[0], q[1]).l; bar(q[0], q[1], 0, l, 0, .14, L1 - .06, L1 + .08, POST); bar(q[0], q[1], 0, l, 0, .14, L0 - .06, L0 + .08, POST); });
    [49, 58, 58.65, 67.5, 68.2, 76.9, 77.5, 86.2, 86.85, 95.3, 9, 38.6].forEach(function (s) { bar(A, B, s - .12, s + .12, 0, .16, L0, L1, POST); }); [1.1, 6.6, 7.2, 14.8, 15.4].forEach(function (s) { bar(B, C, s - .12, s + .12, 0, .16, L0, L1, POST); });
    [9.3, 14.2, 19.2, 24.3].forEach(function (s) { strip(A, B, s, s + 4.6, L0 + .15, L1 - .15, LOUV); for (y = L0 + .3; y < L1 - .2; y += .36) strip(A, B, s, s + 4.6, y, y + .13, DARK, .04); }); bar(A, B, 33.6, 34.4, 0, .5, L0, L1, POST);
    wn.slice(0, 11).forEach(function (w) { strip(A, B, w[0] - .1, w[1] + .1, w[3], w[3] + .09, POST, .04); strip(A, B, w[0] - .1, w[1] + .1, w[2] - .12, w[2], POST, .04); });
    R.cap([A, B, C, D], [], T0, SOF, true); var inn = K.offset([A, B, C, D], .35); R.band([A, B, C, D], inn, TOP, TOP, CAPL); R.walls(inn.slice().reverse(), TOP - .45, TOP, SID); R.cap(inn, [], TOP - .45, ROOF);
    // the roof: solar panels in two fields, vents, a flue
    var u = [.99893, .04625], v = [-.04625, .99893]; function Q(a, b) { return [A[0] + u[0] * a + v[0] * b, A[1] + u[1] * a + v[1] * b]; }
    var SOL = R.L.paint('#20293f', .01); [[5, 40, 9, 21], [43.5, 76, 4.6, 17]].forEach(function (f) { for (var b = f[2]; b < f[3] - 1; b += 2.05) R.facePoly([[Q(f[0], b), TOP - .2], [Q(f[1], b), TOP - .2], [Q(f[1], b + 1.9), TOP + .12], [Q(f[0], b + 1.9), TOP + .12]], SOL, { toward: [0, -.1, 1] }); R.facePoly([[Q(f[1], b + 1.9), TOP - .45], [Q(f[0], b + 1.9), TOP - .45], [Q(f[0], b + 1.9), TOP + .12], [Q(f[1], b + 1.9), TOP + .12]], METAL, { toward: [0, 1, 0] }); });
    var ra = .0463; [[80, 14, 3, 2, 1], [88.5, 11.5, 2.6, 1.5, .5], [25, 5, 2, 1.4, .8]].forEach(function (q) { var p = Q(q[0], q[1]); R.box(p[0], p[1], TOP - .45, q[2], q[3], q[4], ra, METAL, CAPL); }); var fl = Q(33.5, 6.5); R.cyl(fl[0], fl[1], .42, TOP - .45, 21.6, 10, METAL); fl = Q(37.5, 6.2); R.cyl(fl[0], fl[1], .14, TOP - .45, 21.4, 6, METAL);

    /* the floors under it: a pale wall set back under the west overhang, on white piers; plain where no picture shows it */
    var a1 = Q(1, 3.4), a2 = [-18.2, 3.1]; wall(a1, a2, 0, T0, WHITE); wall(D, a1, 0, T0, WHITE); wall(C, D, 0, T0, WHITE); wall([32.2, 17.5], C, 0, T0, WHITE);
    for (s = .5; s < 40; s += 7.8) { var pp = Q(s + .5, .5); R.box(pp[0], pp[1], 0, .8, .8, T0, ra, WHITE, WHITE, true); }
    for (y = 4.2; y < T0; y += 4.2) strip(C, D, 0, 96.7, y - .05, y + .05, JNT);

    /* ================= the bridge to the law school: blank white panels over a dark slot, a row of windows, domes on its roof ================= */
    var b0 = [-11.1, -19.4], b1 = [-11.72, -3.3], b2 = [-11.9, 1], b3 = [-18.2, .8], b4 = [-17.3, -19.8], BB = 4.4, BT = 14.05;
    wall(b0, b1, BB, 8, WHITE, [.5, 3.85, 7.1, 10.35, 13.5].map(function (s) { return [s, s + 1.12, 6.25, 7.65, GL]; })); strip(b0, b1, 0, 16.1, 8, 8.4, DARK, -.2); wall(b0, b1, 8.4, BT, WHITE); R.cap([b0, b1, line(b0, b1).at(16.1, -.3), line(b0, b1).at(0, -.3)], [], 8, WHITE);
    for (s = 1.35; s < 16; s += 1.35) strip(b0, b1, s - .015, s + .015, 8.4, BT - .5, JNT); for (y = 9.3; y < BT - .6; y += .95) strip(b0, b1, 0, 16.1, y - .015, y + .015, JNT); strip(b0, b1, 0, 16.1, BT - .5, BT - .42, DARK, .03);
    wall(b1, b2, 0, BT, LINK); for (y = 1.9; y < BT; y += 2) strip(b1, b2, 0, 4.2, y - .04, y + .04, FR, .04); for (s = 0; s < 4.3; s += 1.05) strip(b1, b2, s, s + .07, 0, BT, FR, .05);
    wall(b3, b4, BB, BT, WHITE); wall(b4, b0, BB, BT, WHITE); R.cap([b0, b2, b3, b4], [], BT, ROOF); R.cap([b0, b2, b3, b4], [], BB, SOF, true);
    for (i = 0; i < 6; i++) R.lathe(-15 - .04 * i * 2.6, -17.6 + i * 2.75, [[.85, BT], [.85, BT + .3], [.74, BT + .32], [.6, BT + .62], [.3, BT + .8], [.02, BT + .86]], 12, i % 2 ? METAL : R.L.paint('#8d97a2', .03));

    /* ================= the curved wall ================= */
    var KN = [[-5.8, -1.4], [-3.6, -3.2], [-1.2, -4.7], [3, -6.1], [7.1, -6.6], [12, -6.3], [17, -5.3], [22.4, -3.6], [27.4, -1.2], [30.3, .7], [32.6, 3.1], [34.7, 6.1], [36.1, 9.4], [36.8, 13.5], [36.9, 17.6]], PTS = [], LEN = [0];
    for (i = 0; i < KN.length - 1; i++) for (var k = 0; k < 6; k++) { var p0 = KN[Math.max(0, i - 1)], p1 = KN[i], p2 = KN[i + 1], p3 = KN[Math.min(KN.length - 1, i + 2)], t = k / 6; PTS.push([0, 1].map(function (c) { return .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t); })); } PTS.push(KN[KN.length - 1]);
    for (i = 1; i < PTS.length; i++) LEN.push(LEN[i - 1] + Math.hypot(PTS[i][0] - PTS[i - 1][0], PTS[i][1] - PTS[i - 1][1])); var LL = LEN[LEN.length - 1];
    function cu(s, o) { var i = 1; while (i < LEN.length - 1 && LEN[i] < s) i++; var a = PTS[i - 1], b = PTS[i], l = LEN[i] - LEN[i - 1], f = (s - LEN[i - 1]) / l, h = PTS[Math.max(0, i - 2)], j = PTS[Math.min(PTS.length - 1, i + 1)], n = Math.hypot(j[0] - h[0], j[1] - h[1]); return [a[0] + (b[0] - a[0]) * f + (j[1] - h[1]) / n * (o || 0), a[1] + (b[1] - a[1]) * f - (j[0] - h[0]) / n * (o || 0)]; }
    var N = 34, W = LL / N, GB = 7.2, GT = 12.2, RH = (GT - GB) / 4, CT = 14.05, sG = 29 * W, sL = 31 * W;   // 34 bays; the glass comes down to the ground on two bays, then the open lattice
    function arc(s0, s1, o, y0, y1, L) { var g = [], m = Math.max(1, Math.round((s1 - s0) / W)); for (var i = 0; i <= m; i++) g.push(cu(s0 + (s1 - s0) * i / m, o)); R.walls(g, y0, y1, L, 0, 0, true); return g; }
    function flat(s0, s1, o0, o1, y, L, down) { var m = Math.max(1, Math.round((s1 - s0) / W)), g = [], h = []; for (var i = 0; i <= m; i++) { g.push(cu(s0 + (s1 - s0) * i / m, o1)); h.unshift(cu(s0 + (s1 - s0) * i / m, o0)); } R.cap(g.concat(h), [], y, L, down); }
    // the band of pale concrete, its top edge, the flat roof behind it with the open white trusses
    arc(0, LL, .12, GT, CT, BAND); flat(0, LL, -.4, .12, CT, CAPL); for (i = 0; i < N; i++) R.walls([cu((i + 1) * W, -.4), cu(i * W, -.4)], 13.2, CT, BAND, 0, 0, true); arc(0, LL, .14, CT - .1, CT, CAPL);
    for (i = 2; i < N; i += 2) strip(cu(i * W - .1, .12), cu(i * W + .1, .12), .08, .12, GT, CT - .1, JNT, .02);
    var rf = []; for (i = 0; i <= N; i++) rf.push(cu(i * W, -.4)); rf.push([32.5, 17.5], [30, 6], [-5.8, 4]); R.cap(rf, [], 13.2, GRAV);
    function onS(x) { return [x, -2.2 + .0463 * (x + 59.5) - .1]; }
    (function () { var last = null, m = 0; for (var s = 2 * W; s < 24.2 * W; s += W * 1.15) { var c = cu(s, -.4), w = onS(c[0] + (m % 2 ? .4 : -.4)), P = m % 2 ? [w[0], w[1], 14.75] : [c[0], c[1], 14.2], o = m % 2 ? [c[0], c[1], 14.2] : [w[0], w[1], 14.75]; R.member(P, o, .1, .1, STEEL); if (last) R.member(last, P, .13, .13, STEEL); last = P; m++; }
      last = null; for (s = 27.6 * W; s < LL; s += W) { c = cu(s, -.4); w = [36.35 - .0463 * (c[1] - 2.2), c[1] + .4]; if (c[0] > w[0] + .5) { P = m % 2 ? [w[0], w[1], 14.7] : [c[0], c[1], 14.2]; if (last) R.member(last, P, .12, .12, STEEL); last = P; } m++; } })();
    // the glass: four rows of panes in a white grid; red panes and the letters as they are in the picture of 2026-03
    var red = { '17:0': 1, '17:2': 1, '18:1': 1, '18:3': 1, '19:2': 1, '20:0': 1, '20:3': 1, '29:3': 1, '30:0': 1, '30:2': 1, '30:4': 1, '30:7': 1 };
    for (i = 0; i < 31; i++) { var q0 = cu(i * W, 0), q1 = cu((i + 1) * W, 0), rows = i >= 29 ? 9 : 4; for (var r = 0; r < rows; r++) { var yt = GT - r * RH; R.walls([q0, q1], Math.max(.3, yt - RH), yt, red[i + ':' + r] ? RED : ((i * 7 + r * 3) % 5 ? PANE : PAN2), 0, 0, true); if (r) strip(q0, q1, 0, W, yt - .04, yt + .04, FR, .06); }
      var a = cu(i * W - .045, .06), b = cu(i * W + .045, .06); R.walls([a, b], i >= 29 ? 0 : GB, GT, FR, 0, 0, true); }
    arc(0, sG, .14, GB - .22, GB + .06, FR); flat(0, sG, 0, .14, GB + .06, FR); for (i = 0; i < 29; i += 1) R.walls([cu((i + 1) * W, -.15), cu(i * W, -.15)], GB - .22, GB, WHITE, 0, 0, true);
    var gs = cu(sG, 0), gi = cu(sG, -.5); R.walls([gi, gs], 0, GB, DARK, 0, 0, true); arc(sG, sL, .03, 0, .3, CONC);
    // the letters U N L V, cut to the curve: polygons in metres along the glass and up
    (function () { var X0 = 21.12 * W, S = 1.0, b = 7.72, h = 3.95, st = .72, th = .34, sf = .2;
      function pg(o, p) { var c = 0; p.forEach(function (q) { c += q[0]; }); c = X0 + o + c / p.length; var n0 = cu(c, 0), n1 = cu(c, 1); R.facePoly(p.map(function (q) { return [cu(X0 + o + q[0] * S, .16), b + q[1] * h]; }), LET, { toward: [n1[0] - n0[0], n1[1] - n0[1], 0] }); }
      function rc(o, x0, x1, y0, y1) { pg(o, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); }
      // U: 3.9 wide
      rc(0, 0, 1.75, .95, 1); rc(0, .5, .5 + st, .3, .95); rc(0, 2.35, 3.9, .95, 1); rc(0, 2.95, 2.95 + th, .3, .95); pg(0, [[.5, .3], [.62, .14], [1.22 + .12, .2], [.5 + st, .3]]); pg(0, [[.62, .14], [1.05, .02], [1.5, .1], [1.34, .2]]); pg(0, [[1.05, .02], [1.85, -.02], [1.95, .06], [1.5, .1]]); pg(0, [[1.85, -.02], [2.7, .06], [2.4, .12], [1.95, .06]]); pg(0, [[2.7, .06], [3.2, .18], [2.88, .22], [2.4, .12]]); pg(0, [[3.2, .18], [2.95 + th, .3], [2.95, .3], [2.88, .22]]);
      // N
      rc(4.35, -.1, .95, .95, 1); rc(4.35, .3, .3 + th, .05, .95); rc(4.35, -.1, 1.05, 0, .05); pg(4.35, [[.3, .95], [2.62, 0], [2.95, 0], [2.95, .1], [1, .95]]); rc(4.35, 2.62, 2.95, .1, .95); rc(4.35, 2.1, 3.45, .95, 1);
      // L
      rc(8, 0, 1.6, .95, 1); rc(8, .42, .42 + st, .05, .95); rc(8, 0, 2.55, 0, .1); pg(8, [[1.85, .1], [2.55, .1], [2.62, .32], [2.4, .32]]);
      // V
      rc(10.15, -.1, 1.35, .95, 1); pg(10.15, [[.25, .95], [1.5, 0], [1.8, 0], [1.8, .2], [1, .95]]); pg(10.15, [[1.5, 0], [1.8, 0], [2.95, .95], [2.6, .95], [1.68, .2]]); rc(10.15, 2.25, 3.3, .95, 1);
    })();
    // the open lattice at the east end: white bars standing in front of a pale wall with dark windows
    for (i = 31; i < N; i++) { q0 = cu(i * W, -1); q1 = cu((i + 1) * W, -1); R.walls([q0, q1], 0, GT, WHITE, 0, 0, true); for (r = 0; r < 9; r++) if ((i + r) % 3 !== 1) strip(q0, q1, .35, W - .35, GT - (r + 1) * RH + .12, GT - r * RH - .12, GL, .03); }
    for (r = 0; r < 10; r++) { y = Math.max(.35, GT - r * RH); arc(sL, LL, .08, y - .07, y + .07, FR); flat(sL, LL, -.12, .08, y + .07, FR); } for (i = 0; i <= 6; i++) { q0 = cu(sL + (LL - sL) * i / 6, 0); R.box(q0[0], q0[1], 0, .14, .14, GT, 0, FR, FR, true); }
    q0 = cu(sL, 0); q1 = cu(sL, -1); R.walls([q0, q1], 0, GT, WHITE, 0, 0, true); wall(cu(LL, 0), [32.2, 17.5], 0, CT, WHITE); wall([-11.9, -1.5], KN[0], 0, CT, WHITE, [[.8, 5.2, .05, 4.6, GL, 1.5]]); R.cap([[-11.9, -1.5], KN[0], [-5.8, 3], [-11.9, 3]], [], CT, ROOF);

    /* ================= under the glass: the set-back ground floor, the seven fat columns, the thin posts, the round porch over the door ================= */
    var G = [[-5.6, -1.2], [-2, -1], [8, -1.2], [18, .4], [26.6, 3.8], [28.9, 4.3], [28.3, 9.6], cu(sG, -.3)];
    [[0, 1], [1, 2, [[1.5, 4, .1, 4.4], [6, 8.6, .1, 4.4]]], [2, 3, [[.8, 3, .1, 4.4], [4.4, 6.4, .1, 3], [8.2, 9.3, 1, 3.2]]], [3, 4, [[.8, 1.9, 1, 3.2], [3.4, 5.1, .9, 3.3]]], [4, 5], [5, 6, [[1.2, 4.2, .08, 3, GL]]], [6, 7]].forEach(function (q) { var h = (q[2] || []).map(function (w) { return [w[0], w[1], w[2], w[3], GL, 1.1]; }); wall(G[q[0]], G[q[1]], 0, GB, WHITE, h); });
    var sof = []; for (i = 0; i <= 29; i++) sof.push(cu(i * W, -.1)); R.cap(sof.concat(G.slice(1, 7).reverse()), [], GB - .02, SOF, true);
    (function () { var g = [], m = 10; for (var i = 0; i <= m; i++) { var th = -PI / 2 + PI * i / m; g.push([28.6 + 2.1 * Math.cos(th), 6.9 + 2.1 * Math.sin(th)]); } R.walls(g, 4.4, GB, WHITE, 0, 0, true); R.cap(g, [], 4.4, SOF, true); R.box(28.75, 5.2, 0, .5, .35, 4.4, 0, WHITE); R.box(28.6, 8.7, 0, .5, .35, 4.4, 0, WHITE); })();
    for (i = 0; i < 7; i++) { var c = cu(14.4 + i * 2.5, .8); R.cyl(c[0], c[1], .38, 0, 7.7, 14, WHITE, WHITE); c = cu(14.4 + i * 2.5, .84); R.cyl(c[0], c[1], .32, 7.7, 9.25, 12, WHITE, WHITE); }
    var th = [31.2, 33.9, 37.3, 40.6, 42.2, 46.2, 48.6]; th.forEach(function (s) { var c = cu(s, -.12); R.cyl(c[0], c[1], .14, 0, GB, 8, POST, POST); }); for (i = 0; i < 12; i++) { q0 = cu(30 + i * 1.6, -.12); q1 = cu(30 + (i + 1) * 1.6, -.12); R.member([q0[0], q0[1], 3.8], [q1[0], q1[1], 3.8], .14, .14, POST); }
    // the curved planter in front, its shrubs
    var PL = [[8, -8.4], [11.5, -10.3], [15.5, -11.3], [19.5, -11.5], [23.2, -10.7], [26.4, -9.4], [29.2, -7.5]]; for (i = 0; i < PL.length - 1; i++) bar(PL[i], PL[i + 1], 0, line(PL[i], PL[i + 1]).l, -.35, 0, 0, .6, CONC);
    [[14.6, -9.6, 1.9, 3], [19.6, -9.3, 2, 3.2]].forEach(function (q) { R.lathe(q[0], q[1], [[.6, .1], [q[2], q[3] * .35], [q[2] * .9, q[3] * .7], [.1, q[3]]], 9, R.L.leaf('#3d4a2a', .1)); });
    for (i = 0; i < 16; i++) { var z = i < 9 ? [11 + i * 2, -8.6 - 1.4 * R.rand()] : [cu(49 + (i - 9) * 1.3, 1.6)[0], cu(49 + (i - 9) * 1.3, 1.6)[1]]; R.lathe(z[0], z[1], [[.25, 0], [.7 + .3 * R.rand(), .5], [.55, 1], [.05, 1.3]], 6, R.L.leaf(i < 9 ? '#414e2c' : '#4b5a2c', .1)); }
    var gw = cu(38, -3); R.glow(gw[0], gw[1], .3, 7, 3.5, .5, '#ffd9a8', .28); gw = cu(22, -2.5); R.glow(gw[0], gw[1], .3, 8, 2.6, .2, '#ffd9a8', .22);

    var res = R.finish();
    var ms = [A, [-18.4, -1.2], b4, b0, b2, KN[0]]; for (i = 2; i <= N; i += 2) ms.push(cu(i * W, .2)); ms.push(C, D);
    res.masks = [K.offset(ms, -.8)];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-literature-law tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
