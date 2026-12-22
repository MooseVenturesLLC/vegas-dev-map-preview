/* Landmark: Circa Resort & Casino, 8 Fremont Street, the whole block between Main Street, Fremont Street, First Street and
   Ogden Avenue, with its garage (Garage Mahal) across Main Street and the bridge to it. Not a project: no dot, no card,
   never selected. Placed by modules/landmarks.js. Sources and every figure: models/notes-downtown-c.md (MODELLER-C).
   Drawn in the downtown street grid: u along Fremont Street (27.6 degrees south of east), v at right angles toward Ogden
   Avenue, metres round the centre of OpenStreetMap's outline of Circa (way 316174410); rot turns the grid onto the map.
   - Outlines: OpenStreetMap ways 316174410 (Circa) and 902340300 (Garage Mahal), read 2026-12-21 through the main API.
   - Height: FAA Digital Obstacle File, obstacle 32-078075, BLDG, 480 ft AGL (146.3 m), verified, at 36.1725, -115.145653
     (the tower's west end), read 2026-12-21. OpenStreetMap: 35 levels.
   - The parts: the builder's project page (McCarthy, mccarthy.com/projects/circa-resort-casino, read 2026-12-21): "a
     six-story, multi-use casino, 35-story hotel tower with rooftop lounge, including Stadium Swim, a multi-level pool
     amphitheater", "a pedestrian bridge spanning Main Street leading to the Garage Mahal", "an eight-story cast-in-place
     parking structure". The Fremont Street Experience's Circa page (read 2026-12-21): "six pools and two spas", "a massive
     143 ft screen", Legacy Club rooftop lounge with an outdoor terrace.
   - The look, from pictures published on those two pages (looked at, not saved here): a dark blue glass slab with a rounded
     west end lined with lit gold strips, a crown that sweeps up to the west and overhangs, copper under it, the lit script
     name on it; Stadium Swim's tiers of pools and lawns facing the screen on the Fremont side, "STADIUM SWIM" over it, teal
     bar buildings at the sides; the garage white and open, a gold perforated screen in a pointed arch on its corner at Main
     and Ogden outlined in blue light, the script name on it, a white stair tower lettered GARAGE MAHAL.
   - ASSUMED (no source gives them): the tower's plan (a 60 x 24 m slab on the Ogden side, rounded west end, radius 12 m),
     the slab's roof at 124 m and the crown rising from 128.6 m at its east end to the FAA's 146.3 m at the west end, the podium 21 m, the three tiers at 21, 24 and 27 m, the screen 43.6 m (143 ft) wide by 12.6 m
     high from 27.5 m, the garage roof 25.5 m with shade frames, the bridge's place (v 30 to 36) and height (7.5 to 12 m). */
