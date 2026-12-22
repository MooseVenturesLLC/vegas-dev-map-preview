/* The Summit House (id 3818), Non-Tourism, Planned. Picture: _photos/3818/hero.jpg (the two towers at sunset seen from the
   east, Red Rock behind: two identical slender glass towers side by side, thin white floor slabs and glass rails on every
   floor, a bronze vertical frame on each front face, a thin flat roof slab on top, and a glowing amber skybridge between
   them near the top; a palm-lined landscaped court at their feet, between four- and five-storey neighbours). */
VDMModels.define('3818', {
  name: 'The Summit House',
  archetype: 'residential towers with a skybridge',
  status: 'Planned',
  clear: 110,
  rot: 0,
  note: 'Clark County papers as reported (see notes-I.md): two 21-storey towers joined by a skybridge on the 17th floor, ' +
    '260 homes on 9.86 acres, three podium levels over two basement levels, about 290 ft (88.4 m) to the roof and 310 ft ' +
    '(94.5 m) with the mechanical cover, at La Madre Mountain Drive and Pavilion Center Drive just east of Downtown ' +
    'Summerlin. Placed on the empty block the map point sits in (about 185 m east to west; its north part is an existing car park, so the towers stand in the southern part), the towers ' +
    'side by side north and south facing the street to the east, as the rendering looks west to Red Rock. From the ' +
    'rendering: glass shafts with a white slab edge and glass rail on every floor, bronze vertical fins framing each long ' +
    'face, a thin overhanging roof slab, the glowing skybridge near the top. Assumed: each tower about 36 x 32 m on plan, ' +
    '24 m apart, a 4.4 m lobby and 4.0 m floors; the three-level podium (about 13 m) with pools and a lawn on its roof ' +
    'behind the towers to the west; a palm motor court in front. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8cc', material: { glass: '#8a97a6', coat: .5, light: '#fff0de', stone: '#e8e4dc', podium: '#d8d4cc' } });
    var PI = Math.PI, st = 4.0, nF = 21, L0 = 4.4, top = L0 + (nF - 1) * st + 4.0, gap = 24, tw = 36, td = 32, CY = -2;
    var Lslab = R.L.concrete(.05, '#e8e6e0'), Lbr = R.L.paint('#5c4a3c', .01), Lrail = R.L.light('#e8eef6', .1);

    [-1, 1].forEach(function (sd) {
      var cy = CY + sd * (gap / 2 + tw / 2), ring = K.rect(0, cy, td, tw, 0);
      // the glass shaft, set back a little inside the slab edges
      R.tower(K.offset(ring, .9), top, { facade: 'glass', lit: .3, crown: 0, parapet: 0, plant: 0, fb: 0, kind: 'office', roof: 'none', coat: .6, albedo: '#7a8a9e' });
      // a white slab edge and a glass rail on every floor (the balconies run all round)
      for (var f = 1; f <= nF; f++) { var y = L0 + (f - 1) * st;
        R.walls(K.offset(ring, -.3), y - .22, y, Lslab, y - .22);
        R.band(K.offset(ring, -.3), K.offset(ring, .9), y, y, Lslab);
        if (f > 1) R.walls(K.offset(ring, -.25), y + .05, y + 1.05, Lrail, y); }
      // bronze vertical fins framing the middle of the east and west faces, and on the outer end faces
      [[td / 2 + .7, 1], [-td / 2 - .7, -1]].forEach(function (e) { [-1, 1].forEach(function (k) {
        R.member([e[0], cy + k * 10, 1.5], [e[0], cy + k * 10, top + .4], .9, 1.1, Lbr); }); });
      R.member([td / 2 + .7, cy - 10, top + .4], [td / 2 + .7, cy + 10, top + .4], .9, 1.1, Lbr);
      [-6, 6].forEach(function (k) { R.member([k, cy + sd * (tw / 2 + .7), 1.5], [k, cy + sd * (tw / 2 + .7), top], .8, .9, Lbr); });
      // the roof: a thin overhanging slab with a bronze edge, a little plant behind a screen
      R.box(0, cy, top, td + 2.6, tw + 2.6, .9, 0, R.L.concrete(.1, '#ece8e0'), R.L.roof(.3));
      R.walls(K.offset(ring, -1.35), top + .55, top + .9, Lbr, top);
      R.box(-3, cy, top + .9, 18, 16, 5.2, 0, R.facade('plain', { H: 5.2, albedo: '#b4b0a8' }), R.L.roof(.4));
      // the lobby at the foot: double height glass
      R.walls(K.offset(ring, 1.6), 0, 5, R.facade('glass', { H: 5, lit: .85, light: '#ffe2c0', albedo: '#3a4048', coat: .2 }), 0);
      R.glow(td / 2 + 4, cy, .2, 10, tw * .45, 0, '#ffd9a8', .14);
    });

    /* ---- the skybridge at floors 17 and 18: glowing amber glass, a rail on its roof ---- */
    var y0 = L0 + 16 * st, y1 = L0 + 18 * st, sb = K.rect(8, CY, 14, gap + 2, 0);
    R.walls(sb, y0 + .4, y1, R.facade('glass', { H: y1 - y0, lit: .9, albedo: '#a88650', coat: .55, light: '#ffcf90' }), y0);
    R.box(8, CY, y0 - .3, 15, gap + 2, .7, 0, Lslab, Lslab);
    for (var m = -gap / 2; m <= gap / 2 + .1; m += 3) [[15.1, CY + m], [.9, CY + m]].forEach(function (q) { R.member([q[0], q[1], y0 + .4], [q[0], q[1], y1], .25, .3, R.L.paint('#3a3630', .04)); });
    R.member([15.15, CY - gap / 2, (y0 + y1) / 2 + .3], [15.15, CY + gap / 2, (y0 + y1) / 2 + .3], .2, .3, R.L.paint('#3a3630', .04));
    R.box(8, CY, y1, 15, gap + 2, .6, 0, Lslab, R.L.concrete(.03, '#8a8378'));
    R.walls(K.offset(sb, -.2), y1 + .6, y1 + 1.7, Lrail, y1);
    R.glow(8, CY, y0 - .5, 9, 12, 0, '#ffc888', .18);

    /* ---- the three-level podium behind the towers (west): amenity roof with pools and a lawn ---- */
    var podH = 13.2, pod = K.rect(-46, CY, 30, 2 * tw + gap + 4, 0);
    R.walls(pod, 0, 4.6, R.facade('stone', { H: 4.6, lit: 'blank', albedo: '#cfc6b6', wash: .5, fb: 0 }), 0);
    R.walls(K.offset(pod, .6), 4.6, podH, R.facade('glass', { H: podH - 4.6, lit: .25, coat: .6, albedo: '#7a8a9e', light: '#fff0de' }), 4.6);
    [4.6, 8.9].forEach(function (y) { R.walls(K.offset(pod, -.3), y - .25, y + .05, Lslab, y - .25); R.band(K.offset(pod, -.3), K.offset(pod, .6), y + .05, y + .05, Lslab); });
    R.walls(pod, podH, podH + 1.1, R.L.mesh('#c8ccd0', .55, .1), podH);
    R.box(-46, CY, podH - .1, 30.6, 2 * tw + gap + 4.6, .5, 0, Lslab, R.L.concrete(.02, '#b8ae9c'), true);
    R.paving(K.offset(pod, .45), { y: podH - .05, kerb: false, color: '#c4baa8', size: 1.2 });
    R.grass(K.rect(-50, CY + 30, 18, 30, 0), [], podH + .05);
    R.pool(K.rect(-46, CY - 22, 12, 26, 0), podH + .05, { halo: .1 }); R.loungers(K.rect(-46, CY - 22, 12, 26, 0), podH + .05, { spacing: 2.8 });
    R.pool(K.rect(-46, CY + 2, 10, 10, 0), podH + .05, { halo: .08 });
    R.trees([[-56, CY - 40], [-36, CY - 40], [-56, CY + 50], [-36, CY + 50]], 'palm', { h: 8, y0: podH });
    // the low glass link between the towers at the foot, a pool court in front of it
    R.tower(K.rect(-6, CY, 20, gap - 1, 0), 8.4, { facade: 'glass', lit: .6, light: '#ffe2c0', albedo: '#3a4048', crown: 0, parapet: .6, plant: 0, kind: 'office' });
    R.grass(K.rect(-6, CY, 19, gap - 2, 0), [], 8.5);
    R.paving(K.rect(18, CY, 18, gap, 0), { color: '#c8bea8', size: 1 });
    R.pool(K.rect(18, CY, 8, gap - 7, 0), .2, { halo: .1 });

    /* ---- the motor court and palm garden in front (east) to the street ---- */
    R.paving(K.rect(62, CY, 50, 40, 0), { color: '#b4aa98', size: 1.4, band: 6 });
    var mc = []; for (var k = 0; k <= 28; k++) { var a = k / 28 * 2 * PI; mc.push([62 + Math.cos(a) * 18, CY + Math.sin(a) * 14]); }
    R.grass(K.orient(mc, true), [], .16);
    R.jets(62, CY, 3, .2, 8, 2.4); R.pool(K.circle(62, CY, 5, 18), .18, { halo: .07 });
    R.treeRow([[36, CY - 56], [36, CY - 26]], 7, 'palm', { h: 12 }); R.treeRow([[36, CY + 26], [36, CY + 56]], 7, 'palm', { h: 12 });
    R.treeRow([[90, CY - 66], [90, CY + 66]], 12, 'palm', { h: 10 });
    R.trees([[50, CY - 40], [50, CY + 40], [76, CY - 40], [76, CY + 40], [-20, CY - 64], [-20, CY + 64], [60, CY - 66], [60, CY + 64], [20, CY - 66], [20, CY + 66]], 'tree', { h: 6, color: '#556238' });
    R.hedge([[40, CY - 56], [40, CY - 26]], .1, 1.4, .7); R.hedge([[40, CY + 26], [40, CY + 56]], .1, 1.4, .7);
    // desert planting over the rest of the block
    for (k = 0; k < 26; k++) { var tx = -75 + R.rand() * 165, ty = -70 + R.rand() * 138; if (Math.abs(ty - CY) < 60 && tx > -65 && tx < 85) continue; R.tree(tx, ty, { h: 3 + R.rand() * 3, color: '#5a6238' }); }
    R.site(K.orient([[-80, -74], [103, -74], [103, 70], [-80, 70]], true), { padColor: '#5a5246', feather: 14 });
    return R.finish();
  }
});
