/* Four Seasons Private Residences (id 1475), Non-Tourism, Under Construction. Pictures: _photos/1475/hero.jpg (day: two
   slab towers on the hillside at MacDonald Highlands, every floor a deep white slab edge with a glass rail, the glass set
   back behind it, tall tan stone piers between the bays, a thin bronze roof plane floating over the top floor; the left
   tower has a lower terraced wing stepping down in front of it; the right tower stands on a podium on a rock ledge with
   the pool deck and palms), _photos/1475/gallery-1.jpg (dusk: the same towers lit from inside, the Strip far behind). */
VDMModels.define('1475', {
  name: 'Four Seasons Private Residences',
  archetype: 'residential towers on a podium',
  status: 'Under Construction',
  clear: 150,
  rot: 0,
  note: 'Architect WATG. Two slab towers of 25 (north) and 24 (south) storeys (Resident, 2026-10-16), 171 residences; the ' +
    'architect stresses "horizontal expression, with pronounced floor lines": a white slab edge and glass rail on every floor, ' +
    'the glass set back, broad taupe stone piers between the glass bays (the architect\'s dusk view), a thin bronze roof ' +
    'plane; the north tower has a terraced wing in front, the south tower stands higher on a rock ledge with the pool deck ' +
    '("separated by a 70-foot elevation change", WATG; drawn as a 21 m ledge of broken brown rock under the south tower, planted along its rim, as the day view shows it; its shape on the sides the view does not show is assumed). Assumed: plans 70 x 22 m and 80 x 24 m, storeys 3.6 m (about 90 m), long faces toward the Strip to the ' +
    'north-west ("every residence oriented to maintain a direct view of the Las Vegas Strip", WATG). Under construction: ' +
    'both towers topped out with glass going on (Resident, 2026-10-16), so full-height frames with glass on all but the top few ' +
    'floors (assumed for December), bare slab edges above, two cranes, hoist, hoarding, site lights.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#d8c4a4', glass: '#3a4450', coat: .35, light: '#fff0dc', podium: '#c8b89c' } });
    var PI = Math.PI, uc = R.status === 'uc', st = 3.6;
    var A = -135 * PI / 180;                    // long faces look north-west (-v) and south-east (+v); -u is north-east
    var Lslab = R.L.mat('#e4e2dc'), Lrail = R.L.glassRoof('#9fb2c0', .06), Lpier = R.L.stoneBlock('#8e8274');
    var Lroof = R.L.paint('#5e4636', .06), Lsof = R.L.concrete(.12, '#8a6a50');

    /* a residential slab: glass set back, a balcony slab and glass rail on every floor, stone piers, a floating roof */
    function tower(cx, cy, w, d, y0, floors, clad, frame) {
      var ring = K.rect(cx, cy, w, d, A), core = K.rect(cx, cy, w - 2.4, d - 2.4, A), top = y0 + floors * st;
      var cf = uc ? clad : floors, cy1 = y0 + cf * st;
      var Lg = R.facade('glass', { H: floors * st, lit: .25, albedo: '#4a6688', coat: .7, light: '#ffe4c4', fb: Math.max(1.2, y0) });
      R.walls(core, y0, cy1, Lg, y0);
      for (var f = 1; f <= cf; f++) { var yy = y0 + f * st - .35, inner = K.offset(ring, 1.2);
        R.band(ring, inner, yy + .35, yy + .35, Lslab); R.walls(ring, yy, yy + .35, Lslab, yy);
        if (f < floors) R.walls(K.offset(ring, .1), yy + .35, yy + 1.4, Lrail, yy + .35); }
      // stone piers: across the long faces every third bay, and the ends
      // broad taupe stone piers between the glass bays (five on each long face, as in the architect's dusk view), and the ends
      var c = Math.cos(A), s = Math.sin(A), ph2 = (cf + (cf === floors ? 1.2 : 0)) * st;
      [-1, 1].forEach(function (sd) {
        for (var k = 0; k <= 4; k++) { var u = -w / 2 + 6 + k * (w - 12) / 4, v = sd * (d / 2 - 1.1);
          R.box(cx + u * c - v * s, cy + u * s + v * c, y0, 4.2, 2.4, ph2, A, Lpier, Lpier); }
        var ue = sd * (w / 2 - 1.1); R.box(cx + ue * c, cy + ue * s, y0, 2.4, d - 8, ph2, A, Lpier, Lpier); });
      if (cf === floors) {
        R.cap(core, [], top, R.L.roof(.3));
        var pent = K.rect(cx, cy, w - 10, d - 7, A);
        R.walls(pent, top, top + 4.2, R.facade('glass', { H: 4.2, lit: .7, albedo: '#3a4450', coat: .35, light: '#ffe4c4' }), top);
        var roofR = K.rect(cx, cy, w + 4, d + 4, A);
        R.cap(roofR, [], top + 5.2, Lsof, true); R.cap(roofR, [], top + 5.8, R.L.roof(.5));
        R.walls(roofR, top + 5.2, top + 5.8, Lroof, top + 5.2);
        R.walls(K.offset(roofR, .3), top + 5.15, top + 5.25, R.L.light('#ffe2c0', .9), top + 5.15);
        return { top: top + 5.8, ring: ring };
      }
      // under construction: bare floors above the cladding, a core a floor ahead
      var fr = R.frame(core, cy1, y0 + frame * st, { storey: st, cols: 9, lights: 5 });
      return { top: fr ? fr.coreTop : cy1, ring: ring };
    }

    /* ---- the left tower and its terraced wing, the right tower on its podium with the pool deck ---- */
    var c = Math.cos(A), s = Math.sin(A);
    function P(u, v) { return [u * c - v * s, u * s + v * c]; }
    var Lt = P(-66, 0), Rt = P(52, 18);
    var tL = tower(Lt[0], Lt[1], 70, 22, 0, 25, 21, 25);
    // the terraced wing stepping down in front of the left tower (toward the valley, north-west)
    var Lwg = R.facade('glass', { H: 6 * st, lit: .5, albedo: '#3a4450', coat: .35, light: '#ffe4c4' });
    for (var k = 0; k < 6; k++) { var vf = -11 - (6 - k) * 3.6, vm = (vf - 11) / 2, q = P(-66, vm), wr = K.rect(q[0], q[1], 40, -11 - vf, A), yk = (k + 1) * st;
      R.walls(wr, k * st, yk, Lwg, 0); R.cap(wr, [], yk, Lslab); R.walls(wr, yk - .35, yk, Lslab, yk - .35);
      var fq = P(-66, vf + .2); R.walls(K.rect(fq[0], fq[1], 40, .4, A), yk, yk + 1.1, Lrail, yk); }
    // the podium of the right tower: two levels in stone and glass, the pool deck on it toward the valley
    var podC = P(52, 4), pod = K.rect(podC[0], podC[1], 100, 56, A), ph = 21;
    /* the rock ledge it stands on, as the day view shows it: brown broken rock with planting along its rim, not a built wall. Columns of
       uneven width, every corner moved on its own both outward and up or down, so no fold runs from top to foot. The placer moves
       points lower than 4 m toward the land (all of the way under half a metre, less and less above): the lower rows sit at heights
       that spread evenly down the face where the land falls away, and bunch into a rough foot where it does not. Tones: duller and
       greyer than the picture's, because the evening light warms them. */
    var poc = K.orient(pod, true), rim = [], rock = ['#574c44', '#4b423c', '#5f544b', '#51453d', '#685d53', '#433b37'];
    poc.forEach(function (a, i) { var b = poc[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, pv = poc[(i + 3) % 4], l0 = Math.hypot(a[0] - pv[0], a[1] - pv[1]), at = [0], n;
      for (n = 0; n < 40 && at[n] < l - 6; n++) at.push(at[n] + 3 + R.rand() * R.rand() * 9); if (at.length > 1 && l - at[at.length - 1] < 3) at.pop();
      at.forEach(function (e, t) { var p = [a[0] + (b[0] - a[0]) * e / l, a[1] + (b[1] - a[1]) * e / l], ox = nx, oy = ny; if (!t) { ox = (nx + (a[1] - pv[1]) / l0) * .8; oy = (ny - (a[0] - pv[0]) / l0) * .8; }
        rim.push({ p: p, o: [ox, oy], k: p[0] * c + p[1] * s < 8 ? .4 : 1 }); }); });   // steeper on the side where the drive passes
    // the rows: distance out, height, how far a corner may stray out and up
    var prof = [[.4, ph, 0, 0], [2.2, 17.8, 1.5, 1.5], [3.6, 14, 1.8, 1.7], [5.8, 10.3, 2, 1.7], [7.2, 6.6, 2, 1.2], [9.4, 3, 2.2, .5], [11, 1.9, 2.4, .5], [13.4, .8, 3, .3], [15.6, -.4, 3.4, 0], [18, -4, 2, 0]], bw = 0;
    var grid = rim.map(function (q) { bw = bw * .45 + (R.rand() - .5) * 3.4; return prof.map(function (f, j) { var d = Math.max(.3, f[0] + (j ? bw * Math.min(1, j / 3) : 0) + (R.rand() - .5) * 2 * f[2]) * q.k; return [[q.p[0] + q.o[0] * d, q.p[1] + q.o[1] * d], f[1] + (R.rand() - .5) * 2 * f[3]]; }); }), pcn = K.centroid(poc);
    for (var gi = 0; gi < grid.length; gi++) { var g0 = grid[gi], g1 = grid[(gi + 1) % grid.length]; for (var gj = 0; gj < prof.length - 1; gj++) { var o = { from: [pcn[0], pcn[1], g0[gj + 1][1] - 6] }, dg = R.rand() < .5;
      (dg ? [[g0[gj], g0[gj + 1], g1[gj + 1]], [g0[gj], g1[gj + 1], g1[gj]]] : [[g0[gj], g0[gj + 1], g1[gj]], [g0[gj + 1], g1[gj + 1], g1[gj]]]).forEach(function (t) { R.facePoly(t, R.L.mat(rock[R.rand() * 6 | 0], .002), o); }); } }
    // planting: a band along the rim, and a few bushes on the upper ledges
    var green = ['#4e5a36', '#5a623c', '#434e30', '#646844'].map(function (h) { return R.L.leaf(h); });
    function bush(x, y, y0, r, h) { R.lathe(x, y, [[r * .8, y0 - .6], [r, y0 + h * .4], [.05, y0 + h]], 4, green[R.rand() * 4 | 0], R.rand() * 3); }
    R.along(poc.concat([poc[0]]), 4.4).forEach(function (q) { bush(q.x + (R.rand() - .5) * 1.8, q.y + (R.rand() - .5) * 1.8, ph, 1.3 + R.rand(), 1 + R.rand() * 1.3); });
    grid.forEach(function (g) { var m = 1 + (R.rand() * 3 | 0); if (R.rand() < .3) bush(g[m][0][0], g[m][0][1], g[m][1], .9 + R.rand() * .8, .9 + R.rand()); });
    R.walls(K.offset(pod, -.2), ph - .6, ph + 1.1, Lrail, ph - .6);
    R.deck(pod, [], ph, .03, '#b8ab95');
    var tR = tower(Rt[0], Rt[1], 80, 24, ph, 24, 19, 24);
    var pc = P(30, -14), pool = K.rect(pc[0], pc[1], 30, 8, A);
    R.pool(pool, ph, { halo: .14 }); R.loungers(pool, ph, { spacing: 2.6 });
    var pc2 = P(66, -12); R.pool(K.circle(pc2[0], pc2[1], 5, 20), ph, { halo: .1 });
    R.cabanas(P(4, -16)[0], P(4, -16)[1], A, 3, ph, { color: '#e6dccb' });
    [[10, -20], [20, -21], [44, -21], [56, -20], [76, -18], [84, -6], [-2, -8], [-2, 4]].forEach(function (u) { var p = P(u[0], u[1]); R.palm(p[0], p[1], { h: 10, y0: ph }); });
    // drive and arrival between the towers, palms down the slope
    var dr = [P(-30, -60), P(-20, -36), P(-8, -20), P(-6, 10)].reduce(function (o, q, i, l) { var v = l[i + 1]; for (var t = 0; v && t < 4; t++) o.push([q[0] + (v[0] - q[0]) * t / 4, q[1] + (v[1] - q[1]) * t / 4]); return v ? o : o.concat([q]); }, []);   // a point every 6 m or so, so it lies on the slope
    R.road(dr, 8, { lanes: 0, lamps: 18, light: '#ffd8a8' });
    R.canopy(K.rect(P(-12, 4)[0], P(-12, 4)[1], 14, 10, A), 4.6, 5.4, { color: '#c8ae8a', soffit: .8 });
    [[-40, -44], [-24, -50], [-8, -40], [6, -36], [20, -40], [40, -42], [-90, -48], [-70, -52]].forEach(function (u) { var p = P(u[0], u[1]); R.palm(p[0], p[1], { h: 9 + R.rand() * 3 }); });

    /* ---- construction ---- */
    var site = K.rect(P(5, -6)[0], P(5, -6)[1], 244, 122, A);   // takes in the foot of the rock ledge
    if (uc) {
      var cl = P(-66, 17), cr = P(52, 35);
      R.crane(cl[0], cl[1], { h: 100, jib: 55, rot: A + PI * .85 });
      R.crane(cr[0], cr[1], { h: 118, jib: 60, rot: A + PI * .15, color: '#d8d8d4' });
      R.hoist(P(-30, -11)[0], P(-30, -11)[1], 0, 25 * st, A + PI);
      [[-100, 40], [90, 50], [100, -40], [-104, -40]].forEach(function (u) { var p = P(u[0], u[1]); R.floodlight(p[0], p[1], { h: 16, aim: Math.atan2(-p[1], -p[0]), k: .12 }); });
      R.machine('mixer', P(-20, 40)[0], P(-20, 40)[1], A); R.machine('truck', P(0, 46)[0], P(0, 46)[1], A + PI); R.machine('loader', P(84, 40)[0], P(84, 40)[1], A + 2);
    }
    // a point every 10 m, so the line lies on the slope
    site = site.reduce(function (o, a, i) { var b = site[(i + 1) % 4], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10); for (var t = 0; t < n; t++) o.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]); return o; }, []);
    /* the slope itself. The map draws its own land 4 m lower inside a model's cleared circle (clear: 150) and brings it back up over
       about 100 m outside it (modules/farview.worker.js). So the model lays its own ground over that whole circle, one square of the
       elevation data at a time (a zoom 13 pixel, about 15 m), and lets it go down into the land over a wide band, in an uneven line.
       Tone: the hillside's own, worked out from the map's picture of this place (the first one stood out as a pale sheet). */
    var LAT = 35.999407, LNG = -115.032232, N13 = 2097152, CW = 360 / N13 * 111320 * Math.cos(LAT * PI / 180);
    var fx = (LNG + 180) / 360 * N13 - .5, fy = (1 - Math.log(Math.tan(LAT * PI / 180) + 1 / Math.cos(LAT * PI / 180)) / PI) / 2 * N13 - .5, gid = {}, Lsoil = R.L.mat('#4c3e33', .002), ix, iy; fx -= Math.floor(fx); fy -= Math.floor(fy);
    function sm(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
    function wav(x, y) { return .5 * Math.sin(x * .031 + 1.7 * Math.sin(y * .019)) + .3 * Math.sin(y * .057 + 1.3 * Math.sin(x * .023 + 2)) + .2 * Math.sin((x - y) * .083 + .7); }
    function gnd(a, b) { var k = a + ',' + b; if (gid[k]) return gid[k]; var x = (a - fx) * CW, y = (b + fy) * CW, d = Math.hypot(x, y) + 24 * wav(x, y) + (R.rand() - .5) * 9, h = -.12 - 4.9 * sm((d - 150) / 78), m = 1 + .1 * wav(y * 1.3 + 40, x) + .07 * (R.rand() - .5);
      return (gid[k] = [R.M.v(x, h, y, 0, 1, 0, x, y, Object.assign({}, Lsoil, { ar: Lsoil.ar * m, ag: Lsoil.ag * m, ab: Lsoil.ab * m })), h]); }
    for (iy = -17; iy < 17; iy++) for (ix = -17; ix < 17; ix++) { if (Math.hypot(ix + .5, iy + .5) > 17) continue; var g4 = [gnd(ix, iy), gnd(ix + 1, iy), gnd(ix + 1, iy + 1), gnd(ix, iy + 1)];
      if (g4.some(function (q) { return q[1] > -4.4; })) R.M.quad(g4[0][0], g4[1][0], g4[2][0], g4[3][0], 0, 1, 0); }
    // low planting on the slope: the map clears its own desert plants inside the outline. Thicker below the ledge, as in the day view
    var keep = [K.rect(podC[0], podC[1], 122, 78, A), K.rect(P(-66, -14)[0], P(-66, -14)[1], 78, 56, A), K.rect(P(-16, -26)[0], P(-16, -26)[1], 34, 76, A)];
    for (ix = 0; ix < 215; ix++) { var sq = ix < 90 ? P(6 + R.rand() * 116, -36 - R.rand() * R.rand() * 26) : P(5 + (R.rand() - .5) * 236, -6 + (R.rand() - .5) * 116); if (keep.some(function (r) { return K.inRing(sq, r); })) continue;
      var sr = .7 + R.rand() * (ix < 90 ? 1.1 : .5); R.lathe(sq[0], sq[1], [[sr, -.4], [sr * .3, .45]], 5, green[R.rand() * 4 | 0], R.rand() * 3); }   // kept under half a metre, or the placer would stretch them on the slope
    R.site(site, { pad: false });
    return R.finish();
  }
});
