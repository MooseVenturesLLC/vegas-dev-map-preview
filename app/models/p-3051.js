/* Centurion (id 3051), Non-Tourism, Under Construction. Picture: _photos/3051/hero.jpg (the developer's logo only, no
   rendering). Modelled from the description: a mixed-use complex of about 600 apartments and over 78,000 sq ft of
   retail at Via Centro and Via Inspirada, in the Mediterranean styled Inspirada community of west Henderson. */
VDMModels.define('3051', {
  name: 'Centurion',
  archetype: 'mid-rise housing with retail',
  status: 'Under Construction',
  clear: 260,
  rot: 0,
  note: 'No rendering is published (the picture is the developer logo; leasing brochures name it Centurion at Inspirada ' +
    'Town Center, 2585 to 2613 Via Inspirada, with a grocer as junior anchor and "over 600 apartments being developed ' +
    'on site"). Placed on the triangle north of the Via Centro and Via Inspirada roundabout (map data), the streets ' +
    'left to the city layer. Drawn as the most likely form: three U-shaped four storey apartment blocks around pool ' +
    'courtyards on the north part (assumed 100 x 64 m each, 3.3 m floors, stucco and tile as usual in Inspirada; about ' +
    '56,000 m2 for some 600 homes), an in-line shop building with an arcade, the anchor building and two pads facing ' +
    'the roundabout across a car park (about 78,000 sq ft in all as described). Under construction, as assumed: the ' +
    'west block finished, the middle block clad to the third floor with bare frame above, the east block a bare frame, ' +
    'the anchor a steel frame; a tower crane, hoist, scaffold, hoarding, site lights and machines.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2bc', material: 'stucco' });
    var PI = Math.PI, uc = R.status === 'uc', st = 3.3, F = 4;
    var tile = { type: 'slope', h: 2.8, inset: 3.4, color: '#a65a3e', uplight: .12 };

    /* ---- the apartment blocks: U-shapes open to the east, pool in each courtyard ---- */
    function bars(cx, cy) { return [K.rect(cx, cy + 22, 100, 20, 0), K.rect(cx, cy - 22, 100, 20, 0), K.rect(cx - 40, cy, 20, 24, 0)]; }
    function courtyard(cx, cy) {
      var court = K.rect(cx + 8, cy, 72, 24, 0);
      R.deck(court, [], .12, .02, '#a69a86');
      var pool = K.rect(cx + 10, cy, 26, 9, 0); R.pool(pool, .14); R.loungers(pool, .14, { spacing: 2.8 });
      R.trees([[cx - 22, cy + 7], [cx - 22, cy - 7], [cx + 34, cy + 8], [cx + 34, cy - 8]], 'palm', { h: 9 });
      R.cabanas(cx + 28, cy, PI / 2, 2, .14, { color: '#7a4a32' });
    }
    var albs = ['#e6d6bc', '#dcc6a4', '#e2cfb0'];
    var blocks = [[-135, 217], [-25, 217], [85, 217]];
    blocks.forEach(function (b, n) {
      var cx = b[0], cy = b[1], alb = albs[n];
      var done = !uc || n === 0, half = uc && n === 1;
      bars(cx, cy).forEach(function (r, k) {
        if (done) R.block(r, F, { albedo: alb, roof: tile, lit: .34, plant: 0, base: 0, balconyColor: '#d8ccb6' });
        else if (half) R.tower(r, F * st, { facade: 'stone', lit: .05, crown: 0, albedo: alb, uc: { clad: 3 * st, frame: F * st, storey: st, cols: 6, lights: 4 } });
        else { R.frame(r, 0, F * st, { storey: st, cols: 6, lights: 4, albedo: '#b9a88e' }); }
      });
      if (done) courtyard(cx, cy); else R.cap(K.rect(cx + 8, cy, 72, 24, 0), [], .1, R.L.concrete(.02, '#5e5a52'));
    });
    if (uc) {
      R.crane(30, 217, { h: 34, jib: 48, rot: PI * .85, mast: 1.8 });
      R.hoist(-25, 217 + 32, 0, F * st, 0);
      R.scaffold(K.rect(-25, 239, 100, 20, 0), 2 * st, F * st, { off: .8 });
    }

    /* ---- the retail: an in-line shop building with an arcade, the junior anchor (the brochure names a grocer), two pads,
       the car park toward the roundabout and Via Inspirada ---- */
    var shopA = R.fp(K.rect(-45, 82, 110, 28, 0), { h: 6.8, kind: 'casino' });
    R.mass(shopA, { facade: 'podium', frontage: .5, parapet: 1.4, plant: .8, color: '#ffd9a8', albedo: '#dcc8a8' });
    R.box(-45, 66.5, 0, 112, 3.2, 4.2, 0, R.L.concrete(.08, '#cdbba0'), R.L.roof(.2));            // arcade roof over the walk
    R.cap(K.rect(-45, 66.5, 112, 3.2, 0), [], 4.18, R.L.light('#ffdcb0', .7), true);
    [-80, -45, -10].forEach(function (x) { R.box(x, 82, 6.8, 14, 29, 3.2, 0, R.L.paint('#c88a5a', .08), R.L.tile('#a65a3e', 0, .1)); });   // tower parapets over the entries
    if (uc) { R.shedFrame(K.rect(65, 125, 60, 40, 0), 8, { deck: .45, bay: 10, colBay: 13 }); R.machine('loader', 60, 95, .3); R.machine('truck', 85, 92, PI); }
    else { var shopB = R.fp(K.rect(65, 125, 60, 40, 0), { h: 8, kind: 'casino' }); R.mass(shopB, { facade: 'podium', frontage: .5, parapet: 1.6, plant: .8, color: '#ffd9a8', albedo: '#e2d0b2' }); }
    [[35, 25], [-40, 22]].forEach(function (q) { var pad = R.fp(K.rect(q[0], q[1], 26, 18, 0), { h: 6, kind: 'casino' });
      R.mass(pad, { facade: 'podium', frontage: .45, parapet: 1.0, plant: .6, color: '#ffd9a8', albedo: '#d6c09c' }); });
    R.parkingLot([[-70, 45], [-25, 2], [70, 2], [118, 52], [118, 100], [30, 100], [30, 62], [-95, 62]], { lamp: 30, trees: 18, treeKind: 'tree' });
    R.parkingLot([[-160, 150], [-110, 108], [118, 108], [140, 150]], { lamp: 30 });

    /* ---- the edges: palms along both streets (the streets themselves are the city's), a hedge on the north line ---- */
    R.treeRow([[-50, -5], [-270, 270]], 15, 'palm', { h: 11, inset: -16 });
    R.treeRow([[5, -12], [143, 112], [205, 250]], 15, 'palm', { h: 11, inset: 16 });
    R.hedge([[-280, 282], [190, 282]], .1, 1.4, 1.0);

    if (uc) {
      R.hoarding([[-225, 270], [180, 270], [150, 168], [-150, 168]], { h: 2.4, spacing: 14 });
      [[-150, 168], [150, 168], [180, 270], [-225, 270]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 13, aim: Math.atan2(217 - q[1], -25 - q[0]), k: .12 }); });
      R.machine('excavator', 140, 190, 2.2); R.machine('mixer', 120, 175, -PI / 2);
      for (var i = 0; i < 6; i++) R.box(-200 + (i % 3) * 9, 180 + Math.floor(i / 3) * 4, 0, 7.5, 2.4, 1.1, 0, R.L.paint('#8a6e4c', .02), R.L.paint('#a8865c', .02));   // timber stacks
    }
    R.site([[-30, -30], [30, -10], [140, 98], [215, 280], [-285, 280]], { feather: 18 });
    return R.finish();
  }
});
