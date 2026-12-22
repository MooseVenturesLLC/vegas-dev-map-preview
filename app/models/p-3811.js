/* Netflix House (id 3811), Tourism, Planned. Picture: _photos/3811/hero.jpg (the front at dusk: a curved stone-coloured
   facade, a tall recess in the middle filled with a colourful show graphic between two pylons, a tilted red glass box
   for the entrance, the name in red on the right, trees along the sidewalk). */
VDMModels.define('3811', {
  name: 'Netflix House',
  archetype: 'entertainment venue',
  status: 'Planned',
  clear: 70,
  rot: 0,
  note: 'The rendering shows a wide, gently concave facade of warm stone-coloured panels, a row of square windows along ' +
    'the top and deep square recesses below on one wing; in the middle two plain pylons, lit on their inner edges, ' +
    'frame a tall recess filled with a colourful graphic from the shows; in front of it the entrance is a big tilted box ' +
    'of red glass with a glazed door; NETFLIX in red letters with HOUSE under it on the right wing; trees and bollard ' +
    'lights along the sidewalk. Assumed: the front about 96 m wide and 22 m high, the pylons 27 m, the block about ' +
    '60 m deep, facing west to the Strip on the lot east of the Boulevard.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8d2', material: { stone: '#cdbca8', light: '#ffe4c8', podium: '#c8b8a4' } });
    var PI = Math.PI, H = 22, M = R.M;
    var Lst = R.facade('stone', { H: H, lit: 'blank', wash: 1.1, albedo: '#cbb8a2', fb: 0 }), Ldk = R.L.paint('#3a3c44', .03);
    // the front: an arc concave to the west, centre of curvature in the street
    var cC = [-150, -4], rad = 112, half = .44, n = 20, front = [];
    for (var i = 0; i <= n; i++) { var a = -half + 2 * half * i / n; front.push([cC[0] + Math.cos(a) * rad, cC[1] + Math.sin(a) * rad]); }
    var body = K.orient(front.concat([[30, front[n][1]], [30, front[0][1]]]), true);
    R.walls(K.orient(body, true), 0, H, Lst, 0);
    R.cap(body, [], H, R.L.roof(.35));
    R.walls(K.offset(K.orient(body, true), .45).slice().reverse(), H, H + 1, R.facade('plain', { H: 1, albedo: '#5e5c58' }), H);
    R.plant(K.offset(K.orient(body, true), 3), [], H, { density: .6, skylights: 2 });
    // a point on the front at angle a, pushed out by d, at height h
    var F = function (a, d) { return [cC[0] + Math.cos(a) * (rad - d), cC[1] + Math.sin(a) * (rad - d)]; };
    function win(a, h0, w, h, L, d) { var p0 = F(a - w / 2 / rad, d), p1 = F(a + w / 2 / rad, d); R.walls([p1, p0], h0, h0 + h, L, h0, 0, true); }
    // the top row of square windows across both wings, deep recesses below on the north wing
    for (i = 0; i < 26; i++) { var aa = -half + .03 + (2 * half - .06) * (i + .5) / 26; if (Math.abs(aa) < .1) continue;
      win(aa, 16.4, 3.4, 3.2, R.rand() < .25 ? R.L.light('#ffd0a0', .4) : Ldk, .06); }
    for (i = 0; i < 5; i++) win(.14 + i * .055, 8.5, 4.4, 4.2, R.L.paint('#4a4038', .03), .06);

    /* ---- the middle: two pylons, the graphic in the recess ---- */
    [-.072, .072].forEach(function (a) { var p = F(a, 1.5), ang = a + PI / 2;
      R.box(p[0], p[1], 0, 8, 7, 27, ang, R.facade('stone', { H: 27, lit: 'blank', wash: 1.3, albedo: '#cfbca6', fb: 0 }), R.L.roof(.3));
      var e = F(a + (a < 0 ? 1 : -1) * 4.1 / rad, 4.6); R.member([e[0], e[1], 1], [e[0], e[1], 26.5], .25, .4, R.L.light('#fff0dc', 2.2)); });
    var cols = ['#ff3a6a', '#3ab0ff', '#ffd040', '#9a4cff', '#2ad0a0', '#ff7a2a', '#1a1a3a', '#e8e8ff'];
    var g0 = F(-.05, .4), g1 = F(.05, .4);
    for (var gx = 0; gx < 8; gx++) for (var gy = 0; gy < 12; gy++) {
      var t0 = gx / 8, t1 = (gx + 1) / 8, x0 = g0[0] + (g1[0] - g0[0]) * t0, y0 = g0[1] + (g1[1] - g0[1]) * t0, x1 = g0[0] + (g1[0] - g0[0]) * t1, y1 = g0[1] + (g1[1] - g0[1]) * t1;
      R.walls([[x1, y1], [x0, y0]], 8 + gy * 1.55, 9.55 + gy * 1.55, R.L.light(cols[Math.floor(R.rand() * cols.length)], .35 + .4 * R.rand()), 5, 0, true); }
    R.glow(F(0, 8)[0], F(0, 8)[1], .3, 18, 14, 0, '#ffd0e0', .12);

    /* ---- the entrance: a tilted box of red glass ---- */
    var ec = F(0, 6), tilt = .24, bw = 21, bh = 13, bd = 6;
    function ep(u, v, w) { var cu = Math.cos(tilt), su = Math.sin(tilt), uu = u * cu - w * su, ww = u * su + w * cu;     // tilted in the facade plane
      return [ec[0] - v, ec[1] - uu, 7 + ww]; }
    var Lr = R.L.light('#ff1a28', .7), Lr2 = R.L.light('#c80c18', .45);
    function q(A, B, C, D, L) { var P3 = [A, B, C, D], nx = 0, u = [B[0] - A[0], B[2] - A[2], -(B[1] - A[1])], v = [D[0] - A[0], D[2] - A[2], -(D[1] - A[1])];
      var nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(nn[0], nn[1], nn[2]) || 1; nn = nn.map(function (x) { return x / l; });
      var m = [(A[0] + C[0]) / 2 - ec[0], (A[2] + C[2]) / 2 - 7, -((A[1] + C[1]) / 2 - ec[1])]; if (nn[0] * m[0] + nn[1] * m[1] + nn[2] * m[2] < 0) nn = nn.map(function (x) { return -x; });
      var ids = P3.map(function (p, k) { return M.v(p[0], p[2], p[1], nn[0], nn[1], nn[2], (k === 1 || k === 2) ? 1 : 0, k > 1 ? 1 : 0, L); }); M.quad(ids[0], ids[1], ids[2], ids[3], nn[0], nn[1], nn[2]); nx++; }
    var c = [ep(-bw / 2, -bd / 2, -bh / 2), ep(bw / 2, -bd / 2, -bh / 2), ep(bw / 2, bd / 2, -bh / 2), ep(-bw / 2, bd / 2, -bh / 2),
      ep(-bw / 2, -bd / 2, bh / 2), ep(bw / 2, -bd / 2, bh / 2), ep(bw / 2, bd / 2, bh / 2), ep(-bw / 2, bd / 2, bh / 2)];
    q(c[4], c[5], c[1], c[0], Lr2); q(c[5], c[6], c[2], c[1], Lr2); q(c[6], c[7], c[3], c[2], Lr);
    for (var gl = 1; gl < 6; gl++) { R.member(ep(-bw / 2 + bw * gl / 6, bd / 2 + .1, -bh / 2), ep(-bw / 2 + bw * gl / 6, bd / 2 + .1, bh / 2), .15, .15, R.L.light('#ff8a90', .9));
      if (gl < 4) R.member(ep(-bw / 2, bd / 2 + .1, -bh / 2 + bh * gl / 4), ep(bw / 2, bd / 2 + .1, -bh / 2 + bh * gl / 4), .15, .15, R.L.light('#ff8a90', .9)); } q(c[7], c[4], c[0], c[3], Lr2); q(c[4], c[7], c[6], c[5], Lr2);
    R.walls([F(-.025, 9.1), F(.025, 9.1)].reverse(), 0, 4, R.facade('glass', { H: 4, lit: 1, light: '#ffe0d0', albedo: '#1a1416' }), 0, 0, true);
    R.glow(ec[0] - 8, ec[1], .3, 22, 20, 0, '#ff3040', .22);

    /* ---- the name on the south wing ---- */
    var sp = F(-.27, .3), sr = -.27 - PI / 2;
    R.sign(sp[0], sp[1], 12.2, 30, 4.6, sr, { name: 'NETFLIX', k: 1.6, color: '#ff1a24', style: 'letters' });
    R.sign(sp[0], sp[1], 8.6, 17, 2.8, sr, { name: 'HOUSE', k: 1.3, color: '#fff4ec', style: 'letters' });

    /* ---- the sidewalk: trees, bollard lights ---- */
    R.cap(K.orient(front.map(function (p) { return [p[0], p[1]]; }).concat([[-60, front[n][1]], [-60, front[0][1]]]).reverse(), true), [], .06, R.L.concrete(.1, '#a8a092'));
    [-.36, -.3, -.2, .2, .3, .36].forEach(function (a) { var p = F(a, 14); R.tree(p[0], p[1], { h: 7.5 }); });
    for (i = 0; i < 12; i++) { var p2 = F(-.4 + i * .073, 5); R.box(p2[0], p2[1], 0, .3, .3, 1, 0, R.L.light('#fff2e0', 1.4), R.L.light('#fff2e0', 1.4)); }
    R.site(K.rect(-14, -4, 120, 104, 0), { feather: 14, padColor: '#25221f' });
    return R.finish();
  }
});
