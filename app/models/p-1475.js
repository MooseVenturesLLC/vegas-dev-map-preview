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
    'plane; the north tower has a terraced wing in front, the south tower stands higher on a stone base with the pool deck ' +
    '("separated by a 70-foot elevation change", WATG; drawn as a 21 m stone base under the south tower, the step itself). Assumed: plans 70 x 22 m and 80 x 24 m, storeys 3.6 m (about 90 m), long faces toward the Strip to the ' +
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
    R.walls(pod, 0, ph, R.L.stoneBlock('#9a8670'), 0);   // the 70 ft stone base under the south tower
    R.walls(K.offset(pod, -.15), ph - 5, ph - .8, R.facade('glass', { H: 4.2, fb: 1.2, lit: .5, albedo: '#34404c', coat: .4, light: '#ffe4c4' }), ph - 5);
    R.walls(K.offset(pod, -.2), ph - .6, ph + 1.1, Lrail, ph - .6);
    R.deck(pod, [], ph, .03, '#b8ab95');
    var tR = tower(Rt[0], Rt[1], 80, 24, ph, 24, 19, 24);
    var pc = P(30, -14), pool = K.rect(pc[0], pc[1], 30, 8, A);
    R.pool(pool, ph, { halo: .14 }); R.loungers(pool, ph, { spacing: 2.6 });
    var pc2 = P(66, -12); R.pool(K.circle(pc2[0], pc2[1], 5, 20), ph, { halo: .1 });
    R.cabanas(P(4, -16)[0], P(4, -16)[1], A, 3, ph, { color: '#e6dccb' });
    [[10, -20], [20, -21], [44, -21], [56, -20], [76, -18], [84, -6], [-2, -8], [-2, 4]].forEach(function (u) { var p = P(u[0], u[1]); R.palm(p[0], p[1], { h: 10, y0: ph }); });
    // drive and arrival between the towers, palms down the slope
    var dr = [P(-30, -60), P(-20, -36), P(-8, -20), P(-6, 10)];
    R.road(dr, 8, { lanes: 0, lamps: 18, light: '#ffd8a8' });
    R.canopy(K.rect(P(-12, 4)[0], P(-12, 4)[1], 14, 10, A), 4.6, 5.4, { color: '#c8ae8a', soffit: .8 });
    [[-40, -44], [-24, -50], [-8, -40], [6, -36], [20, -40], [40, -42], [-90, -48], [-70, -52]].forEach(function (u) { var p = P(u[0], u[1]); R.palm(p[0], p[1], { h: 9 + R.rand() * 3 }); });

    /* ---- construction ---- */
    var site = K.rect(P(-8, -6)[0], P(-8, -6)[1], 210, 120, A);
    if (uc) {
      var cl = P(-66, 17), cr = P(52, 35);
      R.crane(cl[0], cl[1], { h: 100, jib: 55, rot: A + PI * .85 });
      R.crane(cr[0], cr[1], { h: 118, jib: 60, rot: A + PI * .15, color: '#d8d8d4' });
      R.hoist(P(-30, -11)[0], P(-30, -11)[1], 0, 25 * st, A + PI);
      [[-100, 40], [90, 50], [100, -40], [-104, -40]].forEach(function (u) { var p = P(u[0], u[1]); R.floodlight(p[0], p[1], { h: 16, aim: Math.atan2(-p[1], -p[0]), k: .12 }); });
      R.machine('mixer', P(-20, 40)[0], P(-20, 40)[1], A); R.machine('truck', P(0, 46)[0], P(0, 46)[1], A + PI); R.machine('loader', P(84, 40)[0], P(84, 40)[1], A + 2);
    }
    R.site(site, { feather: 24, padColor: uc ? '#25231f' : '#1e1f22' });
    return R.finish();
  }
});
