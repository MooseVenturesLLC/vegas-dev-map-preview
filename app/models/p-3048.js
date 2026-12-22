/* Boulder City Public Pool (id 3048), Non-Tourism, Planned. Pictures: _photos/3048/hero.jpg (an earlier concept, a ribbed
   metal hall with a white entry block, superseded), _photos/3048/research/ext.jpg and int.jpg (the current design by VCBO
   Architecture, shown to the city council in March 2026: a tall natatorium of red-brown brick with a clerestory band of
   glazing under a low metal roof with deep dark eaves, a brick tower carrying the word POOL set vertically, a glazed
   corner lobby under a flat canopy signed BOULDER CITY AQUATICS CENTER, a lower wing glazed between deep vertical fins,
   lawns and walks; inside an eight-lane competition pool, a teaching pool, a lazy river and a play structure). */
VDMModels.define('3048', {
  name: 'Boulder City Public Pool',
  archetype: 'civic natatorium',
  status: 'Planned',
  clear: 70,
  rot: 0,
  note: 'Modelled on the current VCBO design (March 2026 renderings): brick natatorium with a glazed clerestory and low ' +
    'metal roof on deep eaves, a brick tower with POOL set vertically, a glazed corner lobby with the BOULDER CITY ' +
    'AQUATICS CENTER canopy, a lower wing glazed between vertical fins, brick wings each end. It stands in Broadbent ' +
    'Park facing Sixth Street to the west, as reported, with Boulder City High School to the east. Assumed sizes: hall ' +
    '48 x 84 m, brick to 6.5 m, clerestory to 11 m, ridge about 13.5 m; tower 16 m; lobby 9 m. The pools inside (eight ' +
    '25-yard lanes, a five-lane teaching pool, a lazy river) are not visible from outside and are not drawn. The tennis ' +
    'and pickleball courts the city plans to resurface are drawn east of the hall.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff2e2', material: { stone: '#9a6450', podium: '#9a6450', light: '#fff2e2' } });
    var PI = Math.PI;
    var Lbrick = R.L.brick('#74463a'), LbrickD = R.L.brick('#5e3a30'), Lfas = R.L.paint('#45484e', .05), Lsoff = R.L.paint('#b9bcc0', .1);
    var Lclere = R.facade('glass', { H: 5, lit: .15, albedo: '#7e8a94', coat: .5, light: '#f4f2ea' }), Lgl = R.facade('glass', { H: 9, lit: .25, albedo: '#2c3640', coat: .35, light: '#ffeacc' });
    var Lwhite = R.L.paint('#f0eee8', .05), Lroof = R.L.shell('#9a9ea4', .08, 1.2);
    var F = -28;                                                             // the front line, facing Sixth Street (west)

    /* ---- the natatorium: brick walls, a clerestory band, a low gable roof with deep dark eaves ---- */
    var hx0 = F + 16, hx1 = F + 64, hy0 = -32, hy1 = 52, Hb = 6.5, Hc = 11, Hr = 13.6, ov = 2.4;
    R.walls(K.rect((hx0 + hx1) / 2, (hy0 + hy1) / 2, hx1 - hx0, hy1 - hy0, 0), 0, Hb, Lbrick, 0);
    R.walls(K.offset(K.rect((hx0 + hx1) / 2, (hy0 + hy1) / 2, hx1 - hx0, hy1 - hy0, 0), -.15), Hb - .5, Hb, LbrickD, Hb - .5);
    R.walls(K.offset(K.rect((hx0 + hx1) / 2, (hy0 + hy1) / 2, hx1 - hx0, hy1 - hy0, 0), .3), Hb, Hc, Lclere, Hb);
    for (var my = hy0 + 4; my < hy1; my += 4) [hx0, hx1].forEach(function (x) { R.member([x, my, Hb], [x, my, Hc], .14, .3, R.L.paint('#5c6066', .05)); });
    // gable ends filled with metal panel, roof planes with an overhang all round, a thick dark fascia
    var cx = (hx0 + hx1) / 2, gx0 = hx0 - ov, gx1 = hx1 + ov, gy0 = hy0 - ov, gy1 = hy1 + ov;
    R.facePoly([[[gx0, gy0], Hc + .4], [[cx, gy0], Hr], [[cx, gy1], Hr], [[gx0, gy1], Hc + .4]], Lroof);
    R.facePoly([[[cx, gy0], Hr], [[gx1, gy0], Hc + .4], [[gx1, gy1], Hc + .4], [[cx, gy1], Hr]], Lroof);
    [[hy0, -1], [hy1, 1]].forEach(function (e) { R.facePoly(e[1] < 0 ? [[[hx0, e[0]], Hc], [[hx1, e[0]], Hc], [[cx, e[0]], Hr - .3]] : [[[hx1, e[0]], Hc], [[hx0, e[0]], Hc], [[cx, e[0]], Hr - .3]], R.L.paint('#7e8288', .06)); });
    R.member([gx0, gy0, Hc + .1], [gx0, gy1, Hc + .1], .3, 1.0, Lfas); R.member([gx1, gy0, Hc + .1], [gx1, gy1, Hc + .1], .3, 1.0, Lfas);
    R.member([gx0, gy0, Hc + .1], [cx, gy0, Hr - .3], .3, 1.0, Lfas); R.member([cx, gy0, Hr - .3], [gx1, gy0, Hc + .1], .3, 1.0, Lfas);
    R.member([gx0, gy1, Hc + .1], [cx, gy1, Hr - .3], .3, 1.0, Lfas); R.member([cx, gy1, Hr - .3], [gx1, gy1, Hc + .1], .3, 1.0, Lfas);
    R.cap(K.rect(cx, (hy0 + hy1) / 2, gx1 - gx0, gy1 - gy0, 0), [], Hc - .05, Lsoff, true);
    for (var s = 0; s < 4; s++) R.box(cx + 8 + s * 4.2, 10, Hr - 1.1 - s * .9, 3, 50, .25, 0, R.L.plant(1), R.L.plant(1));   // rooftop units on the low side

    /* ---- the front to Sixth Street, north to south: brick end, the finned glass wing, the POOL tower, the glass lobby, brick wing ---- */
    R.box(F + 6, 47, 0, 12, 12, 7.4, 0, Lbrick, R.L.roof(.25));
    // the lower wing: glass between deep vertical fins under a thin flat roof that runs out past the tower
    R.walls(K.rect(F + 8, 25, 16, 32, 0), 0, 7.2, Lgl, 0);
    for (var fy = 10; fy <= 40; fy += 2.4) R.box(F - .4, fy, 0, .9, .22, 7.2, 0, R.L.paint('#3a3c40', .03));
    R.box(F + 7, 25, 7.2, 20, 34, .5, 0, R.L.paint('#8e9196', .1), R.L.roof(.2)); R.cap(K.rect(F + 7, 25, 20, 34, 0), [], 7.18, Lsoff, true);
    R.walls(K.rect(F + 8, 25, 16, 32, 0).slice(1, 3), 7.2, Hb + .5, Lbrick, 7.2, 0, true);
    // the brick tower with POOL running up it (letters turned on their side, as rendered)
    var tx0 = F - 1, tx1 = F + 15, ty0 = -2, ty1 = 9, TH = 16;
    R.box((tx0 + tx1) / 2, (ty0 + ty1) / 2, 0, tx1 - tx0, ty1 - ty0, TH, 0, Lbrick, R.L.roof(.25));
    R.box(tx0 - .02, (ty0 + ty1) / 2, TH - .6, .1, ty1 - ty0 + .1, .6, PI / 2, LbrickD);
    R.sign(tx0 - .08, (ty0 + ty1) / 2, 5.6, 9.4, 2.6, -PI / 2, { name: 'POOL', style: 'painted', turn: -90, albedo: '#f0eee8' });
    // the glazed corner lobby, its flat canopy with the name, the doors
    R.walls(K.rect(F + 7, -14, 14, 22, 0), 0, 9, Lgl, 0);
    for (var g = -24; g <= -4; g += 2.8) R.member([F - .05, g, 0], [F - .05, g, 9], .12, .2, R.L.paint('#2e3034', .03));
    R.box(F + 7, -14, 9, 14.6, 22.6, .5, 0, Lfas, R.L.roof(.2));
    R.box(F - 2.5, -16, 5.4, 6, 20, .7, 0, R.L.paint('#8e9196', .12), R.L.roof(.2));
    R.cap(K.rect(F - 2.5, -16, 6, 20, 0), [], 5.38, R.L.light('#ffe6c8', .6), true);
    R.sign(F - 5.52, -16, 5.5, 18, .55, -PI / 2, { name: 'BOULDER CITY AQUATICS CENTER', style: 'painted', albedo: '#f4f2ee' });
    [-24, -8].forEach(function (y) { R.member([F - 5, y, 0], [F - 5, y, 5.4], .3, .3, R.L.paint('#d8dadc', .1)); });
    R.glow(F - 6, -16, .2, 8, 12, 0, '#ffdcae', .14);
    // the south brick wing
    R.box(F + 12, -30, 0, 24, 14, 6.6, 0, Lbrick, R.L.roof(.25));
    R.box(F + 12, -37.1, 2, 4, .1, 2.6, 0, R.L.paint('#5a5c60', .04));

    /* ---- the park: lawn and walks, the courts east of the hall, trees, a small car park on the south side ---- */
    R.grass(K.rect(F - 14, 10, 24, 100, 0), [], .08);
    R.paving(K.rect(F - 6, -16, 6, 24, 0), { size: .6 });
    R.ribbon([[F - 6, -16], [F - 22, -30], [F - 26, -50]], 3, .1, R.L.paving());
    [[78, -38], [78, -16], [108, -38], [108, -16]].forEach(function (q, i) {
      R.cap(K.rect(q[0], q[1], 24, 18, 0), [], .1, R.L.paint(i < 2 ? '#3d6a5a' : '#4a5c78', .12));
      R.walls(K.rect(q[0], q[1], 24, 18, 0), 0, 3, R.L.lattice('#4a4c50', .06, .6), 0); });
    R.grass(K.rect(95, 40, 60, 60, 0), [], .08);
    R.trees([[F - 18, 52], [F - 18, 30], [F - 18, 4], [F - 18, -40], [66, 60], [120, 66], [70, 10], [122, 6], [44, -52], [10, -52]], 'tree', { h: 11 });
    R.parkingLot(K.rect(20, -50, 60, 18, 0), { lamp: 26 });

    R.site(K.rect(45, 8, 180, 128, 0), { feather: 14, pad: false });
    return R.finish();
  }
});
