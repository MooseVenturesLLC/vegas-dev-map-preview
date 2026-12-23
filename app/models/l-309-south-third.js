/* Landmark: the Clark County building at 309 South 3rd Street, and the low white building beside it (number 319). Not a project: no dot, no card.
   Sources and every figure: models/notes-309-south-third.md (2026-12-23).
   - Outlines: OpenStreetMap ways 226572693 (309) and 226572684 (319).
   - Look and heights: two Wikimedia Commons photographs: 2007-01-27 (3rd Street side and north end wall of 309, 3rd Street side of 319) and
     2022-03-29 (the north end wall over the tower's trees, and the ribbed unit on the roof).
   In no picture, so plain: the alley side and the south end of both buildings, the roofs but for the ribbed unit.
   Drawn in the street grid: u away from 3rd Street, v along it toward Bridger Avenue; 0,0 is the corner of 309 on 3rd Street next to 319. */
(function () {
'use strict';
VDMModels.define('L-309-south-third', {
  name: 'Clark County building, 309 South 3rd Street',
  category: 'Non-Tourism',
  lng: -115.144465, lat: 36.167263,
  clear: 6, rot: -27.78,
  note: 'Outlines: OpenStreetMap ways 226572693 and 226572684 (saved 2026-12-22). Look and heights measured by us on Wikimedia Commons photographs of 2007-01-27 (3rd Street and the north ' +
    'end wall) and 2022-03-29 (north end wall and roof unit): roof edge 16.7 m, the ribbed unit to 22 m, the low building beside it 8.4 m. ASSUMED: the south end wall and the alley ' +
    'side (plain, same panel joints), the depth of the roof unit, the rest of the roofs. The lettering of 2007 is left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#a08c85', glass: '#1b1a19', coat: .5, light: '#ffe2ae' } });
    function g(u, v) { return [u - 21.29, v - 19.02]; }
    var V = 38, U = 42.3, H = 16.75, G = 3.1, OV = .3, i, k;

    /* the walls the map keeps in shade carry a warmer mix of the same colour, because its shade is blue */
    var PK = ['#a28d86', '#9f8a83', '#a59089'].map(function (c) { return R.L.paint(c, .015); }), PKS = ['#bd9982', '#b9957e', '#c19d86'].map(function (c) { return R.L.paint(c, .015); }), PKD = R.L.paint('#97827b', .015), JNT = R.L.paint('#76635d', .005), COP = R.L.paint('#aba49c', .015),
      SOFF = R.L.paint('#5f524d', .01), STRIP = R.L.paint('#96958b', .02), FIN = R.L.paint('#56565a', .02), FINS = R.L.paint('#34353a', .01), RAIL = R.L.paint('#66676a', .02), DARK = R.L.paint('#1f1a18', .005),
      ROOF = R.L.concrete(.005, '#8b867c'), SEAM = R.L.concrete(.005, '#7d786f'), RIB = R.L.paint('#a29b84', .015), RIBS = R.L.paint('#85898e', .015), RIBE = R.L.paint('#6b6f74', .01), RIBD = R.L.paint('#827b67', .01), TRIM = R.L.paint('#a5a69c', .015), LOUV = R.L.paint('#3b3c39', .005),
      WHS = R.L.paint('#cbbd9f', .015), WH = R.L.paint('#bdb9ae', .015), WHF = R.L.paint('#c9c5ba', .015), WHD = R.L.paint('#99958b', .01), CREAM = R.L.paint('#b3a994', .015), LEAF = R.L.leaf('#33462c', .3),
      GLS = [.10, .16, .07].map(function (l, j) { return R.facade('glass', { H: 40, lit: l, albedo: ['#12151a', '#181a1d', '#0f141b'][j], coat: .5, light: '#ffe2ae' }); }), DOORG = R.facade('glass', { H: 8, lit: .5, albedo: '#231d1a', coat: .3, light: '#ffe2ae' });

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function F(u0, v0, u1, v1) { var A = g(u0, v0), B = g(u1, v1), l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L, vb) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, vb == null ? y0 : vb, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, back) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); if (back) R.walls([f.at(s1, o0), f.at(s0, o0)], y0, y1, L, y0, 0, true); }
    function pane(f, s0, s1, o, y0, y1, L) { R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * Math.floor(R.rand() * 40), true); }

    /* the laps of a plain sheet roof */
    function seams(u, a, b, z) { for (var q = a + 3; q < b - 1; q += 3) R.cap([g(.4, q - .07), g(u - .4, q - .07), g(u - .4, q + .07), g(.4, q + .07)], [], z + .02, SEAM); }

    /* ================= 309: blank pink end walls in tall panels ================= */
    var HJ = [0, 4.25, 8.25, 12.24, H];
    /* js: panel joints as distances along the wall */
    function panels(f, js, y0) { var e = [0].concat(js, [f.l]); for (var a = 0; a < e.length - 1; a++) for (var b = 0; b < 4; b++) flat(f, e[a], e[a + 1], 0, Math.max(y0, HJ[b]), HJ[b + 1], PKS[Math.floor(R.rand() * 3)], 0);
      HJ.slice(1, 4).forEach(function (y) { if (y > y0) flat(f, 0, f.l, .012, y - .03, y + .03, JNT); }); js.forEach(function (s) { flat(f, s - .03, s + .03, .012, y0, H, JNT); }); }
    var jn = [], js = []; for (k = 0; k < 17; k++) { js.push(2.17 + 2.46 * k); jn.unshift(U - 2.17 - 2.46 * k); }
    var N = F(U, V, 0, V), S = F(0, 0, U, 0), E = F(U, 0, U, V), W = F(0, V, 0, 0);
    panels(N, jn, 0); panels(S, js, 0); var je = []; for (k = 1; k < 15; k++) je.push(V * k / 15); panels(E, je, 0);

    /* ================= 3rd Street: dark glass between 35 close uprights, hung over the ground floor ================= */
    var GO = .16, FO = .38, ZR = [G, 4.97, 6.95, 8.93, 10.91, 12.89, 14.86, H], S0 = .35, SP = (V - .7) / 35;
    for (i = 0; i < 35; i++) for (k = 0; k < 7; k++) pane(W, S0 + i * SP, S0 + (i + 1) * SP, GO, ZR[k], ZR[k + 1], GLS[Math.floor(R.rand() * 3)]);
    ZR.forEach(function (z, j) { var h = j === 7 ? .2 : .1; bar(W, S0, V - S0, GO, GO + .06, j === 7 ? z - h : z - (j ? h / 2 : 0), j === 7 ? z : z + h / 2 + (j ? 0 : .05), RAIL); });
    for (i = 0; i <= 35; i++) { var s = S0 + i * SP; flat(W, s - .035, s + .035, FO, G - .1, H, FIN); side(W, s - .035, GO, FO, G - .1, H, FINS, true); side(W, s + .035, GO, FO, G - .1, H, FINS); lid(W, s - .035, s + .035, GO, FO, G - .1, FINS, true); }
    [[0, S0 - .05], [V - S0 + .05, V]].forEach(function (q) { bar(W, q[0], q[1], 0, OV, G, H, STRIP, true); [G + 6.5, G + 10.2].forEach(function (z) { flat(W, q[0], q[1], OV + .01, z - .02, z + .02, JNT); }); });
    lid(W, 0, V, 0, FO, H, COP); lid(W, 0, V, -2.6, GO, G, SOFF, true);
    // the ground floor under it: walls at different depths, four piers, the door, two planters (positions along the wall from the north corner)
    function wall(a, b, d, L) { flat(W, a, b, -d, 0, G, L || PKD, 0); }
    function step(s, d0, d1) { side(W, s, -Math.max(d0, d1), -Math.min(d0, d1), 0, G, PKD, d0 > d1); }
    [[.25, 6.6, .65], [6.6, 7.3, .5], [7.3, 15.7, 1.27], [15.7, 16.3, .5], [16.3, 18.85, 1.6], [18.85, 24.6, .8], [24.6, 25.2, .5], [25.2, 27.6, 2.2], [27.6, 33.4, 1.27], [33.4, 34, .5], [34, 37.75, 2.2]].forEach(function (q, j, a) { wall(q[0], q[1], q[2], q[2] === .5 ? PK[2] : PKD); if (j) step(q[0], a[j - 1][2], q[2]); });
    flat(W, 0, .25, 0, 0, G, STRIP); side(W, .25, -2.6, 0, 0, G, STRIP); flat(W, V - .25, V, 0, 0, G, STRIP); side(W, V - .25, -2.6, 0, 0, G, STRIP, true); lid(W, 0, V, -2.4, 0, .06, R.L.paint('#8f8982', .01));
    flat(W, 16.45, 18.7, -1.57, .06, 2.65, DARK); [[16.55, 17.2], [17.3, 17.95], [18.05, 18.6]].forEach(function (q) { pane(W, q[0], q[1], -1.55, .15, 2.1, DOORG); });
    [[.25, 16.1, .5], [34.2, 37.75, 2.2]].forEach(function (q) { bar(W, q[0], q[1], -q[2], 0, 0, .8, PK[1]); });
    [[35.5, 1.05]].forEach(function (q) { var p = W.at(q[0], -q[1]); R.box(p[0], p[1], .8, .08, .08, .8, 0, FINS, FINS); R.box(p[0], p[1], 1.45, .9, 1.05, 1.15, 0, LEAF, LEAF); });

    /* ================= its roof: a low rim, the grey ribbed unit of the 2022 photograph ================= */
    var ring = K.orient([g(0, 0), g(U, 0), g(U, V), g(0, V)], true), inn = K.offset(ring, .3); R.band(ring, inn, H, H, COP); R.walls(inn.slice().reverse(), H - .5, H, PKD, 0); R.cap(inn, [], H - .5, ROOF); seams(U, 0, V, H - .5);
    var u0 = 34.6, u1 = 41, v0 = 26, v1 = 35, T = 22;
    [F(u1, v1, u0, v1), F(u0, v1, u0, v0), F(u0, v0, u1, v0), F(u1, v0, u1, v1)].forEach(function (f, j) { flat(f, 0, f.l, 0, H - .5, T, j === 1 ? RIBS : RIB, 0); for (var s = .2; s < f.l - .1; s += .42) flat(f, s, s + .12, .012, H - .5, T - .15, j === 1 ? RIBE : RIBD); flat(f, 0, f.l, .03, T - .18, T, TRIM); [0, f.l - .1].forEach(function (s) { flat(f, s, s + .1, .03, H - .5, T, TRIM); }); if (!j) flat(f, 2.6, 3.9, .04, H + .75, H + 1.65, LOUV); });
    R.cap([g(u0, v0), g(u1, v0), g(u1, v1), g(u0, v1)], [], T, TRIM);

    /* ================= 319: the low white building, ribbed either side of a tall recess ================= */
    var B = 15.2, UB = 39.5, HB = 8.4, W2 = F(0, 0, 0, -B), R0 = 5.7, R1 = 9.6;
    [[0, R0], [R1, B]].forEach(function (q) { flat(W2, q[0], q[1], 0, 0, HB, WH, 0); var n = 5, w = (q[1] - q[0]) / n; for (var j = 0; j < n; j++) { var s = q[0] + (j + .5) * w + (q[0] ? -.15 : .1); bar(W2, s - .11, s + .11, 0, .32, 0, HB + .3, WHF, false, true); flat(W2, s + .11, s + .2, .012, 0, HB, WHD); } });
    bar(W2, R0, R1, -1.1, .06, 6.6, HB, WHF, true); flat(W2, R0, R1, -1.1, 0, 6.6, CREAM, 0); side(W2, R0, -1.1, 0, 0, 6.6, WHD); side(W2, R1, -1.1, 0, 0, 6.6, WHF, true); flat(W2, R0 + .5, R1 - .1, -1.08, .05, 2.75, DARK); pane(W2, R0 + .6, R0 + 1.95, -1.06, .1, 2.2, DOORG); pane(W2, R0 + 2.05, R1 - .2, -1.06, .1, 2.2, DOORG); flat(W2, R0 + .5, R1 - .1, -1.05, 2.22, 2.32, RAIL);
    [F(0, -B, UB, -B), F(UB, -B, UB, 0)].forEach(function (f) { flat(f, 0, f.l, 0, 0, HB, WHS, 0); });
    var rb = K.orient([g(0, -B), g(UB, -B), g(UB, 0), g(0, 0)], true), ib = K.offset(rb, .3); R.band(rb, ib, HB, HB, WHF); R.walls(ib.slice().reverse(), HB - .45, HB, WHD, 0); R.cap(ib, [], HB - .45, ROOF); seams(UB, -B, 0, HB - .45);

    var r = R.finish();
    r.masks = [K.offset(ring, -.2), K.offset(rb, .1)];
    if (/[?&]lmstats=(1|309)/.test(location.search)) console.log('LMSTATS L-309-south-third tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
