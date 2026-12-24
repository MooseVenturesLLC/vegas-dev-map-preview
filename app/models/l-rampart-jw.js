/* Landmark: the JW Marriott Las Vegas and its casino, together The Resort at Summerlin (the casino's name since 1 January 2026), North Rampart Boulevard, 89145 (opened 1999): the Spa Tower in the south, the Palms Tower in the west, the round casino hall with its terrace, the food hall with its lantern, the conference centre, the car house and the road sign.
   Sources, cameras, every figure and its error: models/notes-zip-w30-j.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - After published pictures (for measuring only, not kept in the project), two of them from the air, cameras fitted by us: the Spa Tower's south front and roofs, the Palms Tower's garden front, south end and west middle, the roofs of the halls, the round hall, the casino's drive-in roof, the road sign.
   - Shown by no picture and drawn plain: the Spa Tower's north side, the west wings of the Palms Tower, the casino's east front, the north sides of the halls and the car house.
   Metres east (x) and north (y) of the point -115.2905, 36.1762; heights over the ground there. */
(function () {
'use strict';
VDMModels.define('L-rampart-jw', {
  name: 'JW Marriott Las Vegas, The Resort at Summerlin',
  category: 'Tourism',
  lng: -115.2905, lat: 36.1762,
  clear: 0, rot: 0, drape: false,
  note: 'Two hotel wings, the round casino hall and the tile roofs after published pictures, measured by us, good to one or two metres. ' +
    'Assumed: the sides no picture shows, the garden halls in detail, the exact places of the entrance signs. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6bc', material: { stone: '#a39a86', glass: '#2a2d2c', coat: .3, light: '#ffe2b4' } });
    var P = R.L.paint, i, j,
      CR = P('#a0967e', .02), CRD = P('#857a64', .02), CRL = P('#b0a78f', .04), PINK = P('#4f342c', .02), RED = P('#66341f', .02), SHADE = P('#4d4538', .01),
      TILE = R.L.tile('#543025', 0, 0), WHR = R.L.roof(.325, 0, 0, 0), WHT = P('#9b9a95', .02), GRY = P('#6f706d', .01),
      PANE = P('#262b30', .03), LIT = P('#947449', .28, '#ffd090'), AWN = P('#b3ada0', .04), DARK = P('#201d1a', .01), ASPH = P('#55524d', .01), STONE = R.L.stoneBlock('#7d6a55'),
      SGN = P('#1d2230', 0), SPOST = P('#7f7566', .02), SCR = P('#15171a', .03), WLET = P('#efe6d2', 1, '#fff0d0'), PAL = P('#4d4d50', .01), WHL = P('#d8d5cc', .35, '#ffffff');

    /* a front: from the point ox,oy along the unit direction dx,dy; u runs to the viewer's right, n outward */
    function front(a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; var f = function (u, n) { return [a[0] + dx * u + dy * n, a[1] + dy * u - dx * n]; }; f.d = [dx, dy, 0]; f.o = [dy, -dx, 0]; f.l = l; return f; }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p, L, to ? { toward: to } : null); }
    function roofs(p, L) { R.asRoof(function () { R.facePoly(p, L || TILE); }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    // a flat roof behind a parapet: top of the wall at z, the roof d lower
    function lid(r, z, d, w, Lc) { r = K.orient(r.slice(), true); var q = K.offset(r, w || .5); R.asRoof(function () { R.band(r, q, z, z, Lc || CRL); R.cap(q, [], z - d, WHR); }); R.walls(q.slice().reverse(), z - d, z, WHT, 0); }
    function out(f, a, b, z0, z1, n0, n1, L, Tp, dn) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, Tp || L); if (dn) cap(r, z0, SHADE, true); }
    function arc(c, h, zs, rise, m) { var o = [], q, w; for (q = 0; q <= m; q++) { w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    // an arched opening: half width h, from z0, springing zs
    function arch(f, c, h, z0, zs, n, L, m) { poly(f, [[c - h, z0], [c + h, z0]].concat(arc(c, h, zs, h, m || 6)), n, L); }
    function rnd(p) { return R.rand() < p ? LIT : PANE; }
    function hipR(cx, cy, w, d, rot, z, h) { R.asRoof(function () { if (w >= d) R.hip(cx, cy, w, d, rot, z, h, TILE); else R.hip(cx, cy, d, w, rot + Math.PI / 2, z, h, TILE); }); }
    // a tower piece: plain box with a cornice and a tile hip roof
    function tower(cx, cy, w, d, rot, z0, z1, h) { R.box(cx, cy, z0, w, d, z1 - z0, rot, CR, null, true); R.box(cx, cy, z1 - .35, w + .9, d + .9, .4, rot, CRL, CRL); hipR(cx, cy, w + 1.2, d + 1.2, rot, z1 + .05, h); }
    // a curved gable standing on a parapet
    function crest(f, c, h, z, r, n0, n1, L) { var a = [[c - h, z], [c + h, z], [c + h, z + r * .22], [c + h * .72, z + r * .3], [c + h * .55, z + r * .62], [c + h * .3, z + r * .86], [c + h * .12, z + r], [c - h * .12, z + r], [c - h * .3, z + r * .86], [c - h * .55, z + r * .62], [c - h * .72, z + r * .3], [c - h, z + r * .22]], k;
      poly(f, a, n1, L); R.facePoly(a.map(function (q) { return [f(q[0], n0), q[1]]; }), L, { toward: [-f.o[0], -f.o[1], 0] });
      for (k = 2; k < a.length; k++) { var p = a[k], q = a[(k + 1) % a.length]; if (k === a.length - 1) break; quad([[f(p[0], n0), p[1]], [f(p[0], n1), p[1]], [f(q[0], n1), q[1]], [f(q[0], n0), q[1]]], CRL, [f.d[0] * (p[1] - q[1] ? Math.sign(c - (p[0] + q[0]) / 2) * -.3 : 0), f.d[1] * (p[1] - q[1] ? Math.sign(c - (p[0] + q[0]) / 2) * -.3 : 0), 1]); } }

    /* ---- letters of straight strokes, a unit high; w is the width of each ---- */
    var FN = { J: [.5, [[[.42, 1], [.42, .2], [.3, .03], [.12, .03], [0, .18]]]], W: [1.1, [[[0, 1], [.28, 0], [.55, .85], [.82, 0], [1.1, 1]]]], M: [.95, [[[0, 0], [.08, 1], [.475, .18], [.87, 1], [.95, 0]]]], A: [.8, [[[0, 0], [.4, 1], [.8, 0]], [[.15, .33], [.65, .33]]]], R: [.62, [[[0, 0], [0, 1], [.38, 1], [.54, .86], [.54, .66], [.38, .5], [0, .5]], [[.3, .5], [.62, 0]]]], I: [.06, [[[.03, 0], [.03, 1]]]],
      O: [.92, [[[.46, 1], [.14, .86], [0, .5], [.14, .14], [.46, 0], [.78, .14], [.92, .5], [.78, .86], [.46, 1]]]], T: [.7, [[[0, 1], [.7, 1]], [[.35, 1], [.35, 0]]]], S: [.55, [[[.52, .86], [.36, 1], [.14, .97], [.04, .8], [.14, .6], [.42, .44], [.55, .24], [.42, .04], [.18, 0], [0, .14]]]], U: [.72, [[[0, 1], [0, .28], [.14, .05], [.36, 0], [.58, .05], [.72, .28], [.72, 1]]]], E: [.5, [[[.5, 1], [0, 1], [0, 0], [.5, 0]], [[0, .52], [.42, .52]]]], L: [.48, [[[0, 1], [0, 0], [.48, 0]]]], N: [.74, [[[0, 0], [0, 1], [.74, 0], [.74, 1]]]], H: [.7, [[[0, 0], [0, 1]], [[.7, 0], [.7, 1]], [[0, .52], [.7, .52]]]], ' ': [.35, []] };
    function wide(s, gap) { var w = 0, k; for (k = 0; k < s.length; k++) w += FN[s[k]][0] + gap; return w - gap; }
    // s on the front f, middle c, foot z, height h, total width W (0: as drawn), stroke t
    function word(f, s, c, z, h, W, t, n, L) { var gap = .26, w = wide(s, gap), k = W ? W / w : h, u = c - w * k / 2, q;
      for (q = 0; q < s.length; q++) { var g = FN[s[q]]; g[1].forEach(function (l) { for (var m = 0; m + 1 < l.length; m++) { var a = [u + l[m][0] * k, z + l[m][1] * h], b = [u + l[m + 1][0] * k, z + l[m + 1][1] * h], dx = b[0] - a[0], dz = b[1] - a[1], e = Math.hypot(dx, dz) || 1, x = dx / e * t * .3, y = dz / e * t * .3, px = -dz / e * t / 2, pz = dx / e * t / 2; poly(f, [[a[0] - x + px, a[1] - y + pz], [a[0] - x - px, a[1] - y - pz], [b[0] + x - px, b[1] + y - pz], [b[0] + x + px, b[1] + y + pz]], n, L); } }); u += (g[0] + gap) * k; } }

    /* ---- the hotel's own wall: a brown-red foot, four cream floors with small balconies, a cornice ---- */
    var FL = [7.75, 10.7, 13.65, 16.6], EA = 18.9, BASE = 6.3;
    function wall(f, a, b, G, Z, L) { on(f, a, b, G, Z + BASE, .12, PINK); on(f, a, b, Z + BASE, Z + BASE + .35, .22, CRL); on(f, a, b, Z + BASE + .3, Z + EA, 0, L || CR); on(f, a, b, Z + EA - .55, Z + EA, .3, CRL); }
    // k windows between a and b; o: arched top floor, balconies, foot openings
    function wins(f, a, b, k, Z, o) { o = o || {}; for (var q = 0; q < k; q++) { var c = a + (b - a) * (q + .5) / k; FL.forEach(function (z, m) { z += Z; var h = .72; if (o.wide) h = o.wide; if (m === 3 && o.arch) arch(f, c, h, z - 1, z + .35, .06, rnd(.16), 4); else on(f, c - h, c + h, z - .95, z + .85, .06, rnd(.16));
        if (m && !o.plain) { on(f, c - h - .35, c + h + .35, z - 1.35, z - .75, .5, CRL); cap([f(c - h - .35, 0), f(c - h - .35, .5), f(c + h + .35, .5), f(c + h + .35, 0)], z - .75, CRD); } });
        if (o.foot) { on(f, c - 1.15, c + 1.15, Z + 3.7, Z + 5.4, .18, CRD); on(f, c - .65, c + .65, Z + 3.8, Z + 5.3, .22, rnd(.2)); arch(f, c, .95, Z + .3, Z + 1.9, .2, AWN, 4); on(f, c - .75, c + .75, Z + .2, Z + 1.7, .24, rnd(.3)); } } }

    /* ================= the Spa Tower: south front and roofs as pictured, north side plain ================= */
    (function () {
      var Z = -.7, G = -3, A = [[-114.3, -160.3], [-66.1, -189.2], [16.3, -189.6], [66.5, -161.3]], B = [[53, -137.7], [8.6, -162.7], [-58.9, -162.2], [-101.3, -137.7]], C = -22.4, n;
      var fw = front(A[0], A[1]), fm = front(A[1], A[2]), fe = front(A[2], A[3]), M = C + 66.1;
      [fw, fm, fe].forEach(function (f) { wall(f, 0, f.l, G, Z); });
      wins(fw, 1.5, 19, 4, Z); wins(fw, 19.5, 34, 3, Z, { arch: 1, wide: .95 }); wins(fw, 36, 53, 3, Z); wins(fe, 4, 21, 3, Z, { foot: 1 }); wins(fe, 23, 38, 3, Z, { arch: 1, wide: .95, foot: 1 }); wins(fe, 39, 56.5, 4, Z, { foot: 1 });
      wins(fm, 7, 26, 4, Z, { foot: 1 }); wins(fm, 26.5, 33, 1, Z, { arch: 1, wide: 1.7 }); wins(fm, M + 10.7, M + 17, 1, Z, { arch: 1, wide: 1.7 }); wins(fm, M + 17.7, M + 36.5, 4, Z, { foot: 1 });
      [M - 13.8, M + 13.8].forEach(function (c) { arch(fm, c, 3.4, Z + .2, Z + 3.4, .2, PANE, 8); on(fm, c - .1, c + .1, Z + .2, Z + 6, .26, CRD); on(fm, c - 3.2, c + 3.2, Z + 3.1, Z + 3.3, .26, CRD); });
      // north side and ends: plain walls with plain windows
      [front(B[0], B[1]), front(B[1], B[2]), front(B[2], B[3])].forEach(function (f) { wall(f, 0, f.l, G, Z); var k = Math.round(f.l / 5.6); wins(f, 2, f.l - 2, k, Z, { plain: 1 }); });
      [[[66.5, -161.3], [63.1, -155], [65.5, -152.6], [66.5, -150.2], [66.5, -145.9], [63.6, -142.5], [61.2, -141.6], [58.8, -141.6], [55.9, -142.5], [53, -137.7]], [[-101.3, -137.7], [-104.2, -142.5], [-109, -141.1], [-112.9, -143], [-115.3, -147.8], [-115.3, -150.2], [-113.9, -153.1], [-111, -155], [-114.3, -160.3]]].forEach(function (p) {
        strip(p, G, Z + BASE, PINK); strip(p, Z + BASE, Z + EA, CR); var q = p.slice(1, -1); cap(q, Z + EA, WHR); FL.forEach(function (z) { strip(q.map(function (e) { return e; }), Z + z - 1.5, Z + z - 1.2, CRL); }); });
      // roof: a deep tile slope along the south, a flat roof behind it, a parapet along the north
      var e = K.offset(A.concat(B), -.8).slice(0, 4), b = K.offset(A.concat(B), 11), zr = Z + 23.3, ze = Z + EA, zf = Z + 20;
      b = [front(A[0], A[1])(8, -11), b[1], b[2], front(A[2], A[3])(fe.l - 8, -11)];
      for (n = 0; n < 3; n++) { roofs([[e[n], ze], [e[n + 1], ze], [b[n + 1], zr], [b[n], zr]]); strip([e[n], e[n + 1]], ze - .35, ze + .02, CRL); strip([b[n + 1], b[n]], zf - 1, zr, WHT); }
      var bw = fw(-.6, -20), be = fe(fe.l + .6, -20);
      roofs([[e[0], ze], [b[0], zr], [fw(3, -11), zf], [fw(-.6, -13), ze]]); roofs([[e[3], ze], [b[3], zr], [fe(fe.l - 3, -11), zf], [fe(fe.l + .6, -13), ze]]);
      lid([fw(0, -10.6), b[1], b[2], fe(fe.l, -10.6)].concat(B), Z + 21.3, 1.4, .5, CRL); strip(B.slice(), Z + EA - .1, Z + 21.3, CR); strip([fe(fe.l, -10.6), B[0]], Z + EA - .1, Z + 21.3, CR); strip([B[3], fw(0, -10.6)], Z + EA - .1, Z + 21.3, CR);
      // the big hip in the middle, its dormer tower, the two boxes in the slope
      var zt = Z + 27, L0 = [C - 21, -190.4], R0 = [C + 21, -190], L1 = [C - 6.5, -176.5], R1 = [C + 6.5, -176.5], L2 = [C - 6.5, -172.5], R2 = [C + 6.5, -172.5], L3 = [C - 15, -164.5], R3 = [C + 15, -164.5], ez = ze + .06;
      roofs([[L0, ez], [R0, ez], [R1, zt], [L1, zt]]); roofs([[L0, ez], [L1, zt], [L2, zt], [L3, zf]]); roofs([[R0, ez], [R3, zf], [R2, zt], [R1, zt]]); roofs([[L3, zf], [L2, zt], [R2, zt], [R3, zf]]); roofs([[L1, zt], [R1, zt], [R2, zt], [L2, zt]]);
      tower(C, -184.6, 7.4, 8, 0, Z + 19.5, Z + 27.3, 2.7); var fd = front([C - 3.7, -188.6], [C + 3.7, -188.6]); [1.9, 3.7, 5.5].forEach(function (u) { arch(fd, u, .75, Z + 23, Z + 25, .05, CRD, 6); });
      [[C - 39.5, 1], [C + 35, -1]].forEach(function (s) { R.box(s[0], -186.4, ze - .1, 7.2, 5.6, 3.2, 0, CR, GRY); R.box(s[0], -186.4, ze + 1.9, 8, 6.4, .4, 0, CRL, CRL); R.box(s[0], -186.2, ze + 2.3, 6.4, 5, .5, 0, CRL, P('#30353b', .02)); });
      // the entrance: two shoulders, the tall portico with twin arched windows, orange-red foot
      [[M - 10.2, M - 5.9], [M + 5.9, M + 10.2]].forEach(function (s, k) { out(fm, s[0], s[1], Z + 5, Z + 20.2, 0, 2, CR, CRL); on(fm, s[0] - .2, s[1] + .2, Z + EA - .5, Z + EA, 2.2, CRL); on(fm, s[0], s[1], G, Z + 5, 2, RED); var c = (s[0] + s[1]) / 2; FL.forEach(function (z, m) { if (m === 3) arch(fm, c, .8, Z + z - 1, Z + z + .3, 2.06, PANE, 5); else on(fm, c - .85, c + .85, Z + z - 1, Z + z + .8, 2.06, rnd(.2)); on(fm, c - 1.2, c + 1.2, Z + z - 1.4, Z + z - 1, 2.14, CRL); }); var x = k ? s[1] - .5 : s[0] + .5; out(fm, x - .5, x + .5, Z + 20.2, Z + 21.5, 1, 2, CRL); });
      out(fm, M - 5.9, M + 5.9, Z + 5, Z + 21.8, 0, 3.4, CR, CRL); on(fm, M - 5.9, M + 5.9, G, Z + 5, 3.4, RED); on(fm, M - 6.1, M + 6.1, Z + 19.2, Z + 19.7, 3.7, CRL); on(fm, M - 6.1, M + 6.1, Z + 21.4, Z + 21.9, 3.7, CRL);
      [-1, 1].forEach(function (s) { out(fm, M + s * 4.6 - 1.3, M + s * 4.6 + 1.3, Z + 19.6, Z + 22.9, 1, 3.9, CR, CRL); R.lathe(fm(M + s * 4.6, 2.4)[0], fm(M + s * 4.6, 2.4)[1], [[1.1, Z + 22.9], [.1, Z + 24]], 4, CRL, Math.PI / 4);
        var c = M + s * 1.62; arch(fm, c, 1.55, Z + 6, Z + 16, 3.44, RED, 8); arch(fm, c, 1.28, Z + 6, Z + 16, 3.5, PANE, 8); on(fm, c - .07, c + .07, Z + 6, Z + 17.1, 3.55, CRL); for (n = 0; n < 7; n++) on(fm, c - 1.25, c + 1.25, Z + 7.6 + n * 1.45, Z + 7.72 + n * 1.45, 3.55, CRL); });
      poly(fm, K.circle(M, Z + 18.1, .62, 10), 3.5, CRD);
      // the drive-in roof, on the map's own outline
      var x0 = -29.6, x1 = -14.6, y0 = -212.6, y1 = -192.6, q = front([x0, y0], [x1, y0]), w = front([x0, y1], [x0, y0]), o = front([x1, y0], [x1, y1]), g = -3.4, zc = 5;
      [[q, 15], [w, 20], [o, 20]].forEach(function (s) { on(s[0], 0, s[1], g, zc, 0, RED); on(s[0], -.3, s[1] + .3, zc - .8, zc + .5, .3, CRL); }); poly(q, [[2.4, -2.1], [12.6, -2.1], [12.6, 1.6], [11, 2.6], [7.5, 3], [4, 2.6], [2.4, 1.6]], .06, DARK);
      [w, o].forEach(function (f) { [3.6, 10, 16.4].forEach(function (u) { poly(f, [[u - 2.4, -1.9], [u + 2.4, -1.9], [u + 2.4, 1.8], [u + 1.4, 2.7], [u - 1.4, 2.7], [u - 2.4, 1.8]], .06, DARK); }); });
      lid([[x0 - .3, y0 - .3], [x1 + .3, y0 - .3], [x1 + .3, y1], [x0 - .3, y1]], zc + .5, .7, .5); on(q, 3, 12, 2.6, 2.75, .1, LIT);
    })();

    /* ================= the Palms Tower: drawn once for the south wing and half the middle, and mirrored to the north ================= */
    var PZ = 1.1, PG = -.6, YM = -45.7, e0 = [-226.2, -122.8], e1 = [-251.8, -79.1], w1 = [-275.6, -87.6], w0 = [-247.9, -135.3];
    var EW = front(e0, e1), EM = front(e1, [-251.8, YM]), WW = front(w1, w0), WM = front([-275.6, YM], w1);
    R.mirror(function () {
      var Z = PZ, G = PG, k;
      [EW, EM, WW, WM].forEach(function (f) { wall(f, 0, f.l, G, Z); });
      // garden side: end tower, arches, the curved gable, the tower at the bend, three window lines beside the middle
      wins(EW, 0, 8.5, 1, Z, { arch: 1, wide: 1.1, plain: 1 }); wins(EW, 9, 22, 5, Z, { arch: 1, wide: .9 }); wins(EW, 22.5, 36, 3, Z); wins(EW, 36.5, 42.5, 2, Z, { arch: 1, wide: .9 }); wins(EW, 43.5, 50, 1, Z, { arch: 1 }); wins(EM, 1, 10, 3, Z, { arch: 1, wide: .9 }); wins(EM, 11.5, 26, 3, Z, { arch: 1 });
      // west side: two windows a bay, the top ones arched, round windows next to the bow
      wins(WW, 1, WW.l - 1, 10, Z, { arch: 1 }); wins(WM, 17, 41, 4, Z, { arch: 1 }); [12.8].forEach(function (u) { FL.slice(0, 3).forEach(function (z) { on(WM, u - .8, u + .8, Z + z - .95, Z + z + .85, .06, rnd(.2)); on(WM, u - 1.3, u + 1.3, Z + z - 1.4, Z + z - .8, .5, CRL); }); poly(WM, K.circle(u, Z + 16.7, 1, 10), .06, CRL); poly(WM, K.circle(u, Z + 16.7, .8, 10), .1, PANE); });
      // the south end: open balconies between tall piers
      var E = [[-243.6, -132.4], [-240.2, -138.7], [-227.7, -131.5], [-231.5, -125.7]], fS = front(E[1], E[2]), fa = front(E[0], E[1]), fb = front(E[2], E[3]); strip([w0, E[0]], G, Z + EA, CR); strip([E[3], e0], G, Z + EA, CR);
      [fa, fS, fb].forEach(function (f) { on(f, 0, f.l, G, Z + EA, -.02, SHADE); on(f, 0, f.l, G, Z + BASE - 1, .1, PINK); var c = Math.round(f.l / 4.8); for (k = 0; k <= c; k++) { var u = Math.min(f.l - .55, Math.max(.55, f.l * k / c)); out(f, u - .55, u + .55, G, Z + EA, 0, .75, CR); }
        FL.forEach(function (z) { on(f, 0, f.l, Z + z - 1.7, Z + z - .55, .55, CRL); on(f, .6, f.l - .6, Z + z - .5, Z + z + .9, .02, PANE); }); on(f, 0, f.l, Z + EA - .8, Z + EA, .8, CRL); });
      var top = [w0, E[0], E[1], E[2], E[3], e0, e1, [-251.8, YM], [-275.6, YM], w1], zp = Z + 20.5; strip([w1, w0, E[0], E[1], E[2], E[3], e0, e1], Z + EA - .05, zp, CR); strip([e1, [-251.8, YM]], Z + EA - .05, zp, CR); strip([[-275.6, YM], w1], Z + EA - .05, zp, CR);
      var q = K.offset(K.orient(top.slice(), true), .45); R.asRoof(function () { R.band(K.orient(top.slice(), true), q, zp, zp, CRL); R.cap(q, [], Z + 19.3, WHR); }); R.walls(q.slice().reverse(), Z + 19.3, zp, WHT, 0);
      // tile strips above the arches, set back behind the cornice
      [[EW, 9, 22], [EW, 36, 42.5], [EM, 0, 10], [WW, 8, 19], [WW, 34, 45]].forEach(function (s) { roofs([[s[0](s[1], .5), Z + EA + .02], [s[0](s[2], .5), Z + EA + .02], [s[0](s[2], -1.6), zp + .5], [s[0](s[1], -1.6), zp + .5]]); strip([s[0](s[2], -1.6), s[0](s[1], -1.6)], Z + 19, zp + .5, CRD); });
      on(EW, 23.3, 35, Z + EA + .1, Z + EA + .7, .5, TILE);
      // two curved gables, one each side, and the tile roof between them
      crest(EW, 29.2, 7, zp - .2, 4.1, -.7, .15, CR); crest(WW, WW.l - 29.2, 7, zp - .2, 4.1, -.7, .15, CR);
      (function () { var a = EW(23.4, -.7), b = EW(35, -.7), m = EW(29.2, -.7), a2 = WW(WW.l - 23.4, -.7), b2 = WW(WW.l - 35, -.7), m2 = WW(WW.l - 29.2, -.7); roofs([[a, Z + 19.5], [m, Z + 23.6], [m2, Z + 23.6], [a2, Z + 19.5]]); roofs([[b, Z + 19.5], [b2, Z + 19.5], [m2, Z + 23.6], [m, Z + 23.6]]); })();
      // small hipped towers: at the end and at the bend, on both sides
      var ro = Math.atan2(EW.d[1], EW.d[0]), t; t = EW(4.4, -3.9); tower(t[0], t[1], 8.6, 8, ro, Z + 18.7, Z + 22.3, 2.6); t = EW(46.4, -3.4); tower(t[0], t[1], 6.8, 7, ro, Z + 18.7, Z + 22.3, 2.5); t = WW(WW.l - 6, -4.4); tower(t[0], t[1], 7.4, 7, ro, Z + 19.3, Z + 22.6, 2.5); t = WW(5, -4.4); tower(t[0], t[1], 7, 6.6, ro, Z + 19.3, Z + 22.6, 2.5);
      // tile roof leaning on the tall middle
      (function () { var ys = -69.5, yn = -55.6, za = Z + 19.6, zb = Z + 25; roofs([[[-273.6, ys], za], [[-256.4, ys], za], [[-262, yn], zb], [[-270, yn], zb]]); roofs([[[-256.4, ys], za], [[-256.4, yn], za], [[-262, yn], zb]]); roofs([[[-273.6, yn], za], [[-273.6, ys], za], [[-270, yn], zb]]); })();
    }, { y: YM });
    // the names: dark letters under the curved gable of the south end; its twin on the north end is plain (that end is not shown)
    (function () { var f = front([-240.2, -138.7], [-227.7, -131.5]), Z = PZ; crest(f, f.l / 2, 5.4, Z + 20.3, 3.9, -.7, .1, CR); word(f, 'JW MARRIOTT', f.l / 2, Z + 20.75, 1.15, 8.2, .24, .2, SGN);
      var g = front([-228.6, 39.6], [-240.2, 46.8]); crest(g, g.l / 2, 5.4, Z + 20.3, 3.9, -.7, .1, CR); })();

    /* the tall middle of the Palms Tower: the bow with its balconies, the four arched windows, the curved gable; on the garden side the tall window */
    (function () {
      var Z = PZ, G = PG, x0 = -274, x1 = -259.6, y0 = YM - 10, y1 = YM + 10, W = front([x0, y1], [x0, y0]), r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], za = Z + 30.7, k, m;   // height after the picture of 4 February 2018 from the Suncoast (4.5 m more than read before)
      R.walls(r, Z + 19, za, CR, 0); lid(r, za, .9, .6); [W, front([x1, y0], [x1, y1]), front([x0, y0], [x1, y0]), front([x1, y1], [x0, y1])].forEach(function (f) { on(f, -.35, f.l + .35, za - .9, za - .35, .4, CRL); });
      crest(W, 10, 8.4, za - .1, 4.4, -.9, .05, CR); on(W, 9, 11, za + 3.1, za + 4.5, .2, CRL); [W(.9, -.8), W(19.1, -.8), [x1 - .8, y0 + .9], [x1 - .8, y1 - .9]].forEach(function (p) { R.box(p[0], p[1], za, 1.3, 1.3, 1.3, 0, CR, CRL); R.lathe(p[0], p[1], [[.2, za + 1.3], [.62, za + 1.9], [.2, za + 2.5], [.02, za + 2.55]], 8, CRL); });
      [3.7, 7.9, 12.1, 16.3].forEach(function (u) { arch(W, u, 1.6, Z + 21, Z + 26.7, .08, CRL, 8); arch(W, u, 1.22, Z + 21, Z + 26.6, .14, rnd(.6), 8); on(W, u - .05, u + .05, Z + 21, Z + 27.8, .18, CRL); [22.9, 24.8, 26.6].forEach(function (z) { on(W, u - 1.2, u + 1.2, Z + z, Z + z + .1, .18, CRL); }); });
      // bow: eight sides of a flat curve
      var B = [], N = 8; for (k = 0; k <= N; k++) { var t = k / N * 2 - 1; B.push([-275.6 - 3.6 * (1 - t * t), YM - t * 9.6]); } strip(B, G, Z + BASE, PINK); strip(B, Z + BASE, Z + EA, CR); var bo = B.map(function (p) { return [p[0] - .45, p[1]]; }); strip(bo, Z + EA - .7, Z + EA, CRL); strip(bo, Z + EA, Z + EA + 1.1, CRD); strip(bo.slice().reverse(), Z + EA, Z + EA + 1.1, CRD); cap(bo.concat([[-274, YM - 9.6], [-274, YM + 9.6]]), Z + EA, CRL);
      for (k = 0; k < 4; k++) { var f = front(B[k * 2], B[k * 2 + 2]), c = f.l / 2; FL.forEach(function (z, q) { if (q === 3) arch(f, c, 1.55, Z + z - 1.2, Z + z + .1, .42, SHADE, 8); else on(f, c - 1.55, c + 1.55, Z + z - 1.2, Z + z + 1, .42, SHADE); on(f, c - 1, c + 1, Z + z - 1.1, Z + z + .7, .46, rnd(.35)); on(f, c - 1.75, c + 1.75, Z + z - 1.4, Z + z - .5, .62, CRL); }); on(f, .05, .5, Z + BASE, Z + EA - .7, .5, CRL); on(f, f.l - .5, f.l - .05, Z + BASE, Z + EA - .7, .5, CRL); }
      // garden side bay with the tall arched window
      var E = front([-251.8, YM - 6.5], [-251.8, YM + 6.5]); out(E, 0, 13, G, Z + 22, -9, 1.2, CR, CRL); on(E, -.2, 13.2, Z + 21.4, Z + 22, 1.5, CRL); arch(E, 6.5, 1.9, Z + 6.6, Z + 15.6, 1.26, CRL, 10); arch(E, 6.5, 1.6, Z + 6.6, Z + 15.6, 1.32, PANE, 10); [-.55, .55].forEach(function (d) { on(E, 6.45 + d, 6.55 + d, Z + 6.6, Z + 17, 1.38, CRL); }); for (m = 0; m < 6; m++) on(E, 4.95, 8.05, Z + 8 + m * 1.6, Z + 8.12 + m * 1.6, 1.38, CRL);
    })();
    /* the hotel's round drive-in roof on Canyon Run Drive, the lit name on its curve */
    (function () { var g = -.2, z1 = 6.6, r = [[-277.5, -38.9], [-296.6, -39.2], [-300.4, -40.8], [-302.6, -43.4], [-303.1, -46.2], [-302.6, -49], [-300.4, -51.6], [-296.6, -53.3], [-277.5, -53.4]], k; strip(r, g, z1, CR); strip(r.map(function (p) { return [p[0] < -290 ? p[0] - .4 : p[0], p[1] + (p[1] > -46 ? .4 : -.4)]; }), z1 - 1, z1, CRL); lid(r, z1, .8, .5);
      [front(r[0], r[1]), front(r[7], r[8])].forEach(function (f) { [3.4, 9.5, 15.6].forEach(function (u) { arch(f, u, 2.2, g, 2.2, .06, DARK, 8); }); }); [[1, 2], [6, 7]].forEach(function (s) { var f = front(r[s[0]], r[s[1]]); arch(f, f.l / 2, 1.5, g, 2.2, .06, DARK, 6); });
      var f = front([-301.7, -43.4], [-299.9, -51.4]); on(f, 0, 8.2, 4.1, 5.5, 2.05, CRD); word(f, 'JW MARRIOTT', 4.1, 4.3, 1, 7.6, .2, 2.12, WLET); var a = front([-303.1, -45.4], [-303.1, -48.4]); on(a, .3, 2.7, g, 3.6, .1, DARK); })();

    /* ================= the food hall: stepped walls under one wide tile roof, a white roof deck and the lantern ================= */
    function barrel(f, u, z, r, d) { var a = arc(u, r, z, r, 8), q; poly(f, a, 0, CRL); poly(f, arc(u, r * .72, z, r * .72, 8), .06, CRD); for (q = 0; q < 8; q++) roofs([[f(a[q][0], 0), a[q][1]], [f(a[q + 1][0], 0), a[q + 1][1]], [f(a[q + 1][0], -d), a[q + 1][1]], [f(a[q][0], -d), a[q][1]]], WHT); on(f, u - r, u + r, z - 4, z, 0, CR); strip([f(u - r, -d), f(u - r, 0)], z - 4, z, CR); strip([f(u + r, 0), f(u + r, -d)], z - 4, z, CR); }
    (function () {
      var S = [[-142.3, -29.6], [-149.1, -29.1], [-148.6, -21.4], [-155.3, -21.4], [-155.3, -13.7], [-163.5, -13.7], [-163.5, -7], [-185.7, -7], [-185.7, -13.7], [-192.5, -13.7], [-192.5, -21.4], [-200.2, -21.4], [-200.2, -28.6], [-207.4, -28.6], [-207.4, -50.7], [-200.2, -51.2], [-200.2, -57.5], [-192.5, -57.5], [-192.5, -64.7], [-185.7, -64.7], [-185.7, -72.4], [-163.5, -72.4], [-163.5, -64.7], [-155.8, -65.2], [-155.8, -57.9], [-149.1, -57.9], [-149.1, -51.2], [-142.3, -51.2]], z = 6, k, a;
      R.walls(S, -.5, z, CR, 0); var O = [[-141.6, -51.6], [-141.6, -28.8], [-163, -6.2], [-186.2, -6.2], [-208.2, -28.2], [-208.2, -51], [-186.2, -73.2], [-163, -73.2]], I = [[-158.7, -49.8], [-158.7, -30.1], [-165.9, -22.4], [-185.7, -22.4], [-193, -29.6], [-193, -49.3], [-186.2, -56.5], [-165.9, -56.5]]; cap(O, z - .1, CRD, true); R.walls(O, z - .1, z + .25, CRL, 0); for (k = 0; k < 8; k++) roofs([[O[k], z + .25], [O[(k + 1) % 8], z + .25], [I[(k + 1) % 8], 10.6], [I[k], 10.6]]);
      var D = [[-165.9, -22.4], [-185.7, -22.4], [-185.7, -29.6], [-193, -29.6], [-193, -49.3], [-186.2, -49.3], [-186.2, -56.5], [-165.9, -56.5], [-165.9, -49.3], [-158.7, -49.8], [-158.7, -30.1], [-165.9, -30.1]]; R.walls(D, 7, 11.9, CR, 0); lid(D, 11.9, 1.2, .6); D.forEach(function (p) { R.box(p[0], p[1], 10.6, 1.2, 1.2, 1.6, 0, CRL, CRL); });
      R.lathe(-176, -40, [[6.6, 10.7], [6.6, 15], [6.6, 15], [7.4, 15.1]], 8, CR, Math.PI / 8); for (k = 0; k < 8; k++) { a = k * Math.PI / 4; var t = [-Math.sin(a), Math.cos(a)], c = [-176 + 6.12 * Math.cos(a), -40 + 6.12 * Math.sin(a)], f = front(c, [c[0] + t[0], c[1] + t[1]]); [-1.35, 0, 1.35].forEach(function (u) { arch(f, u, .48, 11.9, 13.5, .06, PANE, 5); }); }
      R.asRoof(function () { R.lathe(-176, -40, [[7.5, 15.1], [1.9, 18.6]], 8, TILE, Math.PI / 8); }); R.lathe(-176, -40, [[1.7, 18.5], [1.7, 20.8], [2.1, 20.9]], 8, CR, Math.PI / 8); R.asRoof(function () { R.lathe(-176, -40, [[2.2, 20.9], [.05, 22.4]], 8, TILE, Math.PI / 8); });
      barrel(front([-179, -73.6], [-170, -73.6]), 4.5, 6.6, 2.9, 12); barrel(front([-170, -5.8], [-179, -5.8]), 4.5, 6.6, 2.9, 12);
      // plain doors and windows of the garden walls (their number is ours)
      [[S[27], S[0]], [S[20], S[21]], [S[6], S[7]]].forEach(function (s) { var f = front(s[0], s[1]); for (k = 0; k < 3; k++) if (Math.abs((k + .5) / 3 - .5) > .1 || f.l < 22) arch(f, f.l * (k + .5) / 3, 1.3, .7, 2.9, .06, rnd(.5), 6); });
      // the glazed way from the Palms Tower
      var w = [[-207.4, -45], [-207.4, -35], [-251.8, -34.9], [-251.8, -44.5]]; R.walls(w, -.2, 5.4, CR, 0); hipR(-229.6, -39.8, 45, 11.4, 0, 5.4, 2.6); [front(w[1], w[2]), front(w[3], w[0])].forEach(function (f) { for (k = 0; k < 6; k++) arch(f, 5 + k * 6.9, 1.9, 1.2, 2.9, .06, rnd(.4), 6); });
    })();

    /* ================= the promenade hall and the conference centre: tile skirts round flat white roofs ================= */
    (function () {
      var r = [[-72.9, -66.6], [-71.9, -14.2], [-79.6, -6], [-134.6, -5.1], [-141.8, -12.8], [-142.8, -66.6], [-135.1, -74.3], [-82, -74.8]], o = K.offset(r, -.7), q = K.offset(r, 8), z = 6.9; R.walls(r, -.6, z, CR, 0); R.walls(o, z - .1, z + .25, CRL, 0); cap(o, z - .1, CRD, true); R.asRoof(function () { R.band(o, q, z + .25, 11.6, TILE); }); lid(q, 11.7, .5, .3);
      barrel(front([-146, -62.4], [-138.4, -70.6]), 5.6, 7, 2.9, 11); (function () { var f = front([-113, -78.4], [-103, -78.4]); out(f, 0, 10, -.6, 8.9, -9, 0, CR, WHR); on(f, -.2, 10.2, 8.4, 9, .25, CRL); arch(f, 5, 3, 1, 4, .06, CRD, 8); })();
      var S = [[-145.2, 13.7], [-113.9, 6], [-102.3, 12.7], [-66.1, 3.6], [-57, -10]], N = [[-46, 14], [-36.2, 19.9], [-29.9, 39.6], [-34.3, 46.4], [-29, 49.2], [-42, 71.3], [-46.8, 68.5], [-55, 82.4], [-64.2, 85.3], [-71.4, 98.7], [-82, 101.1], [-161.6, 55.5], [-164.5, 47.8]], a = S.concat(N), i7 = K.offset(a, 7.5).slice(0, 5), so = K.offset(a, -.7).slice(0, 5), k; strip(S, -.6, 8.2, CR); strip([S[4]].concat(N, [S[0]]), -1.6, 13.2, CR); i7[0] = [-149, 20.6]; i7[4] = [-50, 2];
      for (k = 0; k < 4; k++) { roofs([[so[k], 8.3], [so[k + 1], 8.3], [i7[k + 1], 13], [i7[k], 13]]); strip([so[k], so[k + 1]], 8, 8.35, CRL); } lid(i7.concat(N), 13.2, .8, .5); strip([S[4], i7[4]], 8, 13.2, CR); strip([i7[0], S[0]], 8, 13.2, CR);
      // the spa: a higher and a lower white roof, plain walls
      var h = [[-80, -74], [-80, -84], [-60, -89], [-47, -126], [-31, -130.4], [-29.9, -90.6], [-11.6, -90.6], [-11.6, -76]], l = [[-79.6, -83], [-79.6, -103.1], [-53.6, -130.5], [-30.9, -130.5], [-40, -110]]; R.walls(h, -1.6, 9.6, CR, 0); lid(h, 9.6, .5, .4); R.walls(l, -1.8, 6.2, CR, 0); lid(l, 6.2, .5, .4);
      // the way to the Spa Tower with its round bays and the small tile roofs
      var w = [[-24.6, -90.6], [-29.9, -90.6], [-31.4, -162.2], [-25.1, -162.2], [-25.1, -143], [-24.6, -122]]; w = K.orient(w, true); R.walls(w, -2, 4.6, CR, 0); lid(w, 4.6, .4, .3);
      [[-15, -145.4, 5.6, 1.9], [-11, -130.4, 6, 0], [-13.6, -115.9, 5, 0]].forEach(function (p) { R.lathe(p[0], p[1], [[p[2], -2], [p[2], 4.8], [p[2] + .6, 4.9]], 8, CR, Math.PI / 8); for (k = 0; k < 8; k++) { var t = k * Math.PI / 4, d = p[2] * .93, f = front([p[0] + d * Math.cos(t), p[1] + d * Math.sin(t)], [p[0] + d * Math.cos(t) - Math.sin(t), p[1] + d * Math.sin(t) + Math.cos(t)]); arch(f, 0, 1.2, -1, 2.2, .05, rnd(.5), 6); }
        R.asRoof(function () { R.lathe(p[0], p[1], [[p[2] + .7, 4.9], [p[3] ? 1.5 : .1, 8.4]], 8, TILE, Math.PI / 8); }); if (p[3]) { R.lathe(p[0], p[1], [[1.35, 8.3], [1.35, 10.4], [1.7, 10.5]], 8, CR, Math.PI / 8); R.asRoof(function () { R.lathe(p[0], p[1], [[1.8, 10.5], [.05, 11.8]], 8, TILE, Math.PI / 8); }); } }); R.box(-21, -130, -2, 9, 40, 6.2, 0, CR, WHR);
    })();

    /* ================= the casino: the round terrace, its pavilions, the drum of the upper hall, the drive-in roof ================= */
    (function () {
      var X = -21.5, Y = -40, T = 9.4, a, k, C = []; for (k = 0; k <= 22; k++) { a = (158 + k * 11) * Math.PI / 180; C.push([X + 41.7 * Math.cos(a), Y + 41.7 * Math.sin(a)]); }
      strip(C, -.8, T + 1.1, CR); var In = C.map(function (p) { return [X + (p[0] - X) * .985, Y + (p[1] - Y) * .985]; }); strip(In.slice().reverse(), T, T + 1.1, CRD); for (k = 0; k < 22; k++) roofs([[C[k], T + 1.1], [C[k + 1], T + 1.1], [In[k + 1], T + 1.1], [In[k], T + 1.1]], CRL); cap(In, T, P('#7c6656', .01)); strip(C.map(function (p) { return [X + (p[0] - X) * 1.006, Y + (p[1] - Y) * 1.006]; }), T - .3, T + .1, CRL);
      // the high block behind: white roof, a tile slope towards the terrace
      var H = [[-57, -33], [12, -33], [9, -11], [-2.5, 19], [-13.1, 14.2], [-36.2, 19], [-46, 13], [-57.4, -11]], z = 15.6; R.walls(H, -.8, z, CR, 0); lid([[-57, -28.5], [12, -28.5]].concat(H.slice(2)), z, .5, .4); roofs([[[-57.5, -34], 13.2], [[12.5, -34], 13.2], [[12.5, -28.5], z], [[-57.5, -28.5], z]]); strip([[-57.5, -34], [12.5, -34]], 12.9, 13.25, CRL);
      // the drum: arched doors under white awnings, a ring of tile, a shallow white cone
      R.lathe(X, Y, [[20.4, T - .2], [20.4, 13.6], [21.6, 13.7]], 28, CR); R.asRoof(function () { R.lathe(X, Y, [[21.8, 13.7], [21.8, 14], [16.4, 16.7]], 28, TILE); R.lathe(X, Y, [[16.6, 16.7], [8, 18.8], [.1, 20.3]], 28, WHT); });
      for (k = 0; k < 22; k++) { a = (185 + k * 8.2) * Math.PI / 180; var p = [X + 20.45 * Math.cos(a), Y + 20.45 * Math.sin(a)], f = front(p, [p[0] - Math.sin(a), p[1] + Math.cos(a)]); on(f, -.95, .95, T, T + 2.3, .1, rnd(.55)); quad([[f(-1.2, .15), T + 3.5], [f(1.2, .15), T + 3.5], [f(1.2, 1.2), T + 2.3], [f(-1.2, 1.2), T + 2.3]], AWN); }
      function pav(x, y, w, d, t, z0, z1, h) { var c = Math.cos(t), s = Math.sin(t); tower(x, y, w, d, t, z0, z1, h); [[w, d, c, s], [w, d, -c, -s], [d, w, -s, c], [d, w, s, -c]].forEach(function (q) { var f = front([x - q[2] * q[0] / 2 + q[3] * q[1] / 2, y - q[3] * q[0] / 2 - q[2] * q[1] / 2], [x + q[2] * q[0] / 2 + q[3] * q[1] / 2, y + q[3] * q[0] / 2 - q[2] * q[1] / 2]); [.27, .73].forEach(function (u) { arch(f, q[0] * u, q[0] * .155, Math.max(z0, T), z1 - 2.1, .05, SHADE, 6); }); }); }
      pav(X, Y - 38, 9.6, 6.6, 0, -.8, 13.4, 2.9); pav(X - 24.5, Y - 29, 9.6, 6.6, -.7, -.8, 13.4, 2.9); pav(X + 24.5, Y - 29, 9.6, 6.6, .7, -.8, 13.4, 2.9); pav(-57.5, -37, 9.2, 9.2, 0, -.8, 14, 2.9); pav(10.5, -34.5, 9.2, 9.2, 0, -.8, 14, 2.9);
      // the drive-in roof on the map's own outline: four corner towers, a tile roof, a small tower with a row of arches
      var o = [21, -63], d = [.966, -.258], f = front(o, [o[0] + d[0], o[1] + d[1]]), w = 28, e = 22.4, t = Math.atan2(d[1], d[0]), ze = 7.4, q = function (u, v) { return f(u, -v); };
      R.box(q(w / 2, e / 2)[0], q(w / 2, e / 2)[1], -.6, w, e, ze + .6, t, CR, null, true); cap([q(-.6, -.6), q(w + .6, -.6), q(w + .6, e + .6), q(-.6, e + .6)], ze - .1, CRD, true);
      var m = [q(6.5, 6.2), q(w - 6.5, 6.2), q(w - 6.5, e - 6.2), q(6.5, e - 6.2)], b = [q(-.6, -.6), q(w + .6, -.6), q(w + .6, e + .6), q(-.6, e + .6)]; for (k = 0; k < 4; k++) { roofs([[b[k], ze], [b[(k + 1) % 4], ze], [m[(k + 1) % 4], 11], [m[k], 11]]); strip([b[k], b[(k + 1) % 4]], ze - .4, ze + .02, CRL); }
      var c = q(w / 2, e / 2); tower(c[0], c[1], 15, 10, t, 10, 13.9, 2.4); [[3.2, 3.2], [w - 3.2, 3.2], [w - 3.2, e - 3.2], [3.2, e - 3.2]].forEach(function (s) { var p = q(s[0], s[1]); tower(p[0], p[1], 5.4, 5.4, t, -.6, 11.4, 1.9); });
      var fr = [front(q(0, 0), q(w, 0)), front(q(w, 0), q(w, e)), front(q(w, e), q(0, e))]; fr.forEach(function (g) { on(g, 6.4, g.l - 6.4, -.2, 5, .06, DARK); on(g, 6.4, g.l - 6.4, 4.7, 5, .1, LIT); });
      [front(q(6.5, 6.2), q(w - 6.5, 6.2)), front(q(w - 6.5, e - 6.2), q(6.5, e - 6.2))].forEach(function (g) { for (k = 0; k < 5; k++) arch(g, 4.3 + k * 1.6, .55, 11.4, 12.5, .06, PANE, 5); });
    })();

    /* ================= the car house: three decks and the roof, sun roofs in rows, a scroll at the middle of two sides ================= */
    (function () { var r = [[-22.7, 68], [34.2, -30.1], [98.3, 7.9], [42.9, 104.5]], g = -.8, n, f, k, z, u; R.walls(K.offset(r, 1.2), g, 9.4, P('#24211d', .02), 0);
      for (k = 0; k < 4; k++) { z = k * 3.15; R.walls(r, k ? z - .5 : g, z + 1.15, CR, 0); if (k) R.asRoof(function () { R.cap(K.orient(r.slice(), true), [], z - .5, DARK, true); }); }
      var q = K.offset(r, .4); R.asRoof(function () { R.band(r, q, 10.6, 10.6, CRL); R.cap(q, [], 9.5, R.L.decktop(Math.atan2(38, 64.1))); }); R.walls(q.slice().reverse(), 9.5, 10.6, CRD, 0);
      for (n = 0; n < 4; n++) { f = front(r[n], r[(n + 1) % 4]); var m = Math.round(f.l / 9); for (k = 0; k <= m; k++) { u = Math.min(f.l - .6, Math.max(.6, f.l * k / m)); on(f, u - .55, u + .55, .8, 9.2, .02, CR); } if (n === 1 || n === 3) { crest(f, f.l / 2, 6, 10.5, 3, -.6, .3, CRL); on(f, f.l / 2 - 5, f.l / 2 + 5, g, 10.5, .25, CR); } }
      var A = front(r[0], r[1]), t = Math.atan2(A.d[1], A.d[0]); [[8, 38], [20, 38], [32, 38], [44, 30], [60, 34], [68, 38]].forEach(function (s, k) { [28, 82].forEach(function (c) { if (k === 3 && c > 50) return; var p = A(c, -s[0]); R.box(p[0], p[1], 12.2, s[1], 6.2, .25, t, GRY, WHT); cap(K.rect(p[0], p[1], s[1], 6.2, t), 12.2, SHADE, true); [-.4, 0, .4].forEach(function (d) { var e = A(c + d * s[1], -s[0]); R.box(e[0], e[1], 9.5, .3, .3, 2.7, t, GRY, null, true); }); }); });
    })();

    /* the stone lodge in the garden: a plain hipped roof of brown shingles */
    (function () { var c = [-57.5, -205.8]; R.box(c[0], c[1], -3, 9, 13.6, 5.6, 0, STONE, null, true); R.asRoof(function () { R.hip(c[0], c[1], 15, 10.6, Math.PI / 2, 2.6, 4, P('#5a4d42', .01)); }); R.box(c[0], c[1] + 5, 3, 1.6, 1.6, 4.2, 0, STONE, STONE); })();

    /* ================= signs at the roads ================= */
    /* the road sign: name in dark letters over a screen (the screen's advertisements are left off). Its corner is seen in the picture, the exact spot is ours, good to about 10 m; the south face is assumed the same */
    (function () { var x = 279, y = -224.3, g = -4.5, h = 13.4, w = 9, d = 1.8, t = 0; R.box(x, y, g, w, d, h - g, t, SPOST, SPOST); R.box(x, y, h, w + .7, d + .7, .5, t, CRD, CRD);
      [front([x + w / 2, y + d / 2], [x - w / 2, y + d / 2]), front([x - w / 2, y - d / 2], [x + w / 2, y - d / 2])].forEach(function (f) { word(f, 'SUMMERLIN', w / 2, 10.75, 1.1, 7.9, .25, .08, SGN); word(f, 'THE RESORT AT', w / 2, 12.3, .5, 4.4, .12, .08, SGN); on(f, .1, w - .9, -.6, 10.2, .25, SCR); }); })();
    /* the two low hotel signs: curved wall between posts with balls, a dark panel. JW MARRIOTT; the small lines are left off */
    function low(x, y, a, g) { var c = Math.cos(a), s = Math.sin(a), f = front([x - c * 5, y - s * 5], [x + c * 5, y + s * 5]), top = [[.4, g - 1], [9.6, g - 1], [9.6, g + 2.3], [8.2, g + 2.35], [7, g + 2.75], [6, g + 3.15], [5, g + 3.3], [4, g + 3.15], [3, g + 2.75], [1.8, g + 2.35], [.4, g + 2.3]], k; poly(f, top, .35, CRL); R.facePoly(top.map(function (q) { return [f(q[0], -.35), q[1]]; }), CRL, { toward: [-f.o[0], -f.o[1], 0] }); for (k = 2; k < 10; k++) quad([[f(top[k][0], .35), top[k][1]], [f(top[k + 1][0], .35), top[k + 1][1]], [f(top[k + 1][0], -.35), top[k + 1][1]], [f(top[k][0], -.35), top[k][1]]], CRL, [0, 0, 1]);
      poly(f, [[.7, g + .5], [9.3, g + .5], [9.3, g + 1.75], [8, g + 1.85], [6.8, g + 2.25], [5.8, g + 2.65], [5, g + 2.75], [4.2, g + 2.65], [3.2, g + 2.25], [2, g + 1.85], [.7, g + 1.75]], .42, PAL); word(f, 'JW MARRIOTT', 5, g + .95, .72, 5.9, .14, .48, WHL); [.1, 9.9].forEach(function (u) { var p = f(u, 0); R.box(p[0], p[1], g - 1, 1, 1, 3.6, a, CRL, CRL); R.box(p[0], p[1], g + 2.6, 1.3, 1.3, .25, a, CRL, CRL); R.lathe(p[0], p[1], [[.15, g + 2.85], [.42, g + 3.25], [.15, g + 3.7], [.01, g + 3.72]], 8, CRL); }); }
    low(-309, -69, -1.15, 0); low(-6, -238, 0, -3);

    var res = R.finish();
    // small rings on the middles (by area) of the map's own blocks: they go
    res.masks = [[-87, -14.1], [40.8, 36.3], [-33.5, -30.2], [-107.5, -40], [-255.3, -45.8], [-58.4, -169.3], [30.9, -165.3], [6.8, -40.1], [-175.9, -39.6], [-21.1, -129.1], [36.2, -55.9], [-9.2, 60.1], [-229.7, -40], [-288.5, -46.2], [-22, -200.7], [-56.8, -205.3], [-23.8, -167.7]].map(function (c) { var h = 3.5; return [[c[0] - h, c[1] - h], [c[0] + h, c[1] - h], [c[0] + h, c[1] + h], [c[0] - h, c[1] + h]]; });
    // none of the map's own trees on the buildings
    res.plants = [[[-117, -161], [-67, -191.5], [-31, -191.5], [-31, -215], [-13, -215], [-13, -191.5], [17, -191.5], [69, -162], [69, -140], [53, -135], [8, -160], [-4, -160], [-4, -108], [-10, -84], [2, -78], [56, -73], [56, -46], [40, -27], [101, 7.5], [43.5, 107], [-25, 69], [-29, 52], [-42, 74], [-65, 88], [-82, 103.5], [-164, 57], [-167, 47], [-146, 11], [-144, -4], [-162, -4], [-188, -4], [-210, -27], [-210, -33], [-250, -33], [-250, -12], [-224, 32], [-240, 49], [-250, 46], [-278, -3], [-278, -37], [-305, -37], [-305, -55], [-278, -55], [-278, -88], [-250, -138], [-240, -141.5], [-223.5, -123], [-250, -78], [-250, -47], [-210, -47], [-210, -52], [-188, -75], [-160, -75], [-144, -69], [-136, -77], [-114, -81], [-101, -81], [-82, -78], [-82, -104], [-54, -133], [-33.5, -133], [-33.5, -160], [-59, -160], [-101, -135]],
      [[273, -227.5], [285, -227.5], [285, -221], [273, -221]], [[-14, -247], [4, -247], [4, -234], [-14, -234]]];
    return res;
  }
});
})();
