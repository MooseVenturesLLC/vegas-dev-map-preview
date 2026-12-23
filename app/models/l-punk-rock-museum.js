/* Landmark: The Punk Rock Museum, 1422 Western Avenue, a black stuccoed box with its name painted across the front.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w6.md (2026-12-23).
   - Outline: OpenStreetMap by way of OpenFreeMap (29.0 m along the front).
   - Look and heights: two Wikimedia Commons photographs of 27 October 2025 (CC BY-SA 4.0), the south front straight on and the south-east corner. The letters are drawn from the straight view.
   Drawn in plain metres, x east and y north, 0,0 at the map point. */
(function () {
'use strict';
VDMModels.define('L-punk-rock-museum', {
  name: 'The Punk Rock Museum',
  category: 'Tourism',
  lng: -115.160636, lat: 36.154336,
  clear: 4, rot: 0,
  note: 'Outline: OpenStreetMap (read through OpenFreeMap 2026-12-23). Look: two Wikimedia Commons photographs of 27 October 2025, the south front and the south-east corner. Height 9.8 m, measured on the straight view. ASSUMED: the north and west sides, the roof.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#3a3a3c', glass: '#1d2730', coat: .3, light: '#ffe2ae' } });
    var H = 9.8, i;
    var BLK = R.L.paint('#454446', .015), BLK2 = R.L.paint('#373638', .015), LINE = R.L.paint('#262527', .01), CAPL = R.L.paint('#535254', .02), GREEN = R.L.paint('#a4cf78', .16), LOUV = R.L.paint('#68686b', .02), LOUV2 = R.L.paint('#48484a', .01), ROOF = R.L.concrete(.01, '#a39f96'), STEEL = R.L.paint('#3a3a3c', .02), GRAV = R.L.paint('#9b9488', .02), BUSH = R.L.leaf('#46583a', .2);
    var GL = R.facade('glass', { H: 60, lit: .5, albedo: '#1d2730', coat: .3, light: '#ffe2ae' });
    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, u: [x, y], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); lid(f, s0, s1, o0, o1, y0, L, true); }
    var S = fc([-14.8, -12.5], [14.2, -13]), P = .15;

    /* the front: the wall over the ledge stands 15 cm proud, and so does the lower wall as far as the bar's recess */
    flat(S, 0, S.l, P, 4.4, H, BLK); flat(S, 0, 13.66, P, 0, 4.4, BLK); flat(S, 13.66, 17.2, P, 2.57, 4.4, BLK); flat(S, 17.2, 22.5, P, 0, 4.4, BLK); side(S, 22.5, 0, P, 0, 4.4, BLK2); lid(S, 22.5, S.l, 0, P, 4.4, LINE, true); flat(S, 22.5, S.l, 0, 0, 4.4, BLK);
    side(S, 0, 0, P, 0, H, BLK, true); side(S, S.l, 0, P, 4.4, H, BLK); lid(S, 0, S.l, -.3, P + .05, H, CAPL); flat(S, 0, S.l, P + .05, H - .14, H, CAPL);
    [[4.4, 20.5, .16], [20.5, 22.5, .1]].forEach(function (q) { [3.62, 3.92, 4.2].forEach(function (y) { bar(S, q[0], q[1], P, P + q[2], y, y + .17, BLK); }); });
    [2.9, 6.2, 11.1, 15.5, 20.2, 24.9].forEach(function (s) { flat(S, s - .015, s + .015, P + .01, 4.5, H - .2, LINE); }); flat(S, .1, S.l - .1, P + .01, 9.2, 9.23, LINE); flat(S, .1, 4.4, P + .01, 7.03, 7.09, LINE);
    // louvres
    [[3.1, 4.4, 7.36, 8.68], [7.74, 9.16, 7.36, 8.68], [12.5, 13.9, 7.36, 8.68], [17.2, 18.6, 7.36, 8.68], [24.5, 27.3, 5.57, 6.75]].forEach(function (q) { flat(S, q[0], q[1], P + .02, q[2], q[3], LOUV2); for (var y = q[2] + .05; y < q[3] - .06; y += .165) flat(S, q[0] + .05, q[1] - .05, P + .04, y, y + .1, LOUV); });
    // the museum's doors and the bar's, with its lintel, gable and piers
    function door(s0, s1, o, h, n) { flat(S, s0, s1, o, 0, h, LINE); var w = (s1 - s0) / n; for (var q = 0; q < n; q++) R.walls([S.at(s0 + q * w + .07, o + .02), S.at(s0 + (q + 1) * w - .07, o + .02)], .1, h - .12, GL, -7.4, 1.6 + q * 1.5, true); }
    door(13.66, 17.2, .02, 2.57, 4); side(S, 13.66, 0, P, 0, 2.57, BLK2); side(S, 17.2, 0, P, 0, 2.57, BLK2, true); door(23.85, 26.1, .02, 2.6, 2);
    bar(S, 22.95, 27.05, 0, .32, 2.68, 3.02, BLK); [[23.15, 23.7], [26.25, 26.85]].forEach(function (q) { bar(S, q[0], q[1], 0, .2, 0, 2.68, BLK); [1.85, 2.15, 2.45].forEach(function (y) { bar(S, q[0] - .06, q[1] + .06, 0, .27, y, y + .2, BLK2); }); });
    function poly(pts, o, L) { K.triangulate(K.orient(pts, true), []).forEach(function (t) { R.facePoly(t.map(function (p) { return [S.at(p[0], o), p[1]]; }), L, { toward: [0, -1, 0] }); }); }
    poly([[23.6, 3.02], [26.6, 3.02], [25.35, 4], [25.35, 4.4], [24.75, 4.4], [24.75, 4]], .12, BLK2);

    /* the name, traced from the straight photograph (its picture points: 37.34 to the metre) */
    function px(x, y) { return [(x - 65) / 37.34, (586 - y) / 37.34]; }
    function glyph(ox, oy, out, hole) { var m = function (p) { return px(p[0] / 5 + ox, p[1] / 5 + oy); }, a = K.orient(out.map(m), true), h = hole ? [K.orient(hole.map(m), false)] : [];
      K.triangulate(a, h).forEach(function (t) { R.facePoly(t.map(function (p) { return [S.at(p[0], P + .03), p[1]]; }), GREEN, { toward: [0, -1, 0] }); }); }
    glyph(225, 250, [[40, 350], [270, 350], [330, 365], [372, 410], [383, 460], [372, 520], [335, 570], [270, 598], [185, 598], [180, 740], [203, 790], [20, 790], [48, 755], [65, 400]], [[190, 415], [215, 418], [245, 445], [253, 490], [242, 545], [215, 580], [192, 588]]);
    glyph(225, 250, [[408, 350], [590, 350], [563, 385], [555, 420], [548, 650], [560, 695], [605, 720], [648, 700], [672, 650], [680, 420], [675, 385], [655, 350], [837, 350], [812, 380], [805, 420], [795, 740], [822, 790], [667, 790], [667, 742], [620, 785], [550, 798], [480, 782], [435, 735], [420, 670], [430, 400]]);
    glyph(225, 250, [[878, 350], [1025, 350], [1222, 615], [1225, 400], [1197, 350], [1330, 350], [1302, 395], [1290, 805], [1210, 780], [1120, 705], [985, 520], [982, 745], [1010, 790], [874, 790], [908, 745], [915, 400]]);
    glyph(225, 250, [[1374, 352], [1555, 352], [1530, 395], [1525, 545], [1625, 425], [1640, 395], [1613, 354], [1780, 354], [1630, 527], [1808, 790], [1680, 785], [1625, 745], [1525, 600], [1525, 745], [1552, 790], [1370, 790], [1398, 745], [1402, 395]]);
    glyph(620, 310, [[38, 55], [290, 55], [350, 75], [385, 125], [387, 180], [365, 235], [310, 268], [430, 450], [458, 490], [325, 492], [285, 465], [193, 305], [195, 445], [228, 492], [40, 492], [70, 450], [65, 100]], [[190, 120], [235, 128], [262, 165], [260, 205], [235, 245], [192, 268]]);
    var O = []; for (i = 0; i < 24; i++) O.push([705 + 250 * Math.cos(i * Math.PI / 12), 272 + 228 * Math.sin(i * Math.PI / 12)]);
    glyph(620, 310, O, [[695, 110], [750, 135], [800, 205], [825, 290], [810, 370], [765, 420], [715, 432], [655, 405], [608, 335], [585, 240], [600, 165], [645, 122]]);
    glyph(620, 310, [[1350, 50], [1355, 140], [1250, 108], [1180, 130], [1138, 190], [1130, 250], [1145, 320], [1190, 385], [1270, 425], [1340, 412], [1423, 385], [1393, 480], [1250, 496], [1120, 465], [1030, 385], [995, 275], [1015, 170], [1080, 90], [1170, 52], [1260, 43]]);
    glyph(620, 310, [[1435, 52], [1618, 52], [1592, 95], [1597, 242], [1690, 125], [1700, 95], [1672, 50], [1842, 50], [1700, 230], [1885, 487], [1750, 485], [1690, 440], [1597, 298], [1603, 440], [1632, 488], [1450, 488], [1478, 445], [1470, 100]]);
    // the small words THE, MUSEUM and PUNK BAR do not read at the map's distance and are left off; their green plates stay
    flat(S, 4.53, 7.58, P + .02, 7.36, 8.73, GREEN); flat(S, 8, 12.3, P + .02, 2.36, 3.37, GREEN);
    [24.4, 24.98, 25.56].forEach(function (s) { var p = []; for (var q = 0; q < 10; q++) { var a = Math.PI / 2 + q * Math.PI / 5, r = q % 2 ? .1 : .26; p.push([s + r * Math.cos(a), 3.44 + r * Math.sin(a)]); } poly(p, .2, GREEN); });
    var lg = S.at(14.7, 1.2); R.glow(lg[0], lg[1], .1, 11, 2, 0, '#ffe0b0', .08);

    /* the other sides: plain black walls; the east side in the photograph has a dark door, a duct and a lamp; the rest is assumed */
    var ring = [[-14.8, -12.5], [14.2, -13], [14.2, 0], [11.8, 0], [11.8, 14.4], [-10.9, 14.4], [-10.9, 1.4], [-14.8, 1.4]], n = ring.length;
    for (i = 1; i < n; i++) { var f = fc(ring[i], ring[(i + 1) % n]); flat(f, 0, f.l, 0, 0, H, BLK); flat(f, 0, f.l, .05, H - .14, H, CAPL); flat(f, .1, f.l - .1, .01, 4.4, 4.46, LINE); }
    var E = fc(ring[1], ring[2]); flat(E, 6.2, 7.3, .03, 0, 2.3, LINE); bar(E, 1.2, 4.4, 0, .5, 6.9, 7.4, LOUV); bar(E, 10.6, 11.2, 0, .4, 5.6, 6.6, LOUV2);
    R.cap(K.offset(K.orient(ring, true), .3), [], H - .5, ROOF); R.walls(K.offset(K.orient(ring, true), .3).slice().reverse(), H - .5, H, BLK2, 0); R.band(K.orient(ring, true), K.offset(K.orient(ring, true), .3), H, H, CAPL);
    [[-6, -5], [3, -6], [6, 5], [-4, 7]].forEach(function (p) { R.box(p[0], p[1], H - .5, 2.4, 1.8, 1.1, 0, LOUV, R.L.plant(1)); });      // assumed
    // the outside stair at the west end
    for (i = 0; i < 14; i++) R.box(-16, -11.6 + i * .62, .32 * i, 1.3, .62, .32, 0, STEEL); R.box(-16, -1.7, 4.3, 1.3, 2.4, .2, 0, STEEL); [-15.4, -16.6].forEach(function (x) { R.member([x, -11.8, 1.1], [x, -2.9, 5.6], .06, .06, STEEL); R.member([x, -2.9, 5.6], [x, -.6, 5.6], .06, .06, STEEL); }); R.box(-16.5, -.8, 0, .15, .15, 4.3, 0, STEEL); R.box(-15.5, -.8, 0, .15, .15, 4.3, 0, STEEL);
    // the planting along the front and the palms, where the photographs show them
    [[1.2, 3, 12.6], [2.6, 3.4, 15.5], [28.6, 2.6, 14.5], [30, 1.8, 10.5], [28.2, 1.6, 4.4]].forEach(function (q) { var p = S.at(q[0], q[1]); R.palm(p[0], p[1], { h: q[2] }); });
    [[5.2, 12.9, .5, 1.6, .7], [18, 23, .5, 1.6, .9]].forEach(function (q) { bar(S, q[0], q[1], q[2], q[3], 0, q[4], BUSH); }); var gr = K.orient([S.at(26.6, .2), S.at(30.6, .2), S.at(30.6, 3.4), S.at(26.6, 3.4)], true); R.cap(gr, [], .08, GRAV);

    var r = R.finish();
    r.masks = [K.offset(K.orient(ring, true), -.3)];
    if (/[?&]lmstats=(1|punk)/.test(location.search)) console.log('LMSTATS L-punk-rock-museum tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
