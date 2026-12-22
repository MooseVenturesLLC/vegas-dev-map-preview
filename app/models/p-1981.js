/* Station Casinos Inspirada (id 1981), Tourism, Planned. Pictures: _photos/1981/hero.png (the resort at dusk from its car
   park: a seven storey hotel whose end is two tall aqua glass bays in deep bronze frames, a narrow bronze fin between
   them, glass-railed balconies on the upper floors of the left bay, each bay crowned by a wedge roof that flares up and
   out; the long side recedes in glass and bronze; to the right a low casino with a bronze porte-cochere under a sign,
   rows of palms, and a white block at the far right), _photos/1981/gallery-1.jpg (the company's logo only). */
VDMModels.define('1981', {
  name: 'Station Casinos Inspirada',
  archetype: 'resort (hotel tower and casino podium)',
  status: 'Planned',
  clear: 300,
  rot: 60,
  offset: [104, -60],
  note: 'The renderings (KTNV, 2023 and 2025) show a seven storey hotel whose end facing the car park is two aqua glass ' +
    'bays in bronze frames, balconies on the left bay, two flared wedge roofs; a long glass and bronze side; the pool ' +
    'deck behind with cabanas and a pool bar under a pointed timber roof; a low cream casino with a bronze ' +
    'porte-cochere signed HOTEL and a second entry signed CASINO. Reported: 201 rooms and about 59,000 sq ft of casino ' +
    'in the first stage, 600 rooms and 900,000 sq ft in three stages; site 52.6 acres at Via Inspirada and Bicentennial ' +
    'Parkway plus 14.1 acres added in 2025 mainly for parking. Placed on the open parcel between Via Centro and Via ' +
    'Inspirada (map data), the car park facing Via Inspirada to the east-south-east (rot 60), the west car park on the ' +
    'added land. Assumed: 3.6 m floors (about 26 m, roofs to about 34 m), hotel 40 x 70 m, casino 128 x 75 m and 11 m.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8cc', material: { stone: '#e6dccb', podium: '#e2d6c2', glass: '#3f7c78', coat: .22, light: '#fff0dc' } });
    var PI = Math.PI;
    var Lbr = R.L.paint('#5f4434', .1), LbrD = R.L.paint('#4c3628', .06), Lsof = R.L.light('#e8a868', .32), Lrail = R.L.light('#dff4ff', .22);
    var Lgl = function (H, lit) { return R.facade('glass', { H: H, lit: lit, albedo: '#4aa59c', coat: .18, light: '#e2fff6' }); };
    var H = 25.4, fl = 3.6;

    /* ---- the hotel: a slab running north from its glazed end ---- */
    var hx0 = -78, hx1 = -38, hy0 = -10, hy1 = 62;
    R.tower(K.rect((hx0 + hx1) / 2, (hy0 + hy1) / 2, hx1 - hx0, hy1 - hy0, 0), H, { facade: 'glass', kind: 'office', lit: .5, crown: 0, parapet: 1.0,
      albedo: '#4aa59c', coat: .18, light: '#e2fff6', plant: .5 });
    // bronze fins on the long faces, every 8 m, and a bronze floor band at the first floor
    [hx0 - .5, hx1 + .5].forEach(function (x) { for (var y = hy0 + 12; y < hy1 - 2; y += 8) R.box(x, y, 0, 1.0, 1.6, H + 1, PI / 2, Lbr, LbrD); });
    R.walls(K.offset(K.rect((hx0 + hx1) / 2, (hy0 + hy1) / 2, hx1 - hx0, hy1 - hy0, 0), -.3), 4.4, 5.2, Lbr, 4.4);
    R.walls(K.offset(K.rect((hx0 + hx1) / 2, (hy0 + hy1) / 2, hx1 - hx0, hy1 - hy0, 0), -.4), H - 1.2, H + 1.4, Lbr, H - 1.2);

    /* ---- the glazed end: two aqua bays in deep bronze frames, a bronze fin between ---- */
    function bay(x0, x1, out, balc) {
      var yf = hy0 - out;
      R.walls(K.rect((x0 + x1) / 2, yf + out / 2, x1 - x0 - 2.4, out, 0), 0, H - 1, Lgl(H - 1, .62), 0);
      R.box(x0 + .7, yf + out / 2 - .4, 0, 1.4, out + .8, H + .2, 0, Lbr, LbrD); R.box(x1 - .7, yf + out / 2 - .4, 0, 1.4, out + .8, H + .2, 0, Lbr, LbrD);
      R.box((x0 + x1) / 2, yf + out / 2 - .4, H - 1.6, x1 - x0, out + .8, 1.8, 0, Lbr, LbrD);
      for (var f = 1; f < 7; f++) R.box((x0 + x1) / 2, yf - .05, f * fl - .3, x1 - x0 - 2.6, .3, .35, 0, R.L.concrete(.05, '#9a8a78'));
      if (balc) for (var g = 4; g < 7; g++) { var z = g * fl; R.box((x0 + x1) / 2, yf - 1.1, z - .25, x1 - x0 - 2.8, 2.2, .25, 0, R.L.concrete(.06, '#cfc6b8'), R.L.concrete(.04, '#bdb4a6'));
        R.box((x0 + x1) / 2, yf - 2.15, z, x1 - x0 - 2.8, .06, 1.05, 0, Lrail, Lrail); }
    }
    bay(hx0, -60, 1.5, true);
    bay(-56, hx1, 3.2, false);
    R.box(-58, hy0 - 1, 0, 4, 2.4, H + 1.2, 0, Lbr, LbrD);                                     // the fin between the bays
    R.box(-58, hy0 - 2.25, 1, 1.0, .08, H - 3, 0, Lgl(H, .8));                                  // its narrow glass strip
    // the flared wedge roofs: bronze sides, pale top, a warm lit soffit where they overhang
    function wedge(x0, x1, y0, y1, hLo, hHi, rise) {   // rise +1: high at x1, -1: high at x0
      var f = function (x) { var t = (x - x0) / (x1 - x0); return hLo + (hHi - hLo) * (rise > 0 ? t : 1 - t); };
      R.prism(K.rect((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, 0), H, f, Lbr, { step: 3, roof: R.L.concrete(.04, '#cfcac0') });
      R.cap(K.rect((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, 0), [], H - .02, Lsof, true);
      R.member([rise > 0 ? x1 : x0, y0 - .1, (rise > 0 ? f(x1) : f(x0)) + .05], [rise > 0 ? x1 : x0, y1 + .1, (rise > 0 ? f(x1) : f(x0)) + .05], .25, .2, R.L.light('#fff0dc', .5));
    }
    wedge(hx0 - 9, -58, hy0 - 6, hy0 + 16, H + 1.2, H + 8.5, -1);
    wedge(-58, hx1 + 6, hy0 - 8, hy0 + 16, H + 1.2, H + 7.0, 1);
    R.glow(-60, hy0 - 10, .3, 30, 12, 0, '#ffe2c0', .12);

    /* ---- the casino: low cream stucco podium, shopfronts on the car park side ---- */
    var cas = R.fp(K.rect(26, 32, 128, 76, 0), { h: 11, kind: 'casino' });
    R.mass(cas, { facade: 'podium', frontage: .2, parapet: 1.2, plant: .9, color: '#ffd9a8' });
    // the casino's long walls: bronze panel bays and a darker stone base, so no side reads as a blank box
    [[-38, -6, 90, -6], [90, 70, -38, 70], [90, -6, 90, 70]].forEach(function (e) { var l = Math.hypot(e[2] - e[0], e[3] - e[1]), n = Math.floor(l / 16);
      for (var i = 1; i < n; i++) { var t = i / n, x = e[0] + (e[2] - e[0]) * t, y = e[1] + (e[3] - e[1]) * t;
        R.box(x, y, 0, 4.2, 1.2, 12.4, Math.atan2(e[3] - e[1], e[2] - e[0]), i % 3 ? R.L.paint('#b9a68c', .1) : Lbr, R.L.roof(.3)); } });
    R.walls(K.offset(K.rect(26, 32, 128, 76, 0), -.25), 0, 1.2, R.L.concrete(.06, '#9c8a74'), 0);
    var cas2 = R.fp(K.rect(6, 10, 40, 30, 0), { h: 14, kind: 'casino' });                       // the taller entry block
    R.mass(cas2, { facade: 'stone', lit: .1, crown: 0, parapet: 1, plant: .3, albedo: '#e8dfd0', wash: .8 });
    // the porte-cochere: bronze gabled canopy over the drive, warmly lit, the sign over it
    R.canopy(K.rect(6, -15, 30, 16, 0), 6.2, 7.4, { color: '#ffcf96', soffit: 1.0, pool: .3 });
    var Lpc = R.L.paint('#6a4a34', .14);
    R.facePoly([[[-9, -23], 7.4], [[6, -23], 12.5], [[6, -7], 12.5], [[-9, -7], 7.4]], Lpc);
    R.facePoly([[[6, -23], 12.5], [[21, -23], 7.4], [[21, -7], 7.4], [[6, -7], 12.5]], Lpc);
    R.facePoly([[[-9, -23], 7.4], [[21, -23], 7.4], [[6, -23], 12.5]], R.L.paint('#7a5840', .06));
    R.sign(6, -23.2, 8.2, 7, 1.4, 0, { name: 'HOTEL', k: 1.4, color: '#fff0d8', style: 'letters' });
    // the second entry at the far end, under a dark flat canopy with its own sign (rendering: CASINO)
    R.canopy(K.rect(88, -10, 26, 10, 0), 5.2, 6.0, { color: '#ffcf96', soffit: .9, pool: .25 });
    R.box(88, -15.2, 6.0, 26.4, .3, 1.6, 0, R.L.paint('#3e3630', .06));
    R.sign(88, -15.45, 6.2, 8, 1.2, 0, { name: 'CASINO', k: 1.3, color: '#fff0d8', style: 'letters' });
    R.ribbon([[-30, -24], [40, -24]], 9, .1, R.L.mat('asphalt'));
    // the white block at the far east end, glass at its foot
    R.tower(K.rect(98, 20, 26, 40, 0), 15, { facade: 'stone', lit: .2, crown: 0, parapet: .8, plant: .3, albedo: '#f0eee8', wash: .9, podium: { h: 5, facade: 'podium', color: '#ffe0b8' }, frontage: .3 });
    // palms along the casino front and a lit walk
    R.treeRow([[-34, -6], [88, -6]], 9, 'palm', { h: 12 });
    R.treeRow([[30, -16], [88, -16]], 12, 'palm', { h: 10 });
    R.paving([[-36, -6], [92, -6], [92, -30], [22, -30], [22, -22], [-36, -22]], { size: .8, band: 6 });   // the entry walk along the casino front

    /* ---- the car park in front, with tree islands ---- */
    R.parkingLot(K.rect(10, -78, 230, 92, 0), { lamp: 34, trees: 18, treeKind: 'tree' });
    [-60, -20, 20, 60].forEach(function (x) { R.grass(K.rect(x, -78, 4, 70, 0), [], .16); R.treeRow([[x, -110], [x, -46]], 13, 'tree', { h: 7 }); });
    // the entry drives from Via Inspirada (the street itself is drawn by the city layer)
    R.road([[-20, -124], [-20, -176]], 14, { lanes: 2, lamps: 0, kerb: true }); R.road([[90, -124], [90, -176]], 12, { lanes: 2, lamps: 0, kerb: true });
    R.treeRow([[-120, -150], [150, -150]], 12, 'palm', { h: 11 });
    // the west car park on the added land (the 2025 expansion was "primarily used for parking")
    R.parkingLot(K.rect(-165, 30, 110, 130, 0), { lamp: 34, trees: 16, treeKind: 'tree' });

    /* ---- the pool deck behind the hotel and casino (rendering: a free-form pool, cabanas, a pool bar under a
       pointed timber roof, palms) ---- */
    R.deck(K.rect(0, 104, 120, 44, 0), [], .3, .02, '#cbbfa8');
    R.pool([[-40, 96], [-6, 92], [14, 100], [34, 96], [44, 108], [20, 116], [-10, 112], [-36, 114]], .32, { halo: .12 });
    R.loungers(K.rect(4, 104, 70, 26, 0), .32, { spacing: 3 });
    R.cabanas(-50, 120, 0, 5, .3, { color: '#d8cbb4' }); R.cabanas(40, 122, 0, 4, .3, { color: '#d8cbb4' });
    var pb = [52, 98], Lpbr = R.L.paint('#8a6a4c', .14);
    R.box(pb[0], pb[1], .3, 9, 6, 3.2, 0, R.L.paint('#6e5440', .1), R.L.roof(.2));
    R.facePoly([[[pb[0] - 9, pb[1] - 7], 4.4], [[pb[0] + 9, pb[1] - 7], 4.4], [[pb[0], pb[1]], 8.2]], Lpbr);
    R.facePoly([[[pb[0] + 9, pb[1] - 7], 4.4], [[pb[0] + 9, pb[1] + 7], 4.4], [[pb[0], pb[1]], 8.2]], Lpbr);
    R.facePoly([[[pb[0] + 9, pb[1] + 7], 4.4], [[pb[0] - 9, pb[1] + 7], 4.4], [[pb[0], pb[1]], 8.2]], Lpbr);
    R.facePoly([[[pb[0] - 9, pb[1] + 7], 4.4], [[pb[0] - 9, pb[1] - 7], 4.4], [[pb[0], pb[1]], 8.2]], Lpbr);
    R.treeRow([[-60, 86], [-60, 126], [60, 128]], 10, 'palm', { h: 12, y0: .3 });
    R.paving(K.rect(0, 131, 124, 4, 0), { size: .6 });
    R.paving(K.rect(-62, 20, 8, 116, 0), { size: .6 }); R.paving(K.rect(-104, 70, 8, 64, 0), { size: .6 });
    R.trees([[-96, -20], [-96, 10], [-96, 40], [-84, 70], [-50, 78]], 'tree', { h: 8 });

    R.site([[-230, -40], [-60, -128], [160, -128], [160, 140], [-230, 140]], { feather: 20 });
    return R.finish();
  }
});
