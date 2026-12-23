/* Suncoast Hotel and Casino Renovations (id 2001), Tourism, Under Construction. Picture: _photos/2001/gallery-1.jpg (an
   interior rendering of the new lobby desk: pale stone floors, a patterned wall in red and cream behind a dark desk, lit
   ceiling coves, slot machines beyond). The work is inside a building that already stands. */
VDMModels.define('2001', {
  name: 'Suncoast Hotel & Casino Renovations',
  archetype: 'renovation (interior)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'A renovation inside the existing resort (sportsbook, bingo room, high-limit areas; the picture shows the new lobby ' +
    'desk), so no new building is drawn: the map\'s own building stays. The model is the light touch of interior work ' +
    'seen from outside: a contractor compound beside the building (two lit site offices, skips, stacked materials, a ' +
    'loader, hoarding with lamps, two site lights) and the property outline. Placed from the map data: the ' +
    'resort building covers the map point, so the compound stands in the east car park beside its east wall (assumed ' +
    'position); the outline follows the inner edge of Alta Drive and Rampart Boulevard and the edge of the golf course round the casino, the ' +
    'hotel, the garage and the car parks, read from our map, not surveyed. Research (notes-I.md) found no outside works reported for this renovation. Planned status would show the outline only.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: 'stucco' });
    var PI = Math.PI, uc = R.status === 'uc', i;
    var cx = 120, cy = 12;
    if (uc) {
      var yard = K.rect(cx, cy, 46, 26, 0);
      R.pad(yard, { color: '#8a8478', feather: 6 });
      R.hoarding(yard, { h: 2.4, spacing: 9 });
      var Loff = R.facade('glass', { H: 2.9, lit: .9, albedo: '#6a6e74', light: '#fff0dc' }), Lr = R.L.concrete(.02, '#8a8882');
      R.box(cx - 14, cy + 7, 0, 12, 3, 2.9, 0, Loff, Lr); R.box(cx - 14, cy + 7, 2.9, 12, 3, 2.9, 0, Loff, Lr);
      R.box(cx + 1, cy + 8, 0, 12, 3, 2.9, 0, Loff, Lr);
      [['#3a6aa8', 13, -6], ['#3a6aa8', 18, -6], ['#7a7a74', 15, 4]].forEach(function (q) { R.box(cx + q[1], cy + q[2], 0, 5.5, 2.4, 1.8, 0, R.L.paint(q[0], .06), R.L.paint('#2a2a2a', .02)); });
      for (i = 0; i < 5; i++) R.box(cx - 8 + i * 3.4, cy - 7, 0, 2.6, 2.6, 1.1 + (i % 2) * .5, 0, R.L.paint('#b89a6a', .05), R.L.paint('#c8aa7a', .05));
      R.machine('loader', cx + 2, cy - 2, .3);
      R.floodlight(cx - 24, cy - 14, { h: 9, aim: .5, k: .12 }); R.floodlight(cx + 24, cy + 14, { h: 9, aim: PI + .5, k: .12 });
      // a covered walkway of scaffold at the service door the crews use
      R.scaffold([[cx - 25, cy - 4], [cx - 35, cy - 4]], 0, 3.2, { open: true, off: 1.5 });
      R.scaffold([[cx - 35, cy + 4], [cx - 25, cy + 4]], 0, 3.2, { open: true, off: 1.5 });
      R.glowLine([[cx - 25, cy], [cx - 35, cy]], 4, .2, '#ffe6c8', .14);
    }
    /* the resort's own land: north of Alta Drive, west of Rampart Boulevard, south of the golf course, as our own map draws the roads
       (open map data, read from our page on 2026-12-23). Not surveyed, not a property line. */
    var LAND = [[-529, 105], [326, 105], [326, 23], [324, -51], [316, -71], [307, -91], [295, -119], [279, -157], [262, -188], [247, -204], [238, -208], [220, -192], [178, -166], [131, -150], [83, -144], [15, -147], [-53, -153], [-114, -156], [-172, -153], [-229, -139], [-287, -112], [-325, -87], [-365, -44], [-422, 22], [-477, 68], [-529, 96]];
    /* a point every 10 m: the kit draws each side of an outline as one straight strip, and a long one sinks into the land between its
       ends */
    var ring = []; LAND.forEach(function (a, i) { var b = LAND[(i + 1) % LAND.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10)); for (var t = 0; t < n; t++) ring.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]); });
    R.site(K.orient(ring, true), { pad: false, halo: .06 });
    return R.finish();
  }
});
