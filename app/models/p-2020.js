/* Project 65, former Riviera site (id 2020), Tourism, Planned. Pictures: _photos/2020/gallery-1.jpg (the design from the
   Boulevard: two tall dark blue glass towers at the back, a slender observation and drop ride tower in the middle topped by a
   giant cocktail cup with a straw, a white dome behind, and along the Boulevard a row of two to four storey buildings in
   an old Vegas street style, brick, cream and pink, arcades at the foot, a curved LED billboard on the right),
   _photos/2020/gallery-2.jpg (site plan: a trapezoid on the east side of the Boulevard, Elvis Presley Boulevard to the
   north, the convention centre to the east). */
VDMModels.define('2020', {
  name: 'Project 65, Las Vegas (Former Riviera Hotel Casino Site)',
  archetype: 'resort (towers + street of low buildings + ride tower)',
  status: 'Planned',
  clear: 120,
  rot: 0,
  note: 'The rendering shows two dark blue glass towers side by side at the back of the lot, a slender ride tower in the ' +
    'middle with a ring of seats half way up and a giant cocktail cup with a straw on top, a white dome behind, and on ' +
    'the Boulevard a street of low buildings with old Vegas fronts (brick, cream, pink, arcades), a corner building with ' +
    'screens and a curved billboard. The record gives two 600 ft towers: here 183 m and 176 m, each about 40 x 30 m on a ' +
    '20 m base; the ride 439 ft (about 134 m, county approval); the 3,300 seat domed theatre on the east part of the lot, ' +
    'dome about 71 m across and 26 m high (assumed). The lot follows the site plan: a trapezoid about 220 m ' +
    'north-south, 85 m wide on Elvis Presley Boulevard and 185 m on its south side, the west edge on the Boulevard ' +
    'running 28 degrees east of north, placed on the kerb and Elvis Presley Boulevard from the Guide\'s street data; the ' +
    'domed theatre on the eastern part beside it. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#e6ecff', material: { glass: '#1e2c4e', coat: .55, stone: '#e6dccb', podium: '#cfc4b4', light: '#e8eeff' } });
    var PI = Math.PI;
    var A = (90 - 27.8) * PI / 180, ca = Math.cos(A), sa = Math.sin(A);      // u along the Boulevard (north-north-east), v into the lot (east-south-east)
    var lot = [[-150, -1], [55, -1], [55, 215], [-36, 215]];                // the Boulevard's east kerb to the west, Elvis Presley Boulevard to the north
    var sw = lot[0], nw = lot[3];                                            // the Boulevard edge
    function P(u, v) { return [sw[0] + u * ca + v * sa, sw[1] + u * sa - v * ca]; }   // u metres along the edge from the south-west corner, v metres in
    var Lbl = Math.hypot(nw[0] - sw[0], nw[1] - sw[1]);
    function rectUV(u, v, lu, lv) { var c = P(u, v); return K.rect(c[0], c[1], lu, lv, A); }

    /* ---- the two glass towers at the back, on a shared base ---- */
    var baseR = rectUV(146, 98, 100, 56);
    R.tower(baseR, 20, { facade: 'podium', kind: 'casino', color: '#ffd9b0', parapet: .8, plant: .6, frontage: .6 });
    var t1 = rectUV(170, 98, 40, 30), t2 = rectUV(124, 100, 40, 30);
    R.tower(t1, 183, { base: 20, facade: 'glass', kind: 'hotel', lit: .3, coat: .65, albedo: '#5a7aa6', crown: 6, parapet: 1.4, plant: .5 });
    R.tower(t2, 176, { base: 20, facade: 'glass', kind: 'hotel', lit: .3, coat: .65, albedo: '#5474a0', crown: 6, parapet: 1.4, plant: .5 });
    // the lighter band two thirds up each tower (the rendering's pale stripe) and fine vertical fins
    [[t1, 118], [t2, 104]].forEach(function (q) { R.walls(K.offset(q[0], -.25), q[1], q[1] + 3.2, R.L.light('#bcd0ff', .55), q[1]); });

    /* ---- the plaza, the ride tower with its cup, the dome ---- */
    var plaza = rectUV(100, 55, 110, 50);
    R.paving(plaza, { size: 1.2, band: 6, color: '#b8ae9c' });
    R.paving(rectUV(115, 18, 40, 32), { size: 1.2, color: '#c4b8a4' });                 // the walk in from the Boulevard
    var rt = P(80, 66), rx = rt[0], ry = rt[1], H = 110;
    R.cyl(rx, ry, 7, 0, 2.5, 20, R.L.concrete(.08, '#d8d2c6'), R.L.concrete(.05, '#b8b2a6'));
    R.cyl(rx, ry, 2.6, 2.5, H, 16, R.L.lattice('#2c2e34', .35, 2.6));
    R.cyl(rx, ry, 1.2, 2.5, H, 8, R.L.light('#ffcf8a', .6));
    [[30, 1.2], [55, 1.1], [80, 1.2]].forEach(function (b) { R.cyl(rx, ry, 3.0, b[0], b[0] + .5, 16, R.L.light('#b8f0d8', b[1])); });
    // the ring of seats two thirds up (the observation ride), green checked band as in the rendering
    R.cyl(rx, ry, 5.5, 70, 75, 20, R.L.paint('#6aa880', .15, '#d8ffe8'), R.L.roof(.2));
    R.lathe(rx, ry, [[15, 65], [15, 66.2], [5, 67]], 28, R.L.concrete(.04, '#c8ccd2'));
    R.cyl(rx, ry, 15.2, 65, 65.3, 28, R.L.light('#eaf4ff', 1.4));
    // the cocktail cup on top: dark wood-brown cup, a white rim band with a logo plate, the pink straw
    R.lathe(rx, ry, [[3, H], [6.5, H + 4], [8.5, H + 10], [8.8, H + 16]], 20, R.L.paint('#5a3622', .1, '#ffcf96'));
    R.cyl(rx, ry, 9.0, H + 16, H + 21, 20, R.L.concrete(.04, '#f4f2ee'));
    R.lathe(rx, ry, [[9.0, H + 21], [9.6, H + 22], [7, H + 23], [.3, H + 23.4]], 20, R.L.paint('#6a4430', .1));
    R.member([rx + 2, ry, H + 22], [rx + 5.5, ry + 1, H + 33], .9, .9, R.L.light('#ff6ac8', 1.1));
    R.glow(rx, ry, .3, 18, 18, 0, '#ffd4a0', .16);
    var dm = [100, 108]; R.cyl(dm[0], dm[1], 35, 0, 6, 32, R.facade('glass', { H: 6, lit: .8, albedo: '#3a4050', light: '#ffe6c8' })); R.dome(dm[0], dm[1], 35.5, 6, 20, R.L.shell('#eceef0', .3, 3), 32, 8);
    R.cyl(dm[0], dm[1], 35.8, 5.6, 6.4, 32, R.L.concrete(.04, '#f2f2f0'));

    /* ---- the old Vegas street along the Boulevard: two to four storeys, varied fronts, arcades ---- */
    var cols = ['#a65a44', '#e2d2b4', '#d8a49a', '#b8a088', '#8a4a3a', '#e8dcc2', '#c88a80', '#9e6a50'];
    var u = 6, k = 0;
    while (u < Lbl - 8) {
      var w = 12 + Math.floor(R.rand() * 3) * 4, d = 22, fl = 2 + Math.floor(R.rand() * 3), h = 4.6 + fl * 3.6;
      if (u + w > Lbl - 6) w = Lbl - 6 - u; if (w < 8) break;
      if (u > 95 && u < 135) { u = 135; continue; }                          // the gap: the walk into the plaza
      var fr = rectUV(u + w / 2, 4 + d / 2, w - .4, d), col = cols[k++ % cols.length];
      // ground floor shopfronts, upper floors in brick or dressed stone, punched windows with stone surrounds on the front
      var brick = (k % 3) !== 1, Lm = brick ? R.L.brick(col) : R.L.stoneBlock(col), Lsur = R.L.mat('#e4dccb');
      R.walls(fr, 0, 4.6, R.facade('podium', { H: 4.6, color: '#ffd0a0' }), 0);
      R.walls(fr, 4.6, h + 1.2, Lm, 4.6);
      R.cap(K.offset(fr, .35), [], h + .9, R.L.roof(.4, A));
      R.walls(K.offset(fr, -.5), h + .3, h + 1.3, Lsur, h + .3);                                        // cornice
      R.walls(K.offset(fr, -.25), 4.5, 5.1, Lsur, 4.5);                                                 // the sill course over the shops
      var nwin = Math.max(2, Math.floor((w - 2) / 3.2));
      for (var f = 0; f < fl; f++) for (var wi = 0; wi < nwin; wi++) {
        var uu = u + 1.4 + (wi + .5) * (w - 2.8) / nwin, zz = 4.6 + f * 3.6 + .8, wp = P(uu, 3.82);
        R.box(wp[0], wp[1], zz, 1.4, .12, 2.1, A, R.facade('glass', { H: 2.1, lit: .35, albedo: '#3a3c40', coat: .3, light: '#ffe2bc' }));
        R.box(wp[0], wp[1], zz - .25, 1.9, .3, .25, A, Lsur, Lsur); R.box(wp[0], wp[1], zz + 2.1, 1.9, .3, .3, A, Lsur, Lsur); }
      R.box(P(u + w / 2, 3.6)[0], P(u + w / 2, 3.6)[1], 3.2, w - 1.5, .6, .5, A, R.L.canvas(k % 2 ? '#b8322a' : '#2f5a3e', .02));   // awning
      // arcade along the Boulevard
      var a0 = P(u + .3, 2), a1 = P(u + w - .3, 2);
      R.member([a0[0], a0[1], 4.4], [a1[0], a1[1], 4.4], .9, .5, R.L.concrete(.04, '#ece4d4'));
      for (var j = 0; j <= Math.floor(w / 4); j++) { var cp = P(u + .5 + j * (w - 1) / Math.floor(w / 4), 1.8); R.member([cp[0], cp[1], 0], [cp[0], cp[1], 4.4], .4, .4, R.L.concrete(.04, '#ece4d4')); }
      R.glow((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, .2, w * .55, 5, A, '#ffc890', .16);
      u += w;
    }
    // the corner building at the north with screens on its top floors, and the curved billboard on the south block
    var cb = rectUV(Lbl - 22, 18, 34, 30);
    R.tower(cb, 21, { facade: 'stone', kind: 'hotel', style: 2, lit: .5, crown: 0, parapet: 1.2, albedo: '#3a3430', podium: { h: 5, facade: 'podium', color: '#ffd0a0' }, frontage: 1, plant: .3 });
    var sc = P(Lbl - 22, 1.6);
    for (var s2 = -1; s2 <= 1; s2++) { var q = P(Lbl - 22 + s2 * 10, 2.6); R.box(q[0], q[1], 13.5, 8, .4, 4.5, A, R.facade('led', { mode: 1, k: 1 })); }
    var bb = P(46, 20);
    R.surface(function (s, t) { var a = A + PI / 2 + (s - .5) * 1.1, r = 26; return [bb[0] + Math.cos(a) * r - Math.cos(A + PI / 2) * r * .9, bb[1] + Math.sin(a) * r - Math.sin(A + PI / 2) * r * .9, 17 + t * 11]; },
      12, 1, R.facade('led', { mode: 2, k: 1.1 }), { both: true });

    /* ---- the Boulevard edge and the site ---- */
    R.treeRow([P(4, -4), P(Lbl - 4, -4)], 13, 'palm', { h: 11 });
    R.site([[-150, -1], [150, -1], [150, 215], [-36, 215]], { padColor: '#2a2622', feather: 18 });
    return R.finish();
  }
});
