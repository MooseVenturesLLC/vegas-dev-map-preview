/* Landmark: the parking garage at 321 South Casino Center Boulevard, corner of Lewis Avenue. Not a project: no dot, no card.
   Sources and every figure: models/notes-casino-center-garage.md (2026-12-23).
   - Outline: City of Las Vegas building heights layer (FIDs 1355, 3720, 3722, 4385, 4386), checked on the photographs; OpenStreetMap way 207212838 is 2 to 4 m larger.
   - Look and heights: two Wikimedia Commons photographs of 2022-03-29: the blind north side with the Casino Center side, and the Lewis Avenue side.
   In no picture, left plain: the alley side (east).
   Drawn in the building's own grid: a along Lewis Avenue toward the east-south-east, b along Casino Center toward the north-north-east,
   0,0 at the OpenStreetMap corner of Casino Center and Lewis. */
(function () {
'use strict';
VDMModels.define('L-casino-center-garage', {
  name: 'Garage at 321 South Casino Center',
  category: 'Non-Tourism',
  lng: -115.145794, lat: 36.167364,
  clear: 8, rot: -28.3,
  note: 'Outline: City of Las Vegas building heights layer, checked on the photographs (saved 2026-12-22). Heights measured by us on two Wikimedia Commons photographs of ' +
    '2022-03-29 (parapet 22 m, stair tower 27 m). Look: those two: north, Casino Center and Lewis Avenue sides. ASSUMED: the roof and its marked bays, the inside, the east end of ' +
    'the Lewis Avenue side. The alley side is in no picture and is plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#c0b298', glass: '#1d3a38', coat: .4, light: '#ffe2ae' } });
    function g(a, b) { return [a - 19.1, b - 27.2]; }
    var Z6 = 3.64, AW = .8, AE = 35.5, BS = 2.4, BN = 52.3, i, k;
    /* seven edge beams: top and foot of each, and the deck behind it, from the photographs */
    var TOP = [22.2, 19.4, 16.5, 13.65, 10.75, 7.93, 4.88], BOT = [20.9, 18.05, 15.2, 12.35, 9.46, 6.7, 3.64], DK = [21.05, 18.25, 15.35, 12.5, 9.6, 6.8, 3.8];

    var CREAM = R.L.paint('#c3b496', .02), CREAMS = R.L.paint('#cdbd9a', .02), CRM2 = R.L.paint('#ab9d82', .02), GREY = R.L.paint('#8a8272', .02), JNT = R.L.paint('#9b8d72', .01), COP = R.L.paint('#cdc0a6', .02),
      SOFF = R.L.paint('#77684f', .01), FLOOR = R.L.paint('#77736b', .01), BACK = R.L.paint('#2a251e', .01), DARK = R.L.paint('#191816', .01), DECK = R.L.paint('#86827a', .01), LINE = R.L.paint('#cfccc2', .02),
      GRN = R.L.paint('#585f4c', .02), GRN2 = R.L.paint('#474d3e', .02), RAIL = R.L.paint('#98988a', .02), BLUE = R.L.paint('#2f4f86', .02), BRICK = R.L.stoneBlock('#b29d74'), CONC = R.L.paint('#a7a297', .02), TREAD = R.L.paint('#6c6a5e', .02),
      WIN = R.facade('glass', { H: 40, lit: .15, albedo: '#4e8a98', coat: .5, light: '#ffe2ae' }), SHOP = R.facade('glass', { H: 8, lit: .55, albedo: '#1f3835', coat: .3, light: '#ffe2ae' }), LAMP = R.L.light('#ffe2b0', 1);

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function F(a0, b0, a1, b1) { return face(g(a0, b0), g(a1, b1)); }
    function flat(f, s0, s1, o, y0, y1, L, vb) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, vb == null ? y0 : vb, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, back) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); if (back) R.walls([f.at(s1, o0), f.at(s0, o0)], y0, y1, L, y0, 0, true); }
    function cap(pts, y, L, down) { R.cap(K.orient(pts.map(function (p) { return g(p[0], p[1]); }), true), [], y, L, down); }
    function panes(f, s0, s1, n, o, y0, y1, L) { var w = (s1 - s0) / n; for (var j = 0; j < n; j++) R.walls([f.at(s0 + j * w, o), f.at(s0 + (j + 1) * w, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * Math.floor(R.rand() * 40), true); }

    /* an open side: beams right across, piers a hand proud of them, dim decks seen between */
    function open(f, s0, s1, piers, L, D) {
      for (k = 0; k < 7; k++) { bar(f, s0, s1, -.25, 0, BOT[k], TOP[k], L, true, true); flat(f, s0, s1, .012, BOT[k] + .2, BOT[k] + .25, JNT); flat(f, s0, s1, .012, TOP[k] - .2, TOP[k] - .16, JNT);
        if (D) lid(f, s0, s1, -D, -.25, BOT[k] + .02, SOFF, true); if (k && D) { lid(f, s0, s1, -D, -.25, DK[k], FLOOR); flat(f, s0, s1, -D, DK[k] - .1, BOT[k - 1] + .1, BACK); } }
      piers.forEach(function (p) { bar(f, p[0], p[1], -1.1, .05, 0, p[2] || TOP[0] - .01, L, false, true); });
      // a few of the ceiling lamps
      for (k = 0; D && k < 6; k++) for (var s = s0 + 3 + (k % 2) * 2.5; s < s1 - 1; s += 7) { var p = f.at(s, -3); R.box(p[0], p[1], BOT[k] - .1, .5, .3, .08, 0, LAMP, LAMP); }
    }

    /* ================= Casino Center Boulevard ================= */
    var W = F(AW, BN, AW, 20.3), W2 = F(AW, 10.2, AW, BS), D = 7.5;
    open(W, .8, W.l, [[0, .8, 22.76], [7.1, 7.6], [11.1, 11.75], [21.4, 22.05], [25.9, 26.7], [30.8, 32]], CREAM, D);
    open(W2, 0, 7.8, [[7, 7.8]], CREAM, 0);
    // beside the stair tower the wall stops: the decks run out to the tower, a rail across the open end; the inner end walls close the view
    var Q0 = -.55, GA = F(.8, 20.2, -.62, 20.2);
    for (k = 0; k < 7; k++) { var zd = DK[k]; if (k) cap([[AW, 10.2], [8.3, 10.2], [8.3, 20.3], [AW, 20.3]], zd, FLOOR); cap([[Q0, 13], [AW, 13], [AW, 20.2], [-.62, 20.2], [-.62, 19.5], [Q0, 19.5]], zd, FLOOR); cap([[Q0, 13], [AW, 13], [AW, 10.2], [8.3, 10.2], [8.3, 20.3], [AW, 20.3], [AW, 20.2], [-.62, 20.2], [-.62, 19.5], [Q0, 19.5]], zd - .3, SOFF, true);
      flat(GA, 0, GA.l, 0, zd - .3, zd, GRN); R.walls([g(-.62, 20.2), g(-.62, 19.5)], zd - .3, zd, GRN, 0, 0, true);
      [.35, .7, 1.05].forEach(function (h) { bar(GA, 0, GA.l, -.06, 0, zd + h - .03, zd + h + .03, RAIL, true, true); }); [0, GA.l / 2, GA.l - .06].forEach(function (s) { bar(GA, s, s + .06, -.06, 0, zd, zd + 1.05, RAIL, false, true); }); }
    var zr = DK[0] - .3; R.walls([g(8.3, 20.3), g(8.3, 10.2)], 0, zr, BACK, 0, 0, true); R.walls([g(8.3, 10.25), g(AW, 10.25)], 0, zr, BACK, 0, 0, true);
    R.walls([g(AW, 52.05), g(8.4, 52.05)], Z6, zr, BACK, 0, 0, true); R.walls([g(35.2, 9.8), g(35.2, 2.6)], Z6, zr, BACK, 0, 0, true);
    var cn = g(.15, 18); R.box(cn[0], cn[1], 22.6, 1.4, 3, .75, 0, GRN, GRN2); cap([[-.55, 16.5], [.85, 16.5], [.85, 19.5], [-.55, 19.5]], 22.6, GRN2, true);
    // the ground floor: the way in for cars, a plain wall, shop glass
    var Z0 = BOT[6]; lid(W, .8, 7.1, -12, 0, .05, FLOOR); flat(W, .8, 7.1, -12, 0, Z0, BACK); side(W, .8, -12, -.2, 0, Z0, GREY, false); R.walls([W.at(.82, -.2), W.at(.82, -12)], 0, Z0, GREY, 0, 0, true); R.walls([W.at(7.08, -12), W.at(7.08, -.2)], 0, Z0, GREY, 0, 0, true);
    flat(W, 7.6, 13.5, -.05, 0, Z0, CREAM); flat(W, 13.5, 13.9, 0, 0, Z0, CREAM); [[13.9, 21.4, 5], [22.05, 25.9, 3], [26.7, 30.8, 3]].forEach(function (q) { panes(W, q[0], q[1], q[2], -.3, .2, 2.7, SHOP); panes(W, q[0], q[1], q[2], -.3, 2.7, Z0, SHOP); flat(W, q[0], q[1], -.27, 0, .2, GRN2); flat(W, q[0], q[1], -.26, 2.64, 2.76, GRN); for (var j = 0; j <= q[2]; j++) { var s = q[0] + (q[1] - q[0]) * j / q[2]; flat(W, Math.max(q[0], s - .05), Math.min(q[1], s + .05), -.26, .2, Z0, GRN); } });
    flat(W2, 0, 7, -.3, 0, Z0, SHOP, -7.45); [2.3, 4.6].forEach(function (s) { flat(W2, s, s + .1, -.27, 0, Z0, GRN); }); flat(W2, 0, 7, -.26, 2.6, 2.72, GRN);

    /* the green steel stair on the sidewalk: two landings a floor, a long flight down behind them */
    function rails(A, B, zA, zB) { [.4, .72, 1.05].forEach(function (h, j) { R.member([A[0], A[1], zA + h], [B[0], B[1], zB + h], .05, .05, j === 2 ? GRN : RAIL); }); }
    function landing(a0, a1, b0, b1, z, gapS, col) { var c = g((a0 + a1) / 2, (b0 + b1) / 2); R.box(c[0], c[1], z, a1 - a0, b1 - b0, .32, 0, GRN, TREAD); cap([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], z, GRN2, true); var t = z + .32, n = g(a0, b1), m = g(a1, b1), s = g(a0, b0), e = g(a1, b0); rails(n, m, t, t); rails(n, s, t, t); if (gapS) rails(s, e, t, t);
      [n, m, s].concat(gapS ? [e] : []).forEach(function (p) { R.box(p[0], p[1], t, .06, .06, 1.08, 0, col || GRN, col || GRN); }); }
    function flight(a0, a1, bA, zA, bB, zB) { var q = [g(a0, bA), g(a1, bA), g(a1, bB), g(a0, bB)], n = 8; R.facePoly([[q[0], zA], [q[1], zA], [q[2], zB], [q[3], zB]], GRN2, { down: true }); for (var i = 0; i < n; i++) { var t0 = i / n, t1 = (i + 1) / n, b0 = bA + (bB - bA) * t0, b1 = bA + (bB - bA) * t1; cap([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], zA + (zB - zA) * t0 + .08, TREAD); }
      [[q[0], q[3]], [q[1], q[2]]].forEach(function (p) { R.member([p[0][0], p[0][1], zA + .05], [p[1][0], p[1][1], zB + .05], .08, .3, GRN); rails(p[0], p[1], zA + .1, zB + .1); }); }
    var LZ = [20.72, 17.95, 15.1, 12.2, 9.35, 6.65, 3.72, 1.24];
    for (k = 0; k < 8; k++) { var z = LZ[k], rz = z - .55; landing(-1.3, AW, 40.7, 43.5, z, false, k ? GRN : BLUE); if (k < 7) { landing(-3.3, -1.3, 38.3, 41, rz, true, k ? GRN : BLUE); flight(-1.25, -.25, 38.9, rz + .3, 42.9, LZ[k + 1] + .3); landing(-1.3, -.2, 38.1, 39, rz, false); } else flight(-1.25, -.25, 40.7, z + .3, 37.4, 0); }
    [[-1.3, 43.5], [-1.3, 40.85], [-1.3, 38.2], [.5, 40.85]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], 0, .26, .26, LZ[0] + .1, 0, GRN, GRN); });

    /* the taller stair tower: grey and tan bands to the north, tan block with two rows of windows to the street */
    var T0 = -3.45, T1 = -.55, B0 = 13, B1 = 19.5, HT = 26.93, TW = F(T0, B1, T0, B0), TN = F(T1, B1, T0, B1), TS = F(T0, B0, T1, B0), TE = F(T1, B0, T1, B1), ed = [HT, 22.67, 21.17, 19.65, 18.12, 16.62, 15.12, 13.68, 12.18, 10.69, 9.24, 7.74, 6.28, 4.7, 3.16, 1.6, 0];
    [TN, TS].forEach(function (f) { for (i = 0; i < 16; i++) flat(f, 0, f.l, 0, ed[i + 1], ed[i], i % 2 ? CREAM : GREY); }); flat(TE, 0, TE.l, 0, 0, HT, CREAM);
    flat(TW, 0, TW.l, 0, 0, HT, BRICK); flat(TW, 0, .14, .012, 0, HT, CREAM); flat(TW, TW.l - .14, TW.l, .012, 0, HT, CREAM);
    for (k = 0; k < 8; k++) [[1, 2.32], [3.9, 5.27]].forEach(function (q) { var zt = 23.73 - 2.92 * k, zb = Math.max(.1, zt - 2.08); panes(TW, q[0], q[1], 1, .02, zb, zt, WIN); [zb, (zb * 2 + zt) / 3, (zb + zt * 2) / 3, zt].forEach(function (z) { flat(TW, q[0], q[1], .035, z - .035, z + .035, GRN2); }); [q[0], q[1] - .07].forEach(function (s) { flat(TW, s, s + .07, .035, zb, zt, GRN2); }); });
    [[1.4, 2.03], [4.2, 4.8]].forEach(function (q) { for (i = 0; i < 5; i++) flat(TW, q[0], q[1], .015, 24.2 + i * .16, 24.28 + i * .16, DARK); });
    cap([[T0, B0], [T1, B0], [T1, B1], [T0, B1]], HT, DECK); [TN, TS, TE, TW].forEach(function (f) { bar(f, -.05, f.l + .05, -.15, .07, HT - .12, HT + .1, COP, false, true); });
    var eb = g(-.2, 18.34); R.box(eb[0], eb[1], 24.15, .7, 2.3, HT - 24.17, 0, CREAM, DECK); cap([[-.55, 17.19], [.15, 17.19], [.15, 19.49], [-.55, 19.49]], 24.15, CRM2, true);
    // the landings that show on its south side
    [19.75, 16.8, 13.85, 10.9, 7.9, 4.95, 2].forEach(function (z) { landing(T0 + .1, AW - .02, 9.2, B0, z, true); });

    /* ================= the blind north side: eight cream bands, seven of grey block ================= */
    var N = F(AE, BN, AW, BN), SN = AE - 17.9, HL = 20.78, HN = 22.74, gb = [[21.25, HN], [18.27, 19.37], [15.3, 16.42], [12.37, 13.54], [9.35, 10.62], [6.64, 7.8], [3.79, 4.86]];
    flat(N, 0, N.l, 0, 0, HL, CREAM); flat(N, SN, N.l, 0, HL, HN, CREAM); gb.forEach(function (q, j) { flat(N, j ? .02 : SN, N.l - .5, .015, q[0], q[1], GREY); for (var h = q[0] + .4; h < q[1] - .1; h += .4) flat(N, j ? .02 : SN, N.l - .5, .02, h - .015, h + .015, JNT); });
    bar(N, SN, N.l, -.25, .05, HN - .08, HN + .05, COP, false, true); bar(N, 0, SN, -.25, .05, HL - .08, HL + .05, COP, false, true); R.walls([g(17.9, BN - .25), g(17.9, BN)], HL, HN, GREY, 0, 0, true);

    /* ================= Lewis Avenue: two very wide bays, shops behind a raised terrace ================= */
    var S = F(AW, BS, AE, BS); open(S, .6, S.l, [[0, .7], [17.5, 18.1], [34, S.l]], CREAMS, 7.8);
    [[.7, 17.5, 10], [18.1, 34, 10]].forEach(function (q) { panes(S, q[0], q[1], q[2], -.5, .45, 2.45, SHOP); panes(S, q[0], q[1], q[2], -.5, 2.45, Z0, SHOP); flat(S, q[0], q[1], -.46, 2.39, 2.51, GRN); for (var j = 0; j <= q[2]; j++) { var s = q[0] + (q[1] - q[0]) * j / q[2]; flat(S, Math.max(q[0], s - .05), Math.min(q[1], s + .05), -.46, .45, Z0, GRN); } });
    [[.5, 16.2], [19.6, 34.4]].forEach(function (q) { bar(S, q[0], q[1], -.5, 2.3, 0, .45, CONC); var a = S.at(q[0] + .1, 2.2), b = S.at(q[1] - .1, 2.2); rails(a, b, .45, .45); for (var s = q[0] + .1; s < q[1]; s += 2.55) { var p = S.at(s, 2.2); R.box(p[0], p[1], .45, .07, .07, 1.1, 0, GRN, GRN); } }); lid(S, 16.2, 19.6, -.5, .6, .45, CONC); bar(S, 16.2, 19.6, .6, 1.2, 0, .3, CONC); bar(S, 16.2, 19.6, 1.2, 1.8, 0, .15, CONC);

    /* the alley side, in no picture: plain */
    var E = F(AE, BS, AE, BN); flat(E, 0, 7.4, 0, 0, TOP[0], CREAMS); flat(E, 7.4, E.l, 0, 0, HL, CREAMS); BOT.slice(1).forEach(function (z) { flat(E, 0, E.l, .012, z - .03, z + .03, JNT); }); [12.5, 25, 37.5].forEach(function (s) { flat(E, s - .03, s + .03, .012, 0, HL, JNT); }); bar(E, 0, 7.4, -.25, .05, TOP[0] - .1, TOP[0] + .03, COP, false, true); bar(E, 7.4, E.l, -.25, .05, HL - .08, HL + .05, COP, false, true);

    /* the roof: the west half and the Lewis end half a floor above the east half (the photographs show the lower edge; the rest assumed) */
    var DL = 19.6, up = [[1.05, 2.65], [35.25, 2.65], [35.25, 9.8], [17.9, 9.8], [17.9, 52.05], [1.05, 52.05]], lo = [[17.9, 9.8], [35.25, 9.8], [35.25, 52.05], [17.9, 52.05]];
    cap(up, DK[0], DECK); cap(lo, DL, DECK); R.walls([g(35.25, 9.8), g(17.9, 9.8)], DL, DK[0] + .9, CRM2, 0, 0, true); R.walls([g(17.9, 9.8), g(17.9, 52.05)], DL, DK[0] + .9, CRM2, 0, 0, true); R.walls([g(17.7, 52.05), g(17.7, 9.6), g(35.25, 9.6)], DK[0], DK[0] + .9, CRM2, 0, 0, true); cap([[17.7, 9.6], [35.25, 9.6], [35.25, 9.8], [17.9, 9.8], [17.9, 52.05], [17.7, 52.05]], DK[0] + .9, COP);
    R.walls([g(35.25, 9.8), g(35.25, 52.05), g(17.9, 52.05)], DL, HL, CRM2, 0, 0, true); R.walls([g(17.7, 52.05), g(1.05, 52.05)], DK[0], HN, CRM2, 0, 0, true);
    function row(a0, a1, b0, b1, z) { for (var b = b0; b <= b1; b += 2.7) cap([[a0, b - .06], [a1, b - .06], [a1, b + .06], [a0, b + .06]], z + .03, LINE); }
    row(1.6, 6.4, 21.5, 38, DK[0]); row(12.7, 17.5, 11.5, 51, DK[0]); row(18.2, 23, 11.5, 51, DL); row(30.2, 35, 11.5, 51, DL);
    [[9.5, 24], [9.5, 44], [26.6, 20], [26.6, 42]].forEach(function (q, j) { var p = g(q[0], q[1]), z = j < 2 ? DK[0] : DL; R.box(p[0], p[1], z, .5, .5, .7, 0, CONC, CONC); R.box(p[0], p[1], z + .7, .13, .13, 5, 0, RAIL, RAIL); R.box(p[0], p[1], z + 5.7, 1.5, .3, .14, 0, RAIL, RAIL); });

    // the tall fan palms of the photograph on Casino Center
    [[-6.2, 21.8, 13.5], [-6.6, 17.6, 13], [-6.3, 15.6, 12.4], [-5, 11.5, 11]].forEach(function (q) { var p = g(q[0], q[1]); R.palm(p[0], p[1], { h: q[2] }); });

    // the street trees of the photograph on Lewis Avenue
    [[4, 4], [10.5, 4.6], [17, 3.6], [23.5, 4.4], [30, 4.8]].forEach(function (q, j) { var p = S.at(q[0], 4.6); R.tree(p[0], p[1], { h: 6.2 + (j % 3) * .6, r: q[1] / 2 }); });

    var r = R.finish();
    r.masks = [K.offset(K.orient([[AW, BS], [AE, BS], [AE, BN], [AW, BN], [AW, 43.6], [-3.3, 43.6], [-3.3, 38.2], [AW, 38.2], [AW, 20.2], [-3.5, 20.2], [-3.5, 9.1], [AW, 9.1]].map(function (q) { return g(q[0], q[1]); }), true), -.15)];
    if (/[?&]lmstats=(1|garage)/.test(location.search)) console.log('LMSTATS L-casino-center-garage tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
