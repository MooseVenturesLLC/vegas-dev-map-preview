/* Pacifica Vegas (id 2240), Non-Tourism, Planned. Pictures: _photos/2240/hero.jpg (dusk, along the street: a long three
   storey building clad in warm wood with glass bands, white floor slabs, flowing wood ribbons in loops and arcs across the
   front, upswept Asian roofs with lit eaves on the end pavilions, a small Visitor Center with a red tile roof and a low
   monument sign reading PACIFICA VEGAS, a car park in front), _photos/2240/gallery-1.jpg (by day from the corner: the
   corner pavilion under a big upswept hip roof on curved wood columns, glass balconies, a WELCOME TO CHINATOWN sign). */
VDMModels.define('2240', {
  name: 'Pacifica Vegas',
  archetype: 'retail and restaurant building (three storeys)',
  status: 'Planned',
  clear: 85,
  rot: 0,
  note: 'The renderings show one long three storey building of shops and restaurants: warm timber cladding with big glass bays, white ' +
    'slab edges, wood ribbons that loop and arc across the front with lit edges, an upswept hip roof on a taller corner ' +
    'pavilion at the east end and smaller upswept roofs over the middle and the west end, all eaves outlined in light; a ' +
    'small Visitor Center with a red tile roof and the monument sign at the corner; parking between the building and the ' +
    'street. Researched: on the south side of Spring Mountain Road between Polaris Avenue and Procyon Street (Review-' +
    'Journal); the Guide\'s street data puts the road 62 m north of the map point and Polaris 100 m east, so the front ' +
    'faces north onto it. Assumed: about 130 x 24 m, 14 m high (corner pavilion 17 m to the eaves, 24 m to the ridge). ' +
    'Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffd29a', material: { stone: '#9a6440', glass: '#3a4450', coat: .3, podium: '#c8b49a', light: '#ffd8a8' } });
    var PI = Math.PI;
    var Lwood = R.L.timber('#86603f'), Lrib = R.L.paint('#a06a40', .02), Lwhite = R.L.concrete(.02, '#eceae4'), Leave = R.L.light('#ffd9a0', 1.1);
    var L = 130, D = 24, H = 14, cx = -6, cy = 6;

    /* ---- the long block: timber cladding, big glass bays on the two upper floors, shopfronts below, white slab edges ---- */
    var body = K.rect(cx - 10, cy, L - 20, D, 0);
    R.fp(body, { h: H, kind: 'hotel' });
    R.walls(body, 0, H, Lwood, 0); R.cap(body, [], H, R.L.roof(.35));
    R.walls(K.offset(body, -.15), .2, 4.3, R.facade('glass', { H: 15, lit: .4, albedo: '#2e3640', coat: .45, light: '#ffd8a8' }), -4.4);   // v shifted out of the facade's base floor
    var Lwin = R.facade('glass', { H: 15, lit: .16, albedo: '#3a4c60', coat: .6, light: '#ffd8a8' });
    for (var e = 0; e < 4; e++) { var a = body[e], b = body[(e + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, rot = Math.atan2(uy, ux);
      for (var u = 4.5; u + 4 < len; u += 9) [5.2, 9.9].forEach(function (z) { R.walls(K.rect(a[0] + ux * (u + 3) + uy * .12, a[1] + uy * (u + 3) - ux * .12, 6.2, .25, rot), z, z + 3.4, Lwin, 0); }); }
    [4.6, 9.3].forEach(function (z) { R.walls(K.offset(body, -.6), z - .25, z + .35, Lwhite, z - .25); R.cap(K.offset(body, -.6), [K.offset(body, .1).slice().reverse()], z + .35, Lwhite); });
    R.walls(K.offset(body, -1.6), 9.3, 10.4, R.L.glassRoof('#c8d4dc', .05), 9.3);                   // glass balustrade on the balcony edge
    // the corner pavilion at the east end, taller, glass corners
    var pav = K.rect(cx + L / 2 - 12, cy, 26, D + 4, 0);
    R.tower(pav, 17, { facade: 'glass', kind: 'office', lit: .7, crown: 0, parapet: 0, albedo: '#3c4a58', coat: .35, plant: 0, roof: 'none' });
    [5.2, 10.8].forEach(function (z) { R.walls(K.offset(pav, -1.8), z - .3, z + .3, Lwhite, z - .3); R.cap(K.offset(pav, -1.8), [K.offset(pav, .2).slice().reverse()], z + .3, Lwhite); });
    // curved wood columns at the pavilion corners (rising and bending out under the eaves)
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var bx = cx + L / 2 - 12 + q[0] * 13.5, by = cy + q[1] * (D / 2 + 2.5), prev = null;
      for (var i = 0; i <= 6; i++) { var t = i / 6, p = [bx + q[0] * 2.2 * t * t, by + q[1] * 2.2 * t * t, t * 17]; if (prev) R.member(prev, p, 1.1, 1.4, Lrib); prev = p; } });

    /* ---- upswept roofs: a hip with concave slopes and turned-up corners, eaves lit ---- */
    function roof(x, y, w, d, y0, hr, ov, col) {
      var hw = w / 2 + ov, hd = d / 2 + ov;
      function f(s, t) { var a = 2 * s - 1, b = 2 * t - 1, m = Math.max(Math.abs(a) * hw / Math.max(hw, hd), Math.abs(b) * hd / Math.max(hw, hd)), e = Math.max(Math.abs(a), Math.abs(b));
        var c = Math.pow(Math.abs(a), 6) * Math.pow(Math.abs(b), 6);
        return [x + a * hw, y + b * hd, y0 + hr * Math.pow(1 - e, 1.7) + 1.2 * Math.pow(e, 8) + 1.6 * c]; }
      R.surface(f, 18, 14, R.L.tile(col || '#3c3e44', 0, .25), { from: [x, y, y0 - 20] });
      R.surface(function (s, t) { var p = f(s, t); return [p[0], p[1], p[2] - .6]; }, 18, 14, R.L.timber('#9a6a44', true), { from: [x, y, y0 + hr + 20] });
      var e = [[0, 0], [1, 0], [1, 1], [0, 1]], prev = null;
      for (var k = 0; k <= 4 * 9; k++) { var side = Math.floor(k / 9) % 4, tt = (k % 9) / 9, A = e[side], B = e[(side + 1) % 4], s2 = A[0] + (B[0] - A[0]) * tt, t2 = A[1] + (B[1] - A[1]) * tt, p = f(s2, t2);
        if (prev) R.member(prev, p, .35, .35, Leave); prev = p; }
    }
    roof(cx + L / 2 - 12, cy, 26, D + 4, 17, 9, 4.5, '#34363c');
    roof(cx - 12, cy, 30, D, H + .4, 4.5, 3);
    roof(cx - L / 2 + 8, cy, 18, D, H + .4, 4, 3);

    /* ---- the wood ribbons on the street (north) face: loops and arcs with lit edges ---- */
    var fy = cy + D / 2 + .8;
    function ribbon(pts) { for (var i = 1; i < pts.length; i++) { R.member([pts[i - 1][0], fy, pts[i - 1][1]], [pts[i][0], fy, pts[i][1]], .9, .5, Lrib);
      R.member([pts[i - 1][0], fy + .3, pts[i - 1][1] + .5], [pts[i][0], fy + .3, pts[i][1] + .5], .14, .14, Leave); } }
    var arcs = [[-60, 9, 7], [-40, 11, 8], [-18, 9, 9], [6, 11, 7]];
    arcs.forEach(function (a) { var pts = []; for (var i = 0; i <= 14; i++) { var t = i / 14 * PI; pts.push([a[0] + Math.cos(PI - t) * a[2], a[1] + Math.sin(t) * a[2] * .55 - 2 + (i < 7 ? 0 : 0)]); } ribbon(pts); });
    var wave = []; for (var i2 = 0; i2 <= 40; i2++) { var x = -68 + i2 * 2.2; wave.push([x, 7 + 2.4 * Math.sin(x / 9)]); } ribbon(wave);
    // the big loop at the corner pavilion
    var loop = []; for (var j = 0; j <= 20; j++) { var a2 = PI * 1.1 - j / 20 * PI * 1.25; loop.push([cx + L / 2 - 22 + Math.cos(a2) * 7, 9 + Math.sin(a2) * 6]); } ribbon(loop);

    /* ---- the Visitor Center, the monument sign, parking, the street ---- */
    var vc = K.rect(cx + L / 2 - 4, cy + D / 2 + 12, 16, 8, 0);
    R.tower(vc, 4.2, { facade: 'podium', kind: 'casino', color: '#ffd8a8', parapet: 0, plant: 0, roof: 'none' });
    R.hip(cx + L / 2 - 4, cy + D / 2 + 12, 19, 11, 0, 4.2, 2.6, R.L.tile('#9c3f33', 2, .35));
    // the monument sign: a low curved concrete wall at the corner with the name in lit letters
    var mw = []; for (var m = 0; m <= 10; m++) { var am = -.2 + m / 10 * .4; mw.push([cx + L / 2 + 10 + Math.sin(am) * 60, cy + D / 2 + 31 - 60 + Math.cos(am) * 60]); }
    for (var m2 = 1; m2 < mw.length; m2++) R.member([mw[m2 - 1][0], mw[m2 - 1][1], 1.1], [mw[m2][0], mw[m2][1], 1.1], .6, 2.2, R.L.concrete(.02, '#cfccc4'));
    R.letters3D(cx + L / 2 + 10, cy + D / 2 + 31.3, .7, 1.3, PI, { name: 'PACIFICA VEGAS', style: 'lit', color: '#fff4e0', k: 1.4, depth: .12, out: .02 });
    R.parkingLot(K.rect(cx - 8, cy + D / 2 + 20, L - 30, 30, 0), { lamp: 28 });
    R.treeRow([[cx - L / 2, cy + D / 2 + 38], [cx + L / 2, cy + D / 2 + 38]], 11, 'tree', { h: 6 });
    R.site(K.rect(cx, cy + 16, L + 20, D + 60, 0), { padColor: '#232326', feather: 14 });
    return R.finish();
  }
});
