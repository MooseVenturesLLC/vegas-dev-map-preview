/* Landmark: the Golden Gate Hotel & Casino, 1 Fremont Street, at the corner of Main Street and Fremont Street (the south
   side of Fremont, across Main Street from the Plaza). Not a project: no dot, no card, never selected. Placed by
   modules/landmarks.js. Sources and every figure: models/notes-downtown-c.md (MODELLER-C).
   Drawn in the downtown street grid: u along Fremont Street (27.6 degrees south of east), v at right angles toward Fremont
   (north of the building), metres round the centre of OpenStreetMap's outline (way 257865725); rot turns it onto the map.
   - Outline: OpenStreetMap way 257865725 (read 2026-12-21). Parts and heights: City of Las Vegas open data layer
     Downtown_Building_Heights (BuildingFootprints, layer 0; parcel 13934101012, 1 Fremont St; read 2026-12-21): the corner
     block on Fremont and Main 5 storeys, 52 ft; the block east of it on Fremont 3 storeys, 35 ft; along Main Street 40 and
     50 ft; the middle 20 ft; at the back toward the car park a 6-storey piece with cores of 60 ft; a 14 ft piece in front of
     it (the porte-cochere's place).
   - The owner's words, as published on the Fremont Street Experience's Golden Gate page (read 2026-12-21): opened 1906, "the
     oldest casino in the city", "A sleek five-story luxury tower", "Accent lighting to highlight the building's exterior",
     "A large media screen at the top of the new tower", "A grand driveway or porte-cochere in front of the casino".
   - The look, from two pictures on that page (looked at, not saved here): from the car park at dusk, a white five-storey
     block with tall paired slot windows and thin lit lines, a purple-lit block at its Main Street end with the media
     screen at its top, an orange-brown ground floor, a porte-cochere with GOLDEN GATE in lit white letters on it, a
     vertical GOLDEN GATE sign on the Main Street side near Fremont; on Fremont at night, a cream facade with rows of
     windows over a long marquee lettered GOLDEN GATE.
   - ASSUMED: the new tower's roof at 60 ft (18.3 m, the city's figure for its cores; the city's own height for the piece
     itself reads 7 ft, an error) where the owner says five storeys; the purple block 22.5 m; the screen's size; the
     porte-cochere's size (the city's 14 ft piece) and its height; the blade sign's size; the facade rhythm. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-golden-gate', {
  name: 'Golden Gate',
  archetype: 'landmark: historic corner hotel and casino with a new five-storey tower',
  lng: -115.14629, lat: 36.17117,     // the centre of OpenStreetMap's outline (way 257865725)
  clear: 12,                          // the middle only; the property's own outline is masked
  rot: -27.6,                         // the downtown grid
  note: 'Outline from OpenStreetMap (way 257865725); parts and heights from the City of Las Vegas open data layer ' +
    'Downtown_Building_Heights (parcel 13934101012): the corner on Fremont and Main 52 ft, the Fremont block east of it 35 ft, ' +
    'along Main 40 ft, the middle 20 ft, the new tower at the back with its cores at 60 ft (all read 2026-12-21). The owner ' +
    '(Fremont Street Experience page): a five-story tower, accent lighting, a large media screen at the top of the new tower, ' +
    'a porte-cochere. Look from its pictures: a white block with tall paired slots and thin lit lines, a purple-lit end with ' +
    'the screen, an orange-brown ground floor, GOLDEN GATE on the porte-cochere and on a vertical sign on Main Street; on ' +
    'Fremont a cream facade over a long lettered marquee. ASSUMED: the new tower at 18.3 m, the purple block 22.5 m, the ' +
    'screen, porte-cochere and blade sizes, the facade rhythm.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe0b8', material: { stone: '#dccaa6', glass: '#3a4450', coat: .3, light: '#ffe2bc', podium: '#c9a77e' } });
    var PI = Math.PI, O = function (r) { return K.orient(r, true); };
    var CREAM = '#dccaa6', WHITE = '#eceae4';

    /* ---- the old corner hotel on Fremont and Main: 52 ft, cream, rows of windows, a cornice (city part 2747) ---- */
    var CORNER = O([[-5.6, 35.5], [-5.7, 29.4], [7.9, 29.2], [7.7, 24.1], [-5.8, 24.4], [-5.9, 21.4], [-9.4, 21.4], [-9.5, 16.4],
      [-9.3, 14.6], [-15.3, 14.7], [-17.9, 15.1], [-17.7, 34.4], [-16.7, 35.7]]);
    R.tower(CORNER, 52 * FT, { facade: 'stone', style: 1, lit: .5, albedo: CREAM, wash: .8, crown: 0, parapet: 1.0, cornice: { h: .9, out: .5 }, plant: .5,
      podium: { h: 6, facade: 'podium' }, frontage: 1 });
    /* ---- the Fremont block east of it: 35 ft (city part 2740) ---- */
    var EAST = O([[7.7, 24.1], [7.9, 29.1], [-5.6, 29.4], [-5.6, 35.5], [23.5, 34.9], [22.3, -1.4], [11.3, -1.2], [11.5, 24.0]]);
    R.tower(EAST, 35 * FT, { facade: 'stone', style: 1, lit: .45, albedo: CREAM, wash: .7, crown: 0, parapet: .9, plant: .6,
      podium: { h: 6, facade: 'podium' }, frontage: 1 });
    /* ---- along Main Street (40 ft) and the low middle (20 ft) ---- */
    R.tower(O([[-19.0, -1.4], [-5.9, -1.4], [-5.8, 14.6], [-15.3, 14.7], [-18.6, 15.1]]), 40 * FT,
      { facade: 'stone', style: 1, lit: .35, albedo: '#d4c19c', wash: .6, crown: 0, parapet: .9, plant: .5, podium: { h: 5, facade: 'podium' }, frontage: .6 });
    R.tower(O([[-5.9, -1.2], [11.3, -1.2], [11.5, 24.0], [-5.8, 24.4]]), 20 * FT, { facade: 'podium', parapet: .8, plant: .8 });

    /* ---- the new five-storey tower at the back, over the car park: white, tall paired slots ---- */
    var NEW = O([[-19.3, -20.0], [-11.8, -20.0], [-11.8, -24.2], [17.1, -24.6], [17.3, -20.7], [22.0, -20.8], [22.2, -1.4], [-19.0, -1.4]]);
    var NH = 60 * FT;
    R.tower(NEW, NH, { facade: 'stone', style: 2, lit: .42, albedo: WHITE, wash: .9, crown: 0, parapet: 1.0, plant: .5,
      podium: { h: 5, facade: 'podium', color: '#ffc890' }, frontage: .8 });
    R.walls(K.offset(NEW, -.08), 0, 5, R.L.paint('#b2693c', .04), 0);   // the orange-brown ground floor (picture)
    // thin lit lines up the south face (the owner's accent lighting, as the picture shows it)
    for (var u = -8; u < 17; u += 5.2) R.member([u, -24.75, 5.2], [u, -24.75, NH + .8], .22, .22, R.L.light('#fff2de', 1.6));
    // the purple-lit block at its Main Street end, the media screen at its top facing the car park and Main Street
    var PB = O([[-20.2, -21.6], [-8.6, -21.6], [-8.6, -6], [-20.2, -6]]);
    R.tower(PB, 22.5, { facade: 'plain', albedo: '#5e4a86', parapet: .6, plant: 0, crown: 0, lit: 'blank' });
    R.walls(K.offset(PB, -.12), 5.5, 17, R.L.light('#9a52ff', .75), 5.5);
    R.box(-14.4, -21.85, 17.3, 10.2, .3, 4.6, 0, R.L.led(0, '#ffd6a0', 1.1), R.L.paint('#2a2a30', .02));
    R.box(-20.45, -13.8, 17.3, .3, 13.6, 4.6, 0, R.L.led(0, '#ffd6a0', 1.1), R.L.paint('#2a2a30', .02));

    /* ---- the porte-cochere over the drive, GOLDEN GATE in lit white letters on its edge (city 14 ft piece) ---- */
    var PC = O([[-6, -35], [20.5, -35], [20.5, -24.6], [-6, -24.6]]);
    R.canopy(PC, 4.6, 5.8, { color: '#ffe8c8', soffit: 1.1, pool: .35 });
    R.letters3D(7.2, -35.1, 5.85, 2.3, 0, { name: 'GOLDEN GATE', style: 'lit', color: '#fff8ee', k: 2.0, depth: .35, out: .1 });
    R.palm(-9, -36, { h: 8 }); R.palm(-2, -38, { h: 7.5 });

    /* ---- the vertical GOLDEN GATE sign on the Main Street side near Fremont ---- */
    var BX = -21.4, BY = 27.5;
    R.box(BX, BY, 5, 3.0, .9, 18, 0, R.L.paint('#8c1f1a', .04), R.L.light('#ffcf6a', 1.2));
    R.letters('GOLDEN GATE', BX, BY - .45, 6.0, 1.35, 0, { vertical: true, style: 'letters', color: '#ffc94a', k: 2.2, gap: .12 });
    R.letters('GOLDEN GATE', BX, BY + .45, 6.0, 1.35, PI, { vertical: true, style: 'letters', color: '#ffc94a', k: 2.2, gap: .12 });
    [-1.55, 1.55].forEach(function (d) { R.member([BX + d, BY, 5], [BX + d, BY, 23], .14, 1.0, R.L.light('#ffb347', 1.8)); });

    /* ---- the marquee on Fremont: GOLDEN GATE in big white letters over a line of bulbs (night picture) ---- */
    R.box(2.5, 36.4, 4.6, 40, 1.8, 1.9, 0, R.L.paint('#2c2a2a', .03), R.L.light('#ffd9a0', .9));
    R.box(2.5, 37.35, 4.5, 40, .1, .25, 0, R.L.light('#ffe2a8', 2.2), R.L.light('#ffe2a8', 2.2));
    R.letters3D(-3, 37.3, 6.6, 2.6, PI, { name: 'GOLDEN GATE', style: 'lit', color: '#fffaf2', k: 2.2, depth: .3, out: .05 });

    /* ---- light on the ground: the drive, the walk on Main Street ---- */
    R.glow(7, -30, .3, 18, 9, 0, '#ffd8a8', .3);
    R.glow(-24, 8, .3, 5, 28, 0, '#ffc890', .2);

    R.masks = [K.offset(O([[-20.5, -14.5], [-19.2, 35.0], [-10.0, 34.8], [24.4, 34.3], [22.5, -21.1], [18.7, -20.9], [18.8, -12.3], [-7.7, -12.1], [-7.7, -14.2]]), 1), K.offset(NEW, 1)];
    var out = R.finish(); out.masks = R.masks;
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-golden-gate tris ' + out.stats.tris + ' calls ' + out.stats.calls);
    return out;
  }
});
})();
