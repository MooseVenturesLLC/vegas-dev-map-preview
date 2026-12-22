/* Station Casinos Skye Canyon (id 2076), Tourism, Planned. Picture: _photos/2076/hero.jpg (the company's red script name only).
   Research (notes-I.md): no design is published; the company owns "a 48-acre plot within Skye Canyon in the far northwest
   end of the valley" beside U.S. 95 at Kyle Canyon Road, and its executives indicated it would be smaller than Durango. */
VDMModels.define('2076', {
  name: 'Station Casinos Skye Canyon',
  archetype: 'casino (neighbourhood casino with garage)',
  status: 'Planned',
  clear: 80,
  rot: 70,
  offset: [-24, 51],
  note: 'No design is published. The map point stands in the company\'s parcel between the frontage road of U.S. 95 (to ' +
    'the north-east) and the curving street to the south. Drawn as a neighbourhood casino in the style of the company\'s ' +
    'newest resort, Durango, but smaller as reported and without a hotel tower: a casino about 160 x 95 m, 15 m high, in ' +
    'sandstone with bronze glass bands, its long front and deep flat porte-cochere facing the highway (the model is turned ' +
    '70 degrees so its front lies parallel to the frontage road), a garage of five decks behind, surface parking with palms and a pylon with the ' +
    'company name as the picture shows it by the highway. All sizes and the layout are assumed. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffd9a8', material: { stone: '#c8a47a', glass: '#3a332c', coat: .55, light: '#ffe4c0', podium: '#bf9e78' } });
    var PI = Math.PI, OX = 0, OY = 0;   // the layout sits north-west of the point, where the parcel widens
    /* local frame: +x faces the highway (north-east once turned), the building's long side runs along y */
    var Lsand = R.facade('stone', { H: 15, lit: 'blank', albedo: '#c4a074', wash: .8, fb: 0 });
    var Lbz = R.facade('glass', { H: 15, lit: .45, albedo: '#5e4c3c', coat: .6, light: '#ffe2bc' });
    var cas = K.rect(-20 + OX, 0 + OY, 95, 160, 0);
    R.walls(cas, 0, 6.5, Lbz, 0);
    R.walls(cas, 6.5, 15, Lsand, 6.5);
    R.walls(K.offset(cas, -.15), 6.2, 6.9, R.L.concrete(.05, '#6e5a46'), 6.2);
    var cin = K.offset(cas, .5);
    R.band(cas, cin, 16.2, 16.2, R.L.concrete(.02, '#a88a66')); R.walls(cas, 15, 16.2, Lsand, 6.5);
    R.walls(cin.slice().reverse(), 15, 16.2, R.facade('plain', { H: 1.2, albedo: '#6c5a48' }), 15);
    R.cap(cin, [], 15, R.L.roof(.55)); R.plant(cin, [], 15, { density: .55, skylights: 5 });
    // the entry: a taller sandstone block with a bronze glass lantern, and the deep flat porte-cochere
    R.box(26 + OX, 10 + OY, 0, 4, 46, 22, 0, R.facade('stone', { H: 22, lit: 'blank', albedo: '#b8946a', wash: 1.0 }), R.L.roof(.4));
    R.box(18 + OX, 10 + OY, 14, 14, 30, 10, 0, R.facade('glass', { H: 10, lit: .6, albedo: '#5e4c3c', coat: .6, light: '#ffe2bc' }), R.L.roof(.4));
    R.sign(28.1 + OX, 10 + OY, 16.5, 30, 3, PI / 2, { name: 'STATION CASINOS', color: '#e8281e', style: 'letters' });
    R.box(44 + OX, 10 + OY, 8, 30, 50, 1.4, 0, R.L.concrete(.08, '#5a4636'), R.L.roof(.4));
    R.cap(K.rect(44 + OX, 10 + OY, 30, 50, 0), [], 7.98, R.L.light('#ffcf98', .7), true);
    R.walls(K.rect(44 + OX, 10 + OY, 30.2, 50.2, 0), 8, 8.4, R.L.light('#ffe2c0', 1.1), 8);
    [[-10, -22], [-10, 22], [12, -22], [12, 22]].forEach(function (q) { R.box(44 + q[0] + OX, 10 + OY + q[1], 0, 1.4, 1.4, 8, 0, R.L.concrete(.08, '#b89670'), R.L.concrete(.08, '#b89670')); });
    R.glow(44 + OX, 10 + OY, .3, 22, 30, 0, '#ffcf96', .3);
    R.cap(K.rect(48 + OX, 10 + OY, 38, 64, 0), [], .11, R.L.concrete(.03, '#a08c74'));
    R.trees([[64, -26], [64, -12], [64, 32], [64, 46], [30, -30], [30, 50], [30, -60], [30, 70]].map(function (q) { return [q[0] + OX, q[1] + OY]; }), 'palm', { h: 13 });
    // stepped sandstone masses along the long front
    [[-35, -40], [-35, 60]].forEach(function (q) { R.box(q[0] + 62.5 + OX, q[1] + OY, 0, 3, 26, 19, 0, R.facade('stone', { H: 19, lit: 'blank', albedo: '#b8946a', wash: .9 }), R.L.roof(.4)); });
    // the garage behind (south-west), surface parking in front, the pylon by the highway
    var gar = R.fp(K.rect(-110 + OX, 0 + OY, 60, 130, 0), { h: 15.5, kind: 'parking' });
    R.parking(gar, {});
    R.parkingLot(K.rect(70 + OX, -80 + OY, 70, 80, 0), { lamp: 30, trees: 18 });
    R.parkingLot(K.rect(70 + OX, 100 + OY, 70, 80, 0), { lamp: 30, trees: 18 });
    R.parkingLot(K.rect(-20 + OX, -120 + OY, 120, 60, 0), { lamp: 30, trees: 18 });
    R.pylon(110 + OX, 40 + OY, PI / 2, { h: 26, w: 10, name: 'STATION CASINOS', color: '#ff4a3a' });
    R.treeRow([[112 + OX, -40 + OY], [112 + OX, 160 + OY]], 16, 'palm', { h: 10 });
    R.site(K.rect(-10 + OX, 10 + OY, 260, 300, 0), { feather: 20, padColor: '#4e463c' });
    return R.finish();
  }
});
