/* Landmark: Palms Place, the hotel and condominium tower west of the Palms casino, Flamingo Road and Arville Street.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w7.md (2026-12-23).
   - Outline: OpenStreetMap by way of OpenFreeMap. Its ring is 60 m wide; both photographs show a tower about 33 m wide on the east part of it, so the west part is drawn low.
   - Look and heights: a Wikimedia Commons photograph from the north east (27 October 2008) fitted to the outline, and one from the air (2014) for the south end.
   Only the tower is drawn: its podium reaches the edge of the Strip scene and stays the map's own box.
   Drawn in plain metres, x east and y north, 0,0 at the middle of the outline. Every loop here has a fixed number of turns; no text. */
(function () {
'use strict';
VDMModels.define('L-palms-place', {
  name: 'Palms Place',
  category: 'Non-Tourism',
  lng: -115.198791, lat: 36.114150,
  clear: 2, rot: 0,
  note: 'Outline: OpenStreetMap (read through OpenFreeMap 2026-12-23). Look: Wikimedia Commons photographs from the north east (27 October 2008) and from the air (2014). Height measured on them: about 150 m to the roof edge, 157 m to the top of the fins, good to about 8 m; 37 storeys of balconies counted. ' +
    'ASSUMED: the west side (drawn as the plain part of the east side), the low part west of the tower and the plain foot of the tower (the lowest 20 m, mostly hidden in the pictures).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#e6eef6', material: { stone: '#9a9c9c', glass: '#2f4c74', coat: .45, light: '#ffe2ae' } });
    function P(h, k) { return R.L.paint(h, k == null ? .03 : k); }
    var SLAB = P('#8b9294'), SLAB2 = P('#5f6266'), WALL = P('#c8c4ba'), FIN = P('#cfcdc6'), TAN = P('#a59d8e'), ORANGE = P('#94704a'), BODY = P('#3a4350', .02), ROOF = R.L.concrete(.01, '#a5a39d'), UNIT = P('#7d8186'), PLANT = P('#4d6338', .3), BASE = P('#8d877b'), LINE = P('#4a4c52'), CROWN = P('#b7b6b0');
    var RAIL = R.L.mesh('#9fb6be', .5, .3), RAILD = R.L.mesh('#3b5578', .65, .3), ROD = R.L.mesh('#c9c7c0', .3, .1);
    function gl(lit, alb) { return R.facade('glass', { H: 150, lit: lit, albedo: alb, coat: .45, light: '#ffe2ae' }); }
    var BACK = [gl(.12, '#465364'), gl(.24, '#3d4858')], GREEN = [gl(.1, '#6a9c92'), gl(.2, '#5b8b83')], BLUE = [gl(.06, '#2f5288'), gl(.12, '#294775')], SKY = [gl(.07, '#4b7da6'), gl(.13, '#42709a')];
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { if (s1 - s0 < .1) return; run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }

    var SW = [-5, -38], SE = [28.7, -37.4], NE = [26.4, 41], NW = [-7, 40.6], E = fc(SE, NE), N = fc(NE, NW), W = fc(NW, SW), S = fc(SW, SE);
    var B0 = 20, ROOFY = 150, TOP = 157, NF = 37, h = (ROOFY - B0) / NF, D = 1.6, k, OV = 15;
    function Y(n) { return B0 + n * h; }
    R.walls([SE, NE, NW, SW], 0, ROOFY + 1.2, BODY, 0);
    /* a balcony with its slab, glass rail and the glass behind it */
    function balc(f, s0, s1, n, rail, slab, back, d, ends) { if (s1 - s0 < .3) return; var y = Y(n); d = d || D; bar(f, s0, s1, 0, d, y - .28, y, slab, true); flat(f, s0, s1, d - .04, y, y + 1.05, rail); if (ends !== false) { side(f, s0 + .03, 0, d - .04, y, y + 1.05, rail, true); side(f, s1 - .03, 0, d - .04, y, y + 1.05, rail); } if (back) pane(f, s0, s1, .05, y + .05, y + h - .3, back); }
    function wallAt(f, s, n, L) { bar(f, s - .14, s + .14, 0, D - .1, Y(n), Y(n + 1) - .28, L); }

    /* the long east side: fins that end lower and lower toward the north corner, a grid of balconies, a green glass field cut out of it in steps */
    var FS = [23.6, 30.4, 37.2, 44, 50.8, 57.6, 64.4, 71.2], FB = [30.5, 28.7, 27, 25.1, 23.2, 21.2, 19.2, 17.3], COL = [3.2, 10, 16.8].concat(FS);
    for (k = 0; k < NF; k++) {
      var i, low = k < OV, end = low ? 37.4 + 3.45 * Math.floor((OV - 1 - k) / 2) : E.l, split = E.l;
      if (!low) for (i = 7; i >= 0; i--) if (k >= FB[i] - .2) split = FS[i];
      if (k >= 16 && split === E.l) split = 77;
      balc(E, 0, Math.min(end, split), k, RAIL, SLAB, BACK[Math.floor(R.rand() * 2)]);
      if (!low && split < E.l) balc(E, split, E.l + D, k, RAILD, SLAB2, BACK[0]);
      COL.forEach(function (s) { if (s < Math.min(end, split) - .5) wallAt(E, s, k, WALL); });
      if (low) { var y = Y(k), q, s0 = end + .1, m = Math.max(2, Math.round((65.6 - s0) / 3.45)), w = (65.6 - s0) / m;
        for (q = 0; q < m; q++) { pane(E, s0 + q * w, s0 + (q + 1) * w - .75, .06, y + .1, y + h - .12, GREEN[q % 2]); pane(E, s0 + (q + 1) * w - .68, s0 + (q + 1) * w - .06, .06, y + .1, y + h - .12, BLUE[q % 2]); }
        flat(E, s0, E.l, .12, y - .14, y + .08, LINE); balc(E, 65.7, 73.2, k, RAIL, SLAB, BACK[1]);
        [73.3, 76].forEach(function (s, n) { pane(E, s, s + 2.6, .06, y + .1, y + h - .14, BLUE[n]); }); }
    }
    FS.forEach(function (s, n) { bar(E, s - .22, s + .22, D - .1, D + .85, Y(FB[n]) - .6, n % 3 ? TOP : ROOFY - 4 * h, FIN, true); });
    function box(f, s0, s1) { for (var n = NF - 4; n < NF; n++) { balc(f, s0, s1, n, RAIL, SLAB, null, 3.3); } }
    box(E, 23.6, 28.6); box(E, 44, 49); box(E, 64.4, 69.4);

    /* the north side: the same upper part to the pale strip, blue glass with single balconies below, a second finned part at the west */
    for (k = 0; k < NF; k++) { var yy = Y(k);
      if (k >= 17) balc(N, -D, 18.6, k, RAILD, SLAB2, BACK[0]); else { [0, 2.7, 5.4, 8.1, 10.8, 13.5, 16.1].forEach(function (s, n) { pane(N, s + .06, s + 2.6, .06, yy + .1, yy + h - .14, n < 2 ? BLUE[n] : SKY[(n + k) % 2]); }); flat(N, 0, 18.7, .12, yy - .14, yy + .08, LINE); balc(N, 5.4, 10.6, k, RAIL, SLAB, null); }
      [21.4, 24.1].forEach(function (s, n) { pane(N, s + .06, s + 2.6, .06, yy + .1, yy + h - .14, SKY[(n + k) % 2]); }); flat(N, 21.3, 26.9, .12, yy - .14, yy + .08, LINE);
      if (k >= 27) balc(N, 26.9, N.l + .6, k, RAILD, SLAB2, BACK[0]); else balc(N, 28.4, N.l + .6, k, RAIL, SLAB, BACK[1]);
    }
    bar(N, 18.9, 21.2, 0, .7, B0, ROOFY + 1, TAN);
    [[-.4, 16], [6, 17.2], [12.2, 17.2], [18.3, 17.2], [27, 27.8], [30.2, 27.3], [33.2, 26.6]].forEach(function (q) { bar(N, q[0] - .22, q[0] + .22, D - .1, D + .85, Y(q[1]) - .6, TOP, FIN, true); }); bar(E, 77.6, 78.04, D - .1, D + .85, Y(16) - .6, TOP, FIN, true);
    box(N, 21.4, 26.6);

    /* the south end as seen from the air: dark glass, a white strip down the middle, pale edges, a pale top */
    for (k = 0; k < NF; k++) { var ys = Y(k); [[2.4, 9], [9, 15.4], [17.8, 24.4], [24.4, 31.2]].forEach(function (q, n) { pane(S, q[0] + .06, q[1] - .06, .06, ys + .1, ys + h - .2, BLUE[(n + k) % 2]); }); flat(S, 2.4, 31.2, .12, ys - .14, ys + .1, LINE); }
    bar(S, 15.5, 17.7, 0, .8, B0, ROOFY - 2, FIN); bar(S, 0, 2.3, 0, .5, 0, ROOFY + 1.2, FIN); bar(S, 31.3, S.l, 0, .5, 0, ROOFY + 1.2, FIN); [[2.3, 14], [19.2, 31.3]].forEach(function (q) { bar(S, q[0], q[1], 0, .6, ROOFY - 1.6, ROOFY + 3.2, CROWN, true); });
    /* the west side, not seen: the plain grid */
    for (k = 0; k < NF; k++) { balc(W, 0, W.l, k, RAIL, SLAB, BACK[k % 2]); }
    for (k = 0; k < 12; k++) bar(W, 1 + k * 6.95, 1.28 + k * 6.95, 0, D - .1, B0, ROOFY, WALL);

    // roof edge, crown rail between the fins, roof plant
    [E, N, W, S].forEach(function (f) { bar(f, 0, f.l, -.4, .5, ROOFY - .3, ROOFY + 1.2, CROWN, true); });
    R.asRoof(function () { R.cap(K.orient([SE, NE, NW, SW], true), [], ROOFY + .1, ROOF); });
    flat(E, 23.6, E.l, .6, ROOFY + 1.2, ROOFY + 5, ROD); flat(N, 0, N.l, .6, ROOFY + 1.2, ROOFY + 5, ROD); bar(E, 23.6, E.l, .5, .7, ROOFY + 5, ROOFY + 5.2, FIN, true); bar(N, 0, N.l, .5, .7, ROOFY + 5, ROOFY + 5.2, FIN, true);
    R.box(11, 4, ROOFY, 14, 30, 4.4, 0, CROWN); [[11, -24], [14, -30], [8, 26]].forEach(function (p) { R.box(p[0], p[1], ROOFY, 5, 3.4, 2, 0, UNIT); });

    // the foot: an orange stone base under the tower's corner, the low part west of it with planting on top
    flat(E, 0, 60, .06, 0, B0 - .3, BASE); flat(E, 60, E.l, .06, 0, B0 - .3, ORANGE); flat(N, 0, 20, .06, 0, B0 - .3, ORANGE); flat(N, 20, N.l, .06, 0, B0 - .3, BASE); [S, W].forEach(function (f) { flat(f, 0, f.l, .06, 0, B0 - .3, BASE); });
    var Q = K.orient([[-31.3, -34.9], [-13, -37.3], SW, NW, [-15.9, 33.4], [-28.9, 31.9]], true); R.walls(Q, 0, 16, BASE, 0); R.asRoof(function () { R.cap(Q, [], 15.4, ROOF); }); [[-27, -20, 2.4, 24], [-26, 12, 2.4, 26], [-14, -30, 12, 2.4]].forEach(function (q) { R.box(q[0], q[1], 15.3, q[2], q[3], 1.3, 0, PLANT); });

    var r = R.finish();
    r.masks = [[[-32, -35.5], [2.5, -39], [29.7, -37.4], [29.1, 19.5], [26.7, 41.8], [-2.4, 41.3], [-16, 34], [-29.5, 32.5]]];
    if (/[?&]lmstats=(1|palms)/.test(location.search)) console.log('LMSTATS L-palms-place ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
