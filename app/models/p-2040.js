/* TownePlace Suites Southwest (id 2040), Tourism, Planned. Picture: _photos/2040/gallery-1.jpg (the Marriott logo only; no
   rendering of the hotel is published). */
VDMModels.define('2040', {
  name: 'TownePlace Suites Southwest',
  archetype: 'extended stay hotel',
  status: 'Planned',
  clear: 40,
  rot: 0,
  note: 'No rendering is published (the picture is the Marriott logo), and no plan or room count was found (search, ' +
    'notes-F.md). Modelled as the usual form of this kind of extended stay hotel: an L of four storeys (about 15 m) of pale ' +
    'stucco with punched windows, charcoal and timber-look panels framing the bays, a taller entry tower with a ' +
    'porte-cochere facing Sunset Road, an outdoor pool in the crook of the L, surface parking round it. Placed on the ' +
    'vacant south-east corner of Jones Boulevard and Sunset Road (map data: the other three corners are built). Assumed: ' +
    'about 100 x 19 m along Sunset with a 46 m wing south along Jones, roughly 120 rooms; no sign text, because the ' +
    'picture shows only the parent logo. Modest and typical on purpose. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0de', material: 'stucco' });
    var H = 14.6;
    var Ldk = R.L.concrete(.05, '#6c7076'), Lwd = R.L.paint('#9a6a44', .05), Lcap = R.L.concrete(.04, '#cfc9be');

    /* ---- the L on the south-east corner: main bar along Sunset Road (north face), the wing south at the Jones end ---- */
    var bar = K.rect(92, -42, 100, 19, 0), wing = K.rect(51.5, -76, 19, 46, 0);
    R.tower(bar, H, { facade: 'stone', kind: 'hotel', lit: .5, crown: 0, parapet: 1.1, plant: .6, albedo: '#e8e2d6', wash: .9 });
    R.tower(wing, H, { facade: 'stone', kind: 'hotel', lit: .5, crown: 0, parapet: 1.1, plant: .6, albedo: '#e8e2d6', wash: .9 });
    // charcoal panels framing pairs of bays on the north face, raised parapet blocks over them
    [50, 72, 112, 134].forEach(function (x) { R.box(x, -32.1, 4.2, 8, .7, H - 3.4, 0, Ldk, Lcap); R.box(x, -42, H, 8.6, 19.6, 2.0, 0, R.facade('plain', { H: 2, albedo: '#6c7076' }), Lcap); });
    // the end bays in timber-look panels (east end, south end of the wing, the west face to Jones)
    R.box(142.3, -42, 4.2, .7, 12, H - 3.4, 0, Lwd, Lcap); R.box(51.5, -99.3, 4.2, 10, .7, H - 3.4, 0, Lwd, Lcap); R.box(41.7, -60, 4.2, .7, 12, H - 3.4, 0, Lwd, Lcap);

    /* ---- the entry tower on the north face: taller, timber-look face, a glazed lobby under a porte-cochere ---- */
    var tw = K.rect(92, -36, 18, 9, 0);
    R.tower(tw, H + 5, { facade: 'plain', parapet: .8, plant: 0, albedo: '#7a7d83' });
    R.box(92, -31.3, 4.6, 12, .4, H + 5 - 6.2, 0, Lwd, Lcap);
    R.walls(K.rect(92, -31.1, 14, .4, 0), 0, 4.6, R.facade('glass', { H: 4.6, lit: .95, albedo: '#3a4652', light: '#ffe6c4' }), 0);
    R.canopy(K.rect(92, -24, 16, 12, 0), 4.8, 5.6, { color: '#fff0da', pool: .28 });

    /* ---- pool and patio in the crook of the L (south of the bar, east of the wing) ---- */
    var deck = K.rect(80, -74, 36, 30, 0);
    R.deck(deck, [], .15, .04, '#b0a690');
    R.pool(K.rect(80, -76, 18, 8, 0), .15, { halo: .1 });
    R.loungers(K.rect(80, -76, 18, 8, 0), .15, { spacing: 2.6 });
    R.hedge([[62, -89], [98, -89], [98, -60]], .1, .9, 1.4);
    R.trees([[64, -86], [94, -86], [96, -64]], 'palm', { h: 8 });
    R.box(80, -62, .15, 8, 3, 2.8, 0, R.L.canvas('#ece4d4', .1), R.L.canvas('#ece4d4', .1));    // a shade pavilion

    /* ---- parking round it, the drive from Sunset, planting along both streets ---- */
    R.parkingLot(K.rect(126, -82, 46, 54, 0), { lamp: 22, trees: 16, k: .2 });
    R.parkingLot(K.rect(80, -18, 120, 12, 0), { lamp: 22, k: .2 });
    R.parkingLot(K.rect(25, -60, 24, 80, 0), { lamp: 22, k: .2 });
    R.drive([[92, -18], [92, -8]], 9, .12);
    R.treeRow([[14, -10], [150, -10]], 14, 'tree', { h: 6, color: '#5e6a36' }); R.treeRow([[10, -14], [10, -105]], 14, 'tree', { h: 6, color: '#5e6a36' });
    R.site([[8, -8], [152, -8], [152, -112], [8, -112]], { feather: 14, padAlpha: .3, padColor: '#8a8070' });
    return R.finish();
  }
});
