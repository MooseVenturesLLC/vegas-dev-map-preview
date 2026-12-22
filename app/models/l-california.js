/* Landmark: the California Hotel, 12 East Ogden Avenue (Ogden Avenue between Main and First Streets). Not a project: no
   dot, no card, never selected. Shapes and heights: the City of Las Vegas's own open data layer "Downtown_Building_Heights"
   (service BuildingFootprints, layer 0, STORIES and HEIGHT in feet, last edited 2026-12-10, read 2026-12-21), the pieces at
   12 E Ogden Ave (parcels 13934111001 to 003), traced in local metres (x east, y north) round lng -115.1447, lat 36.1732
   with the map's own rule (89,900 m a degree east, 111,000 m a degree north). The hotel's garage to the east is left to
   the city layer, which already draws it (OpenStreetMap way 544016654, five levels).
   The look (second pass, 2026-12-21): the owner's site still refuses our reader (a bot check); the hotel's pictures on the
   Fremont Street Experience's page for it (fremontstreetexperience.com/casino-hotels/the-california-hotel-and-casino/ and
   .../main-street-station-casino-brewery-hotel/, read 2026-12-21) were read instead. Sources: models/notes-downtown.md
   (MODELLER-B) and models/notes-downtown-e.md (second pass). */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-california', {
  name: 'California Hotel',
  lng: -115.1447, lat: 36.1732,
  clear: 38,
  rot: 0,
  note: 'Shapes and heights from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21, edited ' +
    '2026-12-10): two hotel slabs of 15 storeys, 150 ft (45.7 m), with roof structures to 155 ft (47.2 m), the west slab ' +
    'along Main Street and the east slab along First Street, both rising from Ogden Avenue; a 35 ft podium between and ' +
    'beside them; a 20 ft wing on the south-east. OpenStreetMap maps the two towers as parts of 15 and 12 storeys; the ' +
    'city\'s figures are used. The look from the hotel\'s pictures on the Fremont Street Experience pages (read 2026-12-21): ' +
    'pale towers of wide piers between recessed strips of dark windows two windows wide, a red neon line along every roof ' +
    'edge, a great marquee on the corner of Main Street and Ogden Avenue in deep red rows of bulbs with CALIFORNIA HOTEL & ' +
    'CASINO, lower bulb-lined canopies along both streets, a tall vertical CALIFORNIA bulb sign on a tower corner, the name ' +
    'in script with HOTEL & CASINO high on a blank stretch of the Main Street face (a small line above it is not drawn), a ' +
    'rooftop pool with orange loungers and a striped wall. ASSUMED: which corner and which faces the pictures show (worked ' +
    'out from the outlines), the strip and pier widths, the marquee\'s and signs\' sizes, where the pool lies on the roof.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe0b8', material: { stone: '#ddd4c4', glass: '#2e343c', coat: .35, light: '#ffe0b8', podium: '#d2c6b2' } });
    var O = function (r) { return K.orient(r, true); };
    var Lred = R.L.light('#ff2414', 2.6), Lbulb = R.L.light('#fff0d0', 2.2), Lmar = R.L.light('#6a0e0c', .55), Ldk = R.L.paint('#2a1a18', .02);
    var Lstrip = R.facade('glass', { H: 40, lit: .42, albedo: '#2a2c30', coat: .3, light: '#ffe0b8' });
    // a tower slab (pictures): pale piers, recessed strips of dark windows two windows wide on the long faces, a red neon roof line
    var slab = function (ring, top, skip) {
      var rr = O(ring), info = R.tower(rr, top, { facade: 'plain', albedo: '#ddd3c2', lit: 'blank', wash: .8, crown: 0, parapet: 1.2, plant: .5 });
      for (var i = 0; i < rr.length; i++) { var a = rr[i], b = rr[(i + 1) % rr.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        R.member([a[0], a[1], top + 1.35], [b[0], b[1], top + 1.35], .5, .5, Lred);
        if (L < 25) continue; var ux = dx / L, uy = dy / L, nx = uy, ny = -ux, n = Math.floor((L - 4) / 7.6), s0 = (L - n * 7.6) / 2 + 3.8;
        for (var k = 0; k < n; k++) { var sm = s0 + k * 7.6; if (skip && skip(a, b, sm, L)) continue;
          R.box(a[0] + ux * sm + nx * .12, a[1] + uy * sm + ny * .12, 35 * FT + .6, 3.6, .5, top - 35 * FT - 1.4, Math.atan2(uy, ux), Lstrip, Ldk); } }
      return info;
    };
    var cap = function (ring, base, top) {
      R.tower(O(ring), top, { base: base, facade: 'plain', albedo: '#d6cebe', lit: 'blank', parapet: .8, plant: 0, crown: 0 });
    };

    /* ---- the podium: 35 ft between and beside the towers, 20 ft on the south-east ---- */
    R.tower(O([[0.8, 68.7], [-50.2, -26.8], [-29.6, -37.6], [-3.8, 12.9], [12.3, 4.4], [-17.6, -55.9], [-55.4, -36.3], [-58.5, -33.0], [-59.5, -29.5], [-58.8, -25.8], [-6.3, 72.4]]),
      35 * FT, { facade: 'podium', color: '#ffd8a8', albedo: '#d6cab6', frontage: .8, parapet: 1, plant: .5, crown: 0 });
    R.tower(O([[5.8, 31.7], [19.6, 58.6], [26.1, 55.3], [14.0, 31.8], [11.6, 33.1], [9.8, 29.6]]), 35 * FT,
      { facade: 'podium', color: '#ffd8a8', albedo: '#d6cab6', frontage: .6, parapet: 1, plant: .3, crown: 0 });
    R.tower(O([[40.7, -31.2], [19.9, -71.6], [16.3, -73.7], [3.1, -66.7], [28.1, -18.2], [31.8, -20.1], [29.2, -25.2]]), 20 * FT,
      { facade: 'podium', color: '#ffd8a8', albedo: '#d6cab6', frontage: 1, parapet: 1, plant: .3, crown: 0 });

    /* ---- the west slab along Main Street: 150 ft, roof structures 155 ft ---- */
    slab([[19.6, 58.6], [7.2, 34.3], [-2.0, 39.1], [-6.0, 31.4], [3.2, 26.6], [-17.4, -13.7], [-28.1, -8.2], [-31.9, -15.7], [-21.3, -21.2], [-29.6, -37.6],
      [-50.2, -26.8], [0.8, 68.7], [8.1, 64.9], [6.7, 62.2], [12.1, 59.4], [13.5, 62.1]], 150 * FT,
      function (a, b, sm, L) { return Math.abs(a[0] + 50.2) < .2 && Math.abs(a[1] + 26.8) < .2 && sm > L - 17; });
    cap([[13.5, 62.1], [12.1, 59.4], [6.7, 62.2], [8.1, 64.9]], 150 * FT, 155 * FT);
    cap([[7.2, 34.3], [3.2, 26.6], [-6.0, 31.4], [-2.0, 39.1]], 150 * FT, 155 * FT);
    cap([[-17.4, -13.7], [-21.3, -21.2], [-31.9, -15.7], [-28.1, -8.2]], 150 * FT, 155 * FT);

    /* ---- the east slab along First Street: 150 ft, roof structures 155 ft ---- */
    slab([[26.4, -7.7], [31.3, -10.3], [29.0, -14.9], [40.8, -21.1], [43.2, -16.5], [47.2, -18.5], [40.7, -31.2], [29.2, -25.2], [31.8, -20.1], [28.1, -18.2],
      [3.1, -66.7], [-7.0, -61.5], [-4.9, -57.5], [-15.7, -51.9], [9.1, -2.0], [25.1, -10.3]], 150 * FT);
    slab([[26.4, -7.7], [25.1, -10.3], [9.1, -2.0], [12.3, 4.4], [28.3, -4.0]], 155 * FT);
    cap([[43.2, -16.5], [40.8, -21.1], [29.0, -14.9], [31.3, -10.3]], 150 * FT, 155 * FT);
    cap([[-7.0, -61.5], [-17.6, -55.9], [-15.7, -51.9], [-4.9, -57.5]], 150 * FT, 155 * FT);

    /* ---- the entrance on Ogden Avenue (form assumed): a lit canopy, palms ---- */
    var ex = -26, ey = -50, ang = Math.atan2(-37.6 + 55.9, -29.6 + 17.6);
    R.canopy(O(K.rect(ex - 8, ey - 6, 22, 9, ang)), 5.0, 6.0, { color: '#ffe0b8', soffit: 1.0, pool: .3 });
    R.trees([[-46, -44], [-36, -50], [-12, -64], [0, -72]], 'palm', { h: 10 });
    R.glow(-20, -56, .3, 34, 12, ang, '#ffc890', .14);


    /* ---- the corner of Main Street and Ogden Avenue (pictures): the great marquee, bulb-lined canopies, the vertical sign ---- */
    var PI = Math.PI, dX = -.308, dY = .951, nX = -.951, nY = -.308, MX = -60.2, MY = -32.1, mrot = Math.atan2(dY, dX), frot = Math.atan2(nX, -nY);
    R.box(MX, MY, 3.8, 17, 2.6, 7.4, mrot, Lmar, Ldk);
    [3.95, 5.6, 9.2, 11.05].forEach(function (h) { R.member([MX + nX * 1.36 - dX * 8.4, MY + nY * 1.36 - dY * 8.4, h], [MX + nX * 1.36 + dX * 8.4, MY + nY * 1.36 + dY * 8.4, h], .2, .2, Lbulb); });
    R.letters3D(MX + nX * 1.3, MY + nY * 1.3, 6.55, 1.6, frot, { name: 'CALIFORNIA', style: 'lit', color: '#ffe2b0', k: 2.4, font: '700', depth: .3, out: .05 });
    R.sign(MX + nX * 1.32, MY + nY * 1.32, 5.75, 11, .8, frot, { name: 'HOTEL & CASINO', style: 'letters', color: '#ff6a3a', k: 2.0 });
    // lower canopies along Ogden and Main, bulbs on their edges
    var cps = [[[-55.4, -36.3], [-30.6, -49.2]], [[-58.8, -25.8], [-46.0, -1.9]]];
    cps.forEach(function (c) { var a = c[0], b = c[1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = uy, ny = -ux;
      if ((a[0] + nx) * 0 + nx * (a[0] + 30) + ny * (a[1] + 10) < 0) { nx = -nx; ny = -ny; }
      R.box((a[0] + b[0]) / 2 + nx * 1.6, (a[1] + b[1]) / 2 + ny * 1.6, 3.4, L, 3.2, 1.4, Math.atan2(uy, ux), Lmar, Ldk);
      [3.45, 4.75].forEach(function (h) { R.member([a[0] + nx * 3.25, a[1] + ny * 3.25, h], [b[0] + nx * 3.25, b[1] + ny * 3.25, h], .16, .16, Lbulb); });
      R.glow((a[0] + b[0]) / 2 + nx * 5, (a[1] + b[1]) / 2 + ny * 5, .3, L * .6, 5, Math.atan2(uy, ux), '#ffb890', .3); });
    R.glow(MX + nX * 6, MY + nY * 6, .3, 16, 9, mrot, '#ff9a70', .4);
    // the vertical CALIFORNIA sign on the corner of the tower over the marquee
    var BX = -51.2, BY = -27.1;
    R.box(BX, BY, 12, 1.0, 3.4, 27, mrot + PI / 2, Lmar, Ldk);
    R.letters('CALIFORNIA', BX + nX * .55, BY + nY * .55, 12.6, 2.1, frot, { vertical: true, style: 'letters', color: '#ff3020', k: 2.2, gap: .14 });
    // the name in script with HOTEL & CASINO, high on the blank north stretch of the Main Street face
    var SX = .8 - .471 * 9, SY = 68.7 - .882 * 9, srot = Math.atan2(-.882, -.471);
    R.sign(SX - .882 * .35, SY + .471 * .35, 39.5, 15, 3.6, srot, { name: 'California', mixed: true, style: 'letters', color: '#ff4a2a', k: 2.0 });
    R.sign(SX - .882 * .35, SY + .471 * .35, 37.4, 11, 1.4, srot, { name: 'HOTEL & CASINO', style: 'letters', color: '#ff6a40', k: 1.8 });

    /* ---- the rooftop pool on the podium between the towers (picture; its place assumed) ---- */
    var PY = 35 * FT + .05, prot = Math.atan2(.89, .45);
    R.deck(K.rect(-9.8, -20.5, 40, 9.5, prot), [], PY, .02, '#d8cdb8');
    R.pool(K.rect(-9.8, -20.5, 17, 5.2, prot), PY, { halo: .14 });
    var Lor = R.L.canvas('#ee6a28', .05);
    for (var lk = -7; lk <= 7; lk++) { if (Math.abs(lk) < 1) continue; var px = -9.8 + Math.cos(prot) * lk * 1.4, py = -20.5 + Math.sin(prot) * lk * 1.4;
      R.box(px - Math.sin(prot) * 3.6, py + Math.cos(prot) * 3.6, PY, .75, 2.0, .4, prot, Lor, Lor); }
    R.box(-9.8 + Math.cos(prot) * 15, -20.5 + Math.sin(prot) * 15, PY, 7, .4, 3.2, prot, R.L.paint('#d8613c', .06), R.L.paint('#d8613c', .06));

    var r = R.finish();
    if (/[?&]lmstats=(1|e)\b/.test(location.search)) { var bad = 0; r.group.traverse(function (o) { var Q = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (Q) for (var j = 0; j < Q.array.length; j++) if (!isFinite(Q.array[j])) bad++; });
      console.log('LMSTATS L-california tris ' + r.stats.tris + ' calls ' + r.stats.calls + ' nan ' + bad); }
    return r;
  }
});
})();
