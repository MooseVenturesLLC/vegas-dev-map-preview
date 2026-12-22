/* Landmark: Hospitality Hall, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-unlv.md, section UNLV-2 (2026-12-22).
   - Outline: OpenStreetMap way 965826317, in a frame turned -7.2 degrees (u east, v north, metres, round lng -115.14109,
     lat 36.10621); its south-west wing turns the other way, as mapped.
   - Floors: 4, opened 2018 (UNLV, unlv.edu/maps/hos, read 2026-12-22).
   - Height: about 20.5 m to the top of the roof slabs, MEASURED BY US on UNLV's photograph with the published panel size as the
     ruler: "Largest exterior panels: 12 feet long, four feet tall" (unlv.edu/news/article/hospitality-hall-numbers). Six panel
     courses (7.3 m) make the raised box; its soffit is then 9.2 m up and the slab's top 20.5 m. No published height was found.
   - Look: UNLV's two photographs (unlv.edu/maps/hos and unlv.edu/project-gallery/hospitality-hall) and the one on Education
     Snapshots: a warm grey panelled box raised on round columns over a glass lobby, a dark box pushed out beyond it, two flat
     roof slabs with lit undersides over open terraces, a screen of metal tubes round an orange timber doorway.
   - The front faces west: the photographs' two wings, their set-backs and the dark box match the outline only that way round.
   ASSUMED: the south wing's courses, the depth of the terraces, the paving. The east end and the back (south) side are in no picture
   that shows them finished: drawn as plain panels. */
