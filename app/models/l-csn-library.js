/* Landmark: the library of the College of Southern Nevada's West Charleston campus (Building I), 6375 West Charleston Boulevard.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w11.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Look, heights and bays: eight photographs of all four sides (Wikimedia Commons 2011; the architect's, the engineer's and the college's own), fitted together to that outline.
   Drawn in a frame turned 28 degrees with the building: u along its street front, w toward the glass front. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-csn-library', {
  name: 'College of Southern Nevada, library (Building I)',
  category: 'Non-Tourism',
  lng: -115.2318, lat: 36.1556,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Heights, windows and bays measured on photographs of all four sides, good to about 1 m. ' +
    'ASSUMED: the flat roofs, how far back the raised yellow top reaches, the low roof behind the glass hall, and the east wing\'s windows where the photograph is too slanting to read. The letter on the glass is left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0d6', material: { stone: '#aca79c', glass: '#1c4244', coat: .35, light: '#ffe6b8' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var YEL = P('#b99e64'), YEL2 = P('#aa9059'), PALE = P('#b3aba0'), PALE2 = P('#a59d92'), GRN = P('#8c8d7f'), GRN2 = P('#7f8073'), FAS = P('#918f86'), FAS2 = P('#7b7a72'), RED = P('#8a4433'), BLUE = P('#2c2c5a'), BLUE2 = P('#232448', .01),
      CAN = P('#8b7f6f'), CAN2 = P('#6f6558', .01), JY = P('#8f7a4c', .01), JP = P('#8c857b', .01), JG = P('#6b6c61', .01), FR = P('#a8b4b2'), BRACE = P('#4d8580', .04), DARK = P('#241f1c', .01), DOOR = P('#5d6a70'), ROOF = R.L.concrete(.01, '#8b8780'), SOFF = P('#a39d90', .08), LAMP = R.L.light('#ffe2ae', .8), RAIL = R.L.mesh('#3a3a66', .5, .25),
      REDS = [P('#914b39'), P('#803f2f'), P('#8e4a37'), P('#854231')];
    function gl(alb, lit) { return R.facade('glass', { H: 60, lit: lit || 0, albedo: alb, coat: .35, light: '#ffe6b8' }); }
    var HALL = [gl('#23585a', .25), gl('#1c484b', .15), gl('#286164', .3)], GL = [gl('#1f3a48'), gl('#26454f')];
    var C = Math.cos(28 * Math.PI / 180), S = Math.sin(28 * Math.PI / 180), mir = false, run = 0, i;
    /* the building is almost the same on both sides of its middle line (u = 55.3): "mir" draws a piece on the other side */
    function g(p) { var u = mir ? 110.6 - p[0] : p[0]; return [u * C - p[1] * S, u * S + p[1] * C]; }
    function T(u, w, z) { if (mir) u = -u; return [u * C - w * S, u * S + w * C, z]; }
    function Q(p, L, d) { R.facePoly(p.map(function (q) { return [g(q), q[2]]; }), L, { toward: T(d[0], d[1], d[2]) }); }
    function wall(a, b, y0, y1, L, v, u) { if (y1 - y0 < .005) return; a = g(a); b = g(b); R.walls(mir ? [b, a] : [a, b], y0, y1, L, v == null ? y0 : v, u || 0, true); }
    function lid(r, y, L, down) { r = r.map(g); if (mir) r.reverse(); R.cap(r, [], y, L, down); }
    function ring(r, y0, y1, L, top) { for (var k = 0; k < r.length; k++) wall(r[k], r[(k + 1) % r.length], y0, y1, L); if (top) lid(r, y1, top); }
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005) wall(f.at(s0, o), f.at(s1, o), y0, y1, L, y0, s0); }
    function pane(f, s0, s1, o, y0, y1, L) { run += 1; wall(f.at(s0, o), f.at(s1, o), y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97)); }
    function side(f, s, o0, o1, y0, y1, L, start) { var a = f.at(s, o0), b = f.at(s, o1); if (start) wall(a, b, y0, y1, L); else wall(b, a, y0, y1, L); }
    function shelf(f, s0, s1, o0, o1, y, L, down) { lid([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], y, L, down); }
    function win(f, a, b, o, y0, y1) { flat(f, a - .07, b + .07, o + .03, y0 - .07, y1 + .07, FR); pane(f, a, b, o + .05, y0, y1, GL[run % 2]); flat(f, (a + b) / 2 - .03, (a + b) / 2 + .03, o + .07, y0, y1, FR); flat(f, a, b, o + .07, y1 - .62, y1 - .56, FR); }
    function joints(f, s0, s1, L, zs) { zs.forEach(function (z) { flat(f, s0, s1, .02, z - .04, z + .04, L); }); }
    /* red sandstone: some of its slabs are lighter or darker than the rest */
    function stone(f, s0, s1, y0, y1, n) { for (var k = 0; k < n; k++) { var w = .5 + R.rand() * .5, h = .8 + R.rand() * .9, s = s0 + .05 + R.rand() * Math.max(0, s1 - s0 - w - .1), y = y0 + .05 + R.rand() * Math.max(0, y1 - y0 - h - .1); flat(f, s, Math.min(s1, s + w), .012 + k * .0004, y, y + h, REDS[k % 4]); } }
    var J = [4.25, 6.05, 9.1, 11, 14], ZY = 17.6, ZR = 17;

    /* ================= the glass hall under its folded roof ================= */
    var ES = [77.3, -26.8], B = [78, -16.2], D = [55.4, -15.7], A = [32.9, -15.2], WS = [33.8, -26.4], PTH = [ES, B, D, A, WS],
      ZB = [9.25, 10.1, 8.35, 9.95, 9.15], ZT = [11.05, 12, 10.3, 11.8, 10.95], ZF = [12.05, 13.8, 11.75, 13.4, 12.3], ZU = ZF.map(function (z) { return z - .5; });
    function off(o) { return PTH.map(function (p, n) { var a = n ? fc(PTH[n - 1], p).n : null, b = n < 4 ? fc(p, PTH[n + 1]).n : null; if (!a) a = b; if (!b) b = a; var k = 1 + a[0] * b[0] + a[1] * b[1]; return [p[0] + o * (a[0] + b[0]) / k, p[1] + o * (a[1] + b[1]) / k]; }); }
    function strip(o0, z0, o1, z1, L, dz) { var a = off(o0), b = off(o1), k; for (k = 0; k < 4; k++) { var n = fc(PTH[k], PTH[k + 1]).n; Q([[a[k][0], a[k][1], z0[k]], [a[k + 1][0], a[k + 1][1], z0[k + 1]], [b[k + 1][0], b[k + 1][1], z1[k + 1]], [b[k][0], b[k][1], z1[k]]], L, dz ? [0, 0, dz] : n); } }
    strip(-1.8, ZB, .7, ZB, SOFF, -1); strip(.7, ZB, .7, ZT, FAS); strip(.7, ZT, .1, ZT, FAS, 1); strip(.1, ZT, .1, ZU, FAS2); strip(.1, ZU, 1.4, ZU, FAS2, -1); strip(1.4, ZU, 1.4, ZF, FAS);
    [0, 4].forEach(function (k) { var a = off(.7)[k], b = off(0)[k], c = off(1.4)[k]; Q([[a[0], a[1], ZB[k]], [b[0], b[1], ZB[k]], [b[0], b[1], ZT[k]], [a[0], a[1], ZT[k]]], FAS, [0, -1, 0]); Q([[c[0], c[1], ZU[k]], [b[0], b[1], ZU[k]], [b[0], b[1], ZF[k]], [c[0], c[1], ZF[k]]], FAS, [0, -1, 0]); });
    var RO = off(1.4), DS = [55.3, -26.6, 10.95], rp = RO.map(function (p, k) { return [p[0], p[1], ZF[k]]; });
    R.asRoof(function () { [[0, 1, 2], [2, 3, 4]].forEach(function (t) { Q([rp[t[0]], rp[t[1]], rp[t[2]]], ROOF, [0, 0, 1]); }); Q([rp[0], rp[2], DS], ROOF, [0, 0, 1]); Q([rp[2], rp[4], DS], ROOF, [0, 0, 1]); lid([[33.8, -26.6], [37, -45], [74, -45], [77.3, -26.6]], 10.4, ROOF); });
    Q([rp[0], DS, [DS[0], DS[1], 10.4], [rp[0][0], rp[0][1], 10.4]], FAS2, [0, -1, 0]); Q([DS, rp[4], [rp[4][0], rp[4][1], 10.4], [DS[0], DS[1], 10.4]], FAS2, [0, -1, 0]);
    var FN = fc(B, A), LN = FN.l;
    function fb(f, k0, k1) { return function (s) { return ZB[k0] + (ZB[k1] - ZB[k0]) * s / f.l + .06; }; }
    function front(s) { var m = LN / 2; return (s < m ? ZB[1] + (ZB[2] - ZB[1]) * s / m : ZB[2] + (ZB[3] - ZB[2]) * (s - m) / m) + .06; }
    /* a run of tall glass with its uneven grid of bars; the wall behind the green cross braces is one sheet */
    function glass(f, s0, s1, n, o, top, z0) { var w = (s1 - s0) / n, k, m, H = [[2.35, 4.75, 7.15], [1.1, 3.55, 5.95, 8.4]];
      for (k = 0; k < n; k++) { var a = s0 + k * w, b = a + w, t = Math.max(top(a), top(b)); pane(f, a, b, o, z0, t, HALL[(k * 2 + run) % 3]); for (m = 0; m < 4; m++) { var h = H[k % 2][m]; if (h && h > z0 + .5 && h < t - .5) flat(f, a, b, o + .05, h - .04, h + .04, FR); } }
      for (k = 0; k <= n; k++) { var s = s0 + k * w; flat(f, s - .045, s + .045, o + .06, z0, top(s), FR); } }
    function brace(f, a, za, b, zb) { var p = f.at(a, .03), q = f.at(b, .03), h = .17; Q([[p[0], p[1], za - h], [q[0], q[1], zb - h], [q[0], q[1], zb + h], [p[0], p[1], za + h]], BRACE, f.n); }
    function pier(f, s0, s1, top) { if (s0 === 0) s0 = -.04; if (s1 === f.l) s1 += .04; flat(f, s0, s1, .04, 0, Math.max(top(s0), top(s1)), FAS); [4.2, 6].forEach(function (z) { flat(f, s0, s1, .055, z - .04, z + .04, JG); }); }
    pier(FN, 0, 1.4, front); pier(FN, LN - 1.4, LN, front);
    [[1.4, 11.9], [LN - 11.9, LN - 1.4]].forEach(function (b) { var m = (b[0] + b[1]) / 2; glass(FN, b[0], b[1], 6, 0, front, .05); brace(FN, b[0], .3, m, 5.9); brace(FN, m, 5.9, b[1], .3); brace(FN, b[0], 6.1, m, 9); brace(FN, m, 9, b[1], 6.1); brace(FN, b[0], 5.95, b[1], 5.95); });
    [[11.9, 13.7], [LN - 13.7, LN - 11.9]].forEach(function (b, k) { flat(FN, b[0], b[1], .06, 0, front(b[k ? 1 : 0]) + .1, RED); stone({ at: function (s, o) { return FN.at(s, o + .07); } }, b[0], b[1], 0, 8.6, 9); side(FN, k ? b[0] : b[1], -1.6, .06, 0, 9.3, RED, !!k); });
    glass(FN, 13.7, 19.75, 4, -1.6, front, .05); glass(FN, LN - 19.75, LN - 13.7, 4, -1.6, front, .05); glass(FN, 20.55, LN - 20.55, 3, -1.6, front, 2.85);
    [[19.75, 20.55], [LN - 20.55, LN - 19.75]].forEach(function (b) { flat(FN, b[0], b[1], -1.5, 0, 8.7, FAS); });
    flat(FN, 20.55, LN - 20.55, -1.55, 0, 2.9, FR); for (i = 0; i < 4; i++) { var ds = 20.75 + i * .93; flat(FN, ds, ds + .78, -1.5, .15, 2.3, GL[0]); } flat(FN, 20.7, LN - 20.7, -1.5, 2.45, 2.75, LAMP);
    var FW = fc(A, WS), FE = fc(ES, B), tw = fb(FW, 3, 4), te = fb(FE, 0, 1);
    pier(FW, 0, 1.4, tw); glass(FW, 1.4, 9.5, 5, 0, tw, .05); pier(FW, 9.5, FW.l, tw); pier(FE, FE.l - 1.4, FE.l, te); glass(FE, 1.5, FE.l - 1.4, 5, 0, te, .05); pier(FE, 0, 1.5, te);

    /* ================= one yellow classroom wing with its open stair: drawn once for the west, once for the east ================= */
    function wing(Y2, sEnd) {
      var Y1 = [25.9, -35], f = fc(Y1, Y2), n = fc([37, -35], Y1), b0 = 1.7, b1 = f.l - sEnd, d = 2.8;
      flat(f, 0, b0, 0, 0, ZY, YEL); flat(f, b1, f.l, 0, 0, ZY, YEL); [[J[0], J[1]], [J[2], J[3]], [J[4], ZY]].forEach(function (z) { flat(f, b0, b1, 0, z[0], z[1], YEL); });
      [[0, J[0], RED], [J[1], J[2], PALE], [J[3], J[4], PALE]].forEach(function (z, q) { flat(f, b0, b1, -d, z[0], z[1], z[2]); side(f, b0, -d, 0, z[0], z[1], YEL2); side(f, b1, -d, 0, z[0], z[1], YEL2, true); if (q) shelf(f, b0, b1, -d, 0, z[0] - .9, YEL2); shelf(f, b0, b1, -d, 0, z[1], YEL2, true);
        var sc = (b1 - b0) / 26, at = q ? [11.5, 18.8, 24.6] : [11.1, 14.2, 16.8, 18.1, 20.5, 23, 24.4]; at.forEach(function (s) { s = b0 + (s - 1.7) * sc; if (q) win(f, s, s + 1.2, -d, z[0] + 1.3, z[0] + 2.95); else win(f, s, s + 1.2, -d, .7, 2.5); }); });
      [[6.7, 8.4], [11.6, 13.3]].forEach(function (z) { win(f, f.l - 5.3, f.l - 4, 0, z[0], z[1]); });
      J.forEach(function (z) { flat(f, 0, b0, .02, z - .04, z + .04, JY); flat(f, b1, f.l, .02, z - .04, z + .04, JY); }); [8.6, 15.4, 22.2].forEach(function (s) { [[J[0], J[1]], [J[2], J[3]], [J[4], ZY]].forEach(function (z) { flat(f, s - .03, s + .03, .02, z[0], z[1], JY); }); });
      flat(n, 0, n.l, 0, 0, ZY, YEL); joints(n, 0, n.l, JY, J); flat(n, n.l - 1.9, n.l - 1.5, .1, 5, 5.2, LAMP);
      /* the leaning pale wall in front of the stair */
      [[29, -1], [29.85, 1]].forEach(function (q) { var u = q[0], e = [q[1], 0, 0], m = q[1] < 0 ? PALE : PALE2; Q([[u, -24.5, 4.25], [u, -35, 4.25], [u, -35, 14], [u, -25.7, 14]], m, e); Q([[u, -24, 0], [u, -33.3, 0], [u, -33.3, 4.25], [u, -24.5, 4.25]], m, e); [4.25, 6.05, 9.1, 11].forEach(function (z) { var w0 = -24 - 1.7 * z / 14, x = u + q[1] * .02; Q([[x, w0, z - .04], [x, -35, z - .04], [x, -35, z + .04], [x, w0, z + .04]], JP, e); }); });
      Q([[29, -24, 0], [29.85, -24, 0], [29.85, -25.7, 14], [29, -25.7, 14]], PALE2, [0, 1, 0]); Q([[29, -25.7, 14], [29.85, -25.7, 14], [29.85, -35, 14], [29, -35, 14]], PALE, [0, 0, 1]); Q([[29, -33.3, 0], [29.85, -33.3, 0], [29.85, -33.3, 4.25], [29, -33.3, 4.25]], PALE2, [0, -1, 0]);
      /* the wall on the stair's other side, the dark blue steel landings, flights and rails */
      wall([33.8, -26.3], [33.8, -35], 0, 13.7, PALE2); wall([34.6, -26.3], [33.8, -26.3], 9, 13.7, PALE); Q([[33.8, -26.3, 13.7], [34.6, -26.3, 13.7], [34.6, -35, 13.7], [33.8, -35, 13.7]], PALE, [0, 0, 1]);
      function slab(w0, w1, z0, z1) { wall([33.8, w0], [29.85, w0], z0, z1, BLUE); lid([[29.85, w1], [33.8, w1], [33.8, w0], [29.85, w0]], z1, BLUE2); lid([[29.85, w1], [33.8, w1], [33.8, w0], [29.85, w0]], z0, BLUE2, true); }
      [[2.4, 2.95], [5.5, 6.05], [8.1, 8.65]].forEach(function (z, q) { slab(-26.4, -28.4, z[0], z[1]); wall([33.8, -26.4], [29.85, -26.4], z[1], z[1] + 1.05, RAIL); var up = [4.6, 7.7, 10][q]; Q([[29.9, -28.4, z[1]], [31.8, -28.4, z[1]], [31.8, -32.6, up], [29.9, -32.6, up]], BLUE, [0, 1, .4]); });
      [[4.2, 4.6], [9.6, 10]].forEach(function (z) { slab(-32.6, -35, z[0], z[1]); }); wall([33.8, -32.6], [29.85, -32.6], 10, 11.05, RAIL); wall([33.4, -34.93], [32, -34.93], 10, 12.2, DOOR);
      wall([33.8, -26.35], [29.85, -26.35], 13.3, 13.9, BLUE); lid([[29.85, -26.75], [33.8, -26.75], [33.8, -26.35], [29.85, -26.35]], 13.9, BLUE); wall([33.77, -27.3], [33.77, -27.7], 10.7, 11.2, LAMP); wall([33.77, -27.3], [33.77, -27.7], 5, 5.5, LAMP);
    }
    var Y2W = [20.7, -72], Y2E = [25.2, -74.1]; wing(Y2W, 9.7); mir = true; wing(Y2E, 6.5); mir = false;

    /* ================= the raised yellow top and the flat roofs ================= */
    ring([[35.5, -60], [74, -60], [74, -45], [35.5, -45]], 10.4, 20.8, YEL, ROOF); (function (f) { [14, 18.2].forEach(function (z) { flat(f, 0, f.l, .02, z - .04, z + .04, JY); }); [9.5, 19, 28.5].forEach(function (s) { flat(f, s - .03, s + .03, .02, 10.4, 20.8, JY); }); })(fc([74, -45], [35.5, -45]));
    wall([37, -45], [37, -35], 10.4, ZY, YEL); wall([73.6, -35], [73.6, -45], 10.4, ZY, YEL);
    R.asRoof(function () { lid([[25.9, -35], [20.7, -72], [24.9, -72], [33, -77], [83.6, -77], [85.4, -74.1], [84.7, -35], [73.6, -35], [73.6, -45], [37, -45], [37, -35]], ZR, ROOF); });
    [[[20.7, -72], [25.9, -35]], [[25.9, -35], [37, -35]], [[73.6, -35], [84.7, -35]], [[84.7, -35], [85.4, -74.1]]].forEach(function (e) { var f = fc(e[1], e[0]); wall(f.at(f.l, -.35), f.at(0, -.35), ZR, ZY, YEL2); shelf(f, 0, f.l, -.35, 0, ZY, CAN); });

    /* ================= the south-west corner: glass tower, red stone, low bronze-coloured canopy ================= */
    (function () {
      var N = [24.9, -72], T0 = [24.5, -81.7], T1 = [33, -81.7], R1 = [40.7, -81.7], W = fc(N, T0), F = fc(T0, T1), G = fc(T1, R1), ZTT = 19, k;
      wall(Y2W, N, 0, ZY, YEL); joints(fc(Y2W, N), 0, 4.2, JY, J);
      ring([N, T0, T1, [33, -72]], 14.5, ZTT, PALE, ROOF); [[W, W.l - .75, W.l], [F, 0, .75]].forEach(function (q) { flat(q[0], q[1], q[2], 0, 0, 14.5, PALE); }); flat(W, 0, .5, 0, 0, 14.5, PALE);
      function grid(f, a, b, n) { [[0, 4.2], [6.05, 9.7], [10.6, 14.5]].forEach(function (z, r) { var w = (b - a) / n, m; for (m = 0; m < n; m++) { var s = a + m * w; pane(f, s, s + w, .02, z[0] + .03, z[1], HALL[(m + r) % 3]); flat(f, s - .04, s + .04, .06, z[0], z[1], FR); [m % 2 ? .24 : .4, m % 2 ? .66 : .82].forEach(function (t) { var h = z[0] + (z[1] - z[0]) * t; flat(f, s, s + w, .05, h - .035, h + .035, FR); }); } }); flat(f, a, b, .03, 9.7, 10.6, GRN); flat(f, a, b, .03, 4.2, 6.05, GRN); }
      grid(W, .5, W.l - .75, 6); grid(F, .75, F.l, 5);
      flat(G, 0, G.l, 0, 0, 17.2, RED); stone(G, 0, G.l, 6.1, 17.1, 46); wall(R1, [40.7, -77], 0, 17.2, RED); R.asRoof(function () { lid([T1, R1, [40.7, -77], [33, -77]], 17.15, ROOF); }); win(G, 5.1, 6.3, 0, 11.7, 13.6); win(G, 5.1, 6.3, 0, 7.1, 8.7); flat(G, 2, 6.6, .02, 0, 3.6, DARK);
      var a = [23, -72], b = [23, -83.3], c = [38.8, -83.3], cw = fc(a, b), cs = fc(b, c); wall(a, b, 4.3, 5.95, CAN); wall(b, c, 4.3, 5.95, CAN); wall(c, [38.8, -81.7], 4.3, 5.95, CAN); lid([a, b, [24.6, -81.7], [24.9, -72]], 5.95, CAN); lid([b, c, [38.8, -81.7], [24.6, -81.7]], 5.95, CAN); lid([a, b, [24.6, -81.7], [24.9, -72]], 4.3, CAN2, true); lid([b, c, [38.8, -81.7], [24.6, -81.7]], 4.3, CAN2, true);
      for (k = 1; k < 16; k++) flat(cw, k * .7, k * .7 + .06, .02, 4.3, 5.95, CAN2); for (k = 1; k < 22; k++) flat(cs, k * .7, k * .7 + .06, .02, 4.3, 5.95, CAN2);
    })();

    /* ================= the leaning grey-green lecture hall ================= */
    wall([40.7, -77], [67.2, -77], 0, 17.3, GRN); joints(fc([40.7, -77], [67.2, -77]), 0, 26.5, JG, [14]);
    (function () {
      var b = [[41.5, -77.2], [43.9, -82.8], [66.1, -82.8], [67.2, -78]], t = [[44, -77.2], [47.9, -83.2], [62.4, -83.2], [66.2, -77.2]], h = 13.1, d = [[-1, -.5, 0], [0, -1, 0], [1, -.5, 0]], k;
      function at(k, z) { return [b[k][0] + (t[k][0] - b[k][0]) * z / h, b[k][1] + (t[k][1] - b[k][1]) * z / h, z]; }
      for (k = 0; k < 3; k++) { Q([at(k, 0), at(k + 1, 0), at(k + 1, h), at(k, h)], k === 1 ? GRN : GRN2, d[k]); [4.25, 6.05].forEach(function (z) { var p = at(k, z), q = at(k + 1, z), n = d[k]; Q([[p[0] + n[0] * .03, p[1] + n[1] * .03, z - .04], [q[0] + n[0] * .03, q[1] + n[1] * .03, z - .04], [q[0] + n[0] * .03, q[1] + n[1] * .03, z + .04], [p[0] + n[0] * .03, p[1] + n[1] * .03, z + .04]], JG, n); }); }
      R.asRoof(function () { lid(t, h, ROOF); });
    })();

    /* ================= the south-east corner: red tower, pale overhang, porch ================= */
    (function () {
      var F = fc([67.2, -81.3], [74.7, -81.3]), E = fc([74.7, -81.3], [74.7, -77.6]), G = fc([74.7, -77.6], [83.6, -77.6]), k;
      ring([[67.2, -81.3], [74.7, -81.3], [74.7, -73], [67.2, -73]], 0, 17.7, RED, ROOF); stone(F, 0, F.l, 0, 17.6, 60); stone(E, 0, E.l, 0, 17.6, 28);
      flat(G, 0, 4.5, 0, 0, 13.6, PALE); joints(G, 0, 4.5, JP, [4.25, 6.05, 9.1, 11, 13.6]);
      ring([[74.7, -77.6], [83.6, -77.6], [83.6, -73.5], [74.7, -73.5]], 13.6, 18.7, PALE, ROOF); lid([[79.2, -77.6], [83.6, -77.6], [83.6, -73.5], [79.2, -73.5]], 13.6, SOFF, true); flat(G, 4.48, 4.54, .02, 13.6, 18.7, JP);
      var s = fc([79.2, -77.6], [79.2, -73.5]); flat(s, 0, s.l, 0, 0, 13.6, PALE2); win(s, 1.2, 2.5, 0, 11.5, 13.2); win(s, 1.2, 2.5, 0, 6.7, 8.4);
      var y = fc([79.2, -74.1], [85.4, -74.1]); flat(y, 0, y.l, 0, 4.25, ZY, YEL); joints(y, 0, y.l, JY, [6.05, 9.1, 11, 14]); flat(y, 0, y.l, 0, 0, 4.25, RED); flat(y, .4, 2.4, .03, 0, 3.2, GL[0]); flat(y, 4.6, 6.2, .03, 0, 4.25, YEL);
      var q = [[79.2, -78.2], [87, -78.2], [87, -74.1], [79.2, -74.1]]; ring(q, 4.2, 5.8, CAN, CAN); lid(q, 4.2, SOFF, true); for (k = 1; k < 11; k++) flat(fc(q[0], q[1]), k * .7, k * .7 + .06, .02, 4.2, 5.8, CAN2);
      [83, 85.9].forEach(function (u) { ring([[u - .4, -77.8], [u + .4, -77.8], [u + .4, -77], [u - .4, -77]], 0, 4.2, RED); }); flat(G, 5.5, 7, -2.5, 4, 4.18, LAMP);
    })();

    var r = R.finish();
    r.masks = [[[34.6, 3.2], [76, 24], [82.4, 9], [90.6, 7.6], [110.4, -25.2], [110.6, -29.6], [102.8, -39.4], [92.8, -44], [77.8, -51.6], [59.2, -62.2], [55.6, -53.4], [52, -54.2], [38.2, -18]]];
    if (/[?&]lmstats=(1|csn-library)/.test(location.search)) console.log('LMSTATS L-csn-library ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
