/*
 * resorts-south.js - the south Strip and the off-Strip resorts west and east, built with ResortKit (js/resortkit.js).
 *
 *   Mandalay Bay (+ Four Seasons wing, W Las Vegas tower), Luxor (towers and podiums; the pyramid and sphinx are a hero),
 *   Excalibur, New York-New York (the Statue of Liberty is a hero), MGM Grand, Park MGM, Showcase Mall,
 *   the ballpark construction site (former Tropicana), Rio, Palms, Virgin Hotels.
 *
 * Same pattern as js/resorts-centre.js: R = ResortKit.begin(ctx,{color}); find footprints with R.at(x,y) (data space,
 * x east, y north, metres; every result guarded); dress them; R.autoAll(); return R.finish()  ->  2 draw calls each.
 * Local helpers at the bottom (clipHalf, beam3, spline, turret, merlons, crane, lion, ...) are built only from the kit's
 * public lower-level calls (R.M.v / R.M.quad, R.walls, R.band, R.cap, R.lathe, R.box, looks).
 */
(function () {
'use strict';
var K = window.ResortKit; if (!K) return;
var SR = window.StripResorts = window.StripResorts || { builders: {} };
SR.builders = SR.builders || {};
var C = K.C, PI = Math.PI, TAU = PI * 2;

/* ------------------------------------------------------------------------------------------ */
/*  MANDALAY BAY: gold-glass Y tower with stepped wing tips and a lit crown, the casino, the   */
/*  convention centre roof, the Michelob Ultra Arena, Mandalay Bay Beach (sand, wave pool,     */
/*  lazy river, cabanas), the porte-cochere and the Boulevard pylon.                            */
/* ------------------------------------------------------------------------------------------ */
SR.builders['mandalay-bay'] = function (ctx) {
  var gold = '#f2b233', R = K.begin(ctx, { color: gold });

  // the Y tower: gold glass at one height all round, a cream stone foot, white piers up three quarters of it and the white
  // crown band that carries the name (photos 2014-10, 2022-09-01, 2023-05-22; notes-strip-south.md)
  var white = '#e9e6de', cx = -208, cy = -2584, tw = R.at(-209, -2576);
  if (tw && tw.t > 100) {
    R.use(tw);
    var Lw = R.L.trim(.13, '#fff2dc', white), Ld = R.L.trim(.02, '#fff2dc', '#1c1a18');
    skin(R, tw.o, [], 0, tw.t, { color: gold, crown: 0, parapet: .4, plant: .7, lit: .16, coat: 1, albedo: '#c79a45', light: '#ffd98c', clear: [[cx, cy, 10]] });
    quiet(R, function () {
      R.walls(K.offset(tw.o, -.5), 0, 20, R.facade('stone', { H: 20, crown: 0, lit: .3, color: '#ffe2b0', albedo: '#cdbc9a' }), 0);
      R.band(K.offset(tw.o, -.5), tw.o, 20, 20, Lw);
      piers(R, tw.o, 20, tw.t - 35, 9.4, 1.6, .9, Lw);
      crownBand(R, tw.o, tw.t - 11, tw.t + 1.2, .7, Lw);
      bands(R, tw.o, tw.t - 20, tw.t - 19, 9, .7, .25, R.L.trim(.16, '#ffd98c', '#d8b25c'));
    });
    [[1, 0], [.5, .87], [-.5, -.87]].forEach(function (d) { letterWall(R, tw.o, d, 'MANDALAY BAY', tw.t - 7.6, 4.9, Ld, { out: 1.0 }); });
    R.glow(cx, cy, .4, 120, 110, 0, gold, .06);
  }

  // casino podium (keeps plant off the tower)
  var casino = R.at(-330, -2420);
  if (casino) R.mass(casino, { facade: 'podium', plant: .8, skylights: 6, clear: [[-208, -2575, 95]] });

  // convention centre: one vast pale roof with rows of plant and long skylight bands
  var conv = R.at(-400, -3000);
  if (conv) {
    R.mass(conv, { facade: 'podium', color: '#ffd9a0', plant: .25, skylights: 0, parapet: 1.2 });
    quiet(R, function () { solarRows(R, conv.o, conv.t + 1.1); });   // the roof's solar field (published pictures of 2014)
  }
  // Michelob Ultra Arena: low drum-like hall with a shallow pavilion roof and a lit band
  var ar = R.at(-585, -2715);
  if (ar) {
    R.mass(ar, { facade: 'podium', top: ar.t - 3.5, parapet: 0, roof: { type: 'slope', h: 3.5, inset: 16, color: '#5a5f6a', pattern: 1, uplight: .15 }, plant: 0 });
    R.walls(K.offset(ar.o, -.2), 8.5, 10.2, R.L.led(0, '#fff', .9), 8.5);
  }
  var pk = R.at(-560, -2598); if (pk && pk.kind === 'parking') R.parking(pk);

  // Mandalay Bay Beach: sand, wave pool and lazy river from the real water, cabanas
  var beach = [[-436, -2655], [-300, -2648], [-262, -2660], [-200, -2662], [-190, -2700], [-196, -2790], [-232, -2836], [-300, -2842], [-436, -2842]];
  R.deck(beach, [], .12, .012, '#c4aa7c');
  var pools = poolsIn(R, ctx.data, beach, .12, { loungers: true, max: 9000 });
  // tiny cabanas along the beach (footprints with a raised base and tiny area)
  R.fps.forEach(function (f) { if (R.used[f.i] || f.area > 30 || f.b < 3) return; R.use(f); var bb = K.obb(f.o); R.cabanas(bb.cx, bb.cy, bb.rot, 1, .12, { color: '#fff2dc' }); });

  // the stone gate at the corner of Mandalay Bay Road, an arch between two winged figures (photo 2023-05-22); its outline is the map's, its
  // height, about 10 m, is judged from the photo
  var gt = R.at(-95, -2429);
  if (gt && gt.area < 500 && gt.t < 12) quiet(R, function () {
    var Ls = R.L.trim(.2, '#fff2dc', '#c9bea6'), Lw = R.L.trim(.24, '#ffe8c4', '#b08c60'), Lk = R.L.light('#ffb870', .1), d = Math.SQRT1_2, mx = -88.5, my = -2422.5;
    R.use(gt); R.walls(gt.o, 0, 9, R.facade('stone', { H: 9, crown: 0, lit: 'blank', albedo: '#c4b89e' }), 0); crownBand(R, gt.o, 8.4, 9.8, .7, Ls); R.cap(gt.o, [], 9.7, R.L.roof(.5));
    R.box(mx - d * 1.2, my - d * 1.2, 9.7, 9, 4, 1.6, -PI / 4, Ls, Ls);
    arch(R, mx, my, -d, d, d, d, 5.4, 0, 7.4, .25, Ls); arch(R, mx, my, -d, d, d, d, 4, 0, 6.6, .35, Lk);
    [-8.4, -5, 5, 8.4].forEach(function (u) { panel(R, mx - d * u, my + d * u, -d, d, d, d, 1.1, 0, 8.4, .4, Ls); });
    [-1, 1].forEach(function (g) { var x = mx - d * 6.8 * g + d * 4.2, y = my + d * 6.8 * g + d * 4.2;
      R.box(x, y, 0, 2.6, 2.6, 2.2, PI / 4, Ls, Ls); R.lathe(x, y, [[.95, 2.2], [.75, 4.4], [1, 6], [.5, 7], [.55, 7.5], [.1, 8.1]], 8, Lw);
      [-1, 1].forEach(function (q) { var P = function (u, o, h) { return [x - d * u * q - d * o, y + d * u * q - d * o, h]; }; leaf(R, [P(.4, .3, 4.6), P(1.8, 1.2, 4.2), P(2.5, 1.8, 7.6), P(2.1, 1.9, 10.6), P(1.1, 1.2, 9.4), P(.4, .5, 6.6)], Lw); }); });
  });

  // the lagoon round the gate lies on the ground: left to the scene's own rule it was lifted to the gate's roof and hid it
  poolRings(ctx.data, [[-130, -2490], [-60, -2490], [-60, -2395], [-130, -2395]]).forEach(function (p) { R.pool(p, .1, { halo: .08, coping: .5 }); });
  // porte-cochere (east), small canopies by autoAll; pylon on the Boulevard
  var pc = R.at(-137, -2531); if (pc && pc.b > 3) { R.use(pc); R.canopy(pc.o, pc.b, pc.t, { color: gold }); }
  stoneSign(R, -75, -2500);

  R.autoAll();
  return R.finish();
};

/* Four Seasons: its rooms are the top floors of the Mandalay tower; its own footprints are the low entrance wing */
SR.builders['four-seasons'] = function (ctx) {
  var R = K.begin(ctx, { color: '#ead6aa' });
  var wing = R.at(-178, -2700);
  var deck = null;
  if (wing) {
    // the pool garden on the wing (real pools are inside this footprint)
    var pr = poolRings(ctx.data, wing.o);
    if (pr.length) deck = K.offset(hull([].concat.apply([], pr)), -5);
    R.mass(wing, { facade: 'stone', crown: 0, cornice: { h: .8, out: .5 }, lit: .4, plant: .6, clear: deck ? [[K.centroid(deck)[0], K.centroid(deck)[1], 30]] : [] });
    if (deck) { var y = wing.t + .2; R.deck(clipToRing(deck, wing.o), [], y, .02); pr.forEach(function (p) { R.pool(p, y); R.loungers(p, y); }); }
    R.wallSign(wing.o, wing.t - .3, [1, 0], { h: 2.6, name: 'Four Seasons' });
  }
  R.autoAll();
  return R.finish();
};

/* W Las Vegas (former Delano / THEhotel): the separate slimmer champagne-gold glass tower */
SR.builders['w-las-vegas'] = function (ctx) {
  var R = K.begin(ctx, { color: '#e2cfae' });
  var t = R.at(-426, -2444);
  if (t) {
    // the same gold glass, white piers and white crown band as its neighbour (photo 2022-09-01, then named Delano; no picture of today's sign was found)
    R.use(t); skin(R, t.o, t.h, 0, t.t, { color: '#e8c48a', crown: 0, parapet: .4, plant: .6, lit: .16, coat: .95, albedo: '#b8924e', light: '#ffdc9c' });
    var Lw = R.L.trim(.13, '#fff2dc', '#e9e6de');
    quiet(R, function () {
      R.walls(K.offset(t.o, -.5), 0, 14, R.facade('stone', { H: 14, crown: 0, lit: .3, color: '#ffe2b0', albedo: '#cdbc9a' }), 0);
      piers(R, t.o, 14, t.t - 26, 5.2, 1.4, .8, Lw, { min: 6 });
      crownBand(R, t.o, t.t - 9.5, t.t + 1.2, .7, Lw);
    });
    letterWall(R, t.o, [1, 0], 'W LAS VEGAS', t.t - 6.6, 4.4, R.L.trim(.02, '#fff2dc', '#1c1a18'), { out: 1.0 });
  }
  R.autoAll();
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  LUXOR: the two stepped ziggurat hotel towers north of the pyramid in dark bronze glass with */
/*  lit step edges, the casino podium, the pool deck on the west side, the entry canopy.        */
/*  The pyramid and the sphinx are the hero model: their footprints stay clear.                 */
/* ------------------------------------------------------------------------------------------ */
SR.builders['luxor'] = function (ctx) {
  var R = K.begin(ctx, { color: '#bcc9ff' });
  var bronze = '#a87a48', edge = '#857666';
  // the sphinx and its plinth are drawn by the hero: never build them
  [[-156, -2167], [-156, -2166]].forEach(function (p) { var f = R.at(p[0], p[1]); if (f && f.t < 12) R.use(f); });

  var casino = R.at(-300, -2050);
  if (casino) R.mass(casino, { facade: 'podium', color: '#ffcf96', plant: .5, clear: [[-367, -2022, 60], [-229, -2022, 60]] });

  // ziggurat towers: every stepped segment (b = 20, on the casino roof), bronze glass, lit edge on each step
  R.fps.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (f) {
    if (R.used[f.i] || (f.b < 15 && !(f.kind === 'hotel' && f.t > 20))) return;   // every stepped hotel slab: dark glass
    R.mass(f, { facade: 'glass', color: bronze, crown: 0, lit: .2, parapet: .5, plant: 0, coat: .12, albedo: '#1a1a1e', light: '#6e6052' });
    // black glass with thin dull metal lines at the floors, no lights along the steps (photo 2020-03-05)
    quiet(R, function () { R.walls(K.offset(f.o, -.12), f.t - .3, f.t + .5, R.L.trim(.1, '#ffe6c8', edge), f.t - .3);
      if (f.area > 1000) bands(R, f.o, f.b + 6, f.t - 2, 6.4, .3, .1, R.L.trim(.08, '#ffe6c8', edge)); });
  });
  // a rooftop lantern on each tower's high bar
  [[-367, -2022], [-229, -2022]].forEach(function (p) { var f = R.at(p[0], p[1]); if (!f) return; R.box(p[0], p[1], f.t + .5, 6, 10, 2.4, PI / 2, R.L.plant(1), R.L.plant(1)); });
  R.roofClear = [[-367, -2022, 6], [-229, -2022, 6]];   // VDM: the roof name keeps off the lanterns (they hid its X)

  // pools on the west side: deck, the real pools, loungers, cabanas
  var region = [[-478, -2215], [-392, -2215], [-392, -2082], [-478, -2082]];
  var pr = poolRings(ctx.data, region);
  if (pr.length) {
    var deck = clipToRing(K.offset(hull([].concat.apply([], pr)), -7), region);
    R.deck(deck, [], .12, .02);
    pr.forEach(function (p) { R.pool(p, .12); if (K.area(p) > 80) R.loungers(p, .12); });
    R.cabanas(-470, -2205, PI / 2, 5, .12);
  }
  // entry canopy between the pyramid and the sphinx
  var en = R.at(-204, -2168);
  if (en && en.t < 12) { R.use(en); R.canopy(K.rect(-201.5, -2168, 7, 34, 0), 5, 6.4, { color: '#ffd8a0' }); }
  var park = R.at(-604, -2209); if (park && park.kind === 'parking') R.parking(park);
  R.pylon(-92, -2228, PI / 2, { h: 28, w: 10, name: 'Luxor', color: '#ffd8a0' });
  R.autoAll();
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  EXCALIBUR: white floodlit castle. Two L-shaped slab towers, the keeps with crenellations,  */
/*  turrets with red, blue and gold cone roofs, the moat at the north-east entrance, pools.     */
/* ------------------------------------------------------------------------------------------ */
SR.builders['excalibur'] = function (ctx) {
  var red = '#ec5a5f', R = K.begin(ctx, { color: red });
  var white = '#fff1e2';

  // hotel towers (two L's = two pairs of slabs), white, red parapet trim
  var towers = R.fps.filter(function (f) { return f.kind === 'hotel' && f.t > 50 && f.area > 2000; });
  towers.forEach(function (f) {
    R.mass(f, { facade: 'stone', color: white, crown: 6, cornice: { h: 1, out: .6 }, parapet: 1.2, lit: .33, plant: .6 });
    // battlements all along the top; at the wing ends and the corner a pale block under a blue roof between two slim red-capped turrets
    // (photos 2022-08-29, 2026-09-26)
    quiet(R, function () { merlons(R, f.o, f.t + 1.2, 2.2, 2.2, 1.7, R.L.trim(.16, white, '#ddd6ca')); });
    R.floods(f.o, 10.05, { off: 1.2, color: '#fff3e0', glowK: .05 });
  });
  quiet(R, function () {
    var Lp = R.L.trim(.17, white, '#e0dace'), Lb = R.L.trim(.24, '#d8ecff', '#3a6a92'), Lr = R.L.trim(.26, '#ffd8cc', '#b02a26');
    [[-262, -1698, 1, 0], [-352, -1697, -.707, .707], [-351, -1801, 0, -1], [-177, -1782, 0, 1], [-177, -1873, .707, -.707], [-272, -1871, -1, 0]].forEach(function (q) {
      var x = q[0], y = q[1], dx = q[2], dy = q[3], rot = Math.atan2(dy, dx), t = 66;
      R.box(x, y, t - 6, 13, 13, 9, rot, Lp, Lp); R.lathe(x, y, [[8.6, t + 3], [6.4, t + 9.5]], 4, Lb, rot + PI / 4); R.cap(K.rect(x, y, 9.05, 9.05, rot), [], t + 9.5, Lb);
      (R.roofClear = R.roofClear || []).push([x, y, 11]);                                                             // the painted roof name keeps off them
      [-1, 1].forEach(function (s) { var tx = x + dx * 6.2 - dy * 6.2 * s, ty = y + dy * 6.2 + dx * 6.2 * s; R.cyl(tx, ty, 1.7, t - 26, t + 5, 8, Lp, Lp); R.cone(tx, ty, 2.1, t + 5, 5, Lr, 8); });
    });
  });

  // casino podium; its holes are courtyards. The entrance front, toward the moat, is a battlemented wall
  var cas = R.at(-300, -1700), Lm = R.L.trim(.16, white, '#ddd6ca'), Lk = R.L.trim(.03, '#fff', '#2b2a2c');
  if (cas && cas.kind === 'casino') {
    R.mass(cas, { facade: 'podium', color: '#ffb08a', plant: .7, clear: [[-220, -1766, 50], [-313, -1804, 50]] });
    cas.h.forEach(function (h) { if (K.area(h) > 40) R.deck(h, [], .15, .01); });
    quiet(R, function () { edges(cas.o, 6, function (a, b) { if (a[0] > -215 && b[0] > -215 && a[1] > -1765 && b[1] > -1765) merlons(R, [a, b], cas.t + .9, 1.6, 1.4, 1.3, Lm, true); }); });
  }

  // the castle, tower by tower as the photos show it (2022-08-29 by day and by night, 2026-09-26): cones on flared heads, gold cones
  // behind a parapet, one open lantern, square keeps with battlements and pointed windows. The farther group is in no picture:
  // the same family of shapes, its colours an assumption
  var red2 = R.L.trim(.14, '#ffd8cc', '#a83030'), blue2 = R.L.trim(.14, '#d8ecff', '#417ca4'), gold2 = R.L.trim(.24, '#ffe6b0', '#a8873a');
  var known = [[-236, -1751, 'cone', red2, 1], [-251, -1722, 'lantern', red2], [-193, -1739, 'cone', blue2], [-220, -1712, 'cone', blue2],
    [-211, -1752, 'gold', gold2], [-253, -1749, 'gold', gold2], [-203, -1771, 'crown'],
    [-207, -1702, 'gate', red2], [-182, -1726, 'gate', red2], [-155, -1698, 'gate', red2], [-180, -1674, 'gate', red2]];
  var k = 0, far = [[red2, 'cone'], [blue2, 'cone'], [gold2, 'gold']];
  R.fps.slice().sort(function (a, b) { return a.i - b.i; }).forEach(function (f) {
    if (R.used[f.i] || f.kind === 'parking' || (f.t < 12 && f.area > 20)) return;
    var bb = K.obb(f.o), x = f.c[0], y = f.c[1], r = Math.sqrt(f.area / PI);
    if (f.area > 1500 && f.t < 35) {                     // the keep: a white block with battlements, lower than the towers' eaves
      R.mass(f, { facade: 'stone', color: white, top: 24, crown: 0, parapet: 0, lit: .1, plant: 0, roof: 'flat' });
      merlons(R, f.o, 24, 1.6, 1.4, 1.3, Lm);
      return;
    }
    if (f.area > 400) return;                             // leave larger plain buildings to autoAll
    if (f.area < 20) { R.use(f); quiet(R, function () { castleTower(R, x, y, Math.max(1.7, r * .95), f.t > 12 ? 13.2 : 12, 'gate', red2, Lm, Lk); }); return; }
    R.use(f);
    if (f.o.length <= 5 && f.area > 150) quiet(R, function () {   // square towers: one with a steep red roof over a dark window, the others battlemented
      var hall = Math.hypot(x + 208, y + 1727) < 5, top = hall ? 24.6 : 31, Ls = R.facade('stone', { H: top, crown: 0, lit: 'blank', color: white });
      R.walls(f.o, 0, top, Ls, 0);
      edges(f.o, 6, function (a, b, l, ux, uy, nx, ny) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        if (hall) { if (nx > .5 && ny > .5) { panel(R, mx, my, ux, uy, nx, ny, 5, 17.2, 22.2, .12, Lk); R.box(mx + nx * .8, my + ny * .8, 15.6, 5.6, 1.6, 1.5, Math.atan2(uy, ux), Lm, Lm); } }
        else [-.2, .2].forEach(function (q) { gothic(R, mx + ux * l * q, my + uy * l * q, ux, uy, nx, ny, 1.7, 23.4, 28.2, Lk); }); });
      if (hall) R.hip(bb.cx, bb.cy, bb.w * 1.1, bb.d * 1.1, bb.rot, top, 15, red2);
      else { R.cap(f.o, [], top, R.L.roof(.5)); merlons(R, f.o, top, 1.6, 1.3, 1.4, Lm); }
    });
    else quiet(R, function () {
      var q = known.filter(function (n) { return Math.hypot(n[0] - x, n[1] - y) < 3; })[0]; if (!q) { var c = far[k++ % 3]; q = [0, 0, c[1], c[0]]; }
      castleTower(R, x, y, r, f.t, q[2], q[3], Lm, Lk, q[4] ? gold2 : null);
    });
  });

  // the eight-sided building at the corner: white, four storeys, screens over painted panels, battlements and small turrets; next to
  // it the gate with a steep blue roof between four white posts (photos 2022-06-01, 2022-08-29, 2026-09-26). Its place is the map's
  // outline; its height, 24 m, is judged from the photo of 2022-08-29 against the hotel behind, 4 m either way
  var walk = R.at(-92, -1652);
  if (walk && walk.t < 12) quiet(R, function () {
    var cx = -91.5, cy = -1651.5, o8 = K.circle(cx, cy, 13.4, 8).map(function (p) { var c = Math.cos(PI / 8), s = Math.sin(PI / 8), u = p[0] - cx, v = p[1] - cy; return [cx + u * c - v * s, cy + u * s + v * c]; });
    var Lw = R.facade('stone', { H: 24, crown: 0, lit: 'blank', color: white, albedo: '#dedad0' });
    R.walls(o8, 0, 22.4, Lw, 0); crownBand(R, o8, 14.4, 15.6, .5, Lm); crownBand(R, o8, 21, 22.6, .7, Lm); R.cap(o8, [], 22.5, R.L.roof(.4)); merlons(R, K.offset(o8, -.6), 22.6, 2, 1.5, 1.6, Lm);
    edges(o8, 6, function (a, b, l, ux, uy, nx, ny) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (nx < -.8 || (nx < -.5 && ny < 0)) return;
      panel(R, mx, my, ux, uy, nx, ny, l * .84, 16, 20.8, .25, R.L.led(0, '#fff', .9)); panel(R, mx, my, ux, uy, nx, ny, l * .62, 5.4, 13, .2, R.L.trim(.12, '#fff', ny > 0 ? '#3a4a6a' : '#7a3a34')); });
    o8.forEach(function (p, i) { if (i % 2) castleTower(R, p[0], p[1], 1.5, 26.2, 'gate', red2, Lm, Lk, null, 20); });
    var gx = -98, gy = -1614, gr = PI / 4; R.box(gx, gy, 7.6, 12, 10.5, 2, gr, Lm, R.L.roof(.4)); merlons(R, K.rect(gx, gy, 12, 10.5, gr), 9.6, 1.3, 1.1, 1, Lm);
    R.hip(gx, gy, 10.6, 8.4, gr, 9.7, 5.2, blue2);
    K.rect(gx, gy, 11.6, 10.2, gr).forEach(function (p) { castleTower(R, p[0], p[1], 1.5, 13.4, 'gate', red2, Lm, Lk); });
    edges(walk.o, 5, function (a, b) { merlons(R, [a, b], walk.t + .9, 1.9, 1.7, 1.2, Lm, true); });
  });

  // moat at the north-east entrance (real water), and the pools west of the towers
  var moat = poolRings(ctx.data, [[-180, -1600], [-100, -1600], [-100, -1730], [-180, -1730]]);
  moat.forEach(function (p) { R.pool(p, .1, { color: '#3aa8ff', k: .55, halo: .06 }); });
  var region = [[-470, -1840], [-372, -1840], [-372, -1728], [-470, -1728]];
  var pr = poolRings(ctx.data, region);
  if (pr.length) {
    R.deck(clipToRing(K.offset(hull([].concat.apply([], pr)), -6), region), [], .12, .02);
    pr.forEach(function (p) { R.pool(p, .12); if (K.area(p) > 80) R.loungers(p, .12); });
  }
  var park = R.at(-531, -1846); if (park && park.kind === 'parking') R.parking(park);
  R.pylon(-74, -1735, PI / 2, { h: 26, w: 10, name: 'Excalibur', color: red });
  R.autoAll();
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  NEW YORK-NEW YORK: the skyline of joined towers (Empire State and Chrysler lookalikes with  */
/*  spires, brick, cream and green-glass towers, copper roofs), the low casino, the Brooklyn    */
/*  Bridge along the Boulevard, the red roller coaster looping round and over the casino.       */
/*  The Statue of Liberty is a hero: kept clear.                                                */
/* ------------------------------------------------------------------------------------------ */
SR.builders['new-york-new-york'] = function (ctx) {
  var R = K.begin(ctx, { color: '#ffcf6e' });
  var cream = '#ffdcae', lib = (ctx.special && ctx.special['statue-of-liberty']) || { x: -67.4, y: -1480 };

  // casino first (towers stand on the ground through it)
  var cas = R.at(-140, -1460);
  if (cas && cas.kind === 'casino') R.mass(cas, { facade: 'podium', color: '#ffcf8a', plant: .6, skylights: 3, clear: [[-210, -1410, 70], [-198, -1428, 12], [lib.x, lib.y, 20], [-182, -1340, 30], [-98, -1470, 50]] });

  // Empire State lookalike: pale stone with close upright piers, setbacks, lit crown tiers, mast
  var es = R.at(-243, -1460), sp = R.at(-243.5, -1452.5);
  if (sp && sp.area < 40) R.use(sp);
  if (es && es.area > 300) {
    var eb = K.obb(es.o), top = es.t - 33;
    R.mass(es, { facade: 'stone', color: cream, light: '#fff0da', albedo: '#d9d2c4', top: top, setbacks: [{ at: top - 38, inset: 1.6 }, { at: top - 14, inset: 1.6 }], crown: 5, lit: .2, parapet: .4, plant: 0 });
    quiet(R, function () { piers(R, es.o, 8, top - 38, 3.7, 1.25, .45, R.L.trim(.12, '#fff0da', '#e2dccf')); });
    var r0 = Math.min(eb.w, eb.d) / 2 - 3.2, y = top + .4;
    [[r0, 7], [r0 * .72, 6], [r0 * .5, 5]].forEach(function (q) {
      R.lathe(eb.cx, eb.cy, [[q[0] * Math.SQRT2, y], [q[0] * Math.SQRT2, y + q[1]]], 4, R.facade('stone', { H: q[1], crown: 1.5, lit: .5, color: cream, albedo: '#d9d2c4' }), eb.rot + PI / 4);
      R.lathe(eb.cx, eb.cy, [[q[0] * Math.SQRT2 + .15, y + q[1] - .5], [q[0] * Math.SQRT2 + .15, y + q[1]]], 4, R.L.light('#fff0c8', .7), eb.rot + PI / 4);
      R.cap(K.rect(eb.cx, eb.cy, q[0] * 2, q[0] * 2, eb.rot), [], y + q[1], R.L.roof(.6)); y += q[1];
    });
    R.lathe(eb.cx, eb.cy, [[2.2, y], [2.2, y + 4], [1.2, y + 4], [1.0, y + 10], [.15, es.t]], 8, R.L.trim(.3, '#fff2d0', '#e8e2d4'));
  }
  // Chrysler lookalike: white shaft stepping in once, then the stainless crown of stacked arches and the needle.
  // Heights are read against the Empire State tower in the photo of 2024-06-20 (about 5 m either way)
  var chr = R.at(-192, -1333), chrTop = R.at(-182, -1340);      // by place: the numbers in the page are not those of the data file
  if (chr && chrTop) {
    var cb = K.obb(chr.o), w0 = { facade: 'stone', color: '#fff6ea', light: '#fff4e6', albedo: '#dedcd6', crown: 0, lit: .16, parapet: .4, plant: 0 };
    R.mass(chr, Object.assign({ top: 106, cornice: { h: .9, out: .5 } }, w0)); R.mass(chrTop, Object.assign({ top: 118, base: 100, ground: 0, fb: 100 }, w0));
    quiet(R, function () { piers(R, chr.o, 8, 105, 3.6, 1.2, .4, R.L.trim(.12, '#fff4e6', '#e8e6e0')); });
    var st = R.L.trim(.24, '#f0f4ff', '#d4d8de'), dk = R.L.light('#ffe9c0', .5), yy = 118, rr = 7.2, tip = 147, cr = [6.7, 6, 5.1, 4, 2.7, 1.4];
    for (var i = 0; i < 6; i++) {                                   // each step: a square drum leaning in, a lit pointed window on every face
      var hh = 3.7, r1 = cr[i];
      R.lathe(cb.cx, cb.cy, [[rr * Math.SQRT2, yy], [r1 * Math.SQRT2, yy + hh]], 4, st, PI / 4);
      for (var q4 = 0; q4 < 4; q4++) { var qx = Math.round(Math.cos(q4 * PI / 2)), qy = Math.round(Math.sin(q4 * PI / 2)), ra = rr + .1, rb = r1 + .25, hw = rr * .34;
        R.facePoly([[[cb.cx + qx * ra - qy * hw, cb.cy + qy * ra + qx * hw], yy + .4], [[cb.cx + qx * ra + qy * hw, cb.cy + qy * ra - qx * hw], yy + .4], [[cb.cx + qx * rb, cb.cy + qy * rb], yy + hh * .92]], dk); }
      yy += hh; rr = r1;
    }
    R.lathe(cb.cx, cb.cy, [[rr * 1.2, yy], [.45, yy + 3], [.1, tip]], 8, st);
  }
  // the other towers, each in the colour and pattern of the real one (photos 2010-07-19, 2019-12-24, 2022-08-29, 2024-06-20)
  var flat = { crown: 0, parapet: .8, plant: .3, lit: .2 };
  var styles = [
    { at: [-247, -1478], o: { facade: 'glass', albedo: '#264446', light: '#a8c4c0', coat: .35 }, line: ['#6f9c9a', .35, 6.6] },                       // teal glass
    { at: [-231, -1431], o: { facade: 'glass', albedo: '#4c1826', light: '#c8a8a0', coat: .3 }, pier: ['#c9b48c', .5, 3.9], band: ['#d2c4a0', 5] },     // maroon glass in a cream grid
    { at: [-215, -1426], o: { facade: 'stone', albedo: '#a96e5c', light: '#ffdcc8', setbacks: [{ at: 117, inset: 2 }, { at: 126, inset: 2 }] } },        // pink granite, terraced top
    { at: [-217, -1400], o: { facade: 'glass', albedo: '#22406e', light: '#a8c4e8', coat: .25 }, stripe: ['#e2e2e0', 1.7, 3.35] },                      // white and blue stripes
    { at: [-208, -1389], o: { facade: 'glass', albedo: '#1c2422', light: '#a0b0a8', coat: .2 } },                                                        // dark glass
    { at: [-200, -1378], o: { facade: 'stone', albedo: '#bd9566', light: '#ffd9a0', cornice: { h: 1.4, out: .8 }, setbacks: [{ at: 119, inset: 2.2 }] } },  // ochre brick
    { at: [-188, -1360], o: { facade: 'glass', albedo: '#20150f', light: '#e0b080', coat: .2 }, stripe: ['#a8763f', 1.35, 3.35] },                      // bronze stripes
    { at: [-176, -1324], o: { facade: 'glass', albedo: '#16181b', light: '#c0c0b8', coat: .2 }, pier: ['#d6cdb8', .95, 2.7], band: ['#d6cdb8', 3.5] },   // cream uprights on black
    { at: [-194, -1393], o: { facade: 'stone', albedo: '#a4957a', light: '#ffe0b0', cornice: { h: 1.2, out: .8 }, plant: 0 }, lantern: true }           // old civic building with a lantern
  ];
  R.fps.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (f) {
    if (R.used[f.i] || f.kind !== 'hotel' || f.t < 60) return;
    var st = styles.filter(function (q) { return K.inRing(q.at, f.o); })[0] || { o: { facade: 'stone', albedo: '#cfc4ae' } };
    R.mass(f, Object.assign({ color: cream }, flat, st.o));
    quiet(R, function () {
      if (st.stripe) bands(R, f.o, 8, f.t, st.stripe[2], st.stripe[1], .25, R.L.trim(.13, '#fff0dc', st.stripe[0]));
      if (st.line) bands(R, f.o, 9, f.t, st.line[2], st.line[1], .15, R.L.trim(.1, '#e0fff8', st.line[0]));
      if (st.pier) piers(R, f.o, 7, f.t, st.pier[2], st.pier[1], .35, R.L.trim(.13, '#fff0dc', st.pier[0]));
      if (st.band) crownBand(R, f.o, f.t - st.band[1], f.t + 1, .5, R.L.trim(.13, '#fff0dc', st.band[0]));
      if (st.lantern) { var c = f.c, Ls = R.L.trim(.17, '#ffe6c0', '#b8aa8c'); R.box(c[0], c[1], f.t, 9, 9, 6, 0, Ls, Ls); R.cyl(c[0], c[1], 3.4, f.t + 6, f.t + 12, 12, Ls, Ls);
        R.cyl(c[0], c[1], 2.2, f.t + 12, f.t + 16, 10, Ls, Ls); R.cone(c[0], c[1], 2.4, f.t + 16, 4.5, R.L.tile(C.verdigris, 1, .2), 10); }
    });
  });

  // the street front at the corner, south to north: the round white tomb, the brick immigration hall with its two copper-domed
  // towers, and the stone front with columns (photos 2022-08-29 and 2024-06-20; places and sizes are read from them, not measured)
  quiet(R, function () {
    var Ls = R.L.trim(.17, '#fff0dc', '#d9d4c8'), Lb = R.L.trim(.13, '#ffd0a8', '#8e5642'), Lv = R.L.tile('#5a8478', 1, .15), Lg = R.L.trim(.1, '#e0e0e8', '#8a8a8c'), tx = -101, ty = -1503;
    R.cyl(tx, ty, 8, 0, 9, 24, Ls, Ls); R.cyl(tx, ty, 4.6, 9, 16, 16, R.L.trim(.05, '#ffe0b0', '#b0a898'));
    for (var k = 0; k < 14; k++) { var a = k / 14 * TAU; R.cyl(tx + Math.cos(a) * 5.7, ty + Math.sin(a) * 5.7, .42, 9, 16, 6, Ls); }
    R.lathe(tx, ty, [[6.6, 16], [6.6, 18], [5.9, 18], [5.6, 20.5], [4.4, 20.9], [4, 23], [3, 23.4], [2.7, 25.6], [1.4, 27.2], [.1, 27.9]], 24, Ls);
    var hx = -93, hy = -1470;
    R.box(hx, hy, 0, 14, 34, 14, 0, Lb, Lg); R.gable(hx, hy, 34, 15, PI / 2, 14, 5.5, Lg, { pediment: Lb });
    [3.4, 8.4, 13.2].forEach(function (y) { R.walls(K.rect(hx, hy, 14.4, 34.4, 0), y, y + .8, Ls, y); });
    [-10, 0, 10].forEach(function (v) { panel(R, hx + 7, hy + v, 0, 1, 1, 0, 5, 4.4, 8.2, .3, R.L.light('#ffc987', .34)); panel(R, hx + 7, hy + v, 0, 1, 1, 0, 5, 9.6, 12.8, .3, R.L.light('#ffc987', .28));
      R.facePoly([[[hx + 7.3, hy + v - 4], 14], [[hx + 7.3, hy + v + 4], 14], [[hx + 7.3, hy + v], 17.4]], Lb); });
    [-17.5, 17.5].forEach(function (v) { var x = hx + 5.2, y = hy + v; R.box(x, y, 0, 6, 6, 19, 0, Lb, Ls);
      [3, 6.4, 9.8, 13.2, 16.6].forEach(function (q) { R.walls(K.rect(x, y, 6.3, 6.3, 0), q, q + 1.1, Ls, q); });
      R.box(x, y, 19, 6.8, 6.8, .8, 0, Ls, Ls); R.box(x, y, 19.8, 4.8, 4.8, 2.4, 0, Lv, Lv); R.dome(x, y, 2.6, 22.2, 2.8, Lv, 12, 4); R.cone(x, y, .4, 24.8, 2, Lv, 6); });
    R.box(-104, -1424, 0, 14, 28, 15, 0, R.L.trim(.14, '#ffe6c4', '#c8b494'), Lg);
    R.gable(-104, -1424, 14, 29, 0, 15, 4.2, Lv, { pediment: Ls });
    R.temple(-95.5, -1424, 20, 4.6, PI / 2, 0, 11.5, { cols: 6, k: .24, color: '#d9d4c8', roof: '#5f9f90' });
  });

  // the low green glass building in front of the pink tower (photos 2010-07-19 and 2022-08-29); 68 m, read against its neighbours, about 6 m
  // either way. The map data has no outline for it: its place and its 14 m sides are read from the same two photos
  var gr = K.rect(-197.6, -1427.6, 14, 14, PI / 4);
  quiet(R, function () { skin(R, gr, [], 6, 68, { color: '#2f7a5c', crown: 0, parapet: .5, plant: 0, lit: .02, coat: .25, albedo: '#0e4a36', light: '#9cc8b8' });
    bands(R, gr, 10, 68, 3.3, .35, .12, R.L.trim(.1, '#e0fff0', '#2c7a5c')); piers(R, gr, 6, 68, 3.5, .3, .12, R.L.trim(.1, '#e0fff0', '#2c7a5c')); });

  // Brooklyn Bridge along the Boulevard: deck, two gothic towers, lit cables
  brooklyn(R, -81, -1432, -81, -1342);

  // the Big Apple coaster: deep red track on cream supports. The big arch, the drop at its south end and the loop are placed by lining the
  // photos of 2022-08-29 and 2024-06-20 up with the towers (about 5 m either way; the arch comes out at 63 m, the ride's published height is
  // 203 feet); the rest of the round, behind the street front and round the west side, is a likeness
  var pts = [[-128, -1518, 11], [-134, -1490, 13], [-134, -1455, 15], [-128, -1415, 22], [-114, -1376, 38], [-116, -1358, 41], [-134, -1348, 30], [-158, -1354, 22], [-166, -1376, 28], [-146, -1396, 36], [-119, -1404, 40]]
    .concat(loopPts([-110, -1428], [0, -1], 6.2, 40), [[-111, -1462, 43], [-128, -1471, 57], [-146, -1481, 62.5], [-156, -1502, 54], [-164, -1521, 21], [-184, -1526, 30], [-206, -1527, 42], [-236, -1525, 32],
      [-268, -1520, 22], [-284, -1502, 14], [-268, -1535, 12], [-214, -1537, 10], [-160, -1536, 9], [-126, -1535, 9]]);
  coaster(R, pts, cas, [[lib.x, lib.y, 16], [-101, -1503, 10], [-93, -1470, 16], [-110, -1430, 7]]);

  // pool by the towers on the west side
  var region = [[-310, -1500], [-232, -1500], [-232, -1425], [-310, -1425]];
  var pr = poolRings(ctx.data, region);
  if (pr.length) { R.deck(clipToRing(K.offset(hull([].concat.apply([], pr)), -5), region), [], .12, .02); pr.forEach(function (p) { R.pool(p, .12); R.loungers(p, .12); }); }

  var park = R.at(-367, -1441); if (park && park.kind === 'parking') R.parking(park);
  R.pylon(-74, -1318, PI / 2, { h: 24, w: 9, name: 'New York-New York', color: '#ffcf6e' });
  R.autoAll();
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  MGM GRAND: emerald-green cross-plan tower, the bronze lion on its stepped plinth at the     */
/*  Tropicana corner, the vast casino roof, the Grand Garden Arena, the pool complex with its   */
/*  lazy river, The Signature's three slim towers, the conference centre.                       */
/* ------------------------------------------------------------------------------------------ */
SR.builders['mgm-grand'] = function (ctx) {
  var green = '#35d27c', R = K.begin(ctx, { color: green });
  var cas = R.at(150, -1470);
  if (cas && cas.kind === 'casino') R.mass(cas, { facade: 'podium', color: '#d8f0dc', plant: .7, skylights: 6, clear: [[314, -1395, 70], [190, -1398, 30], [68, -1489, 45]] });

  // the cross tower and the stepped west wing (emerald glass, lit crowns)
  R.fps.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (f) {
    if (R.used[f.i] || f.kind !== 'hotel' || f.t < 50) return;
    if (f.c[0] > 440) return;                                     // The Signature, below
    // dark blue glass between teal floor bands, a deep plain teal fascia on top (photos 2022-04-22, 2022-06-01, 2022-08-30). The map's
    // sunset warms every surface, so the teal is mixed bluer here than the paint is
    var g = R.ground(f), big = f.area > 1500, fas = big ? 10 : 5;
    R.use(f); skin(R, f.o, f.h, g, f.t, { color: '#1f5e7c', crown: 0, parapet: .8, plant: f.area > 3000 ? .6 : 0, coat: .35, lit: .08, light: '#8fb0d8', albedo: '#16294a' });
    quiet(R, function () {
      bands(R, f.o, g + 9, f.t - fas, 3.3, 1.35, .22, R.L.trim(.26, '#d8f4ff', '#0f6a7c'));
      crownBand(R, f.o, f.t - fas, f.t + .9, .35, R.L.trim(.22, '#d8f0f4', '#15606a'));
    });
  });
  var tw = R.at(314, -1395), Lgold = R.L.light('#ffcf58', .72);
  if (tw) {
    letterWall(R, tw.o, [0, -1], 'MGM', tw.t - 8, 6, Lgold, { weight: .13, out: .8 });
    edges(tw.o, 60, function (a, b, l, ux, uy, nx, ny) { if (nx > -.8) return; var north = (a[1] + b[1]) / 2 > -1395, q = north ? .38 : .3;
      letters(R, north ? 'MGM GRAND' : 'GRAND', a[0] + ux * l * q, a[1] + uy * l * q, ux, uy, nx, ny, tw.t - 8, 6, Lgold, { weight: .13, out: .8 }); });
    R.glow(314, -1395, .5, 130, 130, 0, '#3aa8b8', .05);
  }

  // The Signature: three white towers, two gold glass strips up each narrow end, raised corners (photo 2022-04-01)
  R.fps.forEach(function (f) {
    if (R.used[f.i] || f.kind !== 'hotel' || f.t < 100 || f.c[0] < 440) return;
    R.muted(function () {
      R.mass(f, { facade: 'stone', albedo: '#d6d0c4', light: '#ffe6c8', top: f.t - 7, crown: 0, parapet: 1, lit: .22, plant: .5 });
      quiet(R, function () {
        var Lw = R.L.trim(.12, '#ffe9cc', '#d9d3c7'), Lg = R.L.trim(.24, '#ffe2a8', '#c2a466'), bb = K.obb(f.o);
        edges(f.o, 18, function (a, b, l, ux, uy, nx, ny) { if (l > 32) return; var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          panel(R, mx, my, ux, uy, nx, ny, l * .56, 8, f.t - 8, .25, Lw);
          [-1, 1].forEach(function (s) { panel(R, mx + ux * s * l * .33, my + uy * s * l * .33, ux, uy, nx, ny, 2.5, 8, f.t - 8, .35, Lg); }); });
        var c = Math.cos(bb.rot), s = Math.sin(bb.rot);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var u = q[0] * (bb.w / 2 - 3.6), v = q[1] * (bb.d / 2 - 1.1); R.box(bb.cx + u * c - v * s, bb.cy + u * s + v * c, f.t - 34, 8, 3, 34, bb.rot, Lw, Lw); });
        crownBand(R, f.o, f.t - 10, f.t - 6, .5, Lw);
      });
    });
  });

  // the corner building at Tropicana: cream walls with tall screens, the stepped eight-sided roof behind, and the bronze lion
  // on its own pedestal in front of the corner (photo 2022-06-01), not on the roof
  var ent = R.at(20, -1470);
  if (ent && ent.area > 6000) {
    R.mass(ent, { facade: 'podium', color: '#ffe0b0', albedo: '#d2c6ae', plant: 0 });
    quiet(R, function () {
      edges(ent.o, 24, function (a, b, l, ux, uy, nx, ny) { if (ny > -.8 && nx > -.8) return; var n = Math.max(1, Math.floor(l / 19));
        for (var i = 0; i < n; i++) { var q = (i + .5) * l / n; panel(R, a[0] + ux * q, a[1] + uy * q, ux, uy, nx, ny, 9, 2.5, 11.8, .3, R.L.led(0, '#fff', .9)); } });
    });
  }
  R.fps.filter(function (f) { return !R.used[f.i] && Math.hypot(f.c[0] - 68, f.c[1] + 1489) < 6 && f.area < 5000; }).sort(function (a, b) { return b.area - a.area; }).forEach(function (f) {
    R.use(f); R.walls(f.o, 13, f.t, R.L.trim(.1, '#ffe8c8', '#b9b09c'), 13); R.cap(f.o, [], f.t, R.L.roof(.5));
  });
  var lx = 8, lyy = -1524;
  quiet(R, function () { var Ls = R.L.trim(.16, '#ffe6c0', '#8c857a'); R.cyl(lx, lyy, 7.2, 0, 1.2, 20, Ls, Ls); R.box(lx, lyy, 1.2, 11, 8.6, 5.6, PI * 1.25, Ls, Ls); });
  lion(R, lx, lyy, 6.8, 13.7, PI * 1.25); R.glow(lx, lyy, .5, 16, 16, 0, '#ffc870', .12);

  // Grand Garden Arena: large low hall, shallow roof, lit band
  var ar = R.at(353, -1133);
  if (ar) {
    R.mass(ar, { facade: 'podium', top: ar.t - 3, parapet: 0, roof: { type: 'slope', h: 3, inset: 18, color: '#5a5f6a', pattern: 1, uplight: .15 }, plant: 0 });
    R.walls(K.offset(ar.o, -.2), 11, 13, R.L.led(0, '#fff', .9), 11);
  }
  // pool complex with the lazy river
  var deckR = [[458, -1212], [618, -1212], [618, -1046], [458, -1046]];
  R.deck(deckR, [], .12, .02);
  var pr = poolRings(ctx.data, deckR);
  pr.forEach(function (p) { R.pool(p, .12); if (K.area(p) > 60) R.loungers(p, .12); });
  lazyRiver(R, roundRect(538, -1128, 150, 150, 26), 5, .12);
  R.cabanas(470, -1205, 0, 8, .12); R.cabanas(560, -1056, 0, 6, .12);

  // the courtyard pool inside the west hotel wing
  var wing = R.at(118, -1300);
  if (wing && wing.h.length) wing.h.forEach(function (h) { R.deck(h, [], .12, .02); poolRings(ctx.data, h).forEach(function (p) { R.pool(p, .12); R.loungers(p, .12); }); });
  // pylon on the Boulevard
  mgmSign(R, -6, -1418);
  [[355, -994], [562, -1408]].forEach(function (p) { var f = R.at(p[0], p[1]); if (f && f.kind === 'parking' && !R.used[f.i]) R.parking(f); });
  R.autoAll({ tile: '#1f3d3c' });   // dark glass, not bright green (photo 2010-07-19)
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  PARK MGM: cream Monte Carlo-era tower on its long three-wing plan, the casino with the      */
/*  Dolby Live hall on its north side, the pool deck, the Boulevard pylon.                      */
/* ------------------------------------------------------------------------------------------ */
SR.builders['park-mgm'] = function (ctx) {
  var cream = '#d9bd8e', R = K.begin(ctx, { color: cream });
  // white walls under a deep olive band; olive blocks stand taller at the wing ends and the middle (photo 2024-06-20)
  var tw = R.at(-322, -1143);
  if (tw && tw.t > 60) {
    R.mass(tw, { facade: 'stone', color: '#ffe2b4', light: '#fff0dc', albedo: '#dddad2', crown: 0, parapet: 1, lit: .2, plant: .6 });
    quiet(R, function () {
      var Lo = R.L.trim(.12, '#fff0c0', '#7c7b5a'), Ln = R.L.light('#fff4dc', .75), T = tw.t;
      crownBand(R, tw.o, T - 9.5, T + 1.2, .5, Lo); bands(R, tw.o, T - 26, T - 24, 9, 1.1, .3, Lo);
      [[-411, -1142.5, 0, 21.4], [-272.5, -1217, -PI / 3, 14.6], [-272.5, -1067, PI / 3, 16.2]].forEach(function (e) {
        R.box(e[0], e[1], T - 30, 13, e[3] + 1.6, 34.5, e[2], Lo, R.L.roof(.5)); R.box(e[0], e[1], 9, 9, e[3] + .7, T - 39, e[2], R.facade('stone', { H: T, crown: 0, lit: .16, albedo: '#7c7b5a', light: '#fff0c0' }), Lo, true); });
      R.box(-314, -1142.5, T - 9.5, 21, 27, 14.5, 0, Lo, R.L.roof(.5));
      edges(tw.o, 55, function (a, b, l, ux, uy, nx, ny) { if (nx > .3) letters(R, 'PARK MGM', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ux, uy, nx, ny, T - 7, 5, Ln, { weight: .12, out: .9 }); });
    });
    R.floods(tw.o, 9.05, { off: 1.3 });
  }
  var cas = R.at(-200, -1160);
  if (cas && cas.kind === 'casino') {
    R.mass(cas, { facade: 'podium', plant: .7, skylights: 5, clear: [[-322, -1143, 80], [-222, -1232, 62]] });
    // Dolby Live: the big hall fills the round south lobe, a sweeping cream roof over a dark glass front (photo 2024-06-20).
    // Its height is judged against the entry hall beside it in that photo, about 4 m either way
    var hall = clipHalf(cas.o, 0, 1, -1192); if (hall) hall = clipHalf(hall, 1, 0, -160) || hall;
    if (hall) quiet(R, function () {
      var hy = cas.t, ht = 25, Lr = R.L.trim(.15, '#ffeed4', '#ded6c8');
      R.walls(K.offset(hall, 1.5), hy, ht - 5, R.facade('glass', { H: ht - hy, crown: 0, lit: .3, albedo: '#18201f', light: '#ffe0b0', coat: .1 }), hy);
      crownBand(R, hall, ht - 5, ht, 1.8, Lr); R.cap(K.offset(hall, .6), [], ht - .05, R.L.roof(.4)); R.plant(K.offset(hall, 6), [], ht, { density: .5, skylights: 0, blocks: 0 });
    });
  }
  // the entry hall on the Boulevard: dark steel and glass under a broad low gable, the name in lit letters (photos 2024-06-20, 2026-09-26)
  var hall2 = R.at(-112, -1188);
  if (hall2 && hall2.kind === 'retail') quiet(R, function () {
    var Lk = R.L.trim(.06, '#ffdcb0', '#2a2422'), ang = PI / 4;
    R.use(hall2); R.walls(hall2.o, 0, 13, R.facade('glass', { H: 13, crown: 0, lit: .6, albedo: '#1a1c1e', light: '#ffd8a0', coat: .1 }), 0); R.cap(hall2.o, [], 13, R.L.roof(.8));
    piers(R, hall2.o, 0, 14, 7, .8, .5, Lk); bands(R, hall2.o, 6.2, 7.2, 9, .7, .5, Lk); crownBand(R, hall2.o, 12.4, 13.6, .6, Lk);
    R.gable(-112, -1190, 42, 27, ang + PI / 2, 14.4, 4.6, R.L.trim(.08, '#ffdcb0', '#5a4a3e'), { pediment: R.L.light('#ffcf94', .22) });
    letterWall(R, hall2.o, [1, -1], 'PARK MGM', 9, 2.2, R.L.light('#fff4dc', .9), { weight: .13, out: 1 });
  });
  // pools on the ground west of the north lobe
  var region = [[-405, -1085], [-330, -1085], [-330, -985], [-405, -985]];
  var pr = poolRings(ctx.data, region);
  if (pr.length) { R.deck(clipToRing(K.offset(hull([].concat.apply([], pr)), -6), region), [], .12, .02); pr.forEach(function (p) { R.pool(p, .12); R.loungers(p, .12); }); }
  var park = R.at(-559, -1163); if (park && park.kind === 'parking') R.parking(park);
  R.pylon(-74, -1195, PI / 2, { h: 24, w: 9, name: 'Park MGM', color: cream });
  R.autoAll();
  return R.finish();
};

/* SHOWCASE MALL: low retail boxes on the Boulevard, big LED screen facades toward the street (abstract content) */
SR.builders['showcase-mall'] = function (ctx) {
  var R = K.begin(ctx, { color: '#b0b8c6' });
  R.fps.forEach(function (f) {
    if (f.kind === 'parking') return;
    R.mass(f, { facade: 'podium', color: '#cfd8ff', plant: .6 });
    ledFaces(R, f.o, [-1, 0], 3.5, f.t - 1.5);
  });
  // the tall upright shop signs that stand out over the pavement, south to north as in the photo of 2023-09 (tenants as of that date);
  // heights and spacing are judged from that one photo, about 4 m either way
  quiet(R, function () {
    [['T MOBILE', -6.9, -1377, 3, 10, 18.5, '#b01c50', '#ffe6f0'], ["RAISING CANE'S", -7.4, -1354, 4.2, 7.5, 27.5, '#5c0f18', '#fff4ea'], ['SKECHERS', -7, -1322, 3, 9, 24, '#12161e', '#dcecff'], ['ROSS', -10.4, -1146, 3.4, 5, 16, '#183a8c', '#ffeeb0']].forEach(function (q) {
      var Lb = R.L.trim(.2, '#fff', q[6]), h = q[5] - q[4], sz = Math.min(q[3] * .62, h / (q[0].length * .98)); R.box(q[1], q[2], q[4], q[3], .7, h, 0, Lb, Lb);
      [1, -1].forEach(function (g) { letters(R, q[0], q[1], q[2] + g * .35, -g, 0, 0, g, (q[4] + q[5]) / 2, sz, R.L.light(q[7], .75), { weight: .13, out: .12, up: true, fit: h * .92 }); });
      R.box(q[1] - q[3] / 2 - .06, q[2], q[4], .16, .8, h, 0, R.L.light(q[7], .5)); });
  });
  R.wallSign(R.at(1, -1289) ? R.at(1, -1289).o : [[0, 0], [1, 0], [1, 1]], 22, [-1, 0], { h: 2.8, name: 'Showcase' });
  R.autoAll();
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  BALLPARK SITE (former Tropicana): a construction site. Hoarding, a dark raked bowl rising,  */
/*  column stubs, tower cranes with red aviation lights, floodlight masts. No resort lighting.  */
/* ------------------------------------------------------------------------------------------ */
SR.builders['ballpark-site'] = function (ctx) {
  var R = K.begin(ctx, { color: '#8f9aaa' });
  var site = R.at(226, -1746);
  if (site) {
    R.use(site);
    var ring = site.o, c = K.centroid(ring), cx = c[0], cy = c[1];
    R.cap(K.offset(ring, .3), [], .1, R.L.deck('#4a3e30', .004));                     // graded dirt
    R.walls(ring, 0, 2.6, R.facade('plain', { H: 2.6, color: '#ffb45e' }), 0);       // hoarding
    R.walls(K.offset(ring, .2).slice().reverse(), 0, 2.6, R.L.trim(.02, '#555'), 0);
    // the bowl: a horseshoe of raked seating open to the north-east (outfield), in uneven stages of completion
    var a0 = PI * .45, a1 = PI * 2.05, n = 26, ri = 52, ro = 92, Lc = R.L.trim(.035, '#9aa0aa'), Lr = R.L.tile('#5e6168', 2, .04);
    var stage = [1, 1, .9, .85, .8, .6, .35, .3, .55, .9, 1, 1, 1, .95, .7, .4, .2, .25, .5, .75, .9, 1, 1, .8, .5, .3];
    var P = function (r, a) { return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    for (var i = 0; i < n; i++) {
      var t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * (i + 1) / n, done = stage[i % stage.length];
      var H = 4 + 24 * done, rO = ri + (ro - ri) * Math.min(1, .35 + .65 * done);
      R.facePoly([[P(ri, t0), 2], [P(ri, t1), 2], [P(rO, t1), H], [P(rO, t0), H]], Lr);
      R.walls([P(rO, t0), P(rO, t1)], 0, H, Lc, 0, 0, true);
      R.cap([P(rO, t0), P(rO, t1), P(rO + 1.2, t1), P(rO + 1.2, t0)].reverse(), [], H, R.L.trim(.05, '#9aa0aa'));
      // concrete columns rising above the current level, more of them where the stage is behind
      for (var cc = 0; cc < 2; cc++) { var ta = t0 + (t1 - t0) * (cc + .25) / 2, q = P(rO - .8, ta), ch = 6 + 16 * (1 - done) + (cc ? 3 : 0);
        R.box(q[0], q[1], H, 1.3, 1.3, ch, ta, Lc, R.L.trim(.08, '#aab')); }
      // the upper deck frame where the lower bowl is done: a ring beam on the columns
      if (done > .85) { var b0 = P(rO - .8, t0), b1 = P(rO - .8, t1); R.box((b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2, H + 9, Math.hypot(b1[0] - b0[0], b1[1] - b0[1]) + 1, 1.2, 1.2, (t0 + t1) / 2 + PI / 2, Lc, Lc); }
      if (i % 3 === 1) { var q2 = P(ri + 3, (t0 + t1) / 2); R.box(q2[0], q2[1], 2, .5, .5, .3, 0, R.L.light('#fff0d8', 1.6)); }
    }
    // field level: dark dirt, the infield cut
    R.cap(K.circle(cx, cy, ri - 1, 32), [], .14, R.L.deck('#3a3026', .003));
    // tower cranes
    crane(R, cx - 40, cy + 30, 78, 62, .6);
    crane(R, cx + 55, cy - 35, 70, 55, 2.4);
    crane(R, cx - 10, cy - 70, 66, 50, 4.2);
    // floodlight masts round the site
    for (var j = 0; j < 7; j++) {
      var a = j / 7 * TAU + .3, p = [cx + Math.cos(a) * (ro + 8), cy + Math.sin(a) * (ro + 8)];
      if (!K.inRing(p, ring)) continue;
      R.cyl(p[0], p[1], .25, 0, 22, 6, R.L.trim(.05, '#888'));
      R.box(p[0], p[1], 22, 3.2, 1, 1.4, a + PI / 2, R.L.light('#fff4e0', 2.1), R.L.trim(.05, '#666'));
      R.glow(p[0] - Math.cos(a) * 30, p[1] - Math.sin(a) * 30, .35, 40, 30, a, '#fff0d8', .07);
    }
    // site trailers
    [[cx + 70, cy + 72, .3], [cx + 82, cy + 60, .3], [cx - 92, cy - 40, 1.4]].forEach(function (s) { if (K.inRing([s[0], s[1]], ring)) R.box(s[0], s[1], 0, 12, 3.2, 3, s[2], R.facade('plain', { H: 3, color: '#ffd9a8' }), R.L.roof(.7)); });
  }
  R.autoAll();
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  RIO: curved stepped tower and the Y tower, red and blue-purple glass, bright neon bands.    */
/* ------------------------------------------------------------------------------------------ */
SR.builders['rio'] = function (ctx) {
  var red = '#e2306c', R = K.begin(ctx, { color: red });
  var cas = R.at(-1400, 230);
  if (cas && cas.kind === 'casino') R.mass(cas, { facade: 'podium', color: '#ff7aa8', plant: .7, skylights: 4, clear: [[-1403, 292, 70], [-1264, 140, 40]] });
  // repainted and relit in 2023 and 2024: the neon bands are gone, thin upright lines of coloured light run down red and blue
  // glass, white stair towers carry the name (the hotel's own pictures, riolasvegas.com, 2023-08, 2023-10 and 2024-04)
  var hot = '#ff2a9c', cool = '#4a5cff', Lwht = R.L.trim(.14, '#fff2e4', '#e2dfd8');
  function lines(ring, y1, sp, keep, foot) {                           // foot(x, y): the height a line starts at, for the curved edge of the colour
    edges(ring, 1.5, function (a, b, l, ux, uy, nx, ny) { var n = Math.max(1, Math.round(l / sp)), hw = .24, M = R.M;
      for (var q = 0; q < n; q++) { var u = (q + .5) * l / n, x = a[0] + ux * u, y = a[1] + uy * u; if (!keep(nx, ny, l)) continue;
        var b0 = foot(x, y); if (y1 - b0 < 4) continue; var X = x + nx * .3, Y = y + ny * .3;
        var L0 = R.L.light(K.mixHex(hot, cool, Math.max(0, (b0 - 10) / 150)), .7), L1 = R.L.light(K.mixHex(hot, cool, Math.min(1, y1 / 125)), .7);
        M.quad(M.v(X - ux * hw, b0, Y - uy * hw, nx, 0, -ny, 0, 0, L0), M.v(X + ux * hw, b0, Y + uy * hw, nx, 0, -ny, .5, 0, L0), M.v(X + ux * hw, y1, Y + uy * hw, nx, 0, -ny, .5, y1 - b0, L1), M.v(X - ux * hw, y1, Y - uy * hw, nx, 0, -ny, 0, y1 - b0, L1), nx, 0, -ny); } });
  }
  R.fps.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (f) {
    if (R.used[f.i] || f.kind !== 'hotel') return;
    var curved = f.c[1] < 200, g = R.ground(f), mx = -1403, my = 285;
    R.use(f); skin(R, f.o, f.h, g, f.t, { color: red, crown: 0, parapet: .6, plant: f.area > 2000 ? .5 : 0, lit: .16, coat: .4, albedo: curved ? '#262d42' : '#4e2a24', light: curved ? '#aab4e0' : '#e0a898' });
    quiet(R, function () {
      if (!curved) {                                                    // the older Y tower: blue glass near the middle, its edge a curve
        edges(f.o, 40, function (a, b, l, ux, uy, nx, ny) { var inA = Math.hypot(a[0] - mx, a[1] - my) < Math.hypot(b[0] - mx, b[1] - my), Lb = R.facade('glass', { H: f.t - g, crown: 0, lit: .12, albedo: '#22344e', light: '#aac0e0', coat: .35 });
          for (var q = 0; q < 6; q++) { var ya = 10 + (f.t - 10) * q / 6, yb = 10 + (f.t - 10) * (q + 1) / 6, wd = 13 + 30 * Math.pow(1 - q / 6, 2), sm = inA ? wd / 2 : l - wd / 2; panel(R, a[0] + ux * sm, a[1] + uy * sm, ux, uy, nx, ny, wd, ya, yb, .15, Lb); } });
        lines(f.o, f.t, 4.4, function (nx, ny, l) { return l > 40; }, function (x, y) { var d = Math.hypot(x - mx, y - my) - 24; return d > 34 ? 10 : 10 + (f.t - 10) * (1 - Math.sqrt(Math.max(0, d) / 34)); });
        crownBand(R, f.o, f.t - 1.6, f.t + .7, .3, R.L.trim(.2, '#ffb0a0', '#c03028'));
        [[-1408, 273, PI * 1.25], [-1396, 273, -PI / 4]].forEach(function (q) {                                  // stair towers in the two photographed corners
          R.box(q[0], q[1], 10, 11, 11, f.t + 2, PI / 4, Lwht, Lwht); var nx = Math.cos(q[2]), ny = Math.sin(q[2]);
          letters(R, 'RIO', q[0] + nx * 5.5, q[1] + ny * 5.5, -ny, nx, nx, ny, f.t + 3.4, 4.6, R.L.light('#ffe8f4', .95), { weight: .14, out: .2 }); });
      } else {
        lines(f.o, f.t, 3.6, function (nx, ny) { return Math.abs(ny) > .5; }, f.area > 2000 ? function (x) { var d = Math.abs(x + 1263) - 21; return d < 0 ? 12 : Math.min(f.t - 14, 12 + (f.t - 26) * Math.sqrt(d / 14)); } : function () { return f.t - 9; });
        if (f.t > 135) { [-1, 1].forEach(function (d) { letterWall(R, f.o, [0, d], 'RIO', f.t - 8, 5.6, R.L.light('#ffe8f4', .95), { weight: .14, out: .9 }); }); R.cyl(-1263, 134, .3, f.t, f.t + 14, 5, R.L.trim(.1, '#ddd', '#99999c')); }
      }
    });
  });
  var region = [[-1340, 215], [-1225, 215], [-1225, 345], [-1340, 345]];
  var pr = poolRings(ctx.data, region);
  if (pr.length) { R.deck(clipToRing(K.offset(hull([].concat.apply([], pr)), -6), region), [], .12, .02); pr.forEach(function (p) { R.pool(p, .12); if (K.area(p) > 80) R.loungers(p, .12); }); }
  R.pylon(-1200, 165, PI * .35, { h: 26, w: 10, name: 'Rio', color: red });
  R.autoAll();
  return R.finish();
};

/* PALMS: two towers with purple-lit crowns, the casino, the pool deck */
SR.builders['palms'] = function (ctx) {
  var purple = '#c072ff', R = K.begin(ctx, { color: purple });
  var cas = R.at(-2100, -60);
  var deck = [[-1945, -20], [-1830, -20], [-1830, -98], [-1945, -98]];
  if (cas && cas.kind === 'casino') R.mass(cas, { facade: 'podium', color: '#e0a8ff', plant: .7, clear: [[-1888, -60, 70], [-1984, -110, 40], [-1947, -14, 35]] });
  // two different towers (photos 2014-08-09 and 2018-04-05, and the Rio's roof picture of 2023): the north one pale concrete with an arched
  // glass roof, the south one blue glass with a pale band under its top. No picture shows coloured light on their crowns
  var pick = function (x, y) { var f = null; R.fps.forEach(function (q) { if (q.kind === 'hotel' && K.inRing([x, y], q.o) && (!f || q.t > f.t)) f = q; }); return f; };
  var ivory = pick(-1947, -14), fant = pick(-1984, -112), Lw = R.L.trim(.14, '#fff2e0', '#d8d3ca'), Lgr = R.L.light('#d8f0b0', .7);
  if (ivory) {
    R.mass(ivory, { facade: 'stone', light: '#fff0dc', albedo: '#d6d1c8', crown: 0, lit: .24, parapet: 1, plant: 0 });
    quiet(R, function () { var bb = K.obb(ivory.o);
      R.barrel(-1944, -14, 17, 40, PI / 2, ivory.t + .4, 13.5, R.L.tile('#5d7484', 1, .1), 16);                              // the arched roof
      [-1, 1].forEach(function (g) { for (var q = 0; q < 3; q++) { var rr = 19.6 - q * 5.6, P = []; for (var i = 0; i <= 14; i++) { var a = i / 14 * PI; P.push([Math.cos(a) * rr, Math.sin(a) * rr * .67]); }
        for (i = 0; i < 14; i++) { var A = P[i], B = P[i + 1], yy = -14 + g * 8.75, M = R.M, w = 1 - 1.5 / rr;                 // pale ribs on both ends
          M.quad(M.v(-1944 + A[0], ivory.t + .6 + A[1], yy, 0, 0, -g, 0, 0, Lw), M.v(-1944 + B[0], ivory.t + .6 + B[1], yy, 0, 0, -g, 1, 0, Lw), M.v(-1944 + B[0] * w, ivory.t + .6 + B[1] * w, yy, 0, 0, -g, 1, 1, Lw), M.v(-1944 + A[0] * w, ivory.t + .6 + A[1] * w, yy, 0, 0, -g, 0, 1, Lw), 0, 0, -g); } } });
      [[0, 1], [0, -1]].forEach(function (d) { letterWall(R, ivory.o, d, 'PALMS', ivory.t - 5.2, 4.4, Lgr, { weight: .12, out: .7, at: d[1] > 0 ? .25 : .75 }); }); });
  }
  if (fant) {
    R.use(fant); skin(R, fant.o, fant.h, 0, fant.t, { color: '#6a9cf0', crown: 0, parapet: .8, plant: .5, lit: .16, coat: .45, albedo: '#2c3f58', light: '#c4d2e8' });
    quiet(R, function () { crownBand(R, fant.o, fant.t - 15, fant.t - 9, .5, Lw); bands(R, fant.o, 14, fant.t - 16, 6.6, .3, .1, R.L.trim(.1, '#e0ecff', '#8fa4bc'));
      edges(fant.o, 24, function (a, b, l, ux, uy, nx, ny) { [2, l - 2].forEach(function (u) { var x = a[0] + ux * u, y = a[1] + uy * u; if (Math.abs(x + 1985) > 25) panel(R, x, y, ux, uy, nx, ny, 4, 12, fant.t - 15, .3, Lw); }); });
      [[.1, 1], [0, -1]].forEach(function (d) { letterWall(R, fant.o, d, 'PALMS', fant.t - 13.8, 3.6, Lgr, { weight: .12, out: .8 }); }); });
  }
  var y = cas ? cas.t + .2 : 12.2;
  R.deck(clipToRing(deck, cas ? cas.o : deck), [], y, .02);
  poolRings(ctx.data, deck).forEach(function (p) { R.pool(p, y); if (K.area(p) > 80) R.loungers(p, y); });
  R.pylon(-2120, 18, 0, { h: 24, w: 9, name: 'Palms', color: purple });
  R.autoAll();
  return R.finish();
};

/* VIRGIN HOTELS: low cream towers round the pool, red accent lighting */
SR.builders['virgin-hotels'] = function (ctx) {
  var red = '#ff3452', R = K.begin(ctx, { color: red });
  var cas = R.at(1680, -680);
  if (cas && cas.kind === 'casino') R.mass(cas, { facade: 'podium', plant: .7, clear: [[1639, -589, 50]] });
  R.fps.forEach(function (f) {
    if (R.used[f.i] || f.t < 30) return;
    // the curved tower is pale concrete; the two straight slabs are blue glass, the west one with broken white lines, the north one
    // with the name in red (photos 2022-04-01, 2024-01-05)
    if (f.kind === 'other') { R.mass(f, { facade: 'stone', color: '#ffe8d2', albedo: '#ddd6c6', crown: 0, cornice: { h: .8, out: .5 }, lit: .3, parapet: 1, plant: .5 }); return; }
    var ruby = f.c[0] < 1550 && f.kind === 'hotel';
    R.mass(f, { facade: 'glass', albedo: '#28343c', light: '#c4d0d8', coat: .3, crown: 0, lit: .2, parapet: 1, plant: .5 });
    quiet(R, function () { var Lw = R.L.trim(.17, '#fff4e6', '#dcdad4'); crownBand(R, f.o, f.t - .8, f.t + 1.2, .35, Lw);
      if (ruby) edges(f.o, 14, function (a, b, l, ux, uy, nx, ny) { for (var y = 6, k = 0; y < f.t - 3; y += 3.3, k++) for (var u = 2 + (k * 7.7) % 13; u < l - 4;) { var w = Math.min(9 + (k * 5 + Math.round(u)) % 14, l - 2 - u); panel(R, a[0] + ux * (u + w / 2), a[1] + uy * (u + w / 2), ux, uy, nx, ny, w, y, y + .7, .2, Lw); u += w + 7 + (k * 3 + Math.round(u)) % 11; } });
      else { bands(R, f.o, 6, f.t - 2, 3.3, .8, .15, Lw, function (x, y, nx) { return Math.abs(nx) > .7; }); letterWall(R, f.o, [0, 1], 'VIRGIN HOTELS', f.t - 3.4, 2.8, R.L.light('#ff3a40', .9), { weight: .12, out: .8 }); } });
  });
  var region = [[1490, -620], [1680, -620], [1680, -490], [1490, -490]];
  var pr = poolRings(ctx.data, region);
  if (pr.length) { R.deck(clipToRing(K.offset(hull([].concat.apply([], pr)), -7), region), [], .12, .02); pr.forEach(function (p) { R.pool(p, .12); if (K.area(p) > 80) R.loungers(p, .12); }); }
  R.autoAll();
  return R.finish();
};

/* =============================== local helpers =============================== */

/* ---------- 2026-12-22, the check against the published pictures (notes-strip-south.md): shared details ---------- */
/* run fn without touching the place's own random sequence, so rooms and roof plant stay where they were */
function quiet(R, fn) { var keep = R.rand, a = 7; R.rand = function () { a = (a * 16807) % 2147483647; return a / 2147483647; }; try { return fn(); } finally { R.rand = keep; } }
/* the straight edges of a CCW ring that face outward: fn(a, b, length, ux, uy, nx, ny) */
function edges(ring, min, fn) {
  for (var i = 0; i < ring.length; i++) { var a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < min) continue;
    fn(a, b, l, dx / l, dy / l, dy / l, -dx / l); }
}
/* one upright flat panel standing out from a wall: centre (x,y) on the wall line, along (ux,uy), facing (nx,ny) */
function panel(R, x, y, ux, uy, nx, ny, w, y0, y1, out, L) {
  var M = R.M, hw = w / 2, X = x + nx * out, Y = y + ny * out;
  var u = x * ux + y * uy;                                     // window rows run on from one panel to the next
  M.quad(M.v(X - ux * hw, y0, Y - uy * hw, nx, 0, -ny, u - hw, y0, L), M.v(X + ux * hw, y0, Y + uy * hw, nx, 0, -ny, u + hw, y0, L), M.v(X + ux * hw, y1, Y + uy * hw, nx, 0, -ny, u + hw, y1, L), M.v(X - ux * hw, y1, Y - uy * hw, nx, 0, -ny, u - hw, y1, L), nx, 0, -ny);
}
/* upright piers along the walls of a ring: front and two sides each (6 triangles, 8 with a top).
   keep(x, y, nx, ny) may refuse one; top may be a number or a function(x, y) */
function piers(R, ring, y0, top, sp, w, d, L, o) {
  o = o || {}; var M = R.M;
  edges(ring, o.min || sp * .8, function (a, b, l, ux, uy, nx, ny) {
    var n = Math.max(1, Math.round(l / sp)), st = l / n;
    for (var k = 0; k < n; k++) {
      var s = (k + .5) * st, x = a[0] + ux * s, y = a[1] + uy * s; if (o.keep && !o.keep(x, y, nx, ny)) continue;
      var y1 = typeof top === 'function' ? top(x, y) : top; if (!(y1 > y0 + 1)) continue;
      panel(R, x, y, ux, uy, nx, ny, w, y0, y1, d, L);
      [-1, 1].forEach(function (g) { var px = x + ux * g * w / 2, py = y + uy * g * w / 2, sx = ux * g, sy = uy * g;
        M.quad(M.v(px, y0, py, sx, 0, -sy, 0, 0, L), M.v(px + nx * d, y0, py + ny * d, sx, 0, -sy, d, 0, L), M.v(px + nx * d, y1, py + ny * d, sx, 0, -sy, d, y1 - y0, L), M.v(px, y1, py, sx, 0, -sy, 0, y1 - y0, L), sx, 0, -sy); });
    }
  });
}
/* level bands round a ring, one every step metres from y0 up to y1, each h high and out metres proud */
function bands(R, ring, y0, y1, step, h, out, L, keep) {
  for (var y = y0; y + h <= y1 + .01; y += step) edges(ring, .6, function (a, b, l, ux, uy, nx, ny) {
    if (keep && !keep((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, ny)) return;
    panel(R, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ux, uy, nx, ny, l + out, y, y + h, out, L); });
}
/* a solid painted band (a tower's crown): walls, a lip on top and a soffit under it */
function crownBand(R, ring, y0, y1, out, L) {
  var o = K.offset(ring, -out); R.walls(o, y0, y1, L, y0); R.band(o, K.offset(ring, .6), y1, y1, L);
  var s = o.map(function (p) { return p; }); R.band(s, ring, y0, y0 + .02, L);
}
/* block letters drawn as strokes (flat, no picture needed, so they never blur or break): cell units, height 1 */
var FONT = {
  A: [.9, [0, 0, .45, 1, .9, 0], [.17, .34, .73, .34]], B: [.7, [0, 0, 0, 1, .46, 1, .64, .88, .64, .64, .46, .52, 0, .52], [.46, .52, .7, .38, .7, .14, .5, 0, 0, 0]],
  C: [.82, [.8, .8, .6, .98, .34, 1, .08, .8, 0, .5, .08, .2, .34, 0, .6, .02, .8, .2]], D: [.8, [0, 0, 0, 1, .42, 1, .7, .82, .8, .5, .7, .18, .42, 0, 0, 0]],
  E: [.6, [.6, 0, 0, 0, 0, 1, .6, 1], [0, .52, .5, .52]], G: [.86, [.82, .8, .6, .98, .34, 1, .08, .8, 0, .5, .08, .2, .34, 0, .62, .02, .84, .2, .84, .46, .52, .46]],
  H: [.76, [0, 0, 0, 1], [.76, 0, .76, 1], [0, .5, .76, .5]], "'": [.06, [.03, 1, .03, .72]], I: [.06, [.03, 0, .03, 1]], K: [.76, [0, 0, 0, 1], [.72, 1, 0, .42], [.24, .6, .76, 0]], L: [.58, [0, 1, 0, 0, .58, 0]], M: [1, [0, 0, 0, 1, .5, .3, 1, 1, 1, 0]],
  N: [.8, [0, 0, 0, 1, .8, 0, .8, 1]], O: [.9, [.3, 0, .06, .22, 0, .5, .06, .78, .3, 1, .6, 1, .84, .78, .9, .5, .84, .22, .6, 0, .3, 0]], P: [.68, [0, 0, 0, 1, .46, 1, .68, .86, .68, .6, .46, .46, 0, .46]],
  R: [.74, [0, 0, 0, 1, .46, 1, .68, .86, .68, .62, .46, .48, 0, .48], [.4, .48, .74, 0]], S: [.68, [.66, .82, .5, .98, .2, 1, .02, .84, .04, .64, .22, .54, .48, .46, .66, .34, .66, .14, .48, .01, .2, 0, .02, .16]],
  V: [.84, [0, 1, .42, 0, .84, 1]],
  T: [.8, [.4, 0, .4, 1], [0, 1, .8, 1]], U: [.8, [0, 1, 0, .25, .2, 0, .6, 0, .8, .25, .8, 1]], W: [1.2, [0, 1, .3, 0, .6, .8, .9, 0, 1.2, 1]], X: [.8, [0, 0, .8, 1], [0, 1, .8, 0]], Y: [.84, [0, 1, .42, .48, .84, 1], [.42, .48, .42, 0]]
};
/* text centred at (x,y) on a wall line running (ux,uy) left to right, facing (nx,ny); y0 = foot of the letters, h = their height */
function letters(R, text, x, y, ux, uy, nx, ny, y0, h, L, o) {
  o = o || {}; var gap = o.gap || .26, t = (o.weight || .085) * h, W = 0, M = R.M, i, out = o.out || .5;
  for (i = 0; i < text.length; i++) W += (text[i] === ' ' ? .45 : FONT[text[i]] ? FONT[text[i]][0] : 0) + gap; W -= gap;
  if (o.fit && W * h > o.fit) { var q = o.fit / (W * h); if (!o.up) y0 += h * (1 - q) / 2; h *= q; t *= q; }
  var u = -W * h / 2, X = x + nx * out, Y = y + ny * out;
  function V(a, b) { if (o.up) { var q = h / 2 - b; return M.v(X + ux * q, y0 + a, Y + uy * q, nx, 0, -ny, 0, 0, L); } return M.v(X + ux * a, y0 + b, Y + uy * a, nx, 0, -ny, 0, 0, L); }   // up: the line of letters climbs, centred on y0
  for (i = 0; i < text.length; i++) {
    if (text[i] === ' ') { u += (.45 + gap) * h; continue; } var g = FONT[text[i]]; if (!g) continue;
    for (var s = 1; s < g.length; s++) for (var k = 0; k + 3 < g[s].length; k += 2) {
      var ax = u + g[s][k] * h, ay = g[s][k + 1] * h, bx = u + g[s][k + 2] * h, by = g[s][k + 3] * h, l = Math.hypot(bx - ax, by - ay) || 1, ex = (bx - ax) / l * t, ey = (by - ay) / l * t;
      ax -= ex * .9; ay -= ey * .9; bx += ex * .9; by += ey * .9;
      M.quad(V(ax + ey, ay - ex), V(bx + ey, by - ex), V(bx - ey, by + ex), V(ax - ey, ay + ex), nx, 0, -ny);
    }
    u += (g[0] + gap) * h;
  }
  return W * h;
}
/* letters on the wall of a ring that best faces dir */
function letterWall(R, ring, dir, text, y0, h, L, o) {
  o = o || {}; var best = null, dl = Math.hypot(dir[0], dir[1]) || 1;
  edges(ring, 4, function (a, b, l, ux, uy, nx, ny) { var f = (nx * dir[0] + ny * dir[1]) / dl, sc = f * Math.min(l, 60); if (f > .5 && (!best || sc > best.sc)) best = { a: a, b: b, l: l, ux: ux, uy: uy, nx: nx, ny: ny, sc: sc }; });
  if (!best) return; var s = best.l * (o.at == null ? .5 : o.at);
  letters(R, text, best.a[0] + best.ux * s, best.a[1] + best.uy * s, best.ux, best.uy, best.nx, best.ny, y0, h, L, Object.assign({ fit: best.l * .86 }, o));
}
/* solar panels on a flat roof: rows running east to west inside the ring, in blocks with service gaps */
function solarRows(R, ring, y) {
  var L = R.L.trim(.05, '#cfe0ff', '#24427c'), inn = K.offset(ring, 9), y0 = 1e9, y1 = -1e9, M = R.M;
  inn.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
  for (var v = y0 + 3, k = 0; v < y1 - 3; v += 5.2, k++) { if (k % 12 === 11) continue; var xs = [];
    for (var i = 0; i < inn.length; i++) { var a = inn[i], b = inn[(i + 1) % inn.length]; if ((a[1] > v) !== (b[1] > v)) xs.push(a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1])); }
    xs.sort(function (p, q) { return p - q; });
    for (i = 0; i + 1 < xs.length; i += 2) { var len = xs[i + 1] - xs[i], n = Math.ceil(len / 46); if (len < 10) continue;
      for (var j = 0; j < n; j++) { var x0 = xs[i] + len * j / n + 1.3, x1 = xs[i] + len * (j + 1) / n - 1.3;
        M.quad(M.v(x0, y, v - 1.9, 0, 1, 0, 0, 0, L), M.v(x1, y, v - 1.9, 0, 1, 0, 1, 0, L), M.v(x1, y + .5, v + 1.9, 0, 1, 0, 1, 1, L), M.v(x0, y + .5, v + 1.9, 0, 1, 0, 0, 1, L), 0, 1, 0); } } }
}
/* Mandalay Bay's sign on the Boulevard: a cream stone shaft with a stepped cap, dark letters over two screens (photos 2017-09-22,
   2023-05-22); its height is judged against the tower in the 2017 photo: about 45 m, 8 m either way */
function stoneSign(R, x, y) {
  quiet(R, function () { R.nPylon = (R.nPylon || 0) + 1;
    var Ls = R.L.trim(.17, '#fff0d8', '#d6cdba'), Ld = R.L.trim(.02, '#fff', '#1c1a18');
    R.box(x, y, 0, 17, 7, 3, 0, Ls, Ls); R.box(x, y, 3, 14.5, 5, 37, 0, Ls, Ls); R.box(x, y, 40, 16.4, 6.6, 1.6, 0, Ls, Ls); R.box(x, y, 41.6, 11, 5, 2, 0, Ls, Ls); R.box(x, y, 43.6, 7, 4, 1.2, 0, Ls, Ls);
    [1, -1].forEach(function (g) { var yy = y + g * 2.5;
      [-6.2, 6.2].forEach(function (q) { panel(R, x + q, yy, -g, 0, 0, g, 1.5, 3, 40, .45, Ls); });
      [[9.6, 20.5, 29], [9.6, 11, 19]].forEach(function (q) { panel(R, x, yy, -g, 0, 0, g, q[0], q[1], q[2], .3, R.L.led(0, '#fff', 1)); }); panel(R, x, yy, -g, 0, 0, g, 4.4, 0, 7.5, .3, R.L.trim(.03, '#fff', '#3a3630'));
      letters(R, 'MANDALAY', x, yy, -g, 0, 0, g, 35.4, 1.75, Ld, { out: .3, fit: 11.4 }); letters(R, 'BAY', x, yy, -g, 0, 0, g, 32, 1.75, Ld, { out: .3 }); });
  });
  K.spill.push({ x: x, y: y, r: 18, c: '#ffe6cc', k: .5 });
}
/* MGM Grand's sign: emerald steel blocks, big gold letters, black screens (photos 2010-07-19 and 2022-06-01); height judged against
   the 13.7 m lion and the hotels behind: about 70 m, 8 m either way */
function mgmSign(R, x, y) {
  quiet(R, function () { R.nPylon = (R.nPylon || 0) + 1;
    var Lt = R.L.trim(.22, '#d8f0f4', '#15606a'), Lk = R.L.trim(.02, '#fff', '#17181a'), Lg = R.L.light('#ffe2a0', .85);
    R.box(x, y, 0, 9, 7, 66, 0, Lt, Lt); R.box(x, y, 52, 20, 6, 14, 0, Lt, Lt); R.box(x, y, 66, 11, 6, 5, 0, Lt, Lt);
    R.box(x - 4.5, y, 17, 12, 8, 34, 0, Lk, Lk); R.box(x + 6.2, y, 31, 7.6, 7.4, 15, 0, Lk, Lk);
    [1, -1].forEach(function (g) {
      letters(R, 'MGM', x, y + g * 3, -g, 0, 0, g, 55.5, 6.2, Lg, { weight: .125, out: .5, gap: .28 });
      panel(R, x - 4.5, y + g * 4, -g, 0, 0, g, 11, 18, 50, .15, R.L.led(0, '#fff', 1)); panel(R, x + 6.2, y + g * 3.7, -g, 0, 0, g, 6.6, 32, 45, .15, R.L.led(0, '#fff', 1)); });
  });
  K.spill.push({ x: x, y: y, r: 22, c: '#ffe6cc', k: .55 });
}
SR.details = { quiet: quiet, panel: panel, piers: piers, bands: bands, letters: letters, crownBand: crownBand, clipHalf: clipHalf, arch: arch };   // resorts-centre.js draws with these too

/* luminous glass walls and skins now live in the kit (R.gwalls, R.skin) so every resort file shares them */
function gwalls(R, ring, y0, y1, L0, L1, vBase) { return R.gwalls(ring, y0, y1, L0, L1, vBase); }
function skin(R, ring, holes, y0, top, o) { return R.skin(ring, holes, y0, top, o); }

/* clip a ring to the half-plane nx*x + ny*y <= c (Sutherland-Hodgman) */
function clipHalf(ring, nx, ny, c) {
  var out = [], n = ring.length;
  for (var i = 0; i < n; i++) {
    var a = ring[i], b = ring[(i + 1) % n], da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c;
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { var t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  out = K.clean(out); return out && K.area(out) > 4 ? K.orient(out, true) : null;
}
/* clip a ring to a convex region (CCW) */
function clipToRing(ring, region) {
  var r = ring; region = K.orient(region, true);
  for (var i = 0; i < region.length && r; i++) {
    var a = region[i], b = region[(i + 1) % region.length], nx = b[1] - a[1], ny = -(b[0] - a[0]); // outward for CCW
    r = clipHalf(r, nx, ny, nx * a[0] + ny * a[1]);
  }
  return r || ring;
}
/* convex hull (monotone chain), CCW */
function hull(pts) {
  var p = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), lo = [], up = [];
  function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  p.forEach(function (q) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
  for (var i = p.length - 1; i >= 0; i--) { var q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  up.pop(); lo.pop(); return lo.concat(up);
}
/* pool rings from data.water whose centroid lies in region (small water only) */
function poolRings(data, region, maxA) {
  var out = [];
  (data.water || []).forEach(function (w) {
    var ring = K.clean(w.p); if (!ring) return; var A = K.area(ring); if (A > (maxA || 4000) && !/pool/i.test(w.name || '')) return;
    if (!K.inRing(K.centroid(ring), region)) return; out.push(K.orient(ring, true));
  });
  return out;
}
function poolsIn(R, data, region, y, o) {
  o = o || {}; var pr = poolRings(data, region, o.max);
  pr.forEach(function (p) { R.pool(p, y); if (o.loungers && K.area(p) > 80) R.loungers(p, y); });
  return pr;
}
/* a thin lit ledge projecting w outward from a ring's top edge (seen from above as a line of light; no overlap with the parapet cap) */
function edgeLine(R, ring, y, w, L) { R.walls(K.offset(ring, -.12), y - .3 - w * 1.4, y - .3, L, y - .3 - w * 1.4); }
/* Y tower tiers: pieces of a ring split by distance along three arm directions from the centre.
   steps = [d1, d2]: the last d1 m of each arm is level 1, the last d2 m is level 2. */
function yTiers(ring, cx, cy, dirs, steps) {
  var tips = dirs.map(function (d) { var l = Math.hypot(d[0], d[1]), ux = d[0] / l, uy = d[1] / l, m = 0;
    ring.forEach(function (p) { m = Math.max(m, (p[0] - cx) * ux + (p[1] - cy) * uy); }); return [ux, uy, m]; });
  var core = ring, out = [];
  tips.forEach(function (t) { if (core) core = clipHalf(core, t[0], t[1], t[0] * cx + t[1] * cy + t[2] - steps[0]); });
  out.push({ lvl: 0, ring: core });
  tips.forEach(function (t) {
    var c1 = t[0] * cx + t[1] * cy + t[2] - steps[0], c2 = t[0] * cx + t[1] * cy + t[2] - steps[1];
    var arm = clipHalf(ring, -t[0], -t[1], -c1);                       // beyond c1
    if (arm) { out.push({ lvl: 1, ring: clipHalf(arm, t[0], t[1], c2) }); out.push({ lvl: 2, ring: clipHalf(arm, -t[0], -t[1], -c2) }); }
  });
  return out;
}
/* rounded rectangle ring */
function roundRect(cx, cy, w, d, r) {
  var o = [], hw = w / 2 - r, hd = d / 2 - r, cs = [[hw, hd, 0], [-hw, hd, PI / 2], [-hw, -hd, PI], [hw, -hd, 1.5 * PI]];
  cs.forEach(function (q) { for (var i = 0; i <= 4; i++) { var a = q[2] + i / 4 * PI / 2; o.push([cx + q[0] + Math.cos(a) * r, cy + q[1] + Math.sin(a) * r]); } });
  return K.clean(o);
}
/* lazy river: a water channel of width w along a closed ring, with pale coping both sides */
function lazyRiver(R, ring, w, y) {
  var inner = K.offset(ring, w), Lw = R.L.water(null, .9), Lc = R.L.trim(.07, '#e8e0d0');
  R.band(ring, inner, y + .3, y + .3, Lw);
  R.band(K.offset(ring, -.7), ring, y + .42, y + .42, Lc); R.band(inner, K.offset(inner, .7), y + .42, y + .42, Lc);
  R.walls(ring.slice().reverse(), y + .3, y + .42, Lw, y); R.walls(inner, y + .3, y + .42, Lw, y);
  var bb = K.obb(ring); R.glow(bb.cx, bb.cy, y + .5, bb.w * .55, bb.d * .55, bb.rot, C.water, .05);
}
/* LED screen panels on the edges of a ring that face direction dir */
function ledFaces(R, ring, dir, y0, y1) {
  for (var i = 0; i < ring.length; i++) {
    var a = ring[i], c = ring[(i + 1) % ring.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 6) continue;
    var nx = dy / l, ny = -dx / l; if (nx * dir[0] + ny * dir[1] < .7) continue;
    var m = 1.2, A = [a[0] + dx / l * m + nx * .3, a[1] + dy / l * m + ny * .3], B = [c[0] - dx / l * m + nx * .3, c[1] - dy / l * m + ny * .3];
    R.walls([A, B], y0, y1, R.L.led(0, '#fff', 1.0), y0, 0, true);
    R.glow((A[0] + B[0]) / 2 + nx * 8, (A[1] + B[1]) / 2 + ny * 8, .4, l / 2, 9, Math.atan2(dy, dx), '#a8c0ff', .08);
  }
}
/* a box between two 3D points (data space [x, y, h]); w across (horizontal), h up */
function beam3(R, a, b, w, h, L) {
  var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz); if (l < .05) return;
  dx /= l; dy /= l; dz /= l;
  var sx = dy, sy = -dx, sl = Math.hypot(sx, sy) || 1; sx /= sl; sy /= sl;
  // up = s x d
  var ux = sy * dz - 0 * dy, uy = 0 * dx - sx * dz, uz = sx * dy - sy * dx;
  var M = R.M, hw = w / 2, hh = h / 2;
  function V(p, s, u, n) { return M.v(p[0] + sx * s + ux * u, p[2] + uz * u, p[1] + sy * s + uy * u, n[0], n[2], -n[1], 0, 0, L); }
  // each face: corners (s,u) pairs at a and b
  [[[hw, hh], [-hw, hh], [ux, uy, uz]], [[-hw, -hh], [hw, -hh], [-ux, -uy, -uz]], [[hw, -hh], [hw, hh], [sx, sy, 0]], [[-hw, hh], [-hw, -hh], [-sx, -sy, 0]]].forEach(function (f) {
    var n = f[2], i0 = V(a, f[0][0], f[0][1], n), i1 = V(a, f[1][0], f[1][1], n), i2 = V(b, f[1][0], f[1][1], n), i3 = V(b, f[0][0], f[0][1], n);
    M.quad(i0, i1, i2, i3, n[0], n[2], -n[1]);
  });
}
/* closed Catmull-Rom through [x, y, h] points */
function spline(P, per) {
  var out = [], n = P.length;
  for (var i = 0; i < n; i++) {
    var p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    for (var s = 0; s < per; s++) {
      var t = s / per, t2 = t * t, t3 = t2 * t, q = [];
      for (var k = 0; k < 3; k++) q.push(.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
      out.push(q);
    }
  }
  return out;
}
/* a vertical loop: entry, four points round the circle, exit; bottom at (x,y,h0), running along unit d, drifting sideways */
function loopPts(c, d, r, h0) {
  var lx = -d[1], ly = d[0], out = [[c[0] - d[0] * r, c[1] - d[1] * r, h0 + .5]];
  for (var k = 1; k <= 4; k++) { var th = k * PI / 2, f = r * Math.sin(th), w = k / 4 * 3.5; out.push([c[0] + d[0] * f + lx * w, c[1] + d[1] * f + ly * w, h0 + r - r * Math.cos(th)]); }
  out.push([c[0] + d[0] * r * 1.1 + lx * 3.5, c[1] + d[1] * r * 1.1 + ly * 3.5, h0 + .5]);
  return out;
}
/* roller coaster: red track (two rails and a spine) on grey supports standing on the roof or the ground */
function coaster(R, P, roofFp, clear) {
  var pts = spline(P, 9), n = pts.length, Lt = R.L.trim(.16, '#ffd0c4', '#ac2028'), Ls = R.L.trim(.14, '#fff0d8', '#d8ccb0'), Ll = R.L.light('#ffd0a0', 1.6), lp = null;
  for (var i = 0; i < n; i++) {
    var a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, sx = dy / l * .6, sy = -dx / l * .6;
    beam3(R, [a[0] + sx, a[1] + sy, a[2]], [b[0] + sx, b[1] + sy, b[2]], .5, .45, Lt);
    beam3(R, [a[0] - sx, a[1] - sy, a[2]], [b[0] - sx, b[1] - sy, b[2]], .5, .45, Lt);
    beam3(R, [a[0], a[1], a[2] - .7], [b[0], b[1], b[2] - .7], .8, .8, Lt);
    if (i % 4 === 0) {
      if (clear.some(function (q) { return Math.hypot(a[0] - q[0], a[1] - q[1]) < q[2]; }) || (lp && Math.hypot(a[0] - lp[0], a[1] - lp[1]) < 8)) continue; lp = a;      // no crowd of posts under a steep drop
      var g = roofFp && K.inRing([a[0], a[1]], roofFp.o) ? roofFp.t : 0;
      if (a[2] - .8 > g + 1) { R.cyl(a[0], a[1], .6, g, a[2] - .9, 6, Ls); R.box(a[0], a[1], g, 1.6, 1.6, .4, 0, Ls, Ls); }
    }
    if (i % 6 === 3) R.box(a[0], a[1], a[2] - 1.05, .25, .25, .2, 0, Ll);
  }
}
/* Brooklyn Bridge replica: deck, two stone towers with twin gothic arches, lit suspension cables */
function brooklyn(R, x0, y0, x1, y1) {
  var L = Math.hypot(x1 - x0, y1 - y0), rot = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(rot), s = Math.sin(rot), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  var P = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; };
  var Lst = R.facade('stone', { H: 18, crown: 0, lit: 'blank', color: '#ffd9a8' }), Ld = R.L.trim(.12, '#cbbfa8'), Lc = R.L.light('#fff4dc', 1.25);
  var dh = 4.5, wd = 7, towerH = 19, tu = L * .27;
  R.box(cx, cy, dh - .8, L, wd, .8, rot, Ld, R.L.deck('#7a7266', .01));
  [-1, 1].forEach(function (sg) {
    var t = P(sg * tu, 0);
    [-1, 1].forEach(function (sv) { var q = P(sg * tu, sv * (wd / 2 + .3)); R.box(q[0], q[1], 0, 3.2, 2.2, towerH, rot, Lst, R.L.trim(.25, '#ffd9a8')); });
    var q0 = P(sg * tu, 0); R.box(q0[0], q0[1], 0, 3.2, 1.8, towerH, rot, Lst, R.L.trim(.25, '#ffd9a8'));
    R.box(t[0], t[1], towerH - 4, 3.4, wd + 5, 4, rot, Lst, R.L.trim(.25, '#ffd9a8'));
  });
  // main cables: catenary between tower tops and down to the ends, both sides
  [-1, 1].forEach(function (sv) {
    var v = sv * (wd / 2 + .3), segs = [];
    var ctrl = [[-L / 2, dh + .5], [-tu, towerH - .5], [0, dh + 2.5], [tu, towerH - .5], [L / 2, dh + .5]];
    for (var k = 0; k < ctrl.length - 1; k++) {
      var a = ctrl[k], b = ctrl[k + 1], sag = k === 1 || k === 2 ? 1 : 0;
      for (var j = 0; j < 6; j++) {
        var t0 = j / 6, t1 = (j + 1) / 6, h0 = a[1] + (b[1] - a[1]) * t0, h1 = a[1] + (b[1] - a[1]) * t1;
        var A = P(a[0] + (b[0] - a[0]) * t0, v), B = P(a[0] + (b[0] - a[0]) * t1, v);
        beam3(R, [A[0], A[1], h0], [B[0], B[1], h1], .22, .22, Lc);
        if (j % 2 === 0 && h0 > dh + .6) R.box(A[0], A[1], dh, .1, .1, h0 - dh, rot, R.L.light('#fff4dc', .6));
      }
    }
  });
  R.glow(cx, cy, .3, L / 2 + 6, 10, rot, '#ffe0b0', .12);
}
/* a tower of Excalibur's castle: r = the widest part, top = the tip. kind: cone (a bell-shaped cone on a flared head), gold (a slimmer cone
   behind a parapet), lantern (a low cone over an open arcade), crown (battlements, no roof), gate (a battlemented drum, a small cone inside) */
function castleTower(R, x, y, r, top, kind, Lc, Ls, Ld, Ltip, y0) {
  var g = y0 || 0, big = r > 3, seg = big ? 14 : 8, Lw = big ? R.facade('stone', { H: top, crown: 0, lit: 'blank', color: '#fff1e2' }) : Ls;
  function slits(n, r0, h0, r1, h1, w) { for (var i = 0; i < n; i++) { var a = (i + .5) / n * TAU, c = Math.cos(a), s = Math.sin(a), M = R.M;   // dark arches round a drum or a flared head
    M.quad(M.v(x + c * r0 + s * w, h0, y + s * r0 - c * w, c, 0, -s, 0, 0, Ld), M.v(x + c * r0 - s * w, h0, y + s * r0 + c * w, c, 0, -s, 1, 0, Ld), M.v(x + c * r1 - s * w, h1, y + s * r1 + c * w, c, 0, -s, 1, 1, Ld), M.v(x + c * r1 + s * w, h1, y + s * r1 - c * w, c, 0, -s, 0, 1, Ld), c, 0, -s); } }
  function battle(rr, h) { var n = Math.max(6, Math.round(rr * 1.9)); for (var i = 0; i < n; i++) { var a = i / n * TAU; R.box(x + Math.cos(a) * (rr - .35), y + Math.sin(a) * (rr - .35), h, .6, rr * TAU / n * .55, big ? 1.4 : .7, a, Ls, Ls); } }
  function bell(rr, h0, h1) { var h = h1 - h0; R.lathe(x, y, [[rr, h0], [rr * .76, h0 + h * .1], [rr * .5, h0 + h * .36], [rr * .27, h0 + h * .66], [.05, h1]], seg, Lc);
    if (Ltip) R.lathe(x, y, [[rr * .22, h0 + h * .78], [.06, h1 + .4]], 8, Ltip); if (big) R.lathe(x, y, [[.16, h1 - .4], [.16, h1 + 1.6]], 4, R.L.trim(.3, '#ffe6b0', '#b8923c')); }
  var yt, rs;
  if (kind === 'cone') { yt = top - Math.min(r * 2.4, top * .42); rs = r * .64;
    R.lathe(x, y, [[rs, g], [rs, yt - r * .85], [r * .95, yt - r * .22], [r * .95, yt - .02]], seg, Lw); slits(12, rs * 1.05 + .12, yt - r * .74, r * .88 + .12, yt - r * .34, r * .09);
    R.cap(K.circle(x, y, r * 1.02, seg), [], yt, Ls, true); bell(r * 1.04, yt, top);
  } else if (kind === 'gold') { yt = top - r * 2.7; rs = r * .74;
    R.lathe(x, y, [[rs, g], [rs, yt - r * 1.1], [r, yt - r * .75], [r, yt]], seg, Lw); R.cap(K.circle(x, y, r, seg), [], yt - .05, R.L.roof(.5)); battle(r, yt); slits(8, rs + .1, yt - r * 1.9, rs + .1, yt - r * 1.25, r * .13); bell(r * .74, yt, top);
  } else if (kind === 'lantern') { yt = top - r * .95; rs = r * .56; var ya = yt - r * .85, yb = ya - r * .75;
    R.lathe(x, y, [[rs, g], [rs, yb], [r * .92, ya - .5], [r * .92, ya]], seg, Lw); slits(12, rs * 1.08 + .12, yb + .5, r * .84 + .12, ya - .9, r * .09); R.cap(K.circle(x, y, r * .92, seg), [], ya, Ls);
    R.cyl(x, y, r * .5, ya, yt, 10, R.L.light('#ffcf94', .22)); for (var i = 0; i < 8; i++) { var a = i / 8 * TAU; R.cyl(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, r * .13, ya, yt, 6, Ls); }
    R.lathe(x, y, [[r * .92, yt - r * .22], [r * .92, yt]], seg, Ls); R.cap(K.circle(x, y, r, seg), [], yt, Ls, true); R.lathe(x, y, [[r, yt], [r * .6, yt + (top - yt) * .5], [.05, top]], seg, Lc);
  } else { yt = kind === 'crown' ? top - 1.4 : big ? top : top - r * 2.4; rs = r * .86;                       // crown and gate
    R.lathe(x, y, [[rs, g], [rs, yt - r * .75], [r, yt - r * .4], [r, yt]], seg, Lw); if (big) slits(10, rs + .1, yt - r * .95, r * .97 + .1, yt - r * .5, r * .12);
    R.cap(K.circle(x, y, r, seg), [], yt - .05, R.L.roof(.5)); battle(r, yt); if (Lc) { if (big) R.lathe(x, y, [[r * .55, yt], [.05, yt + 6.2]], 8, Lc); else R.lathe(x, y, [[r * .85, yt + .3], [.05, top]], 8, Lc); }
  }
}
/* a round-headed opening or its surround, flat on a wall */
function arch(R, x, y, ux, uy, nx, ny, w, y0, y1, out, L, seg) { var X = x + nx * out, Y = y + ny * out, r = w / 2, M = R.M, V = function (u, v) { return M.v(X + ux * u, v, Y + uy * u, nx, 0, -ny, 0, 0, L); }, ys = y1 - r; seg = seg || 8;
  M.quad(V(-r, y0), V(r, y0), V(r, ys), V(-r, ys), nx, 0, -ny); var c = V(0, ys), p = V(r, ys); for (var i = 1; i <= seg; i++) { var a = i / seg * PI, q = V(Math.cos(a) * r, ys + Math.sin(a) * r); M.tri(c, p, q, nx, 0, -ny); p = q; } }
/* a pointed dark window on a wall */
function gothic(R, x, y, ux, uy, nx, ny, w, y0, y1, L) { var o = .12, X = x + nx * o, Y = y + ny * o, h = w / 2, M = R.M, V = function (u, v) { return M.v(X + ux * u, v, Y + uy * u, nx, 0, -ny, 0, 0, L); };
  M.quad(V(-h, y0), V(h, y0), V(h, y1 - w), V(-h, y1 - w), nx, 0, -ny); M.tri(V(-h, y1 - w), V(h, y1 - w), V(0, y1), nx, 0, -ny); }
/* crenellation: merlons along a ring's top */
function merlons(R, ring, y, w, gap, h, L, open) {      // open: the ring is a line, not closed
  for (var i = 0; i < ring.length - (open ? 1 : 0); i++) {
    var a = ring[i], c = ring[(i + 1) % ring.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < w + 1) continue;
    var cnt = Math.floor((l - .6) / (w + gap)), st = (l - cnt * (w + gap) + gap) / 2, rot = Math.atan2(dy, dx), nx = dy / l, ny = -dx / l;
    for (var j = 0; j < cnt; j++) { var u = st + j * (w + gap) + w / 2; R.box(a[0] + dx / l * u - nx * .35, a[1] + dy / l * u - ny * .35, y, w, .7, h, rot, L, R.L.trim(.12, '#fff1e2')); }
  }
}
/* tower crane: mast, jib, counter-jib, counterweight, cab, hook line, red aviation lights */
function crane(R, x, y, h, jib, rot) {
  var Lm = R.L.trim(.22, '#f2c230'), Lr = R.L.light('#ff2418', 2.2), c = Math.cos(rot), s = Math.sin(rot);
  R.box(x, y, 0, 4, 4, 1, rot, R.L.trim(.03, '#777'));
  R.box(x, y, 1, 1.8, 1.8, h - 1, rot, Lm, Lm);
  R.box(x, y, h, 2.6, 2.4, 2.4, rot, R.L.trim(.1, '#ddd'), R.L.trim(.1, '#ddd'));                 // cab / slewing unit
  R.box(x + c * jib / 2, y + s * jib / 2, h + 2.4, jib, 1.2, 1.5, rot, Lm, Lm);                   // jib
  R.box(x - c * 10, y - s * 10, h + 2.4, 20, 1.6, 1.2, rot, Lm, Lm);                              // counter-jib
  R.box(x - c * 18, y - s * 18, h + 1.4, 4, 2.4, 2.4, rot, R.L.trim(.04, '#888'));                // counterweight
  R.box(x, y, h + 2.4, 1.2, 1.2, 7, rot, Lm, Lm);                                                 // apex
  var hk = jib * .6; R.box(x + c * hk, y + s * hk, h * .45, .12, .12, h * .55 + 2.4, rot, R.L.trim(.1, '#bbb'));
  R.box(x, y, h + 9.4, 1, 1, 1, 0, Lr, Lr);
  R.box(x + c * (jib - .6), y + s * (jib - .6), h + 3.9, .9, .9, .9, 0, Lr, Lr);
  R.box(x - c * 19.5, y - s * 19.5, h + 3.8, .9, .9, .9, 0, Lr, Lr);
  R.glow(x, y, h + 10.6, 7, 7, 0, '#ff2418', .5); R.glow(x + c * (jib - .6), y + s * (jib - .6), h + 5, 6, 6, 0, '#ff2418', .4);
}
/* a rounded solid (an ellipsoid) with its middle at (x, y, h): half sizes ru along the heading, rv across, rh up; pitch tips its nose up */
function blob(R, x, y, h, ru, rv, rh, rot, pitch, L, seg, rings) {
  seg = seg || 10; rings = rings || 6; var M = R.M, c = Math.cos(rot), s = Math.sin(rot), cp = Math.cos(pitch || 0), sp = Math.sin(pitch || 0), id = [];
  function dir(a, b, z) { var u = a * cp - z * sp, w = a * sp + z * cp; return [u * c - b * s, u * s + b * c, w]; }
  for (var i = 0; i <= rings; i++) { var t = i / rings * PI, row = []; for (var j = 0; j <= seg; j++) { var q = j / seg * TAU, A = Math.sin(t) * Math.cos(q), B = Math.sin(t) * Math.sin(q), Z = -Math.cos(t);
    var P = dir(A * ru, B * rv, Z * rh), N = dir(A / ru, B / rv, Z / rh), n = Math.hypot(N[0], N[1], N[2]) || 1; row.push([M.v(x + P[0], h + P[2], y + P[1], N[0] / n, N[2] / n, -N[1] / n, 0, 0, L), N[0] / n, N[2] / n, -N[1] / n]); } id.push(row); }
  for (i = 0; i < rings; i++) for (j = 0; j < seg; j++) { var a = id[i][j], b = id[i][j + 1], d = id[i + 1][j + 1], e = id[i + 1][j], nx = a[1] + b[1] + d[1] + e[1], ny = a[2] + b[2] + d[2] + e[2], nz = a[3] + b[3] + d[3] + e[3];
    if (i) M.tri(a[0], b[0], d[0], nx, ny, nz); if (i < rings - 1) M.tri(a[0], d[0], e[0], nx, ny, nz); }
}
/* the seated bronze lion (photo 2022-06-01) on a top surface at y0, height H, facing direction rot: haunches, sloping back, deep chest, a
   full dark mane round a lighter face, straight forelegs, paws */
function lion(R, x, y, y0, H, rot) {
  var k = H / 13.5, c = Math.cos(rot), s = Math.sin(rot), Lb = R.L.trim(.3, '#ffe4b8', '#94784a'), Ld = R.L.trim(.26, '#ffdcb0', '#6e5230'), Le = R.L.trim(.02, '#fff', '#2a1c10');
  function B(u, v, h, ru, rv, rh, pitch, L, n, m) { blob(R, x + (u * c - v * s) * k, y + (u * s + v * c) * k, y0 + h * k, ru * k, rv * k, rh * k, rot, pitch || 0, L || Lb, n, m); }
  B(-2.7, 0, 2.7, 2.7, 2.5, 2.7); B(-.7, 0, 5, 4, 2, 2.3, .85); B(1.2, 0, 6.2, 1.9, 1.9, 3);
  B(1.5, 0, 9.5, 2.3, 2.6, 3, .1, Ld, 12, 7); B(1.7, 0, 7.4, 1.9, 1.9, 2.2, 0, Ld);
  B(3, 0, 10.4, 1.6, 1.4, 1.7, 0, Lb); B(4.3, 0, 9.8, 1, .85, .75, 0, Lb, 8, 5); B(5.1, 0, 10.1, .3, .4, .25, 0, Le, 6, 4);
  [-1, 1].forEach(function (g) {
    B(-1.5, g * 2, 2.1, 2.3, 1, 2, .15); B(.7, g * 2.3, .75, 1.7, .75, .65, 0, Lb, 8, 5);
    R.lathe(x + (2.4 * c - g * 1.25 * s) * k, y + (2.4 * s + g * 1.25 * c) * k, [[.8 * k, y0], [.68 * k, y0 + 3.6 * k], [.95 * k, y0 + 6.6 * k]], 8, Lb);
    B(3.1, g * 1.25, .65, 1.35, .85, .65, 0, Lb, 8, 5); B(2, g * 1.35, 12.2, .4, .5, .6, 0, Lb, 6, 4); B(4.1, g * .62, 10.95, .22, .22, .2, 0, Le, 5, 4);
  });
}
/* a flat shape seen from both sides: points [x, y, height] */
function leaf(R, pts, L) {
  var a = pts[0], b = pts[1], d = pts[2], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1, M = R.M;
  [1, -1].forEach(function (g) { var X = g * nx / l, Y = g * ny / l, Z = g * nz / l, id = pts.map(function (p) { return M.v(p[0] + X * .06, p[2] + Z * .06, p[1] + Y * .06, X, Z, -Y, 0, 0, L); }); for (var i = 1; i < id.length - 1; i++) M.tri(id[0], id[i], id[i + 1], X, Z, -Y); });
}
})();
