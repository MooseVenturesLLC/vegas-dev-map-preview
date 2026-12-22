/* LAS Airport Connector Tunnel Repaving (id 3806), Transportation, Under Construction. Picture: _photos/3806/hero.jpg (a
   stock image: an airport direction sign reading Las Vegas and a plane landing; nothing of the tunnel or the works). */
VDMModels.define('3806', {
  name: 'LAS Airport Connector Tunnel Repaving',
  archetype: 'road works (repaving at a tunnel portal)',
  status: 'Under Construction',
  clear: 0,
  rot: 162,
  offset: [-7, 32],
  note: 'GRADE B (the record and the street data; no picture of the work). A repaving of the Airport Connector tunnel under ' +
    'the runways (record: Las Vegas Paving, about $2.4 million). From the street data: the map point is the tunnel\'s ' +
    'south portal, the two carriageways about 29 m apart entering it heading north-north-east (the model is turned 162 ' +
    'degrees and moved 33 m to sit on the portal). The finished form: the portal (two bores in a concrete headwall, wing ' +
    'walls, the trench walls of the approach) and both carriageways of the approach in fresh black asphalt with new lane ' +
    'and edge paint; the tunnel\'s own new pavement lies out of sight under the runways. Assumed: two lanes each way, ' +
    'the wall heights, the trench length, that the approach was resurfaced with the tunnel. The old work-site dressing ' +
    '(cones, paver, rollers) is kept only for the work-site view (&forms=site).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc' });
    var PI = Math.PI, i, S = 14.7;                       // half the distance between the carriageways' centres
    var Lc = R.L.concrete(.14, '#c8c2b6'), Ldk = R.L.paint('#050506', .0);
    /* model frame: approach along +y, the tunnel toward -y; the northbound carriageway on +x */

    /* ---- the trench walls of the approach, rising toward the portal, and the median wall ---- */
    function wallTop(x, y) { return y > 120 ? .8 : .8 + 6.6 * Math.pow((120 - y) / 120, 1.4); }
    [-1, 1].forEach(function (sd) { R.prism(K.rect(sd * (S + 6.4), 60, .8, 120, 0), 0, wallTop, Lc, {}); R.box(sd * (S + 10), 4, 0, 8, 7, 8.6, 0, Lc); });
    R.prism(K.rect(0, 60, .8, 120, 0), 0, function (x, y) { return y > 120 ? .9 : .9 + 2 * Math.pow((120 - y) / 120, 1.4); }, Lc, {});

    /* ---- the portal: headwall with two bores, the lit lintel, the cover ---- */
    R.box(0, -1.5, 0, 2 * S + 22, 3, 9, 0, Lc, R.L.concrete(.05, '#8a867e'));
    [-S, S].forEach(function (x) { R.box(x, .05, 0, 11, .2, 6.2, 0, Ldk, Ldk);
      for (var k = 0; k < 3; k++) R.box(x - 3.5 + k * 3.5, .3, 5.6, 1.4, .1, .2, 0, R.L.light('#ffe2b8', 1.6)); R.glow(x, 6, .2, 6, 7, 0, '#ffd8a8', .18); });
    R.box(0, .2, 6.2, 2 * S + 22, .4, .5, 0, R.L.concrete(.1, '#e2ddd2'));

    /* ---- the finished repaving: both carriageways in fresh black asphalt with crisp new lane paint, from the portal out
       along the approach (the tunnel's own pavement, out of sight under the runways, is the bulk of the work) ---- */
    var N = -S, uc = R.status === 'uc';
    if (!uc) {
      [-S, S].forEach(function (x) { R.road([[x, 1], [x, 150]], 8.4, { y: .13, lanes: 2, kerb: false, light: '#ffe2c0' });
        [-1, 1].forEach(function (sd) { R.ribbon([[x + sd * 4.0, 1], [x + sd * 4.0, 150]], .18, .15, R.L.mat('#e8e6e0')); }); });
    }
    if (uc) {
    R.ribbon([[N, 4], [N, 92]], 8.6, .3, R.L.paint('#0c0c0d', .0));
    R.along([[N + 4.2, 130], [N + 1.6, 104], [N - 4.2, 86], [N - 4.2, 4]], 4.5).forEach(function (p) { R.cone(p.x, p.y, .32, .3, .85, R.L.paint('#ff6a10', .1), 6); });
    R.box(N - 2, 136, 0, 3.4, 2.2, 2.8, PI / 2, R.L.paint('#d8a020', .06), R.L.paint('#d8a020', .06));
    R.box(N - 2, 134.3, 1.1, 2.0, .06, 1.4, 0, R.L.light('#ffb030', 2.2));
    R.box(N, 70, .3, 6.2, 3.4, 2.4, PI / 2, R.L.paint('#d6a014', .08), R.L.paint('#2a2a2c', .02));
    R.box(N, 66.4, .3, 1.2, 3.8, .8, PI / 2, R.L.paint('#d6a014', .08), R.L.paint('#2a2a2c', .02));
    R.box(N, 71.5, 2.7, 1.6, 1.6, 1.5, PI / 2, R.L.paint('#d6a014', .08), R.L.paint('#2a2a2c', .02));
    R.machine('roller', N, 52, PI / 2); R.machine('roller', N - .6, 30, PI / 2); R.machine('truck', N, 82, -PI / 2);
    R.box(N, 104, .3, 11, 2.6, 2.6, PI / 2, R.L.paint('#d8c840', .06), R.L.paint('#2a2a2c', .02));
    R.member([N, 109, 2.6], [N, 116, 4.4], .9, .5, R.L.paint('#2a2a2c', .02));
    [[N - 8.5, 92], [N - 8.5, 60], [N - 8.5, 28]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 7, aim: 0, k: .14 }); });

    }
    R.site(K.rect(0, 74, 2 * S + 16, 152, 0), { feather: 6, pad: false });
    return R.finish();
  }
});
