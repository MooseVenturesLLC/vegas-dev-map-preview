/* Haas Automation Manufacturing Plant (id 1102), Non-Tourism, Under Construction in the record (opened in late 2026).
   Pictures: _photos/1102/hero.png, gallery-1.jpg, gallery-2.png (the headquarters front: blue mirror glass wings with
   white floor bands, the glass rotunda, the white canopy on V columns, the round flag island). Research (see notes-F.md):
   _photos/1102/research/ (the contractor's finished photos: curved mirror glass wings over a recessed ground floor of white
   round columns, the layered white canopy on white V struts with red feet; the monument sign of stone piers and slats;
   a satellite view of the plant under construction that fixes the footprint and the front facing east to Via Inspirada). */
VDMModels.define('1102', {
  name: 'Haas Automation Manufacturing Plant',
  archetype: 'industrial campus',
  status: 'Under Construction',
  clear: 330,
  rot: 0,
  note: 'Footprint from a satellite view of the works (about 1.9 m a pixel): one long row of halls between Larson Lane and ' +
    'Via Nobila, about 710 m west to east and 230 m deep, the east hall deeper (about 235 x 395 m), a large concrete truck ' +
    'and car yard south of the west halls, the employee car park south-east. The headquarters front is on the east face ' +
    'toward Via Inspirada: two storey wings of blue mirror glass with white floor bands, gently bowed, over a recessed ' +
    'ground floor on white round columns, the glass rotunda (about 44 m across, 17 m) with its layered white canopy on V ' +
    'struts with red feet, the round flag island and the monument sign at the entrance (research photos). Hall height about ' +
    '13 m is assumed. The plant opened in late 2026 (press); the record still says under construction, so the finished ' +
    'plant is shown with only finishing work (stockpiles, a few machines) and the solid outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'blueGlass' });
    var PI = Math.PI, uc = R.status === 'uc', i, a;
    var Lw = R.L.concrete(.16, '#eeece8'), Lw2 = R.L.concrete(.06, '#dddbd6'), Lred = R.L.paint('#c42018', .05);

    /* ---- the halls: concrete tilt-up walls, pale roofs with skylight rows and plant, docks ---- */
    var HH = 13;
    R.shed(K.rect(-548, 169, 116, 222, 0), HH, { docks: [0], color: '#d6d4ce', trailers: .35, apron: 30, skylights: 18, plant: .15, roofShade: .15 });
    R.shed(K.rect(-307.5, 164, 353, 232, 0), HH, { docks: [0, 2], color: '#d6d4ce', trailers: .45, apron: 34, skylights: 52, plant: .2, roofShade: .18 });
    R.shed([[-131, -116], [81, -116], [81, 280], [-131, 280]], HH + 1, { docks: [2], color: '#d8d6d0', trailers: .4, apron: 36, skylights: 60, plant: .22, roofShade: .12 });
    // the connecting "highway" corridor between the halls: a lower link roof over the seams
    R.box(-487, 164, 0, 6, 232, HH - 2, 0, R.L.concrete(.05, '#c8c6c0'), R.L.roof(.2));
    R.box(-128, 164, 0, 6, 232, HH - 2, 0, R.L.concrete(.05, '#c8c6c0'), R.L.roof(.2));

    /* ---- the headquarters front on the east face: bowed glass wings, the rotunda, the canopy ---- */
    var rc = [112, 42], rr = 22, WH = 11.6;
    var bow = function (y) { var t = (y - rc[1]) / 150; return 103 + 8 * Math.max(0, 1 - t * t); };
    function wing(y0, y1) {
      var n = 12, ring = [], k;
      for (k = 0; k <= n; k++) { var y = y0 + (y1 - y0) * k / n; ring.push([bow(y), y]); }
      ring.push([81, y1]); ring.push([81, y0]);
      ring = K.orient(ring, true);
      var face = ring.filter(function (p) { return p[0] > 82; });
      // upper floor: mirror glass; the ground floor set back behind white round columns
      R.walls(K.offset(ring, 2.2), 0, 4.8, R.facade('glass', { H: 4.8, lit: .3, coat: .5, albedo: '#28486c', light: '#eef4ff' }), 0);
      R.walls(ring, 4.8, WH, R.facade('glass', { H: WH, lit: .5, coat: .75, albedo: '#2a5884', light: '#e8f2ff' }), 0);
      R.cap(ring, [], 4.8, Lw2, true);
      [5.0, 8.1].forEach(function (b) { R.walls(K.offset(ring, -.15), b - .35, b + .2, Lw, b - .35); });
      R.walls(K.offset(ring, -.5), WH, WH + 1.5, Lw, WH);                                          // the white top fascia
      R.band(K.offset(ring, -.5), K.offset(ring, 1.2), WH + 1.5, WH + 1.5, Lw2);
      R.cap(K.offset(ring, 1.2), [], WH + 1.35, R.L.roof(.1, 0, false, 2));
      R.plant(K.offset(ring, 3), [], WH + 1.35, { density: .3, skylights: 0, blocks: 0, max: 6 });
      for (k = 0; k < face.length - 1; k++) { var p = face[k], q = face[k + 1];
        R.cyl((p[0] + q[0]) / 2 - .8, (p[1] + q[1]) / 2, .45, 0, 4.8, 10, Lw); }
      return ring;
    }
    var north = wing(66, 196), south = wing(-110, 18);
    R.wallSign(north, WH - .4, [1, 0], { name: 'HAAS', h: 3.4, color: '#ff3324', k: 1.4 });
    R.wallSign(south, WH - .4, [1, 0], { name: 'HAAS F1 TEAM', h: 2.6, color: '#ff3324', k: 1.3 });
    // the rotunda: mirror glass drum, white bands at each floor, the white roof ring that overhangs
    R.lathe(rc[0], rc[1], [[rr, 0], [rr, 17]], 44, R.facade('glass', { H: 17, lit: .6, coat: .7, albedo: '#2a5884', light: '#e8f0ff' }));
    [[4.6, 5.3], [9.2, 9.8], [13.2, 13.8]].forEach(function (b) { R.cyl(rc[0], rc[1], rr + .3, b[0], b[1], 44, Lw); });
    R.lathe(rc[0], rc[1], [[rr + .2, 16.6], [rr + 2.2, 17.4], [rr + 2.2, 18.6], [rr - 1, 18.6]], 44, Lw);
    R.cap(K.circle(rc[0], rc[1], rr - 1, 44), [], 18.5, R.L.roof(.12, 0, false, 2));
    R.plant(K.circle(rc[0], rc[1], rr - 4, 20), [], 18.5, { density: .4, skylights: 0, blocks: 0 });
    // the canopy: a layered white blade in front of the rotunda and along the wings, on V struts with red feet
    var arcO = [], arcI = [];
    for (i = 0; i <= 20; i++) { a = -PI / 2 - .05 + (PI + .1) * i / 20; arcO.push([rc[0] + Math.cos(a) * (rr + 15), rc[1] + Math.sin(a) * (rr + 22)]); arcI.push([rc[0] + Math.cos(a) * (rr + .5), rc[1] + Math.sin(a) * (rr + .5)]); }
    var cano = K.orient(arcO.concat(arcI.slice().reverse()), true);
    R.canopy(cano, 5.6, 6.5, { color: '#ffffff', soffit: .7, pool: .22, fascia: .6 });
    R.band(K.offset(cano, -1.2), cano, 6.9, 6.9, Lw);                                                // the upper blade
    R.cap(cano, [], 6.95, Lw);                                                                       // the canopy is white, solid
    R.walls(K.offset(cano, -1.2), 6.5, 6.9, Lw, 6.5);
    for (i = 1; i < 10; i++) { a = -PI / 2 + PI * i / 10; var fx = rc[0] + Math.cos(a) * (rr + 10), fy = rc[1] + Math.sin(a) * (rr + 14), tx = -Math.sin(a) * 2.0, ty = Math.cos(a) * 2.0;
      R.cyl(fx, fy, .9, 0, .5, 10, R.L.concrete(.08, '#cfccc4'));
      R.member([fx, fy, .4], [fx + tx, fy + ty, 5.6], .42, .42, Lw); R.member([fx, fy, .4], [fx - tx, fy - ty, 5.6], .42, .42, Lw);
      R.member([fx, fy, .4], [fx + tx * .2, fy + ty * .2, 1.6], .62, .62, Lred); R.member([fx, fy, .4], [fx - tx * .2, fy - ty * .2, 1.6], .62, .62, Lred); }
    // the red kerb along the front walk (gallery photos)
    R.ribbon([[bow(-110) + 14, -110], [bow(-40) + 14, -40], [rc[0] + 44, rc[1]], [bow(120) + 14, 120], [bow(196) + 14, 196]], .4, .2, R.L.paint('#b82018', .05));
    R.ribbon([[bow(-110) + 7, -110], [bow(-40) + 7, -40], [rc[0] + 38, rc[1]], [bow(120) + 7, 120], [bow(196) + 7, 196]], 13, .1, R.L.concrete(.04, '#b8b4ac'));

    /* ---- arrival from Via Inspirada: the entry drive, the loop with the flag island and logo, the monument sign ---- */
    R.road([[284, 42], [212, 42]], 12, { lanes: 2, lamps: 32, light: '#ffe8cc' });
    var loop = []; for (i = 0; i <= 36; i++) { a = i / 36 * 2 * PI; loop.push([186 + Math.cos(a) * 26, 42 + Math.sin(a) * 26]); }
    R.road(loop, 9, { lanes: 0, kerb: true });
    R.road([[160, 42], [rc[0] + 40, 42]], 12, { lanes: 0 });
    R.lawn(K.circle(186, 42, 20.5, 32), [], .2, '#556b3c');
    R.cap(K.circle(186, 42, 8, 28), [], .26, R.L.paint('#b8261c', .1)); R.cap(K.circle(186, 42, 5.4, 28), [], .28, R.L.paint('#e8e4dc', .08));
    [['#c41e14', -6], ['#d8d0d4', 0], ['#1d3b8c', 6]].forEach(function (f) { var y = 42 + f[1], x = 186 - (f[1] === 0 ? 6 : 3);
      R.member([x, y, .2], [x, y, 18], .2, .2, R.L.paint('#dcdcdc', .1)); R.box(x, y - 1.7, 15.6, .08, 3.4, 2.1, 0, R.L.paint(f[0], .05), R.L.paint(f[0], .05)); });
    // the monument sign: stone piers with slatted rails between them, the two logos lit red
    var sx = 262, sy = 76, Lst = R.L.concrete(.12, '#b8b0a2');
    for (i = 0; i < 5; i++) { var py = sy - 14 + i * 7; R.box(sx, py, 0, 2.2, 2.2, i === 0 ? 7.5 : 4.2, 0, Lst, Lst); R.box(sx, py, 0, 3.0, 3.0, 2.0, 0, Lst, Lst); }
    for (i = 0; i < 6; i++) R.member([sx + .2, sy - 15, 1.4 + i * .8], [sx + .2, sy + 14, 1.4 + i * .8], .12, .25, R.L.concrete(.1, '#d8d8d4'));
    R.box(sx + .5, sy - 8, 1.8, .3, 4.6, 3.6, 0, R.L.paint('#b51a18', .05), R.L.paint('#b51a18', .1));
    R.sign(sx + .7, sy + 2, 2.6, 9, 2.2, -PI / 2, { name: 'HAAS F1 TEAM', color: '#ff3a2a', k: 1.2 });

    /* ---- the employee car park south-east, the truck and car yard south of the west halls ---- */
    var Lline = R.L.paint('#e8e6e0', .05), carC = ['#e8e8e6', '#c8ccd0', '#9a9ea4', '#3a3e46', '#2a2c30', '#8a1e1e', '#2c4a7a', '#d8d4cc'];
    function lot(cx, cy, w, d, fillK) {
      R.parkingLot(K.rect(cx, cy, w, d, 0), { lamp: 30, trees: 26, treeKind: 'tree', k: .16 });
      var rows = Math.floor((d - 6) / 17), y0 = cy - (rows * 17) / 2;
      for (var r = 0; r < rows; r++) { var ya = y0 + r * 17 + 1;
        [ya, ya + 10.5].forEach(function (yy, side) {
          R.ribbon([[cx - w / 2 + 4, yy + (side ? 5.5 : 0)], [cx + w / 2 - 4, yy + (side ? 5.5 : 0)]], .14, .13, Lline);
          for (var x = cx - w / 2 + 4; x <= cx + w / 2 - 4; x += 2.7) {
            R.ribbon([[x, yy], [x, yy + 5.5]], .12, .13, Lline);
            if (x + 2.7 <= cx + w / 2 - 4 && R.rand() < fillK) { var col = carC[Math.floor(R.rand() * carC.length)];
              R.box(x + 1.35, yy + 2.75, .12, 1.8, 4.4, .75, 0, R.L.paint(col, .1), R.L.paint(col, .08));
              R.box(x + 1.35, yy + 2.6, .87, 1.6, 2.3, .5, 0, R.L.paint('#22262c', .05), R.L.paint(col, .08)); }
          } });
      }
    }
    lot(226, -150, 170, 136, .6);
    lot(214, -48, 130, 40, .5);
    var yard = K.rect(-323, -92, 322, 126, 0);
    // the truck yard: concrete slabs on a 6 m joint grid, a darker band at each 30 m pour, oil stains where trailers stand
    R.paving(yard, { color: '#aaa69c', size: 6, band: 30, y: .04, kerb: .15 });
    for (i = 0; i < 40; i++) { var sx2 = -470 + (i % 13) * 24 + (R.rand() - .5) * 3, sy2 = -60 - Math.floor(i / 13) * 34 + (R.rand() - .5) * 8;
      R.cap(K.circle(sx2, sy2, 1.2 + R.rand() * 1.6, 7), [], .27, R.L.mat('#8e8a82')); }
    R.ribbon([[-484, -80], [-162, -80]], .2, .26, R.L.paint('#d8c040', .04)); R.ribbon([[-484, -114], [-162, -114]], .2, .26, R.L.paint('#d8c040', .04));
    for (i = 0; i < 26; i++) { var tx2 = -470 + (i % 13) * 24, ty2 = -60 - Math.floor(i / 13) * 34; if (R.rand() < .35) continue;
      R.box(tx2, ty2, 1.15, 2.6, 15.6, 2.95, 0, R.L.paint(R.rand() < .7 ? '#e0e0dc' : '#9a3a2c', .05), R.L.paint('#d0d0cc', .03)); }
    lot(-323, -226, 316, 128, .45);

    /* ---- planting along the front and the drive ---- */
    R.treeRow([[218, 54], [276, 54]], 14, 'palm', { h: 11 }); R.treeRow([[218, 30], [276, 30]], 14, 'palm', { h: 11 });
    R.trees([[150, -60], [150, 150], [140, -10], [140, 100], [160, 20], [160, 70]], 'tree', { h: 6, color: '#7a8a3c' });
    R.lawn(K.rect(146, 140, 40, 100, 0), [], .12, '#6a7444'); R.lawn(K.rect(146, -64, 40, 80, 0), [], .12, '#6a7444');

    /* ---- finishing work (the record still says under construction) ---- */
    if (uc) {
      R.machine('loader', 300, 140, 1.2); R.machine('truck', 318, 150, 2.4); R.machine('excavator', -520, 320, .3);
      [[290, 120], [304, 112]].forEach(function (q) { R.lathe(q[0], q[1], [[7, 0], [4, 2.6], [.2, 3.4]], 12, R.L.concrete(.03, '#c8b89a')); });
    }
    R.site([[-616, -300], [140, -300], [340, -240], [268, 110], [176, 296], [-616, 300]], { feather: 26, padAlpha: .25, padColor: '#8a8070' });
    return R.finish();
  }
});
