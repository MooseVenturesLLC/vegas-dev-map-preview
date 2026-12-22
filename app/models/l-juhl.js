/* Landmark: Juhl, 353 East Bonneville Avenue (connected loft and condominium buildings on one block, opened 2009).
   Not a project: no dot, no card, never selected. Sources and every figure: models/notes-downtown-g.md, section Juhl.
   Shapes and heights: the City of Las Vegas open data layer "Downtown_Building_Heights" (service BuildingFootprints, layer 0,
   the pieces on parcel 13934312000, read 2026-12-21), traced in local metres (x east, y north) round lng -115.14650,
   lat 36.16360 with the map's own rule (89,900 m a degree east, 111,000 m a degree north). The place: OpenStreetMap way
   130585532 ("Juhl", 353 East Bonneville Avenue). The look: a published picture (Wikimedia Commons, "Juhl in Las Vegas
   (2020)"): a 15-storey tower of exposed concrete frame and glass with green glass balcony rails and a glass top floor,
   beside lower loft blocks of grey concrete and glass with blue balcony panels. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-juhl', {
  name: 'Juhl',
  lng: -115.14650, lat: 36.16360,
  clear: 22,
  rot: 0,
  note: 'Shapes and heights from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21, parcel ' +
    '13934312000): the tower 165 ft with roof structures to 170 ft; a 10-storey block (100 ft) on the north; an 8-storey block ' +
    '(80 ft) round the block; a 6-storey wing (65 ft) on the south-west; a 5-storey part (55 ft) in the middle; small cores of ' +
    '90 to 110 ft. Wikipedia (Juhl (Las Vegas), read 2026-12-21): six connected residential buildings, the tallest 15 storeys, ' +
    'a pool, a 10th-floor lounge, about 20,000 sq ft of shops at the base (the Promenade at Juhl, 2016). Look from one ' +
    'published picture (Wikimedia Commons, 2020). ASSUMED: the pool and deck on the 55 ft roof in the middle; floor bands ' +
    'every 3.3 m; where the balconies stand (columns on the long faces); the colours of faces the picture does not show; no ' +
    'name sign (none seen in the picture).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b9b2a6', glass: '#62757e', coat: .45, light: '#ffeeda', podium: '#b3ada2' } });
    var O = function (r) { return K.orient(r, true); }, PI = Math.PI, masks = [];
    var AX = [Math.cos(-28.2 * PI / 180), Math.sin(-28.2 * PI / 180)];
    var CONC = '#b9b2a6', Lconc = R.L.concrete(.02, '#bdb6aa'), Lconc2 = R.L.concrete(.02, '#a9a296');
    var Lblue = R.L.paint('#3e5f9a', .03), Lgreen = R.facade('glass', { H: 3, lit: 'blank', albedo: '#5f9a7a', coat: .4 });
    var Lgl = function (H, lit) { return R.facade('glass', { H: H, lit: lit, albedo: '#56707c', coat: .5, light: '#ffeeda' }); };

    // floor bands: the concrete slab edges standing a little proud of the wall
    function bands(ring, y0, y1, step) { var out = K.offset(ring, -.3);
      for (var y = y0 + step; y < y1 - .5; y += step) { R.walls(out, y - .32, y, Lconc, y - .32); R.band(out, ring, y, y, Lconc); } }
    // balconies along an edge: a column of slabs with rails in a colour
    function balconies(a, c, f, y0, y1, w, Lr, step) {
      var dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, rot = Math.atan2(dy, dx);
      var bx = a[0] + dx * f + nx * .8, by = a[1] + dy * f + ny * .8;
      for (var y = y0; y < y1 - 1; y += step) { R.box(bx, by, y, w, 1.6, .25, rot, Lconc, Lconc); R.box(bx + nx * .76, by + ny * .76, y + .25, w, .08, 1.05, rot, Lr, Lr, true); }
    }
    // the concrete frame: piers along every face, the bays between them glass
    function piers(ring, H, sp) { var n = ring.length; for (var i = 0; i < n; i++) { var a = ring[i], c = ring[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), m = Math.max(1, Math.round(l / sp)), rot = Math.atan2(dy, dx), nx = dy / l, ny = -dx / l;
      for (var j = 0; j < m; j++) { var t = j / m; R.box(a[0] + dx * t + nx * .35, a[1] + dy * t + ny * .35, 0, .9, .7, H + .9, rot, Lconc2, Lconc2, true); } } }
    function eachLong(ring, fn) { var n = ring.length; for (var i = 0; i < n; i++) { var a = ring[i], c = ring[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l > 12) fn(a, c, l); } }

    /* ---- the 8-storey block round the block (80 ft) and the 6-storey wing (65 ft): lofts, shops at the base ---- */
    var b8 = O([[-34.0,3.1],[18.7,-25.0],[38.3,11.8],[51.1,5.0],[24.2,-45.5],[13.0,-39.7],[11.9,-32.4],[9.0,-37.8],[-35.3,-14.1],[-41.2,-25.2],[-60.7,-14.8],[-27.8,47.1],[-14.4,39.9]]);
    var w6 = O([[-59.5,-41.9],[-55.6,-34.6],[-59.7,-32.4],[-63.6,-39.7],[-71.7,-35.4],[-60.7,-14.8],[-41.2,-25.2],[-52.2,-45.8]]);
    var b10 = O([[-16.1,69.0],[29.0,45.0],[21.1,30.0],[26.8,27.0],[23.1,19.9],[-14.4,39.9],[-27.8,47.1]]);
    var mid = O([[23.1,19.9],[38.3,11.8],[18.7,-25.0],[-34.0,3.1],[-14.4,39.9]]);
    var tw = O([[29.0,45.0],[51.4,33.0],[62.7,27.0],[53.1,8.9],[51.1,5.0],[39.5,11.2],[23.1,19.9],[26.8,27.0],[21.1,30.0],[23.2,34.0]]);
    [[b8, 80], [w6, 65], [b10, 100]].forEach(function (q) {
      var H = q[1] * FT;
      R.tower(q[0], H, { facade: 'glass', albedo: '#62757e', coat: .45, lit: .36, crown: 0, parapet: .9, plant: .5, frontage: .6, light: '#ffeeda' });
      bands(q[0], 0, H, 3.3); piers(q[0], H, 7.2); masks.push(K.offset(q[0], -1.2));
      eachLong(q[0], function (a, c, l) { var along = Math.abs(((c[1] - a[1]) * AX[0] - (c[0] - a[0]) * AX[1]) / l);
        [.3, .7].forEach(function (f) { if (l > 30 || f === .3) balconies(a, c, l > 30 ? f : .5, 6.9, H, 3.6, Lblue, 3.3); }); });
    });
    // the small cores that rise past the roofs (90 and 110 ft)
    [[[-31.6,-1.6],[-28.3,-3.5],[-32.4,-10.9],[-35.7,-9.1], 90], [[-11.7,51.8],[-8.3,50.1],[-12.2,42.1],[-15.6,43.8], 110],
     [[13.0,-39.7],[11.7,-42.3],[7.8,-40.2],[9.0,-37.8],[11.9,-32.4],[15.9,-34.4], 90]].forEach(function (q) {
      var H = q.pop() * FT; R.tower(O(q), H, { facade: 'plain', albedo: '#a8a194', lit: 'blank', crown: 0, parapet: .6, plant: 0 }); });

    /* ---- the 5-storey middle (55 ft): its roof is the pool deck (place assumed) ---- */
    var MH = 55 * FT;
    R.tower(mid, MH, { facade: 'glass', albedo: '#62757e', coat: .45, lit: .3, crown: 0, parapet: 1.1, plant: 0, roof: 'none' });
    masks.push(K.offset(mid, -1.2));
    R.cap(K.offset(mid, .45), [], MH, R.L.roof(.4));
    var deck = O([[-22,6],[14,-13.3],[28,13],[-8,32]]);
    R.paving(deck, { color: '#cfc6b4', size: .7, y: MH + .02, kerb: false });
    R.pool(O([[-10,7],[12,-4.8],[16.2,3],[-5.8,14.8]]), MH + .05, { halo: .13 });
    R.loungers(O([[-14,9],[13,-5.5],[19,5.5],[-8,20]]), MH + .05, { spacing: 2.4 });
    [[-15,20],[0,27],[18,16],[-18,2],[4,-12]].forEach(function (p) { R.palm(p[0], p[1], { h: 7, y0: MH }); });
    R.glow(3, 5, MH + .3, 22, 16, -28.2 * PI / 180, '#ffd9b0', .12);

    /* ---- the tower: concrete frame and glass, 15 storeys (165 ft), a glass top floor, green glass balcony rails ---- */
    var TH = 165 * FT;
    R.tower(tw, TH - 4.2, { facade: 'glass', albedo: '#56707c', coat: .5, lit: .4, crown: 0, parapet: 0, plant: 0, roof: 'none', light: '#ffeeda', frontage: .5 });
    masks.push(K.offset(tw, -1.2));
    bands(tw, 0, TH - 4.2, 3.3); piers(tw, TH - 4.2, 8);
        // the glass top floor set in a little, with its roof slab overhanging
    var tin = K.offset(tw, 1.2);
    R.walls(tin, TH - 4.2, TH - .5, Lgl(4, .6), TH - 4.2);
    R.cap(K.offset(tw, -.6), [], TH - .5, R.L.roof(.3)); R.walls(K.offset(tw, -.6), TH - .9, TH - .3, Lconc, TH - .9);
    R.cap(tw, [], TH - 4.2, R.L.deck('#b8ae9c', .02));
    // roof structures to 170 ft (the city's four small pieces)
    [[[42.5,27.4],[45.9,25.6],[42.9,19.6],[39.4,21.4]], [[25.2,31.6],[34.5,26.8],[33.4,24.7],[24.1,29.5]], [[33.0,34.3],[40.6,30.3],[38.6,26.4],[31.0,30.4]], [[50.2,23.6],[53.6,21.6],[50.9,16.8],[47.5,18.8]]].forEach(function (q) {
      R.tower(O(q), 170 * FT, { base: TH - .3, facade: 'plain', albedo: '#a8a194', lit: 'blank', crown: 0, parapet: .4, plant: 0 }); });
    // green glass balconies wrapping the corners (the 2020 picture), every floor from the 4th
    eachLong(tw, function (a, c, l) { [.15, .85].forEach(function (f) { balconies(a, c, f, 10, TH - 4.2, 4.2, Lgreen, 3.3); }); });

    /* ---- the street: the shops' light on the walks ---- */
    R.glow(-12, -24, .3, 28, 5, -28.2 * PI / 180, '#ffd2a0', .2);

    var r = R.finish();
    r.masks = masks;
    if (/[?&]lmstats=(1|g)\b/.test(location.search)) console.log('LMSTATS L-juhl tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
