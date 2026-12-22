/* Area15 Expansion (id 2048), Tourism, Under Construction. Site pictures: _photos/2048/hero.png (blank),
   _photos/2048/gallery-1.jpg (aerial rendering at dusk from over I-15: AREA15, and beside it the future Universal building).
   Research: _photos/2048/research/lp-1.jpg (May 2025 aerial, Laughing Place: the expansion topped out, a cluster of plain
   boxy halls in grey and white insulated panel with pale roofs and roof plant, one pale blue building with dark window
   bands, and the Boeing 747 fuselage, without wings, lifted to roof level between two of them, sandy ground, a frontage road
   and the freeway alongside), lp-2.jpg (the 747 on its raised deck, AREA15 in red on its side). Facts (notes-B.md): Zone 2,
   "eight buildings totaling 300,000 square feet", 20 acres; Universal Horror Unleashed about 110,000 sq ft, at the south end;
   the 747 a "150-foot-long fuselage section" as an "elevated nightlife venue". */
VDMModels.define('2048', {
  name: 'Area15 Expansion',
  archetype: 'entertainment halls (expansion beside an existing venue)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'The map point falls on the existing AREA15 building, which the city layer draws, so nothing is cleared. The ' +
    'expansion stands to its north, where the map data already carries eight new footprints; the halls are drawn on them ' +
    'at their own heights: at the south end the Universal Horror Unleashed hall (here 20 m high), then the other boxy halls ' +
    'in grey, white and pale blue panel, and the 747 fuselage (150 ft, here 46 m) lifted to roof level on a steel deck ' +
    'between two of them, as the May 2025 aerial shows. Assumed: the other halls\' sizes and positions (the eight ' +
    'buildings total 300,000 sq ft). Under construction as of late 2026: most halls finished, the northernmost still a ' +
    'steel frame with a crane, sandy ground, hoarding, materials and machines.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c0', material: 'precast' });
    var PI = Math.PI, uc = R.status === 'uc';
    function hall(x, y, w, d, H, col, o) { o = o || {}; R.shed(K.rect(x, y, w, d, 0), H, { color: col, clere: .1, plant: .35, skylights: o.sky == null ? 8 : o.sky, roofShade: .15, roofBoost: 3, docks: o.docks || [] }); }

    /* ---- the halls, on the footprints the map already carries for them (drawn here 0.6 m larger and at their real heights) ---- */
    var Lglz = R.facade('glass', { H: 2, lit: .7, albedo: '#2a2e34' });
    function hallR(ring, H, col, o) { o = o || {}; var r = K.offset(K.orient(ring, true), -.6);
      R.walls(r, 0, H + .8, R.L.shed(H, col, .1), 0); R.band(r, K.offset(r, .35), H + .8, H + .8, R.L.concrete(.01, '#9a9690'));
      var inn = K.offset(r, .35); R.walls(inn.slice().reverse(), H, H + .8, R.L.concrete(.005, '#6a6660'), H);
      R.cap(inn, [], H, R.L.roof(.15, K.obb(inn).rot, false, 3)); R.plant(inn, [], H, { density: .4, skylights: o.sky == null ? 6 : o.sky, blocks: 0, max: 18 });
      (o.bands || []).forEach(function (z) { R.walls(K.offset(r, -.3), z, z + 1.5, Lglz, z); }); return r; }
    // roofs in white single-ply membrane, as the aerial shows
    // Universal Horror Unleashed: the big grey hall at the south end, its entry canopy facing the plaza
    var uni = hallR([[-60.3, 164.4], [16.6, 161.5], [19.0, 223.6], [-57.9, 226.5]], 20, '#9a9ea4', { sky: 10 });
    R.walls(K.offset(uni, -.3), 0, 1.4, R.L.paint('#2c2e32', .03), 0);
    R.canopy(K.rect(-20, 156, 34, 10, 0), 5.2, 6, { color: '#ffd8c0', soffit: .7, pool: .2 });
    hallR([[-152.7, 168.7], [-78.2, 166.5], [-76.3, 227.4], [-150.8, 229.6]], 16, '#cfc8b8');
    hallR([[-64.1, 320.6], [-66.3, 259.1], [9.0, 256.5], [11.1, 317.9]], 14, '#a4a8ae');
    hallR([[53.0, 247.0], [56.4, 192.3], [60.0, 192.6], [61.8, 168.4], [87.8, 170.4], [81.5, 249.0]], 18, '#a8bccc', { sky: 3, bands: [4.5, 9, 13.5] });
    hallR([[81.4, 250.7], [81.5, 267.4], [76.8, 301.7], [76.8, 328.7], [58.3, 327.7], [63.0, 252.1], [77.5, 252.5]], 12, '#b8b4ac', { sky: 2 });
    hallR([[84.0, 159.4], [71.6, 159.4], [71.3, 151.1], [84.3, 151.2]], 6, '#d8d4cc', { sky: 0 });
    hallR([[117.9, 185.5], [131.3, 216.9], [112.5, 225.4], [98.8, 193.1]], 9, '#c8c4bc', { sky: 0 });
    var last = [[-161.6, 264.2], [-85.8, 260.7], [-83.0, 321.8], [-158.7, 325.3]];
    if (!uc) hallR(last, 14, '#d0c8b8');
    else { R.shedFrame({ x: -122, y: 293, w: 76, d: 61, rot: -.045 }, 13, { deck: .35 }); R.crane(-80, 340, { h: 34, jib: 40, rot: PI * 1.2 }); }

    /* ---- the 747 fuselage lifted to roof level between the Universal hall and the blue hall ---- */
    var jy = 205, x0 = 12, x1 = 58, zc = 22.5, rf = 3.25, Lw = R.L.concrete(.04, '#f2f2f0');
    R.box((x0 + x1) / 2, jy, 18, 40, 12, .6, 0, R.L.concrete(.08, '#a8a49c'), R.L.concrete(.06, '#b8b4ac'));
    [[24, -5], [24, 5], [46, -5], [46, 5]].forEach(function (q) { R.member([q[0], jy + q[1], 0], [q[0], jy + q[1], 18], .8, .8, R.L.paint('#6a6c70', .03)); });
    function fus(s) { if (s > .78) { var t = (s - .78) / .22; return rf * Math.sqrt(Math.max(.02, 1 - t * t * .9)); } return rf; }
    R.surface(function (s, t) { var a = t * 2 * PI, r = fus(s); return [x0 + (x1 - x0) * s, jy + Math.cos(a) * r, zc + Math.sin(a) * r * 1.03]; }, 18, 12, Lw);
    R.cap(K.circle(x0, jy, rf, 12), [], zc, Lw);
    R.surface(function (s, t) { var w = 2.2 * Math.min(1, s * 2.5) * (s > .85 ? Math.sqrt(Math.max(0, 1 - (s - .85) / .15 * .95)) : 1), a = t * PI;
      return [x1 - 24 + 22 * s, jy + Math.cos(a) * w, zc + rf * .7 + Math.sin(a) * w * 1.15]; }, 10, 6, Lw);
    [-1, 1].forEach(function (sd) { R.member([x0 + 1, jy + sd * (rf - .02), zc + .8], [x1 - 6, jy + sd * (rf - .02), zc + .8], .1, .3, R.L.light('#ffe0b0', .8));
      R.box(x0 + 22, jy + sd * (rf + .02), zc - .6, 7, .05, 1.4, 0, R.L.paint('#d0202a', .15), R.L.paint('#d0202a', .15)); });

    /* ---- the open-air art yard and the ground ---- */
    R.pad(K.rect(-35, 245, 240, 190, 0), { color: '#b09878', feather: 20, alpha: .75 });   // the sandy yard between the halls
    R.trees([[-68, 150], [-90, 150], [30, 150], [40, 240], [-72, 240], [-74, 290]], 'palm', { h: 9 });
    if (uc) {
      R.hoarding([[-170, 340], [-70, 340]], { open: true, h: 2.4, spacing: 14 });
      R.machine('loader', -40, 335, 1.2); R.machine('truck', -60, 345, PI / 2); R.machine('excavator', -170, 300, .3);
      for (var m = 0; m < 8; m++) R.box(-40 + (m % 4) * 8, 250 + Math.floor(m / 4) * 4, 0, 6.5, 2.2, 1.0, 0, R.L.paint('#7a6a58', .02), R.L.paint('#8c7a64', .02));
      [[-170, 340], [-75, 340]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 14, aim: Math.atan2(293 - q[1], -122 - q[0]), k: .1 }); });
    }
    R.site(K.rect(-15, 245, 300, 200, 0), { pad: false, feather: 20 });
    return R.finish();
  }
});
