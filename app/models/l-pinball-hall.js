/* Landmark: the Pinball Hall of Fame, 4925 South Las Vegas Boulevard, 89119 (open here since 15 April 2021), and its tall sign of December 2021. Not a project: no dot, no card.
   Sources, cameras, every figure and its error: models/notes-pinball-hall.md (2026-12-24).
   - Outline of the hall: as our own map draws it (open map data).
   - After published pictures (for measuring only, not kept in the project): the west front with the red word PINBALL, 35 feet tall, the south face of the sign (2021, 2024),
     and from a free picture of 22 June 2026 the north face of the sign, the hall's north wall and the sign's place.
     Scale of the sign: the published 44 feet of its seven circles and the 20 foot screen.
   - Shown by no picture and drawn plain: the hall's south and east walls, the roof. The screen is dark and blank on purpose.
   Metres east (x) and north (y) of the middle of the hall. It stands inside the Strip's box: list entry with "box": 1 and one drop point. */
(function () {
'use strict';
VDMModels.define('L-pinball-hall', {
  name: 'Pinball Hall of Fame', category: 'Tourism',
  lng: -115.170816, lat: 36.084807,
  clear: 0, rot: 0, drape: false,
  note: 'The hall on its mapped outline, its red PINBALL front and the south face of the tall sign after published pictures, measured by us. ' +
    'The sign, both faces pictured, stands to about 5 metres. Assumed: the south and back walls, the roof.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' }), P = R.L.paint, i;
    /* flat shape [a, z] on a plane; pt(a) gives the ground point, to the direction it faces */
    function flat(ring, holes, pt, to, L) { K.triangulate(ring, holes || []).forEach(function (t) { R.facePoly(t.map(function (p) { return [pt(p[0]), p[1]]; }), L, { toward: to }); }); }
    function box4(a0, a1, z0, z1, pt, to, L) { flat([[a0, z0], [a1, z0], [a1, z1], [a0, z1]], null, pt, to, L); }
    function map(l, f) { return l.map(f); }

    /* the seven letters as they stand on the wall: metres from the north corner, metres over the foot of the pale front */
    var P0 = [[[.77, .3], [2.39, .3], [2.42, 3.6], [3.85, 3.64], [4.71, 4.01], [5.22, 4.82], [5.53, 6.02], [5.7, 7.38], [5.62, 8.85], [5.24, 9.99], [4.43, 10.78], [3.2, 11.05], [.77, 11.05]], [[2.5, 6.18], [3.54, 6.2], [3.96, 6.55], [4.13, 7.4], [3.95, 8.15], [3.31, 8.45], [2.5, 8.45]]],
      I0 = [[[6.62, .3], [8.34, .3], [8.34, 11.05], [6.62, 11.05]]],
      N0 = [[[9.58, .3], [11.16, .3], [11.26, 5.76], [13.1, .3], [14.72, .3], [14.72, 11.05], [13.15, 11.05], [13.11, 5.32], [11.2, 11.05], [9.58, 11.05]]],
      B0 = [[[15.86, .32], [18.7, .32], [19.52, .6], [20.14, 1.22], [20.55, 2.34], [20.68, 3.76], [20.51, 4.97], [19.98, 5.85], [20.37, 7.49], [20.44, 8.66], [20.26, 9.8], [19.66, 10.7], [18.7, 11.05], [15.86, 11.05]],
        [[17.53, 2.81], [18.5, 2.83], [18.94, 3.08], [19.1, 3.75], [19.03, 4.46], [18.59, 4.82], [17.53, 4.82]], [[17.53, 6.72], [18.29, 6.72], [18.69, 6.87], [18.92, 7.43], [18.9, 8.15], [18.5, 8.58], [17.53, 8.58]]],
      A0 = [[[21.08, .35], [22.71, .35], [22.93, 1.85], [24.63, 1.85], [24.84, .35], [26.54, .35], [24.65, 11.05], [22.9, 11.05]], [[23.38, 4.05], [24.19, 4.05], [23.79, 6.39]]],
      L0 = [[[27.1, .4], [31.18, .4], [31.18, 3.28], [28.8, 3.28], [28.8, 11.05], [27.1, 11.05]]],
      L1 = [[[31.96, .4], [36.05, .4], [36.05, 3.31], [33.65, 3.31], [33.65, 11.05], [31.96, 11.05]]],
      WORD = [P0, I0, N0, B0, A0, L0, L1];

    /* ================= the hall ================= */
    /* the outline, 0.6 m outside the map's on every side (1.1 m on the west): the Strip's landscape puts a lit glass band round this block (it takes it for an airport
       building), 0.3 m out and 2.6 to 5.4 m up, and a model cannot take it away: it disappears inside these walls */
    var NW = [-36.6, 18.5], SW = [-36, -19.5], SE = [36, -18.4], NE = [35.5, 19.5], H = 15.05, ZF = 3.35, IN = 1.9;
    var WALL = P('#97979a', .02), PALE = P('#a3a49e', .03), SOF = P('#4c4c48', .05), DARK = P('#34352f', .03), RED = P('#7a1b20', .05, '#ff5a50'), HALO = P('#d4dbe2', .55, '#f4f8ff'),
      GLASS = P('#14181a', .02), WARM = P('#5a4a30', .35, '#ffd9a0'), DOOR = P('#4a4b45', .02);
    var wl = Math.hypot(SW[0] - NW[0], SW[1] - NW[1]), dx = (SW[0] - NW[0]) / wl, dy = (SW[1] - NW[1]) / wl, W = [dy, -dx, 0];   // W: out of the west front
    if (W[0] > 0) W = [-W[0], -W[1], 0];
    function west(n) { return function (u) { return [NW[0] + dx * u + W[0] * n, NW[1] + dy * u + W[1] * n]; }; }
    var bnw = west(-IN)(0), bsw = west(-IN)(wl), body = [bnw, bsw, SE, NE], k = wl / 36.8;
    R.walls(body, 0, H, WALL, 0);
    var inn = K.offset(body, .4); R.band(body, inn, H, H, PALE); R.walls(inn.slice().reverse(), H - .8, H, WALL, H - .8);
    R.asRoof(function () { R.cap(inn, [], H - .8, P('#6f6d68', .02)); });
    /* the pale front hangs out over the entrance */
    var front = [NW, SW, bsw, bnw];
    R.walls(front, ZF, H, PALE, ZF); R.cap(front, [], H + .02, PALE); R.facePoly(front.map(function (p) { return [p, ZF]; }), SOF, { down: true });
    WORD.forEach(function (g) {
      var s = g.map(function (r) { return map(r, function (p) { return [p[0] * k, p[1] + ZF]; }); });
      flat(K.offset(K.orient(s[0], true), -.16), null, west(.04), W, HALO); flat(s[0], s.slice(1), west(.1), W, RED);
      s.slice(1).forEach(function (h) { flat(K.offset(K.orient(h, true), .13), null, west(.12), W, PALE); });
    });
    box4(.1, wl - .1, 2.5, ZF, west(-.3), W, SOF); [.1, wl - .1].forEach(function (u) { R.facePoly([[west(-.3)(u), 2.5], [west(-IN)(u), 2.5], [west(-IN)(u), ZF], [west(-.3)(u), ZF]], SOF, { toward: [u > 1 ? dx : -dx, u > 1 ? dy : -dy, 0] }); });   // a dark lip under the front: hides the foot of that glass band
    /* under it: dark wall, glazed entrance, two plain doors */
    box4(0, wl, 0, ZF, west(.04 - IN), W, DARK); box4(16 * k, 24.3 * k, 0, 2.6, west(.1 - IN), W, GLASS);
    for (i = 0; i < 4; i++) box4((16.3 + i * 2) * k, (17.9 + i * 2) * k, .1, 2.5, west(.14 - IN), W, WARM);
    box4(31.5 * k, 34.1 * k, 0, 2.3, west(.1 - IN), W, DOOR); box4(2.2 * k, 4.2 * k, 0, 2.3, west(.1 - IN), W, DOOR);

    /* ================= the tall sign: u metres east of its column of circles, z over the ground, n toward the south ================= */
    var SX = -148, SY = 11, S = [0, -1, 0], N = [0, 1, 0];
    function sg(n) { return function (u) { return [SX + u, SY - n]; }; }
    function rim(ring, n0, n1, L) { var r = K.orient(ring.slice(), true), m = r.length; for (var j = 0; j < m; j++) { var a = r[j], b = r[(j + 1) % m]; R.facePoly([[sg(n0)(a[0]), a[1]], [sg(n0)(b[0]), b[1]], [sg(n1)(b[0]), b[1]], [sg(n1)(a[0]), a[1]]], L, { toward: [b[1] - a[1], 0, a[0] - b[0]] }); } }
    function disc(u, z, r, m) { var o = []; for (var j = 0; j < m; j++) { var a = j / m * 6.28319; o.push([u + r * Math.cos(a), z + r * Math.sin(a)]); } return o; }
    var SRED = P('#94181f', .1, '#ff5a50'), SREDD = P('#74131a', .04), YEL = P('#c89a10', .45, '#ffd850'), RIB = P('#7e6310', .05), BLUE = P('#173f7c', .06), BLUED = P('#12305f', .04), BOX = P('#122a80', .08), FACE = P('#a4aeba', .4, '#eef4ff'),
      NAVY = P('#26246a', .04), WHITE = P('#c4cad2', .7, '#f4f8ff'), EDGE = P('#26272c', .02), LED = P('#141618', 0), GOLD = P('#a8880e', .12), GOLDD = P('#3a3524', .02);
    var PANEL = [[-2.15, 13.24], [-2.54, 13], [-2.62, 12.65], [-2.47, 12.29], [-2.08, 11.91], [-.95, 11.39], [.11, 10.98], [1.6, 10.68], [3.25, 10.45], [5.17, 10.25], [7.8, 10.19], [9.15, 10.23], [10.14, 10.45], [10.57, 10.78], [10.6, 11.14], [10.32, 11.58], [9.24, 12.4], [8.74, 12.85], [8.64, 13.47], [8.78, 14.03], [9.41, 14.77], [9.74, 15.4], [9.72, 16.05], [9.35, 16.33],
        [8.51, 16.39], [7.48, 16.35], [6.32, 16.26], [4.87, 16.04], [3.45, 15.71], [1.8, 15.23], [.85, 14.96], [-.2, 14.54], [-.97, 14.17], [-1.6, 13.7]],
      ARROW = [[-2.5, 13.25], [-3.01, 13.07], [-3.39, 12.69], [-3.6, 12.2], [-3.64, 11.61], [-3.53, 11.09], [-3.26, 10.45], [-2.88, 9.96], [-2.41, 9.53], [-1.89, 9.21], [-1.29, 8.95], [.6, 8.18], [2.42, 7.7], [4.23, 7.46], [6.08, 7.26], [8.53, 7.1], [8.62, 6.91], [8.54, 6.16], [8.7, 6.07], [11.21, 8.24], [9.28, 10.07], [9.12, 9.98], [9.06, 9.18], [7.95, 9.16], [6.26, 9.26], [4.35, 9.39],
        [2.34, 9.68], [.98, 9.95], [-.99, 10.63], [-1.67, 10.94], [-2.24, 11.38], [-2.61, 11.93], [-2.74, 12.64]],
      YELLOW = [[-3.02, 12.6], [-3.29, 12.17], [-3.35, 11.57], [-3.25, 11.16], [-2.98, 10.69], [-2.57, 10.26], [-1.98, 9.83], [-1.43, 9.5], [-.89, 9.24], [.7, 8.5], [2.42, 7.99], [4.25, 7.74], [6.11, 7.56], [8.9, 7.38], [8.85, 6.62], [10.79, 8.22], [9.42, 9.51], [9.36, 8.84], [7.91, 8.87], [6.23, 8.95], [4.33, 9.11], [2.34, 9.4], [.86, 9.7], [-.95, 10.3], [-1.78, 10.7], [-2.35, 11.1], [-2.74, 11.62], [-2.99, 12.21]],
      FRAME = [[1.35, 2.95], [1.6, 2.8], [7.75, 2.55], [8, 2.75], [8.12, 6.5], [7.92, 6.72], [1.4, 7.3], [1.16, 7.12]], BLU = [[1.62, 3.08], [7.72, 2.84], [7.86, 6.46], [1.42, 7.02]];
    /* the steel: one thick post, two thin ones, a brace */
    var pc = sg(-.85)(-1.75); R.lathe(pc[0], pc[1], [[.64, 0], [.64, 5.6], [.57, 5.7], [.57, 15.3]], 14, BLUE); R.cap(K.circle(pc[0], pc[1], .57, 14), [], 15.3, BLUED);
    [2.75, 6.25].forEach(function (u) { var q = sg(-.85)(u); R.member([q[0], q[1], 6.8], [q[0], q[1], 10.5], .42, .42, BLUE); });
    var q0 = sg(-.85)(-1.4), q1 = sg(-.85)(2.3); R.member([q0[0], q0[1], 6.7], [q1[0], q1[1], 10.5], .42, .42, BLUE);
    /* red panel, arrow, screen box: both faces as pictured (the north face in the picture of June 2026: the same shapes, so the arrow points to the hall from both sides) */
    [[PANEL, -1.7], [ARROW, -1.5]].forEach(function (e) { flat(e[0], null, sg(0), S, SRED); flat(e[0], null, sg(e[1]), N, SRED); rim(e[0], 0, e[1], SREDD); });
    flat(YELLOW, null, sg(.04), S, YEL); flat(YELLOW, null, sg(-1.54), N, YEL);
    for (i = 0; i < 13; i++) { var ru = 1.6 + i * .56, za = 8.02 - (ru - 2.42) * .1, zb = 9.38 - (ru - 2.34) * .115; if (ru > 3.5) { za = 7.86 - (ru - 3.5) * .085; zb = 9.2 - (ru - 3.5) * .07; } box4(ru, ru + .05, za + .1, zb - .06, sg(.07), S, RIB); box4(ru, ru + .05, za + .1, zb - .06, sg(-1.57), N, RIB); }
    flat(FRAME, null, sg(0), S, SRED); flat(FRAME, null, sg(-1.8), N, SRED); rim(FRAME, 0, -1.8, SREDD); flat(BLU, null, sg(.04), S, BOX); flat(BLU, null, sg(-1.84), N, BOX);
    box4(1.62, 7.7, 3.2, 6.45, sg(.16), S, LED); rim([[1.62, 3.2], [7.7, 3.2], [7.7, 6.45], [1.62, 6.45]], .04, .16, EDGE); box4(1.62, 7.7, 3.2, 6.45, sg(-1.96), N, LED); rim([[1.62, 3.2], [7.7, 3.2], [7.7, 6.45], [1.62, 6.45]], -1.84, -1.96, EDGE);
    /* HALL OF FAME, on both faces; on the north face the words stand 9.85 m less the south face's distance */
    var AH = [[-.68, 0], [-.27, 0], [-.18, .28], [.36, .28], [.45, 0], [.86, 0], [.27, 1.61], [-.09, 1.61]], AC = [[-.07, .58], [.25, .58], [.09, 1.08]], LH = [[0, 0], [1.04, 0], [1.04, .42], [.45, .42], [.45, 1.64], [0, 1.64]],
      OF = [[0, 0], [.36, 0], [.36, .36], [.75, .36], [.75, .7], [.36, .7], [.36, .89], [.79, .89], [.79, 1.25], [0, 1.25]];
    function put(l, u, z) { return map(l, function (p) { return [p[0] + u, p[1] + z]; }); }
    [[[[1.33, 13.2], [1.75, 13.2], [1.75, 13.81], [2.17, 13.81], [2.17, 13.2], [2.6, 13.2], [2.6, 14.82], [2.17, 14.82], [2.17, 14.26], [1.75, 14.26], [1.75, 14.82], [1.33, 14.82]]], [put(AH, 3.36, 13.22), put(AC, 3.36, 13.22)], [put(LH, 4.27, 13.22)], [put(LH, 5.35, 13.23)],
      [disc(7.23, 14.31, .62, 16), disc(7.23, 14.31, .27, 10)], [put(OF, 7.88, 13.69)],
      [[[1.33, 11.22], [1.75, 11.22], [1.75, 11.71], [2.22, 11.71], [2.22, 12.14], [1.75, 12.14], [1.75, 12.41], [2.3, 12.41], [2.3, 12.83], [1.33, 12.83]]], [put(AH, 3, 11.22), put(AC, 3, 11.22)],
      [[[3.95, 11.22], [4.4, 11.22], [4.42, 11.93], [4.73, 11.62], [5.01, 11.93], [4.99, 11.22], [5.45, 11.22], [5.47, 12.84], [4.74, 12.22], [3.97, 12.84]]], [[[5.76, 11.23], [6.81, 11.23], [6.81, 11.67], [6.22, 11.67], [6.22, 11.85], [6.79, 11.85], [6.79, 12.25], [6.26, 12.25], [6.26, 12.45], [6.8, 12.45], [6.8, 12.85], [5.78, 12.85]]]
    ].forEach(function (g) { flat(K.offset(K.orient(g[0], true), -.06), null, sg(.16), S, EDGE); flat(g[0], g.slice(1), sg(.22), S, WHITE);
      var b = g.map(function (h) { return K.orient(map(h, function (p) { return [9.85 - p[0], p[1]]; }), true); }); flat(K.offset(b[0], -.06), null, sg(-1.86), N, EDGE); flat(b[0], b.slice(1), sg(-1.92), N, WHITE); });
    /* PINBALL in its seven circles, 44 feet from top to bottom; the second column behind carries the same letters for the north face */
    WORD.forEach(function (g, j) {
      var z = 4.94 + (6 - j) * 1.905, d = disc(0, z, .99, 20), u0 = 1e9, u1 = -1e9; g[0].forEach(function (p) { u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); });
      var w = j === 1 ? .38 : j > 4 ? .95 : 1.14, f = function (p) { return [((p[0] - u0) / (u1 - u0) - .5) * w, z + ((p[1] - .3) / 10.75 - .5) * .94]; }, r = g.map(function (h) { return map(h, f); });
      flat(d, null, sg(.3), S, BLUE); rim(d, .3, -.25, BLUED); flat(d, null, sg(-.25), N, BLUED); flat(disc(0, z, .85, 20), null, sg(.33), S, FACE);
      flat(K.offset(K.orient(r[0], true), -.05), null, sg(.38), S, WHITE); flat(r[0], r.slice(1), sg(.42), S, NAVY);
      flat(d, null, sg(-2.1), N, BLUE); rim(d, -1.6, -2.1, BLUED); flat(d, null, sg(-1.6), S, BLUED); flat(disc(0, z, .85, 16), null, sg(-2.13), N, FACE);
      var b = r.map(function (h) { return K.orient(map(h, function (p) { return [-p[0], p[1]]; }), true); }); flat(K.offset(b[0], -.05), null, sg(-2.18), N, WHITE); flat(b[0], b.slice(1), sg(-2.22), N, NAVY);
    });
    /* the stars: four on each face, at the same places */
    function star(u, z, r, n, to, L) { var o = []; for (var j = 0; j < 16; j++) { var a = j / 16 * 6.28319, q = j % 2 ? .2 * r : j % 4 ? .62 * r : r; o.push([u + q * Math.cos(a), z + q * Math.sin(a)]); } flat(o, null, sg(n), to, L);
      for (j = 0; j < 8; j++) { a = j / 8 * 6.28319; q = j % 2 ? .62 * r : r; var c = [u + q * Math.cos(a), z + q * Math.sin(a)], b = r * .075; flat([[c[0] - b, c[1] - b], [c[0] + b, c[1] - b], [c[0] + b, c[1] + b], [c[0] - b, c[1] + b]], null, sg(n + (to === S ? .02 : -.02)), to, L); } }
    [[-1.63, 13.02, .86], [4.37, 15.92, .87], [9.54, 15.48, 1.38], [9.78, 11.01, .86]].forEach(function (s, j) { star(s[0], s[1], s[2], .5, S, GOLD); star(s[0], s[1], s[2], .42, N, GOLDD); star(s[0], s[1], s[2], -2.2, N, GOLD); star(s[0], s[1], s[2], -2.12, S, GOLDD); });
    return R.finish();
  }
});
})();
