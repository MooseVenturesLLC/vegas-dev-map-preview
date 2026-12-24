/* Landmark: Cannery Casino and Hotel, 2121 East Craig Road, North Las Vegas, 89030 (opened 2 January 2003): the brick gate with the name and the round picture, the canopy behind it, the 120 foot smokestack with CASINO, the CANNERY roof sign, the road sign on Craig Road, the three-floor hotel round its pool court, the cinema, the car house.
   Sources, cameras, every figure and its error: models/notes-cannery-nlv.md (2026-12-24).
   - Outline of the casino, the cinema and the car house: as our own map draws it (open map data), read from our page on 2026-12-24.
   - THE HOTEL IS MISSING ON OUR MAP. Its place, and the places of the stack, the roof sign and the road sign, come from a dated public aerial photograph (11 June 2022) and from cameras fitted to two pictures of the front.
   - After published pictures (for measuring only, not kept in the project): the gate, the canopy side, the wall with the arched windows, the stack, both signs, the north front of the hotel, the pool court, the cinema entrance.
   - Shown by no picture and drawn plain: the south and west walls of the casino and the cinema, the hotel's east front and south end, the car house but for its east side.
   Metres east (x) and north (y) of the point -115.1191, 36.2386; heights from the ground, which the page lets the feet of the walls follow. */
