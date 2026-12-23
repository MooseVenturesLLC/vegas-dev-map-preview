/* Landmark: Parc Haven, 250 S City Parkway, Symphony Park, Las Vegas: five storeys of apartments round two courts, with a garage on the
   railway side. Not a project: no dot, no card. Sources and every figure: models/notes-parc-haven.md.
   - Outline: OpenStreetMap ways 1204568205 (the apartments) and 1204568202 (the garage). They share edges and do not overlap.
   - Drawn in the block's own grid: x along City Parkway (28 degrees east of north), y toward Auric (west-north-west); rot 61.9.
   - Look and sizes: six photographs from the maker of the metal cladding (pac-clad.com, uploaded February 2023) and a drone photograph (City of
     Las Vegas, 2021-09-23). The two metal corner blocks are laid out window by window from the photographs: the numbers in the
     lists below are positions on them, turned into metres by the X functions.
   In no picture, so left plain: the walls of the two courts, the north end, the railway side of the south wing, the south wall of the entry square. */
(function () {
'use strict';
VDMModels.define('L-parc-haven', {
  name: 'Parc Haven, Symphony Park',
  category: 'Non-Tourism',
  lng: -115.14978, lat: 36.17008,
  clear: 0, rot: 61.9,
  note: 'Outline: OpenStreetMap ways 1204568205 and 1204568202. Five storeys: OpenStreetMap and the photographs. Heights and bays measured by us on ' +
    'photographs (pac-clad.com case study, uploaded February 2023; City of Las Vegas drone picture, 2021-09-23), give or take 1 m. The courts, the ' +
    'north end and the railway side of the south wing are in no picture and stay plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c4', material: { stone: '#aaa49c', glass: '#3c5658', coat: .5, light: '#ffdca8' } });
    var P = function (c, k) { return R.L.paint(c, k == null ? .02 : k); };
    var METAL = P('#4d484d'), RIB = P('#353137', .01), RIBL = P('#5f595e'), GREY = P('#625f62'), LINK = P('#454145'), PALE = P('#aaa49c'), PALEJ = P('#8f8a83', .01), GREYJ = P('#514e51', .01),
      FRAME = P('#232326', .01), WHITE = P('#cfcecd'), DARK = P('#2b2a2d', .01), NAVY = P('#3a3a41'), NAVYJ = P('#2a2a30', .01), CONC = P('#a8a198'), ROOF = R.L.concrete(.005, '#bab6ae'),
      BRICK = R.L.brick('#938a80'), UNIT = P('#6d675f'), POLE = P('#b5a58c', .06), DECK = R.L.concrete(.005, '#7d7a75'), LINE = P('#c9c6bf'), INNER = P('#8f8880');
    var C = { p: P('#c4566f'), v: P('#86408a'), b: P('#3a76b2'), t: P('#52a8a4'), m: P('#b2d2b6'), o: P('#cd8b22') };
    var GL = [P('#40585b'), P('#37494f'), P('#4d6b6b'), P('#2d383d')], LIT = R.L.light('#ffd9a0', .5), SHOP = R.facade('glass', { H: 6, lit: .85, albedo: '#3a3a36', coat: .2, light: '#ffd9a4' });
    var MW = R.L.mesh('#d6d5d4', .2, .09), MG = R.L.mesh('#b0d0b8', .2, .09), MO = R.L.mesh('#b98638', .2, .09), MR = R.L.mesh('#93535c', .2, .09), MD = R.L.mesh('#39393d', .3, .09), MS = R.L.mesh('#7d8186', .3, .12);
    var F = [0, 0, 3.6, 7, 10.3, 13.6], TOP = 20.4, WT = 17.2, LOW = 11;   // F[2] to F[5]: the floors above the ground floor

    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { o = o || 0; return [A[0] + x * s + y * o, A[1] + y * s - x * o]; } }; }
    function quad(n, s0, s1, z0, z1, L, o) { if (s1 - s0 > .01 && z1 - z0 > .01) R.walls([n.at(s0, o), n.at(s1, o)], z0, z1, L, 0, s0, true); }
    function cross(n, s, o0, o1, z0, z1, L) { R.walls([n.at(s, o0), n.at(s, o1)], z0, z1, L, 0, 0, true); R.walls([n.at(s, o1), n.at(s, o0)], z0, z1, L, 0, 0, true); }
    function bar(n, s0, s1, o0, o1, z0, z1, L, top, under) { var g = [n.at(s0, o0), n.at(s0, o1), n.at(s1, o1), n.at(s1, o0)]; R.walls(g, z0, z1, L, 0, 0, true); if (top !== false) R.cap(g, [], z1, top || L); if (under) R.cap(g, [], z0, under === true ? L : under, true); }
    /* flat roof with a low parapet */
    function roof(g, z, edge) { var q = K.offset(g, .35); R.band(g, q, z, z, edge); R.walls(q.slice().reverse(), z - .5, z, edge, 0); R.cap(q, [], z - .5, ROOF); }
    function pane() { return R.rand() < .13 ? LIT : GL[Math.floor(R.rand() * 4)]; }

    /* ---- pieces of a wall ---- */
    function ribs(n, s0, s1, z0, z1, L) { var s = s0 + .25; while (s < s1 - .1) { quad(n, s, s + .09, z0, z1, L || RIB, .05); s += [.42, .42, .62, .3][Math.floor(R.rand() * 4)]; } }
    function seam(n, s0, s1, zs, L) { zs.forEach(function (z) { quad(n, s0, s1, z, z + .08, L, .06); }); }
    function door(n, a, b, z, h) { var m = (a + b) / 2; quad(n, a, b, z, z + h, FRAME, .09); quad(n, a + .07, m - .04, z + .06, z + h - .08, pane(), .14); quad(n, m + .04, b - .07, z + .06, z + h - .08, pane(), .14); }
    function loft(n, a, b, z) { var m = (a + b) / 2; door(n, a, b, z, 2.3); quad(n, a, b, z + 2.3, z + 5, FRAME, .09); quad(n, a + .07, b - .07, z + 2.42, z + 3.05, GL[2], .14); var g = pane(); quad(n, a + .07, m - .1, z + 3.22, z + 4.95, g, .14); quad(n, m + .1, b - .07, z + 3.22, z + 4.95, g, .14); }
    function slit(n, a, b, z, h) { quad(n, a, b, z, z + h, FRAME, .09); quad(n, a + .05, b - .05, z + .62, z + .95, GL[1], .14); quad(n, a + .05, b - .05, z + 1.03, z + Math.min(h, 2.3) - .06, pane(), .14); if (h > 2.6) quad(n, a + .05, b - .05, z + 2.4, z + h - .06, GL[2], .14); }
    function win(n, a, b, z, h) { var m = a + (b - a) * .42; quad(n, a, b, z, z + h, FRAME, .07); quad(n, a + .06, m - .04, z + .5, z + h - .06, pane(), .12); quad(n, m + .04, b - .06, z + .5, z + h - .06, pane(), .12); quad(n, a + .06, b - .06, z + .06, z + .42, GL[2], .12); }
    /* a balcony: white slab, pierced front that hangs below it, pickets at the ends (e: 1 left, 2 right, 3 both) */
    function balc(n, s0, s1, z, L, d, e) { d = d || 1.45; e = e == null ? 3 : e; bar(n, s0, s1, 0, d, z - .22, z - .04, WHITE, WHITE, true); quad(n, s0, s1, z - .3, z + 1.28, L || MW, d + .05); R.walls([n.at(s1, d + .02), n.at(s0, d + .02)], z - .3, z + 1.28, L || MW, 0, 0, true); quad(n, s0, s1, z + 1.24, z + 1.31, L || WHITE, d + .08);
      [s0, s1].forEach(function (s, i) { if (!(e & (i + 1))) return; for (var q = .15; q < d - .05; q += .22) cross(n, s, q, q + .06, z, z + 1.2, WHITE); cross(n, s, 0, d, z + 1.18, z + 1.26, WHITE); }); }
    function flat(n, s0, s1, z) { bar(n, s0, s1, .12, .3, z - .3, z + 1.28, MW, WHITE, true); }   // the flat pierced guards that sit on the wall
    function screen(n, s, z) { cross(n, s, .1, 1.4, z, z + 2.35, MW); }
    function pole(n, s, z0, z1) { bar(n, s - .07, s + .07, .05, .3, z0, z1, POLE, POLE, true); }

    /* one photographed metal face: X turns a position on the photograph into metres along the face */
    function photo(n, X, d) {
      (d.panel || []).forEach(function (q) { var f = F[q[3]], z1 = q[4] === 2 ? f + 5.35 : q[4] ? f + 3.2 : f + 2.42; quad(n, X(q[1]), X(q[2]), f - .1, z1, C[q[0]], .12); });
      (d.loft || []).forEach(function (q) { loft(n, X(q[0]), X(q[1]), F[5]); quad(n, X(q[0]), X(q[1]), F[5] + 5, F[5] + 5.35, C[q[2]], .12); });
      (d.door || []).forEach(function (q) { q[2].forEach(function (l) { door(n, X(q[0]), X(q[1]), F[l], 2.35); }); });
      (d.slit || []).forEach(function (q) { q[2].forEach(function (l) { slit(n, X(q[0]), X(q[1]), F[l] - .05, l === 5 ? 3.15 : 2.4); }); });
      (d.balc || []).forEach(function (q) { balc(n, X(q[0]), X(q[1]), F[q[2]], MW, 1.45, q[3]); });
      (d.flat || []).forEach(function (q) { flat(n, X(q[0]), X(q[1]), F[q[2]]); });
      (d.screen || []).forEach(function (q) { screen(n, X(q[0]), F[q[1]]); });
      (d.pole || []).forEach(function (q) { pole(n, X(q[0]), q[1], q[2]); });
    }

    /* ================= the south metal block, at City Parkway and the walk toward the Smith Center ================= */
    var S0 = -89.8, S1 = -69.8, V1 = 40.4, V0 = 7.9, sS = face([S0, V1], [S0, V0]), sW = face([S1, V1], [S0, V1]);
    var XS = function (x) { return 32.5 - (1675 - x) / 56.4; }, XW = function (x) { return (x - 610) / 59.4; };
    (function () {
      var g = [[S0, V0], [S1, V0], [S1, V1], [S0, V1]], k = XS(860), m = XW(812);
      quad(sS, 0, k, 5.5, TOP, METAL, 0); quad(sS, k, sS.l, 2.8, TOP, METAL, 0); quad(sW, 0, m, 3, TOP, METAL, 0); quad(sW, m, sW.l, 5.5, TOP, METAL, 0);
      R.walls([[S0, V0], [S1, V0]], 0, TOP, METAL, 0, 0, true); R.walls([[S1, V0], [S1, V1]], 0, TOP, METAL, 0, 0, true); roof(g, TOP, METAL);
      ribs(sS, 0, k, 5.5, TOP); ribs(sS, k, sS.l, 2.8, TOP); ribs(sW, 0, m, 3, TOP); ribs(sW, m, sW.l, 5.5, TOP); ribs(face([S0, V0], [S1, V0]), 0, 20, LOW, TOP); ribs(face([S1, V0], [S1, V1]), 0, 32.5, WT, TOP);
      seam(sS, 0, sS.l, [7 - .25, 10.05, 13.3, 16.7], RIBL); seam(sW, 0, sW.l, [6.75, 10.05, 13.3, 16.7], RIBL);
      photo(sS, XS, {
        panel: [['v', 252, 315, 5, 2], ['p', 692, 758, 5, 2], ['o', 1071, 1105, 5, 2], ['m', 1292, 1327, 5, 2], ['t', 30, 62, 5, 2], ['o', 140, 174, 5, 1], ['m', 440, 473, 5, 1], ['m', 788, 822, 5, 1], ['t', 1546, 1579, 5, 1], ['v', 1610, 1643, 5, 1],
          ['t', 33, 97, 4], ['v', 285, 318, 4], ['p', 692, 758, 4], ['m', 788, 822, 4], ['t', 852, 905, 4], ['o', 1071, 1105, 4], ['p', 1167, 1200, 4], ['m', 1260, 1325, 4],
          ['t', 35, 98, 3], ['o', 143, 177, 3], ['v', 285, 318, 3], ['m', 440, 473, 3], ['p', 694, 758, 3], ['m', 788, 823, 3], ['t', 917, 949, 3], ['o', 1074, 1138, 3], ['m', 1231, 1295, 3], ['m', 1450, 1485, 3], ['t', 1546, 1579, 3], ['v', 1609, 1642, 3]],
        loft: [[-92, 30, 'p'], [318, 440, 'o'], [571, 692, 't'], [949, 1071, 'm'], [1327, 1450, 'v']],
        door: [[-92, 30, [3, 4]], [318, 440, [3, 4]], [571, 692, [3, 4]], [949, 1071, [2, 3, 4]], [1327, 1450, [2, 3, 4]]],
        slit: [[113, 142, [3, 4, 5]], [176, 206, [3, 4, 5]], [473, 502, [3, 4, 5]], [758, 788, [3, 4, 5]], [823, 852, [3, 4, 5]], [1137, 1167, [2, 3, 4, 5]], [1201, 1231, [2, 3, 4, 5]], [1515, 1546, [2, 3, 4, 5]], [1579, 1609, [2, 3, 4, 5]]],
        balc: [[-240, 232, 5, 2], [250, 456, 5], [517, 716, 5], [913, 1498, 5], [-240, 448, 4, 2], [517, 1108, 4], [1297, 1697, 4], [-240, 67, 3], [255, 1108, 3], [1297, 1503, 3], [912, 1503, 2]],
        screen: [[1300, 5], [232, 4], [910, 4], [530, 3], [914, 3], [1300, 2]] });
      photo(sW, XW, {
        panel: [['m', 1021, 1058, 5, 2], ['p', 1346, 1385, 5, 2], ['b', 622, 699, 5, 1], ['o', 733, 772, 5, 1], ['v', 806, 877, 5, 1], ['b', 1203, 1237, 5, 1], ['m', 1527, 1597, 5, 1], ['o', 1632, 1670, 5, 1],
          ['v', 843, 877, 4], ['m', 1021, 1095, 4], ['p', 1131, 1165, 4], ['b', 1200, 1273, 4], ['m', 1527, 1598, 4], ['o', 1632, 1670, 4],
          ['b', 622, 699, 3], ['o', 733, 772, 3], ['v', 815, 877, 3], ['m', 1057, 1094, 3], ['p', 1130, 1165, 3], ['b', 1200, 1235, 3], ['p', 1346, 1385, 3], ['m', 1562, 1597, 3], ['o', 1632, 1670, 3]],
        loft: [[880, 1021, 'o'], [1385, 1527, 't']], door: [[880, 1021, [3, 4]], [1385, 1527, [3, 4]]],
        slit: [[702, 733, [3, 4, 5]], [773, 806, [3, 4, 5]], [1097, 1129, [3, 4, 5]], [1167, 1198, [3, 4, 5]], [1599, 1632, [3, 4, 5]], [1672, 1705, [3, 4, 5]]],
        balc: [[632, 1058, 5], [1277, 1797, 5, 1], [835, 1056, 4], [1340, 1565, 4], [812, 1055, 3], [1338, 1563, 3]],
        pole: [[735, 16, TOP - .1], [1131, 11.8, 17.7], [1202, 12.4, TOP - .1], [1549, 15.8, TOP - .1], [1637, 15.8, 19.5], [1709, 15.8, TOP - .1], [1637, 7.4, 12.6], [1709, 6.8, 13.1]] });
      // the top balcony turns the corner
      (function () { var a = [S0 - 1.45, V1 + 1.45], z = F[5]; R.cap([[S0 - 1.45, V1], [S0, V1], [S0, V1 + 1.45], a], [], z - .04, WHITE); R.cap([[S0 - 1.45, V1], [S0, V1], [S0, V1 + 1.45], a], [], z - .22, WHITE, true); quad(sW, sW.l, sW.l + 1.5, z - .3, z + 1.28, MW, 1.5); quad(sS, -1.5, 0, z - .3, z + 1.28, MW, 1.5); quad(sS, -1.5, 0, F[4] - .3, F[4] + 1.28, MW, 1.5); })();
      // the glazed lobby under the overhang, its white slanted props, the brick
      var o = -1, zc = 5.5; quad(sS, 0, k, 0, zc, SHOP, o); quad(sW, m, sW.l, 0, zc, SHOP, o); R.cap(g, [], 5.5, DARK, true); cross(sS, k, -1.2, 0, 0, zc, BRICK); cross(sW, m, -1.2, 0, 0, zc, BRICK);
      for (var s = 1; s < k; s += 1.03) quad(sS, s, s + .09, 0, zc, FRAME, o + .06); for (s = m + .4; s < sW.l - 1; s += 1.15) quad(sW, s, s + .09, 0, zc, FRAME, o + .06); [[sS, 1, k], [sW, m, sW.l - 1]].forEach(function (q) { quad(q[0], q[1], q[2], 3.4, 3.75, FRAME, o + .07); quad(q[0], q[1], q[2], 4.9, zc, FRAME, o + .07); });
      [[3.2, 6.2], [9.8, 6.8], [11.8, 14.6]].forEach(function (q) { var a = sS.at(q[0], o + .2), b = sS.at(q[1], o + .2); R.member([a[0], a[1], 0], [b[0], b[1], zc], .24, .24, WHITE); }); [[4.2, 6.6], [10.4, 8.4]].forEach(function (q) { var a = sW.at(q[0], o + .2), b = sW.at(q[1], o + .2); R.member([a[0], a[1], 0], [b[0], b[1], zc], .24, .24, WHITE); });
      quad(sS, k, sS.l, 0, 2.8, BRICK, -.15); quad(sW, 0, m, 0, 3, BRICK, -.15);
    })();

    /* ================= the north metal block, at City Parkway and the entry square ================= */
    var N0 = 18, N1 = 52, nW = face([N1, 39], [N0, 39]), nS = face([N0, 39], [N0, 19.8]);
    var XD = function (x) { var h = 138 + .21733 * (x - 299); return 34 - 6155 * (1 / h - 1 / 361); }, XN = function (x) { return (x - 343) / 54.7; };
    (function () {
      var g = [[N0, 19.8], [35.8, 19.8], [35.8, 21.4], [N1, 21.4], [N1, 39], [N0, 39]], zb = 3.5; R.walls(g, zb, TOP, METAL, 0); roof(g, TOP, METAL); R.cap(g, [], zb, DARK, true);
      ribs(nW, 0, nW.l, zb, TOP); ribs(nS, 0, nS.l, zb, TOP); ribs(face([N0, 19.8], [35.8, 19.8]), 0, 17.8, WT, TOP); ribs(face([N1, 21.4], [N1, 39]), 0, 17.6, WT, TOP); seam(nW, 0, nW.l, [6.75, 10.05, 13.3, 16.7], RIBL); seam(nS, 0, nS.l, [6.75, 10.05, 13.3, 16.7], RIBL);
      photo(nW, XD, {
        panel: [['p', 299, 308, 5, 2], ['m', 362, 373, 5, 2], ['v', 497, 525, 5, 2], ['b', 757, 782, 5, 2], ['t', 980, 1056, 5, 2], ['v', 224, 231, 5, 1], ['b', 240, 246, 5, 1], ['p', 416, 454, 5, 2], ['m', 610, 627, 5, 1],
          ['p', 299, 316, 4], ['v', 337, 343, 4], ['m', 353, 362, 4], ['p', 433, 440, 4], ['t', 467, 482, 4], ['v', 496, 525, 4], ['m', 610, 627, 4], ['o', 757, 780, 4], ['b', 810, 867, 4], ['t', 980, 1056, 4],
          ['v', 227, 234, 3], ['t', 243, 261, 3], ['p', 301, 318, 3], ['v', 337, 344, 3], ['m', 356, 374, 3], ['t', 468, 482, 3], ['v', 496, 510, 3], ['m', 613, 629, 3], ['o', 648, 669, 3], ['o', 757, 784, 3], ['b', 785, 812, 3], ['t', 980, 1056, 3],
          ['p', 444, 457, 2], ['v', 512, 524, 2], ['m', 614, 632, 2], ['b', 1060, 1100, 2]],
        loft: [[269, 299, 'b'], [373, 415, 'v'], [526, 587, 'm'], [668, 757, 'o'], [1056, 1228, 'p']],
        door: [[269, 299, [3, 4]], [374, 432, [3, 4]], [526, 589, [2, 3, 4]], [670, 757, [2, 3, 4]], [1056, 1230, [3, 4]]],
        slit: [[232, 239, [3, 4, 5]], [247, 254, [4, 5]], [328, 335, [5]], [345, 353, [3, 4, 5]], [458, 467, [3, 4]], [483, 495, [3, 4]], [629, 646, [2, 3, 4, 5]], [868, 897, [2, 3, 4, 5]], [930, 960, [2, 3, 4, 5]], [1102, 1140, [2]], [1190, 1235, [2]]],
        balc: [[250, 425, 5], [503, 606, 5], [815, 1325, 5, 1], [222, 306, 4], [355, 606, 4], [835, 1306, 4], [240, 309, 3], [355, 784, 3]],
        flat: [[640, 778, 5], [640, 800, 4], [1012, 1284, 3], [505, 612, 2], [653, 770, 2]], screen: [[268, 5], [400, 4], [400, 3], [580, 3]],
        pole: [[236, 15.6, 18.6], [250, 16.6, TOP - .3], [330, 16.5, 19.4], [349, 16.5, TOP - .1], [462, 15.8, 18.6], [490, 15.8, TOP - .1], [595, 16.2, TOP - .3], [640, 16.6, 19], [765, 15.6, TOP - .1], [892, 16.4, 18.4], [957, 16.4, TOP - .1], [1255, 16.6, TOP - .1], [896, 5.4, 10], [962, 4.4, 10]] });
      photo(nS, XN, {
        panel: [['p', 700, 765, 5, 2], ['m', 1007, 1040, 5, 2], ['v', 440, 474, 5, 1], ['b', 505, 570, 5, 1], ['t', 815, 847, 5], ['v', 441, 475, 4], ['b', 507, 572, 4], ['p', 700, 767, 4], ['m', 1008, 1040, 4], ['o', 1171, 1205, 4], ['t', 1285, 1317, 4],
          ['v', 441, 475, 3], ['p', 784, 850, 3], ['o', 979, 1042, 3], ['t', 1285, 1317, 3], ['v', 441, 475, 2], ['m', 635, 672, 2], ['p', 785, 850, 2], ['t', 915, 946, 2], ['t', 1107, 1140, 2], ['o', 1171, 1205, 2]],
        loft: [[572, 699, 't'], [1040, 1168, 't']], door: [[573, 699, [3, 4]], [1041, 1169, [3, 4]]],
        slit: [[412, 441, [2, 3, 4, 5]], [476, 506, [2, 3, 4, 5]], [946, 976, [2, 3, 4]], [1319, 1349, [2, 3, 4, 5]], [673, 700, [2]], [1141, 1168, [2]]],
        balc: [[343, 733, 5, 2], [1010, 1219, 5], [525, 735, 4], [1010, 1219, 4], [357, 735, 3], [1012, 1221, 3]] });
      [[848, 910, [2, 3, 4, 5]], [1206, 1267, [2, 3, 4, 5]], [573, 634, [2]], [1043, 1105, [2]]].forEach(function (q) { q[2].forEach(function (l) { win(nS, XN(q[0]), XN(q[1]), F[l], 2.35); }); }); slit(nS, XN(946), XN(976), F[5] - .05, 2.4);
      (function () { var z = F[5], c = [[N0 - 1.45, 39], [N0, 39], [N0, 40.45], [N0 - 1.45, 40.45]]; R.cap(c, [], z - .04, WHITE); R.cap(c, [], z - .22, WHITE, true); quad(nW, nW.l, nW.l + 1.5, z - .3, z + 1.28, MW, 1.5); quad(nS, -1.5, 0, z - .3, z + 1.28, MW, 1.5); })();
      // foot: glass on the square, brick with openings on the parkway
      quad(nS, 0, nS.l, 0, zb, SHOP, -.6); for (var s = .3; s < nS.l; s += 1.25) quad(nS, s, s + .12, 0, zb, FRAME, -.54); quad(nW, 0, 25.5, 0, zb, BRICK, -.2); quad(nW, 25.5, 34, 0, zb, SHOP, -.6); for (s = 25.6; s < 33.6; s += 1.4) quad(nW, s, s + .12, 0, zb, FRAME, -.54);
      [[5, 6.2], [10, 12.8], [17, 18.2], [20.5, 23.2]].forEach(function (q) { quad(nW, q[0], q[1], 0, 2.7, DARK, -.12); });
    })();

    /* ================= the rendered wings on City Parkway: green balconies on the south one, orange and rose on the north one ================= */
    function joints(n, s0, s1, L, zs) { zs.forEach(function (z) { quad(n, s0, s1, z, z + .06, L, .03); }); }
    /* one bay as photographed beside the south metal block, d = its right-hand end */
    function bay(n, r, M, L4, wide) {
      [2, 3, 4, 5].forEach(function (l) { door(n, r - 3.07, r - .78, F[l], 2.3); [[4.9, 5.35], [6.1, 6.5]].forEach(function (q) { if (q[1] < M) slit(n, r - q[1], r - q[0], F[l], 2.25); }); var a = l === 2 ? 3.75 : wide && l === 3 ? M - .15 : 4.65; balc(n, r - a, r - .12, F[l], L4(l), 1.45); });
      bar(n, r - 4.15, r - .75, 0, 1.3, 16, 16.16, DARK, DARK, true); [[5.95, 10.2, 16.2], [4.72, 9.5, 16.7]].forEach(function (q) { bar(n, r - q[0] - .08, r - q[0] + .08, .05, .3, q[1], q[2], FRAME, FRAME, true); });
      quad(n, r - 1.7, r - .9, .3, 2.6, FRAME, -.05); quad(n, r - 2.9, r - 2.1, .3, 2.6, FRAME, -.05); quad(n, r - 5.7, r - 4.1, 0, 2.7, DARK, -.05);
    }
    (function () {
      var g = [[-67.3, 19.5], [-44, 19.5], [-44, 17.4], [-23.4, 17.4], [-23.4, V1], [-67.3, V1]], n = face([-23.4, V1], [-67.3, V1]), M = n.l / 6, i; R.walls(g, 3.1, WT, GREY, 0); R.walls(K.offset(g, .1), 0, 3.1, BRICK, 0); roof(g, WT, GREY); joints(n, 0, n.l, GREYJ, [6.8, 10.1, 13.4]);
      for (i = 1; i <= 6; i++) bay(n, i * M, M, function () { return MG; }, i % 2 === 0);
      g = [[54.5, 21.4], [78.7, 21.4], [78.7, -17.1], [97.1, -17.1], [97.1, 39], [54.5, 39]]; R.walls(g, 3.1, WT, GREY, 0); R.walls(K.offset(g, .1), 0, 3.1, BRICK, 0); roof(g, WT, GREY); quad(face([78.7, 0], [78.7, -17.1]), 0, 17.1, LOW, WT, PALE, .06);
      n = face([97.1, 39], [54.5, 39]); M = n.l / 6; joints(n, 0, n.l, GREYJ, [6.8, 10.1, 13.4]);
      // colours read off the drone picture and the corner photograph: rose at the far end, orange nearest the metal block
      var col = { 5: 'rrrroro', 4: 'rrrrroo', 3: 'rrrrooo', 2: 'rrrrooo' }; for (i = 1; i <= 6; i++) (function (j) { bay(n, j * M, M, function (l) { return col[l].charAt(j) === 'o' ? MO : MR; }, j < 3); })(i);
      // the dark set-back links beside the metal blocks
      [[-69.8, -67.3, V1 - 1.2], [52, 54.5, 37.8]].forEach(function (q, k) { var y0 = k ? 21.4 : 19.5, r = [[q[0], y0], [q[1], y0], [q[1], q[2]], [q[0], q[2]]], e = face([q[1], q[2]], [q[0], q[2]]); R.walls(r, 0, 16.2, LINK, 0); roof(r, 16.2, LINK); [2, 3, 4, 5].forEach(function (l) { win(e, 1.1, 2.2, F[l] + .4, 1.7); }); });
    })();

    /* ================= the three-storey south-east wing, pale, and its dark link over the passage ================= */
    (function () {
      var g = [[S0, -20.5], [-44, -20.5], [-44, 2.4], [-68.4, 2.4], [-68.4, 5.4], [S0, 5.4]], n = face([S0, 5.4], [S0, -20.5]), X = function (x) { return (x - 1385) / 335 * n.l; };
      R.walls(g, 0, LOW, PALE, 0); roof(g, LOW, PALE); joints(n, 0, n.l, PALEJ, [3.4, 6.8]); quad(n, 0, n.l, 0, 1.6, BRICK, .05);
      // the railway side is in no picture: the same render, floor joints and brick foot, no windows
      var rs = face([S0, -20.5], [-44, -20.5]); joints(rs, 0, rs.l, PALEJ, [3.4, 6.8]); quad(rs, 0, rs.l, 0, 1.6, BRICK, .05); for (var j = 5.7; j < 45; j += 5.7) quad(rs, j, j + .06, 1.6, LOW, PALEJ, .03);
      [[1415, 1450], [1617, 1650]].forEach(function (q) { [0, 2, 3].forEach(function (l) { door(n, X(q[0]), X(q[1]), F[l] + (l ? 0 : .2), 2.3); }); }); [1466, 1492, 1510, 1536, 1562, 1673, 1690].forEach(function (x) { [0, 2, 3].forEach(function (l) { slit(n, X(x), X(x) + .55, F[l] + (l ? 0 : .2), 2.3); }); });
      balc(n, X(1424), X(1562), F[3]); balc(n, X(1613), X(1695), F[3]); balc(n, X(1412), X(1592), F[2]); balc(n, X(1602), X(1702), F[2]);
      var r = [[S0 + 1.2, 5.4], [S1, 5.4], [S1, V0], [S0 + 1.2, V0]], e = face([S0 + 1.2, V0], [S0 + 1.2, 5.4]); R.walls(r, 3, 10.6, LINK, 0); R.cap(r, [], 10.6, ROOF); R.cap(r, [], 3, PALE, true); quad(e, 0, 2.5, 0, 3, DARK, -4); [2, 3].forEach(function (l) { win(e, .5, 1.45, F[l] + .4, 1.7); });
      // the matching wing on the railway side of the north half
      g = [[35.8, -17.1], [78.7, -17.1], [78.7, 0], [35.8, 0]]; R.walls(g, 0, LOW, PALE, 0); roof(g, LOW, PALE); n = face([38.4, -17.1], [78.7, -17.1]); quad(face([35.8, -17.1], [38.4, -17.1]), 0, 2.6, 0, LOW, LINK, .05); joints(n, 0, n.l, PALEJ, [3.4, 6.8]); quad(n, 0, n.l, 0, 1.3, BRICK, .05);
      [0, 2, 3].forEach(function (l) { var z = F[l] + (l ? 0 : .2); slit(n, 1.4, 1.95, z, 2.3); door(n, 3.2, 6, z, 2.3); slit(n, 8.2, 8.8, z, 2.3); if (l) balc(n, 1.7, 6.8, z); });
    })();

    /* ================= the wing at the back of the entry square: pale wall, dark ribbed frames round the balconies, the garage entry ================= */
    (function () {
      var g = [[-44, 7.5], [35.8, 7.5], [35.8, 19.8], [18, 19.8], [18, 17.4], [-44, 17.4]], n = face([18, 17.4], [-23.4, 17.4]), z; R.walls(g, 0, WT, PALE, 0); roof(g, WT, PALE); joints(n, 0, n.l, PALEJ, [6.8, 10.1, 13.4]);
      var e = face([18.05, 19.8], [18.05, 17.4]); R.walls([e.at(0, .25), e.at(2.4, .25)], 0, 16.6, LINK, 0, 0, true); [2, 3, 4, 5].forEach(function (l) { win({ at: function (s, o) { return e.at(s, o + .25); } }, .75, 1.75, F[l] + .4, 1.7); });
      [2, 3, 4, 5].forEach(function (l) { slit(n, 1.1, 1.7, F[l], 2.2); slit(n, 2.9, 3.5, F[l], 2.2); });
      function box(s0, s1, d, l) { z = F[l]; var t = .55; bar(n, s0, s1, 0, d, z - t, z, NAVY, INNER, INNER); bar(n, s0, s1, 0, d, z + 2.65, z + 3.05, NAVY, NAVY, INNER); bar(n, s0, s0 + .3, 0, d, z, z + 2.65, NAVY, false); bar(n, s1 - .3, s1, 0, d, z, z + 2.65, NAVY, false); for (var q = .12; q < t; q += .16) quad(n, s0, s1, z - q, z - q + .05, NAVYJ, d + .03); door(n, s0 + 1.6, s1 - .9, z, 2.35); quad(n, s0 + .3, s1 - .3, z, z + 1.1, MD, d - .08); }
      function open(s0, s1, d, l) { z = F[l]; door(n, s0 + 1.6, s1 - .9, z, 2.35); quad(n, s0, s1, z, z + 1.15, MW, d); cross(n, s0, 0, d, z, z + 1.15, MW); quad(n, s0, s1, z + 1.12, z + 1.2, WHITE, d + .03); }
      // the first pair is photographed; the second pair repeats it (assumed)
      [0, 14.6].forEach(function (p) { box(4.2 + p, 11 + p, 1.5, 5); open(4.2 + p, 11 + p, 1.5, 4); box(4.2 + p, 11 + p, 1.5, 3); bar(n, 11 + p, 18.4 + p, 0, .5, 3.4, WT, NAVY, NAVY, true); for (var q = 3.7; q < WT; q += .42) quad(n, 11 + p, 18.4 + p, q, q + .1, NAVYJ, .54); });
      [0, 14.6].forEach(function (p) { [[2, 1], [3, 0], [4, 1], [5, 0]].forEach(function (q) { var a = 12 + p, b = 17.4 + p; z = F[q[0]]; quad(n, a, b, z, z + 2.6, INNER, .58); door({ at: function (s, o) { return n.at(s, o + .56); } }, a + 1.2, b - 1, z, 2.3); bar(n, a - .2, b + .2, .5, 1.7, z - .25, z, NAVY, INNER, true); quad(n, a - .2, b + .2, z, z + 1.12, q[1] ? MW : MD, 1.72); cross(n, a - .2, .5, 1.7, z, z + 1.12, q[1] ? MW : MD); cross(n, b + .2, .5, 1.7, z, z + 1.12, q[1] ? MW : MD); }); });
      quad(n, 0, n.l, 0, 3.2, BRICK, .04); quad(n, 11.5, 17.5, 0, 2.9, DARK, .1); quad(n, 5, 6.6, 0, 2.6, SHOP, .1); quad(n, 8, 9.2, 0, 2.6, SHOP, .1); var c = n.at(9, 1.6); R.glow(c[0], c[1], .3, 6, 3, 0, '#ffd49a', .25);
    })();

    /* ================= the garage: a ribbed metal screen on the railway side, pale concrete ends with open decks, cars' roof deck and lamps ================= */
    (function () {
      var U0 = -44, U1 = 35.8, Y0 = -32, Y1 = 7.5, D = 15.3, T = 16.5, e = face([U0, Y0], [U1, Y0]), nn = face([U1, Y0], [U1, Y1]), ss = face([U0, Y1], [U0, Y0]), i, s;
      R.cap([[U0, Y0], [U1, Y0], [U1, Y1], [U0, Y1]], [], D, DECK); quad(e, 0, e.l, 0, T, P('#6b6d70'), 0); quad(e, 0, e.l, 1.2, T, MS, .3); quad(e, 0, e.l, 0, 1.2, CONC, .32); R.walls([[U1, Y0 + .2], [U0, Y0 + .2]], D, T, CONC, 0, 0, true);
      for (s = .4; s < e.l; s += .8) quad(e, s, s + .12, 1.2, T, P('#54575b', .01), .36);
      // the strips: teal at the ends, mint further in, orange in the middle (two rows, as photographed from the north end)
      var st = [[1.4, 't'], [4.6, 't'], [8, 't'], [12, 't'], [13.4, 'm'], [16.2, 'm'], [19.4, 'm'], [22.2, 'm'], [27.6, 'm'], [29, 'm'], [31, 'o'], [32.8, 'o'], [34.6, 'o'], [36.4, 'o'], [38.2, 'o'], [40, 'o'], [44, 'm'], [47, 'm'], [51, 'm'], [55, 't'], [59, 'm'], [63, 't'], [67, 'm'], [71, 't'], [75, 't']];
      st.forEach(function (q) { var a = e.l - q[0] - 1; quad(e, a, a + .85, 12.9, T, C[q[1]], .42); quad(e, a, a + .85, 1.3, 7.3, C[q[1]], .42); });
      // the ends: a solid part by the building, open decks toward the railway
      function end(n, a, b, solid, low) { quad(n, 0, n.l, low, T, CONC, 0); [[14.1, 15.2], [10.9, 12], [7.7, 8.8]].forEach(function (z) { if (z[0] > low) { quad(n, a, b, z[0], z[1], P('#17171a', .01), .04); quad(n, a, b, z[1], z[1] + .12, P('#7f7a73'), .07); } }); if (low < 1) quad(n, a, b, 0, 5.9, P('#1b1a1b', .01), .04); }
      end(nn, .9, 10.4, 1, 0); end(ss, 13, 38.4, 1, 0);
      R.walls([[U0 + .2, Y0], [U0 + .2, Y1]], D, T, CONC, 0, 0, true); R.walls([[U1 - .2, Y1], [U1 - .2, Y0]], D, T, CONC, 0, 0, true); quad(face([U1, Y1], [U0, Y1]), 0, 79.8, WT - 2, T, CONC, 0); R.walls([[U0, Y1 - .2], [U1, Y1 - .2]], D, T, CONC, 0, 0, true);
      [[U0, U0 + .2, Y0, Y1], [U1 - .2, U1, Y0, Y1], [U0, U1, Y0, Y0 + .2], [U0, U1, Y1 - .2, Y1]].forEach(function (q) { R.cap([[q[0], q[2]], [q[1], q[2]], [q[1], q[3]], [q[0], q[3]]], [], T, CONC); });
      // bays of the roof deck: only the lines
      [-29.5, -14.5, -9.5, 5.2].forEach(function (y, r) { for (i = 0; i < 27; i++) { var x = U0 + 3.6 + i * 2.75; R.cap([[x, y - 2.4], [x + .12, y - 2.4], [x + .12, y + 2], [x, y + 2]], [], D + .06, LINE); } });
      // parked cars, only to give the deck its scale (their places are ours)
      var CAR = ['#b9bbbe', '#2c2e33', '#6d7278', '#5f2f2d', '#d2d0cb', '#39506b'].map(function (c) { return P(c); });
      [-29.5, -14.5, -9.5, 5.2].forEach(function (y) { for (i = 0; i < 26; i++) if (R.rand() < .34) { var x = U0 + 5 + i * 2.75, L = CAR[Math.floor(R.rand() * 6)]; R.box(x, y - .2, D + .25, 1.8, 4.3, .6, 0, L); R.box(x, y - .3, D + .85, 1.55, 2.2, .5, 0, FRAME, L); } });
      for (i = 0; i < 5; i++) { var x = U1 - 7 - i * 16; R.box(x, Y0 + 1.6, D, .2, .2, 8, 0, FRAME); R.box(x, Y0 + 2.2, D + 7.9, .35, 1.2, .16, 0, FRAME, FRAME); R.box(x, Y0 + 2.6, D + 7.82, .3, .4, .08, 0, R.L.light('#fff0d4', 1.3)); }
    })();

    /* ================= roofs: rows of small air units in threes and fours, as on the drone picture ================= */
    (function () {
      function rows(x0, x1, ys, z, gap) { ys.forEach(function (y, r) { for (var x = x0 + (r % 2) * 1.7; x < x1; x += gap) { var c = 2 + Math.floor(R.rand() * 2.6); for (var i = 0; i < c && x + i * 1.4 < x1; i++) R.box(x + i * 1.4, y, z, .7, .7, .85, 0, UNIT); } }); }
      rows(-65, -26, [25.2, 29.4, 34.2], WT - .5, 7.6); rows(-87.5, -72, [12, 18, 24.5, 31, 36], TOP - .5, 6.4); rows(-86, -47, [-13.5, -4], LOW - .5, 7.8);
      rows(21, 50, [25, 30.4, 35.4], TOP - .5, 7.2); rows(57, 95, [25.6, 30.4, 35], WT - .5, 6.8); [82.5, 88, 93.4].forEach(function (x, r) { for (var y = -13; y < 21; y += 7.4) for (var i = 0; i < 3; i++) R.box(x, y + i * 1.4 + r, WT - .5, .7, .7, .85, 0, UNIT); }); rows(38, 76, [-12.4, -5], LOW - .5, 8.6); rows(-40, 33, [12.6], WT - .5, 8.2);
    })();

    /* ================= the ground: courts, entry square with its lawn and white swing frames, the wavy white canopies, palms ================= */
    (function () {
      var PV = { color: '#9d958b', size: .9, y: .08, kerb: .1 }; R.paving([[-68.4, 2.4], [-44, 2.4], [-44, 19.5], [-68.4, 19.5]], PV); R.paving([[35.9, 0], [78.7, 0], [78.7, 21.4], [35.9, 21.4]], PV); R.paving([[-23.4, 17.5], [18, 17.5], [18, 40.6], [-23.4, 40.6]], PV); R.paving([[-93.6, 7], [S0, 7], [S0, V1], [-69.8, V1], [-69.8, 44], [-93.6, 44]], PV);
      R.grass([[-14, 24.5], [7.5, 24.5], [7.5, 37], [-14, 37]], [], .2, '#4c6a38'); [[21.6, .5], [22.9, .95]].forEach(function (q) { R.box(-4, q[0], .1, 17, 1.2, q[1] === .5 ? .95 : .5, 0, CONC); });
      // the frames lean on each other in pairs
      [[[5.5, 34.5], [2.6, 31.5]], [[5, 27.5], [1.2, 29.6]], [[-1, 34.8], [2.4, 32]], [[-6.5, 28], [-3, 30.4]], [[-8, 35], [-4.4, 32.2]]].forEach(function (q) { R.box(q[0][0], q[0][1], .1, .9, .9, .35, .4, CONC); R.member([q[0][0], q[0][1], .3], [q[1][0], q[1][1], 7.6], .42, .42, WHITE); });
      /* a canopy: a wavy white edge beam on each long side, thin white pipes between, slanted posts */
      function canopy(at, L, W, posts, a, ph) { var w = function (s) { return 3.55 + a * Math.sin(s * 1.25 + ph); }, N = Math.round(L * 2), i;
        [0, W].forEach(function (o) { R.surface(function (s, t) { var p = at(s * L, o); return [p[0], p[1], w(s * L) - .22 + t * .44]; }, 26, 1, WHITE, { both: true }); });
        for (i = 0; i <= N; i++) { var s = L * i / N, p = at(s, 0), q = at(s, W); R.member([p[0], p[1], w(s)], [q[0], q[1], w(s)], .14, .12, WHITE); }
        posts.forEach(function (q) { var b = at(q[0], q[1]), t = at(q[2], q[3]); R.member([b[0], b[1], 0], [t[0], t[1], w(q[2])], .2, .2, WHITE); }); }
      canopy(function (s, o) { return [S0 + 12.5 - s, V1 + .35 + o]; }, 17.5, 3.2, [[14.6, 1.6, 12.6, .4], [14.6, 1.6, 13.8, 2.8], [15, 1.6, 16.4, .6], [15, 1.6, 17, 2.8]], .32, .4);
      canopy(function (s, o) { return [S0 - .35 - o, V1 + 3.2 - s]; }, 9, 3.6, [[7, 1.8, 5.6, .5], [7, 1.8, 8.4, 3]], .28, 2);
      canopy(function (s, o) { return [N0 + 5 - s, 39.3 + o]; }, 13, 2.8, [[8, 1.4, 6.4, 2.4], [8.4, 1.4, 11, 2.2], [11.6, 1.4, 12.6, .4]], .32, 1);
      [[-72.7, 43.4], [-81, 43.4], [23.5, 43.2], [31.5, 43.2], [39.5, 43.2]].forEach(function (p) { R.palm(p[0], p[1], { h: 8.8, color: '#5a633f', k: .12 }); });
      [[-94, 36], [-94, 27], [-94.4, 18], [-59, 43], [-47, 43], [12, 21.5], [13, 25]].forEach(function (p) { R.tree(p[0], p[1], { h: 5.2, r: 1.9, color: '#5a6640', k: .08 }); });
      [[-89.8 - 1.5, 30, 3, 9], [-78, V1 + 1, 7, 3], [16, 30, 3, 8]].forEach(function (q) { R.glow(q[0], q[1], .25, q[2], q[3], 0, '#ffd49a', .22); });
    })();

    var res = R.finish();
    /* whole block, then a small ring over the middle of each part, so that no city box is left whatever its outline */
    res.masks = [[[-90.3, -21], [-44.5, -21], [-44.5, -32.6], [36.3, -32.6], [36.3, -17.6], [97.6, -17.6], [97.6, 39.6], [18, 39.6], [-23, 41], [-90.3, 41]], [[-12, -4], [4, -4], [4, 14], [-12, 14]], [[-85, -15], [-50, -15], [-50, 0], [-85, 0]], [[-85, 10], [-30, 22], [-30, 38], [-85, 38]], [[25, 23], [95, 23], [95, 38], [25, 38]], [[37, 1], [78, 1], [78, 20], [37, 20]]];
    if (/[?&]lmstats=(1|cap)\b/.test(location.search)) console.log('LMSTATS L-parc-haven tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
