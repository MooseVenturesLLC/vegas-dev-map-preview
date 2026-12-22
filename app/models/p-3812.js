/* Hyatt House Las Vegas Convention Center (id 3812), Non-Tourism, Planned. GRADE A (built from the developer's own renderings
   of this design; the site is assumed from them and from the developer's words, see the note).
   Pictures (all in _photos/3812/): hero.jpg (the record's picture, the front at dusk); dg-widefront.webp, dg-approach.webp,
   dg-widefull.webp, dg-pool.webp (the developer's four renderings, DG Design + Development "Our Work" page, read 2026-12-22,
   https://www.dgdevcorp.com/our-work ; small copies *-v.jpg).
   Research (read 2026-12-22): DG Design + Development: "six-story, 180,000 square foot hotel", 146 Hyatt House extended
   stay rooms and 112 Hyatt Place suites (258), "Situated next door to its award-winning Hilton dual-brand hotel at 755
   Sierra Vista Drive", "currently in predevelopment", construction expected early 2027, opening targeted early 2029.
   Donohoe Hospitality (https://www.donohoe.com/hospitality/portfolio/hyatt-house-hyatt-place-las-vegas-conv-ctr/, read
   2026-12-22): 755 Sierra Vista Drive, 258 guestrooms, "6,000 sf of meeting space", a lobby bar, an outdoor swimming pool,
   "Opening Q1 2027". So the project is real; the earlier note that it could not be confirmed is out of date. */
