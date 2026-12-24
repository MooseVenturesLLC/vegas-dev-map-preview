/* Durango Resort Expansion, Phase 2 (id 2236), Tourism, Under Construction. Picture: _photos/2236/gallery-1.jpg (a site plan
   sheet titled for a north expansion of the property: the existing casino in the middle, the expansion on its north side
   toward the Beltway, car parks on the Durango Drive side; no rendering of the new building is published). */
VDMModels.define('2236', {
  name: 'Durango Resort Expansion - Phase 2',
  archetype: 'casino expansion',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  offset: [0, 145],
  note: 'Research (notes-F.md): the "$385 million" north expansion adds "275,000 additional square feet" (press, 6 January ' +
    '2026, construction then starting, about 18 months) "on its northern parking lot": 36 bowling lanes, a movie theater on ' +
    'the second level, restaurants, a food hall and about 400 more slot machines. Map data shows that lot between the ' +
    'casino and the Beltway, east of the hotel tower; the new wing is drawn there (about 140 x 120 m, two tall levels, ' +
    'about 22 m), joined to the casino along its north face. The resort that stands is drawn by the city layer, so clear ' +
    'is 0. No rendering is published: the resort\'s warm stone and bronze palette is assumed. Under construction (eleven ' +
    'months in): the east half closed in with scaffold and a hoist, the long-span west half (lanes and screens) in steel ' +
    'with part of the roof deck on, a tower crane and a crawler crane, hoarding, site lights, machines; solid outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c0', material: { stone: '#c9b796', glass: '#33302c', coat: .3, light: '#ffe0b8', podium: '#c2ae8c' } });
    var PI = Math.PI, uc = R.status === 'uc', H = 22, cy = 0, i;   // drawn round the wing's own centre line; offset stands it 145 m north of the map point (2026-12-23: from 160 to 145, onto the site plan of June 2025)
    var Lst = R.L.concrete(.05, '#cdbb9a'), Lbr = R.L.paint('#5a4a3a', .12, '#ffd8b0');
    // the new wing on the former north parking lot: X -33..107, Y -60..60 here, i.e. 100..220 north of the map point, against the casino's north face
    var east = K.rect(72, cy, 70, 120, 0), west = { x: 2, y: cy, w: 70, d: 120, rot: 0 }, all = K.rect(37, cy, 140, 120, 0);
    if (uc) {
      /* ---- east half: closed in, cladding going on, scaffold on the north face ---- */
      R.tower(east, H, { facade: 'podium', parapet: 1.2, plant: .25, color: '#ffd8a8', albedo: '#bba788', frontage: .15 });
      R.box(107.5, cy, 8, .8, 100, 2.4, 0, Lbr, Lbr);                                        // a bronze band laid on the east face
      R.scaffold([[107, cy + 60], [37, cy + 60]], 0, H + 1, { open: true, off: 1.4 });
      R.hoist(80, cy + 60, 0, H + 1, PI);
      /* ---- west half: the long-span steel over the lanes and the screens, part of the roof deck on ---- */
      R.shedFrame(west, H, { deck: .55, bay: 10, colBay: 15 });
      R.cap(K.rect(2, cy, 70, 120, 0), [], .14, R.L.concrete(.02, '#8a867e'));
      R.crane(10, cy + 10, { h: 48, jib: 55, rot: PI * .2 });
      // a crawler crane on the north side lifting the long-span trusses
      R.crawlerCrane(-5, cy + 78, -PI / 2.4, { boom: 52, angle: 62 });
      R.hoarding([[-45, cy + 70], [118, cy + 70], [118, cy - 64]], { open: true, h: 2.4, spacing: 14 });
      [[-40, cy + 66], [114, cy + 66], [114, cy - 58]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 14, aim: Math.atan2(cy - q[1], 37 - q[0]), k: .12 }); });
      R.machine('truck', 30, cy + 80, 2.9); R.machine('mixer', 90, cy + 76, PI * .9); R.machine('loader', 112, cy + 20, -1.2);
      for (i = 0; i < 8; i++) R.box(40 + (i % 4) * 10, cy + 80 + Math.floor(i / 4) * 4, 0, 9, 1.8, .9, 0, R.L.paint('#6e6052', .02), R.L.paint('#8c7a64', .02));
      R.site([[-36, -63], [120, -63], [120, 72], [-36, 72]], { feather: 14, padColor: '#7a6e5e', padAlpha: .35 });
    } else {
      /* ---- finished: warm stone and bronze, a lit glass entrance on the east, a timber soffit canopy ---- */
      var wing = R.fp(all, { h: H, kind: 'casino' });
      R.mass(wing, { facade: 'podium', frontage: .4, parapet: 1.4, plant: .5, color: '#ffd8a8', albedo: '#c2ae8c' });
      R.walls(K.offset(all, -.5), H - 3.2, H + 1.4, Lbr, H - 3.2);
      R.walls(K.rect(107.4, cy - 10, .8, 34, 0), 0, H - 3.4, R.facade('glass', { H: H - 3.4, lit: .95, albedo: '#3a3630', light: '#ffe2bc' }), 0);
      R.canopy(K.rect(114, cy - 10, 12, 40, 0), 6.5, 7.4, { color: '#ffe2c0', soffit: .9, pool: .3 });
      for (var j = 0; j < 6; j++) R.box(108, cy - 55 + j * 22, 0, 1.6, 3.2, H, 0, Lst, Lst);
      R.site([[-36, -63], [120, -63], [120, 72], [-36, 72]], { feather: 14, padAlpha: .3, padColor: '#8a8070' });
    }
    return R.finish();
  }
});
