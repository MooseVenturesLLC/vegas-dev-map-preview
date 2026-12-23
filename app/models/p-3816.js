/* The Parking Spot Parking Garage (id 3816), Non-Tourism, Planned. Picture: _photos/3816/hero.jpg (dusk aerial: a long
   many-level garage with open lit decks, big yellow panels with black dots and the name in black boxes, light poles on
   the roof deck, a low white building with a lit glass front in front of it, a car park and a street on the left). */
VDMModels.define('3816', {
  name: 'The Parking Spot Parking Garage',
  archetype: 'parking structure',
  status: 'Planned',
  clear: 95,
  rot: 0,
  note: 'The rendering shows a white parking structure of open decks lit by cool LED light, with tall yellow screen ' +
    'panels covered in black dots of many sizes (one at each end, wrapping the corner, and a wide one in the middle), each ' +
    'carrying the name in white on a black box, light poles on the top deck, and in front a low white building with a ' +
    'glass front over a planted car park. Reported (NVBEX, 2026-12-11, read 2026-12-22): "The 10-story garage" at ' +
    '"5030 Paradise Road" will "accommodate 1,327 vehicles", ground broken on 8 December, "expected to open in early ' +
    '2028"; the model stands by the record\'s map point on Paradise Road (not checked against the county\'s ' +
    'address points). Assumed: ' +
    'about 110 x 44 m and 31 m (10 decks of 3.1 m, about 130 stalls a deck), the long side along Paradise Road, about 10 ' +
    'degrees off north; the west face (the one the map shows) carries the same panels as the road face; the white ' +
    'building 46 x 30 m and 7.5 m.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: { stone: '#e8e6e2', podium: '#e6e4e0' } });
    var PI = Math.PI, M = R.M, th = 100 * PI / 180, e = [Math.cos(th), Math.sin(th)], n = [Math.sin(th), -Math.cos(th)];
    var C = [-58, 2], L = 110, D = 44, H = 31;
    var P = function (u, v) { return [C[0] + e[0] * u + n[0] * v, C[1] + e[1] * u + n[1] * v]; };

    /* ---- the garage ---- */
    var g = R.fp(K.rect(C[0], C[1], L, D, th), { h: H, kind: 'parking' });
    R.mass(g, { facade: 'parking', parapet: 1.3, plant: 0, color: '#eaf0ff', albedo: '#e2e0dc' });
    R.cap(K.offset(K.rect(C[0], C[1], L, D, th), 1), [], H + .05, R.L.decktop(th));
    for (var i = 0; i < 12; i++) { var q = P(-46 + (i % 6) * 18.4, i < 6 ? -11 : 11);
      R.member([q[0], q[1], H], [q[0], q[1], H + 10], .22, .22, R.L.paint('#5a5b5e', .02)); R.box(q[0], q[1], H + 10, 1.4, .5, .25, th, R.L.light('#f0f4ff', 2.2), R.L.light('#f0f4ff', 2.2));
      R.glow(q[0], q[1], H + .2, 14, 14, 0, '#eef2ff', .1); }
    R.box(P(30, -20)[0], P(30, -20)[1], H, 9, 7, 5, th, R.facade('plain', { H: 5, albedo: '#e8e6e2' }), R.L.roof(.4));   // the stair and lift tower
    R.glow(C[0], C[1], .3, L * .62, D * .7, th, '#eef2ff', .1);

    /* ---- the yellow dotted panels with the name ---- */
    // a polygon on the vertical plane through origin O along unit U with outward normal N; ring in (u, h)
    function vpoly(O, U, N, ring, Lk, off) {
      K.triangulate(ring, []).forEach(function (t) { var ids = t.map(function (p) { var x = O[0] + U[0] * p[0] + N[0] * off, y = O[1] + U[1] * p[0] + N[1] * off;
        return M.v(x, p[1], y, N[0], 0, -N[1], p[0], p[1], Lk); }); M.tri(ids[0], ids[1], ids[2], N[0], 0, -N[1]); });
    }
    var Ly = R.L.paint('#ffd21a', .04), Lb = R.L.paint('#141414', .02);
    function panel(O, U, N, u0, u1, h0, h1, logo) {
      vpoly(O, U, N, [[u0, h0], [u1, h0], [u1, h1], [u0, h1]], Ly, .35);
      var box = logo ? [logo[0] - logo[2] / 2, logo[0] + logo[2] / 2, logo[1] - logo[3] / 2, logo[1] + logo[3] / 2] : null;
      var placed = [];
      for (var k = 0; k < (u1 - u0) * (h1 - h0) / 3; k++) {
        var r = .35 + 2.7 * Math.pow(R.rand(), 2.2), cu = u0 + r + (u1 - u0 - 2 * r) * R.rand(), ch = h0 + r + (h1 - h0 - 2 * r) * R.rand();
        if (box && cu > box[0] - r - .4 && cu < box[1] + r + .4 && ch > box[2] - r - .4 && ch < box[3] + r + .4) continue;
        if (placed.some(function (p) { return Math.hypot(p[0] - cu, p[1] - ch) < p[2] + r + .35; })) continue;
        placed.push([cu, ch, r]); var ring = []; for (var a = 0; a < 14; a++) ring.push([cu + Math.cos(a / 14 * 2 * PI) * r, ch + Math.sin(a / 14 * 2 * PI) * r]);
        vpoly(O, U, N, ring, Lb, .42);
      }
      if (box) { vpoly(O, U, N, [[box[0], box[2]], [box[1], box[2]], [box[1], box[3]], [box[0], box[3]]], Lb, .42);
        var c = [O[0] + U[0] * logo[0] + N[0] * .5, O[1] + U[1] * logo[0] + N[1] * .5];
        R.sign(c[0], c[1], box[2] + logo[3] * .3, logo[2] - 1.5, logo[3] * .45, Math.atan2(N[1], N[0]) + PI / 2, { name: 'theParkingSpot', k: 1.2, color: '#ffffff', style: 'letters', mixed: true }); }
      R.glow(O[0] + U[0] * (u0 + u1) / 2 + N[0] * 6, O[1] + U[1] * (u0 + u1) / 2 + N[1] * 6, .3, (u1 - u0) * .6, 8, Math.atan2(U[1], U[0]), '#ffd860', .08);
    }
    var Of = P(0, D / 2);                                                      // the long face toward the road
    panel(Of, e, n, -14, 32, 6, H + 2.2, [9, 17.5, 30, 6]);
    panel(Of, e, n, -L / 2, -L / 2 + 15, 3, H + 1.6, [-L / 2 + 7.5, 19, 13, 4.5]);
    panel(Of, e, n, L / 2 - 14, L / 2, 3, H + 1.6, null);
    // the west face, the one the map's eastward view sees: the same panels (assumed; the rendering shows the road side only)
    var Ow = P(0, -D / 2), nw = [-n[0], -n[1]], uw = [-e[0], -e[1]];
    panel(Ow, uw, nw, -32, 14, 6, H + 2.2, [-9, 17.5, 30, 6]);
    panel(Ow, uw, nw, L / 2 - 15, L / 2, 3, H + 1.6, [L / 2 - 7.5, 19, 13, 4.5]);
    var Oe = P(L / 2, 0), ne = e, ue = [-n[0], -n[1]];                         // the north end, wrapping the corner
    panel(Oe, ue, ne, -D / 2, -D / 2 + 16, 3, H + 1.6, [-D / 2 + 8, 21, 14, 4.5]);

    /* ---- the low white building in front, its car park ---- */
    var wb = P(-34, D / 2 + 30), wr = K.rect(wb[0], wb[1], 46, 30, th);
    R.tower(wr, 7.5, { facade: 'stone', style: 2, lit: .85, crown: 0, parapet: 1.2, albedo: '#eeece8', color: '#fff0de', plant: .8, wash: 1.2 });
    R.cap(K.rect(wb[0], wb[1], 10, 8, th), [], 7.55, R.L.glassRoof('#ffe2bd', .5));
    var pl = P(26, D / 2 + 30); R.parkingLot(K.rect(pl[0], pl[1], 70, 34, th), { lamp: 24, trees: 14 });
    R.treeRow([P(-L / 2, D / 2 + 50), P(L / 2, D / 2 + 50)], 13, 'tree', { h: 6 });
    var sc = P(0, 22); R.site(K.rect(sc[0], sc[1], L + 24, D + 90, th), { feather: 16, padColor: '#232325' });
    return R.finish();
  }
});
