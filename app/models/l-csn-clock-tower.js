/* Landmark: the blue clock tower and its orange and tan arcades at the College of Southern Nevada's West Charleston campus, 6375 West Charleston Boulevard.
   Not a project: no dot, no card. Sources and every figure: models/notes-college.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23: one outline holds the tower and the covered walks on both sides.
   - Look and heights: four Wikimedia Commons photographs of 11 July 2011 (two from the north-east, one from the south, one from the south-east), fitted together to that outline.
   Drawn in the same frame as Building E, turned 21.2 degrees: u toward the east, v toward the north. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-csn-clock-tower', {
  name: 'College of Southern Nevada, clock tower',
  category: 'Non-Tourism',
  lng: -115.2318, lat: 36.1556,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Tower, clock, steel crown and the walks beside the tower measured on four photographs, good to about 0.5 m. ' +
    'ASSUMED: the curved walk toward Building C is drawn with even openings and one height, the openings of the west walk south of the tower repeat those north of it, the south doorway of the tower, and the far ends of the walks. The clock stands at the time in the photograph from the south.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0d6', material: { stone: '#aca79c', glass: '#22333c', coat: .35, light: '#ffe6b8' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var BLU = P('#304d6b'), BLU2 = P('#253b54', .01), BDK = P('#18222f', .01), NET = P('#22313f', .01), MARK = P('#c98a35', .03), STL = P('#a9a69c', .04), BLK = P('#24262b', .01), ORA = P('#a76a2c'), ORA2 = P('#80501f', .01), TAN = P('#b3976a'), TAN2 = P('#8c7450', .01), PNK = P('#ad8460'), PNK2 = P('#876447', .01), DARK = P('#2a2420', .01), ROOF = R.L.concrete(.01, '#8b8780');
    var i, k, c = .4064, C = Math.cos(21.2 * Math.PI / 180), S = Math.sin(21.2 * Math.PI / 180);
    function g(p) { return [-139.2 + p[0] * C - p[1] * S, 90 + p[0] * S + p[1] * C]; }
    function T(d) { return [d[0] * C - d[1] * S, d[0] * S + d[1] * C, d[2]]; }
    function Q(p, L, d) { R.facePoly(p.map(function (q) { return [g(q), q[2]]; }), L, { toward: T(d) }); }
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([g(f.at(s0, o)), g(f.at(s1, o))], y0, y1, L, y0, s0, true); }
    function back(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([g(f.at(s1, o)), g(f.at(s0, o))], y0, y1, L, y0, s0, true); }
    function lid(r, y, L, down) { R.cap(r.map(g), [], y, L, down); }
    /* a wall with square openings: o = [from, to, sill, head] along the wall; every opening has its own reveals, .55 m deep, and the wall has a back */
    function wall(f, top, ops, L, L2, lines) {
      var s = 0, D = -.55;
      ops.concat([[f.l, f.l, 0, 0]]).forEach(function (o) {
        flat(f, s, o[0], 0, 0, top, L); back(f, s, o[0], D, 0, top, L2);
        if (o[1] > o[0]) { flat(f, o[0], o[1], 0, o[3], top, L); back(f, o[0], o[1], D, o[3], top, L2);
          var a = f.at(o[0], 0), b = f.at(o[0], D), e = f.at(o[1], 0), h = f.at(o[1], D), n = [e[0] - a[0], e[1] - a[1], 0];
          Q([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], o[3]], [a[0], a[1], o[3]]], L, n); Q([[e[0], e[1], 0], [h[0], h[1], 0], [h[0], h[1], o[3]], [e[0], e[1], o[3]]], L, [-n[0], -n[1], 0]);
          Q([[a[0], a[1], o[3]], [b[0], b[1], o[3]], [h[0], h[1], o[3]], [e[0], e[1], o[3]]], L2, [0, 0, -1]); }
        s = o[1]; });
      for (var m = 1; m <= lines; m++) flat(f, 0, f.l, .012, top - m * 2 * c * .75 - .02, top - m * 2 * c * .75 + .02, L2);
    }
    function deck(r, top, L, dark) { R.asRoof(function () { lid(r, top, L); }); lid(r, top - .5, dark, true); }

    /* ================= the tower: a lower stage, a shorter upper stage flush with its north side ================= */
    var A = 74.6, B = 81.14, VN = -8.15, VU = -13.04, VS = -16.8, ZL = 17 * c, Z1 = 9.08, ZT = 11.42, HD = 6 * c;
    var N = fc([B, VN], [A, VN]), SU = fc([A, VU], [B, VU]), SL = fc([A, VS], [B, VS]), EL = fc([B, VS], [B, VN]), WL = fc([A, VN], [A, VS]), EU = fc([B, VU], [B, VN]), WU = fc([A, VN], [A, VU]);
    wall(N, ZL, [[.95, 5.3, 0, HD]], BLU, BDK, 0); wall(SL, ZL, [[.95, 5.6, 0, HD]], BLU, BDK, 0); wall(EL, ZL, [], BLU, BDK, 0); wall(WL, ZL, [], BLU, BDK, 0);
    [N, SU, EU, WU].forEach(function (f) { flat(f, 0, f.l, 0, ZL, ZT, BLU); });
    R.asRoof(function () { lid([[A, VS], [B, VS], [B, VU], [A, VU]], ZL, BLU2); lid([[A, VU], [B, VU], [B, VN], [A, VN]], ZT, ROOF); }); lid([[A, VS], [B, VS], [B, VN], [A, VN]], HD + .3, BDK, true);
    /* joints */
    [N, SU, EU, WU, SL, EL, WL].forEach(function (f, q) { var up = q > 0 && q < 4, y0 = up ? ZL : 0, y1 = q < 4 ? ZT : ZL;
      [.47, .86, f.l - .86, f.l - .47].forEach(function (s) { flat(f, s - .016, s + .016, .012, y0, y1, BLU2); });
      (up ? [Z1] : q ? [5.32, 10 * c, 9 * c, 8 * c, 7 * c] : [Z1, ZL, 5.32, 10 * c, 9 * c, 8 * c, 7 * c]).forEach(function (y) { flat(f, 0, f.l, .014, y - .018, y + .018, BLU2); }); });
    /* the square netted openings, one on each side of the upper stage */
    [[N, 2.2, 4.34], [SU, 2.2, 4.34], [EU, 1.4, 3.49], [WU, 1.4, 3.49]].forEach(function (e) { var f = e[0], a = e[1], b = e[2]; flat(f, a - .07, b + .07, .02, ZL + .02, Z1 + .02, P('#3b617f')); flat(f, a, b, .035, ZL + .06, Z1 - .05, NET); for (i = 1; i < 8; i++) { flat(f, a, b, .045, ZL + .06 + i * .26 - .012, ZL + .06 + i * .26 + .012, BLU2); flat(f, a + i * (b - a) / 8 - .012, a + i * (b - a) / 8 + .012, .045, ZL + .06, Z1 - .05, BLU2); } });
    /* the louvered bands */
    [[N, 1.2, 5.36], [SL, 1.23, 5.34]].forEach(function (e) { var f = e[0]; flat(f, e[1], e[2], .02, 10 * c, 5.32, BDK); for (i = 0; i < 8; i++) flat(f, e[1], e[2], .05, 4.14 + i * .15, 4.2 + i * .15, BLU2); if (f === N) [1.5, 2.69].forEach(function (s) { flat(f, e[1] + s - .03, e[1] + s + .03, .06, 10 * c, 5.32, BLU2); }); });
    /* the two clocks: twelve marks, double at the quarters, and two hands */
    [N, SU].forEach(function (f) { var s0 = f.l / 2, z0 = 10.22, D = f.n;
      function bar(a, r0, r1, w, off, o) { var x = Math.sin(a), y = Math.cos(a), p = function (r, q) { var t = f.at(s0 + x * r + y * q, o); return [t[0], t[1], z0 + y * r - x * q]; }; Q([p(r0, off - w), p(r1, off - w), p(r1, off + w), p(r0, off + w)], MARK, D); }
      for (k = 0; k < 12; k++) { var a = k * Math.PI / 6; if (k % 3) bar(a, .58, .74, .035, 0, .05); else { bar(a, .58, .74, .028, -.045, .05); bar(a, .58, .74, .028, .045, .05); } }
      bar(1.09, -.17, .5, .032, 0, .07); bar(0, -.17, .72, .028, 0, .08); });
    /* the steel crown: two bow-shaped trusses, joined across, with lamps in the middle */
    var U0 = 74.33, U1 = 81.5, UC = 77.915, ZC = 13.3, HW = 3.585;
    function arc(u) { var t = (u - UC) / HW; return 11.52 + 1.78 * t * t; }
    function rod(p, q, w) { var a = g(p), b = g(q); R.member([a[0], a[1], p[2]], [b[0], b[1], q[2]], w, w, STL); }
    var us = [U0, U0 + .64, U0 + 2.1, UC, U1 - 2.1, U1 - .64, U1];
    [-13.02, -8.17].forEach(function (v) { rod([U0, v, ZC], [U1, v, ZC], .13); for (i = 0; i < 12; i++) { var a = U0 + i * 2 * HW / 12, b = U0 + (i + 1) * 2 * HW / 12; rod([a, v, arc(a)], [b, v, arc(b)], .12); }
      for (i = 1; i < 6; i++) rod([us[i], v, ZC], [us[i], v, arc(us[i])], .11); [[3, 2], [2, 1], [3, 4], [4, 5]].forEach(function (e) { rod([us[e[0]], v, ZC], [us[e[1]], v, arc(us[e[1]])], .1); }); });
    [0, 1, 5, 6].forEach(function (n) { rod([us[n], -13.02, arc(us[n])], [us[n], -8.17, arc(us[n])], .1); }); [2, 4].forEach(function (n) { rod([us[n], -13.02, ZC], [us[n], -8.17, ZC], .1); rod([us[n], -13.02, ZC], [us[n], -10.6, ZT], .09); rod([us[n], -8.17, ZC], [us[n], -10.6, ZT], .09); });
    [[77.35, -11.3], [78.5, -11.3], [77.9, -9.9]].forEach(function (p) { var r = [[p[0] - .24, p[1] - .28], [p[0] + .24, p[1] - .28], [p[0] + .24, p[1] + .28], [p[0] - .24, p[1] + .28]]; R.walls(r.map(g), 11.85, 12.85, BLK, 11.85); lid(r, 12.85, BLK); rod([p[0], p[1], ZT], [p[0], p[1], 11.9], .1); });

    /* ================= the covered walks ================= */
    /* two higher heads at the south end */
    [[70.1, 75.23, TAN, TAN2], [80.6, 85.74, PNK, PNK2]].forEach(function (e) { var a = e[0], b = e[1], L = e[2], D = e[3], v0 = -28.1, v1 = -23.45, top = 12 * c, x = [[1.05, 3.6, 0, HD]], y = [[1.07, 4.07, 0, HD]];
      wall(fc([a, v0], [b, v0]), top, y, L, D, 3); wall(fc([b, v0], [b, v1]), top, x, L, D, 3); wall(fc([a, v1], [a, v0]), top, x, L, D, 3); wall(fc([b, v1], [a, v1]), top, y, L, D, 0); deck([[a, v0], [b, v0], [b, v1], [a, v1]], top, ROOF, D); });
    /* the straight walks beside the tower */
    var top = 10 * c, WE = fc([74.76, -23.45], [74.76, -1.2]), WW = fc([70.55, -1.2], [70.55, -23.45]);
    wall(WE, top, [[1, 3.3, 0, HD], [4.5, 6.6, 0, HD], [15.68, 18.02, 0, HD], [19.28, 21.54, 0, HD]], TAN, TAN2, 2);
    wall(WW, top, [[.71, 2.97, 0, HD], [4.2, 6.5, 0, HD], [7.8, 10.1, 0, HD], [11.4, 13.7, 0, HD], [15, 17.3, 0, HD], [18.6, 20.9, 0, HD]], TAN, TAN2, 2);
    wall(fc([74.76, -1.2], [70.55, -1.2]), top, [[1, 3.2, 0, HD]], TAN, TAN2, 2); deck([[70.55, -23.45], [74.76, -23.45], [74.76, -1.2], [70.55, -1.2]], top, ROOF, TAN2);
    wall(fc([85.3, -23.45], [85.35, -5.3]), top, [[1, 3.3, 0, HD], [4.6, 6.9, 0, HD], [8.2, 10.5, 0, HD], [11.8, 14.1, 0, HD], [15.2, 17.2, 0, HD]], PNK, PNK2, 2); wall(fc([80.98, -5.3], [80.98, -23.45]), top, [[12.6, 14.9, 0, HD], [15.6, 17.4, 0, HD]], PNK, PNK2, 2); deck([[80.98, -23.45], [85.3, -23.45], [85.35, -5.3], [80.98, -5.3]], top, ROOF, PNK2);
    /* the orange walk that curves away toward Building C */
    var IN = [[81.2, -1.25], [85.6, -1.25], [90.2, .5], [95.1, 2.3], [100.6, 5.8], [103.5, 9.3], [106.2, 15], [107.4, 19], [108.2, 22.9], [108.3, 27.1]], OUT = [[80.98, -5.3], [85.35, -5.3], [91.2, -5.3], [97.8, -4.4], [103.9, -2.6], [106.8, 3.6], [109.4, 10.8], [111.3, 17.3], [111.9, 22], [112, 26.6]];
    for (i = 0; i < 9; i++) { var fi = fc(IN[i + 1], IN[i]), fo = fc(OUT[i], OUT[i + 1]), wi = Math.min(2.3, fi.l - 1.4) / 2, wo = Math.min(2.6, fo.l - 1.4) / 2;
      wall(fi, top, i ? [[fi.l / 2 - wi, fi.l / 2 + wi, 0, HD]] : [[1.28, 3.52, 0, HD]], ORA, ORA2, 2); if (i) wall(fo, top, [[fo.l / 2 - wo, fo.l / 2 + wo, 0, HD]], ORA, ORA2, 2); deck([OUT[i], OUT[i + 1], IN[i + 1], IN[i]], top, ROOF, ORA2); }
    wall(fc([80.98, -1.25], [80.98, -5.3]), top, [[.9, 3, 0, HD]], ORA, ORA2, 2);
    /* the end wall with its eight square windows */
    var EF = fc([112.75, 26.2], [110.6, 32.9]), ez = 12 * c;
    flat(EF, 0, EF.l, 0, 0, ez, ORA); for (i = 0; i < 4; i++) [[.75, 1.75], [2.25, 3.25]].forEach(function (y) { var s = .75 + i * 1.08; flat(EF, s, s + .62, .02, y[0], y[1], ORA2); flat(EF, s, s + .36, .03, y[0], y[1], DARK); });
    wall(fc([110.6, 32.9], [106.8, 31.2]), ez, [[.9, 3.2, 0, HD]], ORA, ORA2, 0); wall(fc([106.8, 31.2], [108.3, 27.1]), ez, [[1, 3.3, 0, HD]], ORA, ORA2, 0); wall(fc([108.3, 27.1], [112.75, 26.2]), ez, [[1, 3.4, 0, HD]], ORA, ORA2, 0); deck([[112.75, 26.2], [110.6, 32.9], [106.8, 31.2], [108.3, 27.1]], ez, ROOF, ORA2);

    var r = R.finish();
    r.masks = [[[69.7, -28.6], [75.7, -28.6], [75.4, -17.4], [80.2, -17.4], [80.1, -28.6], [86.3, -28.6], [86.3, -23.2], [85.9, -5.9], [97.9, -5.3], [104.4, -4], [112.3, 17.4], [112.6, 26], [113.2, 26.2], [110.8, 33.4], [106.2, 31.4], [107.8, 27], [107.6, 22.9], [106.8, 19.2], [105.7, 15.3], [103, 9.6], [100.2, 6.2], [94.8, 2.8], [89.8, 1], [85.4, -.7], [80.5, -.7], [80.5, -7.6], [75.3, -7.6], [75.3, -.7], [70, -.7], [70, -23.2]].map(g)];
    if (/[?&]lmstats=(1|csn-clock-tower)/.test(location.search)) console.log('LMSTATS L-csn-clock-tower ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
