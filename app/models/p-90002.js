/* Spring Mountain Road Improvements - Phase 2 (id 90002), Transportation, Under Construction. GRADE B: the work is
   documented in words only; the road's line is exact.
   Sources (read 2026-12-22):
   - Clark County news (clarkcountynv.gov/news/120926-spring-mountain-rd-project): "from Rainbow Blvd to Decatur Blvd",
     repaving, "Raised center medians", "ADA upgrades to sidewalks and crossings", "Traffic signal modifications", new ITS,
     "upgrades to existing street lighting", "$5.7 million", completion "Fall 2027". No drawing or picture published.
   - The road's centre line and the Jones Boulevard and Duneville Street junctions: Clark County street centre lines
     (maps.clarkcountynv.gov, OpenData/Transportation layer 3, read 2026-12-22), in local metres round the list's point
     (x east, y north); the list's point is the Jones Boulevard junction, about the middle of the two miles. */
VDMModels.define('90002', {
  name: 'Spring Mountain Road Improvements - Phase 2',
  archetype: 'transport (road: raised medians, signals, lights)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'Nothing new stands up here: the visible change is the raised centre median the county is building down the middle ' +
    'of Spring Mountain Road, with the signals at the junctions modified and the street lights upgraded. Drawn on the ' +
    'county\'s own centre line for about 1.1 km either side of the Jones Boulevard junction (the middle of the two-mile ' +
    'job; the city layer draws the road itself): a kerbed median about 4.5 m wide, narrowing to a nose at each turn pocket, ' +
    'signal mast arms at the Jones junction, LED street lights along both kerbs. Assumed: the median\'s width and its rock ' +
    'and desert-plant finish, the turn-pocket lengths, the light spacing, the kerb-to-kerb width (about 30 m).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f4ff', material: 'precast' });
    var PI = Math.PI;
    var CL = [[-806, 9], [-605, 5], [-401, 1], [-194, -3], [4, -6], [194, 4], [384, 15], [574, 27], [763, 40]];
    var Lkerb = R.L.mat('#c9c3b8', .01), Lrock = R.L.stoneBlock('#9c8a76'), Lpole = R.L.paint('#7e8084', .02), Lamp = R.L.light('#f4f0e6', 1.9);
    function yAt(x) { for (var i = 0; i < CL.length - 1; i++) { var a = CL[i], b = CL[i + 1]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return 0; }
    /* a median between x0 and x1: full width in the middle, a nose at either end (turn pockets) */
    function median(x0, x1) {
      var n = Math.max(4, Math.round((x1 - x0) / 12)), top = [], bot = [], i;
      for (i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, e = Math.min(x - x0, x1 - x) / 45, w = 2.25 * Math.min(1, .3 + .7 * Math.min(1, e));
        top.push([x, yAt(x) + w]); bot.push([x, yAt(x) - w]); }
      var ring = K.orient(bot.concat(top.reverse()), true);
      R.walls(ring, 0, .2, Lkerb, 0); R.cap(ring, [], .2, Lrock);
      for (i = 1; i < n; i += 2) { var xs = x0 + (x1 - x0) * i / n; R.tree(xs + R.rand() * 4, yAt(xs) + (R.rand() - .5) * 1.2, { h: 1.3 + R.rand() * .6, r: .8, y0: .2 }); }
    }
    median(-760, -415); median(-388, -60); median(60, 370); median(398, 740);
    /* street lights along both kerbs (about 15 m from the centre line) */
    for (var x = -780; x <= 760; x += 52) { if (Math.abs(x) < 30 || Math.abs(x - 384) < 14) continue; [1, -1].forEach(function (sd) {
      var y = yAt(x) + sd * 15.5; R.member([x, y, 0], [x, y, 10.5], .22, .22, Lpole); R.member([x, y, 10.5], [x, y - sd * 2.4, 10.5], .12, .12, Lpole);
      R.box(x, y - sd * 2.7, 10.3, .8, .35, .2, 0, Lamp, Lamp); R.glow(x, y - sd * 3.2, .2, 10, 8, 0, '#f4ead8', .05); }); }
    /* signal mast arms at the Jones Boulevard junction */
    [[-18, 16, -1], [20, -22, 1], [20, 16, -1], [-18, -22, 1]].forEach(function (c, i) {
      var x = c[0], y = c[1], arm = [x, y + (y > 0 ? -12 : 12)];
      R.member([x, y, 0], [x, y, 7.2], .35, .35, Lpole); R.member([x, y, 6.8], [arm[0], arm[1], 6.8], .22, .22, Lpole);
      for (var k = 1; k <= 3; k++) { var f = k / 3.2, sx = x + (arm[0] - x) * f, sy = y + (arm[1] - y) * f;
        R.box(sx, sy, 5.6, .45, .45, 1.2, 0, R.L.mat('#2a2a2c', .01), R.L.mat('#2a2a2c', .01)); R.box(sx, sy, 6.4, .2, .2, .2, 0, R.L.light('#ff3a2a', 1.6), R.L.light('#ff3a2a', 1.6)); } });
    /* the site: a band along the modelled stretch */
    var top = [], bot = []; for (var xx = -800; xx <= 760; xx += 40) { top.push([xx, yAt(Math.min(763, xx)) + 19]); bot.push([xx, yAt(Math.min(763, xx)) - 19]); }
    R.site(K.orient(bot.concat(top.reverse()), true), { pad: false, halo: .05 });
    return R.finish();
  }
});
