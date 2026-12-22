/* UNLV Lee Business School Building (id 90010), Non-Tourism, Planned. GRADE A: built from the university's own renderings.
   Pictures (saved in _photos/90010/, all from UNLV news, "Building the Future of Business at UNLV", 2026-04-08,
   https://www.unlv.edu/news/article/building-future-business-unlv; renderings credited to Carpenter Sellers Del Gatto
   Architects): gateway.jpg ("rendering of new business building", the east face seen from Maryland Parkway; also the one
   picture on UNLV's highlights page of 2026-05-19, https://www.unlv.edu/about/highlights/future-business), north-view.jpg
   (the long north face on the new Gateway Plaza with the main entry at its west end), main-entry.jpg (the entry court at
   eye level), site-drone.jpg (the site today: the desert garden between the Humanities tower and the Tam Alumni Center,
   photo credited to the builder).
   Research: UNLV news, 2026-04-08: "Located at the corner of Maryland Parkway and Harmon Avenue", "130,631-square-foot",
   four floors, a two-storey main lobby, "The university's pedestrian mall will border the building on the west, with its
   main entrance opening onto the new Gateway Plaza". Press (Poets and Quants, 2026-05-11): between the Flora Dungan
   Humanities building and the Tam Alumni Center. */
VDMModels.define('90010', {
  name: 'UNLV Lee Business School Building',
  archetype: 'university building',
  status: 'Planned',
  clear: 40,
  rot: 0,
  offset: [-70, -71],
  note: 'From the university\'s renderings (UNLV news, 2026-04-08; credit Carpenter Sellers Del Gatto Architects): a white ' +
    'four storey building, long from Maryland Parkway back to the pedestrian mall. On the Maryland face (east): to the south ' +
    'a block of floor-to-ceiling glass behind tall white fins, its two top floors cut back into an open terrace with a ' +
    'timber soffit, all under a thin white roof plate that oversails the south and east; a tall white pylon with a frosted ' +
    'glass strip; to the north a lower block wrapped in a white fluted perforated screen carrying SCHOOL OF BUSINESS, with a ' +
    'plant room behind it; along the street a one storey white base with a glazed band, the south part lettered UNLV ' +
    'CENTERS OF OUTREACH AND RESEARCH. On the north face (the Gateway Plaza): the two upper floors in frosted glass ' +
    'oversailing glass floors below, a white pylon, and at the west end stepped glass floors with white slab edges and ' +
    'timber soffits over the main entry, a timber wall with a red screen, and the roof plate cantilevered far out. ' +
    'Assumed: the footprint about 72 x 42 m (the east face measured on the rendering at about 42 m, the floor area of ' +
    '130,631 square feet over four floors giving about 3,030 square metres a floor), a 6 m ground floor and 4.5 m floors ' +
    'above, 19.5 m to the roof and the plate on top to 21.3 m, the pylon 22.4 m; the south and west faces, which no ' +
    'rendering shows, drawn in the same glass and fins. Place: on the desert garden between the Humanities tower (south) ' +
    'and the Tam Alumni Center (north), west of the campus service road and east of the pedestrian mall (OpenStreetMap ' +
    'outlines of both buildings, 2026-12-22; the drone photo on the UNLV page shows this garden as the site), its centre ' +
    'at about 36.10748, -115.13845, square to Maryland Parkway; the plaza to the north faces Harmon Avenue. This moves the ' +
    'model 27 m west and 6 m south of the old placeholder: the rendering shows the east face standing back from Maryland ' +
    'behind a landscaped strip, with the Humanities tower close to its south end.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4e6', material: 'precast' });
    var PI = Math.PI, i;
    var white = '#e9e7e2', G1 = 6, F2 = 10.5, F3 = 15, TOP = 19.5;
    var Lw = R.L.mat(white, .01), LwS = R.L.mat('#dedcd6', .01);                       // white panels (sun face, shade face)
    var Lwood = R.L.timber('#a87c52', true);
    var Lrail = R.L.glassRoof('#d8e6ee', .04);
    var glass = function (H, lit) { return R.facade('glass', { H: H, lit: lit == null ? .25 : lit, coat: .85, albedo: '#6c7c8e', light: '#e6ecf2' }); };
    var frost = function (H) { return R.facade('glass', { H: H, lit: .12, coat: .05, albedo: '#dfe3e6', light: '#fff6ea' }); };
    var fins = function (a, b, y0, y1, sp, out) {                                         // white fins standing off a glass face
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, n = Math.round(l / sp);
      for (var k = 0; k <= n; k++) { var t = k / n, x = a[0] + dx * t + nx * out, y = a[1] + dy * t + ny * out;
        R.member([x, y, y0], [x, y, y1], Math.abs(nx) > .5 ? 1.1 : .32, Math.abs(nx) > .5 ? .32 : 1.1, Lw); }
    };

    /* ---- the south block (Maryland side): glass behind fins; its two top floors cut back into a terrace at the north half ---- */
    var sbLow = [[4, -20], [36, -20], [36, -2.2], [4, -2.2]];
    R.walls(sbLow, 0, F3 - 4.5, glass(F2), 0);
    var sbUp = [[4, -20], [36, -20], [36, -12], [30, -12], [30, -2.2], [4, -2.2]];
    R.walls(sbUp, F2, TOP, glass(TOP - F2, .25), F2);
    R.paving(K.rect(33, -7.1, 6, 9.8, 0), { y: F2, color: '#b8b2a8', size: .8, kerb: false });
    R.walls([[36, -12], [36, -2.2]], F2, F2 + 1.1, Lrail, F2, 0, true);                    // glass rail on the terrace edge
    fins([4, -20], [36, -20], G1, TOP, 1.7, .7);                                          // south face
    fins([36, -20], [36, -12], G1, TOP, 1.6, .7);                                         // east face, full height
    fins([36, -12], [36, -2.2], G1, F2, 1.6, .7);                                         // east face, below the terrace
    R.walls([[36.2, -20], [36.2, -2.2]], G1 - .6, G1, Lw, G1 - .6, 0, true);              // slab band over the base

    /* ---- the tall pylon: white with a frosted strip down the east face ---- */
    R.box(29, .4, 0, 17.5, 5.2, 22.4, 0, Lw, R.L.roof(.7, 0));
    R.walls([[37.8, -.9], [37.8, 1.5]], 1, 21.4, R.L.mat('#d5dade', .01), 1, 0, true);   // frosted glass reads as a pale matte strip

    /* ---- the north block on Maryland: a white fluted perforated screen over a one storey base; plant room behind ---- */
    var nb = [[22, 3], [36, 3], [36, 17], [22, 17]];
    R.walls(nb, 6.5, 17.4, R.L.mesh('#e6e4de', .28, .12), 6.5);
    R.cap(nb, [], 17.4, R.L.roof(.75, 0));
    for (i = 0; i <= 17; i++) { var yy = 3.4 + i * 13.2 / 17;                             // the flutes, east face
      R.member([36.25, yy, 6.6], [36.25, yy, 17.3], .32, .5, i % 2 ? LwS : Lw); }
    for (i = 0; i <= 17; i++) { var xx = 22.4 + i * 13.2 / 17;                            // north face
      R.member([xx, 17.25, 6.6], [xx, 17.25, 17.3], .5, .32, i % 2 ? LwS : Lw); }
    R.box(20, 8.75, 17.4, 20, 11.5, 2.8, 0, R.facade('plain', { H: 2.8, albedo: '#e2e0da' }), R.L.roof(.7, 0));
    R.sign(36.6, 12.4, 10.0, 7.8, .8, PI / 2, { name: 'SCHOOL OF BUSINESS', style: 'painted', albedo: '#8a8a8c' });

    /* ---- the one storey base along Maryland: white fascia over a glazed band ---- */
    var baseN = [[22, 3], [39, 3], [39, 20.1], [22, 20.1]];
    R.walls(baseN, 0, 3.4, glass(3.4, .4), 0); R.walls(baseN, 3.4, 6.5, Lw, 3.4); R.cap(baseN, [], 6.5, R.L.roof(.6, 0));
    var baseS = [[30, -25.8], [42, -25.8], [42, -6], [30, -6]];
    R.walls(baseS, 0, 3.6, glass(3.6, .4), 0); R.walls(baseS, 3.6, 5.6, Lw, 3.6); R.cap(baseS, [], 5.6, R.L.roof(.6, 0));
    R.sign(42.1, -21.3, 4.65, 8.2, .62, PI / 2, { name: 'UNLV CENTERS', style: 'painted', albedo: '#7c7c80' });
    R.sign(42.1, -17.9, 3.85, 15, .62, PI / 2, { name: 'OF OUTREACH AND RESEARCH', style: 'painted', albedo: '#7c7c80' });

    /* ---- the middle block on the plaza: glass floors below, the two upper floors in frosted glass oversailing them ---- */
    var mvLow = [[-4, -2.2], [26, -2.2], [26, 19], [-4, 19]];
    R.walls(mvLow, 0, F2, glass(F2, .3), 0);
    var mvUp = [[-4, -2.2], [24, -2.2], [24, 21], [-4, 21]];
    R.walls(mvUp, F2, TOP, frost(TOP - F2), F2);
    R.cap(K.rect(10, 20, 28, 2, 0), [], F2, Lw, true);                                    // soffit of the oversailing floors
    R.walls([[24, 21.15], [-4, 21.15]], F2 - .5, F2 + .2, Lw, F2 - .5, 0, true);          // slab edge
    R.cap(mvUp, [], TOP, R.L.roof(.7, 0));
    R.box(10, 21.6, 0, 4, 1.4, 20.6, 0, Lw, R.L.roof(.7, 0));                             // the white pylon on the plaza face
    R.box(4, 9, TOP, 9, 6, 1.6, 0, R.facade('plain', { H: 1.6, albedo: '#c8c6c0' }), R.L.roof(.4, 0));   // roof plant
    R.box(16, 4, TOP, 5, 4, 1.4, 0, R.facade('plain', { H: 1.4, albedo: '#c8c6c0' }), R.L.roof(.4, 0));

    /* ---- the west end on the plaza: stepped floors, white slab edges, timber soffits, the main entry and its court ---- */
    var w1 = [[-36, -20], [-4, -20], [-4, 8], [-36, 8]];                                   // ground floor (the two storey lobby)
    var w2 = [[-36, -20], [-4, -20], [-4, 13], [-36, 13]];
    var w3 = [[-34, -20], [-4, -20], [-4, 17], [-34, 17]];
    var w4 = [[-30, -16], [-4, -16], [-4, 12], [-30, 12]];
    R.walls(w1, 0, G1, glass(G1, .4), 0);
    R.walls(w2, G1, F2, glass(F2 - G1, .3), G1);
    R.walls(w3, F2, F3, frost(F3 - F2), F2);
    R.walls(w4, F3, TOP, glass(TOP - F3, .3), F3);
    R.cap(K.rect(-20, 10.5, 32, 5, 0), [], G1, Lwood, true);                               // timber soffits over the entry court
    R.cap(K.rect(-19, 15, 30, 4, 0), [], F2, Lwood, true);
    R.cap(K.rect(-35, -3.5, 2, 33, 0), [], F2, R.L.roof(.6, 0));                          // the strip of floor 2 left proud on the west
    [[w2, G1], [w3, F2]].forEach(function (s) { R.walls(K.offset(s[0], -.15), s[1] - .7, s[1] + .15, Lw, s[1] - .7); });   // white slab edges
    R.paving(w3, { y: F3, holes: [w4], color: '#bdb6aa', size: .8, kerb: false });         // the top terrace round floor 4
    R.walls([[-4, 17.3], [-34.3, 17.3], [-34.3, -20.3], [-4, -20.3]], F3, F3 + 1.1, Lrail, F3, 0, true);   // glass rail round the terrace
    R.walls([[-6, 8.05], [-16, 8.05]], 0, 5.6, Lwood, 0, 0, true);                         // the timber wall at the entry
    R.box(-11, 8.12, 1.2, 4.6, .12, 2.6, 0, R.L.mat('#c41f2e', .02), R.L.mat('#c41f2e', .02));
    R.sign(-11, 8.2, 2.2, 4, .5, PI, { name: 'DRIVEN TO MAKE A DIFFERENCE.', style: 'painted', albedo: '#f2f0ec' });
    fins([-36, -20], [-4, -20], G1, TOP, 1.7, .7);                                         // south face as the Maryland block
    fins([-36, 8], [-36, -20], G1, F2, 1.8, .6);

    /* ---- the roof plate: one thin white slab over the west end and the south block, oversailing both ---- */
    var plate = [[-38, -24.5], [39, -24.5], [39, -2.2], [-4, -2.2], [-4, 18], [-38, 18]];
    R.walls(plate, TOP, TOP + 1.8, Lw, TOP);
    R.cap(plate, [], TOP + 1.8, Lw);                                                       // a white top, as the renderings show it
    R.cap(plate, [], TOP, Lw, true);
    R.cap(K.rect(33, -7.1, 6, 9.8, 0), [], TOP - .03, Lwood, true);                       // timber soffit over the terrace

    /* ---- the ground: the Gateway Plaza to the north, the desert garden along Maryland, trees ---- */
    R.paving([[-38, 21.5], [42, 21.5], [42, 36], [-38, 36]], { color: '#c2baa9', size: 1.2, band: 8 });
    R.paving([[-18, 8.2], [-4, 8.2], [-4, 21.5], [-36, 21.5], [-36, 13.2], [-18, 13.2]], { color: '#c8c0b0', size: 1.0, kerb: false });
    R.pad([[39.5, -28], [47, -28], [47, 30], [39.5, 30]], { color: '#b89a76', feather: 5, alpha: .55 });
    R.trees([[44.5, -22], [45, -9], [44, 4], [44.5, 15], [44, 26], [-30, 30], [-14, 31], [2, 30], [18, 31], [32, 30]], 'tree', { h: 6.5 });
    [[30, 26], [37, 26]].forEach(function (p) {                                             // pergolas at the north-east corner
      for (var k = 0; k < 2; k++) for (var m = 0; m < 2; m++) R.member([p[0] - 2.5 + 5 * k, p[1] - 1.5 + 3 * m, 0], [p[0] - 2.5 + 5 * k, p[1] - 1.5 + 3 * m, 3.2], .25, .25, Lw);
      R.box(p[0], p[1], 3.2, 6, 3.6, .3, 0, Lw, Lw); });
    R.site([[-41, -28], [45, -28], [45, 24], [-41, 24]]);
    return R.finish();
  }
});
