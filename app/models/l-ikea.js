/* Landmark: IKEA Las Vegas, 6500 IKEA Way, beside the 215 freeway at Durango Drive, 89148 (opened 18 May 2016): the blue store with its yellow entrance box, the names on the walls, and the three-sided sign on its tall pole.
   Sources, the fitted camera, every figure and its error: models/notes-ikea.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24.
   - After published pictures (for measuring only, not kept in the project), camera fitted by us: the west side, the south side, the yellow box, the roof, the tall sign.
   - Shown by no picture and drawn plain: the east side with its truck docks, the south-east face of the tall sign.
   Metres east (x) and north (y) of the point -115.2810, 36.0685; heights from the car park in front of the entrance. */
(function () {
'use strict';
VDMModels.define('L-ikea', {
  name: 'IKEA Las Vegas',
  category: 'Tourism',
  lng: -115.2810, lat: 36.0685,
  clear: 0, rot: 0, drape: false,
  note: 'The west and south sides, the entrance and the tall sign after published pictures, measured by us, good to about half a metre. ' +
    'Assumed: the east side, the ground floor behind the canopy, the exact rows of solar panels. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6bc' }), P = R.L.paint, i, j, G = -3.4, H = 12.4, HY = 12.75;
    var BLU = P('#003b70', .03), BLUD = P('#002a54', .02), YEL = P('#d2a106', .06), YELD = P('#a67f08', .03), LET = P('#e6b012', .62, '#ffc21e'), CAP = P('#8d8d8a', .02),
      GLS = P('#1d2a38', .05), GLL = P('#48535c', .12, '#ffe2b4'), CON = P('#77756f', .01), WHT = P('#8f908e', .02), GRY = P('#6b7076', .01), BRD = P('#83898f', .03),
      BAR = R.L.light('#f2f6ff', 1.1), ROOF = P('#94928d', .01), SOL = P('#1a2740', .01), UNIT = P('#7d7e7b', .02), DK = P('#23262a', .01);

    /* a front: u runs to the viewer's right from ox,oy, n outward */
    function front(ox, oy, dx, dy) { var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.o = [dy, -dx, 0]; f.r = Math.atan2(dy, dx); return f; }
    function on(f, a, b, z0, z1, n, L) { R.walls([f(a, n), f(b, n)], z0, z1, L, 0, 0, true); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function cap(r, z, L) { r = K.orient(r.slice(), true); R.asRoof(function () { R.cap(r, [], z, L); }); }
    function box(x0, x1, y0, y1, z0, z1, L, T) { R.box((x0 + x1) / 2, (y0 + y1) / 2, z0, x1 - x0, y1 - y0, z1 - z0, 0, L, T || L); }
    var WE = front(0, 0, 0, -1), SO = front(0, 0, 1, 0);   // west: u = -y, its n counts from x 0; south: u = x
    function W(x) { return front(x, 0, 0, -1); } function S(y) { return front(0, y, 1, 0); }

    /* the name as the pictures show it (heavy block letters), traced from the tall sign: x in 0..1580, height 0..1 */
    var GL = [[[0, 0], [175, 0], [175, 1], [0, 1]],
      [[263, 0], [435, 0], [435, 1], [263, 1]], [[435, .34], [490, 0], [700, 0], [600, .56], [677, 1], [500, 1], [435, .66]],
      [[753, 0], [915, 0], [915, 1], [753, 1]], [[915, 0], [1073, 0], [1073, .28], [915, .28]], [[915, .36], [1038, .36], [1038, .63], [915, .63]], [[915, .71], [1073, .71], [1073, 1], [915, 1]],
      [[1110, 0], [1265, 0], [1272, .21], [1300, .4], [1318, .6], [1318, 1], [1215, 1]], [[1380, 0], [1580, 0], [1475, 1], [1318, 1], [1318, .6], [1345, .4], [1373, .21]], [[1272, .21], [1373, .21], [1345, .4], [1300, .4]]];
    function ikea(f, u, w, z, h, n) { GL.forEach(function (g) { poly(f, g.map(function (q) { return [u + q[0] / 1580 * w, z + q[1] * h]; }), n, LET); }); }
    function words(f, u, z, w, h, n, o) { var p = f(u + w / 2, n); R.sign(p[0], p[1], z, w, h, f.r, o); }

    /* ================= the walls ================= */
    var main = [[-38.1, 140.2], [-38.1, -17], [-18.4, -17], [-18.3, -53.8], [70.9, -53], [70, -15.7], [82.4, -15.4], [81.5, 36.2], [81, 140.6]];
    R.walls(K.orient(main.slice(), true), G, H, BLU, 0);
    var inn = K.offset(K.orient(main.slice(), true), .5); R.asRoof(function () { R.band(K.orient(main.slice(), true), inn, H, H, CAP); }); R.walls(inn.slice().reverse(), H - .7, H, CAP, 0); cap(inn, H - .7, ROOF);
    // the truck docks and the small annex on the east side: the map's outline, plain, height assumed
    cap([[80.8, 36.2], [84.9, 36.2], [84.9, 49.7], [88, 53.1], [84.6, 56.9], [88, 60.3], [84.6, 63.7], [88, 67], [84.6, 70.4], [88, 73.8], [84.6, 77.6], [84.2, 83.9], [87.8, 87.3], [84.2, 90.6], [87.8, 94], [84.2, 97.4], [87.8, 100.7], [84.2, 104.6], [84.2, 109.9], [80.8, 109.9]], 5.4, CAP);
    R.walls([[84.9, 36.2], [84.9, 49.7], [88, 53.1], [84.6, 56.9], [88, 60.3], [84.6, 63.7], [88, 67], [84.6, 70.4], [88, 73.8], [84.6, 77.6], [84.2, 83.9], [87.8, 87.3], [84.2, 90.6], [87.8, 94], [84.2, 97.4], [87.8, 100.7], [84.2, 104.6], [84.2, 109.9]], G, 5.4, BLUD, 0, 0, true);
    on(S(36.2), 81.4, 84.9, G, 5.4, 0, BLUD); on(front(0, 109.9, -1, 0), -84.2, -80.9, G, 5.4, 0, BLUD); box(81.3, 92.1, 29.4, 34.3, G, 5.4, BLUD, CAP);

    /* ================= the yellow box over the entrance ================= */
    var x0 = -45.8, yS = -17.2, yN = 19.9, Y = W(x0), YS = S(yS), YN = front(0, yN, -1, 0), g0 = 4.8, g1 = 8.8, gl = 3.1, xw = -39.6;
    on(Y, -yN, -yS, g1, HY, 0, YEL); on(Y, -yN, -yS, g0, g1, -.25, GLS); on(Y, -yN, -yS, gl, g0, 0, YEL);
    on(YS, x0, -18.4, g1, HY, 0, YEL); on(YS, x0, -28.9, g0, g1, -.25, GLS); on(YS, -28.9, -18.4, gl, g1, 0, YEL); on(YS, x0, -18.4, gl, g0, 0, YEL); on(YS, -41.6, -18.4, G, gl, 0, YEL); on(YS, -42.2, -41.6, G, gl, 0, YELD);
    on(YN, 38.1, -x0, g1, HY, 0, YEL); on(YN, 38.1, 39.6, gl, g1, 0, YEL); on(YN, 39.6, -x0, g0, g1, -.25, GLS); on(YN, 38.1, -x0, gl, g0, 0, YEL);
    for (i = 1; i < 14; i++) on(Y, -yN + i * 2.65 - .07, -yN + i * 2.65 + .07, g0, g1, -.18, DK); on(Y, -yN, -yS, 7.75, 7.88, -.18, DK);
    var yr = [[x0, yS], [-18.4, yS], [-18.4, -16.5], [-37.6, -16.5], [-37.6, yN], [x0, yN]], yi = [[x0 + .5, yS + .5], [-18.4, yS + .5], [-18.4, -16.4], [-37.6, -16.4], [-37.6, yN - .5], [x0 + .5, yN - .5]];
    cap(yr, HY, CAP); on(front(0, -16.4, -1, 0), 18.4, 37.6, H - .7, HY, 0, CAP); on(front(-37.6, 0, 0, 1), -16.4, yN, H - .7, HY, 0, CAP);
    R.cap(K.orient([[x0, yS], [-38.1, yS], [-38.1, yN], [x0, yN]], true), [], gl, WHT, true);
    // under it: the glass front of the entrance, the yellow wall at its right, five grey round columns
    on(W(xw), -yN, 9, G, gl, 0, GLL); on(W(xw), 9, -yS, G, gl, 0, YELD); for (i = 0; i < 7; i++) on(W(xw), -yN + i * 4.6, -yN + i * 4.6 + .3, G, gl, .06, DK);
    [18.6, 10.2, 1.6, -7, -15.6].forEach(function (y) { R.box(-45, y, G, .75, .75, gl - G, 0, GRY, GRY, true); });
    R.letters3D(x0, 7, 3.4, 1.15, Y.r, { name: 'Entrance', rows: 9, font: '700', depth: .15, out: .05, color: '#ff2a18', k: .9, sideColor: '#8a1a12' });
    // the long lamps on arms above the walls
    function lamp(f, a, b, n, z, zw, k, L) { var p = f(a, n), q = f(b, n); R.member([p[0], p[1], z], [q[0], q[1], z], .28, .22, BAR); for (var m = 0; m < k; m++) { var u = a + (b - a) * (m + .5) / k, s = f(u, 0), t = f(u, n); R.member([s[0], s[1], zw], [t[0], t[1], z], .16, .16, L); } }
    lamp(Y, -yN - .5, -yS + .5, 2.2, 14.3, HY, 7, YELD); lamp(W(-38.1), -139, -101, 2, 13.8, H, 4, BLUD); lamp(W(-38.1), -47, -31.5, 2, 13.8, H, 2, BLUD);

    /* ================= the west wall: name, picture board (left blank), windows, canopy ================= */
    var B = W(-38.1); ikea(B, -137.2, 14, 8.9, 2.65, .22); words(B, -120.4, 8.55, 18.6, 2.1, .2, { name: 'Home furnishings', mixed: true, style: 'letters', color: '#ffb31a', k: .85 });
    on(B, -46.2, -32.3, 6.9, 11, .15, BRD); [[-106.3, -93.2], [-88, -76], [-57, -48.5]].forEach(function (q) { on(B, q[0], q[1], 5.6, 6.9, .06, GLL); });
    box(-45.1, -38.1, yN, 103.1, 4.95, 5.35, CAP, WHT); for (i = 0; i < 9; i++) R.box(-44.4, 26 + i * 9, G, .3, .3, 4.95 - G, 0, GRY, GRY, true);
    [[-72, -60], [-52, -41]].forEach(function (q) { on(B, q[0], q[1], .1, 3.4, .06, GLL); });
    box(-49.2, -38.1, 103.1, 113.7, 5.2, 5.8, CAP, WHT); box(-49, -38.1, 103.4, 108.4, G, 5.2, BLU); box(-44, -38.1, 108.4, 113.4, G, 5.2, BLUD); box(-49.2, -48.8, 113.7, 131, G, 2.5, CON);
    // the north wall: the second board only
    on(front(0, 140.4, -1, 0), 22, 36, 6.5, 10.7, .15, BRD);

    /* ================= the south block: its west wall and the raised board with the name on the freeway side ================= */
    ikea(W(-18.4), 35.7, 14.5, 8.7, 2.6, .22);
    box(1.9, 49.5, -54.1, -53.5, 11.4, 15.7, BLU, CAP); on(front(0, -53.45, -1, 0), -49.5, -1.9, H, 15.7, 0, GRY);
    ikea(S(-54.1), 4.6, 17.4, 11.75, 3.4, .22); words(S(-54.1), 24.7, 10.95, 23.8, 2.9, .2, { name: 'Home furnishings', mixed: true, style: 'letters', color: '#ffb31a', k: .85 });
    on(S(-53.8), -17.3, -3.8, 6.1, 10.5, .15, BRD); box(-18, 71, -56.8, -53.9, G, .08, CON);
    [[10.8, 16.4], [52.3, 58]].forEach(function (q) { box(q[0], q[1], -56, -53.9, 3.2, 3.5, WHT); on(S(-56), q[0], q[1], 3.5, 4.5, 0, WHT); R.member([q[0], -55, 3.35], [q[0] - 11.4, -55, .1], 2, .3, WHT); R.member([q[0], -56, 4.1], [q[0] - 11.4, -56, .8], .08, .7, WHT); on(S(-53.8), q[0] + .4, q[0] + 1.6, 3.5, 5.8, .05, BRD); box(q[0] + 5, q[0] + 5.3, -55.9, -55.6, G, 3.2, WHT); });
    box(-20.6, -18.4, -20.6, -17.3, 3.6, 3.9, WHT); R.member([-19.5, -20.6, 3.8], [-19.5, -29, .1], 1.6, .3, WHT); R.member([-20.4, -20.6, 4.6], [-20.4, -29, .9], .08, .7, WHT);

    /* ================= the roof: white, with fields of solar panels and air units ================= */
    var zr = H - .62;
    function sol(a, b, c, d) { R.cap([[a, c], [b, c], [b, d], [a, d]], [], zr, SOL); }
    R.asRoof(function () {
      [[-34, -15], [-11, 11], [15, 37], [41, 61], [64, 78]].forEach(function (c, m) { for (j = 0; j < 21; j++) { if ((j * 7 + m * 3) % 11 < 2) continue; var y = -11 + j * 7, a = (j * 5 + m * 7) % 9 === 0 ? 6 : 0, b = (j * 3 + m * 5) % 8 === 0 ? 7 : 0; sol(c[0] + a, c[1] - b, y, y + 5.2); } });
      sol(-15.5, -4, -50.5, -18); sol(0, 36, -50.5, -18); sol(39, 67, -50.5, -18);
    });
    for (i = 0; i < 26; i++) { var ux = [-13, 13, 39, 62.5, -30][i % 5], uy = -8 + ((i * 37) % 140); R.box(ux, uy, H - .7, 2.6, 4, 1.5, 0, UNIT, WHT); }
    [[4, -31], [-10, -24], [47, -42], [55, -22]].forEach(function (q) { R.box(q[0], q[1], H - .7, 4, 4, 1.7, 0, UNIT, WHT); });

    /* ================= the tall three-sided sign: place, size and height from the fitted camera ================= */
    (function () { var cx = -127.4, cy = -147.6, s = 15.7, z0 = 30.9, z1 = 34.1, r = s * .57735, h3 = r / 2;
      var A = [cx - s / 2, cy + h3], C = [cx, cy - r], D = [cx + s / 2, cy + h3], q = .5;
      R.walls([A, C, D], z0, z1, BLU, 0); var t = K.offset([A, C, D], .45); R.walls(t.slice().reverse(), z0, z1, BLUD, 0); R.band([A, C, D], t, z1, z1, BLU); R.band(t, [A, C, D], z0, z0, BLUD);
      var f1 = front(A[0], A[1], q, -.866025), f2 = front(D[0], D[1], -1, 0); [f1, f2].forEach(function (f) { ikea(f, 1.7, 12.4, z0 + .5, 2.2, .15); });
      R.cyl(cx, cy, .5, G, z0 - 2, 12, GRY); R.cyl(cx, cy, .4, z0 - 2, 36.2, 10, GRY); [A, C, D].forEach(function (p) { R.member([cx, cy, z0 + .6], [p[0], p[1], z0 + .6], .3, .3, GRY); });
    })();

    var res = R.finish();
    // the map's own block (inside its walls) goes; none of the map's trees on the building, its walks and at the foot of the tall sign
    res.masks = [[[-33, -12], [66, -12], [66, 136], [-33, 136]]];
    res.plants = [[[-58, 142], [-58, -23], [-24, -23], [-24, -64], [73, -64], [73, -18], [94, -18], [94, 112], [84, 142]], [[-131, -151], [-124, -151], [-124, -144], [-131, -144]]];
    return res;
  }
});
})();
