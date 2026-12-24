/* Landmark: Buffalo Bill's Resort and Casino, Primm (89019), closed since 7 July 2025 and shown dark. Not a project: no dot, no card.
   Outline: as our own map draws it (open map data). Heights, fronts and colors read by us from photographs (models/notes-zip-w29-b.md),
   the main one taken from the Whiskey Pete's side, west of the house. North and east sides, the arena and the back of both towers: no photograph
   shows them, so they are plain. Nothing glows.
   Meters from the zero point: x east, y north, h up. */
(function () {
'use strict';
VDMModels.define('L-primm-buffalo', {
  name: 'Buffalo Bill\'s',
  category: 'Tourism',
  lng: -115.3845, lat: 35.6150,
  clear: 0, rot: 0,
  note: 'Closed, shown dark. West side as photographed; north and east sides, the arena and the backs of the towers are plain because no photograph shows them. Heights measured in the photographs against the published height of the coaster, good to about a twentieth.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b0a088', glass: '#2a2c31', coat: .3, light: '#ffd9a0' } });
    var P = R.L.paint, i, k;
    var RED = R.L.timber('#6e2a26'), REDP = P('#6a2926', .01), SHING = P('#6b625a', .01), CREAM = P('#b3a78f', .01), WHITE = P('#b9b4aa', .01), PANE = P('#20242b', .01), CONC = P('#93897b', .01),
      SAND = P('#a8967c', .01), SAND2 = P('#b3a084', .01), BROWN = P('#5b4032', .01), DARK = P('#26221f', .01), OCHRE = P('#a8803c', .01), BRICK = R.L.brick('#6f4a3c'), PINK = P('#8f5750', .01), GREEN = P('#6f8060', .01),
      BLUE = P('#6b93b4', .01), HILL = P('#8c4030', .01), SUN = P('#bfa050', .01), GRAY = P('#77736c', .01), UNIT = P('#a39e94', .01), BARN = P('#7a2f33', .01);

    /* a wall frame: s along the front, d out from it, h up */
    function plane(ox, oy, ex, ey, nx, ny) { return { p: function (s, d) { return [ox + ex * s + nx * d, oy + ey * s + ny * d]; }, e: [ex, ey], n: [nx, ny] }; }
    function face(F, q, d, L, back) { K.triangulate(q, []).forEach(function (t) { R.facePoly(t.map(function (v) { return [F.p(v[0], d), v[1]]; }), L, { toward: [F.n[0] * (back ? -1 : 1), F.n[1] * (back ? -1 : 1), 0] }); }); }
    function rect(F, s0, s1, h0, h1, d, L) { R.facePoly([[F.p(s0, d), h0], [F.p(s1, d), h0], [F.p(s1, d), h1], [F.p(s0, d), h1]], L, { toward: [F.n[0], F.n[1], 0] }); }
    /* a window: white frame, dark glass */
    function win(F, s, h, d, w, t) { w = w || 1.9; t = t || 2; rect(F, s - w / 2, s + w / 2, h - t / 2, h + t / 2, d + .06, WHITE); rect(F, s - w / 2 + .33, s + w / 2 - .33, h - t / 2 + .33, h + t / 2 - .33, d + .12, PANE); }
    /* a block with a drawn front: its outline (s, h) pushed back from d1 to d0; the sloping top edges are roof, the upright ones wall */
    function block(F, q, d0, d1, L, o) {
      o = o || {}; face(F, q, d1, L); if (!o.noBack) face(F, q, d0, L, true);
      q.forEach(function (a, m) { var b = q[(m + 1) % q.length], ds = b[0] - a[0], dh = b[1] - a[1]; if (Math.abs(dh) < .01 && ds > 0) return;                  // the underside
        var t = [dh * F.e[0], dh * F.e[1], -ds];
        if (Math.abs(dh) > 4 * Math.abs(ds)) { R.facePoly([[F.p(a[0], d0), a[1]], [F.p(b[0], d0), b[1]], [F.p(b[0], d1), b[1]], [F.p(a[0], d1), a[1]]], L, { toward: t }); return; }
        var f = d1 + (o.eave == null ? .7 : o.eave), g = d0 - (o.noBack ? 0 : .5), top = o.roof || SHING;
        R.facePoly([[F.p(a[0], g), a[1] + .25], [F.p(b[0], g), b[1] + .25], [F.p(b[0], f), b[1] + .25], [F.p(a[0], f), a[1] + .25]], top, { toward: [0, 0, 1] });
        // the pale edge board of the roof
        R.facePoly([[F.p(a[0], f), a[1] - .35], [F.p(b[0], f), b[1] - .35], [F.p(b[0], f), b[1] + .3], [F.p(a[0], f), a[1] + .3]], WHITE, { toward: [F.n[0], F.n[1], 0] }); });
    }
    function ccw(q) { var s = 0; q.forEach(function (u, m) { var v = q[(m + 1) % q.length]; s += u[0] * v[1] - v[0] * u[1]; }); return s > 0; }
    function bar(F, s0, s1, d0, d1, h0, h1, L, rot) { var c = F.p((s0 + s1) / 2, (d0 + d1) / 2); R.box(c[0], c[1], h0, Math.abs(s1 - s0), Math.abs(d1 - d0), h1 - h0, rot, L, L); }

    /* ==== the west tower: stepped gables toward the west ==== */
    var A = plane(-39.2, -111.7, -.2917, -.9565, -.9565, .2917), Z0 = -1.5, F0 = 4.1, FL = 2.63, ROT = Math.atan2(A.e[1], A.e[0]);
    block(A, [[21.4, Z0], [78, Z0], [78, 43.4], [58.4, 54.5], [49, 49], [49, 43.1], [21.4, 27.2]], -22, 0, RED); block(A, [[77.8, Z0], [101, Z0], [101, 22], [77.8, 36.8]], -17.6, -3.6, RED);
    block(A, [[0, Z0], [21.4, Z0], [21.4, 21], [0, 9.3]], -20, -1.2, RED);                                                      // the low part at the north end
    block(A, [[49.4, 40], [72.4, 36], [72.4, 48.7], [59.6, 57.4], [49.4, 50.6]], -21.5, -8, RED);                               // the higher roof behind
    block(A, [[21.4, Z0], [40, Z0], [40, 26.9], [30.8, 33], [21.4, 27]], -.5, 1, RED, { noBack: true });                        // the bay with its own gable
    block(A, [[62.5, 37], [75, 37], [75, 44.3], [68.6, 48.4], [62.5, 44.3]], -3, 1.6, RED, { noBack: true });                   // the small gable at the top
    block(A, [[57.4, 26.2], [83.4, 26.2], [83.4, 34.2], [72.4, 40.4], [57.4, 32.2]], -4, 2.6, RED, { noBack: true });           // the gable that stands on the open frame
    R.facePoly([[A.p(57.4, 0), 26.2], [A.p(83.4, 0), 26.2], [A.p(83.4, 2.6), 26.2], [A.p(57.4, 2.6), 26.2]], CONC, { down: true });
    // the open concrete frame
    [57.4, 66, 74.6, 83.2].forEach(function (s) { bar(A, s - .5, s + .5, 2.2, 3.2, Z0, 34, CONC, ROT); });
    [33.5, 25.6, 23.2, 15.4, 7.4].forEach(function (h) { bar(A, 57, 83.8, 2.4, 3.1, h, h + .8, CONC, ROT); });
    [25.6, 15.4, 7.4].forEach(function (h) { [57.4, 83.2].forEach(function (s) { bar(A, s - .4, s + .4, s > 80 ? -3.6 : 0, 2.4, h, h + .8, CONC, ROT); }); });
    rect(A, 69.6, 71.6, Z0, 26, .08, DARK); rect(A, 69.6, 71.6, 26.4, 37, 2.7, DARK);                                           // the dark shaft in the middle
    // windows, floor by floor, under the slopes
    function rows(F, S, d, top, k0, k1) { S.forEach(function (s) { for (var j = k0 || 0; j <= (k1 == null ? 20 : k1); j++) { var h = F0 + FL * j; if (h + 1.7 > top(s)) break; win(F, s, h, d); } }); }
    rows(A, [23.8, 28.3, 32.9, 37.4], 1, function () { return 27.6; });
    for (i = 0; i < 6; i++) win(A, 24.6 + i * 2.5, 28.7, 1, 2.1, 1.9);
    var slope = function (s) { return s < 49 ? 27.2 + (s - 21.4) * .576 : s < 78 ? 40.5 : 22 + (101 - s) * .64; };
    rows(A, [42.4, 46.8, 51.2, 55.4], 0, slope);
    rows(A, [59.8, 63.4, 67.4, 73.8, 77.2], 0, function () { return 26; });
    rows(A, [59.8, 63.4, 67.4, 73.8, 77.6, 81.2], 2.6, function (s) { return s < 61 || s > 80 ? 33.5 : 38; }, 9, 12);
    rows(A, [83.9, 87, 90.8, 95, 98.9], -3.6, slope);
    rows(A, [6.5, 12, 17.6], -1.2, function (s) { return 9.3 + s * .546; });
    // the big window group under the top gable
    [50.6, 53.1, 55.6, 58.1, 60.6].forEach(function (s) { win(A, s, 42, 0, 2.2, 2.9); });
    face(A, [[53.6, 43.8], [62.4, 43.8], [62.2, 45], [58.4, 49.2], [54.2, 45.4]], .06, WHITE);
    [[54.2, 55.6, 45.2, 46.3], [56, 57.5, 46.6, 48.2], [57.9, 59.3, 48.4, 47.8], [59.7, 61.1, 47.2, 45.8]].forEach(function (q) { face(A, [[q[0], 44.1], [q[1], 44.1], [q[1], q[3]], [q[0], q[2]]], .12, PANE); });
    rect(A, 64, 73.4, 40.9, 43.4, 1.66, WHITE); for (i = 0; i < 4; i++) rect(A, 64.3 + i * 2.3, 66.2 + i * 2.3, 41.2, 43.1, 1.72, PANE);
    // the white lattice turret beside the higher roof
    var T = [[75, -13], [79.4, -13], [79.4, -8.6], [75, -8.6]].map(function (q) { return A.p(q[0], q[1]); }), tx = (T[0][0] + T[2][0]) / 2, ty = (T[0][1] + T[2][1]) / 2;
    R.box(tx, ty, 34, 4, 4, 15, ROT, REDP, REDP); T.forEach(function (q) { R.member([q[0], q[1], 34], [q[0], q[1], 49], .55, .55, WHITE); });
    for (k = 0; k < 4; k++) { var a = T[k], b = T[(k + 1) % 4]; [38, 43.4, 48.8].forEach(function (h) { R.member([a[0], a[1], h], [b[0], b[1], h], .4, .4, WHITE); });
      [[38, 43.4], [43.4, 48.8]].forEach(function (z) { R.member([a[0], a[1], z[0]], [b[0], b[1], z[1]], .25, .25, WHITE); R.member([a[0], a[1], z[1]], [b[0], b[1], z[0]], .25, .25, WHITE); }); }
    R.gable(tx, ty, 4.8, 5, ROT + Math.PI / 2, 49, 2.9, SHING, { pediment: REDP });
    // its rear wing toward the east: only the outline is known, so plain walls and a flat roof
    var WING = [[-39.7, -191.5], [-7.8, -198.8], [-5.9, -187.2], [-9.8, -186.2], [-8.3, -178.5], [-34.8, -171.7]]; R.walls(WING, Z0, 18, RED); R.cap(WING, [], 17.6, R.L.roof(.6, ROT, 0));

    /* ==== the east tower: a long roof with two gabled fronts, a stair block at its north end, a second leg to the south-west ==== */
    var B = plane(1.3, -95.2, .4524, -.8918, -.8918, -.4524), RB = Math.atan2(B.e[1], B.e[0]);
    function leg(q, y, h) { // four corners: 0-1 the front, 2-3 the back; the ridge runs along the middle
      if (!ccw(q)) q = [q[1], q[0], q[3], q[2]];
      R.walls(q, Z0, y, RED); var m0 = [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2], m1 = [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2], c = [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, y];
      R.facePoly([[q[0], y], [q[1], y], [m1, y + h], [m0, y + h]], SHING); R.facePoly([[q[2], y], [q[3], y], [m0, y + h], [m1, y + h]], SHING);
      R.facePoly([[q[3], y], [q[0], y], [m0, y + h]], RED, { from: c }); R.facePoly([[q[1], y], [q[2], y], [m1, y + h]], RED, { from: c });
    }
    var LEG1 = [B.p(-8.8, 0), B.p(61.9, 0), B.p(76.5, -20), B.p(-8.8, -20)], LEG2 = [[29.3, -150.4], [16.3, -174.6], [33.6, -186.2], [53.9, -154.7]];
    leg(LEG1, 36.3, 4); leg(LEG2, 33.6, 5);
    [[-6.4, 20.8, 31.7, 39.7], [27.3, 54.5, 31.4, 39.4]].forEach(function (g) {
      var c = (g[0] + g[1]) / 2, st = (g[1] - g[0] - 2.4) / 6; block(B, [[g[0], Z0], [g[1], Z0], [g[1], g[2]], [c, g[3]], [g[0], g[2]]], -9, 1.2, RED, { noBack: true });
      for (var m = 0; m < 7; m++) { var s = g[0] + 1.2 + st * m, w = m == 0 || m == 6 ? 8 : m == 1 || m == 5 ? 9 : m == 2 || m == 4 ? 10 : 11; for (var j = 0; j <= w; j++) if (!(m == 3 && j > 10)) win(B, s, F0 + FL * j, 1.2); }
      face(B, K.circle(c, g[3] - 2.1, 1.05, 10), 1.3, WHITE); });
    block(B, [[21.4, 24], [26.6, 24], [26.6, 36.4], [24, 38.2], [21.4, 36.4]], -9, .5, REDP, { noBack: true }); win(B, 24, 34.6, .5, 3); win(B, 24, 31.6, .5, 3);
    [[21, 27.1], [-9, -5.6]].forEach(function (q) { bar(B, q[0], q[1], 0, 1.9, 28.2, 29.5, WHITE, RB); });
    // the stair block
    var SB = [B.p(-22.1, .4), B.p(-8.8, .4), B.p(-8.8, -11.5), B.p(-22.1, -11.5)], sc = B.p(-15.4, -5.5); if (!ccw(SB)) SB.reverse(); R.walls(SB, 10, 42.2, RED); R.hip(sc[0], sc[1], 14.4, 13, RB, 42.2, 3.7, SHING);
    for (i = 1; i <= 13; i++) win(B, -12.8, F0 + FL * i, .4, 1.6, 1.7);
    // the south end of the second leg, whose top rows show in the main photograph
    var el = Math.hypot(17.3, 11.6), E = plane(16.3, -174.6, 17.3 / el, -11.6 / el, -11.6 / el, -17.3 / el);
    for (i = 0; i < 5; i++) for (k = 8; k < 11; k++) win(E, 2.6 + i * 3.9, F0 + FL * k + .6, 0);

    /* ==== the casino: sand walls, a pale flat roof with its machines ==== */
    var HW = 17.4, MAIN = [[-78, -39], [-78, -102.5], [-75.8, -102], [-57.5, -110.2], [-48.8, -105.9], [-46.4, -111.2], [-40.6, -108.3], [-39.2, -111.7], [-17.5, -110.2], [-26.2, -92.8], [.4, -80.2], [1.3, -95.2], [24.5, -97.1], [39.9, -89.4], [30.8, -68.6], [41.4, -38.1], [53.9, -31.8], [38, -2.7], [44.7, 1.6], [42.8, 5], [48.6, 7.9], [45.7, 13.2], [57.3, 18.6],
      [48.1, 37.4], [34.1, 30.2], [25.5, 47.1], [39.4, 53.9], [32.2, 67.9], [-39.7, 67.4], [-47.4, 83.9], [-64.7, 75.2], [-64.7, 67], [-87.4, 67.4], [-88.4, 51], [-81.6, 48.1], [-82.6, 29.7], [-109.6, 16.6], [-104, -12]];
    var ARENA = [[62.6, -27.4], [41.4, -38.1], [30.8, -68.6], [39.9, -89.4], [90.1, -105.4], [94.9, -114.6], [115.6, -104.4], [111.8, -95.7], [112.7, -95.2], [122.9, -64.7], [121.9, -61.8], [131.5, -58.4], [120.9, -39.1], [111.3, -44.4]];
    [MAIN, ARENA].forEach(function (q) { R.walls(q, Z0, HW, SAND); R.cap(q, [], HW - .7, R.L.roof(.18, .5, 0, 1)); R.band(q, K.offset(q, .45), HW, HW, SAND2); });
    function inside(p, q) { var c = false; for (var n = 0, m = q.length - 1; n < q.length; m = n++) { var a = q[n], b = q[m]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
    [[-66, -92], [-62, -70], [-50, -88], [-58, -45], [-44, -60], [-38, -78], [-30, -48], [-22, -66], [-12, -40], [-64, -22], [-46, -30], [-70, 4], [-50, 0], [-32, -14], [-74, 34], [-56, 24], [-36, 20], [-18, 34], [2, 44], [22, 34], [-60, 52], [-34, 54], [-8, 58], [14, 8], [30, -20], [34, 14], [18, -44], [16, -66], [60, -50], [76, -88], [98, -58], [104, -84]].forEach(function (q, n) {
      if (!inside(q, MAIN) && !inside(q, ARENA)) return; var w = 2.6 + R.rand() * 4.4, d = 2.2 + R.rand() * 2.6, h = 1.2 + R.rand() * 1.5; R.box(q[0], q[1], HW - .7, w, d, h, n % 2 ? 0 : .46, n % 3 ? UNIT : GRAY, n % 3 ? UNIT : GRAY); });
    // the wedge-shaped house the lift comes out of
    var W = plane(-13.2, 25, .4775, -.8786, -.8786, -.4775); block(W, [[0, HW - 1], [17.3, HW - 1], [17.3, 24.4], [0, 17.4]], -2.6, 2.6, SAND2, { roof: SAND2, eave: 0 });
    var W2 = plane(-4.9, 9.8, .8786, .4775, .4775, -.8786); rect(W2, -1.6, 1.6, HW, 21.6, .08, DARK);

    /* ==== the round-topped name board on the west wall ==== */
    var V = plane(-78, -52.2, 0, -1, -1, 0), cx = 19.2, HA = 9.6, HR = (19.2 * 19.2 + HA * HA) / (2 * HA), base = 17.1, arc = function (r, a) { return [cx + Math.sin(a) * r, base + HA - HR + Math.cos(a) * r]; }, AM = Math.asin(19.2 / HR), q = [];
    for (i = 0; i <= 14; i++) q.push(arc(HR, AM - i / 14 * 2 * AM));
    face(V, q, .5, BLUE); face(V, q, -.5, CREAM, true); for (i = 0; i < 14; i++) R.facePoly([[V.p(q[i][0], -.5), q[i][1]], [V.p(q[i + 1][0], -.5), q[i + 1][1]], [V.p(q[i + 1][0], .5), q[i + 1][1]], [V.p(q[i][0], .5), q[i][1]]], CREAM, { toward: [0, 0, 1] });
    face(V, [[1.2, base], [37.2, base], [36.4, base + .8], [2, base + .8]], .56, HILL);
    face(V, [[11.5, base + .8], [16.5, base + 2.5], [18, base + 1.8], [21, base + 4.1], [23.6, base + 2.4], [25, base + 3.1], [27.8, base + .8]], .56, HILL); face(V, K.circle(23.6, base + 4.2, .75, 10), .56, SUN);
    for (i = 0; i < 12; i++) { var t0 = Math.PI * (i / 12 - .5), t1 = Math.PI * ((i + 1) / 12 - .5), e = function (t, r) { return [cx + Math.sin(t) * (14.6 + r), base - .9 + Math.cos(t) * (6.6 + r)]; }; face(V, [e(t0, 0), e(t0, .5), e(t1, .5), e(t1, 0)], .6, CREAM); face(V, [e(t0, .5), e(t0, .75), e(t1, .75), e(t1, .5)], .6, HILL); }
    // the name follows the round edge, letter by letter
    // (the letters are drawn, the same shapes as on the feathered sign)
    var GL = {
      B: [.78, [[0, 0], [.6, 0], [.73, .08], [.78, .25], [.72, .43], [.6, .52], [.7, .61], [.73, .77], [.67, .93], [.55, 1], [0, 1], [0, .9], [.08, .88], [.08, .12], [0, .1]], [[[.3, .59], [.3, .89], [.45, .88], [.51, .74], [.45, .6]], [[.3, .11], [.3, .47], [.47, .45], [.55, .28], [.48, .13]]]],
      U: [.76, [[0, 1], [0, .9], [.07, .87], [.07, .3], [.14, .08], [.3, -.02], [.5, -.02], [.64, .1], [.69, .3], [.69, .87], [.76, .9], [.76, 1], [.46, 1], [.46, .9], [.54, .87], [.54, .3], [.48, .15], [.37, .12], [.3, .18], [.28, .3], [.28, .87], [.35, .9], [.35, 1]]],
      F: [.68, [[0, 0], [.4, 0], [.4, .1], [.3, .12], [.3, .44], [.42, .44], [.46, .33], [.54, .33], [.54, .68], [.46, .68], [.42, .57], [.3, .57], [.3, .87], [.5, .87], [.6, .68], [.68, .68], [.68, 1], [0, 1], [0, .9], [.08, .88], [.08, .12], [0, .1]]],
      A: [.86, [[0, 0], [.3, 0], [.3, .09], [.21, .11], [.25, .26], [.52, .26], [.56, .11], [.48, .09], [.48, 0], [.86, 0], [.86, .09], [.79, .11], [.54, 1], [.32, 1], [.08, .11], [0, .09]], [[[.28, .38], [.385, .74], [.49, .38]]]],
      L: [.7, [[0, 0], [.7, 0], [.7, .36], [.62, .36], [.52, .13], [.3, .12], [.3, .88], [.4, .9], [.4, 1], [0, 1], [0, .9], [.08, .88], [.08, .12], [0, .1]]],
      I: [.4, [[0, 0], [.4, 0], [.4, .1], [.31, .12], [.31, .88], [.4, .9], [.4, 1], [0, 1], [0, .9], [.09, .88], [.09, .12], [0, .1]]],
      S: [.7, [[0, .3], [0, 0], [.08, 0], [.12, .07], [.3, -.02], [.5, 0], [.65, .12], [.7, .28], [.64, .43], [.5, .54], [.28, .66], [.24, .77], [.3, .88], [.42, .89], [.52, .8], [.56, .7], [.64, .7], [.64, 1], [.56, 1], [.52, .95], [.38, 1.02], [.2, .99], [.07, .87], [.04, .72], [.1, .57], [.24, .46], [.44, .35], [.5, .24], [.42, .12], [.28, .1], [.16, .16], [.08, .3]]],
      '\'': [.3, [[.05, .62], [.18, .7], [.26, .84], [.24, .97], [.12, 1], [.02, .93], [.03, .83], [.12, .8], [.12, .73]]]
    };
    GL.O = [.72, K.circle(.36, .5, .5, 16).map(function (q) { return [.36 + (q[0] - .36) * .74, q[1]]; }), [K.circle(.36, .5, .36, 12).map(function (q) { return [.36 + (q[0] - .36) * .5, q[1]]; }).reverse()]];
    var NAME = 'BUFFALO BILL\'S', ADV = { ' ': .5, I: .62, '\'': .45 }, tot = 0, at = 0; NAME.split('').forEach(function (c) { tot += ADV[c] || 1; });
    NAME.split('').forEach(function (c) { var w = ADV[c] || 1, t = ((at + w / 2) / tot - .5) * 2 * (AM - .1); at += w; if (c === ' ') return;
      var g = GL[c], p = arc(HR - 1.85, t), ct = Math.cos(t), sn = Math.sin(t), f = function (v) { var x = (v[0] / g[0] - .5) * (c === 'I' ? 1.15 : c === '\'' ? .7 : 2.15), z = (v[1] - .5) * 2.5; return [p[0] + x * ct + z * sn, p[1] - x * sn + z * ct]; };
      K.triangulate(g[1].map(f), (g[2] || []).map(function (h) { return h.map(f); })).forEach(function (q3) { R.facePoly(q3.map(function (v) { return [V.p(v[0], .57), v[1]]; }), WHITE, { toward: [V.n[0], V.n[1], 0] }); }); });

    /* ==== the little western street in front, on top of the entrance floor ==== */
    var POD = [[-78, -43.8], [-98.5, -56.5], [-92.2, -71], [-96.6, -72.5], [-102.3, -90.8], [-98, -99.1], [-81.1, -103.9], [-78, -102.5]]; if (!ccw(POD)) POD.reverse(); R.walls(POD, Z0, 8.2, SAND); R.cap(POD, [], 8.2, P('#8f887c', .01));
    var S = plane(-88, 0, 0, -1, -1, 0), HP = Math.PI / 2;                                           // s = meters south of the zero line, d = meters west of x -88
    function shop(s0, s1, h, d, L, o) { o = o || {}; bar(S, s0, s1, -9, d, 8.2, h, L, HP); if (!o.plain) rect(S, s0, s1, h - .55, h, d + .1, o.trim || WHITE);
      for (var m = 0; m < (o.n || 3); m++) { var s = s0 + (s1 - s0) * (m + .5) / (o.n || 3); [0, 1].forEach(function (f) { if (f || !o.one) rect(S, s - .5, s + .5, 9 + f * (h - 8.2) * .5, 9 + f * (h - 8.2) * .5 + (h - 8.2) * .27, d + .08, PANE); }); } }
    shop(47.6, 54, 12.5, 1, OCHRE, { n: 4 }); shop(50, 54.2, 14.7, -3, WHITE, { n: 2, one: 1 }); shop(54.2, 59.4, 15, 2, WHITE, { trim: GREEN });
    shop(59.4, 69.6, 14.4, 1, BRICK, { n: 4, plain: 1 }); block(S, [[63.4, 14.3], [69.8, 14.3], [66.6, 17.1]], -9, 1.4, BRICK, { noBack: true }); bar(S, 59.4, 69.6, 1, 2.6, 11.3, 11.6, SHING, HP);
    shop(71.4, 77.4, 13.2, -1, GRAY, { n: 2, one: 1 }); block(S, [[84.2, 12], [90.2, 12], [90.2, 15], [87.2, 16.8], [84.2, 15]], -9, -2, BLUE, { noBack: true });
    // the mission front that stands on the ground, with its tall arched window
    block(S, [[80.4, Z0], [90.2, Z0], [90.2, 12.9], [88.6, 13.6], [87, 15.3], [85.3, 15.8], [83.6, 15.3], [82, 13.6], [80.4, 12.9]], 12, 15, CREAM, { roof: BROWN, eave: .15 }); bar(S, 80.4, 90.2, -9, 12, 8.2, 12.6, SAND2, HP);
    q = [[82.4, 4.6], [88.2, 4.6], [88.2, 9.4]]; for (i = 1; i < 8; i++) q.push([85.3 + 2 * Math.cos(i / 8 * Math.PI), 9.8 + 2.4 * Math.sin(i / 8 * Math.PI)]); q.push([82.4, 9.4]); face(S, q, 15.08, BROWN);
    [83.4, 84.7, 86, 87.3].forEach(function (s) { rect(S, s - .42, s + .42, 5, 9.3, 15.14, PANE); });
    shop(90.6, 95.6, 15.3, 1, PINK, { n: 4, one: 1 }); shop(95.8, 101.8, 12.8, 1, WHITE, { trim: GREEN }); block(S, [[96.9, 12.6], [100.7, 12.6], [100.4, 14.4], [98.8, 15.5], [97.2, 14.4]], -6, 1.3, WHITE, { noBack: true, roof: GREEN, eave: .1 }); rect(S, 98.4, 99.2, 11.2, 14.2, 1.36, PANE);
    var G = plane(-66, 0, 0, -1, -1, 0); block(G, [[94.6, Z0], [103.6, Z0], [103.6, 12.2], [99.1, 13.4], [94.6, 12.2]], -4, 11.5, BARN, { eave: .1, roof: GRAY }); [[97, 11, 1.5, 1.4], [101, 11.2, 1.6, 1.6], [101, 8.4, 2.4, 1.8], [97, 8.4, 1.5, 2]].forEach(function (w) { win(G, w[0], w[1], 11.5, w[2], w[3]); });
    bar(S, 57, 79.8, 6, 14.2, 7.9, 8.2, CONC, HP); rect(S, 57, 79.8, 8.2, 9, 14.2, WHITE);            // the pale rail along the front
    // the drive-in roof before the doors, on columns
    bar(S, 53.6, 70.6, 15.5, 31, 6, 7.4, SAND, HP); [54.6, 69.6].forEach(function (s) { [17, 30].forEach(function (d) { var c = S.p(s, d); R.box(c[0], c[1], Z0, .9, .9, 6 - Z0, 0, SAND, SAND, true); }); }); rect(S, 58, 69, -.2, 5, 10.6, DARK);

    /* ==== the rock of the log flume: stepped, tan and orange ==== */
    var ROCK = [P('#86705c', .01), P('#766150', .01), P('#93806c', .01), P('#665447', .01)];
    function hit(C, q, t) { var dx = Math.cos(t), dy = Math.sin(t), best = 6; q.forEach(function (a, m) { var b = q[(m + 1) % q.length], ex = b[0] - a[0], ey = b[1] - a[1], D = dx * ey - dy * ex; if (Math.abs(D) < 1e-6) return; var s = ((a[0] - C[0]) * ey - (a[1] - C[1]) * ex) / D, w = ((a[0] - C[0]) * dy - (a[1] - C[1]) * dx) / D; if (s > 0 && w >= 0 && w <= 1) best = Math.max(best, s); }); return best; }
    function rock(C, poly, N, LV, jr, jh) {
      var g = LV.map(function (l, m) { var o = []; for (var n = 0; n < N; n++) { var t = n / N * 2 * Math.PI, r = hit(C, poly, t) * l[0] * (m > 1 ? 1 + (R.rand() - .5) * jr : 1), h = l[1] + (m > 0 ? (R.rand() - .5) * jh : 0); o.push([[C[0] + Math.cos(t) * r, C[1] + Math.sin(t) * r], h]); } return o; });
      for (var m = 0; m < g.length - 1; m++) for (var n = 0; n < N; n++) { var a = g[m][n], b = g[m][(n + 1) % N], c = g[m + 1][(n + 1) % N], d = g[m + 1][n], L = ROCK[(R.rand() * 4) | 0], f = { from: [C[0], C[1], Math.min(a[1], d[1]) - 6] }; if (R.rand() < .5) { R.facePoly([a, b, c], L, f); R.facePoly([a, c, d], L, f); } else { R.facePoly([a, b, d], L, f); R.facePoly([b, c, d], L, f); } }
      var tp = g[g.length - 1]; for (n = 0; n < N; n++) R.facePoly([tp[n], tp[(n + 1) % N], [[C[0], C[1]], LV[LV.length - 1][1] + .8]], ROCK[n % 3]);
    }
    var M1 = [[-109.6, 16.6], [-118.3, 35.5], [-144.3, 36.9], [-157.8, 35.5], [-159.7, 40.8], [-175.7, 31.1], [-174.2, 28.2], [-179.5, 18.1], [-182.9, 15.6], [-176.1, -3.7], [-161.7, -8.1], [-153.5, -7.6], [-147.2, -5.2], [-138, -20.2], [-124.5, -29.9], [-112, -28]];
    rock([-146, 14], M1, 26, [[1, Z0], [.98, 6.8], [.86, 8], [.8, 12.8], [.62, 13.9], [.5, 17.8], [.3, 19], [.2, 24]], .2, 1.8);
    var M2 = [[-126, -29.5], [-119.7, -30.3], [-113, -31.8], [-104.3, -35.7], [-94.6, -33.7], [-85.5, -42], [-78.7, -39.1], [-76, -30], [-92, -8], [-112, -6]];
    rock([-103, -20], M2, 20, [[1, Z0], [.97, 8.6], [.86, 10], [.8, 15.4], [.55, 17.2]], .16, 1.8);
    // two dark openings at its foot, a bare flag pole on top, two little houses on its south side
    var O1 = plane(-182.9, 15.6, .3324, -.9431, -.9431, -.3324); face(O1, [[2, Z0], [8, Z0], [7.6, 4], [5.6, 5], [2.6, 4.2]], .5, DARK); face(O1, [[12.5, Z0], [16.5, Z0], [16.2, 3.6], [13, 4.2]], .5, DARK);
    R.member([-146, 14, 23], [-146, 14, 30.6], .22, .22, WHITE);
    R.box(-128, -26.5, 0, 10, 6, 10.6, -.6, OCHRE, OCHRE); R.gable(-128, -26.5, 11, 7.4, -.6, 10.6, 2, SHING, { pediment: OCHRE }); R.box(-110, -30, 5, 8.6, 6, 9, -.4, WHITE, WHITE); R.gable(-110, -30, 9.6, 7.2, -.4, 14, 2.6, SHING, { pediment: WHITE });
    var Y1 = plane(-128, -26.5, .8253, -.5646, -.5646, -.8253); [-2.4, 1.8].forEach(function (s) { rect(Y1, s - 1.2, s + 1.2, 7.8, 9.8, 3.06, DARK); });

    var r = R.finish();
    r.masks = [[[-45.7, -41], [-32.7, -41], [-32.7, -29.1], [-45.7, -29.1]], [[73, -74.3], [86, -74.3], [86, -60], [73, -60]]];
    r.plants = [K.offset(MAIN, -4), K.offset(ARENA, -3), K.offset(M1, -2), LEG1, LEG2, WING, POD, [A.p(-2, -23), A.p(103, -23), A.p(103, 7), A.p(-2, 7)]].map(function (q) { return ccw(q) ? q : q.slice().reverse(); });
    return r;
  }
});
})();
