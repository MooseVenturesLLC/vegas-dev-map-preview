/* Landmark: Durango Casino & Resort, 89148: the south garage and the south expansion, opened 15 December and 7 November 2025. Not a project: no dot, no card.
   The hotel tower, the casino and the north garage are l-durango.js, the pool court is l-durango-pool.js.
   Sources: models/notes-zip-w24.md (2026-12-23).
   - Outline: the engineer's site plan of June 2025, laid on our map's outline by us, good to about 2.2 m, at worst 5.7 m.
   - No picture of either was found. Both are PLAIN on purpose: bands, open decks, bare walls.
   - Our own inference: five parking levels (about 2,000 spaces, as published, on a floor of about 12,400 square meters), the deck height of 3.2 m, the expansion's height of 9 m. Its roof surface is the map's usual one, assumed.
   Metres east (x) and north (y) of the point -115.2835, 36.0650; heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-durango-south', {
  name: 'Durango, south garage and south expansion',
  category: 'Tourism',
  lng: -115.281865, lat: 36.061982,
  clear: 0, rot: 0,
  note: 'A plain garage and a plain low block. The outline is from the site plan of June 2025, laid on our map by us, good to about 2.2 m. No picture was found. ' +
    'Our own inference: five parking levels, worked out from about 2,000 spaces and the floor area, the deck height and the height of the low block.',
  build: function (K, info) {
    var OX = -147, OY = 335, G = -2.2, i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#8f8470', glass: '#2a2d2c', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, STUC = P('#8f836d', .02), EDGE = P('#8d8572', .01), ROOF = R.L.roof(.27, 0, 1, 1), SHADE = P('#5f594e', .01), LINE = P('#7d715c', .01), TAN = P('#8b7b61', .02), DECK = P('#5c5852', .01), MARK = P('#8b877c', .01), CORE = P('#2f2b28', .01), COL = P('#6d675d', .01);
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
    // the south expansion: one low block between the casino and the garage
    block([[101.9, -247.6], [171.5, -247.6], [171.5, -275.6], [101.9, -275.6]], 9, .6, STUC, ROOF, G, .4, EDGE);
    [F([171.5, -275.6], [171.5, -247.6]), F([101.9, -247.6], [101.9, -275.6])].forEach(function (f) { [2.6, 5, 7.4].forEach(function (z) { on(f, 0, f.L, z - .05, z + .05, .05, LINE); }); });

    // the south garage: five levels, the top one open
    var A = [[101, -408.4], [194.7, -408.4], [194.7, -275.8], [101, -275.8]], r = ring(A), n = K.offset(r, .9), H = 3.2, L = 5, TOP = (L - 1) * H, PAR = TOP + 1.1, k;
    wall(n, G, TOP, CORE);
    for (k = 1; k < L; k++) { var z0 = k * H - .4, z1 = k * H + 1.1; wall(r, z0, z1, TAN); R.band(r, n, z0, z0, SHADE); if (k < L - 1) (function (z) { R.asRoof(function () { R.band(r, n, z, z, EDGE); }); })(z1); }
    for (i = 0; i < 4; i++) { var a = A[i], b = A[(i + 1) % 4], f = F(a, b), m = Math.round(f.L / 9); for (k = 0; k <= m; k++) { var u = Math.min(f.L - .4, Math.max(.4, f.L * k / m)); on(f, u - .4, u + .4, G, TOP - .4, .08, COL); } for (k = 1; k < L; k++) on(f, 0, f.L, k * H + .35 - .05, k * H + .35 + .05, .1, LINE); }
    var c = K.offset(r, .35); R.walls(c.slice().reverse(), TOP, PAR, TAN, 0); R.asRoof(function () { R.band(r, c, PAR, PAR, EDGE); R.cap(c, [], TOP, DECK); });
    // stall lines on the top deck
    [110.5, 129, 147.8, 166.5, 185].forEach(function (x) { var y; box(x, -342, .14, 112, 0, TOP, TOP + .04, MARK); for (y = -397.5; y < -287; y += 5.5) box(x, y, 10.4, .14, 0, TOP, TOP + .04, MARK); });
    // the stair houses the plan shows at the corners
    [[104.4, -279.6], [191.3, -279.6], [104.4, -404.6], [191.3, -404.6]].forEach(function (q) { box(q[0], q[1], 6.4, 7.2, 0, TOP - .2, TOP + 3.4, STUC, EDGE); [[q[0], 0]].forEach(function () { var w = q[0] < 148 ? -1 : 1, fx = w > 0 ? F([194.7, q[1] - 3.8], [194.7, q[1] + 3.8]) : F([101, q[1] + 3.8], [101, q[1] - 3.8]); on(fx, 0, 7.6, G, PAR, .14, STUC); }); });

    var res = R.finish();
    // nothing of the map is hidden here: only the scrub keeps off
    res.plants = [[[99, -411], [197, -411], [197, -246], [99, -246]].map(T)];
    return res;
  }
});
})();
