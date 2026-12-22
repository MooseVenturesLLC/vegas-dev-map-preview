/* Nuance Las Vegas Hotel & Spa at Allegiant Stadium (id 1778), Tourism, Planned. Pictures: _photos/1778/hero.jpg (the
   tower over the warehouse district by day), _photos/1778/gallery-1.jpg (an aerial locating the site south-west of the
   stadium, on Polaris Avenue). */
VDMModels.define('1778', {
  name: 'Nuance Las Vegas Hotel & Spa at Allegiant Stadium',
  archetype: 'hotel tower on a podium',
  status: 'Planned',
  clear: 70,
  rot: 0,
  note: 'The rendering shows a compact hotel tower: a full-height bay of pale blue glass in the middle of the main face, ' +
    'flanked by charcoal panels with punched windows that carry the name at the top, pale glass on the corners and the ' +
    'sides, a glass crown over the middle, on a white two-storey base with a white canopy over the drop-off, and a lower ' +
    'white wing with long window bands beside it. Assumed: 19 floors from the record, about 72 m; tower 56 x 24 m, ' +
    'wing 34 x 26 m and 22 m, base 10 m; the main face turned east to Polaris Avenue, the wing to the south. A rooftop ' +
    'bar (from the record) is the lit glass room on the roof.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff2e4', material: { stone: '#4a4c52', glass: '#7ea4c4', coat: .35, light: '#fff0de', podium: '#e8e6e2' },
      street: [[39, -150], [39, 150]] });
    var PI = Math.PI, base = 10, top = 72;

    /* ---- the white base and the drop-off ---- */
    R.tower(K.rect(4, -8, 46, 84, 0), base, { facade: 'podium', frontage: .8, plant: .2, parapet: .8, color: '#fff0de', albedo: '#eceae6' });
    R.walls(K.offset(K.rect(4, -8, 46, 84, 0), -.3), base - 2.2, base + .8, R.L.concrete(.04, '#f2f0ec'), base - 2.2);
    R.canopy(K.rect(30, 22, 14, 28, 0), 5.2, 6.4, { color: '#ffffff', soffit: .9 });
    R.drive([[39, 40], [30, 30], [30, 12], [39, 4]], 8, .1);

    /* ---- the tower: charcoal punched panels, the blue glass bay, glass corners, the crown ---- */
    R.tower(K.rect(0, 0, 24, 50, 0), top, { base: base, facade: 'stone', style: 2, lit: .36, crown: 0, parapet: 1.2, albedo: '#46484e', wash: .7, plant: 0, roof: 'none' });
    R.tower(K.rect(.4, 0, 26, 19, 0), top + 3.5, { base: base, facade: 'glass', lit: .5, crown: 3, parapet: 1.6, albedo: '#7aa2c2', coat: .12, plant: 0, fb: 0 });
    [-1, 1].forEach(function (s) { R.tower(K.rect(0, s * 26, 25, 6, 0), top, { base: base, facade: 'glass', lit: .4, crown: 2, parapet: 1.2, albedo: '#8cb0cc', coat: .35, plant: 0, roof: 'none', fb: 0 }); });
    R.cap(K.rect(0, 0, 25, 57, 0), [], top + 1.2, R.L.roof(.3));
    R.walls(K.rect(0, 0, 25, 57, 0), top + 1.2, top + 2.6, R.L.light('#f4f8ff', .5), top + 1.2);     // the glass rail of the roof deck
    R.walls(K.rect(-2, -14, 14, 16, 0), top + 1.2, top + 5.4, R.facade('glass', { H: 4.2, lit: .95, light: '#ffe2c0', albedo: '#2e3640' }), top + 1.2);   // the rooftop bar
    R.cap(K.rect(-2, -14, 15, 17, 0), [], top + 5.4, R.L.concrete(.1, '#d8d6d2'));
    R.glow(-2, -14, top + 1.4, 16, 16, 0, '#ffd6a0', .16);
    [-1, 1].forEach(function (s) { R.sign(12.4, s * 17.5, top - 5.5, 11, 2.2, PI / 2, { name: 'NUANCE', k: 1.3, style: 'letters' }); });

    /* ---- the white wing to the south: long window bands ---- */
    var wing = K.rect(6, -52, 34, 26, 0);
    R.tower(wing, 22, { facade: 'stone', style: 2, lit: .4, crown: 0, parapet: 1, albedo: '#eeece8', color: '#fff0de', wash: 1.1, plant: .4 });
    for (var f = 7.5; f < 22; f += 3.6) R.walls(K.offset(wing, -.3), f, f + .3, R.L.light('#fff2e2', .9), f);

    /* ---- the grounds: palms on Polaris, the car park behind ---- */
    R.treeRow([[36, -70], [36, 50]], 12, 'palm', { h: 9 });
    R.trees([[22, -30], [22, -42], [-26, 40], [-26, -60]], 'tree', { h: 5 });
    R.parkingLot(K.rect(-38, -10, 26, 96, 0), { lamp: 26 });
    R.site(K.rect(0, -8, 84, 116, 0), { feather: 16, padColor: '#242325' });
    return R.finish();
  }
});
