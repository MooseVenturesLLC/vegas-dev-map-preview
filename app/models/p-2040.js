/* TownePlace Suites Southwest (id 2040), Tourism, Planned. GRADE B (no picture of this design; the county's staff report
   gives its size, shape and site; the brand's own newest Las Vegas hotel gives the look).
   Picture: _photos/2040/gallery-1.jpg (the record's picture, the Marriott logo only).
   Research (read 2026-12-22): Clark County, Spring Valley Town Advisory Board agenda of 9 July 2024 (revised) with its
   supporting pages, https://www.clarkcountynv.gov/assets/documents/government/departments/administrative_services/town___liaison_services/spring-valley-agenda-070924-revised.pdf :
   UC-24-0313, "USE PERMIT for a hotel with kitchens (transient and non-transient)" and "DESIGN REVIEW for a hotel on 2.12
   acres", "Generally located on the north side of Sunset Road, 250 feet east of Jones Boulevard", APN 163-36-401-028, to the
   Board on 7 August 2024. Staff report: 125 rooms, 5 storeys, "66 feet 11 inches", 74,375 square feet, 91 parking spaces;
   the building "set back 128 feet 9 inches from Sunset Road, 64 feet 2 inches from the rear property line to the north, 10
   feet from the side property line to the west, and 37 feet 7 inches from the side property line to the east"; one 39 foot
   driveway from Sunset Road; parking "on the north and south sides of the hotel"; "The front of the hotel facing Sunset Road
   will feature a porte-cochere and the main entrance"; a patio east of the porte-cochere behind a 42 inch wrought iron fence
   on a retaining wall up to 4 feet; a 550 square foot pet park near the south-west corner; "A 450 square foot outdoor pool
   and bicycle locker" on the north side; a covered trash enclosure north of the building; "An existing communication tower
   is located at the northeast corner of the site"; wood frame, "fiber cement EIFS with contrasting colors", parapets, metal
   awnings, fibre cement boards, aluminium storefront glass; "A 12.5 foot high canopy/porte cochere ... on the south side";
   studios and one-bedroom suites with kitchens. Neighbours (same report): mini-warehouse north, gas station and
   convenience store west, offices east.
   The filing names no brand. That it is this record's TownePlace Suites is OUR INFERENCE: an extended-stay hotel (kitchens,
   transient and non-transient) at the corner the record names, the only hotel filing found there.
   The look: the brand's own newest Las Vegas hotel, TownePlace Suites Las Vegas Stadium District (opened 2019-02-28, 111
   rooms, 4920 Dean Martin Drive; hospitalitynet.org announcement 2019-03-04, photo credited to Marriott, looked at for study,
   not saved): light EIFS end bays, dark charcoal-plum panel bays round the windows, a taller grey bay in horizontal siding
   carrying "TownePlace Suites" and the Marriott mark on a dark band near the top, stacked ledgestone at the pool. */
