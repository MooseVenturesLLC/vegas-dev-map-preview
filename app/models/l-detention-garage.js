/* Landmark: the employee parking garage of the Clark County Detention Center, 300 South Casino Center Boulevard. Not a project: no dot, no card.
   Sources and every figure: models/notes-detention-garage.md (2026-12-23).
   - Outline: OpenStreetMap way 226508896.
   - Look and heights: one Wikimedia Commons photograph of 2022-03-29, from Casino Center: the street side and the side toward the detention center.
   In no picture, so plain: the 1st Street side, the Bridger Avenue side, the roof.
   Drawn in the building's own grid: u away from the street is minus, v along Casino Center toward Bridger Avenue (north-north-east),
   0,0 at the street corner nearest the detention center. */
(function () {
'use strict';
VDMModels.define('L-detention-garage', {
  name: 'Clark County Detention Center employee garage',
  category: 'Non-Tourism',
  lng: -115.146382, lat: 36.168287,
  clear: 8, rot: -28.33,
  note: 'Outline: OpenStreetMap way 226508896 (saved 2026-12-22). Heights measured by us on a Wikimedia Commons photograph of 2022-03-29 (parapet 25.3 m, stair towers 31.8 m). ' +
    'Look: that photograph, the Casino Center side and the side toward the detention center. ASSUMED: the roof deck and the cars on it, the inside, the wall toward the ' +
    'detention center beyond 28 m. The 1st Street and Bridger Avenue sides are in no picture and are plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#a19d93', glass: '#22262a', coat: .3, light: '#ffe2ae' } });
    function g(u, v) { return [u + 44.44, v - 30.8]; }
    var V = 61.1, UW = -91.3, HP = 25.34, HT = 31.85, ZT = 23.37, DK = 24.1, i, k;
    /* the two grooves that mark every deck: upper and lower, from the photograph */
    var P = [21.02, 17.95, 14.89, 11.82, 8.84, 5.7, 2.6], Q = [20.27, 17.22, 14.17, 11.06, 8.14, 4.97, 1.88];

    /* one grey concrete, painted twice: a little warm for the sides the map keeps in shade (its shade is blue), plain grey for the sunlit 1st Street side */
    var CON = R.L.paint('#b5a78c', .015), CON2 = R.L.paint('#b0a288', .015), CON3 = R.L.paint('#b9ab91', .015), SUN = [R.L.paint('#a09c92', .015), R.L.paint('#9c988e', .015), R.L.paint('#a4a096', .015)], PIER = R.L.paint('#baac92', .015), GRV = R.L.paint('#665d4d', .005), JNT = R.L.paint('#968a74', .01),
      COP = R.L.paint('#b0aca1', .015), PINK = R.L.paint('#cba28c', .015), RIBP = R.L.paint('#c09a86', .015), RIBD = R.L.paint('#ad8a78', .01), SLOT = R.L.paint('#3f3d3a', .005), SOFF = R.L.paint('#6d604c', .015), FLOOR = R.L.paint('#6d6a63', .01),
      BACK = R.L.paint('#25211c', .005), CREAM = R.L.paint('#b9a77c', .03), HOOD = R.L.paint('#cbbfa6', .015), HCAP = R.L.paint('#aeb3b7', .015), INF = R.L.brick('#79583a'), DOOR = R.L.paint('#2b2523', .005), ACD = R.L.paint('#4b5561', .01), ACW = R.L.paint('#c3c3be', .01),
      INNER = R.L.paint('#8d897f', .01), LAMP = R.L.light('#ffe2b0', 1), CONS = [CON, CON2, CON3];

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function F(u0, v0, u1, v1) { var A = g(u0, v0), B = g(u1, v1), l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L, vb) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, vb == null ? y0 : vb, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, back) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); if (back) R.walls([f.at(s1, o0), f.at(s0, o0)], y0, y1, L, y0, 0, true); }
    function groove(f, s0, s1, y, o) { flat(f, s0, s1, (o || 0) + .012, y - .08, y + .08, GRV); }
    function grooves(f, s0, s1, top) { for (var j = 0; j < 7; j++) { groove(f, s0, s1, P[j]); groove(f, s0, s1, Q[j]); } groove(f, s0, s1, ZT); if (top) { groove(f, s0, s1, HP); groove(f, s0, s1, 29.01); groove(f, s0, s1, 28.54); } }
    /* bare concrete, each pour a slightly different grey */
    function pours(f, s0, s1, n, y0, y1, set) { set = set || CONS; var lv = [y0].concat(Q.slice().reverse().filter(function (q) { return q > y0 + .3 && q < y1 - .3; }), y1 > ZT + .3 && y0 < ZT - .3 ? [ZT] : [], [y1]), w = (s1 - s0) / n; for (var a = 0; a < n; a++) for (var b = 0; b < lv.length - 1; b++) flat(f, s0 + a * w, s0 + (a + 1) * w, 0, lv[b], lv[b + 1], set[Math.floor(R.rand() * 3)], 0); }

    /* ================= the two blank stair towers on Casino Center ================= */
    function tower(v0, v1, u0) {
      var fs = [F(0, v0, 0, v1), F(0, v1, u0, v1), F(u0, v1, u0, v0), F(u0, v0, 0, v0)];
      fs.forEach(function (f, j) { var a = j === 2 ? SUN[0] : CON, b = j === 2 ? SUN[2] : CON3; flat(f, 0, f.l, 0, 0, HP, a, 0); flat(f, 0, f.l, 0, HP, 28.54, b, 0); flat(f, 0, f.l, 0, 28.54, HT, a, 0); grooves(f, 0, f.l, true); [.58, f.l - .58].forEach(function (s) { flat(f, s - .025, s + .025, .01, 0, HT, JNT); }); });
      R.cap([g(u0, v0), g(0, v0), g(0, v1), g(u0, v1)], [], HT, COP);
    }
    tower(0, 4.78, -7.47); tower(56.56, V, -7.47);
    var E = F(0, 0, 0, V);
    [[3.3, 4.42], [56.95, 58.1]].forEach(function (q) { flat(E, q[0], q[1], .03, 0, 2.15, DOOR); });
    // the block that hangs on the far tower, over the roof
    var T3 = F(-7.4, 55.35, -2.65, 55.35); bar(T3, 0, T3.l, -1.21, 0, 28.15, HT - .02, CON3, true); groove(T3, 0, T3.l, 29.01);

    /* ================= Casino Center: open decks between piers, a blank stretch in the middle ================= */
    var A0 = 4.78, A1 = 56.56, D = 7.4;
    bar(E, A0, A1, -.6, 0, ZT, HP, CON, true); [6.24, 15.36, 20.4, 40.98, 45.8, 55.2].forEach(function (s) { flat(E, s - .025, s + .025, .01, ZT, HP, JNT); });
    // the inside: ceilings, floors, dark end walls; two sloping cream ramp walls seen in the lower decks
    [ZT].concat(Q.slice(0, 6)).forEach(function (z, j) { lid(E, A0, A1, -D, -.3, z - .01, SOFF, true); if (j < 6) lid(E, A0, A1, -D, -.3, P[j] - .08, FLOOR); flat(E, A0, A1, -D, P[Math.min(j, 6)] - .1, z, BACK); });
    flat(E, A0, A1, -D, 0, P[6], BACK); lid(E, A0, A1, -D, -.1, .05, FLOOR);
    [[10.6, 11.0], [7.5, 8.12]].forEach(function (q) { bar(E, 5.2, 20.4, -5.2, -5, q[0] - .1, q[1], CREAM, true); });
    for (k = 0; k < 6; k++) [9.5, 12.6, 18, 43.2, 48.5, 52.4].forEach(function (s) { var p = E.at(s, -2.4); R.box(p[0], p[1], (k ? Q[k - 1] : ZT) - .12, .22, 1.2, .08, 0, LAMP, LAMP); });
    R.walls([E.at(55.5, -.76), E.at(55.5, -D)], 0, ZT, R.L.paint('#4a4236', .005), 0, 0, true);
    // the deep slots beside the towers
    [[A0, 5.65], [55.58, A1]].forEach(function (q) { flat(E, q[0], q[1], -2.4, 0, ZT, SLOT); });
    // piers, a hand proud of the edge beams
    [[5.65, 6.24, 0], [15.05, 15.68, 0], [45.42, 46.15, 0], [54.9, 55.58, Q[5]]].forEach(function (q) { bar(E, q[0], q[1], -.75, 0, q[2], ZT, PIER, true); P.slice(0, 6).concat(Q.slice(0, 6)).forEach(function (z) { if (z > q[2] + .1) groove(E, q[0], q[1], z); }); });
    var BAYS = [[6.24, 15.05, 6], [15.68, 20.26, 6], [40.98, 45.42, 7], [46.15, 54.9, 6]];
    function beam(s0, s1, j) { bar(E, s0, s1, -.6, -.22, Q[j], P[j] + .17, CON, true, true); bar(E, s0, s1, -.5, -.27, P[j] + .17, P[j] + .47, PINK, false, true); }
    BAYS.forEach(function (b) { for (k = 0; k < b[2]; k++) beam(b[0], b[1], k); });
    // the blank stretch
    pours(E, 20.26, 40.98, 4, Q[5], ZT); side(E, 20.26, -.9, 0, Q[5], ZT, PIER, true); side(E, 40.98, -.9, 0, Q[5], ZT, PIER); grooves(E, 20.26, 40.98); flat(E, 20.85, 20.89, .011, Q[5], ZT, JNT); lid(E, 20.26, 40.98, -.9, 0, Q[5], CON, true);
    // its foot: pale pink ribbed panels
    function ribs(s0, s1, o, y0, y1) { flat(E, s0, s1, o, y0, y1, RIBP); for (var s = s0 + .2; s < s1 - .1; s += .4) flat(E, s, s + .1, o + .012, y0, y1, RIBD); }
    ribs(20.9, 40.98, -.12, 0, Q[5] - .04); bar(E, 20.26, 20.9, -.75, 0, 0, Q[5], PIER); side(E, 40.98, -.9, -.12, 0, Q[5], PIER);
    // the low decks and doors toward Bridger Avenue
    beam(46.15, 52.6, 6); bar(E, 52.6, 53.32, -.75, 0, 0, Q[5], PIER); ribs(53.32, 55.58, -.1, 3, Q[5]); flat(E, 53.32, 55.58, -1.3, 0, 3, SLOT); ribs(41, 43.8, -.9, 0, Q[6]); flat(E, 43.8, 45.42, -1.4, 0, Q[6], SLOT); flat(E, 46.15, 52.6, -1, 0, Q[6], DOOR); lid(E, 41, 55.58, -1.4, -.22, Q[6], SOFF, true);

    /* the way in for cars, under a pale concrete hood */
    [[6.24, 15.05], [15.68, 20.26]].forEach(function (q) { flat(E, q[0], q[1], -.35, 2.12, Q[5], CREAM); lid(E, q[0], q[1], -.75, -.35, 2.12, CREAM, true); });
    var H0 = 6.3, H1 = 20.55, HO = 1.48, HI = .36; flat(E, H0, H1, HO, 2.81, 4.75, HOOD, 0); side(E, H0, 0, HO, 2.81, 4.75, HOOD, true); side(E, H1, 0, HO, 2.81, 4.75, HOOD); lid(E, H0, H1, 0, HO, 2.81, CREAM, true); lid(E, H0 + HI, H1 - HI, 0, HO - HI, 5.1, HCAP);
    function sl(a, b, c, d) { R.facePoly([[a[0], a[1], 4.75], [b[0], b[1], 4.75], [c[0], c[1], 5.1], [d[0], d[1], 5.1]].map(function (p) { return [[p[0], p[1]], p[2]]; }), HCAP, { toward: [0, 0, 1] }); }
    sl(E.at(H0, HO), E.at(H1, HO), E.at(H1 - HI, HO - HI), E.at(H0 + HI, HO - HI)); sl(E.at(H0, 0), E.at(H0, HO), E.at(H0 + HI, HO - HI), E.at(H0 + HI, 0)); sl(E.at(H1, HO), E.at(H1, 0), E.at(H1 - HI, 0), E.at(H1 - HI, HO - HI));
    [10.4, 13.47, 16.55].forEach(function (s) { flat(E, s - .02, s + .02, HO + .01, 2.81, 4.75, JNT); });
    [9, 13, 18].forEach(function (s) { var p = E.at(s, .7); R.box(p[0], p[1], 2.7, .2, 1.3, .09, 0, LAMP, LAMP); });
    var ac = E.at(7.7, .65); R.box(ac[0], ac[1], 5.1, .8, 1.5, .75, 0, ACD, ACD); ac = E.at(11.4, .6); R.box(ac[0], ac[1], 5.1, .4, .95, .5, 0, ACW, ACW);

    /* ================= toward the detention center: brown ribbed infill in a concrete frame ================= */
    var S = F(-87.6, 0, -7.47, 0), SL = S.l; flat(S, 0, SL, -.14, 0, ZT, INF, 0);
    for (k = 0; k < 7; k++) { bar(S, 0, SL, -.14, 0, Q[k], P[k], CON2, true); flat(S, 0, SL, -.125, P[k], P[k] + .07, GRV); }
    pours(S, 0, SL, 15, ZT, HP); lid(S, 0, SL, -.14, 0, ZT, CON2, true);
    for (k = 0; k < 16; k++) { var c = 87.6 - 9.06 - 5.17 * k; bar(S, Math.max(0, c - .6), c, -.14, .012, 0, ZT, PIER); [c - .6, c].forEach(function (s) { if (s > .1) flat(S, s - .02, s + .02, .012, ZT, HP, JNT); }); }

    /* ================= in no picture: plain concrete with the same deck lines ================= */
    [[0, V, UW, 60.3, 7.47], [UW, 60.3, UW, 4.6, 0, 1], [UW, 4.6, -87.6, 4.6, 0], [-87.6, 4.6, -87.6, 0, 0, 1]].forEach(function (q) {
      var f = F(q[0], q[1], q[2], q[3]), n = Math.max(1, Math.round((f.l - q[4]) / 5.17)), w = (f.l - q[4]) / n; pours(f, q[4], f.l, n, 0, HP, q[5] && SUN); grooves(f, q[4], f.l);
      for (var a = 1; a < n; a++) flat(f, q[4] + a * w - .025, q[4] + a * w + .025, .01, 0, HP, JNT); });

    /* ================= the roof deck behind its parapet ================= */
    var ring = K.orient([g(UW, 4.6), g(-87.6, 4.6), g(-87.6, 0), g(0, 0), g(0, V), g(UW, 60.3)], true), inn = K.offset(ring, .3);
    R.band(ring, inn, HP, HP, COP); R.walls(inn.slice().reverse(), DK, HP, INNER, DK); R.cap(inn, [], DK, R.L.paint('#75726c', .015));
    // dressing, not a record: marked bays and parked cars square to the walls (the map's own car pattern follows the compass, so it would lie askew here)
    var LINE = R.L.paint('#c4c1b7', .02), CARS = ['#c9c8c4', '#d6d5d0', '#8d9094', '#55585c', '#2d2f33', '#7c2f2b', '#3f4d63', '#a59d8e'].map(function (c) { return R.L.paint(c, .02); }), GLAZ = R.L.paint('#1c2024', .01);
    function bay(u, v) { var c = CARS[Math.floor(R.rand() * CARS.length)], p = g(u, v), l = 4.3 + .5 * R.rand(); R.box(p[0], p[1], DK + .22, 1.8, l, .62, 0, c, c); R.box(p[0], p[1], DK + .84, 1.55, l * .52, .5, 0, GLAZ, c); }
    [3.3, 17.9, 23.3, 37.8, 43.2, 57.8].forEach(function (v, j) { for (var u = -11, n = 0; u > -86; u -= 2.7, n++) { R.cap([g(u - .06, v - 2.6), g(u + .06, v - 2.6), g(u + .06, v + 2.6), g(u - .06, v + 2.6)], [], DK + .03, LINE); if (u > -83 && R.rand() < .42) bay(u - 1.35, v + .2 * (R.rand() - .5)); } });

    // the date palms of the photograph on the sidewalk
    [[2, -.2, 7.7], [1.9, 32.5, 7.6], [2.2, 39.8, 7.4], [2.2, 47.5, 7.6]].forEach(function (q) { var p = g(q[0], q[1]); R.palm(p[0], p[1], { h: q[2], color: '#3d4b31' }); });

    var r = R.finish();
    r.masks = [K.offset(ring, -.2)];
    if (/[?&]lmstats=(1|garage)/.test(location.search)) console.log('LMSTATS L-detention-garage tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
