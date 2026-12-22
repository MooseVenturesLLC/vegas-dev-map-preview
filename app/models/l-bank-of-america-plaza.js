/* Landmark: Bank of America Plaza, 300 South Fourth Street (downtown's first office tower, built 1975).
   Not a project: no dot, no card, never selected. Sources and every figure: models/notes-downtown-g.md, section Bank of
   America Plaza. This model takes the place of the plain box the buildings layer stands at 76.5 m (app/data/building-fixes.json,
   the FAA's 251 ft); it keeps that height for its top. Shapes: the City of Las Vegas open data layer
   "Downtown_Building_Heights" (service BuildingFootprints, layer 0, parcel 13934210077, read 2026-12-21), traced in local metres
   (x east, y north) round the FAA's own point (lng -115.143889, lat 36.167222) with the map's own rule. The look: the developer's
   own page and picture (The Molasky Group, "Bank of America Plaza", posted 2020-02-07, read 2026-12-21): a slab of dark glass
   behind close vertical fins of pale concrete from the ground floor to the top, a solid pale crown band, an open ground floor
   on columns, palms on the walk, and a pale six-level garage beside it with cars on its roof. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-bank-of-america-plaza', {
  name: 'Bank of America Plaza',
  lng: -115.143889, lat: 36.167222,
  clear: 20,
  rot: 0,
  note: 'Top 251 ft (76.5 m): FAA Digital Obstacle File, obstacle 32-000110, verified (as in app/data/building-fixes.json). ' +
    'Shapes and the roof from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21, parcel ' +
    '13934210077): the tower 230 ft (70.1 m) to its roof, about 51 by 33 m with one corner cut; the garage and its two end parts ' +
    '65 ft (six levels); low parts of 15 ft. The developer\'s page: built 1975, 16 storeys, 250,000 sq ft. Look from the ' +
    'developer\'s picture. ASSUMED: the crown band from 68 m to the FAA top; the fin spacing (1.5 m); the open ground floor ' +
    '6 m tall. NO NAME on the crown: the picture shows the bank\'s name and mark there, but search summaries (Las Vegas ' +
    'Review-Journal, 2022, not opened: the site refused our reader) say the owner renamed the tower Tower 300, and no ' +
    'picture of the crown today was found, so the band is left plain rather than guessed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#d6d2c8', glass: '#1e2630', coat: .6, light: '#ffeeda', podium: '#d0ccc2' } });
    var O = function (r) { return K.orient(r, true); }, masks = [];
    var Lfin = R.L.concrete(.02, '#a9a59c'), Lcrown = R.L.concrete(.03, '#d8d4ca'), Lcol = R.L.concrete(.04, '#cfcbc1');
    function M(r) { masks.push(K.offset(r, -1.2)); return r; }

    /* ---- the tower ---- */
    var tw = M(O([[7.8,24.1],[27.1,13.9],[3.3,-30.9],[-25.9,-15.3],[-2.1,29.4]]));
    var ROOF = 230 * FT, TOP = 251 * FT, C0 = 68.0, G = 6.0;
    R.fp(tw, { h: TOP, kind: 'office' });
    // the open ground floor: glass lobby set back behind the columns
    var lob = K.offset(tw, 2.4);
    R.walls(lob, 0, G, R.facade('glass', { H: G, lit: .8, albedo: '#3a4450', coat: .4, light: '#ffeeda' }), 0);
    R.cap(tw, [], G, R.L.paint('#c9c5bb', .05), true);
    R.walls(tw, G, C0, R.facade('glass', { H: C0, lit: .38, albedo: '#1e2630', coat: .62, light: '#ffeeda', storey: 4 }), 0);
    // the crown: a solid band of pale concrete up to the FAA top, the roof inside at the city's 230 ft
    R.walls(tw, C0, TOP, Lcrown, C0);
    var ti = K.offset(tw, .6); R.walls(ti.slice().reverse(), ROOF, TOP, R.L.paint('#8c8a84', .02), ROOF);
    R.band(tw, ti, TOP, TOP, R.L.trim(.02, '#ffeeda', '#bdb9b0')); R.cap(ti, [], ROOF, R.L.roof(.35));
    R.plant(ti, [], ROOF, { density: .7 });
    // the fins: close vertical concrete fins on every face from the ground to the crown, standing out of the glass
    for (var i = 0; i < tw.length; i++) {
      var a = tw[i], c = tw[(i + 1) % tw.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, rot = Math.atan2(dy, dx);
      var n = Math.max(1, Math.round(l / 1.5));
      for (var j = 0; j <= n; j++) { var t = j / n, px = a[0] + dx * t + nx * .45, py = a[1] + dy * t + ny * .45;
        if (j % 4 === 0) R.box(px, py, 0, .8, .9, C0, rot, Lcol, Lcol, true);   // the columns that come down to the ground
        else R.box(px - nx * .25, py - ny * .25, G, .18, .36, C0 - G, rot, Lfin, Lfin, true); }
      R.box(a[0] + dx * .5 + nx * .25, a[1] + dy * .5 + ny * .25, G - .6, l, .5, .6, rot, Lcol, Lcol);   // the beam over the open floor
    }
    R.glow(0, 0, .3, 34, 30, .49, '#ffe6c4', .22);

    /* ---- the garage beside it: six levels, pale concrete, open decks, cars on the roof ---- */
    var gH = 65 * FT;
    [[[-7.8,-31.4],[3.4,-37.3],[-12.0,-66.2],[-25.5,-59.0],[-38.3,-83.0],[-56.9,-73.1],[-28.7,-20.2]],
     [[-18.5,-78.4],[-32.0,-71.2],[-25.5,-59.0],[-12.0,-66.2]],
     [[-18.5,-78.4],[-24.8,-90.3],[-38.3,-83.0],[-32.0,-71.2]]].forEach(function (q, k) {
      var r = M(O(q));
      R.tower(r, gH, { facade: 'parking', albedo: '#d0ccc2', crown: 0, parapet: 1.1, plant: 0, kind: 'parking', roof: 'none' });
      R.parkingLot(K.offset(r, .6), { y: gH + .02, lamp: 22 });
    });
    // the low parts (15 ft) at the garage's foot and by the tower
    [[[-20.8,-82.8],[-10.8,-64.1],[-9.1,-65.0],[-19.0,-83.7]], [[1.7,-30.0],[-1.0,-35.0],[-7.8,-31.4],[-5.2,-26.4]]].forEach(function (q) {
      R.tower(M(O(q)), 15 * FT, { facade: 'podium', albedo: '#cfcbc1', crown: 0, parapet: .6, plant: .3, frontage: .7 }); });

    /* ---- palms along the walks (the picture shows a row on the street side) ---- */
    for (var p = 0; p < 6; p++) { var tt = p / 5; R.palm(-27.5 + (1.5 + 27.5) * tt + 1.2, -18 + (-34 + 18) * tt - 2.4, { h: 10 }); }
    for (p = 0; p < 5; p++) { var t2 = p / 4; R.palm(-28.5 + 26 * t2 - 2, -14 + 44 * t2 + 1, { h: 10 }); }

    var r = R.finish();
    r.masks = masks;
    if (/[?&]lmstats=(1|g)\b/.test(location.search)) console.log('LMSTATS L-bank-of-america-plaza tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
