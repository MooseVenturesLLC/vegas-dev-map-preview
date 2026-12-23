/*
 * resorts-north.js - the north half of the Strip and east of it, built with ResortKit (js/resortkit.js).
 *   Venetian, Palazzo, Venetian Expo, the Hard Rock construction site (former Mirage), Treasure Island,
 *   Fashion Show, Trump, Wynn, Encore, Resorts World, Circus Circus, Fontainebleau, SAHARA, the STRAT
 *   (hotel and podium only: the tower is a hero), the Convention Center and Westgate.
 * Pattern as in js/resorts-centre.js: R = ResortKit.begin(ctx), R.at() guarded, dress, R.autoAll(), R.finish().
 * Local helpers at the bottom (water ownership, Boulevard placement, tents, domes, mounds, cranes, frames,
 * skylight strips, plant rows, LED faces); none of them edit the kit.
 */
(function () {
'use strict';
var K = window.ResortKit; if (!K) return;
var SR = window.StripResorts = window.StripResorts || { builders: {} };
SR.builders = SR.builders || {};
var C = K.C, PI = Math.PI, TAU = PI * 2;

/* ========================================================================================== */
/*  THE VENETIAN: gold Y tower and the Venezia U, tiled roof edges, the Doge's Palace, Rialto  */
/*  Bridge over the canal, gondolas, the podium pool deck with formal gardens, the theatre.    */
/*  The Campanile is a hero: its footprint stays clear.                                        */
/* ========================================================================================== */
SR.builders['venetian'] = function (ctx) {
  var col = ctx.place.color || '#f0b34a';
  var R = K.begin(ctx, { color: col });
  var cam = (ctx.special && ctx.special['venetian-campanile']) || { x: 104.5, y: 722.6 };
  var tileRoof = { type: 'slope', h: 4.5, inset: 3.2, color: C.redTile, pattern: 2, uplight: .4, ridgeK: .05 };
  var water = waterOf(ctx.data, 'venetian');

  var casino = pick(R, 300, 880, isKind('casino'));
  var podY = casino ? casino.t : 10;
  var roofPools = water.filter(function (w) { return casino && K.inRing(w.c, casino.o); });

  // main tower and the Venezia U (the resort's own aerial): bronze window strips between pale piers from the podium up, a
  // cornice, an arcade of tall arched windows, a plain frieze and a flat roof behind a lit cornice. No tiled roof on either.
  var tower = pick(R, 322, 724, isKind('hotel'));
  if (tower && tower.kind === 'hotel') {
    stripTower(R, tower, { fb: podY, arcade: 15, frieze: 4.5, pitch: 7.4, w: 3.5 });
    R.floods(tower.o, podY + .05, { off: 1.4 });
    R.wallSign(K.offset(tower.o, -1.2), tower.t + .2, [-1, 0], { h: 5, name: 'The Venetian' });
  }
  var vz = pick(R, 215, 600, isKind('hotel'));
  if (vz && vz.kind === 'hotel') {
    stripTower(R, vz, { fb: podY, arcade: 11, frieze: 3.5, pitch: 7.4, w: 3.5 });
    R.floods(vz.o, podY + .05, { off: 1.3 });
  }
  // the condominium tower halted in 2008 between the Venetian and the Palazzo: a finished stone podium with tall windows and,
  // above it, the steel in its printed wrap (arched windows on beige); two red cranes still stand on it (December 2026)
  if (casino) wrappedTower(R, col);

  // the podium; its roof carries the pool deck (north of the tower) and the theatre
  var deckRing = [[203, 772], [330, 772], [330, 862], [203, 862]];
  var theatre = K.rect(363, 606, 38, 62, 0);
  if (casino) {
    var clear = [[322, 724, 95], [270, 615, 80], [266, 817, 70], [363, 606, 40], [212, 890, 52]].concat(poolClear(roofPools));
    R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, clear: clear });
    if (deckRing.every(function (p) { return K.inRing(p, casino.o); })) {
      var dy = podY + .08;
      R.deck(deckRing, [], dy, .012);
      // formal gardens: lawn parterres and clipped hedges on the deck axis
      [[218, 790], [218, 846], [316, 846]].forEach(function (p) { R.lawn(K.rect(p[0], p[1], 18, 12, 0), [], dy + .1); });
      R.hedge([[205, 818], [237, 818]], dy, .9, 1); R.hedge([[290, 862], [290, 830], [328, 830]], dy, .9, 1);
      R.cabanas(208, 866 - 4, 0, 6, dy, { spacing: 5.4 });
    }
    // the Venetian theatre as a low hall on the podium's south-east
    if (theatre.every(function (p) { return K.inRing(p, casino.o); })) {
      R.walls(theatre, podY, podY + 12, R.facade('podium', { H: 12, color: col }), podY);
      R.band(theatre, K.offset(theatre, .5), podY + 12, podY + 12, R.L.trim(.12, col));
      R.cap(K.offset(theatre, .5), [], podY + 12, R.L.roof(.4));
      R.plant(K.offset(theatre, .5), [], podY + 12, { density: .6, skylights: 0, blocks: 0 });
    }
  }
  drawWater(R, water, function (w) {
    if (casino && K.inRing(w.c, casino.o)) return { y: podY + .08, deck: K.inRing(w.c, deckRing) ? 0 : 3, loungers: w.A > 80 };
    if (w.A > 1500) return { y: .05, color: '#38cfc4', k: .72, coping: 1, halo: .07 };    // the canal along the Boulevard
    return { y: .05, color: '#38cfc4', k: .7, coping: .8, deck: 0 };
  });

  // gondolas on the canal
  var canal = water.filter(function (w) { return w.A > 1500; })[0];
  if (canal) [[150, 780, PI / 2], [150, 826, PI / 2], [172, 845, 0], [190, 846, 0]].forEach(function (g) {
    if (!K.inRing([g[0], g[1]], canal.ring)) return; gondola(R, g[0], g[1], g[2]);
  });

  // Rialto Bridge: from the Boulevard sidewalk over the canal into the casino
  rialto(R, 150, 800, 0, 48, 15, 6.5);

  // Doge's Palace: arcaded block on the Boulevard south of the Campanile, lead-grey hip roof
  var doge = R.at(108, 696);
  if (doge && doge.t < 20) {
    R.mass(doge, { facade: 'stone', top: 15, crown: 2.5, cornice: { h: .9, out: .5 }, parapet: 0, lit: .5, color: '#ffc98a',
      roof: { type: 'slope', h: 4.2, inset: Math.min(9, K.obb(doge.o).d * .42), color: '#8b8e96', pattern: 0, uplight: .3, ridge: false }, plant: 0, clear: [[cam.x, cam.y, 16]] });
    R.floods(doge.o, 0, { off: 1.6, k: 1.8 });
  }
  var small = R.at(125, 719); if (small && small.area < 300) R.mass(small, { facade: 'stone', top: 7, crown: 0, parapet: .4, lit: .5, plant: 0, roof: { type: 'slope', h: 2, inset: 3, color: C.redTile, pattern: 2, ridge: false } });

  var py = blvdSpot(ctx.data, [128, 872], 7);
  if (py && Math.hypot(py[0] - cam.x, py[1] - cam.y) > 18) pylon(R, py[0], py[1], py[2], { h: 26, w: 10, name: 'The Venetian', color: col });

  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  THE PALAZZO: the taller sister, three wings, crowned tiled top, entry rotunda, pool deck.  */
/* ========================================================================================== */
SR.builders['palazzo'] = function (ctx) {
  var col = ctx.place.color || '#ebb24e';
  var R = K.begin(ctx, { color: col });
  var water = waterOf(ctx.data, 'palazzo');
  var casino = pick(R, 320, 1060, isKind('casino')), podY = casino ? casino.t : 10;
  var tower = pick(R, 418, 1000, isKind('hotel'));
  if (tower && tower.kind === 'hotel') {
    // the resort's own aerial: pale piers with dark window strips, two cornice lines low on the shaft, a tall crown storey under
    // a deep lit cornice, a flat roof with a flared penthouse where the wings meet, a blank stone end wall on the north wing
    var pt = tower.t;
    stripTower(R, tower, { fb: podY, arcade: 0, frieze: 7, pitch: 7.6, w: 3.7, bands: [62, 82, pt - 26] });
    R.floods(tower.o, podY + .05, { off: 1.4 });
    R.roofClear = [[424, 1003, 17]];                                       // keep the roof name off the penthouse
    var hub = K.circle(424, 1003, 12, 8), hubOut = K.circle(424, 1003, 15.5, 8);
    R.walls(hub, pt, pt + 6, R.facade('stone', { H: 6, crown: 3, lit: 'blank', color: col }), pt);
    R.band(hub, hubOut, pt + 6, pt + 7.4, R.L.trim(.42, '#ffd9a0')); R.walls(hubOut, pt + 7.4, pt + 8.2, R.L.trim(.4, '#ffd9a0'), pt + 7.4); R.cap(hubOut, [], pt + 8.2, R.L.trim(.01, '#ffe2b8', '#8f8069'));
    var Ln = R.facade('stone', { H: pt * .86, crown: 0, lit: 'blank', fb: podY, wash: 1.6 });
    R.box(436, 1081.6, podY, 23, 5.4, pt * .86 - podY, 0, Ln, R.L.roof(.4));
    ledge(R, K.rect(436, 1081.6, 23, 5.4, 0), pt * .86 - 1.2, 1.2, .8, R.L.trim(.3, '#ffe2b8', R.mat.stone));
    ledge(R, K.rect(436, 1081.6, 23, 5.4, 0), 62, 1.2, .7, R.L.trim(.26, '#ffe2b8', R.mat.stone));
    signDown(R, 436, 1081.6 + 2.7, pt * .8, 9, PI, 'PALAZZO');
    R.wallSign(K.offset(tower.o, -1.2), pt + .2, [-.6, -.8], { h: 5.2, name: 'The Palazzo' });
  }
  var roofPools = water.filter(function (w) { return casino && K.inRing(w.c, casino.o); });
  var rot = [283, 1032];
  if (casino) {
    R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, clear: [[418, 1000, 95], [366, 1030, 62], [330, 1090, 34], rot.concat([24])].concat(poolClear(roofPools)) });
    // domed entry rotunda at the Boulevard corner of the podium
    // the resort's own aerial: a dark-domed pavilion on the Boulevard side, a small green dome at the corner of the two streets,
    // stone cornices round the shop front, stepped grey shop roofs behind it, and dense gardens round the pools up to the tower
    if (K.inRing(rot, casino.o)) R.cupola(rot[0], rot[1], 11, podY, { drum: 5, dome: 6, color: '#ffd59a', tile: '#3c4a40' });
    if (K.inRing([308, 1108], casino.o)) R.cupola(308, 1108, 5.4, podY - 1, { drum: 4.6, dome: 4.6, color: '#ffd59a', tile: '#4f9a84' });
    var Lcn = R.L.trim(.22, '#ffe2b8', R.mat.podium);
    casino.o.forEach(function (a, i) { var c = casino.o[(i + 1) % casino.o.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]), m = mixPt(a, c, .5), nx = (c[1] - a[1]) / l, ny = -(c[0] - a[0]) / l, ro = Math.atan2(c[1] - a[1], c[0] - a[0]); if (m[1] < 950 && m[0] > 256 && ny < .3) return;   // not where it joins the Venetian
      R.box(m[0] + nx * .4, m[1] + ny * .4, podY - .2, l + .8, .8, 1.2, ro, Lcn, Lcn); R.box(m[0] + nx * .2, m[1] + ny * .2, 6.1, l + .4, .4, .5, ro, Lcn, Lcn); });
    [[329, 1096, 26, 13, -.5], [357, 1106, 24, 12, -.5], [300, 1024, 16, 14, 1.08], [317, 1062, 15, 24, .08], [305, 1090, 13, 11, 1.08]].forEach(function (q) { var g = K.rect(q[0], q[1], q[2], q[3], q[4]); if (!g.every(function (p) { return K.inRing(p, casino.o); })) return;
      R.box(q[0], q[1], podY, q[2], q[3], 3.4, q[4], R.L.trim(.09, '#ffe2b8', R.mat.podium), R.L.roof(.38)); });
    var bed = [[330, 984], [326, 962], [346, 962], [398, 990], [412, 1022], [414, 1074], [398, 1096], [374, 1096], [352, 1084], [334, 1056], [324, 1030], [320, 1004]];
    if (bed.every(function (p) { return K.inRing(p, casino.o); })) {
      R.lawn(bed, [], podY + .06); var Ltr = [R.L.lawn('#33512c'), R.L.lawn('#41603a'), R.L.lawn('#2b4627')], keep = roofPools.map(function (w) { var b = K.obb(w.ring); return K.rect(b.cx, b.cy, b.w + 15, b.d + 15, b.rot); });
      for (var gx = 322, tn = 0; gx < 416; gx += 6.6) for (var gy = 962; gy < 1098; gy += 6.6) { var tx = gx + R.rand() * 4.6, ty = gy + R.rand() * 4.6, sz = 1.7 + R.rand() * 1.5; if (R.rand() < .22 || !K.inRing([tx, ty], bed) || keep.some(function (k) { return K.inRing([tx, ty], k); })) continue; roofTree(R, tx, ty, podY, sz, Ltr[tn++ % 3]); }
    }
  }
  drawWater(R, water, function (w) {
    if (casino && K.inRing(w.c, casino.o)) return { y: podY + .08, deck: 6, loungers: w.A > 80 };
    return { y: .05, deck: 0, color: '#5ad8ff', k: .8 };
  });
  if (casino) [[352, 1050, -PI / 4, 5], [300, 960, PI / 3, 4]].forEach(function (c) { if (K.inRing([c[0], c[1]], casino.o)) R.cabanas(c[0], c[1], c[2], c[3], podY + .08); });

  var py = blvdSpot(ctx.data, [230, 1015], 7);
  if (py) pylon(R, py[0], py[1], py[2], { h: 26, w: 10, name: 'The Palazzo', color: col });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  VENETIAN EXPO: the big convention hall behind; plain pale roof, skylight strips, plant.    */
