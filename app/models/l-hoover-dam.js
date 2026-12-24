/* Landmark: Hoover Dam, the wall itself, with the road on its crest, the four crest towers and the four intake towers in the lake.
   Not a project: no dot, no card. Sources and every figure with its error: models/notes-zip-w27.md (2026-12-23).
   - The crest in plan: the road as our own map draws it (open map data), read from our page on 2026-12-23. The four crest towers and the four intake towers stand on that map's outlines.
   - The curve of the pale face, the towers' sizes and the joints: two photographs of 22 September 2017 with fitted cameras (good to about 1 to 3 m).
   - Heights are our map's own (0 = the valley floor). The crest is set to -71.7: the lake in the height data lies 12 m below the real crest, and the road at both ends lies lower than the crest, so the roadway comes down to it over the last 40 m or so.
   The wall needs the cut in the ground (outline and floor height in the notes). All of the face goes through ONE function, face(t, z); a version lying on the uncut slope only needs that one changed.
   NOT draped. The place point is over the flat river, whose ground height is known (-234.2), and every height is worked out from there. */
(function () {
'use strict';
VDMModels.define('L-hoover-dam', {
  name: 'Hoover Dam',
  category: 'Tourism',
  lng: -114.740203, lat: 36.014073,
  clear: 0, rot: 0, drape: false,
  note: 'The crest follows the road of the open map; the curve of the face, the crest towers and the intake towers follow two aerial photographs of 22 September 2017 (Wikimedia Commons) with fitted cameras, good to about 1 to 3 m. ' +
    'ASSUMED: the level of the crest on our map (-71.7), the slopes of the road at both ends, the exact place of the streaks and stains.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#958b78', glass: '#2c3234', coat: .3, light: '#ffe6c4' } });
    var P = function (h, k) { return R.L.paint(h, k == null ? .01 : k); }, D = Math.PI / 180, i, j, k;
    var AX = -225, AY = -225, AZ = -234.1;                       // the place point in map meters, and the height of the model's zero
    var CX = -60.3, CY = -77.8, RD = 131.9, RU = 146.3;          // the crest: middle of the circle, lower edge, lake edge
    var ZC = -71.7, ZF = -212, FX = -89.9, FY = -110.9, RF = 89.7, PW = 2.27;   // crest; the measured foot circle at -212; the curve of the face
    var WALL = ['#978b77', '#948873', '#9a8f7b', '#928672', '#968a75', '#9b907d'].map(function (c) { return P(c); });
    var JOINT = P('#80745f'), LIFT = P('#8a806c'), RUST = P('#75624c'), LIME = P('#a59c8a'), LAKE = P('#878070'), LAKED = P('#5b5347'), TOP = P('#9d9483'), WALK = P('#8f8778'), ROAD = P('#4b4a49'), LINE = P('#94814e'), TWR = P('#9c9484'), TWD = P('#6f675a'), SLOT = P('#3a3631'), SHADE = P('#5f574a'),
      FIN = P('#a0988a'), CORE = P('#4c443a'), CAP = P('#8f8571'), CAP2 = P('#83796a'), BEAM = P('#8d8576'), PANE = P('#33383a');
    function pt(x, y, z) { return [[x - AX, y - AY], z - AZ]; }
    function poly(p, L, o) { R.facePoly(p.map(function (q) { return pt(q[0], q[1], q[2]); }), L, o); }
    function up(p, L) { poly(p, L, { toward: [0, 0, 1] }); }
    function on(r, a) { return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
    function foot(a) { var ux = Math.cos(a), uy = Math.sin(a), dx = CX - FX, dy = CY - FY, b = dx * ux + dy * uy, c = dx * dx + dy * dy - RF * RF; return -b + Math.sqrt(Math.max(0, b * b - c)); }
    /* THE FACE: how far the wall reaches from the middle of the crest's circle at angle a and height z */
    function face(a, z) { return RD - (RD - foot(a)) * Math.pow(Math.max(0, ZC - z) / (ZC - ZF), PW); }
    function fp(a, z, n) { var q = on(face(a, z) - (n || 0), a); return [q[0], q[1], z]; }   // n: meters in front of it

    /* ---- the pale face: blocks between the upright joints, in bands, each a hair different ---- */
    var A0 = -27.3, A1 = 112.3, NJ = 19, da = (A1 - A0) / NJ, ZB = [-71.7, -86, -101, -118, -138, -160, -182, -206, -237];
    for (i = 0; i < NJ; i++) for (j = i ? 0 : 4; j < ZB.length - 1; j++) (function (a, b, z0, z1, L) {
      R.surface(function (s, t) { var A = (a + (b - a) * s) * D, z = z0 + (z1 - z0) * t, q = fp(A, z); return [q[0] - AX, q[1] - AY, z - AZ]; }, 2, 2, L, { from: [on(RD + 60, (a + b) / 2 * D)[0] - AX, on(RD + 60, (a + b) / 2 * D)[1] - AY, -190 - AZ] });
    })(A0 + i * da, A0 + (i + 1) * da, ZB[j], ZB[j + 1], WALL[Math.floor(R.rand() * WALL.length)]);
    // a strip lying on the face, from angle a and half width w (meters), z0 down to z1
    function strip(a, w, z0, z1, L, n, out) { var m, h = (z1 - z0) / n; for (m = 0; m < n; m++) { var u = z0 + h * m, v = u + h, wa = w / face(a, u), wb = w / face(a, v), o = out || .16;
      poly([fp(a - wa, u, o), fp(a + wa, u, o), fp(a + wb, v, o), fp(a - wb, v, o)], L, { toward: [-Math.cos(a), -Math.sin(a), .3] }); } }
    for (i = 1; i < NJ; i++) strip((A0 + i * da) * D, .16, -84, -204, JOINT, 9, .2);
    // the lines of the lifts, faint, and the brown and white streaks under them
    [-94, -112, -131, -152, -176].forEach(function (z) { for (i = 0; i < 30; i++) { var a = (-26 + i * 4.3) * D, b = (-26 + (i + 1) * 4.3) * D; poly([fp(a, z, .22), fp(b, z, .22), fp(b, z - .4, .22), fp(a, z - .4, .22)], LIFT, { toward: [-Math.cos(a), -Math.sin(a), .3] }); } });
    for (i = 0; i < 13; i++) strip((30.5 + i * .62) * D, .13 + .1 * R.rand(), -88.5, -93 - 6 * R.rand(), RUST, 1, .26);
    for (i = 0; i < 46; i++) { k = A0 + (1 + Math.floor(R.rand() * (NJ - 2))) * da + (R.rand() - .5) * 2.2; j = -92 - R.rand() * 90; strip(k * D, .14 + .16 * R.rand(), j, j - 7 - 16 * R.rand(), R.rand() < .6 ? RUST : LIME, 2, .28); }

    /* ---- the crest: road, walks, breast walls; the end toward Arizona comes down to the map's road ---- */
    var RM = (RD + RU) / 2, path = [], a;
    for (a = 112; a >= -16; a -= 4) path.push([on(RM, a * D)[0], on(RM, a * D)[1], ZC]);
    path.push([73.6, -121.5, -72.6], [71.5, -130, -73.8], [71.3, -138, -75.1], [73.8, -146, -76.3], [80, -153.4, -77.5], [89, -160.4, -78.5], [99, -167, -79.2]);
    var nor = path.map(function (p, m) { var q = path[Math.max(0, m - 1)], r = path[Math.min(path.length - 1, m + 1)], x = r[0] - q[0], y = r[1] - q[1], l = Math.hypot(x, y); return [-y / l, x / l]; });   // to the lake side (path runs from Nevada to Arizona)
    function off(m, d, h) { return [path[m][0] + nor[m][0] * d, path[m][1] + nor[m][1] * d, path[m][2] + (h || 0)]; }
    function lane(d0, d1, h, L, m0, m1) { for (var m = m0 || 0; m < (m1 || path.length - 1); m++) up([off(m, d0, h), off(m + 1, d0, h), off(m + 1, d1, h), off(m, d1, h)], L); }
    function side(d, h0, h1, L, sg, m0, m1) { for (var m = m0 || 0; m < (m1 || path.length - 1); m++) poly([off(m, d, h0), off(m + 1, d, h0), off(m + 1, d, h1), off(m, d, h1)], L, { toward: [nor[m][0] * sg, nor[m][1] * sg, 0] }); }
    var H = 7.2, N1 = path.length - 1;
    lane(-4.9, 4.9, 0, ROAD); lane(-.22, -.08, .04, LINE); lane(.08, .22, .04, LINE);
    [-1, 1].forEach(function (s) { lane(s * 4.9, s * (H - .45), .2, WALK); side(s * 4.9, 0, .2, WALK, -s); side(s * (H - .45), .2, 1.2, TOP, -s); lane(s * (H - .45), s * H, 1.2, TOP); });
    side(H, 1.2 - 1.9, 1.2, TOP, 1); side(-H, -.9, 1.2, TOP, -1);
    // the lake side of the wall, upright, down below the water, with the dark stains of its joints
    side(H - .12, -27, -.7, LAKE, 1); side(-H + .15, -16, -.9, WALL[0], -1, 32); side(-H + .15, -14, -.9, WALL[0], -1, 0, 3);
    for (a = -18; a < 102; a += 7.35) { var q0 = on(RU - .06, a * D), w = .22, tx = -Math.sin(a * D), ty = Math.cos(a * D); poly([[q0[0] - tx * w, q0[1] - ty * w, -74], [q0[0] + tx * w, q0[1] + ty * w, -74], [q0[0] + tx * w, q0[1] + ty * w, -96], [q0[0] - tx * w, q0[1] - ty * w, -96]], LAKED, { toward: [Math.cos(a * D), Math.sin(a * D), 0] }); }

    // a post on the crest's lower edge that runs straight down until the face comes out to meet it
    function post(ang, w, d, ztop, L, Ls) { var c = ang * D, ux = Math.cos(c), uy = Math.sin(c), r = RD - d, z = ZC - Math.pow(d / (RD - foot(c)), 1 / PW) * (ZC - ZF), t = w / 2, A = on(r, c), n = 5, m;
      var f = function (s, rr, zz) { return [CX + ux * rr - uy * s, CY + uy * rr + ux * s, zz]; };
      poly([f(-t, r, z - 1), f(t, r, z - 1), f(t, r, ztop), f(-t, r, ztop)], L, { toward: [-ux, -uy, 0] });
      [-1, 1].forEach(function (s) { for (m = 0; m < n; m++) { var za = ZC + (z - ZC) * m / n, zb = ZC + (z - ZC) * (m + 1) / n; poly([f(s * t, r, za), f(s * t, face(c, za) + .3, za), f(s * t, face(c, zb) + .3, zb), f(s * t, r, zb)], Ls || L, { toward: [-uy * s, ux * s, 0] }); } });
      return f; }
    // the slim posts at the joints, with the small lookout on each
    [-11.9, 2.8, 10, 17.3, 32.3, 39.9, 47.6, 55.2, 70.3, 77.7, 85.2, 99.8, 107].forEach(function (g) { var f = post(g, 3, 1.9, ZC + 1.2, TWR, TWD); 
      up([f(-1.5, RD - 1.9, ZC + 1.2), f(1.5, RD - 1.9, ZC + 1.2), f(1.5, RD, ZC + 1.2), f(-1.5, RD, ZC + 1.2)], SLOT); });
    // the four square towers: two of them hold the elevators
    [-4.5, 24.6, 62.9, 92.6].forEach(function (g) { var d = 6, zt = ZC + 10.2, r1 = RD - d, r2 = RD + .5, f = post(g, 6.2, d, zt - 1.4, TWR, TWD), h = 3.1, ux = Math.cos(g * D), uy = Math.sin(g * D);
      function wallAt(s0, r0, s1, r1b, z0, z1, L, dir) { poly([f(s0, r0, z0), f(s1, r1b, z0), f(s1, r1b, z1), f(s0, r0, z1)], L, { toward: dir }); }
      var U = [ux, uy, 0], V = [-ux, -uy, 0], S = [-uy, ux, 0], S2 = [uy, -ux, 0];
      wallAt(-h, r2, h, r2, ZC, zt, TWR, U); wallAt(h, r1, h, r2, ZC, zt, TWR, S); wallAt(-h, r1, -h, r2, ZC, zt, TWR, S2); wallAt(-h, r1, h, r1, zt - 1.4, zt, TWR, V);
      up([f(-h, r1, zt - .5), f(h, r1, zt - .5), f(h, r2, zt - .5), f(-h, r2, zt - .5)], CAP2);
      [[-h, r1, h, r1 + .5], [-h, r2 - .5, h, r2], [-h, r1, -h + .5, r2], [h - .5, r1, h, r2]].forEach(function (b) { up([f(b[0], b[1], zt), f(b[2], b[1], zt), f(b[2], b[3], zt), f(b[0], b[3], zt)], TOP); });
      wallAt(-h - .15, r1 - .15, h + .15, r1 - .15, zt - 2.1, zt - 1.5, TOP, V); wallAt(-1, r1 - .08, 1, r1 - .08, zt - 26, zt - 2.6, TWD, V); wallAt(-.35, r1 - .14, .35, r1 - .14, zt - 8, zt - 3.4, SLOT, V);
      wallAt(-1, r2 + .08, 1, r2 + .08, ZC + .2, ZC + 3, SLOT, U); wallAt(-1.2, r2 + .05, 1.2, r2 + .05, ZC + 4.4, zt - 1.2, TWD, U); [[h + .06, S], [-h - .06, S2]].forEach(function (e) { wallAt(e[0], RD - 3.6, e[0], RD - 2.2, zt - 8, zt - 2.6, SLOT, e[1]); }); });

    /* ---- the four intake towers in the lake, with the footbridges ---- */
    function xy(c, r, g) { return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]; }
    function rim(c, r0, z0, r1, z1, n, g0, L, dir) { for (var m = 0; m < n; m++) { var a0 = g0 + m / n * 2 * Math.PI, a1 = g0 + (m + 1) / n * 2 * Math.PI, p = xy(c, r0, a0), q = xy(c, r0, a1), r = xy(c, r1, a1), s = xy(c, r1, a0), am = (a0 + a1) / 2; poly([[p[0], p[1], z0], [q[0], q[1], z0], [r[0], r[1], z1], [s[0], s[1], z1]], L, { toward: dir || [Math.cos(am), Math.sin(am), 0] }); } }
    function disc(c, r, z, n, g0, L) { var p = []; for (var m = 0; m < n; m++) { var q = xy(c, r, g0 + m / n * 2 * Math.PI); p.push([q[0], q[1], z]); } up(p, L); }
    var ZT = -69.6;   // the floor of the ring walk
    [[-5.5, 99.2], [38, 135.7], [121.8, -57.2], [166, -21.1]].forEach(function (c, n) { var to = n < 2 ? Math.atan2(36.5, 43.5) : Math.atan2(36.1, 44.2), T = Math.PI / 6, g0 = to + T / 2, m, g;
      rim(c, 7.7, -94, 7.7, ZT - 3.4, 12, g0, CORE);
      rim(c, 9.9, ZT - 3.4, 9.9, ZT + 1, 12, g0, FIN); rim(c, 9.9, ZT + 1, 9.5, ZT + 1, 12, g0, TOP, [0, 0, 1]); rim(c, 9.5, ZT, 9.5, ZT + 1, 12, g0 , FIN, null); disc(c, 9.5, ZT, 12, g0, CAP2);
      [ZT - 6.4, ZT - 9.4].forEach(function (z) { rim(c, 8.9, z, 8.9, z + 1.1, 12, g0, BEAM); rim(c, 8.9, z + 1.1, 7.7, z + 1.1, 12, g0, BEAM, [0, 0, 1]); });
      for (m = 0; m < 12; m++) { g = g0 + m * T; var e = [-Math.sin(g), Math.cos(g)], f1 = xy(c, 9.8, g), f0 = xy(c, 7.4, g), t = .62;   // the twelve upright fins
        poly([[f1[0] - e[0] * t, f1[1] - e[1] * t, -94], [f1[0] + e[0] * t, f1[1] + e[1] * t, -94], [f1[0] + e[0] * t, f1[1] + e[1] * t, ZT - 3.4], [f1[0] - e[0] * t, f1[1] - e[1] * t, ZT - 3.4]], FIN, { toward: [Math.cos(g), Math.sin(g), 0] });
        [-1, 1].forEach(function (s) { poly([[f0[0] + s * e[0] * t, f0[1] + s * e[1] * t, -94], [f1[0] + s * e[0] * t, f1[1] + s * e[1] * t, -94], [f1[0] + s * e[0] * t, f1[1] + s * e[1] * t, ZT - 3.4], [f0[0] + s * e[0] * t, f0[1] + s * e[1] * t, ZT - 3.4]], BEAM, { toward: [s * e[0], s * e[1], 0] }); }); }
      // the round house: twelve sides, a tall dark window and a small one above it in each
      rim(c, 6.9, ZT, 6.9, -58.2, 12, g0, FIN); rim(c, 7.2, -58.2, 7.2, -57.4, 12, g0, TOP); rim(c, 7.2, -58.2, 6.9, -58.2, 12, g0, SHADE, [0, 0, -1]);
      for (m = 0; m < 12; m++) { g = g0 + (m + .5) * T; var ap = 6.9 * Math.cos(T / 2) + .07, o = xy(c, ap, g), ee = [-Math.sin(g), Math.cos(g)]; [[.72, ZT + 1.3, ZT + 7.2, PANE], [.3, ZT + 8.3, ZT + 9.6, PANE]].forEach(function (b) { poly([[o[0] - ee[0] * b[0], o[1] - ee[1] * b[0], b[1]], [o[0] + ee[0] * b[0], o[1] + ee[1] * b[0], b[1]], [o[0] + ee[0] * b[0], o[1] + ee[1] * b[0], b[2]], [o[0] - ee[0] * b[0], o[1] - ee[1] * b[0], b[2]]], b[3], { toward: [Math.cos(g), Math.sin(g), 0] }); }); }
      // the stepped round cap with its lamp
      [[7.2, 5.6, -57.4], [5.6, 4, -57.0], [4, 2.4, -56.6]].forEach(function (s, u) { rim(c, s[0], s[2], s[1], s[2], 12, g0, u % 2 ? CAP2 : CAP, [0, 0, 1]); rim(c, s[1], s[2], s[1], s[2] + .4, 12, g0, CAP2); }); disc(c, 2.4, -56.2, 12, g0, CAP);
      rim(c, .8, -56.2, .8, -53.6, 6, 0, TOP); rim(c, .8, -53.6, .1, -52.9, 6, 0, TOP, [0, 0, 1]); });
    function bridge(a, b, w) { var x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y), n = [-y / l * w / 2, x / l * w / 2], z = ZT, q = function (p, s, h) { return [p[0] + n[0] * s, p[1] + n[1] * s, h]; };
      up([q(a, -.8, z), q(b, -.8, z), q(b, .8, z), q(a, .8, z)], WALK); [-1, 1].forEach(function (s) { up([q(a, s * .8, z + 1), q(b, s * .8, z + 1), q(b, s, z + 1), q(a, s, z + 1)], TOP);
        poly([q(a, s, z - 3.2), q(b, s, z - 3.2), q(b, s, z + 1), q(a, s, z + 1)], FIN, { toward: [n[0] * s, n[1] * s, 0] }); poly([q(a, s * .8, z), q(b, s * .8, z), q(b, s * .8, z + 1), q(a, s * .8, z + 1)], TOP, { toward: [-n[0] * s, -n[1] * s, 0] }); });
      poly([q(a, -1, z - 3.2), q(b, -1, z - 3.2), q(b, 1, z - 3.2), q(a, 1, z - 3.2)], SHADE, { down: true }); }
    function toward(a, b, r) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * r / l, a[1] + (b[1] - a[1]) * r / l]; }
    [[[-5.5, 99.2], [38, 135.7], [-16.1, 60.6]], [[121.8, -57.2], [166, -21.1], [83.7, -63.8]]].forEach(function (s) { bridge(toward(s[0], s[1], 9.2), toward(s[1], s[0], 9.2), 3.7); bridge(toward(s[0], s[2], 9.2), s[2], 3.7); });

    var res = R.finish();
    res.masks = [[-10.0, 94.7, -1.0, 102.7], [117.2, -65.4, 126.3, -51.4], [163.5, -25.6, 170.5, -16.6], [33.5, 134.9, 42.5, 140.2], [24.6, 132.0, 38.6, 141.0], [-7.9, 27.0, 1.1, 41.1], [-70.8, 42.5, -61.8, 56.5], [50.4, -29.2, 59.4, -20.6], [65.4, -92.1, 74.4, -82.2]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(function (p) { return [p[0] - AX, p[1] - AY]; }); });   // small boxes around the middles of the map's own houses that are replaced here; none holds a point of the ground grid
    res.plants = [[[-93.7, 56.1], [-35.4, 63.5], [19.9, 41.2], [61.4, -1.8], [81.8, -57.8], [74.6, -111.4], [64, -124], [46, -113], [15, -112], [-57, -181], [-90, -206], [-108, -235], [-137, -268], [-168, -272], [-194, -284], [-236, -338], [-262, -336], [-250, -214], [-257, -176], [-245, -143], [-196, -84], [-82, -6], [-66, 30], [-82, 47]], [[-114, 60], [-60, 72], [0, 62], [50, 30], [88, -20], [95, -75], [84, -140], [112, -165], [96, -178], [66, -150], [60, -130], [70, -90], [60, -30], [20, 24], [-40, 48], [-114, 42]]].map(function (r) { return r.map(function (p) { return [p[0] - AX, p[1] - AY]; }); });
    return res;
  }
});
})();
