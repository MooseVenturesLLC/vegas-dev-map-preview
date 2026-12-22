/* Midtown (id 1989), Non-Tourism, Under Construction. Pictures: _photos/1989/hero.jpg (at dusk from the street: two eight
   storey slabs with grey panel ends either side of a car-free paseo of trees, pergolas and cafe tables), _photos/1989/gallery-1.jpg
   (an aerial of the block: the two slabs and the paseo between them seen beyond a lower white building and a glass one). */
VDMModels.define('1989', {
  name: 'Midtown',
  archetype: 'mixed-use slabs on a pedestrian paseo',
  status: 'Under Construction',
  clear: 75,
  rot: 62,
  offset: [-3.8, -43.3],
  note: 'Research (sources in notes-C.md): Z Life Co\'s Midtown is built "around Coolidge Avenue and First Street" in the ' +
    'Arts District north of Charleston, about $300 million, eventually six towers of condominiums, hotel rooms, apartments ' +
    'and retail, car-optional with a shared electric car fleet; a groundbreaking was held in April 2025. No storey counts ' +
    'or plans were published. The site\'s pictures show two parallel eight storey slabs facing each other across a wide ' +
    'car-free paseo: silver-grey panel street ends with one tall recessed slot of windows, a lit round M logo high on one ' +
    'and a MIDTOWN sign low on the other; balconies with planters on the paseo sides; glazed shops below; the paseo with ' +
    'patterned paving, trees, magenta pergolas and cafe tables. Modelled: the two slabs and the paseo. Assumed: slabs ' +
    '28 x 78 m, a 5.5 m ground floor and seven floors of 3.2 m, about 30 m, a 24 m paseo; placed inside the block on the ' +
    'south-east side of First Street, west of Coolidge Avenue, the paseo opening onto First Street (street data); the ' +
    'model stands about 43 m south of the map point (offset) to sit in that block. Under construction: one slab clad, the other ' +
    'with its top floors as bare frame, a tower crane, site lights, a solid site outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f4ff', material: { stone: '#b8bcc4', glass: '#3a4048', coat: .3, light: '#eef2ff' } });
    var uc = R.status === 'uc', i, f, PI = Math.PI;
    var SW = 28, SL = 78, PW = 24, g = 5.5, st = 3.2, top = g + 7 * st;
    var front = SL / 2;                                                   // the street ends at y = +39
    [-1, 1].forEach(function (sd) {
      var cx = sd * (PW / 2 + SW / 2), xin = sd * PW / 2, xout = sd * (PW / 2 + SW), slab = K.rect(cx, 0, SW, SL, 0);
      var west = sd < 0, clad = (uc && west) ? g + 4 * st : top;
      var o = { facade: 'stone', style: 2, lit: .55, crown: 0, parapet: 1.2, plant: .6, albedo: '#c4c8d0', wash: .55, podium: { h: g, facade: 'podium', color: '#ffd9b0' }, frontage: .9 };
      if (clad < top) R.tower(slab, top, Object.assign({}, o, { uc: { clad: clad, frame: top, storey: st, lights: 5 } }));
      else R.tower(slab, top, o);
      // the street end: a flat panel grid over the facade, a tall recessed slot of warm windows
      var Lpan = R.L.shell('#aeb3bc', .08, 3.0, '#eef2ff'), ye = front + .15;
      R.walls([[cx - sd * SW / 2, ye], [cx + sd * SW / 2, ye]].sort(function (a, b) { return b[0] - a[0]; }), g, clad + 1.2, Lpan, g, 0, true);
      var slot = cx - sd * 5;
      R.walls([[slot + 1.6, ye + .05], [slot - 1.6, ye + .05]], g + 2, Math.min(clad, top - 1.5), R.facade('glass', { H: 24, lit: .85, coat: .5, albedo: '#5a4a30', light: '#ffd9a0' }), g, 0, true);
      R.box(slot, ye + .25, g + 2, 3.8, .3, .3, 0, R.L.concrete(.03, '#8a8e96')); R.box(slot - 1.9, ye + .25, g + 2, .3, .3, Math.min(clad, top - 1.5) - g - 2, 0, R.L.concrete(.03, '#8a8e96')); R.box(slot + 1.9, ye + .25, g + 2, .3, .3, Math.min(clad, top - 1.5) - g - 2, 0, R.L.concrete(.03, '#8a8e96'));
      R.walls(K.offset(slab, -.3), g - .1, g + .6, R.L.concrete(.03, '#d8dade'), g - .1);   // the white band over the shops
      // the paseo side: a balcony and planter on every floor, the full length
      if (clad > g + st) for (f = 1; f < 8; f++) { var yy = g + (f - 1) * st; if (yy > clad - .5) break;
        R.box(xin + sd * -1.0, 0, yy - .25, 2.0, SL - 4, .25, 0, R.L.concrete(.03, '#d0d2d6'), R.L.concrete(.03, '#c8cace'));
        R.box(xin + sd * -1.95, 0, yy, .5, SL - 4, .7, 0, R.L.leaf('#3e5a32', .25), R.L.leaf('#45663a', .3)); }
      R.walls(K.offset(slab, -.2), top + .2, top + 1.2, R.L.concrete(.03, '#9a9ea6'), top + .2);
      return xout;
    });
    // the round M logo high on the west end, and the name low on the east end (both shown in the hero picture)
    var lx = (PW / 2 + SW) - 4.6, ly = front + .5, lz = top - 4.2, rr = 2.7, ring = [];
    for (i = 0; i < 28; i++) { var a = i / 28 * 2 * PI; ring.push([[lx + Math.cos(a) * rr, ly], lz + Math.sin(a) * rr]); }
    R.facePoly(ring.slice().reverse(), R.L.concrete(.02, '#18181c'));
    for (i = 0; i < 28; i++) { var a0 = i / 28 * 2 * PI, a1 = (i + 1) / 28 * 2 * PI;
      R.member([lx + Math.cos(a0) * (rr + .25), ly + .05, lz + Math.sin(a0) * (rr + .25)], [lx + Math.cos(a1) * (rr + .25), ly + .05, lz + Math.sin(a1) * (rr + .25)], .3, .15, R.L.light('#fff4e6', 1.8)); }
    var Lm = R.L.light('#fff4e6', 1.7), mp = [[-1.1, -1.2], [-1.1, 1.1], [0, -.1], [1.1, 1.1], [1.1, -1.2]];
    for (i = 0; i < 4; i++) R.member([lx + mp[i][0], ly + .1, lz + mp[i][1]], [lx + mp[i + 1][0], ly + .1, lz + mp[i + 1][1]], .32, .12, Lm);
    R.glow(lx, ly + 3, lz - 2, 6, 4, 0, '#fff0dc', .05);
    R.sign(-(PW / 2 + SW - 6), front + .4, g + 1.6, 8, 1.3, PI, { name: 'MIDTOWN', style: 'letters', k: 1.3 });

    /* ---- the paseo: patterned paving, trees, magenta pergolas, lamps, cafe tables ---- */
    R.cap(K.rect(0, 2, PW, SL + 8, 0), [], .07, R.L.concrete(.03, '#9a948a'));
    for (i = 0; i < 9; i++) { var by = -SL / 2 + 4 + i * 9; R.cap(K.rect(((i % 3) - 1) * 6, by, 5, 2.2, 0), [], .09, R.L.concrete(.03, '#c8c2b6')); }
    R.trees([[-6, 30], [6, 22], [-5, 10], [6, -2], [-6, -14], [5, -26], [-4, -34]], 'tree', { h: 8, r: 4 });
    var Lmag = R.L.light('#e040c0', .55), Lpost = R.L.paint('#2a2a30', .03);
    [[-8, 34, 0], [8, 6, 0], [-8, -20, 0]].forEach(function (p) {
      [[-3, -2], [3, -2], [3, 2], [-3, 2]].forEach(function (q) { R.member([p[0] + q[0], p[1] + q[1], 0], [p[0] + q[0], p[1] + q[1], 3.4], .2, .2, Lpost); });
      for (var k = -3; k <= 3; k += 1.5) R.member([p[0] + k, p[1] - 2.4, 3.5], [p[0] + k, p[1] + 2.4, 3.5], .25, .35, Lmag);
      R.glow(p[0], p[1], .2, 6, 5, 0, '#ff50c8', .12);
      for (var t = 0; t < 4; t++) R.cyl(p[0] - 2 + t * 1.4, p[1] + (t % 2 ? 1 : -1), .45, 0, .75, 8, R.L.concrete(.03, '#d8d4cc'), R.L.concrete(.03, '#e8e4dc'));
    });
    R.along([[0, -SL / 2], [0, front + 4]], 12).forEach(function (p, k) { var x = k % 2 ? 9 : -9;
      R.member([x, p.y, 0], [x, p.y, 4.5], .14, .14, Lpost); R.box(x, p.y, 4.5, .4, .4, .5, 0, R.L.light('#ffe2b8', 1.6), R.L.light('#ffe2b8', 1.6)); R.glow(x, p.y, .15, 5, 5, 0, '#ffd09a', .1); });
    // string lights across the paseo
    for (i = 0; i < 6; i++) { var sy = -30 + i * 12; R.member([-PW / 2, sy, 7], [PW / 2, sy + 2, 7], .08, .08, R.L.light('#ffe6b8', 1.2)); }

    /* ---- the street in front, planters, the site ---- */
    R.hedge([[-PW / 2 - SW, front + 4], [-PW / 2 - 2, front + 4]], 0, 1.4, .8);
    R.treeRow([[PW / 2 + 2, front + 5], [PW / 2 + SW, front + 5]], 8, 'tree', { h: 6 });
    if (uc) {
      R.crane(-(PW / 2 + SW / 2), -SL / 2 - 6, { y0: 0, h: top + 20, jib: 50, rot: PI * .4 });
      [[-50, -48], [50, -48], [-50, 46]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, k: .12 }); });
      R.hoarding([[-PW / 2 - SW - 4, front + 3], [-PW / 2 - SW - 4, -SL / 2 - 4], [PW / 2 + SW + 4, -SL / 2 - 4]], { open: true, h: 2.4, spacing: 12 });
      R.machine('loader', -10, -SL / 2 - 10, .3);
    }
    R.site(K.rect(0, 2, 2 * SW + PW + 16, SL + 22, 0), { feather: 14 });
    return R.finish();
  }
});
