/* Landmark: the Gateway Arches over Las Vegas Boulevard beside the STRAT, 89104 (lit 18 November 2020). Not a project: no dot, no card.
   Published by the city: 80 feet tall, each leg 140 feet over the road, the hanging emblem 20 by 40 feet. Place, spread of the feet, curve and emblem
   after the sign maker's own stills, measured by us (models/notes-gateway.md). The lamps change colour every night: drawn deep blue with pale blue edges.
   The emblem's colours (pink letters, pale gray striped board) after a free picture of 2 April 2023. The emblem's north face (a small Las Vegas between THE CITY OF and THANKS YOU) after one picture of a visitor guide, July 2026.
   Local frame: y up the Boulevard toward downtown, x to the right of it, metres; the crossing of the two arches is 0, 0. It stands inside the Strip's box. */
(function () {
'use strict';
VDMModels.define('L-gateway-arches', {
  name: 'Las Vegas Boulevard Gateway Arches', category: 'Tourism',
  lng: -115.155288, lat: 36.146902,
  clear: 0, rot: -28, drape: false,
  note: 'Two crossing steel arches with the hanging City of Las Vegas emblem. Height, span and emblem size are published by the city; the place and the spread of the feet are measured by us from the sign maker\'s pictures, good to about 4 metres. The lamps are drawn in one of their many colours.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#bcd0ff', material: 'precast' }), P = R.L.paint, i, k;
    var FX = 17.25, FY = 12.5, H = 24.4, N = 18, ZM = 3;   // feet, height of the back of the crown, pieces of each half, top of the bare metal foot
    var BLUE = P('#182668', .24, '#3a5cf0'), BLUE2 = P('#131d52', .14, '#3a5cf0'), LAMP = P('#a8b4f0', 1.5, '#a8b8ff'), STEEL = P('#8f9296', .03);
    /* one letter stroke: points [x, y, width] in the picture's pixels; f(px, py) gives [x, z] in metres; k metres a pixel.
       front at y = -d, thickness t behind it; the back is plain */
    function stroke(pts, f, k, d, t, L, side, back, north) {
      var n = pts.length, a = [], b = [], i;
      for (i = 0; i < n; i++) { var p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, h = pts[i][2] / 2, nx = -dy / l * h, ny = dx / l * h;
        a.push(f(pts[i][0] + nx, pts[i][1] + ny)); b.push(f(pts[i][0] - nx, pts[i][1] - ny)); }
      function quad(p, q, r, s, y0, y1, y2, y3, L, to) { R.facePoly([[[p[0], y0], p[1]], [[q[0], y1], q[1]], [[r[0], y2], r[1]], [[s[0], y3], s[1]]], L, to); }
      for (i = 0; i < n - 1; i++) {
        var m = [(a[i][0] + b[i + 1][0]) / 2, 0, (a[i][1] + b[i + 1][1]) / 2];
        quad(a[i], a[i + 1], b[i + 1], b[i], -d, -d, -d, -d, L, { toward: [0, north ? 1 : -1, 0] });
        if (back) quad(a[i], a[i + 1], b[i + 1], b[i], t - d, t - d, t - d, t - d, back, { toward: [0, 1, 0] });
        if (side) { quad(a[i], a[i + 1], a[i + 1], a[i], -d, -d, t - d, t - d, side, { from: [m[0], t / 2 - d, m[2]] }); quad(b[i], b[i + 1], b[i + 1], b[i], -d, -d, t - d, t - d, side, { from: [m[0], t / 2 - d, m[2]] }); }
      }
    }
    /* a flat shape: ring of [x, z] at y, facing north (s = 1) or south (s = -1) */
    function flat(ring, y, s, L) { K.triangulate(ring, []).forEach(function (t) { R.facePoly(t.map(function (p) { return [[p[0], y], p[1]]; }), L, { toward: [0, s, 0] }); }); }
    function edge(ring, y0, y1, L) { var r = K.orient(ring.slice(), true), n = r.length, i; for (i = 0; i < n; i++) { var p = r[i], q = r[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1];
      R.facePoly([[[p[0], y0], p[1]], [[q[0], y0], q[1]], [[q[0], y1], q[1]], [[p[0], y1], p[1]]], L, { toward: [dz, 0, -dx] }); } }
    function star(x, z, r, y, s, L) { var q = r * .3; flat([[x + r, z], [x + q, z + q], [x, z + r * 1.15], [x - q, z + q], [x - r, z], [x - q, z - q], [x, z - r * 1.15], [x + q, z - q]], y, s, L); }
    /* the arches: a parabola, thicker toward the feet; dep in the plane of the arch, wid across it */
    [[1, 1, 0], [1, -1, -.12]].forEach(function (A) {
      var l = Math.hypot(FX, FY), ux = FX * A[0] / l, uy = FY * A[1] / l, vx = -uy, vy = ux, sec = [], zs = 1 - ZM / (H - .6), sm = Math.sqrt(zs), ss = [1];
      for (i = N; i >= -N; i--) ss.push(sm * i / N); ss.push(-1);
      ss.forEach(function (s) { var a = Math.abs(s), dep = 1.05 + .85 * a * a, wid = .95 + .75 * a * a, tz = -2 * (H - .6) * s, tl = Math.hypot(l, tz), ns = -tz / tl, nz = l / tl, z = (H - .55) * (1 - s * s) + A[2];
        function pt(e, w, o) { var r = l * s + ns * dep * e; return [ux * r + vx * (wid / 2 * w + o), uy * r + vy * (wid / 2 * w + o), Math.max(0, z + nz * dep * e)]; }
        sec.push({ q: [pt(.5, -1, 0), pt(.5, 1, 0), pt(-.5, 1, 0), pt(-.5, -1, 0)], c: [ux * l * s, uy * l * s, z], p: pt, s: s }); });
      function q4(a, b, c, d, L, from) { R.facePoly([a, b, c, d].map(function (p) { return [[p[0], p[1]], p[2]]; }), L, { from: from }); }
      for (i = 0; i < sec.length - 1; i++) { var a = sec[i], b = sec[i + 1], foot = i === 0 || i === sec.length - 2, m = [0, 1, 2].map(function (j) { return (a.c[j] + b.c[j]) / 2; });
        for (k = 0; k < 4; k++) q4(a.q[k], b.q[k], b.q[(k + 1) % 4], a.q[(k + 1) % 4], foot ? STEEL : k % 2 ? BLUE : BLUE2, m);
        if (!foot) [-1, 1].forEach(function (w) { [[.5, .3], [-.3, -.5]].forEach(function (e) { q4(a.p(e[0], w, w * .05), b.p(e[0], w, w * .05), b.p(e[1], w, w * .05), a.p(e[1], w, w * .05), LAMP, m); }); }); }
    });

    /* the emblem, facing south: 40 feet wide; its foot 9 m over the road */
    var S = [
        [[142,192,22],[195,208,78],[206,300,70],[195,430,60],[180,575,62]],
        [[84,592,38],[130,576,58],[205,585,46],[300,608,44],[400,618,50],[470,592,60],[502,540,42]],
        [[372,374,26],[312,385,44],[272,450,50],[266,525,48],[302,525,40],[345,445,28]],
        [[372,374,40],[336,470,46],[328,528,42],[372,500,26]],
        [[496,388,48],[440,378,42],[405,428,44],[448,464,44],[486,482,48],[466,535,48],[418,556,46],[392,542,26],[424,505,22]],
        [[396,126,50],[480,106,42],[575,95,38],[610,135,48],[616,250,54],[610,400,58],[616,520,58],[640,574,48],[680,520,50],[735,400,48],[786,262,52]],
        [[772,472,26],[846,420,34],[850,366,34],[802,368,44],[766,450,52],[772,522,44],[812,534,36],[862,490,20]],
        [[1012,332,44],[940,350,50],[896,430,50],[892,500,44],[930,502,38],[984,405,32]],
        [[1032,326,54],[986,430,54],[965,520,54],[970,640,48],[938,730,44],[868,786,34],[780,790,24],[712,745,24],[706,670,24],[760,602,28],[850,560,30],[960,514,26],[1010,470,24]],
        [[1132,374,26],[1082,384,42],[1042,460,48],[1042,532,46],[1080,522,34],[1122,440,26]],
        [[1140,374,44],[1106,470,48],[1106,532,42],[1162,504,24]],
        [[1312,432,36],[1332,386,42],[1272,374,28],[1196,420,30],[1190,480,34],[1260,498,34],[1322,498,38],[1290,590,44],[1202,640,34],[1160,620,26],[1180,570,28],[1232,546,26]]],
      C = [[[158,112,13],[140,104,13],[126,120,13],[126,160,13],[140,176,13],[158,168,13]],[[176,102,14],[176,180,14]],[[190,108,13],[226,108,13]],[[208,108,14],[208,180,14]],[[232,102,13],[245,140,13],[258,102,13]],[[245,140,13],[245,180,13]],[[284,112,13],[296,104,12],[310,112,13],[310,170,13],[296,178,12],[284,170,13],[284,112,13]],[[332,180,14],[332,102,13]],[[326,108,13],[358,108,13]],[[332,140,12],[352,140,12]]],
      k0 = 12.2 / 1265, f = function (x, y) { return [(x - 712) * k0, 9.2 + (805 - y) * k0]; };
    var dia = [[710, 185], [1300, 412], [1338, 458], [1338, 515], [1300, 560], [710, 787], [150, 572], [108, 530], [98, 488], [108, 440], [150, 400]].map(function (p) { return f(p[0], p[1]); }),
      CAB = P('#a6b0b6', .16), CAB2 = P('#7f8990', .1), BACK = P('#5a5860', .03), TUBE = P('#e58ac4', 1.0, '#ff7fd0'), LET = P('#cc6890', .95, '#ff86b8'), LSIDE = P('#6e2450', .1, '#ff5cb0'), WH = P('#e8e2d4', .7, '#fff0d8');
    flat(dia, -.25, -1, CAB);
    /* the darker stripes across the board */
    function ext(z) { var a = 1e9, b = -1e9, n = dia.length, i; for (i = 0; i < n; i++) { var p = dia[i], q = dia[(i + 1) % n]; if (p[1] > z === q[1] > z) continue; var x = p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]); a = Math.min(a, x); b = Math.max(b, x); } return [a * .95, b * .95]; }
    for (i = 0; i < 6; i++) { var z0 = 10.15 + i * .76, e0 = ext(z0), e1 = ext(z0 + .32); flat([[e0[0], z0], [e0[1], z0], [e1[1], z0 + .32], [e1[0], z0 + .32]], -.29, -1, CAB2); }
    flat(dia, .25, 1, BACK); edge(dia, -.25, .25, BACK);
    for (i = 0; i < dia.length; i++) { var p = dia[i], q = dia[(i + 1) % dia.length], g = function (e) { return [e[0] * .965, 12.27 + (e[1] - 12.27) * .925]; }, p1 = g(p), q1 = g(q); flat([p, q, q1, p1], -.32, -1, TUBE); flat([p, q, q1, p1], .32, 1, TUBE); }
    S.forEach(function (s) { stroke(s, f, k0, .55, .3, LET, LSIDE, BACK); });
    C.forEach(function (s) { stroke(s, f, k0, .5, .1, WH, null, BACK); });
    [[1184,142,38,"r"],[1134,215,30,"c"],[1210,270,56,"y"]].forEach(function (s) { var c = f(s[0], s[1]), L = { r: P('#b02a4c', .6, '#ff8aa8'), c: P('#5aa9b8', .6, '#a8e4ff'), y: P('#d9a42c', .8, '#ffd86a') }[s[3]]; star(c[0], c[1], s[2] * k0, -.45, -1, L); star(c[0], c[1], s[2] * k0, -.4, 1, BACK); });
    var c0 = f(355, 140), c1 = f(410, 140); R.member([c0[0] - 2.2, -.38, c0[1]], [c1[0], -.38, c1[1]], .06, .06, BACK);
    var s0 = f(1205, 300), s1 = f(1205, 380); R.member([s0[0], -.38, s0[1]], [s1[0], -.3, s1[1]], .07, .07, BACK);
    /* the north face: the same script, small, and two lines of plain letters */
    var k2 = 5.6 / 1265, f2 = function (x, y) { return [(712 - x) * k2, 12.25 + (450 - y) * k2]; }, NL = P('#d05a90', .8, '#ff7ab8');
    S.forEach(function (s) { stroke(s, f2, k2, -.36, 0, NL, null, null, 1); });
    [['THE CITY OF', 3.3, 13.85], ['THANKS YOU', 3.6, 10.6]].forEach(function (t) { R.text([0, .36, t[2]], [-1, 0, 0], [0, 0, 1], t[1], .75, { name: t[0], style: 'letters' }); });
    /* the pole from the crown and the stay cables to the four legs */
    R.member([0, 0, f(0, 190)[1]], [0, 0, H - 1.6], .22, .22, STEEL);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (e) { var s = .66; R.member([e[0] * 5.9, 0, 12.4], [e[0] * FX * s, e[1] * FY * s, (H - .6) * (1 - s * s) - .5], .05, .05, STEEL); });
    return R.finish();
  }
});
})();
