/* Landmark: the Pass casino and the Atwell Suites hotel beside it, Water Street, Henderson, 89015. Not a project: no dot, no card.
   The casino is closed for renovation since the end of July 2026, so it stands dark: no lit window, no lit sign, the screen off.
   The hotel has another owner, who said he goes on running it: a few rooms and the ground floor on Water Street are softly lit.
   Sources, every figure and its error: models/notes-zip-w31-p.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Everything seen comes from ONE newspaper picture of 28 March 2025, measured with a camera fitted to it: the north corner of
     the casino with its fin, and the hotel's side toward the casino. Places to about 1 m, heights to about 0.5 m at the casino
     and 1.2 m at the hotel.
   - Assumed, and plain: the top of the fin (out of the picture), all of the casino behind its corner, the hotel's two other
     sides and the far half of the seen one, every roof box.
   Heights below are the map's own; the ground is about -3.5. */
(function () {
'use strict';
VDMModels.define('L-pass-henderson', {
  name: 'The Pass and Atwell Suites',
  category: 'Tourism',
  lng: -114.982978, lat: 36.032131,
  clear: 0, rot: 0,
  note: 'The Pass casino, closed for renovation since the end of July 2026 and shown dark, and the Atwell Suites hotel, after one newspaper picture of 28 March 2025 measured by us. ' +
    'Assumed and plain: the top of the blue fin, the casino behind its corner, the hotel sides no picture shows. Outline is open map data.',
  build: function (K, info) {
    var X0 = 20, Y0 = 70, G = -99, i, j;
    var R = K.begin(info, { color: '#d9d8d4', material: { stone: '#98958f', glass: '#2b3436', coat: .2, light: '#98958f' } });
    var P = R.L.paint, WHITE = P('#9b9894', .02), WHITE2 = P('#8f8c89', .02), GRAY = P('#7f7e80', .02), BLUE = P('#1f2c46', .02), RIB = P('#192338', .01), DKBL = P('#1c273f', .02), UNDER = P('#3b4b5f', .02), LET = P('#a9a7a3', .02), SCREEN = P('#15171a', .01), RIM = P('#5b5d60', .01), DARK = P('#191c1f', .01),
      RUST = P('#74412f', .02), RUST2 = P('#6d3d2d', .02), JOINT = P('#603627', .01), PALE = P('#928b85', .02), PALE2 = P('#847d78', .01), COAL = P('#343338', .02), VENT = P('#1b1c1f', .01), PANE = P('#3f4d59', .03), CURT = P('#6f8580', .03), LIT = R.L.light('#ffd29a', .34), SHOP = R.L.light('#ffcf90', .36), NAME = R.L.light('#fff0dc', .5), STEEL = P('#232428', .01), UNIT = P('#7f807d', .02), ROOF = R.L.roof(.325, .87, 0, 0), ROOF2 = R.L.roof(.36, .87, 0, 1);
    function Z(z) { return z === G ? -1 : z + 3.5; }
    function T(p) { return [p[0] - X0, p[1] - Y0]; }
    function ring(a) { return K.orient(a.map(T), true); }
    function at(a, d, s) { return [a[0] + d[0] * s, a[1] + d[1] * s]; }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; f.rot = Math.atan2(dy, dx); return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, Z(z0), Z(z1), L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { if (a > b) { var t = a; a = b; b = t; } strip([f(a, n), f(b, n)], z0, z1, L); }
    function wall(r, z0, z1, L) { R.walls(r, Z(z0), Z(z1), L, 0); }
    function flat(r, z, L) { K.triangulate(r, []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, Z(z)]; }), L, { toward: [0, 0, 1] }); }); }); }
    function rect(f, a, b, n0, n1) { return K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true); }
    // a solid piece on a front, from u a to b, n n0 to n1; u: also closed below; k: also closed behind
    function out(f, a, b, z0, z1, n0, n1, L, u, k) { if (a > b) { var t = a; a = b; b = t; } on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); flat(rect(f, a, b, n0, n1), z1, L); if (u) R.cap(rect(f, a, b, n0, n1), [], Z(z0), L, true); if (k) strip([f(b, n0), f(a, n0)], z0, z1, L); }
    function bar(f, a, na, za, b, nb, zb, w, L) { var p = f(a, na), q = f(b, nb); R.member([p[0], p[1], Z(za)], [q[0], q[1], Z(zb)], w, w, L); }
    // the inner side of a parapet, so that it shows from behind and above: roof at zr, wall top at zt
    function para(r, zr, zt, L) { var k; for (k = 0; k < r.length; k++) { var a = r[k], b = r[(k + 1) % r.length], f = F([a[0] + X0, a[1] + Y0], [b[0] + X0, b[1] + Y0]); strip([f(f.L, -.3), f(0, -.3)], zr - .1, zt, L); flat(rect(f, 0, f.L, -.3, 0), zt, L); } }

    /* ---------------- the casino: one low white house on its whole outline, its north corner cut off slanting */
    var N = [4.8, 122.9], SE = [49.2, 69], W = [-63.6, 62.7], C = 2.48;
    function dir(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
    var de = dir(N, SE), dw = dir(N, W), CE = at(N, de, C), CW = at(N, dw, C), TOP = 2.7, RF = 2.1;
    var H = ring([CE, CW, W, [-40, 34.3], [-14.9, 55.5], [0, 54], [6.3, 46.3], [25.6, 62.2], [32.3, 54.5], SE]);
    wall(H, G, TOP, WHITE); flat(H, RF, ROOF); para(H, RF, TOP, WHITE2);
    [[-8, 100, 4, 3], [-24, 84, 5, 3], [-6, 80, 4, 4], [12, 88, 4, 3], [28, 78, 4, 3], [-40, 60, 5, 3], [-18, 66, 3, 3], [8, 66, 4, 3]].forEach(function (u) { var p = T(u); R.box(p[0], p[1], Z(RF), u[2], u[3], 1.6, .87, UNIT); });
    // three fronts of the corner: the slanting middle (m: u from its left end), Water Street to the left (e) and the north-west side to the right (w).
    // S(e|w)(v, n): v meters from the slanting middle, whichever side
    var m = F(CE, CW), M = m.L, fe = F(SE, CE), fw = F(CW, W), LE = fe.L;
    function side(k) { var f = k ? fw : fe, g = function (v, n) { return f(k ? v : LE - v, n); }; g.f = f; g.k = k; g.u = function (v) { return k ? v : LE - v; }; return g; }
    var ES = side(0), WS = side(1), both = [ES, WS];
    function sOn(s, a, b, z0, z1, n, L) { on(s.f, s.u(a), s.u(b), z0, z1, n, L); }
    function sOut(s, a, b, z0, z1, n0, n1, L, u, k) { out(s.f, s.u(a), s.u(b), z0, z1, n0, n1, L, u, k); }

    // the corner block, first step
    var Z1 = 6.15, Z2 = 4.77, Z3 = 3.4, q = Math.sqrt(.5), B1 = K.orient([ES(.66, 0), m(0, 0), m(M, 0), WS(.6, 0), WS(.6, -2.6), ES(.66, -2.6)], true);
    wall(B1, 1.9, Z1, WHITE); flat(B1, Z1, WHITE2);
    // the steps down on both sides, seen on Water Street; on the other side the same is seen only to the second step
    both.forEach(function (s) { var a = s.k ? .6 : .66; sOut(s, a, 2.31, TOP - .6, Z2, -.5, 0, WHITE, 0, 1); sOut(s, 2.31, 3.84, TOP - .6, Z3, -.5, 0, WHITE, 0, 1);
      // dark blue lines along every step
      sOn(s, 0, a, Z1 - .1, Z1, .04, BLUE); sOn(s, a - .09, a, Z2, Z1, .04, BLUE); sOn(s, a, 2.31, Z2 - .1, Z2, .04, BLUE); sOn(s, 2.22, 2.31, Z3, Z2, .04, BLUE); sOn(s, 2.31, 3.84, Z3 - .1, Z3, .04, BLUE); sOn(s, 3.75, 3.84, TOP, Z3, .04, BLUE); sOn(s, 3.84, (s.k ? fw.L : LE), TOP - .12, TOP, .04, BLUE);
      // the lower, grayer field with its own blue line, stepping down the same way
      [[0, .63, 3.42], [.63, 2.21, 2.49], [2.21, 3.8, 1.55]].forEach(function (t, k, l) { sOn(s, t[0], t[1], .3, t[2], .05, GRAY); sOn(s, t[0], t[1], t[2] - .1, t[2], .08, BLUE); sOn(s, t[1] - .09, t[1], l[k + 1] ? l[k + 1][2] - .1 : .3, t[2], .08, BLUE); });
      // three rails, one inside the other, from the block out and down to the step
      [[3.4, 5.68], [2.94, 5.39], [2.62, 5.1]].forEach(function (t) { bar(s, a, -.12, t[1], t[0] + .06, -.12, t[1], .13, BLUE); bar(s, t[0], -.12, t[1], t[0], -.12, Z3, .13, BLUE); });
      // the two low rails along the roof edge, on small posts
      var end = (s.k ? fw.L : LE) - .2, n = Math.round(end / 9), k; [3.28, 2.97].forEach(function (z) { bar(s, 3.84, -.12, z, end, -.12, z, .1, BLUE); }); for (k = 1; k <= n; k++) bar(s, 3.84 + (end - 3.84) * k / n, -.12, TOP, 3.84 + (end - 3.84) * k / n, -.12, 3.33, .1, BLUE); });
    on(m, 0, M, .3, 3.42, .05, GRAY); on(m, 0, M, 3.32, 3.42, .08, BLUE); on(m, 0, .61, Z1 - .1, Z1, .04, BLUE); on(m, 2.86, M, Z1 - .1, Z1, .04, BLUE);

    // the white pylon and the blue fin with its ribs; seen up to 8.8, the top is assumed
    var PT = 9.75, FT = 9.95;
    out(m, .61, 2.86, Z1, PT, -1.3, .02, WHITE, 0, 1); [[.61, .69], [2.78, 2.86]].forEach(function (t) { on(m, t[0], t[1], Z1, PT, .05, BLUE); });
    out(m, 1.12, 2.4, 1.6, FT, -.9, .4, BLUE, 1, 1); for (i = 1; i < 9; i++) on(m, 1.12 + .142 * i - .018, 1.12 + .142 * i + .018, 1.62, FT - .04, .415, RIB);
    // tall narrow frames on both sides of the pylon, open to the sky
    [[.31, 8.84, 0], [.02, 9.15, 0]].forEach(function (t) { [t[0], M - t[0]].forEach(function (u, k) { bar(m, u, -.06, Z1, u, -.06, t[1], .11, BLUE); bar(m, u, -.06, t[1] - .05, k ? 2.86 : .61, -.06, t[1] - .05, .11, BLUE); }); });
    both.forEach(function (s) { bar(s, .33, -.1, Z1, .33, -.1, 9.46, .16, BLUE); var a = s(.33, -.1), b = m(s.k ? 2.86 : .61, -.2); R.member([a[0], a[1], Z(9.4)], [b[0], b[1], Z(9.4)], .11, .11, BLUE); });
    // PASS, one letter under the other, round as in the picture, unlit
    // one even band along a line of points, its corners joined
    function band(f, l, t, n, L) { l = l.filter(function (p, i) { return !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > .01; }); var e = [], k, N = l.length - 1; for (k = 0; k <= N; k++) { var p = l[Math.max(0, k - 1)], q = l[k], r = l[Math.min(N, k + 1)], a = k ? dir(p, q) : dir(q, r), b = k < N ? dir(q, r) : a, x = -a[1] - b[1], y = a[0] + b[0], h = Math.hypot(x, y) || 1, w = t / 2 / Math.max(.5, (-a[1] * x + a[0] * y) / h); e.push([[q[0] + x / h * w, q[1] + y / h * w], [q[0] - x / h * w, q[1] - y / h * w]]); }
      for (k = 0; k < N; k++) R.facePoly([e[k][0], e[k][1], e[k + 1][1], e[k + 1][0]].map(function (p) { return [f(p[0], n), Z(p[1])]; }), L, { toward: f.o }); }
    function arc(cx, cy, rx, ry, a0, a1, n) { var o = [], k, a; for (k = 0; k <= n; k++) { a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return o; }
    var ROUND = { P: [[[.13, 0], [.13, .91]], [[.13, .91], [.5, .91]].concat(arc(.5, .665, .37, .245, 90, -90, 8), [[.13, .42]])], a: [[[.13, 0], [.13, .56]].concat(arc(.5, .56, .37, .35, 180, 0, 10), [[.87, 0]]), [[.13, .4], [.87, .4]]],
      S: [arc(.52, .7, .35, .21, 40, 270, 10).concat(arc(.48, .29, .37, .2, 90, -140, 10))] };
    [['P', 7.44], ['a', 5.87], ['S', 4.27], ['S', 2.67]].forEach(function (t) { ROUND[t[0]].forEach(function (l, k) { band(m, l.map(function (p) { return [1.45 + p[0] * .64, t[1] + p[1] * .92]; }), .165, .45 + .01 * k, LET); }); });

    // the canopy round the corner: the switched-off screen above, the dark blue sign band below, no words
    (function () { var n = 1.15, v = 6, c = 1.6, a = ES(v, 0), b = ES(v, n), e = WS(v, n), g = WS(v, 0), l = m(-.026, c), r = m(M + .026, c), path = [g, e, r, l, b, a];
      // from left to right as seen from the street
      path = [a, b, l, r, e, g]; strip(path, -.8, -.2, DKBL); strip(path, -.2, .6, SCREEN); flat(K.orient(path.slice(), true), .6, WHITE2); R.cap(K.orient(path.slice(), true), [], Z(-.8), WHITE2, true);
      var f = function (p, q2) { return F([p[0] + X0, p[1] + Y0], [q2[0] + X0, q2[1] + Y0]); }; for (var k = 0; k < 5; k++) { var h = f(path[k], path[k + 1]); on(h, 0, h.L, .54, .62, .03, RIM); on(h, 0, h.L, -.24, -.16, .03, RIM); } })();
    // under it the wall is dark blue-gray, with the dark doors in the slanting middle and three blank frames
    on(m, 0, M, G, -.8, .03, UNDER); on(m, .4, 3.05, G, -1.27, .06, DARK); on(m, 1.69, 1.76, G, -1.27, .09, RIM); both.forEach(function (s) { sOn(s, 0, 6, G, -.8, .03, UNDER); });
    [.17, .98, 1.79].forEach(function (v) { sOn(WS, v, v + .56, -1.86, -1.18, .06, DARK); });
    // the low blue line seen at the far end of the Water Street front
    sOn(ES, 40, LE, -2.75, -2.62, .04, BLUE);

    /* ---------------- the hotel: six floors, a rust red corner toward Water Street, pale gray behind it */
    var A = [50.2, 66.6], SW = [6.3, 30], SS = [16.9, 17], E = [60.8, 53.6], hn = dir(E, A), IN = .4, A1 = at(A, hn, -IN), SW1 = at(SW, dir(SS, SW), -IN), HT = 18.8, HR = 17.9, FLOOR = 2.98;
    var HB = ring([A1, SW1, SS, E]), nw = F(A1, SW1), st = F(E, A1), se = F(SS, E), sw = F(SW1, SS);
    wall(HB, G, HT, PALE); flat(HB, HR, ROOF2); para(HB, HR, HT, PALE2);
    on(st, 0, st.L, .4, HT, .03, RUST2); on(nw, 0, 5.28, G, HT, .03, RUST); on(st, 0, st.L, HT - .1, HT, .06, COAL); on(nw, 0, 5.28, HT - .1, HT, .06, COAL); on(nw, 15.97, nw.L, HT - .08, HT, .04, PALE2);
    // the raised name block
    out(nw, 5.28, 15.97, G, HT + .6, -.7, 1.3, RUST, 0, 1); on(nw, 5.28, 15.97, HT + .52, HT + .6, 1.33, COAL);
    [15.83, 13.32, 10.33, 7.31, 4.3].forEach(function (z) { on(nw, 0, 5.28, z, z + .05, .05, JOINT); on(nw, 5.28, 15.97, z, z + .05, 1.32, JOINT); on(nw, 15.97, nw.L, z, z + .05, .03, PALE2); }); on(nw, 10.86, 10.91, G, HT + .5, 1.32, JOINT);
    // a dark strip two floors high with a window and a vent on every floor; g: which end of the strip the window stands at
    var turn = 0;
    function room(f, a, g, n, low) { var w = 2.27, o = g ? .58 : .15, k, z; [[10.35, 15.88], [4.4, 9.54], [1.37, 3.57]].forEach(function (t, s) { if (s < 2 || low) on(f, a, a + w, t[0], t[1], n, COAL); });
      for (k = 0; k < (low ? 5 : 4); k++) { z = 15.24 - FLOOR * k; turn++; on(f, a + o, a + o + 1.54, z - 1.4, z, n + .03, turn % 6 === 2 ? LIT : turn % 4 === 1 ? CURT : PANE); on(f, a + o, a + o + 1.54, z - 1.9, z - 1.4, n + .03, VENT); } }
    [[2.08, 1, .07], [6.4, 0, 1.36], [12.57, 1, 1.36], [16.79, 0, .05]].forEach(function (t) { room(nw, t[0], t[1], t[2], 1); });
    // from here on no picture: the same strips, plain, on the seen side's far half and on the side toward the ice hall
    [23.5, 27.7, 33.9, 38.1, 44.3, 48.5].forEach(function (a, k) { room(nw, a, k % 2 ? 0 : 1, .05, 1); });
    [4, 8.2, 14.4, 18.6, 24.8, 29, 35.2, 39.4, 45.6, 49.8].forEach(function (a, k) { room(se, a, k % 2 ? 0 : 1, .05, 1); });
    [15.83, 13.32, 10.33, 7.31, 4.3].forEach(function (z) { on(se, 0, se.L, z, z + .05, .03, PALE2); on(sw, 0, sw.L, z, z + .05, .03, PALE2); });
    // the hotel's name in white on the red block and on the hanging sign, after the one picture (28 March 2025), softly lit
    (function () {
      function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), Z(q[1])]; }), L, { toward: f.o }); }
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
    var SANS = { A: [.92, [[0, 0], [.45, 1], [.55, 1], [1, 0]], [[.17, .3], [.83, .3]]],
      T: [.74, [[0, 1], [1, 1]], [[.5, 0], [.5, 1]]],
      W: [1.34, [[0, 1], [.24, 0], [.29, 0], [.47, 1], [.53, 1], [.71, 0], [.76, 0], [1, 1]]],
      E: [.66, [[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .5], [.86, .5]]],
      L: [.6, [[0, 1], [0, 0], [1, 0]]],
      S: [.66, aq(.5, .745, .46, .255, 38, 270, 8).concat(aq(.5, .245, .5, .245, 90, -142, 8))],
      U: [.8, [[0, 1]].concat(aq(.5, .4, .5, .4, 180, 360, 9), [[1, 1]])],
      I: [0, [[.5, 0], [.5, 1]]],
      N: [.82, [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[.02, .97], [.98, .03]]],
      H: [.8, [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .5], [1, .5]]],
      G: [.92, aq(.5, .5, .5, .5, 48, 338, 12).concat([[1, .46], [.6, .46]])],
      O: [1, aq(.5, .5, .5, .5, 0, 360, 16)] };
      var SIGNW = P('#d6d2c8', .45, '#fff0dc');
      // 1.5 and 1.3 times life, inside the block's 10.7 m
      word(nw, 'ATWELL SUITES', 10.62, 17.5, 1, .2, 1.42, SIGNW, SANS, { w: 9.9 }); word(nw, 'AN IHG HOTEL', 10.62, 16.42, .62, .13, 1.42, SIGNW, SANS, { w: 5.5, gap: .2 });
      // the hanging sign: one letter under the other on the side toward the casino, the only side the picture shows; 1.3 times life
      var ub = st.L - 15.7, p0 = st(0, 0), p1 = st(1, 0), hs = function (u, n) { return st(ub + n, 1.4 - u); }; hs.o = [p1[0] - p0[0], p1[1] - p0[1], 0];
      'ATWELL SUITES'.split('').forEach(function (c, q) { if (c !== ' ') word(hs, c, .525, 13.7 - q * .7 + (q > 6 ? .25 : 0), .58, .11, .05, SIGNW, SANS); });
    })();
    // the Water Street front: a dark steel ledge over the windows of every floor, seen from its narrow end only; the windows under them are assumed
    (function () { var v = function (x) { return st.L - x; }, k, z; [5, 8.6, 12.2].forEach(function (a, n) { room(st, v(a + 2.27), n % 2, .06, 1); });
      for (k = 0; k < 5; k++) { z = 15.28 - FLOOR * k; out(st, v(15.2), v(4.2), z, z + .16, .03, .5, STEEL, 1); } on(st, v(4.32), v(4.2), 1.4, 15.4, .5, STEEL); strip([st(v(4.2), .5), st(v(4.2), .38)], 1.4, 15.4, STEEL); strip([st(v(4.32), .38), st(v(4.32), .5)], 1.4, 15.4, STEEL);
      // the hanging sign, read from both ways along the street
      var a = v(15.95), b = v(15.7); out(st, a, b, 5.4, 14.55, .35, 1.4, COAL, 1, 1); [13.6, 10.2, 6.1].forEach(function (z) { out(st, a + .07, b - .07, z, z + .14, .03, .35, STEEL, 1); });
      // the ground floor: glass in black frames (the wine bar is inside), softly lit
      on(st, .4, st.L - .4, G, .4, .04, STEEL); for (k = 0; k < 10; k++) { var c = .6 + k * 1.565; on(st, c, c + 1.42, -3.1, -.75, .07, k % 3 === 1 ? PANE : SHOP); on(st, c, c + 1.42, -.6, .2, .07, PANE); } })();
    [[42, 52, 4, 3], [32, 44, 5, 3], [23, 36, 4, 3], [15, 27.5, 3, 3]].forEach(function (u) { var p = T(u); R.box(p[0], p[1], Z(HR), u[2], u[3], 1.5, .69, UNIT); });

    var res = R.finish();
    // pinholes: each holds the middle of one of the map's own blocks and no sample point of the far ground
    res.masks = [[-19.6, 69.6, -5.4, 82.6], [26.7, 66.5, 40.9, 79.5], [34.5, 43.6, 47.5, 53.8], [11.2, 24.1, 25.5, 37.1]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(T); });
    res.plants = [K.offset(H, -1.5), K.offset(HB, -1.5)];
    return res;
  }
});
})();
