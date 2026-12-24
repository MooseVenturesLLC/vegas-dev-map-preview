/* Landmark: Sam's Town, Boulder Highway, 89122: the garage by Nellis and Flamingo, and three large plain buildings: by Flamingo Road, south-east of the hotel, and by Perry Street.
   Sources, every figure and its error: models/notes-zip-w26.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - The garage by Nellis: a photograph of 22 June 2007 shows a corner of it: tan block wall, pink bands, open decks. Number of decks and heights are ours, after the map's height.
   - The tall hall south-east of the hotel: height (about 19 m) from two photographs, to about 2 m; that they show this building is our inference.
   - Assumed: that the block by Flamingo Road is a garage, everything else about it and about the block by Perry Street. Both are plain because no picture shows them.
   Heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-sams-town-garages', {
  name: 'Sam\'s Town: garages and halls',
  category: 'Tourism',
  lng: -115.061279, lat: 36.112440,
  clear: 0, rot: 0,
  note: 'The garage by Nellis Boulevard after a corner seen in a photograph of 2007; its number of decks is ours. The two large blocks by Flamingo Road and Perry Street are plain because no picture shows them. ' +
    'Outline and most heights are open map data, as our map draws them.',
  build: function (K, info) {
    var CS = .67944, SN = .73373, EX = 118.762, NY = -39.944, G = -2, q;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#9a8a70', glass: '#28363a', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, TAN = P('#87775e', .02), TAN2 = P('#7c6d56', .02), CREAM = P('#978768', .02), PINK = P('#8a6c5a', .02), CORE = P('#2b2825', .01), COL = P('#7b6a58', .02), EDGE = P('#75684f', .01), WHITE = P('#a8a08f', .02), SHADE = P('#4d463d', .01), DECK = P('#5c5852', .01), MARK = P('#837f74', .01), BROWN = P('#5f4836', .02), ROOF = R.L.roof(.135, 0, 1, 1), ROOF2 = R.L.roof(.4, 0, 1, 0), ROOF3 = R.L.roof(.27, 0, 1, 1);
    // the resort's own grid: u along Boulder Highway toward the south-east, v away from it; both in meters from the zero point
    function T(p) { return [CS * p[0] + SN * p[1] - EX, CS * p[1] - SN * p[0] - NY]; }
    function ring(a) { return K.orient(a.map(T), true); }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var A = T(a), B = T(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; return f; }
    function strip(pts, z0, z1, L) { R.walls(pts, z0, z1, L, 0, 0, true); }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1, L, 0); }
    // the kit's own roof surface in flat pieces, without its painted skylights and machine yards
    function sheet(r, z, L, h) { K.triangulate(r, h || []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, z]; }), L, { toward: [0, 0, 1] }); }); }); }
    function under(r, z, L) { R.cap(r, [], z, L, true); }
    // a flat roof behind its wall: outer wall, light edge, inner wall, roof
    function block(a, z, d, L, Rf, z0, e, ed) { var r = ring(a), q = K.offset(r, e || .4); wall(r, z0 == null ? G : z0, z, L); R.asRoof(function () { R.band(r, q, z, z, ed || EDGE); }); R.walls(q.slice().reverse(), z - d, z, L, 0); sheet(q, z - d, Rf); }
    // letters stroke by stroke; every stroke is [x0, y0, x1, y1] in a box one wide and one high
    var ABC = { S: [[.95, .8, .75, 1], [.75, 1, .25, 1], [.25, 1, .05, .8], [.05, .8, .15, .58], [.15, .58, .85, .42], [.85, .42, .95, .2], [.95, .2, .75, 0], [.75, 0, .25, 0], [.25, 0, .05, .2]], A: [[.1, 0, .5, 1], [.9, 0, .5, 1], [.27, .33, .73, .33]], M: [[.08, 0, .08, 1], [.92, 0, .92, 1], [.08, 1, .5, .15], [.92, 1, .5, .15]], "'": [[.5, .75, .5, 1.05]], T: [[.5, 0, .5, 1], [0, 1, 1, 1]], O: [[.05, .25, .05, .75], [.95, .25, .95, .75], [.05, .75, .3, 1], [.3, 1, .7, 1], [.7, 1, .95, .75], [.05, .25, .3, 0], [.3, 0, .7, 0], [.7, 0, .95, .25]], W: [[0, 1, .25, 0], [.25, 0, .5, .85], [.5, .85, .75, 0], [.75, 0, 1, 1]], N: [[.08, 0, .08, 1], [.92, 0, .92, 1], [.08, 1, .92, 0]],
      H: [[.08, 0, .08, 1], [.92, 0, .92, 1], [.08, .5, .92, .5]], E: [[.1, 0, .1, 1], [.1, 1, .95, 1], [.1, .5, .8, .5], [.1, 0, .95, 0]], L: [[.1, 0, .1, 1], [.1, 0, .95, 0]], G: [[.95, .8, .7, 1], [.7, 1, .3, 1], [.3, 1, .05, .75], [.05, .75, .05, .25], [.05, .25, .3, 0], [.3, 0, .95, 0], [.95, 0, .95, .45], [.95, .45, .6, .45]], B: [[.1, 0, .1, 1], [.1, 1, .8, 1], [.1, .52, .8, .52], [.1, 0, .85, 0], [.85, 1, .85, .52], [.92, .52, .92, 0]], I: [[.5, 0, .5, 1]], '&': [[.9, 0, .25, .75], [.25, .75, .5, 1], [.5, 1, .7, .75], [.7, .75, .1, .25], [.1, .25, .35, 0], [.35, 0, .9, .4]], C: [[.95, .8, .7, 1], [.7, 1, .3, 1], [.3, 1, .05, .75], [.05, .75, .05, .25], [.05, .25, .3, 0], [.3, 0, .7, 0], [.7, 0, .95, .2]] };
    var SERIF = { A: [[-.08, 0, .3, 0], [.7, 0, 1.08, 0]], M: [[-.1, 0, .27, 0], [.73, 0, 1.1, 0], [-.1, 1, .15, 1], [.85, 1, 1.1, 1]], T: [[.25, 0, .75, 0], [0, .78, 0, 1], [1, .78, 1, 1]], W: [[-.15, 1, .2, 1], [.8, 1, 1.15, 1]], N: [[-.1, 0, .27, 0], [-.1, 1, .15, 1], [.73, 1, 1.1, 1]] };
    /* the garage at Nellis and Flamingo (outline ring 5): four open rows, the top deck open */
    (function () { var B = [[-241, 2.5], [-207.3, -28.5], [-206, -27.9], [-201.5, -31.4], [-150, 28.6], [-154.1, 33.1], [-151.2, 36.3], [-186, 66.7], [-187.7, 64.2], [-192.3, 68.5], [-243.9, 7.8]], g = -1.6, r = ring(B), c = K.offset(r, 1.3), t = K.offset(r, .35), k, z;
      wall(c, G - 1, g + 12.6, CORE); wall(r, G - 1, g + .9, PINK); R.asRoof(function () { R.band(r, c, g + .9, g + .9, SHADE); });
      for (k = 1; k < 5; k++) { z = g + k * 3.15; wall(r, z - .55, z + 1.05, PINK); R.asRoof(function () { R.band(r, k < 4 ? c : t, z + 1.05, z + 1.05, EDGE); }); }
      R.walls(t.slice().reverse(), g + 12.6, g + 13.65, PINK, 0); sheet(t, g + 12.6, DECK);
      // columns, and the stall lines on the top deck
      r.forEach(function (a, i) { var b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 8), j, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; if (n < 2) return; for (j = 0; j <= n; j++) { var u = .3 + (l - .6) * j / n; strip([[a[0] + x * (u - .3) - y * .06, a[1] + y * (u - .3) + x * .06], [a[0] + x * (u + .3) - y * .06, a[1] + y * (u + .3) + x * .06]], g + .9, g + 12.1, COL); } });
      var f = F([-238.5, 8], [-203, -25]), d = F([-203, -25], [-155, 31]); [4, 21, 26, 43].forEach(function (n) { for (q = 0; q < 15; q++) { var a = f(2 + q * 2.9, -n), b = f(2 + q * 2.9, -n - 5), e = f(2.14 + q * 2.9, -n - 5), h = f(2.14 + q * 2.9, -n); R.facePoly([[a, g + 12.64], [b, g + 12.64], [e, g + 12.64], [h, g + 12.64]], MARK, { toward: [0, 0, 1] }); } });
      // the tan stair house where the footbridge arrives
      block([[-173.4, .6], [-166.8, -4.5], [-158.8, 4.7], [-165.6, 10.9]], g + 15.2, .5, TAN, ROOF2, G - 1, .35, WHITE); })();
    /* the large block by Flamingo Road (outline ring 0) */
    block([[-138, 130.6], [-80.4, 83.8], [-56.9, 112], [-24.9, 86.3], [25.4, 142.9], [-65.9, 217.6]], 13, .9, TAN, ROOF, G, .5, EDGE);
    /* the block by Perry Street (outline ring 2) */
    block([[222.2, 3.4], [305.4, 2.6], [305.2, 118.4], [296, 118.4], [295.7, 125.4], [221.1, 125.4], [219.1, 4.3]], 11.2, .8, TAN2, ROOF3, G, .5, EDGE);
    /* the tall hall with the white cornice (outline ring 6) */
    (function () { var B = [[95.6, 13.8], [116.5, 13.3], [116.3, -8.3], [157.8, -6.6], [158.5, 4], [173.4, 3.9], [174.7, 50.7], [157.7, 49.9], [159, 62.6], [116.4, 62.6], [115.8, 42.2], [95.6, 43.1]], r = ring(B), o = K.offset(r, -.8); block(B, 18.6, .8, CREAM, ROOF2, G, .5, WHITE); wall(o, 17.6, 18.4, WHITE); under(o, 17.6, SHADE); R.asRoof(function () { R.band(o, r, 18.4, 18.6, WHITE); }); wall(K.offset(r, -.12), 16.6, 16.9, BROWN); })();
    var res = R.finish();
    res.masks = [[60.5, 136.6, 73.5, 146.7], [-126.5, 152.0, -113.5, 162.8], [218.5, -155.9, 231.5, -141.6], [107.4, -88.8, 120.4, -80.1]].map(function (b) { return [[b[0] - EX, b[1] - NY], [b[2] - EX, b[1] - NY], [b[2] - EX, b[3] - NY], [b[0] - EX, b[3] - NY]]; });
    res.plants = [[[-245, 7.8], [-206, -30], [-201, -34], [-173, -2], [-166, -8], [-156, 5], [-162, 11], [-148, 28], [-148, 37], [-192, 71]].map(T), [[-141, 130], [-80, 81], [-57, 109], [-25, 83], [29, 143], [-66, 221]].map(T), [[217, 0], [308, 0], [308, 121], [298, 128], [218, 128]].map(T), [[118, -11], [160, -9], [161, 1], [176, 1], [177, 53], [161, 53], [161, 65], [118, 65]].map(T)];
    return res;
  }
});
})();
