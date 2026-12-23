/* Landmark: the Golden Nugget, downtown Las Vegas (129 Fremont Street). Not a project: no dot, no card, never selected.
   Shapes and heights: the City of Las Vegas's own open data layer "Downtown_Building_Heights" (service BuildingFootprints,
   layer 0, fields STORIES and HEIGHT in feet, last edited 2026-12-10, read 2026-12-21), every piece on the parcel of
   129 Fremont Street, traced here in local metres (x east, y north) round lng -115.1453, lat 36.1697 with the map's own
   rule (89,900 m a degree east, 111,000 m a degree north). The pool: OpenStreetMap way 206151461 (read 2026-12-21). The
   tower by First Street and Carson Avenue is the Rush Tower (the owner's release of 19 November 2009: "a new, million
   dollar landscaped entrance at First Street and Carson Street"; "2,300 rooms and suites in its four towers").
   The look (second pass, 2026-12-21): the owner's own site still refuses our reader (HTTP 403); the property's pictures on the
   Fremont Street Experience's page for it (fremontstreetexperience.com/casino-hotels/golden-nugget/, read 2026-12-21) were
   read instead: the white Fremont front with its gold bulb arch and white half-dome awnings, the cream towers with punched
   windows, a gold glass curtain-walled tower, the three-tiered round pool structure with the shark tank, red cabanas and a
   yellow water slide. Sources: models/notes-downtown.md (MODELLER-B) and models/notes-downtown-e.md (second pass). */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-golden-nugget', {
  name: 'Golden Nugget',
  lng: -115.1453, lat: 36.1697,
  clear: 85,
  rot: 0,
  note: 'Shapes and heights from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21, edited ' +
    '2026-12-10): the tallest slab behind the casino toward First Street, 250 ft (76.2 m) with roof structures to 270 ft ' +
    '(82.3 m); the towers along Casino Center Boulevard, 180 ft (54.9 m) with parts to 190 ft (57.9 m); the Rush Tower ' +
    'between First Street and Carson Avenue, 220 ft (67.1 m) with its cores to 230 ft (70.1 m); the casino along Fremont ' +
    'Street 20 to 40 ft; the garage on Casino Center 40 ft. The pool from OpenStreetMap. The look from the property\'s ' +
    'pictures on the Fremont Street Experience page (read 2026-12-21): a white front on Fremont Street washed in gold light ' +
    'with a great arch of gold bulbs carrying GOLDEN NUGGET over a white half-dome awning, smaller half-dome awnings along ' +
    'the front and round the corner; cream towers with punched windows; a gold glass curtain wall; the pool round a round ' +
    'structure of three white tiers with glass railings, the shark tank\'s window at its foot, red cabanas on top, a yellow ' +
    'water slide, orange-red loungers and palms. ASSUMED: that the gold glass tower is the Rush Tower (the newest, 2009; ' +
    'inferred, no picture names it), the height of the white front above the casino (the city gives 20 ft for the casino), ' +
    'the arch\'s and awnings\' sizes, the tiers\' sizes, the slide\'s path, the roof plant. Not drawn: the murals seen on one ' +
    'tower (which face is not known).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffd9a0', material: { stone: '#e9e3d6', glass: '#8a6a3c', coat: .55, light: '#ffd8a0', podium: '#e2d8c4' } });
    var O = function (r) { return K.orient(r, true); };
    var GOLD = '#ffcf7a';
    // a cream hotel slab with punched windows (pictures)
    var hotel = function (ring, top, o) {
      o = o || {};
      return R.tower(O(ring), top, Object.assign({ facade: 'stone', style: 0, lit: .38, albedo: '#e6d9c0', wash: 1.0, light: '#ffd49a',
        crown: 0, parapet: 1.4, plant: .5 }, o));
    };
    var cap = function (ring, base, top) {   // roof structures on a tower
      R.tower(O(ring), top, { base: base, facade: 'plain', albedo: '#d8ccb6', lit: 'blank', parapet: .8, plant: 0, crown: 0 });
    };

    /* ---- the tallest slab, behind the casino toward First Street: 250 ft, roof structures 260 and 270 ft ---- */
    var slab = [[-46.2, 88.1], [-28.6, 78.7], [-42.9, 53.0], [-49.4, 56.5], [-102.5, 84.8], [-93.5, 100.8], [-90.7, 105.9], [-88.1, 110.4], [-70.7, 101.1]];
    hotel(slab, 250 * FT);
    cap([[-56.1, 80.9], [-59.4, 74.9], [-71.1, 81.2], [-67.8, 87.1]], 250 * FT, 270 * FT);
    cap([[-59.4, 74.9], [-56.1, 80.9], [-48.0, 76.5], [-51.3, 70.6]], 250 * FT, 260 * FT);
    cap([[-67.8, 87.1], [-71.1, 81.2], [-79.4, 85.6], [-76.0, 91.5]], 250 * FT, 260 * FT);
    // its low wings either side, 55 ft
    hotel([[-49.4, 56.5], [-54.1, 47.5], [-107.3, 75.8], [-103.0, 83.5], [-102.5, 84.8]], 55 * FT, { style: 2, lit: .3, crown: 0, parapet: 1 });
    hotel([[-46.2, 88.1], [-70.7, 101.1], [-88.1, 110.4], [-84.9, 116.1], [-43.0, 93.7]], 55 * FT, { style: 2, lit: .3, crown: 0, parapet: 1 });

    /* ---- the towers along Casino Center Boulevard: 180 ft, parts to 190 ft; lower steps toward Fremont ---- */
    var cc = [[11.2, 14.6], [6.7, 17.0], [29.1, 58.1], [29.0, 58.2], [32.7, 64.9], [30.7, 65.9], [33.8, 71.8], [30.9, 73.3], [27.4, 66.9], [25.9, 67.7],
      [22.6, 61.5], [21.1, 62.3], [14.3, 65.9], [-14.8, 81.1], [-15.9, 81.7], [-7.2, 98.5], [1.6, 93.9], [4.9, 100.1], [35.6, 84.0], [37.1, 83.2],
      [34.0, 77.3], [38.7, 74.9], [42.6, 82.2], [46.9, 79.9], [72.0, 66.7], [62.2, 48.2], [51.4, 53.9], [26.9, 8.9], [25.1, 9.8], [21.2, 8.4],
      [20.4, 6.9], [17.1, 8.7], [19.0, 12.3], [12.0, 16.1]];
    hotel(cc, 180 * FT);
    hotel([[29.0, 58.2], [22.6, 61.5], [25.9, 67.7], [27.4, 66.9], [30.9, 73.3], [33.8, 71.8], [30.7, 65.9], [32.7, 64.9]], 190 * FT, { crown: 6 });
    hotel([[7.5, 105.0], [6.4, 102.9], [4.9, 100.1], [1.6, 93.9], [-7.2, 98.5], [-1.3, 109.6]], 190 * FT, { crown: 6 });
    cap([[55.5, 62.7], [52.5, 57.2], [46.2, 60.5], [44.9, 58.0], [37.4, 61.9], [41.7, 70.0]], 180 * FT, 190 * FT);
    cap([[17.1, 8.7], [16.2, 9.2], [10.1, 12.5], [11.2, 14.6], [12.0, 16.1], [19.0, 12.3]], 180 * FT, 190 * FT);
    hotel([[16.1, 103.7], [26.6, 98.2], [28.6, 97.1], [39.5, 91.4], [37.5, 87.5], [37.1, 86.8], [6.4, 102.9], [7.5, 105.0], [8.8, 107.5]], 100 * FT, { crown: 0, style: 2 });
    hotel([[37.1, 86.8], [36.8, 86.2], [35.6, 84.0], [4.9, 100.1], [6.4, 102.9]], 110 * FT, { crown: 0, style: 2 });
    hotel([[17.6, 106.6], [16.1, 103.7], [8.8, 107.5], [10.4, 110.4]], 90 * FT, { crown: 0, style: 2 });
    hotel([[17.6, 106.6], [10.4, 110.4], [14.3, 118.0], [21.6, 114.1], [19.0, 109.3]], 80 * FT, { crown: 0, style: 2 });

    /* ---- the Rush Tower, First Street to Casino Center between Carson and Bridger: 220 ft, cores 230 ft ---- */
    var rush = [[-28.4, 5.2], [-21.2, 1.4], [-21.5, 0.9], [-19.5, -0.2], [-55.7, -71.8], [-68.2, -65.3], [-77.3, -82.7], [-69.6, -86.8], [-66.3, -80.3],
      [-21.4, -104.3], [-24.7, -110.5], [-30.9, -122.1], [-79.8, -96.6], [-76.7, -91.4], [-79.7, -89.9], [-83.4, -96.2], [-89.7, -92.9], [-98.0, -88.6],
      [-97.6, -87.7], [-101.0, -85.9], [-98.2, -80.4], [-96.5, -81.3], [-93.9, -76.3], [-95.6, -75.4], [-73.1, -32.4], [-69.2, -25.0], [-59.1, -30.5],
      [-56.6, -31.9], [-35.3, 9.0]];
    hotel(rush, 220 * FT, { facade: 'glass', albedo: '#dcb46a', coat: .22, lit: .3, light: '#ffd8a0', crown: 0 });   // gold glass curtain wall (pictures; which tower: inferred)
    cap([[-62.9, -37.9], [-52.3, -43.6], [-61.8, -62.3], [-72.7, -56.6]], 220 * FT, 230 * FT);
    cap([[-89.7, -92.9], [-91.5, -95.9], [-99.7, -91.7], [-98.0, -88.6]], 220 * FT, 230 * FT);
    cap([[-25.8, -117.1], [-27.7, -116.1], [-24.7, -110.5], [-22.8, -111.5]], 220 * FT, 230 * FT);
    cap([[-21.2, 1.4], [-28.4, 5.2], [-26.9, 8.2], [-20.9, 5.0], [-19.7, 4.3]], 220 * FT, 230 * FT);
    // its base: the 40 ft skirt toward Casino Center and Bridger, the 20 ft wing on First Street
    var skirt = [[-14.1, 1.3], [-11.9, -0.1], [-52.4, -76.6], [-14.9, -96.6], [-22.8, -111.5], [-24.7, -110.5], [-21.4, -104.3], [-66.3, -80.3],
      [-69.6, -86.8], [-77.3, -82.7], [-68.2, -65.3], [-55.7, -71.8], [-19.5, -0.2], [-21.5, 0.9], [-19.7, 4.3]];
    R.tower(O(skirt), 40 * FT, { facade: 'podium', color: '#ffd9a0', albedo: '#ddd2bc', frontage: .6, parapet: 1, plant: .3, crown: 0 });
    R.tower(O([[-65.9, -103.9], [-30.9, -122.1], [-27.7, -116.1], [-25.8, -117.1], [-31.2, -127.4], [-68.3, -108.0]]), 40 * FT,
      { facade: 'podium', color: '#ffd9a0', albedo: '#ddd2bc', frontage: .6, parapet: 1, plant: .2, crown: 0 });
    R.tower(O([[-69.2, -25.0], [-73.1, -32.4], [-95.6, -75.4], [-98.2, -80.4], [-101.0, -85.9], [-97.6, -87.7], [-98.0, -88.6], [-99.7, -91.7], [-108.3, -87.2], [-74.4, -22.2]]),
      20 * FT, { facade: 'podium', color: '#ffd9a0', albedo: '#ddd2bc', frontage: .8, parapet: .8, plant: 0, crown: 0 });
    // the porte cochere on First Street (the release's "new entrance at First Street and Carson"; its form assumed)
    R.canopy(O(K.rect(-92, -52, 12, 26, Math.atan2(-75.4 + 25, -95.6 + 73.1))), 5.6, 6.6, { color: '#ffe0b0', soffit: 1.0, pool: .35 });

    /* ---- the casino along Fremont Street and its low parts (20 to 40 ft) ---- */
    var casino = [[72.0, 66.7], [42.6, 82.2], [38.7, 74.9], [34.0, 77.3], [39.5, 91.4], [28.6, 97.1], [34.1, 107.6], [14.3, 118.0], [7.5, 105.0],
      [-6.4, 112.3], [12.5, 148.3], [90.7, 106.6], [91.3, 102.8]];
    R.tower(O(casino), 20 * FT + 1.2, { facade: 'podium', color: '#ffd28a', albedo: '#e6dcc6', frontage: 1, parapet: 1.2, plant: .4, crown: 0 });
    R.tower(O([[-18.4, 118.6], [-6.4, 112.3], [-1.3, 109.6], [-7.2, 98.5], [-15.9, 81.7], [-19.1, 83.4], [-21.2, 79.0], [-22.4, 78.3], [-24.3, 74.9],
      [-26.9, 76.2], [-26.3, 77.5], [-28.6, 78.7], [-46.2, 88.1], [-43.0, 93.7], [-84.9, 116.1], [-70.9, 140.9], [-29.6, 120.0], [-26.5, 118.3], [-24.7, 121.9]]),
      40 * FT, { facade: 'podium', color: '#ffd28a', albedo: '#e2d8c2', frontage: .9, parapet: 1.2, plant: .5, crown: 0 });
    R.tower(O([[12.5, 148.3], [-6.4, 112.3], [-18.4, 118.6], [-15.9, 123.3], [-8.4, 137.7], [0.6, 154.9]]), 35 * FT,
      { facade: 'podium', color: '#ffd28a', albedo: '#e2d8c2', frontage: 1, parapet: 1.2, plant: .3, crown: 0 });
    R.tower(O([[28.6, 97.1], [26.6, 98.2], [16.1, 103.7], [17.6, 106.6], [19.0, 109.3], [21.6, 114.1], [34.1, 107.6]]), 40 * FT,
      { facade: 'podium', color: '#ffd28a', albedo: '#e2d8c2', frontage: .8, parapet: 1, plant: .3, crown: 0 });
    R.tower(O([[-43.5, 31.6], [-49.4, 20.4], [-26.9, 8.2], [-28.4, 5.2], [-35.3, 9.0], [-56.6, -31.9], [-59.1, -30.5], [-69.2, -25.0], [-74.4, -22.2], [-45.6, 32.8]]),
      35 * FT, { facade: 'podium', color: '#ffd9a0', albedo: '#ddd2bc', frontage: .5, parapet: 1, plant: .4, crown: 0 });
    R.tower(O([[62.2, 48.2], [58.3, 40.9], [51.5, 44.4], [47.0, 36.1], [42.7, 28.3], [36.6, 17.0], [28.6, 2.4], [24.6, 4.7], [26.9, 8.9], [51.4, 53.9]]),
      30 * FT, { facade: 'podium', color: '#ffd9a0', albedo: '#ddd2bc', frontage: .7, parapet: 1, plant: .3, crown: 0 });
    // the gold-lit fascia along the Fremont front (pictures), under the canopy
    R.walls(K.offset(O(casino), -.4), 20 * FT - .8, 20 * FT + .2, R.L.light(GOLD, 1.3), 20 * FT - .8);

    /* ---- the shark tank drum and the pool round it (pool: OpenStreetMap way 206151461) ---- */
    var tank = [[-24.3, 74.9], [-25.9, 71.9], [-21.4, 69.5], [-23.5, 65.7], [-20.9, 63.6], [-18.8, 61.1], [-17.1, 58.3], [-15.8, 55.3], [-15.1, 52.1],
      [-15.0, 48.8], [-15.3, 45.5], [-16.3, 42.3], [-17.7, 39.4], [-19.6, 36.7], [-21.9, 34.3], [-24.6, 32.4], [-27.5, 31.0], [-30.7, 30.0], [-33.9, 29.6],
      [-37.2, 29.7], [-40.5, 30.4], [-43.5, 31.6], [-45.6, 32.8], [-41.5, 40.7], [-54.1, 47.5], [-49.4, 56.5], [-42.9, 53.0], [-28.6, 78.7], [-26.3, 77.5], [-26.9, 76.2]];
    var deck = [[14.3, 65.9], [12.1, 61.3], [16.9, 58.2], [19.3, 58.9], [21.1, 62.3], [29.1, 58.1], [5.6, 15.0], [-3.5, 19.9], [-14.1, 1.3], [-20.9, 5.0],
      [-9.0, 28.6], [-10.8, 29.5], [-10.8, 33.0], [-7.6, 39.1], [-4.6, 41.0], [-2.5, 39.9], [-0.4, 43.8], [-3.7, 45.5], [6.5, 62.7], [2.2, 65.0], [1.4, 63.5],
      [-7.4, 66.5], [-17.2, 75.0], [-18.4, 75.1], [-21.4, 69.5], [-25.9, 71.9], [-22.4, 78.3], [-17.3, 76.5], [-14.8, 81.1]];
    R.paving(O(deck), { color: '#d9cdb6', size: .6, band: 6 });
    R.paving(O([[-45.6, 32.8], [-43.5, 31.6], [-36, 27], [-25, 24], [-12, 26], [-6, 34], [-4, 46], [-8, 60], [-15, 70], [-18.4, 75.1], [-21.4, 69.5], [-15.1, 52.1], [-24.6, 32.4]]), { color: '#d9cdb6', size: .6 });
    var pool = [[-40.8, 31.9], [-42.7, 26.9], [-36.8, 24.8], [-28.3, 23.8], [-21.3, 25.6], [-14.0, 29.8], [-9.4, 36.4], [-7.5, 44.8], [-8.0, 52.1], [-10.3, 56.9],
      [-12.8, 60.7], [-17.4, 64.1], [-19.9, 59.1], [-17.2, 55.9], [-15.7, 52.3], [-14.0, 46.4], [-15.9, 40.4], [-19.0, 36.1], [-23.5, 32.0], [-29.7, 30.5], [-35.4, 30.5]];
    R.pool(O(pool), .12, { halo: .16 });
    /* the round pool structure (pictures): a white base with columns and the shark tank's window toward the pool, three tiers
       with glass railings, red cabanas and palms on top, a yellow water slide down into the pool (sizes and path assumed) */
    var Lwh = R.L.paint('#f0ebe2', .06), Lrail = R.L.paint('#cfe2e6', .1), Lred = R.L.canvas('#c8281e', .12), Lyel = R.L.paint('#f2c21a', .08);
    R.walls(O(tank), 0, 4.4, R.facade('podium', { H: 4.4, color: '#ffe0b8', albedo: '#efe8dc' }), 0);
    R.cap(O(tank), [], 4.4, R.L.deck('#d8cfbf', .02));
    R.walls(K.offset(O(tank), -.7), 3.9, 4.7, Lwh, 3.9); R.band(K.offset(O(tank), -.7), O(tank), 3.9, 3.9, Lwh);
    R.walls(K.offset(O(tank), -.6), 4.7, 5.7, Lrail, 4.7);
    var TX = -31.5, TY = 49.5;
    R.walls([[-21.9, 34.3], [-19.6, 36.7], [-17.7, 39.4], [-16.3, 42.3], [-15.3, 45.5], [-15.0, 48.8]].map(function (q) { return [TX + (q[0] - TX) * 1.012, TY + (q[1] - TY) * 1.012]; }),
      .5, 3.9, R.L.light('#2aa6e0', .95), .5, 0, true);   // the shark tank's window on the pool
    R.cyl(TX, TY, 12.5, 4.4, 8.3, 32, R.facade('podium', { H: 3.9, color: '#ffe0b8', albedo: '#efe8dc' }));
    R.cyl(TX, TY, 13.2, 8.3, 8.9, 32, Lwh, R.L.deck('#d8cfbf', .02)); R.cyl(TX, TY, 13.0, 8.9, 9.9, 32, Lrail);
    R.cyl(TX, TY, 8.2, 8.9, 10.2, 24, Lwh, R.L.deck('#d8cfbf', .02)); R.cyl(TX, TY, 8.4, 10.2, 11.1, 24, Lrail);
    for (var ci = 0; ci < 4; ci++) { var ca = .4 + ci * 1.1; R.cabanas(TX + 5 * Math.cos(ca), TY + 5 * Math.sin(ca), ca + Math.PI / 2, 1, 10.2, { color: '#c8281e' }); }
    R.trees([[TX - 2, TY + 1], [TX + 1.5, TY - 3], [TX - 5, TY - 3]], 'palm', { h: 7, y0: 10.2 });
    for (var di = 0; di < 14; di++) { var da = -1.45 + di * .21; R.cyl(TX + 10.6 * Math.cos(da), TY + 10.6 * Math.sin(da), .95, 8.9, 9.35, 10, Lred, Lred); }
    var sl = [], th0 = 1.35;
    sl.push([TX + 8.6 * Math.cos(th0), TY + 8.6 * Math.sin(th0), 11.6]); sl.push([TX + 13.8 * Math.cos(th0 - .25), TY + 13.8 * Math.sin(th0 - .25), 10.4]);
    for (var sk = 1; sk <= 11; sk++) { var sth = th0 - .25 - sk * .27, srr = 14.6 + sk * .3; sl.push([TX + srr * Math.cos(sth), TY + srr * Math.sin(sth), 10.4 - sk * .85]); }
    for (sk = 0; sk < sl.length - 1; sk++) R.pipe(sl[sk], sl[sk + 1], .65, Lyel, { seg: 8 });
    // orange-red loungers in rows on the deck (pictures)
    var Lor = R.L.canvas('#e8602a', .05);
    for (var lr = 0; lr < 3; lr++) for (var lk = 0; lk < 9; lk++) { var lx = 2 + lr * 3.2 + lk * 1.5 * Math.cos(1.08), ly = 22 + lk * 1.5 * Math.sin(1.08) * 2.2 - lr * 1.7;
      R.box(lx, ly, .1, 2.0, .75, .4, 1.08 + Math.PI / 2, Lor, Lor); }
    R.cabanas(18, 30, 1.08 + Math.PI / 2, 4, .1, { color: '#c8281e' });
    R.trees([[-2, 24], [4, 52], [-6, 70], [16, 22], [22, 46], [-30, 20], [-46, 26], [-8, 8]], 'palm', { h: 13 });
    R.glow(-20, 46, .3, 30, 26, 0, '#7fd0ff', .12);

    /* ---- the front on Fremont Street (pictures): a white front over the casino washed in gold, the gold bulb arch with
       GOLDEN NUGGET over a white half-dome awning, smaller half-dome awnings along it and round the corner ---- */
    var PI = Math.PI, LGold = R.L.light('#ffc45c', 1.1), LBulb = R.L.light('#ffe2a0', 2.3), LWhite = R.L.paint('#f3eee4', .07), LCanv = R.L.canvas('#f6efe2', .35);
    function face(o, d, n) { return { o: o, d: d, n: n, rot: Math.atan2(d[1], d[0]) }; }
    function P(F, s, off) { return [F.o[0] + F.d[0] * s + F.n[0] * off, F.o[1] + F.d[1] * s + F.n[1] * off]; }
    function awning(F, s, y, r, ribs) {   // a white half dome against the wall, its ribs lit gold
      var c = P(F, s, .3);
      R.surface(function (a, b) { var ph = PI * a, th = PI / 2 * b; return [c[0] + r * Math.cos(th) * (Math.cos(ph) * F.d[0] + Math.sin(ph) * F.n[0]),
        c[1] + r * Math.cos(th) * (Math.cos(ph) * F.d[1] + Math.sin(ph) * F.n[1]), y + r * Math.sin(th)]; }, 10, 5, LCanv, { from: [c[0], c[1], y + .2] });
      for (var k = 0; k <= ribs; k++) { var ph = PI * k / ribs, prev = null;
        for (var j = 0; j <= 4; j++) { var th = PI / 2 * j / 4, q = [c[0] + (r + .05) * Math.cos(th) * (Math.cos(ph) * F.d[0] + Math.sin(ph) * F.n[0]),
          c[1] + (r + .05) * Math.cos(th) * (Math.cos(ph) * F.d[1] + Math.sin(ph) * F.n[1]), y + (r + .05) * Math.sin(th)]; if (prev) R.member(prev, q, .12, .12, LBulb); prev = q; } }
      var p0 = P(F, s - r, .35), p1 = P(F, s + r, .35); R.member([p0[0], p0[1], y], [p1[0], p1[1], y], .25, .25, LBulb);
    }
    function arcQuads(F, sc, yc, r0, r1, a0, a1, n, L, off) {
      for (var k = 0; k < n; k++) { var b0 = a0 + (a1 - a0) * k / n, b1 = a0 + (a1 - a0) * (k + 1) / n;
        var q = function (rr, bb) { return [P(F, sc + rr * Math.cos(bb), off), yc + rr * Math.sin(bb)]; };
        R.facePoly([q(r0, b0), q(r1, b0), q(r1, b1), q(r0, b1)], L, { toward: [F.n[0], F.n[1], 0] }); }
    }
    var FR = face([90.7, 106.6], [-.8826, .4707], [.4707, .8826]), FC = face([72.0, 66.7], [.472, .883], [.883, -.472]);
    var YW = 10.2;   // the white front's top (assumed)
    [[FR, 2, 86], [FC, 1, 40]].forEach(function (e) { var F = e[0], a = P(F, e[1], .3), b = P(F, e[2], .3);
      R.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 20 * FT, e[2] - e[1], .6, YW - 20 * FT, F.rot, LWhite, LWhite);
      var a2 = P(F, e[1], .65), b2 = P(F, e[2], .65); R.member([a2[0], a2[1], YW + .1], [b2[0], b2[1], YW + .1], .22, .22, LGold);
      R.member([a2[0], a2[1], 20 * FT + .1], [b2[0], b2[1], 20 * FT + .1], .18, .18, LGold); });
    var SA = 22, YA = 8.2;
    // the stepped white frame and its piers, the gold bulb arch with the name, an inner gold band, the door's awning
    arcQuads(FR, SA, YA, 9.0, 10.6, 0, PI, 18, LWhite, .9);
    arcQuads(FR, SA, YA, 6.2, 9.0, 0, PI, 18, LGold, .75);
    arcQuads(FR, SA, YA, 4.6, 6.2, 0, PI, 14, LWhite, .9);
    arcQuads(FR, SA, YA, 3.6, 4.6, 0, PI, 12, LGold, .75);
    [[-10.6, -6.2], [6.2, 10.6]].forEach(function (pr) { var a = P(FR, SA + (pr[0] + pr[1]) / 2, .75); R.box(a[0], a[1], 0, pr[1] - pr[0], 1.0, YA, FR.rot, LWhite, LWhite);
      var g = P(FR, SA + (pr[0] + pr[1]) / 2, 1.27); R.box(g[0], g[1], 3.4, (pr[1] - pr[0]) * .6, .05, YA - 3.4, FR.rot, LGold, LGold); });
    [9.8, 6.25].forEach(function (rr) { var prev = null; for (var k = 0; k <= 20; k++) { var bb = PI * k / 20, q = P(FR, SA + rr * Math.cos(bb), 1.0); var qq = [q[0], q[1], YA + rr * Math.sin(bb)]; if (prev) R.member(prev, qq, .16, .16, LBulb); prev = qq; } });
    var NM = 'GOLDEN NUGGET';
    for (var li = 0; li < NM.length; li++) { if (NM[li] === ' ') continue; var la = (163 - li * 146 / (NM.length - 1)) * PI / 180, lt = la * 180 / PI - 90, lh = 1.9;
      var lp = P(FR, SA + 7.6 * Math.cos(la), .8), lyc = YA + 7.6 * Math.sin(la), ext = Math.abs(Math.sin(lt * PI / 180)) > .5 ? lh * .72 : lh;
      R.letters3D(lp[0], lp[1], lyc - ext / 2, lh, FR.rot, { name: NM[li], style: 'lit', color: '#fff0c8', k: 2.4, font: '700', depth: .25, out: .12, turn: lt }); }
    var dr = P(FR, SA, .35); R.box(dr[0], dr[1], 0, 6, .2, 3.3, FR.rot, R.L.light('#ffcf8a', 1.0));
    awning(FR, SA, 3.4, 3.5, 8);
    [44, 54, 64, 74, 83].forEach(function (s) { awning(FR, s, 4.0, 2.1, 6); });
    [8, 18, 28].forEach(function (s) { awning(FC, s, 4.0, 2.1, 6); });
    R.glow(P(FR, SA, 6)[0], P(FR, SA, 6)[1], .3, 14, 8, FR.rot, '#ffc870', .35);
    R.glow(P(FC, 20, 5)[0], P(FC, 20, 5)[1], .3, 22, 6, FC.rot, '#ffc870', .25);

    /* ---- the garage on Casino Center Boulevard, 40 ft (OpenStreetMap names it the Golden Nugget's self parking) ---- */
    var gar = [[18.0, -18.6], [16.6, -21.2], [21.6, -23.9], [-17.0, -95.5], [-52.4, -76.6], [-11.8, 0.2], [-12.6, -2.3]];
    R.tower(O(gar), 40 * FT, { facade: 'parking', color: '#ffe4c0', roof: 'none' });
    R.cap(K.offset(O(gar), .4), [], 40 * FT + .05, R.L.decktop(K.mainDir(O(gar))));
    R.walls(K.offset(O(gar), .3), 40 * FT, 40 * FT + 1.1, R.L.concrete(.05, '#d8d0c0'), 40 * FT);

    // gold light washing the street fronts
    R.glow(40, 112, .3, 60, 14, -.49, '#ffc070', .16);
    R.glow(-84, -50, .3, 16, 46, 1.09, '#ffc890', .1);
    var r = R.finish();
    if (/[?&]lmstats=(1|e)\b/.test(location.search)) { var bad = 0; r.group.traverse(function (o) { var Q = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (Q) for (var j = 0; j < Q.array.length; j++) if (!isFinite(Q.array[j])) bad++; });
      console.log('LMSTATS L-golden-nugget tris ' + r.stats.tris + ' calls ' + r.stats.calls + ' nan ' + bad); }
    return r;
  }
});
})();
