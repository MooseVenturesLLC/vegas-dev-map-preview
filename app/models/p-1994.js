/* Widening of the 215 Project (id 1994), Transportation, Under Construction. Picture: _photos/1994/gallery-1.jpg (a plan
   diagram of the diverging diamond at Green Valley Parkway). Research: the diamond is rebuilt on the existing bridge, the 215
   gains lanes each way between St. Rose Parkway and Stephanie Street, and a pedestrian bridge is going up over Green Valley
   Parkway at Village Walk Drive (FOX5, 2026-10-21). Geometry: the real roads from the OpenStreetMap data the city layer draws
   (z14 tiles, read 2026-12-18), in local metres round the map point (x east, y north). */
VDMModels.define('1994', {
  name: 'Widening of the 215 Project',
  archetype: 'transport (freeway widening and interchange works)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'The freeway, the parkway and its bridge are drawn by the city layer from the map, which already shows the new ' +
    'crossover layout. Research: "We didn\'t have to widen the bridge. We didn\'t have to take it down" (City of Henderson, ' +
    'FOX5 2026-10-21); the widening adds "two travel lanes in each direction, plus new LED lighting"; the city "is building a ' +
    'pedestrian bridge at Village Walk Drive, over Green Valley Parkway"; "A lot of the improvements are very visual, there ' +
    'are walls going up" (same report, at the halfway point); completion "by April 2028". Modelled: only the new work, on ' +
    'the real geometry: the two stretches of new freeway lane the map marks as under construction (base course, concrete ' +
    'barriers, the new walls part built, machines, site lights), new LED high masts, signal masts at the two crossovers on ' +
    'the bridge, and the pedestrian bridge over the parkway (stair and lift towers up, main girder set, deck not yet roofed). ' +
    'The crossover signals stand on the bridge deck (8 m, as the city layer draws it). Assumed: the pedestrian bridge design (none is published): a 64 m steel box girder 7.5 m above the road between two ' +
    'concrete towers; walls 4 m high.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f4ff', material: 'precast' });
    var PI = Math.PI, uc = R.status === 'uc';
    var Lc = R.L.concrete(.04, '#c9c3b8'), Lbase = R.L.concrete(.01, '#6e675c'), Lkr = R.L.concrete(.06, '#d8d4cc'), Lwall = R.L.concrete(.05, '#cbbfa8');
    var Lpole = R.L.paint('#8a8c90', .04), Lamp = R.L.light('#f6f4ee', 2.2);
    function side(pts, d) { return R.sidePts(pts, d); }
    function len(pts) { var l = 0; for (var i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; }

    /* ---- the new lanes under construction (OSM motorway_construction) beside the westbound carriageway ---- */
    var works = [[[-170, 10], [-257, -29], [-288, -38], [-428, -73]], [[335, 75], [280, 81], [227, 76], [172, 79]]];
    works.forEach(function (W, k) {
      R.ribbon(W, 7.6, .1, Lbase);
      [-4.4, 4.4].forEach(function (d) { R.along(side(W, d), 4.2, { start: 0 }).forEach(function (p) { R.box(p.x, p.y, .1, 4, .6, .85, p.rot, Lkr, Lkr); }); });
      // the new wall on the outside (north), part built: full height for the first stretch, footing beyond
      var wl = side(W, -6.2), L = len(wl);
      R.along(wl, 4, { start: 0 }).forEach(function (p, i, arr) { if (!i) return; var q = arr[i - 1], h = p.t < .55 ? 4 : .8;
        R.facePoly([[[q.x, q.y], 0], [[p.x, p.y], 0], [[p.x, p.y], h], [[q.x, q.y], h]], Lwall);
        R.facePoly([[[p.x, p.y], 0], [[q.x, q.y], 0], [[q.x, q.y], h], [[p.x, p.y], h]], Lwall); });
      var mid = R.along(W, len(W) / 2, { start: len(W) / 2 })[0];
      if (uc && mid) { R.machine(k ? 'roller' : 'loader', mid.x, mid.y, mid.rot); R.machine('truck', W[0][0] + (W[1][0] - W[0][0]) * .3, W[0][1] + (W[1][1] - W[0][1]) * .3, mid.rot + PI); }
      R.site(K.orient(K.clean(side(W, 9).concat(side(W, -8).reverse())), true), { pad: false, halo: .07 });
    });
    if (uc) { R.machine('excavator', -330, -46, .4); R.floodlight(-220, -2, { h: 12, aim: -PI / 2, k: .12 }); R.floodlight(250, 92, { h: 12, aim: -PI / 2, k: .12 }); }

    /* ---- new LED high masts along the freeway median ---- */
    [[-600, -100], [-380, -60], [-170, -22], [220, 50], [430, 86]].forEach(function (q) {
      R.member([q[0], q[1], 0], [q[0], q[1], 24], .5, .5, Lpole);
      [0, PI / 2, PI, 3 * PI / 2].forEach(function (a) { R.box(q[0] + Math.cos(a) * 1.1, q[1] + Math.sin(a) * 1.1, 23.4, .9, .5, .3, a, Lamp, Lamp); });
      R.glow(q[0], q[1], .2, 40, 26, .16, '#f4f2ec', .07); });

    /* ---- the diverging diamond: signal mast arms at the two crossovers on the bridge (on the bridge deck, 8 m, as the city layer draws it) ---- */
    [[-24, 20, -.15], [16, -22, -.15]].forEach(function (m) { var x = m[0], y = m[1], H = 8.3;
      R.member([x, y, H], [x, y, H + 7.2], .4, .4, R.L.paint('#5a5c60', .03));
      var dx = -m[0] / Math.hypot(m[0], m[1]), dy = -m[1] / Math.hypot(m[0], m[1]);
      R.member([x, y, H + 7], [x + dx * 13, y + dy * 13, H + 7], .25, .3, R.L.paint('#5a5c60', .03));
      [4, 8, 12].forEach(function (d) { var px = x + dx * d, py = y + dy * d;
        R.box(px, py, H + 5.7, .5, .45, 1.3, Math.atan2(dy, dx), R.L.paint('#d8b020', .1), R.L.paint('#2a2a2c', .02)); R.box(px, py, H + 6.6, .3, .3, .3, 0, R.L.light('#ff3020', 2.4)); }); });

    /* ---- the pedestrian bridge over Green Valley Parkway at Village Walk Drive ---- */
    var a0 = [34, -270], a1 = [104, -252], dx = a1[0] - a0[0], dy = a1[1] - a0[1], L = Math.hypot(dx, dy), rot = Math.atan2(dy, dx), ex = dx / L, ey = dy / L;
    var D = 7.5, Lsteel = R.L.paint('#e6e8ea', .1), Lgl = R.L.glassRoof('#cfe0ea', .2);
    // the two towers: stair and lift cores in concrete with glass at the top
    [a0, a1].forEach(function (p, k) { var sx = k ? ex : -ex, sy = k ? ey : -ey, cx = p[0] + sx * 4, cy = p[1] + sy * 4;
      R.box(cx, cy, 0, 7, 6, D + 4.5, rot, Lc, R.L.roof(.3));
      R.box(cx - sx * 3.6, cy - sy * 3.6, D - .5, .3, 5, 3.6, rot, Lgl, Lgl);
      // the stair running down beside the tower
      R.ribbon([[cx + ey * 4.5 + sx * 2, cy - ex * 4.5 + sy * 2], [cx + ey * 4.5 + sx * 16, cy - ex * 4.5 + sy * 16]], 2.4, function (t) { return D * (1 - t); }, Lc); });
    // the main girder (set) and the deck on it; the roof and screens follow later
    var g0 = [a0[0] + ex * 4, a0[1] + ey * 4], g1 = [a1[0] - ex * 4, a1[1] - ey * 4];
    R.member([g0[0], g0[1], D - 1.4], [g1[0], g1[1], D - 1.4], 1.6, 1.6, Lsteel, true);
    R.ribbon([g0, g1], 4.2, D + .2, R.L.concrete(.04, '#bdb7ac'));
    [-2.1, 2.1].forEach(function (o) { var p = side([g0, g1], o); R.member([p[0][0], p[0][1], D + .2], [p[1][0], p[1][1], D + .2], .15, 1.2, uc ? R.L.paint('#6a6c70', .04) : Lgl); });
    if (!uc) R.ribbon([g0, g1], 5.2, D + 3.6, R.L.paint('#e6e8ea', .06));
    if (uc) { R.machine('truck', 72, -300, rot); R.floodlight(40, -300, { h: 12, aim: .9, k: .14 }); R.hoarding(K.rect(a1[0] + 8, a1[1] + 2, 18, 14, rot), { h: 2.2, spacing: 8 }); }
    R.site(K.rect((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, L + 30, 26, rot), { pad: false, halo: .07 });
    return R.finish();
  }
});
