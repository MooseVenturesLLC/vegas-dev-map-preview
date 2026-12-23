/* Landmark: Paul McDermott Physical Education Complex, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv5-a.md (2026-12-22).
   - Outlines: OpenStreetMap ways 129477682 (B, C, D, E), 319208741 (F, G), 548048090 (H), 1426695285 (yard), relation 19434878 (A, with its court);
     metres round lng -115.14579, lat 36.10937 (x east, y north). Letters: UNLV's own plan of the complex.
   - Floors: A 2, B 1, C 1, D 2, E 2, F 2, G 1; opened 1974, G in 1991 (UNLV, unlv.edu/maps, read 2026-12-22). No height is published.
   - Heights: MEASURED BY US on UNLV's photographs: halls B, D, E 10.2 m, F 8.8 m, G 5.5 m, A 8.4 m, C 4 m. Likely error 1 m (C and F 1.5 m).
   In no picture: C but for one stretch of wall, H, the east sides of E and B, the north and west sides of F, the south and west sides of A. All plain. */
(function () {
'use strict';
VDMModels.define('L-mcdermott-pe', {
  name: 'Paul McDermott Physical Education Complex, UNLV',
  category: 'Non-Tourism',
  lng: -115.14579, lat: 36.10937,
  clear: 0, rot: 0,
  note: 'Outlines: OpenStreetMap. One and two floors, opened 1974, the research wing in 1991: UNLV. Heights measured by us on UNLV photographs (halls 10.2 m, ' +
    'give or take 1 m). Look: UNLV photographs of seven sides. The low middle part and the small north-west building are plain: no picture shows them.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#a3988d', glass: '#1f2a3a', coat: .4, light: '#ffe2b4' } });
    var BL = R.L.paint('#958a80', .03), BJ = R.L.paint('#7d736b', .01), BD = R.L.paint('#8a8078', .02), FA = R.L.paint('#cbc5b8', .025), FJ = R.L.paint('#a8a297', .01), SOF = R.L.paint('#a59d90', .02), COL = R.L.paint('#dedbd3', .02),
      GL = R.L.paint('#161a20', .02), MU = R.L.paint('#7c8288', .02), RED = R.L.paint('#a3241f', .02), DK = R.L.paint('#222426', .01), WH = R.L.paint('#d8d7d2', .02), TAN = R.L.paint('#b3a591', .02), GRN = R.L.paint('#83826c', .02),
      RF = R.L.concrete(.005, '#a89e8f'), RG = R.L.concrete(.005, '#959796'), CAPL = R.L.paint('#d2cdc2', .02), STEP = R.L.concrete(.01, '#bdb8ad'), MET = R.L.paint('#8f9294', .02),
      LIT = R.facade('glass', { H: 20, lit: .8, albedo: '#2a2a2a', coat: .2, light: '#ffe0ae' });
    /* a wall line from A to B with the outside on the right hand; at(s, o): s metres along, o metres out */
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), a = (B[0] - A[0]) / l, b = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { o = o || 0; return [A[0] + a * s + b * o, A[1] + b * s - a * o]; } }; }
    function wl(n, s0, s1, o, y0, y1, L) { var k = y0 < 4 ? Math.max(1, Math.ceil((s1 - s0) / 8)) : 1, p = []; for (var i = 0; i <= k; i++) p.push(n.at(s0 + (s1 - s0) * i / k, o)); R.walls(p, y0, y1, L, 0, s0, true); }
    function flat(n, s0, s1, o0, o1, y, L, dn) { R.cap([n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)], [], y, L, dn); }
    function dense(r) { var o = []; r.forEach(function (p, i) { var q = r[(i + 1) % r.length], k = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 8)); for (var j = 0; j < k; j++) o.push([p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); }); return o; }
    /* split-face block: the wall, and a few of its course lines (every course would only shimmer from the map's height) */
    function blockWall(n, s0, s1, o, y0, y1) { wl(n, s0, s1, o, y0, y1, BL); for (var y = 1.2; y < y1 - .3; y += 1.2) if (y > y0) wl(n, s0, s1, o + .015, y - .025, y + .025, BJ); }
    /* the roof of a hall: a deep pale concrete edge, its panel joints, the soffit, a low lip */
    function roof(r, B, T, look, gap) {
      R.walls(r, B, T, FA); var inn = K.offset(r, .35); R.band(r, inn, T, T, CAPL); R.walls(inn.slice().reverse(), T - .35, T, FA); R.cap(inn, [], T - .35, look); R.cap(r, [], B, SOF, true);
      r.forEach(function (p, i) { var n = line(p, r[(i + 1) % r.length]), k = Math.round(n.l / gap); for (var j = 1; j < k; j++) wl(n, n.l * j / k - .03, n.l * j / k + .03, .02, B, T, FJ); });
    }
    /* a big round block drum with its smooth white collar under the roof edge */
    function drum(x, y, r, B) { R.cyl(x, y, r, 0, B - .45, 24, BL); R.cyl(x, y, r - .12, B - .45, B, 24, COL); for (var h = 1.2; h < B - .6; h += 1.2) R.cyl(x, y, r + .015, h - .025, h + .025, 24, BJ); }
    /* the four corners of a hall, each side of its roof moved in by its own depth: ring CCW, d[i] for the side from i to i + 1 */
    function inset(r, d) { var n = r.length; return r.map(function (p, i) { var a = line(r[(i + n - 1) % n], p), b = line(p, r[(i + 1) % n]), da = d[(i + n - 1) % n], db = d[i], P = a.at(0, -da), Q = a.at(a.l, -da), S = b.at(0, -db), T = b.at(b.l, -db);
      var x1 = Q[0] - P[0], y1 = Q[1] - P[1], x2 = T[0] - S[0], y2 = T[1] - S[1], t = ((S[0] - P[0]) * y2 - (S[1] - P[1]) * x2) / (x1 * y2 - y1 * x2); return [P[0] + x1 * t, P[1] + y1 * t]; }); }
    function corner(r, i, d) { return inset(r, r.map(function () { return d; }))[i]; }
    function beam(n, B) { wl(n, 0, n.l, .12, B - .55, B, SOF); flat(n, 0, n.l, 0, .12, B - .55, SOF, true); }
    function red(n, s, w, h) { wl(n, s - w / 2 - .08, s + w / 2 + .08, .03, 0, h + .08, DK); wl(n, s - w / 2, s + w / 2, .06, .05, h, RED); wl(n, s - w / 2, s + w / 2, .08, 2.12, 2.17, DK); wl(n, s - .2, s + .2, .2, h + .35, h + .6, DK); }
    function units(q, y) { q.forEach(function (u) { R.box(u[0], u[1], y, u[2], u[3], u[4], .06, MET, R.L.plant(1)); }); }
    var i, n, w, r, c;

    /* ================= B, the gymnasium: portico and drums on the south ================= */
    var T = 10.2, Bt = 8.1, rd = 2.1, re = 1.65;
    r = [[-11.5, -102.2], [17.6, -100.4], [15.9, -61], [-13.8, -62.6]]; roof(r, Bt, T, RF, 6); w = inset(r, [3.9, .6, 0, .6]);
    for (i = 0; i < 4; i++) { n = line(w[i], w[(i + 1) % 4]); blockWall(n, 0, n.l, 0, i === 2 ? 3.6 : 0, Bt); if (i !== 2) beam(n, Bt); }
    n = line(w[0], w[1]); red(n, n.l * .24, 1.1, 2.85); red(n, n.l * .74, 1.1, 2.85); [0, 1].forEach(function (k) { c = corner(r, k, re + .15); drum(c[0], c[1], re, Bt); });

    /* ================= E, the north hall: the same portico turned north ================= */
    r = [[-20.8, 60.1], [8.3, 61.4], [5.9, 101.7], [-23.1, 100]]; roof(r, Bt, T, RF, 6); w = inset(r, [0, .6, 3.9, .6]);
    for (i = 0; i < 4; i++) { n = line(w[i], w[(i + 1) % 4]); blockWall(n, 0, n.l, 0, i === 0 ? 3.6 : 0, Bt); if (i) beam(n, Bt); }
    n = line(w[2], w[3]); red(n, 8.7, 1, 2.85); red(n, 23.5, 1, 2.85); [2, 3].forEach(function (k) { c = corner(r, k, re + .15); drum(c[0], c[1], re, Bt); });
    // the low block garden wall along the walk at its north-west corner
    [[[-24.2, 95.2], [-25.6, 72]], [[1.5, 103.4], [-19, 102.3]]].forEach(function (q) { n = line(q[1], q[0]); wl(n, 0, n.l, .15, 0, .8, BL); flat(n, 0, n.l, -.15, .15, .8, BD); n = line(q[0], q[1]); wl(n, 0, n.l, .15, 0, .8, BL); });

    /* ================= D, the pool: glass between the drums on the north, block on the south and west, high glass over C's roof on the east ================= */
    r = [[-66.4, -38.2], [-30.9, -36.3], [-33.4, 28.7], [-70.1, 26.5]]; roof(r, Bt, T, RF, 6); w = inset(r, [3.7, 1.8, 3.7, 3]); [0, 1, 2, 3].forEach(function (k) { c = corner(r, k, rd + .15); drum(c[0], c[1], rd, Bt); });
    n = line(w[0], w[1]); blockWall(n, 0, n.l, 0, 0, Bt); beam(n, Bt); wl(n, 12, 24, 1.5, 0, 2.9, FA); flat(n, 12, 24, 0, 1.5, 2.9, FA); [[12, 1], [24, 0]].forEach(function (q) { R.walls(q[1] ? [n.at(q[0], 0), n.at(q[0], 1.5)] : [n.at(q[0], 1.5), n.at(q[0], 0)], 0, 2.9, FA, 0, 0, true); }); wl(n, 21, 23, 1.53, .05, 2.3, DK);
    n = line(w[3], w[0]); blockWall(n, 0, n.l, 0, .7, Bt); beam(n, Bt); wl(n, 0, n.l, .25, 0, .7, FA); flat(n, 0, n.l, 0, .25, .7, FA);
    n = line(w[1], w[2]); wl(n, 0, n.l, 0, 0, 4.4, BL); wl(n, 0, n.l, 0, 4.4, Bt, GL); for (i = 1; i < 16; i++) wl(n, n.l * i / 16 - .05, n.l * i / 16 + .05, .05, 4.4, Bt, MU); [5.6, 6.8].forEach(function (y) { wl(n, 0, n.l, .05, y - .04, y + .04, MU); });
    n = line(w[2], w[3]); wl(n, 0, n.l, 0, .15, Bt, GL); wl(n, 0, n.l, .04, 0, .15, FA);
    (function () { var a = 1.4, b = n.l - 1.4, k, j; for (k = 0; k <= 7; k++) wl(n, a + (b - a) * k / 7 - .07, a + (b - a) * k / 7 + .07, .08, 0, Bt, MU); for (j = 1; j < 8; j++) wl(n, a, b, .06, j * 1.03 - .035, j * 1.03 + .035, MU);
      [[0, 1], [0, 4], [1, 5], [2, 6], [4, 6], [5, 5], [6, 4], [3, 3]].forEach(function (q) { var s = a + (b - a) * q[0] / 7; wl(n, s + .12, s + (b - a) / 7 - .12, .03, q[1] * 1.03 + .06, q[1] * 1.03 + .97, LIT); });
      [[.4, 2.2], [b - a - 3.4, b - a - 1.2]].forEach(function (q) { wl(n, a + q[0], a + q[1], .1, .05, 2.2, DK); }); })();
    // the walled yard on its south side and the small one at its north-east corner
    [[[-55, -58.4], [-38.4, -57.5], [-39.4, -39], [-56, -39.9]], [[-33.4, 28.7], [-24.7, 28.9], [-24.9, 35.5], [-30, 35.2], [-30.2, 38.9], [-33.9, 38.8]]].forEach(function (q) { var o = dense(q), k = K.offset(o, .3); R.walls(o, 0, 2.6, BL); R.walls(k.slice().reverse(), 0, 2.6, BD); R.band(o, k, 2.6, 2.6, BD); });

    /* ================= C, the low middle: one floor, plain; its height is read off one stretch of wall in the picture of the pool's south side ================= */
    r = dense([[-19, -62.8], [16, -61], [16.2, -67.2], [19.4, -67], [18, -41], [16.6, -13.4], [15.4, 8.2], [14.8, 11.8], [13.4, 39.1], [12.2, 61.5], [11.8, 69], [7.9, 68.8], [8.2, 61.2], [-25.8, 59.8], [-24.7, 35.5], [-23.8, 20.9], [-32.3, 20.4], [-31.2, -27.7], [-21, -27.1]]);
    R.walls(r, 0, 3.45, BL); R.walls(r, 3.45, 4, FA); c = K.offset(r, .3); R.band(r, c, 4, 4, CAPL); R.walls(c.slice().reverse(), 3.7, 4, FA); R.cap(c, [], 3.7, R.L.concrete(.005, '#9f968a'));
    // the two arms that reach out to the plaza (outline only: plain)
    [[[14.9, 11.8], [15.2, 8.2], [23.9, 8.6], [25, 9.3], [25.3, 10.5], [25, 11.8], [23.8, 12.4]], [[16.3, -10.1], [16.6, -13.4], [25.1, -13], [26.1, -12.3], [26.3, -11.1], [25.9, -10], [24.9, -9.6]]].forEach(function (q) { R.walls(q, 0, 3.2, BL); R.cap(q, [], 3.2, FA); });

    /* ================= F, the east hall, and G, the research wing in front of it ================= */
    var TF = 8.8, BF = 7.1, rf = 1.55;
    r = [[20, 49.4], [71, 52.4], [69.4, 81.5], [18.3, 78.6]]; roof(r, BF, TF, RF, 6); w = inset(r, [.4, 3.4, .4, .6]);
    for (i = 0; i < 4; i++) { n = line(w[i], w[(i + 1) % 4]); blockWall(n, 0, n.l, 0, 0, BF); wl(n, 0, n.l, .1, BF - .4, BF, WH); flat(n, 0, n.l, 0, .1, BF - .4, WH, true); }
    [1, 2].forEach(function (k) { c = corner(r, k, rf + .15); drum(c[0], c[1], rf, BF); });
    n = line(w[1], w[2]); (function () { var e = n.l - 2.2, a = e - 14.4, b = e - 11, k; wl(n, a, b, .03, .05, BF - .4, GL); for (k = 0; k <= 2; k++) wl(n, a + (b - a) * k / 2 - .05, a + (b - a) * k / 2 + .05, .07, .05, BF - .4, DK); [2.5, 3.8, 5.2].forEach(function (y) { wl(n, a, b, .07, y - .05, y + .05, DK); }); wl(n, a + .8, b - .8, .09, .05, 2.13, DK);
      a = e - 8.3; b = e - 4.6; wl(n, a - .3, b + .3, .06, 0, 3.95, MET); wl(n, a, b, .09, .02, 3.55, GRN); for (k = 1; k < 6; k++) wl(n, a, b, .11, k * .6 - .02, k * .6 + .02, BJ); })();
    var g = [[33.8, 38.4], [58.5, 39.4], [57.8, 51.7], [33.2, 50.3]], TG = 5.5;
    for (i = 0; i < 4; i++) { if (i === 2) continue; n = line(g[i], g[(i + 1) % 4]); blockWall(n, 0, n.l, 0, 0, 4.2); wl(n, 0, n.l, .08, 4.2, 4.5, WH); flat(n, 0, n.l, 0, .08, 4.5, WH); wl(n, 0, n.l, .04, 4.5, TG, FA); for (var j = 1; j < Math.round(n.l / 3); j++) wl(n, j * 3 - .02, j * 3 + .02, .06, 4.5, TG, FJ); }
    c = K.offset(g, .3); R.band(K.offset(g, -.04), c, TG, TG, WH); R.walls(c.slice().reverse(), TG - .3, TG, FA); R.cap(c, [], TG - .3, RG);
    n = line(g[0], g[1]); [[1.36, 2.9], [6.97, 8.57], [15.7, 17], [19, 20.3], [22.4, 23.7]].forEach(function (q) { wl(n, q[0] - .08, q[1] + .08, .03, .92, 2.28, DK); wl(n, q[0], q[1], .05, 1, 2.2, GL); });
    [3.2, 9.3, 15.3, 21.3].forEach(function (s) { var p = n.at(s, .16); R.box(p[0], p[1], 0, .16, .14, 4.5, .04, WH, WH); R.box(p[0], p[1], 4.5, .4, .22, .3, .04, WH, WH); });
    wl(n, 4.43, 5.42, .05, .15, 2.25, WH); (function () { var a = 10.56, b = 13.16; wl(n, a, b, .1, 0, 2.5, DK); wl(n, a + .35, b - .35, .12, .05, 2.2, GL); })();
    // the ramp to its door, with its red rails (air picture, 2020)
    (function () { var a = n.at(13.4, 1.3), b = n.at(25.5, 1.3), k, p, q; p = [n.at(10.6, .1), n.at(10.6, 2.3), n.at(25.5, 2.3), n.at(25.5, .1)]; R.walls(dense(p), 0, .18, STEP); R.cap(p, [], .18, STEP); [.4, 2.2].forEach(function (o) { [.6, 1.05].forEach(function (h) { for (k = 0; k < 3; k++) { a = n.at(13.4 + 4 * k, o); b = n.at(17.4 + 4 * k, o); R.member([a[0], a[1], h + .15], [b[0], b[1], h + .15], .06, .06, RED); } }); for (k = 0; k <= 6; k++) { q = n.at(13.4 + 2 * k, o); R.box(q[0], q[1], .1, .06, .06, 1.1, 0, RED, RED); } }); })();
    n = line(g[3], g[0]); [[8.6, 9.2], [10.4, 11]].forEach(function (q) { wl(n, q[0], q[1], .03, .9, 2.25, DK); });
    units([[40.5, 47.4, 2.6, 1.4, 1.2], [45, 42.6, 2.6, 1.4, 1.2]], TG - .3);

    /* ================= A: a deep pale concrete upper floor standing out over a dark recessed ground floor, round a court ================= */
    var TA = 8.4, BA = 3.05, h = [[46.7, -62], [47.3, -72.8], [58, -72.2], [57.4, -61.4]];
    r = [[35.7, -86.2], [71.2, -84.2], [69.1, -48.5], [33.7, -50.5]]; w = inset(r, [1.6, 1.6, 1.6, 1.6]);
    n = line(r[2], r[3]); var a = 14.6, b = 17.9, f = 3.6, t = 6.3;                             // the opening at the head of the outside stair
    wl(n, 0, a, 0, BA, TA, FA); wl(n, b, n.l, 0, BA, TA, FA); wl(n, a, b, 0, BA, f, FA); wl(n, a, b, 0, t, TA, FA); wl(n, a, b, -1.9, f, t, TAN); flat(n, a, b, -1.9, 0, f, STEP); flat(n, a, b, -1.9, 0, t, SOF, true); wl(n, a + .6, a + 1.9, -1.86, f, f + 2.15, WH);
    R.walls([n.at(a, 0), n.at(a, -1.9)], f, t, TAN, 0, 0, true); R.walls([n.at(b, -1.9), n.at(b, 0)], f, t, TAN, 0, 0, true);
    for (i = 0; i < 4; i++) { if (i !== 2) { n = line(r[i], r[(i + 1) % 4]); wl(n, 0, n.l, 0, BA, TA, FA); } n = line(r[i], r[(i + 1) % 4]); for (j = 1; j < 9; j++) { c = n.l * j / 9; if (i === 2 && c > a - .2 && c < b + .2) wl(n, c - .025, c + .025, .02, t, TA, FJ); else wl(n, c - .025, c + .025, .02, BA, TA, FJ); } }
    c = K.offset(r, .3); R.band(r, c, TA, TA, CAPL); R.walls(c.slice().reverse(), TA - .25, TA, FA); R.cap(c, [h], TA - .25, RF); R.cap(r, [h], BA, SOF, true); R.walls(h, 0, TA - .25, FA);
    n = line(w[2], w[3]); wl(n, 0, n.l, 0, 0, BA, GL); for (i = 1; i < 12; i++) wl(n, n.l * i / 12 - .04, n.l * i / 12 + .04, .04, 0, BA, DK);                                       // north: dark glass
    n = line(w[1], w[2]); wl(n, 0, n.l, 0, 0, BA, TAN); for (i = 1; i < 20; i++) wl(n, n.l * i / 20 - .03, n.l * i / 20 + .03, .03, 0, BA, DK); [[8, 10], [23, 25.5]].forEach(function (q) { wl(n, q[0], q[1], .04, .05, BA - .3, GL); });   // east: tan panels
    [[0, 1], [3, 0]].forEach(function (q) { n = line(w[q[0]], w[q[1]]); wl(n, 0, n.l, 0, 0, BA, TAN); });                                                                            // south and west: no picture
    [0, 1, 2, 3].forEach(function (k) { var p = corner(r, k, 1.5); R.box(p[0], p[1], 0, 2.6, 2.6, BA - .3, .056, BL, BL, true); R.box(p[0], p[1], BA - .3, 2.4, 2.4, .3, .056, COL, COL, true); });
    // the wide outside stair up from the plaza, white rails
    (function () { var n = line(r[2], r[3]), N = 20, k, y, o, L = 6.6, s0 = a + .1, s1 = b - .1, p, q; for (k = 0; k < N; k++) { y = f * (N - k) / N; o = L * k / N; flat(n, s0, s1, o, o + L / N, y, STEP); wl(n, s0, s1, o + L / N, y - f / N, y, BD); }
      [[s0, -1], [s1, 1]].forEach(function (e) { R.facePoly([[n.at(e[0], 0), f], [n.at(e[0], L), .2], [n.at(e[0], L), -.05], [n.at(e[0], 1.6), BA - .4], [n.at(e[0], 0), BA - .4]], STEP, { toward: [n.at(e[1], 0)[0] - n.at(0, 0)[0], n.at(e[1], 0)[1] - n.at(0, 0)[1], 0] });
        [.55, 1.05].forEach(function (u) { p = n.at(e[0], 0); q = n.at(e[0], L); R.member([p[0], p[1], f + u], [q[0], q[1], u + .1], .07, .07, WH); }); for (k = 0; k <= 8; k++) { p = n.at(e[0], L * k / 8); R.box(p[0], p[1], f * (1 - k / 8), .05, .05, 1.05, 0, WH, WH); } }); })();
    // on its roof: stacks and units, as in the air picture
    [[60.5, -54.5, .28, 3.4], [55.5, -55.5, .28, 3.2], [57.5, -57, .16, 2.4]].forEach(function (q) { R.cyl(q[0], q[1], q[2], TA - .25, TA + q[3], 8, WH, WH); }); R.cyl(56, -53.6, .2, TA - .25, TA + 2.6, 8, R.L.paint('#a5683a', .02), MET);
    units([[62, -56.6, 1.6, 1.6, 1.3], [59.2, -55.6, 1.2, 1, .9], [64, -54.6, 1, 1, .8], [66.6, -51, .8, .8, .9]], TA - .25);

    /* ================= H, the small building to the north-west: outline only, plain ================= */
    r = dense([[-67.9, 71.9], [-40, 73.2], [-40.5, 83.5], [-68.4, 82.3]]); R.walls(r, 0, 4, TAN); c = K.offset(r, .25); R.band(r, c, 4, 4, CAPL); R.walls(c.slice().reverse(), 3.8, 4, TAN); R.cap(c, [], 3.8, RG);

    // evergreens at the foot of the gymnasium's south wall (photographs), and a few trees round the halls
    [[-9, -104, 1.6], [-5.5, -104.4, 1.9], [-1.5, -103.6, 1.3], [9.5, -102.6, 1.4], [13.5, -102.4, 1.2]].forEach(function (q) { R.lathe(q[0], q[1], [[q[2] * .5, 0], [q[2] * 1.1, .7], [q[2] * .9, 1.7], [.05, 2.4]], 8, R.L.leaf('#3f4c2c', .1)); });
    [[-17, -107, 8], [-73.5, 8, 5.5], [-74, -3, 5.5], [-29.5, 88, 8], [74, 60, 6], [50.5, 34.5, 8.5]].forEach(function (q) { R.tree(q[0], q[1], { h: q[2], r: q[2] * .42, color: '#46552f' }); });
    R.glow(-52, 31, .25, 14, 4, .06, '#ffd8a4', .2);
    var res = R.finish();
    res.masks = [
      [[-19, -62.6], [-13.6, -62.4], [-11.4, -102], [17.4, -100.2], [15.9, -67], [19.2, -66.8], [16.6, -13.4], [15.6, 8.2], [14.8, 11.8], [12.2, 61.5], [11.6, 68.8], [7.8, 68.6], [5.8, 101.5], [-22.9, 99.8], [-20.7, 60], [-25.6, 59.7], [-24.8, 37.2], [-33.7, 38.6], [-33.4, 28.5], [-69.9, 26.3], [-66.2, -38], [-31.1, -36.1], [-31.4, -27.7], [-21, -27.1]],
      [[20.1, 49.6], [33.3, 50.3], [34, 38.1], [58.3, 39.6], [57.8, 51.8], [70.8, 52.6], [69.2, 81.3], [18.5, 78.4]],
      [[35.9, -86], [71, -84], [68.9, -48.7], [33.9, -50.7]], [[-67.7, 72.1], [-40.2, 73.4], [-40.7, 83.3], [-68.2, 82.1]] ];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-mcdermott-pe tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
