/* Laughlin/Bullhead International Airport Terminal Expansion (id 3037), Non-Tourism, Under Construction. Picture:
   _photos/3037/hero.jpg (a white-model rendering of the proposed terminal from the landside, high up: a long, low building
   in three parts under shallow hipped grey roofs with deep eaves, walls of dark red panels with ribbon windows, a taller
   glazed hall in the middle, a smaller block at the end, then a long glazed walkway to the existing terminal; four
   narrow-body jets parked nose-in along the airside). */
VDMModels.define('3037', {
  name: 'Laughlin/Bullhead International Airport Terminal Expansion',
  archetype: 'transport (airport terminal)',
  status: 'Under Construction',
  clear: 0,
  rot: 90,
  offset: [215, -185],
  note: 'As the rendering shows: a long single storey terminal under shallow hipped grey metal roofs with deep eaves, dark ' +
    'red panel walls with ribbon windows, a taller glazed hall between two wings, a lower end block and a long glazed ' +
    'walkway to the existing holdroom building, four narrow-body jets nose-in on the apron. Placed from the map data: the ' +
    'existing terminal (main building with the holdroom east of it, on a covered walkway, as the 2012 trade article ' +
    'describes) stands on the north edge of the apron; the new terminal stands on the apron south of the holdroom, long ' +
    'side north-south, jets on the west side toward taxiway A, the walkway running north and then east to the holdroom. ' +
    'The map point lies on the airfield west of the terminal, so the model stands 280 m off it (offset). Assumed: wings about ' +
    '42 x 24 m, 7 m to the eaves; the hall 24 m wide and 10 m; about 130 m long in all; gates 40 m apart. Press reports ' +
    'a planned second floor with jet bridges; no published picture shows it, so the model follows the rendering. Under ' +
    'construction (the record): the north wing a bare frame with roof steel, a tower crane, hoarding, site lights.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'darkGlass' });
    var PI = Math.PI, uc = R.status === 'uc', D = 24, eave = 7, rise = 2.8;
    var Lred = R.L.mat('#7a3a2e'), Lroof = R.L.tile('#7c8086', 1, .02), Lsoff = R.L.mat('#d6d2ca');

    function ribbon(ring, y0, y1) { R.walls(K.offset(ring, -.06), y0, y1, R.facade('glass', { H: y1 - y0, lit: .8, albedo: '#262c34', coat: .2, light: '#ffeccc', fb: 0 }), y0); }
    function wing(cx, w, h, rs, glassAll) {
      var ring = K.rect(cx, 0, w, D, 0);
      if (glassAll) R.walls(ring, 0, h, R.facade('glass', { H: h, lit: .85, albedo: '#2a323c', coat: .25, light: '#ffeccc', fb: 0 }), 0);
      else { R.walls(ring, 0, h, Lred, 0); ribbon(ring, 2.0, 4.0); R.walls(K.offset(ring, -.06), 4.8, 5.6, R.facade('glass', { H: .8, lit: .6, albedo: '#262c34', light: '#ffeccc' }), 4.8); }
      R.cap(K.rect(cx, 0, w + 3.2, D + 3.2, 0), [], h, Lsoff, true);                       // the eave soffit
      R.walls(K.rect(cx, 0, w + 3.2, D + 3.2, 0), h, h + .35, R.L.mat('#dcdad6'), h);  // the fascia
      R.hip(cx, 0, w + 3.2, D + 3.2, 0, h + .35, rs, Lroof);   // the shallow hipped standing-seam roof
      R.walls(K.offset(K.rect(cx, 0, w + 3.2, D + 3.2, 0), .05), h - .05, h + .05, R.L.light('#fff0dc', .9), h);
      return ring;
    }

    /* ---- the terminal: west wing, glazed hall, east wing, the end block, the walkway on to the existing terminal ---- */
    wing(-42, 42, eave, rise);
    wing(-9, 24, 10, 3.6, true);
    var ex = 24;
    if (uc) {
      R.frame({ x: ex, y: 0, w: 42, d: D, rot: 0 }, 0, eave, { storey: 3.5, cols: 8, lights: 5, net: false, core: { x: ex, y: -4, w: 6, d: 5, rot: 0 } });
      // the roof steel: hip rafters on the frame
      var a = [ex - 21 - 1.6, -D / 2 - 1.6], b = [ex + 21 + 1.6, D / 2 + 1.6], rr = 21 - 12;
      [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]].forEach(function (q) { R.member([q[0], q[1], eave + .3], [ex + (q[0] < ex ? -rr : rr), 0, eave + rise], .4, .5, R.L.mat('steel')); });
      R.member([ex - rr, 0, eave + rise], [ex + rr, 0, eave + rise], .5, .6, R.L.mat('steel'));
      for (var i = 0; i <= 6; i++) R.member([ex - 21 + i * 7, -D / 2, eave + .2], [ex - 21 + i * 7, D / 2, eave + .2], .35, .6, R.L.lattice('#9aa0a6', .2, .6));
    } else wing(ex, 42, eave, rise);
    wing(56, 16, 5.2, 2.0);
    // the glazed walkway, a little raised, toward the existing terminal
    // the glazed walkway on to the existing holdroom building: north from the end block, then east along its south face
    var Lwk = R.facade('glass', { H: 4.4, lit: .9, albedo: '#2a323c', coat: .2, light: '#ffeccc', fb: 0 });
    [K.rect(78, 0, 28, 5, 0), K.rect(92, -40, 5, 85, 0)].forEach(function (w) { R.walls(w, .6, 4.4, Lwk, .6); R.walls(w, 0, .6, R.L.mat('concrete'), 0);
      var bb = K.obb(w); R.box(bb.cx, bb.cy, 4.4, bb.w + 1, bb.d + 1.2, .5, bb.rot, R.L.mat('#dcdad6'), R.L.tile('#c8ccd0', 1, .02)); });

    /* ---- the apron, lead-in lines, four jets nose-in ---- */
    var Lyel = R.L.mat('#e0b428');
    var gates = [-52, -12, 28, 68];
    gates.forEach(function (gx, n) { R.ribbon([[gx, D / 2 + 8], [gx, 96]], .3, .1, Lyel); R.ribbon([[gx - 6, D / 2 + 6], [gx + 6, D / 2 + 6]], .3, .1, Lyel);
      jet(gx, D / 2 + 30, -PI / 2 + (n - 1.5) * .05); });
    [[-70, 40], [-30, 40], [10, 40], [50, 40], [90, 40]].forEach(function (q) { R.member([q[0], q[1], 0], [q[0], q[1], 18], .4, .4, R.L.paint('#55565a', .02)); R.box(q[0], q[1], 18, 3, 1, .4, 0, R.L.light('#fff4e2', 2.2), R.L.paint('#2a2a2c', .02)); R.glow(q[0], q[1] + 8, .15, 22, 18, 0, '#fff2dc', .12); });
    R.box(-80, 34, 0, 6, 2.4, 2.2, 0, R.L.paint('#e8e8e4', .08), R.L.paint('#e8e8e4', .05)); R.box(64, 30, 0, 3, 7, 1.6, PI / 2, R.L.paint('#d8b020', .1), R.L.paint('#d8b020', .08));

    /* ---- the landside kerb canopy (the roads and car parks round it are the city layer's) ---- */
    R.canopy(K.rect(-9, -16, 40, 6, 0), 4.2, 4.8, { color: '#fff0dc', soffit: .7, pool: .2 });
    R.trees([[-66, -16], [-24, -16], [6, -16], [46, -16]], 'palm', { h: 10 });

    if (uc) {
      R.crane(ex + 10, -D / 2 - 10, { h: 30, jib: 40, rot: PI * .62 });
      R.hoarding([[ex - 26, -D / 2 - 16], [ex + 26, -D / 2 - 16], [ex + 26, D / 2 + 6]], { open: true, h: 2.4, spacing: 12 });
      R.machine('loader', ex + 34, -2, PI / 2); R.machine('truck', ex - 8, -D / 2 - 8, 0);
      [[ex - 28, -D / 2 - 20], [ex + 30, D / 2 + 4]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, aim: Math.atan2(-q[1], ex - q[0]), k: .12 }); });
    }
    R.site(K.rect(14, 18, 196, 104, 0), { pad: false });
    return R.finish();

    /* a narrow-body jet (about 37.6 m long, 35.8 m span), nose toward heading rot; parked at (x, y) */
    function jet(x, y, rot) {
      var c = Math.cos(rot), s = Math.sin(rot), Lw = R.L.mat('#f0f0ee'), Lg = R.L.mat('#b8bcc2'), Lt = Lw;
      var P = function (u, v) { return [x + u * c - v * s, y + u * s + v * c]; };
      var len = 37.6, rad = 2.0, zc = 3.6;
      var rOf = function (q) { var u = q * len; return u < 6 ? rad * Math.sqrt(Math.max(.02, u / 6)) * (.96 + .04 * u / 6) : u > len - 11 ? rad * (.25 + .75 * (len - u) / 11) : rad; };
      R.surface(function (q, t) { var u = q * len - len / 2, rr = rOf(q), a = t * 2 * PI, p = P(-u, Math.cos(a) * rr);
        var lift = q > (len - 11) / len ? (q * len - (len - 11)) * .12 : 0; return [p[0], p[1], zc + Math.sin(a) * rr * .98 + lift]; }, 10, 8, Lw, { flip: false });
      // wings (swept, slight dihedral), the horizontal tail, the fin, two engines
      // wings, tail and fin as flat plates (boxes: their tops face straight up and take the low sun like the roofs do)
      var plate = function (a, b, z, chord, th, L) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        R.box(m[0], m[1], z, l, chord, th, Math.atan2(b[1] - a[1], b[0] - a[0]), L, Lt); };
      R.box(x, y, zc - 1.45, len * .82, 2.9, 2.9, rot, Lw, Lt);                                          // the fuselage core (reads at map distance)
      [1, -1].forEach(function (sd) {
        plate(P(-3.6, sd * 1.6), P(-9.8, sd * 17.7), zc - .75, 4.4, .3, Lg);                                 // swept wing
        R.box(P(-9.9, sd * 17.7)[0], P(-9.9, sd * 17.7)[1], zc - .45, 1.0, .2, 1.8, rot, Lg, Lg);             // winglet
        var e0 = P(2.6, sd * 5.8), e1 = P(-1.8, sd * 5.8);
        R.member([e0[0], e0[1], zc - 1.9], [e1[0], e1[1], zc - 1.9], 2.0, 2.0, Lg, true);
        var nl = P(-10, sd * 17.95); R.box(nl[0], nl[1], zc - .1, .4, .4, .3, 0, R.L.light(sd > 0 ? '#ff3020' : '#30ff60', 2.5));
        plate(P(-len / 2 + 4.4, sd * .8), P(-len / 2 + 2.0, sd * 6.1), zc + 1.8, 2.4, .22, Lg); });             // tailplane
      var fm = P(-len / 2 + 3.2, 0); R.box(fm[0], fm[1], zc + 1.6, 4.6, .32, 8.0, rot, Lw, Lt);              // the fin
      var bc = P(-12, 0); R.box(bc[0], bc[1], zc + rad, .4, .4, .3, 0, R.L.red(3.2, 1.2));
      // gear: three dark struts
      [[14, 0], [-2.5, 3.8], [-2.5, -3.8]].forEach(function (g) { var q = P(g[0], g[1]); R.member([q[0], q[1], 0], [q[0], q[1], zc - rad + .2], .4, .4, R.L.paint('#2a2a2c', .02)); });
      var tl = P(len / 2 - .2, 0); R.glow(tl[0] + c * 4, tl[1] + s * 4, .15, 5, 3, rot, '#fff0dc', .08);
    }
  }
});
