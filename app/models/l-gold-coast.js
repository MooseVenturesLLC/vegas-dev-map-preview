/* Landmark: Gold Coast hotel and casino, 4000 West Flamingo Road, 89103 (opened December 1986): the ten-floor hotel slab, the white arcades with tile roofs along the front, the entrance tower with its coloured window, the casino entrance with its gabled tower, the covered drive, the bridge to the garage, the low parking deck, the garage and the tall road sign.
   Sources, cameras, every figure and its error: models/notes-gold-coast.md (2026-12-24).
   - Outline: as our own map draws it (open map data), from the Strip's data file of the map.
   - After published pictures (for measuring only, not kept in the project), cameras fitted by us: the whole front from the south-east, the hotel's south face and east end, the covered drive, both faces of the road sign; the casino entrance and the arcades on both sides of it from a free picture of 29 January 2012, straight on.
   - Shown by no picture and drawn plain: the north and west sides, the front west of the last arcade, the garage but for its roof, its arches and its corner tower, the roofs behind the front.
   It stands INSIDE the Strip's box: its list entry carries "box": 1 and four drop points (see the notes).
   Metres east (x) and north (y) of the point; the front looks south to Flamingo Road. */
(function () {
'use strict';
VDMModels.define('L-gold-coast', {
  name: 'Gold Coast', category: 'Tourism',
  lng: -115.1925222, lat: 36.1166216,
  clear: 0, rot: 0, drape: false,
  note: 'The front, the hotel tower and the road sign after published pictures, measured by us: the tower good to about a metre, the front to two or three metres, the sign to a tenth of its size and about ten metres of place. ' +
    'Assumed: the north and west sides, the far west of the front, most of the garage. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' }), P = R.L.paint, PI2 = Math.PI * 2, i, j;
    var WH = P('#a59e92', .03), WHL = P('#b3aca0', .04), WHD = P('#867f75', .02), MOLD = P('#5d3d31', .02), SOF = P('#7d7466', .1, '#ffd9a0'),
      TILE = P('#4c2b20', .01), TILD = P('#40241b', .01), GAP = P('#63676a', .02), PANE = P('#262c31', .03), WARM = P('#a37c48', .4, '#ffd090'),
      INN = P('#8f9484', .3, '#e6f0c8'), DOOR = P('#4c5a55', .06, '#cfe8d8'), BLUE = P('#3d5c86', .22, '#9cc4ff'), WOOD = P('#4a2d1c', .05, '#ffc890'), AMB = P('#7a4430', .3, '#ffb27a'), DK = P('#211f1d', .01), DK2 = P('#3a3733', .01), CONC = P('#77726a', .01), DECK = P('#8b857b', .01), STEEL = P('#55524d', .01),
      RF1 = R.L.roof(.325, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0);

    /* ---- small tools: a front runs from ox,oy along dx,dy; u to the viewer's right, n outward ---- */
    function front(ox, oy, dx, dy) { var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.o = [dy, -dx, 0]; return f; }
    function S(y) { return front(0, y, 1, 0); } function N(y) { return front(0, y, -1, 0); } function E(x) { return front(x, 0, 0, 1); } function W(x) { return front(x, 0, 0, -1); }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function flat(f, ring, n, L) { K.triangulate(ring, []).forEach(function (t) { poly(f, t, n, L); }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    function box(x0, y0, x1, y1, z0, z1, L, T) { var r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; R.walls(r, z0, z1, L, 0); cap(r, z1, T || L); if (z0 > 1) cap(r, z0, SOF, true); }
    /* hip roof over a rectangle: eaves at z with overhang o, up h over an inset of g metres; the flat rest is closed */
    function hip(x0, y0, x1, y1, z, o, h, g, L, top) { var a = [[x0 - o, y0 - o], [x1 + o, y0 - o], [x1 + o, y1 + o], [x0 - o, y1 + o]], w = Math.min(x1 - x0, y1 - y0) / 2 + o - .02; g = Math.min(g, w);
      R.walls(a, z - .28, z, WHL, 0); cap(a, z - .28, SOF, true); var b = [[a[0][0] + g, a[0][1] + g], [a[1][0] - g, a[1][1] + g], [a[2][0] - g, a[2][1] - g], [a[3][0] + g, a[3][1] - g]];
      R.asRoof(function () { R.band(a, b, z, z + h, L || TILE); }); cap(b, z + h, top || L || TILE); }
    /* a tile skirt along one front, from the eave out at n1 back to n0 */
    function skirt(f, a, b, z, h, n0, n1) { R.asRoof(function () { quad([[f(a, n1), z], [f(b, n1), z], [f(b, n0), z + h], [f(a, n0), z + h]], TILE, [f.o[0], f.o[1], 1]); });
      on(f, a, b, z - .3, z, n1, WHL); strip([f(a, 0), f(a, n1)], z - .3, z, WHL); strip([f(b, n1), f(b, 0)], z - .3, z, WHL); quad([[f(a, 0), z - .3], [f(b, 0), z - .3], [f(b, n1), z - .3], [f(a, n1), z - .3]], SOF, [0, 0, -1]); }
    function arcp(c, h, zs, m) { var o = [], k; for (k = 0; k <= m; k++) { var w = Math.PI * (1 - k / m); o.push([c + h * Math.cos(w), zs + h * Math.sin(w)]); } return o; }
    function moulding(f, c, h, zs, w, n, L, m) { var a = arcp(c, h, zs, m), b = arcp(c, h + w, zs, m), k; for (k = 0; k < m; k++) poly(f, [a[k], a[k + 1], b[k + 1], b[k]], n, L); }
    /* a wall with real arched openings, d deep, a lit wall behind; cs the middles, h half the width, zs where the curve starts */
    function arcade(f, a, b, cs, h, zs, zt, d, back, low) { var m = 6, u = a, k;
      cs.forEach(function (c) { on(f, u, c - h, 0, zt, 0, WH); on(f, u + .04, c - h, .05, 1.1, .1, MOLD); on(f, u, c - h, zs - .35, zs - .05, .1, WHL); u = c + h; var q = arcp(c, h, zs, m);
        for (k = 0; k < m; k++) { poly(f, [q[k], q[k + 1], [q[k + 1][0], zt], [q[k][0], zt]], 0, WH); quad([[f(q[k][0], 0), q[k][1]], [f(q[k + 1][0], 0), q[k + 1][1]], [f(q[k + 1][0], -d), q[k + 1][1]], [f(q[k][0], -d), q[k][1]]], SOF, [f.o[0] * 0 + (c - (q[k][0] + q[k + 1][0]) / 2) * -f.o[1], (c - (q[k][0] + q[k + 1][0]) / 2) * f.o[0], -1]); }
        strip([f(c - h, 0), f(c - h, -d)], 0, zs, WHD); strip([f(c + h, -d), f(c + h, 0)], 0, zs, WHD); moulding(f, c, h, zs, .28, .06, MOLD, m);
        on(f, c - h, c + h, 0, zs + h, -d, back || INN); on(f, c - h * .62, c + h * .62, low ? 0 : .8, 2.7, -d + .06, low || BLUE); if (!low) { on(f, c - h * .62, c + h * .62, 1.68, 1.82, -d + .09, DK2); on(f, c - .08, c + .08, .8, 2.7, -d + .09, DK2); } });
      on(f, u, b, 0, zt, 0, WH); on(f, u, b, .05, 1.1, .1, MOLD); }
    /* the open upper floor: deep square openings between piers */
    function loggia(f, a, b, m, z0, z1) { var w = (b - a) / m, k; for (k = 0; k < m; k++) { var u = a + k * w; on(f, u + .55, u + w - .55, z0, z1, .05, DK2); on(f, u + 1.3, u + w - 1.3, z0 + .75, z1 - .35, .09, AMB); on(f, u + w / 2 - .06, u + w / 2 + .06, z0 + .75, z1 - .35, .11, DK2); on(f, u + .55, u + w - .55, z0, z0 + .75, .12, WHL); } on(f, a, b, z0 - .45, z0 - .2, .16, MOLD); }

    /* ================= the hotel: ten floors, eave measured at 31.6 m ================= */
    var TX0 = -95, TX1 = 80.5, TY0 = 41.1, TY1 = 61.7, TE = 31.6, FS = S(TY0), FN = N(TY1), COL = [];
    (function () { R.walls([[TX0, TY0], [TX1, TY0], [TX1, TY1], [TX0, TY1]], 0, TE, WHL, 0); for (i = 0; i < 7; i++) COL.push(22.5 + i * 8.3); for (i = 0; i < 11; i++) COL.push(-4.2 - i * 8.31);
      hip(TX0, TY0, TX1, TY1, TE, .8, 1.5, 3, TILE, RF1);
      function pair(f, u, k0, s) { on(f, u - 2.15, u + 2.15, 29.98 - (9 - k0) * 2.65 - 1.9, 29.98, .04, GAP); for (var k = k0; k < 10; k++) { var z = 28.9 - (9 - k) * 2.65; for (var q = 0; q < 2; q++) { var c = u + (q ? 1.05 : -1.05), lit = (k * 7 + q * 3 + Math.round(u * 3) + s) % 11 === 0; on(f, c - .88, c + .88, z - .9, z + .88, .08, lit ? WARM : PANE); } } }
      COL.forEach(function (u) { pair(FS, u, 3, 0); pair(FN, -u, 1, 5); });
      [15.6, 3.4].forEach(function (u) { on(FS, u - .95, u + .95, 9.5, 29.98, .04, GAP); for (var k = 3; k < 10; k++) { var z = 28.9 - (9 - k) * 2.65; on(FS, u - .8, u + .8, z - .9, z + .88, .08, PANE); } });
      // the east end has one narrow row of windows (seen); the west end is plain, no picture shows it
      for (var k = 3; k < 10; k++) { var z = 28.9 - (9 - k) * 2.65; on(E(TX1), 50.6, 51.9, z - .8, z + .7, .05, k % 4 === 1 ? PANE : WARM); }
      // the lift tower with its own roof and the flagpole
      var y0 = TY0 - 1.6, f = S(y0); box(5.6, y0, 14.4, 50.5, 9, 34.9, WHL); hip(5.6, y0, 14.4, 50.5, 34.9, 1, 1.7, 5, TILE); for (k = 3; k < 11; k++) { z = 28.9 - (9 - k) * 2.65; on(f, 8.7, 11.3, z - .85, z + .8, .05, PANE); on(f, 8.4, 11.6, z + .95, z + 1.1, .1, WHD); }
      R.pipe([10, 46, 36], [10, 46, 47.5], .09, STEEL, { seg: 5 }); var f0 = front(10, 46, .97, .243), b0 = front(10, 46, -.97, -.243), RD = P('#7d2521', .04), WF = P('#a9a59b', .04), BL = P('#29304f', .03);
      for (i = 0; i < 7; i++) { on(f0, .1, 3.1, 45.3 + i * .27, 45.57 + i * .27, 0, i & 1 ? WF : RD); on(b0, -3.1, -.1, 45.3 + i * .27, 45.57 + i * .27, 0, i & 1 ? WF : RD); } on(f0, .1, 1.3, 46.1, 47.19, .02, BL); on(b0, -1.3, -.1, 46.1, 47.19, .02, BL); })();

    /* ================= the casino hall behind the front ================= */
    var FY = -43.4, HZ = 13.6;
    (function () { var r = [[-117, -38.6], [58.6, -38.6], [58.6, 41.1], [-117, 41.1]]; R.walls(r, 9, HZ, WH, 0); cap(r, HZ - .8, RF1); R.walls(K.offset(r, .4).slice().reverse(), HZ - .8, HZ, WHD, 0); R.asRoof(function () { R.band(r, K.offset(r, .4), HZ, HZ, WHL); });
      // the west part and the strip south of it: no picture, plain
      var w = K.orient([[-177.8, -28.9], [-121.5, -28.8], [-121.5, FY], [-84, FY], [-84, -36], [-94.8, 36.6], [-177.8, 36.4]], true); R.walls(w, 0, 10, WH, 0); cap(w, 9.95, RF2);
      strip([[63.1, 36.2], [-94.8, 36.6]], 0, 10, WH); cap([[-95, 36.6], [63.1, 36.2], [63.1, 41.2], [-95, 41.2]], 9.95, RF2); strip([[63.1, 17.5], [63.1, 41.2]], 0, 10, WH); cap([[58.6, -21], [63.1, -21], [63.1, 41.2], [58.6, 41.2]], 9.95, RF2);
      [[-90, 10, 9, 5], [-60, -8, 7, 4], [-60, 24, 8, 5], [-28, 12, 9, 5], [-2, -14, 7, 4], [2, 22, 8, 5], [32, 4, 9, 5], [44, 26, 6, 4], [28, -22, 6, 4], [-95, -20, 7, 4], [-150, 5, 8, 5], [-135, -14, 6, 4]].forEach(function (q) { var z = q[0] < -118 ? 9.95 : HZ - .8; box(q[0] - q[2] / 2, q[1] - q[3] / 2, q[0] + q[2] / 2, q[1] + q[3] / 2, z, z + 1.7, CONC, DECK); }); })();

    /* ================= the front on Flamingo Road, from east to west ================= */
    var F = S(FY), FE = E(63.2);
    // east arcade, turning the corner to the covered drive
    arcade(F, 46.2, 63.2, [49.4, 54.8, 60.2], 1.95, 3.2, 10.3, 2.6); loggia(F, 46.6, 62.8, 3, 7.3, 9.6); skirt(F, 46.2, 64, 10.3, 1.9, -4.8, .8);
    arcade(FE, FY, -21, [-40, -34.8, -29.6], 1.95, 3.2, 10.3, 2.6); loggia(FE, FY + .4, -26.6, 3, 7.3, 9.6); skirt(FE, FY - .8, -20.9, 10.3, 1.9, -4.6, .8);
    // second arcade
    arcade(F, 13, 32.4, [17.2, 22.8, 28.4], 1.95, 3.2, 10.3, 2.6); loggia(F, 14.4, 31.6, 3, 7.3, 9.6); skirt(F, 12, 33, 10.3, 1.9, -4.8, .8);
    // entrance tower with the tall coloured window, lit side walls and the low colonnade
    (function () { var a = 38.2, b = 45, c = 41.6, n = 1.5; on(F, 32.4, 46.2, 0, 11.6, 0, WHL); skirt(F, 32.6, 38.2, 11.8, 1.6, -3, .7); skirt(F, 45, 47.2, 11.8, 1.6, -3, .7);
      box(a, FY - n, b, FY + 6, 0, 14, WHL); hip(a, FY - n, b, FY + 6, 14, 1.2, 1.9, 6, TILE);
      var g = [P('#2f6e62', .6, '#7fe0b8'), P('#6e5a96', .55, '#c8a0ff'), P('#b08a30', .7, '#ffd860'), P('#3f7a4a', .6, '#9cf09a')], w = 1.35; on(F, c - w - .25, c + w + .25, 5.4, 10.9, n + .05, MOLD); moulding(F, c, w, 10.9, .25, n + .05, MOLD, 8); on(F, c - w, c + w, 5.6, 10.9, n + .1, g[0]); poly(F, [[c - w, 10.9]].concat(arcp(c, w, 10.9, 8)), n + .1, g[2]);
      for (i = 0; i < 5; i++) { on(F, c - w + .1, c + w - .1, 5.9 + i, 6.1 + i, n + .13, DK2); if (i < 4) on(F, c - .75, c + .75, 6.3 + i, 6.85 + i, n + .14, g[(i + 1) % 4]); } on(F, c - .06, c + .06, 5.6, 12, n + .15, DK2);
      [35.6, 46].forEach(function (u) { for (i = 0; i < 4; i++) on(F, u - .45, u + .45, 5.2 + i * 1.3, 6.4 + i * 1.3, .06, g[(i + 1) % 4]); });
      box(32.8, FY - 4.6, 47.6, FY - n, 3.5, 4, WH); skirt(S(FY - 4.6), 32.6, 47.8, 4, .8, -3, .3); [33.6, 37.1, 40, 43.2, 46.8].forEach(function (u) { box(u - .55, FY - 4.5, u + .55, FY - 3.4, 0, 3.5, WHL); }); on(F, a + .8, b - .8, 0, 3.2, n + .05, INN); on(F, c - 1.6, c + 1.6, 0, 2.7, n + .09, DOOR); })();
    // the casino entrance, straight on in a free picture of 29 January 2012: three wide arches with wooden doors, a tile roof, the lit word between two scrolls; over it the gabled tower with the big coloured window between two shoulders
    (function () { var y = FY - 1.6, f = S(y), a = -8.6, b = 12, m = 1.7; arcade(f, a, b, [m - 6.4, m, m + 6.4], 2.55, 4.2, 9.4, 3, WH, WOOD); skirt(f, a - .7, b + .7, 9.4, 1.4, -2.6, .9); strip([[a, FY + 3], [a, y]], 0, 9.4, WH); strip([[b, y], [b, FY + 3]], 0, 9.4, WH); on(f, a, b, 8.95, 9.1, .08, WHD); [-6.4, 0, 6.4].forEach(function (u) { on(f, m + u - .05, m + u + .05, 0, 2.7, -2.9, WHL); });
      var p = f(m, .2), GD = P('#c08a20', .8, '#ffd070'); R.letters3D(p[0], p[1], 7.35, 1.35, 0, { name: 'CASINO', style: 'lit', depth: .2, rows: 20, color: '#ffc040' }); [-1, 1].forEach(function (s) { on(f, Math.min(m + s * 3.6, m + s * 5.1), Math.max(m + s * 3.6, m + s * 5.1), 7.35, 7.5, .2, GD); [[[4.9, 7.5], [4.6, 8], [4.25, 7.5]], [[4.6, 7.5], [4.1, 8.3], [3.8, 7.6]]].forEach(function (t) { poly(f, t.map(function (q) { return [m + s * q[0], q[1]]; }), .2, GD); }); moulding(f, m + s * 3.95, .28, 8.05, .2, .2, GD, 6); });
      // the shoulders: a wide block with corner piers, sunk fields with small red windows, a tile roof
      var y0 = FY + 2, y2 = FY + 12, h = S(y0), RW = P('#5a1c20', .2, '#ff8060'); box(m - 8.1, y0, m + 8.1, y2, 9, 14.3, WHL); hip(m - 8.1, y0, m + 8.1, y2, 14.3, .8, 2.3, 5, TILE); [-1, 1].forEach(function (s) { function o2(u0, u1, z0, z1, n, L) { on(h, Math.min(m + s * u0, m + s * u1), Math.max(m + s * u0, m + s * u1), z0, z1, n, L); } o2(3.4, 6.6, 11, 13.8, .04, WHD); o2(3.7, 5.6, 11, 13.8, .07, WH); o2(3.7, 5, 11.2, 12.3, .1, RW); o2(3.7, 5, 12.9, 13.6, .1, RW); o2(3.6, 6, 12.45, 12.7, .16, WHL); });
      // the gabled tower
      var g0 = m - 3.55, g1 = m + 3.55, yg = FY + 1, z = 17.6, g = S(yg); R.walls([[g0, yg], [g1, yg], [g1, y2 - 1], [g0, y2 - 1]], 9.4, z, WHL, 0); [[g, 1], [N(y2 - 1), -1]].forEach(function (e) { poly(e[0], [[Math.min(e[1] * g0, e[1] * g1), z], [Math.max(e[1] * g0, e[1] * g1), z], [e[1] * m, z + 1.4]], 0, WHL); });
      [[g0 - .4, -1], [g1 + .4, 1]].forEach(function (e) { R.asRoof(function () { quad([[[e[0], yg - .5], z - .1], [[e[0], y2 - .5], z - .1], [[m, y2 - .5], z + 1.6], [[m, yg - .5], z + 1.6]], TILE, [e[1], 0, 2]); }); quad([[[e[0], yg - .5], z - .1], [[m, yg - .5], z + 1.6], [[m, yg - .5], z + 1.25], [[e[0], yg - .5], z - .45]], WHL, [0, -1, 0]); quad([[[e[0], yg - .5], z - .4], [[e[0], y2 - .5], z - .4], [[m, y2 - .5], z + 1.3], [[m, yg - .5], z + 1.3]], SOF, [0, 0, -1]); });
      // its window: amber glass, green scrolls, a red flower in the middle, blue corners
      var AG = P('#b98d4c', .55, '#ffd89a'), GR = P('#2f6a44', .4, '#7fe0a0'), RF = P('#8a2434', .5, '#ff6a78'), BC = P('#4a7ab0', .5, '#a0d0ff'), zs = 14.5, w = 2.05; on(g, m - w - .3, m + w + .3, 12.3, zs, .04, WHD); moulding(g, m, w, zs, .35, .06, WHD, 10); on(g, m - w, m + w, 12.4, zs, .08, AG); poly(g, [[m - w, zs]].concat(arcp(m, w, zs, 10)), .08, AG); on(g, m - w - .45, m + w + .45, 12, 12.3, .3, WHL);
      function leaf(u, v, q, L) { poly(g, [0, 1, 2, 3, 4, 5].map(function (k) { return [m + u + q * Math.cos(k * 1.0472), v + q * .8 * Math.sin(k * 1.0472)]; }), .12, L); } [-1, 1].forEach(function (s) { [[1.5, 14], [.65, 12.9], [1.45, 15.1], [.6, 15.95]].forEach(function (q) { leaf(s * q[0], q[1], .36, GR); }); leaf(s * 1.6, 12.8, .36, BC); }); [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (k) { var t = k * PI2 / 8, c = Math.cos(t), e = Math.sin(t); poly(g, [[m - e * .2, 14.2 + c * .2], [m + e * .2, 14.2 - c * .2], [m + c * .95, 14.2 + e * .85]], .14, RF); }); on(g, m - w, m + w, 14.42, 14.58, .18, WHL); [-1.05, 0, 1.05].forEach(function (u) { on(g, m + u - .035, m + u + .035, 12.4, zs, .16, DK2); }); })();
    // the arcade west of the entrance, the twin of the one on its east side
    arcade(F, -28.9, -8.6, [-25.1, -19.5, -13.9], 1.95, 3.2, 10.3, 2.6); loggia(F, -27.9, -10.7, 3, 7.3, 9.6); skirt(F, -29.6, -8.2, 10.3, 1.9, -4.8, .8);
    // west of it the second square tower, its corner proven by the same picture, and a lit recess with a low colonnade
    on(F, -51, -28.9, 0, 10, 0, WH); skirt(F, -51, -41, 10, 1.7, -4.8, .6);
    (function () { var a = -41.4, b = -29, n = 1; box(a, FY - n, b, FY + 9, 0, 13.6, WHL); hip(a, FY - n, b, FY + 9, 13.6, .9, 1.7, 7, TILE); var c = -35.2; on(F, c - .9, c + .9, 9.2, 11.4, n + .06, INN); poly(F, [[c - .9, 11.4]].concat(arcp(c, .9, 11.4, 6)), n + .06, INN); moulding(F, c, .9, 11.4, .25, n + .07, MOLD, 6);
      [-48.4, -44.4].forEach(function (u) { on(F, u - .8, u + .8, 4.4, 8.8, .06, INN); }); box(-51, FY - 4, -29.6, FY - n, 3.1, 3.6, WH); skirt(S(FY - 4), -51.2, -29.4, 3.6, .8, -3, .3); [-50.4, -46.4, -42.4, -38.4, -34.4, -30.4].forEach(function (u) { box(u - .5, FY - 3.9, u + .5, FY - 2.9, 0, 3.1, WHL); }); })();
    // the last arcade seen, six narrow arches, a set-back upper floor with three lit windows
    arcade(F, -84, -51, [-80.4, -75.1, -69.8, -64.5, -59.2, -53.9], 1.35, 4.6, 7.6, 2.2); skirt(F, -84.4, -50.8, 7.6, 1.5, -4, .7);
    (function () { var y = FY + 4; box(-82, y, -52, y + .9, 7, 13, WH, RF2); skirt(S(y), -82.5, -51.5, 13, 1.4, -4, .7); [-73, -67.4, -61.8].forEach(function (u) { on(S(y), u - 1.5, u + 1.5, 9.6, 12, .06, P('#b4a77c', .6, '#ffe9b0')); on(S(y), u - .08, u + .08, 9.6, 12, .1, DK2); }); })();

    /* ================= the covered drive and the bridge to the garage ================= */
    (function () { var x0 = 63.2, x1 = 90.5, y0 = -20.9, y1 = 7, z0 = 4.7, z1 = 10.3, r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], f = S(y0), e = E(x1), LAMP = P('#e8c070', 1, '#ffd890');
      strip([[x0, y0], [x1, y0]], z0, z1, WHL); strip([[x1, y0], [x1, y1]], z0, z1, WHL); cap(r, z0, SOF, true); hip(x0 + .5, y0, x1, y1, z1, .8, 1.9, 4.2, TILE, RF1);
      [68.4, 74.5, 80.6, 86.7].forEach(function (c) { moulding(f, c, 2.25, z0 + .15, .32, .06, MOLD, 8); poly(f, [[c - 2.25, z0 + .15]].concat(arcp(c, 2.25, z0 + .15, 8)), .03, WH); }); [-16.8, -10.6, -4.4, 1.8].forEach(function (c) { moulding(e, c, 2.25, z0 + .15, .32, .06, MOLD, 8); poly(e, [[c - 2.25, z0 + .15]].concat(arcp(c, 2.25, z0 + .15, 8)), .03, WH); });
      [f, e].forEach(function (g, k) { var a = k ? y0 : x0, b = k ? y1 : x1; on(g, a, b, z0 - .02, z0 + .15, .08, MOLD); on(g, a, b, 8.7, 8.85, .1, WHD); on(g, a, b, 9.5, 9.7, .12, WHD); });
      // the piers with their dark feet, lamps under the ceiling
      [[89.3, -19.7], [89.3, -3.4], [89.3, 1.2], [89.3, 5.8], [67, -19.7], [67, -8], [67, 5.8], [78, 5.8]].forEach(function (p) { box(p[0] - 1.15, p[1] - 1.15, p[0] + 1.15, p[1] + 1.15, 0, z0, WHL); R.walls(K.rect(p[0], p[1], 2.6, 2.6, 0), 0, .7, MOLD, 0); R.walls(K.rect(p[0], p[1], 2.6, 2.6, 0), 3.9, 4.2, WHD, 0); }); for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) cap(K.rect(70 + i * 5.6, -16 + j * 6, .9, .9, 0), z0 - .04, LAMP, true);
      strip([[x0, y0], [x0, y1]], 0, z0, INN); on(E(x0), -14, -4, 0, 3, .05, DOOR);
      // the lit clerestory on its roof
      box(70, -14, 88, 5.6, 11, 13.8, WHL); hip(70, -14, 88, 5.6, 13.8, 1.3, 1.9, 7, TILE, TILD); [[S(-14), 70.8, 4], [E(88), -13, 4]].forEach(function (g) { for (i = 0; i < 12; i++) { var u = g[1] + i * 1.38 + Math.floor(i / 4) * .35; on(g[0], u, u + 1, 12.5, 13.25, .05, P('#c0a878', .8, '#ffe6b0')); } });
      // the bridge: three windows, the opening for the drive with cut corners
      var b0 = 90.5, b1 = 105.6, g = S(7); [[g, 1], [N(17.6), -1]].forEach(function (q) { var s = q[1], F2 = q[0]; function T(u) { return s * u; } on(F2, Math.min(T(b0), T(b1)), Math.max(T(b0), T(b1)), 5.6, 10.3, 0, WHL); [[b0, 1], [b1, -1]].forEach(function (c) { poly(F2, [[T(c[0]), 0], [T(c[0] + c[1] * 1), 0], [T(c[0] + c[1] * 1), 3.4], [T(c[0] + c[1] * 3.4), 5.6], [T(c[0]), 5.6]], 0, WHL); }); [93, 98, 103].forEach(function (u) { on(F2, T(u) - 1.4, T(u) + 1.4, 7.7, 9.2, .05, PANE); }); skirt(F2, Math.min(T(b0), T(b1)), Math.max(T(b0), T(b1)), 10.3, 1.7, -4.6, .7); });
      cap([[b0, 7], [b1, 7], [b1, 17.6], [b0, 17.6]], 5.6, SOF, true); cap([[63, 6.9], [b1, 6.9], [b1, 17.6], [63, 17.6]], 11.9, RF1); box(63.2, 7, 90.5, 17.5, 0, 10.2, WH, RF1); on(E(x1), 7, 17.5, 10.2, 11.9, 0, WH); })();

    /* ================= the garage: only its roof, its arches and its corner tower are pictured; its height from the bridge ================= */
    (function () { var r = [[106.6, -58.4], [201.1, -57], [197.6, 176.1], [103, 174.6]], n = 4, k, q, H = 11; R.walls(K.offset(r, 1.2), 0, 10, DK, 0); cap(r, 9.9, R.L.decktop(K.mainDir(r)));
      R.walls(K.offset(r, .35).slice().reverse(), 9.9, H, WHD, 0); R.asRoof(function () { R.band(r, K.offset(r, .35), H, H, WHL); });
      for (k = 0; k < n; k++) { var a = r[k], b = r[(k + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = front(a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l), m = Math.round(l / 9), w = l / m; [[0, 1], [3, 4.2], [6.2, 7.4]].forEach(function (z) { on(f, 0, l, z[0], z[1], 0, WH); }); 
        for (q = 0; q < m; q++) { var u = q * w, c = u + w / 2, h = w / 2 - .8; on(f, u, u + .8, 1, H, .02, WH); on(f, u + w - .8, u + w, 1, H, .02, WH); var p = [[c - h, 8.6], [c - h * .6, 9.5], [c, 9.8], [c + h * .6, 9.5], [c + h, 8.6]]; for (j = 0; j < 4; j++) poly(f, [p[j], p[j + 1], [p[j + 1][0], H], [p[j][0], H]], 0, WH); } }
      box(103.6, 166, 111, 173.8, 9.9, 13.6, WHL); hip(103.6, 166, 111, 173.8, 13.6, .9, 2, 5, TILE); for (i = 0; i < 3; i++) for (j = 0; j < 6; j++) { var x = 128 + i * 24, y = -36 + j * 38; R.box(x, y, 9.9, .22, .22, 7, 0, STEEL); R.box(x, y, 16.8, 2.2, .5, .18, 0, DK); } })();

    /* ================= the low parking deck by the road: its east end is pictured, about 4 m high ================= */
    (function () { var r = [[-177.3, -99.9], [-21.9, -98.3], [-22.3, -60.2], [-177.7, -61.8]]; R.walls(K.offset(r, .9), 0, 3, DK, 0); cap(r, 3, R.L.decktop(K.mainDir(r))); R.walls(r, 2.4, 4.1, WH, 0); R.walls(K.offset(r, .3).slice().reverse(), 3, 4.1, WHD, 0); R.asRoof(function () { R.band(r, K.offset(r, .3), 4.1, 4.1, WHL); }); cap(r, 2.4, DK2, true); strip([r[1], r[2]], 0, 2.4, WH);
      for (i = 0; i <= 17; i++) [[-177.2 + i * 9.1, -99.4 + i * .094], [-177.4 + i * 9.1, -62.2 + i * .094]].forEach(function (p) { R.box(p[0], p[1], 0, .7, .7, 2.4, 0, WH); }); })();

    /* ================= the road sign: both faces pictured; the screen and the letter board stay blank ================= */
    (function () { var sx = 24, sy = -94, t = -.21, d = [Math.sin(t), Math.cos(t)], TE2 = 1.55, Z = 22.4, BW = 17.6, BH = 5.8, WB = P('#8f8a80', .03), OR = P('#6a4524', .04), SCR = P('#121417', .02), LB = P('#8b8d8a', .12, '#f2f6ff'), RED = P('#6a1a1e', .16, '#ff5a40'), PNK = P('#8a5a34', .3, '#ffb84a'), LET = P('#cfa074', .8, '#ffd27a'), OUT = P('#1c0d0b', 0);
      var fe = front(sx, sy, d[0], d[1]), fw = front(sx, sy, -d[0], -d[1]);
      // the board: a box with round corners
      var c = 1, sh = []; [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(function (q) { for (var k = 0; k <= 3; k++) { var a = (q[2] + k * 30) * Math.PI / 180; sh.push([q[0] * (BW / 2 - c) + c * Math.cos(a), Z + q[1] * (BH / 2 - c) + c * Math.sin(a)]); } });
      [fe, fw].forEach(function (f) { poly(f, sh, TE2, WB); }); for (i = 0; i < sh.length; i++) { var p = sh[i], q = sh[(i + 1) % sh.length], nz = -(q[0] - p[0]), nu = q[1] - p[1]; quad([[fe(p[0], TE2), p[1]], [fe(q[0], TE2), q[1]], [fe(q[0], -TE2), q[1]], [fe(p[0], -TE2), p[1]]], WB, [nu * d[0], nu * d[1], nz]); }
      // half of the scrolled frame and of the red field, traced from a close picture (points of 614 across, the middle at 313, 215)
      var SC = [[313, 124], [298, 127], [297, 136], [300, 158], [286, 160], [264, 152], [262, 140], [240, 136], [231, 140], [215, 137], [213, 150], [200, 157], [186, 146], [190, 126], [175, 118], [156, 130], [140, 128], [110, 118], [80, 122], [56, 130], [50, 118], [26, 115], [21, 126], [30, 136], [15, 141], [10, 156], [35, 170], [11, 180], [10, 190], [31, 204], [31, 222], [10, 236], [11, 246], [35, 256], [10, 270], [15, 285], [30, 290], [21, 300], [26, 311], [50, 308], [56, 296], [80, 304], [110, 308], [140, 298], [156, 296], [175, 308], [190, 300], [186, 280], [200, 269], [213, 276], [215, 289], [231, 286], [240, 290], [262, 286], [264, 274], [286, 266], [300, 268], [297, 290], [298, 299], [313, 302]],
        RD = [[313, 152], [286, 170], [240, 180], [190, 173], [161, 160], [142, 158], [131, 141], [110, 134], [96, 141], [90, 155], [74, 151], [60, 148], [46, 158], [51, 175], [42, 198], [42, 228], [51, 251], [46, 268], [60, 278], [74, 275], [90, 271], [96, 285], [110, 292], [131, 285], [142, 268], [161, 266], [190, 253], [240, 246], [286, 256], [313, 274]], kx = BW / 614, kz = BH / 214;
      function both(h, n, L) { [fe, fw].forEach(function (f) { [1, -1].forEach(function (s) { flat(f, h.map(function (q) { return [s * (q[0] - 313) * kx, Z - (q[1] - 213) * kz]; }), n, L); }); }); }
      both(SC, TE2 + .05, PNK); both(RD, TE2 + .1, RED);
      // GOLD COAST in its own western letters, traced as quads from the published letter form (points of 1400 across, down is plus)
      var Q = []; function re(a, b, x, y) { Q.push([[a, b], [x, b], [x, y], [a, y]]); }
      function bowl(cx, cy, rx, ry, tx, ty, a0, a1, m) { for (var k = 0; k < m; k++) { var a = (a0 + (a1 - a0) * k / m) * Math.PI / 180, b = (a0 + (a1 - a0) * (k + 1) / m) * Math.PI / 180; Q.push([[cx + rx * Math.cos(a), cy - ry * Math.sin(a)], [cx + rx * Math.cos(b), cy - ry * Math.sin(b)], [cx + (rx - tx) * Math.cos(b), cy - (ry - ty) * Math.sin(b)], [cx + (rx - tx) * Math.cos(a), cy - (ry - ty) * Math.sin(a)]]); } }
      function spur(x, s) { Q.push([[x, 92], [x + s * 16, 104], [x + s * 16, 106], [x, 118]]); }
      function O(cx) { bowl(cx, 114, 70, 87, 42, 25, 0, 360, 14); spur(cx - 68, -1); spur(cx + 68, 1); }
      bowl(100, 114, 68, 87, 41, 25, 48, 318, 11); re(128, 30, 150, 86); re(98, 104, 166, 128); re(130, 104, 158, 200); spur(33, -1);
      O(255); re(352, 28, 397, 203); re(333, 27, 416, 48); re(338, 100, 411, 118); re(333, 180, 474, 204); re(446, 142, 472, 204);
      re(494, 28, 536, 203); re(474, 27, 540, 50); re(474, 180, 540, 204); bowl(534, 115, 76, 88, 42, 25, -90, 90, 8); spur(608, 1);
      bowl(757, 114, 70, 87, 42, 25, 48, 312, 11); re(786, 30, 808, 86); spur(689, -1); O(880);
      Q.push([[990, 28], [1034, 28], [1112, 200], [1064, 200]], [[1006, 46], [1026, 60], [986, 200], [952, 200]]); re(976, 134, 1066, 154); re(984, 27, 1050, 46); re(940, 184, 1000, 204); re(1050, 184, 1128, 204);
      bowl(1172, 71, 54, 44, 38, 23, 30, 270, 8); bowl(1168, 157, 60, 46, 40, 23, -150, 90, 8); re(1200, 30, 1218, 84); re(1114, 140, 1132, 202);
      re(1226, 28, 1380, 56); re(1224, 28, 1246, 88); re(1360, 28, 1382, 88); re(1279, 40, 1324, 203); re(1262, 100, 1341, 118); re(1256, 184, 1347, 204);
      var K1 = 13.7 / 1370, K2 = 2.35 / 178; [fe, fw].forEach(function (f) { Q.forEach(function (q) { var a = 0, b = 0; q.forEach(function (e) { a += e[0] / 4; b += e[1] / 4; }); function m(g) { return q.map(function (e) { return [(e[0] + (e[0] > a ? g : -g) - 700) * K1, Z - (e[1] + (e[1] > b ? g : -g) - 115) * K2]; }); } poly(f, m(9), TE2 + .3, OUT); poly(f, m(0), TE2 + .4, LET); }); });
      // the screen, the letter board, the posts and the arched beam
      function slab(a, z0, z1, h, L) { var r = [fe(-a, h), fe(a, h), fe(a, -h), fe(-a, -h)]; r = K.orient(r, true); R.walls(r, z0, z1, L, 0); cap(r, z1, L); cap(r, z0, DK2, true); }
      slab(6, 10.2, 17.3, 1.5, OR); slab(7.5, 4.8, 8.8, 1.5, OR); [fe, fw].forEach(function (f) { on(f, -5.75, 5.75, 10.45, 17.05, 1.55, DK); on(f, -5.4, 5.4, 10.8, 16.7, 1.6, SCR); on(f, -7.2, 7.2, 5.1, 8.5, 1.55, LB); for (i = 1; i < 6; i++) on(f, -7.2, 7.2, 5.1 + i * .567, 5.14 + i * .567, 1.6, STEEL); });
      [-4.8, 4.8].forEach(function (u) { var p = fe(u, 0); R.lathe(p[0], p[1], [[1.15, 0], [1.15, 1.6], [1, 1.7], [1, 4], [1.2, 4.3], [1.2, 4.9]], 10, WHL); R.lathe(p[0], p[1], [[1.2, 1.5], [1.2, 1.75]], 10, MOLD); [[8.7, 10.3], [17.2, 19.6]].forEach(function (z) { R.box(p[0], p[1], z[0], 1.9, 2, z[1] - z[0], Math.atan2(d[1], d[0]), WHL); R.box(p[0], p[1], z[0] + .5, 2.2, 2.3, .3, Math.atan2(d[1], d[0]), MOLD); }); });
      [fe, fw].forEach(function (f) { for (i = 0; i < 6; i++) { var a = -3.9 + i * 1.3, b = a + 1.3, za = 19.6 - .9 * (a * a) / 15.2, zb = 19.6 - .9 * (b * b) / 15.2; poly(f, [[a, za], [b, zb], [b, 19.7], [a, 19.7]], .8, WHL); } }); })();

    /* palms along the front as in the pictures; their exact places ours */
    [[56, -50.5, 10], [66, -30, 9], [31, -50, 9.5], [12.5, -51, 11], [-10, -51, 11], [-50, -50, 10.5]].forEach(function (p) { R.palm(p[0], p[1], { h: p[2] }); });
    return R.finish();
  }
});
})();
