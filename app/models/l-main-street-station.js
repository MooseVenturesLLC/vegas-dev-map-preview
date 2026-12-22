/* Landmark: Main Street Station Casino, Brewery and Hotel, 200 North Main Street, downtown Las Vegas. Not a project: no dot,
   no card, never selected. Placed by modules/landmarks.js.
   Drawn in the downtown street grid: u along Fremont Street (27.6 degrees south of east), v at right angles (north-north-east);
   rot turns the grid onto the map. Footprints and heights: the City of Las Vegas open data layer Downtown_Building_Heights
   (pieces at 200 N Main St, parcels 13927402006 and 007, and the casino piece joined to them; layer edited 2026-12-10, read
   2026-12-21), traced in that grid round lng -115.14555, lat 36.17420. The look: the Fremont Street Experience's own page on the
   property and its two exterior pictures (read 2026-12-21). Sources and what is assumed: models/notes-downtown-e.md. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-main-street-station', {
  name: 'Main Street Station',
  archetype: 'landmark: a hotel slab on a low Victorian casino',
  lng: -115.14555, lat: 36.17420,
  clear: 22,                           // the middle only: the masks below follow the city's outlines of every piece
  rot: -27.6,                          // the downtown grid (the city's outlines lie on it)
  note: 'Outlines and heights from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21): the hotel ' +
    'slab 15 storeys, 154 ft (46.9 m), along the north edge of the property; the casino 2 storeys, 20 ft, with lower parts of 16 ' +
    'and 18 ft; the walkway over Main Street to the California is part of the casino piece. The look from the Fremont Street ' +
    'Experience page on the property and its two exterior pictures (read 2026-12-21): a pale slab with a rounded stack of ' +
    'balconies at its Main Street end outlined in light, the red name MAIN STREET STATION along the top of its long face, and a ' +
    'Victorian casino front on Main Street: a great round-topped sign gable outlined in bulbs (MAIN STREET over a green STATION ' +
    'band and a red CASINO BREWERY HOTEL banner) over a two-level verandah with iron railings, cornices lined with bulbs, a ' +
    'CASINO ENTERTAINMENT & DINING sign, a smaller arch further south, ornate lamps. ASSUMED: where along Main Street the two ' +
    'arches stand (from the pictures), the gable and verandah sizes, the walkway\'s height (the city gives only 20 ft), the ' +
    'size of the balcony stack, the faces no picture shows (plain pale walls, the casino roof plant).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2b8', material: { stone: '#e6e1d6', glass: '#5e6a78', coat: .3, light: '#ffe4c0', podium: '#d9c7a6' } });
    var PI = Math.PI, O = function (r) { return K.orient(r, true); };
    var HT = 154 * FT, HC = 20 * FT;
    var Lcream = R.L.paint('#e8dcc0', .04), Ltrim = R.L.trim(.08, '#ffe6c0', '#efe4cc'), Liron = R.L.paint('#26282a', .02);
    var Lbulb = R.L.light('#ffd9a0', 2.4), Lbulb2 = R.L.light('#fff0d6', 1.9), Lred = R.L.paint('#7a2420', .05), Lmaroon = R.L.paint('#74302a', .12);
    var masks = [];

    /* ---- the hotel slab: 15 storeys, 154 ft; a small rounded west end, the balcony stack at the Main Street end ---- */
    var T = [[-35.0, 48.2], [32.0, 48.4], [32.0, 71.9], [-7.4, 72.2], [-33.1, 71.7], [-33.2, 68.2], [-36.5, 68.0], [-36.5, 63.1], [-36.9, 61.5], [-36.4, 60.0], [-35.0, 58.8]];
    R.tower(O(T), HT, { facade: 'stone', style: 1, lit: .42, albedo: '#e8e4da', wash: .8, crown: 0, parapet: 1.3, plant: .45 });
    masks.push(K.offset(O(T), 1));
    // the balcony stack: a half round on the north half of the east end, a balcony slab and rail every floor, to 41 m
    var SC = [32.0, 64.5], SR = 5.2, S0 = 0, S1 = 41, NS = 12, half = [];
    for (var i = 0; i <= NS; i++) { var a = -PI / 2 + PI * i / NS; half.push([SC[0] + SR * Math.cos(a), SC[1] + SR * Math.sin(a)]); }
    R.walls(half, S0, S1, R.facade('glass', { H: S1 - S0, lit: .55, albedo: '#6a7682', coat: .25, light: '#ffe6c4' }), S0, 0, true);
    R.cap(O(half.concat([[SC[0], SC[1] + SR]])), [], S1, R.L.roof(.4));
    var nf = Math.floor((S1 - S0) / 3.05);
    for (var f = 1; f <= nf; f++) {
      var yb = S0 + f * 3.05 - .25; if (yb < HC + 1) continue; var outer = [], inner = [];
      for (i = 0; i <= NS; i++) { var b = -PI / 2 + PI * i / NS; outer.push([SC[0] + (SR + 1.3) * Math.cos(b), SC[1] + (SR + 1.3) * Math.sin(b)]); inner.push([SC[0] + SR * Math.cos(b), SC[1] + SR * Math.sin(b)]); }
      R.walls(outer, yb, yb + .25, Lcream, yb, 0, true);
      R.band(outer, inner, yb + .25, yb + .25, Lcream);
      R.walls(outer, yb + .25, yb + 1.1, R.L.paint('#d8d4cc', .05), yb, 0, true);   // the solid rail
    }
    // the light outlining the stack (pictures): up both sides and an arch over it on the end wall
    R.member([SC[0] + .25, SC[1] - SR - 1.4, S0 + .5], [SC[0] + .25, SC[1] - SR - 1.4, S1 + .6], .3, .3, Lbulb2);
    R.member([SC[0] + .25, SC[1] + SR + 1.4, S0 + .5], [SC[0] + .25, SC[1] + SR + 1.4, S1 + .6], .3, .3, Lbulb2);
    var prev = null, AR = SR + 1.4;
    for (i = 0; i <= 14; i++) { var t = PI * i / 14, q = [SC[0] + .3, SC[1] - AR * Math.cos(t), S1 + .6 + (HT - S1 - .8) * Math.sin(t)]; if (prev) R.member(prev, q, .3, .3, Lbulb2); prev = q; }
    R.glow(SC[0] + 3, SC[1], .3, 12, 10, 0, '#ffe2b8', .16);
    // the red name along the top of the north face (pictures)
    R.letters3D(-2.5, 72.2, HT - 4.1, 3.6, PI, { name: 'MAIN STREET STATION', style: 'lit', color: '#ff1010', k: 1.8, font: '700', depth: .4, out: .3 });

    /* ---- the casino: 20 ft, with the lower parts west (16 and 18 ft) ---- */
    var C1 = [[-15.7, 46.3], [-1.3, 46.1], [-1.2, 48.3], [32.0, 48.4], [32.0, 64.7], [44.1, 64.7], [47.1, 63.5], [49.7, 61.5], [50.6, 60.2], [49.9, -35.4],
      [51.0, -41.4], [50.9, -49.3], [47.4, -46.3], [40.1, -46.2], [40.1, -43.3], [5.2, -43.0], [1.3, -41.4], [-1.6, -38.3], [-2.5, -35.6], [-2.2, 2.2],
      [-1.9, 30.3], [-15.8, 30.2]];
    R.tower(O(C1), HC, { facade: 'podium', color: '#ffd9a8', albedo: '#dccaa8', frontage: .55, parapet: 1.1, plant: .4, crown: 0 });
    var C2 = [[-2.2, 2.2], [-1.9, 30.3], [-15.8, 30.2], [-19.5, 30.3], [-19.5, 24.9], [-25.6, 24.9], [-25.7, 2.5], [-24.1, 2.4], [-24.3, -21.0], [-21.0, -21.0],
      [-21.0, -23.2], [-18.6, -23.3], [-18.6, -25.8], [-16.3, -25.8], [-16.3, -37.4], [-5.7, -37.5], [-5.7, -35.6], [-2.5, -35.6]];
    R.tower(O(C2), 16 * FT, { facade: 'podium', color: '#ffd9a8', albedo: '#d6c4a2', frontage: .2, parapet: .9, plant: .3, crown: 0 });
    var C3 = [[-7.4, 72.2], [-33.1, 71.7], [-33.2, 68.2], [-36.5, 68.0], [-36.5, 63.1], [-36.9, 61.5], [-35.0, 58.8], [-35.0, 48.2], [-1.2, 48.3], [-1.3, 46.1],
      [-15.7, 46.3], [-15.8, 39.4], [-35.8, 39.6], [-35.7, 42.8], [-42.9, 43.2], [-42.7, 69.4], [-38.1, 69.2], [-38.0, 77.5], [-7.7, 77.3], [-7.7, 72.2]];
    R.tower(O(C3), 18 * FT, { facade: 'podium', color: '#ffd9a8', albedo: '#d6c4a2', frontage: .3, parapet: .9, plant: .2, crown: 0 });
    [C1, C2, C3].forEach(function (r) { masks.push(K.offset(O(r), 1)); });

    /* ---- the Victorian front on Main Street (east face, u about 50) ---- */
    function fu(v) { return 49.9 + (v + 35.4) / 95.6 * .7; }   // the face line
    // cornice with a row of bulbs under it, a string course with bulbs at the verandah's floor
    R.member([fu(-34) + .5, -34, HC + .3], [fu(59) + .5, 59, HC + .3], 1.0, .7, Ltrim);
    R.member([fu(-34) + .65, -34, HC - .35], [fu(59) + .65, 59, HC - .35], .16, .16, Lbulb);
    R.member([fu(-34) + .3, -34, 3.55], [fu(59) + .3, 59, 3.55], .5, .35, Ltrim);
    R.member([fu(-34) + .5, -34, 3.3], [fu(59) + .5, 59, 3.3], .14, .14, Lbulb);
    // small pediments on the parapet every 12 m
    for (var pv = -28; pv <= 56; pv += 12) { if (Math.abs(pv - 22) < 11) continue;
      R.facePoly([[[fu(pv) + .4, pv - 2.6], HC + .7], [[fu(pv) + .4, pv + 2.6], HC + .7], [[fu(pv) + .4, pv], HC + 2.2]], Lcream, { toward: [1, 0, 0] }); }
    // the round-topped sign gable over the main entrance (pictures): a red-brown face ringed in bulbs
    function gable(vc, w, y0, yS, dep, Lface, bulbs) {
      var r = w / 2, x0 = fu(vc) + .6, pts = [], k, n = 16;
      pts.push([[x0, vc - r], y0]); pts.push([[x0, vc + r], y0]);
      for (k = 0; k <= n; k++) { var aa = PI * k / n; pts.push([[x0, vc + r * Math.cos(aa)], yS + r * Math.sin(aa)]); }
      R.facePoly(pts, Lface, { toward: [1, 0, 0] });
      var back = pts.map(function (p) { return [[p[0][0] - dep, p[0][1]], p[1]]; }); R.facePoly(back, Lcream, { toward: [-1, 0, 0] });
      for (k = 0; k < n; k++) { var a0 = PI * k / n, a1 = PI * (k + 1) / n,
        A = [x0 - dep / 2, vc + r * Math.cos(a0), yS + r * Math.sin(a0)], B = [x0 - dep / 2, vc + r * Math.cos(a1), yS + r * Math.sin(a1)];
        R.member(A, B, dep, .5, Lcream);
        bulbs.forEach(function (rr) { R.member([x0 + .08, vc + rr * Math.cos(a0), yS + rr * Math.sin(a0)], [x0 + .08, vc + rr * Math.cos(a1), yS + rr * Math.sin(a1)], .16, .16, Lbulb); }); }
      R.member([x0 - dep / 2, vc - r, y0], [x0 - dep / 2, vc - r, yS], dep, .5, Lcream); R.member([x0 - dep / 2, vc + r, y0], [x0 - dep / 2, vc + r, yS], dep, .5, Lcream);
      bulbs.forEach(function (rr) { R.member([x0 + .08, vc - rr, y0 + .3], [x0 + .08, vc - rr, yS], .16, .16, Lbulb); R.member([x0 + .08, vc + rr, y0 + .3], [x0 + .08, vc + rr, yS], .16, .16, Lbulb); });
      return x0;
    }
    var VG = 22, gx = gable(VG, 18, HC, HC + 3.6, 1.2, Lmaroon, [8.6, 7.2, 5.9]);
    R.letters3D(gx + .05, VG, HC + 8.0, 2.8, PI / 2, { name: 'MAIN', style: 'lit', color: '#ffd27a', k: 2.0, font: '700', depth: .3, out: .15 });
    R.letters3D(gx + .05, VG, HC + 5.2, 2.4, PI / 2, { name: 'STREET', style: 'lit', color: '#ffd27a', k: 2.0, font: '700', depth: .3, out: .15 });
    R.box(gx + .12, VG, HC + 3.85, 11, .2, 1.15, PI / 2, R.L.light('#1f8a4c', .9), R.L.paint('#1f6a3c', .03));
    R.sign(gx + .25, VG, HC + 3.9, 8.5, 1.05, PI / 2, { name: 'STATION', style: 'letters', color: '#ffe2a0', k: 1.8 });
    R.box(gx + .12, VG, HC + .35, 15.5, .25, 2.0, PI / 2, R.L.light('#c8281e', .75), Lred);
    R.sign(gx + .3, VG, HC + .55, 14.5, 1.6, PI / 2, { name: 'CASINO BREWERY HOTEL', style: 'letters', color: '#fff6ea', k: 1.9 });
    // the two-level verandah under it: columns, a balcony with an iron railing, a red roof edged with bulbs
    var vx0 = fu(VG), vx1 = vx0 + 3.4, va = VG - 9, vb = VG + 9;
    for (var cv = va; cv <= vb + .01; cv += 18 / 4) { R.cyl(vx1 - .3, cv, .18, 0, 6.2, 8, Lcream); }
    R.box((vx0 + vx1) / 2, VG, 3.3, 18, 3.4, .3, PI / 2, Lcream, R.L.deck('#a8927a', .02));
    R.member([vx1 - .2, va, 3.6], [vx1 - .2, vb, 3.6], .08, .08, Liron); R.member([vx1 - .2, va, 4.5], [vx1 - .2, vb, 4.5], .1, .1, Liron);
    for (cv = va + .5; cv < vb; cv += .9) R.member([vx1 - .2, cv, 3.6], [vx1 - .2, cv, 4.5], .05, .05, Liron);
    R.asRoof(function () { R.facePoly([[[vx0, va], 6.6], [[vx0, vb], 6.6], [[vx1 + .3, vb], 6.0], [[vx1 + .3, va], 6.0]], R.L.tile('#7a2a22', 2, .25)); });
    R.member([vx1 + .35, va, 5.95], [vx1 + .35, vb, 5.95], .15, .15, Lbulb); R.member([vx1 + .1, va, 3.25], [vx1 + .1, vb, 3.25], .14, .14, Lbulb);
    R.box(vx0 + .1, VG, .2, 6, .3, 2.8, PI / 2, R.L.light('#ffd8a0', .9));   // the lit doors
    R.glow(vx1 + 2, VG, .3, 12, 7, PI / 2, '#ffcf8a', .35);
    // the smaller arch further south (pictures), no lettering read from them
    var V2 = -24, g2 = gable(V2, 9, HC, HC + 1.6, .9, Lmaroon, [4.2, 3.4]);
    R.box(g2 + .1, V2, HC + 2.2, 5, .2, 2.4, PI / 2, R.L.light('#ffcf7a', .55), Lred);
    R.canopy(O(K.rect(fu(V2) + 1.6, V2, 3.2, 8, 0)), 3.6, 4.2, { color: '#ffe0b0', soffit: 1.0, pool: .25 });
    // CASINO ENTERTAINMENT & DINING, on the upper storey between the arches (pictures)
    R.box(fu(-1) + .25, -1, 3.95, 20, .3, 1.5, PI / 2, R.L.paint('#2c2a22', .03), Lcream);
    R.sign(fu(-1) + .45, -1, 4.0, 19, 1.35, PI / 2, { name: 'CASINO ENTERTAINMENT & DINING', style: 'letters', color: '#ffd890', k: 1.6 });
    // ornate lamps along the walk
    for (var lv = -30; lv <= 56; lv += 10) { var lx = fu(lv) + 5.2;
      R.cyl(lx, lv, .12, 0, 4.2, 6, Liron); R.member([lx, lv - .7, 4.0], [lx, lv + .7, 4.0], .1, .1, Liron);
      R.box(lx, lv - .7, 4.05, .45, .45, .55, 0, Lbulb2); R.box(lx, lv + .7, 4.05, .45, .45, .55, 0, Lbulb2); R.box(lx, lv, 4.3, .5, .5, .6, 0, Lbulb2);
      R.glow(lx, lv, .25, 5, 5, 0, '#ffd8a0', .22); }
    R.glow(fu(10) + 3, 10, .3, 52, 6, PI / 2, '#ffc890', .2);

    /* ---- the walkway over Main Street to the California (part of the casino piece; its height assumed) ---- */
    var b0 = 51.0, b1 = 79.6, bv = -45.4, BW = 7.4, by0 = 6.0, by1 = 10.2;
    R.box((b0 + b1) / 2, bv, by0, b1 - b0, BW, by1 - by0, 0, R.facade('glass', { H: by1 - by0, lit: .7, albedo: '#5a6a7a', coat: .35, light: '#ffe2bc' }), R.L.roof(.4));
    R.box((b0 + b1) / 2, bv, by0 - .6, b1 - b0, BW + .4, .6, 0, Lcream, Lcream);
    R.box((b0 + b1) / 2, bv, by1, b1 - b0, BW + .6, .7, 0, Lcream, R.L.roof(.3));
    R.member([b0, bv - BW / 2 - .35, by1 + .2], [b1, bv - BW / 2 - .35, by1 + .2], .14, .14, Lbulb);
    R.member([b0, bv + BW / 2 + .35, by1 + .2], [b1, bv + BW / 2 + .35, by1 + .2], .14, .14, Lbulb);
    R.glow((b0 + b1) / 2, bv, .3, 16, 6, 0, '#ffd8a8', .12);

    var r = R.finish(); r.masks = masks;
    if (/[?&]lmstats=(1|e)\b/.test(location.search)) { var bad = 0; r.group.traverse(function (o) { var P = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (P) for (var k = 0; k < P.array.length; k++) if (!isFinite(P.array[k])) bad++; });
      console.log('LMSTATS L-main-street-station tris ' + r.stats.tris + ' calls ' + r.stats.calls + ' nan ' + bad); }
    return r;
  }
});
})();
