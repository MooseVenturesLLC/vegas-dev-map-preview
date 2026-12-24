/* Landmark: Summerlin Hospital Medical Center, 89144: the two long six-floor wings, the green front between them, the stone entrance with its canopy, the blank tan tower, the north wing, the low hall and its emergency front.
   Sources, every figure and its error: models/notes-zip-w30.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Fronts: measured by us, with fitted cameras, in nine pictures on the landscape architect's project page (one of 16 November 2009, eight of 26 April 2010). Measuring only: the pictures are not in this project.
   - Not seen in any picture, so plain and assumed: the backs of the west and south wings, the back and the far end of the north wing, all sides of the low hall toward the south and east but the emergency front, every roof box on the hall.
   - No name is drawn: it is too small to read at the map's distance. The separate office house and the garage stay the map's own blocks. */
(function () {
'use strict';
VDMModels.define('L-summerlin-hospital', {
  name: 'Summerlin Hospital',
  category: 'Non-Tourism',
  lng: -115.318024, lat: 36.180730,
  clear: 0, rot: 0, drape: false,
  note: 'South-west and north sides as photographed in 2009 and 2010, measured by us; the other sides and the boxes on the low roof are plain and assumed. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9c8', material: { stone: '#8f856f', glass: '#1c2c30', coat: .2, light: '#ffe2b8' } });
    var P = R.L.paint, i, j;
    var CREAM = P('#90866f', .02), CREAMJ = P('#7f7662', .01), TAN = P('#847863', .02), TANJ = P('#746a57', .01), CAP = P('#a0967f', .02), GREEN = P('#596860', .02), GREENJ = P('#4b5852', .01), SLAB = P('#4f5e56', .02), SLABJ = P('#414e48', .01),
      SCREEN = P('#36443f', .01), SCREENJ = P('#2a3531', .01), METAL = P('#7a837d', .02), METALJ = P('#69716c', .01), FRAME = P('#707d77', .01), PANE = P('#1d2f33', .02), BLIND = P('#2b484c', .02), LIT = P('#9c8f78', .3, '#ffe6c4'),
      STONE = R.L.stoneBlock('#80604f'), STONEP = P('#80604f', .02), DARK = P('#1d2221', .01), SOFF = P('#3e4643', .01), LOWW = P('#847d6d', .01), RED = P('#8c2622', .05), UNIT = P('#6e6f6a', .01), UNITT = P('#85847c', .01), TEAL = P('#1f5553', .02);
    /* places are meters east and north of [-115.3168, 36.1810], the zero of our plan; O moves them to the model's own zero at the foot of the entrance */
    var OX = -110.04, OY = -29.97, B0 = -2.5, BH = -7.5, EPS = .05;
    function O(p) { return [p[0] - OX, p[1] - OY]; }
    function ring(a) { return K.orient(a.map(O), true); }
    // a front: s meters along it from a, d meters out of it
    function front(a, e, n, off) { var l = Math.hypot(e[0], e[1]), ex = e[0] / l, ey = e[1] / l, s = (ey * n[0] - ex * n[1]) > 0 ? 1 : -1, nx = ey * s, ny = -ex * s, q = O(a); off = off || 0;
      return { p: function (u, d) { return [q[0] + ex * u + nx * (d + off), q[1] + ey * u + ny * (d + off)]; }, n: [nx, ny, 0], rot: Math.atan2(ey, ex) }; }
    function on(F, s0, s1, z0, z1, d, L) { R.facePoly([[F.p(s0, d), z0], [F.p(s1, d), z0], [F.p(s1, d), z1], [F.p(s0, d), z1]], L, { toward: F.n }); }
    function poly(F, q, d, L) { R.facePoly(q.map(function (v) { return [F.p(v[0], d), v[1]]; }), L, { toward: F.n }); }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1, L, 0); }
    function sheet(r, z, L) { R.asRoof(function () { R.cap(r, [], z, L); }); }
    // a house with a flat roof behind a low edge
    function flat(r, z0, z, d, L, Rf, w) { var k = K.offset(r, w || .4); wall(r, z0, z, L); R.asRoof(function () { R.band(r, k, z, z, CAP); }); wall(k.slice().reverse(), z - d, z, L); sheet(k, z - d, Rf); }
    // a solid piece standing on a front, from d0 to d1 out of it
    function out(F, s0, s1, d0, d1, z0, z1, L, Tp, open) { var r = K.orient([F.p(s0, d0), F.p(s1, d0), F.p(s1, d1), F.p(s0, d1)], true); wall(r, z0, z1, L); sheet(r, z1, Tp || L); if (open) R.cap(r, [], z0, open, true); }
    // a window: gray-green frame, dark glass, a bar with two small panes below it
    function win(F, s, z, w, h, d) { var a = s - w / 2, b = s + w / 2, y0 = z - h / 2, y1 = z + h / 2, c = R.rand(), l = c < .07;
      on(F, a, b, y0, y1, d + EPS, FRAME); on(F, a + .13, b - .13, y0 + .52, y1 - .13, d + .1, l ? LIT : c < .7 ? BLIND : PANE); on(F, a + .13, s - .05, y0 + .12, y0 + .4, d + .1, PANE); on(F, s + .05, b - .13, y0 + .12, y0 + .4, d + .1, PANE); }
    var ROWS = [24, 19.95, 15.9, 11.87, 7.8];
    // plain openings on a side no picture shows
    function plain(F, s0, step, n, zmin) { for (var a = 0; a < n; a++) ROWS.forEach(function (z) { if (z > (zmin || 0)) on(F, s0 + a * step - .75, s0 + a * step + .75, z - .75, z + .75, EPS, PANE); }); }
    function joints(F, s0, s1, Z, L, d) { Z.forEach(function (z) { on(F, s0, s1, z - .05, z + .05, d || .03, L); }); }
    // the small gray-green spout boxes cut into the roof edge
    function spout(F, s, z) { out(F, s - .27, s + .27, -.45, .16, z - .95, z + .12, SLAB); }
    // horizontal ribs
    function ribs(F, s0, s1, z0, z1, step, L, d) { for (var z = z0 + step; z < z1 - .1; z += step) on(F, s0, s1, z - .09, z + .09, d, L); }
    var JZ = [6.05, 9, 10.1, 13.1, 14.2, 17.1, 18.2, 21.2, 22.3, 25.2, 26.4];

    /* outline corners, as our map draws them */
    var p15 = [-193.6, -16.9], p16 = [-116.4, -34.6], p17 = [-95.7, -20.2], p21 = [-101.5, -84.2], p0 = [-80.7, -89], p1 = [-67.2, -25.5], pN = [-87.24, -19.1];
    var W = front(p16, [-.9747, .2235], [-.2235, -.9747]), S = front([-91.8, -39.9], [-.2139, -.9769], [-.9769, .2139]), G2 = front(p16, [20.7, 14.4], [.57, -.82]);
    var RW = Math.atan2(.2235, -.9747), RS = Math.atan2(-.9769, -.2139), RA = Math.atan2(.844, -.536);

    /* 1. the west wing */
    flat(ring([p15, p16, [-115, -16.9], [-122.2, -15.9], [-120.8, -8.2], [-191.2, 8.6], [-193.6, -1.5], [-190.7, -2.4]]), B0, 28.2, .9, CREAM, R.L.roof(.325, RW, 0, 0));
    joints(W, 20.4, 79.15, JZ, CREAMJ); joints(W, 11.95, 16.1, JZ, CREAMJ); for (i = 0; i < 7; i++) on(W, 76.8 - i * 8.14 - .04, 76.8 - i * 8.14 + .04, 4.6, 27.2, .03, CREAMJ);
    for (j = 0; j < 14; j++) ROWS.forEach(function (z) { win(W, 74.75 - 4.07 * j, z, 1.55, 1.55, 0); }); ROWS.forEach(function (z) { win(W, 14, z, 1.55, 1.55, 0); });
    for (j = 0; j < 7; j++) spout(W, 72.72 - 8.14 * j, 28.2);
    for (j = 3; j < 14; j++) { var a = 74.75 - 4.07 * j; on(W, a - .68, a + .68, 1.25, 4, EPS, FRAME); if (j < 12) on(W, a - .56, a + .56, 1.35, 2.55, .1, PANE); }
    plain(front([-120.8, -8.2], [-70.4, 16.8], [.2, 1]), 5, 4.07, 16, 0);

    /* 2. the ribbed green slabs that part the wings from the front */
    [[W, 16.17, 20.36, 3.4, 30.6], [S, -7, -2.5, 3.2, 31]].forEach(function (q) { var F = q[0], a = q[1], b = q[2], n = q[3], t = q[4]; out(F, a, b, -4, n, B0, t, SLAB);
      ribs(F, a, b, 5, t, .85, SLABJ, n + .03); [[b, 1], [a, -1]].forEach(function (e) { for (var z = 5.85; z < t - .1; z += .85) R.facePoly([[F.p(e[0] + e[1] * .03, 0), z - .09], [F.p(e[0] + e[1] * .03, n), z - .09], [F.p(e[0] + e[1] * .03, n), z + .09], [F.p(e[0] + e[1] * .03, 0), z + .09]], SLABJ, { toward: [Math.cos(F.rot) * e[1], Math.sin(F.rot) * e[1], 0] }); }); });

    /* 3. the green front: one facet in the wing's plane, one turned toward the entrance */
    var core = ring([p16, p17, [-92.3, -5.8], [-105, -8], [-115, -16.9]]); flat(core, B0, 28, .9, TAN, R.L.roof(.325, RW, 0, 0));
    out(W, 0, 11.9, -.6, .12, B0, 29.1, GREEN); out(G2, 0, 24.6, -.6, .12, B0, 29.1, GREEN);
    joints(W, .02, 11.88, [5.7, 9.7, 13.8, 17.8, 21.9, 25.9], GREENJ, .15); joints(G2, .02, 24.58, [5.7, 9.7, 13.8, 17.8, 21.9, 25.9], GREENJ, .15);
    ROWS.forEach(function (z) { on(W, 4.26, 10.25, z - .72, z + .72, .17, FRAME); for (j = 0; j < 4; j++) { on(W, 4.38 + j * 1.46, 5.72 + j * 1.46, z - .15, z + .6, .22, (j * 3 + Math.round(z)) % 9 === 1 ? LIT : BLIND); on(W, 4.38 + j * 1.46, 5.72 + j * 1.46, z - .6, z - .27, .22, PANE); }
      win(W, 1.93, z, 1.3, 1.44, .12); [1.4, 5.9, 10, 14.1].forEach(function (s) { win(G2, s, z, .95, 1.4, .12); }); });
    on(G2, 21.3, 21.5, 5, 29, .17, CAP);
    poly(W, [[8.2, 26.75], [7.3, 27.45], [6.9, 27.3], [6.1, 28.4], [5.4, 27.6], [5.1, 27.75], [3.7, 26.75]], .17, TEAL);   // the hospital's mountain mark

    /* 4. the blank tan tower with its step on the north side */
    var T0 = [-65.8, -11.6], td = [-.9768, .2138], tn = [.2138, .9768], TN = front(T0, td, tn), tp = function (s, d) { return [T0[0] + td[0] * s + tn[0] * d, T0[1] + td[1] * s + tn[1] * d]; };
    var tower = ring([p17, [-69.2, -26], T0, tp(14.5, 0), tp(14.5, -1), tp(27.1, -1)]); flat(tower, B0, 31, 1, TAN, R.L.roof(.32, RW, 0, 0));
    joints(TN, .02, 14.48, [9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29], TANJ); joints(TN, 14.6, 27.05, [9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29], TANJ, -.97); on(TN, 17.4, 20.6, 24.3, 25.5, -.94, SLABJ);
    var TS = front([-69.2, -26], [-26.5, 5.8], [-.2, -1]); joints(TS, 18, 27, [13, 15, 17, 19, 21, 23, 25, 27, 29], TANJ);
    var dish = O(tp(24.5, -4)); R.cyl(dish[0], dish[1], .1, 30, 31.7, 6, METAL); R.lathe(dish[0], dish[1], [[0, 31.6], [.8, 31.9], [1.05, 32.4]], 10, CAP);

    /* 5. the south wing: it stands out over a ground floor set back behind stone piers */
    var ES = front(p21, [20.8, -4.8], [-.23, -.97]), upper = ring([pN, p21, p0, p1]), ZU = 4.6;
    flat(upper, ZU, 27.6, .9, CREAM, R.L.roof(.325, RS, 0, 0)); R.cap(upper, [], ZU, SOFF, true);
    wall(K.orient([S.p(-3, -3), S.p(42.1, -3), ES.p(21.2, -3), O(p1), O(pN)], true), B0, ZU, LOWW);
    on(S, -2.5, 42.1, 2.32, ZU, -2.95, SCREEN); on(S, -2, 41.8, .9, 2.32, -2.95, DARK); for (j = 0; j < 22; j++) on(S, -1.9 + j * 2, .0 + j * 2 - .06, 1, 2.24, -2.9, (j * 5) % 7 === 2 ? LIT : PANE);
    [.6, 8.7, 16.8, 24.9, 32.7, 36.8, 44.25].forEach(function (s) { var g = function (h, d) { return K.orient([S.p(s - h, -1.5), S.p(s + h, -1.5), S.p(s + h, d), S.p(s - h, d)], true); }; R.band(g(.98, .25), g(.78, .06), B0, ZU, STONE); });
    on(ES, 3, 21, 2.32, ZU, -2.95, SCREEN); [7.2, 13.9, 20.4].forEach(function (s) { out(ES, s - .8, s + .8, -1.5, .06, B0, ZU, STONE); });
    joints(S, -2.4, 45.05, JZ, CREAMJ); joints(S, -21.2, -7.1, JZ, CREAMJ); joints(ES, .05, 21.3, JZ, CREAMJ); for (i = 0; i < 6; i++) on(S, 5.46 + i * 8, 5.54 + i * 8, ZU + .1, 26.6, .03, CREAMJ);
    for (j = 0; j < 10; j++) ROWS.forEach(function (z) { win(S, -.44 + 4 * j, z, 1.55, 1.55, 0); }); [-8.4, -12.4, -16.4, -20.3].forEach(function (s) { ROWS.forEach(function (z) { if (z > 11) win(S, s, z, 1.45, 1.55, 0); }); });
    [2.25, 5.8, 14.4, 18].forEach(function (s, k) { ROWS.forEach(function (z) { if (k < 2) win(ES, s, z, 1.3, 1.5, 0); else on(ES, s - .65, s + .65, z - .75, z + .75, EPS, PANE); }); });
    [-18.2, -10.65, 1.6, 9.6, 17.6, 25.6, 33.6, 41.6].forEach(function (s) { spout(S, s, 27.6); });
    plain(front(p0, [13.5, 63.5], [1, -.2]), 5, 4, 14, 7);
    // its dark green plant screen on the roof: west side measured, depth and north end assumed
    out(S, -8, 8.4, -14, -5.5, 26.5, 30.2, SCREEN, SCREENJ); for (j = 0; j < 10; j++) out(S, -6.8 + j * 1.58, -6.2 + j * 1.58, -5.5, -5.15, 27, 30.2, SCREENJ);

    /* 6. the entrance: curved stone wall, stone block above it, green box, canopy on one stone pier */
    var LOW = [[-141, -37.3], [-135.8, -38.1], [-131.5, -39.2], [-127, -39], [-121.1, -36.1], [-116.9, -33.9], [-112.1, -31]], lowr = ring(LOW.concat([[-114, -30], [-116.4, -34.4], [-139.4, -29.2]]));
    if (lowr.length === 10) { wall(lowr, B0, 4.86, STONE); sheet(lowr, 4.6, R.L.roof(.32, RW, 0, 0)); }
    [[1, .5], [2, .28], [2, .72], [3, .25], [3, .7], [4, .5], [5, .5]].forEach(function (q) { var A = LOW[q[0]], B = LOW[q[0] + 1], F = front(A, [B[0] - A[0], B[1] - A[1]], [-.4, -1]), c = Math.hypot(B[0] - A[0], B[1] - A[1]) * q[1]; on(F, c - .5, c + .5, 1.5, 2.7, EPS, FRAME); on(F, c - .4, c + .4, 1.6, 2.6, .1, PANE); });
    wall(ring([[-112.1, -31], [-99.7, -33.4], [-95.9, -20.6]]), B0, 11.7, STONE); sheet(ring([[-112.1, -31], [-99.7, -33.4], [-95.9, -20.6]]), 11.5, R.L.roof(.32, RW, 0, 0));
    var UB = front([-112.1, -31], [12.4, -2.4], [-.2, -1]); [2.6, 5.5, 8.4, 11.3].forEach(function (s) { on(UB, s - .68, s + .68, 7.1, 8.5, EPS, FRAME); on(UB, s - .56, s + .56, 7.22, 8.38, .1, PANE); });
    var box = ring([[-99, -33.1], [-96.2, -39.9], [-91.2, -37.4], [-88.5, -25], [-95.9, -20.6]]); wall(box, B0, 12.2, GREEN); sheet(box, 12.05, R.L.roof(.34, RS, 0, 0));
    var GB = front([-99, -33.1], [2.8, -6.8], [-1, -.3]); joints(GB, .02, 7.33, [7.5, 9, 10.6], GREENJ); on(GB, 3.6, 3.68, 6.4, 12.1, .03, GREENJ); on(GB, 1.2, 5.2, B0, 2.6, EPS, FRAME); on(GB, 1.35, 5.05, B0, 2.45, .1, PANE); on(GB, 3.1, 3.3, B0, 2.5, .14, FRAME);
    var c1 = [-113.3, -47], c2 = [-107.5, -52], can = ring([c1, c2, [-95.2, -38.6], [-98.6, -32.4], [-111, -32.6]]); wall(can, 4.2, 6.3, GREEN); sheet(can, 6.25, R.L.roof(.34, RS, 0, 0)); R.cap(can, [], 4.2, SOFF, true);
    // a stone pier: a spreading foot and a slim block that goes up through the canopy's edge
    function pier(x, y, rot, w0, w1, z1, wu, du, zt) { var q = O([x, y]), z0 = B0 - 1; R.band(K.rect(q[0], q[1], w0, w0 * .8, rot), K.rect(q[0], q[1], w1, w1 * .72, rot), z0, z1, STONE); R.cap(K.rect(q[0], q[1], w1, w1 * .72, rot), [], z1, STONEP); R.box(q[0], q[1], z1, wu, du, zt - z1, rot, STONE, STONEP); }
    pier(-110.6, -49.1, Math.atan2(-5, 5.8), 4.1, 2.75, 3.3, 2.15, 1.7, 7.3);

    /* 7. the north wing */
    var A = front([-88.5, -1], [-.536, .844], [.844, .536], -3), arm = ring([[-88.5, -1], [-118.4, 46.1], [-138.6, 33.1], [-110.2, -13]]);
    arm = K.orient([A.p(-4, 0), A.p(55.8, 0), O([-138.6, 33.1]), O([-110.2, -13]), O([-98, -9])], true); flat(arm, B0, 27.4, .9, CREAM, R.L.roof(.325, RA, 0, 0));
    joints(A, -3.9, 55.75, JZ.slice(1), CREAMJ); for (j = 0; j < 15; j++) ROWS.forEach(function (z) { win(A, -1.65 + 3.8 * j, z, 1.5, 1.5, 0); }); for (j = 0; j < 7; j++) spout(A, 4.05 + 7.6 * j, 27.4);
    plain(front([-138.6, 33.1], [28.4, -46.1], [-.85, -.5]), 5, 3.8, 11, 7);
    out(A, 7, 31, -15.5, -6.5, 26.4, 32.4, SCREEN, SCREENJ); [7.4, 8.9, 10.4, 11.9, 26, 27.3, 28.6, 29.9].forEach(function (s) { out(A, s, s + .65, -6.5, -6.05, 26.6, 32.4, SCREENJ); }); on(A, 14, 20, 29.2, 31, -6.46, SCREENJ);

    /* 8. the ribbed metal roof houses of the west wing */
    [[[[-184.6, -4.2], [-187, -13.3], [-167.5, -17.8], [-165.1, -8.7]], 30.6], [[[-149.6, -11.5], [-152, -20.6], [-131.2, -25.3], [-129.3, -16.2]], 31.8]].forEach(function (q) { var a = q[0], r = ring(a); wall(r, 27, q[1], METAL); sheet(r, q[1], METALJ);
      ribs(front(a[1], [a[2][0] - a[1][0], a[2][1] - a[1][1]], [-.2, -1]), .02, Math.hypot(a[2][0] - a[1][0], a[2][1] - a[1][1]) - .02, 27.6, q[1], .6, METALJ, .03); });

    /* 9. the low hall, its north front and the entrance there */
    var hall = [[-35.4, -57.2], [-31.6, -64], [37.4, -20.2], [29.7, -7.7], [44.2, .9], [54.8, -11.1], [59.1, -8.2], [52.8, 8.6], [50.9, 7.6], [45.1, 16.3], [42.2, 14.4], [31.6, 30.7], [18.1, 22.5], [7.5, 38.9], [2.7, 35.5], [-1.7, 43.2], [-18.1, 68.7], [-31.6, 60.5], [-29.1, 56.7], [-65.3, 33.6], [-83.2, 37], [-110.6, 80.7], [-130.9, 68.2], [-116.9, 46.6], [-147.8, 26.9], [-153.6, 0], [-155, -8], [-105, -16], [-80, -35], [-70.6, -41.4], [-62.9, -42.3], [-49.4, -64]];
    var hr = ring(hall), RH = Math.atan2(.553, .833); flat(hr, BH, 6.5, .75, TAN, R.L.roof(.335, RH, 0, 0), .35);
    [[-29.1, 56.7, -65.3, 33.6], [-83.2, 37, -110.6, 80.7], [-49.4, -64, -35.4, -57.2], [-31.6, -64, 37.4, -20.2], [31.6, 30.7, 42.2, 14.4], [18.1, 22.5, 7.5, 38.9]].forEach(function (q, k) { var dx = q[2] - q[0], dy = q[3] - q[1], l = Math.hypot(dx, dy), nn = [[-.54, .84], [.85, .53], [.44, -.9], [.54, -.84], [.84, .54], [-.84, -.54]][k]; if (k === 5) nn = [.84, .54]; var F = front([q[0], q[1]], [dx, dy], nn); joints(F, .05, l - .05, [1.8, 4.2], TANJ);
      for (var s = 7.2; s < l - 3; s += 7.2) on(F, s - .04, s + .04, -3, 5.6, .03, TANJ);
      if (k === 1) { on(F, 3.7, 6.4, 1.35, 2, EPS, PANE); [[13, 13.9], [16.2, 17.4]].forEach(function (w) { on(F, w[0] - .08, w[1] + .08, .57, 2.08, EPS, FRAME); on(F, w[0], w[1], .65, 2, .1, PANE); }); on(F, 18.2, 20.2, B0, 2.3, EPS, DARK); on(F, 18.4, 20, 2.45, 2.85, EPS, TEAL); } });
    var nc = ring([[-65.4, 33.9], [-67.9, 47], [-79, 48.4], [-83.1, 37.2]]); wall(nc, 4.4, 5.9, GREEN); sheet(nc, 5.85, R.L.roof(.34, RH, 0, 0)); R.cap(nc, [], 4.4, SOFF, true); pier(-72, 47.3, Math.atan2(1.4, -11.1), 3.6, 2.5, 3.3, 2, 1.6, 7.3);
    var ND = front([-65.3, 33.6], [-17.9, 3.4], [.2, 1]); on(ND, 6.5, 12.5, -3, 2.4, EPS, FRAME); on(ND, 6.7, 9.4, -3, 2.25, .1, PANE); on(ND, 9.6, 12.3, -3, 2.25, .1, LIT);

    /* 10. the emergency front, toward the north-east: a flat wall over deep openings for the ambulances */
    var E = front([9.9, 50.9], [-16.4, 25.5], [.84, .54]), EL = 30.3, ZE = 4.2, ZO = 1.6, er = ring([[-1.7, 43.2], [9.9, 50.9], [-6.5, 76.4], [-18.1, 68.7]]);
    (function () { var q = [E.p(0, 0), E.p(EL, 0), O([-18.1, 68.7]), O([-1.7, 43.2])], k = K.offset(er, .35), D = -7, w = function (a, b, z0, z1, L) { R.walls([a, b], z0, z1, L, 0, 0, true); };
      w(q[1], q[2], BH, ZE, TAN); w(q[3], q[0], BH, ZE, TAN); R.asRoof(function () { R.band(er, k, ZE, ZE, CAP); }); wall(k.slice().reverse(), ZE - .7, ZE, TAN); sheet(k, ZE - .7, R.L.roof(.325, RH, 0, 0));
      on(E, 0, EL, ZO, ZE, 0, TAN); [[0, 2.4], [15.5, 16.3], [27.6, EL]].forEach(function (s) { on(E, s[0], s[1], BH, ZO, 0, TAN); });
      [[2.4, 15.5], [16.3, 27.6]].forEach(function (s) { on(E, s[0], s[1], BH, ZO, D, DARK); R.facePoly([[E.p(s[0], D), ZO], [E.p(s[1], D), ZO], [E.p(s[1], 0), ZO], [E.p(s[0], 0), ZO]], SOFF, { down: true });
        [[s[0], 1], [s[1], -1]].forEach(function (e) { R.facePoly([[E.p(e[0], 0), BH], [E.p(e[0], D), BH], [E.p(e[0], D), ZO], [E.p(e[0], 0), ZO]], SOFF, { toward: [Math.cos(E.rot) * e[1], Math.sin(E.rot) * e[1], 0] }); }); }); })();
    /* the red word EMERGENCY of the pictures is left off: it does not read at the map's distance and the wall is likely, not proven */

    /* 11. boxes on the low roof: assumed, a hall of this size carries cooling units; number and places are ours */
    [[-30, -38], [-4, -27], [22, -12], [-46, -12], [-20, 4], [6, 14], [-34, 34], [-56, 14], [-78, 18], [26, 8], [44, 8], [-140, 14], [-10, 40]].forEach(function (p, k) { var q = O(p); R.asRoof(function () { R.box(q[0], q[1], 5.75, 3 + k % 3 * 1.2, 2.2 + k % 2 * .7, 1.5 + k % 4 * .25, RH, UNIT, UNITT); }); });
    [[-158.5, -18.6], [-159.7, -18.3]].forEach(function (p) { var q = O(p); R.cyl(q[0], q[1], .16, 27, 29.2, 6, METAL, METAL); });

    /* 12. palms: their feet read in the photograph of 2009 */
    [[-188.3, -21.9], [-181.6, -23.2], [-175, -24.4], [-161.8, -27.8], [-155.1, -29.4], [-141.9, -33.2], [-133.8, -43.6], [-124.4, -40.4], [-116.7, -53], [-108.7, -54.4], [-108.7, -71.4], [-116.6, -77.1]].forEach(function (p, k) { var q = O(p); R.palm(q[0], q[1], { h: 12.6 + k % 3 * .7 }); });

    var res = R.finish();
    /* small clearings round the true middle of each outline of the map that stands under this model; no far-ground point inside, nearest .56 m */
    function M(a) { return [[a[0], a[1]], [a[2], a[1]], [a[2], a[3]], [a[0], a[3]]].map(O); }
    res.masks = [[-70, -1.9, -57, 6.6], [-122.1, -23.7, -111, -10.7], [-87.2, -22.4, -77, -9.4], [-119.8, 7.1, -107.9, 20.1], [-148.4, -24.6, -138.7, -11.6], [-183.8, -17.3, -169.6, -3.1]].map(M);
    res.plants = [K.offset(hr, -1.5), K.offset(ring([p15, p16, [-91.8, -39.9], p21, p0, p1, [-88, -1], [-118.4, 46.1], [-138.6, 33.1], [-120.8, -8.2], [-191.2, 8.6]]), -1.5), ring([[-146, -44], [-100, -58], [-90, -38], [-100, -28], [-140, -28]]), ring([[-63, 33], [-64, 52], [-80, 52], [-86, 36]]), ring([[-3, 42], [16, 46], [-1, 78], [-22, 72]])];
    return res;
  }
});
})();
