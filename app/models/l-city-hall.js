/* Landmark: Las Vegas City Hall, 495 South Main Street. Not a project: no dot, no card, never selected.
   Shapes and heights: the City of Las Vegas's own open data layer "Downtown_Building_Heights" (service BuildingFootprints,
   layer 0, STORIES and HEIGHT in feet, last edited 2026-12-10, read 2026-12-21), the pieces on parcel 13934201022 at
   495 S Main St, traced in local metres (x east, y north) round lng -115.1486, lat 36.1675 with the map's own rule
   (89,900 m a degree east, 111,000 m a degree north). The look: the city's own pictures of City Hall on its City Hall page
   (lasvegasnevada.gov, Hero-CityHall.jpg and GovernmentHero.jpg, read 2026-12-21): two blue-green glass wings, the lower one
   wrapped in slim vertical fins that rise past its roof, the taller one with a faceted glass face whose top edge climbs to a
   high corner, and a row of white "solar trees" (steel stems with panel tops) along the plaza in front.
   Sources and every figure: models/notes-downtown.md, section MODELLER-B. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-city-hall', {
  name: 'Las Vegas City Hall',
  lng: -115.1486, lat: 36.1675,
  clear: 40,
  rot: 0,
  note: 'Shapes and heights from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21, edited ' +
    '2026-12-10): the finned wing 12 storeys, 120 ft (36.6 m); the faceted wing 14 storeys, 140 ft (42.7 m); a link of 8 ' +
    'storeys (80 ft) between them; low parts of 40 to 53 ft; a rounded block to the north stepping from 30 to 65 ft round an ' +
    '80 ft core. The look from the city\'s own pictures on its City Hall page: blue-green glass, fins on the lower wing, the ' +
    'faceted face of the taller wing, solar trees along the plaza. Plaza 7,250 sq ft (the city\'s page). Assumed: the low ' +
    'end of the faceted wing\'s sloping top (30 m; the city gives only its 140 ft), the fin spacing, the number of solar ' +
    'trees, the look of the rounded block to the north (no picture of it was opened).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#e8f2ff', material: { stone: '#d8dcdc', glass: '#3f7f8c', coat: .6, light: '#fff0dc', podium: '#c8ccc8' } });
    var O = function (r) { return K.orient(r, true); }, PI = Math.PI;
    var GL = function (H, lit) { return R.facade('glass', { H: H, lit: lit == null ? .55 : lit, light: '#fff0dc', albedo: '#4f9aa8', coat: .62 }); };
    var WHITE = R.L.paint('#e9ecee', .03), STEEL = R.L.paint('#cfd4d8', .02);

    /* ---- the finned wing: 12 storeys, 120 ft; slim vertical fins on every face, rising about 2 m past the roof ---- */
    var wA = O([[12.0, -40.5], [-47.6, -40.2], [-44.6, -34.5], [-43.4, -34.3], [-41.9, -31.4], [-42.5, -30.5], [-33.7, -13.3], [12.1, -13.3], [-4.8, -28.2]]);
    var hA = 120 * FT;
    R.tower(wA, hA, { facade: 'glass', lit: .55, light: '#fff0dc', albedo: '#4f9aa8', coat: .62, crown: 0, parapet: .6, plant: .4, storey: 4, kind: 'office' });
    for (var i = 0; i < wA.length; i++) {
      var a = wA[i], c = wA[(i + 1) % wA.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 6) continue;
      var nx = dy / l, ny = -dx / l, n = Math.round(l / 2.4);
      for (var j = 1; j < n; j++) { var t = j / n, px = a[0] + dx * t + nx * .45, py = a[1] + dy * t + ny * .45;
        R.member([px, py, 1.2], [px, py, hA + 2.2], .14, .85, j % 2 ? WHITE : STEEL, true); }
    }

    /* ---- the faceted wing: 14 storeys, 140 ft at its high corner; the top edge climbs toward the south-east ---- */
    var wB = O([[20.9, -12.9], [53.0, -35.7], [40.0, -60.8], [-4.8, -28.2], [16.1, -9.5]]);
    var hB = 140 * FT, lo = 30, P0 = [-4.8, -28.2], P1 = [40.0, -60.8], dl = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]);
    var topB = function (x, y) { var t = ((x - P0[0]) * (P1[0] - P0[0]) + (y - P0[1]) * (P1[1] - P0[1])) / (dl * dl); return lo + (hB - lo) * Math.max(0, Math.min(1, t)); };
    R.prism(wB, 0, topB, GL(hB + 2, .5), { parapet: .8 });
    // the facets: a diagonal grid of slim mullions over the south-west and south-east faces (the city's pictures)
    [[[-4.8, -28.2], [40.0, -60.8]], [[40.0, -60.8], [53.0, -35.7]]].forEach(function (e) {
      var A = e[0], B = e[1], ex = B[0] - A[0], ey = B[1] - A[1], el = Math.hypot(ex, ey), nx2 = ey / el, ny2 = -ex / el, step = 7.5;
      var at = function (t, h) { return [A[0] + ex * t + nx2 * .5, A[1] + ey * t + ny2 * .5, h]; };
      for (var s = -6; s < Math.ceil(el / step) + 6; s++) {
        [1, -1].forEach(function (sg) {
          // a line rising at 1:1.6 across the face, clipped to the wall (0..el along, 0..top up)
          var u0 = s * step, h0 = 0, u1 = u0 + sg * 60, h1 = 96, pts = [];
          for (var k = 0; k <= 24; k++) { var u = u0 + (u1 - u0) * k / 24, h = h0 + (h1 - h0) * k / 24; if (u < 0 || u > el) continue;
            var tp = topB(A[0] + ex * u / el, A[1] + ey * u / el) + .6; if (h > tp) continue; pts.push(at(u / el, h)); }
          if (pts.length > 1) R.member(pts[0], pts[pts.length - 1], .12, .3, STEEL, false);
        });
      }
    });

    /* ---- the link between the wings (8 storeys, 80 ft) and the low parts (40 to 53 ft) ---- */
    R.tower(O([[20.9, -5.0], [20.9, -12.9], [16.1, -9.5], [12.1, -13.3], [-15.1, -13.3], [-15.1, -5.5]]), 80 * FT,
      { facade: 'glass', lit: .5, light: '#fff0dc', albedo: '#4f9aa8', coat: .6, crown: 0, parapet: .6, plant: .6, storey: 4, kind: 'office' });
    R.tower(O([[53.0, -35.7], [24.7, -15.6], [24.7, -6.4], [22.8, -6.4], [25.7, -2.3], [28.0, 4.2], [24.9, 12.3], [19.2, 22.3], [21.8, 24.1], [24.6, 19.2], [42.9, 9.6], [41.4, 6.9], [67.9, -7.0]]),
      40 * FT, { facade: 'glass', lit: .5, light: '#fff0dc', albedo: '#5a98a2', coat: .5, crown: 0, parapet: .8, plant: .6, storey: 4, kind: 'office' });
    R.tower(O([[24.7, -15.6], [20.9, -12.9], [20.9, -6.5], [22.0, -6.4], [24.7, -6.4]]), 53 * FT,
      { facade: 'plain', albedo: '#cfd2d2', lit: 'blank', crown: 0, parapet: .6, plant: 0 });
    R.tower(O([[-15.1, -6.8], [-15.1, -13.3], [-30.4, -13.3], [-24.9, -3.3], [-21.9, -6.0], [-18.9, -7.4]]), 40 * FT,
      { facade: 'glass', lit: .5, light: '#fff0dc', albedo: '#5a98a2', coat: .5, crown: 0, parapet: .6, plant: .4, storey: 4, kind: 'office' });

    /* ---- the rounded block to the north: steps of 30 to 65 ft round an 80 ft core (shape and heights: city data; look assumed) ---- */
    var rnd = O([[20.9, -4.8], [-17.8, -5.9], [-23.5, -2.6], [-18.7, 10.0], [-6.6, 25.9], [10.8, 26.5], [13.9, 24.4], [22.1, 6.5], [23.1, 0.2]]);
    R.tower(rnd, 45 * FT, { facade: 'glass', lit: .45, light: '#fff0dc', albedo: '#5a98a2', coat: .55, crown: 0, parapet: .8, plant: .2, storey: 4, kind: 'office' });
    [[50 * FT, 1.2], [55 * FT, 2.6], [65 * FT, 4.2]].forEach(function (st) {
      var rr = K.offset(rnd, st[1]); R.walls(rr, 45 * FT, st[0], R.L.concrete(.05, '#d6d8d6'), 45 * FT); R.band(rr, K.offset(rr, .6), st[0], st[0], WHITE);
      R.walls(K.offset(rr, .6).slice().reverse(), 45 * FT, st[0], R.L.concrete(.05, '#c8cac8'), 45 * FT); });
    R.tower(O([[10.7, 16.6], [15.1, 4.4], [12.9, 0.4], [6.2, -1.0], [-12.3, 3.3], [-13.1, 7.8], [-5.9, 19.3], [7.6, 20.0]]), 80 * FT,
      { base: 45 * FT, facade: 'glass', lit: .5, light: '#fff0dc', albedo: '#4f9aa8', coat: .6, crown: 0, parapet: .6, plant: .5, storey: 4, kind: 'office' });

    /* ---- the plaza in front of the finned wing (7,250 sq ft, the city's page) and the solar trees along it ---- */
    var plaza = O([[-52, -41], [14, -41.2], [30, -52], [30, -56], [-52, -56]]);
    R.paving(plaza, { color: '#d6d0c4', size: .6, band: 6 });
    var tree = function (x, y, h, w, rot) {
      R.member([x, y, 0], [x, y, h - 1.2], .34, .34, WHITE, false);
      [-1, 0, 1].forEach(function (k) { var ax = x + Math.cos(rot) * k * w * .35, ay = y + Math.sin(rot) * k * w * .35;
        R.member([x, y, h * .55], [ax, ay, h - .15], .16, .16, WHITE, false); });
      R.box(x, y, h - .1, w, 2.4, .18, rot, R.L.solar(), R.L.solar());
    };
    for (var q = 0; q < 10; q++) tree(-47 + q * 5.6, -47.5, 6.4, 4.6, 0);
    tree(4, -49.5, 10.5, 5.4, -.6); tree(10, -53.5, 11, 5.4, -.6); tree(16, -57.5, 11.5, 5.4, -.6);
    R.glow(-20, -48, .3, 40, 8, 0, '#fff0dc', .12);
    R.trees([[24, -50, 6], [30, -46, 6], [36, -52, 6]].map(function (p) { return { x: p[0], y: p[1], h: p[2] }; }), 'tree', { h: 6 });
    // the entrance: a glass lobby at the foot of the junction, lit
    R.box(-6, -40.7, .2, 14, .05, 5.2, 0, R.L.light('#fff0dc', .6));

    var r = R.finish();
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-city-hall tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
