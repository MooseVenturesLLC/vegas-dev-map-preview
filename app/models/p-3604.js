/* Black Mountain Commerce Center (id 3604), Non-Tourism, Under Construction. Picture: _photos/3604/hero.jpg (a tilt-up
   concrete warehouse at its office corner: warm white panels, darker grey frames round the office bays, tall yellow
   vertical fins, blue glazing in tall strips, a glass and steel sunshade over the corner entrance, parking in front). */
VDMModels.define('3604', {
  name: 'Black Mountain Commerce Center',
  archetype: 'industrial shed',
  status: 'Under Construction',
  clear: 115,
  offset: [-38, -18],
  rot: 0,
  note: 'The rendering shows a tilt-up concrete building in warm white with darker grey framed office bays, tall yellow ' +
    'fins, blue glass in tall strips and a slatted glass sunshade over the corner entrance. Research: "146,000-square-foot" ' +
    'industrial condominium at 835 W. Warm Springs Road, "clear height of 28 feet", "166 parking spaces" (RE Business ' +
    'Online); the full building "is 145,962 SF and includes a 9,000 SF mezzanine, (24) dock doors and (6) grade doors", six ' +
    'units, three of them with 3,000 SF mezzanines (CBRE listing), delivery Q1 2027. Placed on the real lot at the ' +
    'south-west corner of Warm Springs Road and Eastgate Road (roads from the map; placed by offset [-38, -18]): one building 168 x 80 m (13,440 m2), ' +
    '11 m to the roof, offices facing north to Warm Springs with the glazed corner office at Eastgate, three office pods ' +
    '(the mezzanine units), 24 docks and the truck court on the south side, parking along the front and the west end. ' +
    'Under construction: shell up, front lot still being paved, hoarding, site lights, machines, solid outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1dc', material: { stone: '#e6e2d8', podium: '#d8d4ca', glass: '#24425e', coat: .35, light: '#fff1dc' } });
    var PI = Math.PI, uc = R.status === 'uc';
    var W = 168, D = 80, H = 11, hw = W / 2, hd = D / 2;
    var shape = K.rect(0, 0, W, D, 0);

    /* ---- the shed: tilt-up panels, pale roof with skylights and plant, docks on the south side ---- */
    R.shed(shape, H, { docks: [0], color: '#e4e1d9', trailers: .35, apron: 34, skylights: 24, plant: .18, roofShade: .2 });

    /* ---- office bays on the north front: darker grey framed panels standing proud, blue glass, yellow fins ---- */
    var Lgrey = R.L.concrete(.05, '#8f949a'), Lframe = R.L.concrete(.06, '#6e7378'), Lpanel = R.L.concrete(.04, '#d9d6ce');
    var Lyel = R.L.paint('#e0b01c', .03), Lgl = R.facade('glass', { H: 9, lit: .2, albedo: '#1d3a5a', coat: .5, light: '#e6f0ff', fb: 1.2 });
    var Lgl2 = R.facade('glass', { H: 4.5, lit: .75, albedo: '#1f3c58', coat: .3, light: '#fff0dc' });
    function face(x0, x1, y, out, h0, h1, L) { // a slab standing proud of the north face (y), out m deep
      R.box((x0 + x1) / 2, y + out / 2, h0, x1 - x0, out, h1 - h0, 0, L, L);
    }
    // the north-east corner office: a raised parapet block with framed glass, wrapping round the corner
    var cx0 = hw - 30;
    face(cx0, hw + .6, hd, .6, 0, H + 2.6, Lpanel);                                       // raised corner panel
    R.box(hw + .3, hd - 12, 0, .6, 24, H + 2.6, 0, Lpanel, Lpanel);                       // its return on the east face
    face(cx0 - 3, cx0, hd, 1.2, 0, H + 2.0, Lframe);                                      // grey frame edge
    face(hw - 2, hw + .6, hd, 1.4, 0, H + 3.2, Lgrey);                                    // dark grey corner pier
    // tall blue glass strips (two storeys) between yellow fins on the north face
    [[cx0 + 3, cx0 + 9], [cx0 + 11, cx0 + 17], [cx0 + 19, cx0 + 25]].forEach(function (s, i) {
      face(s[0], s[1], hd + .6, .15, 1.0, 9.2, Lgl);
      face(s[1] + .2, s[1] + 1.3, hd + .6, .5, i === 1 ? 0 : 1.0, i === 1 ? 10.2 : 7.4, Lyel);
    });
    // glazing on the east return with yellow fins
    [27, 19].forEach(function (y) { R.box(hw + .75, y, 1.0, .15, 4.6, 8.4, 0, Lgl, Lgl); R.box(hw + .95, y - 3.0, 1.0, .45, 1.1, 7.0, 0, Lyel, Lyel); });
    [-8, -22].forEach(function (y) { R.box(hw + .2, y, 1.2, .2, 3.4, 2.2, 0, Lgl2, Lgl2); });
    // the slatted glass sunshade over the corner entrance, on steel outriggers
    var sx = cx0 + 13, sy = hd + .6;
    R.box(sx, sy + 2.6, 10.4, 18, 5.2, .18, 0, R.L.glassRoof('#cfe0ee', .25), R.L.glassRoof('#cfe0ee', .25));
    for (var i = 0; i < 5; i++) R.member([sx - 8 + i * 4, sy, 10.6], [sx - 8 + i * 4, sy + 5.2, 10.6], .3, .4, R.L.paint('#5c6268', .04));
    R.member([sx - 9, sy + 5.2, 10.6], [sx + 9, sy + 5.2, 10.6], .3, .45, R.L.paint('#5c6268', .04));
    // ground-floor entrance glazing under it, framed in yellow
    face(sx - 6, sx + 6, hd + .6, .2, 0, 4.2, Lgl2);
    face(sx - 6.6, sx - 6, hd + .6, .5, 0, 4.6, Lyel); face(sx + 6, sx + 6.6, hd + .6, .5, 0, 4.6, Lyel); face(sx - 6.6, sx + 6.6, hd + .6, .5, 4.2, 4.7, Lyel);
    R.glow(sx, hd + 6, .2, 12, 6, 0, '#ffe2c0', .12);

    // the middle office bay ("SIGNAGE" panel in the picture): a grey framed bay, three glass strips under little sunshades
    function bay(x) {
      face(x - 14, x + 14, hd, .8, 0, H + 1.8, Lgrey);
      face(x - 11, x + 11, hd + .8, .2, 6.2, 9.6, Lpanel);
      [-7, -2.5, 2, 6.5].forEach(function (dx) { face(x + dx - 1.4, x + dx + 1.4, hd + .8, .15, 1.0, 9.2, Lgl); });
      [[-6, -1], [2.5, 7.5]].forEach(function (s) { R.box(x + (s[0] + s[1]) / 2, hd + 2, 9.4, s[1] - s[0], 2.4, .15, 0, R.L.paint('#5c6268', .04), R.L.paint('#5c6268', .04)); });
      face(x - 9, x + 9, hd + .8, .5, 4.1, 4.5, Lyel); face(x - 9, x - 8.5, hd + .8, .5, 0, 4.1, Lyel); face(x + 8.5, x + 9, hd + .8, .5, 0, 4.1, Lyel);
      face(x - 8.5, x + 8.5, hd + .8, .12, 0, 4.0, Lgl2);
      R.glow(x, hd + 5, .2, 10, 5, 0, '#ffe2c0', .1);
    }
    bay(-14); bay(-hw + 22);
    // yellow fins spaced along the rest of the front
    [-50, 14, 30].forEach(function (x) { face(x, x + 1.1, hd, .5, 1.2, 8.6, Lyel); face(x + 3, x + 7, hd, .15, 1.2, 8.6, Lgl); });
    // wall packs along the front
    R.along([[-hw + 4, hd + .4], [hw - 4, hd + .4]], 16).forEach(function (p) { R.box(p.x, p.y + .2, 6.8, .5, .3, .3, 0, R.L.light('#ffe6c4', 1.8)); R.glow(p.x, p.y + 4, .15, 6, 5, 0, '#ffd8a4', .06); });

    /* ---- the front: parking with tree islands, the drive, the street trees ---- */
    R.parkingLot(K.rect(-22, hd + 9, 128, 14, 0), { lamp: 30, trees: 18, treeKind: 'tree' });
    if (!uc) R.parkingLot(K.rect(66, hd + 9, 30, 14, 0), { lamp: 30, treeKind: 'tree' });
    else { R.pad(K.rect(66, hd + 9, 30, 14, 0), { color: '#8a8070', feather: 4 }); }
    R.parkingLot(K.rect(-hw - 6, 0, 10, D, 0), { lamp: 30 });
    R.treeRow([[-hw, hd + 18], [hw + 4, hd + 18]], 13, 'tree', { h: 6.5 });
    R.treeRow([[hw + 6, hd + 14], [hw + 6, -hd - 30]], 13, 'tree', { h: 6 });
    // landscaped strip with low shrubs right at the office corner
    R.hedge([[cx0 - 2, hd + 3], [hw + 3, hd + 3], [hw + 3, hd - 20]], 0, 1.4, .7);

    /* ---- construction ---- */
    var site = K.rect(-2, -10, 182, 130, 0);
    if (uc) {
      R.hoarding([[-92, 55], [88, 55]], { open: true, h: 2.4, spacing: 14 });
      R.floodlight(-88, -72, { h: 14, aim: .6 }); R.floodlight(84, -72, { h: 14, aim: 2.4 }); R.floodlight(86, 52, { h: 14, aim: -2.6 });
      R.machine('roller', 62, 49, 0); R.machine('loader', 76, 46, 2.6); R.machine('truck', 50, -66, PI);
      for (var s2 = 0; s2 < 5; s2++) R.box(-60 + s2 * 7, -72, 0, 6, 2.4, 1.0, 0, R.L.paint('#6e6052', .02), R.L.paint('#8c7a64', .02));
    }
    R.site(site, { feather: 22, padColor: uc ? '#25231f' : '#1e1f22' });
    return R.finish();
  }
});
