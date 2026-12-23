/* Landmark: the Engelstad School of Health Sciences (Building K) on the College of Southern Nevada's West Charleston campus, 6375 West Charleston Boulevard.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w11.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Look and heights: two Wikimedia Commons photographs from the north-west (July 2011) and the builder's own two, from the south-east and the west, fitted together to that outline.
   Drawn in plain metres, x east and y north; the south half stands on its own axis (38 degrees), the north wing on another (21.8). Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-csn-engelstad', {
  name: 'College of Southern Nevada, Engelstad School of Health Sciences (Building K)',
  category: 'Non-Tourism',
  lng: -115.2318, lat: 36.1556,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Heights and windows measured on photographs from the north-west, west and south-east, good to about 1 m. ' +
    'ASSUMED: the far (east) side and the back of the north wing, which no photograph shows and which are drawn plain, all flat roofs, and the depth of the raised screens. The name on the wall is left off; only the three large K letters are drawn.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0d6', material: { stone: '#aca79c', glass: '#22333c', coat: .35, light: '#ffe6b8' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var CRE = P('#b7ae9a'), CRE2 = P('#aaa18d'), GRN = P('#858b80'), GRN2 = P('#9b9e90'), LOW = P('#989a89'), PUR = P('#8f858b'), PUR2 = P('#7f757c'), DPU = P('#5a4a56'), DPU2 = P('#4a3c47', .01), RED = P('#8a4433'), PALE = P('#adab9f'), WHITE = P('#b9b8b2'), JC = P('#8d8574', .01), JG = P('#6d7269', .01), JP = P('#726970', .01), JL = P('#7b7d6e', .01),
      LET = P('#26252a', .01), DARK = P('#1f1d1e', .01), FR = P('#8f979a'), SLAT = P('#8f8a78', .01), SOFF = P('#a39d90', .08), ROOF = R.L.concrete(.01, '#8b8780'), LAMP = R.L.light('#ffe2ae', .8),
      REDS = [P('#914b39'), P('#803f2f'), P('#8e4a37'), P('#854231')];
    function gl(alb, lit) { return R.facade('glass', { H: 60, lit: lit || 0, albedo: alb, coat: .35, light: '#ffe6b8' }); }
    var GL = [gl('#1d2b35'), gl('#23343d')], LOB = gl('#27383d', .35), run = 0, k;
    function T(a, x0, y0) { var c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return function (p, q) { return [x0 + p * c - q * s, y0 + p * s + q * c]; }; }
    var S = T(38, 0, 0), W = T(21.8, 64.8, -91.3);
    function Q(p, L, d) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, { toward: d }); }
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function mass(r, y0, y1, L, roof, down) { R.walls(r, y0, y1, L, y0); if (roof) R.asRoof(function () { R.cap(r, [], y1, roof); }); if (down) R.cap(r, [], y0, down, true); }
    function joints(f, s0, s1, L, zs) { zs.forEach(function (z) { flat(f, s0, s1, .02, z - .04, z + .04, L); }); }
    function ups(f, L, y0, y1, ss) { ss.forEach(function (s) { flat(f, s - .03, s + .03, .02, y0, y1, L); }); }
    function win(f, a, b, y0, y1, o) { o = o || 0; flat(f, a - .07, b + .07, o + .03, y0 - .07, y1 + .07, FR); pane(f, a, b, o + .05, y0, y1, GL[run % 2]); }
    function slot(f, a, b, y0, y1) { flat(f, a - .15, b + .15, .03, y0 - .15, y1 + .15, PALE); pane(f, a, b, .05, y0, y1, GL[0]); }
    function stone(f, s0, s1, y0, y1, n) { for (var i = 0; i < n; i++) { var w = .7 + R.rand() * .7, h = .5 + R.rand() * .5, s = s0 + .05 + R.rand() * Math.max(0, s1 - s0 - w - .1), y = y0 + .05 + R.rand() * Math.max(0, y1 - y0 - h - .1); flat(f, s, Math.min(s1, s + w), .012 + i * .0004, y, y + h, REDS[i % 4]); } }
    function slats(f, y0, y1, n) { for (var i = 1; i < n; i++) { var z = y0 + (y1 - y0) * i / n; flat(f, 0, f.l, .02, z - .05, z + .05, SLAT); } }
    function letterK(f, s, z, h) { var w = h * .28, n = f.n; flat(f, s, s + w, .08, z, z + h, LET); [[z + h * .52, z + h], [z + h * .48, z]].forEach(function (v) { var a = f.at(s + w * .9, .085), b = f.at(s + h * .62, .085), c = f.at(s + h * .95, .085), t = v[1] > v[0] ? 1 : -1; Q([[a[0], a[1], v[0] - t * h * .22], [c[0], c[1], v[1]], [b[0], b[1], v[1]], [a[0], a[1], v[0] + t * h * .16]], LET, n); }); }
    function arc(a, c, b, n) { var o = [], i; for (i = 0; i <= n; i++) { var t = i / n, u = 1 - t; o.push([a[0] * u * u + 2 * c[0] * u * t + b[0] * t * t, a[1] * u * u + 2 * c[1] * u * t + b[1] * t * t]); } return o; }

    /* ================= the cream tower with the large K ================= */
    (function () {
      var r = [S(-38.8, -168.3), S(-24, -168.3), S(-24, -133.8), S(-38.8, -133.8)], H = 21.3, J = [4.6, 10.5, 15.4]; mass(r, 0, H, CRE, ROOF);
      var N = fc(r[2], r[3]), F = fc(r[3], r[0]), E = fc(r[0], r[1]);
      joints(N, 0, N.l, JC, J); joints(F, 0, F.l, JC, J); joints(E, 0, E.l, JC, J); ups(N, JC, 0, H, [7.3]);
      letterK(N, N.l - 2.1, 19.1, 1.3); letterK(F, F.l - 2, 18.9, 1.3);
      win(F, 5.7, 11, 15.6, 16.4); win(F, 16.1, 17, 15.4, 16.5); flat(F, 16.1, 17.4, .02, 11, 15.4, PALE); slot(F, 24.8, 25.9, 15.5, 16.6); slot(F, 27.6, 28.8, 15.5, 16.6); slot(F, 29.4, 30.6, 11.1, 11.9);
      var c = [S(-36.5, -164), S(-27.2, -164), S(-27.2, -144.5), S(-36.5, -144.5)]; mass(c, H, 23.9, CRE2, ROOF); for (k = 0; k < 4; k++) slats(fc(c[k], c[(k + 1) % 4]), H, 23.9, 7);
    })();

    /* ================= the low lecture halls: cream behind, grey-green in front, small red block ================= */
    (function () {
      var c = [S(-64.8, -163), S(-42, -163), S(-42, -145.2), S(-64.8, -145.2)], g = [S(-61.8, -174.3), S(-50.3, -174.3), S(-50.3, -168.9), S(-38.4, -168.9), S(-38.4, -139.6), S(-61.8, -139.6)], b = [S(-57.3, -139.6), S(-51, -139.6), S(-51, -133), S(-57.3, -133)];
      mass(c, 0, 12.4, CRE, ROOF); mass(g, 0, 11, LOW, ROOF); mass(b, 0, 5.05, RED, ROOF);
      var C = fc(c[3], c[0]), A = fc(g[0], g[1]), D = fc(g[2], g[3]), N = fc(g[4], g[5]), Y = fc(g[5], g[0]), X = fc(b[2], b[3]);
      [[C, 0, C.l, JC], [A, 0, A.l, JL], [D, 0, D.l, JL], [N, 0, N.l, JL], [fc(g[1], g[2]), 0, 5.4, JL]].forEach(function (q) { joints(q[0], q[1], q[2], q[3], [4.9, 9.65]); }); ups(N, JL, 0, 11, [7.6, 14.6, 22]); ups(A, JL, 0, 11, [9.9]);
      pane(A, 4, 10, .04, 1.4, 1.95, GL[0]); pane(D, 3.7, 10.5, .04, 6.2, 6.7, GL[0]); [[4, 8.7], [10.9, 14.9], [17.1, 21.8]].forEach(function (q) { pane(N, q[0], q[1], .04, 7.15, 7.65, GL[0]); }); pane(N, 19.6, 21, .04, 2.3, 2.7, GL[0]);
      win(C, 5, 8.5, 6.9, 7.5); win(C, 12, 13.6, 6.9, 7.5); win(C, 6.8, 7.4, 1.8, 2.8); flat(C, 15.6, 17.1, .04, 0, 2.2, WHITE); pane(Y, Y.l - 7, Y.l - 2, .04, 6.6, 7.1, GL[0]);
      stone(X, 0, X.l, 0, 4.95, 16); stone(fc(b[3], b[0]), 0, 6.5, 0, 4.95, 14);
      /* the dark purple outside stair on the parking side */
      var q = function (s, t, z) { var p = S(s, t); return [p[0], p[1], z]; }, d = [.62, -.79, 0]; Q([q(-50.2, -169.1, 0), q(-44.4, -169.1, 0), q(-44.4, -169.1, 3.3), q(-50.2, -169.1, 6)], DPU, d); Q([q(-44.4, -169.1, 0), q(-41, -169.1, 0), q(-41, -169.1, 3), q(-44.4, -169.1, 3.3)], DPU, d);
      mass([S(-48.2, -172.2), S(-39.6, -172.2), S(-39.6, -171.9), S(-48.2, -171.9)], 0, 1.2, DPU, DPU); Q([q(-48.2, -172.2, 1.2), q(-39.6, -172.2, 1.2), q(-39.6, -172.2, 3.3), q(-42.6, -172.2, 3.3)], DPU, d); Q([q(-39.6, -172.2, 0), q(-39.6, -169, 0), q(-39.6, -169, 3.3), q(-39.6, -172.2, 3.3)], DPU2, [.79, .62, 0]); Q([q(-42.6, -172.2, 3.3), q(-39.6, -172.2, 3.3), q(-39.6, -169, 3.3), q(-42.6, -169, 3.3)], DPU2, [0, 0, 1]); Q([q(-48.2, -171.9, .3), q(-42.6, -171.9, 3.2), q(-42.6, -169.1, 3.2), q(-48.2, -169.1, .3)], DPU2, [0, 0, 1]);
    })();

    /* ================= the west lobby under the dark purple canopy ================= */
    (function () {
      var g = [S(-50.6, -139.6), S(-38.8, -139.6), S(-38.8, -132.3), S(-50.6, -132.3)], c = [S(-50.9, -139.6), S(-38.8, -139.6), S(-38.8, -133.8), S(-27, -133.8), S(-27, -131.4), S(-50.9, -131.4)], N = fc(g[2], g[3]), X = fc(c[4], c[5]), h;
      R.walls(g, 0, 4.32, LOB, 0); mass(c, 4.32, 6.9, DPU, ROOF, SOFF); joints(X, 0, X.l, DPU2, [5.6]); for (k = 1; k < 13; k++) ups(X, DPU2, 4.32, 6.9, [k * 1.84]);
      for (k = 0; k < 9; k++) flat(N, k * 1.45, k * 1.45 + .1, .05, 0, 4.32, DPU2); for (h = 1; h < 4; h++) flat(N, 0, N.l, .05, h * 1.1 - .03, h * 1.1 + .03, DPU2);
      var w = fc(S(-27, -133.7), S(-38.8, -133.7)); pane(w, .5, w.l, .05, 0, 4.2, LOB); for (k = 0; k < 8; k++) flat(w, .5 + k * 1.6, .6 + k * 1.6, .1, 0, 4.2, FR); flat(w, .5, w.l, .1, 2.4, 2.5, FR); flat(w, 4, 8, .1, 4, 4.15, LAMP);
      var e = [S(-39.4, -131.4), S(-28, -131.4), S(-28, -127), S(-39.4, -127)]; mass(e, 4.2, 5.8, PUR, PUR, SOFF); joints(fc(e[2], e[3]), 0, 11.4, JP, [5]);
      [-38.4, -30].forEach(function (s) { var p = [S(s - .45, -128.4), S(s + .45, -128.4), S(s + .45, -127.4), S(s - .45, -127.4)]; mass(p, 1.2, 5.2, CRE); mass(p, 0, 1.2, RED); });
    })();

    /* ================= the red sandstone wall, curved inward, and the lavender band and glass below it ================= */
    var RC = [64, -98], RS = [59.5, -118.2], ra = arc(RC, [66.85, -108.9], RS, 8), BC = [60.5, -98], BS = [57.5, -117], ba = arc(BC, [65, -107.1], BS, 8), HR = 21.3;
    (function () {
      var r = ra.concat([[62.5, -123.6], [70, -121.5], [71.5, -97], [69.5, -95.8]]); mass(r, 0, HR, RED, ROOF); mass([[69.5, -99], [76, -96], [76.5, -93.6], [69.5, -96.2]], 16, 20, RED, ROOF);
      for (k = 0; k < 8; k++) { var f = fc(ra[k], ra[k + 1]); stone(f, 0, f.l, 11.7, HR - .1, 13); if (k === 1) { win(f, .4, .8, 17, 18); win(f, 1.4, 1.8, 17, 18); } if (k > 2 && k < 7) win(f, .8, 1.5, 12.1, 12.9); }
      var N = fc([69.5, -95.8], RC), E = fc(RS, [62.5, -123.6]); stone(N, 0, N.l, 16, HR - .1, 14); win(N, 3, 4.8, 15.4, 18.3); win(N, 1, 5.4, 11.9, 13.8); stone(E, 0, E.l, 11.7, HR - .1, 14); win(E, 2, 2.8, 14.6, 16);
      var b = [[64.6, -93.7]].concat(ba), top = b.concat([RS]).concat(ra.slice(0, 8).reverse()), g = [[65.4, -94.6]].concat(ba.map(function (p) { return [p[0] + .8, p[1] - .3]; }));
      function skirt(r, y0, y1, L) { R.walls(r, y0, y1, L, y0, 0, true); }
      skirt(b, 8.5, 11.6, PUR); skirt([BS, RS], 5.2, 11.6, PUR2); R.cap(top, [], 11.6, PUR); R.cap(top, [], 8.5, SOFF, true); skirt(b, 5.3, 6.45, PUR); R.cap(top, [], 6.45, PUR2); skirt(g, 6.45, 8.5, LOB); skirt(g, 0, 5.3, LOB); skirt([BS, RS], 0, 5.2, LOB);
      for (k = 0; k < 9; k++) { var q = fc(b[k], b[k + 1]), h = fc(g[k], g[k + 1]), n = k ? 2 : 4, m; joints(q, 0, q.l, JP, [10.1]); for (m = 0; m < n; m++) flat(h, h.l * m / n, h.l * m / n + .1, .05, 0, 8.5, FR); flat(h, 0, h.l, .05, 7.4, 7.5, FR); flat(h, 0, h.l, .05, 2.7, 2.8, FR); flat(q, 0, .05, .02, 8.5, 11.6, JP); }
      /* the north entrance: a small lavender porch on cream piers */
      var a = [60.8, -92.6], c = [57.4, -96.2], d = [60.3, -98.9], e = [63.7, -95.3]; mass([a, c, d, e], 4.1, 5.3, PUR, PUR, SOFF); [[a, .5], [c, -.5]].forEach(function (p) { var x = p[0][0] + p[1] * -.6, y = p[0][1] + p[1] * -.8; mass([[x, y], [x + .5, y - .6], [x + 1.1, y], [x + .6, y + .6]], 0, 4.1, CRE); });
    })();
    /* the red wedge: a fan-shaped hall whose white roof falls toward the west */
    (function () {
      var w = [[64.6, -98.05], [44.6, -101.9], [44.6, -106.7], [43.6, -108.1], [61, -118.7]], z = function (p) { return 5.5 + Math.max(0, p[0] - 44.6) * .155; }, i;
      for (i = 0; i < 4; i++) { var a = w[i], b = w[i + 1], f = fc(a, b); Q([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], z(b)], [a[0], a[1], z(a)]], RED, f.n); stone(f, 0, f.l, 0, 5.4, [44, 8, 2, 34][i]); }
      [[0, 1, 2], [0, 2, 3], [0, 3, 4]].forEach(function (t) { Q(t.map(function (n) { return [w[n][0], w[n][1], z(w[n])]; }), WHITE, [0, 0, 1]); });
    })();

    /* ================= the grey-green north wing with its lavender balconies ================= */
    (function () {
      var H = 16.7, F = fc(W(10, 0), W(0, 0)), G = fc(W(31.8, 0), W(11.5, 0)), E = fc(W(0, 0), W(0, -4)), L = F.l;
      mass([W(0, -22.4), W(39.4, -22.4), W(39.6, 0), W(11.5, 0), W(11.5, -1.6), W(10, -1.6), W(10, 0), W(0, 0)], 3.75, H, GRN, ROOF, SOFF); mass([W(1.4, -5), W(38, -5), W(38, -2.6), W(1.4, -2.6)], 0, 3.75, GL[0]); mass([W(0, -22.4), W(39.4, -22.4), W(39.5, -5), W(0, -5)], 0, 3.75, GRN);
      [W(0, 0), W(10, 0), W(24, 0)].forEach(function (c) { var b = fc(c, W(39.6, 0)), p = [b.at(.1, .1), b.at(.1, 1.1), b.at(1.3, 1.1), b.at(1.3, .1)]; mass(p, 0, 3.75, RED); });
      joints(F, 0, L, JG, [6.2, 11.9, 10.5]); ups(F, JG, 3.75, H, [L - 3.5]); joints(G, 0, G.l, JG, [11.9]); ups(G, JG, 11.9, H, [6, 12, 17.5]); letterK(F, L - 1.9, 14.9, 1.25); flat(E, 0, 4, .02, 3.75, H, GRN2);
      function f(p1, p0, y0, y1, o) { flat(F, L - p1 - (o ? o[0] : 0), L - p0 + (o ? o[1] : 0), .025, y0 - (o ? o[2] : 0), y1 + (o ? o[3] : 0), PALE); pane(F, L - p1, L - p0, .05, y0, y1, GL[run % 2]); }
      f(8.5, 7.7, 12.1, 13, [.8, 0, 0, .4]); f(3.4, 2.6, 12.9, 13.9, [.4, 0, 0, .7]); f(1.75, .95, 11.7, 13.4, [.4, 0, 4.9, 0]); f(1.6, .95, 7.1, 8.2); f(7.4, 4.5, 7, 8.2, [.3, .05, .7, 0]); win(E, 2.4, 3, 11.7, 13.1);
      [[17.7, 19, 12.2, 13.6], [23.6, 24.4, 12.2, 13.1], [28.6, 29.8, 12.2, 13.6]].forEach(function (q) { flat(G, 31.8 - q[1] - .1, 31.8 - q[0] + .5, .025, q[2], q[3] + .6, PALE); pane(G, 31.8 - q[1], 31.8 - q[0], .05, q[2], q[3], GL[1]); });
      var B = [W(31.8, 0), W(31.8, 3.2), W(10.1, 3.2), W(8.4, 0)]; [[4.1, 7], [8.8, 11.7]].forEach(function (z) { R.walls(B, z[0], z[1], PUR, z[0], 0, true); R.cap(B, [], z[1], PUR2); R.cap(B, [], z[0], SOFF, true); joints(fc(B[1], B[2]), 0, 21.7, JP, [z[0] + 1.75]); });
      pane(G, .3, 20, .04, 7.1, 8.8, GL[0]); for (k = 1; k < 7; k++) flat(G, k * 3, k * 3 + .9, .06, 7.1, 8.8, DARK);
      mass([W(31.8, 0), W(37.8, 0), W(37.8, 8.7), W(32.4, 8.7)], 0, H, GRN, ROOF); joints(fc(W(37.8, 8.7), W(32.4, 8.7)), 0, 5.4, JG, [6.2, 11.9]);
      var c = [W(2.6, -12), W(17.5, -12), W(17.5, -3.2), W(2.6, -3.2)]; mass(c, H, 18.9, CRE2, ROOF); for (k = 0; k < 4; k++) slats(fc(c[k], c[(k + 1) % 4]), H, 18.9, 7);
    })();

    /* ================= the red stair tower, the lavender east wing and the link between the two halves ================= */
    (function () {
      var t = [[82.7, -160.3], [87.5, -158.4], [87, -152], [79.5, -152]], e = [[87, -155.2], [101, -149.5], [99.1, -143.7], [88.5, -116.8], [77.9, -121.1], [72, -130], [79, -150]], A = fc(t[0], t[1]), B = fc(t[3], t[0]), C = fc(e[0], e[1]), D = fc(e[2], e[3]);
      mass(t, 0, 20.3, RED, ROOF); stone(A, 0, A.l, 0, 20.2, 60); stone(B, 0, B.l, 0, 20.2, 50); win(B, 6.4, 7.4, 15.2, 16.6); win(B, 6.6, 8, 11.2, 12); win(B, 6.4, 7.2, 8, 9.4);
      mass(e, 0, 19.2, PUR, ROOF); [[15.1, 15.9], [10.5, 11.3], [5.9, 6.7], [1.4, 2.2]].forEach(function (z) { pane(C, .6, C.l - 1, .04, z[0], z[1], GL[0]); pane(D, 2, D.l - 2, .04, z[0], z[1], GL[1]); });
      mass([[66, -122], [72, -130.2], [78.4, -121], [79.8, -114.9], [80.7, -109.1], [70, -113.5], [66, -112]], 0, 16.5, GRN, ROOF);
    })();

    var r = R.finish();
    r.masks = [[[58.6, -175.8], [68, -168.2], [81, -152.4], [83.4, -160.6], [89.2, -158.4], [101.4, -149.6], [99.4, -143.4], [88.8, -116.4], [80.4, -114.8], [81, -109.4], [110, -97.7], [102.2, -76.6], [96.8, -68.8], [91.4, -70.8], [92.8, -76.6], [72.6, -84.4], [64.4, -91.2], [63.4, -96], [44.2, -101.6], [44.2, -106.8], [43.2, -108.2], [57, -117], [49, -128.6], [41, -134.4], [36.5, -139.9], [36.9, -148], [37.9, -154.3], [49.3, -168.6]]];
    if (/[?&]lmstats=(1|csn-engelstad)/.test(location.search)) console.log('LMSTATS L-csn-engelstad ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
