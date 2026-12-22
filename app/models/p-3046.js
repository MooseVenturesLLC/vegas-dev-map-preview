/* Holiday Inn Resort Water Park (id 3046), Tourism, Under Construction. Picture: _photos/3046/hero.jpg (the Holiday Inn
   Resort logo only, no rendering). The park is modelled as the most likely real thing from the description: an outdoor
   water park beside the resort that stands. */
VDMModels.define('3046', {
  name: 'Holiday Inn Resort Water Park',
  archetype: 'resort amenity (outdoor water park)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  offset: [-95, 8],
  note: 'The only published picture is the brand logo. The hotel\'s general manager told local press (August 2025) the park ' +
    'will include a lazy river and a couple of water slides; nothing else about the design is published. So this is a ' +
    'typical hotel water park built to those words: a lazy river round a planted island, a 14 m slide tower with two tube ' +
    'slides into a run-out pool, a free-form leisure pool, a small splash pad, cabanas, shade sails, loungers and palms, on ' +
    'about 116 x 92 m of pool deck in the courtyard west of the hotel wing on the map point (the courtyard between the ' +
    'hotel\'s two buildings, read from the map data; the exact site is assumed). The hotel buildings stand as the city ' +
    'layer draws them. Under construction: the second slide still in sections, a mobile crane, machines, site lights, ' +
    'hoarding on the open side, a solid outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'stucco' });
    var PI = Math.PI, TAU = PI * 2, uc = R.status === 'uc';

    /* a free-form ring: an ellipse with a few soft lobes */
    function blob(cx, cy, rx, ry, n, amp, ph) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * TAU, k = 1 + amp * Math.sin(3 * a + ph) + amp * .6 * Math.sin(5 * a + ph * 2);
      o.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return o; }
    /* a tube slide along path(s) -> [x, y, h]: a circular section swept with a stable frame; open: a half pipe (body slide) */
    function tube(path, r, nu, L, open, s1) {
      s1 = s1 == null ? 1 : s1;
      R.surface(function (s, t) {
        s *= s1; var p = path(s), q = path(Math.min(1, s + .002)), b = path(Math.max(0, s - .002));
        var tx = q[0] - b[0], ty = q[1] - b[1], th = q[2] - b[2], tl = Math.hypot(tx, ty, th) || 1; tx /= tl; ty /= tl; th /= tl;
        var sx = -ty, sy = tx, sl = Math.hypot(sx, sy) || 1; sx /= sl; sy /= sl;                         // side, level
        var upx = -th * sy, upy = th * sx, uph = tx * sy - ty * sx;                     // up = t x side
        var a = open ? PI + t * PI : t * TAU, c = Math.cos(a), sn = Math.sin(a);
        return [p[0] + (sx * c + upx * sn) * r, p[1] + (sy * c + upy * sn) * r, p[2] + r + uph * sn * r];
      }, nu, open ? 6 : 8, L, { both: !!open, flip: true });
      // the support columns under it
      for (var i = 1; i < 8; i++) { var p = path(s1 * i / 8); if (p[2] > 1.5) R.member([p[0], p[1], 0], [p[0], p[1], p[2]], .3, .3, R.L.paint('#cfd2d6', .06)); }
    }

    /* ---- the deck, lawns and the fence line ---- */
    var park = K.rect(0, 0, 116, 92, 0);
    R.deck(park, [], .15, .02, '#b4a68e');          // over the courtyard's old parking lanes
    R.lawn(blob(44, -32, 11, 8, 24, .08, 1), [], .18, '#4a6236'); R.lawn(blob(-48, -32, 8, 7, 24, .1, 2), [], .18, '#4a6236');

    /* ---- the leisure pool ---- */
    var lp = blob(-14, -6, 24, 14, 40, .07, .6);
    R.pool(lp, .06); R.loungers(K.rect(-14, -6, 60, 38, 0), .06, { spacing: 2.8, off: .1 });

    /* ---- the lazy river round a planted island ---- */
    var cx = 30, cy = 8, ro = 22, ri = 14.5, gap = .45, ring = [], i, a;
    for (i = 0; i <= 36; i++) { a = gap / 2 + (TAU - gap) * i / 36; ring.push([cx + Math.cos(a) * ro * (1 + .06 * Math.sin(3 * a)), cy + Math.sin(a) * ro * .78]); }
    for (i = 36; i >= 0; i--) { a = gap / 2 + (TAU - gap) * i / 36; ring.push([cx + Math.cos(a) * ri * (1 + .06 * Math.sin(3 * a)), cy + Math.sin(a) * ri * .7]); }
    R.pool(ring, .06, { coping: .6 });
    R.lawn(blob(cx - 1, cy, 13, 9, 24, .06, 0), [], .3, '#3f5a35');
    R.trees([[cx - 4, cy + 2], [cx + 5, cy - 2]], 'palm', { h: 9, y0: .3 }); R.tree(cx + 1, cy + 4, { h: 5, y0: .3 });
    R.box(cx + ro + 1, cy, 0, 4, 6, 2.6, 0, R.L.mat('#c9b89c'), R.L.paint('#9c8c74', .05));   // the bridge abutment / pump house

    /* ---- the slide tower and three slides into a run-out pool ---- */
    var tx = -46, ty = 30, top = 13.5, Lp = R.L.paint('#c8ccd2', .08);
    [[-3, -3], [3, -3], [3, 3], [-3, 3]].forEach(function (q) { R.member([tx + q[0], ty + q[1], 0], [tx + q[0], ty + q[1], top + 3.2], .45, .45, Lp); });
    for (var f = 1; f <= 3; f++) { var yy = f * top / 3; R.box(tx, ty, yy - .3, 6.8, 6.8, .3, 0, Lp, R.L.deck('#a89a84'));
      R.box(tx - 3.4, ty, yy, .1, 6.8, 1.1, 0, R.L.mat('#2e6fb8'), null, true); }
    R.member([tx + 4.5, ty - 3, 0], [tx + 4.5, ty + 3, top / 3], 1.2, .25, Lp); R.member([tx + 4.5, ty + 3, top / 3], [tx + 4.5, ty - 3, 2 * top / 3], 1.2, .25, Lp);
    R.member([tx + 4.5, ty - 3, 2 * top / 3], [tx + 4.5, ty + 3, top], 1.2, .25, Lp);
    R.box(tx, ty, top + 3.2, 9, 9, .4, PI / 4, R.L.mat('#2e6fb8'), R.L.mat('#2e6fb8'));    // the shade roof
    R.box(tx, ty, top - .05, 5, 5, .1, 0, R.L.light('#fff0dc', .6));
    var rp = K.rect(-20, 30, 16, 8, 0); R.pool(rp, .06, { coping: .6 });
    // slide 1: an enclosed tube spiralling down round the tower, out into the run-out pool
    tube(function (s) { var turns = 1.6, a1 = -PI / 2 + s * turns * TAU, rr = 9 + 3 * s, h = top - 1 - (top - 1.6) * s;
      var p = [tx + Math.cos(a1) * rr, ty + Math.sin(a1) * rr * .9, h]; if (s > .85) { var k = (s - .85) / .15; p[0] += (-26 - p[0]) * k; p[1] += (31 - p[1]) * k; } return p; },
      .65, 70, R.L.mat('#e0a418'));
    // slide 2: a long serpentine tube to the south and back east into the pool
    var s2 = function (s) { var x = tx - 2 + 30 * s, y = ty - 6 - 12 * Math.sin(s * PI) - 6 * Math.sin(s * 3 * PI), h = 2 * top / 3 - .5 - (2 * top / 3 - 1.8) * s; return [x, y, h]; };
    tube(s2, .65, 50, R.L.mat('#2a62c4'), false, uc ? .55 : 1);
    if (uc) {   // the rest of slide 2 in sections on the deck, a mobile crane lifting the next one
      for (i = 0; i < 4; i++) R.member([-4 + i * 5, 48, .7], [-.5 + i * 5, 48, .7], 1.3, 1.3, R.L.mat('#2a62c4'), true);
      var mx = 4, my = 40, mr = PI * .92, c = Math.cos(mr), s = Math.sin(mr), Y = R.L.paint('#d8a418', .06), Dk = R.L.paint('#2a2a2c', .02);
      R.box(mx, my, .5, 12, 2.8, 1.4, mr, Y, Y); R.box(mx - 4.8 * c, my - 4.8 * s, 1.9, 2.2, 2.6, 1.9, mr, R.L.paint('#d8d8d4', .04), Dk);
      [-4.6, 4.6].forEach(function (u) { [-1, 1].forEach(function (sd) { R.member([mx + u * c, my + u * s, .9], [mx + u * c - sd * 3.2 * s, my + u * s + sd * 3.2 * c, .9], .4, .35, Y); }); });
      var ang = 40 * PI / 180, len = 30, bx = mx - 2.5 * c, by = my - 2.5 * s, ex = bx + c * len * Math.cos(ang), ey = by + s * len * Math.cos(ang), eh = 3.4 + len * Math.sin(ang);
      R.member([bx, by, 3.4], [ex, ey, eh], 1.0, 1.0, Y); R.member([ex, ey, eh], [ex, ey, 9], .06, .06, R.L.paint('#888', .02));
      R.member([ex - 3, ey + .3, 8.3], [ex + 2, ey - .3, 7.6], 1.3, 1.3, R.L.mat('#2a62c4'), true);
      R.box(ex, ey, eh + .2, .35, .35, .3, mr, R.L.red(3), R.L.red(3));
    }

    /* ---- the splash pad and its play structure ---- */
    var sp = K.circle(-2, -36, 11, 32);
    R.cap(sp, [], .18, R.L.lawn('#4a8ab0')); R.glow(-2, -36, .2, 12, 12, 0, '#7fd8f0', .12);
    R.jets(-8, -38, 3, .1, 7, 2.5);
    var px = 2, py = -34, Lpl = R.L.mat('#e8c030'), Lpg = R.L.mat('#4aa040');
    [[-3, -3], [3, -3], [3, 3], [-3, 3]].forEach(function (q) { R.member([px + q[0], py + q[1], 0], [px + q[0], py + q[1], 6.5], .3, .3, Lpl); });
    R.box(px, py, 3, 6.4, 6.4, .25, 0, Lpg, Lpg); R.box(px, py, 6.5, 7.6, 7.6, .3, PI / 4, R.L.mat('#d0402c'), R.L.mat('#d0402c'));
    R.lathe(px, py, [[.6, 7], [1.6, 7.6], [1.8, 9.2], [.4, 9.4]], 10, R.L.mat('#2a62c4'));                  // the tipping bucket
    R.member([px + 3, py - 2, 3], [px + 8, py - 5, .3], 1.0, .2, R.L.mat('#2a62c4'));

    /* ---- cabanas, shade sails, palms, the lifeguard and towel hut ---- */
    R.cabanas(-50, -42, 0, 5, .15, { color: '#2f5d8a', spacing: 5.2 }); R.cabanas(14, -42, 0, 4, .15, { color: '#2f5d8a', spacing: 5.2 });
    [[-36, 14, 0], [-2, 14, .6], [20, -30, 1.1]].forEach(function (q) { var x = q[0], y = q[1], r = 7, a0 = q[2];
      var P = [0, 1, 2].map(function (k) { var aa = a0 + k * TAU / 3; return [x + Math.cos(aa) * r, y + Math.sin(aa) * r, k === 1 ? 5.2 : 3.6]; });
      P.forEach(function (p) { R.member([p[0], p[1], 0], [p[0], p[1], p[2] + .3], .22, .22, R.L.paint('#cfd2d6', .05)); });
      R.cap(K.orient(P.map(function (p) { return [p[0], p[1]]; }), true), [], 4.4, R.L.roof(.15, a0, false, 3)); });   // the sail, a flat taut sheet (sloped faces render dark in the scene)
    R.box(44, 38, 0, 10, 6, 3.6, 0, R.facade('stone', { H: 6.2, fb: 2, lit: .7, albedo: '#d8ccb6', wash: .6 }), R.L.roof(.3, 0));
    R.canopy(K.rect(44, 33.5, 12, 3, 0), 2.8, 3.2, { soffit: .5, pool: .12 });
    R.treeRow([[-55, -44], [-55, 44]], 12, 'palm', { h: 10 }); R.treeRow([[55, -44], [55, 26]], 12, 'palm', { h: 10 });
    R.treeRow([[-46, 44], [30, 44]], 15, 'palm', { h: 11 });
    R.trees([[-30, -24], [10, -18], [-38, 6], [8, 22]], 'palm', { h: 8 });

    /* ---- under construction: site lights, machines, hoarding on the open side ---- */
    if (uc) {
      R.machine('loader', 46, 20, PI * .8); R.machine('truck', 50, -10, PI / 2); R.machine('roller', 36, -22, 0);
      [[-60, 50], [60, 50], [60, -50]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 13, k: .12 }); });
      R.hoarding([[60, 48], [60, -48]], { open: true, h: 2.4, spacing: 12 });
    }
    R.site(K.rect(0, 0, 122, 98, 0), { pad: false });
    return R.finish();
  }
});
