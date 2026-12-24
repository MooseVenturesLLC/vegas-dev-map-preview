/* Landmark: the VA hospital on North Pecos Road, North Las Vegas, 89086. Not a project: no dot, no card.
   The shade roofs over the parking rows are l-va-shades.js.
   Sources: models/notes-zip-w25.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Blocks, heights and colours: two pictures on the structural engineer's page (day not given) and two in a trade magazine of May 2013, for measuring only, with cameras fitted to three of them. Places and heights good to about 1 to 3 m.
   - The engineer's page: seven stories, two out-patient clinics, administration, mental health and nursing home buildings.
   - Our own inference: every part south of the red and the tall block, the whole east end and all roofs. No picture shows them: plain, one floor.
   Metres east (x) and north (y) of the point -115.0944, 36.2851; heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-va-hospital', {
  name: 'VA Medical Center',
  category: 'Non-Tourism',
  lng: -115.094511, lat: 36.284965,
  clear: 0, rot: 0,
  note: 'The tall gray block, the red block, the blue front, the glass entrances and the green wing after photographs of about 2012 and 2013, measured by us to about 1 to 3 m. ' +
    'Assumed: the parts in the south and the east, plain and one floor high, and all flat roofs. No seal is drawn, only its round place. Outline is open map data.',
  build: function (K, info) {
    var OX = 10, OY = 15, G = -1.2, CA = Math.cos(14.45 * Math.PI / 180), SA = Math.sin(14.45 * Math.PI / 180), i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#8f8470', glass: '#3a4a58', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, GRAY = P('#474c4e', .02), GRAY2 = P('#565b5c', .02), PIER = P('#9a9280', .02), LIGHT = P('#7e8280', .02), PALE = P('#9a998e', .02), WHITE = P('#a39c8c', .02), EDGE = P('#7d7d76', .01), SHADE = P('#5c5a54', .01), GLASS = P('#33475a', .02), GLASS2 = P('#4b6072', .02), MUL = P('#8d9290', .02), DARK = P('#22262a', .01), LIT = P('#a3937a', .3, '#ffe6c4'),
      RED = P('#613c33', .02), RED2 = P('#50332c', .01), BLUE = P('#29395a', .02), BLUE2 = P('#212e48', .01), OLIVE = P('#626545', .02), CORR = P('#667178', .02), LOUV = P('#33383b', .01), PLAIN = P('#85806f', .02), UNIT = P('#73787a', .02), DISC = P('#4a4e50', .02), ROOF = R.L.roof(.27, 0, 1, 1), ROOF2 = R.L.roof(.4, 0, 1, 0), ROOF3 = R.L.roof(.13, 0, 1, 2);
    // the complex's own grid, turned 14.45 degrees: a to the east, b to the north
    function Q(a, b) { return [a * CA - b * SA, a * SA + b * CA]; }
    function rc(a0, a1, b0, b1) { return [Q(a0, b0), Q(a1, b0), Q(a1, b1), Q(a0, b1)]; }
    function q2(l) { return l.map(function (p) { return Q(p[0], p[1]); }); }
    function N(a0, a1, b) { return F(Q(a1, b), Q(a0, b)); } // a front looking north, u from its east end
    function Wf(a, b0, b1) { return F(Q(a, b1), Q(a, b0)); } // looking west, u from its north end
    function E(a, b0, b1) { return F(Q(a, b0), Q(a, b1)); } // looking east, u from its south end
    function T(p) { return [p[0] + OX, p[1] + OY]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1, L, 0); }
    // the kit's own roof surface in flat pieces, without its painted skylights and machine yards
    function sheet(r, z, L, h) { K.triangulate(r, h || []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, z]; }), L, { toward: [0, 0, 1] }); }); }); }
    function under(r, z, L) { R.cap(r, [], z, L, true); }
    // a flat roof behind its wall: outer wall, light edge, inner wall, roof; hs: open courts
    function block(a, z, d, L, Rf, z0, e, ed, hs) { var r = ring(a), q = K.offset(r, e || .4); wall(r, z0 == null ? G : z0, z, L); R.asRoof(function () { R.band(r, q, z, z, ed || EDGE); }); R.walls(q.slice().reverse(), z - d, z, L, 0);
      hs = (hs || []).map(function (h) { return ring(h).reverse(); }); sheet(q, z - d, Rf, hs); hs.forEach(function (h) { R.walls(h, G, z - d, L, 0); }); }
    // a solid piece standing out of a front, from u a to b, n n0 to n1; o: a foot, no top and no back
    function out(f, a, b, z0, z1, n0, n1, L, Tp, o) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); if (o) return; strip([f(b, n0), f(a, n0)], z0, z1, L); var r = K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); sheet(r, z1, Tp || L); if (z0 > .5) under(r, z0, SHADE); }
    function slab(a, z0, z1, L, Tp, Bt) { var r = ring(a); wall(r, z0, z1, L); sheet(r, z1, Tp || L); under(r, z0, Bt || SHADE); }
    // a letter's stroke on a front, from (u0, z0) to (u1, z1), w wide
    function stroke(f, u0, z0, u1, z1, w, n, L) { var l = Math.hypot(u1 - u0, z1 - z0), x = -(z1 - z0) / l * w / 2, y = (u1 - u0) / l * w / 2, a = f(0, 0), b = f(0, 1); R.facePoly([[u0 - x, z0 - y], [u1 - x, z1 - y], [u1 + x, z1 + y], [u0 + x, z0 + y]].map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: [b[0] - a[0], b[1] - a[1], 0] }); }
    function win(f, a, b, z0, z1, L, step) { on(f, a, b, z0, z1, .07, L || GLASS); var m = Math.max(1, Math.round((b - a) / (step || 3))), q; for (q = 1; q < m; q++) on(f, a + (b - a) * q / m - .06, a + (b - a) * q / m + .06, z0, z1, .11, MUL); }
    function curtain(f, a, b, z0, z1, n, s) { on(f, a, b, z0, z1, n, GLASS); var q, m = Math.max(1, Math.round((b - a) / 2.4)); for (q = 0; q <= m; q++) on(f, Math.max(a, a + (b - a) * q / m - .06), Math.min(b, a + (b - a) * q / m + .06), z0, z1, n + .05, MUL); for (q = z0 + s; q < z1 - .3; q += s) on(f, a, b, q - .09, q + .09, n + .08, MUL); on(f, a, b, z1 - .35, z1, n + .1, WHITE); }

    /* ================= the tall gray block, seven stories, round the largest court ================= */
    var TW = -47.6, TE = 35, TN = 43.9, TS = -35.4, ZT = 34.5;
    block(rc(TW, TE, TS, TN), ZT, .8, GRAY, ROOF, G, .5, EDGE, [q2([[-25.6, -12], [3.2, -12], [3.2, 24], [-1.7, 24], [-1.7, 31.7], [-21.5, 31.7], [-21.5, 24], [-25.6, 24]])]);
    // white piers at the ends
    [[-48.3, -45.4, 29.6, 43.5, 35.6], [-48.3, -44, -35.9, -19.2, 36.2], [33, 36.2, 28.2, 43.6, 35.8]].forEach(function (p) { block(rc(p[0], p[1], p[2], p[3]), p[4], .3, PIER, ROOF2, G, .3, PIER); });
    // the north front: ribbon windows, louvres, the lighter bay with its great window
    var A = N(TW, TE, TN), ua = function (a) { return TE - a; };
    [[-35.5, -19.5], [6.2, 22.6]].forEach(function (p) { [[28.2, 30.2], [23.7, 25.5]].forEach(function (z) { win(A, ua(p[1]), ua(p[0]), z[0], z[1], GLASS2, 4); }); });
    [[-40.6, -19.6], [5.7, 29.4]].forEach(function (p) { on(A, ua(p[1]), ua(p[0]), 19, 21.4, .07, LOUV); });
    out(A, ua(3), ua(-16.8), 21.2, 36, -4, 1.3, LIGHT); on(A, ua(.9), ua(-9.5), 22.5, 32.5, 1.36, GLASS); on(A, ua(-12.2), ua(-15.6), 22.5, 32.8, 1.36, GLASS); [1.7, 4.3, 6.9, 9.5].forEach(function (d) { on(A, ua(.9) + d - .06, ua(.9) + d + .06, 22.5, 32.5, 1.4, MUL); }); [25, 27.5, 30].forEach(function (z) { on(A, ua(.9), ua(-9.5), z - .06, z + .06, 1.42, MUL); on(A, ua(-12.2), ua(-15.6), z - .06, z + .06, 1.42, MUL); });
    [18.6, 26.6, 31.4].forEach(function (z) { on(A, 1, ua(-46), z - .05, z + .05, .04, GRAY2); });
    // the letters VA
    (function () { var u = ua(-37.6), z = 27.6, h = 4.4, t = .8; stroke(A, u, z + h, u + 1.6, z, t, .3, WHITE); stroke(A, u + 3.2, z + h, u + 1.6, z, t, .304, WHITE); stroke(A, u + 3.4, z, u + 5, z + h, t, .308, WHITE); stroke(A, u + 6.6, z, u + 5, z + h, t, .312, WHITE); stroke(A, u + 4.2, z + 1.4, u + 5.8, z + 1.4, .6, .316, WHITE); })();
    // the west and east sides: rows of white panels and glass between gray bands
    [[Wf(TW, -19.2, 29.6), 48.8, 11], [E(TE, TS + .4, 28.2), 63, 14]].forEach(function (s, k) { [[30.1, 32.9], [25.5, 27.8], [20.9, 23.2]].forEach(function (z, j) { on(s[0], 0, s[1], z[0], z[1], .06, WHITE); for (var q = 0; q < s[2]; q++) if (q % 2) on(s[0], s[1] * q / s[2], s[1] * (q + 1) / s[2], z[0], z[1], .1, (q * 3 + j * 5 + k) % 29 === 0 ? LIT : GLASS2); }); });
    // the south side: in no picture, the same rows, assumed
    (function () { var s = F(Q(-44, TS), Q(TE, TS)); [[30.1, 32.9], [25.5, 27.8], [20.9, 23.2], [16.3, 18.6], [11.7, 14]].forEach(function (z, j) { on(s, 0, 79, z[0], z[1], .06, LIGHT); for (var q = 0; q < 17; q++) if (q % 2) on(s, 79 * q / 17, 79 * (q + 1) / 17, z[0], z[1], .1, (q + j * 7) % 31 === 0 ? LIT : GLASS2); }); })();
    // plant rooms on the roof
    [[-42, -33, -17, 14, 37.4, WHITE], [-42, -36, 33, 40, 36.6, UNIT], [8, 24, 32, 40, 36.9, UNIT], [12, 28, -30, -10, 37.2, UNIT]].forEach(function (p) { block(rc(p[0], p[1], p[2], p[3]), p[4], .2, p[5], ROOF2, ZT - 1, .3, p[5]); });

    /* ================= the spine: a pale wall with small windows, glass at both ends ================= */
    block(rc(-100.4, 13.9, 42, 61.2), 15.5, .5, LIGHT, ROOF2, G, .4, EDGE);
    (function () { var f = N(-95.8, 10.5, 61.2), q; for (q = 0; q < 30; q++) { var u = 3 + q * 3.4, z = [13, 11.4, 9.6][q % 3]; on(f, u, u + 2.4, z - .3, z + .3, .06, DARK); if (q % 2) on(f, u + 1.1, u + 3.1, z - 2.1, z - 1.6, .06, DARK); } })();
    slab(rc(-108, -100.3, 47.8, 59.5), .3, 17, SHADE, ROOF2, SHADE); curtain(N(-108, -100.4, 59.5), 0, 7.6, 3.3, 17, .1, 2.3); curtain(Wf(-108, 51.5, 59.5), 0, 8, 3.3, 17, .1, 2.3); on(N(-108, -100.4, 59.5), .3, 7.4, G, 3.2, .1, DARK); on(Wf(-108, 51.5, 59.5), .3, 7.7, G, 3.2, .1, DARK);
    block(rc(-108.2, -99, 47.8, 51.5), 17.2, .3, RED, ROOF2, G, .3, RED); block(rc(-107.6, -90, 42, 47.8), 16.9, .3, SHADE, ROOF2, G, .3, EDGE); curtain(Wf(-107.6, 42.2, 47.8), 0, 5.6, .4, 16.6, .1, 2.3); block(rc(-107.3, -98.8, 43, 56.6), 18.4, .4, RED, ROOF2, 14, .4, RED2);
    block(rc(-100.6, -95.8, 58, 65.8), 17.1, .3, PIER, ROOF2, G, .3, PIER);
    slab(rc(13.8, 26.8, 43, 59), .3, 18.4, SHADE, ROOF2, SHADE); curtain(N(13.8, 26.8, 59), 0, 13, 3.4, 18.4, .1, 2.3); curtain(E(26.8, 47.6, 59), 0, 11.4, 3.4, 18.4, .1, 2.3); on(N(13.8, 26.8, 59), .3, 12.7, G, 3.3, .1, DARK); on(E(26.8, 47.6, 59), .3, 11.1, G, 3.3, .1, DARK);
    block(rc(9.4, 13.9, 58, 63.6), 17.6, .3, PIER, ROOF2, G, .3, PIER);

    /* ================= the red block with white piers at its two west corners ================= */
    block(rc(-137, -60, TS + .4, 42.2), 17.3, .7, RED, ROOF, G, .5, RED2); slab(rc(-60.5, TW, -20, 42), G, 15.5, SHADE, ROOF2, SHADE);
    [[-139, -134.6, 29.7, 42.6], [-140.5, -134, -34.9, -21.8]].forEach(function (p) { block(rc(p[0], p[1], p[2], p[3]), 16.9, .3, PIER, ROOF2, G, .3, PIER); });
    (function () { var f = Wf(-137, -21.8, 29.7), g = N(-134.6, -107.6, 42.2), s = F(Q(-134, TS + .4), Q(-60, TS + .4)); [[11.4, 13], [6.8, 8.3], [1.2, 3]].forEach(function (z) { win(f, 6.5, 48.6, z[0], z[1], GLASS2, 3.5); }); [[13.6, 14.1], [11.9, 13.2], [7.6, 9]].forEach(function (z) { win(g, 1.4, 18.9, z[0], z[1], GLASS2, 3.5); }); win(g, 6, 24, 1, 2.6, DARK, 3.5);
      [[11.4, 13], [6.8, 8.3]].forEach(function (z) { win(s, 6, 68, z[0], z[1], GLASS2, 5); }); [3.9, 9.6, 15.2].forEach(function (z) { on(f, 0, 51.5, z - .05, z + .05, .05, RED2); on(g, 0, 27, z - .05, z + .05, .05, RED2); }); on(f, 15, 16.6, 11.45, 12.95, .1, LIT); on(f, 33, 34.6, 6.85, 8.25, .1, LIT); })();
    [[-128, -116, 12, 34, 20.2], [-126, -112, -14, 4, 21.4], [-124, -108, -31, -20, 20.6], [-96, -78, -20, 6, 20.4]].forEach(function (p) { block(rc(p[0], p[1], p[2], p[3]), p[4], .3, UNIT, ROOF2, 16.4, .3, UNIT); });

    /* ================= the low blue front and the pale block with the round place of the seal ================= */
    block(rc(-93.7, 13.7, 60.8, 92), 7.5, .6, BLUE, ROOF, G, .5, BLUE2);
    (function () { var f = Wf(-93.7, 66, 92), g = N(-93.7, -62.9, 92), h = N(-46, 13.7, 92), e = E(13.7, 61, 92); win(f, 2, 9.5, .4, 4, GLASS, 2.5); win(f, 12.5, 22, .4, 4, GLASS, 2.5); win(g, 3, 27, .4, 4, GLASS, 3); win(h, 4, 25, .4, 4, GLASS, 3); win(h, 30, 55, .4, 4, GLASS, 3); win(e, 3, 28, .4, 4, GLASS, 3); [f, g, h, e].forEach(function (s) { on(s, 0, s.L, 5.1, 5.2, .06, BLUE2); }); })();
    block(rc(-62.9, -46, 62.5, 99.4), 14.3, .5, PALE, ROOF2, G, .4, WHITE);
    (function () { var f = N(-62.9, -46, 99.4), w = Wf(-62.9, 62.5, 99.4), q, c = 6.4, o = f(0, 0), d = f(0, 1), disc = function (r, n, L) { var p = []; for (q = 0; q < 20; q++) p.push([f(c + r * Math.cos(q * Math.PI / 10), n), 5.2 + r * Math.sin(q * Math.PI / 10)]); R.facePoly(p, L, { toward: [d[0] - o[0], d[1] - o[1], 0] }); };
      disc(3.7, .2, DISC); disc(3.2, .26, WHITE); disc(2.7, .32, DISC); out(f, -.6, 11.6, 9.6, 10.4, 0, 1.6, WHITE); out(f, 12.2, 17.4, 5.6, 6.3, 0, 1.2, WHITE); [[2.5, 6, 11.2], [6.5, 10, 9], [3, 7, 6.6]].forEach(function (p) { out(w, p[0], p[1], p[2], p[2] + .6, 0, .9, WHITE); }); for (q = 0; q < 6; q++) on(w, 19, 36, 8.4 + q * .8, 8.8 + q * .8, .08, LIGHT); })();

    /* ================= the green and gray wing in the east ================= */
    block(rc(34, 76.4, -53.8, 47.6), 12, .6, CORR, ROOF, G, .5, OLIVE, [rc(35.2, 56, -21, 3.3), rc(36.8, 56.2, 23.8, 42)]);
    block(rc(27, 34.5, 34, 47.6), 11.4, .4, CORR, ROOF2, G, .4, EDGE);
    (function () { var f = N(27, 80, 47.6), u = function (a) { return 80 - a; }, g; block(rc(76.2, 80, 42.1, 47.6), 12, .4, CORR, ROOF2, G, .4, OLIVE); on(f, 0, u(35), 10.9, 12.02, .08, OLIVE); out(f, u(71.3), u(67.7), G, 12.3, 0, .6, OLIVE, OLIVE); curtain(f, u(67.7), u(61), .5, 11.8, .2, 2.3); on(f, .3, u(71.4), G, 5.6, .06, SHADE); on(f, u(60.8), u(28), G, 5.4, .06, SHADE); [1.4, 5.6].forEach(function (x) { out(f, x, x + .8, G, 5.6, 0, .5, CORR, CORR, 1); }); for (g = 0; g < 7; g++) out(f, u(58.6 - g * 4.6), u(58.6 - g * 4.6) + .8, G, 5.4, 0, .5, CORR, CORR, 1); win(f, .3, u(71.4), 7.4, 8.3, GLASS2, 2); win(f, u(60.6), u(36), 7.4, 8.3, GLASS2, 2.5); })();
    (function () { var s = F(Q(34, -53.8), Q(76.4, -53.8)), e = E(76.4, -53, 42); [[7.4, 8.6]].forEach(function (z) { win(s, 3, 39, z[0], z[1], GLASS2, 4); win(e, 30, 92, z[0], z[1], GLASS2, 5); }); on(s, 0, s.L, 10.9, 12.02, .06, OLIVE); on(e, 0, 95, 10.9, 12.02, .06, OLIVE); })();

    /* ================= what no picture shows: plain, one floor ================= */
    var LOW = 5.5;
    [q2([[-26.2, TS + 1], [-26.2, -110.2], [-5.5, -111.1], [-5.4, -114.2], [2.7, -114.3], [2.9, -62.8], [7.9, -63], [8, -46.7], [15.9, -46.8], [15.9, TS + 1]]),
      q2([[-111.8, TS + 1], [-111.8, -38], [-108.8, -38], [-108.1, -53], [-134.6, -53.1], [-134.7, -63.4], [-145.8, -62.1], [-145.7, -55.7], [-161.6, -56], [-161.3, -62.1], [-180.2, -62.2], [-180.2, -90.9], [-142.3, -90.8], [-142, -77.9], [-134.5, -77.9], [-134.4, -91.3], [-78.3, -91.4], [-78.7, -52.7], [-96.7, -53], [-96.7, -43.5], [-92.7, -43.5], [-92.7, TS + 1]]),
      q2([[76, -53.6], [100.8, -53.7], [100.7, -33], [104.2, -32.8], [104.2, -25.5], [76, -25.7]]),
      q2([[79.6, 47.5], [79.6, 42.2], [135, 42.1], [134.9, 28.2], [101.6, 28.3], [101.5, 20.4], [98, 20.3], [97.7, 9.4], [112, 9.2], [112.4, -6.7], [127.9, -6.7], [127.9, -20.2], [139.4, -20.1], [139.4, -16], [165.3, -15.9], [165.3, -20.3], [178.2, -20.2], [178.1, -6.8], [193.9, -6.9], [193.8, 11.5], [207.3, 11.6], [207.3, 21.9], [203.4, 21.9], [203.2, 28.8], [175.8, 28.6], [176, 41.5], [203.6, 41.7], [206.2, 48], [206.3, 59.7], [193.8, 59.6], [193.5, 78], [176, 78], [175.7, 90], [159.3, 89.8], [159.3, 51.6], [145, 51.9], [145, 59.6], [128.5, 59.5], [128.9, 47.5]])]
      .forEach(function (r, k) { block(r, LOW, .5, PLAIN, k % 2 ? ROOF : ROOF2, G, .4, EDGE, k === 3 ? [rc(121.2, 128.4, 2, 9.9)] : 0); });

    /* ================= the entrance roofs ================= */
    slab(rc(-148.5, -123.9, 59.5, 67), 5.4, 5.8, WHITE, WHITE, LIGHT); slab(rc(-131.1, -108.2, 51.3, 58), 4.2, 4.6, WHITE, WHITE, LIGHT);
    for (i = 0; i < 5; i++) { var c = T(Q(-146.6 + i * 5.3, 63.2)), e = T(Q(-146.6 + i * 5.3, 60)), g = T(Q(-146.6 + i * 5.3, 66.6)); R.box(c[0], c[1], G, .8, .8, 7.7 - G, 14.45 * Math.PI / 180, WHITE, WHITE); R.member([c[0], c[1], 7.5], [e[0], e[1], 5.8], .14, .14, WHITE); R.member([c[0], c[1], 7.5], [g[0], g[1], 5.8], .14, .14, WHITE); }
    [[-129, 52.2], [-129, 57.1], [-120, 52.2], [-120, 57.1], [-111.5, 52.2], [-111.5, 57.1]].forEach(function (p) { var c = T(Q(p[0], p[1])); R.box(c[0], c[1], G, .35, .35, 4.2 - G, .25, WHITE, WHITE, true); });
    slab(rc(38, 60, 53.2, 66.5), 6, 6.4, UNIT, UNIT, SHADE); [[41, 56], [41, 63.6], [57, 56], [57, 63.6]].forEach(function (p) { var c = T(Q(p[0], p[1])); R.box(c[0], c[1], G, .7, .7, 6 - G, .25, UNIT, UNIT, true); });

    var res = R.finish();
    // pinholes: the map takes a block away when the middle of its area lies inside; no sample point of the far ground lies inside
    res.masks = [[-27.0, -10.1, -14.0, -0.2], [162.3, 67.0, 172.5, 80.0], [-148.9, 26.1, -146.5, 28.5], [-131.5, 21.7, -129.1, 24.1]].map(function (m) { return [[m[0], m[1]], [m[2], m[1]], [m[2], m[3]], [m[0], m[3]]].map(T); });
    res.plants = [q2([[-181, -92], [-77, -92.5], [-77, -52], [-90, -36.5], [-28, -36.5], [-28, -112], [4.5, -115.5], [5, -64], [17, -48], [33, -55], [102, -55], [105, -25], [77.5, -25], [77.5, 41], [100, 41], [100, 22], [96.5, 21], [96.5, 8], [111, 8], [111, -8], [126.5, -8], [126.5, -22], [180, -22], [195, -8], [209, 11], [208, 61], [195, 61], [178, 91], [158, 91], [158, 53], [146, 61], [62, 48.8], [62, 68], [28, 60.5], [16.5, 60.5], [16.5, 94], [-45, 94], [-45, 101], [-64, 101], [-64, 93.5], [-95, 93.5], [-102, 68], [-150, 68], [-150, 58], [-110, 50], [-110, 43.5], [-142, 43.5], [-142, -36.5], [-111, -40], [-110, -52], [-181, -54]])].map(function (p) { return p.map(T); });
    return res;
  }
});
})();
