/* Landmark: CasaBlanca Resort, West Mesquite Boulevard, Mesquite. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w13.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Heights, towers, windows, lagoon: read by us from four photographs fitted together (2007, 2008, 2008 and the resort's own drone picture, uploaded September 2026). Nine floors: published.
   - Colors: the drone picture of 2026 (cream and dark brown). The older pictures show it pink and green.
   - Casino roofs behind the towers, the pool side and the south and east sides: drawn plainly.
   Metres east (x) and north (y) of the point -114.1015, 36.8020. */
(function () {
'use strict';
VDMModels.define('L-casablanca', {
  name: 'CasaBlanca Resort',
  category: 'Tourism',
  lng: -114.1015, lat: 36.8020,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Heights and towers fitted by us on four photographs of 2007 to 2026, good to about 1.5 m; nine floors as published. ' +
    'Colors as in the resort\'s picture of 2026. Assumed: the pool side of the hotel, the south and east walls of the casino, the depth of the towers on its roof.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b5a488', glass: '#33343a', coat: .5, light: '#ffd9a0' } });
    var P = R.L.paint, i, k;
    var CREAM = P('#b8a78b', .02), CREAM2 = P('#a5967d', .02), TRIM = P('#7f7366', .02), ROOF = P('#a19c93', .01), TILE = R.L.tile('#3f3a3a', 1, .05), FRAME = P('#a9a294', .02), DARK = P('#25262a', .01), PANE = P('#33363c', .02), LIT = P('#c79a5c', .35, '#ffd9a0'),
      SOFFIT = P('#756b5e', .02), UNIT = P('#77756f', .01), ROCK = R.L.stoneBlock('#6d5647'), FOAM = P('#b9c2c2', .06), WHITE = P('#b9b6ae', .03);
    function ccw(r) { return K.orient(r, true); }
    function strip(pts, y0, y1, L) { R.walls(pts, y0, y1, L, y0, 0, true); }
    function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    // a flat-roofed part: wall, parapet, the roof a little below its top
    function block(r, zr, zp, y0, L) { r = ccw(r); var inn = K.offset(r, .4); y0 = y0 || 0; R.walls(r, y0, zp, L || CREAM, y0); R.asRoof(function () { R.band(r, inn, zp, zp, CREAM); R.walls(inn.slice().reverse(), zr, zp, CREAM2, zr); R.cap(inn, [], zr, ROOF); }); }
    function box(x, y, y0, w, d, h, L, T) { R.box(x, y, y0, w, d, h, 0, L, T || L); }
    // a four-sided tile roof, steeper toward its point
    function rect(x, y, w, d) { return [[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]]; }
    function peak(x, y, w, d, z, h, ov, bend) { var a = rect(x, y, w + 2 * ov, d + 2 * ov), m = 1 - (bend || .5), b = rect(x, y, (w + 2 * ov) * m, (d + 2 * ov) * m), q, n;
      R.walls(a, z - .25, z + .1, TRIM, z - .25); R.cap(a, [], z - .25, SOFFIT, true);
      R.asRoof(function () { for (q = 0; q < 4; q++) { n = (q + 1) % 4; var zm = z + .1 + h * (bend ? .36 : .5); R.facePoly([[a[q], z + .1], [a[n], z + .1], [b[n], zm], [b[q], zm]], TILE); R.facePoly([[b[q], zm], [b[n], zm], [[x, y], z + h]], TILE); } }); }
    // a plain square tower: shaft, moulding, roof
    function tower(x, y, w, d, y0, ze, za, bend) { R.walls(rect(x, y, w, d), y0, ze, CREAM, y0); var c = rect(x, y, w + .5, d + .5); R.walls(c, ze - 1, ze - .25, CREAM2, ze - 1); R.cap(c, [], ze - 1, SOFFIT, true); peak(x, y, w, d, ze, za - ze, .75, bend); }
    // a tower with an open lantern on top
    function lantern(x, y, w, d, y0, zl, ze, za) { var r = rect(x, y, w, d), c = rect(x, y, w + .5, d + .5), q; R.walls(r, y0, zl - .5, CREAM, y0); R.walls(c, zl - .5, zl, TRIM, zl - .5); R.cap(c, [], zl - .5, SOFFIT, true); R.cap(c, [], zl, CREAM2);
      R.walls(rect(x, y, w * .7, d * .7), zl, ze, CREAM, zl); [[0, -1, 1, 0], [1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1]].forEach(function (v) { var px = x + v[0] * (w * .35 + .06), py = y + v[1] * (d * .35 + .06), hw = .75; strip([[px - v[2] * hw, py - v[3] * hw], [px + v[2] * hw, py + v[3] * hw]], zl + .3, ze - .6, DARK); });
      peak(x, y, w * .7, d * .7, ze, za - ze, w * .15 + .5, .5); }

    /* ================= the hotel: nine floors, three straight parts, stepped at the bend ================= */
    var H = 24.2, W0 = [-63.1, 20.5], U = [-.698, -.716], N = [.716, -.698];
    function F(t, o) { return [W0[0] + U[0] * t + N[0] * (o || 0), W0[1] + U[1] * t + N[1] * (o || 0)]; }                                      // t along the slanted front, o = in from it
    block([[-16.3, 23.9], [-53.4, 22.9], F(0, 5), F(20.4, 5), F(20.4), F(49.7), F(49.7, 3), F(57.3, 3), [-105, -26], [-109.8, -30.5], [-109.4, -67.2], [-85.2, -66.7], [-85.7, -36.7], [-46.7, 3.4], [-16.3, 3.8]], H - .9, H);
    block([F(0), F(11.4), F(11.4, 5.2), F(0, 5.2)], 17.7, 18.5); block([F(11.4), F(20.4), F(20.4, 5.2), F(11.4, 5.2)], 20.2, 21); block([F(49.7), F(56.5), F(56.5, 3.2), F(49.7, 3.2)], 10.2, 11);
    [[12.7, 18.5], [21.7, 21]].forEach(function (q, m) { for (k = 0; k < 4; k++) { var t0 = q[0] - 1.3 - 1.3 + k * .325, zz = q[1] + [2.5, 3.2][m] * (1 - Math.sqrt(1 - Math.pow((k + .5) / 4, 2))); strip([F(t0, -.03), F(t0 + .325, -.03)], q[1] - .1, zz, CREAM); strip([F(t0 + .325, .4), F(t0, .4)], q[1] - .1, zz, CREAM2); } });
    // windows: s along a wall from A to B (outside on the right), nine rows
    var seed = 0;
    function win(A, B, s, z, w, h, small) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; function q(a, o) { return [A[0] + d[0] * a + d[1] * o, A[1] + d[1] * a - d[0] * o]; }
      seed = (seed * 37 + 11) % 101; if (!small) strip([q(s - w / 2 - .14, .05), q(s + w / 2 + .14, .05)], z - h / 2 - .14, z + h / 2 + .14, FRAME); strip([q(s - w / 2, .1), q(s + w / 2, .1)], z - h / 2, z + h / 2, seed < 4 && !small ? LIT : PANE); }
    var Z0 = 21.9, DZ = 2.55;
    function rows(A, B, cols, top, n) { cols.forEach(function (c) { for (var m = 0; m < n; m++) { var z = Z0 - DZ * m; if (z < top(c) - 1.3) win(A, B, c, z, 1.75, 1.35); } }); }
    var full = function () { return H; };
    rows([-16.3, 23.9], [-53.4, 22.9], [11, 17.7, 20.3, 26.9, 29.5, 35], full, 9);
    rows(F(0), F(57.3), [2, 7.1, 9.5, 15.3, 17.8, 23.7, 26.1, 31.9, 34.4, 40.1, 42.6, 48.2], function (c) { return c < 11.4 ? 18.5 : c < 20.4 ? 21 : H; }, 9);
    rows([-109.8, -30.5], [-109.4, -67.2], [6.2, 10.9, 13.1, 18.6, 20.8, 26.2, 28.4, 33.7], full, 9);
    [2.2, 8.5, 16.5].forEach(function (c, m) { win(F(0, 5), F(20.4, 5), c + 2, Z0, 1, 1.2, true); if (!m) win(F(0, 5), F(20.4, 5), c + 2, Z0 - DZ, 1, 1.2, true); });
    for (k = 0; k < 9; k++) { if (k < 5) win(F(49.7, 3), F(57.3, 3), 2.2, Z0 - DZ * k, 1, 1.2, true); }
    // the pool side: the same rows, assumed
    rows([-85.7, -36.7], [-46.7, 3.4], [5, 7.5, 14, 16.5, 23, 25.5, 32, 34.5, 41, 43.5, 50, 52.5], full, 9); rows([-85.2, -66.7], [-85.7, -36.7], [3.5, 9, 11.5, 18, 20.5, 26], full, 9); rows([-46.7, 3.4], [-16.3, 3.8], [5, 7.5, 14, 16.5], full, 9);
    // stair towers of the hotel
    tower(-56.6, 18.6, 8.2, 6.4, 0, 25.6, 28.6); tower(-108.7, -28, 7.6, 6.6, 0, 25.6, 28.4); tower(-104.2, -64.4, 10.4, 5.2, 23, 25.7, 28.2); tower(-47.6, .9, 3.8, 3.2, 0, 26.6, 28.4); tower(-88.5, -36.5, 3.8, 3.2, 0, 26.6, 28.4);
    for (k = 0; k < 8; k++) { var zk = Z0 - DZ * k; win([-52.5, 21.8], [-60.7, 21.8], 2.4, zk, .95, 1.2, true); win([-52.5, 21.8], [-60.7, 21.8], 5.6, zk, .95, 1.2, true); if (k < 2) win([-60.7, 21.8], [-60.7, 15.4], 3.2, zk, .95, 1.2, true); win([-112.5, -24.7], [-112.5, -31.3], 2, zk, .95, 1.2, true); win([-112.5, -24.7], [-112.5, -31.3], 4.6, zk, .95, 1.2, true); }
    box(-34, 13, H - .9, 17, 3.2, 1.9, UNIT); box(-24, 9, H - .9, 6, 2.6, 2.4, UNIT); [[-70, 2], [-84, -13], [-97, -46]].forEach(function (q) { box(q[0], q[1], H - .9, 3, 2.2, 1.5, UNIT); });

    /* ================= the tall block and the main tower, where hotel and casino meet ================= */
    var TB = [[-15.5, 23.6], [-15.5, .5], [-5.5, .5], [-5.5, 23.6]]; block(TB, 28.9, 29.9); var tb = K.offset(ccw(TB), -.14); R.walls(tb, 28.4, 28.8, TRIM, 28.4); R.walls(tb, 27.4, 27.7, TRIM, 27.4);
    lantern(-19.6, 23.8, 8.4, 7.4, 0, 31, 34.7, 39); R.walls(rect(-19.6, 23.8, 8.7, 7.7), 28.9, 29.3, TRIM, 28.9); tower(-12.9, 2.6, 4.6, 4, 28.9, 31, 32.8, .01);

    /* ================= the casino: one long white roof, a higher part in the middle, towers on it ================= */
    block([[-7.1, 55.3], [-7.1, 33.4], [-16.3, 23.9], [-16.3, 3.8], [-8.1, 3.8], [5.4, 18.1], [13.6, 10], [13.6, -2.4], [9.3, -6.7], [4.5, -1.9], [-1.8, -8.1], [4.5, -21.9], [52.7, -68.2], [68.6, -52.4], [63.3, -48.1], [71, -40.5], [60.4, -31], [81.1, -9.5], [88.4, -16.2], [96.6, -8.1], [99.5, -11], [113.4, 3.4], [93.2, 22.9], [89.3, 22.9], [89.3, 27.7], [81.6, 27.7], [81.1, 40.1], [86.4, 40.1], [86.4, 48.6], [81.6, 48.6], [81.6, 56.3], [72.9, 55.8], [60.4, 67.7], [60.4, 75.3], [12.7, 74.9]], 11, 12.3);
    block([[25.6, 30.5], [78, 30.5], [78, 50], [68, 55], [61, 60.8], [25.6, 60.8]], 15.2, 15.8, 10.9);
    lantern(38, 27.4, 8.4, 7.6, 10.9, 22, 25.6, 30); lantern(19.6, 76.2, 8, 7.4, 0, 16.9, 20.4, 25.2);
    tower(40.6, 60.2, 9, 8, 10.9, 20.6, 26.4, .5); tower(58.3, 45.6, 7, 6.8, 15.1, 22.8, 26.8); tower(52.5, 63.6, 7, 6.6, 10.9, 19.6, 24.2, .5); tower(69.5, 43.5, 6, 6, 15.1, 19.4, 22.4); tower(30.2, 47.8, 8.6, 9.2, 10.9, 17.5, 19.2); tower(57, 73.4, 9, 7.6, 0, 13.6, 18.2);
    tower(-3.6, 45.6, 8, 7.8, 0, 15.9, 19.2); R.walls(rect(-3.6, 45.6, 8.3, 8.1), 13.2, 13.6, TRIM, 13.2); strip([[-7.68, 48], [-7.68, 43.2]], .1, 11.4, CREAM2);
    // the tiled porch along the wall between that tower and the hotel
    var PA = [[-7.2, 41.4], [-7.2, 33.4], [-14.6, 25.8]], PB = [[-10.6, 41.4], [-10.6, 34.8], [-17, 28.2]]; for (k = 0; k < 2; k++) { (function (a, b, c, d) { R.asRoof(function () { R.facePoly([[c, 5.2], [d, 5.2], [b, 8.2], [a, 8.2]], TILE, { toward: [-60, 80, 60] }); }); })(PA[k], PA[k + 1], PB[k], PB[k + 1]); }
    strip(PB, 4.8, 5.2, TRIM); strip([[-7.25, 41], [-7.25, 33.6]], .1, 4.8, CREAM2); strip([[-7.3, 38.6], [-7.3, 35.4]], .1, 3, DARK);
    [[2, 38], [8, 27], [21, 24], [34, 6], [48, 14], [30, -20], [52, -30], [62, 4], [80, 8], [48, -48], [10, 60], [22, 40]].forEach(function (q, m) { box(q[0], q[1], 10.9, 3 + (m % 3), 2.4, 1.9 + .5 * (m % 2), UNIT); });

    /* ================= the arched drive-up entrance ================= */
    var A0 = [-3.7, 90.6], A1 = [-23.5, 70.6], A2 = [-7.1, 55.3], A3 = [12.7, 74.9];
    function arches(A, B, list, z0, zc, zt) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], s = 0; function q(a, o) { return [A[0] + d[0] * a + d[1] * (o || 0), A[1] + d[1] * a - d[0] * (o || 0)]; }
      function post(a, b) { R.walls(ccw([q(a), q(b), q(b, -1.6), q(a, -1.6)]), 0, zt, CREAM, 0); R.walls(ccw([q(a - .15, .18), q(b + .15, .18), q(b + .15, -1.75), q(a - .15, -1.75)]), z0 - .7, z0, TRIM, z0 - .7); }
      list.forEach(function (g) { post(s, g[0]); for (var m = 0; m < 8; m++) { var a = g[0] + (g[1] - g[0]) * m / 8, b = g[0] + (g[1] - g[0]) * (m + 1) / 8, za = z0 + (zc - z0) * Math.sqrt(1 - Math.pow(m / 4 - 1, 2)), zb = z0 + (zc - z0) * Math.sqrt(1 - Math.pow((m + 1) / 4 - 1, 2));
          R.facePoly([[q(a), za], [q(b), zb], [q(b), zt], [q(a), zt]], CREAM, { toward: [q(a, 50)[0], q(a, 50)[1], 5] }); R.facePoly([[q(a), za], [q(b), zb], [q(b, -1.6), zb], [q(a, -1.6), za]], CREAM2, { down: true }); } s = g[1]; }); post(s, l); }
    arches(A0, A1, [[2, 7.8], [10.6, 17.4], [20.2, 26.1]], 4.9, 6.9, 7.8); arches(A1, A2, [[2, 9.2], [12, 19.4]], 4.9, 6.9, 7.8); arches(A3, A0, [[3.4, 10.8], [13.4, 20.7]], 4.9, 6.9, 7.8);
    var pc = ccw([A0, A1, A2, A3]); R.cap(pc, [], 7.7, SOFFIT, true); var pe = K.offset(pc, -1.1); R.walls(pe, 7.8, 8.5, TRIM, 7.8); R.cap(pe, [], 7.8, SOFFIT, true); strip([[-6, 56.6], [11.4, 73.8]], .1, 7.7, DARK);
    R.asRoof(function () { R.hip(-5.4, 72.9, 30.4, 24.7, .788, 8.5, 3.6, TILE); });

    /* ================= the lagoon in front, its rock waterfall, palms and pines ================= */
    // the lagoon is also a mask (the map's bushes keep off it); a mask sinks the land 4 m, so the bank's walls go 5 m down on both sides
    var LAG = [[-23.3, 83], [-19.5, 92], [-21.1, 99.7], [-30, 103], [-44.4, 108], [-57.5, 117.5], [-66, 124.6], [-81.6, 124.8], [-88.6, 118.9], [-97.6, 112.8], [-105.6, 111], [-112, 110.4], [-115.4, 107.2], [-117.2, 102.6], [-117.2, 97.2], [-113.8, 90], [-107, 82.6], [-95, 75.4], [-87.6, 75.4], [-86.8, 82.3], [-93.2, 89.7], [-92.4, 95.8], [-86.1, 98.1], [-70.4, 94.4], [-58.9, 97.2], [-49.5, 95.9], [-40.8, 87.2]], BANK = P('#7a6b5c', .01), W1 = P('#44706c', .03), W2 = P('#588481', .03);
    var lr = ccw(LAG), lo = K.offset(lr, -1.4), li = K.offset(lr, 1.6); R.walls(lo, -5, .32, BANK, -5); R.band(lo, lr, .32, .24, BANK); R.walls(lr.slice().reverse(), -5, .24, BANK, -5); R.band(lr, li, .1, .1, W2); R.cap(li, [], .1, W1);
    var ns = []; for (k = 0; k < 80; k++) ns.push(R.rand());
    function mound(a, r, water) { var c = Math.cos(a), s = Math.sin(a), n = ns[(Math.round(a / 6.28318 * 16) % 16) * 5 + Math.min(4, Math.floor(r * 4.9))], rr = r * (water ? 1 : .86 + .28 * n), x = 20 * rr * c, y = 11 * rr * s, h = 5 * (1 - r * r);
      return [-38 + x * .9 + y * .436, 117 - x * .436 + y * .9, water ? h : r > .97 ? -.6 : h + (n - .55) * 2.4 * (r > .1 ? 1 : 0)]; }
    R.surface(function (u, v) { return mound(u * 6.28318, 1 - v * .98); }, 16, 5, ROCK, { from: [-38, 117, -20] });
    // three falls, each in steps: a flat ledge, then a drop
    [[3.65, 4.45], [3.12, 3.35], [5, 5.25]].forEach(function (g, m) { R.surface(function (u, v) { var st = Math.round(v * 8), rd = 1.04 - Math.ceil(st / 2) * .19, rh = 1.04 - Math.floor((st + 1) / 2) * .19, p = mound(g[0] + (g[1] - g[0]) * u, rd, true), q = 5 * (1 - Math.pow(Math.min(1, Math.max(0, 1.04 - Math.floor(st / 2 + .5) * .19)), 2)) + .75; return [p[0], p[1], st === 0 ? .1 : q + .12 * Math.sin(u * 19 + st)]; }, m ? 2 : 5, 8, FOAM, { from: [-38, 117, -20] }); });
    for (k = 0; k < 9; k++) { var ba = 2.9 + k * .32, bp = mound(ba, 1.02 + .08 * ns[k], true), bs = 1.2 + 1.3 * ns[k + 20]; R.lathe(bp[0], bp[1], [[bs, -.4], [bs * .9, bs * .6], [.05, bs]], 5, ROCK, ns[k + 40] * 6); }
    R.cyl(-71.6, 85.5, 2.1, 0, .5, 8, WHITE); for (k = 0; k < 6; k++) R.cyl(-71.6 + 1.8 * Math.cos(k * 1.047), 85.5 + 1.8 * Math.sin(k * 1.047), .11, .5, 3, 4, WHITE); R.cone(-71.6, 85.5, 2.5, 3, 1.5, WHITE, 8);
    R.cyl(-117.5, 47.6, .16, 0, 24, 5, WHITE);
    function palm(x, y, h) { var a = 6.28 * R.rand(), LF = R.L.leaf('#46562f', .3); R.lathe(x, y, [[.3, 0], [.2, h]], 4, P('#6a5a48', .02));
      for (var q = 0; q < 7; q++) { var b = a + q * .8976, c = Math.cos(b), s = Math.sin(b), l = 2.3 + .7 * R.rand(), d = 1 + R.rand(); R.surface(function (u, v) { var w = .55 * (1 - .8 * u) * (v - .5) * 2; return [x + c * l * u - s * w, y + s * l * u + c * w, h + .9 * u - d * u * u * 1.6]; }, 2, 1, LF, { both: true }); } }
    [[-12.6, 84.6], [-9.4, 88.4], [-17, 80], [-22, 75.6], [-27, 71], [-20, 62.6], [-13.4, 57], [-14, 48], [-13.4, 42.4], [-19, 31], [-22.6, 30.2], [-48.6, 28.4], [-59.5, 27], [-64.4, 25.4], [-71.8, 18.6], [-81, 9], [-90, -1], [-98, -10], [-114, -22], [-115, -38], [-115, -50], [-99.6, 117], [-109, 114.6], [-118.4, 109.4], [-120.4, 99], [-112.6, 84.6], [-101, 76], [4, 85.8], [10, 82]].forEach(function (p) { palm(p[0], p[1], 8.5 + 3.5 * R.rand()); });
    [[-46, 82], [-54, 88], [-60, 80], [-66, 90], [-52, 74], [-62, 70], [-76, 72], [-44, 72], [-36, 78], [-34, 64], [-70, 64], [-78, 88], [-48, 62], [-30, 52]].forEach(function (p) { R.tree(p[0], p[1], { h: 8 + 3 * R.rand(), r: 2.6 + .7 * R.rand(), color: '#33452f' }); });

    var r = R.finish();
    // the map's own shapes give way inside these two outlines only: the resort, and the lagoon (the small open court at [9, 6] is taken in: the middle of the map's ring falls there)
    r.masks = [[[-3.7, 90.6], [-23.5, 70.6], [-7.1, 55.3], [-7.1, 33.4], [-16.3, 23.9], [-53.4, 22.9], [-53.4, 20.5], [-63.1, 20.5], [-103.1, -20.5], [-109.8, -30.5], [-109.4, -67.2], [-85.2, -66.7], [-85.7, -36.7], [-46.7, 3.4], [-8.1, 3.8], [-1.8, -8.1], [4.5, -21.9], [52.7, -68.2], [68.6, -52.4], [71, -40.5], [60.4, -31], [81.1, -9.5], [96.6, -8.1], [99.5, -11], [113.4, 3.4], [93.2, 22.9], [86.4, 48.6], [81.6, 56.3], [60.4, 67.7], [60.4, 75.3], [12.7, 74.9]], LAG];
    return r;
  }
});
})();
