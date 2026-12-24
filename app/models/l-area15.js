/* Landmark: Area15, the entertainment building that opened on 17 September 2020, Rancho Drive at Sirius Avenue. Not a project: no dot, no card.
   The halls north of it are project 2048 and are not touched here.
   Sources, every figure and its error: models/notes-zip-w15.md (2026-12-23).
   - Outline: OpenStreetMap contributors, from our own Strip file (generated 2026-12-14); it lies on the building in a photograph of 15 May 2026.
   - Height, letters, entrance, roof units, road sign and the Liftoff ride: read by us from photographs of 10 December 2019, 24 October 2025, 14 and 15 May 2026, good to about 0.5 m on the building and 2 m on the ride.
   - Assumed: the west wall (plain), how far the entrance stands out, the exact places of the roof units, the south face of the road sign as it was in 2019.
   Metres east (x) and north (y) of the point -115.1825, 36.1335. */
(function () {
'use strict';
VDMModels.define('L-area15', {
  name: 'Area15',
  category: 'Tourism',
  lng: -115.1825, lat: 36.1335,
  clear: 0, rot: 0,
  note: 'Outline: open map data, checked against a photograph of May 2026. Height, wall letters, entrance, road sign and the Liftoff ride read by us from photographs of 2019, 2025 and 2026, good to about 0.5 m on the building and 2 m on the ride. ' +
    'Assumed: the west wall, the depth of the entrance, the exact places of the roof units. The road sign stands 4 m west of the place we read. Not drawn: the small wall texts, the tall slim ride at the north-east and the smaller outdoor art.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#e8ecf0', material: { stone: '#3d4042', glass: '#2a2c31', coat: .2, light: '#ffe6c4' } });
    var P = R.L.paint, i, k, H = 11.5;
    var WALL = P('#3b3d3f', .02), LOW = P('#66676a', .02), CAPS = P('#4b4d4f', .01), ROOF = P('#a19f99', .01), INNER = P('#86847f', .01), UNIT = P('#86807a', .01), UNIT2 = P('#757069', .01), WHITE = P('#b3b1ab', .06), PORT = P('#56585a', .02), DOOR = P('#8e8f8e', .1), DARK = P('#232425', .01),
      RED = P('#a5341f', .7, '#ff5a38'), REDP = P('#7d2f29', .02), TUBE = P('#7c7e80', .02), MAST = P('#55585b', .01), POD = P('#aaa199', .04), LAMP = P('#c9c4b4', .7, '#fff2dc'), SCREEN = P('#262729', .02), SEAT = P('#4f2b28', .02);
    var RING = K.orient([[117.8, -191.6], [125.9, -100.2], [135.7, -101.1], [138.4, -69.5], [43.8, -61.1], [32.9, -184.2]], true);
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    // a wall as a line A to B, outside on the right: at(a, o) = a metres along, o metres out
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; return { l: l, n: [d[1], -d[0]], at: function (a, o) { return [A[0] + d[0] * a + d[1] * (o || 0), A[1] + d[1] * a - d[0] * (o || 0)]; } }; }
    function on(w, a, b, z0, z1, L, o) { strip([w.at(a, o || .06), w.at(b, o || .06)], z0, z1, L); }
    function poly(w, pts, o, L) { R.facePoly(pts.map(function (p) { return [w.at(p[0], o), p[1]]; }), L, { toward: [w.n[0], w.n[1], 0] }); }
    function box(r, z0, z1, L, T) { var q = K.orient(r, true); R.walls(q, z0, z1, L, 0); R.asRoof(function () { R.cap(q, [], z1, T || L); }); }

    /* ================= the building: charcoal walls, pale roof behind a low parapet, many roof units ================= */
    R.walls(RING, -1, H, WALL, 0);
    var IN = K.offset(RING, .4); R.asRoof(function () { R.band(RING, IN, H, H, CAPS); R.walls(IN.slice().reverse(), H - .7, H, INNER, 0); R.cap(IN, [], H - .7, ROOF); });
    [[85, -184], [84, -180], [107, -161], [107, -157], [112, -152], [100, -152], [88, -151], [101, -140], [113, -132], [99, -132], [89, -130], [82, -133], [69, -130], [79, -121], [56, -125], [110, -104], [104, -101], [108, -95], [103, -92], [97, -89], [109, -83], [73, -97], [100, -82], [55, -149], [60, -142], [53, -161], [42, -138], [47, -122], [52, -86], [50, -77], [64, -109], [64, -92], [75, -80], [75, -114]].forEach(function (u, j) { box(K.rect(u[0], u[1], 2.6 + (j * 7 % 5) * .5, 2.2 + (j % 3) * .4, .09), H - .8, H + .9 + (j * 5 % 4) * .25, j % 3 ? UNIT : UNIT2); });
    var S = line(RING0(5), RING0(0)), E = line(RING0(0), RING0(1)), J = line(RING0(2), RING0(3)), N = line(RING0(3), RING0(4));
    function RING0(n) { return [[117.8, -191.6], [125.9, -100.2], [135.7, -101.1], [138.4, -69.5], [43.8, -61.1], [32.9, -184.2]][n]; }
    on(N, 8, N.l - .2, -.5, 6.8, LOW, .08);

    /* ================= letters: the thin AREA15 of the house, plain block letters for the rest ================= */
    var bar = function (a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }, ST = bar(0, .24, 0, 1), A = [[[0, 0], [.2, 0], [.6, 1], [.42, 1]], [[.8, 0], [1, 0], [.6, 1], [.42, 1]]], G = {
      A: A, R: [bar(0, .2, 0, 1), bar(0, .8, .86, 1), bar(0, .8, .44, .58), bar(.68, .88, .5, .94), [[.42, .46], [.64, .46], [.95, 0], [.72, 0]]], E: [bar(0, .2, 0, 1), bar(0, .85, .86, 1), bar(0, .75, .44, .58), bar(0, .85, 0, .14)], I: [bar(.38, .62, 0, 1)], 5: [bar(.08, .85, .86, 1), bar(.08, .27, .46, 1), bar(.08, .8, .46, .6), bar(.68, .9, .08, .54), bar(0, .8, 0, .14)],
      M: [bar(0, .2, 0, 1), bar(.8, 1, 0, 1), [[0, 1], [.24, 1], [.58, .3], [.42, .3]], [[.76, 1], [1, 1], [.58, .3], [.42, .3]]], G: [ST, bar(.1, .9, .86, 1), bar(.1, .9, 0, .14), bar(.68, .92, .05, .5), bar(.45, .92, .38, .5)], T: [bar(0, 1, .84, 1), bar(.38, .62, 0, 1)],
      Q: [bar(0, .4, 0, .15), bar(.6, 1, 0, .15), bar(.04, .24, .24, .8), bar(.76, .96, .24, .8), bar(.2, .8, .86, 1), [[.04, .8], [.24, .8], [.36, 1], [.2, 1]], [[.76, .8], [.96, .8], [.8, 1], [.64, 1]], [[.24, .15], [.4, .15], [.24, .32], [.04, .32]], [[.6, .15], [.76, .15], [.96, .32], [.76, .32]]] };
    function word(w, s, a, b, z, h, L, o) { var W = { I: .55 }, n = 0, x = 0; s.split('').forEach(function (c) { n += W[c] || 1; }); var p = (b - a) / n; s.split('').forEach(function (c, q) { var u = x, v = W[c] || 1; x += v; if (v < 1) u -= (1 - v) / 2; (G[c] || []).forEach(function (g, j) { poly(w, g.map(function (t) { return [a + p * (u + .06 + .86 * t[0]), z + t[1] * h]; }), (o || .1) + .006 * j, L); }); }); }
    word(S, 'AREAI5', 1.2, 16.6, 7.2, 3.4, WHITE);
    word(E, 'AREAI5', 3.2, 32, 3.3, 7.4, WHITE); word(N, 'AREAI5', 35.4, 57.6, 7.5, 3.4, WHITE, .12);
    word(J, 'Q', 1.4, 5.6, 4.9, 3.6, WHITE); word(J, 'MEGA', 5.9, 17.2, 4.9, 2.9, WHITE); word(J, 'MART', 18, 30.2, 4.9, 3.6, WHITE); on(J, 6, 29.6, 4.1, 4.4, WHITE, .1);
    for (i = 0; i < 10; i++) on(S, 4 + 8.6 * i, 4.6 + 8.6 * i, 10.9, 11.2, LAMP, .5);

    /* ================= the entrance on the south side: a tall gray wedge with a red-lit A round the door ================= */
    var c = 42.6, front = [[c - 6.2, -.5], [c + 6.2, -.5], [c + 2.6, 13.3], [c - 2.6, 13.3]], D = 1.4;
    poly(S, front, D, PORT); [[0, 3], [1, 2]].forEach(function (e, s) { var p = front[e[0]], q = front[e[1]], m = s ? 1 : -1; R.facePoly([[S.at(p[0], D), p[1]], [S.at(q[0], D), q[1]], [S.at(q[0], -1.6), q[1]], [S.at(p[0], -1.6), p[1]]], PORT, { toward: [m * -S.n[1], m * S.n[0], .3] }); });
    R.facePoly(front.map(function (p) { return [S.at(p[0], -1.6), p[1]]; }), PORT, { toward: [-S.n[0], -S.n[1], 0] }); R.asRoof(function () { R.cap(K.orient([S.at(c - 2.6, D), S.at(c + 2.6, D), S.at(c + 2.6, -1.6), S.at(c - 2.6, -1.6)], true), [], 13.3, CAPS); });
    [-1, 1].forEach(function (s) { poly(S, [[c + s * 4.3, .1], [c + s * 3.4, .1], [c, 10.2], [c, 12]], D + .08, RED); });
    function disc(r, z, o, L) { var q = [], j; for (j = 0; j <= 12; j++) { var w = -.35 + (Math.PI + .7) * j / 12; q.push([c + r * Math.cos(w), z + r * Math.sin(w)]); } poly(S, q, o, L); } disc(2.1, .7, D + .06, DARK); disc(1.6, .7, D + .1, DOOR);

    /* ================= the road sign on two legs, north-east of the building; read place moved 4 m west, off the drawn road ================= */
    var a0 = [180.1, -11.3], b0 = [189.5, -15.5], sg = line(a0, b0), bk = line(b0, a0), r = [sg.at(0, .8), sg.at(sg.l, .8), sg.at(sg.l, -.8), sg.at(0, -.8)];
    box(r, 10.2, 20.4, SCREEN, CAPS); R.cap(K.orient(r, true), [], 10.2, DARK, true); [2.6, 8].forEach(function (a) { box([sg.at(a - .7, .6), sg.at(a + .7, .6), sg.at(a + .7, -.6), sg.at(a - .7, -.6)], -1, 10.2, MAST); });
    word(sg, 'AREAI5', .5, 9.8, 17.7, 2.2, WHITE, .88); word(bk, 'AREAI5', 3, 9.8, 10.6, 2, WHITE, .88);

    /* ================= Liftoff: three masts, a lattice of crossing tubes, the white pod with its ring of seats ================= */
    var X = 34.03, Y = -223.17, T0 = Math.atan2(-228.04 - Y, 33.5 - X), RAD = Math.PI / 180;
    function pt(az, rr, z) { var t = T0 + az * RAD; return [X + rr * Math.cos(t), Y + rr * Math.sin(t), z]; }
    [0, 120, 240].forEach(function (az) { var p = pt(az, 4.9, 0); R.member([p[0], p[1], -1], [p[0], p[1], 35], .7, .7, MAST, true); });
    for (k = 0; k < 6; k++) [1, -1].forEach(function (s) { var z = 0, p = null, az, top = k % 2 ? 37.9 : 28.4; for (i = -6; i <= (k % 2 ? 2 : 0); i++) { z = Math.max(-.5, 28.4 + 4.75 * i); az = 60 * k + s * 30 * i; var q = pt(az, 5.5, z > 28.4 ? 28.4 + (z - 28.4) * .69 : z); if (p) R.member(p, q, .38, .38, TUBE); p = q; } });
    // red tips carry one of the two directions on past the mast tops
    [0, 120, 240].forEach(function (az) { var a = pt(az, 5.3, 34.9), b = pt(az - 19, 5.6, 38), d = pt(az - 38, 5.7, 41); R.member(a, b, .42, .42, REDP); R.member(b, d, .36, .36, REDP, true); });
    R.lathe(X, Y, [[.5, 21.3], [2.4, 21.7], [3.4, 22.5], [3.7, 23.4], [3.3, 24.3], [2, 25], [.1, 25.2]], 16, POD); R.lathe(X, Y, [[1.6, 18.5], [1.6, 20], [.9, 20.4], [.9, 21.5]], 10, MAST); R.lathe(X, Y, [[2, 19.7], [2.9, 19.8], [2.9, 21], [2.2, 21]], 12, SEAT); [0, 120, 240].forEach(function (az) { R.member(pt(az, 1.4, 19.2), pt(az, 4.6, 19.6), .5, .6, MAST); });
    return R.finish();
  }
});
})();
