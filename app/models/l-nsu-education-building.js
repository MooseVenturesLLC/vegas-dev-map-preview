/* Landmark: the Education Building (building D, number 400) of Nevada State University, Henderson, 89002, finished in 2021. Outside only. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w20.md (2026-12-23).
   - North, east and south-east: pictures of 2021 on the project's page in a building magazine and two pictures on the university's own site. Steps of the walls and the columns: the university's floor plans of 1 February 2024.
   - Cameras fitted by us to those plans and to the outline of our own map (open map data).
   - The real west half stands a floor higher, on a bank; our map's land is nearly level there, so its walls are carried down to the land in plain block.
   - Assumed: the exact places of the windows of the south classrooms, the west end's notch, the roof surface. Left out: the playground with its fence and sails, the garden walls.
   Campus meters east (x) and north (y) of the week's zero point; height 0 = the lower floor. */
(function () {
'use strict';
VDMModels.define('L-nsu-education-building', {
  name: 'School of Education Building, Nevada State University',
  category: 'Non-Tourism',
  lng: -114.936199, lat: 35.982258,
  clear: 0, rot: 0,
  note: 'From pictures of 2021 in a building magazine and pictures on the university\'s own site, fitted by us to the university\'s floor plans of 1 February 2024: good to about 0.5 m. ' +
    'The west half really stands on a bank one floor higher; our land is level there, so its walls run down in plain block. Assumed: the places of the south classroom windows, the west notch, the roof surface. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeed6', material: { stone: '#7c7568', glass: '#20282d', coat: .3, light: '#ffe6c4' } });
    var OX = 90, OY = -38, H = -.3, G = -3.4, q;
    var P = R.L.paint, B = R.L.stoneBlock;
    function pt(x, y) { return [x - OX, y - OY]; }
    function ring(a) { return K.orient(a.map(function (e) { return pt(e[0], e[1]); }), true); }
    // sides of the house, square to the map: a place along the side in campus meters, n outward
    function side(p, s, n) { return { p: p, s: s, n: n }; }
    function N(y) { return side(function (t, n) { return pt(t, y + (n || 0)); }, -1, [0, 1, 0]); }
    function S(y) { return side(function (t, n) { return pt(t, y - (n || 0)); }, 1, [0, -1, 0]); }
    function W(x) { return side(function (t, n) { return pt(x - (n || 0), t); }, -1, [-1, 0, 0]); }
    function E(x) { return side(function (t, n) { return pt(x + (n || 0), t); }, 1, [1, 0, 0]); }
    // a slanted side from a to b, a on the left of a viewer outside; places along it in meters from a
    function F(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, f = side(function (u, n) { return pt(a[0] + dx * u + dy * (n || 0), a[1] + dy * u - dx * (n || 0)); }, 1, [dy, -dx, 0]); f.L = l; return f; }
    function strip(p, z0, z1, l) { R.walls(p, z0 + H, z1 + H, l, 0, 0, true); }
    function on(f, a, b, z0, z1, n, l) { if ((b - a) * f.s < 0) { var t = a; a = b; b = t; } strip([f.p(a, n), f.p(b, n)], z0, z1, l); }
    function poly(f, p, n, l) { R.facePoly(p.map(function (e) { return [f.p(e[0], n), e[1] + H]; }), l, { toward: f.n }); }
    function cap(r, z, l, down) { if (down) R.cap(r, [], z + H, l, true); else R.asRoof(function () { R.cap(r, [], z + H, l); }); }
    // a wall ring with a thin metal edge and the roof a little lower behind it
    function block(r, z0, z, d, l, ed, rf) { r = ring(r); var i = K.offset(r, .35); R.walls(r, z0 + H, z + H, l, 0); if (d) { R.asRoof(function () { R.band(r, i, z + H, z + H, ed || EDGE); R.cap(i, [], z - d + H, rf || ROOF); }); R.walls(i.slice().reverse(), z - d + H, z + H, l, 0); } else cap(r, z, rf || ed || ROOF); }
    // a solid shelf standing out from a side, n0 to n1
    function ledge(f, a, b, z0, z1, n0, n1, l, tp) { if ((b - a) * f.s < 0) { var t = a; a = b; b = t; } on(f, a, b, z0, z1, n1, l); strip([f.p(a, n0), f.p(a, n1)], z0, z1, l); strip([f.p(b, n1), f.p(b, n0)], z0, z1, l); var r = K.orient([f.p(a, n0), f.p(a, n1), f.p(b, n1), f.p(b, n0)], true); cap(r, z1, tp || l); cap(r, z0, l, true); }
    // a window: glass, a frame round it, uprights at us and rails at zs
    function win(f, a, b, z0, z1, us, zs, g, fr) { var lo = Math.min(a, b), hi = Math.max(a, b); fr = fr || FRAME; on(f, lo, hi, z0, z1, .07, g || GLASS); (zs || []).concat([z0, z1]).forEach(function (z) { on(f, lo, hi, z - .05, z + .05, .15, fr); }); (us || []).concat([lo, hi]).forEach(function (u) { on(f, u - .05, u + .05, z0, z1, .16, fr); }); }
    function seq(a, b, n) { var o = [], k; for (k = 1; k < n; k++) o.push(a + (b - a) * k / n); return o; }
    // thin joints of the metal panels
    function joints(f, a, b, z0, z1, us, zs, l) { zs.forEach(function (z) { on(f, a, b, z - .025, z + .025, .03, l); }); us.forEach(function (u) { on(f, u - .025, u + .025, z0, z1, .035, l); }); }
    var BLK = B('#7f7465'), METAL = P('#353336', .02), JM = P('#1c1b1c', .01), SOF = P('#2a2524', .01), EDGE = P('#4a4847', .02), ROOF = P('#83877f', .01), FRAME = P('#17191b', .01), RAIL = P('#3a3f42', .01), GLASS = P('#222c32', .03), LIT = P('#9c8f78', .3, '#ffe6c4'), RED = P('#74301c', .03), JR = P('#54210f', .01), ORA = P('#8a4c1e', .04), ORB = P('#74391c', .03), CONC = P('#77726a', .01), DECK = P('#6f6c68', .01), DARK = P('#1a1a1b', .01), MESH = P('#38332e', .01);
    var ZG = 10.55, ZF = 11.45, ZR = 12.75;

    /* ================= the house: lower floor, upper floor that stands out over it in the south-east ================= */
    var west = [[41.7, -34.5], [30.1, -34.5], [30.1, -21.2], [66.1, -21.2], [66.1, -27], [84.9, -27], [84.9, -21.2], [117.7, -21.2], [117.7, -27], [124.9, -27], [124.9, -21.2], [149, -21.2]], sw = [[77.8, -46.9], [77.8, -55.1], [30.1, -55.1], [30.1, -42.1], [41.7, -42.1]];
    var lo = ring(west.concat([[149, -41.1], [130.6, -41.1], [130.6, -46.9]], sw)), hi = ring(west.concat([[149, -35], [143.3, -35], [143.3, -46.9]], sw));
    R.walls(lo, G + H, 4.2 + H, BLK, 0); R.walls(hi, 4.2 + H, ZF + H, BLK, 0); R.walls(K.offset(hi, -.04), ZG + H, ZF + H, METAL, 0); cap(ring([[130.6, -46.9], [143.3, -46.9], [143.3, -41.1], [130.6, -41.1]]), 4.2, SOF, true);
    block([[143.3, -41.1], [149, -41.1], [149, -35], [143.3, -35]], 4.1, 5.2, .15, BLK, CONC);

    /* the one flat dark roof over everything, standing out over the walls, with its three round columns */
    var rf = ring([[29.3, -20.2], [29.3, -55.6], [80.1, -55.6], [80.1, -52.2], [150.3, -47.8], [150.3, -20.2]]), ri = K.offset(rf, .5);
    R.walls(rf, ZF + H, ZR + H, METAL, 0); cap(rf, ZF, SOF, true); R.asRoof(function () { R.band(rf, ri, ZR + H, ZR + H, EDGE); }); cap(ri, ZR - .25, ROOF); R.walls(ri.slice().reverse(), ZR - .25 + H, ZR + H, METAL, 0);
    for (q = 1; q < 32; q++) on(N(-20.2), 29.3 + q * 3.78 - .03, 29.3 + q * 3.78 + .03, ZF, ZR - .03, .03, JM); for (q = 1; q < 8; q++) { on(E(150.3), -20.2 - q * 3.4 - .03, -20.2 - q * 3.4 + .03, ZF, ZR - .03, .03, JM); on(W(29.3), -20.2 - q * 4.4 - .03, -20.2 - q * 4.4 + .03, ZF, ZR - .03, .03, JM); }
    [[147.5, -44.8], [140, -46.3], [89.9, -48.9]].forEach(function (c) { var o = []; for (q = 0; q < 10; q++) o.push([c[0] + .36 * Math.cos(q * Math.PI / 5), c[1] + .36 * Math.sin(q * Math.PI / 5)]); R.walls(ring(o), G + H, ZF + H, METAL, 0); });

    /* ================= the glass of the north side, with its few narrow colored panes ================= */
    var n = N(-21.2), ZS = [1.2, 2.9, 4.3, 5.5, 7.4, 9.55];
    win(n, 84.9, 117.7, G, ZG, seq(84.9, 117.7, 17), ZS, GLASS, RAIL); win(n, 124.9, 149, G, ZG, seq(124.9, 149, 13), ZS, GLASS, RAIL);
    [[146.9, .4, 10.4, '#1f5434'], [142.8, 2.9, 5.5, '#4a2438'], [136.9, 5.5, 9.55, '#84431f'], [131.2, 5.2, 7.4, '#5f6f28'], [115.7, 5.5, 9.6, '#6a2a26'], [107.4, 4.3, 10.4, '#66702a'], [102, 4.8, 9.55, '#8a4a1e'], [96.3, .4, 5.5, '#24525c'], [91.4, .4, 6, '#4a2438']].forEach(function (c) { on(n, c[0], c[0] + .5, c[1], c[2], .12, P(c[3], .03)); });
    [[126.8, 4.4, 5.4], [140.2, 1.3, 2.8], [109.2, 5.6, 7.3], [99.2, 1.3, 2.8]].forEach(function (c) { on(n, c[0], c[0] + 1.6, c[1], c[2], .11, LIT); });
    // the notch between the two halves of it is plain block with a window; the two low houses of the playground
    win(N(-27), 118.4, 124.2, .1, 3, [120.3, 122.3], [2.2]); win(N(-27), 118.4, 124.2, 6, 9.6, [120.3, 122.3], []);
    [[97.5, 105.4], [133, 141]].forEach(function (a) { block([[a[0], -17.9], [a[1], -17.9], [a[1], -21.3], [a[0], -21.3]], G, 4.6, .2, BLK, CONC); on(W(a[0]), -18.6, -19.6, G, 2.1, .05, DARK); });

    /* the north entrance: glass two floors high at the back of a deep porch, the orange box hung beside it */
    var nb = N(-27); win(nb, 66.2, 84.8, G, ZG, seq(66.2, 84.8, 10), ZS, GLASS, RAIL); on(nb, 73.7, 79.1, 7.45, 9.5, .11, P('#4d5a24', .04)); on(nb, 73.7, 79.1, 5.55, 7.35, .11, P('#243f24', .03)); on(nb, 75, 78, 4.8, 6.9, .13, DARK); on(nb, 80.6, 82.4, 1.3, 2.8, .11, LIT);
    var ob = [[84.3, -20.8], [89.5, -20.8], [89.5, -21.3], [84.9, -21.3], [84.9, -27], [84.3, -27]]; R.walls(ring(ob), 4.6 + H, 9.6 + H, ORA, 0); cap(ring(ob), 9.6, SOF); cap(ring(ob), 4.6, SOF, true);
    var on1 = N(-20.8), ow = W(84.3); on(on1, 84.4, 87.8, 5.6, 7.9, .06, GLASS); on(ow, -21, -24, 5.6, 7.9, .06, GLASS); on(ow, -24.1, -26.9, 4.7, 9.5, .03, ORB); [84.3, 86.05, 87.8, 89.45].forEach(function (x) { on(on1, x - .05, x + .05, 4.6, 9.6, .09, FRAME); }); [-20.85, -22.4, -23.95, -25.5, -26.95].forEach(function (y) { on(ow, y - .05, y + .05, 4.6, 9.6, .09, FRAME); }); [5.6, 7.9].forEach(function (z) { on(on1, 84.3, 89.5, z - .05, z + .05, .1, FRAME); on(ow, -20.8, -27, z - .05, z + .05, .1, FRAME); });
    win(W(84.9), -21.3, -26.9, G, 4.5, [-23.2, -25.1], [2.2]); win(W(84.9), -21.3, -26.9, 9.65, ZG, [-23.2, -25.1], []);
    // the terrace in front of it, level with the upper floor, behind its concrete wall; its dark pierced railing on the east
    var te = [[46.6, -21.2], [46.8, -8.2], [68.1, -7.1], [71.5, -7.5], [73.9, -10.9], [78, -21.2], [78, -26.9], [66.1, -26.9], [66.1, -21.2]], tr = ring(te); R.walls(tr, G + H, 4.65 + H, CONC, 0); cap(tr, 4.65, DECK);
    [[te[2], te[3]], [te[3], te[4]], [te[4], te[5]], [te[5], te[6]]].forEach(function (a) { strip([pt(a[1][0], a[1][1]), pt(a[0][0], a[0][1])], 4.5, 5.75, MESH); strip([pt(a[0][0], a[0][1]), pt(a[1][0], a[1][1])], 4.5, 5.75, MESH); });

    /* ================= the west half: light block, low windows in groups of one wide and three narrow ================= */
    [[31.1, 33.3], [33.9, 35], [35.8, 36.9], [37.6, 38.7], [42.2, 44.5], [45.2, 46.4], [47.1, 48.3], [49.3, 50.2], [54.1, 56.4], [57.1, 58.2], [59.3, 60.3], [61.1, 62.3], [63.1, 64.2]].forEach(function (a) { win(n, a[0], a[1], 5.8, 6.9, [], [], GLASS, FRAME); });
    ledge(n, 31, 64.4, 6.95, 7.05, 0, .35, METAL);
    var s = S(-55.1); for (q = 0; q < 4; q++) [[72.7, 75.2], [70.6, 71.7], [68.8, 69.9], [67, 68.1]].forEach(function (a) { if (a[0] - q * 11.9 > 31) win(s, a[0] - q * 11.9, a[1] - q * 11.9, 5.8, 6.9, [], [], GLASS, FRAME); }); ledge(s, 31, 75.4, 6.95, 7.05, 0, .35, METAL);
    [[N(-21.2), 30.1, 66.1], [s, 30.1, 77.8], [E(77.8), -55.1, -46.9], [W(30.1), -21.2, -34.5]].forEach(function (k) { [7.9, 8.7, 9.6].forEach(function (z, i) { var l = k[2] - k[1], j; for (j = 0; j < 3; j++) on(k[0], k[1] + l * (.06 + j * .33 + i * .07), k[1] + l * (.2 + j * .33 + i * .06), z, z + .2, .03, P('#8e8374', .02)); }); });
    win(W(41.7), -34.6, -42, G, ZG, seq(-34.6, -42, 4), ZS, GLASS, RAIL);
    block([[26, -37.7], [26, -55], [30.1, -55], [30.1, -37.7]], G, 10.6, .3, BLK, CONC); [-44, -47, -51].forEach(function (y) { on(W(26), y - .6, y + .6, 4.6, 6.8, .05, DARK); });

    /* ================= the south side: entrance glass, then the dark metal upper floor with its framed windows ================= */
    var sm = S(-46.9), em = E(143.3); win(sm, 77.9, 97.3, G, ZG, seq(77.9, 97.3, 10), ZS, GLASS, RAIL); on(sm, 79.9, 85.6, 7.5, 9.5, .11, ORB); on(sm, 81, 84.4, 4.75, 7, .13, DARK); on(sm, 91.6, 93.3, 5.6, 7.3, .11, LIT);
    on(sm, 97.3, 143.3, 4.2, ZG, .03, METAL); on(em, -46.9, -35, 4.2, ZG, .03, METAL); [5.65, 7.1, 8.55, 10].forEach(function (z) { on(sm, 97.3, 143.3, z - .03, z + .03, .06, JM); on(em, -46.9, -35, z - .03, z + .03, .06, JM); });
    function framed(f, a, b) { ledge(f, a, b, 5.05, 6.95, 0, .6, METAL, EDGE); on(f, Math.min(a, b) + .12, Math.max(a, b) - .12, 5.17, 6.83, .64, GLASS); on(f, a, b, 5, 5.12, .66, EDGE); }
    [142, 138.7, 135.4, 132.1, 128.8, 125.5, 115.3, 112, 108.7, 105.4].forEach(function (x) { framed(sm, x - .55, x + .55); }); [-45, -39.4, -37.8, -36.2].forEach(function (y) { framed(em, y - .5, y + .5); }); framed(em, -43.3, -41.2);
    win(sm, 119.4, 123.4, G, 9.8, [120.7, 122.1], [4.2, 7.3], GLASS, FRAME); win(sm, 102.2, 103.4, G, 9.8, [], [4.2, 7.3], GLASS, FRAME);
    // the lower floor under it: block with narrow windows, glass toward the west
    win(sm, 97.3, 102.1, G, 4.1, [98.9, 100.5], [2.9]); [106, 108.4, 111, 113.6, 116.4, 125.2, 128.4].forEach(function (x) { win(sm, x - .35, x + .35, .6, 3.2, [], [], GLASS, FRAME); }); [137, 143.4, 147.2].forEach(function (x) { win(S(-41.1), x - .75, x + .75, .7, 2.9, [], [], GLASS, FRAME); });

    /* ================= the east end: glass at the corners, block between, the orange-red entrance house ================= */
    var e = E(149); win(e, -22.4, -21.25, G, ZG, [], ZS, GLASS, RAIL); win(e, -34.95, -31, 5.2, ZG, [-33.6, -32.3], [6.8, 8.2, 9.55], GLASS, RAIL); win(S(-35), 143.4, 148.9, 5.2, ZG, [144.8, 146.2, 147.6], [6.8, 8.2, 9.55], GLASS, RAIL); on(S(-35), 144.9, 146.1, 5.3, 6.7, .11, LIT);
    var a1 = [149, -22.1], a2 = [155.1, -22.1], a3 = [153.8, -40.1], a4 = [149, -40.1], fe = F(a3, a2), fs = S(-40.1), fn = N(-22.1);
    on(fe, 0, fe.L, G, 5.1, 0, RED); on(fs, 149, 153.8, G, 5.1, 0, RED); on(fn, 149, 155.1, 4, 5.1, 0, RED); on(fn, 154.2, 155.1, G, 4, 0, RED); on(W(154.2), -22.1, -27, G, 4, 0, RED); win(N(-27), 149, 154.2, G, 4, [150.3, 151.6, 152.9], [2.2]); on(N(-27), 151.7, 152.8, .2, 2.1, .11, LIT); cap(ring([a1, a2, [154.8, -27], [149, -27]]), 4, SOF, true); cap(ring([a1, a2, a3, a4]), 5.1, ROOF);
    for (q = 1; q < 12; q++) on(fe, q * 1.5 - .025, q * 1.5 + .025, G, 5.05, .03, JR); on(fe, 0, fe.L, 3.98, 4.03, .035, JR); win(fs, 149.3, 152.4, G, 3.2, [150.8], [2.2]);

    var r = R.finish();
    r.masks = [ring([[26, -37.7], [26, -55.6], [80.1, -55.6], [80.1, -52.2], [150.3, -47.8], [153.8, -40.1], [155.1, -22.1], [150.3, -20.2], [29.3, -20.2], [29.3, -37.7]])];
    // two of the map's own trees stand with their crowns through the edge of the roof
    r.plants = [[144.6, -48.6], [50.7, -56.7]].map(function (p) { return ring([[p[0] - 1, p[1] - 1], [p[0] + 1, p[1] - 1], [p[0] + 1, p[1] + 1], [p[0] - 1, p[1] + 1]]); });
    return r;
  }
});
})();
