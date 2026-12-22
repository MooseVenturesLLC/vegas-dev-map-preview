/* NLV Gateway (id 1525), Non-Tourism, Under Construction. Picture: _photos/1525/hero.jpg (eye level from the entrance: a
   wide paved promenade between three and four storey mixed-use buildings clad in copper-brown panels, deep recessed
   balconies with glass rails, thin flat roofs that cantilever out with pale edges, shops on the ground floor with neon
   names (COFFEE, ice cream), cafe umbrellas and trees; at the far end another copper block with a glazed stair tower, a
   low pavilion, and a glass medical office building with a dark tower carrying MEDICAL; in front an oval planted bed
   with big white NLV GATEWAY letters). */
VDMModels.define('1525', {
  name: 'NLV Gateway',
  archetype: 'mixed-use district (low-rise)',
  status: 'Under Construction',
  clear: 0,
  rot: 180,
  offset: [7, 171],
  note: 'Research (notes-D.md): the NLV Gateway is Agora Realty\'s mixed-use redevelopment of downtown North Las Vegas at ' +
    'Lake Mead Blvd and Las Vegas Blvd North, east of I-15 (19 acres in the university\'s words, 29 in other reports; ' +
    '200,000 sq ft of retail and restaurants and 125,000 sq ft of office and medical office reported), anchored by the ' +
    'Nevada State University building (id 3605) at its east end. The record\'s map point lies south of Lake Mead; the ' +
    'model stands on the vacant land north of Lake Mead between I-15 and the university site (street data), the ' +
    'entrance on Lake Mead. From the rendering: a paved promenade between three and four storey copper-panel blocks with ' +
    'cantilevered flat roofs, balconies, shops and string lights, a copper block with a glass stair tower closing it, a ' +
    'low pavilion, the glass medical building with a dark striped tower and MEDICAL, the oval bed with the NLV GATEWAY ' +
    'letters. Assumed: the layout on the lot, ground floors 6.2 m, upper floors 3.6 m. clear 0 because the map point is ' +
    'on the far side of Lake Mead (a clear circle there would remove standing buildings). Under construction: one block ' +
    'and the top floor of the far block as frames, a tower crane, hoarding, site lights.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c4', material: { stone: '#9a5536', glass: '#2a3a4a', coat: .3, light: '#ffe2c4', podium: '#c8beb0' } });
    var PI = Math.PI, uc = R.status === 'uc', g = 6.2, st = 3.6;
    var copper = '#9a5536', Lroof = R.L.roof(.3, 0), Ledge = R.L.paint('#3a3431', .04), Lsoff = R.L.concrete(.02, '#e2dace');

    /* a mixed-use block: shops below, copper panel floors, a flat roof cantilevering out with a pale edge, balconies with
       glass rails on the faces toward the promenade (face: [dx, dy] of the promenade side) */
    function block(x, y, w, d, floors, face, o) {
      o = o || {}; var top = g + (floors - 1) * st, ring = K.rect(x, y, w, d, 0);
      var bare = uc && o.bare != null ? o.bare : 0;                        // floors left as bare frame (under construction)
      var clad = top - bare * st;
      R.tower(ring, clad, { facade: 'stone', style: 2, albedo: o.albedo || copper, lit: .42, wash: .55, crown: 0, parapet: bare ? 0 : .3, plant: .4,
        podium: { h: g, facade: 'podium', color: '#ffd2a0' }, frontage: 1, roof: bare ? 'none' : 'flat' });
      if (bare) { R.frame(ring, clad, top, { storey: st, cols: 7, lights: 4 }); return top; }
      // the cantilevered roof: a thin dark slab overhanging 2.5 m, pale edge band; and a slab at the shop line
      var over = K.offset(ring, -2.6);
      R.walls(over, top + .3, top + 1.1, Ledge, top); R.walls(over, top + .3, top + .42, Lsoff, top); R.cap(over, [], top + 1.1, Lroof); R.plant(K.offset(ring, 3), [], top + 1.1, { density: .5, skylights: 0, blocks: 0 }); R.cap(over, [], top + .3, Lsoff, true);
      var shelf = K.offset(ring, -1.6);
      R.walls(shelf, g - .1, g + .4, R.L.concrete(.02, '#ddd8d0'), g - .1); R.cap(shelf, [], g + .4, R.L.concrete(.02, '#8a8480')); R.cap(shelf, [], g - .1, R.L.light('#ffd9a8', .35), true);
      // shopfronts: lit glass in dark frames along the promenade face
      var sx = face[0], sy = face[1], sl = sx ? d : w, ns = Math.floor(sl / 4.5);
      for (var q = 0; q < ns; q++) { var tq = -sl / 2 + (q + .5) * sl / ns, qx = sx ? x + sx * (w / 2 + .06) : x + tq, qy = sx ? y + tq : y + sy * (d / 2 + .06);
        R.box(qx, qy, .2, sx ? .04 : sl / ns - .5, sx ? sl / ns - .5 : .04, 3.8, 0, R.L.light(R.rand() < .3 ? '#ffe8cc' : '#ffc98e', .5 + R.rand() * .35));
        R.glow(qx + sx * 3, qy + sy * 3, .12, sx ? 3 : 2.4, sx ? 2.4 : 3, 0, '#ffc890', .09); }
      // balconies: slabs and glass rails along the promenade face, every other bay
      var nx = face[0], ny = face[1], len = nx ? d : w, bw = 6.5, nb = Math.floor((len - 4) / bw);
      for (var f = 1; f < floors; f++) for (var j = 0; j < nb; j++) { if ((j + f) % 3 === 1) continue;
        var t = -len / 2 + (len - nb * bw) / 2 + (j + .5) * bw, bx = nx ? x + nx * (w / 2 + .9) : x + t, by = nx ? y + t : y + ny * (d / 2 + .9), yy = g + (f - 1) * st;
        R.box(bx, by, yy - .25, nx ? 1.8 : 4.6, nx ? 4.6 : 1.8, .25, 0, R.L.concrete(.04, '#d8d2c8'), R.L.concrete(.03, '#bdb6ac'));
        R.box(bx + nx * .85, by + ny * .85, yy, nx ? .05 : 4.6, nx ? 4.6 : .05, 1.05, 0, R.L.light('#cfe0f0', .12)); }
      return top;
    }

    /* ---- the promenade: pale paving in long bands, trees, cafe umbrellas ---- */
    var prom = K.rect(0, 18, 34, 80, 0);
    R.paving(prom, { color: '#cfc8bb', size: .6, band: 4.4, bond: true });
    var i;
    [[-10, 40], [10, 28], [-10, 14], [10, 0], [-10, -12]].forEach(function (p) { R.cap(K.rect(p[0], p[1], 5, 5, 0), [], .3, R.L.deck('#6e5a48', .02)); R.tree(p[0], p[1], { h: 8.5, r: 3.6, y0: .3, color: '#52683e' }); });
    for (i = 0; i < 5; i++) { var gy = 48 - i * 15; R.glow(0, gy, .12, 15, 7, 0, '#ffd9a8', .1);
      R.member([-15.5, gy, 6], [15.5, gy, 6], .03, .03, R.L.light('#ffe2b0', 1.2)); }        // string lights over the promenade
    var Lu = R.L.canvas('#5aa0d8', .14);
    [[12, 44], [13, 38], [-13, 22], [12, 16], [-12, 2]].forEach(function (p) { R.lathe(p[0], p[1], [[.06, 0], [.06, 2.4], [1.6, 2.4], [.02, 2.9]], 8, Lu); });

    /* ---- the blocks ---- */
    block(33, 22, 30, 46, 3, [-1, 0]);                                     // east of the entrance: three storeys, the cafe
    block(75, 15, 30, 50, 3, [-1, 0], { bare: 2 });                        // east of the cafe block: going up
    block(-34, 20, 32, 46, 4, [1, 0]);                                     // west of the entrance: four storeys
    // the far end: a copper block with a glazed stair tower closing the vista
    var ft = block(0, -32, 44, 18, 4, [0, 1], { bare: 1 });
    R.walls(K.rect(-4, -22, 7, 4, 0), 0, ft + 2.5, R.facade('glass', { H: ft + 2.5, lit: .8, albedo: '#3c5670', coat: .2, light: '#fff0dc' }), 0);
    R.cap(K.rect(-4, -22, 7.4, 4.4, 0), [], ft + 2.5, Lroof);
    // a low glazed pavilion on the promenade
    R.tower(K.rect(-8, -14, 14, 8, 0), 5, { facade: 'glass', lit: .9, albedo: '#3a4a58', light: '#ffe6c8', crown: 0, parapet: .4, plant: 0, fb: 0 });
    R.cap(K.rect(-8, -14, 18, 11, 0), [], 5.6, Lroof); R.walls(K.rect(-8, -14, 18, 11, 0), 5.2, 5.6, Ledge, 5.2);
    // the medical office building: glass, a dark tower with pale stripes and the word MEDICAL
    var med = K.rect(-85, 0, 34, 40, 0), mt = 4 * 4.1;
    R.tower(med, mt, { facade: 'glass', lit: .5, albedo: '#2c4a68', coat: .35, light: '#e8f0ff', crown: 0, parapet: .8, plant: .6, fb: 0 });
    R.walls(K.offset(med, -2.2), mt + .2, mt + 1.0, Ledge, mt); R.cap(K.offset(med, -2.2), [], mt + 1.0, Lroof);
    var tw = K.rect(-66, 18, 6, 6, 0);
    R.walls(tw, 0, mt + 4, R.L.paint('#1e1f23', .03), 0); R.cap(tw, [], mt + 4, Lroof);
    for (var z = 7; z < mt + 3; z += 1.6) R.box(-66, 18, z, 6.1, 6.1, .25, 0, R.L.concrete(.02, '#d8d8d6'), R.L.concrete(.02, '#888'));
    R.box(-76, 20.1, mt - 3.2, 8, .1, 2.2, 0, R.L.concrete(.02, '#e8e8e6'));
    R.sign(-76, 20.25, mt - 2.9, 7, 1.4, PI, { name: 'MEDICAL', style: 'painted', albedo: '#2a2c30', out: .05 });

    /* ---- the shop signs the picture shows, the entrance bed with the NLV GATEWAY letters ---- */
    R.sign(17.7, 36, 3.2, 5, 1.0, -PI / 2, { name: 'COFFEE', style: 'letters', k: 1.6, color: '#ff3a2a', out: .1 });
    R.sign(-17.7, 30, 3.2, 5, .9, PI / 2, { name: 'ICE CREAM', style: 'letters', k: 1.4, color: '#8ae8ff', out: .1 });
    var bed = K.circle(0, 0, 1, 40).map(function (p) { return [p[0] * 17, 58 + p[1] * 6.5]; });
    R.walls(bed, 0, .7, R.L.concrete(.02, '#a8b45a'), 0); R.lawn(bed, [], .7, '#3e5a30');
    for (i = 0; i < 26; i++) { var a = R.rand() * PI * 2, rr = Math.sqrt(R.rand()) * .85;
      R.lathe(Math.cos(a) * 16 * rr, 58 + Math.sin(a) * 5.5 * rr, [[.6, .7], [.9, 1.1], [.3, 1.6], [.05, 1.7]], 6, R.L.leaf(R.rand() < .4 ? '#7a4e8c' : '#4e6a3a', .25)); }
    R.box(0, 58.6, .7, 26, .5, 1.0, 0, R.L.concrete(.02, '#d8d4cc'));
    R.letters3D(0, 58.4, 1.5, 2.6, PI, { name: 'NLV GATEWAY', style: 'painted', albedo: '#f2f0ec' });
    R.glow(0, 62, .2, 16, 6, 0, '#fff2e0', .16);

    /* ---- streets and parking round the outside ---- */
    R.parkingLot(K.rect(-80, 44, 40, 22, 0), { lamp: 20 }); R.parkingLot(K.rect(124, 8, 40, 84, 0), { lamp: 26 });
    R.treeRow([[-104, 62], [-26, 62]], 12, 'palm', { h: 10 }); R.treeRow([[26, 62], [140, 62]], 12, 'palm', { h: 10 });

    /* ---- building site ---- */
    if (uc) {
      R.crane(50, -22, { h: 34, jib: 40, rot: PI * .15, mast: 1.6 });
      R.hoarding([[56, -46], [146, -46], [146, 54]], { open: true, h: 2.4, spacing: 12 });
      [[100, -40], [100, 40], [-20, -46], [40, -46]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, aim: Math.atan2(10 - q[1], 75 - q[0]), k: .1 }); });
      R.machine('mixer', 108, -30, PI / 2); R.machine('loader', 104, -6, PI * .8);
    }
    R.site(K.rect(20, 8, 250, 116, 0), { feather: 14, pad: false });
    return R.finish();
  }
});
