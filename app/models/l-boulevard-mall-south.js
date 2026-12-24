/* Landmark: The Boulevard mall, Maryland Parkway, 89169: its south end. The last shop fronts, the former Macy's, the former Dillard's, the wing of 1992 with the movie theater, the parking garage by the parkway. Not a project: no dot, no card.
   The main entrance, the old middle and the north end are l-boulevard-mall.js; the square that takes the map's own block away is there too.
   Sources, every figure and its error: models/notes-zip-w23.md (2026-12-23).
   - Outline: as our own map draws it (open map data). Which part is which store: the mall's own floor plan (about 2022), laid on the outline by us, good to about 1.4 m.
   - Heights and fronts: pictures published 5 October 2024 (day taken not known), one picture of 21 December 2019. Heights good to about 1.5 m, the garage to about 2 m.
   - Assumed: the roofs, the west edges of the taller boxes, the garage's open top deck with its stall lines, its west and south sides, walls no picture shows, the exact place of the theater's corner.
   - No shop names and no emblems.
   Metres east (x) and north (y) of the point -115.1348, 36.1245; heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-boulevard-mall-south', {
  name: 'The Boulevard mall, south end',
  category: 'Tourism',
  lng: -115.135301, lat: 36.122878,
  clear: 0, rot: 0,
  note: 'The two former department stores, the wing of 1992 and the garage after pictures published on 5 October 2024 and the mall\'s own floor plan, laid on the outline by us: places good to about 1.4 m, heights to about 1.5 m, the garage to 2 m. ' +
    'Assumed: the roofs, the garage\'s open top deck, its west and south sides, walls no picture shows. Outline is open map data.',
  build: function (K, info) {
    var OX = 45.04, OY = 180.04, G = -1.2, i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#8f8470', glass: '#2a2d2c', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, CREAM = P('#8f836d', .02), EDGE = P('#8d8572', .01), ROOF = P('#847d6d', .01), SHADE = P('#5f594e', .01), TERRA = P('#5a4038', .02), TERRA2 = P('#47342d', .02), PANE = P('#2f4247', .03), PANE2 = P('#2b2f30', .02), LIT = P('#a3937a', .3, '#ffe6c4'), BAR = P('#a29e92', .02), DARK = P('#262524', .01),
      SAGE = P('#66705e', .02), TAN = P('#86755c', .02), BROWN = P('#66503f', .02), BLOCKS = P('#8c8069', .02), LINE = P('#746a57', .02), PALE = P('#9b907a', .02), PEB = P('#514b45', .01), BAND = P('#7a6552', .02), STONE = P('#7f766c', .02), RUST = P('#66392c', .02), YELW = P('#857759', .02), CORN = P('#55302a', .02), BLUE = P('#44546a', .02), BLUEG = P('#53616c', .02), TEAL = P('#40605a', .03), GREEN = P('#5f6c64', .02), GOLD = P('#7a6640', .02),
      REDT = P('#5f332a', .02), PURP = P('#4f4660', .02), CONC = P('#83796a', .02), CONC2 = P('#66574c', .02), DECK = P('#6d685f', .01), GRAY = P('#565a5c', .02), VAULT = P('#7b7f80', .01), RED = P('#74302a', .02), CAGE = P('#2d2d2e', .01);
    function T(p) { return [p[0] + OX, p[1] + OY]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, pts, n, L) { var a = f(0, 0), b = f(0, 1); R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: [b[0] - a[0], b[1] - a[1], 0] }); }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1, L, 0); }
    function cap(r, z, L, down) { if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    // a flat roof behind its wall: outer wall, light edge, inner wall, roof
    function block(a, z, d, L, Rf, z0, e, ed) { var r = ring(a), q = K.offset(r, e || .4); wall(r, z0 == null ? G : z0, z, L); R.asRoof(function () { R.band(r, q, z, z, ed || EDGE); R.cap(q, [], z - d, Rf); }); R.walls(q.slice().reverse(), z - d, z, L, 0); }
    // a solid piece standing out of a front, from u a to b, n n0 to n1; o: a foot, no top and no back
    function out(f, a, b, z0, z1, n0, n1, L, Tp, o) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); if (o) return; strip([f(b, n0), f(a, n0)], z0, z1, L); var r = K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); cap(r, z1, Tp || L); if (z0 > .5) cap(r, z0, SHADE, true); }
    function arch(c, h, z0, zs, rise, m) { var o = [[c - h, z0], [c + h, z0]], q, w; m = m || 8; for (q = 0; q <= m; q++) { w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    // the same arch as a piece with thickness: front face and its rounded top
    function vault(f, c, h, z0, zs, rise, n0, n1, L, Tp, m) { var o = arch(c, h, z0, zs, rise, m), q; poly(f, o, n1, L); strip([f(c - h, n0), f(c - h, n1)], z0, zs, L); strip([f(c + h, n1), f(c + h, n0)], z0, zs, L); var bk = f(0, 0), bo = f(0, 1); R.facePoly(o.map(function (p) { return [f(p[0], n0), p[1]]; }), L, { toward: [bk[0] - bo[0], bk[1] - bo[1], 0] }); var g = o.slice(2), x = f(1, 0), y = f(0, 0);
      R.asRoof(function () { for (q = 0; q < g.length - 1; q++) { var A = g[q], B = g[q + 1], k = (A[0] + B[0]) / 2 - c; R.facePoly([[f(A[0], n1), A[1]], [f(B[0], n1), B[1]], [f(B[0], n0), B[1]], [f(A[0], n0), A[1]]], Tp || L, { toward: [(x[0] - y[0]) * k, (x[1] - y[1]) * k, (A[1] + B[1]) / 2 - zs + .6] }); } }); }
    function tilt(pts, L) { R.asRoof(function () { R.facePoly(pts.map(function (p) { return [T(p), p[2]]; }), L, { toward: [0, 0, 1] }); }); }
    function box(x, y, l, w, a, z0, z1, L, Tp) { var p = T([x, y]); R.box(p[0], p[1], z0, l, w, z1 - z0, a, L, Tp || L); }
    // the frame of the west front, the same as in the other model: u runs south from the entrance's north column
    var E = F([-116.98, 54.105], [-122.44, -45.746]);
    function lines(f, a, b, zs, n, L, h) { zs.forEach(function (z) { on(f, a, b, z - (h || .07), z + (h || .07), n, L); }); }

    /* ================= the wing of 1992: one low roof, the long hall runs north to south ================= */
    var BODY = [[-109.9, -46], [-112.4, -85.4], [-80.9, -87.2], [-81.2, -94.6], [-28, -97.4], [-28.9, -144.1], [-34.9, -143.8], [-38.6, -220.8], [39.2, -223.7], [43.6, -148.6], [51, -148.6], [57, -46]]; block(BODY, 8.2, .5, YELW, ROOF);
    // the tall boxes of the theater, dark red edge, long grooves
    var TALL = [[52.2, -149.1], [57.9, -51], [12, -49], [7, -149.1]]; block(TALL, 13, .8, YELW, ROOF, 7.6, .4, CORN); block([[33, -149], [31.6, -176], [7, -175], [7, -149]], 13, .8, YELW, ROOF, 7.6, .4, CORN); on(F([31.6, -176], [33, -149]), 0, 27, 12.35, 13, .15, CORN); on(F([7, -175], [31.6, -176]), 0, 24.6, 12.35, 13, .15, CORN); block([[42.6, -49.6], [43.2, -30.5], [13.5, -30], [12.4, -48.9]], 12.4, .8, YELW, ROOF, 7.6, .4, CORN);
    var TE = F([52.2, -149.1], [58.5, -40.9]), TN = F([57.9, -51], [12, -49]); on(TE, 0, 98, G, 8, .1, YELW); lines(TE, 0, 98.2, [2.6, 4.6, 6.8, 8.8, 10.8], .16, LINE); on(TE, 0, 98.2, 12.35, 13, .2, CORN); [22, 52, 74].forEach(function (u) { on(TE, u, u + 2.6, G, 2.6, .17, DARK); });
    on(TE, 98.2, TE.L, G, 8.2, .02, YELW); on(TE, 98.2, TE.L, 7.6, 8.2, .16, CORN); on(TN, 0, TN.L, 12.35, 13, .15, CORN); on(F([42.6, -49.6], [43.2, -30.5]), 0, 19, 11.8, 12.4, .15, CORN); on(F([43.2, -30.5], [13.5, -30]), 0, 29.6, 11.8, 12.4, .15, CORN);
    var CN = F([58.5, -40.9], [46.5, -40.4]), CE = F([46.5, -40.4], [47.4, -27.9]); block([[58.5, -40.9], [46.6, -40.4], [46.2, -51], [57.9, -51]], 8.2, .5, YELW, ROOF); block([[46.5, -40.4], [47.4, -27.9], [11, -28.2], [11, -47], [46.2, -47]], 8.4, .5, YELW, ROOF); [CN, CE].forEach(function (f) { on(f, 0, f.L, 7.6, 8.4, .14, CORN); lines(f, 0, f.L, [2.8, 5.4], .06, LINE); }); strip([[47.4, -27.9], [44, -27.8]].map(T), 7.6, 8.4, CORN); on(CN, 1.5, 3.6, G, 2.2, .1, TAN);
    // the theater's corner: brown panels, blue stepped fins, a dark doorway (its exact place along the wall is not certain)
    var TW = F([39.2, -223.7], [43.6, -148.6]); on(TW, 0, TW.L, 7.55, 8.2, .14, CORN); lines(TW, 0, TW.L, [2.7, 5.2], .06, LINE); [[50.6, 53], [61.6, 64]].forEach(function (a) { on(TW, a[0], a[1], G, 7.5, .1, BROWN); });
    [[51.8, 9.3], [57.2, 7.7], [62.8, 9.3]].forEach(function (a) { out(TW, a[0] - .7, a[0] + .7, a[1] - 3.4, a[1] - .5, .1, .6, BLUEG); out(TW, a[0] - .35, a[0] + .35, a[1] - 3.9, a[1], .1, .95, BLUEG); }); out(TW, 53.2, 61.4, 3.6, 4.7, 0, 1.6, YELW); on(TW, 54, 60.6, G, 3.5, .12, DARK); on(TW, 55, 57.4, G, 2.3, .17, LIT); [66, 68.4, 71.6].forEach(function (u) { on(TW, u, u + 1.7, G, 2.2, .1, TAN); });
    // teal glass gables over the long hall, a pyramid where the halls cross
    function gable(x, y, l, h, zb, zr, a) { var c = Math.cos(a), s = Math.sin(a), q = function (u, v, z) { return [x - s * u + c * v, y + c * u + s * v, z]; }, e = [[-1, 1], [1, -1]]; box(x, y, l, h * 2, a + Math.PI / 2, 7.4, zb, CREAM, CREAM);
      e.forEach(function (g) { var v = g[0]; tilt([q(-l / 2, v * h, zb), q(l / 2, v * h, zb), q(l / 2, 0, zr), q(-l / 2, 0, zr)], TEAL); for (var k = 0; k <= 5; k++) { var u = -l / 2 + l * k / 5; tilt([q(u - .1, v * h, zb + .08), q(u + .1, v * h, zb + .08), q(u + .1, 0, zr + .08), q(u - .1, 0, zr + .08)], BAR); }
        R.facePoly([q(v * l / 2, h, zb), q(v * l / 2, -h, zb), q(v * l / 2, 0, zr)].map(function (p) { return [T(p), p[2]]; }), TEAL, { toward: [-s * v, c * v, 0] }); }); }
    gable(-2.8, -207, 15, 5, 9.4, 13, -.09); [-188, -174, -160, -146].forEach(function (y) { gable(-2.6 + (y + 202) * .115, y, 8, 3.6, 8.6, 11, -.09); });
    (function () { var c = [6.4, -124.7], h = 6.2, o = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (q) { return [c[0] + q[0] * h, c[1] + q[1] * h]; }), k; wall(ring(o), 7.4, 9.2, CREAM); for (k = 0; k < 4; k++) { var a = o[k], b = o[(k + 1) % 4], n = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]], to = { toward: [n[0], n[1], 4] }, s = [a[0] + (b[0] - a[0]) * .05, a[1] + (b[1] - a[1]) * .05], t = [b[0] + (a[0] - b[0]) * .05, b[1] + (a[1] - b[1]) * .05]; R.asRoof(function () { R.facePoly([[T(a), 9.2], [T(b), 9.2], [T(c), 14.2]], TEAL, to); R.facePoly([[T(a), 9.28], [T(s), 9.28], [T(c), 14.28]], BAR, to); R.facePoly([[T(b), 9.28], [T(t), 9.28], [T(c), 14.28]], BAR, to); }); } })();
    // a few of the machines that stand on the theater's roof edge
    [[48, -140], [48.6, -131], [49.2, -122]].forEach(function (p) { box(p[0], p[1], 4.4, 2.4, 1.5, 12, 14, GRAY, EDGE); });

    /* ================= the last shop fronts on the parkway ================= */
    (function () { var n = -11.2; on(E, 99.4, 121.6, G, 9.1, n + 1.2, BROWN); out(E, 99.4, 121.9, G, 9.2, n - 6, n + 1.1, BROWN, ROOF); lines(E, 99.4, 121.6, [7.9], n + 1.26, PALE, .22); [[101, 106.4], [109.4, 119.6]].forEach(function (a) { on(E, a[0], a[1], G, 6.4, n + 1.26, SHADE); on(E, a[0] + 1, a[1] - 1, G, 2.8, n + 1.32, PANE2); });
      // the sage tower with blue fins and a teal awning
      out(E, 121.6, 127.8, G, 9.8, n - 5, -5.6, SAGE, ROOF); out(E, 122.3, 127.1, G, 10.6, n, -5.3, BLUEG, ROOF); out(E, 122.8, 126.6, G, 11.4, n, -5, SAGE, ROOF); out(E, 124.2, 125.1, 6.7, 12.7, -8, -4.4, BLUEG); out(E, 121.4, 126.9, 4.2, 5.2, -6, -4.1, BLUEG); on(E, 122.8, 126.2, G, 3.3, -4.95, DARK);
      var a = 121.3, b = 126.6, A = E(a, -5), B = E(b, -5), C = E(b, -2.6), D = E(a, -2.6), aw = P('#2f5a5e', .02); R.asRoof(function () { R.facePoly([[A, 3.9], [B, 3.9], [C, 2.9], [D, 2.9]], aw, { toward: [0, 0, 1] }); }); on(E, a, b, 2.6, 2.95, -2.58, aw);
      // the tan front with three white framed windows over a low tiled patio
      out(E, 127.8, 143.4, G, 8.9, n - 5, n + .05, TAN, ROOF); on(E, 127.8, 143.4, 8.5, 8.95, n + .2, BROWN); [130.4, 134.6, 138.8].forEach(function (s) { on(E, s - 1.5, s + 1.5, 4.8, 7.4, n + .11, PALE); on(E, s - .95, s + .95, 5.2, 6.7, n + .16, PANE2); on(E, s - .06, s + .06, 5.2, 6.7, n + .21, BAR); on(E, s - .95, s + .95, 5.9, 6.02, n + .22, BAR); });
      var e = [E(127.6, -6.3), E(143.8, -6.3), E(143.8, n), E(127.6, n)]; R.asRoof(function () { R.facePoly([[e[0], 3.1], [e[1], 3.1], [e[2], 4.4], [e[3], 4.4]], REDT, { toward: [0, 0, 1] }); }); on(E, 127.6, 143.8, 2.6, 3.12, -6.28, PALE); [128, 131.8, 135.6, 139.4, 143.2].forEach(function (s) { out(E, s - .35, s + .35, G, 2.7, -7.2, -6.5, PALE, null, 1); }); on(E, 128, 143.2, G, 2.7, -7.25, PANE2); strip([E(143.5, -6.5), E(143.5, n)], G, 2.8, PALE); R.facePoly([[e[1], 3.1], [e[2], 4.4], [e[2], 2.7], [e[1], 2.7]], PALE, { toward: [E(1, 0)[0] - E(0, 0)[0], E(1, 0)[1] - E(0, 0)[1], 0] });
    })();
    // the open court between this end and the tall store: cream panels, green band, terracotta edge, glass doors at its end
    (function () { var f = F([-112.4, -85.4], [-80.9, -87.2]), m = 29, w = f.L / m, k; on(f, 0, f.L, G, 4.5, .1, YELW); on(f, 0, f.L, 4.5, 6.05, .06, GREEN); for (k = 1; k < 8; k++) on(f, k * f.L / 8 - .05, k * f.L / 8 + .05, G, 4.5, .14, SHADE); out(f, 0, f.L, 6.05, 7.45, -1, 1.4, TERRA, TERRA); for (k = 0; k < m; k++) on(f, k * w + .2, (k + 1) * w - .2, 6.35, 7.25, 1.45, TERRA2); var g = F([-81, -87.2], [-81.4, -94.6]); on(g, .3, g.L - .3, G, 5, .3, PANE); [.4, 2.4, 4.4, 6.4].forEach(function (u) { on(g, u, u + .12, G, 5, .36, BAR); }); lines(g, .3, g.L - .3, [2.3, 4.9], .4, BAR); })();

    /* ================= the former Macy's: patterned upper floors that stand out over the ground floor ================= */
    var MR = [[-119, -93.3], [-122.3, -143.4], [-36, -143.8], [-28.9, -144.1], [-26.8, -98]], mr = ring(MR), lo = K.offset(mr, 2.6); wall(mr, 4.2, 15.2, BLOCKS); cap(mr, 4.2, SHADE, true); wall(lo, G, 4.25, PEB); (function () { var q = K.offset(mr, .5); R.asRoof(function () { R.band(mr, q, 15.2, 15.2, EDGE); R.cap(q, [], 14.3, ROOF); }); R.walls(q.slice().reverse(), 14.3, 15.2, BLOCKS, 0); })();
    var MN = F([-26.8, -98], [-119, -93.3]), MW = F([-119, -93.3], [-122.3, -143.4]), MS = F([-122.3, -143.4], [-36, -143.8]), ME = F([-28.9, -144.1], [-26.8, -98]);
    [MN, MW, ME].forEach(function (f) { on(f, 0, f.L, 4.2, 5.1, .08, PALE); lines(f, 0, f.L, [6.4, 7.8, 9.2, 10.6, 12, 13.4], .06, LINE, .05); for (var k = 1, m = Math.round(f.L / 6); k < m; k++) on(f, k * f.L / m - .05, k * f.L / m + .05, 5.1, 15.2, .1, LINE); });
    [[83.2, 86.4, 10.4, 12.3], [83.2, 86.4, 6.3, 8], [75.4, 78.8, 10.4, 12.3], [66, 69.4, 10.4, 12.3]].forEach(function (a) { on(MN, a[0], a[1], a[2], a[3], .14, BLUEG); on(MN, (a[0] + a[1]) / 2 - .06, (a[0] + a[1]) / 2 + .06, a[2], a[3], .18, BAR); });
    // the porch on the west side, the footbridge to the garage
    out(MW, 14.2, 35, 3.3, 3.8, -2.6, 4.2, CONC, EDGE); [15, 21.4, 28.2, 34.2].forEach(function (u) { out(MW, u - .35, u + .35, G, 3.3, 2.8, 3.5, BAND, null, 1); }); [[4, 9], [40, 46]].forEach(function (a) { on(MW, a[0], a[1], G, 4.2, -2.54, BAND); }); on(MW, 17, 32, G, 2.7, -2.5, PANE); on(MW, 22.4, 25, G, 2.3, -2.44, LIT);
    (function () { var f = F([-139.4, -120.6], [-120.2, -120.2]), b = K.orient([f(0, 0), f(f.L, 0), f(f.L, -4.3), f(0, -4.3)], true), L = [[4.4, 5.5, CONC], [5.5, 5.8, CONC2], [5.8, 7, CONC]]; L.forEach(function (l) { wall(b, l[0], l[1], l[2]); }); cap(b, 4.4, SHADE, true); cap(b, 6, DECK); R.walls(b.slice().reverse(), 6, 7, CONC, 0); box(-130, -118.3, 1, 3, 0, G, 4.5, BAND); })();
    // the plain upper box, set back from the edge
    block([[-74.6, -104], [-76.4, -142.6], [-42.6, -142.8], [-41, -104.6]], 21.2, .7, CREAM, ROOF, 14);
    // the south part: tall cream plaster with a gray edge, a stone doorway with an arch, small square tiles
    var SB = [[-120.4, -160], [-120.9, -172.2], [-77.5, -175.1], [-77.5, -160]]; block(SB, 16, .7, CREAM, ROOF); block([[-119.4, -143.4], [-120.4, -160.2], [-77.5, -160.2], [-77.5, -143.4]], 12.8, .6, CREAM, ROOF);
    var SF = F([-120.9, -172.2], [-77.5, -175.1]), SW = F([-120.4, -160], [-120.9, -172.2]), SE = F([-77.5, -175.1], [-77.5, -160]), SX = F([-77.5, -160], [-77.5, -143.8]); [SF, SW, SE].forEach(function (f) { out(f, 0, f.L, 15.2, 16.02, -.5, .5, STONE); lines(f, 0, f.L, [8.6], .06, LINE); });
    [[.6, 3.8], [5, 10], [22.6, 27.8], [29.4, 34.6]].forEach(function (a) { on(SF, a[0], a[1], G, 4.2, .06, BAND); lines(SF, a[0], a[1], [1.2, 2.4, 3.5], .1, CONC2, .05); }); lines(SF, 35.4, SF.L, [1.2, 2.4, 3.5], .06, BAND);
    [6.4, 17.4, 28, 39].forEach(function (u) { on(SF, u - .8, u + .8, 11.4, 13, .06, PALE); on(SF, u - .5, u + .5, 11.7, 12.7, .11, BLUEG); });
    out(SF, 11.7, 21.7, G, 9, 0, .6, STONE); out(SF, 13.2, 20.2, G, 10.7, 0, .75, STONE); poly(SF, arch(16.7, 2.9, 5.2, 6.2, 2.7), .82, RUST); on(SF, 13.9, 19.5, G, 5.2, .84, PANE); [13.9, 15.3, 16.7, 18.1, 19.4].forEach(function (u) { on(SF, u - .05, u + .05, G, 5.2, .9, BAR); }); lines(SF, 13.9, 19.5, [2.3, 3.7], .92, BAR, .05); on(SF, 15.4, 18, G, 2.2, .88, LIT);
    [[2.4, 4], [7, 12.4]].forEach(function (a) { on(SX, a[0], a[1], 8.6, 10.6, .1, PANE2); on(SX, a[0], a[1], 4.6, 6, .1, PANE2); }); lines(SX, 0, SX.L, [7.2], .06, LINE); on(SX, 0, SX.L, 12.3, 12.82, .12, STONE);
    // the loading yard behind it: open to the sky, dark docks under the overhang, two brown walls
    lines(MS, 45, MS.L, [6.4, 7.8, 9.2, 10.6, 12, 13.4], .06, LINE, .05); on(MS, 45, MS.L, 4.2, 5.1, .08, PALE); [[47, 56], [58, 68], [70, 80]].forEach(function (a) { on(MS, a[0], a[1], G, 3.8, -2.5, DARK); });
    [[[-77.4, -171], [-66, -171.4], [-66, -160]], [[-38.9, -190], [-36.4, -146]]].forEach(function (w) { var a = w.map(T); strip(a, G, 4.4, BAND); strip(a.slice().reverse(), G, 4.4, BAND); });

    /* ================= the former Dillard's ================= */
    block([[-72.2, -301.1], [-12.4, -304.5], [-12.4, -307.9], [-.3, -308.3], [.2, -305], [45.5, -307.4], [49.9, -226.4], [-67.8, -219.4]], 12.3, .8, TAN, ROOF);
    var DW = F([-67.8, -219.4], [-72.2, -301.1]), DE = F([45.5, -307.4], [49.9, -226.4]), DS = F([-12.4, -307.9], [-.3, -308.3]), DN = F([49.9, -226.4], [-67.8, -219.4]);
    [[DW, DW.L], [DE, DE.L], [F([-72.2, -301.1], [-12.4, -304.5]), 59], [F([.2, -305], [45.5, -307.4]), 45]].forEach(function (q) { lines(q[0], 0, q[1], [7.2], .06, LINE); on(q[0], 0, q[1], 11.95, 12.32, .1, LINE); });
    // west: two blue doorways, one with a disc and one with a round top, long windows, patterned bands
    out(DW, 15.6, 22.8, G, 8.2, 0, .9, BLUE); vault(DW, 19.2, 2.1, G, 8.2, 1.2, 0, .95, BLUE, BLUE); on(DW, 17.2, 21.2, 4, 6.6, 1, RUST); on(DW, 17.2, 21.2, G, 3.4, 1, PANE2); vault(DW, 37, 7.3, G, 8.6, 1.9, 0, 1.2, BLUE, BLUE); on(DW, 32, 42, 4, 7.2, 1.26, RUST); on(DW, 31.4, 42.6, G, 3.4, 1.26, PANE2); on(DW, 35.6, 38.4, G, 2.6, 1.32, LIT);
    [[23.4, 29.2], [45, 55.4]].forEach(function (a) { on(DW, a[0], a[1], 4.3, 5.5, .06, RUST); on(DW, a[0], a[1], 3.6, 4.3, .06, STONE); on(DW, a[0], a[1], G, 3.4, .06, PANE2); on(DW, (a[0] + a[1]) / 2 - .4, (a[0] + a[1]) / 2 + .4, G, 3.4, .1, TAN); }); on(DW, 45, 57.6, 6.3, 8.2, .12, PANE); [48.2, 51.3, 54.5].forEach(function (u) { on(DW, u - .07, u + .07, 6.3, 8.2, .17, BAR); });
    // the stepped corner at the south: blue, yellow, violet
    out(DW, 64.2, 71, G, 11.6, -4, 2.2, BLUE, ROOF); out(DW, 64.1, 71.1, 11.6, 12.2, -4, 2.3, GREEN); out(DW, 64, 71.2, 12.2, 13, -4, 2.4, PURP, ROOF); out(DW, 71, 73, G, 14.2, -3, 3.2, GOLD); out(DW, 73, 78.4, G, 9.6, -4, 4.4, GOLD, ROOF); vault(DW, 74.6, 2.6, 9.6, 13.4, 1.6, -3, 2.6, GOLD, GOLD); out(DW, 72.8, 78.6, 4, 5.2, 4, 6.2, PURP); on(DW, 73.8, 77.6, G, 3.4, 4.46, PANE2); out(DW, 78.4, 83.4, G, 11.2, -3, 2.8, BLUE, ROOF); out(DW, 78.3, 83.5, 11.2, 12.2, -3, 2.9, GREEN);
    // east: the great arch with a barrel roof behind it, a rust red panel in a deep reveal, a dark stone doorway
    vault(DE, 36.6, 6.4, G, 11.2, 6.4, -20, 1.6, CREAM, VAULT, 12); poly(DE, arch(36.6, 4.6, G, 11, 4.6, 12), 1.66, SHADE); poly(DE, arch(36.6, 3.5, 5.6, 11, 3.5, 10), 1.72, RUST); out(DE, 31.6, 41.6, 5, 5.7, 1.6, 2.9, CREAM); on(DE, 33.4, 39.8, G, 5, 1.74, STONE); on(DE, 34.8, 38.4, G, 3.2, 1.8, PANE2); on(DE, 35.6, 37.6, G, 2.3, 1.86, LIT);
    [[49, 53.6, 6.4, 8], [57, 59.4, 6.3, 7.9], [21, 23.4, 6.3, 7.9]].forEach(function (a) { on(DE, a[0], a[1], a[2], a[3], .1, PANE2); on(DE, (a[0] + a[1]) / 2 - .06, (a[0] + a[1]) / 2 + .06, a[2], a[3], .14, BAR); }); [[46.8, 47.6], [54.6, 55.4]].forEach(function (a) { on(DE, a[0], a[1], 0, 12.2, .12, CREAM); }); out(DE, 45.6, 50.4, G, 3.2, 0, 3.4, BROWN);
    // the black cage with the machines, the plain annex, the wall of the service yard
    out(DE, 58.8, 73.4, G, 6, .4, 5.4, CAGE); for (i = 1; i < 6; i++) on(DE, 58.8 + i * 2.43 - .07, 58.8 + i * 2.43 + .07, G, 6, 5.46, GRAY); [2, 4].forEach(function (z) { on(DE, 58.8, 73.4, z - .06, z + .06, 5.5, GRAY); });
    block([[56.4, -228], [56.8, -218.2], [40, -217.4], [39.6, -227]], 10.8, .5, TAN, ROOF); lines(F([56.4, -228], [56.8, -218.2]), 0, 9.8, [3.6, 4.4], .06, LINE); (function () { var y = [[56.8, -218.2], [57.9, -200.1], [41, -199.2]].map(T); strip(y, G, 4.6, TAN); strip(y.slice().reverse(), G, 4.6, SHADE); })();
    // south: the plain doorway in the middle
    on(DS, 0, DS.L, 8, 12.3, .06, TAN); on(DS, 2, DS.L - 2, G, 3.4, .08, PANE2); out(DS, 1, DS.L - 1, 3.6, 4.4, 0, 2, BROWN);

    /* ================= the open gate house beside it: two brown towers, a round canopy between them ================= */
    (function () { var f = F([-71.6, -209.8], [-72.4, -221.2]), k, l = f.L; [[0, 3], [l - 3, l]].forEach(function (a, m) { out(f, a[0], a[1], G, 9.6, -3.2, 0, TAN, ROOF); out(f, a[0] - .1, a[1] + .1, 7, 9.7, -3.3, .1, BROWN); out(f, a[0] - .1, a[1] + .1, G, 1.4, -3.3, .1, BROWN); on(f, a[0] + 1, a[1] - 1, 1.9, 6, .16, RUST); var c = m ? a[0] + .6 : a[1] - .6; [[-.5, 10.1], [0, 10.7], [.5, 11.1]].forEach(function (q) { out(f, c + q[0] * (m ? 1 : -1) - .22, c + q[0] * (m ? 1 : -1) + .22, 7.6, q[1], 0, .7, RED); }); });
      function bow(z0, z1, L, r) { var a = [], q; for (q = 0; q <= 8; q++) { var t = Math.PI * q / 8; a.push(f(l / 2 - Math.cos(t) * (l / 2 - 2.6), -.4 + Math.sin(t) * r)); } strip(a, z0, z1, L); var g = K.orient(a, true); cap(g, z1, EDGE); cap(g, z0, SHADE, true); } bow(3.7, 5, TAN, 2.4); bow(6.9, 7.8, TAN, 2.2); bow(7.8, 8, RED, 2.3); [5.4, 5.9, 6.4].forEach(function (z) { bow(z, z + .1, BAR, 2.2); });
      on(f, 3, l - 3, 8, 9.8, -.3, REDT); strip([f(l - 3, -.35), f(3, -.35)], 8, 9.8, REDT); on(f, 3, l - 3, 9.7, 9.85, -.24, RED); on(f, l / 2 - .5, l / 2 + .5, 5.6, 8.4, 2.3, RED); var b = K.orient([f(.4, -3), f(l - .4, -3), f(l - .4, -14), f(.4, -14)], true); wall(b, 3.8, 4.4, BROWN); cap(b, 4.4, ROOF); cap(b, 3.8, SHADE, true); [[1, -13.4], [l - 1, -13.4]].forEach(function (p) { var o = f(p[0], p[1]); R.walls(K.circle(o[0], o[1], .4, 6), G, 3.9, BROWN, 0); }); })();

    /* ================= the parking garage by the parkway: two open floors and an open deck on top (the deck is assumed) ================= */
    (function () { var g = [[-135.8, -57.7], [-191.3, -54.9], [-196.6, -165], [-141.6, -167.9]], r = ring(g), q = K.offset(r, .9), k; [[3.6, 5.8], [7, 9.35]].forEach(function (z) { wall(r, z[0], z[1], CONC); wall(K.offset(r, -.05), z[0] + .75, z[0] + 1.1, CONC2); cap(r, z[0], SHADE, true); }); wall(q, G, 7.2, DARK); R.asRoof(function () { R.band(r, q, 5.8, 5.8, DECK); });
      g.forEach(function (a, m) { var b = g[(m + 1) % 4], f = F(b, a), n = Math.round(f.L / 9.2); for (k = 0; k <= n; k++) { var u = Math.min(f.L - .5, Math.max(.5, k * f.L / n)); on(f, u - .45, u + .45, G, 7, -.2, CONC2); } });
      // the top: dark concrete 1.1 m down behind its edge wall, pale stall lines in an edge row, two double rows and an edge row, lanes between
      var TOP = P('#55534e', .01), MARK = P('#8f8b82', .01), zt = 8.25, L = 110.3, W = 55.3, e = K.offset(r, .35); R.asRoof(function () { R.band(r, e, 9.35, 9.35, CONC); }); cap(e, zt, TOP); R.walls(e.slice().reverse(), zt, 9.35, CONC2, 0);
      function at(s, w) { s /= L; w /= W; var a = [0, 1].map(function (c) { return (g[0][c] * (1 - w) + g[1][c] * w) * (1 - s) + (g[3][c] * (1 - w) + g[2][c] * w) * s; }); return [a[0], a[1], zt + .08]; }
      function mark(s0, s1, w0, w1) { tilt([at(s0, w0), at(s1, w0), at(s1, w1), at(s0, w1)], MARK); }
      [[.7, 5.9, 4, 38], [13.5, 23.9, 9.4, 34], [31.5, 41.9, 9.4, 34], [49.4, 54.6, 4, 38]].forEach(function (a) { for (k = 0; k <= a[3]; k++) mark(a[2] + k * 2.7 - .08, a[2] + k * 2.7 + .08, a[0], a[1]); if (a[1] - a[0] > 8) mark(a[2], a[2] + a[3] * 2.7, (a[0] + a[1]) / 2 - .08, (a[0] + a[1]) / 2 + .08); });
      // the open stair at the corner toward the mall: two round landings and a round post
      var c = T([-134.8, -58.4]); [2.6, 5.8].forEach(function (z) { var o = K.circle(c[0], c[1], 2.7, 10); wall(o, z, z + 1.3, CONC); cap(o, z, SHADE, true); cap(o, z + .3, DECK); R.walls(o.slice().reverse(), z + .3, z + 1.3, CONC2, 0); }); var p = K.circle(c[0] + 2.5, c[1] - .6, .55, 8); wall(p, G, 8.8, CONC); cap(p, 8.8, CONC); })();

    var r = R.finish();
    // two small squares around the middles of the map's own two halves of the garage: no point of the far ground lies in them
    r.masks = [[[-156.35, -115.4], [-142.4, -115.4], [-142.4, -101.6], [-156.35, -101.6]], [[-187.1, -115.4], [-173.3, -115.4], [-173.3, -101.6], [-187.1, -101.6]]].map(ring);
    // five of the map's own trees stand in a door or a wall
    r.plants = [[48.1, -260.1], [52.7, -39.8], [-69.6, -235.3], [-38.7, -199.3], [-165.3, -167]].map(function (p) { return ring([[p[0] - 1.5, p[1] - 1.5], [p[0] + 1.5, p[1] - 1.5], [p[0] + 1.5, p[1] + 1.5], [p[0] - 1.5, p[1] + 1.5]]); });
    return r;
  }
});
})();
