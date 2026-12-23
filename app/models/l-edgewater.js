/* Landmark: Edgewater Hotel and Casino, Casino Drive, Laughlin. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w14.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The tall tower is drawn 20.5 m deep, as three photographs show it; the map's outline says 30 m.
   - Heights, windows, signs: read by us from three photographs (June 2008, September 2013, September 2018), good to about 1 m on the tower, 2 m elsewhere.
   - Colors: the daylight pictures of 2008 and 2018.
   - West side of the tall tower, the long sides of the small one, the casino's land side and roofs: drawn plainly, assumed.
   Metres east (x) and north (y) of the point -114.571453, 35.161428 (ZX, ZY = that point in the measuring frame). */
(function () {
'use strict';
VDMModels.define('L-edgewater', {
  name: 'Edgewater Hotel and Casino',
  category: 'Tourism',
  lng: -114.571453, lat: 35.161428,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Heights, window rows and signs fitted by us on photographs of 2008, 2013 and 2018, good to about 1 m on the tall tower and 2 m elsewhere. ' +
    'Assumed: the west side of the tall tower, the long sides of the small one, the land side of the casino, all roofs. The boat docks are not drawn.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#aba79d', glass: '#2a2c31', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, i, k, ZX = 229, ZY = 436, DZ = 11.3;
    var WALL = P('#a5a096', .02), RIB = P('#aeaaa0', .02), WHITE = P('#aba79f', .02), WHITE2 = P('#97938a', .02), PANE = P('#2f3237', .02), PANE2 = P('#3d3f43', .02), LIT = P('#8c7f69', .16, '#ffe6c4'), BLUE = P('#2f5a74', .03), BOX = P('#2b4854', .01), PALE = P('#7d959f', .02), TILE = P('#3f6674', .03), RED = P('#6b2322', .02),
      ROOF = P('#85817a', .01), UNIT = P('#77756f', .01), DARK = P('#1d1c1c', .01), RAIL = R.L.mesh('#4f7482', .45, .3);
    function G(q) { return [q[0] - ZX, q[1] - ZY]; }
    function gs(r) { return r.map(G); }
    function strip(pts, z0, z1, L) { R.walls(gs(pts), z0 + DZ, z1 + DZ, L, 0, 0, true); }                    // faces the right of its direction
    function wall(r, z0, z1, L) { R.walls(K.orient(gs(r), true), z0 + DZ, z1 + DZ, L, 0); }
    function cap(r, z, L, down) { var q = K.orient(gs(r), true); if (down) R.cap(q, [], z + DZ, L, true); else R.asRoof(function () { R.cap(q, [], z + DZ, L); }); }
    function block(r, z0, z1, L, T) { wall(r, z0, z1, L); var q = K.orient(gs(r), true), n = K.offset(q, .4); R.asRoof(function () { R.band(q, n, z1 + DZ, z1 + DZ, L); R.walls(n.slice().reverse(), z1 - .6 + DZ, z1 + DZ, WHITE2, 0); R.cap(n, [], z1 - .6 + DZ, T || ROOF); }); }
    function rect(x0, x1, y0, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
    function poly(pts, L, o) { R.facePoly(pts.map(function (q) { return [G(q), q[2] + DZ]; }), L, o); }
    var seed = 5; function rnd() { seed = (seed * 1103 + 12345) % 65521; return seed / 65521; } function glass() { var t = rnd(); return t < .033 ? LIT : t < .4 ? PANE2 : PANE; }
    // a wall as a line A to B, outside on the right: at(a, o) = a metres along, o metres out
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; return { l: l, d: d, n: [d[1], -d[0]], at: function (a, o) { return [A[0] + d[0] * a + d[1] * (o || 0), A[1] + d[1] * a - d[0] * (o || 0)]; } }; }
    function on(w, a, b, z0, z1, L, o) { strip([w.at(a, o == null ? .06 : o), w.at(b, o == null ? .06 : o)], z0, z1, L); }
    // a ledge standing out from a wall: front, top, underside, two ends
    function ledge(w, a, b, z0, z1, o, L, T) { on(w, a, b, z0, z1, L, o); strip([w.at(a, 0), w.at(a, o)], z0, z1, L); strip([w.at(b, o), w.at(b, 0)], z0, z1, L); var r = [w.at(a, 0), w.at(a, o), w.at(b, o), w.at(b, 0)]; cap(r, z1, T || L); cap(r, z0, WHITE2, true); }
    var bar = function (a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }, SD = [bar(0, .3, 0, 1), bar(.7, 1, 0, 1)], GL = {
      E: [bar(0, .3, 0, 1), bar(0, 1, .8, 1), bar(0, .85, .41, .59), bar(0, 1, 0, .2)], D: [bar(0, .3, 0, 1), bar(0, .88, .8, 1), bar(0, .88, 0, .2), bar(.7, 1, .1, .9)], G: [bar(0, .3, 0, 1), bar(0, 1, .8, 1), bar(0, 1, 0, .2), bar(.7, 1, 0, .52), bar(.5, 1, .38, .52)],
      W: [[[0, 1], [.26, 1], [.38, 0], [.16, 0]], [[.16, 0], [.38, 0], [.6, .8], [.42, .8]], [[.62, 0], [.84, 0], [.58, .8], [.4, .8]], [[.74, 1], [1, 1], [.84, 0], [.62, 0]]], A: SD.concat([bar(0, 1, .8, 1), bar(.2, .8, .36, .54)]), T: [bar(0, 1, .8, 1), bar(.35, .65, 0, 1)],
      R: [bar(0, .3, 0, 1), bar(0, .9, .8, 1), bar(0, .9, .38, .56), bar(.68, 1, .46, .92), [[.42, .42], [.74, .42], [1, 0], [.68, 0]]], H: SD.concat([bar(.2, .8, .41, .59)]), O: SD.concat([bar(.2, .8, .8, 1), bar(.2, .8, 0, .2)]), L: [bar(0, .3, 0, 1), bar(0, 1, 0, .2)], C: [bar(0, .3, 0, 1), bar(0, 1, .8, 1), bar(0, 1, 0, .2)],
      S: [bar(0, 1, .8, 1), bar(0, .3, .45, .9), bar(0, 1, .41, .59), bar(.7, 1, .1, .55), bar(0, 1, 0, .2)], I: [bar(.33, .67, 0, 1)], N: SD.concat([[[0, 1], [.32, 1], [1, 0], [.68, 0]]]) };
    function word(w, s, a, b, z, h, L, o) { var n = s.length, p = (b - a) / n, f = { toward: [w.n[0], w.n[1], 0] }; s.split('').forEach(function (c, q) { (GL[c] || []).forEach(function (g, j) { poly(g.map(function (t) { return w.at(a + p * (q + .1 + .78 * t[0]), (o || .3) + .008 * j).concat(z + t[1] * h); }), L, f); }); }); }

    /* ================= the tall tower: 21 columns of windows between ribs, 26 floors, a flared cornice ================= */
    var X0 = 223.5, X1 = 244, Y0 = 394.1, Y1 = 478.3, ZB = -19, C0 = 396.35, CD = 3.96, RR = 2.57, ZW = 56.5;
    wall(rect(X0, X1, Y0, Y1), ZB, 57.4, WALL);
    var EF = line([X1, Y0], [X1, Y1]), WF = line([X0, Y1], [X0, Y0]), SF = line([X0, Y0], [X1, Y0]), NF = line([X1, Y1], [X0, Y1]);
    [EF, WF].forEach(function (w, n) { var c0 = n ? Y1 - C0 - 20 * CD : C0 - Y0;
      for (i = 0; i <= 21; i++) { var a = c0 + CD * (i - .5), a0 = i ? a - .85 : 0, a1 = i < 21 ? a + .85 : w.l; on(w, a0, a1, i && i < 21 && !n && i < 5 ? -6 : -9.2, 57.4, RIB, .55); strip([w.at(a1, .55), w.at(a1, 0)], -9.2, 57.4, WHITE2); strip([w.at(a0, 0), w.at(a0, .55)], -9.2, 57.4, WHITE2); }
      for (i = 0; i < 21; i++) for (k = 0; k < 26; k++) { if (!n && k > 23 && i < 4) continue; var z = ZW - RR * k; on(w, c0 + CD * i - .85, c0 + CD * i + .85, z - 1.5, z, glass()); } });
    // cornice: the walls flare out to a flat rim
    var IN = K.orient(gs(rect(X0, X1, Y0, Y1)), true), OUT = K.offset(IN, -1.2); IN.forEach(function (p, n) { var q = IN[(n + 1) % 4], a = OUT[n], b = OUT[(n + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]); R.facePoly([[p, 57.4 + DZ], [q, 57.4 + DZ], [b, 58.6 + DZ], [a, 58.6 + DZ]], WHITE, { toward: [(q[1] - p[1]) / l, -(q[0] - p[0]) / l, -1] }); }); R.walls(OUT, 58.6 + DZ, 59.6 + DZ, WHITE, 0); var RI = K.offset(OUT, .6); R.asRoof(function () { R.band(OUT, RI, 59.6 + DZ, 59.6 + DZ, WHITE); R.walls(RI.slice().reverse(), 58.9 + DZ, 59.6 + DZ, WHITE2, 0); R.cap(RI, [], 58.9 + DZ, ROOF); });
    // the broad pilaster on each end, with its pale blue stripe and stepped top
    [[SF, 231.6 - X0, 239.6 - X0], [NF, X1 - 234.2, X1 - 226]].forEach(function (q) { var w = q[0], a = q[1], b = q[2], m = (a + b) / 2 - .3; ledge(w, a, b, ZB, 62.4, 2.4, WHITE); on(w, m - 1.2, m + 1.2, -6, 62.4, PALE, 2.45); ledge(w, a + .1, a + 1.2, 62.4, 63.5, 1.3, WHITE); ledge(w, b - 1.2, b - .1, 62.4, 63.6, 1.3, WHITE); strip([w.at(b, -1), w.at(a, -1)], 58.9, 62.4, WHITE2); strip([w.at(a, -1), w.at(a, 0)], 58.9, 62.4, WHITE); strip([w.at(b, 0), w.at(b, -1)], 58.9, 62.4, WHITE); cap([w.at(a, -1), w.at(a, 0), w.at(b, 0), w.at(b, -1)], 62.4, WHITE); });
    [2.2, 5].forEach(function (a) { on(SF, a, a + 1.1, 53.4, 54.6, DARK); on(NF, X1 - X0 - a - 1.1, X1 - X0 - a, 53.4, 54.6, DARK); }); on(SF, 17.8, 18.8, 53.6, 54.8, DARK);
    // the long balcony of the top floor, the glazed entrance at the foot of the south columns
    ledge(EF, .2, 20, 54.2, 54.6, 1.9, WHITE2); on(EF, .2, 20, 54.6, 55.5, WHITE2, 1.85); on(EF, 2, 15.5, -10.8, -7.6, DARK, .5); ledge(EF, 1.4, 16.2, -7.6, -6.6, 3, WHITE);
    // on the roof: the stepped top, the white board with the name, the screen
    block(rect(231, 242.4, 414, 424), 58.9, 62.8, WHITE); block(rect(232, 241.6, 415.4, 422.6), 62.6, 65, WHITE); block(rect(233, 241, 417, 421), 64.8, 66.5, WHITE); wall(rect(240.6, 241.2, 425.4, 446.6), 58.9, 63.1, WHITE); cap(rect(240.6, 241.2, 425.4, 446.6), 63.1, WHITE); word(line([241.2, 425.4], [241.2, 446.6]), 'EDGEWATER', .8, 20.6, 59.7, 2.9, BLUE, .15); block(rect(234, 240, 447.4, 464), 58.9, 61.3, WHITE2);

    /* ================= the casino along the river ================= */
    block([[173.9, 307.6], [174.4, 280.8], [220.2, 280.8], [220.7, 272.5], [222.6, 270.1], [236.6, 270.1], [242.4, 282.3], [242.69, 293.5], [205, 293.5], [205, 307.6]], ZB, 3.4, WHITE);
    block([[167.2, 307], [204.5, 307], [204.5, 293], [242.68, 293], [243.36, 319.5], [167, 319.5]], ZB, .8, WHITE); block([[236, 293], [242.69, 293], [243.18, 312], [236, 312]], .2, 2.7, WHITE);
    block([[166.7, 318.6], [243.34, 318.6], [243.5, 324.8], [245, 324.8], [245, 337.7], [184.9, 337.7], [184.5, 320.7], [166.7, 320.2]], ZB, .6, WHITE); block(rect(240, 245.3, 333.2, 337.9), ZB, 6, WHITE);
    block([[184.9, 337], [243.2, 337], [243.2, 394.2], [169.6, 391.8], [169.1, 384.5], [155.1, 384.5], [150.8, 382.1], [150.3, 376.2], [152.2, 371.8], [159.4, 369.9], [168.6, 369.9], [168.6, 364], [188.9, 363.6]], ZB, -.4, WHITE); block(rect(233, 243, 378, 389), -1, 4.1, WHITE);
    var C1 = line([242.4, 282.3], [243.5, 324.8]), C2 = line([245, 324.8], [245, 337.7]), C3 = line([243.2, 337.9], [243.2, 394.2]), CS = line([236.6, 270.1], [242.4, 282.3]);
    on(C1, 0, 11, 2, 3.3, TILE, .12); on(CS, 1, CS.l, 2, 3.3, TILE, .12); on(C1, 11, C1.l, -1.1, .3, TILE, .12); on(C2, 0, C2.l, -1.1, .3, TILE, .12); on(line([243.5, 324.8], [245, 324.8]), 0, 1.5, -1.1, .3, TILE, .12); on(C3, 35, C3.l, -2.8, -1.5, TILE, .12);
    [[C1, .8, 5.6], [C1, 6.3, 10.6], [C1, 12, 17.4], [C1, 18, 20.2], [C1, 21.4, 23.2], [CS, 1.5, 5.5], [CS, 7, 11.5], [C2, 1.5, 3.6], [C2, 4.4, 6.5], [C2, 7.3, 9.4]].forEach(function (q) { on(q[0], q[1], q[2], -4, -1.9, glass()); });
    for (k = 0; k < 12; k++) on(C3, 1 + 4.5 * k, 4.6 + 4.5 * k, -6.3, -4.2, glass()); for (k = 0; k < 5; k++) on(C1, 2 + 6 * k, 6.5 + 6 * k, -9.6, -7.2, k % 2 ? PANE : DARK);
    // the blue railed walk on the south half; the white porch and the blue awning on the north half
    ledge(C1, 0, 32, -5.7, -5.2, 2.6, WHITE, UNIT); on(C1, 0, 32, -5.2, -4.1, RAIL, 2.55); ledge(C3, 1, 26, -7.4, -6.5, 4, WHITE, ROOF); for (k = 0; k < 6; k++) { var p = C3.at(1.3 + 4.8 * k, 3.4); wall(rect(p[0] - .3, p[0] + .3, p[1] - .3, p[1] + .3), ZB, -7.4, WHITE); } on(C3, 2, 25, -10, -7.6, DARK);
    (function () { var a = C3.at(26.5, .1), b = C3.at(42.5, .1), c = C3.at(42.5, 2.4), d = C3.at(26.5, 2.4); R.asRoof(function () { poly([a.concat(-6.6), b.concat(-6.6), c.concat(-7.8), d.concat(-7.8)], BLUE); }); on(C3, 26.5, 42.5, -8.2, -7.8, BLUE, 2.4); on(C3, 26.5, 42.5, -10, -7.9, DARK); })();
    word(C3, 'EDGEWATER', .8, 19.6, -3.7, 2.7, BLUE, .4); word(C3, 'HOTEL CASINO', 20.8, 34, -3.3, 1.2, RED, .3);
    [[180, 288, 12, 8], [205, 282, 9, 8]].forEach(function (q) { block(rect(q[0], q[0] + q[2], q[1], q[1] + q[3]), 2.7, 4.8, UNIT, UNIT); }); [[195, 345, 14, 8], [215, 372, 10, 9], [190, 375, 9, 7], [222, 346, 8, 6], [200, 325, 12, 7]].forEach(function (q, n) { block(rect(q[0], q[0] + q[2], q[1], q[1] + q[3]), n > 3 ? 0 : -1, 1.6 + (n % 3) * .5, UNIT, UNIT); });

    /* ================= the older six floor tower on the land side, blue box with the name ================= */
    block(rect(124.2, 188.4, 342.4, 360.1), ZB, 9.8, WALL); var FE = line([188.4, 342.4], [188.4, 360.1]), FS = line([124.2, 342.4], [188.4, 342.4]), FN = line([188.4, 360.1], [124.2, 360.1]);
    for (k = 0; k < 4; k++) { var zz = 7.1 - 2.7 * k; for (i = 0; i < 4; i++) on(FE, 1 + 4.15 * i, 4.2 + 4.15 * i, zz - 1.1, zz + .9, k + i & 1 ? PANE : PANE2); ledge(FE, .5, 17.2, zz - 1.4, zz - 1.2, 1.3, WHITE); on(FE, .5, 17.2, zz - 1.2, zz - .3, WHITE2, 1.25); }
    for (k = 0; k < 6; k++) for (i = 0; i < 15; i++) { [FS, FN].forEach(function (w) { on(w, 2.2 + 4.15 * i, 4 + 4.15 * i, 6.4 - 2.7 * k, 7.8 - 2.7 * k, glass()); }); }
    for (i = 1; i < 4; i++) ledge(FE, .6 + 4.15 * i, .9 + 4.15 * i, -2.4, 9, 1.3, WHITE);
    var BX = rect(160, 186.5, 345.2, 358.8); wall(BX, 9.2, 13.3, BOX); cap(BX, 13.3, ROOF); word(line([160, 345.2], [186.5, 345.2]), 'EDGEWATER', 4, 22.5, 10.1, 2.5, WHITE, .12);

    var r = R.finish();
    // the map's own shapes give way inside these outlines only: the tall tower as photographed, and the casino with the older tower
    r.masks = [gs(rect(223, 244.6, 393.8, 480.6)), gs([[166.5, 307.4], [173.9, 307.4], [174.4, 280.8], [220.2, 280.8], [220.7, 272.5], [222.6, 270.1], [236.6, 270.1], [242.4, 282.3], [244.6, 318.6], [244.6, 394.2], [169.6, 391.8], [169.1, 384.5], [155.1, 384.5], [150.8, 382.1], [150.3, 376.2], [152.2, 371.8], [159.4, 369.9], [168.6, 369.9], [168.6, 364], [185, 365.6], [185, 360.4], [124, 360.4], [124, 342.2], [184.6, 341.8], [184.6, 339.8], [178.6, 339.8], [178.6, 338.2], [184.5, 338.2], [184.5, 320.7], [166.5, 320.2]])];
    return r;
  }
});
})();
