/* Halo Tower (id 2074), Non-Tourism, Planned. Picture on the site: _photos/2074/hero.jpg (an older rendering with a red band
   folding into a red roof canopy). Research (notes-F.md): the current design in the 2026 leasing renderings
   (_photos/2074/research/rebiz.jpg, ktnv-3.png): eight storeys, a charcoal frame round dark glass with white-framed glass
   bays pushed out of the face here and there, white glass end bays, a red vertical band near the east end that rises into
   a deep overhanging flat roof canopy with a red edge, a red line over the recessed ground floor, the HALO TOWER name on
   the dark crown; a parking garage beside it. */
VDMModels.define('2074', {
  name: 'Halo Tower',
  archetype: 'office building',
  status: 'Planned',
  clear: 70,
  rot: 0,
  note: 'Current design from the 2026 leasing renderings: an "eight-story Class A office property" of "220,000 square feet" ' +
    'with "28,571-square-foot floor plates" and "15- to 17-foot lobby heights" and a rooftop boardroom and amenity deck ' +
    '(press, June 2026; ground broken, occupancy planned for the third quarter of 2028), at the north-east corner of West ' +
    'Sunset Road and Riley Street (leasing listing), across from IKEA, with an adjacent parking garage (press). Placed on ' +
    'the vacant lot at that corner (map data), long face to Sunset Road. Assumed: footprint about 76 x 34 m, about 34 m to ' +
    'the main roof, the eighth floor about half a floor under the canopy, the garage about 84 x 64 m, five levels, behind ' +
    'the tower. The record still says planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1e2', material: { stone: '#c4c6ca', glass: '#2c3a48', coat: .4, podium: '#c8c8c8' } });
    var PI = Math.PI, i, f;
    var cx = -8, cy = -14, W = 76, D = 34, G = 5.2, FL = 4.1, TOP = G + 7 * FL;          // the main roof at 33.9 m
    var x0 = cx - W / 2, x1 = cx + W / 2, yS = cy - D / 2, yN = cy + D / 2;
    var Lch = R.L.concrete(.1, '#3c3d42'), Lwh = R.L.concrete(.05, '#f2f2ee'), Lred = R.L.paint('#b8141c', .05);
    var body = K.rect(cx, cy, W, D, 0);

    /* ---- the glass body, the charcoal frame grid ---- */
    R.walls(K.offset(body, 2.4), 0, G, R.facade('glass', { H: G, lit: .9, albedo: '#34424e', light: '#ffeedd' }), 0);   // recessed lobby
    R.cap(body, [], G, Lch, true);
    R.walls(body, G, TOP, R.facade('glass', { H: TOP, lit: .5, coat: .55, albedo: '#2c3a48', light: '#eef4ff', fb: G }), 0);
    for (f = 0; f <= 7; f++) { var yb = G + f * FL; R.walls(K.offset(body, -.35), yb - .5, yb + .45, Lch, yb - .5); }
    // vertical charcoal piers every 9 m on the long faces, columns at the recessed ground floor
    for (var x = x0 + 9; x < x1 - 4; x += 9) [yS, yN].forEach(function (yy, k) {
      R.box(x, yy + (k ? .35 : -.35), G, .8, .9, TOP - G, 0, Lch, Lch);
      R.box(x, yy + (k ? -1 : 1), 0, .9, .9, G, 0, Lch, Lch); });
    // the white glass end bays (west and east), banded white at each floor
    [[x0 + 4.5, 9], [x1 - 4.5, 9]].forEach(function (e) {
      var r = K.rect(e[0], cy, e[1], D + 1.2, 0);
      R.walls(r, G, TOP + 1, R.facade('glass', { H: TOP + 1, lit: .25, coat: .25, albedo: '#b4c6d4', light: '#eef4ff', storey: 4 }), 0);
      for (f = 0; f <= 7; f++) R.walls(K.offset(r, -.15), G + f * FL - .3, G + f * FL + .25, Lwh, G + f * FL - .3);
      R.cap(r, [], TOP + 1, R.L.roof(.2)); });
    // the white-framed glass bays pushed out of the south and north faces, staggered floor to floor
    var bays = [[-22, 2, 18], [4, 3, 16], [-28, 4, 14], [-6, 5, 20], [-8, 6, 16], [6, 1, 14]];
    bays.forEach(function (b, k) { [-1, 1].forEach(function (sd) {
      var bx = b[0] + (sd > 0 ? 6 : 0), by = sd < 0 ? yS - .7 : yN + .7, y0 = G + b[1] * FL + .1, h = FL - .2, ring = K.rect(bx, by, b[2], 1.4, 0);
      R.walls(ring, y0 + .25, y0 + h - .25, R.facade('glass', { H: h, lit: .3, coat: .5, albedo: '#3a4c5e', light: '#eef4ff' }), y0);
      R.walls(K.offset(ring, -.25), y0, y0 + .3, Lwh, y0); R.walls(K.offset(ring, -.25), y0 + h - .3, y0 + h, Lwh, y0 + h - .3);
      R.cap(K.offset(ring, -.25), [], y0 + h, Lwh); R.cap(K.offset(ring, -.25), [], y0, Lwh, true);
      R.box(bx - b[2] / 2 - .1, by, y0, .3, 1.9, h, 0, Lwh, Lwh); R.box(bx + b[2] / 2 + .1, by, y0, .3, 1.9, h, 0, Lwh, Lwh); }); });
    // the red line over the lobby along Sunset Road
    R.box(cx, yS - .5, G - .6, W - 18, 1.0, .7, 0, Lred, Lred);

    /* ---- the eighth floor (half a floor), the amenity deck, the roof canopy with its red edge ---- */
    var p8 = K.rect(12, cy, 34, D - 4, 0);
    R.tower(p8, TOP + 4.2, { base: TOP, facade: 'glass', lit: .55, crown: 0, parapet: 0, plant: 0, coat: .5, albedo: '#2e3c4a', light: '#ffeedd', roof: 'none' });
    R.deck(K.rect(-23, cy, 30, D - 3, 0), [], TOP + .05, .02, '#9a9284');
    R.walls(K.offset(K.rect(-23, cy, 30, D - 3, 0), .2), TOP + .05, TOP + 1.2, R.L.glassRoof('#cfe6f0', .08), TOP);
    R.trees([[-32, cy - 8], [-14, cy + 8]], 'tree', { h: 3.5, y0: TOP, color: '#6a7a34' });
    var CH = TOP + 5.6, can = K.rect(2, cy, W + 10, D + 12, 0);
    // the canopy: dark standing-seam metal on top, framed by the red rim that is seen from above as well as from the street
    R.box(2, cy, CH, W + 10, D + 12, .9, 0, R.L.mat('#3c3d42'), R.L.shell('#4a4c52', .05, 1.2));
    R.band(K.offset(can, -.05), K.offset(can, 1.6), CH + .95, CH + .95, Lred);
    R.walls(K.offset(can, -.05), CH - .05, CH + .95, Lred, CH);                       // the red edge all round
    R.cap(K.rect(14, cy, 46, D + 11, 0), [], CH - .06, R.L.paint('#a8141c', .05), true);   // red soffit over the east half
    [[-26, yS + 2], [-26, yN - 2], [-8, yS + 2], [-8, yN - 2]].forEach(function (q) { R.member([q[0], q[1], TOP], [q[0], q[1], CH], .3, .3, Lch); });
    // the red band up the south face near the east end, into the canopy edge
    R.box(16, yS - .9, G - .6, 3.2, 1.2, CH - G + 1.6, 0, Lred, Lred);
    R.box(16, yN + .9, G - .6, 3.2, 1.2, CH - G + 1.6, 0, Lred, Lred);
    // the name on the dark crown (from the renderings)
    R.box(-30, yS - .4, TOP - 3.4, 16, .3, 2.6, 0, Lch, Lch);
    R.sign(-30, yS - .6, TOP - 3.1, 14, 1.8, 0, { name: 'HALO TOWER', color: '#ffffff', k: 1.1 });

    /* ---- the parking garage behind, the drive, planting along Sunset Road ---- */
    var gar = K.rect(-6, 72, 84, 64, 0), gt = 15.6;
    R.tower(gar, gt, { facade: 'parking', kind: 'parking', parapet: 1.1, plant: 0, albedo: '#d2cec6', roof: 'none' });
    R.cap(K.offset(gar, .45), [], gt, R.L.decktop(K.mainDir(gar)));
    R.drive([[-52, 18], [38, 18]], 9, .1);
    R.canopy(K.rect(-8, 8, 22, 7, 0), 4.2, 4.8, { color: '#fff0e0', pool: .2 });
    R.trees([[-44, -38], [-30, -38], [-16, -38], [-2, -38], [12, -38], [26, -38], [40, -38]], 'tree', { h: 7, color: '#5e7234' });
    R.trees([[-52, -20], [-52, 0], [38, -20], [38, 0]], 'palm', { h: 10 });
    R.site([[-55, -42], [45, -42], [45, 108], [-55, 108]], { feather: 14, padAlpha: .3, padColor: '#8a8070' });
    return R.finish();
  }
});
