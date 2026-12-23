/* Huntridge Theater Renovation (id 1486), Tourism, Planned. Rebuilt 2026-12-23 on the true outlines (step 2).
   Sources, every measurement and what is assumed: models/notes-1486.md.
   - What it will look like: the renovation's own two drawings (_photos/1486/hero.jpg from the air, gallery-1.jpg from the street).
   - Where it stands: open map data, the ring of the theatre (-6.5..45.6, -13.9..18.8) and of the corner building (-28.7..-6.5, -7.2..21.7).
   - How big: a photograph of 7 April 2023 with a published camera place (Wikimedia Commons, CC BY 4.0), fitted to those rings within about
     5 pixels of 1,280; both drawings then fall on the same plan and heights.
   Metres from the map point, x east, y north. Charleston Boulevard is to the north, Maryland Parkway to the west. */
(function () {
'use strict';
VDMModels.define('1486', {
  name: 'Huntridge Theater Renovation',
  archetype: 'renovation with a new corner building',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'The whole place as the renovation\'s own drawings show it, on its true outlines: the theatre with its long arched metal roof, the plain stage block with the round emblem, the white ' +
    'street wings, the fluted tower with HUNTRIDGE facing west, the curved canopy; and the corner building with wood and glass on the street and a roof terrace under a thin white roof. ' +
    'Measured by us, not published: on a photograph of 7 April 2023 the tower is 17.7 m to the top of its wall and 19.9 m with the name box, the stage block 14.7 m, the crown of the arched roof 10 m; ' +
    'in the drawings the corner building is 7.5 m to its walls and 8.7 m to the floating roof. Assumed: the back and east sides (in no picture), the depth of the tower, the east end of the street wing, ' +
    'the furniture on the terrace, the number of parking stalls, the line round the property. No tenant is named; the drawn portrait on the corner and the marquee\'s words are left off (too small to read on the map). The owner\'s newer drawings show another version of the corner building ' +
    '(rounded, dark tile, a planted edge). Planned: a dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1dc', material: { stone: '#e2ded6', glass: '#33485a', coat: .25, light: '#ffe0b0' } });
    var PI = Math.PI, i, j, s;
    var WHITE = R.L.paint('#cbc8c1', .01), WHITE2 = R.L.paint('#bdbab3', .01), SIDING = R.L.timber('#c0beb9'), GROOVE = R.L.timber('#c8c5be', true), GREY = R.L.timber('#a2a4aa'), GREYD = R.L.paint('#8b8d93', .01),
      TRIM = R.L.paint('#39393d', .01), BAND = R.L.paint('#3a332e', .01), RIB = R.L.paint('#231f1c', .01), WOOD = R.L.timber('#a8703c'), WOODU = R.L.timber('#b07a46', true), SOFFIT = R.L.light('#d99a58', .34),
      ROOFW = R.L.roof(.24), ROOFP = R.L.paint('#aba9a4', .01), METAL = R.L.shell('#39434f', .02, 40), SEAM = R.L.paint('#252c35', .01), DARK = R.L.paint('#141416', .01), CONC = R.L.concrete(.01, '#a9a59c'),
      PANE = R.facade('glass', { H: 5, lit: .85, albedo: '#3a4a50', coat: .15, light: '#ffdca4' }), LAMP = R.L.light('#ffe6bc', 1.5), NEON = R.L.light('#a8dcff', 1.35), PINK = R.L.light('#ffc4e6', 1.1),
      LETTER = R.L.light('#fffaf0', .8), GREEN = R.L.leaf('#4c6a38', .08), GREEN2 = R.L.leaf('#6b7f4a', .08), BOXP = R.L.paint('#4a423c', .01);

    /* ---- helpers: a wall seen from outside, s from its first corner, o = metres out from it ---- */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, 0, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, first) { R.walls(first ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, 0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function ring(p) { return K.orient(p, true); }
    /* a flat-roofed block: walls, dark coping, roof a little below it */
    function block(p, y0, y1, Lw, Lr, cop) { var r = ring(p), n = K.offset(r, .3), o = K.offset(r, -.06); R.walls(r, y0, y1, Lw); if (cop !== false) { R.walls(o, y1 - .22, y1 + .04, TRIM); R.cap(o, [n.slice().reverse()], y1 + .04, TRIM); } else R.cap(r, [n.slice().reverse()], y1, Lw); R.walls(n.slice().reverse(), y1 - .4, y1 + .04, WHITE2); R.cap(n, [], y1 - .4, Lr || ROOFW); return r; }
    /* a thin floating plate with a lit wood underside */
    function plate(p, y0, y1) { var r = ring(p); R.walls(r, y0, y1, WHITE); R.cap(r, [], y1, ROOFP); R.cap(r, [], y0, SOFFIT, true); }
    /* tall narrow capitals drawn as strokes: x 0..1 of the letter's width, y 0..1 of its height */
    var A5 = function (cx, cy, rx, ry, a0, a1, n) { var o = []; for (var k = 0; k <= n; k++) { var a = (a0 + (a1 - a0) * k / n) * PI / 180; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return o; };
    var FONT = { H: [.86, [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .4], [1, .4]]], U: [.86, [[0, 1]].concat(A5(.5, .26, .5, .26, 180, 360, 6), [[1, 1]])], N: [.92, [[0, 0], [0, 1], [1, 0], [1, 1]]], T: [.8, [[-.06, 1], [1.06, 1]], [[.5, 0], [.5, 1]]],
      R: [.84, [[0, 0], [0, 1], [.5, 1]].concat(A5(.55, .73, .45, .27, 80, -90, 5), [[0, .46]]), [[.45, .46], [1, 0]]], I: [0, [[0, 0], [0, 1]]], D: [.92, [[0, 0], [0, 1], [.35, 1]].concat(A5(.4, .5, .6, .5, 75, -75, 7), [[.35, 0], [0, 0]])],
      G: [.92, A5(.5, .5, .5, .5, 50, 330, 9).concat([[1, .42], [.55, .42]])], E: [.72, [[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .5], [.86, .5]]], W: [1.15, [[0, 1], [.24, 0], [.5, .8], [.76, 0], [1, 1]]], L: [.72, [[0, 1], [0, 0], [1, 0]]], C: [.88, A5(.5, .5, .5, .5, 50, 310, 9)],
      O: [.95, A5(.5, .5, .5, .5, 0, 360, 10)], M: [1.1, [[0, 0], [.08, 1], [.5, .2], [.92, 1], [1, 0]]], B: [.8, [[0, 0], [0, 1], [.6, 1], [.9, .78], [.6, .53], [0, .53]], [[.6, .53], [1, .27], [.65, 0], [0, 0]]], A: [.9, [[0, 0], [.5, 1], [1, 0]], [[.2, .34], [.8, .34]]],
      K: [.86, [[0, 0], [0, 1]], [[1, 1], [0, .42]], [[.32, .6], [1, 0]]], '!': [0, [[0, .46], [0, 1.05]], [[0, 0], [0, .06]]], ' ': [.5] };
    function words(str, w, h, t, put) { var tot = 0, gap = .74, u; str.split('').forEach(function (c, k) { tot += FONT[c][0] + (k ? gap : 0); }); u = w / tot; var x = 0;
      str.split('').forEach(function (c) { var F = FONT[c], cw = F[0] * u; F.slice(1).forEach(function (run) { for (var k = 0; k + 1 < run.length; k++) { var a = [x + run[k][0] * cw, t / 2 + run[k][1] * (h - t)], b = [x + run[k + 1][0] * cw, t / 2 + run[k + 1][1] * (h - t)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .01) continue;
        var dx = (b[0] - a[0]) / l * t / 2, dy = (b[1] - a[1]) / l * t / 2, e = run.length > 5 && l < h * .5 ? .35 : 1; put([[a[0] - dx * e + dy, a[1] - dy * e - dx], [b[0] + dx * e + dy, b[1] + dy * e - dx], [b[0] + dx * e - dy, b[1] + dy * e + dx], [a[0] - dx * e - dy, a[1] - dy * e + dx]]); } }); x += cw + gap * u; }); }
    function disc(f, s, y, r, o, n, L) { var p = []; for (var k = 0; k < n; k++) { var a = k / n * 2 * PI; p.push([f.at(s + r * Math.cos(a), o), y + r * Math.sin(a)]); } R.facePoly(p, L, { toward: f.n }); }
    function hoop(f, s, y, r0, r1, o, n, L) { for (var k = 0; k < n; k++) { var a = k / n * 2 * PI, b = (k + 1) / n * 2 * PI; R.facePoly([[f.at(s + r0 * Math.cos(a), o), y + r0 * Math.sin(a)], [f.at(s + r1 * Math.cos(a), o), y + r1 * Math.sin(a)], [f.at(s + r1 * Math.cos(b), o), y + r1 * Math.sin(b)], [f.at(s + r0 * Math.cos(b), o), y + r0 * Math.sin(b)]], L, { toward: f.n }); } }
    function strip(f, s0, y0, s1, y1, t, o, L) { var l = Math.hypot(s1 - s0, y1 - y0), dx = -(y1 - y0) / l * t / 2, dy = (s1 - s0) / l * t / 2; R.facePoly([[f.at(s0 + dx, o), y0 + dy], [f.at(s0 - dx, o), y0 - dy], [f.at(s1 - dx, o), y1 - dy], [f.at(s1 + dx, o), y1 + dy]], L, { toward: f.n }); }
    /* glass doors or a window in a dark frame: n leaves, a transom */
    function glazing(f, s0, s1, o, y0, y1, n, tr) { flat(f, s0, s1, o, y0, y1, PANE); for (var k = 0; k <= n; k++) { var q = s0 + (s1 - s0) * k / n; bar(f, q - .06, q + .06, o, o + .1, y0, y1, DARK); } bar(f, s0 - .06, s1 + .06, o, o + .1, y1 - .12, y1 + .02, DARK, true); if (tr) bar(f, s0, s1, o, o + .08, tr - .05, tr + .05, DARK, true); }
    /* small spiky desert plants */
    function agave(x, y, y0, r) { for (var k = 0; k < 7; k++) { var a = k / 7 * 2 * PI + R.rand(), c = Math.cos(a), d = Math.sin(a), w = r * .13, h = r * (.7 + .5 * R.rand()); R.facePoly([[[x - d * w, y + c * w], y0], [[x + d * w, y - c * w], y0], [[x + c * r, y + d * r], y0 + h]], k % 2 ? GREEN : GREEN2, { toward: [-c * .4, -d * .4, 1] }); R.facePoly([[[x - d * w, y + c * w], y0], [[x + d * w, y - c * w], y0], [[x + c * r, y + d * r], y0 + h]], GREEN, { toward: [c * .4, d * .4, -1] }); } }
    /* a small open street tree: a leaning trunk and a loose crown of a few leaf clumps */
    function tree(x, y, y0, h) { R.member([x, y, y0], [x + .15, y - .1, y0 + h * .62], .13, .13, R.L.paint('#5a4836', .01)); for (var k = 0; k < 6; k++) { var a = k * 1.05 + R.rand(), d = k ? h * (.16 + .1 * R.rand()) : 0, r = h * (.15 + .07 * R.rand()), z = y0 + h * (k ? .58 + .22 * R.rand() : .8), cx = x + d * Math.cos(a), cy = y + d * Math.sin(a); R.lathe(cx, cy, [[r * .2, z - r * .5], [r, z], [r * .75, z + r * .55], [.03, z + r * .85]], 6, k % 2 ? GREEN : GREEN2, R.rand() * 6); } }
    function planter(x0, x1, y0, y1, z, h) { R.box((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, h, 0, BOXP, R.L.leaf('#3f5a30', .04)); var L = Math.max(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 1.15)); for (var k = 0; k < n; k++) { var t = (k + .5) / n; agave(x1 - x0 > y1 - y0 ? x0 + L * t : (x0 + x1) / 2, x1 - x0 > y1 - y0 ? (y0 + y1) / 2 : y0 + L * t, z + h, .55 + .25 * R.rand()); } }

    /* ================= the theatre: hall, arched roof, stage block ================= */
    var HN = 14, HS = -6.2, HX0 = .9, HX1 = 38, ZH = 8.1, YC = 1.85, HALF = 7.9, RISE = 1.95;
    block([[HX0, HS], [HX1, HS], [HX1, HN], [HX0, HN]], 0, ZH, GREY, ROOFP);
    var rad = (HALF * HALF + RISE * RISE) / (2 * RISE), a0 = Math.asin(HALF / rad), zc = ZH - .25 + RISE - rad;
    function arc(t, d) { var a = -a0 + 2 * a0 * t; return [YC - (rad + (d || 0)) * Math.sin(a), zc + (rad + (d || 0)) * Math.cos(a)]; }
    R.surface(function (u, t) { var q = arc(t); return [HX0 + .9 + (HX1 - HX0 - .9) * u, q[0], q[1]]; }, 6, 18, METAL, { from: [20, YC, 0], roof: true });
    R.asRoof(function () { for (i = 0; i <= 26; i++) { var x = HX0 + 1 + i * (HX1 - HX0 - 1.4) / 26; for (j = 0; j < 10; j++) { var p = arc(j / 10, .05), q = arc((j + 1) / 10, .05); R.member([x, p[0], p[1]], [x, q[0], q[1]], .12, .16, SEAM); } } });
    var lun = [], hw = face([HX0 + .9, HN], [HX0 + .9, HS]); for (j = 0; j <= 16; j++) { var q0 = arc(j / 16); lun.push([[HX0 + .88, q0[0]], q0[1]]); } R.facePoly(lun, WHITE, { toward: [-1, 0, 0] });   // the white arched end toward the parkway
    for (j = 0; j < 16; j++) { var e0 = arc(j / 16, .06), e1 = arc((j + 1) / 16, .06); R.member([HX0 + .8, e0[0], e0[1]], [HX0 + .8, e1[0], e1[1]], .3, .22, TRIM); }
    [[HN - 4.35, 1], [HS + .35, -1]].forEach(function (g) { R.box((HX0 + HX1) / 2 + .4, g[0], ZH - .4, HX1 - HX0 - 1, .25, .3, 0, WHITE, WHITE); });

    var SX0 = 38, SX1 = 46, SN = 9.6;
    block([[SX0, HS], [SX1, HS], [SX1, SN - .5], [SX0, SN - .5]], 0, 13.5, GREY);
    block([[27.3, -13.9], [45.6, -13.9], [45.6, HS], [27.3, HS]], 0, 5, WHITE2);                               // the low back rooms of the outline: in no picture
    var fin = face([SX1, SN], [SX0, SN]); R.box((SX0 + SX1) / 2, SN - .3, 0, SX1 - SX0, .6, 14.7, 0, WHITE2, TRIM);
    for (i = 0; i <= 8; i++) strip(fin, i, 4.9, i, 14.6, .05, .02, GREYD);
    disc(fin, 4.2, 11.75, 2.78, .06, 32, WHITE); disc(fin, 4.2, 11.75, 2.66, .09, 32, DARK); hoop(fin, 4.2, 11.75, 1.68, 1.9, .12, 28, WHITE);                             // the round emblem
    strip(fin, 3.45, 10.1, 3.45, 13.4, .2, .13, WHITE); strip(fin, 4.95, 10.1, 4.95, 13.4, .2, .13, WHITE); strip(fin, 3.45, 10.85, 4.95, 10.85, .2, .13, WHITE); disc(fin, 3.85, 12.75, .2, .13, 10, WHITE);

    /* ================= the white wings on Charleston ================= */
    var N1 = 18.8;
    block([[6, HN - .1], [23, HN - .1], [23, N1], [6, N1]], 0, 7.1, WHITE);
    var nf = face([23, N1], [6, N1]); flat(nf, 4, 16.8, .03, 3.5, 6.75, GROOVE);
    // the block with the balcony: rounded white slab over a recess in wood, a round lamp, a rail
    var bf = face([30.6, 20], [22.6, 20]);
    R.walls(ring([[22.6, HN], [30.6, HN], [30.6, 18.4], [22.6, 18.4]]), 0, 6.3, WHITE); R.cap(ring([[22.6, HN], [30.6, HN], [30.6, 18.4], [22.6, 18.4]]), [], 6.3, ROOFP);
    bar(bf, -.15, 8.15, -1.6, .15, 5.75, 6.35, WHITE, true); bar(bf, 0, .8, -1.6, 0, 0, 5.75, WHITE); bar(bf, 7.7, 8, -1.6, 0, 0, 3.6, WHITE); bar(bf, 0, 8, -1.6, .1, 3.1, 3.55, WHITE, true);
    flat(bf, .8, 5.1, -1.56, 3.55, 5.75, WOOD); glazing(bf, 5.4, 7.2, -1.54, 3.55, 5.5, 2); disc(bf, 2.4, 5, .5, -1.3, 16, LAMP);
    for (i = 0; i < 4; i++) bar(bf, 3.4, 8, -.02, .03, 3.75 + i * .24, 3.79 + i * .24, DARK); for (i = 0; i < 4; i++) bar(bf, 3.4 + i * 1.5, 3.46 + i * 1.5, -.02, .04, 3.55, 4.55, DARK);
    flat(bf, .8, 4.8, -1.4, 0, 3.1, WOOD); glazing(bf, 5.1, 7.4, -1.4, .1, 2.6, 2, 2.1);
    // the long low wing running east, a white fascia over a deep shaded front
    var EX = 50.5, EP = [[30.6, 2], [EX, 2], [EX, N1], [30.6, N1]], er = ring(EP), ef = face([EX, N1], [30.6, N1]);
    R.walls(er, 3.75, 4.95, WHITE); R.cap(er, [], 4.95, ROOFP); R.cap(er, [], 3.75, WOODU, true); bar(ef, 0, 19.9, 0, .06, 4.85, 5.0, TRIM); bar(ef, 0, 19.9, -.1, .1, 3.45, 3.8, BAND, true);
    R.walls(ring([[30.6, 2.2], [EX - .3, 2.2], [EX - .3, 16.6], [30.6, 16.6]]), 0, 3.75, WHITE2); var ew = face([EX - .3, 16.6], [30.6, 16.6]); flat(ew, 1.5, 9.5, .04, 0, 3.4, WOOD); for (i = 0; i < 3; i++) glazing(ew, 2 + i * 2.6, 4.2 + i * 2.6, .06, 1.1, 2.5, 3); glazing(ew, 12, 16, .06, .1, 2.6, 4, 2.1);
    [EX - .5, EX - 7.5, 37.2].forEach(function (x) { R.member([x, 18.5, 0], [x - 1, 18.5, 3.5], .16, .16, DARK); });

    /* ================= the canopy with its three palms, the curved marquee and the clock ================= */
    var CZ = 3.05, CT = 3.42, CN = 24.9, holes = [[18.2, 22.6], [15.2, 22.6], [12.2, 22.6]], can = ring([[8, N1], [29.2, N1], [28.7, CN], [8, CN]]);
    var hr = holes.map(function (h) { return K.circle(h[0], h[1], .92, 16); });
    R.cap(can, hr.map(function (h) { return h.slice().reverse(); }), CT, ROOFP); R.cap(can, hr.map(function (h) { return h.slice().reverse(); }), CZ, R.L.light('#ffe9cc', .4), true); R.walls(can, CZ, CT, WHITE); R.walls(K.offset(can, -.05), CT - .1, CT + .05, TRIM); R.walls(K.offset(can, -.04), CZ, CZ + .09, TRIM);
    hr.forEach(function (h, k) { R.walls(h.slice().reverse(), CZ - .02, CT + .06, WOOD); R.palm(holes[k][0], holes[k][1], { h: 9.4 + (k % 2) * .5, color: '#3f5232' }); R.cyl(holes[k][0], holes[k][1], 1.1, .05, .55, 8, BOXP, GREEN); });
    [[27.6, 24], [27.6, 20.4]].forEach(function (p) { R.member([p[0], p[1], 0], [p[0] + .9, p[1], CZ], .14, .14, DARK); R.member([p[0], p[1], 0], [p[0] - 1.1, p[1], CZ], .14, .14, DARK); });
    var MZ0 = 2.95, MZ1 = 4.75, M0 = [8.2, 23.9], M1 = [2.2, 25.1], M2 = [-6.45, 21.9], mq = []; for (i = 0; i <= 14; i++) { s = i / 14; mq.push([M0[0] * (1 - s) * (1 - s) + 2 * M1[0] * s * (1 - s) + M2[0] * s * s, M0[1] * (1 - s) * (1 - s) + 2 * M1[1] * s * (1 - s) + M2[1] * s * s]); }
    function off(d) { return R.sidePts(mq, -d); }
    var mr = ring(mq.concat([[-6.45, 15.2], [8.2, 15.2]])); R.cap(mr, [], MZ1, ROOFP); R.cap(mr, [], MZ0, R.L.light('#ffe9cc', .5), true); R.walls([[8.2, N1], [8.2, 23.9]], MZ0, MZ1, WHITE, 0, 0, true);
    R.walls(mq, MZ0, MZ1, WHITE2, 0, 0, true); R.walls(off(.12), 3.3, 4.32, R.L.light('#f6f1e6', .62), 0, 0, true);                                                            // the lit letter board
    [[2.95, 3.1], [3.24, 3.3], [4.32, 4.38], [4.5, 4.56], [4.64, 4.8]].forEach(function (b) { R.walls(off(.16), b[0], b[1], TRIM, 0, 0, true); });
    var ml = [0], mo = off(.15); for (i = 1; i < mo.length; i++) ml.push(ml[i - 1] + Math.hypot(mo[i][0] - mo[i - 1][0], mo[i][1] - mo[i - 1][1])); var MT = ml[14];
    var ck = face([10.9, 24.9], [8.4, 25.3]); R.box(9.6, 24.75, 2.45, 2.5, .7, 2.5, Math.atan2(-.4, 2.5), TRIM, TRIM); var c0 = ck.l / 2; flat(ck, c0 - 1.08, c0 + 1.08, .13, 2.62, 4.78, R.L.light('#fff8ea', .75));
    for (i = 0; i < 12; i++) { s = i / 12 * 2 * PI; var cr = 1 / Math.max(Math.abs(Math.cos(s)), Math.abs(Math.sin(s))); strip(ck, c0 + .7 * cr * Math.sin(s), 3.7 + .7 * cr * Math.cos(s), c0 + .92 * cr * Math.sin(s), 3.7 + .92 * cr * Math.cos(s), .12, .15, DARK); } strip(ck, c0, 3.7, c0 - .55, 3.7, .1, .16, DARK); strip(ck, c0, 3.7, c0 + .3, 4.4, .08, .16, DARK);
    // the entrance under the marquee: posters, a round window, lit doors
    var df = face([8.2, 18.3], [-6.45, 18.3]); flat(df, 0, 14.65, 0, 0, MZ0, WHITE); glazing(df, 5.2, 11, .05, .05, 2.7, 6, 2.15); [[1.9, 3], [3.4, 4.5]].forEach(function (p) { flat(df, p[0], p[1], .06, .7, 2.4, DARK); flat(df, p[0] + .12, p[1] - .12, .08, .85, 2.25, R.L.light('#ffe2c0', .6)); });
    var uf = face([22, N1], [8.2, N1]); glazing(uf, 2.6, 4.8, .05, .05, 2.5, 2, 2.05); disc(uf, 10.6, 1.65, .95, .05, 18, DARK); disc(uf, 10.6, 1.65, .78, .08, 18, R.L.light('#ffe0ae', .7));
    R.glow(-1, 24, .2, 10, 6, 0, '#ffd9a8', .22); R.glow(18, 22, .2, 11, 5, 0, '#ffd9a8', .14);

    /* ================= the foyer with its curved front wall, a flagpole ================= */
    var cw = [[6.2, 17.5], [5, 17.75], [3.6, 17.85], [2.2, 17.75], [.8, 17.4], [-.6, 17], [-2.4, 16.5], [-4.4, 16], [-6.45, 15.7]], fo = ring(cw.concat([[-6.45, -5.3], [HX0, -5.3], [HX0, HN], [6.2, HN]]));
    R.walls(fo, 0, 6.1, WHITE); R.cap(fo, [], 6, ROOFP); R.walls(cw, 6.1, 7.95, WHITE, 0, 0, true); R.walls(R.sidePts(cw, .35).slice().reverse(), 6, 7.95, WHITE2, 0, 0, true); R.ribbon(R.sidePts(cw, .17), .4, 7.98, TRIM); R.walls(R.sidePts(cw, -.07), 7.74, 7.98, TRIM, 0, 0, true);
    R.cyl(-1.2, 15.3, .06, 6, 13.4, 6, R.L.mat('steel'));

    /* ================= the tower: a wedge, thin on Charleston, its broad fluted face toward the west ================= */
    var TX = 6, TN = 20.4, TS = 11.9, ZT = 17.7, ZF = 15.4, tw = ring([[TX, TS], [TX + 3.6, TS], [TX + 1.3, TN], [TX, TN]]), tf = face([TX, TN], [TX, TS]), PN = 1.3;
    R.walls([[TX, TS], [TX + 3.6, TS], [TX + 1.3, TN], [TX, TN]], 0, ZT, WHITE, 0, 0, true); R.cap(tw, [], ZT, WHITE); flat(tf, 0, PN, 0, 0, ZT, WHITE); flat(tf, PN, 8.5, 0, ZF, ZT, WHITE);
    var FL = R.L.paint('#bcb9b2', .01), fw = (8.5 - PN) / 6; for (i = 0; i < 6; i++) { var pts = []; for (j = 0; j <= 6; j++) { var a = j / 6 * PI; pts.push(tf.at(PN + i * fw + fw / 2 * (1 - Math.cos(a)), -.03 - .6 * Math.sin(a))); } R.walls(pts, 4.7, ZF, FL, 0, 0, true); R.cap(ring(pts.concat([tf.at(PN + i * fw + fw, 0), tf.at(PN + i * fw, 0)])), [], ZF, WHITE2, true); }
    // the name box: dark, the letters white and lit
    var bx = ring([[TX - .16, TS - .12], [TX + 3.75, TS - .12], [TX + 1.45, TN + .14], [TX - .16, TN + .14]]), sf = face([TX - .16, TN + .14], [TX - .16, TS - .12]);
    R.walls(bx, ZT + .06, 19.9, DARK); R.cap(bx, [], 19.9, R.L.paint('#34343a', .01)); R.cap(bx, [], ZT + .06, DARK, true); R.walls(K.offset(bx, -.05), ZT + .02, ZT + .12, WHITE2);
    words('HUNTRIDGE', 8.1, 1.76, .15, function (q) { var p = q.map(function (c) { return [c[0] + .2, c[1] + 17.97]; }), m = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2]; R.facePoly(p.map(function (c) { return [sf.at(c[0], .16), c[1]]; }), LETTER, { toward: sf.n });
      for (var k = 0; k < 4; k++) { var a = p[k], b = p[(k + 1) % 4], nx = (a[0] + b[0]) / 2 - m[0], nz = (a[1] + b[1]) / 2 - m[1]; R.facePoly([[sf.at(a[0], .16), a[1]], [sf.at(b[0], .16), b[1]], [sf.at(b[0], 0), b[1]], [sf.at(a[0], 0), a[1]]], WHITE2, { toward: [0, -nx, nz] }); } });
    // the round disc and its four lines of light
    var dp = []; for (j = 0; j <= 4; j++) dp.push(j); hoop(tf, 2.05, 16.6, .74, .86, .1, 22, PINK); for (j = 0; j < 4; j++) for (i = 0; i < 18; i++) { var b0 = i / 18 * 2 * PI, b1 = (i + 1) / 18 * 2 * PI, g0 = j / 4 * PI / 2, g1 = (j + 1) / 4 * PI / 2, P = function (g, b) { return [tf.at(2.05 + .72 * Math.cos(g) * Math.cos(b), .05 + .34 * Math.sin(g)), 16.6 + .72 * Math.cos(g) * Math.sin(b)]; }; R.facePoly(j < 3 ? [P(g0, b0), P(g0, b1), P(g1, b1), P(g1, b0)] : [P(g0, b0), P(g0, b1), P(PI / 2, 0)], R.L.light('#fff0f8', .55), { toward: [-1, 0, 0] }); }
    for (i = 0; i < 4; i++) bar(tf, 3.05, 8.75, 0, .08, 16.28 + i * .22, 16.34 + i * .22, NEON);

    /* ================= the corner building ================= */
    var W = -28.4, E = -6.5, S = -7.2, N = 21.6, TZ = 4.75, PZ = 7.5;
    var cb = ring([[W + 1.2, S], [E, S], [E, N], [W + 1.2, N]]); R.walls(cb, 0, TZ, SIDING); R.cap(cb, [], TZ, R.L.timber('#7d6248'));
    var cn = face([E, N], [W, N]), nx = function (x) { return E - x; };                                       // Charleston front, s from the east end
    // the white frame at the east end folds up into the floating roof, wood inside it
    R.box(-6.75, 20.3, 0, 1, 4.2, 8.3, 0, WHITE, WHITE); R.box(-7.65, 20.9, 0, .8, 1.9, 8.25, 0, WOOD, WOOD);
    flat(cn, nx(-8.9), nx(-10.2), .05, 0, 4, SIDING); glazing(cn, nx(-10.2), nx(-13.3), .06, .05, 2.65, 3, 2.05); flat(cn, nx(-10.2), nx(-13.3), .06, 2.65, 4, WOOD);
    flat(cn, nx(-14), nx(-22.8), .06, 0, 4, WOOD); [-14.3, -15.6, -16.9, -18.2, -19.5, -20.9, -22.2].forEach(function (x) { R.box(x, N + .3, 0, .22, .36, 8.3, 0, DARK, DARK); flat(cn, nx(x) - .05, nx(x) + .05, .53, .7, 3.9, R.L.light('#ffe2b4', .9)); });
    glazing(cn, nx(-24.1), nx(-27.2), .06, .05, 2.65, 3, 2.05); flat(cn, nx(-24.1), nx(-27.2), .06, 2.65, 4, WOOD);
    // the dark planted band, with its ribs
    bar(cn, nx(-8.4), nx(-28.3), 0, 1, 4, 5.42, BAND, true); for (i = 0; i <= 15; i++) { s = nx(-8.4) + i * 19.8 / 15; bar(cn, s - .06, s + .06, 1, 1.12, 3.95, 5.46, RIB, true); } lid(cn, nx(-8.6), nx(-28.1), .1, .9, 5.44, GREEN); for (i = 0; i < 16; i++) { var ap = cn.at(nx(-9.2) + i * 1.23, .5); agave(ap[0], ap[1], 5.42, .5 + .3 * R.rand()); }
    [-10.9, -11.8, -12.7, -24.8, -25.7, -26.6].forEach(function (x) { R.cyl(x, N + .75, .02, 3.35, 4, 4, DARK); R.lathe(x, N + .75, [[.34, 3.12], [.1, 3.36], [.03, 3.42]], 10, DARK); R.cap(K.circle(x, N + .75, .28, 8), [], 3.13, LAMP, true); });
    // corner wall (the drawing's portrait is not drawn) and the south wall block, pale upright cladding with a dark cap
    function pier(x0, x1, y0, y1, z) { var r = ring([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); R.walls(r, 0, z, SIDING); R.walls(K.offset(r, -.05), z, z + .14, TRIM); R.cap(K.offset(r, -.05), [], z + .14, TRIM); }
    pier(W, W + 1.25, 15.3, N + .2, PZ); pier(W, W + 6.5, S, -3.4, PZ - .2);
    for (i = 0; i < 5; i++) R.box(W + .6, 16 + i * 1.25, PZ + .14, .8, .45, .75, 0, DARK, DARK); for (i = 0; i < 3; i++) { R.box(W + 1.2 + i * 2, S + 2, PZ - .06, .45, 2.6, .55, 0, DARK, DARK); }
    for (i = 0; i < 3; i++) { R.member([W, 20.2 - i * 1.55, 6.9], [W - .9, 20 - i * 1.55, 6.55], .05, .05, DARK); R.lathe(W - .9, 20 - i * 1.55, [[.26, 6.3], [.05, 6.55]], 8, DARK); R.cap(K.circle(W - .9, 20 - i * 1.55, .22, 8), [], 6.31, LAMP, true); }
    // the floating roof: the north part turns down the parkway side, the south part covers the bar
    plate([[-6.2, 22.4], [-6.2, 18.7], [-21.8, 17.7], [-26, 13.7], [-29.6, 13.7], [-29.6, 22.9]], 8.25, 8.72);
    plate([[-6.2, .8], [-6.2, -8], [-29.7, -8], [-29.7, -3], [-11, -2.4], [-8.3, .8]], 7.9, 8.36);
    // Maryland Parkway: dark band, wood and glass set back behind a dining terrace, two white piers, thin dark awnings
    var cp = face([W, 15.3], [W, -3.4]), wb = face([W + 1.2, N], [W + 1.2, S]), wy = function (y) { return N - y; };
    bar(cp, 0, 18.7, -1.2, .6, 4, 5.42, BAND, true); for (i = 0; i <= 14; i++) bar(cp, i * 18.7 / 14 - .05, i * 18.7 / 14 + .05, .6, .7, 3.95, 5.46, RIB, true);
    flat(wb, wy(14.4), wy(3.6), .04, 2.7, 4, WOOD); glazing(wb, wy(14), wy(9.8), .06, .05, 2.6, 4, 2.05); glazing(wb, wy(8), wy(3.9), .06, .05, 2.6, 4, 2.05); [[15.3, 14.3], [9.5, 8.3]].forEach(function (p) { R.box(W + .75, (p[0] + p[1]) / 2, 0, .9, p[0] - p[1], 4, 0, WHITE, WHITE, true); });
    [[15.2, 9.7], [8.9, 1.6]].forEach(function (p) { R.box(W - .2, (p[0] + p[1]) / 2, 2.72, 2.6, p[0] - p[1], .14, 0, DARK, DARK); R.cap(ring([[W - 1.4, p[1] + .1], [W + 1, p[1] + .1], [W + 1, p[0] - .1], [W - 1.4, p[0] - .1]]), [], 2.7, R.L.light('#ffdcae', .35), true); });
    for (i = 0; i < 5; i++) { var ly = 13.4 - i * 3; R.cyl(W - .1, ly, .02, 3.5, 4, 4, DARK); R.lathe(W - .1, ly, [[.36, 3.25], [.1, 3.5], [.03, 3.56]], 10, DARK); R.cap(K.circle(W - .1, ly, .3, 8), [], 3.26, LAMP, true); }
    planter(W - 1.9, W - 1.3, 9.6, 14.8, .1, .6); planter(W - 1.9, W - 1.3, 1, 7.6, .1, .6); planter(W - .9, W - .2, 16, 21, .1, .45); planter(W - .9, W - .2, S + .2, -3.6, .1, .5);
    for (i = 0; i < 5; i++) { var ty = 13 - i * 2.7; R.cyl(W - .3, ty, .42, .82, .88, 10, WHITE, WHITE); R.cyl(W - .3, ty, .05, .1, .82, 5, DARK); [-.75, .75].forEach(function (d) { R.box(W - .3, ty + d, .1, .4, .4, .5, 0, BOXP, WOOD); }); }
    planter(-22.8, -14, 22.7, 23.6, .1, .65); planter(-9.6, -6.6, 22.6, 23.6, .1, .6); planter(-28.6, -27.3, 22.5, 23.4, .1, .6);

    /* ---- the roof terrace: dark slatted shades on portal frames, screens on the east side, planting, tables, small lights ---- */
    var gz = 7.45; [14.2, 10.7, 7, 3.3, -.4].forEach(function (y, k) { R.box(W + .3, y, TZ, .32, .4, gz - TZ + .3, 0, BAND, BAND); R.box((W - 9) / 2, y, gz, -9 - W, .34, .3, 0, BAND, BAND); [-20.5, -9.2].forEach(function (x) { R.box(x, y, TZ, .26, .26, gz - TZ, 0, BAND, BAND, true); }); });
    [[10.7, 14.2, -27.8, -11], [-.4, 7, -27.8, -9.2]].forEach(function (p) { for (var y = p[0] + .35; y < p[1]; y += .56) R.box((p[2] + p[3]) / 2, y, gz + .3, p[3] - p[2], .16, .17, 0, RIB, BAND); });
    var se = face([E - .1, 0], [E - .1, 18]); R.walls([[E, S], [E, 18.6]], TZ, 7.2, WHITE, 0, 0, true); R.walls([[E - .35, 18.6], [E - .35, S]], TZ, 7.2, WHITE, 0, 0, true); R.box(E - .17, 5.7, 7.2, .4, 25.8, .1, 0, TRIM, TRIM);
    var sw = face([E - .35, 18.6], [E - .35, S]); for (i = 0; i < 6; i++) flat(sw, .7 + i * 3, 3.1 + i * 3, .05, TZ + .5, 6.95, R.L.mesh('#8b7a66', .35, .3)); planter(E - 1.3, E - .5, .6, 17.6, TZ, .6);
    var bfz = face([E, -3.4], [W + 6.5, -3.4]); flat(bfz, 0, 15.4, 0, TZ, 7.9, SIDING); glazing(bfz, 1, 14.6, .04, TZ + .2, 7.4, 9, 6.6); R.box(-14, -2.4, TZ, 12, .8, 1.1, 0, WOOD, WHITE2);
    R.box(-10.5, 9.2, TZ, 3, 7.5, .06, 0, R.L.grass('#54762f'), R.L.grass('#54762f')); R.box(-18.5, 8.8, TZ, 3.4, 1.6, .55, .2, CONC, R.L.light('#ffb060', .9));
    for (i = 0; i < 16; i++) { var tx = -26 + (i % 4) * 4.4 + (R.rand() - .5), tq = 1 + Math.floor(i / 4) * 3.7 + (R.rand() - .5); R.box(tx, tq, TZ, 1.7, .75, .76, 0, BOXP, WOOD); [-.75, .75].forEach(function (d) { R.box(tx, tq + d, TZ, 1.6, .3, .45, 0, BOXP, BOXP); }); }
    for (i = 0; i < 44; i++) R.box(-27 + (i % 11) * 1.75, .6 + Math.floor(i / 11) * 4.2 + (i % 2) * .5, gz - .22, .13, .13, .13, 0, LAMP, LAMP);
    R.glow(-18, 6, TZ + .1, 9, 8, 0, '#ffc98a', .16); R.glow(-19, 24, .2, 10, 3.5, 0, '#ffcf96', .3); R.glow(W - 1.5, 6, .2, 3, 9, 0, '#ffcf96', .26);

    /* ================= the lower wing behind the corner building, along the parkway. It wraps the map's own plain box there, which stays inside it. ================= */
    var RX = -29.05, RZ = 5.05, rw = ring([[RX, -30.15], [-12.85, -30.15], [-12.85, S - .05], [RX, S - .05]]), rf = face([RX, S], [RX, -30.15]); block(rw, 0, RZ, WHITE2, ROOFP); bar(rf, 0, 22.95, 0, .3, 3.95, RZ + .05, BAND, true);
    flat(rf, .1, 5, .03, 0, 3.95, WHITE); for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) { s = .6 + i * .95; bar(rf, s, s + .3, .03, .12, .7 + j * .66, 1 + j * .66, WHITE2, true); }
    [[5.4, 11.6], [12.4, 18.4]].forEach(function (p) { flat(rf, p[0], p[1], .04, 0, 3.95, WOOD); for (var k = 0; k < 3; k++) glazing(rf, p[0] + .5 + k * 1.95, p[0] + 1.85 + k * 1.95, .06, 1, 2.65, 2, 1.9); }); flat(rf, 18.8, 22.9, .03, 0, 3.95, WHITE); planter(RX - .8, RX - .1, -25.5, -12.6, .1, .5);
    for (i = 0; i < 17; i++) R.box(-8.4, -20.4 - i * .6, 4.3, 8.4, .14, .22, 0, RIB, BAND); [[-12.3, -20.5], [-4.6, -20.5], [-12.3, -30], [-4.6, -30]].forEach(function (p) { R.box(p[0], p[1], 0, .25, .25, 4.1, 0, BAND, BAND, true); }); [-20.5, -30].forEach(function (y) { R.box(-8.4, y, 4.05, 8.6, .22, .26, 0, BAND, BAND); });

    /* ================= the pavement, planting, parking row ================= */
    var PV = ring([[-32, -30], [RX, -30], [RX, S], [W, S], [W, N], [E, N], [E, 15.7], [6, 15.7], [6, N1], [EX, N1], [EX, 30.6], [24, 30.8], [11, 30.9], [2, 32.6], [-6, 32.4], [-14, 30.3], [-22, 28.3], [-28, 26.6], [-30.8, 24.8], [-32, 21.5]]);
    R.paving(PV, { y: .05, size: 1.5, color: '#a29a8d', kerb: .15 });
    var hx = [R.L.paving('#827a6c', 1.5), R.L.paving('#b4ac9e', 1.5)]; for (i = 0; i < 60; i++) { var hxx = -31 + (i % 15) * 5.4 + (Math.floor(i / 15) % 2) * 2.7, hy = 20.6 + Math.floor(i / 15) * 3.1, c6 = K.circle(hxx, hy, 1.55, 6); if (R.rand() < .4 || !c6.every(function (p) { return K.inRing(p, PV); })) continue; R.cap(c6, [], .145 + .004 * (i % 2), hx[i % 2]); }
    [[41.4, 23.2], [37.2, 23.2], [33.4, 23.2]].forEach(function (p, k) { R.palm(p[0], p[1], { h: 9 + k * .4, color: '#3f5232' }); planter(p[0] - 1.1, p[0] + 1.1, p[1] - 1, p[1] + 1, .1, .4); });
    [[3.4, 28.4], [-8, 27.6], [24.5, 27.5], [44.8, 27.4]].forEach(function (p) { R.cyl(p[0], p[1], 1.5, .1, .6, 12, BOXP, GREEN); tree(p[0], p[1], .4, p[0] < 10 ? 2.1 : 3.6); for (var k = 0; k < 5; k++) agave(p[0] + 1.1 * Math.cos(k * 1.26), p[1] + 1.1 * Math.sin(k * 1.26), .6, .5); });
    var CARS = ['#d9d9d6', '#24272c', '#8f9296', '#4a2422', '#dcdcd8', '#39424e', '#b9bcc0', '#1d1e21', '#7a746a', '#cfd2d4'], LINE = R.L.paint('#d8d6d0', .01), RUB = R.L.paint('#17171a', .01), GLS = R.L.paint('#20262d', .02);
    R.cap(ring([[8, 31.1], [EX, 30.9], [EX, 37], [8, 37]]), [], .1, R.L.mat('asphalt')); for (i = 0; i <= 15; i++) R.box(9 + i * 2.75, 34, .1, .12, 5.2, .02, 0, LINE, LINE);
    function car(x, y, n) { var L = R.L.paint(CARS[n % 10], .03); R.box(x, y, .42, 1.82, 4.6, .52, 0, L, L); R.box(x, y - .2, .94, 1.55, 2.4, .5, 0, GLS, L); [[-.8, 1.45], [.8, 1.45], [-.8, -1.45], [.8, -1.45]].forEach(function (w) { R.box(x + w[0], y + w[1], .1, .24, .64, .62, 0, RUB, RUB, true); }); }
    [0, 1, 3, 4, 5, 7, 8, 10, 11, 13].forEach(function (k, n) { car(10.4 + k * 2.75, 34.1, n); });
    // the car park behind, as the drawing from the air shows it: one row of stalls and a planted edge
    for (i = 0; i <= 18; i++) R.box(-1 + i * 2.75, -25.4, .1, .12, 5, .02, 0, LINE, LINE); [0, 2, 3, 6, 7, 9, 13, 14, 16].forEach(function (k, n) { car(.4 + k * 2.75, -25.3, n + 3); });
    R.box(23.5, -29.8, .02, 51, 2.2, .16, 0, CONC, R.L.concrete(.01, '#8d8170')); for (i = 0; i < 6; i++) { tree(2 + i * 8.6, -29.8, .15, 4.2); agave(5.5 + i * 8.6, -29.8, .15, .7); agave(7.4 + i * 8.6, -29.6, .15, .6); }

    /* the property as the drawing lays it out (the parcel line itself is not published): dashed, planned */
    R.site(ring([[-32.4, -31.6], [51.8, -31.6], [51.8, 38.4], [3, 38.4], [-8, 33.8], [-22, 29.8], [-29, 27.4], [-32.4, 23]]), { feather: 5 });
    var out = R.finish();
    /* the city keeps off these two: the theatre with its forecourt, the corner building with its pavement. The middles of the two mapped outlines lie inside; the wing behind and the long building next door do not. */
    out.masks = [ring([[-6.6, -14.2], [EX, -14.2], [EX, 37], [8, 37], [2, 32.8], [-6.6, 32.4]]), ring([[-33, -7.3], [-6.6, -7.3], [-6.6, 32.3], [-14, 30.4], [-28.5, 26.9], [-33, 21.5]])];
    return out;
  }
});
})();
