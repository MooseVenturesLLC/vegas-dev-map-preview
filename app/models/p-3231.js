/* Recreational Hockey Facility (id 3231), Non-Tourism, Planned. Picture: _photos/3231/hero.jpg (the city seal only; no design
   has been published). */
VDMModels.define('3231', {
  name: 'Recreational Hockey Facility',
  archetype: 'sports hall (indoor rinks)',
  status: 'Planned',
  clear: 95,
  rot: 0,
  note: 'No design is published. Research (notes-I.md): the city is "accepting proposals for the development of an ice ' +
    'hockey facility on approximately five acres of city-owned land", at "10257 W. Deer Springs Way, adjacent to the ' +
    'Clark County-215"; reports describe a two-sheet (two-rink) arena; a first proposal was received but no design is ' +
    'public. So this is the honest, typical model: one hall for two NHL-size sheets side by side, about 66 x 96 m, metal ' +
    'panel walls 12 m high with a blue band, a shallow curved roof to about 17 m, a two-storey glass lobby with a canopy ' +
    'on the east front, a service yard with the chillers, parking on the rest of a five-acre lot, in the empty block the ' +
    'map point stands in (north of the Beltway, west of Hualapai Way). All sizes assumed. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: { stone: '#c8ccd2', glass: '#2c3c4c', coat: .35, light: '#eef2ff' } });
    var PI = Math.PI, W = 66, L = 96, H = 12, cx = -18, cy = 0;
    var hall = K.rect(cx, cy, W, L, 0);
    R.walls(hall, 0, H, R.L.shed(H, '#c2c7cd', .2, '#e6eeff'), 0);
    R.walls(K.offset(hall, -.08), H - 3.2, H - 2.2, R.L.paint('#2a5aa0', .05), H - 3.2);         // the blue band
    R.walls(K.offset(hall, -.1), 0, .9, R.L.concrete(.04, '#8e8e8a'), 0);
    // the shallow curved roof, spanning east to west, with a dark edge
    R.barrel(cx, cy, L + 1.2, W + 1.2, PI / 2, H, 5, R.L.shell('#b8bec6', .3, 2.4), 14);
    R.walls(K.offset(hall, -.6), H - .3, H + .1, R.L.concrete(.05, '#6a6e74'), H - .3);
    // roof plant on the curve
    for (var i = 0; i < 4; i++) R.box(cx - 8 + (i % 2) * 16, cy - 30 + i * 20, H + 4.6, 4.5, 3, 1.6, 0, R.L.plant(0), R.L.plant(0));
    // the lobby on the east front
    var lob = K.rect(cx + W / 2 + 7, 8, 14, 40, 0);
    R.tower(lob, 9.5, { facade: 'glass', lit: .75, crown: 0, parapet: .8, plant: .4, coat: .3, albedo: '#2c3c4c', light: '#f2f4ff' });
    R.walls(K.offset(lob, -.15), 9.4, 10.3, R.L.paint('#2a5aa0', .05), 9.4);
    R.canopy(K.rect(cx + W / 2 + 18, 8, 8, 18, 0), 4.2, 5, { color: '#dfe8ff', soffit: .9 });
    // service yard on the west: the ice resurfacer room, chillers
    R.box(cx - W / 2 - 6, -24, 0, 12, 20, 6, 0, R.facade('plain', { H: 6, albedo: '#9a9ea4' }), R.L.roof(.3));
    for (i = 0; i < 3; i++) R.box(cx - W / 2 - 6, 2 + i * 6, 0, 8, 4, 2.6, 0, R.L.plant(1), R.L.plant(1));
    // parking, planting, streets
    R.parkingLot(K.rect(48, -30, 50, 80, 0), { lamp: 26, trees: 18 });
    R.parkingLot(K.rect(10, -66, 120, 22, 0), { lamp: 26, trees: 18 });
    R.drive([[cx + W / 2 + 22, -10], [cx + W / 2 + 22, 30]], 8, .1);
    R.trees([[cx + W / 2 + 4, -18], [cx + W / 2 + 4, 34], [-60, 54], [20, 54], [-40, -56]], 'tree', { h: 6, color: '#55643a' });
    R.site(K.rect(10, -8, 146, 140, 0), { feather: 18 });
    return R.finish();
  }
});
