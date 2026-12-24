/* Landmark: the Suncoast hotel and casino, Alta Drive at Rampart Boulevard, 89145 (opened September 2000): the ten-floor hotel along the golf course with its gold glass bays and the name, the casino with its two entrance canopies, the round corner hall between two sun towers, the blue dome, the two plain garages.
   Sources, cameras, every figure and its error: models/notes-zip-w30-s.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - After published pictures (for measuring only, not kept in the project), cameras fitted by us: the south front, the east front, the hotel from the golf course (2026: pale walls, dark trim, dark letters).
   - Shown by no picture and drawn plain: the west side, the cinema side of the halls, the garages, the roofs. The pale colours of 2026 are proven on the hotel's north side only and carried over to the rest.
   Metres east (x) and north (y) of the point -115.2918, 36.1690. */
(function () {
'use strict';
VDMModels.define('L-suncoast', {
  name: 'Suncoast Hotel & Casino',
  category: 'Tourism',
  lng: -115.2918, lat: 36.1690,
  clear: 0, rot: 0, drape: false,
  note: 'The hotel, both entrance fronts, the round hall and the dome after published pictures, measured by us, good to about a metre. ' +
    'Assumed: the west and cinema sides, the garages, the roofs, the new pale colours away from the hotel. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9c8', material: { stone: '#a19b90', glass: '#8c7430', coat: .5, light: '#ffdc98' } });
    var G = -2, PI = Math.PI, i, j, P = R.L.paint,
      WALL = P('#a39d92', .03), WALLD = P('#8f897f', .02), TRIM = P('#4d4341', .01), TRIML = P('#6f6560', .02), BASE = P('#5b5353', .01), BASEL = P('#6d6463', .02),
      TILE = P('#573528', 0), TILED = P('#43281e', 0), DK = P('#221f1e', .01), SOF = P('#6c665b', .12, '#ffdca0'), GOLD = P('#8d7633', .3, '#ffd684'), GOLDD = P('#6d5a28', .12, '#ffd684'),
      MUL = P('#4e431f', .02), NAVY = P('#1d2027', 0), UNIT = P('#6e6f6a', .01), DOME = P('#37404c', .02), DOMEL = P('#7d858c', .03),
      GLS = [P('#7f6c34', .13, '#ffd684'), P('#8b773a', .15, '#ffd684'), P('#746230', .11, '#ffd684')], LIT = P('#a88f55', .62, '#ffdc98'),
      RF1 = R.L.roof(.325, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0), RF3 = R.L.roof(.32, 0, 0, 0);

    /* a front: u runs to the viewer's right, n outward */
    function front(ox, oy, dx, dy) { var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.d = [dx, dy, 0]; f.o = [dy, -dx, 0]; return f; }
    function E(x) { return front(x, 0, 0, 1); } function S(y) { return front(0, y, 1, 0); } function N(y) { return front(0, y, -1, 0); } function W(x) { return front(x, 0, 0, -1); }
    function on(f, a, b, z0, z1, n, L) { R.walls([f(a, n), f(b, n)], z0, z1, L, z0, 0, true); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function roofQ(p, L) { R.asRoof(function () { R.facePoly(p, L, { toward: [0, 0, 1] }); }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    // a block standing out of a front, with its sides, top and underside
    function out(f, a, b, z0, z1, n0, n1, L, Tp) { R.walls([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], z0, z1, L, z0, 0, true); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, Tp || L); if (z0 > 1) cap(r, z0, L, true); }
    function rect(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
    // a band running round a ring, standing o out of it
    function cornice(r, z0, z1, o, L) { r = K.orient(r.slice(), true); var q = K.offset(r, -o); R.walls(q, z0, z1, L, z0); R.asRoof(function () { R.band(q, r, z1, z1, L); }); R.cap(q, [r.slice().reverse()], z0, L, true); }
    function block(r, z1, L, Rf, pd) { r = K.orient(r.slice(), true); R.walls(r, G, z1, L, G); var q = K.offset(r, .5); R.asRoof(function () { R.band(r, q, z1, z1, TRIML); }); R.walls(q.slice().reverse(), z1 - pd, z1, WALLD, 0); cap(q, z1 - pd, Rf); }
    // a wall with arched openings: ops = [middle, half width, spring, rise]; top is a height or a function of u; dep: depth of the reveal
    function archWall(f, a, b, z0, top, ops, n, L, dep, RL) { var us = [], t = typeof top === 'function' ? top : function () { return top; }, k, q;
      function hole(u) { for (var m = 0; m < ops.length; m++) { var o = ops[m]; if (u > o[0] - o[1] && u < o[0] + o[1]) return o; } return null; }
      function bot(u, o) { return o ? o[2] + o[3] * Math.sqrt(Math.max(0, 1 - Math.pow((u - o[0]) / o[1], 2))) : z0; }
      us.push(a, b); if (top.at) us.push(top.at); ops.forEach(function (o) { for (q = 0; q <= 8; q++) us.push(o[0] - o[1] * Math.cos(PI * q / 8)); });
      us = us.filter(function (u) { return u >= a - 1e-6 && u <= b + 1e-6; }).sort(function (x, y) { return x - y; });
      for (k = 0; k + 1 < us.length; k++) { var u = us[k], v = us[k + 1]; if (v - u < .004) continue; var o = hole((u + v) / 2), bu = bot(u, o), bv = bot(v, o); poly(f, [[u, bu], [v, bv], [v, t(v)], [u, t(u)]], n, L);
        if (dep && o) quad([[f(u, n), bu], [f(v, n), bv], [f(v, n - dep), bv], [f(u, n - dep), bu]], RL || L, [0, 0, -1]); } }
    // the raised ring round an arch, with its two posts down to zb
    function archTrim(f, c, h, zs, r, w, zb, n, L) { for (var q = 0; q < 8; q++) { var a = PI * q / 8, b = PI * (q + 1) / 8, F = function (g, t) { return [c + (h + g) * Math.cos(t), zs + (r + g) * Math.sin(t)]; }; poly(f, [F(0, a), F(w, a), F(w, b), F(0, b)], n, L); } if (zb < zs) { on(f, c - h - w, c - h, zb, zs, n, L); on(f, c + h, c + h + w, zb, zs, n, L); } }
    // an arched window: gold glass with bars
    function win(f, c, h, zb, zs, r, n) { var p = [[c - h, zb], [c + h, zb]], q; for (q = 0; q <= 8; q++) p.push([c + h * Math.cos(PI * q / 8), zs + r * Math.sin(PI * q / 8)]); poly(f, p, n, GOLD); [-.34, .34].forEach(function (k) { on(f, c + k * h - .07, c + k * h + .07, zb, zs + r * .9, n + .03, MUL); }); on(f, c - h, c + h, zs - .08, zs + .08, n + .03, MUL); if (zs - zb > 3) on(f, c - h, c + h, (zb + zs) / 2 - .07, (zb + zs) / 2 + .07, n + .03, MUL); }
    // tile roof plane with darker courses: a, b the low edge, c, d the high edge
    function tiles(a, b, c, d, m) { roofQ([a, b, c, d], TILE); function mix(p, r, t) { return [[p[0][0] + (r[0][0] - p[0][0]) * t, p[0][1] + (r[0][1] - p[0][1]) * t], p[1] + (r[1] - p[1]) * t + .04]; } for (var q = 0; q < m; q++) { var t = (q + .1) / m, s = t + .28 / m; roofQ([mix(a, d, t), mix(b, c, t), mix(b, c, s), mix(a, d, s)], TILED); } }
    function hip(x0, y0, x1, y1, z, h, m) { var w = x1 - x0, d = y1 - y0, s = Math.min(w, d) / 2, a = w > d ? [x0 + s, (y0 + y1) / 2] : [(x0 + x1) / 2, y0 + s], b = w > d ? [x1 - s, a[1]] : [a[0], y1 - s], A = [[x0, y0], z], B = [[x1, y0], z], C = [[x1, y1], z], D = [[x0, y1], z], p = [a, z + h], q = [b, z + h];
      if (w > d) { tiles(A, B, q, p, m); tiles(B, C, q, q, m); tiles(C, D, p, q, m); tiles(D, A, p, p, m); } else { tiles(A, B, p, p, m); tiles(B, C, q, p, m); tiles(C, D, q, q, m); tiles(D, A, p, q, m); } }
    // corner stones in courses
    function quoin(f, a, b, z0, z1, n) { on(f, a, b, z0, z1, n, TRIML); for (var z = z0 + 1.6; z < z1 - .4; z += 1.6) on(f, a, b, z - .08, z + .08, n + .03, TRIM); }

    /* ---- the name, in the capitals of the new sign: parts in letter heights ---- */
    function word(f, c, zb, w, h, n, L) { var adv = [.64, .84, .88, .8, .84, .88, .64, .78], gap = .07, tot = 7 * gap, x = 0, sx; adv.forEach(function (a) { tot += a; }); sx = w / tot;
      function q(p) { poly(f, p.map(function (e) { return [c - w / 2 + (x + e[0]) * sx, zb + e[1] * h]; }), n, L); }
      function bar(a, b, y0, y1) { q([[a, y0], [b, y0], [b, y1], [a, y1]]); }
      function ring(cx, rx, tl, ts, a0, a1, m) { for (var k = 0; k < m; k++) { var a = a0 + (a1 - a0) * k / m, b = a0 + (a1 - a0) * (k + 1) / m, F = function (t, s) { return [cx + (rx - s * tl) * Math.cos(t), .5 + (.52 - s * ts) * Math.sin(t)]; }; q([F(a, 0), F(b, 0), F(b, 1), F(a, 1)]); } }
      function path(p) { for (var k = 0; k + 1 < p.length; k++) { var a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), X = -dy / l / 2, Y = dx / l / 2, ex = dx / l * .03, ey = dy / l * .03; q([[a[0] - ex + X * a[2], a[1] - ey + Y * a[2]], [a[0] - ex - X * a[2], a[1] - ey - Y * a[2]], [b[0] + ex - X * b[2], b[1] + ey - Y * b[2]], [b[0] + ex + X * b[2], b[1] + ey + Y * b[2]]]); } }
      var SS = [[.55, .7, .1], [.45, .92, .1], [.28, .96, .12], [.12, .84, .18], [.14, .66, .2], [.32, .52, .22], [.5, .37, .2], [.53, .2, .18], [.38, .05, .12], [.2, .05, .1], [.07, .28, .1]];
      [function () { path(SS); }, function () { bar(.1, .3, .28, 1); bar(.62, .72, .28, 1); bar(0, .4, .93, 1); bar(.52, .82, .93, 1); path([[.2, .32, .2], [.27, .1, .15], [.42, .04, .11], [.58, .1, .11], [.67, .32, .1]]); },
        function () { bar(.1, .19, 0, 1); bar(.7, .79, 0, 1); q([[.1, 1], [.34, 1], [.79, 0], [.6, 0]]); bar(0, .3, 0, .07); bar(.59, .88, .93, 1); bar(0, .2, .93, 1); }, function () { ring(.42, .4, .2, .09, .75, 5.53, 10); bar(.66, .73, .66, .98); bar(.66, .73, .04, .3); },
        function () { ring(.42, .41, .2, .09, 0, 2 * PI, 12); }, function () { q([[.1, 0], [.19, 0], [.46, 1], [.4, 1]]); q([[.56, 0], [.79, 0], [.5, 1.02], [.36, 1.02]]); bar(.22, .62, .28, .37); bar(0, .3, 0, .07); bar(.48, .88, 0, .07); },
        function () { path(SS); }, function () { bar(.29, .49, 0, 1); bar(.02, .76, .92, 1); bar(.02, .09, .68, 1); bar(.69, .76, .68, 1); bar(.18, .6, 0, .07); }].forEach(function (g, k) { g(); x += adv[k] + gap; }); }

    /* ================= the casino hall ================= */
    var arcU = [], a; for (i = 0; i <= 8; i++) { a = PI * (1.25 + i / 8); arcU.push([139 + 7.7 * Math.cos(a), -24.5 + 7.7 * Math.sin(a)]); }
    var HALL = [[-16.3, -39.2], [63.8, -39.2], [63.8, -33], [89.8, -33], [89.8, -30], [126, -30]].concat(arcU, [[144.4, .3], [143.5, .3], [143.5, 46], [-.7, 46], [-.7, 70.4], [-19.5, 70.4], [-19.5, 46.7], [-16.3, 46.7]]);
    block(HALL, 17.6, WALL, RF1, 1); cornice(HALL, 17.1, 17.7, .7, TRIML); cornice(HALL, 15.1, 15.5, .35, TRIML);
    // the small square and round marks in the frieze over the round hall
    [98, 108].forEach(function (u) { on(S(-30), u - .5, u + .5, 15.9, 16.8, .06, TRIML); }); for (i = 0; i < 6; i++) { a = PI * (1.35 + i * .16); var fx = front(139 + 7.7 * Math.cos(a), -24.5 + 7.7 * Math.sin(a), -Math.sin(a), Math.cos(a)); on(fx, -.5, .5, 15.85, 16.8, .12, TRIML); }
    // the cinema side: plain, no picture
    var WEST = [[-60.6, -39.6], [-18.7, -39.4], [-16.4, -10.5], [-16.4, 31.8], [-19.6, 31.8], [-19.7, 75], [-59.7, 74.6], [-59.7, 62.5], [-65.5, 49.6], [-65.5, 36.1], [-72.7, 36.1], [-72.2, -.9], [-65.5, -.9], [-62.6, -28.8], [-60.6, -28.8]];
    block(WEST, 14, WALL, RF2, .9); cornice(WEST, 13.5, 14.1, .4, TRIML);
    // the low range with its tile roof along the south
    R.walls([[-73.7, -39.5], [-73.7, -49.5], [20.4, -50], [20.4, -39.5]], G, 9.4, WALL, G, 0, true); on(S(-49.7), -74.2, 20.9, 9.3, 9.9, .5, TRIML); tiles([[-74.2, -50.2], 9.9], [[20.9, -50.6], 9.9], [[20.9, -40], 12.9], [[-74.2, -40], 12.9], 7);
    quad([[[20.6, -50.2], 9.4], [[20.6, -39.8], 9.4], [[20.6, -39.8], 12.7]], WALL, [1, 0, 0]); quad([[[-73.9, -50], 9.4], [[-73.9, -39.8], 9.4], [[-73.9, -39.8], 12.7]], WALL, [-1, 0, 0]);

    /* ---- the towers with the sun picture: S and E stand either side of the round hall, the third west of the south canopy ---- */
    function sunTower(f, a, b, dep, z) { var r = [f(a, -dep), f(b, -dep), f(b, 0), f(a, 0)], c = (a + b) / 2, k; r = K.orient(r, true); R.walls(r, G, z, WALL, G); cap(r, z, RF2); cornice(r, z - .55, z, .7, TRIML); cornice(r, z - 2.9, z - 2.3, .8, TRIML); cornice(r, z - 4.7, z - 4.3, .35, TRIML); cornice(r, G, 2.6, .12, BASEL);
      [-3.3, 0, 3.3].forEach(function (u) { on(f, c + u - .5, c + u + .5, z - 4.05, z - 3.2, .06, TRIML); });
      // the round top
      var h = 2.7, p = [[c - h, z], [c + h, z]]; for (k = 1; k < 10; k++) p.push([c + h * Math.cos(PI * k / 10), z + 1.9 * Math.sin(PI * k / 10)]); poly(f, p, 0, WALL); poly(front(f(0, 0)[0], f(0, 0)[1], -f.d[0], -f.d[1]), p.map(function (e) { return [-e[0], e[1]]; }), 1.2, WALL); archTrim(f, c, h, z, 1.9, .35, z, .1, TRIML); for (k = 0; k < 10; k++) { var t = PI * k / 10, s = PI * (k + 1) / 10; roofQ([[f(c + 3.05 * Math.cos(t), .1), z + 2.25 * Math.sin(t)], [f(c + 3.05 * Math.cos(s), .1), z + 2.25 * Math.sin(s)], [f(c + 3.05 * Math.cos(s), -1.2), z + 2.25 * Math.sin(s)], [f(c + 3.05 * Math.cos(t), -1.2), z + 2.25 * Math.sin(t)]], TRIML); }
      // the tall arched picture: a sun over bands of evening colour
      var hw = 1.6, zs = 12.6; archTrim(f, c, hw, zs, 1.6, .45, 3.4, .1, TRIML); on(f, c - 2.4, c + 2.4, 2.8, 3.4, .25, TRIML);
      ['#46483a', '#54563c', '#6d4a2e', '#7a4526', '#84562e', '#8a6a42'].forEach(function (g, q) { on(f, c - hw, c + hw, 3.4 + q * 1.55, 3.4 + (q + 1) * 1.55, .06, P(g, .02)); }); p = [[c - hw, 12.6], [c + hw, 12.6]]; for (k = 1; k < 8; k++) p.push([c + hw * Math.cos(PI * k / 8), zs + 1.6 * Math.sin(PI * k / 8)]); poly(f, p, .06, P('#8d8064', .02)); p = []; for (k = 0; k < 10; k++) p.push([c + .62 * Math.cos(PI * k / 5), 12.7 + .62 * Math.sin(PI * k / 5)]); poly(f, p, .1, P('#8a4a22', .05)); }
    sunTower(S(-41.8), 117.2, 126.6, 14, 19.9); sunTower(E(155.4), -9.6, .3, 14, 19.9); sunTower(S(-42.2), 26.6, 36, 14, 19.9);

    /* ---- the round hall on the corner: arched windows, half a cone of tile roof ---- */
    (function () { var cx = 139, cy = -24.5, r0 = 13.4, r1 = 7.7, ze = 10, zt = 15.1, A0 = PI * 1.19, A1 = PI * 2.31, n = 28, pts = [], k; for (k = 0; k <= n; k++) { var t = A0 + (A1 - A0) * k / n; pts.push([cx + r0 * Math.cos(t), cy + r0 * Math.sin(t)]); }
      var wall = [[126.6, -36.2]].concat(pts, [[153.9, -9.6]]); R.walls(wall, G, ze, WALL, G, 0, true); var o = [[126.6, -36.7]].concat(pts.map(function (p) { return [cx + (p[0] - cx) * 1.04, cy + (p[1] - cy) * 1.04]; }), [[154.4, -9.6]]); R.walls(o, ze - .7, ze, TRIML, 0, 0, true);
      cap(o.concat([[144.4, -9.6], [144.4, -24], [139, -29.9], [126.6, -29.9]]), ze, RF3);
      for (k = 0; k < n; k++) { var t0 = A0 + (A1 - A0) * k / n, t1 = A0 + (A1 - A0) * (k + 1) / n, Q = function (t, s) { var r = r0 + .3 + (r1 - r0 - .3) * s; return [[cx + r * Math.cos(t), cy + r * Math.sin(t)], ze + .05 + (zt - ze) * s]; }; tiles(Q(t0, 0), Q(t1, 0), Q(t1, 1), Q(t0, 1), 6); }
      for (k = 0; k < 8; k++) { var w = PI * (1.75 + (k - 3.5) * .108), f = front(cx + r0 * Math.cos(w), cy + r0 * Math.sin(w), -Math.sin(w), Math.cos(w)); win(f, 0, 1.25, 1.2, 5.3, 1.25, .04); archTrim(f, 0, 1.4, 5.3, 1.4, .55, 5, .16, TRIML); [-2.05, 2.05].forEach(function (u) { var p = f(u, .25); R.lathe(p[0], p[1], [[.3, G], [.3, 5]], 6, TRIML); }); } })();

    /* ================= the entrance blocks with the balcony: south, east, and the plain twin in the west ================= */
    function entBlock(f, a, b, dep, z) { var r = K.orient([f(a, -dep), f(b, -dep), f(b, 0), f(a, 0)], true), c, x0, x1, y0, y1; R.walls(r, G, z, WALL, G); cornice(r, z - .7, z, .7, TRIML); on(f, a + 2.1, b - 2.1, z - 2.7, z - .9, .1, WALLD); for (c = a + 2.6; c < b - 2.2; c += .9) on(f, c, c + .3, z - 2.5, z - 1, .16, TRIML); on(f, a, b, z - 3, z - 2.7, .2, TRIML); quoin(f, a, a + 2, 2, z - .7, .12); quoin(f, b - 2, b, 2, z - .7, .12); on(f, a, a + 2.1, G, 2.2, .16, BASEL); on(f, b - 2.1, b, G, 2.2, .16, BASEL);
      x0 = Math.min(r[0][0], r[2][0]); x1 = Math.max(r[0][0], r[2][0]); y0 = Math.min(r[0][1], r[2][1]); y1 = Math.max(r[0][1], r[2][1]); hip(x0 - .7, y0 - .7, x1 + .7, y1 + .7, z, 5.2, 7); }
    function balcony(f, a, b, z) { out(f, a, b, z - .7, z, 0, 1.7, TRIML); on(f, a, b, z + 1, z + 1.2, 1.7, TRIML); for (var u = a; u <= b + .01; u += (b - a) / 24) on(f, u - .12, u + .12, z, z + 1, 1.65, TRIML); for (u = a + .5; u < b; u += 1.1) out(f, u, u + .4, z - 1.15, z - .7, 0, 1.2, TRIML); }
    var SB = S(-38.4), EB = E(162.6);
    entBlock(SB, 89.8, 114.4, 19, 17.5); [96.7, 102.1, 107.5].forEach(function (c) { win(SB, c, 1.5, 7.6, 11.2, 1.5, .05); archTrim(SB, c, 1.65, 11.2, 1.65, .7, 11, .2, TRIML); on(SB, c - 1.5, c + 1.5, .2, 5, .05, GOLDD); [-.5, .5].forEach(function (u) { on(SB, c + u - .06, c + u + .06, .2, 5, .09, MUL); }); on(SB, c - 1.5, c + 1.5, 3.2, 3.4, .09, MUL); });
    [94, 99.4, 104.8, 110.2].forEach(function (u) { var p = SB(u, .45); R.lathe(p[0], p[1], [[.4, 7], [.4, 10.9], [.65, 11.1], [.65, 11.4]], 8, TRIML); p = SB(u, 1); R.lathe(p[0], p[1], [[.45, 1.6], [.4, 6.3]], 8, TRIML); out(SB, u - 1.1, u + 1.1, G, 1.7, 0, 1.9, BASEL); }); balcony(SB, 92, 112.2, 7);
    entBlock(EB, 25, 45.6, 20, 17.5); [[29, 1.05], [42, 1.05]].forEach(function (q) { on(EB, q[0] - q[1], q[0] + q[1], 9.9, 13.7, .05, GOLD); on(EB, q[0] - .06, q[0] + .06, 9.9, 13.7, .09, MUL); }); [31.9, 33.1, 34.3, 36.7, 37.9, 39.1].forEach(function (c) { win(EB, c, .45, 9.9, 13.2, .45, .05); });
    [30, 35.4, 40.8].forEach(function (c, k) { win(EB, c, 1.35, .2, 5.4, 1.35, .05); archTrim(EB, c, 1.5, 5.4, 1.5, .8, .2, .2, TRIML); }); balcony(EB, 27, 43.6, 8.9);
    entBlock(S(-38.9), 39.2, 63.8, 19, 17.5);

    /* ================= the south canopy: a gable with three arches on four piers, a long tile roof ================= */
    (function () { var x0 = 61.8, x1 = 91.7, c = 76.75, y0 = -70.1, y1 = -38.4, ze = 9.6, za = 14.4, f = S(y0), b = N(y0 + 3), t = function (u) { return za - .15 - (za - ze) * Math.abs(u - c) / 15; }, ops = [[c, 4.5, 6.6, 4.4], [c - 9.4, 2.7, 6.6, 2.7], [c + 9.4, 2.7, 6.6, 2.7]], tb = function (u) { return t(-u); };
      t.at = c; tb.at = -c; archWall(f, x0, x1, 6.4, t, ops, 0, WALL, 3, SOF); archWall(b, -x1, -x0, 6.4, tb, ops.map(function (o) { return [-o[0], o[1], o[2], o[3]]; }), 0, WALL); ops.forEach(function (o) { archTrim(f, o[0], o[1], o[2], o[3], .5, o[2], .1, TRIML); });
      // the raked edge
      [-1, 1].forEach(function (s) { var e = c + s * 15.6; poly(f, [[c, za + .1], [e, ze - .1], [e, ze - 1], [c, za - .85]], .5, TRIML); quad([[f(c, .5), za - .85], [f(e, .5), ze - 1], [f(e, 0), ze - 1], [f(c, 0), za - .85]], TRIML, [0, 0, -1]); });
      [[x0, 3.4], [c - 6.9 + .55, 2.4], [c + 4.5, 2.4], [x1 - 3.4, 3.4]].forEach(function (p, k) { var a = k === 1 ? c - 6.9 : p[0], w = p[1]; R.box(a + w / 2, y0 + 1.5, G, w, 3, 8.6, 0, WALLD); R.box(a + w / 2, y0 + 1.5, G, w + .5, 3.5, 3.6, 0, BASEL); R.box(a + w / 2, y0 + 1.5, 6.1, w + .4, 3.4, .5, 0, TRIML); });
      // sides: a deep beam on piers
      [[x0, W(x0), -1], [x1, E(x1), 1]].forEach(function (s) { var g = s[1], u0 = s[2] > 0 ? y0 : -y1, u1 = s[2] > 0 ? y1 : -y0; on(g, u0, u1, 6.9, ze - .5, 0, WALL); on(g, u0 - .3, u1, ze - .6, ze, .4, TRIML); for (var u = u0 + 1; u < u1; u += 1.6) on(g, u, u + .5, 7.6, ze - .7, .1, TRIML); R.box(s[0] - s[2] * 1.2, y1 - 1.6, G, 2.4, 2.4, 9, 0, WALLD); R.box(s[0] - s[2] * 1.2, y1 - 1.6, G, 2.8, 2.8, 3.6, 0, BASEL);
        tiles([[s[0] + s[2] * .5, y0 - .5], ze], [[s[0] + s[2] * .5, y1], ze], [[c, y1], za], [[c, y0 - .5], za], 9); });
      cap(rect(x0, y0 + 3, x1, y1), 7.2, SOF, true); quad([[[x0, y1], ze], [[x1, y1], ze], [[c, y1], za]], WALL, [0, 1, 0]);
      // the entrance wall under it
      on(S(-33), 64, 89.8, .1, 6.4, .1, GOLDD); for (i = 0; i < 9; i++) on(S(-33), 64.4 + i * 3.1, 64.7 + i * 3.1, .1, 6.4, .16, TRIM); on(S(-33), 63.8, 89.8, 6.4, 7.2, .2, TRIML); R.glow(c, -54, .3, 15, 16, 0, '#ffd9a0', .16); })();

    /* ================= the east canopy: one tall gabled opening on two piers ================= */
    (function () { var x0 = 143.5, x1 = 166.5, y0 = 7.3, y1 = 22.9, c = 15.1, ze = 12.6, za = 15.2, f = E(x1), h = (y1 - y0) / 2, s;
      function zt(u) { return za - (za - ze) * Math.abs(u - c) / h; }
      poly(f, [[y0, 7.6], [y0 + 2.5, 7.6], [y0 + 2.5, 11.4], [y0, zt(y0)]], 0, WALL); poly(f, [[y1 - 2.5, 7.6], [y1, 7.6], [y1, zt(y1)], [y1 - 2.5, 11.4]], 0, WALL);
      poly(f, [[y0 + 2.5, 11.4], [c, 13.6], [c, za], [y0, ze]], 0, WALL); poly(f, [[c, 13.6], [y1 - 2.5, 11.4], [y1, ze], [c, za]], 0, WALL);
      // the pale moulding round the opening and the raked edge
      [[-1, y0 + 2.5], [1, y1 - 2.5]].forEach(function (q) { s = q[0]; on(f, Math.min(q[1], q[1] + s * .6), Math.max(q[1], q[1] + s * .6), 7.6, 11.4, .12, TRIML); poly(f, [[q[1], 11.4], [c, 13.6], [c, 14.1], [q[1] + s * .6, 11.7]], .12, TRIML);
        var e = c + s * (h + .7); poly(f, [[c, za + .3], [e, ze + .05], [e, ze - .75], [c, za - .5]], .5, TRIML); tiles([f(e, .5), ze + .05], [[x0, e], ze + .05], [[x0, c], za + .3], [f(c, .5), za + .3], 6);
        var g = s < 0 ? S(y0) : N(y1); on(g, s < 0 ? x0 : -x1, s < 0 ? x1 : -x0, 9.6, ze + .05, 0, WALL); on(g, s < 0 ? x0 : -x1, s < 0 ? x1 : -x0, ze - .6, ze + .05, .7, TRIML); on(s < 0 ? N(y0 + .6) : S(y1 - .6), s < 0 ? -x1 : x0, s < 0 ? -x0 : x1, 9.6, 12, 0, WALLD);
        var yy = s < 0 ? y0 + 1.25 : y1 - 1.25; R.box(x1 - 1.25, yy, G, 2.5, 2.5, 9.6, 0, WALLD); R.box(x1 - 1.25, yy, G, 2.9, 2.9, 3.2, 0, BASEL); R.box(x1 - 1.25, yy, 7.4, 3, 3, .5, 0, TRIML); R.box(x0 + 5.5, yy, G, 11, 2.5, 13.6, 0, WALL); });
      quad([[[x0, y0], 11.6], [[x1, y0], 11.6], [[x1, c], 13.7], [[x0, c], 13.7]], SOF, [0, 0, -1]); quad([[[x0, y1], 11.6], [[x1, y1], 11.6], [[x1, c], 13.7], [[x0, c], 13.7]], SOF, [0, 0, -1]);
      var g = E(x0); on(g, 9.8, 20.4, 8.6, 11.6, .1, GOLD); for (i = 0; i < 7; i++) on(g, 9.8 + i * 1.75, 9.95 + i * 1.75, 8.6, 11.6, .14, MUL); on(g, 9.8, 20.4, 4.4, 5.4, 1.2, TRIML); on(g, 9.8, 20.4, .1, 4.2, .1, GOLDD); for (i = 0; i < 5; i++) on(g, 9.8 + i * 2.6, 10.2 + i * 2.6, .1, 4.4, .16, TRIM); ['#7a4526', '#84562e', '#7a4526'].forEach(function (q, k) { on(g, 10.6 + k * 3.5, 13 + k * 3.5, 5.6, 8.3, .12, P(q, .06)); });
      R.glow(155, c, .3, 9, 6, 0, '#ffd9a0', .14); })();
    // between the canopy and the block beside it
    block(rect(143.5, 22.9, 158, 25.2), 14, WALL, RF2, .4);

    /* ================= the dome on the hall roof ================= */
    (function () { var cx = 78.4, cy = -26.6, q = PI / 8; R.lathe(cx, cy, [[7.6, 16.4], [7.6, 18.6], [7.1, 18.8], [6.3, 18.8], [6.3, 18.8], [6.3, 24.6]], 8, WALL, q); R.lathe(cx, cy, [[6.3, 24.5], [7.1, 24.9], [7.1, 25.4], [5.4, 25.4]], 8, TRIML, q);
      for (i = 0; i < 8; i++) { var a = i * PI / 4, f = front(cx + 5.82 * Math.cos(a), cy + 5.82 * Math.sin(a), -Math.sin(a), Math.cos(a)); on(f, -1.2, 1.2, 20, 23.6, .06, DK); on(f, -.2, .2, 20, 23.6, .1, WALL); on(f, -2.35, -1.75, 18.8, 24.5, .2, TRIML); on(f, 1.75, 2.35, 18.8, 24.5, .2, TRIML);
        var d = [[5.5, 25.4], [5.25, 27.4], [4.5, 29.2], [3.3, 30.7], [1.9, 31.7]]; for (j = 0; j < 4; j++) { var Q = function (r, t) { return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }, t0 = a - q, t1 = a + q; roofQ([[Q(d[j][0], t0), d[j][1]], [Q(d[j][0], t1), d[j][1]], [Q(d[j + 1][0], t1), d[j + 1][1]], [Q(d[j + 1][0], t0), d[j + 1][1]]], j & 1 ? DOMEL : DOME);
          var u0 = Q(d[j][0] + .12, t1), u1 = Q(d[j + 1][0] + .12, t1); R.member([u0[0], u0[1], d[j][1]], [u1[0], u1[1], d[j + 1][1]], .4, .35, WALL); }
        if (i % 2 === 0) { var g = front(cx + 5.9 * Math.cos(a), cy + 5.9 * Math.sin(a), -Math.sin(a), Math.cos(a)); archWall(g, -1.9, 1.9, 25.4, function (u) { return 27.6 + 1.9 * Math.sqrt(Math.max(0, 1 - u * u / 3.62)); }, [[0, 1.2, 27.4, 1.2]], 0, WALL, .8, TRIML); win(g, 0, 1.2, 25.5, 27.4, 1.2, -.7); archTrim(g, 0, 1.6, 27.6, 1.6, .35, 27.6, .08, TRIML);
          for (j = 0; j < 6; j++) { var s0 = PI * j / 6, s1 = PI * (j + 1) / 6; roofQ([[g(1.95 * Math.cos(s0), 0), 27.6 + 1.95 * Math.sin(s0)], [g(1.95 * Math.cos(s1), 0), 27.6 + 1.95 * Math.sin(s1)], [g(1.95 * Math.cos(s1), -3), 27.6 + 1.95 * Math.sin(s1)], [g(1.95 * Math.cos(s0), -3), 27.6 + 1.95 * Math.sin(s0)]], WALL); } [-1.9, 1.9].forEach(function (u) { quad([[g(u, 0), 25.4], [g(u, -2), 25.4], [g(u, -2), 27.6], [g(u, 0), 27.6]], WALL, [g.d[0] * u, g.d[1] * u, 0]); }); } }
      R.lathe(cx, cy, [[1.95, 31.5], [1.95, 32.6], [2.2, 32.8], [1.7, 32.9]], 8, WALL, q); R.asRoof(function () { R.lathe(cx, cy, [[1.7, 32.9], [1.3, 33.8], [.5, 34.4], [.1, 35]], 8, DOMEL, q); }); })();

    /* ================= the hotel ================= */
    var HX0 = -.7, HX1 = 162.4, HY0 = 45.8, HY1 = 68.8, Z1 = 16.9, ZM = 33, ZS = 36.6, ZT = 39.4, PX0 = 72.8, PX1 = 88.9, TW = rect(HX0, HY0, HX1, HY1), TB = rect(HX0 - .4, HY0 - .1, HX1 + .4, HY1 + .5);
    R.walls(TB, G, Z1, BASE, G); cornice(TB, Z1 - .5, Z1 + .1, .6, WALL); cornice(TB, 9.4, 10, .5, WALL); cap(TB, Z1, RF2);
    R.walls(K.offset(TW, .5), Z1, ZT, GLS[0], Z1);
    // one bay: pale posts, dark above the middle band, an arched head, floors and bars
    function bay(f, a, b, n) { var c = (a + b) / 2, h = (b - a) / 2 - .6, k, z; for (k = 0; k < 7; k++) { z = Z1 + .1 + k * 3.22; if (k < 6 && R.rand() < .24) { var lu = c - h + 2 * h * Math.floor(R.rand() * 4) / 5; on(f, a + .6, b - .6, z, z + 3.1, n + .05, GLS[k % 3]); on(f, lu, lu + h * .8, z + .2, z + 3, n + .09, LIT); } else on(f, a + .6, b - .6, z, Math.min(z + 3.1, ZT - 1), n + .05, GLS[Math.floor(R.rand() * 2.99)]); } for (z = Z1 + 3.2; z < ZT - 1.6; z += 3.22) on(f, a + .6, b - .6, z - .13, z + .13, n + .14, MUL); for (k = 1; k < 5; k++) { var u = c - h + 2 * h * k / 5; on(f, u - .07, u + .07, Z1, 38, n + .12, MUL); }
      archWall(f, a, b, ZS, ZT, [[c, h, ZS, 1.9]], 0, WALL); archTrim(f, c, h - .05, ZS, 1.85, .32, ZS, .08, TRIM); }
    function post(f, u, w) { out(f, u - w / 2, u + w / 2, Z1, ZM, -.5, .25, WALL); out(f, u - w / 2, u + w / 2, ZM, ZS + .3, -.5, .3, TRIM); }
    var fs = S(HY0), fn = N(HY1), fe = E(HX1), fw = W(HX0), bw = (HX1 - PX1) / 8, bx = (PX0 - HX0) / 8, u;
    for (i = 0; i < 8; i++) { u = PX1 + i * bw; bay(fs, u, u + bw, -.5); bay(fn, -u - bw, -u, -.5); post(fs, u + bw - (i === 7 ? .7 : 0), 1.3); post(fn, -u - bw + (i === 7 ? .7 : 0), 1.3); u = PX0 - i * bx; bay(fs, u - bx, u, -.5); bay(fn, -u, -u + bx, -.5); post(fs, u - bx + (i === 7 ? .7 : 0), 1.3); post(fn, -u + bx - (i === 7 ? .7 : 0), 1.3); }
    var ew = (HY1 - HY0) / 3; for (i = 0; i < 3; i++) { bay(fe, HY0 + i * ew, HY0 + (i + 1) * ew, -.5); bay(fw, -HY1 + i * ew, -HY1 + (i + 1) * ew, -.5); } for (i = 0; i < 4; i++) { u = i * ew + (i === 0 ? .7 : i === 3 ? -.7 : 0); post(fe, HY0 + u, 1.4); post(fw, -HY1 + u, 1.4); }
    cornice(TW, ZM - .3, ZM + .3, .5, TRIM); cornice(TW, ZT, ZT + .6, .8, TRIM);
    // a rim of tile roof, a flat roof behind it with the machines (assumed)
    (function () { var o = K.offset(TW, -.8), q = K.offset(TW, 4.6), z = ZT + .6, k; for (k = 0; k < 4; k++) { var l = (k + 1) % 4; tiles([o[k], z], [o[l], z], [q[l], z + 2.7], [q[k], z + 2.7], 5); } R.walls(q.slice().reverse(), z + 1, z + 2.7, WALLD, 0); cap(q, z + 1, RF1);
      [[14, 57, 6, 5], [34, 58, 9, 5], [55, 56.5, 6, 4], [106, 57.5, 9, 5], [128, 56.5, 6, 5], [146, 58, 7, 4]].forEach(function (b) { R.box(b[0], b[1], z + 1, b[2], b[3], 2, 0, UNIT); }); })();
    // the low floors: on the north a row of dark openings right under the pale cornice and small windows in twos below it (picture of 8 June 2026; where trees hide them, none are drawn), panels and a grille on the east
    for (i = 0; i < 8; i++) [PX1 + (i + .5) * bw, PX0 - (i + .5) * bx].forEach(function (x) { on(fn, -x - 3.8, -x + 3.8, 13.3, 15.5, .56, P('#2b2726', .01)); });
    [7, 5, 4, 3, 1, 0].forEach(function (k) { [-1.05, 1.05].forEach(function (d) { var x = PX1 + (k + .5) * bw + d; on(fn, -x - .75, -x + .75, 10.5, 12.1, .56, DK); }); }); [-2.1, 0, 2.1].forEach(function (d) { var x = PX1 + 2.5 * bw + d; on(fn, -x - .75, -x + .75, 10.5, 12.1, .56, DK); }); [0, 1, 2].forEach(function (k) { [-1.05, 1.05].forEach(function (d) { var x = PX0 - (k + .5) * bx + d; on(fn, -x - .75, -x + .75, 10.5, 12.1, .56, DK); }); });
    [49.3, 57.3, 64.8].forEach(function (y) { on(fe, y - 2.6, y + 2.6, 1.6, 8.8, .45, BASEL); on(fe, y - 2.2, y + 2.2, 2, 8.4, .5, P('#7b736c', .02)); }); on(fe, 53.6, 59.6, 13.2, 15.7, .46, DK);
    // the middle tower with the name, south and north
    (function () { var r = rect(PX0, HY0 - 1, PX1, HY1 + 1), z = 46.2, c = (PX0 + PX1) / 2; R.walls(r, Z1, z, WALL, Z1); cornice(r, z - .5, z + .1, .7, TRIM); cornice(r, 40, 40.5, .3, TRIM); hip(PX0 - .7, HY0 - 1.7, PX1 + .7, HY1 + 1.7, z + .1, 3.2, 5);
      [[S(HY0 - 1), c], [N(HY1 + 1), -c]].forEach(function (q) { var f = q[0], m = q[1], s; for (s = -1; s < 2; s += 2) for (var k = 0; k < 19; k++) { var w = k & 1 ? 1.3 : 1.9, e = m + s * 8.05, zz = Z1 + .2 + k * 1.52; on(f, Math.min(e, e - s * w), Math.max(e, e - s * w), zz, zz + 1.5, .1, TRIM); }
        [[m - 4.6, m + 4.6, 36.6, 37.3], [m - 4.6, m + 4.6, 19.8, 20.5], [m - 4.6, m - 3.9, 20.5, 36.6], [m + 3.9, m + 4.6, 20.5, 36.6]].forEach(function (b) { on(f, b[0], b[1], b[2], b[3], .1, TRIM); }); on(f, m - .6, m + .6, 36.5, 38, .16, TRIM);
        word(f, m, 41.9, 11.9, 2.35, .22, NAVY); });
      // the flag
      R.box(c, 57.3, 49, .3, .3, 16, 0, P('#b8bab8', .02)); var a = E(c + .1), b = W(c + .1), k; [[a, 57.5, 1], [b, -57.5, -1]].forEach(function (q) { for (k = 0; k < 7; k++) { var u0 = q[1], u1 = q[1] + q[2] * 7; on(q[0], Math.min(u0, u1), Math.max(u0, u1), 60.4 + k * .6, 61 + k * .6, q[2] > 0 ? .02 : .02, k & 1 ? P('#a9a7a2', .03) : P('#7a1f22', .02)); } var v = q[1] + q[2] * 2.9; on(q[0], Math.min(q[1], v), Math.max(q[1], v), 62.3, 64.6, .05, P('#1e2740', .02)); }); })();

    /* ================= the garages: plain, that they are garages is our inference from their widths ================= */
    [[[[-169.2, 74.6], [-166.7, -66.3], [-73.7, -68.2], [-74.2, 76]], 3], [[[13.6, -138.9], [47.9, -138.4], [47.9, -129.7], [46.9, -129.7], [46.4, -91.8], [-123.8, -93.2], [-123.3, -149.4], [14.1, -148.5]], 3]].forEach(function (g) { var r = K.orient(g[0].slice(), true), k, n = r.length; R.walls(K.offset(r, 1.3), G, 9.2, P('#2a2725', .03), 0);
      for (k = 0; k <= g[1]; k++) { var z = k * 3.1, a = k ? z - .5 : G, b = z + 1.05; R.walls(r, a, b, WALLD, 0); if (k) R.cap(r, [], a, DK, true); R.asRoof(function () { R.band(r, K.offset(r, .3), b, b, TRIML); }); if (k === g[1]) R.walls(K.offset(r, .3).slice().reverse(), z, b, WALLD, 0); }
      cap(K.offset(r, .3), g[1] * 3.1, R.L.decktop(0)); for (k = 0; k < n; k++) { var p = r[k], q = r[(k + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 12) continue; var f = front(p[0], p[1], (q[0] - p[0]) / l, (q[1] - p[1]) / l), m = Math.round(l / 9), e; for (e = 0; e <= m; e++) { u = Math.min(l - .5, Math.max(.5, l * e / m)); on(f, u - .4, u + .4, 1, 8.9, -.15, WALLD); } } });

    // machines on the hall roof (assumed)
    [[8, -20, 7, 4], [8, 12, 7, 4], [34, 0, 8, 5], [34, 26, 6, 4], [58, 10, 8, 5], [66, 32, 6, 4], [88, 6, 8, 5], [98, 28, 6, 4], [112, 0, 7, 4], [120, 26, 8, 5], [130, 8, 6, 4]].forEach(function (b) { R.box(b[0], b[1], 16.6, b[2], b[3], 1.9, 0, UNIT); }); [[-40, 0], [-40, 30], [-48, 56], [-32, -20]].forEach(function (b) { R.box(b[0], b[1], 13.1, 7, 4, 1.9, 0, UNIT); });

    var res = R.finish();
    // small rings on the middles of the map's own blocks: they go
    res.masks = [[44, 12.5], [21, 11], [-121, 4], [-39.5, -120.3], [-43.4, 17.4], [138.5, 16.4], [76.8, -50.4]].map(function (p) { return [[p[0] - 6, p[1] - 6], [p[0] + 6, p[1] - 6], [p[0] + 6, p[1] + 6], [p[0] - 6, p[1] + 6]]; });
    // none of the map's own trees on the buildings and under the canopies
    res.plants = [[[-75, -52], [22, -52], [22, -44], [59, -44], [59, -73], [95, -73], [95, -42], [129, -45], [145, -41], [157, -26], [158, -11], [169, 4], [169, 72], [-75, 78]], [[-171, 76], [-168.5, -68], [-72, -70], [-72, 78]], [[-126, -91], [-126, -151.5], [16, -150.5], [50, -140.5], [50, -90]]];
    return res;
  }
});
})();
