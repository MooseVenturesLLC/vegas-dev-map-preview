/* Landmark: the high bridge below Hoover Dam, Nevada and Arizona: what stands UNDER the roadway.
   The map draws the roadway itself, its lights and its cars; this file adds the two arch ribs with their struts, the columns in pairs, the caps and the steel girders.
   Sources, every figure and its error: models/notes-zip-w27-bridge.md (2026-12-23).
   - The engineers' own paper (Symposium 2004, Avignon), text and figure 6: ribs 6.1 x 4.25 m with cut corners, 13.7 m from middle to middle; deck 26.8 m; columns every 37 m; arch 323 m; four steel box girders; caps inside the deck.
   - Rise 84 m, and five pairs of columns on land in Nevada and two in Arizona: English Wikipedia; the pairs also counted in the photographs.
   - Photographs of 21 July 2010, 12 August 2010 and 22 September 2017 (Wikimedia Commons), measured with fitted cameras: place along the line (to about 5 m), equal spacing, curve of the arch, thickness of the columns.
   - The roadway's heights and edges: as our own map draws them, read from our page on 2026-12-23.
   The bridge's own frame: s = meters along the line from Nevada to Arizona, t = meters to the left of it (north is plus), h = height on the map (0 = the valley floor surface). */
(function () {
'use strict';
/* THE ROADWAY OF OUR MAP. If the map's roadway is changed, change this table and nothing else.
   One level roadway since 2026-12-23 (read again from our page that evening): one straight line, 4.8 at the Nevada end, 0.4 at the Arizona end.
   s | top of the north part | top of the south part | edges t: north outside | seam between the parts (midway between two girders) | south outside
   The arch, struts, caps, girders and column tops follow. */
var DECK = [
  [0, 4.79, 4.79, 8.6, 2.0, -18.6],
  [40, 4.49, 4.49, 9.2, 2.8, -17.2],
  [100, 4.03, 4.03, 9.7, 3.4, -16.4],
  [180, 3.42, 3.42, 10.6, 4.1, -16.2],
  [260, 2.81, 2.81, 11.5, 4.8, -16.1],
  [340, 2.21, 2.21, 12.2, 5.5, -15.6],
  [420, 1.60, 1.60, 13.1, 6.2, -15.2],
  [500, 0.99, 0.99, 13.9, 7.1, -14.2],
  [540, 0.69, 0.69, 14.3, 7.5, -13.7],
  [575, 0.42, 0.42, 14.7, 8.0, -13.1]
];
var SLAB = 1.8;                    // the map's own slab: its underside lies this far under the road
var GAP = .3, GIRDER = 3.1, CAPS = 3.2;       // under the road: girder tops SLAB + GAP, girder bottoms, cap bottoms (in life about 2.6 and 2.7; the map's slab is thicker than the real one)
/* Columns that stand on land: s, foot of the north one, foot of the south one (some meters under our ground, the slope is steep) */
var LAND = [[20.5, -23, -29], [57.5, -47, -50], [94.5, -70, -74], [131.5, -77, -86], [168.5, -89, -99], [501.5, -78, -82], [538.5, -38, -42]];
var MID = 335, HALF = 161.5, STEP = 37, S0 = 168.5;       // middle of the arch, half its length, columns every 37 m from S0
var BED = -241;                                           // the ground at the model's own zero point: the flat river
VDMModels.define('L-hoover-bridge', {
  name: 'The bridge below Hoover Dam: arch and columns',
  category: 'Tourism',
  lng: -114.741365, lat: 36.012524,
  clear: 0, rot: 0, drape: false,
  note: 'The arch, struts, columns, caps and girders after the engineers\' paper of 2004 and photographs of 2010 and 2017. The roadway is the map\'s own.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#978f7e', glass: '#3c4850', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, RIB = P('#989080', .01), COL = P('#928a7a', .01), CAP = P('#7f796b', .01), STRUT = P('#8b8577', .01), GIR = P('#65645f', .01), LOW = P('#54534f', .01), BLOCK = P('#9a9181', .01);
    var UX = .858260, UY = -.513213, X0 = -617 + 329.47, Y0 = -225 + 396.93, i;
    function pt(s, t, h) { return [[X0 + UX * s - UY * t, Y0 + UY * s + UX * t], h - BED]; }
    function face(q, L, to) { R.facePoly(q.map(function (a) { return pt(a[0], a[1], a[2]); }), L, { toward: [UX * to[0] - UY * to[1], UY * to[0] + UX * to[1], to[2]] }); }
    function deck(s) { var i = 0, a, b, f; while (i < DECK.length - 2 && s > DECK[i + 1][0]) i++; a = DECK[i]; b = DECK[i + 1]; f = (s - a[0]) / (b[0] - a[0]); return a.map(function (v, j) { return v + (b[j] - v) * f; }); }
    var A = deck(20), B = deck(540), ca = (A[3] + A[5]) / 2, cb = (B[3] + B[5]) / 2;
    function mid(s) { return ca + (cb - ca) * (s - 20) / 520; }        // the straight middle line of the bridge under the map's roadway
    // the arch: its middle line, 84 m high; the top of the ribs 6 m under the road at the middle
    var M0 = deck(MID), CROWN = Math.min(M0[1], M0[2]) - 6 - 2.125;
    function arch(s) { var q = Math.abs(s - MID) / HALF; return q > 1 ? CROWN - 84 - (q - 1) * 216.6 : CROWN - 59.7 * q * q - 24.3 * q * q * q * q; }
    function frame(s) { var d = (arch(s + .05) - arch(s - .05)) / .1, l = Math.hypot(1, d); return [1 / l, d / l]; }      // direction along the arch
    // the ribs, eight-sided, corners cut; they run 5 m on into the rock
    var SEC = [[-3.05, -1.675], [-2.695, -2.125], [2.695, -2.125], [3.05, -1.675], [3.05, 1.675], [2.695, 2.125], [-2.695, 2.125], [-3.05, 1.675]];
    var OUT = [[-.785, -.62], [0, -1], [.785, -.62], [1, 0], [.785, .62], [0, 1], [-.785, .62], [-1, 0]], st = [MID - HALF - 5];
    for (i = 0; i <= 36; i++) st.push(MID + HALF * (i / 18 - 1)); st.push(MID + HALF + 5);
    [6.85, -6.85].forEach(function (o) {
      for (var j = 0; j + 1 < st.length; j++) { var g = frame((st[j] + st[j + 1]) / 2), c = [st[j], st[j + 1]].map(function (s) { var f = frame(s), m = mid(s) + o, h = arch(s); return SEC.map(function (e) { return [s - f[1] * e[1], m + e[0], h + f[0] * e[1]]; }); });
        for (var k = 0; k < 8; k++) face([c[0][k], c[0][(k + 1) % 8], c[1][(k + 1) % 8], c[1][k]], RIB, [-g[1] * OUT[k][1], OUT[k][0], g[0] * OUT[k][1]]); }
    });
    // struts between the ribs, one at every pair of columns on the arch
    function strut(s) { var f = frame(s), h = arch(s), m = mid(s), c = [[-1.5, -2], [1.5, -2], [1.5, 2], [-1.5, 2]].map(function (e) { return [s + f[0] * e[0] - f[1] * e[1], h + f[1] * e[0] + f[0] * e[1]]; });
      for (var k = 0; k < 4; k++) { var a = c[k], b = c[(k + 1) % 4], n = [[0, -1], [1, 0], [0, 1], [-1, 0]][k]; face([[a[0], m - 4.1, a[1]], [a[0], m + 4.1, a[1]], [b[0], m + 4.1, b[1]], [b[0], m - 4.1, b[1]]], STRUT, [f[0] * n[0] - f[1] * n[1], 0, f[1] * n[0] + f[0] * n[1]]); } }
    // a column: 4.6 m wide across the bridge, corners cut, thicker toward its foot
    function column(s, t, foot, top, d0) {
      function ring(d, h) { d /= 2; return [[-d, -1.945], [.355 - d, -2.3], [d - .355, -2.3], [d, -1.945], [d, 1.945], [d - .355, 2.3], [.355 - d, 2.3], [-d, 1.945]].map(function (p) { return [s + p[0], t + p[1], h]; }); }
      var a = ring(d0 + .018 * (top - foot), foot), b = ring(d0, top); for (var k = 0; k < 8; k++) { var u = a[k], v = a[(k + 1) % 8]; face([u, v, b[(k + 1) % 8], b[k]], COL, [v[1] - u[1], u[0] - v[0], 0]); }
    }
    // a cap under one half of the road, from t0 to t1, the outer end sloping in (side -1: outer end south, 1: north)
    function cap(s, t0, t1, road, d, side) { var z1 = road - SLAB - GAP, z0 = road - CAPS, lo = t0 + (side < 0 ? .5 : 0), hi = t1 - (side > 0 ? .5 : 0), a = s - d / 2, b = s + d / 2;
      face([[a, lo, z0], [a, hi, z0], [b, hi, z0], [b, lo, z0]], LOW, [0, 0, -1]); face([[a, t0, z1], [a, t1, z1], [b, t1, z1], [b, t0, z1]], CAP, [0, 0, 1]);
      [[a, -1], [b, 1]].forEach(function (e) { face([[e[0], lo, z0], [e[0], hi, z0], [e[0], t1, z1], [e[0], t0, z1]], CAP, [e[1], 0, 0]); });
      face([[a, lo, z0], [b, lo, z0], [b, t0, z1], [a, t0, z1]], CAP, [0, -1, -.3]); face([[a, hi, z0], [b, hi, z0], [b, t1, z1], [a, t1, z1]], CAP, [0, 1, -.3]); }
    function pair(s, fN, fS, d) { var D = deck(s), m = mid(s); column(s, m + 6.85, fN, D[1] - CAPS + .05, d); column(s, m - 6.85, fS, D[2] - CAPS + .05, d); cap(s, D[4] + .1, D[3] - 1.5, D[1], d + .5, 1); cap(s, D[5] + 1.5, D[4] - .1, D[2], d + .5, -1); }
    LAND.forEach(function (c) { pair(c[0], c[1], c[2], c[0] === S0 || c[0] === S0 + 333 ? 2.6 : 2.2); });
    for (i = 1; i <= 8; i++) { var s = S0 + STEP * i; strut(s); pair(s, arch(s), arch(s), 1.9); }
    /* four steel box girders as in figure 6: three under the south half, one under the free part of the north half (the map's halves overlap).
       A thin plate over each closes the small gap to the slab; one gray plate closes the step between the halves. */
    var E0 = DECK[0][0], E1 = DECK[DECK.length - 1][0], cut = DECK.map(function (d) { return d[0]; });
    function tub(D, n) { var c = (D[3] + D[5]) / 2, w = (D[3] - D[5]) / 26.8, t = c + w * [-10.33, -3.44, 3.44, 10.33][n], h = n < 3 ? D[2] : D[1]; t = n < 3 ? Math.min(t, D[4] - 1.75) : Math.max(t, D[4] + 1.8); return [[t - 1.65, h - SLAB - GAP], [t - .95, h - GIRDER], [t + .95, h - GIRDER], [t + 1.65, h - SLAB - GAP], [t, h - SLAB - GAP], [t, h - SLAB + .35]]; }
    for (i = 0; i + 1 < cut.length; i++) { var a = cut[i], b = cut[i + 1], C = deck(a), D = deck(b), z = [[a, C[4] - .25, C[2] - SLAB - GAP], [b, D[4] - .25, D[2] - SLAB - GAP], [b, D[4] - .25, D[1] - SLAB + .35], [a, C[4] - .25, C[1] - SLAB + .35]];
      for (var n = 0; n < 4; n++) { var p = tub(C, n), r = tub(D, n); [[0, 1, GIR, [0, -1, -.6]], [1, 2, LOW, [0, 0, -1]], [2, 3, GIR, [0, 1, -.6]], [0, 3, GIR, [0, 0, 1]], [4, 5, LOW, [0, 1, 0]], [4, 5, LOW, [0, -1, 0]]].forEach(function (e) { face([[a, p[e[0]][0], p[e[0]][1]], [a, p[e[1]][0], p[e[1]][1]], [b, r[e[1]][0], r[e[1]][1]], [b, r[e[0]][0], r[e[0]][1]]], e[2], e[3]); }); }
      face(z, GIR, [0, 1, 0]); face(z, GIR, [0, -1, 0]); }
    // the end walls, where the map's roadway comes to land
    [[E0, 1, -9], [E1, -1, -17]].forEach(function (e) { var D = deck(e[0]), a = e[0], b = a + e[1]; [[D[5] + .3, D[4], D[2]], [D[4], D[3] - .3, D[1]]].forEach(function (w) { var h = w[2] - SLAB + .3;
      face([[b, w[0], e[2]], [b, w[1], e[2]], [b, w[1], h], [b, w[0], h]], BLOCK, [e[1], 0, 0]); [[w[0], -1], [w[1], 1]].forEach(function (q) { face([[a, q[0], e[2]], [b, q[0], e[2]], [b, q[0], h], [a, q[0], h]], BLOCK, [0, q[1], 0]); }); }); });
    // the concrete block at each rib's Nevada foot
    [6.85, -6.85].forEach(function (o) { var m = mid(170) + o, h = arch(173.5) + 5, q = [[165.5, m - 3.6], [174.5, m - 3.6], [174.5, m + 3.6], [165.5, m + 3.6]];
      face(q.map(function (e) { return [e[0], e[1], h]; }), BLOCK, [0, 0, 1]); q.forEach(function (e, k) { var g = q[(k + 1) % 4]; face([[e[0], e[1], h - 14], [g[0], g[1], h - 14], [g[0], g[1], h], [e[0], e[1], h]], BLOCK, [g[1] - e[1], e[0] - g[0], 0]); }); });
    // every piece is always drawn: the kit leaves out narrow faces from about 1,500 m on, and these columns and cut corners are narrow
    var res = R.finish(), G = res.body && res.body.geometry; if (G && G.userData.lod && G.index) G.userData.lod = [G.index.count, G.index.count, G.index.count];
    return res;
  }
});
})();
