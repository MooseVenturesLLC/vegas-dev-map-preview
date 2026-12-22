/* The Cliff (id 2005), Non-Tourism, Under Construction. Pictures: _photos/2005/hero.jpg (dusk aerial from the street
   corner: low flat-roofed shop buildings round car parks; in front a charcoal single-storey building with storefronts and
   a striped awning, to the right a two-storey corner building with a lit sign box carrying the name, behind on the left a
   long building with a black and white patterned front, behind in the middle shops with lit fronts and palms; along the
   streets a low stone-capped wall with square pillars, and at the corner a low curved monument wall with the name),
   _photos/2005/gallery-1.jpg (eye level: perforated white metal screens, timber slat screens, a steel pergola over a
   patio, gabion walls, palms). */
VDMModels.define('2005', {
  name: 'The Cliff',
  archetype: 'open-air retail centre',
  status: 'Under Construction',
  clear: 135,
  rot: 0,
  note: 'The renderings show an open-air shopping centre: a charcoal single-storey building with storefronts and a striped ' +
    'awning, a two-storey part with a lit sign box carrying the name, a long front in a black and white pattern, shops with ' +
    'a steel pergola patio, timber slat screens, a stone-capped street wall with pillars and a curved monument wall at the ' +
    'corner. Research: the centre is a conversion of "a 100,000-square-foot office complex" built in 2000, with "a ' +
    '26,000-square-foot covered outdoor dining lounge" and "25 retail spaces" (RE Business Online, 2024-04-17). Placed on the ' +
    'real lot between St. Rose Parkway (west), Paseo Verde Parkway (south-east) and Serene Avenue (north), using the three ' +
    'existing office buildings\' footprints from the map, re-clad as the renderings show; the monument at the St. Rose and ' +
    'Paseo Verde corner. Assumed: heights 7.5 to 11.5 m; which building gets which facade follows the dusk aerial as read ' +
    'from the corner. Under construction: scaffold on the east building and the west wing, hoarding, site lights, machines.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8cc', material: { stone: '#d8d2c6', podium: '#56585e', glass: '#2e3640', coat: .25, light: '#ffe8cc' } });
    var PI = Math.PI, uc = R.status === 'uc';
    var Ltrim = R.L.paint('#2a2b2f', .03), Lwood = R.L.concrete(.1, '#a8784a');
    /* the three office buildings of 2000 on the lot, footprints from the map (OSM, read 2026-12-18), re-clad as shops */
    var B1 = K.orient(K.clean([[-17, 70], [-18, 12], [27, 11], [51, 33], [66, 17], [65, 16], [68, 12], [63, 8], [66, 6], [40, -17], [26, -16], [26, -20], [-43, -18], [-43, -15], [-48, -15], [-48, -10], [-50, -10], [-48, 64], [-45, 64], [-45, 69], [-40, 69], [-40, 71]]), true);
    var B2 = K.orient(K.clean([[118, 123], [141, 124], [142, 122], [146, 123], [146, 118], [149, 118], [152, 72], [150, 72], [150, 64], [142, 59], [144, 57], [93, 27], [92, 29], [87, 26], [85, 30], [83, 28], [71, 48], [121, 78]]), true);
    var B3 = K.orient(K.clean([[-74, -85], [-17, -82], [-16, -96], [-22, -97], [-22, -99], [-29, -99], [-29, -102], [-50, -103], [-50, -106], [-73, -107]]), true);
    function bldg(ring, h, alb, fr) {
      var fp = R.fp(ring, { h: h, kind: 'casino' });
      R.front = fr; R.mass(fp, { facade: 'podium', parapet: 1.0, plant: .6, frontage: fr, color: '#ffdcae', albedo: alb }); R.front = 0;
      R.walls(K.offset(ring, -.4), h + .4, h + 1.0, Ltrim, h + .4);
      return fp;
    }
    /* the edge of a ring that best faces direction d: {a, c, l, rot, nx, ny}; at(e, t, out) a point along it */
    function edge(ring, d) { var best = null; for (var i = 0; i < ring.length; i++) { var a = ring[i], c = ring[(i + 1) % ring.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy);
      var f = (dy / l * d[0] - dx / l * d[1]) * Math.min(l, 60); if (!best || f > best.f) best = { a: a, c: c, l: l, f: f, rot: Math.atan2(dy, dx), nx: dy / l, ny: -dx / l }; } return best; }
    function at(e, t, out) { return [e.a[0] + (e.c[0] - e.a[0]) * t + e.nx * out, e.a[1] + (e.c[1] - e.a[1]) * t + e.ny * out]; }

    /* ---- B3, nearest the corner: the charcoal single-storey building, storefronts, striped awning, timber pergola ---- */
    bldg(B3, 7.5, '#4a4c52', .5);
    var e3 = edge(B3, [0, -1]), Lsf = R.facade('glass', { H: 4.5, fb: 1.2, lit: .6, albedo: '#2e3640', coat: .3, light: '#ffdfb4' });
    [[.12, .38], [.5, .9]].forEach(function (q) { var p = at(e3, (q[0] + q[1]) / 2, .2); R.box(p[0], p[1], 0, e3.l * (q[1] - q[0]), .3, 4.4, e3.rot, Lsf, Lsf); });
    for (var i = 0; i < 9; i++) { var pa = at(e3, .42 + i * .012, 2.5); R.box(pa[0], pa[1], 3.6, .8, 5, .12, e3.rot, R.L.canvas(i % 2 ? '#f2eee6' : '#2a2b30', .12), R.L.canvas(i % 2 ? '#f2eee6' : '#2a2b30', .12)); }
    for (var j = 0; j < 12; j++) { var pp = at(e3, .1 + j * .025, 3); R.member([pp[0], pp[1], 3.5], [pp[0] + e3.nx * 5, pp[1] + e3.ny * 5, 3.5], .2, .35, Lwood); }
    [0, 1, 2, 3].forEach(function (k) { var pq = at(e3, .1 + k * .09, 7.5); R.member([pq[0], pq[1], 0], [pq[0], pq[1], 3.4], .25, .25, Ltrim); });

    /* ---- B1, the big L: its south arm becomes two storeys with the lit sign box and the name; the west wing gets the
            black and white patterned front ---- */
    bldg(B1, 9, '#e6e4de', .5);
    var arm = K.orient(K.clean([[-18, 12], [27, 11], [26, -20], [-43, -18], [-43, -15], [-48, -15], [-48, -10], [-50, -10], [-49, 12]]), true);
    R.tower(arm, 11.5, { facade: 'podium', frontage: .5, parapet: 1, plant: .5, color: '#ffdcae', albedo: '#e8e6e0', kind: 'casino' });
    var e1 = edge(arm, [0, -1]), Lsf2 = R.facade('glass', { H: 10, fb: 1.2, lit: .5, albedo: '#2e3640', coat: .3, light: '#ffe2bc' });
    var pm = at(e1, .5, .2); R.box(pm[0], pm[1], .2, e1.l * .7, .3, 9.4, e1.rot, Lsf2, Lsf2);
    var ps = at(e1, .78, 2.4); R.box(ps[0], ps[1], 9.6, 18, 4, 4.4, e1.rot, R.L.concrete(.1, '#ece8e0'), R.L.roof(.3));      // the sign box
    var pn = at(e1, .78, 4.45); R.sign(pn[0], pn[1], 10.3, 15, 2.8, e1.rot, { name: 'THE CLIFF', k: 1.2, color: '#fff6ea' });
    var pc = at(e1, .4, 4.5); R.box(pc[0], pc[1], 11.6, e1.l * .6, 9, .6, e1.rot, R.L.paint('#e6e2da', .06), R.L.roof(.3));   // the deep roof canopy
    [.15, .3, .45, .6].forEach(function (t) { var q = at(e1, t, 8.6); R.member([q[0], q[1], 0], [q[0], q[1], 11.6], .45, .45, R.L.concrete(.06, '#d8d4cc')); });
    var ew = edge(B1, [-1, 0]);
    for (var p2 = 0; p2 < 16; p2++) { var t = .06 + p2 * .055, q2 = at(ew, t, .3);
      R.box(q2[0], q2[1], 1.2, 2.4, .25, 6.4, ew.rot, R.L.paint(p2 % 2 ? '#1c1d20' : '#eceae4', .06), R.L.paint('#1c1d20', .03)); }
    var ee = edge(B1, [1, -1]); for (var k2 = 0; k2 < 14; k2++) { var q3 = at(ee, .55 + k2 * .02, .3); R.box(q3[0], q3[1], 1, .3, .35, 10, ee.rot, Lwood, Lwood); }   // timber slat screen

    /* ---- B2, east: shops with lit fronts and a steel pergola patio with gabion walls ---- */
    bldg(B2, 7.5, '#55575d', .5);
    var e2 = edge(B2, [-1, -1]);
    for (var q = 0; q < 6; q++) { var a1 = at(e2, .15 + q * .12, 4), a2 = at(e2, .15 + q * .12, 13);
      R.member([a1[0], a1[1], 0], [a1[0], a1[1], 3.8], .25, .25, Ltrim); R.member([a2[0], a2[1], 0], [a2[0], a2[1], 3.8], .25, .25, Ltrim); }
    var pg = at(e2, .45, 8.5); R.box(pg[0], pg[1], 3.8, e2.l * .65, 10, .3, e2.rot, R.L.paint('#3a3a3e', .03), R.L.paint('#3a3a3e', .02));
    for (var g = 0; g < 5; g++) { var gq = at(e2, .15 + g * .15, 14.5); R.box(gq[0], gq[1], 0, 5, 1, 1.0, e2.rot, R.L.concrete(.04, '#9a968c'), R.L.concrete(.04, '#9a968c')); }

    /* ---- car parks, palms and trees ---- */
    R.trees([[-90, -70], [-90, -30], [-90, 10], [-90, 50], [-10, -60], [20, -40], [60, -30], [-30, 85], [30, 80], [80, 100], [160, 40]], 'palm', { h: 12 });
    R.trees([[-60, -120], [-20, -112], [20, -90], [60, -50]], 'tree', { h: 7 });

    /* ---- the street edge: a low stone-capped wall with square pillars along Paseo Verde and St. Rose, the curved
            monument wall with the name at their corner ---- */
    var Lst = R.L.concrete(.08, '#c9a888'), Lcap = R.L.concrete(.1, '#e8ddd0');
    var pv = R.sidePts([[196, 17], [177, 15], [149, 7], [125, -3], [103, -17], [94, -24], [80, -37], [53, -66], [41, -79], [23, -93], [7, -104], [-15, -115], [-28, -120], [-40, -124], [-54, -127], [-68, -128], [-86, -128]], 11);
    var sr = [[-97, -110], [-97, 100]];
    [pv, sr].forEach(function (ln) {
      for (var e = 0; e < ln.length - 1; e++) { var a = ln[e], b = ln[e + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), rot = Math.atan2(b[1] - a[1], b[0] - a[0]);
        R.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, l, .5, .9, rot, Lst, Lcap); }
      R.along(ln, 12, { start: 0 }).forEach(function (pt) { R.box(pt.x, pt.y, 0, 1.4, 1.4, 2.0, pt.rot, Lst, Lcap); R.box(pt.x, pt.y, 2.0, .5, .5, .3, pt.rot, R.L.light('#ffe2bc', 1.4)); }); });
    var arc = []; for (var a2 = 0; a2 <= 14; a2++) { var tt = (190 + 70 * a2 / 14) * PI / 180; arc.push([-80 + 13 * Math.cos(tt), -105 + 13 * Math.sin(tt)]); }
    var Lmon = R.L.concrete(.1, '#b89a7a');
    R.walls(arc, 0, 1.5, Lmon, 0, 0, true); R.walls(arc.map(function (q) { return [-80 + (q[0] + 80) * .95, -105 + (q[1] + 105) * .95]; }).reverse(), 0, 1.5, Lmon, 0, 0, true);
    R.ribbon(arc.map(function (q) { return [-80 + (q[0] + 80) * .975, -105 + (q[1] + 105) * .975]; }), .8, 1.5, Lcap);
    R.sign(-89.6, -114.6, .35, 10, 1.0, -PI / 4, { name: 'THE CLIFF', k: 1.2, color: '#fff4e4' });

    /* ---- construction ---- */
    if (uc) {
      R.scaffold(B2, 0, 8.4, { off: 1.4 });
      R.scaffold(K.rect(-46, 40, 1, 50, PI / 2), 0, 9.4, { off: 2.6 });
      R.floodlight(-60, 95, { h: 12, aim: -.4 }); R.floodlight(170, 110, { h: 12, aim: -2.6 });
      R.machine('loader', 100, 20, 2.6); R.machine('truck', 160, 90, PI); R.machine('excavator', -20, 90, .3);
      R.hoarding([[-90, 105], [10, 98], [170, 140]], { open: true, h: 2.2, spacing: 14 });
    }
    R.site(K.orient(K.clean([[-100, -118], [-60, -124], [-20, -110], [20, -82], [60, -45], [110, -10], [200, 25], [200, 150], [-100, 110]]), true), { feather: 18, padColor: uc ? '#2a2620' : '#1e1f22' });
    return R.finish();
  }
});