/* ========================================================================================== */
SR.builders['venetian-expo'] = function (ctx) {
  var col = ctx.place.color || '#a8b4c4';
  var R = K.begin(ctx, { color: col });
  var hall = pick(R, 571, 786, isKind('convention'));
  if (hall && hall.area > 20000) {
    var info = R.mass(hall, { facade: 'podium', roof: 'none', parapet: 1, color: col });
    var top = hall.t, rr = K.offset(hall.o, .45), bb = K.obb(hall.o);
    R.cap(rr, [], top, R.L.deck('#737b86', 0));
    var strips = skyStrips(R, rr, [], top, bb.rot, 46, 5, R.L.glassRoof('#e6eeff', .1), 0);
    plantRows(R, rr, [], top, bb.rot, 46, 23, 15, strips);
  }
  var pk = R.at(609, 729); if (pk && pk.kind === 'parking') R.parking(pk);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  HARD ROCK SITE (former Mirage): the old Y tower dark, the casino shell, drained pools, and  */
/*  a new tower rising in front: concrete frame, cores, tower cranes, floodlight masts, hoarding. */
/* ========================================================================================== */
SR.builders['hard-rock-site'] = function (ctx) {
  var R = K.begin(ctx, { color: '#9fb0c8' });
  var work = '#fff1dc';
  var old = pick(R, -234, 702, function (f) { return f.t > 60; });
  if (old) {
    R.mass(old, { facade: 'glass', color: '#5e5a50', lit: .02, crown: 0, parapet: 1.2, plant: .4 });
    // a few work lights on the roof and at wing ends
    [[-350, 696], [-176, 612], [-172, 772], [-240, 696]].forEach(function (p) { R.box(p[0], p[1], old.t + 1.2, .6, .6, .6, 0, R.L.light(work, 1.8), R.L.light(work, 1.8)); });
    R.glow(-240, 696, old.t + 1.4, 16, 16, 0, work, .1);
  }
  var shell = pick(R, -450, 820, isKind('casino'));
  if (shell) R.mass(shell, { facade: 'plain', color: '#7d8798', plant: .5, skylights: 0, clear: [[-234, 702, 80], [-140, 697, 26]] });
  var dome = pick(R, -142, 697, function (f) { return f.roof === 'dome'; });
  if (dome && dome.roof === 'dome') {
    R.use(dome); var dr = Math.sqrt(dome.area / PI);
    R.walls(dome.o, 0, 5, R.facade('plain', { H: 5, color: '#7d8798' }), 0);
    R.dome(dome.c[0], dome.c[1], dr * .95, 5, dr * .55, R.L.glassRoof('#8090a8', .03), 20, 6);
  }
  var front = pick(R, -44, 682, function (f) { return f.t < 12 && f.area < 4000; }); if (front) R.mass(front, { facade: 'plain', color: '#7d8798', plant: .3 });
  // drained pools: pale empty basins
  waterOf(ctx.data, 'hard-rock-site').forEach(function (w) { R.cap(w.ring, [], .07, R.L.deck('#59606a', 0)); });

  // the new tower under construction, on the old volcano lagoon facing the Boulevard
  var ang = blvdAngle(ctx.data, -20, 750), c = Math.cos(ang), s = Math.sin(ang);
  var sx = -20, sy = 750, site = K.rect(sx, sy, 96, 52, ang);
  R.cap(site, [], .05, R.L.deck('#4a4038', 0));                          // graded site
  hoarding(R, K.rect(sx, sy, 104, 60, ang), 2.6, '#c6d1e2');
  frame(R, sx - c * 6, sy - s * 6, 62, 24, ang, 15, 3.6, 12);             // partial frame, 15 floors
  R.box(sx + c * 9, sy + s * 9, 0, 10, 9, 15 * 3.6 + 9, ang, R.L.trim(.05, '#a7a7a4'), R.L.roof(.7));   // the cores run ahead
  R.box(sx - c * 22, sy - s * 22, 0, 9, 8, 15 * 3.6 + 5, ang, R.L.trim(.05, '#a7a7a4'), R.L.roof(.7));
  crane(R, sx + c * 30 - s * 18, sy + s * 30 + c * 18, 92, 58, ang + PI * .82);
  crane(R, sx - c * 34 + s * 16, sy - s * 34 - c * 16, 80, 52, ang - PI * .2);
  [[-46, -27], [46, -27], [-46, 27], [46, 27]].forEach(function (q) {
    var x = sx + c * q[0] - s * q[1], y = sy + s * q[0] + c * q[1];
    floodMast(R, x, y, 22, sx, sy);
  });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  TREASURE ISLAND: terracotta Y tower lit red-orange, the cove with two ships on the         */
/*  Boulevard, the pirate village, the pool behind.                                            */
/* ========================================================================================== */
SR.builders['treasure-island'] = function (ctx) {
  var col = ctx.place.color || '#ff6a2b';
  var R = K.begin(ctx, { color: col });
  var water = waterOf(ctx.data, 'treasure-island');
  var casino = pick(R, 100, 1120, isKind('casino')), podY = casino ? casino.t : 10;
  var tower = pick(R, 59, 1076, isKind('hotel'));
  if (tower && tower.kind === 'hotel') {
    // the tower as it stands (the authority's 2025 picture): columns of windows in pale surrounds between narrow red-brown strips,
    // solid red-brown wing ends, a pale ledge four floors down, arched windows above it, a red-brown band and a pale cornice
    var tt = tower.t, ends = 12, Lred = R.facade('stone', { H: tt, crown: 0, lit: 'blank', fb: podY, albedo: '#a0492c', light: '#ffc79a', wash: .9 }), Lpale = R.L.trim(.2, '#ffdcc0', '#e2d3bf');
    R.mass(tower, { facade: 'stone', crown: 0, cornice: { h: 1.2, out: .9, k: .3 }, parapet: .9, lit: .34, albedo: '#dccdb8', light: '#ffd9b4', plant: .6 });
    piers(R, tower.o, podY - .5, tt - 14.5, { pitch: 7.2, w: 2.7, out: .4, L: Lred, solid: ends, solidTop: tt - 3.5 });
    piers(R, tower.o, tt - 13.4, tt - 3.5, { pitch: 7.2, w: 2.7, out: .4, L: Lred, solid: .01, arch: true });
    ledge(R, tower.o, tt - 14.5, 1.1, .8, Lpale); R.walls(K.offset(tower.o, -.45), tt - 3.5, tt, Lred, 0);
    signAt(R, 92 + .75 * .5, 1046.5, tt - 9.6, 6.2, 44, Math.atan2(43, -38), 'Treasure', '#ffd98a', 1.6, 1); signAt(R, 93, 1105, tt - 9.6, 6.2, 34, Math.atan2(38, 42), 'Island', '#ffd98a', 1.6, 1);
    R.floods(tower.o, podY + .05, { off: 1.3, color: '#ffd2b0' });
  }
  if (casino) R.mass(casino, { facade: 'podium', color: '#ff8a50', plant: .9, skylights: 3, clear: [[59, 1076, 70], [190, 1070, 40]] });

  // the cove: dark lagoon water, the two ships moored in it (their OSM footprints), the village around
  drawWater(R, water, function (w) {
    if (w.A > 1500) return { y: .05, color: '#2aa6b4', k: .5, coping: 1.2, halo: .06 };
    return { y: .05, deck: 5, loungers: w.A > 80 };
  });
  [[167, 1039], [198, 1083]].forEach(function (p) {
    var f = pick(R, p[0], p[1], function (q) { return q.area < 400 && q.kind !== 'casino'; }); if (!f) return; R.use(f);
    var bb = K.obb(f.o); ship(R, bb.cx, bb.cy, bb.rot, Math.max(22, bb.w), Math.max(6, bb.d * .8));
  });
  [[186, 1095], [170, 1093], [211, 1111]].forEach(function (p) {
    var f = pick(R, p[0], p[1], function (q) { return q.t <= 12 && q.kind !== 'casino' && q.kind !== 'parking'; }); if (!f) return; var fb = K.obb(f.o), ins = Math.min(fb.d * .35, 5);
    R.mass(f, { facade: 'stone', albedo: p[0] > 200 ? '#a8322a' : '#d2bfa6', top: 7, crown: 0, parapet: 0, lit: .5, roof: { type: 'slope', h: 2.4, inset: ins, color: '#6d5a4e', pattern: 0, uplight: .12, ridge: false }, plant: 0 });   // red-painted front, brown roofs (the authority's 2025 picture)
  });
  R.glow(190, 1066, .4, 40, 26, 1, '#ff9a50', .12);

  [[21, 900], [-348, 1043], [-113, 1090]].forEach(function (p) { var f = R.at(p[0], p[1]); if (f && f.kind === 'parking' && !R.used[f.i]) R.parking(f); });
  var py = blvdSpot(ctx.data, [150, 1000], 7);
  if (py) pylon(R, py[0], py[1], py[2], { h: 26, w: 10, name: 'Treasure Island', color: col });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  FASHION SHOW: the Cloud (a white oval canopy raised over the Boulevard plaza, lit from     */
/*  within, LED screens beneath), big clean retail roofs with skylights, parking decks.        */
/* ========================================================================================== */
SR.builders['fashion-show'] = function (ctx) {
  var col = ctx.place.color || '#b5c0cc';
  var R = K.begin(ctx, { color: col });
  var mall = pick(R, 100, 1400, function (f) { return f.area > 30000; });
  var cloudFp = pick(R, 325, 1330, function (f) { return f.roof === 'dome' && f.b > 3; });
  if (mall && mall.area > 30000) {
    R.mass(mall, { facade: 'podium', roof: 'none', parapet: .9, color: '#dfe7f0' });
    var rr = K.offset(mall.o, .45);
    R.cap(rr, [], mall.t, R.L.roof(.005, 0));   // white single-ply membrane, lit only by the sky glow
    var strips = skyStrips(R, rr, [], mall.t, 0, 52, 7, R.L.glassRoof('#ffcf98', .055), 8);
    plantRows(R, rr, [], mall.t, 0, 52, 26, 17, strips, cloudFp ? [[325, 1330, 75]] : []);
  }
  var front = pick(R, 322, 1350, function (f) { return f.kind === 'retail' && f.area < 20000; });
  if (front) {
    R.mass(front, { facade: 'podium', roof: 'none', parapet: .9, color: '#dfe7f0' });
    R.cap(K.offset(front.o, .45), [], front.t, R.L.roof(.4, 0));
  }
  if (cloudFp) { R.use(cloudFp); cloud(R, cloudFp, 26, 3.2); }
  [[-154, 1515], [-211, 1313]].forEach(function (p) { var f = R.at(p[0], p[1]); if (f && f.kind === 'parking' && !R.used[f.i]) R.parking(f); });
  var py = blvdSpot(ctx.data, [300, 1240], 6);
  if (py) pylon(R, py[0], py[1], py[2], { h: 22, w: 9, name: 'Fashion Show', color: '#dfe7f0' });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  TRUMP: one tall slab entirely in gold glass with a stepped crown; low podium with a pool.   */
/* ========================================================================================== */
SR.builders['trump'] = function (ctx) {
  var col = ctx.place.color || '#f4c34c';
  var R = K.begin(ctx, { color: col });
  var water = waterOf(ctx.data, 'trump');
  var tower = pick(R, -13, 1619, isKind('hotel'));
  var pod = pick(R, -28, 1585, function (f) { return f.kind !== 'hotel' && f.kind !== 'parking' && f.area > 3000; });
  var podTop = 9;
  if (tower && tower.kind === 'hotel') {
    // gold glass from podium to crown, its corners notched, under one pale metal crown band that carries the name in gold letters
    // (the curtain wall maker's picture and the convention authority's 2017 picture)
    var t0 = tower.t - 13;
    R.mass(tower, { facade: 'glass', top: t0, crown: 0, parapet: 0, lit: .04, coat: 1, albedo: '#e2a23a', light: '#ffc860', roof: 'none' });
    // the mirror-gold skin shows no rooms by day: clear yellow gold low down, paler and rosier toward the top, dark in the notches
    goldSkin(R, K.offset(tower.o, -.12), 9, t0);
    floorBands(R, tower.o, 12.2, t0 - 1, 3.1, .34, R.L.trim(.17, '#ffc878', '#c89a58'));
    var cr = K.offset(tower.o, -.45), Lm = R.L.trim(.1, '#e6ecf8', '#cfd0cf');
    R.walls(cr, t0, tower.t, Lm, t0); R.walls(K.offset(tower.o, .4).slice().reverse(), t0 + 8, tower.t, R.L.trim(.02, '#e6ecf8', '#8d8e90'), t0 + 8); R.band(cr, K.offset(tower.o, .4), tower.t, tower.t, Lm);
    R.cap(K.offset(tower.o, .4), [], t0 + 8, R.L.roof(.4)); R.plant(K.offset(tower.o, .4), [], t0 + 8, { density: .6, skylights: 0, blocks: 0 });
    [1, -1].forEach(function (sg) { signAt(R, -13.5, sg > 0 ? 1600.6 : 1637.4, t0 + 3.2, 6.6, 34, sg > 0 ? 0 : PI, 'Trump', '#ffc94a', 1.5, .7); });
  }
  if (pod) {
    R.mass(pod, { facade: 'podium', top: podTop, color: col, plant: .5, clear: [[-13, 1619, 50]].concat(poolClear(water)) });
  }
  drawWater(R, water, function (w) {
    if (pod && K.inRing(w.c, pod.o)) return { y: podTop + .08, deck: 7, loungers: true };
    return { y: .05, deck: 0 };
  });
  if (pod) R.cabanas(-44, 1578, 0, 4, podTop + .08);
  var pk = R.at(-110, 1618); if (pk && pk.kind === 'parking') R.parking(pk);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  WYNN: curved bronze-glass tower with cream floor bands and a lit top band; the Lake of     */
/*  Dreams behind its pine mountain on the Boulevard; pool gardens. (The golf course is not    */
/*  this file's: only its pond inside the property is drawn, dark.)                            */
/* ========================================================================================== */
SR.builders['wynn'] = function (ctx) {
  var col = ctx.place.color || '#e9a83e';
  var R = K.begin(ctx, { color: col });
  var water = waterOf(ctx.data, 'wynn');
  var tower = pick(R, 640, 1250, isKind('hotel'));
  if (tower && tower.kind === 'hotel') curvedBronze(R, tower, 'Wynn');
  var pod = pick(R, 560, 1250, isKind('retail'));
  if (pod) R.mass(pod, { facade: 'podium', plant: .9, skylights: 3, clear: [[630, 1290, 60]] });
  var fount = pick(R, 474, 1214, function (f) { return f.area < 800; }); if (fount) R.use(fount);       // the fountain court: water drawn below
  // pool gardens east of the tower; the Lake of Dreams and its ponds; the golf pond dark
  drawWater(R, water, function (w) {
    if (/Lake of Dreams/i.test(w.name) || (w.c[0] < 520 && w.c[1] > 1180 && w.c[1] < 1360)) return { y: .05, color: '#4d86d8', k: .55, coping: .6, halo: .05 };
    if (w.c[0] > 840) return { y: .04, color: '#1f3a58', k: .22, coping: 0, halo: 0 };
    if (w.c[0] < 520) return { y: .05, color: '#5ab8e8', k: .7, coping: .7 };
    return { y: .05, deck: 5, loungers: w.A > 80 };
  });
  if (tower) R.cabanas(668, 1140, PI / 2 + .25, 5, .06);
  // the mountain: a dark landscaped mound between the Boulevard and the lake, a lit waterfall into the lake
  mound(R, 421, 1300, 54, 21, 62 * PI / 180, 21, R.L.lawn('#2c4628'));
  R.facePoly([[[436, 1302], 15], [[442, 1290], 15], [[456, 1287], .4], [[452, 1300], .4]], R.L.light('#dff2ff', 1.05));
  R.glow(458, 1292, .5, 14, 10, 0, '#cfeaff', .12);

  var pk = R.at(577, 1446); if (pk && pk.kind === 'parking') R.parking(pk);
  [[725, 1116], [681, 1386]].forEach(function (p) { var f = pick(R, p[0], p[1], function (q) { return q.kind === 'other' && q.area > 3000; }); if (f) R.mass(f, { facade: 'podium', plant: .8, skylights: 2 }); });
  var py = blvdSpot(ctx.data, [388, 1180], 7);
  if (py) pylon(R, py[0], py[1], py[2], { h: 26, w: 10, name: 'Wynn', color: col });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  ENCORE: the matching curved bronze tower to the north, the beach-club pools in an open     */
/*  court, the Encore pool, the theatre.                                                        */
/* ========================================================================================== */
SR.builders['encore'] = function (ctx) {
  var col = ctx.place.color || '#e4a541';
  var R = K.begin(ctx, { color: col });
  var water = waterOf(ctx.data, 'encore');
  var tower = pick(R, 700, 1602, isKind('hotel'));
  if (tower && tower.kind === 'hotel') curvedBronze(R, tower, 'Encore');
  var casino = pick(R, 690, 1430, isKind('casino'));
  var courts = [];
  if (casino) {
    // open courts for the two pool groups (beach club east, Encore pool west); fall back to the roof if they do not fit
    var groups = [water.filter(function (w) { return w.c[0] > 680; }), water.filter(function (w) { return w.c[0] < 620; })];
    groups.forEach(function (g) {
      if (!g.length) return;
      for (var pad = 9; pad >= 3; pad -= 3) { var hole = punch(casino, g, pad, tower ? [tower] : []); if (hole) { courts.push({ ring: hole, pools: g }); break; } }
    });
    R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, holes: casino.h.concat(courts.map(function (c) { return c.ring; })),
      clear: [[700, 1602, 70]].concat(poolClear(water)) });
    courts.forEach(function (c) { R.deck(K.orient(c.ring, true), [], .06, .012); });
  }
  drawWater(R, water, function (w) {
    var inCourt = courts.some(function (c) { return c.pools.indexOf(w) >= 0; });
    if (!inCourt && casino && K.inRing(w.c, casino.o)) return { y: casino.t + .08, deck: 5, loungers: true };
    return { y: .06, deck: 0, loungers: w.A > 80 };
  });
  if (courts.length) { var cb = K.obb(courts[0].ring); R.cabanas(cb.cx - Math.cos(cb.rot) * cb.w * .35, cb.cy - Math.sin(cb.rot) * cb.w * .35 + 0, cb.rot, 4, .06); }
  // the theatre: a taller hall with a fly tower at the south end
  var th = pick(R, 724, 1316, function (f) { return f.kind === 'other' && f.area > 1000 && f.area < 3000; });
  if (th && !R.used[th.i]) { R.mass(th, { facade: 'podium', top: 18, plant: .5 }); var tb = K.obb(th.o); R.box(tb.cx, tb.cy, 18, tb.w * .45, tb.d * .55, 7, tb.rot, R.facade('podium', { H: 7, color: col }), R.L.roof(.5)); }
  var pk = R.at(832, 1501); if (pk && pk.kind === 'parking') R.parking(pk);
  var py = blvdSpot(ctx.data, [560, 1545], 7);
  if (py) pylon(R, py[0], py[1], py[2], { h: 24, w: 10, name: 'Encore', color: col });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  RESORTS WORLD: red glass band of three joined towers, giant LED screens on the west and    */
/*  east towers, red crown; pool deck with several pools on the podium.                        */
/* ========================================================================================== */
SR.builders['resorts-world'] = function (ctx) {
  var col = ctx.place.color || '#ff3040';
  var R = K.begin(ctx, { color: col });
  var tower = pick(R, 566, 2194, isKind('hotel'));
  var casino = pick(R, 560, 2000, isKind('casino'));
  if (casino) casino.t = 18;                                              // the podium wall is about a tenth of the tower in the 2025 photographs
  if (tower && tower.kind === 'hotel') {
    var t = tower.t, red = '#c4242c';
    // dark bronze glass with a thin red line every second floor, solid red end walls and a red spine where the wings meet, a black
    // band under the roof that carries the names, a red neon edge (photographs of 2025)
    R.mass(tower, { facade: 'glass', albedo: '#2b2829', light: '#ffd8b8', coat: .1, crown: 0, lit: .01, fb: 400, base: 0, ground: t + 1.5 - 400.4, parapet: 1.5, plant: .5, helipad: false });
    floorBands(R, tower.o, 24.6, t - 10, 6.8, .45, R.L.trim(.05, '#ff5a50', '#a03432'));
    quiet(R, function () { roomLights(R, tower.o, 27, t - 12, 3.4, .085, ['#ffe6a8', '#ffdc98', '#fff0d0']); });                       // small yellow-white rooms (the night picture of 2025)
    var out = K.offset(tower.o, -.3);
    R.walls(out, t - 8.5, t + .6, R.L.trim(.004, '#c8c8d0', '#17171a'), t - 8.5);
    R.walls(K.offset(tower.o, -.55), t + .6, t + 1.7, R.L.light('#ff2a30', 1.5), t + .6);
    var Lr = R.L.trim(.1, '#ff6058', red), n = tower.o.length, ends = [];
    tower.o.forEach(function (a, i) { var c = tower.o[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], nx = dy / l, ny = -dx / l;
      if (m[0] > 655 || m[0] < 452) ends.push({ m: m, l: l, r: Math.atan2(dy, dx), nx: nx, ny: ny, east: m[0] > 655 }); });
    ends.forEach(function (e) {
      R.box(e.m[0] + e.nx * .4, e.m[1] + e.ny * .4, casino ? casino.t - .5 : 10, e.l + 2.6, 3, t + 1.4 - (casino ? casino.t - .5 : 10), e.r, Lr, Lr);
      if (e.east) { var px = e.m[0] + e.nx * 2.2, py = e.m[1] + e.ny * 2.2; R.walls(edgeStrip(px, py, e.r, 14), t * .4, t * .9, R.L.light('#5a70cc', .34), t * .4, 0, true); R.walls(edgeStrip(px + e.nx * .15, py + e.ny * .15, e.r, 11), t * .56, t * .8, R.L.led(0, '#fff', .8), t * .56, 0, true); }
    });
    R.box(566, 2214, casino ? casino.t : 10, 9, 11, t + 3 - (casino ? casino.t : 10), .9, Lr, Lr);             // the spine at the inside corner
    // the LED on the west wing's curved south face, from a sixth to four fifths of the height, rooms showing through as dark rows
    var onLed = function (e) { return e.ny < -.7 && e.mx < 556 && e.mx > 452; };
    // an even blue field with two upright posters on it (the pictures of 2025 by day and by night), the rooms a grid of small dark squares
    var y0L = 36, y1L = t * .82, Lb = R.L.light('#5a70cc', .4), Ldk = R.L.light('#0a0c1c', .3);
    ledFace(R, tower.o, onLed, y0L, y1L, Lb, .5);
    R.rand(); quiet(R, function () { tower.o.forEach(function (a, i) { var c = tower.o[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 2 || !onLed({ ny: -dx / l, mx: (a[0] + c[0]) / 2 })) return;
      var at = function (q) { return [a[0] + dx * q / l, a[1] + dy * q / l]; }, w = Math.min(l * .74, 24);
      if (l > 32) wallQuad(R, at((l - w) / 2), at((l + w) / 2), y0L + 30, y0L + 30, y1L - 12, y1L - 12, 0, w, R.L.led(0, '#fff', .85), .66);
      var m = Math.max(1, Math.round(l / 5.6)); for (var yy = y0L + 3; yy < y1L - 3; yy += 6.7) for (var q = 0; q < m; q++) { var u = (q + .5) * l / m; wallQuad(R, at(u - .8), at(u + .8), yy, yy, yy + 1.7, yy + 1.7, 0, 1.6, Ldk, .85); } }); });
    tower.o.forEach(function (a, i) { var c = tower.o[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], ny = -dx / l; if (l < 20 || ny > -.3) return;
      var nm = m[0] < 480 ? 'Resorts World' : m[0] > 640 && m[0] < 655 ? 'Conrad' : m[0] > 520 && m[0] < 545 ? 'Hilton' : null;
      if (nm) signAt(R, m[0], m[1], t - 6.6, 5, l * .92, Math.atan2(dy, dx), nm, '#ffffff', 1.5, .45); });
  }
  var deck = [[472, 2142], [566, 2142], [566, 2190], [472, 2190]];
  if (casino) {
    R.mass(casino, { facade: 'podium', plant: .9, skylights: 4, color: col, albedo: '#d2c8bc', clear: [[519, 2166, 60], [560, 2200, 80], [571, 1902, 62]] });
    // the theatre and nightclub block at the Boulevard corner, its walls one LED screen with a window band between (2025 photograph)
    var red2 = '#c4242c', zb = K.rect(571, 1902, 103, 63, -.03), Lz = R.L.led(0, '#fff', .8), zf = function (e) { return e.ny < -.5 || e.nx > .5; };
    R.walls(zb, 0, 21, R.L.trim(.03, '#dfe4f0', '#cfc6ba'), 0); R.cap(zb, [], 21, R.L.roof(.3)); ledge(R, zb, 20.4, .8, .3, R.L.trim(.1, '#e8ecf4', '#d8d2c8'));
    ledFace(R, zb, zf, 4, 11, R.L.light('#5a70cc', .38), .4); ledFace(R, zb, zf, 14.6, 20.2, R.L.light('#5a70cc', .38), .4);
    [[zb[0], zb[1], [[.03, .2, 4.4, 20], [.34, .62, 5.2, 10], [.68, .95, 15.4, 19.4]]], [zb[1], zb[2], [[.1, .5, 5, 10.2]]]].forEach(function (f) { f[2].forEach(function (q) { wallQuad(R, mixPt(f[0], f[1], q[0]), mixPt(f[0], f[1], q[1]), q[2], q[2], q[3], q[3], 0, 103 * (q[1] - q[0]), Lz, .6); }); });
     ledFace(R, zb, zf, 11.2, 14.4, R.facade('glass', { H: 40, crown: 0, lit: .4, fb: 0, albedo: '#3a3a40' }), .2);
    R.box(541, 1905, 21, 34, 30, 7, -.03, R.L.trim(.12, '#fff0dc', '#d8cfc2'), R.L.roof(.3));
    // the round glass corner beside it: a red canopy over the doors, dark glass, a lit cream crown (photographs of 2025, day and night)
    quiet(R, function () { var gx = 627, gy = 1943, Lcr = R.L.trim(.34, '#ffe6b4', '#efe4cc'), Lrd = R.L.trim(.16, '#ff6058', red2);
    R.cyl(gx, gy, 15.4, 0, 5.2, 28, R.facade('glass', { H: 40, crown: 0, lit: .7, fb: 0, albedo: '#3a3a40' })); R.cyl(gx, gy, 17.6, 5.2, 7, 28, Lrd, Lrd);
    R.cyl(gx, gy, 15.8, 7, 17, 28, R.facade('glass', { H: 60, crown: 0, lit: .3, fb: 0, coat: .2, albedo: '#46525c' })); [10.3, 13.6].forEach(function (y) { R.cyl(gx, gy, 15.95, y, y + .3, 28, R.L.trim(.05, '#dfe4f0', '#8a8d92')); });
    R.cyl(gx, gy, 16.4, 17, 23, 28, Lcr, R.L.roof(.3)); R.cyl(gx, gy, 16.7, 16.6, 17.1, 28, R.L.light('#ffe2a8', .9));
    // the upper podium wall along the Boulevard: pale panels with pairs of dark upright slots; the red gates
    var bf = function (e) { return e.nx > .5 && e.mx > 625 && e.my > 2010 && e.my < 2190; }, Lpn = R.L.trim(.07, '#ffe8d4', '#d9cdc4'), Lsl = R.L.trim(.01, '#c8c8d0', '#34302f');
    ledFace(R, casino.o, bf, 11, 18.95, Lpn, .3);
    casino.o.forEach(function (a, i) { var c = casino.o[(i + 1) % casino.o.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 8 || !bf({ nx: dy / l, mx: (a[0] + c[0]) / 2, my: (a[1] + c[1]) / 2 })) return;
      var at = function (q) { return [a[0] + dx * q / l, a[1] + dy * q / l]; }; for (var q = 3; q < l - 3; q += 6.4) [0, 1.3].forEach(function (g) { wallQuad(R, at(q + g), at(q + g + .6), 12.2, 12.2, 18.2, 18.2, 0, .6, Lsl, .45); }); });
    gate(R, [636.1, 2000.7], [644.3, 2015.3], 15.5, 3, Lrd); gate(R, [709, 2146.6], [731, 2169.7], 9.5, 4, Lrd); });
    if (deck.every(function (p) { return K.inRing(p, casino.o); })) {
      var dy = casino.t + .08;
      R.deck(deck, [], dy, .012);
      var p1 = K.rect(500, 2160, 30, 12, 0), p2 = K.circle(538, 2172, 7, 20), p3 = K.rect(544, 2152, 20, 8, 0);
      [p1, p2, p3].forEach(function (p) { R.pool(p, dy); R.loungers(p, dy); });
      R.cabanas(476, 2186, 0, 7, dy); R.lawn(K.rect(482, 2150, 12, 10, 0), [], dy + .1);
    }
  }
  var py = blvdSpot(ctx.data, [690, 2150], 7);
  if (py) pylon(R, py[0], py[1], py[2], { h: 30, w: 12, name: 'Resorts World', color: col });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  CIRCUS CIRCUS: the pink-and-white big top on the Boulevard, the Adventuredome as a big     */
/*  pink glass dome behind, plain hotel slabs, the Manor motel blocks, the big pylon sign.     */
/* ========================================================================================== */
SR.builders['circus-circus'] = function (ctx) {
  var col = ctx.place.color || '#ff5c8c';
  var R = K.begin(ctx, { color: col });
  var top = pick(R, 806, 2434, isKind('retail'));
  if (top) {
    R.use(top); var ring = radial(top.o, top.c, 36);
    R.walls(ring, 0, 7, R.facade('podium', { H: 7, color: col }), 0);
    // the striped roof stops at a crown ring of lit panels, as the entrance photograph shows, instead of running to a point
    tent(R, ring, top.c, 7, 15, R.L.canvas('#ff4f86', .3), R.L.canvas('#fff3f6', .26), 3);
    var cr = scaleRing(ring, top.c, .25); R.walls(cr, 15.6, 20.4, R.L.trim(.16, '#ffd6e2', '#e9e0e2'), 15.6); R.walls(K.offset(cr, -.3), 19.2, 20.1, R.L.light('#ff4038', 1.3), 19.2); R.cap(cr, [], 20.4, R.L.roof(.3));
    R.walls(K.offset(ring, -.3), 6.1, 7.1, R.L.light('#ffd0e2', 1.15), 6.1);          // lit valance
    R.cyl(top.c[0], top.c[1], .3, 20.4, 28, 6, R.L.trim(.2, '#fff')); R.box(top.c[0] + 1.2, top.c[1], 26.4, 2.2, .1, 1.3, 0, R.L.light(col, 1.4), R.L.light(col, 1.4));
    R.glow(top.c[0], top.c[1], .4, 60, 56, 0, col, .1);
  }
  var ad = pick(R, 530, 2560, function (f) { return f.area > 8000 && f.kind === 'other'; });
  if (ad) {
    R.use(ad); var inner = pick(R, 581, 2551, function (f) { return f.roof === 'dome'; }); if (inner) R.use(inner);
    var hull = K.orient(convexHull(ad.o), true), hc = K.centroid(hull), dring = radial(hull, hc, 22);
    R.walls(dring, 0, 6, R.facade('podium', { H: 6, color: col }), 0);
    shell(R, dring, hc, 6, 42, R.L.tile('#b0607a', 1, .08));
    R.glow(552, 2555, .4, 100, 100, 0, '#ff6aa8', .07);
  }
  [[640, 2524], [694, 2610], [685, 2491], [730, 2477]].forEach(function (p) {
    var f = R.at(p[0], p[1]); if (!f || f.kind !== 'hotel' || R.used[f.i]) return;
    // white towers with plain grids of windows (background of the 2025 Boulevard photograph); a darker lift core with the red name
    R.mass(f, { facade: 'stone', light: '#fff0e2', albedo: '#e6e2da', wash: .5, crown: 0, cornice: { h: 1, out: .5 }, lit: .3, plant: .5 });
    if (f.t > 60) { var fb = K.obb(f.o), nr = [Math.sin(fb.rot), -Math.cos(fb.rot)];
      R.box(fb.cx, fb.cy, 10, Math.min(20, fb.w * .22), fb.d + 2.4, f.t + 6 - 10, fb.rot, R.L.trim(.012, '#ffe6d8', '#b4a79e'), R.L.roof(.4));
      [1, -1].forEach(function (sg) { signAt(R, fb.cx + nr[0] * sg * (fb.d / 2 + 1.2), fb.cy + nr[1] * sg * (fb.d / 2 + 1.2), f.t - 7, 5, 18, fb.rot + (sg > 0 ? 0 : PI), 'Circus', '#ff4a38', 1.5, .2);
        signAt(R, fb.cx + nr[0] * sg * (fb.d / 2 + 1.2), fb.cy + nr[1] * sg * (fb.d / 2 + 1.2), f.t - 1, 5, 18, fb.rot + (sg > 0 ? 0 : PI), 'Circus', '#ff4a38', 1.5, .2); }); }
  });
  // the Manor: low motel blocks
  R.fps.forEach(function (f) { if (R.used[f.i] || f.t > 7 || f.area < 2000 || f.c[1] < 2650) return; R.mass(f, { facade: 'stone', color: '#ffd2a8', top: 6.6, crown: 0, parapet: .4, lit: .5, plant: .4 }); });
  var casino = pick(R, 700, 2530, isKind('casino'));
  if (casino && !R.used[casino.i]) R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, color: col, clear: [[640, 2524, 50], [694, 2610, 50], [552, 2555, 100], [806, 2434, 55]] });
  drawWater(R, waterOf(ctx.data, 'circus-circus'), function (w) { return { y: .05, deck: 5, loungers: w.A > 80 }; });
  var py = blvdSpot(ctx.data, [872, 2515], 8);
  if (py) { R.rand(); quiet(R, function () { clownSign(R, py[0], py[1], py[2]); }); }
  if (casino) circusCanopy(R, [863.8, 2386.2], [877.1, 2413]);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  FONTAINEBLEAU: the tallest occupied tower, dark blue glass, gently curved plan, pale        */
/*  blue-white crown line; big podium with a pool deck of several pools and cabanas.           */
/* ========================================================================================== */
SR.builders['fontainebleau'] = function (ctx) {
  var col = ctx.place.color || '#8fdcff';
  var R = K.begin(ctx, { color: col });
  var tower = pick(R, 1170, 2530, isKind('hotel')), casino = pick(R, 1060, 2450, isKind('casino'));
  if (casino) casino.t = 26;                                              // a tall white podium: about an eighth of the tower in the 2025 aerial
  if (tower && tower.kind === 'hotel') {
    var t = tower.t;
    // near-black blue glass with fine floor lines, one pale band a little over half way up, a pale edge and a lit drum on the roof
    R.mass(tower, { facade: 'glass', crown: 0, lit: .01, fb: 400, base: 0, ground: t + 1.6 - 400.4, parapet: 1.6, plant: .3, coat: .12, albedo: '#18202e', light: '#6a92d4', helipad: false });
    R.walls(K.offset(tower.o, -.35), 119.5, 123.5, R.L.trim(.12, '#dfe8ff', '#c9ccd2'), 119.5);
    floorBands(R, tower.o, 33, 118, 6.7, .25, R.L.trim(.02, '#8fb0e0', '#4c5a70')); floorBands(R, tower.o, 127, t - 4, 6.7, .25, R.L.trim(.02, '#8fb0e0', '#4c5a70'));
    ledge(R, tower.o, t - .6, 2.2, .6, R.L.trim(.16, '#d8e0ff', '#d4d6da'));
    quiet(R, function () { roomLights(R, tower.o, 30, t - 6, 3.35, .08, ['#fff0d2', '#ffe2b4', '#eef2ff']); });                       // small pale lights, not orange (the picture from the air at night)
    var dr = K.offset(tower.o, 7); if (K.area(dr) > 900) { R.walls(dr, t, t + 5.5, glassDrum(R), t); ledge(R, dr, t + 5.5, .8, .8, R.L.light('#a9a2ff', 1.1)); R.cap(dr, [], t + 6.3, R.L.roof(.4)); }
  }
  var deck = [[1068, 2448], [1120, 2432], [1226, 2436], [1234, 2500], [1200, 2508], [1150, 2508], [1118, 2530], [1092, 2512]];
  if (casino && casino !== tower) {
    R.mass(casino, { facade: 'podium', albedo: '#dcdde0', plant: .9, skylights: 4, color: col, clear: [[1195, 2592, 45], [1170, 2550, 75], [1155, 2474, 86]] });
    // the pool deck lies south of the tower, between it and the long south wing (2025 aerial), with the white vaulted pool bar
    if (deck.every(function (p) { return K.inRing(p, casino.o); })) {
      var dy = casino.t + .08;
      R.deck(deck, [], dy, .02, '#d9d4ca');
      var pools = [K.rect(1130, 2466, 44, 15, -.05), K.circle(1186, 2478, 11, 24), K.rect(1212, 2458, 20, 9, 1.5), K.circle(1100, 2482, 7, 18), K.rect(1160, 2492, 24, 8, .05)];
      pools.forEach(function (p, k) { R.pool(p, dy); if (k !== 3) R.loungers(p, dy); });
      R.cabanas(1130, 2446, -.05, 9, dy); R.cabanas(1218, 2488, PI / 2, 3, dy);
      [[1078, 2456], [1098, 2446], [1172, 2456], [1196, 2496], [1142, 2500]].forEach(function (q) { R.lawn(K.circle(q[0], q[1], 4.5, 12), [], dy + .1); });
      var vb = R.L.trim(.1, '#eef2ff', '#efeeea'); R.dome(1164, 2470, 7, dy + 3.2, 2.6, vb, 16, 3); for (var q = 0; q < 6; q++) R.cyl(1164 + 6 * Math.cos(q * PI / 3), 2470 + 6 * Math.sin(q * PI / 3), .35, dy, dy + 4, 5, vb);
    }
    signAt(R, 1139, 2370.8, 15.5, 5.6, 74, 0, 'Fontainebleau', '#ffffff', 1.5, .3);
  }
  var pk = R.at(1294, 2495); if (pk && pk.kind === 'parking') R.parking(pk);
  var py = blvdSpot(ctx.data, [1010, 2440], 7);
  if (py) pylon(R, py[0], py[1], py[2], { h: 28, w: 11, name: 'Fontainebleau', color: '#cfeaff' });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  SAHARA: three mid-rise towers in pale stone with cool cyan accents, low casino, pool.       */
/* ========================================================================================== */
SR.builders['sahara'] = function (ctx) {
  var col = ctx.place.color || '#7ed6e6';
  var R = K.begin(ctx, { color: col });
  var stone = '#fff0d8', sand = '#d6cab8';
  var casino = pick(R, 1420, 3120, isKind('casino'));
  var main = pick(R, 1474, 3043, isKind('hotel'));
  // the main tower is in the data; the other two are on the podium footprint (positions approximate)
  var extra = [[1505, 3128, 92, 18, 0, 62], [1400, 3095, 50, 19, PI / 2, 56]];
  var clear = [[1474, 3043, 40]].concat(extra.map(function (e) { return [e[0], e[1], e[2] * .55]; }));
  if (casino) R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, color: col, clear: clear });
  function dress(ring, t, base) {
    R.floods(ring, base + .05, { off: 1.2, color: '#ffe8c8', glowK: .04 });
  }
  if (main && main.kind === 'hotel') { 
    // the convention authority's 2025 picture: warm sand-coloured slabs with plain windows; the front tower has dark glass at both
    // ends of its Boulevard face, a moving LED band round the top and a block with the name on the roof
    R.mass(main, { facade: 'stone', light: stone, albedo: sand, crown: 0, cornice: { h: 1, out: .4, k: .08 }, lit: .3, plant: .5 }); dress(main.o, main.t, casino ? casino.t : 10);
    var mt = main.t, my = casino ? casino.t : 10, Lgl = R.facade('glass', { H: mt, crown: 0, lit: .3, fb: my, coat: .15, albedo: '#33424e' });
    main.o.forEach(function (a, i) { var c = main.o[(i + 1) % main.o.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 40 || dy > 0) return;
      var at = function (f) { return [a[0] + dx * f, a[1] + dy * f]; }; [[.02, .31], [.69, .98]].forEach(function (q) { wallQuad(R, at(q[0]), at(q[1]), my, my, mt - 5, mt - 5, l * q[0], l * q[1], Lgl, .25); }); });
    ledFace(R, main.o, function (e) { return e.nx < .5; }, mt - 4.6, mt + .6, R.L.led(0, '#fff', .9), .45);
    var mb = K.obb(main.o); R.box(mb.cx - 3, mb.cy, mt, 15, 7, 8, mb.rot, R.L.trim(.03, '#fff0d8', '#8a7458'), R.L.roof(.4));
    [1, -1].forEach(function (sg) { var nx = Math.sin(mb.rot) * sg, ny = -Math.cos(mb.rot) * sg; signAt(R, mb.cx - 3 + nx * 3.5, mb.cy + ny * 3.5, mt + 2.4, 3.6, 13, mb.rot + (sg > 0 ? 0 : PI), 'Sahara', '#fff0d0', 1.6, .2); }); }
  if (casino) extra.forEach(function (e) {
    var r = K.rect(e[0], e[1], e[2], e[3], e[4]); if (!r.every(function (p) { return K.inRing(p, casino.o); })) return;
    var b = casino.t, t = e[5];
    R.walls(r, b, t, R.facade('stone', { H: t - b, crown: 0, lit: .3, light: stone, albedo: sand }), b);
    R.band(r, K.offset(r, .45), t + .9, t + .9, R.L.trim(.08, stone, sand)); R.walls(K.offset(r, .45).reverse(), t, t + .9, R.facade('plain', { H: .9 }), t);
    R.walls(r, t, t + .9, R.facade('stone', { H: .9, lit: 'blank', light: stone, albedo: sand }), t);
    R.cap(K.offset(r, .45), [], t, R.L.roof()); R.plant(K.offset(r, .45), [], t, { density: .5, skylights: 0, blocks: 0 });
    dress(r, t + .9, b);
  });
  drawWater(R, waterOf(ctx.data, 'sahara'), function (w) {
    if (casino && K.inRing(w.c, casino.o)) return { y: casino.t + .08, deck: 4, loungers: w.A > 80 };
    return { y: .05, deck: 5, loungers: w.A > 80 };
  });
  var pk = R.at(1495, 2931); if (pk && pk.kind === 'parking') R.parking(pk);
  var py = blvdSpot(ctx.data, [1330, 3075], 7);
  R.rand(); if (py) saharaSign(R, py[0], py[1], py[2]);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  THE STRAT: the hotel and the casino podium at the foot of the hero tower (not rebuilt),    */
/*  purple accents, the pool on the pool building's roof.                                     */
/* ========================================================================================== */
SR.builders['strat'] = function (ctx) {
  var col = ctx.place.color || '#c46cff';
  var R = K.begin(ctx, { color: col });
  var hero = (ctx.special && ctx.special.strat) || { x: 1526.4, y: 3597.4 };
  var heroClear = [hero.x, hero.y, 34];
  var hotel = pick(R, 1382, 3590, isKind('hotel'));
  if (hotel && hotel.kind === 'hotel') {
    // dark window ribbons between pale floor bands, a dark blank wall at the south end (the authority's picture of the front)
    var ht = hotel.t, Lb = R.L.trim(.2, '#ffeccc', '#e2dccf'), hb = 16;
    R.mass(hotel, { facade: 'glass', albedo: '#2c2a2a', light: '#ffe6c0', coat: .1, crown: 0, cornice: { h: 1.6, out: .5, k: .22 }, lit: .3, plant: .5, clear: [heroClear], helipad: false });
    for (var y = hb + 2.4; y < ht - 3; y += 4.3) R.walls(K.offset(hotel.o, -.35), y, y + 2, Lb, y);
    ledFace(R, hotel.o, function (e) { return e.l < 24 && e.my < 3550; }, 10, ht + 1, R.L.trim(.02, '#ffe6c0', '#5c5450'), .6);
    R.floods(hotel.o, hb + .05, { off: 1.2, color: '#ffeccc', glowK: .04 });
  }
  var casino = pick(R, 1560, 3700, isKind('casino'));
  if (casino) { casino.t = 16;
    R.mass(casino, { facade: 'podium', albedo: '#8d8a88', color: col, plant: .9, skylights: 3, clear: [heroClear, [1450, 3640, 70]] });
    // the front: a curved wall of soft blue-violet light either side of the entrance, dark fins, a blue screen with the name over the doors
    var Lv = R.L.light('#8f9be0', .5), front = function (e) { return e.ny < -.2 && e.nx > .1 && e.mx > 1420 && e.mx < 1506 && e.my > 3505 && e.my < 3585; };
    ledFace(R, casino.o, front, 7.5, 15.4, Lv, .3); ledFace(R, casino.o, front, 6.4, 7, R.L.light('#e6c45a', .7), .5);
    var pr = Math.atan2(43, 52), pc = Math.cos(pr), ps = Math.sin(pr), px = 1480 + ps * 6, py0 = 3533 - pc * 6, Lf = R.L.trim(.03, '#dfe4f2', '#54555c');
    R.box(px, py0, 7, 26, 7, 14, pr, Lf, R.L.roof(.4)); [-1, 1].forEach(function (g) { R.box(px + pc * 16 * g, py0 + ps * 16 * g, 0, 5, 9, 20, pr, Lf, R.L.roof(.4)); });
    R.walls(edgeStrip(px + ps * 3.7, py0 - pc * 3.7, pr, 25), 8, 20, R.L.light('#1f49d8', .8), 8, 0, true); signAt(R, px + ps * 3.7, py0 - pc * 3.7, 11, 6, 23, pr, 'The STRAT', '#ffffff', 1.6, .3); }
  var pb = pick(R, 1368, 3520, function (f) { return f.kind === 'other' && f.area > 2000; });
  if (pb && !R.used[pb.i]) R.mass(pb, { facade: 'podium', color: col, plant: 0 });
  drawWater(R, waterOf(ctx.data, 'strat'), function (w) {
    if (pb && K.inRing(w.c, pb.o)) return { y: pb.t + .08, deck: 4, loungers: true };
    if (casino && K.inRing(w.c, casino.o)) return { y: casino.t + .08, deck: 4, loungers: true };
    return { y: .05, deck: 4 };
  });
  var py = blvdSpot(ctx.data, [1572, 3530], 6);
  if (py && Math.hypot(py[0] - hero.x, py[1] - hero.y) > 40) pylon(R, py[0], py[1], py[2], { h: 24, w: 10, name: 'The STRAT', color: col });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  LAS VEGAS CONVENTION CENTER, rebuilt 2026-12-22 from its published pictures and plans       */
/*  (sources, sizes and what is assumed: models/notes-lvcc.md).                                 */
/*  West Hall: exhibit block, meeting block with four white fins, triangular atrium under the    */
/*  white arched roof with its triangular openings, the ribbon round it and over the Paradise    */
/*  Road bridge. North, Central and South halls at their published clear heights plus a roof     */
/*  depth; the 2026 grand lobby with its arched ribbon; the C1 concourse; the grounds.           */
/*  All helpers live inside this builder; nothing else on the Strip uses them.                   */
/* ========================================================================================== */
SR.builders['lvcc'] = function (ctx) {
  var R = K.begin(ctx, { color: '#dfe8f5' }), M = R.M, KD = K.KIND, look = K.look;
  R.noRoofName = true;

  /* ---- looks: daylight colours under the sky, the scene adds the sun ---- */
  var white = look(KD.TRIM, '#cfdcf4', .085, 0, 0, '#f1f0ec'), whiteW = look(KD.TRIM, '#dfe4f0', .05, 0, 0, '#eceae5'),
    cream = look(KD.TRIM, '#ffdcae', .3, 0, 0, '#f2ece0'), creamHi = look(KD.TRIM, '#ffd7a4', .46, 0, 0, '#f4eee2'),
    creamLo = look(KD.TRIM, '#ffe2bc', .16, 0, 0, '#ebe6dc'),
    grey = look(KD.TRIM, '#ccd4e2', .03, 0, 0, '#a9adb3'), greyD = look(KD.TRIM, '#ccd4e2', .02, 0, 0, '#74787f'),
    wall = look(KD.TRIM, '#d4dae6', .035, 0, 0, '#c3c5c7'), wallB = look(KD.TRIM, '#d4dae6', .02, 0, 0, '#8d8f92'),
    metal = look(KD.TRIM, '#c4d0e0', .03, 0, 0, '#5d666e'), dark = look(KD.LIGHT, '#141820', .5), seam = look(KD.TRIM, '#c0c8d8', .01, 0, 0, '#8f918f'),
    paving = look(KD.TRIM, '#cfdcf4', .075, 0, 0, '#aaa59b'), asphalt = look(KD.TRIM, '#cfd8ea', .11, 0, 0, '#737376'),
    gravel = look(KD.TRIM, '#d8dcec', .05, 0, 0, '#a88d78'), pv = look(KD.TRIM, '#8fb0e8', .03, 0, 0, '#3d5f92'),
    paint = look(KD.TRIM, '#d8dee8', .03, 0, 0, '#d8d8d2'), bronze = look(KD.TRIM, '#c8cede', .01, 0, 0, '#54585e');
  // lit glass, brighter and warmer near the floor, sea green above (the published dusk pictures)
  function glow(hex, k) { return look(KD.GLASSROOF, hex, k); }
  var gLow = glow('#ffe6c2', .46), gMid = glow('#dfe9d8', .25), gUp = glow('#9fcfcb', .15), gTop = glow('#7fb8c0', .1), gBox = glow('#5fa3ab', .13), gBoxL = glow('#cfe3d6', .24);

  /* ---- small geometry kit: points are [x, y, h] ---- */
  function face(P, L, hint, uv) {
    var A = P[0], B = P[1], D = P[P.length - 1], ux = B[0] - A[0], uy = B[2] - A[2], uz = -(B[1] - A[1]), vx = D[0] - A[0], vy = D[2] - A[2], vz = -(D[1] - A[1]);
    if (P.length > 3) { var E = P[2]; ux = E[0] - A[0]; uy = E[2] - A[2]; uz = -(E[1] - A[1]); vx = D[0] - B[0]; vy = D[2] - B[2]; vz = -(D[1] - B[1]); }
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-6) return; nx /= l; ny /= l; nz /= l;
    if (nx * hint[0] + ny * hint[2] - nz * hint[1] < 0) { nx = -nx; ny = -ny; nz = -nz; }
    var id = P.map(function (p, k) { var q = uv ? uv[k] : [p[0], p[1]]; return M.v(p[0], p[2], p[1], nx, ny, nz, q[0], q[1], L); });
    for (var k = 1; k < id.length - 1; k++) M.tri(id[0], id[k], id[k + 1], nx, ny, nz);
  }
  var UP = [0, 0, 1], DN = [0, 0, -1];
  function mix(a, b, t) { return a + (b - a) * t; }
  function lerp(a, b, t) { return a.map(function (v, i) { return mix(v, b[i], t); }); }
  function sm(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  /* Catmull-Rom through rows of numbers, n steps a span */
  function spline(C0, n) {
    var out = [];
    for (var i = 0; i < C0.length - 1; i++) { var p0 = C0[Math.max(0, i - 1)], p1 = C0[i], p2 = C0[i + 1], p3 = C0[Math.min(C0.length - 1, i + 2)];
      for (var s = 0; s < n; s++) { var t = s / n, t2 = t * t, t3 = t2 * t;
        out.push(p1.map(function (v, k) { return .5 * (2 * v + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * v + 4 * p2[k] - p3[k]) * t2 + (3 * v - p0[k] - 3 * p2[k] + p3[k]) * t3); })); } }
    out.push(C0[C0.length - 1].slice()); return out;
  }
  /* outward hint of a wall a->b for a path that keeps the building on its left */
  function outOf(a, b) { return [b[1] - a[1], -(b[0] - a[0]), 0]; }
  /* the white ribbon: rows [ox, oy, ix, iy, h]: top, upright fascia, sloped underside, lit soffit, inner edge */
  var TH = 1.25, DP = 2.5;
  function ribbon(rows, n, o) {
    o = o || {}; var S = spline(rows, n || 4);
    for (var i = 0; i < S.length - 1; i++) {
      var a = S[i], b = S[i + 1], oa = [a[0], a[1]], ia = [a[2], a[3]], ob = [b[0], b[1]], ib = [b[2], b[3]], ha = a[4], hb = b[4];
      var hint = [(oa[0] + ob[0] - ia[0] - ib[0]) / 2, (oa[1] + ob[1] - ia[1] - ib[1]) / 2, 0], back = [-hint[0], -hint[1], 0];
      var ka = lerp(oa, ia, .26), kb = lerp(ob, ib, .26);
      face([oa.concat(ha), ob.concat(hb), ib.concat(hb), ia.concat(ha)], white, UP);
      face([oa.concat(ha), ob.concat(hb), ob.concat(hb - TH), oa.concat(ha - TH)], white, hint);
      face([oa.concat(ha - TH), ob.concat(hb - TH), kb.concat(hb - DP), ka.concat(ha - DP)], creamLo, [hint[0] * .2, hint[1] * .2, -9]);
      face([ka.concat(ha - DP), kb.concat(hb - DP), ib.concat(hb - DP), ia.concat(ha - DP)], cream, DN);
      if (o.inner !== false) face([ia.concat(ha), ib.concat(hb), ib.concat(hb - DP), ia.concat(ha - DP)], white, back);
    }
    [S[0], S[S.length - 1]].forEach(function (a, e) { if (o.caps && o.caps[e] === 0) return; var q = e ? S[S.length - 2] : S[1], hh = [a[0] - q[0], a[1] - q[1], 0];
      face([[a[0], a[1], a[4]], [a[2], a[3], a[4]], [a[2], a[3], a[4] - DP], [mix(a[0], a[2], .26), mix(a[1], a[3], .26), a[4] - DP], [a[0], a[1], a[4] - TH]], white, hh); });
    return S;
  }
  /* a curtain wall along a path [[x, y, top], ...] (building on the left): rows of glass that end at the sloping top,
     thin metal mullions every mu metres and transoms at the row lines, both real geometry */
  function curtain(path, y0, rows, o) {
    o = o || {}; var u = 0, mu = o.mu || 3.05, next = 0;
    for (var i = 0; i < path.length - 1; i++) {
      var a = path[i], b = path[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .05) continue;
      var hint = outOf(a, b), nl = Math.hypot(hint[0], hint[1]), nx = hint[0] / nl, ny = hint[1] / nl, rot = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (var r = 0; r < rows.length; r++) {
        var lo = r ? rows[r - 1][0] : y0, hi = rows[r][0], ta = Math.min(hi, a[2]), tb = Math.min(hi, b[2]); if (r === rows.length - 1) { ta = a[2]; tb = b[2]; }
        var la = Math.min(lo, a[2]), lb = Math.min(lo, b[2]); if (ta - la < .02 && tb - lb < .02) continue;
        face([[a[0], a[1], la], [b[0], b[1], lb], [b[0], b[1], tb], [a[0], a[1], ta]], rows[r][1], hint, [[u, la], [u + l, lb], [u + l, tb], [u, ta]]);
        if (r && la > y0 && lb > y0 && o.tr !== 0) R.box((a[0] + b[0]) / 2 + nx * .12, (a[1] + b[1]) / 2 + ny * .12, lo - .11, l, .24, .22, rot, metal, metal);
      }
      while (next <= u + l) { var t = (next - u) / l, h = mix(a[2], b[2], t) - y0; if (t >= 0 && h > .5) R.box(mix(a[0], b[0], t) + nx * .16, mix(a[1], b[1], t) + ny * .16, y0, .16, .32, h, rot, metal, null, true); next += mu; }
      u += l;
    }
  }
  function column(x, y, r, y0, y1, L) { R.cyl(x, y, r, y0, y1, 8, L || whiteW); }
  /* a leaning square tube between two points */
  function strut(a, b, w, L) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, sx = -dy / l * w / 2, sy = dx / l * w / 2, fx = dx / l * w / 2, fy = dy / l * w / 2;
    var c = function (p, i, j) { return [p[0] + sx * i + fx * j, p[1] + sy * i + fy * j, p[2]]; };
    [[1, 1, 1, -1, sx, sy], [-1, -1, -1, 1, -sx, -sy], [1, 1, -1, 1, fx, fy], [1, -1, -1, -1, -fx, -fy]].forEach(function (q) { face([c(a, q[0], q[1]), c(a, q[2], q[3]), c(b, q[2], q[3]), c(b, q[0], q[1])], L, [q[4], q[5], 0]); });
  }
  function vpair(x, y, y0, y1, dx, dy) { strut([x, y, y0], [x - dx, y - dy, y1], .75, grey); strut([x, y, y0], [x + dx, y + dy, y1], .75, grey); }
  /* white entrance portal: two cheeks and a slab, doors lit behind; runs along a->b, stands d out */
  function portal(a, b, d, h) {
    var hint = outOf(a, b), l = Math.hypot(hint[0], hint[1]), nx = hint[0] / l, ny = hint[1] / l, rot = Math.atan2(b[1] - a[1], b[0] - a[0]), cx = (a[0] + b[0]) / 2 + nx * d / 2, cy = (a[1] + b[1]) / 2 + ny * d / 2;
    R.box(cx, cy, h - .9, l, d, .9, rot, white, white);
    R.cap(K.rect(cx, cy, l - 1, d - .3, rot), [], h - .92, look(KD.LIGHT, '#ffe2b4', .9), true);
    [-1, 1].forEach(function (s) { R.box(cx + Math.cos(rot) * s * (l / 2 - .5), cy + Math.sin(rot) * s * (l / 2 - .5), 0, 1, d, h - .9, rot, white, white); });
    R.glow(cx + nx * 3, cy + ny * 3, .3, l * .55, d + 5, rot, '#ffe0b0', .16);
  }
  /* roof: white membrane, no invented yards; a low coping */
  var roofW = look(KD.TRIM, '#cfdcf4', .068, 0, 0, '#e6e5e0'), roofA = look(KD.TRIM, '#cfdcf4', .068, 0, 0, '#e0dfd9'), roofB = look(KD.TRIM, '#cfdcf4', .068, 0, 0, '#ecebe7'), roofS = look(KD.TRIM, '#cfdcf4', .05, 0, 0, '#cfcec8');
  function roofOn(ring, holes, top, rot) {
    // white single-ply membrane as in the aerial picture: sheet joints, a little newer and older sheet
    ring = K.orient(ring, true); R.cap(ring, holes, top, roofW); if (K.area(ring) < 1500) return;
    var c = Math.cos(rot), s = Math.sin(rot), inn = K.offset(ring, 2), ok = function (q) { return q.every(function (p) { return K.inRing(p, inn) && !(holes || []).some(function (h) { return K.inRing(p, h); }); }); };
    var u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; ring.forEach(function (p) { var u = p[0] * c + p[1] * s, v = -p[0] * s + p[1] * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); });
    var X = function (u, v) { return [u * c - v * s, u * s + v * c]; }, du = 13.7, dv = 18.3;
    for (var u = u0; u < u1; u += du) for (var v = v0; v < v1; v += dv) {
      var q = [X(u, v), X(u + du, v), X(u + du, v + dv), X(u, v + dv)], k = R.rand(); if (!ok(q)) continue;
      if (k < .3) R.cap([X(u + du * k, v), X(u + du * (.55 + k), v), X(u + du * (.55 + k), v + dv), X(u + du * k, v + dv)], [], top + .05, k < .17 ? roofA : roofB);
      R.cap([X(u, v - .14), X(u + du, v - .14), X(u + du, v + .14), X(u, v + .14)], [], top + .09, roofS); R.cap([X(u - .14, v), X(u + .14, v), X(u + .14, v + dv), X(u - .14, v + dv)], [], top + .09, roofS);
    }
  }
  function box3(ring, y0, top, L, o) {
    o = o || {}; ring = K.orient(ring, true); var pt = top + (o.par == null ? .8 : o.par);
    if (o.base) { R.walls(ring, y0, y0 + o.base, wallB, y0); R.walls(ring, y0 + o.base, pt, L, y0); } else R.walls(ring, y0, pt, L, y0);
    if (o.roof !== false) { var inn = K.offset(ring, .5); if (pt > top) { R.band(ring, inn, pt, pt, white); R.walls(inn.slice().reverse(), top, pt, whiteW, top); } roofOn(inn, [], top, o.rot || 0); }
    if (o.rib) ring.forEach(function (a, i) { var b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < o.rib * 1.5) return; var n = Math.floor(l / o.rib), rot = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (var k = 1; k < n; k++) { var t = k / n; R.box(mix(a[0], b[0], t) + (b[1] - a[1]) / l * .1, mix(a[1], b[1], t) - (b[0] - a[0]) / l * .1, y0 + (o.base || 0), .35, .3, pt - y0 - (o.base || 0) - .2, rot, seam, null, true); } });
    return ring;
  }
  /* freight door on a wall a->b at fraction t */
  function door(a, b, t, w, h, y0, L) {
    var l = Math.hypot(b[0] - a[0], b[1] - a[1]), rot = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, x = mix(a[0], b[0], t), y = mix(a[1], b[1], t);
    R.box(x + nx * .08, y + ny * .08, y0 || 0, w, .3, h, rot, L || greyD, null, true); R.box(x + nx * .35, y + ny * .35, (y0 || 0) + h, w + .8, .8, .3, rot, white, white);
  }
  /* rooftop units on a loose grid */
  function units(ring, y, rot, su, sv, w, d, h, L, keep) {
    var inn = K.offset(K.orient(ring, true), 6), bb = K.obb(ring), c = Math.cos(rot), s = Math.sin(rot), rr = Math.hypot(bb.w, bb.d) / 2;
    for (var u = -rr; u < rr; u += su) for (var v = -rr; v < rr; v += sv) { var p = [bb.cx + u * c - v * s, bb.cy + u * s + v * c]; if (!K.inRing(p, inn) || (keep && !keep(p))) continue; R.box(p[0], p[1], y, w, d, h, rot, L, L); }
  }
  function tree(x, y, h) { R.cyl(x, y, .14, 0, h * .45, 5, look(KD.TRIM, '#fff', 0, 0, 0, '#6b5a48')); R.lathe(x, y, [[h * .1, h * .3], [h * .3, h * .5], [h * .26, h * .78], [.05, h]], 7, look(KD.LAWN, '#5d7a42')); }
  function mast(x, y) { R.box(x, y, 0, .3, .3, 9.5, 0, bronze, null, true); R.box(x, y, 7.2, 1.7, .5, 2.2, .4, bronze, bronze); R.box(x, y, 7.6, 1.4, .8, .25, .4, look(KD.LIGHT, '#fff0d4', 1.5), bronze); R.glow(x, y, .3, 11, 11, 0, '#ffeccc', .07); }
  function bollards(P, sp) { for (var i = 0; i < P.length - 1; i++) { var a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (var s = 0; s < l; s += sp) R.box(mix(a[0], b[0], s / l), mix(a[1], b[1], s / l), .1, .42, .42, 1.05, 0, bronze, paint); } }

  /* ---- the arched canopy roof. S: {L, Rr: [[v, x, y], ...], h(u, v), vg: v of the glass, nu, nv, open(u, v), out: bulge} ---- */
  function at(P, v) { for (var i = 0; i < P.length - 1; i++) if (v <= P[i + 1][0]) break; i = Math.min(i, P.length - 2); var t = (v - P[i][0]) / (P[i + 1][0] - P[i][0]); return [mix(P[i][1], P[i + 1][1], t), mix(P[i][2], P[i + 1][2], t)]; }
  function arch(S) {
    var pt = function (u, v, d) { var a = at(S.L, v), b = at(S.Rr, v), p = lerp(a, b, u), k = S.out ? Math.sin(PI * u) * Math.max(0, 1 - v / S.vg) : 0; if (k) { p[0] += S.out[0] * k; p[1] += S.out[1] * k; } return [p[0], p[1], S.h(u, v) - (d || 0)]; };
    var vs = []; for (var j = 0; j <= S.n1; j++) vs.push(S.vg * j / S.n1); for (j = 1; j <= S.n2; j++) vs.push(S.vg + (1 - S.vg) * j / S.n2);
    for (j = 0; j < vs.length - 1; j++) for (var i = 0; i < S.nu; i++) {
      var u0 = i / S.nu, u1 = (i + 1) / S.nu, v0 = vs[j], v1 = vs[j + 1], um = (u0 + u1) / 2, vm = (v0 + v1) / 2, outside = v1 <= S.vg + 1e-6, d0 = j ? DP : TH, dd = DP;
      var c00 = [u0, v0], c10 = [u1, v0], c11 = [u1, v1], c01 = [u0, v1], T3 = (i + j) % 2 ? [[c00, c10, c11], [c00, c11, c01]] : [[c00, c10, c01], [c10, c11, c01]];
      if (S.open(um, vm) && j > 0) T3.forEach(function (tr) {
        // one triangular opening: white frame above and below, a deep reveal, sky (or a skylight over the lobby) in it
        var g = [(tr[0][0] + tr[1][0] + tr[2][0]) / 3, (tr[0][1] + tr[1][1] + tr[2][1]) / 3], inn = tr.map(function (q) { return lerp(g, q, outside ? .62 : .5); });
        for (var k = 0; k < 3; k++) { var a = tr[k], b = tr[(k + 1) % 3], e = inn[(k + 1) % 3], f = inn[k];
          face([pt(a[0], a[1]), pt(b[0], b[1]), pt(e[0], e[1]), pt(f[0], f[1])], white, UP);
          if (outside) { face([pt(a[0], a[1], dd), pt(b[0], b[1], dd), pt(e[0], e[1], dd), pt(f[0], f[1], dd)], cream, DN);
            var gp = pt(g[0], g[1]), mp = lerp(pt(e[0], e[1]), pt(f[0], f[1]), .5); face([pt(e[0], e[1]), pt(f[0], f[1]), pt(f[0], f[1], dd), pt(e[0], e[1], dd)], whiteW, [gp[0] - mp[0], gp[1] - mp[1], 0]); } }
        if (!outside) face(inn.map(function (q) { return pt(q[0], q[1], .05); }), glow('#8fb4c4', .13), UP);
      });
      else {
        face([pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], white, UP);
        if (outside) face([pt(u0, v0, d0), pt(u1, v0, d0), pt(u1, v1, dd), pt(u0, v1, dd)], j ? (v1 > S.vg * .8 || um < .22 || um > .78 ? creamHi : cream) : creamLo, DN);
      }
      if (!j) { var p0 = pt(u0, 0), p1 = pt(u1, 0), q0 = pt(u0, .1); face([p0, p1, pt(u1, 0, TH), pt(u0, 0, TH)], white, [p0[0] - q0[0], p0[1] - q0[1], 0]); }
    }
    // side edges close down to the roofs beside them
    [0, 1].forEach(function (u) { for (var j2 = 0; j2 < vs.length - 1; j2++) { var a = pt(u, vs[j2]), b = pt(u, vs[j2 + 1]), m2 = pt(.5, vs[j2]); face([a, b, pt(u, vs[j2 + 1], 3.2), pt(u, vs[j2], 3.2)], white, [a[0] - m2[0], a[1] - m2[1], 0]); } });
    // seams of the soffit panels: long triangles running to the glass
    for (i = 1; i < 12; i++) { var s0 = pt(i / 12, .02 * S.vg, DP * .62 + .12), s1 = pt((i + (i % 2 ? .5 : -.5)) / 12, S.vg * .5, DP + .06), s2 = pt(i / 12, S.vg, DP + .06); strut2(s0, s1); strut2(s1, s2); }
    function strut2(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, wx = -(b[1] - a[1]) / l * .09, wy = (b[0] - a[0]) / l * .09; face([[a[0] - wx, a[1] - wy, a[2]], [a[0] + wx, a[1] + wy, a[2]], [b[0] + wx, b[1] + wy, b[2]], [b[0] - wx, b[1] - wy, b[2]]], greyD, DN); }
    var gl = []; for (i = 0; i <= 36; i++) { var q = pt(i / 36, S.vg, DP - .05); gl.push(q); } return gl;
  }
  /* a screen or sign panel standing just in front of the glass a->b between fractions */
  function panelOn(a, b, t0, t1, y0, y1, L, off) { var h = outOf(a, b), l = Math.hypot(h[0], h[1]), nx = h[0] / l * off, ny = h[1] / l * off, p = lerp(a, b, t0), q = lerp(a, b, t1), w = l * (t1 - t0);
    face([[p[0] + nx, p[1] + ny, y0], [q[0] + nx, q[1] + ny, y0], [q[0] + nx, q[1] + ny, y1], [p[0] + nx, p[1] + ny, y1]], L, h, [[0, 0], [w, 0], [w, y1 - y0], [0, y1 - y0]]); }
  /* the building's own lettering as white strokes, nothing behind them: words between a and b, letters h tall, foot at y0 */
  var FONT = { L: [3.4, [0, 6, 0, 0, 3.4, 0]], A: [4.2, [0, 0, 2.1, 6, 4.2, 0], [.8, 1.8, 3.4, 1.8]], S: [3.8, [3.8, 5, 3, 6, .9, 6, .1, 5, .1, 4, .9, 3.2, 2.9, 2.8, 3.8, 2, 3.8, 1, 3, 0, .9, 0, 0, 1]], V: [4.2, [0, 6, 2.1, 0, 4.2, 6]],
    E: [3.4, [3.4, 6, 0, 6, 0, 0, 3.4, 0], [0, 3.1, 3, 3.1]], G: [4, [3.9, 5, 3, 6, 1.1, 6, 0, 4.8, 0, 1.2, 1.1, 0, 3, 0, 4, 1, 4, 2.8, 2.4, 2.8]], C: [4, [4, 4.8, 3, 6, 1.1, 6, 0, 4.8, 0, 1.2, 1.1, 0, 3, 0, 4, 1.2]],
    O: [4.4, [1.2, 0, 3.2, 0, 4.4, 1.3, 4.4, 4.7, 3.2, 6, 1.2, 6, 0, 4.7, 0, 1.3, 1.2, 0]], N: [4, [0, 0, 0, 6, 4, 0, 4, 6]], T: [4, [0, 6, 4, 6], [2, 6, 2, 0]], I: [.2, [.1, 0, .1, 6]], R: [4, [0, 0, 0, 6, 3, 6, 4, 5.2, 4, 3.8, 3, 3, 0, 3], [2.1, 3, 4, 0]],
    W: [5.8, [0, 6, 1.4, 0, 2.9, 6, 4.4, 0, 5.8, 6]], H: [4, [0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]] };
  function letters(words, a, b, y0, h, L, bold) {
    var g = h / 6, w = 0, hint = outOf(a, b), l = Math.hypot(hint[0], hint[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, bw = (bold || .95) / 2;
    words.split('').forEach(function (c) { w += c === ' ' ? 2.6 : FONT[c][0] + 1.7; }); w -= 1.7; g = Math.min(g, l * .97 / w); var x = (l - w * g) / 2;
    words.split('').forEach(function (c) { if (c === ' ') { x += 2.6 * g; return; }
      FONT[c].slice(1).forEach(function (s) { for (var i = 0; i < s.length - 2; i += 2) { var dx = s[i + 2] - s[i], dy = s[i + 3] - s[i + 1], d = Math.hypot(dx, dy), ex = dx / d * bw * .8, ey = dy / d * bw * .8, px = -dy / d * bw, py = dx / d * bw;
        face([[s[i] - ex - px, s[i + 1] - ey - py], [s[i + 2] + ex - px, s[i + 3] + ey - py], [s[i + 2] + ex + px, s[i + 3] + ey + py], [s[i] - ex + px, s[i + 1] - ey + py]].map(function (q) { return [a[0] + tx * (x + q[0] * g), a[1] + ty * (x + q[0] * g), y0 + q[1] * g]; }), L, hint); } });
      x += (FONT[c][0] + 1.7) * g; });
  }
  var lit = look(KD.LIGHT, '#fff6e6', .85);

  /* take the footprints this builder redraws; the small hotel blocks stay as they were */
  var main = pick(R, 1843, 1741, function (f) { return f.area > 50000; }), west = pick(R, 1300, 2150, function (f) { return f.area > 30000; });
  if (main) R.use(main); if (west) R.use(west);
  R.fps.forEach(function (f) { if (f.b > 3 && f.kind === 'other' && f.c[0] > 1200 && f.c[0] < 1380) R.use(f); });

  if (west) westHall();
  if (main) { northHall(); centralHall(); southHall(); grandLobby(); }
  R.fps.forEach(function (f) { if (R.used[f.i] || f.t > 12 || f.kind !== 'hotel') return; R.mass(f, { facade: 'plain', color: '#c8d2e0', plant: .3 }); });
  R.autoAll();
  return R.finish();

  /* ======================================= WEST HALL ======================================= */
  function westHall() {
    var HT = 21.6, AX = Math.atan2(-368, 141.5);   // the exhibit block's long axis
    // 1. exhibit hall block (1,325 x 580 ft in plan, 42 ft clear under 27 ft girders)
    var hall = [[1363.8, 1961], [1547, 1960], [1405.2, 2328.7], [1241.5, 2329], [1251.9, 2300.4], [1290, 2183]];
    box3(hall, 0, HT, wall, { base: 5.6, rib: 9.1, rot: AX, par: .9 });
    // roof joints and the small exhaust units in their regular rows
    [.34, .67].forEach(function (t) { var a = lerp([1363.8, 1961], [1290, 2183], t), y = mix(1961, 2300, t); R.cap(K.rect(mix(1366, 1262, t) + 90, y, 176, .7, 0), [], HT + .13, seam); });
    units(hall, HT, AX, 27.4, 36, 2.5, 2.5, 2.1, R.L.plant(1, '#4c4f53'));
    // east side: the truck docks in pairs under a long canopy
    var e0 = [1547, 1960], e1 = [1405.2, 2328.7];
    [.05, .18, .23, .45, .5, .69, .74, .93].forEach(function (t) { [-.016, 0, .016].forEach(function (d) { door(e0, e1, t + d, 4.4, 4.8, .9); }); });
    var er = Math.atan2(368.7, -141.8); R.box(1476 + 2.6, 2144 + 1, 7, 376, 4.6, .5, er, white, white);
    for (var k = 0; k < 10; k++) { var pe = lerp(e0, e1, (k + .5) / 10); R.box(pe[0] + 1.1, pe[1] + .4, 9.4, 16, 1.6, 7.5, er, grey, white); }
    [.35, .68].forEach(function (t) { door([1405.2, 2328.7], [1241.5, 2329], t, 6, 6, 0); });
    // roof plant beside the meeting block
    R.box(1318, 2098, HT, 11, 24, 3.6, .33, grey, R.L.plant(5));
    // 2. the south concourse on Convention Center Drive: white base, glass band above, under the ribbon
    var S = ribbon([[1373, 1939.5, 1366, 1964, 21.4], [1400, 1938.5, 1400, 1964, 21.7], [1440, 1938, 1440, 1964, 22.9], [1480, 1938, 1480, 1964, 23.8], [1513, 1938, 1512, 1964, 23.4], [1540, 1938, 1540, 1963, 21], [1565, 1938, 1565, 1962, 18.2], [1592, 1937.5, 1592, 1961, 16.9], [1618, 1934, 1620, 1958, 16.4], [1642, 1922, 1650, 1944, 16.6], [1668, 1908, 1676, 1930, 17.4], [1700, 1899.5, 1702, 1924, 18.4], [1735, 1896.5, 1735, 1922, 19], [1757, 1893, 1768, 1918, 19.6]], 4);
    var topAt = function (x) { for (var i = 0; i < S.length - 1; i++) if (x <= S[i + 1][0]) { var t = (x - S[i][0]) / (S[i + 1][0] - S[i][0]); return mix(S[i][4], S[i + 1][4], Math.max(0, t)) - DP + .1; } return 14; };
    var pth = function (x0, x1, y, st) { var o = []; for (var x = x0; x < x1; x += st) o.push([x, y, topAt(x)]); o.push([x1, y, topAt(x1)]); return o; };
    var cy = 1941.4; R.walls([[1371.6, cy], [1541, cy]], 0, 5.8, white, 0, 0, true);
    curtain(pth(1371.6, 1541, cy, 10), 5.8, [[11.6, gBoxL], [16.5, gBox], [99, gTop]], { mu: 3.05 });
    for (var x = 1378; x < 1538; x += 9.1) R.box(x, cy - .35, 0, 1, .8, 5.8, 0, whiteW, whiteW);
    [1392, 1420, 1448, 1476, 1504].forEach(function (x2) { panelOn([x2, cy], [x2 + 4.4, cy], 0, 1, 0, 3.6, gLow, .12); });
    // the tall white pier at the corner, then the Paradise Road bridge: one glazed storey, the ribbon on V columns above it
    R.box(1549, 1951.5, 0, 16, 21.5, topAt(1549), 0, white, white);
    var by0 = 1940.6, by1 = 1962.2, bTop = 12.2;
    [[[1557, by0], [1624, by0]], [[1624, by1], [1557, by1]]].forEach(function (q) { curtain([[q[0][0], q[0][1], bTop], [q[1][0], q[1][1], bTop]], 5.8, [[9, gBoxL], [99, gBox]], { mu: 3.05 });
      var n = q[0][1] < 1950 ? -.18 : .18; R.box(1590.5, q[0][1] + n, 5, 67, .6, .9, 0, greyD, greyD); R.box(1590.5, q[0][1] + n, bTop, 67, .5, .4, 0, whiteW, whiteW);
      for (var kk = 0; kk < 6; kk++) { var xa = 1558 + kk * 11, flip = kk % 2; strut([xa, q[0][1] + n * .6, flip ? 12 : 6], [xa + 11, q[0][1] + n * .6, flip ? 6 : 12], .5, whiteW); }
      // the road passes under it: the plain box of the base map below is closed off dark over the carriageway, white at the piers
      var f = q[0][1] < 1950 ? -1 : 1; R.box(1590, q[0][1] + f * .1, 0, 36, .3, 5, 0, dark, null, true); R.box(1564, q[0][1] + f * .3, 0, 12, .8, 5, 0, white, null, true); R.box(1616, q[0][1] + f * .3, 0, 12, .8, 5, 0, white, null, true); });
    roofOn([[1557, by0], [1624, by0], [1624, by1], [1557, by1]], [], bTop + .1, 0);
    [1566, 1582, 1598].forEach(function (x3) { [1944, 1958].forEach(function (y3) { vpair(x3, y3, bTop, topAt(x3), 1.6, 0); }); });

    // 3. the atrium: glass wall 350 ft wide and 125 ft tall, the roof cantilevering 125 ft in front of it
    var VG = .245, bump = function (u) { var s = Math.sin(PI * sm(u * .5 + .25) * 2 - PI / 2); return Math.pow(Math.sin(PI * u), 2) * .9 + .1 * Math.max(0, s); };
    var gl = arch({ L: [[0, 1238, 1939], [VG, 1250.7, 1979.2], [1, 1304.5, 2097]], Rr: [[0, 1373.6, 1939.4], [VG, 1357.4, 1978.6], [1, 1310, 2097]], vg: VG, nu: 28, n1: 7, n2: 10,
      h: function (u, v) { var am = v < VG ? mix(18.6, 19, v / VG) : 19 * (1 - sm((v - VG) / (1 - VG)) * .96); return mix(21.4, 22.2, v) + am * bump(u); },
      open: function (u, v) { var w = v < VG ? .1 + .2 * sm((v / VG - .12) / .6) : .3 - .24 * (v - VG) / .34; return v > VG * .28 && v < VG + .3 && Math.abs(u - .5) < w; } });
    curtain(gl, 0, [[5.6, gLow], [11.2, gMid], [16.8, gMid], [22.4, gUp], [28, gUp], [33.6, gTop], [99, gTop]], { mu: 3.05 });
    var g0 = [1250.7, 1979.2], g1 = [1357.4, 1978.6];
    for (k = 0; k < 7; k++) { var pc = lerp(g0, g1, (k + .5) / 7), ph = gl[Math.round((k + .5) / 7 * 36)][2]; R.box(pc[0], pc[1] - .22, 5.6, 1.5, .3, ph - 5.8, 0, glow('#a9c4c8', .2), null, true); }
    panelOn(g0, g1, .3, .64, 6.4, 24.6, look(KD.LED, '#8fc4ff', 0, .85, .31), .1);   // the lobby screen seen through the glass (10,000 sq ft)
    portal([1272, 1979.2], [1338, 1978.8], 7, 5.2); letters('LAS VEGAS CONVENTION CENTER WEST HALL', [1274, 1971.8], [1336, 1971.6], 5.5, 2.3, lit);
    // glass sides of the recessed plaza
    curtain([[1229, 1945, 18.9], [1250.7, 1979.2, 18.9]], 0, [[6.2, gLow], [11, gBoxL], [99, gBox]], {}); curtain([[1357.4, 1978.6, 18.9], [1371.6, 1941.4, 18.9]], 0, [[6.2, gLow], [11, gBoxL], [99, gBox]], {});

    // 4. the meeting block: three levels, the outdoor terrace at its south end under the ribbon, four white fins on the west
    var W0 = [1167.6, 1943.5], ax = Math.atan2(223, 116), RT = 21.8, TF = 15.6, LV = 6.2;
    var fins = [[[1211.6, 2031.8], [1199.7, 2017.1]], [[1204.8, 2014.4], [1191.3, 2000.8]], [[1195.2, 1998.8], [1182.4, 1984.8]], [[1186.7, 1982.4], [1174, 1968.6]]];
    var hole = K.orient([[1198.1, 1961.6], [1205.7, 1975.7], [1205.7, 1983.2], [1214.7, 1978.4], [1208.8, 1967.6], [1220.2, 1961.5]], false);
    var blk = K.orient([[1175, 1953], [1241, 1950], [1253, 1981], [1306, 2097], [1284, 2160], [1276.1, 2147.7], [1214.5, 2031.2], [1188, 1982]], true);
    roofOn(blk, [hole], RT, ax); R.walls(hole, RT - 1.6, RT + .3, white, RT - 1.6);
    // recessed ground floor behind round columns, the glass box of level two on it, the terrace on top
    curtain([[1171, 1968, LV], [1171, 1946.6, LV], [1227, 1946, LV], [1230, 1950, LV]], 0, [[99, gLow]], { mu: 3.05 });
    R.cap(K.orient([[1167.6, 1943.5], [1227.2, 1943.1], [1250, 1979], [1240, 1996], [1190, 2000]], true), [], LV - .05, creamLo, true);
    for (k = 0; k < 7; k++) column(mix(1169, 1226, k / 6), 1944.6, .85, 0, LV, white);
    curtain([[1177.5, 1966.5, TF], [W0[0], W0[1], TF], [1227.2, 1943.1, TF], [1230.5, 1948.5, TF]], LV, [[LV + 1.5, gBox], [TF - 3.2, gBoxL], [99, gBox]], { mu: 2.4 });
    var ter = K.orient([[1167.6, 1943.5], [1227.2, 1943.1], [1249, 1979], [1230, 1990], [1184, 1984], [1175, 1968]], true);
    R.cap(ter, [], TF, paving); R.walls(K.offset(ter, .25), TF, TF + 1.1, glow('#a8c4c8', .05), TF);
    curtain([[1186, 1982, 19.4], [1216, 1986, 19.4], [1247, 1980, 19.4]], TF, [[99, gBoxL]], { mu: 3.05 });
    [[1176, 1949], [1188, 1948.6], [1200, 1948.4], [1212, 1948.2], [1224, 1948]].forEach(function (p) { vpair(p[0], p[1], TF, 19.8, 1.9, 1.2); });
    R.cap(K.orient([[1175, 1953], [1241, 1950], [1251, 1981], [1230, 1992], [1186, 1984]], true), [hole], RT - 1.9, creamHi, true);
    // the fins: a white shell that leans out as it rises and rolls over into the roof, open and glazed to the south
    fins.forEach(function (f) {
      var a = f[0], b = f[1], h = outOf(a, b), l = Math.hypot(h[0], h[1]), s = outOf(b, a), nx = -Math.abs(h[0] / l), ny = Math.abs(h[1] / l); if (s) { nx = -(a[1] - b[1]) / l; ny = (a[0] - b[0]) / l; }
      // profile in the plane across the wall: [out, height]
      var pr = [[-4.6, LV - .3], [-.4, 19.4]]; for (var q = 1; q <= 5; q++) { var an = q / 5 * PI / 2; pr.push([-.4 - 3.6 * (1 - Math.cos(an)), 19.4 + 3.4 * Math.sin(an)]); } pr.push([-11, 22.8]);
      var P = function (e, p) { return [e[0] + nx * p[0], e[1] + ny * p[0], p[1]]; };
      for (q = 0; q < pr.length - 1; q++) { face([P(a, pr[q]), P(b, pr[q]), P(b, pr[q + 1]), P(a, pr[q + 1])], q ? white : creamLo, [nx, ny, .4]);
        // the thick rolled edge seen from the south
        var e2 = [b[0] - (a[0] - b[0]) / l * 1.1, b[1] - (a[1] - b[1]) / l * 1.1], dn = [-(a[0] - b[0]), -(a[1] - b[1]), 0], ins = function (p) { return [p[0] - 1.1, p[1] - (p[1] > 19 ? 1 : 0)]; };
        face([P(e2, pr[q]), P(e2, pr[q + 1]), P(e2, ins(pr[q + 1])), P(e2, ins(pr[q]))], white, dn); face([P(b, pr[q]), P(e2, pr[q]), P(e2, pr[q + 1]), P(b, pr[q + 1])], white, [nx, ny, .4]); }
      // glass in the open end and the slot windows in the shell
      face([P(b, [-5.4, LV]), P(b, [-13, LV]), P(b, [-13, 21.6]), P(b, [-3.4, 21.6]), P(b, [-1.4, 19.2])], gBox, [-(a[0] - b[0]), -(a[1] - b[1]), 0], [[0, 0], [7.6, 0], [7.6, 15.4], [-2, 15.4], [-4, 13]]);
      for (q = 0; q < 9; q++) { var t = .1 + .8 * R.rand(), z = .15 + .7 * R.rand(), o2 = mix(pr[0][0], pr[1][0], z), hz = mix(pr[0][1], pr[1][1], z), c = lerp(a, b, t), d = lerp(a, b, t + .028), u2 = .07;
        face([P(c, [o2 + .06, hz]), P(d, [o2 + .06, hz]), P(d, [o2 + .06 + 4.2 * u2, hz + 13.5 * u2]), P(c, [o2 + .06 + 4.2 * u2, hz + 13.5 * u2])], metal, [nx, ny, 0]); }
      [.2, .75].forEach(function (t2) { var c2 = lerp(a, b, t2); column(c2[0] - nx * 5.2, c2[1] - ny * 5.2, .8, 0, LV, white); });
      R.glow(mix(a[0], b[0], .5) + nx * 5, mix(a[1], b[1], .5) + ny * 5, .35, 13, 9, Math.atan2(b[1] - a[1], b[0] - a[0]), '#fff2d8', .1);
    });
    curtain([[1213, 2029, LV], [1176, 1970, LV]], 0, [[99, gLow]], { mu: 3.05 });
    portal([1176.5, 1962], [1170.5, 1950], 6, 4.6);
    // west wall north of the fins: white bay, the ribbed grey sign wall over the truck court, a white pier, then glass
    var wa = [1276.1, 2147.7], wb = [1214.5, 2031.2], WL = function (t) { return lerp(wa, wb, t); };
    R.walls([WL(.8), wb, [1217, 2028]], 0, RT - 1.8, white, 0, 0, true); R.walls([wa, WL(.09)], 0, RT - 1.8, white, 0, 0, true);
    R.walls([WL(.09), WL(.8)], 17.2, RT - 1.8, greyD, 0, 0, true); R.walls([WL(.09), WL(.8)], 0, 6.6, dark, 0, 0, true);
    var ho = outOf(wa, wb), hl = Math.hypot(ho[0], ho[1]), wx = ho[0] / hl, wy = ho[1] / hl, off = function (p, d) { return [p[0] + wx * d, p[1] + wy * d]; }, s0 = off(WL(.09), 1.2), s1 = off(WL(.8), 1.2), wr = Math.atan2(wb[1] - wa[1], wb[0] - wa[0]);
    var smid = lerp(s0, s1, .5), sl = Math.hypot(s1[0] - s0[0], s1[1] - s0[1]);
    R.box(smid[0] - wx * .8, smid[1] - wy * .8, 6.6, sl, 1.6, 10.6, wr, look(KD.TRIM, '#fff0da', .1, 0, 0, '#a4a7ab'), whiteW);
    for (k = 1; k < 58; k++) { var rp = lerp(s0, s1, k / 58); R.box(rp[0] + wx * .05, rp[1] + wy * .05, 6.7, .3, .16, 10.3, wr, seam, null, true); }
    letters('LAS VEGAS CONVENTION CENTER', off(s0, .3), off(s1, .3), 9, 5.6, lit, 1.05);
    for (k = 0; k < 8; k++) { var dp = WL(.14 + k * .078); R.box(dp[0] + wx * .3, dp[1] + wy * .3, 1.1, 4, .5, 4.4, wr, grey, null, true); R.box(dp[0] + wx * 1, dp[1] + wy * 1, 5.9, 1, .4, .3, wr, look(KD.LIGHT, '#fff0d0', 1.4), null, true); }
    // plant on the meeting block roof: the open pen with its rows of units and the plain raised roof beside it
    var mc = [1259, 2068]; R.box(mc[0], mc[1], RT, 62, 17, 2.6, ax, whiteW, roofW);
    for (k = 0; k < 9; k++) R.box(mc[0] + Math.cos(ax) * (k - 4) * 6.4, mc[1] + Math.sin(ax) * (k - 4) * 6.4, RT + 2.6, 3.4, 11 + (k % 3) * 1.6, 1.9, ax, wall, whiteW);
    R.box(1226, 2008, RT, 34, 17, 1.9, ax, whiteW, roofW);
    // 5. the north lobby and the glazed west concourse, the ribbon falling from the meeting block to the lobby
    var WR = [[1213.5, 2302.5, 1254, 2302.5, 12.9], [1221, 2281, 1256, 2288, 12.9], [1230, 2259, 1263, 2266, 13.2], [1246, 2242, 1273, 2250, 14.2], [1259, 2214, 1282, 2221, 16.2], [1271, 2184, 1291, 2190, 18.6], [1274.5, 2163, 1293, 2160, 20.4], [1268, 2143, 1286, 2134, 21.7], [1240, 2089, 1257, 2080, 22.6], [1212, 2036, 1228, 2027, 22.9]];
    var WS = ribbon(WR, 5);
    var wtop = function (x, y) { var b = 1e9, h = 13; WS.forEach(function (r) { var d = Math.hypot((r[0] + r[2]) / 2 - x, (r[1] + r[3]) / 2 - y); if (d < b) { b = d; h = r[4]; } }); return h - DP + .1; };
    var wp = [[1251.9, 2300.4], [1220.7, 2300.8], [1219.8, 2299.6], [1228, 2279], [1235.1, 2260.1], [1237.1, 2257.8], [1251, 2250.7], [1253.2, 2248.4], [1262, 2226], [1271, 2203], [1279, 2183], [1281.4, 2169.5], [1281.2, 2162.1], [1276.1, 2147.7]].map(function (p) { return [p[0], p[1], wtop(p[0], p[1])]; });
    curtain(wp, 0, [[4.6, gLow], [9.4, gMid], [99, gUp]], { mu: 3.05 });
    portal([1224.5, 2287.5], [1230.5, 2272], 5, 4.6);
    // 6. the south ribbon over the terrace, meeting the west one at a sharp corner
    ribbon([[1156, 1932.5, 1176, 1955, 23.2], [1184, 1935, 1190, 1957, 22.7], [1212, 1937, 1215, 1960, 21.8], [1239, 1939, 1241, 1962, 21.4]], 5);
    ribbon([[1190, 1987, 1198, 1980, 22.8], [1174, 1961, 1186, 1957, 23], [1156, 1932.5, 1180, 1952, 23.2]], 4);

    // 7. grounds: the pale plaza, the drop-off lane under the great roof with its island, bollards, masts and young trees
    R.cap(K.orient([[1146, 1931.5], [1560, 1931.5], [1557, 1941.4], [1371.6, 1941.4], [1357.4, 1978.6], [1250.7, 1979.2], [1227, 1943.2], [1167.6, 1943.5], [1174, 1968.6], [1211, 2031], [1196, 2038], [1158, 1972]], true), [], .1, paving);
    var lane = [], isl = []; for (k = 0; k <= 16; k++) { var th = k / 16; lane.push([mix(1244, 1366, th), 1932 + 32 * Math.pow(Math.sin(PI * th), .55)]); } for (k = 0; k <= 16; k++) { th = k / 16; isl.push([mix(1258, 1352, th), 1932.2 + 20 * Math.pow(Math.sin(PI * th), .55)]); }
    R.cap(K.orient(lane, true), [], .14, asphalt); R.cap(K.orient(isl, true), [], .2, paving); R.cap(K.rect(1305, 1945, 66, 4.5, 0), [], .26, gravel);
    for (k = 0; k < 15; k++) R.lathe(1275 + k * 4.3, 1945 + (k % 3 - 1), [[.9, .2], [.8, .8], [.1, 1.3]], 6, look(KD.LAWN, '#56703c'));
    [1268, 1290, 1312, 1334].forEach(function (x4) { mast(x4, 1949.5); }); [[1160, 1952], [1172, 1975], [1186, 1998], [1202, 2024]].forEach(function (p) { mast(p[0] - 5, p[1] + 3); });
    bollards([[1150, 1933], [1244, 1933]], 2.6); bollards([[1366, 1933], [1556, 1933]], 2.6); bollards([[1254, 1970], [1354, 1970]], 2.6); bollards([[1262, 1934], [1348, 1934]], 2.6);
    for (k = 0; k < 9; k++) tree(1156 + k * 9.6, 1936.6 + (k % 2) * .8, 5 + (k % 3) * .7); for (k = 0; k < 19; k++) tree(1380 + k * 9.1, 1936.4, 4.6 + (k % 4) * .5);
    R.glow(1304, 1960, .4, 62, 24, 0, '#ffe2b6', .16);
    // the Loop's West station: open solar canopy by the south-west corner (place approximate)
    solar(1130, 1975, 34, 10, -.95);
  }
  function solar(x, y, w, d, rot) {
    var c = Math.cos(rot), s = Math.sin(rot); [-.32, .32].forEach(function (t) { vpair(x + c * w * t, y + s * w * t, 0, 5, -s * 2.4, c * 2.4); });
    R.box(x, y, 5, w, d, .35, rot, whiteW, pv); for (var i = 1; i < 6; i++) R.box(x + c * w * (i / 6 - .5), y + s * w * (i / 6 - .5), 5.36, .16, d, .04, rot, whiteW, whiteW);
    R.glow(x, y, .3, w * .6, d * .9, rot, '#eef4ff', .1);
  }

  /* ======================================= NORTH HALL ====================================== */
  function northHall() {
    var T0 = 14.6;   // 33 to 35 ft clear inside plus an assumed roof depth
    var n = [[1671, 1909], [1928.2, 1909], [1928.2, 2064.8], [1622.3, 2065], [1620.7, 1947.2], [1635, 1947.2], [1635, 1930.4], [1671, 1930.9]];
    box3(n, 0, T0, wall, { base: 4.4, rib: 7.6 });
    hvac(n, T0, 0); 
    // the ribbed metal walls carry staggered panels in two greys (the monorail company's picture of this hall): north and east sides
    var pA = look(KD.TRIM, '#ccd4e2', .02, 0, 0, '#8f949b'), pB = look(KD.TRIM, '#d4dae6', .03, 0, 0, '#d6d8da');
    [[[1928.2, 1909], [1928.2, 2064.8]], [[1928.2, 2064.8], [1622.3, 2065]]].forEach(function (e) {
      var a = e[0], c = e[1], l = Math.hypot(c[0] - a[0], c[1] - a[1]), at = function (q) { return [a[0] + (c[0] - a[0]) * q / l, a[1] + (c[1] - a[1]) * q / l]; };
      for (var row = 0; row < 4; row++) for (var q = 2 + (row % 2) * 4; q < l - 12;) { var w = 5 + R.rand() * 7, r = R.rand(); if (r < .42) wallQuad(R, at(q), at(q + w), 5 + row * 2.4, 5 + row * 2.4, 7.3 + row * 2.4, 7.3 + row * 2.4, 0, w, r < .26 ? pA : pB, .14); q += w; }
    });
    // small docks and food counters on the north side, freight doors 19 to 24
    [[1853.8, 14.4, 9.6], [1781, 11.6, 8.6], [1701.4, 8.8, 9.2]].forEach(function (q) { box3(K.rect(q[0], 2065 + q[1] / 2, q[2], q[1], 0), 0, 6, wall, { par: .4 }); });
    [.18, .22, .36, .58, .65, .73].forEach(function (t) { door([1928.2, 2064.8], [1622.3, 2065], t, 6, 5, 0); }); [.1, .22, .34].forEach(function (t) { door([1928.2, 1960], [1928.2, 2064.8], t + .4, 5, 5, 0); });
    // the renovated south front: glazed ground floor behind columns, the projecting glass storey, a grey panel band, the ribbon
    var y = 1902.5, x0 = 1684, x1 = 1766;
    curtain([[1671, 1908.4, 5.2], [1766, 1908.4, 5.2]], 0, [[99, gLow]], { mu: 3.05 });
    R.cap([[x0, y], [x1, y], [x1, 1909], [x0, 1909]], [], 5.2, creamHi, true);
    curtain([[x0, 1909, 11.6], [x0, y, 11.6], [x1, y, 11.6]], 5.2, [[6.6, gBox], [10.2, gBoxL], [99, gBox]], { mu: 2.4 });
    var bandTop = 16.4; R.walls([[x0, 1909], [x0, y], [x1, y]], 11.6, bandTop, grey, 11.6, 0, true); for (var k = 1; k < 27; k++) R.box(x0 + k * 3.05, y - .06, 11.7, .12, .16, bandTop - 11.8, 0, seam, null, true);
    for (k = 0; k < 8; k++) { var cx = 1690 + k * 10.4; column(cx, 1904, .75, 0, 5.2, white); }
    [1695, 1716, 1737].forEach(function (cx2) { strut([cx2, 1904, 5.2], [cx2 + 10, 1904, .2], .6, whiteW); });
    for (k = 0; k < 14; k++) R.box(1687 + k * 5.8, y - .5, 12, .5, .6, .3, 0, look(KD.LIGHT, '#ffe0b0', 1.3), null, true);
    // west end of the hall, where the bridge comes in
    curtain([[1622, 1946.6, 12], [1634.4, 1946.6, 12], [1634.4, 1929.8, 12], [1671, 1930, 12], [1671, 1909, 12]], 0, [[5.2, gLow], [99, gBox]], { mu: 3.05 });
  }
  function hvac(ring, y, seed) {
    // white roofs with rows of pale air handlers and small fans (the 2019 and 2021 aerial pictures)
    var a = R.L.plant(2, '#c9c6bb'), b = R.L.plant(1, '#a9aaa8');
    units(ring, y, 0, 27.5, 38, 4.6, 3.2, 2.3, a); units(K.offset(K.orient(ring, true), 9), y, 0, 41, 29, 2.4, 2.4, 1.7, b);
  }

  /* ====================================== CENTRAL HALL ===================================== */
  function centralHall() {
    // C3 to C5: 31 to 35 ft clear; C1 and C2: 25 ft clear; roof depths assumed
    var hi = [[1909, 1711.6], [2202.6, 1711.3], [2202.6, 1876.3], [2107.5, 1876.6], [2107.5, 1890], [1909, 1890]], lo = [[1809, 1575.4], [1886.6, 1575.4], [1886, 1639.1], [1941.1, 1639.1], [1941.2, 1661.6], [1909.2, 1661.6], [1909.2, 1909], [1809, 1909]];
    box3(hi, 0, 14.2, wall, { base: 4, rib: 9.1 }); hvac(hi, 14.2);
    box3([lo[2], lo[3], lo[4], [1886, 1661.6]], 0, 7.5, wall, { par: .5 });
    box3([[1809, 1639], [1886, 1639], [1909.2, 1661.6], [1909.2, 1909], [1809, 1909]], 0, 11.2, wall, { base: 4, rib: 9.1 }); hvac([[1812, 1642], [1886, 1642], [1905, 1664], [1905, 1838], [1812, 1838]], 11.2);
    box3([[1909, 1890], [2019.3, 1890], [2019.3, 1914.8], [1909, 1914.8]], 0, 9.5, wall, { par: .5 });
    // the two-storey meeting rooms N101 to N256 on the north side
    var mr = [[2019.3, 1876.6], [2107.5, 1876.6], [2107.9, 1956.3], [2019.3, 1956.3]]; box3(mr, 0, 12, whiteW, {}); units(mr, 12, 0, 19, 21, 4.6, 3.2, 2.2, R.L.plant(2, '#c9c6bb'));
    curtain([[2019.1, 1955, 9], [2019.1, 1915, 9]], 1, [[4.6, gLow], [99, gBox]], {});
    [.1, .3, .52, .8].forEach(function (t) { door([1909, 1711.6], [2202.6, 1711.3], t, 6, 5.2, 0); }); 
    // the concourse in front of C1 and C2: a long low glass front under a thin white roof edge
    var F = [[1800, 1846], [1801.6, 1812], [1801.6, 1778], [1796, 1758], [1788, 1740], [1779.5, 1722], [1778.5, 1690], [1778.5, 1640]], H = 8.4;
    curtain(F.map(function (p) { return [p[0], p[1], H - .9]; }).reverse().reverse(), 0, [[4.4, gLow], [99, glow('#f4e6cc', .36)]], { mu: 3.05 });
    roofOn(K.orient(F.concat([[1809.5, 1640], [1809.5, 1846]]), true), [], H, 0);
    ribbon(F.map(function (p, i) { return [p[0] - 3.4, p[1], p[0] + 3.4, p[1], H + .5]; }), 3, {});
    F.forEach(function (p, i) { if (i < F.length - 1) { var q = F[i + 1], m = lerp(p, q, .5); column(m[0] + .6, m[1], .55, 0, H - .9, whiteW); } });
    portal([1800.6, 1833], [1801.2, 1822], 4.5, 4.4); portal([1801.6, 1789], [1801.6, 1780], 4.5, 4.4); portal([1778.5, 1700], [1778.5, 1688], 4.5, 4.4);
    // bridge building over Desert Inn Road to the South Hall: meeting rooms above, the road passing under
    var bw = [[1794, 1569], [1886, 1569], [1886, 1639.5], [1794, 1639.5]];
    box3(bw, 6.2, 13.6, wall, { rib: 7.6 }); R.cap(bw, [], 6.2, greyD, true); units(bw, 13.6, 0, 24, 22, 4.6, 3.2, 2.2, R.L.plant(2, '#c9c6bb'));
    curtain([[1793.7, 1639, 12.6], [1793.7, 1569, 12.6]], 7, [[9.4, gBoxL], [99, gBox]], { mu: 3.05 });
    box3([[1794, 1627], [1886, 1627], [1886, 1639.5], [1794, 1639.5]], 0, 6.2, wallB, { roof: false, par: 0 }); box3([[1794, 1569], [1886, 1569], [1886, 1592], [1794, 1592]], 0, 6.2, wallB, { roof: false, par: 0 });
    [1800, 1822, 1844, 1866, 1882].forEach(function (x) { column(x, 1609.5, .9, 0, 6.2, whiteW); });
  }

  /* ======================================= SOUTH HALL ====================================== */
  function southHall() {
    // two levels: 25 to 30 ft clear below, 25 ft above; floor and roof depths assumed. Its east end lies outside this box.
    var T1 = 22.2, s = [[1784, 1467.4], [2202.6, 1467.4], [2202.6, 1568.3], [1784, 1569.4]];
    box3(s, 0, T1, look(KD.TRIM, '#dde2ec', .05, 0, 0, '#dfe1e3'), { base: 5, rib: 4.55 }); hvac(s, T1);              // white ribbed metal (the engineers' picture of its east end)
    R.box(1993.3, 1518, 10.7, 418.9, 101.6, .5, 0, seam, seam, true);
    // west lobby on both levels, glazed; the round one-storey food court at its foot
    box3([[1768, 1504], [1785, 1504], [1785, 1561], [1766.7, 1560.8]], 0, 17, whiteW, {});
    curtain([[1766.5, 1560, 16], [1769.8, 1504.5, 16]], 0, [[5, gLow], [10.6, gBoxL], [99, gBox]], { mu: 3.05 });
    var rd = [[1785, 1467], [1785, 1505.8], [1762.9, 1505.8], [1757, 1504.2], [1750.2, 1499.1], [1747.8, 1495.2], [1746.2, 1491.3], [1746, 1483.3], [1749, 1475.8], [1751.7, 1472.8], [1757.1, 1469.2], [1762.6, 1467.7]];
    box3(rd, 0, 7.6, whiteW, { par: .5 }); curtain(rd.slice(3).map(function (p) { return [p[0] - .2, p[1], 5.6]; }), 1, [[99, gLow]], { mu: 3.05 });
    // the truck docks on both levels along the south side
    box3([[1806.2, 1458.7], [1924.2, 1459.2], [1924.2, 1467.5], [1806.2, 1467.5]], 0, 18, wallB, {}); for (var i = 0; i < 10; i++) { door([1806.2, 1458.7], [1924.2, 1459.2], (i + .7) / 10.6, 4.4, 4.8, 1); door([1806.2, 1458.7], [1924.2, 1459.2], (i + .7) / 10.6, 4.4, 4.8, 11.4); }
    box3([[2142.4, 1458.4], [2179.6, 1458.3], [2179.6, 1467.4], [2142.4, 1467.4]], 0, 12, wallB, {});
  }

  /* ================================= THE GRAND LOBBY (2026) ================================ */
  function grandLobby() {
    var A = [1766, 1906], B = [1800, 1846], VG = .3;
    // body behind the glass
    box3([A, [1800.4, 1846], [1850, 1846], [1850, 1909], [1766, 1909]], 0, 13, whiteW, { par: 0 });
    // ribbon peak about 29 m (assumed from the proportions in the authority's pictures); it falls to the low concourse on the south
    var pk = function (u) { var l = mix(19.6, 9, sm((u - .45) / .55)), b = Math.pow(Math.sin(PI * Math.min(1, Math.pow(u, 1.12))), 1.7); return l + (29 - mix(19.6, 9, sm(.1 / .55))) * b; };
    var gl = arch({ L: [[0, 1757, 1893], [VG, A[0], A[1]], [1, 1807, 1927]], Rr: [[0, 1784, 1838], [VG, B[0], B[1]], [1, 1836, 1877]], out: [-9, -5.2], vg: VG, nu: 26, n1: 6, n2: 7,
      h: function (u, v) { return v <= VG ? pk(u) : mix(pk(u), mix(15, 11.9, sm(u)), sm((v - VG) / (1 - VG))); },
      open: function (u, v) { return v > VG * .55 && v < VG + .28 && u > .2 && u < .82; } });
    curtain(gl, 0, [[5, gLow], [10, gMid], [15, gMid], [20, gUp], [99, gTop]], { mu: 2.4 });
    // the 75 x 42 ft screen in the lobby and the two smaller ones, as they show through the glass
    panelOn(A, B, .3, .62, 6.2, 18.4, look(KD.LED, '#58d8de', 0, .8, .62), .12); panelOn(A, B, .12, .21, 6.6, 12.5, look(KD.LIGHT, '#3fc4cc', .5), .12); panelOn(A, B, .76, .87, 5.6, 9.8, look(KD.LIGHT, '#3fc4cc', .5), .12);
    var pa = lerp(A, B, .2), pb = lerp(A, B, .78); portal(pa, pb, 6, 5); var n = outOf(A, B), nl = Math.hypot(n[0], n[1]), nx = n[0] / nl * 6.1, ny = n[1] / nl * 6.1; letters('LAS VEGAS CONVENTION CENTER', [pa[0] + nx, pa[1] + ny], [pb[0] + nx, pb[1] + ny], 5.3, 2, lit);
    // forecourt: pale walk along the glass, bollards, the gravel island and crossing in the drive
    R.cap(K.orient([[1684, 1899], [1752, 1899], [1786, 1840], [1790, 1778], [1770, 1722], [1770, 1640], [1779, 1640], [1779.5, 1722], [1801.6, 1778], [1800, 1846], A, [1766, 1909], [1684, 1909]], true), [], .1, paving);
    bollards([[1686, 1900.5], [1751, 1900.5], [1785, 1841], [1789, 1780]], 2.5);
    [[1748, 1896], [1766, 1868], [1782, 1838], [1786, 1790]].forEach(function (p) { mast(p[0], p[1]); });
    R.cap(K.orient([[1733, 1887], [1740, 1884], [1762, 1848], [1763, 1838], [1757, 1838], [1750, 1850], [1731, 1880]], true), [], .13, gravel);
    for (var i = 0; i < 9; i++) { var c = lerp([1752, 1880], [1757, 1871.6], i / 8); R.cap(K.rect(c[0] - 1, c[1] - 1, 9.5, .6, Math.atan2(5.2, 9)), [], .15, paint); }
    R.glow(1770, 1868, .4, 34, 15, Math.atan2(-60, 34), '#ffe2b6', .15);
    // the Loop's Central station kiosk under its flat roof (the roof slab itself is in the base map) and the solar canopy by it
    R.box(1783, 1802, 0, 12, 14, 4.4, 0, look(KD.TRIM, '#dfe6f4', .03, 0, 0, '#3c4650'), null, true); curtain([[1776.8, 1808, 4], [1776.8, 1796, 4]], 0, [[99, gLow]], { mu: 2.4 });
    solar(1739, 1827, 16, 9, PI / 2);
  }
};

/* ========================================================================================== */
/*  WESTGATE: cream three-wing tower with a bright sign band at the top, low podium and pool.  */
/* ========================================================================================== */
SR.builders['westgate'] = function (ctx) {
  var col = ctx.place.color || '#e6d4a0';
  var R = K.begin(ctx, { color: col });
  var casino = pick(R, 1850, 2150, isKind('casino'));
  var tower = pick(R, 1895, 2349, isKind('hotel'));
  var deck = [[1930, 2234], [2006, 2234], [2006, 2283], [1930, 2283]];
  if (tower && tower.kind === 'hotel') {
    // the resort's own picture: narrow white fins from the podium to a white cornice, dark glass between, one more window storey
    // above the cornice, a white roof edge; the name in gold letters on the roof where the wings meet, facing west
    var wt = tower.t, Lw = R.facade('stone', { H: wt, crown: 0, lit: 'blank', fb: casino ? casino.t : 10, albedo: '#e9e6de', light: '#fff6e6', wash: .8 });
    R.mass(tower, { facade: 'glass', albedo: '#2a323c', coat: .1, light: '#fff0d8', crown: 0, lit: .28, parapet: 1.1, cornice: { h: 1.6, out: .9, k: .12 }, plant: .5, helipad: false });
    piers(R, tower.o, (casino ? casino.t : 10) - .5, wt - 9, { pitch: 5.2, w: 1.7, out: .9, L: Lw });
    ledge(R, tower.o, wt - 9, 3, 1.2, R.L.trim(.1, '#fff6e6', '#e9e6de')); ledge(R, tower.o, wt - 1.6, 3, 1, R.L.trim(.1, '#fff6e6', '#e9e6de'));
    R.roofClear = [[1866, 2315, 19]];
    R.roofSign(1866, 2315, wt + 2.2, Math.atan2(-26, -15), 34, 7.5, { name: 'Westgate', color: '#ffd84a', k: 1.5 });
    R.floods(tower.o, (casino ? casino.t : 10) + .05, { off: 1.3 });
  }
  if (casino) {
    R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, clear: [[1895, 2349, 70], [1962, 2256, 40]] });
    if (deck.every(function (p) { return K.inRing(p, casino.o); })) {
      // a free-form lagoon among palms with blue umbrellas and a row of white cabanas (the resort's own picture)
      var dy = casino.t + .08, pl = []; for (var i = 0; i < 26; i++) { var a = i / 26 * TAU, rr = 1 + .22 * Math.sin(2 * a + .6) + .12 * Math.sin(3 * a); pl.push([1967 + 24 * rr * Math.cos(a), 2260 + 11 * rr * Math.sin(a)]); }
      R.deck(deck, [], dy, .012); R.pool(pl, dy); R.loungers(pl, dy); R.cabanas(1938, 2238, 0, 10, dy);
      [[1937, 2274], [1950, 2279], [1976, 2279], [1996, 2276], [2001, 2262], [1998, 2246]].forEach(function (q) { R.cyl(q[0], q[1], .12, dy, dy + 2.6, 5, R.L.trim(.03, '#fff')); R.cone(q[0], q[1], 3, dy + 2.6, 1.1, R.L.canvas('#3f86d8', .06), 8); });
    }
  }
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  helpers                                                                                    */
/* ========================================================================================== */

/* ---- pylon via the kit, position recorded for checking ---- */
function pylon(R, x, y, rot, o) { return R.pylon(x, y, rot, o); }
/* ---- thin lit floor bands a hair proud of a facade, every step metres ---- */
function floorBands(R, ring, y0, y1, step, h, L) { var out = K.offset(ring, -.16); for (var y = y0; y < y1; y += step) R.walls(out, y, y + h, L, y); }

function mixPt(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
/* ---- a red portal frame round a tall glass front, standing d metres proud of a wall a to c ---- */
function gate(R, a, c, h, d, L) {
  var l = Math.hypot(c[0] - a[0], c[1] - a[1]), rot = Math.atan2(c[1] - a[1], c[0] - a[0]), ex = Math.cos(rot), ey = Math.sin(rot), nx = ey, ny = -ex, m = mixPt(a, c, .5), o = d / 2;
  [-1, 1].forEach(function (g) { R.box(m[0] + ex * g * (l / 2 - .9) + nx * o, m[1] + ey * g * (l / 2 - .9) + ny * o, 0, 1.8, d, h, rot, L, L); });
  R.box(m[0] + nx * o, m[1] + ny * o, h - 1.9, l, d, 1.9, rot, L, L);
  R.walls([[a[0] + nx * .5, a[1] + ny * .5], [c[0] + nx * .5, c[1] + ny * .5]], 0, h - 1.9, R.facade('glass', { H: 40, crown: 0, lit: .75, fb: 0, albedo: '#3a4148' }), 0, 0, true);
}
/* ---- Circus Circus: the arched entrance canopy, red and cream with rows of bulbs (the entrance photograph of 2022) ---- */
function circusCanopy(R, a, c) {
  var l = Math.hypot(c[0] - a[0], c[1] - a[1]), ex = (c[0] - a[0]) / l, ey = (c[1] - a[1]) / l, nx = ey, ny = -ex, D = 17, m = mixPt(a, c, .5), hw = 21, N = 12, rot = Math.atan2(ey, ex);
  var P = function (u, v) { return [m[0] + ex * u + nx * v, m[1] + ey * u + ny * v]; }, up = function (u) { return 5 + 3.6 * (1 - u * u / (hw * hw)); };
  var Lr = R.L.light('#e2342a', .62), Lw = R.L.light('#ffe6bc', 1), Lu = R.L.light('#ffd59a', .6), Lt = [R.L.canvas('#d8453c', .1), R.L.canvas('#f3e9dc', .12)];
  for (var i = 0; i < N; i++) {
    var u0 = -hw + i * 2 * hw / N, u1 = u0 + 2 * hw / N, h0 = up(u0), h1 = up(u1), A = P(u0, D), B = P(u1, D), A0 = P(u0, 0), B0 = P(u1, 0);
    wallQuad(R, A, B, h0, h1, h1 + .7, h0 + .7, 0, 1, Lw, 0); wallQuad(R, A, B, h0 + .7, h1 + .7, h1 + 2.5, h0 + 2.5, 0, 1, Lr, 0); wallQuad(R, A, B, h0 + 2.5, h1 + 2.5, h1 + 2.9, h0 + 2.9, 0, 1, Lw, 0);
    R.facePoly([[A, h0 + 2.9], [B, h1 + 2.9], [B0, h1 + 5.4], [A0, h0 + 5.4]], Lt[i % 2]);
    // the bulb-lit underside faces down
    var M = R.M, q = [[A, h0], [B, h1], [B0, h1], [A0, h0]].map(function (g) { return M.v(g[0][0], g[1], g[0][1], 0, -1, 0, 0, 0, Lu); }); M.quad(q[0], q[1], q[2], q[3], 0, -1, 0);
  }
  [-1, 1].forEach(function (g) { var S = g > 0 ? [P(hw, D), P(hw, 0)] : [P(-hw, 0), P(-hw, D)]; R.walls(S, up(hw), up(hw) + 2.9, Lr, 0, 0, true); [D - 1.2, 3].forEach(function (v) { var p = P(g * (hw - 1.4), v); R.box(p[0], p[1], 0, 1.6, 1.6, up(hw) + 1, rot, R.L.trim(.2, '#ffd9a0', '#e8dcc8')); }); });
  var s = P(0, D); signAt(R, s[0], s[1], up(0) + 2.7, 3.4, 22, rot, 'Circus Circus', '#ff5a40', 1.5, .25);
  var q2 = P(0, D * .6); R.glow(q2[0], q2[1], .3, hw + 4, D, rot, '#ffd090', .16);
}
/* ---- its roadside sign: a clown over a name panel and a screen, a round lollipop held high. Plain flat shapes in the photograph's colours ---- */
function clownSign(R, x, y, rot) {
  var Lc = R.L.trim(.03, '#c8c8d0', '#2a2230'), red = R.L.light('#ff4a2c', .8), cream = R.L.light('#ffe9d2', .8), white = R.L.light('#fff6ea', .95), blue = R.L.light('#2c48c4', .5), yel = R.L.light('#ffc23c', .85), dk = R.L.light('#1a1020', .3), pink = R.L.light('#ff9a8c', .7);
  R.box(x, y, 0, 8, 2, 5, rot, Lc, Lc); R.box(x, y, 5, 13.4, 2.4, 19.6, rot, Lc, Lc);
  R.box(x, y, 24.6, 4, 1.4, 5, rot, Lc, Lc);
  [0, PI].forEach(function (g) {
    var r = rot + g, f = function (pts, k, L) { flat(R, x, y, r, pts, 1.2 + .22 * k, L); }, sd = g ? -1 : 1;     // the lollipop is on the same side of the sign seen from either face
    f([[-6.4, 7], [6.4, 7], [6.4, 16.4], [-6.4, 16.4]], 1, R.L.led(0, '#fff', 1)); f([[-6.7, 16.8], [6.7, 16.8], [6.7, 23.4], [-6.7, 23.4]], 1, blue);
    f(disc(-3.6, 4.2, 3.4, 14, .5), 2, white); f(disc(3.6, 4.2, 3.4, 14, .5), 2, white);                                       // the big shoes
    f(disc(0, 24.6, 5.4, 18, .42), 2, white);                                                                                  // the ruff
    [-1, 1].forEach(function (q) { f(disc(q * 3.5, 29.4, 2.2, 14), 2, red); });                                               // red hair
    f(disc(0, 28.8, 3.4, 20), 3, cream); f([[-2, 31.6], [2, 31.6], [0, 37]], 4, yel); f([[-1.45, 33], [1.45, 33], [1.05, 34.1], [-1.05, 34.1]], 5, red);
    [-1, 1].forEach(function (q) { f(disc(q * 1.25, 29.8, .62, 10, 1.3), 4, dk); f(disc(q * 2, 27.9, .7, 10), 4, pink); });
    f([[-1.8, 27.6], [-1, 26.7], [0, 26.4], [1, 26.7], [1.8, 27.6], [0, 27.2]].slice(0, 5), 4, red); f(disc(0, 28.6, .85, 12), 5, red);
    f([[sd * 6.4 - .25, 25], [sd * 6.4 + .25, 25], [sd * 6.4 + .25, 33], [sd * 6.4 - .25, 33]], 1, white); f(disc(sd * 6.4, 26.4, 1.5, 12), 3, white);
    f(disc(sd * 6.4, 35.4, 3.1, 24), 2, white); f(disc(sd * 6.4, 35.4, 2.7, 24), 3, red);
    for (var i = 0; i < 6; i++) { var a = i / 6 * TAU; f([[sd * 6.4, 35.4], [sd * 6.4 + Math.cos(a) * 2.6, 35.4 + Math.sin(a) * 2.6], [sd * 6.4 + Math.cos(a + .5) * 2.6, 35.4 + Math.sin(a + .5) * 2.6]], 4, white); }
    signAt(R, x, y, 18.3, 3.4, 12.6, r, 'Circus Circus', '#e8f0ff', 1.6, 1.75);
  });
  R.glow(x, y, .4, 15, 10, rot, '#ffd8c0', .08);
}
/* ---- a small round tree for roof gardens ---- */
function roofTree(R, x, y, y0, r, L) { R.lathe(x, y, [[.2, y0], [r, y0 + r * .9], [r * .75, y0 + r * 1.9], [.05, y0 + r * 2.4]], 6, L, r); }
/* ---- added parts draw their own random numbers, so what the block drew before (roof shades, plant) stays as it was ---- */
function quiet(R, fn) { var keep = R.rand, a = 7919; R.rand = function () { a = (a * 16807) % 2147483647; return a / 2147483647; }; try { fn(); } finally { R.rand = keep; } }
/* ---- lit rooms as small pale panes, a share of the bays on every floor. For towers whose glass draws none itself: fb 400 puts the kit's
   rooms out of reach, and a ground counted 400 m under the roof keeps the kit's far-off glow at its lowest ---- */
function roomLights(R, ring, y0, y1, fl, share, cols) {
  var L = cols.map(function (c, i) { return R.L.light(c, i ? .62 : .75); }), n = ring.length;
  for (var i = 0; i < n; i++) { var a = ring[i], c = ring[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]), m = Math.floor(l / 4.2); if (!m) continue;
    for (var y = y0; y < y1; y += fl) for (var k = 0; k < m; k++) { if (R.rand() > share) continue; var q = (k + .5) / m, w = 1.25 / l, h = 1.7; wallQuad(R, mixPt(a, c, q - w), mixPt(a, c, q + w), y, y, y + h, y + h, 0, 1, L[Math.floor(R.rand() * L.length)], .3); } }
}
/* ---- the Sahara's tall white sign: a black panel with the gold three-line S, a white cap and foot with the name (the authority's 2025 picture) ---- */
function saharaSign(R, x, y, rot) {
  var Lw = R.L.trim(.24, '#fff4ea', '#efeeec'), Lk = R.L.trim(.004, '#c8c8d0', '#121214'), w = 7.8;
  R.box(x, y, 0, w, 1.9, 11.5, rot, Lw, Lw); R.box(x, y, 11.5, w, 1.9, 14.9, rot, Lk, Lk); R.box(x, y, 26.4, w, 1.9, 2.4, rot, Lw, Lw);
  var r = 1.75, a = 1.742 * r, H = 19, th = .17, N = 9, A1 = 215 / 180 * PI;
  [0, PI].forEach(function (g) {
    [-.62, 0, .62].forEach(function (k) {
      var line = function (e) { var o = [], i, t; for (i = 0; i <= N; i++) { t = A1 * i / N; o.push([(r + k + e) * Math.cos(t), H + a + (r + k + e) * Math.sin(t)]); }
        for (i = 0; i <= N; i++) { t = (35 - 215 * i / N) / 180 * PI; o.push([(r - k - e) * Math.cos(t), H - a + (r - k - e) * Math.sin(t)]); } return o; };
      var i1 = line(-th), i2 = line(th); for (var j = 0; j < i1.length - 1; j++) flat(R, x, y, rot + g, [i1[j], i2[j], i2[j + 1], i1[j + 1]], 1.15, R.L.light(j < N ? '#f6e2b4' : '#e0a860', .85)); });
    signAt(R, x, y, 26.75, 1.7, 6.8, rot + g, 'Sahara', '#c89a4c', 1.2, 1.1); signAt(R, x, y, 6.6, 1.3, 5, rot + g, 'Sahara', '#c89a4c', 1.1, 1.1);
  });
  R.glow(x, y, .4, 11, 7, rot, '#ffe8d0', .07);
}
/* ---- gold mirror glass: brighter at the foot, the narrow returns of the notched corners in dark bronze ---- */
function goldSkin(R, ring, y0, y1) {
  var n = ring.length, ys = [y0, y0 + (y1 - y0) * .35, y1], hx = ['#ffce88', '#ffcd98', '#ffc8a4'], kk = [.5, .4, .33];
  for (var i = 0; i < n; i++) {
    var a = ring[i], c = ring[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < .05) continue; var f = l < 3 ? .3 : l < 12 ? .86 : 1;
    var nx = (c[1] - a[1]) / l, ny = -(c[0] - a[0]) / l, M = R.M;
    for (var k = 0; k < 2; k++) { var L0 = R.L.trim(kk[k] * f, hx[k], '#f3dfae'), L1 = R.L.trim(kk[k + 1] * f, hx[k + 1], '#f1dcb6');
      M.quad(M.v(a[0], ys[k], a[1], nx, 0, -ny, 0, 0, L0), M.v(c[0], ys[k], c[1], nx, 0, -ny, l, 0, L0), M.v(c[0], ys[k + 1], c[1], nx, 0, -ny, l, 1, L1), M.v(a[0], ys[k + 1], a[1], nx, 0, -ny, 0, 1, L1), nx, 0, -ny); }
  }
}
/* ---- one flat shape on a sign's face: pts in metres [along, up] from the sign's foot, counter-clockwise, set out metres off its middle ---- */
function flat(R, x, y, rot, pts, out, L) {
  var c = Math.cos(rot), s = Math.sin(rot); R.facePoly(pts.map(function (p) { return [[x + c * p[0] + s * out, y + s * p[0] - c * out], p[1]]; }), L);
}
function disc(u, h, r, n, sq) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * TAU; o.push([u + Math.cos(a) * r, h + Math.sin(a) * r * (sq || 1)]); } return o; }
function bar(u, h, w, t) { return [[u - w / 2, h], [u + w / 2, h], [u + w / 2, h + t], [u - w / 2, h + t]]; }
/* ---- one wall quad between two ground points with its own height at each end; v runs in true height ---- */
function wallQuad(R, a, c, ya, yc, yc2, ya2, u0, u1, L, out) {
  var dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, o = out || 0, M = R.M;
  M.quad(M.v(a[0] + nx * o, ya, a[1] + ny * o, nx, 0, -ny, u0, ya, L), M.v(c[0] + nx * o, yc, c[1] + ny * o, nx, 0, -ny, u1, yc, L), M.v(c[0] + nx * o, yc2, c[1] + ny * o, nx, 0, -ny, u1, yc2, L), M.v(a[0] + nx * o, ya2, a[1] + ny * o, nx, 0, -ny, u0, ya2, L), nx, 0, -ny);
}
/* ---- projecting ledge round a ring: face and top ---- */
function ledge(R, ring, y, h, out, L) { var o = K.offset(ring, -out); R.walls(o, y, y + h, L, y); R.band(o, ring, y + h, y + h, L); }
/* ---- piers standing proud of a wall, evenly spaced on every side of a ring, half piers at the corners ---- */
function piers(R, ring, y0, y1, o) {
  var n = ring.length, U = 0;
  for (var i = 0; i < n; i++) {
    var a = ring[i], c = ring[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < .8) { U += l; continue; }
    var ex = dx / l, ey = dy / l, nx = ey, ny = -ex, m = Math.max(1, Math.round(l / o.pitch)), P = function (u, v) { return [a[0] + ex * u + nx * v, a[1] + ey * u + ny * v]; };
    if (o.solid && l < o.solid) { R.walls([P(0, o.out), P(l, o.out)], y0, o.solidTop || y1, o.L, 0, U, true); U += l; continue; }
    for (var k = 0; k <= m; k++) {
      var q = k * l / m, u0 = Math.max(0, q - o.w / 2), u1 = Math.min(l, q + o.w / 2); if (u1 - u0 < .3) continue;
      R.walls([P(u0, 0), P(u0, o.out), P(u1, o.out), P(u1, 0)], y0, y1, o.L, 0, U + u0, true);
      if (o.arch && k < m) { var v0 = q + o.w / 2, v1 = (k + 1) * l / m - o.w / 2, r = (v1 - v0) / 2, z = o.out * .6; if (r > .5) {
        R.facePoly([[P(v0, z), y1], [P(v0, z), y1 - r], [P(v0 + r * .3, z), y1 - r * .3], [P(v0 + r, z), y1]], o.L); R.facePoly([[P(v1, z), y1], [P(v1 - r, z), y1], [P(v1 - r * .3, z), y1 - r * .3], [P(v1, z), y1 - r]], o.L); } }
    }
    U += l;
  }
}
/* ---- the Venetian and the Palazzo: bronze glass strips behind pale stone piers, cornice lines, frieze, flat roof ---- */
function stripTower(R, fp, o) {
  var t = fp.t, f0 = t - o.frieze, a0 = f0 - (o.arcade || 0), Ls = R.facade('stone', { H: t, crown: o.arcade ? 0 : 8, lit: 'blank', fb: o.fb, wash: 1.15 }), Lt = R.L.trim(.26, '#ffdca8', R.mat.stone);
  R.mass(fp, { facade: 'glass', top: f0, albedo: '#37302a', light: '#ffd9a8', coat: .1, crown: 0, lit: .3, parapet: 0, roof: 'none' });
  piers(R, fp.o, o.fb - .5, o.arcade ? a0 : f0, { pitch: o.pitch, w: o.w, out: .8, L: Ls });
  if (o.arcade) { ledge(R, fp.o, a0 - .6, 1.6, 1.3, Lt); piers(R, fp.o, a0 + 1, f0, { pitch: o.pitch, w: o.w, out: .8, L: Ls, arch: true }); }
  (o.bands || []).forEach(function (y) { ledge(R, fp.o, y, 1.3, 1.3, Lt); });
  R.mass(fp, { ring: K.offset(fp.o, -.8), facade: 'stone', base: f0, top: t, crown: 0, lit: 'blank', parapet: 1.1, cornice: { h: 1.6, out: 1.3, k: .34 }, plant: .5, helipad: false });
}
/* ---- the halted condominium tower on the Boulevard between the Venetian and the Palazzo ---- */
function wrappedTower(R, col) {
  var pod = [[168, 888], [158, 873], [178, 862.5], [262, 862.5], [262, 916], [188, 919]], up = [[184, 868], [256, 868], [256, 911], [196, 913]];
  var Lb = R.facade('glass', { H: 38, crown: 0, lit: .12, coat: .1, albedo: '#34363a' }), Ls = R.facade('stone', { H: 38, crown: 0, lit: 'blank', wash: 1 }), Lt = R.L.trim(.2, '#ffdca8', R.mat.stone);
  R.walls(pod, 0, 38, Lb, 0); piers(R, pod, 0, 33, { pitch: 8.5, w: 4.6, out: .8, L: Ls }); R.walls(K.offset(pod, -.8), 33, 38, Ls, 0); ledge(R, pod, 33, 1, 1.4, Lt); ledge(R, pod, 37, 1.2, 1.8, Lt); R.cap(K.offset(pod, -.8), [], 38, R.L.roof(.4));
  // the printed wrap: flat beige cloth, tall arched windows drawn on it
  var Lw = R.L.trim(.05, '#ffe6c4', '#c2ab8c'), Lg = R.L.trim(.006, '#c8d0e0', '#4c5058');
  R.walls(up, 38, 75, Lw, 38); R.cap(up, [], 75, R.L.roof(.7)); piers(R, up, 45, 69, { pitch: 9, w: 5.2, out: .12, L: Lw });
  for (var i = 0; i < 4; i++) { var a = up[i], c = up[(i + 1) % 4], l = Math.hypot(c[0] - a[0], c[1] - a[1]), ex = (c[0] - a[0]) / l, ey = (c[1] - a[1]) / l, m = Math.round(l / 9), W = 1.9, P = function (u) { return [a[0] + ex * u + ey * .1, a[1] + ey * u - ex * .1]; };
    for (var k = 0; k < m; k++) { var q = (k + .5) * l / m; R.facePoly([[P(q - W), 48], [P(q + W), 48], [P(q + W), 64], [P(q + W * .6), 66.6], [P(q), 67.6], [P(q - W * .6), 66.6], [P(q - W), 64]], Lg); R.facePoly([[P(q - W), 40.5], [P(q + W), 40.5], [P(q + W), 44], [P(q), 45.4], [P(q - W), 44]], Lg); } }
  ledge(R, up, 46, .5, .3, R.L.trim(.05, '#ffe6c4', '#e2d6c2')); ledge(R, up, 74, .8, .3, R.L.trim(.05, '#ffe6c4', '#e2d6c2'));
  [[205, 890, 2.3], [242, 886, .7]].forEach(function (q) { luffer(R, q[0], q[1], 75, 104, 34, q[2]); });
}
/* ---- a red crane with a raised jib ---- */
function luffer(R, x, y, y0, y1, jib, rot) {
  var c = Math.cos(rot), s = Math.sin(rot), L = R.L.trim(.02, '#ffb0a0', '#a8282a'), D = R.L.trim(.01, '#c8c8d0', '#6a6a6e');
  R.box(x, y, y0, 1.9, 1.9, y1 - y0, rot, L, L); R.box(x - c * 3, y - s * 3, y1, 8, 2.6, 2.2, rot, L, L); R.box(x - c * 7, y - s * 7, y1 - 1.5, 2.4, 3, 3, rot, D, D);
  var X = x + c * jib * .55, Y = y + s * jib * .55, Z = y1 + jib * .84, w = .7;
  [1, -1].forEach(function (g) { var ox = -s * w * g, oy = c * w * g; R.facePoly(g > 0 ? [[[x + ox, y + oy], y1 + 1.4], [[X + ox, Y + oy], Z - .5], [[X + ox, Y + oy], Z + .5], [[x + ox, y + oy], y1 + 2.8]] : [[[X + ox, Y + oy], Z - .5], [[x + ox, y + oy], y1 + 1.4], [[x + ox, y + oy], y1 + 2.8], [[X + ox, Y + oy], Z + .5]], L); });
  R.facePoly([[[x - s * w, y + c * w], y1 + 2.8], [[X - s * w, Y + c * w], Z + .5], [[X + s * w, Y - c * w], Z + .5], [[x + s * w, y - c * w], y1 + 2.8]], L);
}
/* ---- a name from the shared atlas on a wall, centred at a point, facing the right of rot ---- */
function signAt(R, x, y, y0, h, maxW, rot, text, color, k, out) {
  if (K.noSignText && K.noSignText[R.place.id]) return;
  if (window.VX && VX.LITE && /^(Conrad|Hilton|Circus|Treasure|Island)$/.test(text)) return;       // phones: the smaller name atlas keeps its room
  var uv = K.nameUV(text); if (uv.blank) return; var w = Math.min(maxW, h * uv.aspect); h = w / uv.aspect; quadUV(R, x, y, y0, w, h, rot, uv, R.L.sign(color || '#fff4e2', k || 1.5), out || .35);
}
function quadUV(R, x, y, y0, w, h, rot, uv, L, out) {
  var c = Math.cos(rot), s = Math.sin(rot), nx = s, ny = -c, px = x + nx * out, py = y + ny * out, hw = w / 2, M = R.M;
  M.quad(M.v(px - c * hw, y0, py - s * hw, nx, 0, -ny, uv.u0, uv.v0, L), M.v(px + c * hw, y0, py + s * hw, nx, 0, -ny, uv.u1, uv.v0, L), M.v(px + c * hw, y0 + h, py + s * hw, nx, 0, -ny, uv.u1, uv.v1, L), M.v(px - c * hw, y0 + h, py - s * hw, nx, 0, -ny, uv.u0, uv.v1, L), nx, 0, -ny);
}
/* ---- a name running down a wall, letters upright, cut out of the one name in the atlas so it costs no extra room there ---- */
function signDown(R, x, y, yTop, h, rot, text) {
  if (window.VX && VX.LITE) return; var uv = K.nameUV(text); if (uv.blank) return; var n = text.length, L = R.L.sign('#fff4e2', 1.5), g = document.createElement('canvas').getContext('2d'); g.font = '500 64px "Helvetica Neue", Helvetica, Arial, sans-serif';
  var ws = text.split('').map(function (q) { return g.measureText(q).width; }), sp = 64 * .16, tot = ws.reduce(function (a, b) { return a + b; }, 0) + sp * (n - 1), pad = 12, full = tot + 2 * pad, at = pad;
  ws.forEach(function (w, i) { var a = (at - sp * .35) / full, b = (at + w + sp * .35) / full, du = uv.u1 - uv.u0, cell = { u0: uv.u0 + du * a, u1: uv.u0 + du * b, v0: uv.v0, v1: uv.v1 }; quadUV(R, x, y, yTop - (i + 1) * h, h * (w + sp * .7) / 80, h, rot, cell, L, .35); at += w + sp; });
}
function edgeStrip(x, y, rot, w) { var c = Math.cos(rot), s = Math.sin(rot); return [[x - c * w / 2, y - s * w / 2], [x + c * w / 2, y + s * w / 2]]; }
function glassDrum(R) { return R.L.trim(.34, '#cfd4ff', '#c8ccd8'); }

/* ---- footprint under a point that passes a filter (tallest), else the nearest such centroid within 40 m ---- */
function pick(R, x, y, ok) {
  var best = null, bd = 40;
  R.fps.forEach(function (f) { if (R.used[f.i] || (ok && !ok(f))) return; if (K.inRing([x, y], f.o) && !f.h.some(function (h) { return K.inRing([x, y], h); })) { if (!best || f.t > best.t) best = f; } });
  if (best) return best;
  R.fps.forEach(function (f) { if (R.used[f.i] || (ok && !ok(f))) return; var d = Math.hypot(f.c[0] - x, f.c[1] - y); if (d < bd) { bd = d; best = f; } });
  return best;
}
function isKind(k) { return function (f) { return f.kind === k; }; }

/* ---- water: each small water body (pool, canal, pond) belongs to the place whose footprint holds it,
   else to the place with the nearest footprint within 45 m. Computed once per data object. ---- */
var WCACHE = null;
function waterOf(data, id) {
  if (!WCACHE || WCACHE.data !== data) WCACHE = { data: data, by: ownWater(data) };
  return WCACHE.by[id] || [];
}
function ownWater(data) {
  var by = {}, bl = [];
  (data.buildings || []).forEach(function (b) {
    if (!b || !b.place || !b.p || b.p.length < 3) return; var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    b.p.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    bl.push({ b: b, bb: [x0, y0, x1, y1] });
  });
  (data.water || []).forEach(function (w) {
    var ring = K.clean(w.p); if (!ring) return; var A = K.area(ring);
    if (A >= 4000 && !/pool/i.test(w.name || '')) return;
    var c = K.centroid(ring), owner = null, top = -1, bd = 45;
    bl.forEach(function (e) {
      var bb = e.bb; if (c[0] < bb[0] - 45 || c[0] > bb[2] + 45 || c[1] < bb[1] - 45 || c[1] > bb[3] + 45) return;
      var b = e.b;
      if (K.inRing(c, b.p) && !(b.holes || []).some(function (h) { return K.inRing(c, h); })) { if (b.h > top) { top = b.h; owner = b.place; } return; }
      if (top < 0) { var d = ringDist(c, b.p); if (d < bd) { bd = d; owner = b.place; } }
    });
    if (owner) (by[owner] = by[owner] || []).push({ ring: K.orient(ring, true), c: c, A: A, name: w.name || '' });
  });
  return by;
}
function ringDist(c, r) {
  var best = 1e9;
  for (var i = 0; i < r.length; i++) { var a = r[i], b = r[(i + 1) % r.length]; best = Math.min(best, segDist(c[0], c[1], a, b).d); }
  return best;
}
function segDist(x, y, a, b) {
  var dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L > 1e-9 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0;
  var qx = a[0] + t * dx, qy = a[1] + t * dy; return { d: Math.hypot(x - qx, y - qy), q: [qx, qy], ang: Math.atan2(dy, dx) };
}
/* draw a list of water bodies; f(w) -> null (skip) or {y, color, k, coping, halo, deck: margin|undefined, loungers} */
function drawWater(R, list, f) {
  list.forEach(function (w) {
    var o = f(w); if (!o) return;
    if (o.deck != null && o.deck > 0) {
      var bb = K.obb(w.ring), d = K.rect(bb.cx, bb.cy, bb.w + 2 * o.deck, bb.d + 2 * o.deck, bb.rot);
      R.deck(d, [K.orient(w.ring, false)], o.y, .012);
    }
    R.pool(w.ring, o.y, { color: o.color, k: o.k, coping: o.coping, halo: o.halo });
    if (o.loungers && w.A > 60) R.loungers(w.ring, o.y);
  });
}
function poolClear(list) { return list.map(function (w) { var bb = K.obb(w.ring); return [bb.cx, bb.cy, Math.hypot(bb.w, bb.d) / 2 + 9]; }); }

/* ---- an open court in a podium around a group of pools: convex hull + pad, CW, only if it fits ---- */
function punch(fp, pools, pad, avoid) {
  var pts = []; pools.forEach(function (w) { w.ring.forEach(function (p) { pts.push(p); }); });
  var hull = convexHull(pts); if (hull.length < 3) return null;
  var ring = K.offset(K.orient(hull, true), -pad);
  var inside = function (p) { return K.inRing(p, fp.o) && !fp.h.some(function (h) { return K.inRing(p, h); }); };
  if (!ring.every(inside)) return null;
  if (fp.o.some(function (p) { return K.inRing(p, ring); })) return null;
  if ((avoid || []).some(function (f) { return ring.some(function (p) { return K.inRing(p, f.o); }) || f.o.some(function (p) { return K.inRing(p, ring); }); })) return null;
  return K.orient(ring, false);
}
function convexHull(P) {
  var p = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), lo = [], up = [], i;
  function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  for (i = 0; i < p.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); }
  for (i = p.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); }
  up.pop(); lo.pop(); return lo.concat(up);
}

