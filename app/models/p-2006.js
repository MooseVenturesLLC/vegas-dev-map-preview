/* Eureka Renovation, Phase 1 (id 2006), Tourism, Under Construction. Pictures: _photos/2006/hero.jpg (the new front at night:
   a wide porte-cochere with a thin champagne-metal canopy on slim black columns, its soffit lit; the name EUREKA in big
   chrome letters on a wall of rusted steel panels over a stone base; a row of tall rusted steel fins with grasses and
   uplights along the front; the casino front behind with CASINO in letters on a pale band, warm wood-look panels and a lit
   screen of vertical slats), _photos/2006/gallery-1.jpg (the same front by day: the wood-grain stone panels, the slat
   screen, a concrete beam canopy over the drive, a tall panel with the sunburst logo).
   Drawn in the casino's own frame: x along its front (which faces south-east onto Mesa Boulevard), y inward; rot turns it. */
VDMModels.define('2006', {
  name: 'Eureka Renovation, Phase 1',
  archetype: 'renovation (the casino building with its new exterior)',
  status: 'Under Construction',
  clear: 35,
  rot: 38.6,
  note: 'The renovation re-clads the casino that stands, so the casino building is drawn here on its real footprint (from ' +
    'the map data) wearing the new exterior of the renderings, and the city layer\'s plain block is cleared. Its front faces ' +
    'south-east onto Mesa Boulevard; the old entry box on that front is replaced by the new porte-cochere (about 40 x 24 m, ' +
    '7 m clear, a thin champagne metal plate on eight slim black columns, lit soffit), the EUREKA name wall in rusted steel ' +
    'on a stone base, the row of rusted steel fins with grasses, wood-grain stone panels, the lit slat screen and the CASINO ' +
    'band. The four-storey hotel (a separate building north-east of the casino, as published) stays as the city layer draws ' +
    'it. Assumed: casino walls 10 m high, the front band to 11.4 m; all sizes of the new front by eye from the renderings. ' +
    'Under construction: scaffold on the front, a mobile crane at the canopy, a hoarded yard, site lights, a solid outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c0', material: 'stucco' });
    var PI = Math.PI, uc = R.status === 'uc', FY = -31;
    var Lcorten = R.facade('stone', { H: 8, lit: 'blank', albedo: '#7a4430', wash: .7 }), Lstone = R.facade('stone', { H: 6, lit: 'blank', albedo: '#9a9080', wash: .6 });
    var Lwood = R.facade('stone', { H: 9, lit: 'blank', albedo: '#a67a52', wash: .8 }), Lband = R.facade('stone', { H: 12, lit: 'blank', albedo: '#e2ded6', wash: .8 });
    var Lblack = R.L.paint('#18181a', .02), Lflat = R.L.paving('#c6c2b8', 2.4);   // a pale single-ply roof: seams on a grid, no repair patches

    /* ---- the casino building on its footprint (the old entry box on the front taken out) ---- */
    var foot = K.orient([[-59.4, -23.0], [-58.8, 26.6], [28.2, 24.9], [28.4, 34.4], [16.1, 34.5], [16.4, 49.5], [27.3, 49.3], [27.1, 53.7], [83.4, 52.2],
      [83.1, 7.9], [85.8, 8.1], [93.9, -0.1], [90.9, -3.2], [91.1, -25.4], [87.7, -28.2], [91.5, -31.9], [84.1, -38.7], [80.7, -35.4], [45.2, -35.7],
      [40.1, -30.5], [-51.6, -31.0], [-55.3, -34.8], [-63.1, -26.1]], true);
    R.walls(foot, 0, 10, R.facade('stone', { H: 10, lit: 'blank', albedo: '#cbb89a', wash: .6 }), 0);
    R.walls(K.offset(foot, -.2), 9.6, 10.6, R.facade('stone', { H: 11, lit: 'blank', albedo: '#b8a688', wash: .5 }), 9.6);
    R.cap(K.offset(foot, .2), [], 10.4, Lflat);
    R.plant(K.offset(foot, 6), [], 10.4, { density: .5, skylights: 0, blocks: 0 });
    // the back and sides (what the map's camera sees): a darker stone base, two reveal lines in the render, service doors
    R.walls(K.offset(foot, -.12), 0, 1.2, R.facade('stone', { H: 2, lit: 'blank', albedo: '#9a8a72', wash: .5 }), 0);
    [3.6, 7.2].forEach(function (h) { R.walls(K.offset(foot, -.08), h, h + .18, R.L.mat('#b4a284'), h); });
    [[-58.9, 0], [-58.9, 14], [22, 25.1], [70, 52.4]].forEach(function (q, i) { R.box(q[0], q[1], 0, i < 2 ? .2 : 3, i < 2 ? 3 : .2, 3.2, 0, R.L.mat('#6e665c'), R.L.mat('#6e665c')); });

    /* ---- the new front, along y = -31 ---- */
    // the pale band with CASINO across the top of the west part, a deep soffit under it
    R.box(-30, FY - .9, 7.2, 44, 1.8, 4.2, 0, Lband, Lflat);
    R.cap(K.rect(-30, FY - .9, 44, 1.8, 0), [], 7.2, R.L.light('#ffd9a8', .35), true);
    R.sign(-38, FY - 1.85, 8.1, 22, 2.8, 0, { name: 'CASINO', color: '#f4f2ee', k: 1.0 });
    // wood-grain stone panels, the vertical slat screen with a light line over it, the glass entry under a bronze head
    R.box(-49, FY - .3, 0, 18, .6, 6.8, 0, Lwood, Lflat);
    R.walls([[-40, FY - .35], [-22, FY - .35]], 0, 7.0, R.L.shed(7.0, '#b08a62', .8, '#ffd9a8'), 0, 0, true);
    R.walls([[-40, FY - .5], [-22, FY - .5]], 6.6, 7.0, R.L.light('#ffe2bc', 1.2), 0, 0, true);
    R.walls([[-21, FY - .2], [-6, FY - .2]], 0, 4.2, R.facade('glass', { H: 4.2, lit: .9, albedo: '#2a2e34', coat: .15, light: '#ffe6c8', fb: 0 }), 0, 0, true);
    R.box(-13.5, FY - 1.2, 4.2, 17, 2.4, .5, 0, Lwood, Lflat);
    // the tall panel with the sunburst logo at the drive (gallery), set forward of the wall; wood-grain panels on toward the east
    R.box(25, FY + 1, 0, 9, 4, 13, 0, Lwood, Lflat);
    R.box(45, FY - .3, 0, 30, .6, 6.8, 0, Lwood, Lflat);

    /* ---- the porte-cochere: a thin champagne plate on slim black columns over the drive, soffit lit ---- */
    var cx = -3, cy = -44, cw = 40, cd = 24, e0 = 7.0, e1 = 7.6;
    var cr = K.rect(cx, cy, cw, cd, 0);
    R.box(cx, cy, e0, cw, cd, e1 - e0, 0, R.facade('stone', { H: 8, lit: 'blank', albedo: '#d6c4aa', wash: .9 }), R.L.paving('#d2cbbd', 1.2));
    R.cap(K.offset(cr, .1), [], e0 - .02, R.L.mat('#c8aa8c'), true);
    R.walls(K.offset(cr, -.05), e0 - .06, e0 + .06, R.L.light('#ffe8cc', 1.4), e0);
    [-14, -7, 0, 7, 14].forEach(function (u) { R.box(cx + u, cy, e0 - .12, .2, cd - 2, .1, 0, R.L.light('#fff0dc', 1.3)); });
    [[-17, -9], [-6, -9], [6, -9], [17, -9], [-17, 9], [-6, 9], [6, 9], [17, 9]].forEach(function (q) { R.cyl(cx + q[0], cy + q[1], .28, 0, e0, 8, Lblack); });
    R.glow(cx, cy, .25, cw * .55, cd * .6, 0, '#ffd2a0', .2);

    /* ---- the EUREKA name wall: rusted steel panels over a stone base, chrome letters, at the canopy's outer edge ---- */
    var sx = cx + 4, sy = cy - cd / 2 + 1.2;
    R.box(sx, sy, 0, 26, 1.4, 1.3, 0, Lstone, Lstone);
    for (var i = 0; i < 5; i++) R.box(sx - 10.4 + i * 5.2, sy + (i % 2 ? .15 : -.1), 1.3, 5.0, 1.0, 4.8 + (i % 2) * .6, 0, Lcorten, Lcorten);
    R.sign(sx, sy - .62, 1.8, 22, 3.8, 0, { name: 'EUREKA', color: '#f2f4f8', k: 1.0 });

    /* ---- the row of rusted steel fins with grasses along the front, the planter in front of the name wall ---- */
    var Lgrass = R.L.leaf('#8a8a5a', .3);
    for (var j = 0; j < 30; j++) { var x = -58 + j * 3.0, y = FY - 9 + (j % 3 === 1 ? .3 : 0);
      if ((x > -26 && x < 20) || x > 30) continue;
      R.box(x, y, 0, 2.4, .25, 2.6 + (j % 2) * .3, 0, Lcorten, Lcorten);
      R.box(x + 1.5, y - .9, 0, 1.2, .9, .7, 0, Lgrass, Lgrass); }
    R.lawn(K.rect(-42, FY - 9.6, 32, 2.6, 0), [], .45, '#4a5634');
    R.lawn(K.rect(sx - 4, sy - 8, 16, 5, 0), [], .3, '#4f5a3a');
    R.trees([[-52, FY - 15], [-34, FY - 15], [24, FY - 12], [36, FY - 15]], 'tree', { h: 9 });

    /* ---- under construction: scaffold on the front, a mobile crane at the canopy, the work yard ---- */
    if (uc) {
      R.scaffold([[-58, FY - .2], [-41, FY - .2]], 0, 11.6, { open: true, off: 1.4 });
      R.scaffold([[30, FY - 4.9], [60, FY - 4.9]], 0, 11.6, { open: true, off: 1.4 });
      var mc = function (x, y, rot, ang, len) {
        var c = Math.cos(rot), s = Math.sin(rot), Y = R.L.mat('#d8a418'), Dk = R.L.paint('#2a2a2c', .02);
        R.box(x, y, .5, 12, 2.8, 1.4, rot, Y, Y); R.box(x - 4.8 * c, y - 4.8 * s, 1.9, 2.2, 2.6, 1.9, rot, R.L.mat('#d8d8d4'), Dk);
        [-4.6, 4.6].forEach(function (u) { [-1, 1].forEach(function (sd) { R.member([x + u * c, y + u * s, .9], [x + u * c - sd * 3.2 * s, y + u * s + sd * 3.2 * c, .9], .4, .35, Y); }); });
        var a = ang * PI / 180, bx = x - 2.5 * c, by = y - 2.5 * s, tx = bx + c * len * Math.cos(a), ty = by + s * len * Math.cos(a), th = 3.4 + len * Math.sin(a);
        R.member([bx, by, 3.4], [tx, ty, th], 1.0, 1.0, Y); R.member([tx, ty, th], [tx, ty, th - 10], .06, .06, R.L.paint('#888', .02));
        R.box(tx, ty, th + .2, .35, .35, .3, rot, R.L.red(3), R.L.red(3));
      };
      mc(cx + 28, cy - 6, PI * .95, 38, 30);
      R.hoarding([[cx + 24, FY - 2], [cx + 24, cy - 16], [cx + 46, cy - 16], [cx + 46, FY - 6]], { open: true, h: 2.4, spacing: 10 });
      R.machine('loader', cx + 34, cy - 4, PI); R.machine('truck', cx + 40, FY - 10, PI / 2);
      for (var k = 0; k < 4; k++) R.box(cx + 28 + k * 3, FY - 9, 0, 2.2, 6, 1, 0, Lcorten, Lcorten);     // cladding panels waiting
      [[-66, FY - 12], [cx + 50, cy - 20]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 11, aim: PI / 2, k: .12 }); });
    }
    R.site(K.offset(foot, -4), { pad: false });
    return R.finish();
  }
});
