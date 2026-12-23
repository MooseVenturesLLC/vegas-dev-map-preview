/* Landmark: City Centre Place, 400 South 4th Street, a six-storey office building at Lewis Avenue and 4th Street. Not a project: no dot, no card.
   Sources and every figure: models/notes-city-centre-place.md (2026-12-23).
   - Outline: OpenStreetMap way 180484545. Height: the city's layer, 90 ft (27.4 m); our own reading of the photograph is 27.9 m.
   - Look: one photograph (rebusinessonline.com, February 2023), taken from across the corner of Lewis Avenue and 4th Street: the 4th Street side,
     the curved glass corner and, at a glancing angle, the Lewis Avenue end. Storeys, bays and bands are counted and measured on it.
   In no picture, left plain: the south end and the side toward the garage.
   Drawn in the grid of l-clark-place.js (u toward the east-south-east, v toward Lewis Avenue), so the two meet on one line. */
(function () {
'use strict';
VDMModels.define('L-city-centre-place', {
  name: 'City Centre Place',
  category: 'Non-Tourism',
  lng: -115.144596, lat: 36.166024,
  clear: 8, rot: -27.93,
  note: 'Outline: OpenStreetMap way 180484545 (saved 2026-12-22). Height: City of Las Vegas layer, 90 ft. Look: one photograph, rebusinessonline.com, ' +
    'February 2023 (4th Street side and the curved glass corner). Seen only at a glancing angle: the Lewis Avenue end. South end and garage side: in no ' +
    'picture, plain. ASSUMED: the back of the raised glass part, the roof units, the bays of the 4th Street side south of the photograph\'s edge.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b9a890', glass: '#2a5f9c', coat: .85, light: '#ffe2ae' } });
    function g(u, v) { return [u - 30.5, v - 91.35]; }
    var U0 = 16.5, U1 = 48.1, V0 = 62.5, V1 = 122.05, UC = 35.5, VC = 106.5, VN = 120.4, ZW = 25, ZG = 27.43, ST = 3.57, i, k, s, v;

    var TAN = R.L.paint('#b5a894', .02), TAND = R.L.paint('#a49784', .02), GROOVE = R.L.paint('#7f715d', .01), JNT = R.L.paint('#9c8d76', .01), REV = R.L.paint('#9d8e77', .02), WHITE = R.L.paint('#d9d9d6', .02), WHT2 = R.L.paint('#bdbdba', .02),
      MUL = R.L.paint('#b9bfc2', .02), FAINT = R.L.paint('#4f7fae', .02), DARK = R.L.paint('#1b2028', .01), METAL = R.L.paint('#b2b7ba', .02), ROOF = R.L.concrete(.01, '#b9b6ae');
    function gl(alb, lit, coat) { return R.facade('glass', { H: 40, lit: lit, albedo: alb, coat: coat, light: '#ffe2ae' }); }
    var BLUE = [gl('#2f74b8', .08, .9), gl('#2c6cad', .14, .9), gl('#3480c4', .06, .9)], STRIP = [gl('#27609f', .14, .85), gl('#235691', .24, .85)], SHOP = gl('#1d3a44', .5, .5);

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L, vb) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, vb == null ? y0 : vb, s0, true); }
    /* glass, one quad a pane: the kit's own window lines and lit ground floor fall outside each pane, rooms run over three panes */
    var VG = 7.45, run = 0;
    function pane(f, s0, s1, n, o, y0, y1, L) { var w = (s1 - s0) / n; run += 1; for (var j = 0; j < n; j++) R.walls([f.at(s0 + j * w, o), f.at(s0 + (j + 1) * w, o)], y0, y1, L, y0 - VG, .12 + 4.5 * (Math.floor(j / 3) + 7 * run) + 1.5 * (j % 3), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    /* a hole in a wall with glass in it, d back from the face */
    function hole(f, s0, s1, y0, y1, d, L) { var n = Math.max(1, Math.round((s1 - s0) / 1.4)); if (y1 - y0 > 3) { pane(f, s0, s1, n, -d, y0, 3, L); pane(f, s0, s1, n, -d, 3, y1, L); } else pane(f, s0, s1, n, -d, y0, y1, L); side(f, s0, -d, 0, y0, y1, REV); side(f, s1, -d, 0, y0, y1, REV, true); lid(f, s0, s1, -d, 0, y0, TAN); lid(f, s0, s1, -d, 0, y1, REV, true); }

    /* the wing's stone front: s from the glass corner; bays = [from, to] of the windows above, ground = [from, to] of the glazing at the foot */
    var WB = [6.65, 10.27, 13.89, 17.51, 21.13], WH = 1.5;
    function wing(f, bays, ground, rev) {
      var l = f.l; function p(a, b, fn) { if (rev) fn(l - b, l - a); else fn(a, b); }
      // stone around the openings
      var ys = [[4.62, WB[0]]]; for (k = 0; k < 5; k++) ys.push([WB[k] + WH, k < 4 ? WB[k + 1] : ZW]);
      ys.forEach(function (y) { flat(f, 0, l, 0, y[0], y[1], TAN); });
      function between(list, y0, y1) { var a = 0; list.concat([[l, l]]).forEach(function (b) { p(a, b[0], function (x, y) { flat(f, x, y, 0, y0, y1, TAN); }); a = b[1]; }); }
      for (k = 0; k < 5; k++) { between(bays, WB[k], WB[k] + WH); bays.forEach(function (b, j) { p(b[0], b[1], function (x, y) { hole(f, x, y, WB[k], WB[k] + WH, .4, STRIP[(k + j) % 2]); for (var m = x + (y - x) / Math.round((y - x) / 1.4), dm = m - x; m < y - .4; m += dm) flat(f, m - .025, m + .025, -.38, WB[k], WB[k] + WH, FAINT); }); }); }
      between(ground, 0, 4.62);
      ground.forEach(function (b) { p(b[0], b[1], function (x, y) { hole(f, x, y, .25, 4.62, .6, SHOP); flat(f, x, y, 0, 0, .25, TAND); var n = Math.max(2, Math.round((y - x) / 1.7)); for (var m = 0; m <= n; m++) { var c = x + (y - x) * m / n; flat(f, Math.max(x, c - .05), Math.min(y, c + .05), -.56, .25, 4.62, MUL); }
        bar(f, x, y, -.6, .75, 2.72, 3.3, WHITE, true); bar(f, x - .1, y + .1, 0, .95, 3.3, 3.42, WHITE, true); }); });
      // long grooves in the stone, two between every two rows of windows and at the top; a ledge at the foot of the wall; courses on the piers
      for (k = 0; k < 6; k++) [23.6, 24.06].forEach(function (y) { y -= ST * k + (k === 5 ? .1 : 0); flat(f, 0, l, .015, y - .045, y + .045, GROOVE); flat(f, 0, l, .02, y + .045, y + .1, TAND); });
      var a = 0; bays.concat([[l, l]]).forEach(function (b) { p(a, b[0], function (x, y) { for (var z = 5.3; z < 24.8; z += .6) flat(f, x, y, .012, z, z + .035, JNT); }); a = b[1]; });
      a = 0; ground.concat([[l, l]]).forEach(function (b) { p(a, b[0], function (x, y) { bar(f, x, y, 0, .12, 2.72, 3.36, WHT2, true); }); a = b[1]; });
      bays.forEach(function (b) { p(b[0], b[1], function (x, y) { for (k = 0; k < 5; k++) { bar(f, x, y, 0, .09, WB[k] - .5, WB[k] - .38, TAN); flat(f, x, y, .012, WB[k] + WH + .3, WB[k] + WH + .36, JNT); } }); });
      bar(f, -.06, l + .06, -.4, .1, ZW - .22, ZW + .04, TAN);
    }
    var E4 = face(g(U1, V0), g(U1, VC)), NL = face(g(UC, V1), g(U0, V1));                   // 4th Street; Lewis Avenue
    // 4th Street: measured from the glass corner: a pier, one narrow bay, a pier, then unbroken strips of windows; the foot has a pier every 9 m
    wing(E4, [[1.25, 4.8], [6.55, 42.6]], [[1.35, 5.1], [7.1, 14], [16, 22.9], [25, 31.9], [34, 40.9]], true);
    // Lewis Avenue: the same stone and strips, seen only at a glancing angle
    wing(NL, [[1.4, 17.6]], [[1.5, 8.4], [10.4, 17.3]], false);
    // the returns beside the glass corner
    var RE = face(g(U1, VC), g(44.4, VC)), RN = face(g(UC, VN - 2.6), g(UC, V1));
    [[RE, 0, 3.7], [RN, 0, RN.l]].forEach(function (q) { flat(q[0], q[1], q[2], 0, 0, ZW, TAN); for (var z = .6; z < 24.8; z += .6) flat(q[0], q[1], q[2], .012, z, z + .035, JNT); for (k = 0; k < 6; k++) [23.6, 24.06].forEach(function (y) { flat(q[0], q[1], q[2], .015, y - ST * k - .045, y - ST * k + .045, GROOVE); }); });

    /* the two sides in no picture: plain stone with the same floor grooves, no windows drawn */
    [face(g(U0, V0), g(U1, V0)), face(g(U0, V1), g(U0, V0))].forEach(function (f) { flat(f, 0, f.l, 0, 0, ZW, TAN); for (k = 0; k < 6; k++) flat(f, 0, f.l, .015, 23.79 - ST * k, 23.87 - ST * k, GROOVE); bar(f, -.06, f.l + .06, -.4, .1, ZW - .22, ZW + .04, TAN); });

    /* ================= the glass corner: a long shallow curve in plan, higher than the stone, its front on 4th Street ================= */
    function au(v) { return 47.05 - (v - 102.5) * (v - 102.5) / 116; }
    var N = 14, arc = []; for (i = 0; i <= N; i++) { v = 84.6 + (VN - 84.6) * i / N; arc.push([au(v), v]); }
    function each(v0, fn) { for (var i = 0; i < N; i++) if (arc[i + 1][1] > v0 + .01) { var a = arc[i][1] < v0 ? [au(v0), v0] : arc[i]; fn(face(g(a[0], a[1]), g(arc[i + 1][0], arc[i + 1][1])), i); } }
    var GN = face(g(arc[N][0], VN), g(UC, VN)), GNU = face(g(arc[N][0], VN), g(31, VN)), ZC = 5.95, ZK = 4.7;
    function panes(f, y0, y1, j) { var y = y0; for (var k = 0; k < 7; k++) { var t = Math.min(y1, 5.68 + ST * (k + 1)); if (t > y) { var n = Math.max(1, Math.round(f.l / 1.35)), h = (y + t) / 2, L = BLUE[(k + (j || 0)) % 3]; pane(f, 0, f.l, n, 0, y, h, L); pane(f, 0, f.l, n, 0, h, t, L); y = t; } } if (y < y1) pane(f, 0, f.l, Math.max(1, Math.round(f.l / 1.35)), 0, y, y1, BLUE[1]); }
    function lines(f, y0) { for (var k = 1; k < 6; k++) { var z = 5.66 + ST * k; [[z - .16, z - .04], [z + .04, z + .16], [z - .98, z - .89], [z + .89, z + .98]].forEach(function (q) { if (q[0] > y0) bar(f, 0, f.l, 0, .09, q[0], q[1], WHITE); }); } }
    each(VC, function (f, i) { panes(f, ZC, ZG - .5); lines(f, ZC + .3); flat(f, -.03, .03, .012, ZC, ZG - .5, FAINT); bar(f, 0, f.l, -2.4, .18, ZK, ZC, WHITE, true); flat(f, 0, f.l, .2, ZC - .22, ZC - .16, WHT2); });
    each(84.6, function (f) { pane(f, 0, f.l, 2, 0, ZW - .8, ZG - .5, BLUE[1]); bar(f, 0, f.l, -.35, .14, ZG - .5, ZG, WHITE, true); flat(f, -.03, .03, .012, ZW - .8, ZG - .5, FAINT); });
    panes(GN, ZC, ZG - .5); lines(GN, ZC + .3); pane(GNU, GN.l, GNU.l, 3, 0, ZW - .8, ZG - .5, BLUE[1]); bar(GNU, 0, GNU.l, -.35, .14, ZG - .5, ZG, WHITE, true); bar(GN, 0, GN.l, -1.4, .18, ZK, ZC, WHITE, true);
    for (s = 1.5; s < GNU.l; s += 1.5) flat(GNU, s - .025, s + .025, .012, s < GN.l ? ZC : ZW - .8, ZG - .5, FAINT);
    // its back, over the roof: plain, in no picture
    var bk = face(g(31, VN), g(31, 84.6)), bs = face(g(31, 84.6), g(arc[0][0], 84.6)); [bk, bs].forEach(function (f) { flat(f, 0, f.l, 0, ZW - .8, ZG - .5, WHT2); bar(f, 0, f.l, -.35, .05, ZG - .5, ZG, WHITE); });

    /* under it the entrance, glazed, 2.5 m back, a white band at first-floor height, a round column at the corner */
    var EN = face(g(44.5, VC), g(42.1, VN - 1.2)), EL = face(g(42.1, VN - 1.2), g(UC, VN - 1.2));
    [EN, EL].forEach(function (f, j) { pane(f, 0, f.l, Math.round(f.l / 1.45), 0, 0, 3, SHOP); pane(f, 0, f.l, Math.round(f.l / 1.45), 0, 3, ZK, SHOP); bar(f, 0, f.l, 0, .12, 2.62, 3.4, WHITE, true); bar(f, 0, f.l, 0, .08, 0, .12, MUL); bar(f, 0, f.l, 0, .08, 4.5, ZK, MUL, true); var n = Math.round(f.l / 1.45); for (var i = 0; i <= n; i++) flat(f, Math.max(0, f.l * i / n - .05), Math.min(f.l, f.l * i / n + .05), .03, .1, 4.6, MUL); });
    [5.4, 7, 8.6].forEach(function (s) { bar(EN, s - .75, s + .75, 0, .07, 2, 2.14, WHITE); }); bar(EN, 4.55, 4.7, 0, .07, 0, 2.14, WHITE); bar(EN, 9.3, 9.45, 0, .07, 0, 2.14, WHITE);
    var co = g(43.45, 119.35); R.cyl(co[0], co[1], .36, 0, ZK, 14, WHITE);
    R.cap(K.orient([g(44.5, VC), g(47, VC), g(46.4, 112), g(44.5, VN), g(UC, VN), g(UC, VN - 1.2), g(42.1, VN - 1.2)], true), [], .06, R.L.paving('#a59a8a', .8));

    /* the roof, and units on it (assumed) */
    var up = [g(31, 84.6)].concat(arc.map(function (q) { return g(q[0], q[1]); }), [g(31, VN)]), main = [g(U0 + .4, V0 + .4), g(U1 - .4, V0 + .4), g(U1 - .4, VC), g(au(VC), VC), g(arc[N][0], VN), g(UC, VN), g(UC, V1 - .4), g(U0 + .4, V1 - .4)];
    R.cap(K.orient(main, true), [], ZW - .8, ROOF); R.walls([main[0], main[1], main[2]].reverse(), ZW - .8, ZW, TAND, 0, 0, true); R.walls([main[6], main[7], main[0]].reverse(), ZW - .8, ZW, TAND, 0, 0, true);
    var ur = K.orient(up, true), ui = K.offset(ur, .35); R.cap(ui, [], ZG - .9, ROOF); R.walls(ui.slice().reverse(), ZG - .9, ZG, WHT2, 0);
    [[27, 74, 6, 4, 1.9], [37.5, 73.5, 3.4, 2.6, 1.4], [23.5, 94, 3.2, 5, 1.6], [23.5, 108, 2.6, 2.6, 1.2]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], ZW - .8, q[2], q[3], q[4], 0, METAL, R.L.plant(2)); });

    // the tall palms of the photograph on 4th Street
    [[51, 95.1, 14.6], [51.6, 100.2, 13]].forEach(function (q) { var p = g(q[0], q[1]); R.palm(p[0], p[1], { h: q[2] }); });

    var r = R.finish();
    r.masks = [K.offset(K.orient([g(U0, V0), g(U1, V0), g(U1, VC), g(au(110), 110), g(arc[N][0], VN), g(UC, VN), g(UC, V1), g(U0, V1)], true), -.15)];
    if (/[?&]lmstats=(1|centre)/.test(location.search)) console.log('LMSTATS L-city-centre-place tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
