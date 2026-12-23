/* Landmark: Mesquite City Hall, East Mesquite Boulevard at South Yucca Street, Mesquite. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w13.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Proved to be City Hall by two photographs.
   - Heights, tower, roofs, windows: read by us from those two photographs, both of 13 January 2007. NO NEWER PICTURE WAS FOUND.
   - South and east sides, and the roof of the middle: not seen in any photograph, drawn plainly.
   Metres east (x) and north (y) of the point -114.0670, 36.8037. */
(function () {
'use strict';
VDMModels.define('L-mesquite-city-hall', {
  name: 'Mesquite City Hall',
  category: 'Tourism',
  lng: -114.0670, lat: 36.8037,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Heights and details read by us from two photographs of 13 January 2007, good to about half a meter on the sides seen. No newer picture was found. Assumed: the south and east sides and the flat roofs.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b9b2a4', glass: '#2b3b3a', coat: .6, light: '#ffe0b0' } });
    var P = R.L.paint, i, k;
    var WHITE = P('#b8b1a3', .02), WHITE2 = P('#a39c8f', .02), TILE = R.L.tile('#573c34', 1, .04), ROOF = P('#918d85', .01), GREEN = P('#2c5548', .02), GLASS = R.facade('glass', { H: 8, lit: .06, albedo: '#2c3f3d', coat: .8, light: '#ffe0b0' }), DARK = P('#232725', .01), PANE = P('#2f403d', .02), LINTEL = P('#553829', .01), SLAT = P('#5f4636', .01), DIAL = P('#c9c7c0', .1), POLE = P('#b9b8b4', .02);
    function ccw(r) { return K.orient(r, true); }
    function strip(pts, y0, y1, L) { R.walls(pts, y0, y1, L, y0, 0, true); }
    function block(r, zr, zp, L) { r = ccw(r); var inn = K.offset(r, .35); R.walls(r, 0, zp, L || WHITE, 0); R.asRoof(function () { R.band(r, inn, zp, zp, WHITE); R.walls(inn.slice().reverse(), zr, zp, WHITE2, zr); R.cap(inn, [], zr, ROOF); }); }
    // a part whose top slopes: walls up to z(x, y), a tile roof on it
    function shed(r, z, L) { r = ccw(r); var c = [0, 0], n = r.length; r.forEach(function (p) { c[0] += p[0] / n; c[1] += p[1] / n; }); r.forEach(function (a, m) { var b = r[(m + 1) % n]; R.facePoly([[a, 0], [b, 0], [b, z(b)], [a, z(a)]], WHITE, { from: [c[0], c[1], 2] }); }); R.asRoof(function () { R.facePoly(r.map(function (p) { return [p, z(p)]; }), L || TILE, { toward: [c[0], c[1], 300] }); }); }
    // a wall opening: from A to B along a wall (outside on the right)
    function on(A, B, s, o) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; return [A[0] + d[0] * s + d[1] * (o || 0), A[1] + d[1] * s - d[0] * (o || 0)]; }
    function pane(A, B, s0, s1, z0, z1, L, o) { strip([on(A, B, s0, o || .06), on(A, B, s1, o || .06)], z0, z1, L || PANE); }
    function window2(A, B, s0, s1, z0, z1, x) { x = x || 0; pane(A, B, s0, s1, z0, z1, GREEN, x + .06); var m = (s0 + s1) / 2; pane(A, B, s0 + .12, m - .05, z0 + .12, z1 - .12, PANE, x + .1); pane(A, B, m + .05, s1 - .12, z0 + .12, z1 - .12, PANE, x + .1); pane(A, B, s0 - .1, s1 + .1, z1, z1 + .45, LINTEL, x + .1); }
    // a pier that narrows upward
    function pier(x, y, w, d, h, rot, t) { t = t == null ? .3 : t; var a = K.rect(x, y, w, d, rot), b = K.rect(x, y, w * (1 - t), d * (1 - t), rot), m, n; for (m = 0; m < 4; m++) { n = (m + 1) % 4; R.facePoly([[a[m], 0], [a[n], 0], [b[n], h], [b[m], h]], WHITE, { from: [x, y, h / 2] }); } R.cap(ccw(b), [], h, WHITE); }

    /* ================= the middle: two floors, the glass entrance on its curved north side ================= */
    block([[5.5, -30.9], [-6.3, -30.9], [-12, -31.1], [-17.4, -30.9], [-21.2, -29.9], [-24.6, -28.5], [-31.4, -32.8], [-34.3, -35.6], [-34.3, -39.9], [-28.9, -39.9], [-28.9, -53.3], [-2.4, -53.8], [-2.4, -48], [5.5, -48.2]], 8.9, 9.7);
    var C = [[-6.3, -30.9], [-12, -31.1], [-17.4, -30.9], [-21.2, -29.9], [-22.6, -29.3]].map(function (p) { return [p[0] - .05, p[1] + .12]; });
    R.walls(C, .5, 7.2, GLASS, 0, 0, true); [2.6, 5.4].forEach(function (z) { strip(C.map(function (p) { return [p[0], p[1] + .06]; }), z - .09, z + .09, GREEN); }); strip(C.map(function (p) { return [p[0], p[1] + .06]; }), 7.05, 7.25, GREEN);
    for (k = 0; k < 4; k++) for (i = 0; i < 4; i++) { var A = C[k], B = C[k + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (k < 3 || i < 1) pane(A, B, l * i / 4 - .05, l * i / 4 + .05, .5, 7.2, GREEN, .07); }
    R.box(-5.4, -29.8, 0, 1.4, 2.6, 10.6, 0, WHITE, WHITE);
    // the curved balcony over the door, the pairs of leaning piers and the green trellis on them
    var BO = [[-13.6, -27.9], [-16.4, -27.4], [-19, -26.6], [-21, -25.8]], BI = [[-13.6, -30.9], [-17.4, -30.8], [-21, -29.8], [-22.4, -29]]; strip(BO, 3.8, 5.5, WHITE); strip(BO.slice().reverse(), 5.05, 5.5, WHITE2); R.cap(ccw(BO.concat(BI.slice().reverse())), [], 5.05, WHITE2); R.cap(ccw(BO.concat(BI.slice().reverse())), [], 3.8, WHITE2, true); strip([BI[0], BO[0]], 3.8, 5.5, WHITE);
    [[-8.6, -28.4], [-10, -28.4], [-15.4, -27.6], [-16.8, -27.2]].forEach(function (p) { pier(p[0], p[1], .95, 1.5, 8, 0, .3); });
    var TR = [[-6.6, -28.1], [-12, -28], [-16, -27.4], [-19, -26.4]]; [-.5, .7].forEach(function (o) { R.ribbon(TR.map(function (p) { return [p[0], p[1] + o]; }), .22, 8.15, GREEN, { both: true }); strip(TR.map(function (p) { return [p[0], p[1] + o]; }), 7.85, 8.15, GREEN); });
    for (k = 0; k < 15; k++) { var u = k / 14 * 3, q = Math.min(2, Math.floor(u)), f = u - q, sx = TR[q][0] + (TR[q + 1][0] - TR[q][0]) * f, sy = TR[q][1] + (TR[q + 1][1] - TR[q][1]) * f; R.box(sx, sy + .1, 8.16, .12, 2.2, .16, 0, SLAT); }
    // the low stair front left of the entrance
    block([[4.4, -30.8], [-4.7, -30.8], [-4.7, -28.6], [4.4, -28.6]], 2.7, 3); [[-3.6, -1.7], [-.8, 1.1]].forEach(function (g) { strip([[g[1], -28.53], [g[0], -28.53]], .1, 2.3, WHITE2); }); strip([[3.4, -30.82], [2.2, -30.82]], 5.2, 6.4, GREEN); strip([[.4, -30.82], [-3, -30.82]], 6.1, 6.9, DARK);

    /* ================= the clock tower: leaning sides, a green trellis on top ================= */
    var U = [-21.6, -25.7], F = [-.82, -.572], D = [.572, -.82]; function tw(s, d) { return [U[0] + F[0] * s + D[0] * d, U[1] + F[1] * s + D[1] * d]; }
    var b0 = [tw(-.1, 0), tw(7.3, 0), tw(7.3, 4.2), tw(-.1, 4.2)], b1 = [tw(.1, .15), tw(6.4, .15), tw(6.4, 3.4), tw(.1, 3.4)], tc = tw(3.4, 1.9), zT = 14; for (k = 0; k < 4; k++) R.facePoly([[b0[k], 0], [b0[(k + 1) % 4], 0], [b1[(k + 1) % 4], zT], [b1[k], zT]], WHITE, { from: [tc[0], tc[1], 6] });
    R.asRoof(function () { R.cap(ccw(b1), [], zT, WHITE2); });
    function onT(s, z, o) { return [tw(s, .15 * z / zT - (o || .06)), z]; } function face(s0, s1, z0, z1, L, o) { R.facePoly([onT(s0, z0, o), onT(s1, z0, o), onT(s1, z1, o), onT(s0, z1, o)], L, { toward: [tc[0] - 60, tc[1] + 80, 10] }); }
    face(.95, 1.85, 9.6, 12.7, DARK); var dial = []; for (k = 0; k < 12; k++) dial.push(onT(1.4 + .46 * Math.cos(k * .5236), 11.6 + .46 * Math.sin(k * .5236), .12)); R.facePoly(dial, DIAL, { toward: [tc[0] - 60, tc[1] + 80, 10] });
    var ang = Math.atan2(F[1], F[0]); [.7, 3.2, 5.7].forEach(function (s) { var p = tw(s, 1.8); R.box(p[0], p[1], zT, .25, 2.2, .45, ang, GREEN); }); [.5, 2.9].forEach(function (d) { var p = tw(2.7, d); R.box(p[0], p[1], zT + .45, 8, .2, .28, ang, GREEN); }); for (k = 0; k < 17; k++) { var ps = tw(-1.2 + k * .49, 1.7); R.box(ps[0], ps[1], zT + .73, .12, 3.4, .16, ang, SLAT); }

    /* ================= the slanted west wing: sloping tile roofs behind raked white walls ================= */
    var W = [-55, -11.8], a = [.514, -.858], n = [.858, .514]; function w(s, d) { return [W[0] + a[0] * s + n[0] * d, W[1] + a[1] * s + n[1] * d]; } function dep(p) { return (p[0] - W[0]) * n[0] + (p[1] - W[1]) * n[1]; }
    shed([[-55, -11.8], w(10, 0), w(10, 12.3), [-44.4, -5.6]], function (p) { return 3.85 + .236 * dep(p); });
    shed([[-42, -9.9], [-37.6, -7.5], [-31.8, -17.5], [-28.4, -24], [-34, -29], [-41, -24.5], [-46, -14.6]], function (p) { return 7 - .22 * (17.1 - dep(p)); });
    shed([w(10, 0), w(30, 0), w(30, 9.4), w(10, 9.4)], function (p) { return 3.6 + .17 * dep(p); });
    block([[-31.8, -17.5], [-29.4, -16.1], [-26.1, -22.3], [-28, -23.2], [-26.5, -25.6], [-30, -31], [-35, -28]], 4.3, 4.8);
    var LW = [[-29.4, -16.1], [-24.9, -19.9]]; block([LW[0], [-26.1, -22.3], [-25.2, -25.2], [-22.6, -23.6], LW[1]], 4.6, 5.1); window2(LW[1], LW[0], .5, 2.6, .9, 2.8);
    // the raked end wall and the pointed wall over the terrace
    var e0 = [-55, -11.8], e1 = [-44.4, -5.6], eo = [-.514, .858]; function en(p, o) { return [p[0] + eo[0] * o, p[1] + eo[1] * o]; } R.facePoly([[en(e0, .1), 0], [en(e1, .1), 0], [en(e1, .1), 7.15], [en(e0, .1), 4.15]], WHITE, { toward: [-120, 100, 3] }); R.facePoly([[en(e0, -.3), 3.6], [en(e1, -.3), 6.5], [en(e1, -.3), 7.15], [en(e0, -.3), 4.15]], WHITE2, { toward: [0, -80, 3] }); R.facePoly([[en(e0, .1), 4.15], [en(e1, .1), 7.15], [en(e1, -.3), 7.15], [en(e0, -.3), 4.15]], WHITE, { toward: [-50, -10, 200] });
    var so = -.12; R.facePoly([[w(3.3, so), 0], [w(10, so), 0], [w(10, so), 4.8], [w(8, so), 5.8], [w(3.3, so), 4.6]], WHITE, { toward: [-140, -60, 3] }); R.facePoly([[w(3.3, .3), 3.7], [w(10, .3), 3.7], [w(10, .3), 4.8], [w(8, .3), 5.8], [w(3.3, .3), 4.6]], WHITE2, { toward: [60, 60, 3] });
    R.asRoof(function () { R.facePoly([[w(3.3, so), 4.6], [w(8, so), 5.8], [w(8, .3), 5.8], [w(3.3, .3), 4.6]], WHITE, { toward: [-50, -20, 200] }); R.facePoly([[w(8, so), 5.8], [w(10, so), 4.8], [w(10, .3), 4.8], [w(8, .3), 5.8]], WHITE, { toward: [-50, -20, 200] }); });
    window2(e1, e0, 1.7, 3.9, .9, 2.7, .1); window2(e1, e0, 5.1, 6.9, .9, 2.7, .1); window2([-37.6, -7.5], [-42, -9.9], 1.7, 3.6, .9, 2.8); window2([-31.8, -17.5], [-37.6, -7.5], 10.2, 11.4, .9, 2.7); 
    [[7.6, 9.3], [11.4, 13.1], [15.3, 17.2]].forEach(function (g) { window2(e0, [-39.6, -37.5], g[0], g[1], .7, 2.2, .14); }); pane(e0, [-39.6, -37.5], 24.4, 25.4, .5, 1.9);
    for (k = 0; k < 4; k++) { var pp = w(7.6 + k * 4.6, -1.7); pier(pp[0], pp[1], .7, .7, 2.6, 0, .1); } strip([w(6.8, -2), w(22.2, -2)], 2.6, 2.95, LINTEL); R.cap(ccw([w(6.8, -2), w(22.2, -2), w(22.2, 0), w(6.8, 0)]), [], 2.95, SLAT);

    /* ================= the tall block in the south-west: one sloping tile roof ================= */
    var TB = [[-39.6, -39.5], [-39.6, -48.5], [-37.6, -50.4], [-28.9, -50.9], [-28.9, -39.7]]; shed(TB, function (p) { return 7 + 2.95 * Math.max(0, p[0] + 39.6) / 10.7; });
    pane(TB[0], TB[1], 2.4, 3.2, 5.5, 6.1, WHITE2); strip([[-34.36, -36.7], [-34.36, -38.7]], 4.4, 6.3, GREEN); strip([[-34.4, -36.85], [-34.4, -38.55]], 4.5, 6.2, PANE); block([[-39.6, -39.4], [-36.3, -39.4], [-36.3, -34], [-38, -34.9]], 3, 3.3);

    /* ================= the east wing: high on its west side, the roof falling to the east ================= */
    shed([[7.3, -10.8], [7.3, -48.2], [19.3, -48.5], [19.8, -10.8]], function (p) { return 8 - 4.3 * (p[0] - 7.3) / 12.3; }); shed([[4.3, -10.8], [4.3, -30.8], [7.3, -30.8], [7.3, -10.8]], function (p) { return 3.7 + .3 * (p[0] - 4.3); });
    [4.6, 9, 13.4].forEach(function (s) { pane([7.3, -10.8], [7.3, -30.9], s - .4, s + .4, 5.8, 6.6, DARK); }); window2([4.3, -10.8], [4.3, -30.8], 5.6, 8, .9, 2.7); pane([4.3, -10.8], [4.3, -30.8], 12, 12.5, .2, 2.4, DARK);
    [3, 9, 15, 21, 27, 33].forEach(function (s) { pane([19.3, -48.5], [19.8, -10.8], s, s + 1.8, .9, 2.6); }); [-24, -18, -12, -7].forEach(function (x) { strip([[x, -53.62], [x + 2, -53.66]], 1, 2.8, PANE); strip([[x, -53.62], [x + 2, -53.66]], 5.4, 7, PANE); });

    /* ================= in front: the curved walk under a trellis, flagpole, date palms ================= */
    var G = [[-31.4, -3], [-27.4, -.2], [-23.4, 1.4], [-19.2, 2.2]]; G.forEach(function (p, m) { var r0 = [.62, .5, .3, .15][m]; [-.95, .95].forEach(function (o) { pier(p[0] - Math.sin(r0) * o, p[1] + Math.cos(r0) * o, 1, .65, 3.15, r0, .22); }); });
    var GX = [[-33, -4.4]].concat(G, [[-17.4, 2.3]]); [-.95, .95].forEach(function (o) { var g = GX.map(function (p, m) { var r0 = [.7, .62, .5, .3, .15, .1][m]; return [p[0] - Math.sin(r0) * o, p[1] + Math.cos(r0) * o]; }); strip(g, 2.45, 2.7, GREEN); strip(g.slice().reverse(), 2.45, 2.7, GREEN); });
    for (k = 0; k < 22; k++) { var gu = k / 21 * 5, gq = Math.min(4, Math.floor(gu)), gf = gu - gq, ga = GX[gq], gb = GX[gq + 1]; R.box(ga[0] + (gb[0] - ga[0]) * gf, ga[1] + (gb[1] - ga[1]) * gf, 2.71, .12, 2.7, .14, Math.atan2(gb[1] - ga[1], gb[0] - ga[0]), SLAT); }
    R.cyl(-30.3, -5.6, .09, 0, 12.8, 6, POLE);
    function palm(x, y, h) { var a0 = 6.28 * R.rand(), LF = R.L.leaf('#4d5b3a', .3); R.lathe(x, y, [[.38, 0], [.3, h]], 5, P('#66533f', .02));
      for (var m = 0; m < 11; m++) { var b = a0 + m * .5712, c = Math.cos(b), s = Math.sin(b), l = 2.5 + .6 * R.rand(), dr = .7 + 1.1 * R.rand(); R.surface(function (u, v) { var wd = .42 * (1 - .75 * u) * (v - .5) * 2; return [x + c * l * u - s * wd, y + s * l * u + c * wd, h + 3.4 * u - (dr + .9) * u * u * 1.7]; }, 2, 1, LF, { both: true }); } }
    [[-24.2, -1.7, 6.6], [-27.5, -11.2, 7.4], [-21, 6.4, 6.9], [-17.6, 5, 7.3], [-14.4, 4.2, 6.6], [-2, -22, 5.6]].forEach(function (p) { palm(p[0], p[1], p[2]); });

    var r = R.finish();
    // the map's own shape gives way inside this outline only
    r.masks = [[[19.8, -10.8], [4.3, -10.8], [4.3, -30.9], [-17.4, -30.9], [-24.6, -28.5], [-26.1, -22.3], [-29.4, -16.1], [-31.8, -17.5], [-37.6, -7.5], [-42, -9.9], [-44.4, -5.6], [-55, -11.8], [-39.6, -37.5], [-39.6, -48.5], [-37.6, -50.4], [-28.5, -50.9], [-28.9, -53.3], [-2.4, -53.8], [-2.4, -48], [19.3, -48.5]]];
    return r;
  }
});
})();
