/* Amara Golf Club (id 2063), Non-Tourism, Under Construction. Picture: _photos/2063/hero.jpg (a mood image of a green with
   bunkers). Research (notes-I.md, pictures in _photos/2063/research/): aerial photos of the works in late 2026 show the
   old red-tile clubhouse still standing beside a graded pad full of machines, new greens and fairways with crisp white
   bunkers and desert-scape cart paths, and the first modern villas (flat roofs, pale stone and glass). The clubhouse "is
   being torn down and replaced with a two-level structure" with "underground parking and a main entrance positioned
   directly off Flamingo Road"; "15 villa style homes", 2 storeys, "along the 18th hole". */
VDMModels.define('2063', {
  name: 'Amara Golf Club',
  archetype: 'golf club (new clubhouse and villas on an existing course)',
  status: 'Under Construction',
  clear: 70,
  rot: 0,
  note: 'The map point is the old clubhouse, between the course and Flamingo Road (east, with its roundabout to the ' +
    'south-east). Modelled: the new clubhouse on the old one\'s pad (cleared), about 70 x 42 m, two levels over ' +
    'underground parking, in the modern desert style of the new villas (pale stone, deep flat roofs, glass); under ' +
    'construction it is the basement box and the first level frame with a tower crane, the machine fleet and trailers the ' +
    'photos show on the graded pad. West of it the rebuilt 18th green with white bunkers and a red flag; north-west four ' +
    'of the 15 villas being framed. Sizes and positions are assumed; the course itself is drawn by the map. Planned status ' +
    'shows the finished clubhouse with its family pool, cabanas and event lawn.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#ddd3c2', glass: '#2c3a40', coat: .35, light: '#ffeedc' } });
    var PI = Math.PI, uc = R.status === 'uc', i;

    /* ---- the rebuilt 18th green west of the clubhouse: rolling turf, white bunkers, the flag ---- */
    var gx = -95, gy = 10;
    var H = function (x, y) { var u = x - gx, v = y - gy; return 1.0 + .45 * Math.sin(u * .09 + .7) * Math.cos(v * .11 - .3) + .35 * Math.sin((u + v) * .05) + Math.max(0, 1.4 - Math.hypot(u + 30, v - 22) * .05); };
    var Lgreen = R.L.grass('#3e6a30'), Lfair = R.L.grass('#4a7036'), Lsand = R.L.concrete(.03, '#d8d0c0');
    function blob(cx, cy, rx, ry, rot, lift, L, wob) {
      var c = Math.cos(rot), sn = Math.sin(rot), w = wob || .12;
      var P = function (s, a) { var r = s * (1 + w * Math.sin(a * 3 + cx)), u = Math.cos(a) * rx * r, v = Math.sin(a) * ry * r, x = cx + u * c - v * sn, y = cy + u * sn + v * c; return [x, y, H(x, y) + lift]; };
      R.surface(function (s, t) { return P(.18 + .82 * s, t * 2 * PI); }, 5, 28, L, { from: [cx, cy, -50] });
      var inner = [], hm = 0; for (var k = 0; k < 28; k++) { var q = P(.18, k / 28 * 2 * PI); inner.push([q[0], q[1]]); hm += q[2] / 28; }
      R.cap(K.orient(inner, true), [], hm + .02, L);
    }
    // the real course is drawn by the map's golf layer; here only the 18th green beside the clubhouse, with its bunkers and flag
    blob(gx + 6, gy - 4, 26, 20, .2, .06, Lgreen, .08);
    [[gx - 14, gy + 16, 10, 4, .3], [gx + 24, gy + 14, 8, 3.5, -.4], [gx - 22, gy - 16, 12, 4.5, -.2]].forEach(function (b) {
      blob(b[0], b[1], b[2] + 1.0, b[3] + 1.0, b[4], .1, R.L.grass('#4a7838'), .1);
      blob(b[0], b[1], b[2], b[3], b[4], .16, Lsand, .1); });
    // desert-scape between turf and the clubhouse: decomposed granite, boulders, a cart path
    R.ribbon([[gx + 30, gy - 26], [gx + 50, gy - 34], [-40, -30], [-40, -10]], 2.6, .12, R.L.concrete(.03, '#c8c0b2'));
    for (i = 0; i < 10; i++) R.box(gx + 36 + R.rand() * 30, gy - 40 + R.rand() * 80, 0, 1 + R.rand() * 1.5, 1 + R.rand(), .6 + R.rand() * .8, R.rand() * 3, R.L.concrete(.03, '#8a6a52'), R.L.concrete(.03, '#9a7a60'));
    

    /* ---- the new clubhouse on the old pad ---- */
    var cx = 0, cy = 10, cw = 70, cd = 42, L1 = 5.2, L2 = 10.2;
    var Lst = R.facade('stone', { H: L2, lit: 'blank', albedo: '#ddd3c2', wash: .7, fb: 0 }), Lgl = R.facade('glass', { H: 5, lit: .7, albedo: '#2c3a40', light: '#ffe8cc', coat: .3 });
    var club = K.rect(cx, cy, cw, cd, 0);
    if (uc) {
      R.pad(K.rect(cx, cy, cw + 30, cd + 30, 0), { color: '#c4ae8a', feather: 14 });
      R.walls(K.offset(club, -1), -3.2, .4, R.L.concrete(.03, '#9e9a92'), -3.2);                 // basement box walls
      R.cap(club, [], .4, R.L.concrete(.03, '#a8a49c'));
      R.frame(K.rect(cx - 8, cy, cw - 16, cd, 0), .4, L1 + .4, { storey: 4.8, cols: 8, lights: 5, net: false });
      R.frame(K.rect(cx - 20, cy + 4, 24, 26, 0), L1 + .4, L2, { storey: 4.8, cols: 8, lights: 3, net: true });
      R.crane(cx + 44, cy + 30, { h: 34, jib: 46, rot: PI * 1.1 });
      // the machine fleet and trailers on the graded pad, as the photos show
      var fleet = ['excavator', 'loader', 'truck', 'roller', 'excavator', 'truck', 'loader', 'mixer', 'excavator', 'truck'];
      fleet.forEach(function (m, k) { R.machine(m, -60 + (k % 5) * 9, -48 - Math.floor(k / 5) * 9, (k * 1.3) % (2 * PI)); });
      [[60, -40], [72, -40], [84, -40]].forEach(function (q) { R.box(q[0], q[1], 0, 11, 3, 2.9, 0, R.facade('glass', { H: 2.9, lit: .8, albedo: '#e6e4de' }), R.L.concrete(.02, '#b0aca4')); });
      for (i = 0; i < 6; i++) R.box(40 + i * 3, 50, 0, 2.2, 10, 1.2, 0, R.L.paint('#8a6a4a', .03), R.L.paint('#9a7a58', .03));
      R.hoarding(K.rect(cx, cy, cw + 34, cd + 34, 0), { h: 2, spacing: 14, color: '#d8d2c6' });
      [[cx - 52, cy - 38], [cx + 52, cy + 38]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, k: .1 }); });
    } else {
      R.walls(club, 0, L1, Lgl, 0); R.walls(K.rect(cx - 6, cy, cw - 20, cd - 6, 0), L1, L2, Lgl, L1);
      [[-cw / 2 + 4, 0], [cw / 2 - 4, 0]].forEach(function (q) { R.box(cx + q[0], cy, 0, 8, cd, L2, 0, Lst, R.L.roof(.4)); });
      R.box(cx, cy, L1, cw + 8, cd + 10, .8, 0, R.L.concrete(.06, '#e8e2d6'), R.L.concrete(.03, '#b8b0a2'));
      R.box(cx - 6, cy, L2, cw - 8, cd + 4, .8, 0, R.L.concrete(.06, '#e8e2d6'), R.L.roof(.3));
      R.pool(K.rect(cx - 10, cy - 46, 30, 11, 0), .12, { halo: .08 }); R.loungers(K.rect(cx - 10, cy - 46, 30, 11, 0), .12);
      R.cabanas(cx - 26, cy - 60, 0, 6, .12);
      R.grass(K.rect(cx - 60, cy + 46, 50, 30, 0), [], .1);
      [0, 1, 2, 3].forEach(function (k) { R.cap(K.rect(cx + 40 + (k % 2) * 16, cy + 40 + Math.floor(k / 2) * 22, 13, 20, 0), [], .1, R.L.concrete(.04, '#3a6a8a')); });
    }
    R.trees([[cx + 50, cy - 20], [cx + 50, cy + 2], [cx + 50, cy + 24], [cx - 44, cy + 40]], 'palm', { h: 12 });

    /* ---- four of the villas, two storeys, being framed north-west of the clubhouse ---- */
    [[-70, 120, -.1], [-30, 128, -.05], [12, 132, 0], [-110, 108, -.2]].forEach(function (v, k) {
      var r = K.rect(v[0], v[1], 26, 17, v[2]);
      if (uc && k > 0) { R.cap(r, [], .3, R.L.concrete(.03, '#a8a49c')); R.frame(r, .3, 7, { storey: 3.4, cols: 6, lights: 2, net: false }); return; }
      R.tower(r, 7.0, { facade: 'stone', lit: .35, albedo: '#e4dccd', crown: 0, parapet: .5, plant: 0, wash: .55, fb: 0 });
      R.box(v[0], v[1] - 1, 7.0, 30, 20, .45, v[2], R.L.concrete(.05, '#d8d0c0'), R.L.roof(.35));
      R.pool(K.rect(v[0] + 3, v[1] - 14, 10, 4, v[2]), .1, { halo: .06 });
    });
    R.site(K.orient([[-130, -40], [60, -40], [60, 60], [40, 150], [-135, 140]], true), { pad: false, halo: .07 });
    return R.finish();
  }
});
