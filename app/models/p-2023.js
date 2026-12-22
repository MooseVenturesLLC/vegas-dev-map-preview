/* Kimberly Skilled Nursing Facility (id 2023), Non-Tourism, Planned. Picture: _photos/2023/hero.jpg (the site plan: one
   large single-storey building, three long wings joined in one block, two narrow light courts in each end wing, an
   activity and therapy courtyard in the middle, the main entry with a drop-off at the centre of the south side, loading
   and a generator at the north side, a memory care courtyard at the north-east corner, parking rows along the south, west
   and east sides, a drive all round; Greyhound Avenue on the west, Kimberly Avenue on the east, Cherry Street to the
   south, Broadbent Boulevard crossing the south-east corner). */
VDMModels.define('2023', {
  name: 'Kimberly Skilled Nursing Facility',
  archetype: 'single-storey care facility',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'Traced from the site plan, turned to the real lot (the plan\'s left is Greyhound Lane to the south, its right Kimberly ' +
    'Avenue to the north, its bottom Cherry Street and Broadbent Boulevard to the east; the plan has no north arrow, the ' +
    'street names fix it): the building about 107 x 52 m (the record says 140 beds, single storey), ' +
    'its outline with the recessed loading bay on the north and the projecting main entry on the south, two light courts ' +
    'in each end wing and the central activity and therapy courtyard; parking rows south, west and east, the drive round ' +
    'it, the memory care courtyard at the north-east corner. Scale from the plan (property line about 151 m across). ' +
    'Assumed: 5.4 m to the roof with a 1.2 m parapet, warm stucco with windows, rooftop units, a drop-off canopy at the ' +
    'entry. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8cc', material: 'stucco' });
    var PI = Math.PI, i, sc = .164;
    // the plan is drawn with west at the top: its right runs north (to Kimberly Avenue), its bottom east (to Cherry Street); the
    // lot lies about 145 m south and 25 m east of the map point, between Greyhound Lane and Kimberly Avenue
    function P(px, py) { return [(py - 440) * sc + 25, (px - 580) * sc - 145]; }
    function ringPx(list) { return K.orient(list.map(function (q) { return P(q[0], q[1]); }), true); }
    function holePx(x0, y0, x1, y1) { return K.orient([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], false); }

    /* ---- the building ---- */
    var outer = ringPx([[255, 282], [432, 282], [432, 312], [688, 312], [688, 282], [905, 282], [905, 600], [655, 600], [655, 616], [505, 616], [505, 600], [255, 600]]);
    var holes = [holePx(268, 374, 420, 396), holePx(268, 492, 420, 514), holePx(700, 374, 860, 396), holePx(700, 492, 860, 514), holePx(488, 414, 652, 462)];
    var fp = R.fp(outer, { h: 5.4, kind: 'hotel', holes: holes });
    R.mass(fp, { facade: 'stone', lit: .22, crown: 0, parapet: 1.2, plant: .55, albedo: '#dccbb0', wash: .9 });
    // a raised entry block with a taller glazed front, the drop-off canopy before it
    var e0 = P(530, 616), e1 = P(630, 600);
    R.tower(K.rect((e0[0] + e1[0]) / 2 - 2, (e0[1] + e1[1]) / 2, 8, 16, 0), 8.2, { facade: 'glass', lit: .9, crown: 0, parapet: .6, plant: 0, albedo: '#3a3c40', light: '#ffe6c8' });
    R.canopy(K.rect(e0[0] + 8, (e0[1] + e1[1]) / 2, 9, 20, 0), 4.2, 4.9, { color: '#ffe2bc', pool: .3, fascia: .35, soffit: .6 });
    // the courtyards: lawn, trees, paths
    holes.forEach(function (h, k) { var r = K.orient(h, true); R.lawn(K.offset(r, .3), [], .12, '#3f5a36');
      var b = K.obb(r); if (k === 4) { R.trees([[b.cx, b.cy - 8], [b.cx, b.cy + 8]], 'tree', { h: 5 }); R.deck(K.rect(b.cx, b.cy, 3, 10, 0), [], .16, .02, '#a89a84'); }
      else R.trees([[b.cx, b.cy - 7], [b.cx, b.cy + 7]], 'tree', { h: 3.8, r: 1.4 }); });

    /* ---- the site: drive all round, parking rows, loading, memory care court, the streets ---- */
    var drive = ringPx([[175, 218], [985, 218], [985, 660], [175, 660]]);
    R.cap(drive, [K.orient(K.offset(outer, -2.5), false)], .07, R.L.road(0, 4, 0));
    R.parkingLot(K.rect(P(580, 642)[0], P(580, 642)[1], 8, 112, 0), { lamp: 28 });
    R.parkingLot(K.rect(P(200, 440)[0], P(200, 440)[1], 44, 9, 0), { lamp: 24 });
    R.parkingLot(K.rect(P(960, 440)[0], P(960, 440)[1], 36, 9, 0), { lamp: 24 });
    var ld = P(560, 300); R.cap(K.rect(ld[0] - 4, ld[1], 10, 22, 0), [], .1, R.L.concrete(.02, '#5c5850'));
    R.box(ld[0] - 5, ld[1] - 6, .1, 12, 2.5, 2.6, PI / 2, R.L.paint('#d4d4d0', .04), R.L.paint('#cfcfca', .02));   // a delivery truck at the dock
    var gn = P(440, 238); R.box(gn[0], gn[1], 0, 8, 3.4, 2.6, PI / 2, R.L.concrete(.08, '#b8b2a6'));
    var mc = P(880, 315); R.lawn(K.rect(mc[0], mc[1], 8, 9, 0), [], .12, '#44603a');
    R.hedge([[mc[0] - 4.5, mc[1] - 5], [mc[0] - 4.5, mc[1] + 5]], 0, .4, 1.8);
    R.trees([[mc[0], mc[1]]], 'tree', { h: 4.5 });
    // landscape strips and trees along the property line
    R.treeRow([P(180, 700), P(990, 700)], 14, 'tree', { h: 6, color: '#56603c' });
    R.treeRow([P(140, 230), P(140, 680)], 15, 'tree', { h: 6, color: '#56603c' });
    R.site(ringPx([[108, 185], [1030, 185], [1030, 700], [108, 700]]), { feather: 14 });
    return R.finish();
  }
});
