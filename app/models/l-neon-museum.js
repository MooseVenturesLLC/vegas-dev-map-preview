/* Landmark: the Neon Museum, 770 North Las Vegas Boulevard: its visitor centre in the relocated lobby of the La Concha Motel
   (a three-lobed concrete shell by Paul Revere Williams, 1961, moved here in 2006, opened as the visitor centre in 2012), the
   building behind it, the main Neon Boneyard, the Neon Boneyard Park sign and the Silver Slipper sign on the boulevard.
   Not a project: no dot, no card, never selected. Placed by modules/landmarks.js. Local metres, x east, y north, round
   lng -115.1352, lat 36.1770 with the map's own rule (89,900 m a degree east, 111,000 m a degree north), rot 0.
   Sources (each read 2026-12-22) and what is assumed: models/notes-round-u.md, section "The Neon Museum". */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-neon-museum', {
  name: 'The Neon Museum',
  archetype: 'landmark: a museum of old signs round a 1961 concrete shell',
  lng: -115.1352, lat: 36.1770,
  clear: 4,
  rot: 0,
  note: 'Shapes and heights of the shell and the building behind it from the City of Las Vegas open data layer ' +
    'Downtown_Building_Heights (parcel 13927806001, 770 N Las Vegas Blvd, read 2026-12-22): the shell traced as three lobes of ' +
    '30 ft (9.1 m) round a low middle, a 22 ft piece and three 18 ft pieces behind. The museum\'s grounds, fences, the boneyard ' +
    'park and the place of every sign from OpenStreetMap (way 266824889 the museum, 543178410 the La Concha lobby, 543178405 the ' +
    'building behind, 266824890 the park, fences 543178406 and 543178407, and 26 sign points tagged tourism=artwork, read ' +
    '2026-12-22). Wikipedia (Neon Museum; La Concha Motel, read 2026-12-22): 2.27 acres, about 250 signs, the lobby moved in 2006 ' +
    'and opened as the visitor centre in 2012. The look from Wikimedia Commons pictures (looked at, not kept): the lobby in 2011 ' +
    '(white shell lobes rising to pointed arches, glass under each arch) and in 2018 at dusk (the Silver Slipper on its pole by ' +
    'the street, pink light up the lobes, the white building behind with a pale blue fascia), and the Neon Boneyard Park sign ' +
    '(2021). ASSUMED: the low middle of the shell (5.5 m) and the low points between lobes (3 m); how far the glass sits under ' +
    'the arches; the Silver Slipper\'s size (about 6 m long, its sole at 7.5 m); the park sign\'s size (9 m); every boneyard sign ' +
    'is drawn as an unnamed shape at its mapped place (sizes and colours assumed: no figure for any of them was found).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8d4', material: { stone: '#e8e4dc', glass: '#2e3a44', coat: .45, light: '#ffe2c6', podium: '#d8d2c6' } });
    var PI = Math.PI, masks = [];
    var Lshell = R.L.paint('#ebe7df', .03), Lrim = R.L.paint('#f2efe8', .06), Lrender = R.L.mat('whiteRender'), Lfascia = R.L.paint('#8cc7cc', .05);
    var Lglass = R.facade('glass', { H: 9, lit: .62, albedo: '#2c3844', coat: .5, light: '#ffe0c4' });
    var Lfence = R.L.mesh('#2a2c30', .7, .12), Lpost = R.L.paint('#2a2c30', .02), Lsteel = R.L.paint('#5a4a3e', .02);

    /* ---- the grounds: gravel in the boneyard, the museum's own outline (OpenStreetMap 266824889) ---- */
    var site = [[-26.3, 23.9], [-24.2, 24.6], [36.3, -6.1], [30.1, -19.8], [23.3, -28.3], [-10.2, -94.3], [-37.4, -79.9], [-6.2, -19.7], [-27.9, -8.4], [-38.6, -2.8]];
    R.pad(site, { color: '#a89c88', feather: 3, alpha: .5 });
    var park = [[-17.2, 41.4], [-13.2, 53.4], [-5.1, 60.4], [67.0, 61.9], [67.7, 31.0], [68.3, 26.4], [56.4, 20.0], [48.9, 10.7], [46.0, 7.8], [42.4, 7.5], [38.3, 8.7], [15.5, 20.7], [17.0, 22.4]];
    R.pad(park.slice(0, 4).concat([[16.2, 25.6], [-12.0, 42.6]]), { color: '#9a8e7c', feather: 2, alpha: .45 });
    // the boneyard fence (OpenStreetMap 543178407) and the park fence (543178406): dark steel pickets, 2.4 m (assumed)
    function fence(pts, h) { for (var i = 0; i + 1 < pts.length; i++) { var a = pts[i], b = pts[i + 1];
      R.surface(function (s, t) { return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, t * h]; }, 1, 1, Lfence, { both: true });
      R.member([a[0], a[1], 0], [a[0], a[1], h + .1], .12, .12, Lpost); } }
    fence([[-27.9, -8.4], [-6.2, -19.7], [-37.4, -79.9], [-10.2, -94.3], [33.2, -7.1], [7.4, 5.6]], 2.4);
    fence([[16.2, 25.6], [34.6, 61.0], [-2.6, 59.8], [-12.0, 42.6], [-6.8, 39.7], [-7.7, 38.2], [16.2, 25.6]], 1.8);

    /* ---- the La Concha shell: three lobes round a low middle (city outline, parcel 13927806001) ---- */
    var C0 = [-15.2, 1.0], HA = 5.5, HC = 30 * FT, HV = 3.0;
    var lobes = [
      [[-6.8, 6.9], [-6.6, 7.7], [-6.5, 8.6], [-6.6, 9.5], [-6.8, 10.4], [-7.2, 11.2], [-7.6, 12.0], [-8.2, 12.7], [-8.9, 13.3], [-10.4, 13.3], [-11.8, 13.2], [-13.2, 12.8], [-14.5, 12.3], [-15.7, 11.5]],
      [[-15.7, 11.5], [-16.5, 12.0], [-17.2, 12.5], [-18.1, 12.7], [-19.0, 12.9], [-19.9, 12.8], [-20.7, 12.7], [-21.6, 12.3], [-22.6, 11.2], [-23.5, 10.0], [-24.1, 8.6], [-24.6, 7.2], [-24.8, 5.7]],
      [[-24.8, 5.7], [-25.6, 4.7], [-26.3, 3.6], [-26.8, 2.4], [-27.2, 1.1], [-27.0, 0.0], [-26.7, -1.1], [-26.2, -2.1], [-25.5, -3.0], [-24.7, -3.8], [-23.8, -4.5]]];
    var ends = [[0, HV], [HV, HV], [HV, 0]];   // rim height at each lobe's two ends: the fan's ends come to the ground, the lobes meet low
    function along(pl) { var d = [0]; for (var i = 1; i < pl.length; i++) d.push(d[i - 1] + Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1])); return d; }
    lobes.forEach(function (pl, k) {
      var d = along(pl), L = d[d.length - 1], e0 = ends[k][0], e1 = ends[k][1];
      function rim(s) { var x = s * L, i = 1; while (i < pl.length - 1 && d[i] < x) i++; var f = (x - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1]);
        var p = [pl[i - 1][0] + (pl[i][0] - pl[i - 1][0]) * f, pl[i - 1][1] + (pl[i][1] - pl[i - 1][1]) * f];
        var lin = e0 + (e1 - e0) * s, h = lin + (HC - (e0 + e1) / 2) * (1 - Math.pow(2 * s - 1, 2)); return [p[0], p[1], h]; }
      // the shell: ruled from the low middle out to the rim, flaring up at the rim like a horn (both faces: it is seen from under)
      R.surface(function (s, t) { var q = rim(s), tt = Math.pow(t, 1.5); return [C0[0] + (q[0] - C0[0]) * t, C0[1] + (q[1] - C0[1]) * t, HA + (q[2] - HA) * tt]; }, 18, 8, Lshell, { both: true, roof: true });
      // the rim's thickness: a white edge along it
      for (var j = 0; j < 18; j++) { var a = rim(j / 18), b = rim((j + 1) / 18); R.member(a, b, .35, .3, Lrim); }
      // glass under the arch, set 1 m back from the rim toward the middle, to just under the shell
      R.surface(function (s, t) { var q = rim(.04 + s * .92), dx = C0[0] - q[0], dy = C0[1] - q[1], l = Math.hypot(dx, dy) || 1, top = Math.max(2.4, HA + (q[2] - HA) * Math.pow(1 - 1 / l, 1.5) - .3);
        return [q[0] + dx / l, q[1] + dy / l, t * top]; }, 16, 1, Lglass, { from: C0.concat([2]) });
      // pink light up the inside of the lobe (2018 picture)
      var m = rim(.5); R.glow((m[0] + C0[0] * 2) / 3, (m[1] + C0[1] * 2) / 3, .2, 4.5, 3.2, Math.atan2(m[1] - C0[1], m[0] - C0[0]), '#ff6fa0', .16);
    });
    masks.push([[-9.0, 5.0], [-7.5, 6.5], [-7.5, 9.2], [-9.2, 11.7], [-11.4, 12.9], [-13.5, 12.7], [-16.6, 11.2], [-19.6, 12.5], [-22.0, 12.5], [-24.5, 10.6], [-25.0, 8.5], [-26.8, 3.7], [-27.9, -.8], [-25.4, -4.0], [-20.8, -2.3], [-10.4, 4.1]].map(function (p) { return p; }));

    /* ---- the building behind the shell: white render, a pale blue fascia (city pieces of 22 and 18 ft) ---- */
    function box2(ring, h) { var r = K.orient(ring, true); R.walls(r, 0, h - .9, Lrender, 0); R.walls(r, h - .9, h, Lfascia, h - .9); R.cap(r, [], h, R.L.roof(.4)); }
    box2([[-8.2, 1.0], [-17.5, -5.4], [-19.7, -2.1], [-15.2, 1.0], [-9.8, 4.8], [-7.5, 1.5]], 22 * FT);
    box2([[-7.4, 0.0], [-13.6, -12.5], [-17.5, -5.4], [-8.2, 1.0]], 18 * FT);
    box2([[0.0, -.5], [-7.2, -15.1], [-13.6, -12.5], [-7.4, 0.0], [-6.2, 2.5]], 18 * FT);
    box2([[-7.2, -15.1], [0.0, -.5], [9.8, -5.4], [2.5, -20.0]], 18 * FT);
    // its glazed shopfront toward the boneyard entrance (lit), and three small roof units (21 ft pieces)
    R.walls([[2.5, -20.0], [9.8, -5.4]], .2, 3.2, R.facade('glass', { H: 3.2, lit: .8, albedo: '#2e3a44', coat: .3, light: '#ffe0c4' }), 0, 0, true);
    [[-6.3, -8.4], [-4.8, -2.5], [-8.8, -9.9]].forEach(function (p) { R.box(p[0], p[1], 18 * FT, 2.1, 1.4, 3 * FT, .45, R.L.paint('#b8b4ac', .02), R.L.roof(.4)); });
    masks.push([[-8.7, 1.6], [-10.4, 4.1], [-20.8, -2.3], [-19.3, -4.5], [-14.1, -11.9], [.8, -19.0], [7.2, -5.4], [-.3, -2.1]]);

    /* ---- the boneyard: every sign at its mapped place (OpenStreetMap), drawn as an unnamed shape (sizes and colours assumed) ---- */
    var PAL = ['#c8463c', '#e0b040', '#3e8fa8', '#e8e2d4', '#d86a98', '#d9803a', '#6a9a4a', '#b8bcc0', '#2f5f9a'];
    var signs = [[22.8, -25.6], [18.9, -2.8], [10.2, -29.3], [7.6, -37.2], [3.2, -48.4], [-3.5, -60.3], [25.0, -19.8], [-.4, -24.5], [.7, -35.2], [-14.2, -65.7],
      [9.4, -24.8], [13.2, -2.9], [3.6, -44.3], [-9.6, -38.2], [-5.7, -33.0], [-11.4, -86.6], [-20.7, -74.1], [.5, -10.3], [11.9, 1.6], [-18.4, -85.2], [-21.7, -85.6]];
    signs.forEach(function (p, i) {
      var rot = 63 * PI / 180 + (R.rand() - .5) * .9, w = 2.8 + R.rand() * 4.5, h = 1.6 + R.rand() * 2.8, top = 3.5 + R.rand() * 5.5, c = PAL[i % PAL.length], c2 = PAL[(i * 4 + 3) % PAL.length];
      var Lf = R.L.paint(c, .05), Lb = R.L.paint(c2, .04), kind = i % 4, ca = Math.cos(rot), sa = Math.sin(rot);
      if (kind === 0) {   // a panel on two posts
        R.box(p[0], p[1], top - h, w, .5, h, rot, Lf, Lb);
        [-1, 1].forEach(function (sd) { R.member([p[0] + ca * w * .3 * sd, p[1] + sa * w * .3 * sd, 0], [p[0] + ca * w * .3 * sd, p[1] + sa * w * .3 * sd, top - h], .22, .22, Lsteel); });
      } else if (kind === 1) {   // a tall blade standing on the ground
        R.box(p[0], p[1], 0, 1.1 + R.rand(), .6, top + 1.5, rot, Lf, Lb);
        R.box(p[0] + ca * 1.2, p[1] + sa * 1.2, top * .5, 2.2, .45, top * .45, rot, Lb, Lf);
      } else if (kind === 2) {   // letters laid along the ground, leaning on frames
        for (var q = 0; q < 4; q++) { var ox = (q - 1.5) * 1.6; R.box(p[0] + ca * ox, p[1] + sa * ox, 0, 1.3, .35, 1.6 + R.rand() * 1.2, rot + (R.rand() - .5) * .3, q % 2 ? Lf : Lb, Lb); }
      } else {   // a shaped sign high on a pole
        R.member([p[0], p[1], 0], [p[0], p[1], top - h * .6], .35, .35, Lsteel);
        R.box(p[0], p[1], top - h, w * .8, .6, h, rot, Lf, Lb);
        R.box(p[0] - sa * .35, p[1] + ca * .35, top - h * .7, w * .5, .3, h * .5, rot, Lb, Lb);
      }
      // the bulbs and tubes are mostly dark (the boneyard's signs are lit from outside on night tours): a few warm points only
      if (i % 3 === 0) R.box(p[0], p[1], top + .05, w * .6, .12, .12, rot, R.L.light('#ffd28a', .9));
    });
    // the boneyard's floodlights on poles (night tours): a few soft pools
    [[2, -30], [-8, -55], [14, -16], [-20, -78]].forEach(function (p) { R.member([p[0], p[1], 0], [p[0], p[1], 6.5], .15, .15, Lpost); R.glow(p[0], p[1], .15, 7, 7, 0, '#ffd9a8', .1); });

    /* ---- the Silver Slipper on its pole by the boulevard (OpenStreetMap node 5250961036; size assumed from the 2018 picture) ---- */
    var sx = -45.1, sy = 12.8, Lbulb = R.L.light('#ffd79a', 1.3), Lsilver = R.L.paint('#c4c8cc', .05);
    R.cyl(sx, sy, .9, 0, 1.3, 12, R.L.mat('concrete'));
    R.cyl(sx, sy, .28, 1.3, 7.6, 8, R.L.paint('#202226', .02));
    var sr = 63 * PI / 180, scx = Math.cos(sr), ssn = Math.sin(sr);
    function SP(u, h) { return [sx + scx * u, sy + ssn * u, h]; }
    R.member(SP(-2.6, 8.9), SP(-2.4, 7.4), .7, 1.0, Lsilver, true);                  // the heel
    R.member(SP(-2.4, 7.6), SP(2.9, 7.3), 1.6, .3, R.L.paint('#2d5b5e', .03), true); // the sole
    R.member(SP(-2.8, 10.6), SP(-1.2, 9.6), 1.5, 1.4, Lsilver, true);               // the back of the shoe
    R.member(SP(-1.2, 9.6), SP(2.8, 7.9), 1.6, 1.2, Lsilver, true);                 // the vamp down to the toe
    R.box(sx + scx * 1.4, sy + ssn * 1.4, 9.1, .8, .6, .6, sr, R.L.paint('#c9a24a', .06)); // the bow
    for (var b = 0; b < 14; b++) { var u = -2.8 + b * .42, hh = b < 4 ? 10.9 - b * .35 : 9.9 - (b - 4) * .24; R.box(sx + scx * u, sy + ssn * u, hh, .18, 1.7, .18, sr, Lbulb); }
    R.glow(sx, sy, 7.2, 4.5, 3, sr, '#ffd08a', .18);

    /* ---- the Neon Boneyard Park sign (OpenStreetMap node 5251003419; picture 2021; 9 m assumed) ---- */
    var nx = -2.0, ny = 50.8, nr = -27 * PI / 180, nc = Math.cos(nr), ns = Math.sin(nr);
    R.box(nx + nc * 1.6, ny + ns * 1.6, 0, 1.4, .7, 7.0, nr, R.L.mat('concrete'));
    for (var g = 0; g < 6; g++) R.member([nx - nc * 1.6, ny - ns * 1.6, 2.2 + g * 1.25], [nx + nc * 1.2, ny + ns * 1.2, 2.2 + g * 1.25], .1, .1, R.L.paint('#5a3a2a', .02));
    [-1.6, -.2, 1.2].forEach(function (u) { R.member([nx + nc * u, ny + ns * u, 2.0], [nx + nc * u, ny + ns * u, 9.0], .1, .1, R.L.paint('#5a3a2a', .02)); });
    var fx = Math.sin(nr), fy = -Math.cos(nr);   // the sign faces south-west, toward the boulevard and the car park
    [['N', -1.3, 7.6, '#ffe070'], ['E', -.1, 6.5, '#5ad0ff'], ['O', -1.1, 5.2, '#ff5a50'], ['N', .1, 3.9, '#ff5a50']].forEach(function (L4) {
      R.text([nx + nc * L4[1] + fx * .45, ny + ns * L4[1] + fy * .45, L4[2]], [nc, ns, 0], [0, 0, 1], 1.3, 1.25, { name: L4[0], style: 'letters', color: L4[3], k: 2.0 }); });
    R.text([nx + nc * .6 + fx * .5, ny + ns * .6 + fy * .5, 3.0], [nc, ns, 0], [0, 0, 1], 4.4, .5, { name: 'BONEYARD PARK', style: 'dark', color: '#eef4ff', k: 1.0 });
    R.box(nx + nc * .9 + fx * .2, ny + ns * .9 + fy * .2, 6.6, 1.2, .2, 1.2, nr + PI / 4, R.L.light('#ff4a3a', 1.4));

    /* ---- planting from the pictures: palms and a cypress by the lobby, desert shrubs; trees in the park ---- */
    R.palm(-33, 10, { h: 9 }); R.palm(-4, 14, { h: 8 });
    R.tree(-20, 15, { h: 5, r: .9 }); R.tree(-29, 2, { h: 4.5, r: .8 });
    [[5, 48], [22, 55], [40, 50], [55, 45], [12, 38]].forEach(function (p) { R.tree(p[0], p[1], { h: 5 + R.rand() * 2 }); });
    R.glow(-20, 4, .2, 12, 10, 0, '#ffd2b0', .06);

    var r = R.finish(); r.masks = masks.map(function (m) { return K.offset(K.orient(m, true), -1); });
    if (/[?&]lmstats=(1|u)\b/.test(location.search)) console.log('LMSTATS L-neon-museum tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
