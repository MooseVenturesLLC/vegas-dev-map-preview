/* Police Substation, Northwest Las Vegas (id 2237), Non-Tourism, Under Construction. No picture is published.
   Research (notes-I.md): city of Las Vegas release: "9735 Hualapai Way (near the corner of Hualapai and Grand Teton
   Drive)", a "13,300-square-foot building", "a two-acre park will be built adjacent to the substation" with "three picnic
   pavilions, a skate park, walking trail and a playground", groundbreaking October 29, 2025, completion "by early 2027";
   architect Simpson Coulter Design Studio, contractor CORE Construction. No rendering was found. */
VDMModels.define('2237', {
  name: 'Police Substation - Northwest Las Vegas',
  archetype: 'civic building with a public park',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'The map\'s own data already holds the substation building in the north-east corner of the site, inside its loop ' +
    'drive by Hualapai Way and Grand Teton Drive, so the model does not draw it again (clear 0 keeps it and the homes to ' +
    'the south): it adds the substation\'s flag poles, radio mast, the fenced secure yard and its work lights, and the ' +
    'two-acre park on the empty ground around the map point, as the release lists it: three picnic pavilions, a skate park ' +
    'of pale concrete bowls, a walking loop, and a playground under shade sails. With completion due early 2027, the park ' +
    'is shown nearly finished: young trees, fresh turf, one loader and a pallet stack left, hoarding on one side. Layout ' +
    'and sizes are assumed; no design has been published.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8cc', material: { stone: '#c9b28e', glass: '#2c3a46', coat: .3, light: '#ffe6c8' } });
    var PI = Math.PI, uc = R.status === 'uc', i;
    var Lcon = R.L.concrete(.05, '#c8c2b6');

    /* ---- at the substation (drawn by the map): flag poles, the radio mast, the secure yard fence ---- */
    [[2, 60], [2, 64], [2, 68]].forEach(function (q, k) { R.member([q[0], q[1], 0], [q[0], q[1], 10], .12, .12, R.L.paint('#d8d8d8', .05));
      R.box(q[0] + .8, q[1], 8.6, 1.6, .04, 1.0, 0, R.L.paint(['#1e3a8a', '#c8102e', '#e8e4dc'][k], .05), R.L.paint(['#1e3a8a', '#c8102e', '#e8e4dc'][k], .05)); });
    R.member([78, 108, 0], [78, 108, 24], .9, .9, R.L.lattice('#b8bcc0', .3, .9));
    R.box(78, 108, 24, .4, .4, .35, 0, R.L.red(3, 1.4), R.L.red(3, 1.4));
    R.walls(K.orient([[70, 40], [96, 40], [96, 115], [70, 115]], true), 0, 2.4, R.L.lattice('#9a9ea2', .15, .5), 0);

    /* ---- the park ---- */
    var pk = K.rect(0, 0, 124, 68, 0);
    R.grass(K.rect(-8, 4, 76, 40, 0), [], .12);
    var loop = []; for (i = 0; i <= 44; i++) { var a = i / 44 * 2 * PI; loop.push([-8 + Math.cos(a) * 46, 4 + Math.sin(a) * 26]); }
    R.ribbon(loop, 2.8, .16, R.L.concrete(.04, '#d0c8b6'));
    // the skate park: a pale slab with two sunken bowls, a ledge and a rail
    var sx = 44, sy = -12;
    R.cap(K.rect(sx, sy, 30, 22, 0), [K.orient(K.circle(sx - 6, sy, 5.5, 16), false), K.orient(K.circle(sx + 7, sy + 3, 4.5, 16), false)], .4, Lcon);
    R.walls(K.rect(sx, sy, 30, 22, 0), 0, .4, Lcon, 0);
    [[sx - 6, sy, 5.5], [sx + 7, sy + 3, 4.5]].forEach(function (q) { R.lathe(q[0], q[1], [[q[2], .4], [q[2] * .7, -1.0], [.1, -1.6]], 16, R.L.concrete(.04, '#aaa398')); });
    R.box(sx + 2, sy - 8.5, .4, 12, 1, .5, 0, Lcon, Lcon); R.member([sx - 10, sy + 8, .9], [sx + 4, sy + 8, .9], .08, .08, R.L.paint('#d0d0cc', .1));
    // three picnic pavilions: steel roofs on four posts, tables under them
    [[-46, -20], [-30, 24], [26, 24]].forEach(function (q) {
      R.box(q[0], q[1], 3.2, 10, 7, .35, 0, R.L.paint('#2e5a7a', .1), R.L.paint('#3a6a8a', .1));
      [[-4.2, -2.8], [4.2, -2.8], [-4.2, 2.8], [4.2, 2.8]].forEach(function (c) { R.member([q[0] + c[0], q[1] + c[1], 0], [q[0] + c[0], q[1] + c[1], 3.2], .2, .2, R.L.paint('#3a3c40', .04)); });
      R.cap(K.rect(q[0], q[1], 11, 8, 0), [], .14, Lcon);
      [-2, 2].forEach(function (d) { R.box(q[0] + d, q[1], 0, 2.2, .9, .75, 0, R.L.concrete(.05, '#9a9288'), R.L.concrete(.05, '#9a9288')); });
    });
    // the playground: soft blue surface, play towers, three coloured shade sails
    var pg = [-10, -16];
    R.cap(K.circle(pg[0], pg[1], 12, 20), [], .15, R.L.concrete(.03, '#4a6a8a'));
    R.box(pg[0] - 3, pg[1], 0, 3, 3, 3.2, .3, R.L.paint('#d8a020', .1), R.L.paint('#c83a20', .1)); R.box(pg[0] + 4, pg[1] - 3, 0, 2.5, 2.5, 2.4, .3, R.L.paint('#2a7ab8', .1), R.L.paint('#2a7ab8', .1));
    [['#c83a28', 0], ['#2a6ab8', 2.1], ['#e0b030', 4.2]].forEach(function (sl) { var a = sl[1], cx = pg[0] + Math.cos(a) * 4.5, cy = pg[1] + Math.sin(a) * 4.5, Ls = R.L.paint(sl[0], .18);
      var A = [cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 6.5, 5.2], B = [cx + Math.cos(a + 2.2) * 6.5, cy + Math.sin(a + 2.2) * 6.5, 4.0], Cc = [cx + Math.cos(a - 2.2) * 6.5, cy + Math.sin(a - 2.2) * 6.5, 4.4];
      R.surface(function (s, t) { return [A[0] + (B[0] - A[0]) * s + (Cc[0] - A[0]) * t * (1 - s), A[1] + (B[1] - A[1]) * s + (Cc[1] - A[1]) * t * (1 - s), A[2] + (B[2] - A[2]) * s + (Cc[2] - A[2]) * t * (1 - s) - .4 * Math.sin(PI * s) * Math.sin(PI * t)]; }, 3, 3, Ls, { both: true });
      [A, B, Cc].forEach(function (p) { R.member([p[0], p[1], 0], [p[0], p[1], p[2]], .15, .15, R.L.paint('#d0d0cc', .05)); }); });
    // young trees round the loop and the edges, desert planting
    R.along(loop, 14).forEach(function (p, k) { var o = k % 2 ? 4 : -4; R.tree(p.x - Math.sin(p.rot) * o, p.y + Math.cos(p.rot) * o, { h: 4 + R.rand() * 1.5, color: '#55703a' }); });
    for (i = 0; i < 20; i++) R.tree(-60 + R.rand() * 120, -33 + (i % 2) * 66 + (R.rand() - .5) * 4, { h: 1.6 + R.rand(), color: '#6a7040' });
    [[54, 10], [-56, 10]].forEach(function (q) { R.member([q[0], q[1], 0], [q[0], q[1], 9], .2, .2, R.L.paint('#55565a', .02)); R.box(q[0], q[1], 9, 1.2, .5, .25, 0, R.L.light('#fff0dc', 1.4), R.L.light('#fff0dc', 1.4)); });

    if (uc) {   // the last weeks of work
      R.machine('loader', 52, 22, 2.6);
      for (i = 0; i < 4; i++) R.box(58 + (i % 2) * 1.4, 26 + Math.floor(i / 2) * 1.4, 0, 1.2, 1.2, 1.0, 0, R.L.paint('#b89a6a', .05), R.L.paint('#c8aa7a', .05));
      R.hoarding([[-62, -34], [62, -34]], { open: true, h: 1.9, spacing: 12, color: '#2a3a5a' });
    }
    R.site(pk, { pad: false, halo: .08 });
    return R.finish();
  }
});
