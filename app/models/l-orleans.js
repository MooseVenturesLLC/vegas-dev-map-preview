/* Landmark: The Orleans, hotel tower and casino front, Tropicana Avenue at Arville Street, west of the Strip.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w7.md (2026-12-23).
   - Outlines: OpenStreetMap by way of OpenFreeMap. The arena and the car parks are a second file, l-orleans-arena.js.
   - Look and heights: Wikimedia Commons photographs: the entrance (16 March 2008), the west half of the front (11 September 2019),
     the tower from the north east (2006) and two views from the air (2014), each fitted to the outlines.
   Drawn in plain metres, x east and y north, 0,0 at the map point behind the front doors.
   Every loop here has a fixed number of turns; the sign letters are drawn shapes, no text is measured. */
(function () {
'use strict';
VDMModels.define('L-orleans', {
  name: 'The Orleans',
  category: 'Non-Tourism',
  lng: -115.2016, lat: 36.1030,
  clear: 4, rot: 0,
  note: 'Outlines: OpenStreetMap (read through OpenFreeMap 2026-12-23). Look and heights: Wikimedia Commons photographs of 2006, 2008, 2014 and 2019, fitted to the outlines: tower eaves 61.5 m, front 16 to 24 m. ' +
    'ASSUMED: the west and north faces of the tower wings (drawn like the photographed ones), the casino\'s east and west sides behind the front, the shop fronts under the balconies.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#cdb99c', glass: '#26323a', coat: .3, light: '#ffe2ae' } });
    function P(h, k) { return R.L.paint(h, k == null ? .03 : k); }
    var CREAM = P('#cbb698'), CORN = P('#d6c6ab'), CREAM2 = P('#d8c791'), BAND = P('#6fb3ac'), GREEN = P('#2f4a3e'), SHUT = P('#41705a'), DKG = P('#22362d'), SLATE = P('#66656a'), WHITE = P('#dedad1'), WSH = P('#b9b6ae'), GREY = P('#b4b2ab'),
      YEL = P('#d6b45e'), YEL2 = P('#a98a42'), BROWN = P('#7a5246'), PINKB = P('#b8816f'), PINK2 = P('#d2a392'), TURQ = P('#41b3a8'), TURQ2 = P('#7ccabf'), TEAL = P('#178078'), PINK = P('#d99a96'), PURP = P('#83708f'), DARK = P('#2b2a2a', .01),
      ORANGE = P('#c98350'), LAV = P('#b39ac2'), BLUE = P('#7389bd'), ROSE = P('#8f4342'), ROSE2 = P('#c07d80'), GROOF = P('#2f5244'), GOLD = P('#c2a552'), RED = P('#8a1f2c'), ROOF = R.L.concrete(.01, '#827e76'), ROOF2 = R.L.concrete(.01, '#928d83'), UNIT = P('#8d959a'), BRICK = P('#7d4a3e');
    var MESH = R.L.mesh('#3a5a50', .6, .3), TRAIL = R.L.mesh('#3fae9f', .75, .25), LRAIL = R.L.mesh('#b49cc6', .75, .25), RRAIL = R.L.mesh('#c4878c', .75, .25);
    function gl(lit, alb) { return R.facade('glass', { H: 60, lit: lit, albedo: alb || '#27343d', coat: .3, light: '#ffe2ae' }); }
    var GL = [gl(.1), gl(.3), gl(.06, '#30414c')], SHOP = gl(.6, '#2a3331'), BIG = gl(.1, '#3a4c58'), i;

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L || GL[Math.floor(R.rand() * 3)], y0 - 7.45, .12 + 4.5 * (Math.floor(run / 3) % 97) + 1.5 * (run % 3), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function fp(pts, L, o) { R.facePoly(pts.map(function (p) { return [[p[0], p[1]], p[2]]; }), L, o); }                       // points as [x, y, height]
    function poly(f, pts, o, L) { R.facePoly(pts.map(function (p) { return [f.at(p[0], o), p[1]]; }), L, { toward: f.n }); }
    /* a cornice that flares outward as it rises, from ring ra to ring rb */
    function flare(ra, rb, ya, yb, L) { ra.forEach(function (a, n) { var m = (n + 1) % ra.length, b = ra[m]; fp([[a[0], a[1], ya], [b[0], b[1], ya], [rb[m][0], rb[m][1], yb], [rb[n][0], rb[n][1], yb]], L, { toward: [b[1] - a[1], a[0] - b[0], 0] }); }); }
    function arc(c, y, rx, ry, n, a0, a1) { var o = []; a0 = a0 || 0; a1 = a1 == null ? Math.PI : a1; for (var q = 0; q <= n; q++) { var a = a0 + (a1 - a0) * q / n; o.push([c + rx * Math.cos(a), y + ry * Math.sin(a)]); } return o; }

    /* ================= the tower: an east to west wing and a north wing ================= */
    var EA = 59.1, CR = 61.5, TP = 65.8, ZT = [58.6, 51.9]; for (i = 0; i < 10; i++) ZT.push(51.9 - 5.19 * (i + 1));
    var TW = [[-57, 37.6], [97.3, 37.6], [97.3, 60.7], [40.4, 60.7], [40.4, 218], [17.2, 218], [17.2, 60.7], [-57, 60.7]];
    var TS = fc(TW[0], TW[1]), TE = fc(TW[1], TW[2]), TN1 = fc(TW[2], TW[3]), NE = fc(TW[3], TW[4]), NN = fc(TW[4], TW[5]), NW = fc(TW[5], TW[6]), TN2 = fc(TW[6], TW[7]), TWW = fc(TW[7], TW[0]);
    /* one column of windows: pairs of storeys, each a pair of shutters with a balcony in the middle */
    function column(f, s, n) {
      flat(f, s - 2.65, s + 2.65, .02, Math.max(0, ZT[n]), 57.9, DKG);
      for (var u = 0; u < n; u++) { var t = ZT[u] - 1, b = Math.max(0, ZT[u + 1]), m = u ? b + 2.05 : b + 3.05, w = u ? b + .75 : b + .9;
        pane(f, s - 2.25, s + 2.25, .05, w, t - .35); flat(f, s - .19, s + .19, .07, w, t - .35, CORN);
        flat(f, s - 2.3, s + 2.3, .55, m, m + .75, GREEN); lid(f, s - 2.3, s + 2.3, .02, .55, m + .75, GREEN);
        flat(f, s - 2.75, s + 2.75, .75, Math.max(0, b - .35), b + .6, GREEN); lid(f, s - 2.75, s + 2.75, 0, .75, b + .6, GREEN);
        flat(f, s - 3.75, s - 2.55, .16, b + .75, t - .9, SHUT); flat(f, s + 2.55, s + 3.75, .16, b + .75, t - .9, SHUT); }
      flat(f, s - 2.8, s + 2.8, .7, 57.2, 58.2, GREEN); lid(f, s - 2.8, s + 2.8, 0, .7, 58.2, GREEN);
    }
    function bands(f, z) { ZT.forEach(function (t) { if (t - 1 > z) flat(f, 0, f.l, .012, t - 1, t, BAND); }); }
    R.walls(TW, 0, EA, CREAM, 0); [TS, TE, TN1, NE, NN, NW, TN2, TWW].forEach(function (f, n) { bands(f, n ? 0 : 14); });
    for (i = 0; i < 8; i++) { column(TS, 4.65 + 9.31 * i, 9); column(TN2, 74.2 - 4.65 - 9.31 * i, 11); }
    for (i = 0; i < 6; i++) { column(TS, 102 + 9.31 * i, i < 3 ? 9 : 11); column(TN1, 4.65 + 9.31 * i, 11); }
    for (i = 0; i < 16; i++) { column(NE, 157.3 - 7 - 9.31 * i, 11); column(NW, 7 + 9.31 * i, 11); }
    // the eaves, the parapet and the flat roof
    var out = TW.map(function (p, n) { var a = TW[(n + 7) % 8], b = TW[(n + 1) % 8], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(b[0] - p[0], b[1] - p[1]); return [(p[1] - a[1]) / l1 + (b[1] - p[1]) / l2, -(p[0] - a[0]) / l1 - (b[0] - p[0]) / l2]; });
    function off(d) { return TW.map(function (p, n) { return [p[0] + out[n][0] * d, p[1] + out[n][1] * d]; }); }
    flare(off(0), off(.55), EA, EA + .9, CORN); flare(off(.55), off(1.35), EA + .9, CR - .5, CORN); R.walls(off(1.35), CR - .5, CR, CORN, 0); R.band(off(1.35), off(.2), CR, CR, CORN);
    R.walls(off(.2), CR, TP, CREAM, 0); R.walls(off(-.5).slice().reverse(), CR + 1, TP, CREAM, 0); R.band(off(.2), off(-.5), TP, TP, CORN); R.asRoof(function () { R.cap(off(-.4), [], CR + 1, ROOF); });
    /* the slate mansards with an iron rail on top; from s0 to s1 of a face, d deep */
    function mans(f, s0, s1, d) { var r = [f.at(s0, 1.1), f.at(s1, 1.1), f.at(s1, -d), f.at(s0, -d)], a = 1.35, q = [f.at(s0 + a, .25), f.at(s1 - a, .25), f.at(s1 - a, -d + a), f.at(s0 + a, -d + a)]; R.asRoof(function () { R.band(r, q, CR, TP + .3, SLATE); R.cap(q, [], TP + .3, ROOF); }); R.walls(q, TP + .3, TP + .95, MESH, 0); }
    mans(TS, -1.1, 9.6, 24.2); mans(TS, 74.4, 97.2, 5); mans(TS, 145, 155.4, 24.2); mans(NN, -1.1, 24.3, 9.6);
    /* the sign letters as shapes in a box one high: 'r' = [x0, z0, x1, z1], 'p' = polygon, 'w' = a ribbon along points, t thick */
    function stem(x, t) { return [['r', x, 0, x + t, 1], ['r', x - .08, 0, x + t + .08, .08], ['r', x - .08, .92, x + t + .08, 1]]; }
    var ALPHA = {
      O: [['w', arc(.46, .5, .37, .41, 18, 0, 2 * Math.PI), .17]],
      R: stem(.1, .19).concat([['w', [[.29, .93], [.55, .92], [.7, .84], [.75, .73], [.7, .61], [.55, .53], [.29, .52]], .14], ['p', [[.42, .5], [.62, .5], [.98, 0], [.74, 0]]]]),
      L: stem(.1, .19).concat([['r', .29, 0, .84, .14], ['r', .72, .1, .84, .32]]),
      E: stem(.1, .19).concat([['r', .29, 0, .82, .13], ['r', .29, .87, .8, 1], ['r', .29, .45, .62, .57], ['r', .71, .1, .82, .3], ['r', .7, .72, .8, .92], ['r', .54, .38, .62, .65]]),
      A: [['p', [[.02, 0], [.16, 0], [.52, .98], [.42, .98]]], ['p', [[.68, 0], [.92, 0], [.58, 1], [.38, 1]]], ['r', .22, .3, .72, .41], ['r', -.06, 0, .26, .08], ['r', .58, 0, 1.02, .08]],
      N: [['r', .1, 0, .23, 1], ['r', .75, 0, .88, 1], ['p', [[.68, 0], [.88, 0], [.3, 1], [.1, 1]]], ['r', 0, 0, .33, .08], ['r', 0, .92, .28, 1], ['r', .65, .92, .98, 1]],
      S: [['w', [[.74, .74], [.7, .87], [.5, .93], [.27, .88], [.18, .74], [.25, .6], [.5, .51], [.7, .41], [.78, .27], [.7, .13], [.47, .07], [.22, .13], [.15, .28]], .17]],
      T: [['r', .3, 0, .5, 1], ['r', 0, .84, .8, 1], ['r', .2, 0, .6, .08], ['r', 0, .7, .1, .9], ['r', .7, .7, .8, .9]],
      h: [['r', .05, 0, .2, 1], ['w', [[.17, .45], [.3, .6], [.45, .6], [.53, .47], [.53, 0]], .14]],
      e: [['w', [[.1, .33], [.5, .33], [.48, .5], [.3, .6], [.13, .5], [.08, .32], [.14, .12], [.3, .05], [.5, .13]], .12]]
    };
    function letter(f, ch, s, z, h, o) { function pt(p) { return [s + p[0] * h, z + p[1] * h]; }
      ALPHA[ch].forEach(function (q) { if (q[0] === 'r') flat(f, s + q[1] * h, s + q[3] * h, o, z + q[2] * h, z + q[4] * h, RED); else if (q[0] === 'p') poly(f, q[1].map(pt), o, RED);
        else for (var n = 0; n < q[1].length - 1; n++) { var a = q[1][n], b = q[1][n + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * q[2] / 2, y = (b[0] - a[0]) / l * q[2] / 2, e = .03 / l, ax = a[0] - (b[0] - a[0]) * e, ay = a[1] - (b[1] - a[1]) * e, bx = b[0] + (b[0] - a[0]) * e, by = b[1] + (b[1] - a[1]) * e; poly(f, [[ax - x, ay - y], [bx - x, by - y], [bx + x, by + y], [ax + x, ay + y]].map(pt), o, RED); } }); }
    /* the sign wall: a higher parapet with a rounded top, scrolls at both ends, red letters */
    function sign(f, s0) {
      var s1 = s0 + 43.5, a = s0 + 11.5, b = s0 + 31.9, c = (a + b) / 2, top = [[s0, CR], [s1, CR], [s1, 67.3], [b, 67.3]].concat(arc(c, 67.3, (b - a) / 2, 2.6, 10).slice(1, -1)).concat([[a, 67.3], [s0, 67.3]]);
      poly(f, top, .55, CORN); var g = fc(f.at(s1, -.5), f.at(s0, -.5)); poly(g, top.map(function (p) { return [s1 - p[0], p[1]]; }), 0, CREAM);
      for (var q = 2; q < top.length - 1; q++) { var A = top[q], B = top[q + 1], p0 = f.at(A[0], .8), p1 = f.at(B[0], .8), p2 = f.at(B[0], -.5), p3 = f.at(A[0], -.5); fp([[p0[0], p0[1], A[1]], [p1[0], p1[1], B[1]], [p2[0], p2[1], B[1]], [p3[0], p3[1], A[1]]], CORN, { toward: [0, 0, 1] }); poly(f, [[A[0], A[1] - .45], [A[0], A[1]], [B[0], B[1]], [B[0], B[1] - .45]], .8, CREAM2); }
      side(f, s0, -.5, .55, CR, 67.3, CORN, true); side(f, s1, -.5, .55, CR, 67.3, CORN);
      [[s0 - 1.7, 1], [s1 + 1.7, -1]].forEach(function (p) { for (var r = 0; r < 3; r++) { var h = [1.5, .8, .5][r]; poly(f, arc(p[0] - p[1] * [0, 2.6, 4.4][r], CR + .5 + h, h, h, 10, 0, 6), .32, WHITE); poly(f, arc(p[0] - p[1] * [0, 2.6, 4.4][r], CR + .5 + h, h * .45, h * .45, 8, 0, 6), .34, CREAM); } });
      [['T', 2.3, 62.3, 3.4], ['h', 5.3, 62.3, 3], ['e', 7.3, 62.3, 3], ['O', 12.2, 61.7, 5], ['R', 18.2, 62.4, 3.3], ['L', 22.3, 62.4, 3.3], ['E', 25.9, 62.4, 3.3], ['A', 29.4, 62.4, 3.3], ['N', 33.8, 62.4, 3.3], ['S', 38, 62.4, 3.3]].forEach(function (p) { letter(f, p[0], s0 + p[1], p[2], p[3], .75); });
    }
    sign(TS, 20.6); sign(NE, 68);
    /* the blank corner over the entrance with the tall window and the stair strip; the wing ends have the same window */
    function core(f, c, z) {
      flat(f, c - 11.5, c - 11, .3, z, EA, CORN); flat(f, c + 10.4, c + 10.9, .3, z, EA, CORN); bar(f, c - 5.5, c + 5.5, 0, 1.45, 48.4, 62.4, GREEN); [[-5.3, -3.6], [3.6, 5.3]].forEach(function (q) { flat(f, c + q[0], c + q[1], 1.5, 48.9, 60.9, SHUT); }); bar(f, c - 5.8, c + 5.8, 0, 1.7, 47.8, 48.4, CORN, true);
      for (var r = 0; r < 4; r++) for (var k = 0; k < 3; k++) pane(f, c - 3.4 + k * 2.3, c - 1.25 + k * 2.3, 1.49, 49 + r * 3.15, 51.5 + r * 3.15);
      bar(f, c - 5.2, c + 5.2, 0, .5, z, 47.8, CREAM); flat(f, c - 1.7, c + 1.5, .53, z, 47.2, CORN); pane(f, c - .95, c + .85, .56, z, 46.6, GL[2]);
    }
    core(TS, 86.2, 14); core(NN, 11.6, 0); core(TE, 11.55, 0); core(TWW, 11.55, 0);

    /* ================= the casino: roofs and plain sides ================= */
    var EO = P('#cfb98f');
    function block(r, z, L, top, z0) { r = K.orient(r, true); R.walls(r, z0 || 0, z, L, 0); R.asRoof(function () { R.cap(r, [], z - .6, top || ROOF2); }); R.walls(r.slice().reverse(), z - .6, z, L, 0); }
    block([[-140, -108], [-106, -108], [-106, 8.5], [-140, 8.5]], 22.6, CREAM2); block([[-106, -106], [-82.6, -106], [-82.6, 5.5], [-106, 5.5]], 18.6, EO);
    block([[-82.6, -103.9], [-62.4, -103.9], [-62.4, 15.5], [-82.6, 15.5]], 14, EO, ROOF); block([[-140, 8.5], [-62.4, 8.5], [-62.4, 34], [-66.7, 34], [-66.7, 48], [-140, 48]], 14.4, EO, ROOF);
    block([[-62.4, -106], [73.7, -106], [73.7, 27], [71, 27], [71, 37.6], [-62.4, 37.6]], 16.2, EO); block([[-8, 1], [71, 1], [71, 37.5], [-8, 37.5]], 18.2, EO, ROOF, 15);
    [[-72.5, -76, 13, 4], [-72.5, -68, 13, 4], [-72.5, -60, 13, 4], [-72.5, -50, 13, 4], [-72.5, -41, 13, 4], [-72.5, -32, 13, 4], [-72.5, -22, 13, 4], [-72.5, -10, 14, 5], [-72.5, 2, 14, 5], [-112, 22, 22, 4], [-88, 26, 14, 4], [-128, 12, 5, 4]].forEach(function (q) { R.box(q[0], q[1], 13.4, q[2], q[3], 2.3, 0, UNIT); });
    [[-102, -78, 3, 9], [-103, -14, 4, 5]].forEach(function (q) { R.box(q[0], q[1], 18, q[2], q[3], 2, 0, UNIT); });
    [[-19, -57, 13, 8], [-17, -85, 11, 6], [-24, -28, 8, 5], [2, -20, 14, 4], [20, -24, 9, 3], [-19, 12, 9, 6], [62, -8, 14, 5], [38, -52, 6, 3], [22, -84, 11, 5]].forEach(function (q) { R.box(q[0], q[1], 15.6, q[2], q[3], 2.4, 0, UNIT); });

    /* ================= the front, from west to east; s = x + 140 along y = -111 ================= */
    var F = fc([-140, -111], [73.7, -111]), SE = fc([73.7, -111], [73.7, 27]), SW = fc([-140, 8.5], [-140, -111]);
    function ledge(f, a, b, o, list) { list.forEach(function (q) { bar(f, a - q[2], b + q[2], 0, o + q[2], q[0], q[1], q[3], q[2] > .3); }); }
    function win(f, a, b, y0, y1, L, o, fr) { flat(f, a, b, (o || 0) + .03, y0, y1, fr || WHITE); pane(f, a + .16, b - .16, (o || 0) + .06, y0 + .12, y1 - .16, L); }
    // --- the yellow one with the great wheel windows: two bays on the front, one round the corner on the west side
    function pier(f, a, b, o, h) { flat(f, a, b, o, 0, h, YEL); side(f, a, 0, o, 0, h, YEL, true); side(f, b, 0, o, 0, h, YEL); for (var q = 0; q < 16; q++) flat(f, a, b, o + .015, 1.4 + q * 1.32, 1.56 + q * 1.32, YEL2); }
    function wheel(f, c) { // the brown arch, the window with its spokes, the pink panel over it
      var q; flat(f, c - 4.8, c + 4.8, .12, 7, 8, BROWN); poly(f, arc(c, 8, 4.8, 4.5, 14), .12, BROWN); poly(f, arc(c, 7.6, 3.5, 3.9, 12), .16, BIG); for (q = 1; q < 8; q++) { var a = Math.PI * q / 8, x = Math.cos(a), y = Math.sin(a), d = .07; poly(f, [[c + x - d * y, 7.6 + 1.1 * y + d * x], [c + x + d * y, 7.6 + 1.1 * y - d * x], [c + 3.4 * x + d * y, 7.6 + 3.8 * y - d * x], [c + 3.4 * x - d * y, 7.6 + 3.8 * y + d * x]], .19, DARK); } poly(f, arc(c, 7.6, 1.2, 1.3, 8), .2, DARK);
      bar(f, c - 3.9, c + 3.9, 0, .5, 12.7, 13.4, WHITE, true); [-2.4, 2.4].forEach(function (x) { bar(f, c + x - .5, c + x + .5, 0, .4, 12, 12.7, BROWN, true); }); flat(f, c - 3.3, c + 3.3, .3, 13.4, 23.2, WHITE); side(f, c - 3.3, 0, .3, 13.4, 23.2, WHITE, true); side(f, c + 3.3, 0, .3, 13.4, 23.2, WHITE); flat(f, c - 2.6, c + 2.6, .33, 14, 22.6, PINKB);
      for (q = 0; q < 26; q++) { var u = c - 2.4 + R.rand() * 4.3, v = 14.2 + R.rand() * 7.9; flat(f, u, u + .42, .35, v, v + .22, PINK2); }
      bar(f, c - 5, c + 5, 0, .6, 6.2, 7, WHITE, true); flat(f, c - 4.8, c + 4.8, .1, 4, 5.4, WSH); flat(f, c - 2.6, c + 2.6, .06, .2, 3.7, DARK); [-2.5, 0, 2.5].forEach(function (x) { flat(f, c + x - .09, c + x + .09, .2, 0, 4.3, DARK); }); }
    function cap(f, a, b, o) { ledge(f, a, b, o, [[21.9, 22.8, .25, WHITE], [22.8, 24.1, .5, BROWN]]); }
    var wl = SW.l; flat(F, 0, 27.5, 0, 0, 24, YEL); flat(SW, wl - 36, wl, 0, 0, 24, YEL); R.cap([[-140, -111], [-112.5, -111], [-112.5, -107.5], [-140, -107.5]], [], 23.6, BROWN); R.cap([[-140, -107.5], [-139, -107.5], [-139, -75], [-140, -75]], [], 24, BROWN); R.walls([[-112.5, -107.5], [-140, -107.5]], 22, 24, YEL, 0, 0, true); R.walls([[-139, -107.5], [-139, -75]], 22, 24, YEL, 0, 0, true); R.walls([[-112.5, -111], [-112.5, -107.5]], 18, 24, YEL, 0, 0, true);
    wheel(F, 7.3); wheel(SW, wl - 10); [[0, 3.1], [12.4, 15.2], [24.9, 27.5]].forEach(function (q) { pier(F, q[0], q[1], .7, 22); cap(F, q[0], q[1], .7); }); [[wl - 5, wl + .7], [wl - 18, wl - 15.2], [wl - 36, wl - 33]].forEach(function (q) { pier(SW, q[0], q[1], .7, 22); cap(SW, q[0], q[1], .7); }); ledge(F, 3.1, 24.9, .1, [[22.4, 23, .2, WHITE], [23, 24, .35, BROWN]]); ledge(SW, wl - 36, wl - 5, .1, [[22.4, 23, .2, WHITE], [23, 24, .35, BROWN]]);
    [[F, 7.3], [SW, wl - 10]].forEach(function (q) { var f = q[0], c = q[1]; ledge(f, c - 3.6, c + 3.6, .5, [[23.2, 24.6, .4, WHITE]]); poly(f, arc(c, 24.6, 3.4, 3.2, 10), .8, WHITE); poly(f, arc(c, 24.9, 2.5, 2.3, 10), .83, WSH); poly(fc(f.at(c + 3.4, 0), f.at(c - 3.4, 0)), arc(3.4, 24, 3.4, 3.8, 10), 0, WHITE); });
    [[-126.3, -111], [-113.8, -111], [-139.8, -110.8], [-140, -94.4]].forEach(function (p) { R.box(p[0], p[1], 24, 1.7, 1.7, .8, 0, WHITE); R.lathe(p[0], p[1], [[.3, 24.7], [.85, 25.1], [1.05, 25.8], [.85, 26.5], [.05, 26.9]], 10, WHITE); });
    (function () { var a = 15.3, b = 24.8, c = 20.05, q; flat(F, a, b, .1, 10.4, 20.6, PINKB); for (q = 0; q < 34; q++) { var u = a + .2 + R.rand() * 8.7, v = 11.6 + R.rand() * 8.6; flat(F, u, u + .42, .115, v, v + .22, PINK2); }
      function dia(x0, z0, x1, z1) { var l = Math.hypot(x1 - x0, z1 - z0), dx = -(z1 - z0) / l * .11, dz = (x1 - x0) / l * .11; poly(F, [[x0 - dx, z0 - dz], [x1 - dx, z1 - dz], [x1 + dx, z1 + dz], [x0 + dx, z0 + dz]], .14, WHITE); }
      function cl(xa, za, xb, zb) { var k = (zb - za) / (xb - xa); if (xa < a) { za += k * (a - xa); xa = a; } if (xb > b) { zb -= k * (xb - b); xb = b; } if (xb > xa + .3) { dia(xa, za, xb, zb); dia(2 * c - xb, zb, 2 * c - xa, za); } }
      for (q = -3; q < 4; q++) { var x0 = a + q * 3.17; cl(x0, 11, x0 + 6.9, 20.6); }
      bar(F, a, b, 0, .5, 20.6, 21.6, WHITE, true); bar(F, c - .7, c + .7, 0, .8, 19.4, 21.8, BROWN, true); flat(F, a + .4, b - .4, .35, 7.8, 11, WHITE); side(F, a + .4, 0, .35, 7.8, 11, WHITE, true); side(F, b - .4, 0, .35, 7.8, 11, WHITE); poly(F, [[c - 2.4, 11], [c + 2.4, 11], [c, 12.9]], .37, WHITE); poly(F, [[c - 1.5, 11], [c + 1.5, 11], [c, 12.2]], .39, YEL); for (q = 0; q < 6; q++) pane(F, a + .8 + q * 1.38, a + 1.8 + q * 1.38, .38, 8.6, 10.7); flat(F, a, b, .2, 7, 7.8, BROWN); bar(F, a - .2, b + .2, 0, .5, 6, 7, WHITE, true); flat(F, a, b, .1, 4, 5.3, WSH); flat(F, c - 2.4, c + 2.4, .05, .2, 3.7, DARK); [-2.4, 0, 2.4].forEach(function (x) { flat(F, c + x - .09, c + x + .09, .2, 0, 4.3, DARK); }); })();
    // --- the turquoise one: five white columns over five with pink shells
    (function () { var a = 27.5, b = 46, d = -2.6, q, x; flat(F, a, b, d, 0, 20.6, TURQ); side(F, a, d, 0, 0, 22, YEL); side(F, b, d, 0, 0, 20.6, TURQ, true);
      bar(F, a, b, d, 1.1, 8.2, 9.3, WHITE, true); bar(F, a, b, d, 1.3, 9.3, 10.4, TURQ2); flat(F, a, b, 1.32, 9.55, 9.75, WHITE); flat(F, a, b, .95, 10.4, 11.4, TRAIL); bar(F, a - .2, b, d, 1.1, 20.2, 21, TURQ, true); bar(F, a - .2, b, d, 1.5, 21, 21.8, WHITE, true); bar(F, a - .2, b, -5, 1.9, 21.8, 22.5, WHITE, true, ROOF2); flat(F, a - .2, b, 1.92, 22.2, 22.5, PINK); R.walls([F.at(b, -5), F.at(a, -5)], 18, 22.5, TURQ, 0, 0, true);
      poly(F, arc(36.7, 22.5, 3.9, 3, 12), 1.2, WHITE); poly(F, arc(36.7, 22.5, 2.7, 2.1, 12), 1.24, TURQ2); poly(fc(F.at(40.6, 1), F.at(32.8, 1)), arc(3.9, 22.5, 3.9, 3, 12), 0, WHITE); for (q = 0; q < 5; q++) { var an = Math.PI * (q + .5) / 5; poly(F, arc(36.7 + 4 * Math.cos(an), 22.6 + 3 * Math.sin(an), .5, .6, 6, 0, 6), 1.26, PINK); }
      for (q = 0; q < 5; q++) { x = 28.8 + q * 3.95; var p = F.at(x, .55); R.lathe(p[0], p[1], [[.62, 10.4], [.5, 10.9], [.42, 19.5], [.66, 20.2]], 10, WHITE); R.box(p[0], p[1], 0, 1.7, 1.7, 1, 0, TEAL); R.lathe(p[0], p[1], [[.66, 1], [.52, 1.5], [.5, 6.2], [.85, 6.9]], 10, WHITE); R.box(p[0], p[1], 6.9, 1.7, 1.3, .3, 0, WHITE); poly(F, [[x - .45, 7.2], [x + .45, 7.2], [x + 1.1, 8.3], [x + .95, 9], [x + .45, 9.4], [x, 9.5], [x - .45, 9.4], [x - .95, 9], [x - 1.1, 8.3]], 1.36, PINK); [-.5, 0, .5].forEach(function (r) { poly(F, [[x + r * .4 - .04, 7.3], [x + r * .4 + .04, 7.3], [x + r * 1.1 + .05, 9.1], [x + r * 1.1 - .05, 9.1]], 1.38, PINKB); }); }
      for (q = 0; q < 5; q++) { x = 29.2 + q * 3.55; win(F, x, x + 1.7, 11.2, 14, null, d); win(F, x, x + 1.7, 15, 18.4, null, d); poly(F, arc(x + .85, 18.4, .95, .9, 8), d + .04, TEAL); flat(F, x - .2, x + 1.9, d + .7, 14.6, 15.6, TRAIL); win(F, x - .3, x + 2, .4, 4.6, SHOP, d); } })();
    // --- the grey and white one: two columns between two piers, purple coffers, a pink base
    (function () { var a = 46.2, b = 64, d = -2.4, q; flat(F, a, b, d, 0, 15.5, GREY); [[a, a + 2.3], [b - 2.3, b]].forEach(function (r) { bar(F, r[0], r[1], d, .3, 2.4, 15, WHITE); }); [52.1, 58.1].forEach(function (x) { var p = F.at(x, -.6); R.lathe(p[0], p[1], [[1.05, 2.4], [.95, 3], [.82, 14.2], [1.1, 15]], 12, WHITE); });
      bar(F, a, b, d, .5, 15, 17.1, WHITE, true); bar(F, a, b, d, .3, 17.1, 18.4, PURP); for (q = 0; q < 14; q++) flat(F, a + .4 + q * 1.24, a + 1.3 + q * 1.24, .33, 17.35, 18.15, LAV); bar(F, a - .3, b + .3, d, .9, 18.4, 19.2, WHITE, true); bar(F, a - .3, b + .3, -5, 1.2, 19.2, 20.4, WHITE, true, ROOF2); R.walls([F.at(b, -5), F.at(a, -5)], 13, 20.4, WHITE, 0, 0, true); bar(F, a, b, d, .55, 0, 2.4, PINK); [.8, 1.6].forEach(function (y) { flat(F, a, b, .56, y, y + .08, ROSE2); });
      [[48.7, 51], [53.3, 57], [59.3, 61.6]].forEach(function (r) { [3, 7, 11].forEach(function (y) { win(F, r[0], r[1], y, y + 3.1, null, d, WSH); }); }); })();
    /* a gallery: floors at fl[], n bays between posts, rails, a wall d behind; o = how far the front stands out */
    function gallery(f, a, b, d, fl, top, n, c, o) { o = o || 0; flat(f, a, b, -d, 0, top, c.wall); fl.forEach(function (z) { bar(f, a, b, -d, o + .15, z - .75, z, c.slab, true); flat(f, a, b, o + .1, z, z + 1.05, c.rail); if (c.fascia) flat(f, a, b, o + .17, z - .55, z - .2, c.fascia); });
      var w = (b - a - .3) / n, q; for (q = 0; q <= n; q++) bar(f, a + q * w, a + q * w + .3, o - .3, o, 0, top - .4, c.post); bar(f, a - .2, b + .2, -5, o + .6, top - .4, top + .3, c.eave || WHITE, true, ROOF);
      for (q = 0; q < n; q++) [0].concat(fl).forEach(function (z, k) { var m = a + (q + .5) * w + .15; win(f, m - 1, m + 1, z + .15, z + (k ? 3.2 : 3.8), k ? GL[1] : SHOP, -d); if (k) { flat(f, m - 1.7, m - 1.05, -d + .06, z + .15, z + 3.1, c.shut); flat(f, m + 1.05, m + 1.7, -d + .06, z + .15, z + 3.1, c.shut); } }); }
    // --- the recess with the curved turquoise balconies, and its neighbour
    (function () { var a = 64, b = 77.2, d = -6.9; flat(F, a, b, d, 0, 18, ORANGE); side(F, a, d, -2.4, 0, 19, WHITE); [7.3, 12.7].forEach(function (z) { var r = [F.at(a, -3.4), F.at(b - 5, -3.4)].concat([1, 2, 3, 4].map(function (q) { var t = Math.PI / 2 * q / 4; return F.at(b - 5 + 4.6 * Math.sin(t), -3.4 + (1 - Math.cos(t)) * 3.2); })); R.walls(r, z - .7, z, GOLD, 0, 0, true); R.walls(r, z, z + 1.05, TRAIL, 0, 0, true); var full = r.concat([F.at(b, 0), F.at(b, d), F.at(a, d)]); R.cap(full, [], z, TURQ); R.cap(full, [], z - .7, WSH, true); });
      flat(F, a, b, d + .04, .2, 6.2, DARK); [66, 69.6, 73.2].forEach(function (s) { [7.5, 12.9].forEach(function (z) { win(F, s, s + 1.8, z, z + 3.1, GL[1], d); }); }); bar(F, a, b, d, -3, 17.6, 18.5, TURQ, true, ROOF); })();
    gallery(F, 77.2, 90.4, 2, [7.2, 12.7], 18.2, 3, { wall: GOLD, post: TURQ, rail: TRAIL, slab: TURQ, fascia: GOLD, eave: TURQ, shut: TEAL });
    // --- the salmon one, the lavender balconies
    (function () { var a = 90.4, b = 97.6; flat(F, a, b, 0, 0, 17, ORANGE); side(F, a, -5, 0, 0, 17, ORANGE, true); side(F, b, -5, 0, 0, 17, ORANGE); lid(F, a, b, -5, 0, 17, ROOF2); ledge(F, a, b, 0, [[16.3, 17.4, .4, WHITE], [11.4, 11.9, .15, WHITE], [5.7, 6.3, .25, WHITE]]); [91.2, 93.4, 95.6].forEach(function (s) { win(F, s, s + 1.4, 7.2, 10.4); win(F, s, s + 1.4, 12.5, 15.4); }); flat(F, 92.2, 95.8, .05, 0, 4.6, ROSE); win(F, 92.8, 95.2, .1, 4, SHOP, .05); })();
    gallery(F, 97.6, 108, 1.6, [6.8, 12.2], 17, 2, { wall: CREAM2, post: BLUE, rail: LRAIL, slab: WHITE, fascia: LAV, shut: BLUE }, .4);
    /* --- the yellow galleries left and right of the doors: green posts, arched doors, dormers in a slate roof */
    function yellow(a, posts, b, dorm) { var d = -2.1, q; flat(F, a, b, d, 10.4, 16.3, YEL); flat(F, a, b, -1.6, 0, 8.7, BRICK); bar(F, a, b, d, .25, 8.7, 10.4, CREAM2, true); bar(F, a, b, d, .4, 10.1, 10.4, WHITE); flat(F, a, b, .05, 10.4, 11.7, TRAIL); bar(F, a - .1, b + .1, d, .5, 16.2, 17, WSH, true); bar(F, a - .2, b + .2, d, .9, 17, 17.7, WHITE, true); flat(F, a, b, -.05, 15.5, 16.2, TRAIL);
      R.asRoof(function () { var r = [F.at(a, .75), F.at(b, .75), F.at(b, -5), F.at(a, -5)], t = [F.at(a + .9, -1.5), F.at(b - .9, -1.5), F.at(b - .9, -4), F.at(a + .9, -4)]; R.band(r, t, 17.7, 20.4, SLATE); R.cap(t, [], 20.4, ROOF); R.walls(t, 20.4, 20.8, TRAIL, 0); });
      posts.forEach(function (s) { bar(F, s, s + .62, -.6, 0, 10.4, 16.2, TURQ); flat(F, s + .12, s + .5, .02, 10.6, 16, SHUT); bar(F, s - .6, s + 1.2, -1.6, .12, 0, 8.7, CREAM2); [1.8, 3.6, 5.4, 7.2].forEach(function (y) { flat(F, s - .6, s + 1.2, .13, y, y + .09, YEL2); }); });
      for (q = 0; q < posts.length - 1; q++) { var c = (posts[q] + posts[q + 1]) / 2 + .3; win(F, c - 1.25, c + 1.25, 10.5, 13.2, GL[1], d); poly(F, arc(c, 13.2, 1.25, 1.5, 8), d + .03, WHITE); poly(F, arc(c, 13.25, 1.05, 1.25, 8), d + .06, GL[1]); [[-2.25, -1.35], [1.35, 2.25]].forEach(function (r) { flat(F, c + r[0], c + r[1], d + .05, 10.5, 13.2, TURQ); flat(F, c + r[0] + .18, c + r[1] - .18, d + .07, 10.7, 13, WSH); }); win(F, c - 1.3, c + 1.3, 4.9, 6.7, GL[0], -1.6, SHUT); win(F, c - 1.4, c + 1.4, .1, 4.2, SHOP, -1.6); }
      dorm.forEach(function (s) { bar(F, s - .7, s + .7, -3, -.1, 18.1, 20.5, TURQ); flat(F, s - .38, s + .38, -.07, 18.7, 20.2, WHITE); pane(F, s - .28, s + .28, -.05, 18.8, 20.1); bar(F, s - .85, s + .85, -.4, .1, 18, 18.25, WHITE); poly(F, [[s - .85, 20.5], [s + .85, 20.5], [s, 21.8]], 0, WHITE); poly(F, [[s - .42, 20.65], [s + .42, 20.65], [s, 21.35]], .03, DKG); [-.85, .85].forEach(function (r) { var A = F.at(s + r, 0), B = F.at(s, 0), C = F.at(s, -3.2), D = F.at(s + r, -3.2); fp([[A[0], A[1], 20.5], [B[0], B[1], 21.8], [C[0], C[1], 21.8], [D[0], D[1], 20.5]], SLATE, { toward: [0, 0, 1] }); }); }); }
    yellow(108, [108.2, 114.9, 121.5, 127.6], 128.8, [112.1, 118.5, 125]); yellow(156.8, [157, 163.4, 169.9], 171, [160.1, 166.6]);
    // --- the entrance block
    (function () { var G = fc([-11.2, -113], [16.8, -113]), q; [[0, 1.9], [25.1, 28]].forEach(function (p) { bar(G, p[0], p[1], -6, 0, 0, 15.9, CREAM2); for (var y = 0; y < 5; y++) flat(G, p[0], p[1], .015, 2.6 + y * 2.5, 2.7 + y * 2.5, YEL2); }); side(G, 0, -6, 0, 15.8, 20, CREAM2, true); side(G, 28, -6, 0, 15.8, 20, CREAM2);
      flat(G, 1.9, 25.1, -2.5, 0, 15.8, BRICK); side(G, 1.9, -2.5, 0, 0, 15.8, CREAM2); side(G, 25.1, -2.5, 0, 0, 15.8, CREAM2, true); lid(G, 1.9, 25.1, -2.5, 0, 15.8, WSH, true); flat(G, 0, 28, 0, 15.8, 16.3, CREAM2); bar(G, -.2, 28.2, -6, .4, 16.3, 17, WHITE, true); flat(G, 0, 28, .1, 17, 18.2, CREAM2);
      var r0 = [G.at(0, .1), G.at(28, .1), G.at(28, -8), G.at(0, -8)], r1 = [G.at(-1.5, 1.6), G.at(29.5, 1.6), G.at(29.5, -9), G.at(-1.5, -9)]; flare(r0, r1, 18.2, 20.1, GREY); R.walls(r1, 20.1, 20.4, WHITE, 0); R.asRoof(function () { var t = [G.at(.9, -1.2), G.at(27.1, -1.2), G.at(27.1, -7), G.at(.9, -7)]; R.band(r1, t, 20.4, 25.6, SLATE); R.cap(t, [], 25.6, ROOF); R.walls(t, 25.6, 26.4, TRAIL, 0); });
      pane(G, 5.5, 23, -2.4, 4.3, 14, BIG); for (q = 0; q <= 9; q++) flat(G, 5.5 + q * 1.944 - .06, 5.5 + q * 1.944 + .06, -2.35, 4.3, 14, DKG); [6.2, 8.2, 10.1, 12.1].forEach(function (y) { flat(G, 5.5, 23, -2.34, y, y + .1, DKG); }); flat(G, 2.3, 24.7, -.4, 14.2, 15.8, MESH); flat(G, 2.3, 24.7, -.38, 14.2, 14.5, TURQ); [5.6, 11.4, 17.2, 23].forEach(function (s) { flat(G, s - .12, s + .12, -.36, 12.8, 15.8, TURQ); });
      fp([G.at(4, -2.4).concat(4.3), G.at(23.6, -2.4).concat(4.3), G.at(23.6, .2).concat(3), G.at(4, .2).concat(3)], GREEN, { toward: [0, -.4, 1] }); flat(G, 4, 23.6, .2, 2.5, 3, GREEN); for (q = 0; q < 9; q++) pane(G, 5.6 + q * 1.94, 7.4 + q * 1.94, -2.38, .1, 2.9, SHOP); [2.2, 23.4].forEach(function (s) { bar(G, s, s + 1.7, -2.5, -.6, 8.2, 9.6, WHITE, true); flat(G, s, s + 1.7, -.6, 9.6, 10.8, MESH); });
      // the handwritten name on the glass, traced from the photograph (points in its pixels)
      var INK = P('#477f9e'); [[[500, 500], [465, 590], [448, 640], [470, 650]], [[425, 575], [540, 545]], [[548, 510], [503, 645]], [[505, 625], [540, 582], [556, 592], [537, 645], [552, 650]], [[560, 625], [596, 602], [590, 580], [566, 592], [552, 625], [566, 650], [602, 638]],
        [[655, 545], [700, 503], [750, 490], [776, 510], [752, 585], [700, 672], [640, 716], [611, 692], [630, 620], [690, 530], [745, 495]], [[748, 668], [786, 570]], [[766, 622], [805, 580], [828, 584]], [[892, 495], [832, 640], [842, 680], [868, 664]], [[872, 642], [918, 612], [926, 586], [902, 584], [874, 632], [884, 672], [924, 656]],
        [[1002, 590], [966, 590], [940, 636], [950, 667], [980, 642], [1006, 590], [990, 655], [1010, 664]], [[1056, 580], [1026, 664]], [[1032, 640], [1078, 582], [1098, 592], [1076, 655], [1094, 662]], [[1188, 568], [1150, 590], [1164, 628], [1140, 668], [1106, 654]], [[1164, 626], [1230, 618], [1292, 632]]].forEach(function (l) { for (var n = 0; n < l.length - 1; n++) { var A = l[n], B = l[n + 1], h = Math.hypot(B[0] - A[0], B[1] - A[1]), u = (B[0] - A[0]) / h * 8.5, v = (B[1] - A[1]) / h * 8.5;
          poly(G, [[A[0] - u - v, A[1] - v + u], [B[0] + u - v, B[1] + v + u], [B[0] + u + v, B[1] + v - u], [A[0] - u + v, A[1] - v - u]].map(function (t) { return [5.5 + (t[0] - 340) * .01686, 13.8 - (t[1] - 250) * .0168]; }), -2.2, INK); } });
      // the great dormer with its scrolls
      var c = 13.7; bar(G, c - 3.4, c + 3.4, -3, .9, 21.3, 22.4, WHITE, true); bar(G, c - 2.5, c + 2.5, -3, .4, 22.4, 26.6, WHITE); [[-1.9, -.95], [.95, 1.9]].forEach(function (p) { flat(G, c + p[0], c + p[1], .45, 22.6, 25.9, TURQ); flat(G, c + p[0] + .2, c + p[1] - .2, .47, 22.8, 25.7, WSH); }); pane(G, c - .75, c + .75, .46, 22.6, 25.6, GL[0]); poly(G, arc(c, 25.6, .75, .6, 6), .46, GL[0]); [-1, 1].forEach(function (m) { [[2.95, 23.3, .85], [2.75, 25, .6]].forEach(function (p) { poly(G, arc(c + m * p[0], p[1], p[2], p[2], 10, 0, 6), .5, WHITE); poly(G, arc(c + m * p[0], p[1], p[2] * .45, p[2] * .45, 8, 0, 6), .53, WSH); }); var p2 = G.at(c + m * 2.6, .2); R.lathe(p2[0], p2[1], [[.15, 27.3], [.4, 27.8], [.3, 28.2], [.05, 28.4]], 8, WHITE); });
      poly(G, [[c - 3.3, 26.5], [c + 3.3, 26.5], [c + 3.3, 27.2], [c + 1.9, 27.3]].concat(arc(c, 27.2, 1.9, 1, 8).slice(1, -1)).concat([[c - 1.9, 27.3], [c - 3.3, 27.2]]), .8, WHITE); lid(G, c - 3.3, c + 3.3, -3, .8, 27.2, WHITE); lid(G, c - 3.3, c + 3.3, -3, .8, 26.5, WSH, true); side(G, c - 3.3, -3, .8, 26.5, 27.2, WHITE, true); side(G, c + 3.3, -3, .8, 26.5, 27.2, WHITE); })();
    // --- the rose brick one with pink balconies, the gabled one with black shutters, the last yellow one
    gallery(F, 171, 189.4, 1.5, [6.4, 12.1], 17.4, 3, { wall: ROSE, post: ROSE2, rail: RRAIL, slab: PINK, fascia: ROSE2, eave: WHITE, shut: WHITE });
    (function () { var a = 189.4, b = 205.8, c = (a + b) / 2, q; flat(F, a, b, .1, 0, 16.6, GREY); side(F, a, -1.5, .1, 0, 16.6, GREY, true); side(F, b, -3, .1, 0, 16.6, GREY); flat(F, a + 1, b - 1, .15, 6.6, 16, DARK); [a + 2.2, c - 1.7, b - 5.6].forEach(function (s) { win(F, s, s + 3.4, 7, 15.6, GL[1], .15); flat(F, s, s + 3.4, .23, 11.1, 11.5, WHITE); }); ledge(F, a, b, .1, [[16.4, 17.7, .6, WHITE], [5.8, 6.5, .4, WHITE]]); poly(F, [[a - .3, 17.7], [b + .3, 17.7], [c, 22]], .4, GREY); poly(F, [[c - 3, 18.3], [c + 3, 18.3], [c, 20.4]], .43, WSH);
      R.asRoof(function () { [[a - .5, c], [b + .5, c]].forEach(function (r) { var A = F.at(r[0], .7), B = F.at(r[1], .7), C = F.at(r[1], -12), D = F.at(r[0], -12); fp([A.concat(17.6), B.concat(22.2), C.concat(22.2), D.concat(17.6)], GROOF, { toward: [0, 0, 1] }); }); }); poly(fc(F.at(b, -12), F.at(a, -12)), [[0, 16], [b - a, 16], [b - a, 17.6], [(b - a) / 2, 22.2], [0, 17.6]], 0, GREY); for (q = 0; q < 5; q++) win(F, a + .8 + q * 3.05, a + 3.4 + q * 3.05, .2, 4.8, SHOP, .1, GOLD); })();
    (function () { var a = 205.8, b = 213.7, q; flat(F, a, b, 0, 0, 17.4, GOLD); side(F, b, -5, 0, 0, 17.4, GOLD); lid(F, a, b, -5, 0, 17.4, ROOF2); ledge(F, a, b, 0, [[16.4, 17.6, .4, WHITE], [6, 6.6, .3, WHITE], [11.7, 12.2, .2, WHITE]]); [a + 1, a + 4.6].forEach(function (s) { win(F, s, s + 2, 7.4, 10.8); win(F, s, s + 2, 12.9, 15.8); win(F, s - .3, s + 2.4, .2, 4.8, SHOP); }); for (q = 0; q < 6; q++) { win(SE, 8 + q * 8.6, 10 + q * 8.6, 7.4, 10.8); win(SE, 8 + q * 8.6, 10 + q * 8.6, 12.4, 15.2); } bar(SE, 5, 138, 0, .3, 15.4, 16.2, WHITE); })();
    // --- the drive-through roof on the east side
    (function () { var r = [[76.6, -41.8], [99.7, -41.8], [99.7, -15.3], [76.6, -15.3]], u = [[76.4, -42], [99.9, -42], [99.9, -15.1], [76.4, -15.1]]; R.walls(r, 6.9, 9.4, ORANGE, 0); R.cap(r, [], 6.9, WSH, true); R.walls(u, 9, 9.5, WHITE, 0); R.asRoof(function () { var t = [[82, -36], [94, -36], [94, -21], [82, -21]]; R.band(u, t, 9.5, 11.6, SLATE); R.cap(t, [], 11.6, SLATE); }); R.box(75.1, -28.5, 0, 3, 26.5, 9.4, 0, EO); [[78, -40.5], [98.2, -40.5], [78, -16.6], [98.2, -16.6], [98.2, -28.5]].forEach(function (p) { R.box(p[0], p[1], 0, 1.7, 1.7, 6.9, 0, CREAM2); }); })();

    /* the palms and clipped trees on the walk (west half photographed) */
    [[-139, -115.5], [-125.5, -115.5], [-72, -115.5], [-66, -115.5], [-60, -115.5], [-24, -116], [-15, -116.5], [21, -116.5], [30, -116.5]].forEach(function (p) { R.palm(p[0], p[1], { h: 10.5 }); });
    [[-112, -115.6], [-101, -115.6], [-92, -115.6], [-83, -115.6], [-46, -115.6], [-35, -115.6], [40, -116], [52, -116], [64, -116]].forEach(function (p) { R.tree(p[0], p[1], { h: 5 }); });

    var r = R.finish();
    r.masks = [
      [[-140.6, -114.5], [76, -114.5], [77, -56], [100.2, -42.2], [100.2, -15], [77, -15], [77, 27.5], [71.6, 27.5], [71.6, 37], [-62, 37], [-66.2, 48.4], [-66.2, 57.5], [-140.6, 57.5]],
      [[-57.4, 37], [97.7, 37], [97.7, 61.2], [40.9, 61.2], [40.9, 218.5], [16.8, 218.5], [16.8, 61.2], [-57.4, 61.2]]
    ];
    if (/[?&]lmstats=(1|orleans)/.test(location.search)) console.log('LMSTATS L-orleans ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
