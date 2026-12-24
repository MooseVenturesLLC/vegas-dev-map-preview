/* Landmark: Tivoli Village, 410 South Rampart Boulevard at Alta Drive, 89145 (opened 28 April 2011, second part 28 October 2016): the stone terrace and gate at the corner, the corner pavilion with its tile roof, the clock tower with the green dome, the round tower and the TIVOLI gable at the fountain circle, the arrival gable with the village's name on Rampart Boulevard, the low houses along Alta Drive.
   Sources, camera, every figure and its error: models/notes-tivoli-village.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24; roofs, towers and bays inside it from the center's own published roof plan (for measuring only, not kept in the project).
   - After published pictures (for measuring only) and two free pictures of 2013 and 2014. The red and yellow walls of 2011 to 2023 are painted white today: the colors follow pictures of October 2025 and 2026.
   - The name tower at the north entrance after a free picture of February 2018, its place from the roof plan and our map's own outline.
   - Shown by no picture and drawn plain: the east sides, the other sides of the gallery in the middle, the small house south of the park, all backs.
   Numbers are meters in the village's own frame (u across to the east, v along its two streets to the north, 8 degrees off true north); zero height is its street level. */
(function () {
'use strict';
VDMModels.define('L-tivoli-village', {
  name: 'Tivoli Village', category: 'Non-Tourism',
  lng: -115.286534, lat: 36.168131,
  clear: 0, rot: -8, drape: false,
  note: 'The village on its raised street level after published pictures and its published roof plan, measured by us: heights good to about a meter, places to two or three. ' +
    'Assumed: every east side and back, the gallery and the house in the middle, the depth of the garage walls. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' }), P = R.L.paint, i, OU = 38.2, OV = 15.5, LOW = -15;
    var WH = P('#a39b8c', .03), WHD = P('#8b8374', .02), TRM = P('#b3aa98', .04), STO = P('#94866f', .03), STD = P('#75654f', .02), STB = P('#6d5a48', .02), TER = P('#7d4532', .02), BUF = P('#a08c5e', .03), CHA = P('#3c3b3a', .02), CHL = P('#565350', .02),
      TIL = P('#42231a', .02), TID = P('#3a1f18', .01), SLT = P('#33352f', .01), GLS = P('#1d2a31', .03), PAN = P('#33454a', .06, '#ffe0b0'), LIT = P('#b98a4c', .5, '#ffd498'), WRM = P('#5a4836', .16, '#ffc880'), DK = P('#1d1b1a', .01), IRN = P('#26231f', .01),
      GRN = P('#2c4239', .03), GRD = P('#22352d', .02), GLD = P('#a07c30', .1, '#ffd070'), WLT = P('#f2eee4', 1, '#fff6e6'), SCR = P('#2a2229', .06, '#d8b8d0'), HED = P('#2f3f26', .01), LMP = P('#ffd9a0', 1, '#ffd28a'),
      RF = R.L.roof(.325, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0), BRK = R.L.paving('#54433b', .5, 0, 1), WLK = R.L.paving('#877a68', 1.2, 0, 1);

    /* ---- small tools: a front is a function (s along the wall, n out of it) with its outward direction ---- */
    function pt(u, v) { return [u - OU, v - OV]; }
    function W(u) { var f = function (s, n) { return pt(u - n, s); }; f.o = [-1, 0, 0]; return f; }
    function E(u) { var f = function (s, n) { return pt(u + n, s); }; f.o = [1, 0, 0]; return f; }
    function S(v) { var f = function (s, n) { return pt(s, v - n); }; f.o = [0, -1, 0]; return f; }
    function N(v) { var f = function (s, n) { return pt(s, v + n); }; f.o = [0, 1, 0]; return f; }
    /* a slanting front from a to b, s from 0; the outside is to the right of the way */
    function X(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, f = function (s, n) { return pt(a[0] + x * s + y * n, a[1] + y * s - x * n); }; f.o = [y, -x, 0]; f.l = l; return f; }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function on(f, a, b, z0, z1, n, L) { poly(f, [[a, z0], [b, z0], [b, z1], [a, z1]], n, L); }
    function ring(p) { return K.orient(p.map(function (q) { return pt(q[0], q[1]); }), true); }
    function rc(a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }
    function cap(p, z, L) { R.asRoof(function () { R.cap(ring(p), [], z, L); }); }
    /* a house: walls, a low wall round the roof, the roof a little below it */
    function mass(p, z0, z1, L, T, up) { var r = ring(p), q = K.offset(r, .4); up = up || .8; R.walls(r, z0, z1, L, 0); R.asRoof(function () { R.band(r, q, z1, z1, TRM); }); R.walls(q.slice().reverse(), z1 - up, z1, WHD, 0); R.asRoof(function () { R.cap(q, [], z1 - up, T || RF); }); }
    function box(a, b, c, d, z0, z1, L, T) { R.walls(ring(rc(a, b, c, d)), z0, z1, L, 0); cap(rc(a, b, c, d), z1, T || L); }
    /* a band that stands out round a ring */
    function rim(p, z0, z1, d, L) { var r = ring(p), q = K.offset(r, -d); R.walls(q, z0, z1, L, 0); R.asRoof(function () { R.band(q, r, z1, z1, L); }); R.facePoly(q.map(function (e) { return [e, z0]; }), L, { down: true }); }
    /* a tile pyramid on a square tower with its wide eave */
    function hat(a, b, c, d, z, h, o, L) { rim(rc(a, b, c, d), z - .5, z, o * .6, TRM); R.asRoof(function () { var p = pt((a + b) / 2, (c + d) / 2), w = b - a + 2 * o, e = d - c + 2 * o; if (w >= e) R.hip(p[0], p[1], w, e, 0, z, h, L || TIL); else R.hip(p[0], p[1], e, w, Math.PI / 2, z, h, L || TIL); }); }
    /* roof planes: corner points [u, v, z] */
    function plane(p, L) { R.asRoof(function () { R.facePoly(p.map(function (q) { return [pt(q[0], q[1]), q[2]]; }), L); }); }
    function arch(c, w, z0, z1, rise) { var h = w / 2, r = rise == null ? h : rise, o = [[c - h, z0], [c + h, z0]], q; for (q = 0; q <= 5; q++) { var a = Math.PI * q / 5; o.push([c + h * Math.cos(a), z1 - r + r * Math.sin(a)]); } return o; }
    function pane() { var r = R.rand(); return r < .26 ? LIT : r < .6 ? PAN : GLS; }
    /* a window: light surround, glass, one bar; k 1 = round top */
    function win(f, c, w, z0, z1, k, L, rise, sur) { var t = .22; if (sur !== 0) poly(f, k ? arch(c, w + 2 * t, z0 - t, z1 + t, rise == null ? null : rise + t) : [[c - w / 2 - t, z0 - t], [c + w / 2 + t, z0 - t], [c + w / 2 + t, z1 + t], [c - w / 2 - t, z1 + t]], .05, sur || TRM);
      if (k) poly(f, arch(c, w, z0, z1, rise), .1, L || pane()); else on(f, c - w / 2, c + w / 2, z0, z1, .1, L || pane()); if (L !== WRM && L !== DK && w > 1.45) on(f, c - w / 2, c + w / 2, z1 - (k ? (rise == null ? w / 2 : rise) : (z1 - z0) * .28) - .06, z1 - (k ? (rise == null ? w / 2 : rise) : (z1 - z0) * .28) + .06, .13, DK); }
    function row(f, a, b, n, w, z0, z1, k, L, rise, sur) { for (var q = 0; q < n; q++) win(f, a + (b - a) * (q + .5) / n, w, z0, z1, k, L, rise, sur); }
    /* a balustrade: rail, foot and posts before a paler ground */
    function balus(f, a, b, z, n) { on(f, a, b, z, z + .9, n, WHD); on(f, a, b, z + .78, z + .95, n + .06, TRM); var m = Math.max(1, Math.round(Math.abs(b - a) / 3.6)); for (var q = 0; q <= m; q++) { var s = a + (b - a) * q / m; on(f, s - .17, s + .17, z, z + 1, n + .08, TRM); } }
    function stripes(f, a, b, z0, z1, st) { for (var z = z0; z < z1 - .2 && z < 40; z += st || 1.1) on(f, a, b, z, Math.min(z1, z + (st || 1.1) * .45), .03, STB); }

    /* ---- letters: thick and thin strokes in a box 1 high, with feet; [width, [x0, y0, x1, y1, pen] ...] ---- */
    var GL = { T: [.8, [.4, 0, .4, 1, .17], [.02, .95, .78, .95, .1], [.05, .74, .05, 1, .07], [.75, .74, .75, 1, .07], [.24, .03, .56, .03, .07]], I: [.4, [.2, 0, .2, 1, .17], [.04, .03, .36, .03, .07], [.04, .97, .36, .97, .07]],
      V: [.86, [.13, 1, .44, 0, .17], [.74, 1, .44, 0, .08], [0, .97, .3, .97, .07], [.58, .97, .86, .97, .07]], L: [.68, [.18, 0, .18, 1, .17], [.02, .97, .36, .97, .07], [.02, .04, .64, .04, .09], [.63, 0, .63, .27, .07]],
      A: [.86, [.42, 1, .12, 0, .08], [.42, 1, .73, 0, .17], [.22, .32, .62, .32, .08], [0, .03, .27, .03, .07], [.57, .03, .86, .03, .07]], E: [.7, [.18, 0, .18, 1, .17], [.02, .96, .62, .96, .08], [.18, .5, .5, .5, .08], [.02, .04, .66, .04, .08], [.62, .76, .62, 1, .07], [.65, 0, .65, .25, .07]],
      H: [.88, [.18, 0, .18, 1, .16], [.7, 0, .7, 1, .16], [.18, .5, .7, .5, .08]], P: [.7, [.18, 0, .18, 1, .16], [.18, .95, .48, .95, .09], [.58, .55, .58, .9, .15], [.18, .5, .48, .5, .09]], D: [.82, [.18, 0, .18, 1, .16], [.18, .95, .52, .95, .09], [.68, .15, .68, .85, .16], [.18, .05, .52, .05, .09], [.52, .95, .68, .8, .1], [.52, .05, .68, .2, .1]],
      N: [.86, [.14, 0, .14, 1, .08], [.72, 0, .72, 1, .08], [.14, 1, .72, 0, .17]], F: [.64, [.18, 0, .18, 1, .16], [.02, .96, .6, .96, .09], [.18, .5, .48, .5, .08]], S: [.6, [.5, .85, .15, .85, .1], [.12, .6, .12, .85, .13], [.12, .62, .48, .4, .15], [.48, .15, .48, .42, .13], [.48, .1, .08, .1, .1]], C: [.78, [.14, .2, .14, .8, .17], [.14, .8, .4, .97, .1], [.4, .97, .7, .86, .1], [.14, .2, .4, .03, .1], [.4, .03, .7, .16, .1]], '.': [.4, [.1, .5, .3, .5, .2]], ' ': [.35] };
    GL.O = [.92]; GL.G = [.92]; for (i = 0; i < 12; i++) { var g0 = i / 12 * 6.28319, g1 = (i + 1) / 12 * 6.28319, gs = [.46 + .38 * Math.cos(g0), .5 + .46 * Math.sin(g0), .46 + .38 * Math.cos(g1), .5 + .46 * Math.sin(g1), .08 + .1 * Math.abs(Math.cos((g0 + g1) / 2))]; GL.O.push(gs); if (i > 1) GL.G.push(i < 11 ? gs : [.8, .1, .8, .45, .14]); } GL.G.push([.58, .45, .92, .45, .07]);
    /* a word on a front; dir 1 or -1 is the way s runs to the reader's right; up(s) lifts letters along a bow */
    function word(f, t, c, w, z, h, n, L, dir, pen, up) { var gap = .1, tot = -gap, q, e; for (q = 0; q < t.length; q++) tot += GL[t[q]][0] + gap; var k = w / tot, x = -w / 2;
      for (q = 0; q < t.length; q++) { var g = GL[t[q]], lift = up ? up((x + g[0] * k / 2) / (w / 2)) : 0; for (e = 1; e < g.length; e++) { var s = g[e]; if (pen && s[4] === .07) continue; var ax = x + s[0] * k, az = z + lift + s[1] * h, bx = x + s[2] * k, bz = z + lift + s[3] * h, dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, p = (pen || Math.max(s[4], .09)) * h / 2, ox = -dz / l * p, oz = dx / l * p; poly(f, [[c + dir * (ax + ox), az + oz], [c + dir * (ax - ox), az - oz], [c + dir * (bx - ox), bz - oz], [c + dir * (bx + ox), bz + oz]], n, L); } x += (g[0] + gap) * k; } }

    /* ================= the street level over the garage ================= */
    var arcO = [], q, a;
    for (q = 0; q <= 14; q++) { a = Math.PI * (.5 + q / 14); arcO.push([-7 + 21 * Math.cos(a), -127 + 20.5 * Math.sin(a)]); }
    var DECK = [[2, 84], [2, -40], [3, -60], [0, -106]].concat(arcO, [[-6, -160], [40, -164], [104, -165], [112, -156], [119, -146], [128, -143], [136, -137], [138, -114], [161, -109], [161, 87], [125, 90], [124, 106], [108, 117], [66, 116], [56, 104], [55, 84]]);
    var DR = ring(DECK); R.cap(DR, [], 0, BRK); R.walls(DR, LOW, 0, STO, 0);
    // paler walks along the houses, a hair above the brick
    [rc(9, 16, -21, 74), rc(51, 54.5, -101, 76), rc(61, 63.5, -98, -38), rc(66, 70, -31, 100), rc(101, 104, -31, 100), rc(106, 108.5, -92, -38), rc(118, 121, -100, 90), rc(-3, 42, -137, -113.5), rc(59, 90, -137, -133)].forEach(function (p) { R.cap(ring(p), [], .06, WLK); });
    // the park between the gallery and the small house
    R.cap(ring(rc(72, 99, 5, 41)), [], .08, R.L.grass('#46552f')); R.cap(ring(rc(83.5, 87.5, 5, 41)), [], .12, WLK);
    // the white fence along Rampart Boulevard
    on(W(2), -40, 84, -.2, 1.1, .05, WHD); on(E(2), -40, 84, 0, 1.1, .05, WHD); cap(rc(1.9, 2.1, -40, 84), 1.1, TRM);

    /* ================= the corner terrace: striped stone, gate arches, balustrade ================= */
    for (q = 0; q < 14; q++) { var f = X(arcO[q], arcO[q + 1]), l = f.l; f = X(arcO[q], arcO[q + 1]);
      stripes(f, 0, l, -9.5, -.6, 1.3); on(f, 0, l, -.6, 0, .25, TRM); balus(f, 0, l, 0, .1); var fi = X(arcO[q + 1], arcO[q]); on(fi, 0, l, 0, .95, -.35, WHD);
      if (q > 3 && q < 11) { poly(f, arch(l / 2, l - .5, LOW, -3.2, 1.5), .1, STD); poly(f, arch(l / 2, l - 1.1, LOW, -3.6, 1.3), .14, q < 5 || q > 9 ? WRM : DK); } }
    R.asRoof(function () { R.band(ring(arcO), K.offset(ring(arcO), .35), .95, .95, TRM); });
    // the gate over the drive at the corner: two dark posts, two beams, the name
    (function () { var A = [-42, -128.5], B = [-27.5, -137.5], f = X(A, B), L = f.l; [A, B].forEach(function (p) { var c = pt(p[0], p[1]); R.box(c[0], c[1], LOW, .5, .5, 13.4, 0, IRN); });
      [[-3.5, -3.1], [-2.3, -1.9]].forEach(function (z) { on(f, 0, L, z[0], z[1], .12, IRN); on(X(B, A), 0, L, z[0], z[1], .12, IRN); }); for (var e = 1; e < 15; e++) on(f, L * e / 15 - .05, L * e / 15 + .05, -3.2, -2.2, .1, IRN);
      on(f, L / 2 - 4.6, L / 2 + 4.6, -3.7, -1.7, .16, IRN); word(f, 'TIVOLI', L / 2, 5.4, -.55, 1.35, .22, WLT, 1); word(f, 'VILLAGE', L / 2, 3.9, -1.5, .75, .22, WLT, 1); word(f, 'SHOP . DINE . OFFICE', L / 2, 8.6, -3.05, .85, .22, WLT, 1, .15); })();

    /* ================= 400: the corner pavilion, its wings, the clock tower ================= */
    (function () {
      // north block with its wide dark roof
      box(8, 50, -58, -38, LOW, 19.4, WH); hat(8, 50, -58, -38, 19.4, 2.4, .7, TID); row(W(8), -57, -47, 2, 1, 14.6, 17); row(W(8), -57, -47, 2, .9, 10.4, 12.8, 1); row(W(8), -57, -47, 2, .9, 6, 8.2, 1); row(W(8), -47, -39, 2, 1.1, 10.4, 13);
      // west wing with its bay of piers
      mass(rc(3, 22, -95, -58), LOW, 18.8, WH); mass(rc(-7.5, 6, -95, -75), LOW, 18.2, WH);
      var w = W(-7.5); [-95, -90.3, -81.5, -77.2, -75].forEach(function (v) { box(-7.9, -6.5, v - .6, v + .6, LOW, 19.1, TRM); });
      [[-92.6, 1], [-79.3, 1]].forEach(function (e) { win(w, e[0], 1.7, 12.4, 16.2, e[1]); win(w, e[0], 1.7, 7.8, 11); win(w, e[0], 1.7, 2.8, 6); });
      on(w, -89.6, -82.2, 12, 17.6, .06, STD); row(w, -89.4, -82.4, 3, 1.5, 12.6, 16, 0, LIT); balus(w, -89.7, -82.1, 11.7, .2); row(w, -89.4, -82.4, 3, 1.5, 7.6, 10.8, 1); row(w, -89.4, -82.4, 3, 1.5, 3, 6.2, 1);
      w = W(3); [[-72.5, 1], [-67, 1], [-61.5, 1]].forEach(function (e) { win(w, e[0], 1.6, 13, 16.6, 1); win(w, e[0], 1.6, 8.2, 11.4); win(w, e[0], 1.6, 3.4, 6.6); });
      on(W(-7.5), -95, -75, 6.7, 7, .08, TRM); on(W(-7.5), -95, -75, 11.3, 11.6, .08, TRM);
      // wings either side of the pavilion, tile roofs, one row of round windows running through
      box(-1.5, 9, -103, -94.5, LOW, 17.8, WH); box(9, 18.5, -113, -103, LOW, 17.8, WH); plane([[-2.3, -94.5, 17.8], [-2.3, -103, 17.8], [5, -103, 21], [5, -94.5, 21]], TIL); plane([[9, -113.8, 17.8], [18.9, -113.8, 17.8], [15, -106, 21], [9, -106, 21]], TIL); plane([[18.9, -113.8, 17.8], [18.9, -102, 17.8], [15, -106, 21]], TIL); rim([[-1.5, -103], [8, -103], [8, -94.5], [-1.5, -94.5]], 17.4, 17.8, .45, TRM); on(S(-113), 9, 18.9, 17.3, 17.8, .5, TRM); mass(rc(9, 43, -103, -95), LOW, 18, WH);
      box(-2, 9.2, -113.6, -102.4, LOW, 22.4, WH); hat(-2, 9.2, -113.6, -102.4, 22.4, 2.9, 1.1);
      w = W(-2); var s = S(-113.6), s2 = S(-113), w2 = W(-1.5); row(w, -113, -103, 3, 1.5, 18.8, 20.8); row(s, -1.4, 8.6, 3, 1.5, 18.8, 20.8);
      row(w, -113.2, -103, 3, 1.9, 13.7, 17, 1); row(w2, -102.2, -95, 3, 1.7, 13.7, 17, 1); row(s, -1.6, 8.8, 3, 1.9, 13.7, 17, 1); row(s2, 9.4, 18.2, 3, 1.7, 13.7, 17, 1);
      row(w, -113.2, -103, 2, 4, 9.2, 12.2, 1, null, 1.5); win(w2, -98.6, 4, 9.2, 12.2, 1, null, 1.5); row(w, -113.2, -103, 2, 4, 4.4, 7.7, 1, null, 1.5); win(w2, -98.6, 4, 4.4, 7.7, 1, null, 1.5);
      row(s, -1.6, 8.8, 2, 4, 9.2, 12.2, 1, null, 1.5); row(s2, 9.2, 18.4, 2, 3.6, 9.2, 12.2, 1, null, 1.5); row(s, -1.6, 8.8, 2, 4, 4.6, 7.7, 1, null, 1.5); row(s2, 9.2, 18.4, 2, 3.6, 4.6, 7.7, 1, null, 1.5); row(s, -1.6, 8.8, 3, 2.3, 0, 3.2, 1, WRM, null, STO); row(s2, 9.4, 18.2, 3, 2.1, 0, 3.2, 1, WRM, null, STO);
      // the terrace side toward the walking street: arcade, two floors, a balustrade, the top floor set back under a gray roof
      box(18.5, 43, -112.6, -103, LOW, 12.8, WH, WLK); balus(S(-112.6), 18.5, 43, 12.8, .05); row(S(-112.6), 18.8, 42.8, 8, 1.3, 8.5, 11.6, 0, null, null, BUF); row(S(-112.6), 18.8, 42.8, 8, 1.3, 4.3, 7.3, 0, null, null, BUF); row(S(-112.6), 18.8, 42.8, 6, 2.4, 0, 3.3, 1, WRM, null, STO); on(S(-112.6), 18.5, 43, 7.8, 8.05, .1, TRM); on(S(-112.6), 18.5, 43, 3.7, 4, .1, TRM);
      box(18.5, 43, -108, -97, 12.8, 16.6, WHD); row(S(-108), 19, 42.6, 6, 1.4, 13.1, 15.8, 0, null, null, 0); plane([[18.2, -109, 16.6], [43, -109, 16.6], [43, -102, 19.3], [18.2, -102, 19.3]], SLT); plane([[18.2, -95, 16.6], [43, -95, 16.6], [43, -102, 19.3], [18.2, -102, 19.3]], SLT); on(S(-109), 18.2, 43, 16.3, 16.6, 0, TRM);
      // the street side along Via Reale
      mass(rc(22, 50, -101, -58), LOW, 16.4, WH); var e = E(50); stripes(e, -101, -58, .2, 4.4, 1.1); row(e, -100, -87, 4, 2.2, 0, 3.6, 1, WRM, null, STO); row(e, -74, -59, 4, 2.2, 0, 3.6, 1, WRM, null, STO); on(e, -101, -58, 4.5, 4.9, .15, TRM); row(e, -100, -87, 4, 1.7, 6, 9); row(e, -74, -59, 4, 1.7, 6, 9); row(e, -100, -87, 4, 1.7, 10.6, 13.4); row(e, -74, -59, 4, 1.7, 10.6, 13.4); on(e, -101, -58, 14.7, 15.1, .15, TRM);
      // the striped front with the round top
      e = E(51); on(E(50.9), -86.2, -74.8, 0, 14, 0, STO); [S(-86.2), N(-74.8)].forEach(function (g) { on(g, 50, 51, 0, 14, 0, STO); }); stripes(e, -86, -75, .3, 14.4, 1.15); poly(e, arch(-80.5, 11.2, 14, 19.8, 5.6), 0, STO); R.asRoof(function () { R.surface(function (x, y) { var g = Math.PI * x, c = pt(51 - 8 * y, -80.5 + 5.7 * Math.cos(g)); return [c[0], c[1], 14.2 + 5.7 * Math.sin(g)]; }, 8, 1, TID, { from: [pt(47, -80.5)[0], pt(47, -80.5)[1], 14] }); });
      row(e, -85.4, -75.6, 2, 2.6, 0, 3.8, 1, WRM); row(e, -85.4, -75.6, 3, 1.4, 5.8, 8.8, 1); row(e, -85.4, -75.6, 3, 1.4, 10.2, 13, 1); win(e, -80.5, 1.6, 14.8, 17.4, 1);
    })();
    /* ---- the clock tower ---- */
    (function () { var c = pt(48, -107), t = [[S(-112), 43, 53], [W(43), -112, -102], [N(-102), 43, 53], [E(53), -112, -102]];
      box(43, 53, -112, -102, LOW, 16.4, STO); t.forEach(function (e, j) { if (j !== 1) { stripes(e[0], e[1], e[2], .3, 16, 1.1); } else stripes(e[0], e[1], e[2], 13, 16, 1.1); });
      [t[0], t[3]].forEach(function (e) { var m = (e[1] + e[2]) / 2; win(e[0], m, 2.6, 0, 3.8, 1, WRM); win(e[0], m, 1.7, 5.4, 7.8); win(e[0], m, 1.7, 9.4, 12, 1); });
      [t[0], t[1], t[3]].forEach(function (e) { var m = (e[1] + e[2]) / 2, o = [], p = [], k; for (k = 0; k < 12; k++) { a = k / 12 * 6.28319; o.push([m + 1.35 * Math.cos(a), 15.6 + 1.35 * Math.sin(a)]); p.push([m + 1.05 * Math.cos(a), 15.6 + 1.05 * Math.sin(a)]); } poly(e[0], o, .2, GLD); poly(e[0], p, .24, DK); poly(e[0], [[m - .08, 15.6], [m + .08, 15.6], [m + .05, 16.4], [m - .05, 16.4]], .28, GLD); poly(e[0], [[m, 15.52], [m + .6, 15.55], [m + .6, 15.65], [m, 15.68]], .28, GLD); });
      rim(rc(43, 53, -112, -102), 16.4, 16.8, .3, TRM); cap(rc(42.8, 53.2, -112.2, -101.8), 16.8, TRM);
      box(44.1, 51.9, -110.9, -103.1, 16.8, 23, STO); [[S(-110.9), 48], [N(-103.1), 48], [W(44.1), -107], [E(51.9), -107]].forEach(function (e) { stripes(e[0], e[1] - 3.9, e[1] + 3.9, 17, 22.8, 1); poly(e[0], arch(e[1], 4, 16.9, 21.9), .06, TRM); poly(e[0], arch(e[1], 2.8, 16.9, 21.2), .1, DK); });
      rim(rc(44.1, 51.9, -110.9, -103.1), 23, 23.6, 1, TRM); cap(rc(43.2, 52.8, -111.8, -102.2), 23.6, TRM);
      R.asRoof(function () { R.lathe(c[0], c[1], [[3.55, 23.6], [3.5, 24.6], [3.15, 25.8], [2.5, 26.9], [1.6, 27.7], [.6, 28.1]], 16, GRN); }); for (var k = 0; k < 16; k += 4) { a = k / 16 * 6.28319; R.member([c[0] + 3.5 * Math.cos(a), c[1] + 3.5 * Math.sin(a), 24.4], [c[0] + 2.45 * Math.cos(a), c[1] + 2.45 * Math.sin(a), 27.05], .18, .14, GRD); }
      R.lathe(c[0], c[1], [[.62, 28], [.6, 29.6], [.8, 29.65], [.7, 30.1], [.1, 30.5], [.03, 31.8]], 8, GLD); })();

    /* ================= 410: the round tower, the TIVOLI gable over the circle ================= */
    (function () {
      var M = [[63, -38], [100, -38], [105, -43], [105, -92], [102.5, -97.5], [91, -109], [82, -109], [76, -100], [63, -99]];
      mass(M, -.5, 17.6, WH, RF, .6); var r = ring(M), q1 = K.offset(r, -.8), q2 = K.offset(r, 4.2); R.walls(q1, 17.2, 17.6, TRM, 0); R.asRoof(function () { R.band(q1, q2, 17.6, 19.8, TIL); R.band(q2, K.offset(q2, 4), 19.8, 17.4, TID); });
      // two floors of stone in a hollow curve before it
      var C = [[107.5, -88], [107.5, -94.5], [104.3, -98.6], [101.2, -101.2], [98, -104.4], [95.2, -107.6], [92, -111.6], [83, -112], [80, -104]]; mass(C.concat([[90, -95]]), -.5, 9.8, STO, WLK, .5); rim(C.concat([[90, -95]]), 9.2, 9.8, .35, TRM);
      for (var k = 0; k < 7; k++) { var f = X(C[k + 1], C[k]), l = f.l; if (l < 3) continue; [0, l].forEach(function (s) { for (var z = 0; z < 9; z += 1.3) on(f, s - (s ? .5 : 0), s + (s ? 0 : .5), z, z + .9, .18, TRM); }); poly(f, arch(l / 2, Math.min(3, l - 1.3), 0, 3.9, 1.2), .08, STD); poly(f, arch(l / 2, Math.min(2.5, l - 1.8), 0, 3.6, 1.1), .12, WRM); win(f, l / 2, Math.min(2.6, l - 1.4), 5.3, 8.1, 0, k % 3 ? null : LIT, null, TRM); on(f, l / 2 - 1.3, l / 2 + 1.3, 5.2, 6.1, .2, IRN); on(f, 0, l, 4.6, 4.9, .14, TRM); }
      // the gable: three tall bays, a stepped top with a small round head, the name in a bow
      var g = X([91.4, -109.6], [102.9, -98.1]), L = g.l, m = L / 2, h = L / 2; function T(p, n, U) { poly(g, p, n, U); }
      T([[0, 9.8], [L, 9.8], [L, 18.6], [0, 18.6]], .5, STO); T([[0, 18.6], [L, 18.6], [L, 19.6], [L - 1.6, 19.6], [L - 1.6, 20.7], [L - 4.6, 21.3], [4.6, 21.3], [1.6, 20.7], [1.6, 19.6], [0, 19.6]], .5, STO); T(arch(m, 4.4, 20.9, 22.6, 1.5), .5, STO);
      var top = [[0, 19.6], [1.6, 19.6], [1.6, 20.7], [4.6, 21.3], [m - 2.2, 21.3], [m - 1.4, 22.2], [m, 22.6], [m + 1.4, 22.2], [m + 2.2, 21.3], [L - 4.6, 21.3], [L - 1.6, 20.7], [L - 1.6, 19.6], [L, 19.6]], back = X([102.9, -98.1], [91.4, -109.6]);
      for (k = 0; k + 1 < top.length; k++) { var A = g(top[k][0], .7), B = g(top[k + 1][0], .7), A2 = g(top[k][0], -.6), B2 = g(top[k + 1][0], -.6); if (top[k][0] !== top[k + 1][0]) { R.facePoly([[A, top[k][1]], [B, top[k + 1][1]], [B2, top[k + 1][1]], [A2, top[k][1]]], TRM); T([[top[k][0], top[k][1] - .35], [top[k + 1][0], top[k + 1][1] - .35], [top[k + 1][0], top[k + 1][1]], [top[k][0], top[k][1]]], .7, TRM); } }
      poly(back, [[0, 17], [L, 17], [L, 19.6], [L - 1.6, 20.7], [L - 4.6, 21.3], [m, 22.6], [4.6, 21.3], [1.6, 20.7], [0, 19.6]], .6, STD); [X([91.4, -109.6], [90.5, -108.7]), X([102, -97.2], [102.9, -98.1])].forEach(function (e) { on(e, -.5, 1.2, 9.8, 19.6, 0, STO); });
      for (k = 0; k < 3; k++) { var c = m + (k - 1) * 4.7; poly(g, arch(c, 3.9, 9.9, 17.4, 1.9), .56, TRM); poly(g, arch(c, 3.2, 10, 17, 1.6), .6, WHD); on(g, c - 1.4, c + 1.4, 13.6, 16.2, .66, PAN); on(g, c - 1.4, c + 1.4, 10.2, 12.4, .66, k === 1 ? LIT : PAN); on(g, c - 1.6, c + 1.6, 13.1, 14, .75, IRN); [-.5, .5].forEach(function (d) { on(g, c + d - .05, c + d + .05, 10.2, 12.4, .7, DK); on(g, c + d - .05, c + d + .05, 14, 16.2, .7, DK); }); }
      word(g, 'TIVOLI', m, 9.4, 18.35, 1.5, .62, P('#1b1918', 0), 1, .15, function (x) { return .75 * (1 - x * x); });
      // white walls left and right with round windows and a balcony
      var ea = E(105); row(ea, -91, -62, 6, 2.3, 13.3, 16.2, 1, PAN); row(ea, -91, -62, 6, 2.2, 10.2, 11.9, 1, null, .8); [[-84, -79]].forEach(function (b) { box(105, 106.6, b[0], b[1], 12.3, 13.1, WHD, TRM); balus(E(106.6), b[0], b[1], 13.1, .02); });
      mass(rc(100, 108, -72, -40), -.5, 13.4, WH); ea = E(108); [[0, 3.6, 1, WRM], [5, 7.6], [9, 11.8]].forEach(function (z) { row(ea, -71, -41, 7, 1.9, z[0], z[1], z[2] || 0, z[3]); });
      var we = W(63); stripes(we, -98, -39, .2, 4.4, 1.1); row(we, -97, -40, 10, 2.8, 0, 3.8, 1, WRM, null, STO); row(we, -97, -40, 10, 1.9, 5.8, 8.6); row(we, -97, -40, 10, 1.9, 9.8, 12.6, 1); row(we, -97, -40, 10, 1.9, 13.8, 16.2); on(we, -99, -38, 4.6, 5, .2, TRM); [-91.3, -80, -68.6, -57.2, -45.8].forEach(function (v) { box(61.6, 63, v - 2.6, v + 2.6, 8.9, 9.3, WHD); on(W(61.6), v - 2.6, v + 2.6, 9.3, 10.2, 0, IRN); });
      // the round tower
      var d = pt(73.5, -106.5), Q, z; R.cyl(d[0], d[1], 7.6, -.5, 19, 24, WH); R.lathe(d[0], d[1], [[7.6, 18.4], [9.1, 18.9], [9.1, 19.2]], 24, TRM); R.asRoof(function () { R.lathe(d[0], d[1], [[9.2, 19.2], [.15, 21.6]], 24, TIL); }); R.lathe(d[0], d[1], [[.2, 21.5], [.02, 23]], 5, IRN);
      for (k = 0; k < 9; k++) { a = (200 + k * 15) / 57.29578; Q = [d[0] + OU, d[1] + OV]; var tx = -Math.sin(a), ty = Math.cos(a), o = [Q[0] + 7.62 * Math.cos(a), Q[1] + 7.62 * Math.sin(a)], w = X([o[0] - tx, o[1] - ty], [o[0] + tx, o[1] + ty]); if (k % 2) { for (z = 5.6; z < 18; z += 1.5) on(w, .75, 1.25, z, z + .8, .03, STO); } else [[6.4, 8.9], [10.4, 12.9], [14.4, 16.9]].forEach(function (e) { win(w, 1, 1.5, e[0], e[1], 0, null, null, STO); }); if (!(k % 2)) win(w, 1, 1.9, 0, 3.6, 0, WRM, null, 0); }
      R.lathe(d[0], d[1], [[9.8, 3.9], [7.6, 5.2]], 24, SLT);
    })();

    /* ================= the fountain circle with its obelisk ================= */
    (function () { var c = pt(116, -126), PI4 = Math.PI / 4; R.lathe(c[0], c[1], [[8.3, 0], [8.3, .35], [6.9, .4]], 24, HED); R.lathe(c[0], c[1], [[6.9, .3], [6.9, 1], [6.3, 1]], 24, STO); R.pool(K.circle(c[0], c[1], 6.3, 24), .5, { coping: .1 });
      R.lathe(c[0], c[1], [[3.4, .5], [3.4, 1.1], [2.8, 1.1], [2.8, 1.7], [2.3, 1.7], [2.3, 2.3]], 8, STO); R.cap(K.circle(c[0], c[1], 2.3, 8), [], 2.3, STO); var ob = [[1.75, 2.2], [1.75, 4.1], [2.05, 4.15], [2.05, 4.6], [1.72, 4.65], [1.62, 6.4], [1.72, 6.45], [1.72, 6.7], [1.55, 6.75], [1.42, 9.2], [1.5, 9.25], [1.5, 9.5], [1.36, 9.55], [1.25, 11.3], [1.32, 11.35], [1.32, 11.7], [1.2, 11.7], [.55, 12.7], [.02, 12.75]]; R.lathe(c[0], c[1], ob, 4, TRM, PI4); })();

    /* ================= 330: the arrival front on Rampart Boulevard ================= */
    (function () { var w = W(15), k, z;
      mass(rc(15, 41, 31, 78), LOW, 17.2, WH); mass(rc(15, 40, -26, 11), LOW, 15, WH); mass(rc(16, 30, 10, 32), LOW, 15.4, WH);
      box(14, 21.5, 74, 81, LOW, 18.2, WH); hat(14, 21.5, 74, 81, 18.2, 1.4, 1.1, TID); box(14.6, 50, -28.5, -13, LOW, 18.2, WH); hat(14.6, 50, -28.5, -13, 18.2, 2, .9, TID); on(W(14.6), -28.5, -13, LOW, 4.6, .06, STD); [-28.2, -20.7, -13.4].forEach(function (v) { on(W(14.6), v - .3, v + .3, 4.6, 17.4, .08, STB); });
      mass(rc(41, 50, 53, 79), -.5, 13.2, WH); plane([[40.6, 62, 13.2], [50.6, 62, 13.2], [50.6, 68.5, 17], [40.6, 68.5, 17]], TIL); plane([[40.6, 75, 13.2], [50.6, 75, 13.2], [50.6, 68.5, 17], [40.6, 68.5, 17]], TIL); poly(E(50), [[62, 12.6], [75, 12.6], [68.5, 16.8]], .1, WH);
      mass(rc(30, 46, 10, 53), -.5, 6, WHD, WLK);
      // two rows of tall windows, light bands, awnings over lamps
      row(w, 41, 73, 8, 1.35, 7.3, 10.2); row(w, 41, 73, 8, 1.35, 11.6, 14.4); on(w, 31, 74, 15.6, 15.9, .12, TRM); on(w, 31, 74, 10.8, 11, .1, TRM); on(w, 31, 74, 5.8, 6.1, .12, TRM); row(w, 38, 73, 8, 2.6, 0, 3.6, 0, WRM, null, STO); for (k = 0; k < 8; k++) { a = 40.2 + k * 4.4; plane([[14.9, a - 1.5, 5.2], [14.9, a + 1.5, 5.2], [13.5, a + 1.5, 4.5], [13.5, a - 1.5, 4.5]], TRM); }
      row(w, -12, 8, 5, 1.5, 5.8, 8.6); row(w, -12, 8, 5, 1.5, 10, 12.8); on(w, -13, 11, 13.8, 14.1, .12, TRM); on(w, -13, 11, 9.2, 9.4, .1, TRM); on(w, -13, 11, 4.6, 4.9, .12, TRM); row(w, -12, 9, 5, 2.6, 0, 3.4, 0, WRM, null, STO);
      // the gable wall with the name
      var g = W(14.6), c = 21; poly(g, [[8, 0], [34, 0], [34, 15.9], [30.6, 15.9], [c, 19.2], [11.4, 15.9], [8, 15.9]], 0, WH); [N(34), S(8)].forEach(function (f) { on(f, 14.6, 16, 0, 15.9, 0, WH); }); plane([[14.2, 10.8, 15.7], [30, 10.8, 15.7], [30, c, 19.4], [14.2, c, 19.4]], TID); plane([[14.2, 31.2, 15.7], [30, 31.2, 15.7], [30, c, 19.4], [14.2, c, 19.4]], TID); poly(E(30), [[10.8, 15], [31.2, 15], [c, 19.3]], 0, WHD); poly(E(14.6), [[8, 15], [34, 15], [34, 15.9], [8, 15.9]], 0, WHD);
      [[25.4, 30.6], [11.4, 16.6]].forEach(function (e) { on(g, e[0], e[1], 0, 11.6, .05, STB); on(g, e[0] - .2, e[1] + .2, 11.6, 12, .15, TRM); }); [32.3, 9.7].forEach(function (v) { poly(g, arch(v, 2.4, 9.6, 14.6), .05, WHD); });
      word(g, 'TIVOLI', c, 9.2, 14.15, 2.1, .2, WLT, -1); word(g, 'VILLAGE', c, 6.6, 12.75, 1.05, .2, WLT, -1);
      // the porch: three arches, a low roof, the village's mark
      var p = W(10); box(10.1, 15, 14.4, 27.6, 5.2, 8.6, WH); [[14.2, 16.2], [25.8, 27.8]].forEach(function (e) { box(10, 12, e[0], e[1], LOW, 5.4, WH); }); poly(p, [[14.2, 5], [27.8, 5], [27.8, 8.6], [21, 10.7], [14.2, 8.6]], .02, WH); poly(p, arch(21, 9.4, 0, 5.8, 2), .03, WHD); poly(p, arch(21, 8.6, 0, 5.3, 1.8), .06, WRM); [S(14.2), N(27.8)].forEach(function (f) { poly(f, arch(12.8, 3.8, 0, 4.6, 1.2), .05, WRM); });
      plane([[9.4, 13.7, 8.5], [14.7, 13.7, 8.5], [14.7, 21, 10.9], [9.4, 21, 10.9]], TID); plane([[9.4, 28.3, 8.5], [14.7, 28.3, 8.5], [14.7, 21, 10.9], [9.4, 21, 10.9]], TID);
      [[-1.05, 9.1, 0, 6.6, .3], [1.05, 9.1, 0, 6.6, .16], [-1.35, 9.1, -.6, 9.1, .12], [.6, 9.1, 1.35, 9.1, .12], [0, 8.4, 0, 6.6, .22], [-.75, 8.4, .75, 8.4, .14], [-1.1, 7.7, -.5, 6.7, .16], [1.1, 7.7, .5, 6.7, .16]].forEach(function (e) { var dx = e[2] - e[0], dz = e[3] - e[1], l = Math.hypot(dx, dz), ox = -dz / l * e[4] / 2, oz = dx / l * e[4] / 2; poly(p, [[c - e[0] - ox, e[1] + oz], [c - e[0] + ox, e[1] - oz], [c - e[2] + ox, e[3] - oz], [c - e[2] - ox, e[3] + oz]], .1, DK); });
    })();

    /* ================= 430 and 440: the low houses along Alta Drive ================= */
    (function () { var k;
      mass([[-8, -141], [34, -141], [34, -149.5], [43, -150], [41, -158], [11, -158], [11, -163], [-8, -162]], LOW, 9.4, WH); mass(rc(21, 41.5, -167, -157.5), LOW, 8.2, WH);
      [S(-162.4)].forEach(function (s) { stripes(s, 1, 11, -7, 4.8, 1.3); }); stripes(S(-167), 21, 41.5, -7, 1.5, 1.3); stripes(W(-8), -154, -141, -9, 4, 1.3);
      // the long houses with tile roofs lying across
      [[11, 21, -169, -157, 7.8, 10.6], [11, 21, -148, -139.6, 8.8, 11]].forEach(function (e) { box(e[0], e[1], e[2], e[3], LOW, e[4], WH); var m = (e[2] + e[3]) / 2; plane([[e[0] - .4, e[2] - .5, e[4]], [e[1] + .4, e[2] - .5, e[4]], [e[1] + .4, m, e[5]], [e[0] - .4, m, e[5]]], TIL); plane([[e[0] - .4, e[3] + .5, e[4]], [e[1] + .4, e[3] + .5, e[4]], [e[1] + .4, m, e[5]], [e[0] - .4, m, e[5]]], TIL); [W(e[0]), E(e[1])].forEach(function (g) { poly(g, [[e[2], e[4] - .1], [e[3], e[4] - .1], [m, e[5] - .1]], .02, WH); }); });
      stripes(S(-169), 11, 21, -7, 3, 1.3); win(S(-169), 16, 2.6, -5, 1.6, 1, null, null, STO); win(W(11), -165.5, 1, 2.5, 4.4, 1, LIT);
      // the orange tile awning on the walking street
      plane([[-8.4, -136.6, 4.4], [11, -136.6, 4.4], [11, -141, 7], [-8.4, -141, 7]], P('#5a2b1b', .05, '#ffb070')); row(N(-141), -7, 10, 5, 2.6, .4, 3.8, 0, WRM, null, 0); for (k = 0; k < 6; k++) box(-8.2 + k * 3.8, -7.7 + k * 3.8, -137.2, -136.7, 0, 4.4, TRM); row(N(-141), 22, 33, 3, 2.4, 0, 3.6, 1, WRM, null, STO);
      // the west tower: striped stone, a tile skirt, dark screens (left blank), its tile hat
      box(-8.6, 1.6, -162.6, -152.4, LOW, 9.2, STO); [[W(-8.6), -162.6, -152.4], [S(-162.6), -8.6, 1.6]].forEach(function (e) { stripes(e[0], e[1], e[2], -9.5, 9, 1.35); var m = (e[1] + e[2]) / 2; win(e[0], m, 3.6, 2.6, 6.6, 1, null, 1.8); win(e[0], m, 3.8, -5.6, -.8); on(e[0], e[1], e[2], 0, .5, .2, TRM); });
      var r0 = ring(rc(-9.4, 2.4, -163.4, -151.6)), r1 = ring(rc(-7.3, .3, -161.3, -153.7)); R.asRoof(function () { R.band(r0, r1, 9.2, 10.3, TIL); }); box(-7.3, .3, -161.3, -153.7, 9.6, 14.2, WHD); [[W(-7.3), -161, -154], [S(-161.3), -7, 0]].forEach(function (e) { on(e[0], e[1], e[2], 10.3, 13.9, .1, SCR); }); hat(-7.3, .3, -161.3, -153.7, 14.2, 1.6, 1);
      // the big pavilion at the end of the walking street: blank to the west and south, round windows to the street
      box(34, 46, -149.2, -137, LOW, 14.2, WH); hat(34, 46, -149.2, -137, 14.2, 2, 1.1); row(N(-137), 34.6, 45.4, 3, 1.8, 9.4, 12.2, 1); row(E(46), -148.6, -137.6, 3, 1.8, 9.4, 12.2, 1); row(N(-137), 34.6, 45.4, 2, 3.4, 0, 4.4, 1, WRM, null, STO); row(E(46), -148.6, -137.6, 2, 3.4, 0, 4.4, 1, WRM, null, STO); rim(rc(34, 46, -149.2, -137), 7.6, 8, .2, TRM);
      row(S(-167), 23, 40, 3, 2.2, 3, 5.6); 
      // 440, with its hollow corner on the circle and two towers
      mass([[65, -137.6], [90, -137.6], [92, -142], [95, -146], [99.5, -149.6], [105, -152], [105, -167], [65, -167]], LOW, 7.6, WH); plane([[62.6, -167, 4.6], [62.6, -150, 4.6], [65, -150, 6], [65, -167, 6]], TID); box(62.8, 63.2, -167, -166.6, LOW, 4.6, TRM); 
      box(59, 71, -149.4, -137.4, LOW, 12.4, WH); hat(59, 71, -149.4, -137.4, 12.4, 2, 1.1); row(S(-149.4), 65.6, 70.6, 2, 1.5, 8.2, 11, 1); row(E(71), -148.8, -138, 3, 1.6, 8.2, 11, 1); row(N(-137.4), 59.6, 70.4, 2, 3.2, 0, 4.4, 1, WRM, null, STO); row(N(-137.4), 59.6, 70.4, 3, 1.6, 8.2, 11, 1); row(W(59), -148.6, -138, 2, 3.2, 0, 4.4, 1, WRM, null, STO); rim(rc(59, 71, -149.4, -137.4), 6.9, 7.3, .2, TRM);
      box(105.4, 117.4, -170, -158, LOW, 11.2, WH); hat(105.4, 117.4, -170, -158, 11.2, 1.7, 1.1); rim(rc(105.4, 117.4, -170, -158), 5.8, 6.5, .35, TRM); [[S(-170), 105.4], [E(117.4), -170], [N(-158), 105.4], [W(105.4), -170]].forEach(function (e) { row(e[0], e[1] + 1.4, e[1] + 10.6, 2, 2.3, 7, 10, 1); }); poly(S(-170), arch(111.4, 5, LOW, 4.6), .06, STO); poly(S(-170), arch(111.4, 4, LOW, 4.1), .1, STD); poly(E(117.4), arch(-164, 5, LOW, 4.6), .06, STO); poly(E(117.4), arch(-164, 4, LOW, 4.1), .1, STD);
      row(S(-167), 68, 104, 7, 2.2, 3.6, 5.8); on(S(-167), 65, 105, 1.4, 1.8, .15, TRM);
    })();

    /* ================= 450: the small house by the entrance from Alta Drive, on its own ground ================= */
    (function () { var B = 1.4, c = pt(147, -138), k, o = K.circle(c[0], c[1], 6.2, 8), L = P('#a3966f', .03); R.walls(o, LOW, B + 7.8, L, 0); R.walls(K.offset(o, -.25), B, B + 3.6, STO, 0); R.lathe(c[0], c[1], [[6.2, B + 7.3], [7.1, B + 7.8], [7.1, B + 8]], 8, TRM); R.asRoof(function () { R.lathe(c[0], c[1], [[7.2, B + 8], [.1, B + 10.2]], 8, TIL); });
      for (k = 0; k < 8; k++) { var p = o[(k + 1) % 8], q0 = o[k], f = X([q0[0] + OU, q0[1] + OV], [p[0] + OU, p[1] + OV]); win(f, f.l / 2, 1.7, B + 4, B + 6.8, 1); poly(f, arch(f.l / 2, 2.1, B, B + 3), .3, k % 2 ? WRM : DK); }
      mass([[151, -133], [162, -130], [172, -151], [161, -156], [150, -145]], LOW, B + 5.4, WH);
      var t = [[149, -154], [153.6, -165], [164.6, -160.4], [160, -149.4]], r = ring(t); R.walls(r, LOW, B + 10, WH, 0); R.walls(K.offset(r, -.3), B + 5.4, B + 6.2, STO, 0); R.walls(K.offset(r, -.7), B + 9.5, B + 10, TRM, 0); var e = K.offset(r, -1.1), m = pt(156.8, -157.2); R.asRoof(function () { for (var j = 0; j < 4; j++) R.facePoly([[e[j], B + 10], [e[(j + 1) % 4], B + 10], [m, B + 11.8]], TIL); });
      for (k = 0; k < 4; k++) { var g = X(t[k], t[(k + 1) % 4]); row(g, 1, g.l - 1, 2, 2, B + 6.7, B + 9.1, 1); poly(g, arch(g.l / 2, 4.4, B, B + 4.6), .06, STO); poly(g, arch(g.l / 2, 3.5, B, B + 4.1), .1, WRM); } })();

    /* ================= 420 and 350: the east side of Corso Moda ================= */
    (function () { var C = [[121, -40], [160, -38], [160.5, -111], [134.5, -111], [133, -107.5], [130, -104.6], [126, -103], [121, -102.4]], k;
      mass(C, LOW, 9.6, TER); rim(C, 9.1, 9.7, .5, SLT); var w = W(121); on(w, -102.4, -40, 0, 4.6, .06, STO); row(w, -101, -41, 11, 3, 0, 3.7, 1, WRM, null, TRM); row(w, -101, -41, 11, 2.6, 5.4, 8, 0, null, null, TRM);
      for (k = 3; k < 7; k++) { var f = X(C[k + 1], C[k]), l = f.l; on(f, 0, l, 0, 4.6, .06, STO); poly(f, arch(l / 2, l - 1, 0, 3.7, 1.2), .1, WRM); on(f, .4, l - .4, 5.2, 8.2, .06, TRM); on(f, .8, l - .8, 5.5, 7.9, .1, PAN); }
      var s = S(-111); on(s, 134.5, 160.5, LOW, 4.6, .06, STO); row(s, 135, 145, 2, 2.8, 0, 3.7, 1, WRM, null, TRM); row(s, 135, 145, 2, 2.6, 5.4, 8, 0, null, null, TRM);
      mass(rc(123, 160, -26, 87), LOW, 14, WH); w = W(123); on(w, -26, 87, 0, 4.4, .05, STO); row(w, 50, 86, 7, 2.8, 0, 3.6, 0, WRM, null, 0); row(w, -25, 0, 5, 2.8, 0, 3.6, 0, WRM, null, 0); row(w, 50, 86, 7, 1.8, 6, 8.8); row(w, -25, 0, 5, 1.8, 6, 8.8); on(w, -26, 87, 12.6, 13, .12, TRM);
      R.asRoof(function () { R.cap(ring([[123, 16], [120.6, 21], [120, 26], [120.6, 31], [123, 36]]), [], 13.4, RF); }); [[123, 16], [120.6, 21], [120, 26], [120.6, 31], [123, 36]].forEach(function (p, j, A) { if (j) { var f = X(p, A[j - 1]); on(f, 0, f.l, 0, 14, 0, WH); win(f, f.l / 2, 2.8, 0, 3.8, 0, WRM, null, 0); win(f, f.l / 2, 2, 6, 9); } });
      [[36, 48], [2, 15]].forEach(function (e) { var m = (e[0] + e[1]) / 2, g = W(119); box(119, 132, e[0], e[1], -.5, 14.6, WH); plane([[118.4, e[0] - .6, 14.4], [132, e[0] - .6, 14.4], [132, m, 19], [118.4, m, 19]], TIL); plane([[118.4, e[1] + .6, 14.4], [132, e[1] + .6, 14.4], [132, m, 19], [118.4, m, 19]], TIL); poly(g, [[e[0], 14.5], [e[1], 14.5], [m, 18.8]], .02, WH); poly(E(132), [[e[0], 14], [e[1], 14], [m, 18.8]], 0, WH); row(g, e[0] + .6, e[1] - .6, 2, 3.6, 0, 4, 1, WRM, null, STO); row(g, e[0] + .8, e[1] - .8, 3, 1.7, 6, 9); row(g, e[0] + .8, e[1] - .8, 3, 1.7, 10.4, 13); });
    })();

    /* ================= the middle: the gallery (charcoal, plain) and the small house by the park (plain) ================= */
    (function () { box(72, 99.4, 44, 102, -.5, 14.8, CHA, RF2); [[70.8, 78], [93, 100.4]].forEach(function (e) { [[43, 50], [95, 103]].forEach(function (g) { box(e[0], e[1], g[0], g[1], -.5, 15.4, CHA, CHL); var x = e[0] < 80, y = g[0] < 80; on(x ? W(e[0]) : E(e[1]), g[0], g[1], 14.6, 14.9, .06, LIT); on(y ? S(g[0]) : N(g[1]), e[0], e[1], 14.6, 14.9, .06, LIT); }); }); rim(rc(72, 99.4, 50.4, 94.6), 14.4, 14.9, .15, CHL); box(76, 95, 56, 92, 14.8, 18.6, CHL, RF2);
      [W(72), E(99.4)].forEach(function (f) { [[0, 4.2], [5.4, 9.2], [10.2, 13.6]].forEach(function (z) { row(f, 51, 94, 7, 2.6, z[0], z[1], z[0] ? 0 : 1, null, null, CHL); }); }); [[0, 4.2], [5.4, 9.2], [10.2, 13.6]].forEach(function (z) { row(S(44), 78.6, 92.6, 3, 2.8, z[0], z[1], 0, null, null, CHL); });
      mass(rc(70, 101, -29, 0), -.5, 9.6, WH); row(S(-29), 72, 99, 6, 2.6, 0, 3.6, 0, WRM, null, 0); row(W(70), -28, -1, 6, 2.6, 0, 3.6, 0, WRM, null, 0); box(77, 93, -7, 4, -.5, 11, WH); hat(77, 93, -7, 4, 11, 2.2, .8); })();

    /* ================= the name tower at the north entrance from Rampart Boulevard ================= */
    (function () { var a = -10.9, b = -3.3, c = 180.4, d = 188, B = 1, k, n = N(d), w = W(a); box(a, b, c, d, LOW, B + 12.6, STO); [[a, c], [a, d - 1], [b - 1, d - 1], [b - 1, c]].forEach(function (e) { box(e[0] - .25, e[0] + 1.25, e[1] - .25, e[1] + 1.25, LOW, B + 6.4, TRM); }); rim(rc(a, b, c, d), B + 6.4, B + 6.8, .4, TRM); rim(rc(a, b, c, d), B + 12.2, B + 12.8, .3, TRM);
      box(a + .3, b - .3, c + .3, d - .3, B + 12.6, B + 19.4, CHL); hat(a + .3, b - .3, c + .3, d - .3, B + 19.4, 2.6, 1.2); var m = (a + b) / 2, v = (c + d) / 2;
      [[n, m], [w, v]].forEach(function (e) { on(e[0], e[1] - 2.4, e[1] + 2.4, B + 7.2, B + 11.8, .05, BUF); poly(e[0], arch(e[1], 3.4, B, B + 5.4), .06, TRM); poly(e[0], arch(e[1], 2.5, B, B + 4.9), .1, STD); });
      on(N(d - .3), m - 3.1, m + 3.1, B + 13.1, B + 18.6, .1, SCR); var o = []; for (k = 0; k < 12; k++) o.push([v + 1.75 * Math.cos(k / 12 * 6.28319), B + 9.5 + 2 * Math.sin(k / 12 * 6.28319)]); poly(w, o, .1, CHL);
      word(W(a + .3), 'TIVOLI', v, 6.2, B + 16, 1.75, .15, WLT, -1); word(W(a + .3), 'VILLAGE', v, 4.5, B + 14.7, .9, .15, WLT, -1); })();

    /* ================= lamps, palms, trees ================= */
    function lamp(u, v) { var c = pt(u, v); R.lathe(c[0], c[1], [[.12, 0], [.07, 4.4]], 3, IRN); R.lathe(c[0], c[1], [[.16, 4.4], [.34, 5.1], [.05, 5.5]], 4, LMP); [-1, 1].forEach(function (d) { R.lathe(c[0] + d * .75, c[1], [[.24, 3.7], [.1, 4.4]], 4, LMP); }); R.box(c[0], c[1], 3.6, 1.5, .08, .08, 0, IRN, IRN, true); }
    for (q = 1; q < 14; q += 2) lamp(-7 + 20 * Math.cos(Math.PI * (.5 + q / 14)), -127 + 19.5 * Math.sin(Math.PI * (.5 + q / 14)));
    [[8, 60], [8, 44], [8, 4], [6, -117], [20, -117], [34, -117], [16, -135], [28, -135], [56, -115], [56, -75], [56, -45], [56, 0], [56, 40], [116, -45], [116, 0], [116, 50]].forEach(function (p) { lamp(p[0], p[1]); });
    [[-22, -112, -9], [-32, -116, -9.5], [-29, -148, -9], [-23, -150, -8.5], [-11, -167, -7], [11, -174, -6], [27, -172, -5]].forEach(function (p) { var c = pt(p[0], p[1]); R.palm(c[0], c[1], { y0: p[2] - 1.5, h: 12.5 }); });
    [[-4, -118], [2, -131], [12, -122], [26, -125], [9, -4], [9, -13], [57, -119], [57, -128]].forEach(function (p) { var c = pt(p[0], p[1]); R.palm(c[0], c[1], { y0: 0, h: 9 }); });
    [[55, -92], [55, -62], [55, -20], [55, 35], [117, -80], [117, -60], [117, -15], [117, 62], [74, 12], [97, 12], [74, 32], [97, 32]].forEach(function (p) { var c = pt(p[0], p[1]); R.tree(c[0], c[1], { h: 5.5, r: 2 }); });

    var res = R.finish();
    function tiny(u, v, d) { return ring(rc(u - d, u + d, v - d, v + d)); }
    /* the map's own blocks, each by a small ring on its true middle */
    res.masks = [[30.1, 26.3], [143.4, 28.2], [83.4, -73.2], [23.9, -78.1], [142.5, -74.7], [90.9, 75.5], [20.9, -150.7], [85.8, -153.6], [86.3, -14.9], [-17.2, -119.9], [157.6, -146.2], [-7.1, 184.2]].map(function (p) { return tiny(p[0], p[1], 2); });
    res.plants = [ring(DECK), ring([[-46, -122], [-46, -140], [-28, -156], [-12, -172], [20, -176], [120, -176], [180, -160], [176, -126], [138, -128], [0, -100]])];
    return res;
  }
});
})();
