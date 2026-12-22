/* Horizon Lateral Pipeline (id 2057), Non-Tourism, Planned. Pictures: _photos/2057/hero.jpg (a route map on an aerial block
   of the valley: a north and a south corridor across Henderson), _photos/2057/research/phased-map.jpg (the water
   authority's phased implementation map: the pumping stations, reservoirs and the two Phase II alternatives; the north
   alternative runs east through Henderson to the Paradise Hills pumping station). No building is pictured: a pipeline is
   buried. */
VDMModels.define('2057', {
  name: 'Horizon Lateral Pipeline',
  archetype: 'infrastructure (pipeline works)',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'The map point lies on East Horizon Ridge Parkway in Henderson, south of its roundabout with Paradise Hills Drive, ' +
    'on the line of the north alternative in the water authority\'s map (the authority names the south alignment, a ' +
    'tunnel under Sloan Canyon, as preferred; the final route is still to be chosen). As the method asks for a pipeline, ' +
    'drawn is the visible part of building it in the street: a 300 m work zone in the parkway\'s east lanes behind ' +
    'concrete barriers and cones, an open trench with a length of large steel pipe laid in it (the diameter is not ' +
    'published; drawn about 2.4 m), sections strung alongside, steel road plates, two excavators, a loader, trucks, ' +
    'arrow boards and work lights. Construction is expected from early 2027 to 2030 (water authority). Nothing is ' +
    'cleared (clear 0): the houses along the parkway stay.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef0f6', material: { stone: '#c9b598', light: '#fff0dc' } });
    var PI = Math.PI;
    var Lpipe = R.L.paint('#5a80aa', .16), Lkr = R.L.concrete(.12, '#cfcac0'), Ltr = R.L.paint('#1a1714', 0), Lplate = R.L.paint('#4a4a4c', .06);
    function tube(x0, y0, x1, y1, h, r, L) {
      var dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
      R.surface(function (s, t) { var a = t * 2 * PI; return [x0 + dx * s + nx * Math.cos(a) * r, y0 + dy * s + ny * Math.cos(a) * r, h + Math.sin(a) * r]; }, 1, 14, L, { from: [(x0 + x1) / 2, (y0 + y1) / 2, h], both: true });
    }
    // the parkway's line (map data): south from the roundabout, a little east of south
    var A = [-58, 40], B = [-22, -260], ux = (B[0] - A[0]) / 300.2, uy = (B[1] - A[1]) / 300.2, nx = -uy, ny = ux;   // n points east (left of travel southward)
    var P = function (t, off) { return [A[0] + ux * t + nx * off, A[1] + uy * t + ny * off]; };        // off > 0: east of the centre line
    var rot = Math.atan2(uy, ux);

    /* ---- the work zone in the east lanes: barriers, the trench, plates, the pipe ---- */
    [[3, 0, 300], [13, 0, 300]].forEach(function (e) { for (var t = e[1]; t < e[2]; t += 6.2) { var p = P(t + 3, e[0]); R.box(p[0], p[1], 0, 6, .6, .82, rot, Lkr, Lkr); } });
    R.ribbon([P(10, 7.6), P(290, 7.6)], 3.2, .09, Ltr);
    R.ribbon([P(10, 7.6), P(290, 7.6)], 5.2, .07, R.L.concrete(.012, '#6a5a48'));
    tube(P(150, 7.6)[0], P(150, 7.6)[1], P(290, 7.6)[0], P(290, 7.6)[1], .3, 1.2, Lpipe);
    for (var k = 0; k < 6; k++) { var a = P(20 + k * 13, 10.8), b = P(32 + k * 13, 10.8); tube(a[0], a[1], b[0], b[1], 1.3, 1.2, Lpipe); }
    for (k = 0; k < 4; k++) { var q = P(110 + k * 4, 7.6); R.box(q[0], q[1], .1, 3.8, 6, .05, rot, Lplate, Lplate); }
    // spoil on the shoulder side, cones along the open lane
    R.surface(function (s, t) { var p = P(160 + 120 * s, 11.6 + Math.cos(t * PI) * 1.4); return [p[0], p[1], .1 + Math.sin(t * PI) * 1.2]; }, 8, 4, R.L.concrete(.015, '#7a6850'), { from: [P(220, 11.6)[0], P(220, 11.6)[1], -2] });
    for (var c = -30; c < 0; c += 4) { var cp = P(c, 3 + (c + 30) * .33); R.box(cp[0], cp[1], 0, .4, .4, .7, rot, R.L.paint('#f06a1a', .08), R.L.paint('#f4f0ea', .06)); }
    // arrow board trailer at the taper
    var ab = P(-36, 6); R.box(ab[0], ab[1], 0, 1.8, 2.4, 1.0, rot, R.L.paint('#e6b020', .1)); R.box(ab[0], ab[1], 1.0, .2, 2.4, 1.5, rot, R.L.light('#ffb030', 1.8));

    /* ---- machines and lights ---- */
    var m1 = P(140, 10), m2 = P(240, 10), m3 = P(80, 10.5), m4 = P(200, 10.5);
    R.machine('excavator', m1[0], m1[1], rot + PI / 2); R.machine('excavator', m2[0], m2[1], rot + PI / 2);
    R.machine('loader', m3[0], m3[1], rot); R.machine('truck', m4[0], m4[1], rot + PI);
    [P(60, 14.5), P(170, 14.5), P(270, 14.5)].forEach(function (p) { R.floodlight(p[0], p[1], { h: 8, aim: rot + PI / 2, k: .1 }); });
    return R.finish();
  }
});
