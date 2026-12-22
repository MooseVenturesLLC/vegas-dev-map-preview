/* Henderson Preschool and Education Center (id 2853), Non-Tourism, Under Construction. Pictures: _photos/2853/hero.jpg and
   gallery-1.jpg (the entrance front: a single-storey school in dark charcoal brick on the left and pale grey block on the
   right, a taller entrance volume clad in vertical boards in teal, white and charcoal, a deep flat charcoal canopy with
   lit strips underneath on thin red, green and blue columns, storefront glazing with coloured panels, windows with lime
   green surrounds, the name in letters on the brick, parking in front). */
VDMModels.define('2853', {
  name: 'Henderson Preschool and Education Center',
  archetype: 'school (single storey)',
  status: 'Under Construction',
  clear: 0,
  offset: [-140, 38],
  rot: 180,
  note: 'The renderings show one single-storey school: a charcoal brick wing with the name, a taller entrance block clad ' +
    'in vertical teal, white and charcoal boards, a deep charcoal canopy on thin red, green and blue columns over the glazed ' +
    'entrance, a pale grey block wing with a dark fascia, parking in front. Research: the city gives "an estimated cost of ' +
    '$17.6 million with completion in 2027"; "The 17,000-square-foot facility" for "about 160 children ages 2 to 5" (KTNV, ' +
    'groundbreaking report, read 2026-12-22); eight classrooms, 122 Scarhill Track Ave. (NVBEX, 2026-12-11); the Review-Journal and KTNV place it "at the corner of Scarhill Track Avenue and Black Palace Street". ' +
    'Placed at that corner (roads from the map, about 150 m west of the map point), entrance facing north to Scarhill with ' +
    'the parking in front, play yard behind. Size from the research: about 1,600 m2 (brick wing 34 x 18 m, entrance block ' +
    '16 x 20 m and 8.2 m high, grey wing 34 x 20 m). clear 0: the corner holds no mapped buildings and the map point is not ' +
    'on the lot. Under construction: closed in, scaffold on the grey wing, the play yard graded but not fitted.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#4a4a4e', podium: '#bfbfbd', glass: '#2a3a48', coat: .3, light: '#fff0dc' } });
    var PI = Math.PI, uc = R.status === 'uc';
    var Lbrick = R.facade('stone', { H: 5.6, lit: .5, albedo: '#46464a', wash: .7, style: 0 });
    var Lblock = R.facade('plain', { H: 5.2, albedo: '#c9c9c6' });
    var Ldark = R.L.paint('#2c2e33', .03), Lwhite = R.L.concrete(.08, '#e8e8e4');

    /* ---- the brick wing (left, west), the entrance block (middle), the grey wing (right, east) ---- */
    var brick = K.rect(-30, 0, 34, 18, 0);
    R.tower(brick, 5.6, { facade: 'stone', lit: .0, crown: 0, parapet: .6, plant: .5, albedo: '#46464a', wash: .7, kind: 'hotel' });
    var ent = K.rect(-5, -1, 16, 20, 0);
    R.walls(ent, 0, 8.2, R.facade('plain', { H: 8.2, albedo: '#2c2e33' }), 0);
    R.cap(K.offset(ent, .3), [], 8.2, R.L.roof(.3)); R.band(ent, K.offset(ent, .3), 8.4, 8.4, Ldark);
    var grey = K.rect(20, 1, 34, 20, 0);
    R.walls(grey, 0, 5.6, R.L.concrete(.1, '#d2d2ce'), 0); R.cap(grey, [], 5.0, R.L.roof(.3)); R.plant(K.offset(grey, 1), [], 5.0, { density: .6, skylights: 0 });
    R.walls(K.offset(grey, -.15), 4.2, 5.6, Ldark, 4.2);                                     // the charcoal fascia band on top

    /* ---- the entrance block: vertical boards in teal, white and charcoal across its front, glazing below ---- */
    var cols = ['#2b8c92', '#2a2c30', '#56b8b4', '#2a2c30', '#e6e6e2', '#2a2c30', '#2b8c92', '#1f6f78', '#2a2c30', '#56b8b4'];
    var fy = -11.05, n = 26;
    for (var i = 0; i < n; i++) { var x = -12.7 + i * .6, c = cols[i % cols.length];
      R.box(x, fy - .1, 5.5, .55, .3, 2.6, 0, R.L.paint(c, .1), R.L.paint(c, .1));            // above the canopy
      if (i < 7) R.box(x, fy - .1, 0, .55, .3, 5.5, 0, R.L.paint(c, .1), R.L.paint(c, .1));  // a full-height panel left of the door
    }
    // storefront glazing with coloured panels (blue, lime, red) and the doors
    var Lsf = R.facade('glass', { H: 4.2, lit: .9, albedo: '#33414e', coat: .2, light: '#ffe8cc' });
    R.box(1.2, fy - .05, 0, 10.5, .2, 4.2, 0, Lsf, Lsf);
    [['#2c55a8', -2.5, 1.2, 2.6], ['#7fbf3e', 0, 2.8, 1.2], ['#b0303a', 3.2, .3, 1.0], ['#2c55a8', 5.4, 2.2, 1.6]].forEach(function (p) {
      R.box(p[1], fy - .2, p[2], 1.1, .1, p[3], 0, R.L.paint(p[0], .12), R.L.paint(p[0], .12)); });
    for (var m = 0; m < 8; m++) R.box(-4 + m * 1.5, fy - .2, 0, .12, .12, 4.2, 0, Lwhite, Lwhite);

    /* ---- the deep charcoal canopy along the brick wing and the entrance, lit strips under it, coloured columns ---- */
    var cy0 = -9, cy1 = -14.4, ch = 4.4;
    R.box(-22, (cy0 + cy1) / 2, ch, 48, cy0 - cy1, .7, 0, Ldark, R.L.roof(.4));
    R.cap(K.rect(-22, (cy0 + cy1) / 2, 47.6, cy0 - cy1 - .4, 0), [], ch - .01, R.L.concrete(.08, '#d8d4cc'), true);
    for (var s = 0; s < 8; s++) R.box(-42 + s * 5.6, -12, ch - .05, 2.6, .2, .05, 0, R.L.light('#fff4e6', 2.2), R.L.light('#fff4e6', 2.2));
    R.glow(-22, -12.5, .2, 28, 6, 0, '#ffecd2', .16);
    [['#c8343a', 3.4, -.25], ['#7fbf3e', 4.6, 0], ['#2f74c8', 5.8, .25]].forEach(function (p) {
      R.member([p[1] - p[2], -13.6, 0], [p[1] + p[2], -13.9, ch], .22, .22, R.L.paint(p[0], .2)); });
    // the name on the brick above the canopy (as on the rendering)
    R.sign(-30, -9.35, 6.0, 16, 1.2, 0, { name: 'HENDERSON PRESCHOOL', k: .9, color: '#f4f2ee' });

    /* ---- windows: brick wing windows with lime surrounds, ribbon windows in the grey wing ---- */
    var Lwin = R.facade('glass', { H: 3, fb: 1.2, lit: .5, albedo: '#2e3a44', coat: .2, light: '#ffe6c4' });
    [-40, -29].forEach(function (x) { R.box(x, -9.1, 1.4, 6.0, .15, 1.5, 0, Lwin, Lwin); R.box(x + 4.1, -9.15, 1.0, .9, .12, 2.2, 0, R.L.paint('#8cc63e', .12), R.L.paint('#8cc63e', .12)); });
    [10, 22, 34, 44].forEach(function (x) { R.box(x, -9.05, 1.4, 8, .15, 1.6, 0, Lwin, Lwin); });
    [-5, 7].forEach(function (y) { R.box(37.08, y, 1.4, .15, 6, 1.6, 0, Lwin, Lwin); });

    /* ---- the grounds: parking in front, walks, planting, boulders, playgrounds behind ---- */
    R.cap(K.rect(-4, -17, 104, 5, 0), [], .1, R.L.concrete(.03, '#bdb8ae'));
    R.parkingLot(K.rect(-6, -30, 80, 22, 0), { lamp: 26 });
    R.trees([[-46, -14.5], [-18, -15], [14, -15], [32, -15]], 'tree', { h: 4.5, color: '#43603a' });
    R.hedge([[-48, -10.2], [-35, -10.2]], 0, 1.6, .9); R.hedge([[8, -10.2], [36, -10.2]], 0, 1.6, .9);
    [[-49, -18], [-46.5, -18.6], [-44, -18]].forEach(function (p) { R.box(p[0], p[1], 0, 2.2, 1.6, .9, R.rand(), R.L.concrete(.05, '#c8aa80'), R.L.concrete(.05, '#c8aa80')); });
    // play yards behind the brick wing: soft surface, a play structure, shade sails (fitted when finished)
    var yard = K.rect(-26, 28, 40, 34, 0);
    if (uc) R.pad(yard, { color: '#a89a80', feather: 3 }); else R.cap(yard, [], .08, R.L.paint('#3e6c86', .04));
    if (!uc) {
      R.box(-30, 26, 0, 6, 3, 2.6, 0, R.L.paint('#e0a020', .1), R.L.paint('#2f74c8', .1)); R.box(-22, 36, 0, 4, 4, 1.8, .4, R.L.paint('#c8343a', .1), R.L.paint('#7fbf3e', .1));
      [[-34, 22, '#e6e2d8'], [-18, 24, '#56b8b4'], [-26, 38, '#e6e2d8']].forEach(function (p) {
        R.facePoly([[[p[0] - 5, p[1] - 4], 3.6], [[p[0] + 5, p[1] - 4], 4.4], [[p[0], p[1] + 5], 3.8]], R.L.canvas(p[2], .12)); });
    }
    R.walls(K.offset(yard, -.2), 0, 1.4, R.L.paint('#2c2e33', .02), 0);   // the yard fence
    R.trees([[-48, 48], [-4, 48], [-48, 14]], 'tree', { h: 7 });

    /* ---- construction ---- */
    var site = K.rect(-6, 2, 100, 96, 0);
    if (uc) {
      R.scaffold([[3, -9], [37.5, -9]], 0, 6.2, { open: true, off: 1.4 });
      R.hoarding([[-54, -45], [42, -45]], { open: true, h: 2.2, spacing: 12 });
      R.floodlight(-52, -42, { h: 12, aim: .9 }); R.floodlight(40, -42, { h: 12, aim: 2.2 }); R.floodlight(-52, 46, { h: 12, aim: -.6 });
      R.machine('loader', -30, 30, .7); R.machine('truck', 24, -30, 0); R.machine('roller', 4, -36, PI);
      for (var q = 0; q < 4; q++) R.box(10 + q * 4, 20 + (q % 2) * 3, 0, 3.2, 2.4, 1.4, 0, R.L.paint('#6e6052', .02), R.L.paint('#8c7a64', .02));
    }
    R.site(site, { feather: 18, padColor: uc ? '#25231f' : '#1e1f22' });
    return R.finish();
  }
});
