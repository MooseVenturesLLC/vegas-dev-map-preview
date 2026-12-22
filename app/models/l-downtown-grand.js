/* Landmark: the Downtown Grand Hotel & Casino, 206 North 3rd Street, downtown Las Vegas. Not a project: no dot, no card, never
   selected. Placed by modules/landmarks.js.
   Drawn in the downtown street grid: u along Fremont Street (27.6 degrees south of east), v at right angles (north-north-east);
   rot turns the grid onto the map. Outlines and heights: the City of Las Vegas open data layer Downtown_Building_Heights (read
   2026-12-21) and OpenStreetMap (ways 206128520, 1458714565 to 567, 1417152226, 207630739, 207630734; read 2026-12-21), traced in
   that grid round lng -115.14165, lat 36.17210. The look: the owner's own site downtowngrand.com and its pictures (read
   2026-12-21). Sources and what is assumed: models/notes-downtown-e.md. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-downtown-grand', {
  name: 'Downtown Grand',
  archetype: 'landmark: two hotel towers, a boutique tower and a casino with a rooftop pool deck',
  lng: -115.14165, lat: 36.17210,
  clear: 20,                           // the middle only (over 3rd Street); the masks follow every piece's outline
  rot: -27.6,
  note: 'Outlines and heights from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21): the tower ' +
    'west of 3rd Street 225 ft (68.6 m) with its west part to 245 ft (74.7 m); the tower on the casino block along 3rd Street ' +
    '150 ft (45.7 m) with its core to 170 ft (51.8 m); the casino block 30 to 50 ft. The Gallery Tower along 4th Street from ' +
    'OpenStreetMap (8 levels; times 3.66 m, our conversion: 29.3 m) and the owner\'s page (its penthouse on the 8th floor). The ' +
    'bridge over 3rd Street from OpenStreetMap. The look from the owner\'s site and pictures (read 2026-12-21): two pale towers ' +
    'with big lit billboards on their south faces (the taller one headed DOWNTOWN GRAND), a lower brick casino with a domed ' +
    'corner at 3rd and Ogden carrying a tall blue GRAND sign, festoon lights over 3rd Street, the Gallery Tower white and grey ' +
    'with a glass bay and blue light along every floor and its roof edge, a tall black DOWNTOWN GRAND pylon on Ogden, and the ' +
    'Citrus Grand Pool Deck (the owner: more than 35,000 square feet) with a pool, artificial turf, teal seating, white cabanas ' +
    'and yellow umbrellas. ASSUMED: the billboards\' content (moving video here), the deck\'s layout and exact place on the ' +
    'casino roof, the bridge height, the dome\'s size, the pylon\'s place, the faces no picture shows.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#e7e2d8', glass: '#3e4c5c', coat: .35, light: '#ffe8cc', podium: '#8c5f48' } });
    var PI = Math.PI, O = function (r) { return K.orient(r, true); }, masks = [];
    var Lblue = R.L.light('#3a7bff', 2.0), Lwhite = R.L.light('#f2f6ff', 1.6), Ldark = R.L.paint('#1c1d21', .02), Lcream = R.L.paint('#e9e3d6', .04);
    var Lbulb = R.L.light('#ffdca8', 2.2);
    function add(ring) { masks.push(K.offset(O(ring), 1)); return O(ring); }

    /* ---- the tower west of 3rd Street: 225 ft, its west part 245 ft ---- */
    var WT = [[-41.7, -3.6], [-20.8, -3.7], [-20.5, 42.0], [-41.4, 42.2]];
    R.tower(add(WT), 225 * FT, { facade: 'stone', style: 1, lit: .4, albedo: '#e4ddd0', wash: .8, crown: 0, parapet: 1.2, plant: .4 });
    R.tower(O([[-41.7, -3.6], [-31.1, -3.6], [-31.0, 42.1], [-41.4, 42.2]]), 245 * FT, { base: 225 * FT, facade: 'plain', albedo: '#cfc8bc', lit: 'blank', parapet: .8, plant: .3, crown: 0 });
    R.tower(add([[-44.8, -3.5], [-41.6, -3.5], [-41.6, 10.2], [-44.7, 10.2]]), 20 * FT, { facade: 'podium', albedo: '#cfc6b6', frontage: .3, parapet: .8, plant: 0, crown: 0 });
    R.tower(add([[-44.6, 26.8], [-41.5, 26.8], [-41.4, 42.2], [-44.6, 42.2]]), 20 * FT, { facade: 'podium', albedo: '#cfc6b6', frontage: .3, parapet: .8, plant: 0, crown: 0 });
    // the billboard on its south face (picture): a video screen in a dark frame, DOWNTOWN GRAND across its head
    function billboard(u0, u1, vf, y0, y1, name) {
      var w = u1 - u0, cu = (u0 + u1) / 2;
      R.box(cu, vf - .35, y0 - .6, w + 1.2, .7, y1 - y0 + 1.2, 0, Ldark, Ldark);
      R.box(cu, vf - .75, y0, w, .1, y1 - y0, 0, R.L.led(0, '#fff0e0', 1.0), Ldark);
      if (name) { R.box(cu, vf - .82, y1 - 9.0, w - .6, .05, 8.6, 0, R.L.light('#0c1630', .6), Ldark);
        R.sign(cu, vf - .9, y1 - 2.4, w - 5, 1.6, 0, { name: name[0], style: 'letters', color: '#ffffff', k: 1.8 });
        R.sign(cu, vf - .9, y1 - 8.2, w - 2.2, 5.4, 0, { name: name[1], style: 'letters', color: '#ffffff', k: 2.0 }); }
      R.glow(cu, vf - 8, .3, w * .8, 10, 0, '#ffe8d0', .1);
    }
    billboard(-40.4, -22.2, -3.7, 17, 62, ['DOWNTOWN', 'GRAND']);

    /* ---- the tower on the casino block, along 3rd Street from Stewart: 150 ft, its core 170 ft ---- */
    var ET = [[7.2, -15.5], [26.8, -15.5], [25.0, 39.2], [7.2, 39.4]];
    R.tower(add(ET), 150 * FT, { facade: 'stone', style: 1, lit: .42, albedo: '#e8e3d9', wash: .8, crown: 0, parapet: 1.2, plant: .4 });
    R.tower(O([[13.2, 4.8], [26.1, 4.8], [25.6, 20.1], [13.2, 20.1]]), 170 * FT, { base: 150 * FT, facade: 'plain', albedo: '#cec7bb', lit: 'blank', parapet: .8, plant: .2, crown: 0 });
    billboard(8.6, 25.4, -15.5, 16, 42, null);

    /* ---- the casino block: brick fronts on 3rd Street and Ogden, 40 ft along the streets, the deck on its roof ---- */
    var CB = [[7.2, -79.6], [60.5, -79.6], [60.8, -42.7], [50.2, -42.7], [50.3, -36.2], [50.6, -22.9], [51.2, -11.5], [51.3, 29.2], [43.9, 29.2], [43.9, 23.9],
      [34.8, 23.9], [34.8, 40.4], [25.0, 40.4], [26.6, -11.6], [26.8, -15.5], [7.3, -15.4]];
    var HB = 40 * FT;
    R.tower(add(CB), HB, { facade: 'podium', color: '#ffd8a8', albedo: '#8f6048', frontage: .75, parapet: 1.2, plant: .25, crown: 0,
      clear: [[44, -58, 22], [38, -24, 14], [38, 2, 13]] });
    R.tower(O([[25.0, 22.4], [33.8, 22.5], [33.9, 38.6], [25.0, 38.9]]), 50 * FT, { base: HB, facade: 'podium', albedo: '#8a5c46', frontage: 0, parapet: .9, plant: .5, crown: 0 });
    // brick piers, a cornice and arched heads along 3rd Street (picture), and a row of lamps on the cornice
    R.member([7.0, -79.8, HB - .9], [7.0, -15.6, HB - .9], .9, .9, R.L.paint('#d8ccb6', .05));
    for (var pv = -76; pv <= -18; pv += 4.6) R.box(6.85, pv, 0, .7, .9, HB - 1, PI / 2, R.L.brick('#8a5a44'), R.L.brick('#8a5a44'));
    R.member([6.6, -79.8, HB - 1.5], [6.6, -15.6, HB - 1.5], .15, .15, Lbulb);
    // the domed corner at 3rd and Ogden with the tall blue GRAND sign (picture)
    var DX = 11.2, DY = -75.2, DR = 5.4;
    R.cyl(DX, DY, DR, 0, HB + 1.5, 20, R.facade('podium', { H: HB + 1.5, color: '#ffd8a8', albedo: '#946650' }));
    R.cyl(DX, DY, DR + .5, HB + 1.5, HB + 2.4, 20, Lcream);
    R.cyl(DX, DY, DR + .6, HB + 2.4, HB + 2.7, 20, R.L.light('#ffe2b4', 1.2));
    R.dome(DX, DY, DR + .2, HB + 2.7, 3.6, R.L.tile('#b9a07a', 1, .3), 20, 6);
    R.cupola(DX, DY, 1.1, HB + 6.0, { tile: '#b9a07a' });
    R.box(5.4, -64, 3.5, 3.2, 1.0, 16.5, 0, Lblue, Ldark);
    R.letters('GRAND', 5.4, -64.55, 4.4, 2.6, 0, { vertical: true, style: 'letters', color: '#ffffff', k: 1.9, gap: .25 });
    R.glow(1, -64, .3, 8, 6, PI / 2, '#5a8cff', .25);
    // festoon lights over 3rd Street (picture; spacing assumed)
    for (var fv = -70; fv <= 30; fv += 10) { var pa = [-17.5, fv, 6.5], pb = [6.5, fv + 2, 6.5], prev = null;
      for (var k = 0; k <= 6; k++) { var t = k / 6, q = [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t, 6.5 - 1.3 * Math.sin(t * PI)]; if (prev) R.member(prev, q, .07, .07, Lbulb); prev = q; } }
    R.glow(-5, -20, .3, 52, 12, PI / 2, '#ffd29a', .16);
    // the bridge over 3rd Street (OpenStreetMap; its height assumed)
    R.box(-4.2, 36.6, 7.5, 24.4, 5.0, 4.2, 0, R.facade('glass', { H: 4.2, lit: .65, albedo: '#4a5868', coat: .35 }), R.L.roof(.4));
    R.box(-4.2, 36.6, 7.0, 24.4, 5.4, .5, 0, Lcream, Lcream);

    /* ---- the Gallery Tower along 4th Street: 8 levels, white and grey, a glass bay, blue light on every floor (picture) ---- */
    var GT = [[79.6, 41.3], [95.8, 41.3], [95.8, 37.3], [98.2, 37.3], [97.5, -80.4], [65.3, -80.2], [65.5, -36.3], [50.3, -36.2], [50.6, -22.9], [65.2, -23.0],
      [65.3, -0.3], [68.4, -0.3], [68.5, 7.3], [79.4, 7.3]];
    var HG = 8 * 3.66;
    R.tower(add(GT), HG, { facade: 'stone', style: 2, lit: .5, albedo: '#ecebe8', wash: .6, crown: 0, parapet: 1.0, plant: .4, podium: { h: 5.2, facade: 'podium' }, frontage: .6 });
    // the glass bay on the Ogden face and the grey panel block beside it
    R.box(86.5, -81.0, 4.6, 17, 1.6, HG - 3.4, 0, R.facade('glass', { H: HG - 3.4, lit: .75, albedo: '#3a4656', coat: .3, light: '#ffe2bc' }), R.L.roof(.3));
    R.box(73.5, -80.9, 4.6, 8.5, 1.2, HG - 3.4, 0, R.L.paint('#8d9096', .03), R.L.roof(.3));
    for (var fy = 4.6 + 3.25; fy < HG; fy += 3.25) { R.member([77.9, -81.85, fy], [95.1, -81.85, fy], .14, .14, Lblue); }
    R.member([77.9, -81.85, 4.6], [77.9, -81.85, HG + 1.1], .14, .14, Lblue); R.member([95.1, -81.85, 4.6], [95.1, -81.85, HG + 1.1], .14, .14, Lblue);
    R.member([65.6, -80.7, HG + 1.0], [97.9, -80.7, HG + 1.0], .16, .16, Lblue);
    R.member([98.2, -80.6, HG + 1.0], [98.6, 37.3, HG + 1.0], .16, .16, Lblue);
    R.member([65.2, -80.7, HG + 1.0], [65.6, -36.5, HG + 1.0], .16, .16, Lblue);
    R.glow(86, -86, .3, 14, 6, 0, '#6a96ff', .2);
    R.sign(86.5, -81.9, 5.0, 6, 1.1, 0, { name: 'GRAND', style: 'letters', color: '#ffffff', k: 1.6 });
    // the tall DOWNTOWN GRAND pylon on Ogden (picture; its place assumed)
    R.box(56, -84.5, 0, 2.2, 1.0, 13.5, 0, Ldark, Ldark);
    R.sign(56, -85.05, 1.2, 11.5, 1.6, 0, { name: 'DOWNTOWN GRAND', style: 'letters', color: '#ffffff', k: 1.7, turn: -90 });

    /* ---- the Citrus Grand Pool Deck on the casino roof (owner: more than 35,000 sq ft; layout assumed from the pictures) ---- */
    var Y = HB + .05;
    R.deck(O([[27.5, -78], [64.5, -78], [64.5, -37], [50.6, -37], [50.6, -12], [27.5, -12]]), [], Y, .02, '#d9d2c4');
    R.grass(O([[28, -11.5], [50.5, -11.5], [50.5, 22.5], [35, 22.5], [35, 14], [28, 14]]), [], Y + .03, '#4f7a3a');
    R.pool(O([[46, -70], [62, -70], [62, -61], [46, -61]]), Y + .02, { halo: .15 });
    R.loungers(O([[46, -70], [62, -70], [62, -61], [46, -61]]), Y + .02, { spacing: 2.4, umbrella: '#f2c230' });
    R.cabanas(31.5, -74, PI / 2, 6, Y, { color: '#f2efe6', spacing: 5.2 });
    var Lteal = R.L.canvas('#2ea5a8', .06);
    for (var sx = 31; sx <= 47; sx += 5.5) for (var sy = -6; sy <= 18; sy += 6) { R.box(sx, sy, Y, 2.6, 1.4, .55, 0, Lteal, Lteal); R.cyl(sx + 2.4, sy + 1.6, .8, Y, Y + .45, 10, Lteal, Lteal); }
    [[34, -30], [42, -30], [34, -48], [42, -48], [56, -50]].forEach(function (p) {
      R.lathe(p[0], p[1], [[.06, Y], [.06, Y + 2.3], [1.6, Y + 2.3], [.02, Y + 2.9]], 8, R.L.canvas('#f4c21c', .1)); });
    R.hedge([[28.5, -14], [50, -14]], Y, .9, 1.2); R.hedge([[52, -38], [52, -58]], Y, .9, 1.2);
    for (var sl = -74; sl <= 18; sl += 8) { var a0 = [27.8, sl, Y + 4.2], a1 = [50.2, sl + 3, Y + 4.2], pr = null;
      for (k = 0; k <= 5; k++) { var tt = k / 5, qq = [a0[0] + (a1[0] - a0[0]) * tt, a0[1] + (a1[1] - a0[1]) * tt, Y + 4.2 - .9 * Math.sin(tt * PI)]; if (pr) R.member(pr, qq, .06, .06, Lbulb); pr = qq; } }
    R.glow(40, -30, Y + .2, 46, 18, PI / 2, '#ffdcae', .08);

    var r = R.finish(); r.masks = masks;
    if (/[?&]lmstats=(1|e)\b/.test(location.search)) { var bad = 0; r.group.traverse(function (o) { var P = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (P) for (var j = 0; j < P.array.length; j++) if (!isFinite(P.array[j])) bad++; });
      console.log('LMSTATS L-downtown-grand tris ' + r.stats.tris + ' calls ' + r.stats.calls + ' nan ' + bad); }
    return r;
  }
});
})();
