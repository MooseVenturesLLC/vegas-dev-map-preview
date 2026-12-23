/* Landmark: South Point hotel, casino, arena halls and parking garage, Las Vegas Boulevard South, 89183. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w17.md (2026-12-23).
   - Tower: heights, window rows, bands, crown and signs fitted by us on photographs of 9 October 2009, 2 September 2020 and 7 October 2023, good to about 1 m (the crown about 1.5 m). Colors: the daylight picture of 7 October 2023.
   - East front and canopy: 2 September 2020. North front, its corner tower and the garage's east side: a small picture uploaded 3 March 2006, good to about 1.5 m; not seen in any newer picture.
   - Outlines: as our own map draws them (open map data). The pavilion left of the canopy is missing there and placed from the picture of 2020.
   - Assumed: the tower's north sides (drawn like the photographed ones), the casino's south and west walls, the arena hall's north and west walls, the low roof at the tower's south foot, all flat roofs' details.
   Metres east (x) and north (y) of the point -115.1758, 36.0105, in a grid turned 2.275 degrees like the buildings. */
(function () {
'use strict';
VDMModels.define('L-south-point', {
  name: 'South Point Hotel and Casino',
  category: 'Tourism',
  lng: -115.1758, lat: 36.0105,
  clear: 0, rot: 0,
  note: 'Tower heights, window rows, crown and signs fitted by us on photographs of 2009, 2020 and October 2023, good to about 1 m; colors from the picture of October 2023. Casino east front from 2020, its north front and the garage from 2006. ' +
    'Assumed: the tower\'s north sides, plain casino walls to the south and west, the arena hall\'s north and west walls. Outlines are open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#a3946f', glass: '#2a2d2c', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, i, j, k, CO = Math.cos(2.275 * Math.PI / 180), SI = Math.sin(2.275 * Math.PI / 180);
    var WALL = P('#a69470', .02), PIER = P('#a5a398', .02), TRIM = P('#aaa89d', .02), SHADE = P('#7d7565', .01), BROWN = P('#5f4430', .02), BASE = P('#7b5b3e', .02), RED = P('#50342a', .02),
      ROOF = P('#8b877c', .01), HALL = P('#737e7b', .01), DECK = P('#5e5b57', .01), TILE = P('#5b483b', .02), LOW = P('#a08d68', .02), KHAKI = P('#8d7f59', .02), PANE = P('#454b46', .02), PANE2 = P('#3a403c', .02), DARK = P('#2b2c2a', .01),
      BAR = P('#a39b83', .01), LIT = P('#a3937a', .3, '#ffe6c4'), SIGN = P('#8c2f24', .1, '#ff8a68');
    var seed = 17; function rnd() { seed = (seed * 1103 + 12345) % 65521; return seed / 65521; } var nw = 0; function glass() { var t = rnd(), b = Math.floor(nw / 30); return nw++ % 30 === [7, 22, 3, 28, 15, 10, 25, 1][b % 8] ? LIT : t < .5 ? PANE2 : PANE; }   // one lit window in every thirty, always the same ones
    function T(x, y) { return [x * CO - y * SI, x * SI + y * CO]; }
    // sides as seen from outside: u runs to the viewer's right from the given corner, n outward
    function S(x, y) { return function (u, n) { return T(x + u, y - n); }; } function Nn(x, y) { return function (u, n) { return T(x - u, y + n); }; }
    function W(x, y) { return function (u, n) { return T(x - n, y - u); }; } function Ee(x, y) { return function (u, n) { return T(x + n, y + u); }; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function wall(r, z0, z1, L) { R.walls(K.orient(r, true), z0, z1, L, 0); }
    function cap(r, z, L, down) { var o = K.orient(r, true); if (down) R.cap(o, [], z, L, true); else R.asRoof(function () { R.cap(o, [], z, L); }); }
    function rc(x0, x1, y0, y1, g) { g = g || 0; return [T(x0 - g, y0 - g), T(x1 + g, y0 - g), T(x1 + g, y1 + g), T(x0 - g, y1 + g)]; }
    function ring(a) { return a.map(function (p) { return T(p[0], p[1]); }); }
    function poly(f, pts, n, L) { var a = f(0, 0), b = f(0, 1); R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: [b[0] - a[0], b[1] - a[1], 0] }); }
    // a slab standing out from a side: front, two ends, top, underside
    function ledge(f, a, b, z0, z1, n0, n1, L, Tp, bare) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); if (bare) return; var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, Tp || L); cap(r, z0, SHADE, true); }
    // a molding all round a box or ring
    function mold(r, z0, z1, g, L) { var o = g ? K.offset(K.orient(r, true), -g) : r; wall(o, z0, z1, L); cap(o, z0, SHADE, true); return o; }
    function arch(f, c, h, z0, zs, n, L, m) { var o = [[c - h, z0], [c + h, z0]], q; m = m || 6; for (q = 0; q <= m; q++) { var w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + h * Math.sin(w)]); } poly(f, o, n, L); }
    // a hipped roof over a box
    function hip(x0, x1, y0, y1, z0, z1) { var h = Math.min(x1 - x0, y1 - y0) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, a = x1 - x0 > y1 - y0 ? [[x0 + h, cy], [x1 - h, cy]] : [[cx, y0 + h], [cx, y1 - h]], q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      q.forEach(function (p, e) { var r = q[(e + 1) % 4], mx = (p[0] + r[0]) / 2 - cx, my = (p[1] + r[1]) / 2 - cy, near = function (s) { return Math.hypot(a[0][0] - s[0], a[0][1] - s[1]) <= Math.hypot(a[1][0] - s[0], a[1][1] - s[1]) + .001 ? a[0] : a[1]; }, u = near(p), v = near(r), pts = [[T(p[0], p[1]), z0], [T(r[0], r[1]), z0], [T(v[0], v[1]), z1]]; if (u !== v && Math.hypot(u[0] - v[0], u[1] - v[1]) > .05) pts.push([T(u[0], u[1]), z1]); var w = T(mx, my); R.asRoof(function () { R.facePoly(pts, TILE, { toward: [w[0], w[1], 6] }); }); }); }
    // the script name, drawn as slanted block letters
    var bar = function (a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }, ST = bar(0, .3, 0, 1), GF = {
      S: [bar(0, 1, .81, 1), bar(0, .3, .45, .95), bar(0, 1, .41, .6), bar(.7, 1, .05, .55), bar(0, 1, 0, .19)], O: [ST, bar(.7, 1, 0, 1), bar(.2, .8, .8, 1), bar(.2, .8, 0, .2)], U: [ST, bar(.7, 1, 0, 1), bar(.2, .8, 0, .2)], T: [bar(0, 1, .79, 1), bar(.34, .66, 0, 1)],
      H: [ST, bar(.7, 1, 0, 1), bar(.2, .8, .4, .6)], P: [ST, bar(0, .92, .82, 1), bar(0, .92, .38, .56), bar(.66, 1, .44, .94)], I: [bar(.32, .68, 0, 1)], N: [ST, bar(.7, 1, 0, 1), [[0, 1], [.32, 1], [1, 0], [.68, 0]]] };
    function letter(f, c, x, w, z0, z1, n, s) { GF[c].forEach(function (g, m) { poly(f, g.map(function (t) { return [x + w * t[0] + s * (t[1] - .5), z0 + t[1] * (z1 - z0)]; }), n + .012 * m, SIGN); }); }
    function name(f, x, w, z, n) { ledge(f, x + w * .19, x + w * .47, z, z + .2, n - .05, n, SIGN, SIGN, true); ledge(f, x + w * .6, x + w * .95, z, z + .2, n - .05, n, SIGN, SIGN, true); 'SOUTH'.split('').forEach(function (c, m) { letter(f, c, x + w * (m ? .1 + .088 * m : .015), w * (m ? .076 : .125), z + (m ? .45 : 0), z + (m ? 2.65 : 3.2), n, .45); }); 'POINT'.split('').forEach(function (c, m) { letter(f, c, x + w * (m ? .59 + .083 * m : .555), w * (m ? (m === 2 ? .05 : .074) : .105), z + (m ? .45 : 0), z + (m ? 2.65 : 3.2), n, .45); }); }

    /* ================= the hotel tower: a T of three wings ================= */
    var X0 = -39.1, X1 = -14, Y0 = 7.46, Y1 = 179.1, WX = -123.1, N0 = 81.25, N1 = 105.3, p = 9.11, G = -6.5;
    var TW = ring([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1], [X0, N1], [WX, N1], [WX, N0], [X0, N0]]);
    wall(TW, G, 10.55, BASE); wall(TW, 11.8, 47, WALL); wall(TW, 48.2, 49.4, PANE2); wall(TW, 49.75, 54.3, PIER); wall(TW, 54.3, 55.35, PANE2); wall(TW, 56.3, 61.9, BROWN); wall(TW, 62.4, 64.9, PANE2);
    function belt(z0, z1, g) { var o = mold(TW, z0, z1, g, TRIM); R.asRoof(function () { R.band(K.orient(o, true), K.orient(TW, true), z1, z1, TRIM); }); }
    belt(10.55, 11.8, .4); belt(47, 48.2, .35); belt(49.4, 49.75, .3); belt(55.35, 56.3, .35); belt(61.9, 62.4, .35); mold(TW, 64.9, 66.2, .45, TRIM); var TOP = mold(TW, 66.2, 67.4, .95, TRIM); cap(TOP, 67.4, ROOF);
    // one long side with b window bays; low: draw the base rows and the lowest big row
    function side(f, len, b, low) {
      var o = (len - b * p) / 2, r, z, c;
      for (r = 0; r < (low ? 6 : 5); r++) { z = 46.33 - 6.01 * r; for (j = 0; j < b; j++) { c = o + (j + .5) * p; on(f, c - 2.59, c + 2.59, z - 4.26, z, .05, glass()); on(f, c - .13, c + .13, z - 4.26, z, .09, BAR); on(f, c - 2.59, c + 2.59, z - 2.3, z - 1.96, .08, BAR); } on(f, 1.6, 3.4, z - 4.26, z, .05, glass()); on(f, len - 3.4, len - 1.6, z - 4.26, z, .05, glass()); }
      for (j = 0; j <= b; j++) ledge(f, o + j * p - .68, o + j * p + .68, 11.8, 47, 0, .35, PIER, PIER, true);
      on(f, 0, 1.25, 11.8, 47, .06, PIER); on(f, len - 1.25, len, 11.8, 47, .06, PIER);
      for (j = 0; j < b * 2 + 2; j++) { c = len / 2 + (j - b - .5) * p / 2; on(f, c - 1.2, c + 1.2, 50.65, 52.9, .06, TRIM); on(f, c - .7, c + .7, 51.05, 52.45, .1, PANE2); }
      for (j = 0; j < b * 4 + 4; j++) { c = len / 2 + (j - b * 2 - 1.5) * p / 4; on(f, c - .7, c + .7, 56.9, 61.36, .05, glass()); } on(f, .6, len - .6, 59, 59.22, .08, BROWN);
      if (low) for (r = 0; r < 4; r++) { z = 10.45 - 2.98 * r; for (j = 0; j < b; j++) { c = o + (j + .5) * p; on(f, c - 2.55, c - .4, z - 1.4, z, .05, glass()); on(f, c + .4, c + 2.55, z - 1.4, z, .05, glass()); } on(f, 1.6, 3.3, z - 1.4, z, .05, PANE2); on(f, len - 3.3, len - 1.6, z - 1.4, z, .05, PANE2); }
    }
    side(S(WX, N0), X0 - WX, 8, true); side(W(X0, N0), N0 - Y0, 7, true); side(Ee(X1, Y0), N0 - Y0, 7, false); side(Ee(X1, N1), Y1 - N1, 7, false); side(Nn(X0, N1), X0 - WX, 8, false); side(W(X0, Y1), Y1 - N1, 7, false);
    // the two ends of the long bar: three tall strips of glass between white piers
    [S(X0, Y0), Nn(X1, Y1)].forEach(function (f) { var L = X1 - X0; [-6.65, 0, 6.65].forEach(function (d, m) { var c = L / 2 + d, h = m === 1 ? 1.8 : 1.45; on(f, c - h, c + h, 11.9, 46.4, .05, PANE2); on(f, c - .1, c + .1, 11.9, 46.4, .09, BAR); for (k = 0; k < 5; k++) on(f, c - h, c + h, 40.1 - 6.01 * k, 40.45 - 6.01 * k, .08, BAR); on(f, c - 1.9, c + 1.9, 50.65, 52.9, .06, TRIM); on(f, c - 1.5, c + 1.5, 51.05, 52.45, .1, PANE2); });
      [-3.4, 3.4].forEach(function (d) { ledge(f, L / 2 + d - .68, L / 2 + d + .68, 11.8, 47, 0, .35, PIER, PIER, true); }); on(f, 0, 2.2, 11.8, 47, .06, PIER); on(f, L - 2.2, L, 11.8, 47, .06, PIER); for (j = 0; j < 10; j++) { var c = L / 2 + (j - 4.5) * 2.28; on(f, c - .7, c + .7, 56.9, 61.36, .05, j % 2 ? PANE : PANE2); } for (k = 0; k < 2; k++) on(f, L / 2 - .7, L / 2 + .7, 9 - 2.98 * k, 10.4 - 2.98 * k, .05, PANE2); });
    // west end: the narrow shaft with the upright name, a strip of glass on each side of it
    var sh = [-129.6, WX, 90.6, 96.9]; wall(rc.apply(0, sh), G, 65, WALL); mold(rc.apply(0, sh), 10.55, 11.8, .4, TRIM); mold(rc.apply(0, sh), 65, 66.2, .45, TRIM); cap(mold(rc.apply(0, sh), 66.2, 67.4, .95, TRIM), 67.44, ROOF);
    var we = W(WX, N1); [[1.4, 7.4], [16.6, 22.7]].forEach(function (s) { var c = (s[0] + s[1]) / 2; on(we, c - 1.5, c + 1.5, 11.9, 46.4, .05, PANE2); for (k = 0; k < 11; k++) on(we, c - 1.5, c + 1.5, 13.4 + 3 * k, 13.65 + 3 * k, .08, BAR); });
    var SF = S(-129.6, 90.6); [['S', 56.8, 61.1], ['O', 53.2, 55.7], ['U', 48.9, 51.3], ['T', 44.7, 47.6], ['H', 40.8, 43.8], ['P', 30.9, 35.4], ['O', 27.5, 30.3], ['I', 23.5, 26.3], ['N', 19.5, 22.2], ['T', 15.5, 18.3]].forEach(function (l, m) { letter(SF, l[0], m % 5 ? 2.1 : 1.6, m % 5 ? 2.5 : 3.4, l[1], l[2], .1, .6); });
    // east front: the wide frame at the crossing, three strips of glass between ribbed piers
    var F0 = 82, F1 = 104.6, FX = -12.5, EF = Ee(FX, F0), FL = F1 - F0; wall(rc(X1 - 1, FX, F0, F1), 11.8, 65, WALL); on(EF, 0, 2.2, 14, 65, .05, PIER); on(EF, FL - 2.2, FL, 14, 65, .05, PIER); mold(rc(X1 - 1, FX, F0, F1), 64.9, 66.2, .45, TRIM); cap(mold(rc(X1 - 1, FX, F0, F1), 66.2, 67.4, .95, TRIM), 67.45, TRIM);
    [[-4.95, .85], [0, 1.8], [4.95, .85]].forEach(function (s) { var c = FL / 2 + s[0]; on(EF, c - s[1], c + s[1], 14, 64.3, .05, PANE2); for (k = 0; k < 16; k++) on(EF, c - s[1], c + s[1], 61.1 - 3 * k, 61.3 - 3 * k, .08, BAR); }); [-2.95, 2.95].forEach(function (d) { ledge(EF, FL / 2 + d - 1, FL / 2 + d + 1, 14, 64.9, 0, .35, PIER, PIER, true); });
    // the crown: sign block, four corner turrets, a higher middle, flagpole
    var bk = [X0 + .1, FX - .3, F0, F1]; wall(rc.apply(0, bk), 67.3, 72.9, WALL); [S(bk[0], F0), Ee(bk[1], F0), Nn(bk[1], F1), W(bk[0], F1)].forEach(function (f, m) { var L = m % 2 ? FL : bk[1] - bk[0]; on(f, 0, 2.1, 67.4, 72.9, .06, PIER); on(f, L - 2.1, L, 67.4, 72.9, .06, PIER); if (m % 2) name(f, 2.6, 17.4, 68.4, .12); });
    mold(rc.apply(0, bk), 72.9, 73.6, .35, TRIM); cap(mold(rc.apply(0, bk), 73.6, 74.6, .75, TRIM), 74.6, ROOF);
    var cx = (bk[0] + bk[1]) / 2, cy = (F0 + F1) / 2; wall(rc(cx - 6.1, cx + 6.1, cy - 6.1, cy + 6.1), 74.5, 78.6, WALL); cap(mold(rc(cx - 6.8, cx + 6.8, cy - 6.8, cy + 6.8), 78.6, 80.7, 0, TRIM), 80.7, ROOF);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s) { var a = cx + s[0] * 6.15, b = cy + s[1] * 6.15; wall(rc(a - 2.35, a + 2.35, b - 2.35, b + 2.35), 74.5, 76.1, WALL); [S(a - 2.35, b - 2.35), Ee(a + 2.35, b - 2.35), Nn(a + 2.35, b + 2.35), W(a - 2.35, b + 2.35)].forEach(function (f) { on(f, 1, 3.7, 74.7, 76, .05, BROWN); }); cap(mold(rc(a - 2.9, a + 2.9, b - 2.9, b + 2.9), 76.1, 77.8, 0, TRIM), 77.8, TRIM); });
    [S(cx, cy - 6.1), Ee(cx + 6.1, cy), Nn(cx, cy + 6.1), W(cx - 6.1, cy)].forEach(function (f) { poly(f, [[-2.6, 74.7], [-1.4, 74.7], [-1.4, 78.1], [-2.2, 77.4], [-2.6, 76.6]], .05, PANE2); on(f, -.6, .6, 74.7, 78.3, .05, PANE2); poly(f, [[1.4, 74.7], [2.6, 74.7], [2.6, 76.6], [2.2, 77.4], [1.4, 78.1]], .05, PANE2); });
    var fp = T(cx, cy); R.member([fp[0], fp[1], 80.7], [fp[0], fp[1], 96], .28, .28, TRIM);
    // the low piece at the tower's south foot: nothing stands above the ramp there in October 2023; height assumed
    var FT = [[-37, -16.2], [-36, -38.4], [-1.3, -36.9], [-2.8, .2], [-22.5, -.8], [-22.1, -15.7]]; wall(FT, G, 4, LOW); cap(FT, 4, ROOF);

    /* ================= the casino: a higher north part and a lower south part, flat roofs behind white-topped walls ================= */
    function block(r, z, L, Rf, w) { wall(r, G, z - w, L); var o = mold(r, z - w, z, .25, TRIM), q = K.offset(K.orient(r, true), .5); R.asRoof(function () { R.band(K.orient(o, true), q, z, z, TRIM); R.cap(q, [], z - .7, Rf); }); R.walls(q.slice().reverse(), z - .7, z, L, 0); }
    var CN = ring([[119.2, 186.6], [-7.9, 186.6], [-7.8, 152.7], [-3.5, 152.7], [-3.6, 121.4], [-13.6, 121.4], [-13.6, 88], [-3.2, 88], [-3.3, 68.4], [-6.4, 68.4], [-6.8, 20.2], [118.9, 20.2]]);
    var CS = ring([[5.2, 20.2], [4.9, -25.8], [26.1, -25.8], [26.1, -39.2], [99, -39.4], [99, -35.8], [121, -35.8], [121, -28.8], [127.2, -28.8], [127.2, -26.7], [133.3, -26.7], [133.4, -6.5], [127.3, -6.5], [127.3, -4.3], [118.8, -4.3], [118.8, 20.2]]);
    block(CN, 17.2, LOW, ROOF, 2.2); var EB = ring([[119.2, 155.8], [126.4, 155.8], [126.4, 186.6], [119.2, 186.6]]); block(EB, 13.2, LOW, ROOF, 1); block(CS, 13.7, LOW, ROOF, 2.2);
    var CE = Ee(119, 0); ledge(CE, 0, 26, 9.6, 10.4, 0, .3, TRIM); ledge(CE, 145, 155.6, 11.7, 12.6, 0, .3, TRIM); [[20.8, 24.4], [38, 40.6]].forEach(function (a) { on(CE, a[0], a[1], 1, 9.4, .06, RED); }); on(Ee(126.4, 0), 158.5, 163.5, 1.5, 10.6, .06, RED); on(Ee(126.4, 0), 170, 175, 1.5, 10.6, .06, RED);
    // a pavilion with a hipped tile roof: ribbed pilasters, three windows under the eave, a tall red panel
    function pav(f, w, b, z, bx) { var c = w / 2, h = b / 2; ledge(f, 0, c - h + 1, G, z - 3.3, -8, .7, KHAKI, KHAKI); ledge(f, c + h - 1, w, G, z - 3.3, -8, .7, KHAKI, KHAKI); [[0, c - h + 1], [c + h - 1, w]].forEach(function (a) { var m = (a[0] + a[1]) / 2; [-1.1, 0, 1.1].forEach(function (d) { on(f, m + d - .28, m + d + .28, 1, z - 5.6, .75, PIER); }); });
      on(f, c - 3.1, c - 1.6, z - 5, z - 2.4, .06, PANE2); on(f, c - .8, c + .8, z - 5, z - 2, .06, PANE2); on(f, c + 1.6, c + 3.1, z - 5, z - 2.4, .06, PANE2); ledge(f, c - 3.6, c + 3.6, z - 6.2, z - 5.3, 0, .4, TRIM); on(f, c - 1.6, c + 1.6, 1.2, z - 8.4, .06, RED);
      wall(rc.apply(0, bx), G, z - 1.3, WALL); mold(rc.apply(0, bx), z - 1.4, z, 1, TRIM); hip(bx[0] - 1, bx[1] + 1, bx[2] - 1, bx[3] + 1, z, z + 1.9); }
    pav(Ee(126, 106.4), 24.2, 15.6, 20.4, [112, 126, 110.9, 126.1]);   // right of the canopy
    pav(Nn(93.3, 195.7), 17.9, 12, 19.4, [77.3, 91.4, 183, 195.7]);   // north front
    on(Ee(93.3, 187.7), 0, 8.7, G, 16.1, .06, BASE); on(Nn(126.7, 130.6), 0, 7.4, G, 17.1, .06, BASE);   // their brown side walls
    var LP = [118.5, 131.8, 27.1, 36.5]; wall(rc.apply(0, LP), G, 19, WALL); on(Nn(131.8, 36.5), 0, 12.6, G, 16.4, .06, BASE); mold(rc.apply(0, LP), 18.9, 20.3, 1, TRIM); hip(117.5, 132.8, 26.1, 37.5, 20.3, 22); (function (f) { [2.4, 4.7, 7].forEach(function (c) { on(f, c - .65, c + .65, 13.8, 17.7, .06, PANE2); }); ledge(f, 1.7, 7.7, 12.6, 13.4, 0, .4, TRIM); on(f, 3.2, 6.2, 1.4, 10.6, .06, RED); ledge(f, 0, 1.4, G, 16.6, 0, .5, BROWN, BROWN); ledge(f, 8, 9.4, G, 16.6, 0, .5, BROWN, BROWN); })(Ee(131.8, 27.1));   // left of the canopy, not on the map's outline
    // the pavilion with three tall round-headed windows
    var AF = Ee(125.9, 41.4); wall(rc(117, 125.9, 41.4, 69), G, 15.6, LOW); mold(rc(117, 125.9, 41.4, 69), 15.6, 16.7, .5, TRIM); hip(116.5, 126.4, 40.9, 69.5, 16.7, 18.2); on(AF, 2.2, 25.4, 13.3, 15.4, .06, PIER); on(AF, 0, 1.9, G, 15.6, .08, TRIM); on(AF, 25.7, 27.6, G, 15.6, .08, TRIM);
    [6.9, 13.7, 20.5].forEach(function (c) { arch(AF, c, 2.6, 4, 8.7, .06, TRIM); arch(AF, c, 1.55, 4.1, 8.4, .12, PANE2); on(AF, c - 1.5, c + 1.5, 7.9, 8.1, .16, BAR); on(AF, c - .08, c + .08, 4.1, 9.9, .16, BAR); }); ledge(AF, 3, 24.6, 2.6, 4, 0, .8, TRIM);
    // round stair pavilions with a wide eave: one on the east front, one at the north
    function octo(x, y, r, z) { var a = [], q; for (q = 0; q < 8; q++) a.push([x + r * Math.cos((q + .5) * Math.PI / 4), y + r * Math.sin((q + .5) * Math.PI / 4)]); var o = ring(a), c = T(x, y), e; wall(o, G, z - 1.7, WALL); mold(o, z - 3.3, z - 2.9, .5, TRIM); e = K.orient(mold(o, z - 1.7, z, 1.3, TRIM), true);
      R.asRoof(function () { e.forEach(function (s, m) { var t = e[(m + 1) % 8]; R.facePoly([[s, z], [t, z], [c, z + 1.9]], TILE, { toward: [(s[0] + t[0]) / 2 - c[0], (s[1] + t[1]) / 2 - c[1], 5] }); }); }); return a; }
    octo(118.8, 139.3, 5.6, 19.8); octo(50.3, 190.6, 6.6, 18.2); [Ee(118.8 + 5.17, 139.3), Nn(50.3, 190.6 + 6.1)].forEach(function (f) { for (k = 0; k < 3; k++) [-1.2, 0, 1.2].forEach(function (d, m) { on(f, d - .28, d + .28, 2 + 4.7 * k - m * .5, 5.4 + 4.7 * k - m * .5, .06, PANE2); }); });
    // north front: the curved gable with its red panel, a white arcade below
    var CG = Nn(75.4, 187.1); ledge(CG, .3, 18.8, G, 13.2, 0, 5, WALL, WALL); ledge(CG, 3.6, 15.2, 13.2, 14, 0, 5, WALL, WALL); (function () { var a = [], q; for (q = 0; q <= 10; q++) { var w = Math.PI * q / 10; a.push([9.4 + 5.2 * Math.cos(w), 14 + 3.4 * Math.sin(w)]); } poly(CG, a, 5, WALL); for (q = 0; q < 10; q++) (function (u, v) { R.asRoof(function () { R.facePoly([[CG(u[0], 0), u[1]], [CG(u[0], 5), u[1]], [CG(v[0], 5), v[1]], [CG(v[0], 0), v[1]]], TRIM, { toward: [0, 0, 1] }); }); })(a[q], a[q + 1]); })(); arch(CG, 9.4, 2, 3.6, 10, 5.1, RED); ledge(CG, .3, 18.8, G, 3.5, 5, 7.4, TRIM); [2.7, 7.2, 11.7, 16.2].forEach(function (c) { arch(CG, c, 1.1, -1.2, 1.2, 7.46, DARK, 5); });
    // the corner tower at the north-east: three tiers, tile cupola
    var ct = [109.3, 124.3, 183.6, 196.7]; wall(rc.apply(0, ct), G, 18.3, LOW); cap(mold(rc.apply(0, ct), 18.3, 19.8, .8, TRIM), 19.8, TRIM); wall(rc.apply(0, ct.concat(-1.5)), 19.8, 23, LOW); cap(mold(rc.apply(0, ct.concat(-1.5)), 23, 24.2, .4, TRIM), 24.2, TRIM); var cb = [112.9, 120.7, 186.2, 194]; wall(rc.apply(0, cb), 24.2, 28.4, WALL); mold(rc.apply(0, cb), 28.3, 29.3, 1.3, TRIM); hip(111.6, 122, 184.9, 195.3, 29.3, 30.8);
    [[Ee(124.3, 183.6), 13.1], [Nn(124.3, 196.7), 15]].forEach(function (a) { var f = a[0], L = a[1]; on(f, 0, 1.7, G, 18.3, .06, PIER); on(f, L - 1.7, L, G, 18.3, .06, PIER); [-3.1, 0, 3.1].forEach(function (d) { [15.1, 11.2].forEach(function (z) { on(f, L / 2 + d - 1, L / 2 + d + 1, z - 1, z + 1, .06, TRIM); on(f, L / 2 + d - .5, L / 2 + d + .5, z - .5, z + .5, .1, PANE2); }); on(f, L / 2 + d - .5, L / 2 + d + .5, .2, 7.6, .06, PANE2); }); var q = [], m; for (m = 0; m < 8; m++) q.push([L / 2 + 1 * Math.cos(m * Math.PI / 4), 21.4 + Math.sin(m * Math.PI / 4)]); poly(f, q, -1.42, TRIM); });
    [Ee(120.7, 186.2), Nn(120.7, 194), S(112.9, 186.2), W(112.9, 194)].forEach(function (f) { arch(f, 3.9, 1.5, 24.4, 26.2, .06, PANE, 5); });
    // the entrance canopy: open below, gabled tile roof, round-headed window in the gable
    var qx = [119.4, 160.2], qy = [70.4, 104.2], ym = 87.3, PF = Ee(160.2, 70.4), PL = 33.8; cap(rc(qx[0], qx[1], qy[0], qy[1]), 4.7, SHADE, true); wall(rc(qx[0], qx[1], qy[0], qy[1]), 4.7, 6.3, TRIM); wall(rc(qx[0], qx[1] - .4, qy[0] + .4, qy[1] - .4), 6.3, 7.4, WALL);
    poly(PF, [[.4, 6.3], [PL - .4, 6.3], [PL - .4, 7.4], [PL / 2, 11.4], [.4, 7.4]], -.4, WALL); poly(PF, [[0, 7.3], [PL / 2, 11.4], [PL / 2, 12.3], [0, 8.2]], .3, TRIM); poly(PF, [[PL / 2, 11.4], [PL, 7.3], [PL, 8.2], [PL / 2, 12.3]], .3, TRIM); poly(PF, [[PL / 2 - .8, 9.6], [PL / 2 + .8, 9.6], [PL / 2 + 1.1, 12.4], [PL / 2 - 1.1, 12.4]], .4, TRIM); arch(PF, PL / 2, 2.9, -3, 4.9, .06, TRIM, 8); arch(PF, PL / 2, 2.3, -3, 4.8, .14, DARK, 8);
    [[qy[0], -1], [qy[1], 1]].forEach(function (s) { var a = T(qx[0], s[0]), b = T(qx[1] + .3, s[0]), c = T(qx[1] + .3, ym), d = T(qx[0], ym), u = T(0, s[1] * 6); R.asRoof(function () { R.facePoly([[a, 8.2], [b, 8.2], [c, 12.3], [d, 12.3]], TILE, { toward: [u[0], u[1], 20] }); }); var g = s[1] < 0 ? S(qx[0], qy[0]) : Nn(qx[1] + .3, qy[1]); on(g, 0, qx[1] - qx[0] + .3, 7.3, 8.2, .02, TRIM); });
    [160.2, 146.6, 133].forEach(function (x, m) { [70.4, 76, 82.8, 90.2, 97, 102.6].forEach(function (y, n) { if (m && n > 0 && n < 5) return; wall(rc(x - 1.6, x, y, y + 1.6), G, 4.7, PIER); }); });

    /* ================= the arena hall and, south of it, the higher pavilion built onto it ================= */
    var AR = ring([[-271.9, 88.5], [-183.9, 88.5], [-183.9, 105.6], [-129.3, 105.6], [-129.3, 113.6], [-52.2, 113.6], [-52, 196.4], [-136.3, 196.4], [-136.3, 227], [-179.4, 227], [-179.4, 245.5], [-271.9, 245.5]]); block(AR, 11, LOW, HALL, 1);
    on(S(-183.9, 105.6), 4, 24, 0, 7, .06, KHAKI); on(S(-183.9, 105.6), 28, 48, 0, 7, .06, KHAKI); wall(rc(-133.4, -129.8, 106, 109.6), 10.2, 13.6, WALL); hip(-134, -129.2, 105.4, 110.2, 13.6, 14.8);
    var PV = ring([[-257.8, -15.2], [-170.8, -15.2], [-170.8, 81.6], [-183.9, 81.6], [-183.9, 88.4], [-257.8, 88.4]]); block(PV, 18.3, WALL, HALL, 1.2);
    var PS = S(-257.8, -15.2), PW = W(-257.8, 88.4), PH = 103.6;
    function low(f, a, b) { on(f, a, b, G, 12.6, 1.1, WALL); strip([f(a, 0), f(a, 1.1)], G, 12.6, WALL); strip([f(b, 1.1), f(b, 0)], G, 12.6, WALL); ledge(f, a - .3, b + .3, 12.6, 13.7, 0, 1.5, TRIM); }
    function panel(f, a, b) { on(f, a, b, 1.5, 10.7, 1.15, TRIM); on(f, a + .25, b - .25, 1.75, 10.45, 1.2, LOW); } function red(f, c) { on(f, c - 1.4, c + 1.4, 1.5, 11.5, 1.16, RED); }
    low(PS, 0, 37.8); low(PS, 49.6, 87); panel(PS, 2, 14.5); panel(PS, 17, 30.5); red(PS, 34.6); red(PS, 52.8); panel(PS, 57, 70); panel(PS, 72.5, 85); ledge(PS, 23.1, 64.2, 17.1, 18.8, -2, .15, WALL, WALL); ledge(PS, 22.9, 64.4, 18.8, 20, -2.1, .5, TRIM);
    low(PW, PH - 37.8, PH); low(PW, 0, 37.8); panel(PW, PH - 14.5, PH - 2); panel(PW, PH - 30.5, PH - 17); red(PW, PH - 34.6); red(PW, 34.6); panel(PW, 2, 14.5); panel(PW, 17, 30.5); ledge(PW, 22.6, PH - 22.6, 17.1, 18.8, -2, .15, WALL, WALL); ledge(PW, 22.4, PH - 22.4, 18.8, 20, -2.1, .5, TRIM);

    /* ================= the parking garage: open decks, seven levels with the roof; the corner tower and frames of its east side ================= */
    var GA = ring([[-128.4, 294.7], [-128.4, 196.7], [26.7, 196.7], [26.7, 186.8], [34.4, 186.8], [34.4, 191.8], [42.4, 191.8], [41.4, 293.6]]), GI = K.offset(K.orient(GA, true), .7); wall(GI, G, 16.6, DARK); cap(GI, 16.4, DECK);
    [[G, 1.7], [3.5, 4.9], [6.7, 8.1], [9.9, 11.3], [13.1, 14.5], [16.1, 17.4]].forEach(function (b, m) { wall(GA, b[0], b[1], LOW); if (m === 5) { R.asRoof(function () { R.band(K.orient(GA, true), GI, 17.4, 17.4, TRIM); }); R.walls(GI.slice().reverse(), 16.4, 17.4, LOW, 0); } });
    var GE = Ee(42.4, 191.8); ledge(GE, 7, 25.6, G, 21.8, -3, .9, KHAKI, KHAKI); [[7.02, 8.6], [20.4, 25.58]].forEach(function (a) { on(GE, a[0], a[1], G, 21.8, .96, BASE); }); for (k = 0; k < 5; k++) { on(GE, 11.4, 17.6, 1.9 + 3.2 * k, 3.4 + 3.2 * k, .97, DARK); on(GE, 21.5, 23.6, 1.9 + 3.2 * k, 3.4 + 3.2 * k, 1, DARK); } on(GE, 11.4, 17.6, 17.8, 19.2, .97, PANE);
    var gt = [36, 43, 191.2, 198]; wall(rc.apply(0, gt), G, 20.4, WALL); on(Ee(43, 191.2), 0, 1.6, G, 18, .06, PIER); on(S(36, 191.2), 5.4, 7, G, 18, .06, PIER); on(Ee(43, 191.2), 2, 6.8, G, 18, .06, BASE); mold(rc.apply(0, gt), 20.3, 21.6, .9, TRIM); hip(35.1, 43.9, 190.3, 198.9, 21.6, 22.6); wall(rc(37.4, 41.6, 192.6, 196.6), 21.6, 25.8, WALL); [S(37.4, 192.6), Ee(41.6, 192.6), Nn(41.6, 196.6), W(37.4, 196.6)].forEach(function (f) { on(f, 1.2, 3, 23, 25.4, .06, BASE); }); mold(rc(37.4, 41.6, 192.6, 196.6), 25.7, 26.6, .8, TRIM); hip(36.6, 42.4, 191.8, 197.4, 26.6, 27.9);

    var r = R.finish();
    r.masks = [K.offset(K.orient(TW, true), -.4), rc.apply(0, sh.concat(.4)), FT, CN, EB, CS, AR, PV, GA];
    r.plants = [[-43.7, 120.8], [-145.2, 215.1], [-57.7, 115.1], [-19.8, 165.1]].map(function (t) { return [[t[0] - 1, t[1] - 1], [t[0] + 1, t[1] - 1], [t[0] + 1, t[1] + 1], [t[0] - 1, t[1] + 1]]; });   // four of the map's own trees that stood in or against the walls
    return r;
  }
});
})();
