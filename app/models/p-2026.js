/* Intermountain Health Southern Nevada Children's Hospital (id 2026), Non-Tourism, Under Construction. Under construction
   this file draws the site as the newest dated sources describe it (notes-status-2026-12-21.md): ground broken at a
   ceremony on the evening of 26 October 2026, opening expected in 2030; no later dated report of the works. So: the
   campus fenced and graded, a first cut of earthworks at the west end of the hospital's footprint, plant, cabins and floodlights; no structure.
   Planned: the finished design below, unchanged. Picture on the site: the logo only.
   Research (notes-F.md): the architects' rendering (_photos/2026/research/sb-hero.jpg) and the hospital's street-level
   rendering (ih-streetlevel.jpg): a long eight storey inpatient building of pale panels with charcoal window bays and thin
   vertical stripes of colour (blue, yellow, red, purple, pink), a dark top floor carrying the logo board, a rounded corner
   tower in buff masonry beside a full-height tower of rainbow glass fins, a lower wing stepping away to the east, a
   curved two storey glass entrance concourse in coloured glass sweeping to an outpatient building with its own colour fin
   tower, the emergency entrance at the west end, surface car parks with shade canopies in front. */
VDMModels.define('2026', {
  name: "Intermountain Health Southern Nevada Children's Hospital",
  archetype: 'hospital',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  offset: [-240, 145],
  note: 'Built from the published renderings (architects Shepley Bulfinch and Gensler): an "eight-story, approximately ' +
    '830,000-sf pediatric hospital and heliport" (architect), "an initial 180-bed inpatient tower" (press, groundbreaking ' +
    '26 October 2026), on "33 acres" of the UNLV research park. Placed on the vacant parcel west of Jim Rogers Way and ' +
    'north of Post Road (the map point stands on its east edge); the exact parcel is not published, so this is assumed, ' +
    'as are the sizes: inpatient building about 150 x 34 m and about 40 m high over a two storey block behind it, the east ' +
    'wing about 80 x 28 m (five floors), the outpatient building about 55 x 55 m (five floors), the entrance facing south ' +
    'as the renderings are lit and framed (mountains to the left). Planned in the record: dashed outline. ' +
    'Under construction (sources in notes-status-2026-12-21.md): the operator\'s newsroom, 2026-10-26, "Breaks Ground", ' +
    'opening "expected to open in 2030"; a television station, 2026-10-26, "broke ground Monday night". No dated source ' +
    'after that describes the works. So the work-site form shows an early site two months in: the campus behind ' +
    'hoarding, mostly graded ground with a first cut of earthworks under the west end of the inpatient building (about 100 x 42 m, size and place assumed), a ramp and wheel tracks, spoil heaps, ' +
    'machines, site cabins and floodlights, a solid outline; no crane, no foundations and no structure. Assumed: that ' +
    'earthworks have begun (no source describes the ground since the ceremony).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff2e2', material: { stone: '#e2d8c6', glass: '#30404e', coat: .3, light: '#fff0de', podium: '#d6ccba' } });
    var PI = Math.PI, i, a, uc = R.status === 'uc';
    var lot = [[-200, -200], [210, -200], [200, -85], [160, 15], [155, 200], [-200, 200]];

    if (uc) {
      /* ---- the site two months after the groundbreaking (26 October 2026): graded, earthworks begun, no structure ---- */
      R.pad(K.offset(lot, 6), { color: '#a8947a', feather: 14, alpha: .6 });
      // the yard (cabins, stacks) from the kit; its own pit is kept tiny under the dig drawn below, since one big flat quad
      // cannot follow the land and stood proud of it (a long false shadow)
      R.worksite(K.rect(-13, 12.5, 267, 150, 0), { stage: 'excavation', slab: .0004, rot: 0, cabins: 4, stacks: 6, machines: 2, hoarding: false, outline: false, lights: false });
      /* earthworks as ground tints only (anything standing proud of the land throws a long false shadow in the low sun):
         an irregular, round-cornered outline; a lighter band of freshly cut slope round the rim, a mid tone, a darker
         floor with soft patches; the ramp a lighter tongue; wheel tracks to it */
      var blob = function (cx, cy, w, d, jit) { var pts = [], n = 56, k;
        for (k = 0; k < n; k++) { var a = k / n * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
          var ex = Math.sign(ca) * Math.pow(Math.abs(ca), .4), ey = Math.sign(sa) * Math.pow(Math.abs(sa), .4), j = 1 + (R.rand() - .5) * jit;
          pts.push([cx + ex * w / 2 * j, cy + ey * d / 2 * j]); }
        for (var pass = 0; pass < 2; pass++) pts = pts.map(function (p, q) { var a0 = pts[(q + n - 1) % n], b0 = pts[(q + 1) % n];
          return [(a0[0] + 2 * p[0] + b0[0]) / 4, (a0[1] + 2 * p[1] + b0[1]) / 4]; });
        return K.orient(pts, true); };
      var strip = function (path, w) { var L = [], Rt = [], k;
        for (k = 0; k < path.length; k++) { var a0 = path[Math.max(0, k - 1)], b0 = path[Math.min(path.length - 1, k + 1)], dx = b0[0] - a0[0], dy = b0[1] - a0[1], l = Math.hypot(dx, dy) || 1;
          L.push([path[k][0] - dy / l * w / 2, path[k][1] + dx / l * w / 2]); Rt.push([path[k][0] + dy / l * w / 2, path[k][1] - dx / l * w / 2]); }
        return K.orient(L.concat(Rt.reverse()), true); };
      var dig = function (cx, cy, w, d, ramp, tracks) {
        tracks.forEach(function (t) { R.pad(strip(t, 2.4), { color: '#6a5846', feather: 1.2, alpha: .55, y: -.012 }); });
        R.pad(blob(cx, cy, w + 10, d + 10, .08), { color: '#c8ae8a', feather: 4, alpha: .8, y: -.026 });      // fresh cut rim
        R.pad(blob(cx, cy, w, d, .07), { color: '#7c6650', feather: 5, alpha: .8, y: -.022 });                // the slopes
        R.pad(blob(cx, cy, w - 12, d - 12, .1), { color: '#56463a', feather: 7, alpha: .85, y: -.018 });       // the floor
        for (var k = 0; k < 4; k++) { var px = cx + (R.rand() - .5) * (w - 24), py = cy + (R.rand() - .5) * (d - 24);
          R.pad(blob(px, py, 10 + R.rand() * 14, 6 + R.rand() * 10, .2), { color: R.rand() < .5 ? '#4a3c30' : '#64523f', feather: 5, alpha: .5, y: -.014 }); }
        R.pad(strip(ramp, 7), { color: '#bea684', feather: 3.5, alpha: .9, y: -.008 });                       // the ramp
      };
      // two months after the ceremony: mostly graded ground with a first cut, about 100 x 42 m, under the west end of the
      // inpatient building (size and place assumed), the ramp at its east end, tracks in from the south
      dig(-60, 5, 100, 42, [[8, 0], [-6, 1], [-20, 3]], [[[18, -200], [21, -130], [16, -60], [10, -10], [9, -1]], [[22, -200], [25, -130], [20, -60], [14, -10], [12, 1]]]);
      [[-170, -150, 150], [-170, -120, 150], [-60, 120, 180], [-60, 150, 180]].forEach(function (g) {   // roller passes on the graded ground
        R.pad(strip([[g[0], g[1]], [g[0] + g[2], g[1] + 4]], 9), { color: '#b4a084', feather: 4, alpha: .25, y: -.034 }); });
      [[-90, 30, .3, 'excavator'], [-20, 5, 2.4, 'excavator'], [10, 45, 1.2, 'excavator'], [-60, -50, 0, 'truck'], [60, -40, 2.8, 'truck'],
        [80, 60, 1.6, 'truck'], [-150, -90, .6, 'roller'], [100, -120, 2, 'loader'], [-120, 120, 1, 'loader'], [20, -110, .2, 'roller']]
        .forEach(function (m) { R.machine(m[3], m[0], m[1], m[2]); });
      [[95, 110, 9], [-160, 150, 7], [120, 40, 6], [-170, 60, 5]].forEach(function (sp) {   // spoil heaps from the dig
        R.lathe(sp[0], sp[1], [[sp[2], .1], [sp[2] * .6, 1.8], [.4, 2.5]], 14, R.L.concrete(.01, '#7e6a54')); });
      [[-190, -190], [200, -190], [150, 190], [-190, 190], [0, -80]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 14, aim: Math.atan2(20 - q[1], -45 - q[0]), k: .1 }); });
      R.hoarding(K.offset(lot, .5), { h: 2.4, spacing: 20 });
      R.site(lot, { feather: 20, padAlpha: .3, padColor: '#8a8070' });
      var res = R.finish(); res.masks = [lot.slice()];   // the graded campus: no desert scrub inside the hoarding
      return res;
    }
    var Lch = R.L.concrete(.08, '#4a4646'), Lcap = R.L.concrete(.04, '#cfc6b6'), Lbr = R.L.concrete(.16, '#b49a7c');
    var COL = ['#2f6fd8', '#f2c21c', '#e0303a', '#7c3cb4', '#e45a9c', '#22a6b8', '#f28a1c'];
    // charcoal window bays and thin colour stripes on a face from A to B (data points), floors y0..y1
    function dress(A, B, y0, y1, bay) {
      var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ex = dx / L, ey = dy / L, nx = ey, ny = -ex, rot = Math.atan2(dy, dx);
      for (var t = bay / 2; t < L - 2; t += bay) {
        var px = A[0] + ex * t + nx * .25, py = A[1] + ey * t + ny * .25;
        R.box(px, py, y0, bay * .42, .4, y1 - y0, rot, Lch, Lcap);
        for (var k = 0; k < 3; k++) { if (R.rand() < .35) continue; var off = (R.rand() - .5) * bay * .9, c = COL[Math.floor(R.rand() * COL.length)], h0 = y0 + R.rand() * (y1 - y0) * .3;
          R.box(px + ex * off + nx * .25, py + ey * off + ny * .25, h0, .45, .3, (y1 - h0) * (.55 + .45 * R.rand()), rot, R.L.paint(c, .05), R.L.paint(c, .1)); }
      }
    }

    /* ---- the inpatient building: eight storeys, the dark top floor with the logo board ---- */
    var main = K.rect(-45, 2, 150, 34, 0), HT = 35.6;
    R.tower(main, HT, { facade: 'stone', style: 2, lit: .45, crown: 0, parapet: .6, plant: 0, albedo: '#e4dac8', wash: .7, roof: 'none' });
    R.walls(K.offset(main, .8), HT, HT + 5.2, R.facade('plain', { H: 5.2, albedo: '#5a5654' }), HT);
    R.cap(K.offset(main, .8), [], HT + 5.2, R.L.roof(.15, 0, false, 2));
    R.walls(K.rect(-45, 2, 152, 36, 0), HT - .4, HT + .2, Lcap, HT - .4);
    dress([-120, -15.4], [30, -15.4], 6.2, HT - 1, 9.4);
    dress([30, 19.4], [-120, 19.4], 6.2, HT - 1, 9.4);
    R.walls(K.offset(main, -.3), 0, 5.8, R.facade('glass', { H: 5.8, lit: .85, albedo: '#34424e', light: '#ffeed8' }), 0);
    R.box(-112, -16.8, HT + .4, 30, .4, 4.4, 0, R.L.paint('#2a2466', .05), Lcap);
    R.sign(-112, -17.2, HT + 1.0, 28, 3.0, 0, { name: 'INTERMOUNTAIN CHILDRENS HEALTH', color: '#ffffff', k: 1.1 });
    R.helipad(-60, 2, 11, HT + 5.25);
    R.member([-72, 15, HT + 5.2], [-72, 15, HT + 9], .2, .2, R.L.paint('#d8d8d8', .1));
    // the two storey diagnostic block behind it
    R.tower(K.rect(-45, 55, 150, 72, 0), 11, { facade: 'stone', style: 2, lit: .4, crown: 0, parapet: 1, plant: .7, albedo: '#ddd2bf', wash: .7 });
    // the emergency entrance at the west end: a canopy with the red name
    R.canopy(K.rect(-90, -25, 34, 12, 0), 5.0, 5.8, { color: '#ffffff', soffit: .8, pool: .25 });
    R.sign(-90, -31.2, 6.1, 22, 1.6, 0, { name: 'CHILDRENS EMERGENCY', color: '#ff3030', k: 1.3, style: 'letters' });

    /* ---- the rounded masonry corner tower and the rainbow fin tower beside it ---- */
    R.lathe(36, -5, [[13, 0], [13, HT + 2]], 28, R.facade('stone', { H: HT + 2, lit: .5, albedo: '#b89c7e', wash: .8, style: 2 }));
    R.cyl(36, -5, 13.4, HT + 2, HT + 3, 28, Lbr, R.L.roof(.2));
    R.box(36, -18.6, HT - 3.6, 14, .4, 2.6, 0, R.L.paint('#3a3838', .1), Lcap);
    R.sign(36, -19, HT - 3.2, 12, 1.8, 0, { name: 'INPATIENT TOWER', color: '#ffffff', k: .9 });
    var fx0 = 50, fx1 = 64;
    R.box((fx0 + fx1) / 2, -5, 0, fx1 - fx0, 22, HT + 4, 0, R.facade('glass', { H: HT + 4, lit: .7, albedo: '#34424e', light: '#fff0e0' }), R.L.roof(.2));
    for (i = 0; i < 16; i++) { var c = COL[i % COL.length], x = fx0 + .5 + i * (fx1 - fx0 - 1) / 15;
      R.box(x, -16.4, 1.0, .5, 1.4, HT + 2.6, 0, R.L.paint(c, .05), R.L.paint(c, .05)); }

    /* ---- the east wing: five floors, stepping back ---- */
    var ew = K.rect(106, 15, 82, 28, .12);
    R.tower(ew, 24.6, { facade: 'stone', style: 2, lit: .45, crown: 0, parapet: .8, plant: .5, albedo: '#e4dac8', wash: .7 });
    var c12 = Math.cos(.12), s12 = Math.sin(.12);
    dress([106 - 41 * c12 + 14 * s12, 15 - 41 * s12 - 14 * c12], [106 + 41 * c12 + 14 * s12, 15 + 41 * s12 - 14 * c12], 6.2, 23.6, 9.4);

    /* ---- the outpatient building and its colour fin tower ---- */
    var op = K.rect(148, -75, 54, 54, 0);
    R.tower(op, 24.6, { facade: 'stone', style: 2, lit: .45, crown: 0, parapet: .8, plant: .6, albedo: '#e4dac8', wash: .7 });
    dress([121, -102.4], [175, -102.4], 6.2, 23.6, 9.4);
    R.box(118, -93, 0, 4, 16, 27, 0, Lbr, Lcap);
    for (i = 0; i < 10; i++) { c = COL[(i + 3) % COL.length]; R.box(115.6, -100 + i * 1.5, 1, 1.2, .4, 24, PI / 2, R.L.paint(c, .05), R.L.paint(c, .05)); }

    /* ---- the curved two storey entrance concourse of coloured glass ---- */
    var arcO = [], arcI = [];
    for (i = 0; i <= 18; i++) { a = PI * 1.02 + PI * .42 * i / 18; arcO.push([90 + Math.cos(a) * 60, 5 + Math.sin(a) * 62]); arcI.push([90 + Math.cos(a) * 46, 5 + Math.sin(a) * 48]); }
    var conc = K.orient(arcO.concat(arcI.slice().reverse()), true);
    R.walls(conc, 0, 9.4, R.facade('glass', { H: 9.4, lit: .9, coat: .25, albedo: '#3a4652', light: '#ffeedd' }), 0);
    R.walls(K.offset(conc, -.4), 9.4, 10.6, Lcap, 9.4); R.cap(K.offset(conc, -.4), [], 10.6, R.L.roof(.15));
    for (i = 1; i < 18; i++) { var p = arcO[i]; c = COL[i % COL.length]; R.box(p[0], p[1], .5, .5, .5, 8.6, 0, R.L.paint(c, .05), R.L.paint(c, .05)); }
    R.canopy(K.rect(64, -49, 30, 10, -.5), 4.8, 5.5, { color: '#ffffff', soffit: .8, pool: .25 });

    /* ---- the front: drop-off loop, car parks with blue shade canopies, planting ---- */
    var loop = []; for (i = 0; i <= 32; i++) { a = i / 32 * 2 * PI; loop.push([50 + Math.cos(a) * 30, -73 + Math.sin(a) * 16]); }
    R.road(loop, 8, { lanes: 0, kerb: true });
    R.lawn(K.circle(50, -73, 22, 28).map(function (q) { return [q[0], -73 + (q[1] + 73) * .5]; }), [], .2, '#5a6e3e');
    R.trees([[35, -73], [50, -73], [65, -73]], 'palm', { h: 9 });
    R.road([[50, -89], [50, -195]], 12, { lanes: 2, lamps: 30, light: '#ffe2c0' });
    R.parkingLot(K.rect(-70, -99, 170, 80, 0), { lamp: 28, trees: 22, k: .18 });
    R.parkingLot(K.rect(-70, -167, 170, 44, 0), { lamp: 28, trees: 22, k: .18 });
    R.parkingLot(K.rect(130, -157, 120, 60, 0), { lamp: 28, trees: 20, k: .18 });
    for (i = 0; i < 3; i++) { var sy = -121 + i * 22; R.box(-70, sy, 3.2, 156, 6, .25, 0, R.L.paint('#56709a', .04), R.L.paint('#56709a', .04));
      for (var xx = -146; xx <= 6; xx += 16) R.member([xx, sy, 0], [xx, sy, 3.2], .25, .25, R.L.paint('#d8d8d8', .08)); }
    R.parkingLot(K.rect(-163, 40, 62, 170, 0), { lamp: 28, trees: 22, k: .18 });   // staff parking west of the hospital
    R.treeRow([[-180, -193], [200, -193]], 16, 'palm', { h: 10 });
    R.trees([[-132, -33], [4, -33], [120, -35], [180, -115], [-160, 15], [-160, 85]], 'tree', { h: 6.5, color: '#6e7e3c' });
    R.site(lot, { feather: 20, padAlpha: .3, padColor: '#8a8070' });
    return R.finish();
  }
});
