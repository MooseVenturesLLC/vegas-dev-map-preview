/* Landmark: Centennial Hills Medical Plaza, the four-floor medical building in front of Centennial Hills Hospital, Las Vegas, 89149. Outside only. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w21.md (2026-12-23).
   - East and south sides, porch, roof and yard: a drone picture on the hospital's structural engineer's page, taken after the hospital's new tower was finished in November 2020. The name stands on the porch in it. West side: a second drone picture on the same page. The north link: also a picture of about 2020 on a wall maker's page.
   - Cameras fitted by us to the outline of our own map (open map data) and to one another: about half a meter; the upper west side about 3 m off the outline, the outline was kept.
   - Assumed: the north side, the south end of the west side, the back of the red screen on the roof, the foot of the building behind trees.
   - The real land is about 3.6 m lower here than at the hospital; on our map it is nearly level, so the link to the hospital is drawn 1.4 m lower than it is. The name on the porch is left off: too small for the map.
   Meters east (x) and north (y) of the week's zero point; height 0 = the ground at the porch. */
(function () {
'use strict';
VDMModels.define('L-centennial-hills-medical-plaza', {
  name: 'Centennial Hills Medical Plaza',
  category: 'Non-Tourism',
  lng: -115.285211, lat: 36.285897,
  clear: 0, rot: 0,
  note: 'From two drone photographs taken after November 2020 and one of about 2020, fitted by us to the open map outline: good to about 0.5 m, the upper west side to about 3 m. ' +
    'Assumed: the north side, the south end of the west side, the back of the red roof screen. The link to the hospital is drawn 1.4 m lower than it is, because the land on our map is nearly level.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeed6', material: { stone: '#8d887d', glass: '#1f2a28', coat: .3, light: '#ffe6c4' } });
    var OX = 35, OY = -78, H = 0, G = -4.3, q, k;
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
    var RED = P('#57403a', .02), REDJ = P('#3d2c27', .01), WHI = B('#8f8a7e'), WJ = P('#6f6a60', .01), GRY = B('#7e7c74'), LEDG = P('#96907f', .01), UND = P('#4c4a44', .01), EDGE = P('#7c786e', .02), REDE = P('#41302b', .02), ROOF = P('#7f7c72', .01),
      GLASS = P('#22332f', .03), GLB = P('#1a2322', .03), FRAME = P('#7f7d75', .01), DK = P('#23221f', .01), MAC = P('#6d706e', .02), LIT = P('#9c8f78', .3, '#ffe6c4');
    var TOP = 18.35, Zs = [15.65, 11.45, 7.25, 2.6];
    // a window with its sill
    function pane(f, a, b, z0, z1, l) { on(f, a, b, z0, z1, .06, l || GLASS); on(f, a - .1, b + .1, z0 - .25, z0 - .1, .14, l === LIT ? FRAME : f.sill || LEDG); }
    function rows(f, a, b, zs, h) { zs.forEach(function (z) { pane(f, a, b, z - h, z); }); }
    function lines(f, a, b, zs, l) { zs.forEach(function (z) { on(f, a, b, z - .035, z + .035, .03, l); }); }

    /* ================= the body, four floors, on the map's outline ================= */
    block([[16.1, -44], [16.1, -47.5], [12, -47.5], [12, -70.2], [11, -70.2], [11, -117.8], [38.5, -117.8], [38.5, -70.5], [53.3, -70.5], [53.3, -44]], G, TOP, .8, WHI);
    // west: the flat dark red wall with nine windows a floor
    var wr = W(11.2), wg = W(11), nr = N(-47.2); block([[11.2, -70.6], [16.5, -70.6], [16.5, -47.2], [11.2, -47.2]], G, 18.75, 1, RED, REDE); wr.sill = RED;
    for (q = 0; q < 9; q++) rows(wr, -49.54 - q * 2.6, -48.15 - q * 2.6, [15.95, 11.75, 7.5, 2.9], 1.45); lines(wr, -70.6, -47.2, [17.6, 13.45, 9.2, 5.55, 4.75], REDJ); lines(nr, 11.2, 16.5, [17.6, 13.45, 9.2, 5.55, 4.75], REDJ);
    // the gray bay with one large window a floor, then the gray wall with a shelf at every floor
    block([[9.6, -74.5], [11.4, -74.5], [11.4, -70.9], [9.6, -70.9]], G, 18.3, 0, GRY, EDGE); var wb = W(9.6); [16.1, 11.7, 7.7].forEach(function (z) { win(wb, -73.75, -71.65, z - 2.35, z, [-72.7], [z - 1.4]); }); win(wb, -73.75, -71.65, .1, 3, [-72.7], []); lines(wb, -74.5, -70.9, [13.6, 9.3, 5.2], UND); on(wb, -74.5, -74.25, G, 18.3, .04, LEDG);
    on(wg, -117.8, -74.5, G, 17.3, .04, GRY); for (q = 0; q < 16; q++) rows(wg, -75.7 - q * 2.67, -74.31 - q * 2.67, [16, 11.8, 7.55, 2.9], 1.4); [17.25, 13.1, 8.9, 4.7].forEach(function (z) { ledge(wg, -117.8, -74.5, z, z + .32, 0, .4, LEDG); });
    // south: the plain west part, the red stair that stands out, the white part with three windows a floor
    var s = S(-117.8); for (q = 0; q < 3; q++) rows(s, 32.6 + q * 1.95, 33.7 + q * 1.95, Zs, 1.4); lines(s, 11, 38.5, [17.2, 13.75, 9.55, 5.2, 4.45], WJ);
    block([[19, -120.9], [29.6, -120.9], [29.6, -117.3], [19, -117.3]], G, 21.5, .3, RED, REDE); [S(-120.9), E(29.6), W(19)].forEach(function (f, i) { lines(f, i ? -120.9 : 19, i ? -117.8 : 29.6, [17.2, 13, 8.6, 5.2, 4.6], REDJ); });
    // the red screen that runs north from it over the roof, on short posts
    block([[29.2, -117.3], [29.6, -117.3], [29.6, -101.5], [29.2, -101.5]], 18.5, 21.5, 0, RED, REDE); for (q = 0; q < 6; q++) on(E(29.45), -116.6 + q * 2.95, -116.4 + q * 2.95, 17.5, 18.6, 0, DK);
    // east: ten windows a floor in the white wall, the red part with five, the gray part with bands of glass
    var e = E(38.5); for (q = 0; q < 10; q++) rows(e, -116.53 + q * 2.565, -115.2 + q * 2.565, Zs, 1.4); lines(e, -117.8, -92, [17.2, 13.75, 9.55, 5.2, 4.45], WJ);
    block([[36, -92], [39.1, -92], [39.1, -78.8], [36, -78.8]], G, 19.85, 1, RED, REDE); var er = E(39.1); er.sill = RED; for (q = 0; q < 5; q++) rows(er, -90.72 + q * 2.575, -89.4 + q * 2.575, Zs, 1.45); lines(er, -92, -78.8, [17.2, 13.7, 9.5, 5.2, 4.45], REDJ); on(S(-92), 38.5, 39.1, G, 19.8, .02, RED);
    [15.5, 11.2, 7.1].forEach(function (z) { win(e, -78.6, -71, z - 2.2, z, seq(-78.6, -71, 7), [z - .85]); }); win(e, -78.6, -76.3, .1, 3, [-77.4], [2.3], LIT);
    // the white block that stands out, shelves between its floors, and the blank red part
    var bs = S(-70.5), be = E(53.3), rr = E(56.7);
    [39.6, 42.2, 44.9, 47.5, 50.2].forEach(function (x) { rows(bs, x, x + 1.35, Zs, 1.4); }); [-69.68, -67.1, -64.52].forEach(function (y) { rows(be, y, y + 1.3, Zs, 1.4); }); [17, 12.6, 8.45, 4.1].forEach(function (z) { ledge(bs, 38.5, 53.6, z, z + .3, 0, .35, LEDG); ledge(be, -70.8, -62.4, z, z + .3, 0, .35, LEDG); });
    block([[52.5, -62.4], [56.7, -62.4], [56.7, -53.3], [52.5, -53.3]], G, 18.4, .5, RED, REDE); [rr, S(-62.4), N(-53.3)].forEach(function (f, i) { lines(f, i ? 53.3 : -62.4, i ? 56.7 : -53.3, [17.2, 13.2, 9, 5.2, 4.45], REDJ); });
    [-49.28, -46.75].forEach(function (y) { rows(be, y, y + 1.35, Zs.slice(0, 3), 1.4); }); lines(be, -53.3, -44, [17.2, 13.5, 9.3, 5.2], WJ); lines(N(-44), 16.1, 53.3, [17.2, 13.5, 9.3, 5.2], WJ);
    // machines on the roof, where the picture shows them
    [[36.8, -99.2, 2.2, 1.6], [43, -70, 2, 1.4], [38, -65.9, 2.6, 1.8], [36.5, -61.2, 3, 2], [46, -60.7, 1.8, 1.4], [47, -56.2, 1, 1], [20, -80, 3.4, 2], [20.5, -88, 3.4, 2]].forEach(function (m) { block([[m[0] - m[2] / 2, m[1] - m[3] / 2], [m[0] + m[2] / 2, m[1] - m[3] / 2], [m[0] + m[2] / 2, m[1] + m[3] / 2], [m[0] - m[2] / 2, m[1] + m[3] / 2]], 17.4, 18.9, 0, MAC, MAC); });

    /* ================= the entrance porch on the east: a flat roof with deep white beams between square columns ================= */
    var pr = ring([[38.6, -95.2], [56.8, -95.2], [56.8, -76.4], [38.6, -76.4]]), pi = K.offset(pr, .4); R.walls(pr, 4.45, 6.95, WHI, 0); cap(pr, 4.45, DK, true); R.asRoof(function () { R.band(pr, pi, 6.95, 6.95, EDGE); R.cap(pi, [], 6.3, ROOF); }); R.walls(pi.slice().reverse(), 6.3, 6.95, WHI, 0);
    [[40.2, -94.1], [48.2, -94.1], [55.9, -94.1], [55.9, -77.5], [48.2, -77.5]].forEach(function (c) { block([[c[0] - 1.25, c[1] - 1.35], [c[0] + 1.25, c[1] - 1.35], [c[0] + 1.25, c[1] + 1.35], [c[0] - 1.25, c[1] + 1.35]], G, 7.4, 0, WHI, EDGE); });
    var pe = E(56.8); ledge(pe, -92.5, -78.7, 4.6, 6.6, 0, .55, WHI, EDGE); on(pe, -92.5, -78.7, 4.45, 4.62, .3, UND);
    block([[38.5, -76.4], [49.9, -76.4], [49.9, -70.5], [38.5, -70.5]], G, 4.4, .3, WHI);

    /* ================= the link that runs north to the hospital, the small red house on it, the walled yard beside it ================= */
    block([[45.5, -44], [52.6, -44], [52.6, -22.9], [45.5, -22.9]], G, 8.3, .5, WHI); var lk = E(52.6); [[-42.63, -41.42], [-40.66, -37.96], [-37.66, -35.01], [-34.73, -32.04], [-31.33, -30.03]].forEach(function (a, i) { on(lk, a[0], a[1], i ? 5.2 : 4.6, 5.9, .06, GLASS); on(lk, a[0], a[1], i ? 5.05 : 4.45, i ? 5.15 : 4.55, .12, LEDG); }); lines(lk, -44, -29, [7.2], WJ);
    block([[52, -29], [57.2, -29], [57.2, -25.4], [52, -25.4]], G, 8.75, .3, RED, REDE);
    var yd = ring([[56, -43], [65.5, -43], [65.5, -30.1], [56, -30.1]]), yi = K.offset(yd, .35); R.walls(yd, G, 7.05, WHI, 0); R.asRoof(function () { R.band(yd, yi, 7.05, 7.05, EDGE); }); R.walls(yi.slice().reverse(), 5.3, 7.05, WHI, 0); cap(yi, 5.3, DK);

    var r = R.finish();
    r.masks = [ring([[16.1, -44], [16.1, -47.2], [11.2, -47.2], [11, -117.8], [19, -117.8], [19, -120.9], [29.6, -120.9], [29.6, -117.8], [38.5, -117.8], [38.5, -92], [39.1, -92], [39.1, -76.4], [49.9, -76.4], [49.9, -70.5], [53.3, -70.5], [53.3, -62.4], [56.7, -62.4], [56.7, -53.3], [53.3, -53.3], [53.3, -44]])];
    // the map's own trees that would stand in the link
    r.plants = [[44.6, -31.3], [48.9, -40.7]].map(function (p) { return ring([[p[0] - 1, p[1] - 1], [p[0] + 1, p[1] - 1], [p[0] + 1, p[1] + 1], [p[0] - 1, p[1] + 1]]); });
    return r;
  }
});
})();
