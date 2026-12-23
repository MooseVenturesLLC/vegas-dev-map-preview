/* Landmark: Regency Towers, apartment tower inside the Las Vegas Country Club, north of Desert Inn Road and west of Maryland Parkway.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w7.md (2026-12-23).
   - Outline: OpenStreetMap by way of OpenFreeMap (it holds the tower and the deck beside it in one ring).
   - Look and heights: Wikimedia Commons photographs: the east side (1 April 2022) and a view from the air (15 May 2025), both fitted to the outline.
   Drawn in plain metres, x east and y north, 0,0 at the middle of the outline. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-regency-towers', {
  name: 'Regency Towers',
  category: 'Non-Tourism',
  lng: -115.141355, lat: 36.133280,
  clear: 3, rot: 0,
  note: 'Outline: OpenStreetMap (read through OpenFreeMap 2026-12-23). Look: Wikimedia Commons photographs of the east side (1 April 2022) and from the air (15 May 2025). Heights measured on them: 82 m to the top of the overhang, about 88 m to the roof of the penthouses, 91 m to the top of the lift tower, good to about 8 m. ' +
    'ASSUMED: the west side and the north end (drawn as the photographed ones), the lowest floors behind the trees, the plan of the deck.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#bda88b', glass: '#5d7689', coat: .3, light: '#ffe2ae' } });
    function P(h, k) { return R.L.paint(h, k == null ? .03 : k); }
    var BE = P('#b39d80'), BE2 = P('#9a866c'), BE3 = P('#c9b799'), SLAB = P('#8f7f69'), DARK = P('#2e3032', .01), POST = P('#a9a69e'), WHITE = P('#cfccc3'), ROOF = R.L.concrete(.01, '#c4c1b8'), DECK = P('#c9b083'), COURT = P('#3a6a8c'), CGR = P('#4f7a5a'), LINE = P('#dcdcd6'), UNIT = P('#80858a'), RAIL = R.L.mesh('#a9c0c6', .45, .3), PLANT = P('#4d6338', .3), CURT = P('#b9b6ab', .06);
    function gl(lit, alb) { return R.facade('glass', { H: 91, lit: lit, albedo: alb, coat: .3, light: '#ffe2ae' }); }
    var GL = [gl(.14, '#5f7b90'), gl(.28, '#50687b'), gl(.08, '#7391a6')], ENC = [gl(.1, '#7f9db1'), gl(.2, '#6b8699')], CORE = gl(.12, '#2c435c'), i;
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }

    /* the tower's own plan: two wings that meet at an angle; the rest of the ring is the low deck */
    var A = [28.1, -45.4], B = [41.1, 8.5], C = [32, 49.4], D = [9.8, 46.5], M = [20.5, 5.7], E = [9.3, -52.6];
    var OB = 79.4, OT = 82, PH = 87.6, CT = 91, F = 2.75, N = 27;
    var body = [A, B, C, D, M, E]; R.walls(body, 0, OB, BE, 0);
    /* one long side of a wing: from s0 to s1 of the face f; m = 1 when the lift tower is at the far end */
    function wing(f, s0, s1, m) {
      function X(t) { return m ? s0 + t : s1 - t; } function two(a, b, fn) { var p = X(a), q = X(b); fn(Math.min(p, q), Math.max(p, q)); }
      var l = s1 - s0, k = l / 44.3, cols = [0, 5, 9.9, 15.4, 20.4, 25.5, 30.4, 35.4, 40.1].map(function (c) { return c * k + .9; }), n, r;
      for (n = 0; n < N; n++) { var y = 76.65 - n * F, t = y + F;
        if (y < 3) break;
        two(.9, cols[8], function (a, b) { pane(f, a, b, .05, y + .1, t - .28, GL[Math.floor(R.rand() * 3)]); });
        for (r = 0; r < 8; r++) if (r !== 1 && r !== 6 && R.rand() < .2) two(cols[r] + .3 + R.rand() * 1.5, cols[r + 1] - .4, function (a, b) { flat(f, a, b, .09, y + .15, t - .3, CURT); });
        bar(f, s0, s1, 0, 1.7, y - .22, y, SLAB, true); flat(f, s0 + .1, s1 - .1, 1.66, y, y + 1, RAIL); side(f, s0 + .05, 0, 1.66, y, y + 1, RAIL, true); side(f, s1 - .05, 0, 1.66, y, y + 1, RAIL);
        [1, 6].forEach(function (q) { two(cols[q], cols[q + 1], function (a, b) { pane(f, a, b, 1.74, y + .02, t - .24, ENC[R.rand() < .5 ? 0 : 1]); }); });
      }
      cols.forEach(function (c) { flat(f, X(c) - .09, X(c) + .09, 1.72, 6, OB, POST); });
      flat(f, s0, s1, .04, .3, 4.6, DARK); for (n = 0; n < 6; n++) bar(f, s0 + 1 + n * (l - 2.6) / 5, s0 + 1.8 + n * (l - 2.6) / 5, 0, 1.6, 0, 5.4, BE);
    }
    /* the overhang around each wing with a terrace on it, the penthouses behind */
    function crown(q, inner) { // q: outer front, inner front, inner back, outer back
      var c = [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
      function grow(d, e) { var u = fc(q[0], q[1]), v = fc(q[3], q[2]); return [u.at(-(inner ? e : d), d), u.at(u.l + (inner ? d : e), d), v.at(v.l + (inner ? d : e), -d), v.at(-(inner ? e : d), -d)]; }
      var g = K.orient(grow(2.4, 1.6), true), h = K.orient(grow(-1.6, -3), true), w = K.orient(grow(-1.5, -2.9), true);
      R.walls(g, OB, OT, BE, 0); R.cap(g, [], OB, BE2, true); R.asRoof(function () { R.cap(g, [], OT, WHITE); }); R.walls(g, OT, OT + 1.15, RAIL, 0);
      R.walls(h, OT, PH, BE3, 0); h.forEach(function (p, n) { var f = fc(p, h[(n + 1) % 4]), m = Math.max(1, Math.round(f.l / 5)), s = (f.l - 1) / m; for (var r = 0; r < m; r++) { if (R.rand() < .12) continue; pane(f, .5 + r * s + .25, .5 + (r + 1) * s - .25, .05, OT + .2, OT + 2.5, GL[r % 3]); pane(f, .5 + r * s + .25, .5 + (r + 1) * s - .25, .05, OT + 2.8, PH - .5, GL[(r + 1) % 3]); } });
      var e = K.orient(grow(-1, -2.4), true); R.walls(e, PH - .35, PH, BE, 0); R.asRoof(function () { R.cap(e, [], PH, ROOF); }); R.cap(e, [], PH - .35, BE2, true); R.walls(e, PH, PH + .9, RAIL, 0); return c;
    }
    var EA = fc(A, B), EB = fc(B, C), WB = fc(D, M), WA = fc(M, E);
    wing(EA, 2, 46.3, 1); wing(EB, 3.7, 41.9, 0); wing(WB, 0, WB.l - 3.5, 1); wing(WA, 12, WA.l - 1.5, 0);
    var a1 = EA.at(46.6), m1 = WA.at(12), a2 = EB.at(1), m2 = WB.at(WB.l - 1);
    crown([A, a1, m1, E], false); crown([a2, C, D, m2], true);
    // the lift tower between the wings: beige piers, a dark glass strip from the ground to the top, masts
    (function () { var f = fc(EA.at(44), EA.at(57)), b = 8; bar(f, 0, 13, -b, 1.1, 0, CT, BE, false, ROOF); R.walls([f.at(13, -b), f.at(0, -b)], OB, CT, BE, 0, 0, true); flat(f, 4, 9.2, 1.13, .5, CT - 1.6, POST); for (var n = 0; n < 32; n++) { pane(f, 4.1, 9.1, 1.17, 2.2 + n * 2.72, 4.55 + n * 2.72, CORE); } [5.3, 6.6, 7.9].forEach(function (s) { flat(f, s - .06, s + .06, 1.2, 2.2, CT - 1.8, POST); });
      [[.6, 7], [3, 2], [5.6, 7], [6.6, 5], [7.4, 4], [11.4, 3.2]].forEach(function (q) { var p = f.at(q[0], -1); R.box(p[0], p[1], CT, .12, .12, q[1], 0, POST); }); })();
    // the two ends: beige walls with a sunk grey slot, as seen from the air on the south end
    [fc(E, A), fc(C, D)].forEach(function (f) { var l = f.l; flat(f, l * .22, l * .5, .03, 5, OB, BE2); flat(f, l * .58, l * .66, .04, 5, OB, DARK); bar(f, l * .5, l * .58, 0, .5, 0, OB, BE3); bar(f, l * .66, l, 0, .35, 0, OB, BE3); });
    // roof plant, as many boxes as seen from the air, places judged
    [[[15, -40], [18, -30], [22, -22], [24, -12], [17, -20]], [[27, 14], [25, 24], [22, 34], [20, 40], [28, 28]]].forEach(function (g) { g.forEach(function (p, n) { R.box(p[0], p[1], PH, 2.6 + (n % 2), 2.2, 1.5, .2, UNIT); }); });

    /* the low deck west of the tower: a garage with a tan roof terrace, a court and planting */
    (function () { var Q = K.orient([[-22.5, -58.9], [9.3, -52.6], M, D, [-6.6, 48.4], [-44.7, 40.2]], true), H = 4.6; R.walls(Q, 0, H, BE2, 0); R.cap(Q, [], H - .7, DECK); R.walls(Q.slice().reverse(), H - .7, H, BE2, 0);
      [fc([-44.7, 40.2], [-22.5, -58.9]), fc([-22.5, -58.9], [9.3, -52.6])].forEach(function (f) { var m = Math.round(f.l / 6); for (var n = 0; n < m; n++) flat(f, .7 + n * f.l / m, (n + 1) * f.l / m - .7, .03, 1.2, 3.2, DARK); });
      var t = fc([-9.5, -47], [-3.4, -22]), y = H - .66; function rect(s0, s1, o0, o1, z, L) { R.cap([t.at(s0, o1), t.at(s1, o1), t.at(s1, o0), t.at(s0, o0)], [], z, L); }
      rect(-2, 27, -1, 12.5, y, CGR); rect(1.2, 24.8, .6, 11.4, y + .03, COURT); [[1.2, 24.8, .6, .75], [1.2, 24.8, 11.25, 11.4], [1.2, 1.35, .6, 11.4], [24.65, 24.8, .6, 11.4], [6.6, 6.75, 2, 10], [19.2, 19.35, 2, 10], [6.6, 19.3, 5.9, 6.05]].forEach(function (q) { rect(q[0], q[1], q[2], q[3], y + .05, LINE); }); flat(t, 13, 13.05, 0, y, y, LINE);
      [[-22, -40, 3, 14], [-27, -18, 3, 12], [-31, 2, 3, 12], [-2, 34, 12, 3], [8, -8, 3, 10]].forEach(function (q) { R.box(q[0], q[1], y, q[2], q[3], .9, .22, PLANT); }); })();
    [[44, -34], [50, -18], [53, 2], [51, 22], [46, 40], [34, 57], [18, -62], [4, -66]].forEach(function (p, n) { R.tree(p[0], p[1], { h: 6 + (n % 3) }); });

    var r = R.finish();
    r.masks = [[[-45.3, 40.6], [-23, -59.6], [9.4, -53.3], [28.6, -46], [41.8, 8.5], [32.5, 50], [9.8, 47.1], [-6.6, 49]]];
    if (/[?&]lmstats=(1|regency)/.test(location.search)) console.log('LMSTATS L-regency-towers ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
