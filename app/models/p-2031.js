/* Sunset Station Renovations (id 2031), Tourism, Under Construction. Pictures: _photos/2031/gallery-1.jpg (inside: the new
   sportsbook, a round centre bar under a big ring of video walls), _photos/2031/gallery-2.jpg (inside: a round bar under
   a mirrored ceiling with stained glass arches). Both are interiors of the casino that already stands. */
VDMModels.define('2031', {
  name: 'Sunset Station Renovations',
  archetype: 'renovation',
  status: 'Under Construction',
  clear: 0,
  offset: [16, 70],
  rot: 0,
  note: 'A renovation inside the casino that already stands: "a new sportsbook, a country western bar, a Mexican ' +
    'restaurant, and a redesigned center bar" (project record); both pictures are interiors. No exterior work was found ' +
    'published (searched 2026-12-18), so the building is left to the city layer and the model is the light outside touch ' +
    'of interior works: a fenced contractor yard with stacked site offices, containers, skips for the strip-out, a ' +
    'telehandler, a truck and site lights, set in the corner of the guest car park north of the casino by offset [16, 70] (the map ' +
    'point falls inside the building\'s footprint), with the solid outline of the works yard. Assumed: the yard ' +
    'about 46 x 30 m and its position.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'stucco' });
    var PI = Math.PI;
    var yard = K.rect(0, 0, 46, 30, 0);
    R.pad(yard, { color: '#8e8676', feather: 3 });
    R.hoarding(yard, { h: 2.4, spacing: 12, color: '#2a3440' });
    // two-storey stack of site offices with lit windows and an outside stair
    var Loff = R.L.paint('#d8d4cc', .05), Lwin = R.L.light('#ffe6c4', .9);
    [[-12, 8, 0], [-12, 8, 2.7], [-12, -4, 0]].forEach(function (o) {
      R.box(o[0], o[1], o[2], 12, 3, 2.6, 0, Loff, R.L.paint('#9a968e', .02));
      for (var w = 0; w < 3; w++) R.box(o[0] - 4 + w * 4, o[1] - 1.53, o[2] + 1.1, 1.4, .05, .9, 0, Lwin, Lwin); });
    R.member([-4.6, 6.2, 0], [-4.6, 9.8, 2.7], .9, .15, R.L.paint('#5c6268', .04));
    R.box(-12, 8, 5.3, 12, 3, .1, 0, R.L.paint('#9a968e', .02));
    // storage containers, skips with strip-out (old carpet, panels), a stack of new fit-out crates
    [['#7a3a2c', 12, 12], ['#2c4a6a', 12, 8.6], ['#6a6a40', 12, 5.2]].forEach(function (c) { R.box(c[1], c[2], 0, 12, 2.4, 2.6, 0, R.L.paint(c[0], .03), R.L.paint(c[0], .02)); });
    [[16, -8], [8, -10]].forEach(function (p) { R.box(p[0], p[1], 0, 6, 2.4, 1.6, 0, R.L.paint('#c8701c', .06), R.L.paint('#3a3430', .02));
      R.box(p[0], p[1], 1.6, 5.4, 2.0, .4, 0, R.L.paint('#5a3a3a', .03), R.L.paint('#6a4a42', .03)); });
    for (var k = 0; k < 6; k++) R.box(-2 + (k % 3) * 2.4, -10 + Math.floor(k / 3) * 2.2, 0, 2, 1.8, 1.2, 0, R.L.paint('#b8a080', .04), R.L.paint('#c8b090', .04));
    R.machine('loader', 4, 0, .3, { color: '#d06a18' }); R.machine('truck', 32, -6, PI);
    R.floodlight(-21, -13, { h: 10, aim: .6, k: .14 }); R.floodlight(21, 13, { h: 10, aim: -2.5, k: .14 });
    R.pad(K.offset(yard, -3), { color: '#25231f', feather: 10 });
    R.site(K.circle(0, 0, 34, 40), { pad: false });
    return R.finish();
  }
});
