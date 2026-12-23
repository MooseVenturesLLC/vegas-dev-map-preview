/* Landmark: Otonomus Hotel, 5050 West Russell Road at Decatur Boulevard, zip code 89118. Not a project: no dot, no card.
   Sources and every figure: models/notes-zip-w5.md (2026-12-23).
   - Outline: the open map data (OpenFreeMap tile, OpenStreetMap data): one plain block of 184 by 103 m, turned 3.7 degrees.
   - Look: the hotel's own pictures on otonomushotel.com: its drawing of the south and west sides from the air (which fits the outline),
     its drawings of the entrance, of the whole south front and of the south-east corner, and its photographs of the round pool.
   Drawn in the building's own grid: x along Russell Road toward the east, y toward the north, 0,0 in its middle. */
(function () {
'use strict';
VDMModels.define('L-otonomus', {
  name: 'Otonomus Hotel',
  category: 'Non-Tourism',
  lng: -115.20966, lat: 36.087406,
  clear: 30, rot: 3.7,
  note: 'Outline: open map data. Look: the hotel\'s own drawings of the outside and photographs of its pool court. Heights read from its aerial ' +
    'drawing against the outline: four floors, 15.9 m, end blocks about 18.5 m. ASSUMED: wings 18.5 m deep, the place of the wing between the two pool courts and of the second pool, the depth of the ' +
    'entrance house, the pool\'s size; the drawing of the corner with shops is taken as the east side, in the colours of the newer pictures. ' +
    'IN NO PICTURE: the north side, left plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cf', material: { stone: '#4a4a4f', glass: '#1c2733', coat: .3, light: '#ffdca6' } });
    var DK = R.L.paint('#47464b', .02), DK2 = R.L.paint('#37373b', .02), WH = R.L.paint('#d9d6d2', .02), OR = R.L.paint('#c2552f', .03), ROOF = R.L.paint('#8f8c88', .01), EDGE = R.L.paint('#e4e2de', .03), WOOD = R.L.paint('#8a5a3c', .03),
      GL = R.L.paint('#5e7280', .04), LIT = R.L.paint('#b99a68', .55, '#ffd89c'), FR = R.L.paint('#d8d6d2', .02), RAIL = R.L.mesh('#1c1c1f', .5, .14), SLB = R.L.paint('#4a494d', .02), SHOP = R.L.paint('#a98a5a', .5, '#ffd9a0'), BLK = R.L.paint('#232326', .01), CHR = R.L.paint('#b9bec4', .03),
      WATER = R.L.paint('#2f93a8', .06), DECK = R.L.paving('#a8988a', 1.2), SAND = R.L.concrete(.01, '#a39a8c');
    var HX = 92, HY = 51.5, H = 15.4, FZ = [0, 3.6, 7.2, 10.8], cnt = 0;
    /* a side of the building: s metres along it, z up, o out from it */
    function side(A, B, flip) {
      var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l, rot = Math.atan2(y, x), f = { l: l };
      function m(a, b) { return flip ? [l - b, l - a] : [a, b]; }
      f.at = function (s, o) { if (flip) s = l - s; return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; };
      function raw(s, o) { return [A[0] + x * s + y * o, A[1] + y * s - x * o]; }
      f.flat = function (a, b, z0, z1, o, L) { var q = m(a, b); R.walls([raw(q[0], o), raw(q[1], o)], z0, z1, L, z0, 0, true); };
      f.box = function (a, b, z0, z1, o0, o1, L, top) { var q = m(a, b), p = raw((q[0] + q[1]) / 2, (o0 + o1) / 2); R.box(p[0], p[1], z0, q[1] - q[0], o1 - o0, z1 - z0, rot, L, top || L); };
      f.win = function (a, b, z0, z1, o, L) { f.flat(a - .09, b + .09, z0 - .09, z1 + .09, o + .03, FR); L = L || ((cnt++ * 7) % 11 < 4 ? LIT : GL); f.flat(a, b, z0, z1, o + .06, L); f.flat((a + b) / 2 - .04, (a + b) / 2 + .04, z0, z1, o + .08, FR); };
      f.wins = function (a, b, o, fl) { (fl || [0, 1, 2, 3]).forEach(function (k) { f.win(a, b, FZ[k] + .8, FZ[k] + 2.65, o || 0); }); };
      /* stacked balconies in a dark recess: door, slab, rail */
      f.balc = function (a, b, o, out, fl) { (fl || [1, 2, 3]).forEach(function (k) { var z = FZ[k]; f.flat(a, b, z + .05, z + 3.2, o + .02, DK2); f.win(a + .5, a + .5 + Math.min(2.2, (b - a) * .55), z + .15, z + 2.5, o + .02); f.box(a, b, z - .25, z + .05, o, o + out, SLB); f.flat(a, b, z + .05, z + 1.15, o + out, RAIL); f.flat(a, b, z + 1.12, z + 1.2, o + out + .02, BLK); }); };
      /* an upside-down U standing out from the wall */
      f.portal = function (a, b, w, zt, bz, o, L) { f.box(a, a + w, 0, zt, 0, o, L); f.box(b - w, b, 0, zt, 0, o, L); f.box(a + w, b - w, zt - bz, zt, 0, o, L); };
      /* a picture frame round windows: sides w wide, z0..z1, with a bar in the middle when mid */
      f.frame = function (a, b, z0, z1, w, o, L, mid) { f.box(a, a + w, z0, z1, 0, o, L); f.box(b - w, b, z0, z1, 0, o, L); f.box(a + w, b - w, z1 - w, z1, 0, o, L); f.box(a + w, b - w, z0, z0 + w, 0, o, L); if (mid) f.box(a + w, b - w, (z0 + z1) / 2 - w / 2, (z0 + z1) / 2 + w / 2, 0, o, L); };
      return f;
    }
    var S = side([-HX, -HY], [HX, -HY]), W = side([-HX, HY], [-HX, -HY], true), E = side([HX, -HY], [HX, HY]);

    /* ================= the wings round the court ================= */
    var D = 18.5, C0 = -27.5, C1 = -3, OUT = [[-HX, -HY], [C0, -HY], [C0, -HY + D], [-HX + D, -HY + D], [-HX + D, HY - D], [HX - D, HY - D], [HX - D, -HY + D], [C1, -HY + D], [C1, -HY], [HX, -HY], [HX, HY], [-HX, HY]];
    R.walls(OUT, 0, H, DK); R.cap(OUT, [], H - .5, ROOF);
    var ins = [[-HX + .35, -HY + .35], [C0 - .35, -HY + .35], [C0 - .35, -HY + D - .35], [-HX + D - .35, -HY + D - .35], [-HX + D - .35, HY - D + .35], [HX - D + .35, HY - D + .35], [HX - D + .35, -HY + D - .35], [C1 + .35, -HY + D - .35], [C1 + .35, -HY + .35], [HX - .35, -HY + .35], [HX - .35, HY - .35], [-HX + .35, HY - .35]];
    R.walls(ins.slice().reverse(), H - .5, H, DK2); R.cap(OUT, [ins.slice().reverse()], H, EDGE);
    [[-60, -42], [-82, 0], [-40, 42], [10, 42], [60, 42], [82, 5], [35, -42], [70, -42]].forEach(function (q, i) { R.box(q[0], q[1], H - .5, i % 2 ? 7 : 5, 4, 1.3, 0, DK2, ROOF); });

    /* a corner block with balconies round the corner (south-west, north-west): white walls, white-edged slabs, a post */
    function corner(sy) {
      var x = -HX, y = sy * HY, bx = x + 9.5, by = y - sy * 10.8, o = .9, r = K.orient([[x - o, y + sy * o], [bx, y + sy * o], [bx, by], [x - o, by]], true), T = 15.55;
      R.walls(r, 0, T, WH); var f = side([x - o, sy < 0 ? by : y + sy * o], [x - o, sy < 0 ? y + sy * o : by], sy < 0), g = sy < 0 ? side([x - o, y - o], [bx, y - o]) : side([bx, y + o], [x - o, y + o], true);
      [f, g].forEach(function (h, j) { h.flat(.0, 7.4, 0, 13.4, .03, DK2); h.flat(0, 7.6, 13.4, T, .05, DK); FZ.forEach(function (z) { h.win(3, 5.6, z + .15, z + 2.6, .05); }); if (!j) h.wins(8.9, 10.7, 0); });
      [3.3, 7, 10.7].forEach(function (z) { var a = x - o - 1.5, b = y + sy * (o + 1.5), ex = x + 6.6, ey = y - sy * 6.6, L = K.orient([[a, b], [ex, b], [ex, y + sy * o], [x - o, y + sy * o], [x - o, ey], [a, ey]], true);
        R.walls(L, z, z + .32, EDGE); R.cap(L, [], z + .32, SLB); R.cap(L, [], z, SLB, true); var P = [[ex, b], [a, b], [a, ey]]; R.walls(P, z + .32, z + 1.4, RAIL, 0, 0, true); R.walls(P.slice().reverse(), z + .32, z + 1.4, RAIL, 0, 0, true); });
      R.box(x - o - 1.1, y + sy * (o + 1.1), 0, .8, .8, 13.4, 0, WH); var q = K.orient([[x - o - 1.8, y + sy * (o + 1.8)], [bx + .5, y + sy * (o + 1.8)], [bx + .5, by - sy * .4], [x - o - 1.8, by - sy * .4]], true);
      R.walls(q, T, T + .45, EDGE); R.cap(q, [], T + .45, ROOF); R.cap(q, [], T, DK, true);
    }
    corner(-1); corner(1);

    /* ================= the west side, from the hotel's drawing from the air (metres north of the south-west corner) ================= */
    W.wins(11.8, 13.6); W.balc(15.9, 18.9, 0, 1); W.box(19.2, 20.5, 0, 15.9, 0, 1.1, WH); W.box(10.9, 19.2, 14.6, 15.9, 0, 1.1, WH); W.wins(21, 22.4);
    W.box(22.9, 26.6, 4.4, 16.9, 0, 1, WH); W.wins(24, 25.6, 1, [1, 2, 3]); W.box(26.6, 39.8, 16, 16.9, 0, 1, WH); W.box(26.6, 32.6, 4.4, 6.1, 0, 1, WH); W.box(22.9, 24, 0, 4.4, 0, 1, WH); W.frame(26.8, 31.9, 7.7, 15.3, 1, 1.5, OR, true); W.balc(27.8, 30.9, 0, .7, [2, 3]); W.wins(32.6, 34, 0); W.box(34.6, 39.8, 0, 16, 0, 1, WH); W.flat(36.6, 38, .8, 13.5, 1.02, DK2);
    W.wins(40.8, 42.3); W.wins(43.3, 44.8); W.box(47.2, 51.1, 0, 16.4, 0, 1, WH); W.box(45.4, 47.2, 15, 16.4, 0, 1, WH); W.wins(45.5, 46.9);
    W.wins(51.6, 53); W.box(42.6, 62.5, 16.2, 17, 0, 1, WH); W.box(58.2, 62.5, 4.2, 16.2, 0, 1, WH); W.wins(59.4, 61, 1, [1, 2, 3]); W.box(53.3, 58.2, 4.2, 5.6, 0, 1, WH); W.frame(53.3, 57.9, 7.8, 15.5, 1, 1.5, OR, true); W.balc(54.3, 56.9, 0, .7, [2, 3]);
    W.wins(63.3, 64.9); W.box(65.9, 68.4, 0, 16.6, 0, 1, WH); W.box(68.4, 75.6, 15.2, 16.6, 0, 1, WH); W.balc(69, 72, 0, .9); W.wins(73.2, 74.8); W.box(75.6, 92.2, 0, 16.3, 0, .9, WH); W.wins(88, 89.8, .9);

    /* ================= the south front: the same drawing, and the hotel's drawing of the whole front (metres east of the corner) ================= */
    S.box(9.8, 10.9, 4, 14.8, 0, .7, OR); S.wins(11.2, 12.6); S.portal(12.9, 30.4, 2.2, 16.4, 1.2, 1.1, WH); S.frame(16.5, 22.9, 7.6, 15.1, .9, 1.5, WH, false); S.wins(17.6, 18.6, 0, [2, 3]); S.balc(19.4, 22, 0, .7, [2, 3]); S.box(15.1, 22.9, 4.6, 6.1, 0, 1.1, WH); S.wins(23.6, 25.2); S.wins(16.6, 18.4, 0, [0]);
    S.wins(26, 27.6); S.wins(30.9, 32.2); S.box(32.7, 36, 4.4, 16.4, 0, 1, WH); S.wins(33.7, 35.2, 1, [1, 2, 3]); S.box(32.7, 43.4, 15.3, 16.4, 0, 1, WH); S.box(32.7, 43.4, 3.6, 5.2, 0, 1, WH); S.frame(36.1, 41.7, 5.6, 14.8, 1, 1.6, OR, true); S.balc(37.1, 40.7, 0, .7, [2, 3]); S.box(43.5, 48.6, 0, 16.4, 0, 1.1, WH); S.flat(45.2, 46.8, .8, 14, 1.12, DK2);
    S.wins(49.2, 50.5); S.frame(50.8, 57, 7.1, 14.5, .9, 1.4, WH, true); S.balc(52, 55.6, 0, .7, [2, 3]); S.wins(57.4, 58.6); S.box(58.8, 64.5, 4.4, 16.2, 0, 1.2, WH); S.flat(59, 64.3, 0, 4.4, .05, DK2);
    S.box(89, 95.8, 4.4, 16.2, 0, 1.2, WH); S.flat(89.2, 95.6, 0, 4.4, .05, DK2);
    S.frame(96.6, 103.6, 6.6, 14.6, 1, 1.4, WH, false); S.wins(97.9, 99, 0, [2, 3]); S.balc(100, 102.5, 0, .7, [2, 3]); S.wins(97.9, 99.5, 0, [0]); S.wins(104.2, 105.8); S.balc(107.5, 110.7, 0, 1.3); S.wins(111.6, 113.3);
    S.box(114, 117.8, 0, 16.4, 0, 1, WH); S.wins(115.1, 116.7, 1); S.box(117.8, 125, 15.6, 16.4, 0, 1, WH); S.frame(118.5, 124.8, 5.6, 14.9, 1, 1.6, OR, false); S.wins(119.8, 121.2, 0, [2, 3]); S.balc(121.6, 123.8, 0, .6, [2, 3]); S.wins(125.7, 127.2); S.balc(129.3, 132.6, 0, 1.3); S.wins(133.6, 135.2);
    // the end block: two metres forward and a floor's parapet higher
    var T2 = 18.1, B = K.orient([[HX - 46.4, -HY - 2], [HX + 1, -HY - 2], [HX + 1, -HY + 20.8], [HX - 46.4, -HY + 20.8]], true);
    R.walls(B, 0, T2, DK); R.cap(B, [], T2, ROOF); var S2 = side([HX - 46.4, -HY - 2], [HX + 1, -HY - 2]);
    S2.box(0, 5.4, 3.8, 18.5, 0, .9, WH); S2.box(5.4, 24, 17.2, 18.5, 0, .9, WH); S2.box(5.4, 9, 3.8, 4.8, 0, .9, WH); S2.wins(6.2, 7.6, 0, [1, 2, 3]); S2.frame(9.4, 17.4, 5.4, 15.4, 1, 1.4, WH, false); S2.wins(10.9, 12.1, 0, [2, 3]); S2.balc(13, 16.2, 0, .7, [2, 3]); S2.wins(18.4, 20.1); S2.wins(21, 22.6);
    [27.5, 31, 34.5].forEach(function (s) { S2.wins(s, s + 1.7, 0, [0, 1, 2, 3]); });
    /* the corner with the shops: a wide window band on top, two rows of three, shop glass below, a white ledge between */
    function tower(f, a, flip) {
      function p(u, v) { return flip ? [a - v, a - u] : [a + u, a + v]; }
      function each(u0, u1, n, z0, z1, L) { for (var i = 0; i < n; i++) { var w = (u1 - u0) / n, q = p(u0 + w * i + .06, u0 + w * (i + 1) - .06); f.flat(q[0], q[1], z0, z1, .05, L); } }
      var q = p(1, 12.2); f.flat(q[0], q[1], 12.1, 15.6, .03, BLK); each(1.1, 12.1, 7, 12.2, 15.5, GL);
      [[7.2, 8.9], [9.9, 11.6]].forEach(function (z) { [1.3, 5.2, 9].forEach(function (u) { q = p(u, u + 3); f.win(q[0], q[1], z[0], z[1], 0); }); }); q = p(1, 12.2); f.flat(q[0], q[1], 0, 3.4, .03, BLK); each(1.1, 12.1, 7, .3, 3.2, SHOP);
      R.glow(f.at(p(6, 6.1)[0], 2)[0], f.at(p(6, 6.1)[0], 2)[1], .15, 9, 4, Math.PI / 2, '#ffdca8', .25);
    }
    var E2 = side([HX + 1, -HY - 2], [HX + 1, -HY + 20.8]); tower(E2, 0, false); S2.box(34, 47.4, 5.6, 6.4, 0, 1, WH); E2.box(-1, 21, 5.6, 6.4, 0, 1, WH); E2.box(12.8, 20.8, 5.6, 16.6, 0, .8, WH); E2.wins(16, 17.8, .8, [1, 2, 3]);
    var RR = K.orient([[HX - 46.9, -HY - 3.4], [HX + 2.4, -HY - 3.4], [HX + 2.4, -HY + 21.3], [HX - 46.9, -HY + 21.3]], true); R.walls(RR, T2, T2 + .4, EDGE); R.cap(RR, [], T2 + .4, ROOF); R.cap(RR, [], T2, DK, true);

    /* ================= the east side, on Decatur Boulevard, from the drawing of the corner with the shops (metres north of that corner) ================= */
    E.wins(22.8, 24.4, 0, [1, 2, 3]); E.balc(25, 29, 0, 1); E.wins(30.6, 31.8, 0, [1, 2, 3]); E.portal(33.2, 55.3, 1.9, 16.2, 1.1, 1, WH); E.balc(37, 42, 0, .9); E.wins(43, 44.4, 0, [1, 2, 3]); E.frame(45.2, 53.7, 6.6, 14, .9, 1.3, WH, true); E.wins(46.6, 48, 0, [2, 3]); E.balc(49.4, 52.4, 0, .7, [2, 3]); E.wins(55.6, 57, 0, [1, 2, 3]); E.balc(57.8, 61.4, 0, .9);
    E.box(64.5, 67, 0, 16.4, 0, 1, WH); E.wins(67.6, 69.2, 0, [1, 2, 3]); E.wins(71, 72.6, 0, [1, 2, 3]); E.box(73.6, 75.4, 0, 16.4, 0, 1, WH); E.box(67, 73.6, 15.3, 16.4, 0, 1, WH); E.wins(76.4, 78.4, 0, [1, 2, 3]); E.box(31.1, 81.8, 3.7, 5, 0, 1.2, WH); [[25.3, 31.9], [36.5, 42.4], [46.4, 51.4], [54.8, 59.6], [68, 73]].forEach(function (q) { E.flat(q[0], q[1], 0, 3.3, .04, BLK); E.flat(q[0] + .15, q[1] - .15, .3, 3.1, .07, SHOP); });
    var N2 = K.orient([[HX - 18, HY - 20.8], [HX + 1, HY - 20.8], [HX + 1, HY + .6], [HX - 18, HY + .6]], true); R.walls(N2, 0, T2, DK); var E3 = side([HX + 1, HY - 20.8], [HX + 1, HY + .6]); tower(E3, 21.4, true); E3.box(.2, 8.2, 5.6, 16.6, 0, .8, WH); E3.wins(3, 4.8, .8, [1, 2, 3]); E3.box(0, 21.6, 5.6, 6.4, 0, 1, WH);
    var N3 = K.orient([[HX - 18.4, HY - 21.3], [HX + 2.4, HY - 21.3], [HX + 2.4, HY + 1.6], [HX - 18.4, HY + 1.6]], true); R.walls(N3, T2, T2 + .4, EDGE); R.cap(N3, [], T2 + .4, ROOF); R.cap(N3, [], T2, DK, true);

    /* ================= the entrance house: two tall floors, white, timber and glass, a flat canopy, the chrome ring ================= */
    var CB = [[C0, -HY - .6], [C1, -HY - .6], [C1, -HY + 22], [C0, -HY + 22]], CF = side([C0, -HY - .6], [C1, -HY - .6]); R.walls(CB, 0, 12.4, WH); R.cap(CB, [], 12, ROOF); R.walls([[C0 + .3, -HY - .3], [C0 + .3, -HY + 21.7], [C1 - .3, -HY + 21.7], [C1 - .3, -HY - .3]], 12, 12.4, WH);
    CF.box(4.6, 17.9, 11, 12.4, 0, 1.3, WH); CF.box(4.6, 5.3, 0, 11, 0, 1.3, WH); CF.box(17.2, 17.9, 4.4, 11, 0, 1.3, WH); CF.flat(5.3, 17.2, 0, 11, .04, WOOD);
    function glaze(f, a, b, z0, z1, n) { f.flat(a - .1, b + .1, z0 - .1, z1 + .1, .06, BLK); for (var i = 0; i < n; i++) f.flat(a + (b - a) * i / n + .06, a + (b - a) * (i + 1) / n - .06, z0, z1, .1, SHOP); }
    glaze(CF, 6.4, 11.4, .3, 4.2, 5); glaze(CF, 6.4, 11.4, 5.2, 8.6, 5); glaze(CF, 12.6, 16.8, .3, 4.2, 4); glaze(CF, 12.6, 16.8, 5, 8.6, 4); glaze(CF, 1.2, 2.8, 5, 9.6, 1); glaze(CF, 1.2, 2.8, .5, 3.8, 1); glaze(CF, 18.8, 23, 6, 8.8, 2); CF.flat(17.9, 24.3, 0, 4.4, .05, WOOD); glaze(CF, 18.4, 21.4, .3, 4, 3);
    CF.box(4, 14.5, 4.7, 5.15, 1.5, 12.5, BLK); CF.flat(4.1, 14.4, 4.72, 4.76, 1.6, SHOP); [[4.5, 12], [14, 12], [14, 7]].forEach(function (q) { var p = CF.at(q[0], q[1]); R.box(p[0], p[1], 0, .35, .35, 4.7, 0, BLK); }); var gp = CF.at(9, 7); R.glow(gp[0], gp[1], .15, 9, 8, 0, '#ffdca8', .4);
    var rc = CF.at(5, 21); for (var i = 0; i < 20; i++) { var u = i / 20 * Math.PI * 2, v = (i + 1) / 20 * Math.PI * 2; R.member([rc[0] + 2.1 * Math.cos(u), rc[1], 3.2 + 2.1 * Math.sin(u)], [rc[0] + 2.1 * Math.cos(v), rc[1], 3.2 + 2.1 * Math.sin(v)], .8, .8, CHR); } R.box(rc[0], rc[1], 0, 1.2, 1, .5, 0, DK2);

    /* ================= the court: the round pool and the fronts that look on it, from the hotel's photographs ================= */
    var px = (C0 + C1) / 2, py = 3; 
    function circ(r, n) { var P = []; for (var k = 0; k < n; k++) P.push([px + r * Math.cos(k / n * 6.28319), py + r * Math.sin(k / n * 6.28319)]); return P; }
    R.cap([[-HX + D, -HY + D], [24, -HY + D], [24, HY - D], [-HX + D, HY - D]], [circ(21, 36).reverse()], .1, SAND); R.cap(circ(21, 36), [circ(9.7, 36).reverse()], .1, DECK);   // no surface lies over another here: each keeps its own edge on the sloping land
    R.walls(circ(9.7, 36), .1, .4, EDGE); R.cap(circ(9.7, 36), [circ(9.1, 36).reverse()], .4, EDGE); R.cap(circ(9.1, 36), [], .38, WATER);
    for (i = 0; i < 12; i++) { var an = (i + .5) / 12 * 6.28319, ux = px + 14.5 * Math.cos(an), uy = py + 14.5 * Math.sin(an); R.cyl(ux, uy, .05, .1, 2.5, 5, BLK); R.facePoly([[[ux - 1.5, uy - 1.5], 2.4], [[ux + 1.5, uy - 1.5], 2.4], [[ux + 1.5, uy + 1.5], 2.4], [[ux - 1.5, uy + 1.5], 2.4]], OR, { toward: [0, 0, 1] }); }
    var IN = side([-HX + D, HY - D], [HX - D, HY - D]), IW = side([-HX + D, -HY + D], [-HX + D, HY - D]), IE = side([HX - D, HY - D], [HX - D, -HY + D]), c = px + HX - D;
    IN.frame(c - 7, c + 7, 3.4, 15, 1, 1.2, OR, false); IN.wins(c - 5.4, c - 3.6, 0, [1, 2, 3]); IN.wins(c - 1.8, c, 0, [1, 2, 3]); IN.balc(c + 2, c + 5.8, 0, .9); IN.wins(c + 8, c + 9.7); IN.wins(c - 10, c - 8.3); IN.portal(c + 11, c + 21, 1, 15.6, 1, 1.1, WH); IN.wins(c + 13, c + 14.7); IN.wins(c + 17, c + 18.7);
    // a wing across the court: the pictures show two separate pool courts, so something parts them. Where it stands is ASSUMED, and it is plain
    var M0 = 24, M1 = 42.5, YS = -HY + D, YN = HY - D, MW = side([M0, YN], [M0, YS]), ME = side([M1, YS], [M1, YN]); R.walls([[M0, YN], [M0, YS]], 0, H, DK, 0, 0, true); R.walls([[M1, YS], [M1, YN]], 0, H, DK, 0, 0, true); R.cap([[M0, YS], [M1, YS], [M1, YN], [M0, YN]], [], H - .5, ROOF);
    [[M0, M0 + .35], [M1 - .35, M1]].forEach(function (q) { R.cap([[q[0], YS], [q[1], YS], [q[1], YN], [q[0], YN]], [], H, EDGE); });
    var qx = (M1 + HX - D) / 2; function rr(w, h) { return [[qx - w / 2, -h / 2], [qx + w / 2, -h / 2], [qx + w / 2, h / 2], [qx - w / 2, h / 2]]; } R.cap([[M1, YS], [HX - D, YS], [HX - D, YN], [M1, YN]], [rr(17, 40).reverse()], .1, SAND); R.cap(rr(17, 40), [rr(9.4, 24.6).reverse()], .1, DECK); R.cap(rr(9.4, 24.6), [rr(8.6, 23.8).reverse()], .4, EDGE); R.walls(rr(9.4, 24.6), .1, .4, EDGE); R.cap(rr(8.6, 23.8), [], .38, WATER);
    [MW, ME, IN, IW, IE].forEach(function (f, j) { j -= 2; if (j < 0) j = 1; else if (j > 0) j = 1; for (var s = 3; s < f.l - 4; s += 7.2) { var ix = f === IN ? HX - D - s : 0; if (f === IN && (ix > M0 - 3 && ix < M1 + 1)) continue; if (j || s < c - 14 || s > c + 22) f.wins(s, s + 1.7); } });

    var r = R.finish();
    r.masks = [K.rect(0, 0, 2 * HX + 4, 2 * HY + 4, 0)];
    if (/[?&]lmstats=(1|otonomus)/.test(location.search)) console.log('LMSTATS L-otonomus tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
