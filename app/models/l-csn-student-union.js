/* Landmark: the student union (2019) of the College of Southern Nevada's West Charleston campus, 6375 West Charleston Boulevard.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w11.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Look and heights: the interior designer's two photographs of this building, from the campus side and the street side, fitted to that outline.
   - The south side is drawn after the college's two sister buildings of the same design (Henderson and North Las Vegas), in this building's colours.
   Drawn in a frame turned 15.5 degrees with the building: e toward the street, n toward the patio. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-csn-student-union', {
  name: 'College of Southern Nevada, student union',
  category: 'Non-Tourism',
  lng: -115.2318, lat: 36.1556,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The campus side and the street side are measured on photographs, good to about 1 m. ' +
    'ASSUMED: the south side, drawn after the two sister buildings of the same design, the sag in the middle of the yellow roof, the flat roofs, and the back of the block-walled kitchen. The name on the red walls is left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4e0', material: { stone: '#a7a9aa', glass: '#2a3f46', coat: .35, light: '#fff0d0' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var YEL = P('#c08a1c', .04), YEL2 = P('#a87614', .04), YSO = P('#b98519', .1), JY = P('#8d6412', .01), RED = P('#80402f'), REDS = [P('#743627'), P('#8b4836'), P('#7a3b2b')], PAT = P('#a8aaab'), PATS = [P('#868a8c'), P('#94979a'), P('#73777a')],
      CMU = P('#5f6265'), JC = P('#4b4e51', .01), WHITE = P('#bdbcb8'), WSO = P('#b2b1ab', .12), FR = P('#a9adaf'), CON = P('#8f8c86'), CAP = P('#8d9092'), ROOF = R.L.concrete(.01, '#8b8780'), DOOR = P('#3a3f45'), SCR = R.L.mesh('#a4a6a8', .3, .35), LAMP = R.L.light('#fff3d8', .9), SLOT = R.L.light('#cfe6ea', .7);
    function gl(alb, lit) { return R.facade('glass', { H: 60, lit: lit || 0, albedo: alb, coat: .3, light: '#fff0d0' }); }
    var LOB = gl('#33494f', .45), CLE = R.L.light('#d9d8c6', .38), run = 0, k;
    var C = Math.cos(15.5 * Math.PI / 180), S = Math.sin(15.5 * Math.PI / 180);
    function g(p) { return [p[0] * C - p[1] * S, p[0] * S + p[1] * C]; }
    function Q(p, L, d, both) { var t = [d[0] * C - d[1] * S, d[0] * S + d[1] * C, d[2]], q = p.map(function (v) { return [g(v), v[2]]; }); R.facePoly(q, L, { toward: t }); if (both) R.facePoly(q, L, { toward: [-t[0], -t[1], -t[2]] }); }
    function wall(a, b, y0, y1, L, v, u) { if (y1 - y0 > .005) R.walls([g(a), g(b)], y0, y1, L, v == null ? y0 : v, u || 0, true); }
    function lid(r, y, L, down) { R.cap(r.map(g), [], y, L, down); }
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005) wall(f.at(s0, o), f.at(s1, o), y0, y1, L, y0, s0); }
    function pane(f, s0, s1, o, y0, y1, L) { run += 1; wall(f.at(s0, o), f.at(s1, o), y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97)); }
    function mass(r, y0, y1, L, top) { for (var i = 0; i < r.length; i++) wall(r[i], r[(i + 1) % r.length], y0, y1, L); if (top) R.asRoof(function () { lid(r, y1, ROOF); }); }
    function grid(f, s0, s1, y0, y1, w, zs, o, L) { var n = Math.max(1, Math.round((s1 - s0) / w)), i; for (i = 0; i <= n; i++) { var s = s0 + (s1 - s0) * i / n; flat(f, s - .04, s + .04, o, y0, y1, L); } zs.forEach(function (z) { flat(f, s0, s1, o, z - .04, z + .04, L); }); }
    /* pale fibre-cement boards in long rows, some darker than the rest */
    function boards(f, y0, y1, n) { for (var i = 0; i < n; i++) { var r = Math.floor(R.rand() * (y1 - y0) / .61), w = 1.2 + R.rand() * 1.8, s = R.rand() * Math.max(0, f.l - w); flat(f, s, Math.min(f.l, s + w), .012 + i * .0003, y0 + r * .61, Math.min(y1, y0 + r * .61 + .6), PATS[i % 3]); } flat(f, 0, f.l, .06, y1 - .14, y1, CAP); }
    /* rust-red upright panels */
    function panels(f, y0, y1, n) { for (var i = 0; i < n; i++) { var c = Math.floor(R.rand() * f.l / .62), h = 1 + R.rand() * 1.4, y = y0 + R.rand() * (y1 - y0 - h - .15); flat(f, c * .62, Math.min(f.l, c * .62 + .6), .012 + i * .0004, y, y + h, REDS[i % 3]); } flat(f, 0, f.l, .05, y1 - .14, y1, CAP); }

    /* ================= the tall hall with its band of milky glass under the yellow roof ================= */
    var H = [[1.6, 27.6], [54, 32.6], [54, 54.6], [1.6, 46.6]], ZL = 4.75, ZR = 5;
    var HS = fc(H[0], H[1]), HE = fc(H[1], H[2]), HN = fc(H[2], H[3]), HW = fc(H[3], H[0]);
    [HS, HE, HN, HW].forEach(function (f) { flat(f, 0, f.l, 0, 0, 7.8, CLE); });
    grid(HS, 0, HS.l, ZL, 7.7, 1.9, [6], .05, FR); grid(HE, 0, HE.l, ZR, 7.7, 1.9, [6.15], .05, FR); grid(HN, 0, HN.l, ZL, 7.7, 1.9, [6], .05, FR); grid(HW, 0, HW.l, ZR, 7.7, 1.9, [6.15], .05, FR);
    /* the street entrance: clear glass from the ground up, four doors */
    pane(HE, .5, 7.1, .03, 0, 4.75, LOB); grid(HE, .5, 7.1, 0, 4.75, 1.32, [2.4], .08, FR); flat(HE, 1.85, 5.85, .1, 0, 2.4, FR); for (k = 0; k < 4; k++) flat(HE, 2 + k * .97, 2.82 + k * .97, .12, .15, 2.25, LOB); flat(HE, 1, 6.6, .1, 3.2, 3.32, LAMP);

    /* the roof: a broad yellow frame that sags in the middle and comes down to the ground in a leaning leg at each end */
    (function () {
      var SW = [-4.4, 26.8], SE = [61.9, 31.3], NE = [61.9, 57], NW = [-4.4, 48.4], N = 6, i;
      function on(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
      function zt(t) { return 8.8 + .5 * t - 1.1 * Math.sin(Math.PI * t); } function zb(t) { return zt(t) - 2; } function inn(p, q, d) { var x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y); return [p[0] + x / l * d, p[1] + y / l * d]; }
      function v(p, z) { return [p[0], p[1], z]; }
      for (i = 0; i < N; i++) { var t = i / N, u = (i + 1) / N, a = on(SW, SE, t), b = on(SW, SE, u), c = on(NW, NE, u), d = on(NW, NE, t), a2 = inn(a, d, .5), b2 = inn(b, c, .5), c2 = inn(c, b, .5), d2 = inn(d, a, .5);
        R.asRoof(function () { Q([v(a, zt(t)), v(b, zt(u)), v(c, zt(u))], ROOF, [0, 0, 1]); Q([v(a, zt(t)), v(c, zt(u)), v(d, zt(t))], ROOF, [0, 0, 1]); });
        Q([v(a2, zb(t)), v(b2, zb(u)), v(b, zt(u)), v(a, zt(t))], YEL, [0, -1, 0]); Q([v(c2, zb(u)), v(d2, zb(t)), v(d, zt(t)), v(c, zt(u))], YEL, [0, 1, 0]);
        Q([v(a2, zb(t)), v(b2, zb(u)), v(c2, zb(u))], YSO, [0, 0, -1]); Q([v(a2, zb(t)), v(c2, zb(u)), v(d2, zb(t))], YSO, [0, 0, -1]); }
      [[SW, NW, -1], [SE, NE, 1]].forEach(function (e) { var s = e[0], n = e[1], x = e[2], s2 = inn(s, n, .5), n2 = inn(n, s, .5), T = x > 0 ? 9.3 : 8.8, y = [x, 0, 0], o = x * .02, j;
        Q([v(s2, T - 2), v(n2, T - 2), v(n, T), v(s, T)], YEL, y);
        /* the leg: its outer face leans in toward the ground */
        var e1 = x > 0 ? .8 : 1.5, e2 = x > 0 ? 2.1 : 3, e3 = .5, e4 = x > 0 ? 1.9 : 2.7, xi = s[0] - x * .8, w = x * 6.4;
        var A0 = [xi, s[1] + e1], A1 = [xi, s[1] + e2], B0 = [s[0], s[1] + e3], B1 = [s[0], s[1] + e4], back = function (p) { return [s[0] - w, p[1] - x * .5]; };
        function P4(a, b, c, d, L, t) { Q([v(a, 0), v(b, 0), v(c, T - 1.95)], L, t); Q([v(a, 0), v(c, T - 1.95), v(d, T - 1.95)], L, t); }
        P4(A0, A1, B1, B0, YEL, y); P4(A0, back(A0), back(B0), B0, YEL, [0, -1, 0]); P4(A1, back(A1), back(B1), B1, YEL2, [0, 1, 0]); P4(back(A0), back(A1), back(B1), back(B0), YEL, [-x, 0, 0]);
        for (j = 1; j < 4; j++) { var m = s[1] + (n[1] - s[1]) * j / 4; Q([[s[0] + o, m - .03, T - 2], [s[0] + o, m + .03, T - 2], [s[0] + o, m + .03, T], [s[0] + o, m - .03, T]], JY, y); } });
    })();

    /* ================= the two red boxes under the roof's ends ================= */
    (function () {
      var w = [[-3.4, 29.9], [1.6, 29.9], [1.6, 44], [-3.4, 44]], e = [[54, 39.7], [58.2, 39.7], [58.2, 53.8], [54, 53.8]], A = fc(w[3], w[0]), B = fc(e[1], e[2]), n;
      mass(w, 0, ZR, RED, ROOF); mass(e, 0, ZR, RED, ROOF); panels(A, 0, ZR, 26); panels(fc(w[2], w[3]), 0, ZR, 8); panels(B, 0, ZR, 30); panels(fc(e[0], e[1]), 0, ZR, 7); panels(fc(e[2], e[3]), 0, ZR, 7);
      for (n = 0; n < 4; n++) { var s = .7 + n * 3.1; flat(A, s - .06, s + .46, .04, .2, 2.75, FR); flat(A, s, s + .4, .06, .25, 2.7, SLOT); }
    })();

    /* ================= the low parts: pale boards, dark block walls, the glass toward the campus ================= */
    (function () {
      var s = [[3.5, 17.2], [14.6, 17.2], [14.6, 19.6], [31.1, 19.6], [31.1, 17.2], [46.5, 17.2], [46.5, 24.5], [54, 24.5], [54, 32.6], [3.5, 27.8]], F = [fc(s[9], s[0]), fc(s[0], s[1]), fc(s[2], s[3]), fc(s[4], s[5]), fc(s[7], s[8]), fc(s[6], s[7])];
      mass(s, 0, ZL, PAT, ROOF); [22, 22, 34, 30, 24, 14].forEach(function (n, i) { boards(F[i], 0, ZL, n); }); [[2, 3, 7], [2, 9, 10.4], [3, 3, 4.4], [3, 8, 9.4], [3, 12, 13]].forEach(function (q) { flat(F[q[0]], q[1] - .08, q[2] + .08, .07, 1.1, 2.5, FR); pane(F[q[0]], q[1], q[2], .09, 1.18, 2.42, LOB); });
      /* the campus side, north of the red box: glass over a low wall */
      var g0 = [[1.6, 46.6], [30, 50.9], [23.2, 53.2], [1.6, 53.2]], N = fc([23.2, 53.2], [1.6, 53.2]), G = fc([1.6, 53.2], [1.6, 44]); mass([[1.6, 44], [39, 52.3], [39, 53.2], [1.6, 53.2]], 0, 4.8, PAT, ROOF); boards(N, 0, 4.8, 34);
      pane(G, .2, G.l - .1, .04, 1.1, 4.65, LOB); grid(G, .2, G.l - .1, 1.1, 4.65, 1.6, [2.4, 3.7], .08, FR); flat(G, 0, G.l, .06, 0, 1.1, CON);
      pane(N, 9, 18.6, .08, 0, 3.6, LOB); grid(N, 9, 18.6, 0, 3.6, 1.6, [2.4], .12, FR); pane(N, 4.6, 7.8, .08, .9, 3.4, LOB); grid(N, 4.6, 7.8, .9, 3.4, 1.6, [2.5], .12, FR); flat(N, 9, 18.6, .13, 3.6, 3.75, LAMP);
      /* the block-walled kitchen and stores */
      var b = [[23.2, 50.5], [54.4, 54.7], [54.4, 61.8], [39, 61.4], [39, 70.8], [23.2, 69.6]]; mass(b, 0, 5.2, CMU, ROOF);
      for (k = 0; k < 6; k++) { var f = fc(b[k], b[(k + 1) % 6]), i, n = Math.floor(f.l / 1.63); if (!k) continue; for (i = 1; i < 9; i++) flat(f, 0, f.l, .015, i * .61 - .015, i * .61 + .015, JC); for (i = 1; i < n; i++) flat(f, i * 1.63 - .015, i * 1.63 + .015, .015, 0, 5.1, JC); flat(f, 0, f.l, .05, 5.08, 5.2, CAP); }
      flat(fc(b[1], b[2]), 4, 5.2, .06, 0, 2.3, DOOR);
    })();

    /* ================= the patio: a white roof that rises to one high corner, behind a screen of punched metal ================= */
    (function () {
      var P0 = [-3.4, 73.4], F = [1.7, 57.8], E = [-4, 45], M = [23.2, 53.2], N = [23.2, 69.6], O = [1.6, 53.2], zP = 8.8, zF = 6.1, z2 = 4.95, i;
      function zr(p) { var u = (p[0] - 1) / 22.2, v = (p[1] - 57.8) / 15.6; u = Math.max(0, Math.min(1, u)); v = Math.max(0, Math.min(1, v)); return (1 - u) * (zF + (zP - zF) * v) + u * z2; }
      R.asRoof(function () { Q([[P0[0], P0[1], zP], [F[0], F[1], zF], [M[0], M[1], z2 + .1]], WHITE, [0, 0, 1]); Q([[P0[0], P0[1], zP], [M[0], M[1], z2 + .1], [N[0], N[1], z2 + .1]], WHITE, [0, 0, 1]); Q([[O[0], O[1], z2], [M[0], M[1], z2 + .1], [F[0], F[1], zF]], WHITE, [0, 0, 1]); }); Q([[O[0], O[1], z2 - .2], [M[0], M[1], z2 - .25], [F[0], F[1], zF - .35]], WSO, [0, 0, -1]);
      Q([[P0[0], P0[1], zP - .35], [F[0], F[1], zF - .35], [M[0], M[1], z2 - .25]], WSO, [0, 0, -1]); Q([[P0[0], P0[1], zP - .35], [M[0], M[1], z2 - .25], [N[0], N[1], z2 - .25]], WSO, [0, 0, -1]); Q([[N[0], N[1], z2 - .3], [P0[0], P0[1], zP - .5], [P0[0], P0[1], zP + .1], [N[0], N[1], z2 + .15]], WHITE, [0, 1, 0], true);
      for (i = 1; i < 7; i++) { var t = i / 7, a = [P0[0] + (N[0] - P0[0]) * t, P0[1] + (N[1] - P0[1]) * t], za = zP + (z2 - zP) * t - .38, b = [F[0] + (M[0] - F[0]) * t, F[1] + (M[1] - F[1]) * t], zb = zF + (z2 - zF) * t - .38; Q([[a[0], a[1], za - .32], [b[0], b[1], zb - .32], [b[0], b[1], zb], [a[0], a[1], za]], WHITE, [-1, 0, 0], true); }
      /* the screen: from the high corner down to a point on the ground, then up again along the front */
      var W = [-1, 0, 0]; Q([[P0[0], P0[1], zP - .55], [F[0], F[1], 0], [F[0], F[1], zF], [P0[0], P0[1], zP]], SCR, W, true); Q([[F[0], F[1], 0], [E[0], E[1], 5.05], [E[0], E[1], 5.6], [F[0], F[1], zF]], SCR, W, true);
      Q([[P0[0] - .05, P0[1], zP - .06], [F[0] - .05, F[1], zF - .06], [F[0] - .05, F[1], zF + .1], [P0[0] - .05, P0[1], zP + .1]], CAP, W); Q([[F[0] - .05, F[1], zF - .06], [E[0] - .05, E[1], 5.54], [E[0] - .05, E[1], 5.7], [F[0] - .05, F[1], zF + .1]], CAP, W);
      for (i = 1; i < 12; i++) { var q = i / 12, x = P0[0] + (F[0] - P0[0]) * q - .03, y = P0[1] + (F[1] - P0[1]) * q; Q([[x, y - .03, (zP - .55) * (1 - q)], [x, y + .03, (zP - .55) * (1 - q)], [x, y + .03, zP + (zF - zP) * q], [x, y - .03, zP + (zF - zP) * q]], CAP, W); }
      [[-1.8, 71.7], [4.6, 70.9], [11, 70.1], [17.4, 69.3]].forEach(function (c) { var p = g(c); R.cyl(p[0], p[1], .24, 0, zr(c) - .3, 10, WHITE); });
      for (i = 0; i < 5; i++) { var l0 = 1.2 + i * 4.2, zz = zr([l0 + 1.5, 64.5]) - .75; lid([[l0, 64.4], [l0 + 3, 64.4], [l0 + 3, 64.6], [l0, 64.6]], zz, LAMP, true); }
      lid([[-1.5, 53.3], [23.1, 53.3], [23.1, 71.6], [-2.6, 72.6]], .04, CON); mass([[-2.2, 57.2], [1.5, 57.2], [1.5, 57.7], [-2.2, 57.7]], 0, .7, CON); lid([[-2.2, 57.2], [1.5, 57.2], [1.5, 57.7], [-2.2, 57.7]], .7, CON);
    })();

    var r = R.finish();
    /* the map holds this building as one main outline and several smaller boxes, three of them under the patio roof */
    r.masks = [[[-4.8, 26.4], [3, 26], [3, 16.8], [47, 16.8], [47, 22], [54.4, 22], [54.4, 31], [62.4, 31], [62.4, 57.4], [54.8, 62.4], [39.6, 62], [40.6, 72], [23, 72], [22, 74.4], [-5, 74.4]].map(g)];
    if (/[?&]lmstats=(1|csn-student-union)/.test(location.search)) console.log('LMSTATS L-csn-student-union ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