(function () {
'use strict';
/* the letters of CANNERY and CASINO: a heavy slab letter, capital height 1, flat pieces only (the same drawing as in l-boulder-station.js, with a Y added) */
var GL = (function () {
  function q(a, b, c, d) { return [[a, b], [c, b], [c, d], [a, d]]; }
  function arc(cx, cy, ax, ay, bx, by, a0, a1, n) { var o = [], i; for (i = 0; i < n; i++) { var s = (a0 + (a1 - a0) * i / n) * Math.PI / 180, t = (a0 + (a1 - a0) * (i + 1) / n) * Math.PI / 180; o.push([[cx + ax * Math.cos(s), cy + ay * Math.sin(s)], [cx + ax * Math.cos(t), cy + ay * Math.sin(t)], [cx + bx * Math.cos(t), cy + by * Math.sin(t)], [cx + bx * Math.cos(s), cy + by * Math.sin(s)]]); } return o; }
  function stem(x, w) { return [q(x, .11, x + w, .89), q(x - .09, 0, x + w + .09, .11), q(x - .09, .89, x + w + .09, 1)]; }
  var S = [[.7, .62, .07], [.69, .8, .13], [.55, .925, .13], [.34, .93, .15], [.17, .8, .2], [.22, .63, .25], [.45, .51, .27], [.66, .37, .25], [.67, .19, .2], [.5, .07, .15], [.28, .07, .13], [.13, .19, .13], [.1, .38, .07]], sg = [], i;
  for (i = 0; i + 1 < S.length; i++) { var a = S[i], b = S[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l / 2, ny = dx / l / 2, ex = dx * .12, ey = dy * .12; sg.push([[a[0] - ex + nx * a[2], a[1] - ey + ny * a[2]], [a[0] - ex - nx * a[2], a[1] - ey - ny * a[2]], [b[0] + ex - nx * b[2], b[1] + ey - ny * b[2]], [b[0] + ex + nx * b[2], b[1] + ey + ny * b[2]]]); }
  return {
    O: [.92, arc(.46, .5, .46, .52, .2, .4, 0, 360, 14)],
    E: [.82, stem(.1, .25).concat([q(.44, .89, .77, 1), q(.44, 0, .8, .11), q(.35, .45, .55, .56), q(.5, .36, .57, .66), [[.64, .89], [.71, .66], [.77, .66], [.77, .89]], [[.67, .11], [.8, .11], [.8, .36], [.73, .36]]])],
    R: [.94, stem(.1, .25).concat([q(.44, .89, .52, 1), q(.35, .45, .52, .55)], arc(.52, .725, .28, .275, .06, .165, -90, 90, 5), [[[.5, .47], [.72, .44], [.84, .11], [.6, .11]], q(.6, 0, .94, .11)])],
    A: [.98, [[[.36, 1], [.6, 1], [.89, .11], [.63, .11]], [[.36, 1], [.46, .86], [.24, .11], [.12, .11]], q(.24, .27, .64, .37), q(0, 0, .36, .11), q(.52, 0, .98, .11)]],
    I: [.44, stem(.1, .25)],
    N: [1, [q(.12, .11, .24, .89), q(0, .89, .34, 1), q(0, 0, .36, .11), [[.14, 1], [.42, 1], [.86, 0], [.6, 0]], q(.74, .2, .86, .89), q(.64, .89, .98, 1)]],
    C: [.86, arc(.46, .5, .46, .52, .2, .4, 48, 318, 10).concat([q(.72, .6, .8, .98)])],
    Y: [.94, [[[.04, .95], [.32, .95], [.6, .42], [.34, .42]], [[.66, .95], [.8, .95], [.58, .42], [.48, .42]], q(.34, .11, .6, .45), q(0, .89, .42, 1), q(.56, .89, .94, 1), q(.2, 0, .74, .11)]],
    S: [.8, sg]
  };
})();
VDMModels.define('L-cannery-nlv', {
  name: 'Cannery Casino and Hotel',
  category: 'Tourism',
  lng: -115.1191, lat: 36.2386,
  clear: 0, rot: 0,
  note: 'The brick gate, the smokestack, the roof sign and the wall beside the gate after published pictures, measured by us, good to about half a metre at the gate and two metres at the stack. ' +
    'The hotel after pictures and a public aerial photograph of 2022, good to about two metres. The road sign: its shape is good, its height only to about a fifth, its screens are dark on purpose. Assumed: the back walls, three sides of the car house, the cinema beside its entrance. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2b8', material: { stone: '#8a7466', glass: '#2b3338', coat: .3, light: '#ffe2b4' } });
    var P = R.L.paint, G = -.6, i, j, k;
    var BR = P('#5c3f36', .05, '#ff9a70'), BRT = P('#5a3a32', .01), STU = P('#55392e', .02), STUD = P('#49312a', .01), TAN = P('#7a6759', .03), WALL = P('#604c40', .02), CRM = P('#a08f77', .04), CRMD = P('#84745f', .02), WHT = P('#a99e8d', .04),
      ROPE = P('#e0a850', .85, '#ffc860'), DK = P('#1b1a1b', .01), DK2 = P('#332d2a', .01), PANE = P('#34434a', .05), WARM = P('#b98a4c', .45, '#ffce86'), DOOR = P('#4a4a3c', .03), SID = P('#5d5a50', .02),
      MET = P('#40302a', .01), METL = P('#45332c', .01), FAS = P('#6b4c38', .02), LOUV = P('#6e6152', .01), HOT = P('#675443', .02), CONC = P('#6c675f', .01), DECK = P('#5f5a55', .01), STEEL = P('#8a8478', .01), STEELD = P('#5c574f', .01), SPAN = P('#8d877c', .02),
      STACK = P('#a3967f', .03), STACKD = P('#8d816c', .02), REDL = P('#8e2a1c', .5, '#ff5030'), CREAM = P('#f0d9a4', .95, '#ffe6ae'), CREAMD = P('#d8b87c', .6, '#ffd694'), CRIM = P('#7c2230', .3, '#ff4a50'), SCR = P('#17131d', .03), FIELD = P('#6d5f54', .03),
      RF1 = P('#7d7b77', .01), RF2 = P('#82807b', .01), GRAV = P('#57483e', .01);

    /* a front: from the point ox,oy along dx,dy; u runs to the viewer's right, n outward */
    function front(ox, oy, dx, dy) { var l = Math.hypot(dx, dy); dx /= l; dy /= l; var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.d = [dx, dy, 0]; f.o = [dy, -dx, 0]; return f; }
    function face(a, b) { var f = front(a[0], a[1], b[0] - a[0], b[1] - a[1]); f.l = Math.hypot(b[0] - a[0], b[1] - a[1]); return f; }
    function back(f, u, n) { var p = f(u, n); return front(p[0], p[1], -f.d[0], -f.d[1]); }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (e) { return [f(e[0], n), e[1]]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    function out(f, a, b, z0, z1, n0, n1, L, Tp, nocap) { strip([f(a, n0), f(a, n1), f(b, n1), f(b, n0)], z0, z1, L); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; if (!nocap) cap(r, z1, Tp || L); if (z0 > .4) cap(r, z0, STUD, true); }
    function arc(c, h, zs, rise, m) { var o = [], q, w; for (q = 0; q <= m; q++) { w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    function pt(f, u, n, z) { var p = f(u, n); return [p[0], p[1], z]; }
    // a cream cornice in two steps over a wall whose face is n, back at nb, with the row of lamps under it
    function cornice(f, a, b, z0, z1, nb, n, lamp) { var m = z0 + (z1 - z0) * .42; out(f, a - .3, b + .3, z0, m, nb, n + .3, CRMD, CRMD); out(f, a - .85, b + .85, m, z1, nb, n + .85, CRM, CRM); if (lamp) on(f, a - .5, b + .5, m - .24, m - .04, n + .5, ROPE); }
    // an arched ring of trim
    function bow(f, c, h, zs, rise, t, m, n, L) { var A = arc(c, h, zs, rise, m), B = arc(c, h + t, zs, rise + t, m), q; for (q = 0; q < m; q++) poly(f, [A[q], B[q], B[q + 1], A[q + 1]], n, L); }
    function roofQ(p, L) { R.asRoof(function () { R.facePoly(p, L, { toward: [0, 0, 1] }); }); }

    /* ---- signs ---- */
    function glyph(f, c, u, z, h, n, L, g) { (GL[c][1]).forEach(function (q) { var cx = 0, cy = 0; q.forEach(function (e) { cx += e[0] / q.length; cy += e[1] / q.length; }); poly(f, q.map(function (e) { return [u + (e[0] + (g ? (e[0] > cx ? g : -g) : 0)) * h, z + (e[1] + (g ? (e[1] > cy ? g : -g) : 0)) * h]; }), n, L); }); }
    function stroke(f, p, m, n, L, g) { for (var k = 0; k + 1 < p.length; k++) { var a = p[k], b = p[k + 1], wa = a[2] + g, wb = b[2] + g, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ex = dx / l * wa * .24, ey = dy / l * wa * .24, fx = dx / l * wb * .24, fy = dy / l * wb * .24, x = -dy / l / 2, y = dx / l / 2; poly(f, [m(a[0] - ex + x * wa, a[1] - ey + y * wa), m(a[0] - ex - x * wa, a[1] - ey - y * wa), m(b[0] + fx - x * wb, b[1] + fy - y * wb), m(b[0] + fx + x * wb, b[1] + fy + y * wb)], n, L); } }
    // the written name, traced by us from the picture of the gate (its own picture points; down is plus)
    var SCRIPT = [[[300, 722, 82], [270, 690, 48], [220, 705, 58], [168, 768, 76], [132, 850, 88], [122, 935, 92], [142, 1005, 86], [188, 1040, 64], [245, 1036, 40], [292, 1010, 28], [325, 985, 18]],
      [[440, 775, 40], [385, 785, 46], [336, 850, 60], [322, 920, 60], [346, 965, 44], [385, 950, 28], [412, 890, 24]], [[440, 770, 48], [425, 860, 52], [416, 930, 50], [442, 950, 28], [472, 915, 18]],
      [[480, 782, 26], [510, 756, 40], [538, 748, 48], [526, 835, 50], [512, 922, 50]], [[532, 815, 22], [575, 752, 36], [620, 740, 48], [612, 815, 50], [602, 885, 50], [627, 902, 34], [662, 865, 18]],
      [[680, 764, 26], [712, 742, 40], [735, 735, 48], [718, 820, 50], [702, 905, 50]], [[724, 800, 22], [768, 742, 36], [812, 732, 48], [805, 810, 50], [796, 880, 50], [818, 896, 34], [852, 855, 18]],
      [[912, 826, 24], [965, 810, 34], [990, 768, 40], [962, 744, 34], [922, 762, 50], [893, 822, 56], [898, 882, 50], [938, 903, 34], [977, 892, 26], [1008, 858, 18]],
      [[1020, 782, 26], [1052, 770, 40], [1080, 772, 48], [1052, 855, 50], [1022, 935, 50]], [[1075, 830, 22], [1115, 784, 32], [1155, 795, 46], [1148, 822, 40]],
      [[1180, 826, 26], [1212, 812, 40], [1243, 818, 54], [1238, 900, 56], [1232, 985, 46]], [[1365, 870, 12], [1310, 948, 28], [1250, 1014, 42], [1185, 1044, 36], [1128, 1040, 40], [1100, 1012, 42], [1124, 996, 40]]];
    function name(f, cu, cz, k, n) { var m = function (x, y) { return [cu + (x - 720) / (1070 + .256 * y) * 1290 * k, cz - (y - 860) * k * 1.02]; }; SCRIPT.forEach(function (p) { stroke(f, p, m, n, REDL, 30); }); SCRIPT.forEach(function (p) { stroke(f, p, m, n + .14, CREAM, 0); }); }
    // the round picture, drawn simply: a dark-haired woman in white holding up a can, blue sky behind
    function disc(f, u, z, r, n) { function A(rr, m, L) { var o = [], q; for (q = 0; q < 20; q++) o.push([u + rr * Math.cos(q * .314159), z + rr * Math.sin(q * .314159)]); poly(f, o, m, L); } function S(p, m, L) { poly(f, p.map(function (e) { return [u + e[0] * r, z + e[1] * r]; }), m, L); }
      A(r * 1.13, n, ROPE); A(r * 1.06, n + .03, P('#1c2440', .03)); A(r, n + .06, P('#3d73a6', .22, '#8ec4ff')); var H = P('#161320', .01), SK = P('#b5775a', .16, '#ffc9a0'), W = P('#cfd0d2', .3);
      S([[-.86, -.42], [-.4, -.52], [.1, -.66], [.62, -.55], [.8, -.56], [.55, -.82], [.2, -.97], [-.2, -.97], [-.6, -.78]], n + .08, W);
      S([[-.2, .1], [-.05, -.52], [-.5, -.52], [-.84, -.38], [-.84, 0], [-.66, .38], [-.44, .64], [-.1, .82]], n + .09, H); S([[-.2, .1], [-.1, .82], [.24, .8], [.44, .62], [.4, .3], [.2, -.1]], n + .09, H); S([[-.05, -.52], [.22, -.52], [.3, -.3], [.24, -.05], [-.1, -.1]], n + .09, H);
      S([[-.36, -.1], [.02, -.25], [-.08, -.74], [-.42, -.5]], n + .1, SK); S([[-.2, .44], [.03, .67], [.3, .55], [.37, .2], [.3, -.16], [.08, -.36], [-.22, -.12], [-.38, .1]], n + .11, SK);
      S([[-.02, .02], [.24, -.04], [.18, -.16], [.05, -.12]], n + .13, W); S([[-.06, .34], [.1, .32], [.1, .24], [-.04, .25]], n + .13, H); S([[.2, .26], [.31, .24], [.3, .16], [.2, .18]], n + .13, H);
      S([[.48, -.08], [.84, -.04], [.86, -.3], [.74, -.56], [.52, -.52]], n + .1, SK); var c = [], q; for (q = 0; q < 10; q++) c.push([.78 + .2 * Math.cos(q * .6283), .13 + .2 * Math.sin(q * .6283)]); S(c, n + .12, P('#a9b6d2', .25)); }
    function words(f, u, z, w, h, n) { var p = f(u, n); R.text([p[0], p[1], z], f.d, [0, 0, 1], w, h, { name: 'CASINO \u00b7 HOTEL', style: 'letters', color: '#ff5a5a', k: .75, albedo: '#8c2434' }); }

    /* ================= outlines, open map data ================= */
    var CAS = [[-21.9, -85.9], [-22.4, -114.2], [80.8, -115.1], [80.8, -97.4], [90.5, -97.4], [90.5, -87.8], [100.1, -87.8], [100.6, -56.6], [90.5, -56.6], [90.5, -40.2], [93.4, -40.2], [93.4, -24.9], [89.5, -24.9], [89.5, -21], [75.1, -21], [75.1, -17.7], [69.3, -11.4], [16.7, 41.9], [-10.8, 31.8], [-18, 31.8], [-18, 13.1], [-21.9, 13.1]],
      CIN = [[-21.9, -85.9], [-21.9, -29.7], [-166.6, -28.7], [-167, -106.5], [-119.8, -107], [-119.8, -84.9]],
      GAR = [[-18, 104.8], [-165.1, 106.3], [-165.6, 13.6], [-18, 13.1]];
    // a hall: walls, a parapet with a cream edge, a roof set a little lower
    function hall(r, h, L, Rf, skip) { r = K.orient(r.slice(), true); var n = r.length, q, inn = K.offset(r, .45); for (q = 0; q < n; q++) { var a = r[q], b = r[(q + 1) % n], f = face(a, b); if (skip && skip(a, b)) continue; on(f, 0, f.l, G, h, 0, L); on(f, 0, f.l, h - .75, h, .14, CRM); on(f, 0, f.l, h - 1.05, h - .75, .07, CRMD); if (f.l > 6) on(f, 0, f.l, h * .72, h * .72 + .14, .05, CRMD); }
      R.asRoof(function () { R.band(r, inn, h, h, CRM); R.cap(inn, [], h - .8, Rf); }); R.walls(inn.slice().reverse(), h - .8, h, CRMD, 0); }

    /* ================= the casino ================= */
    var HC = 10.2; hall(CAS, HC, WALL, RF1);
    cap([[-17.3, 13.2], [-17.3, 31.2], [-10.6, 31.2], [16.4, 41], [44, 12.8]], HC - .72, GRAV);   // the brown gravelled roof of the addition, from the air
    (function () { // the wall with the arched windows, from the gate to the north corner; from u 28 on no picture is sharp enough: the same bays go on, blank
      var f = face([69.3, -11.4], [16.7, 41.9]), s = Math.hypot(69.3 - 53.4, -11.4 - 4.9), e = f.l; function W(u) { return s + u; }
      function field(a, b) { on(f, W(a), W(b), G, 2.6, .12, BR); on(f, W(a), W(b), 2.6, 9.2, .06, STU); on(f, W(a) + .35, W(b) - .35, 7.85, 9, .1, TAN); on(f, W(a), W(b), 7.3, 7.46, .16, CRM); }
      function pier(a, b) { out(f, W(a), W(b), G, 9.2, 0, .4, BR, CRM); on(f, W((a + b) / 2) - .42, W((a + b) / 2) + .42, 6.3, 7.1, .45, WHT); }
      function arch(a, b, z) { var c = W((a + b) / 2), h = (b - a) / 2, r = h * .42; poly(f, [[c - h, .9], [c + h, .9]].concat(arc(c, h, z - r, r, 8)), .14, PANE); bow(f, c, h, z - r, r, .28, 8, .18, WHT); for (var q = 1; q < 4; q++) on(f, c - h + q * h / 2 - .04, c - h + q * h / 2 + .04, .9, z - r + .1, .17, DK2); [2.2, 3.5].forEach(function (y) { on(f, c - h, c + h, y, y + .08, .17, DK2); }); }
      field(0, 11.2); arch(.8, 4.4, 6); arch(5.4, 7.3, 5.6); pier(11.2, 13.2); field(13.2, 20.6); arch(14.6, 18.9, 5.8); pier(20.2, 21.7);
      [21.7, 29.2, 36.7, 44.2].forEach(function (a) { var b = Math.min(a + 6, e - s); field(a, b); on(f, W(a) + .4, W(b) - .4, 3, 6.6, .16, FIELD); [.25, .75].forEach(function (t) { var u = W(a + (b - a) * t), p = f(u, .5); R.box(p[0], p[1], 6.75, .5, .5, .22, 0, DK2); on(f, u - .5, u + .5, 6.35, 6.6, .2, WARM); }); pier(b, Math.min(b + 1.5, e - s)); });
      cornice(f, 23.4, e, 9.2, HC, .1, .1, true);
      on(f, .2, s - 23.4 > 0 ? s - 23.4 : .3, G, HC, .02, WALL);
      // the short wall on the other side of the gate, and the wall round the corner to the north-west: the same fields, plain
      var g = face([89.5, -21], [75.1, -21]); on(g, 0, g.l, G, 2.6, .12, BR); [.8, 7.6].forEach(function (a) { on(g, a, a + 6, 3, 6.9, .08, TAN); on(g, a, a + 6, 7.85, 9, .08, TAN); }); on(g, 0, g.l, 7.3, 7.46, .14, CRM);
      var h = face([16.7, 41.9], [-10.8, 31.8]); on(h, 0, h.l, G, 2.6, .12, BR); for (i = 0; i < 4; i++) { on(h, .8 + i * 7.2, 6.8 + i * 7.2, 3, 6.9, .08, TAN); on(h, .8 + i * 7.2, 6.8 + i * 7.2, 7.85, 9, .08, TAN); } on(h, 0, h.l, 7.3, 7.46, .14, CRM); cornice(h, .5, h.l - .5, 9.2, HC, .1, .1, true);
      // its brick piers, arched window and arched door, from the free picture of 2020
      [[0, 1.2], [13.4, 14.9], [28, h.l]].forEach(function (p) { out(h, p[0], p[1], G, 9.2, 0, .4, BR, CRM); on(h, (p[0] + p[1]) / 2 - .4, (p[0] + p[1]) / 2 + .4, 6.3, 7.1, .45, WHT); }); [[18.1, 1.5, 5.6, PANE], [26.4, 1.15, 5.2, STUD]].forEach(function (w) { poly(h, [[w[0] - w[1], .05], [w[0] + w[1], .05]].concat(arc(w[0], w[1], w[2] - .6, .6, 8)), .14, w[3]); bow(h, w[0], w[1], w[2] - .6, .6, .28, 8, .18, WHT); });
    })();
    // the raised hall in the south-east and the lift house by the car house: from the air, heights estimated
    hall([[70, -87.8], [100.1, -87.8], [100.6, -56.6], [70, -56.6]], 13, WALL, RF2);
    // the lift house: tall and pale with a stepped cornice, its height and its east side from a free picture of 2020
    (function () { var l = [[-12, 13.6], [-6.4, 13.6], [-6.4, 22.4], [-12, 22.4]]; R.walls(l, HC - .9, 20.2, SPAN, 0); [[.35, 19.5, 20, CRMD], [.85, 20, 20.7, CRM]].forEach(function (e) { var o = K.offset(l, -e[0]); R.walls(o, e[1], e[2], e[3], 0); cap(o, e[1], STUD, true); cap(o, e[2], e[1] > 19.9 ? RF2 : CRM); }); })();
    [[2, -20, 4.6, 9], [2, -32, 4, 7], [21, -65, 9, 4.4], [68, -65, 8, 4.4], [66, -78, 8, 4], [20, -84, 9, 5], [60, -18, 3, 9], [3, -96, 4, 8], [26, 5, 9, 4]].forEach(function (b) { R.box(b[0], b[1], HC - .9, b[2], b[3], 2, 0, STEELD, P('#7a766e', .01)); });

    // the long ducts on the two white roofs, from the air
    [[[-13, -48], [-13, -72]], [[-13, -72], [19, -101]], [[19, -101], [70, -101]], [[-14, -60], [-22, -60]]].forEach(function (d) { R.member([d[0][0], d[0][1], HC - .3], [d[1][0], d[1][1], HC - .3], .7, .6, STEELD); });

    /* ================= the gate ================= */
    var F = front(88.6, 7.3, -16, 16.3), FB = back(F, 22.8, -2.4), U = 22.8, C = 11.4;
    [[0, 1.9], [20.9, 22.8]].forEach(function (p) { out(F, p[0], p[1], G, 10.2, -2.4, 0, BR); on(FB, U - p[1], U - p[0], G, 10.2, 0, BR); });
    [[5.1, 8.35], [14.45, 17.7]].forEach(function (p) { out(F, p[0], p[1], G, 14.1, -2.4, 0, BR); on(FB, U - p[1], U - p[0], G, 14.1, 0, BR); on(F, p[0] + (p[0] < 9 ? 1.55 : .02), p[1] - (p[0] < 9 ? .02 : 1.55), G, 14.1, .14, BR); });
    [[1.9, 5.1], [17.7, 20.9]].forEach(function (p) { var c = (p[0] + p[1]) / 2, a = p[0], b = p[1], h = 1.35; on(F, a, b, 4.95, 10.2, -.35, STU); on(FB, U - b, U - a, 4.95, 10.2, 0, STU); cap([F(a, -.35), F(a, -2.4), F(b, -2.4), F(b, -.35)], 4.95, WARM, true);
      on(F, a, c - h, G, 4.95, -.35, STU); on(F, c + h, b, G, 4.95, -.35, STU); [-1, 1].forEach(function (s) { poly(F, [[c + s * h, 4.1], [c + s * h, 4.95], [c, 4.95], [c + s * h * .5, 4.72], [c + s * h * .87, 4.45]], -.35, STU); }); bow(F, c, h, 4.1, .78, .3, 8, -.25, WHT);
      on(F, a + .3, b - .3, 7.55, 9.9, -.28, TAN); on(F, a, b, 6.9, 7.1, -.2, WHT); });
    [1, 6.35, 16.45, 21.8].forEach(function (u) { on(F, u - .42, u + .42, 5.85, 6.7, .2, WHT); }); [6.3, 16.5].forEach(function (u) { on(F, u - .42, u + .42, 11.6, 12.45, .2, WHT); });
    // the tall recess: brown field, arched cream edge, brick above and beside it
    out(F, 8.35, 14.45, 12.3, 15.8, -2.4, 0, BR); on(FB, U - 14.45, U - 8.35, 3.7, 15.8, 0, BR); on(F, 8.35, 14.45, 3.7, 12.4, -.5, STU); cap([F(8.35, 0), F(8.35, -2.4), F(14.45, -2.4), F(14.45, 0)], 3.7, WARM, true); strip([F(8.35, -.5), F(8.35, 0)], 3.7, 12.4, STUD); strip([F(14.45, 0), F(14.45, -.5)], 3.7, 12.4, STUD);
    poly(F, [[8.35, 12.3], [14.45, 12.3]].concat(arc(C, 3.05, 12.3, 1.55, 14)), .05, STU); poly(F, arc(C, 2.55, 11.7, 1.6, 12), .1, TAN); bow(F, C, 3.05, 12.3, 1.55, .42, 14, .16, WHT);
    on(F, 8.6, 14.2, G, 3.7, -2.3, STUD); on(F, 9.2, 13.6, G, 3.3, -2.2, P('#8a6a44', .3, '#ffce86'));
    cornice(F, 0, 5, 10.2, 11.1, -2.4, 0, true); cornice(F, 17.8, 22.8, 10.2, 11.1, -2.4, 0, true); cornice(F, 5.1, 8.2, 14.1, 15.2, -2.4, 0, true); cornice(F, 14.6, 17.7, 14.1, 15.2, -2.4, 0, true); cornice(F, 8.35, 14.45, 15.8, 16.95, -2.4, 0, true);
    name(F, C, 5.52, .00483, -.2); disc(F, C, 8.35, 1.42, -.35); words(F, C, 4.12, 4.4, .72, -.36);
    // two flag poles before the gate
    [[3.6, ['#7d2521', '#a9a59b', '#29304f']], [16.4, ['#22407c', '#22407c', '#22407c']]].forEach(function (p, q) { var a = F(p[0], 4.5), f1 = front(a[0], a[1], .75, -.66), f2 = front(a[0], a[1], -.75, .66); R.pipe([a[0], a[1], G], [a[0], a[1], 12.6], .08, DK2, { seg: 5 }); for (i = 0; i < 5; i++) { var L = P(q ? p[1][0] : p[1][i & 1], .03); on(f1, .08, 1.3, 10.8 + i * .3, 11.1 + i * .3, 0, L); on(f2, -1.3, -.08, 10.8 + i * .3, 11.1 + i * .3, 0, L); } if (!q) { on(f1, .08, .7, 11.4, 12.3, .03, P(p[1][2], .03)); on(f2, -.7, -.08, 11.4, 12.3, .03, P(p[1][2], .03)); } });

    /* ---- the canopy behind the gate: metal roof in two steps, boarded sides with small square lamps ---- */
    (function () { var n0 = -2.4, n1 = -23.6; [-1, 1].forEach(function (s) { function u(d) { return C + s * d; } var o = [s * F.d[0], s * F.d[1], 0], m = [o[0] * .4, o[1] * .4, 1];
        roofQ([[F(u(11.7), n0), 7.1], [F(u(11.7), n1), 7.1], [F(u(5.6), n1), 10.2], [F(u(5.6), n0), 10.2]], MET); quad([[F(u(5.6), n0), 10.2], [F(u(5.6), n1), 10.2], [F(u(5.6), n1), 11.2], [F(u(5.6), n0), 11.2]], LOUV, o); roofQ([[F(u(6.3), n0), 11], [F(u(6.3), n1), 11], [F(C, n1), 14], [F(C, n0), 14]], METL);
        quad([[F(u(6.3), n0), 11], [F(u(6.3), n1), 11], [F(u(6.3), n1), 10.75], [F(u(6.3), n0), 10.75]], FAS, o); quad([[F(u(11.7), n0), 7.1], [F(u(11.7), n1), 7.1], [F(u(11.7), n1), 6.85], [F(u(11.7), n0), 6.85]], FAS, o);
        quad([[F(u(11.35), n0), 4.45], [F(u(11.35), n1), 4.45], [F(u(11.35), n1), 6.9], [F(u(11.35), n0), 6.9]], SID, o); for (i = 0; i < 4; i++) quad([[F(u(11.38), n0), 4.9 + i * .5], [F(u(11.38), n1), 4.9 + i * .5], [F(u(11.38), n1), 4.95 + i * .5], [F(u(11.38), n0), 4.95 + i * .5]], DK2, o);
        for (i = 0; i < 9; i++) { var a = -4 - i * 2.3; quad([[F(u(11.42), a), 4.75], [F(u(11.42), a - .55), 4.75], [F(u(11.42), a - .55), 5.35], [F(u(11.42), a), 5.35]], CREAMD, o); }
        [-12.5].forEach(function (n) { var p = F(u(10.8), n); R.box(p[0], p[1], G, 1.3, 1.3, 5.1, Math.atan2(F.d[1], F.d[0]), BR); }); });
      cap([F(0.1, n0), F(0.1, n1), F(22.7, n1), F(22.7, n0)], 4.45, P('#6a5238', .16, '#ffd9a0'), true); cap([F(.6, -.4), F(.6, n1), F(22.2, n1), F(22.2, -.4)], .05, P('#4f4a46', .02));
      // the second front, on the casino wall
      [[0, 3.9], [18.9, 22.8]].forEach(function (p) { out(F, p[0], p[1], G, 11.2, -28, -23.6, BR); cornice(F, p[0], p[1], 11.2, 12.2, -28, -23.6, true); }); out(F, 3.9, 18.9, G, 14.6, -27, -24, BR); out(F, 8.2, 14.6, 14.6, 16.4, -27, -24, BR); cornice(F, 3.9, 8.1, 14.6, 15.6, -27, -24, true); cornice(F, 14.7, 18.9, 14.6, 15.6, -27, -24, true); cornice(F, 8.2, 14.6, 16.4, 17.6, -27, -24, true);
      on(F, 5.5, 17.3, 0, 3.5, -23.9, WARM); for (i = 0; i <= 6; i++) on(F, 5.5 + i * 1.95, 5.62 + i * 1.95, 0, 3.5, -23.86, DOOR); on(F, 5.5, 17.3, 2.4, 2.5, -23.86, DOOR); })();
    R.glow(72, 7, .3, 14, 12, .78, '#ffc070', .16);

    /* ================= the smokestack: 120 feet = 36.6 m, with CASINO down two sides ================= */
    (function () { var x = -.6, y = 2.8, prof = [[2.6, HC - 1], [2.42, 14], [2.2, 20], [1.98, 28], [1.76, 33.6], [2.02, 33.65], [2.02, 34.05], [1.78, 34.1], [1.84, 35.7], [2, 35.8], [2, 36.35], [1.55, 36.6], [1.4, 35.4]];
      R.lathe(x, y, prof.slice(0, 5), 18, STACK); R.lathe(x, y, prof.slice(4), 18, STACKD); R.cyl(x, y, 1.45, 35.3, 35.4, 12, DK); [[.9, .8, 1.6], [-1.2, .5, 1.1], [.2, -1.2, 1.3]].forEach(function (a) { R.pipe([x + a[0], y + a[1], 36.4], [x + a[0], y + a[1], 36.6 + a[2]], .06, DK2, { seg: 4 }); }); R.lathe(x, y, [[.05, 36.2], [.28, 36.5], [.22, 36.95], [.03, 37.1]], 6, P('#a02818', .9, '#ff4030'));
      [26, 116].forEach(function (az) { var a = az * Math.PI / 180, nx = Math.sin(a), ny = Math.cos(a); 'CASINO'.split('').forEach(function (c, q) { var zt = 33.4 - q * 3.05, h = 2.5, r = 1.76 + (33.6 - (zt - h / 2)) * .0325 + .3, f = front(x + nx * r, y + ny * r, -ny, nx), w = GL[c][0] * h; glyph(f, c, -w / 2, zt - h, h, 0, REDL, .045); glyph(f, c, -w / 2, zt - h, h, .1, CREAM, 0); }); }); })();

    /* ================= the roof sign, CANNERY, on its open steel frame, facing north ================= */
    (function () { var f = front(39.3, 12.4, -1, 0), z = 10.95, h = 3.8, U0 = [2.6, 6.1, 10.2, 14.9, 19.4, 22.9, 26.3];
      'CANNERY'.split('').forEach(function (c, q) { glyph(f, c, U0[q], z, h, .2, REDL, .04); glyph(f, c, U0[q], z, h, .36, CREAM, 0); });
      for (i = 0; i <= 8; i++) { var u = i * 4.05; R.member(pt(f, u, 0, HC - .8), pt(f, u, 0, 15.2), .16, .16, STEELD); R.member(pt(f, u, -.1, 14.6), pt(f, u, -3.4, HC - .8), .12, .12, STEELD); if (i < 8) R.member(pt(f, u, -.05, HC), pt(f, u + 4.05, -.05, 15.1), .1, .1, STEELD); } [10.8, 12.9, 15.2].forEach(function (y) { R.member(pt(f, 0, 0, y), pt(f, 32.4, 0, y), .14, .14, STEELD); }); })();

    /* ================= the road sign on Craig Road: place and depth from the air, the shape from a picture, the height estimated ================= */
    (function () { var cx = 81, cy = 104, d = 3.2, zt = [16, 17.9];
      [front(cx + d, cy, 0, 1), front(cx - d, cy, 0, -1)].forEach(function (f) { var AR = P('#6a3d2a', .02), PNL = P('#98908a', .12, '#fff0e0');
        out(f, -4, 4, 10.8, zt[0], -1, 0, AR); out(f, -2.9, 2.9, zt[0], zt[1], -1, 0, AR); on(f, -3.75, 3.75, 11.05, 14.9, .05, PNL); poly(f, [[-2.55, 14.9], [2.55, 14.9]].concat(arc(0, 2.55, 14.9, 2.3, 12)), .05, PNL);
        cornice(f, -2.9, 2.9, zt[1], 19.1, -1, 0, true); [-1, 1].forEach(function (s) { cornice(f, s < 0 ? -5.4 : 3.35, s < 0 ? -3.35 : 5.4, zt[0] - .1, zt[0] + 1.15, -1.2, 0, true); });
        name(f, 0, 13.15, .0055, .2); disc(f, 0, 15.75, 1.15, .1); words(f, 0, 11.55, 6.6, .85, .1);
        out(f, -4.05, 4.05, 6.9, 10.6, -.9, .1, STEELD); on(f, -3.85, 3.85, 7.1, 10.4, .14, SCR); out(f, -4.05, 4.05, 3.3, 6.7, -.9, .1, STEELD); on(f, -3.85, 3.85, 3.5, 6.5, .14, SCR);
        // the two lattice towers of this face
        [-4.7, 4.7].forEach(function (u) { [-.55, .55].forEach(function (a) { [-.1, -1.2].forEach(function (n) { R.member(pt(f, u + a, n, G), pt(f, u + a, n, zt[0]), .2, .2, STEEL); }); }); for (i = 0; i < 9; i++) { var z = i * 1.75; R.member(pt(f, u - .55, -.1, z), pt(f, u + .55, -.1, z + 1.75), .12, .1, STEEL); R.member(pt(f, u + .55, -.1, z), pt(f, u - .55, -.1, z + 1.75), .12, .1, STEEL); R.member(pt(f, u + (u > 0 ? .55 : -.55), -.1, z), pt(f, u + (u > 0 ? .55 : -.55), -1.2, z + 1.75), .12, .1, STEEL); } }); });
      cap([[cx - d, cy - 4], [cx + d, cy - 4], [cx + d, cy + 4], [cx - d, cy + 4]], 15.4, STEELD); })();

    /* ================= the hotel: three floors, metal roof in two steps; missing on our map, placed from the air ================= */
    (function () { var X0 = 92.5, XE = 166.4, XW = 145, YN = -24.7, YS = -44.4, YB = -113, zw = 10.7, ze = 10.8;
      function win(f, u, z, n, nof) { on(f, u - 1.05, u + 1.05, z, z + 2.05, n + .05, PANE); on(f, u - .04, u + .04, z, z + 2.05, n + .08, DK2); if (!nof) on(f, u - 1.05, u + 1.05, z + 2.05, z + 2.15, n + .07, DK2); }
      // one front of l metres: brick below, cream band, two floors of windows between brick piers with a small white diamond
      function frontage(f, l, m) { var b = l / m, q; on(f, 0, l, G, 3.7, 0, BR); on(f, 0, l, 3.7, zw, 0, HOT); out(f, 0, l, 3.7, 4.2, 0, .22, CRMD, CRM); for (q = 0; q < m; q++) { var u = (q + .5) * b; on(f, u - 1.2, u + 1.2, 2.9, 3.7, .03, HOT); win(f, u, .8, 0, 1); win(f, u, 4.7, 0); win(f, u, 7.85, 0); if (q) { on(f, q * b - .5, q * b + .5, 4.2, zw, .12, BR); poly(f, [[q * b - .3, 9.95], [q * b, 9.6], [q * b + .3, 9.95], [q * b, 10.3]], .16, WHT); } } }
      frontage(front(XE, YN, -1, 0), XE - X0, 18); frontage(front(XE, YB, 0, 1), YN - YB, 21); frontage(front(X0, YS, 1, 0), XW - X0, 12); frontage(front(XW, YS, 0, -1), YS - YB, 16);
      // south end, plain
      var s = front(XW, YB, 1, 0), l = XE - XW; on(s, 0, l, G, 3.7, 0, BR); on(s, 0, l, 3.7, 4.2, .1, CRM); on(s, 0, l, 4.2, zw, 0, HOT); poly(s, [[0, zw], [l, zw], [16, 13], [16, 14.2], [12.2, 16.4], [8.2, 14.2], [8.2, 13]], 0, HOT);
      // roofs: the outer low slopes, a band of louvres, the upper roof
      var lo = 13, le = 14.2, rt = 16.5, xe = 167.1, yn = -24, ys = -45.1, xw = 144.3, yb = -113.6;
      roofQ([[[X0, yn], ze], [[xe, yn], ze], [[161, -30.6], lo], [[X0, -30.6], lo]], MET); roofQ([[[xe, yn], ze], [[xe, yb], ze], [[161, yb], lo], [[161, -30.6], lo]], MET); roofQ([[[X0, ys], ze], [[xw, ys], ze], [[153.2, -41.2], lo], [[X0, -41.2], lo]], METL); roofQ([[[xw, ys], ze], [[xw, yb], ze], [[153.2, yb], lo], [[153.2, -41.2], lo]], METL);
      quad([[[X0, -30.6], lo], [[161, -30.6], lo], [[161, -30.6], le], [[X0, -30.6], le]], LOUV, [0, 1, 0]); quad([[[161, -30.6], lo], [[161, yb], lo], [[161, yb], le], [[161, -30.6], le]], LOUV, [1, 0, 0]); quad([[[X0, -41.2], lo], [[153.2, -41.2], lo], [[153.2, -41.2], le], [[X0, -41.2], le]], LOUV, [0, -1, 0]); quad([[[153.2, -41.2], lo], [[153.2, yb], lo], [[153.2, yb], le], [[153.2, -41.2], le]], LOUV, [-1, 0, 0]);
      roofQ([[[X0, -30], le - .15], [[161.6, -30], le - .15], [[157.2, -35.9], rt], [[X0, -35.9], rt]], MET); roofQ([[[161.6, -30], le - .15], [[161.6, yb], le - .15], [[157.2, yb], rt], [[157.2, -35.9], rt]], MET); roofQ([[[X0, -41.8], le - .15], [[152.6, -41.8], le - .15], [[157.2, -35.9], rt], [[X0, -35.9], rt]], METL); roofQ([[[152.6, -41.8], le - .15], [[152.6, yb], le - .15], [[157.2, yb], rt], [[157.2, -35.9], rt]], METL);
      // eaves
      [[[xe, yn], [X0, yn]], [[xe, yb], [xe, yn]], [[X0, ys], [xw, ys]], [[xw, ys], [xw, yb]]].forEach(function (e) { strip(e, ze - .35, ze, FAS); }); cap([[X0, yn], [X0, YN], [XE, YN], [XE, yb], [xe, yb], [xe, yn]], ze - .35, FAS, true); cap([[X0, ys], [X0, YS], [XW, YS], [XW, yb], [xw, yb], [xw, ys]], ze - .35, FAS, true);
      [[[161.6, -30], [X0, -30]], [[161.6, yb], [161.6, -30]], [[X0, -41.8], [152.6, -41.8]], [[152.6, -41.8], [152.6, yb]]].forEach(function (e) { strip(e, le - .4, le - .15, FAS); });
      // the two cross gables on the north front (their places from the air)
      [115.2, 153.3].forEach(function (c) { var f = front(c, YN, -1, 0), n = 1, yf = YN + 1; on(f, -6, 6, G, 3.7, n, BR); on(f, -6, 6, 3.7, 4.2, n + .2, CRM); poly(f, [[-6, 4.2], [6, 4.2], [6, zw], [3.2, 12.3], [3.2, 14], [0, 16.2], [-3.2, 14], [-3.2, 12.3], [-6, zw]], n, HOT); strip([f(-6, 0), f(-6, n)], G, zw, HOT); strip([f(6, n), f(6, 0)], G, zw, HOT);
        [-2.4, 2.4].forEach(function (u) { win(f, u, .8, n, 1); win(f, u, 4.7, n); win(f, u, 7.85, n); }); poly(f, [[-1.3, 12.2], [1.3, 12.2]].concat(arc(0, 1.3, 13.2, .9, 8)), n + .06, PANE); on(f, -.04, .04, 12.2, 14, n + .1, DK2);
        [-1, 1].forEach(function (g) { roofQ([[[c + g * 6.6, yf + .5], ze - .1], [[c + g * 6.6, YN - 1], ze - .1], [[c + g * 3.2, -31], 12.6], [[c + g * 3.2, yf + .5], 12.6]], METL); quad([[[c + g * 3.2, yf], 12.4], [[c + g * 3.2, -31], 12.4], [[c + g * 3.2, -31], 14], [[c + g * 3.2, yf], 14]], LOUV, [g, 0, 0]); roofQ([[[c + g * 3.9, yf + .6], 13.8], [[c + g * 3.9, -31.5], 13.8], [[c, -35.9], rt], [[c, yf + .6], rt]], METL);
          poly(f, [[-g * 6.6, ze - .1], [-g * 3.2, 12.6], [-g * 3.2, 12.3], [-g * 6.6, ze - .4]], n + .5, FAS); poly(f, [[-g * 3.9, 13.8], [0, rt], [0, rt - .35], [-g * 3.9, 13.45]], n + .6, FAS); }); });
      // two small gables on the east front: seen from the air only, plain
      [-56.7, -94.3].forEach(function (c) { var f = front(XE, c, 0, 1); on(f, -4.5, 4.5, G, 3.7, 1.4, BR); poly(f, [[-4.5, 3.7], [4.5, 3.7], [4.5, zw], [0, 12.7], [-4.5, zw]], 1.4, HOT); strip([f(-4.5, 0), f(-4.5, 1.4)], G, zw, HOT); strip([f(4.5, 1.4), f(4.5, 0)], G, zw, HOT); [-1, 1].forEach(function (g) { roofQ([[[xe + 1.3, c + g * 5], ze - .1], [[XE - .6, c + g * 5], ze - .1], [[162.4, c], 12.9], [[xe + 1.3, c], 12.9]], METL); }); [-2, 2].forEach(function (u) { win(f, u, .8, 1.4, 1); win(f, u, 4.7, 1.4); win(f, u, 7.85, 1.4); }); });
      // the brick end by the casino
      out(front(X0, -23.4, -1, 0), 0, 2.8, G, 12.4, -22.4, 0, BR); cornice(front(X0, -23.4, -1, 0), 0, 2.8, 12.4, 13.4, -22.4, 0); strip([[X0, -45.8], [X0, -23.4]], G, 12.4, BR);
      // the pool court
      cap([[103, -60], [142, -47.5], [142, -109], [103, -109]], .04, P('#6a645e', .01));
      R.pool(K.orient([[122.6, -69.5], [124.6, -67.2], [129.4, -67.8], [131.4, -70.6], [130.6, -73.4], [128.9, -75], [130.8, -76.8], [131.2, -80], [128.6, -83], [124.8, -83.2], [122.8, -80.6], [123.6, -75.2]], true), .05, { coping: .5 });
      R.pool([[136.1, -75.6], [135.6, -74.4], [134.4, -73.9], [133.2, -74.4], [132.7, -75.6], [133.2, -76.8], [134.4, -77.3], [135.6, -76.8]], .05, { coping: .4 });
      var UM = P('#5f1b17', .03), OR = P('#7d3f1c', .03); [[118.5, -66], [118.5, -84.5], [133, -66], [135, -84], [137.5, -70.5], [137.5, -80.5], [126, -88]].forEach(function (p) { R.lathe(p[0], p[1], [[1.7, 2.2], [.05, 2.9]], 8, UM); R.member([p[0], p[1], 0], [p[0], p[1], 2.5], .07, .07, DK2); [-1.2, 1.2].forEach(function (a) { R.box(p[0] + a, p[1] + 1.4, .05, .7, 1.9, .4, 0, OR); }); });
      [[122.5, -64.8, 9], [132.5, -86, 8.5]].forEach(function (p) { R.palm(p[0], p[1], { h: p[2], color: '#39452b', k: .12 }); });
    })();
    [[42, 41.8], [49.5, 37], [56, 32], [64.5, 27], [101, -12.5], [111, -13.5]].forEach(function (p, q) { R.palm(p[0], p[1], { h: 8.2 + (q % 3) * .6, color: '#39452b', k: .12 }); });

    /* ================= the cinema: its entrance as pictured, the long walls plain ================= */
    (function () { var H = 12.2; hall(CIN, H, WALL, RF2); var f = front(-21.9, -29.7, -1, .0069), c = 67;
      function bay(a, b) { on(f, a, b, G, 2.7, .3, BR); on(f, a, b, 2.7, 11, .25, STU); on(f, a + .5, b - .5, 3.2, 8.1, .3, TAN); on(f, a + .5, b - .5, 9, 10.7, .3, TAN); on(f, a, b, 8.45, 8.65, .36, WHT); [.3, .5, .7].forEach(function (t) { var u = a + (b - a) * t; on(f, u - .35, u + .35, 8.05, 8.4, .8, DK2); on(f, u - .8, u + .8, 7.3, 8, .34, P('#a89478', .2, '#ffe6c0')); }); }
      bay(c - 16, c - 6.6); bay(c + 6.6, c + 16); [[-17.6, -16], [16, 17.6]].forEach(function (p) { out(f, c + p[0], c + p[1], G, 11, 0, .7, BR); on(f, c + (p[0] + p[1]) / 2 - .4, c + (p[0] + p[1]) / 2 + .4, 7.6, 8.4, .75, WHT); }); cornice(f, c - 17.6, c - 6.8, 11, 12.4, 0, .5, true); cornice(f, c + 6.8, c + 17.6, 11, 12.4, 0, .5, true);
      [[-6.8, -5], [5, 6.8]].forEach(function (p) { out(f, c + p[0], c + p[1], G, 13.8, -1, 1, BR); on(f, c + (p[0] + p[1]) / 2 - .4, c + (p[0] + p[1]) / 2 + .4, 7.6, 8.5, 1.05, WHT); }); out(f, c - 5, c + 5, 4.2, 13.8, -1, .8, STU); on(f, c - 4.6, c + 4.6, 4.9, 13.4, .85, P('#8a7770', .06, '#ffe6dc')); cornice(f, c - 6.8, c + 6.8, 13.8, 15.4, -1, 1, true);
      on(f, c - 5, c + 5, 0, 4.2, .1, WARM); for (i = 0; i <= 10; i++) on(f, c - 5 + i, c - 4.86 + i, 0, 3.1, .14, DOOR); [2.35, 3.1].forEach(function (z) { on(f, c - 5, c + 5, z, z + .14, .14, DOOR); });
      // the curved canopy
      (function () { var A = [], B = [], q; for (q = 0; q <= 10; q++) { var t = -1 + q / 5; A.push(f(c + t * 6.6, 1 + 3.4 * Math.sqrt(Math.max(0, 1 - t * t * .72)))); } strip(A, 3.75, 4.5, P('#4c5148', .02)); B = A.concat([f(c + 6.6, .9), f(c - 6.6, .9)]); cap(B, 4.5, P('#565b52', .01)); cap(B, 3.75, P('#8a7a5c', .25, '#ffe0a8'), true); })();
      var YEL = '#ffc814'; [['GALAXY', 11.6, 8.6, 2.3], ['THEATRES', 6.35, 8.8, 2.1]].forEach(function (t) { var p = f(c, 1.02); R.text([p[0], p[1], t[1]], f.d, [0, 0, 1], t[2], t[3], { name: t[0], style: 'letters', color: YEL, k: 1.25, albedo: '#e0a020' }); });
      // the swirl between the two words, two sickles
      (function () { var y = P('#e8a818', .95, '#ffc020'), rd = P('#8e2a1c', .5, '#ff4030'), z = 8.8, S = [[[1.9, .95, .1], [.7, .7, .3], [-.7, .15, .5], [-1.35, -.35, .45], [-1.1, -.6, .3], [-.3, -.6, .1]], [[-1.9, -.95, .1], [-.7, -.7, .3], [.7, -.15, .5], [1.35, .35, .45], [1.1, .6, .3], [.3, .6, .1]]]; S.forEach(function (p) { stroke(f, p, function (x, v) { return [c + x, z + v]; }, .93, rd, .2); stroke(f, p, function (x, v) { return [c + x, z + v]; }, 1.02, y, 0); }); })();
      [[-60, -75, 6, 3], [-48, -46, 7, 3], [-54, -66, 7, 3], [-95, -40, 3, 3], [-88, -52, 3, 3], [-112, -55, 3, 3], [-126, -56, 3, 3], [-138, -60, 3, 3], [-146, -88, 5, 4], [-141, -45, 3, 3]].forEach(function (b) { R.box(b[0], b[1], H - .9, b[2], b[3], 1.9, 0, STEELD, P('#7a766e', .01)); }); })();

    /* ================= the car house: open decks, pale; five decks above the ground, 18 m, and the brick panels of its east side after a free picture of 2020; the other sides plain ================= */
    (function () { var r = K.orient(GAR.slice(), true), n = 5, D = 3.45, q; R.walls(K.offset(r, 1.4), G, n * D, P('#292725', .03), 0);
      for (k = 0; k <= n; k++) { var a = k ? k * D - .5 : G, b = k * D + 1; R.walls(r, a, b, SPAN, 0); if (k) R.cap(r, [], a, DK2, true); R.band(r, K.offset(r, .3), b, b, WHT); R.walls(K.offset(r, .3).slice().reverse(), k * D, b, SPAN, 0); }
      cap(K.offset(r, .3), n * D, DECK); for (i = 0; i < 4; i++) { var f = face(r[i], r[(i + 1) % 4]), m = Math.round(f.l / 9.2); for (j = 0; j <= m; j++) { var u = Math.min(f.l - .5, Math.max(.5, f.l * j / m)); on(f, u - .4, u + .4, G, n * D, -.1, SPAN); if (Math.abs(f.o[0] - 1) < .1 && j < m) for (k = 1; k <= n; k++) on(f, u + 1.6, u + f.l / m - 1.6, k * D - .15, k * D + .65, .05, BR); } }
      var LN = P('#8f8b82', .02); for (i = 0; i < 9; i++) { var y = 20.5 + i * 9.8; quad([[[-160, y], n * D + .06], [[-24, y], n * D + .06], [[-24, y + .25], n * D + .06], [[-160, y + .25], n * D + .06]], LN, [0, 0, 1]); }
      quad([[[-151, 33], n * D + .05], [[-124, 33], n * D + .05], [[-124, 50], n * D + .05], [[-151, 50], n * D + .05]], P('#4c4844', .01), [0, 0, 1]);
      for (i = 0; i < 20; i++) { var row = Math.floor(R.rand() * 8), px = -156 + Math.floor(R.rand() * 48) * 2.7, py = 24 + row * 9.8; if (px > -153 && px < -122 && py > 30 && py < 53) continue; R.box(px, py, n * D + .3, 1.8, 4.4, .75, 0, P(['#8b8d90', '#3a3f48', '#6b2420', '#9a958a'][i % 4], .02)); R.box(px, py - .2, n * D + 1.05, 1.6, 2.2, .5, 0, DK); }
      for (i = 0; i < 8; i++) { var lx = -148 + (i % 4) * 37, ly = i < 4 ? 40 : 80; if (lx < -122 && ly < 50) continue; R.member([lx, ly, n * D], [lx, ly, n * D + 6], .16, .16, STEELD); R.box(lx, ly, n * D + 5.95, 1.8, .5, .16, 0, DK2); } })();

    var res = R.finish();
    // the map's own three blocks go; the hotel's ground is kept free as well (the map has nothing there but trees)
    res.masks = [CAS, CIN, GAR, [[95, -110], [165, -110], [165, -26], [95, -26]]];
    res.plants = [[[-24, 12], [-24, -28], [-169, -27], [-169, -109], [-118, -109], [-118, -88], [-24, -88], [-24, -117], [84, -117], [100, -111], [143, -116], [170, -116], [170, -21], [118, -21], [118, -9], [96, -6], [94, 8], [73, 28], [66, 29], [56, 37], [41, 47], [36, 42], [48, 26], [18, 45], [-12, 34]], [[-168, 11], [-16, 11], [-16, 107], [-168, 108.5]], [[74, 97], [88, 97], [88, 111], [74, 111]]];
    return res;
  }
});
})();
