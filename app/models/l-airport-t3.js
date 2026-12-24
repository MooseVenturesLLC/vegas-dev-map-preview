/* Landmark: Terminal 3 of Harry Reid International Airport: the stone front with its glass slots, the curb and its long bent canopy, the gray middle, the folded concourse, the gate bridges and eight plain planes.
   Sources, every figure and its error: models/notes-zip-w28.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Height of the front 80 feet, stone, glass and louvers: the front maker's page; 14 gates and the length: the curb maker's page; both read 2026-12-23.
   - Shape of the front, the west end, the canopy and the roofs: the makers' photographs and an aerial photograph of 25 May 2015, measured by us to about half a meter near the west end and one to two meters elsewhere.
   - The land under our map lies about 4 m higher than in life north of the terminal, and the map's departures road about 7 m higher over the sea than in life: the front is lifted by 3.8 m, so that it stands 80 feet above the land as in life, and our curb lies at the height of the map's road.
   - Assumed: the east end mirrors the west end; the wall toward the planes is plain, no picture shows it close; which gates have a plane.
   Heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-airport-t3', {
  name: 'Harry Reid Airport: Terminal 3',
  category: 'Transportation',
  lng: -115.137389, lat: 36.086097,
  clear: 0, rot: 0,
  note: 'Terminal 3 (2012) with its stone front, long canopy, folded concourse roof and 14 gates, after the makers\' photographs and an aerial of 2015, measured by us. ' +
    'Assumed: the east end mirrors the west end, and the wall toward the planes. The planes only give life and scale. Outline is open map data.',
  build: function (K, info) {
    // x and y are written in the week's own grid; the zero point lies at (10, 255). N: height as in life, lifted front. Q: height on our map.
    var ZX = 10, ZY = 255, Q = 2.3, N = Q + 3.8, G = -3, i, j, k;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#9b9180', glass: '#28363a', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, STONE = P('#a1988a', .02), STONE2 = P('#8f867a', .02), JOINT = P('#7f7668', .01), PANE = P('#25353a', .03), BAR = P('#5f6563', .02), LIT = P('#8f7a56', .32, '#ffdca6'), METAL = P('#74766f', .02), METAL2 = P('#696b66', .02), REV = P('#7f827c', .02), REVD = P('#3f4340', .02), DARK = P('#2b2a28', .01), WHITE = P('#a39f94', .02),
      FOLD = P('#74756f', .02), FOLD2 = P('#6b6c67', .02), FASC = P('#878a84', .02), CLER = P('#22302f', .04, '#ffd9a6'), RW = R.L.roof(.54, 0, 1, 1), RT = R.L.roof(.27, 0, 1, 1), RG = R.L.roof(.4, 0, 1, 1), CAN = P('#6d706d', .02), CAN2 = P('#7a7d79', .02), UNDER = P('#4d4842', .02), PIER = P('#54463c', .02), CURB = P('#8f897d', .02), CURBE = P('#7d766a', .02), BOX = P('#8b8c86', .02), BR = P('#a19d93', .02), BRD = P('#5d605f', .02), LOUV = P('#5a5d5a', .02), WALLS = P('#6f6b62', .02);
    function M(p) { return [p[0] - ZX, p[1] - ZY]; }
    function wall(r, z0, z1, L) { R.walls(r.map(M), z0, z1, L, 0); }
    function sheet(r, z, L) { K.triangulate(K.orient(r.map(M), true), []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, z]; }), L, { toward: [0, 0, 1] }); }); }); }
    function F(a, b) { var A = M(a), B = M(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; f.t = [dx, dy, 0]; return f; }
    function strip(a, z0, z1, L) { R.walls(a, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    // a face through points [x, y, z] of the week's grid
    function face(pts, L, to, roof) { var g = function () { R.facePoly(pts.map(function (p) { return [M(p), p[2]]; }), L, { toward: to }); }; if (roof) R.asRoof(g); else g(); }
    function box(x0, y0, x1, y1, z0, z1, L, T) { var r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; wall(r, z0, z1, L); sheet(r, z1, T || L); }

    /* the long stone front, broken by eight glass slots; f runs along it from east to west as seen from the road */
    var W = -183.9, E = 295.9, S0 = 278.1, S1 = 304.8, TOP = 18.6 + N, f = F([E, S1], [W, S1]), SL = [274.6, 226.4, 165.5, 92.4, 30.9, -30, -103, -164], HW = 4.6, at = E, c;
    var DK = [[-190, 12.4], [-110, 12.2], [-50, 12], [10, 11.8], [70, 11.4], [130, 11.4], [190, 11.1], [250, 10.8], [310, 10.4]];
    function deck(x) { for (var q = 1; q < DK.length; q++) if (x <= DK[q][0]) { var a = DK[q - 1], b = DK[q]; return Q + a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return Q + 10.4; }
    function U(x) { return E - x; }
    SL.concat([null]).forEach(function (s, n) { var to = s == null ? W : s + HW, a = U(at), b = U(to); on(f, a, b, G, TOP, 0, STONE); for (k = 0; k < 6; k++) on(f, a, b, 15.8 - k * 2.6 + N - .06, 15.8 - k * 2.6 + N + .06, .05, JOINT); for (c = a + 7.5; c < b - 4; c += 7.5) on(f, c - .04, c + .04, 5 + N, TOP, .05, JOINT);
      // low windows and doors on the level of the curb
      var z = deck((at + to) / 2); if (b - a > 20) for (c = a + 6; c < b - 9; c += 11) { on(f, c, c + 5.5, z + .2, z + 2.5, .06, (n * 3 + Math.round(c)) % 5 === 0 ? LIT : PANE); on(f, c + 2.7, c + 2.8, z + .2, z + 2.5, .1, BAR); }
      if (s == null) return; at = s - HW;
      // the slot: glass set back, metal bars, stone cheeks, a notch in the roof edge
      var u0 = U(s + HW), u1 = U(s - HW), d = -1.4; on(f, u0, u1, G, TOP - .4, d, PANE); strip([f(u0, 0), f(u0, d)], G, TOP, STONE2); strip([f(u1, d), f(u1, 0)], G, TOP, STONE2);
      for (k = 1; k < 3; k++) on(f, u0 + k * 3.07 - .08, u0 + k * 3.07 + .08, G, TOP - .4, d + .06, BAR); for (k = 0; k < 9; k++) on(f, u0, u1, 17.2 - k * 2.6 + N - .06, 17.2 - k * 2.6 + N + .06, d + .06, BAR);
      on(f, u0 + .15, u0 + 2.95, z + .1, z + 3.2, d + .04, LIT); on(f, u0 + 3.25, u0 + 5.9, z + .1, z + 3.2, d + .04, n % 3 ? PANE : LIT); on(f, u0, u1, z + 3.2, z + 3.6, .5, METAL); });
    // the bands of high windows, each in a gray metal field: [west, east, panes]
    [[-157.7, -122.4, [[-133.2, -128], [-127.4, -122.8]]], [-84.5, -49.6, [[-84, -73.2], [-72.4, -61.6], [-60.8, -50.1]]], [-24, 10.8, [[-9.9, -1.6], [2.2, 10.4]]], [50, 86, [[50.4, 60.4], [64, 72.7]]], [112.2, 146.4, [[112.7, 123.2], [124, 134.6], [135.4, 145.9]]], [186.4, 221, [[186.8, 196], [198.5, 207.5]]], [247.7, 269.7, []]].forEach(function (h, n) {
      on(f, U(h[1]), U(h[0]), 13.2 + N, 15.8 + N, .06, REV); h[2].forEach(function (p, q) { var a = U(p[1]), b = U(p[0]); on(f, a, b, 13.35 + N, 15.65 + N, .11, (n * 2 + q) % 7 === 3 ? LIT : PANE); for (k = 1; k < 5; k++) on(f, a + (b - a) * k / 5 - .06, a + (b - a) * k / 5 + .06, 13.35 + N, 15.65 + N, .16, BAR); }); });
    // the slanted glass end in its stone frame, west as photographed, east as its mirror
    [[W, -1], [E, 1]].forEach(function (e) { var x = e[0], s = e[1], o = [s, 0, 0], g = x - s * 2.6, A = [303.8, 17.6], B = [280.9, 15.9], C = [281.3, -2.4], D = [304.1, -2.4], a = [303, 15.7], b = [281.8, 14.9], h = [281.8, -1.8], d = [303, -1.8], p = function (v, X) { return [X, v[0], v[1] + N]; };
      face([[x, S1, G], [x, S1, TOP], p(A, x), [x, D[0], G]], STONE, o); face([[x, S1, TOP], [x, S0, TOP], p(B, x), p(A, x)], STONE, o); face([[x, S0, TOP], [x, S0, G], [x, C[0], G], p(B, x)], STONE, o); face([[x, C[0], G], [x, D[0], G], p(D, x), p(C, x)], STONE2, o);
      face([p(A, x), p(B, x), p(b, g), p(a, g)], REVD, [0, 0, -1]); face([p(B, x), p(C, x), p(h, g), p(b, g)], REV, [0, 1, 0]); face([p(C, x), p(D, x), p(d, g), p(h, g)], REV, [0, 0, 1]); face([p(D, x), p(A, x), p(a, g), p(d, g)], REV, [0, -1, 0]); face([p(a, g), p(b, g), p(h, g), p(d, g)], PANE, o);
      for (k = 1; k < 7; k++) { var y = 303 - k * 3.03, zt = 15.7 - (303 - y) * .0377; face([[g + s * .06, y - .07, -1.8 + N], [g + s * .06, y + .07, -1.8 + N], [g + s * .06, y + .07, zt + N], [g + s * .06, y - .07, zt + N]], BAR, o); }
      for (k = 1; k < 13; k++) { y = -1.8 + k * 1.27 + N; face([[g + s * .06, 303, y - .05], [g + s * .06, 281.8, y - .05], [g + s * .06, 281.8, y + .05], [g + s * .06, 303, y + .05]], BAR, o); }
      [[2, 7], [5, 7], [3, 3]].forEach(function (q) { var y1 = 303 - q[0] * 3.03, z1 = -1.8 + q[1] * 1.27 + N; face([[g + s * .03, y1, z1], [g + s * .03, y1 - 3, z1], [g + s * .03, y1 - 3, z1 + 1.2], [g + s * .03, y1, z1 + 1.2]], LIT, o); }); });
    // roof of the front: pale, with a notch or a dark opening at every slot
    sheet([[W, 270], [E, 270], [E, S1 - .5], [W, S1 - .5]], TOP - .5, RW); face([[W, S1 - .5, TOP], [E, S1 - .5, TOP], [E, S1, TOP], [W, S1, TOP]], STONE2, [0, 0, 1], 1); strip([M([W, S1 - .5]), M([E, S1 - .5])], TOP - .5, TOP, STONE2);
    SL.forEach(function (s, n) { var z = TOP - .42, m = s > 60 ? 1 : -1; if (n === 0) return; if (n === 2 || n === 4 || n === 6) face([[s - 6, 283, z], [s + 6, 283, z], [s + 6, S1 - .5, z], [s - 6, S1 - .5, z]], CLER, [0, 0, 1], 1); else face([[s - 6 * m, S1 - .5, z], [s + 6 * m, S1 - .5, z], [s + 6 * m, 287, z]], CLER, [0, 0, 1], 1); });

    /* the curb at the height of the map's road, and the long canopy: a shallow V on slanted piers */
    for (i = 0; i < 40; i++) { var x0 = W + (E - W) * i / 40, x1 = W + (E - W) * (i + 1) / 40, z0 = deck(x0) + .1, z1 = deck(x1) + .1;
      face([[x0, S1, z0], [x1, S1, z1], [x1, 325.6, z1], [x0, 325.6, z0]], CURB, [0, 0, 1], 1); face([[x0, 325.6, z0 - 1], [x1, 325.6, z1 - 1], [x1, 325.6, z1], [x0, 325.6, z0]], CURBE, [0, 1, 0]); face([[x0, S1, z0 - 1], [x1, S1, z1 - 1], [x1, 325.6, z1 - 1], [x0, 325.6, z0 - 1]], UNDER, [0, 0, -1]);
      if (i % 2) { var xm = (x0 + x1) / 2; R.box(xm - ZX, 322 - ZY, G, 1.2, 1.2, deck(xm) - .9 - G, 0, CURBE, CURBE, true); } }
    [[W, -1], [E, 1]].forEach(function (e) { var z = deck(e[0]) + .1; face([[e[0], S1, z - 1], [e[0], 325.6, z - 1], [e[0], 325.6, z], [e[0], S1, z]], CURBE, [e[1], 0, 0]); });
    var CZ = [16.4 + Q, 15 + Q, 17.4 + Q], YN = 322.4, YV = 317.5, YS = 310, wx = W + 1;
    face([[wx, YN, CZ[0]], [E, YN, CZ[0]], [E, YV, CZ[1]], [wx, YV, CZ[1]]], CAN, [0, 0, 1], 1); face([[wx, YV, CZ[1]], [E, YV, CZ[1]], [E, YS, CZ[2]], [wx, YS, CZ[2]]], CAN2, [0, 0, 1], 1);
    face([[wx, YN, CZ[0] - .45], [E, YN, CZ[0] - .45], [E, YV, CZ[1] - .45], [wx, YV, CZ[1] - .45]], UNDER, [0, 0, -1]); face([[wx, YV, CZ[1] - .45], [E, YV, CZ[1] - .45], [E, YS, CZ[2] - .45], [wx, YS, CZ[2] - .45]], UNDER, [0, 0, -1]);
    face([[wx, YN, CZ[0] - .45], [E, YN, CZ[0] - .45], [E, YN, CZ[0]], [wx, YN, CZ[0]]], BOX, [0, 1, 0]); face([[wx, YS, CZ[2] - .45], [E, YS, CZ[2] - .45], [E, YS, CZ[2]], [wx, YS, CZ[2]]], BOX, [0, -1, 0]);
    [[wx, -1], [E, 1]].forEach(function (e) { face([[e[0], YN, CZ[0] - .45], [e[0], YV, CZ[1] - .45], [e[0], YV, CZ[1]], [e[0], YN, CZ[0]]], BOX, [e[1], 0, 0]); face([[e[0], YV, CZ[1] - .45], [e[0], YS, CZ[2] - .45], [e[0], YS, CZ[2]], [e[0], YV, CZ[1]]], BOX, [e[1], 0, 0]); });
    for (i = 1; i < 60; i++) { var rx = wx + (E - wx) * i / 60; face([[rx - .12, YN, CZ[0] + .04], [rx + .12, YN, CZ[0] + .04], [rx + .12, YV, CZ[1] + .04], [rx - .12, YV, CZ[1] + .04]], METAL2, [0, 0, 1], 1); face([[rx - .12, YV, CZ[1] + .04], [rx + .12, YV, CZ[1] + .04], [rx + .12, YS, CZ[2] + .04], [rx - .12, YS, CZ[2] + .04]], METAL2, [0, 0, 1], 1); }
    for (i = 0; i < 38; i++) { var px = W + 6 + i * 12.6, pz = deck(px) + .1; [[px - .35, -1], [px + .35, 1]].forEach(function (e) { face([[e[0], 318.7, pz], [e[0], 316.9, pz], [e[0], 315.7, CZ[1] + .15], [e[0], 319, CZ[1] - .3]], PIER, [e[1], 0, 0]); }); face([[px - .35, 318.7, pz], [px + .35, 318.7, pz], [px + .35, 319, CZ[1] - .3], [px - .35, 319, CZ[1] - .3]], PIER, [0, 1, 0]); face([[px - .35, 316.9, pz], [px + .35, 316.9, pz], [px + .35, 315.7, CZ[1] + .15], [px - .35, 315.7, CZ[1] + .15]], PIER, [0, -1, 0]); }

    /* the gray middle: a tan strip with long pale skylights, a white strip, a thin dark band of windows above the concourse */
    var MT = 17.95 + N; [[W, -1], [E, 1]].forEach(function (e) { var x = e[0], o = [e[1], 0, 0]; face([[x, S0, G], [x, 241, G], [x, 241, MT], [x, S0, MT]], METAL, o); for (k = 1; k < 5; k++) face([[x + e[1] * .05, S0, 12 + k * 2.2], [x + e[1] * .05, 241, 12 + k * 2.2], [x + e[1] * .05, 241, 12.1 + k * 2.2], [x + e[1] * .05, S0, 12.1 + k * 2.2]], METAL2, o); });
    sheet([[W, 257], [E, 257], [E, 270], [W, 270]], MT, RT); [[W, 3], [68, E]].forEach(function (s) { sheet([[s[0], 241], [s[1], 241], [s[1], 257], [s[0], 257]], MT, RW); strip([M([s[0], 241]), M([s[1], 241])], 16 + Q, MT, CLER); });
    [[-50, 257.5, 7], [74, 258, 10], [121, 257.5, 9], [-120, 262, 5], [200, 262, 5]].forEach(function (b) { box(b[0] - b[2] / 2, b[1] - 1.6, b[0] + b[2] / 2, b[1] + 1.6, MT, MT + 1.4, BOX); });
    // the two lower wings beside the middle, with their roof boxes
    [[-270.2, W, 241.8, 279.3], [E, 381.8, 243.2, 280.8]].forEach(function (a, n) { var z = 12.5 + Q; wall([[a[0], a[2]], [a[1], a[2]], [a[1], a[3]], [a[0], a[3]]], G, z, METAL2); sheet([[a[0], a[2]], [a[1], a[2]], [a[1], a[3]], [a[0], a[3]]], z - .1, RW); var s = n ? 1 : -1, xo = n ? a[1] : a[0]; [[9, 252, 9, 2.6], [15, 266, 8, 2.8], [45, 270, 6, 2], [60, 254, 10, 2.4]].forEach(function (b) { box(xo - s * b[0] - b[2] / 2, b[1] - 3, xo - s * b[0] + b[2] / 2, b[1] + 3, z - .1, z + b[3], BOX); });
      for (k = 1; k < 5; k++) face([[xo + s * .05, a[2], G + k * 3], [xo + s * .05, a[3], G + k * 3], [xo + s * .05, a[3], G + k * 3 + .1], [xo + s * .05, a[2], G + k * 3 + .1]], METAL, [s, 0, 0]); });

    /* the concourse: one long roof sloping down to the planes, with three folds and slanted glass ends */
    var XW = -293.4, XE = 406.9, YR = 241, YE = 209, YF = 213, ZR = 19.6 + Q, ZE = 11.4 + Q;
    function zr(y) { return ZE + (ZR - ZE) * (y - YE) / (YR - YE); }
    [[XW, 3], [68, XE]].forEach(function (s) { var a = s[0], b = s[1]; face([[a, YE, ZE], [b, YE, ZE], [b, YR, ZR], [a, YR, ZR]], FOLD, [0, -.3, 1], 1); face([[a, YE, ZE - 1.1], [b, YE, ZE - 1.1], [b, YE, ZE], [a, YE, ZE]], FASC, [0, -1, 0]); [215, 222, 229, 236].forEach(function (y) { face([[a, y, zr(y) + .04], [b, y, zr(y) + .04], [b, y + .3, zr(y + .3) + .04], [a, y + .3, zr(y + .3) + .04]], FOLD2, [0, -.3, 1], 1); }); face([[a, YE, ZE - 1.1], [b, YE, ZE - 1.1], [b, YF, ZE - .5], [a, YF, ZE - .5]], UNDER, [0, 0, -1]);
      var g = F([a, YF], [b, YF]), n = Math.round(g.L / 7.8); on(g, 0, g.L, G, 4.6 + Q, 0, WALLS); on(g, 0, g.L, 4.6 + Q, ZE - .5, 0, PANE); on(g, 0, g.L, 4.4 + Q, 4.8 + Q, .1, BAR); for (i = 0; i <= n; i++) on(g, Math.max(0, g.L * i / n - .25), Math.min(g.L, g.L * i / n + .25), 4.8 + Q, ZE - .5, .1, BAR); for (i = 0; i < n; i++) { on(g, g.L * (i + .15) / n, g.L * (i + .85) / n, G, 3.2 + Q, .06, i % 4 === 1 ? DARK : LOUV); if (i % 11 === 4) on(g, g.L * i / n + .4, g.L * (i + 1) / n - .4, 5 + Q, 7.4 + Q, .05, LIT); }
      // the side toward the lower center roof
      var m = a === XW ? b : a, t = a === XW ? 1 : -1; face([[m, YE, ZE - 1.1], [m, YR, ZE - 1.1], [m, YR, ZR], [m, YE, ZE]], METAL2, [t, 0, 0]); });
    // the back of the ridge over the lower wings: dark ribbed glass
    [[[W, 243], [XW, 243]], [[XE, 243], [E, 243]]].forEach(function (s) { var g = F(s[0], s[1]), n = Math.round(g.L / 3); on(g, 0, g.L, G, ZR - .3, 0, CLER); for (i = 0; i <= n; i++) on(g, g.L * i / n - .15, g.L * i / n + .15, 12.4 + Q, ZR - .3, .12, METAL2); });
    [[XW, W], [E, XE]].forEach(function (s) { face([[s[0], YR, ZR], [s[1], YR, ZR], [s[1], 243.4, ZR - .3], [s[0], 243.4, ZR - .3]], FASC, [0, .2, 1], 1); });
    // the folds: a dark wedge with a pale tip
    [[-178, -166, 1], [-67.5, -57, 1], [151, 140, 1]].forEach(function (s) { var a = s[0], b = s[1], h = .07, w = b + (a - b) * .5; face([[a, YR, ZR + h], [b, YR, ZR + h], [b, YE, ZE + h]], CLER, [0, -.3, 1], 1); face([[w, 221, zr(221) + 2 * h], [b, 221, zr(221) + 2 * h], [b, YE, ZE + 2 * h]], WHITE, [0, -.3, 1], 1); });
    // the slanted ends: a leaning frame, deep cheeks and dark glass, west as photographed, east as its mirror
    [[XW, -1], [XE, 1]].forEach(function (e) { var x = e[0], s = e[1], g = x - s * 4, o = [s, 0, 0], q = function (y, z, X) { return [X == null ? x : X, y, z > -2.5 ? z + 1 + Q : G]; };
      face([q(245.3, -9), q(239.6, -9), q(239.4, 3.7), q(236.8, 13.8), [x, YR, ZR], [x, 243.4, ZR - .3]], REV, o); face([[x, YR, ZR], q(236.8, 13.8), q(214.4, 7.9), [x, YE, ZE - 1.1], [x, YE, ZE]], FASC, o); face([q(214.4, 7.9), q(215.3, 2.6), q(213, 2.3), [x, YE, ZE - 1.1]], REV, o); face([q(215.3, 2.6), q(239.4, 3.7), q(239.5, 2.4), q(213, 1.5), q(213, 2.3)], WHITE, o);
      face([q(236.8, 13.8), q(214.4, 7.9), q(215, 7.4, g), q(236.2, 13, g)], METAL2, [0, 0, -1]); face([q(236.8, 13.8), q(239.4, 3.7), q(238.7, 3.9, g), q(236.2, 13, g)], REV, [0, -1, 0]); face([q(214.4, 7.9), q(215.3, 2.6), q(215.8, 2.9, g), q(215, 7.4, g)], REV, [0, 1, 0]); face([q(239.4, 3.7), q(215.3, 2.6), q(215.8, 2.9, g), q(238.7, 3.9, g)], WHITE, [0, 0, 1]);
      face([q(236.2, 13, g), q(238.7, 3.9, g), q(215.8, 2.9, g), q(215, 7.4, g)], PANE, o); for (k = 1; k < 6; k++) { var y = 215.4 + k * 3.7, yt = y - (k > 4 ? .6 : 0), G2 = g + s * .06; face([q(y - .08, 3, G2), q(y + .08, 3, G2), q(yt + .08, 7.5 + (yt - 215) * .2642, G2), q(yt - .08, 7.5 + (yt - 215) * .2642, G2)], BAR, o); }
      face([q(239.5, 2.4), q(213, 1.5), [x, 213, G], [x, 239.6, G]], DARK, o); });
    // the lower white roof in the center, dark glass and two gray blocks toward the planes
    (function () { var z = 15 + Q, g = F([3, 211.8], [68, 211.8]); sheet([[3, 211.8], [68, 211.8], [68, 257], [3, 257]], z, RW); strip([M([3, 241]), M([3, 257])], z, MT, METAL2); strip([M([68, 257]), M([68, 241])], z, MT, METAL2); strip([M([3, 257]), M([68, 257])], z, MT, METAL2); on(g, 0, g.L, G, z, 0, PANE); for (i = 1; i < 16; i++) on(g, 15 + 35 * i / 16 - .1, 15 + 35 * i / 16 + .1, G, z, .08, BAR); [4.4, 9, 13].forEach(function (h) { on(g, 15, 50, h, h + .25, .1, BAR); }); on(g, 15, 50, z - .6, z, .3, WHITE); box(3, 209, 18, 217, G, z - .4, METAL, RG); box(53, 209, 68, 217, G, z - .4, METAL, RG); box(21, 232, 33, 236, z, z + 1.6, BOX); box(43, 232, 55, 236, z, z + 1.6, BOX); })();

    /* the gate bridges, roots and ends read off the aerial: [root, end x, end y, second end] */
    [[-285, -294, 163.5], [-237, -230, 162.6], [-194, -188, 168], [-149, -136, 165.5], [-97, -94.5, 168.6], [-52, -42, 168.4], [-1, 4.6, 167.5], [55, 66.7, 173], [104, 108.4, 174], [156, 163.4, 172, 181, 199.6], [203, 211, 178], [246.5, 261, 182, 272, 202], [324.5, 346.6, 195.5, 346.8, 204.8], [382, 406, 187, 413, 208.7]].forEach(function (b) {
      box(b[0] - 2.2, 204, b[0] + 2.2, 213, 5 + Q, 8.4 + Q, BR);
      [[b[1], b[2]], b[3] != null ? [b[3], b[4]] : null].forEach(function (e) { if (!e) return; var dx = e[0] - b[0], dy = e[1] - 205, l = Math.hypot(dx, dy), a = Math.atan2(dy, dx); R.box((e[0] + b[0]) / 2 - ZX, (e[1] + 205) / 2 - ZY, 5.2 + Q, l, 2.9, 2.8, a, BR, BR); R.box(e[0] - ZX, e[1] - ZY, 4.8 + Q, 4.4, 4.2, 3.5, a, BRD, BR); R.box(b[0] + dx * .78 - ZX, 205 + dy * .78 - ZY, G, 1, 1.6, 5.4 + Q - G, a, BRD, BRD, true); }); });

    /* PLAIN PLANE: one shape for both parts of week 28, 158 triangles, white and gray, no airline; it only gives life and scale. (x, y) the tip of the nose, z the ground, rot the way the nose points. */
    function plane(K, R, x, y, z, rot) {
      var P = R.L.paint, WH = P('#aeaca6', .02), WG = P('#83868a', .02), EN = P('#9a9a98', .02), DK = P('#2a2e33', .01), GR = P('#55585c', .01), c = Math.cos(rot), s = Math.sin(rot);
      // a = meters back from the nose, b = to the left, h = above the ground
      function at(a, b, h) { return [[x - a * c - b * s, y - a * s + b * c], z + h]; }
      function face(p, L, b, h) { R.facePoly(p.map(function (q) { return at(q[0], q[1], q[2]); }), L, { toward: [-b * s, b * c, h] }); }
      function rod(p, q, w, L) { var A = at(p[0], p[1], p[2]), B = at(q[0], q[1], q[2]); R.member([A[0][0], A[0][1], A[1]], [B[0][0], B[0][1], B[1]], w, w, L); }
      // the body: five sections, [back from the nose, radius, height of the middle]
      var S = [[0, .05, 3.2], [1.3, 1.15, 3.35], [5, 2, 3.75], [25.5, 2, 3.75], [37.6, .3, 4.9]];
      R.surface(function (u, v) { var q = S[Math.round(u * 4)], t = -Math.PI / 2 + v * 2 * Math.PI, p = at(q[0], q[1] * Math.cos(t), q[2] + q[1] * Math.sin(t)); return [p[0][0], p[0][1], p[1]]; }, 4, 8, WH, { from: (function () { var p = at(15, 0, 3.75); return [p[0][0], p[0][1], p[1]]; })() });
      face([[1.75, .75, 4.75], [1.75, -.75, 4.75], [3, -.9, 5.45], [3, .9, 5.45]], DK, 0, 1);
      [1, -1].forEach(function (m) {
        face([[5.5, m * 2.04, 4.1], [27, m * 2.04, 4.1], [27, m * 2.04, 4.45], [5.5, m * 2.04, 4.45]], DK, m, 0);
        // wing: top, underside, front edge; then the turned-up tip
        var a = [12, m * 1.6, 3], b = [20.3, m * 16.4, 4.3], d = [21.9, m * 16.4, 4.3], e = [19.6, m * 1.6, 3], f = [12.3, m * 1.6, 2.3], g = [20.4, m * 16.4, 4.1];
        face([a, b, d, e], WG, 0, 1); face([f, g, d, e], WG, 0, -1); R.facePoly([a, b, g, f].map(function (q) { return at(q[0], q[1], q[2]); }), WH, { toward: [c, s, 0] });
        [1, -1].forEach(function (k) { face([[20.3, m * (16.4 + k * .04), 4.2], [21.9, m * (16.4 + k * .04), 4.2], [22.7, m * (17 + k * .04), 6.4], [21.9, m * (17 + k * .04), 6.4]], WH, k * m, 0); });
        // engine: six sides, a dark mouth
        var n = [], i; for (i = 0; i < 6; i++) n.push([Math.cos(i * Math.PI / 3) * 1.05, Math.sin(i * Math.PI / 3) * 1.05]);
        for (i = 0; i < 6; i++) { var p = n[i], q = n[(i + 1) % 6]; face([[11, m * 5.6 + p[0], 1.85 + p[1]], [11, m * 5.6 + q[0], 1.85 + q[1]], [15.2, m * 5.6 + q[0] * .7, 2 + q[1] * .7], [15.2, m * 5.6 + p[0] * .7, 2 + p[1] * .7]], EN, p[0] + q[0], p[1] + q[1]); }
        R.facePoly(n.map(function (p) { return at(11, m * 5.6 + p[0], 1.85 + p[1]); }), DK, { toward: [c, s, 0] });
        // small wing at the tail, one side of the fin, main wheels
        [1, -1].forEach(function (k) { face([[31.6, m * .6, 4.9 + k * .05], [35.4, m * 6.2, 5.4 + k * .05], [36.9, m * 6.2, 5.4 + k * .05], [35.8, m * .6, 4.9 + k * .05]], WG, 0, k); });
        face([[29.4, m * .16, 5.3], [35.9, m * .16, 5.2], [37.4, m * .06, 11.8], [35.3, m * .06, 11.8]], WH, m, 0);
        rod([17.9, m * 3.4, 0], [17.9, m * 3.2, 2.9], .75, GR);
      });
      rod([4.6, 0, 0], [4.6, 0, 2.2], .5, GR);
    }
    [[-274.6, 169], [-224.7, 168], [-130.6, 171], [-36.4, 174], [10.2, 173], [114, 179], [216.6, 183], [352.6, 200]].forEach(function (p) { plane(K, R, p[0] - ZX, p[1] - ZY, 0, Math.PI / 2); });
    var res = R.finish();
    res.masks = [[[-112.1, -6.6], [-99.1, -6.6], [-99.1, 5.0], [-112.1, 5.0]], [[206.2, -6.9], [219.2, -6.9], [219.2, 5.0], [206.2, 5.0]]];
    res.plants = [[[XW - 35, YE - 95], [XE + 45, YE - 95], [XE + 45, YE + 40], [XE + 5, YE + 40], [XE + 5, 283], [E + 4, 283], [E + 4, 328], [W - 4, 328], [W - 4, 282], [XW - 5, 282], [XW - 5, YE + 20], [XW - 35, YE + 20]].map(M)];
    return res;
  }
});
})();
