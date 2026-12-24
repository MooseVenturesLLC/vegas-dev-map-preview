/* Landmark: Durango Casino & Resort, 89148: the pool court south-west of the casino. Not a project: no dot, no card.
   The hotel tower, the casino and the north garage are l-durango.js, the south garage is l-durango-south.js.
   Sources: models/notes-zip-w24.md (2026-12-23).
   - The pool's shape, its place and the two rows of cabanas: the engineer's site plan of June 2025, laid on our map's outline by us, good to about 2.2 m.
   - White cabanas, date palms, umbrellas and the round fountain: photographs of the court.
   - Assumed: the number of palms and loungers, the heights, the edge of the deck and its slabs. The low buildings the plan shows on the west and south are left out: no picture shows them.
   Metres east (x) and north (y) of the point -115.2835, 36.0650; heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-durango-pool', {
  name: 'Durango, pool court',
  category: 'Tourism',
  lng: -115.283645, lat: 36.062261,
  clear: 0, rot: 0,
  note: 'The pool and the two rows of cabanas after the site plan of June 2025, laid on our map by us, good to about 2.2 m; cabanas, palms and the fountain after photographs. ' +
    'Assumed: the number of palms and loungers, the heights and the edge of the deck. The low buildings west and south of the court are left out: no picture shows them.',
  build: function (K, info) {
    var OX = 13.04, OY = 304.03, G = -1.6, i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#8f8470', glass: '#2a2d2c', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, DECK = R.L.paving('#80786a', 1.2), DECK2 = R.L.paving('#716a5c', 1.2), WHITE = P('#a59d8e', .02), TOPW = P('#9b9486', .01), CURT = P('#7d6a52', .04), WOOD = P('#6a4f38', .02), SAGE = P('#66756a', .01), MOSAIC = P('#8d9490', .02), JET = P('#b3b8b8', .03), PAD = P('#a39b8c', .01);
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
    // the deck in pieces of about 7 m so that it follows the land; the pool is left open
    var Z = .28;
    var xs = [-42, -34, -26, -18.5, -10, -5, .2, 5.4, 15.4], ys = [-343, -336, -329, -322, -315.9, -307, -299, -291, -282.6, -273.9, -266.4], xi, yi;
    for (xi = 0; xi < xs.length - 1; xi++) for (yi = 0; yi < ys.length - 1; yi++) { var x0 = xs[xi], x1 = xs[xi + 1], y0 = ys[yi], y1 = ys[yi + 1], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; if (cy > -315.9 && cy < -273.9 && cx < .2 && (cx > -10 || (cx > -18.5 && cy < -282.6))) continue; cap([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(T), Z, (cx > .2 && cx < 5.4) || cy < -322 ? DECK2 : DECK); }
    wall(ring([[-42, -343], [15.4, -343], [15.4, -266.4], [-42, -266.4]]), G, Z, DECK2);
    var EDGES = [[-10, -273.9], [-10, -282.6], [-18.5, -282.6], [-18.5, -291], [-18.5, -299], [-18.5, -307], [-18.5, -315.9], [-10, -315.9], [.2, -315.9], [.2, -307], [.2, -299], [.2, -291], [.2, -282.6], [.2, -273.9]];
    R.pool(EDGES.map(T), Z - .16, { color: '#3aa3b0', k: .5, halo: .04, coping: .5 });
    // the round fountain that stands in the water
    var q = T([-4.4, -311]); R.lathe(q[0], q[1], [[1.9, .1], [1.75, 1.2], [1.45, 2.1], [1.2, 2.2], [.05, 2.2]], 12, MOSAIC); R.lathe(q[0], q[1], [[.5, 2.1], [.32, 4], [.22, 5.6], [.04, 6.6]], 6, JET);
    // cabanas: white frames, curtains inside; s = 1 opens to the east, -1 to the west
    function cabana(x, y, s) { box(x, y, 5.4, 4.7, 0, 0, 3.35, WHITE, TOPW); var a = x + s * 2.7, f = s > 0 ? F([a, y - 2.35], [a, y + 2.35]) : F([a, y + 2.35], [a, y - 2.35]); on(f, .45, 4.25, Z, 2.75, .05, WOOD); on(f, .65, 4.05, Z, 2.55, .09, CURT); on(f, 1.7, 3, Z, 2.55, .13, WOOD); on(f, .9, 3.8, Z, .85, .5, PAD); }
    for (i = 0; i < 8; i++) cabana(10.6, -273.6 - i * 6.2, -1);
    for (i = 0; i < 6; i++) cabana(-35.6, -285.6 - i * 6.2, 1);
    // date palms: a row in front of each line of cabanas, a few at the south end
    var palms = []; for (i = 0; i < 7; i++) palms.push([4.6, -276.7 - i * 6.2, 11.5 + (i % 3) * .7]); for (i = 0; i < 5; i++) palms.push([-24, -288.7 - i * 6.2, 11 + (i % 2) * .9]);
    palms.push([-16, -271, 11], [-6, -270.4, 11.6], [-14, -326, 11.4], [-3, -326, 10.8], [8, -331, 11.5]); palms.forEach(function (p) { var t = T(p); R.palm(t[0], t[1], { h: p[2], y0: 0 }); });
    // loungers and umbrellas along the water
    function lounger(x, y, s) { box(x, y, 1.9, .75, 0, Z, Z + .42, PAD); box(x + s * .75, y, .5, .75, 0, Z + .42, Z + .85, PAD); }
    for (i = 0; i < 12; i++) { lounger(2.1, -275.4 - i * 3.3, 1); if (i < 9) lounger(-21, -286 - i * 3.3, -1); }
    function umbrella(x, y) { var t = T([x, y]); R.lathe(t[0], t[1], [[1.5, 2.45], [.04, 3.1]], 8, SAGE); R.box(t[0], t[1], Z, .08, .08, 2.6, 0, WOOD, WOOD); }
    for (i = 0; i < 6; i++) { umbrella(2.9, -277 - i * 6.6); if (i < 5) umbrella(-21.8, -287.6 - i * 6.6); }

    var res = R.finish();
    // nothing of the map is hidden here: only the scrub keeps off
    res.plants = [[[-44, -345], [17, -345], [17, -258], [-44, -258]].map(T)];
    return res;
  }
});
})();
