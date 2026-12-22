/* NLV Village (id 1908), Non-Tourism, Under Construction. Pictures: _photos/1908/hero.jpg is the same rendering the record
   of NLV Gateway (id 1525) uses. Research (notes-D.md): NLV Village is the name earlier reports give Agora Realty's downtown
   North Las Vegas redevelopment along Lake Mead Blvd ("200,000 square feet of retail space and 125,000 square feet of
   healthcare and medical office space"); its medical office building was reported complete in September 2024 (42,000 sq ft
   in one report, 22,000 in another). _photos/1908/research/mob.jpg is that building's published rendering: a long low
   block, two charcoal metal end pavilions standing over recessed glazed entries, a glass middle with pale horizontal fins,
   a pale metal fascia, parking in front with desert planting. */
VDMModels.define('1908', {
  name: 'NLV Village',
  archetype: 'medical office and retail (low-rise)',
  status: 'Under Construction',
  clear: 55,
  rot: 0,
  note: 'The site picture is the Gateway rendering; the model follows the only design published for NLV Village itself, ' +
    'the medical office building rendering: two charcoal metal end pavilions with deep recessed glazed entries, a glass ' +
    'middle with pale horizontal fins and a pale metal fascia, parking in front with desert planting, and a short row of ' +
    'shops for the retail part. Assumed: two floors, about 96 x 22 m (about 42,000 sq ft over two floors), 10 m high; ' +
    'that this building is the one at this address; placed from the street data in the block north of Lake Mead Blvd at ' +
    'the map point, the front and the parking facing Lake Mead. Under construction: scaffold on the glass front, hoarding ' +
    'and site lights.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#3a3b3e', glass: '#2a3a4a', coat: .35, light: '#fff0dc', podium: '#c8beb0' } });
    var PI = Math.PI, uc = R.status === 'uc', i;
    var cx = 8, cy = 2, W = 96, D = 22, H = 9.4;
    var Lchar = R.facade('stone', { H: H + 1, lit: 'blank', albedo: '#3c3d41', wash: .4 }), Lpale = R.L.concrete(.02, '#c9c9c6'), Lfin = R.L.concrete(.02, '#d8d8d4');

    /* ---- the glass middle: two floors of glazing with pale horizontal fins, a pale metal fascia ---- */
    var mid = K.rect(cx, cy, W - 44, D - 2, 0);
    R.walls(mid, 0, H, R.facade('glass', { H: H, lit: .45, albedo: '#28384a', coat: .35, light: '#fff0dc', fb: 0 }), 0);
    R.walls(K.rect(cx, cy, W - 44, D - 1.6, 0), H - 1.8, H + .4, Lpale, H - 1.8);
    R.cap(K.rect(cx, cy, W - 44, D - 1.6, 0), [], H + .4, R.L.roof(.35, 0, false, 2));
    [1.2, 3.4, 5.8].forEach(function (z) { R.box(cx, cy - D / 2 + .2, z, W - 44, 1.4, .22, 0, Lfin, Lfin); R.box(cx, cy + D / 2 - .2, z, W - 44, 1.4, .22, 0, Lfin, Lfin); });
    R.plant(K.rect(cx, cy, W - 50, D - 6, 0), [], H + .4, { density: .5, skylights: 0, blocks: 0 });

    /* ---- the two charcoal end pavilions, a little taller, standing over deep recessed glazed entries ---- */
    [-1, 1].forEach(function (sd) {
      var px = cx + sd * (W / 2 - 11), ring = K.rect(px, cy, 22, D, 0);
      R.walls(K.rect(px, cy, 22, D, 0), 4.4, H + 1.0, Lchar, 0);
      R.cap(K.rect(px, cy, 22, D, 0), [], H + 1.0, R.L.roof(.3, 0)); R.cap(K.rect(px, cy, 22, D, 0), [], 4.4, R.L.concrete(.02, '#8c8a86'), true);
      R.walls(K.rect(px, cy, 16, D - 6, 0), 0, 4.4, R.facade('glass', { H: 4.4, lit: .7, albedo: '#2a3a4a', light: '#fff0dc', fb: 0 }), 0);
      [-1, 1].forEach(function (e) { R.box(px + e * 10.2, cy - D / 2 + 1, 0, 1.6, 2, 4.4, 0, Lchar); R.box(px + e * 10.2, cy + D / 2 - 1, 0, 1.6, 2, 4.4, 0, Lchar); });
      R.box(px, cy - D / 2 - .3, 4.1, 22, .6, .35, 0, Lpale, Lpale);                     // the pale band under the pavilion's front
      R.glow(px, cy - D / 2 - 3, .12, 9, 4, 0, '#fff0d8', .12);
    });

    /* ---- a short row of shops east of the medical building (the retail part, assumed) ---- */
    var sh = K.rect(cx + 80, cy - 4, 42, 18, 0);
    R.tower(sh, 6.4, { facade: 'stone', lit: 'blank', albedo: '#3c3d41', wash: .4, crown: 0, parapet: .8, plant: .3 });
    for (i = 0; i < 6; i++) R.box(cx + 62 + i * 7, cy - 13.06, .2, 6, .05, 3.8, 0, R.L.light(i % 3 ? '#ffd8a8' : '#ffe6cc', .3 + .1 * (i % 2)));
    R.box(cx + 80, cy - 14.5, 4.2, 42, 3, .3, 0, Lpale, R.L.roof(.3, 0));

    /* ---- parking toward Lake Mead with desert planting ---- */
    R.parkingLot(K.rect(cx + 18, -38, 130, 28, 0), { lamp: 24 });
    var Lag = R.L.leaf('#7d9c78', .2);
    for (i = 0; i < 26; i++) { var x = cx - 50 + i * 5.2 + R.rand() * 2, y = -54 + R.rand() * 2.5; R.cone(x, y, .6 + R.rand() * .4, .05, .9 + R.rand() * .5, Lag, 6); }
    R.trees([[cx - 52, -20], [cx + 60, -20], [cx - 52, 20], [cx + 112, -20]], 'tree', { h: 8, r: 3.4, color: '#5e7a4c' });

    /* ---- building site ---- */
    if (uc) {
      R.scaffold([[cx - W / 2 + 22, cy - D / 2 + 1], [cx + W / 2 - 22, cy - D / 2 + 1]], 0, H + .6, { open: true, off: 1.2 });
      R.hoarding([[cx - 60, -56], [cx + 104, -56]], { open: true, h: 2.2, spacing: 12 });
      R.floodlight(cx - 58, -20, { h: 10, aim: 0, k: .1 }); R.floodlight(cx + 104, -24, { h: 10, aim: PI, k: .1 });
      R.machine('loader', cx + 40, -26, PI * .9); R.machine('truck', cx - 30, -30, 0);
    }
    R.site(K.rect(cx + 20, -10, 150, 84, 0), { feather: 12, pad: false });
    return R.finish();
  }
});
