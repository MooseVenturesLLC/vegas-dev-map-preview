/* Landmark: the Galleria at Sunset mall (named Mershops Galleria at Sunset since 2025), West Sunset Road, Henderson, 89014. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w18.md (2026-12-23).
   - Roofs, skylights, domes and north fronts: an aerial of 25 May 2015 (more than ten years old). South and east fronts, colors and heights: a drone picture on the mall's own site, file date 6 December 2024. Entrance canopies: two pictures on the same site, one dated 14 February 2024.
   - Both cameras fitted by us to the outline of our own map (open map data); places good to about 2 m, heights to about 1 m.
   - The map's outline is cut in two along north -70.8. No picture shows a wall there: this is one building.
   - Assumed: Dillard's west front below its roof edge, the plain walls no picture shows, the doors. The land by the two middle south entrances is really about 5 m higher than on our map: walls and posts there run down further than in life.
   Metres east (x) and north (y) of the point -115.0405, 36.0675; heights are read above that same zero and lifted by H, because the map stands the model on the land at its middle. */
(function () {
'use strict';
VDMModels.define('L-galleria-sunset', {
  name: 'Galleria at Sunset',
  category: 'Tourism',
  lng: -115.042168, lat: 36.06732,
  clear: 0, rot: 0,
  note: 'Roofs, skylights and north fronts from an aerial of 25 May 2015; south and east fronts, colors and heights from a drone picture of December 2024, both fitted by us to the outline, good to about 2 m in place and 1 m in height. ' +
    'Assumed: the west front, plain walls no picture shows, the doors. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#a39d88', glass: '#2a2d2c', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, H = 2.6, G = -4.2, i, j;
    var WALL = P('#a29c88', .02), WHITE = P('#a5a294', .02), TRIM = P('#aba899', .02), MACY = P('#9d947d', .02), SHADE = P('#7c776a', .01), LOW = P('#98958a', .01), SLOPE = P('#a7a499', .01), DILL = P('#747a73', .01), MROOF = P('#79766b', .01), DROOF = P('#747b76', .01), VAULT = P('#888e88', .01),
      TEAL = P('#4c6763', .02), PANE = P('#2f3b3f', .02), PANE2 = P('#3a474a', .02), BAR = P('#8d918a', .01), SUN = P('#262a30', .01), KOHL = P('#83704f', .02), TAN = P('#93845f', .02), BRICK = P('#77684c', .02), RED = P('#643728', .02), RUST = P('#55392b', .02), DARK = P('#2b2c2a', .01), LIT = P('#a3937a', .3, '#ffe6c4'),
      METAL = P('#6c716d', .02), WOOD = P('#665038', .02), INFILL = P('#83786a', .02), UNIT = P('#8b8c84', .01), PORTAL = P('#4c3a30', .02), GRAY = P('#928f80', .02);
    function T(p) { return [p[0] + 149.95, p[1] + 19.98]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0 + H, z1 + H, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, pts, n, L) { var a = f(0, 0), b = f(0, 1); R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1] + H]; }), L, { toward: [b[0] - a[0], b[1] - a[1], 0] }); }
    function wall(r, z0, z1, L) { R.walls(r, z0 + H, z1 + H, L, 0); }
    function cap(r, z, L, down) { if (down) R.cap(r, [], z + H, L, true); else R.asRoof(function () { R.cap(r, [], z + H, L); }); }
    // a flat roof behind its wall: outer wall, light edge, inner wall, roof
    function block(a, z, d, L, Rf, z0, e) { var r = ring(a), q = K.offset(r, e || .5); wall(r, z0 == null ? G : z0, z, L); R.asRoof(function () { R.band(r, q, z + H, z + H, TRIM); R.cap(q, [], z - d + H, Rf); }); R.walls(q.slice().reverse(), z - d + H, z + H, L, 0); }
    function ledge(f, a, b, z0, z1, n0, n1, L, Tp) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); cap(r, z1, Tp || L); cap(r, z0, SHADE, true); }
    function arch(c, h, z0, zs, rise) { var o = [[c - h, z0], [c + h, z0]], q, w; for (q = 0; q <= 8; q++) { w = Math.PI * q / 8; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    function tilt(pts, L) { R.asRoof(function () { R.facePoly(pts.map(function (p) { return [T(p), p[2] + H]; }), L, { toward: [0, 0, 1] }); }); }
    // a box from two opposite numbers: center, length along dir, width, bottom and top
    function box(x, y, l, w, a, z0, z1, L, Tp) { var p = T([x, y]); R.box(p[0], p[1], z0 + H, l, w, z1 - z0, a, L, Tp); }
    // a white gabled roof along the line a to b, half width h; s: a dark strip of glass lies on the ridge
    function gable(a, b, h, zb, zr, s) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; dx /= l; dy /= l;
      function q(p, d, z) { return [p[0] + nx * d, p[1] + ny * d, z]; }
      tilt([q(a, h, zb), q(b, h, zb), q(b, 0, zr), q(a, 0, zr)], SLOPE); tilt([q(a, -h, zb), q(b, -h, zb), q(b, 0, zr), q(a, 0, zr)], SLOPE);
      [[a, -1], [b, 1]].forEach(function (e) { R.facePoly([q(e[0], h, zb), q(e[0], -h, zb), q(e[0], 0, zr)].map(function (p) { return [T(p), p[2] + H]; }), WHITE, { toward: [dx * e[1], dy * e[1], 0] }); });
      if (s) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l * s, 2, Math.atan2(dy, dx), zr - .35, zr + .2, PANE, PANE); }
    function dome(x, y, r, z) { var p = T([x, y]); R.dome(p[0], p[1], r, z + H, r * .62, PANE2, 12, 3); }

    /* ================= the shops between the stores: one roof, no seam ================= */
    block([[-246.2, -12.1], [-307.5, -23.8], [-315, -8.2], [-293.4, -125.7], [-297.2, -103.4], [-266.1, -94], [-248.3, -90.3], [-151, -71.8], [-145.9, -86.7], [-137.2, -86.7], [-125.6, -87.2], [-96.7, -86.2], [-73.1, -94.4], [-51.6, -25.1], [-35.9, -30.9], [-5.1, -3.9], [-48.5, 47.1], [-56.7, 56.3], [-56.7, 59.2], [-85.6, 60.6], [-105.8, 42.8], [-102.7, 5.1], [-161.5, -4.3], [-163.7, 12.5], [-206.6, 4.3], [-213.9, -6.3]].filter(function (p, m) { return m !== 2 && m !== 3; }), 10.5, .9, WALL, LOW);
    // the raised hall with the long glass roof, eight windows to the south
    var SK = [[-80, -55.3], [-75.1, -42.7], [-97.4, -29.5], [-97.4, -22.8], [-116.6, -23.9], [-117.8, -16.8], [-145.5, -22.4], [-144.6, -35.8]]; wall(ring(SK), 9.5, 14.8, WHITE); cap(ring(SK), 14.8, LOW);
    var SF = F([-144.6, -35.8], [-80, -55.3]); for (j = 0; j < 8; j++) { var u = 9.1 + 6.18 * j; on(SF, u - 1.2, u + 1.2, 9.6, 11.8, .06, j === 5 ? LIT : PANE); on(SF, u - .08, u + .08, 9.6, 11.8, .1, BAR); }
    (function () { var A = [-90.4, -50.7], B = [-137, -36.5], C = [-134.8, -28.4], D = [-88.2, -42.6], za = 14.85, zr = 18.1, m = function (p, q, t, z) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, z]; }, z = function (p) { return [p[0], p[1], za]; }, r0 = m(m(A, D, .5), m(B, C, .5), .07, zr), r1 = m(m(A, D, .5), m(B, C, .5), .93, zr);
      tilt([z(A), z(B), r1, r0], PANE); tilt([z(D), z(C), r1, r0], PANE2); tilt([z(A), z(D), r0], PANE2); tilt([z(B), z(C), r1], PANE);
      for (var k = 0; k <= 12; k++) { var t = k / 12, w = .0045; [[A, B], [D, C]].forEach(function (s) { var up = function (p) { return [p[0], p[1], p[2] + .1]; }; tilt([up(m(s[0], s[1], t * (1 - 2 * w), za)), up(m(s[0], s[1], t * (1 - 2 * w) + 2 * w, za)), up(m(r0, r1, t * (1 - 2 * w) + 2 * w, zr)), up(m(r0, r1, t * (1 - 2 * w), zr))], BAR); }); } })();
    // the west arm: a long low gable with glass along its ridge, two raised blocks with domes
    gable([-146.5, -30.6], [-206.5, -42.2], 15.5, 9.6, 15.3, .82); gable([-225, -45.8], [-260.5, -52.6], 15.5, 9.6, 15.2, .76); gable([-279.5, -56.6], [-299, -60.3], 14, 9.6, 15.2, .6);
    [[[-205, -54], [-223.6, -56.6], [-226.2, -37.2], [-207.8, -34.2]], [[-259, -62.3], [-276.4, -66.2], [-280.5, -48.2], [-261.3, -44.1]]].forEach(function (b) { wall(ring(b), 9.5, 15.9, WHITE); cap(ring(b), 15.9, LOW); }); dome(-215.3, -46.3, 3.7, 15.9); dome(-270.1, -54.5, 3.7, 15.9);
    [[F([-207.8, -34.2], [-226.2, -37.2]), 9.3], [F([-276.4, -66.2], [-259, -62.3]), 8.9]].forEach(function (a) { poly(a[0], arch(a[1], 5.6, 10.1, 10.4, 2.6), .06, PANE); [-3.7, -1.9, 0, 1.9, 3.7].forEach(function (d) { on(a[0], a[1] + d - .09, a[1] + d + .09, 10.1, 11.9, .1, BAR); }); on(a[0], a[1] - 5.3, a[1] + 5.3, 11.1, 11.25, .1, BAR); });
    // short gables across it
    gable([-213.2, -55], [-210.1, -72.5], 12, 9.6, 14.8, .6); gable([-271, -46.6], [-274.3, -27.6], 11.5, 9.6, 14.6); gable([-128.2, -20], [-130.6, -4.7], 11, 9.6, 14.4, .75); gable([-77.5, -49.9], [-59.5, -56], 11.5, 9.6, 14.5, .7); gable([-65.5, -6], [-90, -27.6], 12, 9.6, 14.7, .8);
    // the north-east hall: two domes, six windows
    var DB = [[-36.8, 3.3], [-37.3, 9.3], [-67.6, 40], [-88.2, 21.6], [-67.5, -8.1]]; wall(ring(DB), 9.5, 15.3, WHITE); cap(ring(DB), 15.3, LOW); dome(-55.2, 5.1, 3.8, 15.3); dome(-69.1, 21.6, 3.8, 15.3);
    var DF = F([-67.5, -8.1], [-36.8, 3.3]); [14.5, 18.7, 22.9, 26.8, 30.8].concat(10.4).forEach(function (u, m) { on(DF, u - 1.2, u + 1.2, 9.6, 11.6, .06, m === 2 ? LIT : PANE); on(DF, u - .08, u + .08, 9.6, 11.6, .1, BAR); });
    tilt([[-46.3, 18.6, 14], [-66.8, 39.3, 14], [-62.6, 50, 9.7], [-41, 30, 9.7]], SLOPE); tilt([[-46.3, 18.6, 14], [-41, 30, 9.7], [-38.5, 27, 9.7], [-44, 16.2, 9.7]], WHITE); tilt([[-69, 38.8, 12.6], [-87.8, 22.2, 12.6], [-93.2, 27.6, 9.7], [-73.6, 47.6, 9.7]], SLOPE); gable([-39.6, 13.2], [-26.5, 21.6], 9, 9.6, 13.8, .7);

    /* ================= Macy's: the south-east arm ================= */
    var SA = [71.1, -139.2], NE = [93.3, -75.6]; block([SA, NE, [-51.6, -25.1], [-73.5, -88.4]], 12.4, 1, MACY, MROOF);
    // its three entrance towers with lower shoulders
    function tower(a, b, back, z, L) { var f = F(a, b), q = [f(f.L, -back), f(0, -back)]; return { f: f, r: [a, b].concat(q.map(function (p) { return [p[0] - 149.95, p[1] - 19.98]; })), z: z }; }
    function door(f, c) { poly(f, arch(c, 4.7, G, 12.4, 1.6), .06, TRIM); poly(f, arch(c, 3.6, G, 11.6, 1.2), .12, INFILL); [3.6, 5.6, 7.6, 9.6, 11.4].forEach(function (z) { on(f, c - 3.5, c + 3.5, z, z + .16, .17, TRIM); }); on(f, c - 3.4, c + 3.4, G, 1.6, .17, DARK); ledge(f, c - 4.2, c + 4.2, 1.7, 2.5, 0, 1.6, GRAY); }
    [[[-20.6, -109.6], [-3.2, -116], 12.5, 17], [[82, -116.6], [88, -99.4], 11.5, 17], [[18.8, -46.8], [4.5, -42], 12, 15.9]].forEach(function (t, m) { var w = tower(t[0], t[1], t[2], t[3]); block(w.r, w.z, .9, MACY, MROOF, null, .45); door(w.f, w.f.L / 2); });
    [[[-31.6, -103.9], [-20.8, -107.8], 7.5], [[-3, -114.6], [9.9, -119], 7.5], [[79, -121.2], [81.3, -115.2], 8], [[87.4, -97.2], [89.4, -91.6], 8], [[28.2, -52], [18.7, -48.6], 7.5], [[4.6, -43.2], [-6.2, -39.9], 7.5]].forEach(function (t, m) { var w = tower(t[0], t[1], t[2], m > 3 ? 13.7 : 14.2); block(w.r, w.z, .8, MACY, MROOF, null, .4); });
    block([[-32.8, -80.1], [-57.3, -72.2], [-49.9, -46], [-24.2, -54.9]], 14, 1.6, MACY, MROOF, 11.4); box(-41, -63, 11, 8, -.33, 12.3, 13.8, UNIT, UNIT);
    // the solar panels on its roof
    [[[-7, -70.9], [26.3, -83.6], [22.8, -96.4], [-2.7, -88.4]], [[32.4, -80.7], [63.1, -90.8], [59.4, -107.4], [25.4, -97.2]], [[21.8, -101.6], [57.8, -113.4], [54.1, -127], [17.6, -113.6]], [[65.4, -92.6], [73.4, -95.4], [69.8, -108.6], [62, -107.2]], [[6.4, -96.6], [17.4, -100], [14.2, -111.6], [9.6, -110.2]]].forEach(function (q) { var r = ring(q); wall(r, 11.3, 11.9, SUN); cap(r, 11.9, SUN); });

    /* ================= Dillard's: the west end, three vaulted entrances ================= */
    block([[-293.4, -125.7], [-331.5, -132.9], [-373, -141.1], [-384.6, -83.8], [-395.7, -23.2], [-315.1, -7.2]], 11.3, .9, WALL, DILL);
    function vault(a, b, len, h) { var f = F(a, b), l = f.L, c = l / 2, zs = 14.9 - h, q, d = -len, o = arch(c, c, G, zs, h), pt = function (k, n) { return [f(o[k][0], n), o[k][1] + H]; };
      strip([f(0, d), f(0, 0)], G, zs, WHITE); strip([f(l, 0), f(l, d)], G, zs, WHITE); poly(f, o, 0, TRIM); poly(f, arch(c, c - 2, G, zs - .3, h - 1.9), .06, SHADE); on(f, c - 3.6, c + 3.6, G, .6, .12, DARK); ledge(f, 2, l - 2, 1.4, 2.4, 0, .6, TRIM);
      R.asRoof(function () { for (q = 2; q < o.length - 1; q++) { var A = o[q], B = o[q + 1], mm = (A[0] + B[0]) / 2 - c, s = f(1, 0), t = f(0, 0); R.facePoly([pt(q, 0), pt(q + 1, 0), pt(q + 1, d), pt(q, d)], TEAL, { toward: [(s[0] - t[0]) * mm, (s[1] - t[1]) * mm, (A[1] + B[1]) / 2 - zs + 1] }); } });
      var bk = f(0, 0), bo = f(0, 1); R.facePoly(o.slice(2).map(function (p, k) { return [f(p[0], d), p[1] + H]; }), WHITE, { toward: [bk[0] - bo[0], bk[1] - bo[1], 0] }); }
    vault([-343.6, -141.2], [-329.7, -138.5], 20, 6.6); vault([-353.4, -9.9], [-366.4, -12.5], 18, 6); vault([-394.4, -71], [-391.7, -84.7], 16, 6);
    [[-306, -101.5], [-310.7, -91.8], [-311, -81.2], [-318.6, -50.6], [-318, -40], [-322, -30.2], [-368.8, -113.2], [-367.7, -102.5], [-372, -93], [-378.2, -62], [-377, -52], [-381, -41.6]].forEach(function (p) { box(p[0], p[1], 10.6, 2.6, 1.86, 10.4, 12.4, UNIT, WHITE); });

    /* ================= the north: J. C. Penney, Kohl's and the store with the long vault ================= */
    var JP = [[-161.5, -4.3], [-102.7, 5.1], [-108.7, 42.3], [-113.6, 68.8], [-111.4, 74.5], [-113.1, 81.8], [-117.9, 87.1], [-120.3, 102.5], [-135.3, 107.8], [-138.6, 97.7], [-154.6, 94.8], [-158.9, 96], [-166.1, 96.9], [-172, 94], [-178.7, 89.5], [-171.4, 53.4], [-174.6, 50.5], [-174.8, 41.8], [-173.6, 36.6], [-169.5, 31.7]];
    block(JP, 8.8, .6, WALL, SLOPE); block([[-110.2, 18.5], [-120.4, 16.6], [-122.6, 27.6], [-112.4, 29.5]], 11, .5, UNIT, UNIT, 8);
    [[[-158.9, 96], [-166.1, 96.9]], [[-174.7, 50.5], [-174.8, 41.8]], [[-111.4, 74.5], [-113.1, 81.8]]].forEach(function (e) { var f = F(e[0], e[1]); on(f, .8, f.L - .8, G, 1.6, .06, DARK); on(f, .8, f.L - .8, 1.6, 2.5, .1, TRIM); });
    var KR = [[-246.2, -12.1], [-257.3, 48.6], [-277, 44.9], [-277.4, 46.6], [-296.4, 43], [-296.2, 41.2], [-318.5, 37], [-314.7, 17.3], [-317.1, 16.8], [-312.7, -4.4], [-310.8, -3.9], [-307, -23.6]]; block(KR, 8.7, .6, KOHL, SLOPE); var KN = F([-277.4, 46.6], [-296.4, 43]); on(KN, 0, KN.L, G, 8.7, .06, GRAY); ledge(KN, 4.6, 15, 8.5, 9.8, -3, .1, GRAY); on(KN, 5.4, 14, G, .6, .12, DARK);
    var KE = F([-246.2, -12.1], [-257.3, 48.6]); on(KE, 18, 40, 1, 7, .06, GRAY); on(KE, 24, 34, G, .4, .12, DARK); [[-268, 4], [-279, 8], [-296, 2], [-268, 28], [-296, 22], [-300, -10], [-296, 33], [-283, -14]].forEach(function (p) { box(p[0], p[1], 4, 2.4, .2, 8, 9.9, UNIT, UNIT); });
    // the store with the vault (Dick's Sporting Goods)
    var DR = [[36.4, 42.3], [25.8, 54.8], [21, 56.7], [14.2, 74.6], [8.5, 74.6], [-2.6, 87.1], [-14.2, 77.9], [-23.4, 89], [-47.5, 68.3], [-36.9, 56.7], [-48.5, 47.1], [-5.1, -3.9]]; block(DR, 7.9, .6, WALL, DROOF);
    var DE = F([-5.1, -3.9], [36.4, 42.3]), DN = F([8.5, 74.6], [-2.6, 87.1]); on(DE, 44, DE.L, G, 7.9, .06, TAN); ledge(DE, 50, 60, G, 8.8, -1.5, .7, BRICK, TRIM); on(DE, 51.4, 58.6, G, .4, .75, DARK); on(DN, 0, DN.L, G, 7.2, .06, TAN); on(F([36.4, 42.3], [25.8, 54.8]), 0, 16.4, G, 7.2, .06, TAN); [2, 6.4, 10.8, 15].forEach(function (u) { on(F([36.4, 42.3], [25.8, 54.8]), u - .7, u + .7, G, 7.4, .12, BRICK); on(DN, u - .7, u + .7, G, 7.4, .12, BRICK); });
    (function () { var A = [26.6, 59.4], B = [13.4, 75.2], f = F(A, B), l = f.L, d = -56.5, c = l / 2, o = arch(c, c, 9.2, 9.2, 4.5).slice(2), q; strip([f(0, d), f(0, 0)], 7, 9.2, PANE); strip([f(l, 0), f(l, d)], 7, 9.2, PANE);
      strip([f(0, -9), f(0, 0)], G, 7.2, PANE); strip([f(l, 0), f(l, -9)], G, 7.2, PANE); poly(f, arch(c, c, G, 9.2, 4.5), 0, PANE2); for (q = 1; q < 6; q++) on(f, l * q / 6 - .12, l * q / 6 + .12, G, 9.2 + 4.3 * Math.sin(Math.acos(Math.abs(2 * q / 6 - 1))), .06, BAR); [0, 4.6, 9.2].forEach(function (z) { on(f, .2, l - .2, z, z + .25, .07, BAR); });
      R.asRoof(function () { for (q = 0; q < o.length - 1; q++) { var a = o[q], b = o[q + 1], mm = (a[0] + b[0]) / 2 - c, s = f(1, 0), t = f(0, 0); R.facePoly([[f(a[0], .8), a[1] + H], [f(b[0], .8), b[1] + H], [f(b[0], d), b[1] + H], [f(a[0], d), a[1] + H]], VAULT, { toward: [(s[0] - t[0]) * mm, (s[1] - t[1]) * mm, 6] }); } });
      var u0 = f(0, 0), u1 = f(0, 1); R.facePoly(o.map(function (p) { return [f(p[0], d), p[1] + H]; }), PANE, { toward: [u0[0] - u1[0], u0[1] - u1[1], 0] }); })();
    [[-30, 34], [-22, 22], [-10, 12], [2, 20], [12, 32], [22, 44], [-36, 50], [-34, 66], [-22, 56], [-20, 74], [-6, 70]].forEach(function (p) { box(p[0], p[1], 2.4, 1.8, .84, 7.2, 8.7, UNIT, TRIM); });
    // the dark entrance house in the north-east corner, the small vaulted hood in the north
    ledge(F([-56.7, 59.2], [-85.6, 60.6]), 2.5, 21, G, 8.6, -1, 2.4, PORTAL); on(F([-56.7, 59.2], [-85.6, 60.6]), 7, 16.5, G, 1.8, 2.46, DARK); on(F([-56.7, 59.2], [-85.6, 60.6]), 6.5, 17, 4.4, 7, 2.46, TAN);
    var NW = F([-206.6, 4.3], [-213.9, -6.3]); poly(NW, arch(6.4, 3.4, G, 1.6, 2.4), 2.6, SHADE); poly(NW, arch(6.4, 2.6, G, 1.2, 2), 2.66, DARK); strip([NW(3, 0), NW(3, 2.6)], G, 1.6, TAN); strip([NW(9.8, 2.6), NW(9.8, 0)], G, 1.6, TAN); R.asRoof(function () { var o = arch(6.4, 3.4, G, 1.6, 2.4).slice(2); for (var q = 0; q < 8; q++) R.facePoly([[NW(o[q][0], 2.6), o[q][1] + H], [NW(o[q + 1][0], 2.6), o[q + 1][1] + H], [NW(o[q + 1][0], 0), o[q + 1][1] + H], [NW(o[q][0], 0), o[q][1] + H]], TAN, { toward: [0, 0, 1] }); });

    /* ================= the south front: restaurants, two raised canopies ================= */
    // the middle entrance: a raised gray wall with lower wings
    block([[-125.3, -90.2], [-104.2, -89.6], [-104.2, -84.6], [-125.3, -85.2]], 15.4, .8, GRAY, LOW, null, .4); block([[-137, -91], [-125.3, -90], [-125.3, -84.5], [-137, -85.4]], 13.2, .7, GRAY, LOW, null, .4); block([[-104.2, -88.4], [-97, -87.4], [-97, -83], [-104.2, -84]], 13.1, .7, GRAY, LOW, null, .4);
    var MF = F([-125.3, -90.2], [-104.2, -89.6]); on(MF, 5, 16, G, 7, .06, PANE); [7.7, 10.5, 13.3].forEach(function (u) { on(MF, u - .1, u + .1, G, 7, .1, BAR); });
    // a raised canopy: thin metal roof on leaning posts with stone feet, open strips in the middle
    function canopy(front, back, z0, z1, posts, holes) { var a = front.map(function (p) { return p.concat(z0); }).concat(back.map(function (p) { return p.concat(z1); })), n = a.length, top = a.map(function (p) { return [T(p), p[2] + H]; }), bot = a.map(function (p) { return [T(p), p[2] - .9 + H]; }), c = [0, 0], q; top.forEach(function (p) { c[0] += p[0][0] / n; c[1] += p[0][1] / n; });
      R.asRoof(function () { R.facePoly(top, METAL, { toward: [0, 0, 1] }); }); R.facePoly(bot, WOOD, { down: true }); for (q = 0; q < n; q++) { var b = (q + 1) % n; R.facePoly([bot[q], bot[b], top[b], top[q]], METAL, { toward: [(top[q][0][0] + top[b][0][0]) / 2 - c[0], (top[q][0][1] + top[b][0][1]) / 2 - c[1], 0] }); }
      holes.forEach(function (h) { tilt(h, DARK); }); posts.forEach(function (p) { box(p[0], p[1], 1.7, 1.7, 0, G, -.8, TAN, TAN); var s = T([p[0], p[1]]), e1 = T([p[0] + p[2], p[1] + p[3]]); R.member([s[0], s[1], -1 + H], [s[0], s[1], z1 - .5 + H], .5, .5, RUST); R.member([s[0], s[1], -1 + H], [e1[0], e1[1], z1 - .3 + H], .5, .5, RUST); }); }
    function hole(a, b, c, d, z) { return [a.concat(z[0]), b.concat(z[0]), c.concat(z[1]), d.concat(z[1])]; }
    canopy([[-242.8, -120.9], [-233.6, -128.1], [-221.6, -132.4], [-210, -132.9]], [[-211, -109.8], [-226.9, -103.5]], 11.8, 11.2, [[-237.5, -119.2, -1.6, -2.2], [-230.6, -125, -1, -2.4], [-221, -128.6, 0, -2.4], [-212, -128.8, 1, -2.2]], [hole([-238.5, -120.4], [-232.4, -125.2], [-223.8, -111.6], [-227.6, -108.4], [11.92, 11.55]), hole([-230.2, -126], [-222.4, -128.8], [-217.8, -112.6], [-222, -110.8], [11.95, 11.55]), hole([-220, -129.2], [-212.4, -129.6], [-212.6, -113], [-216, -112.6], [11.95, 11.58])]);
    canopy([[-125.1, -99.2], [-119.8, -100.2], [-112.1, -100.6], [-106.3, -99.2]], [[-110.7, -90.4], [-121.3, -90.4]], 10.4, 9.9, [[-122, -97.6, -.8, -1.2], [-116.9, -98.6, 0, -1.2], [-110, -98.2, .8, -1.2]], [hole([-122.6, -98.2], [-117.2, -98.8], [-116.8, -92], [-120.4, -92], [10.52, 10.15]), hole([-115.4, -98.9], [-109, -98.2], [-111.8, -92], [-115.2, -92], [10.52, 10.15])]);
    // the restaurants between them, with their two red tile roofs and the service yard behind
    var RB = [[-239, -89.4], [-231.7, -103.5], [-226.9, -103.5], [-209.5, -110.3], [-209, -116.5], [-198, -114.6], [-198.4, -110.3], [-172.4, -105.5], [-170, -110.8], [-156.5, -104.5], [-160.3, -95.8], [-162.3, -84.3], [-183.5, -88.6], [-185.9, -78.6]]; block(RB, 10, .7, TAN, LOW);
    var RF = F([-198.4, -110.3], [-172.4, -105.5]), RW = F([-231.7, -103.5], [-209.5, -110.3]); [[3, 5.4], [8, 11], [13.4, 16.4], [18.6, 21.4], [23.4, 25.6]].forEach(function (a, m) { on(RF, a[0], a[1], G, 6.7, .06, m === 3 ? LIT : PANE); }); on(RW, 2, 21, G, 1.4, .06, PANE); on(RW, 2, 21, 3, 6.6, .06, PANE2); [6.7, 11.4, 16.2].forEach(function (u) { on(RW, u - .7, u + .7, G, 8, .12, BRICK); });
    tilt([[-171, -112.6, 13.6], [-155.2, -105.2, 11.2], [-159.4, -95.4, 11.2], [-174.6, -102.4, 13.6]], RED); wall(ring([[-170, -110.8], [-156.5, -104.5], [-160.3, -95.8], [-173.6, -102]]), 9.5, 11.1, TAN); var RT = F([-170, -110.8], [-156.5, -104.5]); poly(RT, [[0, 11], [RT.L, 11], [RT.L, 11.15], [0, 13.3]], 0, TAN); on(RT, 1, 14, G, 5.4, .06, PANE2); on(RT, 1, 14, 5.8, 10, .06, METAL);
    tilt([[-210, -117.6, 11.6], [-197.2, -115.6, 11.6], [-198.6, -106.4, 10.3], [-211.2, -108.6, 10.3]], RED);
    ledge(F([-194.1, -109.8], [-172.4, -105.5]), 0, 22.1, 6.8, 7.3, 0, 7, RUST); [1, 7.7, 14.4, 21].forEach(function (u) { var f = F([-194.1, -109.8], [-172.4, -105.5]); on(f, u - .6, u + .6, G, 6.8, 6.6, TAN); strip([f(u - .6, 5.6), f(u - .6, 6.6)], G, 6.8, TAN); strip([f(u + .6, 6.6), f(u + .6, 5.6)], G, 6.8, TAN); });
    ledge(F([-106, -88.2], [-96.7, -87.2]), .4, 9.2, 5.6, 6.1, 0, 9, RUST); [.9, 8.6].forEach(function (u) { on(F([-106, -88.2], [-96.7, -87.2]), u - .5, u + .5, G, 5.6, 8.6, TAN); }); ledge(F([-137, -91], [-126, -90]), 0, 9.6, 5.6, 6.1, 0, 5.5, RUST); [.6, 9].forEach(function (u) { on(F([-137, -91], [-126, -90]), u - .5, u + .5, G, 5.6, 5.1, TAN); });
    // the lower two-shop building west of the big canopy
    var PR = [[-242, -98], [-243.6, -112.4], [-251.4, -119.8], [-264.5, -126.6], [-267.6, -108.8], [-265.5, -105], [-266.2, -95.4]]; block(PR, 5.6, .6, GRAY, LOW); var PF = F([-264.5, -126.6], [-251.4, -119.8]); on(PF, 2, 12.8, G, .2, .06, PANE); ledge(PF, 1, 13.8, .4, .9, 0, 1.6, RUST); var PG = F([-251.4, -119.8], [-243.6, -112.4]); on(PG, 1, 9.4, G, .2, .06, PANE); ledge(PG, .6, 10, .4, .9, 0, 1.6, RUST);
    // the biggest of the machines on the low roof
    [[-90, -72, 4, 2.4], [-101, -70, 3, 2.4], [-106, -66, 5, 2.6], [-128, -66, 3, 2.4], [-136, -61, 3, 2.4], [-140, -52, 5, 2.6], [-152, -56, 3, 2.2], [-164, -58, 3, 2.2], [-178, -63, 4, 2.4], [-190, -66, 6, 2.6], [-232, -76, 4, 2.4], [-246, -80, 6, 2.4], [-262, -82, 3, 2.2], [-285, -88, 4, 2.4], [-159, -5.5, 5, 2.6], [-178, -13, 4, 2.4], [-192, -15, 3, 2.4], [-203, -20, 6, 2.6], [-222, -20, 3.4, 2.4], [-234, -23, 6, 2.6], [-242, -26, 3, 2.4], [-292, -34, 4, 2.4], [-100, -8, 5, 2.4], [-94, -14, 3, 2.2], [-20, -8, 4, 2.4], [-28, -20, 4, 2.4], [-45, -10, 5, 2.4], [-84, 44, 4, 2.4], [-95, 38, 4, 2.4], [-72, 54, 3, 2.2]].forEach(function (p, m) { box(p[0], p[1], p[2], p[3], p[0] > -80 ? .84 : .2, 9.4, 11.1 + (m % 3) * .25, UNIT, UNIT); });

    var r = R.finish();
    r.masks = [[[-246.2, -12.1], [-307, -23.6], [-314, -14], [-297.2, -103.4], [-248.3, -90.3], [-151, -71.8], [-145.9, -86.7], [-96.7, -86.2], [-73.1, -94.4], [-51.6, -25.1], [-35.9, -30.9], [-5.1, -3.9], [-48.5, 47.1], [-56.7, 59.2], [-85.6, 60.6], [-105.8, 42.8], [-163.7, 12.5], [-206.6, 4.3]],
      [SA, NE, [-51.6, -25.1], [-73.5, -88.4]], [[-293.4, -125.7], [-373, -141.1], [-395.7, -23.2], [-315.1, -7.2]], [[-161.5, -4.3], [-102.7, 5.1], [-120.3, 102.5], [-178.7, 89.5]], [[-246.2, -12.1], [-257.3, 48.6], [-318.5, 37], [-307, -23.6]], [[36.4, 42.3], [-2.6, 87.1], [-23.4, 89], [-48.5, 47.1], [-5.1, -3.9]],
      [[-239, -89.4], [-231.7, -103.5], [-209, -116.5], [-156.5, -104.5], [-162.3, -84.3], [-185.9, -78.6]], [[-242, -98], [-243.6, -112.4], [-264.5, -126.6], [-266.2, -95.4]], [[-226.9, -103.5], [-242.8, -120.9], [-221.6, -132.4], [-210, -132.9], [-211, -109.8]], [[-194.1, -109.8], [-192.2, -118.9], [-170.5, -114.6], [-172.4, -105.5]], [[-121.3, -87.2], [-125.1, -99.2], [-112.1, -100.6], [-106.3, -99.2], [-110.7, -87.2]], [[-105.8, -86.7], [-106.3, -96.8], [-96.7, -96.8], [-96.7, -86.2]],
      // the paved way between restaurants and shops: the true middle of the southern outline [-158, -95] lies here, outside the building
      [[-172, -104.5], [-157, -103.5], [-148.5, -99], [-147.5, -78], [-152, -73], [-166, -78]]].map(ring);
    // four of the map's own trees stand in a door or a wall
    r.plants = [[-56, 59.7], [-317, 26.4], [-173.7, 54.7], [-196.2, -115.4]].map(function (p) { return ring([[p[0] - 1.5, p[1] - 1.5], [p[0] + 1.5, p[1] - 1.5], [p[0] + 1.5, p[1] + 1.5], [p[0] - 1.5, p[1] + 1.5]]); });
    return r;
  }
});
})();
