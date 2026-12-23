/* Landmark: Orleans Arena and the car parks of The Orleans hotel, west of the Strip. The hotel itself is l-orleans.js.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w7.md (2026-12-23).
   - Outlines: OpenStreetMap by way of OpenFreeMap.
   - Look and heights: Wikimedia Commons photographs: the arena's east side (28 December 2019) fitted to its outline, and two views from the air (2014).
   Drawn in plain metres, x east and y north, 0,0 at the hotel's map point.
   Every loop here has a fixed number of turns; the sign letters are drawn shapes, no text is measured. */
(function () {
'use strict';
VDMModels.define('L-orleans-arena', {
  name: 'Orleans Arena',
  category: 'Non-Tourism',
  lng: -115.2016, lat: 36.1030,
  clear: 3, rot: 0,
  note: 'Outlines: OpenStreetMap (read through OpenFreeMap 2026-12-23). Look: a Wikimedia Commons photograph of the east side (28 December 2019) and two views from the air (2014). Heights measured on them: arena 26 m, west car park 13 m. ' +
    'ASSUMED: the arena\'s other three sides, the glass entry and the covered walk to the hotel, the height of the low east car park.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#cdb9a4', glass: '#26323a', coat: .3, light: '#ffe2ae' } });
    function P(h, k) { return R.L.paint(h, k == null ? .03 : k); }
    var WALL = P('#cbb5a0'), WALL2 = P('#bfa892'), JNT = P('#a08c79'), CORN = P('#d9d0c2'), PANEL = P('#d5c1ad'), SHUT = P('#5d8080'), SHUT2 = P('#466565'), SLATE = P('#5f5e65'), GREEN = P('#1f8a4c'), MAR = P('#6e2433'), DARK = P('#2a2b2c', .01), CONC = P('#b9b0a2'), CONC2 = P('#9d9589'), LAMP = P('#4b4038'), ROOF = R.L.concrete(.01, '#7d7a74'), ROOF2 = R.L.concrete(.01, '#908b81'), DECK = R.L.concrete(.01, '#5e5c59'), LINE = P('#d3d0c8'), MESH = R.L.mesh('#3c4a4a', .6, .3), HEAD = P('#dcdcd6');
    var GL = R.facade('glass', { H: 60, lit: .12, albedo: '#2f4a68', coat: .4, light: '#ffe2ae' }), SHOP = R.facade('glass', { H: 60, lit: .5, albedo: '#2a3331', coat: .3, light: '#ffe2ae' }), i;
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L || GL, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function poly(f, pts, o, L) { R.facePoly(pts.map(function (p) { return [f.at(p[0], o), p[1]]; }), L, { toward: f.n }); }
    function arc(c, y, rx, ry, n, a0, a1) { var o = []; a0 = a0 || 0; a1 = a1 == null ? Math.PI : a1; for (var q = 0; q <= n; q++) { var a = a0 + (a1 - a0) * q / n; o.push([c + rx * Math.cos(a), y + ry * Math.sin(a)]); } return o; }
    function ribbon(f, pts, t, o, L) { for (var n = 0; n < pts.length - 1; n++) { var A = pts[n], B = pts[n + 1], h = Math.hypot(B[0] - A[0], B[1] - A[1]), u = (B[0] - A[0]) / h * t / 2, v = (B[1] - A[1]) / h * t / 2; poly(f, [[A[0] - u - v, A[1] - v + u], [B[0] + u - v, B[1] + v + u], [B[0] + u + v, B[1] + v - u], [A[0] - u + v, A[1] - v - u]], o, L); } }

    /* ================= the arena ================= */
    var AR = [[-6.4, 259.1], [-6.4, 387.9], [-92.3, 387.9], [-92.3, 381.6], [-102.4, 381.6], [-115.9, 259.4]], H = 25.2, T = 26.1;
    R.walls(AR, 0, H, WALL, 0); R.walls(AR.slice().reverse(), H - 1, T, CORN, 0); R.asRoof(function () { R.cap(AR, [], H - .8, ROOF); });
    var FE = fc(AR[0], AR[1]), FS = fc(AR[5], AR[0]), FN = fc(AR[1], AR[2]), FW = fc(AR[4], AR[5]), FC = fc(AR[2], AR[3]), FD = fc(AR[3], AR[4]);
    /* the stepped cornice, the band at 7 to 10 m and the joints of the stone base */
    function dress(f, a, b) { bar(f, a, b, 0, .5, 24.4, 25.1, CORN, true); bar(f, a, b, 0, 1, 25.1, T, CORN, true); flat(f, a, b, .06, 9.3, 9.75, CORN); flat(f, a, b, .06, 6.9, 7.25, CORN); [1.3, 2.7, 4.1, 5.5].forEach(function (y) { flat(f, a, b, .02, y, y + .09, JNT); }); }
    [FE, FS, FN, FW, FC, FD].forEach(function (f) { dress(f, 0, f.l); });
    function post(f, s, w) { bar(f, s - w / 2, s + w / 2, 0, .7, 0, 24.2, WALL); bar(f, s - w / 2 - .2, s + w / 2 + .2, 0, 1.2, 24.2, 25.1, CORN, true); bar(f, s - w / 2 - .4, s + w / 2 + .4, 0, 1.6, 25.1, T + .1, CORN, true); flat(f, s - w / 2, s + w / 2, .74, 21.4, 21.7, CORN); flat(f, s - w / 2 + .7, s + w / 2 - .7, .74, 22, 23.9, PANEL); flat(f, s - w / 2, s + w / 2, .74, 9.3, 9.75, CORN); poly(f, arc(s, 8.45, .85, .85, 12, 0, 6), .75, SHUT); [1.3, 2.7, 4.1, 5.5].forEach(function (y) { flat(f, s - w / 2, s + w / 2, .72, y, y + .09, JNT); }); }
    // --- the east side: five arched windows with shutters, six piers, the balcony, the sign; 0 = the middle of the wall
    (function () { var c = FE.l / 2, p = 11.87, q, s;
      for (q = 0; q < 6; q++) post(FE, c + (q - 2.5) * p, 3.4);
      for (q = 0; q < 5; q++) { s = c + (q - 2) * p; flat(FE, s - 2.75, s + 2.75, .1, 10.4, 17.4, SHUT2); poly(FE, arc(s, 17.4, 2.75, 1.75, 10), .1, SHUT2); pane(FE, s - 2.35, s + 2.35, .16, 10.7, 17.3); poly(FE, arc(s, 17.3, 2.35, 1.4, 10), .16, GL); [-.8, .8].forEach(function (u) { flat(FE, s + u - .05, s + u + .05, .19, 10.7, 18.6, CORN); }); [12.9, 15.1, 17.3].forEach(function (y) { flat(FE, s - 2.35, s + 2.35, .19, y, y + .1, CORN); });
        [[-4.2, -2.75], [2.75, 4.2]].forEach(function (u) { bar(FE, s + u[0], s + u[1], 0, .25, 9.95, 17.9, SHUT); flat(FE, s + u[0] + .2, s + u[1] - .2, .27, 10.3, 13.6, SHUT2); flat(FE, s + u[0] + .2, s + u[1] - .2, .27, 14, 17.5, SHUT2); }); flat(FE, s - 3.9, s + 3.9, .05, 21.5, 23.7, PANEL); [-3.3, 3.3].forEach(function (u) { poly(FE, arc(s + u, 19.7, .5, .5, 10, 0, 6), .08, SHUT); }); }
      for (q = 0; q < 6; q++) { s = c + (q - 2.5) * p; bar(FE, s - .4, s + .4, .7, 1.35, 15.7, 17.3, DARK, true); }
      bar(FE, c - 19.6, c + 15.9, 0, 3, 6.8, 11.2, WALL, true, ROOF2); bar(FE, c - 19.8, c + 16.1, 0, 3.25, 10.6, 11.2, CORN, true); bar(FE, c - 19.8, c + 16.1, 0, 3.2, 6.8, 7.15, CORN, true); [-17.8, -6.4, 5.6, 14].forEach(function (u) { poly(FE, arc(c + u, 8.9, .85, .85, 12, 0, 6), 3.05, SHUT); }); [[-15.8, -8.4], [-4.4, 3.6], [7.6, 12.4]].forEach(function (u) { flat(FE, c + u[0], c + u[1], 3.04, 7.8, 10, PANEL); });
      flat(FE, c - 12, c + 14, .04, .1, 3.4, WALL2); [[4, 7], [8.2, 11.2]].forEach(function (u) { flat(FE, c + u[0], c + u[1], .08, .1, 3.1, LINE); });
      // the green handwritten word and the maroon ARENA (traced from the photograph, metres from the middle of the wall)
      [[[-13.71, 24.62], [-15.25, 23.58], [-16.4, 21.5], [-16.79, 19.5], [-16.02, 18.67], [-14.86, 19.69], [-13.55, 21.58], [-12.94, 23.45], [-13.25, 24.64], [-14.4, 24.14], [-15.32, 22.94]], [[-11.78, 23.05], [-12.86, 20.29]], [[-12.63, 21.34], [-11.7, 22.35], [-10.94, 22.68]], [[-10.09, 24.48], [-11.17, 20.78], [-10.63, 20.1], [-9.86, 20.67]], [[-10.01, 20.82], [-8.93, 21.83], [-8.78, 22.46], [-9.39, 22.34], [-10.01, 21.28], [-9.86, 20.25], [-8.93, 20.24]],
        [[-6.55, 22.33], [-7.47, 22.2], [-8.32, 21.04], [-8.16, 20.2], [-7.24, 20.97], [-6.55, 22.24], [-6.78, 20.53]], [[-5.31, 22.3], [-5.93, 20.32]], [[-5.78, 21.14], [-4.85, 22.07], [-4.39, 21.92], [-4.77, 20.52]], [[-2.7, 22.61], [-3.62, 22.11], [-3.24, 21.41], [-4.08, 20.46]], [[-3.24, 21.41], [-.85, 21.56], [.08, 21.07], [-1.08, 19.78]]].forEach(function (l, n) { ribbon(FE, l.map(function (t) { return [c + t[0], t[1]]; }), n ? .5 : .75, 1.75, GREEN); });
      var A5 = [['p', [[0, 0], [.27, 0], [.62, 1], [.36, 1]]], ['p', [[.71, 0], [.98, 0], [.62, 1], [.36, 1]]], ['r', .2, .2, .78, .4]], LET = { A: A5, R: [['r', .05, 0, .3, 1], ['r', .3, .8, .7, 1], ['r', .3, .4, .7, .58], ['r', .6, .45, .85, .92], ['p', [[.42, .42], [.66, .42], [.92, 0], [.64, 0]]]], E: [['r', .05, 0, .3, 1], ['r', .3, 0, .8, .2], ['r', .3, .4, .74, .6], ['r', .3, .8, .8, 1]], N: [['r', .05, 0, .29, 1], ['r', .66, 0, .9, 1], ['p', [[.29, 1], [.05, 1], [.66, 0], [.9, 0]]]] };
      ['A', 'R', 'E', 'N', 'A'].forEach(function (ch, n) { LET[ch].forEach(function (t) { var x = c + 1.5 + n * 2.62; if (t[0] === 'r') flat(FE, x + t[1] * 2.6, x + t[3] * 2.6, 1.72, 20.2 + t[2] * 2.6, 20.2 + t[4] * 2.6, MAR); else poly(FE, t[1].map(function (g) { return [x + g[0] * 2.6, 20.2 + g[1] * 2.6]; }), 1.72, MAR); }); });
      // both ends: a frame for a poster (its picture left off) and a pavilion with a slate roof
      [-1, 1].forEach(function (m) { var a = c + m * 36.6; flat(FE, a - 4.3, a + 4.3, .08, 12.2, 17.2, DARK); flat(FE, a - 4, a + 4, .1, 12.5, 16.9, P('#4a5a62')); flat(FE, a - 4.4, a + 4.4, .05, 21.5, 23.7, PANEL);
        var s0 = m < 0 ? .6 : c + 42, s1 = m < 0 ? c - 42 : FE.l - .6; bar(FE, s0, s1, 0, 1.4, 0, 19.4, WALL); bar(FE, s0 - .3, s1 + .3, 0, 2, 19.4, 20.2, CORN, true); flat(FE, s0, s1, 1.44, 9.3, 9.75, CORN); [s0 + 4.2, s1 - 7.6].forEach(function (u) { flat(FE, u, u + 3.4, 1.46, 10.6, 17.6, SHUT2); pane(FE, u + .4, u + 3, 1.5, 11, 17.2); });
        R.asRoof(function () { var r = [FE.at(s0 - .2, 1.9), FE.at(s1 + .2, 1.9), FE.at(s1 + .2, -4), FE.at(s0 - .2, -4)], t = [FE.at(s0 + 1.4, .3), FE.at(s1 - 1.4, .3), FE.at(s1 - 1.4, -3), FE.at(s0 + 1.4, -3)]; R.band(r, t, 20.2, 27, SLATE); R.cap(t, [], 27, ROOF); R.walls(t, 27, 27.9, MESH, 0); }); }); })();
    // --- the other sides: the same piers, plain between them (assumed)
    [[FS, 9], [FN, 7], [FW, 9]].forEach(function (q) { for (var n = 0; n <= q[1]; n++) { var s = 2 + (q[0].l - 4) * n / q[1]; if (q[0] === FS && s > 34 && s < 76) continue; post(q[0], s, 3); } for (n = 0; n < q[1]; n++) { s = 2 + (q[0].l - 4) * (n + .5) / q[1]; flat(q[0], s - 3, s + 3, .05, 11, 20.6, PANEL); } });
    [[-24, 330, 5, 4], [-60, 300, 6, 4], [-60, 345, 6, 4], [-84, 372, 5, 3]].forEach(function (q) { R.box(q[0], q[1], H - .8, q[2], q[3], 1.8, 0, CONC2); });
    // the entry between the arena and the covered walk to the hotel
    (function () { var r = [[-78.5, 239.3], [-43.6, 239.3], [-43.6, 259.4], [-78.5, 259.4]], f = fc(r[1], r[2]), g = fc(r[0], r[1]), q; R.walls(r, 0, 10.4, WALL, 0); R.asRoof(function () { R.cap(r, [], 10, ROOF2); }); [f, g].forEach(function (e) { bar(e, 0, e.l, 0, .6, 9.6, 10.6, CORN, true); }); for (q = 0; q < 4; q++) { pane(f, 1.4 + q * 4.5, 5.2 + q * 4.5, .06, .3, 7.6, SHOP); if (q !== 1) pane(g, 2 + q * 8.6, 8 + q * 8.6, .06, .3, 7.6, SHOP); }
      var w = [[-66, 48.4], [-52.4, 48.4], [-52.4, 239.3], [-66, 239.3]], h = fc(w[1], w[2]); R.walls(w, 0, 6.6, WALL, 0); R.asRoof(function () { R.cap(w, [], 6.4, ROOF2); }); bar(h, 0, h.l, 0, .35, 6, 6.8, CORN, true); for (q = 0; q < 21; q++) flat(h, 3 + q * 9, 7.4 + q * 9, .04, .6, 4.6, q % 3 ? PANEL : DARK); })();

    /* ================= the west car park: four levels, open sides, cars and lamps on top ================= */
    (function () { var W = [[-193.5, 48.2], [-140.4, 48.2], [-66.2, 48.2], [-66.2, 219.4], [-193.5, 219.4]], fs = [fc(W[0], W[1]), fc(W[2], W[3]), fc(W[3], W[4]), fc(W[4], W[0])], q, n;
      R.walls([[-192.7, 49], [-67, 49], [-67, 218.6], [-192.7, 218.6]], 0, 11.8, DARK, 0);
      fs.forEach(function (f, k) { [[2.9, 4], [6, 7.1], [9.1, 10.2], [11.6, 13]].forEach(function (y) { bar(f, 0, f.l, -.8, 0, y[0], y[1], CONC, true); }); flat(f, 0, f.l, .01, 0, .9, CONC); var m = Math.round(f.l / 9); for (q = 0; q <= m; q++) bar(f, Math.max(0, q * f.l / m - .35), Math.min(f.l, q * f.l / m + .35), -.8, .06, 0, 13, CONC); });
      R.asRoof(function () { R.cap([W[0], W[2], W[3], W[4]], [], 11.9, DECK); }); R.walls([[-193, 48.7], [-66.7, 48.7], [-66.7, 218.9], [-193, 218.9]].reverse(), 11.9, 13, CONC, 0);
      // the parking lines and the cars, as seen from the air: rows from south to north
      var CAR = ['#d8d8d4', '#a9acae', '#2f3236', '#6f7478', '#7c2f2c', '#37507a', '#c9c2b2'].map(function (h) { return P(h, .1); });
      for (q = 0; q < 7; q++) { var x = -184 + q * 18.3; R.asRoof(function () { [-5.4, 0, 5.4].forEach(function (d) { R.cap([[x + d - .08, 56], [x + d + .08, 56], [x + d + .08, 212], [x + d - .08, 212]], [], 11.95, LINE); }); }); for (n = 0; n < 52; n++) for (var d = -1; d < 2; d += 2) if (R.rand() < (q > 3 ? .3 : .07)) { var y = 57.5 + n * 3, L = CAR[Math.floor(R.rand() * 7)]; R.box(x + d * 2.7, y, 11.95, 4.5, 1.8, .85, 0, L); R.box(x + d * 2.7 - d * .2, y, 12.8, 2.3, 1.6, .55, 0, DARK); } }
      [-175, -128, -82].forEach(function (x) { [72, 118, 164, 204].forEach(function (y) { R.box(x, y, 11.9, .25, .25, 8, 0, LAMP); R.box(x, y, 19.8, 2.6, .7, .25, 0, HEAD); }); });
      [[-190, 215, 6, 6], [-69.5, 60, 5, 7]].forEach(function (p) { R.box(p[0], p[1], 0, p[2], p[3], 15.6, 0, WALL); }); })();

    /* ================= the low east car park: a flat pale deck with two openings and rows of lamps ================= */
    (function () { var E = [[118.3, -113.4], [193.3, -113.4], [192.9, 160.7], [118.3, 160.7]], h = 2.2, holes = [[139.5, -20.4], [139.3, -74.5]].map(function (p) { return [[p[0] - 3.6, p[1] - 7], [p[0] + 3.6, p[1] - 7], [p[0] + 3.6, p[1] + 7], [p[0] - 3.6, p[1] + 7]]; });
      R.walls(E, 0, h, CONC, 0); R.asRoof(function () { R.cap(E, [], h, DECK); holes.forEach(function (r) { R.cap(r, [], h + .03, DARK); }); }); R.band(E, [[119, -112.7], [192.6, -112.7], [192.2, 160], [119, 160]], h + .02, h + .02, CORN); holes.forEach(function (r) { R.walls(r, h, h + 1, MESH, 0); });
      var f = fc(E[0], E[1]); for (var q = 0; q < 8; q++) flat(f, 2 + q * 9.2, 9.6 + q * 9.2, .03, .3, 1.5, DARK);
      [[138, [113, 79, 48, 15, -87]], [174.3, [108, 45, 13, -19, -51, -88]], [119.6, [115, 17, -17, -48, -86]]].forEach(function (r) { r[1].forEach(function (y) { R.box(r[0], y, h, .25, .25, 7.8, 0, LAMP); R.box(r[0], y, h + 7.7, 2.6, .7, .25, 0, HEAD); }); }); })();

    /* the pines in front of the arena's east side (photographed) */
    [276, 290, 300, 307, 314, 328, 333, 339, 346].forEach(function (y, n) { R.tree(1.6 + (n % 2), y, { h: n > 5 ? 8.5 : 5.5 }); });

    var r = R.finish();
    r.masks = [
      [[-116.6, 239], [-66.6, 239], [-66.6, 220], [-52, 220], [-52, 238.8], [-43, 238.8], [-43, 258.6], [-5.8, 258.6], [-5.8, 388.8], [-92.8, 388.8], [-103, 382.3]],
      [[-194, 58], [-66.4, 58], [-66.4, 48.6], [-51.6, 48.6], [-51.6, 221], [-194, 221]],
      [[117.6, -114.2], [194, -114.2], [194, 161.4], [117.6, 161.4]]
    ];
    if (/[?&]lmstats=(1|orleans)/.test(location.search)) console.log('LMSTATS L-orleans-arena ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
