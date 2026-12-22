/* Allegiant Stadium North Entry / Hacienda Pedestrian Plaza (id 3808), Tourism, Planned. Picture: _photos/3808/hero.jpg
   (a map only: the site outlined over Lot C between Allegiant Stadium Way, Dean Martin Drive, Hacienda Avenue and
   Al Davis Way, with a tongue reaching up onto Hacienda Avenue at its east end). */
VDMModels.define('3808', {
  name: 'Allegiant Stadium North Entry / Hacienda Pedestrian Plaza',
  archetype: 'elevated plaza over a ride-hail area',
  status: 'Planned',
  clear: 120,
  rot: 0,
  note: 'The only picture is a map of the site, so this is the most likely form from the description: a platform from the ' +
    'Hacienda Avenue bridge over the Lot C car park, a pedestrian plaza on top leading to the stadium\'s north entry, ' +
    'and a covered ride-hail area underneath. Modelled: a deck about 178 x 74 m at 9 m on a grid of columns, joined to ' +
    'Hacienda Avenue at its north-east corner as the map shows; on top planters with trees, light poles, shade canopies ' +
    'and a glass edge; a wide stair down to Al Davis Way facing the stadium; underneath lit lanes with waiting cars. ' +
    'Every size is assumed and kept plain, as the design is not published.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0de', material: { stone: '#dcd8d0', podium: '#c8c4bc' } });
    var PI = Math.PI, H = 9, x0 = -88, x1 = 90, y0 = -34, y1 = 40;
    var deck = K.orient([[x0, y0], [x1, y0], [x1, 62], [30, 62], [30, y1], [x0, y1]], true);
    var Lc = R.L.concrete(.1, '#cfcbc2');

    /* ---- underneath: the ride-hail lanes, lit soffit, columns ---- */
    R.cap(deck, [], H - .9, R.L.light('#f4f0ff', .75), true);
    R.walls(deck, H - .9, H + .2, R.L.concrete(.04, '#e4e0d8'), H - .9);              // the deck edge
    R.walls(deck, H + .2, H + 1.3, R.L.light('#eef4ff', .5), H + .2);                   // the glass balustrade, lit
    for (var x = x0 + 8; x <= x1 - 6; x += 18) for (var y = y0 + 7; y <= y1 - 5; y += 16) R.box(x, y, 0, 1.1, 1.1, H - .9, 0, Lc, Lc, true);
    [[x0 + 4, x1 - 4, -12], [x0 + 4, x1 - 4, 12]].forEach(function (l) { R.road([[l[0], l[2]], [l[1], l[2]]], 13, { lanes: 2, kerb: true }); });
    R.cap(K.rect(1, 0, x1 - x0 - 10, 10, 0), [], .2, R.L.concrete(.04, '#b8b4ac'));     // the waiting island
    for (var i = 0; i < 14; i++) { var cxp = x0 + 14 + i * 12, side = i % 2 ? -1 : 1, cx2 = cxp + 3 * R.rand();
      R.box(cx2, side * 16.5, .1, 4.6, 1.9, 1.35, 0, R.L.paint(['#d8d8dc', '#2a2c30', '#8a9098', '#6a2a24'][i % 4], .05), R.L.paint('#1c1d20', .03)); }
    R.glow(1, 3, .2, 95, 40, 0, '#f0f0ff', .4);
    [-18, -6, 6, 18].forEach(function (yy) { R.member([x0 + 3, yy, H - 1.05], [x1 - 3, yy, H - 1.05], .5, .12, R.L.light('#f4f6ff', 2.2)); });

    /* ---- on top: the plaza ---- */
    R.cap(deck, [], H + .2, R.L.concrete(.07, '#958e82'));
    R.ribbon([[x0 + 6, 2], [x1 - 2, 2]], 12, H + .24, R.L.concrete(.1, '#b8b0a2'));                 // the promenade to the bridge
    R.ribbon([[-10, y0 + 1], [-10, 2]], 16, H + .24, R.L.concrete(.1, '#b8b0a2'));                   // and down to the stair
    R.glowLine([[x0 + 6, -4], [x1 - 2, -4]], .6, H + .4, '#ffe6c4', .5); R.glowLine([[x0 + 6, 8], [x1 - 2, 8]], .6, H + .4, '#ffe6c4', .5);
    var Lpl = R.L.concrete(.12, '#d4cec4');
    [[-62, 18], [-30, 22], [2, 18], [34, 22], [-62, -14], [-30, -18], [2, -14], [34, -18], [66, 4]].forEach(function (p, k) {
      var pr = K.rect(p[0], p[1], 14, 7, 0); R.walls(pr, H + .2, H + 1, Lpl, H + .2); R.lawn(K.offset(pr, .4), [], H + .95, '#3d5434');
      R.tree(p[0] - 3.5, p[1], { h: 6.5, y0: H + 1 }); R.tree(p[0] + 3.5, p[1], { h: 6, y0: H + 1 }); });
    [-46, -14, 18, 50].forEach(function (cx) {                                          // shade canopies on slim posts
      R.box(cx, 2, H + 5.6, 16, 9, .5, 0, R.L.concrete(.04, '#ecebe6'), R.L.concrete(.06, '#9c9890'));
      R.cap(K.rect(cx, 2, 15.6, 8.6, 0), [], H + 5.58, R.L.light('#ffe6c4', .55), true);
      [[-7, -4], [7, -4], [-7, 4], [7, 4]].forEach(function (q) { R.member([cx + q[0], 2 + q[1], H + .2], [cx + q[0], 2 + q[1], H + 5.6], .25, .25, R.L.paint('#d8d8d4', .1)); });
      R.glow(cx, 2, H + .4, 12, 8, 0, '#ffd8a8', .16); });
    R.along([[x0 + 4, y0 + 3], [x1 - 4, y0 + 3], [x1 - 4, y1 - 3], [x0 + 4, y1 - 3]], 22).forEach(function (p) {
      R.member([p.x, p.y, H + .2], [p.x, p.y, H + 7], .18, .18, R.L.paint('#4a4b50', .02)); R.box(p.x, p.y, H + 7, .5, .5, .3, 0, R.L.light('#ffe2bc', 2), R.L.light('#ffe2bc', 2));
      R.glow(p.x, p.y, H + .4, 9, 9, 0, '#ffd6a0', .12); });
    // the tongue onto Hacienda Avenue: the plaza meets the bridge sidewalk
    R.ribbon([[60, 62], [60, 40]], 60, H + .25, R.L.concrete(.12, '#c4beb2'));

    /* ---- the stair down to Al Davis Way, toward the stadium ---- */
    for (var s = 0; s < 14; s++) { var hs = H - (s + 1) * H / 14; R.box(-10, y0 - .9 - s * .65 - .3, Math.max(0, hs), 44, .65, H / 14, 0, Lc, R.L.concrete(.04, '#d8d2c8')); }
    R.walls([[-32.5, y0], [-32.5, y0 - 10]], 0, H + 1, Lc, 0, 0, true); R.walls([[12.5, y0 - 10], [12.5, y0]], 0, H + 1, Lc, 0, 0, true);
    R.glow(-10, y0 - 12, .3, 26, 8, 0, '#ffe0b8', .14);

    /* ---- the site ---- */
    R.site(deck, { feather: 18, padColor: '#232325' });
    return R.finish();
  }
});
