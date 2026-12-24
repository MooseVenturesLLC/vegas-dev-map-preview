/* Landmark: the Rogers Student Center (building C, number 300) of Nevada State University, Henderson, 89002. Outside only. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w20.md (2026-12-23).
   - North and west sides: a Wikimedia Commons photograph of 6 September 2026. The whole north front, the east stair and the walled yard: a picture on the university's own site; the yard's east end: a second photograph of 6 September 2026. Steps of the walls: the university's floor plans of 1 February 2024.
   - Cameras fitted by us to the outline of our own map (open map data).
   - Assumed: the south and east walls (plain, windows where the floor plans have rooms), the roof surface, how far back the screen on the roof runs.
   Campus meters east (x) and north (y) of the week's zero point; heights above the ground at the south-west stair door. */
(function () {
'use strict';
VDMModels.define('L-nsu-student-center', {
  name: 'Rogers Student Center, Nevada State University',
  category: 'Non-Tourism',
  lng: -114.938201, lat: 35.98233,
  clear: 0, rot: 0,
  note: 'North and west sides from a Wikimedia Commons photograph of 6 September 2026 and a picture on the university\'s own site, fitted by us to the outline: good to about 0.3 m. Steps of the walls agree with the university\'s floor plans of 1 February 2024. ' +
    'Assumed: the south and east walls, the roof surface, the depth of the screen on the roof. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeed6', material: { stone: '#7c7568', glass: '#20282d', coat: .3, light: '#ffe6c4' } });
    var OX = -90, OY = -30, H = 0, G = -3.6, q;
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
    var GL = { B: [.92, [0, 0, .26, 1], [.2, 0, .78, .18], [.2, .41, .74, .58], [.2, .82, .76, 1], [.54, .12, .84, .45], [.52, .55, .8, .9]], e: [.78, [0, .1, .24, .6], [.1, 0, .66, .15], [.1, .55, .62, .7], [.48, .33, .7, .62], [.1, .28, .7, .4]], S: [.88, [.06, 0, .7, .17], [.52, .1, .8, .52], [.1, .42, .7, .58], [.02, .5, .3, .9], [.12, .83, .8, 1]], t: [.54, [.1, .1, .34, .95], [0, .54, .5, .7], [.16, 0, .5, .16]], a: [.76, [.1, .55, .6, .7], [.44, 0, .68, .66], [0, .06, .22, .36], [.1, 0, .5, .13], [.1, .28, .5, .4]], '.': [.4, [0, 0, .26, .24]] };
    function word(f, t, x, z, h, n, l) { t.split('').forEach(function (c) { if (c === ' ') { x += f.s * .34 * h; return; } var g = GL[c]; g.slice(1).forEach(function (q) { poly(f, [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]].map(function (e) { return [x + f.s * (e[0] + e[1] * .2) * h, z + e[1] * h]; }), n, l); }); x += f.s * g[0] * h; }); }
    var BLK = B('#4a3830'), BLKD = P('#392b26', .01), TAN = B('#594a36'), STUC = P('#6c5a48', .02), GRAY = P('#55524c', .02), JG = P('#403e3a', .01), DARK = P('#2b2b30', .02), JD = P('#3c3c42', .01), EDGE = P('#75736c', .02), RED = P('#3d2522', .02), ROOF = P('#83877f', .01), FRAME = P('#8d8878', .02), GLASS = P('#1d262b', .03), PANE = P('#3f4d56', .03), LIT = P('#9c8f78', .3, '#ffe6c4'), BLACK = P('#1a1b1d', .01), NAVY = P('#161a22', .01), GOLD = P('#b08a35', .05), STONE = P('#8d8a82', .01), LOUV = P('#36363a', .01), LOUVD = P('#1b1b1e', .005);

    /* ================= the house: a west and an east half, three floors ================= */
    block([[-124.4, -16.7], [-124.4, -44.4], [-82, -44.4], [-82, -16.7]], G, 13.85, .5, GRAY);
    var eh = [[-82, -17.2], [-82, -44.4], [-56.9, -44.4], [-56.9, -17.2]]; block(eh, 5.3, 13.65, .5, TAN); R.walls(ring(eh), G + H, 5.3 + H, BLK, 0);
    var n1 = N(-16.7), n2 = N(-17.2), s1 = S(-44.4), w1 = W(-124.4), e1 = E(-56.9);

    /* the dark box of floors two and three in the north-west corner */
    block([[-124.9, -16], [-124.9, -25.1], [-105, -25.1], [-105, -16]], 4.73, 14.3, .5, DARK);
    var nb = N(-16), wb = W(-124.9), NU = [-121.9, -120.1, -118.3, -116.6, -114.8, -112.9, -111.1, -109.3, -107.5], WU = [-17.8, -19.4, -21, -22.7], ZS = [7, 7.45, 8.05, 8.65, 9.25, 10.85];
    win(nb, -124.75, -105.8, 4.95, 11.55, NU, ZS); win(wb, -16.15, -24.3, 4.95, 11.55, WU, ZS);
    on(nb, -124.7, -105.85, 7.5, 8.6, .11, PANE); on(wb, -16.2, -24.25, 7.5, 8.6, .11, PANE); on(nb, -111.05, -109.4, 9.3, 10.8, .11, LIT); on(nb, -124.9, -124.5, 4.95, 11.55, .19, FRAME); on(wb, -16, -16.4, 4.95, 11.55, .19, FRAME);
    joints(nb, -124.9, -105, 11.6, 14.3, [-119.9, -116.5, -111.3, -107.9], [12.2, 13.4], JD); joints(wb, -16, -25.1, 11.6, 14.3, [-20.4], [12.2, 13.4], JD);
    // the two sunshades of tubes: three slats and a front tube each
    [6.85, 10.4].forEach(function (z) { ledge(nb, -125.8, -105.2, z, z + .1, .75, .95, FRAME); ledge(wb, -15.1, -24.9, z, z + .1, .75, .95, FRAME); [.25, .5].forEach(function (n) { ledge(nb, -125.4, -105.2, z + .02, z + .07, n - .05, n + .05, FRAME); ledge(wb, -15.6, -24.9, z + .02, z + .07, n - .05, n + .05, FRAME); }); });

    /* the brown block porch below it: a beam on piers, the glass foyer behind, the open west end */
    var pf = N(-14.9), pw = W(-128.9);
    on(pf, -128.9, -95.7, 2.75, 4.73, 0, BLK); on(pw, -14.9, -19.6, G, 4.73, 0, BLK); strip([pt(-124.4, -19.6), pt(-128.9, -19.6)].reverse(), G, 4.73, BLK); on(E(-95.7), -16.7, -14.9, G, 4.73, 0, BLK);
    var pr = ring([[-128.9, -14.9], [-128.9, -19.6], [-124.4, -19.6], [-124.4, -16], [-95.7, -16], [-95.7, -14.9]]); cap(pr, 4.73, RED); cap(pr, 2.75, BLKD, true); on(pf, -128.95, -95.65, 4.6, 4.78, .06, RED); on(pw, -14.85, -19.6, 4.6, 4.78, .06, RED);
    [[-128.9, -128], [-124.4, -123.5], [-115.3, -114.3], [-105.7, -104.8], [-96.7, -95.7]].forEach(function (a) { on(pf, a[0], a[1], G, 2.75, 0, BLK); on(W(a[0]), -14.9, -16.7, G, 2.75, 0, BLK); on(E(a[1]), -16.7, -14.9, G, 2.75, 0, BLK); });
    [3.15, 3.55, 3.95, 4.35].forEach(function (z) { on(pf, -128.9, -95.7, z - .1, z + .1, .03, BLKD); }); [-1.4, -.6, .2, 1, 1.8, 2.6, 3.4, 4.2].forEach(function (z) { on(pw, -14.9, -19.6, z - .1, z + .1, .03, BLKD); });
    on(E(-128.5), -19.6, -14.9, G, 2.75, 0, BLK);
    [[-123.5, -115.3], [-114.3, -105.7], [-104.8, -96.7]].forEach(function (a, k) { var m = (a[0] + a[1]) / 2; win(n1, a[0], a[1], G, 2.75, [a[0] + 2.4, m - 1, m, m + 1, a[1] - 2.4], [2.05]); if (k === 1) on(n1, m - .9, m - .1, .1, 1.95, .11, LIT); });
    win(w1, -17.2, -18.9, .9, 2, [], [1.45]);

    /* the west side: tan plaster, two windows on the stair */
    on(w1, -25.1, -32.3, 4.4, 14.4, .02, STUC); on(w1, -16.7, -32.3, G, 4.73, .02, STUC); on(w1, -25.1, -32.3, 14.25, 14.45, .05, EDGE); win(w1, -27.1, -28.9, 9.8, 11.3, [], [], GLASS, BLACK); win(w1, -30.9, -32.1, 9.8, 11.3, [], [], GLASS, BLACK); on(w1, -25.15, -25.2, G, 14.2, .05, JG);
    // the south-west stair tower with its corner window
    block([[-127.4, -32.3], [-127.4, -40.9], [-123.9, -40.9], [-123.9, -32.3]], G, 14.4, .4, GRAY);
    var tn = N(-32.3), tw = W(-127.4), Z14 = [1.2, 2.6, 4, 5.3, 6.8, 8.3, 9.8, 11.3, 12.9]; joints(tn, -127.4, -123.9, G, 14.4, [], Z14, JG); joints(tw, -32.3, -40.9, G, 14.4, [-34.7, -37.8], Z14, JG); joints(S(-40.9), -127.4, -123.9, G, 14.4, [], Z14, JG);
    win(tn, -125.6, -127.25, 5.3, 11.27, [], [6.2, 7.6, 8.5, 10]); win(tw, -32.45, -34.6, 5.3, 11.27, [-33.6], [6.2, 7.6, 8.5, 10]); on(tn, -125, -125.9, -.1, 2.05, .05, BLACK);

    /* the gray middle of the north side with the banner */
    joints(n1, -105, -89.5, 3.4, 13.85, [-91.2, -92.4, -96.7, -100.3, -101.5, -103.6], [4.6, 5.9, 7.4, 9, 10.8, 13.3], JG);
    [[-90.1, -91.6], [-93.2, -96.4, -94.8], [-96.9, -100.1, -98.5], [-101.8, -103.3]].forEach(function (a) { win(n1, a[0], a[1], 9.15, 10.8, a[2] ? [a[2]] : [], [9.6]); win(n1, a[0], a[1], 5.95, 6.5, a[2] ? [a[2]] : [], []); });
    on(n1, -91.3, -102.5, 10.85, 13.2, .14, NAVY); word(N(-16.7), 'Be State.', -93.35, 11.35, 1.35, .18, GOLD);

    /* the glass tower over the entrance under its flat dark lid */
    var tg = N(-15), ts = F([-82.2, -17.4], [-83.4, -15]), tz = []; for (q = 0; q < 14; q++) tz.push(4.1 + q * .78);
    win(tg, -88.3, -83.4, 3.4, 14.5, [-85.85], tz); win(ts, 0, ts.L, 3.4, 14.5, [ts.L / 2], tz); on(W(-88.3), -15, -16.7, G, 14.5, 0, GRAY); on(tg, -83.65, -83.3, G, 14.5, .13, FRAME);
    on(tg, -88.3, -83.4, G, 3.4, .02, GLASS); on(ts, 0, ts.L, G, 3.4, .02, GLASS); [-88.2, -87, -85.85, -84.7, -83.5].forEach(function (u) { on(tg, u - .06, u + .06, G, 3, .1, FRAME); }); on(tg, -88.3, -83.4, 2.05, 2.17, .07, FRAME); on(tg, -86.9, -85.95, .1, 1.95, .06, LIT);
    var lid = [[-89.4, -13.4], [-89.4, -21], [-81.4, -21], [-81.4, -17], [-83.2, -13.4]]; block(lid, 14.45, 15.9, .15, DARK, DARK, ROOF); cap(ring(lid), 14.45, DARK, true);
    var lo = [[-94, -12.8], [-94, -16.7], [-80, -17.2], [-80, -14.4], [-83, -12.8]]; block(lo, 3.1, 3.4, 0, DARK, DARK, LOUV); cap(ring(lo), 3.1, STUC, true);
    win(n1, -88.8, -95.6, G, 3, seq(-88.8, -95.6, 5), [2.1]);

    /* the east half: tan brick above, brown block below, windows as photographed */
    [-2.2, -1.4, -.6, .2, 1, 1.8, 2.6, 3.4, 4.2, 5].forEach(function (z) { on(n2, -56.9, z > -.9 && z < 2.2 ? -76.4 : -82, z - .1, z + .1, .03, BLKD); on(e1, -44.4, -17.2, z - .1, z + .1, .03, BLKD); });
    win(n2, -57.8, -62.6, 8.05, 10.6, [-59.4, -61], [9.05, 9.8]); win(n2, -58, -61.7, 3.9, 6.15, [-59.2, -60.5], [4.7]);
    [[-64.8, -66.3], [-67, -70.2, -68.6], [-70.9, -74, -72.5], [-76.1, -77.7], [-79, -80]].forEach(function (a, k) { win(n2, a[0], a[1], 9.05, 10.6, a[2] ? [a[2]] : [], [9.5]); win(n2, a[0], a[1], 4.9, 6.4, a[2] ? [a[2]] : [], [5.35]); if (k === 2) on(n2, a[0] - .1, a[2] + .1, 5.45, 6.3, .11, LIT); });
    win(n2, -76.5, -80.9, G, 2.1, [-77.6, -78.7, -79.8], []);
    // the east stair tower, a small unit on the roof
    block([[-56.9, -20.6], [-56.9, -27.9], [-53.5, -27.9], [-53.5, -20.6]], G, 15.1, .4, DARK); joints(N(-20.6), -56.9, -53.5, G, 15.1, [], [3.4, 6.4, 9.4, 12.4], JD); joints(E(-53.5), -27.9, -20.6, G, 15.1, [-24.2], [3.4, 6.4, 9.4, 12.4], JD);
    R.box(-64 - OX, -25 - OY, 13.1, 3.4, 2, 1.7, 0, LOUV, ROOF);

    /* the screen of blades round the machines on the roof */
    var sc = [[-124.1, -19.8], [-124.1, -28.4], [-90.4, -28.4], [-90.4, -19.8]]; R.walls(ring(sc), 13.3 + H, 16.4 + H, LOUVD, 0); cap(ring(sc), 15.6, ROOF); [N(-19.8), W(-124.1)].forEach(function (f, k) { for (q = 0; q < 6; q++) on(f, k ? -19.8 : -124.1, k ? -28.4 : -90.4, 14.3 + q * .36, 14.5 + q * .36, .06, LOUV); }); [S(-28.4), E(-90.4)].forEach(function (f, k) { for (q = 0; q < 6; q += 1) on(f, k ? -28.4 : -124.1, k ? -19.8 : -90.4, 14.3 + q * .36, 14.5 + q * .36, .06, LOUV); });

    /* the walled yard to the east: one banded block */
    block([[-53.5, -17], [-53.5, -29.5], [-20.3, -29.5], [-20.3, -17]], G, 5.25, .4, BLK, STONE);
    [-2.2, -1.4, -.6, .2, 1, 1.8, 2.6, 3.4, 4.2, 5].forEach(function (z) { on(N(-17), -53.5, -20.3, z - .1, z + .1, .03, BLKD); on(E(-20.3), -29.5, -17, z - .1, z + .1, .03, BLKD); on(S(-29.5), -53.5, -20.3, z - .1, z + .1, .03, BLKD); });
    on(N(-17), -45.6, -47, G, 1.8, .06, BLACK);

    /* the south side: assumed, plain gray and tan walls, a window to each room of the floor plans; the stair house and the glass way out are on the plans */
    block([[-94.5, -44.4], [-94.5, -48.3], [-88, -48.3], [-88, -44.4]], G, 13.85, .4, GRAY); block([[-88, -44.4], [-88, -47.2], [-82.9, -47.2], [-82.9, -44.4]], G, 3.4, .2, DARK); win(S(-47.2), -87.8, -83.1, G, 2.9, seq(-87.8, -83.1, 4), [2.1]);
    joints(s1, -124.4, -94.5, G, 13.85, [], [4.6, 9, 13.3], JG);
    for (q = 0; q < 6; q++) [9.15, 4.9].forEach(function (z) { var x = -122.5 + q * 4.6; win(s1, x, x + 3, z, z + 1.6, [x + 1.5], []); x = -78.6 + q * 3.6; win(s1, x, x + 2.4, z, z + 1.6, [], []); });
    for (q = 0; q < 6; q++) win(s1, -122.5 + q * 4.6, -119.5 + q * 4.6, .7, 2.3, [], []);
    win(s1, -75, -61, .3, 2.6, seq(-75, -61, 6), []); [-31, -35, -39].forEach(function (y) { win(e1, y, y - 2.4, 9.05, 10.6, [], []); });

    var r = R.finish();
    r.masks = [ring([[-128.9, -14.9], [-88.6, -14.9], [-88.6, -13.4], [-82, -13.4], [-82, -17], [-20.3, -17], [-20.3, -29.5], [-56.9, -29.5], [-56.9, -44.4], [-82.9, -44.4], [-82.9, -48.3], [-94.5, -48.3], [-94.5, -44.4], [-127.4, -44.4]])];
    return r;
  }
});
})();
