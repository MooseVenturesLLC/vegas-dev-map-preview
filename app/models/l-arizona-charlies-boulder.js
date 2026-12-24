/* Landmark: Arizona Charlie's Boulder, 4575 Boulder Highway, 89121 (hotel 1991, casino 2000, front enlarged 2006): the gabled entrance hall with the lit name, the long two storey front, the stepped casino behind it, the garage, the three storey hotel houses (there is NO hotel tower), the road sign on Boulder Highway.
   Sources, cameras, every figure and its error: models/notes-arizona-charlies-boulder.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24.
   - After published pictures (for measuring only, not kept in the project): the front, the entrance hall, the garage's west side, the south-east block, one hotel house, the road sign.
   - Shown by no picture and drawn plain or repeated: the north-west and north sides, the garage's other sides, the back of the casino, the other hotel houses (built like the pictured one), the sign's second face, all flat roofs.
   Metres east (x) and north (y) of the point -115.0757, 36.1239; heights from the ground, which the page lets the feet of the walls follow. */
(function () {
'use strict';
/* the house's own lettering, traced by us from the front of March 2026 in picture points: one outline for each letter, then the openings inside it */
var CH = [
  [[801, 500], [806, 478], [812, 447], [800, 448], [792, 455], [791, 463], [797, 468], [803, 467], [802, 475], [792, 485], [778, 488], [763, 482], [756, 468], [758, 453], [768, 443], [785, 438], [810, 437], [826, 432], [838, 430], [842, 455], [848, 478], [856, 488], [865, 485], [865, 495], [858, 508], [848, 511], [838, 504], [830, 490], [824, 489], [821, 505], [818, 522], [808, 540], [795, 552], [778, 556], [760, 550], [748, 535], [747, 518], [755, 504], [772, 495], [774, 506], [783, 513], [794, 512]],
  [[850, 438], [856, 432], [868, 432], [874, 440], [885, 428], [895, 427], [899, 435], [895, 444], [885, 447], [877, 447], [875, 460], [872, 480], [858, 483], [853, 480], [857, 460], [856, 448]],
  [[902, 424], [914, 422], [920, 428], [917, 445], [918, 455], [924, 455], [922, 464], [912, 470], [900, 468], [896, 455], [899, 440]],
  [[922, 424], [962, 421], [966, 428], [946, 450], [944, 456], [958, 452], [966, 458], [964, 474], [950, 479], [918, 480], [920, 472], [938, 448], [939, 440], [928, 445], [921, 446]],
  [[985, 416], [999, 422], [1005, 438], [1001, 456], [989, 466], [975, 464], [966, 452], [965, 436], [973, 421]],
  [[1008, 420], [1026, 419], [1030, 428], [1042, 420], [1054, 421], [1059, 432], [1056, 447], [1057, 455], [1065, 452], [1063, 462], [1052, 468], [1041, 465], [1037, 455], [1041, 440], [1036, 437], [1028, 446], [1022, 465], [1005, 466], [1008, 448], [1012, 430]],
  [[1082, 430], [1092, 427], [1098, 430], [1113, 427], [1110, 448], [1108, 458], [1116, 458], [1113, 470], [1102, 476], [1092, 470], [1080, 476], [1067, 473], [1060, 460], [1062, 445], [1070, 434]],
  [[1008, 490], [1022, 478], [1040, 473], [1056, 477], [1062, 488], [1056, 500], [1042, 506], [1028, 506], [1016, 513], [1010, 526], [1012, 541], [1022, 548], [1034, 546], [1038, 539], [1032, 532], [1021, 530], [1028, 520], [1042, 514], [1056, 518], [1064, 532], [1062, 552], [1050, 570], [1032, 579], [1012, 578], [996, 566], [986, 546], [987, 526], [997, 508], [985, 506], [974, 510], [970, 518], [974, 524], [982, 523], [978, 531], [965, 536], [950, 530], [943, 516], [946, 500], [958, 490], [975, 486], [995, 488]],
  [[1076, 488], [1094, 487], [1098, 494], [1092, 515], [1104, 514], [1118, 518], [1122, 530], [1115, 552], [1125, 554], [1118, 568], [1104, 572], [1096, 564], [1100, 542], [1098, 535], [1088, 543], [1080, 570], [1064, 571], [1062, 564], [1072, 520], [1076, 500]],
  [[1150, 516], [1162, 514], [1170, 518], [1186, 515], [1184, 535], [1180, 550], [1190, 554], [1184, 566], [1170, 569], [1162, 562], [1150, 570], [1138, 570], [1128, 558], [1128, 540], [1136, 525]],
  [[1196, 512], [1210, 507], [1217, 513], [1230, 502], [1242, 502], [1246, 510], [1242, 520], [1230, 526], [1220, 526], [1217, 540], [1214, 564], [1198, 566], [1197, 545], [1199, 525]],
  [[1252, 466], [1268, 461], [1274, 468], [1274, 500], [1272, 540], [1284, 544], [1278, 556], [1262, 562], [1248, 556], [1249, 520], [1253, 480]],
  [[1292, 494], [1310, 488], [1318, 494], [1316, 515], [1316, 530], [1328, 530], [1325, 542], [1312, 554], [1300, 553], [1294, 540], [1296, 515], [1298, 504]],
  [[1340, 480], [1355, 468], [1372, 467], [1384, 476], [1382, 492], [1368, 502], [1356, 506], [1358, 514], [1370, 516], [1386, 505], [1396, 503], [1392, 516], [1376, 531], [1356, 536], [1340, 530], [1331, 514], [1332, 495]],
  [[1368, 434], [1380, 432], [1387, 441], [1385, 455], [1378, 459], [1377, 450], [1368, 445]],
  [[1400, 452], [1412, 441], [1430, 437], [1440, 440], [1438, 452], [1424, 454], [1416, 460], [1424, 466], [1442, 468], [1454, 480], [1450, 498], [1436, 509], [1418, 514], [1402, 511], [1398, 500], [1408, 496], [1422, 498], [1430, 492], [1424, 486], [1406, 482], [1396, 470]]
];
var CH_IN = [[[823, 450], [830, 477], [817, 477]], [[984, 427], [990, 434], [986, 445], [980, 444], [978, 434]], [[1086, 440], [1091, 446], [1086, 455], [1080, 451]], [[1026, 498], [1038, 490], [1048, 494], [1040, 500]], [[1157, 529], [1162, 536], [1156, 546], [1150, 540]], [[1356, 494], [1360, 482], [1370, 478], [1368, 488]]];
VDMModels.define('L-arizona-charlies-boulder', {
  name: 'Arizona Charlie\'s Boulder',
  category: 'Tourism',
  lng: -115.0757, lat: 36.1239,
  clear: 0, rot: 0,
  note: 'The entrance hall and its signs after pictures of March 2026, the long front after a picture of 2010, one hotel house and the road sign after pictures of April and March 2026, measured by us; front good to about 1 m, heights behind it to about 2 m, the road sign\'s size to about 15 percent and its place to about 10 m. ' +
    'There is no hotel tower: the rooms are in three storey houses. Assumed: the back and north sides, most of the garage, the other hotel houses, all flat roofs. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeed6', material: { stone: '#8d8378', glass: '#2a2d2c', coat: .3, light: '#ffe2b4' } });
    var G = -.5, i, j, P = R.L.paint,
      WH = P('#80786f', .02), WHD = P('#756c62', .02), HALL = P('#8c8379', .03), TAUPE = P('#74675e', .02), STONE = P('#79756d', .01), COP = P('#56625a', .02), BRN = P('#43342c', .01), TAN = P('#83684a', .03), COL = P('#8a7252', .04), MED = P('#5c2226', .02),
      TILE = R.L.tile('#7c8078', 2, .05), TERRA = R.L.tile('#5c3b30', 2, .03), SHADE = P('#3f3a36', .01), CONC = P('#6d6962', .01), DARK = P('#1f2022', .01), GATE = P('#26282a', .02), DOORL = P('#a5763e', .4, '#ffcf90'), INNER = P('#a59b8c', .22, '#ffe9cc'), GLASSR = P('#a04420', .35, '#ff9040'), PANE = P('#2b3238', .03), LIT = P('#b08d5c', .34, '#ffd9a0'),
      NEON = P('#d8281c', 1.0, '#ff3a26'), RED = P('#d0342c', .62, '#ff4a34'), REDB = P('#c8381e', .72, '#ff5a30'), YEL = P('#e0a428', .75, '#ffc030'), WHN = P('#e8efe8', .6, '#eef6ff'), CREAM = P('#e6d2a0', .36, '#ffdf9c'), LETR = P('#c02c32', .34, '#ff5a4a'), RIMW = P('#c8bab2', .1, '#fff0e4'),
      BOARD = P('#4f1c1f', .03), BOARDD = P('#3c1517', .02), BOARDL = P('#5c2427', .03), POLE = P('#56211f', .02), LED = P('#14161a', .02), LBOX = P('#b4b7b0', .14, '#f6fbff'), BLUE = P('#3f6f8c', .08), STAR = P('#b8963c', .3, '#ffd870'), DENY = P('#e0b838', .55, '#ffd860'), DENR = P('#a81e1e', .2, '#ff4030'), BULB = P('#d0a458', .4, '#ffcf80'),
      STU = P('#92776a', .02), STUD = P('#84695a', .02), PEACH = P('#8f5636', .02), DOOR = P('#6f3426', .02), RAIL = P('#6b3634', .02), UNIT = P('#6e6f6a', .01), UNITT = P('#84837c', .01),
      RF1 = P('#747068', .01), RF2 = P('#7a766e', .01), RF3 = P('#6f6c66', .01);
    // a front: (u to the viewer's right, n outward) from a point and the direction the front looks to, in degrees from east
    function FR(x, y, deg) { var a = deg * Math.PI / 180, o = [Math.cos(a), Math.sin(a), 0], d = [-o[1], o[0], 0], f = function (u, n) { return [x + d[0] * u + o[0] * n, y + d[1] * u + o[1] * n]; }; f.d = d; f.o = o; return f; }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    // the top of a part: edge, inner side of the parapet, flat roof d lower
    function lid(r, z, d, Rf, ed, wall) { r = K.orient(r.slice(), true); var q = K.offset(r, .35); R.asRoof(function () { R.band(r, q, z, z, ed); R.cap(q, [], z - d, Rf); }); R.walls(q.slice().reverse(), z - d, z, wall || WHD, 0); }
    function part(r, z, d, Rf, ed, L) { r = K.orient(r.slice(), true); R.walls(r, G, z, L || WH, 0); lid(r, z, d, Rf, ed, L ? null : WHD); }
    // a solid piece standing out of a front
    function out(f, a, b, z0, z1, n0, n1, L, Tp) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, Tp || L); if (z0 > .4) cap(r, z0, SHADE, true); }
    function arc(c, h, zs, rise, m) { var o = [], q, w; for (q = 0; q <= m; q++) { w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    /* ---- sign letters: even bands along lines, in a box one wide and one high, drawn as shapes so that they stay sharp close up. A glyph is [width in cap heights (0: one stroke), line, line ...]; a line that ends on the edge of its box is made half a stroke longer; ['f', x] is an upright with spread ends, ['p', points] a filled shape */
    function aq(cx, cy, rx, ry, a0, a1, n) { var o = [], q, w; for (q = 0; q <= n; q++) { w = (a0 + (a1 - a0) * q / n) * Math.PI / 180; o.push([cx + rx * Math.cos(w), cy + ry * Math.sin(w)]); } return o; }
    function band(f, l, t, n, L, x0, x1) { l = l.filter(function (p, q) { return !q || Math.hypot(p[0] - l[q - 1][0], p[1] - l[q - 1][1]) > .004; }); var N = l.length - 1, cl = N > 2 && Math.hypot(l[0][0] - l[N][0], l[0][1] - l[N][1]) < 1e-6, e = [], q; function d(a, b) { var h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / h, (b[1] - a[1]) / h]; }
      for (q = 0; q <= N; q++) { var p = l[q], a = q ? d(l[q - 1], p) : cl ? d(l[N - 1], p) : null, b = q < N ? d(p, l[q + 1]) : cl ? d(p, l[1]) : null, s = 0; if (!a) { a = b; s = x0 ? -t / 2 : 0; } if (!b) { b = a; s = x1 ? t / 2 : 0; } var x = -a[1] - b[1], y = a[0] + b[0], h = Math.hypot(x, y); if (h < .01) { x = -a[1]; y = a[0]; h = 1; } x /= h; y /= h; var w = t / 2 / Math.max(.5, y * a[0] - x * a[1]), P0 = [p[0] + a[0] * s, p[1] + a[1] * s]; e.push([[P0[0] + x * w, P0[1] + y * w], [P0[0] - x * w, P0[1] - y * w]]); }
      for (q = 0; q < N; q++) poly(f, [e[q][0], e[q][1], e[q + 1][1], e[q + 1][0]], n, L); }
    // one word (or two) with its middle at c, its foot at z, letters H high, strokes t thick; o.w: the whole width, o.gap: space between letters in cap heights, o.rim: paint of a thicker copy behind, o.small: height of all but the first letter of a word
    function word(f, tx, c, z, H, t, n, L, G, o) { o = o || {}; var h = H, g = o.gap == null ? .16 : o.gap, W = 0, k, ch = tx.split(''), sm = ch.map(function (a, i) { return o.small && i && ch[i - 1] !== ' ' ? o.small : 1; }), wd = ch.map(function (a, i) { return a === ' ' ? .3 : (G[a][0] * sm[i] || t / h); }); wd.forEach(function (a) { W += a + g; }); W = (W - g) * h; k = o.w ? o.w / W : 1; var x = c - W * k / 2;
      ch.forEach(function (a, i) { var w = wd[i] * H * k, h = H * sm[i]; if (a !== ' ') { if (!G[a][0]) { x += (w - t) / 2; } G[a].slice(1).forEach(function (s) { var m = function (p) { return [x + t / 2 + p[0] * (Math.max(w, t) - t), z + t / 2 + p[1] * (h - t)]; }, r = t / 2;
          if (s[0] === 'f') { var u = m([s[1], 0])[0], v = [[0, 1.45], [.13, 1], [.87, 1], [1, 1.45]], j; for (j = 0; j < 3; j++) poly(f, [[u - r * v[j][1], z + h * v[j][0]], [u + r * v[j][1], z + h * v[j][0]], [u + r * v[j + 1][1], z + h * v[j + 1][0]], [u - r * v[j + 1][1], z + h * v[j + 1][0]]], n, L); }
          else if (s[0] === 'p') poly(f, s[1].map(m), n, L);
          else { var E = function (p) { return p[0] === 0 || p[0] === 1 || p[1] === 0 || p[1] === 1 || p[1] === .72; }; var e0 = E(s[0]), e1 = E(s[s.length - 1]); if (o.rim) band(f, s.map(m), t + .16, n - .1, o.rim, e0, e1); band(f, s.map(m), t, n, L, e0, e1); } }); if (!G[a][0]) x -= (w - t) / 2; } x += w + g * H * k; }); }
    // the casino's own lettering: narrow, with cut corners and spread feet, after c12, c10 and the casino's wide picture
    var WEST = { A: [.72, [[0, 0], [.34, 1], [.66, 1], [1, 0]], [[.17, .22], [.83, .34]], ['p', [[-.17, -.11], [.17, -.11], [.09, .1], [-.02, .1]]], ['p', [[.83, -.11], [1.17, -.11], [1.02, .1], [.91, .1]]]],
      R: [.62, ['f', 0], [[0, 1], [.74, 1], [1, .86], [1, .62], [.76, .46], [.1, .46]], [[.46, .46], [1, 0]]],
      I: [0, ['f', .5]],
      Z: [.6, [[0, .84], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, .16]], [[.05, .04], [.95, .96]]],
      O: [.58, [[0, .16], [0, .84], [.24, 1], [.76, 1], [1, .84], [1, .16], [.76, 0], [.24, 0], [0, .16]]],
      N: [.7, ['f', 0], ['f', 1], [[.02, .95], [.98, .05]]],
      C: [.56, [[1, .74], [1, .84], [.76, 1], [.24, 1], [0, .84], [0, .16], [.24, 0], [.76, 0], [1, .16], [1, .26]]],
      H: [.66, ['f', 0], ['f', 1], [[0, .44], [1, .56]]],
      L: [.52, ['f', 0], [[0, 0], [1, 0], [1, .18]]],
      E: [.54, ['f', 0], [[0, 1], [1, 1], [1, .84]], [[0, .5], [.72, .5]], [[0, 0], [1, 0], [1, .18]]],
      '\'': [0, [[.5, .74], [.5, 1]]],
      S: [.56, [[1, .76], [1, .84], [.76, 1], [.24, 1], [0, .84], [0, .66], [.2, .55], [.8, .45], [1, .34], [1, .16], [.76, 0], [.24, 0], [0, .16], [0, .24]]],
      '1': [.3, [[0, .86], [.5, 1], [.5, 0]]],
      '9': [.6, [[.2, 1], [.8, 1], [1, .86], [1, .14], [.8, 0], [.2, 0], [0, .14]], [[1, .46], [.2, .46], [0, .6], [0, .86], [.2, 1]]],
      '8': [.6, [[.2, 1], [.8, 1], [1, .87], [1, .65], [.8, .52], [.2, .52], [0, .65], [0, .87], [.2, 1]], [[.2, .52], [0, .39], [0, .13], [.2, 0], [.8, 0], [1, .13], [1, .39], [.8, .52]]] };
    // the plain letters of the two light boards
    var SANS = { A: [.92, [[0, 0], [.45, 1], [.55, 1], [1, 0]], [[.17, .3], [.83, .3]]],
      E: [.66, [[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .5], [.86, .5]]],
      G: [.92, aq(.5, .5, .5, .5, 48, 338, 12).concat([[1, .46], [.6, .46]])],
      I: [0, [[.5, 0], [.5, 1]]],
      K: [.8, [[0, 0], [0, 1]], [[1, 1], [.04, .4]], [[.36, .6], [1, 0]]],
      L: [.6, [[0, 1], [0, 0], [1, 0]]],
      N: [.82, [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[.02, .97], [.98, .03]]],
      O: [1, aq(.5, .5, .5, .5, 0, 360, 16)],
      P: [.7, [[0, 0], [0, 1], [.5, 1]].concat(aq(.5, .73, .5, .27, 90, -90, 7), [[0, .46]])],
      R: [.74, [[0, 0], [0, 1], [.5, 1]].concat(aq(.5, .73, .5, .27, 90, -90, 7), [[0, .46]]), [[.48, .46], [1, 0]]],
      S: [.66, aq(.5, .745, .46, .255, 38, 270, 8).concat(aq(.5, .245, .5, .245, 90, -142, 8))],
      T: [.74, [[0, 1], [1, 1]], [[.5, 0], [.5, 1]]],
      V: [.9, [[0, 1], [.45, 0], [.55, 0], [1, 1]]] };
    WEST.T = [.62, ['f', .5], [[0, .84], [0, 1], [1, 1], [1, .84]]];
    SANS.H = [.78, [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .5], [1, .5]]]; SANS.C = [.86, aq(.5, .5, .5, .5, 42, 318, 12)]; SANS.D = [.78, [[0, 0], [0, 1], [.45, 1]].concat(aq(.45, .5, .55, .5, 90, -90, 8), [[0, 0]])];
    var LOW = { D: SANS.D, e: [.62, [[.02, .36], [1, .36]].concat(aq(.5, .33, .5, .33, 10, 315, 9))], n: [.58, [[0, 0], [0, .68]], [[0, .4], [.2, .62], [.5, .68], [.85, .62], [1, .4], [1, 0]]], y: [.6, [[0, .68], [.5, .05]], [[1, .68], [.3, -.3], [0, -.3]]], '\'': [0, [[.5, .74], [.5, 1]]], s: [.5, [[1, .6], [.6, .68], [.1, .6], [.1, .42], [.9, .28], [.9, .08], [.5, 0], [0, .08]]] };
    // any flat shape on a front
    function shape(f, p, n, L) { K.triangulate(K.orient(p.slice(), true), []).forEach(function (t) { poly(f, t, n, L); }); }
    function star(f, c, z, r, n, L) { var o = [], q; for (q = 0; q < 10; q++) { var w = Math.PI / 2 + q * Math.PI / 5, s = q & 1 ? r * .42 : r; o.push([c + s * Math.cos(w), z + s * Math.sin(w)]); } shape(f, o, n, L); }
    // Arizona Charlie's with its two stars: c, z the place of picture point 1100, 640; metres for a picture point across and up
    function charlie(f, c, z, sx, sz, n, body, rim, inn, rw, az) { var no = 0; function m(p) { return [c + ((no < 7 ? 745 + (p[0] - 745) * (az || 1) : p[0]) - 1100) * sx, z + (640 - p[1]) * sz]; } CH.forEach(function (l, k) { no = k; var r = K.orient(l.map(m), true); shape(f, K.offset(r, -rw), n, rim); shape(f, r, n + .09, body); }); CH_IN.forEach(function (l, k) { no = k < 3 ? 0 : 9; shape(f, l.map(m), n + .15, inn); });
      [[908, 404, 17], [1306, 453, 25]].forEach(function (s, k) { no = k * 9; var p = m(s); star(f, p[0], p[1], s[2] * sz + rw * 1.5, n, rim); star(f, p[0], p[1], s[2] * sz * .8, n + .09, body); }); }
    function xy(f, l) { return l.map(function (p) { return f(p[0], p[1]); }); }
    // body of a part: walls, then the top: green-gray edge, inner side of the parapet, flat roof
    function mass(r, z0, z, L, Rf, d) { r = K.orient(r.slice(), true); R.walls(r, z0, z - .4, L, 0); R.walls(K.offset(r, -.12), z - .4, z, COP, 0); R.band(K.offset(r, -.12), r, z - .4, z - .4, SHADE); lid(K.offset(r, -.12), z, d || .9, Rf || RF1, COP, WHD); }
    // arched top wall piece on a front: from a to b, foot z0, sides zs, crown zt, depth back dn
    function crown(f, a, b, z0, zs, zt, n, dn, L) { var o = arc((a + b) / 2, (b - a) / 2, zs, zt - zs, 12), q; poly(f, [[a, z0], [b, z0]].concat(o), n, L); strip([f(b, n), f(b, n - dn)], z0, zs, L); strip([f(a, n - dn), f(a, n)], z0, zs, L); R.facePoly([[a, z0], [b, z0]].concat(o).map(function (p) { return [f(p[0], n - dn), p[1]]; }), WHD, { toward: [-f.o[0], -f.o[1], 0] });
      for (q = 0; q < 12; q++) { var A = o[q], B = o[q + 1]; R.asRoof(function () { quad([[f(A[0], n + .12), A[1]], [f(B[0], n + .12), B[1]], [f(B[0], n - dn), B[1]], [f(A[0], n - dn), A[1]]], COP, [f.d[0] * (A[0] + B[0] - a - b) * .1, f.d[1] * (A[0] + B[0] - a - b) * .1, 1]); }); quad([[f(A[0], n + .12), A[1]], [f(B[0], n + .12), B[1]], [f(B[0], n + .12), B[1] - .35], [f(A[0], n + .12), A[1] - .35]], COP, f.o); } }
    function apanel(f, c, h, z0, zs, n, L, Fr, t) { poly(f, [[c - h - t, z0 - t], [c + h + t, z0 - t]].concat(arc(c, h + t, zs, h * .45 + t, 8)), n, Fr); poly(f, [[c - h, z0], [c + h, z0]].concat(arc(c, h, zs, h * .45, 8)), n + .05, L); }
    function quatre(f, c, z, r, n) { [[0, .5], [0, -.5], [.5, 0], [-.5, 0]].forEach(function (p) { poly(f, arc(0, r * .5, 0, r * .5, 4).concat([[-r * .35, -r * .35], [0, -r * .5], [r * .35, -r * .35]]).map(function (q) { return [c + p[0] * r + q[0], z + p[1] * r + q[1]]; }), n, MED); }); }

    /* ================= the casino ================= */
    // the long front, 64.8 m, looks to 222.7 degrees (south-west); u = 0 is its middle
    var F = FR(-21.35, 4.3, 222.7);
    var RING = [[-43.3, 28.1], [.6, -19.5], [21.4, -.8], [41, 21.5], [49.3, 21.7], [49.3, 29.5], [44, 29.1], [44, 33.9], [47.4, 34.3], [47.4, 46.9], [39.7, 46.4], [39.2, 60.8], [-8.1, 60.3]];
    mass(RING, G, 8.2, WH, RF1); mass([[59.4, 13.7], [63.3, 13.7], [63.3, 22.3], [59.2, 22.1]], G, 8.2, TAUPE, RF1);
    mass(xy(F, [[-24.3, -14], [18.7, -14], [18.7, -44], [-24.3, -44]]), 7.2, 14.5, WH, RF2);
    mass(xy(F, [[-30.8, -23], [-21.5, -23], [-21.5, -35], [-30.8, -35]]), 7.2, 17.1, WH, RF1);
    mass(xy(F, [[17, -21], [28.7, -21], [28.7, -33], [17, -33]]), 7.2, 16.6, WH, RF1);
    // the south-east block with its drive-through (picture of April 2026)
    mass([[21.4, -.8], [32.4, -13.3], [43.1, -13.7], [46.9, -12.3], [59.9, -.8], [59.5, 13.7], [59.3, 21.9], [41, 21.5]], G, 15.7, TAUPE, RF2);
    (function () { var f = FR(53.4, -6.55, -48.5), q; on(f, -8.6, 2, G, 3.7, .08, STONE); on(f, 2, 8, G, 5.3, .1, DARK); on(f, 2, 2.9, G, 5.3, .16, TAUPE); on(f, 7.2, 8, G, 5.3, .16, TAUPE); [2.6, 4.7, 6.8].forEach(function (u) { on(f, u - .6, u + .6, 7.2, 8.8, .06, SHADE); on(f, u - .55, u + .55, 11, 12.7, .06, MED); });
      var g = FR(37.75, -13.5, 267.9); on(g, -5.3, 5.3, G, 3.7, .08, STONE); })();
    // the two end pavilions and the links
    [-1, 1].forEach(function (s) {
      var c = s * 27.3, a = c - 5.1, b = c + 5.1; mass(xy(F, [[a, .5], [b, .5], [b, -9.5], [a, -9.5]]), G, 8.8, WH, RF1);
      var h = F(c, -4.5); R.asRoof(function () { R.hip(h[0], h[1], 9, 8.6, -47.3 * Math.PI / 180, 8.55, 2.9, TILE); });
      on(F, a - .12, b + .12, 7.15, 7.6, .75, BRN); on(F, a, b, G, .95, .58, STONE);
      for (i = 0; i < 9; i++) on(F, a + .4 + i * 1.12, a + .62 + i * 1.12, 6.9, 7.15, .7, BRN);
      on(F, a, b, 8.22, 8.34, .72, NEON);
      [-3.05, 3.05].forEach(function (u) { apanel(F, c + u, 1, 4.9, 6.3, .55, P('#8a8c80', .08, '#e8f0e0'), WHN, .09); });
      on(F, c - .8, c + .8, 5.2, 6.8, .55, PANE); on(F, c - .04, c + .04, 5.2, 6.8, .6, WHD); on(F, c - 1.1, c + 1.1, 6.95, 7.12, .68, BRN);
      on(F, c - 1.6, c + 1.6, 3.95, 4.15, .72, BRN); poly(F, [[c - 1.1, G], [c + 1.1, G]].concat(arc(c, 1.1, 2.6, .8, 8)), .56, BRN); poly(F, [[c - .95, G], [c + .95, G]].concat(arc(c, .95, 2.6, .65, 8)), .6, GATE);
      // the link: belt, blind panels and medallions above, five arched gates below
      var u0 = s > 0 ? 9.2 : -22.2, u1 = s > 0 ? 22.2 : -9.2, w = u1 - u0; on(F, u0, u1, 4.75, 5, .2, BRN); on(F, u0, u1, 5, 5.12, .16, NEON); on(F, u0, u1, 7.62, 7.74, .2, NEON); on(F, u0, u1, G, .9, .06, STONE);
      for (i = 0; i < 5; i++) { var g = u0 + 1.35 + i * (w - 2.7) / 4; apanel(F, g, .95, .1, 2.95, .1, GATE, COL, .16); for (j = -2; j < 3; j++) on(F, g + j * .34 - .03, g + j * .34 + .03, .3, 3, .17, WHD); if (i < 4) { var k = g + (w - 2.7) / 8; on(F, k - .22, k + .22, G, 2.9, .24, COL); quatre(F, k, 6.1, .52, .08); } on(F, g - .72, g + .72, 5.7, 6.5, .06, TAN); }
    });
    // the stepped middle over the entrance hall
    mass(xy(F, [[-7, -7], [7, -7], [7, -14.2], [-7, -14.2]]), 7.2, 12.3, WH, RF1); mass(xy(F, [[-13, -10], [13, -10], [13, -14.1], [-13, -14.1]]), 7.2, 11.4, WH, RF1);
    crown(F, -4.6, 4.6, 7.2, 10.3, 11.4, -3, 4.2, WH); mass(xy(F, [[-6.4, -2], [6.4, -2], [6.4, -7], [-6.4, -7]]), 7.2, 9.2, WH, RF1);
    crown(F, -4.4, 4.8, 13.6, 14.6, 15.6, -13.85, 1.6, WH); quatre(F, .2, 13.3, 1, -6.8 - 7); quatre(F, .2, 13.35, .95, -13.7);

    /* ================= the entrance hall ================= */
    var HW = 8.3, HN = 17, ZR = 8.25, ZE = 4.95, OV = 9.4;
    function zr(u) { return ZR - (ZR - ZE) * Math.abs(u) / OV; }
    // front wall with one tall and two lower openings: pieces between them
    function wallp(a, b, z) { var p = [[a, z], [b, z], [b, zr(b) - .3]]; if (a < 0 && b > 0) p.push([0, ZR - .3]); p.push([a, zr(a) - .3]); shape(F, p, HN, HALL); }
    wallp(-HW, -5.15, G); wallp(-5.15, -2.05, 3.35); wallp(-2.05, 2.3, 3.8); wallp(2.3, 5.35, 3.35); wallp(5.35, HW, G);
    on(F, -HW, -5.15, G, .95, HN + .06, STONE); on(F, 5.35, HW, G, .95, HN + .06, STONE);
    // side walls: closed next to the front, open for the drive behind it
    var SL = FR(F(-HW, 0)[0], F(-HW, 0)[1], 132.7), SR = FR(F(HW, 0)[0], F(HW, 0)[1], 312.7);
    [[SL, 1], [SR, -1]].forEach(function (e) { var f = e[0], s = e[1]; function sp(a, b, z0, z1, L) { on(f, Math.min(s * a, s * b), Math.max(s * a, s * b), z0, z1, 0, L); } sp(12.6, HN, G, 5, HALL); sp(0, 12.6, 3.5, 5, HALL); sp(5.2, 6.4, G, 3.5, HALL); sp(0, 12.6, 3.42, 3.7, BRN); });
    // the inner sides of the openings, the ceiling, the back wall with its doors
    [[-5.15, 3.35], [5.35, 3.35]].forEach(function (p, k) { strip(k ? [F(p[0], HN), F(p[0], 12.6)].reverse() : [F(p[0], HN), F(p[0], 12.6)].reverse(), G, p[1], WHD); strip([F(p[0], HN), F(p[0], 12.6)], G, p[1], WHD); });
    cap(xy(F, [[-HW, .1], [HW, .1], [HW, HN], [-HW, HN]]), 4.6, INNER, true);
    on(F, -HW, HW, G, 4.6, .12, INNER); [-6.1, -3.5, -.9, 1.7, 4.3].forEach(function (u) { on(F, u + .1, u + 1.75, .05, 2.45, .16, DARK); on(F, u + .2, u + .85, .3, 2.3, .2, DOORL); on(F, u + 1, u + 1.65, .3, 2.3, .2, DOORL); on(F, u + .1, u + 1.75, 2.75, 3.5, .18, GLASSR); });
    [[-2.35, 2.6, 3.8, 4.25], [-5.4, -2.15, 3.35, 3.62], [2.4, 5.6, 3.35, 3.62]].forEach(function (b) { out(F, b[0], b[1], b[2], b[3], HN, HN + .4, COL); });
    [[-4.8, HN], [-2.05, HN], [2.35, HN], [5, HN], [-4.8, HN - 2.6], [-2.05, HN - 2.6], [2.35, HN - 2.6], [5, HN - 2.6]].forEach(function (p) { var q = F(p[0], p[1]); R.box(q[0], q[1], G, .95, .95, 1 - G, F.d[1] < 0 ? -.825 : 0, STONE); R.lathe(q[0], q[1], [[.44, 1], [.36, 1.15], [.33, 3], [.45, 3.15], [.48, 3.36]], 8, COL); });
    // tiled roof, brown boards and the red line under its edge
    R.asRoof(function () { [-1, 1].forEach(function (s) { quad([[F(0, HN + .9), ZR + .1], [F(s * OV, HN + .9), ZE + .1], [F(s * OV, -.1), ZE + .1], [F(0, -.1), ZR + .1]], TILE, [F.d[0] * s * .35, F.d[1] * s * .35, 1]); }); });
    [-1, 1].forEach(function (s) { quad([[F(0, HN + .9), ZR + .1], [F(s * OV, HN + .9), ZE + .1], [F(s * OV, HN + .9), ZE - .3], [F(0, HN + .9), ZR - .3]], BRN, F.o); quad([[F(0, HN + 1), ZR - .02], [F(s * OV, HN + 1), ZE - .02], [F(s * OV, HN + 1), ZE - .15], [F(0, HN + 1), ZR - .15]], NEON, F.o);
      quad([[F(0, HN + .9), ZR - .3], [F(s * OV, HN + .9), ZE - .3], [F(s * OV, 0), ZE - .3], [F(0, 0), ZR - .3]], BRN, [0, 0, -1]); quad([[F(s * OV, HN + .9), ZE + .1], [F(s * OV, 0), ZE + .1], [F(s * OV, 0), ZE - .3], [F(s * OV, HN + .9), ZE - .3]], BRN, [F.d[0] * s, F.d[1] * s, 0]); });
    // the floor under the hall, no higher than a curb
    cap(xy(F, [[-HW - .6, 0], [HW + .6, 0], [HW + .6, HN + .9], [-HW - .6, HN + .9]]), .1, CONC);
    // the lit name, 1.14 times its real width and 1.08 times its real height; HOTEL CASINO; the two Denny's signs, 1.15 times real
    charlie(F, .15, 4.32, 1.14 / 97, 1.08 / 97, HN + .12, RED, YEL, HALL, .045);
    word(F, 'HOTEL', -2.12, 4.36, .66, .16, HN + .16, REDB, SANS, { w: 3.15, gap: .3 }); word(F, 'CASINO', 2.02, 4.36, .66, .16, HN + .16, REDB, SANS, { w: 3.9, gap: .24 }); poly(F, arc(-.13, .14, 4.69, .14, 8).concat(arc(-.13, .14, 4.69, -.14, 8).reverse()), HN + .16, REDB);
    [-6.4, 6.55].forEach(function (c) { var z = 4.5, hx = [[c - 1.34, z + .36], [c, z + .66], [c + 1.34, z + .36], [c + 1.16, z - .36], [c, z - .66], [c - 1.16, z - .36]]; poly(F, hx, HN + .16, DENY); word(F, 'Denny\'s', c, z - .2, .56, .12, HN + .22, DENR, LOW, { w: 1.95, gap: .14 }); });
    // bollards at the curb
    [-4.6, -2, 2.4, 4.9].forEach(function (u) { var q = F(u, HN + .75); R.box(q[0], q[1], G, .16, .16, .85 - G, 0, DENY); });

    /* ================= the garage ================= */
    var GR = [[126, 121.4], [37.8, 119], [39.7, 46.4], [47.4, 46.9], [47.4, 34.3], [128.4, 36.3]]; mass(GR, -1.5, 7.8, WH, RF3, 1);
    (function () { var f = FR(37.8, 119, 181.5), c = 9.5, hw = 5.6; // u runs south from the north corner
      function hole(a, b, z0, z1, ar) { if (ar) { poly(f, [[a - .25, z0], [b + .25, z0]].concat(arc((a + b) / 2, (b - a) / 2 + .25, z1 - .45, .65, 8)), .05, TAN); poly(f, [[a, z0], [b, z0]].concat(arc((a + b) / 2, (b - a) / 2, z1 - .5, .5, 8)), .09, DARK); } else on(f, a, b, z0, z1, .09, DARK); on(f, a, b, z0 + .1, z0 + .16, .13, WHD); on(f, a, b, z0 + .5, z0 + .56, .13, WHD); }
      [17.4, 32.2, 47].forEach(function (u) { [[1.1, 2.9], [4.7, 6.6]].forEach(function (z) { hole(u, u + 4.2, z[0], z[1], true); if (u > 46) return; hole(u + 5.7, u + 7.3, z[0] + .2, z[1] - .1); hole(u + 8.3, u + 10.3, z[0], z[1], true); hole(u + 11.3, u + 12.9, z[0] + .2, z[1] - .1); }); });
      // the gabled drive-in with its lit board
      shape(f, [[c - hw, G], [c - 3.9, G], [c - 3.9, 2.7], [c + 3.9, 2.7], [c + 3.9, G], [c + hw, G], [c + hw, 3.6], [c, 5.5], [c - hw, 3.6]], 1.2, HALL); on(f, c - 3.9, c + 3.9, G, 2.7, .12, DARK); strip([f(c - hw, 0), f(c - hw, 1.2)], G, 3.6, HALL); strip([f(c + hw, 1.2), f(c + hw, 0)], G, 3.6, HALL);
      [-1, 1].forEach(function (s) { R.asRoof(function () { quad([[f(c, 1.6), 5.85], [f(c + s * (hw + .5), 1.6), 3.75], [f(c + s * (hw + .5), 0), 3.75], [f(c, 0), 5.85]], TILE, [f.d[0] * s * .4, f.d[1] * s * .4, 1]); }); quad([[f(c, 1.6), 5.85], [f(c + s * (hw + .5), 1.6), 3.75], [f(c + s * (hw + .5), 1.6), 3.45], [f(c, 1.6), 5.55]], BRN, f.o); });
      on(f, c - 2, c + 2, 3.35, 4.35, 1.26, BRN); on(f, c - 1.9, c + 1.9, 3.43, 4.27, 1.3, LBOX); word(f, 'PARKING', c, 3.55, .58, .12, 1.36, BRN, SANS, { w: 3.4 });
      // the low yard beside it with the red arrow CASINO PARKING on its south side
      var y0 = [[27.5, 119], [27.5, 113.6], [37.9, 113.6], [37.9, 119]]; R.walls(y0, G, 3.1, HALL, 0); R.walls(K.offset(y0, -.1), 2.75, 3.1, TAN, 0); lid(K.offset(y0, -.1), 3.1, .5, RF1, TAN, WHD);
      var e = FR(32.5, 113.6, 270), AR = P('#a8391f', .06); shape(e, [[-4.4, .75], [2.6, .95], [2.5, .55], [4.6, 1.55], [2.7, 2.5], [2.6, 2.1], [-4.4, 2.3]], .06, AR); word(e, 'CASINO', -2.4, 1.05, .98, .19, .1, RIMW, SANS, { w: 3.1, gap: .14 }); word(e, 'PARKING', 1.05, 1.2, .72, .14, .1, RIMW, SANS, { w: 2.9, gap: .14 });
      [[62, 78], [62, 100], [84, 60], [84, 98], [106, 78]].forEach(function (p) { R.box(p[0], p[1], 6.7, .16, .16, 5.6, 0, SHADE); R.box(p[0], p[1], 12.2, 1.5, .4, .18, 0, SHADE); }); })();

    /* ================= the hotel houses: three floors, walkways on both long sides ================= */
    // cx, cy the middle, L the length, W the depth, deg: where the pictured long side looks to
    function house(cx, cy, L, W, deg) {
      var a = deg * Math.PI / 180, h = L / 2, rot = a + Math.PI / 2, tw = 7.6, c = W / 2 - 2.1, T = L > 38 ? 8.4 : 7.6, base = FR(cx, cy, deg); tw = T;
      R.walls(K.orient(xy(base, [[1 - h, -c], [h - 1, -c], [h - 1, c], [1 - h, c]]), true), G, 8.5, STUD, 0);
      R.asRoof(function () { R.hip(cx, cy, L - tw * 2 + 6, W - .6, rot, 8.45, 1.9, TERRA); });
      [-1, 1].forEach(function (s) { var u = s * (h - tw / 2), q = base(u, 0), r = K.orient(xy(base, [[u - tw / 2, -W / 2], [u + tw / 2, -W / 2], [u + tw / 2, W / 2], [u - tw / 2, W / 2]]), true); R.walls(r, G, 9.2, STU, 0); R.walls(K.offset(r, -.14), 9.2, 10, PEACH, 0); R.asRoof(function () { R.hip(q[0], q[1], W + .5, tw + .5, a, 10, 1.1, TERRA); }); });
      [deg, deg + 180].forEach(function (dg, k) { var f = FR(cx, cy, dg), n = W / 2, e = h - tw, sc = (k ? -1 : 1) * (e * .38), sw = 4;
        [2.75, 5.55].forEach(function (z) { [[-e, sc - sw], [sc + sw, e]].forEach(function (b) { if (b[1] - b[0] < 1) return; on(f, b[0], b[1], z, z + .28, n - .5, STU); cap(xy(f, [[b[0], c], [b[1], c], [b[1], n - .5], [b[0], n - .5]]), z, SHADE, true); cap(xy(f, [[b[0], c], [b[1], c], [b[1], n - .5], [b[0], n - .5]]), z + .28, CONC); [.6, 1.1].forEach(function (y) { on(f, b[0], b[1], z + y, z + y + .07, n - .52, RAIL); }); }); });
        [[-e, sc - sw], [sc + sw, e]].forEach(function (b) { var m = Math.max(1, Math.round((b[1] - b[0]) / 4.6)), g = (b[1] - b[0]) / m, q, z; for (q = 1; q < m; q++) out(f, b[0] + q * g - .2, b[0] + q * g + .2, G, 8.4, n - .95, n - .55, STU); for (q = 0; q < m; q++) for (z = 0; z < 3; z++) { var u = b[0] + (q + .5) * g; on(f, u - 1.75, u - .85, z * 2.8 + .25, z * 2.8 + 2.3, c + .05, DOOR); on(f, u - .4, u + 1.2, z * 2.8 + .95, z * 2.8 + 2.2, c + .05, (q * 3 + z * 5 + k + Math.round(L)) % 4 ? PANE : LIT); } });
        // the stair bay with its curved top
        var o = [[sc - sw, G], [sc + sw, G], [sc + sw, 8.9], [sc + sw - .8, 8.9], [sc + sw - .8, 9.3]].concat(arc(sc, 2.2, 9.5, .95, 8), [[sc - sw + .8, 9.3], [sc - sw + .8, 8.9], [sc - sw, 8.9]]); shape(f, o, n, STU); R.facePoly(o.slice(0, 2).concat([[sc + sw, 8.9], [sc, 10.45], [sc - sw, 8.9]]).map(function (p) { return [f(p[0], n - .6), p[1]]; }), STUD, { toward: [-f.o[0], -f.o[1], 0] }); strip([f(sc - sw, c), f(sc - sw, n)], G, 8.9, STU); strip([f(sc + sw, n), f(sc + sw, c)], G, 8.9, STU); R.asRoof(function () { cap(xy(f, [[sc - sw, 0], [sc + sw, 0], [sc + sw, n], [sc - sw, n]]), 8.8, TERRA); });
        on(f, sc - 1.95, sc + 1.95, .1, 8.1, n + .04, SHADE); for (j = 0; j < 3; j++) [-3, 3].forEach(function (u) { on(f, sc + u - .6, sc + u + .6, j * 2.8 + .9, j * 2.8 + 2.3, n + .04, SHADE); });
        [0, 1].forEach(function (j) { [0, .75].forEach(function (y) { poly(f, [[sc - 1.9, j * 2.8 + .2 + y], [sc + 1.9, j * 2.8 + 2.75 + y], [sc + 1.9, j * 2.8 + 3.05 + y], [sc - 1.9, j * 2.8 + .5 + y]], n + .09, y ? RAIL : STU); }); });
        poly(f, arc(sc, .5, 9.55, .5, 6).concat([[sc - .35, 9.2], [sc, 9.05], [sc + .35, 9.2]]), n + .05, PEACH);
        // two windows on every floor of the end towers
        [-1, 1].forEach(function (s) { for (j = 0; j < 3; j++) on(f, s * (h - tw / 2) - .75, s * (h - tw / 2) + .75, j * 2.8 + .95, j * 2.8 + 2.15, n + .05, (j + k) % 3 ? PANE : LIT); }); });
    }
    [[80.2, -20.1, 33.9, 15.9, 180], [81.3, -56.1, 33.6, 16.5, 180], [82.1, -93.4, 34.2, 16.7, 180], [107, -24.9, 40.7, 16.2, 180], [108.1, -69.3, 40.8, 16.3, 180], [126.7, -120.8, 43.7, 15.9, 180], [89.5, 12.5, 39.6, 16.7, 270], [107.4, -149.1, 40.6, 16.1, 221.6]].forEach(function (b) { house(b[0], b[1], b[2], b[3], b[4]); });

    /* ================= the road sign on Boulder Highway ================= */
    (function () { var X = 27, Y = -97, A = 145;
      var c = FR(X, Y, A); [-1.2, 1.2].forEach(function (u) { var q = c(u, 0); R.box(q[0], q[1], -.8, 1.2, 1.2, 4.6, (A - 90) * Math.PI / 180, POLE); R.box(q[0], q[1], 11, 1, 1, 2.4, (A - 90) * Math.PI / 180, POLE); });
      out(c, -2.6, 2.6, -.8, 1.05, -1, 1, POLE, BOARDD);
      function slab(o, t, L) { for (var q = 0; q < o.length; q++) { var p0 = o[q], p1 = o[(q + 1) % o.length]; if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < .01) continue; quad([[c(p0[0], t), p0[1]], [c(p1[0], t), p1[1]], [c(p1[0], -t), p1[1]], [c(p0[0], -t), p0[1]]], L, [c.d[0] * (p1[1] - p0[1]), c.d[1] * (p1[1] - p0[1]), p0[0] - p1[0]]); } }
      function board(g) { return [[-4.3 + g, 14.2 + g * .4], [-3.35 + g * .4, 13.1 + g], [3.35 - g * .4, 13.1 + g], [4.3 - g, 14.2 + g * .4], [4.3 - g, 16 - g * .4], [3.35 - g * .4, 16.95 - g], [-3.35 + g * .4, 16.95 - g], [-4.3 + g, 16 - g * .4]]; }
      function box(g) { return [[-3.6 + g, 3.6 + g], [3.6 - g, 3.6 + g], [3.6 - g, 4.05 + g * .5], [4 - g, 4.2], [4.15 - g, 4.8], [4 - g, 5.4], [3.6 - g, 5.55 - g * .5], [3.6 - g, 6.05 - g], [-3.6 + g, 6.05 - g], [-3.6 + g, 5.55 - g * .5], [-4 + g, 5.4], [-4.15 + g, 4.8], [-4 + g, 4.2], [-3.6 + g, 4.05 + g * .5]]; }
      var dm = arc(0, 1.45, 17.35, 1.45, 14), dome = [[-1.45, 16.7], [1.45, 16.7]].concat(dm); slab(board(0), .85, BOARDD); slab(box(0), .7, BOARDD); slab(dome, .8, BOARDD); slab([[-4.15, 6.05], [4.15, 6.05], [4.15, 11.4], [-4.15, 11.4]], .75, BOARDD);
      [A, A + 180].forEach(function (g) { var f = FR(X, Y, g);
        poly(f, board(0), .85, BULB); poly(f, board(.13), .88, BOARD); for (i = 0; i < 12; i++) on(f, -3.2 + i * .58, -3.16 + i * .58, 13.3, 16.75, .9, BOARDD);
        poly(f, dome, .86, BULB); poly(f, [[-1.32, 16.7], [1.32, 16.7]].concat(arc(0, 1.32, 17.35, 1.32, 14)), .9, BLUE); for (i = 0; i < 9; i++) { var w = Math.PI * (i * .145 - .08); star(f, 1.1 * Math.cos(w), 17.35 + 1.1 * Math.sin(w), .19, .93, STAR); }
        charlie(f, .05, 14.13, 8 / 710, 2.65 / 255, .95, LETR, RIMW, BOARD, .035, .82);
        word(f, 'HOTEL', -1.94, 13.44, 1.04, .2, .96, CREAM, WEST, { w: 2.95, gap: .18 }); word(f, 'CASINO', 1.7, 13.44, 1.04, .2, .96, CREAM, WEST, { w: 3.4, gap: .16 }); on(f, -.33, -.12, 13.8, 14, .96, CREAM);
        // LOCALS SERVING LOCALS on its disc (the thin middle word is only a line at this size)
        shape(f, [[-.5, 16.3], [-.6, 15.85], [-.25, 15.95], [0, 15.8], [.25, 15.95], [.6, 15.85], [.5, 16.3]], 1, MED); [[.9, 1.02, 1.08, DENR], [.82, 1.05, 1, P('#d0ccc4', .14, '#fff6ec')]].forEach(function (e) { var o = [], q; for (q = 0; q < 18; q++) o.push([e[0] * Math.cos(q * Math.PI / 9), 17.1 + e[2] * Math.sin(q * Math.PI / 9)]); poly(f, o, e[1], e[3]); });
        word(f, 'LOCALS', 0, 17.25, .46, .1, 1.09, DENR, WEST, { w: 1.3 }); on(f, -.62, .62, 17.06, 17.12, 1.09, DENR); word(f, 'LOCALS', 0, 16.45, .46, .1, 1.09, DENR, WEST, { w: 1.3 });
        // the screen, dark and blank; the lit letter board, blank
        on(f, -4.15, 4.15, 6.05, 11.4, .75, MED); on(f, -3.95, 3.95, 6.2, 11.25, .8, LED);
        shape(f, box(0), .72, NEON); shape(f, box(.14), .76, LBOX); [4.2, 4.8, 5.4].forEach(function (z) { on(f, -3.5, 3.5, z, z + .03, .79, UNIT); }); }); })();

    /* ================= palms beside the hall and at the pavilions, roof machines (machines placed by us) ================= */
    [[-11.5, 14, 8], [11.8, 14, 8.5], [-29, 6, 8], [28, 6, 7.5]].forEach(function (p) { var q = F(p[0], p[1]); R.palm(q[0], q[1], { h: p[2], y0: -.2 }); });
    [[-15, -24, 5, 3, 13.6], [2, -30, 6, 3, 13.6], [10, -20, 4, 2.6, 13.6], [-8, -38, 5, 3, 13.6]].forEach(function (p) { var q = F(p[0], p[1]); R.box(q[0], q[1], p[4], p[2], p[3], 1.5, -.825, UNIT, UNITT); });
    [[12, 40, 5, 3, 7.3], [30, 50, 6, 3, 7.3], [-24, 28, 5, 3, 7.3], [44, 5, 5, 3, 14.8], [50, 14, 4, 2.6, 14.8]].forEach(function (p) { R.box(p[0], p[1], p[4], p[2], p[3], 1.5, 0, UNIT, UNITT); });

    var res = R.finish();
    // small rings on the middles of the map's own blocks (casino, garage, entrance hall, eight hotel houses): they go
    res.masks = [[12.5, 23.2, 14], [36.8, 20, 10], [82, 80, 14], [71, 67, 10], [-28.2, -1.7, 8]].concat([[80.2, -20.1], [81.3, -56.1], [82.1, -93.4], [107, -24.9], [108.1, -69.3], [126.7, -120.8], [89.5, 12.5], [107.4, -149.1]].map(function (p) { return [p[0], p[1], 7]; })).map(function (p) { return K.rect(p[0], p[1], p[2], p[2], 0); });
    // none of the map's own trees on the buildings, before the entrance or under the road sign
    res.plants = [[[-60, 34], [-26, -36], [6, -30], [24, -16], [44, -20], [66, -3], [66, 33], [132, 33], [130, 125], [24, 124], [24, 66], [-12, 64]], [[68, 24], [68, -112], [94, -114], [94, -3], [112, 0], [112, 24]], [[96, -2], [96, -92], [119, -92], [119, -2]], [[116, -96], [116, -145], [138, -145], [138, -96]], K.rect(107.4, -149.1, 43, 19, -.84), K.rect(27, -97, 14, 14, 0)];
    return res;
  }
});
})();