/* ---- the Boulevard: nearest point on Las Vegas Boulevard to a hint on the property side; returns
   [x, y, angle] placed gap metres off its kerb on the hint's side, then pushed clear of every road. ---- */
function blvdSpot(data, hint, gap) {
  var best = null;
  (data.roads || []).forEach(function (r) {
    if (r.level || !/Las Vegas Boulevard/i.test(r.name || '')) return; var p = r.p;
    for (var i = 0; i < p.length - 1; i++) { var s = segDist(hint[0], hint[1], p[i], p[i + 1]); if (!best || s.d < best.d) { best = s; best.hw = (r.w || 14) / 2; } }
  });
  if (!best || best.d > 160) return null;
  var nx = hint[0] - best.q[0], ny = hint[1] - best.q[1], l = Math.hypot(nx, ny);
  if (l < .5) { nx = -Math.sin(best.ang); ny = Math.cos(best.ang); l = 1; }
  var x = best.q[0] + nx / l * (best.hw + gap), y = best.q[1] + ny / l * (best.hw + gap);
  var q = clearRoads(data, x, y, gap * .8);
  return [q[0], q[1], best.ang];
}
function blvdAngle(data, x, y) {
  var best = null;
  (data.roads || []).forEach(function (r) {
    if (r.level || !/Las Vegas Boulevard/i.test(r.name || '')) return; var p = r.p;
    for (var i = 0; i < p.length - 1; i++) { var s = segDist(x, y, p[i], p[i + 1]); if (!best || s.d < best.d) best = s; }
  });
  var a = best ? best.ang : PI / 2; if (a < 0) a += PI; if (a > PI) a -= PI; return a;
}
function clearRoads(data, x, y, r) {
  for (var it = 0; it < 6; it++) {
    var moved = false;
    (data.roads || []).forEach(function (rd) {
      if (rd.level) return; var hw = (rd.w || 8) / 2 + r, p = rd.p;
      for (var i = 0; i < p.length - 1; i++) {
        var a = p[i], b = p[i + 1]; if (Math.abs(a[0] - x) > 300 && Math.abs(b[0] - x) > 300) continue; if (Math.abs(a[1] - y) > 300 && Math.abs(b[1] - y) > 300) continue;
        var s = segDist(x, y, a, b); if (s.d >= hw) continue;
        var nx = x - s.q[0], ny = y - s.q[1], l = Math.hypot(nx, ny); if (l < 1e-3) { nx = -Math.sin(s.ang); ny = Math.cos(s.ang); l = 1; }
        x = s.q[0] + nx / l * (hw + .05); y = s.q[1] + ny / l * (hw + .05); moved = true;
      }
    });
    if (!moved) break;
  }
  return [x, y];
}

