/* Landmark: Durango Casino & Resort, South Durango Drive at the 215, 89148: the hotel tower, the casino, the entrance canopy and the north garage. Not a project: no dot, no card.
   The south garage with the south expansion is l-durango-south.js, the pool court is l-durango-pool.js.
   Sources, every figure and its error: models/notes-zip-w24.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The engineer's site plan of June 2025 was laid on it by us, good to about 2.2 m.
   - The tower: 15 stories, 216 feet (65.8 m) (Wikipedia). Its front, its south and north ends, the roof and the name after photographs of the building time and of the finished house, measured by us: places to about half a meter, heights to about 0.4 m.
   - The casino: walls after the outline, heights from the photographs to about 1 to 2 m.
   - The north garage: four rows of openings and four bands, as pictured; the deck height is ours.
   - Assumed: the tower's back, the casino's west side with the docks, all flat roofs (their surface is the map's usual roof look), the garage's top deck and which side its pierced screen stands on.
   - No names of restaurants or sponsors. The north expansion is project 2236 and is not drawn here.
   Metres east (x) and north (y) of the point -115.2835, 36.0650; heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-durango', {
  name: 'Durango Casino & Resort',
  category: 'Tourism',
  lng: -115.282810, lat: 36.063649,
  clear: 0, rot: 0,
  note: 'The hotel tower after photographs, measured by us: places good to about half a meter, heights to about 0.4 m. The casino on our map\'s outline, its heights good to about 1 to 2 m. ' +
    'Assumed: the tower\'s back, the west side of the casino, all flat roofs, the garage\'s top deck and the side its pierced screen stands on. Outline is open map data.',
  build: function (K, info) {
    var OX = -62.03, OY = 149.96, G = -2.2, i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#93866e', glass: '#28221e', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, STONE = P('#9a8c74', .03), FRAME = P('#a3967e', .03), PIER = P('#94866c', .03), LINE = P('#7d715c', .01), EDGE = P('#8d8572', .01), ROOF = R.L.roof(.13, 0, 1, 2), ROOF2 = R.L.roof(.4, 0, 1, 0), ROOF3 = R.L.roof(.27, 0, 1, 4), ROOF4 = R.L.roof(.54, 0, 1, 1), ROOF5 = R.L.roof(.135, 0, 1, 5), SHADE = P('#5f594e', .01), GLASS = P('#2b241f', .02), GLASS2 = P('#38302a', .02), LIT = P('#a3937a', .3, '#ffe6c4'), BLACK = P('#211e1c', .01),
      WOOD = P('#7a5535', .05), WOOD2 = P('#5c4230', .03), STUC = P('#8f836d', .02), STUC2 = P('#978b75', .02), LEVEL = P('#8a7c66', .02), RUST = P('#5e3a2a', .02), DARK = P('#34302d', .01), DARK2 = P('#292624', .01), HEDGE = P('#33402a', .01), PALE = P('#a3967e', .03), BACK = P('#80745f', .02), CONC = P('#83796a', .02), TAN = P('#8b7b61', .02), DECK = P('#5c5852', .01), MARK = P('#8b877c', .01), CORE = P('#2f2b28', .01), COL = P('#6d675d', .01), POST = P('#a19a8a', .02);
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
    function block(a, z, d, L, Rf, z0, e, ed) { var r = ring(a), q = K.offset(r, e || .4); wall(r, z0 == null ? G : z0, z, L); R.asRoof(function () { R.band(r, q, z, z, ed || EDGE); sheet(q, z - d, Rf); }); R.walls(q.slice().reverse(), z - d, z, L, 0); }
    // a solid piece standing out of a front, from u a to b, n n0 to n1; o: a foot, no top and no back
    function out(f, a, b, z0, z1, n0, n1, L, Tp, o) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); if (o) return; strip([f(b, n0), f(a, n0)], z0, z1, L); var r = K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); cap(r, z1, Tp || L); if (z0 > .5) cap(r, z0, SHADE, true); }
    function arch(c, h, z0, zs, rise, m) { var o = [[c - h, z0], [c + h, z0]], q, w; m = m || 8; for (q = 0; q <= m; q++) { w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    // the same arch as a piece with thickness: front face and its rounded top
    function vault(f, c, h, z0, zs, rise, n0, n1, L, Tp, m) { var o = arch(c, h, z0, zs, rise, m), q; poly(f, o, n1, L); strip([f(c - h, n0), f(c - h, n1)], z0, zs, L); strip([f(c + h, n1), f(c + h, n0)], z0, zs, L); var bk = f(0, 0), bo = f(0, 1); R.facePoly(o.map(function (p) { return [f(p[0], n0), p[1]]; }), L, { toward: [bk[0] - bo[0], bk[1] - bo[1], 0] }); var g = o.slice(2), x = f(1, 0), y = f(0, 0);
      R.asRoof(function () { for (q = 0; q < g.length - 1; q++) { var A = g[q], B = g[q + 1], k = (A[0] + B[0]) / 2 - c; R.facePoly([[f(A[0], n1), A[1]], [f(B[0], n1), B[1]], [f(B[0], n0), B[1]], [f(A[0], n0), A[1]]], Tp || L, { toward: [(x[0] - y[0]) * k, (x[1] - y[1]) * k, (A[1] + B[1]) / 2 - zs + .6] }); } }); }
    function tilt(pts, L) { R.asRoof(function () { R.facePoly(pts.map(function (p) { return [T(p), p[2]]; }), L, { toward: [0, 0, 1] }); }); }
    // the kit's own roof surface: sheet laps and quiet patches, without its painted skylights and machine yards (shades .13 .27 .4 .54, edge 1, flat pieces)
    function sheet(r, z, L) { K.triangulate(r, []).forEach(function (t) { R.facePoly(t.map(function (p) { return [p, z]; }), L, { toward: [0, 0, 1] }); }); }
    function box(x, y, l, w, a, z0, z1, L, Tp) { var p = T([x, y]); R.box(p[0], p[1], z0, l, w, z1 - z0, a, L, Tp || L); }
    // a window with its white cross bars, m columns and k rows
    function win(f, a, b, z0, z1, n, L, m, k, W) { on(f, a, b, z0, z1, n, L); var q; for (q = 0; q <= m; q++) on(f, a + (b - a) * q / m - W, a + (b - a) * q / m + W, z0, z1, n + .05, BAR); for (q = 0; q <= k; q++) on(f, a, b, z0 + (z1 - z0) * q / k - W, z0 + (z1 - z0) * q / k + W, n + .09, BAR); }
    function lines(f, a, b, zs, n, L, h) { zs.forEach(function (z) { on(f, a, b, z - (h || .07), z + (h || .07), n, L); }); }
    function slab(a, z0, z1, L, Tp, Bt) { var r = ring(a); wall(r, z0, z1, L); cap(r, z1, Tp || L); cap(r, z0, Bt || SHADE, true); }

    /* ================= the hotel tower ================= */
    var zk = function (k) { return 11.28 + (13 - k) * 3.206; }, GT = 53.8, PT = 55.75, FT = 8.6;
    var XE = 51.8, XW = 29, YS = -265.7, YN = -205.7, YT = -268.9;
    block([[XE, YS], [XE, YN], [XW, YN], [XW, YT], [45.1, YT], [45.1, YS]], PT, .9, STONE, ROOF, G, .5, FRAME);
    var E = F([XE, YS], [XE, YN]), N = F([XE, YN], [XW, YN]), S1 = F([45.1, YS], [XE, YS]), S2 = F([XW, YT], [45.1, YT]), W = F([XW, YN], [XW, YT]);
    function pane(f, a, b, z0, z1, n) { on(f, a, b, z0, z1, n || .05, GLASS); }
    // the broken grid of two story blocks at the south end of the front
    var odd = [[2.4, 4.7], [6, 14.4], [15.65, 20.45], [21.85, 24.1]], even = [[2.3, 10.77], [12, 15.63], [16.85, 24.13]], r, z0, z1;
    for (r = 1; r <= 7; r++) { z1 = r === 1 ? GT : zk(2 * r - 2) - .6; z0 = r === 7 ? FT : zk(2 * r); (r % 2 ? odd : even).forEach(function (a) { pane(E, a[0], a[1], z0, z1); on(E, a[0], a[1], zk(2 * r - 1) - .1, zk(2 * r - 1) + .1, .09, GLASS2); }); }
    // the smooth glass field, the narrow strip, the right field with the white band low down
    [[25.37, 39.8], [41.1, 44.56]].forEach(function (a) { pane(E, a[0], a[1], FT, GT); }); pane(E, 49.5, 59.9, zk(10), GT); [[49.6, 54.4], [55.6, 58]].forEach(function (a) { pane(E, a[0], a[1], FT, zk(10) - .6); });
    for (i = 2; i <= 13; i++) { on(E, 25.37, 39.8, zk(i) - .1, zk(i) + .1, .09, GLASS2); on(E, 41.1, 44.56, zk(i) - .1, zk(i) + .1, .09, GLASS2); if (i < 10) on(E, 49.5, 59.9, zk(i) - .1, zk(i) + .1, .09, GLASS2); }
    [28.4, 31.4, 34.4, 37.2].forEach(function (u) { on(E, u - .06, u + .06, FT, GT, .08, GLASS2); }); [52.9, 56.4].forEach(function (u) { on(E, u - .06, u + .06, zk(10), GT, .08, GLASS2); });
    // the open terrace on the top floor
    on(E, 6.15, 14.25, zk(1) + .75, GT - .1, .13, BLACK); on(E, 15.75, 16.9, zk(1) + .75, GT - .1, .13, BLACK); on(E, 10, 10.35, zk(1) + .7, GT, .18, FRAME); on(E, 6.6, 9.4, zk(1) + 1.6, GT - .9, .17, WOOD);
    // the tall stone pier with its raised head
    out(E, 44.6, 49.45, FT, 57.65, -.9, .35, PIER, EDGE); out(E, 39.78, 44.6, 55.7, 57.65, -.9, .35, PIER, EDGE);
    for (i = 0; i < 14; i++) { on(E, 44.6 + (i % 3) * .7, 47.4 + (i % 4) * .6, 13 + i * 3.1, 13.16 + i * 3.1, .4, LINE); }
    lines(E, 0, 44.6, [PT - 1.9], .06, LINE, .05); lines(E, 49.5, 60, [PT - 1.9], .06, LINE, .05);
    // the narrow south end: two dark window slits, grooves between the stone panels
    pane(S1, 2.6, 4.65, FT, GT); pane(S2, 11.5, 13, 5, PT - 1.6); [12, 20, 28, 36, 44, 52].forEach(function (z) { on(S2, 0, 11.3, z, z + .12, .05, LINE); on(S2, 13.2, 16.1, z + 2, z + 2.12, .05, LINE); }); on(S2, 6, 6.12, 5, PT, .05, LINE);
    // the north end: dark glass under the stone band, small balconies at its west corner
    pane(N, .15, 22.6, 11.5, GT); for (i = 2; i <= 12; i++) on(N, .15, 22.6, zk(i) - .1, zk(i) + .1, .09, GLASS2); [5.8, 11.4, 17].forEach(function (u) { on(N, u - .06, u + .06, 11.5, GT, .08, GLASS2); });
    [2, 3, 4, 5].forEach(function (k) { out(N, 20.4, 22.8, zk(k) - .2, zk(k) + .9, .1, 1.3, FRAME); });
    // the back: in no picture; plain dark glass, floor by floor, in a stone frame
    pane(W, 2, 60.6, 11.5, GT); for (i = 1; i <= 12; i++) on(W, 2, 60.6, zk(i) - .14, zk(i) + .14, .1, LINE);
    // a few rooms with the light on
    [[31.6, 5], [38, 9], [52, 3], [57, 7], [26, 12], [8, 6], [21.9, 8]].forEach(function (a) { on(E, a[0], a[0] + 1.2, zk(a[1]) + .5, zk(a[1]) + 2.7, .12, LIT); });
    // the set back stone wall under the roof
    var XF = 51.15, XB = 31, Y0 = -264.2, Y1 = -208.3, YV = -245.7, ZS = 62.1, ZV = 61.7, ZN = 65.8, TH = 1.45;
    var top = function (y) { return y < YV ? ZV + (ZS - ZV) * (YV - y) / (YV + 269.4) : ZV + (ZN - ZV) * (y - YV) / (-206.2 - YV); }, u0 = -206.2;
    function side(x, d, L) { R.facePoly([[T([x, Y0]), PT - 1], [T([x, Y1]), PT - 1], [T([x, Y1]), top(Y1) - TH], [T([x, YV]), top(YV) - TH], [T([x, Y0]), top(Y0) - TH]], L, { toward: [d, 0, 0] }); }
    side(XF, 1, FRAME); side(XB, -1, STONE); [[Y0, -1], [Y1, 1]].forEach(function (q) { R.facePoly([[T([XB, q[0]]), PT - 1], [T([XF, q[0]]), PT - 1], [T([XF, q[0]]), top(q[0]) - TH], [T([XB, q[0]]), top(q[0]) - TH]], FRAME, { toward: [0, q[1], 0] }); });
    var U = F([XF, YS], [XF, YN]); lines(U, 2, 32, [58.1], .05, LINE, .06); lines(U, 14, 57, [57.2], .05, LINE, .06); lines(U, 34, 57.2, [62], .05, LINE, .06);
    // the roof: thin, level from front to back, rising to both ends
    var ys = [-269.4, YV, u0], XR = 51.95, XQ = 28.8;
    for (i = 0; i < 2; i++) { var a = ys[i], b = ys[i + 1], za = top(a), zb = top(b);
      R.asRoof(function () { var q = [[T([XQ, a]), za], [T([XR, a]), za], [T([XR, b]), zb], [T([XQ, b]), zb]]; if (zb > za) q = q.slice(2).concat(q.slice(0, 2)); R.facePoly(q, ROOF5, { toward: [0, 0, 1] }); });
      R.facePoly([[T([XQ, a]), za - TH], [T([XR, a]), za - TH], [T([XR, b]), zb - TH], [T([XQ, b]), zb - TH]], WOOD, { toward: [0, 0, -1] });
      [[XR, 1], [XQ, -1]].forEach(function (q) { R.facePoly([[T([q[0], a]), za - TH], [T([q[0], b]), zb - TH], [T([q[0], b]), zb], [T([q[0], a]), za]], FRAME, { toward: [q[1], 0, 0] }); }); }
    [[ys[0], -1], [ys[2], 1]].forEach(function (q) { var z = top(q[0]); R.facePoly([[T([XQ, q[0]]), z - TH], [T([XR, q[0]]), z - TH], [T([XR, q[0]]), z], [T([XQ, q[0]]), z]], FRAME, { toward: [0, q[1], 0] }); });
    // the name: letters 2.2 m high, 21 m long; and the plant on the north side
    (function () { var h = 2.25, w = .46, z = 58.85, x = 33.75, n = .45, arc = function (cx, cz, rx, rz, a, b, m) { var o = [], q; for (q = 0; q <= m; q++) { var t = (a + (b - a) * q / m) * Math.PI / 180; o.push([cx + rx * Math.cos(t), cz + rz * Math.sin(t)]); } return o; }, k = w / 2, t = h - k;
      function stroke(pts, ww) { for (var q = 0; q < pts.length - 1; q++) { var A = pts[q], B = pts[q + 1], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), ox = -dz / l * (ww || w) / 2, oz = dx / l * (ww || w) / 2, ex = dx / l * .05, ez = dz / l * .05; poly(U, [[x + A[0] - ex + ox, z + A[1] - ez + oz], [x + A[0] - ex - ox, z + A[1] - ez - oz], [x + B[0] + ex - ox, z + B[1] + ez - oz], [x + B[0] + ex + ox, z + B[1] + ez + oz]], n, BLACK); } }
      var bowl = [[k, k], [.8, k]].concat(arc(.8, h / 2, 1, h / 2 - k, -80, 80, 6), [[.8, t], [k, t]]);
      stroke([[k, 0], [k, h]]); stroke(bowl); x += 3.1; // D
      stroke([[k, h], [k, .85]].concat(arc(1, .85, 1 - k, .85 - k, 180, 360, 6), [[2 - k, h]])); x += 3.1; // U
      stroke([[k, 0], [k, h]]); stroke([[k, t], [.9, t]].concat(arc(.9, t - .5, .62, .5, 80, -80, 4), [[.9, t - 1], [k, t - 1]])); stroke([[.8, t - 1], [1.65, 0]]); x += 2.85; // R
      stroke([[.15, 0], [1.1, h], [2.05, 0]]); stroke([[.5, .65], [1.7, .65]], .36); x += 3.2; // A
      stroke([[k, 0], [k, h]]); stroke([[k, h - .2], [1.95 - k, .2]]); stroke([[1.95 - k, 0], [1.95 - k, h]]); x += 3; // N
      stroke(arc(1.15, h / 2, 1.15 - k, h / 2 - k, 48, 345, 9).concat([[2.15, 1], [1.3, 1]])); x += 3; // G
      stroke(arc(1.2, h / 2, 1.2 - k, h / 2 - k, 0, 360, 12)); // O
    })();
    (function () { var f = F([XF, Y1], [XB, Y1]), c = 7, z = 57; [[-78, 2.9], [-58, 4], [-39, 4.7], [-19, 5.2], [0, 5.5], [19, 5.2], [39, 4.7], [58, 4], [78, 2.9]].forEach(function (q) { var a = q[0] * Math.PI / 180, s = Math.sin(a), k = Math.cos(a), w = .36, m = q[1] * .55; poly(f, [[c + s * .7 - k * .12, z + k * .7 + s * .12], [c + s * m - k * w, z + k * m + s * w], [c + s * q[1], z + k * q[1]], [c + s * m + k * w, z + k * m - s * w], [c + s * .7 + k * .12, z + k * .7 - s * .12]], .4, BLACK); }); })();

    /* ================= the casino: low blocks of different heights on our map's outline ================= */
    // the west side with the docks: no picture shows it, plain
    block([[-15.9, -92], [-15.9, -164.4], [-19.3, -164.4], [-19.3, -255.4], [-7.7, -255.4], [-7.7, -265], [10.6, -265], [10.6, -255.4], [29.5, -255.4], [29.5, -205], [57.4, -205], [57.4, -86.9], [50, -86.9], [50, -92]], 9.6, .6, BACK, ROOF2, G, .4, EDGE);
    // the gaming floor under one long roof
    block([[57, -94.4], [78.6, -94.6], [93.1, -108.6], [143.7, -109.1], [143.7, -102.8], [165, -103.1], [165, -173], [155.8, -173.1], [156.3, -192.3], [162, -191.8], [164.9, -215], [164.9, -224.1], [171.2, -224.1], [171.2, -247.2], [99.8, -246.7], [99.8, -240], [57, -240]], 11.8, .7, STUC, ROOF, G, .5, EDGE);
    // the lobby beside the tower and the smooth box south of it, with a dark thin roof over its windows
    block([[29.5, -255.4], [45, -255.4], [45, -262], [68.5, -262], [68.5, -240], [52.2, -240], [52.2, -205.4], [58, -205.4], [58, -200], [29.5, -200]], 9.4, .5, STONE, ROOF4, G, .4, EDGE);
    block([[60, -255.6], [99.8, -255.9], [99.8, -232], [60, -232]], 12.2, .7, STUC2, ROOF3, G, .5, EDGE);
    var BX = F([60, -255.6], [99.8, -255.9]); on(BX, 14, 32, G, 5.4, .06, GLASS); for (i = 0; i <= 6; i++) on(BX, 14 + i * 3 - .07, 14 + i * 3 + .07, G, 5.4, .11, LIT); out(BX, 8.8, 41.2, 5.6, 6.5, 0, 1.6, DARK); 
    // white wall, rust wall and wood panels: the 2023 south front, seen above the roof of the expansion
    var SF = F([99.8, -246.7], [171.2, -247.2]); on(SF, 0, 7, G, 11.8, .05, STUC2); on(SF, 7, 33, G, 11.4, .3, STONE); lines(SF, 7, 33, [10.5, 10.95], .35, LINE, .04); out(SF, 46.5, 60.5, G, 12.6, -1, .4, RUST, RUST); [[61.5, 64.2], [66, 68.7]].forEach(function (q) { on(SF, q[0], q[1], G, 11, .08, WOOD2); });
    // the east walls: fine level lines, a stone foot; the block that carried a sponsor's sign
    var SP = [[181.3, -179.8], [186.2, -161.5], [179.9, -159.6], [183.3, -146.6], [189.5, -148], [193.6, -132.8], [172, -127], [150, -127], [150, -172.8], [155.8, -173.1]]; block(SP, 13, .7, LEVEL, ROOF3, G, .5, EDGE);
    [[[181.3, -179.8], [186.2, -161.5]], [[186.2, -161.5], [179.9, -159.6]], [[179.9, -159.6], [183.3, -146.6]], [[183.3, -146.6], [189.5, -148]], [[189.5, -148], [193.6, -132.8]], [[155.8, -173.1], [181.3, -179.8]], [[193.6, -132.8], [172, -127]]].forEach(function (q, k) { var f = F(q[0], q[1]); lines(f, 0, f.L, k === 6 ? [11.6, 12.3] : [7.7, 9, 10.3, 11.6], .05, LINE, .05); if (k !== 6) on(f, 0, f.L, G, 6.4, .12, STONE); });
    // the curved wall behind the patio
    (function () { var A = [170, -102.4], B = [177.3, -117.5], C = [173.1, -135.8], o = [], q; for (q = 0; q <= 8; q++) { var t = q / 8, l0 = (t - .46) * (t - 1) / .46, l1 = t * (t - 1) / (.46 * -.54), l2 = t * (t - .46) / .54; o.push([A[0] * l0 + B[0] * l1 + C[0] * l2, A[1] * l0 + B[1] * l1 + C[1] * l2]); } o = o.reverse().concat([[158, -102.6], [158, -135]]); block(o, 13.2, .6, STUC2, ROOF4, G, .4, EDGE); })();
    // the patio: great dark thin roof with wood below, hedge wall with round headed openings, a white doorway at its south end
    var GE = F([196.3, -130.2], [187.6, -99.4]), GN = F([187.6, -99.4], [173.6, -103.3]);
    (function () { var o = [[198.6, -131.6], [189.4, -96.8], [166, -101.6], [174, -137]].map(T), t = [10.2, 9.6, 9.2, 10], d = 1.15; R.asRoof(function () { R.facePoly(o.map(function (p, k) { return [p, t[k]]; }), DARK, { toward: [0, 0, 1] }); }); R.facePoly(o.map(function (p, k) { return [p, t[k] - d]; }), WOOD, { toward: [0, 0, -1] });
      for (var k = 0; k < 4; k++) { var a = o[k], b = o[(k + 1) % 4]; R.facePoly([[a, t[k] - d], [b, t[(k + 1) % 4] - d], [b, t[(k + 1) % 4]], [a, t[k]]], DARK, { toward: [b[1] - a[1], a[0] - b[0], 0] }); } })();
    out(GE, 0, GE.L, G, 3.6, -1.1, 0, HEDGE, HEDGE); out(GN, 0, GN.L, G, 3.6, -1, 0, HEDGE, HEDGE);
    [4.6, 8.6, 12.6, 16.6, 20.6, 24.6, 28.6].forEach(function (u) { vault(GE, u, 1.7, 3.5, 3.6, 1.6, -1.1, -.02, HEDGE, HEDGE, 4); poly(GE, arch(u, 1.05, .9, 2.9, 1.05, 6), .06, PALE); poly(GE, arch(u, .75, 1.1, 2.9, .75, 6), .1, BLACK); });
    out(GE, -1.6, 1.8, G, 5, -2.6, .5, PALE, EDGE); on(GE, -.8, 1, G, 3, .56, BLACK); [6, 15.4, 24.8].forEach(function (u) { var p = GE(u, -2.4); R.cyl(p[0], p[1], .35, G, 8.6, 6, PALE); });
    // the east entrance: a folded dark frame over a glass front, a great dark roof reaching out above it
    (function () { var q = [[179.9, -196.7], [174.6, -217.4], [162, -214.5], [160, -191.3]], f = F(q[1], q[0]); block([[178.4, -197.6], [173.6, -216], [163, -213.5], [161, -192.6]], 7.6, .4, GLASS, ROOF2, G, .3, DARK);
      slab([[181.2, -195.4], [175.6, -218.4], [161, -215], [159, -190.5]], 7.7, 8.8, DARK, DARK, WOOD2); out(f, -1, .6, G, 7.8, -3, 1, DARK); [5.2, 10.6, 16, 20.8].forEach(function (u) { on(f, u - .3, u + .3, G, 7.7, -.6, PALE); }); on(f, .6, 21, 4.6, 5, -.62, DARK2);
      slab([[187.4, -176.4], [183.6, -195], [153, -188], [150, -168]], 13.2, 14.7, DARK, DARK, WOOD); })();
    // the dark thin roof with a slanted leg on the south-east, over a glass front
    (function () { var f = F([171.2, -247.2], [171.2, -224.1]); on(f, 1, 22, G, 5, .06, GLASS); [1, 6.2, 11.4, 16.6, 21.8].forEach(function (u) { on(f, u - .2, u + .2, G, 5, .12, PALE); }); var o = [[179.5, -247.2], [179.5, -223.4], [170.6, -223.4], [170.6, -247.2]].map(T), t = [7.4, 6.2, 6.4, 7.6], d = .8; R.asRoof(function () { R.facePoly(o.map(function (p, k) { return [p, t[k]]; }), DARK, { toward: [0, 0, 1] }); }); R.facePoly(o.map(function (p, k) { return [p, t[k] - d]; }), WOOD2, { toward: [0, 0, -1] });
      for (var k = 0; k < 4; k++) { var a = o[k], b = o[(k + 1) % 4]; R.facePoly([[a, t[k] - d], [b, t[(k + 1) % 4] - d], [b, t[(k + 1) % 4]], [a, t[k]]], DARK, { toward: [b[1] - a[1], a[0] - b[0], 0] }); } out(f, .2, 1.6, G, 10.4, .5, 1.5, WOOD2); [2.4, 12, 21.6].forEach(function (u) { var p = f(u, 7); R.cyl(p[0], p[1], .22, G, 5.7, 5, PALE); }); })();

    /* ================= the south entrance: a flat canopy over the drive ================= */
    (function () { var q = [[60.8, -284.7], [81, -284.5], [81, -262.6], [76.7, -262.6], [76.7, -255.9], [67.5, -255.9], [67.5, -262.6], [60.8, -262.6]], r = ring(q), n = K.offset(r, .35); wall(r, 6.2, 8.4, DARK); R.walls(n.slice().reverse(), 7.8, 8.4, DARK2, 0); R.asRoof(function () { R.band(r, n, 8.4, 8.4, DARK2); sheet(n, 7.8, ROOF4); }); cap(r, 6.2, PALE, true); var s = K.offset(r, -.12); strip(s.concat([s[0]]), 6.05, 6.3, PALE);
      [64, 70.9, 77.8].forEach(function (x) { [-281.8, -265.4].forEach(function (y) { var p = T([x, y]); R.cyl(p[0], p[1], 0.38, G, 6.2, 8, PALE); }); }); })();

    /* ================= the north garage: four rows of openings, four bands ================= */
    (function () { var A = [[-45.8, -92.2], [50.2, -92.2], [50.2, 19.9], [45.3, 19.9], [45.3, 26.2], [-41, 26.2], [-41, 20.9], [-45.8, 20.9]], r = ring(A), n = K.offset(r, .9), lev = [[2.9, 4.4], [6.1, 7.6], [9.3, 10.8], [12.5, 14.2]];
      wall(n, G, 13.1, CORE); lev.forEach(function (z) { wall(r, z[0], z[1], TAN); R.band(r, n, z[0], z[0], SHADE); if (z[1] < 14) R.asRoof(function () { R.band(r, n, z[1], z[1], EDGE); }); });
      for (i = 0; i < r.length; i++) { var a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 4.6)), f = function (u, nn) { var dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l; return [a[0] + dx * u + dy * nn, a[1] + dy * u - dx * nn]; }; if (l < 7) { on(f, 0, l, G, 14.2, .03, TAN); continue; } for (var k = 0; k <= m; k++) { var u = Math.min(l - .4, Math.max(.4, l * k / m)); on(f, u - .3, u + .3, G, 12.5, .08, COL); } [3.65, 6.85, 10.05, 13.35].forEach(function (z) { on(f, 0, l, z - .05, z + .05, .12, LINE); }); }
      var c = K.offset(r, .35); R.walls(c.slice().reverse(), 12.8, 14.2, TAN, 0); R.asRoof(function () { R.band(r, c, 14.2, 14.2, EDGE); R.cap(c, [], 12.8, DECK); });
      // stall lines on the open top deck
      [-34, -16.5, 1, 18.5, 36].forEach(function (x) { var y; box(x, -33.5, .14, 100, 0, 12.8, 12.84, MARK); for (y = -83; y < 17; y += 5.5) box(x, y, 10.4, .14, 0, 12.8, 12.84, MARK); });
      // the screen of pierced white blocks, 12 m wide, with thin posts to above the roof edge
      var f = F([45.3, 26.2], [-41, 26.2]), s0 = 37, w = 1.25; for (var cI = 0; cI < 10; cI++) for (var rI = 0; rI < 7; rI++) { var uu = s0 + cI * w, zz = .1 + rI * w; if (rI < 6 || cI === 4 || cI === 5) { on(f, uu, uu + w, zz, zz + w, .5, POST); on(f, uu + .15, uu + .65, zz + .7, zz + 1.05, .54, CORE); on(f, uu + .2, uu + .6, zz + .2, zz + .5, .54, CORE); on(f, uu + .85, uu + 1.1, zz + .25, zz + .95, .54, CORE); } }
      for (i = 0; i <= 10; i++) on(f, s0 + i * w - .07, s0 + i * w + .07, 0, 15.2, .6, POST); [3.65, 6.85, 10.05, 13.35].forEach(function (z) { on(f, s0, s0 + 12.5, z - .12, z + .12, .46, POST); }); [[20, 36], [50.5, 66.5]].forEach(function (q) { out(f, q[0], q[1], 12.2, 12.6, 0, 1.8, POST); });
    })();

    var res = R.finish();
    // pinholes: the map takes a block away when the middle of its area lies inside; no sample point of the far ground lies inside
    res.masks = [[[49.5, -146], [61.5, -146], [61.5, -128.5], [49.5, -128.5]], [[65, -281], [76.5, -281], [76.5, -262.5], [65, -262.5]]].map(function (m) { return m.map(T); });
    res.plants = [[[-21.5, -267], [53.5, -271], [53.5, -258], [101, -258], [101, -249], [181, -249], [184, -200], [188, -180], [192, -152], [199, -131], [189, -96], [92, -106], [77, -91], [53, -84], [53, 29], [-48, 29], [-48, -96], [-18, -96], [-18, -162], [-21.5, -162]].map(T), [[59, -286.5], [83, -286.5], [83, -254], [59, -254]].map(T)];
    return res;
  }
});
})();
