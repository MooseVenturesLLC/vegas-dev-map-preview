/* Landmark: World Market Center Las Vegas (the furniture and home decor market, "Las Vegas Market"), 495 South Grand
   Central Parkway: Buildings A, B and C. Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-downtown-f.md, section The World Market Center.
   - Shapes and heights: the City of Las Vegas open data layer "Downtown_Building_Heights" (service BuildingFootprints,
     layer 0, parcels 13933610023 (A), 13933610014 (B), 13933610022 and 13933511012 (C), read 2026-12-21), traced in local
     metres (x east, y north) round lng -115.1572, lat 36.1680 with the map's own rule (89,900 m a degree east, 111,000 m a
     degree north); feet x .3048. Building A's outline is OpenStreetMap's (way 130585555, read 2026-12-21): the city's sits
     up to 16 m east of it, and the map's own roads are OpenStreetMap's.
   - Storeys and dates: Wikipedia, World Market Center Las Vegas (read 2026-12-21): A 10 storeys (2005), B 16 (2007),
     C 16 (2008); A's facade "features a swooping arc made of reflective metal panels".
   - The look: four published pictures on Wikimedia Commons (A from Grand Central Parkway; A and B from the street; B alone;
     the plaza at night) and a 2018 aerial: A in tan precast with small square windows and battered end pylons, the grey
     metal arc on its east face dipping to the entrance, the WORLD MARKET CENTER name with its globe; B a charcoal block with
     pale grey battered pylons turned across its faces, small square windows high up and a lit glass curtain wall; C in
     copper-red panels with grey and glass.
   - Not used: the FAA's obstacle 32-000321 (320 ft, verified, 2006) stands on Building A's outline, which every picture and
     the city layer show at about half that; it is noted, not modelled. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-world-market-center', {
  name: 'World Market Center',
  category: 'Tourism',
  lng: -115.1572, lat: 36.1680,
  clear: 30,
  rot: 0,
  note: 'Pieces and heights from the City of Las Vegas layer Downtown_Building_Heights (read 2026-12-21): A 170 ft with ' +
    '165 ft ends and a 175 ft roof block; B 270 ft with four 230 ft pylons; C 260 to 270 ft. A\'s outline from OpenStreetMap. ' +
    'Storeys and the arc from Wikipedia; the look from four Commons pictures and an aerial. ASSUMED: the arc\'s curve, bulge and ' +
    'lowest point (8 m over the doors); the batter of the pylons (3 m in); the window rhythm; where B\'s glass curtain wall and ' +
    'name are (one face each, from the pictures\' viewpoints); C\'s split between copper-red and grey; the two sky bridges at ' +
    '20 to 26 m. The FAA\'s 320 ft obstacle on A\'s outline is not followed (the pictures and the city show A at about 170 ft).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#b9a27c', glass: '#2c3a4a', coat: .6, light: '#ffe6c4', podium: '#b0a088' } });
    var O = function (r) { return K.orient(r, true); }, PI = Math.PI;
    var TAN = '#b9a27c', CHAR = '#33373d', PALE = '#aeb0ae', COPPER = '#7e5644';
    var Lmetal = R.L.shell('#8f969d', .06, 1.6), Lroof = R.L.roof(.35), Lwin = R.facade('glass', { H: 4, lit: .7, albedo: '#1e252e', coat: .3, light: '#ffe6c4' });
    var tanF = function (H, lit) { return { facade: 'plain', albedo: TAN, lit: lit == null ? .25 : lit, crown: 0, parapet: .9, plant: .5, light: '#ffe6c4' }; };
    function battered(ring, H, inset, look, topLook) {   // walls leaning in by inset at the top (the pylons in the pictures)
      var top = K.offset(ring, inset); R.band(ring, top, 0, H, look); R.cap(top, [], H, topLook || Lroof); return top; }

    /* ================= Building A: tan precast, battered end pylons, the grey arc on the east face ================= */
    var SW = [17.6, -67.1], SE = [84.9, -102.6], NE = [160.1, 31.6], NW = [93.5, 68.9], HA = 170 * FT, HE = 165 * FT;
    var lerp = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    var sS = .12, sN = .14;   // the end pylons' depth as a share of the long side (the city's 165 ft strips)
    var BODY = O([lerp(SW, NW, sS), lerp(SE, NE, sS), lerp(SE, NE, 1 - sN), lerp(SW, NW, 1 - sN)]);
    R.tower(BODY, HA, tanF(HA, .22));
    var PS = O([SW, SE, lerp(SE, NE, sS), lerp(SW, NW, sS)]), PN = O([lerp(SW, NW, 1 - sN), lerp(SE, NE, 1 - sN), NE, NW]);
    [PS, PN].forEach(function (p) { battered(p, HE, 2.2, R.facade('plain', { H: HE, albedo: '#b49d77', lit: .18, light: '#ffe6c4' })); });
    R.tower(O([[84.5,7.3],[122.1,-11.5],[131.0,6.3],[93.4,25.1]].map(function (q) { return [q[0] - 9, q[1] + 3]; })), 175 * FT, Object.assign(tanF(0, 'blank'), { base: HA, parapet: .5, plant: .8 }));
    // the arc: a sheet of grey metal panels bowing out from the east face, its lower edge sweeping down to the doors
    (function () { var a = lerp(SE, NE, sS + .01), b = lerp(SE, NE, 1 - sN - .01), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, sm = .62;
      var low = function (s) { var d = s < sm ? s / sm : (1 - s) / (1 - sm); return 8 + (HA - 10) * (1 - Math.pow(Math.sin(d * PI / 2), .55)); };
      var pt = function (s, t) { var h0 = low(s), h = h0 + (HA + 1.2 - h0) * t, bow = 7 * Math.sin(PI * s) * (1 - .35 * t) + .6; return [a[0] + dx * s + nx * bow, a[1] + dy * s + ny * bow, h]; };
      R.asRoof(function () { R.surface(pt, 30, 8, Lmetal, { from: [a[0] + dx / 2 - nx * 10, a[1] + dy / 2 - ny * 10, HA / 2] }); });
      // its rim: a dark reveal along the lower edge, and the lit canopy arch over the doors
      for (var k = 0; k < 30; k++) { var p = pt(k / 30, 0), q = pt((k + 1) / 30, 0); R.member([p[0] - nx * .2, p[1] - ny * .2, p[2] - .4], [q[0] - nx * .2, q[1] - ny * .2, q[2] - .4], .5, .8, R.L.paint('#3a3e44', .03), false); }
      var dc = lerp(a, b, sm); var prev = null;
      for (k = 0; k <= 12; k++) { var th = PI * k / 12, u = -16 * Math.cos(th), hh = 3 + 6 * Math.sin(th), cp = [dc[0] + dx / l * u + nx * 4, dc[1] + dy / l * u + ny * 4, hh];
        if (prev) { R.member(prev, cp, .6, .5, R.L.paint('#dfe2e4', .04), false); R.member([prev[0], prev[1], prev[2] - .35], [cp[0], cp[1], cp[2] - .35], .3, .15, R.L.light('#e8f0ff', 1.2), false); } prev = cp; }
      R.box(dc[0] + nx * .3, dc[1] + ny * .3, 0, 26, .4, 7, Math.atan2(dy, dx), R.facade('glass', { H: 8, lit: .9, albedo: '#3a4a5a', coat: .4, light: '#fff0dc' }), Lroof);
      R.glow(dc[0] + nx * 10, dc[1] + ny * 10, .3, 18, 10, Math.atan2(dy, dx), '#ffe6c8', .3);
      // the name on the arc, high on its south half, with the globe (blue letters, the globe blue and orange)
      var nc = pt(.3, .72), rot = Math.atan2(dy, dx);
      R.sign(nc[0] + nx * 1.6, nc[1] + ny * 1.6, nc[2] - 3, 42, 4.4, rot, { name: 'WORLD MARKET CENTER', style: 'painted', albedo: '#2c4f9a' });
      var gc = pt(.13, .76);
      R.box(gc[0] + nx * 1.0, gc[1] + ny * 1.0, gc[2] - 2.6, 5.2, .6, 5.2, rot, R.L.paint('#2f6cb8', .04), R.L.paint('#2f6cb8', .04));
      R.box(gc[0] + nx * 1.4, gc[1] + ny * 1.4, gc[2] - 2.6, 5.4, .3, 1.0, rot, R.L.paint('#e0682a', .04), R.L.paint('#e0682a', .04));
    })();

    /* ================= Building B: a charcoal block with four pale grey battered pylons turned across its faces ================= */
    var HB = 270 * FT, HP = 230 * FT;
    var BB = O([[-19.8,-6.6],[-77.3,-5.1],[-93.1,-5.5],[-96.1,-28.1],[-97.7,-83.3],[-97.2,-96.0],[-63.4,-98.8],[-17.4,-101.1],[-7.3,-99.6],[-3.6,-70.5],[1.3,-18.1],[-0.1,-6.5]]);
    R.tower(BB, HB, { facade: 'plain', albedo: CHAR, lit: .15, crown: 0, parapet: 1.2, plant: .6, light: '#ffe6c4' });
    R.walls(K.offset(BB, -.3), HB - 9, HB - 8.4, R.L.paint('#4a4f56', .03), HB - 9);
    [[[-96.2,-28.6],[-96.4,-30.4],[-114.6,-72.7],[-97.7,-83.3]], [[-63.0,-99.0],[-31.2,-117.5],[-17.4,-101.1]], [[-65.5,16.6],[-77.3,-5.1],[-19.8,-6.6]], [[-3.5,-70.0],[19.4,-28.8],[1.3,-18.1],[-3.6,-70.5]]].forEach(function (r) {
      var ring = O(r), top = battered(ring, HP, 1.6, R.L.stoneBlock(PALE), R.L.roof(.3));
      // a row of small square windows near the top of each outer face (the pictures)
      var n = ring.length; for (var i = 0; i < n; i++) { var a = ring[i], c = ring[(i + 1) % n], ta = top[i], tc = top[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 12) continue;
        var k = Math.floor(l / 5), y = HP - 6, f = (HP - y) / HP;   // the battered face at that height
        for (var j = 1; j < k; j++) { var t = j / k, x0 = a[0] + (c[0] - a[0]) * t, y0 = a[1] + (c[1] - a[1]) * t, x1 = ta[0] + (tc[0] - ta[0]) * t, y1 = ta[1] + (tc[1] - ta[1]) * t;
          R.box(x0 + (x1 - x0) * (1 - f), y0 + (y1 - y0) * (1 - f), y, 1.4, .5, 1.4, Math.atan2(c[1] - a[1], c[0] - a[0]), Lwin, Lwin); } } });
    // a row of small square windows high on the pylons and the lit glass curtain wall on the east face (the pictures)
    R.tower(O([[-93.1,-5.5],[-77.3,-5.1],[-77.4,-2.9],[-93.0,-3.3]]), HB - 4, { facade: 'glass', albedo: '#2a3644', coat: .45, lit: .85, crown: 0, parapet: .5, plant: 0, light: '#fff2dc' });
    // the name and globe high on the dark band, west and east faces
    R.sign(-97.4, -54, HB - 7.6, 46, 4.4, -PI / 2 - .029, { name: 'WORLD MARKET CENTER', style: 'painted', albedo: '#dde4ea' });
    R.sign(-48, -5.0, HB - 7.6, 46, 4.4, PI - .02, { name: 'WORLD MARKET CENTER', style: 'painted', albedo: '#dde4ea' });
    R.tower(O([[-91.6,-77.0],[-82.1,-77.5],[-81.2,-61.1],[-90.8,-60.6]]), 275 * FT, { facade: 'plain', albedo: '#3e4248', lit: 'blank', base: HB, parapet: .4, plant: .6, crown: 0 });
    R.tower(O([[-76.5,-95.2],[-51.7,-96.6],[-50.4,-74.0],[-75.2,-72.5]]), 240 * FT + 9, { facade: 'plain', albedo: '#3e4248', lit: 'blank', base: HB, parapet: .4, plant: .9, crown: 0 });
    R.tower(O([[-34.3,-30.6],[-34.6,-44.4],[-19.0,-44.8],[-18.9,-37.6],[-25.0,-30.9]]), 275 * FT, { facade: 'plain', albedo: '#3e4248', lit: 'blank', base: HB, parapet: .4, plant: .7, crown: 0 });

    /* ================= Building C: copper-red panels, grey, glass ================= */
    var HC = 260 * FT, HC2 = 270 * FT;
    var CC = O([[8.7,163.7],[-14.3,145.4],[12.0,109.8],[-23.7,80.4],[-45.1,117.9],[-48.8,113.7],[-80.8,53.3],[-7.3,13.9],[-1.0,23.8],[5.7,35.7],[22.0,52.5],[25.9,47.2],[92.3,102.5],[49.8,136.1],[14.9,155.8]]);
    R.tower(CC, HC, { facade: 'plain', albedo: COPPER, lit: .2, crown: 0, parapet: 1.2, plant: .6, light: '#ffe6c4' });
    var CN = O([[-15.4,146.8],[-37.5,129.2],[-46.8,122.3],[-45.1,117.9],[-23.7,80.4],[12.0,109.8],[-14.3,145.4]]);
    R.tower(CN, HC2, { facade: 'plain', albedo: '#7d828a', lit: .2, crown: 0, parapet: 1.2, plant: .5, light: '#ffe6c4' });
    R.tower(O([[-0.3,165.7],[-40.8,133.5],[-37.5,129.2],[3.0,161.4]]), HC, { facade: 'plain', albedo: '#7d828a', lit: .2, crown: 0, parapet: 1, plant: 0 });
    // the glass slots the city maps as thin pieces, and a glass curtain wall on the south-west face toward B
    [[[-21.3,79.4],[2.7,36.9],[3.2,37.1],[-20.8,79.7]], [[43.1,134.7],[11.3,98.2],[13.9,95.6],[46.1,132.5]]].forEach(function (r) {
      R.tower(K.offset(O(r), -1.4), HC + 1.5, { facade: 'glass', albedo: '#2c3a4a', coat: .5, lit: .8, crown: 0, parapet: .3, plant: 0, light: '#fff2dc' }); });
    [[[-0.7,59.6],[10.0,67.1],[5.7,73.2],[-5.0,65.7]], [[10.4,56.5],[6.2,62.0],[-4.5,53.7],[-0.3,48.3]], [[35.2,98.9],[40.3,93.7],[47.9,101.3],[42.8,106.4]], [[61.8,98.0],[56.7,104.5],[45.6,95.8],[50.6,89.3]], [[10.9,127.4],[21.2,136.1],[16.4,141.9],[6.0,133.2]]].forEach(function (r) {
      R.tower(O(r), 265 * FT + 2.5, { facade: 'plain', albedo: '#5a5e64', lit: 'blank', base: HC, parapet: .3, plant: .8, crown: 0 }); });

    /* ================= the sky bridges (B to C, A to B) and the plaza between ================= */
    var Lbr = R.facade('glass', { H: 8, lit: .8, albedo: '#34424f', coat: .5, light: '#fff0dc' });
    [[[-53.5,10.5],[-33.0,28.0],[-37.7,30.6],[-58.4,13.0]], [[9.6,-46.4],[7.7,-49.9],[28.3,-61.0],[31.0,-56.1],[10.4,-45.0]]].forEach(function (r) {
      var ring = O(r); R.walls(ring, 20, 26, Lbr, 20); R.cap(ring, [], 26, Lroof); R.cap(ring, [], 20, R.L.paint('#5a5e64', .03), true); });
    R.paving(O([[-62, 14], [-8, 12], [4, 34], [-60, 56]]), { color: '#a9a39a', size: 1.4, band: 7 });
    R.glow(-30, 28, .3, 26, 16, 0, '#ffe2c0', .25);
    R.treeRow([[30, -70], [100, -112]], 10, 'palm', { inset: 6 });
    R.treeRow([[90, -110], [168, 28]], 10, 'palm', { inset: -7 });

    var r = R.finish();
    r.masks = [
      K.offset(O([[17.6,-67.1],[84.9,-102.6],[160.1,31.6],[93.5,68.9],[22.8,-57.5]]), 1),                 // A (OSM 130585555)
      K.offset(O([[-117.4,-71.3],[-99.7,-80.6],[-99.9,-95.2],[-69.9,-97.1],[-31.6,-118.1],[-21.1,-99.9],[-10.5,-100.0],[-7.5,-71.6],[6.0,-47.9],[15.3,-30.1],[-3.8,-19.8],[-3.7,-10.1],[-21.4,-10.1],[-62.2,11.5],[-69.2,15.2],[-81.5,-6.6],[-94.6,-5.7],[-96.6,-36.3]]), 1),   // B (OSM 130585557)
      K.offset(O([[-80.1,53.0],[-37.5,31.3],[-3.4,14.1],[12.5,42.9],[88.6,104.2],[45.6,136.8],[6.2,168.8],[-34.8,135.2]]), 1)   // C (OSM 130585543)
    ];
    if (/[?&]lmstatsF=1/.test(location.search)) console.log('LMSTATS L-world-market-center tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
