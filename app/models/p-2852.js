/* Valara (id 2852), Non-Tourism, Planned. Pictures: _photos/2852/hero.jpg (the entrance: four to five storeys of white
   render with warm wood-panel bays and stacked tan stone, flat roofs with thin dark overhangs, a deep porte-cochere with a
   wood soffit, a stone stair tower with the name, a round drive island planted with desert plants), _photos/2852/gallery-1
   (the courtyard: four storeys on three sides with balconies and black rails, a long narrow pool, a black steel pergola,
   a putting green, lawns, planters). */
VDMModels.define('2852', {
  name: 'Valara',
  archetype: 'mid-rise housing (courtyard block)',
  status: 'Planned',
  clear: 85,
  rot: 180,
  note: 'The renderings show a four-storey senior apartment building round a landscaped courtyard: white render with ' +
    'wood-panel bays, stacked tan stone at the base and on the stair towers, balconies with black rails, flat roofs with ' +
    'thin dark overhangs; a deep porte-cochere with a wood soffit next to a taller stone tower carrying the name, a round ' +
    'drive island; in the courtyard a long narrow pool, a black steel pergola, a putting green, lawns. Research: Investcor\'s ' +
    'luxury senior community "within The District" on "a 3-acre project site at 2155 Village Walk Drive" (Review-Journal, ' +
    '2026), 244 units (RE Business Online); a later loan report names a 234-unit project, which may be the same one. Placed ' +
    'on the open 3-acre lot east of The District\'s car parks with the entrance facing north to the end of Village Walk ' +
    'Drive (rot 180: the model is drawn entrance-south). Assumed: four floors (the renderings), block 104 x 84 m round a ' +
    '70 x 40 m courtyard, 15 m high, the name tower 19 m. Planned: the finished building, dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0de', material: { stone: '#ece8e0', podium: '#d6cfc2', light: '#fff0de' } });
    var PI = Math.PI, st = 3.3, g0 = 4.2, top = g0 + 3 * st;          // 14.1 m
    var W = 104, D = 84, outer = K.rect(0, 0, W, D, 0), court = K.rect(4, 6, 70, 40, 0);

    /* ---- the block: four floors of white render round the courtyard, balconies on the long outer faces ---- */
    R.block(outer, 4, { holes: [court], storey: st, extra: g0 - st, lit: .42, wash: .7, albedo: '#ece8e0', bay: 6.4, balconyColor: '#e4e0d8', plant: .45 });
    // balconies with black rails on the courtyard faces too
    var Ls = R.L.concrete(.05, '#e4e0d8'), Lr = R.L.paint('#202226', .02);
    var cr = K.orient(court, true);
    for (var i = 0; i < cr.length; i++) { var a = cr[i], b = cr[(i + 1) % cr.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ex = dx / l, ey = dy / l, nx = -ey, ny = ex, er = Math.atan2(dy, dx) + PI;
      for (var f = 1; f < 4; f++) for (var t = 5; t < l - 4; t += 9.5) { if ((Math.round(t) + f) % 3 === 0) continue;
        var px = a[0] + ex * t + nx * .8, py = a[1] + ey * t + ny * .8, yy = g0 + (f - 1) * st;
        R.box(px, py, yy - .22, 3.8, 1.6, .22, er, Ls, Ls); R.box(px + nx * .78, py + ny * .78, yy, 3.8, .05, 1.0, er, Lr, Lr); } }

    /* ---- wood-panel bays and stone on the outer faces; thin dark roof overhangs ---- */
    var Lwood = R.L.concrete(.1, '#9a6438'), Lstone = R.facade('stone', { H: 18, lit: .0, albedo: '#c7b08a', wash: .9 });
    function proud(x0, y0, x1, y1, h0, h1, out, L) { var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0), rot = Math.atan2(y1 - y0, x1 - x0);
      R.box(cx + Math.sin(rot) * out / 2, cy - Math.cos(rot) * out / 2, h0, l, out, h1 - h0, rot, L, L); }
    var hw = W / 2, hd = D / 2;
    [-44, -14, 22, 46].forEach(function (x, k) { proud(x - 3.2, -hd, x + 3.2, -hd, g0, top + .4, .5, k % 2 ? Lwood : Lstone); });   // south face
    [-40, -8, 26].forEach(function (x, k) { proud(x + 3.2, hd, x - 3.2, hd, g0, top + .4, .5, k % 2 ? Lstone : Lwood); });        // north face
    [-24, 14].forEach(function (y) { proud(hw, y - 3.2, hw, y + 3.2, g0, top + .4, .5, Lwood); proud(-hw, y + 3.2, -hw, y - 3.2, g0, top + .4, .5, Lwood); });
    // the stone base on the ground floor along the south face
    proud(-hw, -hd, -18, -hd, 0, g0, .35, Lstone); proud(14, -hd, hw, -hd, 0, g0, .35, Lstone);
    // the thin dark overhang at the roof
    var eave = K.offset(outer, -1.1);
    R.walls(eave, top + .7, top + 1.3, R.L.paint('#34322f', .03), top + .7); R.band(eave, outer, top + 1.3, top + 1.3, R.L.paint('#34322f', .02));
    R.band(eave, outer, top + .7, top + .7, R.L.concrete(.05, '#4a4642'));

    /* ---- the entrance: a stone stair tower with the name, a porte-cochere with a wood soffit, a round drive island ---- */
    var tw = K.rect(-10, -hd - 2, 10, 9, 0);
    R.walls(tw, 0, 19, Lstone, 0); R.cap(tw, [], 19, R.L.roof(.4));
    R.box(-10, -hd - 6.7, 19, 12, 11, .5, 0, R.L.paint('#34322f', .03), R.L.paint('#34322f', .03));
    R.sign(-10, -hd - 6.6, 14.2, 8.5, 2.2, 0, { name: 'VALARA', k: 1.2, color: '#f6f0e4' });
    var Llob = R.facade('glass', { H: 4.2, lit: .95, albedo: '#2e3640', coat: .2, light: '#ffe2bc' });
    R.box(6, -hd - .3, 0, 16, .4, 4.0, 0, Llob, Llob);
    R.canopy(K.rect(6, -hd - 9, 20, 15, 0), 5.2, 6.4, { color: '#b47a46', soffit: .7 });
    var isl = K.circle(6, -hd - 30, 9, 28);
    R.drive(K.circle(6, -hd - 30, 15, 28).concat([[21, -hd - 30]]), 7, .1);
    R.lawn(isl, [], .25, '#5a5a40'); R.walls(isl, 0, .5, R.L.concrete(.04, '#cbbfa8'), 0);
    for (var c = 0; c < 6; c++) { var ca = c / 6 * 2 * PI, cx = 6 + Math.cos(ca) * 4.5, cy = -hd - 30 + Math.sin(ca) * 4.5;
      R.cyl(cx, cy, .35, .25, 2.2 + R.rand() * 1.8, 6, R.L.leaf('#4a6a3a', .25)); }
    R.tree(6, -hd - 30, { h: 5.5, color: '#5a6a3a' });

    /* ---- the courtyard: long narrow pool, black steel pergola, putting green, lawns, planters, trees ---- */
    R.paving(K.offset(K.orient(court, true), 1), { size: 1.2, color: '#c4b8a4' });
    var pool = K.rect(-12, 10, 30, 4.4, 0);
    R.pool(pool, .12, { halo: .12 }); R.loungers(pool, .12, { spacing: 3.2 });
    var Lstl = R.L.paint('#1d1e22', .02);
    var px0 = -14, py0 = -4, pw = 26, pd = 9, ph = 3.4;
    for (var k = 0; k <= 4; k++) { var xx = px0 - pw / 2 + k * pw / 4; R.member([xx, py0 - pd / 2, .12], [xx, py0 - pd / 2, ph], .3, .3, Lstl); R.member([xx, py0 + pd / 2, .12], [xx, py0 + pd / 2, ph], .3, .3, Lstl); R.member([xx, py0 - pd / 2, ph], [xx, py0 + pd / 2, ph], .25, .4, Lstl); }
    for (var k2 = 0; k2 <= 12; k2++) { var yy2 = py0 - pd / 2 + k2 * pd / 12; R.member([px0 - pw / 2, yy2, ph + .3], [px0 + pw / 2, yy2, ph + .3], .12, .2, Lstl); }
    R.glow(px0, py0, .2, 14, 6, 0, '#ffd8a8', .12);
    R.lawn(K.circle(24, 6, 10, 20), [], .18, '#4f8f3c'); R.box(24, 6, .18, .1, .1, 1.2, 0, R.L.paint('#e0e0e0', .1));   // the putting green and its flag
    R.lawn(K.rect(14, 18, 18, 8, 0), [], .16, '#3d5a34'); R.lawn(K.rect(-30, -14, 14, 8, 0), [], .16, '#3d5a34');
    [[-34, 18], [-2, 18], [30, -10], [6, -10]].forEach(function (p) { R.box(p[0], p[1], .12, 3, 3, 1.0, 0, R.L.concrete(.05, '#d4d0c8'), R.L.lawn('#4a5a3c')); });
    R.trees([[-36, 0], [10, 18], [34, 20], [-24, 20]], 'tree', { h: 6.5 });
    R.glow(4, 6, .2, 30, 16, 0, '#ffe0b0', .06);

    /* ---- outside: parking on the east and west, street trees ---- */
    R.parkingLot(K.rect(-40, -hd - 30, 40, 26, 0), { lamp: 22, trees: 16 });
    R.treeRow([[-hw - 30, -hd - 46], [hw + 30, -hd - 46]], 12, 'tree', { h: 7 });
    R.site(K.rect(0, -8, W + 82, D + 50, 0), { feather: 20 });
    return R.finish();
  }
});
