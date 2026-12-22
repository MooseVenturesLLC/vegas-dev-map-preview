/* Boulder Highway Project (id 2049), Transportation, Under Construction. Pictures: _photos/2049/hero.jpg (aerial: red
   centre bus lanes, island stations with curved light blue roofs staggered either side of a junction, green bike lanes,
   tall white lamps, rock and agave medians), _photos/2049/gallery-1.jpg (a junction: a gold and white rapid bus in the red
   centre lane, a platform with a slim shelter). Geometry: the two carriageways of North Boulder Highway from the
   OpenStreetMap data the city layer draws (z14 tiles, read 2026-12-18). In the model frame (rot -47.6) u runs south-east
   along the highway, v to the north-east: the north-west-bound carriageway lies on v = 0, the south-east-bound one on
   v = -32, the junction with Lake Mead Parkway at about u = 60. */
VDMModels.define('2049', {
  name: 'Boulder Highway Project',
  archetype: 'transport (centre bus lanes in an existing highway)',
  status: 'Under Construction',
  clear: 0,
  rot: -47.6,
  note: 'The renderings show red centre-running bus lanes with island stations under curved light blue roofs, green bike ' +
    'lanes and tall white lamps. Research: "Raised red concrete bus platforms, with stops placed in the center of the ' +
    'roadway"; "Construction has introduced hundreds of new street lights"; "not scheduled for completion until August ' +
    '2027" (FOX5, 2026-07-31); 400 new streetlights switched on in May 2026 (KTNV). The highway itself is drawn by the city ' +
    'layer from the map (its two carriageways about 32 m apart here, a 21 m median between them), so the model adds only ' +
    'the project\'s own work, in that median and along the edges: the red bus lanes, two staggered island stations on raised ' +
    'red platforms, green bike lanes painted on the outer lanes, the new tall white lamps, a bus; 270 m of the corridor ' +
    'north-west of the Lake Mead Parkway junction. Under construction: the platforms and lamps are in, one shelter is up and ' +
    'the other still a frame, the last stretch of the median toward the junction is a work zone behind barriers.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f4ff', material: 'precast' });
    var PI = Math.PI, uc = R.status === 'uc', U0 = -265, U1 = 10, Uw = uc ? -60 : U1, vc = -16;
    var Lred = R.L.paint('#a46a5e', .01), Lplat = R.L.concrete(.01, '#ae7468'), Lgreen = R.L.paint('#3c9a4a', .01), Lwhite = R.L.paint('#e8e8e4', .03);
    var Lmed = R.L.paint('#7a6a54', .02), Lpole = R.L.paint('#e6e8ea', .08), Lkr = R.L.concrete(.06, '#d8d4cc');

    /* ---- the red bus lanes down the median (the finished part) and the work zone beyond ---- */
    R.ribbon([[U0, vc], [Uw, vc]], 7.4, .27, Lred);
    R.ribbon([[U0, vc], [Uw, vc]], .2, .29, R.L.paint('#e8c838', .03));
    if (uc) { R.pad(K.rect((Uw + U1) / 2, vc, U1 - Uw, 13, 0), { color: '#8c8272', feather: 2 });
      [-6.8, 6.8].forEach(function (d) { for (var u = Uw; u < U1 - 3; u += 4.2) R.box(u + 2, vc + d, .1, 4, .6, .85, 0, Lkr, Lkr); });
      R.machine('excavator', Uw + 22, vc + 1, .2); R.machine('truck', Uw + 44, vc - 2, PI); R.machine('roller', Uw + 8, vc, 0);
      for (var q = 0; q < 5; q++) R.member([Uw + 50 + q * .1, vc + 3.4 - q * .9, .6], [Uw + 62, vc + 3.4 - q * .9, .6], .8, .8, R.L.concrete(.03, '#9a958a'), true);  // drain pipe laid out
      R.floodlight(Uw + 30, vc + 9, { h: 10, aim: -PI / 2, k: .12 }); }
    // planted median strips either side of the bus lanes where there is no platform
    function strip(u0, u1, v) { if (u1 - u0 < 3) return; R.ribbon([[u0, v], [u1, v]], 3.2, .4, Lmed);
      R.along([[u0, v], [u1, v]], 6).forEach(function (p, i) { if (i % 2) R.box(p.x, p.y, .3, 1.4, 1.1, .7, R.rand() * 3, R.L.concrete(.05, '#c4a880'), R.L.concrete(.05, '#c4a880'));
        else R.cyl(p.x, p.y, .7, .3, 1.1, 6, R.L.leaf('#5a7040', .25)); }); }

    /* ---- island stations on raised red concrete platforms, staggered: one on each side of the bus lanes ---- */
    function station(u0, sd, built) {
      var v = vc + sd * 5.5, len = 36, Lsh = R.L.shell('#86b4dc', .05, 1.4);
      R.box(u0 + len / 2, v, 0, len, 3.6, .5, 0, Lplat, Lplat);
      R.ribbon([[u0, v - sd * 1.6], [u0 + len, v - sd * 1.6]], .3, .51, R.L.paint('#e8c838', .03));       // the yellow platform edge
      for (var k = 0; k < 5; k++) { var uc2 = u0 + 6 + k * 6; R.member([uc2, v + sd * 1.2, .36], [uc2, v + sd * 1.2, 3.9], .22, .22, Lpole); }
      if (!built) { R.member([u0 + 6, v + sd * 1.2, 3.9], [u0 + 30, v + sd * 1.2, 3.9], .25, .35, Lpole); return; }
      R.surface(function (s, t) { return [u0 + 3 + s * 30, v + sd * (1.3 - 2.6 * t), 3.9 + .9 * Math.sin(PI * t)]; }, 6, 6, Lsh, { from: [u0 + 18, v, 0] });
      R.box(u0 + 18, v + sd * 1.6, .36, 26, .1, 2.3, 0, R.L.glassRoof('#cfe4f4', .2));
      R.box(u0 + 32, v, .36, 1.1, .5, 2.5, 0, R.L.light('#f4f8ff', 1.2), R.L.paint('#2a6ab0', .1));
      R.glow(u0 + 18, v, .45, 16, 3, 0, '#eaf2ff', .16);
    }
    station(-230, 1, true); strip(U0, -230, vc + 5.5); strip(-194, Uw, vc + 5.5);
    station(-150, -1, !uc); strip(U0, -150, vc - 5.5); strip(-114, Uw, vc - 5.5);

    /* ---- green bike lanes painted on the outer lane of each carriageway (city layer carriageways: 10.5 m) ---- */
    [4.2, -36.2].forEach(function (v) { R.ribbon([[U0, v], [U1 - 40, v]], 1.8, .27, Lgreen);
      R.along([[U0, v], [U1 - 40, v]], 40, { start: 12 }).forEach(function (p) { R.box(p.x, p.y, .28, 1.6, .9, .01, 0, Lwhite, Lwhite); }); });

    /* ---- the new tall white lamps along both outer edges ---- */
    [[7, -1], [-39.4, 1]].forEach(function (e) { var v = e[0], sd = e[1];
      R.along([[U0, v], [U1, v]], 36, { start: 8 }).forEach(function (p) {
        R.member([p.x, p.y, 0], [p.x, p.y, 11], .26, .26, Lpole); R.member([p.x, p.y, 11], [p.x, p.y + sd * 3, 11.4], .15, .15, Lpole);
        R.box(p.x, p.y + sd * 3.2, 11.2, 1.0, .5, .25, 0, R.L.light('#f4f6ff', 2.0), Lpole); R.glow(p.x, p.y + sd * 5, .2, 12, 9, 0, '#eef2ff', .07); }); });

    /* ---- a gold and white rapid bus at the finished station ---- */
    (function (u, v, r) { var Lb = R.L.paint('#d8a030', .06), Lw = R.L.light('#fff2dc', .5);
      R.box(u, v, .45, 18, 2.6, 2.9, r, Lb, R.L.paint('#e8e4dc', .06)); R.box(u, v, 1.6, 17.6, 2.65, 1.0, r, Lw, null, true);
      R.box(u, v, 3.35, 9, 2.2, .35, r, R.L.paint('#e8e4dc', .06), R.L.paint('#e8e4dc', .06)); })(-212, vc + 1.9, 0);

    R.site(K.rect((U0 + U1) / 2, vc, U1 - U0 + 10, 52, 0), { pad: false, halo: .07 });
    return R.finish();
  }
});
