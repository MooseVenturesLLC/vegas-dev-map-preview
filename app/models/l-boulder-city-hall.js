/* Landmark: Boulder City Hall, 401 California Avenue, the brick school of 1932. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w16.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - West front, roof and south end: measured by us in three photographs fitted together: two of the 1930s and one color
     photograph in the city's own guide to the historic district, prepared in spring 2012. The photograph itself carries no date.
   - Not seen in any photograph: the east side and the north end. Drawn like the sides seen.
   Meters along the front from its north corner (x runs south, less 48) and into the building (y runs east). Height 0 = the lawn at the south end. */
(function () {
'use strict';
VDMModels.define('L-boulder-city-hall', {
  name: 'Boulder City Hall',
  category: 'Tourism',
  lng: -114.833853, lat: 35.978585,
  clear: 0, rot: -86.49,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. West front, roof and south end read by us from two photographs of the 1930s and an undated color photograph printed in the city guide of 2012, good to about 0.2 meter. Assumed: the east side and the north end.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#8a6a55', glass: '#2b3336', coat: .5, light: '#ffe0b0' } });
    var P = R.L.paint, i;
    var BRICK = R.L.brick('#5e4728'), BAND = P('#48341f', .01), LINE = P('#6c5433', .01), TILE = R.L.tile('#4e382c', 1, .04), EAVE = P('#33281f', .01), PANE = P('#333b3a', .02), BLIND = P('#6f6d61', .02), LIT = P('#c9a878', .2), FRAME = P('#23211e', .01), BOARD = P('#a39683', .02), DEEP = P('#33251e', .01), PIER = P('#81623c', .01), STEP = P('#8b8073', .01), VENT = P('#8f7a62', .01);
    var X0 = 48, L = 57.1, D = 19.6, M = 28.55, LOW = -3, n = 0;
    function ccw(r) { return K.orient(r, true); }
    function strip(a, b, z0, z1, Q) { R.walls([[a[0] - X0, a[1]], [b[0] - X0, b[1]]], z0, z1, Q, z0, 0, true); }
    // a flat panel on one wall: front 'f' (west), back 'b' (east), 'n' north end, 's' south end; from c0 to c1 along it, o in front
    function panel(s, c0, c1, z0, z1, Q, o) { o = o || .05;
      if (s === 'f') strip([c0, -o], [c1, -o], z0, z1, Q); else if (s === 'b') strip([c1, D + o], [c0, D + o], z0, z1, Q);
      else if (s === 'n') strip([-o, c1], [-o, c0], z0, z1, Q); else strip([L + o, c0], [L + o, c1], z0, z1, Q); }
    function box(x0, x1, y0, y1, z0, z1, Q, T) { R.box((x0 + x1) / 2 - X0, (y0 + y1) / 2, z0, x1 - x0, y1 - y0, z1 - z0, 0, Q, T || Q); }
    // a wide classroom window: dark steel frame, a row of tall panes under a row of short ones, a brick sill
    function wide(s, c, h, z0, z1) { panel(s, c - h, c + h, z0, z1, FRAME, .05); var k, w = 2 * h / 6, zt = z1 - (z1 - z0) * .24; for (k = 0; k < 6; k++) { n++; panel(s, c - h + k * w + .07, c - h + (k + 1) * w - .07, z0 + .08, zt - .05, n % 37 === 9 ? LIT : n % 3 === 1 ? BLIND : PANE, .08); } panel(s, c - h + .07, c + h - .07, zt + .05, z1 - .07, PANE, .08); panel(s, c - h - .1, c + h + .1, z0 - .16, z0 - .01, LINE, .1); }
    function slim(s, c, h, z0, z1) { panel(s, c - h, c + h, z0, z1, FRAME, .05); panel(s, c - h + .08, c + h - .08, z0 + .08, z1 - .08, PANE, .08); panel(s, c - h - .08, c + h + .08, z0 - .14, z0 - .01, LINE, .1); }

    /* ================= walls, the dark brick frieze under the eaves, the belt line ================= */
    var W = ccw([[-X0, 0], [L - X0, 0], [L - X0, D], [-X0, D]]);
    R.walls(W, LOW, 9.35, BRICK, LOW);
    [['f', 0, L], ['b', 0, L], ['n', 0, D], ['s', 0, D]].forEach(function (e) { panel(e[0], e[1], e[2], 8.18, 9.32, BAND, .03); panel(e[0], e[1], e[2], 7.82, 7.94, LINE, .06); });

    /* ================= the low hip roof of clay tile, with one vent on the ridge ================= */
    var o = .91, ze = 9.39, zr = 12.24, E = [[-o, -o], [L + o, -o], [L + o, D + o], [-o, D + o]].map(function (p) { return [p[0] - X0, p[1]]; });
    R.asRoof(function () { R.hip(M - X0, D / 2, L + 2 * o, D + 2 * o, 0, ze, zr - ze, TILE); }); R.walls(ccw(E), ze - .15, ze + .02, TILE, 0); R.cap(ccw(E), [], ze - .15, EAVE, true);
    box(27.95, 29.85, 8.85, 10.75, 11.8, 12.5, VENT); box(27.6, 30.2, 8.5, 11.1, 12.5, 12.68, TILE);

    /* ================= the west front: classroom windows, slim windows, three arches over the steps ================= */
    [['f', 1], ['b', 0]].forEach(function (g) { var s = g[0];
      [-1, 1].forEach(function (e) { wide(s, M + e * 23.48, 3.28, 4.66, 7.27); wide(s, M + e * 13.73, 3.25, 4.66, 7.27); slim(s, M + e * 7.8, .41, 4.66, 7.27); slim(s, M + e * 5.82, .41, 4.66, 7.27); slim(s, M + e * 7.8, .41, 1.65, 2.95); slim(s, M + e * 5.82, .41, 1.65, 2.95); });
      [23.48, 13.73].forEach(function (c) { wide(s, M + c, 3.26, .4, 2.94); [-1.8, 0, 1.8].forEach(function (t) { slim(s, M - c + t, .45, 1.95, 3.05); }); });
      if (!g[1]) { [-3.1, 0, 3.1].forEach(function (c) { slim(s, M + c, .6, 4.66, 7.27); }); panel(s, M - .9, M + .9, 1.4, 3.7, DEEP, .06); } });
    [-1, 0, 1].forEach(function (k) { var c = M + k * 3.09, r = 1.17, p, j; [[r + .16, LINE, .04], [r, DEEP, .07]].forEach(function (g) { p = [[[c - g[0] - X0, -g[2]], 2.6], [[c + g[0] - X0, -g[2]], 2.6]]; for (j = 0; j < 9; j++) p.push([[c + g[0] * Math.cos(j * .3927) - X0, -g[2]], 6.05 + g[0] * Math.sin(j * .3927)]); R.facePoly(p, g[1], { toward: [c - X0, -400, 5] }); });
      panel('f', c - .5, c + .5, 2.65, 4.9, k ? PANE : BLIND, .1); });
    [-1.5, -.5, .5, 1.5].forEach(function (k) { var c = M + k * 3.09; box(c - .3, c + .3, -.16, 0, 2.6, 5.62, PIER); box(c - .42, c + .42, -.24, 0, 5.62, 5.8, BOARD); });
    panel('f', 23.7, 33.2, 8.25, 8.78, BOARD, .08); R.sign(M - X0, -.12, 8.32, 3.4, .4, 0, { name: 'CITY HALL', style: 'painted' });
    for (i = 0; i < 5; i++) box(M - 4.4, M + 4.4, -3.4 + i * .45, 0, -.4, 1.35 + i * .3, STEP); [-4.75, 4.45].forEach(function (c) { box(M + c, M + c + .3, -3.4, 0, -.4, 2.5, BRICK, LINE); });

    /* ================= the two ends: one tall panel of brick laid in diamonds ================= */
    ['s', 'n'].forEach(function (s) { var x = s === 's' ? L + .07 : -.07, far = [s === 's' ? 400 : -500, D / 2, 5], k, m; panel(s, 3.1, 17.3, 3.35, 7.25, BAND, .03); panel(s, 3.3, 17.1, 3.5, 7.1, BRICK, .05);
      for (k = 0; k < 6; k++) for (m = 0; m < 2; m++) { var c = 4.45 + k * 2.3, z = 4.4 + m * 1.8; [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q) { R.facePoly([[[x - X0, c + q[0] * 1.15], z], [[x - X0, c], z + q[1] * .9], [[x - X0, c], z + q[1] * .74], [[x - X0, c + q[0] * .95], z]], LINE, { toward: far }); }); } });

    var r = R.finish();
    // the map's own building gives way inside this outline; two trees in the west wall and one palm in the east eaves go, the ground stays
    r.masks = [[[-.2 - X0, -.2], [L + .2 - X0, -.2], [L + .2 - X0, D + .2], [-.2 - X0, D + .2]]];
    r.plants = [[[13 - X0, -3], [18 - X0, -3], [18 - X0, 1], [13 - X0, 1]], [[40 - X0, -3], [45 - X0, -3], [45 - X0, 1], [40 - X0, 1]], [[-30.5, 19.1], [-28.1, 19.1], [-28.1, 21.5], [-30.5, 21.5]]];
    return r;
  }
});
})();
