/* Landmark: Sam's Town, Boulder Highway, 89122: the hotel tower with its glass court. Not a project: no dot, no card.
   The casino, the painted house fronts, the entrance and the big sign are l-sams-town-front.js, the garages and the south-east hall l-sams-town-garages.js.
   Sources, every figure and its error: models/notes-zip-w26.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The hotel is ring 4: proven with cameras fitted to four photographs.
   - Nine levels (Wikipedia, read 2026-12-23). Fronts toward the highway and the south-east, gable, windows and glass roof after two photographs
     (a page of 30 January 2018 and a hotel listing, days not given) and one of 24 August 2008, measured by us: places to about 1 m, heights to about 2 m.
   - Assumed: the two other sides (plain walls with the same bands), the flat roofs, how far back the glass roof runs, and which windows are lit.
   Heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-sams-town', {
  name: 'Sam\'s Town Hotel & Gambling Hall',
  category: 'Tourism',
  lng: -115.062285, lat: 36.112922,
  clear: 0, rot: 0,
  note: 'The nine-story hotel round its glass court, after photographs of 2008 to about 2018, measured by us: places good to about 1 m, heights to about 2 m. ' +
    'Assumed: the north-west and north-east sides, which are plain, the flat roofs, and how far back the glass roof runs. Outline is open map data.',
  build: function (K, info) {
    var CS = .67944, SN = .73373, EX = 28.331, NY = 13.560, G = -1.6, i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#9a8a70', glass: '#28363a', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, CREAM = P('#9a8a70', .02), CREAM2 = P('#a3947a', .02), RUST = P('#57403a', .02), RUST2 = P('#5f463c', .02), TAN = P('#806b54', .02), BELT = P('#7d7a6c', .02), EDGE = P('#5f463c', .01), SHADE = P('#5f594e', .01), PANE = P('#26353a', .02), BAR = P('#5d7472', .02), LIT = P('#a3937a', .3, '#ffe6c4'), WHITE = P('#a8a08f', .02), WORD = P('#3a281f', .01),
      GREY = P('#8b8d8a', .02), ROOF = R.L.roof(.27, 0, 1, 1), GL = P('#26505a', .05, '#ffd9a6'), GL2 = P('#234a54', .05, '#ffd9a6'), RIB = P('#5d8078', .02), SLAT = P('#8f9683', .02);
    // the resort's own grid: u along Boulder Highway toward the south-east, v away from it; both in meters from the zero point
    function T(p) { return [CS * p[0] + SN * p[1] - EX, CS * p[1] - SN * p[0] - NY]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, pts, n, L) { R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1]]; }), L, { toward: f.o }); }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1, L, 0); }
    // the kit's own roof surface in flat pieces, without its painted skylights and machine yards
    function sheet(r, z, L, h) { K.triangulate(r, h || []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, z]; }), L, { toward: [0, 0, 1] }); }); }); }
    function tilt(pts, L, to) { R.asRoof(function () { R.facePoly(pts.map(function (p) { return [T(p), p[2]]; }), L, { toward: to || [0, 0, 1] }); }); }
    function under(r, z, L) { R.cap(r, [], z, L, true); }
    // a solid piece standing out of a front, from u a to b, n n0 to n1; o: a foot, no top and no back
    function out(f, a, b, z0, z1, n0, n1, L, Tp, o) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); if (o) return; strip([f(b, n0), f(a, n0)], z0, z1, L); sheet(K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true), z1, Tp || L); if (z0 > 1.5) under(K.orient([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], true), z0, SHADE); }
    // an arch: center c, half width h, foot z0, spring zs
    function arch(c, h, z0, zs, m) { var o = [[c - h, z0], [c + h, z0]], q; for (q = 0; q <= m; q++) o.push([c + h * Math.cos(Math.PI * q / m), zs + h * Math.sin(Math.PI * q / m)]); return o; }
    // letters stroke by stroke; every stroke is [x0, y0, x1, y1] in a box one wide and one high
    var ABC = { S: [[.95, .8, .75, 1], [.75, 1, .25, 1], [.25, 1, .05, .8], [.05, .8, .15, .58], [.15, .58, .85, .42], [.85, .42, .95, .2], [.95, .2, .75, 0], [.75, 0, .25, 0], [.25, 0, .05, .2]], A: [[.1, 0, .5, 1], [.9, 0, .5, 1], [.27, .33, .73, .33]], M: [[.08, 0, .08, 1], [.92, 0, .92, 1], [.08, 1, .5, .15], [.92, 1, .5, .15]], "'": [[.5, .75, .5, 1.05]], T: [[.5, 0, .5, 1], [0, 1, 1, 1]], O: [[.05, .25, .05, .75], [.95, .25, .95, .75], [.05, .75, .3, 1], [.3, 1, .7, 1], [.7, 1, .95, .75], [.05, .25, .3, 0], [.3, 0, .7, 0], [.7, 0, .95, .25]], W: [[0, 1, .25, 0], [.25, 0, .5, .85], [.5, .85, .75, 0], [.75, 0, 1, 1]], N: [[.08, 0, .08, 1], [.92, 0, .92, 1], [.08, 1, .92, 0]],
      H: [[.08, 0, .08, 1], [.92, 0, .92, 1], [.08, .5, .92, .5]], E: [[.1, 0, .1, 1], [.1, 1, .95, 1], [.1, .5, .8, .5], [.1, 0, .95, 0]], L: [[.1, 0, .1, 1], [.1, 0, .95, 0]], G: [[.95, .8, .7, 1], [.7, 1, .3, 1], [.3, 1, .05, .75], [.05, .75, .05, .25], [.05, .25, .3, 0], [.3, 0, .95, 0], [.95, 0, .95, .45], [.95, .45, .6, .45]], B: [[.1, 0, .1, 1], [.1, 1, .8, 1], [.1, .52, .8, .52], [.1, 0, .85, 0], [.85, 1, .85, .52], [.92, .52, .92, 0]], I: [[.5, 0, .5, 1]], '&': [[.9, 0, .25, .75], [.25, .75, .5, 1], [.5, 1, .7, .75], [.7, .75, .1, .25], [.1, .25, .35, 0], [.35, 0, .9, .4]], C: [[.95, .8, .7, 1], [.7, 1, .3, 1], [.3, 1, .05, .75], [.05, .75, .05, .25], [.05, .25, .3, 0], [.3, 0, .7, 0], [.7, 0, .95, .2]] };
    var SERIF = { A: [[-.08, 0, .3, 0], [.7, 0, 1.08, 0]], M: [[-.1, 0, .27, 0], [.73, 0, 1.1, 0], [-.1, 1, .15, 1], [.85, 1, 1.1, 1]], T: [[.25, 0, .75, 0], [0, .78, 0, 1], [1, .78, 1, 1]], W: [[-.15, 1, .2, 1], [.8, 1, 1.15, 1]], N: [[-.1, 0, .27, 0], [-.1, 1, .15, 1], [.73, 1, 1.1, 1]] };
    function word(f, s, u0, z0, W, H, gap, t, n, L, sf) { var x = u0; s.split('').forEach(function (c) { var w = c === ' ' ? W * .55 : c === "'" ? W * .25 : c === 'I' ? W * .4 : c === 'M' || c === 'W' ? W * 1.2 : W; (ABC[c] || []).concat(sf && SERIF[c] || []).forEach(function (k) { stroke(f, x + k[0] * w, z0 + k[1] * H, x + k[2] * w, z0 + k[3] * H, t, n, L); }); x += w + gap; }); return x - gap; }
    function stroke(f, u0, z0, u1, z1, w, n, L) { var l = Math.hypot(u1 - u0, z1 - z0), dx = (u1 - u0) / l * w / 2, dz = (z1 - z0) / l * w / 2; u0 -= dx; z0 -= dz; u1 += dx; z1 += dz; poly(f, [[u0 + dz, z0 - dx], [u1 + dz, z1 - dx], [u1 - dz, z1 + dx], [u0 - dz, z0 + dx]], n, L); }
    var CT = 30.4, H = [[-28.7, -13.4], [47.3, -13.4], [47.3, -10], [49.3, -10], [49.3, 62.3], [46.6, 62.3], [46.6, 72.8], [-26.5, 72.8], [-26.5, 62.3], [-29.4, 62.3], [-29.4, -10], [-28.7, -10]], h = ring(H);
    // a band all the way round: from z0 to z1, standing d out of the wall
    function round(z0, z1, d, L) { var o = K.offset(h, -d); wall(o, z0, z1, L); R.asRoof(function () { R.band(o, h, z1, z1, L); }); }
    wall(h, G, CT, CREAM); round(10.2, 10.6, .14, RUST); round(15.2, 15.6, .14, RUST); round(20.3, 20.7, .14, RUST); round(24.9, 25.3, .16, BELT); round(28.2, 28.6, .4, RUST); round(28.6, 29.7, .2, TAN);
    (function () { var o = K.offset(h, -.9), q = K.offset(h, .5); wall(o, 29.7, CT, RUST2); R.asRoof(function () { R.band(o, q, CT, CT, EDGE); }); R.walls(q.slice().reverse(), 29.6, CT, CREAM, 0); })();
    // the flat roofs of the two long wings, either side of the glass
    var U0 = -17.8, U1 = 37.3, V0 = -12.3, V1 = 71.7, UM = 9.75, ZE = 31.9, ZR = 40.8;
    sheet(ring([[-28.7, -13], [U0, -13], [U0, 72.4], [-26.4, 72.4], [-26.4, 62.2], [-29, 62.2], [-29, -10], [-28.7, -10]]), 29.6, ROOF); sheet(ring([[U1, -13], [47, -13], [47, -9.8], [49, -9.8], [49, 62.2], [46.3, 62.2], [46.3, 72.4], [U1, 72.4]]), 29.6, ROOF);

    /* the windows: arched ones under the cornice, tall ones below */
    function pane(f, c, w, z0, z1, n, lit) { on(f, c - w, c + w, z0, z1, n, lit ? LIT : PANE); on(f, c - w, c + w, (z0 + z1) / 2 - .07, (z0 + z1) / 2 + .07, n + .04, BAR); }
    function top(f, c, w, n) { poly(f, arch(c, w + .38, 25.6, 27.5, 6), n, RUST); poly(f, arch(c, w, 25.6, 27.4, 6), n + .05, PANE); on(f, c - w, c + w, 26.4, 26.5, n + .09, BAR); }
    var rows = [[21, 24.7], [15.9, 19.8], [10.9, 14.8]];
    // the front toward the highway; its two halves mirror each other about the gable
    var A = F([-28.7, -13.4], [47.3, -13.4]), M = 38.0;
    [-1, 1].forEach(function (s) { var m = function (u) { return M + s * (u - 9.3); };
      [28.2 * -1, -20.4, -14.5, -4.3].forEach(function (u) { var c = m(u); out(A, c - .42, c + .42, G, 28.2, 0, .45, RUST, RUST, 1); });
      [-18.9, -16.3, -12.8, -9.4, -6.1, -2.7, -.1].forEach(function (u) { top(A, m(u), .55, .08); });
      [-18.9, -16.3, -2.7, -.1].forEach(function (u, k) { rows.forEach(function (z, j) { pane(A, m(u), .58, z[0], z[1], .08, j === 1 && (s < 0 ? k === 0 : k === 2)); if (j) on(A, m(u) - .75, m(u) + .75, z[1] + .05, z[1] + .3, .1, WHITE); }); });
      [-17.6, -11.1, -7.75, -1.4].forEach(function (u) { var c = m(u), p = [], q; for (q = 0; q < 6; q++) p.push([c + .42 * Math.cos(q * Math.PI / 3), 27.6 + .42 * Math.sin(q * Math.PI / 3)]); poly(A, p, .1, WHITE); });
      for (i = 0; i < 9; i++) { var b = m(-27 + i * 3.45); out(A, b - .22, b + .22, 28.65, 29.7, .2, .7, RUST, RUST, 1); }
      out(A, m(-27.8) - .9, m(-27.8) + .9, 25.3, 28.2, 0, .3, CREAM2, CREAM2, 1); });
    // the south-east front: eighteen windows, a pilaster after every second, a raised middle
    var S = F([49.3, -10], [49.3, 62.3]);
    out(S, 31.9, 40, G, 32.6, -3, .8, CREAM, RUST); on(S, 31.9, 40, 24.9, 25.3, .95, BELT); on(S, 31.9, 40, 20.3, 20.7, .95, RUST); on(S, 31.9, 40, 15.2, 15.6, .95, RUST); out(S, 31.4, 40.5, 31.6, 32.1, -3, 1.2, RUST); out(S, 32.2, 39.7, 32.6, 33.3, -3, 1.1, RUST2); out(S, 27.6, 31.9, 30.9, 31.3, -.2, .1, RUST); out(S, 40, 43.8, 30.9, 31.3, -.2, .1, RUST);
    [.5, 9, 16.8, 24.7, 47.7, 55.4, 63.2, 71.8].forEach(function (u) { out(S, u - .4, u + .4, G, 28.2, 0, .45, RUST, RUST, 1); });
    [32.3, 39.6].forEach(function (u) { on(S, u - .4, u + .4, G, 31.6, .95, RUST); });
    for (i = 0; i < 18; i++) { var c = 36.15 + (i - 8.5) * 3.94, n = i === 8 || i === 9 ? .88 : .08; top(S, c, .82, n); rows.forEach(function (z, j) { pane(S, c, .82, z[0], z[1], n, (i * 5 + j * 7) % 29 === 3); }); }
    for (i = 0; i < 18; i++) if (i < 7 || i > 10) { var bs = 2.6 + i * 3.94; out(S, bs - .22, bs + .22, 28.65, 29.7, .2, .7, RUST, RUST, 1); }
    // corner strips on the two plain sides
    [F([-29.4, 62.3], [-29.4, -10]), F([46.6, 72.8], [-26.5, 72.8])].forEach(function (f) { [.5, f.L / 4, f.L / 2, f.L * .75, f.L - .5].forEach(function (u) { out(f, u - .4, u + .4, G, 28.2, 0, .45, RUST, RUST, 1); }); });

    /* the gabled middle of the highway front */
    (function () { var f = F([1.8, -16], [16.8, -16]), L = 15, C = 7.5, q, k;
      out(f, 0, L, G, 31, -2.6, 0, CREAM); out(f, -.3, L + .3, 30.5, 31.3, -2.6, .35, RUST2);
      // the upper stage and its low gable, standing free above the roof
      var g = [[1.2, 31.3], [13.8, 31.3], [13.8, 35.4], [C, 37.4], [1.2, 35.4]]; poly(f, g, 0, CREAM); strip([f(1.2, -5), f(1.2, 0)], 31.3, 35.4, CREAM); strip([f(13.8, 0), f(13.8, -5)], 31.3, 35.4, CREAM); R.facePoly(g.map(function (p) { return [f(p[0], -5), p[1]]; }), CREAM, { toward: [-f.o[0], -f.o[1], 0] });
      [[.4, C, 1], [L - .4, C, -1]].forEach(function (e) { var a = e[0], z0 = 35.1, z1 = 37.2; poly(f, [[a, z0], [e[1], z1], [e[1], z1 + .8], [a, z0 + .8]], .55, RUST2); R.asRoof(function () { R.facePoly([[f(a, .55), z0 + .8], [f(e[1], .55), z1 + .8], [f(e[1], -5.3), z1 + .8], [f(a, -5.3), z0 + .8]], RUST2, { toward: [0, 0, 1] }); }); R.facePoly([[f(a, -5.3), z0], [f(e[1], -5.3), z1], [f(e[1], -5.3), z1 + .8], [f(a, -5.3), z0 + .8]], RUST2, { toward: [-f.o[0], -f.o[1], 0] }); strip(e[2] > 0 ? [f(a, -5.3), f(a, .55)] : [f(a, .55), f(a, -5.3)], z0, z0 + .8, RUST2); });
      [1.3, 13.7].forEach(function (u) { on(f, u - .35, u + .35, 31.3, 35.2, .1, WHITE); });
      // piers, the two high arched windows with their white bars, the gray grille, the name
      [[.1, 1.1], [1.5, 2.3], [12.7, 13.5], [13.9, 14.9]].forEach(function (p) { out(f, p[0], p[1], G, 30.5, 0, .4, RUST, RUST, 1); });
      [4.65, 10.35].forEach(function (u) { poly(f, arch(u, 2.05, 9, 26, 10), .12, RUST); poly(f, arch(u, 1.45, 9, 26, 10), .2, PANE); on(f, u - .06, u + .06, 9, 27.4, .28, WHITE); for (k = 0; k < 10; k++) on(f, u - 1.45, u + 1.45, 10.2 + k * 1.75, 10.3 + k * 1.75, .26, WHITE); });
      on(f, 2.6, 12.4, 28.6, 30.2, .1, GREY); for (q = 0; q < 7; q++) on(f, 3.2 + q * 1.4, 3.9 + q * 1.4, 28.8, 30, .16, WHITE);
      word(f, 'SAM\'S TOWN', 3, 32.6, .92, 1.5, .18, .27, .08, WORD); })();

    /* the glass roof: a gable whose glass end faces the highway */
    (function () { var W = [[U0, V0], [U1, V0], [U1, V1], [U0, V1]], k, q; wall(ring(W), 29.6, ZE, CREAM2);
      tilt([[U0, V0, ZE], [UM, V0, ZR], [UM, V1, ZR], [U0, V1, ZE]], GL); tilt([[U1, V0, ZE], [UM, V0, ZR], [UM, V1, ZR], [U1, V1, ZE]], GL2);
      var up = function (u) { return ZE + (ZR - ZE) * (1 - Math.abs(u - UM) / (UM - U0)); };
      [F([U0, V0], [U1, V0]), F([U1, V1], [U0, V1])].forEach(function (f, e) { var l = f.L, z = function (x) { return ZE + (ZR - ZE) * (1 - Math.abs(x - l / 2) / (l / 2)); }; poly(f, [[0, ZE], [l, ZE], [l / 2, ZR]], 0, GL);
        for (q = 1; q < 16; q++) { var x = l * q / 16; on(f, x - .07, x + .07, ZE, z(x), .06, RIB); }
        poly(f, [[l / 2 - 4.6, ZE + 5.6], [l / 2 + 4.6, ZE + 5.6], [l / 2 + 4.6, z(l / 2 + 4.6)], [l / 2, ZR - .1], [l / 2 - 4.6, z(l / 2 - 4.6)]], .1, SLAT);
        [[0, l / 2], [l, l / 2]].forEach(function (s) { poly(f, [[s[0], ZE - .1], [s[1], ZR - .1], [s[1], ZR + .35], [s[0], ZE + .35]], .15, RIB); }); });
      // ribs down both slopes, and two long bars across them
      [U0, U1].forEach(function (u) { for (q = 0; q <= 24; q++) { var v = V0 + .1 + (V1 - V0 - .4) * q / 24; tilt([[u, v, ZE + .09], [UM, v, ZR + .09], [UM, v + .2, ZR + .09], [u, v + .2, ZE + .09]], RIB); }
        [.33, .66].forEach(function (t) { var a = u + (UM - u) * t, b = u + (UM - u) * (t + .007); tilt([[a, V0, up(a) + .12], [b, V0, up(b) + .12], [b, V1, up(b) + .12], [a, V1, up(a) + .12]], RIB); });
        tilt([[UM, V0, ZR + .3], [UM + (u - UM) * .02, V0, ZR + .1], [UM + (u - UM) * .02, V1, ZR + .1], [UM, V1, ZR + .3]], SLAT); }); })();
    var res = R.finish();
    res.masks = [[21.9, 5.8, 33.8, 18.8]].map(function (b) { return [[b[0] - EX, b[1] - NY], [b[2] - EX, b[1] - NY], [b[2] - EX, b[3] - NY], [b[0] - EX, b[3] - NY]]; });
    res.plants = [K.offset(h, -2)];
    return res;
  }
});
})();
