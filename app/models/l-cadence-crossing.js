/* Landmark: Cadence Crossing Casino, 920 North Boulder Highway, Henderson (opened 25 March 2026 beside the old Jokers Wild): one low box of tan, cream and white panels, the white west front with its name, two entrances with CASINO in letters, the tall road sign.
   Sources, cameras, every figure and its error: models/notes-cadence-crossing.md (2026-12-24).
   - Outline: measured by us from a published aerial picture of February 2026, fitted to the roads our own map draws (open map data, read from our page on 2026-12-24); good to about 2 metres. Our map draws no building here.
   - After pictures: the west front and its corner, the north side as far as the entrance, the name, the north entrance, the roof. The road sign's place is where its steel stood in February 2026; its form is after the published drawing.
   - Shown by no picture and drawn plain: the south and east walls, the north side beyond the entrance (its panels' places are a guess).
   Metres east (x) and north (y) of the point -114.99478, 36.052538, the whole turned 1 degree; heights from the ground at the doors. */
(function () {
'use strict';
VDMModels.define('L-cadence-crossing', {
  name: 'Cadence Crossing Casino',
  category: 'Tourism',
  lng: -114.99478, lat: 36.052538,
  clear: 0, rot: 1,
  note: 'The west front, the name, the entrances and the roof after dated pictures, measured by us, good to about two metres. ' +
    'Assumed: the south and east walls, the far part of the north side, the finished look of the road sign (after the published drawing). The name on the west front and on the road sign is drawn larger than life so that it reads.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6bc', material: { stone: '#97938a', glass: '#2a2d2c', coat: .3, light: '#ffe2b4' } });
    var G = -.6, P = R.L.paint, i,
      TAN = P('#6b5b46', .02), TAND = P('#584a39', .01), CRM = P('#9a917f', .02), CRMD = P('#857c6c', .01), WHT = P('#a9a59c', .03), WHTD = P('#8f8b83', .01),
      BRN = P('#4c3525', .03), BRND = P('#3b291d', .01), MET = P('#84888c', .03), METL = P('#94979a', .02), SOF = P('#6b665c', .12, '#ffe0b0'), STO = R.L.stoneBlock('#594839'), CAP = P('#98948b', .01),
      GLS = P('#202a33', .06, '#ffd9a0'), GLD = P('#3a3226', .22, '#ffd090'), BLK = P('#1b1c1e', .01), POS = P('#56646e', .02), INK = P('#1d2026', 0), SIL = P('#c4c4c2', .55, '#fff4e2'),
      GRV = P('#6b5a47', .01), CURB = P('#6d2a22', .01), STEEL = P('#48433c', .01), SCR = P('#121417', .02), PYL = P('#a09887', .03), UNIT = P('#77787a', .01), UNITT = P('#87888a', .01), DOOR = P('#6d5a43', .01),
      WALK = R.L.paving('#80695b', 1.5, 0, 1), RF = P('#9c9a94', .01);

    /* a front: u runs to the viewer's right, n outward */
    function front(ox, oy, dx, dy) { var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.d = [dx, dy, 0]; f.o = [dy, -dx, 0]; return f; }
    function E(x) { return front(x, 0, 0, 1); } function S(y) { return front(0, y, 1, 0); } function N(y) { return front(0, y, -1, 0); } function W(x) { return front(x, 0, 0, -1); }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function cap(r, z, L, down, roof) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else if (roof) R.asRoof(function () { R.cap(r, [], z, L); }); else R.cap(r, [], z, L); }
    /* a box standing out of a wall from n0 to n1 */
    function out(f, a, b, z0, z1, n0, n1, L, T, D) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, T || L); if (z0 > .4) cap(r, z0, D || L, true); }
    /* level joints of a boarded or panelled wall */
    function joints(f, a, b, zs, n, L) { zs.forEach(function (z) { on(f, a, b, z, z + .06, n, L); }); }
    function levels(z0, z1, d) { var o = [], z, k = 0; for (z = z0; z < z1 && k++ < 30; z += d) o.push(z); return o; }

    /* ================= letters as plain strokes, cap height 1; and the four coloured squares ================= */
    function arc(cx, cy, rx, ry, a0, a1, m) { var o = [], q; for (q = 0; q <= m; q++) { var a = (a0 + (a1 - a0) * q / m) * .0174533; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return o; }
    // each letter: its width and its lines, t is half a stroke
    function glyph(c, t) {
      var h = 1 - t, x;
      if (c === 'I') return [2 * t, [[[t, 0], [t, 1]]]];
      if (c === 'C') return [.92, [arc(.5, .5, .5 - t, .5 - t, 48, 312, 12)]];
      if (c === 'G') return [.98, [arc(.5, .5, .5 - t, .5 - t, 48, 345, 13), [[.55, .46], [.98, .46]]]];
      if (c === 'O') return [1, [arc(.5, .5, .5 - t, .5 - t, 0, 360, 16)]];
      if (c === 'D') return [.86, [[[t, 0], [t, 1]], [[t, h], [.38, h]].concat(arc(.38, .5, .48 - t, .5 - t, 80, -80, 8), [[.38, t], [t, t]])]];
      if (c === 'E') return [.64, [[[t, 0], [t, 1]], [[t, h], [.64, h]], [[t, .5], [.6, .5]], [[t, t], [.64, t]]]];
      if (c === 'N') return [.84, [[[t, 0], [t, 1]], [[.84 - t, 0], [.84 - t, 1]], [[t, 1 - t * .6], [.84 - t, t * .6]]]];
      if (c === 'A') return [.96, [[[t, 0], [.48, 1 - t * .4]], [[.96 - t, 0], [.48, 1 - t * .4]], [[.24, .28], [.72, .28]]]];
      if (c === 'R') return [.76, [[[t, 0], [t, 1]], [[t, h], [.42, h]].concat(arc(.42, .69, .3 - t * .6, .31 - t, 70, -70, 6), [[.42, .38], [t, .38]]), [[.42, .38], [.76 - t, 0]]]];
      if (c === 'S') return [.7, [[[.62, .8], [.5, h - .01], [.33, h], [.16, .85], [.13, .7], [.24, .58], [.46, .47], [.58, .33], [.54, .17], [.37, t], [.2, t + .01], [.07, .2]]]];
      if (c === '9') return [.7, [arc(.35, .68, .35 - t, .32 - t, 0, 360, 12), [[.69 - t, .66], [.6, .36], [.36, 0]]]];
      if (c === '2') return [.68, [arc(.33, .7, .33 - t, .3 - t, 165, -25, 8).concat([[t, t + .04]]), [[t * .4, t], [.68, t]]]];
      if (c === '0') return [.78, [arc(.39, .5, .39 - t, .5 - t, 0, 360, 14)]];
      x = c; return [.4, []];
    }
    // a line of even width through points in the wall; joins are mitred
    function pline(f, p, t, n, L) { var m = p.length, l = [], r = [], k, cl = m > 3 && Math.hypot(p[0][0] - p[m - 1][0], p[0][1] - p[m - 1][1]) < 1e-4;
      for (k = 0; k < m; k++) { var a = p[k ? k - 1 : cl ? m - 2 : 0], b = p[k], c = p[k < m - 1 ? k + 1 : cl ? 1 : m - 1], x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1], l1 = Math.hypot(x1, y1), l2 = Math.hypot(x2, y2);
        if (l1 < 1e-6) { x1 = x2; y1 = y2; l1 = l2; } if (l2 < 1e-6) { x2 = x1; y2 = y1; l2 = l1; } var nx = -y1 / l1 - y2 / l2, ny = x1 / l1 + x2 / l2, q = Math.hypot(nx, ny) || 1; nx /= q; ny /= q; var s = t / Math.max(.6, nx * -y1 / l1 + ny * x1 / l1); l.push([b[0] + nx * s, b[1] + ny * s]); r.push([b[0] - nx * s, b[1] - ny * s]); }
      for (k = 0; k + 1 < m; k++) poly(f, [l[k], r[k], r[k + 1], l[k + 1]], n, L); }
    // a word: middle u, foot z, cap height h, half stroke t (of the height), gap; big = how much larger the first letter of each word is. Returns nothing; W0 fixes the width
    function word(f, s, u, z, h, t, gap, n, L, big) { var ch = s.split(''), w = 0, g = ch.map(function (c, k) { var first = big && (k === 0 || ch[k - 1] === ' '), q = glyph(c, t), e = first ? big : 1; w += q[0] * e * h + (k ? gap * h : 0); return [q, e]; }), x = u - w / 2;
      g.forEach(function (o) { var e = o[1] * h; o[0][1].forEach(function (p) { pline(f, p.map(function (q) { return [x + q[0] * e, z + q[1] * e - (o[1] - 1) * h * .5]; }), t * h * (1 + (o[1] - 1) * .4), n, L); }); x += o[0][0] * e + gap * h; }); return w; }
    var LOGO = [[0, 1, '#2c67a6', '#5b93c4'], [-1, 0, '#357f38', '#76ab58'], [1, 0, '#b4552e', '#c98560'], [0, -1, '#31265f', '#5a4d90']].map(function (q) { return [q[0], q[1], P(q[2], .12), P(q[3], .12)]; });
    // four squares standing on their points; the inner corner of each is lighter
    function squares(f, u, z, w, n) { var a = w / 4; LOGO.forEach(function (q) { var x = u + q[0] * a * 1.06, y = z + q[1] * a * 1.06, b = a * .95; function dia(cx, cy, r, m, L) { poly(f, [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]], m, L); } dia(x, y, b, n, q[2]); dia(x - q[0] * b * .46, y - q[1] * b * .46, b * .5, n + .03, q[3]); }); }

    /* ================= the walls ================= */
    var H = 8.5, HT = 9.2, X0 = -53.6, XF = -60.4, YN = 20.1, XE = 59.4;
    /* ---- west: the white front with the name ---- */
    (function () { var f = W(XF), a = -8.4, b = 8.3, r = [f(a, 0), f(b, 0), f(b, -9), f(a, -9)];
      on(f, a, b, G, .85, .12, STO); on(f, a, b, .85, H, 0, WHT); on(f, a, b, .85, 1, .14, CAP);
      // the frame round the panel: posts at the ends, a band on top with its shadow line
      out(f, a, a + .75, .0, H, 0, .35, WHT, CAP); out(f, b - .75, b, .0, H, 0, .35, WHT, CAP); out(f, a + .75, b - .75, 7.35, H, 0, .35, WHT, CAP, WHTD); on(f, a + .75, b - .75, 7.2, 7.36, .02, WHTD);
      joints(f, a + .75, b - .75, [2.6, 4.35, 6.1], .02, WHTD); [-4.1, 0, 4.1].forEach(function (u) { on(f, u - .03, u + .03, 1, 7.2, .02, WHTD); });
      // its two sides, to the tan wall on the left and to the entrance on the right
      strip([f(a, -9), f(a, 0)], G, H, CRM); strip([f(b, 0), f(b, -9)], G, H, WHT); strip([[X0 + .02, YN - 1], [X0 + .02, 0]].reverse(), H - .4, H, TAN);
      // name: real width 8.3 m, drawn about 1.6 times as large (13 m)
      word(f, 'CADENCE CROSSING', -.05, 3.2, .96, .12, .085, .2, INK, 1.2); word(f, 'CASINO', -.05, 1.9, .76, .11, .22, .2, INK); squares(f, -.05, 5.8, 2.55, .2); })();

    /* ---- west: the boarded tan wall with the white pier at the corner ---- */
    (function () { var f = W(X0), a = -YN, b = -8.4; on(f, a, b, G, .7, .06, STO); on(f, a, b, .7, HT, 0, TAN); joints(f, a, b, levels(1.3, 9, .62), .02, TAND);
      var g = N(YN); on(g, 43.1, 53.6, G, .7, .06, STO); on(g, 43.1, 53.6, .7, HT, 0, TAN); joints(g, 43.1, 53.6, levels(1.3, 9, .62), .02, TAND);
      // pier: wraps the corner, 2.4 m on the west and about 3 m on the north side
      var pr = [[X0 - .45, YN - 2.4], [X0 + 2.6, YN - 2.4], [X0 + 2.6, YN + .45], [X0 - .45, YN + .45]]; R.walls(K.orient(pr, true), .7, 7.3, WHT, 0); R.walls(K.offset(K.orient(pr, true), -.05), G, .7, STO, 0); cap(pr, 7.3, CAP);
      [W(X0 - .45), N(YN + .45)].forEach(function (q, k) { [2.4, 4, 5.6].forEach(function (z) { if (k) on(q, -X0 - 2.6, -X0 + .45, z, z + .05, .02, WHTD); else on(q, -YN - .45, -YN + 2.4, z, z + .05, .02, WHTD); }); });
      // service door seen beside the pier
      on(g, 49, 50.7, 0, 2.25, .06, DOOR); })();

    /* ---- north side: frames with a blank board on both sides of a tan panel; beyond the entrance the same kinds, their places a guess ---- */
    (function () { var f = N(YN); on(f, -XE, 43.1, G, .85, .1, STO); on(f, -XE, 43.1, .85, H, 0, CRM); joints(f, -XE, 43.1, [3.4, 5.9], .02, CRMD); for (i = 0; i < 24; i++) on(f, 41 - i * 4.2, 41.05 - i * 4.2, .85, H, .02, CRMD);
      function tan(a, b) { out(f, a, b, .7, HT, -.3, .35, TAN, CAP); out(f, a, b, G, .7, 0, .42, STO); joints(f, a, b, levels(1.3, 9, .62), .37, TAND); }
      function frame(a, b, m) { out(f, a, b, .95, 7.5, 0, .22, WHT, CAP); joints(f, a, b, [2.6, 4.35, 6.1], .24, WHTD); if (m != null) { on(f, m - 2, m + 2, 2.2, 5.9, .26, METL); on(f, m - 1.85, m + 1.85, 2.35, 5.75, .28, POS); } }
      tan(15.8, 27.4); frame(27.5, 38.3, 33); frame(5.4, 15.7, 10.4); frame(-25, -17.4); tan(-34, -25.1); tan(-59.3, -45); })();

    /* ---- south and east: no picture; plain panels ---- */
    (function () { function plain(p) { strip(p, G, .85, STO); strip(p, .85, H, CRM); } var f = S(-19.5), k;
      plain([[-28.6, -19.5], [-14.4, -19.5]]); plain([[2.7, -18.2], [54, -18.2]]); plain([[2.7, -20.2], [2.7, -18.2]]); plain([[54, -18.2], [54, -8.7]]); plain([[54, -8.7], [XE, -8.7]]); plain([[XE, -8.7], [XE, YN]]);
      // the raised tan box over the south wall, its roof slab is in the aerial picture
      var b = S(-20.2); on(b, -14.4, 2.7, G, 9.2, 0, TAN); joints(b, -14.4, 2.7, levels(1.3, 9, .62), .02, TAND); strip([[-14.4, -13], [-14.4, -20.2]], G, 9.2, TAN); strip([[2.7, -20.2], [2.7, -13]], H - .5, 9.2, TAN); strip([[2.7, -13], [-14.4, -13]], H - .5, 9.2, TAN); slab(-15.2, 3.5, -21.2, -12.6, 9.2, .8); })();
    function slab(x0, x1, y0, y1, z, t) { var r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], q = K.offset(r, .35); R.walls(r, z + .12, z + t, MET, 0); R.walls(q, z, z + .12, METL, 0); cap(r, z + .12, SOF, true); cap(q, z, SOF, true); cap(r, z + t, CAP, false, true); }

    /* ---- the main roof behind its raised edge, and the machines on it ---- */
    (function () { var r = K.orient([[X0, YN], [X0, 8.4], [XF, 8.4], [XF, -8.3], [-51.8, -8.3], [-51.8, -19.5], [54, -18.2], [54, -8.7], [XE, -8.7], [XE, YN]], true), q = K.offset(r, .4), z = H - 1.2;
      R.asRoof(function () { R.band(r, q, H, H, CAP); R.cap(q, [], z, RF); }); R.walls(q.slice().reverse(), z, H, WHTD, 0);
      [[X0, X0 + 10.5, 8.4, YN], [-27.4, -15.8, YN - .7, YN], [25.1, 34, YN - .7, YN], [45, 59.3, YN - .7, YN]].forEach(function (b) { var t = [[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]]], s = K.offset(t, .35); R.walls(t, H, HT, TAN, 0); if (b[3] - b[2] > 2) { R.asRoof(function () { R.band(t, s, HT, HT, CAP); R.cap(s, [], H - .9, RF); }); R.walls(s.slice().reverse(), H - .9, HT, WHTD, 0); } else cap(t, HT, CAP, false, true); });
      [[-45.3, 10.6], [-25.6, 11.1], [-7.7, 11.6], [12.4, 12.5], [33.7, 13], [-44.8, 2.2], [-24.5, 2.6], [-6.4, 3], [15.3, 4.3], [-41.7, -10.8], [-24, -9.8], [36, -2], [44, 6]].forEach(function (u, k) { R.box(u[0], u[1], z, 3.6, 2.7, 2, 0, UNIT, UNITT); R.box(u[0] - .3, u[1], z + 2, 1.9, 1.7, .22, 0, STEEL, STEEL); if (k < 11) R.box(u[0] + 2.6, u[1], z, 1.5, 1.5, 1, 0, UNITT, UNITT); }); })();

    /* ================= the entrances: brown boards round a cream recess, CASINO over a strip of windows, a metal canopy, two pairs of doors in a glass wall ================= */
    // f: the wall; c its middle; w its width; T its top under the slab; ca, cb the canopy's ends; cd its depth; s920: u of the house number
    function entrance(f, c, w, ca, cb, cd, back) { var a = c - w / 2, b = c + w / 2, T = 9.3, ra = c - 4.05, rb = c + 4.05, rz = 6.45, q;
      on(f, a, ra, G, T, 0, BRN); on(f, rb, b, G, T, 0, BRN); on(f, ra, rb, rz, T, 0, BRN); joints(f, a, ra, levels(.95, 9, .95), .02, BRND); joints(f, rb, b, levels(.95, 9, .95), .02, BRND); joints(f, ra, rb, [6.75, 7.7, 8.65], .02, BRND);
      strip([f(a, -back), f(a, 0)], G, T, BRN); strip([f(b, 0), f(b, -back)], G, T, BRN); strip([f(b, -back), f(a, -back)], H - 1, T, BRN);
      // the recess, 0.7 m deep
      var d = -.7; on(f, ra, rb, G, rz, d, CRM); strip([f(ra, 0), f(ra, d)], G, rz, BRND); strip([f(rb, d), f(rb, 0)], G, rz, BRND); cap([f(ra, 0), f(ra, d), f(rb, d), f(rb, 0)], rz, BRND, true);
      on(f, c - 3.4, c + 3.4, 4.1, 5.75, d + .04, BLK); for (q = 0; q < 8; q++) [[4.2, 4.86], [4.96, 5.65]].forEach(function (z) { var u = c - 3.32 + q * .84; on(f, u, u + .76, z[0], z[1], d + .07, q % 3 === 1 ? GLD : GLS); });
      // glass wall with two double doors
      on(f, c - 3.7, c + 3.7, 0, 3.15, d + .04, BLK); [[-3.62, -2.72], [2.72, 3.62], [-.62, .62]].forEach(function (g) { on(f, c + g[0], c + g[1], .12, 2.35, d + .07, GLS); on(f, c + g[0], c + g[1], 2.45, 3.05, d + .07, GLS); });
      [-1.67, 1.67].forEach(function (m) { on(f, c + m - .95, c + m + .95, 2.45, 3.05, d + .07, GLD); [-1, 1].forEach(function (s) { var g = c + m + s * .48; on(f, g - .38, g + .38, .18, 2.28, d + .09, GLD); on(f, g - s * .3 - .03, g - s * .3 + .03, .8, 1.6, d + .16, METL); }); });
      // letters over the recess, 1.3 m high as in the pictures; the house number on the right pier
      word(f, 'CASINO', c, 6.9, 1.3, .075, .3, .14, SIL); word(f, '920', b - 1.75, 5.95, .62, .09, .14, .1, SIL);
      // canopy
      out(f, ca, cb, 3.2, 4.08, 0, cd, MET, METL, SOF); on(f, ca - .02, cb + .02, 3.98, 4.1, cd + .05, METL); for (q = 1; q < Math.floor((cb - ca) / 5.5); q++) on(f, ca + q * 5.5, ca + q * 5.5 + .05, 3.2, 3.98, cd + .02, STEEL);
      for (q = 0; q < 3; q++) [1.6, cd - 1.5].forEach(function (n) { var p = f(c - 3 + q * 3, n); R.box(p[0], p[1], 3.12, .45, .45, .06, 0, P('#e2c88c', .9, '#ffdca0'), P('#e2c88c', .9, '#ffdca0')); });
      // lamps on the piers
      [a + 1.2, b - 1.2].forEach(function (u) { out(f, u - .12, u + .12, 2.6, 2.9, 0, .12, STEEL); }); }
    // west: beside the white front, 8.6 m behind it; the canopy reaches out level with that front and round the south corner
    entrance(W(-51.8), 14.35, 15.1, 8.35, 23.1, 8.9, 23); slab(-53.3, -28, -22.6, -6, 9.3, 1.1);
    out(S(-21.9), -51.8, -44, 3.2, 4.08, 0, 1.2, MET, METL, SOF);
    (function () { var r = K.rect(-59.4, -21.6, 1.15, 1.15, 0); R.walls(r, G, 3.2, STO, 0); })();
    // north: the pictures show the canopy running on to the east; how far is a guess
    entrance(N(YN + 1), -8.8, 14.8, -27, -.6, 4.6, 5.5); slab(.6, 17, 15.2, 22.6, 9.3, 1.1);

    /* ================= the ground: walk with its red kerb, gravel beds, bollards, planting ================= */
    (function () { function flat(r, z, L) { cap(r, z, L); } function kerb(p) { strip(p, G, .15, CURB); }
      // west walk, then the paved court before the entrance, then the north walk in short pieces so that each lies on the land
      flat([[-70.2, 22], [-70.2, 0], [-64.9, 0], [-64.9, 22]], .15, WALK); flat([[-70.2, 0], [-70.2, -22], [-64.9, -8.3], [-64.9, 0]], .15, WALK); flat([[-64.9, -8.3], [-70.2, -22], [-68.6, -26], [-51.8, -26], [-51.8, -8.3]], .15, WALK); flat([[-68.6, -26], [-63, -30], [-46, -30], [-41, -26]], .15, WALK); flat([[-51.8, -21.9], [-51.8, -26], [-41, -26], [-41, -21.9]], .15, WALK);
      flat([[-70.2, 22], [-64.9, 22], [-64, 25.9], [-66.6, 26.8], [-69.4, 25.2]], .15, WALK);
      kerb([[-64, 25.9], [-66.6, 26.8]].reverse()); kerb([[-66.6, 26.8], [-69.4, 25.2]]); kerb([[-69.4, 25.2], [-70.2, 22]]); kerb([[-70.2, 22], [-70.2, 0]]); kerb([[-70.2, 0], [-70.2, -22]]); kerb([[-70.2, -22], [-68.6, -26]]); kerb([[-68.6, -26], [-63, -30]]); kerb([[-63, -30], [-46, -30]]); kerb([[-46, -30], [-41, -26]]);
      for (i = 0; i < 6; i++) { var a = -65 + i * 18.5, b = a + 18.5; flat([[a, 22.7], [b, 22.7], [b, 25.9], [a, 25.9]], .15, WALK); kerb([[b, 25.9], [a, 25.9]]); }
      flat([[-1, YN], [27, YN], [27, 22.7], [-1, 22.7]], .15, WALK);
      // gravel beds along the walls
      flat([[-64.9, 22.7], [-64.9, 8.4], [X0, 8.4], [X0, 22.7]], .1, GRV); flat([[-64.9, 8.4], [-64.9, -8.3], [XF, -8.3], [XF, 8.4]], .1, GRV); [[X0, -28], [-28, -1], [27, 46]].forEach(function (b) { flat([[b[0], YN], [b[1], YN], [b[1], 22.7], [b[0], 22.7]], .1, GRV); });
      // bollards and pale planters before the doors
      [-57.5, 5.4].forEach(function (z, k) { for (var q = 0; q < 6; q++) { var p = k ? [3.4 + q * 2.1, 25.2] : [-63.6, -9.6 - q * 2.1]; R.box(p[0], p[1], .15, .22, .22, 1, 0, BLK, BLK); } });
      [[2.2, 24.6], [15.6, 24.6]].forEach(function (p) { R.lathe(p[0], p[1], [[.42, .15], [.5, .95], [.4, .95], [.05, .85]], 8, WHT); });
      // four palms before the west walls as in the pictures; the low trees and bushes: kinds as pictured, places about right
      [[-55.6, 17.2], [-55.6, 13.2], [-62.3, 8.4], [-62.3, -8.3]].forEach(function (p) { R.palm(p[0], p[1], { h: 7.4, color: '#46532f', k: .25 }); });
      [[-59, 18.6, 3.6], [-58.6, 11.4, 3.4]].forEach(function (p) { R.tree(p[0], p[1], { h: p[2], r: 1.7, color: '#434b2a', k: .08 }); });
      [[-62.8, 20.6], [-61.6, 15.4], [-57, 9.6], [-62.6, 4.6], [-62.5, 1.6], [-62.7, -1.8], [-62.6, -4.8], [-41, 21.6], [-36, 21.5], [-31, 21.6], [-24, 21.5], [-19, 21.6], [-12, 21.5], [-6, 21.6], [31, 21.5], [38, 21.6]].forEach(function (p, k) { R.lathe(p[0], p[1], [[.45, .05], [.72, .45], [.4, .85], [.04, .95]], 6, R.L.leaf(k % 3 ? '#4a5433' : '#5d5a3a', .2)); }); })();

    /* ================= the tall road sign: place after its steel in the aerial picture, form after the published drawing; the screen is dark and blank ================= */
    (function () { var cx = -96.5, cy = -17.5, t = .698, c = Math.cos(t), s = Math.sin(t), Z = [9.2, 19.1, 25], F = [front(cx, cy, c, s), front(cx, cy, -c, -s)];
      R.box(cx, cy, G, 5.2, 1.3, Z[0] - G + .1, t, PYL); R.box(cx, cy, Z[0], 10.2, 1.7, Z[2] - Z[0], t, PYL, CAP); cap(K.rect(cx, cy, 10.2, 1.7, t), Z[0], CRMD, true); R.box(cx, cy, 0, 6.4, 2.6, .3, t, GRV, GRV);
      F.forEach(function (f) { var n = .85; on(f, -4.95, 4.95, Z[0] + .25, Z[1], n + .05, SCR); squares(f, 0, 24.1, 1.55, n + .06); word(f, 'CADENCE', 0, 21.75, 1.25, .12, .08, n + .06, INK); word(f, 'CROSSING', 0, 20.25, 1.25, .12, .08, n + .06, INK); word(f, 'CASINO', 0, 19.4, .62, .11, .24, n + .06, INK); }); })();

    var res = R.finish();
    // no building of the map stands here; none of the map's own desert plants on the walls, the walks and the sign's foot
    res.plants = [[[-72, 28], [-72, -27], [-64, -32], [-38, -32], [-26, -24], [56, -22], [62, -10], [62, 28]], [[-102, -24], [-91, -24], [-91, -11], [-102, -11]]];
    return res;
  }
});
})();
