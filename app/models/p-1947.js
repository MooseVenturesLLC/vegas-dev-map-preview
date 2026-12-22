/* Venetian Renovations (id 1947), Tourism, Under Construction. Pictures: _photos/1947/gallery-1.jpg (a new lounge inside:
   coffered gold ceiling, chandeliers, green carpet), _photos/1947/gallery-2.jpg (a new conference foyer: white panelled
   walls, chandeliers, patterned carpet). Both are interiors; no picture shows any outside change. */
VDMModels.define('1947', {
  name: 'Venetian Renovations',
  archetype: 'renovation',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'The Venetian already stands and is modelled by hand in the Guide (place venetian); the pictures show only new ' +
    'interiors (a lounge and a conference foyer) and the record speaks of the casino floor, nightlife and bars. So no ' +
    'building is drawn: only the construction touch where the map point falls, on the casino podium roof by the pool ' +
    'deck (the Guide draws that roof at about 10 m), set on the plain roof just east of the pool deck as the scene shows: ' +
    'a small rooftop tower crane, a fenced works pen with site cabins, stacked materials and a skip, work lights on short masts. Sizes assumed; ' +
    'clear 0 so the Guide\'s resort stays whole.',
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
      var pr = K.rect(24, -2, 30, 22, 0);
      pen(pr, 2.2);
      R.cap(K.offset(pr, .3), [], y0 + .05, R.L.concrete(.02, '#5c5850'));
      cabin(14, 5, y0, 0, true); cabin(14, 5, y0 + 2.62, 0, true); cabin(20.5, 5, y0, 0, false);
      for (var i = 0; i < 6; i++) R.box(28 + (i % 3) * 3.4, -8 + Math.floor(i / 3) * 2.6, y0, 2.8, 2, .9 + .5 * R.rand(), 0, R.L.paint('#6e6052', .02), R.L.paint('#8c7a64', .02));
      R.box(33, 4, y0, 5.5, 2.4, 1.6, 0, R.L.paint('#b85a20', .05), R.L.paint('#3a2c22', .01));       // skip
      // rooftop crane: mast on the roof, jib over the podium (no outside wall works: the renovation is inside)
      R.crane(13, -8, { y0: y0, h: 34, jib: 38, rot: PI * .1, mast: 1.6, head: 5 });
      mastLight(10, -12, 7, PI * .2, .14); mastLight(38, -12, 7, PI * .8, .12); mastLight(38, 8, 6, -PI * .7, .1);
      R.site(K.rect(24, -2, 44, 34, 0), { feather: 10, pad: false, halo: .1 });
    } else {
      R.site(K.rect(24, -2, 44, 34, 0), { feather: 10, pad: false, halo: .08 });
    }
    return R.finish();
  }
});