/* ---- star-shaped resampling: n points on the ring along rays from c ---- */
function radial(ring, c, n) {
  var out = [];
  for (var i = 0; i < n; i++) {
    var a = i / n * TAU, dx = Math.cos(a), dy = Math.sin(a), best = 0;
    for (var j = 0; j < ring.length; j++) {
      var p = ring[j], q = ring[(j + 1) % ring.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
      var t = ((p[0] - c[0]) * ey - (p[1] - c[1]) * ex) / den, u = ((p[0] - c[0]) * dy - (p[1] - c[1]) * dx) / den;
      if (t > 0 && u >= 0 && u <= 1 && t > best) best = t;
    }
    out.push([c[0] + dx * best, c[1] + dy * best]);
  }
  return out;
}
function scaleRing(ring, c, s) { return ring.map(function (p) { return [c[0] + (p[0] - c[0]) * s, c[1] + (p[1] - c[1]) * s]; }); }

/* ---- big-top tent: radial stripes alternating two looks, concave profile up to a peak ---- */
function tent(R, ring, c, y0, h, La, Lb, stop) {
  var lv = [[1, 0], [.72, .17], [.46, .38], [.24, .64], [.08, .88]], rings = lv.map(function (l) { return scaleRing(ring, c, l[0]); }), n = ring.length;
  for (var k = 0; k < (stop || lv.length - 1); k++) for (var i = 0; i < n; i++) {
    var j = (i + 1) % n, ya = y0 + h * lv[k][1], yb = y0 + h * lv[k + 1][1];
    R.facePoly([[rings[k][i], ya], [rings[k][j], ya], [rings[k + 1][j], yb], [rings[k + 1][i], yb]], i % 2 ? Lb : La);
  }
  if (stop) return;
  var lk = rings[lv.length - 1], yl = y0 + h * lv[lv.length - 1][1];
  for (i = 0; i < n; i++) R.facePoly([[lk[i], yl], [lk[(i + 1) % n], yl], [c, y0 + h]], i % 2 ? Lb : La);
}
/* ---- shell dome over a star-shaped ring (glazed, ribbed by the look's mullion grid) ---- */
function shell(R, ring, c, y0, h, L) {
  var lv = [1, .9, .76, .58, .38, .18], prev = ring, py = y0;
  for (var k = 1; k < lv.length; k++) { var s = lv[k], y = y0 + h * Math.sqrt(1 - s * s), r = scaleRing(ring, c, s); R.band(prev, r, py, y, L); if (k < lv.length - 1) R.band(K.offset(r, -.25), K.offset(r, .25), y + .05, y + .05, R.L.trim(.1, '#f2e6ec', '#c8c0c4')); prev = r; py = y; }
  R.cap(prev, [], py, L);
  R.band(ring, K.offset(ring, .5), y0 + .02, y0 + .02, R.L.trim(.25));
}
/* ---- landscaped mound: nested irregular ellipses ---- */
function mound(R, cx, cy, rx, ry, rot, h, L) {
  var n = 28, lv = [[1, 0], [.86, .3], [.68, .58], [.48, .8], [.26, .95], [.08, 1]], c = Math.cos(rot), s = Math.sin(rot), rings = [];
  lv.forEach(function (l, k) {
    var r = [];
    for (var i = 0; i < n; i++) { var a = i / n * TAU, w = 1 + .09 * Math.sin(3 * a + 1 + k * .4) + .05 * Math.sin(5 * a + 2), u = Math.cos(a) * rx * l[0] * w, v = Math.sin(a) * ry * l[0] * w;
      r.push([cx + u * c - v * s, cy + u * s + v * c]); }
    rings.push(r);
  });
  for (var k = 0; k < lv.length - 1; k++) R.band(rings[k], rings[k + 1], .05 + h * lv[k][1], .05 + h * lv[k + 1][1], L);
  R.cap(rings[lv.length - 1], [], .05 + h, L);
}

/* ---- curved bronze tower (Wynn, Encore): dark bronze glass with fine gold floor lines; the roof line sweeps up to the north end,
   where the name stands on both faces (Westgate's own dusk picture from the east and Wynn's own picture of the crown) ---- */
function curvedBronze(R, fp, name) {
  var t = fp.t, drop = 21, t0 = t - drop, bb = K.obb(fp.o), ax = [Math.cos(bb.rot), Math.sin(bb.rot)]; if (ax[1] < 0) ax = [-ax[0], -ax[1]];
  var pr = fp.o.map(function (p) { return p[0] * ax[0] + p[1] * ax[1]; }), s0 = Math.min.apply(null, pr), s1 = Math.max.apply(null, pr);
  var up = function (p) { var s = Math.max(0, Math.min(1, (p[0] * ax[0] + p[1] * ax[1] - s0) / (s1 - s0))); return t0 + 1.6 + (drop - 1.6) * Math.pow(s, 1.7); };
  R.mass(fp, { facade: 'glass', top: t0, crown: 0, lit: .22, parapet: 0, plant: .4, coat: .15, albedo: '#3e2c1e', light: '#e0a464', helipad: false });
  floorBands(R, fp.o, 13.6, t0 - 1, 6.7, .4, R.L.light('#f0b468', .2));
  // the swept screen above the roof, same glass, unlit, seen from inside as well
  var Lg = R.facade('glass', { H: t + 40, crown: 0, lit: 0, coat: .15, albedo: '#3e2c1e', light: '#e0a464', fb: 12 }), Li = R.L.trim(.01, '#c8b090', '#4c443c'), inn = K.offset(fp.o, .5), n = fp.o.length, u = 0;
  for (var i = 0; i < n; i++) {
    var a = fp.o[i], c = fp.o[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]), k, m = Math.max(1, Math.round(l / 12)), a2 = inn[i], c2 = inn[(i + 1) % n];
    if (l < .05) continue;
    for (k = 0; k < m; k++) {
      var f0 = k / m, f1 = (k + 1) / m, p = [a[0] + (c[0] - a[0]) * f0, a[1] + (c[1] - a[1]) * f0], q = [a[0] + (c[0] - a[0]) * f1, a[1] + (c[1] - a[1]) * f1];
      var pi = [a2[0] + (c2[0] - a2[0]) * f0, a2[1] + (c2[1] - a2[1]) * f0], qi = [a2[0] + (c2[0] - a2[0]) * f1, a2[1] + (c2[1] - a2[1]) * f1], hp = up(p), hq = up(q);
      wallQuad(R, p, q, t0, t0, hq, hp, u + l * f0, u + l * f1, Lg);
      wallQuad(R, qi, pi, t0, t0, hp, hq, 0, l / m, Li);
      wallQuad(R, p, q, hp - .5, hq - .5, hq, hp, 0, l / m, R.L.trim(.16, '#f0b468', '#8a6a44'), .12);
      R.facePoly([[p, hp], [q, hq], [qi, hq], [pi, hp]], R.L.trim(.03, '#f0b468', '#6a5844'));
    }
    u += l;
  }
  // the name near the high end, on the two long faces
  [1, -1].forEach(function (sg) {
    var best = null;
    fp.o.forEach(function (a, i) { var c = fp.o[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 10) return;
      var nx = dy / l, ny = -dx / l, side = (nx * ax[1] - ny * ax[0]) * sg; if (side < .7) return;
      var m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], s = (m[0] * ax[0] + m[1] * ax[1] - s0) / (s1 - s0), d = Math.abs(s - .84); if (!best || d < best.d) best = { d: d, m: m, r: Math.atan2(dy, dx), l: l }; });
    if (best) signAt(R, best.m[0], best.m[1], up(best.m) - 9.5, 6.4, Math.min(34, best.l * 1.1), best.r, name, '#fff0da', 1.5, 1);
  });
}

