/* Las Vegas Diamond Arena (id 3603), Tourism, Planned. Picture: _photos/3603/hero.jpg (dusk aerial looking west across the
   Strip: the arena in front, Mandalay Bay to the left behind it, the Luxor pyramid to the right). */
VDMModels.define('3603', {
  name: 'Las Vegas Diamond Arena',
  archetype: 'arena',
  status: 'Planned',
  clear: 140,
  rot: 0,
  offset: [-28, 78],                // the site, north of Four Seasons Drive between the Strip and the point
  note: 'The renderings (the site\'s own, and the developer\'s aerial and street views shown on local TV) show an oval arena ' +
    'whose roof is a faceted crystal: a low dome of triangular LED panels glowing pink, violet, blue and white, on a tall ' +
    'flared ring of inverted glass triangles with white steel edges, over a round glazed concourse with a cantilevered ' +
    'terrace. The entrance is a deep V-shaped portal under the name, onto a wide plaza with curving terraced steps and ' +
    'planting. Reported: 21,212 seats, an 11 acre site at the north-east corner of the Strip and Four Seasons Drive ' +
    'across from Mandalay Bay, a 100,000 square foot ground level plaza, a private jet terminal south of Four Seasons ' +
    'Drive linked by tunnel (not modelled). Assumed: the oval 176 x 144 m at the concourse, the crown about 53 m; the ' +
    'plaza faces east as in the aerial (camera east of the site, looking west at Mandalay Bay and Luxor).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#e6dcff', material: { glass: '#2c3040', coat: .3, light: '#f0e8ff', podium: '#cfcdd6', stone: '#dcdae2' } });
    var PI = Math.PI, cx = -38, cy = -2, ax = 88, ay = 72, N = 16;
    var E = function (f, a) { return [cx + Math.cos(a) * ax * f, cy + Math.sin(a) * ay * f]; };
    function tri(A, B, C, L) {                                                     // one flat facet, facing away from the centre
      var P3 = [A, B, C].map(function (q) { return [q[0], q[2], -q[1]]; }), u = [0, 1, 2].map(function (k) { return P3[1][k] - P3[0][k]; }), v = [0, 1, 2].map(function (k) { return P3[2][k] - P3[0][k]; });
      var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map(function (x) { return x / l; });
      var m = [(P3[0][0] + P3[1][0] + P3[2][0]) / 3 - cx, (P3[0][1] + P3[1][1] + P3[2][1]) / 3 - 10, (P3[0][2] + P3[1][2] + P3[2][2]) / 3 + cy];
      if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = n.map(function (x) { return -x; });
      var ids = [A, B, C].map(function (q, k) { return R.M.v(q[0], q[2], q[1], n[0], n[1], n[2], k === 1 ? Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) : 0, k === 2 ? Math.hypot(C[0] - A[0], C[1] - A[1], C[2] - A[2]) : 0, typeof L === 'function' ? L(q, k) : L); });
      R.M.tri(ids[0], ids[1], ids[2], n[0], n[1], n[2]);
    }
    var Lsteel = R.L.concrete(.04, '#eeeef4');

    /* ---- the concourse: glazed, lit, with a terrace ring on top ---- */
    var pod = []; for (var i = 0; i < 64; i++) pod.push(E(1, i / 64 * 2 * PI));
    R.walls(pod, 0, 12, R.facade('glass', { H: 12, lit: .9, light: '#ffe6d0', albedo: '#262a36' }), 0);
    var podO = pod.map(function (p) { return [cx + (p[0] - cx) * 1.03, cy + (p[1] - cy) * 1.03]; });
    R.walls(podO, 11, 13.2, R.L.concrete(.12, '#d4d2da'), 11);
    R.paving(podO, { y: 13.15, kerb: false, size: .9, band: 12, color: '#c4bcb0' });
    R.walls(podO.map(function (p) { return [cx + (p[0] - cx) * 1.002, cy + (p[1] - cy) * 1.002]; }), 13.2, 14.3, R.L.light('#f2eeff', .45), 13.2);
    R.glow(cx, cy, .3, ax + 40, ay + 40, 0, '#c8a8ff', .14);

    /* ---- the crown: a flared ring of inverted glass triangles, then the faceted LED dome ---- */
    var rings = [[.74, 13.2], [.97, 31], [.97, 35], [.85, 43], [.61, 49], [.3, 52], [0, 53]];
    var Lg = R.L.glassRoof('#d8c4ff', .55);
    var cols = ['#ff4ec8', '#9a50ff', '#5870ff', '#ff36a8', '#c49aff', '#4c9cff', '#e070ff'];
    // the screen's colour as one flowing field over the dome (blue crown, violet and magenta sweeps, pale highlights), per vertex,
    // plus a small per-panel shift so the panels read apart, as in the renderings
    var fcache = {};
    var field = function (q, sh) { var a = Math.atan2(q[1] - cy, q[0] - cx), hh = (q[2] - 13) / 40;
      var t = Math.min(1, Math.max(0, .5 + .38 * Math.sin(a * 2 + hh * 3.1 + 1.3) + .2 * Math.sin(a * 5 - hh * 2) + sh)), up = Math.max(0, hh - .6) * 2;
      var c = t < .5 ? K.mixHex('#7a5cff', '#ff4ec8', t * 2) : K.mixHex('#ff4ec8', '#c8b8ff', (t - .5) * 2);
      c = K.mixHex(c, '#5a86ff', Math.min(1, up)); var k = Math.round(t * 16) + '|' + c;
      return fcache[k] || (fcache[k] = R.L.light(K.mixHex(c, '#f0eaff', .2 + .25 * Math.max(0, sh)), .42 + .22 * t)); };
    var face = function (i, r, j) { var sh = (R.rand() - .5) * .9; return function (q) { return field(q, sh); }; };
    for (var r = 0; r < rings.length - 1; r++) {
      var f0 = rings[r][0], h0 = rings[r][1], f1 = rings[r + 1][0], h1 = rings[r + 1][1];
      for (i = 0; i < N; i++) {
        var o0 = (r % 2) * .5, o1 = ((r + 1) % 2) * .5;
        var a = (i + o0) / N * 2 * PI, b = (i + 1 + o0) / N * 2 * PI, c = (i + o1) / N * 2 * PI, d = (i + 1 + o1) / N * 2 * PI;
        var A = E(f0, a).concat([h0]), B = E(f0, b).concat([h0]), C1 = E(f1, c).concat([h1]), D = E(f1, d).concat([h1]);
        var Lf = r === 0 ? Lg : face(i, r, 0);
        if (f1 === 0) { tri(A, B, [cx, cy, h1], Lf); R.member(A, [cx, cy, h1], .5, .5, Lsteel); continue; }
        if (r % 2 === 0) { tri(A, B, D, Lf); tri(A, D, C1, r === 0 ? Lg : face(i, r, 1)); }
        else { tri(A, B, C1, Lf); tri(B, D, C1, face(i, r, 2)); }
        // white steel along the facet edges
        R.member(A, B, .55, .55, Lsteel); R.member(A, C1, .55, .55, Lsteel); R.member(B, C1, .5, .5, Lsteel);
      }
    }

    /* ---- the entrance: a V portal under the name, glazed lobby, the plaza ---- */
    var ea = 0, ep = E(1.03, ea), Lv = R.L.concrete(.12, '#5a5866');
    R.facePoly([[[ep[0] + 1, ep[1] - 26], 13.2], [[ep[0] + 1, ep[1] - 4], 13.2], [[ep[0] + 16, ep[1] - 3], 0], [[ep[0] + 16, ep[1] - 6], 0]], Lv);
    R.facePoly([[[ep[0] + 1, ep[1] + 4], 13.2], [[ep[0] + 1, ep[1] + 26], 13.2], [[ep[0] + 16, ep[1] + 6], 0], [[ep[0] + 16, ep[1] + 3], 0]], Lv);
    R.box(ep[0] + 8, ep[1] - 15, 0, 16, 1.2, 13, 0, Lv, Lv); R.box(ep[0] + 8, ep[1] + 15, 0, 16, 1.2, 13, 0, Lv, Lv);
    R.walls([[ep[0] + 2, ep[1] - 14], [ep[0] + 2, ep[1] + 14]], 0, 11, R.facade('glass', { H: 11, lit: 1, light: '#fff0dc', albedo: '#202430' }), 0, 0, true);
    R.cap([[ep[0] + 1, ep[1] - 15], [ep[0] + 16, ep[1] - 15], [ep[0] + 16, ep[1] + 15], [ep[0] + 1, ep[1] + 15]], [], 12.8, R.L.light('#ffe2c4', .8), true);
    R.box(ep[0] + 8, ep[1], 12.8, 16, 31, 1.6, 0, R.L.concrete(.1, '#d6d4dc'), R.L.concrete(.04, '#9a98a2'));
    R.sign(ep[0] + 16.4, ep[1], 14.6, 30, 3.2, PI / 2, { name: 'Diamond Arena', k: 1.5, style: 'letters', mixed: true });
    R.glow(ep[0] + 22, ep[1], .3, 20, 28, 0, '#ffd8b0', .2);
    // the plaza: terraced steps down from the terrace on both sides, a wide paved forecourt glowing violet
    var plaza = K.orient([[ep[0] + 16, cy - 80], [ep[0] + 96, cy - 80], [ep[0] + 96, cy + 78], [ep[0] + 16, cy + 78], [ep[0] + 6, cy + 40], [ep[0] + 6, cy - 40]], true);
    R.paving(plaza, { size: 1.2, band: 15, color: '#c9c1b4' });
    R.glow(ep[0] + 52, cy, .25, 50, 70, 0, '#b48cff', .18);
    [-1, 1].forEach(function (sd) {
      for (var k = 0; k < 7; k++) { var x0 = ep[0] - 4 + k * 4.2, hk = 12.4 - k * 1.8;
        R.box(x0, cy + sd * 52, 0, 4.2, 24, Math.max(.4, hk), 0, R.L.concrete(.04, '#d6d0c4'), R.L.concrete(.14, '#cfc8bc')); }
      R.hedge([[ep[0] + 30, cy + sd * 64], [ep[0] + 90, cy + sd * 64]], 0, 2.5, 1);
    });
    for (var q = 0; q < 14; q++) { var px = ep[0] + 26 + (q % 7) * 10, py = cy + (q < 7 ? -1 : 1) * (24 + 6 * R.rand());
      R.member([px, py, 0], [px, py, 4.5], .14, .14, R.L.paint('#3a3a42', .02)); R.box(px, py, 4.5, .4, .4, .3, 0, R.L.light('#e8d8ff', 2.2), R.L.light('#e8d8ff', 2.2)); }
    R.trees([[ep[0] + 92, cy - 70], [ep[0] + 92, cy + 70], [ep[0] + 70, cy - 74], [ep[0] + 70, cy + 74], [cx, cy - ay - 22], [cx - 40, cy - ay - 14], [cx + 40, cy - ay - 14],
      [cx, cy + ay + 22], [cx - 40, cy + ay + 14], [cx + 40, cy + ay + 14], [cx - ax - 18, cy - 30], [cx - ax - 18, cy + 30]], 'palm', { h: 12 });
    R.treeRow([[cx - 100, cy - 88], [ep[0] + 96, cy - 88]], 13, 'tree', { h: 6 });

    /* ---- the Strip entrance on the west (the developer's street view shows a V portal facing the Boulevard) ---- */
    var wp = E(1.03, PI), Lv2 = R.L.concrete(.12, '#5a5866');
    R.facePoly([[[wp[0] - 1, wp[1] + 22], 13.2], [[wp[0] - 1, wp[1] + 3], 13.2], [[wp[0] - 13, wp[1] + 3], 0], [[wp[0] - 13, wp[1] + 6], 0]], Lv2);
    R.facePoly([[[wp[0] - 1, wp[1] - 3], 13.2], [[wp[0] - 1, wp[1] - 22], 13.2], [[wp[0] - 13, wp[1] - 6], 0], [[wp[0] - 13, wp[1] - 3], 0]], Lv2);
    R.walls([[wp[0] - 2, wp[1] + 12], [wp[0] - 2, wp[1] - 12]], 0, 11, R.facade('glass', { H: 11, lit: 1, light: '#fff0dc', albedo: '#202430' }), 0, 0, true);
    R.box(wp[0] - 7, wp[1], 12.8, 14, 26, 1.6, 0, R.L.concrete(.1, '#d6d4dc'), R.L.concrete(.04, '#9a98a2'));
    R.cap([[wp[0] - 14, wp[1] - 13], [wp[0] - 1, wp[1] - 13], [wp[0] - 1, wp[1] + 13], [wp[0] - 14, wp[1] + 13]], [], 12.75, R.L.light('#ffe2c4', .8), true);
    R.sign(wp[0] - 14.4, wp[1], 14.6, 26, 2.8, -PI / 2, { name: 'Diamond Arena', k: 1.5, style: 'letters', mixed: true });
    R.paving(K.orient([[wp[0] - 1, cy - 40], [wp[0] - 1, cy + 40], [cx - 116, cy + 30], [cx - 116, cy - 30]], true), { size: 1.2, band: 15, color: '#c9c1b4' });
    R.glow(wp[0] - 24, cy, .25, 26, 34, 0, '#c8a8ff', .08);
    R.trees([[cx - 112, cy - 34], [cx - 112, cy + 34], [cx - 100, cy - 38], [cx - 100, cy + 38]], 'palm', { h: 12 });

    /* ---- the site ---- */
    R.site(K.rect(0, 0, 270, 166, 0), { feather: 22 });
    return R.finish();
  }
});
