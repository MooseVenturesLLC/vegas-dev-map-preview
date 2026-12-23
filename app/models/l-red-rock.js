/* Landmark: Red Rock Casino Resort, West Charleston Boulevard at the 215, Summerlin. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w12.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Hotel tower: curve, floors and roof fitted by us on four photographs together (2006 to 2018); top set to the published 198 feet.
   - Casino roofs: heights read from one wide photograph of 2006, good to about 2 m. North and east sides: drawn plainly where not seen.
   Metres east (x) and north (y) of the point -115.3340, 36.1553. */
(function () {
'use strict';
VDMModels.define('L-red-rock', {
  name: 'Red Rock Casino Resort',
  category: 'Tourism',
  lng: -115.3340, lat: 36.1553,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Hotel tower fitted by us on four photographs of 2006 to 2018; its top is the published 198 feet. ' +
    'Casino roof heights are read from one wide photograph of 2006 (about 2 m either way). Assumed: the north strip of restaurants, the two public garages\' inner floors, the small buildings north-east of the tower.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b39a7c', glass: '#3a2b35', coat: .8, light: '#ffd9a0' } });
    var P = R.L.paint, i, k;
    var FRAME = P('#b0a48f', .02), SLABT = P('#a59c8c', .01), SOFFIT = P('#7f7362', .02), STONE = R.L.stoneBlock('#a08a68'), PALE = P('#b3a58c', .02), RED = R.L.stoneBlock('#7c4232'),
      CREAM = P('#b3a07e', .02), CREAM2 = P('#a89673', .02), BAND = P('#97784d', .02), ROOF = P('#968f84', .01), DECK = P('#6f6c67', .01), LINE = P('#a5a19a', .01), DARK = P('#1f1d20', .01), WHITE = P('#c4beb2', .03),
      WOOD = P('#4d2a20', .02), WOOD2 = P('#8a5230', .03), GRAY = R.L.stoneBlock('#6b6a68'), GREEN = P('#5c5a4a', .01), CONC = P('#b3a686', .02), UNIT = P('#8f8776', .01), FIN = P('#a69a88', .02), LOUV = P('#7f7a72', .01);
    var GL = [0, 1, 2].map(function (m) { return R.facade('glass', { H: 60, lit: [.05, .08, .03][m], albedo: ['#3b2c37', '#372a35', '#3f2e38'][m], coat: .8, light: '#ffd9a0' }); });

    function ccw(r) { return K.orient(r, true); }
    function strip(pts, y0, y1, L) { R.walls(pts, y0, y1, L, y0, 0, true); }
    function solid(r, y0, y1, L, top) { r = ccw(r); R.walls(r, y0, y1, L, y0); R.asRoof(function () { R.cap(r, [], y1, top || L); }); }
    function floors(pts, y0, dy, n) { for (var m = 0; m < n; m++) R.walls(pts, y0 + m * dy, y0 + (m + 1) * dy, GL[(m * 5) % 3], y0 + m * dy - 3.3 * (m % 14) - .2, 4.5 * (m * 7 % 31), true); }
    function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

    /* ================= the hotel tower ================= */
    var WC = [-97.054, 66.22], WR = 229.455, NF = [130.2, 33.8], C1 = [60.2, -100.8], EC = [-97.79, 66.575], ER = 259.09, C2 = [81, -121], N2 = [156.2, 43.9], N1 = [135.9, 47.3], N0 = [133, 35.3];
    var a0 = Math.atan2(NF[1] - WC[1], NF[0] - WC[0]), a1 = Math.atan2(C1[1] - WC[1], C1[0] - WC[0]), b0 = Math.atan2(C2[1] - EC[1], C2[0] - EC[0]), LE = 186.6;
    function wp(t, o) { var a = a0 + (a1 - a0) * t, r = WR - (o || 0); return [WC[0] + r * Math.cos(a), WC[1] + r * Math.sin(a)]; }          // t 0 at the north, 1 at the south; o = out toward the court
    function ep(s, o) { var a = b0 + s / ER, r = ER + (o || 0); return [EC[0] + r * Math.cos(a), EC[1] + r * Math.sin(a)]; }                 // s metres from the south corner; o = out toward the east
    function wl(t0, t1, o, n) { var r = []; for (var m = 0; m <= n; m++) r.push(wp(t0 + (t1 - t0) * m / n, o)); return r; }
    function el(s0, s1, o, n) { var r = []; for (var m = 0; m <= n; m++) r.push(ep(s0 + (s1 - s0) * m / n, o)); return r; }
    var ZT = 60.35, ZP = 59.8, ZS = 59.4, ZSB = 58.25, ZF = 54.1, ZG = 51.9, ZB = 9.7, ZFB = 8.1, FL = (ZG - ZB) / 14, LW = 155.9, tn = 2.2 / LW, ts = 1 - 3 / LW, NW = 16;
    // west side: a pale frame round the glass, the glass set back in it
    floors(wl(tn, ts, -.6, NW), ZB, FL, 14);
    for (k = 1; k < 14; k++) strip(wl(tn, ts, -.25, NW), ZB + FL * k - .16, ZB + FL * k + .16, FIN);
    strip(wl(0, 1, 0, NW), ZG, ZF, FRAME); strip(wl(0, 1, 0, NW), ZFB, ZB, FRAME); strip(wl(0, tn, 0, 1), ZB, ZG, FRAME); strip(wl(ts, 1, 0, 1), ZB, ZG, FRAME);
    strip([wp(tn, 0), wp(tn, -.6)], ZB, ZG, FRAME); strip([wp(ts, -.6), wp(ts, 0)], ZB, ZG, FRAME);
    var fo = wl(0, 1, 0, NW), fi = wl(0, 1, -2.4, NW); R.cap(ccw(fo.concat(fi.slice().reverse())), [], ZF, SLABT); R.cap(ccw(fo.concat(fi.slice().reverse())), [], ZFB, SOFFIT, true);
    strip([wp(0, -2.6), wp(0, 0)], ZFB, ZF, FRAME);
    // the shaded base under the frame, with round columns
    strip(wl(.01, .99, -3.4, 8), 0, ZFB + .1, DARK); for (k = 0; k < 12; k++) { var cp = wp((k + .5) / 12, -1.2); R.cyl(cp[0], cp[1], .55, 0, ZFB, 6, PALE); }
    // south end: frame, stone, a slit of glass, stone
    var se = [C2[0] - C1[0], C2[1] - C1[1]], sl = Math.hypot(se[0], se[1]), su = [se[0] / sl, se[1] / sl], sn = [su[1], -su[0]];
    function sp(d, o) { return [C1[0] + su[0] * d + sn[0] * (o || 0), C1[1] + su[1] * d + sn[1] * (o || 0)]; }
    strip([sp(0), sp(3.8)], ZFB, ZF, FRAME); strip([sp(3.8, 0), sp(3.8, -.5)], 0, ZF, DARK); strip([sp(3.8, -.5), sp(5, -.5)], 0, ZF, DARK); strip([sp(5, -.5), sp(5, 0)], 0, ZF, STONE); strip([sp(5), sp(14.5)], 0, 52, STONE); strip([sp(18), sp(sl)], 0, 52, STONE); strip([sp(0, -1), sp(5, -1)], 0, ZFB, DARK);
    floors([sp(14.4, -.4), sp(18.1, -.4)], 3.67, FL, 16); for (k = 1; k < 17; k++) strip([sp(14.4, .35), sp(18.1, .35)], 3.67 + FL * k - .14, 3.67 + FL * k + .14, FIN); strip([sp(14.4, -.4), sp(18.1, -.4)], 0, 3.69, DARK);
    // east side: glass between stone piers, a pale fin on every floor
    var EG = [[4.7, 79, 9], [86.3, 89.7, 1], [97.5, 165.8, 8]];
    EG.forEach(function (g) { floors(el(g[0], g[1], -.35, g[2]), 3.67, FL, 16); for (k = 1; k < 16; k++) strip(el(g[0] - (g[2] > 1 ? .5 : 0), g[1] + (g[2] > 1 ? .5 : 0), .45, g[2]), 3.67 + FL * k - .15, 3.67 + FL * k + .15, FIN); strip(el(g[0], g[1], -.3, g[2]), 0, 3.69, RED); strip(el(g[0], g[1], -.35, g[2]), ZG - .05, 53.4, FRAME); });
    strip([ep(4.7, 0), ep(4.7, -.4)], 0, 53.3, STONE); strip([ep(165.8, -.4), ep(165.8, 0)], 0, 53.3, STONE);
    strip(el(0, 4.7, 0, 1), 0, 52.1, STONE);
    function pier(s0, s1, z) { strip([ep(s0, -7), ep(s0, .9)], 0, z, STONE); strip([ep(s0, .9), ep(s1, .9)], 0, z, STONE); strip([ep(s1, .9), ep(s1, -7)], 0, z, STONE); strip([ep(s1, -7), ep(s0, -7)], ZF - 1, z, STONE); R.cap(ccw([ep(s0, -7), ep(s0, .9), ep(s1, .9), ep(s1, -7)]), [], z, SLABT); }
    pier(79, 86.3, ZP); pier(89.7, 97.5, 55.7); solid([ep(86.3, -7), ep(86.3, -.2), ep(89.7, -.2), ep(89.7, -7)], ZG, 57.6, LOUV, SLABT);
    // the ledge under the top floor: along the east side, and far out over the south end with a glass rail
    function ledge(s0, s1, n) { var a = el(s0, s1, 1.2, n), b = el(s0, s1, -.4, n); strip(a, 52, 53.3, FRAME); R.cap(ccw(a.concat(b.slice().reverse())), [], 52, SOFFIT, true); strip([b[0], a[0]], 52, 53.3, FRAME); strip([a[n], b[n]], 52, 53.3, FRAME); }
    ledge(0, 79, 9); ledge(97.5, 165.8, 8);
    var lg = ccw([sp(3.9, -1), sp(3.9, 5.4), sp(sl + 1.2, 5.4), sp(sl + 1.2, -1)]); R.walls(lg, 52, 53.7, FRAME, 52); R.cap(lg, [], 53.7, SLABT); R.cap(lg, [], 52, SOFFIT, true);
    strip([sp(3.9, 5.2), sp(sl + 1, 5.2)], 53.7, 54.8, P('#6f8088', .02)); strip([sp(sl + 1, 5.2), sp(3.9, 5.2)], 53.7, 54.8, P('#6f8088', .02));
    // top floor, set back, purple glass; the flat roof over it, scooped where the palms stand
    var bodyTop = ccw(wl(0, 1, -2, NW).concat(el(0, 165.8, 0, 18))); R.asRoof(function () { R.cap(bodyTop, [], 53.35, SLABT); });
    var WB = wl(0, .985, -2.6, 12); R.walls(WB, ZF - .8, ZSB, GL[0], ZF - 1, 0, true); [[4, 79, 9], [97.5, 165.8, 8]].forEach(function (g) { R.walls(el(g[0], g[1], -2.6, g[2]), 53.3, ZSB, GL[1], 53, 0, true); }); R.walls([WB[12], ep(4, -2.6)], 53.3, ZSB, GL[2], 53, 0, true);
    var NOT = [[17, 25], [46, 54.5], [112.5, 120.7], [143, 151]];
    function edge(s0, s1) { var r = []; for (var s = s0; s <= s1 + .01; s += (s1 - s0) / 8) r.push([s, 1.3]);
      NOT.forEach(function (q) { if (q[0] > s0 && q[1] < s1) { r = r.filter(function (p) { return p[0] < q[0] - 1.5 || p[0] > q[1] + 1.5; }); for (var m = 0; m <= 6; m++) r.push([q[0] + (q[1] - q[0]) * m / 6, 1.3 - 4.6 * Math.sin(Math.PI * m / 6)]); } });
      r.sort(function (a, b) { return a[0] - b[0]; }); return r.map(function (p) { return ep(p[0], p[1]); }); }
    var slab = ccw(wl(.004, 1, -.3, NW).concat([sp(.6, 4.5), sp(sl + 1.1, 4.5)], edge(1.5, 79), [ep(79, -6), ep(97.5, -6)], edge(97.5, 165.8)));
    R.walls(slab, ZSB, ZS, FRAME, ZSB); R.asRoof(function () { R.cap(slab, [], ZS, SLABT); }); R.cap(slab, [], ZSB, SOFFIT, true);
    // north end: the stone panel with the name, a slit of glass, the smooth pale end wall
    var NP = function (d) { return lerp(N0, N1, d / 12.35); }, NB = wp(0, -2.6);
    strip([NP(7.2), NB], 0, ZP, STONE); strip([NP(8.7), NP(7.2)], 0, ZP, DARK); strip([N1, NP(8.7)], 0, ZT, PALE); strip([N2, N1], 0, ZT, PALE);
    for (k = 1; k < 17; k++) strip([lerp(NP(8.7), NP(7.2), -.02), lerp(NP(8.7), NP(7.2), 1.02)].map(function (p) { return [p[0] - .3, p[1] + .07]; }), 3.67 + FL * k - .14, 3.67 + FL * k + .14, FIN);
    var ne = el(165.8, LE, 0, 2); strip([ne[0], ne[1], N2], 0, ZT, STONE); var nb = ccw([ne[0], ne[1], N2, N1, NB]); R.asRoof(function () { R.cap(nb, [], ZT - .5, SLABT); }); strip([NB, ne[0]], ZF - 1, ZT, STONE); strip([ne[0], NB], ZF - 1, ZT, STONE);
    // palms: threes in the scoops of the roof, and the row along the foot of the west side
    function palm(x, y, y0, h) { var a = 6.28 * R.rand(), LF = R.L.leaf('#48592f', .4); R.lathe(x, y, [[.28, y0], [.18, y0 + h]], 4, P('#6a5a48', .02));
      for (var q = 0; q < 7; q++) { var b = a + q * .8976, c = Math.cos(b), s = Math.sin(b), l = 2.6 + .8 * R.rand(), d = 1 + R.rand(); R.surface(function (u, v) { var w = .5 * (1 - .8 * u) * (v - .5) * 2; return [x + c * l * u - s * w, y + s * l * u + c * w, y0 + h + .9 * u - d * u * u * 1.6]; }, 2, 1, LF, { both: true }); } }
    NOT.forEach(function (q) { var m = (q[0] + q[1]) / 2; [[-1.6, 0, 6.2], [0, .5, 9.4], [1.7, -.2, 7.6]].forEach(function (d) { var p = ep(m + d[0], -.6 + d[1]); palm(p[0], p[1], 53.3, d[2]); }); });
    for (k = 0; k < 10; k++) { var wpz = wp((k + .6) / 10.4, 6 + (k % 2)); palm(wpz[0], wpz[1], 0, 7.5 + 1.5 * R.rand()); }

    /* ================= the casino: cream walls, a tan band along the top, white roofs ================= */
    function block(r, zr, zp, o) { o = o || {}; r = ccw(r); var inn = K.offset(r, .45), y0 = o.y0 || 0, bh = o.band == null ? 1.1 : o.band;
      R.walls(r, y0, zp - bh, o.wall || CREAM, y0); if (bh) R.walls(r, zp - bh, zp, o.top || BAND, zp - bh);
      R.asRoof(function () { R.band(r, inn, zp, zp, o.top || BAND); R.walls(inn.slice().reverse(), zr, zp, CREAM2, zr); R.cap(inn, [], zr, o.roof || ROOF); }); }
    function box(x, y, y0, w, d, h, rot, L, T) { R.box(x, y, y0, w, d, h, rot || 0, L, T || L); }
    var COURT = [[-42.5, 35.3], [-10.4, 35.3], [-7.8, 39.1], [-1, 57.9], [3.3, 62.7], [13.5, 58.4], [22.6, 58.4], [33.7, 65.6], [39, 74.7], [51.1, 74.7], [65.1, 69.9]];
    block([[-84, 62.2], [-101.3, 62.2], [-101.1, 35.3]].concat(COURT, [[82, 53.4], [82, 161], [-84, 161.2]]), 13, 14.2);
    block([[82, 53.4], [87.2, 48.3], [103.6, 40.6], [117.1, 39.1], [116.7, 35.3], [133, 35.3], [135.9, 47.3], [156.2, 43.9], [173.6, 61.2], [177.4, 63.2], [177.9, 76.6], [167.8, 76.6], [161.5, 82.4], [161.5, 92], [163, 92], [163.4, 139.1], [161.5, 139.1], [161.5, 165.1], [144.1, 165.6], [144.1, 160.8], [82, 161]], 11, 12.4);
    solid([[-84, 160.2], [82, 160.2], [82, 161.3], [-84, 161.3]], 13, 15.8, CREAM, BAND);
    block([[6, 96], [80, 96], [80, 154], [6, 154]], 16.4, 17.2, { y0: 12.9 }); block([[8, 85], [79, 85], [79, 96], [8, 96]], 14.6, 15.3, { y0: 12.9 });
    // south: the low arm by the court, the halls behind it, the long south-west buildings
    block([[-42.5, 35.3], [-101.1, 35.3], [-100.8, 3.5], [-94.1, 3.1], [-94.1, 7.9], [-71.4, 7.9], [-71.4, -5.6], [-43.9, -5.6], [-43.9, -13.3], [-33.8, -13.3], [-33.3, -37.3], [-26.6, -37.3], [-27.1, -29.6], [-17.4, -29.6], [-17.9, 19.9], [-15, 28.5], [-10.4, 35.3]], 9.2, 10.2);
    var R4 = [[-71.4, 7.9], [-94.1, 7.9], [-94.1, 3.1], [-119.2, 3.5], [-119.2, -117.6], [-112.9, -117.6], [-110.5, -127.2], [-92.2, -127.2], [-92.2, -130.1], [-81.6, -130.1], [-81.6, -132.5], [-67.6, -132.5], [-67.6, -120.5], [-64.7, -120.5], [-65.2, -108.5], [-61.8, -108.5], [-62.3, -94.5], [-58.9, -94.5], [-58.9, -80.6], [-56.5, -80.6], [-57, -66.2], [-49.2, -66.2], [-49.2, -48.4], [-45.9, -48.4], [-45.9, -28.2], [-43.9, -28.2], [-43.9, -5.6], [-71.4, -5.6]];
    block(R4, 11.6, 12.5); block([[-100.8, 3.5], [-100.8, 12.7], [-178.5, 12.7], [-178.5, -117.6], [-119.2, -117.6], [-119.2, 3.5]], 11.9, 12.8); block([[-180.9, 14.6], [-100.8, 14.6], [-101.1, 35.3], [-181.5, 35.3]], 8.6, 9.2);
    [[-67.55, -132.4, -120.6], [-62, -108.4, -94.6], [-49.15, -66.1, -48.5]].forEach(function (q) { strip([[q[0] + .12, q[1]], [q[0] + .12, q[2]]], 0, 11.3, RED); });
    // the screen wall along the court side of the low arm
    var SC = [[-17.5, -29.4], [-17.9, 19.9], [-15, 28.5], [-10.4, 35.3], [-7.8, 39.1]].map(function (p) { return [p[0] - 2.4, p[1]]; }); strip(SC, 10, 12.2, CREAM); strip(SC.slice().reverse(), 9.2, 13, CREAM2); strip(SC, 12.2, 13, BAND);
    // the round terrace room: glass under a big flat oval roof, wood below its rim
    strip([[3.3, 62.7], [13.5, 58.4], [22.6, 58.4], [33.7, 65.6]].map(function (p) { return [p[0], p[1] - .25]; }), 8.2, 14.4, DARK); strip([[3.3, 62.7], [13.5, 58.4], [22.6, 58.4], [33.7, 65.6]].map(function (p) { return [p[0], p[1] - .35]; }), 7.3, 8.2, WHITE);
    strip([[3.3, 62.7], [13.5, 58.4], [22.6, 58.4], [33.7, 65.6]].map(function (p) { return [p[0], p[1] - .25]; }), 2.4, 5, WOOD);
    function oval(rx, ry) { var r = []; for (var m = 0; m < 32; m++) { var a = m / 32 * 6.28319, x = rx * Math.cos(a), y = ry * Math.sin(a); r.push([20 + x * .989 - y * .149, 67.5 + x * .149 + y * .989]); } return r; }
    var o0 = oval(17, 9.8), o1 = oval(20.5, 13); R.cap(o0, [], 15.1, WOOD, true); R.surface(function (s, t) { var m = Math.round(s * 32) % 32; return [o0[m][0] + (o1[m][0] - o0[m][0]) * t, o0[m][1] + (o1[m][1] - o0[m][1]) * t, 15.1 + 1.2 * t]; }, 32, 1, WOOD, { from: [21, 67.5, 17] });
    R.walls(o1, 16.3, 17, WOOD, 16.3); R.asRoof(function () { R.cap(o1, [], 17, ROOF); });
    [2, 10, 18, 26].forEach(function (d, m) { var q = [[5.5, 60.3], [13.6, 56.6], [23.4, 56.9], [32, 62.4]][m]; R.cyl(q[0], q[1], .5, 8, 15.4, 6, PALE); });
    // red stone masses, the white portal and the stepped white terraces on the curve to the hotel
    box(38.6, 71, 0, 5, 9, 18.2, .3, RED, ROOF); box(45.3, 73.4, 0, 11.6, 3.4, 13.4, 0, WHITE, WHITE); strip([[41, 71.6], [49.7, 71.6]], 0, 12.2, DARK);
    [[56.2, 71.8, -.33], [74, 60.3, -.78], [99.5, 41.4, -.44]].forEach(function (q, m) { box(q[0], q[1], 0, 4.2, 8.5, [13.6, 17.3, 16.2][m], q[2], RED, ROOF); });
    var TR = [[52.5, 73.9], [65.1, 69.6], [71.5, 63.6]], TR2 = [[77, 58], [87.2, 48], [96.5, 43.3]], TR3 = [[102.5, 40.7], [109.5, 39.6], [116.6, 38.8]];
    [TR, TR2, TR3].forEach(function (t) { [[8.4, 9.6, 2.2], [4.2, 5.5, 3.6]].forEach(function (z) { var out = t.map(function (p) { return [p[0] - .5 * z[2], p[1] - .86 * z[2]]; }); strip(out, z[0], z[1], WHITE); R.cap(ccw(out.concat(t.slice().reverse())), [], z[1], WHITE); R.cap(ccw(out.concat(t.slice().reverse())), [], z[0], SOFFIT, true); strip([t[0], out[0]], z[0], z[1], WHITE); strip([out[2], t[2]], z[0], z[1], WHITE); });
      strip(t.map(function (p) { return [p[0] - .1, p[1] - .17]; }), .1, 4.2, DARK); strip(t.map(function (p) { return [p[0] - .1, p[1] - .17]; }), 5.5, 8.4, DARK); });
    var SW2 = [[58, 72.6], [65.4, 69.9], [87.4, 48.6], [103.7, 41]].map(function (p) { return [p[0] + 1.6, p[1] + 2.6]; }); strip(SW2, 11, 14.2, CREAM); strip(SW2, 14.2, 15.2, BAND); strip(SW2.slice().reverse(), 11, 15.2, CREAM2);
    // plant on the roofs
    [[-62, 24, 7, 4], [-31, 10, 8, 5], [-26, 44, 9, 4], [-30, 52, 7, 4], [100, 70, 9, 5], [118, 66, 11, 5], [96, 95, 5, 8], [140, 88, 8, 5], [130, 130, 9, 6], [-90, -8, 6, 4], [-96, -60, 6, 4], [-150, -20, 9, 5], [-150, -70, 9, 4], [-55, 110, 9, 5], [30, 122, 5, 5]].forEach(function (q) { var inA = q[0] > -84 && q[0] < 82 && q[1] > 35.3, z = q[1] < 4 && q[0] < -60 ? 11.6 : q[0] === 30 ? 16.4 : inA ? 13 : q[0] > 82 ? 11 : 9.2; box(q[0], q[1], z, q[2], q[3], 2.4, 0, UNIT); });

    /* ================= the north side on Charleston: restaurants, and two entrances under white canopies ================= */
    block([[-42.5, 161.2], [144.1, 160.8], [143.7, 171.3], [124.9, 171.3], [119.1, 177.1], [105.6, 191], [103.6, 193.5], [96.9, 193.5], [91.1, 199.7], [84.8, 199.7], [79, 195.4], [50.1, 196.3], [50.1, 184.8], [37.1, 184.3], [36.6, 201.1], [3.8, 200.2], [-16, 201.6], [-26.6, 213.2], [-42.5, 200.5], [-42.5, 188.6], [-37.2, 181.9], [-42.5, 176.6]], 8, 9, { wall: STONE, band: .8, top: P('#8c8069', .02) });
    block([[-83.5, 180], [-84, 161.2], [-42.5, 161.2], [-42.5, 168.5], [-49, 168.5], [-60.5, 178.4], [-62.7, 180]], 8, 9);
    box(-34, 202.6, 0, 13, 9, 10.6, .67, GRAY); box(-34, 202.6, 10.6, 16, 12, .5, .67, P('#3d3f42', .01));
    // west entrance: red stone, a white canopy, a high flat roof with a wood underside
    var W0 = [-52, 178.5], wr = .72; function we(u, v) { return [W0[0] + u * Math.cos(wr) - v * Math.sin(wr), W0[1] + u * Math.sin(wr) + v * Math.cos(wr)]; }
    function wb(u, v, y0, w, d, h, L, T) { var q = we(u, v); box(q[0], q[1], y0, w, d, h, wr, L, T); }
    wb(-5.6, 1, 0, 3, 6, 9.4, RED, ROOF); wb(5.6, 1, 0, 3, 6, 9.4, RED, ROOF); wb(0, 3.2, 4.4, 15, 9, 1.7, WHITE); wb(0, -1, 6.1, 8.4, 5, 2.4, WHITE); wb(0, -6, 0, 9, 8, 12.4, RED, ROOF); wb(0, -6, 12.4, 7.4, 6.4, 1.3, GL[0]); wb(0, -6, 13.7, 14, 12, 1.2, WHITE, ROOF); wb(0, 1.6, 0, 8, .4, 4.4, DARK);
    var wq = we(0, -6), wu = K.rect(wq[0], wq[1], 13.8, 11.8, wr); R.cap(wu, [], 13.68, WOOD2, true);
    // the drive-up canopy on the north-east corner
    var CA = [[119.1, 177.1], [133.5, 195.9], [120.5, 207.9], [105.6, 191]]; R.walls(ccw(CA), 5.2, 7.2, WHITE, 5.2); R.cap(ccw(CA), [], 7.2, ROOF); R.cap(ccw(CA), [], 5.2, SOFFIT, true); [[130.6, 195.6], [120.6, 204.6], [125.4, 188.6], [113.6, 198]].forEach(function (q) { box(q[0], q[1], 0, 2.6, 2.6, 5.2, .9, RED); });

    /* ================= small buildings between the tower and the east garage ================= */
    block([[156.7, 17.5], [175.5, -1.3], [203.5, 26.1], [197.7, 31.9], [200.7, 35.3], [202.5, 37.2], [184.2, 56], [178.4, 50.7], [174.5, 54.5], [157.2, 38.2], [156.6, 35.3], [155.2, 29], [158.6, 28.1]], 7, 7.7, { wall: RED, band: 2.4, top: CREAM });

    /* ================= three garages: open cream decks, red stone corners ================= */
    function garage(ring, top, step, n, edgeW, bricks, bay) { ring = ccw(ring); var inn = K.offset(ring, 1.3), n0 = ring.length;
      R.walls(inn, 0, top - 1.2, DARK, 0);
      for (var m = 1; m <= n; m++) { var z = top - 1.6 - step * m; R.walls(ring, Math.max(.1, z - .1), z + 1.3, CONC, z); R.band(ring, inn, z + 1.3, z + 1.3, CONC); }
      R.walls(ring, top - 1.2, top, CONC, top - 1.2); R.walls(inn.slice().reverse(), top - 1.05, top, CONC, top - 1.05); R.band(ring, inn, top, top, CONC);
      R.asRoof(function () { R.cap(inn, [], top - 1.05, DECK); });
      for (m = 0; m < n0; m++) R.cap(ccw([ring[m], ring[(m + 1) % n0], inn[(m + 1) % n0], inn[m]]), [], top - 1.2, CONC, true);
      if (edgeW) { var o = K.offset(ring, -.9); R.walls(o, top - 1.25, top - .75, WHITE, 0); R.band(o, ring, top - .75, top - .75, WHITE); }
      for (m = 0; m < n0; m++) { var A = ring[m], B = ring[(m + 1) % n0], l = Math.hypot(B[0] - A[0], B[1] - A[1]), c = Math.round(l / (bay || 20)); for (var j = 1; j < c; j++) { var q = lerp(A, B, j / c), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; strip([[q[0] - d[0] * .9 + d[1] * .15, q[1] - d[1] * .9 - d[0] * .15], [q[0] + d[0] * .9 + d[1] * .15, q[1] + d[1] * .9 - d[0] * .15]], 0, top - 1.2, CONC); } }
      bricks.forEach(function (q) { box(q[0], q[1], 0, q[2], q[3], q[4], 0, RED, ROOF); }); }
    garage([[197.7, -104.6], [121, -104.6], [121.5, -141.6], [88.2, -142.1], [88.7, -199.3], [197.7, -200.3]], 13.1, 3.26, 3, true, [[195, -197.6, 6.4, 6.4, 11], [195, -107, 6.4, 5.4, 11], [91.4, -196.6, 6.4, 6.4, 11]]);
    garage([[-181.4, 35.3], [-101.1, 35.3], [-101.3, 62.2], [-84, 62.2], [-84, 161.2], [-83, 195.4], [-185.2, 195.9]], 19.7, 3.26, 5, false, [[-182, 192.6, 7, 7, 20.6], [-87, 192, 7, 7, 20.6]]);
    garage([[161.5, 155], [161.5, 139.1], [163.4, 139.1], [163, 92], [161.5, 82.4], [167.8, 76.6], [284, 76.1], [284.5, 154]], 11.1, 3.26, 2, false, [[281.4, 79.2, 6.4, 6.4, 12], [281.4, 151, 6.4, 6.4, 12]]);
    // bay lines on the top decks
    [[-160, 60, 185, 18.66], [-134, 60, 185, 18.66], [-108, 68, 185, 18.66]].forEach(function (q) { for (k = 0; k < 2; k++) R.ribbon([[q[0] + k * 5.4, q[1]], [q[0] + k * 5.4, q[2]]], .18, q[3] + .02, LINE); });
    [[178, 278, 96], [178, 278, 118], [178, 278, 136]].forEach(function (q) { R.ribbon([[q[0], q[2]], [q[1], q[2]]], .18, 10.08, LINE); }); [[96, 190, -160], [96, 190, -182]].forEach(function (q) { R.ribbon([[q[0], q[2]], [q[1], q[2]]], .18, 12.08, LINE); });

    var r = R.finish();
    // the map's own shapes give way inside these outlines only
    r.masks = [
      [[-84, 161.2], [-83.5, 180], [-62.7, 180], [-57.4, 184.3], [-46.8, 172.3], [-42.5, 176.6], [-37.2, 181.9], [-42.5, 188.6], [-42.5, 200.5], [-26.6, 213.2], [-16, 201.6], [36.6, 201.1], [37.1, 184.3], [50.1, 184.8], [50.1, 196.3], [79, 195.4], [91.1, 199.7], [105.6, 191], [120.5, 207.9], [133.5, 195.9], [119.1, 177.1], [124.9, 171.3], [143.7, 171.3], [144.1, 165.6], [161.5, 165.1], [161.5, 139.1], [163.4, 139.1], [161.5, 82.4], [167.8, 76.6], [177.9, 76.6], [177.4, 63.2], [156.2, 43.9], [135.9, 47.3], [133, 35.3], [117, 35.3], [117.1, 39.1], [103.6, 40.6], [87.2, 48.3], [65.1, 69.9], [51.1, 74.7], [39, 74.7], [33.7, 65.6], [22.6, 58.4], [13.5, 58.4], [3.3, 62.7], [-1, 57.9], [-10.4, 35.3], [-17.9, 19.9], [-17.4, -29.6], [-26.6, -37.3], [-33.3, -37.3], [-33.8, -13.3], [-43.9, -13.3], [-45.9, -48.4], [-49.2, -66.2], [-58.9, -80.6], [-61.8, -108.5], [-67.6, -120.5], [-67.6, -132.5], [-110.5, -127.2], [-112.9, -117.6], [-178.5, -117.6], [-178.5, 12.7], [-181.5, 35.3], [-101.3, 35.3], [-101.3, 62.2], [-84, 62.2]],
      [[-181.4, 35.3], [-101.1, 35.3], [-101.3, 62.2], [-84, 62.2], [-83, 195.4], [-185.2, 195.9]],
      [[161.5, 155], [161.5, 82.4], [167.8, 76.6], [284, 76.1], [284.5, 154]],
      [[197.7, -104.6], [121, -104.6], [121.5, -141.6], [88.2, -142.1], [88.7, -199.3], [197.7, -200.3]],
      [[60.2, -100.8], [81, -121], [115.2, -81.6], [139.3, -36.4], [151.9, -2.2], [156.7, 17.5], [175.5, -1.3], [203.5, 26.1], [202.5, 37.2], [184.2, 56], [174.5, 54.5], [157.2, 43.9], [135.9, 47.3], [130.2, 33.8], [123.9, 5], [109.4, -34], [88.7, -68.6]]
    ];
    // two of the map's own pines at the foot of the tower give way (plants only); the city stays and the ground is not lowered
    r.plants = [[[112, 3.3], [120, 3.3], [120, 11.3], [112, 11.3]], [[93, -44.3], [101, -44.3], [101, -36.3], [93, -36.3]]];
    return r;
  }
});
})();