VDMModels.define('3812', {
  name: 'Hyatt House Las Vegas Convention Center',
  archetype: 'six storey hotel',
  status: 'Planned',
  clear: 55,
  rot: 0,
  offset: [-45, -135],
  note: 'GRADE A for the building (the developer\'s four renderings of this design), its site and orientation assumed. ' +
    'The renderings show a six storey dual-brand hotel round a pool court: long faces of warm brown panel with paired ' +
    'windows between light grey end bays, a dark brick ground floor with shopfront glass, a dark top band carrying the names ' +
    'HYATT house and HYATT PLACE on two faces, a deep dark roof edge lit along its underside that runs over both faces of ' +
    'one corner and folds down that corner as a silver panelled frame leaning outward at the top, a flat dark porte-cochere ' +
    'with lit strips cantilevered off one stacked stone pier, stone round the lobby, a grey wing stepping back beside it, and ' +
    'behind, a court closed on three sides with a large pool, a spa, loungers and umbrellas, a lawn, palms, a pool house ' +
    'under a timber pergola and glazed lounges on the ground floor. Place (assumed): the developer says "next door" to its ' +
    'Hilton dual-brand hotel at 755 Sierra Vista Drive (that hotel stands on the record\'s map point and is kept); the ' +
    'vacant block directly south of it, between it and the curving street, west of University Center Drive, is the only ' +
    'open land next door, so the model stands there, 135 m south and 45 m west of the point. Orientation (assumed): the pool ' +
    'rendering shows the Sphere far off on the left, so its court opens to the east; the front with the porte-cochere then ' +
    'faces west, the folded corner is the north-west one and the second named face looks north toward the Hilton. Sizes ' +
    '(assumed from the renderings and 180,000 sq ft over six storeys): wings 18 m deep, the front 48 m plus a 28 m grey wing ' +
    'set back 5 m, the north wing 60 m, the south wing 47 m; a 4.6 m ground floor and five floors of 3.2 m, the roof edge at ' +
    'about 23 m. Parking south of the hotel is assumed. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: { stone: '#a8785a', glass: '#2c3238', coat: .25, light: '#fff1de', podium: '#3a3634' } });
    var PI = Math.PI, g = 4.6, st = 3.2, top = g + 5 * st, par = top + 1.4, i;
    var BROWN = '#9e6c50', GREY = '#8f9196', LIGHT = '#b9babd', DARK = '#2b2c30';
    var Ldark = R.L.concrete(.03, DARK), Lsil = R.L.concrete(.03, '#8e9298'), LsilD = R.L.concrete(.03, '#6c7076');
    var Lbrick = R.L.mat('#34302e', .01), Lstone = R.L.stoneBlock('#b7a689');
    var opt = function (alb) { return { facade: 'stone', style: 2, lit: .5, crown: 0, parapet: 0, roof: 'none', wash: .6, albedo: alb,
      podium: { h: g, facade: 'podium', color: '#ffe2bd' }, frontage: .35 }; };

    /* ---- the wings (x east, y north). West wing = the front; north wing = the second named face; south wing and the stepped
       grey wing close the court; the court opens east ---- */
    var W = { front: [-36, -18, -12, 36], north: [-18, 24, 18, 36], step: [-31, -13, -40, -12], south: [-13, 16, -40, -22] };
    // front (west) face: grey corner bay at its north end, brown beyond, the lobby stone at its south end
    R.tower(K.rect(-27, 32, 18, 8, 0), top, opt(LIGHT));                        // NW corner block (light grey)
    R.tower(K.rect(-27, 10, 18, 36, 0), top, opt(BROWN));                       // front, brown (y -8 .. 28)
    R.tower(K.rect(-27, -10, 18, 4, 0), top, opt(GREY));                        // grey bay at the lobby
    R.tower(K.rect(-22, -26, 18, 28, 0), top, opt('#a2a4a8'));                  // the grey wing stepping back
    // north wing: brown middle, grey east end
    R.tower(K.rect(-3, 27, 30, 18, 0), top, opt(BROWN));
    R.tower(K.rect(17.5, 27, 13, 18, 0), top, opt(GREY));
    // south wing (grey and light grey, as the pool rendering's left wing)
    R.tower(K.rect(1.5, -31, 29, 18, 0), top, opt('#b3b0ab'));

    /* ---- the dark top band (the top floor zone) on the brown faces, under the roof edge ---- */
    var band = function (ring) { R.walls(K.offset(ring, -.35), top - 2.9, top + .3, Ldark, top - 2.9); };
    band(K.rect(-27, 14, 18.0, 44.4, 0));                                       // front and its corner
    band(K.rect(-3, 27, 30.4, 18, 0));
    /* ---- roof: membrane, plant, the parapet ---- */
    var roofRings = [K.rect(-27, 12, 18, 48, 0), K.rect(-22, -26, 18, 28, 0), K.rect(3, 27, 42, 18, 0), K.rect(1.5, -31, 29, 18, 0)];
    roofRings.forEach(function (r) { R.cap(r, [], top + .05, R.L.roof(.45, 0)); R.walls(r, top, top + .9, R.L.concrete(.03, '#8e8f92'), top); });
    R.plant(K.rect(-27, 5, 10, 20, 0), [], top + .05, { density: .45, skylights: 0 });
    R.plant(K.rect(2, 27, 20, 9, 0), [], top + .05, { density: .45, skylights: 0 });

    /* ---- the deep roof edge: a dark fascia 1.6 m deep projecting 2.6 m over the north and west faces, lit along its underside,
       and the corner fold: silver panelled planes leaning outward at the top down the north-west corner ---- */
    var x0 = -36, yN = 36, eo = 2.6, ft = top + 2.2, fb = top + .6;
    var edgeW = [[x0 - eo, -6], [x0, -6], [x0, yN], [24, yN], [24, yN + eo], [x0 - eo, yN + eo]];
    R.cap(edgeW, [], ft, R.L.roof(.4, 0));
    R.cap(edgeW, [], fb, R.L.concrete(.03, '#3c3d42'), true);
    R.walls([[24, yN + eo], [x0 - eo, yN + eo], [x0 - eo, -6]], fb, ft, R.L.concrete(.03, '#3a3b3f'), fb, 0, true);
    R.walls([[24, yN], [24, yN + eo]], fb, ft, R.L.concrete(.03, '#4a4b50'), fb, 0, true); R.walls([[x0 - eo, -6], [x0, -6]], fb, ft, R.L.concrete(.03, '#4a4b50'), fb, 0, true);
    R.member([x0 - eo + .15, -5.5, fb - .05], [x0 - eo + .15, yN + eo - .15, fb - .05], .22, .1, R.L.light('#fff2dc', 1.6));
    R.member([x0 - eo + .15, yN + eo - .15, fb - .05], [23.5, yN + eo - .15, fb - .05], .22, .1, R.L.light('#fff2dc', 1.6));
    // the fold on the west face (north end): a plate from the roof edge down to the ground, 9 m wide at the top, 3 m at the foot
    var fold = function (A, B, C, D, L) { R.facePoly([[A, ft], [B, ft], [C, 0], [D, 0]], L, { from: [-27, 30, top / 2] }); };
    fold([x0 - eo, yN + eo], [x0 - eo, yN - 7], [x0 - .4, yN - 2.5], [x0 - .4, yN + .4], Lsil);
    fold([x0 - eo, yN + eo], [x0 + 7, yN + eo], [x0 + 2.5, yN + .4], [x0 - .4, yN + .4], LsilD);
    // its thickness (the dark inner faces) and the lit edges
    R.member([x0 - eo, yN - 7, ft], [x0 - .4, yN - 2.5, 0], .35, .5, R.L.light('#fff2dc', 1.4));
    R.member([x0 + 7, yN + eo, ft], [x0 + 2.5, yN + .4, 0], .35, .5, R.L.light('#fff2dc', 1.4));
    for (i = 1; i < 6; i++) { var hh = ft * i / 6;           // panel joints on the silver planes
      var t = 1 - i / 6; R.member([x0 - .4 - (eo - .4) * t - .05, yN - 2.5 - 4.5 * t, hh], [x0 - .4 - (eo - .4) * t - .05, yN + .4 + (eo - .4) * t, hh], .08, .06, Ldark);
      R.member([x0 - .4 - (eo - .4) * t, yN + .4 + (eo - .4) * t + .05, hh], [x0 + 2.5 + 4.5 * t, yN + .4 + (eo - .4) * t + .05, hh], .08, .06, Ldark); }

    /* ---- names on the dark band: west face (front) and north face, with the brand marks ---- */
    R.sign(x0 - .6, 22, top - 2.6, 13, 1.7, -PI / 2, { name: 'HYATT house', style: 'letters', mixed: true, k: 1.4 });
    R.sign(x0 - .6, 4, top - 2.7, 17, 2.3, -PI / 2, { name: 'HYATT PLACE', style: 'letters', k: 1.4 });
    R.box(x0 - .6, 29.8, top - 2.5, .2, 1.5, 1.5, 0, R.L.light('#3cc8dc', 1.4)); R.box(x0 - .6, 13.6, top - 2.5, .2, 1.7, 1.7, 0, R.L.light('#f0d040', 1.3));
    R.sign(4, yN + .6, top - 2.6, 13, 1.7, PI, { name: 'HYATT house', style: 'letters', mixed: true, k: 1.4 });
    R.sign(-14, yN + .6, top - 2.7, 15, 2.1, PI, { name: 'HYATT PLACE', style: 'letters', k: 1.4 });
    R.box(11.8, yN + .6, top - 2.5, 1.5, .2, 1.5, 0, R.L.light('#3cc8dc', 1.4)); R.box(-5.4, yN + .6, top - 2.5, 1.6, .2, 1.6, 0, R.L.light('#f0d040', 1.3));

    /* ---- ground floor of the front: dark brick base, stone round the lobby, shopfront glass ---- */
    R.walls([[x0 - .25, -4], [x0 - .25, -12]], 0, g, Lstone, 0, 0, true);
    R.box(x0 - .4, 12, 0, .3, 30, g - .2, 0, Lbrick, Lbrick, true);
    for (i = 0; i < 6; i++) R.box(x0 - .6, -1 + i * 5.2, .5, .2, 3.2, 3.4, 0, R.facade('glass', { H: 3.4, lit: .95, albedo: '#3a3d40', light: '#ffe0b8' }), null, true);

    /* ---- the porte-cochere: a flat dark canopy with lit strips, held by one stacked stone pier at its outer corner ---- */
    var pcx = x0 - 7.5, pcy = -6;
    R.box(pcx, pcy, 5.3, 13, 15, .9, 0, R.L.concrete(.03, '#2e2f33'), R.L.roof(.4, 0));
    R.cap(K.rect(pcx, pcy, 13, 15, 0), [], 5.29, R.L.concrete(.03, '#3a3b40'), true);
    for (i = 0; i < 4; i++) R.box(pcx, pcy - 5 + i * 3.3, 5.22, 9, .25, .06, 0, R.L.light('#fff0d6', 1.5), R.L.light('#fff0d6', 1.5));
    R.box(pcx - 5.2, pcy + 6.2, 0, 2.4, 2.4, 7.6, 0, Lstone, R.L.concrete(.03, '#a89878'));
    R.glow(pcx, pcy, .3, 9, 9, 0, '#ffcf96', .3);
    // the drive: a loop off the west lane round a planted island
    R.drive([[x0 - 15, -38], [x0 - 15, 30]], 8, .1);
    R.drive([[x0 - 15, -18], [x0 - 4, -14], [x0 - 4, 2], [x0 - 15, 6]], 7, .11);
    R.lawn(K.circle(x0 - 15, -6, 5.5, 18), [], .16, '#3d5432'); R.trees([[x0 - 15, -6]], 'tree', { h: 6 });

    /* ---- the pool court (open to the east): pool and spa, loungers, umbrellas, lawn, palms, the pool house under a pergola ---- */
    var court = [[-18, -22], [30, -22], [30, 18], [-18, 18]];
    R.paving(court, { color: '#c9bca6', size: 1.2 });
    var pool = [[-6, -12], [12, -12], [12, -6], [16, -6], [16, 6], [-2, 6], [-2, 0], [-6, 0]];
    R.pool(pool, .2, { halo: .14 }); R.loungers(pool, .2, { spacing: 2.4 });
    R.pool(K.rect(-12, -9, 5, 5, 0), .2, { halo: .1 });
    R.grass(K.rect(-10, 11, 14, 8, 0), [], .24); R.grass(K.rect(22, -16, 12, 9, 0), [], .24);
    R.trees([[-14, 4], [-8, 14], [4, 12], [10, 13], [20, 10], [20, -4], [8, -18], [-4, -18]], 'palm', { h: 9 });
    // glazed ground floor lounges on the court faces, a covered terrace off the north wing
    R.walls([[-17.9, 17.9], [24, 17.9]], .2, g - .4, R.facade('glass', { H: g, lit: .95, albedo: '#33373c', light: '#ffe2bc' }), 0, 0, true);
    R.box(3, 15, g - .6, 30, 5, .5, 0, R.L.concrete(.03, '#34353a'), R.L.roof(.4, 0));
    // pool house with a timber pergola at the open (east) side
    R.box(26, 10, 0, 7, 9, 3.4, 0, Lstone, R.L.roof(.5, 0));
    for (i = 0; i < 7; i++) R.box(22 - i * 1.4, 10, 3.0, .25, 9, .25, 0, R.L.timber('#5a4636', false));
    R.hedge([[30.5, -22], [30.5, 18]], .1, 1, 1.4);
    R.glowLine([[30.6, -22], [30.6, 18]], 2, .2, '#ffd29a', .06);

    /* ---- the court's east edge to University Center Drive: a landscaped strip; parking south of the hotel ---- */
    R.parkingLot(K.rect(-5, -58, 60, 28, 0), { lamp: 22, trees: 12, k: .18 });
    R.treeRow([[x0 - 20, -40], [x0 - 20, 36]], 11, 'tree', { h: 6 });
    R.treeRow([[x0, 42], [26, 42]], 11, 'tree', { h: 6 });
    R.site([[-60, -74], [44, -74], [44, 47], [-60, 47]], { feather: 12 });
    return R.finish();
  }
});
