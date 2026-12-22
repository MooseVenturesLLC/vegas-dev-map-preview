/* Rio Hotel and Casino Renovations (id 3813), Tourism, Under Construction. Picture: _photos/3813/hero.png (the Rio logo only,
   black script on white). No picture of the works. */
VDMModels.define('3813', {
  name: 'Rio Hotel and Casino Renovations',
  archetype: 'renovation',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'The Rio already stands and is modelled by hand in the Guide (place rio); the only picture is the logo and the ' +
    'record says only that phase 2 of the renovation is starting. So no building is drawn: only the construction touch ' +
    'on the low north wing of the resort, 40 m north of the map point so it stands on that roof (the Guide draws it at ' +
    'about 10 m; the point itself is on its south edge): a ' +
    'rooftop tower crane, a fenced works pen with stacked site cabins, materials and a skip, work lights on short masts. Sizes assumed; clear 0 so the Guide\'s ' +
    'resort stays whole.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0d8', material: 'precast' });
    var PI = Math.PI, y0 = 10.1, uc = R.status === 'uc';
    var Lpost = R.L.paint('#45464a', .02), Ldark = R.L.paint('#2a2b2e', .02);
    function mastLight(x, y, h, aim, k) {               // a work light on a short mast standing on the roof
      var c = Math.cos(aim), s = Math.sin(aim);
      R.member([x, y, y0], [x, y, y0 + h], .22, .22, Lpost);
      R.box(x + c * .3, y + s * .3, y0 + h - .6, .5, 1.8, .7, aim, Ldark, Ldark);
      R.box(x + c * .57, y + s * .57, y0 + h - .52, .05, 1.6, .55, aim, R.L.light('#eef0ff', 3.6));
      R.glow(x + c * h * 1.2, y + s * h * 1.2, y0 + .15, h * 2, h * 1.3, aim, '#eef0ff', k || .14);
    }
    function pen(ring, h) {                              // works fence on the roof: printed hoarding panels, lamps on top
      R.walls(ring, y0, y0 + h, R.L.hoard(h, '#26303c', 8, '#fff0d8'), y0);
      R.walls(ring.slice().reverse(), y0, y0 + h, R.L.concrete(.01, '#5a5650'), y0);
      R.along(ring.concat([ring[0]]), 8).forEach(function (p) { R.box(p.x, p.y, y0 + h + .05, .45, .3, .2, p.rot, R.L.light('#fff0d8', 2.2), R.L.light('#fff0d8', 2.2)); });
    }
    function cabin(x, y, z, rot, lit) {                  // a site office: grey box with a lit window strip
      var c = Math.cos(rot), s = Math.sin(rot);
      R.box(x, y, z, 6.1, 2.5, 2.6, rot, R.L.paint('#c9ccd0', .04), R.L.paint('#9a9da2', .02));
      R.box(x + s * 1.27, y - c * 1.27, z + 1.1, 4.4, .05, .9, rot, R.L.light('#ffe6c0', lit ? .9 : .06));
    }

    if (uc) {
      // the works pen on the roof by the map point
      var pr = K.rect(4, 48.0, 26, 30, PI / 2);
      pen(pr, 2.2);
      R.cap(K.offset(pr, .3), [], y0 + .05, R.L.concrete(.02, '#5c5850'));
      cabin(-6, 56.0, y0, PI / 2, true); cabin(-6, 56.0, y0 + 2.62, PI / 2, false); cabin(-6, 48.5, y0, PI / 2, true); cabin(-6, 41.0, y0, PI / 2, true);
      for (var i = 0; i < 6; i++) R.box(6 + (i % 2) * 3.2, 38 + Math.floor(i / 2) * 2.6, y0, 2.8, 2, .9 + .5 * R.rand(), 0, R.L.paint('#6e6052', .02), R.L.paint('#8c7a64', .02));
      R.box(12, 58.0, y0, 5.5, 2.4, 1.6, PI / 2, R.L.paint('#b85a20', .05), R.L.paint('#3a2c22', .01));       // skip
      // rooftop crane: mast on the roof, jib over the podium
      R.crane(22, 26.0, { y0: y0, h: 40, jib: 44, rot: PI * .62, mast: 1.7, head: 6, color: '#d8d8d4' });
      mastLight(-10, 30.0, 7, PI * .3, .14); mastLight(19, 31.0, 7, PI * .7, .12); mastLight(19, 65.0, 6, -PI * .6, .1); mastLight(-10, 66.0, 6, -PI * .3, .1);
      R.site(K.rect(4, 48.0, 62, 56, 0), { feather: 10, pad: false, halo: .1 });
    } else {
      R.site(K.rect(4, 48.0, 62, 56, 0), { feather: 10, pad: false, halo: .08 });
    }
    return R.finish();
  }
});