/* ---- the Cloud: lens canopy raised on two LED cores, glowing soffit, white top ---- */
function cloud(R, fp, y0, th) {
  var ring = fp.o, out = ring, top = y0 + th;
  R.cap(out, [], y0, R.look(K.KIND.LIGHT, '#e8f0ff', .95), true);                 // the soffit, lit from within
  R.walls(out, y0, top, R.L.trim(.5, '#eef3ff'), y0);
  var in1 = K.offset(out, 4), in2 = K.offset(out, 11);
  // open steel canopy: ribbed panels catching the street light, a lit rim, the underside glowing
  var Lr = R.L.tile('#9aa4b0', 1, .35);
  R.band(out, in1, top, top + 1.4, Lr);
  R.band(in1, in2, top + 1.4, top + 2.4, Lr);
  R.cap(in2, [], top + 2.4, R.L.tile('#8a94a2', 1, .1));
  R.walls(K.offset(out, -.1), top - .35, top + .1, R.L.light('#e6f0ff', 1.3), top - .35);
  [in1, in2].forEach(function (r, k) { R.band(r, K.offset(r, .5), top + 1.42 + k, top + 1.42 + k, R.L.light('#dfe8ff', .7)); });
  (fp.h || []).forEach(function (h) {
    var bb = K.obb(h), g = 0;
    R.box(bb.cx, bb.cy, 10, bb.w * .8, bb.d * .8, y0 - 10, bb.rot, R.L.led(0, '#fff', 1.0), null, true);
  });
  var bb = K.obb(ring), c = Math.cos(bb.rot), s = Math.sin(bb.rot);
  [-.42, -.14, .14, .42].forEach(function (u) { [-.3, .3].forEach(function (v) {
    var x = bb.cx + u * bb.w * c - v * bb.d * s, y = bb.cy + u * bb.w * s + v * bb.d * c; if (K.inRing([x, y], K.offset(ring, 3))) R.cyl(x, y, .45, 10, y0, 6, R.L.trim(.25, '#e6ecf5')); }); });
  R.glow(bb.cx, bb.cy, 10.3, bb.w * .6, bb.d * .7, bb.rot, '#dfe9ff', .16);
}

