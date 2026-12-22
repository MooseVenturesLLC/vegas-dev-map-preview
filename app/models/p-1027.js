/* Sahara and Las Vegas Blvd Pedestrian Bridge (id 1027), Transportation, Planned. Pictures: _photos/1027/hero.jpg (from the
   road: an elliptical bridge deck high over the crossing, a faceted silver fascia, a glass balustrade with slim posts,
   white stair and lift towers at the corners; the STRAT tower behind, which places the view looking north up the
   Boulevard), _photos/1027/gallery-1.jpg (city slide: the ring from above, joining all four corners, escalators running
   down at the corners, and a view from the road). */
VDMModels.define('1027', {
  name: 'Sahara and Las Vegas Blvd Pedestrian Bridge',
  archetype: 'pedestrian bridge (elliptical ring over a crossing)',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'The renderings show one elliptical ring of walkway lifted over the whole crossing of Sahara Avenue and the ' +
    'Boulevard, joining the four corners: a deck about 6 m wide, a faceted silver fascia with a lit underside, a glass ' +
    'balustrade with slim posts, white lift and stair towers at the four corners with escalators running down beside ' +
    'them. Assumed: ring about 76 x 60 m (long axis along Sahara Avenue, east-west), deck 7.6 m above the road, towers ' +
    '9 x 7 m and 13 m high; centred on the crossing as the Guide\'s street data places it (the Boulevard runs 28 degrees ' +
    'east of north here). The roads are the city\'s own. Nothing is cleared (clear 0): the ' +
    'corners keep their buildings. Planned: dashed outline round the ring.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: 'precast' });
    var PI = Math.PI, M = R.M;
    var rx = 38, ry = 30, dw = 6, yd = 7.6, n = 40;
    function ell(dr, k) { var o = []; for (var i = 0; i < (k || n); i++) { var a = i / (k || n) * 2 * PI; o.push([Math.cos(a) * (rx + dr), Math.sin(a) * (ry + dr)]); } return o; }
    var outer = ell(dw / 2), inner = ell(-dw / 2);


    /* ---- the deck: walking surface, faceted silver fascia (deeper at mid span), lit underside, glass balustrade ---- */
    var Lfas = R.L.shell('#c6cbd2', .12, 3.2, '#eef2ff'), Ldeck = R.L.paving('#b8b2a8', .9, 0, true);
    R.cap(outer, [inner.slice().reverse()], yd, Ldeck);
    R.cap(outer, [inner.slice().reverse()], yd - 1.9, R.L.light('#e6ecff', .2), true);
    R.walls(outer, yd - 1.9, yd + .25, Lfas, yd - 1.9);
    R.walls(inner.slice().reverse(), yd - 1.9, yd + .25, Lfas, yd - 1.9);
    // a lower facet under the outer fascia, leaning in (the faceted belly in the rendering)
    R.band(ell(dw / 2 - 1.6), outer, yd - 3.0, yd - 1.9, Lfas);
    R.walls(ell(dw / 2 - 1.6), yd - 3.0, yd - 2.95, R.L.light('#f2f6ff', 1.4), yd - 3);
    R.cap(ell(dw / 2 - 1.6), [inner.slice().reverse()], yd - 3.0, R.L.light('#e6ecff', .3), true);
    var Lgl = R.L.glassRoof('#e8f0ff', .12);
    R.walls(ell(dw / 2 - .15), yd + .25, yd + 1.6, Lgl, yd); R.walls(ell(-dw / 2 + .15).reverse(), yd + .25, yd + 1.6, Lgl, yd);
    [dw / 2 - .15, -dw / 2 + .15].forEach(function (dr) { var r = ell(dr, 80); r.push(r[0]);
      R.along(r, 4.2).forEach(function (p) { R.member([p.x, p.y, yd + .2], [p.x, p.y, yd + 1.8], .12, .12, R.L.paint('#5a5c62', .04)); });
      for (var i = 0; i < r.length - 1; i++) R.member([r[i][0], r[i][1], yd + 1.62], [r[i + 1][0], r[i + 1][1], yd + 1.62], .12, .1, R.L.paint('#5a5c62', .02)); });

    /* ---- the four corner towers with escalators running down ---- */
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (q, i) {
      var a = Math.atan2(q[1] * ry, q[0] * rx), px = Math.cos(a) * (rx + dw / 2 + 4.5), py = Math.sin(a) * (ry + dw / 2 + 4.5);
      var rot = a + PI / 2;
      R.box(px, py, 0, 9, 7, 13, rot, R.facade('stone', { H: 13, lit: 'blank', wash: 1.2, albedo: '#eceae6' }), R.L.concrete(.04, '#d8d6d2'));
      R.box(px + Math.cos(a) * 3.55, py + Math.sin(a) * 3.55, 1, 5, .1, 10, rot, R.facade('glass', { H: 10, lit: .9, albedo: '#46525e', light: '#eef2ff' }));
      R.glow(px, py, .3, 10, 9, rot, '#eef2ff', .12);
      // escalator: a sloped truss from the deck edge down along the corner, outward
      var dir = rot + (i % 2 ? PI : 0), ex = Math.cos(dir), ey = Math.sin(dir), sx = px - Math.cos(a) * 1, sy = py - Math.sin(a) * 1;
      var top = [sx + ex * 6, sy + ey * 6, yd], bot = [sx + ex * 20, sy + ey * 20, 0];
      // the escalator: a silver truss under dark treads, glass side panels with a dark handrail
      var Ltr = R.L.shell('#c6cbd2', .08, 3.2, '#eef2ff'), Lstep = R.L.paint('#3a3c40', .02), Lhr = R.L.paint('#2a2c30', .02), px2 = -ey, py2 = ex;
      R.member([top[0], top[1], top[2] - .5], [bot[0], bot[1], -.3], 2.6, 1.0, Ltr);
      R.member([top[0], top[1], top[2] + .03], [bot[0], bot[1], .23], 1.3, .06, Lstep);
      [-1, 1].forEach(function (sd) { var o2 = sd * 1.05;
        R.member([top[0] + px2 * o2, top[1] + py2 * o2, top[2] + .55], [bot[0] + px2 * o2, bot[1] + py2 * o2, .75], .06, 1.0, Lgl);
        R.member([top[0] + px2 * o2, top[1] + py2 * o2, top[2] + 1.1], [bot[0] + px2 * o2, bot[1] + py2 * o2, 1.3], .12, .1, Lhr); });
    });
    // slim columns under the long spans
    [0, PI].forEach(function (a) { R.cyl(Math.cos(a) * rx, Math.sin(a) * ry, .8, 0, yd - 3, 10, R.L.concrete(.04, '#d8dce2')); });
    R.glow(0, 0, .25, rx + 6, ry + 6, 0, '#e6ecff', .03);

    R.site(K.rect(0, 0, 100, 84, 0), { pad: false, halo: .08 });
    return R.finish();
  }
});
