/* Boyd Gaming Las Vegas Headquarters (id 1026), Non-Tourism, Planned. Picture: _photos/1026/hero.png (the company logo only:
   "BOYD" in dark blue over "GAMING" in grey; no rendering of the buildings is published). */
VDMModels.define('1026', {
  name: 'Boyd Gaming Las Vegas Headquarters',
  archetype: 'office campus',
  status: 'Planned',
  clear: 60,
  rot: 0,
  note: 'No rendering is published (the picture is the logo). Research (notes-F.md): plans filed in 2019 for "two 10-story ' +
    'office buildings" of about 322,600 and 316,600 square feet and a six level parking garage on a 10.8 acre site at the ' +
    'north-east corner of Buffalo Drive and Sunset Road. Modelled as a typical class A pair from those numbers: two blue ' +
    'glass slabs of ten floors (floor plates about 76 x 38 m, about 42 m with a screened roof) side by side along Sunset ' +
    'Road with pale stone corner frames, a two storey glass lobby between them, a landscaped court behind, and the six level ' +
    'garage (about 184 x 70 m) along the north service road; the site is the west part of the vacant block (map data). The ' +
    'layout and the facades are assumed; the name on the crown is the logo the picture shows. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef4ff', material: { glass: '#2a4664', coat: .4, light: '#d8e8ff', stone: '#e2ded6', podium: '#c8c8c8' } });
    var PI = Math.PI, H = 41.5;
    var Ls = R.L.concrete(.05, '#e6e2da'), Lst = R.L.concrete(.06, '#d8d4cc');
    function office(cx, cy, w, d, rot, signDir) {
      var ring = K.rect(cx, cy, w, d, rot), c = Math.cos(rot), s = Math.sin(rot);
      var info2 = R.tower(ring, H, { facade: 'glass', kind: 'office', lit: .58, crown: 0, parapet: 1.2, plant: .5, coat: .4, albedo: '#2a4664', light: '#e8f0ff' });
      // pale stone frames on both ends, full height, and a thin stone band at each floor of the ends
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var u = q[0] * (w / 2 - 1.4), v = q[1] * (d / 2 - 1.4);
        R.box(cx + c * u - s * v, cy + s * u + c * v, 0, 3.4, 3.4, H + 2.6, rot, Ls, Lst); });
      R.walls(K.offset(ring, -.5), H - .4, H + 2.6, Ls, H - .4);                 // the pale crown band
      R.band(K.offset(ring, -.5), K.offset(ring, 1.2), H + 2.6, H + 2.6, Lst);
      // slim vertical mullion fins every bay on the long faces
      [-1, 1].forEach(function (sd) { for (var k = 1; k < 10; k++) { var u2 = -w / 2 + w * k / 10, v2 = sd * (d / 2 + .35);
        R.box(cx + c * u2 - s * v2, cy + s * u2 + c * v2, 8.2, .35, .7, H - 8.6, rot, R.L.concrete(.12, '#c8c8c4'), Lst); } });
      // the screened roof: a set-back metal screen round the plant
      var scr = K.rect(cx, cy, w * .5, d * .55, rot);
      R.walls(scr, H + 1.2, H + 5.2, R.L.paint('#8c949e', .1), H + 1.2); R.cap(scr, [], H + 5.2, R.L.roof(.3, rot));
      // the double height lobby glass at the foot, brighter
      R.walls(K.offset(ring, -.15), 0, 7.4, R.facade('glass', { H: 7.4, lit: .95, albedo: '#34506c', light: '#ffeed8' }), 0);
      R.walls(K.offset(ring, -.3), 7.4, 8.2, Ls, 7.4);
      return ring;
    }
    var A = office(-104, -62, 76, 38, 0), B = office(10, -62, 76, 38, 0);
    // the name on the south crown of the corner building (from the logo)
    R.sign(-104, -81.4, H - 1.1, 30, 2.6, 0, { name: 'BOYD GAMING', color: '#3a6ad8', k: 1.6, out: .3 });
    // the two storey glass lobby that joins them across the plaza
    var lob = [[-66, -70], [-28, -70], [-28, -54], [-66, -54]];
    R.walls(lob, 0, 9, R.facade('glass', { H: 9, lit: .9, albedo: '#34506c', light: '#ffeed8' }), 0);
    R.cap(lob, [], 9, R.L.roof(.3)); R.band(lob, K.offset(lob, -1.4), 9, 9, Ls);
    R.canopy(K.rect(-47, -76, 26, 8, 0), 4.6, 5.3, { color: '#f0f4ff', pool: .25 });

    /* ---- the court between the offices and the garage: paving, lawns, trees, a water table ---- */
    var plaza = [[-142, -40], [48, -40], [48, 14], [-142, 14]];
    R.deck(plaza, [], .12, .03, '#a49a8a');
    R.lawn(K.rect(-104, -24, 50, 16, 0), [], .16, '#4e6a3a'); R.lawn(K.rect(10, -24, 50, 16, 0), [], .16, '#4e6a3a');
    R.pool(K.rect(-47, -26, 20, 6, 0), .1, { halo: .08, k: .7 });
    R.trees([[-136, -8], [-112, -8], [-88, -8], [-64, -8], [-30, -8], [-6, -8], [18, -8], [42, -8], [-47, -40]], 'tree', { h: 7, color: '#5e7234' });

    /* ---- the parking structure behind, six levels, along the north service road ---- */
    var gar = K.rect(-47, 54, 184, 70, 0), gt = 18.6;
    R.tower(gar, gt, { facade: 'parking', kind: 'parking', parapet: 1.1, plant: 0, albedo: '#d6d2ca', roof: 'none' });
    R.cap(K.offset(gar, .45), [], gt, R.L.decktop());
    R.walls(K.rect(-47, 16, 12, 6, 0), 0, gt + 4, R.facade('glass', { H: gt + 4, lit: .8, albedo: '#34506c' }), 0);
    R.cap(K.rect(-47, 16, 12, 6, 0), [], gt + 4, R.L.roof(.3));
    for (var i = 0; i < 6; i++) { var lx = -126 + i * 32; R.member([lx, 54, gt], [lx, 54, gt + 6], .2, .2, R.L.paint('#5a5b5e', .02)); R.box(lx, 54, gt + 6, 1.4, .5, .2, 0, R.L.light('#eef0ff', 1.6), R.L.light('#eef0ff', 1.6)); R.glow(lx, 54, gt + .2, 14, 14, 0, '#eef0ff', .1); }

    /* ---- the street edges: palms along Sunset Road and Buffalo Drive, the site ---- */
    R.treeRow([[-146, -90], [48, -90]], 14, 'palm', { h: 10 }); R.treeRow([[-150, -84], [-150, 92]], 14, 'palm', { h: 10 });
    R.site([[-155, -97], [52, -97], [52, 98], [-155, 98]], { feather: 16, padAlpha: .3, padColor: '#8a8070' });
    return R.finish();
  }
});
