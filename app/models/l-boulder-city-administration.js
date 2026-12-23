/* Landmark: the federal administration building of 1932, 1200 Park Street, Boulder City. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w16.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - South front: measured by us in two photographs fitted together, one of 2020 (city survey), one of about 2022 (state agreement).
   - North front, the ends and the shape of the roof: a government photograph of the 1930s, before the end wings got their second floor.
   - Not seen in any newer photograph: the north side, the west end, the top of the roof.
   Meters along the front (x, 0 = its middle) and to the back (y); turned 3.74 degrees. Height 0 = the sill of the south door. */
(function () {
'use strict';
VDMModels.define('L-boulder-city-administration', {
  name: 'Bureau of Reclamation Administration Building',
  category: 'Tourism',
  lng: -114.834738, lat: 35.981044,
  clear: 0, rot: 3.74,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. South front read by us from photographs of 2020 and about 2022, good to about 0.2 meter. The north side follows a photograph of the 1930s. Assumed: the slope of the roof, the west end, the upper windows on the north side.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b8b1a3', glass: '#2b3336', coat: .5, light: '#ffe0b0' } });
    var P = R.L.paint, i;
    var WHITE = P('#b5aea1', .02), SHADE = P('#8f897e', .01), TAN = P('#94846b', .02), TAN2 = P('#7a6c57', .02), TILE = R.L.tile('#4b342c', 1, .04), EAVE = P('#352a26', .01), PANE = P('#2c3839', .02), LIT = P('#c9a878', .2), FRAME = P('#31444a', .01), STEP = P('#8b8073', .01), DARK = P('#252423', .01);
    var HX = 22.25, S = -12.8, N = 6.8, WP = 9.12, RD = 1.42, LOW = -4, ZW = 7.05, CX = HX - WP, n = 0;
    function ccw(r) { return K.orient(r, true); }
    function strip(a, b, z0, z1, L) { R.walls([a, b], z0, z1, L, z0, 0, true); }
    // a flat panel on a wall that faces s ('n','s','w','e'), from c0 to c1 along it, at wall line w, o in front of it
    function panel(s, w, c0, c1, z0, z1, L, o) { o = o || .05;
      if (s === 'n') strip([c1, w + o], [c0, w + o], z0, z1, L); else if (s === 's') strip([c0, w - o], [c1, w - o], z0, z1, L);
      else if (s === 'w') strip([w - o, c1], [w - o, c0], z0, z1, L); else strip([w + o, c0], [w + o, c1], z0, z1, L); }
    function box(x0, x1, y0, y1, z0, z1, L, T) { R.box((x0 + x1) / 2, (y0 + y1) / 2, z0, x1 - x0, y1 - y0, z1 - z0, 0, L, T || L); }
    // a steel window: blue-green frame, panes between two bars, a pale sill where asked
    function win(s, w, c, h, z0, z1, sill) { n++; var L = n % 31 === 7 ? LIT : PANE, zt = z1 - (z1 - z0) * .24; panel(s, w, c - h, c + h, z0, z1, FRAME, .05); [[-h + .07, -h * .36], [-h * .28, h * .28], [h * .36, h - .07]].forEach(function (g) { panel(s, w, c + g[0], c + g[1], z0 + .07, zt - .04, L, .08); }); panel(s, w, c - h + .07, c + h - .07, zt + .04, z1 - .07, L, .08); if (sill) panel(s, w, c - h - .15, c + h + .15, z0 - .22, z0 - .03, SHADE, .09); }
    function low(s, w, c, h, z0, z1) { n++; var L = n % 31 === 7 ? LIT : PANE; panel(s, w, c - h, c + h, z0, z1, FRAME, .05); panel(s, w, c - h + .07, c - .04, z0 + .07, z1 - .07, L, .08); panel(s, w, c + .04, c + h - .07, z0 + .07, z1 - .07, L, .08); panel(s, w, c - h - .15, c + h + .15, z0 - .22, z0 - .03, SHADE, .09); }
    function arch(d, y, c, r, z0, zs, L, o) { var p = [[[c + r, y + d * o], z0], [[c - r, y + d * o], z0]], k; for (k = 0; k < 7; k++) p.push([[c - r * Math.cos(k * .5236), y + d * o], zs + r * Math.sin(k * .5236)]); R.facePoly(p, L, { toward: [c, d * 400, 5] }); }
    function hip(cx, cy, w, d, z, h) { R.asRoof(function () { if (w > d) R.hip(cx, cy, w, d, 0, z, h, TILE); else R.hip(cx, cy, d, w, Math.PI / 2, z, h, TILE); }); var r = K.rect(cx, cy, w, d, 0); R.walls(ccw(r), z - .16, z + .02, TILE, 0); R.cap(ccw(r), [], z - .16, EAVE, true); }

    /* ================= walls: a recessed middle and two end wings that stand 1.4 m proud on both sides ================= */
    R.walls(ccw([[-CX, S + RD], [CX, S + RD], [CX, N - RD], [-CX, N - RD]]), LOW, ZW, WHITE, LOW);
    [-1, 1].forEach(function (e) { var x0 = e < 0 ? -HX : CX, x1 = e < 0 ? -CX : HX; R.walls(ccw([[x0, S], [x1, S], [x1, N], [x0, N]]), LOW, ZW, WHITE, LOW);
      // the belt under the upper windows, the line under the eaves, the plinth line
      [[4.5, 4.62], [6.62, 6.7], [-.2, -.08]].forEach(function (z) { panel('s', S, x0, x1, z[0], z[1], SHADE, .04); panel('n', N, x0, x1, z[0], z[1], SHADE, .04); panel(e < 0 ? 'w' : 'e', e * HX, S, N, z[0], z[1], SHADE, .04); });
      hip((x0 + x1) / 2, (S + N) / 2, WP + 1.84, N - S + 1.84, 7.05, 1.55); });
    hip(0, (S + N) / 2, 2 * CX + 1.84, N - S - 2 * RD + 1.84, 6.98, 2.6);

    /* ================= the two long fronts: thirteen arches over a tan sill band, a stone entrance in the middle ================= */
    [['s', -1, S + RD, S], ['n', 1, N - RD, N]].forEach(function (f) { var s = f[0], d = f[1], w = f[2], p = f[3];
      panel(s, w, -CX, CX, 4.5, 4.72, TAN, .1);
      for (i = -6; i < 7; i++) { var c = i * 1.64; arch(d, w, c, .56, 4.72, 5.86, SHADE, .03); arch(d, w, c, .38, 4.77, 5.86, FRAME, .06); arch(d, w, c, .31, 4.84, 5.86, i === 3 ? LIT : PANE, .08); panel(s, w, c - .02, c + .02, 4.84, 6.12, FRAME, .1); }
      [-9.96, -5.06, 5.06, 9.96].forEach(function (c) { low(s, w, c, .84, .87, 2.96); });
      panel(s, w, -2.3, 2.3, -.3, 4.5, TAN, .12); [1.1, 2.1, 3.1, 4].forEach(function (z) { panel(s, w, -2.3, -1.2, z, z + .05, TAN2, .14); panel(s, w, 1.2, 2.3, z, z + .05, TAN2, .14); }); panel(s, w, -1.05, 1.05, 0, 2.95, DARK, .15); panel(s, w, -.9, -.06, .15, 2.1, PANE, .18); panel(s, w, .06, .9, .15, 2.1, PANE, .18); panel(s, w, -.9, .9, 2.25, 2.85, PANE, .18);
      var a = w + d * .12, b = w + d * .45; box(-1.75, 1.75, Math.min(a, b), Math.max(a, b), 3.5, 3.78, TAN, TAN);
      for (i = 0; i < 4; i++) { a = w; b = w + d * (3.1 - i * .4); box(-3.4 + i * .3, 3.4 - i * .3, Math.min(a, b), Math.max(a, b), -.75, -.45 + i * .15, STEP); }
      [-1, 1].forEach(function (e) { var c = e * (HX - WP / 2); [[-2.77, .64], [0, .86], [2.77, .64]].forEach(function (g) { win(s, p, c + g[0], g[1], 4.78, 6.37); low(s, p, c + g[0], .53, 1.18, 2.72); }); }); });

    /* ================= the two ends ================= */
    [['w', -HX], ['e', HX]].forEach(function (e) { [[3.6, .55], [8.15, .34], [9.8, .6], [11.45, .34], [16, .55]].forEach(function (g) { low(e[0], e[1], S + g[0], g[1], 1.18, 2.72); }); [[3.6, .64], [9.8, .86], [16, .64]].forEach(function (g) { win(e[0], e[1], S + g[0], g[1], 4.78, 6.37); }); });

    var r = R.finish();
    // the map's own building gives way inside this outline; nothing of the ground around is touched
    r.masks = [[[-HX - .2, S - .2], [HX + .2, S - .2], [HX + .2, N + .2], [-HX - .2, N + .2]]];
    return r;
  }
});
})();
