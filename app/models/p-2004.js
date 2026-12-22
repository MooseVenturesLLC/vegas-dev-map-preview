/* King David Hotel (id 2004), Tourism, Planned. Pictures: _photos/2004/hero.jpg (four elevations of the tower: a square
   glass shaft wrapped in a white diagrid of diamonds, its top cut by one steep glazed slope, a dark blue glass amenity
   floor set back over a cream precast podium with a patterned screen on the front and louvre bands on the sides),
   _photos/2004/gallery-1.jpg (location map: a square lot on Vegas Plaza Drive, west of Treasure Island, street grid). */
VDMModels.define('2004', {
  name: 'King David Hotel',
  archetype: 'hotel tower on a podium',
  status: 'Planned',
  clear: 40,
  rot: 0,
  note: 'The elevations show one slender square tower: glass behind a white diagrid of diamonds (about four and a half ' +
    'across each face), the top sliced by a single glazed slope that rises from the front to the back, standing on a ' +
    'recessed blue glass amenity floor over a cream podium (patterned screen on the front, horizontal louvre bands on the ' +
    'sides). Researched: 46 floors, 486 rooms, 648 ft (198 m) in the latest county report, a half-acre lot at 3601 Vegas ' +
    'Plaza Drive (notes-B.md). Assumed from the drawings\' proportions: tower 45 x 40 m, podium 47 x 45 m and 34 m high, ' +
    'the amenity floor 12 m, the roof 168 m at the front rising to 198 m at the back; front (the low side of the slope) facing east, ' +
    'toward the Strip; sides on the street grid as the location map shows. Planned: the finished tower on a dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1e0', material: { stone: '#e6dcc8', glass: '#4a6896', coat: .6, podium: '#d8ccb4', light: '#fff0dc' } });
    var PI = Math.PI;
    var pw = 47, pd = 45, pH = 34, aH = 12, tw = 45, td = 40, y1 = pH + aH, hiF = 168, hiB = 198;

    /* ---- podium: cream precast, a patterned screen on the front, louvre bands on the sides ---- */
    var pod = R.fp(K.rect(0, 0, pw, pd, 0), { h: pH, kind: 'hotel' });
    R.mass(pod, { facade: 'stone', style: 1, lit: .22, crown: 0, parapet: .8, podium: { h: 5.5, facade: 'podium', color: '#ffe0b8' }, frontage: .7, roof: 'none', wash: 1.1, albedo: '#e8dcc6' });
    R.deck(K.offset(pod.o, .45), [], pH + .02, .02, '#8e8a82');
    // front screen: a lattice of rosettes, here a grid of light cream members with a warm glow behind
    var Lsc = R.L.concrete(.04, '#f0e6d4');
    R.cap(K.rect(pw / 2 + .2, 0, .1, pd - 6, 0), [], 0, Lsc);
    R.walls(K.rect(pw / 2 + .5, 0, .4, pd - 6, 0), 8, pH - 3, R.L.light('#ffd8a8', .35), 8);
    for (var gy = -pd / 2 + 4; gy <= pd / 2 - 4 + .01; gy += 2.6) R.member([pw / 2 + .9, gy, 8], [pw / 2 + .9, gy, pH - 3], .35, .5, Lsc);
    for (var gz = 8; gz <= pH - 3 + .01; gz += 2.6) R.member([pw / 2 + .9, -pd / 2 + 4, gz], [pw / 2 + .9, pd / 2 - 4, gz], .35, .5, Lsc);
    for (var d = -pd / 2 + 4; d < pd / 2 - 4; d += 5.2) { R.member([pw / 2 + 1.0, d, 8], [pw / 2 + 1.0, Math.min(pd / 2 - 4, d + 5.2), 8 + Math.min(5.2, pd / 2 - 4 - d)], .25, .3, Lsc); }
    // louvre bands on the sides and the back (north, south, west): a dark recessed panel behind cream fins every 1.1 m
    var Lfin = R.L.concrete(.02, '#e6dcc8'), Ldk = R.L.paint('#2a2c32', .02);
    [-1, 1].forEach(function (sd) { R.box(0, sd * (pd / 2 + .15), 8, pw - 5, .3, pH - 11, 0, Ldk, Ldk);
      for (var z = 8.4; z < pH - 3; z += 1.1) R.member([-pw / 2 + 2.5, sd * (pd / 2 + .55), z], [pw / 2 - 2.5, sd * (pd / 2 + .55), z], .28, .14, Lfin); });
    R.box(-pw / 2 - .15, 0, 8, .3, pd - 5, pH - 11, 0, Ldk, Ldk);
    for (var zw = 8.4; zw < pH - 3; zw += 1.1) R.member([-pw / 2 - .55, -pd / 2 + 2.5, zw], [-pw / 2 - .55, pd / 2 - 2.5, zw], .28, .14, Lfin);
    // the back's ground floor: a colonnade of white piers in front of the lobby glass
    for (var cy = -pd / 2 + 4; cy <= pd / 2 - 4 + .01; cy += (pd - 8) / 4) R.box(-pw / 2 - 1.2, cy, 0, 1.4, 1.4, 6.5, 0, Lfin);
    R.canopy(K.rect(pw / 2 + 5, 0, 8, 16, 0), 4.6, 5.3, { color: '#fff1e0', soffit: .9, pool: .25 });

    /* ---- the amenity floor: dark blue glass set back, columns at the corners ---- */
    var am = K.rect(-1, 0, tw - 12, td - 12, 0);
    R.walls(am, pH, y1, R.facade('glass', { H: aH, lit: .4, albedo: '#1e2c5e', coat: .55, light: '#fff0dc' }), pH);
    R.cap(K.rect(0, 0, tw + .4, td + .4, 0), [], y1 - .05, R.L.concrete(.02, '#d8d4cc'), true);
    R.box(-1, 0, pH, 12, 9, aH, 0, R.L.concrete(.02, '#ece8e0'));                       // the core, white, through the gap
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { R.box(q[0] * (tw / 2 - 3), q[1] * (td / 2 - 3), pH, 1.6, 1.6, aH, 0, R.L.concrete(.02, '#e8e2d6')); });
    R.pool(K.rect(-pw / 2 + 4, 0, 4, 22, 0), pH + .02, { halo: .1 });

    /* ---- the tower: glass shaft, glazed slope on top (low at the front, east) ---- */
    var x0 = -tw / 2, slope = function (x) { return hiB - (hiB - hiF) * (x - x0) / tw; };
    R.prism(K.rect(0, 0, tw, td, 0), y1, slope, R.facade('glass', { H: hiB - y1, lit: .24, albedo: '#4a6896', coat: .6, light: '#fff0dc', crown: 0 }),
      { step: 3.4, roof: R.L.glassRoof('#5c6f88', .2) });
    // the diagrid: white diamonds on all four faces, up to the slope
    var Ld = R.L.concrete(.04, '#f2f0ea'), per = 18;
    function diag(a, b, nx, ny, wlen, topAt) {           // a face from corner a to corner b (data x, y), outward n
      var n = 4.5, step = wlen / n, rows = Math.ceil((hiB - y1) / per) + 1;
      for (var r = 0; r < rows; r++) for (var k = -1; k <= n; k++) {
        [1, -1].forEach(function (sg) {
          var u0 = k * step + (sg < 0 ? step : 0), u1 = u0 + sg * step, z0 = y1 + r * per - (r % 2 ? 0 : 0), z1 = z0 + per;
          // clip along u to the face, then against the top
          var t0 = 0, t1 = 1, du = u1 - u0;
          if (du !== 0) { var ta = (0 - u0) / du, tb = (wlen - u0) / du; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb)); }
          if (t1 - t0 < .02) return;
          function P(t) { var u = u0 + du * t, x = a[0] + (b[0] - a[0]) * u / wlen, y = a[1] + (b[1] - a[1]) * u / wlen; return [x + nx * .35, y + ny * .35, z0 + (z1 - z0) * t]; }
          var A = P(t0), B = P(t1), ta2 = topAt(A[0]) - .6, tb2 = topAt(B[0]) - .6;
          if (A[2] > ta2 && B[2] > tb2) return;
          if (B[2] > tb2) { var f = (tb2 - A[2]) / (B[2] - A[2]); B = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, tb2]; }
          if (A[2] > ta2) { var g = (ta2 - B[2]) / (A[2] - B[2]); A = [B[0] + (A[0] - B[0]) * g, B[1] + (A[1] - B[1]) * g, ta2]; }
          R.member(A, B, .6, .45, Ld);
        });
      }
    }
    var hx = tw / 2, hy = td / 2;
    diag([hx, -hy], [hx, hy], 1, 0, td, slope);           // east (front)
    diag([-hx, hy], [-hx, -hy], -1, 0, td, slope);        // west (back)
    diag([-hx, -hy], [hx, -hy], 0, -1, tw, slope);        // south
    diag([hx, hy], [-hx, hy], 0, 1, tw, slope);           // north
    // white frame along the four corners and the sloped top edge
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { R.member([q[0] * (hx + .2), q[1] * (hy + .2), y1], [q[0] * (hx + .2), q[1] * (hy + .2), slope(q[0] * hx) + .6], .7, .7, Ld); });
    [-1, 1].forEach(function (sd) { R.member([-hx - .2, sd * (hy + .2), hiB + .6], [hx + .2, sd * (hy + .2), hiF + .6], .7, .7, Ld); });
    R.member([-hx - .2, -hy - .2, hiB + .6], [-hx - .2, hy + .2, hiB + .6], .7, .7, Ld);
    R.member([hx + .2, -hy - .2, hiF + .6], [hx + .2, hy + .2, hiF + .6], .7, .7, Ld);
    R.glow(0, 0, y1 + .2, tw * .6, td * .6, 0, '#ffe6c8', .1);

    /* ---- the street and the site ---- */
    var site = K.rect(2, 0, 56, 52, 0);
    R.site(site, { padColor: '#232326', feather: 14 });
    R.treeRow([[pw / 2 + 5, -20], [pw / 2 + 5, -9]], 6, 'palm', { h: 9 }); R.treeRow([[pw / 2 + 5, 9], [pw / 2 + 5, 20]], 6, 'palm', { h: 9 });
    return R.finish();
  }
});
