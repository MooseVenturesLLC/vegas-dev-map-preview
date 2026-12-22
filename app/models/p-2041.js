/* Majestic Plaza (id 2041), Tourism, Planned. Site pictures: _photos/2041/hero.jpg (an earlier design: a wave-roof pavilion
   named MAJESTIC PLAZA), _photos/2041/gallery-1.jpg (the current design at night: a row of shopfronts on a raised terrace
   with patterned and timber fronts and big LED billboards on their roofs, a lit ribbed canopy, the tower and its bronze
   shell entrance to the left). Research: the same view is one of the June 2025 Majestic renderings
   (_photos/1052/research/majestic_rendering2025_1.jpg); the aerial (majestic_rendering2025_3.jpg) shows the rest of the
   site. Facts: a restaurant and entertainment piazza at Convention Center Drive and Debbie Reynolds Drive. */
VDMModels.define('2041', {
  name: 'Majestic Plaza',
  archetype: 'restaurant and entertainment front with a piazza',
  status: 'Planned',
  clear: 40,
  rot: 0,
  note: 'Modelled on the 2025 rendering of the plaza front (the site\'s day picture shows an older pavilion design): a row ' +
    'of restaurant and shop fronts on a raised terrace along Convention Center Drive, each with its own front (patterned ' +
    'screen, timber, glass, pink lit glazing), large LED billboards standing on the roofs, a lit ribbed canopy over the ' +
    'middle, steps and desert planting at the kerb; behind it a piazza with a fountain, trees, string lights and two ' +
    'glass restaurant pavilions. Placed at the corner of Convention Center Drive and Debbie Reynolds Drive (the Guide\'s ' +
    'street data), east of the Majestic tower (id 1052, its own file). Assumed: fronts 14 m wide and 12 m high on a 1.5 m ' +
    'terrace, billboards 9 m high. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2bc', material: { glass: '#3a3a3e', coat: .3, stone: '#e8dcc6', podium: '#d8ccb6', light: '#ffe2bc' } });
    var PI = Math.PI;
    var y0 = 66, ter = 1.5;    // the front line (north face) and the terrace height
    var Lwh = R.L.concrete(.04, '#ece6da'), Lbz = R.L.paint('#a86a3a', .16, '#ffcf96');

    /* ---- the terrace and steps ---- */
    var terR = K.rect(49, y0 - 8, 74, 22, 0);
    R.walls(terR, 0, ter, R.L.concrete(.08, '#cfc6b6'), 0); R.paving(terR, { y: ter - .1, kerb: false, size: .9, color: '#c4b8a4' });
    for (var st = 0; st < 3; st++) R.box(70, y0 + 3.5 + st * .7, 0, 14, .7, ter - st * .5, 0, R.L.concrete(.06, '#d0c8b8'), R.L.concrete(.06, '#d0c8b8'));

    /* ---- the fronts: five bays, each its own facade, billboards on the roofs ---- */
    var fronts = [['screen', '#b89a70'], ['wave', '#d8cfc0'], ['lattice', '#8a6a48'], ['pink', '#e8b0b8'], ['timber', '#7a5434']];
    for (var i = 0; i < 5; i++) {
      var cx = 21 + i * 14, ring = K.rect(cx, y0 - 9, 13.6, 18, 0), f = fronts[i];
      R.walls(ring, ter, 12, R.facade('podium', { H: 10.5, color: '#ffe0b8' }), ter);
      R.cap(ring, [], 12, R.L.roof(.35));
      // the upper front: a decorated panel over a lit glass ground floor
      var L = f[0] === 'pink' ? R.L.light('#f4b8c0', .55) : f[0] === 'timber' ? R.L.paint(f[1], .14, '#ffcf96') : R.L.paint(f[1], .06, '#ffd8a8');
      R.box(cx, y0 + .15, ter + 4.6, 12.6, .3, 6.6, 0, L, L);
      if (f[0] === 'lattice' || f[0] === 'screen') for (var m = -5.5; m <= 5.5; m += 1.1) R.member([cx + m, y0 + .4, ter + 4.6], [cx + m, y0 + .4, ter + 11.2], .12, .2, Lbz);
      R.box(cx, y0 + .1, ter + .2, 12.6, .2, 4.1, 0, R.facade('glass', { H: 4, lit: .95, albedo: '#3a3a3e', light: '#ffd8a8' }));
      // billboard on two legs
      R.member([cx - 4, y0 - 4, 12], [cx - 4, y0 - 4, 14], .5, .5, Lwh); R.member([cx + 4, y0 - 4, 12], [cx + 4, y0 - 4, 14], .5, .5, Lwh);
      R.box(cx, y0 - 3.6, 14, 13, .8, 9 - (i % 2) * 1.5, 0, R.L.paint('#26262a', .02), R.L.paint('#26262a', .02));
      R.box(cx, y0 - 3.15, 14.3, 12.4, .05, 8.4 - (i % 2) * 1.5, 0, R.L.led(1, i % 2 ? '#ffe8d8' : '#dfe8ff', .7));
    }
    // the lit ribbed canopy over the middle bays
    R.surface(function (s, t) { var a = s * PI, x = 35 + 26 * s, h = 23 + 6 * Math.sin(a), y = y0 - 14 + 12 * t + 3 * Math.sin(a); return [x, y, h]; }, 16, 3, R.L.light('#ffe6c0', .5), { both: true });
    for (var r = 0; r <= 8; r++) { var xs = 35 + 26 * r / 8; R.member([xs, y0 - 14, 12], [xs, y0 - 2 + 3 * Math.sin(r / 8 * PI), 23 + 6 * Math.sin(r / 8 * PI)], .5, .6, Lbz); }
    R.glow(49, y0 + 6, .3, 40, 10, 0, '#ffd8a8', .2);

    /* ---- the piazza behind: paving, fountain, trees, string lights, two glass pavilions ---- */
    var pz = K.rect(70, 33, 38, 38, 0);
    R.paving(pz, { size: 1, band: 5, color: '#c8bca8' });
    R.pool(K.circle(70, 33, 4.5, 24), .14, { halo: .12 }); R.jets(70, 33, 2.8, .14, 8, 3);
    R.trees([[56, 20], [84, 20], [56, 46], [84, 46]], 'tree', { h: 6.5 });
    [[53, 18, 87, 48], [53, 48, 87, 18]].forEach(function (q) { R.member([q[0], q[1], 5.2], [q[2], q[3], 5.2], .06, .06, R.L.light('#ffd9a0', 1.6)); });
    [[53, 18], [87, 18], [53, 48], [87, 48]].forEach(function (q) { R.member([q[0], q[1], 0], [q[0], q[1], 5.4], .2, .2, R.L.paint('#3a3b3e', .02)); });
    R.tower(K.rect(70, 8, 22, 10, 0), 6, { facade: 'glass', kind: 'casino', lit: .85, albedo: '#3a3a3e', crown: 0, parapet: .5, plant: .2 });
    R.tower(K.rect(93, 33, 9, 24, 0), 6, { facade: 'glass', kind: 'casino', lit: .85, albedo: '#3a3a3e', crown: 0, parapet: .5, plant: .2 });
    [[70, 8, 24, 12], [93, 33, 11, 26]].forEach(function (q) { R.box(q[0], q[1], 6, q[2], q[3], .5, 0, Lwh, Lwh); });

    /* ---- the kerb planting ---- */
    R.trees([[14, y0 + 6], [30, y0 + 6], [52, y0 + 6], [84, y0 + 6]], 'tree', { h: 5, color: '#6a7038' });
    R.site(K.rect(55, 38, 92, 62, 0), { padColor: '#2a2622', feather: 12 });
    return R.finish();
  }
});
