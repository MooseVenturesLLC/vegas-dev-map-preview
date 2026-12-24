/* Landmark: Sam's Town, Boulder Highway, 89122: the casino, the painted house fronts with their porches, the hotel entrance, the entry roof with its terrace, and the big sign.
   Sources, every figure and its error: models/notes-zip-w26.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Highway fronts, casino walls, entry roof: after photographs of a page of 30 January 2018 (days not given), measured by us with fitted cameras: places to about 1 to 2 m, heights to about 1.5 m.
   - The sign: place, size and shape from four photographs (one of 24 August 2008); its screen is left dark and its white board blank, no advertising.
   - The fronts on the Nellis side: after a photograph of 22 June 2007, next to the entrance after a newer one of the 2018 page; which wall they stand on is our inference.
   - Assumed: all flat roofs, the walls no picture shows, the height of the halls behind the fronts, the place of the red rail car (to about 5 m).
   Heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-sams-town-front', {
  name: 'Sam\'s Town: casino, house fronts and sign',
  category: 'Tourism',
  lng: -115.063078, lat: 36.112687,
  clear: 0, rot: 0,
  note: 'Casino, painted house fronts and the big sign after photographs of 2007 to about 2018, measured by us. The sign\'s screen is left dark. ' +
    'Assumed: which wall the Nellis side fronts stand on, all flat roofs, the plain walls no picture shows, and the exact place of the red rail car. Outline is open map data.',
  build: function (K, info) {
    var CS = .67944, SN = .73373, EX = -42.938, NY = -12.503, G = -1.4, i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#9a8a70', glass: '#28363a', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, CREAM = P('#9a8a70', .02), PALE = P('#9f937c', .02), BASE = P('#8b7c62', .02), BROWN = P('#5f4836', .02), CAP = P('#6a503c', .02), EDGE = P('#7a6a54', .01), SHADE = P('#4d463d', .01), DARK = P('#26241f', .01), WHITE = P('#a8a295', .02), PANE = P('#7d6c4c', .04), GLASS = P('#26353a', .02),
      ROOF = R.L.roof(.13, 0, 1, 1), ROOF2 = R.L.roof(.4, 0, 1, 0), ROOF3 = R.L.roof(.54, 0, 1, 1), SHINGLE = P('#40332a', .01), BULB = P('#a8843a', .12, '#ffdf9a'), RED = P('#5e2027', .02), REDD = P('#6a2424', .02), ROSE = P('#6f4640', .02), BRICK = P('#4c3630', .02), BRICK2 = P('#5b4038', .02), GREY = P('#605d57', .02), GREY2 = P('#4e4b46', .02), CLOCK = P('#9c8a5c', .02), LOG = P('#4b3a29', .02), LOG2 = P('#3a2d20', .01), PLANK = P('#574a3f', .02), PLANK2 = P('#463b32', .01), SAND = P('#7a6246', .02), SAND2 = P('#6b553c', .02), BLUE = P('#435a64', .02), SIDING = P('#9a9272', .02), RUSTP = P('#64392a', .02), TERR = P('#7d766a', .01), CAR = P('#5e3127', .02);
    // the resort's own grid: u along Boulder Highway toward the south-east, v away from it; both in meters from the zero point
    function T(p) { return [CS * p[0] + SN * p[1] - EX, CS * p[1] - SN * p[0] - NY]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, pts, n, L) { R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: f.o }); }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1, L, 0); }
    // the kit's own roof surface in flat pieces, without its painted skylights and machine yards
    function sheet(r, z, L, h) { K.triangulate(r, h || []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, z]; }), L, { toward: [0, 0, 1] }); }); }); }
    function tilt(pts, L, to) { R.asRoof(function () { R.facePoly(pts.map(function (p) { return [T(p), p[2]]; }), L, { toward: to || [0, 0, 1] }); }); }
    function under(r, z, L) { R.cap(r, [], z, L, true); }
    // a flat roof behind its wall: outer wall, light edge, inner wall, roof
    function block(a, z, d, L, Rf, z0, e, ed) { var r = ring(a), q = K.offset(r, e || .4); wall(r, z0 == null ? G : z0, z, L); R.asRoof(function () { R.band(r, q, z, z, ed || EDGE); }); R.walls(q.slice().reverse(), z - d, z, L, 0); sheet(q, z - d, Rf); }
    // a solid piece standing out of a front, from u a to b, n n0 to n1; o: a foot, no top and no back
    function out(f, a, b, z0, z1, n0, n1, L, Tp, o) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); if (o) return; strip([f(b, n0), f(a, n0)], z0, z1, L); sheet(K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true), z1, Tp || L); if (z0 > 1.5) under(K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true), z0, SHADE); }
    function slab(a, z0, z1, L, Tp, Bt) { var r = ring(a); wall(r, z0, z1, L); sheet(r, z1, Tp || L); under(r, z0, Bt || SHADE); }
    function box(u0, u1, v0, v1, z0, z1, L, Tp) { var r = ring([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); wall(r, z0, z1, L); sheet(r, z1, Tp || L); }
    // an arch: center c, half width h, foot z0, spring zs
    function arch(c, h, z0, zs, m) { var o = [[c - h, z0], [c + h, z0]], q; for (q = 0; q <= m; q++) o.push([c + h * Math.cos(Math.PI * q / m), zs + h * Math.sin(Math.PI * q / m)]); return o; }
    // letters stroke by stroke; every stroke is [x0, y0, x1, y1] in a box one wide and one high
    var ABC = { S: [[.95, .8, .75, 1], [.75, 1, .25, 1], [.25, 1, .05, .8], [.05, .8, .15, .58], [.15, .58, .85, .42], [.85, .42, .95, .2], [.95, .2, .75, 0], [.75, 0, .25, 0], [.25, 0, .05, .2]], A: [[.1, 0, .5, 1], [.9, 0, .5, 1], [.27, .33, .73, .33]], M: [[.08, 0, .08, 1], [.92, 0, .92, 1], [.08, 1, .5, .15], [.92, 1, .5, .15]], "'": [[.5, .75, .5, 1.05]], T: [[.5, 0, .5, 1], [0, 1, 1, 1]], O: [[.05, .25, .05, .75], [.95, .25, .95, .75], [.05, .75, .3, 1], [.3, 1, .7, 1], [.7, 1, .95, .75], [.05, .25, .3, 0], [.3, 0, .7, 0], [.7, 0, .95, .25]], W: [[0, 1, .25, 0], [.25, 0, .5, .85], [.5, .85, .75, 0], [.75, 0, 1, 1]], N: [[.08, 0, .08, 1], [.92, 0, .92, 1], [.08, 1, .92, 0]],
      H: [[.08, 0, .08, 1], [.92, 0, .92, 1], [.08, .5, .92, .5]], E: [[.1, 0, .1, 1], [.1, 1, .95, 1], [.1, .5, .8, .5], [.1, 0, .95, 0]], L: [[.1, 0, .1, 1], [.1, 0, .95, 0]], G: [[.95, .8, .7, 1], [.7, 1, .3, 1], [.3, 1, .05, .75], [.05, .75, .05, .25], [.05, .25, .3, 0], [.3, 0, .95, 0], [.95, 0, .95, .45], [.95, .45, .6, .45]], B: [[.1, 0, .1, 1], [.1, 1, .8, 1], [.1, .52, .8, .52], [.1, 0, .85, 0], [.85, 1, .85, .52], [.92, .52, .92, 0]], I: [[.5, 0, .5, 1]], '&': [[.9, 0, .25, .75], [.25, .75, .5, 1], [.5, 1, .7, .75], [.7, .75, .1, .25], [.1, .25, .35, 0], [.35, 0, .9, .4]], C: [[.95, .8, .7, 1], [.7, 1, .3, 1], [.3, 1, .05, .75], [.05, .75, .05, .25], [.05, .25, .3, 0], [.3, 0, .7, 0], [.7, 0, .95, .2]] };
    var SERIF = { A: [[-.08, 0, .3, 0], [.7, 0, 1.08, 0]], M: [[-.1, 0, .27, 0], [.73, 0, 1.1, 0], [-.1, 1, .15, 1], [.85, 1, 1.1, 1]], T: [[.25, 0, .75, 0], [0, .78, 0, 1], [1, .78, 1, 1]], W: [[-.15, 1, .2, 1], [.8, 1, 1.15, 1]], N: [[-.1, 0, .27, 0], [-.1, 1, .15, 1], [.73, 1, 1.1, 1]] };
    function word(f, s, u0, z0, W, H, gap, t, n, L, sf) { var x = u0; s.split('').forEach(function (c) { var w = c === ' ' ? W * .55 : c === "'" ? W * .25 : c === 'I' ? W * .4 : c === 'M' || c === 'W' ? W * 1.2 : W; (ABC[c] || []).concat(sf && SERIF[c] || []).forEach(function (k) { stroke(f, x + k[0] * w, z0 + k[1] * H, x + k[2] * w, z0 + k[3] * H, t, n, L); }); x += w + gap; }); return x - gap; }
    function stroke(f, u0, z0, u1, z1, w, n, L) { var l = Math.hypot(u1 - u0, z1 - z0), dx = (u1 - u0) / l * w / 2, dz = (z1 - z0) / l * w / 2; u0 -= dx; z0 -= dz; u1 += dx; z1 += dz; poly(f, [[u0 + dz, z0 - dx], [u1 + dz, z1 - dx], [u1 - dz, z1 + dx], [u0 - dz, z0 + dx]], n, L); }
    // a casino wall: brown overhanging edge, brown bands, a darker foot
    function cream(f, z, a, b, bands) { a = a || 0; b = b || f.L; out(f, a - .7, b + .7, z - .7, z, -.4, .9, CAP); on(f, a, b, G, 3.2, .08, BASE); bands.forEach(function (y) { on(f, a, b, y - .18, y + .18, .1, BROWN); }); }
    function tower(u, v, z, w) { var r = ring([[u - w, v - w], [u + w, v - w], [u + w, v + w], [u - w, v + w]]), o = K.offset(r, -.75); wall(r, G, z - 1, PALE); [6.6, 9, 10.2, 12.6].forEach(function (y) { wall(K.offset(r, -.08), y - .18, y + .18, BROWN); }); wall(o, z - .55, z, CAP); sheet(o, z, CAP); under(o, z - .55, SHADE); R.asRoof(function () { R.band(r, o, z - 1.3, z - .55, BROWN); }); }

    /* ================= the casino ================= */
    var J = [[-123.2, -2.4], [-123.2, -12], [-117.4, -12.1], [-118, -22.6], [-120.7, -25.5], [-116, -29.8], [-118.6, -32.6], [-112.9, -38.5], [-107.4, -32.5], [-98.9, -40.3]];
    block([[-132, 53.4], [-133, 5.7], [-131.3, -2.4]].concat(J, [[-106.1, -46], [-106.6, -62.8], [-89.1, -74.3], [-60.2, -74.3], [-60.3, -61], [-45, -60.7], [-27.5, -44], [-30.1, -39], [-29.4, 53.4], [-73.8, 53.4], [-73.8, 44.9], [-84.4, 44.7], [-84, 35.3], [-94.5, 33.1], [-95.3, 45], [-93, 45], [-93, 56], [-98.7, 56], [-98.6, 53.5]]), 10.2, .7, CREAM, ROOF, G, .5, CAP);
    var W1 = F([-106.6, -46], [-106.6, -62.8]), W2 = F([-106.6, -62.8], [-89.1, -74.3]), W3 = F([-89.1, -74.3], [-60.2, -74.3]), W4 = F([-60.2, -74.3], [-60.3, -61]), W5 = F([-60.3, -61], [-45, -60.7]), W6 = F([-45, -60.7], [-27.5, -44]), hi = [6.6, 9, 10.2, 12.6];
    // the high front wall stands above the roof behind it
    [W1, W2, W3].forEach(function (f) { out(f, 0, f.L, G, 12.9, -1.2, .02, CREAM, CAP); out(f, -.2, f.L + .2, 12.7, 13.4, -1.6, .9, CAP); on(f, 0, f.L, G, 3.2, .1, BASE); hi.slice(0, 3).forEach(function (y) { on(f, 0, f.L, y - .18, y + .18, .12, BROWN); }); });
    [W1, W2, W3].forEach(function (f, k) { var n = k === 2 ? 5 : 3, q; for (q = 1; q < n; q++) on(f, f.L * q / n - .25, f.L * q / n + .25, 3.2, 12.7, .16, BROWN); });
    tower(-106.3, -48, 14.1, 1.3); tower(-105.9, -62.2, 14.1, 1.3); tower(-89.1, -73.3, 14.1, 1.4); tower(-61.4, -73.3, 14.1, 1.4);
    cream(W4, 10.2, 2.6, W4.L - .6, [6.5]); cream(W5, 10.2, 0, 0, [6.5]); cream(W6, 10.2, 0, 0, [6.5]);

    /* ================= the painted house fronts toward the highway ================= */
    block([[-30.1, -39.8], [33.3, -39.8], [54.7, -19.6], [54.8, -13.4], [-29, -13.4]], 9.2, .6, CREAM, ROOF2, G, .4, EDGE);
    var A = F([-30, -39.8], [0, -39.8]), D = .9, q;
    function win(f, a, b, z0, z1, n, fr, L, m) { on(f, a - .16, b + .16, z0 - .16, z1 + .16, n, fr); on(f, a, b, z0, z1, n + .05, L || PANE); var k; m = m || 2; for (k = 1; k < m; k++) on(f, a + (b - a) * k / m - .04, a + (b - a) * k / m + .04, z0, z1, n + .09, fr); on(f, a, b, (z0 + z1) / 2 - .05, (z0 + z1) / 2 + .05, n + .09, fr); }
    // the plank house
    out(A, 0, 7.3, G, 11.2, -.5, D - .3, PLANK, SHINGLE); on(A, 0, 7.3, 9.2, 11.2, D - .2, SAND2); for (q = 0; q < 9; q++) on(A, .5 + q * .78, .58 + q * .78, 4.5, 9.2, D - .2, PLANK2);
    // the cream house with the clock, logs below
    out(A, 7.3, 13, G, 11.7, -.5, D, CLOCK, CLOCK); on(A, 7.3, 13, G, 7, D + .06, LOG); for (q = 0; q < 7; q++) on(A, 7.3, 13, 4.7 + q * .33, 4.8 + q * .33, D + .1, LOG2); win(A, 7.6, 9, 7.2, 9, D + .06, REDD); win(A, 10.7, 12.6, 7.2, 9, D + .06, REDD, null, 3); on(A, 9.8, 9.92, 8, 11, D + .08, LOG2);
    out(A, 7.2, 13.1, 11.7, 12, -.4, D + .2, SAND2, SAND2); poly(A, arch(9.75, 1.15, 11.8, 12.2, 8), D + .3, WHITE); poly(A, arch(9.75, 1.15, 11.8, 12.2, 8).reverse(), D + .1, WHITE); stroke(A, 9.75, 12.1, 9.2, 12.9, .1, D + .36, LOG2); stroke(A, 9.75, 12.1, 10.3, 12.9, .1, D + .36, LOG2);
    // the gray stone house
    out(A, 13, 19.5, G, 12, -.5, D + .2, GREY, GREY); [13.1, 14.6, 17.4, 18.9].forEach(function (u) { on(A, u, u + .5, 3, 11.6, D + .3, GREY2); }); out(A, 12.9, 19.6, 11.7, 12.1, -.5, D + .5, WHITE, WHITE); win(A, 13.75, 14.45, 6.1, 8.3, D + .28, GREY2); win(A, 15.4, 17.1, 6, 8.4, D + .28, GREY2, null, 3); win(A, 18.05, 18.75, 6.1, 8.3, D + .28, GREY2); poly(A, arch(16.25, .65, 9.4, 10.3, 6), D + .28, RUSTP);
    // the red house with its white cornice and balcony
    out(A, 19.5, 29.4, G, 10.7, -.5, D, RED, RED); out(A, 19.4, 29.5, 10.5, 10.85, -.5, D + .5, WHITE, WHITE); [19.8, 26.6].forEach(function (u) { on(A, u, u + 2.4, 10.95, 11.45, D + .1, WHITE); on(A, u + .15, u + 2.25, 11.05, 11.32, D + .15, RED); }); out(A, 22.5, 26.3, 10.85, 12, -.3, D + .2, RED, WHITE); on(A, 22.7, 26.1, 11.1, 11.8, D + .27, WHITE); on(A, 22.95, 25.85, 11.25, 11.65, D + .32, RED);
    [19.6, 29.1].forEach(function (u) { on(A, u - .12, u + .16, 4.6, 10.5, D + .06, WHITE); }); win(A, 20.3, 21.4, 7.9, 9.9, D + .06, DARK); win(A, 27.4, 28.5, 7.9, 9.9, D + .06, DARK); win(A, 22.8, 25.8, 7.7, 9.7, D + .06, DARK, null, 4); [20.3, 22.75, 25.2, 27.5].forEach(function (u) { win(A, u, u + 1.1, 5, 7, D + .06, DARK); });
    out(A, 22.4, 27, 7.3, 7.6, D, D + 1.2, WHITE, SHADE); on(A, 22.4, 27, 8.45, 8.58, D + 1.2, WHITE); for (q = 0; q < 12; q++) on(A, 22.4 + q * .41, 22.48 + q * .41, 7.6, 8.45, D + 1.18, DARK);
    // the porch: dark shingles, a line of bulbs, white forked posts; doors in its shade
    function porch(pts, f, a, b, d, zw, ze, n) { R.asRoof(function () { R.facePoly([[f(a, 0), zw], [f(b, 0), zw], [f(b, d), ze], [f(a, d), ze]], SHINGLE, { toward: [0, 0, 1] }); }); on(f, a, b, ze - .3, ze, d, SHINGLE); on(f, a, b, ze - .42, ze - .28, d + .05, BULB); strip([f(b, d), f(b, 0)], ze - .3, ze, SHINGLE);
      for (var k = 0; k < n; k++) { var u = a + .4 + (b - a - .8) * k / (n - 1); post(f, u, d - .35, ze - .3); } }
    function post(f, u, n, z) { out(f, u - .16, u + .16, G, z, n - .16, n + .16, WHITE, WHITE, 1); strip([f(u + .16, n - .16), f(u - .16, n - .16)], G, z, WHITE); [-1, 1].forEach(function (s) { stroke(f, u + s * .1, z - 1.2, u + s * .95, z - .1, .2, n + .1, WHITE); }); }
    porch(0, A, 2.4, 30, 4.8, 4.9, 4.1, 7);
    on(A, 2.4, 7.3, G, 3.8, D - .1, SAND); [8.3, 10.4, 14.2, 16.4].forEach(function (u) { on(A, u, u + 1.6, G, 2.6, D + .34, SAND2); }); [20.4, 22.9, 25.4, 27.4].forEach(function (u) { poly(A, arch(u + .75, .75, G, 2.3, 6), D + .06, REDD); });

    /* ================= the entry roof with its terrace (outline ring 12) ================= */
    (function () { var c = [[.3, -68.2], [30.3, -68.2], [30.3, -39.9], [.3, -39.9]], r = ring(c), o = K.offset(r, -.12), S = [F(c[0], c[1]), F(c[3], c[0]), F(c[1], c[2])];
      wall(r, 5.4, 6.7, BROWN); sheet(r, 6.7, TERR); under(r, 5.4, SHADE); wall(o, 6.4, 6.7, CAP);
      S.forEach(function (f, k) { var n = Math.round(f.L / 2.5), q, m = Math.round(f.L / 1.25); for (q = 0; q < n; q++) on(f, (q + .1) * f.L / n, (q + .9) * f.L / n, 5.7, 6.3, .06, RUSTP); on(f, 0, f.L, 7.62, 7.72, 0, WHITE); on(f, 0, f.L, 6.85, 6.92, 0, WHITE); for (q = 0; q <= m; q++) on(f, q * f.L / m - .04, q * f.L / m + .04, 6.7, 7.7, 0, WHITE); });
      [1.1, 15.3, 29.5].forEach(function (u) { [-67.4, -54].forEach(function (v) { box(u - .8, u + .8, v - .8, v + .8, G, v < -60 ? 8.3 : 5.4, BRICK, BRICK); if (v < -60) box(u - 1.05, u + 1.05, v - 1.05, v + 1.05, 8.3, 8.8, WHITE, WHITE); }); }); })();

    /* ================= the fronts and the porch on the Nellis side ================= */
    (function () { var f = F(J[0], J[1]), g = F(J[2], J[3]), h = F(J[4], J[5]), q, e = F([-131.3, -2.4], [-131.6, -38.2]);
      out(f, 0, 9.6, G, 10.6, -.6, .1, BRICK2, BRICK2); win(f, 3.6, 5.6, 6.2, 9, .16, LOG2, GLASS); on(f, 2.4, 6.8, G, 10.6, .13, PLANK); win(f, 3.8, 5.4, 6.2, 8.8, .2, LOG2, GLASS);
      // pale siding with blue windows, then the sandstone house
      out(g, 0, 5.2, G, 10.5, -.6, .1, SIDING, BLUE); on(g, 0, 5.2, 10.2, 10.5, .2, BLUE); [.5, 2, 3.6].forEach(function (u) { win(g, u, u + .9, 6.4, 8.5, .16, BLUE, GLASS); }); on(g, 0, 5.2, 4.7, 5.7, 1.2, BLUE);
      out(g, 5.2, 10.5, G, 11.4, -.6, .6, SAND, SAND2); out(g, 5, 10.7, 11, 11.7, -.6, 1, SAND2, SAND2); [6, 8.4].forEach(function (u) { win(g, u, u + 1.1, 5.8, 8.6, .66, REDD, GLASS); on(g, u - .3, u + 1.4, 9, 9.3, .7, SAND2); });
      // weathered planks on the short wall between, then brown shingles with round-headed windows
      var pl = F(J[3], J[4]); out(pl, 0, pl.L, G, 10.9, -.6, .1, PLANK, PLANK2); for (q = 1; q < 4; q++) on(pl, q * .9, q * .9 + .08, G, 10.9, .15, PLANK2); on(F(J[1], J[2]), 0, 5.8, G, 10, .06, SIDING); on(F(J[5], J[6]), 0, 3.8, G, 10, .06, LOG);
      out(h, 0, h.L, G, 10.1, -.6, .1, LOG, SHINGLE); out(h, 0, h.L, 10.1, 11, -.6, .3, WHITE, WHITE); [.6, 2.6, 4.6].forEach(function (u) { poly(h, arch(u + .6, .75, 6.2, 8, 6), .14, WHITE); poly(h, arch(u + .6, .57, 6.3, 7.9, 6), .19, PANE); });
      // beside the entrance, after the newer photograph: red wall, white gable board left blank, a pier of yellow rock
      var k = F(J[6], J[7]); out(k, 0, k.L, G, 9, -.6, .1, RED, PLANK2); poly(k, [[.3, 5], [6.1, 5], [6.1, 8.2], [3.2, 10.6], [.3, 8.2]], .3, RED); poly(k, [[.65, 5.2], [5.75, 5.2], [5.75, 8], [3.2, 10.1], [.65, 8]], .38, WHITE); out(k, 6.4, k.L, G, 10.6, -.6, .4, CLOCK, CLOCK);
      // the porch roof between the fronts and the drive, posts along its edge
      slab([[-131.3, -2.4], [-131.7, -38.2], [-126.1, -43.4], [-116, -43.2], [-112.9, -38.5], [-118.6, -32.6], [-116, -29.8], [-120.7, -25.5], [-118, -22.6], [-117.4, -12.1], [-123.2, -12], [-123.2, -2.4]], 3.7, 4.2, SHINGLE, SHINGLE, SHADE); on(e, 0, e.L, 3.62, 3.78, .06, BULB); for (q = 0; q < 8; q++) post(e, .6 + q * 4.94, -.4, 3.7); var d = F([-131.7, -38.2], [-126.1, -43.4]); on(d, 0, d.L, 3.62, 3.78, .06, BULB); post(d, 7, -.4, 3.7);
      // the casino entrance: rose canopy on posts, the sign wall above it, brick beside, doors behind
      slab([[-112.9, -38.5], [-116, -43.2], [-113.3, -48.7], [-107.7, -48.7], [-107.7, -46], [-106.1, -46], [-98.9, -40.3], [-107.4, -32.5]], 4.6, 5.9, ROSE, TERR, SHADE); var s = F([-115.6, -43.8], [-108.6, -48.2]); post(s, .5, .1, 4.6); post(s, s.L - .3, .1, 4.6);
      out(s, 0, s.L, 5.9, 8.9, -1.4, -1, ROSE, ROSE); word(s, 'CASINO', .75, 6.6, 1.05, 1.5, .28, .24, -.9, WHITE); var w = F([-107.4, -32.5], [-98.9, -40.3]); on(F([-112.9, -38.5], [-107.4, -32.5]), 0, 8, G, 4.6, .1, BRICK); on(w, 0, w.L, G, 9.6, .1, BRICK); on(w, 2, 9, G, 3.4, .2, DARK); })();

    /* ================= the hotel entrance on the south-east (outline ring 3) ================= */
    block([[54.9, -25.7], [92, -25.8], [92, -13], [106, -13], [106.8, -9.3], [116.3, -8.3], [116.4, 13.3], [95.5, 13.8], [95.6, 43], [115.8, 42.2], [116.4, 62.6], [115.2, 69], [117.9, 69.1], [123.4, 75.2], [121.6, 77.5], [130.6, 84.3], [129.5, 95.8], [108.3, 96.4], [99.2, 92.9], [99.1, 87.9], [76, 86.9], [76.2, 80.8], [51.6, 81.9], [52, 62], [49.4, 62], [49.4, -13.4], [54.9, -13.4]], 10.8, .7, CREAM, ROOF3, G, .5, EDGE);
    (function () { var f = F([92, -26.5], [106, -26.5]), e = F([106, -26.5], [106, -13]), q;
      // the house with the dark hipped roof
      var c = [[92, -26.5], [106, -26.5], [106, -13], [92, -13]]; wall(ring(c), G, 8.6, PALE); [[f, 14], [e, 13.5]].forEach(function (w) { on(w[0], 0, w[1], 5, 8.6, .06, ROSE); for (q = 0; q < 4; q++) { poly(w[0], arch(1.9 + q * 3.3, .5, 5.8, 7.2, 6), .12, PANE); } on(w[0], -1, w[1] + 1, 8.3, 8.7, 1.2, ROSE); });
      var a = [90.6, -27.9], b = [107.4, -27.9], d = [107.4, -11.6], g = [90.6, -11.6], m = [98, -19.7], n = [100, -19.7], z = 8.7, t = 12; tilt([a.concat(z), b.concat(z), n.concat(t), m.concat(t)], SHINGLE); tilt([b.concat(z), d.concat(z), n.concat(t)], SHINGLE); tilt([d.concat(z), g.concat(z), m.concat(t), n.concat(t)], SHINGLE); tilt([g.concat(z), a.concat(z), m.concat(t)], SHINGLE);
      // the low roof in front of it
      tilt([[88, -31.5, 3.2], [109, -31.5, 3.2], [106, -26.5, 5], [88, -26.5, 5]], SHINGLE); tilt([[109, -31.5, 3.2], [109, -13, 3.2], [106, -13, 5], [106, -26.5, 5]], SHINGLE); var h = F([88, -31.5], [109, -31.5]); on(h, 0, 21, 2.9, 3.2, 0, WHITE); for (q = 0; q < 5; q++) post(h, .6 + q * 4.95, -.4, 2.9); on(f, -3, 14, G, 3, .08, DARK);
      // the gabled roof over the entrance with its white truss and the white balcony under it
      var A1 = [81, -30.2], B1 = [89, -30.2], zz = 9.5, zt = 13.3; tilt([[80.6, -30.6, zz - .3], [85, -30.6, zt], [85, -14, zt], [80.6, -14, zz - .3]], SHINGLE); tilt([[89.4, -30.6, zz - .3], [85, -30.6, zt], [85, -14, zt], [89.4, -14, zz - .3]], SHINGLE); box(81.2, 88.8, -30, -25.7, 4.6, 9.5, PALE, SHINGLE);
      var w = F(A1, B1); poly(w, [[0, zz], [8, zz], [4, zt]], 0, GLASS); [[0, zz, 4, zt], [8, zz, 4, zt], [0, zz, 8, zz], [4, zz, 4, zt], [2, zz + 1.8, 4, zz + .3], [6, zz + 1.8, 4, zz + .3]].forEach(function (s) { stroke(w, s[0], s[1], s[2], s[3], .28, .12, WHITE); });
      slab([[78, -31.6], [90, -31.6], [90, -25.8], [78, -25.8]], 3.2, 3.7, WHITE, TERR, SHADE); var y = F([78, -31.6], [90, -31.6]); on(y, 0, 12, 4.6, 4.75, 0, WHITE); for (q = 0; q <= 16; q++) on(y, q * .75 - .05, q * .75 + .05, 3.7, 4.6, 0, WHITE); [.4, 6, 11.6].forEach(function (u) { out(y, u - .25, u + .25, G, 3.2, -.6, -.1, WHITE, WHITE, 1); }); })();
    // the red rail car
    (function () { var a = [95.8, -38.6], b = [106, -36.8], f = F(a, b), g, L = f.L; box0(f, 0, L, 1, 3.5, 0, 2.9, CAR); box0(f, -.5, L + .5, 3.5, 3.7, -.2, 3.1, CAR); box0(f, 4, 6.2, 3.7, 4.6, .4, 2.5, CAR); [1.3, 3, 4.7, 8.6].forEach(function (u) { on(f, u, u + .5, 2.1, 2.9, .06, DARK); }); [1.6, 7.6].forEach(function (u) { box0(f, u, u + 1.7, -.2, 1, .4, 2.5, DARK); });
      function box0(f, u0, u1, z0, z1, n0, n1, L) { var r = K.orient([f(u0, -n0), f(u1, -n0), f(u1, -n1), f(u0, -n1)], true); wall(r, z0, z1, L); sheet(r, z1, L); } })();

    /* ================= the big sign by the highway ================= */
    (function () { var CU = 60.8, CV = -66.1, DU = .054, half = [[0, 41.9], [.8, 40.4], [1.9, 40.5], [2.6, 39.9], [5.7, 38.9], [9, 38.8], [12, 39.2], [14.5, 39.9], [14.1, 38.8], [15.2, 38.5], [17.5, 39], [19, 38.2], [19.5, 36.7], [19.4, 34.8], [19.8, 33.6], [19.45, 32.5], [19.8, 31.2], [19.8, 29.5], [19.2, 28.2], [17.6, 27.6], [16, 28.2], [14.4, 28.8], [15, 26.8], [13.1, 27.6], [10.4, 28.1], [7.9, 28], [5.4, 27.3], [3, 26.7], [1.3, 26.8], [0, 28]], all = half.concat(half.slice(1, -1).reverse().map(function (p) { return [-p[0], p[1]]; })), GOLD = P('#8a651f', .05, '#ffd98a'), GOLD2 = P('#7d5a1e', .02), SRED = P('#862a18', .06, '#ff9a70'), SW = P('#b8b2a4', .12, '#fff0d8'), POST = P('#33251d', .01), LAMP = P('#8f2c18', .1, '#ff8a60'), STONE = P('#7c766c', .02), SCR = P('#15171a', .01), BOARD = P('#8f8b80', .04), q;
      var f = F([CU + DU * 20 - 0, CV + 20], [CU - DU * 20, CV - 20]), g = F([CU - DU * 20, CV - 20], [CU + DU * 20, CV + 20]), C = f.L / 2, zc = 33.5;
      // the board: gold rim, red field, both faces
      var inn = all.map(function (p) { return [p[0] * .962, Math.abs(p[0]) < 2.7 && p[1] > zc ? 39 : zc + (p[1] - zc) * .87]; }), T1 = K.triangulate(K.orient(all.slice(), true), []), T2 = K.triangulate(K.orient(inn.slice(), true), []);
      [f, g].forEach(function (s) { T1.forEach(function (t) { poly(s, t.map(function (p) { return [C + p[0], p[1]]; }), .8, GOLD); }); T2.forEach(function (t) { poly(s, t.map(function (p) { return [C + p[0], p[1]]; }), .92, SRED); });
        // the names
        word(s, 'SAM\'S TOWN', C - 16.7, 33.5, 2.95, 4, .75, 1.3, 1.0, GOLD, 1); word(s, 'SAM\'S TOWN', C - 16.7, 33.5, 2.95, 4, .75, .82, 1.08, SW, 1);
        word(s, 'HOTEL & GAMBLING HALL', C - 16.2, 30.55, 1.3, 1.6, .38, .36, 1.0, SW);
        // the dark screen, the blank white board, the red lamps on the posts
        out(s, C - 11.7, C + 11.7, 15.5, 24.4, 0, 1.1, POST, POST); on(s, C - 11.3, C + 11.3, 15.8, 24.1, 1.16, SCR); out(s, C - 11.7, C + 11.7, 7.2, 12.7, 0, 1.1, GOLD2, GOLD2); on(s, C - 11.45, C + 11.45, 7.45, 12.45, 1.16, BOARD); for (q = 1; q < 9; q++) on(s, C - 11.45, C + 11.45, 7.42 + q * .56, 7.48 + q * .56, 1.2, STONE);
        [-7, 7].forEach(function (u) { [25.9, 14.1, 5.7].forEach(function (z) { on(s, C + u - .8, C + u + .8, z - .8, z + .8, .72, LAMP); }); }); });
      // the rim's thickness
      for (q = 0; q < all.length; q++) { var a = all[q], b = all[(q + 1) % all.length], mx = (b[1] - a[1]), mz = -(b[0] - a[0]), e = f(1, 0), o = f(0, 0), k = K.area ? 1 : 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - zc]; if (mx * m[0] + mz * m[1] < 0) { mx = -mx; mz = -mz; } R.facePoly([[f(C + a[0], .8), a[1]], [f(C + b[0], .8), b[1]], [f(C + b[0], -.8), b[1]], [f(C + a[0], -.8), a[1]]], GOLD2, { toward: [(e[0] - o[0]) * mx, (e[1] - o[1]) * mx, mz] }); }
      [-7, 7].forEach(function (u) { var r = K.orient([f(C + u - 1.15, .65), f(C + u + 1.15, .65), f(C + u + 1.15, -.65), f(C + u - 1.15, -.65)], true); wall(r, 4.3, 28.6, POST); var st = K.offset(r, -.35); wall(st, G, 4.3, STONE); sheet(st, 4.3, STONE); }); })();
    var res = R.finish();
    // pinholes: the map takes a block away when the middle of its area lies inside; no sample point of the far ground lies inside
    res.masks = [[-64.4, 48.2, -51.4, 58.5], [-73.1, 82.3, -58.8, 95.3], [-67.1, 44.3, -54.1, 55.9], [-19.5, -30.7, -6.5, -18.5], [-35.8, -54.3, -28.0, -41.3], [75.3, -43.9, 88.3, -33.9]].map(function (b) { return [[b[0] - EX, b[1] - NY], [b[2] - EX, b[1] - NY], [b[2] - EX, b[3] - NY], [b[0] - EX, b[3] - NY]]; });
    res.plants = [[[-134, 55], [-134, -44], [-119, -46], [-109, -65], [-90, -77], [-58, -77], [-58, -63], [-44, -63], [-30, -47], [-1, -47], [-1, -70], [32, -70], [32, -41], [56, -28], [77, -28], [77, -33], [110, -33], [110, -10], [118, -10], [118, 98], [50, 84], [50, -15], [-28, -15], [-28, 55]].map(T), [[94, -41], [108, -39], [107, -34], [94, -35]].map(T), [[58, -45], [64, -45], [63, -87], [57, -87]].map(T)];
    return res;
  }
});
})();
