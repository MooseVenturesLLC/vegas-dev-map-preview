/* Landmark: Aquarius Casino Resort, Casino Drive, Laughlin. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w14.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Heights, bays, signs: read by us from three photographs (June 2008, October 2013, September 2018), good to about 2 m.
   - Colors: the daylight pictures of 2008 and 2018.
   - West side, the drive-up entrance, the roofs and the land side of the casino: drawn plainly, assumed.
   Metres east (x) and north (y) of the point -114.571988, 35.163689 (ZX, ZY = that point in the measuring frame). */
(function () {
'use strict';
VDMModels.define('L-aquarius', {
  name: 'Aquarius Casino Resort',
  category: 'Tourism',
  lng: -114.571988, lat: 35.163689,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Heights, window bays and signs fitted by us on photographs of 2008, 2013 and 2018, good to about 2 m. ' +
    'Assumed: the west side, the drive-up entrance, all roofs. The boat dock and the river terrace are not drawn.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#a59d8f', glass: '#3f393a', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, i, k, ZX = 91, ZY = -201, DZ = 5.8;
    var CON = P('#a0978a', .02), CON2 = P('#8f877b', .02), WHITE = P('#a9a69e', .02), MAUVE = P('#4a4244', .05), MAUVE2 = P('#433b3d', .05), SIDE = P('#33282b', .03), LINE = P('#7a7472', .02), LIT = P('#8c7f69', .16, '#ffe6c4'), BRONZE = P('#40352b', .02),
      ROOF = P('#85817a', .01), UNIT = P('#77756f', .01), DARK = P('#1d1c1c', .01), TEAL = P('#4b5c59', .02), BLUE = P('#33506c', .03);
    function G(q) { return [q[0] - ZX, q[1] - ZY]; }
    function gs(r) { return r.map(G); }
    function strip(pts, z0, z1, L) { R.walls(gs(pts), z0 + DZ, z1 + DZ, L, 0, 0, true); }                    // faces the right of its direction
    function wall(r, z0, z1, L) { R.walls(K.orient(gs(r), true), z0 + DZ, z1 + DZ, L, 0); }
    function cap(r, z, L, down) { var q = K.orient(gs(r), true); if (down) R.cap(q, [], z + DZ, L, true); else R.asRoof(function () { R.cap(q, [], z + DZ, L); }); }
    function block(r, z0, z1, L, T) { wall(r, z0, z1, L); var q = K.orient(gs(r), true), n = K.offset(q, .4); R.asRoof(function () { R.band(q, n, z1 + DZ, z1 + DZ, L); R.walls(n.slice().reverse(), z1 - .6 + DZ, z1 + DZ, CON2, 0); R.cap(n, [], z1 - .6 + DZ, T || ROOF); }); }
    function rect(x0, x1, y0, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
    function poly(pts, L, o) { R.facePoly(pts.map(function (q) { return [G(q), q[2] + DZ]; }), L, o); }
    var seed = 11; function rnd() { seed = (seed * 1103 + 12345) % 65521; return seed / 65521; }
    // a wall as a line A to B, outside on the right: at(a, o) = a metres along, o metres out
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; return { l: l, d: d, n: [d[1], -d[0]], at: function (a, o) { return [A[0] + d[0] * a + d[1] * (o || 0), A[1] + d[1] * a - d[0] * (o || 0)]; } }; }
    function on(w, a, b, z0, z1, L, o) { strip([w.at(a, o == null ? .06 : o), w.at(b, o == null ? .06 : o)], z0, z1, L); }
    var bar = function (a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }, O4 = [bar(0, .28, 0, 1), bar(.72, 1, 0, 1), bar(.2, .8, .82, 1), bar(.2, .8, 0, .18)], GL = {
      A: [[[0, 0], [.3, 0], [.62, 1], [.38, 1]], [[.7, 0], [1, 0], [.62, 1], [.38, 1]], bar(.2, .8, .24, .4)], Q: O4.concat([[[.5, .2], [.75, .3], [1.2, -.22], [.85, -.22]]]), U: [bar(0, .28, 0, 1), bar(.72, 1, 0, 1), bar(.2, .8, 0, .2)],
      R: [bar(0, .3, 0, 1), bar(0, .9, .8, 1), bar(0, .9, .38, .56), bar(.68, 1, .46, .92), [[.42, .42], [.74, .42], [1, 0], [.68, 0]]], I: [bar(.28, .72, .52, 1), bar(.22, .66, 0, .46)], S: [bar(0, 1, .8, 1), bar(0, .3, .45, .9), bar(0, 1, .41, .59), bar(.7, 1, .1, .55), bar(0, 1, 0, .2)] };
    var INK = ['#2b4560', '#275451', '#2b4560', '#3c5533', '#74642f', '#c6bea8', '#7a4c28', '#682826'].map(function (c) { return P(c, .03); }), PINK = P('#8f5860', .03);
    // the sign: AQUARIUS, each letter its own color, a round pink jar over the I
    function sign(w, a, b, z, h) { var p = (b - a) / 8, f = { toward: [w.n[0], w.n[1], 0] }; 'AQUARIUS'.split('').forEach(function (c, q) { GL[c].forEach(function (g, j) { poly(g.map(function (t) { return w.at(a + p * (q + .08 + .82 * t[0]), .35 + .008 * j).concat(z + t[1] * h); }), INK[q], f); }); });
      var m = [], c0 = a + p * 6, r = h * .52; for (k = 0; k < 10; k++) m.push(w.at(c0 + r * 1.15 * Math.cos(k * Math.PI / 5), .42).concat(z + h * 1.4 + r * Math.sin(k * Math.PI / 5))); poly(m, PINK, f); }

    /* ================= the two hotel towers: bent slabs, glass river end, folded glass on the long sides ================= */
    var Z0 = -14, ZG = 4.7, ZT = 44.4, ZR = 45.8, ROWS = 15, DR = (ZT - ZG) / ROWS;
    // folded glass: every bay a flat pane leaning out, with a dark return at its river side; rows marked by light lines
    function leaf(w, a, b, n, back) { var p = (b - a) / n, q, r; for (q = 0; q < n; q++) { var x0 = a + p * q, x1 = x0 + p, i0 = back ? .95 : .15, i1 = back ? .15 : .95; strip([w.at(x0, i0), w.at(x1, i1)], ZG, ZT, q % 5 === 3 ? MAUVE2 : MAUVE); if (back) strip([w.at(x0, .15), w.at(x0, .95)], ZG, ZT, SIDE); else strip([w.at(x1, .95), w.at(x1, .15)], ZG, ZT, SIDE);
        on(w, back ? x0 : x1 - .22, back ? x0 + .22 : x1, ZG, ZT, LINE, .99);
        for (r = 0; r < ROWS; r++) { var t = rnd(); if (t < .16) on(w, x0 + .5, x1 - .5, ZG + DR * r + .5, ZG + DR * r + 2.2, t < .028 ? LIT : MAUVE2, 1); } }
      for (r = 0; r <= ROWS; r++) on(w, a, b, ZG + DR * r - .11, ZG + DR * r + .11, LINE, 1.02); on(w, a - .1, b + .1, ZT, ZT + .5, CON, 1.02); R.asRoof(function () { cap([w.at(a, 0), w.at(b, 0), w.at(b, 1.02), w.at(a, 1.02)], ZT + .5, CON); }); cap([w.at(a, 0), w.at(b, 0), w.at(b, 1.02), w.at(a, 1.02)], ZG - .1, CON2, true); }
    function tower(q) { var body = q.body; block(body, Z0, ZR, CON);
      // river end: glass in three panels between two concrete posts
      var E = line(q.end[0], q.end[1]), l = E.l; on(E, .6, l - .6, ZG, ZT, MAUVE, .1); [.31, .69].forEach(function (t) { on(E, l * t - .35, l * t + .35, ZG, ZT, CON, .3); }); for (k = 0; k <= ROWS; k++) on(E, .6, l - .6, ZG + DR * k - .12, ZG + DR * k + .12, LINE, .16); for (k = 0; k < 9; k++) { var c = Math.floor(rnd() * 3), r = Math.floor(rnd() * ROWS); on(E, l * [.08, .39, .77][c], l * [.24, .6, .92][c], ZG + DR * r + .5, ZG + DR * r + 2.2, k < 2 ? LIT : MAUVE2, .13); }
      // four glass leaves
      q.leaves.forEach(function (f) { leaf(line(f[0], f[1]), f[2], f[3], f[4], f[5]); });
      // the concrete shaft at the bend, small windows down its flat side; the long box on the river half with the names
      block(q.shaft, Z0, 53, CON); var F = line(q.slot[0], q.slot[1]); for (k = 0; k < 14; k++) on(F, q.win, q.win + 1.1, 7 + 2.65 * k, 8 + 2.65 * k, DARK); block(q.box, ZR - .7, 53.5, CON);
      q.signs.forEach(function (s) { sign(line(s[0], s[1]), s[2], s[3], 46.6, 3.5); }); }
    var A = [147.2, -280.6], B = [151, -263.5], C = [73.4, -242.1], D = [64.7, -242.6], E = [-2.3, -261.1], F = [2, -278.6], H = [72.4, -259.6];
    function inset(p, q, a, b, m) { var w = line(p, q); return [w.at(a, -m), w.at(b, -m)]; }
    // long faces run anticlockwise round each tower, so every line has the outside on its right
    var LS = line(H, A).l, LN = line(B, C).l, WS = line(F, H).l, WN = line(D, E).l;
    var s1 = inset(H, A, 1, LS - 4, 3), s2 = inset(B, C, 4, LN - 1, 3);
    tower({ body: [A, B, C, D, E, F, H], end: [A, B], leaves: [[H, A, 2.5, LS - 9, 16, false], [B, C, 8, LN - .6, 16, true], [F, H, 1, WS - 8.5, 16, false], [D, E, .6, WN - 1, 16, true]], shaft: [[64, -263.6], [73.4, -261.1], [73.6, -241.7], [64.6, -242.2]], slot: [[73.6, -241.7], [64.6, -242.2]], win: 5.9, box: [s1[0], s1[1], s2[0], s2[1]], signs: [[s1[0], s1[1], 30, 47], [s2[0], s2[1], 30, 48]] });
    var a = [72.9, -161.3], b = [150.1, -139.9], c = [145.7, -123.8], d = [72, -142.3], e = [64.7, -142.8], f = [-9.1, -123.8], g = [-13.9, -139.9], h = [63.8, -161.3];
    var MS = line(a, b).l, MN = line(c, d).l, VS = line(g, h).l, VN = line(e, f).l, t1 = inset(a, b, 1, MS - 4, 3), t2 = inset(c, d, 4, MN - 1, 3);
    tower({ body: [a, b, c, d, e, f, g, h], end: [b, c], leaves: [[a, b, .6, MS - 8, 16, false], [c, d, 9, MN - 2.5, 16, true], [g, h, 1, VS - .6, 16, false], [e, f, 8.5, VN - 1, 17, true]], shaft: [[63.8, -161.7], [73, -161.7], [73.2, -140.9], [63.8, -138.4]], slot: [[63.8, -161.7], [73, -161.7]], win: 2.2, box: [t1[0], t1[1], t2[0], t2[1]], signs: [[t1[0], t1[1], 28, 45.5], [t2[0], t2[1], 25, 43]] });

    /* ================= the casino round their feet ================= */
    var CAS = [[-9.1, -123.8], [-13.9, -139.9], [36.3, -154], [36.8, -188.1], [14.1, -188.1], [14.1, -215.3], [36.3, -215.3], [36.3, -249.9], [-2.3, -261.1], [2, -278.6], [72.4, -259.6], [147.2, -280.6], [151, -263.5], [147, -236], [147, -181], [147, -143], [145.7, -123.8], [72, -142.3], [64.7, -142.8]];
    block(CAS, Z0, 4.6, CON);
    // river front: a white band over brown glass and white posts; the taller north part with a high row of glass
    block([[140, -236], [158.3, -235.3], [159.2, -213.9], [150, -211.6], [150, -181], [152, -175.4], [140, -175.4]], Z0, 3.3, WHITE); block(rect(140, 164.6, -175.4, -142.8), Z0, 5, WHITE); block([[145, -281], [156.8, -280.6], [163.6, -277.1], [164.1, -235.8], [140, -235.8]], Z0, -2.6, CON);
    [[line([158.3, -235.3], [159.2, -213.9]), 5, -5, -2.4], [line([150, -211.6], [150, -181]), 7, -5, -2.4], [line([164.6, -175.4], [164.6, -142.8]), 8, -.6, 2.5], [line([163.8, -262], [164.1, -235.8]), 5, -5, -3.4]].forEach(function (q) { var w = q[0], n = q[1], p = w.l / n; for (k = 0; k < n; k++) on(w, k * p + .4, (k + 1) * p - .4, q[2], q[3], (k * 5) % 7 === 2 ? LIT : BRONZE); on(w, 0, w.l, q[3] + .3, q[3] + .9, CON2, .4); for (k = 0; k <= n; k++) on(w, Math.max(0, k * p - .25), Math.min(w.l, k * p + .25), Z0, q[3] + .3, WHITE, .35); });
    // the round river entrance with its blue wave
    (function () { var o = G([160.5, -238]); R.cyl(o[0], o[1], 3.4, Z0 + DZ, 1.2 + DZ, 14, WHITE); R.asRoof(function () { R.cap(rect(-2.2, 2.2, -2.2, 2.2).map(function (q) { return [o[0] + q[0], o[1] + q[1]]; }), [], 1.22 + DZ, ROOF); });
      var w = line([164, -241.5], [164, -234.5]), v = line([163.6, -234.5], [163.6, -241.5]), disc = function (u, a, z, r, o, L) { var m = []; for (k = 0; k < 12; k++) m.push(u.at(a + r * Math.cos(k * Math.PI / 6), o).concat(z + r * Math.sin(k * Math.PI / 6))); poly(m, L, { toward: [u.n[0], u.n[1], 0] }); };
      [[w, 1], [v, -1]].forEach(function (q) { disc(q[0], 3.5, 3.9, 2.7, 0, BLUE); disc(q[0], 3.5 + .5 * q[1], 3.5, 1.7, .05, WHITE); disc(q[0], 3.5 + 1 * q[1], 3.1, 1.3, .1, TEAL); }); on(w, .8, 6.2, -5.8, -2.6, DARK, .1); on(w, 1, 6, -1.6, -.4, BRONZE, .1); })();
    // north side: the tall blank hall, the lower part beside it, the loading wall in front
    block([[40.1, -136], [62.3, -140.4], [147.7, -118.9], [143.6, -108], [38.9, -108]], Z0, 4.2, CON); block([[45, -137], [62.3, -140.4], [105, -129.7], [105, -108.4], [45, -108.4]], 3.6, 12, CON); block(rect(39.6, 142, -108, -98.5), Z0, -.3, WHITE);
    (function () { var w = line([142, -98.5], [39.6, -98.5]); for (k = 0; k < 9; k++) { on(w, 4 + 11 * k, 4.8 + 11 * k, Z0, .2, CON2, .3); if (k % 2) on(w, 7 + 11 * k, 11 + 11 * k, -5.8, -2.4, UNIT); } })();
    // land side: two rows of dark glass in the middle, a flat canopy over the drive
    (function () { var w = line([14.1, -188.1], [14.1, -215.3]); [[-5.4, -2], [-.8, 2.2]].forEach(function (z, n) { [[2, 11], [16, 25]].forEach(function (q) { on(w, q[0], q[1], z[0], z[1], n ? BRONZE : DARK); }); }); var c = rect(-4, 14.1, -212, -191); wall(c, 1, 2.6, WHITE); cap(c, 2.6, ROOF); cap(c, 1, CON2, true); [[-3, -210.5], [-3, -193.5]].forEach(function (q) { wall(rect(q[0], q[0] + 1.2, q[1], q[1] + 1.2), Z0, 1, WHITE); }); })();
    [[45, -200, 12, 8], [70, -215, 9, 9], [95, -190, 16, 7], [100, -225, 10, 8], [45, -228, 8, 6], [122, -205, 9, 10], [118, -165, 10, 6]].forEach(function (q, n) { block(rect(q[0], q[0] + q[2], q[1], q[1] + q[3]), 3.9, 6 + (n % 3) * .7, UNIT, UNIT); });

    /* ================= the garage: four decks, concrete ends, gray green bands on the river side ================= */
    var GX = rect(2.5, 116.3, -355, -282.8), GI = rect(4, 114.8, -353.5, -284.3); wall(GI, Z0, 9.4, DARK); R.asRoof(function () { cap(GX, 9.4, UNIT); });
    [[116.3, -355, 116.3, -282.8, TEAL, 4], [2.5, -282.8, 2.5, -355, TEAL, 4], [2.5, -355, 116.3, -355, CON, 12], [116.3, -282.8, 2.5, -282.8, CON, 12]].forEach(function (q) { var w = line([q[0], q[1]], [q[2], q[3]]), n = q[5], p = w.l / n; [9.4, 5.5, 1.6, -2.3].forEach(function (z) { on(w, 0, w.l, z - .3, z + 1.1, q[4], 0); cap([w.at(0, 0), w.at(w.l, 0), w.at(w.l, -1.5), w.at(0, -1.5)], z - .3, CON2, true); }); on(w, 0, w.l, Z0, -5, CON, 0); for (k = 0; k <= n; k++) on(w, Math.max(0, k * p - .4), Math.min(w.l, k * p + .4), Z0, 11, q[4], .25); });
    [[line([98, -355], [116.3, -355]), 0], [line([2.5, -355], [16, -355]), 0], [line([116.3, -282.8], [106, -282.8]), 0]].forEach(function (q) { on(q[0], 0, q[0].l, Z0, 10.9, CON, .3); });
    R.walls(gs(GX).slice().reverse(), 9.4 + DZ, 10.5 + DZ, CON2, 0);

    var r = R.finish();
    // the map's own shapes give way inside these outlines only: casino with both towers, the hall north of it, the garage
    r.masks = [gs([[-9.1, -123.8], [-13.9, -139.9], [36.3, -154], [36.8, -188.1], [14.1, -188.1], [14.1, -215.3], [36.3, -215.3], [36.3, -249.9], [-2.3, -261.1], [2, -278.6], [72.4, -268], [147.2, -280.6], [156.8, -280.6], [163.6, -277.1], [164.1, -235.8], [159.2, -213.9], [152, -175.4], [164.6, -175.4], [164.6, -142.8], [151, -143.3], [147.7, -118.9], [141.4, -99.5], [39.6, -97.5], [38.7, -130.1]]), gs([[3.5, -283], [2.5, -354.5], [116.3, -355], [116.3, -282.5]])];
    return r;
  }
});
})();
