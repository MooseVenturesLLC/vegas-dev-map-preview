/* Landmark: Palace Station, hotel tower and casino at Sahara Avenue by the freeway. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w15.md (2026-12-23).
   - Tower: sizes, window rows, roofs and signs fitted by us on three photographs (18 July 2010, 6 January 2015, 23 December 2025), good to about 1 m. It is 86 m long, as all three show it; the map's outline says 104 m.
   - Colors: the daylight picture of 23 December 2025 only, taken after the rebuild. The older two pictures give shape only.
   - Casino: OpenStreetMap contributors' outline, from our own Strip file. No open picture shows its walls after the rebuild: plain walls and roof, assumed.
   - Assumed: the paint and the sign on the north-east side (the sign's shape is from the 2010 picture), the low base except its south-east end, all flat roofs.
   Metres east (x) and north (y) of the point -115.1755, 36.1425. Tower grid: t along the tower (+ to the south-east), n across it (+ to the south-west). */
(function () {
'use strict';
VDMModels.define('L-palace-station', {
  name: 'Palace Station',
  category: 'Tourism',
  lng: -115.1755, lat: 36.1425,
  clear: 0, rot: 0,
  note: 'Tower sizes, window rows, roofs and signs fitted by us on photographs of 2010, 2015 and December 2025, good to about 1 m; colors from the picture of December 2025. The tower is 86 m long as photographed, the map outline says 104 m. ' +
    'Assumed: the casino\'s walls and roof (its outline is open map data), the paint and sign on the north-east side, all flat roofs.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#a39a87', glass: '#2a2c31', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, i, k, q, S = Math.sin(126.65 * Math.PI / 180), C = Math.cos(126.65 * Math.PI / 180);
    var WALL = P('#a39986', .02), PIER = P('#a99f8c', .02), END = P('#9d9485', .02), STR = P('#857b6d', .02), TRIM = P('#aba394', .02), SHADE = P('#8a8276', .01), BAND = P('#6c6358', .01),
      MAN = P('#7f766b', .01), GRAY = P('#6b6d6e', .01), ROOF = P('#807c76', .01), UNIT = P('#7b7973', .01), PANE = P('#434442', .02), PANE2 = P('#3a3b3b', .02), BAR = P('#2b2c2c', .01), LIT = P('#a3937a', .3, '#ffe6c4'),
      GL = P('#605f5a', .02), GL2 = P('#575651', .02), JOINT = P('#42413e', .01), SIGN = P('#a04a2b', .1, '#ff9a70'), LOW = P('#9b9384', .02), LOW2 = P('#8d8579', .02), RAIL = R.L.mesh('#a3a19a', .45, .3);
    var seed = 11; function rnd() { seed = (seed * 1103 + 12345) % 65521; return seed / 65521; } var nw = 0; function glass() { var t = rnd(), b = Math.floor(nw / 30); return nw++ % 30 === [7, 22, 3, 28, 15, 10, 25, 1][b % 8] ? LIT : t < .45 ? PANE2 : PANE; }   // one lit window in every thirty, always the same ones
    function G(t, n) { return [-10.17 + t * S + n * C, 1.3 + t * C - n * S]; }
    // a side of the tower as seen from outside: u runs to the viewer's right, n outward from the middle
    function side(s) { return function (u, n) { return G(u * s, n * s); }; } function end(s) { return function (u, n) { return G(n * s, -u * s); }; }
    var SW = side(1), NE = side(-1), SE = end(1), NW = end(-1);
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function wall(r, z0, z1, L) { R.walls(K.orient(r, true), z0, z1, L, 0); }
    function cap(r, z, L, down) { var o = K.orient(r, true); if (down) R.cap(o, [], z, L, true); else R.asRoof(function () { R.cap(o, [], z, L); }); }
    function box(t0, t1, n) { return [G(t0, n), G(t0, -n), G(t1, -n), G(t1, n)]; }
    function poly(f, pts, n, L, w) { var a = f(0, 0), b = f(0, 1); R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: w || [b[0] - a[0], b[1] - a[1], 0] }); }
    // a slab standing out from a side: front, two ends, top, underside
    function ledge(f, a, b, z0, z1, n0, n1, L, T, bare) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); if (bare) return; var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, T || L); cap(r, z0, SHADE, true); }
    function arc(c, h, z, m) { var o = [], j; for (j = 0; j <= m; j++) { var w = Math.PI * j / m; o.push([c + h * Math.cos(w), z + h * Math.sin(w)]); } return o; }
    function arch(f, c, h, z0, zs, n, L) { poly(f, [[c - h, z0], [c + h, z0]].concat(arc(c, h, zs, 8)), n, L); }
    // a round-topped front standing out from n0 to n1
    function hood(f, c, h, z0, zs, n0, n1, L) { arch(f, c, h, z0, zs, n1, L); strip([f(c - h, n0), f(c - h, n1)], z0, zs, L); strip([f(c + h, n1), f(c + h, n0)], z0, zs, L); var a = arc(c, h, zs, 8), j, o = f(0, 0), x = f(1, 0); for (j = 0; j < 8; j++) { var p = a[j], r = a[j + 1], m = (p[0] + r[0]) / 2 - c, v = (p[1] + r[1]) / 2 - zs; R.facePoly([[f(p[0], n0), p[1]], [f(p[0], n1), p[1]], [f(r[0], n1), r[1]], [f(r[0], n0), r[1]]], L, { toward: [(x[0] - o[0]) * m, (x[1] - o[1]) * m, v] }); } }
    // a half-round bay on a side
    function bay(f, c, h, d, n0, z0, z1, L, T, m) { var a = [], j; m = m || 6; for (j = 0; j <= m; j++) { var w = Math.PI * (1 - j / m); a.push(f(c + h * Math.cos(w), n0 + d * Math.sin(w))); } strip(a, z0, z1, L); if (T) { cap(a, z1, T); } return a; }
    // a steep roof: eave box to top box
    function steep(t0, t1, n0, z0, T0, T1, n1, z1, L, T) { var a = box(t0, t1, n0), b = box(T0, T1, n1), c = G((t0 + t1) / 2, 0); a.forEach(function (p, j) { var j1 = (j + 1) % 4, r = a[j1], mx = (p[0] + r[0]) / 2 - c[0], my = (p[1] + r[1]) / 2 - c[1]; R.facePoly([[p, z0], [r, z0], [b[j1], z1], [b[j], z1]], L, { toward: [mx, my, 2] }); }); if (T) cap(b, z1, T); }

    /* ================= the tower's two end blocks: striped walls, a tall slit of windows, a glazed half-round bay on each side, steep roof ================= */
    var H = 2.85, T = 43.12, N = 8.84, FN = 10.6, PN = 11;
    [1, -1].forEach(function (s) {
      var a = s > 0 ? 33.4 : -T, b = s > 0 ? T : -33.4, e = s > 0 ? SE : NW;
      wall(box(a, b, N), -1, 64.8, END); wall(box(a - .3, b + .3, N + .35), 64.7, 65.9, STR); cap(box(a - .3, b + .3, N + .35), 64.7, SHADE, true); wall(box(a - .6, b + .6, N + .85), 65.9, 66.9, TRIM); cap(box(a - .6, b + .6, N + .85), 65.9, SHADE, true);
      steep(a - .6, b + .6, N + .85, 66.9, s > 0 ? 35 : -41.2, s > 0 ? 41.2 : -35, 7.35, 74.1, MAN, GRAY);
      for (i = 0; i < 19; i++) { var z = 62.73 - H * i; [SW, NE].forEach(function (f) { var o = f === SW ? s : -s; on(f, o > 0 ? 40.65 : -T, o > 0 ? T : -40.65, z, z + .88, N + .05, STR); on(f, o > 0 ? 35 : -36.8, o > 0 ? 36.8 : -35, z, z + .88, N + .05, STR); }); }
      for (i = 0; i < 22; i++) { var y = 62.73 - H * i, w = i > 18 ? 13.65 : N; on(e, e === SE ? -w : -N, -1.85, y, y + .88, T + .05, STR); on(e, 1.85, e === NW ? w : N, y, y + .88, T + .05, STR); }
      hood(e, 0, 1.85, -1, 60.75, T, T + .35, TRIM); arch(e, 0, 1.12, 55.7, 60.55, T + .42, PANE2); for (k = 0; k < 9; k++) on(e, -1.12, 1.12, 49.3 - 5.7 * k, 54.1 - 5.7 * k, T + .42, k % 3 ? PANE : PANE2);
      hood(e, 0, 1.3, 66.9, 69.8, 39.4, T + .3, TRIM); arch(e, 0, .8, 67.2, 69.6, T + .36, BAR);
      [SW, NE].forEach(function (f) { var c = (f === SW ? s : -s) * 38.7; for (k = 0; k < 10; k++) { bay(f, c, 1.95, 2, N, 8.6 + 5.7 * k, 8.6 + 5.7 * k + 5.35, k % 2 ? GL : GL2); bay(f, c, 1.95, 2, N, 8.6 + 5.7 * k + 5.35, 8.6 + 5.7 * k + 5.7, JOINT); }
        bay(f, c, 2.3, 2.4, N, 65.4, 67.5, TRIM, TRIM, 8); hood(f, c, .95, 67.5, 70, 7.4, 10.1, TRIM); arch(f, c, .5, 67.9, 69.7, 10.16, BAR); });
    });

    /* ================= the long sides: pairs of windows two floors high between piers, arched top row, dark bracketed cornice ================= */
    wall(box(-35, 35, FN), -1, 65, WALL); cap(box(-35, 35, 11.6), 65.1, ROOF);
    var B = [-32.6, -24.45, -16.3, -8.15, 2.05, 10.2, 18.35, 26.5];
    function pane(f, a, b, z0, z1, L) { on(f, a, b, z0, z1, FN + .06, L); }
    function twin(f, a, zr, zs) { var L = rnd() < .5 ? PANE : PANE2; pane(f, a, a + 6.1, 55.7, zr, L); [a + 1.1, a + 5].forEach(function (c) { arch(f, c, 1.1, zr, zs, FN + .06, L); }); pane(f, a, a + 6.1, 57.6, 58.2, BAR); on(f, a, a + 6.1, 57.6, 58.2, FN + .08, BAR); }
    function rows(f, a, b, solo) { for (k = 0; k < 8; k++) { var z = 54.1 - 5.7 * k; (solo ? [[a, b]] : [[a, a + 2.25], [b - 2.25, b]]).forEach(function (w) { pane(f, w[0], w[1], z - 4.8, z, glass()); on(f, w[0], w[1], z - 2.7, z - 2.1, FN + .08, BAR); }); }
      for (k = 0; k < 9; k++) { var y = 54.1 - 5.7 * k, y1 = k ? y + .9 : y + 1.6; if (k > 7) { y = 8.4; y1 = 9.4; } on(f, a, b, y, y1, FN + .25, PIER); var r = [f(a, FN), f(a, FN + .25), f(b, FN + .25), f(b, FN)]; cap(r, y1, PIER); cap(r, y, SHADE, true); }
      if (!solo) { on(f, a + 2.25, b - 2.25, 9, 54.5, FN + .25, PIER); strip([f(a + 2.25, FN), f(a + 2.25, FN + .25)], 9, 54.5, SHADE); strip([f(b - 2.25, FN + .25), f(b - 2.25, FN)], 9, 54.5, SHADE); } }
    function pier(f, a, b, z1) { ledge(f, a, b, 8.4, z1 || 62.4, FN, PN, PIER, PIER); }
    function cornice(f, a, b) { ledge(f, a, b, 62.3, 64.5, FN, PN + .25, BAND); [0, 1, 2, 3].forEach(function (j) { var c = a < 0 ? a + .5 + 8.15 * j : b - .5 - 8.15 * j; if (c > a && c < b) ledge(f, c - .45, c + .45, 62, 64.5, PN, PN + .8, BAND); }); }
    B.forEach(function (a, j) { var m = j === 3 || j === 4; twin(SW, a, m ? 62.2 : 60.2, m ? 63 : 60.8); rows(SW, a, a + 6.1); if (!m) { twin(NE, a, 60.2, 60.8); rows(NE, a, a + 6.1); } });
    [[-35, -32.6], [-26.5, -24.45], [-18.35, -16.3], [-10.2, -8.15], [-2.05, -.95], [.95, 2.05], [8.15, 10.2], [16.3, 18.35], [24.45, 26.5], [32.6, 35]].forEach(function (p, j) { pier(SW, p[0], p[1], j > 2 && j < 7 ? 64.4 : 0); if (j < 4 || j > 5) pier(NE, p[0] < 0 && j === 3 ? -10.2 : p[0], j === 6 ? 10.2 : p[1], j > 2 && j < 7 ? 64.4 : 0); });
    cornice(SW, -35.2, -9.4); cornice(SW, 9.4, 35.2); cornice(NE, -35.2, -9.4); cornice(NE, 9.4, 35.2);
    ledge(SW, -35.4, 35.4, 64.5, 65.1, FN, 12, TRIM, TRIM); ledge(NE, -35.4, -5.2, 64.5, 65.1, FN, 12, TRIM, TRIM); ledge(NE, 5.2, 35.4, 64.5, 65.1, FN, 12, TRIM, TRIM);
    // south-west middle: a narrow strip of pale glass
    for (k = 0; k < 10; k++) { on(SW, -.95, .95, 8.4 + 5.6 * k, 8.4 + 5.6 * k + 5.3, PN - .1, k % 2 ? GL : GL2); on(SW, -.95, .95, 8.4 + 5.6 * k + 5.3, 14 + 5.6 * k, PN - .1, JOINT); }
    // north-east middle: a glazed half-round shaft in a tall round-headed frame, one row of single windows on each side
    [-7.75, 5.55].forEach(function (a) { rows(NE, a, a + 2.2, true); arch(NE, a + 1.1, 1.1, 55.7, 62.7, FN + .06, PANE2); });
    ledge(NE, -5.2, 5.2, -1, 53.4, FN, PN + .3, PIER, PIER); [-3.25, 3.25].forEach(function (c) { hood(NE, c, 1.95, 53.3, 68, 7, 11.8, TRIM); cap([NE(c - 1.95, FN), NE(c - 1.95, 11.8), NE(c + 1.95, 11.8), NE(c + 1.95, FN)], 53.3, SHADE, true); arch(NE, c, .92, 55.5, 68, 11.86, PANE2); });
    hood(NE, 0, 2.7, 64, 70.8, 7, 12, TRIM); arch(NE, 0, 1.65, 68.5, 70.8, 12.06, PANE2);
    for (k = 0; k < 10; k++) { bay(NE, 0, 2.1, 1.7, PN + .3, 11 + 5.56 * k, 11 + 5.56 * k + 5.2, k % 2 ? GL : GL2); bay(NE, 0, 2.1, 1.7, PN + .3, 16.2 + 5.56 * k, 16.56 + 5.56 * k, JOINT); } bay(NE, 0, 2.4, 2, PN + .3, 66.5, 68.2, TRIM, TRIM, 8); bay(NE, 0, 3.4, 2.6, PN + .3, 8, 11, PIER, MAN, 8);
    // the higher middle block, its steep roof with the gray top, railing and flagpole
    wall(box(-9.3, 9.3, 10.8), 65, 68.3, WALL); wall(box(-9.7, 9.7, 11.3), 68.1, 68.9, TRIM); cap(box(-9.7, 9.7, 11.3), 68.1, SHADE, true); steep(-9.7, 9.7, 11.3, 68.9, -7.4, 7.4, 8.9, 75.4, MAN); steep(-7.4, 7.4, 8.9, 75.4, -2.75, 2.75, 2.75, 77.6, GRAY, GRAY); wall(box(-2.6, 2.6, 2.6), 77.6, 78.6, RAIL);
    var fp = G(0, 0); R.member([fp[0], fp[1], 77.6], [fp[0], fp[1], 92], .3, .3, TRIM);
    // south-west middle: three round-headed windows with a small balcony
    [-3.15, 3.15].forEach(function (c) { hood(SW, c, 1.75, 65.1, 69.1, 7, 11.6, TRIM); arch(SW, c, 1.05, 66.4, 68.85, 11.66, PANE2); }); hood(SW, 0, 2.5, 65.1, 71.2, 7, 11.8, TRIM); arch(SW, 0, 1.15, 70, 71.5, 11.86, PANE2); bay(SW, 0, 1.6, 1.3, 11.8, 67.2, 69.9, PIER, TRIM, 6);

    /* ================= the name on both long sides: block letters standing on the roof behind the cornice ================= */
    var bar = function (a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }, ST = bar(0, .3, 0, 1), GF = {
      P: [ST, bar(0, .92, .82, 1), bar(0, .92, .4, .57), bar(.66, 1, .46, .94)], A: [[[0, 0], [.28, 0], [.62, 1], [.38, 1]], [[.72, 0], [1, 0], [.62, 1], [.38, 1]], bar(.2, .8, .24, .4)], L: [ST, bar(0, 1, 0, .19)], C: [ST, bar(0, 1, .81, 1), bar(0, 1, 0, .19), bar(.76, 1, .66, 1)], E: [ST, bar(0, 1, .81, 1), bar(0, .85, .41, .59), bar(0, 1, 0, .19)],
      S: [bar(0, 1, .82, 1), bar(0, .3, .45, .95), bar(0, 1, .41, .59), bar(.7, 1, .05, .55), bar(0, 1, 0, .18)], T: [bar(0, 1, .8, 1), bar(.34, .66, 0, 1)], I: [bar(.3, .7, 0, 1)], O: [ST, bar(.7, 1, 0, 1), bar(.2, .8, .81, 1), bar(.2, .8, 0, .19)], N: [ST, bar(.7, 1, 0, 1), [[0, 1], [.32, 1], [1, 0], [.68, 0]]] };
    [SW, NE].forEach(function (f) { [['PALACE', -30, -12], ['STATION', 12.3, 32]].forEach(function (w) { var n = w[0].length, p = (w[2] - w[1]) / n; ledge(f, w[1] - .2, w[2] + .2, 65.1, 66, 6.6, 7, SHADE, SHADE); on(f, w[1], w[2], 69, 69.15, 6.95, TRIM);
      w[0].split('').forEach(function (c, j) { GF[c].forEach(function (g, m) { poly(f, g.map(function (t) { return [w[1] + p * (j + .08 + .84 * t[0]), 66.1 + t[1] * (j ? 2.95 : 3.6)]; }), 7.05 + .01 * m, SIGN); }); }); }); });

    /* ================= the low base along the tower's foot (its south-east end as photographed in 2015), and the casino: outline from the map, plain walls (assumed) ================= */
    var BASE = [G(-T, 13.7), G(-T, -11.5), [-2.5, 13.6], G(T, -12.45), G(T, 13.7)]; wall(BASE, -1, 9.5, END); cap(BASE, 9, ROOF);
    var CAS = K.orient([[17.1, 99.4], [-2.5, 13.6], [39.9, -21], [61.7, -6.2], [83.9, -21.6], [81.4, -24.9], [117.6, -52.1], [113.5, -57], [127.1, -66.5], [133.8, -57.4], [128.4, -53.7], [154.2, -19.3], [157.1, -22.9], [180.3, 7.2], [186.9, 3.9], [196, 16.5], [190.6, 21], [199.6, 31.8], [191.8, 38.4], [199.1, 47.4], [199.6, 54.5], [168.4, 80.3], [160.3, 77.9], [154.7, 71.8], [141.3, 74.3], [145.3, 91.4], [103.6, 101.5], [98.4, 79.1], [86.1, 81.6], [93.2, 105.9], [54.9, 115.4], [51.6, 102.5], [56.3, 100.3], [53.7, 90.9]], true), CI = K.offset(CAS, .5);
    wall(CAS, -1, 8.4, LOW); wall(CAS, 8.4, 9.6, LOW2); R.asRoof(function () { R.band(CAS, CI, 9.6, 9.6, LOW); R.walls(CI.slice().reverse(), 8.9, 9.6, LOW2, 0); R.cap(CI, [], 8.9, ROOF); });
    [[62, 60, 12, 6], [40, 40, 9, 7], [88, 30, 14, 7], [120, 55, 10, 8], [118, -20, 13, 7], [150, 25, 11, 8], [165, 50, 9, 6], [90, 0, 8, 6], [70, 92, 9, 6], [125, 85, 8, 6]].forEach(function (u, j) { var r = K.rect(u[0], u[1], u[2], u[3], -.64); wall(r, 8.8, 10.8 + (j % 3) * .4, UNIT); cap(r, 10.8 + (j % 3) * .4, UNIT); });
    return R.finish();
  }
});
})();
