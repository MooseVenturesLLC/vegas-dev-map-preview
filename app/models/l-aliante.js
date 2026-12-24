/* Landmark: Aliante Casino, Hotel and Spa, North Las Vegas, 89084. Not a project: no dot, no card.
   Sources: models/notes-zip-w25.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Tower, entrances and sign: measured from two photographs on Wikimedia Commons (20 October 2018 and 7 January 2012, CC BY-SA 4.0) and
     three of the designer's own pictures (about the opening in 2008, day not given), with cameras fitted to them. Places good to about half a meter, heights to about 1 m.
   - The name on the sign is left off on purpose: the newest picture of it is from 2018.
   - Our own inference: that the north block is the garage of six levels, and its deck height. No picture shows it, so it is plain. No picture shows the cinema or the roofs.
   Metres east (x) and north (y) of the point -115.1795, 36.2930; heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-aliante', {
  name: 'Aliante Casino, Hotel and Spa',
  category: 'Tourism',
  lng: -115.180167, lat: 36.292459,
  clear: 0, rot: 0,
  note: 'The hotel tower, the two entrances and the big sign after photographs of about 2008, 2012 and 2018, measured by us. The sign carries no name, because its newest picture is from 2018. ' +
    'Assumed: that the north block is the garage of six levels, all flat roofs, and the plain walls no picture shows. Outline is open map data.',
  build: function (K, info) {
    var OX = 60, OY = 60, G = -2, i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#8f8470', glass: '#1f4a4e', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, STUC = P('#94866c', .02), STUC2 = P('#8b7d64', .02), TILE = P('#9c8d73', .02), TILE2 = P('#85775f', .02), WHITE = P('#a8a08f', .02), EDGE = P('#8d8572', .01), SHADE = P('#5f594e', .01), GLASS = P('#1d4a50', .02), GLASS2 = P('#2a5f64', .02), LINE = P('#aaa392', .02), LIT = P('#a3937a', .3, '#ffe6c4'),
      ROOF = R.L.roof(.27, 0, 1, 1), ROOF2 = R.L.roof(.4, 0, 1, 0), BROWN = P('#3b2a23', .01), SOFF = P('#4d382d', .01), RUST = P('#6a4630', .02), STEEL = P('#4c3027', .01), STONE = P('#9a8a70', .02), PALE = P('#8f9190', .02), COLB = P('#5b4131', .01), DARK = P('#26282a', .01), BAND = P('#667383', .02), RED = P('#7a2a26', .02),
      GREEN = P('#3d7048', .05), BLUE = P('#3c6c80', .04), SCREEN = P('#1b2026', .02), BOARD = P('#8f8870', .05), TAN = P('#8b7b61', .02), DECK = P('#5c5852', .01), MARK = P('#8b877c', .01), CORE = P('#2f2b28', .01), COL = P('#6d675d', .01);
    function T(p) { return [p[0] + OX, p[1] + OY]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1, L, 0); }
    // the kit's own roof surface in flat pieces, without its painted skylights and machine yards
    function sheet(r, z, L, h) { K.triangulate(r, h || []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, z]; }), L, { toward: [0, 0, 1] }); }); }); }
    function under(r, z, L) { R.cap(r, [], z, L, true); }
    // a flat roof behind its wall: outer wall, light edge, inner wall, roof; hs: open courts
    function block(a, z, d, L, Rf, z0, e, ed, hs) { var r = ring(a), q = K.offset(r, e || .4); wall(r, z0 == null ? G : z0, z, L); R.asRoof(function () { R.band(r, q, z, z, ed || EDGE); }); R.walls(q.slice().reverse(), z - d, z, L, 0);
      hs = (hs || []).map(function (h) { return ring(h).reverse(); }); sheet(q, z - d, Rf, hs); hs.forEach(function (h) { R.walls(h, G, z - d, L, 0); }); }
    // a solid piece standing out of a front, from u a to b, n n0 to n1; o: a foot, no top and no back
    function out(f, a, b, z0, z1, n0, n1, L, Tp, o) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); if (o) return; strip([f(b, n0), f(a, n0)], z0, z1, L); var r = K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); sheet(r, z1, Tp || L); if (z0 > .5) under(r, z0, SHADE); }
    function slab(a, z0, z1, L, Tp, Bt) { var r = ring(a); wall(r, z0, z1, L); sheet(r, z1, Tp || L); under(r, z0, Bt || SHADE); }
    // a letter's stroke on a front, from (u0, z0) to (u1, z1), w wide
    function stroke(f, u0, z0, u1, z1, w, n, L) { var l = Math.hypot(u1 - u0, z1 - z0), x = -(z1 - z0) / l * w / 2, y = (u1 - u0) / l * w / 2, a = f(0, 0), b = f(0, 1); R.facePoly([[u0 - x, z0 - y], [u1 - x, z1 - y], [u1 + x, z1 + y], [u0 + x, z0 + y]].map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: [b[0] - a[0], b[1] - a[1], 0] }); }
    // the tower's own grid: u along the front from the south corner, v into the building
    function W(u, v) { return [-82 - .4819 * u + .8762 * v, -160.8 + .8762 * u + .4819 * v]; }
    function rect(u0, u1, v0, v1) { return [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)]; }

    /* ================= the hotel tower: nine levels ================= */
    var LT = 79.2, D = 19, GT = 31, ZB = 11.5, zl = function (k) { return 25.3 - 2.93 * k; }, PAR = 35.5, k;
    block(rect(47, LT, 0, D), PAR, .7, STUC, ROOF, G, .4, BROWN);
    wall(ring(rect(0, 47, 0, D)), G, 35.9, STUC);
    var A = F(W(LT, 0), W(0, 0)), B = F(W(0, D), W(LT, D)), S = F(W(0, 0), W(0, D)), N = F(W(LT, D), W(LT, 0));
    // a field of glass: the tall top level, thin white floor lines; tan bands from u t0 to t1
    function field(f, a, b, n, top, t0, t1, e0, e1) { on(f, a, b, ZB, top, n, GLASS); var q, m = Math.max(1, Math.round((b - a) / 5.2)); for (q = 1; q < m; q++) on(f, a + (b - a) * q / m - .06, a + (b - a) * q / m + .06, ZB, top, n + .04, GLASS2); on(f, a, b, zl(0) + 3.1, zl(0) + 3.2, n + .05, GLASS2);
      for (q = 0; q < 5; q++) { out(f, a - (e0 || 0), b + (e1 || 0), zl(q) - .13, zl(q) + .13, n, n + .35, LINE, LINE); if (t1 > t0) on(f, t0, t1, zl(q) + .13, zl(q) + 1, n + .12, STUC); } }
    // the front toward the parkway
    field(A, 0, LT - 47.5, .6, GT, 0, 0, .3, 0); field(A, LT - 29.3, LT, .6, GT, LT - 26.1, LT, 0, .3);
    out(A, LT - 47.5, LT - 46.1, 8, 32.2, 0, 1.3, WHITE); out(A, LT - 30.9, LT - 29.3, 7.5, 32.2, 0, 1.3, WHITE); out(A, LT - 41.4, LT - 40.7, 8, 35.9, 0, .35, WHITE);
    out(A, LT - 29.3, LT + 1.6, GT, 32.2, -1, 1.3, WHITE);
    on(A, LT - 26.1, LT - .1, 6, 8.8, .06, GLASS); [5.2, 10.4, 15.6, 20.8].forEach(function (u) { on(A, LT - 26.1 + u - .06, LT - 26.1 + u + .06, 6, 8.8, .1, GLASS2); });
    // the wall of raised stone squares, every other one tipped forward
    function tile(f, a, z, w, h, up) { var g = .08, t = up ? .12 : .5, b = up ? .5 : .12, p = function (u, y, n) { return [f(u, n), y]; }, o = f(0, 0), q = f(0, 1), d = f(1, 0), dn = [q[0] - o[0], q[1] - o[1], 0], du = [d[0] - o[0], d[1] - o[1], 0], u0 = a + g, u1 = a + w - g, y0 = z + g, y1 = z + h - g;
      R.facePoly([p(u0, y0, b), p(u1, y0, b), p(u1, y1, t), p(u0, y1, t)], TILE, { toward: [dn[0], dn[1], up ? .3 : -.3] });
      R.facePoly([p(u0, y0, 0), p(u0, y0, b), p(u0, y1, t), p(u0, y1, 0)], TILE2, { toward: [-du[0], -du[1], 0] }); R.facePoly([p(u1, y0, 0), p(u1, y0, b), p(u1, y1, t), p(u1, y1, 0)], TILE2, { toward: du }); }
    function tiles(f, a, z, w, h, nx, nz, s) { for (var x = 0; x < nx; x++) for (var y = 0; y < nz; y++) if ((x + y + (s || 0)) % 2 === 0) tile(f, a + x * w, z + y * h, w, h, (x + 2 * y) % 3 === 0); }
    tiles(A, LT - 40.6, 8.3, 1.6, 1.53, 6, 18, 0); tiles(A, LT - 30.9, 32.3, 1.62, 1.6, 19, 2, 0);
    // the end toward the freeway: tan wall, the glass wrapped round its far corner
    field(S, 13.2, D, .3, GT, 13.2, D, 0, .3); out(S, -1.3, D + 1.3, GT, 32.2, -.5, 1.3, WHITE); tiles(S, .1, 32.3, 1.62, 1.6, 3, 2, 1); out(S, 5.6, 6.2, 32.2, 35.9, 0, .35, WHITE);
    // the long side toward the freeway and the casino roof
    field(B, 0, 32.4, .5, GT, 0, 28.4, .3, 0); field(B, 48.4, LT, .5, GT, 0, 0, 0, .3); on(B, 35.9, 44.9, ZB, 30.6, .06, GLASS); [38.9, 41.9].forEach(function (u) { on(B, u - .06, u + .06, ZB, 30.6, .1, GLASS2); });
    out(B, 33.2, 35.9, 10, 32.2, 0, 1.3, WHITE); out(B, 45.6, 48.4, 10, 32.2, 0, 1.3, WHITE); out(B, -1.3, 33.2, GT, 32.2, -.5, 1.3, WHITE);
    // the end toward Elkhorn Road: glass at both corners, a white wall standing out between them, the wide white roof slab
    on(N, D - 4.2, D, ZB, GT, .06, GLASS); on(N, 0, D - 12.3, ZB, GT, .06, GLASS); for (k = 0; k < 5; k++) { on(N, D - 4.2, D + .6, zl(k) - .13, zl(k) + .13, .35, LINE); on(N, -.5, D - 12.3, zl(k) - .13, zl(k) + .13, .35, LINE); }
    out(N, D - 12.3, D - 4.2, 8, 30.4, 0, 3.9, PALE, SHADE);
    slab([W(46.1, -1.3), W(84.3, -1.3), W(84.3, D + 1.2), W(45.6, D + 1.2), W(45.6, D - 1), W(LT - 1, D - 1), W(LT - 1, 1), W(46.1, 1)], GT, 32.2, WHITE, WHITE, WHITE);
    // a few rooms with the light on
    [[6, 1], [14.5, 3], [24, 2], [27, 0], [56, 2], [66, 1], [73, 3]].forEach(function (a) { on(A, a[0], a[0] + 1.3, zl(a[1]) - 2.2, zl(a[1]) - .4, .66, LIT); });
    // the floating brown roof over the south half: thin edge, deep slope below
    (function () { var o = rect(-3.8, 50.6, -3.6, 22.6).map(T), n = rect(-.1, 47.1, -.1, 19.1).map(T), c = T(W(23, 9)), q; R.asRoof(function () { R.facePoly(o.map(function (p) { return [p, 37.3]; }), BROWN, { toward: [0, 0, 1] }); });
      for (q = 0; q < 4; q++) { var a = o[q], b = o[(q + 1) % 4], e = n[q], g = n[(q + 1) % 4], m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]]; R.facePoly([[a, 36.75], [b, 36.75], [b, 37.3], [a, 37.3]], BROWN, { toward: [m[0], m[1], 0] }); R.facePoly([[e, 35.6], [g, 35.6], [b, 36.75], [a, 36.75]], SOFF, { toward: [m[0] * .2, m[1] * .2, -20] }); } })();

    /* ================= the casino round it ================= */
    // the great hall: the outline with one flat roof, assumed
    block([[90.7, -3.4], [84.4, -2.9], [84.4, 15.8], [102.7, 15.8], [102.2, 29.7], [83.9, 29.7], [83.9, 61.2], [-66, 61.6], [-64.1, 57.5], [-104.6, 35.7], [-104.6, -122], [-65.4, -151.6], [-18.3, -125.8], [-23.1, -117.6], [22.2, -92.2], [18.3, -85.5], [44.9, -71.1], [43.9, -69.2], [49.2, -66.3], [48.2, -64.4], [55.5, -61], [55.5, -27.4], [90.7, -27.4]], 10.5, .7, STUC2, ROOF, G, .5, EDGE);
    // the long wall toward the freeway: pale panels between brown piers
    (function () { var f = F([-65.4, -151.6], [-18.3, -125.8]), c = [[0, 3.6], [8.6, 11.3], [23.7, 26.4], [38.7, 41.4], [50, 53.6]], q; for (q = 0; q < 5; q++) { out(f, c[q][0], Math.min(c[q][1], f.L), G, 10.7, 0, .5, COLB, COLB); if (q < 4) { on(f, c[q][1], c[q + 1][0], 2, 9.9, .08, PALE); on(f, c[q][1], c[q + 1][0], G, 2, .1, STUC2); } } })();
    // the low front toward the parkway
    block([W(79, 0), W(103, -1.1), [-137.4, -70.1], [-150.5, -76.8], [-157.2, -64.9], [-153.4, -62.5], [-164.4, -58.6], [-175.1, -38.9], [-160.6, -31.3], [-164.9, -23.6], [-163.5, -16.9], [-175.1, -14.5], [-170.7, 4.7], [-153.4, .9], [-149, 21.1], [-137, 27.8], [-123.5, 24.4], [-126.4, 29.7], [-112.8, 36.9], [-110.4, 32.6], [-104.6, 35.7], [-104.6, -80]], 9, .6, STUC, ROOF2, G, .4, EDGE);
    // the pale wall left of the casino entrance, the stone tower and the high rust wall behind
    block([W(151.7, -22.8), W(129.3, -22.9), W(129.3, -12), W(151.4, -7)], 13, .6, STONE, ROOF2, G, .4, EDGE);
    block(rect(121.1, 125, -20.6, -8), 14.1, .3, STONE, ROOF2, G, .3, EDGE);
    block(rect(107, 140, -11, 6), 16.3, .6, RUST, ROOF, G, .4, STEEL); on(F(W(121, -11), W(107, -11)), .4, 11, 10, 13.4, .1, STONE);
    // the casino entrance: a box of raised squares in a white frame, the steel band with the word, dark doors
    (function () { var f = F(W(121.1, -19.7), W(107, -19.7)), l = f.L, z, q; out(f, 0, l, G, 10, -9, 0, STUC, EDGE, 0); out(f, 0, l, 9.4, 10.2, 0, .9, WHITE); out(f, l - .7, l, 5.6, 9.4, 0, .9, WHITE); tiles(f, .1, 5.8, 1.19, .9, 11, 4, 0); for (q = 0; q < 11; q++) for (z = 0; z < 4; z++) if ((q + z) % 2) on(f, .18 + q * 1.19, 1.21 + q * 1.19, 5.86 + z * .9, 6.64 + z * .9, .14, TILE2);
      out(f, -.2, l + .1, 3.9, 5.6, 0, 2.6, BAND, BAND); on(f, .6, l - 2.6, G, 3.9, .06, DARK); [3.4, 6.2, 9].forEach(function (u) { on(f, u - .08, u + .08, G, 3.9, .1, SHADE); }); out(f, l - 2.4, l, G, 3.9, 0, 2.2, STEEL, STEEL);
      // CASINO, letters 1.2 m high, stroke by stroke
      var H = 1.2, w = .82, y = 4.16, t = .22, m = t / 2, n = 2.68, C = { C: [[0, 0, w, 0], [0, H, w, H], [0, -m, 0, H + m]], A: [[0, -m, w / 2, H + m], [w, -m, w / 2, H + m], [.18, .38, w - .18, .38]], S: [[0, 0, w, 0], [0, H / 2, w, H / 2], [0, H, w, H], [0, H / 2, 0, H], [w, 0, w, H / 2]], I: [[w / 2, -m, w / 2, H + m]], N: [[0, -m, 0, H + m], [w, -m, w, H + m], [0, H, w, 0]], O: [[0, 0, w, 0], [0, H, w, H], [0, -m, 0, H + m], [w, -m, w, H + m]] };
      'CASINO'.split('').forEach(function (c, j) { var u = 2.7 + j * 1.38; C[c].forEach(function (s, e) { stroke(f, u + s[0], y + s[1], u + s[2], y + s[3], t, n + e * .004, WHITE); }); }); })();
    // the wall with the red and white awnings
    (function () { var f = F(W(103, -1.1), W(79, 0)); on(f, .2, 23.6, G, 6, .1, STONE); out(f, 10.2, 16.2, G, 8, 0, 1, STUC, WHITE); [103 - 99.6, 103 - 96.1, 103 - 86.2, 103 - 82.9].forEach(function (u) { on(f, u, u + 2.7, 1, 4.6, .14, DARK); for (var q = 0; q < 5; q++) { var a = u + q * .54, o = f(0, 0), b = f(0, 1); R.facePoly([[f(a, 1.2), 1.9], [f(a + .54, 1.2), 1.9], [f(a + .54, .16), 4.5], [f(a, .16), 4.5]], q % 2 ? WHITE : RED, { toward: [b[0] - o[0], b[1] - o[1], .4] }); } }); })();
    // the walls before the tower and the hotel entrance with its flat roof over the drive
    block(rect(64.5, 82.5, -8, 1), 8.7, .5, STUC, ROOF2, G, .4, EDGE); block(rect(55.8, 64.5, -10.5, 1), 9.2, .5, STUC, ROOF2, G, .4, EDGE); block(rect(43.8, 55.8, -3.4, 1), 11.5, .5, RUST, ROOF2, G, .4, STEEL); block(rect(29.5, 43.8, -2.4, 1), 5.6, .4, STUC, ROOF2, G, .4, EDGE);
    on(F(W(55.6, -3.4), W(44, -3.4)), .4, 11, G, 3.2, .06, DARK);
    slab([W(66.5, -3.4), W(66.5, -17), W(47, -28), W(46, -14), W(46, -3.4)], 3.6, 5, BAND, ROOF2, STEEL);
    [[48.2, -25], [48.2, -15], [57, -20.6], [64.8, -16]].forEach(function (p) { var c = T(W(p[0], p[1])); R.box(c[0], c[1], G, 1.5, 1.5, 3.6 - G, Math.atan2(.8762, -.4819), STEEL, STEEL, true); });

    /* ================= the big sign by the freeway ramp, both faces alike, no name ================= */
    (function () { var c0 = -24.1, c1 = -5.6, v0 = 9.4, v1 = 12, f = F(W(c1, v0), W(c0, v0)), g = F(W(c0, v1), W(c1, v1)), l = f.L; function bx(a, b, z0, z1, n, L) { if (z0 === G) z0 = -4; slab([W(c1 - a, v0 - n), W(c1 - b, v0 - n), W(c1 - b, v1 + n), W(c1 - a, v1 + n)], z0, z1, L, L, SHADE); }
      bx(0, 1.9, G, 29.4, 0, TAN); bx(l - 1.6, l, G, 22, 0, TAN); bx(1.9, l, 22.8, 29.8, 0, TAN); bx(8.4, 15, 29.8, 31.2, -.3, COLB); bx(14.8, l + .4, 30.1, 30.8, .4, WHITE);
      bx(1.9, l - 1.6, 5.4, 22, .1, TAN); bx(-.3, l + .8, 22, 22.8, .6, WHITE); bx(1.9, l + .8, 12.6, 13.4, .5, WHITE);
      bx(1.8, l + .1, 25.3, 30, .5, GREEN); bx(-.7, 10.4, 22.9, 25.5, .9, BLUE);
      [f, g].forEach(function (e, q) { var a = q ? 1.2 : 2.9, b = q ? l - 2.9 : l - 1.2; on(e, a, b, 13.6, 21.8, .2, SCREEN); on(e, a, b, 5.8, 12.4, .2, BOARD); }); })();

    /* ================= the garage: six levels, plain ================= */
    (function () { var Q = [[-66.1, 62.1], [153.4, 61.6], [153.4, 119.4], [127.3, 119.4], [127.3, 141], [122, 146.8], [-62.2, 148.7], [-62.2, 139.1], [-65.6, 134.8]], r = ring(Q), n = K.offset(r, .9), H = 3.1, L = 6, TOP = 15.5, PZ = 16.6, z, j;
      wall(n, G, TOP, CORE); for (k = 1; k < L; k++) { z = k * H; wall(r, z - .4, z + 1.1, TAN); R.band(r, n, z - .4, z - .4, SHADE); if (k < L - 1) R.asRoof(function () { R.band(r, n, z + 1.1, z + 1.1, EDGE); }); }
      for (j = 0; j < r.length; j++) { var a = r[j], b = r[(j + 1) % r.length], s = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(s / 10)); for (k = 0; k <= m; k++) { var u = Math.min(s - .4, Math.max(.4, s * k / m)), dx = (b[0] - a[0]) / s, dy = (b[1] - a[1]) / s, x = a[0] + dx * u + dy * .08, y = a[1] + dy * u - dx * .08; strip([[x - dx * .4, y - dy * .4], [x + dx * .4, y + dy * .4]], G, TOP - .4, COL); } }
      var c = K.offset(r, .35); R.walls(c.slice().reverse(), TOP, PZ, TAN, 0); R.asRoof(function () { R.band(r, c, PZ, PZ, EDGE); R.cap(c, [], TOP, DECK); });
      [72, 89, 106, 123].forEach(function (y) { var p = T([y > 118 ? 30 : 43, y]); R.box(p[0], p[1], TOP, y > 118 ? 180 : 206, .14, .04, 0, MARK, MARK); for (var x = -56; x < (y > 118 ? 120 : 146); x += 8.4) { var e = T([x, y]); R.box(e[0], e[1], TOP, .14, 10.4, .04, 0, MARK, MARK); } }); })();

    var res = R.finish();
    // pinholes: the map takes a block away when the middle of its area lies inside; no sample point of the far ground lies inside
    res.masks = [[-26.9, -34.4, -12.7, -21.4], [34.8, 96.9, 46.3, 109.9], [-134.9, -42.5, -124.3, -29.5]].map(function (m) { return [[m[0], m[1]], [m[2], m[1]], [m[2], m[3]], [m[0], m[3]]].map(T); });
    res.plants = [[[-178, -41], [-166, -61], [-152, -79], [-136, -73], [-131, -114], [-131, -137], [-110, -135], [-84, -164], [-60, -182], [-52, -176], [-60, -154], [-15, -127], [25, -93], [58, -63], [58, -30], [93, -30], [93, -1], [105, 13], [105, 31], [85.5, 31], [85.5, 59], [156, 59], [156, 122], [125, 149], [-65, 151], [-69, 60], [-113, 40], [-151, 24], [-178, 8]]].map(function (p) { return p.map(T); });
    return res;
  }
});
})();
