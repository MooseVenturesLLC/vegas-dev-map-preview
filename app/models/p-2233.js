/* Las Vegas Academy Renovations (id 2233), Non-Tourism, Under Construction. Pictures: _photos/2233/hero.jpg (the new paseo
   at dusk: an orange-red gateway frame with the school name, tall slim light poles, a long planter of orange flowers with
   light sticks, beige stone halls either side), _photos/2233/gallery-1.jpg (an aerial of the campus plan: beige stone halls,
   later phases as blue glass ghosts, LVA letters on the corner lawn). */
VDMModels.define('2233', {
  name: 'Las Vegas Academy Renovations',
  archetype: 'campus renovation',
  status: 'Under Construction',
  clear: 0,
  rot: -28,
  note: 'A renovation of a campus that already stands: the city layer draws its buildings (in the street data they ring a ' +
    'courtyard at the map point, between 7th and 9th Streets). Modelled only what the work adds and what shows it is ' +
    'under way: in the courtyard, the new paseo of the hero picture (the orange-red gateway frame with the school name, ' +
    'pale paving, tall slim light poles, a long planter of orange flowers with light sticks, benches, trees), and the ' +
    'works: two tower cranes, scaffold on the two halls that face the courtyard, a hoist, hoarding, site lights, ' +
    'materials and machines, and a solid outline round the campus. The new halls and later phases of the aerial plan ' +
    'are not placed because the pictures do not fix where they stand against today\'s buildings. Assumed: courtyard ' +
    '36 x 58 m, gateway 22 m wide and 9 m high, existing halls about 12 m high; turned to the downtown grid (62 and 152 ' +
    'degree lines in the street data).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: 'stucco' });
    var uc = R.status === 'uc', i, PI = Math.PI;
    var cx0 = -12, cx1 = 24, cy0 = -14, cy1 = 44;                         // the courtyard between the halls

    /* ---- the paseo: paving, the gateway frame, light poles, the planter of orange flowers with light sticks ---- */
    R.cap(K.rect((cx0 + cx1) / 2, (cy0 + cy1) / 2, cx1 - cx0 - .6, cy1 - cy0 - .6, 0), [], .07, R.L.concrete(.03, '#a8a49a'));
    for (i = 0; i < 12; i++) R.cap(K.rect(-2 + (i % 2) * 10, cy0 + 4 + i * 4.6, 7, .3, 0), [], .09, R.L.concrete(.03, '#6c6a64'));
    var gy = cy0 + 6, gw = 24, gh = 9, Lor = R.L.concrete(.03, '#c4441c'), Lor2 = R.L.concrete(.03, '#a8381a');
    R.box(6 - gw / 2, gy, 0, 2.6, 2.6, gh, 0, Lor, Lor); R.box(6 + gw / 2, gy, 0, 2.6, 2.6, gh, 0, Lor2, Lor2);
    R.box(6, gy, gh - 2.6, gw + 2.6, 2.8, 2.6, 0, Lor, Lor2);
    R.sign(6, gy - 1.42, gh - 2.2, gw - 3, 1.6, 0, { name: 'Las Vegas Academy of the Arts', style: 'letters', mixed: true, color: '#ffe6c0', k: 1.2 });
    R.cap(K.rect(6, gy, gw - 1, 2.2, 0), [], gh - 2.62, R.L.light('#ffd9a8', .7), true);
    R.glow(6, gy, .2, 12, 5, 0, '#ffc88a', .2);
    // the long planter: dark stone kerb, orange flowers, light sticks; benches along its side
    var pl = K.rect(14, 16, 7, 34, 0);
    R.walls(pl, 0, .7, R.L.concrete(.03, '#4a4a4c'), 0); R.cap(K.offset(pl, .4), [], .7, R.L.leaf('#c46a1c', .45));
    R.walls(K.offset(pl, -.05), .02, .1, R.L.light('#f0f4ff', 1.2), 0);
    for (i = 0; i < 26; i++) { var sx = 14 + (R.rand() - .5) * 6, sy = 0 + R.rand() * 32; R.member([sx, sy, .7], [sx, sy, 2.4 + R.rand() * 1.4], .06, .06, R.L.light('#fff4e0', 1.6)); }
    for (i = 0; i < 4; i++) R.box(9.6, 4 + i * 8, 0, .6, 2.2, .5, 0, R.L.concrete(.03, '#6a5a48'));
    // tall slim light poles in two rows
    [-6, 4].forEach(function (x) { R.along([[x, cy0 + 2], [x, cy1 - 2]], 9).forEach(function (p) {
      R.member([x, p.y, 0], [x, p.y, 8.5], .22, .22, R.L.paint('#2c2c30', .03)); R.member([x, p.y, 8.5], [x, p.y, 10], .26, .26, R.L.light('#fff4e2', 2.0)); R.glow(x, p.y, .15, 6, 6, 0, '#ffe8c8', .14); }); });
    R.trees([[-8, 36], [20, 38], [-8, 4], [20, -6]], 'tree', { h: 7 });
    // light dots on the hall walls either side (the picture's lit facade pattern)
    [[cx0 + .3, 1], [cx1 - .3, -1]].forEach(function (w) { for (var r = 0; r < 4; r++) for (var c = 0; c < 10; c++) {
      var yy = cy0 + 6 + c * 4.6 + (r % 2) * 2.3, zz = 7 + r * .9; R.box(w[0] + w[1] * .1, yy, zz, .15, .25, .25, 0, R.L.light('#fff4e0', 1.4)); } });

    /* ---- the works: cranes, scaffold on the courtyard faces, hoist, hoarding, lights, machines ---- */
    if (uc) {
      R.scaffold([[cx0 - .1, cy0 + 2], [cx0 - .1, cy1 + 10]], 0, 13, { open: true, off: -1.2 });
      R.scaffold([[cx1 + .1, cy1 - 10], [cx1 + .1, cy0 + 2]], 0, 13, { open: true, off: -1.2 });
      R.crane(2, cy1 - 6, { y0: 0, h: 40, jib: 50, rot: -PI * .2 });
      R.crane(-30, -68, { y0: 0, h: 34, jib: 44, rot: PI * .3, color: '#d8d8d4' });
      R.hoist(cx1 + 1.6, 20, 0, 14, PI);
      R.hoarding([[cx0 + 2, cy1 - 1], [cx1 - 2, cy1 - 1]], { open: true, h: 2.4, spacing: 9 });
      R.hoarding([[-60, -66], [40, -66]], { open: true, h: 2.4, spacing: 12 });
      [[-58, -70], [38, -70], [110, 70], [-60, 70]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 13, aim: Math.atan2(15 - q[1], 6 - q[0]), k: .12 }); });
      for (i = 0; i < 6; i++) R.box(-40 + (i % 3) * 8, -78 - Math.floor(i / 3) * 4, 0, 6, 2.2, .9, 0, R.L.paint('#6e6052', .02), R.L.paint('#8c7a64', .02));
      R.machine('loader', 10, -74, .4); R.machine('truck', -10, -80, 0);
      R.box(-52, -82, 0, 9, 3, 2.8, 0, R.facade('glass', { H: 2.8, lit: .9, coat: .1, albedo: '#4a4a4a', light: '#fff0dc' }), R.L.roof(.5));   // site office
    }
    R.site([[-70, -90], [120, -90], [120, 80], [-70, 80]], { feather: 14 });
    return R.finish();
  }
});
