/* Landmark: The Boulevard mall, Maryland Parkway, 89169: the main entrance with its two flared columns, the old middle of the mall and its north end. Not a project: no dot, no card.
   The south end (Macy's, Dillard's and the wing of 1992) is its own model, l-boulevard-mall-south.js.
   Sources, every figure and its error: models/notes-zip-w23.md (2026-12-23).
   - Outline: as our own map draws it (open map data). Which part is which store: the mall's own floor plan (about 2022), laid on the outline by us, good to about 1.4 m.
   - Heights and fronts: pictures published 5 October 2024 (day taken not known) and three pictures of 21 December 2019, the cameras fitted by us. The entrance is good to about .3 m, the shop fronts to about 1 m, the rest to about 1.5 m.
   - Assumed: the back edge of the entrance roof, the plain walls no picture shows, the roofs (no picture shows them), the walls of the loading yard.
   - No shop names and no emblems. The mall's own name on the entrance is left off: at its true width our letters are only about .7 m high.
   Metres east (x) and north (y) of the point -115.1348, 36.1245; heights are read above the ground at the entrance. The map stands the model on the land at its zero point; what is lower than 4 m follows the land. */
(function () {
'use strict';
VDMModels.define('L-boulevard-mall', {
  name: 'The Boulevard mall',
  category: 'Tourism',
  lng: -115.135579, lat: 36.125401,
  clear: 0, rot: 0,
  note: 'Main entrance, shop fronts and stores after pictures published on 5 October 2024 and of 21 December 2019, and the mall\'s own floor plan, laid on the outline by us: the entrance good to about 0.3 m, the fronts to 1 m, the rest to 1.5 m. ' +
    'Assumed: the roofs, the back edge of the entrance roof, walls no picture shows. Outline is open map data.',
  build: function (K, info) {
    var OX = 70.03, OY = -100.01, G = -1.2, i, j;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#8f8470', glass: '#2a2d2c', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, CREAM = P('#8f836d', .02), SOFFIT = P('#a0927b', .03), INNER = P('#84785f', .02), EDGE = P('#8d8572', .01), ROOF = P('#847d6d', .01), SHADE = P('#5f594e', .01), TERRA = P('#5a4038', .02), TERRA2 = P('#4e3931', .02), RUST = P('#5e2f27', .02), GOLD = P('#93763f', .02),
      PANE = P('#27393c', .03), PANE2 = P('#2b2f30', .02), LIT = P('#a3937a', .3, '#ffe6c4'), BAR = P('#a29e92', .02), DARK = P('#262524', .01), SAGE = P('#66705e', .02), BLACK = P('#2b2a2b', .01), RED = P('#74302a', .02), GRAY = P('#565a5c', .02), MAUVE = P('#625c5e', .02), BROWN = P('#6a5a4a', .02), MUST = P('#75623f', .02), PLUM = P('#4a2d36', .02),
      WHITE = P('#98907f', .02), BRICK = P('#623a2e', .02), PURP = P('#565460', .02), YEL = P('#7f7348', .02), METAL = P('#69737c', .02), GREEN = P('#5f6c64', .02), PANEL = P('#857759', .02), SEARS = P('#6f675a', .02), STONE = P('#958a75', .02), BRK = P('#857259', .02), PALE = P('#8d8f8c', .02), BLUEG = P('#58646e', .02), ORANGE = P('#6b4a39', .02), CONE = P('#33524f', .03), ROSE = P('#6b4f47', .01);
    function T(p) { return [p[0] + OX, p[1] + OY]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, pts, n, L) { var a = f(0, 0), b = f(0, 1); R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: [b[0] - a[0], b[1] - a[1], 0] }); }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1, L, 0); }
    function cap(r, z, L, down) { if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    // a flat roof behind its wall: outer wall, light edge, inner wall, roof
    function block(a, z, d, L, Rf, z0, e, ed) { var r = ring(a), q = K.offset(r, e || .4); wall(r, z0 == null ? G : z0, z, L); R.asRoof(function () { R.band(r, q, z, z, ed || EDGE); R.cap(q, [], z - d, Rf); }); R.walls(q.slice().reverse(), z - d, z, L, 0); }
    // a solid piece standing out of a front, from u a to b, n n0 to n1; o: a foot, no top and no back
    function out(f, a, b, z0, z1, n0, n1, L, Tp, o) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); if (o) return; strip([f(b, n0), f(a, n0)], z0, z1, L); var r = K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); cap(r, z1, Tp || L); if (z0 > .5) cap(r, z0, SHADE, true); }
    function arch(c, h, z0, zs, rise, m) { var o = [[c - h, z0], [c + h, z0]], q, w; m = m || 8; for (q = 0; q <= m; q++) { w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    // the same arch as a piece with thickness: front face and its rounded top
    function vault(f, c, h, z0, zs, rise, n0, n1, L, Tp, m) { var o = arch(c, h, z0, zs, rise, m), q; poly(f, o, n1, L); strip([f(c - h, n0), f(c - h, n1)], z0, zs, L); strip([f(c + h, n1), f(c + h, n0)], z0, zs, L); var bk = f(0, 0), bo = f(0, 1); R.facePoly(o.map(function (p) { return [f(p[0], n0), p[1]]; }), L, { toward: [bk[0] - bo[0], bk[1] - bo[1], 0] }); var g = o.slice(2), x = f(1, 0), y = f(0, 0);
      R.asRoof(function () { for (q = 0; q < g.length - 1; q++) { var A = g[q], B = g[q + 1], k = (A[0] + B[0]) / 2 - c; R.facePoly([[f(A[0], n1), A[1]], [f(B[0], n1), B[1]], [f(B[0], n0), B[1]], [f(A[0], n0), A[1]]], Tp || L, { toward: [(x[0] - y[0]) * k, (x[1] - y[1]) * k, (A[1] + B[1]) / 2 - zs + .6] }); } }); }
    function tilt(pts, L) { R.asRoof(function () { R.facePoly(pts.map(function (p) { return [T(p), p[2]]; }), L, { toward: [0, 0, 1] }); }); }
    function box(x, y, l, w, a, z0, z1, L, Tp) { var p = T([x, y]); R.box(p[0], p[1], z0, l, w, z1 - z0, a, L, Tp || L); }
    // a window with its white cross bars, m columns and k rows
    function win(f, a, b, z0, z1, n, L, m, k, W) { on(f, a, b, z0, z1, n, L); var q; for (q = 0; q <= m; q++) on(f, a + (b - a) * q / m - W, a + (b - a) * q / m + W, z0, z1, n + .05, BAR); for (q = 0; q <= k; q++) on(f, a, b, z0 + (z1 - z0) * q / k - W, z0 + (z1 - z0) * q / k + W, n + .09, BAR); }
    // the entrance frame: u runs south along the front from the north column, n outward to the parkway
    var E = F([-116.98, 54.105], [-122.44, -45.746]), MID = 5.87;
    function rect(a, b, c, d) { return K.orient([E(a, c), E(b, c), E(b, d), E(a, d)], true); }

    /* ================= the main entrance ================= */
    // the wide roof: terracotta edge with raised panels, 23.8 m wide, 5.8 m in front of the columns
    var A0 = MID - 11.9, A1 = MID + 11.9, N1 = 5.8, NB = -16.9, zb = 9.65, zr = 10.42;
    wall(rect(A0, A1, NB, N1), zb, zr, TERRA); cap(rect(A0, A1, NB, N1), zr, EDGE);
    for (i = 0; i < 12; i++) on(E, A0 + .25 + i * 1.983, A0 + 1.73 + i * 1.983, zb + .16, zr - .14, N1 + .05, TERRA2);
    on(E, A0, A1, zr - .1, zr + .04, N1 + .1, ROSE);
    for (i = 0; i < 11; i++) { var a = NB + .3 + i * 2.06, b = a + 1.5; strip([E(A0 - .05, a), E(A0 - .05, b)], zb + .16, zr - .14, TERRA2); strip([E(A1 + .05, b), E(A1 + .05, a)], zb + .16, zr - .14, TERRA2); }
    // the two columns: a square foot that opens in curves on all four sides into the ceiling (and the same pair again behind the glass)
    var PF = [[.4, 6.3], [.52, 6.62], [.72, 7], [1.0, 7.38], [1.26, 7.71], [1.66, 8.11], [2.07, 8.44], [2.82, 8.92], [3.54, 9.21], [4.4, 9.44], [5.9, 9.65]];
    function pr(t) { var k = t * (PF.length - 1), a = Math.min(PF.length - 2, Math.floor(k)), g = k - a; return [PF[a][0] + (PF[a + 1][0] - PF[a][0]) * g, PF[a][1] + (PF[a + 1][1] - PF[a][1]) * g]; }
    function column(s, n, b0, wd, dk) { var c = [[-1, 1], [1, 1], [1, -1], [-1, -1]], k; for (k = 0; k < 4; k++) (function (p, q) {
      R.surface(function (t, w) { var e = pr(t), h = e[0], x = p[0] + (q[0] - p[0]) * w, y = p[1] + (q[1] - p[1]) * w, wide = function (v, d) { return v > 0 ? h * d[1] : h * d[0]; }; return E(s + x * wide(x, wd[0]), n + y * wide(y, wd[1])).concat(e[1]); }, PF.length - 1, 2, k === dk ? INNER : SOFFIT, { from: E(s, n).concat(40) }); })(c[k], c[(k + 1) % 4]);
      wall(rect(s - .4, s + .4, n - .4, n + .4), b0, 6.32, SOFFIT); }
    column(0, 0, G, [[A0 / -5.9, MID / 5.9], [1, N1 / 5.9]], 1); column(11.74, 0, G, [[MID / 5.9, (A1 - 11.74) / 5.9], [1, N1 / 5.9]], 3);
    // what is left of the ceiling between front columns and glass, and behind it
    cap(rect(A0, A1, NB, -5.86), zb, SHADE, true);
    // the stepped rust red piers in front, with their yellow side fins
    [0, 11.74].forEach(function (s) { out(E, s - .24, s + .24, G, 6.35, .3, .78, RUST); out(E, s - .1, s + .1, G, 6.95, .3, .92, RUST); out(E, s - .45, s + .45, G, 4.9, .3, .64, RUST); out(E, s - .64, s + .64, G, 4.92, -.2, .42, GOLD); });
    // the tall glass wall: dark teal panes in a white grid, the arch of the ceiling in front of it
    var GN = -5.4, rows = [2.02, 2.66, 3.29, 3.98, 4.64, 5.32, 5.98, 6.66, 7.34, 8.07, 8.7, 9.3];
    strip([E(-2.65, GN), E(14.4, GN)], G, zb, PANE);
    [1.24, 3.54, 5.89, 8.25, 10.58, -.02, 11.93, -1.1, 13].forEach(function (s) { on(E, s - .05, s + .05, 0, zb, GN + .06, BAR); });
    rows.forEach(function (z) { on(E, -2.6, 14.35, z - .035, z + .035, GN + .1, BAR); });
    on(E, 5.0, 6.8, 7.4, 9.2, GN + .04, CONE);
    // the dark box with the doors
    out(E, 1.05, 10.69, G, 2.66, GN, -2.9, DARK); [[1.5, 5.62], [6.1, 10.3]].forEach(function (d, m) { on(E, d[0], d[1], G, 2.1, -2.85, m ? PANE2 : LIT); for (j = 0; j <= 4; j++) on(E, d[0] + (d[1] - d[0]) * j / 4 - .05, d[0] + (d[1] - d[0]) * j / 4 + .05, G, 2.1, -2.8, BAR); on(E, d[0], d[1], 2.02, 2.14, -2.78, BAR); });
    // side walls of the glass hall up to its roof
    strip([E(-2.65, NB), E(-2.65, GN)], 7.4, zb, CREAM); strip([E(14.4, GN), E(14.4, NB)], 7.4, zb, BLACK); strip([E(A1, NB + .6), E(A0, NB + .6)], 7.4, zb, CREAM);

    /* ================= the old middle of the mall: one flat roof ================= */
    block([[-112.4, 196.1], [-118.6, 83.0], [-109.4, 82.4], [-110.8, 56.5], [-100.6, 55.9], [-101.5, 38.8], [-111.8, 39.4], [-113.2, 12.4], [-122.0, 12.9], [-124.7, -36.5], [-110.8, -37.5], [-111.3, -46], [11, -46], [11, -28.2], [44, -27.9], [45, -15.4], [47.9, -15.4], [48.9, -1], [46.4, -0.6], [46.4, 1.8], [-56.9, 7.5], [-52.9, 81.6], [-22, 80.3], [-19.6, 129.4], [-18.7, 148.6], [-16.2, 190.4], [-48.1, 191.9], [-72.7, 193.3]], 7.6, .5, CREAM, ROOF);

    // --- the shop north of the entrance: cream with sage green fins
    function shop(a, b, z, L) { out(E, a, b, G, z, -8, -3.5, L, ROOF); }
    shop(-17.6, -2.7, 8.7, CREAM); out(E, -16.55, -12.05, G, 8.75, -3.5, 2.3, CREAM); out(E, -16.2, -13.55, G, 9.8, -7, 2.6, CREAM); [-16.62, -13.5].forEach(function (s) { out(E, s, s + .4, 3.7, 9.3, -3, 2.45, SAGE); }); out(E, -15.42, -14.55, 5.8, 10.85, 2, 3, SAGE);
    out(E, -17.3, -13.1, 2.72, 4.33, 2, 3.2, SAGE); out(E, -22.6, -7.2, 2.65, 3.72, -3.4, 1.8, SAGE, ROOF);
    [-22.2, -19.8, -17, -13.4, -10.4, -7.6].forEach(function (s) { out(E, s - .35, s + .35, G, 2.66, .9, 1.62, SAGE, null, 1); }); on(E, -22.4, -7.4, G, 2.66, .6, PANE2); on(E, -22.2, -7.6, G, .95, 1.3, SHADE); strip([E(-7.4, 1.4), E(-7.4, -3.5)], G, 2.66, SAGE);
    [[-12.4, 9.35], [-9, 9.35]].forEach(function (s) { out(E, s[0] - .3, s[0] + .3, 3.7, s[1], -4, -3.1, SAGE); }); on(E, -11.2, -9.6, 4.9, 6.1, -3.44, PANE2); out(E, -11.6, -9.3, 6.4, 6.65, -3.5, -2.6, GRAY); on(E, -8.4, -3, 7.5, 8.3, -3.44, WHITE);
    // --- the gray mauve wall set back, the brown corner with round discs
    out(E, -28.7, -17.6, G, 8.75, -8, -3.5, MAUVE, ROOF); on(E, -28.6, -17.6, 7.85, 8, -3.42, SHADE); on(E, -26.4, -23.2, 4.3, 5.6, -3.42, DARK);
    function front(a, b, z, L, n) { out(E, a, b, G, z, -6, n == null ? 4.3 : n, L, ROOF); }
    function RS(u, n) { return E(-28.7 + n, 4.3 - u); }   // the brown corner's side toward the entrance
    front(-38, -28.7, 8.8, BROWN); strip([E(-28.7, 4.3), E(-28.7, -3.5)], G, 8.8, BROWN); out(E, -31.4, -28.4, G, 8.9, 2, 4.75, BROWN); vault(E, -29.9, 1.5, 8.9, 9, .65, 2, 4.75, BROWN, BROWN); on(E, -31.4, -28.4, G, 1.7, 4.8, PANEL);
    strip([E(-28.36, 4.75), E(-28.36, 2)], G, 9.3, BROWN); poly(E, arch(-29.9, .72, 8.05, 8.05, .72).slice(2).concat(arch(-29.9, .72, 8.05, 8.05, -.72).slice(3, 10).reverse()), 4.82, SHADE);
    [[-30.95, -30.2], [-29.6, -28.85]].forEach(function (a) { on(E, a[0], a[1], 2.2, 7.2, 4.83, WHITE); }); strip([E(-28.3, 4.3), E(-28.3, 3.5)], 2.2, 7.2, WHITE); strip([E(-28.3, 3.1), E(-28.3, 2.4)], 2.2, 7.2, WHITE);
    function frame(f, a, b, z, n) { on(f, a, b, G, z, n + .06, WHITE); on(f, a + .55, b - .55, G, z - .6, n + .12, SHADE); on(f, (a + b) / 2 - .7, (a + b) / 2 + .7, z - .7, z + 1.1, n + .3, WHITE); out(f, a - .2, b - .3, 3.55, 3.85, n, n + 1.5, GRAY); on(f, a + 1.1, b - 1.1, G, 2.7, n + .17, PANE2); }
    frame(E, -37, -32.9, 5.6, 4.3); frame(RS, 3, 6.8, 5.6, 0); [[E, -37.8, -31.6]].forEach(function (q) { for (j = 0; j < 9; j++) on(q[0], q[1] + j * .69, q[1] + j * .69 + .34, 7.65, 8.4, 4.36, SHADE); }); for (j = 0; j < 8; j++) on(RS, 2.6 + j * .62, 2.9 + j * .62, 7.65, 8.4, .06, SHADE);
    // --- mustard tower with the round top, white and brick front, sage tower, purple tower
    front(-44.3, -38, 8.6, MUST); vault(E, -41.2, 2.7, G, 8.8, .95, 1, 5, MUST, MUST); out(E, -41.7, -40.8, 7.6, 10.8, 3, 5.3, MUST); [6.7, 6.2, 5.7, 5.2].forEach(function (z) { on(E, -43.7, -39, z - .06, z + .07, 5.3, BAR); }); out(E, -43.9, -38.3, 3.1, 3.9, 4, 6, GRAY); on(E, -42.8, -39.4, G, 2.9, 5.06, BRICK); on(E, -42.2, -40, G, 2.3, 5.1, PANE2);
    front(-53.2, -44.3, 8.7, WHITE); [-52.8, -48.6, -44.6].forEach(function (s) { out(E, s - .4, s + .4, G, 9.15, 3, 4.75, BRICK); }); [[-51.8, -49.6], [-47.6, -45.4]].forEach(function (a) { on(E, a[0], a[1], 4.7, 6.4, 4.36, PANE); out(E, a[0] - .4, a[1] + .4, 6.5, 6.8, 4.3, 5.6, GRAY); on(E, a[0], a[1], G, 3.1, 4.36, PANE2); }); on(E, -52.4, -45, 7.3, 8.2, 4.36, EDGE);
    front(-61.6, -53.2, 8.6, YEL); vault(E, -57.4, 3.5, G, 8.7, 1.6, 1, 5, SAGE, SAGE); poly(E, arch(-57.4, .8, 8, 8, 1.1).slice(2).concat(arch(-57.4, .8, 8, 8, -1.1).slice(3, 10).reverse()), 5.06, WHITE); out(E, -53.9, -53.2, G, 9.6, 3, 5, SAGE);
    front(-70, -61.6, 8.4, YEL); front(-76, -70, 8.9, PURP); vault(E, -73, 1.8, G, 9.2, .95, 1, 5.1, PURP, PURP); poly(E, arch(-73, .95, 9.1, 9.1, .75).slice(2).concat(arch(-73, .95, 9.1, 9.1, -.75).slice(3, 10).reverse()), 5.16, GRAY); on(E, -74.1, -71.9, 4.4, 7.2, 5.16, SHADE); on(E, -75.4, -70.6, 7.6, 8.5, 4.36, SHADE);
    out(E, -78, -55, 2.6, 3.75, 4, 6.2, PLUM); on(E, -77.5, -55.4, G, 2.62, 5.12, PANE2); [-73, -66.6, -61.2].forEach(function (s) { out(E, s - .3, s + .3, G, 2.62, 5.3, 6, BRICK, null, 1); });
    // --- yellow, terracotta arch, brown front with the stepped cream and blue tower
    front(-87.4, -76, 8.3, YEL); [-85.6, -78.4].forEach(function (s) { out(E, s - .5, s + .5, G, 9.1, 3, 4.9, WHITE); }); on(E, -84, -80, G, 3, 4.36, PANE2); out(E, -84.6, -79.4, 3.1, 3.4, 4.3, 5.8, GRAY); on(E, -84.6, -79.4, 5, 6.6, 4.36, SHADE);
    front(-93.6, -87.4, 8.6, ORANGE); vault(E, -90.5, 2.5, G, 8.6, 1.1, 1, 4.95, ORANGE, ORANGE); out(E, -91.1, -89.9, 7.4, 10.4, 3, 5.3, WHITE); on(E, -92.3, -88.7, G, 6.9, 5.02, WHITE); on(E, -91.7, -89.3, G, 6.2, 5.08, SHADE); on(E, -91.7, -89.3, G, 2.8, 5.14, PANE2);
    front(-113.7, -93.6, 8.2, BROWN); on(E, -113.7, -93.6, 7.5, 8.24, 4.5, TERRA); [[-112.3, -106.3], [-101.4, -94.8]].forEach(function (a) { on(E, a[0], a[1], 4.6, 6.6, 4.36, SHADE); out(E, a[0] - .3, a[1] + .3, 3.9, 4.4, 4.3, 5.7, GRAY); on(E, a[0], a[1], G, 3.4, 4.36, BRICK); on(E, a[0] + 1.6, a[1] - 1.6, G, 2.5, 4.42, PANE2); });
    out(E, -106, -102.2, G, 9, 3, 4.9, BLUEG); out(E, -105, -102.8, G, 10.4, 3, 5.25, WHITE); out(E, -104.9, -103.8, 3.4, 8.2, 4, 5.6, BLUEG);
    // --- the north corner: ribbed gray metal, stepped sage cornice, terracotta edge with raised panels
    front(-142.1, -113.7, 6.9, METAL, 4.4); [1.6, 2.7, 3.8, 4.9, 5.9].forEach(function (z) { on(E, -142.1, -136.5, z - .05, z + .05, 4.45, GRAY); on(E, -117.6, -113.7, z - .05, z + .05, 4.45, GRAY); });
    out(E, -138.3, -133.2, 6.15, 7.75, 3, 6.5, SAGE); out(E, -123.4, -118, 6.15, 7.75, 3, 6.5, SAGE); out(E, -133.3, -123.3, 6.15, 8.7, 3, 7.4, SAGE); out(E, -133.6, -123, 8.3, 8.75, 3, 7.8, EDGE); out(E, -138.6, -133.5, 7.4, 7.8, 3, 6.9, EDGE); out(E, -123.1, -117.7, 7.4, 7.8, 3, 6.9, EDGE);
    win(E, -136.3, -117.4, 3.1, 6.15, 4.75, GRAY, 9, 2, .05); out(E, -136.6, -117.1, 2.75, 3.1, 4.4, 6, GRAY); win(E, -136.3, -117.4, .4, 2.75, 4.7, PANE2, 8, 1, .06); on(E, -128.4, -126.4, G, 2.1, 4.86, LIT);
    // the terracotta edge around the mall's north end and its east back, over a green band and flared cream panels
    function eave(a, b, back, n) { var f = F(a, b), m = Math.round(f.L / 1.1), w = f.L / m, k; out(f, 0, f.L, 6.05, 7.45, -1.5, 1.4, TERRA, ROSE); for (k = 0; k < m; k++) on(f, k * w + .2, (k + 1) * w - .2, 6.35, 7.25, 1.45, TERRA2); if (back) { on(f, 0, f.L, 4.5, 6.05, .05, GREEN); on(f, 0, f.L, G, 4.5, .1, PANEL); var c = Math.round(f.L / 4); for (k = 1; k < c; k++) on(f, k * f.L / c - .05, k * f.L / c + .05, G, 4.5, .14, SHADE);
        R.facePoly([[f(0, .1), 1.1], [f(f.L, .1), 1.1], [f(f.L, .55), -.9], [f(0, .55), -.9]], PANEL, { toward: [f(0, 1)[0] - f(0, 0)[0], f(0, 1)[1] - f(0, 0)[1], .3] }); } return f; }
    eave([-72.7, 193.3], [-115.1, 196.3], 1); on(F([-72.7, 193.3], [-113.7, 196.2]), 30, 41, G, 6.05, .6, METAL); eave([-113.6, 197.6], [-114, 190.6]); eave([-16.2, 190.4], [-48.1, 191.9], 1); eave([-17.6, 167], [-16.1, 191.8], 1); eave([-21.8, 84.6], [-19.8, 125], 1);

    /* ================= the shop south of the entrance: black with red fins ================= */
    shop(14.4, 41.3, 8.8, BLACK); on(E, 14.4, 41.3, 8.2, 8.34, -3.42, GRAY); out(E, 25.3, 30.75, G, 9.75, -7, 2.3, BLACK, ROOF);
    [[26.1, 26.45], [28.7, 29.15]].forEach(function (a) { out(E, a[0], a[1], 4.5, 9.6, 2, 2.6, RED); }); out(E, 26.9, 27.4, 6.6, 10.2, 2, 2.75, RED); out(E, 27.4, 28.2, 5.25, 10.7, 2, 3, RED); out(E, 25.6, 30.95, 3, 4.5, 2, 3, GRAY);
    [[20.8, 24.05], [36.2, 39.5]].forEach(function (a) { on(E, a[0] - .3, a[1] + .3, 5, 7.35, -3.42, GRAY); win(E, a[0], a[1], 5.3, 7.05, -3.36, PANE2, 4, 2, .04); });
    out(E, 19.2, 39.4, G, 3.72, -3.4, 1.6, GRAY, ROOF); [[20.3, 24], [26.6, 29.2], [31.8, 35], [35.8, 38.6]].forEach(function (a) { on(E, a[0], a[1], .5, 2.6, 1.66, PANE2); on(E, a[0], a[1], 2.8, 3.3, 1.66, MUST); }); vault(E, 17.2, 2, G, 2.5, .7, -3.4, 0, RED, RED, 6); on(E, 16.2, 18.4, G, 2.2, .06, BROWN);
    // --- the violet gray corner with cream strips, the cream round top, the terracotta portal, two last towers
    front(41.4, 49.7, 8.5, PURP); strip([E(41.38, -3.5), E(41.38, 4.3)], G, 8.5, PURP); out(E, 41, 45.4, G, 9.1, 0, 4.9, PURP); out(E, 41.5, 44.9, 8.8, 9.6, .4, 5.1, PURP); on(E, 41, 45.4, G, 1.75, 4.96, PANEL); on(E, 41.8, 42.6, 2.3, 7.3, 4.97, WHITE); on(E, 43.8, 44.6, 2.3, 7.3, 4.97, WHITE); [42, 43, 44].forEach(function (s) { on(E, s, s + .35, 7.8, 9.3, 5.18, GRAY); });
    (function () { var f = function (u, n) { return E(41 - n, -3.5 + u); }; on(f, 5.8, 6.6, 2.3, 7.3, .06, WHITE); on(f, .4, 3.6, 3.7, 6.9, .1, SHADE); on(f, .4, 3.6, G, 2.6, .1, PANE2); })();
    on(E, 46.1, 49.2, G, 7.1, 4.36, SHADE); on(E, 46.6, 48.8, G, 2.6, 4.42, PANE2); out(E, 45.9, 49.5, 3.4, 3.7, 4.3, 5.8, GRAY);
    vault(E, 51.6, 1.95, G, 8.9, .8, 0, 5, WHITE, WHITE); [6.9, 6.4, 5.9, 5.4].forEach(function (z) { on(E, 50.3, 54, z - .06, z + .07, 5.3, BAR); }); out(E, 49.9, 53.6, 3.2, 4.5, 4, 5.6, BRICK); on(E, 50.5, 52.8, G, 3.2, 5.06, BRICK);
    front(49.7, 91, 7.6, WHITE, 3.6); on(E, 54, 79.4, G, 7.6, 3.66, PANE); [56, 59.4, 62.8, 66.2, 69.6, 73, 76.4].forEach(function (s) { on(E, s - .06, s + .06, 0, 6.4, 3.72, BAR); }); [2.5, 4.4].forEach(function (z) { on(E, 54, 79.4, z - .06, z + .06, 3.76, BAR); });
    out(E, 53.6, 62, 6.4, 8.3, 3, 6, ORANGE, ROOF); out(E, 71.4, 79.6, 6.4, 8.3, 3, 6, ORANGE, ROOF); out(E, 61.8, 71.6, 6.2, 9.2, 2, 7, ORANGE, ROOF); out(E, 53.3, 62, 8, 8.5, 3, 6.5, ORANGE, ROOF); out(E, 71.4, 79.9, 8, 8.5, 3, 6.5, ORANGE, ROOF); out(E, 61.4, 72, 8.9, 9.4, 2, 7.5, ORANGE, ROOF);
    [58.6, 74.6].forEach(function (s) { var p = E(s, 4.6); R.walls(K.circle(p[0], p[1], 1.5, 12), G, 6.4, ORANGE, 0); }); [62.4, 71].forEach(function (s) { out(E, s - .6, s + .6, G, 6.2, 3.6, 6.6, ORANGE, null, 1); }); out(E, 62.9, 70.5, 3, 3.5, 3.6, 5, GRAY); on(E, 64, 69.4, G, 2.5, 3.8, LIT);
    out(E, 79.6, 83.6, G, 8.6, 0, 4.7, YEL, ROOF); out(E, 80.8, 82.4, G, 9.9, 0, 5.1, YEL); out(E, 83.6, 91, G, 8.3, -8, 4, WHITE, ROOF); out(E, 84.4, 87.4, G, 9.4, 0, 4.9, WHITE); out(E, 85.2, 86.6, 5, 10, 2, 5.2, BLUEG); on(E, 87.9, 90.4, G, 5.6, 4.06, SHADE); out(E, 87.7, 90.6, 3.2, 3.5, 4, 5.4, GRAY);
    strip([E(91.02, 4), E(91.02, -11.2)], G, 8.3, WHITE);

    /* ================= the cone of glass over the middle court ================= */
    (function () { var c = [-65.2, 44.7], q = 14, zc = 13.3, H = [[-79.2, 30.7], [-56.6, 30.7], [-56.6, 58.7], [-79.2, 58.7]], I = [[-73.6, 36.3], [-57, 36.3], [-57, 53.1], [-73.6, 53.1]]; wall(ring(H), 7, zc, ROSE); R.asRoof(function () { R.band(ring(H), ring(I), zc, 15.7, ROSE); R.cap(ring(I), [], 15.7, ROSE); });
      var o = T(c), a, k, n = 24, r = 7.8, z0 = 16, z1 = 23.6; R.walls(K.circle(o[0], o[1], r + .15, n), 15.6, z0, BAR, 0);
      R.asRoof(function () { for (k = 0; k < n; k++) { a = k / n * 2 * Math.PI; var b = (k + 1) / n * 2 * Math.PI, A = [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a)], B = [o[0] + r * Math.cos(b), o[1] + r * Math.sin(b)], m = (a + b) / 2, to = { toward: [Math.cos(m), Math.sin(m), 1] }; R.facePoly([[A, z0], [B, z0], [o, z1]], CONE, to);
        var w = .05, up = .07, t = [-Math.sin(a) * w, Math.cos(a) * w], x = Math.cos(a) * up, y = Math.sin(a) * up; R.facePoly([[[A[0] - t[0] + x, A[1] - t[1] + y], z0 + up], [[A[0] + t[0] + x, A[1] + t[1] + y], z0 + up], [[o[0] + x, o[1] + y], z1 + up]], BAR, { toward: [Math.cos(a), Math.sin(a), 1] });
        [.27, .52, .74].forEach(function (g) { var e = g + .014, L = function (Q, s) { return [[Q[0] + (o[0] - Q[0]) * s + Math.cos(m) * up, Q[1] + (o[1] - Q[1]) * s + Math.sin(m) * up], z0 + (z1 - z0) * s + up]; }; R.facePoly([L(A, g), L(B, g), L(B, e), L(A, e)], BAR, to); }); } }); })();

    /* ================= the former J. C. Penney: a tall terracotta box ================= */
    var JP = [[-52.9, 81.6], [50.5, 75.8], [46.4, 1.8], [-56.9, 7.5]]; block(JP, 18.8, 1, TERRA, ROOF, 5.8, .5, ROSE); wall(ring(JP), G, 5.85, PANEL);
    [[JP[0], JP[3], 28], [JP[3], JP[2], 38], [JP[2], JP[1], 28], [JP[1], JP[0], 38]].forEach(function (s) { var f = F(s[0], s[1]), k; for (k = 1; k < s[2]; k++) on(f, k * f.L / s[2] - .06, k * f.L / s[2] + .06, 7, 18.7, .05, TERRA2); });
    // its loading yard: walls only, open to the sky
    [[[47.4, 41.3], [69.6, 40.4], [70.1, 94.7], [46.5, 96.2], [45.5, 82.7], [33, 83.7], [32.6, 77.6]]].forEach(function (y) { strip(y.map(T), G, 4.2, PANEL); strip(y.map(T).reverse(), G, 4.2, SHADE); });
    out(F([46.4, 1.8], [50.5, 75.8]), 0, 38, G, 5.6, -1, .1, PANEL);

    /* ================= the food court: a curved glass front between yellow walls ================= */
    var AR = [[-19.6, 129.4], [-12.4, 124.5], [-9.5, 129.4], [-8, 135.6], [-7.6, 140.9], [-8.5, 147.1], [-10.9, 152.9], [-18.7, 148.6]], ar = AR.map(T); cap(ring(AR.concat([[-24, 148.6], [-24, 129.4]])), 7.55, ROOF); strip(ar, G, 7.6, PANE);
    for (i = 1; i < 6; i++) { var f = F(AR[i], AR[i + 1]); [0, .5].forEach(function (t) { on(f, t * f.L - .07, t * f.L + .07, 0, 7.6, .06, BAR); }); [2.4, 4, 5.8, 7.5].forEach(function (z) { on(f, 0, f.L, z - .07, z + .09, .1, BAR); }); out(f, 0, f.L, 3.9, 4.5, .1, 1.3, TERRA); }
    AR.slice(1, 7).forEach(function (p, m) { var c = [-24, 139], d = Math.hypot(p[0] - c[0], p[1] - c[1]), q = T([p[0] + (p[0] - c[0]) / d * 1.5, p[1] + (p[1] - c[1]) / d * 1.5]); R.walls(K.circle(q[0], q[1], .32, 6), G, m === 1 || m === 4 ? 6 : 4.6, TERRA, 0); });
    [[[-21, 116.6], [-12.6, 116.2], [-12.4, 124.5], [-19.6, 129.4], [-21, 129.4]], [[-18.7, 148.6], [-10.9, 152.9], [-10.6, 160.6], [-18.2, 161]]].forEach(function (b) { block(b, 8, .4, PANEL, ROOF); });

    /* ================= the former Sears ================= */
    block([[-104, 315], [-110.8, 203.4], [-40.4, 201], [-35.5, 311.6]], 7.2, .6, SEARS, ROOF);
    block([[-72.4, 201.6], [-72.4, 193], [-48.1, 191.5], [-47.6, 201]], 6.4, .5, PANEL, ROOF);
    var SS = F([-110.8, 203.4], [-72.2, 201]), SE = F([-40.4, 201], [-35.5, 311.6]), SN = F([-47.6, 201.4], [-40.4, 201]);
    on(SS, 0, 11, G, 7.2, .06, STONE); on(SS, 14.5, SS.L, G, 7.2, .06, BRK); for (i = 0; i < 3; i++) on(SS, 16 + i * 7, 21 + i * 7, G, 2.6, .12, PANE2); out(SS, 9, SS.L - 2, 3.05, 3.6, 0, 5, SHADE, SEARS); [12, 22, 32].forEach(function (u) { out(SS, u - .2, u + .2, G, 3.05, 4, 4.4, SEARS, null, 1); });
    // its east back, painted pale: stone, then brick over a long flat canopy
    on(SE, 0, SE.L, G, 7.22, .06, PALE); on(SE, 0, 10, G, 6.9, .12, WHITE); out(SE, 13, 58, 3.1, 3.7, 0, 4, BLUEG, PALE); on(SE, 16, 56, G, 3.1, .12, GRAY); [18, 26, 34, 42, 50].forEach(function (u, m) { on(SE, u, u + 4, G, 2.6, .18, m === 2 ? LIT : SHADE); });
    // the small glass pyramid over the end of the hall, glass doors under it
    (function () { var c = [-61, 196.8], h = 5.2, o = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (q) { return [c[0] + q[0] * h, c[1] + q[1] * h]; }), k; wall(ring(o), 6, 7.6, PANEL); for (k = 0; k < 4; k++) { var a = o[k], b = o[(k + 1) % 4], m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]], up = .1, C = [c[0], c[1]]; R.asRoof(function () { R.facePoly([[T(a), 7.6], [T(b), 7.6], [T(C), 11.6]], CONE, { toward: [m[0], m[1], 3] }); [[a, b, .07, 0], [b, a, .07, 0]].forEach(function (e) { var p = e[0], q = e[1], g = .06, s = [p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g]; R.facePoly([[T(p), 7.6 + up], [T(s), 7.6 + up], [T(C), 11.6 + up]], BAR, { toward: [m[0], m[1], 3] }); }); }); } })();
    [F([-47.7, 201], [-48.1, 192]), F([-72.7, 193.4], [-72.3, 201])].forEach(function (f) { win(f, .6, f.L - .6, G, 4.2, .08, PANE2, 4, 2, .06); });
    // the gate of the east court: two banded stone posts with points, a terracotta beam
    function gate(a, b, z) { [a, b].forEach(function (p) { [0, 1, 2, 3, 4].forEach(function (k) { box(p[0], p[1], 1.05, 1.05, 0, k ? k * .9 : G, (k + 1) * .9, k % 2 ? GRAY : STONE); }); var c = T(p), h = .53; [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(function (q) { R.facePoly([[[c[0] + q[0] * h, c[1] + q[1] * h], 4.5], [[c[0] + q[2] * h, c[1] + q[3] * h], 4.5], [c, 5.4]], STONE, { toward: [q[0] + q[2], q[1] + q[3], 1] }); }); }); var A = T(a), B = T(b); R.member([A[0], A[1], z], [B[0], B[1], z], .45, .7, TERRA); }
    gate([-30, 192.6], [-29.4, 200], 3.6); gate([50.9, -18.4], [50.6, -24.6], 3.4);
    // the rear entrance beside the tall store: a round window over glass doors
    var RE = F([44, -27.9], [45, -15.4]); on(RE, 0, RE.L, G, 9, .05, PANEL); on(RE, 0, RE.L, 8.3, 9, .3, BRICK); win(RE, 2.2, 10.4, G, 3.6, .1, PANE2, 5, 2, .06); poly(RE, arch(6.3, 1.15, 6.4, 6.4, 1.15).slice(2).concat(arch(6.3, 1.15, 6.4, 6.4, -1.15).slice(3, 10).reverse()), .12, SHADE); on(RE, 6.24, 6.36, 5.3, 7.5, .16, BAR); on(RE, 5.2, 7.4, 6.34, 6.46, .16, BAR);
    (function () { var f = F([47.9, -15.4], [48.9, -1]); block([[47.9, -15.4], [48.9, -1], [46.4, 1.5], [38, 1.8], [38, -15]], 8.6, .5, PANEL, ROOF); on(f, 0, f.L, 7.9, 8.6, .12, BRICK); on(f, 0, f.L, 5.6, 5.9, .06, CREAM); on(f, 0, f.L, 2.7, 2.9, .06, CREAM); })();

    var r = R.finish();
    // one small square around the middle of the map's own outline: the map drops its block, and no point of the far ground lies in it
    r.masks = [[[-47.4, -22.95], [-34.7, -22.95], [-34.7, -9.7], [-47.4, -9.7]]].map(ring);
    // two of the map's own trees stand in the walls of the loading yard
    r.plants = [[49, 96.1], [69.2, 58.4]].map(function (p) { return ring([[p[0] - 1.5, p[1] - 1.5], [p[0] + 1.5, p[1] - 1.5], [p[0] + 1.5, p[1] + 1.5], [p[0] - 1.5, p[1] + 1.5]]); });
    return r;
  }
});
})();
