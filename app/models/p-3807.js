/* Heart-Shaped Resort at Former SkyVue Site (id 3807), Tourism, Planned. Picture: _photos/3807/hero.jpg (dusk view from
   across the Strip, looking east toward the airport: the heart in front of the hotel tower, the two tall white columns
   left of it, restaurant pavilions and a green vaulted arcade along the Strip, a parking structure to the right). */
VDMModels.define('3807', {
  name: 'Heart-Shaped Resort at Former SkyVue Site',
  archetype: 'resort',
  status: 'Planned',
  clear: 160,
  rot: 0,
  note: 'The rendering shows a wide white hotel slab with pink-lit floor lines, and in front of it a giant heart, a chrome ' +
    'frame round a screen of red and orange silk, its point resting on the casino podium. Left of it stand the two square ' +
    'concrete columns left from the SkyVue wheel (they stand on the lot today), the northern one carrying a round glass ' +
    'restaurant. Along the Strip: low restaurant pavilions and a vaulted arcade of green screens (the covered pedestrian ' +
    'plaza) leading to the casino; to the south a long parking structure. From the county approval as reported: 29 ' +
    'stories, 752 rooms, 317 feet, the restaurant 265 feet up on the old towers, a garage over the drainage channel. So ' +
    'the slab is 97 m, the restaurant at 81 m. Assumed: slab 140 x 24 m, heart about 100 m wide and 92 m tall, columns ' +
    '92 and 100 m, podium 16 m, arcade 128 m long; the front faces the Strip to the west.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe0e8', material: { stone: '#f0ece8', light: '#ffe2ec', podium: '#d2cac4' }, street: [[-116, -200], [-116, 200]] });
    var PI = Math.PI, M = R.M;
    // a flat polygon in the vertical plane x = x0 (a ring of [y, h]), facing west (-x) or east
    function vPoly(x0, ring, L, west) {
      var n = west ? [-1, 0, 0] : [1, 0, 0];
      K.triangulate(ring, []).forEach(function (t) { var Lt = typeof L === 'function' ? L(t) : L;
        var ids = t.map(function (p) { return M.v(x0, p[1], p[0], n[0], n[1], n[2], -p[0], p[1], Lt); }); M.tri(ids[0], ids[1], ids[2], n[0], n[1], n[2]); });
    }

    /* ---- the casino podium and the hotel slab ---- */
    var podH = 16;
    R.tower(K.rect(22, 0, 96, 170, 0), podH, { facade: 'podium', frontage: .5, plant: .3, parapet: 1, color: '#ffd2c0', albedo: '#e6e1d8', roof: 'none' });
    R.box(-28.5, 0, 9.2, 5, 172, .9, 0, R.L.mat('whiteRender'), R.L.mat('whiteRender'));                   // the white canopy over the casino front
    R.cap(K.rect(-28.5, 0, 4.9, 171.8, 0), [], 9.15, R.L.light('#ffe6cc', .6), true);
    R.glow(-32, 0, .3, 10, 80, 0, '#ffd8b0', .14);
    R.cap(K.rect(22, 0, 95, 169, 0), [], podH + .05, R.L.mat('concrete'));
    // the slab: gently curved in plan, its ends turned back, pale with pink floor lines
    var sl = [], sr = [], i;
    for (i = 0; i <= 14; i++) { var y = -70 + 140 * i / 14, bow = 6 * (1 - Math.pow(y / 70, 2)); sl.push([40 - bow, y]); sr.push([64 - bow, y]); }
    var slab = K.orient(sl.concat(sr.reverse()), true), sTop = 97;
    R.tower(slab, sTop, { base: podH, facade: 'stone', style: 1, lit: .32, crown: 4, parapet: 1.4, color: '#ffb8d0', albedo: '#f2eeea', wash: 1.2, plant: .3 });
    for (var f = podH + 6.6; f < sTop - 2; f += 6.6) R.walls(sl.map(function (p) { return [p[0] - .35, p[1]]; }).reverse(), f, f + .35, R.L.light('#ff9ec4', 1.1), f, 0, true);

    /* ---- the heart: a chrome frame round a red silk screen, point on the podium ---- */
    var hx = 24, hs = 3.15, hy0 = podH + 3 + 17 * hs, heart = [];
    for (i = 0; i < 72; i++) { var t = i / 72 * 2 * PI, X = 16 * Math.pow(Math.sin(t), 3), Y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      heart.push([X * hs, hy0 + Y * hs]); }
    heart = K.orient(K.clean(heart), true);
    var inner = K.offset(heart, 3.2);
    // the screen: red and orange silk, folds as facets of different light (subdivided so the folds are small)
    var silk = ['#7a0a06', '#b01408', '#e0280c', '#ff5014', '#ff7a2a', '#c81a0a'], fine = [];
    K.triangulate(inner, []).forEach(function (t) { (function sub(a, b, c, d) {
      var l = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(c[0] - a[0], c[1] - a[1]));
      if (l < 6 || d > 6) { fine.push([a, b, c]); return; }
      var ab = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], bc = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], ca = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2];
      sub(a, ab, ca, d + 1); sub(ab, b, bc, d + 1); sub(ca, bc, c, d + 1); sub(ab, bc, ca, d + 1); })(t[0], t[1], t[2], 0); });
    // silk folds: a smooth field of light per vertex, dark crimson in the folds, hot orange on the crests
    var fold = function (y, h) { var u = y * .06 + h * .085, v = h * .05 - y * .04;
      var f = .5 + .3 * Math.sin(u * 2.4 + Math.sin(v * 1.9) * 2.2) + .14 * Math.sin(u * 5.1 - v * 1.3) + .08 * Math.sin(v * 7.3 + u); return Math.max(0, Math.min(1, f)); };
    var lookAt = {}, silkL = function (y, h) { var f = Math.round(fold(y, h) * 24) / 24; if (!lookAt[f]) lookAt[f] = R.L.light(K.mixHex(f < .5 ? '#4a0604' : '#c81808', f < .5 ? '#c81808' : '#ff5a1c', f < .5 ? f * 2 : f * 2 - 1), .3 + .5 * f); return lookAt[f]; };
    fine.forEach(function (t) { var ids = t.map(function (p) { return M.v(hx - 1.5, p[1], p[0], -1, 0, 0, p[0], p[1], silkL(p[0], p[1])); }); M.tri(ids[0], ids[1], ids[2], -1, 0, 0); });
    vPoly(hx + 2.5, heart.map(function (p) { return [p[0], p[1]]; }), R.L.concrete(.04, '#c8c6cc'), false);
    // the frame: a thick polished band, lit pink on its inner edge
    for (i = 0; i < heart.length; i++) { var a = heart[i], b = heart[(i + 1) % heart.length], c = inner[i], d = inner[(i + 1) % inner.length];
      R.member([hx, a[0], a[1]], [hx, b[0], b[1]], 4.2, 2.6, R.L.concrete(.04, '#eceef4'));
      R.member([hx - 1.6, c[0], c[1]], [hx - 1.6, d[0], d[1]], .5, .5, R.L.light('#ff8cc0', 1.6)); }
    R.glow(hx - 20, 0, podH + .3, 40, 60, 0, '#ff6040', .14);
    R.glow(hx - 60, 0, .3, 50, 70, 0, '#ff7050', .1);

    /* ---- the two SkyVue columns, the pod on the north one ---- */
    var Lc = R.L.concrete(.04, '#f6f4f0');
    [[-14, 98, 92], [-10, 72, 100]].forEach(function (q, k) {
      R.lathe(q[0], q[1], [[6.2, 0], [5.2, q[2] * .5], [4, q[2] - 3], [4.6, q[2] - 2.6], [4.6, q[2]], [.1, q[2] + .05]], 4, Lc, PI / 4);
      R.glow(q[0], q[1], .3, 14, 14, 0, '#fff2ea', .2);
      if (k === 0) { var y0 = 81 - 3;
        R.lathe(q[0], q[1], [[3, y0 - 3], [11, y0], [12, y0 + 3], [10.5, y0 + 7.5], [4, y0 + 9.5], [.2, y0 + 10]], 24, R.L.glassRoof('#ffe8d0', .55));
        R.cyl(q[0], q[1], 12.2, y0 + 2.2, y0 + 3, 24, R.L.light('#fff2e4', 1.4)); }
    });

    /* ---- along the Strip: restaurant pavilions, the green arcade ---- */
    [[-82, 56, 28, 24, 8], [-82, 26, 22, 20, 10], [-46, 70, 30, 22, 7], [-82, -32, 26, 22, 9], [-82, -64, 28, 24, 7], [-46, -60, 26, 26, 10]].forEach(function (p) {
      var ring = K.rect(p[0], p[1], p[2], p[3], 0);
      R.tower(ring, p[4], { facade: 'podium', frontage: .6, plant: 0, parapet: 0, color: '#ffc890', albedo: '#a8714e', roof: 'none' });
      R.cap(K.offset(ring, -2.6), [], p[4] - .1, R.L.light('#ffcf9a', .5), true);                       // lit soffit of the eaves
      R.walls(K.offset(ring, -2.6), p[4] - .1, p[4] + .5, R.L.timber('#7a5238'), p[4] - .1);          // the timber fascia
      R.asRoof(function () { R.hip(p[0], p[1], p[2] + 5.2, p[3] + 5.2, 0, p[4] + .5, Math.min(p[2], p[3]) * .16, R.L.tile('#5e3428', 0, .02)); });
      for (var u = 0; u < 4; u++) { var ux = p[0] - p[2] / 2 - 6, uy = p[1] - p[3] / 2 + 3 + u * (p[3] - 6) / 3;   // dining terrace: umbrellas
        R.lathe(ux, uy, [[.05, 0], [.05, 2.3], [1.6, 2.3], [.02, 2.9]], 8, R.L.canvas(['#e8dcc6', '#b8402e', '#2e5a46'][u % 3], .04));
        R.box(ux, uy, 0, 1.6, 1.6, .75, 0, R.L.timber('#8a6646'), R.L.timber('#8a6646')); }
      R.glow(p[0] - p[2] / 2 - 4, p[1], .25, 8, p[3] * .6, 0, '#ffd8a8', .12);
    });
    var ar = 9.5;
    R.surface(function (s, t) { var a = PI * t; return [-100 + 128 * s, -Math.cos(a) * ar, 3 + Math.sin(a) * ar * 1.05]; }, 16, 10, R.L.light('#34c85a', .75), { from: [-40, 0, 0] });
    for (i = 0; i <= 16; i++) { var xx = -100 + 8 * i, prev = null;
      for (var j = 0; j <= 10; j++) { var a2 = PI * j / 10, p2 = [xx, -Math.cos(a2) * (ar + .3), 3 + Math.sin(a2) * (ar + .3) * 1.05]; if (prev) R.member(prev, p2, .45, .45, R.L.concrete(.04, '#e8f0e8')); prev = p2; } }
    [-1, 1].forEach(function (sd) { R.walls([[-100, sd * ar], [28, sd * ar]].map(function (p) { return p; }), 0, 3, R.L.concrete(.1, '#4a5048'), 0, 0, true); });
    R.cap(K.rect(-36, 0, 128, 2 * ar, 0), [], .1, R.L.light('#c8ffd8', .3));
    R.glow(-40, 0, .2, 70, 16, 0, '#60ff90', .14);
    // garden and planting along the frontage, palms on the sidewalk
    R.paving(K.rect(-62, 0, 82, 170, 0), { size: .8, band: 9, color: '#bfb3a2' });
    R.trees([[-66, 44], [-60, 12], [-66, -14], [-58, -44], [-34, 30], [-36, -28], [-30, 52], [-28, -50]], 'tree', { h: 6 });
    R.treeRow([[-106, -120], [-106, 120]], 13, 'palm', { h: 12 });

    /* ---- the parking structure to the south ---- */
    var pk = R.fp(K.rect(30, -122, 150, 46, 0), { h: 21, kind: 'parking' });
    R.mass(pk, { facade: 'parking', parapet: 1.2, plant: 0 });
    R.treeRow([[-40, -100], [100, -100]], 11, 'tree', { h: 5 });

    /* ---- the site ---- */
    R.site(K.rect(0, -10, 230, 260, 0), { feather: 22, padColor: '#262224' });
    return R.finish();
  }
});
