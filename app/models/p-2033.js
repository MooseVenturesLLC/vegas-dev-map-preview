/* Desert Pines Affordable Housing (id 2033), Non-Tourism, Planned. Pictures: _photos/2033/hero.png (aerial at sunset: in
   front a long three storey building in red-brown brick under folded terracotta roofs, two wings joined by a glass and
   louvre link, along a tree lined street; behind it a sports field, a long low hall with a terracotta roof, white six
   storey apartment slabs with balconies and dark solar roofs, brick and tan apartment blocks, rows of town houses, many
   trees, a freeway along one edge), _photos/2033/gallery-1.jpg (in the park: lawns and paths, a white canopy pavilion with
   solar panels, orange and brick blocks with terracotta roofs, white slabs with solar arrays and balconies). */
VDMModels.define('2033', {
  name: 'Desert Pines Affordable Housing',
  archetype: 'master-planned housing community',
  status: 'Planned',
  clear: 110,
  rot: 0,
  offset: [-185, -76],
  note: 'Research (notes-D.md): the city-owned Desert Pines Golf Club, about 100 acres near Bonanza and Pecos roads, closed ' +
    'on July 12, 2026 for a master-planned community; a 17-parcel subdivision with mixed-income housing, retail and ' +
    'educational open space approved in July 2025; unit counts reported from over 1,000 to over 1,800; groundbreaking ' +
    'not yet announced (2027 expected in an earlier report). Built from the two aerial renderings: the long brick ' +
    'community building with terracotta roofs and a glass link on the street, the sports field and the terracotta roofed ' +
    'hall, white six storey apartment slabs with balconies and solar roofs, brick apartment blocks, town house rows, a ' +
    'park with a white solar canopy pavilion, many trees. Placed from the street data: the core of about 540 x 380 m ' +
    'over the north and middle of the course, the community building facing Bonanza Road, Pecos Road to the east; the ' +
    'southern part of the course toward the freeway is left open. Assumed: wing lengths, three floors of 4.2 m, slabs of ' +
    'six floors. clear 110 only around the old clubhouse, so the courts and offices north of Bonanza stay. Planned: a ' +
    'dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffd9b0', material: { stone: '#e8e6e2', glass: '#34404c', coat: .3, light: '#ffe0bc', podium: '#d0c6b8' } });
    var PI = Math.PI, uc = R.status === 'uc';
    var terra = '#c4643c', brick = '#8c4a34', Lterra = R.L.shell(terra, .3, 1.4), Lbrick = function (H) { return R.facade('stone', { H: H, lit: .34, albedo: brick, wash: .55, style: 2 }); };

    /* ---- the community building on the street: two brick wings under folded terracotta roofs, the glass link ---- */
    function wing(cx, cy, len, w, rot, H) {
      var ring = K.rect(cx, cy, len, w, rot), c = Math.cos(rot), s = Math.sin(rot);
      R.walls(ring, 0, H, Lbrick(H), 0);
      // a long window band on each floor (lit rooms behind a deep reveal) is in the facade; add a pale soffit line at each floor
      var up = 2.2;   // folded roof: a low ridge along the wing, wide eaves
      var e = K.rect(cx, cy, len + 3, w + 3, rot), P = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; }, hl = (len + 3) / 2, hw = (w + 3) / 2;
      R.facePoly([[P(-hl, -hw), H], [P(hl, -hw), H], [P(hl, 0), H + up], [P(-hl, 0), H + up]], Lterra);
      R.facePoly([[P(hl, hw), H], [P(-hl, hw), H], [P(-hl, 0), H + up], [P(hl, 0), H + up]], Lterra);
      R.facePoly([[P(hl, -hw), H], [P(hl, hw), H], [P(hl, 0), H + up]], Lterra); R.facePoly([[P(-hl, hw), H], [P(-hl, -hw), H], [P(-hl, 0), H + up]], Lterra);
      R.walls(e, H - .5, H, R.L.concrete(.02, '#a65838'), H - .5); R.cap(e, [], H - .5, R.L.concrete(.02, '#d8c8b4'), true);
      return ring;
    }
    var H3 = 12.6;
    wing(-150, 150, 92, 22, -.12, H3);
    wing(-40, 142, 76, 22, .05, H3 + 1.2);
    R.walls(K.rect(-95, 144, 18, 18, 0), 0, H3 + 2, R.facade('glass', { H: H3 + 2, lit: .8, albedo: '#3a4a58', coat: .2, light: '#ffe6c8', fb: 0 }), 0);
    for (var i = 0; i < 9; i++) R.member([-103.5 + i * 2.1, 134.8, .5], [-103.5 + i * 2.1, 134.8, H3 + 1.6], .25, .5, R.L.concrete(.02, '#d8d4cc'));
    R.cap(K.rect(-95, 144, 22, 22, 0), [], H3 + 2.2, R.L.roof(.3, 0));
    R.glow(-95, 128, .2, 14, 6, 0, '#ffe2c0', .16);
    R.trees([[-200, 128], [-170, 126], [-140, 124], [-60, 124], [-30, 125], [0, 126], [-118, 122]], 'tree', { h: 8, r: 3.8 });

    /* ---- the sports field with lights, the terracotta roofed hall behind ---- */
    R.paving(K.rect(-80, 72, 112, 70, 0), { color: '#a8a296', size: 1, y: 0, kerb: false, holes: [K.orient(K.rect(-80, 72, 100, 62, 0), false)] });
    R.grass(K.rect(-80, 72, 100, 62, 0), [], .1, '#557a3c');
    [[-80, 41.2, 100, .25], [-80, 102.8, 100, .25], [-80, 72, .25, 62]].forEach(function (l) { R.cap(K.rect(-80 + (l[0] + 80), l[1], l[2], l[3] === .25 && l[2] === .25 ? 62 : .25, 0), [], .12, R.L.mat('#e8e6e0')); });
    R.cap(K.rect(-130, 72, .25, 62, 0), [], .12, R.L.mat('#e8e6e0')); R.cap(K.rect(-30, 72, .25, 62, 0), [], .12, R.L.mat('#e8e6e0'));
    [[-130, 104], [-30, 104], [-130, 40], [-30, 40]].forEach(function (p) { R.member([p[0], p[1], 0], [p[0], p[1], 18], .4, .4, R.L.paint('#8a8c90', .05));
      R.box(p[0], p[1], 18, 3, 1, 1.4, 0, R.L.light('#f2f6ff', 2.4)); });
    R.glow(-80, 72, .2, 56, 36, 0, '#e8f2ff', .12);
    var hall = K.rect(-60, 12, 96, 34, 0);
    R.walls(hall, 0, 8, R.facade('stone', { H: 8, lit: 'blank', albedo: '#b2603e', wash: .6 }), 0);
    R.gable(-60, 12, 100, 38, 0, 8, 4.5, Lterra, { pediment: R.facade('stone', { H: 12, lit: 'blank', albedo: '#b2603e', wash: .6 }) });
    R.box(-60, -5.1, .3, 70, .05, 3, 0, R.L.light('#ffd9a8', .35));

    /* ---- white apartment slabs with balconies and dark solar roofs ---- */
    function slab(cx, cy, len, rot, floors, alb) {
      var r = K.rect(cx, cy, len, 18, rot); R.block(r, floors, { storey: 3.2, albedo: alb || '#ecebe8', lit: .38, wash: .7, plant: 0, bay: 6.4, balconyColor: '#e2e0dc', parapet: 1 });
      var top = floors * 3.2 + .1, c = Math.cos(rot), s = Math.sin(rot), Lpv = R.L.solar();
      for (var u = -len / 2 + 4; u < len / 2 - 3; u += 4.2) for (var v = -6; v <= 6; v += 4) R.box(cx + u * c - v * s, cy + u * s + v * c, top + .3, 3.6, 2.6, .25, rot, R.L.paint('#2a3446', .05), Lpv);
    }
    slab(90, 60, 92, .08, 6); slab(130, -20, 84, .08, 6); slab(70, -110, 90, -.05, 6); slab(-170, 0, 70, 1.5, 5, '#e6e2da');
    // brick and tan apartment blocks with terracotta roofs
    [[-170, -110, 76, 0, '#b05a3a'], [-60, -150, 80, 0, '#d4a272'], [20, 10, 30, .08, '#c25e38']].forEach(function (b) {
      var r = K.rect(b[0], b[1], b[2], 20, b[3]); R.block(r, 5, { storey: 3.2, albedo: b[4], lit: .36, wash: .6, plant: 0, roof: { type: 'slope', h: 2.4, inset: 3, color: terra }, bay: 6.4, balconyColor: '#d8cbb8' }); });

    /* ---- town house rows with grey roofs on the east side ---- */
    for (var row = 0; row < 4; row++) for (var u = 0; u < 7; u++) { var hx = 200 + u * 11.5, hy = 120 - row * 46;
      R.tower(K.rect(hx, hy, 10, 14, 0), 8.4, { facade: 'stone', lit: .3, albedo: row % 2 ? '#e4dccc' : '#d6cab4', wash: .6, crown: 0, parapet: 0, plant: 0, roof: { type: 'slope', h: 2.6, inset: 3, color: '#5c6068' } }); }

    /* ---- the park: lawns, curving paths, the white solar canopy pavilion, trees ---- */
    R.grass(K.offset(K.rect(10, -20, 540, 380, 0), 6), [], .03, '#5a6a40');          // the whole community is landscaped (renderings)
    [[-200, -50, 70, 90], [40, 40, 50, 60], [-110, -100, 60, 40], [100, -70, 60, 40], [-10, -110, 60, 50], [-210, 70, 50, 70]].forEach(function (l) { R.grass(K.rect(l[0], l[1], l[2], l[3], 0), [], .05, '#4e6a38'); });
    R.grass(K.orient([[-20, -60], [40, -70], [60, -40], [30, -20], [-30, -30]], true), [], .07, '#557040');
    var path = []; for (i = 0; i <= 24; i++) { var t = i / 24; path.push([-120 + 300 * t, -50 + 30 * Math.sin(t * PI * 2.2)]); }
    R.ribbon(path, 4, .1, R.L.deck('#bcb4a6', .08));
    var pv = K.rect(12, -46, 34, 16, .1);
    for (i = 0; i < 6; i++) { var px = 12 + (i % 3 - 1) * 14, py = -46 + (i < 3 ? -5 : 5); R.member([px, py, 0], [px, py, 4.8], .3, .3, R.L.paint('#f0f0ee', .02)); }
    R.box(12, -46, 4.8, 34, 16, .5, .1, R.L.concrete(.02, '#eeeeea'), R.L.solar());
    R.glow(12, -46, .2, 18, 10, .1, '#fff0dc', .14);
    for (i = 0; i < 190; i++) { var x = -240 + R.rand() * 520, y = -190 + R.rand() * 300;
      if ((x > -140 && x < -20 && y > 30 && y < 115) || (x > 185 && y > -30)) continue;
      var near = false; [[90, 60, 50, 14], [130, -20, 46, 14], [70, -110, 50, 14], [-60, 12, 52, 22], [-170, -110, 42, 14], [-60, -150, 44, 14], [-170, 0, 14, 40], [20, 10, 20, 14], [12, -46, 20, 12]].forEach(function (b) {
        if (Math.abs(x - b[0]) < b[2] && Math.abs(y - b[1]) < b[3]) near = true; });
      if (!near) R.tree(x, y, { h: 7.5 + R.rand() * 4.5, r: 3.6 + R.rand() * 1.8 }); }

    /* ---- the street on the north, the freeway on the south, an inner road ---- */
    R.road([[170, 172], [170, 40], [180, -60], [160, -200]], 12, { lanes: 2, lamps: 30, light: '#ffcf96' });

    R.site(K.rect(10, -20, 540, 380, 0), { feather: 20, pad: false });
    return R.finish();
  }
});