(function () {
'use strict';
VDMModels.define('L-circa', {
  name: 'Circa',
  archetype: 'landmark: resort tower on a casino podium, rooftop pool amphitheatre, garage across the street',
  lng: -115.14568, lat: 36.17193,     // the centre of OpenStreetMap's Circa outline (way 316174410)
  clear: 20,                          // only the middle; the block, the garage and the bridge are masked by their own outlines
  rot: -27.6,                         // the downtown grid (the Plaza's and the El Cortez's files use the same line)
  note: 'Outlines from OpenStreetMap (Circa way 316174410, Garage Mahal way 902340300, read 2026-12-21). Top of the tower ' +
    '480 ft (146.3 m), FAA obstacle 32-078075, verified, at the tower\'s west end. Parts from the builder\'s project page ' +
    '(six-story casino, 35-story tower with rooftop lounge, Stadium Swim, the bridge over Main Street, the eight-story garage) ' +
    'and the Fremont Street Experience page (six pools and two spas, a 143 ft screen). Look from their published pictures: ' +
    'dark blue glass, a rounded west end lined with gold light, a crown sweeping up to the west with copper under it and the ' +
    'lit script name, the pools in tiers facing the screen, the garage white with a gold perforated arch outlined in blue on ' +
    'its Main and Ogden corner. ASSUMED: the tower\'s plan, its roof at 124 m and the crown\'s rise from 128.6 m (east) to 146.3 m (west), the podium 21 m, the tier heights, the ' +
    'screen\'s height, the garage roof 25.5 m, the bridge\'s place and height.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c4', material: { stone: '#d9d2c4', glass: '#1f2c44', coat: .55, light: '#ffe6c8', podium: '#c9b9a2' } });
    var PI = Math.PI, TAU = 2 * PI;
    var PH = 21;                                         // podium (six-storey casino): ASSUMED 21 m
    var LOT = [[-29.7, -32.6], [-28.9, -34.7], [-28.0, -36.5], [-26.1, -38.2], [-24.0, -39.1], [-21.9, -39.7], [-19.4, -39.8],
      [17.7, -39.6], [63.7, -39.4], [63.7, -11.3], [64.0, 80.0], [-29.7, 80.0], [-29.8, 40.0]];
    var GAR = [[-68.5, 5.5], [-68.6, 10.3], [-69.1, 40.4], [-69.5, 65.2], [-69.8, 81.8], [-118.7, 80.9], [-163.7, 80.1], [-162.5, 3.7]];

    var Lcream = R.L.paint('#e4ddd0', .03), Lteal = R.L.paint('#2f9c95', .03), Lwhite = R.L.paint('#eeebe4', .03),
      Lframe = R.L.shell('#8e8a84', .02, 1.8), Ldark = R.L.paint('#2c2e34', .02), Lgold = R.L.light('#ffb45e', 1.5),
      Lcopper = R.L.trim(.45, '#ffa868', '#a85c34');

    /* ---- the casino podium: the whole block, lit shopfronts on Fremont, Main and First ---- */
    R.tower(LOT, PH, { facade: 'podium', frontage: .9, parapet: 1.2, plant: 0, roof: 'none', color: '#ffd2a0' });
    R.cap(K.offset(LOT, .45), [], PH, R.L.roof(.35, -0.0));

    /* ---- Stadium Swim: three tiers rising from the screen (south) to the tower (north) ---- */
    var U0 = -22, U1 = 56, SU0 = 17, SU1 = 21;          // the deck's width and the central stair
    var TIERS = [[-30, -4, PH], [-4, 22, PH + 3], [22, 51, PH + 6]];
    var Lpave = R.L.paving('#cbbfa8', .8), Lstair = R.L.paving('#a7c0b8', .45);
    TIERS.forEach(function (t, i) {
      var v0 = t[0], v1 = t[1], y = t[2];
      if (i > 0) { R.box((U0 + U1) / 2, v0 + 1.5, PH, U1 - U0, 3, y - PH, 0, Lcream, Lpave); }   // the riser up from the tier below
      R.cap([[U0, v0], [U1, v0], [U1, v1], [U0, v1]], [], y + .12, Lpave);
      // a pool each side of the stair along the front of the tier, a lawn with loungers behind it
      [[U0 + 3, SU0 - 2], [SU1 + 2, U1 - 3]].forEach(function (s) {
        var pr = [[s[0], v0 + 3], [s[1], v0 + 3], [s[1], v0 + 13.5], [s[0], v0 + 13.5]];
        R.pool(pr, y + .12, { halo: .14 });
        var lr = [[s[0], v0 + 16], [s[1], v0 + 16], [s[1], v1 - 2.5], [s[0], v1 - 2.5]];
        R.grass(lr, [], y + .16, '#5f8a3e');
        for (var r = 0; r < 2; r++) { var vy = v0 + 18 + r * 4.4; if (vy > v1 - 3.5) break;
          for (var x = s[0] + 1.5; x < s[1] - 1; x += 2.1) R.box(x, vy, y + .16, .75, 2.0, .38, 0, R.L.canvas('#eef0ec', .06), R.L.canvas('#eef0ec', .06)); }
        // sofas in the water along the pool's back edge (the pictures: dark blue cushions on teak)
        R.box((s[0] + s[1]) / 2, v0 + 12.4, y + .12, (s[1] - s[0]) * .55, 1.6, .9, 0, R.L.paint('#5a4632', .02), R.L.paint('#22345a', .02));
      });
      // the central stair (chevron paving in the pictures)
      R.cap([[SU0, v0], [SU1, v0], [SU1, v1], [SU0, v1]], [], y + .2, Lstair);
      // teal bar buildings along both sides of the tier
      [[-28, U0], [U1, 62]].forEach(function (s) {
        R.box((s[0] + s[1]) / 2, (v0 + v1) / 2, y, s[1] - s[0], v1 - v0 - 2, 4.2, 0, Lteal, Lwhite);
        R.glow((s[0] + s[1]) / 2, (v0 + v1) / 2, y + .3, 5, (v1 - v0) / 2, 0, '#ffd2a0', .12); });
    });
    R.glow((U0 + U1) / 2, 10, PH + 4, 46, 42, 0, '#7fe8e0', .06);   // the water's light over the amphitheatre

    /* ---- the screen on the Fremont side, facing the tiers: bars under it, a pale frame, STADIUM SWIM on top ---- */
    var SW = 143 * .3048, SC = (SU0 + SU1) / 2, SV = -32, SY = PH + 6.5, SH = 12.6;
    R.box(SC, -35, PH, SW + 16, 8, 6.5, 0, R.facade('podium', { H: 6.5, color: '#ffd8a8', albedo: '#d8ccb8' }), Lframe);   // bars
    R.box(SC, -35.5, SY, SW + 3, 4, SH + 1.6, 0, Lframe, Lframe);                                                           // the frame
    R.box(SC, -33.3, SY + .8, SW, .3, SH, 0, R.L.led(0, '#9ab8ff', 1.15), Ldark);                                    // the LED face
    R.box(SC, -35.5, SY + SH + 1.6, SW * .5, 2.2, 3.0, 0, Lwhite, Lwhite);
    R.sign(SC, -34.35, SY + SH + 1.9, SW * .48, 2.4, PI, { name: 'STADIUM SWIM', style: 'dark', color: '#f6f3ec', k: .8, albedo: '#1d3a6a' });
    R.glow(SC, -20, PH + .4, SW * .6, 14, 0, '#8fb0ff', .14);

    /* ---- the tower: a dark blue glass slab on the Ogden side, its west end rounded ---- */
    var TC = [-16, 64], TRAD = 12, TOP = 124, TW = [[-16, 52], [44, 52], [44, 76], [-16, 76]];
    for (var k = 1; k < 16; k++) { var a = PI / 2 + k / 16 * PI; TW.push([TC[0] + TRAD * Math.cos(a), TC[1] + TRAD * Math.sin(a)]); }
    R.tower(TW, TOP, { base: PH, facade: 'glass', albedo: '#1f2c44', coat: .6, lit: .34, crown: 0, parapet: 0, plant: 0, roof: 'none', light: '#ffe2c0' });
    // gold strips up the rounded end (the pictures), and one up each corner of the slab's east end
    for (k = 0; k <= 12; k++) { var a2 = PI / 2 + k / 12 * PI, px = TC[0] + (TRAD + .25) * Math.cos(a2), py = TC[1] + (TRAD + .25) * Math.sin(a2);
      R.member([px, py, PH + 6.5], [px, py, TOP], .32, .32, Lgold); }
    [[44.25, 51.75], [44.25, 76.25]].forEach(function (p) { R.member([p[0], p[1], PH + 6.5], [p[0], p[1], TOP], .32, .32, Lgold); });

    /* ---- the crown: the rooftop lounge in glass under a wing that sweeps up to the west and overhangs ---- */
    var WU0 = -37, WU1 = 46.5, WHW = 14.2;
    var wHalf = function (u) { return u >= -16 ? WHW : WHW * Math.sqrt(Math.max(0, 1 - Math.pow((u + 16) / (WU0 + 16), 2))); };
    var rise = function (u) { return Math.pow(Math.max(0, Math.min(1, (WU1 - u) / (WU1 - WU0))), 1.3); };
    var wBot = function (u) { return 127 + (144.6 - 127) * rise(u); }, wTop = function (u) { return 128.6 + (146.3 - 128.6) * rise(u); };
    // the crown's walls, set back 1.2 m behind a terrace rail: glass, the lounge lit inside, rising with the wing
    var CR = K.offset(TW, 1.2);
    R.prism(CR, TOP, function (x) { return wBot(x) - .05; }, R.facade('glass', { H: 22, lit: .7, albedo: '#2a3446', coat: .35, light: '#ffd8a8' }), { roof: R.L.roof(.4) });
    R.band(TW, CR, TOP + .02, TOP + .02, R.L.paving('#5a5048', .7));
    R.walls(TW, TOP, TOP + 1.1, R.L.trim(.05, '#ffe6c8', '#c8ccd0'), TOP);   // the terrace's glass rail line
    var wing = function (lvl) { return function (s, t) { var u = WU1 + (WU0 - WU1) * s, hw = wHalf(u); return [u, 64 + (t - .5) * 2 * hw, lvl(u)]; }; };
    R.surface(wing(wTop), 24, 2, R.L.shell('#d8d6d0', .03, 2.4), { from: [10, 64, TOP], roof: true });
    R.surface(wing(wBot), 24, 2, Lcopper, { from: [10, 64, TOP + 60] });
    // the wing's edge, all the way round
    var edge = []; for (k = 0; k <= 24; k++) { var uu = WU1 + (WU0 - WU1) * k / 24; edge.push([uu, 64 - wHalf(uu)]); }
    for (k = 23; k >= 0; k--) { uu = WU1 + (WU0 - WU1) * k / 24; edge.push([uu, 64 + wHalf(uu)]); }
    R.surface(function (s, t) { var n = edge.length - 1, f = s * n, i = Math.min(n - 1, Math.floor(f)), r = f - i, p = [edge[i][0] + (edge[i + 1][0] - edge[i][0]) * r, edge[i][1] + (edge[i + 1][1] - edge[i][1]) * r];
      return [p[0], p[1], wBot(p[0]) + (wTop(p[0]) - wBot(p[0])) * t]; }, edge.length - 1, 1, R.L.trim(.25, '#ffe2c0', '#c9c6c0'), { from: [10, 64, 132] });
    // the script name on the south face of the crown, under the wing (the pictures)
    R.letters3D(-4, 53.2, TOP + 3.4, 5.6, 0, { name: 'Circa', style: 'lit', color: '#fff4e6', k: 2.0, font: 'italic 600', depth: .4, out: .2 });

    /* ---- the bridge over Main Street to the garage (place and height ASSUMED) ---- */
    R.box(-49.1, 33, 7.5, 39.4, 6, 4.5, 0, R.facade('glass', { H: 4.5, lit: .8, albedo: '#33414f', coat: .4, light: '#ffe2c0' }), Lwhite);
    R.box(-49.1, 33, 7.1, 39.6, 6.4, .45, 0, Lwhite, Lwhite);
    R.box(-49.1, 30.1, 7.05, 39.6, .25, .2, 0, R.L.light('#8f86ff', 1.8), R.L.light('#8f86ff', 1.8));

    /* ---- Garage Mahal: eight open decks, white; the gold arch screen on the Main and Ogden corner ---- */
    var GH = 25.5;
    R.tower(GAR, GH, { facade: 'parking', kind: 'parking', albedo: '#e6e2da', parapet: 1.1, plant: 0, color: '#fff0dc' });
    // shade frames on the roof (ASSUMED from the dark roof structure in the picture)
    for (var gx = -156; gx < -88; gx += 13) R.box(gx, 44, GH + 3.2, 9, 64, .35, 0, Ldark, R.L.paint('#3c3f46', .02));
    for (gx = -156; gx < -88; gx += 13) [16, 44, 72].forEach(function (gy) { R.member([gx, gy, GH], [gx, gy, GH + 3.2], .25, .25, Ldark); });
    // the stair tower lettered GARAGE MAHAL (facing Main Street)
    R.box(-76, 56, 0, 8, 9, 33, 0, Lwhite, Lwhite);
    R.sign(-71.9, 56, 27.6, 7, 2.2, PI / 2, { name: 'GARAGE', style: 'painted', albedo: '#5a4a30' });
    R.sign(-71.9, 56, 25.0, 7, 2.2, PI / 2, { name: 'MAHAL', style: 'painted', albedo: '#5a4a30' });
    // the arch screen: along the east face (Main) and the north face (Ogden), peaking at the corner
    var CX = -69.8, CY = 81.8, path = [], LM = R.L.mesh('#c9a46a', .35, .12), Lled = R.L.light('#8f86ff', 2.2);
    for (k = 0; k <= 14; k++) path.push([-68.9 - .02 * k, 30 + k * 51 / 14 + .5]);           // up Main Street toward the corner
    for (k = 1; k <= 14; k++) path.push([CX - k * 48 / 14, 82.9]);                             // along Ogden Avenue
    var cum = [0]; for (k = 1; k < path.length; k++) cum.push(cum[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]));
    var sCorner = cum[14], arch = function (s) { var d = Math.abs(s - sCorner) / 50; return 7 + (GH + 1.5 - 7) * Math.pow(Math.max(0, 1 - d), 1.25); };
    for (k = 0; k < path.length - 1; k++) {
      var h0 = arch(cum[k]), h1 = arch(cum[k + 1]);
      R.facePoly([[path[k], 4.2], [path[k + 1], 4.2], [path[k + 1], h1], [path[k], h0]], LM, { from: [-116, 43, 12] });
      R.member([path[k][0], path[k][1], h0 + .2], [path[k + 1][0], path[k + 1][1], h1 + .2], .35, .35, Lled);
      R.member([path[k][0], path[k][1], 4.0], [path[k + 1][0], path[k + 1][1], 4.0], .3, .3, Lled);
    }
    // the script name over the corner
    R.letters3D(-69.4, 82.4, 17.6, 3.4, 3 * PI / 4, { name: 'Circa', style: 'lit', color: '#fff6ea', k: 1.8, font: 'italic 600', depth: .3, out: .6 });
    R.glow(-80, 86, .3, 30, 10, 0, '#8f86ff', .12);

    /* ---- light on the walks: Fremont (under the canopy's edge) and Main Street ---- */
    R.glow(17, -44, .3, 48, 6, 0, '#ffcf96', .3);
    R.glow(-34, 20, .3, 6, 55, 0, '#ffc890', .22);

    R.masks = [K.offset(LOT, 1), K.offset(GAR, 1), K.rect(-49.1, 33, 36, 5, 0)];
    var out = R.finish(); out.masks = R.masks;
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-circa tris ' + out.stats.tris + ' calls ' + out.stats.calls);
    return out;
  }
});
})();
