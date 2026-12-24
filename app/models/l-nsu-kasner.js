/* Landmark: the Kasner Academic Building (building B, number 200) of Nevada State University, Henderson, 89002. Outside only. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w20.md (2026-12-23).
   - South side, the wing and the low block in the south-east: a Wikimedia Commons photograph of 6 September 2026. The round tower and the west: a picture on the university's own site. Steps of the walls, columns, stairs: the university's floor plans of 1 February 2024.
   - Cameras fitted by us to the outline of our own map (open map data).
   - Assumed: the whole north side, the auditorium, the east walls (same bands of windows where the plans have classrooms), the roof surface.
   Campus meters east (x) and north (y) of the week's zero point; heights in the measure of the Student Center next door, so the lowest floor here is -4.85. */
(function () {
'use strict';
VDMModels.define('L-nsu-kasner', {
  name: 'Kasner Academic Building, Nevada State University',
  category: 'Non-Tourism',
  lng: -114.937333, lat: 35.983195,
  clear: 0, rot: 0,
  note: 'South side from a Wikimedia Commons photograph of 6 September 2026, the round tower and the west from a picture on the university\'s own site, fitted by us to the outline: good to about 0.3 m on the south, 0.7 m on the tower. Steps of the walls agree with the university\'s floor plans of 1 February 2024. ' +
    'Assumed: the north side, the auditorium, the east walls, the roof surface. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeed6', material: { stone: '#7c7568', glass: '#20282d', coat: .3, light: '#ffe6c4' } });
    var OX = -12, OY = 66, H = 5, G = -8.4, q;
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
    // the slanted letters of the banner, in a grid 0..1 high: bars [x0, y0, x1, y1]
    var GL = { B: [.92, [0, 0, .26, 1], [.2, 0, .78, .18], [.2, .41, .74, .58], [.2, .82, .76, 1], [.54, .12, .84, .45], [.52, .55, .8, .9]], e: [.78, [0, .1, .24, .6], [.1, 0, .66, .15], [.1, .55, .62, .7], [.48, .33, .7, .62], [.1, .28, .7, .4]], G: [.92, [0, .12, .28, .88], [.12, 0, .74, .17], [.12, .83, .84, 1], [.56, .1, .82, .5], [.44, .36, .82, .5]], r: [.6, [0, 0, .25, .7], [.2, .5, .56, .7]], a: [.76, [.1, .55, .6, .7], [.44, 0, .68, .66], [0, .06, .22, .36], [.1, 0, .5, .13], [.1, .28, .5, .4]], t: [.54, [.1, .1, .34, .95], [0, .54, .5, .7], [.16, 0, .5, .16]], S: [.88, [.06, 0, .7, .17], [.52, .1, .8, .52], [.1, .42, .7, .58], [.02, .5, .3, .9], [.12, .83, .8, 1]], '.': [.4, [0, 0, .26, .24]] };
    function word(f, t, x, z, h, n, l) { t.split('').forEach(function (c) { if (c === ' ') { x += f.s * .34 * h; return; } var g = GL[c]; g.slice(1).forEach(function (q) { poly(f, [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]].map(function (e) { return [x + f.s * (e[0] + e[1] * .2) * h, z + e[1] * h]; }), n, l); }); x += f.s * g[0] * h; }); }
    var TAUPE = P('#5e554c', .02), JT = P('#423c37', .01), TAN = B('#5c4c39'), LOWB = B('#46362e'), STR = P('#4b3027', .01), EDGE = P('#77736b', .02), ROOF = P('#83877f', .01), FRAME = P('#8d8878', .02), GLASS = P('#1d262b', .03), LIT = P('#9c8f78', .3, '#ffe6c4'), SCR = P('#6b635a', .02), DARK = P('#1c1c1d', .01), NAVY = P('#161a22', .01), GOLD = P('#b08a35', .05), PIER = P('#6a6055', .02);

    /* ================= the main body: three floors, the bar of offices standing out over a porch on the south ================= */
    block([[-44.8, 100.8], [-44.8, 80.4], [-45, 80.4], [-43.4, 76], [-32.7, 76], [-32.7, 63.7], [-29.6, 63.7], [7.4, 63.7], [7.4, 80.8], [5, 80.8], [5, 90], [-27.5, 90], [-27.5, 100.8]], G, 9.46, .5, TAUPE);
    block([[-29.6, 63.9], [-29.6, 60.2], [1.05, 60.2], [1.05, 38.4], [8.05, 38.4], [8.05, 63.9]], -2.4, 9.2, .5, TAUPE); cap(ring([[-29.6, 63.9], [-29.6, 60.2], [1.05, 60.2], [1.05, 38.4], [8.05, 38.4], [8.05, 63.9]]), -2.4, PIER, true);
    var s = S(60.2), w = W(1.05), sb = S(63.7), ws = S(38.4), wb = W(-29.6), J3 = [7.95], J2 = [3.75];
    joints(s, -29.6, 1.05, -2.4, 9.2, [], J3.concat(J2), JT); joints(w, 60.2, 38.4, -2.4, 9.2, [], J3.concat(J2), JT); joints(ws, 1.05, 8.05, -2.4, 9.2, [5.2], J3.concat(J2), JT);
    for (q = 1; q < 10; q++) { on(s, -29.6 + q * 3.06 - .025, -29.6 + q * 3.06 + .025, 6.5, 9.15, .035, JT); on(s, -29.6 + q * 3.06 - .025, -29.6 + q * 3.06 + .025, 2.25, 4.45, .035, JT); }
    [[4.56, 6.4], [.32, 2.16]].forEach(function (z, k) { var t = z[1] - .46;
      win(s, -29.5, 1, z[0], z[1], seq(-29.5, 1, 20), [], GLASS); win(wb, 60.25, 63.6, z[0], z[1], [61.9], [], GLASS); win(w, 57.3, 38.5, z[0], z[1], seq(57.3, 38.5, 12), [], GLASS); win(ws, 1.2, 5, z[0], z[1], [3.1], [], GLASS);
      ledge(s, -30.1, 1, t - .05, t + .05, .07, .6, FRAME); ledge(w, 57.3, 38, t - .05, t + .05, .07, .6, FRAME); ledge(ws, .5, 5.2, t - .05, t + .05, .07, .6, FRAME); ledge(wb, 60, 63.6, t - .05, t + .05, .07, .6, FRAME);
      [k ? -23.3 : -11, k ? -2.1 : -20.2].forEach(function (x) { on(s, x, x + 1.3, z[0] + .1, t - .1, .11, LIT); }); });
    on(ws, 5.5, 8.05, G, 6.45, .04, DARK); on(w, 57.45, 60.15, -2.4, 8.2, .05, TAN);
    on(w, 39.9, 55.6, 6.62, 8.95, .1, NAVY); word(w, 'Be Great.', 52.2, 7.05, 1.4, .15, GOLD);
    // the porch: round columns, dark glass behind; the stair house under the end of the wing
    [[-29.1, 60.6], [-20, 60.6], [-17, 60.6], [-7.7, 60.6], [-4.6, 60.6], [1.5, 53.8], [1.5, 50.7]].forEach(function (c) { var o = []; for (q = 0; q < 10; q++) o.push([c[0] + .42 * Math.cos(q * Math.PI / 5), c[1] + .42 * Math.sin(q * Math.PI / 5)]); R.walls(ring(o), G + H, -2.4 + H, PIER, 0); });
    R.box(2 - OX, 60 - OY, G + H, 1.3, 2.6, -2.4 - G, 0, TAN, null, true);
    win(sb, -28.8, 4.6, G, -2.45, seq(-28.8, 4.6, 15), [-3.2], GLASS); on(sb, -15.4, -13.5, -4.6, -3.35, .11, LIT); win(W(5), 63.6, 47.5, G, -2.45, seq(63.6, 47.5, 7), [-3.2], GLASS);
    block([[1.05, 38.4], [8.05, 38.4], [8.05, 47.4], [1.05, 47.4]], G, -2.4, 0, TAUPE); win(w, 46, 38.6, -4, -2.65, seq(46, 38.6, 5), [], GLASS);

    /* the tan block pillar between the offices and the round tower */
    var ps = S(63.7), pw = W(-32.7); [[ps, -32.7, -29.6], [pw, 68.6, 63.7]].forEach(function (k, i) { on(k[0], k[1], k[2], -1.9, 9.46, .04, TAN); on(k[0], k[1], k[2], G, -1.9, .04, LOWB); [-1.2, -.35, .5, 1, 1.9].forEach(function (z) { on(k[0], k[1], k[2], z - .09, z + .09, .08, STR); }); on(k[0], k[1], k[2], -2.8, -2.55, .08, TAN); });
    [5.5, 1.2, -3.5].forEach(function (z) { on(ps, -32.2, -30, z, z + .5, .12, DARK); [66.7, 65.9].forEach(function (y) { on(pw, y, y - .35, z - .2, z + .35, .12, DARK); }); });

    /* ================= the round tower: a wide outer shell on the west, the smaller drum beside it, a straight wall between ================= */
    var CX = -39.1, CY = 71.2;
    function arc(r, a, b, m) { var o = [], k; for (k = 0; k <= m; k++) { var t = (a + (b - a) * k / m) * Math.PI / 180; o.push(pt(CX + r * Math.cos(t), CY + r * Math.sin(t))); } return o; }
    function curve(r, a, b, z0, z1, l) { strip(arc(r, a, b, Math.max(1, Math.round((b - a) / 8))), z0, z1, l); }
    var RO = 10.4, RD = 6.6, A0 = 118, A1 = 217, A2 = 311, TZ = 9.6;
    curve(RO, A0, A1, G, TZ, TAUPE); curve(RD, A1, A2, G, TZ, TAUPE);
    var p1 = arc(RO, A1, A1 + 1, 1)[0], p2 = arc(RD, A1, A1 + 1, 1)[0], rw = F([p1[0] + OX, p1[1] + OY], [p2[0] + OX, p2[1] + OY]);
    on(rw, 0, rw.L, G, TZ, 0, TAUPE); win(rw, .1, rw.L - .05, 5.95, 7.1, [1.4, 2.7], [6.5], GLASS); on(rw, 1, rw.L, G, 2.3, .06, GLASS); ledge(rw, -.3, 1, 4.1, 4.25, 0, .5, EDGE);
    var top = K.orient(arc(RO, A0, A1, 12).concat(arc(RD, A1, A2, 12)).concat([pt(-32.7, 68), pt(-32.7, 76), pt(-43.6, 80.4)]), true); cap(top, TZ - .02, ROOF);
    strip(arc(RO - .35, A0, A1, 12).reverse(), TZ - .5, TZ, TAUPE);
    // panel joints, the band of windows high on the shell, two short ones low on its west
    [8.35, 7.12, 4.5, 3.3, 1.5].forEach(function (z) { curve(RO + .03, A0, A1, z - .025, z + .025, JT); }); [8.35, 3.3].forEach(function (z) { curve(RD + .03, A1, A2, z - .025, z + .025, JT); });
    function glass(r, a, b, z0, z1, m, zs) { curve(r + .07, a, b, z0, z1, GLASS); zs.concat([z0, z1]).forEach(function (z) { curve(r + .14, a, b, z - .05, z + .05, FRAME); }); var d = .06 / r * 57.3, k; for (k = 0; k <= m; k++) { var t = a + (b - a) * k / m; strip(arc(r + .15, t - d, t + d, 1), z0, z1, FRAME); } }
    glass(RO, 150, 213, 5.8, 7.05, 7, [6.4]); glass(RO, 150, 188, 1.65, 2.55, 4, []); glass(RO, 150, 188, -.1, 1, 4, []);
    // the drum: four rows of glass on the top floor, glass from the ground to the second floor, two flat shades, the doors
    glass(RD, A1 + 1, 304, 4, 6.75, 7, [4.7, 5.4, 6.1]); glass(RD, A1 + 1, 309, G, 2.35, 8, [1.75, 1.1, .4, -.35, -1, -1.7]);
    [2.4, -.35, -1.75].forEach(function (z, i) { var a = arc(RD + (i ? .55 : .9), A1 + 2, A2 + 2, 11), b = arc(RD, A1 + 2, A2 + 2, 11), r = K.orient(a.concat(b.slice().reverse()), true); strip(a, z - .07, z + .07, EDGE); cap(r, z + .07, EDGE); cap(r, z - .07, DARK, true); });
    strip(arc(RD + .16, 262, 285, 3), -4.8, -2.7, DARK); strip(arc(RD + .19, 268, 272, 1), -4.7, -2.8, LIT);

    /* ================= behind: the screen on the roof, the lift tower, the stair hall and the low block of laboratories ================= */
    block([[-29.6, 66], [3.7, 66], [3.7, 78], [-29.6, 78]], 8.9, 11.46, .5, SCR); for (q = 1; q < 11; q++) on(S(66), -29.6 + q * 3.03 - .025, -29.6 + q * 3.03 + .025, 9.4, 11.4, .03, JT);
    block([[7, 62.6], [10.1, 62.6], [10.1, 65.8], [7, 65.8]], 5, 14.1, .3, SCR); block([[7.4, 65.6], [19.6, 65.6], [19.6, 78.3], [7.4, 78.3]], G, 10.1, .5, TAUPE); block([[10.1, 62.4], [16.8, 62.4], [16.8, 65.6], [10.1, 65.6]], G, 8.6, .3, TAUPE);
    var lab = [[7.2, 59.7], [7.2, 32.2], [23.6, 32.2], [23.6, 59.7]]; block(lab, G, 6.37, .4, TAN); [[S(32.2), 7.2, 23.6], [E(23.6), 32.2, 59.7], [W(7.2), 38.3, 32.2], [N(59.7), 8.1, 23.6]].forEach(function (k) { on(k[0], k[1], k[2], G, -2, .03, LOWB); [1.1, .3, -.5, -1.3].forEach(function (z) { on(k[0], k[1], k[2], z - .09, z + .09, .04, STR); }); });
    R.box(15.4 - OX, 46 - OY, 5.9 + H, 3, 2.2, 1.6, 0, SCR, ROOF);

    /* the north side and the east walls: assumed, the same bands of windows where the plans have rooms */
    [[N(90), 4.4, -26.9, 14], [N(100.8), -28.2, -44.2, 7], [E(5), 81.4, 89.4, 3], [E(19.6), 67, 77, 4], [W(-44.8), 99.8, 82, 7]].forEach(function (k) { [[4.56, 6.4], [.32, 2.16]].forEach(function (z) { win(k[0], k[1], k[2], z[0], z[1], seq(k[1], k[2], k[3]), [z[1] - .46], GLASS); }); joints(k[0], k[1], k[2], G, 9, [], [7.95, 3.75, -1.2], JT); });
    win(N(90), 4.4, -26.9, -3.95, -2.1, seq(4.4, -26.9, 14), [-2.56], GLASS); [36, 41, 46, 51, 56].forEach(function (y) { [2.4, -2].forEach(function (z) { win(E(23.6), y - 1, y + 1, z, z + 1.5, [], [], GLASS); }); });

    var r = R.finish();
    r.masks = [K.orient(arc(RO, 100, 250, 12).concat([pt(-29.6, 60.2), pt(1.05, 60.2), pt(1.05, 38.4), pt(7.2, 38.4), pt(7.2, 32.2), pt(23.6, 32.2), pt(23.6, 59.7), pt(19.6, 62.4), pt(19.6, 78.3), pt(5, 80.8), pt(5, 90), pt(-27.5, 90), pt(-27.5, 100.8), pt(-44.8, 100.8), pt(-44.8, 82)]), true)];
    // one of the map's own trees stands at the corner of the offices, its crown inside the wall
    r.plants = [ring([[-29.6, 58.6], [-27.6, 58.6], [-27.6, 60.6], [-29.6, 60.6]])];
    return r;
  }
});
})();
