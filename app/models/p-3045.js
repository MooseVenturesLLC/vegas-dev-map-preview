/* Enclave Apartments (id 3045), Non-Tourism, Planned. Pictures: _photos/3045/hero.jpg (street-level rendering: three storey
   slabs in pale grey stucco, corner bays clad in brown wood planks inside a thick black frame, a dark ribbed stair tower
   with a flat cantilevered cap and the name ENCLAVE running down it, lawn and walks, a car park at the right),
   _photos/3045/gallery-1.jpg (elevation of two buildings: white stucco, tan plank bays, dark recessed strips between the
   window columns, a stair tower near the middle of each long face, flat roofs with a thin dark coping). */
VDMModels.define('3045', {
  name: 'Enclave Apartments',
  archetype: 'mid-rise housing',
  status: 'Planned',
  clear: 25,
  rot: 0,
  note: 'Two three storey apartment buildings (the record: two 35-unit buildings, 146 parking spaces, about 29% landscaped). ' +
    'As the renderings show: pale stucco slabs with a thin dark coping, corner bays in wood planks inside a thick black frame, ' +
    'dark recessed strips between window columns, and a dark ribbed stair tower with a flat cap and the name down its face. ' +
    'Placed on its real lot from the map data: the vacant parcel south of Smokey Lane (about 105 x 95 m), buildings facing ' +
    'the lane, a car park between them and one along the east side. Assumed: each building about 58 x 17 m and 11 m high ' +
    '(3 floors of 3.2 m, about 12 homes a floor); the layout on the lot is assumed (no site plan found). Planned: a dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'stucco' });
    var PI = Math.PI, st = 3.2, top = 3 * st + .8;
    var Lblack = R.L.paint('#1c1c1e', .02), Lcope = R.L.paint('#2a2a2c', .03);

    /* low facade: windows start on the ground floor (the facade shader starts its grid at fb + .6, so v is shifted) */
    function wall(ring, y0, y1, alb, lit, wash) {
      var L = R.facade('stone', { H: y1 + 2.6, fb: 2, lit: lit == null ? .34 : lit, albedo: alb, wash: wash == null ? .55 : wash, crown: 0 });
      R.walls(ring, y0, y1, L, -2.6);
    }
    function frameBox(cx, cy, w, d, rot, h, fw) {               // the thick black "picture frame" round a bay: posts and a head
      var c = Math.cos(rot), s = Math.sin(rot);
      var P = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; };
      var cs = [P(-w / 2, -d / 2), P(w / 2, -d / 2), P(w / 2, d / 2), P(-w / 2, d / 2)];
      cs.forEach(function (q) { R.box(q[0], q[1], 0, fw, fw, h, rot, Lblack, Lblack); });
      for (var i = 0; i < 4; i++) { var a = cs[i], b = cs[(i + 1) % 4]; R.member([a[0], a[1], h - fw / 2], [b[0], b[1], h - fw / 2], fw, fw, Lblack, true); }
    }

    function building(cx, cy, flip, label) {
      var W = 58, D = 17, ring = K.rect(cx, cy, W, D, 0);
      wall(ring, 0, top, '#dcdad6', .34);
      // thin dark coping and the roof
      R.walls(K.offset(ring, -.18), top - .35, top + .15, Lcope, top - .35);
      R.band(K.offset(ring, -.18), K.offset(ring, .3), top + .15, top + .15, Lcope);
      R.cap(K.offset(ring, .3), [], top - .1, R.L.paving('#b8b4ac', 2.4));   // a pale single-ply roof
      R.plant(K.offset(ring, 3), [], top - .1, { density: .45, skylights: 0, blocks: 0 });
      // dark recessed strips between the window columns (gallery): slim dark panels a hair proud of the stucco
      [-1, 1].forEach(function (sy) {
        [-18, -11, 11, 18].forEach(function (x) {
          R.box(cx + x, cy + sy * (D / 2 + .05), 0, 2.2, .3, top - .5, 0, R.facade('stone', { H: top + 2.6, fb: 2, lit: .3, albedo: '#5c5a58', wash: .35 }), Lcope);
        });
      });
      // the corner bays: wood plank cladding, framed in black, standing a little proud of both faces
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
        var bw = 10, bd = 7.5, bx = cx + q[0] * (W / 2 - bw / 2 + .6), by = cy + q[1] * (D / 2 - bd / 2 + .6);
        var br = K.rect(bx, by, bw, bd, 0);
        wall(br, 0, top - .6, '#6e4c36', .4, .6);
        R.cap(br, [], top - .6, R.L.paving('#b8b4ac', 2.4));
        frameBox(bx, by, bw + .4, bd + .4, 0, top - .1, .55);
      });
      // the stair tower near the middle of the long face: dark ribbed metal, taller than the roof, a flat cantilevered cap
      var sx = cx + (flip ? -4 : 4), sy = cy + (flip ? -1 : 1) * (D / 2 + 2.6), tw = 5.2, td = 5.2, th = top + 1.8;
      var tr = K.rect(sx, sy, tw, td, 0);
      R.walls(tr, 0, th, R.L.shed(th, '#3c3c40', 0, '#fff0dc'), 0);
      R.box(sx + 3.6, sy, th + .02, 12.6, 8.4, .55, 0, Lblack, R.L.roof(.4, 0));
      // the open stair beside it: landings lit, dark rails
      var ox = sx + 6.2, face = flip ? -1 : 1;
      for (var f = 1; f <= 3; f++) {
        R.box(ox, sy, f * st - .25, 6.4, 4.6, .25, 0, R.L.concrete(.04, '#bcb8b0'), R.L.concrete(.04, '#bcb8b0'));
        R.box(ox, sy + face * 2.3, f * st, 6.4, .08, 1.05, 0, Lblack, Lblack);
        R.box(ox - 2.4, sy + face * 1.6, f * st - .5, .5, .5, .12, 0, R.L.light('#fff1dc', 1.3), R.L.light('#fff1dc', 1.3));
        R.member([ox - 3, sy - face * 1, (f - 1) * st], [ox + 3, sy - face * 1, f * st - .3], 1.3, .25, R.L.paint('#2c2c2e', .02));
      }
      R.glow(ox, sy + face * 2, .2, 6, 4, 0, '#ffe2bc', .1);
      // the name down the tower face, one letter above the other (the rendering)
      var letters = 'ENCLAVE', nx = sx, ny = sy + face * (td / 2 + .06), rot = flip ? 0 : PI;
      R.sign(nx - (flip ? -1 : 1) * 1.1, ny, 1.6, 1.4, top - 2.6, rot, { name: letters, vertical: true, style: 'painted', albedo: '#efece4', out: .04 });   // the name runs down the tower in white letters
      // entry lights over the doors along the long faces
      [-1, 1].forEach(function (sd) { [-16, 0, 16].forEach(function (x) { R.glow(cx + x, cy + sd * (D / 2 + 2), .2, 3.5, 2.5, 0, '#ffd9aa', .09); }); });
      return ring;
    }

    /* on its lot (from the map data): the vacant parcel on the south side of Smokey Lane, about 105 m east-west by 95 m
       north-south, between the apartment block to the west and the houses to the south and east. Smokey Lane is the
       city layer's (about 50 m north of the point); the buildings face it. */
    var A = building(-30, 44, false, 'A'), B = building(-30, -12, true, 'B');

    /* the grounds: a car park between the buildings and one along the east side, lawns, trees */
    R.parkingLot(K.rect(-30, 16, 58, 20, 0), { lamp: 26, trees: 0 });
    R.parkingLot(K.rect(19, 16, 20, 92, 0), { lamp: 26, trees: 14 });
    R.lawn(K.rect(-30, 59, 64, 10, 0), [], .06, '#4a6236'); R.lawn(K.rect(-30, -27, 64, 10, 0), [], .06, '#4a6236');
    R.lawn(K.rect(-68, 16, 12, 92, 0), [], .06, '#4a6236'); R.lawn(K.rect(4, 16, 8, 92, 0), [], .06, '#4a6236');
    R.trees([[-70, 56], [-70, 30], [-70, 4], [-70, -22], [-50, 60], [-10, 60], [-50, -28], [-10, -28]], 'tree', { h: 6.5 });
    R.trees([[4, 58], [4, -26]], 'palm', { h: 10 });
    R.site(K.rect(-22, 17, 106, 96, 0), { feather: 10 });
    return R.finish();
  }
});
