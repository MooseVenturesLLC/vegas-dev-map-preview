/* Landmark: the Student Union, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-unlv.md, section UNLV-2 (2026-12-22).
   - Outline: OpenStreetMap way 27525256, an L in a frame turned 3.84 degrees (u east, v north, metres, round lng -115.13869,
     lat 36.10599).
   - Floors: 3, opened 2007 (UNLV, unlv.edu/maps/su, read 2026-12-22). Main roof 11 m = 3 x 3.66 m, our conversion.
   - Look: UNLV's two photographs on that page: the east front from the north-east (silver panels, two ribbon windows with the red
     "student union" band between them under a roof that rises to the north, a tall glass entrance inside a curled grey shell, three
     panelled boxes over a red masonry base) and the plaza side from the air (a glass commons behind white columns on red masonry
     piers, a white sloping canopy, solar panels, a long tan roof house, "communicate get involved" on the north side).
   ASSUMED from the pictures' proportions: the rise of the north roof (13.4 m), the shell's top (14.4 m), where each part starts and
   ends along the fronts, the roof house's place. The south ends and the inner south-west corner are in no picture: plain panels. */
(function () {
'use strict';
VDMModels.define('L-student-union', {
  name: 'Student Union, UNLV',
  category: 'Non-Tourism',
  lng: -115.13869, lat: 36.10599,
  clear: 10, rot: 0,
  note: 'Outline: OpenStreetMap way 27525256. Three floors: UNLV; main roof 11 m is our conversion. Look: UNLV\'s two photographs. ' +
    'Assumed: roof rise, shell height, where parts start and end, the roof house\'s place. South ends plain: no picture shows them.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#b4b6b9', glass: '#4a6a6c', coat: .5, light: '#ffe8bc', podium: '#9a9c9f' } });
    var PI = Math.PI, a = .067, ca = Math.cos(a), sa = Math.sin(a);
    function P(u, v) { return [u * ca - v * sa, u * sa + v * ca]; }
    function P3(u, v, h) { var p = P(u, v); return [p[0], p[1], h]; }
    function bx(u0, u1, v0, v1, y0, y1, L, T) { if (L === PLANT) { var nu = Math.max(1, Math.round((u1 - u0) / 2.6)), nv = Math.max(1, Math.round((v1 - v0) / 2.4)), wu = (u1 - u0) / nu, wv = (v1 - v0) / nv; for (var a1 = 0; a1 < nu; a1++) for (var b1 = 0; b1 < nv; b1++) if ((a1 * 7 + b1 * 5 + nu) % 6) { var c1 = P(u0 + (a1 + .5) * wu, v0 + (b1 + .5) * wv); R.box(c1[0], c1[1], y0, wu - .5, wv - .5, (y1 - y0) * (.7 + .3 * ((a1 + b1) % 2)), a, PLANT, PLANT); } return; } var c = P((u0 + u1) / 2, (v0 + v1) / 2); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, y1 - y0, a, L, T || L); }
    function quad(u0, u1, v0, v1) { return [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]; }
    var SIL = R.L.paint('#92918f', .02), GREY = R.L.paint('#66696e', .02), JNT = R.L.paint('#666a6f', .01), SHELL = R.L.paint('#6f747a', .02), SOFF = R.L.paint('#b9b4aa', .1), RED = R.L.brick('#8a4433'), BAN = R.L.paint('#94182b', .05), WHITE = R.L.paint('#c9c9c6', .03),
      TAN = R.L.paint('#8f8a77', .02), CONC = R.L.concrete(.01, '#aca79d'), ROOF = R.L.concrete(.005, '#aaa8a1'), PLANT = R.L.plant(1), TEAL = R.L.paint('#8fb3b0', .1), RAIL = R.L.mesh('#8a8e92', .5, .12), STEEL = R.L.paint('#7c8186', .02);
    function gl(lit, alb) { return R.facade('glass', { H: 40, lit: lit, albedo: alb || '#4a6c6e', coat: .55, light: '#ffe4b0', fb: lit === 0 ? 2 : 0 }); }
    var WIN = gl(0), LIT = gl(.9), HALL = gl(.8, '#566a62'), ENT = gl(.55, '#4c787a');
    function strip(side, at, p, q, h0, h1, L, o) { o = o || .1; if (side === 'N') bx(p, q, at, at + o, h0, h1, L); else if (side === 'S') bx(p, q, at - o, at, h0, h1, L); else if (side === 'W') bx(at - o, at, p, q, h0, h1, L); else bx(at, at + o, p, q, h0, h1, L); }
    function mull(side, at, f, t, y0, y1, n, m, L) { var i; for (i = 0; i <= n; i++) { var x = f + (t - f) * i / n; strip(side, at, x - .045, x + .045, y0, y1, L || STEEL); } for (i = 0; i <= m; i++) { var y = y0 + (y1 - y0) * i / m; strip(side, at, f, t, y - .045, y + .045, L || STEEL); } }
    function joints(side, at, f, t, y0, y1, dx, dy) { for (var y = y0 + dy; y < y1 - .3; y += dy) strip(side, at, f, t, y - .03, y + .03, JNT, .03); for (var x = f + dx; x < t - .5; x += dx) strip(side, at, x - .03, x + .03, y0, y1, JNT, .03); }

    /* ================= the north wing of the east arm: panels, two ribbon windows with the red band between, a rising roof ================= */
    var N0 = 6.5, N1 = 37.4, E = 45.6, W0 = 4, Y1 = 4.7, Y2 = 6.3, Y3 = 8.1, Y4 = 9.7, OVN = 2.6;
    var topR = function (v) { return 11.4 + 2.0 * Math.max(0, (v - N0) / (N1 + OVN - N0)); };
    bx(W0 + .6, E - .5, N0, N1 - .5, 0, Y1, SIL); bx(W0 + .6, E - .5, N0, N1 - .5, 0, 1.0, CONC); joints('E', E - .5, N0, N1 - .5, 1, Y1, 5.2, 1.85); joints('N', N1 - .5, 8, E - .5, 1, Y1, 5.2, 1.85);
    bx(8, E - .6, N0, N1 - .6, Y1, Y4, WIN);                                                                     // the window storeys
    bx(E - .7, E, N0, N0 + 3.2, 0, 11, SIL); strip('E', E, N0, N1, Y1 - .5, Y1, SIL, .02); bx(8, E, N0, N1, Y1 - .45, Y1, SIL);
    [[Y1, Y2], [Y3, Y4]].forEach(function (w) { for (var q = 0; q < 9; q++) { if (R.rand() < .3) strip('E', E - .6, N0 + 3.4 + q * 3, N0 + 6.3 + q * 3, w[0], w[1], LIT, .04); if (R.rand() < .3) strip('N', N1 - .6, 12.2 + q * 3.6, 15.7 + q * 3.6, w[0], w[1], LIT, .04); } });
    mull('E', E - .6, N0 + 3.2, N1 - .6, Y1, Y2, 18, 1); mull('E', E - .6, N0 + 3.2, N1 - .6, Y3, Y4, 18, 1); bx(E - .7, E - .35, N0 + 3.2, N1 - .3, Y2, Y3, BAN);
    mull('N', N1 - .6, 12, E - .6, Y1, Y2, 20, 1); mull('N', N1 - .6, 12, E - .6, Y3, Y4, 20, 1); bx(12, E - .35, N1 - .7, N1 - .35, Y2, Y3, BAN); bx(8, 12, N1 - .7, N1, Y1, Y4, SIL);
    // lettering left off (the lead, 2026-12-22: at the map's distance it rendered as broken glyphs; the plain red band reads better): var s1 = P(E - .33, 14.8); R.sign(s1[0], s1[1], Y2 + .22, 9, 1.35, a + PI / 2, { name: 'student union', mixed: true, style: 'painted', albedo: '#f4f2ee', out: .04 });
    // lettering left off (the lead, 2026-12-22: at the map's distance it rendered as broken glyphs; the plain red band reads better): var s2 = P(21, N1 - .33); R.sign(s2[0], s2[1], Y2 + .95, 7, .7, a + PI, { name: 'communicate', mixed: true, style: 'painted', albedo: '#f4f2ee', out: .04 }); R.sign(s2[0], s2[1], Y2 + .22, 7, .7, a + PI, { name: 'get involved', mixed: true, style: 'painted', albedo: '#f4f2ee', out: .04 });
    // the roof: a wedge of silver panels over the windows, running out past the north end
    R.prism(quad(W0, E + .2, N0, N1), Y4, function (x, y) { return topR(-x * sa + y * ca); }, SIL, { roof: ROOF, step: 40 });
    R.prism([P(8, N1), P(E + .2, N1), P(E + 1.4, N1 + OVN), P(20, N1 + .3)], Y4 + 1.2, function (x, y) { return topR(-x * sa + y * ca); }, SIL, { roof: ROOF, step: 40 }); R.cap([P(8, N1), P(E + .2, N1), P(E + 1.4, N1 + OVN), P(20, N1 + .3)], [], Y4 + 1.2, SOFF, true);
    joints('E', E + .2, N0, N1, Y4, 11.3, 5.2, 9); strip('E', E + .2, N0, N1, 11.0, 11.06, JNT, .03);

    /* the north-west bay on the plaza: grey bands and two ribbon windows, then a tall silver wall */
    bx(W0, 12, 29, N1 + .4, 0, 11.6, GREY, ROOF); [[1, 3.2], [4.9, 6.6], [8, 9.7]].forEach(function (w) { bx(W0 - .06, 12.05, 29.6, N1 + .46, w[0], w[1], WIN); mull('W', W0 - .06, 29.6, N1 + .4, w[0], w[1], 7, 1); mull('N', N1 + .46, W0, 12, w[0], w[1], 7, 1); });
    bx(W0 - .3, 8, 24.4, 29.2, 0, 11.5, SIL, ROOF); joints('W', W0 - .3, 24.4, 29.2, 0, 11.5, 2.4, 1.6);

    /* ================= the entrance on the east front: tall glass inside a curled grey shell ================= */
    var C0 = -6.2, C1 = N0, U0 = 37, U1 = 48.2;
    var prof = function (t) {   // from the ground up the south side, round the curve, out over the entrance rising to the north
      if (t < .4) return [C0, 11.2 * t / .4]; if (t < .7) { var q = (t - .4) / .3 * PI / 2; return [C0 + 2.6 * (1 - Math.cos(q)), 11.2 + 2.4 * Math.sin(q)]; } var s = (t - .7) / .3; return [C0 + 2.6 + (C1 + 1.4 - C0 - 2.6) * s, 13.6 + .8 * s]; };
    R.surface(function (s, t) { var q = prof(t); return P3(U0 + (U1 - U0) * s, q[0], q[1]); }, 1, 22, SHELL, { from: P3(43, 1, 7) });
    var inP = function (t) { var q = prof(t), d = .55; return t < .4 ? [q[0] + d, q[1]] : t < .7 ? [q[0] + d * Math.cos((t - .4) / .3 * PI / 2), q[1] - d * Math.sin((t - .4) / .3 * PI / 2)] : [q[0], q[1] - d]; };
    R.surface(function (s, t) { var q = inP(t); return P3(U0 + (U1 - U0) * s, q[0], q[1]); }, 1, 22, SOFF, { from: P3(43, -30, 40) });
    R.surface(function (s, t) { var q = prof(t), r = inP(t); return P3(U1, q[0] + (r[0] - q[0]) * s, q[1] + (r[1] - q[1]) * s); }, 1, 22, SHELL, { both: true });
    R.facePoly([P3(U0, C1 + 1.4, 11), P3(U1, C1 + 1.4, 13.85), P3(U1, C1 + 1.4, 14.4), P3(U0, C1 + 1.4, 14.4)].map(function (p) { return [[p[0], p[1]], p[2]]; }), SHELL);
    bx(36, 44.2, C0 + .6, C1 - 2.6, 1.0, 13.4, ENT); mull('E', 44.2, C0 + .6, C1 - 2.6, 1, 13.4, 6, 8, TEAL); mull('N', C1 - 2.6, 38, 44.2, 1, 13.4, 4, 8, TEAL);
    bx(36, 45.2, C1 - 2.6, C1, 0, 11.2, SIL); bx(U0, 46.4, C0 + .4, C1, 0, 1.0, CONC); for (var i = 0; i < 6; i++) bx(46.4, 49 - i * .42, -3.8, C1 - 1, 0, 1.0 * (i + 1) / 6, CONC, CONC);
    var g = P(46.5, 1); R.glow(g[0], g[1], .5, 6, 6, a, '#ffe0b0', .25);

    /* ================= the south part of the east arm: three panelled boxes over a red masonry base ================= */
    bx(3, 44, -41.3, N0, 0, 11, SIL, ROOF); bx(3, 45, -41.3, C0, 0, 4.4, RED, ROOF);
    [[-16.8, -8.2], [-28, -19.4], [-39.2, -30.6]].forEach(function (b) { bx(40, 46.6, b[0], b[1], 1.6, 11.8, SIL, ROOF); joints('E', 46.6, b[0], b[1], 1.6, 11.8, 4.3, 2.55);
      bx(46.3, 46.66, b[0] + 3, b[1] - 1.3, 4, 10, GREY); bx(46.4, 46.72, b[0] + 3.3, b[1] - 1.6, 4.2, 9.8, WIN); mull('E', 46.72, b[0] + 3.3, b[1] - 1.6, 4.2, 9.8, 2, 3); });
    joints('S', -41.3, 3, 44, 4.4, 11, 5.2, 2.2); joints('W', 3, -41.3, -8, 0, 11, 5.2, 2.2);

    /* ================= the commons on the plaza: glass behind white columns on red masonry piers, a white sloping canopy ================= */
    var V = 24.2, GV = 19.6, T0 = 4.4, HW = -47;
    bx(HW, 3.6, -7.8, GV - .3, 0, 11, SIL, ROOF); bx(HW, 3.6, GV - 5, GV - .1, 0, T0, gl(.4, '#38464a')); mull('N', GV - .1, HW + 1, 2, .3, T0 - .3, 16, 1);
    bx(HW + .6, 1, GV - .5, GV, T0, 10.2, HALL); mull('N', GV, HW + .6, 1, T0, 10.2, 26, 4, TEAL);
    [[-38, -41], [-29, -26], [-12, -9], [-20.5, -23.5]].forEach(function (d) { R.member(P3(d[0], GV + .25, T0), P3(d[1], GV + .25, 10), .5, .4, TEAL); });
    bx(HW, 1.4, GV - .2, V, T0 - .9, T0, SIL, R.L.paving('#b3ada2', .8)); bx(HW + .3, 1.2, V - .12, V - .06, T0, T0 + 1.1, RAIL); bx(HW + .3, 1.2, V - .16, V - .02, T0 + 1.1, T0 + 1.17, STEEL);
    for (i = 0; i < 6; i++) { var u = -43.6 + i * 8.5; bx(u - .8, u + .8, V - .9, V + .7, 0, T0 + 1, RED, CONC); bx(u - .17, u + .17, V - .27, V + .07, T0 + 1, 9.6, WHITE);
      bx(u - .52, u + .52, V + .1, V + .16, 7.6, 9.2, BAN); }
    var can = function (d) { return function (s, t) { return P3(HW - .6 + (3 - HW) * s, GV - .4 + (V + 1.9 - GV) * t, 10.9 - 1.0 * t - d); }; };
    R.surface(can(0), 1, 1, WHITE, { from: P3(-20, 22, 0) }); R.surface(can(.32), 1, 1, WHITE, { from: P3(-20, 22, 40) });
    bx(HW - .6, 2.4, V + 1.45, V + 1.55, 9.5, 9.92, WHITE); bx(HW - .6, HW - .5, GV, V + 1.5, 9.6, 10.6, WHITE);
    bx(HW, 1.6, 17.4, GV - .2, 10.6, 12.6, SIL, ROOF); joints('N', GV - .2, HW, 1.6, 10.6, 12.6, 4.2, 1); bx(HW, 1.6, 3, 17.4, 11, 12.4, SIL, ROOF); joints('W', HW, -7.8, GV - .3, 0, 11, 5.2, 2.2);
    bx(.8, W0 + .6, GV - 1, 24.4, 0, 11.3, ENT, ROOF); mull('N', 24.4, .9, W0 - .3, .4, 11, 3, 6, TEAL);                // the green glass joint between the two arms
    bx(3.6, W0 + .8, GV - 2, 24.6, 9.8, 11.4, SIL, ROOF);
    // broad stairs from the plaza up to the terrace, and the steel stair at the west end
    for (i = 0; i < 12; i++) bx(-2.6 + i * .0, 2.4, V - .1, V + 6 - i * .5, 0, T0 * (i + 1) / 12, CONC, R.L.paving('#bdb7ab', .5));
    for (i = 0; i < 4; i++) { bx(HW - 3, HW - .2, GV - 5, GV + 1, 2.8 * i + 2.6, 2.8 * i + 2.72, RAIL); R.member(P3(HW - 2.2, GV + 1, 2.8 * i), P3(HW - 2.2, GV - 5, 2.8 * i + 2.6), 1.2, .16, STEEL); } [[HW - 3, GV - 5], [HW - .3, GV - 5], [HW - 3, GV + 1], [HW - .3, GV + 1]].forEach(function (q) { bx(q[0] - .1, q[0] + .1, q[1] - .1, q[1] + .1, 0, 12.4, STEEL); });

    /* ================= on the roof: the long tan roof house, solar panels, plant ================= */
    bx(6, 41, -9, 3.5, 11, 14.4, TAN, ROOF); bx(12, 34, -30, -18, 11, 12.6, TAN, ROOF);
    for (i = 0; i < 7; i++) (function (v0) { for (var j = 0; j < 3; j++) (function (x0) { R.surface(function (s, t) { return P3(x0 + 8.6 * s, v0 + 1.5 * t, 12.5 + .35 * t); }, 1, 1, R.L.paving('#1d222b', 1.05), { from: P3(x0 + 4, v0, 0) }); })(-33 + j * 9.2); })(4 + i * 1.8);
    [[-44, 6, 4, 3], [-42, -4, 7, 4], [-24, -5, 6, 3.4], [-8, -5, 5, 3]].forEach(function (q) { bx(q[0], q[0] + q[2], q[1], q[1] + q[3], q[1] > 3 ? 12.4 : 11, q[1] > 3 ? 13.8 : 12.6, PLANT, PLANT); });

    /* ================= the plaza corner and the street trees the photographs show ================= */
    [[5, 43], [-2, 41], [-9, 36], [-17, 33], [-22, 37], [-1, 33]].forEach(function (q) { var p = P(q[0], q[1]); R.palm(p[0], p[1], { h: 7.5 + 2 * R.rand() }); });
    for (i = 0; i < 10; i++) { var p = P(51.4, -36 + i * 8); R.tree(p[0], p[1], { h: 5.2 + 1.4 * R.rand(), color: '#4c5f34' }); }
    [[-13, 26.6], [-30, 27], [-37, 27.4]].forEach(function (q) { var p = P(q[0], q[1]); R.tree(p[0], p[1], { h: 5 }); });

    var res = R.finish();
    res.masks = [K.offset([[-46.7, -10.9], [3.6, -7.7], [5.3, -41], [49, -38.4], [43.4, 40.2], [9, 38.4], [1.4, 38.1], [2.1, 23.9], [-48.6, 21.1]], -1.2)];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-student-union tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
