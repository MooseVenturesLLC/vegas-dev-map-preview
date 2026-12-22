/* Pickleball Resort (id 3042), Non-Tourism, Under Construction. Picture: _photos/3042/hero.jpg (the floor plan, no
   rendering: one rectangular hall 360 x 150 ft on a 36 ft column grid, 18 courts 62 x 32 ft and a 70 x 30 ft show court,
   spectator seating, a lobby with reception and pro shop, kitchen, flex room and office on the long front, a mezzanine with
   workout space and locker rooms; 51,696 sq ft in all). */
VDMModels.define('3042', {
  name: 'Pickleball Resort',
  archetype: 'industrial shed (indoor sports hall)',
  status: 'Under Construction',
  clear: 0,
  rot: 90,
  offset: [-75, 0],
  note: 'The only picture is the floor plan, so the hall is built from it: 360 x 150 ft (about 110 x 46 m) on ten 36 ft bays, ' +
    '18 courts and a show court inside (the record: a franchise of The Flying Pickle, whose Idaho club is an 18-court hall ' +
    'with a kitchen, lounges and a shop). Placed from the map data on the vacant land west of Falcon Ridge Parkway, south of ' +
    'Hardy Way, its long side north-south and the entrance (the plan\'s lobby, pro shop and kitchen side) facing the ' +
    'parkway with the car park in front. Assumed: a pre-engineered metal hall about 9.5 m to the eaves with a band of ' +
    'translucent panels high on the walls, a taller glazed entry bay with a canopy; the look of the walls and entry is ' +
    'assumed (no rendering is published). Under construction: early works (the record gives completion in Q4 2028): ' +
    'the graded lot with the first slab, formwork, materials, site cabins, machines, lights and hoarding, a solid outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'precast' });
    /* a truck-mounted mobile crane (the kit has only tower cranes): carrier, outriggers, slewing cab, a telescopic boom at an
       angle with its hook line, an amber beacon. (x, y) carrier centre, rot = boom direction, len = boom length, ang = degrees */
    function mobileCrane(R, x, y, rot, ang, len) {
      var c = Math.cos(rot), s = Math.sin(rot), Y = R.L.paint('#d8a418', .06), Dk = R.L.paint('#2a2a2c', .02), W = R.L.paint('#d8d8d4', .04);
      R.box(x, y, .5, 12, 2.8, 1.4, rot, Y, Y);
      [-4.4, -1.6, 1.6, 4.4].forEach(function (u) { [-1.2, 1.2].forEach(function (v) { R.box(x + u * c - v * s, y + u * s + v * c, 0, 1.2, .5, 1.1, rot, Dk, Dk); }); });
      [-4.6, 4.6].forEach(function (u) { [-1, 1].forEach(function (sd) { var px = x + u * c - sd * 3.2 * s, py = y + u * s + sd * 3.2 * c;
        R.member([x + u * c, y + u * s, .9], [px, py, .9], .4, .35, Y); R.box(px, py, 0, .9, .9, .25, rot, Dk, Dk); }); });
      R.box(x - 4.8 * c, y - 4.8 * s, 1.9, 2.2, 2.6, 1.9, rot, W, W);
      R.box(x - 1.5 * c, y - 1.5 * s, 1.9, 3.2, 2.4, 1.6, rot, Y, Y);
      var a = ang * Math.PI / 180, bx = x - 2.5 * c, by = y - 2.5 * s, bh = 3.4, tx = bx + c * len * Math.cos(a), ty = by + s * len * Math.cos(a), th = bh + len * Math.sin(a);
      R.member([bx, by, bh], [bx + c * len * .55 * Math.cos(a), by + s * len * .55 * Math.cos(a), bh + len * .55 * Math.sin(a)], 1.3, 1.3, Y);
      R.member([bx + c * len * .5 * Math.cos(a), by + s * len * .5 * Math.cos(a), bh + len * .5 * Math.sin(a)], [tx, ty, th], .85, .85, Y);
      R.member([tx, ty, th], [tx, ty, Math.max(2, th - 18)], .06, .06, R.L.paint('#888', .02));
      R.box(tx, ty, Math.max(2, th - 18) - 1, .8, .8, 1, rot, Y, Y);
      R.box(tx, ty, th + .2, .35, .35, .3, rot, R.L.red(3), R.L.red(3));
      R.box(x - 1.5 * c, y - 1.5 * s, 3.55, .25, .25, .18, rot, R.look(7, '#ffa020', 2.4, 1.1, R.rand()));
    }

    var PI = Math.PI, uc = R.status === 'uc', W = 109.7, D = 45.7, bay = W / 10, H = 9.5;
    var x0 = -W / 2, xc = x0 + 4 * bay;                                    // under construction: west four bays bare steel, east six clad

    if (uc) {
      /* under construction, early works (the record gives completion in Q4 2028): the graded lot, the first slab poured over
         part of the hall's footprint with formwork and rebar on the rest, materials, site cabins, machines, lights, hoarding */
      R.worksite(K.rect(0, -8, 132, 82, 0), { stage: 'slab', slab: .5, rot: 0, outline: false });
    } else {
    /* ---- the hall ---- */
      var hallAll = K.rect(0, 0, W, D, 0), hallE = K.rect((xc + W / 2) / 2, 0, W / 2 - xc, D, 0), hallW = { x: (x0 + xc) / 2, y: 0, w: xc - x0, d: D, rot: 0 };
      R.shed(hallAll, H, { color: '#c9ccd0', docks: [], skylights: uc ? 8 : 14, plant: .12, clere: .9, light: '#ffe2bc' });

      /* ---- the entry: a taller glazed bay on the south face at the lobby, a canopy, the pro shop windows ---- */
      var ex = x0 + 6.5 * bay, ey = -D / 2;
      var entry = K.rect(ex, ey + 4, 2 * bay, 9, 0);
      R.walls(entry, 0, H + 3.2, R.facade('glass', { H: H + 3.2, lit: .8, albedo: '#2a3440', coat: .2, light: '#ffe6c8', fb: 0 }), 0);
      R.walls(K.offset(entry, -.2), H + 1.2, H + 3.4, R.L.mat('#e8e6e2'), H + 1.2);
      R.cap(K.offset(entry, -.2), [], H + 3.4, R.L.roof(.3, 0));
      R.canopy(K.rect(ex, ey - 2.6, 2 * bay - 2, 5.2, 0), 3.6, 4.2, { color: '#ffe6c8', soffit: .7, pool: .22 });
      // the pro shop and kitchen windows along the front (a strip of glazing at the foot of the wall)
      R.walls([[ex - 3 * bay, ey - .08], [ex - bay - .5, ey - .08]], .4, 3.0, R.L.light('#ffdcb0', .3), 0, 0, true);
      R.walls([[ex + bay + .5, ey - .08], [ex + 2.2 * bay, ey - .08]], .4, 3.0, R.L.light('#ffdcb0', .26), 0, 0, true);

      /* ---- the car park, the drive, planting ---- */
      R.parkingLot(K.rect(0, -D / 2 - 26, 104, 32, 0), { lamp: 30, trees: 18 });
      R.lawn(K.rect(0, -D / 2 - 5, W + 12, 6, 0), [], .1, '#4a6236');
      R.trees([[-W / 2 - 8, -D / 2 - 14], [W / 2 + 8, -D / 2 - 14], [-W / 2 - 8, 10], [W / 2 + 8, 10]], 'tree', { h: 6 });
      R.trees([[ex - bay - 2, ey - 8], [ex + bay + 2, ey - 8]], 'palm', { h: 9 });

    }
    R.site(K.rect(0, -12, 156, 108, 0), { pad: false });
    var res = R.finish(); res.masks = [K.rect(0, -12, 150, 102, 0)];   // the graded site: no desert scrub inside the hoarding
    return res;
  }
});
