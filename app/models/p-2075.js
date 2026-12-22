/* Boring Co. Vegas Loop Apartment Complex (id 2075), Non-Tourism, Planned. Pictures: _photos/2075/hero.jpg (the entry:
   white stucco walls with dark framed windows, a long dark canopy over the drive with a warm wood soffit, a dark brick
   ground floor with glass doors, a vertical ribbed metal panel, cactus planting, surface parking),
   _photos/2075/gallery-1.jpg (the corner: a six storey white block, boxed balconies in dark grey frames lined in orange,
   a dark grey vertical stair panel, a raised ground floor over a parking level, a second wing behind). */
VDMModels.define('2075', {
  name: 'Boring Co. Vegas Loop Apartment Complex',
  archetype: 'mid-rise housing round a courtyard',
  status: 'Planned',
  clear: 40,
  rot: 0,
  offset: [46, -52],
  note: 'The renderings show a six storey apartment building (five floors of flats over a ground floor of lobby and ' +
    'parking): white stucco with dark framed windows, boxed balconies in dark grey frames lined in orange, dark grey ' +
    'vertical panels at the stairs, a dark brick ground floor, and a long dark canopy with a wood soffit over the drive. ' +
    'The record gives 132 flats round a central courtyard; the county reports describe "a planned 132-unit, six-story, ' +
    'U-shaped structure" with a Loop station reached by two ramps (notes-B.md). Assumed: 18 m deep wings round a courtyard open to the ' +
    'south, about 66 x 62 m overall, 21 m high, set back east of Paradise Road (the Guide\'s street data puts the road ' +
    'just west of the map point); the drive and canopy on the Paradise Road side; the Loop station is underground ' +
    'and shown only by its lit entry pavilion in the courtyard. Orientation assumed on the street grid. Planned: dashed ' +
    'outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#f2f0ec', glass: '#2c3440', podium: '#5a4c46', light: '#fff0dc' } });
    var PI = Math.PI, st = 3.25, g = 4.6, H = g + 5 * st;
    var Ldk = R.L.paint('#5a5d62', .05), Lor = R.L.light('#ff7a2a', .55), Lfin = R.L.paint('#d8682c', .12, '#ffb070'), Lpan = R.L.paint('#4a4c50', .06);
    var wings = [K.rect(-24, 0, 18, 62, 0), K.rect(24, 0, 18, 62, 0), K.rect(0, 22, 30, 18, 0)];
    wings.forEach(function (w) {
      R.tower(w, H, { facade: 'stone', kind: 'hotel', style: 2, lit: .42, crown: 0, parapet: 1.1, albedo: '#f0eee8', wash: .7,
        podium: { h: g, facade: 'podium', color: '#ffd8b0' }, frontage: .4, plant: .5 });
    });
    // the dark brick ground floor band and the white slab over it
    wings.forEach(function (w) { R.walls(K.offset(w, -.3), g - .3, g + .2, R.L.concrete(.04, '#f4f2ee'), g - .3); });

    /* ---- boxed balconies: dark grey frames lined in orange, staggered; dark stair panels ---- */
    function balconies(a, b, n, seed) {      // along the outer face from a to b (counter-clockwise ring order: outside on the right)
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ex = dx / l, ey = dy / l, nx = ey, ny = -ex, er = Math.atan2(dy, dx);
      for (var f = 1; f < 5; f++) for (var j = 0; j < n; j++) { if ((j + f + seed) % 2 === 0) continue;
        var t = (j + .5) * l / n, px = a[0] + ex * t + nx * .9, py = a[1] + ey * t + ny * .9, z = g + f * st;
        R.box(px, py, z - .2, 4.2, 1.8, .25, er, Ldk, Ldk); R.box(px, py, z + 2.85, 4.2, 1.8, .25, er, Ldk, Ldk);
        R.box(px - ex * 2.05, py - ey * 2.05, z, .14, 1.8, 3.05, er, Ldk, Ldk); R.box(px + ex * 2.05, py + ey * 2.05, z, .14, 1.8, 3.05, er, Ldk, Ldk);
        R.box(px - ex * 1.94, py - ey * 1.94, z + .05, .04, 1.6, 2.75, er, Lfin, Lfin); R.box(px + ex * 1.94, py + ey * 1.94, z + .05, .04, 1.6, 2.75, er, Lfin, Lfin);
        R.box(px, py, z + 2.7, 3.9, 1.6, .06, er, Lor, Lor);
        R.box(px + nx * .85, py + ny * .85, z, 3.9, .05, 1.0, er, R.L.glassRoof('#e8eef4', .1)); }
    }
    balconies([-33, -31], [-15, -31], 3, 0);   // south ends of the wings
    balconies([15, -31], [33, -31], 3, 1);
    balconies([33, -31], [33, 31], 9, 2);       // east face
    balconies([-33, 31], [-33, -31], 9, 0);     // west face
    balconies([33, 31], [-33, 31], 10, 1);      // north face
    [[-33.3, 10], [33.3, -8], [0, 31.3]].forEach(function (p, i) { var rot = i === 2 ? 0 : PI / 2;
      R.box(p[0], p[1], g, 3.6, .8, H - g + 1.2, rot, Lpan, Lpan); });

    /* ---- the drive canopy on the west side, the Loop entry in the courtyard ---- */
    var can = K.rect(-41, -6, 12, 40, 0);
    R.walls(can, 5.2, 6.4, R.L.paint('#2e3034', .04), 5.2);
    R.cap(can, [], 6.4, R.L.roof(.3)); R.cap(can, [], 5.2, R.L.paint('#b0784a', .55, '#ffcf96'), true);
    [[-46, -24], [-46, 12], [-36, -24], [-36, 12]].forEach(function (p) { R.box(p[0], p[1], 0, .6, .6, 5.2, 0, Ldk, Ldk); });
    R.glow(-41, -6, .2, 9, 22, 0, '#ffd2a0', .22);
    R.box(-37, -24, g, 1.6, 5, 2.2, 0, R.L.light('#ff7a2a', .9));
    R.paving(K.rect(0, -4, 30, 44, 0), { size: .8, color: '#bcb2a2' });
    R.lawn(K.rect(0, -6, 16, 18, 0), [], .14, '#3d5a34');
    R.tower(K.rect(0, -22, 10, 7, 0), 3.6, { facade: 'glass', kind: 'office', lit: .9, crown: 0, parapet: .3, albedo: '#2c3440', plant: 0, light: '#f0f4ff' });
    R.trees([[-8, 6], [8, 6], [-8, -14], [9, -12]], 'tree', { h: 6 });
    R.pool(K.rect(0, 6, 12, 5, 0), .14, { halo: .1 });

    /* ---- parking, planting, the street ---- */
    R.parkingLot(K.rect(0, -48, 66, 22, 0), { lamp: 26 });
    R.trees([[-36, -36], [-30, -36]], 'palm', { h: 7 });
    R.site(K.rect(-2, -12, 90, 100, 0), { padColor: '#232326', feather: 14 });
    return R.finish();
  }
});
