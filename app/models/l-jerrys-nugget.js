/* Landmark: Jerry's Nugget, 1821 Las Vegas Boulevard North, with its sign tower.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w8.md (2026-12-23).
   - Outline of the building: as our own map draws it (open map data), read from our page on 2026-12-23. The map does not have the tower.
   - Look, heights and the tower's place: three Wikimedia Commons photographs (5 March 2017, 23 December 2019, 13 March 2022), fitted together to that outline.
   Drawn in the building's own grid: Y along Las Vegas Boulevard going north east, X toward the Boulevard. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-jerrys-nugget', {
  name: "Jerry's Nugget",
  category: 'Non-Tourism',
  lng: -115.132545, lat: 36.193025,
  clear: 3, rot: -35,
  note: 'Building: the outline our own map draws (open map data, read 2026-12-23). Sign tower: placed and measured on two photographs whose lenses are known, fitted to that outline: about 40 m to the top of the sign, good to about 2 m. ' +
    'ASSUMED: the south west side beyond its first arch, the north west side beyond what one photograph shows, the depth of the drive-up canopy, the last part of the Boulevard side and the whole roof with its gray tone.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b9bcc0', glass: '#2c3f4d', coat: .3, light: '#ffe2ae' } });
    function P(h, k, lt) { return R.L.paint(h, k == null ? .02 : k, lt); }
    function g(x, y) { return [x + 28, y - 50]; }
    var W1 = P('#b9bcc0'), W2 = P('#a7abb0'), W3 = P('#cfd1d2'), CORN = P('#90959a'), CAPW = P('#d8d9d8'), RED = P('#8c3a2f', .05), DRED = P('#5a2226', .04), BAND = P('#c3c5c6'), SLATE = P('#59605f', .01), SLATE2 = P('#4d5453', .01), FRM = P('#4b4a4c', .01), DARK = P('#26282b', .01),
      MUST = P('#b08c3c', .45, '#ff9f45'), IRON = P('#4a4642', .01), PALE = P('#aaa28c', .02), SIGN = P('#7d2b33', .1, '#ff7a50'), SIGNB = P('#5a2228', .02), LET = P('#f3efe6', .55, '#fff1dd'), MARQ = P('#efeee8', .5, '#fff4e0'), NEON = P('#e2a08c', .7, '#ff6a3a'), LOUV = R.L.mesh('#9aa09c', .35, .3),
      ROOF = R.L.concrete(.01, '#8b8780'), UNIT = P('#a4a8aa');
    function fc(A, B) { A = g(A[0], A[1]); B = g(B[0], B[1]); var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, x: x, y: y, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function FP(p, L, o) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, o); }
    function on(f, pts, o, L) { FP(pts.map(function (p) { return f.at(p[0], o).concat(p[1]); }), L, { from: f.at(pts[0][0], o - 4).concat(pts[0][1]) }); }
    /* a cornice that leans outward, as on the building */
    function flare(f, s0, s1, z0, z1, out, e0, e1) { var a = f.at(s0, 0).concat(z0), b = f.at(s1, 0).concat(z0), c = f.at(s1 + (e1 ? out : 0), out).concat(z1), d = f.at(s0 - (e0 ? out : 0), out).concat(z1); FP([a, b, c, d], CORN, { from: f.at((s0 + s1) / 2, -4).concat(z0 + 3) });
      R.member(d, c, .16, .2, CAPW); R.member(f.at(s0, .06).concat(z0), f.at(s1, .06).concat(z0), .12, .14, CAPW);
      if (!e0) FP([a, d, f.at(s0, 0).concat(z1)], CORN, { from: f.at(s0 + 1, 0).concat(z1) }); if (!e1) FP([b, c, f.at(s1, 0).concat(z1)], CORN, { from: f.at(s1 - 1, 0).concat(z1) });
      R.asRoof(function () { FP([f.at(s0, -.4).concat(z1), f.at(s1, -.4).concat(z1), c, d], CAPW, { toward: [0, 0, 1] }); }); }
    /* a wall with open arches, a red wall behind them; q: middle, half width, spring, crown */
    function arches(f, s0, s1, z0, z1, list, back, L, inner) {
      var x = s0, N = 10; list.forEach(function (q) { var c = q[0], h = q[1], ys = q[2], yc = q[3], k, pr = null; flat(f, x, c - h, 0, z0, z1, L); x = c + h;
        side(f, c - h, -back, 0, z0, ys, L); side(f, c + h, -back, 0, z0, ys, L, true);
        for (k = 0; k <= N; k++) { var t = Math.PI * (1 - k / N), p = [c + h * Math.cos(t), ys + (yc - ys) * Math.sin(t)];
          if (pr) { on(f, [pr, p, [p[0], z1], [pr[0], z1]], 0, L); FP([f.at(pr[0], 0).concat(pr[1]), f.at(p[0], 0).concat(p[1]), f.at(p[0], -back).concat(p[1]), f.at(pr[0], -back).concat(pr[1])], W3, { from: [f.at(c, 0)[0], f.at(c, 0)[1], yc + 9], down: true });
            var u = [c + (pr[0] - c) * 1.09, ys + (pr[1] - ys) * 1.12], v = [c + (p[0] - c) * 1.09, ys + (p[1] - ys) * 1.12]; on(f, [pr, p, v, u], .06, FRM); }
          pr = p; }
        flat(f, c - h, c + h, -back, z0, yc, inner || RED); flat(f, c - h, c + h, -back + .05, z0, 1.1, SLATE); if (h > 2) flat(f, c - .08, c + .08, -back + .08, ys, yc, FRM);
      }); flat(f, x, s1, 0, z0, z1, L); }
    function base(f, s0, s1, o) { bar(f, s0, s1, -.1, o == null ? .1 : o, 0, 1.1, SLATE); }

    /* ================= the building ================= */
    var ring = [[11, 104.5], [-61.8, 105.8], [-60.4, 103.8], [-60.1, 90], [-65.9, 86.4], [-65.9, 77.2], [-60.6, 77.3], [-60.6, 73.2], [-66.5, 69.7], [-65.9, 55.4], [-57.7, 55.3], [-57.4, 50.8], [-58.5, 50], [-67.2, 49.8], [-66.3, 12.3], [-68.7, 10.6], [-50.2, -17.4], [-24.4, -.6], [0, 0], [-1, 27.5], [8.3, 27.5], [8.2, 34.5], [11, 36.5]];
    /* the body, a little inside the fronts drawn below */
    var body = [[8, 103.2], [-60.2, 104.4]].concat(ring.slice(2, 17)).concat([[-24.2, 1.2], [-1.4, 1.4], [-1.4, 27.6], [6, 28], [6.9, 35.5], [8, 37]]).map(function (p) { return g(p[0], p[1]); });
    body = K.orient(body, true); var inn = K.offset(body, .3);
    R.walls(body, 0, 7.1, W2, 0); R.walls(inn.slice().reverse(), 6.5, 7.1, W2, 0); R.band(inn, body, 7.1, 7.1, CAPW); R.asRoof(function () { R.cap(inn, [], 6.5, ROOF); });
    /* plain gray north west side: a louvred band and a stone foot, as one photograph shows part of it */
    [[[-60.1, 90], [-65.9, 86.4]], [[-65.9, 86.4], [-65.9, 77.2]], [[-66.5, 69.7], [-65.9, 55.4]], [[-67.2, 49.8], [-66.3, 12.3]]].forEach(function (e) { var f = fc(e[0], e[1]); if (f.l > 9) flat(f, f.l * .2, f.l * .8, .05, 5, 6.3, LOUV); });

    /* the corner toward the tower: leaning cornice, wide red arches */
    var SW = fc([-24.4, -.6], [0, 0]), SE0 = fc([0, 0], [0, 10]);
    arches(SW, 0, SW.l, 0, 6.3, [[4.6, 3, 3.4, 5.25], [12.2, 3, 3.4, 5.25], [19.6, 3, 3.4, 5.25]], 1.1, W1, DRED); flare(SW, 0, SW.l, 6.3, 7.4, 1, false, true); base(SW, 0, .9); base(SW, 23.2, SW.l);
    arches(SE0, 0, 10, 0, 6.3, [[5, 3, 3.4, 5.25]], 1.1, W1, DRED); flare(SE0, 0, 10, 6.3, 7.4, 1, true, false); base(SE0, 0, 1.4); base(SE0, 8.6, 10);
    side(SE0, 10, -1.6, 0, 0, 6.3, W1);
    /* the set-back wall behind the tower, the red door */
    var BK = fc([-1.4, 10], [-1.4, 27.6]); flat(BK, 0, BK.l, .5, 4.9, 7.45, W1); lid(BK, 0, BK.l, 0, .5, 4.9, W2, true); lid(BK, 0, BK.l, -.3, .5, 7.45, CAPW); flat(BK, 0, BK.l, .04, 0, 1.1, SLATE); arches(BK, 11.2, 16.4, 0, 4.8, [[13.8, 1.7, 2.9, 4.3]], .3, W1); 

    /* the entrance block with corner stones and tall arches */
    var Q1 = fc([-1, 27.2], [8.4, 27.2]), Q2 = fc([8.4, 27.2], [8.4, 35.6]), Q3 = fc([8.4, 35.6], [-1, 35.6]), ZQ = 7.9;
    arches(Q1, 0, Q1.l, 0, ZQ, [[4.4, 2.6, 3.2, 5.3]], 1.6, W1, FRM); arches(Q2, 0, Q2.l, 0, ZQ, [[4.6, 2.2, 3.6, 7.1]], .9, W1, W3); flat(Q3, 0, Q3.l, 0, 0, ZQ, W1);
    [Q1, Q2, Q3].forEach(function (f, i) { flat(f, -.55, f.l + .55, .55, ZQ, 8.75, CAPW); lid(f, -.55, f.l + .55, 0, .55, ZQ, W2, true);
      if (i < 2) for (var k = 0; k < 8; k++) { var w = k % 2 ? .95 : 1.35, y = 1.15 + k * .84; if (i) bar(f, 0, w, 0, .12, y, y + .76, W3); else bar(f, f.l - w, f.l, 0, .12, y, y + .76, W3); if (!i && k < 6) bar(f, .1, .1 + w * .8, 0, .12, y, y + .76, W3); } });
    base(Q1, 0, 1.8); base(Q1, 7, Q1.l); base(Q2, 0, 2.4); base(Q2, 6.8, Q2.l);
    for (var st = 0; st < 6; st++) flat(Q2, 2.5, 6.7, -.82, 1.2 + st * .9, 1.26 + st * .9, W2);
    R.asRoof(function () { R.cap(K.orient([g(-1.55, 26.65), g(8.95, 26.65), g(8.95, 36.15), g(-1.55, 36.15)], true), [], 8.75, ROOF); });

    /* the bay of three arches, and the far one like it */
    function bay(y0, y1, cs) { var f = fc([10.6, y0], [10.6, y1]), n = fc([10.6, y1], [7, y1]), s = fc([7, y0], [10.6, y0]); arches(f, 0, f.l, 0, 6.5, cs.map(function (c) { return [c - y0, 1.9, 3.5, 5.5]; }), 1.2, W1); flare(f, 0, f.l, 6.5, 7.6, .9, true, true);
      [n, s].forEach(function (e, i) { flat(e, 0, e.l, 0, 0, 6.5, W1); flare(e, 0, e.l, 6.5, 7.6, .9, !i, !!i); base(e, 0, e.l); }); var x = 0; cs.forEach(function (c) { bar(f, x, c - y0 - 1.9, 0, .14, 3.36, 3.56, W3, true); base(f, x, c - y0 - 1.9); x = c - y0 + 1.9; }); base(f, x, f.l); bar(f, x, f.l, 0, .14, 3.36, 3.56, W3, true); }
    bay(34.6, 54, [38.3, 44.4, 50.4]); bay(79, 98.4, [82.7, 88.8, 94.8]);
    /* red panels between dark stone piers */
    var RP = fc([9.6, 54], [9.6, 79]), k; flat(RP, 0, 25, 0, 0, 7.3, RED); flat(RP, 0, 25, .3, 5, 6.2, BAND); lid(RP, 0, 25, 0, .3, 5, W2, true); lid(RP, 0, 25, 0, .3, 6.2, BAND); flat(RP, 0, 25, .05, 0, 1, SLATE); lid(RP, 0, 25, -1.8, .05, 7.3, CAPW);
    for (k = 0; k < 4; k++) { bar(RP, 2.8 + k * 5.95, 4.2 + k * 5.95, 0, .65, 0, 7.5, k % 2 ? SLATE : SLATE2); }
    var LS = fc([10.6, 98.4], [10.6, 104.5]), NE1 = fc([10.6, 104.5], [-12, 104.9]); flat(LS, 0, LS.l, 0, 0, 7.1, W1); base(LS, 0, LS.l); flat(NE1, 0, NE1.l, 0, 0, 7.1, W1); base(NE1, 0, NE1.l); lid(LS, 0, LS.l, -3, 0, 7.1, CAPW); lid(NE1, 0, NE1.l, -1.6, 0, 7.1, CAPW);

    /* the car park side: arches, a square block, the drive-up canopy */
    var NE = fc([-27.5, 105.2], [-61, 105.8]); arches(NE, 0, NE.l, 0, 6.3, [[5.4, 1.9, 3.6, 5.5], [11.8, 1.9, 3.6, 5.5], [18.2, 1.9, 3.6, 5.5], [24.6, 1.9, 3.6, 5.5], [30.4, 1.9, 3.6, 5.5]], 1.2, W1); flare(NE, 0, NE.l, 6.3, 7.4, 1, false, true); base(NE, 0, 3.4); base(NE, 32.4, NE.l);
    var NW = fc([-61, 105.8], [-61, 101]); flat(NW, 0, NW.l, 0, 0, 6.3, W1); flare(NW, 0, NW.l, 6.3, 7.4, 1, true, false);
    [[-27.5, 106.4, -20.5, 99]].forEach(function (b) { var q = K.orient([g(b[0], b[1]), g(b[2], b[1]), g(b[2], b[3]), g(b[0], b[3])], true); R.walls(q, 0, 8, W1, 0); var o = K.offset(q, -.4); R.walls(o, 8, 8.7, CAPW, 0); R.cap(o, [], 8, W2, true); R.asRoof(function () { R.cap(o, [], 8.7, ROOF); }); });
    var CX0 = -26.5, CX1 = -12.5, CY0 = 106.4, CY1 = 123, cq = K.orient([g(CX0, CY0), g(CX1, CY0), g(CX1, CY1), g(CX0, CY1)], true); R.cap(cq, [], 5.6, FRM, true); R.walls(cq, 5.6, 6.1, CAPW, 0);
    [fc([CX0, CY1], [CX0, CY0]), fc([CX1, CY1], [CX0, CY1]), fc([CX1, CY0], [CX1, CY1])].forEach(function (f, i) { flare(f, 0, f.l, 6.1, 7.4, .9, i !== 2, i !== 0);
      var N = 8, pr = null, j; for (j = 0; j <= N; j++) { var s = .8 + (f.l - 1.6) * j / N, z = 4.1 + 1.25 * Math.sin(Math.PI * j / N), p = f.at(s, -.4).concat(z); if (pr) R.member(pr, p, .22, .3, FRM); pr = p; } });
    R.asRoof(function () { R.cap(cq, [], 7.35, ROOF); }); [[CX0 + .8, CY1 - .8], [CX1 - .8, CY1 - .8], [CX1 - .8, CY0 + .8]].forEach(function (p) { var q = g(p[0], p[1]); R.box(q[0], q[1], 0, 1.5, 1.5, 3.4, 0, W1); R.box(q[0], q[1], 3.4, 1.7, 1.7, .2, 0, CAPW); R.box(q[0], q[1], 3.6, 1.5, 1.5, 2, 0, W1); });
    bar(fc([CX0, CY1], [CX0, CY0]), 7, 12.8, .3, .95, 5.95, 7.15, P('#dfe4da', .3), true);   // the white name board; its lettering is too small to draw
    /* on the roof: a few units, assumed */
    [[-14, 62, 3.4, 2.6, 1.6], [-30, 40, 4, 3, 1.8], [-44, 66, 3.4, 3.4, 1.7], [-22, 84, 3, 2.4, 1.5], [-48, 28, 4.2, 2.8, 1.8], [-10, 40, 2.6, 2.4, 1.4]].forEach(function (u) { var p = g(u[0], u[1]); R.box(p[0], p[1], 6.5, u[2], u[3], u[4], 0, UNIT, R.L.plant(1)); });

    /* ================= the sign tower ================= */
    var TX = 5, TY = 17.9, ZK = 4.9, ZT = 34.7, WK = 6.9, WT = 2.65;
    function hw(z) { return z < ZK ? WK / 2 : (WK + (WT - WK) * (z - ZK) / (ZT - ZK)) / 2; }
    function cr(i, z) { var h = hw(z), s = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i & 3]; return g(TX + s[0] * h, TY + s[1] * h).concat(z); }
    /* on the two lettered faces the bracing stops at the edges of the panels, which hang in front of it */
    function braces(i, z0, z1) { var sy = i ? 1 : -1; [-1, 1].forEach(function (sx) { var a = g(TX + sx * hw(z1), TY + sy * hw(z1)).concat(z1), b = g(TX + sx * 1.25, TY + sy * 1.4).concat(z1), c = g(TX + sx * hw(z0), TY + sy * hw(z0)).concat(z0), d = g(TX + sx * 1.25, TY + sy * 1.4).concat(z0); R.member(a, b, .13, .13, IRON); R.member(c, b, .1, .1, IRON); R.member(a, d, .1, .1, IRON); }); }
    var i, j, LV = [0, 2.9, ZK, 8.6, 11.9, 15.1, 18.3, 21.6, 25.1, 28.7, 32, ZT];
    for (i = 0; i < 4; i++) { R.member(cr(i, 0), cr(i, ZK), .32, .32, PALE); R.member(cr(i, ZK - .15), cr(i, ZT), .5, .5, MUST);
      for (j = 1; j < LV.length; j++) { if (j > 4 && j < 11 && !(i & 1)) { braces(i, LV[j - 1], LV[j]); continue; } R.member(cr(i, LV[j]), cr(i + 1, LV[j]), j === 2 ? .28 : .13, j === 2 ? .3 : .13, j === 2 ? PALE : IRON); R.member(cr(i, LV[j - 1]), cr(i + 1, LV[j]), .11, .11, j < 3 ? PALE : IRON); R.member(cr(i + 1, LV[j - 1]), cr(i, LV[j]), .11, .11, j < 3 ? PALE : IRON); }
      var bp = g(TX + [-1, 1, 1, -1][i] * WK / 2, TY + [-1, -1, 1, 1][i] * WK / 2); R.box(bp[0], bp[1], 0, 1, 1, .45, 0, UNIT); }
    var cp = g(TX - .6, TY); R.pipe(cp.concat(0), cp.concat(36.5), .28, IRON);

    /* letters as shapes, in a box one wide and one high */
    var ABC = {
      N: [[[0, 0], [.27, 0], [.27, 1], [0, 1]], [[.73, 0], [1, 0], [1, 1], [.73, 1]], [[0, 1], [.3, 1], [1, 0], [.7, 0]]],
      U: [[[0, .25], [.28, .3], [.28, 1], [0, 1]], [[.72, .3], [1, .25], [1, 1], [.72, 1]], [[0, .25], [.2, 0], [.36, .2], [.28, .3]], [[.8, 0], [1, .25], [.72, .3], [.64, .2]], [[.2, 0], [.8, 0], [.64, .2], [.36, .2]]],
      G: [[[0, .22], [.28, .28], [.28, .72], [0, .78]], [[0, .78], [.28, .72], [.38, .82], [.2, 1]], [[.2, 1], [.38, .82], [.66, .82], [.82, 1]], [[.82, 1], [.66, .82], [.74, .66], [1, .66], [1, .82]], [[0, .22], [.2, 0], [.38, .18], [.28, .28]], [[.2, 0], [.82, 0], [.66, .18], [.38, .18]], [[.82, 0], [1, .2], [1, .52], [.74, .36], [.66, .18]], [[.5, .36], [.76, .36], [1, .52], [.5, .52]]],
      E: [[[0, .22], [.28, .28], [.28, .72], [0, .78]], [[0, .78], [.28, .72], [.38, .82], [.2, 1]], [[.2, 1], [.38, .82], [.66, .82], [.82, 1]], [[.82, 1], [.66, .82], [.74, .68], [1, .68], [1, .82]], [[0, .22], [.2, 0], [.38, .18], [.28, .28]], [[.2, 0], [.82, 0], [.66, .18], [.38, .18]], [[.82, 0], [1, .18], [1, .32], [.74, .32], [.66, .18]], [[.28, .42], [.78, .42], [.78, .58], [.28, .58]]],
      T: [[[.36, 0], [.64, 0], [.62, .82], [.38, .82]], [[.14, 1], [.86, 1], [.86, .8], [.14, .8]], [[0, .62], [.2, .62], [.3, .8], [.14, 1], [0, .84]], [[1, .62], [1, .84], [.86, 1], [.7, .8], [.8, .62]]],
      J: [[[.6, .26], [.95, .26], [1, 1], [.55, 1]], [[.6, .26], [.52, .19], [.72, 0], [.95, .26]], [[.52, .19], [.32, .19], [.2, 0], [.72, 0]], [[.32, .19], [.28, .36], [0, .36], [0, .18], [.2, 0]]],
      R: [[[0, 0], [.3, 0], [.3, 1], [0, 1]], [[.3, 1], [.8, 1], [.64, .82], [.3, .82]], [[.8, 1], [.97, .82], [.97, .6], [.7, .64], [.64, .82]], [[.97, .6], [.8, .44], [.62, .54], [.7, .64]], [[.3, .38], [.72, .38], [.8, .44], [.62, .54], [.3, .54]], [[.4, .4], [.72, .4], [1.04, 0], [.72, 0]]],
      Y: [[[.33, 0], [.67, 0], [.64, .48], [.36, .48]], [[0, 1], [.32, 1], [.6, .48], [.36, .44]], [[.68, 1], [1, 1], [.64, .44], [.4, .48]]],
      S: [[[.2, 1], [.8, 1], [.64, .82], [.36, .82]], [[.8, 1], [1, .84], [1, .68], [.72, .68], [.64, .82]], [[.2, 1], [0, .82], [.28, .7], [.36, .82]], [[0, .82], [0, .6], [.28, .64], [.28, .7]], [[0, .6], [.16, .46], [.84, .42], [.9, .56], [.28, .64]], [[.9, .56], [1, .42], [1, .2], [.72, .28], [.7, .43]], [[1, .2], [.8, 0], [.64, .18], [.72, .28]], [[.8, 0], [.2, 0], [.36, .18], [.64, .18]], [[.2, 0], [0, .16], [0, .32], [.28, .32], [.36, .18]]],
      q: [[[.2, .5], [.5, 0], [1, .6], [.8, 1], [.3, 1]]]
    };
    function letter(f, c, s, w, y, h, o) { ABC[c].forEach(function (p) { on(f, p.map(function (q) { return [s + q[0] * w, y + q[1] * h]; }), o, LET); }); }
    [fc([TX - 5.3, TY - 2], [TX + 5.3, TY - 2]), fc([TX + 5.3, TY + 2], [TX - 5.3, TY + 2])].forEach(function (f) {
      var m = f.l / 2, z = 31.05, word = 'NUGGET', n, o = -.62;
      for (n = 0; n < 6; n++) { var y = z - n * 3.57; bar(f, m - 1.25, m + 1.25, o - .3, o, y, y + 2.45, SIGN, true); on(f, [[m - 1.25, y], [m - 1.25, y + 2.45], [m + 1.25, y + 2.45], [m + 1.25, y]], o - .3, SIGNB); FP([[m - 1.25, y], [m + 1.25, y], [m + 1.25, y + 2.45], [m - 1.25, y + 2.45]].map(function (p) { return f.at(p[0], o - .32).concat(p[1]); }), SIGNB, { from: f.at(m, 3).concat(y) }); letter(f, word[n], m - .85, 1.7, y + .2, 2.05, o + .05); }
      /* the wavy name board on top, about 10.4 by 4.4 m */
      var E = [[-5.2, 0], [-5.05, .7], [-4.6, 1.05], [-4.3, 1.55], [-3.6, 1.75], [-3, 2.2], [-1.9, 2], [-.9, 2.2], [.2, 2.02], [1.2, 2.2], [2.2, 2], [3, 2.2], [3.6, 1.75], [4.3, 1.55], [4.6, 1.05], [5.05, .7], [5.2, 0], [5.05, -.7], [4.6, -1.05], [4.3, -1.55], [3.6, -1.75], [3, -2.15], [1.9, -1.98], [.9, -2.15], [-.2, -2], [-1.2, -2.15], [-2.2, -1.98], [-3, -2.15], [-3.6, -1.75], [-4.3, -1.55], [-4.6, -1.05], [-5.05, -.7]].map(function (p) { return [m + p[0], 37.7 + p[1]]; }), e;
      on(f, E, .1, SIGN); FP(E.map(function (p) { return f.at(p[0], -.35).concat(p[1]); }), SIGNB, { from: f.at(m, 3).concat(38) });
      for (e = 0; e < E.length; e++) { var a = E[e], b = E[(e + 1) % E.length]; FP([f.at(a[0], .1).concat(a[1]), f.at(b[0], .1).concat(b[1]), f.at(b[0], -.35).concat(b[1]), f.at(a[0], -.35).concat(a[1])], SIGNB, { from: f.at(m, -.1).concat(38) }); R.member(f.at(m + (a[0] - m) * .97, .16).concat(37.7 + (a[1] - 37.7) * .94), f.at(m + (b[0] - m) * .97, .16).concat(37.7 + (b[1] - 37.7) * .94), .07, .07, NEON); }
      [['J', -4.55, 1.2], ['E', -3.1, 1.2], ['R', -1.65, 1.25], ['R', -.1, 1.25], ['Y', 1.3, 1.3], ['S', 3.0, 1.35]].forEach(function (q) { letter(f, q[0], m + q[1], q[2], 36.45, 2.5, .16); }); letter(f, 'q', m + 2.62, .32, 38.65, .65, .16);
      /* the narrow walk under the board and its hangers */
      [[.1, 35.7], [.85, 35.7]].forEach(function (w) { R.member(f.at(.6, w[0]).concat(w[1]), f.at(f.l - .6, w[0]).concat(w[1]), .1, .1, IRON); }); for (e = 0; e < 12; e++) { var s = .6 + (f.l - 1.2) * e / 11; R.member(f.at(s, -.3).concat(35.7), f.at(s, .85).concat(35.7), .07, .07, IRON); }
      /* the strip with the founding year (its script is left off) and the changing white board (left blank) */
      bar(f, m - 2.25, m + 2.25, 1, 1.15, 9.75, 10.5, SIGN, true); bar(f, m - 2.45, m + 2.45, .9, 1.75, 5.75, 8.3, DARK, true); flat(f, m - 2.32, m + 2.32, 1.78, 5.88, 8.17, MARQ);
    });
    for (i = 0; i < 4; i++) R.member(cr(i, ZT), g(TX + [-1, 1, 1, -1][i] * 1.2, TY + [-1, -1, 1, 1][i] * 1.5).concat(38.6), .2, .2, IRON);

    var r = R.finish();
    r.masks = [K.offset(K.orient(ring.map(function (p) { return g(p[0], p[1]); }), true), -.2)];
    if (/[?&]lmstats=(1|jerrys)/.test(location.search)) console.log('LMSTATS L-jerrys-nugget ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
