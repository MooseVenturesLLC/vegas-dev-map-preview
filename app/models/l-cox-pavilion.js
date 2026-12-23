/* Landmark: the Pavilion at UNLV (long the Cox Pavilion; UNLV's page now calls it The Pavilion), joined to the Thomas and Mack
   Center, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-unlv3-b.md (2026-12-22).
   - Outline: OpenStreetMap way 27146829 (54 x 57 m hall, a link to the arena on its north-west), in a frame along its south-west
     face: u south-east along that face, v north-east into the hall, metres, from its west corner.
   - Height: "Ceiling height: 36' to low steel" (11 m; thomasandmack.com building specs) is the least the roof can be over the floor.
     The outside is MEASURED BY US on UNLV's photograph cox-d66578-09 with the mapped 54 m face as the ruler: wall 14 m, roof
     edges 16.4 m, crown 18.9 m, give or take 1.5 m.
   - Look: that photograph (the south-west face, the west corner, the doors and steps): tan panels with cut lines, five bays of
     pale translucent windows under a curved metal roof with wide leaning eaves, UNLV in red letters edged in white.
   In NO picture, drawn plain: the south-east and north-east faces, the top of the roof. The old sponsor's sign is left off. */
(function () {
'use strict';
VDMModels.define('L-cox-pavilion', {
  name: 'The Pavilion (Cox Pavilion), UNLV',
  category: 'Tourism',
  lng: -115.143618, lat: 36.104363,
  clear: 0, rot: 0, 
  note: 'Outline: OpenStreetMap way 27146829. Ceiling 36 ft to low steel (thomasandmack.com). Outside 18.9 m at the crown: measured by us on ' +
    'UNLV\'s photograph, give or take 1.5 m. South-east and north-east faces plain: no picture shows them.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#b7a288', glass: '#25343c', coat: .55, light: '#ffe2b8', podium: '#a08c76' } });
    var A = [-15, -16], L = 54.2, D = 57.4, a = Math.atan2(-36.1, 40.5), ca = Math.cos(a), sa = Math.sin(a), i, k;
    function P(u, v) { return [A[0] + u * ca - v * sa, A[1] + u * sa + v * ca]; }
    function bx(u0, u1, v0, v1, y0, y1, Lk, T, nt) { var c = P((u0 + u1) / 2, (v0 + v1) / 2); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, y1 - y0, a, Lk, T || Lk, nt); }
    function ring(r) { return r.map(function (q) { return P(q[0], q[1]); }); }
    var TAN = R.L.paint('#b39d84', .02), TAND = R.L.paint('#9b866e', .015), CUT = R.L.paint('#7f6c58', .01), META = R.L.paint('#a5917b', .02), RIB = R.L.paint('#8f7c68', .015), EDGE = R.L.paint('#d2c5b2', .03),
      KAL = R.L.paint('#d9d3bf', .3, '#ffeccb'), KJ = R.L.paint('#8c8779', .02), RED = R.L.paint('#c01f2e', .1, '#ffb0a0'), WHITE = R.L.paint('#efece6', .06), GREY = R.L.concrete(.01, '#a39c92'),
      TREAD = R.L.paving('#a89f94', 1.2), ROOF = R.L.concrete(.005, '#97948d'), STEEL = R.L.paint('#c9ccce', .03), WASH = R.L.light('#fff0cf', 1.6);
    function gl(lit) { return R.facade('glass', { H: 24, lit: lit, albedo: '#25343c', coat: .5, light: '#ffe2b0', fb: 0 }); }
    function tree(x, y, o) {   // a short trunk, leaning limbs and uneven clumps of leaf, wide and open as in the photographs
      var h = o.h, r = o.r, y0 = o.y0 || 0, n = 5, t0 = R.rand() * 6.28, LF = R.L.leaf(o.color, o.k), BK = R.L.paint('#4a3f34', .01);
      for (var j = 0; j < n; j++) { var t = t0 + j * 6.28 / n + R.rand() * .5, d = r * (j ? .5 + .18 * R.rand() : .1), cr = r * (.46 + .16 * R.rand()), x1 = x + d * Math.cos(t), y1 = y + d * Math.sin(t), hc = y0 + h * (j ? .58 + .14 * R.rand() : .76), hh = h * (.17 + .05 * R.rand());
        R.member([x, y, y0 + .05], [x1, y1, hc], .035 * h / 1.6, .035 * h / 1.6, BK); R.lathe(x1, y1, [[cr * .35, hc - hh], [cr, hc - hh * .25], [cr * .86, hc + hh * .45], [.05, hc + hh]], 6, LF, R.rand() * 6.28); } }
    var B0 = -1.6, FL = 4, CB = 11.9, WT = 14.04, OH = 3.1, RT = 16.4, RISE = 2.5;
    function arc(u) { var s = (2 * u - L) / (L + 2 * OH); return RT + RISE * (1 - s * s); }

    /* ================= the hall ================= */
    bx(0, L, 0, D, B0, WT, TAN, ROOF);
    // the roof: a shallow vault from eave to eave, its ends flush with metal gables
    R.surface(function (s, t) { var u = -OH + (L + 2 * OH) * s, p = P(u, -.5 + (D + 1) * t); return [p[0], p[1], arc(u)]; }, 24, 6, R.L.shell('#b3a592', .02, 3), { roof: true, from: [P(L / 2, D / 2)[0], P(L / 2, D / 2)[1], -40] });
    for (i = 1; i < 16; i++) { var rv = -.5 + (D + 1) * i / 16, pr = null; for (k = 0; k <= 12; k++) { var ru = -OH + (L + 2 * OH) * k / 12, q = P(ru, rv), c = [q[0], q[1], arc(ru) + .05]; if (pr) R.member(pr, c, .16, .12, META); pr = c; } }
    [-1, 1].forEach(function (sd) {   // the two gables: a metal face from the window heads up to the curve, its ends leaning out over the eaves
      var v = sd < 0 ? -.5 : D + .5, pts = [[P(0, v), WT], [P(L, v), WT], [P(L + OH, v), RT]]; for (i = 1; i < 24; i++) { var u = L + OH - (L + 2 * OH) * i / 24; pts.push([P(u, v), arc(u)]); } pts.push([P(-OH, v), RT]);
      for (i = 1; i < pts.length - 1; i++) R.facePoly([pts[0], pts[i], pts[i + 1]], META, { toward: [-sa * sd, ca * sd, 0] });
      R.facePoly([[P(0, v), WT], [P(L, v), WT], [P(L, v - sd * .5), WT], [P(0, v - sd * .5), WT]], TAND, { down: true });
      var last = null; for (i = 0; i <= 24; i++) { var uu = -OH + (L + 2 * OH) * i / 24, e = P(uu, v + sd * .08), g = [e[0], e[1], arc(uu)]; if (last) R.member(last, g, .3, .34, EDGE); last = g; }
      for (u = -OH + .5; u < L + OH; u += .62) { var lo = u < 0 ? WT + (RT - WT) * (-u / OH) : u > L ? WT + (RT - WT) * ((u - L) / OH) : WT; if (arc(u) - lo > .3) bx(u - .09, u + .09, v + (sd < 0 ? -.07 : 0), v + (sd < 0 ? 0 : .07), lo, arc(u) - .1, RIB, RIB, true); } });
    [[0, -OH], [L, L + OH]].forEach(function (e) {   // the leaning undersides of the eaves
      R.facePoly([[P(e[0], -.5), WT], [P(e[0], D + .5), WT], [P(e[1], D + .5), RT], [P(e[1], -.5), RT]], TAND, { down: true });
      for (var v = .4; v < D; v += 1.5) { var p0 = P(e[0], v), p1 = P(e[1], v); R.member([p0[0], p0[1], WT - .02], [p1[0], p1[1], RT - .04], .16, .1, RIB); }
      var f0 = P(e[1], -.5), f1 = P(e[1], D + .5); R.member([f0[0], f0[1], RT], [f1[0], f1[1], RT], .3, .34, EDGE); });

    // the south-west face: five bays, translucent windows between piers, cut panels, a ribbed base, the red letters on the piers
    var BAY = L / 5;
    for (k = 0; k < 5; k++) { var w0 = k * BAY + .95, w1 = (k + 1) * BAY - .95;
      bx(w0, w1, -.06, 0, CB, WT - .12, KAL); for (i = 0; i <= 4; i++) bx(w0 + (w1 - w0) * i / 4 - .05, w0 + (w1 - w0) * i / 4 + .05, -.12, 0, CB, WT - .12, KJ); [CB, CB + .7, CB + 1.4, WT - .14].forEach(function (y) { bx(w0, w1, -.1, 0, y - .04, y + .04, KJ); });
      bx(w0 + .4, w0 + 6.6, -.05, 0, FL + .9, CB - .7, TAND); for (i = 0; i < 6; i++) bx(w0 + .5, w0 + 6.5, -.12, -.05, FL + 1.02 + i * 1.04, FL + 1.9 + i * 1.04, TAN);
      bx(w0, w1, -.16, 0, B0, FL - .2, TAND); for (u = w0 + .15; u < w1; u += .5) bx(u - .1, u + .1, -.26, -.16, B0, FL - .25, META, META, true); }
    bx(-.05, L + .05, -.2, 0, FL - .2, FL + .02, EDGE); for (k = 1; k < 5; k++) bx(k * BAY - .03, k * BAY + .03, -.05, 0, B0, FL, CUT); [CB - .35].forEach(function (y) { bx(0, L, -.05, 0, y, y + .07, CUT); });
    // the letters: serif strokes in red with a white edge
    var ST = { U: [[.35, 1.15, 1.1, 3.8], [2.65, 3.02, 1.1, 3.8], [0, 1.5, 3.52, 3.8], [2.2, 3.5, 3.52, 3.8]], N: [[.5, .85, 0, 3.8], [2.75, 3.1, 0, 3.8], [0, 1.25, 3.52, 3.8], [2.25, 3.55, 3.52, 3.8], [0, 1.35, 0, .28]],
      L: [[.5, 1.3, 0, 3.8], [0, 1.8, 3.52, 3.8], [0, 3.1, 0, .3], [2.75, 3.1, 0, 1.15]], V: [[0, 1.6, 3.52, 3.8], [2.2, 3.5, 3.52, 3.8]] };
    var DG = { U: [], N: [[[.42, 3.8], [1.4, 3.8], [3.1, 0], [2.6, 0]]], L: [], V: [[[.35, 3.6], [1.2, 3.6], [2.05, 0], [1.55, 0]], [[2.62, 3.6], [3, 3.6], [1.98, 0], [1.62, 0]]] };
    for (i = 0; i < 8; i++) { var t0 = Math.PI * (1 + i / 8), t1 = Math.PI * (1 + (i + 1) / 8), th = function (t) { return .4 + .3 * Math.max(0, -Math.cos(t)); }, pt = function (t, d) { return [1.68 + (1.34 - d) * Math.cos(t), 1.12 + (1.12 - d * .8) * Math.sin(t)]; }; DG.U.push([pt(t0, 0), pt(t1, 0), pt(t1, th(t1)), pt(t0, th(t0))]); }
    ['U', 'N', 'L', 'V'].forEach(function (ch, n) { var u0 = (n + 1) * BAY - 1.95, z0 = 5.7, dv = [-.3, -.2];
      function poly(pts, e, v, Lk) { var cx = 0, cz = 0; pts.forEach(function (q) { cx += q[0] / pts.length; cz += q[1] / pts.length; }); R.facePoly(pts.map(function (q) { return [P(u0 + q[0] + Math.sign(q[0] - cx) * e, v), z0 + q[1] + Math.sign(q[1] - cz) * e]; }), Lk, { toward: [sa, -ca, 0] }); }
      ST[ch].map(function (s) { return [[s[0], s[2]], [s[1], s[2]], [s[1], s[3]], [s[0], s[3]]]; }).concat(DG[ch]).forEach(function (p) { poly(p, .17, dv[1], WHITE); poly(p, 0, dv[0], RED); });
      var l = P(u0 + 1.7, -.9); R.box(l[0], l[1], FL + .1, .7, .4, .3, a, WASH, WASH); });
    // the north-west side as far as the picture shows it: two bays of the same windows and the cut panels
    [[.8, 5.8], [6.9, 11.9]].forEach(function (w) { bx(-.06, 0, w[0], w[1], CB, WT - .12, KAL); for (i = 0; i <= 4; i++) { var y = w[0] + (w[1] - w[0]) * i / 4; bx(-.12, 0, y - .05, y + .05, CB, WT - .12, KJ); } });
    for (i = 0; i < 6; i++) bx(-.08, 0, 1.6, 6.4, FL + 1.0 + i * 1.04, FL + 1.06 + i * 1.04, CUT); bx(-.05, 0, 0, 14, CB - .35, CB - .28, CUT);

    /* ================= the link to the arena: two door blocks at the head of the steps, a metal roof behind ================= */
    var SI = 5.2, V = 8.2;
    bx(-18.6, -8.4, V + 1.4, 20, B0, 10.9, TAN, ROOF); bx(-8.4, -.1, V + 1.9, 20, B0, 10.3, TAN, ROOF); bx(-21, 0, 20, 43, B0, 10.3, TAN, ROOF);
    bx(-18.6, -17.9, V, V + 1.4, B0, 10.9, TAN); bx(-10.5, -8.4, V, V + 1.4, B0, 10.9, TAN); bx(-17.9, -10.5, V, V + 1.4, 9.1, 10.9, TAN); bx(-8.4, -7.6, V + .5, V + 1.9, B0, 10.3, TAN); bx(-1.6, -.1, V + .5, V + 1.9, B0, 10.3, TAN); bx(-7.6, -1.6, V + .5, V + 1.9, 8.6, 10.3, TAN);
    var DO = gl(.55); bx(-17.9, -10.5, V + 1.3, V + 1.4, SI, 9.1, DO); bx(-7.6, -1.6, V + 1.8, V + 1.9, SI, 8.6, DO);
    [[-17.9, -10.5, V + 1.18, 9.1, 8], [-7.6, -1.6, V + 1.68, 8.6, 6]].forEach(function (q) { for (i = 0; i <= q[4]; i++) { var m = q[0] + (q[1] - q[0]) * i / q[4]; bx(m - .05, m + .05, q[2], q[2] + .14, SI, q[3], STEEL, STEEL, true); } [SI + 2.3, SI + 3.1].forEach(function (y) { bx(q[0], q[1], q[2], q[2] + .14, y - .05, y + .05, STEEL); }); var g = P((q[0] + q[1]) / 2, V - 1.2); R.glow(g[0], g[1], SI + .12, 4.6, 2.6, a, '#ffdca8', .34); });
    var LR = function (u) { return 13.9 + 2.2 * Math.min(1, (u + 15) / 13.5); };                 // the link's upper metal volume, its front ribbed, its west end leaning out
    R.facePoly([[P(-12, 14), 10.4], [P(0, 14), 10.4], [P(0, 14), LR(0)], [P(-15, 14), LR(-15)]], META, { toward: [sa, -ca, 0] }); for (var u = -14.4; u < -.2; u += .62) bx(u - .09, u + .09, 13.93, 14, Math.max(10.4, 10.4 + 3.5 * (-12 - u) / 3), LR(u) - .1, RIB, RIB, true);
    R.facePoly([[P(-12, 14), 10.4], [P(-12, 40), 10.4], [P(-15, 40), LR(-15)], [P(-15, 14), LR(-15)]], TAND, { down: true }); R.asRoof(function () { R.facePoly([[P(-15, 14), LR(-15)], [P(0, 14), LR(0)], [P(0, 40), LR(0)], [P(-15, 40), LR(-15)]], R.L.shell('#b3a592', .02, 3)); });
    R.facePoly([[P(-12, 40), 10.4], [P(0, 40), 10.4], [P(0, 40), LR(0)], [P(-15, 40), LR(-15)]], META, { toward: [-sa, ca, 0] });
    (function () { var p = P(-15, 13.95), q = P(0, 13.95); R.member([p[0], p[1], LR(-15)], [q[0], q[1], LR(0)], .28, .3, EDGE); })();

    /* ================= the broad steps up to the doors, with their rails ================= */
    var N = 32, VA = -4.6, VB = 5.4; for (i = 0; i < N; i++) bx(-17.6, -1, VA + (VB - VA) * i / N, VB + .01, i ? SI * i / N : B0, SI * (i + 1) / N, GREY, TREAD);
    bx(-17.6, -.1, VB, V + 1.9, B0, SI, GREY, TREAD);
    [[-18.1, -17.6], [-1, -.5]].forEach(function (w) { for (i = 0; i < 8; i++) { var v0 = VA - .4 + (VB + .4 - VA) * i / 8, v1 = VA - .4 + (VB + .4 - VA) * (i + 1) / 8, h0 = .4 + SI * i / 8, h1 = .4 + SI * (i + 1) / 8, c0 = [P(w[0], v0), P(w[1], v0)], c1 = [P(w[0], v1), P(w[1], v1)];
      R.facePoly([[c0[0], h0 + .6], [c0[1], h0 + .6], [c1[1], h1 + .6], [c1[0], h1 + .6]], GREY); R.facePoly([[c0[0], B0], [c0[0], h0 + .6], [c1[0], h1 + .6], [c1[0], B0]], TAN, { toward: [-ca, -sa, 0] }); R.facePoly([[c0[1], B0], [c0[1], h0 + .6], [c1[1], h1 + .6], [c1[1], B0]], TAN, { toward: [ca, sa, 0] }); }
      bx(w[0], w[1], VA - .5, VA - .4, B0, 1, GREY); });
    [-14.8, -12, -9.3, -6.6, -3.8].forEach(function (u) { var p = P(u, VA), q = P(u, VB); R.member([p[0], p[1], 1], [q[0], q[1], SI + .95], .07, .07, STEEL); for (i = 0; i <= 5; i++) { var c = P(u, VA + (VB - VA) * i / 5); R.box(c[0], c[1], SI * i / 5, .06, .06, .97, a, STEEL, STEEL); } });

    /* ================= the paved apron before the steps, its low wall with the red stripe, the desert trees ================= */
    var ap = [[-17.4, -4.7], [-17.8, -9], [-15.5, -12.6], [-11, -15], [-5, -16.4], [2, -16.4], [10, -14.6], [16, -11.4], [19, -7.6], [20, -3.4], [20, -.3], [-.5, -.3], [-.5, -4.7]], apR = K.orient(ring(ap), true);
    R.walls(apR, B0, .42, R.L.paint('#c79c69', .02), 0); R.walls(K.offset(apR, -.05), .3, .44, RED, 0); R.cap(apR, [], .44, R.L.paving('#8f8880', 2.4));
    [[-13.5, -7.4], [-8.6, -8.2], [-3.4, -7.4], [5.6, -4.4], [11.4, -5.2], [16.6, -4.2]].forEach(function (q) { var p = P(q[0], q[1]); tree(p[0], p[1], { h: 4.2 + 1.3 * R.rand(), r: 1.7 + .7 * R.rand(), y0: .4, color: '#4c5636', k: .12 }); });
    [[24, -4], [30.4, -4.8], [37, -4], [44, -4.6]].forEach(function (q) { var p = P(q[0], q[1]); tree(p[0], p[1], { h: 4.2 + 1.3 * R.rand(), r: 1.7 + .7 * R.rand(), color: '#4c5636', k: .12 }); });
    var g = P(L / 2, -3.5); R.glow(g[0], g[1], .3, 26, 4, a, '#ffe0b0', .14);

    var res = R.finish();
    res.masks = [ring([[-18, -4.6], [-15.6, -13], [-5, -16.8], [2, -16.8], [16, -12], [22, -15], [L + .8, -15], [L + .8, D + .8], [2, D + .8], [2, 44], [-3, 44.4], [-20.8, 43.4], [-20.8, 14], [-18.4, 8.4]]), ring([[22, -17], [54, -21], [62, -20], [62, 4], [55.2, 4], [55.2, -14.8], [22, -14.8]])];   // the second ring keeps random palms from before the letters
    if (/[?&]lmstatsB=1/.test(location.search)) console.log('LMSTATS L-cox-pavilion tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
