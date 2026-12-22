/* Campus for Hope (id 2054), Non-Tourism, Under Construction. Pictures: _photos/2054/hero.png (the entry plaza: brick
   paving, a steel pergola whose roof is a row of tilted dark panels, a terracotta sign wall reading CAMPUS FOR HOPE, behind
   it two and three storey terracotta buildings with arched arcades on the ground floor and iron fencing, trees),
   _photos/2054/gallery-1.jpg (the ground level site plan, north up: intake, security and volunteer buildings and a
   welcoming pavilion at the west entrance, a detox building to the north-west, medical, gym, a mall and two
   transformational services buildings round a central walk, a child development centre to the south-west, two residential
   wings round a garden to the south, a chapel, and a large dining hall with a warehouse and kennel to the east; parking
   along the north). */
VDMModels.define('2054', {
  name: 'Campus for Hope',
  archetype: 'campus (transitional housing and services)',
  status: 'Under Construction',
  clear: 240,
  rot: 0,
  note: 'Laid out from the site plan (north up) at an assumed scale of about 0.4 m per plan pixel, which makes the campus ' +
    'about 420 x 220 m and the transformational services buildings about 80 x 36 m. Each building is drawn where the plan ' +
    'shows it; heights are assumed (two or three storeys, about 7 to 12 m; the warehouse a 10 m shed; the gym 10 m). ' +
    'Materials from the entry rendering: terracotta walls with arched ground floor arcades, cream accents, the steel ' +
    'pergola with tilted dark panels, the sign wall, brick paving. Placed on the state land south of Charleston Boulevard ' +
    'and west of Jones Boulevard (the press: "26-acre, 900-bed"; the Experience Center "near Charleston and Jones"). Under ' +
    'construction, as it stands at the start of works (late 2026 into 2027): the site cleared and graded, the first phase ' +
    '(intake, medical, the north services buildings, the dining hall and warehouse) on foundations with a first frame, ' +
    'the parking along Charleston, two cranes, hoarding, machines; the finished campus shows with bench token planned.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c4', material: { stone: '#a8603f', light: '#ffe2c4', podium: '#b86a48', glass: '#3a4048' } });
    var PI = Math.PI, uc = R.status === 'uc', sc = .4, i;
    function P(px, py) { return [(px - 560) * sc, -(py - 430) * sc - 100]; }   // the plan's top edge sits about 30 m south of Charleston Boulevard
    function poly(list) { return K.orient(list.map(function (q) { return P(q[0], q[1]); }), true); }
    function box(x0, y0, x1, y1) { return poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); }
    var Lcream = R.L.concrete(.18, '#e2c8a0');

    /* a terracotta building: stone facade, cream parapet band; arcade = the edge index that gets ground floor arches */
    function bldg(ring, H, o) {
      o = o || {};
      if (uc) { R.pad(K.offset(ring, -3), { color: '#a08c72', feather: 5 });
        if (o.p1) { var ws = R.worksite(ring, { stage: o.dig ? 'excavation' : 'slab', slab: .8, cabins: 0, stacks: 2, machines: 0, hoarding: false, outline: false, lights: false });
          if (!o.dig) R.frame(ws.slab, .35, .35 + 3.8, { storey: 3.8, cols: 7.5, lights: 2, net: false }); }
        return; }
      R.tower(ring, H, { facade: 'stone', lit: o.lit == null ? .55 : o.lit, crown: 0, parapet: 1, plant: .5, albedo: o.albedo || '#b0654a', wash: 1.6, style: o.style || 0 });
      R.walls(K.offset(ring, -.12), H + .2, H + 1.0, Lcream, H);
      (o.arcade || []).forEach(function (ei) { arcade(ring[ei], ring[(ei + 1) % ring.length]); });
    }
    /* arched openings along a wall: dark recess with a round head, cream piers between */
    function arcade(a, b) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ex = dx / l, ey = dy / l, nx = ey, ny = -ex, n = Math.floor((l - 4) / 4.6);
      var Ld = R.L.light('#ffcf9a', .35);
      for (var k = 0; k < n; k++) { var t = (l - n * 4.6) / 2 + (k + .5) * 4.6, cx = a[0] + ex * t + nx * .08, cy = a[1] + ey * t + ny * .08, pts = [];
        pts.push([[cx - ex * 1.6, cy - ey * 1.6], 0]); pts.push([[cx + ex * 1.6, cy + ey * 1.6], 0]);
        for (var j = 0; j <= 6; j++) { var an = j / 6 * PI; pts.push([[cx + ex * 1.6 * Math.cos(an), cy + ey * 1.6 * Math.cos(an)], 2.6 + 1.6 * Math.sin(an)]); }
        R.facePoly(pts, Ld); }
    }

    /* ---- the buildings, west to east ---- */
    bldg(box(85, 205, 135, 290), 8, { albedo: '#9a3e5a' });                                                  // volunteer
    bldg(poly([[55, 290], [140, 290], [140, 222], [185, 222], [185, 352], [55, 352]]), 8.5, { arcade: [0], p1: true });   // intake and security
    bldg(box(92, 45, 225, 100), 8, { albedo: '#b8a0c8', lit: .5 });                                          // detox
    bldg(box(295, 185, 470, 240), 9, { albedo: '#d8c4a4', lit: .5, p1: true, dig: true });                                        // medical
    if (!uc) R.tower(box(597, 190, 700, 265), 11, { facade: 'stone', lit: .3, crown: 0, parapet: 1, plant: .6, albedo: '#c8b498', wash: 1 });   // gym
    bldg(poly([[540, 268], [615, 268], [642, 318], [592, 356], [540, 356]]), 9, { albedo: '#8a4a6a', arcade: [4] });   // mall
    bldg(box(215, 268, 410, 358), 12, { arcade: [0], p1: true });                                                      // transformational services (north)
    bldg(box(440, 268, 538, 358), 12, { arcade: [0] });
    bldg(box(297, 398, 495, 488), 12, { arcade: [2] });                                         // transformational services (south)
    bldg(poly([[68, 385], [268, 385], [268, 440], [195, 440], [195, 515], [68, 515]]), 7, { albedo: '#c08a4e' });   // child development centre
    bldg(box(532, 398, 606, 442), 10.5, { albedo: '#c89a5a', arcade: [0] });                                 // residential
    var rw = P(640, 462); bldg(K.rect(rw[0], rw[1], 46, 18, -PI / 3), 10.5, { albedo: '#c89a5a' });
    var rs = P(578, 580); bldg(K.rect(rs[0], rs[1], 70, 18, -PI * .3), 10.5, { albedo: '#c89a5a' });   // residential (south wing)
    var ch = P(738, 410); if (!uc) R.tower(K.rect(ch[0], ch[1], 16, 14, PI / 6), 7, { facade: 'stone', lit: .6, crown: 0, parapet: .6, plant: 0, albedo: '#e8dcc8' });
    if (!uc) R.box(ch[0] + 4, ch[1] + 3, 7, 3, 3, 9, PI / 6, R.facade('stone', { H: 9, lit: .2, albedo: '#e8dcc8' }), R.L.concrete(.1, '#e8dcc8'));   // chapel tower
    // dining hall, warehouse and kennel
    bldg(poly([[730, 215], [790, 192], [862, 192], [862, 382], [762, 382], [730, 300]]), 9, { albedo: '#c89048', lit: .6, arcade: [5] });
    if (uc) { R.worksite(box(862, 192, 1000, 440), { stage: 'footings', cabins: 2, machines: 1, hoarding: false, outline: false }); R.shedFrame(box(880, 200, 1000, 330), 10, { deck: 0 }); }
    else R.shed(box(862, 192, 1000, 440), 10, { docks: [1], color: '#b8a690', trailers: .3, apron: 20, skylights: 10 });
    if (!uc) R.tower(box(820, 382, 862, 442), 5, { facade: 'stone', lit: .35, crown: 0, parapet: .6, plant: .3, albedo: '#8a6a4a' });

    if (!uc) {
    /* ---- the welcoming pavilion: steel pergola with a row of tilted dark panels, the sign wall, the brick plaza ---- */
    var pv = P(226, 372), Lst = R.L.paint('#7a7c80', .06), Lpan = R.L.paint('#3a3a3e', .04);
    R.deck(K.rect(pv[0] - 6, pv[1] - 2, 46, 26, 0), [], .1, .02, '#8a5640');
    for (i = 0; i < 5; i++) for (var j = 0; j < 3; j++) R.member([pv[0] - 16 + i * 8, pv[1] - 7 + j * 7, .1], [pv[0] - 16 + i * 8, pv[1] - 7 + j * 7, 5.2], .25, .25, Lst);
    for (j = 0; j < 3; j++) R.member([pv[0] - 18, pv[1] - 7 + j * 7, 5.2], [pv[0] + 18, pv[1] - 7 + j * 7, 5.2], .2, .35, Lst);
    for (i = 0; i < 6; i++) { var px0 = pv[0] - 17 + i * 6.6;
      R.facePoly([[[px0, pv[1] - 8.5], 5.2], [[px0 + 5.8, pv[1] - 8.5], 5.2], [[px0 + 5.8, pv[1] + 8.5], 7.6], [[px0, pv[1] + 8.5], 7.6]], Lpan);
      R.facePoly([[[px0, pv[1] + 8.5], 7.45], [[px0 + 5.8, pv[1] + 8.5], 7.45], [[px0 + 5.8, pv[1] - 8.5], 5.05], [[px0, pv[1] - 8.5], 5.05]], R.L.light('#ffe6c8', .12)); }
    R.glow(pv[0], pv[1], .3, 20, 12, 0, '#ffd8a8', .14);
    var sw = [pv[0] - 6, pv[1] + 14];
    R.box(sw[0], sw[1], 0, 15, 1.2, 4.2, 0, R.facade('plain', { H: 4.2, albedo: '#c87a50', color: '#ffd8b0' }), R.L.concrete(.1, '#c87a50'));
    R.sign(sw[0], sw[1] - .62, 1.0, 12, 2.4, 0, { name: 'CAMPUS FOR HOPE', color: '#fff0e0', k: .9 });
    R.trees([[pv[0] - 26, pv[1] - 10], [pv[0] + 24, pv[1] + 12], [pv[0] - 20, pv[1] + 16], [pv[0] + 22, pv[1] - 14]], 'tree', { h: 8, color: '#5a7038' });

    /* ---- the central walk, gardens, the court, parking along the north ---- */
    R.drive([P(190, 378), P(700, 378)], 8, .08);
    R.lawn(poly([[640, 480], [760, 470], [860, 520], [980, 520], [980, 600], [700, 640], [620, 560]]), [], .1, '#3f5a34');
    R.trees([P(680, 500), P(720, 530), P(780, 520), P(820, 560), P(900, 545), P(700, 590), P(250, 370), P(430, 375), P(620, 372), P(290, 500), P(470, 500)], 'tree', { h: 7 });
    R.cap(box(480, 190, 580, 240), [], .1, R.L.turf('#4a6a8a', .5));
    // the planting the plan shows: tree rows along the walks and round the buildings, a grove in the south garden
    R.treeRow([P(200, 392), P(700, 392)], 11, 'tree', { h: 6.5 });
    R.treeRow([P(200, 258), P(560, 258)], 12, 'tree', { h: 6 });
    R.treeRow([P(290, 500), P(500, 500)], 12, 'tree', { h: 6 });
    R.treeRow([P(40, 380), P(40, 525)], 12, 'tree', { h: 7 });
    for (i = 0; i < 26; i++) { var gx = 650 + R.rand() * 380, gy = 470 + R.rand() * 110; if (gy > 600 - (gx - 650) * .05) continue; var g = P(gx, gy); R.tree(g[0], g[1], { h: 6 + R.rand() * 3 }); }
    R.drive([P(560, 470), P(620, 540), P(700, 560), P(800, 520), P(900, 500)], 3, .09);
    R.parkingLot(box(260, 60, 1060, 170), { lamp: 30, trees: 26 });
    R.parkingLot(box(0, 40, 75, 290), { lamp: 28 });

    }
    // the parking along Charleston Boulevard (built first, it serves the works now)
    if (uc) R.parkingLot(box(260, 60, 1060, 170), { lamp: 30 });

    /* ---- the works ---- */
    if (uc) {
      // construction began at the turn of 2026 and 2027 (the operator: "Either in December of this year, or January of
      // 2027"): the site cleared and graded, the first phase on foundations, two cranes, the information centre by the corner
      var c1 = P(330, 300), c2 = P(800, 300);
      R.crane(c1[0], c1[1], { h: 34, jib: 45, rot: PI * .15 }); R.crane(c2[0], c2[1], { h: 30, jib: 50, rot: PI * .8, color: '#d8d8d4' });
      var bnd = poly([[40, 190], [1075, 190], [1075, 520], [1020, 585], [830, 600], [770, 700], [580, 700], [500, 560], [300, 545], [40, 530]]);
      R.hoarding(bnd, { h: 2.4, spacing: 18 });
      [P(300, 440), P(560, 520), P(700, 300), P(950, 470)].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, aim: Math.atan2(-q[1] - 120, -q[0]), k: .1 }); });
      [[P(350, 520), .3, 'excavator'], [P(560, 640), 1.2, 'truck'], [P(470, 380), 2.4, 'loader'], [P(640, 450), 0, 'roller'], [P(900, 560), 2, 'excavator'], [P(200, 460), .8, 'truck']].forEach(function (m) { R.machine(m[2], m[0][0], m[0][1], m[1]); });
      [[P(640, 600), 16], [P(980, 540), 12]].forEach(function (sp) { R.lathe(sp[0][0], sp[0][1], [[sp[1], .1], [sp[1] * .5, 4], [.5, 5]], 14, R.L.concrete(.01, '#9a8268')); });
      var ec = [170, -8]; R.tower(K.rect(ec[0], ec[1], 22, 12, 0), 5, { facade: 'glass', lit: .8, crown: 0, parapet: .6, plant: .3 });   // the Experience Center near Charleston and Jones
    }
    R.site(poly([[40, 190], [1075, 190], [1075, 520], [1020, 585], [830, 600], [770, 700], [580, 700], [500, 560], [300, 545], [40, 530]]), { feather: 18, padColor: '#25231e' });
    return R.finish();
  }
});
