/* Las Vegas Boulevard Project (id 2069), Transportation, Under Construction. Picture: _photos/2069/gallery-1.jpg (a map of
   the work phases along the Boulevard from I-215 to Sahara Avenue; no picture of the works themselves). */
VDMModels.define('2069', {
  name: 'Las Vegas Boulevard Project',
  archetype: 'utility and road works compound',
  status: 'Under Construction',
  clear: 30,
  rot: 0,
  offset: [0, -40],                 // the yard, south of the point, clear of the Tropicana viaduct
  note: 'The record describes water main replacement, resurfacing, new signals, lighting and power along the Boulevard; ' +
    'the only picture is the phase map. Clark County describes the current part as Phase C and D, a two year job from ' +
    'June 2025 replacing the water district\'s waterline on the Boulevard between Russell Road and Tropicana Avenue, worked ' +
    'overnight, and its look-ahead sheets list a 36-inch waterline install. The map point sits on the south side of ' +
    'Tropicana Avenue at the I-15 interchange, in the ground between the ramps (the yard stands about 40 m south of the point, clear of the viaduct), so it is modelled as the works yard there: ' +
    'a fenced compound about 40 x 28 m with stacked site cabins with lit windows, a stack of blue 36-inch pipe, cable ' +
    'spools, a trench with shoring and pipe in it, an excavator, a loader, a truck, light towers, and barriers with lamps ' +
    'and an arrow board along the kerb. Nothing new is built here; sizes are assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8c8' });
    var PI = Math.PI, uc = R.status === 'uc';
    var yard = K.rect(0, -13, 40, 28, .04);
    R.pad(yard, { color: '#8a8070' });                                                 // gravel
    R.hoarding(yard, { h: 2.2, spacing: 9, color: '#28323e' });

    // site cabins, two stacked and one beside, lit windows, a stair
    var Lcab = R.facade('plain', { H: 2.8, albedo: '#d8d4cc', color: '#ffd9a8' }), Lw = R.L.light('#ffe4c0', .9);
    [[-12, -4, 0], [-12, -4, 2.8], [-12, -8, 0]].forEach(function (c) { R.box(c[0], c[1], c[2], 12, 3, 2.8, .04, Lcab, R.L.concrete(.03, '#8a8680'));
      for (var w = -4; w <= 4; w += 4) [1.52, -1.52].forEach(function (o) { R.box(c[0] + w * Math.cos(.04), c[1] + w * Math.sin(.04) + o, c[2] + 1.1, 1.4, .05, 1, .04, Lw, Lw); }); });
    R.member([-4.5, -2.3, 0], [-6.5, -2.3, 2.8], 1, .2, R.L.paint('#8a8a88', .1));
    // the pipe stack: large blue water main in a pyramid
    var Lp = R.L.paint('#2c5aa0', .12);
    for (var row = 0; row < 3; row++) for (var k = 0; k < 4 - row; k++) { var y = -16 + k * 1.05 + row * .52, h = .5 + row * .9;
      R.member([4, y, h], [16, y, h], .95, .95, Lp, true); }
    [[10, -22], [13, -22]].forEach(function (p) { R.cyl(p[0], p[1], 1.1, .1, 1.3, 12, R.L.paint('#7a5a3a', .05), R.L.paint('#2a2a2a', .02)); });   // cable spools
    // the trench along the yard's south side, shoring boxes, the pipe going in
    var tr = [[-18, -24.5], [18, -24.5]];
    R.ribbon(tr, 3, .11, R.L.paint('#120f0c', .01));
    R.ribbon(R.sidePts(tr, 1.6), 1, .16, R.L.concrete(.02, '#6e5a44'));
    [-12, -2, 8].forEach(function (x) { R.box(x, -24.5, 0, 3.4, 2.3, .9, 0, R.L.paint('#c8a020', .1), R.L.paint('#8a7020', .05), true); });
    R.member([-17, -24.5, -.3], [17, -24.5, -.3], .92, .92, Lp, true);
    // machines and light towers
    R.machine('excavator', -2, -19, .1); R.machine('loader', 6, -7, PI * .9); R.machine('truck', -4, -14, PI);
    [[-19, 0], [19, -27]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 9, aim: Math.atan2(-13 - q[1], -q[0]), k: .26 }); });
    // barriers with amber lamps along the kerb of Tropicana Avenue
    for (var b = -26; b <= 26; b += 4) { R.box(b, 35.5, 0, 3.8, .6, .9, 0, R.L.concrete(.12, '#d8d4cc'), R.L.concrete(.08, '#c8c4bc'));
      if (b % 8 === 2 || b % 8 === -6) R.box(b, 35.5, .95, .25, .25, .25, 0, R.L.light('#ffa020', 2.4, 1), R.L.light('#ffa020', 2.4)); }
    R.box(30, 35, 0, 2.6, 1.2, 1.4, 0, R.L.paint('#e8a020', .1), R.L.paint('#222', .02));                     // arrow board
    R.box(30, 34.35, 1.6, 2.4, .1, 1.3, 0, R.L.light('#ffb030', 1.8));
    R.site(K.rect(0, 0, 64, 74, .04), { feather: 10 });
    return R.finish();
  }
});
