/* Landmark: Centennial Hills Hospital, Las Vegas, 89149: the eight-floor tower of 2008 on its low base and the five-floor tower added in 2019 and 2020. Outside only. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w21.md (2026-12-23).
   - Photographs: a phone picture on Wikimedia Commons (uploaded 26 January 2023), two drone pictures of the finished building on the structural engineer's page, one picture of about 2020 on a wall maker's page. Four cameras fitted together by us to one another and to the outline of our own map (open map data); they agree to about half a meter.
   - The new tower is NOT in the map's outline: the photographs were followed.
   - Assumed, because no picture shows it: all north sides, the west and east ends of the low base and its heights in the north, the lower east side of the 2008 tower, the link between the towers.
   - The real land falls about 3.6 m from the hospital to the medical building; our map's land is nearly level there.
   Meters east (x) and north (y) of the week's zero point; height 0 = the hospital's ground floor. */
(function () {
'use strict';
VDMModels.define('L-centennial-hills-hospital', {
  name: 'Centennial Hills Hospital',
  category: 'Non-Tourism',
  lng: -115.285489, lat: 36.286915,
  clear: 0, rot: 0,
  note: 'From four photographs of about 2020 to 2023, fitted together by us and to the open map outline: good to about 0.5 m. The five-floor tower of 2020 is not in the outline; the photographs were followed. ' +
    'Assumed: the north sides, the ends of the low base, the lower east side of the 2008 tower and the link between the towers.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeed6', material: { stone: '#8b8375', glass: '#1f2a28', coat: .3, light: '#ffe6c4' } });
    var OX = 10, OY = 35, H = 0, G = -4.3, q;
    var P = R.L.paint, B = R.L.stoneBlock;
    function pt(x, y) { return [x - OX, y - OY]; }
    function ring(a) { return K.orient(a.map(function (e) { return pt(e[0], e[1]); }), true); }
    // sides of the house, square to the map: a place along the side in campus meters, n outward
    function side(p, s, n) { return { p: p, s: s, n: n }; }
    function N(y) { return side(function (t, n) { return pt(t, y + (n || 0)); }, -1, [0, 1, 0]); }
    function S(y) { return side(function (t, n) { return pt(t, y - (n || 0)); }, 1, [0, -1, 0]); }
    function W(x) { return side(function (t, n) { return pt(x - (n || 0), t); }, -1, [-1, 0, 0]); }
    function E(x) { return side(function (t, n) { return pt(x + (n || 0), t); }, 1, [1, 0, 0]); }
    function strip(p, z0, z1, l) { R.walls(p, z0 + H, z1 + H, l, 0, 0, true); }
    function on(f, a, b, z0, z1, n, l) { if ((b - a) * f.s < 0) { var t = a; a = b; b = t; } strip([f.p(a, n), f.p(b, n)], z0, z1, l); }
    function cap(r, z, l, down) { if (down) R.cap(r, [], z + H, l, true); else R.asRoof(function () { R.cap(r, [], z + H, l); }); }
    // a wall ring with a thin metal edge and the roof a little lower behind it
    function block(r, z0, z, d, l, ed, rf) { r = ring(r); var i = K.offset(r, .35); R.walls(r, z0 + H, z + H, l, 0); if (d) { R.asRoof(function () { R.band(r, i, z + H, z + H, ed || EDGE); R.cap(i, [], z - d + H, rf || ROOF); }); R.walls(i.slice().reverse(), z - d + H, z + H, l, 0); } else cap(r, z, rf || ed || ROOF); }
    // a solid shelf standing out from a side, n0 to n1
    function ledge(f, a, b, z0, z1, n0, n1, l, tp) { if ((b - a) * f.s < 0) { var t = a; a = b; b = t; } on(f, a, b, z0, z1, n1, l); strip([f.p(a, n0), f.p(a, n1)], z0, z1, l); strip([f.p(b, n1), f.p(b, n0)], z0, z1, l); var r = K.orient([f.p(a, n0), f.p(a, n1), f.p(b, n1), f.p(b, n0)], true); cap(r, z1, tp || l); cap(r, z0, l, true); }
    // a window: glass, a frame round it, uprights at us and rails at zs
    function win(f, a, b, z0, z1, us, zs, g, fr) { var lo = Math.min(a, b), hi = Math.max(a, b); fr = fr || FRAME; on(f, lo, hi, z0, z1, .07, g || GLASS); (zs || []).concat([z0, z1]).forEach(function (z) { on(f, lo, hi, z - .05, z + .05, .15, fr); }); (us || []).concat([lo, hi]).forEach(function (u) { on(f, u - .05, u + .05, z0, z1, .16, fr); }); }
    function seq(a, b, n) { var o = [], k; for (k = 1; k < n; k++) o.push(a + (b - a) * k / n); return o; }
    // raised names as plain bars, in a grid one letter high; the whole name is set to a given length
    var GL = { C: [.86, [0, .14, .22, .86], [.1, 0, .74, .17], [.1, .83, .74, 1], [.54, .68, .76, .9]], H: [.94, [0, 0, .22, 1], [.6, 0, .82, 1], [.2, .42, .62, .58]], e: [.72, [0, .1, .19, .6], [.1, 0, .6, .13], [.1, .57, .5, .7], [.42, .36, .62, .62], [.12, .29, .62, .41]], n: [.76, [0, 0, .19, .7], [.15, .56, .55, .7], [.45, 0, .64, .6]], t: [.5, [.1, .06, .29, .9], [0, .56, .44, .7], [.16, 0, .44, .14]], i: [.33, [0, 0, .19, .7], [0, .8, .19, 1]], a: [.7, [.1, .57, .5, .7], [.4, 0, .59, .62], [0, .08, .18, .36], [.1, 0, .45, .13], [.1, .3, .45, .42]], l: [.32, [0, 0, .19, 1]], s: [.6, [.02, 0, .44, .14], [.32, .08, .5, .36], [.08, .28, .42, .42], [.02, .36, .2, .62], [.08, .57, .48, .7]], o: [.74, [0, .1, .19, .6], [.43, .1, .62, .6], [.1, 0, .52, .13], [.1, .57, .52, .7]], p: [.74, [0, -.28, .19, .7], [.43, .1, .62, .6], [.1, 0, .52, .13], [.1, .57, .52, .7]] };
    function word(f, t, a, b, z, h, n, l) { var w = 0, k, x = a; t.split('').forEach(function (c) { w += c === ' ' ? .36 : GL[c][0]; }); k = (b - a) / w; t.split('').forEach(function (c) { if (c === ' ') { x += .36 * k; return; } GL[c].slice(1).forEach(function (e) { on(f, x + e[0] * k, x + e[2] * k, z + e[1] * h, z + e[3] * h, n, l); }); x += GL[c][0] * k; }); }
    var RED = P('#57403a', .02), REDJ = P('#3d2c27', .01), REDL = P('#6d5851', .01), CRM = B('#8d8474'), CJ = P('#6d6659', .01), PAN = B('#918672'), PJ = P('#776d5b', .01), TAN = P('#625849', .02), LEDG = P('#7a7163', .01), UND = P('#4c463d', .01),
      EDGE = P('#7c776c', .02), REDE = P('#41302b', .02), ROOF = P('#7d7a70', .01), GLASS = P('#1f2f2c', .03), GLB = P('#1a2322', .03), FRAME = P('#8b8a82', .01), DK = P('#191b1b', .01), WHT = P('#b9b6ac', .02), BEI = P('#6e685b', .01), LIT = P('#9c8f78', .3, '#ffe6c4'), SCR = P('#8f9490', .02), SHF = P('#978c78', .02);
    var NM = 'Centennial Hills Hospital';

    /* ================= the low base: outline as on our map; its south front, parapets and roof height as in the photographs ================= */
    block([[-90, 16.3], [-5.1, 16.3], [-5.1, 60], [1.8, 60], [1.8, 95], [-.3, 95], [-.3, 99.8], [-90, 99.8]], G, 8.95, .75, CRM);
    block([[21.5, 14.4], [56.7, 14.4], [56.7, 23], [82.2, 23], [82.2, 97], [65.3, 97], [65.3, 104.6], [23.9, 104.6], [23.9, 95], [21.5, 95]], G, 7.4, .6, CRM);
    block([[1.8, 92.8], [23.9, 92.8], [23.9, 95], [16.1, 95], [16.1, 98.4], [4.6, 98.4], [4.6, 95], [1.8, 95]], G, 7.4, .5, CRM);
    block([[-90, -.5], [-41.5, -.5], [-41.5, 6.5], [1.5, 6.5], [1.5, 16.3], [-90, 16.3]], G, 6.9, 1.1, CRM);
    block([[-103.7, 12.5], [-90, 12.5], [-90, 27.1], [-103.7, 27.1]], G, 4.6, .4, CRM);
    var bs = S(6.5), bw = S(-.5), mp = S(16.3);
    ledge(bs, -41.5, 1.5, 3.25, 3.55, 0, .5, LEDG); ledge(bw, -90, -41.5, 3.25, 3.55, 0, .5, LEDG); on(mp, -90, -5.1, 5.85, 6.15, .06, UND);
    // the entrance glass under the ledge, partly lit
    on(bs, -36, -7.5, G, 3.1, .06, GLB); [-34, -30.5, -27, -23.5, -20, -16.5, -13, -9.5].forEach(function (x) { on(bs, x - .05, x + .05, 0, 3.1, .12, FRAME); }); on(bs, -36, -7.5, 2.25, 2.33, .11, FRAME); on(bs, -30.4, -27.1, .1, 2.2, .09, LIT); on(bs, -12.9, -9.6, .1, 2.2, .09, LIT);
    // joints of the plain walls
    [[bs, -7, 1.5], [bw, -90, -41.5]].forEach(function (a) { on(a[0], a[1], a[2], 5.2, 5.25, .03, CJ); }); on(E(82.2), 23, 97, 3.6, 3.65, .03, CJ); on(W(-90), 27.1, 99.8, 4.2, 4.25, .03, CJ); on(N(99.8), -90, -.3, 4.2, 4.25, .03, CJ);
    // on the roof: the long white screen and the beige machines
    strip([pt(-86, 36), pt(-20, 36)], 8.2, 10.85, SCR); strip([pt(-20, 36.06), pt(-86, 36.06)], 8.2, 10.85, SCR); [9, 10.3].forEach(function (z) { on(S(35.98), -86, -20, z, z + .1, 0, P('#4f534f', .01)); }); for (q = 0; q < 23; q++) on(S(35.97), -86 + q * 3 - .05, -85.9 + q * 3, 8.2, 10.8, 0, P('#4f534f', .01));
    [[-37.6, 19, -33.8, 28, 10.9], [-49, 18, -42.5, 25, 10.2], [-31.5, 20, -28.5, 23, 9.6], [-62, 20, -56, 29, 10.8]].forEach(function (a) { block([[a[0], a[1]], [a[2], a[1]], [a[2], a[3]], [a[0], a[3]]], 8.2, a[4], 0, BEI, BEI); });
    block([[-27, 27.5], [-19.5, 27.5], [-19.5, 28.6], [-27, 28.6]], 8.7, 9.6, 0, WHT, WHT);

    /* the entrance porch in the south: a flat roof on tall square columns that stand up above it */
    var c0 = [[-49.2, -29.7], [-22.5, -29.7], [-22.5, -7.6], [-49.2, -7.6]], cr = ring(c0), ci = K.offset(cr, .5); R.walls(cr, 4.9, 7.25, CRM, 0); cap(cr, 4.9, UND, true); R.asRoof(function () { R.band(cr, ci, 7.25, 7.25, EDGE); R.cap(ci, [], 6.7, ROOF); }); R.walls(ci.slice().reverse(), 6.7, 7.25, CRM, 0);
    block([[-41, -7.6], [-29, -7.6], [-29, 6.5], [-41, 6.5]], 4.9, 6.5, 0, CRM, ROOF); cap(ring([[-41, -7.6], [-29, -7.6], [-29, 6.5], [-41, 6.5]]), 4.88, UND, true);
    [-48.8, -40.1, -31.8, -23.2].forEach(function (x) { [-29.1, -8.6].forEach(function (y) { block([[x - .95, y - .95], [x + .95, y - .95], [x + .95, y + .95], [x - .95, y + .95]], G, 8, 0, CRM, EDGE); }); });

    /* ================= the tower of 2008, eight floors, north to south ================= */
    var FL = [31.7, 27.45, 23.15, 18.95, 14.75, 10.55], RT = 41.3;
    block([[1.8, 7.4], [21.5, 7.4], [21.5, 59.7], [1.8, 59.7]], G, RT, 1.4, RED, REDE); block([[1.8, 59.7], [21.5, 59.7], [21.5, 92.8], [1.8, 92.8]], 6, RT - .45, 1.2, RED, REDE);
    var oS = S(7.4), oW = W(1.8), oE = E(21.5);
    [35.7].concat(FL).forEach(function (z) { on(oS, 1.8, 21.5, z - .04, z + .04, .03, REDJ); on(oW, 7.4, 16.3, z - .04, z + .04, .03, REDJ); on(oE, 14.6, 59.2, z - .04, z + .04, .03, REDJ); });
    // the light bay on the west with its shelves and seven rows of nine windows
    block([[-5.1, 16.3], [1.8, 16.3], [1.8, 59.3], [-5.1, 59.3]], 5.6, 37.2, .6, CRM); var bW = W(-5.1), bS = S(16.3);
    [36.2].concat(FL).forEach(function (z, i) { var h = i ? .32 : .45; ledge(bW, 16, 59.3, z, z + h, 0, .4, LEDG); ledge(bS, -5.5, 1.8, z, z + h, 0, .4, LEDG); });
    [35.7].concat(FL).forEach(function (z) { [1.35, 2.85].forEach(function (d) { on(bS, -5.1, 1.8, z - d - .025, z - d + .025, .03, CJ); }); });
    for (var r1 = 0; r1 < 7; r1++) { var zt = 34.1 - r1 * 4.23; on(bW, 58.95, 21, zt - 1.62, zt + .1, .03, TAN); for (q = 0; q < 9; q++) { var y0 = 21.61 + q * 4.35; on(bW, y0, y0 + 2.6, zt - 1.48, zt, .07, GLASS); on(bW, y0 + 1.27, y0 + 1.35, zt - 1.48, zt, .11, FRAME); on(bW, y0 - .1, y0 + 2.7, zt - 1.75, zt - 1.6, .16, CRM); } }
    // the tan upright with one window a floor, and the white north part with eight narrow windows a floor
    block([[-6.2, 59.3], [1.8, 59.3], [1.8, 62.8], [-6.2, 62.8]], 5.6, 36.7, .5, TAN); block([[-7.1, 62.8], [1.8, 62.8], [1.8, 94.4], [-7.1, 94.4]], 5.6, 36.5, .5, CRM); var wp = W(-6.2), wn = W(-7.1);
    for (r1 = 0; r1 < 7; r1++) { zt = 33.65 - r1 * 4.2; on(wp, 60.4, 61.7, zt - 1.45, zt, .06, GLASS); for (q = 0; q < 8; q++) { y0 = 63.6 + q * 3.86; on(wn, y0, y0 + 1.45, zt - 1.4, zt, .06, GLASS); on(wn, y0 - .1, y0 + 1.55, zt - 1.75, zt - 1.6, .12, UND); } on(wn, 62.8, 94.4, zt + 1.05, zt + 1.1, .03, CJ); }
    // south end: a narrow light strip and the wide glass corner that wraps to the east, each floor glass over light panel, a shelf on top
    function lights(f, a, b, us) { on(f, a, b, 11, 35.1, .1, CRM); for (var k = 0; k < 6; k++) { var z = 34.1 - k * 4.23; on(f, a, b, z - 2.5, z, .14, GLASS); on(f, a, b, z - 1.35, z - 1.27, .2, FRAME); } us.forEach(function (u) { on(f, u - .05, u + .05, 11, 35.1, .19, FRAME); }); }
    lights(oS, 8.65, 10.87, [8.7, 10.82]); lights(oS, 12.9, 21.6, seq(12.9, 21.6, 9).concat([12.95])); lights(oE, 7.3, 14.6, seq(7.3, 14.6, 8).concat([14.55])); ledge(oS, 8.4, 11.1, 35.1, 35.45, 0, .5, LEDG); ledge(oS, 12.6, 22.2, 35.1, 35.5, 0, .7, LEDG); ledge(oE, 6.7, 14.9, 35.1, 35.5, 0, .7, LEDG);
    // east side: ten windows a floor in the red wall, then the white part in the north. The two upper rows are in a photograph, the rows below are assumed to repeat
    block([[21.5, 59.4], [25, 59.4], [25, 94.4], [1.8, 94.4], [1.8, 92.8], [21.5, 92.8]], 6, 37.1, .5, CRM); var eB = E(25);
    for (r1 = 0; r1 < 6; r1++) { zt = 34.1 - r1 * 4.23; for (q = 0; q < 10; q++) { y0 = 18.2 + q * 4.2; on(oE, y0, y0 + 1.45, zt - 1.6, zt, .06, GLASS); on(oE, y0 - .1, y0 + 1.55, zt - 1.85, zt - 1.68, .12, CRM); } for (q = 0; q < 8; q++) { y0 = 60.8 + q * 4.08; on(eB, y0, y0 + 1.4, zt - 1.5, zt, .06, GLASS); on(eB, y0 - .1, y0 + 1.5, zt - 1.75, zt - 1.58, .12, UND); } on(S(59.4), 22.6, 24, zt - 1.5, zt, .06, GLASS); on(eB, 59.4, 94.4, zt + 1.1, zt + 1.15, .03, CJ); }
    word(oW, NM, 49, 17.9, 38.3, 2.15, .12, WHT); word(oE, NM, 18.2, 49.4, 36.8, 2.15, .12, WHT);

    /* ================= the tower added in 2019 and 2020, five floors, east to west: a red frame round a light field with four rows of windows ================= */
    var NT = 27.35, X1 = 108.5, YS = -22.8, YN = -6.2, SO = 4.2;
    // red shell: parapet band, ends, band below, all standing 0.7 m in front of the light field
    var sh = ring([[0, YS], [X1, YS], [X1, YN], [0, YN]]), si = K.offset(sh, .5);
    on(W(0), YS, YN, SO, NT, 0, RED); on(E(X1), YS, YN, SO, NT, 0, RED); on(N(YN), 0, X1, G, NT, 0, PAN); R.asRoof(function () { R.band(sh, si, NT, NT, REDE); R.cap(si, [], NT - .9, ROOF); }); R.walls(si.slice().reverse(), NT - .9, NT, PAN, 0);
    var nS = S(YS), nF = S(YS + .7), FW = 1.33, FE = 107.2, F0 = 6.87, F1 = 25.3;
    on(nS, 0, X1, F1, NT, 0, RED); on(nS, 0, X1, SO, F0, 0, RED); on(nS, 0, FW, F0, F1, 0, RED); on(nS, FE, X1, F0, F1, 0, RED); on(nF, FW, FE, F0, F1, 0, PAN);
    var a0 = [[FW, YS], [FE, YS], [FE, YS + .7], [FW, YS + .7]]; cap(ring(a0), F0, PAN); cap(ring(a0), F1, REDJ, true); on(E(FW), YS, YS + .7, F0, F1, 0, RED); on(W(FE), YS, YS + .7, F0, F1, 0, RED); cap(sh, SO, REDJ, true);
    [21.3, 17.1, 12.95, 8.25].forEach(function (z, i) { for (q = 0; q < 22; q++) { var x = 1.38 + q * 4.89; on(nF, x, x + 2.9, z - 1.35, z, .04, GLASS); } ledge(nF, FW, FE, z + .08, z + .18, .02, .5, SHF); on(nF, FW, FE, z - 1.47, z - 1.39, .05, FRAME); if (i < 3) [2, 2.9].forEach(function (d) { on(nF, FW, FE, z - d - .02, z - d + .02, .03, PJ); }); }); on(nF, FW, FE, 23.2, 23.24, .03, PJ);
    // thin light joints of the red panels
    var nW = W(0), nE = E(X1); [23, 18.9, 14.6, 10.45, 5.6].forEach(function (z, i) { [nW, nE].forEach(function (f) { on(f, YS, YN, z - .035, z + .035, .03, i < 4 ? REDL : REDJ); }); }); on(nS, 0, X1, 5.57, 5.63, .03, REDJ); for (q = 1; q < 12; q++) on(nS, q * 9.05 - .03, q * 9.05 + .03, F1, NT - .1, .03, REDL); [-18.5].forEach(function (y) { on(nW, y - .03, y + .03, SO, NT - .1, .035, REDL); on(nE, y - .03, y + .03, SO, NT - .1, .035, REDL); });
    // the tall glass strips of the two ends
    win(nW, -13.76, -12.36, 6.8, 25.7, [-13.35], [], GLB, FRAME); win(nE, -13.8, -10.2, 6.95, 25.5, [-12.6, -11.4], [], GLB, FRAME); [23.3, 22.3, 19.2, 18.2, 15, 14, 10.9, 9.9].forEach(function (z) { on(nE, -13.8, -10.2, z - .05, z + .05, .15, FRAME); on(nW, -13.76, -12.36, z + .15, z + .25, .15, FRAME); });
    // the glass ground floor, a little set back, between light columns; the red comes down to the ground at both ends
    var gS = S(YS + .6), gW = W(.5), gE = E(X1 - .5); on(gS, .5, X1 - .5, G, SO, 0, GLB); on(gW, YS + .6, -12.35, G, SO, 0, GLB); on(gE, YS + .6, -10.2, G, SO, 0, GLB);
    [[nW, -12.35], [nE, -10.2]].forEach(function (a) { on(a[0], a[1], YN, G, SO, 0, RED); }); strip([pt(0, -12.35), pt(.5, -12.35)], G, SO, RED); strip([pt(X1 - .5, -10.2), pt(X1, -10.2)], G, SO, RED); on(nW, -7.8, -6.8, 0, 2.2, .05, REDJ);
    [.35, 3.15].forEach(function (z) { on(gS, .5, X1 - .5, z - .06, z + .06, .08, FRAME); on(gW, YS + .6, -12.35, z - .06, z + .06, .08, FRAME); on(gE, YS + .6, -10.2, z - .06, z + .06, .08, FRAME); });
    for (q = 0; q < 68; q++) on(gS, .5 + q * 1.605 - .04, .5 + q * 1.605 + .04, 0, SO, .07, FRAME); seq(YS + .6, -12.35, 7).forEach(function (y) { on(gW, y - .04, y + .04, 0, SO, .07, FRAME); }); seq(YS + .6, -10.2, 8).forEach(function (y) { on(gE, y - .04, y + .04, 0, SO, .07, FRAME); });
    [9.5, 19.1, 28.6, 39.1, 49.6, 60.1, 69.9, 79.6, 89.2, 98.7].forEach(function (x) { on(gS, x - .65, x + .65, G, SO, .3, PAN); strip([pt(x - .65, YS + .6), pt(x - .65, YS + .3)], G, SO, PAN); strip([pt(x + .65, YS + .3), pt(x + .65, YS + .6)], G, SO, PAN); });
    word(nS, NM, .9, 20.2, 25.75, 1.3, .1, WHT);
    // the plain stair house at the north-east corner, and the link to the older tower (its place is assumed)
    block([[103, YN - 1], [112.2, YN - 1], [112.2, 3.6], [103, 3.6]], G, 27.5, .5, PAN); [22.3, 14.6, 6.6].forEach(function (z) { on(E(112.2), YN - 1, 3.6, z - .025, z + .025, .03, PJ); on(S(YN - 1), X1, 112.2, z - .025, z + .025, .03, PJ); });
    block([[13.2, YN], [21.2, YN], [21.2, 7.4], [13.2, 7.4]], G, 26, .5, PAN); [23, 18.9, 14.6, 10.45, 5.6].forEach(function (z) { on(N(YN), 0, 103, z - .025, z + .025, .03, PJ); });

    var r = R.finish();
    r.masks = [ring([[-90, -.5], [-41.5, -.5], [-41.5, 6.5], [1.8, 6.5], [1.8, 7.4], [21.5, 7.4], [21.5, 14.4], [56.7, 14.4], [56.7, 23], [82.2, 23], [82.2, 97], [65.3, 97], [65.3, 104.6], [23.9, 104.6], [23.9, 95], [16.1, 95], [16.1, 98.4], [4.6, 98.4], [4.6, 95], [-.3, 95], [-.3, 99.8], [-90, 99.8], [-90, 27.1], [-103.7, 27.1], [-103.7, 12.5], [-90, 12.5]])];
    // one of the map's own trees stands in the south-east wall of the low base
    r.plants = [ring([[74.2, 22.7], [76.2, 22.7], [76.2, 24.7], [74.2, 24.7]])];
    return r;
  }
});
})();
