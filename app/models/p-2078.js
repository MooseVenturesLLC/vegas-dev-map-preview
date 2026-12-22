/* Station Casinos Town Center (id 2078), Tourism, Planned. Picture: _photos/2078/hero.jpg (the company's red script name only).
   Research (notes-I.md): no design is published; the company holds "A 58-acre parcel at the intersection of Flamingo Road
   and Town Center Drive in Summerlin" that is "designated for a hotel-casino". Its newest resort, Durango (opened 2023),
   has "209 rooms in a 15-story tower" (216 ft) and an 83,178 sq ft casino on about 50 acres: that is the template here. */
VDMModels.define('2078', {
  name: 'Station Casinos Town Center',
  archetype: 'resort (hotel tower, casino, garage, pool deck)',
  status: 'Planned',
  clear: 150,
  rot: 0,
  offset: [-190, 215],
  note: 'No design is published. The map point is the south-east corner of the company\'s 58-acre parcel (Flamingo Road ' +
    'on the south, Town Center Drive on the east), so the resort is drawn on the parcel to the north-west of the point, ' +
    'facing Town Center Drive. Modelled on the company\'s newest resort, Durango (a 15-storey, 216 ft tower; an ' +
    '83,178 sq ft casino): a slim tower about 76 x 22 m, 66 m high, in bronze glass between sandstone end walls, on a ' +
    'casino about 200 x 115 m, 15 m high, in sandstone and bronze glass with a deep flat porte-cochere facing east, a pool ' +
    'deck to the south, a garage of six decks to the north, surface parking and palms; a pylon with the company name as ' +
    'the picture shows it at the corner. All sizes and the layout are assumed. Planned: dashed outline round the parcel.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffd9a8', material: { stone: '#c8a47a', glass: '#3a332c', coat: .55, light: '#ffe4c0', podium: '#bf9e78' } });
    var PI = Math.PI, ox = 0, oy = 0;      // the resort's centre; the definition's offset stands it on the parcel
    var Lsand = R.facade('stone', { H: 15, lit: 'blank', albedo: '#c4a074', wash: .8, fb: 0 });
    var Lbz = R.facade('glass', { H: 15, lit: .45, albedo: '#5e4c3c', coat: .6, light: '#ffe2bc' });

    /* ---- the casino: sandstone with long bands of bronze glass, a deep parapet ---- */
    var cas = K.rect(ox, oy, 200, 115, 0);
    R.walls(cas, 0, 6.5, Lbz, 0);
    R.walls(cas, 6.5, 15, Lsand, 6.5);
    R.walls(K.offset(cas, -.15), 6.2, 6.9, R.L.concrete(.05, '#6e5a46'), 6.2);
    var cin = K.offset(cas, .5);
    R.band(cas, cin, 16.2, 16.2, R.L.concrete(.02, '#a88a66')); R.walls(cas, 15, 16.2, Lsand, 6.5);
    R.walls(cin.slice().reverse(), 15, 16.2, R.facade('plain', { H: 1.2, albedo: '#6c5a48' }), 15);
    R.cap(cin, [], 15, R.L.roof(.55)); R.plant(cin, [], 15, { density: .55, skylights: 6 });
    // stepped sandstone masses breaking the long walls
    [[ox - 60, oy - 58.5, 30], [ox + 40, oy - 58.5, 24], [ox - 101, oy + 20, 28]].forEach(function (q, k) {
      R.box(q[0], q[1], 0, k === 2 ? 3 : q[2], k === 2 ? q[2] : 3, 19, 0, R.facade('stone', { H: 19, lit: 'blank', albedo: '#b8946a', wash: .9 }), R.L.roof(.4)); });

    /* ---- the tower: bronze glass long faces between sandstone end walls ---- */
    var tx = ox - 20, ty = oy + 30, top = 66;
    R.tower(K.rect(tx, ty, 76, 22, 0), top, { facade: 'glass', base: 15, lit: .32, crown: 0, parapet: 1.4, plant: .5, coat: .6, albedo: '#5e4c3c', light: '#ffe2bc' });
    [-1, 1].forEach(function (sd) { R.box(tx + sd * 39.2, ty, 15, 3.4, 24, top - 15 + 3, 0, R.facade('stone', { H: top - 12, lit: 'blank', albedo: '#c8a47a', wash: 1.0 }), R.L.roof(.4)); });
    R.box(tx, ty, top + 1.4, 30, 14, 4, 0, R.facade('plain', { H: 4, albedo: '#8a7a66' }), R.L.roof(.4));
    R.sign(tx + 18, ty - 11.6, top - 6, 20, 3.2, 0, { name: 'STATION CASINOS', color: '#e8281e', style: 'letters' });

    /* ---- the porte-cochere facing Town Center Drive: a deep flat canopy with a lit soffit ---- */
    var pcx = ox + 112, pcy = oy - 10;
    R.box(pcx, pcy, 8.2, 26, 56, 1.4, 0, R.L.concrete(.08, '#5a4636'), R.L.roof(.4));
    R.cap(K.rect(pcx, pcy, 26, 56, 0), [], 8.18, R.L.light('#ffcf98', .7), true);
    R.walls(K.rect(pcx, pcy, 26.2, 56.2, 0), 8.2, 8.6, R.L.light('#ffe2c0', 1.1), 8.2);
    [[-10, -24], [-10, 24], [10, -24], [10, 24], [10, 0]].forEach(function (q) { R.box(pcx + q[0], pcy + q[1], 0, 1.4, 1.4, 8.2, 0, R.L.concrete(.08, '#b89670'), R.L.concrete(.08, '#b89670')); });
    R.glow(pcx, pcy, .3, 20, 32, 0, '#ffcf96', .3);
    R.cap(K.rect(pcx + 4, pcy, 36, 70, 0), [], .11, R.L.concrete(.03, '#a08c74'));
    R.trees([[pcx + 24, pcy - 34], [pcx + 24, pcy - 20], [pcx + 24, pcy + 20], [pcx + 24, pcy + 34], [pcx - 12, pcy - 36], [pcx - 12, pcy + 36]], 'palm', { h: 14 });

    /* ---- the pool deck to the south ---- */
    var pd = K.rect(ox - 30, oy - 82, 110, 46, 0);
    R.cap(pd, [], .12, R.L.concrete(.03, '#c4b49a'));
    var p1 = K.rect(ox - 40, oy - 82, 46, 14, 0);
    R.pool(p1, .15, { halo: .1 }); R.loungers(p1, .15, { spacing: 2.6 });
    R.pool(K.circle(ox + 4, oy - 86, 7, 18), .15); R.cabanas(ox - 78, oy - 100, 0, 8, .15, { color: '#efe2cc' });
    R.treeRow([[ox - 84, oy - 62], [ox + 24, oy - 62]], 10, 'palm', { h: 11 }); R.treeRow([[ox - 84, oy - 104], [ox + 24, oy - 104]], 12, 'palm', { h: 10 });

    /* ---- the garage to the north ---- */
    var gar = R.fp(K.rect(ox + 40, oy + 112, 120, 64, 0), { h: 18.6, kind: 'parking' });
    R.parking(gar, {});

    /* ---- surface parking, planting, the pylon at the corner ---- */
    R.parkingLot(K.rect(ox + 160, oy - 100, 70, 120, 0), { lamp: 32, trees: 20 });
    R.parkingLot(K.rect(ox - 140, oy - 45, 60, 100, 0), { lamp: 32, trees: 20 });
    R.parkingLot(K.rect(ox + 160, oy + 80, 70, 120, 0), { lamp: 32, trees: 20 });
    R.pylon(202, -173, PI / 2 - .2, { h: 26, w: 10, name: 'STATION CASINOS', color: '#ff4a3a' });
    R.treeRow([[208, -155], [238, 225]], 16, 'palm', { h: 11 });
    R.site(K.orient([[212, -197], [-10, -173], [-230, -103], [-280, -15], [-110, 85], [-10, 115], [90, 255], [242, 255]], true), { feather: 20, padColor: '#4e463c' });
    return R.finish();
  }
});