/* ---- Venetian pieces ---- */
function gondola(R, x, y, rot) {
  var c = Math.cos(rot), s = Math.sin(rot), Lh = R.L.trim(.02, '#30302e');
  R.box(x, y, .3, 9, 1.3, .45, rot, Lh, Lh);
  R.box(x + c * 4.8, y + s * 4.8, .45, 1.2, .5, .9, rot, Lh, Lh); R.box(x - c * 4.8, y - s * 4.8, .45, 1.2, .5, .6, rot, Lh, Lh);
  R.box(x - c * 3.6, y - s * 3.6, .75, .3, .3, 1.6, rot, Lh, Lh);
  R.box(x + c * 1.5, y + s * 1.5, .75, 1.6, .9, .25, rot, R.L.canvas('#d43b3b', .1), R.L.canvas('#d43b3b', .1));
  R.box(x + c * 4.9, y + s * 4.9, 1.35, .25, .25, .25, rot, R.L.light('#ffcf8a', 1.6));
}
function rialto(R, cx, cy, rot, len, wid, rise) {
  var c = Math.cos(rot), s = Math.sin(rot), P = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; };
  var hl = len / 2, hw = wid / 2, Ls = R.facade('stone', { H: rise + 2, crown: 0, lit: 'blank', color: '#ffe3b8' }), Ld = R.L.deck('#c9b89c', .01);
  // two ramps and a level crown, as one deck (top) and side walls down to the water / pavement
  var prof = [[-hl, .4], [-hl * .25, rise], [hl * .25, rise], [hl, .4]];
  for (var i = 0; i < prof.length - 1; i++) {
    var a = prof[i], b = prof[i + 1];
    R.facePoly([[P(a[0], -hw), a[1]], [P(b[0], -hw), b[1]], [P(b[0], hw), b[1]], [P(a[0], hw), a[1]]], Ld);
    [-1, 1].forEach(function (sg) {
      R.facePoly([[P(a[0], sg * hw), 0], [P(b[0], sg * hw), 0], [P(b[0], sg * hw), b[1] + 1.1], [P(a[0], sg * hw), a[1] + 1.1]], Ls);
      R.facePoly([[P(a[0], sg * (hw - .5)), a[1] + 1.1], [P(b[0], sg * (hw - .5)), b[1] + 1.1], [P(b[0], sg * hw), b[1] + 1.1], [P(a[0], sg * hw), a[1] + 1.1]], R.L.trim(.4, '#ffe3b8'));
    });
  }
  // the central portico with its tiled gable, and the two rows of shops along the crown
  R.box(cx, cy, rise, 8, wid - 1, 5.5, rot, R.facade('stone', { H: 5.5, crown: 0, lit: .6, color: '#ffe3b8' }), R.L.roof(.5));
  R.gable(cx, cy, wid + 1, 9, rot + PI / 2, rise + 5.5, 2.6, R.L.tile(C.redTile, 2, .35), { pediment: R.L.trim(.45, '#ffe3b8') });
  [-1, 1].forEach(function (sg) {
    var q = P(sg * hl * .45, 0), y = rise * .62;
    [-1, 1].forEach(function (sv) { var pp = [q[0] - s * sv * (hw - 2), q[1] + c * sv * (hw - 2)];
      R.box(pp[0], pp[1], y, hl * .5, 3.2, 3, rot, R.facade('stone', { H: 3, crown: 0, lit: .6, color: '#ffe3b8' }), R.L.roof(.5));
      R.gable(pp[0], pp[1], hl * .5, 3.8, rot, y + 3, 1.2, R.L.tile(C.redTile, 2, .3)); });
  });
  R.glow(cx, cy, .5, hl + 6, hw + 6, rot, '#ffd9a0', .14);
}

