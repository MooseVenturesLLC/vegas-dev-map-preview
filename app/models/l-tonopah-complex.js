/* Landmark: Tonopah Complex, UNLV student housing, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv5-c.md (2026-12-22).
   - Outline: OpenStreetMap ways 27989849 (the L) and 1433139886 (Tonopah North), metres round lng -115.13979, lat 36.10499 (x east, y north).
   - Floors: 6, opened 1966 (UNLV, unlv.edu/maps/ton, read 2026-12-22). No height is published.
   - Heights: MEASURED BY US on three UNLV photographs whose cameras were worked out from the mapped outline (fit about 1 pixel on two, 3.5 on
     the third): the L's block end towers and its corner frame 22.6 m, its red roof edge 20.9 m, floors 3.07 m, ground floor 4.35 m;
     Tonopah North 18.4 m, floors 2.85 m. Likely error 0.5 m.
   - Look: UNLV's pictures. The L: south, south-west corner, the court (north and east faces), both end towers. North block: south, east, north.
   In no picture: the L's west side past its first 20 m (the same bays carried on), the north block's west end (plain). */
(function () {
'use strict';
VDMModels.define('L-tonopah-complex', {
  name: 'Tonopah Complex, UNLV',
  category: 'Non-Tourism',
  lng: -115.13979, lat: 36.10499,
  clear: 0, rot: 0,
  note: 'Outline: OpenStreetMap ways 27989849 and 1433139886. Six floors, opened 1966: UNLV. Heights measured by us on UNLV photographs (22.6 m at the ' +
    'towers of the L, 18.4 m for the north block, give or take half a metre). Look: UNLV photographs of the south, east and north sides and the south-west corner. ' +
    'The west end of the north block is plain: no picture shows it.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#cfc4b4', glass: '#24423d', coat: .3, light: '#ffe2b4' } });
    var CREAM = R.L.paint('#cbc4b4', .02), CJ = R.L.paint('#a39c8d', .01), BASE = R.L.paint('#9b9085', .02), PINK = R.L.paint('#a08279', .02), PKJ = R.L.paint('#8f7269', .01), SILL = R.L.paint('#a78c83', .02), SOF = R.L.paint('#6f5a54', .02), PBR = R.L.paint('#ab8f86', .02), PBJ = R.L.paint('#937870', .01),
      BLK = R.L.paint('#b09d86', .02), BJ = R.L.paint('#a3816f', .01), RED = R.L.paint('#4c2c2e', .02), RED2 = R.L.paint('#57393a', .02), TILE = R.L.paint('#7a4a3e', .01), GRN = R.L.paint('#447f70', .02), GRD = R.L.paint('#234740', .02), GRY = R.L.paint('#788a82', .02), FR = R.L.paint('#b3b9b5', .02),
      ROOF = R.L.concrete(.005, '#969288'), ROOF2 = R.L.concrete(.005, '#aaa69c'), METAL = R.L.paint('#9fa2a2', .02), DARK = R.L.paint('#2a2a2b', .01), DOOR = R.L.paint('#8f3a30', .02), LIT = R.facade('glass', { H: 24, lit: .8, albedo: '#35564e', coat: .2, light: '#ffe0ae' }),
      BEI = R.L.paint('#b8ad9f', .02), FIN = R.L.paint('#a59b90', .02), OXB = R.L.paint('#55272b', .02), RAIL = R.L.paint('#8a3034', .02), i, k, s;

    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; }, t: [ux, uy, 0], n: [uy, -ux, 0] }; }
    function neg(v) { return [-v[0], -v[1], -v[2]]; }
    /* on a wall line n: s metres along it, o metres out from it. v: a panel facing out, h: a level strip, e: an end facing along the wall */
    function v(n, s0, s1, o, y0, y1, L) { R.walls([n.at(s0, o), n.at(s1, o)], y0, y1, L, 0, s0, true); }
    function h(n, s0, s1, o0, o1, y, L, down) { R.cap([n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)], [], y, L, down); }
    function e(n, s, o0, o1, y0, y1, L, fwd) { R.walls(fwd ? [n.at(s, o1), n.at(s, o0)] : [n.at(s, o0), n.at(s, o1)], y0, y1, L, 0, 0, true); }
    function slant(n, s0, s1, oa, ya, ob, yb, L) { R.facePoly([[n.at(s0, oa), ya], [n.at(s1, oa), ya], [n.at(s1, ob), yb], [n.at(s0, ob), yb]], L, { toward: [n.n[0], n.n[1], 1] }); }
    function box(n, s0, s1, o0, o1, y0, y1, L, T, noB) { v(n, s0, s1, o1, y0, y1, L); e(n, s0, o0, o1, y0, y1, L); e(n, s1, o0, o1, y0, y1, L, true); if (T) h(n, s0, s1, o0, o1, y1, T); if (!noB && y0 > .3) h(n, s0, s1, o0, o1, y0, L, true); }

    /* one window: a grey screen, a green pane, a grey screen, in a pale frame */
    function win(n, a, b, o, y0, y1, big) {
      if (R.rand() < .12) { var m = a + (b - a) * .34, q = a + (b - a) * .68; v(n, a, m, o, y0, y1, GRY); v(n, m, q, o, y0, y1, LIT); v(n, q, b, o, y0, y1, GRD); }   // one lit pane of three, never the whole width
      else { var w = b - a, g = R.rand(), c = a + w * (g < .5 ? .36 : .3), d = a + w * (g < .5 ? .7 : .62); if (big) { v(n, a, b, o, y0, y1, R.rand() < .5 ? GRD : GRN); } else { v(n, a, c, o, y0, y1, GRY); v(n, c, d, o, y0, y1, g < .75 ? GRN : GRD); v(n, d, b, o, y0, y1, g < .3 ? GRN : GRY); } }
      v(n, a, b, o + .04, y0 - .02, y0 + .06, FR); if (big) { v(n, a, b, o + .04, y1 - .52, y1 - .44, FR); v(n, a + (b - a) * .42, a + (b - a) * .42 + .08, o + .05, y0, y1, FR); }
    }

    /* ================= the L: floors, and one bay between two piers ================= */
    var J0 = 4.35, FL = 3.07, PF = -.45, SO = -.85, WO = -1.75, RT = 20.95, HT = 22.55, SPB = 1.05;
    /* s0 to s1 between piers; wins = window ranges inside it; so, wo = how far out the pink bands and the windows stand */
    function bay(n, s0, s1, wins, so, wo, big, top) {
      var j, y0, y1;
      for (j = 0; j < 5; j++) { var J = J0 + FL * j, sill = J + (big ? .55 : .72); y0 = j ? J - SPB : 2.65;
        v(n, s0, s1, so, y0, J, j ? PINK : PBR); if (j) { if (!big) v(n, s0, s1, so + .02, J - .52, J - .48, PKJ); } else [3.05, 3.45, 3.85].forEach(function (y) { v(n, s0, s1, so + .02, y - .03, y + .03, PBJ); });
        slant(n, s0, s1, so, J, wo, sill, SILL); h(n, s0, s1, wo, so, y0, SOF, true); y1 = J0 + FL * (j + 1) - SPB; if (big && j === 4) y1 = 18.8;
        fill(n, s0, s1, wins, wo, sill, y1, big); }
      if (!big) { v(n, s0, s1, so, J0 + FL * 5 - SPB, 19.75, PINK); h(n, s0, s1, wo, so, J0 + FL * 5 - SPB, SOF, true); }
      // the ground floor: a low pink brick wall, windows over it
      v(n, s0, s1, wo + .3, 0, .95, PBR); v(n, s0, s1, wo + .32, .45, .5, PBJ); h(n, s0, s1, wo, wo + .3, .95, SILL); fill(n, s0, s1, wins, wo, .95, 2.65, big);
    }
    function fill(n, s0, s1, wins, wo, y0, y1, big) {
      var p = s0; wins.concat([[s1, s1]]).forEach(function (w) { if (w[0] - p > .06) { var fin = p > s0 && w[0] < s1, d = fin ? (big ? 1 : .5) : .02, yb = fin && y0 > 2 ? y0 - .34 : y0; v(n, p, w[0], wo + d, yb, y1, BLK); if (fin) { e(n, p, wo, wo + d, yb, y1, BLK); e(n, w[0], wo, wo + d, yb, y1, BLK, true); } } if (w[1] > w[0]) win(n, w[0], w[1], wo, y0, y1, big); p = w[1]; });
    }
    /* a pier: brown-grey foot, cream above, joints at each floor, a dark tile panel near the ground */
    function pier(n, c, o, wo) { var a = c - .74, b = c + .74, y; [[0, J0, BASE], [J0, 19.75, CREAM]].forEach(function (q) { v(n, a, b, o, q[0], q[1], q[2]); e(n, a, wo, o, q[0], q[1], q[2]); e(n, b, wo, o, q[0], q[1], q[2], true); });
      for (y = J0; y < 18; y += FL) v(n, a, b, o + .02, y - .03, y + .03, CJ); v(n, c - .25, c + .25, o + .02, .95, 2.45, TILE); }
    /* the red roof edge: a set-back band, then a deep overhanging edge with a sloping top */
    function eave(n, s0, s1) { v(n, s0, s1, SO + .1, 19.7, 20.32, RED); h(n, s0, s1, SO + .1, PF, 19.75, CREAM); h(n, s0, s1, SO, .42, 20.3, RED, true); v(n, s0, s1, .42, 20.3, RT - .06, RED2); slant(n, s0, s1, .42, RT - .06, -.9, RT + .1, RED2);
      R.walls([n.at(s1, -.9), n.at(s0, -.9)], 20.2, RT + .1, METAL, 0, 0, true); e(n, s0, -.9, .42, 20.3, RT, RED2); e(n, s1, -.9, .42, 20.3, RT, RED2, true); }
    /* a long face: piers at cs, bays between s0 and s1 */
    function face(n, s0, s1, cs) {
      var p = s0, k; cs.concat([s1 + .74]).forEach(function (c, i) { var a = p, b = c - .74, w = b - a, W;
        if (w > 4.6) { var m = (a + b) / 2; W = [[a + .15, m - .26], [m + .26, b - .15]]; } else W = w > 1 ? [[a + Math.max(.15, (w - 2.7) / 2), b - Math.max(.15, (w - 2.7) / 2)]] : [];
        if (w > .3) bay(n, a, b, W, SO, WO, false); if (i < cs.length) pier(n, c, PF, WO); p = c + .74; });
      eave(n, s0, s1);
    }
    var kSW = [-17.7, -38.2], SE = [36, -48.9], NE = [38.6, -35.2], IN = [-4.3, -26], NN = [-6.9, 16.7], NW = [-20.6, 15.9];
    var S = line(kSW, SE), E1 = line(SE, NE), N1 = line(NE, IN), E2 = line(IN, NN), N2 = line(NN, NW), Wt = line(NW, kSW), TW = 3.55;
    face(S, 13.4, S.l - TW, [18.2, 25.98, 33.76, 41.5, 49.2]);
    face(Wt, 2.95, Wt.l - 13.4, [49.3, 41.5, 33.8, 26, 18.2].map(function (q) { return Wt.l - q; }));
    face(N1, TW, N1.l - 1.9, [36.95, 29.35, 21.55, 13.85, 5.95].map(function (q) { return N1.l - q; }));
    face(E2, .5, 39.9, [4.8, 12.6, 20.4, 28.2, 36.05]);

    /* the south-west corner: a cream frame on both faces, deep windows between fins of block */
    [[S, 0, 13.4, 2.7, 11.7], [Wt, Wt.l - 13.4, Wt.l, Wt.l - 11.7, Wt.l - 2.7]].forEach(function (q) {
      var n = q[0], a = q[1], b = q[2], c = q[3], d = q[4], w = (d - c - 1.1) / 3, y;
      [[a, c], [d, b]].forEach(function (p) { v(n, p[0], p[1], 0, 0, J0, BASE); v(n, p[0], p[1], 0, J0, 18.8, CREAM); for (y = J0; y < 18; y += FL) v(n, p[0], p[1], .02, y - .03, y + .03, CJ); v(n, p[0], p[1], .02, .75, .8, CJ); });
      v(n, a, b, 0, 18.8, HT, CREAM); v(n, a, b, .05, 20.05, 20.35, RED); v(n, a, b, .05, HT - .16, HT + .02, RED); v(n, a, b, .02, 21.55, 21.6, CJ); [a + (b - a) / 3, a + (b - a) * 2 / 3].forEach(function (s) { v(n, s - .03, s + .03, .02, 18.8, HT, CJ); });
      [[0, J0, BASE], [J0, 18.8, CREAM]].forEach(function (p) { e(n, c, -1.9, 0, p[0], p[1], p[2], true); e(n, d, -1.9, 0, p[0], p[1], p[2]); }); h(n, c, d, -1.9, 0, 18.8, SOF, true);
      bay(n, c, d, [[c, c + w], [c + w + .55, c + 2 * w + .55], [d - w, d]], -.22, -1.9, true);
      var t = n === S ? [1.35, 1.95, 12.3, 12.9] : [b - 1.95, b - 1.35, a + .5, a + 1.1]; v(n, t[0], t[1], .02, .92, 2.46, TILE); v(n, t[2], t[3], .02, .92, 2.46, TILE);
      e(n, n === S ? b : a, -.9, 0, 0, HT, CREAM, n === S);
    });
    // the back of the frame, seen over the roofs
    (function () { var a = S.at(13.4, 0), b = S.at(13.4, -.5), c = S.at(.5, -.5), d = Wt.at(Wt.l - .5, -.5), f = Wt.at(Wt.l - 13.4, -.5), g = Wt.at(Wt.l - 13.4, 0), p = [c[0], c[1]]; R.walls([b, p, f], 20.2, HT, CREAM, 0, 0, true); R.cap([a, b, p, f, g, kSW], [], HT, RED2, false);
      [4.6, 8.6].forEach(function (s) { box(line(b, p), s - .25, s + .25, 0, 1, 20.2, HT - .5, CREAM, CREAM); box(line(p, f), s - .25, s + .25, 0, 1, 20.2, HT - .5, CREAM, CREAM); }); })();

    /* the two block end towers, each with a cream stair wall hung on it under a red roof */
    function endTower(n, sideA, a0, a1, sideB, b0, b1, inner) {   // n: the end wall; sides run into it
      v(sideA, a0, a1, 0, 0, HT, BLK); v(sideB, b0, b1, 0, 0, HT, BLK); v(n, 0, n.l, 0, 0, HT, BLK); R.walls(inner, 20, HT, BLK, 0, 0, true);
      [[sideA, a0, a1], [sideB, b0, b1], [n, 0, n.l]].forEach(function (q) { v(q[0], q[1], q[2], .02, 2.7, J0, PBR); v(q[0], q[1], q[2], .02, 0, .95, PBR); for (var y = 5.4; y < 20.5; y += 1.02) v(q[0], q[1], q[2], .02, y - .06, y + .06, BJ); v(q[0], q[1], q[2], .02, 21.75, 21.9, BJ); for (var s = q[1] + .8; s < q[2] - .3; s += 1.35) v(q[0], s - .16, s + .16, .02, 21, 21.75, BJ); });
      var c = n.l / 2, s0 = c - 3.9, s1 = c + 3.9, g0 = c - .45, g1 = c + .45, D = 1.6, j, y;
      [[0, J0, BASE], [J0, 19.6, CREAM]].forEach(function (q) { v(n, s0, g0, D, q[0], q[1], q[2]); v(n, g1, s1, D, q[0], q[1], q[2]); e(n, s0, 0, D, q[0], q[1], q[2]); e(n, s1, 0, D, q[0], q[1], q[2], true); e(n, g0, D - .5, D, q[0], q[1], q[2], true); e(n, g1, D - .5, D, q[0], q[1], q[2]); });
      v(n, g0, g1, D - .5, 0, 19.6, PINK); for (j = 0; j < 5; j++) { y = 5.15 + FL * j; v(n, g0, g1, D - .46, y, y + 1.25, j % 2 ? GRD : GRN); v(n, g0, g1, D - .43, y + .85, y + .92, FR); v(n, g0 + .55, g0 + .62, D - .43, y, y + 1.25, FR); }
      v(n, g0, g1, D - .46, .02, 2.1, DOOR); [s0 + .7, s0 + 2, s1 - 2.4, s1 - 1.1].forEach(function (s) { v(n, s, s + .4, D + .02, 1.15, 2.6, TILE); }); for (y = J0 + FL; y < 19; y += FL) { v(n, s0, g0, D + .02, y - .03, y + .03, CJ); v(n, g1, s1, D + .02, y - .03, y + .03, CJ); }
      box(n, s0 - .1, s1 + .1, 0, D + .1, 19.5, 20.1, RED, null, true); h(n, s0 - .9, s1 + .9, 0, D + .95, 20.1, RED, true); v(n, s0 - .9, s1 + .9, D + .95, 20.1, 20.7, RED2); e(n, s0 - .9, 0, D + .95, 20.1, 20.75, RED2); e(n, s1 + .9, 0, D + .95, 20.1, 20.75, RED2, true); slant(n, s0 - .9, s1 + .9, D + .95, 20.7, 0, 21, RED2);
    }
    endTower(E1, S, S.l - TW, S.l, N1, 0, TW, [N1.at(TW, 0), S.at(S.l - TW, 0)]); endTower(N2, E2, 39.9, E2.l, Wt, 0, 2.95, [Wt.at(2.95, 0), E2.at(39.9, 0)]);
    [[E1, [N1.at(TW, 0), S.at(S.l - TW, 0), SE, NE]], [N2, [Wt.at(2.95, 0), E2.at(39.9, 0), NN, NW]]].forEach(function (q) { var r = q[1], n = q[0]; R.walls(r.slice().reverse(), HT - .5, HT, BLK, 0, 0, false); R.cap(r, [], HT - .45, ROOF); R.band(r, K.offset(r, .28), HT, HT, CJ); var g = n.at(4.2, -1.8), d = n.at(9, -1.8); R.cyl(g[0], g[1], .3, HT - .5, HT + .75, 8, METAL, METAL); R.box(d[0], d[1], HT - .5, 1.1, 1.1, .9, .1, METAL); });
    // the block tower's doors on the court side
    v(N1, 2.2, 3.1, .03, .02, 2.1, DOOR);

    /* the roof, the vents along the raised edges, the lift and stair houses at the inside corner */
    R.cap([S.at(13, -.6), S.at(S.l - TW, -.6), N1.at(TW, -.6), IN, E2.at(39.9, -.6), Wt.at(2.95, -.6), Wt.at(Wt.l - .5, -.5)], [], 20.25, ROOF);
    [16, 22.5, 29, 35.5, 42, 48].forEach(function (s) { var q = S.at(s, -1.5), t = Wt.at(Wt.l - s, -1.5); [q, t].forEach(function (p) { R.cyl(p[0], p[1], .33, 20.2, 20.85, 7, METAL, METAL); }); });
    v(N1, N1.l - 1.9, N1.l, .1, 0, J0, BASE); v(N1, N1.l - 1.9, N1.l, .1, J0, 22.2, CREAM); v(E2, 0, .7, .1, 0, J0, BASE); v(E2, 0, .7, .1, J0, 22.2, CREAM); e(N1, N1.l - 1.9, -1.8, .1, 0, 22.2, CREAM); e(E2, .7, -1.8, .1, 0, 22.2, CREAM, true);
    (function () { var c = N1.at(N1.l - 1.9, .1), r = [[-11, -27.2], [-11, -32.4], [-3.4, -32.4], c, IN, [-4.4, -25.2], [-5.6, -25.2]]; R.walls(r, 20.2, 22.2, CREAM); R.cap(r, [], 22.2, ROOF); R.band(r, K.offset(r, .25), 22.25, 22.25, CREAM);
      R.box(-13.4, -31, 20.2, 6.8, 7.6, 4.4, -.06, CREAM, ROOF); R.walls([[-3.38, -31], [-3.38, -30.1]], 20.3, 22, DOOR, 0, 0, true); R.box(-1.2, -34.2, 20.2, 1.5, 1.1, 1.3, -.2, METAL); [[-9.98, -29.6], [-9.98, -29.1]].forEach(function (q) { R.member([q[0] + .1, q[1], 22.2], [q[0] + .1, q[1], 24.9], .07, .07, METAL); }); })();

    /* the court door: red doors under a long red canopy */
    (function () { var a = 24.7, b = 32.7, D = 2.7; box(E2, a, b, SO, D, 2.72, 3.02, RED2, BASE); [27.35, 30.05].forEach(function (s) { box(E2, s - .08, s + .08, SO, D, 3.02, 3.1, RED2, RED2, true); }); [a + .2, b - .2].forEach(function (s) { box(E2, s - .12, s + .12, D - .3, D - .06, 0, 2.72, RED2); });
      v(E2, 29.6, 31.6, WO + .36, .02, 2.3, DOOR); v(E2, 29.75, 30.5, WO + .38, .4, 2.1, DARK); v(E2, 30.7, 31.45, WO + .38, .4, 2.1, DARK); var q = E2.at(29, 1); R.glow(q[0], q[1], .2, 5, 3, 1.57, '#ffd8a4', .22); })();

    /* ================= Tonopah North: dark red tile, bands of windows, pale fins ================= */
    var H2 = 18.3, F2 = 2.855, a0 = [-21.3, 33.1], a1 = [22.7, 34.8], b1 = [22.2, 49.44], b0 = [-22.2, 47.8];
    function north(n, s0, s1, cs, top, w) {
      var p = s0, y, k; v(n, s0, s1, -.95, 0, top, OXB);
      cs.concat([s1 + w]).forEach(function (c, i) { var a = p + .08, b = c - w - .08; if (b - a > 1) for (k = 0; k < 6; k++) { y = 17.1 - F2 * k; var m = Math.max(1, Math.round((b - a) / 2.9)), d = (b - a) / m; for (var j = 0; j < m; j++) { var g = R.rand(), x = a + d * j; v(n, x, x + d * .5, -.91, y - 1.08, y, g < .12 ? LIT : g < .55 ? GRD : GRY); v(n, x + d * .5, x + d - .06, -.91, y - 1.08, y, g < .6 ? GRY : GRD); } v(n, a, b, -.87, y - 1.14, y - 1.06, FR); }
        if (i < cs.length) { v(n, c - w, c + w, 0, 0, top + .3, FIN); e(n, c - w, -.95, 0, 0, top + .3, FIN); e(n, c + w, -.95, 0, 0, top + .3, FIN, true); h(n, c - w, c + w, -1.2, 0, top + .3, BEI); R.walls([n.at(c + w, -1.2), n.at(c - w, -1.2)], top - .1, top + .3, BEI, 0, 0, true); [7.4, 13.1].forEach(function (y) { v(n, c - w, c + w, .02, y - .06, y + .06, CJ); }); }
        p = c + w; });
    }
    var A = line(a0, a1), B = line(b1, b0); north(A, 0, A.l, [8.4, 16.25, 24.15, 32, 39.9], H2, .65); north(B, 0, B.l, [3.9, 11.8, 19.65, 27.5, 35.4], H2, .65);
    var p1 = line([25.6, 36.4], [25.1, 49.5]), o0 = 5.5, o1 = 6.85; v(p1, 0, o0, 0, 0, H2 + .1, BEI); v(p1, o1, p1.l, 0, 0, H2 + .1, BEI); // the east end: an open stair in a tall slot
    e(p1, o0, -2.4, 0, 0, H2 + .1, BEI, true); e(p1, o1, -2.4, 0, 0, H2 + .1, BEI); v(p1, o0, o1, -2.4, 0, 17.2, SOF);
    for (k = 0; k < 6; k++) { var y = 17.45 - 2.9 * k; if (k === 0) y = 17.4; box(p1, o0, o1, -2.4, 0, y - .34, y, BEI, FIN); [.35, .65, 1].forEach(function (d) { v(p1, o0, o1, -.12, y + d - .04, y + d + .04, RAIL); }); v(p1, o0, o0 + .5, -2.36, y - 2.5, y - .34, RAIL); } v(p1, o0 + .1, o1 - .1, -2.3, .02, 2.2, DOOR);
    R.walls([[22.9, 36.5], [25.6, 36.4]], 0, H2 + .1, FIN, 0, 0, true); R.walls([a1, [22.9, 36.5]], 0, H2 + .1, BEI, 0, 0, true); R.walls([[25.1, 49.5], b1], 0, H2 + .1, BEI, 0, 0, true);
    var top = [[-21.7, 33.6], [22.9, 35.3], [22.9, 36.5], [25.6, 36.4], [25.1, 49.5], [22.2, 49], [-22.2, 47.3]]; R.cap(top, [], H2, ROOF2); R.band([a1, [22.9, 36.5], [25.6, 36.4], [25.1, 49.5]], [[22.4, 34.8], [22.4, 36.8], [25.3, 36.8], [24.8, 49.2]], H2 + .1, H2 + .1, BEI);
    [[19.4, 39.1, 1], [12.2, 38.4, 1], [11, 39.4], [4.9, 37.6, 1], [-2.2, 36.9, 1], [-9.2, 36.2, 1], [-9.5, 37.7], [-16.5, 36, 1], [-17.6, 38.2, 1], [-16, 39.6], [-7.4, 42.5], [-7.4, 44, 1], [-.3, 44.4, 1], [6.8, 45.1, 1], [13.8, 44.4], [13.9, 45.9, 1], [21.1, 46.4, 1]].forEach(function (q) { R.cyl(q[0], q[1], q[2] ? .3 : .45, H2, H2 + (q[2] ? .85 : .4), 7, METAL, METAL); });
    // its west part stands two metres farther south and a little higher; the west end itself is in no picture
    var w1 = [-21.3, 30.9], w0 = [-36.6, 30], WH = 18.9; north(line(w0, w1), 0, 15.3, [.7, 4.9, 11.6], WH, .3);
    var wr = [w1, a0, [-22, 34], [-22, 41.9], [-26.6, 41.6], [-26.7, 44.4], [-32.3, 44.1], [-32.2, 41.4], [-37.2, 41.1], [-37.1, 39], [-38.9, 38.9], [-38.7, 33.5], [-36.9, 33.6], w0]; R.walls(wr, 0, WH + .3, BEI, 0, 0, true);
    var wi = K.offset(wr, .3); R.band(wr, wi, WH + .3, WH + .3, BEI); R.walls(wi.slice().reverse(), WH - .3, WH + .3, BEI); R.cap(wi, [], WH - .2, ROOF); R.walls([b0, [-22, 41.9]], 0, H2 + .2, BEI, 0, 0, true); R.box(-29.6, 38, WH - .2, 5, 3.6, 1.6, .05, BEI, ROOF);

    /* trees that stand in the court in the photograph, by their trunks */
    [[16, -17.4, 8], [1.1, -15.4, 8.5], [7.7, -6, 8], [26, -22.5, 8.5], [26.5, -29.5, 7.5], [21, 12.4, 13], [14.5, 9, 9.5], [23, 24.2, 9], [31, -25, 7], [36, -14.5, 5.5], [36, -4.7, 7.5]].forEach(function (q, i) { R.tree(q[0], q[1], { h: q[2], r: q[2] * .4, k: .02, color: i % 2 ? '#33452f' : '#3b4a30' }); });

    var res = R.finish();
    // the city drops a box when the box's MIDDLE is inside a mask, and the middle of an L lies in its court: so the inside corner is cut across, 5 m out
    res.masks = [K.offset([kSW, SE, NE, [9, -28.9], [7.5, -17], [-4.6, -15], NN, NW], -.8), K.offset([[-34.5, 30.1], [-21.3, 30.9], [-21.3, 33.1], [25.2, 34.9], [24.6, 49.5], [-22.2, 47.8], [-22, 44.5], [-32.3, 44.1], [-38.9, 41.2], [-38.8, 33.5], [-36.6, 30]], -.8)];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-tonopah-complex tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
