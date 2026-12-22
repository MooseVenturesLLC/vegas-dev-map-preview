/* Hyatt House Las Vegas Convention Center (id 3812), Non-Tourism, Planned. Picture: _photos/3812/hero.jpg (dusk from the
   drive: a six storey dual-brand hotel, a brown panel front with paired windows between grey end bays, a dark top band with
   both brand names, a deep roof edge that folds down the left end (east here) as a slanted frame lit along its edge, a porte-cochere on a
   stone pier, a grey wing stepping back on the right). */
VDMModels.define('3812', {
  name: 'Hyatt House Las Vegas Convention Center',
  archetype: 'six storey hotel',
  status: 'Planned',
  clear: 0,
  rot: 0,
  offset: [-45, -135],
  note: 'Research could not confirm this project (sources in notes-C.md): 755 Sierra Vista Drive is the address of the ' +
    'existing, open "Dual Branded Hampton Inn & Suites/Home2 Suites by Hilton" of 250 rooms, which the street data also ' +
    'shows standing on the map point, and no Hyatt House announcement was found. So the real hotel is kept (clear 0) and ' +
    'this model stands beside the map point, about 140 m to the south-south-west on open ground of the same block (offset), ' +
    'only as a marker of the record: it is not a known site. The picture shows a six storey hotel shared by two brands: a long front in warm brown panel with paired windows, ' +
    'grey panel bays at the ends, a dark top band carrying the names HYATT house and HYATT PLACE, and a deep roof edge ' +
    'that runs along the top and folds down the left end (east here) as a slanted frame, lit along its edge; a flat porte-cochere ' +
    'on a stacked stone pier over the drop-off, stone at the lobby, and a grey wing stepping back on the right (west). The ' +
    'record gives 258 rooms, meeting space, a lobby bar and an outdoor pool. Assumed: an L of a 92 x 20 m front wing and ' +
    'a 56 m side wing, a 4.6 m ground floor and five floors of 3.2 m, about 22 m high; the front faces Sierra Vista ' +
    'Drive (north) and the pool sits in the court behind (street data). Planned: a dashed site outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: { stone: '#a87a5a', glass: '#2c3238', coat: .25, light: '#fff1de', podium: '#8a8682' } });
    var i, PI = Math.PI;
    var g = 4.6, st = 3.2, top = g + 5 * st, x0 = -46, x1 = 46, yF = 14, yB = -6;
    var opt = { facade: 'stone', style: 2, lit: .55, crown: 0, parapet: 0, roof: 'none', wash: .7, podium: { h: g, facade: 'podium', color: '#ffe0b8' }, frontage: .5 };

    /* ---- front wing: grey ends, brown middle, the dark top band ---- */
    R.tower(K.rect(x1 - 9, (yF + yB) / 2, 18, yF - yB, 0), top, Object.assign({}, opt, { albedo: '#8e9094' }));
    R.tower(K.rect(-4, (yF + yB) / 2, 64, yF - yB, 0), top, Object.assign({}, opt, { albedo: '#a8785a' }));
    R.tower(K.rect(x0 + 5, (yF + yB) / 2 - 2, 10, yF - yB, 0), top, Object.assign({}, opt, { albedo: '#8e9094' }));
    // the side wing stepping back on the west
    R.tower(K.rect(x0 + 10, -34, 20, 52, 0), top, Object.assign({}, opt, { albedo: '#9a9ca0', frontage: 0, roof: 'flat', parapet: 1.0, plant: .6 }));
    // the dark top band (top floor) and the deep roof edge
    var band = K.rect(2, (yF + yB) / 2, x1 - x0 - 4, yF - yB + .6, 0), Ldk = R.L.concrete(.03, '#2e3034');
    R.walls(band, top - st + .2, top + 1.6, Ldk, top - st);
    var roof = [[x0 + .5, yB - .5], [x1 + 2.5, yB - .5], [x1 + 2.5, yF + 2.4], [x0 + .5, yF + 2.4]];
    R.cap(roof, [], top + 2.4, R.L.roof(.4)); R.cap(roof, [], top + 1.6, R.L.concrete(.03, '#4a4c50'), true);
    R.walls(roof, top + 1.6, top + 2.4, R.L.concrete(.03, '#5a5c60'), top + 1.6);
    R.walls([[x1 + 2.5, yF + 2.45], [x0 + .5, yF + 2.45]], top + 1.55, top + 1.75, R.L.light('#fff0d8', 1.6), top + 1.55, 0, true);
    // the slanted frame down the east end: a plate leaning out at the top, lit along its front edge
    var A = [x1 + 2.5, yF + 2.4], B = [x1 + .4, yF + 2.4], C = [x1 + .4, yB - .5], D = [x1 + 2.5, yB - .5];
    var pl = function (ox, L) { R.facePoly([[[A[0] + ox, A[1]], top + 2.4], [[B[0] + ox, B[1]], 0], [[C[0] + ox, C[1]], 0], [[D[0] + ox, D[1]], top + 2.4]], L);
      R.facePoly([[[D[0] + ox, D[1]], top + 2.4], [[C[0] + ox, C[1]], 0], [[B[0] + ox, B[1]], 0], [[A[0] + ox, A[1]], top + 2.4]], L); };
    pl(0, R.L.concrete(.03, '#5a5c60')); pl(-1.0, R.L.concrete(.03, '#4a4c50'));
    R.member([A[0] - .5, A[1] + .05, top + 2.4], [B[0] - .5, B[1] + .05, 0], .9, .25, R.L.light('#fff0d8', 1.4));
    R.sign(22, yF + .45, top - 2.2, 16, 1.5, PI, { name: 'HYATT house', style: 'letters', mixed: true, k: 1.3 });
    R.sign(-14, yF + .45, top - 2.4, 22, 2.0, PI, { name: 'HYATT PLACE', style: 'letters', k: 1.3 });
    R.box(33, yF + .5, top - 2.2, 1.3, .2, 1.3, 0, R.L.light('#40c8e0', 1.4)); R.box(.5, yF + .5, top - 2.3, 1.6, .2, 1.6, 0, R.L.light('#f0d040', 1.4));

    /* ---- porte-cochere on a stone pier, stone at the lobby ---- */
    R.box(6, yF + 9, 0, 2.6, 2.6, 7.4, 0, R.L.concrete(.03, '#b8a888'), R.L.concrete(.03, '#b8a888'));
    R.canopy(K.rect(-2, yF + 8, 20, 9, 0), 5.2, 6.0, { color: '#ffffff', soffit: 1.0, pool: .35 });
    R.box(-8, yF + .3, 0, 14, .6, g, 0, R.L.concrete(.03, '#b4a486'), R.L.concrete(.03, '#b4a486'));
    R.road([[-40, yF + 20], [-20, yF + 13], [24, yF + 13], [40, yF + 20]], 8, { lanes: 0 });

    /* ---- the pool court behind, planting, the site ---- */
    var pool = K.rect(6, -22, 18, 8, 0);
    R.deck(K.rect(8, -24, 40, 26, 0), [], .1, .03, '#a49a8a'); R.pool(pool, .12); R.loungers(pool, .12, { spacing: 2.6 });
    R.trees([[26, -14], [-10, -14], [28, -34]], 'palm', { h: 9 });
    R.treeRow([[x0, yF + 22], [x1, yF + 22]], 12, 'tree', { h: 6 });
    R.parkingLot(K.rect(34, -36, 32, 40, 0), { lamp: 22 });
    R.site(K.rect(2, -16, 104, 82, 0), { feather: 12 });
    return R.finish();
  }
});
