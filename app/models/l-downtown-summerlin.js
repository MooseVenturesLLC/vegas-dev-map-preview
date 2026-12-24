/* Landmark: Downtown Summerlin, 89135 (opened 9 October 2014): the two big stores, Macy's and Dillard's, the nine-floor office building One Summerlin on its shops, and over the main street the tent of the Pavilion and the white sails of the Promenade.
   Sources, every figure and its error: models/notes-downtown-summerlin.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24.
   - After published pictures (for measuring only) and free pictures from the air: Macy's south, west and north walls with their signs and glass entrances, Macy's street entrance, Dillard's street entrance, the shape of Dillard's south front and west door, One Summerlin's north, west and south sides, the tent, the sails.
   - Shown by no picture and drawn plain: Dillard's east end, One Summerlin's east side, the south and east sides of its shops, all roof machines.
   No shop name is drawn; the shops and garages between stay the map's own blocks.
   Metres east (x) and north (y) of the point -115.333514, 36.148974, the crossing of Festival Plaza Drive and the Promenade; heights from the street there. */
(function () {
'use strict';
VDMModels.define('L-downtown-summerlin', {
  name: 'Downtown Summerlin',
  category: 'Non-Tourism',
  lng: -115.333514, lat: 36.148974,
  clear: 0, rot: 0, drape: false,
  note: 'Macy\'s, Dillard\'s, One Summerlin, the tent and the sails after published pictures and free pictures from the air, measured by us: heights good to about 1 to 2 m. ' +
    'Assumed: the walls no picture shows (plain), roof machines, the inside of the entrances. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6bc', material: { stone: '#8f8270', glass: '#26323f', coat: .6, light: '#ffe2b4' } });
    var G = -3, i, j, P = R.L.paint,
      DK = P('#1d1c1c', .01), DK2 = P('#2f2d2c', .01), WARM = P('#a37c48', .42, '#ffd090'), WARM2 = P('#8a673a', .3, '#ffd090'), RF = P('#85827c', .01), RF2 = P('#918e89', .01), RFJ = P('#77746f', .01), RDK = P('#7f7c77', .01), UNIT = P('#6e6f6a', .01), UNITT = P('#84837c', .01),
      STEEL = P('#6d7074', .02), WHITE = P('#a7a49d', .06), LITW = P('#e9e6de', 1, '#ffffff'), CONC = P('#75716a', .01);

    /* a front: from the point ox,oy along the unit direction dx,dy; u runs to the viewer's right, n outward */
    function front(ox, oy, dx, dy) { var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.d = [dx, dy, 0]; f.o = [dy, -dx, 0]; return f; }
    function strip(p, z0, z1, L, vb) { R.walls(p, z0, z1, L, vb || 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    function box(f, a, b, z0, z1, n0, n1, L, Tp) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, Tp || L); if (z0 > .4) cap(r, z0, DK2, true); }
    function lid(r, z, d, Rf, ed, wall) { r = K.orient(r.slice(), true); var q = K.offset(r, .4); R.asRoof(function () { R.band(r, q, z, z, ed); R.cap(q, [], z - d, Rf); }); R.walls(q.slice().reverse(), z - d, z, wall, 0); }
    function arc(c, h, zs, rise, m) { var o = [], q, w; for (q = 0; q <= m; q++) { w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    function seams(x0, y0, x1, y1, z, m, P2) { var q, i; for (q = 1; q < m; q++) { var x = x0 + (x1 - x0) * q / m; cap([[x - .16, y0], [x + .16, y0], [x + .16, y1], [x - .16, y1]], z + .03, RFJ); } P2.forEach(function (b) { cap([[b[0], b[1]], [b[0] + b[2], b[1]], [b[0] + b[2], b[1] + b[3]], [b[0], b[1] + b[3]]], z + .02, RDK); }); }
    function units(L, z) { L.forEach(function (p, k) { R.box(p[0], p[1], z, p[2], p[3], 1.7 + (k % 3) * .3, 0, UNIT, UNITT); }); }

    /* ---- letters as strokes: [x, y, width] points, y up; m gives u and z ---- */
    function stroke(f, p, m, n, L, w, ext) { for (var k = 0; k + 1 < p.length; k++) { var a = p[k], b = p[k + 1], wa = a[2] || w, wb = b[2] || w, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, e = ext == null ? .2 : ext, ex = dx / l * e, ey = dy / l * e, x = -dy / l / 2, y = dx / l / 2;
      poly(f, [m(a[0] - ex * wa + x * wa, a[1] - ey * wa + y * wa), m(a[0] - ex * wa - x * wa, a[1] - ey * wa - y * wa), m(b[0] + ex * wb - x * wb, b[1] + ey * wb - y * wb), m(b[0] + ex * wb + x * wb, b[1] + ey * wb + y * wb)], n, L); } }
    function bow(cx, cy, rx, ry, a0, a1, k, wf) { var o = [], q, a; for (q = 0; q <= k; q++) { a = (a0 + (a1 - a0) * q / k) * Math.PI / 180; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a), wf ? wf(a) : 0]); } return o; }
    function star(f, m, cx, cy, r, n, L) { var o = [], q, a; for (q = 0; q < 10; q++) { a = Math.PI / 2 + q * Math.PI / 5; o.push(m(cx + (q & 1 ? .42 : 1) * r * Math.cos(a), cy + (q & 1 ? .42 : 1) * r * Math.sin(a))); } for (q = 0; q < 10; q += 2) { poly(f, [m(cx, cy), o[(q + 9) % 10], o[q], o[q + 1]], n, L); } }
    // the Macy's name: a star and thin round lower-case letters; x-height 1, whole sign 7.4 wide. w is the stroke
    function macys(f, u0, z0, h, n, L, LS, w) { var m = function (x, y) { return [u0 + x * h, z0 + y * h]; }, W = w, T = 1 - W / 2, B = W / 2;
      star(f, m, .6, .56, .68, n, LS);
      stroke(f, [[1.62, 0], [1.62, 1]], m, n, L, W, 0); [[1.62, 2.38], [2.38, 3.14]].forEach(function (q) { var c = (q[0] + q[1]) / 2, r = (q[1] - q[0]) / 2; stroke(f, bow(c, T - r, r, r, 180, 0, 6), m, n, L, W, .1); stroke(f, [[q[1], T - r], [q[1], 0]], m, n, L, W, 0); });
      stroke(f, bow(3.98, .5, .47, .5 - B, 0, 360, 14), m, n, L, W, .1); stroke(f, [[4.47, 0], [4.47, 1]], m, n, L, W, 0);
      stroke(f, bow(5.27, .5, .47, .5 - B, 48, 312, 11), m, n, L, W, .1);
      stroke(f, [[5.76, 1], [6.2, .04]], m, n, L, W, 0); stroke(f, [[6.66, 1], [6.14, -.2], [5.92, -.38], [5.72, -.38]], m, n, L, W, .1);
      stroke(f, [[7.3, .78], [7.2, .88], [7.02, .9], [6.88, .8], [6.88, .64], [7.02, .53], [7.2, .46], [7.32, .33], [7.3, .16], [7.14, B], [6.94, B], [6.8, .2]], m, n, L, W * .95, .15);
      star(f, m, 6.88, 1.34, .24, n, L); }
    // the Dillard's name: letters with feet, thick stems and thin turns; capital 1 high, 3.85 wide
    function dillards(f, uc, z0, h, n, L, S) { var kx = .92, m = function (x, y) { return [uc + (x * kx - 1.925) * h, z0 + y * h]; }, t = S * .5, F = function (x0, x1, y) { stroke(f, [[x0, y], [x1, y]], m, n, L, t, 0); }, V = function (x, y0, y1) { stroke(f, [[x, y0], [x, y1]], m, n, L, S, 0); };
      V(.2, 0, 1); F(0, .42, t / 2); F(0, .42, 1 - t / 2); stroke(f, bow(.36, .5, .43, .46, 90, -90, 10, function (a) { return t + (S * 1.15 - t) * Math.abs(Math.cos(a)); }), m, n, L, S, .12);
      V(1.1, 0, .66); F(.97, 1.23, t / 2); F(.98, 1.1, .66 - t / 2); poly(f, arc(1.1, .1, .86, .1, 6).concat(arc(1.1, -.1, .86, -.1, 6).slice(1, -1)).map(function (q) { return m(q[0], q[1]); }), n, L);
      [1.42, 1.74].forEach(function (x) { V(x, 0, 1.02); F(x - .13, x + .13, t / 2); F(x - .12, x, 1.02 - t / 2); });
      V(2.34, .08, .5); stroke(f, [[2.34, .5, S * .8], [2.26, .62, t * 1.2], [2.1, .62, t * 1.2], [2.02, .5, S * .7]], m, n, L, t, .15); stroke(f, [[2.34, .4, t], [2.12, .34, t * 1.4], [2, .2, S], [2.05, .07, t * 1.4], [2.18, .05, t * 1.3], [2.34, .16, t]], m, n, L, t, .15); stroke(f, [[2.34, .09, S * .7], [2.44, .04, t], [2.52, .08, t]], m, n, L, t, .1);
      V(2.72, 0, .64); F(2.59, 2.9, t / 2); F(2.6, 2.72, .64 - t / 2); stroke(f, [[2.74, .45, t], [2.84, .6, t * 1.3], [2.96, .6, S * .85]], m, n, L, t, .15);
      stroke(f, bow(3.3, .33, .22, .3, 20, 340, 10, function (a) { return t + (S - t) * Math.max(0, -Math.cos(a)); }), m, n, L, S, .12); V(3.52, .02, 1.02); F(3.4, 3.52, 1.02 - t / 2); F(3.52, 3.64, t / 2);
      stroke(f, [[3.78, 1.02, .15], [3.74, .74, .05]], m, n, L, .1, 0);
      stroke(f, [[4.16, .5, t], [4.12, .6, t], [4, .62, t * 1.2], [3.9, .54, S * .8], [3.93, .42, S], [4.06, .32, S], [4.16, .2, S * .9], [4.1, .06, t * 1.3], [3.98, .03, t], [3.88, .08, t], [3.85, .2, t]], m, n, L, t, .15); }

    /* ================= Macy's: x -131 to -58.7, y -53.8 to 61 ================= */
    (function () { var x0 = -131, x1 = -58.7, y0 = -53.8, y1 = 61, H = 13.8,
        MW = P('#868079', .02), MJ = P('#6f6a64', .01), MS = P('#8f8982', .02), RIB = P('#5a4e46', .02), RIBD = P('#463c36', .01), GL = R.facade('glass', { H: 40, fb: 30, lit: .55, albedo: '#2b3640', coat: .5, light: '#ffe6c4' }), MUL = P('#85837e', .03),
        S = front(x0, y0, 1, 0), E = front(x1, y0, 0, 1), W = front(x0, y1, 0, -1), N = front(x1, y1, -1, 0), LX = x1 - x0, LY = y1 - y0, u;
      // a glass entrance: middle uc, frame of six panes across, canopy, six pairs of doors, after the picture of the street entrance
      function entrance(f, uc, zt, Gl) { Gl = Gl || GL;  var h = 6.9, a = uc - h, b = uc + h, z, k; box(f, a - .25, b + .25, G, zt + .35, 0, 1.6, MUL, MUL); on(f, a, b, .1, zt, 1.66, Gl); [-1, 1].forEach(function (s) { var p = [f(uc + s * (h + .3), .1), f(uc + s * (h + .3), 1.5)]; if (s > 0) p.reverse(); strip(p, 3.5, zt, Gl); });
        for (k = 0; k <= 6; k++) { var q = a + k * 2 * h / 6; on(f, q - .09, q + .09, 3.4, zt, 1.74, MUL); } for (z = 4.75; z < zt - .5; z += 1.35) on(f, a, b, z - .07, z + .07, 1.76, MUL);
        on(f, a, b, .15, 3.1, 1.72, WARM); for (k = 0; k <= 6; k++) on(f, uc - 3.3 + k * 1.1 - .09, uc - 3.3 + k * 1.1 + .09, 0, 3, 1.8, MUL); on(f, uc - 3.3, uc + 3.3, 2.6, 2.75, 1.8, MUL); on(f, uc - 3.3, uc + 3.3, 0, .35, 1.78, MUL); [-5.1, 5.1].forEach(function (d) { on(f, uc + d - .8, uc + d + .8, .3, 2.6, 1.76, CRM); });
        box(f, a - .9, b + .9, 3.12, 3.55, 0, 4.1, MUL, MUL); on(f, a - .6, b + .6, 3.08, 3.12, 4, WARM); }
      var CRM = P('#a1937c', .2, '#ffe2b4');
      strip([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], G, H, MW);
      // panel joints and a base, all round; the wall above the base is plain
      [[S, LX], [E, 68.6], [W, LY], [N, LX]].forEach(function (q) { var f = q[0], l = q[1], m = Math.round(l / 9), k; on(f, 0, l, G, .9, .06, MJ); on(f, 0, l, 7.1, 7.2, .03, MJ); on(f, 0, l, H - .5, H, .08, MS); for (k = 1; k < m; k++) on(f, k * l / m - .05, k * l / m + .05, .9, H - .5, .03, MJ); });
      lid([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], H, 1, RF2, MS, MW);
      units([[-121, 26, 6, 4], [-117, 8, 4, 3], [-103, -2, 6, 5], [-114, -14, 5, 3.4], [-77, 31, 6, 4], [-72, 8, 6, 5], [-68, -42, 5, 3]], H - 1); seams(x0 + .5, y0 + .5, x1 - .5, y1 - .5, H - 1, 4, [[-96, 38, 10, 6], [-90, -36, 12, 7], [-116, -40, 9, 6]]);
      // south wall: the glass entrance and the big name to its right, dark by day with its red star (free picture from the air, 25 May 2015)
      entrance(S, 37.6, 12.6); var INK = P('#16181d', 0), RED = P('#a0151b', .5, '#ff3028'); macys(S, 46.3, 8.1, 2.2, .3, INK, RED, .23);
      // north and west walls after the second free picture from the air (28 November 2014): the same pair of glass entrance and name on each; on the west a smooth pale field under the name, a dark slot at its end, a green glass strip further south
      entrance(N, 36.5, 12.6); macys(N, 45.6, 8.2, 2, .3, INK, RED, .23);
      var GG = R.facade('glass', { H: 40, fb: 30, lit: .4, albedo: '#3b5450', coat: .5, light: '#ffe6c4' }); on(W, 20.7, 51.2, .9, H - .1, .12, P('#99958d', .03)); on(W, 19.4, 20.7, .9, H - .1, .14, P('#2f322f', .01)); on(W, 96.5, 102, 1.2, H - .6, .1, GG); [98.3, 100.2].forEach(function (u) { on(W, u - .05, u + .05, 1.2, H - .6, .14, MUL); }); entrance(W, 58.5, 12.6, GG); macys(W, 27.6, 7.9, 2.45, .3, INK, RED, .23);
      // the ribbed brown wall left of the street entrance, the show windows, the entrance and the lit name over it
      var ec = 54.9; on(E, ec - 21.5, ec - 7.2, 3.2, H - .5, .12, RIB); for (i = 0; i < 17; i++) on(E, ec - 21.5, ec - 7.2, 3.55 + i * .58, 3.75 + i * .58, .16, RIBD); strip([E(ec - 21.5, 0), E(ec - 21.5, .12)], 3.2, H - .5, RIB);
      [[ec - 13.4, ec - 8.2], [ec + 8.2, ec + 12]].forEach(function (w) { on(E, w[0] - .2, w[1] + .2, .5, 3, .2, MUL); on(E, w[0], w[1], .7, 2.8, .26, WARM); });
      entrance(E, ec, 10.6); on(E, ec - 7.15, ec + 7.15, 10.9, H + .3, 1.6, RIB); box(E, ec - 7.15, ec + 7.15, 10.9, H + .3, 0, 1.62, RIB, MS); macys(E, ec - 5.5, 11.35, 1.48, 1.8, LITW, P('#c81e22', .9, '#ff3a30'), .22); })();

    /* ================= Dillard's: x -72.2 to 63.8, y -182.6 to -114.2 ================= */
    (function () { var x0 = -72.2, x1 = 63.8, y0 = -182.6, y1 = -114.2, H = 13.2,
        ST = P('#857764', .02), STL = P('#978873', .03), COR = P('#a39781', .03), JN = P('#75664f', .01), BR = R.L.brick('#5d3f33'), BRC = P('#8b8171', .02), AW = P('#2c2622', .02), AWL = P('#3a332d', .02), BAND = P('#231f1e', .01), NIGHT = R.facade('glass', { H: 40, fb: 30, lit: .2, albedo: '#1d2834', coat: .7, light: '#ffe6c4' }),
        S = front(x0, y0, 1, 0), N = front(x1, y1, -1, 0), E = front(x1, y0, 0, 1), W = front(x0, y1, 0, -1), LX = x1 - x0, LY = y1 - y0;
      strip([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], G, H, ST);
      function trim(f, a, b, n, z) { on(f, a, b, G, 1.15, n + .1, BR); on(f, a, b, 1.15, 1.35, n + .14, BRC); box(f, a, b, z - .45, z + .02, n, n + .35, COR); on(f, a, b, z - 1.5, z - 1.35, n + .08, COR); on(f, a, b, 7, 7.1, n + .03, JN); }
      [[S, LX], [N, LX], [E, LY], [W, LY]].forEach(function (q) { trim(q[0], 0, q[1], 0, H); });
      lid([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], H, .8, RF2, COR, ST);
      units([[-52, -176, 5, 2.6], [-31, -176, 5, 2.6], [-10, -175, 5, 2.6], [25, -176, 5, 2.6], [41, -176, 5, 2.6], [-38, -119, 6, 3], [-19, -119, 6, 3], [21, -119, 5, 3], [36, -119, 5, 3], [47, -121, 4, 2.6]], H - .8); seams(x0 + .5, y0 + .5, x1 - .5, y1 - .5, H - .8, 6, [[-40, -156, 14, 7], [18, -148, 11, 8], [44, -140, 9, 6], [-62, -140, 10, 6]]);

      /* the street entrance on the plaza: tower 14.4 wide, 17.4 high, looking north up Festival Plaza Drive */
      var c = x1 - 2.8, h = 7.2, T = 17.4, n = 1.6, zs = 11.15, rise = 1.15, hw = 4.6, k, q;
      // the tower's front with its arched opening: two piers and the piece over the arch
      [-1, 1].forEach(function (s) { var a = s < 0 ? c - h : c + hw, b = s < 0 ? c - hw : c + h; on(N, a, b, 2.9, T, n, STL); strip(s < 0 ? [N(c - h, -4), N(c - h, n)] : [N(c + h, n), N(c + h, -4)], G, T, ST); on(N, a - (s < 0 ? .15 : 0), b + (s < 0 ? 0 : .15), G, 2.7, n + .16, BR); on(N, a - (s < 0 ? .22 : 0), b + (s < 0 ? 0 : .22), 2.7, 2.95, n + .24, BRC); on(N, a, b, zs + .02, zs + .14, n + .05, COR);
        strip(s < 0 ? [N(c - hw, n), N(c - hw, .3)] : [N(c + hw, .3), N(c + hw, n)], G, zs, STL); });
      strip([N(c + h, -4), N(c - h, -4)], H, T, ST);
      (function () { var A = arc(c, hw, zs, rise, 12), k; for (k = 0; k < 12; k++) { poly(N, [[A[k][0], A[k][1]], [A[k][0], T], [A[k + 1][0], T], [A[k + 1][0], A[k + 1][1]]], n, STL); quad([[N(A[k][0], n), A[k][1]], [N(A[k][0], .3), A[k][1]], [N(A[k + 1][0], .3), A[k + 1][1]], [N(A[k + 1][0], n), A[k + 1][1]]], WARM2, [0, 0, -1]); } })();
      cap([N(c - h, -4), N(c - h, n), N(c + h, n), N(c + h, -4)], T - .02, RF); box(N, c - h - .35, c + h + .35, T - .45, T + .12, -4.3, n + .45, COR); box(N, c - h - .15, c + h + .15, T - 1.65, T - 1.5, -4.1, n + .18, COR);
      // the arched window, five panes across, in its stone surround
      poly(N, [[c - hw, 6.3], [c + hw, 6.3]].concat(arc(c, hw, zs - .1, rise, 12)), .32, BRC); poly(N, [[c - 3.75, 6.3], [c + 3.75, 6.3]].concat(arc(c, 3.75, zs - .6, .95, 12)), .4, NIGHT);
      [-1.95, -.95, .95, 1.95].forEach(function (u) { on(N, c + u - .05, c + u + .05, 6.3, zs + (Math.abs(u) < 1.5 ? .25 : .1), .46, DK); }); [7.9, 9.1, 10.3].forEach(function (z) { on(N, c - 3.75, c + 3.75, z - .05, z + .05, .46, DK); });
      // the dark board with the second name, a slight bow, stone lips above and below; doors
      (function () { var k, a, b, f = function (t) { return n - .3 + .8 * (1 - t * t); }; for (k = 0; k < 6; k++) { a = -1 + k / 3; b = a + 1 / 3; var p = N(c + a * hw, f(a)), r = N(c + b * hw, f(b)); strip([p, r], 4.35, 6.05, BAND); strip([N(c + a * hw, f(a) + .12), N(c + b * hw, f(b) + .12)], 6.05, 6.35, COR); strip([N(c + a * hw, f(a) + .12), N(c + b * hw, f(b) + .12)], 4.1, 4.35, COR); cap([N(c + a * hw, .3), p, r, N(c + b * hw, .3)], 6.34, COR); cap([N(c + a * hw, .3), p, r, N(c + b * hw, .3)], 4.1, WARM2, true); } })();
      on(N, c - hw, c + hw, 2.55, 4.3, .36, P('#8a7558', .1, '#ffd9a0')); on(N, c - hw, c + hw, 0, 2.55, .36, WARM); [-4.5, -3.4, -2.3, -1.15, 0, 1.15, 2.3, 3.4, 4.5].forEach(function (u) { on(N, c + u - .06, c + u + .06, 0, 2.55, .44, DK); }); on(N, c - hw, c + hw, 2.45, 2.65, .44, DK); on(N, c - hw, c + hw, 0, .15, .44, DK);
      // show windows with their dark roofs of metal left and right
      [-1, 1].forEach(function (s) { var m = c + s * 9.45, w = 1.95; on(N, m - w - .15, m + w + .15, .5, 3.35, .15, DK); on(N, m - w, m + w, .65, 3.2, .2, WARM); on(N, m - .05, m + .05, .65, 3.2, .24, DK); on(N, m - w, m + w, 2.4, 2.5, .24, DK);
        var a = [N(m - w - .35, 1.7), 3.5], b = [N(m + w + .35, 1.7), 3.5], d = [N(m - w - .1, .1), 6.4], e = [N(m + w + .1, .1), 6.4]; quad([a, b, e, d], AW, [N.o[0], N.o[1], 1]); quad([a, d, [N(m - w - .35, .1), 3.5]], AWL, [-N.d[0], -N.d[1], 0]); quad([b, e, [N(m + w + .35, .1), 3.5]], AWL, [N.d[0], N.d[1], 0]); on(N, m - w - .35, m + w + .35, 3.3, 3.52, 1.7, AWL); cap([N(m - w - .35, .1), N(m - w - .35, 1.7), N(m + w + .35, 1.7), N(m + w + .35, .1)], 3.32, WARM2, true); });
      dillards(N, c, 12.95, 2.35, n + .3, LITW, .2); dillards(N, c, 4.72, .95, n + .62, LITW, .2);

      /* the south front, from the air only: a taller entrance with a round head on the same axis, two wall pieces standing forward */
      (function () { var s = 74.7, hh = 6.6, ss = 11.4, A = arc(s, hh, ss, 5.6, 12), B = arc(s, 3.9, 9.2, 3.1, 10), k; [[56.5, 92.5], [116.5, 136]].forEach(function (p) { box(S, p[0], p[1], G, H + .35, 0, 1.2, ST, COR); trim(S, p[0], p[1], 1.2, H + .35); });
        poly(S, [[s - hh, G], [s + hh, G]].concat(A), 3, STL); for (k = 0; k < 12; k++) { var a = A[k], b = A[k + 1]; quad([[S(a[0], 3), a[1]], [S(b[0], 3), b[1]], [S(b[0], -3), b[1]], [S(a[0], -3), a[1]]], COR, [Math.cos((k + .5) / 12 * Math.PI), 0, Math.sin((k + .5) / 12 * Math.PI)]); } poly(front(x1, y0 + 3, -1, 0), A.map(function (q) { return [LX - q[0], q[1]]; }), 0, ST); [-1, 1].forEach(function (e) { var p = [S(s + e * hh, 0), S(s + e * hh, 3)]; if (e > 0) p.reverse(); strip(p, G, ss, ST); });
        on(S, s - hh - .1, s - 4.2, G, 2.7, 3.1, BR); on(S, s + 4.2, s + hh + .1, G, 2.7, 3.1, BR); poly(S, [[s - 4.2, 0], [s + 4.2, 0]].concat(arc(s, 4.2, 9.2, 3.4, 10)), 3.04, BRC); poly(S, [[s - 3.9, 0], [s + 3.9, 0]].concat(B), 3.08, NIGHT); on(S, s - 3.9, s + 3.9, 4, 5.4, 3.3, BAND); on(S, s - 3.9, s + 3.9, 0, 2.7, 3.14, WARM); [-2.6, -1.3, 0, 1.3, 2.6].forEach(function (u) { on(S, s + u - .05, s + u + .05, 0, 11.8 - Math.abs(u) * .45, 3.2, DK); }); [6.8, 8.2, 9.6].forEach(function (z) { on(S, s - 3.8, s + 3.8, z - .05, z + .05, 3.2, DK); }); })();

      // a lower entrance in the west end, from the air only: a pale frame round a dark opening, no name seen
      box(W, 31.4, 41.4, G, 9.6, 0, 2, STL, COR); on(W, 33.4, 39.4, 0, 7.6, 2.05, NIGHT); on(W, 33.4, 39.4, 0, 2.6, 2.1, WARM); on(W, 33.4, 39.4, 3, 4, 2.2, BAND);

      /* the plaza before the street entrance: the dome fountain and its palms */
      var fx = 2.8, fy = -91; R.lathe(fx, fy, [[3.4, .1], [3.4, .75], [2.5, .75], [2.5, .5]], 20, CONC); R.lathe(fx, fy, [[2.45, .5], [2.2, .95], [1.6, 1.4], [.8, 1.7], [.02, 1.78]], 16, P('#33281f', .12, '#ffd9a0'));
      [[-4.6, -101], [10.2, -101], [-5.4, -91], [11, -91], [-4.6, -82], [10.2, -82]].forEach(function (p) { R.lathe(p[0], p[1], [[.62, 0], [.5, 5.6]], 7, P('#6a5238', .16, '#ffcf80')); R.palm(p[0], p[1], { h: 6.8 }); }); })();

    /* ================= One Summerlin on its shops: block x 16.1 to 57.5, y 87.9 to 185.5 ================= */
    (function () { var X0 = 16.1, X1 = 57.5, Y0 = 87.9, Y1 = 185.5, Z = 7.3, FL = 4, H = Z + 8 * FL + 1.4, mid = 121.4,
        SB = R.L.stoneBlock('#87796a'), SBC = P('#8f836f', .02), BLK = P('#18191c', .01), AWN = P('#33363b', .02), AWT = P('#4a4d52', .02), MET = P('#7c8086', .02), FIN = P('#8d939a', .05), LINE = P('#11161d', .01), SPN = P('#39424c', .03, '#c8d4e4'), SPN2 = P('#424c57', .03, '#c8d4e4'), PENT = P('#74787c', .02), PENTD = P('#63676b', .02), PAVE = R.L.paving('#7d7466', 1.2, 0, 1), PL = R.L.leaf('#3c4a2e', .3), BRW = P('#5c4438', .01),
        GLS = R.facade('glass', { H: 60, fb: 30, lit: .3, storey: 4, albedo: '#1f262e', coat: .55, light: '#ffeeda' }), GLW = R.facade('glass', { H: 60, fb: 30, lit: .26, storey: 4, albedo: '#242e38', coat: .75, light: '#ffeeda' });
      // the shops: stone wall with openings on the west and north sides, plain on the south and east
      R.walls([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], 4.5, Z + .9, SB, 0); strip([[X0, Y0], [X1, Y0], [X1, Y1]], G, 4.5, SB);
      cap([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], Z, PAVE); R.walls(K.offset(K.orient([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], true), .4).slice().reverse(), Z, Z + .9, SBC, 0); R.asRoof(function () { var r = K.orient([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], true); R.band(r, K.offset(r, .4), Z + .9, Z + .9, SBC); });
      function bays(f, l, m, skip) { var w = l / m, k, u; on(f, 0, l, G, 4.5, -1.1, DK2); for (k = 0; k <= m; k++) { u = Math.min(l - .8, Math.max(.8, k * w)); box(f, u - .8, u + .8, .95, 4.55, -1, .06, SB); on(f, u - .85, u + .85, G, .95, .12, BLK); }
        for (k = 0; k < m; k++) { if (k === skip) continue; var a = k * w + .8, b = (k + 1) * w - .8; on(f, a, b, .35, 4.4, -.95, WARM); on(f, a, b, 3.1, 3.25, -.88, BLK); [1, 2, 3].forEach(function (q) { var x = a + (b - a) * q / 4; on(f, x - .05, x + .05, .35, 4.4, -.88, BLK); }); on(f, a, b, G, .4, -.86, BLK); box(f, a - .1, b + .1, 3.3, 3.5, -.9, 1.5, AWN, AWT); } }
      var W = front(X0, Y1, 0, -1), N = front(X1, Y1, -1, 0), LW = Y1 - Y0; bays(W, LW, 13, 8); bays(N, X1 - X0, 5, -1); cap([[X0, Y0], [X0 + 1.1, Y0], [X0 + 1.1, Y1], [X0, Y1]], 4.5, DK2, true); cap([[X0, Y1], [X0, Y1 - 1.1], [X1, Y1 - 1.1], [X1, Y1]], 4.5, DK2, true);
      // the way through to the lobby with its glass canopy and the building's name
      var ub = LW * 8.5 / 13; on(W, ub - 3, ub + 3, 0, 4.4, -1.05, WARM2); on(W, ub - 1.6, ub + 1.6, 0, 3, -1, WARM); [-3, 3].forEach(function (d) { box(W, ub + d - .12, ub + d + .12, 4.6, 5, 0, 5.2, MET); }); quad([[W(ub - 3.6, .1), 5.3], [W(ub + 3.6, .1), 5.3], [W(ub + 3.6, 5.4), 5.1], [W(ub - 3.6, 5.4), 5.1]], P('#58788a', .1, '#cfe8ff'), [0, 0, 1]); quad([[W(ub - 3.6, .1), 5.28], [W(ub + 3.6, .1), 5.28], [W(ub + 3.6, 5.4), 5.08], [W(ub - 3.6, 5.4), 5.08]], P('#58788a', .2, '#cfe8ff'), [0, 0, -1]);
      (function () { var p = W(ub, 5.5); box(W, ub - 5, ub + 5, 5.25, 5.4, 5.3, 5.5, MET); R.text([p[0], p[1], 6.05], W.d, [0, 0, 1], 10, 1.35, { name: 'ONE SUMMERLIN', color: '#ffffff', k: 1.3, style: 'letters', albedo: '#e8e6e0', both: true }); })();
      // rail round the terrace, planted beds at its north end
      [[W, LW], [N, X1 - X0]].forEach(function (q) { var f = q[0], l = q[1], k, m = Math.round(l / 4); on(f, .2, l - .2, Z + 1.75, Z + 1.87, .02, MET); for (k = 0; k <= m; k++) on(f, k * (l - .3) / m, k * (l - .3) / m + .14, Z + .1, Z + 1.8, .1, MET); });
      [[28, 160, 9, 2.4], [28, 167, 9, 2.4], [43, 160, 8, 2.4], [43, 172, 10, 2.6], [30, 176, 12, 2.4]].forEach(function (b) { R.box(b[0], b[1], Z, b[2], b[3], .7, 0, BRW, PL, true); R.box(b[0], b[1], Z + .6, b[2] - .4, b[3] - .4, .7, 0, PL, PL); });

      /* the tower: eight floors above the shops */
      var tx0 = 23, tx1 = 55.5, ty0 = 88.4, ty1 = 154.4, TW = front(tx0, ty1, 0, -1), TN = front(tx1, ty1, -1, 0), TS = front(tx0, ty0, 1, 0), TE = front(tx1, ty0, 0, 1), LT = ty1 - ty0, LS = tx1 - tx0, r = [[tx0, ty0], [tx1, ty0], [tx1, ty1], [tx0, ty1]];
      R.walls(r, Z, H, GLS, 0);
      [[TN, 0, LS], [TS, 0, LS], [TE, 0, LT], [TW, 0, 11.2], [TW, LT - 2.3, LT]].forEach(function (q) { var k, z; for (k = 0; k < 9; k++) { z = Z + k * FL; if (k) on(q[0], q[1], q[2], z - .95, z + .85, .04, k & 1 ? SPN : SPN2); if (k) on(q[0], q[1], q[2], z - 1.08, z - .92, .16, LINE); } on(q[0], q[1], q[2], H - 1.6, H, .05, SPN); on(q[0], q[1], q[2], H - .16, H + .02, .2, LINE); });
      lid(r, H, 1, RF, LINE, DK2);
      // the west front: a glass screen with upright fins standing 1.4 m forward, and the sunk window in it
      var a = 11.2, b = LT - 2.3, n = 1.4, g0 = a + 18.3, g1 = g0 + 7.1, q0 = Z + 8, q1 = H - 6.5; on(TW, a, g0, Z + .3, H - .8, n, GLW); on(TW, g1, b, Z + .3, H - .8, n, GLW); on(TW, g0, g1, Z + .3, q0, n, GLW); on(TW, g0, g1, q1, H - .8, n, GLW); strip([TW(a, 0), TW(a, n)], Z + .3, H - .8, GLW); strip([TW(b, n), TW(b, 0)], Z + .3, H - .8, GLW); cap([TW(a, 0), TW(a, n), TW(b, n), TW(b, 0)], H - .8, MET);
      for (j = 1; j < 7; j++) { var z = Z + 8 + j * FL - 1; if (z < q1 - 1) { on(TW, g0, g1, z, z + 1.7, .06, SPN2); } } strip([TW(g0, n), TW(g0, 0)], q0, q1, LINE); strip([TW(g1, 0), TW(g1, n)], q0, q1, LINE); cap([TW(g0, 0), TW(g0, n), TW(g1, n), TW(g1, 0)], q0, MET); [[g0, g1, q0], [g0, g1, q1]].forEach(function (e) { on(TW, e[0] - .15, e[1] + .15, e[2] - .15, e[2] + .15, n + .3, FIN); });
      var m = Math.round((b - a) / 1.5), k; for (k = 0; k <= m; k++) { var u = a + (b - a) * k / m, cut = u > g0 + .2 && u < g1 - .2, d = k & 1 ? .3 : .5; (cut ? [[Z + .3, q0], [q1, H - .6]] : [[Z + .3, H - .6]]).forEach(function (s) { on(TW, u - .07, u + .07, s[0], s[1], n + d, FIN); strip([TW(u - .07, n), TW(u - .07, n + d)], s[0], s[1], FIN); strip([TW(u + .07, n + d), TW(u + .07, n)], s[0], s[1], FIN); }); }
      // the plant house on the roof
      R.box(38, 121.4, H - 1, 15, 31, 5, 0, PENT, RF2); for (k = 0; k < 11; k++) on(front(30.5, 136.9, 0, -1), k * 3.1 - .04, k * 3.1 + .04, H, H + 4, .04, PENTD); })();

    /* ================= over the street: the round tent of the Pavilion on the axis of Festival Plaza Drive, and the two rippled roofs west and east of it ================= */
    (function () { var cx = 1.7, cy = 256.7, zp = 27.5, rx = 18.5, ry = 25.5, n = 24, k, q, CV = R.L.shell('#a9a59d', .05, 6);
      function rim(k) { var a = k / n * 6.28319, c = Math.cos(a), t = Math.sin(a); return [rx * c, ry * t, 12.1 + 2.4 * c * c - (k & 1 ? 0 : .35)]; }
      R.surface(function (s, t) { var e = rim(Math.round(s * n) % n), f = 1 - t * .95; return [cx + e[0] * f, cy + e[1] * f, e[2] + (zp - 1.6 - e[2]) * Math.pow(t, 1.7)]; }, n, 8, CV, { both: true, roof: true });
      R.asRoof(function () { R.lathe(cx, cy, [[2.3, zp - 2.4], [1.1, zp - .8], [.15, zp + 1.2]], 10, CV); }); R.pipe([cx, cy, zp], [cx, cy, zp + 2.4], .1, WHITE, { seg: 5 });
      for (k = 0; k < n; k += 3) { var e = rim(k); R.pipe([cx + e[0] * .985, cy + e[1] * .985, 6], [cx + e[0] * .985, cy + e[1] * .985, e[2] + .2], .16, WHITE, { seg: 5 }); }
      // the rippled roofs: ridges about every 5.5 m, the long edges cut like teeth
      [[-48.5, -14], [17.5, 44]].forEach(function (x) { var L = x[1] - x[0], m = Math.round(L / 5.5); R.surface(function (s, t) { var w = s * m, d = w - Math.floor(w + 1e-6), y = (t * 2 - 1), h = Math.max(0, 1 - Math.abs(d - .5) * 2); return [x[0] + s * L, cy + y * (7.2 + 1.7 * h), 12.2 + 1.5 * h + .5 * (1 - y * y)]; }, m * 2, 2, CV, { both: true, roof: true }); });
      // the arched screen of white slats over the street below the south hem
      var F = front(cx - 9.3, 208, 1, 0); for (k = 0; k < 9; k++) { var z0 = 11.9 - k * .82, p = []; for (q = 0; q <= 12; q++) p.push([q * 1.55, z0 + .28 * Math.sin(q * 1.05 + k * .7)]); for (q = 0; q < 12; q++) { var um = (q + .5) * 1.55 - 9.3, za = 9.6 - um * um * .062; if (z0 < za) continue; poly(F, [[p[q][0], p[q][1]], [p[q + 1][0], p[q + 1][1]], [p[q + 1][0], p[q + 1][1] + .34], [p[q][0], p[q][1] + .34]], .5 + (k & 1) * .25, WHITE); } }
      [0, 18.6].forEach(function (u) { box(F, u - .5, u + .5, G, 12.3, 0, 1, P('#8a7a5e', .05, '#ffd9a0')); }); })();

    /* ================= the sails of the Promenade: two by each street crossing, each on two dark posts with an orange pattern ================= */
    (function () { var CV = R.L.shell('#aca89f', .1, 6), ORG = P('#4a2c17', .2, '#ffa050'), PST = P('#1f1917', .01);
      // cx, cy the middle; s +1 when the street lies east of it; L half length
      function sail(cx, cy, s, L, w) { var f = function (a, b) { var t = a * 2 - 1, e = b * 2 - 1, W = w * Math.sqrt(Math.max(.05, 1 - t * t * .96)); return [cx + s * e * W, cy + t * L, 9.4 + e * (2.7 - 1.2 * t * t) + .5 * (1 - t * t) - .9 * (1 - e * e) * (1 - t * t)]; }; R.surface(f, 12, 5, CV, { both: true, roof: true });
        [0, 1].forEach(function (e) { for (var k = 0; k < 8; k++) R.pipe(f(k / 8, e), f((k + 1) / 8, e), .14, WHITE, { seg: 5 }); });
        [-1, 1].forEach(function (e) { var y = cy + e * L * .46; R.pipe([cx, y, G], [cx, y, 7.6], .33, PST, { seg: 8 }); R.lathe(cx, y, [[.35, 2], [.35, 6.7]], 8, ORG); [[.5 + e * .1, .08], [.5 + e * .1, .92], [.5 + e * .42, .5], [.5 + e * .03, .5]].forEach(function (q) { var t = f(q[0], q[1]); R.pipe([cx, y, 7.4], [t[0], t[1], t[2] - .1], .13, WHITE, { seg: 5 }); }); }); }
      sail(-9.6, 1.2, 1, 13.2, 6.2); sail(12.6, 1.9, -1, 12.2, 6.2); sail(60.9, 2.4, 1, 11, 5.6); sail(82.4, .8, -1, 9.4, 5.6); sail(-51, 1.2, 1, 10.5, 4.4); })();

    var res = R.finish();
    // small rings on the true middles of the map's own blocks that go: Macy's (two halves, the map's tile seam runs through it), Dillard's, One Summerlin's block
    res.masks = [[-108.4, 3.8], [-72.4, 3.6], [-4.1, -148.4], [36.8, 136.7]].map(function (c) { return [[c[0] - 6, c[1] - 5], [c[0] + 6, c[1] - 5], [c[0] + 6, c[1] + 5], [c[0] - 6, c[1] + 5]]; });
    // none of the map's own trees on the stores, the plaza, One Summerlin and under the sails
    res.plants = [[[-137, -57], [-57, -57], [-57, 63], [-137, 63]], [[-75, -187], [66, -187], [66, -112], [14, -112], [14, -78], [-9, -78], [-9, -112], [-75, -112]], [[10, 85], [60, 85], [60, 188], [10, 188]], [[-56, -9], [92, -9], [92, 14], [-56, 14]]];
    return res;
  }
});
})();
