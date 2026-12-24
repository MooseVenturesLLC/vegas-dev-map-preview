/* Landmark: OYO Hotel & Casino, 115 East Tropicana Avenue, 89109 (opened July 1973 as a Howard Johnson; OYO since September 2019): the ten-floor hotel with its red-lit front and arched sign, the eighteen-floor tower with its painted palms and two OYO signs, the garage, the casino front with Steak n Shake, the Taj Palace restaurant by the road and the tall road sign.
   Sources, cameras, every figure and its error: models/notes-oyo.md (2026-12-24).
   - Outline: as our own map draws it (open map data), from the Strip's data file of the map.
   - After published pictures (for measuring only, not kept in the project), one camera fitted by us to the house's own picture from the north-east, a second one from the garage roof as a check.
   - Shown by no picture and drawn plain: the casino's east side and south-east corner, the garage's south side, the far side of the pool wing, the roofs' small units.
   It stands INSIDE the Strip's box: its list entry carries "box": 1 and five drop points (see the notes).
   Metres east (x) and north (y) of the point; the front looks north to Tropicana Avenue. */
(function () {
'use strict';
VDMModels.define('L-oyo', {
  name: 'OYO Hotel & Casino', category: 'Tourism',
  lng: -115.16755, lat: 36.0997748,
  clear: 0, rot: 0, drape: false,
  note: 'Towers, front, restaurant, garage and signs after published pictures, measured by us: good to about half a metre on the ten-floor front, one to two metres on the tall tower and the road sign. ' +
    'Assumed: the casino\'s east side, the garage\'s south side, the pool wing\'s far sides. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' }), P = R.L.paint, i, j, k;
    var WH = P('#8e8f8d', .03), WHL = P('#9b9c99', .04), WHD = P('#6f716f', .02), MAN = P('#545957', .02), MAND = P('#444846', .02), CORN = P('#3b4442', .01), SOF = P('#5b5a56', .05),
      PALM = P('#2e3133', 0), PALML = P('#6d716f', .01), PIER = P('#4d5150', .01), PANE = P('#20262c', .03), WARM = P('#a37c48', .4, '#ffd090'), RAIL = P('#3a3f42', .01), GAP = P('#3a4144', .02),
      RED = P('#a5161d', .5, '#ff2a30'), REDP = P('#8f141c', .32, '#ff2a35'), REDD = P('#5e1218', .16, '#ff2a30'), SIGR = P('#a80f1a', .55, '#ff2030'), LET = P('#e6e4de', 1, '#ffffff'), LAMP = P('#ffe9c8', 1.4, '#ffe2b8'), TUBE = P('#ffd070', 1.3, '#ffd070'),
      BLK = P('#17191b', .01), BLK2 = P('#24272a', .01), NEON = P('#ff4a30', 1.3, '#ff3a20'), BULB = P('#ffe2a0', 1.3, '#ffdc98'), WHT = P('#f2f6ff', 1.2, '#eef4ff'),
      TAN = P('#75603f', .04, '#ffd9a0'), WOOD = P('#4d3024', .08, '#ffc890'), GLS = P('#5a4a35', .3, '#ffd8a0'), CONC = P('#7f7c76', .01), DECK = P('#6b6760', .01), INN = P('#7f8076', .12, '#fff0d0'), DK = P('#1d1f20', .01),
      METAL = P('#3f4146', .01), TILE = P('#33353d', .01), RF1 = R.L.roof(.325, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0);

    /* ---- small tools: a front runs from ox,oy along dx,dy; u to the viewer's right, n outward ---- */
    function front(ox, oy, dx, dy) { var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.o = [dy, -dx, 0]; return f; }
    function S(y) { return front(0, y, 1, 0); } function N(y) { return front(0, y, -1, 0); } function E(x) { return front(x, 0, 0, 1); } function W(x) { return front(x, 0, 0, -1); }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    function rect(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
    function box(x0, y0, x1, y1, z0, z1, L, T) { var r = rect(x0, y0, x1, y1); R.walls(r, z0, z1, L, 0); cap(r, z1, T || L); if (z0 > 1) cap(r, z0, SOF, true); }
    /* the house's curved metal roof: a cornice, then a skirt that sweeps in fast and stands up, h high, g deep, flat on top */
    function mans(x0, y0, x1, y1, z, h, g, o, top) { var w = Math.min(x1 - x0, y1 - y0) / 2 - .05, q, a = rect(x0 - o, y0 - o, x1 + o, y1 + o), r = [a]; g = Math.min(g, w);
      R.walls(a, z - .45, z, CORN, 0); cap(a, z - .45, SOF, true);
      [[.45, .2], [.78, .52], [1, 1]].forEach(function (t) { var d = g * t[0]; r.push(rect(x0 - o + (o + d), y0 - o + (o + d), x1 + o - (o + d), y1 + o - (o + d))); r[r.length - 1].z = z + h * t[1]; });
      a.z = z; R.asRoof(function () { for (q = 0; q < 3; q++) R.band(r[q], r[q + 1], r[q].z, r[q + 1].z, MAN); }); cap(r[3], z + h, top || MAND); }
    /* a raised panel over the eave with swept shoulders, d thick; a, b its narrow part */
    function pedi(f, a, b, z, zt, n, d, s, L) { var p = [[a - s, z], [b + s, z], [b + s * .45, z + (zt - z) * .2], [b + s * .12, z + (zt - z) * .5], [b, z + (zt - z) * .8], [b, zt], [a, zt], [a, z + (zt - z) * .8], [a - s * .12, z + (zt - z) * .5], [a - s * .45, z + (zt - z) * .2]], q;
      var c = [(a + b) / 2, zt - .1]; for (q = 0; q < p.length; q++) { var m = p[q], w = p[(q + 1) % p.length]; if (q) { quad([[f(m[0], n), m[1]], [f(w[0], n), w[1]], [f(w[0], n - d), w[1]], [f(m[0], n - d), m[1]]], CORN, [f.o[1] * -((m[0] + w[0]) / 2 - c[0]) * .2, f.o[0] * ((m[0] + w[0]) / 2 - c[0]) * .2, 1]); } if (q && q < 9) { poly(f, [c, m, w], n, L); R.facePoly([c, m, w].map(function (e) { return [f(e[0], n - d), e[1]]; }), WHD, { toward: [-f.o[0], -f.o[1], 0] }); } }
      poly(f, [c, p[9], p[0]], n, L); poly(f, [c, p[0], p[1]], n, L); on(f, a - .25, b + .25, zt - .4, zt + .1, n + .2, CORN); }

    /* ---- letters: strokes in a box 1 high ---- */
    var GLY = { S: [.62, [[.56, .84], [.42, .95], [.2, .95], [.07, .82], [.08, .66], [.22, .56], [.42, .47], [.55, .35], [.55, .18], [.42, .05], [.2, .05], [.05, .16]]], T: [.62, [[.02, .93], [.6, .93]], [[.31, .9], [.31, 0]]], E: [.52, [[.08, 0], [.08, 1]], [[.08, .93], [.5, .93]], [[.08, .5], [.45, .5]], [[.08, .07], [.5, .07]]],
      A: [.7, [[.05, 0], [.35, .97]], [[.65, 0], [.35, .97]], [[.18, .3], [.52, .3]]], K: [.64, [[.08, 0], [.08, 1]], [[.1, .42], [.56, 1]], [[.24, .58], [.6, 0]]], N: [.68, [[.08, 0], [.08, 1]], [[.1, .96], [.58, .04]], [[.6, 0], [.6, 1]]], H: [.68, [[.08, 0], [.08, 1]], [[.6, 0], [.6, 1]], [[.08, .5], [.6, .5]]],
      O: [.8, [[.4, .94], [.17, .84], [.07, .5], [.17, .16], [.4, .06], [.63, .16], [.73, .5], [.63, .84], [.4, .94]]], L: [.5, [[.08, 1], [.08, 0]], [[.08, .07], [.48, .07]]], C: [.7, [[.64, .8], [.5, .93], [.28, .93], [.1, .74], [.07, .5], [.1, .26], [.28, .07], [.5, .07], [.64, .2]]], I: [.2, [[.1, 0], [.1, 1]]],
      D: [.7, [[.08, 0], [.08, 1]], [[.08, .93], [.35, .93], [.58, .78], [.63, .5], [.58, .22], [.35, .07], [.08, .07]]], B: [.62, [[.08, 0], [.08, 1]], [[.08, .93], [.4, .93], [.52, .82], [.5, .62], [.38, .53], [.08, .53]], [[.38, .53], [.55, .4], [.55, .18], [.42, .07], [.08, .07]]],
      R: [.64, [[.08, 0], [.08, 1]], [[.08, .93], [.42, .93], [.56, .8], [.54, .6], [.4, .48], [.08, .48]], [[.34, .48], [.6, 0]]], '&': [.72, [[.68, 0], [.2, .68], [.2, .86], [.32, .95], [.45, .86], [.42, .7], [.12, .4], [.08, .2], [.2, .06], [.42, .06], [.64, .36]]], ' ': [.34] };
    function stroke(f, p, m, w, n, L) { for (var q = 0; q + 1 < p.length; q++) { var a = m(p[q]), b = m(p[q + 1]), wa = (p[q][2] || 1) * w / 2, wb = (p[q + 1][2] || 1) * w / 2, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; var e = p[q][2] ? 0 : w * .18; if (q === 0 || q + 2 === p.length) e *= .5;
      poly(f, [[a[0] - dx * e - dz * wa, a[1] - dz * e + dx * wa], [a[0] - dx * e + dz * wa, a[1] - dz * e - dx * wa], [b[0] + dx * e + dz * wb, b[1] + dz * e - dx * wb], [b[0] + dx * e - dz * wb, b[1] + dz * e + dx * wb]], n, L); } }
    /* a word h high, its middle at uc, its foot at z, w wide in all */
    function word(f, t, uc, z, h, w, n, L, b) { var sp = .12, tot = -sp, q; for (q = 0; q < t.length; q++) tot += GLY[t[q]][0] + sp; var sx = w / tot, u = uc - w / 2; for (q = 0; q < t.length; q++) { var g = GLY[t[q]]; for (var s = 1; s < g.length; s++) stroke(f, g[s], (function (u0) { return function (p) { return [u0 + p[0] * sx, z + p[1] * h]; }; })(u), (b || .16) * h, n, L); u += (g[0] + sp) * sx; } }
    /* OYO's own letters, traced from its road sign: fat round O, broad Y */
    function bigO(f, u, z, r, n, L) { for (var q = 0; q < 16; q++) { var a = q / 16 * 6.28319, b = (q + 1) / 16 * 6.28319, s = .43; poly(f, [[u + r * Math.cos(a), z + r * Math.sin(a)], [u + r * Math.cos(b), z + r * Math.sin(b)], [u + r * s * Math.cos(b), z + r * s * Math.sin(b)], [u + r * s * Math.cos(a), z + r * s * Math.sin(a)]], n, L); } }
    function bigY(f, u, z, r, n, L) { var p = function (x, y) { return [u + x * r, z + y * r]; }; poly(f, [p(-.98, 1), p(-.36, 1), p(.02, .28), p(-.29, -.16)], n, L); poly(f, [p(.36, 1), p(.98, 1), p(.29, -.16), p(-.02, .28)], n, L); poly(f, [p(-.29, .1), p(.29, .1), p(.29, -1), p(-.29, -1)], n, L); }
    /* three red squares side by side (or one over the other) with the three letters; s the side of a square */
    function oyo(f, uc, zc, s, n, down) { for (var q = 0; q < 3; q++) { var d = (q - 1) * s * 1.02, u = down ? uc : uc + d, z = down ? zc - d : zc; on(f, u - s / 2, u + s / 2, z - s / 2, z + s / 2, n, SIGR); (q === 1 ? bigY : bigO)(f, u, z, s * .35, n + .06, LET); }
      var a = down ? s * .54 : s * 1.56, b = down ? s * 1.56 : s * .54; on(f, uc - a, uc + a, zc - b, zc + b, n - .06, BLK2); }
    /* a painted palm: crown at u, z, r wide; foot of the trunk at fu, fz; b bends it */
    function palm(f, u, z, r, fu, fz, b, n, L) { var q, A = [150, 178, 205, 238, 90, 55, 28, 2, -28, -62, 118]; for (q = 0; q < A.length; q++) { var a = A[q] * Math.PI / 180, l = r * (q % 3 === 1 ? 1 : .86), c = Math.cos(a), s = Math.sin(a), g = l * .28, m = [u + c * l * .52, z + s * l * .52 + g * .5], t = [u + c * l, z + s * l - g * .55], x = -s * l * .13, y = c * l * .13; poly(f, [[u, z], [m[0] + x, m[1] + y], [m[0] - x, m[1] - y]], n + (q % 3) * .008, L); poly(f, [[m[0] + x, m[1] + y], [m[0] - x, m[1] - y], t], n + (q % 3) * .008, L); }
      var p = []; for (q = 0; q <= 5; q++) { var v = q / 5; p.push([u + (fu - u) * v + b * Math.sin(v * Math.PI), z + (fz - z) * v, 1 + v * .5]); } stroke(f, p, function (e) { return e; }, r * .1, n, L); }

    /* ================= the ten-floor hotel: eave measured at 26.9 m, floors 2.67 m apart ================= */
    var YN = -5.4, YS = -23.3, FN = N(YN), FS = S(YS), Z1 = 24.1, ST = 2.67;
    (function () { var a = -32.6, b = 39.1;
      box(28.4, YS, b, YN, 0, 26.9, WHL); box(a, YS, -21.4, YN, 0, 26.9, WHL); mans(28.4, YS, b, YN, 26.9, 3.4, 2.6, .35); mans(a, YS, -21.4, YN, 26.9, 3, 2.6, .35);
      [[24.2, 31.2], [-21.6, -14.6]].forEach(function (s) { R.walls(rect(s[0], YS + .4, s[1], YN - .4), 0, 30.6, WH, 0); mans(s[0], YS + .4, s[1], YN - .4, 30.8, 4.8, 2, .7); mans(s[0] + 2.1, YS + 2.5, s[1] - 2.1, YN - 2.5, 35.7, .8, 1.2, .1); });
      R.pipe([27.6, YN - 5, 36], [27.6, YN - 5, 39.6], .07, RAIL, { seg: 4 });
      // the middle: red-lit in the evening to the north, white to the south
      box(-18, YS - .2, 24.3, YN + .2, 0, 26.9, WHD); mans(-18, YS - .2, 24.3, YN + .2, 26.95, 5, 3.4, .55);
      var BL = [[-23.9, -22.2], [-18, -15.7], [-15.7, -13.9], [-9.5, -7.3], [-7.3, -5.6], [-1.2, 1.3], [1.3, 2.8], [7.3, 9.5], [9.5, 11.3], [15.6, 17.6]], PN = [[-22.2, -18], [-13.9, -9.5], [-5.6, -1.2], [2.8, 7.3], [11.3, 15.6]];
      [[FN, 1, 0], [FS, -1, 1]].forEach(function (g) { var f = g[0], s = g[1], w = g[2], n = .24, m = function (e) { return s > 0 ? e : [-e[1], -e[0]]; };
        on(f, m([-24.3, 18])[0], m([-24.3, 18])[1], 26.05, 26.9, .85, w ? CORN : NEON); on(f, m([-24.3, 18])[0], m([-24.3, 18])[1], 1, 26.05, n, w ? GAP : REDD);
        PN.forEach(function (e) { e = m(e); on(f, e[0], e[1], 1, 26, n + .32, w ? WHL : RED); if (!w) { poly(f, [[e[0] + .5, 4], [e[1] - .5, 4], [e[1] - 1.1, 9.5], [e[0] + 1.1, 9.5]], n + .34, P('#d03a36', .9, '#ff5040')); }
          for (k = 0; k < 9; k++) { var z = Z1 - k * ST - .15; [-.95, .95].forEach(function (d) { var c = (e[0] + e[1]) / 2 + d; on(f, c - .5, c + .5, z - .22, z + .22, n + .36, w ? GAP : REDD); }); if (!w) [[e[0], 1], [e[1], -1]].forEach(function (q) { poly(f, [[q[0], z + 1.15], [q[0] + q[1] * .75, z + .85], [q[0] + q[1] * .95, z + .25], [q[0], z + .05]], n + .38, LAMP); }); } });
        BL.forEach(function (e, q) { e = m(e); for (k = 0; k < 9; k++) { var z = Z1 - k * ST, lit = (k * 7 + q * 5 + w * 3) % 6 === 0; on(f, e[0] + .16, e[1] - .16, z - 1.1, z + 1.05, n + .05, lit ? WARM : PANE); on(f, e[0], e[1], z - 1.12, z - .28, n + .4, RAIL); } });
        for (k = 0; k < 10; k++) on(f, m([-24, 17.7])[0], m([-24, 17.7])[1], Z1 - k * ST + 1.12, Z1 - k * ST + 1.4, n + .12, w ? WHD : REDD); });
      // the ends: balconies of the end rooms, two stacks to a side (the west end and part of the east end are seen)
      [[W(a), 1], [E(b), -1]].forEach(function (g) { [8.4, 14, 17.2, 21.2].forEach(function (c, q) { if (q > 2) return; c = q ? c : 8.6; c = [8.8, 15, 20][q]; for (k = 0; k < 9; k++) { var z = Z1 - k * ST, u = g[1] * c; on(g[0], u - 1, u + 1, z - 1.1, z + 1.05, .05, (k + q) % 5 ? PANE : WARM); on(g[0], u - 1.1, u + 1.1, z - 1.12, z - .3, .45, RAIL); if (q !== 1) on(g[0], u + 1.2, u + 1.5, z + .5, z + 1, .3, LAMP); } }); });
      // painted palms
      palm(FN, -31.7, 21.9, 3.7, -37.2, .8, .6, .06, PALM); palm(FN, -34.9, 14, 3.7, -30.9, 1, .9, .09, PALM); palm(FN, 26.6, 22.2, 3.7, 22.9, 6, -1, .06, PALM);
      // the raised panel and the arched sign
      pedi(FN, -10.3, 1.8, 28.4, 35.6, -.5, 2.6, 1.6, WHD);
      (function () { var c = -3.45, h = 4.35, zs = 32.3, n = 1, A = [], B = [], C = [], q, t; for (q = 0; q <= 12; q++) { t = Math.PI * q / 12; A.push([c + h * Math.cos(t), zs + 2.6 * Math.sin(t)]); B.push([c + (h - .32) * Math.cos(t), zs + 2.3 * Math.sin(t)]); C.push([c + (h - .32) * Math.cos(t), zs + 2.3 * Math.sin(t)]); }
        A = [[c + h, 27]].concat(A, [[c - h, 27]]); B = [[c + h - .32, 27]].concat(B, [[c - h + .32, 27]]); for (q = 0; q + 1 < A.length; q++) poly(FN, [A[q], A[q + 1], B[q + 1], B[q]], n + .06, TUBE); poly(FN, [[c - h + .3, 27]].concat([[c + h - .3, 27]], C), n, SIGR);
        for (q = 0; q + 1 < A.length; q++) { var a0 = FN(A[q][0], n), a1 = FN(A[q + 1][0], n), b0 = FN(A[q][0], -.5), b1 = FN(A[q + 1][0], -.5); quad([[a0, A[q][1]], [a1, A[q + 1][1]], [b1, A[q + 1][1]], [b0, A[q][1]]], BLK2, [-((A[q][0] + A[q + 1][0]) / 2 - c), 0, (A[q][1] + A[q + 1][1]) / 2 - 30]); }
        bigO(FN, c - 2.4, 31.2, 1.22, n + .1, LET); bigY(FN, c, 31.2, 1.22, n + .1, LET); bigO(FN, c + 2.4, 31.2, 1.22, n + .1, LET); on(FN, c - 3.4, c + 3.4, 29.12, 29.24, n + .1, LET); word(FN, 'HOTEL & CASINO', c, 28.2, .64, 6.9, n + .1, LET, .19); })(); })();

    /* ================= the eighteen-floor tower: eave measured at 46.4 m ================= */
    var TX0 = -37.2, TX1 = -17.4, TY0 = -85.4, TY1 = -25.6, TH = 46.4;
    (function () { var fw = W(TX0), fe = E(TX1), fn = N(TY1), fs = S(TY0);
      R.walls(rect(TX0, TY0, TX1, TY1), 0, TH, WHL, 0); mans(TX0, TY0, TX1, TY1, TH + .2, 2.9, 2.2, .3, RF2);
      // the stair tower on the north-east corner, the plant room with its own roof, the corner turrets
      box(-22.6, -31, -17, -19.4, 0, 47.2, WH); mans(-22.6, -31, -17, -19.4, 47.5, 3.5, 2, .7); box(-26.5, -45, -16.2, -26, 46, 49, WHD); mans(-26.5, -45, -16.2, -26, 49.2, 3.4, 2, .5); box(-37, -33.4, -29.8, -25.8, 46, 49.4, WHD); mans(-37, -33.4, -29.8, -25.8, 49.6, 3, 1.7, .4); mans(TX0, TY0, -30, -79, 46.7, 3.4, 1.6, .5);
      R.pipe([-33.4, -29.6, 52], [-33.4, -29.6, 55], .07, RAIL, { seg: 4 });
      for (k = 0; k < 16; k++) on(E(-17), -26.7, -25.7, 43.4 - k * ST, 44.6 - k * ST, .05, PANE);
      // west side: six bays of two rooms between dark ribs; east side: the same bays, one more column of windows at the south end
      function bays(f, u0, s, n0) { var w = 8.36, q, b; for (b = 0; b <= n0; b++) { var c = u0 + s * b * w; on(f, c - .32, c + .32, 1, TH - .3, .5, PIER); strip([f(c - .32, 0), f(c - .32, .5)], 1, TH - .3, PIER); strip([f(c + .32, .5), f(c + .32, 0)], 1, TH - .3, PIER); }
        for (b = 0; b < n0; b++) [.3, .69].forEach(function (d, e) { var c = u0 + s * (b + d) * w; for (q = 0; q < 16; q++) { var z = 43.9 - q * ST; on(f, c - .82, c + .82, z - .85, z + .85, .05, (q * 5 + b * 7 + e * 3) % 13 ? PANE : WARM); on(f, c - 1.15, c + 1.15, z - .98, z - .86, .7, RAIL); on(f, c - 1.15, c + 1.15, z - .42, z - .34, .7, RAIL); } }); }
      bays(fw, 35.1, 1, 6); bays(fe, -28.9 - 5.5 * 0 - 0, -1, 5); for (k = 1; k < 16; k++) { on(fe, -83.7, -82.4, 43.05 - k * ST, 44.75 - k * ST, .05, PANE); [-26.4 + 1].forEach(function () {}); }
      pedi(fw, 45.2, 65.4, TH - .3, 50.7, .35, 1.6, 2.9, WHL); pedi(fe, -67.8, -43.8, TH - .3, 51.7, .35, 1.6, 2.9, WHL);
      oyo(fw, 56.1, 48.15, 4.05, .5, false); oyo(fn, 28.95, 40.25, 3.42, .4, true);
      palm(fn, 28.6, 36.2, 5.4, 35, 13, 1.4, .06, PALM); palm(fw, 30.4, 37.6, 4.6, 32.4, 9, -.8, .06, PALML);
      // south end: two light palms and two small windows by the eave
      palm(fs, -34.4, 38, 3.2, -35.6, 20, .3, .06, PALML); palm(fs, -25.4, 30, 4.4, -29.6, 12, .4, .06, PALML); [-22.4, -19.4].forEach(function (u) { on(fs, u - .8, u + .8, 43.6, 45.2, .05, PANE); }); })();

    /* ================= the casino: one low hall, its front on Tropicana ================= */
    var CZ = 5.9, FY = 64, F = N(FY);
    (function () { var r = [[-32.9, YN], [34.2, YN], [34.2, 19.1], [31.9, 41.8], [31.9, FY], [2, FY], [2, 66.9], [-32.9, 66.9]]; R.walls(r, 0, CZ, WH, 0); cap(r, CZ - .4, RF1); R.walls(K.offset(r, .3).slice().reverse(), CZ - .4, CZ, WHD, 0); R.asRoof(function () { R.band(r, K.offset(r, .3), CZ, CZ, WHL); });
      // east side: no picture, plain
      var e = [[34.2, 19.1], [48.6, 20.7], [48.7, 40], [31.9, 41.8]]; R.walls(e, 0, 4.6, WH, 0); cap(e, 4.6, RF2); box(39.1, YS - .4, 50.2, YN - .1, 0, 4.2, WH, RF2);
      [[-22, 30, 7, 4], [-12, 40, 6, 4], [-4, 26, 8, 4], [8, 34, 6, 4], [16, 20, 7, 4], [24, 32, 6, 4], [-25, 10, 6, 3.5], [2, 8, 8, 4], [20, 6, 6, 3.5], [-18, 52, 5, 3.5], [22, 50, 6, 4]].forEach(function (q) { box(q[0] - q[2] / 2, q[1] - q[3] / 2, q[0] + q[2] / 2, q[1] + q[3] / 2, CZ - .4, CZ + 1.4, CONC, DECK); });
      // the black board with the name over the front
      box(6.5, FY - 1.6, 26.8, FY - .5, CZ, 9.3, BLK); var f = N(FY - .5), y; word(f, 'STEAK', -18.75, 7.3, 1.35, 5.3, .08, LET, .19); word(f, 'N', -15.2, 7.3, .85, .75, .08, LET, .2); word(f, 'SHAKE', -11.9, 7.3, 1.35, 5, .08, LET, .19);
      on(F, -31, -2.8, 5.55, 5.85, .12, WHT); on(F, -31, -2.8, 5.85, 6.2, .3, BLK);
      // photograph panels beside the entrance, left as plain greys
      on(F, -31, -23.6, 1.6, 5.3, .06, P('#5e6163', .06)); on(F, -31, -23.6, 1.6, 2.9, .08, P('#414446', .03)); on(F, -8.6, -3, 1.8, 5.3, .06, P('#5e6163', .06)); on(F, -8.6, -3, 1.9, 2.6, .08, REDD);
      // the entrance block in front: pale walls, a tan stone tower, two window groups, lit edge
      var y1 = 70, g = N(y1); box(9.3, FY, 25, y1, 0, 5, WHL, RF2); on(g, -25.2, -9.1, 4.85, 5.25, .25, METAL); strip([[25.2, FY], [25.2, y1 + .25]].reverse(), 4.85, 5.25, METAL); on(g, -25, -9.3, 4.62, 4.82, .1, WHT); on(g, -25, -9.3, 0, .9, .06, TAN);
      box(14.6, y1, 18, y1 + .8, 0, 5.6, TAN); [[-22.7, -19.4], [-13.4, -10.4]].forEach(function (u, q) { on(g, u[0], u[1], .9, 3.3, .08, WARM); on(g, u[0], u[1], q ? .3 : .1, 1.2, .1, q ? WOOD : BLK2); for (i = 1; i < 3; i++) { var c = u[0] + (u[1] - u[0]) * i / 3; on(g, c - .05, c + .05, .9, 3.3, .12, METAL); } });
      // small neon shapes: burger, shake cup, cup (their lit outlines only)
      var h = N(y1 + .8), T = function (cu, cz, s) { return function (p) { return [cu + p[0] * s, cz + p[1] * s]; }; }; stroke(g, [[-1, 0], [1, 0]], T(-20.6, 4, .6), .16, .12, WHT); stroke(g, [[-.9, .35], [-.5, .75], [.5, .75], [.9, .35], [-.9, .35]], T(-20.6, 4, .6), .12, .12, WHT); stroke(g, [[-.9, -.35], [.9, -.35], [.7, -.7], [-.7, -.7], [-.9, -.35]], T(-20.6, 4, .6), .12, .12, WHT);
      [[h, -16.3, 4.4, .75], [g, -11.8, 4, .6]].forEach(function (c) { stroke(c[0], [[-.55, .5], [.55, .5], [.35, -1], [-.35, -1], [-.55, .5]], T(c[1], c[2], c[3]), .13, .12, WHT); stroke(c[0], [[-.55, .55], [0, 1], [.55, .55]], T(c[1], c[2], c[3]), .13, .12, WHT); });
      // the emblem of the restaurant: a white ringed oval with wings, no small letters
      function emblem(q, u, z, s) { var o = function (a, b, L, n) { var p = []; for (var t = 0; t < 14; t++) p.push([u + a * Math.cos(t / 14 * 6.28319), z + b * Math.sin(t / 14 * 6.28319)]); poly(q, p, n, L); }; [-1, 1].forEach(function (d) { for (var t = 0; t < 3; t++) poly(q, [[u + d * s * .5, z + s * (.42 - t * .28)], [u + d * s * (1.3 - t * .17), z + s * (.42 - t * .28)], [u + d * s * (1.2 - t * .17), z + s * (.22 - t * .28)], [u + d * s * .5, z + s * (.22 - t * .28)]], .1, WHT); }); o(s * .82, s * 1.12, BLK2, .11); o(s * .74, s * 1.04, WHT, .13); o(s * .62, s * .9, BLK2, .15); poly(q, [[u - s * .6, z - s * .06], [u + s * .54, z + s * .14], [u + s * .6, z + s * .4], [u - s * .54, z + s * .2]], .17, WHT); poly(q, [[u - s * .5, z - s * .46], [u + s * .5, z - s * .28], [u + s * .56, z - s * .04], [u - s * .56, z - s * .22]], .17, WHT); }
      // the two red fins; the eastern one carries a pale board with a swept red top
      box(31, FY - 2, 33.9, FY + 1.7, 0, 7, REDP); on(E(33.9), FY + .2, FY + 1.5, .3, 6.6, .06, WHT); (function () { var q = N(FY + 1.9), a = -34.3, b = -28.6; poly(q, [[a, 6.9], [b, 6.9], [b, 9.3], [-30.4, 10.2], [-32.4, 10.6], [a, 10.7]], 0, P('#a5a3a0', .1)); poly(q, [[a, 10.7], [-32.4, 10.6], [-30.4, 10.2], [b, 9.3], [b, 9.7], [-30.4, 10.65], [-32.4, 11.05], [a, 11.1]], .05, REDP); poly(q, [[b - .3, 6.9], [b, 6.9], [b, 9.4], [b - .3, 9.5]], .05, REDP);
        R.facePoly([[a, 6.9], [b, 6.9], [b, 9.7], [-30.4, 10.65], [-32.4, 11.05], [a, 11.1]].map(function (e) { return [q(e[0], -.9), e[1]]; }), REDP, { toward: [0, -1, 0] }); strip([q(a, -.9), q(a, 0)], 6.9, 11.1, REDP); strip([q(b, 0), q(b, -.9)], 6.9, 9.7, REDP); R.asRoof(function () { quad([[q(a, 0), 11.1], [q(-32.4, 0), 11.05], [q(-32.4, -.9), 11.05], [q(a, -.9), 11.1]], REDP, [0, 0, 1]); quad([[q(-32.4, 0), 11.05], [q(b, 0), 9.7], [q(b, -.9), 9.7], [q(-32.4, -.9), 11.05]], REDP, [-1, 0, 3]); }); cap([q(a, 0), q(b, 0), q(b, -.9), q(a, -.9)], 6.9, SOF, true); emblem(q, -31.8, 8.7, 1.05); })();
      box(0, FY - 1, 2.8, FY + 2.9, 0, 6.9, REDP); emblem(N(FY + 2.9), -1.4, 5.1, 1.05);
      on(N(66.9), -2 + 2, 4.2, 0, CZ, .05, WHL); })();

    /* ================= the restaurant by the road (Taj Palace since December 2026) ================= */
    (function () { var a = -24.9, b = -4.2, y0 = 66.9, y1 = 93.9, f = N(y1), e = E(b), w = W(a), z0 = 3.8, z1 = 5.5, m = 3, q;
      R.walls(rect(a, y0, b, y1), z0, z1, WHL, 0); cap(rect(a, y0, b, y1), z0, INN, true); var o = [[a - .4, y0], [b + .4, y0], [b + .4, y1 + .4], [a - .4, y1 + .4]], t = [[a + m, y0], [b - m, y0], [b - m, y1 - m], [a + m, y1 - m]]; R.walls(o, z1 - .3, z1, BLK2, 0);
      R.asRoof(function () { R.band(o, t, z1, 9, METAL); }); cap(t, 8.2, RF1); R.walls(t.slice().reverse(), 8.2, 9, METAL, 0);
      // glass set back between timber piers, bulbs along the lower edge, neon lines
      R.walls(rect(a + 2, y0, b - 2, y1 - .5), 0, z0, GLS, 0); on(f, 7.6, 21.6, 2.35, 2.45, -.4, METAL); for (q = 0; q < 9; q++) on(f, 7.2 + q * 1.8, 7.3 + q * 1.8, 0, z0, -.35, METAL); for (q = 0; q < 6; q++) on(e, y0 + 9 + q * 2.6, y0 + 9.12 + q * 2.6, 0, z0, -1.9, METAL);
      [[b - 1.6, y1 - 2.2], [a + 1.6, y1 - 2.2], [-17.6, y1 - 2.4], [b - 1.5, 85], [b - 1.5, 79.6], [b - 1.5, 74.6], [a + 1.5, 84], [a + 1.5, 75]].forEach(function (p) { box(p[0] - 1.05, p[1] - 1.05, p[0] + 1.05, p[1] + 1.05, 0, z0, WOOD); });
      [[f, -b, -a], [e, y0, y1], [w, -y1, -y0]].forEach(function (g) { on(g[0], g[1], g[2], z0 - .02, z0 + .16, .06, BULB); });
      [[f, 4.4, 11.2], [f, 18.4, 24.7], [e, y0 + .3, y1 - .3], [w, -y1 + .3, -y0 - .3]].forEach(function (g) { [4.35, 4.85].forEach(function (z) { on(g[0], g[1], g[2], z, z + .13, .08, NEON); on(g[0], g[1], g[2], z - .16, z + .29, .04, P('#a8503c', .3, '#ff5a38')); }); });
      // the new sign on the roof's edge: a red strip and the white name, traced from the road sign's board
      var c = 14.95, s = N(y1 + .35); box(-c - 4.4, y1 - .1, -c + 4.4, y1 + .3, 5.75, 6.75, P('#7a1f1c', .12, '#ff4030')); on(s, c - 4.4, c + 4.4, 5.75, 6.75, 0, SIGR); word(s, 'INDIAN KITCHEN & BAR', c, 5.98, .56, 6.9, .06, LET, .19); taj(s, c, 6.95, 7.9, .1, LET); [[-3, 1], [3, 1]].forEach(function (p) { R.box(-c + p[0], y1 - .5, 6.6, .1, .1, 2, 0, BLK2); });
      for (q = 0; q < 7; q++) box(b - 1.7, y0 + 3 + q * 2.4, b - 1.3, y0 + 3.5 + q * 2.4, 7.6, 7.9, LAMP); })();
    /* taj palace, letter by letter: x 0..1300, y down 0..500 in the drawing; third number = how broad the pen is there */
    function taj(f, uc, z, w, n, L) { var kx = w / 1300, m = function (p) { return [uc - w / 2 + (p[0] - 75) * kx, z + (585 - (p[1] - .063 * (p[0] - 75))) * kx]; }, T = [[[75, 215, 1], [462, 238, 1]], [[536, 243, 1], [876, 264, 1]], [[912, 270, 1], [1375, 297, 1]],
        [[122, 145, 1.1], [124, 390, 1.1], [140, 430, 1], [165, 442, .7], [190, 420, 1], [196, 385, .8]], [[260, 240, .9], [262, 300, .9], [312, 282, 1.1], [345, 315, 1.2], [352, 455, 1.1]], [[350, 345, .7], [285, 340, 1], [240, 385, 1], [262, 440, .9], [310, 440, .9], [352, 410, .7]],
        [[385, 110, .5], [415, 150, 1.2], [434, 198, .5]], [[428, 275, 1.1], [428, 545, 1.1], [408, 580, .8], [380, 565, 1], [368, 535, .7]], [[570, 292, 1.1], [572, 592, 1]], [[580, 330, .8], [640, 298, 1], [690, 335, 1.2], [685, 420, 1.2], [648, 462, 1], [585, 425, .7]],
        [[750, 268, .9], [752, 325, .9], [800, 305, 1.1], [832, 340, 1.2], [838, 482, 1.1]], [[836, 372, .7], [775, 368, 1], [732, 412, 1], [752, 468, .9], [800, 468, .9], [838, 440, .7]], [[850, 100, .9], [884, 160, 1.2], [894, 260, 1.1], [896, 488, 1.1]],
        [[958, 282, .9], [960, 340, .9], [1008, 318, 1.1], [1042, 352, 1.2], [1048, 494, 1.1]], [[1046, 386, .7], [985, 382, 1], [942, 425, 1], [962, 480, .9], [1010, 480, .9], [1048, 454, .7]], [[1180, 290, .9], [1182, 335, .9], [1140, 325, 1], [1095, 365, 1.1], [1090, 440, 1.2], [1125, 488, 1.1], [1170, 488, 1], [1200, 460, .7]], [[1182, 335, .9], [1205, 392, .8]],
        [[1325, 300, .9], [1325, 345, .9], [1270, 335, .9], [1245, 370, 1], [1270, 412, .9], [1318, 420, .8]], [[1270, 412, .8], [1240, 445, 1.1], [1262, 490, 1], [1315, 498, 1], [1355, 470, .8], [1362, 440, .6]]];
      T.forEach(function (p) { stroke(f, p, m, 27 * kx, n, L); }); }

    /* ================= the garage: north side and east side pictured, five decks and an open top ================= */
    (function () { var a = -68.7, b = -32.95, y0 = -4.1, y1 = 70, D = 2.7, f = N(y1), w = W(a), s = S(y0), H = 14, q, z;
      R.walls(rect(a + 1.2, y0 + 1.2, b - 1.2, y1 - 1.2), 0, 12.6, DK, 0); cap(rect(a, y0, b, y1), 13, R.L.decktop(0)); R.walls(rect(a + .3, y0 + .3, b - .3, y1 - .3).reverse(), 13, H, WHD, 0); R.asRoof(function () { R.band(rect(a, y0, b, y1), rect(a + .3, y0 + .3, b - .3, y1 - .3), H, H, WHL); });
      // east wall: closed, with one long row of openings under the top (the casino's roof meets its foot)
      strip([[b, y0], [b, y1]], 0, H, WH); for (q = 0; q < 7; q++) on(E(b), 17.2 + q * 5.45, 21.9 + q * 5.45, 10, 11.35, .05, q % 2 ? INN : DK);
      // north, west and south: decks as white bands; the north side's closed ends
      for (k = 0; k < 6; k++) { z = k * D; var zt = k === 5 ? H : z + 1.05; on(f, -b, -a, z - (k ? .3 : 0), zt, 0, WH); on(w, -y1, -y0, z - (k ? .3 : 0), zt, 0, WH); on(s, a, b, z - (k ? .3 : 0), zt, 0, WH); if (k < 5) on(f, 39, 62, z + 1.05, z + 2.4, -1.1, INN); }
      for (q = 0; q <= 8; q++) R.box(a + .3, y0 + .4 + q * 9.16, 0, .6, .7, 13, 0, WH); for (q = 0; q <= 4; q++) R.box(a + .4 + q * 8.74, y0 + .3, 0, .7, .6, 13, 0, WH);
      on(f, -b, 38.8, 0, H, .1, WHL); on(f, 62, -a, 0, H + .3, .1, WHL); for (k = 0; k < 5; k++) on(f, 65.2, 66.4, 1.6 + k * D, 2.7 + k * D, .14, GAP);
      // the stair tower on the north side with its curved roof and a red screen (its words change, so it stays blank)
      box(-51.6, y1, -46, y1 + 4.5, 0, 15.4, WHL); mans(-51.6, y1, -46, y1 + 4.5, 15.7, 2.7, 1.2, .4); on(N(y1 + 4.5), 45.9, 51.5, 12.5, 14.8, .1, SIGR); on(N(y1 + 4.5), 45.6, 51.8, 12.2, 15.1, .05, BLK2); on(f, 41.4, 46, 0, H, .12, INN);
      // the lift house on the top deck by the hotel, its arched blind window
      box(-39.6, -4, b + .4, 14, 12.6, 15.2, WH); mans(-39.6, 8, b + .4, 14.4, 15.4, 2.5, 1.3, .4); on(E(b + .4), 10.4, 12, 15.9, 17, -.4, DK);
      for (i = 0; i < 2; i++) for (j = 0; j < 4; j++) { var x = -60 + i * 18, y = 4 + j * 18; R.box(x, y, 13, .3, .3, 1.2, 0, BLK2); R.box(x, y, 14.2, .12, .12, 4.4, 0, METAL); R.box(x, y, 18.5, 1.6, .4, .15, 0, METAL); } })();

    /* ================= the pool court: low wing with its painted wall, the glazed doors under the hotel ================= */
    (function () { var a = 25, b = 45.9, y0 = -78, y1 = -29.8, w = W(a), z = 4.2, o = rect(a - .8, y0 - .8, b + .8, y1 + .8), t = rect(a + 8, y0 + 8, b - 8, y1 - 8), q; R.walls(rect(a, y0, b, y1), 0, z, WHD, 0); R.asRoof(function () { R.band(o, t, z, 6.6, TILE); }); cap(t, 6.6, TILE); cap(o, z, SOF, true);
      // the mural on the pool side (June 2025): figures to the north, the welcome sign, desert mountains to the south; broad shapes only
      var C = function (h) { return P(h, .03); }, U = -y1, V = -y0; on(w, U, 45, .1, 4, .05, C('#1f4a5c')); poly(w, [[U + 1, .4], [U + 5, 3.6], [U + 9, .4]], .07, C('#2d6d6e')); poly(w, [[U + 6, .5], [U + 11, 3.2], [U + 13.5, .5]], .08, C('#294a86')); poly(w, [[U + 3, 2.6], [U + 5.4, 3.7], [U + 6.6, 2.4]], .09, C('#8c3a2c'));
      on(w, 45, V, .1, 4, .05, C('#6e2350')); poly(w, [[50, .4], [54, 2.6], [57, 1.7], [60.5, 3.1], [65, 1.4], [69, 3.4], [73, 2.2], [V, 3], [V, .4]], .07, C('#93331f')); poly(w, [[52, .4], [58, 1.5], [63, .9], [69, 1.8], [V, .7], [V, .4]], .08, C('#4a2460')); poly(w, [[45.4, 1.4], [47.6, 3.7], [52.4, 3.9], [54.4, 2.4], [51.6, .5], [47, .3]], .09, C('#a5702a')); poly(w, [[46, 1.5], [47.9, 3.4], [52.1, 3.6], [53.7, 2.4], [51.3, .8], [47.3, .6]], .1, C('#9c9890')); on(w, 47, 52.6, 1.35, 1.95, .12, C('#8d2430')); on(w, 47.4, 51.8, 2.3, 2.6, .12, C('#2c4f7c'));
      var f = S(-31); box(-17, -31, a, YS, 0, 3.9, WH, RF2); R.asRoof(function () { quad([[f(-17, 1.2), 3.5], [f(a, 1.2), 3.5], [f(a, 0), 5.3], [f(-17, 0), 5.3]], TILE, [0, -1, 1]); }); on(f, -17, a, 3.3, 3.5, 1.2, CORN); quad([[f(-17, 0), 3.3], [f(a, 0), 3.3], [f(a, 1.2), 3.3], [f(-17, 1.2), 3.3]], SOF, [0, 0, -1]); R.facePoly([[f(-17, 0), 5.3], [f(a, 0), 5.3], [f(a, 0), 3.9], [f(-17, 0), 3.9]], WHD, { toward: [0, 1, 0] });
      for (q = 0; q < 8; q++) { var u = -13 + q * 4.7; on(f, u, u + 3.4, .1, 3, .05, q % 3 ? PANE : WARM); for (i = 1; i < 3; i++) on(f, u + i * 1.13 - .05, u + i * 1.13 + .05, .1, 3, .09, WHD); on(f, u, u + 3.4, 1.5, 1.6, .09, WHD); }
      box(-17.4, -85.4, -13.7, -45.9, 0, 4, WH, RF2); })();

    /* ================= the road sign: black, both faces, west of the restaurant; the screen stays blank ================= */
    (function () { var x = -58.5, y0 = 88.4, y1 = 98.7, t = .7, Z = 22, BR = P('#4a2218', .1, '#ffb090'), SC = P('#1c2a48', .3, '#7090ff'); box(x - t, y0, x + t, y0 + 1.2, 0, Z, BLK); box(x - t, y1 - 1.2, x + t, y1, 0, Z, BLK); box(x - t * .8, y0 + 1.2, x + t * .8, y1 - 1.2, 17.4, Z, BLK); box(x - t * .7, y0 + 1.2, x + t * .7, y1 - 1.2, 15.2, 17.4, BLK); [[10.9, 14.4], [6.8, 10.2], [5, 6]].forEach(function (z) { box(x - t * .9, y0 + 1.1, x + t * .9, y1 - 1.1, z[0], z[1], BLK2); });
      [E(x + t), W(x - t)].forEach(function (f, q) { var c = (q ? -1 : 1) * (y0 + y1) / 2; oyo(f, c, 19.5, 3.24, .08, false); word(f, 'HOTEL & CASINO', c, 15.8, .95, 9, .06, LET, .19); on(f, c - 4.1, c + 4.1, 11.05, 14.25, .06, SC); on(f, c - 4.1, c + 4.1, 11.05, 11.9, .08, P('#22406e', .4, '#7090ff')); on(f, c - 4.05, c + 4.05, 6.95, 10.05, .06, BR); taj(f, c, 7.35, 6.4, .12, LET); on(f, c - 4.1, c + 4.1, 5.1, 5.9, .06, P('#a3a39c', .4, '#fff6e0')); }); })();
    return R.finish();
  }
});
})();