/* ---- Treasure Island ship: dark hull with a pointed bow, deck, three masts with yards, lanterns ---- */
function ship(R, cx, cy, rot, len, beam) {
  var c = Math.cos(rot), s = Math.sin(rot), P = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; }, hl = len / 2, hb = beam / 2;
  var hull = [P(-hl, -hb * .8), P(hl * .62, -hb), P(hl, 0), P(hl * .62, hb), P(-hl, hb * .8), P(-hl - 1, 0)];
  R.walls(hull, .2, 4.2, R.facade('plain', { H: 4, color: '#ffb060' }), .2);
  R.cap(hull, [], 4.2, R.L.deck('#6b4b30', 0));
  R.box(cx - c * (hl - 3), cy - s * (hl - 3), 4.2, 5, beam * .8, 2.2, rot, R.facade('plain', { H: 2.2, color: '#ffb060' }), R.L.deck('#6b4b30', 0));
  var Lm = R.L.trim(.03, '#4a3a2a');
  [-.32, .05, .4].forEach(function (u, k) {
    var p = P(u * len, 0), mh = k === 1 ? 24 : 20;
    R.cyl(p[0], p[1], .35, 4.2, 4.2 + mh, 6, Lm);
    [.42, .66, .86].forEach(function (f) { R.box(p[0], p[1], 4.2 + mh * f, .35, beam * (1.25 - f * .5), .35, rot, Lm, Lm); });
    R.box(p[0], p[1], 4.2 + mh, .5, .5, .5, rot, R.L.light('#ffcf8a', 1.6));
  });
  R.glow(cx, cy, .5, hl + 5, hb + 5, rot, '#ffb060', .12);
}