(function () {
'use strict';
VDMModels.define('L-hospitality-hall', {
  name: 'Hospitality Hall, UNLV',
  category: 'Non-Tourism',
  lng: -115.14109, lat: 36.10621,
  clear: 10, rot: 0,
  note: 'Outline: OpenStreetMap way 965826317. Four floors: UNLV. Height about 20.5 m measured by us on UNLV\'s photograph from the ' +
    'published 4 ft panel courses. Look: UNLV and Education Snapshots photographs. East end and back plain: no picture shows them.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#bcb6b0', glass: '#33414c', coat: .5, light: '#ffe6bc', podium: '#8a8680' } });
    var PI = Math.PI, a = -.125, ca = Math.cos(a), sa = Math.sin(a), b = .058, cb = Math.cos(b), sb = Math.sin(b), W = [-31.2, -11.2];
    function P(u, v) { return [u * ca - v * sa, u * sa + v * ca]; }
    function Q(u, v) { return [W[0] + u * cb - v * sb, W[1] + u * sb + v * cb]; }      // the south-west wing's own frame, round its middle
    function mk(F, rot) { return function (u0, u1, v0, v1, y0, y1, L, T) { if (L === PLANT) { var nu = Math.max(1, Math.round((u1 - u0) / 2.6)), nv = Math.max(1, Math.round((v1 - v0) / 2.4)), wu = (u1 - u0) / nu, wv = (v1 - v0) / nv; for (var a1 = 0; a1 < nu; a1++) for (var b1 = 0; b1 < nv; b1++) if ((a1 * 7 + b1 * 5 + nu) % 6) { var c1 = F(u0 + (a1 + .5) * wu, v0 + (b1 + .5) * wv); R.box(c1[0], c1[1], y0, wu - .5, wv - .5, (y1 - y0) * (.7 + .3 * ((a1 + b1) % 2)), rot, PLANT, PLANT); } return; } var c = F((u0 + u1) / 2, (v0 + v1) / 2); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, y1 - y0, rot, L, T || L); }; }
    var bx = mk(P, a), bq = mk(Q, b);
    function quad(F, u0, u1, v0, v1) { return [F(u0, v0), F(u1, v0), F(u1, v1), F(u0, v1)]; }
    var PAN = R.L.paint('#9b9590', .02), JNT = R.L.paint('#6d6864', .01), DARK = R.L.paint('#4b4a50', .02), DJ = R.L.paint('#35343a', .01), SLAB = R.L.paint('#aaa5a0', .02), SOF = R.L.paint('#d8cda8', .45, '#ffe2a8'),
      STONE = R.L.paving('#8f877c', 1.1, 0, true), COL = R.L.paint('#cfccc8', .06), ROOF = R.L.concrete(.005, '#97948d'), PLANT = R.L.plant(1), SPOT = R.L.light('#ffe9c0', 1.5), WOOD = R.L.paint('#b5622a', .5, '#ffb070'),
      TUBE = R.L.paint('#8b8d92', .03), STEEL = R.L.paint('#55565a', .02), CONC = R.L.concrete(.01, '#aaa59b');
    function gl(lit, alb) { return R.facade('glass', { H: 30, lit: lit, albedo: alb || '#2f3d48', coat: .5, light: '#ffe2b0', fb: lit === 0 ? 2 : 0 }); }
    var LOB = gl(.9, '#54636a'), BAND = gl(0), UP = gl(.6, '#3f4f5a');
    var CO = 4 * .3048, S0 = 9.2, S1 = S0 + 6 * CO, TER = 15.4, RU = 19.2, RT = 20.5;     // soffit, top of the panels, terrace, roof slab
    /* the joints of a panelled face: courses 4 ft high, panels 12 ft long. box = the frame's box function */
    function joints(B, side, at, f, t, y0, y1, L) { var y, x, o = .035;
      function s(p, q, h0, h1) { if (side === 'N') B(p, q, at, at + o, h0, h1, L); else if (side === 'S') B(p, q, at - o, at, h0, h1, L); else if (side === 'W') B(at - o, at, p, q, h0, h1, L); else B(at, at + o, p, q, h0, h1, L); }
      for (y = y0 + CO; y < y1 - .3; y += CO) s(f, t, y - .035, y + .035); for (x = f + 3.66; x < t - .8; x += 3.66) s(x - .035, x + .035, y0, y1); }
    function mull(B, side, at, f, t, y0, y1, n, m, L) { var i, o = .12; L = L || STEEL;
      function s(p, q, h0, h1) { if (side === 'N') B(p, q, at, at + o, h0, h1, L); else if (side === 'S') B(p, q, at - o, at, h0, h1, L); else if (side === 'W') B(at - o, at, p, q, h0, h1, L); else B(at, at + o, p, q, h0, h1, L); }
      for (i = 0; i <= n; i++) { var x = f + (t - f) * i / n; s(x - .05, x + .05, y0, y1); } for (i = 0; i <= m; i++) { var y = y0 + (y1 - y0) * i / m; s(f, t, y - .05, y + .05); } }

    /* ================= the body behind: middle and rear floors, plain where no picture shows them ================= */
    bx(-19, 38, -16.3, 5.2, 0, 17.4, PAN, ROOF); joints(bx, 'E', 38, -16.3, 5.2, 0, 17.4, JNT); joints(bx, 'S', -16.3, -19, 38, 0, 17.4, JNT);
    bx(-31, -19, -5.5, 5.2, 0, 14, LOB, ROOF);

    /* ================= the north wing: the raised panelled box over the glass lobby ================= */
    var N0 = 5.1, N1 = 18, A0 = -35.7, A1 = 38;
    bx(-22, A1, N0, 17.4, 0, S0, PAN);                                                   // ground and second floors behind
    bx(A0, -28.5, N0, N1, S0, S1, PAN, ROOF); joints(bx, 'W', A0, N0, N1, S0, S1, JNT); joints(bx, 'N', N1, A0, -28.5, S0, S1, JNT);
    bx(-28.5, A1, N0, N1, S0, S0 + 2 * CO, PAN, ROOF); joints(bx, 'N', N1, -28.5, A1, S0, S0 + 2 * CO, JNT);
    bx(-28.5, A1, N0, N1 - .35, S0 + 2 * CO, TER, BAND, ROOF); mull(bx, 'N', N1 - .35, -28.5, A1, S0 + 2 * CO, TER, 44, 1); for (var q0 = 0; q0 < 15; q0++) if (R.rand() < .3) bx(-28 + q0 * 4.4, -24 + q0 * 4.4, N1 - .4, N1 - .3, S0 + 2 * CO + .2, TER - .2, UP);
    bx(A0 + .5, -22, N0 + .4, N1 - .4, S0 - .06, S0, SOF, SOF);                          // the lit soffit
    for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) bx(-34 + i * 3.4, -33.75 + i * 3.4, 7.2 + j * 4, 7.45 + j * 4, S0 - .12, S0 - .05, SPOT);
    // the lobby glass, set back, and the round columns
    bx(-33.2, -22, N0, 9.4, .5, S0, LOB); mull(bx, 'N', 9.4, -33.2, -22, .5, S0, 7, 4, COL); mull(bx, 'W', -33.2, N0, 9.4, .5, S0, 3, 4, COL);
    [[-34.6, 16.8], [-21.4, 16.8]].forEach(function (q) { var p = P(q[0], q[1]); R.cyl(p[0], p[1], .5, q[0] < -30 ? .5 : 4.6, S0, 14, COL); });
    // the stone box and the dark glass box under the overhang
    bx(-24, -13, 9.4, 17, .3, 4.6, STONE, ROOF); bx(-16.6, -12, 13, 18.3, .3, 4.8, BAND, STEEL); mull(bx, 'N', 18.3, -16.6, -12, .3, 4.8, 3, 1); bx(-22.6, -21.4, 17, 17.06, .4, 3, BAND);
    bx(-20, -12, 17.2, 17.45, 5, 8.6, UP); mull(bx, 'N', 17.45, -20, -12, 5, 8.6, 5, 1);
    bx(5, 17, 17.4, 21.5, 0, 4.4, STONE, ROOF); bx(8, 14, 21.5, 21.56, .3, 3.4, BAND);   // the low stone box farther along
    // the east part: a glass wall under the dark box, plain panels beyond
    bx(19, A1 - .4, 17.4, 17.9, .5, S0, UP); mull(bx, 'N', 17.9, 19, A1 - .4, .5, S0, 11, 5);
    joints(bx, 'E', A1, N0, N1, S0, S0 + 2 * CO, JNT);

    /* the dark box pushed out over the north side, with its long window */
    bx(-20.5, 18.6, 9, 20.5, 13.2, 19.9, DARK, ROOF); joints(bx, 'N', 20.5, -20.5, 18.6, 13.2, 19.9, DJ); joints(bx, 'W', -20.5, 9, 20.5, 13.2, 19.9, DJ);
    bx(-11, 1.5, 20.5, 20.58, 14.8, 18.6, BAND); mull(bx, 'N', 20.58, -11, 1.5, 14.8, 18.6, 1, 1, DJ);
    bx(18.6, A1, N0, N1 - .3, TER, 18.6, PAN, ROOF); joints(bx, 'N', N1 - .3, 18.6, A1, TER, 18.6, JNT); joints(bx, 'E', A1, N0, N1 - .3, TER, 18.6, JNT);

    /* the terrace at the north wing's west end under its roof slab */
    R.cap(quad(P, A0 + .3, -20.5, N0 + .3, N1 - .3), [], TER, R.L.paving('#a8a198', .8));
    bx(-25.5, -20.5, N0 + .4, N1 - 1.2, TER, RU, UP); mull(bx, 'W', -25.5, N0 + .4, N1 - 1.2, TER, RU, 6, 1);
    [8.2, 13.2].forEach(function (v) { var p = P(-32, v); R.cyl(p[0], p[1], .42, TER, RU, 12, COL); });
    bx(A0 - 1.2, -14, N0 - .4, N1 + .3, RU, RT, SLAB, ROOF); joints(bx, 'W', A0 - 1.2, N0 - .4, N1 + .3, RU - CO / 2, RT + 1, JNT); joints(bx, 'N', N1 + .3, A0 - 1.2, -14, RU - CO / 2, RT + 1, JNT);
    bx(A0 - .8, -20.6, N0, N1 - .1, RU - .05, RU, SOF, SOF); for (i = 0; i < 5; i++) for (j = 0; j < 3; j++) bx(-35.4 + i * 3.2, -35.15 + i * 3.2, 7 + j * 4.2, 7.25 + j * 4.2, RU - .1, RU - .04, SPOT);
    bx(-28.5, -20.5, N1 - .4, N1 - .34, TER, TER + 1.3, UP);                             // its glass guard

    /* ================= the south-west wing, on its own turned grid ================= */
    var hw = 8.6, hd = 7.8, B0 = 3.2, B1 = B0 + 10 * CO;
    bq(-hw + 1.2, hw, -hd + 1, hd - 1, 0, B0, STONE); bq(-hw + 1.05, -hw + 1.2, 1, 5.6, .5, 2.9, BAND); bq(-4, 3, hd - 1, hd - .9, .5, 2.9, BAND);
    bq(-hw, hw + 3, -hd, hd, B0, B1, PAN, ROOF); joints(bq, 'W', -hw, -hd, hd, B0, B1, JNT); joints(bq, 'N', hd, -hw, hw, B0, B1, JNT); joints(bq, 'S', -hd, -hw, hw + 3, B0, B1, JNT);
    bq(-3.6, hw + 3, -hd + .8, hd - .8, B1, RU, UP); mull(bq, 'W', -3.6, -hd + .8, hd - .8, B1, RU, 7, 1); mull(bq, 'N', hd - .8, -3.6, hw + 3, B1, RU, 7, 1);
    bq(-hw + .1, -hw + .16, -hd + .1, hd - .1, B1, B1 + 1.1, UP); bq(-hw + .1, -3.6, hd - .16, hd - .1, B1, B1 + 1.1, UP);
    bq(-hw - 1.3, hw + 1, -hd - .5, hd + .9, RU, RT, SLAB, ROOF); joints(bq, 'W', -hw - 1.3, -hd - .5, hd + .9, RU - CO / 2, RT + 1, JNT); joints(bq, 'N', hd + .9, -hw - 1.3, hw + 1, RU - CO / 2, RT + 1, JNT);
    bq(-hw - .9, hw, -hd, hd + .5, RU - .05, RU, SOF, SOF); for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) bq(-8.8 + i * 3.2, -8.55 + i * 3.2, -6 + j * 4, -5.75 + j * 4, RU - .1, RU - .04, SPOT);

    /* ================= the screen of metal tubes round the orange timber doorway ================= */
    var X = -34.4, V0 = -5.4, V1 = 10.4, HS = 10.9, D0 = -2.6, D1 = 1.2, DH = 6;
    bx(X + .8, X + 1.1, V0, 5.2, .5, HS - .5, LOB); bx(X + .8, -31, V0, 5.2, HS - .5, HS - .3, ROOF);
    [2.4, 4.6, 6.8, 9].forEach(function (y) { bx(X + .28, X + .36, V0, V1, y, y + .08, STEEL); });
    for (var v = V0; v < V1; v += .2) { var y = .5 + .5 * R.rand(), top = v > 5 ? S0 - .05 : HS; while (y < top - .4) { var ln = .9 + 1.7 * R.rand(), y2 = Math.min(top + .25 * R.rand(), y + ln), off = .24 * R.rand();
      if (!(v > D0 - .15 && v < D1 && y2 < DH + .8) && !(v > D0 - .15 && v < D1 && y < DH)) bx(X + off - .05, X + off + .05, v, v + .1, y, y2, TUBE, TUBE); y = y2 + .12; } }
    for (var u = X; u < -31.2; u += .24) for (y = .6; y < S0 - 1.4; y += 1.9) bx(u, u + .1, V1 - .02, V1 + .1, y, y + 1.4 + .4 * R.rand(), TUBE);
    bx(X - 1.1, X + 1, D0, D0 + .22, .4, DH, STEEL); bx(X - 1.1, X + 1, D1 - .22, D1, .4, DH, STEEL); bx(X - 1.3, X + 1, D0, D1, DH, DH + .3, STEEL);
    bx(X + .5, X + .75, D0 + .2, D1 - .2, .4, DH, LOB); bx(X - .2, X + .7, D0 + .22, D0 + .5, .4, DH, WOOD); bx(X - .2, X + .7, D1 - .5, D1 - .22, .4, DH, WOOD); bx(X + .4, X + .5, D0 + .5, D0 + 1.4, .4, DH, WOOD); bx(X - .6, X + .7, D0 + .2, D1 - .2, DH - .25, DH, WOOD);
    bx(X + .42, X + .5, D0, D1, 3.1, 3.3, STEEL);

    /* ================= the raised forecourt: broad steps with lights in the risers, the sign wall ================= */
    var PV = R.L.paving('#aca59a', .9); [[-41.5, -7, 19, .16], [-40.3, -6, 18.4, .33], [-39.1, -5.4, 17.8, .5]].forEach(function (q) { bx(q[0], -20, q[1], q[2], 0, q[3], CONC, PV); });
    for (i = 0; i < 7; i++) { bx(-41.54, -41.5, -5 + i * 3.4, -4.3 + i * 3.4, .06, .13, SPOT); bx(-40.34, -40.3, -4 + i * 3.2, -3.3 + i * 3.2, .22, .3, SPOT); }
    bx(-40.9, -40.4, -6.6, -2.2, .1, .8, CONC); bx(-40.9, -40.5, -6.4, -2.4, .8, 1.75, R.L.paint('#232326', .02)); var sg = P(-40.92, -4.4); R.sign(sg[0], sg[1], 1.1, 3.4, .42, a - PI / 2, { name: 'HOSPITALITY HALL', style: 'letters', color: '#ffffff', k: 1.3 });
    var g = P(-37.6, 8); R.glow(g[0], g[1], .6, 7, 9, a, '#ffdca4', .3); g = P(-28, 13); R.glow(g[0], g[1], .6, 9, 5, a, '#ffdca4', .34); g = P(-37, -.6); R.glow(g[0], g[1], .6, 4, 3.4, a, '#ffb070', .3);
    [[-39, 21], [-33, 23.5], [-24, 24], [-44, 3], [-43.6, 14]].forEach(function (q, n) { var p = P(q[0], q[1]); if (n < 3) R.tree(p[0], p[1], { h: 4.4 + R.rand() }); else { R.member([p[0], p[1], 0], [p[0], p[1], 4.6], .13, .13, STEEL); R.box(p[0], p[1], 4.6, .8, .3, .14, a, SPOT, SPOT); R.glow(p[0], p[1], .3, 6, 6, 0, '#ffd9a8', .22); } });
    [[-27, 10.8], [-25.4, 10.6], [-29.4, 10.8]].forEach(function (q) { var p = P(q[0], q[1]); R.lathe(p[0], p[1], [[.6, .5], [.8, 1.4], [.1, 2.4]], 6, R.L.leaf('#5d7a3a', .3)); });
    // roof plant behind the parapets
    [[-10, -8, 9, 5], [6, -10, 7, 6], [20, -4, 8, 5]].forEach(function (q) { bx(q[0], q[0] + q[2], q[1], q[1] + q[3], 17.4, 19.2, PLANT, PLANT); });

    var res = R.finish();
    res.masks = [K.offset([[-34.9, 9.5], [-33, 22.3], [-18.1, 20.5], [-17.8, 22.9], [21, 17.8], [20.6, 15.1], [39.8, 12.8], [37.4, -21.1], [28.6, -21.7], [-15, -21.3], [-23.7, -21.8], [-39.5, -17], [-40.4, -1.2]].reverse(), -1.2)];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-hospitality-hall tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
