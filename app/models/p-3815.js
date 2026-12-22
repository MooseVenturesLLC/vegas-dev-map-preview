/* Roseman University Medical Simulation Building (id 3815), Non-Tourism, Under Construction. Pictures: _photos/3815/hero.jpg
   and gallery-1.jpg (the entry plaza rendering, the lobby). Research (notes-I.md, pictures in _photos/3815/research/):
   "three-story, 84,290-square-foot", rising "52 feet, 4 inches along Discovery Drive near West Twain Avenue"; ground was
   broken on November 20, 2026, completion "by spring 2028"; architect of record Carpenter Sellers Del Gatto. The second
   rendering shows the other end: a long glazed block under a thin roof that overhangs a top-floor terrace on slim columns,
   a glass ground floor, a grey panel return and the perforated screen at the corner. */
VDMModels.define('3815', {
  name: 'Roseman University Medical Simulation Building',
  archetype: 'teaching building',
  status: 'Under Construction',
  clear: 70,
  rot: 0,
  offset: [48, -20],
  note: 'Placed on the empty lot east of the Roseman campus roundabout, between the curving street to the north and the ' +
    'street to the south-east, long side east to west, the entry plaza facing south (assumed). Sizes from the reported ' +
    '84,290 sq ft over three storeys and 52 ft 4 in: the grey panel block about 36 x 32 m and 14 m high, the perforated ' +
    'screen box about 22 x 36 m and 16 m with the red sign (the rendering\'s generic words), the glazed block about ' +
    '40 x 34 m with its terrace and 16 m roof overhang. Under construction: ground was broken a month ago, so the site ' +
    'is what such a site looks like now: the pad graded, footings and the first slab edge being formed, rebar, ' +
    'machines, trailers and hoarding; the finished building shows with the bench token "planned".',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f0ec', material: { glass: '#2e343c', coat: .3, light: '#eef0f4', stone: '#a6a7a5', podium: '#9fa09e' } });
    var PI = Math.PI, uc = R.status === 'uc', OX = 0, OY = 0, i;
    var left = K.rect(OX - 34, OY, 36, 32, 0), mid = K.rect(OX - 5, OY - 2, 22, 36, 0), right = K.rect(OX + 26, OY + 1, 40, 34, 0);
    var all = K.rect(OX - 4, OY, 100, 38, 0);

    if (uc) {
      /* ---- the site a month after groundbreaking ---- */
      R.worksite(K.rect(OX - 4, OY, 120, 60, 0), { stage: 'slab' });
      // footings under the glazed block and the screen box, ready for their slabs
      [mid, right].forEach(function (r) { var bb = K.obb(r);
        for (var u = -bb.w / 2 + 3; u <= bb.w / 2 - 2; u += 8.5) for (var v = -bb.d / 2 + 3; v <= bb.d / 2 - 2; v += 8.5) {
          R.box(bb.cx + u, bb.cy + v, 0, 2.4, 2.4, .45, 0, R.L.mat('concrete'), R.L.mat('concrete'));
          R.member([bb.cx + u, bb.cy + v, .45], [bb.cx + u, bb.cy + v, 2.2], .5, .5, R.L.paint('#5a3a28', .01)); } });
      return R.finish();
    }

    /* ---- the finished building ---- */
    var Lpanel = R.facade('stone', { H: 14, lit: 'blank', albedo: '#a9aaa8', wash: .7, fb: 0 });
    var Lgl = function (H, lit) { return R.facade('glass', { H: H, lit: lit, albedo: '#3a4656', coat: .35, light: '#f0f2f6' }); };
    var Lscreen = R.facade('glass', { H: 16, lit: .35, albedo: '#2c2622', coat: .15, light: '#ffd8b0' });
    var Ldark = R.L.paint('#2c2b2a', .05), Lfas = R.L.concrete(.06, '#5c5e60'), Lm = R.L.paint('#26282a', .03);
    R.walls(left, 0, 5, Lgl(5, .4), 0); R.walls(left, 5, 14, Lpanel, 5);
    R.cap(left, [], 14, R.L.roof(.45)); R.plant(K.offset(left, 3), [], 14, { density: .5, skylights: 0 });
    R.walls(mid, 0, 16.2, Lscreen, 0); R.cap(mid, [], 16.2, R.L.roof(.4));
    R.walls(K.offset(mid, -.5), 1.2, 16.8, R.L.mesh('#3a3632', .45, .7), 1.2);                 // the perforated metal screen
    R.walls(mid, 16.2, 16.8, R.L.paint('#2e2a28', .05), 16.2);
    R.sign(OX - 4, OY - 20.8, 10.4, 9, 2.2, 0, { name: 'SIMULATION CENTER', color: '#e8281e', style: 'letters' });
    R.box(OX + 1, OY - 20.6, 0, 8, 1.2, 5.6, 0, R.facade('glass', { H: 5.6, lit: .9, albedo: '#3a1c1c', light: '#ff8a70', coat: .1 }), Ldark);
    R.box(OX + 1, OY - 21.6, 5.6, 10, 3, .5, 0, Ldark, Ldark);
    R.walls(right, 0, 10.4, Lgl(5.2, .45), 0);
    R.walls(K.offset(right, -.2), 10.4, 11.4, R.L.light('#e6eef6', .1), 10.4);
    R.walls(K.offset(right, 3), 10.4, 15.2, Lgl(4.8, .5), 10.4);
    R.box(OX + 26, OY + 1, 15.2, 46, 40, 1.0, 0, R.L.concrete(.06, '#d8d8d4'), R.L.roof(.4));
    R.cap(K.rect(OX + 26, OY + 1, 46, 40, 0), [], 15.18, R.L.concrete(.04, '#e8e8e4'), true);
    for (i = 0; i < 9; i++) [[-1, 1]].forEach(function () { var x = OX + 8 + i * 4.6; R.member([x, OY - 18.5, 10.4], [x, OY - 18.5, 15.2], .25, .25, Ldark); R.member([x, OY + 20.5, 10.4], [x, OY + 20.5, 15.2], .25, .25, Ldark); });
    R.box(OX + 6.5, OY - 15.4, 0, 2.4, .4, 10.4, 0, R.L.mesh('#3a3632', .45, .7), Ldark);
    for (var mx = OX - 51; mx <= OX - 17; mx += 3) R.member([mx, OY - 16.15, 0], [mx, OY - 16.15, 5], .14, .2, Lm);
    for (mx = OX + 7; mx <= OX + 45; mx += 3) R.member([mx, OY - 15.85, 0], [mx, OY - 15.85, 10.4], .14, .2, Lm);
    R.pad(K.rect(OX - 4, OY - 30, 116, 20, 0), { color: '#b0aa9e', feather: 6 });
    R.treeRow([[OX - 56, OY - 24], [OX - 10, OY - 24]], 10, 'tree', { h: 6.5, color: '#4e6a36' });
    R.trees([[OX + 18, OY - 26], [OX + 34, OY - 26], [OX + 50, OY - 24]], 'tree', { h: 6, color: '#506a34' });
    R.site(K.rect(OX - 4, OY, 130, 66, 0), { feather: 18 });
    return R.finish();
  }
});
