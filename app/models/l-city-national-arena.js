/* Landmark: City National Arena, the ice hockey practice arena on Pavilion Center Drive, Downtown Summerlin. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w12.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. It agrees with the published 246 by 375 feet.
   - North front and east side: two photographs fitted together (1 to 2 pixels); height of the corner blocks: the published 42 feet.
   - South side: only its lower part shows, at night, behind the ballpark's scoreboard (plain pale wall). West side: in no picture we have, drawn plainly. The name and the shield on the front are left off.
   Metres east (x) and north (y) of the point -115.3293, 36.1526. The front faces north. */
(function () {
'use strict';
VDMModels.define('L-city-national-arena', {
  name: 'City National Arena',
  category: 'Tourism',
  lng: -115.3293, lat: 36.1526,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. North front and east side: fitted by us on two photographs; corner blocks 42 feet high, as published. South side: only its plain, pale lower part is in a picture. Assumed: the west side, the rest of the south side and the roofs, drawn plainly. The name on the front is left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#a9a297', glass: '#2c3f46', coat: .65, light: '#ffe2ae' } });
    var P = R.L.paint, i, k;
    var GRAY = P('#a59f95', .02), JOINT = P('#8f8a81', .01), WHITE = P('#cfcbc2', .03), RED = R.L.stoneBlock('#7d4030'), REDL = P('#643326', .01), BRONZE = P('#93652f', .03), SEAM = P('#74501f', .01), BROWN = P('#6b5446', .02), DARK = P('#232527', .01), METAL = P('#b9bcbb', .03), ROOF = P('#8f8a82', .01), UNIT = P('#84807a', .01);
    var GL = [.1, .16].map(function (l) { return R.facade('glass', { H: 13, lit: l, albedo: '#2c3f46', coat: .65, light: '#ffe2ae' }); });
    function ccw(r) { return K.orient(r, true); }
    function strip(pts, y0, y1, L) { R.walls(pts, y0, y1, L, y0, 0, true); }
    function north(x0, x1, y, z0, z1, L) { strip([[Math.max(x0, x1), y], [Math.min(x0, x1), y]], z0, z1, L); }      // a flat piece facing north
    function east(y0, y1, x, z0, z1, L) { strip([[x, Math.min(y0, y1)], [x, Math.max(y0, y1)]], z0, z1, L); }       // facing east
    function west(y0, y1, x, z0, z1, L) { strip([[x, Math.max(y0, y1)], [x, Math.min(y0, y1)]], z0, z1, L); }
    function south(x0, x1, y, z0, z1, L) { strip([[Math.min(x0, x1), y], [Math.max(x0, x1), y]], z0, z1, L); }
    function solid(r, z0, z1, L, zr) { r = ccw(r); R.walls(r, z0, z1, L, z0); var n = K.offset(r, .4); R.asRoof(function () { R.band(r, n, z1, z1, WHITE); R.walls(n.slice().reverse(), zr, z1, GRAY, zr); R.cap(n, [], zr, ROOF); }); }
    function box(x, y, z, w, d, h, L, T) { R.box(x, y, z, w, d, h, 0, L, T || L); }

    /* the hall: brown walls, a flat roof with a low edge */
    solid([[-63.2, 171], [-62.8, 111.9], [-8.8, 112.4], [-8.8, 106.1], [21.6, 106.1], [21.6, 111.9], [35, 112.1], [35, 130], [53, 130], [53, 173], [44.5, 173], [44.5, 188.7], [-41, 188.2], [-41, 171]], 0, 10.95, BROWN, 10.2);
    strip([[-63.35, 111.8], [-8.9, 112.3], [-8.9, 106], [21.7, 106], [21.7, 111.8], [34.7, 112]], 0, 10.95, GRAY); [-52, -41, -30, -19, -2, 5, 12].forEach(function (x) { var y = x > -9 ? 105.94 : 111.8 + (x + 63) * .0092 - .06; south(x - .06, x + .06, y, 0, 10.7, JOINT); }); west(171, 112, -63.3, 0, 2.5, RED);
    /* gray corner blocks, 42 feet: north-east, north-west, and a lower one south-east */
    solid([[35.9, 172.5], [53.5, 172.5], [53.4, 188.3], [35.9, 188.2]], 2.9, 12.8, GRAY, 12.1); solid([[-16.9, 187.7], [-63.3, 187.4], [-63.2, 170.6], [-16.9, 170.6]], 3.2, 12.8, GRAY, 12.1); solid([[34.6, 112], [53.9, 112.4], [53.8, 130.2], [34.6, 130.2]], 2.5, 11.6, GRAY, 10.9);
    // block joints
    [40.3, 47.9].forEach(function (x) { if (x > 44.6) north(x - .05, x + .05, 188.36, 3, 12.8, JOINT); }); [176.4, 180.4, 184.4].forEach(function (y) { east(y - .05, y + .05, 53.55, 3, 12.7, JOINT); }); [-46.6, -52, -57.6].forEach(function (x) { north(x - .05, x + .05, 187.62, 6.6, 12.7, JOINT); });
    // red stone foot under them with a pale ledge
    strip([[34.6, 111.85], [53.7, 112.25]], 0, 2.55, GRAY); strip([[53.7, 112.25], [53.7, 188.5], [44.4, 188.5]], 0, 2.55, RED); [[53.5, 172.5, 53.4, 188.4]].forEach(function () { box(53.6, 180.4, 2.75, .9, 16.6, .45, WHITE); box(49.1, 188.4, 2.75, 9.8, .9, .45, WHITE); });
    /* east side: a long band of windows in the brown wall */
    east(131.5, 172, 53.12, 6.35, 8.5, METAL); for (i = 0; i < 9; i++) east(131.8 + i * 4.46, 131.8 + (i + 1) * 4.46 - .14, 53.2, 6.5, 8.35, GL[i % 2]); east(131, 172.4, 53.1, 10.3, 10.95, WHITE);
    /* north front, east wing: red stone in long courses, two bands of windows, a tall slit of glass by the tower */
    north(44.5, 22, 188.9, 0, 11.1, RED); strip([[44.55, 187.5], [44.55, 188.95]], 0, 11.1, RED); north(44.5, 6.8, 188.98, 10.95, 11.2, WHITE);
    [1, 2].forEach(function (k) { var z = [0, 1.6, 4.95][k]; north(44.1, 25.8, 188.95, z, z + 1.36, METAL); for (i = 0; i < 9; i++) north(44 - i * 2.02, 44 - (i + 1) * 2.02 + .12, 189.02, z + .12, z + 1.24, GL[i % 2]); });
    [3.7, 7.2, 8.4, 9.7].forEach(function (z) { north(44.5, 22, 188.94, z, z + .07, REDL); north(6.8, -41, 188.94, Math.max(7.4, z), Math.max(7.4, z) + .07, REDL); });
    north(25.6, 22, 189, .1, 6.25, METAL); [25.4, 24.2, 23].forEach(function (x) { north(x, x - 1.05, 189.06, .3, 6.1, GL[0]); });
    /* the bronze tower: a curved metal wall, taller than the rest, with four tall slits */
    var TW = [[23.5, 188.6], [21.2, 190], [18.7, 191.3], [16.1, 192.4], [13.5, 193.1], [10.9, 193.4], [8.4, 193.35]], ZT = 14.4; strip(TW, 0, ZT, BRONZE); var TB = [[8.4, 191.95], [10.9, 192], [13.5, 191.7], [16.1, 191], [18.7, 189.9], [21.2, 188.6]]; strip([[8.4, 193.35], [8.4, 191.95]], 0, ZT, BRONZE); strip(TB, 10.9, ZT, BRONZE); R.asRoof(function () { R.cap(ccw(TB.concat([[8.4, 188.6]])), [], 11.3, ROOF); });
    R.asRoof(function () { R.cap(ccw(TW.concat(TB)), [], ZT, SEAM); });
    for (i = 1; i < 6; i++) { var a = TW[i], b = TW[i + 1], c = TW[i - 1], dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy); strip([[a[0] - dx / l * .06 + dy / l * .06, a[1] - dy / l * .06 - dx / l * .06], [a[0] + dx / l * .06 + dy / l * .06, a[1] + dy / l * .06 - dx / l * .06]], 0, ZT, SEAM); }
    [16.8, 15.3, 13.8, 12.4].forEach(function (x) { for (var m = 1; m < 6; m++) if (TW[m][0] >= x && TW[m + 1][0] < x) { var t = (TW[m][0] - x) / (TW[m][0] - TW[m + 1][0]), y = TW[m][1] + (TW[m + 1][1] - TW[m][1]) * t, e = [TW[m + 1][0] - TW[m][0], TW[m + 1][1] - TW[m][1]], q = Math.hypot(e[0], e[1]); e = [e[0] / q, e[1] / q]; strip([[x - e[0] * .28 + e[1] * .1, y - e[1] * .28 - e[0] * .1], [x + e[0] * .28 + e[1] * .1, y + e[1] * .28 - e[0] * .1]], .5, 6.9, DARK); } });
    // the glass entrance in its shelter
    strip([[8.4, 192], [6.6, 188.9]], 3.4, 11.3, GL[1]); strip([[8.4, 192], [6.6, 188.9]], 0, 2.9, DARK); R.cap(ccw([[8.4, 192.05], [6.5, 188.9], [6.5, 188.6], [8.4, 188.6]]), [], 11.3, ROOF); strip([[8.3, 193.1], [5.5, 189.4], [5.5, 188.8]], 2.9, 3.4, WHITE); R.cap(ccw([[9.3, 193], [8.3, 193.1], [5.5, 189.4], [5.5, 188.8], [9.3, 188.8]]), [], 3.4, WHITE);
    /* north front, west part: a long two-story wall of glass under a band of red stone */
    north(6.8, -41, 188.88, 7.2, 11.1, RED); north(6.8, -41, 188.98, 10.95, 11.2, WHITE); north(6.8, -29.3, 188.55, 6.2, 7.25, DARK); north(6.8, -29.3, 188.5, 0, .65, DARK); R.cap(ccw([[6.8, 188.9], [6.8, 188.2], [-29.3, 188.2], [-29.3, 188.9]]), [], 7.2, DARK, true);
    north(6.8, -29.3, 188.6, .6, 6.25, METAL); for (i = 0; i < 24; i++) { var x0 = 6.7 - i * 1.5; north(x0, x0 - 1.4, 188.66, .7, 2.1, GL[i % 2]); north(x0, x0 - 1.4, 188.66, 2.22, 6.1, GL[(i + 1) % 2]); }
    north(-29.3, -41, 188.88, 0, 7.2, RED); strip([[-29.3, 188.9], [-29.3, 188.4]].reverse(), 0, 7.2, RED); strip([[-41, 188.88], [-41, 187.4]], 0, 11.1, RED);
    [-31.2, -35.2].forEach(function (x) { north(x, x - 1.7, 188.95, 1.5, 5.75, METAL); north(x - .1, x - .8, 189, 1.65, 5.6, GL[0]); north(x - .9, x - 1.6, 189, 1.65, 5.6, GL[1]); });
    north(-41, -63.3, 187.5, 0, 3.2, DARK); north(-41.3, -57.5, 187.66, 3.7, 6.2, METAL); for (i = 0; i < 8; i++) north(-41.4 - i * 2, -43.3 - i * 2, 187.72, 3.85, 6.05, GL[i % 2]); box(-52.3, 187.9, 3, 22.8, 1.1, .4, WHITE);
    west(187.4, 170.6, -63.35, 0, 3.2, RED);
    /* plant on the roof (assumed) */
    [[-30, 150, 9, 5], [2, 150, 9, 5], [28, 150, 7, 5], [-14, 126, 6, 4]].forEach(function (q) { box(q[0], q[1], 10.2, q[2], q[3], 2, UNIT); });
    /* the row of palms before the east wing */
    [[43.8, 192.4], [38, 192.6], [33, 192.8], [28.5, 193], [49, 192.3]].forEach(function (q) { var h = 7.2 + R.rand(), a = 6.28 * R.rand(), LF = R.L.leaf('#4c5f31', .4); R.lathe(q[0], q[1], [[.32, 0], [.26, h]], 5, P('#6f5238', .02));
      for (var n = 0; n < 8; n++) (function (g) { var c = Math.cos(g), s = Math.sin(g), l = 3 + .8 * R.rand(), d = 1 + R.rand(); R.surface(function (u, v) { var w = .55 * (1 - .8 * u) * (v - .5) * 2; return [q[0] + c * l * u - s * w, q[1] + s * l * u + c * w, h + 1.3 * u - d * u * u * 1.8]; }, 2, 1, LF, { both: true }); })(a + n * .785); });
    var r = R.finish();
    r.masks = [[[-63.3, 187.4], [-62.8, 111.9], [-8.8, 112.4], [-8.8, 106.1], [21.6, 106.1], [21.6, 111.9], [53.9, 112.4], [53.4, 188.3], [23, 188.6], [18.7, 191.1], [13.5, 192.9], [8.4, 193.1], [6, 188.6]]];
    return r;
  }
});
})();