/* ---- construction pieces ---- */
function crane(R, x, y, h, jib, rot) {
  var c = Math.cos(rot), s = Math.sin(rot), Ls = R.L.trim(.08, '#e0b63c'), Ld = R.L.trim(.03, '#8d8d92'), red = R.L.light('#ff2a1a', 2.2);
  R.box(x, y, 0, 6, 6, 1.2, rot, Ld, Ld);
  R.box(x, y, 1.2, 2.2, 2.2, h - 1.2, rot, Ls, Ls);
  R.box(x + c * (jib / 2 - 1), y + s * (jib / 2 - 1), h, jib, 1.4, 1.5, rot, Ls, Ls);
  R.box(x - c * 9, y - s * 9, h, 16, 2.2, 1.3, rot, Ls, Ls);
  R.box(x - c * 15.5, y - s * 15.5, h - 2.6, 4, 3, 3, rot, Ld, Ld);
  R.box(x + c * 2.4, y + s * 2.4, h - 3.2, 2.4, 2.4, 2.8, rot, Ld, R.L.light('#fff1d0', .7));
  R.box(x, y, h + 1.5, 1.2, 1.2, 6.5, rot, Ls, Ls);
  R.box(x, y, h + 8, .9, .9, .9, rot, red, red);
  R.box(x + c * (jib - 2), y + s * (jib - 2), h + 1.5, .8, .8, .8, rot, red, red);
  R.box(x - c * 16.5, y - s * 16.5, h + 1.3, .8, .8, .8, rot, red, red);
  R.box(x + c * jib * .6, y + s * jib * .6, h * .45, .15, .15, h * .55, rot, Ld, Ld);
}
function floodMast(R, x, y, mh, tx, ty) {
  var a = Math.atan2(ty - y, tx - x), Ld = R.L.trim(.03, '#8d8d92'), Lw = R.L.light('#fff4e4', 2.1);
  R.cyl(x, y, .25, 0, mh, 6, Ld);
  R.box(x + Math.cos(a) * .5, y + Math.sin(a) * .5, mh, 2.4, .5, .9, a + PI / 2, Ld, Lw);
  R.box(x + Math.cos(a) * .8, y + Math.sin(a) * .8, mh - .1, 2.2, .1, .8, a + PI / 2, Lw, Lw);
  R.glow(x + Math.cos(a) * 22, y + Math.sin(a) * 22, .3, 26, 20, a, '#fff1dc', .18);
}
function hoarding(R, ring, h, accent) {
  R.walls(ring, 0, h, R.facade('plain', { H: h, color: accent }), 0);
  R.walls(K.offset(ring, .25).reverse(), 0, h, R.L.trim(.02, '#555'), 0);
  R.band(ring, K.offset(ring, .25), h, h, R.L.trim(.08, accent));
}
function frame(R, cx, cy, w, d, rot, floors, fh, topFloors) {
  var c = Math.cos(rot), s = Math.sin(rot), Lc = R.L.trim(.045, '#b4b2ac'), Lt = R.L.trim(.03, '#9a988f'), Lw = R.L.light('#fff1dc', 1.6);
  var nx = Math.round(w / 8.5), ny = Math.max(2, Math.round(d / 8)), rnd = R.rand;
  for (var f = 0; f < floors; f++) {
    var y = f * fh, last = f >= floors - 2, ww = last ? w * (f === floors - 1 ? .45 : .7) : w, off = last ? -(w - ww) / 2 : 0;
    var px = cx + c * off, py = cy + s * off;
    R.box(px, py, y + fh - .35, ww, d, .35, rot, Lt, Lc);
    var nxx = Math.max(2, Math.round(ww / 8.5));
    for (var i = 0; i <= nxx; i++) for (var j = 0; j <= ny; j++) {
      if (j > 0 && j < ny && i > 0 && i < nxx && (i + j) % 2) continue;
      var u = -ww / 2 + .5 + i * (ww - 1) / nxx, v = -d / 2 + .5 + j * (d - 1) / ny;
      R.box(px + u * c - v * s, py + u * s + v * c, y, .7, .7, fh - .35, rot, Lc, null, true);
    }
    if (f % 3 === 1) for (var k = 0; k < 3; k++) { var uu = (rnd() - .5) * ww, vv = (rnd() < .5 ? -1 : 1) * (d / 2 - .4);
      R.box(px + uu * c - vv * s, py + uu * s + vv * c, y + fh - .9, .45, .45, .45, rot, Lw, Lw); }
  }
}

/* ---- roofs: skylight strips and plant in rows ---- */
function uvOf(p, rot) { var c = Math.cos(rot), s = Math.sin(rot); return [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]; }
function xyOf(u, v, rot) { var c = Math.cos(rot), s = Math.sin(rot); return [u * c - v * s, u * s + v * c]; }
function insideRoof(p, inner, holes) { return K.inRing(p, inner) && !holes.some(function (h) { return K.inRing(p, h); }); }
/* long glazed strips parallel to rot every pitch metres; returns the v offsets used (for plantRows) */
function skyStrips(R, ring, holes, y, rot, pitch, width, L, phase) {
  var inner = K.offset(ring, 7), ih = holes.map(function (h) { return K.offset(h, 7); }), u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, used = [];
  ring.forEach(function (p) { var q = uvOf(p, rot); u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); });
  for (var v = v0 + pitch / 2 + (phase || 0); v < v1 - 6; v += pitch) {
    used.push(v); var run = null;
    for (var u = u0; u <= u1 + 3; u += 3) {
      var ok = u <= u1 && [-width / 2, width / 2].every(function (dv) { return insideRoof(xyOf(u, v + dv, rot), inner, ih); });
      if (ok) { if (!run) run = [u, u]; else run[1] = u; }
      else if (run) { emit(run); run = null; }
    }
  }
  function emit(r) {
    var len = r[1] - r[0]; if (len < 12) return; var m = xyOf((r[0] + r[1]) / 2, v, rot);
    R.box(m[0], m[1], y, len + .8, width + .8, .5, rot, R.L.trim(.06, '#9aa0a8'), null, true);
    R.cap(K.rect(m[0], m[1], len, width, rot), [], y + .55, L);
  }
  return used;
}
/* rooftop units in tidy rows between the strips */
function plantRows(R, ring, holes, y, rot, pitch, phase, step, strips, clear) {
  var inner = K.offset(ring, 6), ih = holes.map(function (h) { return K.offset(h, 6); }), u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  ring.forEach(function (p) { var q = uvOf(p, rot); u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); });
  var types = [[7, 2.6, 2.2, 3], [5.5, 2.6, 2.4, 2], [4.2, 4.2, 3, 1], [4.6, 3, 2.4, 0]], k = 0;
  var lines = (strips && strips.length) ? strips.map(function (v) { return v + phase; }) : [];
  if (!lines.length) for (var v = v0 + phase; v < v1; v += pitch) lines.push(v);
  lines.forEach(function (v) {
    for (var u = u0 + step / 2; u < u1; u += step) {
      if (R.rand() < .3) continue; var t = types[(k++) % types.length], p = xyOf(u, v, rot);
      var corners = [[-t[0] / 2, -t[1] / 2], [t[0] / 2, t[1] / 2], [-t[0] / 2, t[1] / 2], [t[0] / 2, -t[1] / 2]].map(function (q) { var d = xyOf(q[0], q[1], rot); return [p[0] + d[0], p[1] + d[1]]; });
      if (!corners.every(function (q) { return insideRoof(q, inner, ih); })) continue;
      if ((clear || []).some(function (cc) { return Math.hypot(p[0] - cc[0], p[1] - cc[1]) < cc[2]; })) continue;
      var Lp = R.L.plant(t[3]); R.box(p[0], p[1], y, t[0], t[1], t[2], rot, Lp, Lp);
    }
  });
}

/* ---- LED on chosen faces of a ring: test(e) with e = {nx, ny (outward normal), mx, my (edge midpoint), l} ---- */
function ledFace(R, ring, test, y0, y1, L, out) {
  var n = ring.length, o = K.offset(ring, -(out || .4)), flags = [];
  for (var i = 0; i < n; i++) { var a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    flags.push(l > 2 && test({ nx: dy / l, ny: -dx / l, mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2, l: l })); }
  var start = flags.indexOf(false); if (start < 0) { R.walls(o, y0, y1, L, y0); return; }
  var run = null;
  for (var k = 1; k <= n; k++) {
    var i2 = (start + k) % n;
    if (flags[i2]) { if (!run) run = [o[i2]]; run.push(o[(i2 + 1) % n]); }
    else if (run) { R.walls(run, y0, y1, L, y0, 0, true); run = null; }
  }
  if (run) R.walls(run, y0, y1, L, y0, 0, true);
}
})();
