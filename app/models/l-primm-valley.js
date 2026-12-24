/* Landmark: Primm Valley Resort, Primm, 89019: the white front with its lantern towers and its great entrance roof, the casino halls, the round hall toward the outlets, the hotel round its garden, the parking garage and the bridge.
   Sources, every figure and its error: models/notes-zip-w29-p.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - North-west front: after a photograph of 30 August 2022 (CC BY-SA 4.0) and three pictures on the resort's own site (posted July 2026, day of taking not given), measured by us with fitted cameras.
   - Hotel ring, halls, back sides: no picture we may lean on shows them close: plain walls, plain windows, heights worked out or assumed (notes, section 4).
   - Open: the casino opened again on 22 July 2026. Lit, quietly. The name on the entrance is left off (NAME below): no picture proven to be from after July 2026 shows it. */
(function () {
'use strict';
VDMModels.define('L-primm-valley', {
  name: 'Primm Valley Resort',
  category: 'Tourism',
  lng: -115.386033, lat: 35.610115,
  clear: 0, rot: 0,
  note: 'The north-west front, its towers and the entrance roof after a photograph of 30 August 2022 and pictures on the resort\'s own site, measured by us. The hotel round the garden, the halls and all back sides are plain: no picture we could use shows them. ' +
    'Their heights are worked out or assumed. The name on the entrance is left off. Outline is open map data.',
  build: function (K, info) {
    var NAME = false;   // the red letters on the entrance: true only when a dated picture proves today's sign
    var R = K.begin(info, { color: '#ffe9c8', material: { stone: '#a39f93', glass: '#2b343a', coat: .2, light: '#ffe2b8' } });
    var P = R.L.paint, i;
    var WHITE = P('#a5a196', .03), WHITE2 = P('#9b978c', .02), TRIM = P('#b0aca0', .04), COVE = P('#a8a396', .06), BLACK = P('#242423', .01), SOFF = P('#8d887c', .05), RECESS = P('#3a3c3c', .01);
    var TILE = P('#6b7470', .01), TILEW = P('#747b77', .01), PALE = R.L.paving('#8d8a7f', 1.6), PALE2 = R.L.paving('#96938a', 1.6), DECK = R.L.paving('#7a776e', 3.2);
    var PANE = P('#2b343a', .02), PANEL = P('#4a5257', .03), CURT = P('#7e7a6c', .04), LIT = R.L.light('#ffd29a', .34), DOORL = R.L.light('#ffd8a4', .5), BULB = R.L.light('#ffdca6', .62), RAIL = R.L.mesh('#262625', .5, .35), UNIT = P('#6e6f6a', .01), UNITT = P('#85847c', .01), RED = '#7a2a2c';
    /* All places in the front's own frame: u meters to the right along the front as seen from outside (toward the south-west),
       y meters into the building, 0, 0 under the main lantern. T turns them into meters east and north of the model's point. */
    var MX = -11 - 15, MY = 182.75 - 146, EX = .81163, EY = .58417, B0 = -2;
    function T(p) { return [MX - p[0] * EX + p[1] * EY, MY - p[0] * EY - p[1] * EX]; }
    function ring(a) { return K.orient(a.map(T), true); }
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; f.i = [-dy, dx, 0]; f.d = [dx, dy, 0]; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, pts, n, L) { R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: f.o }); }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1, L, 0); }
    function sheet(r, z, L) { R.asRoof(function () { R.cap(r, [], z, L); }); }
    function tilt(pts, L, to) { R.asRoof(function () { R.facePoly(pts.map(function (p) { return [T(p), p[2]]; }), L, { toward: to || [0, 0, 1] }); }); }
    // a solid piece standing out of a front
    function out(f, a, b, z0, z1, n0, n1, L, Tp) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); sheet(r, z1, Tp || L); R.cap(r, [], z0, L, true); }
    function rail(pts, z, h) { strip(pts, z, z + h, RAIL); strip(pts.slice().reverse(), z, z + h, RAIL); for (var k = 0; k + 1 < pts.length; k++) R.member(pts[k].concat(z + h), pts[k + 1].concat(z + h), .14, .12, BLACK); }
    function lamps(pts, z, w) { for (var k = 0; k + 1 < pts.length; k++) R.member(pts[k].concat(pts[k][2] == null ? z : 0).slice(0, 3), pts[k + 1].concat(z).slice(0, 3), w || .12, w || .12, BULB); }
    function flat(a, z, d, L, Rf) { var r = ring(a), k = K.offset(r, .45); wall(r, B0, z, L); R.band(r, k, z, z, TRIM); wall(k.slice().reverse(), z - d, z, L); sheet(k, z - d, Rf); }
    function units(z, a, s) { for (var k = 0; k < a.length; k += 2) { var q = T([a[k], a[k + 1]]), m = (k * 7 + Math.abs(a[k] * 3)) % 5 / 5; R.asRoof(function () { R.box(q[0], q[1], z, (2.4 + m * 1.6) * (s || 1), (1.9 + (1 - m)) * (s || 1), 1.3 + m * .7, Math.atan2(-EY, -EX), UNIT, UNITT); }); } }
    // window in a black frame; L the pane
    function win(f, u, w, z0, z1, L, ped) { on(f, u - w / 2, u + w / 2, z0, z1, .07, BLACK); on(f, u - w / 2 + .5, u + w / 2 - .5, z0 + .1, z1 - .4, .12, L); if (ped) { poly(f, [[u - w / 2 - .25, z1], [u + w / 2 + .25, z1], [u, z1 + ped]], .14, BLACK); poly(f, [[u - w / 2 + .35, z1 + .1], [u + w / 2 - .35, z1 + .1], [u, z1 + ped - .25]], .18, WHITE); } }
    function arch(c, h, z0, zs, m) { var o = [[c - h, z0], [c + h, z0]], q; for (q = 0; q <= m; q++) o.push([c + h * Math.cos(Math.PI * q / m), zs + h * Math.sin(Math.PI * q / m)]); return o; }
    function oct(u, y, a) { var o = [], k, r = a / Math.cos(Math.PI / 8); for (k = 0; k < 8; k++) o.push([u + r * Math.cos(Math.PI * (k + .5) / 4), y + r * Math.sin(Math.PI * (k + .5) / 4)]); return o; }
    // a porch dormer standing on a roof slope: f the front below it, u its middle, z0 the eave, s run of the roof for one meter up
    function dormer(f, u, z0, s, w) { var h = w / 2, e = z0 + 2.3, p = z0 + 3.7, g = .1, b1 = (e - z0) * s, b2 = (p - z0) * s, k = h + .35, q = z0 + .15;
      R.asRoof(function () { [-1, 1].forEach(function (d) { R.facePoly([[f(u + d * k, g), e - .3], [f(u, g), p], [f(u, -b2), p], [f(u + d * k, -b1), e - .3]], TILE, { toward: [0, 0, 1] }); }); });
      poly(f, [[u - h, e], [u + h, e], [u, p - .25]], 0, RECESS); [-1, 1].forEach(function (d) { R.member(f(u + d * k, g + .05).concat(e - .25), f(u, g + .05).concat(p), .16, .2, TRIM); R.member(f(u + d * (h - .15), 0).concat(q), f(u + d * (h - .15), 0).concat(e), .22, .22, TILEW); });
      on(f, u - h, u + h, q, e, -1.3, RECESS); on(f, u - .7, u + .7, q, e - .3, -1.25, u % 3 < 1 ? CURT : PANE); strip([f(u - h, -.05), f(u + h, -.05)], q, q + .9, RAIL); }
    /* a lantern tower of eight sides: body half width a from z0, deck at zd, windows up to zw, eave half width e at ze, tip zt; n windows on a side; v small roof vents; sw how far the foot spreads out */
    function lantern(u, y, a, z0, zd, zw, e, ze, zt, n, v, sw) { var A = oct(u, y, a), D = oct(u, y, a + 1.25), E = oct(u, y, e), k, j, f, c, h;
      wall(ring(A), z0, ze, WHITE); var dk = ring(D), ak = ring(A), sk = ring(oct(u, y, a + sw)); R.asRoof(function () { R.band(sk, ak, z0, zd - 1.5, WHITE); }); wall(sk, z0 - .5, z0, WHITE); wall(dk, zd - .55, zd, BLACK); R.cap(dk, [], zd, PALE); R.band(ak, dk, zd - 1.5, zd - .55, WHITE2); rail(dk.concat([dk[0]]), zd, 1);
      wall(ring(E), ze - .15, ze + .15, BLACK); R.cap(ring(E), [], ze - .15, BLACK, true);
      for (k = 0; k < 8; k++) { var p = E[k], q = E[(k + 1) % 8]; tilt([[p[0], p[1], ze + .15], [q[0], q[1], ze + .15], [u, y, zt]], TILE); R.member(T(p).concat(ze + .2), T([u, y]).concat(zt + .05), .14, .14, BULB); R.member(T(p).concat(ze + .1), T(q).concat(ze + .1), .16, .14, BULB);
        f = F(A[(k + 1) % 8], A[k]); if (f.o[0] * (T([p[0], p[1]])[0] - T([u, y])[0]) + f.o[1] * (T([p[0], p[1]])[1] - T([u, y])[1]) < 0) f = F(A[k], A[(k + 1) % 8]);
        c = f.L / n; h = c * .37; for (j = 0; j < n; j++) { poly(f, arch(c * (j + .5), h + .14, zd, zw - h, 6), .05, TRIM); poly(f, arch(c * (j + .5), h, zd + .1, zw - h, 6), .1, (k + j) % 5 === 1 ? LIT : PANEL); }
        if (v) { var g = F(E[k], E[(k + 1) % 8]); if (g.o[0] * f.o[0] + g.o[1] * f.o[1] < 0) g = F(E[(k + 1) % 8], E[k]); var m = g.L / 2, zz = ze + (zt - ze) * .22, nn = -e * .27; out(g, m - .55, m + .55, zz, zz + 1.1, nn - 1.2, nn, WHITE, TILE); poly(g, [[m - .75, zz + 1.1], [m + .75, zz + 1.1], [m, zz + 1.75]], nn + .02, TRIM); } } }
    // mansard: walls, sloping roof, flat top. a the outline, b the outline of the flat top (same number of corners)
    function mansard(a, b, z0, z, zt) { wall(ring(a), z0, z, WHITE); var A = K.offset(ring(a), -.35), k = ring(b); if (A.length !== k.length) return; R.asRoof(function () { R.band(A, k, z, zt, TILE); }); wall(A, z - .28, z, TRIM); R.cap(A, [], z - .28, SOFF, true); sheet(k, zt, PALE); }

    /* 1. the middle house */
    var FR = F([0, 0], [1, 0]), ZE = 13.55, ZT = 17.35;
    mansard([[-26.1, 0], [26.1, 0], [26.1, 20.3], [-26.1, 20.3]], [[-21.2, 5], [21.2, 5], [21.2, 15.3], [-21.2, 15.3]], B0, ZE, ZT);
    rail([[-21.2, 5], [-21.2, 15.3], [21.2, 15.3], [21.2, 5], [-21.2, 5]].map(T), ZT, .95);
    lamps([[-26.4, -.45], [26.4, -.45]].map(T), ZE - .05, .14);
    [-21.6, -15.2, -8.7, 8.7, 15.2, 21.6].forEach(function (u) { dormer(FR, u, ZE, 1.3, 2.7); });
    out(FR, -.8, .8, ZE + .1, 15.1, .3, 1.15, WHITE, TILE); on(FR, -.45, .45, ZE + .4, 15, 1.2, PANE); poly(FR, [[-1.15, 15.05], [1.15, 15.05], [0, 16.05]], 1.22, TRIM); R.asRoof(function () { [-1, 1].forEach(function (d) { R.facePoly([[FR(d * 1.15, 1.25), 15.05], [FR(0, 1.25), 16.08], [FR(0, .2), 16.08], [FR(d * 1.15, .2), 15.05]], TILE, { toward: [0, 0, 1] }); }); });
    [-1, 1].forEach(function (d) { var f = d < 0 ? F([-26.1, 20.3], [-26.1, 0]) : F([26.1, 0], [26.1, 20.3]); dormer(f, d < 0 ? 14.8 : 5.5, ZE, 1.3, 2.7); });
    [-22.2, -13, -4.35, 4.35, 13, 22.2].forEach(function (u, k) { win(FR, u, 2.7, 10.1, 13.2, k === 1 || k === 4 ? LIT : CURT); });
    [-22.2, 22.2].forEach(function (u) { out(FR, u - 1.8, u + 1.8, 9.75, 10, 0, 1, WHITE2); rail([FR(u - 1.8, .05), FR(u - 1.8, 1), FR(u + 1.8, 1), FR(u + 1.8, .05)], 10, 1); });
    [-24, -20.3, 20.3, 24].forEach(function (u, k) { win(FR, u, 2.4, .1, 4.5, k % 2 ? CURT : PANE, .8); });
    [-5, 2.5].forEach(function (u) { win(FR, u, 2.4, .1, 4.2, CURT, .8); });
    [-13, 13].forEach(function (u) { win(FR, u, 8, 0, 3.9, DOORL, 1.4); [-1.75, 0, 1.75].forEach(function (q) { on(FR, u + q - .07, u + q + .07, .1, 3.5, .16, TRIM); }); on(FR, u - 3.5, u + 3.5, 2.3, 2.5, .16, TRIM); });
    lantern(0, 4.4, 4.75, 13.8, 18.8, 22.6, 5.35, 24.2, 28.8, 2, true, .55);

    /* 2. the entrance roof over the drive */
    var C = [[-17.95, -.01], [-17.95, -20.8], [17.95, -20.8], [17.95, -.01]], CO = [[-18.6, -.01], [-18.6, -21.5], [18.6, -21.5], [18.6, -.01]], cr = C.map(T), co = CO.map(T), k;
    var side = [[C[0], C[1]], [C[1], C[2]], [C[2], C[3]]], sideO = [[CO[0], CO[1]], [CO[1], CO[2]], [CO[2], CO[3]]];
    R.cap(ring(C), [], 6.35, SOFF, true); sheet(ring(CO), 9.45, PALE2);
    for (k = 0; k < 3; k++) { var a = side[k], b = sideO[k]; strip([a[0], a[1]].map(T), 6.35, 8.45, WHITE); strip([b[0], b[1]].map(T), 9.15, 9.45, TRIM);
      R.facePoly([[T(a[0]), 8.45], [T(a[1]), 8.45], [T(b[1]), 9.15], [T(b[0]), 9.15]], COVE, { from: T([0, -10]).concat(9.4) });
      var g = F(b[0], b[1]), h = F(a[0], a[1]); R.member(h(0, .08).concat(6.7), h(h.L, .08).concat(6.7), .16, .16, BULB); R.member(h(0, .08).concat(8.42), h(h.L, .08).concat(8.42), .13, .13, BULB); R.member(g(0, .04).concat(9.42), g(g.L, .04).concat(9.42), .12, .12, BULB); }
    rail([[-18.1, 0], [-18.1, -21], [18.1, -21], [18.1, 0]].map(T), 9.45, 1.05);
    [-18.1, -9.05, 0, 9.05, 18.1].map(function (u) { return [u, -21]; }).concat([[-18.1, -10.5], [18.1, -10.5], [-18.1, -.6], [18.1, -.6]]).forEach(function (q) { var p = T(q), t = Math.atan2(-EY, -EX); R.box(p[0], p[1], 9.4, .8, .8, 1.25, t, BLACK); R.box(p[0], p[1], 10.65, 1.1, 1.1, .2, t, BLACK); R.lathe(p[0], p[1], [[.38, 10.85], [.42, 11.1], [.02, 11.5]], 6, BLACK); });
    [-17.95, -8.97, 0, 8.97, 17.95].forEach(function (u) { var y = -20.8, w = .45, r = [[u - w, y - w], [u + w, y - w], [u + w, y + w], [u - w, y + w]], j; var p = T([u, y]), t = Math.atan2(-EY, -EX); R.box(p[0], p[1], -1.5, 1.35, 1.35, 1.95, t, TRIM); wall(ring(r), .45, 6.35, BLACK); for (j = 0; j < 4; j++) { var f = F(r[j], r[(j + 1) % 4]); on(f, .17, f.L - .17, .55, 6.1, .03, TRIM); } });
    if (NAME) R.text(T([0, -21.33]).concat(7.55), [-EX, -EY, 0], [0, 0, 1], 31, 1.55, { name: 'PRIMM VALLEY RESORT & CASINO', style: 'painted', albedo: RED });
    var gm = T([0, -10.5]); R.glow(gm[0], gm[1], .16, 17, 10, Math.atan2(EY, EX), '#ffdcae', .1);

    /* 3. the two wings of the front: the left one after pictures; of the right one the pictures show the first balcony, one dormer and the lantern: its outer part is plain */
    [-1, 1].forEach(function (d) {
      var m = function (a) { return a.map(function (q) { return [d * q[0], q[1]]; }); }, f = d < 0 ? F([-69.2, 0], [-26.1, 0]) : F([26.1, 0], [69.2, 0]), U = function (u) { return d < 0 ? u + 69.2 : -u - 26.1; }, z = 10.35;
      mansard(m([[26, 0], [69.2, 0], [69.2, 24.9], [26, 24.9]]), m([[26, 5], [66, 5], [66, 20], [26, 20]]), B0, z, 14.2);
      lamps([[d * 26.3, 5], [d * 66, 5]].map(T), 14.25, .12);
      (d < 0 ? [-61.3, -51.5, -31] : [-31]).forEach(function (u) { dormer(f, U(u), z, 1.3, 2.7); });
      [[-67.2, -48.6, [-63.2, -57.2, -51.3]], [-45, -29.2, [-41.6, -36.6, -31.6]]].forEach(function (b, j) {
        if (d > 0 && !j) { b[2].forEach(function (u) { win(f, U(u), 3, 5.4, 8.6, CURT); win(f, U(u), 3, .3, 3.8, PANE); }); return; }   // not shown by any picture: plain windows
        var q0 = Math.min(U(b[0]), U(b[1])), q1 = Math.max(U(b[0]), U(b[1])), n;
        out(f, q0, q1, 5.05, 5.35, 0, 1.6, WHITE2); rail([f(q0, .05), f(q0, 1.55), f(q1, 1.55), f(q1, .05)], 5.35, 1);
        R.asRoof(function () { R.facePoly([[f(q0 - .3, 0), 10.3], [f(q1 + .3, 0), 10.3], [f(q1 + .3, 1.9), 9.45], [f(q0 - .3, 1.9), 9.45]], TILE, { toward: [0, 0, 1] }); }); R.cap(K.orient([f(q0 - .3, 0), f(q1 + .3, 0), f(q1 + .3, 1.9), f(q0 - .3, 1.9)], true), [], 9.1, SOFF, true); on(f, q0 - .3, q1 + .3, 9.1, 9.45, 1.9, TRIM); R.member(f(q0 - .3, 1.95).concat(9.4), f(q1 + .3, 1.95).concat(9.4), .12, .12, BULB);
        for (n = 0; n < 4; n++) { var x = q0 + .15 + (q1 - q0 - .3) * n / 3; R.member(f(x, 1.45).concat(5.3), f(x, 1.45).concat(9.15), .24, .24, TRIM); out(f, x - .17, x + .17, 4.3, 5.05, 0, .9, WHITE2); }
        b[2].forEach(function (u, t) { win(f, U(u), 3.1, 5.4, 8.8, (t + j) % 3 === 1 ? LIT : CURT); if (t !== 1 || j) win(f, U(u), 3, .3, 3.8, t ? CURT : PANE); });
      });
      lantern(d * 41.6, 5.4, 4.1, 10.4, 14.7, 17.8, 4.6, 19.1, 23.4, 2, false, 1.1);
    });

    /* 4. the round-cornered house at the north-east end, after pictures, and the bridge to the garage */
    var U0 = -75.6, Y0 = 8, AB = oct(U0, Y0, 5.7), AD = oct(U0, Y0, 9), AE = oct(U0, Y0, 6.4), rb = ring(AB), rd = ring(AD), q;
    wall(rb, B0, 21.4, WHITE); [[5.5, 6.4], [12.1, 13.9]].forEach(function (z, j) { wall(rd, z[0], z[1] - .55, WHITE2); wall(K.offset(rd, -.12), z[1] - .55, z[1], BLACK); R.cap(K.offset(rd, -.12), [], z[1], PALE); R.cap(rd, [], z[0], SOFF, true); });
    rail(rd.concat([rd[0]]), 13.9, 1); rail(rd.concat([rd[0]]), 6.4, 1); wall(ring(AE), 21.3, 21.6, TRIM); R.cap(ring(AE), [], 21.3, BLACK, true);
    for (k = 0; k < 8; k++) { var e0 = AE[k], e1 = AE[(k + 1) % 8], mid = [(AB[k][0] + AB[(k + 1) % 8][0]) / 2 - U0, (AB[k][1] + AB[(k + 1) % 8][1]) / 2 - Y0]; tilt([[e0[0], e0[1], 21.6], [e1[0], e1[1], 21.6], [U0, Y0, 25.5]], TILE); R.member(T(e0).concat(21.65), T([U0, Y0]).concat(25.55), .14, .14, BULB); R.member(T(e0).concat(21.55), T(e1).concat(21.55), .16, .14, BULB);
      var fa = F(AB[k], AB[(k + 1) % 8]), fb = F(AB[(k + 1) % 8], AB[k]), o = T([U0 + mid[0], Y0 + mid[1]]), o0 = T([U0, Y0]), ff = fa.o[0] * (o[0] - o0[0]) + fa.o[1] * (o[1] - o0[1]) > 0 ? fa : fb; if (mid[1] > 3) continue;
      if (mid[0] < 4) { [[0, 4.6, DOORL], [6.4, 10.8, PANE]].forEach(function (w) { poly(ff, arch(ff.L / 2, 1.55, w[0], w[1] - 1.5, 7), .06, BLACK); poly(ff, arch(ff.L / 2, 1.2, w[0] + .05, w[1] - 1.55, 7), .12, w[2]); }); var cc = T(oct(U0, Y0, 8)[k]); R.cyl(cc[0], cc[1], .55, -1.5, 5.5, 8, TRIM); R.cyl(cc[0], cc[1], .45, 6.4, 12.1, 8, TRIM); }
      poly(ff, arch(ff.L / 2, 1.5, 14, 17.6, 7), .06, TRIM); poly(ff, arch(ff.L / 2, 1.15, 14.05, 17.55, 7), .12, PANEL); }
    var br = [[-81.6, -15], [-81.6, 3], [-86.6, 3], [-86.6, -15]]; wall(ring(br), 3.5, 10.2, WHITE); R.cap(ring(br), [], 3.5, SOFF, true); sheet(ring(br), 10.2, TILEW);
    [F([-86.6, -15], [-86.6, 3]), F([-81.6, 3], [-81.6, -15])].forEach(function (f, s) { var j; if (T([-84, -6])[0] * 0 === 0) for (j = 0; j < 4; j++) { var g = f.o[0] * (T(s ? [-80, -6] : [-88, -6])[0] - T([-84, -6])[0]) > 0 ? f : (s ? F([-81.6, -15], [-81.6, 3]) : F([-86.6, 3], [-86.6, -15])); on(g, 2.2 + j * 4.5 - .9, 2.2 + j * 4.5 + .9, 6.2, 8.2, .06, BLACK); on(g, 2.2 + j * 4.5 - .7, 2.2 + j * 4.5 + .7, 6.4, 8, .1, PANEL); } on(f.o[0] * (T(s ? [-80, 0] : [-88, 0])[0] - T([-84, 0])[0]) > 0 ? f : (s ? F([-81.6, -15], [-81.6, 3]) : F([-86.6, 3], [-86.6, -15])), 0, 18, 5, 5.25, .08, BLACK); });
    [-9].forEach(function (y) { [-82.2, -86].forEach(function (u) { var p = T([u, y]); R.member(p.concat(-1.5), p.concat(3.5), .5, .5, TRIM); }); });

    /* 5. the parking garage: five parking levels, the south-west side after the photograph of 2022, the others plain bands (assumed) */
    var GA = [[-79.6, -15.2], [-159.6, -14.4], [-160, -21], [-167, -21], [-167, -26], [-164.5, -26], [-164.5, -48.2], [-158.7, -48.2], [-158.9, -53.6], [-86, -54], [-86, -48.8], [-80, -48.8]], gr = ring(GA), gi = K.offset(gr, .7);
    wall(gi, B0, 14.3, RECESS); [[B0, .9], [1.5, 3.2], [4.5, 6.4], [7.7, 9.5], [10.9, 12.7], [14.1, 15.7]].forEach(function (z) { wall(gr, z[0], z[1], WHITE); R.band(gi, gr, z[1], z[1], TRIM); if (z[0] > 0) R.cap(gr, [], z[0], SOFF, true); });
    wall(K.offset(gr, -.25), 15.5, 15.95, TRIM); wall(gi.slice().reverse(), 14.5, 15.7, WHITE2); sheet(gi, 14.5, DECK); rail(gi.concat([gi[0]]), 15.7, .9);
    var GS = F([-80, -48.8], [-79.6, -15.2]); if (GS.o[0] * -EX + GS.o[1] * -EY < 0) GS = F([-79.6, -15.2], [-80, -48.8]);
    var GU = function (y) { var p = T([-79.8, y]), q = GS(0, 0); return (p[0] - q[0]) * GS.d[0] + (p[1] - q[1]) * GS.d[1]; };
    function pier(y0, y1, z, L, n) { var a = Math.min(GU(y0), GU(y1)), b = Math.max(GU(y0), GU(y1)); on(GS, a, b, B0, z, n, L); }
    pier(-41.5, -35.2, 15.6, WHITE, .06); pier(-35.2, -34.5, 15.5, BLACK, .1); pier(-21.4, -20.7, 15.5, BLACK, .1);
    var st = ring([[-79.4, -15], [-79.4, -20.7], [-85, -20.7], [-85, -15]]); wall(st, B0, 18.7, WHITE); sheet(st, 18.7, PALE);

    /* 6. the low casino halls behind the front and toward the outlets (heights assumed) */
    flat([[-116, 38.5], [-116, 34.9], [-86.8, 35.9], [-87.3, 25], [69.5, 24.8], [69.5, 69.5], [53.5, 69.7], [54.4, 79.3], [36.9, 78.8], [35.6, 69.6], [-6.9, 68.5], [-6.9, 57.5], [-26, 38.5]], 9.2, .9, WHITE2, PALE);
    flat([[69.4, 12.3], [166.9, 8.5], [173.3, -2.2], [180.3, -4.2], [188.1, -1.5], [191.9, 5.4], [171.5, 35.6], [173, 69.1], [158.8, 69.1], [159, 50.5], [120.5, 51.3], [118.5, 61.1], [69.4, 61]], 8, .8, WHITE2, PALE);
    flat([[69.4, 60.9], [118.5, 61], [117.6, 144.1], [72, 144.2], [71.7, 133], [65.4, 133.4], [64.6, 69.5], [69.4, 69.5]], 11, .9, WHITE2, PALE2);
    units(8.3, [-60, 30, -44, 31, -28, 30, -12, 32, 6, 30, 22, 31, 40, 30, 56, 31, -70, 31, -2, 46, 14, 44, 30, 47, 46, 44, 60, 47, 8, 58, 26, 60, 44, 59, 58, 60, 46, 73]);
    units(7.2, [80, 24, 96, 22, 112, 24, 84, 42, 100, 44, 116, 40, 128, 14, 168, 20, 166, 48, 180, 8]);
    units(10.1, [76, 72, 88, 74, 100, 72, 111, 74, 78, 88, 94, 90, 109, 88, 80, 104, 96, 106, 110, 104, 78, 120, 92, 122, 108, 120, 84, 136, 104, 136], 1.25);
    // the round hall with its steep roof and small lantern, after a picture on the resort's site; its colors today are assumed
    var RU = 148.5, RY = 29.8, w0 = ring(oct(RU, RY, 9.8)), w1 = ring(oct(RU, RY, 10.4)), w2 = ring(oct(RU, RY, 2.4)); wall(w0, 7, 16.5, WHITE); wall(w1, 16.3, 16.6, TRIM); R.cap(w1, [], 16.3, SOFF, true); R.asRoof(function () { R.band(w1, w2, 16.6, 26.4, TILE); }); wall(w2, 26.4, 29.4, WHITE); w2 = ring(oct(RU, RY, 2.7)); wall(w2, 29.3, 29.5, TRIM); R.cap(w2, [], 29.3, SOFF, true); oct(RU, RY, 2.7).forEach(function (p, j, a) { var n = a[(j + 1) % 8]; tilt([[p[0], p[1], 29.5], [n[0], n[1], 29.5], [RU, RY, 31]], TILE); });
    oct(RU, RY, 2.42).forEach(function (p, j, a) { strip([T(p), T(a[(j + 1) % 8])].map(function (e, t, l) { return [l[0][0] + (l[1][0] - l[0][0]) * (t ? .8 : .2), l[0][1] + (l[1][1] - l[0][1]) * (t ? .8 : .2)]; }), 27, 29, PANEL); });
    // the small lantern on the low roof beside it, from the same picture
    lantern(88, 13.5, 3.7, 7.2, 9.4, 12, 4.2, 13, 16.8, 2, false, .3);

    /* 7. the hotel round the garden: four levels worked out from 624 rooms and the length of the ring; plain walls and windows, a plain sloping roof */
    var HO = [[-145.3, 64.3], [-119.4, 38.6], [-26, 38.6], [-6.9, 57.5], [-4.4, 141.6], [-40.5, 177.5], [-116, 178.4], [-145.5, 148.4]], HI = [[-126.4, 67.4], [-113.8, 55.4], [-39.5, 53.7], [-26.4, 67], [-24.7, 142.7], [-38.2, 156.1], [-121.7, 156.5], [-128.3, 149.9]];
    var ho = HO.map(T), hi = HI.map(T), cc2 = K.area ? K.area(ho) : 1; if (cc2 < 0) { ho.reverse(); hi.reverse(); }
    var hm = ho.map(function (p, j) { return [(p[0] + hi[j][0]) / 2, (p[1] + hi[j][1]) / 2]; }), hx = K.offset(ho, -.6), hn = K.offset(hi, .6), HZ = 10.4;
    wall(ho, B0, HZ, WHITE); wall(hi.slice().reverse(), B0, HZ, WHITE); R.asRoof(function () { R.band(hx, hm, HZ, 14.2, TILEW); R.band(hn, hm, HZ, 14.2, TILEW); }); wall(hx, HZ - .3, HZ, TRIM); wall(hn.slice().reverse(), HZ - .3, HZ, TRIM);
    [ho, hi.slice().reverse()].forEach(function (r, s) { for (var a = 0; a < 8; a++) { var A = r[a], B = r[(a + 1) % 8], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.floor((l - 3) / 4.2), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, x0 = (l - (n - 1) * 4.2) / 2, j, v;
      var mu = -((A[0] + B[0]) / 2 - MX) * EX - ((A[1] + B[1]) / 2 - MY) * EY, my = ((A[0] + B[0]) / 2 - MX) * EY - ((A[1] + B[1]) / 2 - MY) * EX; if (!s && my < 40) continue;   // this side stands against the casino halls
      for (j = 0; j < n; j++) for (v = 0; v < 3; v++) { var c = x0 + j * 4.2, h = (j * 7 + v * 5 + a * 3 + s * 4) % 13; strip([[A[0] + dx * (c - .85) + dy * .06, A[1] + dy * (c - .85) - dx * .06], [A[0] + dx * (c + .85) + dy * .06, A[1] + dy * (c + .85) - dx * .06]], 1.6 + v * 3, 3.2 + v * 3, h === 0 ? LIT : h < 5 ? CURT : PANE); } } });

    /* 8. the palms before the entrance, from the pictures */
    [[-18.3, -31.5, 9.5], [-14.6, -35.6, 9], [-14, -32.5, 8.5], [14.6, -30, 10.5], [14.9, -34.2, 10], [17.1, -33.3, 10], [0, -39.2, 7.5]].forEach(function (p) { var q = T(p); R.palm(q[0], q[1], { h: p[2] }); });

    var res = R.finish();
    // small boxes in the middle of the map's own blocks (garage, resort, round hall): they go, the ground stays as it is
    res.masks = [[61.7, 275.1, 74.7, 287.4], [33.6, 118.2, 46.6, 130.3], [-117.7, 65.8, -107.5, 78.8]].map(function (b) { return [[b[0] - 15, b[1] - 146], [b[2] - 15, b[1] - 146], [b[2] - 15, b[3] - 146], [b[0] - 15, b[3] - 146]]; });
    // no trees of the map's own inside these walls or under these roofs
    res.plants = [ring([[-26.1, -22.5], [26.1, -22.5], [26.1, 0], [69.5, -2.5], [69.5, 61], [-69.5, 38], [-69.5, -2.5], [-26.1, 0]]), ring(oct(U0, Y0, 10)), ring(br), K.offset(gr, -1), ring([[69.4, 7], [195, -5], [175, 70], [120, 62], [119, 146], [64, 146], [64, 60]])]
      .concat(ho.map(function (p, j) { return K.orient([p, ho[(j + 1) % 8], hi[(j + 1) % 8], hi[j]], true); }));
    return res;
  }
});
})();
