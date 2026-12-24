/* Landmark: Meadows Mall, 4300 Meadows Lane, 89107 (opened 1978, two levels): the four mall entrances with their pale round gables and green reed signs, JCPenney, Curacao, Macy's and the former Sears. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w32-m.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Which part is which store: the mall's own lease plans (2001, 2011) and floor plan (2024), laid on the outline by us, good to about 2 m.
   - Heights and fronts: pictures published 10 November 2024, the cameras fitted by us; the pictures themselves are not kept in the project.
   - The real ground is about 5 m higher at the north-west and south-east entrances than at the other two; our map's land is flat there. Every mall front stands at its pictured height over the ground before it, so the mall's roof steps down along those two sides. The real roof is probably level.
   - Assumed: the walls no picture shows (plain), all roofs, the machines on them, where the roof steps, how deep the gables run back.
   Metres east (x) and north (y) of the point -115.1965, 36.1738; heights from the ground at the fronts. */
(function () {
'use strict';
VDMModels.define('L-meadows-mall', {
  name: 'Meadows Mall',
  category: 'Tourism',
  lng: -115.1964555, lat: 36.1724937,
  clear: 0, rot: 0, drape: false,
  note: 'The four mall entrances, JCPenney, Curacao, Macy\'s and the former Sears after pictures published on 10 November 2024 and the mall\'s own plans, measured by us: the entrances good to about 0.5 m, the stores to about 1 m. ' +
    'Assumed: walls no picture shows, all roofs and the machines on them. The real ground steps between the entrances, ours is flat. Outline is open map data.',
  build: function (K, info) {
    var OX = -4, OY = 145, G = -1.4, i, j;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#8f8470', glass: '#2a2d2c', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, RB = P('#683b2d', .02), RD = P('#552f27', .02), TB = P('#856a4c', .02), CREAM = P('#968a72', .03), CREAMD = P('#7f745f', .02), COPE = P('#6b5346', .01), COPEL = P('#857b6b', .01), STONE = P('#7b6a53', .02), SHADE = P('#4b453d', .01), DARK = P('#232425', .01),
      PANE = P('#27343a', .03), PANE2 = P('#2f3e44', .03), LIT = P('#a3937a', .3, '#ffe6c4'), BAR = P('#8d9194', .02), WHITE = P('#a5a198', .03), LET = P('#45474a', .02), REEDS = [P('#4f7a3a', .04), P('#76934a', .04), P('#3f6635', .04), P('#8d9d58', .04)], REEDB = P('#34502f', .02),
      JP = P('#988d76', .02), JPL = P('#7f7562', .01), JG = P('#66696b', .02), COAL = P('#36383b', .01), COALF = P('#4b4d50', .01), JBR = P('#663b2c', .02), JGL = P('#2f3a44', .05), JGL2 = P('#39454f', .05), REDD = P('#6b2620', .02),
      CU = P('#8e7f6c', .02), CU2 = P('#978774', .02), MAR = P('#5a3230', .01), ROSE = P('#8a6b56', .02), ROSE2 = P('#785846', .02), NICHE = P('#978872', .02), BRST = P('#5f5047', .02), CBASE = P('#776455', .02),
      MB = P('#70574a', .02), MBD = P('#54423a', .01), MCOPE = P('#6f5340', .01), GREENG = P('#2f4540', .05), GREENG2 = P('#3c544d', .05), MBAR = P('#2a302f', .01), BLK = P('#28292b', .01), BLK2 = P('#343638', .01), STAR = P('#8f241f', .05), INK = P('#1f1f20', .01),
      SB = P('#746049', .02), SBD = P('#6d5438', .01), SCOPE = P('#35363a', .01), TERR = P('#6e4032', .02), SG = P('#7d8082', .02), SGD = P('#55585c', .02), ROLL = P('#8b8d8d', .02), SCREEN = P('#6a372c', .02), UNIT = P('#6e6f6a', .01), UNITT = P('#85847c', .01), POLE = P('#3a3c40', .02), BRW = P('#5e362a', .02), SHOP = P('#9a978f', .03), SHOPD = P('#2c2b2b', .01), HEDGE = R.L.leaf('#46543a', .3),
      RF1 = R.L.roof(.325, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0), RF3 = R.L.roof(.32, .785, 0, 0);
    function T(p) { return [p[0] + OX, p[1] + OY]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.d = [dx, dy, 0]; f.o = [dy, -dx, 0]; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, pts, n, L, back) { R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: back ? [-f.o[0], -f.o[1], 0] : f.o }); }
    function quad(pts, L, to) { R.facePoly(pts, L, { toward: to }); }
    function cap(r, z, L, down) { if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    // the top of a part: light edge, inner side of the parapet, flat roof d lower
    function lid(r, z, d, Rf, ed, in_) { var q = K.offset(r, .45); R.asRoof(function () { R.band(r, q, z, z, ed); R.cap(q, [], z - d, Rf); }); R.walls(q.slice().reverse(), z - d, z, in_, 0); }
    // a solid piece standing out of a front, from u a to b, n n0 to n1
    function out(f, a, b, z0, z1, n0, n1, L, Tp) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); cap(r, z1, Tp || L); if (z0 > .5) cap(r, z0, SHADE, true); }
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
    // MEADOWS MALL: thin letters, the M with its bent middle, after m11
    var DECO = { M: [1.02, [[0, 0], [.12, 1]], [[.12, 1], [.24, .8], [.42, .6], [.56, .5]], [[.42, .52], [.6, .66], [.76, .84], [.88, 1]], [[.88, 1], [1, 0]]],
      E: [.66, [[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .5], [.86, .5]]],
      A: [.92, [[0, 0], [.45, 1], [.55, 1], [1, 0]], [[.17, .3], [.83, .3]]],
      D: [.84, [[0, 1], [0, 0], [.4, 0]].concat(aq(.4, .5, .6, .5, -90, 90, 8), [[0, 1]])],
      O: [1, aq(.5, .5, .5, .5, 0, 360, 16)],
      W: [1.34, [[0, 1], [.24, 0], [.29, 0], [.47, 1], [.53, 1], [.71, 0], [.76, 0], [1, 1]]],
      S: [.66, aq(.5, .745, .46, .255, 38, 270, 8).concat(aq(.5, .245, .5, .245, 90, -142, 8))],
      L: [.6, [[0, 1], [0, 0], [1, 0]]] };
    var STORE = { // macy's, curacao and JCPenney in their own letters: small letters one high (JCPenney: capitals one high)
      m: [1.5, [[0, 0], [0, 1]], [[0, .5]].concat(aq(.25, .62, .25, .38, 180, 0, 6), [[.5, 0]]), [[.5, .5]].concat(aq(.75, .62, .25, .38, 180, 0, 6), [[1, 0]])],
      a: [1.02, aq(.5, .5, .5, .5, 0, 360, 14), [[1, 0], [1, 1]]], c: [.8, aq(.585, .5, .585, .5, 45, 315, 11)], y: [.95, [[0, 1], [.52, .02]], [[1, 1], [.4, -.46]]],
      s: [.66, aq(.5, .745, .46, .255, 38, 270, 8).concat(aq(.5, .245, .5, .245, 90, -142, 8))], o: [1, aq(.5, .5, .5, .5, 0, 360, 14)], u: [.86, [[0, 1]].concat(aq(.5, .4, .5, .4, 180, 360, 8), [[1, .5]]), [[1, 0], [1, 1]]], r: [.52, [[0, 0], [0, 1]], [[0, .5]].concat(aq(.85, .5, .85, .5, 180, 95, 5))],
      A: [.84, aq(.5, .66, .46, .34, 150, 0, 7).concat([[1, 0]]), [[1, .56], [.42, .56]].concat(aq(.42, .28, .42, .28, 90, 270, 7), [[.6, 0], [1, .2]])],
      J: [.5, [[1, 1], [1, .27]].concat(aq(.5, .27, .5, .27, 0, -165, 7))], C: [.7, aq(.6, .5, .6, .5, 48, 312, 12)], P: [.68, [[0, 0], [0, 1], [.5, 1]].concat(aq(.5, .72, .5, .28, 90, -90, 7), [[0, .44]])],
      e: [.6, [[0, .37], [1, .37]].concat(aq(.5, .36, .5, .36, 4, 312, 11))], n: [.56, [[0, 0], [0, .72]], [[0, .36]].concat(aq(.5, .44, .5, .28, 180, 0, 7), [[1, 0]])], Y: [.58, [[0, .72], [.52, .02]], [[1, .72], [.38, -.3]]] };
    var SILVER = P('#8d9194', .1), SIGNG = P('#3f4245', .02), PALEW = P('#d6d3c9', .12);

    /* ================= the mall: brick in bands ================= */
    var LOW = [[G, 4.55, RD], [4.55, 7.4, RB], [7.4, 11, TB], [11, 12.65, RD]], UP = [[G, 2.1, RD], [2.1, 3.9, RB], [3.9, 5.68, TB], [5.68, 7.46, RD]];
    // sides: l the bands of the two lower entrances, u of the two upper ones, w the white painted shop wall beside the north-west entrance (its name left off), p plain, a dash left open
    function part(a, code, z, d, Rf, z0) { var k, n = a.length; for (k = 0; k < n; k++) { var c = code.charAt(k), A = T(a[k]), B = T(a[(k + 1) % n]); if (c === 'p') strip([A, B], z0, z, TB); else if (c === 'w') { strip([A, B], G, .9, SHOPD); strip([A, B], .9, 6.95, SHOP); strip([A, B], 6.95, z, SHOPD); } else if (c !== '-') (c === 'l' ? LOW : UP).forEach(function (s) { strip([A, B], s[0], s[1], s[2]); }); } lid(ring(a), z, d, Rf, COPE, CREAMD); }
    part([[-124.4, -209.7], [-117.7, -209.7], [-115.2, -207.3], [-99.8, -207.3], [-82.9, -224.6], [-69.7, -212], [-69.7, -198.5], [-20, -198.7], [45, -137], [127.8, -137], [127.8, -81.9], [119.1, -81.9], [116.7, -84.6], [101.8, -84.6], [96.5, -79], [80.1, -79], [80.1, -86], [63.6, -86], [63.6, -94.9], [19.7, -94.9], [-62, -165], [-124.4, -165]],
      'll-l---pp-ll-lll---pp-', 12.65, .7, RF1, 6.4);
    part([[-125.4, -165], [-62, -165], [19.7, -94.9], [19.7, -86], [6.8, -86], [6.8, -87.2], [-18.8, -87.2], [-31.8, -100.1], [-31.8, -104], [-43.9, -115.5], [-45.3, -113.6], [-50.1, -113.6], [-49.7, -127.5], [-68.9, -127.5], [-77.1, -136.2], [-85.3, -136.2], [-90.2, -130.9], [-125.4, -130.9]],
      '----uuuu-wwuuuuuu-', 7.46, .6, RF2, G);
    part([[-20, -198.7], [21.7, -198.7], [42.5, -179], [54.5, -191], [79.1, -166.5], [92.6, -166.9], [92.6, -168.9], [94.1, -168.9], [101.8, -162.1], [116.7, -162.1], [119.1, -164.5], [127.8, -164.5], [127.8, -137], [45, -137]],
      'uuuuuuuu-uu---', 7.46, .6, RF2, G);

    /* ================= the four entrances ================= */
    // k: heights of a lower (0) or an upper (1) entrance
    function gate(f, up, dep) {
      var W = f.L, c = W / 2, sf = 3.62, zs = up ? 7.6 : 13.7, ap = up ? 10.75 : 16.7, rise = ap - zs, h = c + 1.4, rad = (h * h + rise * rise) / (2 * rise), o = [], q, m = 14, a0 = Math.asin(h / rad), bk = -7, dw = up ? 3.85 : 4, dh = 3.5;
      for (q = 0; q <= m; q++) { var w = a0 - 2 * a0 * q / m; o.push([c + rad * Math.sin(w), ap - rad + rad * Math.cos(w)]); }
      poly(f, [[c - h, sf], [c + h, sf]].concat(o), 0, CREAM);
      poly(f, [[c - h, zs - 1.8], [c + h, zs - 1.8]].concat(o), bk, CREAMD, true);
      R.asRoof(function () { for (q = 0; q < m; q++) { var A = o[q], B = o[q + 1]; quad([[f(A[0], 0), A[1]], [f(B[0], 0), B[1]], [f(B[0], bk), B[1]], [f(A[0], bk), A[1]]], COPEL, [f.d[0] * (A[0] + B[0] - W) * .05, f.d[1] * (A[0] + B[0] - W) * .05, 1]); } });
      strip([f(c - h, bk), f(c - h, 0)], zs - 1.8, zs, CREAMD); strip([f(c + h, 0), f(c + h, bk)], zs - 1.8, zs, CREAMD);
      // the porch cut in under the gable, with its row of glass doors
      strip([f(0, 0), f(.7, 0)], G, sf, CREAM); strip([f(W - .7, 0), f(W, 0)], G, sf, CREAM);
      strip([f(.7, 0), f(c - dw - .2, -dep)], G, sf, STONE); strip([f(c + dw + .2, -dep), f(W - .7, 0)], G, sf, STONE);
      cap(K.orient([f(.7, 0), f(W - .7, 0), f(c + dw + .2, -dep), f(c - dw - .2, -dep)], true), sf, CREAMD, true);
      on(f, c - dw - .2, c + dw + .2, G, sf, -dep, DARK);
      for (q = 0; q < 8; q++) { var x = c - dw + q * dw / 4; on(f, x + .07, x + dw / 4 - .07, .1, 2.25, -dep + .06, q === 2 || q === 5 ? LIT : q & 1 ? PANE : PANE2); on(f, x + .07, x + dw / 4 - .07, 2.45, dh - .1, -dep + .06, q % 3 === 1 ? LIT : PANE2); }
      for (q = 0; q <= 8; q++) on(f, c - dw + q * dw / 4 - .07, c - dw + q * dw / 4 + .07, G, dh, -dep + .1, BAR); on(f, c - dw, c + dw, 2.25, 2.45, -dep + .12, BAR); on(f, c - dw, c + dw, dh - .1, dh, -dep + .12, BAR);
      // the sign: a white beam and shelf with green reeds of falling length
      var b0 = up ? 6.74 : 8.75, b1 = up ? 7.22 : 9.25, s0 = up ? 9.02 : 11.4, tl = up ? 10.8 : 13.35, tr = up ? 9.75 : 11.95, l = c - 3.75, r = c + 3.8;
      out(f, l - .15, r + .15, b0, b1, 0, .75, WHITE);
      poly(f, [[l, b1], [r, b1], [r, tr - .25], [c + .6, tr - .15], [c - .8, tl - .5], [l, tl - .15]], .28, REEDB);
      for (q = 0; q < 34; q++) { var u = l + .08 + q * (r - l - .16) / 33, t = Math.max(0, Math.min(1, (q - 10) / 11)), z = tl + (tr - tl) * t * t * (3 - 2 * t) + (R.rand() - .5) * .3; on(f, u - .075, u + .075, b1, z, q & 1 ? .42 : .55, REEDS[(q * 5 + (q >> 2)) % 4]); }
      on(f, l, r, s0, s0 + .18, .66, WHITE);
      on(f, c - .5, c + .5, b1 + .1, s0 + .65, .7, LET); on(f, c - .38, c + .38, b1 + .22, s0 + .53, .74, REEDB);
      // the name under the beam in two lines, larger than life (1.8 m for about 1.4 below, 1.24 m for .9 above) and the two silver M in the reeds
      if (up) { word(f, 'MEADOWS', c, 5.38, 1.24, .2, .16, SIGNG, DECO); word(f, 'MALL', c, 3.86, 1.24, .2, .16, SIGNG, DECO); }
      else { word(f, 'MEADOWS', c, 6.7, 1.8, .28, .16, SIGNG, DECO); word(f, 'MALL', c, 4.42, 1.8, .28, .16, SIGNG, DECO); }
      var mh = (s0 + .5 - b1) / 2; word(f, 'M', c, b1 + .18, mh * 1.05, .15, .8, SILVER, DECO, { w: .84 }); word(f, 'M', c, b1 + .16 + mh, mh * .95, .13, .8, SILVER, DECO, { w: .66 });
    }
    var SW = F([-115.2, -207.3], [-99.8, -207.3]), NE = F([116.7, -84.6], [101.8, -84.6]), SE = F([101.8, -162.1], [116.7, -162.1]), NW = F([-31.8, -104], [-43.9, -115.5]);
    gate(SW, 0, 5); gate(NE, 0, 3.6); gate(SE, 1, 3.8); gate(NW, 1, 4.2);
    // beside each gable the brick hangs over a pale panel on a low brick foot
    function flank(a, b, u0, u1, z) { var f = F(a, b); if (u1 == null) { u1 = f.L; } if (u0 < 0) u0 += f.L; on(f, u0, u1, .55, z, .08, CREAM); on(f, u0, u1, z, z + .22, .1, SHADE); }
    flank([-117.7, -209.7], [-115.2, -207.3], 0, null, 4.4); flank([-99.8, -207.3], [-82.9, -224.6], 0, 2.6, 4.4);
    flank([119.1, -81.9], [116.7, -84.6], 0, null, 4.4); flank([101.8, -84.6], [96.5, -79], 0, 3.4, 4.4);
    flank([94.1, -168.9], [101.8, -162.1], -4.6, null, 4); flank([116.7, -162.1], [119.1, -164.5], 0, null, 4);
    flank([-31.8, -100.1], [-31.8, -104], 0, null, 4);
    // red doors in the brick west of the south-west entrance, a dark niche east of the south-east one
    var f1 = F([-124.4, -209.7], [-117.7, -209.7]); on(f1, .3, 5.6, G, 2.2, .06, DARK); on(f1, .6, 2.6, G, 2.05, .1, REDD); on(f1, 3.2, 5.2, G, 2.05, .1, REDD);
    var f2 = F([119.1, -164.5], [127.8, -164.5]); on(f2, 2.2, 6.6, G, 2.2, .06, DARK);
    // low brick planters
    var f3 = F([-99.8, -207.3], [-82.9, -224.6]); out(f3, 3.4, 23.4, G, 1.15, .05, 4.2, BRW, HEDGE);

    /* ================= JCPenney: pale panels over red brick, a slanted glass porch on both sides ================= */
    var JZ = 11.65, JR = [[-190, -213.6], [-124.9, -213.6], [-124.4, -209.7], [-125.4, -165], [-125.4, -130.9], [-125.9, -112.1], [-189, -112.1], [-188.5, -143.4], [-195.3, -142.9], [-195.3, -146.3], [-220.9, -146.3], [-220.9, -180.4], [-189, -180.4], [-189, -212.1]];
    for (i = 2; i < JR.length; i++) if (i !== 5) strip([T(JR[i]), T(JR[(i + 1) % JR.length])], i === 2 ? 3 : G, JZ, JP);
    lid(ring(JR), JZ, .7, RF2, COPEL, CREAMD);
    // the south-east corner turns with its brick foot; the wall facing east at the north end has a brick band
    var J = F([-190, -213.6], [-124.9, -213.6]); strip([J(65.1, 0), T([-124.4, -209.7])], 3, JZ, JP); strip([J(64.6, -.6), J(64.6, -5), T([-124.3, -208.6])], G, 3.4, JBR);
    var JE = F([-125.4, -130.9], [-125.9, -112.1]); on(JE, .1, JE.L - .1, 4.2, 9.2, .06, JBR);
    // f: the front, pa to pb the porch, pn its depth, sg: middle of the name board
    function penney(f, pa, pb, pn, sg) {
      var L = f.L, pt = 8.05, pf = 3.5, w = pb - pa, q, u;
      on(f, 0, pa, 3, JZ, 0, JP); on(f, pa, pb, 3, JZ, 0, JG); if (L - pb > .5) on(f, pb, L, 3, JZ, 0, JP);
      on(f, .4, L - .4, G, 3, -.6, JBR); strip([f(0, -5), f(.4, -.6)], G, 3, JBR); cap(K.orient([f(0, 0), f(L, 0), f(L, -.6), f(0, -.6)], true), 3, SHADE, true);
      for (q = 1; q < L / 2.46; q++) { u = L - q * 2.46; if (u > 1) on(f, u - .04, u + .04, u > pa && u < pb ? 8.1 : 3, JZ, .09, u > pa && u < pb ? SGD : JPL); }
      on(f, 0, pa, 3.74, 3.84, .09, JPL); if (L - pb > .5) on(f, pb, L, 3.74, 3.84, .09, JPL);
      // the porch: a slanted roof from the panels down to a dark frame on four legs
      [pa, pb].forEach(function (v, m) { [[0, -1], [.75, 1]].forEach(function (e) { var x = m ? v - e[0] : v + e[0], s = (m ? -1 : 1) * e[1]; R.facePoly([[f(x, 0), pt], [f(x, pn), pf], [f(x, pn), G], [f(x, pn - 1.7), G], [f(x, pn - 1.7), 2.9], [f(x, 0), 5.7]], COAL, { toward: [f.d[0] * s, f.d[1] * s, 0] }); }); });
      for (q = 0; q < 4; q++) { u = pa + q * (w - .75) / 3; on(f, u, u + .75, G, 2.9, pn, COAL); strip([f(u, pn - 1.7), f(u, pn)], G, 2.9, COAL); strip([f(u + .75, pn), f(u + .75, pn - 1.7)], G, 2.9, COAL); }
      on(f, pa, pb, 2.85, pf, pn + .02, COALF);
      function sl(u0, u1, t0, t1, up, Lk) { var z = function (t) { return pt + (pf - pt) * t + up; }; R.asRoof(function () { quad([[f(u0, pn * t0), z(t0)], [f(u1, pn * t0), z(t0)], [f(u1, pn * t1), z(t1)], [f(u0, pn * t1), z(t1)]], Lk, [f.o[0] * .6, f.o[1] * .6, 1]); }); }
      sl(pa, pb, 0, 1, 0, COAL); var gw = (w - 1.7) / 12; for (q = 0; q < 12; q++) { var g0 = pa + .85 + q * gw; sl(g0 + .05, g0 + gw - .05, .13, .5, .06, q % 5 === 1 ? JGL2 : JGL); sl(g0 + .05, g0 + gw - .05, .52, .93, .06, q % 4 === 2 ? JGL : JGL2); }
      [[.8, 4.2], [5.3, 9.2], [11.7, 15.5]].forEach(function (d) { on(f, pa + d[0], pa + d[1], G, 2.9, -.5, DARK); }); [5.1, 11.5].forEach(function (d) { on(f, pa + d - .15, pa + d + .35, G, 2.9, -.44, REDD); }); on(f, pa + 5.8, pa + 8.8, .1, 2.2, -.44, LIT); on(f, pa + 12.4, pa + 15.1, .1, 2.2, -.44, PANE2);
      out(f, sg - 5.2, sg + 5.2, 7.75, 10.45, 0, .15, COAL); word(f, 'JCPenneY', sg, 8.36, 1.82, .29, .32, PALEW, STORE, { w: 9.7, gap: .09 });
    }
    penney(J, 24.2, 41.6, 4.9, 7); out(J, 46, 62, G, .9, .1, 3.4, BRW, HEDGE);
    // on the north side the map's outline shows the porch; its board and its slant are in one picture, seen from the side
    penney(F([-125.9, -112.1], [-189, -112.1]), 44.3, 63, 5.2, 22);

    /* ================= Curacao: pale walls and a tall round arch ================= */
    var CZ = 12.8, CR = [[-118.1, -257.8], [-63.6, -314], [15.4, -235.7], [-2.4, -216.9], [-2.4, -210.2], [-8.2, -210.7], [-8.7, -198.7], [-69.7, -198.5], [-69.7, -212], [-82.9, -224.6]], C = F(CR[0], CR[1]), cm = C.L / 2;
    R.walls(ring(CR), G, CZ, CU, 0); lid(ring(CR), CZ, .7, RF3, MAR, CREAMD);
    [-1, 1].forEach(function (s) { var a = cm + s * 7.7, b = cm + s * 13.5; out(C, Math.min(a, b), Math.max(a, b), G, 13.4, 0, .8, CU2, MAR);
      var e0 = s < 0 ? .2 : cm + 13.6, e1 = s < 0 ? cm - 13.6 : C.L - .2; [2.78, 10.55].forEach(function (z) { on(C, e0, e1, z, z + .14, .06, MAR); on(C, Math.min(a, b), Math.max(a, b), z, z + .14, .86, MAR); }); on(C, e0, e1, CZ - .22, CZ, .07, MAR); });
    var an = 2.6, ab = .9, oA = arc(cm, 6.5, 12.7, 4.1, 12), iA = arc(cm, 4.65, 10.8, 4.1, 12);
    on(C, cm - 6.5, cm - 4.65, G, 10.8, an, CU2); on(C, cm + 4.65, cm + 6.5, G, 10.8, an, CU2);
    for (i = 0; i < 12; i++) poly(C, [oA[i], oA[i + 1], iA[i + 1], iA[i]], an, CU2); [-1, 1].forEach(function (s) { poly(C, [[cm + s * 4.65, 10.8], [cm + s * 6.5, 10.8], [cm + s * 6.5, 12.7]], an, CU2); });
    strip([C(cm - 6.5, 0), C(cm - 6.5, an)], G, 12.7, CU2); strip([C(cm + 6.5, an), C(cm + 6.5, 0)], G, 12.7, CU2);
    strip([C(cm - 4.65, an), C(cm - 4.65, ab)], G, 10.8, ROSE); strip([C(cm + 4.65, ab), C(cm + 4.65, an)], G, 10.8, ROSE);
    R.asRoof(function () { for (i = 0; i < 12; i++) { var A = oA[i], B = oA[i + 1], k = (A[0] + B[0]) / 2 - cm; quad([[C(A[0], an), A[1]], [C(B[0], an), B[1]], [C(B[0], -1.5), B[1]], [C(A[0], -1.5), A[1]]], CU, [C.d[0] * k, C.d[1] * k, (A[1] + B[1]) / 2 - 11.5]); } });
    poly(C, [[cm - 6.5, CZ - 1], [cm + 6.5, CZ - 1]].concat(oA), -1.5, CU, true);
    for (i = 0; i < 12; i++) { var iB = iA[i], iC = iA[i + 1], ik = (iB[0] + iC[0]) / 2 - cm; quad([[C(iB[0], an), iB[1]], [C(iC[0], an), iC[1]], [C(iC[0], ab), iC[1]], [C(iB[0], ab), iB[1]]], CBASE, [-C.d[0] * ik, -C.d[1] * ik, 9.5 - (iB[1] + iC[1]) / 2]); }
    function inner(h, zs, ri, n, L) { poly(C, [[cm - h, 4], [cm + h, 4]].concat(arc(cm, h, zs, ri, 12)), n, L); }
    inner(4.65, 10.8, 4.1, ab, ROSE2); inner(4.05, 10.7, 3.5, ab + .06, ROSE); inner(3.45, 10.5, 3, ab + .12, NICHE); inner(1.75, 10.3, 2.3, ab + .18, ROSE); inner(.7, 10, 1.2, ab + .24, NICHE);
    // the doors under the round white canopy
    on(C, cm - 4.65, cm + 4.65, G, 4, ab + .05, BRST); on(C, cm - 2.9, cm + 2.9, G, 2.45, ab + .1, DARK); for (i = 0; i < 4; i++) on(C, cm - 2.7 + i * 1.38, cm - 1.42 + i * 1.38, .1, 2.3, ab + .15, i === 1 || i === 2 ? LIT : PANE2);
    var cr = [], ca; for (i = 0; i <= 10; i++) { ca = Math.PI * (1 + i / 10); cr.push(C(cm + 4.6 * Math.cos(ca), 1.9 - 2.9 * Math.sin(ca))); }
    strip(cr, 3.65, 5, WHITE); var cc = K.orient(cr.slice(), true); cap(cc, 5, COPEL); cap(cc, 3.65, SHADE, true);
    [-1, 1].forEach(function (s) { var u = cm + s * 5.58; on(C, u - .92, u + .92, G, 1.33, an + .06, CBASE); on(C, u - .92, u + .92, 2.78, 2.9, an + .06, MAR); on(C, u - .92, u + .92, 10.55, 10.67, an + .06, MAR); [-.42, .42].forEach(function (d) { on(C, u + d - .04, u + d + .04, 3.5, 10, an + .06, MAR); }); });
    // the wall sign, about 1.5 times life, between the dark line and the roof edge: white letters with a dark rim, the flower of four petals
    word(C, 'curAcAo', cm + 24.6, 10.84, 1.6, .36, .3, PALEW, STORE, { w: 10, gap: .1, rim: INK });
    (function () { var x = cm + 18.1, z = 10.68, S = 1.98; [['#b98a1e', [[.62, .08], [.02, .5], [.03, .66], [.24, .68]]], ['#b85c22', [[.62, .08], [.2, .6], [.17, .86], [.36, .84], [.56, .5]]], ['#3f8a35', [[.6, .04], [.68, .5], [.98, .88], [1.13, .72], [1.1, .3], [.9, .1]]], ['#a5302a', [[.63, .06], [.42, .55], [.5, .9], [.6, 1.02], [.86, .72], [.9, .48], [.8, .22]]]].forEach(function (p, q) { poly(C, p[1].map(function (e) { return [x + (e[0] - .55) * S, z + e[1] * S]; }), .2 + q * .04, P(p[0], .1)); }); })();

    /* ================= Macy's: orange brown brick, a front of green glass in slanted bars on both sides ================= */
    var MZ = 15.6, MR = [[80.1, -86], [80.1, -63.6], [78.1, -61.2], [78.1, -53.5], [80.1, -51.6], [80.1, -37.2], [78.1, -35.7], [70.4, -35.2], [70.9, -29.5], [69, -27.6], [47.8, -27.6], [45.3, -30], [37.1, -29.5], [34.7, -27.1], [12.1, -27.1], [10.1, -29], [10.1, -35.2], [4.4, -35.2], [2.4, -37.2], [2.4, -50.6], [4.8, -53], [4.8, -60.7], [1.9, -63.6], [1.9, -79], [3.9, -80.4], [6.8, -80.4], [6.8, -86], [19.7, -86], [19.7, -94.9], [63.6, -94.9], [63.6, -86]];
    R.walls(ring(MR), G, MZ, MB, 0); lid(ring(MR), MZ, .8, RF1, MCOPE, MBD);
    // f: the front, a to b the notch, g: the glass wall, d: the way to the sign, sg: middle of the sign, st: the star, slots
    function macys(f, g, a, b, sg, st, slots) {
      var c = g.L / 2, z0 = 6.05, z1 = MZ - .3, q, n = 7, s, zm = z1 - z0;
      on(g, 0, g.L, z0, z1, .06, GREENG); on(g, c, g.L, z0, z1, .08, GREENG2);
      // bars that climb to the middle, cut at the edges of the glass
      for (s = -1; s <= 1; s += 2) for (q = -3; q < 9; q++) { var y0 = z0 + q * 1.22, y1 = y0 + c * 1.15, x0 = 0, x1 = c; if (y0 < z0) { x0 = (z0 - y0) / 1.15; y0 = z0; } if (y1 > z1) { x1 = c - (y1 - z1) / 1.15; y1 = z1; } if (x1 - x0 < .4) continue; var e = function (x) { return c + s * (c - x); }; poly(g, [[e(x0), y0 - (x0 ? 0 : 0)], [e(x1), y1 - .2], [e(x1), y1], [e(x0), y0 + .2]], .16, MBAR); }
      [0, c - .08, g.L - .16].forEach(function (u) { on(g, u, u + .16, z0, z1, .2, MBAR); }); on(g, 0, g.L, z1 - .15, z1, .2, MBAR);
      // black canopy with a sloped metal top, dark glass and doors below
      var A = f(a, .25), B = f(b, .25), D = g(g.L, .1), E = g(0, .1);
      on(f, a, b, 3.75, 5.05, .25, BLK); cap(K.orient([A, B, D, E], true), 3.75, SHADE, true); R.asRoof(function () { quad([[A, 5.05], [B, 5.05], [D, 6.1], [E, 6.1]], BLK2, [f.o[0] * .3, f.o[1] * .3, 1]); });
      on(f, a, b, G, 3.75, -.1, DARK); n = 9; for (q = 0; q < n; q++) { var w = (b - a) / n, d = q > 2 && q < 6; on(f, a + q * w + .07, a + (q + 1) * w - .07, .5, d ? 2.3 : 3.6, -.04, d && q !== 4 ? LIT : q & 1 ? PANE : PANE2); if (d) on(f, a + q * w + .07, a + (q + 1) * w - .07, 2.5, 3.6, -.04, PANE2); }
      // the red star and the black name, 1.35 times life; the small dark star is the name's own apostrophe
      function star(u, z, R1, n, L) { var k; function p(j, r) { return [u - r * Math.sin(j * Math.PI / 5), z + r * Math.cos(j * Math.PI / 5)]; } for (k = 0; k < 10; k += 2) poly(f, [[u, z], p(k - 1, R1 * .42), p(k, R1), p(k + 1, R1 * .42)], n, L); }
      star(sg - 4.75, 13.75, 1.65, .3, STAR); word(f, 'macys', sg + 1.75, 12.88, 1.95, .33, .3, INK, STORE, { w: 8.9, gap: .13 }); star(sg + 4.9, 15.12, .34, .3, INK);
      slots.forEach(function (m) { on(f, m[0], m[1], m[2], m[3], .06, MBD); on(f, m[0] + .35, m[1], m[2], m[3] - .3, .1, SHADE); });
    }
    macys(F([80.1, -79], [80.1, -37.2]), F([78.1, -61.2], [78.1, -53.5]), 15.6, 27.2, 34.65, 30, [[1.3, 3.05, 4, 11.85], [36.1, 37.5, 4, 12.4]]);
    macys(F([2.4, -37.2], [2.4, -63.6]), F([4.8, -53], [4.8, -60.7]), 13.5, 26.1, 6.85, 2.4, [[2.4, 4, 3.4, 11.8]]);

    /* ================= the former Sears: tan brick, gray doors; its store signs are gone, the lease and holiday banners of the pictures are left off ================= */
    // north part, south part and the lower corner; where they meet is assumed
    function store(a, z, z0, L, ed) { for (var k = 0; k < a.length; k++) strip([T(a[k]), T(a[(k + 1) % a.length])], z0[k], z, SB); lid(ring(a), z, .7, L, ed, SBD); }
    store([[127.8, -137], [198.5, -137], [198.2, -80.7], [197, -79.5], [129, -79.5], [127.8, -80.7]], 12.6, [7, G, G, G, G, G], RF2, SCOPE);
    store([[127.8, -166.5], [168, -166.5], [168, -137], [127.8, -137]], 10.3, [G, 7, 7, G], RF1, TERR);
    store([[168, -166.5], [198.7, -166.5], [198.5, -137], [168, -137]], 8.1, [G, G, 7, 7], RF1, TERR);
    var N = F([198.2, -79.5], [127.8, -79.5]), NL = N.L; function nn(a, b, z0, z1, n, L) { on(N, NL - b, NL - a, z0, z1, n, L); } function no(a, b, z0, z1, n0, n1, L, Tp) { out(N, NL - b, NL - a, z0, z1, n0, n1, L, Tp); }
    [7, 13.4, 25, 40, 55].forEach(function (u) { nn(u, u + .1, u < 13 ? .8 : 9, 12.4, .06, SBD); }); nn(1.4, 13.6, G, .8, .05, SBD);
    // the gray portal with its five roller doors
    no(13.8, 15.9, G, 8.85, 0, .9, SG); no(52, 54, G, 8.85, 0, .9, SG); no(15.9, 52, 7.75, 8.85, 0, .9, SG); nn(15.9, 52, 5.5, 7.75, .3, SGD); nn(15.9, 52, 6.55, 6.65, .36, SG); nn(15.9, 52, G, 5.5, .1, DARK);
    [[16.2, 21.4], [24.1, 28.8], [39.7, 42.8], [44.6, 47.4], [48.6, 51.6]].forEach(function (d) { nn(d[0], d[1], G, 5.5, .2, ROLL); for (j = 1; j < 5; j++) nn(d[0], d[1], j * 1.1, j * 1.1 + .05, .25, SG); });
    [[21.5, 23.9], [28.9, 31.2], [36.9, 39.5], [42.9, 44.5], [47.5, 48.5]].forEach(function (d) { no(d[0], d[1], G, 6.1, .1, .75, SGD); }); nn(31.4, 36.7, G, 3.2, .16, PANE); nn(33, 35.2, G, 2.5, .24, BAR); nn(33.2, 35, .1, 2.3, .28, PANE2); nn(31.4, 36.7, 4.4, 5.5, .2, ROLL);
    no(22, 52.6, 4.05, 4.25, .3, 2.4, BLK);
    // the low tan piece with two red doors at the east end
    no(54.2, 68.6, G, 7.65, 0, .7, STONE, COPEL); [[56.5, 60.5], [62.6, 66.6]].forEach(function (d) { nn(d[0], d[1], G, 3.65, .78, REDD); nn(d[0], d[1], 3.65, 4.6, .78, ROLL); });
    // south front: the terracotta canopy over the doors, a second door, two low canopies
    var S = F([127.8, -166.5], [198.7, -166.5]);
    on(S, 0, 40.2, 9.75, 10.3, .06, TERR); on(S, 40.2, S.L, 7.6, 8.1, .06, TERR); nn(0, 70.4, 12.3, 12.62, .1, SCOPE);
    on(S, 5.9, 7.2, G, 3.8, .05, SBD); on(S, 8.3, 17.1, G, 3.8, .06, DARK); for (i = 0; i < 6; i++) on(S, 8.6 + i * 1.2, 9.65 + i * 1.2, .1, 2.4, .12, i & 1 ? PANE : PANE2);
    var ca0 = [[5.7, .02], [5.7, 3.4], [7.1, 4.8], [19.8, 4.8], [21.2, 3.4], [21.2, .02]], cb0 = [[6.9, .02], [6.9, 2.6], [7.9, 3.5], [19, 3.5], [20, 2.6], [20, .02]], sa = ca0.map(function (p) { return S(p[0], p[1]); }), sb = cb0.map(function (p) { return S(p[0], p[1]); });
    strip(sa, 3.9, 4.75, TERR); cap(K.orient(sa.slice(), true), 3.9, SHADE, true); R.asRoof(function () { for (i = 0; i < 5; i++) { var mx = (ca0[i][0] + ca0[i + 1][0]) / 2 - 13.4, my = i === 0 || i === 4 ? 0 : 4; quad([[sa[i], 4.75], [sa[i + 1], 4.75], [sb[i + 1], 5.85], [sb[i], 5.85]], TERR, [mx, -my, 5]); } }); cap(K.orient(sb.slice(), true), 5.85, COPE);
    on(S, 24.3, 33.9, G, 3.6, .06, DARK); out(S, 23.6, 36.6, 3.87, 4.54, 0, 2.2, TERR); for (i = 0; i < 4; i++) on(S, 25 + i * 2.1, 26.8 + i * 2.1, .1, 2.5, .12, i === 1 ? ROLL : PANE);
    out(S, 36.9, 43.2, 3.6, 4.2, 0, 4, TERR); on(S, 38, 42, .8, 3.2, .06, PANE); on(S, 1.3, 2.4, G, 2.3, .06, DARK);

    /* ================= roofs: a few machines and red screens, all placed by us ================= */
    function box(x, y, l, w, a, z0, h, L, Tp) { var p = T([x, y]); R.box(p[0], p[1], z0, l, w, h, a, L, Tp || L); }
    [[-160, -160, 6, 3, 0, JZ], [-150, -160, 4, 2.6, 0, JZ], [-168, -190, 5, 3, 0, JZ], [-205, -163, 4, 3, 0, JZ], [-50, -250, 6, 3, .78, CZ], [-44, -244, 4, 2.6, .78, CZ], [-20, -232, 5, 3, .78, CZ], [35, -62, 6, 3, 0, MZ], [44, -62, 4, 2.6, 0, MZ], [58, -78, 5, 3, 0, MZ], [150, -108, 6, 3, 0, 12.6], [160, -108, 4, 2.6, 0, 12.6], [180, -100, 5, 3, 0, 12.6], [-95, -188, 5, 3, 0, 12.65], [-15, -160, 6, 3, .75, 12.65], [100, -112, 5, 3, 0, 12.65], [-70, -148, 4, 2.6, 0, 7.46], [70, -152, 5, 3, 0, 7.46]].forEach(function (m) { box(m[0], m[1], m[2], m[3], m[4], m[5] - .8, 2, UNIT, UNITT); });
    [[88, -152, 13, 7, 0, 7.46], [-20, -108, 12, 7, .78, 7.46], [-88, -150, 12, 6, 0, 7.46]].forEach(function (m) { var p = T([m[0], m[1]]), r = K.rect(p[0], p[1], m[2], m[3], m[4]), q = K.offset(r, .15); R.walls(r, m[5] - .7, m[5] + .95, SCREEN, 0); R.walls(q.slice().reverse(), m[5] - .7, m[5] + .95, SCREEN, 0); R.band(r, q, m[5] + .95, m[5] + .95, COPE); box(m[0], m[1], m[2] - 5, m[3] - 3.4, m[4], m[5] - .7, 1.4, UNIT, UNITT); });

    /* ================= palms and flagpoles before the entrances ================= */
    [[96.4, -166.8, 8], [104.5, -167.2, 7.9], [113.1, -167.4, 7.6], [122.4, -168.2, 8],
      [122.6, -75.5, 8], [117.6, -74.5, 7.8], [105.6, -73, 7.2], [101, -71.5, 7.4], [97.4, -70, 7],
      [-117, -222.5, 7.4], [-117.4, -231.5, 7.2], [-115, -239.5, 7], [-46.2, -107.2, 7.6], [-51.2, -108, 7.6], [-56, -108.8, 7.6]].forEach(function (p) { var q = T(p); R.palm(q[0], q[1], { h: p[2], y0: -.3 }); });
    [-31, -26.5, -21.5, -12.6, -10.4, 10.2, 12.6, 18.4, 21, 29, 32.4].forEach(function (u, k) { var q = C(cm + u, 3.2 + (k * 7 % 5) * .5); R.palm(q[0], q[1], { h: 10 + (k * 3 % 4) * .7, y0: -.3 }); });
    [[122, -171.5], [127, -171.2], [131.8, -170.8], [-126, -216.6], [-121.4, -217], [-117.2, -217.4], [126, -72.4], [121.4, -71.6]].forEach(function (p, k) { box(p[0], p[1], .2, .2, 0, G, 15 - G, POLE); box(p[0], p[1], 1.3, 1.3, 0, G, .45 - G, CREAMD); });

    var r = R.finish();
    // two small boxes around the middles of the map's own two outlines: the map drops its blocks, and no point of the far ground lies in them
    r.masks = [[[-16.3, -165.4], [-3.4, -165.4], [-3.4, -157.5], [-16.3, -157.5]], [[35.4, -45.5], [47.2, -45.5], [47.2, -32.6], [35.4, -32.6]]].map(ring);
    // the map's own trees keep out of the walls, the porches and the walks before the four entrances
    r.plants = [[[-225, -216], [-122, -219.5], [-104, -240], [-121, -258], [-64, -320], [21, -236], [2, -216], [2, -202], [23, -202], [43, -184], [55, -196], [81, -170], [92, -178], [130, -178], [150, -175], [202, -170], [202, -76], [130, -76], [125, -66], [94, -66], [84, -75], [84, -31], [72, -23], [8, -23], [-2, -35], [-2, -78], [-20, -84], [-26, -98], [-42, -112], [-48, -124], [-68, -124], [-80, -132], [-90, -127], [-122, -127], [-122, -103], [-192, -103], [-192, -139], [-225, -142]]].map(ring);
    return r;
  }
});
})();
