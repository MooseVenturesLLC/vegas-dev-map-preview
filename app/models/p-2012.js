/* UNLV Harry Reid Research & Technology Park Movie Studio (id 2012), Non-Tourism, Planned. Picture: _photos/2012/hero.jpg
   (an aerial rendering looking north-east toward the Strip: four dark sound stages with rust-orange end panels and big
   white numbers 01 to 04, low support buildings between them, a stepped office building with planted roof terraces in
   front, a four storey office block with grey horizontal bands and a teal glass stair tower, a taller office behind with
   a white roof frame, a big white parking garage with solar panels on its roof, a surface car park with solar carports). */
VDMModels.define('2012', {
  name: 'UNLV Harry Reid Research & Technology Park Movie Studio',
  archetype: 'studio campus',
  status: 'Planned',
  clear: 70,
  rot: 0,
  note: 'The rendering ("looking east", UNLV) shows a studio lot: four dark sound stages with rust-orange end panels and ' +
    'their numbers 01 to 04 in white, low support buildings, a stepped office building with planted terraces, a four storey ' +
    'office banded in grey with a teal glass stair tower, a six storey office behind it under a white roof frame, a white ' +
    'six level parking garage with solar panels on top, a car park with solar carports. Placed on the vacant parcel east ' +
    'of Jim Rogers Way and north of Sunset Road (satellite and map data), laid out as the rendering shows it seen from the ' +
    'west: stages north, offices south, the garage north-west; the existing park building east of the stages is left to ' +
    'the city layer. Assumed: the campus about 300 x 430 m (UNLV gives a "34-acre campus"), stages 50 to 70 m long and 15 ' +
    'to 17 m high. Press reports say the studio partner left this site in January 2025 for a Summerlin studio; the record ' +
    'still lists it as planned. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f0ff', material: { stone: '#d8d6d2', glass: '#34404c', coat: .3, podium: '#c4c4c4' } });
    var PI = Math.PI;

    /* ---- the sound stages: dark ribbed metal boxes, a rust-orange end, the number in white ---- */
    function stage(cx, cy, w, d, H, num, endDir) {
      var ring = K.rect(cx, cy, w, d, 0), inn = K.offset(ring, .4);
      R.walls(ring, 0, H, R.L.shed(H, '#4a4f57', .1, '#ffe6d0'), 0);
      // the rust-orange end panel (the face the number is on) and a lighter band at the eaves
      var e = endDir, ex = cx + e[0] * (w / 2 + .12), ey = cy + e[1] * (d / 2 + .12), long = e[0] !== 0 ? d : w, rot = e[0] !== 0 ? PI / 2 : 0;
      R.box(ex + (e[0] === 0 ? -long * .2 : 0), ey + (e[1] === 0 ? -long * .2 : 0), 0, long * .55, .3, H * .8, rot, R.L.paint('#b0562e', .05), R.L.paint('#a2532c', .05));
      // the same rust panels along the first third of the long sides
      [-1, 1].forEach(function (sd) { var sx = e[0] === 0 ? cx + sd * (w / 2 + .15) : ex - e[0] * long * .0, sy = e[1] === 0 ? ey - e[1] * (d * .2) : cy + sd * (d / 2 + .15);
        R.box(sx, sy, 0, e[1] === 0 ? .3 : d * .4, e[1] === 0 ? d * .4 : .3, H * .62, 0, R.L.paint('#b0562e', .05), R.L.paint('#a2532c', .05)); });
      R.band(ring, inn, H, H, R.L.concrete(.03, '#6a6e74'));
      R.cap(inn, [], H - .02, R.L.roof(.32, 0, false, 1));
      R.plant(inn, [], H, { density: .15, skylights: 0, blocks: 0, max: 6 });
      R.wallSign(ring, H - 1.2, e, { name: num, h: 7.5, color: '#ffffff', k: 1.25, drop: 1.0 });
      // elephant doors: a tall darker door at the end, a work lamp over it
      R.box(ex + (e[0] === 0 ? long * .27 : 0), ey + (e[1] === 0 ? long * .27 : 0), 0, long * .2, .35, H * .55, rot, R.L.paint('#2a2d32', .02), R.L.paint('#2a2d32', .02));
      R.glow(ex + e[0] * 5, ey + e[1] * 5, .2, 9, 6, rot, '#ffe0b8', .08);
      return ring;
    }
    var W = [-1, 0];                                                          // the numbers face west, as in the rendering
    stage(-40, 128, 66, 46, 17, '03', W);
    stage(40, 132, 50, 40, 16, '04', W);
    stage(-36, 226, 58, 40, 15, '02', W);
    stage(40, 232, 50, 38, 15, '01', W);
    // support buildings and the mill between the stages, the white STUDIO building and a glass block on the west
    R.tower(K.rect(-5, 180, 130, 16, 0), 9, { facade: 'plain', parapet: .6, plant: .3, albedo: '#6a6e74' });
    var sup = K.rect(-100, 128, 22, 50, 0); R.tower(sup, 8, { facade: 'plain', parapet: .8, plant: .4, albedo: '#e2e2de' });
    R.wallSign(sup, 7.4, [-1, 0], { name: 'STUDIO', h: 2.2, color: '#ffffff', k: .9 });
    R.tower(K.rect(-98, 200, 26, 40, 0), 10, { facade: 'glass', lit: .55, parapet: .8, crown: 0, plant: .4, albedo: '#3a4650' });

    /* ---- the stepped office with planted terraces, at the front (west) of the offices ---- */
    var Lg = R.facade('glass', { H: 5, lit: .75, coat: .3, albedo: '#3a4652', light: '#fff0dc' }), Lsl = R.L.concrete(.12, '#e8e6e0');
    [[-58, 14, 46, 62, 0, 4.6], [-52, 16, 36, 50, 4.6, 9.2], [-46, 18, 24, 38, 9.2, 13.8]].forEach(function (L) {
      var r = K.rect(L[0], L[1], L[2], L[3], 0);
      R.walls(K.offset(r, 1.2), L[4], L[5] - .5, Lg, L[4]);
      R.walls(r, L[5] - .5, L[5], Lsl, L[5] - .5); R.cap(r, [], L[5], R.L.deck('#7c776c', .02));
      R.grass(K.offset(r, 1.5), [], L[5] + .05);
      var k = 0; R.along(K.offset(r, 2.5).concat([K.offset(r, 2.5)[0]]), 9).forEach(function (p) { if (k++ % 2 === 0) R.tree(p.x, p.y, { h: 3.5 + R.rand() * 1.5, y0: L[5], color: '#6a7a34' }); });
    });

    /* ---- the campus plaza between the terraces and the offices: paving, planted beds, shade trees (as in the rendering) ---- */
    R.paving(K.rect(8, 10, 66, 80, 0), { color: '#c2b8a6', size: .8, band: 8 });
    R.grass(K.rect(8, 30, 20, 14, 0), [], .22); R.grass(K.rect(8, -14, 20, 12, 0), [], .22);
    R.trees([[-16, 40], [-16, 20], [-16, 0], [-16, -20], [32, 40], [32, 20], [32, 0], [32, -20]], 'tree', { h: 6.5, color: '#7a8a3c' });
    /* ---- the four storey office: grey horizontal bands, the teal glass stair tower on its west face ---- */
    var oA = K.rect(66, 10, 30, 92, 0), topA = 18;
    R.tower(oA, topA, { facade: 'glass', lit: .55, crown: 0, parapet: 1, plant: .5, coat: .3, albedo: '#33414e' });
    var Lband = R.L.concrete(.14, '#9a9ea4');
    for (var f = 0; f < 4; f++) { var yb = 4.6 + f * 3.6; R.walls(K.offset(oA, -.5), yb - .2, yb + 1.0, Lband, yb - .2); }
    R.walls(K.rect(47, 34, 8, 14, 0), 0, topA + 3, R.facade('glass', { H: topA + 3, lit: .7, coat: .6, albedo: '#1f8f8e', light: '#dffaf6' }), 0);
    R.cap(K.rect(47, 34, 8, 14, 0), [], topA + 3, R.L.roof(.3));

    /* ---- the six storey office behind (east), its white roof frame and teal core ---- */
    var oB = K.rect(122, 14, 30, 80, 0), topB = 25.6;
    R.tower(oB, topB, { facade: 'glass', lit: .55, crown: 0, parapet: 1, plant: .3, coat: .3, albedo: '#35434f' });
    for (f = 0; f < 6; f++) { var yb2 = 4.6 + f * 3.6; R.walls(K.offset(oB, -.5), yb2 - .2, yb2 + .8, R.L.concrete(.12, '#aeb2b6'), yb2 - .2); }
    var Lwf = R.L.concrete(.05, '#f4f4f2');
    R.walls(K.offset(oB, -1.5), topB + 3.5, topB + 4.6, Lwf, topB + 3.5);
    R.band(K.offset(oB, -1.5), K.offset(oB, 2.5), topB + 4.6, topB + 4.6, Lwf);
    [[-14, -38], [14, -38], [14, 38], [-14, 38], [-14, 0], [14, 0]].forEach(function (q) { R.member([122 + q[0] * 1.08, 14 + q[1] * 1.03, topB + 1], [122 + q[0] * 1.08, 14 + q[1] * 1.03, topB + 3.6], .4, .4, Lwf); });
    R.walls(K.rect(122, 58, 31, 10, 0), 0, topB + 3, R.facade('glass', { H: topB + 3, lit: .7, coat: .6, albedo: '#1f8f8e', light: '#dffaf6' }), 0);
    R.cap(K.rect(122, 58, 31, 10, 0), [], topB + 3, R.L.roof(.3));
    R.trees([[90, -40], [96, 64], [150, -32], [40, -44], [-20, -30], [-20, 60]], 'tree', { h: 6, color: '#6a7a34' });

    /* ---- the white parking garage with solar panels on top, north-west ---- */
    var gar = K.rect(-62, 300, 120, 54, 0), gt = 18.6;
    R.tower(gar, gt, { facade: 'parking', kind: 'parking', parapet: 1.1, plant: 0, albedo: '#e8e6e0', roof: 'none' });
    R.cap(K.offset(gar, .45), [], gt, R.L.decktop(K.mainDir(gar)));
    R.walls(K.rect(-2, 300, 10, 14, 0), 0, gt + 4, R.facade('plain', { H: gt + 4, albedo: '#eeeeea' }), 0);
    for (var i = 0; i < 4; i++) for (var j = 0; j < 2; j++) {
      var px = -104 + i * 26, py = 287 + j * 26;
      R.surface(function (s, t) { return [px - 11 + 22 * s, py - 8 + 16 * t, gt + 3.2 + t * 1.6]; }, 1, 1, R.L.solar(), { from: [px, py, 0] });
      [[-9, -6], [9, -6], [-9, 6], [9, 6]].forEach(function (q) { R.member([px + q[0], py + q[1], gt], [px + q[0], py + q[1], gt + 3.3 + (q[1] + 8) / 16 * 1.6], .25, .25, R.L.paint('#8c9096', .05)); });
    }

    /* ---- the car park with solar carports along the south, the campus drive ---- */
    R.parkingLot(K.rect(20, -70, 200, 36, 0), { lamp: 26, trees: 22, k: .2 });
    for (i = 0; i < 2; i++) { var cy = -78 + i * 18;
      R.surface(function (s, t) { return [-70 + 180 * s, cy - 4 + 8 * t, 3.4 + t * 1.0]; }, 6, 1, R.L.solar(), { from: [20, cy, 0] });
      for (var x = -66; x <= 106; x += 14) R.member([x, cy, 0], [x, cy, 3.9], .3, .3, R.L.paint('#b8bcc2', .06)); }
    R.road([[-128, 70], [100, 70]], 10, { lanes: 2, lamps: 30, light: '#ffe2c0' });
    R.road([[-118, 70], [-118, 270]], 9, { lanes: 2, lamps: 30, light: '#ffe2c0' });
    R.site([[-135, -95], [160, -95], [160, 78], [80, 78], [80, 335], [-135, 335]], { feather: 20, padAlpha: .3, padColor: '#8a8070' });
    return R.finish();
  }
});
