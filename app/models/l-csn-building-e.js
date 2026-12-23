/* Landmark: Building E (Administration) of the College of Southern Nevada's West Charleston campus, with its two yellow round-topped stair towers, 6375 West Charleston Boulevard.
   Not a project: no dot, no card. Sources and every figure: models/notes-college.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The college's own campus map shows which outline is Building E.
   - Look and heights: five Wikimedia Commons photographs of 11 July 2011, from the west, south-west, south-east, north-east and east, fitted together to that outline.
   Drawn in a frame turned 21.2 degrees with the building: u along it toward the east, v toward the north. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-csn-building-e', {
  name: 'College of Southern Nevada, Building E',
  category: 'Non-Tourism',
  lng: -115.2318, lat: 36.1556,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Heights, towers, fins and windows measured on five photographs of all four sides, good to about 1 m. ' +
    'ASSUMED: the middle of the roof between its two copper slopes, the stairs inside the towers, the glass behind the lower fins, the north wall where the neighbor building hides it, and the top of the low red stone block, which is not on the map. The banners of 2011 are left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0d6', material: { stone: '#aca79c', glass: '#22333c', coat: .35, light: '#ffe6b8' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var YEL = P('#b99c62'), YEL2 = P('#a58a55'), JY = P('#8f7a4c', .01), SLAT = P('#bd9f5c'), GRA = P('#7f8379'), GRA2 = P('#8c9085'), PUR = P('#665663'), PUR2 = P('#51444f', .01), COP = P('#a9704a'), COP2 = P('#8a5638'),
      RED = P('#8a4433'), REDS = [P('#914b39'), P('#803f2f'), P('#8e4a37'), P('#9a5a45')], DARK = P('#231f22', .01), LET = P('#2a2830', .01), GATE = P('#7d8a7c'), ROOF = R.L.concrete(.01, '#8b8780'), MESH = R.L.mesh('#7d6b40', .3, .2);
    function gl(alb, lit) { return R.facade('glass', { H: 60, lit: lit || 0, albedo: alb, coat: .4, light: '#ffe6b8' }); }
    var GL = gl('#2b3a4c', .12), GLD = gl('#20262c', .08), run = 0, i, k;
    var C = Math.cos(21.2 * Math.PI / 180), S = Math.sin(21.2 * Math.PI / 180);
    function g(p) { return [-139.2 + p[0] * C - p[1] * S, 90 + p[0] * S + p[1] * C]; }
    function T(d) { return [d[0] * C - d[1] * S, d[0] * S + d[1] * C, d[2]]; }
    function Q(p, L, d) { R.facePoly(p.map(function (q) { return [g(q), q[2]]; }), L, { toward: T(d) }); }
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([g(f.at(s0, o)), g(f.at(s1, o))], y0, y1, L, y0, s0, true); }
    function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([g(f.at(s0, o)), g(f.at(s1, o))], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function lid(r, y, L, down) { R.cap(r.map(g), [], y, L, down); }
    function mass(u0, v0, u1, v1, y0, y1, L, top, down) { var r = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; R.walls(r.map(g), y0, y1, L, y0); if (top) R.asRoof(function () { lid(r, y1, top); }); if (down) lid(r, y0, down, true); }
    function stone(f, s0, s1, y0, y1, n) { for (var m = 0; m < n; m++) { var w = .8 + R.rand() * .8, h = .6 + R.rand() * .5, s = s0 + .05 + R.rand() * Math.max(0, s1 - s0 - w - .1), y = y0 + .05 + R.rand() * Math.max(0, y1 - y0 - h - .1); flat(f, s, Math.min(s1, s + w), .012 + m * .0004, y, y + h, REDS[m % 4]); } }
    /* a slat: its front edge, its top and its underside */
    function slat(f, s0, s1, z) { var o = .26, a = f.at(s0, 0), b = f.at(s1, 0), c = f.at(s1, o), d = f.at(s0, o); flat(f, s0, s1, o, z - .07, z + .07, SLAT); Q([[a[0], a[1], z + .07], [b[0], b[1], z + .07], [c[0], c[1], z + .07], [d[0], d[1], z + .07]], SLAT, [0, 0, 1]); Q([[a[0], a[1], z - .07], [b[0], b[1], z - .07], [c[0], c[1], z - .07], [d[0], d[1], z - .07]], YEL2, [0, 0, -1]); }

    /* ================= the two yellow stair towers: a wall with a round top, open grids of slats on its three other sides ================= */
    var ARCH = [[0, 18.95], [-1.2, 20.05], [-2.7, 20.8], [-4.4, 21.4], [-6.2, 21.76], [-7.6, 21.77], [-9.4, 21.53], [-11.6, 20.95]], VB = -8.65, VS = -11.6, J0 = 1.17, DJ = 2.47, ZG = 18.46;
    function tower(uw, sg, D) {
      var uf = uw + sg * D, ui = uf - sg * .35, d = [sg, 0, 0], A = ARCH.length, n, z;
      function face(u, L, dir) { Q([[u, 0, 0], [u, VB, 0], [u, VB, ZG], [u, 0, ZG]], L, dir); Q([[u, VS, ZG], [u, 0, ZG]].concat(ARCH.map(function (p) { return [u, p[0], p[1]]; })), L, dir); }
      face(uf, YEL, d); face(ui, YEL2, [-sg, 0, 0]);
      for (n = 0; n < A - 1; n++) { var a = ARCH[n], b = ARCH[n + 1]; Q([[uf, a[0], a[1]], [uf, b[0], b[1]], [ui, b[0], b[1]], [ui, a[0], a[1]]], YEL, [0, 0, 1]); }
      Q([[uf, 0, 0], [ui, 0, 0], [ui, 0, 18.95], [uf, 0, 18.95]], YEL, [0, 1, 0]); Q([[uf, VB, 0], [ui, VB, 0], [ui, VB, ZG], [uf, VB, ZG]], YEL2, [0, -1, 0]); Q([[uf, VS, ZG], [ui, VS, ZG], [ui, VS, 20.95], [uf, VS, 20.95]], YEL, [0, -1, 0]); Q([[uf, VB, ZG], [uf, VS, ZG], [ui, VS, ZG], [ui, VB, ZG]], YEL2, [0, 0, -1]);
      /* joints in the wall, the four small openings, the letter */
      function on(v0, v1, z0, z1, L, o) { var u = uf + sg * (o || .02); Q([[u, v0, z0], [u, v1, z0], [u, v1, z1], [u, v0, z1]], L, d); }
      for (n = 0; n < 8; n++) { z = J0 + n * DJ; on(0, n === 7 ? VS : VB, z - .035, z + .035, JY); } [-2.62, -5.3].forEach(function (v) { on(v - .03, v + .03, 0, 20.7, JY); }); on(VB - .03, VB + .03, ZG, 21.5, JY);
      [[-6.1, -6.8], [-7, -7.7]].forEach(function (v) { [[19.6, 20.25], [20.5, 21.12]].forEach(function (y) { on(v[0], v[1], y[0], y[1], P('#5f5134', .01), .03); }); });
      on(sg < 0 ? -.5 : -1.1, sg < 0 ? -.68 : -.92, 17.8, 18.5, LET, .05); [17.8, 18.07, 18.34].forEach(function (y) { on(-.52, -1.08, y, y + .16, LET, .055); });
      /* the grids: a net behind, posts, slats, a plain band at each landing */
      var W = sg < 0, G1 = W ? fc([uf, VB], [uf, VS]) : fc([uf, VS], [uf, VB]), GS = W ? fc([uf, VS], [uw, VS]) : fc([uw, VS], [uf, VS]), GN = W ? fc([uw, 0], [ui, 0]) : fc([ui, 0], [uw, 0]);
      [[G1, ZG], [GS, 20.7], [GN, 18.7]].forEach(function (e, q) {
        var f = e[0], top = e[1], L = f.l, N = q === 1 ? 24 : 22; flat(f, 0, L, -.12, 0, top, MESH);
        (q ? [0, L / 2 - .12, L - .24] : [q === 0 && W ? L - .24 : 0]).forEach(function (s) { flat(f, s, s + .24, .02, 0, top, YEL); });
        [3.3, 8.25, 13.2].forEach(function (y) { flat(f, 0, L, -.02, y - .45, y + .1, YEL2); }); for (n = 0; n < N; n++) slat(f, 0, L, .35 + n * DJ / 3); });
      /* the landings, and the round roof of thin beams */
      var u0 = Math.min(ui, uw), u1 = Math.max(ui, uw); [3.4, 8.35, 13.3].forEach(function (y) { lid([[u0, VS + .2], [u1, VS + .2], [u1, -.2], [u0, -.2]], y, YEL2); });
      for (n = 0; n < A - 1; n++) { var p0 = ARCH[n], p1 = ARCH[n + 1]; for (k = 0; k < 2; k++) { var t = k / 2, v = p0[0] + (p1[0] - p0[0]) * t, h = p0[1] + (p1[1] - p0[1]) * t - .1, m0 = g([ui, v]), m1 = g([uw, v]); R.member([m0[0], m0[1], h], [m1[0], m1[1], h], .22, .16, SLAT); }
        Q([[ui, p0[0], p0[1] - .3], [ui, p1[0], p1[1] - .3], [uw, p1[0], p1[1] - .3], [uw, p0[0], p0[1] - .3]], MESH, [0, 0, 1]); }
    }
    tower(5.2, -1, 5.2); tower(63.4, 1, 5);
    /* the tall gray cross walls behind the towers */
    [[5.2, 6.75], [61.85, 63.4]].forEach(function (u) { mass(u[0], -11.75, u[1], .25, 0, 23.5, GRA); mass(u[0] - .12, -11.87, u[1] + .12, .37, 23.5, 23.94, GRA2, GRA2, GRA); });

    /* ================= the four-floor block between them ================= */
    var UA = 5.8, UB = 62.6, VM = -13.35, ZE = 20.6, NF = fc([61.85, 0], [6.75, 0]), SF = fc([UA, VM], [UB, VM]);
    flat(NF, 0, NF.l, 0, 3.5, ZE, PUR); flat(NF, 0, NF.l, 0, 0, 3.5, RED); stone(NF, 0, 14.5, 0, 3.5, 22);
    [[15.6, 17.9], [10.7, 13], [5.8, 8.1]].forEach(function (z) { pane(NF, .1, NF.l - .1, .04, z[0], z[1], GL); [z[0] + .55, z[0] + 1.5].forEach(function (y) { flat(NF, .1, NF.l - .1, .06, y - .03, y + .03, PUR2); }); flat(NF, 0, NF.l, .07, z[1], z[1] + .12, PUR2); });
    flat(SF, 0, SF.l, 0, 17.5, ZE, PUR); flat(SF, 0, SF.l, 0, 10.4, 13.7, GRA); pane(SF, 0, SF.l, -1.35, 13.7, 17.5, GLD); lid([[UA, VM], [UB, VM], [UB, -12], [UA, -12]], 13.7, GRA2); lid([[UA, VM], [UB, VM], [UB, -12], [UA, -12]], 17.5, PUR2, true);
    [[UA, -1], [UB, 1]].forEach(function (e) { Q([[e[0], VM, 10.4], [e[0], -11.7, 10.4], [e[0], -11.7, 21.4], [e[0], VM, ZE]], GRA, [e[1], 0, 0]); });
    for (i = 0; i < 5; i++) { var zl = 14.35 + i * .63, a0 = g([UA, -13]), a1 = g([UB, -13]); R.member([a0[0], a0[1], zl], [a1[0], a1[1], zl], .5, .1, GRA2); }
    function fin(u) { var e; [[u - .16, -1], [u + .16, 1]].forEach(function (q) { e = q[0]; Q([[e, -12, 17.5], [e, -13.2, 17.5], [e, -13.7, 13.8], [e, -12, 13.8]], GRA, [q[1], 0, 0]); Q([[e, VM, 13.8], [e, -13.7, 13.8], [e, -16.4, 10.4], [e, VM, 10.4]], GRA, [q[1], 0, 0]); });
      Q([[u - .16, -13.2, 17.5], [u + .16, -13.2, 17.5], [u + .16, -13.7, 13.8], [u - .16, -13.7, 13.8]], GRA2, [0, -1, 0]); Q([[u - .16, -13.7, 13.8], [u + .16, -13.7, 13.8], [u + .16, -16.4, 10.4], [u - .16, -16.4, 10.4]], GRA2, [0, -1, 1]); }
    for (i = 0; i < 7; i++) fin(8.85 + i * 3.1); for (i = 0; i < 8; i++) fin(39.5 + i * 3.07);
    mass(28.7, -14.55, 35.5, VM, 10.4, 20, GRA);
    /* the copper roof: a slope on each long side, a plain flat middle */
    R.asRoof(function () {
      Q([[UA, -13.8, 20.45], [UB, -13.8, 20.45], [UB, -11.7, 21.5], [UA, -11.7, 21.5]], COP, [0, 0, 1]); Q([[6.75, -11.7, 21.5], [61.85, -11.7, 21.5], [61.85, -9.9, 22.4], [6.75, -9.9, 22.4]], COP, [0, 0, 1]); Q([[6.75, .35, 20.4], [61.85, .35, 20.4], [61.85, -4, 22.4], [6.75, -4, 22.4]], COP, [0, 0, 1]);
      lid([[6.75, -9.9], [61.85, -9.9], [61.85, -4], [6.75, -4]], 22.4, ROOF); Q([[28.5, -14.9, 19.9], [35.7, -14.9, 19.9], [35.7, -13.8, 20.45], [28.5, -13.8, 20.45]], COP, [0, 0, 1]);
    });
    flat(SF, 0, 22.7, .45, 20.15, 20.45, COP2); flat(SF, 29.9, SF.l, .45, 20.15, 20.45, COP2); flat(fc([28.5, -14.9], [35.7, -14.9]), 0, 7.2, 0, 19.65, 19.9, COP2); flat(NF, 0, NF.l, .35, 20.1, 20.4, COP2); lid([[UA, -13.8], [UB, -13.8], [UB, VM], [UA, VM]], 20.15, COP2, true);
    for (i = 1; i < 23; i++) { var us = 6.75 + i * 2.395; Q([[us - .05, -13.8, 20.5], [us + .05, -13.8, 20.5], [us + .05, -9.9, 22.45], [us - .05, -9.9, 22.45]], COP2, [0, 0, 1]); Q([[us - .05, .35, 20.45], [us + .05, .35, 20.45], [us + .05, -4, 22.45], [us - .05, -4, 22.45]], COP2, [0, 0, 1]); }

    /* ================= the two-floor purple block on the south side, over an open ground floor ================= */
    var LW = fc([5.4, -11.75], [5.4, -22.6]), LS = fc([5.4, -22.6], [64, -22.6]), LE = fc([64, -22.6], [64, -11.75]);
    flat(LW, 0, LW.l, 0, 2.9, 10.4, PUR); flat(LS, 0, LS.l, 0, 2.9, 10.4, PUR); flat(LE, 0, LE.l, 0, 2.9, 10.4, PUR); [LW, LS, LE].forEach(function (f) { flat(f, 0, f.l, .1, 9.95, 10.45, PUR2); flat(f, 0, f.l, .02, 7.86, 7.93, PUR2); });
    R.asRoof(function () { lid([[5.3, -22.7], [64.1, -22.7], [64.1, -11.75], [5.3, -11.75]], 10.45, ROOF); }); lid([[5.4, -22.6], [64, -22.6], [64, -11.75], [5.4, -11.75]], 2.9, PUR2, true); mass(7.4, -20.6, 62, -11.75, 0, 2.9, RED);
    [[5.4, -22.6], [62.6, -22.6], [62.6, -12.9]].forEach(function (p) { mass(p[0], p[1], p[0] + 1.4, p[1] + 1.1, 0, 2.9, PUR); });
    /* square windows in thick gray frames, and the two larger ones on the south side */
    function sq(f, s) { [5, 6.55].forEach(function (y) { flat(f, s, s + 1.02, .14, y, y + 1.02, GRA2); flat(f, s + .27, s + .75, .16, y + .27, y + .75, DARK); }); }
    [.45, 1.9, 5, 6.45].forEach(function (s) { sq(LW, s); }); [.6, 2.05].forEach(function (s) { sq(LE, s); });
    [5.7, 8.7].forEach(function (s) { flat(LS, s - .08, s + 2.28, .03, 5.57, 7.88, P('#7c4a3a')); pane(LS, s, s + 2.2, .05, 5.65, 7.8, GLD); [6.35, 7.1].forEach(function (y) { flat(LS, s, s + 2.2, .07, y - .03, y + .03, P('#7c4a3a')); }); });
    /* the row of gray sloping fins over the lower rooms */
    Q([[17, -22.62, 8.3], [58.7, -22.62, 8.3], [58.7, -28.2, 2.6], [17, -28.2, 2.6]], GLD, [0, -1, 1]); flat(fc([17, -28.3], [58.7, -28.3]), 0, 41.7, 0, 0, 2.7, RED);
    for (i = 0; i < 14; i++) { var uf = 17 + i * 3.2, lo = i && i < 13 ? 1 : 0; [[uf - .16, -1], [uf + .16, 1]].forEach(function (q) { Q(lo ? [[q[0], -22.6, 9.95], [q[0], -28.4, 4.15], [q[0], -28.4, 2.4], [q[0], -22.6, 8.1]] : [[q[0], -22.6, 9.95], [q[0], -28.4, 4.15], [q[0], -28.4, 0], [q[0], -22.6, 0]], GRA, [q[1], 0, 0]); });
      Q([[uf - .16, -22.6, 9.95], [uf + .16, -22.6, 9.95], [uf + .16, -28.4, 4.15], [uf - .16, -28.4, 4.15]], GRA2, [0, -1, 1]); }

    /* ================= the low red sandstone block, which the map does not hold ================= */
    mass(10.4, -30.5, 16.84, -22.6, 0, 5.4, RED); R.asRoof(function () { lid([[10.8, -30.5], [16.84, -30.5], [16.84, -22.6], [10.8, -22.6]], 5.42, ROOF); });
    var H = [[10.4, -42.1], [37.5, -42.1], [37.5, -30.5], [10.4, -30.5]], I = [[10.8, -41.7], [37.1, -41.7], [37.1, -30.9], [10.8, -30.9]]; R.walls(H.map(g), 0, 6, RED, 0); for (i = 0; i < 4; i++) { var h0 = H[i], h1 = H[(i + 1) % 4], j0 = I[i], j1 = I[(i + 1) % 4]; lid([h0, h1, j1, j0], 6, RED); R.walls([g(j1), g(j0)], 5.5, 6, RED, 5.5, 0, true); } R.asRoof(function () { lid(I, 5.5, ROOF); });
    var HW = fc([10.4, -22.6], [10.4, -42.1]), HS = fc(H[0], H[1]), HE = fc(H[1], H[2]); stone(HW, 0, 7.9, 0, 5.3, 34); stone(HW, 7.9, HW.l, 0, 5.9, 52); stone(HS, 0, HS.l, 2.5, 5.9, 74); stone(HE, 0, HE.l, 0, 5.9, 30);
    flat(HW, .9, 4.4, .05, 0, 1.7, GATE); [[1.1, 3.2], [4.9, 7], [8.2, 10.2], [13.6, 16]].forEach(function (s) { flat(HS, s[0], s[1], .05, 0, 2.4, GATE); flat(HS, (s[0] + s[1]) / 2 - .04, (s[0] + s[1]) / 2 + .04, .07, 0, 2.4, DARK); });

    var r = R.finish();
    r.masks = [[[-.6, -12.2], [4.8, -12.2], [4.8, -23.2], [9.8, -23.2], [9.8, -42.7], [38.1, -42.7], [38.1, -29], [59.4, -29], [59.4, -23.2], [64.7, -23.2], [64.7, -12.2], [69, -12.2], [69, .5], [-.6, .5]].map(g)];
    if (/[?&]lmstats=(1|csn-building-e)/.test(location.search)) console.log('LMSTATS L-csn-building-e ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
