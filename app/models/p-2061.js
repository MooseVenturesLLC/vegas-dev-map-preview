/* Microbusiness Park (id 2061), Non-Tourism, Under Construction. Pictures: _photos/2061/hero.jpg (from the street corner:
   a two storey building whose centre is a deep flat roof slab in coral, cantilevered far over a plaza on tall slender dark
   columns; under it a fully glazed upper floor over a coral band and shopfronts; coral side wings with glazed upper rooms, a
   pale block behind; a stage with a black truss frame on the right; planting beds, young trees, two big black and white
   portrait panels; parking to both sides), _photos/2061/gallery-1.jpg (the plaza close up: the same building, the roof
   slab's underside in warm wood, a bold black and white wave pattern in the paving, the stage truss, palms). */
VDMModels.define('2061', {
  name: 'Microbusiness Park',
  archetype: 'mixed-use (low-rise, commercial)',
  status: 'Under Construction',
  clear: 75,
  rot: 180,
  offset: [-18, 10],
  note: 'Research (notes-D.md): Clark County\'s project at 620 W. Lake Mead Blvd, the north-west corner of Lake Mead and ' +
    'Englestad, renamed the Historic Westside Innovation Commons: about five acres, a two-story facility of about 20,000 ' +
    'sq ft with retail, office, restaurant and entrepreneur space, an amphitheater and music plaza, and 76 affordable ' +
    'housing units; ground broken March 2025, in its final construction stages and expected to open early 2027. From the ' +
    'renderings: a deep coral roof slab with a warm wood soffit cantilevered over the plaza on slender dark columns, a ' +
    'glazed upper floor over a coral band, shopfronts, coral side wings, a stage with a black truss (the amphitheater), ' +
    'black and white wave paving, planting, portrait panels. Placed from the street data on the vacant lot west of ' +
    'Englestad, the plaza facing Lake Mead (rot 180). Assumed: the building about 80 x 24 m, 11 m, the slab 12.5 to 14.5 ' +
    'm; the homes as one four storey block of about 66 x 20 m behind it (no design found), parking at the back. Under ' +
    'construction: the commercial building finished behind hoarding, the housing top floor as a frame with a small crane.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe0c4', material: { stone: '#e0705a', glass: '#2a3644', coat: .25, light: '#ffe0c4', podium: '#d0c4b4' } });
    var PI = Math.PI, uc = R.status === 'uc', coral = '#e0715c';
    var Lcor = R.facade('stone', { H: 13, lit: 'blank', albedo: coral, wash: .8 });

    /* ---- the pale block behind and the two coral wings ---- */
    R.tower(K.rect(4, -14, 50, 12, 0), 12.6, { facade: 'stone', lit: 'blank', albedo: '#e6ddd0', wash: .7, crown: 0, parapet: .4, plant: .5 });
    var wl = K.rect(32, -2, 16, 20, 0), wr = K.rect(-33, -2, 18, 20, 0);   // the lower wing east, the taller one west
    [[wl, 11.4], [wr, 12.0]].forEach(function (w) { R.walls(w[0], 0, w[1], Lcor, 0); R.cap(K.offset(w[0], .3), [], w[1] - .3, R.L.roof(.35, 0));
      R.band(w[0], K.offset(w[0], .3), w[1], w[1], R.L.concrete(.03, '#b85a48')); R.plant(K.offset(w[0], 3), [], w[1] - .3, { density: .5, skylights: 0, blocks: 0 }); });
    // glazed upper rooms in the wings (the picture's lit restaurant windows), shopfront below on the right wing
    var Lwin = R.facade('glass', { H: 4, lit: .95, albedo: '#2c3440', coat: .15, light: '#ffe2c0', fb: 0 });
    R.walls(K.orient([[26, 8.05], [38, 8.05], [38, 8.25], [26, 8.25]], true), 6.0, 10.0, R.L.light('#ffc890', .2), 0);
    R.walls(K.orient([[-40, 8.05], [-27, 8.05], [-27, 8.25], [-40, 8.25]], true), 6.0, 10.4, R.L.light('#ffc890', .2), 0);
    [[26, 38], [-40, -27]].forEach(function (p) { for (var x = p[0]; x <= p[1] + .01; x += (p[1] - p[0]) / 5) R.member([x, 8.3, 6], [x, 8.3, 10.4], .12, .1, R.L.paint('#1e1e20', .02)); });

    /* ---- the centre: glazed upper floor over a coral band, shopfronts below ---- */
    var mid = K.rect(0, -1, 48, 18, 0);
    R.walls(mid, 0, 11, Lwin, 0);
    R.cap(K.offset(mid, .2), [], 11, R.L.roof(.3, 0));
    R.box(0, 8.1, 5.0, 48, .5, 1.3, 0, R.L.concrete(.02, coral), R.L.concrete(.05, '#b85a48'));        // the coral band
    for (var x = -24; x < 24; x += 3.2) R.box(x + 1.6, 8.0, 6.4, 3.0, .04, 4.4, 0, R.L.light(R.rand() < .5 ? '#ffd8a8' : '#ffb06a', R.rand() < .3 ? .04 : .1 + R.rand() * .16));
    for (x = -24; x <= 24.01; x += 3.2) R.member([x, 8.15, 6.3], [x, 8.15, 11], .12, .12, R.L.paint('#1e1e20', .02));
    for (x = -22; x < 22; x += 5.5) { R.box(x + 2.75, 8.1, .2, 5, .05, 4.4, 0, R.L.light(R.rand() < .4 ? '#ffd8a8' : '#ffb06a', .14 + R.rand() * .16));
      R.glow(x + 2.75, 11, .12, 3, 3, 0, '#ffc890', .1); }

    /* ---- the roof slab: coral top and edge, warm wood soffit, cantilevered over the plaza on tall slender columns ---- */
    var slab = K.rect(0, 5, 58, 30, 0);
    R.walls(slab, 12.4, 14.6, R.L.concrete(.02, '#e0705a'), 12.4);
    R.cap(slab, [], 14.6, R.L.concrete(.03, '#b86a58'));
    R.cap(slab, [], 12.4, R.L.mat('timber'), true);
    R.walls(K.offset(slab, .3), 12.25, 12.42, R.L.light('#ffe6c4', .9), 12.25);                  // a fine lit line under the edge
    var Lcol = R.L.paint('#2a2b30', .04);
    [[-26, 18, -26.5, 16.6], [-14, 18.5, -15.5, 18.5], [-2, 18.5, -1, 18.5], [12, 18.5, 12, 18.5], [24, 18, 26, 16.6], [-7, 18.5, -9, 18.5]].forEach(function (c) {
      R.member([c[0], c[1], 0], [c[2], c[3], 12.4], .55, .55, Lcol); });
    R.glow(0, 12, .15, 26, 9, 0, '#ffd2a0', .16);

    /* ---- the stage: black truss frame and a roof, lit ---- */
    var Lt = R.L.lattice('#202124', .1, .5), sx = -33, sy = 16;
    [[0, 0], [9, 0], [9, 7], [0, 7]].forEach(function (p) { R.member([sx + p[0], sy + p[1], 0], [sx + p[0], sy + p[1], 7], .5, .5, Lt); });
    [[[0, 0], [9, 0]], [[9, 0], [9, 7]], [[9, 7], [0, 7]], [[0, 7], [0, 0]]].forEach(function (e) {
      R.member([sx + e[0][0], sy + e[0][1], 7], [sx + e[1][0], sy + e[1][1], 7], .5, .5, Lt); });
    R.box(sx + 4.5, sy + 3.5, 0, 9, 7, 1.0, 0, R.L.paint('#1c1c1e', .02), R.L.deck('#3a3634', .02));
    R.box(sx + 4.5, sy + 3.5, 7.3, 9.4, 7.4, .2, 0, R.L.paint('#1c1c1e', .02), R.L.roof(.3, 0));
    [[sx + 1.5, sy + .2], [sx + 7.5, sy + .2]].forEach(function (p) { R.box(p[0], p[1], 6.6, .4, .4, .4, 0, R.L.light('#fff4e2', 2.2)); });
    R.glow(sx + 4.5, sy + 3.5, 1.1, 6, 5, 0, '#ffe8cc', .18);

    /* ---- the plaza: black and white wave paving, beds, trees, lamps, the portrait panels ---- */
    R.cap(K.rect(0, 22, 84, 30, 0), [], .05, R.L.deck('#2c2c2e', .03));
    for (var k = 0; k < 9; k++) { var pts = [], y0 = 9 + k * 3.2;
      for (var s = 0; s <= 40; s++) { var px = -20 + s * 1.2; pts.push([px, y0 + Math.sin(px * .32 + k * .4) * 1.0]); }
      R.ribbon(pts, 1.4, .08, R.L.deck('#f2f0ea', .3)); }
    R.paving(K.rect(-34, 22, 16, 30, 0), { color: '#a8a298', size: .6 });
    var bedL = K.rect(-28, 34, 26, 6, 0), bedR = K.rect(28, 34, 26, 6, 0);
    [bedL, bedR].forEach(function (b) { R.walls(b, 0, .6, R.L.concrete(.05, '#d8d4cc'), 0); R.cap(b, [], .55, R.L.deck('#6e4e3a', .02));
      var bb = K.obb(b); for (var i = 0; i < 9; i++) R.lathe(bb.cx - 11 + i * 2.7, bb.cy + (R.rand() - .5) * 3, [[.5, .55], [.8, .9], [.2, 1.4], [.05, 1.5]], 6, R.L.leaf(R.rand() < .4 ? '#a04e6a' : '#4e6a3a', .25)); });
    R.trees([[-36, 30], [-20, 34], [-8, 32], [8, 32], [20, 34], [38, 30]], 'tree', { h: 7, r: 2.8, color: '#4f6a3c' });
    R.trees([[44, 10], [-44, 12]], 'palm', { h: 10 });
    [[-14, 26], [2, 26], [16, 24]].forEach(function (p) { R.member([p[0], p[1], 0], [p[0], p[1], 5.5], .14, .14, R.L.paint('#202124', .02));
      R.box(p[0], p[1], 5.5, .8, .8, .3, 0, R.L.light('#ffe6c4', 1.8)); R.glow(p[0], p[1], .12, 7, 7, 0, '#ffdcb0', .1); });
    [[-36, 37], [-46, 34]].forEach(function (p) { R.member([p[0] - 1.2, p[1], 0], [p[0] - 1.2, p[1], 2], .2, .2, R.L.paint('#202124', .02));
      R.member([p[0] + 1.2, p[1], 0], [p[0] + 1.2, p[1], 2], .2, .2, R.L.paint('#202124', .02));
      R.box(p[0], p[1], 2, 3.4, .25, 4.2, 0, R.L.concrete(.02, '#e6e1d8')); R.box(p[0], p[1] + .14, 2.6, 2.6, .02, 3.1, 0, R.L.paint('#2a2a2c', .03)); });

    /* ---- streets and parking ---- */
    /* ---- the 76 affordable homes behind the commercial building (a four storey block, assumed), parking at the back ---- */
    var hs = K.rect(-2, -62, 66, 20, 0), hsT = 4 * 3.2;
    R.block(hs, uc ? 3 : 4, { storey: 3.2, albedo: '#e6ddd0', lit: .3, wash: .6, roof: uc ? 'none' : 'flat', parapet: uc ? 0 : 1, plant: uc ? 0 : .4, bay: 6.4, balconyColor: '#d8cbb8' });
    if (uc) R.frame(hs, 3 * 3.2, hsT, { storey: 3.2, cols: 7, lights: 3 });
    R.box(-2, -51.9, 0, 66, .3, 1.2, 0, R.L.paint(coral, .02));
    R.parkingLot(K.rect(-2, -100, 76, 30, 0), { lamp: 22, trees: 16 });
    R.trees([[-40, -40], [36, -40], [-40, -84], [36, -84]], 'tree', { h: 7, r: 3 });

    /* ---- building site ---- */
    if (uc) {
      R.mobileCrane(42, -80, PI * .5, { boom: 26, angle: 62, slew: 2.4 });
      R.hoarding([[-44, 38], [44, 38]], { open: true, h: 2.2, spacing: 12 });
      [[-42, 36], [42, 36], [42, -60]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 10, aim: Math.atan2(-30 - q[1], -q[0]), k: .1 }); });
      R.machine('loader', 30, -36, .3); R.machine('truck', -34, -36, PI);
    }
    R.site(K.rect(-2, -40, 90, 156, 0), { feather: 12, pad: false });
    return R.finish();
  }
});
