/* Landmark: Arizona Charlie's Decatur, 740 South Decatur Boulevard, 89107 (opened 1988): the long white casino front with its red awnings and the red roof sign, the red corner houses beside it, the hotel tower, the south entrance, the room wing toward the boulevard and the valet gate.
   Sources, cameras, every figure and its error: models/notes-zip-w32-c.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - After published pictures (for measuring only, not kept in the project), cameras fitted by us: the east front, the two red houses, the white stair block, the east part of the tower's south face and its east end, the south entrance.
   - Shown by no picture and drawn plain: the west and north sides, the west half of the tower, the front of the gabled middle of the tower, the room wing beyond its first window, all roofs.
   Metres east (x) and north (y) of the point -115.2074, 36.1635; heights from the drive in front of the casino. */
(function () {
'use strict';
VDMModels.define('L-arizona-charlies-decatur', {
  name: 'Arizona Charlie\'s Decatur',
  category: 'Tourism',
  lng: -115.2074, lat: 36.1635,
  clear: 0, rot: 0, drape: false,
  note: 'The east front with its red sign, the red houses beside it, the hotel tower\'s east half and the south entrance after published pictures, measured by us, good to about 1 m near the front and 2 m at the tower. ' +
    'Assumed: the west and north sides, the tower\'s west half, most of the room wing, all roofs. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeed6', material: { stone: '#97938a', glass: '#2a2d2c', coat: .3, light: '#ffe2b4' } });
    var G = -.6, i, j, P = R.L.paint,
      WH = P('#9b978e', .02), WHB = P('#a9a59b', .03), WHD = P('#86827a', .02), GY = P('#74767a', .02), GYL = P('#898a8a', .02), DK = P('#383b41', .01), DK2 = P('#474b53', .02),
      RED = P('#6f1b1c', .02), REDL = P('#86201f', .03), REDD = P('#571517', .02), AWN = P('#861b22', .03), TOWER = P('#8f8c86', .02), BAY = P('#66686c', .02), WING = P('#85837e', .02),
      PANE = P('#2b3238', .03), PANE2 = P('#39424a', .03), LIT = P('#b08d5c', .34, '#ffd9a0'), LITD = P('#8a6a44', .2, '#ffd09a'), BULB = P('#e0b468', .75, '#ffcf80'), LAMP = P('#fff0d0', 1.1, '#ffe6bc'), CURT = P('#8f8d84', .05),
      SHADE = P('#45433f', .01), CONC = P('#75716a', .01), CONCD = P('#5e5b56', .01), SHING = P('#33363a', .01), BROWN = P('#443c37', .01), LETW = P('#e8e4da', .55, '#fff4e2'), GOLD = P('#b08a3c', .15, '#ffd070'), SIGNR = P('#8f2a16', .1), SIGNO = P('#bc4722', .5, '#ff7d4a'), SIGNW = P('#8f2522', .06), UNIT = P('#6e6f6a', .01), UNITT = P('#84837c', .01),
      RF1 = R.L.roof(.325, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0), RF3 = R.L.roof(.32, .785, 0, 0);

    /* fronts: u runs to the viewer's right, n outward. E(x): faces east, u is y; S(y): faces south, u is x; N(y): faces north, u is -x; W(x): faces west, u is -y */
    function E(x) { var f = function (u, n) { return [x + n, u]; }; f.d = [0, 1, 0]; f.o = [1, 0, 0]; return f; }
    function S(y) { var f = function (u, n) { return [u, y - n]; }; f.d = [1, 0, 0]; f.o = [0, -1, 0]; return f; }
    function N(y) { var f = function (u, n) { return [-u, y + n]; }; f.d = [-1, 0, 0]; f.o = [0, 1, 0]; return f; }
    function W(x) { var f = function (u, n) { return [x - n, -u]; }; f.d = [0, -1, 0]; f.o = [-1, 0, 0]; return f; }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    // the top of a part: edge, inner side of the parapet, flat roof d lower
    function lid(r, z, d, Rf, ed, wall) { r = K.orient(r.slice(), true); var q = K.offset(r, .35); R.asRoof(function () { R.band(r, q, z, z, ed); R.cap(q, [], z - d, Rf); }); R.walls(q.slice().reverse(), z - d, z, wall || WHD, 0); }
    function part(r, z, d, Rf, ed, L) { r = K.orient(r.slice(), true); R.walls(r, G, z, L || WH, 0); lid(r, z, d, Rf, ed, L ? null : WHD); }
    // a solid piece standing out of a front
    function out(f, a, b, z0, z1, n0, n1, L, Tp) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, Tp || L); if (z0 > .4) cap(r, z0, SHADE, true); }
    function arc(c, h, zs, rise, m) { var o = [], q, w; for (q = 0; q <= m; q++) { w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    /* ---- sign letters: even bands along lines, in a box one wide and one high, drawn as shapes so that they stay sharp close up. A glyph is [width in cap heights (0: one stroke), line, line ...]; a line that ends on the edge of its box is made half a stroke longer; ['f', x] is an upright with spread ends, ['p', points] a filled shape */
    function aq(cx, cy, rx, ry, a0, a1, n) { var o = [], q, w; for (q = 0; q <= n; q++) { w = (a0 + (a1 - a0) * q / n) * Math.PI / 180; o.push([cx + rx * Math.cos(w), cy + ry * Math.sin(w)]); } return o; }
    function band(f, l, t, n, L, x0, x1) { l = l.filter(function (p, q) { return !q || Math.hypot(p[0] - l[q - 1][0], p[1] - l[q - 1][1]) > .004; }); var N = l.length - 1, cl = N > 2 && Math.hypot(l[0][0] - l[N][0], l[0][1] - l[N][1]) < 1e-6, e = [], q; function d(a, b) { var h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / h, (b[1] - a[1]) / h]; }
      for (q = 0; q <= N; q++) { var p = l[q], a = q ? d(l[q - 1], p) : cl ? d(l[N - 1], p) : null, b = q < N ? d(p, l[q + 1]) : cl ? d(p, l[1]) : null, s = 0; if (!a) { a = b; s = x0 ? -t / 2 : 0; } if (!b) { b = a; s = x1 ? t / 2 : 0; } var x = -a[1] - b[1], y = a[0] + b[0], h = Math.hypot(x, y); if (h < .01) { x = -a[1]; y = a[0]; h = 1; } x /= h; y /= h; var w = t / 2 / Math.max(.5, y * a[0] - x * a[1]), P0 = [p[0] + a[0] * s, p[1] + a[1] * s]; e.push([[P0[0] + x * w, P0[1] + y * w], [P0[0] - x * w, P0[1] - y * w]]); }
      for (q = 0; q < N; q++) poly(f, [e[q][0], e[q][1], e[q + 1][1], e[q + 1][0]], n, L); }
    // one word (or two) with its middle at c, its foot at z, letters H high, strokes t thick; o.w: the whole width, o.gap: space between letters in cap heights, o.rim: paint of a thicker copy behind, o.small: height of all but the first letter of a word
    function word(f, tx, c, z, H, t, n, L, G, o) { o = o || {}; var h = H, g = o.gap == null ? .16 : o.gap, W = 0, k, ch = tx.split(''), sm = ch.map(function (a, i) { return o.small && i && ch[i - 1] !== ' ' ? o.small : 1; }), wd = ch.map(function (a, i) { return a === ' ' ? .3 : (G[a][0] * sm[i] || t / h); }); wd.forEach(function (a) { W += a + g; }); W = (W - g) * h; k = o.w ? o.w / W : 1; var x = c - W * k / 2;
      ch.forEach(function (a, i) { var w = wd[i] * H * k, h = H * sm[i]; if (a !== ' ') { if (!G[a][0]) { x += (w - t) / 2; } G[a].slice(1).forEach(function (s) { var m = function (p) { return [x + t / 2 + p[0] * (Math.max(w, t) - t), z + t / 2 + p[1] * (h - t)]; }, r = t / 2;
          if (s[0] === 'f') { var u = m([s[1], 0])[0], v = [[0, 1.45], [.13, 1], [.87, 1], [1, 1.45]], j; for (j = 0; j < 3; j++) poly(f, [[u - r * v[j][1], z + h * v[j][0]], [u + r * v[j][1], z + h * v[j][0]], [u + r * v[j + 1][1], z + h * v[j + 1][0]], [u - r * v[j + 1][1], z + h * v[j + 1][0]]], n, L); }
          else if (s[0] === 'p') poly(f, s[1].map(m), n, L);
          else { var E = function (p) { return p[0] === 0 || p[0] === 1 || p[1] === 0 || p[1] === 1 || p[1] === .72; }; var e0 = E(s[0]), e1 = E(s[s.length - 1]); if (o.rim) band(f, s.map(m), t + .16, n - .1, o.rim, e0, e1); band(f, s.map(m), t, n, L, e0, e1); } }); if (!G[a][0]) x -= (w - t) / 2; } x += w + g * H * k; }); }
    // the casino's own lettering: narrow, with cut corners and spread feet, after c12, c10 and the casino's wide picture
    var WEST = { A: [.72, [[0, 0], [.34, 1], [.66, 1], [1, 0]], [[.17, .22], [.83, .34]], ['p', [[-.17, -.11], [.17, -.11], [.09, .1], [-.02, .1]]], ['p', [[.83, -.11], [1.17, -.11], [1.02, .1], [.91, .1]]]],
      R: [.62, ['f', 0], [[0, 1], [.74, 1], [1, .86], [1, .62], [.76, .46], [.1, .46]], [[.46, .46], [1, 0]]],
      I: [0, ['f', .5]],
      Z: [.6, [[0, .84], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, .16]], [[.05, .04], [.95, .96]]],
      O: [.58, [[0, .16], [0, .84], [.24, 1], [.76, 1], [1, .84], [1, .16], [.76, 0], [.24, 0], [0, .16]]],
      N: [.7, ['f', 0], ['f', 1], [[.02, .95], [.98, .05]]],
      C: [.56, [[1, .74], [1, .84], [.76, 1], [.24, 1], [0, .84], [0, .16], [.24, 0], [.76, 0], [1, .16], [1, .26]]],
      H: [.66, ['f', 0], ['f', 1], [[0, .44], [1, .56]]],
      L: [.52, ['f', 0], [[0, 0], [1, 0], [1, .18]]],
      E: [.54, ['f', 0], [[0, 1], [1, 1], [1, .84]], [[0, .5], [.72, .5]], [[0, 0], [1, 0], [1, .18]]],
      '\'': [0, [[.5, .74], [.5, 1]]],
      S: [.56, [[1, .76], [1, .84], [.76, 1], [.24, 1], [0, .84], [0, .66], [.2, .55], [.8, .45], [1, .34], [1, .16], [.76, 0], [.24, 0], [0, .16], [0, .24]]],
      '1': [.3, [[0, .86], [.5, 1], [.5, 0]]],
      '9': [.6, [[.2, 1], [.8, 1], [1, .86], [1, .14], [.8, 0], [.2, 0], [0, .14]], [[1, .46], [.2, .46], [0, .6], [0, .86], [.2, 1]]],
      '8': [.6, [[.2, 1], [.8, 1], [1, .87], [1, .65], [.8, .52], [.2, .52], [0, .65], [0, .87], [.2, 1]], [[.2, .52], [0, .39], [0, .13], [.2, 0], [.8, 0], [1, .13], [1, .39], [.8, .52]]] };
    // the plain letters of the two light boards
    var SANS = { A: [.92, [[0, 0], [.45, 1], [.55, 1], [1, 0]], [[.17, .3], [.83, .3]]],
      E: [.66, [[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .5], [.86, .5]]],
      G: [.92, aq(.5, .5, .5, .5, 48, 338, 12).concat([[1, .46], [.6, .46]])],
      I: [0, [[.5, 0], [.5, 1]]],
      K: [.8, [[0, 0], [0, 1]], [[1, 1], [.04, .4]], [[.36, .6], [1, 0]]],
      L: [.6, [[0, 1], [0, 0], [1, 0]]],
      N: [.82, [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[.02, .97], [.98, .03]]],
      O: [1, aq(.5, .5, .5, .5, 0, 360, 16)],
      P: [.7, [[0, 0], [0, 1], [.5, 1]].concat(aq(.5, .73, .5, .27, 90, -90, 7), [[0, .46]])],
      R: [.74, [[0, 0], [0, 1], [.5, 1]].concat(aq(.5, .73, .5, .27, 90, -90, 7), [[0, .46]]), [[.48, .46], [1, 0]]],
      S: [.66, aq(.5, .745, .46, .255, 38, 270, 8).concat(aq(.5, .245, .5, .245, 90, -142, 8))],
      T: [.74, [[0, 1], [1, 1]], [[.5, 0], [.5, 1]]],
      V: [.9, [[0, 1], [.45, 0], [.55, 0], [1, 1]]] };
    // window: white frame, pane, white bars
    function win(f, a, b, z0, z1, n, L, nx, nz, Fr, t) { t = t || .12; Fr = Fr || WHB; on(f, a - t, b + t, z0 - t, z1 + t, n, Fr); on(f, a, b, z0, z1, n + .03, L); var q; for (q = 1; q < nx; q++) { var u = a + (b - a) * q / nx; on(f, u - .035, u + .035, z0, z1, n + .06, Fr); } for (q = 1; q < nz; q++) { var z = z0 + (z1 - z0) * q / nz; on(f, a, b, z - .03, z + .03, n + .06, Fr); } }
    // window with a round head
    function awin(f, c, h, z0, zs, n, L, Fr, t, nz) { t = t || .14; poly(f, [[c - h - t, z0 - t], [c + h + t, z0 - t]].concat(arc(c, h + t, zs, h + t, 8)), n, Fr); poly(f, [[c - h, z0], [c + h, z0]].concat(arc(c, h, zs, h, 8)), n + .04, L); on(f, c - .04, c + .04, z0, zs + h, n + .07, Fr); on(f, c - h, c + h, zs - .04, zs + .04, n + .07, Fr); for (var q = 1; q < (nz || 1); q++) { var z = z0 + (zs - z0) * q / nz; on(f, c - h, c + h, z - .025, z + .025, n + .07, Fr); } }
    // half round canvas awning
    function awn(f, c, a, z0, h, p) { var m = 8, k = 3, q, s; function pt(q, s) { var w = Math.PI * q / m, t = Math.PI / 2 * s / k; return [f(c + a * Math.cos(w), .04 + p * Math.sin(w) * Math.sin(t)), z0 + h * Math.sin(w) * Math.cos(t)]; }
      for (q = 0; q < m; q++) for (s = 0; s < k; s++) { var A = pt(q, s), B = pt(q + 1, s), C = pt(q + 1, s + 1), D = pt(q, s + 1), w = Math.PI * (q + .5) / m, v = Math.cos(w), t = Math.PI / 2 * (s + .5) / k, pts = [A, B, C, D]; if (q === 0) pts = [A, B, C]; if (q === m - 1) pts = [A, B, D]; quad(pts, q & 1 ? AWN : REDL, [f.d[0] * v + f.o[0] * Math.sin(t), f.d[1] * v + f.o[1] * Math.sin(t), Math.cos(t) + .1]); }
      for (q = 0; q < m; q++) { var a0 = pt(q, k), b0 = pt(q + 1, k); R.facePoly([a0, b0, [b0[0], z0 - .22], [a0[0], z0 - .22]], REDD, { toward: f.o }); } }
    // rail of white bars, seen from both sides
    function rail(a, b, z0, z1, L, st) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, n = Math.max(1, Math.round(l / st)), q; function pp(t) { return [a[0] + dx * t, a[1] + dy * t]; } function two(t0, t1, y0, y1) { strip([pp(t0), pp(t1)], y0, y1, L); strip([pp(t1), pp(t0)], y0, y1, L); }
      two(0, l, z1 - .09, z1); two(0, l, z0 + .08, z0 + .14); for (q = 0; q <= n; q++) { var t = Math.min(l - .06, q * l / n); two(t, t + .06, z0, z1); } }

    /* ================= the great white east front (x 35.4, y -20.1 to 17.5) ================= */
    var X0 = 35.4, F = E(X0), Y0 = -20.1, Y1 = 17.5, T0 = 13.15, TOP = 14.35;
    var FB = [[20, Y0], [X0, Y0], [X0, Y1], [20, Y1]];
    // the wall is open where the doors stand back
    var d0 = -6.5, d1 = 4, dn = -1.4, dz = .9, dt = 4.5;
    on(F, Y0, d0, G, T0, 0, WH); on(F, d1, Y1, G, T0, 0, WH); on(F, d0, d1, dt, T0, 0, WH); strip([[20, Y0], [X0, Y0]], G, T0, WH); strip([[X0, Y1], [20, Y1], [20, Y0]], G, T0, WH);
    function cornice(f, a, b, n, z, lamps) { // red line, white band with teeth and bulbs, red flare, dark edge
      on(f, a, b, z - .05, z + 1.3, n, WHB); quad([[f(a, n), z], [f(b, n), z], [f(b, n + .28), z], [f(a, n + .28), z]], SHADE, [0, 0, -1]); on(f, a, b, z, z + .2, n + .28, REDL); on(f, a, b, z + .2, z + .9, n + .12, WHB); on(f, a, b, z + .82, z + .92, n + .34, lamps ? BULB : WHB);
      quad([[f(a, n + .14), z + .92], [f(b, n + .14), z + .92], [f(b, n + .62), z + 1.18], [f(a, n + .62), z + 1.18]], REDL, [f.o[0], f.o[1], -.3]); on(f, a, b, z + 1.18, z + 1.3, n + .66, DK);
      var q, m = Math.round((b - a) / 1.05); for (q = 0; q < m; q++) { var u = a + (q + .5) * (b - a) / m; on(f, u - .07, u + .07, z + .24, z + .8, n + .16, GY); }
      R.asRoof(function () { quad([[f(a, n + .66), z + 1.3], [f(b, n + .66), z + 1.3], [f(b, n - .3), z + 1.32], [f(a, n - .3), z + 1.32]], DK, [0, 0, 1]); }); }
    cornice(F, Y0 - .3, Y1, 0, T0, true); on(S(Y0), 20, X0 + .3, T0, TOP, .1, WHB); on(S(Y0), 20, X0 + .5, TOP - .2, TOP + .1, .3, DK); strip([[X0 + .1, Y1], [20, Y1], [20, Y0]], T0, TOP, WHD);
    lid(FB, TOP + .05, 1, RF1, DK);
    [[-20.1, -19.3], [-10.95, -10.1], [7.42, 8.27], [16.75, 17.5]].forEach(function (p) { on(F, p[0], p[1], G, T0, .12, GYL); [p[0], p[1]].forEach(function (u) { strip(u === p[0] ? [F(u, 0), F(u, .12)] : [F(u, .12), F(u, 0)], G, T0, GY); }); for (i = 1; i < 14; i++) on(F, p[0], p[1], i * .94 - .02, i * .94 + .02, .14, GY); });
    [[-19.3, -10.95, .75], [-10.1, 7.42, .3], [8.27, 16.75, .75]].forEach(function (p) { on(F, p[0], p[1], T0 - p[2], T0, .05, GYL); });
    // upper windows with their awnings, lower windows
    [[-15.18, 1.25, 6.5], [-7.75, 1.25, 6.45], [-1.25, .72, 6.45], [5.25, 1.25, 6.45], [12.68, 1.25, 6.5]].forEach(function (w, k) { var mid = k > 0 && k < 4; win(F, w[0] - w[1], w[0] + w[1], w[2], 8.85, .05, CURT, k === 2 ? 2 : 4, 4); if (mid && k !== 2) { on(F, w[0] - .55, w[0] + .55, w[2], 8.4, .13, WHB); on(F, w[0] - .38, w[0] + .38, 7.4, 8.25, .16, PANE2); } awn(F, w[0], w[1] + .2, 8.9, k === 2 ? .88 : 1.35, k === 2 ? .8 : 1.25); });
    [-17.3, -12.6, 10.3, 15.1].forEach(function (u, k) { win(F, u - 1, u + 1, 1.55, 3.05, .05, k & 1 ? LITD : LIT, 4, 3); awn(F, u, 1.28, 3.05, 1.45, 1.2); });
    // the gray fan over the middle window
    poly(F, arc(-1.25, .82, 10.55, .82, 10), .08, DK2); [-1, 1].forEach(function (s) { on(F, -1.25 + s * .98 - .18, -1.25 + s * .98 + .18, 10.36, 10.72, .1, DK2); });

    /* ================= canopy, doors and steps ================= */
    var C0 = -10.9, C1 = 8.55, cn = 3.2;
    out(F, C0, C1, 4.5, 6.05, 0, cn, DK2, CONC); for (i = 1; i < 40; i++) on(F, C0 + i * .486 - .02, C0 + i * .486 + .02, 4.5, 6.05, cn + .02, DK);
    out(F, C0 - .1, C1 + .1, 6.05, 6.35, 0, cn + .12, REDL, CONC); on(F, C0 - .25, C1 + .25, 6.35, 6.47, cn + .25, DK); cap([F(C0 - .25, 0), F(C0 - .25, cn + .25), F(C1 + .25, cn + .25), F(C1 + .25, 0)], 6.47, CONCD);
    on(F, C0 + .1, C1 - .1, 4.42, 4.52, cn + .04, BULB); cap([F(C0, 0), F(C0, cn), F(C1, cn), F(C1, 0)], 4.49, LITD, true);
