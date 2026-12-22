/* Station Casinos Cactus (id 2077), Tourism, Planned. Pictures: _photos/2077/hero.jpg (the company's wordmark, red on grey),
   _photos/2077/gallery-1.jpg (a newspaper map of the land: two parcels on the west side of Las Vegas Boulevard South
   between Interstate 15 and the boulevard, either side of Cactus Avenue; no rendering of a building is published). */
VDMModels.define('2077', {
  name: 'Station Casinos Cactus',
  archetype: 'resort and casino',
  status: 'Planned',
  clear: 120,
  rot: 0,
  note: 'No rendering is published: one picture is the wordmark, the other a 2022 newspaper map of the land. Research ' +
    '(notes-F.md): the company bought "about 126 acres at the southwest corner of Las Vegas Boulevard and Cactus Avenue" ' +
    'in 2022 and later sold its older parcel across Cactus to a hospital chain; the parent company shares no plans until ' +
    'they are complete (2026). So the resort is drawn on the south-west corner parcel (map data: between the boulevard ' +
    'and the freeway, south of Cactus), entrance and marquee toward the boulevard across a large car park, as the ' +
    'company\'s newest neighbourhood resorts do: a single level casino and dining podium (about 200 x 120 m, 15 m, a ' +
    'taller lit entry block with a red band), one hotel tower of about sixteen floors (about 72 x 22 m, 56 m) of dark glass ' +
    'in a pale frame, a pool deck, a seven level garage to the west. Every size and the layout are assumed; the pylon ' +
    'carries only the wordmark the picture shows. Modest and typical on purpose. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8cc', material: { stone: '#e4dccc', glass: '#2c3036', coat: .35, light: '#ffe6c6', podium: '#cdbfa8' }, street: [[315, -300], [315, 300]] });
    var PI = Math.PI;

    /* ---- the casino podium: shopfronts and lit fascia on the boulevard side, a taller entry block ---- */
    var pod = R.fp(K.rect(10, 0, 200, 120, 0), { h: 15, kind: 'casino' });
    R.mass(pod, { facade: 'podium', frontage: .6, parapet: 1.2, plant: .5, color: '#ffd8a8' });
    var ent = K.rect(106, -6, 22, 60, 0);
    R.tower(ent, 24, { facade: 'glass', lit: .9, crown: 0, parapet: 1.6, plant: 0, coat: .3, albedo: '#3a3a3c', light: '#ffe2bc' });
    R.walls(K.offset(ent, -.6), 21.6, 23.0, R.L.light('#ff3424', 1.5), 21.6); R.walls(K.offset(ent, -.6), 23.0, 25.6, R.L.concrete(.05, '#ece4d4'), 23.0);         // the red LED crown band of the brand
    R.band(K.offset(ent, -.6), K.offset(ent, 1.6), 25.6, 25.6, R.L.concrete(.1, '#d8d0c0'));
    R.canopy(K.rect(132, -6, 26, 46, 0), 7, 8.2, { color: '#ffe8c8', soffit: 1.0, pool: .32 });
    R.drive([[150, -34], [132, -30], [132, 18], [150, 22]], 10, .1);
    // desert stone piers along the boulevard face
    for (var i = 0; i < 7; i++) { var py = -56 + i * 17; if (Math.abs(py + 6) < 30) continue; R.box(111, py, 0, 3, 4, 15.6, 0, R.L.concrete(.05, '#cbb796'), R.L.concrete(.05, '#b8a888')); }

    /* ---- the hotel tower: dark glass in a pale frame, vertical fins ---- */
    var tw = K.rect(-30, 30, 72, 22, 0), TH = 56;
    R.tower(tw, TH, { base: 15, facade: 'glass', lit: .55, crown: 4, parapet: 1.6, plant: .4, coat: .35, albedo: '#2a2e34', light: '#ffe8cc' });
    var Lf = R.L.concrete(.05, '#ece4d4');
    [[-66.4, 18.6], [6.4, 18.6], [6.4, 41.4], [-66.4, 41.4]].forEach(function (p) { R.box(p[0], p[1], 15, 2.6, 2.6, TH - 15 + 3.4, 0, Lf, Lf); });
    for (var e = 0; e < 3; e++) [-66.5, 6.5].forEach(function (x) { R.box(x, 23 + e * 7, 16, .9, .5, TH - 16, PI / 2, R.L.concrete(.05, '#e8e0d0'), Lf); });
    for (var k = 1; k < 12; k++) { var fx = -66 + 72 * k / 12; [18.6, 41.4].forEach(function (fy) { R.box(fx, fy, 16, .5, .9, TH - 16, 0, R.L.concrete(.05, '#e8e0d0'), Lf); }); }
    R.walls(K.offset(tw, -.4), TH - .2, TH + 3.4, Lf, TH - .2);

    /* ---- the pool deck on the podium roof south of the tower ---- */
    var deckR = K.rect(-30, -22, 80, 44, 0);
    R.deck(deckR, [], 15.05, .03, '#9a8f7c');
    R.pool(K.rect(-34, -22, 40, 14, 0), 15.05, { halo: .12 });
    R.loungers(K.rect(-34, -22, 40, 14, 0), 15.05, { spacing: 2.6 });
    R.cabanas(-62, -38, 0, 5, 15.05, { color: '#e8dccc' });
    R.trees([[-6, -36], [-6, -8], [-64, -6], [4, -22]], 'palm', { h: 8, y0: 15 });

    /* ---- the marquee pylon on the boulevard ---- */
    R.pylon(296, 40, 0, { h: 30, w: 12, name: 'STATION CASINOS', color: '#ffd8b0', signColor: '#ff4030' });

    /* ---- the parking garage to the west, the surface lots, the boulevard ---- */
    var gp = K.rect(-135, 0, 60, 160, 0), gt = 21.7;
    R.tower(gp, gt, { facade: 'parking', kind: 'parking', parapet: 1.1, plant: 0, albedo: '#d2cbbd', roof: 'none' });
    R.cap(K.offset(gp, .45), [], gt, R.L.decktop());
    for (i = 0; i < 6; i++) { var lx = -135, ly = -65 + i * 26; R.member([lx, ly, gt], [lx, ly, gt + 7], .2, .2, R.L.paint('#5a5b5e', .02)); R.box(lx, ly, gt + 7, 1.4, .5, .2, 0, R.L.light('#ffe6c4', 1.6), R.L.light('#ffe6c4', 1.6)); R.glow(lx, ly, gt + .2, 16, 16, 0, '#ffd8a8', .1); }
    R.parkingLot(K.rect(10, 110, 200, 80, 0), { lamp: 30, trees: 24, k: .2 });
    R.parkingLot(K.rect(10, -110, 200, 80, 0), { lamp: 30, trees: 24, k: .2 });
    R.treeRow([[300, -230], [300, 270]], 14, 'palm', { h: 11 });
    R.parkingLot(K.rect(232, 0, 116, 300, 0), { lamp: 30, trees: 24, k: .2 });
    R.road([[150, -8], [292, -8]], 14, { lanes: 2, lamps: 30, light: '#ffe2c0' });
    R.site([[-200, -240], [306, -240], [306, 284], [-200, 284]], { feather: 22, padAlpha: .3, padColor: '#8a8070' });
    return R.finish();
  }
});
