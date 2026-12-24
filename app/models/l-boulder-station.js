/* Landmark: Boulder Station, 4111 Boulder Highway, 89121 (opened 23 August 1994): the hotel tower with its name on both long sides, the railroad style entrance hall with its clock tower, the green roofed CASINO entrance at the corner, the east entrance, the tall road sign.
   Sources, cameras, every figure and its error: models/notes-boulder-station.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24.
   - After published pictures (for measuring only, not kept in the project), cameras fitted by us: the entrance hall, the clock tower, the four corner towers, both long sides of the hotel tower, the CASINO corner, the road sign.
   - THE HOTEL TOWER STANDS WHERE SEVEN PICTURES PUT IT, along the north-west edge of the outline (56 by 17.5 m), not on the big block in the middle where the map draws a tower of 42 by 84 m.
   - Shown by no picture and drawn plain: the north and north-east walls, the cinema block, all flat roofs, the low wing before the tower.
   Metres east (x) and north (y) of the point -115.0848, 36.1335; heights from the ground, which the page lets the feet of the walls follow. */
(function () {
'use strict';
/* the letters of the house name, a heavy slab letter drawn by us after the pictures: capital height 1, flat pieces only */
var GL = (function () {
  function q(a, b, c, d) { return [[a, b], [c, b], [c, d], [a, d]]; }
  function arc(cx, cy, ax, ay, bx, by, a0, a1, n) { var o = [], i; for (i = 0; i < n; i++) { var s = (a0 + (a1 - a0) * i / n) * Math.PI / 180, t = (a0 + (a1 - a0) * (i + 1) / n) * Math.PI / 180; o.push([[cx + ax * Math.cos(s), cy + ay * Math.sin(s)], [cx + ax * Math.cos(t), cy + ay * Math.sin(t)], [cx + bx * Math.cos(t), cy + by * Math.sin(t)], [cx + bx * Math.cos(s), cy + by * Math.sin(s)]]); } return o; }
  function stem(x, w) { return [q(x, .11, x + w, .89), q(x - .09, 0, x + w + .09, .11), q(x - .09, .89, x + w + .09, 1)]; }
  var S = [[.7, .62, .07], [.69, .8, .13], [.55, .925, .13], [.34, .93, .15], [.17, .8, .2], [.22, .63, .25], [.45, .51, .27], [.66, .37, .25], [.67, .19, .2], [.5, .07, .15], [.28, .07, .13], [.13, .19, .13], [.1, .38, .07]], sg = [], i;
  for (i = 0; i + 1 < S.length; i++) { var a = S[i], b = S[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l / 2, ny = dx / l / 2, ex = dx * .12, ey = dy * .12; sg.push([[a[0] - ex + nx * a[2], a[1] - ey + ny * a[2]], [a[0] - ex - nx * a[2], a[1] - ey - ny * a[2]], [b[0] + ex - nx * b[2], b[1] + ey - ny * b[2]], [b[0] + ex + nx * b[2], b[1] + ey + ny * b[2]]]); }
  return {
    B: [.86, stem(.1, .25).concat([q(.44, .89, .5, 1), q(.35, .47, .5, .57), q(.44, 0, .52, .11)], arc(.5, .735, .27, .265, .06, .155, -90, 90, 5), arc(.52, .285, .33, .285, .09, .175, -90, 90, 5))],
    O: [.92, arc(.46, .5, .46, .52, .2, .4, 0, 360, 14)],
    U: [.96, [q(.1, .32, .35, .89), q(0, .89, .44, 1), q(.66, .32, .82, .89), q(.55, .89, .94, 1)].concat(arc(.46, .33, .36, .35, .2, .2, 180, 360, 6))],
    L: [.78, stem(.1, .25).concat([q(.44, 0, .76, .11), [[.62, .11], [.76, .11], [.76, .4], [.7, .4]]])],
    D: [.92, stem(.1, .25).concat([q(.44, .89, .48, 1), q(.44, 0, .48, .11)], arc(.46, .5, .46, .5, .18, .39, -90, 90, 7))],
    E: [.82, stem(.1, .25).concat([q(.44, .89, .77, 1), q(.44, 0, .8, .11), q(.35, .45, .55, .56), q(.5, .36, .57, .66), [[.64, .89], [.71, .66], [.77, .66], [.77, .89]], [[.67, .11], [.8, .11], [.8, .36], [.73, .36]]])],
    R: [.94, stem(.1, .25).concat([q(.44, .89, .52, 1), q(.35, .45, .52, .55)], arc(.52, .725, .28, .275, .06, .165, -90, 90, 5), [[[.5, .47], [.72, .44], [.84, .11], [.6, .11]], q(.6, 0, .94, .11)])],
    T: [.86, [q(.31, .11, .56, .89), q(.19, 0, .68, .11), q(.03, .89, .84, 1), [[.03, .66], [.1, .66], [.17, .89], [.03, .89]], [[.7, .89], [.77, .66], [.84, .66], [.84, .89]]]],
    A: [.98, [[[.36, 1], [.6, 1], [.89, .11], [.63, .11]], [[.36, 1], [.46, .86], [.24, .11], [.12, .11]], q(.24, .27, .64, .37), q(0, 0, .36, .11), q(.52, 0, .98, .11)]],
    I: [.44, stem(.1, .25)],
    N: [1, [q(.12, .11, .24, .89), q(0, .89, .34, 1), q(0, 0, .36, .11), [[.14, 1], [.42, 1], [.86, 0], [.6, 0]], q(.74, .2, .86, .89), q(.64, .89, .98, 1)]],
    H: [1.02, stem(.1, .25).concat(stem(.66, .25), [q(.35, .45, .66, .56)])],
    C: [.86, arc(.46, .5, .46, .52, .2, .4, 48, 318, 10).concat([q(.72, .6, .8, .98)])],
    S: [.8, sg]
  };
})();
VDMModels.define('L-boulder-station', {
  name: 'Boulder Station',
  category: 'Tourism',
  lng: -115.0848, lat: 36.1335,
  clear: 0, rot: 0,
  note: 'The entrance hall, the clock tower, the CASINO corner and the hotel tower after published pictures of 2017 to 2023 and later, measured by us: good to about half a metre at the entrance, one to two metres at the tower. ' +
    'The road sign: its shape is good, its size and place only to about 10 percent and 10 m. Its screen is dark on purpose. Assumed: the north side, the cinema block, all flat roofs. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c4', material: { stone: '#9a8a7a', glass: '#2c3230', coat: .3, light: '#ffe2b4' } });
    var P = R.L.paint, G = -.4, i, j, k, q;
    var BR = R.L.brick('#5a372e'), STU = P('#70544a', .02), STUD = P('#61483f', .02), CRM = P('#a3927c', .03), CRMD = P('#8a7a68', .02), RED = P('#6b2b21', .02), TER = P('#844f43', .03), SID = P('#a08d79', .02),
      MET = P('#4d3b35', .01), METL = P('#57443d', .01), GRN = P('#22503f', .01), GRNL = P('#2c5f4b', .01), TEAL = P('#1f5450', .06, '#7fe8d8'), IRON = P('#2b6058', .1, '#8ff0dc'), DK = P('#1b1a1b', .01), GLASS = P('#25333c', .04), WARM = P('#b98a4c', .45, '#ffce86'),
      GOLD = P('#a5823e', .1, '#ffd070'), CONC = P('#6c675f', .01), ASPH = P('#4e4a47', .01), PST = P('#8f8c86', .02), RAIL = R.L.mesh('#2b6058', .5, .3),
      TW = P('#96857a', .02), TWP = P('#9d8d83', .02), TWE = P('#978778', .02), PANE = P('#46534e', .05), PANE2 = P('#39443f', .03), SLATE = P('#3b5058', .01),
      BAND = P('#561a18', .16, '#ff5a34'), BANDD = P('#5a2620', .03), WHITE = P('#d9d2c4', .95, '#fff1dc'), PINK = P('#b04a4c', .85, '#ff6a5a'), NEON = P('#a8502c', .55, '#ff8a4c'), BULB = P('#d8b070', .8, '#ffd694'),
      MAR = P('#571c26', .12, '#ff6a58'), KEY = P('#1e5a62', .06, '#7fe0e8'), SCR = P('#0e1013', .02), WHP = P('#8e939a', .03),
      RF1 = R.L.roof(.325, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0), RF3 = R.L.roof(.32, .785, 0, 0);

    /* a front: from the point ox,oy along the unit direction dx,dy; u runs to the viewer's right, n outward */
    function front(ox, oy, dx, dy) { var l = Math.hypot(dx, dy); dx /= l; dy /= l; var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.d = [dx, dy, 0]; f.o = [dy, -dx, 0]; return f; }
    function face(a, b) { var f = front(a[0], a[1], b[0] - a[0], b[1] - a[1]); f.l = Math.hypot(b[0] - a[0], b[1] - a[1]); return f; }
    function back(f, u, n) { var p = f(u, n); return front(p[0], p[1], -f.d[0], -f.d[1]); }
    /* heights of the hotel tower: the free day picture of 2009, with its camera fitted to the windows, gives the floors 2.49 m each, not 2.75: ZM turns the heights the tower was first drawn with into those; it does nothing outside the tower */
    var ZT = function (z) { return z <= 5.6 ? z : z < 6.3 ? 5.6 + (z - 5.6) * 2.029 : 7.02 + (z - 6.3) * .906; }, ZM = function (z) { return z; }, ZI = ZM;
    function strip(p, z0, z1, L) { R.walls(p, ZM(z0), ZM(z1), L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (e) { return [f(e[0], n), ZM(e[1])]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p.map(function (e) { return [e[0], ZM(e[1])]; }), L, { toward: to }); }
    function cap(r, z, L, down) { z = ZM(z); r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    function lid(r, z, d, Rf, ed, wall) { z = ZM(z); r = K.orient(r.slice(), true); var w = K.offset(r, .35); R.asRoof(function () { R.band(r, w, z, z, ed); R.cap(w, [], z - d, Rf); }); R.walls(w.slice().reverse(), z - d, z, wall || STUD, 0); }
    function out(f, a, b, z0, z1, n0, n1, L, Tp) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, Tp || L); if (z0 > .5) cap(r, z0, Tp || L, true); }
    function line(f, a, b, w, n, L) { var dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, x = -dz / l * w / 2, z = dx / l * w / 2; poly(f, [[a[0] + x, a[1] + z], [a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z]], n, L); }
    function disc(f, u, z, r, m, n, L) { var p = [], w; for (w = 0; w < m; w++) p.push([u + r * Math.cos(w / m * 6.28319), z + r * Math.sin(w / m * 6.28319)]); poly(f, p, n, L); }
    function ring(f, u, z, r0, r1, a0, a1, m, n, L) { for (var w = 0; w < m; w++) { var a = a0 + (a1 - a0) * w / m, b = a0 + (a1 - a0) * (w + 1) / m; poly(f, [[u + r1 * Math.cos(a), z + r1 * Math.sin(a)], [u + r1 * Math.cos(b), z + r1 * Math.sin(b)], [u + r0 * Math.cos(b), z + r0 * Math.sin(b)], [u + r0 * Math.cos(a), z + r0 * Math.sin(a)]], n, L); } }
    /* four sides of a square, half width h0 at z0 and h1 at z1, square to the direction of f, middle at f(u, n) */
    function sides(f, u, n, h) { return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (e) { return f(u + e[0] * h, n + e[1] * h); }); }
    function frus(f, u, n, h0, h1, z0, z1, L, roof) { var a = sides(f, u, n, h0), b = sides(f, u, n, Math.max(h1, .02)), c = f(u, n), go = function () { for (var e = 0; e < 4; e++) { var g = (e + 1) % 4, m = [(a[e][0] + a[g][0]) / 2 - c[0], (a[e][1] + a[g][1]) / 2 - c[1], roof ? 1 : 0]; quad(h1 < .05 ? [[a[e], z0], [a[g], z0], [c, z1]] : [[a[e], z0], [a[g], z0], [b[g], z1], [b[e], z1]], L, m); } }; if (roof) R.asRoof(go); else go(); }
    function slab(f, u, n, h, z0, z1, L) { frus(f, u, n, h, h, z0, z1, L); cap(sides(f, u, n, h), z1, L); cap(sides(f, u, n, h), z0, L, true); }
    /* the four fronts of a square tower, each with u 0 in its middle and n 0 on the wall */
    function four(f, u, n, h) { var c = f(u, n), D = f.d, r = []; [[D[0], D[1]], [-D[1], D[0]], [-D[0], -D[1]], [D[1], -D[0]]].forEach(function (d) { r.push(front(c[0] + d[1] * h, c[1] - d[0] * h, d[0], d[1])); }); return r; }

    /* words: m(x, y) gives u and z of a point x along the word and y up it, both in capital heights; first letters 1 high, the others s */
    function width(t, s, g) { var x = 0, first = true, c; for (c = 0; c < t.length; c++) { if (t[c] === ' ') { x += .42; first = true; continue; } if (t[c] === '.') { x += .3; continue; } x += GL[t[c]][0] * (first ? 1 : s) + g; first = first && s === 1; } return x - g; }
    function word(f, t, s, g, m, n, L) { var x = 0, first = true, c; for (c = 0; c < t.length; c++) { if (t[c] === ' ') { x += .42; first = true; continue; } if (t[c] === '.') { poly(f, [m(x, .42), m(x + .16, .42), m(x + .16, .58), m(x, .58)], n, L); x += .3; continue; }
      var e = GL[t[c]], w = first ? 1 : s; e[1].forEach(function (p) { poly(f, p.map(function (v) { return m(x + v[0] * w, v[1] * w); }), n, L); }); x += e[0] * w + g; first = first && s === 1; } }
    /* a straight word: middle uc, foot z0, capital height h, drawn W wide */
    function name(f, t, s, uc, z0, h, W, n, L) { var g = .07, w = width(t, s, g), kx = W / w; word(f, t, s, g, function (x, y) { return [uc - W / 2 + x * kx, z0 + y * h]; }, n, L); }

    /* an arched opening with a cream arch, dark inside */
    function arch(f, u, h, zs, n, L, w) { var p = [[u - h, .05], [u + h, .05]], a; for (a = 0; a <= 6; a++) p.push([u + h * Math.cos(a * .5236), zs + h * Math.sin(a * .5236)]); poly(f, p, n, L || DK); ring(f, u, zs, h, h + w, 0, 3.14159, 6, n + .05, CRM); }
    function dorm(f, z0, w, h, n, nb, wall, roof, glass) { var a = w / 2; poly(f, [[-a, z0], [a, z0], [a, z0 + h * .62], [0, z0 + h], [-a, z0 + h * .62]], n, wall); poly(f, [[-a * .5, z0 + h * .12], [a * .5, z0 + h * .12], [a * .5, z0 + h * .55], [0, z0 + h * .68], [-a * .5, z0 + h * .55]], n + .04, glass);
      [-1, 1].forEach(function (s) { quad([[f(s * a, n), z0], [f(s * a, nb), z0], [f(s * a, nb), z0 + h * .62], [f(s * a, n), z0 + h * .62]], wall, [f.d[0] * s, f.d[1] * s, 0]); R.asRoof(function () { quad([[f(s * a * 1.25, n + .15), z0 + h * .55], [f(0, n + .15), z0 + h * 1.05], [f(0, nb - .6), z0 + h * 1.05], [f(s * a * 1.25, nb), z0 + h * .55]], roof, [f.d[0] * s, f.d[1] * s, 1]); }); }); }
    function spike(f, u, n, z0, z1) { var p = f(u, n); R.pipe([p[0], p[1], z0], [p[0], p[1], z1], .07, TEAL, { seg: 4 }); }

    /* ================= the entrance hall: 47 by 28 m, its long side to the south ================= */
    var PC = face([-30.7, -114.2], [16.4, -116.7]), W2 = PC.l / 2, DP = 28.2; PC = (function (f) { var p = f(W2, 0); return front(p[0], p[1], f.d[0], f.d[1]); })(PC);
    var PE = (function () { var p = PC(W2, -DP / 2); return front(p[0], p[1], -PC.o[0], -PC.o[1]); })(), PW = (function () { var p = PC(-W2, -DP / 2); return front(p[0], p[1], PC.o[0], PC.o[1]); })(), PN = back(PC, 0, -DP);
    cap([PC(-W2, 1.2), PC(W2, 1.2), PC(W2, -DP), PC(-W2, -DP)], .07, ASPH);
    /* one gabled front: half width e at the eaves, zp the top, h the half width of the great arch, zc its crown */
    function gate(f, e, zp, h, zc, named) { var ze = 5.4, zb = 4.9, m = 14, top = function (u) { return ze + (zp - ze) * (1 - Math.abs(u) / e); }, ar = function (u) { return zb + (zc - zb) * Math.sqrt(Math.max(0, 1 - u * u / h / h)); }, us = [], a;
      for (a = 0; a <= m; a++) us.push(-h * Math.cos(a / m * Math.PI)); for (a = 0; a < m; a++) poly(f, [[us[a], ar(us[a])], [us[a + 1], ar(us[a + 1])], [us[a + 1], top(us[a + 1])], [us[a], top(us[a])]], 0, TER);
      [-1, 1].forEach(function (s) { poly(f, [[s * h, ze - .5], [s * e, ze - .5], [s * e, ze], [s * h, top(h)]], 0, TER); poly(f, [[0, zp + .25], [s * (e + .7), ze - .1], [s * (e + .2), ze - .35], [0, zp - .15]], .55, CRM); quad([[f(0, .55), zp - .15], [f(s * (e + .2), .55), ze - .35], [f(s * (e + .2), 0), ze - .35], [f(0, 0), zp - .15]], CRMD, [0, 0, -1]);
        for (a = 0; a < 13; a++) { var u = s * (.55 + a * (e - 1) / 13), z = top(u) - .2; poly(f, [[u, z - .02], [u + s * .5, top(u + s * .5) - .22], [u + s * .5, top(u + s * .5) - .72], [u, z - .52]], .12, CRM); } });
      // the red field with its ring
      poly(f, [[-3.1, zc + .55], [3.1, zc + .55], [0, zc + 2.15]], .06, CRM); poly(f, [[-2.65, zc + .65], [2.65, zc + .65], [0, zc + 1.98]], .09, RED); ring(f, 0, zc + 1.12, .26, .46, 0, 6.28319, 8, .13, CRM);
      // the dark behind the iron work, the iron arches, posts, scrolls and the green beam
      var dk = [], c; for (a = 0; a <= m; a++) dk.push([us[a], ar(us[a])]); poly(f, dk, -.7, DK);
      function iron(k0, w, n, L) { for (c = 0; c < 12; c++) { var p = -h * Math.cos(c / 12 * Math.PI) * k0, r = -h * Math.cos((c + 1) / 12 * Math.PI) * k0, z0 = zb + (zc - zb) * k0 * Math.sin(c / 12 * Math.PI), z1 = zb + (zc - zb) * k0 * Math.sin((c + 1) / 12 * Math.PI); line(f, [p, z0], [r, z1], w, n, L); } }
      iron(.985, .2, .05, IRON); iron(.66, .14, .02, IRON); on(f, -h, h, zb - .42, zb + .02, .2, IRON); on(f, -h, h, zb - .5, zb - .42, .22, BULB);
      [-.8, -.52, -.26, 0, .26, .52, .8].forEach(function (t) { line(f, [t * h, zb], [t * h, ar(t * h)], .09, 0, IRON); });
      [-1, 1].forEach(function (s) { [0, 1, 2].forEach(function (a) { var x = s * h * (.1 + a * .17); ring(f, x, zb + (zc - zb) * (.5 - a * .09), .22, .36, 0, 6.28319, 6, .03, named ? NEON : IRON); ring(f, x + s * .75, zb + (zc - zb) * (.34 - a * .07), .16, .28, 0, 6.28319, 6, .03, named ? NEON : IRON); }); });
      if (!named) { on(f, -h, h, zb - .4, zb, .24, P('#2f8f6e', .5, '#7dffd0')); return; }
      // BOULDER STATION on its arc, HOTEL CASINO under it
      var Ra = 12.5, zo = 7.35 - Ra, wd = width('BOULDER STATION', .83, .09), sc = 1.18, th = wd * sc / Ra; word(f, 'BOULDER STATION', .83, .09, function (x, y) { var t = -th / 2 + x * sc / Ra, r = Ra + y * sc - .35; return [r * Math.sin(t), zo + r * Math.cos(t)]; }, .45, WHITE);
      name(f, 'HOTEL.CASINO', 1, 0, zb + .06, .9, 9.4, .42, PINK); }
    gate(PC, 13.9, 12.1, 9.9, 8.75, true); gate(PE, 13.6, 12.35, 9.7, 9, false); gate(PW, 13.6, 12.35, 9.7, 9, false);
    // roofs: the long ridge, the cross gable to the south
    (function () { var z0 = 5.4, zr = 12.6, n; [[.45, 1], [-DP - .1, -1]].forEach(function (e) { R.asRoof(function () { quad([[PC(-W2 - .4, e[0]), z0], [PC(W2 + .4, e[0]), z0], [PC(W2 + .4, -DP / 2), zr], [PC(-W2 - .4, -DP / 2), zr]], MET, [PC.o[0] * e[1], PC.o[1] * e[1], 1]); }); });
      R.asRoof(function () { [-1, 1].forEach(function (s) { quad([[PC(s * 14.3, .55), z0 - .05], [PC(0, .55), 12.25], [PC(0, -13.4), 12.32], [PC(s * 14.3, 0), z0 + .05]], METL, [PC.d[0] * s, PC.d[1] * s, 1]);
        for (n = 0; n < 9; n++) { var u = s * (15 + n * .95); quad([[PC(u, .4), z0 + .06], [PC(u + s * .16, .4), z0 + .06], [PC(u + s * .16, -DP / 2), zr + .05], [PC(u, -DP / 2), zr + .05]], METL, [PC.o[0], PC.o[1], 1]); } }); });
      cap([PC(-W2, 0), PC(W2, 0), PC(W2, -DP), PC(-W2, -DP)], 4.95, SID, true); })();
    // the brick piers beside the great arch, the beams over the side bays
    [-1, 1].forEach(function (s) { var a = s > 0 ? 9.9 : -13.8, b = a + 3.9; out(PC, a, b, G, 4.95, -3.9, .2, BR); arch(PC, s * 11.85, 1.05, 2.6, .25, DK, .4); on(PC, a - .1, b + .1, 2.4, 2.66, .28, CRM); on(PC, a - .1, b + .1, 4.75, 5.5, .3, CRM); on(PC, a, b, G, .75, .27, RED);
      var c = s > 0 ? 13.8 : -19.4; on(PC, c, c + 5.6, 4.35, 4.85, .1, STU); on(PC, c, c + 5.6, 4.85, 5.45, .25, CRM); on(PC, c, c + 5.6, 5.02, 5.2, .28, RED); on(PC, c, c + 5.6, 4.3, 4.38, .14, BULB); });
    /* a corner tower, middle at u,n of the south front */
    function corner(u, n, vis) { var h = 2.2, F = four(PC, u, n, h), z = 8.3; frus(PC, u, n, h, h, G, z, BR); F.forEach(function (f, e) { if (vis[e]) { arch(f, 0, 1.05, 2.6, .05, DK, .42); on(f, -h, h, 2.42, 2.66, .08, CRM); on(f, -h, h, G, .75, .06, RED); on(f, -h, h, 4.8, 5.45, .14, CRM); on(f, -h, h, 5, 5.18, .17, RED); [-.85, .85].forEach(function (a) { on(f, a - .5, a + .5, 5.75, 7.15, .05, GLASS); }); on(f, -1.7, 1.7, 7.2, 7.42, .08, CRM); }
          for (var a = 0; a < 6; a++) on(f, -2 + a * .72, -1.6 + a * .72, 7.75, 8.2, .1, CRM); });
      slab(PC, u, n, 2.85, 8.2, 8.5, CRMD); frus(PC, u, n, 2.55, 1.55, 8.5, 11.4, MET, true); slab(PC, u, n, 1.85, 11.4, 11.6, RED); frus(PC, u, n, 1.5, 1.5, 11.6, 13.6, SID);
      four(PC, u, n, 1.5).forEach(function (f, e) { on(f, -1.5, -1.3, 11.6, 13.6, .03, RED); on(f, 1.3, 1.5, 11.6, 13.6, .03, RED); disc(f, 0, 12.6, .62, 10, .05, DK); }); four(PC, u, n, 2.45).forEach(function (f) { dorm(f, 8.75, 1.5, 2.15, .1, -.9, SID, METL, GLASS); });
      slab(PC, u, n, 2.05, 13.6, 13.85, CRMD); frus(PC, u, n, 1.75, 0, 13.85, 16.7, METL, true); spike(PC, u, n, 16.6, 17.7); F.forEach(function (f) { on(f, -2.85, 2.85, 8.42, 8.52, .68, BULB); }); }
    corner(-W2 + 2.2, -2.2, [1, 0, 0, 1]); corner(W2 - 2.2, -2.2, [1, 1, 0, 0]); corner(W2 - 2.2, -DP + 2.2, [0, 1, 0, 0]); corner(-W2 + 2.2, -DP + 2.2, [0, 0, 0, 1]);
    // the glass doors at the back of the hall
    (function () { var f = back(PN, 0, 0), u; f = front(PN(0, -.25)[0], PN(0, -.25)[1], PC.d[0], PC.d[1]); on(f, -10.5, 10.5, .05, 4.5, .6, GLASS); on(f, -10.5, 10.5, 2.35, 2.5, .64, GOLD); for (u = -5; u <= 5; u++) on(f, u * 2.1 - .07, u * 2.1 + .07, .05, 4.5, .64, GOLD); on(f, -10.5, 10.5, 4.5, 4.7, .66, WARM); })();
    // the clock tower and the glazed box before it
    (function () { var n = -DP / 2, h = 2.9; frus(PC, 0, n, h, h, 9.5, 16, SID); four(PC, 0, n, h).forEach(function (f) { on(f, -h, -h + .45, 9.5, 16, .05, RED); on(f, h - .45, h, 9.5, 16, .05, RED); on(f, -3.45, 3.45, 16.32, 16.42, .56, BULB); }); slab(PC, 0, n, 3.45, 15.9, 16.35, CRMD);
      frus(PC, 0, n, 2.75, 1.6, 16.35, 19.7, MET, true); four(PC, 0, n, 2.6).forEach(function (f) { poly(f, [[-1.35, 16.4], [1.35, 16.4], [1.35, 18.7], [0, 19.9], [-1.35, 18.7]], .3, SID); on(f, -1.35, -1.1, 16.4, 18.6, .33, RED); on(f, 1.1, 1.35, 16.4, 18.6, .33, RED); ring(f, 0, 18, .92, 1.06, 0, 6.28319, 12, .35, RED); disc(f, 0, 18, .94, 12, .34, P('#c9c5ba', .35, '#fff2d8'));
          line(f, [0, 18], [.36, 17.55], .13, .38, DK); line(f, [0, 18], [.62, 18.35], .09, .38, DK);
          [-1, 1].forEach(function (s) { quad([[f(s * 1.35, .3), 16.4], [f(s * 1.35, -.9), 16.4], [f(s * 1.35, -.9), 18.7], [f(s * 1.35, .3), 18.7]], SID, [f.d[0] * s, f.d[1] * s, 0]); R.asRoof(function () { quad([[f(s * 1.75, .5), 18.45], [f(0, .5), 20.05], [f(0, -1.3), 20.05], [f(s * 1.75, -1.1), 18.45]], METL, [f.d[0] * s, f.d[1] * s, 1]); }); line(f, [s * 1.75, 18.4], [0, 20], .16, .52, CRM); }); });
      frus(PC, 0, n, 1.6, 1.6, 19.7, 21.7, SID); four(PC, 0, n, 1.6).forEach(function (f) { on(f, -1.2, -.35, 20.1, 21.5, .04, GLASS); on(f, .35, 1.2, 20.1, 21.5, .04, GLASS); on(f, -1.6, 1.6, 19.75, 19.95, .06, RED); on(f, -1.6, 1.6, 21.52, 21.7, .06, RED); on(f, -2.1, 2.1, 21.92, 22.02, .52, BULB); });
      slab(PC, 0, n, 2.1, 21.7, 21.95, CRMD); frus(PC, 0, n, 1.8, 0, 21.95, 26, METL, true); spike(PC, 0, n, 25.9, 27.2);
      var a = 2.35, n0 = -2.6, n1 = n + 2.8, ze = 13.7, zt = 15; poly(PC, [[-a, 9.5], [a, 9.5], [a, ze], [0, zt], [-a, ze]], n0, SID); on(PC, -a, -a + .3, 11, ze, n0 + .04, RED); on(PC, a - .3, a, 11, ze, n0 + .04, RED);
      [-1, 1].forEach(function (s) { var to = [PC.d[0] * s, PC.d[1] * s, 0], f = s > 0 ? front(PC(a, n0)[0], PC(a, n0)[1], -PC.o[0], -PC.o[1]) : front(PC(-a, n1)[0], PC(-a, n1)[1], PC.o[0], PC.o[1]), l = n0 - n1; on(f, 0, l, 8, ze, 0, RED); for (var e = 0; e < 5; e++) on(f, .35 + e * (l - .5) / 5, .1 + (e + 1) * (l - .5) / 5, 11.6, 13.2, .05, GLASS); R.asRoof(function () { quad([[PC(s * (a + .4), n0 + .4), ze - .2], [PC(0, n0 + .4), zt + .1], [PC(0, n1), zt + .1], [PC(s * (a + .4), n1), ze - .2]], METL, [to[0], to[1], 1]); }); line(PC, [s * (a + .4), ze - .2], [0, zt + .1], .18, n0 + .42, CRM); }); })();

    /* ================= the casino halls ================= */
    var TA = [.747, .665], TF = front(-109.6, 56.6, TA[0], TA[1]);   // the hotel tower's direction: u to the north-east from the corner -109.6,56.6; n outward is south-east
    var HZ = 11.5, HALL = [[49.5, -90], [52.4, 33.5], [43.7, 43.6], [50.9, 51.3], [43.7, 59.5], [44.2, 71.1], [41.8, 71.1], [42.3, 82.6], [39.4, 82.6], [39.9, 97], [36, 97], [37, 122.5], [40.3, 122], [40.8, 136], [55.8, 135.5], [56.7, 151.9], [20.1, 154.7], [17.7, 126.4], [12.4, 127.3], [8.5, 122], [8.5, 116.3], [-32, 76.4], [-39.2, 84], TF(58.6, 30.4), TF(2.5, 30.4), [-107.2, 53.7], [-137.6, 29.2], [-114.5, 2.3], [-109.6, .8], [-68.2, -44.4], [-61, -45.5], [-49.6, -59], [-48.9, -66], [-30.6, -86.2], [17.2, -88.9]];
    (function () { var n = HALL.length; for (i = 0; i < n; i++) { var a = HALL[i], b = HALL[(i + 1) % n], f = face(a, b); if (i === 23 || i === 29 || i === 30 || i === 31) { on(f, 0, f.l, 8, HZ, 0, STU); continue; } on(f, 0, f.l, G, HZ, 0, STU); if (f.l < 4) continue; on(f, 0, f.l, G, 1.1, .05, BR); on(f, 0, f.l, HZ - .45, HZ + .02, .3, CRM); on(f, 0, f.l, HZ - .8, HZ - .45, .12, STUD); on(f, 0, f.l, HZ - 1.9, HZ - 1.7, .06, CRMD); }
      lid(HALL, HZ, .9, RF1, CRMD);
      [[-10, 0, 9, 5], [20, -40, 8, 5], [-30, -20, 8, 5], [-60, 20, 9, 5], [10, 40, 9, 5], [-20, 40, 8, 5], [25, 90, 8, 5], [0, -60, 7, 4], [35, 10, 8, 5], [-85, 25, 7, 4], [30, 130, 7, 4], [-45, -45, 7, 4], [25, -70, 6, 4]].forEach(function (p, a) { R.box(p[0], p[1], HZ - .9, p[2], p[3], 1.6 + a % 3 * .3, a % 2 ? 0 : .72, CONC, CRMD); }); })();
    // the cinema block, plain: which part is the cinema is our inference
    (function () { var r = [[43.7, 59.5], [81.8, 57.6], [82.3, 71.5], [85.7, 71.1], [86.2, 86], [90, 86], [92.4, 143.2], [89.5, 143.2], [90.5, 165.8], [72.6, 166.8], [72.2, 151.4], [56.7, 151.9], [55.8, 135.5], [40.8, 136], [40.3, 122], [37, 122.5], [36, 97], [39.9, 97], [39.4, 82.6], [42.3, 82.6], [41.8, 71.1], [44.2, 71.1]], z = 12.4, n = r.length; for (i = 0; i < n; i++) { var f = face(r[i], r[(i + 1) % n]), lo = i > 10; on(f, 0, f.l, lo ? HZ - 1 : G, z, 0, STU); if (lo) continue; on(f, 0, f.l, z - .45, z + .02, .25, CRM); on(f, 0, f.l, G, 1.1, .04, BRKB()); } lid(r, z, .8, RF2, CRMD); })();
    function BRKB() { return STUD; }

    /* the two storey porches on the south walls: tin roof, green posts and rails, tall windows */
    function porch(f, a, b, m) { var d = 3.3, w = (b - a) / m, e; R.asRoof(function () { quad([[f(a - .3, d + .4), 7.1], [f(b + .3, d + .4), 7.1], [f(b + .3, 0), 8.8], [f(a - .3, 0), 8.8]], MET, [f.o[0], f.o[1], 1.5]); }); on(f, a - .3, b + .3, 6.95, 7.12, d + .4, NEON); cap([f(a, 0), f(a, d), f(b, d), f(b, 0)], 4, CONC); cap([f(a, 0), f(a, d), f(b, d), f(b, 0)], 3.75, STUD, true); on(f, a, b, 3.72, 4.05, d + .02, TEAL); on(f, a, b, 4.1, 5, d, RAIL); on(f, a, b, 4.98, 5.1, d + .02, TEAL);
      for (e = 0; e <= m; e++) { on(f, a + e * w - .1, a + e * w + .1, G, 7, d + .04, TEAL); if (e === m) break; var c = a + (e + .5) * w; on(f, c - .95, c + .95, 4.1, 6.4, .06, TEAL); on(f, c - .8, c - .06, 4.2, 6.25, .1, e % 3 ? WARM : GLASS); on(f, c + .06, c + .8, 4.2, 6.25, .1, e % 3 ? WARM : GLASS); on(f, c - .6, c + .6, 1.4, 3, .08, e % 2 ? WARM : GLASS); } }
    porch(face([17.9, -88.95], [49.5, -90]), 1.5, 24, 6); porch(face([-48.9, -66], [-30.6, -86.2]), 3, 24, 5);

    /* ================= the CASINO entrance at the south-west corner ================= */
    (function () { var A = [-68.2, -44.4], B = [-69.1, -53], C = [-58, -66], D = [-48.9, -66], c = [-57.5, -54.5], Q = [A, B, C, D], S = face(B, C), M = S(S.l / 2, -9.2), F = front(M[0], M[1], S.d[0], S.d[1]), e;
      function mix(p, t) { return [p[0] + (c[0] - p[0]) * t, p[1] + (c[1] - p[1]) * t]; }
      function gatebit(f, a, b) { var m = (a + b) / 2, h = (b - a) / 2, t; on(f, a - .75, b + .75, .05, 6, .06, CRM); on(f, a - .5, b + .5, .05, 5.7, .1, RED); on(f, a, b, .05, 5.3, .13, DK); for (t = 0; t < 8; t++) { var x = -1 + t / 4, y = x + .25; poly(f, [[m + x * h, 5.3], [m + y * h, 5.3], [m + y * h, 5 - 1.7 * y * y], [m + x * h, 5 - 1.7 * x * x]], .16, IRON); } }
      for (e = 0; e < 3; e++) { var f = face(Q[e], Q[e + 1]), l = f.l; on(f, 0, l, G, 8, 0, BR); on(f, 0, l, 6.9, 7.3, .1, CRM); on(f, 0, l, 7.3, 8, .16, RED); for (j = 0; j < Math.floor(l / .8); j++) on(f, .2 + j * .8, .6 + j * .8, 6.95, 7.6, .2, CRM); on(f, 0, l, 8.02, 8.12, .78, BULB); if (e === 1) gatebit(f, 3, l - 3); else gatebit(f, l / 2 - 2.6, l / 2 + 2.6); }
      name(S, 'CASINO', 1, S.l * .52, 6.15, 1.75, 11.6, .5, WHITE); on(S, S.l * .52 - 6.3, S.l * .52 + 6.3, 5.95, 8.1, .3, P('#4a1713', .35, '#ff4a28'));
      // the tin roof, the octagon gallery with its rail
      var o = K.offset(K.orient([A, B, C, D, [-47.5, -52], [-56, -43]], true), -.8), g = []; for (e = 0; e < 8; e++) g.push(F(6.3 * Math.cos(e * .7854 + .3927), 6.3 * Math.sin(e * .7854 + .3927)));
      R.asRoof(function () { for (e = 0; e < o.length; e++) { var p = o[e], r = o[(e + 1) % o.length], m = [(p[0] + r[0]) / 2 - c[0], (p[1] + r[1]) / 2 - c[1], 8]; quad([[p, 8], [r, 8], [mix(r, .52), 11.5], [mix(p, .52), 11.5]], METL, m); } });
      R.walls(K.orient(g.map(function (p) { return [M[0] + (p[0] - M[0]) * .82, M[1] + (p[1] - M[1]) * .82]; }), true), 10.5, 12, RED, 0); g = K.orient(g, true); R.walls(g, 12, 12.6, CRM, 0); R.walls(g, 12.22, 12.4, RED, 0); cap(g, 12.6, CONC); cap(g, 12, CRMD, true); R.walls(g, 12.6, 13.6, RAIL, 0);
      // the brick lantern, green roofs, little gallery, cap
      frus(F, 0, 0, 2.9, 2.9, 12.6, 15.6, BR); four(F, 0, 0, 2.9).forEach(function (f) { ring(f, 0, 13.9, .75, 1.15, 0, 3.14159, 6, .06, CRM); poly(f, [[-.75, 12.9], [.75, 12.9], [.75, 13.9], [.4, 14.55], [-.4, 14.55], [-.75, 13.9]], .05, GLASS); on(f, -2.9, 2.9, 15, 15.6, .12, CRM); for (var t = 0; t < 7; t++) on(f, -2.6 + t * .8, -2.2 + t * .8, 14.7, 15.1, .14, CRM); on(f, -3.5, 3.5, 15.85, 15.95, .62, BULB); });
      slab(F, 0, 0, 3.5, 15.6, 15.9, RED); frus(F, 0, 0, 3.35, 1.6, 15.9, 19.2, GRN, true); four(F, 0, 0, 2.7).forEach(function (f) { dorm(f, 16.4, 2.1, 2.5, .3, -1, SID, GRNL, GLASS); }); slab(F, 0, 0, 2.2, 19.2, 19.6, CRMD); frus(F, 0, 0, 2.1, 2.1, 19.6, 20.4, RAIL); frus(F, 0, 0, .95, .95, 19.6, 21, SID); four(F, 0, 0, .95).forEach(function (f) { on(f, -.55, .55, 19.9, 20.8, .03, GLASS); }); slab(F, 0, 0, 1.3, 21, 21.15, RED); frus(F, 0, 0, 1.3, 0, 21.15, 22.6, GRNL, true); spike(F, 0, 0, 22.5, 26);
      // the two slim towers beside it
      [[-69.4, -41.6], [-46.8, -67.2]].forEach(function (p) { var t = front(p[0], p[1], S.d[0], S.d[1]); frus(t, 0, 0, 1.85, 1.85, G, 11.2, BR); four(t, 0, 0, 1.85).forEach(function (f, e) { on(f, -.45, .45, 7.4, 9.6, .05, GLASS); ring(f, 0, 9.6, .42, .75, 0, 3.14159, 5, .06, CRM); on(f, -.8, -.45, 7.2, 9.6, .06, CRM); on(f, .45, .8, 7.2, 9.6, .06, CRM); if (e !== 2) arch(f, 0, .75, 2.4, .05, DK, .4); on(f, -1.85, 1.85, 5.2, 5.5, .1, CRM); on(f, -1.85, 1.85, G, .7, .06, RED); on(f, -2.6, 2.6, 11.72, 11.82, .8, BULB); });
        slab(t, 0, 0, 2.6, 11.2, 11.75, CRMD); frus(t, 0, 0, 2.5, .95, 11.75, 14.9, GRN, true); four(t, 0, 0, 1.95).forEach(function (f) { dorm(f, 12.1, 1.2, 1.8, .25, -.8, SID, GRNL, GLASS); }); slab(t, 0, 0, 1.3, 14.9, 15.1, RED); frus(t, 0, 0, 1.3, 0, 15.1, 16.2, GRNL, true); spike(t, 0, 0, 16.1, 20); }); })();

    /* ================= the west gate house: tin hip roof between two spires (seen at night from the north-west only) ================= */
    (function () { var f = face([-107.2, 53.7], [-137.6, 29.2]), l = f.l, a = 3.4, b = l - 1, d = -19, zr = 16.2, z = 8.8, g = .7; out(f, a, b, G, z, d, .8, STU, CRMD); on(f, a, b, z - .5, z, .95, CRM);
      R.asRoof(function () { quad([[f(a - g, 1.5), z], [f(b + g, 1.5), z], [f(b - 5, d / 2), zr], [f(a + 5, d / 2), zr]], MET, [f.o[0], f.o[1], 1]); quad([[f(a - g, d - g), z], [f(b + g, d - g), z], [f(b - 5, d / 2), zr], [f(a + 5, d / 2), zr]], MET, [-f.o[0], -f.o[1], 1]); quad([[f(a - g, 1.5), z], [f(a - g, d - g), z], [f(a + 5, d / 2), zr]], METL, [-f.d[0], -f.d[1], 1]); quad([[f(b + g, 1.5), z], [f(b + g, d - g), z], [f(b - 5, d / 2), zr]], METL, [f.d[0], f.d[1], 1]); });
      on(f, a - g, b + g, z - .06, z + .06, 1.52, BULB); on(f, a + 5, b - 5, zr - .05, zr + .1, d / 2 + .1, BULB);
      [a, b].forEach(function (u) { frus(f, u, 0, 2.1, 2.1, G, 9, BR); slab(f, u, 0, 2.6, 8.7, 9.1, CRMD); frus(f, u, 0, 2.4, 0, 9.1, 14.6, METL, true); four(f, u, 0, 2.1).forEach(function (w, e) { on(w, -2.6, 2.6, 9.08, 9.18, .52, BULB); if (e === 0) arch(w, 0, 1.1, 4.2, .05, GLASS, .4); }); }); })();

    /* ================= the east entrance: columns, the name, two towers ================= */
    (function () { var f = face([49.95, -70], [51.95, 14]), c = 36, h = 11.5, n = 2.6, u; on(f, c - h, c + h, 6, 8.1, n, SID); on(f, c - h, c + h, 6, 6.35, n + .1, RED); on(f, c - h, c + h, 7.9, 8.2, n + .12, RED); on(f, c - h, c + h, 8.2, 8.75, n + .35, CRM); on(f, c - h, c + h, 8.75, 11.8, n, STU); on(f, c - h, c + h, 11.8, 12.3, n + .45, CRM); on(f, c - h, c + h, 12.3, 12.4, n + .5, BULB); on(f, c - h, c + h, 8.75, 8.83, n + .4, BULB);
      cap([f(c - h, 0), f(c - h, n), f(c + h, n), f(c + h, 0)], 6, SID, true); R.asRoof(function () { quad([[f(c - h, n + .5), 12.35], [f(c + h, n + .5), 12.35], [f(c + h, -1.5), 14.4], [f(c - h, -1.5), 14.4]], MET, [f.o[0], f.o[1], 1]); quad([[f(c - h, -5.5), 12.35], [f(c + h, -5.5), 12.35], [f(c + h, -1.5), 14.4], [f(c - h, -1.5), 14.4]], MET, [-f.o[0], -f.o[1], 1]); });
      on(f, c - 6.8, c + 6.8, .05, 5, .1, GLASS); on(f, c - 6.8, c + 6.8, 2.5, 2.64, .14, GOLD); [-7.2, -3.6, 0, 3.6, 7.2].forEach(function (e) { var p = f(c + e, n - .55); R.lathe(p[0], p[1], [[.5, G], [.48, 5.4], [.62, 5.5], [.62, 6]], 8, CRM); });
      [-1, 1].forEach(function (s) { var a = s > 0 ? 7.9 : -11.5; on(f, c + a, c + a + 3.6, G, 6, n - .05, BR); arch(f, c + a + 1.8, 1.05, 3, n, DK, .35); });
      on(f, c - 8.6, c + 8.6, 8.95, 11.6, n + .05, P('#5a1b16', .3, '#ff4a28')); name(f, 'BOULDER STATION', .83, c, 9.3, 1.95, 16, n + .35, WHITE); name(f, 'CASINO', 1, c, 6.6, 1.05, 6.2, n + .25, PINK);
      [c - 13.9, c + 13.9].forEach(function (u) { var t = 2.4, m = 1; frus(f, u, m, t, t, G, 17.4, SID); four(f, u, m, t).forEach(function (w, e) { on(w, -t, t, 10.4, 10.9, .3, CRM); on(w, -t, t, 5.6, 6, .2, RED); on(w, -t, t, 16.7, 17.4, .3, RED); if (e % 2 === 0) { arch(w, 0, .9, 13.2, .05, SID, .3); poly(w, [[-.85, 11.8], [.85, 11.8], [.85, 13.2], [.45, 14], [-.45, 14], [-.85, 13.2]], .08, GLASS); poly(w, [[-.8, 6.8], [.8, 6.8], [.8, 8.6], [.4, 9.3], [-.4, 9.3], [-.8, 8.6]], .06, GLASS); } on(w, -3.2, 3.2, 17.75, 17.85, .82, BULB); });
        slab(f, u, m, 3.2, 17.4, 17.8, CRMD); frus(f, u, m, 3.1, 1.3, 17.8, 20.6, GRN, true); four(f, u, m, 2.4).forEach(function (w) { dorm(w, 18, 1.8, 2, .3, -1, SID, GRNL, GLASS); }); frus(f, u, m, 1.05, 1.05, 20.6, 21.4, SID); slab(f, u, m, 1.7, 21.4, 21.55, RED); frus(f, u, m, 1.65, 0, 21.55, 24.4, GRNL, true); spike(f, u, m, 24.3, 27.5); }); })();

    /* ================= the hotel tower: 15 floors, 56 m long, 17.5 m deep ================= */
    ZM = ZT; (function () { var s0 = 2.5, s1 = 58.6, d0 = -13, zt = 47, seed = 7, f = front(TF(s0, 0)[0], TF(s0, 0)[1], TA[0], TA[1]), L = s1 - s0, D = 17.5; // f: the south-east side is n = 30.6, the north-west side n = 13
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      var N = [f(0, 13.1), f(L, 13.1), f(L, 30.6), f(0, 30.6)], SE = front(N[3][0], N[3][1], TA[0], TA[1]), NW = front(N[1][0], N[1][1], -TA[0], -TA[1]), NE = face(N[2], N[1]), SW = face(N[0], N[3]);
      lid(N, zt, .4, RF3, CRMD); [[12, 21.8, 8, 4], [26, 21.8, 5, 4], [36, 21.8, 7, 5]].forEach(function (p) { var c = f(p[0], p[1]); R.box(c[0], c[1], ZM(zt) - .4, p[2], p[3], 2.6, Math.atan2(TA[1], TA[0]), CONC, CRMD); });
      [[SE, 0], [NW, 1]].forEach(function (E) { var w = E[0], u = function (s) { return E[1] ? L - s : s; }, sp = function (a, b, z0, z1, n, L) { var x = u(a), y = u(b); on(w, Math.min(x, y), Math.max(x, y), z0, z1, n, L); }, b, r;
        on(w, 0, L, G, zt, 0, TW);
        // pilasters and seven rows of windows, each two floors high; the top row round headed
        for (b = 0; b <= 12; b++) sp(.65 + b * 3.75, 1.55 + b * 3.75 - .1, 6.2, 45, .22, TWP);
        for (b = 0; b < 12; b++) { var c = u(2.95 + b * 3.75), h = .88; for (r = E[1] ? 0 : 1; r < 7; r++) { var z0 = 6.3 + r * 5.5, z1 = z0 + 4.2, a = 0; if (r === 6) { poly(w, [[c - h, z0], [c + h, z0], [c + h, z1], [c + h * .7, z1 + .62], [c, z1 + .88], [c - h * .7, z1 + .62], [c - h, z1]], .1, PANE); } else on(w, c - h, c + h, z0, z1, .1, b + r & 1 ? PANE : PANE2);
            on(w, c - h, c + h, z0 + 1.95, z0 + 2.2, .14, BANDD); if (rnd() < .24) { a = rnd() < .5 ? 0 : 2.2; on(w, c - h + .08, c + h - .08, z0 + a + .15, z0 + a + 1.8, .15, WARM); } if (r) on(w, c - h, c + h, z0 - 1.15, z0 - .15, .08, TWE); } }
        // the end bay with its tall window
        sp(45.8, L, 6, 45, .12, TWE); sp(50.1, 51.9, 9, 44.4, .18, PANE2); sp(L - .8, L, 6, 45, .3, CRM);
        // the red band with the name, its cornice with small blocks and lamps
        sp(-.3, 45.2, 45, 46.1, .5, BANDD); for (b = 0; b < 30; b++) sp(.6 + b * 1.48, 1.25 + b * 1.48, 45.15, 45.75, .6, CRM); sp(-.3, 45.2, 46.1, 50.3, .45, BAND); strip(E[1] ? [w(u(45.2), .45), w(u(45.2), -.4)].reverse() : [w(45.2, .45), w(45.2, -.4)], 47, 50.3, BANDD); on(w, u(45.2) < u(0) ? u(45.2) : u(-.3), u(45.2) < u(0) ? u(-.3) : u(45.2), 50.3, 50.5, .6, BULB); on(w, u(45.2) < u(0) ? u(45.2) : u(-.3), u(45.2) < u(0) ? u(-.3) : u(45.2), 46, 46.16, .62, BULB);
        var bk = back(w, u(22.45), -.45); on(bk, -22.7, 22.7, 46.6, 50.5, 0, BANDD); cap([w(u(-.3), .45), w(u(-.3), -.45), w(u(45.2), -.45), w(u(45.2), .45)], 50.4, CRMD);
        name(w, 'BOULDER STATION', .83, u(23), 46.65, 3.15, 36.8, .95, WHITE);
        // the end bay's cornice, steep roof and round headed window
        sp(45.2, L + .4, 45, 47, .5, BANDD); sp(45.2, L + .4, 46.9, 47.05, .55, BULB); R.asRoof(function () { quad([[w(u(45.4), .3), 47], [w(u(L), .3), 47], [w(u(L - 2), -1.9), 51.6], [w(u(47), -1.9), 51.6]], METL, [w.o[0], w.o[1], 1]); }); (function () { var c = u(51); poly(w, [[c - 1.25, 47], [c + 1.25, 47], [c + 1.25, 49.8], [c + .85, 50.7], [c, 51.1], [c - .85, 50.7], [c - 1.25, 49.8]], .45, CRM); poly(w, [[c - .9, 47.3], [c + .9, 47.3], [c + .9, 49.7], [c + .55, 50.4], [c, 50.7], [c - .55, 50.4], [c - .9, 49.7]], .5, PANE); })();
        // the small square turrets with their blue slate points
        [.4, 45.5, L - .1].forEach(function (s) { var a = u(s); frus(w, a, .3, 1.15, 1.15, 44.6, 51, BANDD); frus(w, a, .3, .3, 1.15, 43.4, 44.6, CRMD); slab(w, a, .3, 1.35, 50.9, 51.15, CRMD); frus(w, a, .3, 1.3, 0, 51.15, 54.6, SLATE, true); }); });
      // the two narrow ends: a plain face with one dark slit, corner stones, a steep roof over the middle
      [NE, SW].forEach(function (w, e) { on(w, 0, D, G, zt, 0, TWE); on(w, D / 2 - .6, D / 2 + .6, 7, 45, .06, PANE2); on(w, 0, .8, 6, 45, .1, CRM); on(w, D - .8, D, 6, 45, .1, CRM); on(w, -.2, D + .2, 45, 47, .5, BANDD); R.asRoof(function () { quad([[w(1, .3), 47], [w(D - 1, .3), 47], [w(D - 2.6, -2), 51.4], [w(2.6, -2), 51.4]], METL, [w.o[0], w.o[1], 1]); }); });
      R.asRoof(function () { var a = 46.9, b = L - 2, n0 = 15, n1 = 28.7; cap([f(a, n0), f(b, n0), f(b, n1), f(a, n1)], 51.5, RF2); }); strip([f(46.9, 28.7), f(46.9, 15)], 46.6, 51.5, METL); cap([f(2, 15.6), f(5.5, 15.6), f(5.5, 28), f(2, 28)], 51.4, RF2); strip([f(5.5, 15.6), f(5.5, 28)], 46.6, 51.4, METL);
      (function () { var p = f(48.5, 22); R.pipe([p[0], p[1], 47], [p[0], p[1], 57.5], .12, PST, { seg: 5 }); })();
      // the end bay stands free on this side (picture of 2009): a rose base with a cornice, the green outside stair up to the wing's roof
      on(NW, 0, L - 44.2, G, 5.6, .1, STU); on(NW, 0, L - 44.2, 5.45, 5.8, .3, CRM); on(NW, 0, L - 44.2, 4.2, 4.4, .16, CRM); on(NE, 0, D, G, 5.6, .1, STU); on(NE, 0, D, 5.45, 5.8, .3, CRM);
      ZM = ZI; quad([[NW(3.2, 1.3), 0], [NW(L - 44.4, 1.3), 5.5], [NW(L - 44.4, 1.3), 6.5], [NW(3.2, 1.3), 1]], GRN, NW.o); quad([[NW(3.2, 1.3), 1], [NW(L - 44.4, 1.3), 6.5], [NW(L - 44.4, .2), 6.5], [NW(3.2, .2), 1]], GRNL, [NW.o[0], NW.o[1], 2]);
      // the low wing between the tower and the car park, as far as the end bay: a long dark opening behind a low wall, a green gate
      var lw = [TF(0, 0), TF(46.7, 0), TF(46.7, 13.1), TF(0, 13.1)], a, w = front(lw[1][0], lw[1][1], -TA[0], -TA[1]); on(w, 0, 46.7, G, 6, 0, STU); on(w, -.3, 46.7, 5.6, 6, .3, CRM); on(w, 0, 46.7, 4.2, 4.4, .12, CRM); on(w, 8.2, 33.4, 2.15, 3.75, .06, DK); on(w, 24.3, 25.2, 2.1, 3.8, .12, STU); on(w, 2, 8, G, 2.3, .08, GRN); a = face(lw[2], lw[1]); on(a, 0, a.l, G, 6, 0, STU); on(a, 0, a.l, 5.6, 6, .3, CRM); on(a, 0, a.l, 4.2, 4.4, .12, CRM); a = face(lw[0], lw[3]); on(a, 0, a.l, G, 6, 0, STU); lid(lw, 6, .5, RF1, CRMD); })();

    /* ================= the road sign, two sided, square to the highway ================= */
    (function () { var a = front(-116, -85, .7071, .7071), b = back(a, 0, 0), T2 = 1.25, u, z, S = function (f) { return f; };
      // legs, the open steel frame under the screen, posts
      [-11.6, 0, 11.6].forEach(function (u) { frus(a, u, 0, 1.3, 1.3, G, 4.6, WHP); frus(a, u, 0, 1, 1, 4.6, 12, DK); [2.2, 3.9].forEach(function (z) { slab(a, u, 0, 1.45, z, z + .3, WHP); }); });
      [a, b].forEach(function (f) { [4.7, 7.1, 9.5].forEach(function (z) { on(f, -13, 13, z, z + .16, .95, PST); }); for (var x = -6; x <= 6; x++) if (x % 3) line(f, [x * 2.1, 4.7], [x * 2.1, 11.6], .13, .9, PST); });
      [-12.6, 12.6].forEach(function (u) { out(a, u - .75, u + .75, 4.8, 11.3, -T2, T2, DK); on(b, -u - .75, -u + .75, 4.8, 11.3, T2, DK); });
      [-11, 11].forEach(function (u) { frus(a, u, 0, 1.3, 1.3, 23, 31, WHP); slab(a, u, 0, 1.5, 25.6, 25.95, WHP); });
      out(a, -13.3, 13.3, 11.6, 23.4, -T2, T2, TEAL, CRMD); on(b, -13.3, 13.3, 11.6, 23.4, T2, TEAL);
      function edge(p, L) { var e, n = p.length; for (e = 0; e < n; e++) { var c = p[e], d = p[(e + 1) % n]; quad([[a(c[0], -T2), c[1]], [a(c[0], T2), c[1]], [a(d[0], T2), d[1]], [a(d[0], -T2), d[1]]], L, [a.d[0] * (d[1] - c[1]), a.d[1] * (d[1] - c[1]), -(d[0] - c[0])]); } }
      var BD = [[-17.2, 31.6], [17.2, 31.6], [18, 32.3], [18, 35.8], [17.2, 36.5], [-17.2, 36.5], [-18, 35.8], [-18, 32.3]], ST = [[-13.6, 28.8], [13.6, 28.8], [15.1, 30.2], [13.6, 31.6], [-13.6, 31.6], [-15.1, 30.2]], TOP = [[-5.1, 36.4], [5.1, 36.4], [5.1, 39.2], [4.3, 39.2], [4.9, 40.8], [4, 42.6], [-4, 42.6], [-4.9, 40.8], [-4.3, 39.2], [-5.1, 39.2]], FAN = [[0, 23.1], [6.8, 27.1], [5.1, 28.9], [-5.1, 28.9], [-6.8, 27.1]];
      edge(BD, TEAL); edge(ST, TEAL); edge(TOP, TEAL); edge(FAN, TEAL);
      [a, b].forEach(function (f) { var n = T2, e, m, t;
        on(f, -13.1, 13.1, 11.8, 23.2, n + .04, SCR); on(f, -10.6, 10.6, 12.1, 22.9, n + .08, P('#08090c', .01)); on(f, -13.3, 13.3, 23.2, 23.42, n + .1, GOLD); on(f, -13.3, 13.3, 11.6, 11.8, n + .1, GOLD); [-1, 1].forEach(function (s) { [12.35, 10.95].forEach(function (x) { on(f, s * x - .09, s * x + .09, 12.3, 22.7, n + .1, GOLD); }); ring(f, s * 11.65, 17.5, .42, .62, 0, 6.28319, 8, n + .1, GOLD); });
        on(f, -9.7, 9.7, 23.9, 24.15, .9, WHP); on(f, -9.7, 9.7, 25.2, 25.45, .9, WHP); on(f, -9.7, 9.7, 24.15, 25.2, .85, KEY); for (e = -6; e < 6; e++) line(f, [e * 1.6, e & 1 ? 24.1 : 25.2], [e * 1.6 + 1.6, e & 1 ? 25.2 : 24.1], .22, .92, WHP);
        // the locomotive lamp shape behind the name: a dark teal shield edged in gold
        poly(f, [[-5.1, 36.4], [5.1, 36.4], [5.1, 39.2], [-5.1, 39.2]], n, KEY); poly(f, [[-4.3, 39.2], [4.3, 39.2], [4.9, 40.8], [4, 42.6], [-4, 42.6], [-4.9, 40.8]], n, KEY); poly(f, FAN, n, KEY);
        function rim(p, w) { for (e = 0; e < p.length; e++) line(f, p[e], p[(e + 1) % p.length], w, n + .06, GOLD); } rim(TOP, .28); rim(FAN, .28); line(f, [-4.8, 41.1], [4.8, 41.1], .2, n + .06, GOLD); ring(f, 0, 32.6, 5.75, 6, .75, 2.39, 8, n + .06, GOLD); ring(f, 0, 38.5, .95, 1.15, 0, 3.14159, 5, n + .06, GOLD); ring(f, 0, 32.6, 5.4, 5.7, 4.05, 5.38, 6, n + .06, GOLD);
        for (e = -4; e <= 4; e++) { m = e * .155; t = 5.7; line(f, [t * Math.sin(m), 32.6 - t * Math.cos(m)], [e * 1.45, 23.4 + Math.abs(e) * .86], .2, n + .06, GOLD); }
        poly(f, BD, n + .5, MAR); poly(f, ST, n + .5, MAR); (function () { var p = BD; for (e = 0; e < p.length; e++) line(f, p[e], p[(e + 1) % p.length], .26, n + .54, BULB); p = ST; for (e = 0; e < p.length; e++) if (e !== 3) line(f, p[e], p[(e + 1) % p.length], .22, n + .54, BULB); })();
        [BD, ST].forEach(function (p, e) { var z0 = p[0][1], z1 = e ? 31.6 : 36.5, h = e ? 13.6 : 17.2; quad([[f(-h, n), z1], [f(h, n), z1], [f(h, n + .5), z1], [f(-h, n + .5), z1]], TEAL, [0, 0, 1]); });
        name(f, 'BOULDER STATION', .83, 0, 32.4, 3.45, 33.2, n + .85, WHITE); name(f, 'HOTEL.CASINO', 1, 0, 29.3, 1.8, 25.4, n + .85, WHITE); }); })();

    var res = R.finish();
    /* the map's own blocks under all this: the hall, the entrance hall, the block it takes for the tower, the wings at the north-west */
    res.masks = [HALL.concat([]), [[-31.5, -85], [18.5, -88], [17.2, -117.5], [-31.5, -115]], [TF(-1, -1), TF(59.6, -1), TF(59.6, 32), TF(-1, 32)], [[43.7, 59.5], [82.5, 57.6], [92.4, 86], [92.4, 143.2], [90.5, 166.5], [72.2, 167], [40, 150], [36, 97]], [[-46, 72], [-31, 77], [-41, 87]]];
    res.plants = [[[-140, 30], [-112, -2], [-71, -45], [-72, -56], [-60, -70], [-48, -70], [-37, -87], [-35, -119], [20, -121], [22, -95], [54, -94], [58, -60], [57, 36], [57, 55], [86, 54], [96, 86], [97, 168], [18, 159], [5, 122], [-32, 81], [-62, 101], [-114, 58]], [[-106, -98], [-126, -72], [-129, -76], [-110, -101]].map(function (p) { return p; })];
    return res;
  }
});
})();
