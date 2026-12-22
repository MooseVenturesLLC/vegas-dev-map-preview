/* Clark County Fire Department Training Facility (id 3805), Non-Tourism, Under Construction. Picture: _photos/3805/hero.jpg
   (a site sign rendering: the training props, a five level training tower of dark metal-clad modules with open floors and
   rails, joined to a long two and three storey burn building of dark corrugated container-like modules on a steel grid,
   guard rails on every roof, an open steel stair up the front, three large pale panels on the ground floor at the right). */
VDMModels.define('3805', {
  name: 'Clark County Fire Department Training Facility',
  archetype: 'training campus',
  status: 'Under Construction',
  clear: 68,
  rot: 0,
  note: 'The rendering shows the training props: a tower of about five levels with a roof on posts, a burn building of dark ' +
    'corrugated metal modules on a steel grid (two storeys, three in the middle), roof decks with guard rails, an open stair ' +
    'and three large pale panels. Research (notes-F.md): ground broken 18 May 2026 on the old centre\'s site south-west of ' +
    'Tropicana Avenue and Arville Street; the bid listing gives "143,000 sq. ft. podium comprising a three-story parking ' +
    'garage with a two-story training center above", an "8,400 sq. ft. Fire Station Premanufactured", an "11,600 sq. ft. ' +
    'burn tower" and a "27,000 sq. ft. maintenance building", completion 2028. Placed on that lot (map data): the podium ' +
    '(about 78 x 36 m, 19 m) on Tropicana, the fire station at the Arville corner, the maintenance building and the props ' +
    'behind. Layout and sizes from those areas are assumed. Under construction, seven months in: the garage frame with a ' +
    'tower crane, the maintenance building in steel, the props standing, the station pad; hoarding, machines, lights; solid ' +
    'outline. clear is kept small so neighbours across Arville stay; a few old buildings of the demolished centre may still ' +
    'be drawn by the city layer.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: { stone: '#cfcac0', glass: '#38424e', podium: '#c4c0b8' } });
    var PI = Math.PI, uc = R.status === 'uc';
    var Lclad = R.L.shed(7, '#626870', 0, '#ffe8d4'), Lst = R.L.paint('#43474e', .12, '#fff0e0'), Lrail = R.L.paint('#8c9096', .12), Ltop = R.L.concrete(.02, '#55585c');
    var Lwin = R.L.paint('#15181c', .01), Lpanel = R.L.paint('#c6d2e2', .05);

    /* ---- the props: a module of dark corrugated cladding on a steel grid ---- */
    var OX = -132, OY = -108;                                                  // the props stand at the back (south) of the site
    function module(x0, x1, y0, y1, h0, h1, bayW) {
      x0 += OX; x1 += OX; y0 += OY; y1 += OY;
      var ring = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      R.walls(ring, h0, h1, Lclad, h0); R.cap(ring, [], h1, Ltop);
      var fl = 3.4, nb = Math.max(1, Math.round((x1 - x0) / (bayW || 6))), i, f;
      for (i = 0; i <= nb; i++) { var x = x0 + (x1 - x0) * i / nb;                // grid columns on the front and back
        R.member([x, y0 - .15, h0], [x, y0 - .15, h1], .35, .35, Lst); R.member([x, y1 + .15, h0], [x, y1 + .15, h1], .35, .35, Lst); }
      for (f = h0; f <= h1 + .01; f += fl) { R.member([x0, y0 - .2, f], [x1, y0 - .2, f], .3, .4, Lst); R.member([x0, y1 + .2, f], [x1, y1 + .2, f], .3, .4, Lst);
        R.member([x0 - .2, y0, f], [x0 - .2, y1, f], .3, .4, Lst); R.member([x1 + .2, y0, f], [x1 + .2, y1, f], .3, .4, Lst); }
      return ring;
    }
    function rail(pts, h) {            // guard rail: top rail, mid rail, posts
      pts = pts.map(function (p) { return [p[0] + OX, p[1] + OY]; });
      for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1];
        R.member([a[0], a[1], h + 1.1], [b[0], b[1], h + 1.1], .08, .08, Lrail); R.member([a[0], a[1], h + .55], [b[0], b[1], h + .55], .05, .05, Lrail); }
      R.along(pts, 2.4, { start: 0 }).forEach(function (p) { R.member([p.x, p.y, h], [p.x, p.y, h + 1.1], .07, .07, Lrail); });
    }
    function windows(x0, x1, y, h0, h1, every, dark) {   // dark window and door openings on a front face (y = face line)
      x0 += OX; x1 += OX; y += OY;
      for (var f = h0 + 1.1; f < h1 - 1.5; f += 3.4) for (var x = x0 + 2; x < x1 - 1; x += every) if (R.rand() < .7)
        R.box(x, y - .08, f, 1.4, .1, 1.6, 0, dark ? Lwin : R.L.light('#ffcf96', .5));
    }
    var Y0 = 30, Y1 = 42;                                                      // the props' front and back lines
    // the tower: five levels, open sides on the top two, a flat roof on posts
    module(-46, -37, Y0 + 3, Y1, 0, 13.6, 4.5);
    var tw = [[-46, Y0 + 3], [-37, Y0 + 3], [-37, Y1], [-46, Y1]];
    var twO = tw.map(function (p) { return [p[0] + OX, p[1] + OY]; });
    for (var i = 0; i < 4; i++) R.member([twO[i][0], twO[i][1], 13.6], [twO[i][0], twO[i][1], 20.6], .4, .4, Lst);
    R.walls(K.offset(twO, 1.6), 13.6, 17.0, Lclad, 13.6);                       // the enclosed fifth level, set in from the posts
    R.box(-41.5 + OX, Y0 + 7.5 + OY, 20.6, 11.4, 11.4, .55, 0, Lst, Ltop);               // the roof slab on posts
    rail([[-46, Y0 + 3], [-37, Y0 + 3], [-37, Y1], [-46, Y1], [-46, Y0 + 3]], 13.6);
    rail([[-46, Y0 + 3], [-37, Y0 + 3], [-37, Y1], [-46, Y1], [-46, Y0 + 3]], 17.0);
    windows(-46, -37, Y0 + 3, 0, 13.6, 3.6, true);
    // the low wing in front of the tower (two storeys, a roof deck), the three storey middle, the two storey right end
    module(-52, -37, Y0, Y0 + 3, 0, 6.8, 5);
    module(-37, -16, Y0, Y1, 0, 6.8, 5.3);
    module(-16, 6, Y0, Y1, 0, 10.2, 5.5);
    module(6, 30, Y0, Y1, 0, 6.8, 6);
    rail([[-52, Y0], [-37, Y0], [-16, Y0]], 6.8); rail([[-16, Y0], [6, Y0], [6, Y1], [-16, Y1], [-16, Y0]], 10.2); rail([[6, Y0], [30, Y0], [30, Y1], [6, Y1]], 6.8);
    rail([[-16, Y1], [-37, Y1]], 6.8);
    windows(-52, -16, Y0, 0, 6.8, 4.2, true); windows(-16, 6, Y0, 0, 10.2, 3.8, true); windows(6, 13, Y0, 0, 6.8, 3.2, true);
    // three large pale panels and a door on the ground floor at the right end
    for (i = 0; i < 3; i++) R.box(15 + i * 5.2 + OX, Y0 - .1 + OY, .2, 4.6, .12, 3.0, 0, Lpanel, Lpanel);
    R.box(14 + OX, Y0 - .1 + OY, 3.6, 7, .12, 2.6, 0, Lpanel, Lpanel); R.box(24.5 + OX, Y0 - .1 + OY, 3.6, 9, .12, 2.6, 0, Lpanel, Lpanel);
    // the open steel stair up the front to the low roof deck, and a ladder stair at the tower
    function stair(xa, xb, ya, h0, h1) {
      xa += OX; xb += OX; ya += OY;
      [-.6, .6].forEach(function (d) { R.member([xa, ya + d, h0], [xb, ya + d, h1], .2, .35, Lst); });
      R.member([xa, ya, h0 + .02], [xb, ya, h1 + .02], 1.1, .08, R.L.paint('#4a4d52', .05));
      R.member([xa, ya - .6, h0 + 1.0], [xb, ya - .6, h1 + 1.0], .06, .06, Lrail); R.member([xa, ya + .6, h0 + 1.0], [xb, ya + .6, h1 + 1.0], .06, .06, Lrail);
    }
    stair(-30, -21, Y0 - 1.4, 0, 3.4); R.box(-19.6 + OX, Y0 - 1.4 + OY, 3.2, 2.8, 1.8, .2, 0, Lst, Lst); stair(-18.2, -27, Y0 - 1.4, 3.4, 6.8);
    stair(-55, -50, Y0 + 2, 0, 6.8);
    // the burn rooms show a faint warm work light inside one or two openings; site lights on the deck
    R.box(-6 + OX, Y0 - .1 + OY, 1.2, 1.6, .1, 1.8, 0, R.L.light('#ffb070', 1.2)); R.glow(-6 + OX, Y0 - 3 + OY, .2, 5, 4, 0, '#ffb070', .06);

    /* ---- the training yard: concrete apron north of the props, hydrants, two pumpers ---- */
    R.pad(K.rect(-122, -44, 120, 36, 0), { color: '#9c978e', feather: 4 });
    [-160, -130, -100].forEach(function (x) { R.cyl(x, -60, .25, .08, 1.0, 8, R.L.paint('#d8c020', .05)); });
    function engine(x, y, rot) {
      var Lr = R.L.paint('#b51a18', .05), Lw2 = R.L.paint('#e8e8e4', .1), c = Math.cos(rot), s = Math.sin(rot);
      R.box(x, y, .9, 9.5, 2.5, 2.3, rot, Lr, Lw2); R.box(x + c * 4.0, y + s * 4.0, .9, 2.2, 2.5, 2.9, rot, Lr, Lr);
      R.box(x + c * 5.12, y + s * 5.12, 2.3, .05, 2.1, 1.0, rot, R.L.light('#ffe2b8', .4));
      [[3.4, 1.2], [3.4, -1.2], [-2.5, 1.2], [-2.5, -1.2], [-3.9, 1.2], [-3.9, -1.2]].forEach(function (q) { R.box(x + c * q[0] - s * q[1], y + s * q[0] + c * q[1], 0, 1.0, .4, 1.0, rot, Lst, Lst); });
    }
    if (!uc) { engine(-150, -40, 0); engine(-120, -36, PI * .08); }

    /* ---- the podium on Tropicana Avenue: a three level parking garage under a two storey training center ---- */
    var pod = K.rect(-62, 30, 78, 36, 0), PG = 10.2, PT = PG + 9.2;
    if (uc) {
      // seven months in: the garage frame is up to its roof deck, the training floors not begun
      R.frame(pod, 0, PG, { storey: 3.4, cols: 8.5, lights: 4 });
      R.crane(-62, 30, { h: 40, jib: 46, rot: PI * 1.15 });
      R.hoist(-101, 30, 0, PG + 2, PI / 2);
    } else {
      R.tower(pod, PG, { facade: 'parking', kind: 'parking', parapet: 0, plant: 0, albedo: '#cfcac0', roof: 'none' });
      R.tower(pod, PT, { base: PG, facade: 'stone', style: 2, lit: .5, crown: 0, parapet: 1, plant: .6, albedo: '#d6d0c4', wash: .8 });
      R.walls(K.offset(pod, -.4), PG - .2, PG + .5, R.L.paint('#b51a18', .05), PG - .2);
    }
    /* ---- the fire station at the corner (pre-manufactured, apparatus bays to Arville Street) ---- */
    var fs = K.rect(-8, 18, 22, 40, 0);
    if (uc) R.cap(fs, [], .12, R.L.concrete(.03, '#b0aca4'));
    else {
      R.tower(fs, 7.4, { facade: 'stone', lit: .45, crown: 0, parapet: .8, plant: .4, albedo: '#d8d2c6', wash: .8 });
      for (i = 0; i < 3; i++) R.box(3.2, 6 + i * 9, 0, .2, 4.6, 4.6, 0, R.L.paint('#b51a18', .05), R.L.paint('#b51a18', .05));
    }
    /* ---- the maintenance building behind ---- */
    var mb = { x: -60, y: -40, w: 58, d: 40, rot: 0 };
    if (uc) R.shedFrame(mb, 9, { deck: .3, bay: 8, colBay: 12 });
    else R.shed(mb, 9, { color: '#c8c4bc', docks: [1], apron: 14, trailers: 0, skylights: 4 });

    /* ---- works: hoarding along the road, machines, lights; planting; the site ---- */
    if (uc) {
      R.hoarding([[-190, 50], [6, 50], [6, -84]], { open: true, h: 2.4, spacing: 14 });
      R.machine('excavator', -20, -30, .5); R.machine('truck', -10, -50, 2.6); R.machine('loader', -150, 20, 1.3); R.machine('mixer', -110, 20, PI);
      [[-186, 46], [2, -80], [-186, -80]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 14, aim: Math.atan2(-10 - q[1], -90 - q[0]), k: .12 }); });
      for (i = 0; i < 6; i++) R.box(-170 + (i % 3) * 7, 0 + Math.floor(i / 3) * 4, 0, 6, 1.6, .9, 0, R.L.paint('#6e6052', .02), R.L.paint('#8c7a64', .02));
    } else R.parkingLot(K.rect(-150, 20, 70, 40, 0), { lamp: 22, trees: 16, k: .2 });
    R.treeRow([[-188, 53], [4, 53]], 14, 'tree', { h: 6, color: '#5e7234' });
    R.site([[-192, -86], [8, -86], [8, 54], [-192, 54]], { feather: 14, padAlpha: .3, padColor: uc ? '#7a6e5e' : '#8a8070' });
    return R.finish();
  }
});
