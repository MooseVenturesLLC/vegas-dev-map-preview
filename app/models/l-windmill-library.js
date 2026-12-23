/* Landmark: Windmill Library and the library district's service center, 7060 West Windmill Lane.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w10.md (2026-12-23).
   - Outline: as our own map draws it (open map data, two shapes side by side), read from our page on 2026-12-23.
   - Look and heights: the library district's own front picture, a construction magazine's picture and one Wikimedia Commons photograph, fitted to that outline.
   - The step in the outline is where the white library front ends and the offices begin; the entrance is 22 m west of it.
   Drawn in plain metres, x east and y north. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-windmill-library', {
  name: 'Windmill Library and Service Center',
  category: 'Non-Tourism',
  lng: -115.246373, lat: 36.042420,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The south front is measured on three photographs, good to about 1 m. ' +
    'ASSUMED: the north and west sides, the ground floor of the east side, the depth of the upper office floor, and the flat roofs, which no photograph shows. Lettering and banners are left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff3e2', material: { stone: '#a99f8f', glass: '#35505a', coat: .3, light: '#ffe6b8' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var WHITE = P('#bdbcb6'), WHITE2 = P('#adaca6'), TAN = P('#a08f78'), TAN2 = P('#a59a87'), SLATE = P('#7a8688', .01), SLATE2 = P('#687376', .01), GREEN = P('#7f9d68', .03), GREEN2 = P('#6e8c5a', .02), PALE = P('#aaa294'), BROWN = P('#5b4c44', .01), FR = P('#c3c6c6'), DFR = P('#4a5054', .01), JNT = P('#8d877b', .01), DARK = P('#1b1f22', .01),
      ROOF = R.L.concrete(.01, '#8b8780'), SOFF = P('#8f8674', .1), LAMP = R.L.light('#ffe2ae', .8);
    function gl(alb, lit) { return R.facade('glass', { H: 60, lit: lit || 0, albedo: alb, coat: .3, light: '#ffe6b8' }); }
    var GL = [gl('#33515c'), gl('#3b5b66'), gl('#2c4752')], LOB = gl('#42565a', .35);
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function g(p) { return [p[0] + 30, p[1] - 130]; }
    var Z0 = -1.2, i;
    function mass(pts, z0, z1, L) { var q = pts.map(g); R.walls(q, z0, z1, L, 0); R.asRoof(function () { R.cap(q, [], z1 - .5, ROOF); }); R.walls(K.offset(q, .3).slice().reverse(), z1 - .5, z1, L, 0); R.band(K.offset(q, .3), q, z1, z1, WHITE2); return q; }
    function win(f, a, b, o, y0, y1, n, rows) { var j; flat(f, a - .06, b + .06, o + .02, y0 - .06, y1 + .06, FR); pane(f, a + .04, b - .04, o + .04, y0, y1, GL[run % 3]); for (j = 1; j < n; j++) { var s = a + (b - a) * j / n; flat(f, s - .035, s + .035, o + .06, y0, y1, FR); } for (j = 1; j < rows; j++) { var y = y0 + (y1 - y0) * j / rows; flat(f, a, b, o + .06, y - .03, y + .03, FR); } }

    /* ================= the library: a long low white front, tan walls behind it ================= */
    mass([[-67.1, 100.1], [-48, 100.3], [-48, 107.2], [-42.65, 107.2], [-42.65, 100.35], [-26.2, 100.5], [-26.2, 109.3], [-67.1, 109.3]], Z0, 5.7, WHITE);
    mass([[-67.3, 109.2], [-17.3, 109.2], [-17, 161.2], [-17.5, 158.3], [-43, 158.3], [-42.5, 152.1], [-48.8, 152], [-67.3, 151.7]], Z0, 10.8, PALE);
    var fA = fc(g([-67.1, 100.1]), g([-48, 100.3])), fB = fc(g([-42.65, 100.35]), g([-26.2, 100.5])), fD = fc(g([-48, 107.2]), g([-42.65, 107.2])), fT = fc(g([-67.3, 109.2]), g([-17.3, 109.2]));
    [5, 10].forEach(function (s) { flat(fA, s - .03, s + .03, .015, 0, 5.7, JNT); }); flat(fA, 0, fA.l, .015, 4.32, 4.37, JNT); flat(fB, 0, fB.l, .015, 4.32, 4.37, JNT);
    win(fA, 10.1, 13.6, 0, .1, 3.45, 4, 3); flat(fA, 10, 13.7, .03, 3.5, 4.1, BROWN);
    flat(fA, 13.7, fA.l, .05, 0, 4.1, GREEN); [1, 2, 3].forEach(function (y) { flat(fA, 13.7, fA.l, .07, y - .03, y + .03, GREEN2); }); [15.5, 17.3].forEach(function (s) { flat(fA, s - .03, s + .03, .07, 0, 4.1, GREEN2); });
    /* the entrance recess, green on both sides, glass doors at the back */
    side(fA, fA.l - .06, -6.9, 0, 0, 4.1, GREEN); side(fB, .06, -6.85, 0, 0, 4.1, GREEN, true); lid(fD, 0, fD.l, 0, 6.88, 4.1, SOFF, true); flat(fD, 0, fD.l, 6.88, 4.1, 5.7, WHITE); flat(fD, 0, fD.l, .04, 0, 4.1, FR); pane(fD, .3, fD.l - .3, .07, .1, 3.9, LOB); [1.5, 2.7, 3.9].forEach(function (s) { flat(fD, s - .05, s + .05, .1, 0, 3.9, FR); }); flat(fD, 0, fD.l, .1, 2.12, 2.24, FR); flat(fD, .6, fD.l - .6, .11, 3.95, 4.07, LAMP);
    win(fB, .3, 12.2, 0, .1, 3.45, 9, 3); flat(fB, .2, 12.3, .03, 3.5, 4.1, BROWN);
    /* the row of windows above the white roof */
    win(fT, 6.3, 17.8, 0, 6, 7.9, 8, 2); win(fT, 26, 40, 0, 6, 7.9, 9, 2);
    /* the tall open frame over the entrance, set back on the white roof: green to the west, white blades to the east, louvres across the top */
    (function () { var a = g([-48.8, 0])[0], b = g([-42.2, 0])[0], y0 = g([0, 104.2])[1], y1 = g([0, 110.6])[1], ym = (y0 + y1) / 2, d = y1 - y0, zt = 17.6, zb = 5.2, k;
      R.box(a + .4, ym, zb, .8, d, zt - 1 - zb, 0, GREEN); R.box(b - .4, ym, 8.6, .8, d, zt - 9.6, 0, WHITE); R.box(b - .4, ym, zb, .8, d, 8.6 - zb, 0, GREEN); R.box((a + b) / 2, y0 + .35, zt - 1, b - a, .7, 1, 0, WHITE); R.box((a + b) / 2, y1 - .35, zt - 1, b - a, .7, 1, 0, WHITE);
      R.box(a + .3, ym, zt - 1, .6, d - 1.4, 1, 0, WHITE); R.box(b - .3, ym, zt - 1, .6, d - 1.4, 1, 0, WHITE); for (k = 0; k < 7; k++) R.box((a + b) / 2, y0 + 1.15 + k * .68, zt - .8, b - a - 1.2, .16, .65, 0, WHITE2);
      for (k = 0; k < 8; k++) R.box(b + .28, y0 + .3 + k * .83, 6.2, .56, .22, zt - 6.2, 0, WHITE); [8, 10.2, 12.4, 14.6].forEach(function (y) { R.box(a + .4, y0 - .02, y, .82, .06, .07, 0, GREEN2); }); })();

    /* ================= the offices, two floors, from the step at the library to the east end ================= */
    var of = mass([[-17.3, 102], [73.2, 103.9], [72.7, 128], [64, 128], [63.1, 162.7], [-17, 161.2], [-17.3, 109]], Z0, 5.8, SLATE), O = fc(of[0], of[1]);
    /* ten equal bays of 8.95 m; the sixth holds the recessed door, the eighth is split in two */
    [0, 1, 2, 3, 4].forEach(function (n) { win(O, .8 + 8.95 * n, 9.15 + 8.95 * n, 0, .2, 3.2, 6, 3); }); [[49.6, 53.9, 3], [54.6, 63, 6], [63.9, 67.9, 3], [68.3, 71.8, 3], [72.9, 81, 6], [82, 89.8, 6]].forEach(function (q) { win(O, q[0], q[1], 0, .2, 3.2, q[2], 3); });
    flat(O, 46.9, 49.4, .03, 0, 3.9, DARK); pane(O, 48, 49.3, .06, .1, 2.6, LOB); flat(O, 0, O.l, .02, 4.6, 4.66, SLATE2);
    /* the tan block in the step between the two */
    var tb = mass([[-26.2, 109.1], [-17.4, 109.1], [-17.4, 121.5], [-26.2, 121.5]], 5.3, 14.9, TAN), fTb = fc(tb[0], tb[1]); flat(fTb, 0, fTb.l, .02, -1.2, 5.4, SLATE); win(fTb, 1.7, 6.9, 0, 7.5, 9.7, 4, 2);
    /* the upper floor behind an open gallery with thin posts */
    var ug = mass([[-17.3, 105.5], [19.6, 106], [19.6, 133], [-17.3, 132.5]], 5.2, 12.4, SLATE), G = fc(ug[0], ug[1]); win(G, .5, 16.2, 0, 5.9, 8.4, 12, 2); win(G, 19.1, 36.2, 0, 5.9, 8.4, 12, 2); flat(G, 16.4, 18.9, .03, 5.8, 8.4, TAN);
    bar(G, 0, 36.9, 0, 3, 9.4, 12.4, SLATE, true, ROOF); [3.2, 7.8, 12.5, 17.1, 21.8, 26.7, 31.4].forEach(function (s) { var p = G.at(s, 2.8); R.box(p[0], p[1], 5.3, .3, .3, 4.2, 0, WHITE2); }); bar(G, 0, 36.9, 2.75, 2.82, 6.3, 6.4, FR, true);
    /* the big pale upper box that stands out over the ground floor, with its open balcony */
    var ub = mass([[19.5, 100.3], [56.2, 100.8], [63.6, 134], [19.5, 133.2]], 3.9, 12.75, TAN2), U = fc(ub[0], ub[1]), UE = fc(ub[1], ub[2]); R.cap(ub, [], 3.9, SOFF, true);
    flat(U, 0, U.l, .02, 9.6, 9.66, JNT); win(U, 1.1, 9.4, 0, 5.1, 8.4, 6, 3); flat(U, 12.8, 25.6, .03, 4.9, 8.9, TAN); pane(U, 13.1, 25.3, .05, 5, 8.6, GL[0]); [16.1, 19.2, 22.3].forEach(function (s) { flat(U, s - .04, s + .04, .08, 5, 8.6, FR); }); flat(U, 12.8, 25.6, .1, 4.9, 5.8, TAN); win(U, 28.2, 35.9, 0, 5.1, 8.7, 6, 3);
    bar(U, .9, 9.6, 0, .7, 6.7, 6.8, FR, true); win(UE, 1.3, 11.7, 0, 5.2, 8.7, 5, 3); win(UE, 17, 29.5, 0, 5.2, 8.7, 5, 3);

    /* ================= the service center to the west: a long tan wall ================= */
    var sc = mass([[-133.2, 111.6], [-67.3, 112.6], [-67.3, 151.7], [-133.7, 150.6]], Z0, 10.5, TAN), s1 = fc(sc[0], sc[1]);
    for (i = 1; i < 9; i++) flat(s1, i * 7.3 - .03, i * 7.3 + .03, .015, 0, 10.5, JNT); [[22.5, 28.7], [29.8, 36], [37.1, 43.3], [44.4, 50.6], [51.7, 57.9]].forEach(function (q) { win(s1, q[0], q[1], 0, 2, 5.5, 5, 3); });

    var r = R.finish();
    r.masks = [[[-133.2, 112.2], [-67.2, 113], [-66.6, 100.6], [-26.6, 101], [-26.6, 109.6], [-17.1, 109.6], [-17, 102.4], [72.7, 104.4], [72.2, 127.5], [63.5, 127.5], [62.6, 162.2], [-16.8, 160.8], [-17.2, 157.8], [-42.6, 157.8], [-42.2, 151.6], [-133.2, 150.1]].map(g)];
    if (/[?&]lmstats=(1|windmill)/.test(location.search)) console.log('LMSTATS L-windmill-library ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