VDMModels.define('2040', {
  name: 'TownePlace Suites Southwest',
  archetype: 'extended stay hotel',
  status: 'Planned',
  clear: 50,
  rot: 0,
  offset: [123, 64],
  note: 'GRADE B. Size, shape and site from the county\'s staff report for a five storey, 125 room hotel with kitchens on the ' +
    'north side of Sunset Road 250 ft east of Jones Boulevard (that this filing is the record\'s TownePlace Suites is our ' +
    'inference); the look from the brand\'s own Stadium District hotel in Las Vegas. The parcel is the vacant lot behind the ' +
    'gas station on the north-east corner of Jones and Sunset (map data and the report\'s neighbours), about 94 x 85 m; the ' +
    'model stands on it, 123 m east and 64 m north of the record\'s map point, which lies in the junction itself. From the ' +
    'report\'s setbacks the building is a bar about 80 x 17.5 m (assumed depth; 74,375 sq ft over five floors fits) with ' +
    'its long side to Sunset Road, the lobby stepping 8.7 m forward under a flat porte-cochere, parking south and north, ' +
    'the small pool and the bicycle locker on the north side, the pet park by the south-west corner, the fenced patio east ' +
    'of the porte-cochere and the existing communication tower at the north-east corner. Assumed: floor heights (4.3 m ' +
    'ground, four floors of 3.05 m, the roof at about 16.5 m) with parapet towers reaching the 66 ft 11 in the report gives; ' +
    'the colours and the placing of the bays and the name follow the sister hotel, not a drawing of this one. Planned: dashed ' +
    'outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0de', material: { stone: '#e6e3dc', glass: '#2c3238', coat: .25, light: '#fff0de', podium: '#4a4448' } });
    var PI = Math.PI, i, g = 4.3, st = 3.05, roof = g + 4 * st, par = roof + 1.2, tall = 20.4;
    var WHITE = '#e6e3dc', PLUM = '#4f474c', GREY = '#8d8a86';
    var Lstone = R.L.stoneBlock('#a08c74'), Ldk = R.L.concrete(.03, '#3a3638');
    var o = function (alb, H) { return { facade: 'stone', style: 2, lit: .5, crown: 0, parapet: 0, roof: 'none', wash: .6, albedo: alb,
      podium: { h: g, facade: 'podium', color: '#ffe2bc' }, frontage: .3 }; };
    var yS = 5.4, yN = 22.9, D = yN - yS, yc = (yS + yN) / 2, x0 = -44, x1 = 35.5;

    /* ---- the bar: white end bays, plum panel bays, the grey entry bay in the middle; parapets at three heights ---- */
    var bays = [[x0, -32, WHITE, par], [-32, -12, PLUM, par], [-12, 0, GREY, tall], [0, 22, PLUM, par], [22, x1, WHITE, par + .8]];
    bays.forEach(function (b) { var r = K.rect((b[0] + b[1]) / 2, yc, b[1] - b[0], D, 0);
      R.tower(r, roof, o(b[2])); R.walls(r, roof, b[3], R.facade('plain', { H: b[3] - roof, albedo: b[2] }), roof);
      R.cap(r, [], b[3], R.L.roof(.4, 0)); });
    // the grey bay's horizontal siding (fibre cement boards) and its dark name band facing Sunset Road
    R.walls([[-12, yS - .15], [0, yS - .15]], g, tall - 2.6, R.L.timber('#8a8783', true), g, 0, true);
    R.walls([[-12, yS - .2], [0, yS - .2]], tall - 2.6, tall - .4, Ldk, tall - 2.6, 0, true);
    R.sign(-6, yS - .45, tall - 2.3, 10, 1.4, 0, { name: 'TownePlace Suites', style: 'letters', mixed: true, k: 1.3 });
    // the same on the north face (seen from the mini-warehouse side) is not shown on the sister hotel: left plain
    // metal awnings over the ground floor windows on the long faces
    for (i = 0; i < 12; i++) { var ax = x0 + 4 + i * 6.6; if (ax > -14 && ax < 2) continue;
      R.box(ax, yS - .7, g - .9, 3.2, 1.4, .12, 0, Ldk, Ldk); R.box(ax, yN + .7, g - .9, 3.2, 1.4, .12, 0, Ldk, Ldk); }
    R.plant(K.rect(-22, yc, 16, 8, 0), [], roof + .05, { density: .5, skylights: 0 });
    R.plant(K.rect(14, yc, 16, 8, 0), [], roof + .05, { density: .5, skylights: 0 });

    /* ---- the lobby stepping forward to the south, glass and stone, under the porte-cochere ---- */
    var lob = K.rect(-6, (yS + -3.3) / 2, 16, yS + 3.3, 0);
    R.walls(lob, 0, g, R.facade('glass', { H: g, lit: .95, albedo: '#3a3e44', light: '#ffe4c0' }), 0);
    R.box(-13.5, -3.3 + 1, 0, 1.2, 2, g + .4, 0, Lstone, Lstone); R.box(1.5, -3.3 + 1, 0, 1.2, 2, g + .4, 0, Lstone, Lstone);
    R.cap(lob, [], g, R.L.roof(.4, 0)); R.walls(K.offset(lob, -.3), g - .1, g + .7, Ldk, g - .1);
    R.box(-6, -9, 3.8, 16, 11, .7, 0, R.L.concrete(.03, '#3c383a'), R.L.roof(.4, 0));
    R.cap(K.rect(-6, -9, 16, 11, 0), [], 3.79, R.L.light('#ffdcae', .8), true);
    [[-13, -14], [1, -14]].forEach(function (q) { R.box(q[0], q[1], 0, 1.4, 1.4, 3.8, 0, Lstone, Lstone); });
    R.glow(-6, -9, .3, 9, 7, 0, '#ffcf96', .3);
    // the patio east of the porte-cochere: paving, a 4 ft retaining wall, the iron fence, tables under umbrellas
    var pat = [[3, -6], [18, -6], [18, yS], [3, yS]];
    R.paving(pat, { color: '#bcb2a2', size: 1, y: .9 });
    R.walls([[3, -6.2], [18.2, -6.2], [18.2, yS]], 0, 1.0, Lstone, 0, 0, true);
    R.walls([[3, -6.3], [18.3, -6.3], [18.3, yS]], 1.0, 2.1, R.L.mesh('#26282c', .8, .12), 1.0, 0, true);
    [[7, -2], [12, -2], [15, 2]].forEach(function (q) { R.lathe(q[0], q[1], [[.05, 1], [.05, 3.2], [1.3, 3.2], [.02, 3.7]], 8, R.L.canvas('#eae4d6', .1)); });

    /* ---- the pet park by the south-west corner, the pool and bicycle locker on the north side, the trash enclosure ---- */
    R.grass(K.rect(-38, -1, 8, 7, 0), [], .12); R.walls(K.rect(-38, -1, 8.2, 7.2, 0), 0, 1.5, R.L.mesh('#26282c', .85, .12), 0);
    var deck = K.rect(4, 29.5, 20, 12, 0); R.paving(deck, { color: '#c4b8a4', size: 1 });
    R.pool(K.rect(2, 29.5, 9.2, 4.6, 0), .2, { halo: .12 }); R.loungers(K.rect(2, 29.5, 9.2, 4.6, 0), .2, { spacing: 2.5 });
    R.walls(K.offset(deck, -.2), 0, 1.6, Lstone, 0); R.trees([[12, 33], [-5, 33]], 'palm', { h: 8 });
    R.box(-14, 27, 0, 4, 2, 2.2, 0, R.L.concrete(.03, '#6a6266'), R.L.roof(.4, 0));            // bicycle locker
    R.box(24, 27, 0, 6, 4, 2.4, 0, Lstone, R.L.roof(.5, 0));                                   // covered trash enclosure
    /* ---- the existing communication tower at the north-east corner (it stands today; kept on the site plan) ---- */
    R.member([43, 39, 0], [43, 39, 27], .9, .9, R.L.paint('#9a9ca0', .02));
    for (i = 0; i < 3; i++) { var aa = i * 2 * PI / 3; R.box(43 + Math.cos(aa) * 1.1, 39 + Math.sin(aa) * 1.1, 24, .5, .25, 2.4, aa, R.L.paint('#c8c8cc', .02)); }

    /* ---- parking south (two double rows) and north (one row), the Sunset Road driveway and frontage ---- */
    R.parkingLot([[-46, -36], [46, -36], [46, -15], [3, -15], [3, -12], [-15, -12], [-15, -15], [-46, -15]], { lamp: 22, k: .18 });
    R.parkingLot([[-46, 34], [-16, 34], [-16, 41], [-46, 41]], { lamp: 22, k: .18 });
    R.parkingLot([[16, 34], [38, 34], [38, 41], [16, 41]], { lamp: 22, k: .18 });
    R.drive([[-6, -42.5], [-6, -36]], 12, .1);
    R.drive([[-46, 10], [-46, 30]], 6, .1);
    R.treeRow([[-46, -39.5], [46, -39.5]], 13, 'tree', { h: 6 });
    R.treeRow([[-46.5, -14], [-46.5, 40]], 10, 'tree', { h: 5 });
    R.site([[-47, -42.5], [47, -42.5], [47, 42.5], [-47, 42.5]], { feather: 12 });
    return R.finish();
  }
});
