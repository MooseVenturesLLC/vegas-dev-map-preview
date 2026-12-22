/* Landmark: the California Hotel, 12 East Ogden Avenue (Ogden Avenue between Main and First Streets). Not a project: no
   dot, no card, never selected. Shapes and heights: the City of Las Vegas's own open data layer "Downtown_Building_Heights"
   (service BuildingFootprints, layer 0, STORIES and HEIGHT in feet, last edited 2026-12-10, read 2026-12-21), the pieces at
   12 E Ogden Ave (parcels 13934111001 to 003), traced in local metres (x east, y north) round lng -115.1447, lat 36.1732
   with the map's own rule (89,900 m a degree east, 111,000 m a degree north). The hotel's garage to the east is left to
   the city layer, which already draws it (OpenStreetMap way 544016654, five levels).
   The look (pale towers, dark glass, warm light) is ASSUMED: the property's site refused our reader (a bot check) and no
   picture of the hotel was opened. Sources and every figure: models/notes-downtown.md, section MODELLER-B. */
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
    'city\'s figures are used. Assumed: the look (pale towers, dark glass, warm light; no picture was opened), the roof ' +
    'plant, the entrance canopy. No name sign is drawn: no picture of one was opened.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe0b8', material: { stone: '#ddd4c4', glass: '#2e343c', coat: .35, light: '#ffe0b8', podium: '#d2c6b2' } });
    var O = function (r) { return K.orient(r, true); };
    var slab = function (ring, top) {
      return R.tower(O(ring), top, { facade: 'stone', style: 0, lit: .38, albedo: '#e0d8c8', wash: 1.0, light: '#ffdcb0', crown: 4, parapet: 1.2, plant: .5 });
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
      [-50.2, -26.8], [0.8, 68.7], [8.1, 64.9], [6.7, 62.2], [12.1, 59.4], [13.5, 62.1]], 150 * FT);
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

    var r = R.finish();
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-california tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
