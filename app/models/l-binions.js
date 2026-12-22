/* Landmark: Binion's Gambling Hall and Hotel, 128 Fremont Street, the block on the north side of Fremont Street between
   First Street and Casino Center Boulevard, with the hotel tower on the same block (the tower that opened as the Mint in
   1962). Not a project: no dot, no card, never selected. Placed by modules/landmarks.js. Sources and every figure:
   models/notes-downtown-c.md (MODELLER-C).
   Drawn in the downtown street grid: u along Fremont Street (27.6 degrees south of east), v at right angles away from it
   (north), metres round the centre of the city's outline of the casino (parcel 13934111026); rot turns it onto the map.
   - Outlines: OpenStreetMap, read 2026-12-21: the casino (way 501328472, amenity casino, 128 Fremont Street), the tower
     (building part 1342430148, 22 levels), the self parking (way 316174408).
   - Heights: City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21): the casino 2 storeys, 25 ft
     (parcel 13934111026); the tower 20 storeys, 200 ft, with parts of 23 storeys, 230 ft (parcels 13934111019 and
     13934111022, 100 and 128 Fremont St); the north half 6 storeys, 65 ft (126 N Casino Center Blvd). FAA Digital Obstacle
     File, obstacle 32-000107, BLDG, 292 ft AGL (89.0 m), verified, at 36.171619, -115.144533 (the tower), read 2026-12-21.
   - The owner's words, as published on the Fremont Street Experience's Binion's page (read 2026-12-21): opened 1951 as the
     Horseshoe Club; Top of Binion's Steakhouse "on the 24th floor"; Whiskey Licker Up Saloon's "open-air, rotating bar and
     floor-to-ceiling retractable windows". The Las Vegas Convention and Visitors Authority's 75th anniversary page (read
     2026-12-21): the Mint's high-rise tower "opened in 1962".
   - The look, from pictures on those pages (looked at, not saved here): the Fremont front, slanted turquoise neon fins
     between orange bulb pilasters above a marquee reading KENO, CRAPS, ROULETTE, SLOTS; a script B in bulbs over a red
     oval with the name in white; the name again in orange bulb script; the tower (in the Golden Gate's picture) white with a
     grid of windows, a dark glass band at the top, a box on the roof and a B sign on a frame above it.
   - ASSUMED: the dark band at the top (taken as the 24th-floor steakhouse) from 56 to 61 m; the roof box to 70.1 m (the
     city's 230 ft pieces); the sign frame reaching the FAA's 89.0 m; the neon front 13 m high; the north half's facades. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-binions', {
  name: "Binion's",
  archetype: 'landmark: neon-fronted gambling hall with its 1960s hotel tower',
  lng: -115.14434, lat: 36.17149,     // the centre of the city's outline of the casino (parcel 13934111026)
  clear: 15,                          // the middle only; the casino's own outline is masked
  rot: -27.6,                         // the downtown grid
  note: 'Outlines from OpenStreetMap (casino way 501328472, tower part 1342430148, self parking 316174408, read 2026-12-21). ' +
    'Heights from the City of Las Vegas layer Downtown_Building_Heights: casino 25 ft, tower 200 ft with parts at 230 ft, ' +
    'the north half 65 ft; FAA obstacle 32-000107: 292 ft (89.0 m), verified. The owner (Fremont Street Experience page): ' +
    'the Horseshoe Club of 1951, the steakhouse on the 24th floor, the open-air rotating saloon. Look from the published ' +
    'pictures: turquoise neon fins between orange bulb pilasters over the KENO CRAPS ROULETTE SLOTS marquee, the bulb B over a ' +
    'red oval with the name, the name in orange bulb script; the tower white with a dark band at the top and a B sign over ' +
    'its roof. ASSUMED: the band at 56 to 61 m, the roof box to 70.1 m, the sign frame to 89.0 m, the neon front 13 m high.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe0b8', material: { stone: '#e6e1d6', glass: '#26303c', coat: .45, light: '#ffe4c0', podium: '#cdbfa8' } });
    var PI = Math.PI, O = function (r) { return K.orient(r, true); };
    var FR = -52.6;                                      // the Fremont Street face (v)

    /* ---- the casino along Fremont (25 ft) and the north half (65 ft): OpenStreetMap's outline split at v 13 ---- */
    var SOUTH = O([[-42.8, -52.0], [10.5, -52.5], [50.5, -52.9], [49.9, 13], [-42.5, 13], [-42.5, 9.3], [-46.0, 9.4], [-46.5, -12.5], [-46.6, -13.5], [-42.6, -13.6]]);
    R.tower(SOUTH, 25 * FT, { facade: 'podium', frontage: 1, parapet: 1.0, plant: .7, color: '#ffcf96' });
    R.tower(O([[-42.5, 13], [11.2, 13], [11.2, 68.2], [3.1, 68.4], [-42.6, 69.0]]), 65 * FT,
      { facade: 'stone', style: 1, lit: .22, albedo: '#d9d2c4', wash: .5, crown: 0, parapet: 1.0, plant: .6, podium: { h: 7.6, facade: 'podium' }, frontage: .4 });
    R.tower(O([[11.2, 13], [49.9, 13], [48.2, 58.1], [46.7, 58.1], [46.7, 68.3], [11.2, 68.2]]), 65 * FT,
      { facade: 'parking', kind: 'parking', albedo: '#d6d0c4', parapet: 1.1, plant: 0, color: '#fff0dc' });

    /* ---- the tower: white, a grid of windows, the dark band at the top, a box on the roof, the B on a frame ---- */
    var TWR = O([[-46.0, 9.4], [-46.5, -12.5], [-46.6, -13.5], [-42.6, -13.6], [2.4, -14.7], [2.7, 8.9]]);
    var T1 = 200 * FT, BAND0 = 56;
    R.tower(TWR, BAND0, { base: 25 * FT, facade: 'stone', style: 1, lit: .42, albedo: '#ebe7de', wash: .8, crown: 0, parapet: 0, plant: 0, roof: 'none' });
    R.tower(TWR, T1, { base: BAND0, facade: 'glass', albedo: '#161b22', coat: .6, lit: .35, crown: 0, parapet: .9, plant: .4, light: '#ffd8a8' });
    R.walls(K.offset(TWR, -.5), BAND0 - .6, BAND0, R.L.trim(.2, '#ffe6c8', '#e8e4dc'), BAND0 - .6);   // the ledge under the band
    var BOX = O([[-28, -8], [-10, -8], [-10, 4], [-28, 4]]);
    R.tower(BOX, 230 * FT, { base: T1, facade: 'stone', albedo: '#e2ded6', lit: 'blank', crown: 0, parapet: .8, plant: .8 });
    // the sign frame on the box and the B on it, facing Fremont Street (and the back, facing north)
    var SY0 = 230 * FT + .8, SB = -19, SV = -2;
    [[-24, -4.5], [-14, -4.5], [-24, .5], [-14, .5]].forEach(function (p) { R.member([p[0], p[1], SY0], [p[0], p[1], 89.0 - 1], .3, .3, R.L.paint('#6a6a70', .04)); });
    for (var h = SY0 + 2; h < 88; h += 3.2) { R.member([-24, -4.5, h], [-14, -4.5, h], .2, .2, R.L.paint('#6a6a70', .04)); R.member([-24, .5, h], [-14, .5, h], .2, .2, R.L.paint('#6a6a70', .04)); }
    R.box(SB, SV, 75.5, 11, .6, 12.5, 0, R.L.paint('#16161a', .02), R.L.paint('#16161a', .02));
    R.letters3D(SB, SV - .3, 77, 10, 0, { name: 'B', style: 'lit', color: '#ffb84a', k: 2.2, font: 'italic 700', depth: .5, out: .05, rows: 44 });
    R.letters3D(SB, SV + .3, 77, 10, PI, { name: 'B', style: 'lit', color: '#ffb84a', k: 2.2, font: 'italic 700', depth: .5, out: .05, rows: 44 });

    /* ---- the neon front on Fremont: slanted turquoise fins between orange bulb pilasters, over the marquee ---- */
    var NU0 = -40, NU1 = 49, Lteal = R.L.light('#3fe8dc', 1.35), Lbulb = R.L.light('#ff9a48', 2.0), Ldk = R.L.paint('#1c1c20', .02);
    R.box((NU0 + NU1) / 2, FR + .6, 25 * FT, NU1 - NU0, 1.6, 13 - 25 * FT, 0, Ldk, Ldk);
    for (var u = NU0 + 1.6; u < NU1 - 1; u += 3.4) {
      if (u > -36 && u < -18) continue;                  // the B and the oval stand here
      R.member([u, FR - .7, 4.6], [u + .9, FR - .7, 12.6], 1.35, .5, Lteal);
      R.member([u + 1.7, FR - .45, 4.4], [u + 1.7, FR - .45, 13.2], .22, .25, Lbulb);
    }
    // the bulb B on its dark tower with lights, the red oval with the name under it
    R.box(-27, FR - .6, 4.4, 15, 1.4, 10.4, 0, Ldk, Ldk);
    R.letters3D(-27, FR - 1.3, 9.2, 4.6, 0, { name: 'B', style: 'lit', color: '#ffc060', k: 2.4, font: 'italic 700', depth: .3, out: .05 });
    R.box(-27, FR - 1.4, 5.6, 11, .3, 2.9, 0, R.L.light('#c8141c', .9), R.L.light('#c8141c', .9));
    R.letters3D(-27, FR - 1.55, 6.15, 1.8, 0, { name: "Binion's", style: 'lit', color: '#fff6f0', k: 2.0, font: 'italic 600', depth: .15, out: .02 });
    R.cyl(-27, FR - 2.4, 2.6, 4.4, 5.4, 16, R.L.light('#3fe8dc', 1.1));
    // the name in orange bulb script toward Casino Center
    R.letters3D(30, FR - 1.6, 5.2, 3.4, 0, { name: "Binion's", style: 'lit', color: '#ffa040', k: 2.4, font: 'italic 600', depth: .25, out: .05 });
    // the marquee: a lit soffit, a line of bulbs, the games in orange letters
    R.box((NU0 + NU1) / 2, FR - 2.2, 3.2, NU1 - NU0 + 4, 4.4, 1.2, 0, R.L.paint('#f2eee6', .05), R.L.paint('#3a3a3e', .03));
    R.box((NU0 + NU1) / 2, FR - 4.45, 3.15, NU1 - NU0 + 4, .12, .2, 0, Lbulb, Lbulb);
    R.sign(7, FR - 4.5, 3.35, 70, .9, 0, { name: 'KENO       CRAPS       ROULETTE       SLOTS', style: 'letters', color: '#ff9a4a', k: 2.0 });
    // the saloon on the First Street corner: open glass walls, lit inside
    var Lsal = R.facade('glass', { H: 5.4, lit: .95, albedo: '#3a4652', coat: .2, light: '#ffcf90' });
    R.box(-31, FR - .2, .2, 22, .3, 5.0, 0, Lsal, Ldk); R.box(-43.05, -38, .2, .3, 26, 5.0, 0, Lsal, Ldk);

    /* ---- light on the walks ---- */
    R.glow(5, FR - 8, .3, 50, 6, 0, '#7ff0e0', .22);
    R.glow(-50, -20, .3, 5, 30, 0, '#ffc890', .2);

    R.masks = [K.offset(O([[-42.8, -52.0], [10.5, -52.5], [50.5, -52.9], [48.2, 58.1], [46.7, 68.3], [3.1, 68.4], [-42.6, 69.0], [-42.5, 9.3], [-46.0, 9.4], [-46.6, -13.5], [-42.6, -13.6]]), 1)];
    var out = R.finish(); out.masks = R.masks;
    if (/[?&]lmstats=1/.test(location.search)) console.log("LMSTATS L-binions tris " + out.stats.tris + ' calls ' + out.stats.calls);
    return out;
  }
});
})();
