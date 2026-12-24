/* Landmark: Harry Reid International Airport, the D gates with the ramp control tower. Not a project: no dot, no card. Terminal 3 is its own file.
   Sources, every figure and its error: models/notes-zip-w28-d.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Which wing carries which raised roof, where the bridges and the planes stand: after one licensed aerial of 25 May 2015.
   - Fronts, windows, roofs and the tower: after five builders' photographs of 2005 and about 2008, cameras fitted by us. Places to about 1 to 3 m, heights to about 1 m; the tower to about 1 m.
   - Tower 48 m: its engineers' own page.
   - Assumed: walls no picture shows (the same windows go on), which panes are lit, the bridges' exact form, and that the planes stand where one day's picture shows them.
   Places are written in meters from longitude -115.1375, latitude 36.0838; heights as our map counts them, turned into heights above the ground here by Z. */
(function () {
'use strict';
VDMModels.define('L-airport-d-gates', {
  name: 'Harry Reid International Airport, D gates',
  category: 'Tourism',
  lng: -115.137678, lat: 36.081773,
  clear: 0, rot: 0,
  note: 'The four D gates wings, their hub and the 48 m ramp control tower, after an aerial of 2015 and builders\' photographs of 2005 to about 2008, measured by us: places good to about 1 to 3 m, heights to about 1 m. ' +
    'Assumed: fronts no picture shows. The plain planes are only there to give life and scale. Outline is open map data.',
  build: function (K, info) {
    var OX = -16, OY = -225, i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#7f8482', glass: '#26363a', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, WALL = P('#7b807f', .02), WALL2 = P('#5f6c78', .02), LINE = P('#5f6465', .01), COPE = P('#8b8e8c', .02), PANE = P('#24383a', .02), PANE2 = P('#2c4445', .02), LIT = P('#a3937a', .3, '#ffe6c4'), BAR = P('#8f9391', .02),
      LOUV = P('#5a5f60', .01), DARK = P('#1f2224', .01), SOFF = P('#4d5152', .01), COL = P('#6d7172', .02), MASON = P('#6e6a62', .02), EDGE = P('#6c7173', .02), BLADE = P('#666d74', .02), BLUE = P('#34556e', .02), CLAD = P('#7e8385', .02), GREEN = P('#253b37', .02), GRID = P('#46605a', .02),
      TEAL = P('#4a7f7c', .02), WHITE = P('#9a9a94', .02), TUBE = P('#92928c', .02), TUBE2 = P('#7f817e', .02), ROOF = R.L.roof(.27, 0, 1, 1), ROOF2 = P('#5f656b', .02), CREAM = P('#87857d', .02);
    function T(p) { return [p[0] - OX, p[1] - OY]; }
    function Z(h) { return h + 1.4; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward (meters of this model)
    function F(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function face(pts, L, to) { R.facePoly(pts.map(function (p) { return [[p[0], p[1]], p[2]]; }), L, { toward: to }); }
    function top(pts, L) { R.asRoof(function () { face(pts, L, [0, 0, 1]); }); }
    function sheet(r, z, L) { K.triangulate(r, []).forEach(function (t) { top(t.map(function (p) { return [p[0], p[1], z]; }), L); }); }
    // a slanting line on a front
    function stroke(f, u0, z0, u1, z1, w, n, L) { var l = Math.hypot(u1 - u0, z1 - z0), a = (u1 - u0) / l * w / 2, b = (z1 - z0) / l * w / 2; face([[u0 + b, z0 - a], [u1 + b, z1 - a], [u1 - b, z1 + a], [u0 - b, z0 + a]].map(function (p) { var q = f(p[0], n); return [q[0], q[1], p[1]]; }), L, f.o); }
    // a solid between a ring below and a ring above
    function loft(a, b, z0, z1, L) { var c = [0, 0], k; a.forEach(function (p) { c[0] += p[0] / a.length; c[1] += p[1] / a.length; }); for (k = 0; k < a.length; k++) { var q = (k + 1) % a.length, f = F(a[k], a[q]); face([[a[k][0], a[k][1], z0], [a[q][0], a[q][1], z0], [b[q][0], b[q][1], z1], [b[k][0], b[k][1], z1]], L, f.o); } }
    function block(a, z0, z1, L, Tp) { var r = ring(a); R.walls(r, z0, z1, L, 0); sheet(r, z1, Tp || ROOF); return r; }

    /* the low building: one outline for the hub and the four wings */
    var U = [[70.2, -287.6], [85.2, -302.5], [82.8, -304.9], [126.7, -348.2], [129.1, -345.8], [181.2, -398.2], [188.4, -394.9], [197.6, -387.7], [206.2, -377.1], [209.1, -370.8], [156.1, -318.4], [158.5, -315.5], [115.6, -272.6], [113.2, -274.6], [84.2, -244.7], [89.5, -238.5], [93.4, -227.4], [93.4, -221.1], [91.9, -215.4], [87.6, -207.2], [84.7, -204.3],
      [151.3, -136], [185, -136], [188.4, -126.3], [187.9, -112.9], [183.1, -98.4], [178.7, -92.2], [172, -84.5], [165.2, -78.7], [156.1, -74.4], [148.4, -72], [132.9, -71], [122.8, -72.9], [122.8, -107.1], [45.6, -184.6], [43.7, -181.7], [4.6, -181.2], [-4, -175], [-8.4, -173], [-9.3, -165.3], [-24.3, -165.3], [-24.8, -173], [-28.6, -175], [-36.8, -181.2], [-78.3, -180.2], [-80.2, -184.1],
      [-143.4, -120.6], [-143.4, -85.9], [-157.4, -84], [-166.6, -84.5], [-176.2, -87.8], [-185.8, -92.7], [-193.6, -98.9], [-198.9, -105.2], [-203.2, -111.9], [-207.1, -122], [-208.5, -135.5], [-206.6, -149.9], [-172.3, -149.4], [-116.9, -204.8], [-120.3, -208.2], [-122.7, -212.5], [-126, -223.1], [-125.6, -228.4], [-123.2, -236.5], [-119.3, -242.3], [-116.4, -245.2],
      [-146.3, -275], [-148.7, -272.6], [-165.6, -290], [-169.9, -292.9], [-192.1, -316.4], [-189.7, -318.8], [-241.3, -370.8], [-236, -380], [-227.3, -390.1], [-223.5, -393.4], [-213.3, -399.2], [-161.3, -346.3], [-158.8, -348.7], [-142.4, -332.8], [-136.2, -328], [-131.4, -321.2], [-115.9, -304.9], [-117.8, -302.5], [-70.6, -255.3], [-64.3, -259.2], [-51.3, -265.9], [-38.8, -269.8], [-30.6, -270.2], [-31.5, -279.9], [-0.2, -280.8], [-0.7, -269.3], [8, -267.8], [15.7, -264.9], [37.4, -254.8]];
    var u = U.map(T), N = u.length, FOOT = Z(1.7), PAR = Z(8.7), W0 = Z(3.1), W1 = Z(6.2);
    function idx(x, y) { var b = 0, d = 1e9, k; for (k = 0; k < N; k++) { var e = Math.hypot(U[k][0] - x, U[k][1] - y); if (e < d) { d = e; b = k; } } return b; }
    R.walls(u, FOOT, PAR, WALL, 0); R.cap(u, [], FOOT, SOFF, true);
    var inn = K.offset(u, .5); R.asRoof(function () { R.band(u, inn, PAR, PAR, COPE); }); sheet(inn, PAR - .06, ROOF);
    // a group of panes in three rows, with its bars; m panes wide
    function panes(f, a, b, z0, z1, m, n, rows) { var k; on(f, a, b, z0, z1, n, R.rand() < .5 ? PANE : PANE2); if (R.rand() < .2) { k = Math.floor(R.rand() * m); on(f, a + (b - a) * k / m, a + (b - a) * (k + 1) / m, z0, z0 + (z1 - z0) / rows, n + .03, LIT); }
      for (k = 1; k < m; k++) { var x = a + (b - a) * k / m; on(f, x - .06, x + .06, z0, z1, n + .06, BAR); } for (k = 1; k < rows; k++) { var z = z0 + (z1 - z0) * k / rows; on(f, a, b, z - .05, z + .05, n + .07, BAR); } }
    var NWa = idx(-80.2, -184.1), NWb = idx(-116.9, -204.8), H1 = idx(45.6, -184.6), H3 = idx(-70.6, -255.3), HE = N - 1, NEW = idx(122.8, -72.9), gate = 0;
    for (i = 0; i < N; i++) (function (k) {
      var a = u[k], b = u[(k + 1) % N], f = F(a, b), l = f.L, q, hub = (k >= H1 && k < NWa) || (k >= H3 && k < HE), nw = k >= NWa && k < NWb;
      if (l < 1) return;
      if (!hub && l > 8) on(f, 0, l, Z(7.12), Z(7.2), .04, LINE);
      // under the wings: solid ground floor in the north-west and on the hub's north side, elsewhere an open space with columns
      if (nw) on(f, 0, l, -1.5, FOOT, -.15, MASON);
      else if (k >= H1 && k < NWa) on(f, 0, l, -1.5, FOOT, -.04, WALL);
      else { var pr = u[(k - 1 + N) % N], nx = u[(k + 2) % N], c0 = (a[0] - pr[0]) * (b[1] - a[1]) - (a[1] - pr[1]) * (b[0] - a[0]), c1 = (b[0] - a[0]) * (nx[1] - b[1]) - (b[1] - a[1]) * (nx[0] - b[0]); c0 /= l * (Math.hypot(a[0] - pr[0], a[1] - pr[1]) || 1); c1 /= l * (Math.hypot(nx[0] - b[0], nx[1] - b[1]) || 1); c0 = c0 < 0 ? -3 : c0 > .5 ? 3 : 0; c1 = c1 < 0 ? 3 : c1 > .5 ? -3 : 0; if (l + c1 - c0 > .5) on(f, c0, l + c1, -1.5, FOOT, -3, DARK);
        if (l > 6) for (q = 0; q < Math.round(l / 12); q++) { var x = (q + 1) * l / Math.round(l / 12) - .5; R.walls([f(x - .5, -.9), f(x, -.3), f(x + .5, -.9)], -1.5, FOOT, COL, 0, 0, true); } }
      if (hub || k === NEW || l < 5.5) return;
      var g = Math.max(1, Math.round(l / 10.8)), w = l / g;
      // the pieces beside the hub are a darker blue-gray and closed
      for (q = 0; q < g; q++) { var s = q * w + .5, e = (q + 1) * w - .5, near = Math.hypot(f((s + e) / 2, 0)[0] - 1, (f((s + e) / 2, 0)[1] - 3) * 1.6) < 102;
        if (near && l > 40) { on(f, s - .5, e + .5, FOOT + .02, PAR - .02, .05, WALL2); if (gate % 2) on(f, s + 1, e - 1, Z(5.2), Z(6.2), .1, LOUV); } else { panes(f, s, e, W0, W1, Math.max(2, Math.round((e - s) / 2.4)), .06, 3); if (gate % 3 === 1) on(f, s, e, Z(6.4), Z(7), .06, LOUV); } gate++; }
    })(i);
    // the north-east wing's flat west front, as in its picture, with its stair
    (function () { var f = F(T([122.8, -72.9]), T([122.8, -107.1])); panes(f, 2.7, 11, W0, W1, 4, .06, 3); panes(f, 11.9, 23.1, W0, W1, 5, .06, 3); panes(f, 24.1, 32.6, W0, W1, 4, .06, 3); stair(f, 26); })();
    function stair(f, x) { var A = f(x, 0), B = f(x, 2), C = f(x, 8), z = W0 - .1; R.member([A[0], A[1], z], [B[0], B[1], z], 2.4, .2, WHITE); R.member([B[0], B[1], z], [C[0], C[1], .1], 1.8, .25, WHITE); [-1, 1].forEach(function (s) { var p = f(x + s, 2), q = f(x + s, 8); face([[p[0], p[1], z], [q[0], q[1], .1], [q[0], q[1], 1.2], [p[0], p[1], z + 1.1]], WHITE, [f.o[1] * s, -f.o[0] * s, 0]); }); }
    stair(F(T([-116.4, -245.2]), T([-146.3, -275])), 38); stair(F(T([-207.1, -122]), T([-208.5, -135.5])), 12);

    /* the hub's fronts */
    (function () {
      var f = F(T([-36.8, -181.2]), T([-78.3, -180.2])), m = F(T([43.7, -181.7]), T([4.6, -181.2]));
      [[3.1, 7.9, 1], [9.55, 14.1, 1], [18.35, 20.7, 0], [22.2, 24.5, 0], [28.9, 33.6, 0], [35.2, 39.9, 0]].forEach(function (w) { if (w[2]) panes(f, w[0], w[1], Z(2.1), Z(5.45), 2, .06, 3); else on(f, w[0], w[1], Z(2.1), Z(5.45), .06, LOUV); if (w[1] < 38) on(m, 39.1 - w[1], 39.1 - w[0], Z(2.1), Z(5.45), .06, w[2] ? PANE : LOUV); });
      [[f, 2, 39.5], [m, 1, 37]].forEach(function (c) { var g = c[0], A = [g(c[1], 0), g(c[2], 0), g(c[2], 3), g(c[1], 3)]; R.walls(K.orient(A, true), Z(1.75), Z(2), WHITE, 0); sheet(K.orient(A, true), Z(2), WHITE); });
      // the south fronts either side of the glass hall: windows and white V struts
      var j = idx(-0.7, -269.3); [[j, 1], [j + 1, 1], [j + 2, 3], [H3, 1], [H3 + 1, 2], [H3 + 2, 2]].forEach(function (e) { var s = F(u[e[0]], u[(e[0] + 1) % N]), l = e[0] === j + 2 ? 17 : s.L, k; for (k = 0; k < e[1]; k++) { var a = l * k / e[1] + .5, b = l * (k + 1) / e[1] - .5, c = b + .5; panes(s, a, b, Z(2.8), Z(5.1), 3, .06, 2); if (c < s.L - .3) { stroke(s, c, Z(4.9), c - .75, Z(7), .16, .5, WHITE); stroke(s, c, Z(4.9), c + .75, Z(7), .16, .5, WHITE); on(s, c - .1, c + .1, Z(1.7), Z(4.9), .3, WHITE); } } });
      // curved wall beside the north nose
      strip([[-24.8, -173], [-28.6, -175], [-36.8, -181.2]].map(T), PAR - .2, Z(10.5), WALL); strip([[4.6, -181.2], [-4, -175], [-8.4, -173]].map(T), PAR - .2, Z(10.5), WALL);
      top([[-24.8, -173], [-28.6, -175], [-36.8, -181.2], [-25.2, -181.2]].map(function (p) { p = T(p); return [p[0], p[1], Z(10.5)]; }), ROOF); top([[-8, -181.2], [4.6, -181.2], [-4, -175], [-8.4, -173]].map(function (p) { p = T(p); return [p[0], p[1], Z(10.5)]; }), ROOF);
    })();
    // the second step of the hub, a dark strip below it, and the two raised roofs with their glass
    [[[-82, -231], [-60, -243.5], [-31, -254.5], [-26, -187], [-64, -187], [-78, -205]], [[-2.5, -255.8], [22, -246.8], [48.8, -229.1], [44.2, -198.4], [34.7, -187], [-6, -187]]].forEach(function (a) { var r = ring(a); R.walls(K.offset(r, .5), PAR - .5, Z(9.7), LOUV, 0); R.cap(r, [], Z(9.7), SOFF, true); R.walls(r, Z(9.7), Z(11.5), WALL, 0); sheet(r, Z(11.5), ROOF); });
    [[[-68.9, -237.4], [-67.7, -221.6], [-58.3, -215], [-29, -228.5], [-30, -252.5], [-52.2, -244.1]], [[-3.6, -228.8], [23.3, -213.2], [35.3, -225.9], [16.9, -241.7], [-2.7, -253.2]]].forEach(function (a) { var r = ring(a), o = K.offset(r, 1.1); R.walls(o, Z(11.5), Z(12.8), WALL2, 0); R.walls(o, Z(12.8), Z(13.7), PANE2, 0); veeing(o, Z(12.8), Z(13.7), 5.5); R.cap(r, [], Z(13.7), SOFF, true); R.walls(r, Z(13.7), Z(14.4), EDGE, 0); sheet(r, Z(14.4), ROOF2); });
    [[[-63.3, -186], [-51.6, -186], [-51.1, -197.6], [-62.6, -198]], [[17, -186], [28, -186], [28.6, -196.1], [17.4, -195.8]]].forEach(function (a) { block(a, Z(11.4), Z(13.6), WALL); });
    // small white V dividers along a strip of glass
    function veeing(r, z0, z1, d) { var k; for (k = 0; k < r.length; k++) { var f = F(r[k], r[(k + 1) % r.length]), n = Math.max(1, Math.round(f.L / d)), q; for (q = 0; q < n; q++) { var x = (q + .5) * f.L / n; stroke(f, x, z0, x - .5, z1, .14, .08, WHITE); stroke(f, x, z0, x + .5, z1, .14, .08, WHITE); } } }

    /* the glass hall between them: its roof climbs toward the south */
    (function () {
      var Y = [-164, -173, -188, -213, -230, -250, -270, -281.5], E = [15, 16, 17.6, 19, 19.7, 20, 19.7, 19.3], q, k;
      function e(y) { var n; for (n = 1; n < 7; n++) if (y >= Y[n]) break; var t = (y - Y[n - 1]) / (Y[n] - Y[n - 1]); return E[n - 1] + (E[n] - E[n - 1]) * t; }
      function wx(y) { return -24.3 - 7.2 * (-165.3 - y) / 115; } function ex(y) { return -8.9 + 8.6 * (-165.3 - y) / 115; }
      function pt(s, t, d) { var y = -163.5 - 118.3 * s, a = wx(y) - .6, b = ex(y) + .6, p = T([a + (b - a) * t, y]); return [p[0], p[1], Z(e(y) + 3.6 * t * (1 - t)) - d]; }
      R.surface(function (s, t) { return pt(s, t, 0); }, 11, 4, ROOF2, { roof: true });
      [0, 1].forEach(function (t) { var sd = t ? 1 : -1, w = t ? ex : wx; for (q = 0; q < 11; q++) { var a = pt(q / 11, t, 0), b = pt((q + 1) / 11, t, 0), y0 = -164.5 - 116 * q / 11, y1 = -164.5 - 116 * (q + 1) / 11, c = T([w(y0), y0]), d = T([w(y1), y1]), h0 = Z(e(y0)), h1 = Z(e(y1)), to = [sd, 0, 0];
          face([[a[0], a[1], a[2] - .5], [b[0], b[1], b[2] - .5], b, a], EDGE, to);
          face([[c[0], c[1], h0 - 1.7], [d[0], d[1], h1 - 1.7], [d[0], d[1], h1 - .3], [c[0], c[1], h0 - .3]], PANE2, to);
          face([[c[0], c[1], q > 8 ? Z(2.4) : PAR - .5], [d[0], d[1], q > 8 ? Z(2.4) : PAR - .5], [d[0], d[1], h1 - 1.7], [c[0], c[1], h0 - 1.7]], q ? WALL : GREEN, to);
          // the zigzag of blue-green trusses in the strip of glass
          var g = F(sd > 0 ? d : c, sd > 0 ? c : d), z = function (v) { return sd > 0 ? h1 + (h0 - h1) * v / g.L : h0 + (h1 - h0) * v / g.L; }, m = g.L, v0 = 0; stroke(g, v0, z(v0) - 1.6, v0 + m / 2, z(v0 + m / 2) - .5, .16, .08, TEAL); stroke(g, v0 + m / 2, z(v0 + m / 2) - .5, v0 + m, z(v0 + m) - 1.6, .16, .08, TEAL); } });
      // the big glass front toward the south, and the glass nose toward the north; b: how many bays, n: how many rows
      [[[-31.55, -280.9], [-0.25, -280.9], 2.4, 19.3, 9, 14], [[-9.3, -165], [-24.3, -165], 2.4, 15.1, 5, 9]].forEach(function (w) { var f = F(T(w[0]), T(w[1])), l = f.L, z0 = Z(w[2]), hi = function (x) { return Z(w[3] + 3.6 * x / l * (1 - x / l)) - .15; }, p = [], x;
        p.push([f(0, .1), z0]); p.push([f(l, .1), z0]); for (q = 8; q >= 0; q--) p.push([f(l * q / 8, .1), hi(l * q / 8)]); R.facePoly(p, GREEN, { toward: f.o });
        for (q = 0; q <= w[4]; q++) { x = l * q / w[4]; on(f, Math.max(0, x - .09), Math.min(l, x + .09), z0, hi(x), .2, GRID); } for (q = 1; q < w[5]; q++) { var z = z0 + (hi(l / 2) - z0) * q / w[5], m = z > hi(0) ? l * .25 : 0; on(f, m, l - m, z - .05, z + .05, .17, GRID); }
        on(f, 0, l, z0 - .6, z0, .15, EDGE);
        // the curved roof edge above the glass
        for (q = 0; q < 8; q++) { var a = f(l * q / 8 - (q ? 0 : .6), .75), b = f(l * (q + 1) / 8 + (q === 7 ? .6 : 0), .75), h0 = hi(l * q / 8), h1 = hi(l * (q + 1) / 8); face([[a[0], a[1], h0 - .3], [b[0], b[1], h1 - .3], [b[0], b[1], h1 + .2], [a[0], a[1], h0 + .2]], EDGE, f.o); } });
      var fl = ring([[-31.5, -281], [-.2, -281], [-.7, -269.3], [-30.6, -270.2]]); R.cap(fl, [], Z(1.8), SOFF, true); [-29, -19.5, -12, -2.7].forEach(function (x) { var p = T([x, -279.5]); R.member([p[0], p[1], -1.5], [p[0], p[1], Z(1.8)], .7, .7, COL); });
    })();

    /* the raised boxes of the wings: a metal wall, a strip of glass with small V dividers, a roof with a slight bow along its length */
    function bow(a, zg, h) { var r = a.map(T), c = [0, 0], k; r.forEach(function (p) { c[0] += p[0] / 4; c[1] += p[1] / 4; });
      var o = K.orient(r.slice(), true), n = K.offset(o, 1.1), zt = zg + h; R.walls(n, PAR - .5, zg, WALL, 0); R.walls(n, zg, zt, PANE2, 0); veeing(n, zg, zt, 8); R.cap(o, [], zt, SOFF, true);
      function f(s, t, d) { var p = [0, 1].map(function (m) { return (r[0][m] * (1 - s) + r[1][m] * s) * (1 - t) + (r[3][m] * (1 - s) + r[2][m] * s) * t; }); return [p[0], p[1], zt + .55 + 4.4 * s * (1 - s) - d]; }
      R.surface(function (s, t) { return f(s, t, 0); }, 6, 1, ROOF2, { roof: true, from: [c[0], c[1], 0] });
      [0, 1].forEach(function (t) { var to = [f(.5, t, 0)[0] - c[0], f(.5, t, 0)[1] - c[1], 0]; for (k = 0; k < 6; k++) { var A = f(k / 6, t, 0), B = f((k + 1) / 6, t, 0); face([[A[0], A[1], zt - .02], [B[0], B[1], zt - .02], B, A], EDGE, to); } });
      [0, 1].forEach(function (s) { var A = f(s, 0, 0), B = f(s, 1, 0); face([[A[0], A[1], zt - .02], [B[0], B[1], zt - .02], B, A], EDGE, [f(s, .5, 0)[0] - c[0], f(s, .5, 0)[1] - c[1], 0]); }); }
    // corners: one long side first, then back along the other
    bow([[-139.7, -166], [-114.5, -202.2], [-98.9, -184], [-127.6, -155.3]], Z(11.2), 1.1);
    bow([[66.4, -182.9], [93.6, -154.5], [106.8, -171.4], [81.9, -201.3]], Z(11.2), 1.1);
    bow([[57.9, -260.3], [92.6, -305.6], [107.1, -285.7], [71.3, -249.5]], Z(11.2), 1.1);
    bow([[134.8, -338.2], [170.6, -382.3], [184.4, -360.6], [145, -325.7]], Z(11.2), 1.1);
    bow([[-216.9, -364], [-182.1, -317], [-166.8, -335.2], [-204.3, -378]], Z(10.4), 1.1);
    bow([[-128.8, -294.2], [-90.8, -257.4], [-104.1, -240.9], [-143, -279]], Z(10.4), 1.1);
    // the small white cones on three wings
    [[120.7, -138.2], [121.1, -310.7], [-145.4, -148.8]].forEach(function (p) { p = T(p); R.lathe(p[0], p[1], [[3.4, PAR - .5], [.1, Z(11.2)]], 8, WHITE); });

    /* the round one, south-west: it leans outward as it climbs */
    (function () { var c = T([-154, -307]), n = 48, k, A = (119 - 15) * Math.PI / 180;
      function pt(q, r, z) { var a = A + q / n * 2 * Math.PI; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), z]; }
      function belt(r0, z0, r1, z1, L, m) { R.lathe(c[0], c[1], [[r0, Z(z0)], [r1, Z(z1)]], m || n, L, A); }
      belt(20.9, 8.2, 20.9, 9.6, WALL, 24); belt(21.1, 9.6, 22.3, 11.4, WALL); belt(22.1, 11.4, 23, 15, PANE2); belt(23, 15, 23.7, 17.3, WALL); R.asRoof(function () { belt(23.7, 17.3, 23, 17.3, COPE); }); sheet(K.circle(c[0], c[1], 23, n), Z(16.9), ROOF);
      for (k = 0; k < n; k++) { var a = pt(k, 22.3, Z(11.4)), b = pt(k, 23.15, Z(15)), w = k % 4 ? .0045 * n / 6.283 : .02 * n / 6.283, o = [a[0] - c[0], a[1] - c[1], 0]; face([pt(k - w, 22.25, Z(11.4)), pt(k + w, 22.25, Z(11.4)), pt(k + w, 23.15, Z(15)), pt(k - w, 23.15, Z(15))], k % 4 ? BAR : WALL, o); }
      for (k = 0; k < n; k++) { var q = pt(k + .5, 1, 0), t = [q[0] - c[0], q[1] - c[1], 0]; if (k % 2 === 0) { top([pt(k, 22.6, Z(13.6)), pt(k, 23.9, Z(13.6)), pt(k + 2, 23.9, Z(13.6)), pt(k + 2, 22.6, Z(13.6))], WHITE); face([pt(k, 23.9, Z(13.5)), pt(k + 2, 23.9, Z(13.5)), pt(k + 2, 23.9, Z(13.6)), pt(k, 23.9, Z(13.6))], WHITE, t); } }
      block([[-151, -311], [-146, -311], [-146, -307], [-151, -307]], Z(16.8), Z(18.2), TUBE2); block([[-161, -303], [-158, -303], [-158, -300.5], [-161, -300.5]], Z(16.8), Z(18), TUBE2);
    })();

    /* the slanted ones, north-east: a fan of six blades, low where they meet, high and hooked like a ship's bow at the outer end */
    (function () {
      // each blade: outer end left and right, inner end right and left (seen looking outward)
      var B = [[[135.9, -82, 17.2], [146, -81, 15.2], [141.2, -121, 12], [136, -119, 12.4]], [[148.6, -80.5, 17.2], [156, -83, 15.5], [143.8, -123, 11.7], [141.4, -121.1, 12]], [[159, -81.5, 17], [166, -87, 15.5], [146.2, -125.3, 11.4], [144, -123.2, 11.7]], [[169.5, -86.5, 16.8], [175.2, -94, 15.5], [148, -127.6, 11.1], [146.3, -125.4, 11.4]], [[177.8, -97, 16.6], [180.3, -107, 15.4], [149.2, -129.6, 10.8], [148.1, -127.7, 11.1]], [[180.4, -109, 17], [178, -120.3, 16.6], [150.3, -131.6, 10.4], [149.2, -129.7, 10.8]]],
        V = B.map(function (b) { return b.map(function (q) { var t = T(q); return [t[0], t[1], Z(q[2])]; }); }), HK = [[0, 1], [.12, .62], [.38, .24], [.66, 0], [1, 0]];
      // height of the roof over a point, null outside
      function zt(p) { var k, j; for (k = 0; k < 6; k++) for (j = 1; j < 3; j++) { var a = V[k][0], b = V[k][j], c = V[k][j + 1], d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), s = ((p[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (p[1] - a[1])) / d, t = ((b[0] - a[0]) * (p[1] - a[1]) - (p[0] - a[0]) * (b[1] - a[1])) / d; if (s > -.02 && t > -.02 && s + t < 1.02) return a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2]); } return null; }
      function low(q, d) { return [q[0], q[1], q[2] - d]; }
      V.forEach(function (p, k) { [[0, 1, 2], [0, 2, 3]].forEach(function (t) { top(t.map(function (j) { return p[j]; }), ROOF2); face(t.map(function (j) { return low(p[j], .8); }), SOFF, [0, 0, -1]); });
        [[0, 1], [2, 3], [3, 0], [1, 2]].forEach(function (e, j) { if (j === 3 && k < 5) return; var a = p[e[0]], b = p[e[1]], m = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2]; face([low(a, .8), low(b, .8), b, a], CREAM, [(a[0] + b[0]) / 2 - m[0], (a[1] + b[1]) / 2 - m[1], 0]); });
        // the glass between a blade and the higher edge of the next
        if (k < 5) { var n = V[k + 1]; face([low(p[2], .2), low(p[1], .2), low(n[0], .7), low(n[3], .7)], PANE2, [-1, 0, 0]); }
        // the hooked end: it curves in and down to the wall
        var h = 10.7, o = [0, 1].map(function (j) { var a = p[j], c = p[3 - j], l = Math.hypot(c[0] - a[0], c[1] - a[1]), dx = (c[0] - a[0]) / l * 4.4, dy = (c[1] - a[1]) / l * 4.4; return HK.map(function (q) { return [a[0] + dx * q[0], a[1] + dy * q[0], Z(h) + (a[2] - .8 - Z(h)) * q[1]]; }); }), i;
        for (i = 0; i < 4; i++) face([o[0][i], o[1][i], o[1][i + 1], o[0][i + 1]], i > 1 ? SOFF : BLADE, [o[0][0][0] - o[0][4][0], o[0][0][1] - o[0][4][1], -1]);
        o.forEach(function (w, j) { var u = V[k][j ? 2 : 3], a = V[k][j]; if (k !== 0 && !j || k !== 5 && j) return; R.facePoly(w.concat([[w[4][0], w[4][1], a[2] - 1.4]]).map(function (q) { return [[q[0], q[1]], q[2]]; }), BLADE, { toward: j ? [u[1] - a[1], a[0] - u[0], 0] : [a[1] - u[1], u[0] - a[0], 0] }); }); });
      var G = [[137.4, -86.4], [137.4, -113.5], [149, -126.6], [174, -119.8], [176, -107], [173, -99], [166, -91.5], [157, -86.5], [146, -85.4]], r = ring(G); R.walls(r, PAR - .5, Z(10.5), WALL, 0);
      G.forEach(function (p, k) { var A = T(p), C = T(G[(k + 1) % 9]), f = F(A, C), l = f.L, n = Math.max(1, Math.round(l / 3.4)), j; for (j = 0; j < n; j++) { var x = l * j / n, y = l * (j + 1) / n, a = f(x, 0), b = f(y, 0), za = zt(a), zb = zt(b); if (za === null && zb === null) continue; za = (za === null ? zb : za) - .75; zb = (zb === null ? za : zb - .75); if (za < Z(10.6) && zb < Z(10.6)) continue;
          face([[a[0], a[1], Z(10.5)], [b[0], b[1], Z(10.5)], [b[0], b[1], zb], [a[0], a[1], za]], k > 3 ? WALL : j % 2 ? PANE : PANE2, f.o); if (k < 3) { on(f, x - .07, x + .07, Z(10.5), za, .06, BAR); if (k === 0) [.36, .7].forEach(function (t) { stroke(f, x, Z(10.5) + (za - Z(10.5)) * t, y, Z(10.5) + (zb - Z(10.5)) * t, .1, .07, BAR); }); } } });
    })();

    /* the curved one, north-west: a big roof like an eyebrow over a band of glass */
    (function () {
      var E = [[-196.3, -135, 14.5], [-194.3, -142.6, 13.6], [-169.6, -140.6, 12.6], [-162, -122.8, 12.5], [-155.7, -120, 12.5], [-156.5, -91, 13.1], [-167, -94, 13.9], [-177, -98.5, 14.5], [-185.5, -104.5, 14.8], [-191.5, -111.5, 15], [-195, -119, 15], [-196.6, -127, 14.8]], o = E.map(function (p) { return T(p); }), g = K.offset(o, 2.4), c = T([-176, -117]), n = E.length, k, q, Z0 = Z(11);
      for (k = 0; k < n; k++) { q = (k + 1) % n; var a = o[k], b = o[q], h0 = Z(E[k][2]), h1 = Z(E[q][2]), f = F(a, b), w = F(g[k], g[q]), m = Math.max(1, Math.round(w.L / 2.6)), j;
        top([[a[0], a[1], h0], [b[0], b[1], h1], [c[0], c[1], Z(14.8)]], ROOF2); face([[a[0], a[1], h0 - .55], [b[0], b[1], h1 - .55], [b[0], b[1], h1], [a[0], a[1], h0]], EDGE, f.o); face([[a[0], a[1], h0 - .55], [b[0], b[1], h1 - .55], [g[q][0], g[q][1], h1 - .7], [g[k][0], g[k][1], h0 - .7]], SOFF, [0, 0, -1]);
        if (w.L < .3) continue; on(w, 0, w.L, PAR - .5, Z0, 0, WALL); face([[g[k][0], g[k][1], Z0], [g[q][0], g[q][1], Z0], [g[q][0], g[q][1], h1 - .65], [g[k][0], g[k][1], h0 - .65]], k % 2 ? PANE : PANE2, f.o);
        for (j = 0; j < m; j++) { var x = w.L * j / m, z = h0 + (h1 - h0) * j / m - .65; on(w, x - .07, x + .07, Z0, z, .06, BAR); } on(w, 0, w.L, Z(12), Z(12.1), .07, BAR); }
      block([[-156.7, -108.4], [-155.4, -124], [-146.5, -123], [-146.5, -89], [-155.8, -90]], PAR - .5, Z(10.6), WALL);
    })();

    /* the ramp control tower: two legs, the round body between them, the cab on top */
    (function () {
      var CX = -15.5, c = T([CX, -157]), n = 16, k; function m(s, a) { return ring(a.map(function (p) { return [CX + s * p[0], p[1]]; })); }
      [-1, 1].forEach(function (s) { var core = [[6, -160.2], [10.9, -160.2], [10.9, -153.5], [6, -153.5]], lo = [[6, -163], [12.7, -163], [12.7, -154.8], [10.9, -154.8], [10.9, -160.2], [6, -160.2]], hi = [[6, -162.7], [11.9, -162.7], [11.9, -155], [10.9, -155], [10.9, -160.2], [6, -160.2]], r = m(s, core), z;
        R.walls(r, -1.5, Z(39.5), BLUE, 0); sheet(r, Z(39.5), ROOF2); loft(m(s, lo), m(s, hi), -1.5, Z(36.4), CLAD); sheet(m(s, hi), Z(36.4), COPE);
        // joints of the metal sheets
        var fs = F(T([CX + (s > 0 ? 6 : -11.9), -162.95]), T([CX + (s > 0 ? 11.9 : -6), -162.95])), fo = s > 0 ? F(T([CX + 12.4, -162.7]), T([CX + 12.4, -155])) : F(T([CX - 12.4, -155]), T([CX - 12.4, -162.7])); for (k = 1; k < 8; k++) { z = Z(-1 + k * 4.6); on(fs, .1, 5.8, z, z + .07, .1, LINE); on(fo, .1, 7.6, z, z + .07, .35 * (1 - k / 5), LINE); } });
      block([[-21, -159.5], [-3, -159.5], [-3, -150], [-21, -150]], -1.5, Z(4.2), WALL, ROOF);
      function lat(p, L) { R.lathe(c[0], c[1], p.map(function (q) { return [q[0], Z(q[1])]; }), n, L); }
      R.cap(K.circle(c[0], c[1], 4.9, n), [], Z(30.2), SOFF, true); lat([[4.9, 30.2], [5.2, 32.9]], CLAD); lat([[5.2, 32.9], [5.4, 34.6]], PANE); lat([[5.4, 34.6], [6.2, 37.7]], CLAD);
      lat([[5.1, 31.9], [6.4, 32], [6.4, 33.4], [6.3, 33.4]], EDGE); lat([[6.2, 37.7], [7.6, 37.8], [7.6, 38.9], [7.5, 38.9]], EDGE); R.asRoof(function () { lat([[7.6, 38], [6.2, 38]], COPE); });
      lat([[6.4, 38], [6.5, 39.7]], CLAD); lat([[6.5, 39.7], [7.5, 43.1]], PANE2); lat([[7.5, 43], [9.4, 43.05]], SOFF); R.asRoof(function () { lat([[9.4, 43.15], [7.7, 43.3]], WHITE); }); lat([[7.7, 43.1], [8.5, 45.8]], CLAD); R.asRoof(function () { lat([[8.5, 45.8], [5, 45.9]], COPE); }); lat([[5, 45.7], [5, 47.4]], WALL); R.cap(K.circle(c[0], c[1], 5, n), [], Z(47.4), WHITE);
      for (k = 0; k < n; k++) { var a = k / n * 2 * Math.PI, d = .013, p = function (b, r, z) { return [c[0] + r * Math.cos(b), c[1] + r * Math.sin(b), Z(z)]; }, o = [Math.cos(a), Math.sin(a), 0], b2 = a + 2 * Math.PI / n; face([p(a - d, 6.57, 39.7), p(a + d, 6.57, 39.7), p(a + d, 7.57, 43.1), p(a - d, 7.57, 43.1)], WHITE, o); face([p(a, 6.85, 40.75), p(b2, 6.85, 40.75), p(b2, 6.9, 40.88), p(a, 6.9, 40.88)], WHITE, [Math.cos((a + b2) / 2), Math.sin((a + b2) / 2), 0]); }
      R.member([c[0], c[1], Z(47.4)], [c[0], c[1], Z(50)], .12, .12, LINE);
    })();

    /* the gate bridges: from the wall to the head, both ends read from the aerial of 2015 */
    var BR = [[-204.2, -114.7, -247.9, -109.5], [-207.9, -130.2, -256.5, -136.6], [-208.0, -139.3, -236.2, -155.4], [-197.2, -103.2, -218, -84], [-143.4, -107.6, -120.4, -62.3], [-108.2, -155.9, -110.4, -114], [122.9, -75.6, 94.2, -74.8], [96.3, -133.7, 67.4, -107.7], [62.0, -168.2, 39.1, -138.5], [182.3, -97.3, 193.3, -58.3], [184.5, -103.0, 215, -83.8], [187.9, -114.2, 234.5, -109.3], [187.6, -128.4, 235.4, -140.9], [171.1, -136.0, 199, -162.8], [109.7, -178.6, 138.5, -178.9], [53.5, -270.8, 35.3, -288.4], [74.9, -292.2, 61.8, -325.3], [105.0, -326.7, 91.6, -352.6], [146.8, -363.6, 135.4, -391], [173.2, -390.1, 157.2, -412.3], [185.1, -396.4, 191.6, -433.6], [195.9, -389.0, 222, -421.5], [205.2, -378.3, 231.6, -385.9], [206.4, -368.2, 236.1, -347.1], [194.9, -356.9, 205.6, -313.7], [145.4, -302.4, 160.3, -290], [122.2, -279.3, 123, -248], [-104.9, -289.6, -78.5, -303.8], [-131.3, -321.0, -100.4, -338.1], [-151.8, -341.9, -127.7, -370.5], [-175.6, -360.8, -157.8, -394.2], [-199.2, -384.8, -179.2, -405.8], [-211.0, -396.8, -193.8, -432.1], [-218.4, -396.2, -235.5, -434.9], [-232.5, -384.0, -253.5, -427.3], [-240.5, -372.0, -268.3, -386.4], [-234.6, -364.1, -273.9, -358], [-178.3, -302.0, -200, -287.4]];
    BR.forEach(function (b) { var A = T([b[0], b[1]]), B = T([b[2], b[3]]), l = Math.hypot(B[0] - A[0], B[1] - A[1]), at = function (d, z) { var t = d / l; return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, z]; }, r = l > 24 ? l * .28 : 2.5, m = r + (l - r) * .5, q = at(r, 0), w = at(l - 7, 0);
      tube(at(-1.5, 5.6), at(m, 5.2), 3.2, 3, TUBE); tube(at(m, 5.15), at(l - 2.6, 4.9), 2.8, 2.6, TUBE); tube(at(l - 3, 4.9), at(l, 4.9), 3.9, 3.2, TUBE2, 1); tube(at(l, 4.9), at(l - 3, 4.9), 3.9, 3.2, TUBE2, 2);
      R.cyl(q[0], q[1], 2.1, 4, 7.4, 5, TUBE2, WHITE); R.cyl(q[0], q[1], .6, -1, 4, 3, COL); R.cyl(w[0], w[1], .8, -.6, 3.7, 3, COL); });
    // a long box without its underside; e: 1 with the far end, 2 the far end alone
    function tube(A, B, w, h, L, e) { var f = F(A, B), n = w / 2, t = h / 2, a = [f(0, n), f(f.L, n), f(f.L, -n), f(0, -n)]; function q(k, z) { return [a[k][0], a[k][1], (k === 0 || k === 3 ? A[2] : B[2]) + z]; }
      if (e !== 2) { face([q(0, -t), q(1, -t), q(1, t), q(0, t)], L, f.o); face([q(3, -t), q(2, -t), q(2, t), q(3, t)], L, [-f.o[0], -f.o[1], 0]); top([q(0, t), q(1, t), q(2, t), q(3, t)], L); } if (e) face([q(1, -t), q(2, -t), q(2, t), q(1, t)], e === 1 ? DARK : L, [B[0] - A[0], B[1] - A[1], 0]); }

    /* PLAIN PLANE: one shape for both parts of week 28, 158 triangles, white and gray, no airline; nose tip (x, y), ground z, rot the way the nose points */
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
    // at the gates where the aerial of 25 May 2015 shows planes; the number of the bridge, and the way the nose points in degrees from east; the front left door meets the bridge
    [[0, -27], [5, -150], [6, -43], [12, 159], [14, 144], [17, 38], [18, 24], [20, 91], [24, -142], [23, -151], [28, 133], [32, 98], [34, 26]].forEach(function (p) { var h = T([BR[p[0]][2], BR[p[0]][3]]), a = p[1] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); plane(K, R, h[0] + 4.6 * c + 3.8 * s, h[1] + 4.6 * s - 3.8 * c, 0, a); });

    var res = R.finish();
    res.masks = [[-90.3, -231.6, -77.3, -223.7], [121.5, -235.1, 131.4, -222.1], [-21.8, -235.5, -7.5, -222.5]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(T); });
    res.plants = [[[-320, -110], [-200, 12], [170, 12], [285, -100], [285, -380], [200, -470], [-230, -470], [-320, -390]].map(T)];      // no trees or shrubs on the apron, where planes stand
    return res;
  }
});
})();
