/* Landmark: the Horn Theater (Main Horn Wing) of the College of Southern Nevada's North Las Vegas campus, 3200 East Cheyenne Avenue.
   Not a project: no dot, no card. Sources and every figure: models/notes-college.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The college's own campus map draws the Main Horn Wing in the same shape.
   - Look and heights: ONE Wikimedia Commons photograph of 10 July 2011, from the south-west. Five upright edges in it fall on five corners of the outline.
   x is meters east, y meters north of the zero point. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-csn-horn-theater', {
  name: 'College of Southern Nevada, Horn Theater',
  category: 'Non-Tourism',
  lng: -115.1050, lat: 36.2205,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The south-west and south sides, the entrance, the teal roofs and the front of the stage house are measured on one photograph of 2011, good to about 1 m near the entrance and 2 m at the stage house. ' +
    'ASSUMED: how far back the stage house stands and how deep it is, and the whole north and east sides, which no photograph shows and which are drawn plain. The show titles on the entrance board are left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0d6', material: { stone: '#aca79c', glass: '#22333c', coat: .35, light: '#ffe6b8' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var GRN = P('#69746a'), GRN2 = P('#4f625c'), PNK = P('#87574f'), DRD = P('#744540'), ORA = P('#b57f4c'), PAL = P('#9c8274'), TEAL = P('#5d7273', .05), SEAM = P('#46595b', .03), CMU = P('#85807a'), CMU2 = P('#6d6963', .01), TRIM = P('#c3b9a8'), DARK = P('#20242a', .01), BLUE = P('#2d4a78'), BRD = P('#b9b7a4', .03), PANE = P('#b9b8a6', .05), JO = P('#5f5a54', .01), ROOF = R.L.concrete(.01, '#8b8780');
    var i, r3 = [[-52, 125.9], [-52, 124.9], [-50.1, 123], [-52, 120.6], [-58.3, 126.4], [-61.6, 122.5], [-61.6, 101.4], [-58.7, 98.5], [-60.2, 96.6], [-61.6, 98], [-61.6, 87.5], [-60.7, 86.5], [-60.7, 87.5], [-55.8, 87.5], [-55.8, 79.8], [-57.8, 79.8], [-36.1, 57.7], [-21.6, 57.7], [-19.7, 55.7], [-17.7, 57.7], [-15.8, 55.3], [-4.7, 55.3], [-6.2, 56.2], [.6, 63], [1.1, 64.4], [-5.7, 64.4], [-8.6, 67.3], [-.4, 75], [3, 72.1], [3, 87.9], [3.5, 88.9], [2.5, 89.4], [3, 105.7], [-6.7, 105.7], [-20.6, 119.6], [-19.2, 121.1], [-19.2, 136.4], [-24, 140.8], [-24, 142.2], [-34.1, 142.2], [-34.6, 134], [-43.3, 134]];
    function Q(p, L, d) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, { toward: d }); }
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    /* a wall piece whose top climbs from t0 to t1, with a pale coping */
    function slope(f, s0, s1, o, y0, t0, t1, L, cop) { var a = f.at(s0, o), b = f.at(s1, o); Q([[a[0], a[1], y0], [b[0], b[1], y0], [b[0], b[1], t1], [a[0], a[1], t0]], L, f.n); if (cop) R.member([a[0], a[1], t0 + .04], [b[0], b[1], t1 + .04], .4, .12, TRIM); }
    /* a teal metal roof triangle with its standing seams: lines d apart along direction (dx, dy) */
    function metal(t, dx, dy, d) {
      R.asRoof(function () { Q(t, TEAL, [0, 0, 1]); });
      var a = t[0], b = t[1], c = t[2], D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      function z(x, y) { var u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / D, v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / D; return a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]) + .05; }
      var nx = -dy, ny = dx, w = t.map(function (p) { return p[0] * nx + p[1] * ny; }), lo = Math.min(w[0], w[1], w[2]);
      for (var n = 0; n < 46; n++) { var k = Math.ceil(lo / d) * d + n * d, h = [];
        for (var e = 0; e < 3; e++) { var p = t[e], q = t[(e + 1) % 3], g = w[(e + 1) % 3] - w[e], s = Math.abs(g) < 1e-6 ? -1 : (k - w[e]) / g; if (s >= 0 && s < 1) h.push([p[0] + s * (q[0] - p[0]), p[1] + s * (q[1] - p[1])]); }
        if (h.length === 2 && Math.hypot(h[0][0] - h[1][0], h[0][1] - h[1][1]) > .3) { var o = .05, m = h[0], j = h[1]; Q([[m[0] - nx * o, m[1] - ny * o, z(m[0], m[1])], [m[0] + nx * o, m[1] + ny * o, z(m[0], m[1])], [j[0] + nx * o, j[1] + ny * o, z(j[0], j[1])], [j[0] - nx * o, j[1] - ny * o, z(j[0], j[1])]], SEAM, [0, 0, 1]); } }
    }

    /* ================= the entrance side, which looks south-west ================= */
    var A = fc([-57.8, 79.8], [-36.1, 57.7]), LA = A.l, BA = 4.3, BB = 2.45, IN = -3.2;
    slope(A, 0, 7.3, 0, BA, 5.5, 7.9, ORA, 1); flat(A, 7.2, 8.8, .12, BA, 9.55, PAL); slope(A, 8.8, 21.5, 0, BA, 6.9, 6.4, ORA, 1); flat(A, 0, 21.5, .1, BB, BA, PNK); flat(A, 0, 21.5, .16, BA - .06, BA + .06, JO);
    [3.6, 13, 17.2].forEach(function (s) { flat(A, s - .02, s + .02, .02, BA, 6.3, JO); });
    slope(A, 21.5, LA, 0, 3.8, 6.4, 7.1, GRN, 1); flat(A, 21.5, 23.4, .02, 2.6, 3.8, GRN); flat(A, 23.4, LA, 0, 0, 3.8, CMU); flat(A, 23.38, 23.42, .03, 2.6, 6.5, JO);
    for (i = 1; i < 9; i++) flat(A, 23.4, LA, .012, i * .406 - .015, i * .406 + .015, CMU2);
    [[24.6, .16], [24.95, .16], [27.2, .2], [27.65, .2]].forEach(function (w) { flat(A, w[0], w[0] + w[1], .03, .3, 2.6, DARK); });
    /* the wide entrance under the board: a wall set back behind it, with its doors */
    flat(A, 0, 23.4, IN, 0, BB, CMU); [[1.7, 2.9], [7.6, 9], [14, 15.4], [16.9, 21.2]].forEach(function (s) { flat(A, s[0], s[1], IN + .04, 0, 2.2, DARK); }); [[9.4, 9.6], [12.2, 12.4], [12.7, 12.9]].forEach(function (s) { flat(A, s[0], s[1], IN + .04, .3, 2.2, DARK); });
    var e0 = A.at(0, .1), e1 = A.at(21.5, .1), e2 = A.at(21.5, IN), e3 = A.at(0, IN), e4 = A.at(23.4, 0), e5 = A.at(23.4, IN); R.cap([e0, e1, e2, e3], [], BB, JO, true); R.cap([A.at(21.5, 0), e4, e5, e2], [], 2.6, JO, true); Q([[e4[0], e4[1], 0], [e5[0], e5[1], 0], [e5[0], e5[1], 2.6], [e4[0], e4[1], 2.6]], CMU, [-.7, .7, 0]);
    /* the board: a blue panel at each end, the show titles left off */
    var b0 = A.at(3.5, .1), b1 = A.at(18.1, .1); flat(A, 3.5, 18.1, .5, 2.4, 4.2, TRIM); flat(A, 5.4, 16.1, .53, 2.52, 4.08, BRD); [[3.62, 5.3], [16.25, 17.98]].forEach(function (s) { flat(A, s[0], s[1], .54, 2.52, 4.08, BLUE); }); for (i = 0; i < 4; i++) flat(A, 5.7, 15.8, .54, 2.86 + i * .33, 2.87 + i * .33, JO);
    [[3.5, -1], [18.1, 1]].forEach(function (s) { var p = A.at(s[0], .1), q = A.at(s[0], .5); Q([[p[0], p[1], 2.4], [q[0], q[1], 2.4], [q[0], q[1], 4.2], [p[0], p[1], 4.2]], TRIM, [.7 * s[1], -.7 * s[1], 0]); }); R.cap([A.at(3.5, .5), A.at(18.1, .5), b1, b0], [], 4.2, TRIM); R.cap([A.at(3.5, .5), A.at(18.1, .5), b1, b0], [], 2.4, JO, true);

    /* ================= the south side: a wall that climbs to the east in three colors ================= */
    var SO = [[16, 7.1, 8.55, ORA], [17, 8.55, 9.3, PAL], [18, 9.3, 9.9, PAL], [19, 9.9, 10.35, PNK], [20, 10.35, 11.9, PNK], [21, 11.9, 11.9, PNK], [22, 11.9, 11.9, PNK]];
    SO.forEach(function (e) { var f = fc(r3[e[0]], r3[e[0] + 1]); flat(f, 0, f.l, 0, 0, 3.8, CMU); slope(f, 0, f.l, 0, 3.8, e[1], e[2], e[3], e[0] < 21); for (i = 1; i < 5; i++) flat(f, 0, f.l, .012, i * .812 - .015, i * .812 + .015, CMU2); });
    var S1 = fc(r3[16], r3[17]), S2 = fc(r3[20], r3[21]); [2.6, 6.2, 9.8].forEach(function (s) { flat(S1, s, s + .25, .03, .3, 2.6, DARK); }); [2, 5, 8].forEach(function (s) { flat(S2, s, s + .25, .03, .3, 2.6, DARK); });

    /* ================= the west side ================= */
    [[5, GRN], [6, GRN], [7, PAL], [8, PAL], [9, 0], [10, DRD], [11, DRD], [12, GRN], [13, GRN], [14, GRN]].forEach(function (e) { var f = fc(r3[e[0]], r3[e[0] + 1]); flat(f, 0, f.l, 0, 0, 2.2, CMU); if (e[1]) flat(f, 0, f.l, 0, 2.2, 5.6, e[1]); else { flat(f, 0, 4, 0, 2.2, 5.6, PAL); flat(f, 4, 7.6, 0, 2.2, 5.6, ORA); flat(f, 7.6, f.l, 0, 2.2, 5.6, DRD); } });
    /* the sides no photograph shows: plain */
    [0, 1, 2, 3, 4, 34, 35, 36, 37, 38, 39, 40, 41].forEach(function (n) { var f = fc(r3[n], r3[(n + 1) % 42]); flat(f, 0, f.l, 0, 0, 2.2, CMU); flat(f, 0, f.l, 0, 2.2, 7, GRN); });
    [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33].forEach(function (n) { var f = fc(r3[n], r3[n + 1]); flat(f, 0, f.l, 0, 0, 3.8, CMU); flat(f, 0, f.l, 0, 3.8, n < 27 ? 11.9 : 9.4, PNK); });

    /* ================= the roofs ================= */
    var E1 = [-51.6, 73.5, 6.9], E2 = [-42.7, 64.5, 6.4], E3 = [-36.1, 57.7, 7.1], T1 = [-21.6, 57.7, 8.55], T2 = [-15.8, 55.3, 10.35], T3 = [-4.7, 55.3, 11.9], H0 = [-31.5, 88.6, 12], H1 = [-12.7, 69.5, 15], H2 = [-3.1, 59.8, 11.85];
    [[E1, E2, H0], [E2, H1, H0], [E2, E3, H1], [E3, T1, H1], [T1, T2, H1], [T2, T3, H1], [T3, H2, H1]].forEach(function (t) { metal(t, .999, -.045, .95); });
    Q([[-21.6, 57.7, 8.55], [-19.7, 55.7, 9.3], [-17.7, 57.7, 9.9]], TEAL, [0, 0, 1]);
    metal([E1, H0, [-50, 81.5, 9.4]], 1, 0, .95);
    /* the upper green wall goes straight on over the recess with the pale gate */
    var GW = fc([-61.6, 87.5], [-57.8, 79.8]); flat(GW, 0, 1.2, .02, 2.2, 5.6, DRD); flat(GW, 1.2, GW.l, .02, 2.2, 5.55, GRN); R.cap([[-61.6, 87.5], [-57.8, 79.8], [-55.8, 79.8], [-55.8, 87.5]], [], 2.25, JO, true); for (i = 0; i < 12; i++) { var gp = GW.at(1.4 + i * .6, -.3); R.member([gp[0], gp[1], .1], [gp[0], gp[1], 2.2], .07, .07, TRIM); }
    /* the lower roof on the west, the long row of white panes, the roof above it */
    var W0 = [-61.6, 87.5, 5.6], W1 = [-61.6, 121, 5.6], C0 = [-50, 79.6, 8], C1 = [-50, 121, 5.75], A0 = [-57.8, 79.8, 5.5], A1 = [-52.8, 74.7, 7.9];
    metal([W0, C0, W1], 1, 0, .95); metal([C0, C1, W1], 1, 0, .95); metal([A0, A1, C0], 1, 0, .95); metal([A0, C0, W0], 1, 0, .95);
    var CL = fc([-50, 121], [-50, 79.6]); Q([[-50, 121, 5.75], [-50, 79.6, 8], [-50, 79.6, 9.4], [-50, 121, 9.4]], PANE, [-1, 0, 0]); R.member([-50, 121, 9.42], [-50, 79.6, 9.42], .3, .25, DARK); R.member([-50, 121, 5.8], [-50, 79.6, 8.05], .2, .15, DARK);
    for (i = 0; i < 27; i++) { var yc = 80.6 + (i >> 1) * 3 + (i % 2 ? 1.9 : 0); R.member([-50.05, yc, 8 - (yc - 79.6) * .0543], [-50.05, yc, 9.4], .12, .12, DARK); }
    metal([[-50, 81.5, 9.4], H0, [-50, 121, 9.4]], 1, 0, .95); metal([H0, [-20.6, 119.6, 9.4], [-50, 121, 9.4]], 1, 0, .95);
    R.asRoof(function () { R.cap([[-31.5, 90.7], [-11, 90.7], [-1, 80.7], [3, 80.7], [3, 105.7], [-6.7, 105.7], [-20.6, 119.6]], [], 9.38, ROOF); R.cap([[-12.4, 69.3], [-8.6, 67.3], [-.4, 75], [3, 72.1], [3, 80.7], [-1, 80.7]], [], 9.4, ROOF);
      R.cap([[-50, 121], [-52, 124.9], [-52, 125.9], [-43.3, 134], [-34.6, 134], [-34.1, 142.2], [-24, 142.2], [-24, 140.8], [-19.2, 136.4], [-19.2, 121.1], [-20.6, 119.6]].reverse(), [], 7, ROOF); R.cap([[-61.6, 122.5], [-58.3, 126.4], [-52, 120.6], [-50, 121], [-50, 120.4], [-61.6, 120.4]].reverse(), [], 5.62, ROOF); });
    Q([[-50, 121, 7], [-20.6, 119.6, 7], [-20.6, 119.6, 9.4], [-50, 121, 9.4]], PNK, [0, 1, 0]);

    /* ================= the small glass-roofed box behind the entrance ================= */
    var Lb = [[-52.8, 74.7, 9.5], [-51.7, 73.6, 9.6], [-42.8, 73.6, 10.9], [-42.8, 81.5, 11], [-52.8, 81.5, 10.1]], LC = [PAL, GRN, GRN, DRD, DRD], LN = [[-1, -1, 0], [0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]];
    for (i = 0; i < 5; i++) { var p = Lb[i], q = Lb[(i + 1) % 5]; Q([[p[0], p[1], 4.4], [q[0], q[1], 4.4], q, p], LC[i], LN[i]); }
    [[0, 1, 2], [0, 2, 3], [0, 3, 4]].forEach(function (t) { R.asRoof(function () { Q(t.map(function (n) { return Lb[n]; }), DRD, [0, 0, 1]); }); });
    var G0 = [-52.2, 75.2, 9.75], G1 = [-43.6, 80.8, 11.05], G2 = [-52.2, 80.8, 10.35]; Q([G0, G1, G2], PANE, [0, 0, 1]); [[G0, G1], [G1, G2], [G2, G0]].forEach(function (e) { R.member(e[0], e[1], .2, .16, DARK); }); for (i = 1; i < 5; i++) { var k = i / 5; R.member([G0[0], G0[1] + 5.6 * k, 9.78 + .6 * k], [G0[0] + 8.6 * k, G0[1] + 5.6 * k, 9.78 + 1.3 * k], .1, .08, DARK); }

    /* ================= the stage house, and the lower block beside it ================= */
    var F0 = [-31.5, 88.6], F1 = [-12.4, 69.3], SH = fc(F0, F1), n = SH.n;
    Q([[F0[0], F0[1], 8], [F1[0], F1[1], 8], [F1[0], F1[1], 16.8], [F0[0], F0[1], 18.4]], PNK, n); Q([[F0[0], F0[1], 18.4], [F1[0], F1[1], 16.8], [F1[0], F1[1], 20.7], [F0[0], F0[1], 19.5]], GRN2, n);
    [6.7, 20.4].forEach(function (s) { flat(SH, s - .03, s + .03, .02, 13, 17, JO); });
    Q([[-31.5, 90.7, 8], [-31.5, 88.6, 8], [-31.5, 88.6, 18.4], [-31.5, 90.7, 15.3]], PNK, [-1, 0, 0]); Q([[-31.5, 88.6, 18.4], [-31.5, 90.7, 15.3], [-31.5, 90.7, 18.6], [-31.5, 88.6, 19.5]], GRN2, [-1, 0, 0]);
    var HB = [[-12.4, 69.3, 20.7], [-1, 80.7, 20.7], [-11, 90.7, 19.4], [-31.5, 90.7, 18.6]]; for (i = 0; i < 3; i++) { var a = HB[i], b = HB[i + 1]; Q([[a[0], a[1], 8], [b[0], b[1], 8], b, a], GRN2, [b[1] - a[1], a[0] - b[0], 0]); }
    R.asRoof(function () { [[[-31.5, 88.6, 19.4], [-12.4, 69.3, 20.6], [-1, 80.7, 20.6]], [[-31.5, 88.6, 19.4], [-1, 80.7, 20.6], [-11, 90.7, 19.3]], [[-31.5, 88.6, 19.4], [-11, 90.7, 19.3], [-31.5, 90.7, 18.5]]].forEach(function (t) { Q(t, ROOF, [0, 0, 1]); }); });
    var B0 = [-12.4, 69.2], B1 = [-3.1, 59.8], BF = fc(B0, B1), M = BF.at(6.9, 0); Q([[B0[0], B0[1], 9], [M[0], M[1], 9], [M[0], M[1], 16.2], [B0[0], B0[1], 16.8]], PAL, n); Q([[M[0], M[1], 9], [B1[0], B1[1], 9], [B1[0], B1[1], 16], [M[0], M[1], 16.2]], ORA, n);
    var BK = [[-3.1, 59.8, 16], [.6, 63, 16], [1.1, 64.4, 16], [-5.7, 64.4, 16.3], [-8.6, 67.3, 16.6], [-6, 74, 16.8], [-7.7, 74, 16.8]]; for (i = 0; i < 6; i++) { var c = BK[i], d = BK[i + 1]; var zb = i < 5 ? 11.85 : 9; Q([[c[0], c[1], zb], [d[0], d[1], zb], d, c], i < 1 ? ORA : PAL, [d[1] - c[1], c[0] - d[0], 0]); }
    R.asRoof(function () { [[[-12.4, 69.2, 16.7], [-3.1, 59.8, 15.95], [-5.7, 64.4, 16.2]], [[-3.1, 59.8, 15.95], [.6, 63, 15.95], [-5.7, 64.4, 16.2]], [[.6, 63, 15.95], [1.1, 64.4, 15.95], [-5.7, 64.4, 16.2]], [[-12.4, 69.2, 16.7], [-5.7, 64.4, 16.2], [-8.6, 67.3, 16.5]], [[-12.4, 69.2, 16.7], [-8.6, 67.3, 16.5], [-6, 74, 16.7]], [[-12.4, 69.2, 16.7], [-6, 74, 16.7], [-7.7, 74, 16.7]]].forEach(function (t) { Q(t, ROOF, [0, 0, 1]); }); });

    var r = R.finish();
    r.masks = [[[-52.6, 126.4], [-58.5, 127.2], [-62.2, 122.8], [-62.2, 87.2], [-58.6, 79.8], [-36.4, 57], [-21.4, 57], [-19.7, 55], [-4, 54.7], [1.2, 62.8], [1.5, 64.7], [-5.4, 64.9], [-7.9, 67.3], [-.4, 74.3], [3, 71.6], [3.2, 105.9], [-6.5, 106.2], [-19.9, 119.6], [-18.6, 120.9], [-18.6, 136.7], [-23.5, 141.2], [-23.5, 142.7], [-34.6, 142.7], [-35.1, 134.5], [-43.5, 134.5]]];
    if (/[?&]lmstats=(1|csn-horn-theater)/.test(location.search)) console.log('LMSTATS L-csn-horn-theater ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
