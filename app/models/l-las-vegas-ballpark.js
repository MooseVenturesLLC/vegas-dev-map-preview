/* Landmark: Las Vegas Ballpark, Pavilion Center Drive, Downtown Summerlin. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w12.md (2026-12-23).
   - Outline of the roof and the two open decks: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Heights, screen, roof wave, light masts, scoreboard: five photographs fitted together (three from the street, two from inside).
   - The field is laid here afresh: the map's own infield sits in the north-west corner, the photographs show home plate in the south-west.
   In truth the field lies about 4 m below the street. The map's ground is flat, so the lower seats are drawn shallower than they are.
   Metres east (x) and north (y) of the point -115.3293, 36.1526. */
(function () {
'use strict';
VDMModels.define('L-las-vegas-ballpark', {
  name: 'Las Vegas Ballpark',
  category: 'Tourism',
  lng: -115.3293, lat: 36.1526,
  clear: 0, rot: 0,
  note: 'Outline of the roof and the open decks: as our own map draws it (open map data), read from our page on 2026-12-23. Heights, black screen, wave in the roof, light masts and scoreboard: fitted by us on five photographs together, about 1 m either way. ' +
    'The field lies about 4 m below the street; the map is flat there, so the lower seats are drawn shallower. Assumed: the outfield fence line, the two dugouts, the inside of the open decks.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4e2', material: { stone: '#8d857a', glass: '#28363c', coat: .6, light: '#ffd9a0' } });
    var P = R.L.paint, i, k, PI = Math.PI;
    var BLACK = P('#26262a', .02), RIB = P('#1d1d21', .01), RIB2 = P('#34343a', .02), SCREEN = P('#1b1b1f', .02), SLAT = P('#2c2c32', .02), EDGE = P('#3d3d43', .02), ROOF = P('#5c5b5e', .01), RED = P('#8a3a22', .04), DARK = P('#141416', .01), MESH = R.L.mesh ? R.L.mesh('#4d4a47', .45, .35) : P('#4d4a47', .02),
      CONC = P('#8f887d', .01), CONC2 = P('#a39b8e', .02), WHITE = P('#e6e8ec', .12), GREEN = P('#1f3a31', .02), GREEN2 = P('#2a4a3e', .02), STEEL = P('#2b2c30', .01), POLE = P('#8d8f92', .02), YEL = P('#c07a24', .05), TURF1 = P('#39472b', .01), TURF2 = P('#3d4c2e', .01), DIRT = P('#5f4635', .01), LINE = P('#d9d6cc', .04), ORANGE = P('#a5512a', .05), TANB = P('#9b8f7c', .01),
      SEAT = R.L.seats('#26272b', .03, 14), LAMP = R.L.light('#fff6e0', 1.1), LED = R.L.light('#3f8f6a', .5), VIDEO = R.L.light('#5f8fd0', .55), LETTER = R.L.light('#c9c4e6', .7);
    var GL = R.facade('glass', { H: 20, lit: .42, albedo: '#28363c', coat: .6, light: '#ffd9a0' });
    var CX = -59.1, CY = -2.6, D = PI / 180;
    function ccw(r) { return K.orient(r, true); }
    function strip(pts, y0, y1, L) { R.walls(pts, y0, y1, L, y0, 0, true); }
    function back(pts, y0, y1, L) { R.walls(pts.slice().reverse(), y0, y1, L, y0, 0, true); }
    function arc(a, r) { return [CX + r * Math.cos(a * D), CY + r * Math.sin(a * D)]; }
    function arcs(a0, a1, r, n) { var o = []; for (var m = 0; m <= n; m++) o.push(arc(a0 + (a1 - a0) * m / n, r)); return o; }
    function mir(p) { return [p[1] - 56.5, p[0] + 56.5]; }             // the building is the same on both sides of the line from home plate to center field
    function box(x, y, y0, w, d, h, rot, L, T) { R.box(x, y, y0, w, d, h, rot || 0, L, T || L); }
    function mix(a, b, t) { return a + (b - a) * t; }

    /* ================= stations along the stands: north-west tip, west wing, round corner, south wing, south-east tip ================= */
    // d = metres in from the roof's street edge (0) toward the field
    var W0 = [[46, 1], [30, 1], [14, 1], [-2.6, 1]], ST = [];
    W0.forEach(function (q) { ST.push({ f: (function (y) { return function (d) { return [-114 + d, y]; }; })(q[0]), a: null }); });
    for (i = 1; i < 14; i++) ST.push({ f: (function (a) { return function (d) { return arc(a, 54.9 - d); }; })(180 + 90 * i / 14), a: 180 + 90 * i / 14 });
    W0.slice().reverse().forEach(function (q) { ST.push({ f: (function (x) { return function (d) { return [x, -57.5 + d]; }; })(q[0] - 56.5), a: null }); });
    function along(d) { return ST.map(function (s) { return s.f(d); }); }
    var NS = ST.length;

    /* ground under everything, then the field on top of it, both cut into strips so that they follow the land */
    function cut(poly, ax, v, keep) { var o = []; for (var m = 0; m < poly.length; m++) { var A = poly[m], B = poly[(m + 1) % poly.length], a = (A[ax] - v) * keep, b = (B[ax] - v) * keep; if (a >= 0) o.push(A); if ((a > 0 && b < 0) || (a < 0 && b > 0)) { var t = a / (a - b); o.push([mix(A[0], B[0], t), mix(A[1], B[1], t)]); } } return o; }
    function tiles(poly, z, x0, x1, dx, y0, y1, dy, L) { for (var a = 0; a < Math.ceil((x1 - x0) / dx); a++) { var c = cut(cut(poly, 0, x0 + a * dx, 1), 0, x0 + (a + 1) * dx, -1); if (c.length < 3) continue; for (var b = 0; b < Math.ceil((y1 - y0) / dy); b++) { var e = cut(cut(c, 1, y0 + b * dy, 1), 1, y0 + (b + 1) * dy, -1); if (e.length > 2 && Math.abs(K.area(e)) > .3) R.cap(ccw(e), [], z, L[a % L.length]); } } }
    var LF = [-62, 98], RF = [41.6, -5.5], HOME = [-62, -5.5];
    var FENCE = [RF, [50, 12], [47, 34], [38.5, 55], [30, 74], [27, 84], [16, 92.5], [-4, 97.5], [-30, 98], LF];
    var FOULW = [[-70, 62], [-75.5, 30], [-76.6, 6], [-76, -4], [-73.5, -11], [-69.5, -15.5]], FOULS = FOULW.slice().reverse().map(function (p) { return mir(p); });
    var FIELD = ccw(FENCE.concat([[-66, 82]], FOULW, FOULS, [mir([-66, 82])]));
    var GROUND = [[-91.3, 91.2], [-100, 64.8], [-113.9, 44.6], [-113.9, -4.5], [-112, -16], [-109.1, -24.6], [-105.3, -32.3], [-99, -39.6], [-91.8, -46.8], [-84, -51.6], [-77.3, -54.5], [-62.8, -57.3], [-12.7, -57.8], [7.6, -43.9], [34.6, -34.3], [31.2, -22.2], [33, -12]].concat(FENCE, [[-70, 96], [-78.2, 87.9]]);
    tiles(ccw(GROUND), .06, -114, 54, 28, -58, 98, 26, [CONC]);
    tiles(FIELD, .2, -78, 54, 11, -22, 98, 30, [TURF1, TURF2]);
    // the warning track, the infield, home plate, the mound and the foul lines, by the rules of the game round home plate
    var trk = K.offset(FIELD, 4.6); for (i = 0; i < FIELD.length; i++) R.cap(ccw([FIELD[i], FIELD[(i + 1) % FIELD.length], trk[(i + 1) % FIELD.length], trk[i]]), [], .3, DIRT);
    function hp(u, v) { return [HOME[0] + u, HOME[1] + v]; }   // u along the first base line (east), v along the third base line (north)
    var INF = [hp(-1.8, -1.8), hp(31, -1.8)], m0 = 13; for (i = 0; i <= 12; i++) { var an = -28 + 146 * i / 12; INF.push(hp(m0 + 29 * Math.cos(an * D), m0 + 29 * Math.sin(an * D))); } INF.push(hp(-1.8, 31));
    INF = INF.filter(function (p) { return p[0] >= HOME[0] - 1.9 && p[1] >= HOME[1] - 1.9; }); R.cap(ccw(INF), [], .34, DIRT);
    R.cap(ccw([hp(4.5, 1.6), hp(24, 1.6), hp(25.4, 4), hp(25.4, 23), hp(23, 25.4), hp(4, 25.4), hp(1.6, 24), hp(1.6, 4.5)]), [], .46, TURF2);
    function disc(c, r, z, L) { var o = []; for (var m = 0; m < 12; m++) o.push([c[0] + r * Math.cos(m * PI / 6), c[1] + r * Math.sin(m * PI / 6)]); R.cap(o, [], z, L); }
    disc(HOME, 4, .52, DIRT); disc(hp(13.04, 13.04), 2.8, .6, DIRT); R.ribbon([hp(.6, 0), [RF[0] - .4, RF[1]]], .35, .62, LINE); R.ribbon([hp(0, .6), [LF[0], LF[1] - .4]], .35, .62, LINE);
    [[27.4, 0], [27.4, 27.4], [0, 27.4], [0, 0]].forEach(function (q) { var p = hp(q[0], q[1]); box(p[0], p[1], .5, .9, .9, .16, 0, LINE); });

    /* ================= the outfield: green fence, foul poles, scoreboard frame with the park's name ================= */
    for (i = 0; i < FENCE.length - 1; i++) { var A = FENCE[i], B = FENCE[i + 1], hi = B[1] > 90 ? 3.4 : 2.4; strip([A, B], -.3, hi, GREEN); strip([B, A], -.3, hi, GREEN2); R.ribbon([A, B], .35, hi + .02, YEL); }
    [LF, RF].forEach(function (p) { box(p[0], p[1], 0, .45, .45, 15, 0, YEL); });
    var SY = 101.4; for (i = 0; i < 9; i++) { box(-53 + i * 9.6, SY, 0, .5, .8, 13.4, 0, STEEL); } [4, 8.6, 13.2].forEach(function (z) { box(-14.6, SY, z, 77.3, .35, .35, 0, STEEL); });
    for (i = 0; i < 4; i++) box(-48 + i * 9.6, SY - .3, 5, 8.6, .3, 6.4, 0, P('#3a3f46', .04)); box(18, SY - .3, 5, 10, .3, 6.4, 0, P('#3a3f46', .04));
    box(0, SY - .5, 3.6, 24.5, .9, 9.8, 0, STEEL); strip([[-11.8, SY - 1], [11.8, SY - 1]], 4.1, 12.9, VIDEO);

    /* ================= seats ================= */
    // lower seats: from the green wall at the field's edge up to the walk under the deck
    var FR = [[-70, 62], [-75.7, 30], [-76.7, 14], [-76.7, -2.6]]; for (i = 1; i < 14; i++) FR.push(arc(180 + 90 * i / 14, 17.7)); FR = FR.concat([[-76.7, -2.6], [-76.7, 14], [-75.7, 30], [-70, 62]].map(mir));
    var BK = along(24.6); BK[0] = [-88, 60]; BK[NS - 1] = mir([-88, 60]);
    for (i = 0; i < NS - 1; i++) (function (n) { R.surface(function (s, t) { var a = FR[n], b = FR[n + 1], c = BK[n], d = BK[n + 1]; return [mix(mix(a[0], b[0], s), mix(c[0], d[0], s), t), mix(mix(a[1], b[1], s), mix(c[1], d[1], s), t), 1.1 + 2.1 * t]; }, 1, 1, SEAT, { from: [mix(BK[n][0], BK[n + 1][0], .5), mix(BK[n][1], BK[n + 1][1], .5), -30] }); })(i);
    back(FR, 0, 1.12, GREEN); strip(BK, .06, 3.2, DARK); back(BK, .06, 3.2, DARK); strip([FR[0], BK[0]].reverse(), 0, 1.6, GREEN); strip([BK[NS - 1], FR[NS - 1]].reverse(), 0, 1.6, GREEN);
    // dugouts on both base lines
    [[-76.2, 27, 4, 24, 0]].forEach(function (q) { box(q[0], q[1], 0, q[2], q[3], 1.7, 0, DARK, CONC2); var m = mir([q[0], q[1]]); box(m[0], m[1], 0, q[3], q[2], 1.7, 0, DARK, CONC2); });
    // the deck above the walk: pale edge with a lit ribbon board, five rows of seats, a glass wall behind
    var DF = along(22.4), DB = along(16.2), DW = along(15.4), ZD = 4.3, ZR = 6.1; back(DF, 3.3, ZD, CONC2);
    function slope(a, b, z0, z1, L, from) { for (var n = 0; n < NS - 1; n++) (function (n) { R.surface(function (s, t) { return [mix(mix(a[n][0], a[n + 1][0], s), mix(b[n][0], b[n + 1][0], s), t), mix(mix(a[n][1], a[n + 1][1], s), mix(b[n][1], b[n + 1][1], s), t), mix(z0, z1, t)]; }, 1, 1, L, { from: [mix(b[n][0], b[n + 1][0], .5), mix(b[n][1], b[n + 1][1], .5), from] }); })(n); }
    slope(DF, DB, ZD, ZR, SEAT, -30); slope(DF, along(4), 3.3, 3.3, CONC, 60);
    var LB = along(22.35); [[0, 2], [NS - 3, NS - 1]].forEach(function (q) { var seg = LB.slice(q[0], q[1] + 1); back(seg.map(function (p) { return [p[0] + (q[0] ? 0 : .12), p[1] + (q[0] ? .12 : 0)]; }), 3.35, 4.25, LED); });
    // the roof: its street edge is level, its field edge lies lower over the wings and swells into a wave behind home plate
    var ZO = 10.9; function zi(n) { var a = ST[n].a; if (a == null) return (n === 0 || n === NS - 1) ? 9.1 : 9.4 + .8 * (n < NS / 2 ? n - 1 : NS - 2 - n) / 2; var q = Math.min(1, Math.abs(a - 225) / 41); return 10.2 + 4.8 * .5 * (1 + Math.cos(q * PI)); }
    var OUT = along(0), INN = along(24.6), TO = [-100, 64.8], TI = [-99.9, 64.7], OI = [-87.4, 51.8];
    OUT[0] = [-113.9, 44.6]; INN[0] = OI; OUT[NS - 1] = mir(OUT[0]); INN[NS - 1] = mir(OI);
    var RO = [TO].concat(OUT, [mir(TO)]), RI = [TI].concat(INN, [mir(TI)]), ZI = [9.1]; for (i = 0; i < NS; i++) ZI.push(zi(i)); ZI.push(9.1);
    function rz(n, t) { var zo = (n === 0 || n === RO.length - 1) ? 9.3 : ZO; return zo + (ZI[n] - zo) * (ZI[n] > 10.8 ? Math.pow(t, 1.7) : t); }
    function rf(n, dz) { return function (s, t) { var a = RO[n], b = RO[n + 1], c = RI[n], d = RI[n + 1]; return [mix(mix(a[0], b[0], s), mix(c[0], d[0], s), t), mix(mix(a[1], b[1], s), mix(c[1], d[1], s), t), mix(rz(n, t), rz(n + 1, t), s) - dz]; }; }
    for (i = 0; i < RO.length - 1; i++) { var mx = (RO[i][0] + RI[i + 1][0]) / 2, my = (RO[i][1] + RI[i + 1][1]) / 2, big = ZI[i] > 10.8 || ZI[i + 1] > 10.8; R.surface(rf(i, 0), 1, big ? 4 : 1, ROOF, { from: [mx, my, -60], roof: true }); R.surface(rf(i, .5), 1, big ? 4 : 1, RED, { from: [mx, my, 90] });
      [[RO, 0, 1], [RI, 1, -1]].forEach(function (e) { var a = e[0][i], b = e[0][i + 1], za = rz(i, e[1]), zb = rz(i + 1, e[1]); R.surface(function (s, t) { return [mix(a[0], b[0], s), mix(a[1], b[1], s), mix(za, zb, s) - .55 * (1 - t)]; }, 1, 1, EDGE, { from: e[2] > 0 ? [mx, my, 10] : [2 * a[0] - mx, 2 * a[1] - my, 10] }); }); }
    // glass wall of the suites and press level, up to the underside of the roof
    for (i = 1; i < NS - 2; i++) (function (a, b, za, zb) { R.surface(function (s, t) { return [mix(b[0], a[0], s), mix(b[1], a[1], s), mix(5.4, mix(zb, za, s), t)]; }, 1, 1, GL, { from: [a[0] + b[0] - HOME[0] - 25, a[1] + b[1] - HOME[1] - 25, 7] }); })(DW[i], DW[i + 1], rz(i + 1, .63) - .5, rz(i + 2, .63) - .5);

    /* ================= the street side: black ribbed metal, mesh screens, the open walk behind ================= */
    // full wall from the north gate (y 0) round the corner to the south wing's end
    var WA = [[-110.6, 0], [-110.6, -2.6]].concat(arcs(186, 264, 51.4, 14), [[-59.1, -54.1], [-56.5, -54.1]]), SW = [[-56.5, -54.1], [-42.5, -54.1], [-26.5, -54.1], [-12.7, -54.1]];
    strip(WA, 5.45, 10.6, BLACK); strip(WA.map(function (p) { return p; }), 4.95, 5.45, EDGE); strip(SW, 5.45, 10.6, BLACK); strip(SW, 4.95, 5.45, EDGE);
    strip([[-110.6, 0], [-110.6, -2.6]].concat(arcs(186, 205, 51.4, 4)), 0, 4.95, RIB); strip(arcs(245, 264, 51.4, 4).concat([[-59.1, -54.1]], SW), 0, 4.95, RIB);
    strip(arcs(204, 246, 47, 8), 0, 5.5, DARK); for (i = 0; i < 8; i++) R.cap(ccw([arc(204 + i * 5.25, 51.4), arc(209.25 + i * 5.25, 51.4), arc(209.25 + i * 5.25, 47), arc(204 + i * 5.25, 47)]), [], 4.95, DARK, true); strip(arcs(205, 245, 51.4, 8), .1, 1.75, TANB); strip([arc(205, 51.4), arc(205, 47)], 0, 4.95, RIB); strip([arc(245, 47), arc(245, 51.4)], 0, 4.95, RIB);
    // ribs: thin upright strips on the metal
    function ribs(a0, a1, st, z0, z1) { for (var a = a0; a <= a1; a += st) { var p = arc(a, 51.55), t = [-Math.sin(a * D), Math.cos(a * D)]; strip([[p[0] - t[0] * .22, p[1] - t[1] * .22], [p[0] + t[0] * .22, p[1] + t[1] * .22]], z0, z1, RIB2); } }
    ribs(186, 206, 2, 5.5, 10.3); ribs(246, 266, 2, 5.5, 10.3); ribs(186, 204, 2, .5, 4.9); ribs(248, 266, 2, .5, 4.9); for (i = 0; i < 9; i++) { strip([[-54 + i * 4.8, -54.25], [-53.55 + i * 4.8, -54.25]], .5, 4.9, RIB2); strip([[-54 + i * 4.8, -54.25], [-53.55 + i * 4.8, -54.25]], 5.5, 10.3, RIB2); }
    for (i = 0; i < 6; i++) { var a0 = 208 + i * 5.85; strip([arc(a0, 51.4), arc(a0, 52)], 6.5, 9.2, EDGE); strip([arc(a0 + 5.3, 52), arc(a0 + 5.3, 51.4)], 6.5, 9.2, EDGE); strip([arc(a0, 52), arc(a0 + 5.3, 52)], 6.5, 9.2, MESH); strip([arc(a0, 51.8), arc(a0 + 5.3, 51.8)], 6.5, 9.2, P('#5a4a38', .05)); }
    // north of the gate the walk stands open under the deck: posts and an orange beam
    [[-110.2, 5], [-110.2, 13], [-110.2, 21], [-110.2, 29], [-110.2, 37]].forEach(function (p) { box(p[0], p[1], 0, .5, .5, 10.6, 0, STEEL); var m = mir(p); if (m[0] > -14) box(m[0], m[1], 0, .5, .5, 10.6, 0, STEEL); });
    strip([[-110.6, 42], [-110.6, 0]], 4.1, 5, ORANGE); back([[-110.6, 42], [-110.6, 0]], 4.1, 5, ORANGE); strip([[-99, 42], [-99, 0]], 0, 3.3, DARK); strip([[-110.6, 40], [-110.6, 0]], 5, 6.2, BLACK); back([[-110.6, 40], [-110.6, 0]], 5, 6.2, BLACK);

    /* ================= the tall black screen over the corner, with the park's name ================= */
    var SR = 51, S0 = 187.7, S1 = 264.4, ZB = 11, ZT = 15.9, SA = arcs(S0, S1, SR, 18); strip(SA, ZB - .6, ZT, SCREEN); back(SA, ZB - .6, ZT, SCREEN);
    for (k = 0; k < 6; k++) strip(arcs(S0, S1, SR + .1, 18), ZB + .5 + k * .8, ZB + .72 + k * .8, SLAT);
    [[S0, 1], [S1, -1]].forEach(function (q) { var p = [arc(q[0], SR), arc(q[0] + q[1] * 1.5, SR - 7)]; strip(p, ZB - .6, ZT, SCREEN); back(p, ZB - .6, ZT, SCREEN); });
    /* letters as strokes: each a list of lines in a box one high; w = width of the letter */
    function bow(cx, cy, rx, ry, a0, a1, n) { var o = []; for (var m = 0; m <= n; m++) { var a = (a0 + (a1 - a0) * m / n) * D; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return o; }
    var ABC = {
      L: [.5, [[[.07, 1], [.07, .07], [.5, .07]]]], A: [.84, [[[.07, 0], [.42, 1]], [[.42, 1], [.77, 0]], [[.2, .3], [.64, .3]]]], V: [.84, [[[.07, 1], [.42, 0]], [[.42, 0], [.77, 1]]]],
      E: [.56, [[[.5, .93], [.07, .93], [.07, .07], [.52, .07]], [[.07, .5], [.46, .5]]]], S: [.6, [bow(.3, .72, .21, .21, 40, 260, 7).concat(bow(.3, .29, .23, .22, 80, -140, 7))]],
      G: [.98, [bow(.49, .5, .42, .43, 42, 340, 11).concat([[.9, .47]]), [[.93, .46], [.55, .46]]]], B: [.62, [[[.07, 0], [.07, 1]], [[.07, .93], [.28, .93]].concat(bow(.28, .73, .2, .2, 90, -90, 5), [[.07, .53]]), [[.07, .53], [.3, .53]].concat(bow(.3, .3, .24, .23, 90, -90, 5), [[.07, .07]])]],
      P: [.58, [[[.07, 0], [.07, 1]], [[.07, .93], [.27, .93]].concat(bow(.27, .69, .24, .24, 90, -90, 5), [[.07, .45]])]], R: [.62, [[[.07, 0], [.07, 1]], [[.07, .93], [.27, .93]].concat(bow(.27, .69, .23, .24, 90, -90, 5), [[.07, .45]]), [[.24, .45], [.55, 0]]]], K: [.66, [[[.07, 0], [.07, 1]], [[.1, .42], [.56, 1]], [[.22, .56], [.62, 0]]]]
    };
    function words(text, total, h, put, L) { var w = 0, g = .2, m, c; for (m = 0; m < text.length; m++) { c = text.charAt(m); w += c === ' ' ? .45 : ABC[c][0] + g; } var sc = total / (w - g), x = 0, TH = .07 * h;
      for (m = 0; m < text.length; m++) { c = text.charAt(m); if (c === ' ') { x += .45 * sc; continue; } var gl = ABC[c]; gl[1].forEach(function (ln) { var pts = ln.map(function (p) { return [x + p[0] * sc, p[1] * h]; });
        var off = pts.map(function (p, q) { var a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], e = [p[0] - a[0], p[1] - a[1]], f = [b[0] - p[0], b[1] - p[1]], le = Math.hypot(e[0], e[1]), lf = Math.hypot(f[0], f[1]); if (le < 1e-6) { e = f; le = lf; } if (lf < 1e-6) { f = e; lf = le; } var n1 = [-e[1] / le, e[0] / le], n2 = [-f[1] / lf, f[0] / lf], n = [n1[0] + n2[0], n1[1] + n2[1]], ln2 = Math.hypot(n[0], n[1]) || 1; n = [n[0] / ln2, n[1] / ln2]; var kk = TH / Math.max(.5, n[0] * n1[0] + n[1] * n1[1]); return [n[0] * kk, n[1] * kk]; });
        for (var q = 0; q < pts.length - 1; q++) put([pts[q][0] - off[q][0], pts[q][1] - off[q][1]], [pts[q + 1][0] - off[q + 1][0], pts[q + 1][1] - off[q + 1][1]], [pts[q + 1][0] + off[q + 1][0], pts[q + 1][1] + off[q + 1][1]], [pts[q][0] + off[q][0], pts[q][1] + off[q][1]], L); }); x += (gl[0] + g) * sc; } }
    var NAME = 'LAS VEGAS BALLPARK', LA0 = 192.7, LA1 = 260, LR = SR + .55, LEN = (LA1 - LA0) * D * LR;
    words(NAME, LEN, 3.7, function (a, b, c, d, L) { var q = [a, b, c, d].map(function (p) { var t = LA0 + p[0] / LR / D, e = arc(t, LR); return [e[0], e[1], 11.55 + p[1]]; }); R.surface(function (s, t) { var A = q[0], B = q[1], C = q[2], E = q[3]; return [0, 1, 2].map(function (m) { return mix(mix(A[m], B[m], s), mix(E[m], C[m], s), t); }); }, 1, 1, L, { from: [CX, CY, 13] }); }, WHITE);
    words(NAME, 76, 3.6, function (a, b, c, d, L) { var q = [a, b, c, d].map(function (p) { return [-53 + p[0], SY - .3, 13.5 + p[1]]; }); R.surface(function (s, t) { var A = q[0], B = q[1], C = q[2], E = q[3]; return [0, 1, 2].map(function (m) { return mix(mix(A[m], B[m], s), mix(E[m], C[m], s), t); }); }, 1, 1, L, { from: [-15, 300, 14] }); }, LETTER);

    /* ================= the open decks past the roof, north-west and south-east ================= */
    [[[-100, 64.8], [-87.4, 51.8], [-78.2, 87.9], [-91.3, 91.2]]].forEach(function (r) { [r, r.map(mir)].forEach(function (q, m) { q = ccw(m ? [[7.6, -43.9], [34.6, -34.3], [31.2, -22.2], [-4.9, -31.4]] : q); R.walls(q, 3.2, 4.3, CONC2, 3.2); R.cap(q, [], 4.3, SEAT); R.cap(q, [], 3.2, CONC, true); var n = K.offset(q, 2.5); R.walls(n, 0, 3.2, m ? P('#8d7f6c', .02) : DARK, 0); R.walls(q, 4.3, 5.3, R.L.mesh ? R.L.mesh('#6b6d70', .7, .3) : EDGE, 4.3); }); });

    /* ================= light masts ================= */
    [[-50.6, -37.3, 1], [-93.8, 5.9, 1], [-15.6, -37.6, 1], [-94.1, 40.9, 1], [-33, 103, 0], [6, 103, 0]].forEach(function (q) { var dx = -25 - q[0], dy = 35 - q[1], l = Math.hypot(dx, dy), rot = Math.atan2(dy, dx) + PI / 2; R.cyl(q[0], q[1], .42, 0, 13, 6, POLE); R.cyl(q[0], q[1], .28, 13, 27, 6, POLE);
      [26.6, 27.7, 28.8].forEach(function (z) { box(q[0] + dx / l * .3, q[1] + dy / l * .3, z, 4.8, .5, .7, rot, STEEL); }); var c = [q[0] + dx / l * .7, q[1] + dy / l * .7], u = [Math.cos(rot) * 2.3, Math.sin(rot) * 2.3]; [26.65, 27.75, 28.85].forEach(function (z) { strip([[c[0] - u[0], c[1] - u[1]], [c[0] + u[0], c[1] + u[1]]], z, z + .6, LAMP); strip([[c[0] + u[0], c[1] + u[1]], [c[0] - u[0], c[1] - u[1]]], z, z + .6, LAMP); }); });

    var r = R.finish();
    r.masks = [GROUND];   // the stands and the whole field: both are laid here afresh
    return r;
  }
});
})();
