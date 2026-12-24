/* Landmark: Lee's Family Forum (The Dollar Loan Center until April 2024), the arena on Paseo Verde Parkway, Henderson, 89012. Outside only. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w19.md (2026-12-23).
   - South entrance and the two slanted walls beside it: a Wikimedia Commons photograph of 9 January 2022. North-west front with the present name: two drone pictures of 3 April 2024 on the arena's own site.
   - Cameras fitted by us to the outline of our own map (open map data); the arena's own parking map of 2026 shows the same outline.
   - Assumed: the north-east wall, the east corner, the north entrance's own front below its roof edge, the roof's surface.
   Metres east (x) and north (y) of the map point; heights are read above the paving at the south entrance and lifted by H. */
(function () {
'use strict';
VDMModels.define('L-lees-family-forum', {
  name: 'Lee\'s Family Forum',
  category: 'Tourism',
  lng: -115.08137, lat: 36.0193,
  clear: 0, rot: 0,
  note: 'South side from a Wikimedia Commons photograph of 9 January 2022, north-west front from two drone pictures of April 2024 on the arena\'s own site, all fitted by us to the outline: good to about 1 m in place and half a meter in height. ' +
    'Assumed: the north-east wall, the east corner, the front of the north entrance, the roof surface. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeed6', material: { stone: '#8e9290', glass: '#20282d', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, H = -.7, G = -2.2, q;
    var WALL = P('#7c7e77', .02), PALE = P('#9da19c', .02), BAND = P('#5b6263', .02), JNT = P('#767b79', .01), EDGE = P('#a9aca7', .02), TOWER = P('#3d3d3b', .02), ROOF = P('#83877f', .01), FRAME = P('#a3a7a3', .02), GLASS = P('#1f282d', .03), GLASS2 = P('#2b373c', .03), LIT = P('#9c8f78', .3, '#ffe6c4'), DARK = P('#26282a', .01), NAME = P('#c3c7ca', .05), RED = P('#a32a2c', .06), SHIELD = P('#1f2022', .01), STEEL = P('#8b9399', .02), DECK = P('#8d8a82', .01);
    var A = [-14.3, -60.1], B = [14.6, -57.7], C = [13.8, -52], D = [52.7, 3], E = [46.9, 34.3], N = [15.1, 56.5], M = [13.1, 67.1], T = [-19.2, 61.8], I = [-61.6, 4], J = [-52, -2.8], S = [-48.1, -29.7], L = [-15.8, -51.9];
    // a side from a to b, a on the viewer's left when he stands outside: u runs right, n outward
    function F(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, f = function (u, n) { return [a[0] + dx * u + dy * (n || 0), a[1] + dy * u - dx * (n || 0)]; }; f.L = l; f.n = [dy, -dx, 0]; return f; }
    function strip(p, z0, z1, l) { R.walls(p, z0 + H, z1 + H, l, 0, 0, true); }
    function on(f, a, b, z0, z1, n, l) { strip([f(a, n), f(b, n)], z0, z1, l); }
    function poly(f, p, n, l) { R.facePoly(p.map(function (e) { return [f(e[0], n), e[1] + H]; }), l, { toward: f.n }); }
    function cap(r, z, l, down) { r = K.orient(r, true); if (down) R.cap(r, [], z + H, l, true); else R.asRoof(function () { R.cap(r, [], z + H, l); }); }
    // a wall ring with a light metal edge and the roof a little lower behind it
    function block(r, z0, z, d, l, rf) { r = K.orient(r, true); var i = K.offset(r, .4); R.walls(r, z0 + H, z + H, l, 0); R.asRoof(function () { R.band(r, i, z + H, z + H, EDGE); R.cap(i, [], z - d + H, rf || ROOF); }); R.walls(i.slice().reverse(), z - d + H, z + H, l, 0); }
    function ledge(f, a, b, z0, z1, n0, n1, l, tp) { on(f, a, b, z0, z1, n1, l); strip([f(a, n0), f(a, n1)], z0, z1, l); strip([f(b, n1), f(b, n0)], z0, z1, l); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, tp || l); cap(r, z0, DARK, true); }
    // the flat metal panels: thin joints every .95 m and upright ones; bands: [from, to, low, high]
    function panels(f, a, b, zs, us, bands) { zs.forEach(function (z) { on(f, a, b, z - .025, z + .025, .02, JNT); }); us.forEach(function (u) { on(f, u - .03, u + .03, G, zs[zs.length - 1] + .7, .025, JNT); }); (bands || []).forEach(function (w) { on(f, w[0], w[1], w[2], w[3], .04, BAND); }); }
    // a window band: glass, a middle rail, uprights, now and then a lit pane
    function win(f, a, b, z0, z1, n, lit, rails) { on(f, a, b, z0, z1, .05, GLASS); (rails || [(z0 + z1) / 2]).forEach(function (z) { on(f, a, b, z - .05, z + .05, .09, FRAME); }); on(f, a, b, z0 - .07, z0 + .05, .09, FRAME); for (var k = 0; k <= n; k++) { var u = a + (b - a) * k / n; on(f, u - .05, u + .05, z0, z1, .1, FRAME); } (lit || []).forEach(function (k) { on(f, a + (b - a) * k / n + .1, a + (b - a) * (k + 1) / n - .1, z0 + .1, (z0 + z1) / 2 - .1, .07, LIT); }); }
    var Z10 = [.9, 2, 3.05, 4, 4.95, 5.9, 6.85, 7.75, 8.7, 9.7];

    /* ================= the hall: one ring, 10.65 m high ================= */
    var W = [-9.4, 55.1]; // where the north-west wall, carried on in its own line, meets the north end
    block([L, C, D, E, N, [13.6, 53.6], W, J, S], G, 10.65, .8, WALL);
    // the raised middle: its front is one face with the wall between 18 and 61 m from the north, then it stands back
    var X = F(W, J), u0 = X.L - 54.5, u1 = X.L - 11.5;
    block([X(u0, .03), X(u1, .03), X(u1, -2.2), [-36, -14], [-12, -40.6], [8, -38.5], [11, -34], [31, 13], [30, 28], [12, 46], [-8, 47.5], X(u0 - 3.2, -3)], 9.7, 12.4, .6, WALL);
    block([[13.3, -50.7], [39.5, -13.7], [28, -5.6], [2, -42]], 9.7, 11.2, .4, WALL); // the lower step along the south-east wall

    /* the south-west wall */
    var SW = F(S, L); panels(SW, 0, SW.L, Z10, [4.2, 8.3, 15.4, 22.7, 29.7, 34.4], [[0, 8.3, 9.7, 10.5], [0, 8.3, 6.85, 7.75], [0, 8.3, 3.05, 4], [29.7, SW.L, 9.7, 10.5], [29.7, SW.L, 6.85, 7.75], [29.7, SW.L, 3.05, 4]]);
    win(SW, 8.6, 29.7, 5.95, 7.75, 9, [6]); win(SW, 8.6, 29.7, 1.2, 3, 9, [2]);
    /* the south-east wall */
    var SE = F(C, D); panels(SE, 0, SE.L, Z10, [6.3, 11.8, 17, 22.9, 29.5, 36.5, 44, 50.3, 58.8], [[0, 17, 9.05, 9.8], [0, 17, 6.5, 7.4], [0, 17, 2.95, 4], [50.3, SE.L, 9.6, 10.4], [50.3, SE.L, 6.75, 7.75], [50.3, SE.L, 3.1, 4.05]]);
    win(SE, 22.9, 43.9, 5.8, 7.6, 9, [1]); win(SE, 22.9, 43.9, 1.15, 2.95, 9, [5]);
    /* the west wall, from the corner of the front to the slanted wall */
    var WW = F(J, S); panels(WW, 0, WW.L, Z10, [6.6, 13.5, 20.4], [[0, 6.6, 9.6, 10.4], [0, 6.6, 6.95, 7.75], [20.4, WW.L, 9.7, 10.5], [20.4, WW.L, 7, 7.9], [20.4, WW.L, 3.5, 4.35]]);
    /* the east corner and the north-east wall: assumed, plain panels and the same dark bands at their ends */
    var EA = F(D, E), NE = F(E, N); panels(EA, 0, EA.L, Z10, [8, 16, 24], [[0, 8, 9.7, 10.5], [0, 8, 6.85, 7.75], [0, 8, 3.05, 4], [24, EA.L, 9.7, 10.5], [24, EA.L, 6.85, 7.75], [24, EA.L, 3.05, 4]]); panels(NE, 0, NE.L, Z10, [8, 19.4, 30.8], [[0, 8, 9.7, 10.5], [0, 8, 6.85, 7.75], [0, 8, 3.05, 4]]);

    /* ================= the south entrance: a low glass house in two halves, the dark tower over it ================= */
    var SB = F(A, B), m = 12.5;
    block([A, SB(m, 0), SB(m, -9), [-14.6, -51.5]], G, 5.35, .5, PALE); block([SB(m, .9), SB(SB.L, .9), [13.6, -51.9], SB(m, -9)], G, 5.4, .5, PALE);
    on(SB, 0, m, 4.4, 4.45, .02, JNT); on(SB, m, SB.L, 4.4, 4.45, .92, JNT);
    on(SB, .1, m - .1, G, 3.5, .05, GLASS); on(SB, .1, m - .1, 2.6, 2.72, .1, FRAME); for (q = 0; q <= 6; q++) on(SB, .15 + q * 2.03, .27 + q * 2.03, G, 3.5, .1, FRAME); for (q = 0; q < 10; q++) { on(SB, 1.3 + q * 1.1, 1.42 + q * 1.1, G, 2.6, .12, FRAME); } on(SB, 6.4, 8.2, .3, 2.5, .08, LIT);
    var SR = function (u, n) { return SB(u, (n || 0) + .9); }; on(SR, m + .2, 28.9, G, 3.5, .05, GLASS); [.95, 1.75, 2.65].forEach(function (z) { on(SR, m + .2, 28.9, z - .05, z + .05, .09, FRAME); }); [12.8, 15.4, 18.1, 20, 22.8, 25.5, 28.8].forEach(function (u) { on(SR, u - .06, u + .06, G, 3.5, .1, FRAME); }); on(SR, 18.2, 19.9, G, 2.6, .08, DARK); on(SR, 22.9, 25.4, 1.8, 2.6, .08, LIT);
    var SM = F(L, C); on(SM, 0, 7.9, 9.65, 10.5, .04, BAND); on(SM, 0, 7.9, 6.9, 7.75, .04, BAND); on(SM, 23.6, SM.L, 9.1, 9.9, .04, BAND); on(SM, 23.6, SM.L, 6.4, 7.25, .04, BAND); [8.7, 5.9].forEach(function (z) { on(SM, 0, SM.L, z, z + .05, .02, JNT); });
    // the tower and the hockey team's shield
    block([[0, -52.5], [7.8, -52.5], [7.8, -44.4], [0, -44.4]], 5, 12.45, .5, TOWER, DARK);
    function shield(f, c, z) { function sh(w, b, t, n, l) { poly(f, [[c, z - b], [c + w * .55, z - b * .72], [c + w, z - b * .3], [c + w, z + t], [c + w * .3, z + t], [c, z + t + .45 * w], [c - w * .3, z + t], [c - w, z + t], [c - w, z - b * .3], [c - w * .55, z - b * .72]], n, l); }
      sh(1.75, 2.35, 1.45, .3, STEEL); sh(1.58, 2.15, 1.3, .34, SHIELD);
      [-1, 1].forEach(function (s) { var g = function (a) { return a.map(function (e) { return [c + s * e[0], z + e[1]]; }); }; poly(f, g([[.25, 1.35], [.85, .95], [.8, -.1], [.45, -1.35], [.18, -1.2], [.22, .3]]), .38, STEEL); poly(f, g([[.45, 1.25], [1, 2], [1.05, 1.1], [.8, .9]]), .38, STEEL); }); poly(f, [[c - .45, z - 1.75], [c, z - 2.05], [c + .45, z - 1.75], [c + .35, z - 1.5], [c - .35, z - 1.5]], .38, STEEL); }
    shield(F([0, -52.5], [7.8, -52.5]), 3.95, 9.25);

    /* ================= the north-west front on the plaza: the low front house, the terrace, the big name ================= */
    // measured along the front line from its north end, so it is turned: 0 at the west corner here
    var FL = F(T, I), V = F(T, I), l = FL.L; // as seen from the plaza the north end is on the left
    // left house with the restaurant, right house with the store and the ticket office, the lower terrace between
    function back(a) { return V(a, -11.6); }
    block([V(0), V(26), back(26), back(6), [-8, 53.6], [13.5, 55.5], N, M], G, 7.65, .7, WALL);
    block([V(52), V(l), J, back(52)], G, 7.7, .7, WALL);
    strip([V(26), V(52)], G, 6.1, WALL); cap([V(26), V(52), V(52, -.35), V(26, -.35)], 6.1, EDGE); strip([V(52, -.35), V(26, -.35)], 4.9, 6.1, WALL); cap([V(26, -.35), V(52, -.35), back(52), back(26)], 4.95, DECK);
    // glass and doors along the ground
    on(V, 10.5, 71.6, G, 3.85, .05, GLASS); [1.05, 2.03, 3].forEach(function (z) { on(V, 10.5, 32.2, z - .05, z + .05, .09, FRAME); on(V, 43.8, 71.6, z - .05, z + .05, .09, FRAME); }); [10.5, 21, 24.4, 27.6, 32.2, 43.8, 47, 50, 53, 56, 59, 62, 65, 68, 71.6].forEach(function (u) { on(V, u - .06, u + .06, G, 3.85, .1, FRAME); });
    ledge(V, 13.1, 13.4, G, 4, 0, .3, FRAME); ledge(V, 20.8, 21.1, G, 4, 0, .3, FRAME); ledge(V, 13.1, 21.1, 3.75, 4, 0, .3, FRAME); [15.2, 17.1, 19].forEach(function (u) { on(V, u - .05, u + .05, G, 3.75, .1, FRAME); }); on(V, 32.2, 43.8, 2.95, 3.07, .09, FRAME); for (q = 0; q <= 12; q++) on(V, 32.2 + q * .96, 32.33 + q * .96, G, 3, .1, FRAME);
    [[15.3, 17], [34.3, 35.9], [40, 41.6], [56.2, 58.8]].forEach(function (a) { on(V, a[0], a[1], .3, 1.95, .07, LIT); });
    [[22.1, 24.2], [28.4, 30.4], [56.2, 58.4], [66, 67.1]].forEach(function (a) { [a[0], a[1]].forEach(function (u) { on(V, u - .08, u + .08, G, 2.95, .12, FRAME); }); on(V, a[0], a[1], 2.87, 3.02, .12, FRAME); });
    ledge(V, 31.5, 44.3, 4, 4.45, 0, 2.2, DARK, EDGE);
    // panels, dark bands, the black panel with the red name
    [4.95, 5.9, 6.85].forEach(function (z) { on(V, 0, 26, z, z + .05, .02, JNT); on(V, 52, l, z, z + .05, .02, JNT); }); on(V, 26, 52, 4.95, 5, .02, JNT); [2.7, 10.5, 60.5, 68.4].forEach(function (u) { on(V, u - .03, u + .03, 3.9, 7.6, .025, JNT); });
    [[0, 2.7, 6.65, 7.45], [0, 10.5, 3, 3.8], [10.5, 18.3, 5.8, 6.65], [52, 60.4, 6.95, 7.65], [60.4, 68.4, 6, 6.95], [68.4, l, 6.95, 7.65]].forEach(function (w) { on(V, w[0], w[1], w[2], w[3], .06, BAND); });
    ledge(V, 18.5, 26, 3.9, 7.62, 0, .25, SHIELD);
    // the main wall over the terrace: a band of glass, the name
    var U = F(W, J), o = U.L - 73.2 + .4; function mu(s) { return s + o; }
    on(U, mu(26), mu(52), 5.6, 7.15, .06, GLASS); for (q = 0; q <= 10; q++) on(U, mu(26) + q * 2.6 - .05, mu(26) + q * 2.6 + .05, 5, 7.15, .1, FRAME); on(U, mu(41.7), mu(44.1), 5.7, 7, .08, LIT);
    [8, 8.85, 10.7, 11.55].forEach(function (z) { on(U, z > 10.6 ? u0 : mu(16), z > 10.6 ? u1 : mu(61), z, z + .05, .06, JNT); }); on(U, mu(60), mu(68), 9.7, 10.6, .06, BAND); on(U, mu(6), mu(18), 9.7, 10.4, .04, BAND);
    // letters in a grid 0..1 high; r: a bar [x0, y0, x1, y1], p: a slanted piece
    var A1 = [[0, 0, 1.05, .16], [.18, 0, .46, 1], [0, .84, .64, 1], [.85, 0, 1.05, .38]], F1 = [[0, 0, .64, .16], [.18, 0, .46, 1], [0, .84, 1, 1], [.8, .62, 1, 1], [.46, .44, .74, .58]], e1 = [[0, .1, .26, .62], [.12, 0, .8, .15], [.12, .58, .72, .72], [.6, .3, .84, .62], [.12, .3, .84, .42]], s1 = [[.04, 0, .62, .15], [.46, .08, .7, .38], [.08, .3, .62, .43], [0, .38, .24, .64], [.08, .58, .66, .72]], a1 = [[.08, .58, .66, .72], [.52, 0, .78, .64], [0, .06, .24, .34], [.1, 0, .52, .13], [.1, .3, .52, .42], [.78, 0, .9, .13]], m1 = [[0, 0, .5, .13], [.1, 0, .36, .72], [0, .59, .36, .72], [.36, .56, 1.3, .72], [.62, 0, .88, .6], [.56, 0, .94, .13], [1.14, 0, 1.4, .62], [1.08, 0, 1.5, .13]],
      i1 = [[0, 0, .5, .13], [.12, 0, .38, .72], [0, .59, .38, .72], [.1, .8, .38, 1]], l1 = [[0, 0, .5, .13], [.12, 0, .38, 1], [0, .87, .38, 1]], o1 = [[0, .1, .26, .62], [.6, .1, .86, .62], [.12, 0, .74, .15], [.12, .57, .74, .72]], r1 = [[0, 0, .54, .13], [.1, 0, .38, .72], [0, .59, .38, .72], [.38, .5, .76, .72]], u1l = [[0, .59, .36, .72], [.1, .08, .36, .72], [.2, 0, .76, .15], [.64, 0, .9, .72], [.9, 0, 1, .13], [.54, .59, .9, .72]], y1 = [[0, .59, .44, .72], [.54, .59, .96, .72], 'p', [[.1, .62], [.38, .62], [.62, 0], [.4, 0]], 'p', [[.84, .62], [.6, .62], [.2, -.26], [.46, -.26]], [.04, -.26, .4, -.12]], ap = [[.06, .72, .28, 1]];
    function glyph(f, gl, x, z, w, h, n, l) { for (var k = 0; k < gl.length; k++) { if (gl[k] === 'p') { k += 1; poly(f, gl[k].map(function (e) { return [x + e[0] * w, z + e[1] * h]; }), n, l); } else on(f, x + gl[k][0] * w, x + gl[k][2] * w, z + gl[k][1] * h, z + gl[k][3] * h, n + k * .012, l); } }
    function word(f, list, x, z, w, h, n, l) { list.forEach(function (g) { if (typeof g === 'number') { x += g * w; return; } glyph(f, g[0], x, z, w, h, n, l); x += g[1] * w; }); }
    word(U, [[A1, 1.12], [e1, .93], [e1, .9], [ap, .34], [s1, .78], .5, [F1, 1.05], [a1, .97], [m1, 1.57], [i1, .57], [l1, .57], [y1, 1], .45, [F1, 1.02], [o1, .95], [r1, .82], [u1l, 1.07], [m1, 1.5]], mu(24), 9.08, 1.77, 1.65, .4, NAME);
    word(V, [[A1, 1.05], [e1, .9], [e1, .88], [ap, .3], [s1, .7]], 19.95, 5.35, 1.15, 1.75, .3, RED); on(V, 20, 24.5, 4.95, 5.13, .3, RED); on(V, 20, 24.5, 4.35, 4.6, .3, NAME);
    // the pale screen on the roof of the left house
    ledge(V, 1, 15.2, 7.6, 9.9, -11, -8, PALE, ROOF);

    /* the north entrance: its roof edge and tower are photographed, its lower front is assumed to be glass like the south one */
    var NB = F(M, T); [4.95, 5.9, 6.85].forEach(function (z) { on(NB, 0, NB.L, z, z + .05, .02, JNT); }); [[0, 7, 6.65, 7.45], [22, NB.L, 6.65, 7.45], [0, 7, 3.05, 3.85], [22, NB.L, 3.05, 3.85]].forEach(function (w) { on(NB, w[0], w[1], w[2], w[3], .05, BAND); });
    block([[4.4, 52], [-6.9, 50.2], [-5.7, 42.1], [5.6, 43.9]], 7, 14.5, .5, TOWER, DARK); shield(F([4.4, 52], [-6.9, 50.2]), 5.7, 11.4);

    /* the six date palms of the plaza */
    [[-59.6, 50.2], [-68, 38.1], [-74.4, 60.7], [-82.7, 48.9], [-87.7, 69.8], [-96, 58.6]].forEach(function (p) { R.palm(p[0], p[1], { h: 9.3, y0: -1.6 }); });

    var r = R.finish();
    r.masks = [K.orient([A, B, [14.2, -51.5], D, E, N, M, T, I, J, S, L], true)];
    // three of the map's own trees stand with their trunks at the east walls
    r.plants = [[49.9, 21.1], [51, 13.4], [41.8, -12.6]].map(function (p) { return [[p[0] - 1, p[1] - 1], [p[0] + 1, p[1] - 1], [p[0] + 1, p[1] + 1], [p[0] - 1, p[1] + 1]]; });
    return r;
  }
});
})();