// the two light boards and CASINO between them, larger than life (boards 1.3 m high for .8, CASINO 1.36 for 1.1) but inside the canopy's band
    [[-10.4, -4.85, 'REGISTRATION'], [2.6, 8.15, 'VALET PARKING']].forEach(function (b) { on(F, b[0], b[1], 4.62, 5.94, cn + .06, REDL); on(F, b[0] + .07, b[1] - .07, 4.69, 5.87, cn + .1, P('#d8b888', .5, '#ffdca8')); word(F, b[2], (b[0] + b[1]) / 2, 4.87, .82, .15, cn + .16, SIGNR, SANS, { w: 5.1 }); });
    word(F, 'CASINO', -1.12, 4.6, 1.36, .27, cn + .16, SIGNO, WEST, { w: 5.1, gap: .24 });
    rail(F(C0 + .1, cn - .1), F(C1 - .1, cn - .1), 6.47, 7.45, WHB, .5); rail(F(C0 + .1, .1), F(C0 + .1, cn - .1), 6.47, 7.45, WHB, .5); rail(F(C1 - .1, cn - .1), F(C1 - .1, .1), 6.47, 7.45, WHB, .5);
    strip([F(d0, 0), F(d0, dn)], dz, dt, WHD); strip([F(d1, dn), F(d1, 0)], dz, dt, WHD); on(F, d0, d1, dz, dt, dn, P('#4a3a28', .06, '#ffcf90'));
    [[-6.1, -4.4, 2], [-3.4, 1.2, 6], [2.3, 3.9, 2]].forEach(function (b, k) { on(F, b[0], b[1], 3.25, 4.4, dn + .05, PANE2); on(F, b[0] - .06, b[1] + .06, dz, 3.1, dn + .06, WHB); var m = b[2], w = (b[1] - b[0]) / m; for (j = 0; j < m; j++) on(F, b[0] + j * w + .1, b[0] + (j + 1) * w - .1, dz + .22, 2.95, dn + .09, k === 1 && j < 4 ? LIT : LITD); });
    [-3.9, 1.75].forEach(function (u) { out(F, u - .32, u + .32, dz, dt, dn, dn + .7, P('#6d5530', .08, '#ffcf90')); });
    on(F, 5.5, 6.4, 0, 2.2, .06, DK); cap([F(d0, dn), F(d0, 0), F(d1, 0), F(d1, dn)], dz, CONC);
    for (i = 0; i < 5; i++) out(F, -8.6, 6.1, i ? i * .18 : G, (i + 1) * .18, 0, 3.4 - i * .35, i & 1 ? CONC : CONCD, CONC);
    [-8.5, -6.8, -4.6, -3.6, -1.6, -.4, 1.7, 2.6, 4.7, 6].forEach(function (u) { R.member([X0 + 1.9, u, 1.75], [X0 + 3.4, u, 1.05], .06, .06, WHB); R.member([X0 + 1.9, u, .7], [X0 + 1.9, u, 1.75], .06, .06, WHB); R.member([X0 + 3.4, u, 0], [X0 + 3.4, u, 1.05], .06, .06, WHB); });
    // the ramp to the stair door on the right
    out(F, 9, 16.6, G, .55, 1.8, 3.6, CONC); rail(F(9, 3.55), F(16.6, 3.55), .55, 1.5, WHB, 1.5); out(F, -16.6, -9, G, .45, 1.8, 3.2, CONC); rail(F(-16.4, 3.15), F(-9.2, 3.15), .45, 1.4, WHB, 1.5);

    /* ================= the red sign on the roof ================= */
    var sx = X0 - .5, SF = E(sx), b0 = 14.95, b1 = 17.45, a = -11.1, b = 8.7, m = -1.2, r = 2.62;
    function bar(g) { return [[a + g, b0 + .6], [a + .55 + g * .4, b0 + g], [b - .55 - g * .4, b0 + g], [b - g, b0 + .6], [b - g, b1 - .6], [b - .55 - g * .4, b1 - g], [a + .55 + g * .4, b1 - g], [a + g, b1 - .6]]; }
    function dome(g) { return [[m - r + g, b1 - g - .02], [m + r - g, b1 - g - .02]].concat(arc(m, r - g, 18.15, r - g, 14)); }
    [bar, dome].forEach(function (sh, q) { var bo = sh(0); poly(SF, bo, .3, DK2); poly(SF, sh(.17), .34, REDL); R.facePoly(bo.map(function (e) { return [SF(e[0], -.3), e[1]]; }), DK, { toward: [-1, 0, 0] });
      for (var k = q; k < bo.length; k++) { var p0 = bo[k], p1 = bo[(k + 1) % bo.length]; if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < .01) continue; quad([[SF(p0[0], .3), p0[1]], [SF(p1[0], .3), p1[1]], [SF(p1[0], -.3), p1[1]], [SF(p0[0], -.3), p0[1]]], DK, [0, p1[1] - p0[1], p0[0] - p1[0]]); } });
    on(SF, m - r + .17, m + r - .17, b1 - .2, b1 + .02, .35, REDL);
    [-10.6, -4, 2.6, 8.2].forEach(function (u) { R.box(sx, u, 13.4, .22, .22, 1.7, 0, DK); });
    word(SF, 'ARIZONA', -6.27, 15.22, 1.96, .35, .42, LETW, WEST, { w: 8.3 }); word(SF, 'CHARLIE\'S', 3.85, 15.22, 1.96, .35, .42, LETW, WEST, { w: 8.3 });
    function star(f, u, z, R1, R2, n, L) { var k; function pt(j, rr) { return [u - rr * Math.sin(j * Math.PI / 5), z + rr * Math.cos(j * Math.PI / 5)]; } for (k = 0; k < 10; k += 2) poly(f, [[u, z], pt(k - 1, R2), pt(k, R1), pt(k + 1, R2)], n, L); }
    star(SF, -1.22, 16.2, .85, .38, .4, GOLD); star(SF, -1.22, 16.2, .42, .19, .44, REDL);
    // the round board, 1.33 times life so that LOCALS over LOCALS can be read; the thin line of small letters between the two words cannot be read in any picture: left off
    [[1.7, .4, WHB], [1.52, .43, REDL], [1.43, .46, P('#ccc4b4', .4, '#fff0d8')]].forEach(function (d) { poly(SF, arc(m, d[0], 18.74, d[0], 14).concat(arc(m, -d[0], 18.74, -d[0], 14).slice(1, -1)), d[1], d[2]); });
    word(SF, 'LOCALS', m, 18.94, .8, .15, .52, SIGNR, WEST, { w: 2.2 }); word(SF, 'LOCALS', m, 17.76, .8, .15, .52, SIGNR, WEST, { w: 2.2 }); star(SF, m, 17.28, .42, .18, .5, WHB); star(SF, m, 17.28, .24, .1, .53, SIGNR);
    [-15.6, 13.6].forEach(function (u) { R.box(X0 - 1, u, 13.4, .12, .12, 7.1, 0, GYL); });

    /* ================= the white stair block (north of the front) ================= */
    var NX = 43, NF = E(NX), NS = S(17.5), n0 = 17.5, n1 = 24.8, NT = 11.25;
    strip([[X0, n0], [NX, n0]], G, NT, WH); strip([[NX, n1], [X0, n1]], G, NT, WH); on(NF, n0, 19.1, G, NT, 0, WH); on(NF, 23.4, n1, G, NT, 0, WH); on(NF, 19.1, 23.4, G, .8, 0, WH); on(NF, 19.1, 23.4, .8, NT, -.12, RED); for (i = 1; i < 14; i++) on(NF, 19.1 + i * .307 - .03, 19.1 + i * .307 + .03, .8, NT, -.08, REDL);
    cap([[X0, n0], [NX, n0], [NX, n1], [X0, n1]], NT, RF2);
    cornice(NS, X0 + .1, NX + .3, 0, NT, true); cornice(NF, n0 - .3, 19.1, 0, NT, true); cornice(NF, 23.4, n1 + .1, 0, NT, true);
    strip([[NX, 19.1], [X0, 19.1]], NT, NT + 1.3, WHD); strip([[NX - 3, 23.4], [NX, 23.4]], NT, NT + 1.3, WHD); strip([[NX, n1], [NX - 3, n1]], NT, NT + 1.3, WHD); strip([[NX - 3, n1], [NX - 3, 23.4]], NT, NT + 1.3, WHD);
    cap([[X0, n0], [NX, n0], [NX, 19.1], [X0, 19.1]], NT + 1.28, DK); cap([[NX - 3, 23.4], [NX, 23.4], [NX, n1], [NX - 3, n1]], NT + 1.28, DK);
    out(NF, 20.3, 22.4, G, 2.75, 0, .1, DK2); for (j = 0; j < 2; j++) on(NF, 20.48 + j * .95, 21.28 + j * .95, .7, 2.55, .13, PANE); on(NF, 20.1, 22.6, 6.3, 7.6, .02, DK2); on(NS, X0 + .3, X0 + 2, .8, 3.2, .04, SHADE);
    (function () { var A = 19.7, B = 23.5, z0 = 2.75, k = 5, q, pt = function (q) { var t = Math.PI / 2 * q / k; return [1.5 * Math.sin(t), z0 + 1.35 * Math.cos(t)]; }, sd = [[0, z0]]; for (q = 0; q <= k; q++) sd.push(pt(q)); for (q = 0; q < k; q++) { var c = pt(q), d = pt(q + 1); quad([[NF(A, c[0]), c[1]], [NF(B, c[0]), c[1]], [NF(B, d[0]), d[1]], [NF(A, d[0]), d[1]]], WHB, [Math.sin((q + .5) * .31), 0, Math.cos((q + .5) * .31)]); } [A, B].forEach(function (u, s) { R.facePoly(sd.map(function (e) { return [NF(u, e[0]), e[1]]; }), WHD, { toward: [0, s ? 1 : -1, 0] }); }); star(NF, 21.6, 3.15, .3, .13, 1.52, RED); })();

    /* ================= the red house with the balconies (north-east corner) ================= */
    var BX = 40.3, B = E(BX), y0 = 24.8, y1 = 45.2, yc = 34.6;
    var RB = [[19.7, y0], [BX, y0], [BX, y1], [36.6, y1], [36.6, 47.6], [19.7, 47.6]];
    strip([[BX, y0], [BX, y1]], G, 3.3, RED); strip([[BX, y0], [BX, y1]], 3.3, 3.95, WHB); strip([[BX, y0], [BX, y1]], 3.95, 11.4, RED); quad([[B(y0, 0), 10.3], [B(y1, 0), 10.3], [B(y1, .15), 10.3], [B(y0, .15), 10.3]], SHADE, [0, 0, -1]); strip([[BX, y1], [36.6, y1], [36.6, 47.6], [19.7, 47.6], [19.7, y0]], G, 11.4, WH);
    on(B, y0, y1 + .15, 10.3, 11.4, .15, WHB); on(B, y0, y1 + .45, 11.25, 11.45, .45, WHB); lid(RB, 11.4, .5, RF2, WHD); [[25.6, 28.6], [29.2, 33.3], [35, 37.6], [38.2, 40.6], [41.2, 44.5]].forEach(function (p) { on(B, p[0], p[1], 10.5, 11.05, .19, GYL); }); [27.4, 30.3, 34.1, 38, 40.9, 44.8].forEach(function (u) { out(B, u - .12, u + .12, 10.35, 11.25, .1, .42, WHB); });
    // the gable wall over the cornice, boards of dark red, dark edge
    (function () { var gx = BX - .6, g = E(gx), pts = [[25, 11.2], [43.6, 11.2], [43.6, 12.65], [42.1, 12.75], [yc - .3, 15.4], [26.3, 12.75], [25, 12.65]]; poly(g, pts, 0, RED); R.facePoly(pts.map(function (p) { return [g(p[0], -.35), p[1]]; }), REDD, { toward: [-1, 0, 0] }); for (var k = 2; k < 6; k++) { var p = pts[k], q = pts[k + 1]; R.asRoof(function () { quad([[g(p[0], .15), p[1]], [g(q[0], .15), q[1]], [g(q[0], -.4), q[1]], [g(p[0], -.4), p[1]]], DK, [0, (p[1] - q[1]) * .1, 1]); }); quad([[g(p[0], .1), p[1]], [g(q[0], .1), q[1]], [g(q[0], .1), q[1] - .2], [g(p[0], .1), p[1] - .2]], DK, [1, 0, 0]); } on(g, yc - .36, yc - .24, 11.2, 15.2, .04, WHB); strip([g(43.6, 0), g(43.6, -.35)], 11.2, 12.65, REDD); strip([g(25, -.35), g(25, 0)], 11.2, 12.65, REDD); })();
    // boards, arched windows, the two bays with their balconies, the long balcony between them, the ground floor
    [29.2, 32.1, 36.4, 39.5, 43.2].forEach(function (u) { on(B, u - .06, u + .06, 3.95, 10.3, .03, WHB); on(B, u - .06, u + .06, G, 3.3, .03, WHB); }); on(B, y1 - .2, y1, G, 10.3, .04, WHB);
    [27.5, 30.3, 34.1, 38, 40.9].forEach(function (u) { awin(B, u, .38, 8.15, 9.65, .05, LIT, WHB, .16, 3); });
    win(B, 33.65, 34.55, 5, 7.55, .05, LIT, 2, 4); poly(B, [[33.3, 7.75], [34.9, 7.75], [34.1, 8.1]], .1, WHB);
    [[26.3, 32], [37.2, 42.8]].forEach(function (p) { var c = 1, n = 1.35, u0 = p[0], u1 = p[1], ringB = [B(u0, 0), B(u0 + c, n), B(u1 - c, n), B(u1, 0)]; strip(ringB, 3.95, 8, WHB); var cp = [B(u0 - .15, 0), B(u0 + c - .1, n + .2), B(u1 - c + .1, n + .2), B(u1 + .15, 0)]; strip(cp, 7.75, 8, WHB); cap(cp, 8, WHD); cap(ringB, 3.95, SHADE, true);
      win(B, u0 + c + .25, (u0 + u1) / 2 - .1, 5.1, 7.45, n, LIT, 1, 2, WHB, .06); win(B, (u0 + u1) / 2 + .1, u1 - c - .25, 5.1, 7.45, n, LIT, 1, 2, WHB, .06); [[ringB[0], ringB[1]], [ringB[2], ringB[3]]].forEach(function (e) { var l = Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]), dx = (e[1][0] - e[0][0]) / l, dy = (e[1][1] - e[0][1]) / l, f = function (t) { return [e[0][0] + dx * t + dy * .04, e[0][1] + dy * t - dx * .04]; }; strip([f(.35), f(l - .35)], 5.1, 7.45, LIT); });
      on(B, u0 + c + .2, u1 - c - .2, 4.15, 4.7, n + .04, GYL); rail(cp[0], cp[1], 8, 8.95, WHB, .45); rail(cp[1], cp[2], 8, 8.95, WHB, .45); rail(cp[2], cp[3], 8, 8.95, WHB, .45); });
    out(B, 32, 41.8, 3.95, 4.9, 0, 1.75, WHB, WHD); on(B, 32.4, 36.6, 4.15, 4.7, 1.78, GYL); on(B, 37, 41.4, 4.15, 4.7, 1.78, GYL); rail(B(32, .1), B(32, 1.7), 4.9, 5.8, WHB, .45); rail(B(32, 1.7), B(41.8, 1.7), 4.9, 5.8, WHB, .45); rail(B(41.8, 1.7), B(41.8, .1), 4.9, 5.8, WHB, .45);
    win(B, 28, 30.4, .85, 3.2, .05, LIT, 4, 4); win(B, 38.4, 40.9, 1, 3.2, .05, LIT, 4, 4); win(B, 42.4, 43.5, 1, 3.2, .05, LIT, 2, 4); on(B, 33.4, 35.6, G, 3.3, .06, WHB); on(B, 33.6, 35.4, 2.45, 3.2, .1, LIT); on(B, 33.6, 34.4, 1.1, 2.3, .1, LITD); on(B, 34.6, 35.4, 1.1, 2.3, .1, LITD);

    /* ================= the red corner house with the porch (south of the front) ================= */
    var QX = 40.2, Q = E(QX), QN = N(Y0), q0 = -30, qz = 10.9;
    strip([[QX, q0], [QX, Y0], [X0, Y0]], G, 10.35, RED); on(Q, q0, Y0, 10.35, 10.7, .06, WHB); on(QN, -QX, -X0, 10.35, 10.7, .06, WHB); on(Q, q0, Y0 + .2, 10.7, 11, .2, DK); on(QN, -QX - .2, -X0, 10.7, 11, .2, DK); lid([[X0, q0], [QX, q0], [QX, Y0], [X0, Y0]], 11, .5, RF2, DK);
    [[Q, q0, Y0], [QN, -QX, -X0]].forEach(function (e) { on(e[0], e[1], e[2], 8.9, 9.2, .07, WHB); on(e[0], e[1], e[2], 5.85, 6.05, .07, WHB); on(e[0], e[1], e[1] + .22, 0, 10.4, .05, WHB); on(e[0], e[2] - .22, e[2], 0, 10.4, .05, WHB); });
    for (i = 0; i < 8; i++) { on(Q, q0 + .22, Y0 - .22, 6.3 + i * .33, 6.33 + i * .33, .015, REDD); on(QN, -QX + .22, -X0 - .22, 6.3 + i * .33, 6.33 + i * .33, .015, REDD); }
    [-28.9, -25.6, -21.7].forEach(function (u) { win(Q, u - .38, u + .38, 6.7, 8.5, .08, LITD, 2, 4, WHB, .2); });
    // porch roof of dark shingles on white posts with flat arches
    var pn = 2.5, ez = 3.75, wz = 5.95, o0 = [QX, q0], o1 = [QX, Y0], o2 = [X0, Y0], e0 = [QX + pn, q0], eN = [QX + pn, Y0 + pn], e2 = [X0, Y0 + pn];
    R.asRoof(function () { quad([[o0, wz], [o1, wz], [eN, ez], [e0, ez]], SHING, [.6, 0, 1]); quad([[o1, wz], [o2, wz], [e2, ez], [eN, ez]], SHING, [0, .6, 1]); }); R.facePoly([[o0, wz], [e0, ez], [o0, ez]], WHB, { toward: [0, -1, 0] });
    cap([o0, e0, eN, e2, o2, o1], ez - .05, SHADE, true); var PE = E(QX + pn), PN = N(Y0 + pn), yN = Y0 + pn; on(PE, q0, yN, ez - .18, ez + .02, .04, WHB); on(PN, -QX - pn, -X0, ez - .18, ez + .02, .04, WHB);
    function bays(f, us) { for (var k = 0; k + 1 < us.length; k++) { var u0 = us[k], u1 = us[k + 1], c = (u0 + u1) / 2, h = (u1 - u0) / 2 - .1, A = arc(c, h, 2.75, .6, 6), k2; on(f, u0, u1, 3.35, ez - .16, -.1, WHB); for (k2 = 0; k2 < 6; k2++) poly(f, [A[k2], A[k2 + 1], [A[k2 + 1][0], Math.min(3.36, A[k2 + 1][1] + .28)], [A[k2][0], Math.min(3.36, A[k2][1] + .28)]], -.1, WHB); } us.forEach(function (u) { var p = f(u, -.15); R.box(p[0], p[1], G, .2, .2, 3.4 - G, 0, WHB); }); }
    bays(PE, [-29.8, -26.9, -23.9, -20.8, yN - .15]); bays(PN, [-QX - pn + .15, -40.1, -X0 - .15]);
    win(Q, -29.2, -28.5, .7, 2.7, .08, LIT, 2, 4, WHB, .18); on(Q, -26.3, -24.7, G, 2.95, .08, WHB); on(Q, -26.05, -25.55, 1, 2.6, .12, LIT); on(Q, -25.45, -24.95, 1, 2.6, .12, LIT); win(Q, -22.4, -21.4, .7, 2.7, .08, LIT, 3, 4, WHB, .18); win(QN, -39.6, -38.7, .7, 2.7, .08, LITD, 2, 2, WHB, .18); on(QN, -37.6, -35.6, G, 2.8, .08, WHB); on(QN, -37.4, -37.1, .7, 2.5, .12, LIT); on(QN, -36.1, -35.8, .7, 2.5, .12, LIT); on(QN, -37, -36.2, .1, 2.4, .12, WHD);

    /* ================= the room wing toward Decatur Boulevard: three floors, one window seen, the rest carried on ================= */
    var RW = [[40.5, -50.4], [106.1, -49.5], [105.6, -44.7], [108.5, -44.7], [108.5, -34.1], [105.6, -34.1], [105.6, -30], [40.2, -30]], we = 9;
    R.walls(K.orient(RW.slice(), true), G, we, WING, 0); [3.05, 6.05].forEach(function (z) { on(N(-30), -105.6, -43, z, z + .1, .04, GY); on(S(-50), 41, 105.6, z, z + .1, .55, GY); });
    (function () { var x0 = 40.2, x1 = 106.6, a0 = -51, a1 = -29.2, h = 2, k = 6, L = BROWN, y = (a0 + a1) / 2; R.asRoof(function () { quad([[[x0, a0], we], [[x1, a0], we], [[x1 - k, y], we + h], [[x0, y], we + h]], L, [0, -.3, 1]); quad([[[x0, a1], we], [[x1, a1], we], [[x1 - k, y], we + h], [[x0, y], we + h]], L, [0, .3, 1]); quad([[[x1, a0], we], [[x1, a1], we], [[x1 - k, y], we + h]], L, [.3, 0, 1]); }); R.facePoly([[[x0, a0], we], [[x0, a1], we], [[x0, y], we + h]], WING, { toward: [-1, 0, 0] }); cap([[x0, a0], [x1, a0], [x1, a1], [x0, a1]], we - .02, SHADE, true);
      strip([[x0, a0], [x1, a0], [x1, a1], [x0, a1]], we - .3, we + .04, DK); cap([[105.6, -44.7], [108.5, -44.7], [108.5, -34.1], [105.6, -34.1]], we, RF1); })();
    [[N(-30), function (k) { return -105 + 4 + k * 3.9; }, .02, 15], [S(-49.9), function (k) { return 44 + k * 3.9; }, .5, 16]].forEach(function (e, s) { for (i = 0; i < e[3]; i++) for (j = 0; j < 3; j++) { var u = e[1](i); on(e[0], u - .95, u + .95, 1.15 + j * 3, 2.45 + j * 3, e[2] + .03, WHB); on(e[0], u - .85, u + .85, 1.25 + j * 3, 2.35 + j * 3, e[2] + .06, (i * 7 + j * 5 + s * 3) % 5 === 1 ? LIT : (i + j) & 1 ? PANE : PANE2); on(e[0], u - .4, u + .4, .55 + j * 3, .95 + j * 3, e[2] + .05, GY); } });

    /* ================= the halls behind: plain white walls with a dark edge, height 12.7 from the south picture ================= */
    var HZ = 12.7, H = [[40.5, -46.6], [40.2, q0], [X0, q0], [X0, Y0], [20, Y0], [20, Y1], [X0, Y1], [X0, y0], [19.7, y0], [19.7, 44.3], [14, 44.3], [14, 40.9], [-55, 40.9], [-54.5, 23.6], [-50.7, 23.1], [-50.7, 18.8], [-46.8, 15], [-43, 15], [-43, 9.2], [-45.8, 9.2], [-45.8, -.9], [-56, -.9], [-55.5, -19.2], [-42, -18.7], [-42, -38.4], [-7.7, -38.4], [-7.7, -44], [35.4, -44], [35.2, -41.8], [37.6, -41.8], [37.6, -46.6]];
    R.walls(K.orient(H.slice(), true), G, HZ, WH, 0); lid(H, HZ, .8, RF1, DK);
    function edge(f, a, b, z, br) { on(f, a, b, z - .28, z, .32, DK); R.asRoof(function () { quad([[f(a, .32), z], [f(b, .32), z], [f(b, -.1), z], [f(a, -.1), z]], DK, [0, 0, 1]); }); on(f, a, b, z - 1.1, z - .93, .12, DK2); if (br) for (var u = a + .5; u < b; u += br) { on(f, u - .09, u + .09, z - .92, z - .28, .2, DK2); } }

    /* ================= the south entrance, in the notch of the outline ================= */
    var SY = -44, SF2 = S(SY);
    // the stepped gable with its round top
    (function () { var c = 5.6, zz = 14.7, A = [], k, hw = 2.75; for (k = 0; k <= 12; k++) { var w = Math.PI * k / 12; A.push([c + hw * Math.cos(w), 14.7 + 1.7 * Math.sin(w)]); } var pts = [[-.4, HZ - .9], [11.4, HZ - .9], [11.4, zz], [c + hw + .6, zz]].concat(A).concat([[c - hw - .6, zz], [-.4, zz]]);
      [[[-.4, HZ - .9], [11.4, HZ - .9], [11.4, zz], [-.4, zz]], [[c - hw, zz]].concat([[c + hw, zz]], A)].forEach(function (e) { poly(SF2, e, .15, WHB); R.facePoly(e.map(function (p) { return [SF2(p[0], -.35), p[1]]; }), WHD, { toward: [0, 1, 0] }); }); for (k = 2; k < pts.length - 1; k++) { var p = pts[k], q = pts[k + 1]; R.asRoof(function () { quad([[SF2(p[0], .35), p[1]], [SF2(q[0], .35), q[1]], [SF2(q[0], -.4), q[1]], [SF2(p[0], -.4), p[1]]], DK, [(p[0] - c) * .2, 0, 1]); }); quad([[SF2(p[0], .35), p[1]], [SF2(q[0], .35), q[1]], [SF2(q[0], .35), q[1] - .3], [SF2(p[0], .35), p[1] - .3]], DK2, [0, -1, 0]); } strip([SF2(11.4, .15), SF2(11.4, -.35)], HZ - .9, zz, WHD); on(SF2, -.4, 11.4, 6.6, HZ, .15, WHB); strip([SF2(11.4, .15), SF2(11.4, 0)], 6.6, HZ, WHD);
      // the year on its gray half round plate, 1.5 times life
      poly(SF2, arc(5.65, 1.66, 13.13, 1.5, 12), .22, GY); band(SF2, arc(5.65, 1.5, 13.13, 1.34, 12), .09, .25, DK); on(SF2, 3.9, 7.4, 12.98, 13.15, .24, DK); word(SF2, '1988', 5.65, 13.28, .82, .16, .27, DK, WEST, { w: 1.9 }); })();
    edge(SF2, 11.4, X0, HZ, 2.75); 
    // the name in red on the gable, both lines one height as in c10, 1.2 times life; a dark star at each end between the lines
    word(SF2, 'ARIZONA', 5.73, 11.12, 1.58, .29, .3, SIGNW, WEST, { w: 7.1 }); word(SF2, 'CHARLIE\'S', 5.73, 9.3, 1.58, .29, .3, SIGNW, WEST, { w: 8.2 }); [1.95, 9.5].forEach(function (u) { star(SF2, u, 11.15, .52, .23, .24, DK2); star(SF2, u, 11.15, .3, .13, .27, GY); });
    // the tall block with two arched windows, the lower block beside it, the walled yard before it
    var tb = [[-7.7, -51.8], [.2, -51.8], [.2, -44], [-7.7, -44]], tz = 13; part(tb, tz, .7, RF2, DK); edge(S(-51.8), -7.7, .5, tz, 2.6); edge(E(.2), -52.1, -44, tz, 2.6); on(W(-7.7), 44, 51.8, tz - .28, tz, .32, DK);
    [-5.1, -2.25].forEach(function (u) { awin(S(-51.8), u, .85, 7.75, 9.85, .05, LITD, WHB, .2, 4); });
    var lb = [[-42, -38.4], [-34.3, -38.4], [-33.8, -43.7], [-30.4, -43.7], [-30.4, -49.5], [-21.2, -54.3], [-7.7, -59.1], [-7.7, -38.4]], lz = 8.9; part(lb, lz, .6, RF3, DK); edge(E(-7.7), -59.1, -51.9, lz, 2.6);
    (function () { var a = [-2.9, -59.6], h = 3.75, yr = [[-7.7, -59.1], a, [-2.9, -51.8]]; strip(yr, G, h, WHB); strip([[-3.2, -51.8], [-3.2, -59.3], [-7.7, -58.8]], .1, h, WHD); R.band([[-7.7, -59.1], a, [-2.9, -51.8]], [[-7.7, -58.8], [-3.2, -59.3], [-3.2, -51.8]], h, h, WHB); cap([[-7.7, -58.8], [-3.2, -59.3], [-3.2, -51.8], [-7.7, -51.8]], .12, CONCD); for (i = 1; i < 8; i++) { on(E(-2.9), -59.6, -51.8, i * .47 - .015, i * .47 + .015, .05, WHD); } })();
    // the porch: gray beam on four brick pillars, doors behind
    var PY = -52.7, PF = S(PY); out(PF, .2, 14.4, 4.65, 6.6, -8.7, 0, GYL, RF2); on(PF, .2, 14.4, 6.35, 6.75, .22, WHD); on(PF, .2, 14.4, 5.85, 6, .1, WHD); on(PF, .2, 14.4, 4.5, 4.75, .18, WHB); cap([[.2, PY - .2], [14.4, PY - .2], [14.4, PY], [.2, PY]], 6.75, WHD);
    word(PF, 'CASINO', 7.35, 4.76, 1.36, .29, .3, SIGNW, WEST, { w: 5.2, gap: .24 });   // red on the porch beam between its two middle pillars, 1.2 times life
    [[.2, .7], [3.4, 4.6], [10.1, 11.4], [13.6, 14.4]].forEach(function (p) { out(PF, p[0], p[1], G, 4.65, -1.2, .12, WH); out(PF, p[0], p[1], 4.65, 6.4, 0, .16, GYL); out(PF, p[0] - .1, p[1] + .1, 6.35, 6.85, 0, .4, WHD); if (p[1] - p[0] > 1) out(PF, p[0] - .1, p[1] + .1, G, .85, -1.3, .22, WHB); });
    var DF = S(-49); on(DF, .2, 14.4, G, 4.65, 0, WHD); [[1.6, 3.4, 2], [4.6, 10.1, 5], [10.9, 12.7, 2]].forEach(function (d) { on(DF, d[0], d[1], 0, 2.55, .06, WHB); var w = (d[1] - d[0]) / d[2]; for (j = 0; j < d[2]; j++) on(DF, d[0] + j * w + .16, d[0] + (j + 1) * w - .1, .35, 2.35, .1, j === 1 || j === 3 ? LIT : PANE); });
    // the lower block east of the entrance: gray fields between white strips toward the entrance, plain elsewhere
    var ew = [[14.4, -60.5], [37.1, -61], [36.6, -49], [35.7, -48], [35.4, -44], [14.4, -44]], ez2 = 9; part(ew, ez2, .6, RF3, DK); var EW = W(14.4); edge(EW, 52.6, 60.8, ez2, 1.95); edge(S(-60.75), 14.2, 37.2, ez2, 0); on(E(36.9), -61, -44, ez2 - .28, ez2, .32, DK);
    [[52.4, 55.3], [56, 59.4]].forEach(function (p) { on(EW, p[0], p[1], .5, 7.1, .03, GYL); on(EW, p[0] + .5, p[1] - .5, 5.4, 6.7, .07, WHB); }); on(EW, 52, 60.5, G, .45, .1, WHB);

    /* ================= the hotel tower ================= */
    var TZ = 28.1, tz2 = 25.9, tx0 = -55, tx1 = 14, ty0 = 23.8, ty1 = 42.2, TS = S(ty0), TN = N(ty1), TE = E(tx1), TT = [[tx0, ty0], [tx1, ty0], [tx1, ty1], [tx0, ty1]];
    R.walls(K.orient(TT.slice(), true), G, TZ, TOWER, 0); lid(TT, TZ, .9, RF2, DK);
    [[TS, tx0, tx1], [TN, -tx1, -tx0], [TE, ty0, ty1], [W(tx0), -ty1, -ty0]].forEach(function (e, k) { on(e[0], e[1] - .3, e[2] + .3, TZ - .35, TZ + .03, .32, DK); if (k !== 0) on(e[0], e[1] - .1, e[2] + .1, tz2 - .2, tz2 + .1, .14, DK2); });
    var FL = [23.1, 20, 16.9, 13.8, 10.7, 7.6, 4.5];
    // room windows: sill at z, 1.6 m wide, the cooling unit under the sill
    function room(f, u, z, n, k) { on(f, u - .85, u + .85, z - .05, z + 1.5, n + .03, DK2); on(f, u - .78, u - .02, z + .02, z + 1.43, n + .06, k % 4 === 1 ? LIT : PANE2); on(f, u + .02, u + .78, z + .02, z + 1.43, n + .06, k % 4 === 1 ? LITD : k % 3 ? PANE : CURT); on(f, u - .4, u + .4, z - .55, z - .2, n + .05, GY); }
    // gray strip with a small gable and an arched top window
    function bay(f, u, hw, z0, floors, k) { var n = .55, zs = 26.2, zp = 27.7; poly(f, [[u - hw, z0], [u + hw, z0], [u + hw, zs], [u, zp], [u - hw, zs]], n, BAY); strip([f(u - hw, 0), f(u - hw, n)], z0, zs, BAY); strip([f(u + hw, n), f(u + hw, 0)], z0, zs, BAY);
      [[u - hw - .25, zs - .15, u, zp + .05], [u, zp + .05, u + hw + .25, zs - .15]].forEach(function (e) { quad([[f(e[0], n + .25), e[1]], [f(e[2], n + .25), e[3]], [f(e[2], n + .25), e[3] - .35], [f(e[0], n + .25), e[1] - .35]], DK, f.o); R.asRoof(function () { quad([[f(e[0], n + .25), e[1]], [f(e[2], n + .25), e[3]], [f(e[2], -.1), e[3]], [f(e[0], -.1), e[1]]], DK, [f.d[0] * (e[0] < u - .1 ? -.4 : .4), f.d[1] * (e[0] < u - .1 ? -.4 : .4), 1]); }); });
      FL.slice(0, floors).forEach(function (z, q) { if (!q) { poly(f, [[u - 1, z - .1], [u + 1, z - .1]].concat(arc(u, 1, z + 1.75, 1, 8)), n + .02, DK); poly(f, arc(u, .85, z + 1.75, .85, 8), n + .04, PANE); } room(f, u, z, n + .02, q * 3 + k); }); }
    // south side: five window columns east of the gabled middle as in the picture, the same west of it assumed; the hall roof hides the lower floors
    [[10.3, 1], [5.4, 0], [.2, 1], [-4.9, 0], [-10, 1], [-31, 1], [-36.1, 0], [-41.2, 1], [-46.4, 0], [-51.3, 1]].forEach(function (c, k) { if (c[1]) bay(TS, c[0], 1.9, k === 9 ? G : HZ - .9, 4, k); else for (j = 0; j < 4; j++) room(TS, c[0], FL[j], 0, j * 5 + k); });
    // the gabled middle, standing 3.8 m out over the hall roof: its front plain
    (function () { var x0 = -28, x1 = -13, y = 20, c = -20.5, zs = 28.6, zp = 31.4, f = S(y), pts = [[x0, HZ - .9], [x1, HZ - .9], [x1, zs], [c, zp], [x0, zs]]; poly(f, pts, 0, BAY); strip([[x1, y], [x1, ty0 + .3]], HZ - .9, zs, BAY); strip([[x0, ty0 + .3], [x0, y]], HZ - .9, zs, BAY); strip([[x1, ty0 + .3], [x1, 34]], TZ - 1, zs, BAY); strip([[x0, 34], [x0, ty0 + .3]], TZ - 1, zs, BAY); R.facePoly([[[x0, 34], TZ - 1], [[x1, 34], TZ - 1], [[x1, 34], zs], [[c, 34], zp], [[x0, 34], zs]], BAY, { toward: [0, 1, 0] });
      R.asRoof(function () { quad([[[x1 + .3, y - .4], zs - .1], [[c, y - .4], zp + .1], [[c, 34.3], zp + .1], [[x1 + .3, 34.3], zs - .1]], SHING, [.35, 0, 1]); quad([[[x0 - .3, y - .4], zs - .1], [[c, y - .4], zp + .1], [[c, 34.3], zp + .1], [[x0 - .3, 34.3], zs - .1]], SHING, [-.35, 0, 1]); });
      [[x0 - .3, zs - .1, c, zp + .1], [c, zp + .1, x1 + .3, zs - .1]].forEach(function (e) { quad([[f(e[0], .4), e[1]], [f(e[2], .4), e[3]], [f(e[2], .4), e[3] - .45], [f(e[0], .4), e[1] - .45]], DK, [0, -1, 0]); }); [-25.4, -20.5, -15.6].forEach(function (u, k) { for (j = 0; j < 4; j++) room(f, u, FL[j], 0, j * 5 + k * 2 + 1); }); })();
    // north side: plain walls with even plain windows, assumed; west end plain
    for (i = 0; i < 14; i++) for (j = 0; j < 7; j++) room(TN, -tx1 + 2.7 + i * 4.9, FL[j], 0, i * 3 + j * 5);
    // east end: plain wall, one gray strip with windows, the lift block over the north corner
    bay(TE, 34.2, 1.9, HZ - .9, 4, 2); on(TE, ty0 + .3, 32, tz2 - .2, tz2 + .1, .16, DK2);
    (function () { var r0 = [[3, 36.6], [tx1 + .15, 36.6], [tx1 + .15, ty1 + .15], [3, ty1 + .15]]; R.walls(r0, TZ - .5, 33.2, TOWER, 0); on(TE, 36.6, ty1 + .15, HZ - .8, TZ, .16, TOWER); on(TE, 36.6, ty1, tz2 - .2, tz2 + .1, .3, DK2); lid(r0, 33.2, .4, RF2, DK); [[S(36.6), 3, tx1 + .15], [TE, 36.6, ty1 + .15], [N(ty1 + .15), -tx1 - .15, -3], [W(3), -ty1 - .15, -36.6]].forEach(function (e) { on(e[0], e[1] - .3, e[2] + .3, 32.85, 33.25, .35, DK); }); })();

    /* ================= the valet gate on the drive: flat roof on white brick pillars, a red booth ================= */
    (function () { var r0 = K.rect(62.75, -.72, 2.7, 10.4, 0), z = 2.45; R.walls(r0, z, 2.72, WHD, 0); var r1 = K.offset(r0, -.12); R.walls(r1, 2.7, 2.95, DK2, 0); cap(r1, 2.95, RF2); cap(r1, 2.7, SHADE, true); cap(r0, z, SHADE, true);
      [-5.5, -1.2, 4.05].forEach(function (y) { [61.75, 63.75].forEach(function (x) { R.box(x, y, G, .8, .8, 3.1 - G, 0, WHB); R.box(x, y, 3.1, .98, .98, .16, 0, DK2, DK); R.box(x, y, G, .96, .96, .4 - G, 0, DK2); }); });
      R.box(62.9, 2.3, G, 2, 1.95, z - G, 0, RED); var bf = E(63.9); on(bf, 1.95, 2.72, 1.2, 2.28, .04, WHB); on(bf, 2.05, 2.62, 1.8, 2.2, .07, PANE2); })();

    /* ================= lamps, palms, roof machines (machines placed by us) ================= */
    [[41.5, -7.3], [42, 5.6], [47, 26]].forEach(function (p) { R.box(p[0], p[1], G, .14, .14, 4.6 - G, 0, DK); R.box(p[0], p[1], G, .4, .4, .5 - G, 0, DK); R.lathe(p[0], p[1], [[.02, 4.6], [.22, 4.75], [.24, 5], [.12, 5.2], [.02, 5.25]], 6, LAMP); });
    function fan(x, y, h, w) { var L1 = R.L.leaf('#4b6236', .4), L2 = R.L.leaf('#3f5430', .35), k; R.lathe(x, y, [[.17, -.2], [.13, h]], 5, P('#5f5142', .02)); R.lathe(x, y, [[.05, h - .45], [w * .45, h - .1], [w * .42, h + .3], [.04, h + .62]], 6, L1);
      for (k = 0; k < 9; k++) { var t = k * .698 + x + y, c = Math.cos(t), q = Math.sin(t), up = k % 3 === 0 ? .75 : k % 3 === 1 ? .2 : -.35, d = w * .34, A = [[x + c * .15, y + q * .15], h + .1], B1 = [[x + c * w * .75 - q * d, y + q * w * .75 + c * d], h + .1 + up * .8], C1 = [[x + c * w * 1.1, y + q * w * 1.1], h + up * .8 - .1], D1 = [[x + c * w * .75 + q * d, y + q * w * .75 - c * d], h + .1 + up * .8]; [1, -1].forEach(function (g) { quad([A, B1, C1, D1], k & 1 ? L1 : L2, [-c * up * g * .8, -q * up * g * .8, g]); }); } }
    [[37.2, -13, 3.5, 1.1], [37.6, -12.2, 2.5, .95], [36.9, -12.1, 2.9, 1], [37, 12, 3.4, 1.1], [37.4, 12.9, 2.9, 1], [36.8, 11.2, 2.2, .95]].forEach(function (p) { fan(p[0], p[1], p[2], p[3]); });
    [[28, -5, 5, 3, TOP - 1], [27, 8, 4, 2.6, TOP - 1], [5, -8, 6, 3, HZ - .8], [-12, 2, 5, 3, HZ - .8], [-28, -12, 6, 3, HZ - .8], [8, -28, 5, 3, HZ - .8], [-22, -30, 4, 2.6, HZ - .8], [-35, 5, 5, 3, HZ - .8], [28, 36, 5, 3, 10.9], [25, -53, 5, 3, 8.4], [-45, 33, 5, 3, TZ - .9], [-4, 32, 4, 3, TZ - .9]].forEach(function (p) { R.box(p[0], p[1], p[4], p[2], p[3], 1.7, 0, UNIT, UNITT); });

    var res = R.finish();
    // three small rings on the middles of the map's own blocks: they go, and no sample point of the far ground lies in them (the third is close: .34 m on each side)
    res.masks = [[-18.7, -12.9, 10.9, 1.3], [58.4, -43.6, 103.5, -29.4], [-34.1, 20, -19.66, 46]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; });
    // none of the map's own trees on the buildings, the walk before the front and the gate
    res.plants = [[[-44, -40], [-36, -45.5], [-32, -51], [-22, -56.5], [-8, -61.5], [16, -63], [39, -63], [40, -52.5], [108, -51.5], [111, -46], [111, -32], [107, -27.5], [46, -27.5], [46, 16], [49, 27], [44, 48], [36, 50], [18, 50], [12, 44.5], [-57, 43], [-57, 22], [-53, 17], [-48, 12], [-48, 1], [-58, 1], [-58, -21], [-44, -21]], [[60, -8], [66, -8], [66, 6.5], [60, 6.5]]];
    return res;
  }
});
})();
