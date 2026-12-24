/* Landmark: the feathered sign of Buffalo Bill's, Primm (89019). Not a project: no dot, no card.
   Shapes, colors and words read by us from a photograph of 10 March 2022; place and turn worked out from three photographs (models/notes-zip-w29-b.md).
   The house is closed: the paint is unlit, nothing glows. The back, which no photograph shows, is plain.
   Drawn in the plane of the sign: u = meters to the right as one stands before it, z = height, d = meters toward the viewer. */
(function () {
'use strict';
VDMModels.define('L-primm-sign', {
  name: 'Buffalo Bill\'s sign',
  category: 'Tourism',
  lng: -115.386858, lat: 35.614847,
  clear: 0, rot: 0,
  note: 'The feathered sign as photographed on 10 March 2022, about 33 m high. Place good to about 10 m, turn to about 5 degrees, size to about a tenth. Unlit. The back is plain: no photograph shows it.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b0aca2', glass: '#2a2c31', coat: .3, light: '#ffd9a0' } });
    var P = R.L.paint, i, k;
    var PLUM = P('#74354a', .01), ORANGE = P('#b4592c', .01), YELLOW = P('#bf9f33', .01), BLUE = P('#6388a8', .01), WHITE = P('#bfbcb4', .01), LILAC = P('#7f7289', .01), NAVY = P('#2c3340', .01),
      BOARD = P('#74291c', .01), EDGE = P('#4a1a13', .01), RED = P('#9c241e', .01), ARCH = P('#9c3320', .01), CREAM = P('#c9c0a2', .01), DARK = P('#322d2e', .01), BACK = P('#5a2620', .01),
      HAIR = P('#46331f', .01), TAN = P('#94784f', .01), HORN = P('#a99b7e', .01), NOSE = P('#a08e63', .01), BLACK = P('#221c17', .01), BROWN = P('#7d5a3a', .01), DRUM = P('#a5803f', .01), SHED = P('#8f8c80', .01), ROOF = P('#3c3a38', .01);
    var A = 206 * Math.PI / 180, nx = Math.sin(A), ny = Math.cos(A), rx = -ny, ry = nx, ROT = Math.atan2(ry, rx);
    function pt(u, z, d) { return [[u * rx + d * nx, u * ry + d * ny], z]; }
    function poly(p, d, L, back) { R.facePoly(p.map(function (q) { return pt(q[0], q[1], q[2] == null ? d : d + q[2]); }), L, { toward: back ? [-nx, -ny, 0] : [nx, ny, 0] }); }
    function flat(p, holes, d, L, back) { K.triangulate(p, holes || []).forEach(function (t) { poly(t, d, L, back); }); }
    function rim(p, d0, d1, L) { p.forEach(function (a, m) { var b = p[(m + 1) % p.length], cx = 0, cz = 0; p.forEach(function (q) { cx += q[0] / p.length; cz += q[1] / p.length; });
      var du = b[1] - a[1], dz = a[0] - b[0], s = K.ccw(p) ? 1 : -1; R.facePoly([pt(a[0], a[1], d0), pt(b[0], b[1], d0), pt(b[0], b[1], d1), pt(a[0], a[1], d1)], L, { toward: [du * s * rx, du * s * ry, dz * s] }); }); }
    function box(u0, u1, z0, z1, d0, d1, L, T) { var c = pt((u0 + u1) / 2, 0, (d0 + d1) / 2)[0]; R.box(c[0], c[1], z0, u1 - u0, d1 - d0, z1 - z0, ROT, L, T || L); }
    K.ccw = K.ccw || function (p) { var s = 0; p.forEach(function (a, m) { var b = p[(m + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return s > 0; };
    var F = .9;                                                                                      // half the depth of the sign

    /* ---- the feathers: tips from the middle of the crown down to the last one hanging inside the leg ---- */
    var TIP = [[0, 32.6], [1.56, 32.5], [3.03, 32.2], [4.33, 31.7], [5.34, 30.9], [6.21, 30.05], [6.93, 29], [7.36, 27.8], [7.62, 26.5], [7.69, 25], [7.48, 23.9], [7.2, 22.9], [6.76, 21.9], [6.59, 21], [6.45, 20.1],
      [6.35, 19.1], [6.3, 18], [6.3, 16.9], [6.35, 15.6], [6.4, 14.3], [6.45, 12.9], [6.45, 11.5], [6.4, 10], [6.35, 8.4], [6.2, 6.7], [5.7, 5.2], [4.8, 4.2], [3.7, 3.2]], N = TIP.length, BASE = [];
    // where the feathers grow from: the red arch down to its end, then the inner edge of the leg
    for (i = 0; i <= N; i++) { if (i <= 13) { var t = (i - .5) / 12.5 * Math.PI / 2 * 1.05; BASE.push([Math.sin(t) * 4.5, 20.9 + Math.cos(t) * 4.25]); } else { var s = (i - 13) / (N - 13); BASE.push([4.5 - 1.5 * Math.min(1, s * 1.6), 20.4 - 11.2 * Math.pow(s, .9)]); } }
    function mix(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    var VAL = []; for (i = 0; i <= N; i++) { var a0 = i ? TIP[i - 1] : [-TIP[1][0], TIP[1][1]], a1 = i < N ? TIP[i] : [3, 4.6], m0 = mix(a0, a1, .5); if (!i) m0 = [-.78, 32.45]; VAL.push(mix(m0, BASE[i], i > 23 ? .22 : .11)); }
    var CROWN = [[0, PLUM], [.11, ORANGE], [.2, YELLOW], [.31, BLUE], [.49, WHITE], [.79, LILAC], [.9, NAVY], [1]], LEG = [[0, ORANGE], [.07, YELLOW], [.2, BLUE], [.38, WHITE], [.76, LILAC], [.89, NAVY], [1]], LOW = [[0, YELLOW], [.06, BLUE], [.2, WHITE], [.62, LILAC], [.76, NAVY], [1]];
    function feather(i, e) {
      var B = i < 13 ? CROWN : i < 24 ? LEG : LOW, b0 = BASE[i], b1 = BASE[i + 1], v0 = VAL[i], v1 = VAL[i + 1], bm = mix(b0, b1, .5), tp = TIP[i], M = function (q, d) { return [q[0] * e, q[1], d]; };
      for (var k = 0; k < B.length - 1; k++) { var f0 = B[k][0], f1 = B[k + 1][0], L = B[k][1];
        var h0 = .32 * Math.min(1, f0 * 2.5), h1 = .32 * Math.min(1, f1 * 2.5);
        poly([M(mix(b0, v0, f0), 0), M(mix(bm, tp, f0), h0), M(mix(bm, tp, f1), h1), M(mix(b0, v0, f1), 0)], F, L);
        poly([M(mix(bm, tp, f0), h0), M(mix(b1, v1, f0), 0), M(mix(b1, v1, f1), 0), M(mix(bm, tp, f1), h1)], F, L); }
      // the plain back and the thickness between the two faces
      poly([M(b0, 0), M(v0, 0), M(tp, 0), M(v1, 0), M(b1, 0)], -F, BACK, true);
      [[v0, tp], [tp, v1]].forEach(function (g) { var a = M(g[0], 0), b = M(g[1], 0), n = [b[1] - a[1], a[0] - b[0]], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 18], sg = n[0] * c[0] + n[1] * (i > 23 ? -1 : i > 12 ? 0 : 1) * Math.abs(c[1]) < 0 ? -1 : 1;
        R.facePoly([pt(a[0], a[1], -F), pt(b[0], b[1], -F), pt(b[0], b[1], F), pt(a[0], a[1], F)], NAVY, { toward: [n[0] * sg * rx, n[0] * sg * ry, n[1] * sg] }); });
    }
    for (i = 0; i < N; i++) { feather(i, 1); if (i) feather(i, -1); }

    /* ---- the red arch, the two posts, the drums they stand on, the little shed between ---- */
    function arc(r0, r1, d, L, back) { for (var j = 0; j < 14; j++) { var a = (-96 + j * 192 / 14) * Math.PI / 180, b = (-96 + (j + 1) * 192 / 14) * Math.PI / 180, q = function (t, r) { return [Math.sin(t) * r * 1.03, 20.9 + Math.cos(t) * r * .97]; }; poly([q(a, r0), q(b, r0), q(b, r1), q(a, r1)], d, L, back); } }
    arc(3.35, 4.4, F + .1, ARCH); arc(4.4, 4.62, F + .14, CREAM); arc(3.35, 4.6, -F, BACK, true);
    for (i = 0; i < 14; i++) { var u0 = (-96 + i * 192 / 14) * Math.PI / 180, u1 = (-96 + (i + 1) * 192 / 14) * Math.PI / 180, a = [Math.sin(u0) * 3.45, 20.9 + Math.cos(u0) * 3.25], b = [Math.sin(u1) * 3.45, 20.9 + Math.cos(u1) * 3.25]; R.facePoly([pt(a[0], a[1], -F), pt(b[0], b[1], -F), pt(b[0], b[1], F + .1), pt(a[0], a[1], F + .1)], DARK, { toward: [-(a[0] + b[0]) * rx, -(a[0] + b[0]) * ry, 41.8 - a[1] - b[1]] }); }
    [1, -1].forEach(function (e) {
      var q0 = e > 0 ? 2.75 : -3.5; box(q0, q0 + .75, 4, 20.6, -F, F - .1, DARK);
      var c = pt(e * 4.55, 0, 0)[0]; R.cyl(c[0], c[1], .62, 0, 12, 8, BROWN); R.cyl(c[0], c[1], 1.15, -1, 1.9, 12, DRUM); R.cyl(c[0], c[1], 1.18, 1.9, 2.6, 12, WHITE, WHITE);
      for (i = 0; i < 12; i++) { var g = i / 12 * 6.2832, h = g + .26, w = function (t, z) { return [[c[0] + Math.cos(t) * 1.19, c[1] + Math.sin(t) * 1.19], z]; }; R.facePoly([w(g, 1.95), w(h, 1.35), w(h + .26, 1.95)], WHITE, { from: [c[0], c[1], 1.6] }); }
    });
    box(-3.2, 3.2, -1, 2.45, -1.2, 1.2, SHED); box(-3.4, 3.4, 2.45, 2.65, -1.4, 1.4, ROOF); box(.6, 1.8, 0, 2.1, 1.2, 1.24, BLACK);

    /* ---- the head of the buffalo: a few flat shapes, read from the picture (its own grid: 1 = 1/90 m) ---- */
    function H(p) { return p.map(function (q) { return [(q[0] - 755) * .01117, 33 - .0105 * q[1]]; }); }
    var DISC = []; for (i = 0; i <= 18; i++) { var th = (-125 + i * 250 / 18) * Math.PI / 180; DISC.push([755 + Math.sin(th) * 292, 1160 - Math.cos(th) * 290]); }
    DISC = DISC.concat([[880, 1440], [850, 1500], [775, 1592], [735, 1575], [675, 1500], [640, 1440]]);
    var D1 = H(DISC), D2 = H(DISC.map(function (q) { return [755 + (q[0] - 755) * .935, 1190 + (q[1] - 1190) * .935]; })), D3 = F + .45;
    flat(D1, [], D3, BOARD); rim(D1, -.6, D3, EDGE); flat(D1, [], -.6, BACK, true); flat(D2, [], D3 + .05, CREAM);
    [[HAIR, .1, [[600, 1010], [640, 955], [750, 930], [870, 945], [925, 1010], [985, 1100], [1003, 1185], [975, 1270], [935, 1340], [905, 1420], [860, 1480], [790, 1565], [735, 1560], [680, 1500], [640, 1430], [590, 1395], [545, 1330], [515, 1250], [500, 1170], [530, 1110], [585, 1070]]],
      [TAN, .15, [[650, 1010], [700, 965], [770, 955], [860, 1000], [850, 1090], [790, 1150], [755, 1130], [700, 1160], [670, 1100]]], [NOSE, .15, [[705, 1205], [765, 1185], [780, 1280], [815, 1320], [790, 1375], [700, 1375], [688, 1325], [715, 1280]]],
      [BLACK, .17, [[690, 1380], [800, 1380], [860, 1430], [840, 1470], [750, 1480], [670, 1465], [650, 1425]]], [TAN, .17, [[660, 1475], [750, 1485], [845, 1475], [780, 1560], [735, 1550]]],
      [TAN, .13, [[590, 1290], [630, 1300], [670, 1370], [620, 1370]]], [TAN, .13, [[840, 1290], [900, 1300], [880, 1370], [830, 1380]]],
      [HORN, .2, [[582, 985], [525, 1030], [512, 1090], [550, 1140], [612, 1160], [600, 1118], [562, 1080], [560, 1030]]], [HORN, .2, [[918, 965], [978, 1000], [992, 1060], [960, 1110], [880, 1135], [900, 1093], [940, 1060], [945, 1010]]],
      [BLACK, .17, [[625, 1190], [690, 1200], [685, 1240], [630, 1235]]], [BLACK, .17, [[815, 1185], [880, 1175], [870, 1225], [820, 1225]]], [WHITE, .2, [[645, 1198], [665, 1200], [664, 1226], [644, 1224]]], [WHITE, .2, [[828, 1190], [848, 1188], [848, 1214], [828, 1216]]]
    ].forEach(function (q) { flat(H(q[2]), [], D3 + q[1], q[0]); });
    // the two round plates with a small buffalo
    var BUF = [[-.6, .12], [-.38, .32], [-.05, .4], [.25, .34], [.55, .2], [.62, -.1], [.5, -.42], [.38, -.12], [.1, -.14], [-.1, -.5], [-.2, -.14], [-.42, -.45], [-.62, -.2]];
    [1, -1].forEach(function (e) { var c = [e * 4.62, 19.75], ring = K.circle(c[0], c[1], .97, 14); flat(ring, [], F + .5, BOARD); rim(ring, F - .1, F + .5, EDGE); flat(K.circle(c[0], c[1], .8, 14), [], F + .54, WHITE);
      flat(BUF.map(function (q) { return [c[0] - e * q[0], c[1] + q[1]]; }), [], F + .58, P('#6b1f2c', .01)); });

    /* ---- the boards. The letters of the name are drawn from the picture: thick, with slab feet ---- */
    var GL = {
      B: [.78, [[0, 0], [.6, 0], [.73, .08], [.78, .25], [.72, .43], [.6, .52], [.7, .61], [.73, .77], [.67, .93], [.55, 1], [0, 1], [0, .9], [.08, .88], [.08, .12], [0, .1]], [[[.3, .59], [.3, .89], [.45, .88], [.51, .74], [.45, .6]], [[.3, .11], [.3, .47], [.47, .45], [.55, .28], [.48, .13]]]],
      U: [.76, [[0, 1], [0, .9], [.07, .87], [.07, .3], [.14, .08], [.3, -.02], [.5, -.02], [.64, .1], [.69, .3], [.69, .87], [.76, .9], [.76, 1], [.46, 1], [.46, .9], [.54, .87], [.54, .3], [.48, .15], [.37, .12], [.3, .18], [.28, .3], [.28, .87], [.35, .9], [.35, 1]]],
      F: [.68, [[0, 0], [.4, 0], [.4, .1], [.3, .12], [.3, .44], [.42, .44], [.46, .33], [.54, .33], [.54, .68], [.46, .68], [.42, .57], [.3, .57], [.3, .87], [.5, .87], [.6, .68], [.68, .68], [.68, 1], [0, 1], [0, .9], [.08, .88], [.08, .12], [0, .1]]],
      A: [.86, [[0, 0], [.3, 0], [.3, .09], [.21, .11], [.25, .26], [.52, .26], [.56, .11], [.48, .09], [.48, 0], [.86, 0], [.86, .09], [.79, .11], [.54, 1], [.32, 1], [.08, .11], [0, .09]], [[[.28, .38], [.385, .74], [.49, .38]]]],
      L: [.7, [[0, 0], [.7, 0], [.7, .36], [.62, .36], [.52, .13], [.3, .12], [.3, .88], [.4, .9], [.4, 1], [0, 1], [0, .9], [.08, .88], [.08, .12], [0, .1]]],
      I: [.4, [[0, 0], [.4, 0], [.4, .1], [.31, .12], [.31, .88], [.4, .9], [.4, 1], [0, 1], [0, .9], [.09, .88], [.09, .12], [0, .1]]],
      S: [.7, [[0, .3], [0, 0], [.08, 0], [.12, .07], [.3, -.02], [.5, 0], [.65, .12], [.7, .28], [.64, .43], [.5, .54], [.28, .66], [.24, .77], [.3, .88], [.42, .89], [.52, .8], [.56, .7], [.64, .7], [.64, 1], [.56, 1], [.52, .95], [.38, 1.02], [.2, .99], [.07, .87], [.04, .72], [.1, .57], [.24, .46], [.44, .35], [.5, .24], [.42, .12], [.28, .1], [.16, .16], [.08, .3]]],
      '\'': [.3, [[.05, .62], [.18, .7], [.26, .84], [.24, .97], [.12, 1], [.02, .93], [.03, .83], [.12, .8], [.12, .73]]]
    };
    GL.O = [.72, K.circle(.36, .5, .5, 16).map(function (q) { return [.36 + (q[0] - .36) * .74, q[1]]; }), [K.circle(.36, .5, .36, 12).map(function (q) { return [.36 + (q[0] - .36) * .5, q[1]]; }).reverse()]];
    function U(x) { return (x - 750) * .01156; } function Z(y) { return 17.48 - .01087 * y; }
    function word(list, d) { list.forEach(function (q) { var g = GL[q[0]], u0 = U(q[1]), w = (U(q[2]) - u0) / g[0], z0 = Z(q[4]), h = Z(q[3]) - z0, f = function (p) { return p.map(function (v) { return [u0 + v[0] * w, z0 + v[1] * h]; }); }; flat(f(g[1]), (g[2] || []).map(f), d, WHITE); }); }
    function board(p, d0, d1, L, E) { var q = p.map(function (v) { return [U(v[0]), Z(v[1])]; }); flat(q, [], d1, L); rim(q, d0, d1, E); flat(q, [], d0, E, true); }
    var BD = F + .75, TAIL = function (x, y, k) { return [[x + 10 * k, y - 62 * k], [x + 60 * k, y - 62 * k], [x + 30 * k, y - 35 * k], [x - 2 * k, y - 20 * k], [x - 8 * k, y + 10 * k], [x + 20 * k, y + 22 * k], [x + 45 * k, y + 5 * k], [x + 62 * k, y + 8 * k], [x + 48 * k, y + 42 * k], [x + 12 * k, y + 52 * k], [x - 30 * k, y + 36 * k], [x - 44 * k, y], [x - 28 * k, y - 38 * k]]; };
    board([[86, 385], [100, 340], [160, 318], [165, 250], [150, 150], [165, 118], [270, 112], [330, 140], [1040, 138], [1060, 108], [1100, 108], [1130, 130], [1190, 88], [1240, 80], [1300, 100], [1340, 160], [1350, 240], [1335, 320], [1290, 372], [1230, 386], [1150, 372], [600, 386], [240, 392], [215, 440], [160, 466], [105, 440]], -F - .6, BD, BOARD, EDGE);
    word([['B', 165, 338, 128, 364], ['U', 350, 500, 152, 372], ['F', 520, 660, 150, 364], ['F', 676, 812, 150, 364], ['A', 778, 984, 146, 364], ['L', 986, 1134, 128, 364], ['O', 1136, 1326, 98, 368]], BD + .06);
    flat(TAIL(146, 392, 1).map(function (v) { return [U(v[0]), Z(v[1])]; }).reverse(), [], BD + .06, WHITE);
    board([[285, 735], [310, 685], [358, 668], [360, 600], [340, 510], [360, 462], [450, 455], [520, 482], [860, 484], [880, 452], [930, 452], [975, 474], [1050, 446], [1100, 460], [1118, 540], [1142, 640], [1120, 715], [1060, 742], [440, 742], [415, 800], [350, 820], [300, 790]], -F - .6, BD, BOARD, EDGE);
    word([['B', 366, 540, 474, 716], ['I', 550, 628, 498, 716], ['L', 650, 790, 500, 716], ['L', 797, 942, 500, 716], ['\'', 884, 950, 476, 720], ['S', 952, 1120, 470, 716]], BD + .06);
    flat(TAIL(346, 744, .96).map(function (v) { return [U(v[0]), Z(v[1])]; }).reverse(), [], BD + .06, WHITE);
    box(-5.55, 5.55, 6.95, 8.3, -F - .5, BD - .1, CREAM); poly([[-5.47, 7.05], [5.47, 7.05], [5.47, 8.2], [-5.47, 8.2]], BD - .06, RED); poly([[-5.47, 7.05], [5.47, 7.05], [5.47, 8.2], [-5.47, 8.2]], -F - .54, BACK, true);
    [['RESORT', -3, 4.55], ['CASINO', 2.95, 4.35]].forEach(function (q) { var c = pt(q[1], 7.62, BD - .02); R.text([c[0][0], c[0][1], c[1]], [rx, ry, 0], [0, 0, 1], q[2] * 1.12, 1.35, { name: q[0], style: 'painted', albedo: '#c4c1b8' }); });
    flat(K.circle(-.12, 7.62, .17, 8), [], BD - .02, WHITE);

    var r = R.finish();
    r.plants = [K.circle(0, 0, 9, 10)];
    return r;
  }
});
})();
