/* Landmark: Green Valley Ranch, the resort hotel with a casino on South Green Valley and Paseo Verde Parkway, Henderson, 89052. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w19.md (2026-12-23).
   - East Tower (opened 2005), garden side: a Wikimedia Commons photograph of 22 October 2005 taken from the West Tower and a press picture of the garden (page of July 2025), fitted together to the outline of our own map. Its stepped north end also in a Commons photograph of 2007.
   - Round arcade between the towers, the casino's east entrance: photographs of 31 December 2022 (a blog, for measuring only) and, for the entrance, a Commons photograph of 30 November 2013.
   - No picture shows the West Tower's (2001) own walls whole, the East Tower's far side, or the casino from the west or from above. There the outline and heights are the map's, in the colors, floors and roofs of the East Tower: assumed.
   - The big south block and the two car parks stay as the map draws them.
   Metres east (x) and north (y) of the map point; heights are read above the pool deck and lifted by H. */
(function () {
'use strict';
VDMModels.define('L-green-valley-ranch', {
  name: 'Green Valley Ranch',
  category: 'Tourism',
  lng: -115.0903, lat: 36.0208,
  clear: 0, rot: 0,
  note: 'East Tower, garden side: Wikimedia Commons photographs of 2005 and 2007 and a press picture, fitted by us to the outline, good to about 1 m. East entrance of the casino: Commons photograph of 30 November 2013. ' +
    'Assumed: the West Tower\'s walls and roof and the East Tower\'s far side (same floors, colors and tiles), the casino\'s plain walls. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9c8', material: { stone: '#9a8a70', glass: '#38312c', coat: .3, light: '#ffe2b0' } });
    var P = R.L.paint, H = .5, G = -7, seen = 0;
    var WALL = P('#9a8a70', .02), PANEL = P('#8e7e64', .02), NICHE = P('#605445', .01), TRIM = P('#aaa08a', .02), TILE = P('#50312a', .01), TILE2 = P('#472b25', .01), WOOD = P('#3d3125', .01), PANE = P('#37302c', .03), PANE2 = P('#433a34', .03), LIT = P('#a08c66', .32, '#ffe2b0'), DEEP = P('#2b2620', .01), ROOF = P('#85806f', .01), RAIL = P('#6b6350', .01), STEP = P('#9a917a', .01), GRAY = P('#62665c', .02), SIGN = P('#2c2420', .02);
    // a side from a to b, a on the viewer's left when he stands outside: u runs right, n outward
    function F(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, f = function (u, n) { return [a[0] + dx * u + dy * (n || 0), a[1] + dy * u - dx * (n || 0)]; }; f.L = l; f.n = [dy, -dx, 0]; return f; }
    function strip(p, z0, z1, l) { R.walls(p, z0 + H, z1 + H, l, 0, 0, true); }
    function on(f, a, b, z0, z1, n, l) { strip([f(a, n), f(b, n)], z0, z1, l); }
    function poly(f, p, n, l) { R.facePoly(p.map(function (e) { return [f(e[0], n), e[1] + H]; }), l, { toward: f.n }); }
    function cap(r, z, l, down) { r = K.orient(r, true); if (down) R.cap(r, [], z + H, l, true); else R.asRoof(function () { R.cap(r, [], z + H, l); }); }
    function wall(r, z0, z1, l) { R.walls(K.orient(r, true), z0 + H, z1 + H, l, 0); }
    function block(r, z0, z, d, l) { r = K.orient(r, true); var i = K.offset(r, .4); wall(r, z0, z, l); R.asRoof(function () { R.band(r, i, z + H, z + H, TRIM); R.cap(i, [], z - d + H, ROOF); }); R.walls(i.slice().reverse(), z - d + H, z + H, l, 0); }
    function box(f, a, b, z0, z1, n0, n1, l, open) { on(f, a, b, z0, z1, n1, l); strip([f(a, n0), f(a, n1)], z0, z1, l); strip([f(b, n1), f(b, n0)], z0, z1, l); if (!open) cap([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], z1, l); }
    function face(p, l, t) { R.asRoof(function () { R.facePoly(p.map(function (e) { return [[e[0], e[1]], e[2] + H]; }), l, { toward: t || [0, 0, 1] }); }); }
    // a tile roof over the rectangle u a..b, n back..front: eave board, dark underside, four slopes of slope s; ends: 1 = hipped, 0 = straight
    function hip(f, a, b, back, front, z, s, e0, e1) { var w = b - a, d = front - back, h = Math.min(w, d) / 2, c = function (u, n, y) { return f(u, n).concat(y); }, zt = z + .3, zr = zt + h * s, r0, r1, m = (front + back) / 2, q = [f(a, front), f(b, front), f(b, back), f(a, back)];
      wall(q, z, zt, WOOD); cap(q, z, WOOD, true);
      if (w >= d) { r0 = [a + (e0 === 0 ? 0 : h), m]; r1 = [b - (e1 === 0 ? 0 : h), m]; } else { r0 = [(a + b) / 2, front - h]; r1 = [(a + b) / 2, back + h]; }
      var A = c(a, front, zt), B = c(b, front, zt), C = c(b, back, zt), D = c(a, back, zt), X = c(r0[0], r0[1], zr), Y = c(r1[0], r1[1], zr);
      if (w >= d) { face(w > d ? [A, B, Y, X] : [A, B, X], TILE); face(w > d ? [C, D, X, Y] : [C, D, X], TILE); face([B, C, Y], TILE2, e1 === 0 ? [B[0] - A[0], B[1] - A[1], 0] : null); face([D, A, X], TILE2, e0 === 0 ? [A[0] - B[0], A[1] - B[1], 0] : null); }
      else { face([A, B, X], TILE); face([C, D, Y], TILE); face([B, C, Y, X], TILE2); face([D, A, X, Y], TILE2); } }
    function arc(c, w, z, rise, n) { var o = [], q; for (q = 0; q <= n; q++) o.push([c + w * Math.cos(Math.PI * q / n), z + rise * Math.sin(Math.PI * q / n)]); return o; }
    // floors as measured on the East Tower: glass from, to
    var ROWS = [[14.85, 17.2], [11.9, 13.9], [8.2, 10.5], [4.6, 7.1], [1.2, 3.8], [-1.4, .4]];
    function pane(f, u, w, z, n) { seen += 1; on(f, u - w / 2, u + w / 2, z[0], z[1], n, seen % 31 === 7 ? LIT : seen % 3 ? PANE : PANE2); }
    // a plain stretch with evenly spaced windows
    function plain(f, a, b, n, rows) { var k = Math.max(1, Math.round((b - a) / 4.5)), i, u; for (i = 0; i < k; i++) { u = a + (b - a) * (i + .5) / k; (rows || ROWS).forEach(function (z) { pane(f, u, 1.95, z, n + .05); }); } }
    function cornice(f, a, b, z, n) { on(f, a, b, z - .75, z - .3, n + .08, TRIM); }
    // a stretch between two pavilions: columns before the top floor, tall flat arches below
    function between(f, a, b, us, low) { us.forEach(function (u) { ROWS.forEach(function (z) { pane(f, u, 1.95, z, .05); }); }); cornice(f, a, b, 18.9, 0); box(f, a, b, 14.15, 14.5, 0, .55, TRIM); on(f, a, b, low - .15, low + .2, .12, TRIM);
      var m = us.slice(1).map(function (u, i) { return (u + us[i]) / 2; }), c = [a + .35, b - .35]; m.forEach(function (u) { c.push(u - .5, u + .5); box(f, u - 1, u + 1, G, low - 1.4, 0, .1, PANEL, true); box(f, u - 1.2, u + 1.2, low - 1.9, low - .7, 0, .28, TRIM); }); c.forEach(function (u) { box(f, u - .17, u + .17, 14.5, 17.4, .1, .45, TRIM, true); }); }
    // a pavilion standing forward: n arches over a balcony, slabs on each floor under them, its own pyramid roof
    function pavilion(f, a, b, k, zc, n) { var c = (a + b) / 2, w = k * 1.25 + (k > 3 ? 1 : .15), i, u, z; box(f, a, b, G, zc, -1, n, WALL, true); cornice(f, a, b, zc, n); on(f, c - w - .3, c + w + .3, 14.4, 19.2, n + .04, PANEL); on(f, c - w - .3, c + w + .3, 19.2, 19.35, n + .1, TRIM); on(f, c - w, c + w, -1.6, 14.2, n + .04, NICHE);
      for (i = 0; i < k; i++) { u = c + (i - (k - 1) / 2) * (2 * w / k); poly(f, arc(u, w / k - .1, 17.2, 1.15, 6), n + .1, TRIM); poly(f, [[u - w / k + .3, 14.6], [u + w / k - .3, 14.6]].concat(arc(u, w / k - .3, 17.2, .9, 6)), n + .14, DEEP); pane(f, u, 2 * w / k - 1.1, [14.6, 17], n + .18); ROWS.slice(1).forEach(function (q) { pane(f, u, 2 * w / k - .75, q, n + .1); }); }
      for (i = 0; i <= k; i++) { u = c - w + i * 2 * w / k; on(f, u - .16, u + .16, 14.5, 17.25, n + .26, TRIM); }
      on(f, c - w, c + w, 14.5, 15.5, n + .62, RAIL); [14.15, 11, 7.75, 4.55, 1.1].forEach(function (z, i) { box(f, c - w - .5, c + w + .5, z, z + .35, n, n + (i ? .5 : .75), TRIM); });
      hip(f, a - 1.1, b + 1.1, -Math.min(b - a, 18) - 1.1 + n, n + 1.1, zc, .53); }

    /* ================= the East Tower, garden side: two straight halves with the tall tower between them ================= */
    var A = [-40.1, 205.9], fN = F(A, [-20.8, 136.5]), fS = F([-13.1, 128.4], [4.3, 67.2]);
    var ET = [[-15.5, 213.1], [-40.1, 205.9], [-20.8, 136.5], [-23.7, 135.6], [-21.3, 126], [-13.1, 128.4], [4.3, 67.2], [27.4, 73.9], [26, 81.6], [27, 82.1], [23.1, 94.2], [21.7, 94.2], [15.9, 112.5], [17.3, 113], [9.1, 139], [7.7, 138.5], [5.7, 144.3], [3.8, 143.8], [-4.4, 169.8], [-2.9, 170.3], [-5.3, 178.4], [-6.8, 178.4], [-8.2, 183.7], [-6.8, 183.7]];
    // its three steps down at the north end
    wall([fN(9, 0)].concat(ET.slice(2), [fN(9, -25.6)]), G, 18.9, WALL);
    hip(fN, 7.9, 75, -26.6, 1.1, 18.9, .34, 1, 0); hip(fS, -7, fS.L + 1.1, -24.7, 1.1, 18.95, .35, 0, 1);
    [[4.8, 9.1, 14.8, .35], [0, 4.9, 11.5, .7]].forEach(function (s) { var r = [fN(s[1], -s[3]), fN(s[0], -s[3]), fN(s[0], -25.6 + s[3]), fN(s[1], -25.6 + s[3])], o = 1; wall(r, G, s[2], WALL);
      var a = fN(s[0] - o, o - s[3]).concat(s[2] + .3), b = fN(s[1], o - s[3]).concat(s[2] + .3), c = fN(s[1], -25.6 - o + s[3]).concat(s[2] + .3), d = fN(s[0] - o, -25.6 - o + s[3]).concat(s[2] + .3), e = fN(s[1], -5.6).concat(s[2] + 2.5), g = fN(s[1], -20).concat(s[2] + 2.5), q = [a, b, c, d];
      wall(q, s[2], s[2] + .3, WOOD); cap(q, s[2], WOOD, true); face([a, b, e], TILE); face([d, a, e, g], TILE2); face([c, d, g], TILE); });
    // windows of the steps: garden side and north end
    [[2, 2], [6.1, 1], [10.7, 0], [15, 0]].forEach(function (c) { ROWS.slice(c[1]).forEach(function (z) { pane(fN, c[0], 1.8, z, c[1] === 2 ? -.65 : c[1] ? -.3 : .05); }); }); on(fN, 9, 16.6, 5.1, 5.45, .1, TRIM); cornice(fN, 9, 16.6, 18.9, 0);
    var fE = F(fN(0, -25), fN(0, -.6)); plain(fE, 1, 23, .1, ROWS.slice(2)); var fE2 = F(fN(9, -25.6), fN(9, 0)); on(fE2, .5, 25, 18.15, 18.6, .08, TRIM);
    pavilion(fN, 16.6, 27.2, 3, 20.1, .9); pavilion(fN, 35, 41.3, 1, 20.1, .9); pavilion(fN, 53.8, 64.8, 3, 20.2, .9); pavilion(fS, 14.4, 25.6, 3, 20.6, .9); pavilion(fS, 35.5, 53.9, 5, 20.7, .9);
    between(fN, 27.2, 35, [29.4, 33.4], 11.2); between(fN, 41.3, 53.8, [43.2, 47.8, 52.4], 8); between(fN, 64.8, 72, [66.8, 70.5], 11.2); between(fS, 0, 14.4, [2.2, 7.3, 12.3], 8); between(fS, 25.6, 35.5, [28, 33.2], 11.2);
    [55.6, 61.2].forEach(function (u) { ROWS.slice(0, 4).forEach(function (z) { pane(fS, u, 2.1, z, .05); }); }); cornice(fS, 53.9, fS.L, 18.9, 0); on(fS, 53.9, 60, 11.75, 12.1, .1, TRIM);
    // the tall open tower
    (function () { var a = [-23.5, 134.8], b = [-21.4, 126.6], f = F(a, b), l = f.L, c = l / 2 + .3, r = [f(0, 0), f(l, 0), f(l, -11), f(0, -11)], g = F(f(l, 0), f(l, -7)); wall(r, G, 22.9, WALL); hip(f, -1.2, l + 1.2, -l - 1.2, 1.2, 22.9, .53); cornice(f, 0, l, 22.9, 0); cornice(g, 0, 7, 22.9, 0);
      [[f, c, 2.45], [g, 2.6, 1.5]].forEach(function (s) { var h = s[0], u = s[1], w = s[2]; on(h, u - w - .2, u + w + .2, 17.4, 20.7, .04, PANEL); on(h, u - w - .2, u + w + .2, 20.7, 20.85, .1, TRIM); on(h, u - w, u + w, -1.6, 17.5, .06, DEEP); [-1, 1].forEach(function (k) { poly(h, arc(u + k * w / 2, w / 2, 17.4, 1.3, 6), .1, TRIM); poly(h, arc(u + k * w / 2, w / 2 - .22, 17.4, 1, 6), .14, DEEP); });
        [14.4, 11, 7.6, 4.1, .8].forEach(function (z) { box(h, u - w - .5, u + w + .5, z - .3, z, 0, .55, TRIM); on(h, u - w, u + w, z, z + .95, .3, RAIL); [-1, 0, 1].forEach(function (k) { box(h, u + k * w - .17, u + k * w + .17, z, z + 3, .1, .4, TRIM, true); }); }); }); box(f, -.2, l + .2, -2, -1.6, 0, .4, TRIM); })();
    /* its far side: outline from the map, windows assumed */
    for (var i = 6; i < ET.length - 1; i++) { var f = F(ET[i], ET[i + 1]); if (f.L > 5) plain(f, .5, f.L - .5, 0); if (f.L > 5) cornice(f, 0, f.L, 18.9, 0); }
    [[[27, 82.1], [23.1, 94.2]], [[17.3, 113], [9.1, 139]], [[-2.9, 170.3], [-5.3, 178.4]]].forEach(function (s) { var f = F(s[0], s[1]); hip(f, -1, f.L + 1, -Math.min(f.L, 12) - 1, 1.2, 19.3, .5); });

    /* ================= the West Tower: the map's outline and roof heights, floors, colors and tiles of its sister (assumed) ================= */
    var WT = [[0.9, 42.2], [-4.9, 64.8], [-22.7, 61.4], [-23.2, 62.9], [-48.7, 55.2], [-49.2, 56.1], [-62.3, 52.8], [-61.8, 51.8], [-63.2, 51.3], [-65.6, 53.7], [-72.4, 54.2], [-74.8, 51.3], [-76.7, 51.3], [-76.7, 52.3], [-94.1, 56.1], [-93.6, 56.6], [-107.6, 59], [-107.1, 60.5], [-114.8, 62.4], [-114.8, 61.4], [-133.1, 65.8], [-138.9, 41.7], [-122.1, 37.3], [-122.1, 36.4], [-109.5, 33], [-109.5, 34], [-94.6, 30.6], [-96, 23.4], [-84.9, 20.5], [-84, 24.3], [-68, 20.5], [-55, 23.9], [-56, 26.7], [-52.6, 27.7], [-52.1, 26.7], [-43.4, 28.7], [-43.9, 30.6], [-29, 34.4], [-28.5, 33.5], [-16, 36.4], [-16, 37.3]]; wall(WT, G, 18.9, WALL);
    for (i = 0; i < WT.length; i++) { f = F(WT[(i + 1) % WT.length], WT[i]); var g = F(WT[i], WT[(i + 1) % WT.length]), o = ringSign(WT) > 0 ? g : f; if (o.L > 6) { plain(o, .6, o.L - .6, 0); cornice(o, 0, o.L, 18.9, 0); on(o, 0, o.L, 14.15, 14.45, .1, TRIM); on(o, 0, o.L, 7.85, 8.15, .1, TRIM); } }
    function ringSign(r) { var s = 0; for (var k = 0; k < r.length; k++) { var a = r[k], b = r[(k + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; }
    var wE = F([-4.9, 64.8], [-62.3, 52.8]), wW = F([-76.7, 52.3], [-133.1, 65.8]); hip(wE, -1.1, 66, -24.6, 1.1, 18.9, .34, 1, 0); hip(wW, -8, wW.L + 1.1, -25.2, 1.1, 18.95, .34, 0, 1);
    [[wE, 18.4, 44.6, 1.2], [wW, 31.5, 38.5, 1.2]].forEach(function (s) { hip(s[0], s[1] - 1, s[2] + 1, -13, s[3] + 1, 19.4, .5); });
    [[[-28.5, 33.5], [-16, 36.4]], [[-122.1, 36.4], [-109.5, 33]], [[-52.1, 26.7], [-43.4, 28.7]], [[-96, 23.4], [-84.9, 20.5]]].forEach(function (s) { var f = F(s[0], s[1]); hip(f, -1, f.L + 1, -f.L - 1, 1.1, 19.4, .5); });
    // the middle: a rounded bay to the north, a raised roof with its own tiles
    var CM = F([-84, 24.3], [-68, 20.5]); hip(CM, -1, 30, -20, 1.4, 19.1, .3); wall([[-79.9, 47.9], [-79.9, 38.4], [-48.4, 38.5], [-48.4, 48]], 19, 22.6, WALL); hip(F([-48.4, 48], [-79.9, 47.9]), -1, 32.5, -10.5, 1, 22.6, .45);
    var CB = F([-62.3, 52.8], [-76.7, 52.3]); hip(CB, -.6, 15, -13, 2.8, 19.5, .5);
    block([[-58.9, 21.4], [-59.4, 22.9], [-68, 20.5], [-78.2, 22.4], [-78.2, 21.4], [-81.5, 21.4], [-81.5, 19.5], [-82.5, 19.5], [-82.5, 14.2], [-81.5, 14.2], [-81.5, 1.2], [-74.8, 1.2], [-74.8, -1.7], [-61.8, -1.7], [-61.8, 1.7], [-56.5, 1.2], [-56.9, 21.4]], G, 8.5, .6, WALL);

    /* ================= between the towers: the round arcade with its terrace (its grand stair would lie under the land of our map: left out) ================= */
    (function () { var c = [-3, 61], r = 11, n = 24, q, p = [], o = [], z0 = -.6; for (q = 0; q < n; q++) { var a = 2 * Math.PI * q / n; p.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); o.push([c[0] + (r + .5) * Math.cos(a), c[1] + (r + .5) * Math.sin(a)]); }
      wall(p, G, 4.9, WALL); wall(o, 4.9, 5.5, TRIM); wall(p, 5.5, 6.5, RAIL); cap(o, 5.5, STEP); wall(o, z0 - .3, z0, TRIM); wall(o, 6.5, 6.7, TRIM); cap(o, 4.9, TRIM, true);
      // seven arches look to the garden
      for (q = 6; q < 13; q++) { var f = F(p[q], p[(q + 1) % n]), m = f.L / 2; poly(f, arc(m, m - .15, 2.9, 1.25, 6), .06, TRIM); poly(f, [[m - 1.1, z0], [m + 1.1, z0]].concat(arc(m, 1.1, 2.9, 1, 6)), .1, DEEP); box(f, -.2, .2, z0, 3, 0, .4, TRIM, true); } })();

    /* ================= the casino: walls and roof shapes as the map has them, in the hotel's colors ================= */
    [[[[-43.9, -28.2], [6.2, -15.6], [-3.4, 22.9], [4.3, 24.8], [2.4, 31.6], [-37.2, 20.5], [-37.2, 21.9], [-46.3, 19.5], [-44.4, 12.8], [-43, 13.3], [-39.1, 0.7], [-44.9, -9.9], [-44.4, -12.7], [-47.8, -13.2]], 11.8], [[[0.4, -84], [-38.1, -94.6], [-35.2, -106.2], [-43.4, -108.1], [-39.6, -122.1], [-30.4, -119.7], [-28, -127.9], [-21.3, -125.9], [-21.3, -127.4], [-11.6, -125], [-11.6, -123.5], [11.1, -117.3]], 14.6]].forEach(function (b) { block(b[0], -3, b[1], .8, WALL); });
    [[[-47.4, -39.4], [-43.8, -53.7], [-34.9, -51.4], [-38.4, -37.2]], [[-35.8, -64.3], [-47.2, -67.3], [-44.8, -76.7], [-33.3, -73.7]], [[-44.8, -76.3], [-40.3, -92.9], [-37.6, -92.2], [-42.2, -75.5]], [[63.7, -95.7], [43.3, -101.7], [44.2, -104.7], [64.6, -98.7]], [[20.3, -108], [8.8, -111.3], [11.3, -119.8], [22.8, -116.4]]].forEach(function (r) { block(r, -3, 7.2, .5, WALL); }); block([[11.1, -117.3], [-11.6, -123.5], [-11.6, -125], [11.5, -119.2]], -3, 8.6, .5, WALL);
    // three long tile roofs side by side, two hipped ones reaching east
    [[[[6.5, -15.2], [-44.5, -27.8], [-38.4, -52.3], [12.6, -39.7]]], [[[12.2, -38.6], [-43.4, -53.1], [-37.7, -74.8], [17.9, -60.3]]], [[[17.6, -59.2], [-43.6, -75.9], [-38.6, -94.3], [22.6, -77.6]]]].forEach(function (b) { var r = b[0], f = F(r[2], r[3]), z = 7.1, m = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, y0 = m(r[1], r[2]).concat(z + 3), y1 = m(r[0], r[3]).concat(z + 3), h = r.map(function (p) { return p.concat(z); }); wall(r, -3, z, WALL); face([h[1], h[0], y1, y0], TILE2); face([h[2], h[3], y1, y0], TILE); face([h[1], h[2], y0], WALL, [-1, -.25, 0]); face([h[0], h[3], y1], WALL, [1, .25, 0]); });
    [[[35.8, -73.4], [0, -83.8], [9, -114.9], [44.9, -104.5]], [[72.9, -62.2], [34.9, -73.4], [43.8, -103.2], [81.7, -92]]].forEach(function (r, k) { var f = F(r[2], r[3]), s = -Math.hypot(r[1][0] - r[2][0], r[1][1] - r[2][1]); wall(r, -3, 7.1, WALL); hip(f, k ? .1 : 0, f.L + (k ? 1 : 0), s - 1, 1, 7.1, .26); });

    /* ================= the casino's east entrance on Village Walk Drive, set in the notch of the car park's front ================= */
    (function () { var g = -1.3, C = [124.1, 20.7], f = F([C[0] + .259 * 40, C[1] - .966 * 40], [C[0] - .259 * 40, C[1] + .966 * 40]), c = 40, q, Z = function (z) { return g + z; };
      function pl(p, n, l) { poly(f, p.map(function (e) { return [c + e[0], Z(e[1])]; }), n, l); } function st(a, b, z0, z1, n, l) { on(f, c + a, c + b, Z(z0), Z(z1), n, l); } function bx(a, b, z0, z1, n0, n1, l) { box(f, c + a, c + b, Z(z0), Z(z1), n0, n1, l); }
      // the house with its cut corners, two bands, tile roof, lantern
      var n1 = 7, oc = function (w, s, n) { return [f(c - w, -2), f(c - w, n - s), f(c - w + s, n), f(c + w - s, n), f(c + w, n - s), f(c + w, -2)]; }; wall(oc(5.3, 2, n1), -3, Z(16), WALL); wall(oc(5.45, 2.05, n1 + .15), Z(14.45), Z(14.6), TRIM); wall(oc(5.8, 2.2, n1 + .5), Z(14.9), Z(16), TRIM); cap(oc(5.8, 2.2, n1 + .5), Z(14.9), TRIM, true); cap(oc(5.8, 2.2, n1 + .5), Z(16), ROOF);
      function cone(r, z0, z1, r1, l) { var m = f(c, 2.2), k; for (k = 0; k < 8; k++) { var a = Math.PI * (k + .5) / 4, b = a + Math.PI / 4, p = function (t, s, z) { return [m[0] + s * Math.cos(t - .262), m[1] + s * Math.sin(t - .262), Z(z)]; }; face([p(a, r, z0), p(b, r, z0), p(b, r1, z1), p(a, r1, z1)], l, [Math.cos((a + b) / 2 - .262), Math.sin((a + b) / 2 - .262), .4]); } }
      cone(5.4, 16, 18, 2.6, TILE); cone(2.5, 18, 19.1, 2.5, TRIM); cone(2.9, 19.1, 19.9, .8, TILE); cone(.8, 19.9, 20.5, .6, TRIM); cone(.6, 20.5, 21.6, .05, GRAY);
      // the big arched window with its balcony, two lamps
      pl([[-2, 9.8], [2, 9.8], [2, 13], [1.25, 13]].concat(arc(0, 1.25, 13, 1.3, 8).slice(1, 8), [[-1.25, 13], [-2, 13]]), n1 + .05, GRAY); [-1.45, -.48, .48, 1.45].forEach(function (u) { st(u - .36, u + .36, 10, 11.8, n1 + .1, PANE2); st(u - .36, u + .36, 12.1, 12.8, n1 + .1, PANE2); }); pl(arc(0, 1.05, 13.1, 1.05, 8), n1 + .1, PANE2); bx(-2.1, 2.1, 9.4, 9.75, n1, n1 + .8, TRIM); st(-2, 2, 9.75, 10.6, n1 + .75, RAIL); [-2.6, 2.6].forEach(function (u) { bx(u - .12, u + .12, 12, 14, n1, n1 + .3, SIGN); });
      // the porch: arched gable, its word left off (too small to read from the map's distance), three arches on columns
      var n2 = n1 + 3; bx(-5.7, 5.7, 3.6, 4.6, n1 - 2, n2, TRIM); pl([[-3.1, 4.6], [3.1, 4.6]].concat(arc(0, 3.1, 5, 1.6, 8)), n2, TRIM); pl([[-2.6, 3.9], [2.6, 3.9]].concat(arc(0, 2.6, 4.7, 1.35, 8)), n2 + .06, PANEL);
      var top = arc(0, 3.4, 5, 1.8, 8); for (q = 0; q < 8; q++) face([f(c + top[q][0], n2 + .3).concat(Z(top[q][1])), f(c + top[q + 1][0], n2 + .3).concat(Z(top[q + 1][1])), f(c + top[q + 1][0], n1).concat(Z(top[q + 1][1] + .3)), f(c + top[q][0], n1).concat(Z(top[q][1] + .3))], TILE);
      [-1, 1].forEach(function (s) { face([f(c + s * 5.9, n2 + .3).concat(Z(4.6)), f(c + s * 3.1, n2 + .3).concat(Z(4.6)), f(c + s * 3.1, n1).concat(Z(5.8)), f(c + s * 5.9, n1).concat(Z(5.8))], TILE); pl([[s * 3.8 - 1.2, 0], [s * 3.8 + 1.2, 0]].concat(arc(s * 3.8, 1.2, 2.6, .4, 5)), n1 + .05, DEEP); }); pl([[-2, 0], [2, 0]].concat(arc(0, 2, 2.9, .7, 6)), n1 + .05, DEEP); [-1.3, 0, 1.3].forEach(function (u) { st(u - .55, u + .55, 0, 2.3, n1 + .1, PANE2); }); [-5.2, -2.3, 2.3, 5.2].forEach(function (u) { bx(u - .32, u + .32, -.5, 3.6, n2 - .8, n2 - .1, TRIM); });
      // the car park's front on both sides of it: cream walls, two strips of tiles, small arched windows
      [[[151.4, -7.9], [149.9, -1.7]], [[147.5, -.2], [143.7, 15.2]], [[143.7, 15.2], [141.3, 16.6]], [[141.3, 16.6], [129.2, 14.2]], [[129.2, 14.2], [125.3, 16.1]], [[122.9, 25.3], [124.9, 28.7]], [[124.9, 28.7], [135.5, 31.6]], [[135.5, 31.6], [137.9, 35.4]], [[137.9, 35.4], [133.6, 53.2]]].forEach(function (s, i) { var h = F(s[0], s[1]), l = h.L, k, big = i === 1 || i === 8; on(h, -.1, l + .1, -3, Z(15.9), .2, WALL); on(h, -.1, l + .1, Z(15.2), Z(15.95), .45, TRIM); strip([h(l + .1, .1), h(-.1, .1)], Z(14), Z(15.95), TRIM);
        if (big || !i) [[13.4, 14.2], [4.7, 5.5]].forEach(function (z) { var a = h(0, 1.3).concat(Z(z[0])), b = h(l, 1.3).concat(Z(z[0])); face([a, b, h(l, .2).concat(Z(z[1])), h(0, .2).concat(Z(z[1]))], TILE); box(h, 0, l, Z(z[0] - .35), Z(z[0]) - .02, .2, .9, WOOD); });
        if (big) for (k = 0; k < 3; k++) { var u = l * (k + .5) / 3; on(h, u - .8, u + .8, Z(10), Z(12.6), .25, TRIM); poly(h, [[u - .45, Z(10.3)], [u + .45, Z(10.3)]].concat(arc(u, .45, Z(11.7), .45, 6)), .3, PANE); on(h, u - .7, u + .7, Z(6.6), Z(8.6), .25, PANE); } }); })();

    var r = R.finish();
    r.masks = [K.orient(WT, true), K.orient(ET, true), K.orient([[-58.9, 21.4], [-59.4, 22.9], [-68, 20.5], [-78.2, 22.4], [-78.2, 21.4], [-81.5, 21.4], [-81.5, 19.5], [-82.5, 19.5], [-82.5, 14.2], [-81.5, 14.2], [-81.5, 1.2], [-74.8, 1.2], [-74.8, -1.7], [-61.8, -1.7], [-61.8, 1.7], [-56.5, 1.2], [-56.9, 21.4]], true), K.orient([[-46.3, 19.5], [-43.9, -28.2], [-47.4, -39.4], [-43.4, -53.1], [-46, -76], [-43.4, -108.1], [-39.6, -122.1], [-21.3, -127.4], [11.5, -119.2], [22.8, -116.4], [81.7, -92], [72.9, -62.2], [22.6, -74], [6.2, -15.6], [2.4, 31.6]], true)];
    // three of the map's own trees stand in a wall or in the arcade
    r.plants = [[-52, 55.3], [13.8, 128.7], [-5.4, 70.2]].map(function (p) { return [[p[0] - 1, p[1] - 1], [p[0] + 1, p[1] - 1], [p[0] + 1, p[1] + 1], [p[0] - 1, p[1] + 1]]; });
    return r;
  }
});
})();
