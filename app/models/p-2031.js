/* Sunset Station Renovations (id 2031), Tourism, Under Construction. Pictures: _photos/2031/gallery-1.jpg (inside: the new
   sportsbook, a round centre bar under a big ring of video walls), _photos/2031/gallery-2.jpg (inside: a round bar under
   a mirrored ceiling with stained glass arches). Both are interiors of the casino that already stands. */
(function () { if (window.DevKit) { DevKit.noCrane = DevKit.noCrane || {}; DevKit.noCrane['2031'] = 1; } })();   // the hotel stands: no crane beside it
VDMModels.define('2031', {
  name: 'Sunset Station Renovations',
  archetype: 'renovation (the standing hotel tower)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'GRADE A for what is shown, with a known gap. The renovation is inside the casino that already stands: "a new ' +
    'sportsbook, a country western bar, a Mexican restaurant, and a redesigned center bar" (project record); both pictures ' +
    'are interiors and no outside work was found published (searched 2026-12-18 and 2026-12-22). So the finished project ' +
    'is the resort as it stands, and the finished form is its outline inside the ring road (read from our map, not ' +
    'surveyed; nothing is cleared). The old work yard in the ' +
    'car park is gone (design first). The city layer ' +
    'draws Sunset Station as one low flat block, so its 21-storey, 230 ft hotel tower (Wikipedia, read 2026-12-22) is modelled here, ' +
    'read from an aerial photograph on Wikimedia Commons (2015-05-25; see the notes at the tower). Assumed: its back, taken as the ' +
    'front, and the depths of the lower steps. Not drawn: the domed clock tower and small towers at the casino entrance.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'stucco' }), i;
    /* the resort inside its own ring road, as our map draws it (open map data, read from our page on 2026-12-23). Not surveyed, not a
       property line: the resort's front car parks along Sunset Road lie outside it. */
    var LAND = [[-381, 89], [-370, 105], [-346, 112], [-238, 110], [-209, 99], [-167, 64], [-110, 35], [-34, 28], [10, 37], [44, 56], [84, 77], [145, 97], [235, 101], [242, 70], [262, 32], [262, -156], [247, -179], [210, -191], [149, -201], [129, -227], [126, -313], [93, -337], [13, -352], [-17, -381], [-21, -446], [-39, -470], [-122, -472], [-129, -441], [-143, -399], [-143, -321], [-213, -313], [-223, -297], [-223, -6], [-373, -11], [-382, 4]];
    /* a point every 10 m: the kit draws each side of an outline as one straight strip, and a long one sinks into the land between its
       ends */
    var ring = []; LAND.forEach(function (a, i) { var b = LAND[(i + 1) % LAND.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10)); for (var t = 0; t < n; t++) ring.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]); });
    R.site(K.orient(ring, true), { pad: false, halo: .06 });

    /* ---- the hotel tower, missing from the map's own flat block. Read from an aerial photograph of 2015-05-25 taken from the north
       (Wikimedia Commons, "Sunset Station, Henderson, Nevada (18197935951).jpg", CC BY-SA 2.0): its camera was worked out from the
       corners of the casino, the garage and the shop row on our map, and the tower's corners read off it, good to about 4 m.
       It stands on the long arm of the casino that points to the pool. s runs along the arm's north-east face from its north-west
       end, v goes back from that face. Height: 21 floors, 230 ft (70 m; Wikipedia, read 2026-12-22); the photograph gives 71 m. ---- */
    var A0 = [72.5, -12.9], U = [.675, -.738], RT = Math.atan2(-U[1], -U[0]), PI = Math.PI;
    function P(s, v) { return [A0[0] + U[0] * s + U[1] * v, A0[1] + U[1] * s - U[0] * v]; }
    function blk(s0, s1, v0, v1) { return K.orient([P(s0, v0), P(s1, v0), P(s1, v1), P(s0, v1)], true); }
    var Lw = R.L.stucco ? R.L.stucco('#a99a78') : R.L.mat('#a99a78', .004), Lw2 = R.L.mat('#b8aa88', .004), Lband = R.L.mat('#c2b694', .004), Lroof = R.L.mat('#918c80', .002);
    var Ltile = R.L.tile('#8a4038', 1.2, .02), Ldome = R.L.shell('#6e4036', .02, 1.2), Lsun = R.L.mat('#7a4a2a', .004), GL = -5;
    var Lwin = R.facade('glass', { H: 60, storey: 2.95, lit: .3, coat: .25, albedo: '#3c4048', light: '#ffdcae' });
    function solid(q, y1, L, para) { R.walls(q, GL, y1, L, GL); R.cap(q, [], y1 - (para || 0), Lroof); if (para) R.walls(K.offset(q, .4).slice().reverse(), y1 - para, y1, L, 0);
      R.walls(K.offset(q, -.35), y1 - 1.0, y1 - .2, Lband, y1 - 1.0); R.band(K.offset(q, -.35), q, y1 - .2, y1 - .2, Lband); R.band(q, K.offset(q, -.35), y1 - 1.0, y1 - 1.0, Lband); }
    // a flat piece on a long face: a list of [s, height], on the front (v = 0 side) or the back
    function onFace(pts, v, front, L) { R.facePoly(pts.map(function (q) { return [P(q[0], v + (front ? -.12 : .12)), q[1]]; }), L, { toward: front ? [-U[1], U[0], 0] : [U[1], -U[0], 0] }); }
    var MH = 65.5, D = 23;                                                   // the main slab: 45 m long, ten bays of windows on each long face
    solid(blk(57, 104, 0, D), MH, Lw, 1.2);
    [0, D].forEach(function (v, n) { var fr = !n;
      for (var b = 0; b < 10; b++) { var c = 59.4 + b * 4.3, hw = 1.25, top = 59.6, arch = [];
        onFace([[c - hw, 14], [c + hw, 14], [c + hw, 49.6], [c - hw, 49.6]], v, fr, Lwin);
        for (var t = 0; t <= 6; t++) arch.push([c + hw * Math.cos(t / 6 * PI), top - hw + hw * Math.sin(t / 6 * PI)]);
        onFace([[c - hw, 51.2], [c + hw, 51.2]].concat(arch), v, fr, Lwin); }
      for (b = 0; b < 11; b++) { var h0 = 16.7 + b * 3; R.member([P(57.6, v + (fr ? -.1 : .1))[0], P(57.6, v + (fr ? -.1 : .1))[1], h0], [P(100, v + (fr ? -.1 : .1))[0], P(100, v + (fr ? -.1 : .1))[1], h0], .35, .7, Lw); }   // the floors between the windows
      // the shaped gable over the middle with its bronze sun, and the thin bands under the arches and at the foot
      var g = 80, off = fr ? -.3 : .3; [1, -1].forEach(function (k) { onFace([[g - 7, MH - 1], [g + 7, MH - 1], [g + 6.6, MH + .8], [g + 4, MH + 1.6], [g + 2.6, MH + 3.4], [g - 2.6, MH + 3.4], [g - 4, MH + 1.6], [g - 6.6, MH + .8]], v + off, fr ? k > 0 : k < 0, Lband); });
      var sun = []; for (var q = 0; q < 24; q++) { var rr = q % 2 ? 1.6 : 2.4; sun.push([g + rr * Math.cos(q / 24 * 2 * PI), MH + .4 + rr * Math.sin(q / 24 * 2 * PI)]); } onFace(sun, v + off * 1.6, fr, Lsun);
      [50.4, 61.0].forEach(function (h) { var a = P(57, v + (fr ? -.15 : .15)), e = P(102, v + (fr ? -.15 : .15)); R.member([a[0], a[1], h], [e[0], e[1], h], .4, .5, Lband); }); });
    // the name along the top of the front, either side of the sun, as in the photograph
    [['SUNSET', 90.5], ['STATION', 68.5]].forEach(function (w) { var c = P(w[1], -.4); R.sign(c[0], c[1], 61.7, 15, 2.7, RT, { name: w[0], style: 'painted', albedo: '#4a2a22' }); });
    // the end pavilion toward the pool: a taller square block with pilasters and four small domes on its corners
    solid(blk(103.5, 117, -2.6, D + 1), 69.6, Lw2, 1.6);
    [[105, -2.6], [115.5, -2.6], [105, D + 1], [115.5, D + 1]].forEach(function (q) { var f = q[1] < 0 ? -1 : 1, c = P(q[0], q[1] + f * .1); R.box(c[0], c[1], GL, 1.7, .7, 63.5, RT, Lband, Lband); });
    [[104.6, -1.5], [115.9, -1.5], [104.6, D - .1], [115.9, D - .1]].forEach(function (q) { var c = P(q[0], q[1]); R.box(c[0], c[1], 69, 2.6, 2.6, 1.8, RT, Lw2, Lw2); R.lathe(c[0], c[1], [[1.4, 70.8], [1.2, 71.9], [.6, 72.7], [.12, 73.1], [.05, 74.4]], 8, Ldome); });
    [59.5, 66.2].forEach(function (h) { R.walls(K.offset(blk(103.5, 117, -2.6, D + 1), -.3), h, h + .5, Lband, h); });
    // the steps down to the casino: a shoulder with a tiled roof, a lower one behind it, and a low wing in front of them
    var sh = blk(41, 57, 2.5, 14); solid(sh, 51.5, Lw, 0);
    (function () { var o = [P(40.2, 1.7), P(57, 1.7), P(57, 14.8), P(40.2, 14.8)], a = P(46, 8.2), b = P(57, 8.2), H = 51.5, T = 55, f = { from: [P(50, 8)[0], P(50, 8)[1], 40] };
      R.facePoly([[o[0], H], [o[1], H], [b, T], [a, T]], Ltile, f); R.facePoly([[o[2], H], [o[3], H], [a, T], [b, T]], Ltile, f); R.facePoly([[o[3], H], [o[0], H], [a, T]], Ltile, f); })();
    solid(blk(42.5, 57, 14, 21), 46.5, Lw, 0);
    solid(blk(46.5, 61, -4, 6), 39.4, Lw2, 1.1);
    for (i = 0; i < 9; i++) { var hy = 14 + i * 2.75; [[-4, true]].forEach(function (q) { onFace([[58.2, hy], [60, hy], [60, hy + 1.5], [58.2, hy + 1.5]], q[0], q[1], Lwin); }); }
    return R.finish();
  }
});
