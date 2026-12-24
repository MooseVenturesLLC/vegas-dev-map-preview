/* Landmark: the Liberal Arts & Sciences building (building A, number 100) of Nevada State University, Henderson, 89002. Outside only. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w20.md (2026-12-23).
   - North side and east end: a Wikimedia Commons photograph of 6 September 2026. South side with the office wings: a picture on the university's own site. Steps of the walls: the university's floor plans of 1 February 2024.
   - Cameras fitted by us to the outline of our own map (open map data); it draws the building as two pieces, this is both.
   - Assumed: the west end, the west sides of the office wings, the height of the west stair, the roof surface.
   Campus meters east (x) and north (y) of the week's zero point; heights as read in the 2026 photograph, where the paving at the south door is 2.4. */
(function () {
'use strict';
VDMModels.define('L-nsu-liberal-arts', {
  name: 'Liberal Arts & Sciences, Nevada State University',
  category: 'Non-Tourism',
  lng: -114.938980, lat: 35.983285,
  clear: 0, rot: 0,
  note: 'North side and east end from a Wikimedia Commons photograph of 6 September 2026, south side from a picture on the university\'s own site, fitted by us to the outline: good to about 0.4 m. Steps of the walls agree with the university\'s floor plans of 1 February 2024. ' +
    'Assumed: the west end, the west sides of the office wings, the west stair\'s height, the roof surface. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeed6', material: { stone: '#7c7568', glass: '#20282d', coat: .3, light: '#ffe6c4' } });
    var OX = -160, OY = 76, H = -2.2, G = -1.6, q;
    var P = R.L.paint, B = R.L.stoneBlock;
    function pt(x, y) { return [x - OX, y - OY]; }
    function ring(a) { return K.orient(a.map(function (e) { return pt(e[0], e[1]); }), true); }
    // sides of the house, square to the map: a place along the side in campus meters, n outward
    function side(p, s, n) { return { p: p, s: s, n: n }; }
    function N(y) { return side(function (t, n) { return pt(t, y + (n || 0)); }, -1, [0, 1, 0]); }
    function S(y) { return side(function (t, n) { return pt(t, y - (n || 0)); }, 1, [0, -1, 0]); }
    function W(x) { return side(function (t, n) { return pt(x - (n || 0), t); }, -1, [-1, 0, 0]); }
    function E(x) { return side(function (t, n) { return pt(x + (n || 0), t); }, 1, [1, 0, 0]); }
    // a slanted side from a to b, a on the left of a viewer outside; places along it in meters from a
    function F(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, f = side(function (u, n) { return pt(a[0] + dx * u + dy * (n || 0), a[1] + dy * u - dx * (n || 0)); }, 1, [dy, -dx, 0]); f.L = l; return f; }
    function strip(p, z0, z1, l) { R.walls(p, z0 + H, z1 + H, l, 0, 0, true); }
    function on(f, a, b, z0, z1, n, l) { if ((b - a) * f.s < 0) { var t = a; a = b; b = t; } strip([f.p(a, n), f.p(b, n)], z0, z1, l); }
    function poly(f, p, n, l) { R.facePoly(p.map(function (e) { return [f.p(e[0], n), e[1] + H]; }), l, { toward: f.n }); }
    function cap(r, z, l, down) { if (down) R.cap(r, [], z + H, l, true); else R.asRoof(function () { R.cap(r, [], z + H, l); }); }
    // a wall ring with a thin metal edge and the roof a little lower behind it
    function block(r, z0, z, d, l, ed, rf) { r = ring(r); var i = K.offset(r, .35); R.walls(r, z0 + H, z + H, l, 0); if (d) { R.asRoof(function () { R.band(r, i, z + H, z + H, ed || EDGE); R.cap(i, [], z - d + H, rf || ROOF); }); R.walls(i.slice().reverse(), z - d + H, z + H, l, 0); } else cap(r, z, rf || ed || ROOF); }
    // a solid shelf standing out from a side, n0 to n1
    function ledge(f, a, b, z0, z1, n0, n1, l, tp) { if ((b - a) * f.s < 0) { var t = a; a = b; b = t; } on(f, a, b, z0, z1, n1, l); strip([f.p(a, n0), f.p(a, n1)], z0, z1, l); strip([f.p(b, n1), f.p(b, n0)], z0, z1, l); var r = K.orient([f.p(a, n0), f.p(a, n1), f.p(b, n1), f.p(b, n0)], true); cap(r, z1, tp || l); cap(r, z0, l, true); }
    // a window: glass, a frame round it, uprights at us and rails at zs
    function win(f, a, b, z0, z1, us, zs, g, fr) { var lo = Math.min(a, b), hi = Math.max(a, b); fr = fr || FRAME; on(f, lo, hi, z0, z1, .07, g || GLASS); (zs || []).concat([z0, z1]).forEach(function (z) { on(f, lo, hi, z - .05, z + .05, .15, fr); }); (us || []).concat([lo, hi]).forEach(function (u) { on(f, u - .05, u + .05, z0, z1, .16, fr); }); }
    function seq(a, b, n) { var o = [], k; for (k = 1; k < n; k++) o.push(a + (b - a) * k / n); return o; }
    // thin joints of the metal panels
    function joints(f, a, b, z0, z1, us, zs, l) { zs.forEach(function (z) { on(f, a, b, z - .025, z + .025, .03, l); }); us.forEach(function (u) { on(f, u - .025, u + .025, z0, z1, .035, l); }); }
    // the slanted letters of the banner, in a grid 0..1 high: bars [x0, y0, x1, y1]
    var GL = { B: [.92, [0, 0, .26, 1], [.2, 0, .78, .18], [.2, .41, .74, .58], [.2, .82, .76, 1], [.54, .12, .84, .45], [.52, .55, .8, .9]], e: [.78, [0, .1, .24, .6], [.1, 0, .66, .15], [.1, .55, .62, .7], [.48, .33, .7, .62], [.1, .28, .7, .4]], o: [.78, [0, .1, .24, .6], [.46, .1, .7, .6], [.1, 0, .6, .15], [.1, .55, .6, .7]], l: [.34, [0, 0, .26, 1]], d: [.78, [0, .1, .24, .6], [.46, 0, .7, 1], [.1, 0, .6, .15], [.1, .55, .6, .7]], '.': [.4, [0, 0, .26, .24]] };
    function word(f, t, x, z, h, n, l) { t.split('').forEach(function (c) { if (c === ' ') { x += f.s * .34 * h; return; } var g = GL[c]; g.slice(1).forEach(function (q) { poly(f, [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]].map(function (e) { return [x + f.s * (e[0] + e[1] * .2) * h, z + e[1] * h]; }), n, l); }); x += f.s * g[0] * h; }); }
    var BRK = B('#544339'), WING = B('#6a5c4e'), LOW = B('#5a493e'), METAL = P('#2a2b2f', .02), SEAM = P('#1b1c1f', .01), RIB = P('#3a3b40', .01), EDGE = P('#4a4a4c', .02), ROOF = P('#83877f', .01), FRAME = P('#26272a', .01), GLASS = P('#1f282d', .03), BLIND = P('#79776b', .04), LIT = P('#9c8f78', .3, '#ffe6c4'), NAVY = P('#161a22', .01), GOLD = P('#b08a35', .05), WHITE = P('#a5a59f', .05), BLACK = P('#17181a', .01);
    var X0 = -191.8, XB = -139, X1 = -120.5, YN = 93.4, YS = 67.9;
    function top(x) { return x > XB ? 15.1 : 15.1 + (x - XB) * .0398; } // level at the east, then falling to the west
    function up(f, a, b, z0, d, n, l) { poly(f, [[a, z0], [b, z0], [b, top(b) - d], [a, top(a) - d]], n, l); }
    function flat(x0, x1, y0, y1, d, l, down) { var p = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(function (e) { return [pt(e[0], e[1]), top(e[0]) - d + H]; }); if (down) R.facePoly(p, l, { down: true }); else R.asRoof(function () { R.facePoly(p, l); }); }
    var n = N(92.5), s = S(68.6), fn = N(YN), fs = S(YS), e = E(X1);

    /* ================= the dark metal frame: a roof edge on both long sides, folded down over the east end ================= */
    [[X0, XB], [XB, X1]].forEach(function (a) {
      [[fn, 92.5, YN], [fs, YS, 68.6]].forEach(function (k) { poly(k[0], [[a[0], top(a[0]) - .9], [a[1], top(a[1]) - .9], [a[1], top(a[1])], [a[0], top(a[0])]], 0, METAL); flat(a[0], a[1], k[1], k[2], .9, SEAM, true); });
      flat(a[0], a[1], YS, YS + .7, 0, EDGE); flat(a[0], a[1], YN - .7, YN, 0, EDGE); flat(a[0], a[1], YS + .7, YN - .7, .35, ROOF);
      for (q = 1; q < 12; q++) { var x = a[0] + (a[1] - a[0]) * q / 12; [fn, fs].forEach(function (f) { on(f, x - .03, x + .03, top(x) - .9, top(x) - .02, .03, RIB); }); }
    });
    on(W(X1 - .7), YS + .7, YN - .7, 14.75, 15.1, 0, METAL); on(E(X0 + .7), YS + .7, YN - .7, top(X0) - .35, top(X0), 0, METAL); // the inside of the two end edges
    flat(X1 - .7, X1, YS, YN, -.03, EDGE); flat(X0, X0 + .7, YS, YN, -.03, EDGE);
    on(e, YS, YN, 5.67, 15.1, 0, METAL); for (q = 1; q < 34; q++) on(e, YS + q * .75 - .03, YS + q * .75 + .03, 5.67, 15.08, .03, RIB);
    [fn, fs].forEach(function (f) { on(f, -121.5, X1, 5.67, 14.2, 0, METAL); on(f, X0, -190.8, 5.6, 12.1, 0, METAL); });
    [[E, -190.8, 12.1], [W, -121.5, 14.2]].forEach(function (k) { on(k[0](k[1]), 92.5, YN, 5.6, k[2], 0, METAL); on(k[0](k[1]), YS, 68.6, 5.6, k[2], 0, METAL); });
    cap(ring([[-121.7, YS], [X1, YS], [X1, YN], [-121.7, YN]]), 5.67, SEAM, true);
    on(W(X0), YS, YN, 5.6, 13, 0, METAL);
    ledge(n, -121.5, -140.3, 5.67, 6.6, 0, .9, METAL, EDGE); for (q = 0; q < 14; q++) on(n, -122.6 - q * 1.3, -122.66 - q * 1.3, 5.75, 6.58, .93, RIB);

    /* ================= the walls behind it: red-brown block ================= */
    up(n, -130.1, -121.5, G, .85, 0, BRK); up(n, XB, -136.9, G, .85, 0, BRK); up(n, X0, XB, G, .85, 0, BRK); up(s, X0, XB, G, .85, 0, BRK); up(s, XB, -121.5, G, .85, 0, BRK);
    on(E(-121.7), 68.6, 92.5, G, 5.67, 0, BRK); on(W(X0), 68.6, 92.5, G, 5.6, 0, BRK);
    // the entrance on the north: a deep notch with glass at the back
    var nb = N(87.3); on(nb, -136.9, -130.1, G, 14.3, 0, BRK); on(E(-136.9), 87.3, 92.5, G, 14.3, 0, BRK); on(W(-130.1), 92.5, 87.3, G, 14.3, 0, BRK); win(nb, -136.8, -130.2, G, 10, [-135.1, -133.5, -131.8], [4.6, 6.6, 8.4]); on(nb, -133.4, -131.9, 6.8, 8.2, .11, LIT); cap(ring([[-136.9, 87.3], [-130.1, 87.3], [-130.1, 92.5], [-136.9, 92.5]]), 14.19, SEAM, true);
    // windows of the plain wall: four panes in a black box above, a low band below
    win(n, -140.2, -148, 8.15, 9.45, seq(-140.2, -148, 4), [], BLIND, BLACK); win(n, -140.9, -147.7, 3.74, 4.34, seq(-140.9, -147.7, 5), [], GLASS, BLACK);

    /* the black box on the upper floor, with its four slit windows */
    ledge(n, -148.8, -188.9, 5.6, 11.5, 0, 1.5, METAL, EDGE); var bx = N(94); for (q = 1; q < 40; q++) on(bx, -148.8 - q - .03, -148.8 - q + .03, 5.62, 11.48, .03, q % 2 ? SEAM : RIB);
    [[-150.4, -157.7], [-160.4, -167.6], [-170.4, -177.5], [-180.2, -187]].forEach(function (a) { win(bx, a[0], a[1], 8.45, 9, seq(a[0], a[1], 4), [], BLIND, BLACK); win(n, a[0], a[1], 4.45, 5.05, seq(a[0], a[1], 4), [], GLASS, BLACK); });

    /* ================= the south side: three office wings of lighter brick, dark glass between them ================= */
    [[-189, -179.1], [-169.2, -159.2], [-149.1, -139]].forEach(function (a) {
      block([[a[0], 59.6], [a[1], 59.6], [a[1], 68.8], [a[0], 68.8]], G, 11.23, .4, WING, P('#6e6156', .02)); var m = (a[0] + a[1]) / 2, f = S(59.6); on(f, m - .25, m + .25, G, 9.6, .05, BLACK);
      [E(a[1]), W(a[0])].forEach(function (f) { [60.4, 62.6, 64.8, 66.8].forEach(function (y) { [8.65, 3.6].forEach(function (z) { on(f, y, y + 1.25, z, z + .6, .05, GLASS); on(f, y + .59, y + .66, z, z + .6, .09, FRAME); }); }); });
    });
    [[-179.1, -169.2], [-159.2, -149.1], [-139, -130]].forEach(function (a, k) { win(s, a[0], a[1], G, 10.1, seq(a[0], a[1], 6), [4.6, 6.4, 8.4]); if (k < 2) on(s, a[0] + 3.4, a[0] + 4.9, 2.5, 4.5, .11, LIT); });
    on(s, -138.8, -123.7, 11.5, 14.15, .12, NAVY); word(s, 'Be Bold.', -135.5, 12.15, 1.45, .17, GOLD);
    [[9.7, 10.15], [8.3, 8.75], [6.84, 7.3]].forEach(function (z) { on(s, -130, -121.5, z[0], z[1], .04, BLACK); });
    block([[-130, 65.7], [-121.7, 65.7], [-121.7, 68.7], [-130, 68.7]], G, 6.31, .3, LOW, EDGE); win(S(65.7), -127.2, -122.3, 3.6, 4.5, [-125.6, -124], []);

    /* the west end: the low rooms and the stair, steps from the floor plan */
    block([[-191.8, 75.5], [-203, 75.5], [-203, 79], [-210.3, 79], [-210.3, 90.6], [-191.8, 90.6]], G, 7.75, .4, BRK, EDGE); block([[-196, 71.6], [-191.8, 71.6], [-191.8, 80.5], [-196, 80.5]], G, 11.2, .4, BRK, EDGE); [-208.7, -203.2, -194.6].forEach(function (x) { on(N(90.6), x - .95, x + .95, G, 4.55, .05, BLACK); });
    // the long screen for the machines on the roof
    block([[-180.7, 72], [-150, 72], [-150, 84], [-180.7, 84]], 12.6, 15.75, .5, METAL, EDGE);

    /* the university's sign of two letters: gold with a black edge on the north, white on the east end */
    var NS = [[.3, [.8, 3.38], [.8, 1.73]], [.2, [.1, 3.42], [1.1, 3.45]], [.2, [.2, 1.72], [1.4, 1.73]], [.44, [.8, 3.3], [3.4, 1.72]], [.3, [3.4, 3.44], [3.4, 1.67]], [.2, [2.8, 3.44], [4, 3.46]], [.36, [4.4, 2.19], [3.9, 2.37], [3.2, 2.53], [2.5, 2.53], [1.8, 2.37], [1.6, 2.05], [1.7, 1.7], [2.3, 1.45], [3.2, 1.35], [4, 1.2], [4.4, .91], [4.3, .54], [3.5, .29], [2.6, .27], [1.7, .44], [1.3, .62]], [.2, [4.4, 2.56], [4.4, 1.86]], [.2, [1.3, .99], [1.3, .22]]];
    function sign(f, t, z, w, n, l) { NS.forEach(function (k) { for (var i = 1; i < k.length - 1; i++) { var a = k[i], b = k[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = (k[0] + w) / 2, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, c = (k[0] > .35 ? .1 : 0) + w / 2;
      poly(f, [[a[0] - ux * c - uy * h, a[1] - uy * c + ux * h], [a[0] - ux * c + uy * h, a[1] - uy * c - ux * h], [b[0] + ux * c + uy * h, b[1] + uy * c - ux * h], [b[0] + ux * c - uy * h, b[1] + uy * c + ux * h]].map(function (q) { return [t + f.s * q[0], z + q[1]]; }), n, l); } }); }
    sign(n, -123.2, 10.1, .34, .12, BLACK); sign(n, -123.2, 10.1, 0, .2, GOLD); sign(e, 86.3, 10.1, 0, .12, WHITE);

    var r = R.finish();
    r.masks = [ring([[-210.3, 90.6], [-210.3, 79], [-203, 79], [-203, 75.5], [-196, 75.5], [-196, 71.6], [-189, 68.6], [-189, 59.6], [-139, 59.6], [-139, 65.7], [-120.5, 65.7], [-120.5, 93.4], [-148.8, 94], [-188.9, 94], [-191.8, 90.6]])];
    return r;
  }
});
})();
