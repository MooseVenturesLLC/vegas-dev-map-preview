/* The Foundry (id 3030), Non-Tourism, Under Construction. Picture: _photos/3030/gallery-1.jpg is only the builder's logo.
   Research (notes-D.md): the City of Las Vegas sold the Cashman Center site (50.54 acres) to Lennar through Greystone
   Nevada; approval for 1,071 for-sale homes, 781 townhome lots on the Cashman site and 290 lots on the 22.77-acre former
   Grant Sawyer site across Washington Avenue; the sale closed in December 2026; Cashman Field still stood after its final
   match in October 2026; demolition of the Grant Sawyer building began in 2026; vertical construction targeted for
   October 2027. No home design has been published. */
VDMModels.define('3030', {
  name: 'The Foundry',
  archetype: 'housing (site works before the townhomes)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'What the project looks like now: the land is sold and being prepared; the homes themselves (781 townhomes on this ' +
    'site) are not designed in public and vertical building is targeted for October 2027, so no houses are drawn. The ' +
    'model is the site works on the former Cashman Center parking east of the ballpark: a graded pad, earth stockpiles, ' +
    'excavators, loaders and trucks, site offices, hoarding along Washington Avenue and the drive, mast lights. clear 0: ' +
    'Cashman Field and the Cashman Center buildings still stand and stay drawn by the city layer. Placement from the ' +
    'street data; the works area and its size (about 150 x 230 m) are assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'stucco' });
    var PI = Math.PI, i;
    var pad = K.rect(215, 70, 150, 230, 0);
    R.pad(pad, { color: '#5a4c3c', feather: 10, alpha: .85 });
    // graded lanes and compaction stripes, a haul road
    for (i = 0; i < 9; i++) R.ribbon([[148, -40 + i * 26], [282, -40 + i * 26]], 2.6, .06, R.L.concrete(.02, i % 2 ? '#6a5a46' : '#5c4e3e'));
    R.ribbon([[150, 186], [150, -44], [280, -44]], 8, .08, R.L.concrete(.03, '#7a6c58'));
    // stockpiles of earth and crushed concrete from the old car park
    [[250, 150, 16, 5], [272, 118, 11, 3.6], [180, 140, 13, 4.4], [262, 10, 12, 3.8]].forEach(function (m, k) {
      R.surface(function (s, t) { var a = s * 2 * PI, r = m[2] * Math.sin(t * PI / 2); return [m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r * .8, m[3] * Math.cos(t * PI / 2)]; }, 14, 4,
        R.L.concrete(.05, k === 3 ? '#a8a49c' : '#8c765a'), { from: [m[0], m[1], -10] }); });
    // machines
    R.machine('excavator', 236, 140, 2.6); R.machine('excavator', 196, 60, .4); R.machine('loader', 256, 30, PI);
    R.machine('truck', 224, 120, -PI / 2); R.machine('truck', 160, 100, PI / 2); R.machine('roller', 210, 0, 0); R.machine('truck', 268, -30, PI);
    // site offices with lit windows, a container, parked pickups
    var Lw = R.L.light('#ffe2b8', .6);
    [[176, 172], [176, 162]].forEach(function (p) { R.box(p[0], p[1], .6, 14, 3.6, 3.0, 0, R.L.paint('#dedcd6', .05), R.L.paint('#9a9890', .03)); R.box(p[0], p[1] - 1.82, 1.8, 8, .05, 1.0, 0, Lw); });
    R.box(196, 172, 0, 12, 2.5, 2.6, 0, R.L.paint('#2e5a8a', .04), R.L.paint('#2e5a8a', .03));
    for (i = 0; i < 4; i++) R.box(204 + i * 3.4, 160, 0, 2.0, 5.2, 1.8, 0, R.L.paint(['#e8e6e0', '#3a3c40', '#9a2a22', '#c8c8c4'][i], .06), R.L.paint('#888', .04));
    // hoarding along Washington Avenue and the east drive, mast lights
    R.hoarding([[142, 186], [290, 186], [290, -46]], { open: true, h: 2.2, spacing: 14, color: '#3a3f46' });
    [[146, 180], [286, 180], [286, -40], [146, -40]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, aim: Math.atan2(70 - q[1], 215 - q[0]), k: .12 }); });
    R.site(K.rect(215, 70, 154, 234, 0), { feather: 8, pad: false });
    return R.finish();
  }
});
