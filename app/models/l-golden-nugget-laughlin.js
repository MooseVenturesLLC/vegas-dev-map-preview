/* Landmark: Golden Nugget Laughlin, 2300 South Casino Drive, 89029: the garage with the big crest, the two hotel wings, the glass villa, the stair tower, the casino with its name over the river, Bubba Gump's deck, the boat dock, the lit drive canopy and the entrance.
   Sources, cameras, every figure and its error: models/notes-golden-nugget-laughlin.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24.
   - South side and river side: a picture of 8 September 2018; river front, entrance and canopy: pictures of April 2024 and February 2023 (measuring only); the road sign: 7 December 2026 (measuring only).
   - Plain because no picture shows it: the garage's street side behind the sign, the casino's north and west walls, the hotel's inner sides, all roofs.
   - The road sign's PLACE on the garage's street wall is our inference (SIGN_ON).
   Metres east (x) and north (y) of the point -114.5731, 35.1544. Heights in this file are metres over the camera of the 2018 picture (14.2 m under our map's zero); Z brings them to the model's own floor. */
(function () {
'use strict';
VDMModels.define('L-golden-nugget-laughlin', {
  name: 'Golden Nugget Laughlin',
  category: 'Tourism',
  lng: -114.5731, lat: 35.1544,
  clear: 0, rot: 0, drape: false,
  note: 'After published pictures of 2018, 2023, 2024 and 2026, measured by us: garage and hotel good to about 1 m, casino front to about 1.5 m. ' +
    'Assumed: the garage street side and the exact place of the road sign on it, the north and west walls of the casino, the inner hotel sides, all roofs. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6bc', material: { stone: '#97886c', glass: '#2a2d2c', coat: .3, light: '#ffe2b4' } });
    var P = R.L.paint, SIGN_ON = true, Z = 1.8, i, j, k,
      TAN = P('#8a7355', .02), TANL = P('#967e5e', .02), TAND = P('#6f5b43', .02), SLAB = P('#6d675d', .02), DARK = P('#191817', .01), DECKG = P('#6f6b64', .01),
      HOT = P('#8a8272', .02), HOTD = P('#77694f', .02), PANE = P('#2f3a3e', .05), LITP = P('#a58352', .4, '#ffd090'), FRAME = P('#a39c8c', .02),
      WALL = P('#988059', .02), OCH = P('#a87840', .02), WALLW = P('#5d5240', .01), OCHW = P('#5a4127', .01), TANW = P('#5a5145', .01),   // W: the same paint where the low sun hits it
      CAPL = P('#a0957c', .02), TOW = P('#4c3a2d', .02), TOWL = P('#7a5a3a', .02), GOLD = P('#8a6a32', .16, '#ffd27a'),
      BRICK = P('#4d2a28', .02), PIL = P('#a49a86', .02), INK = P('#14110f', .01), CREST = P('#1e2223', .01), MAR = P('#33191d', .02), WHT = P('#d9d4c8', .3, '#fff4e0'), PANEL = P('#aaa69c', .12, '#fff4e0'), SCR = P('#121418', .02),
      STEEL = P('#b5b2aa', .04), BULB = R.L.light('#ffe9c0', 1.5), POLE = P('#35322f', .01), TEAL = P('#356a60', .03), NAVY = P('#1f2f55', .02), REDP = P('#a02622', .04), WOOD = P('#5c554c', .02), WOODD = P('#37302a', .01), CREAM = P('#9c8d78', .02),
      ROOF = P('#6b665e', .01), PAVE = P('#7d776c', .01);

    /* a wall as a line A to B, outside on the right: at(a, o) = a metres along, o metres out */
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], n = [d[1], -d[0]];
      return { l: l, d: d, n: n, rot: Math.atan2(d[1], d[0]), at: function (a, o) { o = o || 0; return [A[0] + d[0] * a + n[0] * o, A[1] + d[1] * a + n[1] * o]; } }; }
    function on(w, a, b, z0, z1, L, o) { o = o == null ? .06 : o; R.walls([w.at(a, o), w.at(b, o)], z0 + Z, z1 + Z, L, 0, 0, true); }
    function ring(r) { return K.orient(r, true); }
    function wall(r, z0, z1, L) { R.walls(ring(r), z0 + Z, z1 + Z, L, 0); }
    function top(r, z, L) { R.asRoof(function () { R.cap(ring(r), [], z + Z, L || ROOF); }); }
    function floor(r, z, L, down) { R.cap(ring(r), [], z + Z, L, down); }
    /* walls with a parapet: the roof lies .7 m lower */
    function block(r, z0, z1, L, C) { r = ring(r); wall(r, z0, z1, L); var n = K.offset(r, .4); R.asRoof(function () { R.band(r, n, z1 + Z, z1 + Z, C || L); R.walls(n.slice().reverse(), z1 - .7 + Z, z1 + Z, C || L, 0); R.cap(n, [], z1 - .7 + Z, ROOF); }); }
    function rect(x0, x1, y0, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
    /* a proud box on a wall: front, two ends, top and underside */
    function proud(w, a, b, z0, z1, d, L) { on(w, a, b, z0, z1, L, d); R.walls([w.at(a, 0), w.at(a, d)], z0 + Z, z1 + Z, L, 0, 0, true); R.walls([w.at(b, d), w.at(b, 0)], z0 + Z, z1 + Z, L, 0, 0, true); floor([w.at(a, 0), w.at(b, 0), w.at(b, d), w.at(a, d)], z1, L); floor([w.at(a, 0), w.at(b, 0), w.at(b, d), w.at(a, d)], z0, L, true); }
    function flat(w, pts, o, L) { R.facePoly(pts.map(function (q) { return [w.at(q[0], o), q[1] + Z]; }), L, { toward: [w.n[0], w.n[1], 0] }); }
    function arc(cx, cy, rx, ry, tx, ty, a0, a1, n) { var out = [], q; for (q = 0; q < n; q++) { var a = (a0 + (a1 - a0) * q / n) * Math.PI / 180, b = (a0 + (a1 - a0) * (q + 1) / n) * Math.PI / 180, p = function (t, x, y) { return [cx + x * Math.cos(t), cy + y * Math.sin(t)]; };
      out.push([p(a, rx, ry), p(b, rx, ry), p(b, rx - tx, ry - ty), p(a, rx - tx, ry - ty)]); } return out; }

    /* the house's fat letters with their feet, drawn by hand in a box 1 high: [width, pieces] */
    function bar(a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }
    var GL = {
      O: [.96, arc(.48, .5, .48, .52, .27, .11, 0, 360, 14)],
      G: [.98, arc(.48, .5, .48, .52, .27, .11, 48, 322, 11).concat([bar(.66, .92, .06, .46), bar(.56, .98, .38, .48), bar(.74, .86, .66, .96)])],
      D: [.96, [bar(.1, .36, 0, 1), bar(0, .46, 0, .11), bar(0, .46, .89, 1)].concat(arc(.44, .5, .52, .5, .27, .11, -90, 90, 8))],
      U: [.98, [bar(.1, .36, .34, 1), bar(.68, .86, .34, 1), bar(0, .46, .89, 1), bar(.56, .98, .89, 1)].concat(arc(.48, .36, .38, .38, .22, .14, 180, 360, 7))],
      L: [.8, [bar(.1, .36, 0, 1), bar(0, .48, .89, 1), bar(0, .8, 0, .11), bar(.66, .8, 0, .34)]],
      E: [.84, [bar(.1, .36, 0, 1), bar(0, .78, .89, 1), bar(0, .82, 0, .11), bar(.36, .6, .45, .56), bar(.66, .78, .68, 1), bar(.7, .82, 0, .32), bar(.54, .62, .36, .65)]],
      T: [.88, [bar(.31, .57, 0, 1), bar(.18, .7, 0, .1), bar(0, .88, .89, 1), bar(0, .12, .64, 1), bar(.76, .88, .64, 1)]],
      N: [1.04, [bar(.1, .24, 0, 1), bar(.8, .94, 0, 1), bar(0, .36, 0, .1), bar(0, .34, .9, 1), bar(.68, 1.04, .9, 1), [[.1, 1], [.42, 1], [.94, 0], [.66, 0]]]] };
    /* a word between a and b along a wall, feet at z, h high */
    function word(w, t, a, b, z, h, o, L) { var W = 0, c = t.split(''), x = 0; c.forEach(function (q) { W += q === ' ' ? .5 : GL[q][0] + .1; }); W -= .1; var s = (b - a) / W;
      c.forEach(function (q) { if (q === ' ') { x += .5; return; } GL[q][1].forEach(function (g, n) { flat(w, g.map(function (p) { return [a + (x + p[0]) * s, z + p[1] * h]; }), o + n * .004, L); }); x += GL[q][0] + .1; }); }

    /* ================= the garage: seven decks, blank corners, the crest on the south side ================= */
    var S0 = -7, GT = 23.2, GL2 = 20.6, YS = -39.4, SW = [-130.3, -116], SE = [-71.6, -115.7];
    var gH = [SW, SE, [-71, YS], [-129.1, YS]], gL = [[-129.1, YS], [-71, YS], [-70.5, -9], [-127.9, -9.9]];
    wall(gH, S0, GT, TAN); wall(gL, S0, GL2, TAN);
    [[gH, GT], [gL, GL2]].forEach(function (q) { var r = ring(q[0]), n = K.offset(r, .35); R.band(r, n, q[1] + Z, q[1] + Z, TANL); R.walls(n.slice().reverse(), q[1] - 1.1 + Z, q[1] + Z, TAND, 0); R.cap(n, [], q[1] - 1.1 + Z, DECKG); });
    var FS = line(SW, SE), FE = line(SE, [-70.5, -9]);
    // south side: two open strips, the crest's field between them
    [[12.6, 19.9], [40.6, 47.8]].forEach(function (q) { on(FS, q[0], q[1], -2.2, 22.3, SLAB, .02); for (k = 0; k < 7; k++) { var z = 18.6 - 3.18 * k; on(FS, q[0], q[1], z, z + 1.25, DARK); on(FS, q[0], q[1], z + 1.9, z + 3.0, TANL, .22); floor([FS.at(q[0], 0), FS.at(q[1], 0), FS.at(q[1], .22), FS.at(q[0], .22)], z + 1.9, TAND, true); } });
    proud(FS, 19.9, 40.6, 3.9, 23.6, .7, TANL); on(FS, 21, 39.5, 4.9, 22.6, TAND, .74); on(FS, 21.4, 39.1, 5.2, 22.2, P('#a48b69', .02), .78); on(FS, 19.9, 40.6, -.4, .9, DARK); on(FS, 19.9, 40.6, 2.5, 3.8, DARK);
    // the crest: a crown of scrolls, the name in two lines, a ribbon under it
    (function () { var c = 30.2, o = 1.05, f = function (list) { list.forEach(function (g, n) { flat(FS, g, o + n % 3 * .006, CREST); }); };
      word(FS, 'GOLDEN', c - 5.6, c + 5.6, 15.35, 2.05, o, CREST); word(FS, 'NUGGET', c - 5.7, c + 5.7, 13.0, 2.05, o, CREST);
      f(arc(c, 17.9, 2.1, 1.75, .5, .45, 0, 180, 8)); f(arc(c, 18.55, 1.0, .75, .95, .7, 0, 360, 8)); f([[[c - .45, 19.6], [c + .45, 19.6], [c + .9, 20.6], [c, 22], [c - .9, 20.6]], bar(c - 1.1, c + 1.1, 19.7, 20.05)]);
      [-1, 1].forEach(function (s) { var m = function (g) { return g.map(function (p) { return [c + s * p[0], p[1]]; }); };
        f(arc(2.75, 19.1, 1.05, .95, .42, .4, 20, 330, 8).map(m)); f(arc(4.35, 18.7, .85, .75, .36, .34, 0, 300, 7).map(m)); f(arc(5.7, 18.25, .65, .55, .3, .28, -20, 290, 6).map(m)); f([[[1.9, 17.75], [6.3, 17.75], [6.0, 18.05], [2.0, 18.35]]].map(m));
        f([[[0, 11.0], [2.2, 11.35], [2.2, 12.25], [0, 11.9]], [[2.2, 11.35], [4.6, 11.75], [4.6, 12.75], [2.2, 12.25]]].map(m)); f(arc(5.25, 12.1, .85, .8, .36, .34, -150, 170, 7).map(m)); }); })();
    // river side: nine bays, then four bays one deck lower
    var bays = []; for (k = 0; k < 9; k++) bays.push([15.4 + 6.77 * k, 15.4 + 6.77 * (k + 1), 0]); for (k = 0; k < 4; k++) bays.push([76.4 + 6.8 * k, 76.4 + 6.8 * (k + 1), 1]);
    for (j = 0; j < 7; j++) { var zb = 20 - 3.24 * j; if (j) on(FE, 15.4, 103.6, zb, zb + 1.95, DARK); else on(FE, 15.4, 76.3, zb, zb + 1.95, DARK); on(FE, 15.4, j ? 103.6 : 76.3, zb - .28, zb, SLAB, .2); }
    bays.forEach(function (q) { on(FE, q[0] - .35, q[0] + .35, S0, q[2] ? 20.2 : 22.6, TANL, .24); }); on(FE, 103.3, 104, S0, 20.2, TANL, .24);
    // north side: pale piers between tall dark bays, seen only at night
    (function () { var w = line([-70.5, -9], [-127.9, -9.9]); for (k = 0; k < 6; k++) on(w, 5 + 9 * k, 10.4 + 9 * k, 2, 18.6, DARK); })();
    on(line([-129.1, YS], SW), 0, 76.6, S0, GT - .02, TANW, .03); on(line([-127.9, -9.9], [-129.1, YS]), 0, 29.5, S0, GL2 - .02, TANW, .03); [[2, 5], [10.4, 14], [19.4, 23], [28.4, 32], [37.4, 41], [46.4, 50], [55.4, 57.4], [0, 2]].forEach(function (q) { on(line([-70.5, -9], [-127.9, -9.9]), q[0], q[1], S0, GL2 - .02, TANW, .03); });
    // stair house and light poles on the top deck
    block(rect(-100, -88, -66, -60), 21, 26.2, TANW, TAND);
    [[-122, -106], [-104, -106], [-84, -106], [-122, -84], [-80, -84], [-104, -82], [-122, -52], [-80, -52], [-104, -46], [-120, -24], [-98, -24], [-78, -24]].forEach(function (q) { var z = q[1] > YS ? GL2 - 1.1 : GT - 1.1; R.member([q[0], q[1], z + Z], [q[0], q[1], z + 7.6 + Z], .24, .24, POLE); R.box(q[0], q[1], z + 7.5 + Z, 1.7, .5, .25, 0, POLE); });

    /* ================= the road sign: white field with the name, a big screen (blank) ================= */
    if (SIGN_ON) { var FW = line([-128.6, -9.9], SW), c0 = 36; proud(FW, c0 - 5.4, c0 + 5.4, -2, 13.6, .9, P('#453d33', .01)); proud(FW, c0 - 6.4, c0 + 6.4, 13.6, 24, 1.5, P('#4a4136', .01)); on(FW, c0 - 5.7, c0 + 5.7, 20, 23.5, PANEL, 1.56); on(FW, c0 - 5.8, c0 + 5.8, 14.1, 19.5, SCR, 1.56);
      word(FW, 'GOLDEN', c0 - 4.6, c0 + 4.2, 21.95, 1.3, 1.64, INK); word(FW, 'NUGGET', c0 - 4.7, c0 + 4.6, 20.25, 1.3, 1.64, INK); }

    /* ================= the stair tower with its tall window ================= */
    wall(rect(-64.5, -57.3, -17.5, -7.3), S0, 29.2, TOW); on(line([-57.3, -17.5], [-57.3, -7.3]), 0, 10.2, S0, 29.2, TOWL, .05); top(rect(-64.5, -57.3, -17.5, -7.3), 29.2); block(rect(-63.3, -58, -16.4, -8.8), 29, 31, TOWL);
    (function () { var w = line([-57.3, -17.5], [-57.3, -7.3]); on(w, 2.6, 6.8, 1.5, 24, FRAME, .1); for (k = 0; k < 8; k++) [2.75, 4.8].forEach(function (a) { on(w, a, a + 1.85, 1.7 + 2.8 * k, 4.3 + 2.8 * k, GOLD, .16); }); })();

    /* ================= the hotel: two long wings, four floors ================= */
    function wing(x0, x1, y0, y1, t, E, W) { block(rect(x0, x1, y0, y1), S0 - 1, t, HOT, FRAME);
      [[line([x1, y0], [x1, y1]), E], [line([x0, y1], [x0, y0]), W]].forEach(function (q, s) { var w = q[0], n = 8, p = w.l / n; for (i = 0; i < n; i++) { var a = p * (i + .5) - 1.75; on(w, a - .15, a + 3.65, t - 13.2, t - 1.6, HOTD, .04); for (k = 0; k < 4; k++) { var z = t - 4.2 - 2.85 * k; on(w, a, a + 3.5, z, z + 2.15, FRAME, .08); on(w, a + .15, a + 1.65, z + .15, z + 2, (i * 7 + k * 5 + s * 3) % 13 === 0 ? LITP : PANE, .12); on(w, a + 1.85, a + 3.35, z + .15, z + 2, PANE, .12); } } }); }
    wing(-57.7, -38.5, -101, -18.7, 8.7, 1, 1); wing(-22.7, -5.1, -100.3, -18.1, 9.9, 1, 1);
    (function () { var w = line([-57.7, -101], [-38.5, -101]); on(w, 9, 10.2, 4.4, 6.4, PANE); on(w, 9, 10.2, 1.4, 3.5, PANE); w = line([-22.7, -100.3], [-5.1, -100.3]); on(w, 6.8, 9, 5.3, 7.9, HOTD); on(w, 7.1, 8.7, 5.6, 7.6, PANE, .1); })();
    block(rect(-15, -4.4, -24, -15), S0, 12.1, TOW, TOWL);
    /* the glass villa at the south end of the east wing: two floors under thin flat roofs */
    block(rect(-19.5, -13, -112, -100.4), S0, 5, CREAM, FRAME); wall(rect(-13, 4, -111.4, -100.4), S0, 4.6, HOT);
    [[-13.3, 5.3, 4.6], [-13.3, 5.3, 1.1]].forEach(function (q) { var r = rect(q[0], q[1], -112.8, -100.4); wall(r, q[2], q[2] + .35, FRAME); floor(r, q[2], HOT, true); top(r, q[2] + .35, q[2] > 2 ? ROOF : FRAME); });
    (function () { [line([-13, -111.4], [4, -111.4]), line([4, -111.4], [4, -100.4])].forEach(function (w) { [[1.5, 4.5], [-2.2, 1]].forEach(function (z) { var n = Math.round(w.l / 2.4), p = w.l / n; on(w, .2, w.l - .2, z[0], z[1], DARK); for (k = 0; k < n; k++) on(w, k * p + .15, (k + 1) * p - .15, z[0] + .15, z[1] - .15, PANE, .1); }); }); })();

    /* ================= the casino: tan walls, ochre bands, stepped roofs ================= */
    var C0 = -13, SEc = [43.8, -38.6], NEc = [61.2, 46.1], RE = line(SEc, NEc), ya = function (y) { return (y + 38.6) * 1.0212; }, p10 = RE.at(ya(10.5)), p12 = RE.at(ya(12.3));
    var bA = [[18.7, -38.2], SEc, p12, [23, 12.3], [18.7, 12.3]], bB = rect(13.4, 24, -23.1, 10.3), bC = [p10, NEc, [-26.1, 47], [-25.6, 37.3], [-21.3, 37.3], [-22.7, 20.3], [-22.7, 10.5]],
      bD = [[-20.8, -11.4], [13.4, -13.3], [13.4, 11], [-22.7, 11], [-22.7, 20.3], [-31.9, 20.3], [-32.4, 8.6], [-28, 8.1], [-63.2, -13.8], [-62.8, -17.2], [-40.1, -17.2]], bF = [[49, 45.8], [61.1, 45.8], [64, 59], [51, 59]];
    [[bA, 4.3], [bB, 7.3], [bC, 7.3], [bD, 5.9], [bF, 4.6]].forEach(function (q, n) { block(q[0], C0, q[1], n === 0 || n === 1 ? WALL : WALLW, CAPL); if (n < 4) { var r = ring(q[0]), m = K.offset(r, -.12), l = K.offset(r, -.3); R.walls(m, q[1] - 2.2 + Z, q[1] - .25 + Z, n < 2 ? OCH : OCHW, 0); R.walls(l, q[1] - .3 + Z, q[1] + .05 + Z, CAPL, 0); R.band(l, r, q[1] + .05 + Z, q[1] + .05 + Z, CAPL); R.walls(l, q[1] - 2.45 + Z, q[1] - 2.2 + Z, CAPL, 0); R.band(l, r, q[1] - 2.2 + Z, q[1] - 2.2 + Z, CAPL); } });
    on(RE, ya(10.5), RE.l, C0, 4.85, WALL, .03); on(RE, ya(10.5), RE.l, 5.1, 7.05, OCH, .2); on(line([-20.8, -11.4], [13.4, -13.3]), 0, 34, C0, 3.4, WALL, .03);
    // the name over the river
    word(RE, 'GOLDEN NUGGET', ya(16.6), ya(43.8), 5.12, 1.95, .42, INK); on(line(NEc, [64, 59]), 0, 13.2, C0, 4.4, WALL, .03);
    // windows, brick, the two pale columns
    [58.2, 63.2, 68.8, 74.5, 79.4].forEach(function (a) { on(RE, a - .8, a + .8, 2.1, 3.3, PANE); });
    [[56.5, 59.3], [60.2, 65.2], [66.2, 71.1], [72, 76.9], [77.8, 81.6], [9, 15.4], [16.3, 22.5], [23.4, 30], [42, 47.7]].forEach(function (q, n) { on(RE, q[0], q[1], n < 5 ? -1.2 : -1.1, n < 5 ? .05 : .35, n === 7 ? LITP : PANE); });
    [[53, 61.8, -2.3], [61.8, 70, -2.5], [70, 77, -2.4], [77, 82.5, -2.7], [82.5, 85, -3.3]].forEach(function (q) { on(RE, q[0], q[1], -6.4, q[2], BRICK, .05); });
    [[57, 60], [66.5, 71.5], [74, 78], [79.4, 82.8], [33.8, 38.6], [39.5, 47], [48.8, 51.6]].forEach(function (q, n) { on(RE, q[0], q[1], -6.2, n < 4 ? -4.3 : -3.6, n === 1 || n === 5 ? LITP : PANE, .1); });
    [[62, 64], [69, 73], [75.5, 77], [80.5, 82.4]].forEach(function (q) { proud(RE, q[0], q[1], -2.3, -1.6, .35, PIL); });
    [52, 85.8].forEach(function (a) { proud(RE, a - .55, a + .55, -11, -2, .5, PIL); proud(RE, a - .95, a + .95, -2, -1.2, .75, PIL); });
    var FN = line(NEc, [64, 59]); on(FN, 2, 6.6, -1.4, .3, PANE); on(FN, 1, 12.4, -6.2, -3.4, DARK); proud(FN, .8, 12.6, -3.3, -2.9, 2.2, CREAM);
    // the walk along the water, its low wall and rail
    (function () { var a0 = 28.5, a1 = 99, r = [RE.at(a0, 0), RE.at(a0, 5), RE.at(a1, 5), RE.at(a1, 0)]; floor(r, -6.3, PAVE); on(RE, a0, a1, C0, -6.3, CREAM, 5); on(RE, a0, a1, -5.35, -5.2, CREAM, 5); for (k = 0; k <= 14; k++) { var p = RE.at(a0 + (a1 - a0) * k / 14, 4.9); R.member([p[0], p[1], -6.3 + Z], [p[0], p[1], -5.2 + Z], .12, .12, CREAM); }
      [34, 48, 62, 76, 90].forEach(function (a) { var p = RE.at(a, 4.6); R.member([p[0], p[1], -6.3 + Z], [p[0], p[1], -2.9 + Z], .16, .16, POLE); R.lathe(p[0], p[1], [[.12, -2.9 + Z], [.34, -2.5 + Z], [.08, -2 + Z]], 6, R.L.light('#fff0c8', 1.3)); }); })();

    /* ================= Bubba Gump Shrimp Co.: the deck on piles, teal roof, the board ================= */
    (function () { var a0 = .4, a1 = 27.8, d = 7.4, z = -6.5;
      proud(RE, a0, a1, z - .5, z, d, WOODD); [[a0, d, a1, d]].forEach(function () { on(RE, a0, a1, z, z + 1.1, WOOD, d); }); R.walls([RE.at(a0, 0), RE.at(a0, d)], z + Z, z + 1.1 + Z, WOOD, 0, 0, true); R.walls([RE.at(a1, d), RE.at(a1, 0)], z + Z, z + 1.1 + Z, WOOD, 0, 0, true);
      for (k = 0; k < 9; k++) [2.6, d - .3].forEach(function (o) { var p = RE.at(a0 + .4 + 3.3 * k, o); R.member([p[0], p[1], C0 + Z], [p[0], p[1], z - .5 + Z], .32, .32, WOOD); });
      on(RE, a0, a1, z, -1.4, DARK, .08); for (k = 0; k < 6; k++) on(RE, 1.4 + 4.4 * k, 4.6 + 4.4 * k, z + .2, -2.6, k % 2 ? LITP : PANE, .14);
      [[0, 27.2, 6.4, -1.05, -3.45], [27.3, 34.6, 2.6, -2.5, -3.4]].forEach(function (q) { var A = RE.at(q[0], .1), B = RE.at(q[1], .1), C = RE.at(q[1], q[2]), D = RE.at(q[0], q[2]); R.asRoof(function () { R.facePoly([[A, q[3] + Z], [B, q[3] + Z], [C, q[4] + Z], [D, q[4] + Z]], TEAL, { toward: [0, 0, 1] }); }); R.facePoly([[A, q[3] - .12 + Z], [B, q[3] - .12 + Z], [C, q[4] - .12 + Z], [D, q[4] - .12 + Z]], WOODD, { down: true }); on(RE, q[0], q[1], q[4] - .4, q[4], NAVY, q[2] + .02); });
      for (k = 0; k < 6; k++) { var p = RE.at(.6 + 5.3 * k, 6.2); R.member([p[0], p[1], z + Z], [p[0], p[1], -3.5 + Z], .2, .2, FRAME); }
      for (k = 0; k < 8; k++) { var u = RE.at(2.4 + 3.3 * k, 6.95), L = k % 2 ? NAVY : REDP; R.lathe(u[0], u[1], [[.05, z + Z], [.05, -5.3 + Z], [.34, -5.2 + Z], [.03, -3.7 + Z]], 5, L); }
      // the board: weathered wood, the round badge, the name in red
      var o = 4.7; proud(RE, 8.3, 19.9, -3.1, -.85, o, P('#77756e', .06, '#fff0d8')); var disc = function (r, L, q) { var m = []; for (k = 0; k < 12; k++) m.push([10.1 + r * Math.cos(k * Math.PI / 6), -1.97 + r * Math.sin(k * Math.PI / 6)]); flat(RE, m, o + q, L); }; disc(1.02, REDP, .04); disc(.92, P('#c9c6bd', .1), .05); disc(.7, NAVY, .06); flat(RE, bar(8.95, 11.25, -2.2, -1.7), o + .08, P('#c9c6bd', .1));
      var s = RE.at(15.5, o + .06); R.sign(s[0], s[1], -2.05 + Z, 8.2, 1.0, RE.rot, { name: 'BUBBA GUMP', style: 'painted', albedo: '#c22a22' }); R.sign(s[0], s[1], -2.95 + Z, 5, .75, RE.rot, { name: 'SHRIMP CO.', style: 'painted', albedo: '#c22a22' }); })();

    /* ================= the boat dock in the river: tan rounded roof, white rails ================= */
    (function () { var x0 = 78, x1 = 84.5, y0 = -4, y1 = 20, W0 = -10.1, m = (x0 + x1) / 2, hw = (x1 - x0) / 2; wall(rect(x0, x1, y0, y1), W0 - 1.4, W0 + .35, WOOD); floor(rect(x0, x1, y0, y1), W0 + .35, PAVE);
      wall(rect(x0, x1, y0, y1), W0 + 4.3, W0 + 5, MAR); floor(rect(x0, x1, y0, y1), W0 + 4.3, WOODD, true);
      R.surface(function (s, t) { var a = Math.PI * s, e = Math.min(1, Math.sin(Math.PI * Math.min(Math.max(t, 0), 1)) * 3 + .25); return [m - hw * Math.cos(a), y0 + (y1 - y0) * t, W0 + 5 + 1.25 * Math.sin(a) * e + Z]; }, 5, 8, CREAM, { roof: true, from: [m, (y0 + y1) / 2, W0 + Z] });
      [line([x1, y0], [x1, y1]), line([x0, y1], [x0, y0])].forEach(function (w) { on(w, 0, w.l, W0 + .5, W0 + 1.4, STEEL, -.05); for (k = 0; k <= 7; k++) { var p = w.at(w.l * k / 7, -.15); R.member([p[0], p[1], W0 + .3 + Z], [p[0], p[1], W0 + 4.3 + Z], .14, .14, STEEL); } }); on(line([x0, y0], [x1, y0]), 0, x1 - x0, W0 + .5, W0 + 1.4, STEEL, -.05); on(line([x1, y1], [x0, y1]), 0, x1 - x0, W0 + .5, W0 + 1.4, STEEL, -.05);
      var g = RE.at(ya(8), 5); R.member([g[0], g[1], -6.4 + Z], [x0 + .5, 12, W0 + .6 + Z], 1.4, .3, STEEL); })();

    /* ================= the drive: white arches with bulbs, the dark red entrance roof ================= */
    (function () { var gz = function (x) { return 4.8 - (x + 125) * .064; }, n = 14, Y = 5, H = 6.6, pt = function (x, q) { var a = Math.PI * q / 6; return [x, Y - H * Math.cos(a), gz(x) + 4.2 + 1.9 * Math.sin(a) + Z]; };
      for (k = 0; k < n; k++) { var x = -117 + 4.9 * k; for (i = 0; i < 6; i++) { var A = pt(x, i), B = pt(x, i + 1); R.member(A, B, .32, .4, STEEL); R.facePoly([[[x - .2, A[1]], A[2] - .24], [[x + .2, A[1]], A[2] - .24], [[x + .2, B[1]], B[2] - .24], [[x - .2, B[1]], B[2] - .24]], BULB, { down: true }); }
        if (k % 2 === 0 || k === n - 1) [0, 6].forEach(function (q) { var e = pt(x, q); R.member([e[0], e[1], gz(x) - 1.5 + Z], e, .42, .42, STEEL); }); }
      var xa = -117, xb = -117 + 4.9 * (n - 1); [0, 1.5, 3, 4.5, 6].forEach(function (q) { var A = pt(xa, q), B = pt(xb, q); R.member(A, B, .26, .34, STEEL); R.facePoly([[[A[0], A[1] - .12], A[2] - .22], [[B[0], B[1] - .12], B[2] - .22], [[B[0], B[1] + .12], B[2] - .22], [[A[0], A[1] + .12], A[2] - .22]], BULB, { down: true }); R.facePoly([[[A[0], A[1] - .1], A[2] + .22], [[B[0], B[1] - .1], B[2] + .22], [[B[0], B[1] + .1], B[2] + .22], [[A[0], A[1] + .1], A[2] + .22]], BULB, { toward: [0, 0, 1] }); });
      // the entrance: doors, the deep roof with the name, the valet window
      var w = line([-32, 20.3], [-32.4, 8.6]); on(w, .6, 11.2, -2, 3.5, HOTD, .08); for (k = 0; k < 4; k++) on(w, .9 + 2.6 * k, 3.2 + 2.6 * k, -.6, 3.2, LITP, .14);
      var r = rect(-41, -31.6, 3.6, 23); wall(r, 4, 6.6, MAR); top(r, 6.6); floor(r, 4, WOODD, true); wall(K.offset(ring(r), -.15), 6.5, 6.8, CAPL); word(line([-41, 23], [-41, 3.6]), 'GOLDEN NUGGET', 4.6, 14.8, 4.75, 1.05, .12, WHT);
      [[-40, 4.6], [-40, 22]].forEach(function (q) { wall(rect(q[0] - .4, q[0] + .4, q[1] - .4, q[1] + .4), -3, 4, WALL); }); block(rect(-36, -30, 4.2, 8.2), -3, 2.6, WALL); on(line([-36, 8.2], [-36, 4.2]), .5, 3.5, .2, 1.8, LITP); proud(line([-36, 8.2], [-36, 4.2]), 0, 4, 2, 3.4, 1, MAR); })();

    /* ================= the tall thin palms between the hotel and the river ================= */
    [[12, -86, 15], [16, -76, 15], [12, -70, 15.5], [17, -56, 14.5], [13, -52, 15], [20, -47, 14], [14, -44, 15], [22, -42, 13], [10, -39, 14], [16, -34, 14], [27, -46, 12.5], [30, -52, 12]].forEach(function (q) { R.palm(q[0], q[1], { y0: -9 + Z, h: q[2] + 7 }); });

    var res = R.finish();
    // the map's own blocks give way inside their own outlines only: garage, west wing, east wing, casino
    res.masks = [[[-130.3, -116.1], [-71.9, -115.6], [-70.5, -18.7], [-65.7, -18.7], [-67.1, -9.9], [-70.5, -8.9], [-127.9, -9.9]], [[-57.9, -18.7], [-57.5, -101], [-38.7, -101], [-38.2, -24], [-44.9, -24.5], [-44.9, -18.7]], [[-22.7, -100.5], [-5.4, -100], [-4.4, -18.2], [-17, -18.2], [-17.4, -23.6], [-22.7, -24.5]],
      [SEc, [57.8, 33.4], [61.2, 46.1], [39, 46.1], [-26.1, 47], [-25.6, 37.3], [-21.3, 37.3], [-22.7, 20.3], [-31.9, 20.3], [-32.4, 8.6], [-28, 8.1], [-63.2, -13.8], [-62.8, -17.2], [-40.1, -17.2], [-20.8, -11.4], [13.4, -13.3], [13.4, -23.1], [18.7, -23.1], [18.7, -38.2]]].map(function (r) { return K.offset(ring(r), -.6); });
    // no trees of the map in the villa, under the drive canopy, on the deck and the walk
    res.plants = [ring(rect(-22, 7, -115, -99)), ring(rect(-121, -28, -9, 25)), ring([RE.at(-6, -1), RE.at(-6, 14), RE.at(101, 14), RE.at(101, -1)]), ring(rect(-70, -55, -20, -5))];
    return res;
  }
});
})();
