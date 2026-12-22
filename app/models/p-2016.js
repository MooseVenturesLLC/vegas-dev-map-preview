/* Mosaic Companies Mixed-Use Community (id 2016), Non-Tourism, Planned. Pictures: _photos/2016/hero.png (an aerial of the
   empty desert site), _photos/2016/gallery-1.jpg (the developer's logo), _photos/2016/gallery-2.jpg (the master plan:
   employment parcels "EC" in blue along Via Nobila between Casa Del Sol Rd and Placid St, a neighbourhood "NT 4" north of
   them up to Larson Ln between Casa Del Sol and Gilespie Rd, more neighbourhood "NT 3" and "NT 2" east of Gilespie, a small
   commercial parcel "COM" at Gilespie and Shayna Ave, a roundabout at the west end). */
VDMModels.define('2016', {
  name: 'Mosaic Companies Mixed-Use Community',
  archetype: 'mixed-use master plan (industrial, housing, retail)',
  status: 'Planned',
  clear: 330,
  rot: 0,
  note: 'Laid out on the master plan, scaled to the real streets in the map data (Gilespie Rd about 590 m east of the map ' +
    'point, Larson Ln about 530 m north, Via Nobila curving 270 to 620 m south, Las Vegas Blvd on its diagonal to the ' +
    'west). Modelled: the employment land between Casa Del Sol and Gilespie as four white tilt-up industrial buildings ' +
    '(assumed 180 to 280 m long, 11 m, docks and truck courts, glazed office corners), the new Shayna Ave and Casa Del ' +
    'Sol Rd, the NT 4 neighbourhood north of Shayna as about 270 two storey stucco houses with tile roofs on a street ' +
    'grid, and the COM parcel as a small retail building with its car park. The description gives 220 acres in all; ' +
    'the parcels east of Gilespie are left to later. Building sizes, house counts and street layout are assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8cc', material: 'stucco' });
    var PI = Math.PI;

    /* ---- the project's own new streets: Shayna Ave (east-west) and Casa Del Sol Rd (north-south), with the roundabout ---- */
    R.road([[-200, 92], [586, 92]], 14, { lanes: 2, lamps: 36, light: '#ffd2a0' });
    R.road([[-200, 520], [-200, -560]], 14, { lanes: 2, lamps: 36, light: '#ffd2a0' });
    var rb = []; for (var i = 0; i <= 24; i++) { var a = i / 24 * 2 * PI; rb.push([-200 + Math.cos(a) * 22, 300 + Math.sin(a) * 22]); }
    R.road(rb, 9, { lanes: 0 }); R.grass(K.circle(-200, 300, 16, 20), [], .12);
    R.treeRow([[-186, 104], [570, 104]], 15, 'tree', { h: 7, color: '#55633a' });
    R.treeRow([[-188, 500], [-188, 112]], 16, 'tree', { h: 7, color: '#55633a' });

    /* ---- employment land: white tilt-up industrial buildings with docks, glazed office corners toward Shayna ---- */
    function flex(cx, cy, w, d, docks, of) {
      var ring = K.rect(cx, cy, w, d, 0);
      R.shed(ring, 11, { docks: docks, color: '#e2e2de', trailers: .4, apron: 36, plant: .2, roofShade: .2, clere: 0 });
      R.walls(K.offset(ring, -.08), 0, 1.2, R.L.paint('#5c5f64', .05), 0);
      R.walls(K.offset(ring, -.1), 8.2, 8.4, R.L.paint('#55585e', .02), 8.2);
      [-1, 1].forEach(function (e) { var ox = cx + e * (w / 2 - 16), fy = cy + of * d / 2;
        R.box(ox, fy - of * 1, 0, 28, 3, 12.8, 0, R.L.concrete(.14, '#ecebe7'), R.L.roof(.2));
        R.box(ox, fy + of * .55, 1, 20, .2, 3.4, 0, R.facade('glass', { H: 8, lit: .75, albedo: '#2a3038', coat: .3, light: '#eaf0ff' }));
        R.box(ox, fy + of * .55, 5.4, 20, .2, 3.0, 0, R.facade('glass', { H: 8, lit: .5, albedo: '#2a3038', coat: .3, light: '#eaf0ff' }));
        R.box(ox, fy + of * 1.6, 4.6, 21, 2.2, .18, 0, R.L.paint('#c4c8cc', .1));
        R.glow(ox, fy + of * 7, .2, 12, 5, 0, '#fff0dc', .12); });
      R.parkingLot(K.rect(cx, cy + of * (d / 2 + 14), w - 20, 18, 0), { lamp: 30 });
    }
    flex(-40, -10, 250, 120, [0], 1);
    flex(250, -10, 250, 120, [0], 1);
    flex(-40, -230, 250, 110, [2], -1);
    flex(220, -220, 170, 100, [2], -1);
    R.road([[95, 85], [95, -280]], 12, { lanes: 2, kerb: true });
    R.road([[480, 85], [480, -160]], 12, { lanes: 2, kerb: true });
    R.hedge([[-185, -300], [-185, 80]], .1, 1.4, 1.0);

    /* ---- the COM parcel: a single storey retail building with its car park at Gilespie and Shayna ---- */
    var shop = R.fp(K.rect(500, 175, 120, 34, 0), { h: 7, kind: 'casino' });
    R.mass(shop, { facade: 'podium', frontage: .5, parapet: 1.4, plant: .7, color: '#ffd9a8', albedo: '#dcc8a8' });
    R.box(500, 156.5, 0, 122, 3, 4.2, 0, R.L.concrete(.08, '#cdbba0'), R.L.roof(.2)); R.cap(K.rect(500, 156.5, 122, 3, 0), [], 4.18, R.L.light('#ffdcb0', .7), true);
    R.parkingLot(K.rect(500, 124, 150, 50, 0), { lamp: 30, trees: 20 });

    /* ---- NT 4: the neighbourhood between Casa Del Sol, Shayna, Gilespie and Larson ---- */
    var roofs = ['#9c5a42', '#8a5a44', '#a4624a', '#7e5c4a'], walls = ['#e2d2b8', '#d8c4a4', '#e6dac6', '#d4c0a2'], n = 0;
    var streets = [210, 300, 390, 470];
    streets.forEach(function (sy) { R.road([[-170, sy], [430, sy]], 11, { lanes: 0, lamps: 40, light: '#ffcf96' }); });
    R.road([[130, 110], [130, 515]], 11, { lanes: 0 }); R.road([[430, 205], [430, 515]], 11, { lanes: 0 });
    streets.forEach(function (sy) { [-1, 1].forEach(function (sd) {
      for (var x = -150; x < 420; x += 17) { if (Math.abs(x - 130) < 14 || (x > 300 && sy < 230 && sd < 0)) continue;
        var cy = sy + sd * 18, k = n++ % 4;
        R.tower({ x: x, y: cy, w: 12, d: 15, rot: 0 }, 6.6, { facade: 'stone', lit: .3, crown: 0, parapet: 0, plant: 0, albedo: walls[k], wash: .6,
          roof: { type: 'slope', h: 3, inset: 4.5, color: roofs[k], uplight: .08 } });
        R.box(x + 3, sy + sd * 10.4, 0, 5, 6, .05, 0, R.L.concrete(.02, '#8a847a'));                    // driveway
        if (R.rand() < .45) R.tree(x - 5, cy + sd * 9, { h: 5.5 });
        if (R.rand() < .2) R.pool(K.rect(x, cy + sd * 12, 7, 3.6, 0), .1);
      } }); });
    R.hedge([[-170, 515], [430, 515]], .1, 1.6, 1.0);

    R.site([[-215, -330], [100, -560], [586, -280], [586, 525], [-215, 525]], { feather: 26 });
    return R.finish();
  }
});
