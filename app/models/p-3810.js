/* TownePlace Suites Henderson (id 3810), Tourism, Under Construction. Picture: _photos/3810/hero.jpg is the brand's logo
   only (red letters on white); no picture of the building. Modelled as the brand's usual new-build: a four-storey
   extended-stay hotel slab. */
VDMModels.define('3810', {
  name: 'TownePlace Suites Henderson',
  archetype: 'mid-rise hotel',
  status: 'Under Construction',
  clear: 90,
  rot: 0,
  note: 'No picture of the building is published (only the brand logo), so this is the most likely thing for the brand: ' +
    'a four-storey extended-stay hotel slab in pale render with charcoal vertical accent panels, a taller entrance ' +
    'block with the brand name and a porte-cochere, a small pool on the garden side, parking round it. Assumed: about ' +
    '100 rooms in a slab 88 x 19 m, 15 m high, the entrance block 18 m; long side east-west, entrance to the south; ' +
    'the water park is not drawn. Under construction (opening due late 2026): the building is clad, scaffold and a ' +
    'hoist remain on the east end, the car park is still being paved; hoarding, site lights, machines and a solid outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#e8e4dc', podium: '#d4cec4', light: '#fff0dc' } });
    var PI = Math.PI, uc = R.status === 'uc', st = 3.2, top = 3.9 + 3 * st;
    var slab = K.rect(0, 0, 88, 19, 0);
    R.tower(slab, top, { facade: 'stone', lit: .4, crown: 0, parapet: 1.2, plant: .5, wash: .7, albedo: '#e6e2da', kind: 'hotel' });
    // charcoal vertical accent panels and grey bays on both long faces
    var Lch = R.L.concrete(.04, '#3a3c42'), Lgr = R.L.concrete(.06, '#a9a8a4');
    [-1, 1].forEach(function (sd) {
      [-38, -22, 22, 38].forEach(function (x) { R.box(x, sd * 9.85, 0, 3.2, .7, top + 1.6, 0, Lch, Lch); });
      [-30, 30].forEach(function (x) { R.box(x, sd * 9.75, top - .2, 9, .9, 1.6, 0, Lgr, Lgr); R.box(x - 4.7, sd * 9.75, 3.9, .5, .9, top - 3.9, 0, Lgr, Lgr); R.box(x + 4.7, sd * 9.75, 3.9, .5, .9, top - 3.9, 0, Lgr, Lgr); });
    });
    // the entrance block in the middle of the south face: taller, glazed lobby, the brand name, a wood-look panel
    var eb = K.rect(0, -3, 20, 24, 0);
    R.tower(eb, 18, { facade: 'stone', lit: .35, crown: 0, parapet: 1.0, plant: .3, wash: .9, albedo: '#d8d4cc', kind: 'hotel' });
    R.box(-6, -15.2, 0, 7, .5, 18.6, 0, R.L.concrete(.08, '#8a5c3c'), R.L.concrete(.08, '#8a5c3c'));
    var Llob = R.facade('glass', { H: 4.5, lit: .95, albedo: '#2e3a46', coat: .2, light: '#ffe4c0' });
    R.box(3, -15.1, 0, 12, .3, 4.4, 0, Llob, Llob);
    R.sign(3, -15.5, 14.6, 12, 2.2, 0, { name: 'TOWNEPLACE SUITES', k: 1.4, color: '#ff3a3a' });
    // porte-cochere over the drop-off
    R.canopy(K.rect(3, -22, 16, 11, 0), 5.0, 5.8, { color: '#d8d4cc', soffit: .8 });
    R.drive([[-40, -30], [-12, -22], [18, -22], [44, -30]], 7, .1);

    /* ---- the garden side: a small pool and patio, the car parks round the building ---- */
    var pool = K.rect(10, 20, 14, 6, 0);
    R.paving(K.rect(10, 20, 26, 14, 0), { size: 1 });
    R.pool(pool, .1, { halo: .12 }); R.loungers(pool, .1, { spacing: 2.6 });
    R.walls(K.rect(10, 20, 28, 16, 0), 0, 1.6, R.L.paint('#2c2e33', .02), 0);
    R.trees([[-6, 22], [26, 22]], 'palm', { h: 9 });
    R.parkingLot(K.rect(0, -42, 110, 24, 0), { lamp: 28, trees: 22 });
    R.parkingLot(K.rect(-40, 22, 40, 22, 0), { lamp: 28 });
    if (!uc) R.parkingLot(K.rect(45, 22, 30, 22, 0), { lamp: 28 });
    else R.pad(K.rect(45, 22, 30, 22, 0), { color: '#8a8272', feather: 3 });
    R.treeRow([[-60, -56], [60, -56]], 12, 'tree', { h: 6 });

    /* ---- construction ---- */
    var site = K.rect(0, -10, 130, 100, 0);
    if (uc) {
      R.scaffold([[30, -10.5], [44.6, -10.5], [44.6, 10.5], [30, 10.5]], 0, top + 1.6, { open: true, off: 1.2 });
      R.hoist(44.6, 0, 0, top, PI / 2);
      R.hoarding([[-65, -59], [65, -59]], { open: true, h: 2.2, spacing: 12 });
      R.floodlight(60, -55, { h: 13, aim: 2.4 }); R.floodlight(62, 38, { h: 13, aim: -2.4 }); R.floodlight(-62, 38, { h: 13, aim: -.6 });
      R.machine('roller', 44, 26, 0); R.machine('truck', 52, 14, PI / 2); R.machine('loader', 36, 32, 2.2);
    }
    R.site(site, { feather: 20, padColor: uc ? '#25231f' : '#1e1f22' });
    return R.finish();
  }
});
