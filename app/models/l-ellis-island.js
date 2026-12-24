/* Landmark: Ellis Island Casino & Hotel, 4178 and 4250 Koval Lane, 89109 (since 1968; the new front with its big screen opened on Labor Day weekend 2025): the grey front with two screen panels, the red entrance with the house's name, The Front Yard with its glass front and the red roof sign, the rooftop bar, the three-floor hotel and the road sign.
   Sources, cameras, every figure and its error: models/notes-ellis-island.md (2026-12-24).
   - Outline: as our own map draws it (open map data), from the Strip's data file of the map; the new front (2025) and The Front Yard, which that outline does not have, from pictures.
   - After published pictures of January 2026 (for measuring only, not kept in the project), cameras fitted by us.
   - Shown by no picture and drawn plain: the north and east sides of the casino, all sides of the hotel but the west one, the garage, the roofs behind the front.
   It stands INSIDE the Strip's box: its list entry carries "box": 1 and five drop points (see the notes).
   All numbers below are the Strip's own metres (east, north); t() turns them into metres from the model's point. */
(function () {
'use strict';
VDMModels.define('L-ellis-island', {
  name: 'Ellis Island Casino & Hotel', category: 'Tourism',
  lng: -115.163546, lat: 36.1126127,
  clear: 0, rot: 0, drape: false,
  note: 'The Koval Lane front, The Front Yard, the roof sign and the hotel\'s west side after published pictures of January 2026, measured by us: good to about half a metre in height, one metre in place; the rooftop bar and the road sign less sure. ' +
    'Assumed: every other side, the garage, the roofs. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' }), P = R.L.paint, i, j, k;
    var GR = P('#5c5c60', .02), GRL = P('#6c6c70', .03), GRD = P('#38383c', .01), BLK = P('#17181b', .01), WHT = P('#8f8f8c', .03), WHD = P('#74736f', .02), RED = P('#5c1116', .08, '#ff3a34'), LETR = P('#c4161f', .55, '#ff2a30'), LETD = P('#5a1014', .06, '#ff2a30'),
      LETW = P('#dcdcda', .5, '#ffffff'), SILV = P('#c9c8c6', .25, '#ffffff'), GLS = P('#161b21', .03), PANE = P('#2a363c', .08, '#ffe0b0'), PANW = P('#6e5a3e', .28, '#ffd498'), FRM = P('#85868a', .02), TANP = P('#6d655b', .01), STL = P('#7d7e80', .01),
      WALL = P('#5b5856', .01), JNT = P('#a3a3a0', .12, '#ffffff'), CREAM = P('#85786a', .02), CREAMD = P('#6d6256', .01), SLT = P('#36383f', .01), BRK = P('#4a2826', 0), SHG = P('#4a423b', 0), WOOD = P('#51382a', .03), PALE = P('#7f776b', .02), CONC = P('#74716b', .01), INN = P('#3b3a38', .08, '#ffe8c0'),
      SCT = P('#241033', .2, '#a050ff'), SCU = P('#2c1030', .2, '#c048c0'), SCM = P('#350f24', .2, '#e04880'), SCN = P('#3a0f1b', .2, '#f04858'), SCB = P('#3f0f14', .2, '#ff5040'), SCP = P('#1c2030', .22, '#9ab0ff'), STUC = P('#8c7a68', .02), LINE = P('#e8eef4', .9, '#eef4ff'),
      RF1 = R.L.roof(.325, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0);
    var OX = 805, OY = -265, GX = 777.8, X0 = 776.3;
    function t(p) { return [p[0] - OX, p[1] - OY]; }

    /* ---- small tools: a front with u to the viewer's right, n toward the viewer ---- */
    function W(x) { var f = function (u, n) { return [x - n - OX, -u - OY]; }; f.o = [-1, 0, 0]; return f; }
    function E(x) { var f = function (u, n) { return [x + n - OX, u - OY]; }; f.o = [1, 0, 0]; return f; }
    function S(y) { var f = function (u, n) { return [u - OX, y - n - OY]; }; f.o = [0, -1, 0]; return f; }
    function N(y) { var f = function (u, n) { return [-u - OX, y + n - OY]; }; f.o = [0, 1, 0]; return f; }
    function on(f, a, b, z0, z1, n, L) { R.walls([f(a, n), f(b, n)], z0, z1, L, 0, 0, true); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    /* a flat piece in depth: points [u, z, n] */
    function skew(f, p, L) { R.facePoly(p.map(function (q) { return [f(q[0], q[2]), q[1]]; }), L, { toward: f.o }); }
    function rect(x0, y0, x1, y1) { return [t([x0, y0]), t([x1, y0]), t([x1, y1]), t([x0, y1])]; }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    function box(x0, y0, x1, y1, z0, z1, L, T, under) { var r = rect(x0, y0, x1, y1); R.walls(r, z0, z1, L, 0); cap(r, z1, T || L); if (z0 > 1.2) cap(r, z0, under || GRD, true); }
    /* a low wall round a roof: inner faces and the top come with it */
    function parapet(x0, y0, x1, y1, z0, z1, L) { var a = rect(x0, y0, x1, y1), b = rect(x0 + .3, y0 + .3, x1 - .3, y1 - .3); R.asRoof(function () { R.band(a, b, z1, z1, L); }); R.walls(b.slice().reverse(), z0, z1, L, 0); }

    /* ---- letters: strokes in a box 1 high ---- */
    function stroke(f, p, m, w, n, L) { for (var q = 0; q + 1 < p.length; q++) { var a = m(p[q]), b = m(p[q + 1]), wa = (p[q][2] || 1) * w / 2, wb = (p[q + 1][2] || 1) * w / 2, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; var e = p.length > 2 ? w * .16 : 0;
      poly(f, [[a[0] - dx * e - dz * wa, a[1] - dz * e + dx * wa], [a[0] - dx * e + dz * wa, a[1] - dz * e - dx * wa], [b[0] + dx * e + dz * wb, b[1] + dz * e - dx * wb], [b[0] + dx * e - dz * wb, b[1] + dz * e + dx * wb]], n, L); } }
    /* plain capitals: [width, stroke, stroke ...]; ends stand inside the box by half a pen (h = .1) */
    var G = { E: [.62, [[.1, 0], [.1, 1]], [[.1, .9], [.6, .9]], [[.1, .5], [.55, .5]], [[.1, .1], [.62, .1]]], L: [.58, [[.1, 0], [.1, 1]], [[.1, .1], [.58, .1]]], I: [.2, [[.1, 0], [.1, 1]]],
      S: [.68, [[.6, .74], [.5, .87], [.33, .91], [.16, .85], [.12, .71], [.22, .59], [.46, .48], [.57, .37], [.56, .2], [.42, .1], [.24, .1], [.1, .2], [.07, .31]]],
      A: [.8, [[.1, 0], [.4, 1]], [[.7, 0], [.4, 1]], [[.2, .28], [.6, .28]]], N: [.72, [[.1, 0], [.1, 1]], [[.62, 0], [.62, 1]], [[.12, .94], [.6, .06]]], D: [.74, [[.1, 0], [.1, 1]], [[.1, .9], [.36, .9], [.55, .8], [.64, .5], [.55, .2], [.36, .1], [.1, .1]]],
      C: [.7, [[.62, .72], [.5, .88], [.32, .9], [.15, .75], [.1, .5], [.15, .25], [.32, .1], [.5, .12], [.62, .28]]], O: [.8, [[.4, .91], [.2, .82], [.1, .5], [.2, .18], [.4, .09], [.6, .18], [.7, .5], [.6, .82], [.4, .91]]], H: [.72, [[.1, 0], [.1, 1]], [[.62, 0], [.62, 1]], [[.1, .5], [.62, .5]]],
      T: [.62, [[0, .9], [.62, .9]], [[.31, .9], [.31, 0]]], B: [.66, [[.1, 0], [.1, 1]], [[.1, .9], [.42, .9], [.54, .8], [.53, .62], [.4, .53], [.1, .53]], [[.4, .53], [.57, .4], [.56, .2], [.42, .1], [.1, .1]]], R: [.68, [[.1, 0], [.1, 1]], [[.1, .9], [.42, .9], [.56, .78], [.54, .58], [.4, .48], [.1, .48]], [[.38, .48], [.62, 0]]],
      W: [1.02, [[.06, 1], [.28, .02]], [[.28, .02], [.51, .95]], [[.51, .95], [.74, .02]], [[.74, .02], [.96, 1]]], Y: [.7, [[.06, 1], [.35, .5]], [[.64, 1], [.35, .5]], [[.35, .55], [.35, 0]]], '.': [.3, [[.15, .4], [.15, .6]]], ' ': [.42] };
    /* a word from u0 to u1, foot at z, h high, pen b (share of the height) */
    function word(f, s, u0, u1, z, h, n, L, b) { var gap = .14, tot = -gap, q; for (q = 0; q < s.length; q++) tot += G[s[q]][0] + gap; var sx = (u1 - u0) / tot, u = u0; for (q = 0; q < s.length; q++) { var g = G[s[q]]; for (var e = 1; e < g.length; e++) stroke(f, g[e], (function (v) { return function (p) { return [v + p[0] * sx, z + p[1] * h]; }; })(u), h * b, n, L); u += (g[0] + gap) * sx; } }
    /* the house's own mark: ellis over island in a bookish face, the second l of ellis standing on the l of island. x 0..100, y 0..56, read off the road sign's disc; the third number is how broad the pen is there */
    var MARK = [[[10, 40, .5], [22, 40, .5]], [[22, 40, .6], [21, 47, .9], [16, 50, .7], [10, 46, 1.1], [8, 39, 1.3], [10, 33, 1.1], [16, 29, .7], [23, 33, .6]], [[30, 29], [30, 56]], [[39, 5], [39, 56]], [[49, 29], [49, 45]], [[49, 50], [49, 54]],
      [[67, 45, .6], [62, 48, .7], [57, 45, 1], [59, 40, 1.1], [66, 36, 1.1], [67, 31, .9], [62, 29, .7], [56, 32, .6]], [[4, 3], [4, 19]], [[4, 24], [4, 28]], [[22, 19, .6], [17, 21, .7], [12, 18, 1], [14, 13, 1.1], [21, 9, 1.1], [22, 5, .9], [17, 3, .7], [11, 6, .6]],
      [[46, 17, .7], [51, 21, .7], [56, 17, 1], [56, 3, 1]], [[56, 12, .6], [48, 10, 1], [46, 6, 1.1], [49, 3, .8], [56, 7, .6]], [[63, 3], [63, 21]], [[63, 16, .6], [69, 21, .7], [74, 17, 1], [74, 3, 1]], [[94, 3], [94, 30]], [[94, 17, .6], [88, 21, .7], [83, 17, 1.1], [81, 12, 1.3], [83, 6, 1.1], [88, 3, .7], [94, 7, .6]]];
    function mark(f, u, z, w, n, L, pen) { var s = w / 98, m = function (p) { return [u + (p[0] - 1) * s, z + (p[1] - 3) * s]; }; MARK.forEach(function (p) { stroke(f, p, m, (pen || 4.4) * s, n, L); }); [[30, 29], [39, 5], [49, 29], [4, 3], [63, 3], [74, 3]].forEach(function (q) { var a = m([q[0] - 4, q[1]]), b = m([q[0] + 4, q[1] + 1.8]); on(f, a[0], b[0], a[1], b[1], n, L); }); }

    /* ================= the new front of 2025: grey piers, two bevelled frames of screen, dark glass, red entrance ================= */
    var F = W(X0), B = W(GX), Z = 9.75, D = -(GX - X0);
    (function () {
      // piers, their sides run back to the glass
      [[208.6, 209.4], [223.3, 224.2], [240.3, 241.2]].forEach(function (e) { box(X0, -e[1], GX + .3, -e[0], 0, Z, GRL); });
      box(X0, -241.2, 779, -240.3, 0, Z, GRL); [3.4, 6.7].forEach(function (z) { on(S(-241.2), X0, 779, z, z + .06, .02, GRD); on(F, 240.3, 241.2, z, z + .06, .02, GRD); on(F, 223.3, 224.2, z, z + .06, .02, GRD); });
      // light lines on the south pier
      [[240.62, 240.7], [241.1, 241.2]].forEach(function (e) { on(F, e[0], e[1], .3, 9.5, .05, LINE); }); on(S(-241.2), 778.7, 778.8, .3, 9.4, .05, LINE); on(S(-241.2), X0 + .1, 778.8, 9.4, 9.5, .05, LINE); on(F, 208.85, 208.93, .3, 9.5, .05, LINE);
      // the screens: a frame that leans in from the front edge; dark, with a soft plain glow in the colours it was pictured in, no picture on it
      function band(a, b, zt, zb, ib) { for (var q = 0; q < 3; q++) { var s0 = q / 3, s1 = (q + 1) / 3; skew(F, [[a, zt + (zb - zt) * s0, D * s0], [b + (ib - b) * s0, zt + (zb - zt) * s0, D * s0], [b + (ib - b) * s1, zt + (zb - zt) * s1, D * s1], [a, zt + (zb - zt) * s1, D * s1]].reverse(), [SCT, SCU, SCM][q]); } }
      function leg(o, n, zt, zb, z0) { skew(F, [[o, zt, 0], [n, zb, D], [o, zb, 0]], SCU); for (var q = 0; q < 4; q++) { var h = zb - (zb - z0) * q / 4, l = zb - (zb - z0) * (q + 1) / 4; skew(F, [[o, h, 0], [n, h, D], [n, l, D], [o, l, 0]], [SCM, SCM, SCN, SCB][q]); } }
      band(224.2, 240.3, 9.45, 6.6, 236.7); leg(240.3, 236.7, 9.45, 6.6, .9); band(209.4, 223.3, 9.45, 6.7, 219.7); leg(223.3, 219.7, 9.45, 6.7, .9);
      [[209.4, 223.3], [224.2, 240.3]].forEach(function (e) { box(X0 - .05, -e[1], X0 + .5, -e[0], 9.45, Z, BLK); });
      [[236.7, 240.3], [219.7, 223.3]].forEach(function (e) { R.cap(K.orient([F(e[0], D), F(e[1], 0), F(e[1], D)], true), [], .88, BLK, true); on(B, e[0], e[1], 0, .9, .3, GRD); });
      // the dark glass, seven bays, one rail
      on(B, 224.2, 236.7, 0, .75, .25, GR); R.asRoof(function () { R.cap(K.orient([B(224.2, .25), B(236.7, .25), B(236.7, 0), B(224.2, 0)], true), [], .75, GR); });
      on(B, 224.2, 226, .75, 6.6, .02, BLK); on(B, 226, 236.7, .75, 6.6, .01, GLS); on(B, 224.2, 236.7, 6.4, 6.62, .08, BLK); on(B, 226, 236.7, 3.32, 3.42, .08, FRM);
      for (i = 0; i < 7; i++) on(B, 225.96 + i * 1.79, 226.04 + i * 1.79, .75, 6.4, .08, FRM);
      // the entrance half: red wall with the mark, a window strip over it, a post, the door recess, the slanting canopy
      on(B, 209.4, 215.4, 0, 4.5, .06, RED); on(B, 209.4, 215.4, 4.5, 4.85, .3, GR); on(B, 209.4, 215.4, 4.85, 5.8, 0, GLS); on(B, 212.3, 212.42, 4.85, 5.8, .06, FRM); on(B, 209.4, 210.1, 4.85, 5.8, .06, GRD); on(B, 209.4, 219.7, 5.8, 6.7, .1, GR);
      mark(B, 210.85, 2.0, 3.5, .2, LETW, 3.8);
      box(GX - 1, -216.4, GX + .2, -215.4, 0, 6.4, GRD); on(W(GX + 1.6), 216.4, 219.7, 0, 3, 0, P('#4a3e2c', .22, '#ffd8a0')); on(W(GX + 1.6), 216.4, 219.7, 3, 6, 0, BLK); [216.5, 218, 219.55].forEach(function (u) { on(W(GX + 1.55), u, u + .1, 0, 3, .05, BLK); });
      R.walls([B(216.4, -1.6), B(216.4, 0)].reverse(), 0, 6, GRD, 0, 0, true); R.walls([B(219.7, 0), B(219.7, -1.6)].reverse(), 0, 6, GRD, 0, 0, true); cap([B(216.4, 0), B(219.7, 0), B(219.7, -1.6), B(216.4, -1.6)], 5.9, INN, true); [217.5, 218.9].forEach(function (u) { on(W(GX + 1.5), u - .12, u + .12, 5.7, 5.88, 0, LINE); });
      (function () { var a = 211.6, a2 = 214.6, b = 219.6, n = 2.2, r = [B(a, 0), B(b, 0), B(b, n), B(a, n)]; cap(r, 6.5, GR); skew(B, [[a, 6.5, n], [b, 6.5, n], [b, 5.75, n], [a2, 5.75, n]], GRL); R.facePoly([[B(a, 0), 6.5], [B(a, n), 6.5], [B(a2, n), 5.75], [B(a2, 0), 5.75]], GRD, { toward: [0, 1, -.8] }); cap([B(a2, 0), B(b, 0), B(b, n), B(a2, n)], 5.75, INN, true); R.walls([B(b, 0), B(b, n)], 5.75, 6.5, GR, 0, 0, true); })();
      // rail of the ramp to the door
      [.55, .98].forEach(function (z) { on(F, 211.5, 222.8, z, z + .05, .9, SILV); }); for (i = 0; i < 8; i++) on(F, 211.5 + i * 1.6, 211.56 + i * 1.6, 0, 1, .9, SILV);
      // the body behind, the white south wall with the mark, the terrace on the roof
      on(S(-240.9), 779, 801, 0, 10, 0, WHT); mark(S(-240.9), 780.15, 6.25, 4.2, .12, LETR, 6); mark(S(-240.9), 780.15, 6.25, 4.2, .18, LETW, 2.6);
      on(W(779), 239, 241.2, Z - .4, 10, 0, WHT); on(E(801), -240.9, -208.6, 0, 9.6, 0, WHD); on(N(-208.6), -801, -X0, 6, 9.6, 0, WHD);
      cap(rect(GX, -240.9, 801, -208.6), 8.4, R.L.paving('#6a655d', 1.2)); parapet(GX, -240.9, 801, -208.6, 8.4, 9.6, WHT);
      // the bar's roof on the terrace: white slab, timber wall, trellis; the big drum lamps by the street edge
      box(780.5, -218, 789, -212, 12.4, 13.9, WHT, RF2, INN); box(781.6, -217, 788.6, -212.4, 8.4, 12.4, WOOD); for (i = 0; i < 6; i++) box(782.8 + i * .9, -220.2, 783 + i * .9, -218, 12.1, 12.35, P('#6b5743', .02));
      [226.3, 230, 233.5, 237.2].forEach(function (u) { var c = t([778.9, -u]); R.pipe([c[0], c[1], 8.4], [c[0], c[1], 10.5], .07, BLK, { seg: 4 }); R.lathe(c[0], c[1], [[.6, 10.4], [.7, 11.05], [.7, 11.05], [0, 11.1]], 10, BLK); });
      box(786, -238.9, 799, -232.5, 8.4, 14, P('#77736c', .02), RF1); on(W(786), 232.4, 239, 13.6, 14.05, .08, GRD); on(S(-238.9), 785.9, 799.1, 13.6, 14.05, .08, GRD);
    })();

    /* ================= The Front Yard: grey foot wall, two rows of glass, steel crosses, the roof sign ================= */
    (function () {
      var a = 187.7, b = 208.6, g = 5.35, C = W(X0 + 1), u;
      on(F, a, b, 0, 2.05, 0, WALL); for (u = a + 1; u < b; u += 2.07) on(F, u, u + .07, .1, 2, .03, JNT);
      on(F, a, b, 2.05, 6.15, -.1, PANE); [[2.02, 2.14], [2.9, 2.98], [3.75, 4.15], [5.12, 5.18], [6.02, 6.3]].forEach(function (z) { on(F, a, b, z[0], z[1], .04, FRM); });
      for (i = 0; i < 4; i++) { u = b - g * (i + 1) + .15; var u0 = Math.max(a, u); [[u0, .32], [u0 + g / 2, .1]].forEach(function (e) { if (e[0] < b) on(F, e[0], e[0] + e[1], 2.05, 3.8, .05, FRM); }); [u0 + .1, u0 + g / 2].forEach(function (e) { on(F, e, e + .07, 4.1, 6.1, .03, FRM); });
        // a few warm panes: the hall is lit inside
        on(F, u0 + .4 + (i % 2) * g / 2, u0 + g / 2 - .1 + (i % 2) * g / 2, 3, 3.74, -.05, PANW); if (i !== 1) on(F, u0 + .3 + ((i + 1) % 2) * g / 2, u0 + g / 2 - .1 + ((i + 1) % 2) * g / 2, 4.2, 5.1, -.05, PANW);
        // steel crosses and round posts in the row above, set back a metre
        var c = u0 + g / 2; on(C, u0 + .3, u0 + g, 6.3, 7.9, -.12, TANP); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (d) { stroke(C, [[c + d[0] * .4, 7.05 + d[1] * .15], [c + d[0] * 2.1, 7.05 + d[1] * .68]], function (p) { return p; }, .17, .02, STL); }); on(C, c - .45, c + .45, 6.85, 7.25, .03, STL);
        var q = C(u0 + .1, .1); R.pipe([q[0], q[1], 6.2], [q[0], q[1], 8.25], .16, SILV, { seg: 6 }); }
      R.asRoof(function () { R.cap(K.orient([F(a, .04), F(b, .04), C(b, -.12), C(a, -.12)], true), [], 6.3, FRM); });
      on(C, a, b, 7.85, 8.1, .3, STL); on(C, a, b, 6.3, 6.45, .05, STL);
      // the ribbed pale roof rises to the sign, then on, almost flat
      var y0 = -b, y1 = -a, xs = 779.3, RB = P('#8b8a86', .01), e0 = rect(X0 + .7, y0, 801, y1); R.asRoof(function () { R.facePoly([[t([X0 + .7, y0]), 8.1], [t([xs, y0]), 9.15], [t([xs, y1]), 9.15], [t([X0 + .7, y1]), 8.1]], RB, { toward: [0, 0, 1] }); R.facePoly([[t([xs, y0]), 9.15], [t([801, y0]), 9.3], [t([801, y1]), 9.3], [t([xs, y1]), 9.15]], RB, { toward: [0, 0, 1] }); });
      // the north and east sides: no picture, plain
      R.facePoly([[t([X0, y1]), 0], [t([X0, y1]), 6.3], [t([X0 + 1, y1]), 6.3], [t([X0 + 1, y1]), 8.1], [t([xs, y1]), 9.15], [t([801, y1]), 9.3], [t([801, y1]), 0]], WALL, { toward: [0, 1, 0] }); on(E(801), y0, y1, 0, 9.3, 0, WALL);
      // ELLIS ISLAND, CASINO HOTEL BREWERY: raised letters on an open steel frame
      var H = W(xs), h = 1.62; box(xs - .15, y0, xs + .15, y1 - .4, 9.1, 9.32, STL);
      for (i = 0; i < 20; i++) { u = 190 + i * .98; on(W(xs + .35), u, u + .06, 9.3, 12.15, 0, STL); } [10.15, 12.1].forEach(function (z) { on(W(xs + .33), 190, 209, z, z + .07, 0, STL); });
      for (i = 0; i < 4; i++) { u = 191 + i * 5.6; var p = t([xs + .4, -u]); R.member([p[0], p[1], 12], [p[0] + 1.6, p[1], 9.2], .1, .1, STL); }
      word(H, 'ELLIS ISLAND', 191.2, 209.4 - .5, 10.42, h, .3, LETR, .215); word(W(xs + .02), 'ELLIS ISLAND', 191.32, 209.02, 10.36, h, .12, LETD, .215); word(E(xs + .38), 'ELLIS ISLAND', -208.9, -191.2, 10.42, h, 0, LETD, .215);
      word(H, 'CASINO.HOTEL.BREWERY', 192.7, 207.2, 9.4, .72, .25, LETW, .17);
    })();

    /* ================= the older casino and the garage behind: true outlines, plain ================= */
    (function () {
      box(801, -240.7, 832.8, -187.8, 0, 9, PALE, RF1); parapet(801, -240.7, 832.8, -187.8, 9, 9.7, PALE); R.walls(rect(801, -240.7, 832.8, -187.8), 9, 9.7, PALE, 0);
      [[808, -200, 4, 3], [816, -214, 5, 3.4], [826, -204, 4, 3], [822, -230, 5, 3], [810, -228, 3.4, 3]].forEach(function (q) { box(q[0] - q[2] / 2, q[1] - q[3] / 2, q[0] + q[2] / 2, q[1] + q[3] / 2, 9, 10.7, CONC, RF2); });
      var r = [[833.2, -240.6], [852.8, -241.5], [852.8, -237.9], [885, -237.6], [884.7, -191.2], [879.1, -191.2], [879.1, -186.3], [854.3, -186.5], [854.4, -192.2], [847.6, -192.3], [847.5, -187.6], [832.8, -187.7]].map(t), inr = K.offset(r, -.7) || r;
      if (inr.length !== r.length || Math.abs(K.area(inr)) > Math.abs(K.area(r))) inr = K.offset(r, .7); R.walls(inr, 0, 9, P('#26262a', .05, '#ffe6b8'), 0); [0, 3, 6, 9].forEach(function (z) { R.walls(r, z ? z - .35 : 0, z + (z ? 1 : .5), PALE, 0); }); cap(r, 9, R.L.paint('#4d4b48', 0)); R.walls(r.slice().reverse(), 9, 10, PALE, 0);
      // the covered drive between casino and hotel
      box(805.5, -262.2, 818, -240.7, 4.4, 5.6, WHT, RF2, INN); [[806.4, -246], [806.4, -257], [817, -246], [817, -257]].forEach(function (c) { box(c[0] - .35, c[1] - .35, c[0] + .35, c[1] + .35, 0, 4.4, GR); });
    })();

    /* ================= the hotel, 4250 Koval Lane: three floors, brown roofs with small gables ================= */
    (function () {
      var ev = 8.6, rs = 2.3, ST = 2.8;
      var ring = [[871.2, -355.6], [871.2, -339.4], [820, -339.4], [820, -279], [871.2, -279], [871.2, -262.2], [792.4, -262.2], [792.4, -279], [803, -279], [803, -339.4], [792.4, -339.4], [792.4, -355.6]].map(t);
      R.walls(ring, 0, ev, CREAM, 0); var o = K.offset(ring, .55); if (Math.abs(K.area(o)) < Math.abs(K.area(ring))) o = K.offset(ring, -.55); R.walls(o, ev - .22, ev + .02, SLT, 0); cap(o, ev - .2, CREAMD, true);
      // roofs: two long bars with hipped ends, a spine between
      function hip(x0, y0, x1, y1, z, h) { var a = rect(x0, y0, x1, y1), ew = x1 - x0 > y1 - y0, m = Math.min(x1 - x0, y1 - y0) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, p = t(ew ? [x0 + m, cy] : [cx, y0 + m]), q = t(ew ? [x1 - m, cy] : [cx, y1 - m]);
        R.asRoof(function () { (ew ? [[a[0], a[1], q, p], [a[1], a[2], q], [a[2], a[3], p, q], [a[3], a[0], p]] : [[a[0], a[1], p], [a[1], a[2], q, p], [a[2], a[3], q], [a[3], a[0], p, q]]).forEach(function (f) { R.facePoly(f.map(function (v) { return [v, v === p || v === q ? z + h : z]; }), SHG, { toward: [0, 0, 1] }); }); }); }
      hip(791.85, -279.55, 871.75, -261.65, ev, rs); hip(791.85, -356.15, 871.75, -338.85, ev, rs);
      R.asRoof(function () { [[802.45, 811.5, -1], [820.55, 811.5, 1]].forEach(function (s) { R.facePoly([[t([s[0], -346]), ev], [t([s[0], -272]), ev], [t([s[1], -271]), ev + rs], [t([s[1], -347]), ev + rs]], SHG, { toward: [s[2] * .3, 0, 1] }); }); });
      // small gables over the west side
      [292.2, 307.6, 323].forEach(function (u) { var f = W(802.5), w = 3.8, zt = ev + 1.9; poly(f, [[u - w, ev], [u + w, ev], [u, zt]], .05, CREAM); on(f, u - .4, u + .4, ev + .5, ev + 1.1, .1, CREAMD); R.asRoof(function () { [-1, 1].forEach(function (d) { R.facePoly([[f(u + d * (w + .4), .45), ev - .1], [f(u, .45), zt + .15], [t([811, -u]), zt + .15], [t([803, -u - d * (w + .4)]), ev - .1]], SHG, { toward: [0, -d * .5, 1] }); }); });
        [-1, 1].forEach(function (d) { poly(f, [[u + d * (w + .45), ev - .12], [u, zt + .16], [u, zt - .1], [u + d * (w + .1), ev - .12]], .46, SLT); }); });
      // windows: two upper rows with the cooler under each, dark strips from the eave to the first floor
      function bays(f, a, b, sp, full) { for (var u = a; u <= b; u += sp) { for (var q = 0; q < 3; q++) { if (!q && !full) continue; var z = q * ST + (q ? .95 : .9), lit = Math.round(u * 7 + q * 5) % 6 === 0; on(f, u - .75, u + .75, z, z + 1.35, .04, lit ? PANW : GLS); if (q) on(f, u - .55, u + .55, z - .52, z - .1, .16, CREAMD); }
          on(f, u - 1.02, u - .86, ST, ev - .2, .05, SLT); on(f, u + .86, u + 1.02, ST, ev - .2, .05, SLT); } }
      var w = W(803); bays(w, 281, 338, 3.55, false); on(w, 279, 339.4, ST - .15, ST + .1, .12, SLT); on(w, 279, 339.4, ST * 2 - .05, ST * 2 + .05, .1, CREAMD);
      // the ground floor of the west side: brick by the drive, the lobby's narrow windows, the doors; the rest is behind planting
      [[299.2, 302.4], [306.7, 308.6], [312.2, 315.6]].forEach(function (e) { on(w, e[0], e[1], 0, ST - .15, .1, BRK); }); for (i = 0; i < 4; i++) on(w, 302.75 + i, 303.35 + i, .7, 2.4, .06, GLS); on(w, 309, 311.8, 0, 2.5, .06, PANW); [309, 310.35, 311.7].forEach(function (u) { on(w, u, u + .1, 0, 2.5, .1, SLT); }); [281, 284.55, 288.1, 291.65, 295.2, 319.4, 323, 326.5, 330, 333.6].forEach(function (u) { on(w, u - .75, u + .75, .9, 2.2, .04, GLS); });
      bays(W(792.4), 264.3, 278, 3.9, true); bays(W(792.4), 341.6, 354.5, 3.9, true); bays(N(-262.2), -869, -820, 3.55, true); bays(N(-262.2), -803, -794, 3.55, true); bays(S(-355.6), 794.5, 870, 3.55, true); bays(E(871.2), -353.6, -341, 3.9, true); bays(E(871.2), -277, -264, 3.9, true); bays(E(820), -337, -281, 3.55, true); bays(S(-279), 823, 870, 3.55, true); bays(N(-339.4), -870, -822, 3.55, true);
      // the drive canopy: flat, pale boards, dark posts on an island
      box(792.2, -315.7, 803, -302.7, 2.95, 3.75, P('#8f8879', .02), RF2, INN); for (i = 0; i < 4; i++) { var c = t([793, -303.6 - i * 3.7]); R.pipe([c[0], c[1], 0], [c[0], c[1], 3], .1, SLT, { seg: 4 }); } [3.12, 3.34, 3.56].forEach(function (z) { on(W(792.2), 302.7, 315.7, z, z + .03, .02, CREAMD); on(N(-302.7), -803, -792.2, z, z + .03, .02, CREAMD); }); box(792.4, -315.5, 794.2, -302.9, 0, .16, P('#6e2422', 0), CONC);
    })();

    /* ================= the road sign by the hotel's drive: tall dark screen, red bars, the round mark ================= */
    (function () {
      var x = 783.6, y = -300.5, w = 1.75, q, L = N(y + .55), M = S(y - .55);
      box(x - w, y - .5, x + w, y + .5, 5.25, 11.9, BLK); box(x - w - .2, y - .6, x + w + .2, y + .6, 11.75, 12.1, BLK); box(x - w - .25, y - .65, x + w + .25, y + .65, 4.95, 5.3, BLK);
      box(x - w, y - .45, x + w, y + .45, 3.55, 4.95, STUC); [[y + .45, 1], [y - .45, -1]].forEach(function (s) { R.facePoly([[t([x - w, s[0]]), 3.56], [t([x + w, s[0]]), 3.56], [t([x + .75, s[0]]), 2.4], [t([x - .75, s[0]]), 2.4]], STUC, { toward: [0, s[1], 0] }); });
      [-1, 1].forEach(function (d) { R.facePoly([[t([x + d * w, y - .45]), 3.56], [t([x + d * w, y + .45]), 3.56], [t([x + d * .75, y + .45]), 2.4], [t([x + d * .75, y - .45]), 2.4]], STUC, { toward: [d, 0, -1] }); }); box(x - .75, y - .45, x + .75, y + .45, 0, 2.4, STUC);
      [[L, -x], [M, x]].forEach(function (s) { var f = s[0], c = s[1], e, a = []; on(f, c - 1.55, c + 1.55, 5.4, 11.7, .02, SCP);
        for (e = 0; e < 3; e++) { var z = 4.5 - e * .34; on(f, c - w - .08, c - .78 - (2 - e) * .02, z, z + .24, .08, RED); on(f, c + .78, c + w + .08, z, z + .24, .08, RED); }
        for (e = 0; e < 18; e++) a.push([Math.cos(e / 18 * 6.28319), Math.sin(e / 18 * 6.28319)]); poly(f, a.map(function (v) { return [c + v[0] * .86, 4.1 + v[1] * .86]; }), .12, BLK); poly(f, a.map(function (v) { return [c + v[0] * .78, 4.1 + v[1] * .78]; }), .14, LETW);
        poly(f, a.slice(10, 18).concat([[.98, -.2], [-.98, -.2]]).map(function (v) { return [c + v[0] * .74, 4.1 + v[1] * .74]; }), .16, BLK); mark(f, c - .66, 4, 1.32, .18, BLK, 5); });
    })();
    /* tall palms the hotel picture shows in the forecourt */
    [[789, -289, 14], [788.2, -292.5, 14.5], [797.5, -318.5, 13], [798.6, -322.5, 13.5], [796.5, -327, 12.5], [790, -333, 9]].forEach(function (p) { var c = t(p); R.palm(c[0], c[1], { h: p[2] }); });
    return R.finish();
  }
});
})();
