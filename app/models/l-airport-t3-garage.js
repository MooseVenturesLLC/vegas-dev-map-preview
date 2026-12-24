/* Landmark: the parking garage of Terminal 3, Harry Reid International Airport, with its three footbridges.
   Sources, every figure and its error: models/notes-zip-w28.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Eight levels, the round entry ramp, about 6,000 spaces, silver and rose metal panels: the builder's own page, read 2026-12-23.
   - The west end, the first tower and the south side: the builder's photograph, measured by us to about half a meter. The roof, the five towers on the terminal side and the ramp's place: an aerial photograph of 25 May 2015.
   - Assumed: the north and east sides repeat the south side; the second and third tall towers repeat the first; the two low ones are plainer.
   - The land under our map lies about 4 m higher than in life here, so the whole garage is lifted by 3.8 m and stands as high above the land as in life.
   Heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-airport-t3-garage', {
  name: 'Harry Reid Airport: Terminal 3 garage',
  category: 'Transportation',
  lng: -115.137278, lat: 36.087764,
  clear: 0, rot: 0,
  note: 'The eight-level Terminal 3 garage with its round ramp, its stair and lift towers and its three footbridges, after the builder\'s photograph and an aerial of 2015, measured by us. ' +
    'Assumed: the north and east sides, and that the tall towers are alike. Outline is open map data.',
  build: function (K, info) {
    // x and y are written in the week's own grid; the model's zero point lies at (20, 440); every height is as in life plus the lift
    var ZX = 20, ZY = 440, H = 2.8 + 3.8, G = -3, i, k;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#8a7b68', glass: '#28363a', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, CON = P('#85776a', .02), CON2 = P('#7a6d60', .02), COL = P('#6f6356', .02), EDGE = P('#918474', .01), SILVER = P('#8a8b86', .02), SILVER2 = P('#7f807c', .02), ROSE = P('#5a3f3c', .02), WARM = P('#5b3d20', .09, '#ffb060'), WARM2 = P('#6d5230', .14, '#ffc987'), DECK = R.L.roof(.27, 0, 1, 1), TOPR = R.L.roof(.4, 0, 1, 1), DARK = P('#2b2723', .01),
      STEEL = P('#48555a', .02), RIB = P('#7a868b', .02), FRAME = P('#978878', .02), VENT = P('#3a3835', .01), SIGN = P('#c9c6bd', .35, '#f2f0ea');
    function M(p) { return [p[0] - ZX, p[1] - ZY]; }
    function wall(r, z0, z1, L) { R.walls(r, z0, z1 + H, L, 0); }
    function sheet(r, z, L, h) { K.triangulate(r, h || []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, z + H]; }), L, { toward: [0, 0, 1] }); }); }); }
    function F(a, b) { var A = M(a), B = M(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, f = function (u, n) { return [A[0] + dx * u + dy * n, A[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; f.t = [dx, dy, 0]; return f; }
    function strip(a, z0, z1, L) { R.walls(a, z0, z1 + H, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0 === G ? G : z0 + H, z1, L); }
    function poly(f, pts, n, L) { R.facePoly(pts.map(function (p) { return [f(p[0], n), p[1] + H]; }), L, { toward: f.o }); }
    // a solid box; foot G means into the ground
    function box(x0, y0, x1, y1, z0, z1, L, T) { var r = [M([x0, y0]), M([x1, y0]), M([x1, y1]), M([x0, y1])]; wall(r, z0 === G ? G : z0 + H, z1, L); if (z0 !== G) R.cap(r, [], z0 + H, DARK, true); sheet(r, z1, T || L); }

    /* the open decks: level step 3.4 m, pale bands about 1.65 m high */
    var X0 = -117.8, X1 = 197.1, Y0 = 396.2, Y1 = 480.9, CX = 36.45, CY = 469.4, CR = 20.75, ST = 3.39, TOP = 16.73, ro = [M([X0, Y0]), M([X1, Y0]), M([X1, Y1])], a0 = Math.asin((Y1 - CY) / CR);
    for (i = 0; i <= 12; i++) { var an = a0 + (Math.PI - 2 * a0) * i / 12; ro.push(M([CX + CR * Math.cos(an), CY + CR * Math.sin(an)])); }
    ro.push(M([X0, Y1])); ro = K.orient(ro, true);
    var core = K.offset(ro, 2.2), rin = K.offset(ro, .35);
    wall(core, G, TOP - 1.2, WARM);
    for (k = 0; k < 6; k++) { var z = TOP - k * ST; R.walls(ro, k === 5 ? z - 1.65 + H : z - 1.65 + H, z + H, CON, 0); R.asRoof(function () { R.band(ro, k ? core : rin, z + H, z + H, EDGE); }); }
    R.walls(rin.slice().reverse(), TOP - 1.1 + H, TOP + H, CON2, 0);
    // columns between the bands
    ro.forEach(function (a, j) { var b = ro[(j + 1) % ro.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 8.8)), q; for (q = l < 12 ? 1 : 0; q <= n; q++) { var u = Math.max(.4, Math.min(l - .4, l * q / n)), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, c = function (s) { return [a[0] + dx * (u + s) - dy * .25, a[1] + dy * (u + s) + dx * .25]; }; strip([c(-.4), c(.4)], G, TOP - 1.6, COL); } });

    /* the top deck, the round ramp sunk into it, and the shade frames */
    var hole = K.circle(CX - ZX, CY - ZY, 16.5, 24), eye = K.circle(CX - ZX, CY - ZY, 6.5, 24);
    sheet(rin, TOP - 1.1, DECK, [hole.slice().reverse()]); R.walls(hole.slice().reverse(), TOP - 4.5 + H, TOP - 1.1 + H, CON2, 0); R.asRoof(function () { R.band(hole, eye, TOP - 4.5 + H, TOP - 4.5 + H, DECK); });
    R.walls(eye, TOP - 4.5 + H, TOP - 3.4 + H, CON, 0); sheet(eye, TOP - 4.4, DARK);
    (function () { var o = K.circle(CX - ZX, CY - ZY, 17, 24); R.walls(o, TOP - 1.1 + H, TOP + H, CON, 0); R.asRoof(function () { R.band(o, hole, TOP + H, TOP + H, EDGE); }); R.walls(hole.slice().reverse(), TOP - 1.1 + H, TOP + H, CON2, 0); })();
    // frames: posts, cross beams and thin rails; they stop short of the ramp, of the east end and of the road along the south side
    [[-117, 14], [59, 166]].forEach(function (s) { var x, y, y0 = 402.5, y1 = 480.2, n = Math.round((s[1] - s[0]) / 9), st = (s[1] - s[0]) / n;
      for (i = 0; i <= n; i++) { x = s[0] + st * i; R.member([x - ZX, y0 - ZY, 19.6 + H], [x - ZX, y1 - ZY, 19.6 + H], .35, .7, FRAME); for (k = 0; k < 4; k++) { y = y0 + (y1 - y0) * k / 3; if (k === 0 || k === 3 || i % 2 === 0) R.box(x - ZX, y - ZY, TOP - 1.1 + H, .7, .7, 3.6, 0, COL, COL, true); } }
      for (k = 0; k < 17; k++) { y = y0 + (y1 - y0) * k / 16; R.member([s[0] - .6 - ZX, y - ZY, 20.2 + H], [s[1] + .6 - ZX, y - ZY, 20.2 + H], 1.5, .22, FRAME); } });

    /* the silver panels and the towers on the terminal side */
    var S = F([X0, Y0], [X1, Y0]);
    function panels(x0, x1, zt) { var a = x0 - X0, b = x1 - X0, n = .12; for (k = 1; k < 6; k++) on(S, a, b, TOP - k * ST - 1.65, TOP - k * ST, n, SILVER); on(S, a, b, 15.2, zt, n, SILVER); strip([S(a, -.35), S(a, n)], 15.2 + H, zt, SILVER); strip([S(b, n), S(b, -.35)], 15.2 + H, zt, SILVER); strip([S(b, -.35), S(a, -.35)], TOP - 1.1 + H, zt, SILVER2); R.asRoof(function () { R.facePoly([S(a, -.35), S(a, n), S(b, n), S(b, -.35)].map(function (p) { return [p, zt + H]; }), SILVER, { toward: [0, 0, 1] }); }); }
    function tall(x0, x1, zt, f0, f1, px, sign) { var y0 = 384.4, f = F([x0, y0], [x1, y0]), w = F([x0, Y0], [x0, y0]), L = x1 - x0, a = 2.6, b = L - 2.4, j;
      box(x0, y0, x1, Y0 + 1, G, zt, SILVER, TOPR); panels(f0, x0, 20.6); panels(x1, f1, 20.6);
      // south face: a rose panel with one long window, concrete with stair openings below
      on(f, a, b, 10.2, 22.3, .08, ROSE); on(f, a, a + 10.4, 16.8, 18.7, .14, WARM2); on(f, a, b, G, 10.2, .08, CON2);
      [[6, 8.5], [2.5, 5.1], [-4.9, -2]].forEach(function (z) { on(f, a, a + 10.4, z[0], z[1], .14, WARM2); on(f, a, a + 10.4, z[0] + .9, z[0] + 1.02, .2, DARK); for (j = 1; j < 4; j++) on(f, a + j * 2.6 - .08, a + j * 2.6 + .08, z[0], z[1], .2, DARK); });
      // west face: a louver high up; on the first tower the round sign
      on(w, 3.6, 7.8, 20.1, 21.3, .08, VENT); on(w, 3.15, 3.23, G, zt, .05, SILVER2); for (j = 1; j < 9; j++) { on(w, 0, w.L, zt - j * 2.6, zt - j * 2.6 + .07, .06, SILVER2); on(f, 0, L, zt - j * 2.6, zt - j * 2.6 + .07, .05, SILVER2); }
      if (sign) { var c = [6, 11], r = function (q, s) { return [c[0] + s * Math.cos(q * Math.PI / 12), c[1] + s * Math.sin(q * Math.PI / 12)]; }; for (j = 0; j < 24; j++) poly(w, [r(j, 2.95), r(j + 1, 2.95), r(j + 1, 2.5), r(j, 2.5)], .15, SIGN);
        [[-1, -1.7, -.4, 1.7], [-.4, 1.1, .9, 1.7], [-.4, -.4, .9, .2], [.7, .2, 1.3, 1.1]].forEach(function (t) { poly(w, [[c[0] + t[0], c[1] + t[1]], [c[0] + t[2], c[1] + t[1]], [c[0] + t[2], c[1] + t[3]], [c[0] + t[0], c[1] + t[3]]], .15, SIGN); }); }
      // the footbridge: floor, dark railing panel, lit walk, posts, ribbed roof; it passes under the map's two road decks
      var b0 = px - 4.6, b1 = px + 4.6, e = 304.9, g; box(b0, e, b1, y0, -2.6, -1.9, STEEL); [[F([b0, y0], [b0, e]), 1], [F([b1, e], [b1, y0]), 0]].forEach(function (s) { g = s[0]; on(g, 0, g.L, -1.9, -.75, -.05, STEEL); on(g, 0, g.L, -.75, 1.9, -.4, WARM); on(g, 0, g.L, 1.9, 2.5, 0, STEEL); for (j = 0; j <= 14; j++) { var u = .3 + (g.L - .6) * j / 14; on(g, u - .22, u + .22, -1.9, 1.9, .04, STEEL); } });
      box(b0 - .35, e, b1 + .35, y0, 2.5, 2.8, RIB); for (j = 0; j < 20; j++) { var y = e + 2 + j * 4; R.asRoof(function () { R.facePoly([M([b0 - .3, y]), M([b1 + .3, y]), M([b1 + .3, y + .5]), M([b0 - .3, y + .5])].map(function (p) { return [p, 2.86 + H]; }), STEEL, { toward: [0, 0, 1] }); }); }
      [374.4, 349, 326].forEach(function (y) { box(b0 - .5, y - 1, b1 + .5, y + 1, -4, -2.6, CON); R.cyl(px - ZX, y - ZY, 1.05, G, -4 + H, 8, CON); }); }
    tall(-105.3, -87, 27.6, -114.4, -82, -98.5, 1); tall(21, 47.6, 27.6, 8.6, 53, 36.2); tall(161, 178.3, 27.6, 155.5, 187, 171.5);
    // the two low towers between them: open stair landings on every level
    [[-47, -26], [98.5, 121]].forEach(function (t) { var y0 = 391.5, f = F([t[0], y0], [t[1], y0]), L = t[1] - t[0]; box(t[0], y0, t[1], Y0 + 1, G, 20.8, SILVER, TOPR); on(f, 1.5, L - 7, G, 17.2, .06, CON); for (k = 0; k < 6; k++) { on(f, 2.2, L - 7.7, TOP - k * ST - 3.2, TOP - k * ST - .9, .12, k > 4 ? WARM : WARM2); on(f, 2.2, L - 7.7, TOP - k * ST - 2.25, TOP - k * ST - 2.12, .18, DARK); } });

    /* a few colored light tubes on the west end, where the photograph shows them: [north, bottom, top, color] */
    var V = P('#6f5f92', .3, '#a88cff'), RD = P('#94554c', .3, '#ff8a78'), WH = P('#a39c8c', .3, '#fff0d8'), W = F([X0, Y1], [X0, Y0]);
    [[411.2, 10.2, 14.9, WH], [407.7, 10, 15, V], [404.8, 13.2, 15.9, V], [402.1, 13.1, 15.8, WH], [400.8, 9.6, 14.9, RD], [397.3, 9.5, 14.8, V], [406.5, 6.7, 11.6, WH], [403.2, 6.5, 11.6, RD], [408.8, 3.8, 8.5, V], [398.9, 6.2, 8.8, RD]].forEach(function (t) { var u = Y1 - t[0]; on(W, u - .16, u + .16, t[1], t[2], .3, t[3]); on(W, u + .2, u + .5, t[1] + .2, t[2] + .3, .16, COL); });
    var res = R.finish();
    res.masks = [[[-49.8, -7.3], [-36.8, -7.3], [-36.8, 4.8], [-49.8, 4.8]], [[107.1, -9.4], [120.1, -9.4], [120.1, 4.8], [107.1, 4.8]]];
    res.plants = [[[X0 - 3, Y0 - 15], [X1 + 3, Y0 - 15], [X1 + 3, Y1 + 3], [CX + 24, Y1 + 13], [CX - 24, Y1 + 13], [X0 - 3, Y1 + 3]].map(M)];
    return res;
  }
});
})();
