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

  // main tower: Y of three wings
  var tower = pick(R, 322, 724, isKind('hotel'));
  if (tower && tower.kind === 'hotel') {
    R.mass(tower, { facade: 'stone', top: tower.t - 4.5, crown: 9, cornice: { h: 1.3, out: .9 }, parapet: .3, lit: .32, roof: tileRoof, plant: .5 });
    R.floods(tower.o, podY + .05, { off: 1.4 });
    R.wallSign(tower.o, tower.t - 4.5 - 1.3, [-1, 0], { h: 5, name: 'The Venetian' });
  }
  // Venezia tower: the U to the south, same stone, its courtyard pool on the podium
  var vz = pick(R, 215, 600, isKind('hotel'));
  if (vz && vz.kind === 'hotel') {
    R.mass(vz, { facade: 'stone', top: vz.t - 4, crown: 7, cornice: { h: 1.2, out: .8 }, parapet: .3, lit: .3, roof: { type: 'slope', h: 4, inset: 3, color: C.redTile, pattern: 2, uplight: .3 }, plant: .4 });
    R.floods(vz.o, podY + .05, { off: 1.3 });
  }

  // the podium; its roof carries the pool deck (north of the tower) and the theatre
  var deckRing = [[203, 772], [330, 772], [330, 862], [203, 862]];
  var theatre = K.rect(363, 606, 38, 62, 0);
  if (casino) {
    var clear = [[322, 724, 95], [270, 615, 80], [266, 817, 70], [363, 606, 40]].concat(poolClear(roofPools));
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
    R.mass(tower, { facade: 'stone', top: tower.t - 8, crown: 11, cornice: { h: 1.6, out: 1.1 }, parapet: .3, lit: .32,
      roof: { type: 'slope', h: 8, inset: 5, color: C.redTile, pattern: 2, uplight: .26, ridgeK: .05 }, plant: .4 });
    R.floods(tower.o, podY + .05, { off: 1.4 });
    // crown: a second lit cornice a few floors down, as the real crown reads in two tiers
    R.walls(K.offset(tower.o, -.5), tower.t - 22, tower.t - 21, R.L.trim(.55, col), tower.t - 22);
    R.wallSign(tower.o, tower.t - 8 - 1.4, [-.6, -.8], { h: 5.2, name: 'The Palazzo' });
  }
  var roofPools = water.filter(function (w) { return casino && K.inRing(w.c, casino.o); });
  var rot = [283, 1032];
  if (casino) {
    R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, clear: [[418, 1000, 95], rot.concat([16])].concat(poolClear(roofPools)) });
    // domed entry rotunda at the Boulevard corner of the podium
    if (K.inRing(rot, casino.o)) R.cupola(rot[0], rot[1], 11, podY, { drum: 7, dome: 8, color: '#ffd59a', tile: '#b9945c' });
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
    R.mass(tower, { facade: 'stone', crown: 7, cornice: { h: 1.2, out: .8 }, parapet: .9, lit: .34, color: '#ff7a3c', plant: .6 });
    R.floods(tower.o, podY + .05, { off: 1.3, color: '#ffd2b0' });
    R.wallSign(tower.o, tower.t - .4, [0, -1], { h: 5, name: 'Treasure Island' });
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
    R.mass(f, { facade: 'stone', color: '#ffb070', top: 7, crown: 0, parapet: 0, lit: .5, roof: { type: 'slope', h: 2.4, inset: ins, color: C.terracotta, pattern: 2, uplight: .3, ridge: false }, plant: 0 });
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
    var bb = K.obb(tower.o), t0 = tower.t - 14;
    R.mass(tower, { facade: 'glass', top: t0, crown: 6, parapet: 0, lit: .14, color: col, roof: 'none' });
    floorBands(R, tower.o, 6.8, t0 - 3, 6.8, .45, R.L.trim(.3, '#ffd27a'));
    // stepped crown: two glass tiers and a lit cap
    var st = [[t0, 3, 6], [t0 + 6, 7, 5], [t0 + 11, 12, 3]];
    st.forEach(function (q, k) {
      var r = K.rect(bb.cx, bb.cy, bb.w - q[1] + 3, bb.d - q[1] * .6 + 1.5, bb.rot);
      if (k === 0) r = K.offset(tower.o, .01);
      R.walls(r, q[0], q[0] + q[2], R.facade('glass', { H: q[2], crown: 0, lit: .15, color: col }), q[0]);
      R.band(r, K.offset(r, .35), q[0] + q[2], q[0] + q[2], R.L.light('#ffe2a0', 1.3));
      R.cap(K.offset(r, .35), [], q[0] + q[2], R.L.roof(.5));
    });
    R.wallSign(tower.o, t0 - .8, [0, -1], { h: 4.2, name: 'Trump' });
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
  if (tower && tower.kind === 'hotel') curvedBronze(R, tower, 'Wynn', [-1, 0]);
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
  if (tower && tower.kind === 'hotel') curvedBronze(R, tower, 'Encore', [-.6, -.8]);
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
  if (tower && tower.kind === 'hotel') {
    var t = tower.t;
    R.mass(tower, { facade: 'glass', color: '#ff4456', crown: 10, lit: .15, parapet: 1.5, plant: .5 });
    floorBands(R, tower.o, 6.8, t - 8, 6.8, .4, R.L.trim(.26, '#ff3a48'));
    // red crown band
    var out = K.offset(tower.o, -.3);
    R.walls(out, t - 6, t - 3.5, R.L.light('#ff2a3a', 1.5), t - 6);
    // the LED walls: west tower's south face, east tower's south-east face
    ledFace(R, tower.o, function (e) { return e.ny < -.7 && e.mx < 556 && e.mx > 452; }, 34, t - 22, R.L.led(2, '#fff', .95), .5);
    ledFace(R, tower.o, function (e) { return e.ny < -.3 && e.mx > 585 && e.mx < 650; }, 70, t - 30, R.L.led(2, '#fff', .95), .5);
    R.wallSign(tower.o, t - 7, [.8, -.6], { h: 5, name: 'Resorts World' });
  }
  var casino = pick(R, 560, 2000, isKind('casino'));
  var deck = [[472, 2142], [566, 2142], [566, 2190], [472, 2190]];
  if (casino) {
    R.mass(casino, { facade: 'podium', plant: .9, skylights: 4, color: col, clear: [[519, 2166, 60], [560, 2200, 80]] });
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
    tent(R, ring, top.c, 7, 21, R.L.canvas('#ff4f86', .3), R.L.canvas('#fff3f6', .26));
    R.walls(K.offset(ring, -.3), 6.1, 7.1, R.L.light('#ffd0e2', 1.15), 6.1);          // lit valance
    R.cyl(top.c[0], top.c[1], .3, 27.5, 33, 6, R.L.trim(.2, '#fff')); R.box(top.c[0] + 1.2, top.c[1], 31.5, 2.2, .1, 1.3, 0, R.L.light(col, 1.4), R.L.light(col, 1.4));
    R.glow(top.c[0], top.c[1], .4, 60, 56, 0, col, .1);
  }
  var ad = pick(R, 530, 2560, function (f) { return f.area > 8000 && f.kind === 'other'; });
  if (ad) {
    R.use(ad); var inner = pick(R, 581, 2551, function (f) { return f.roof === 'dome'; }); if (inner) R.use(inner);
    var hull = K.orient(convexHull(ad.o), true), hc = K.centroid(hull), dring = radial(hull, hc, 22);
    R.walls(dring, 0, 6, R.facade('podium', { H: 6, color: col }), 0);
    shell(R, dring, hc, 6, 42, R.L.glassRoof('#a8889a', .07));
    R.glow(552, 2555, .4, 100, 100, 0, '#ff6aa8', .07);
  }
  [[640, 2524], [694, 2610], [685, 2491], [730, 2477]].forEach(function (p) {
    var f = R.at(p[0], p[1]); if (!f || f.kind !== 'hotel' || R.used[f.i]) return;
    R.mass(f, { facade: 'stone', color: '#ffd6e2', crown: f.t > 60 ? 6 : 4, cornice: { h: 1, out: .6 }, lit: .3, plant: .5 });
    R.walls(K.offset(f.o, -.3), f.t - 3, f.t - 2.2, R.L.light(col, 1.4), f.t - 3);
    R.floods(f.o, 10.05, { off: 1.2, color: '#ffe0ea', glowK: .04 });
  });
  // the Manor: low motel blocks
  R.fps.forEach(function (f) { if (R.used[f.i] || f.t > 7 || f.area < 2000 || f.c[1] < 2650) return; R.mass(f, { facade: 'stone', color: '#ffd2a8', top: 6.6, crown: 0, parapet: .4, lit: .5, plant: .4 }); });
  var casino = pick(R, 700, 2530, isKind('casino'));
  if (casino && !R.used[casino.i]) R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, color: col, clear: [[640, 2524, 50], [694, 2610, 50], [552, 2555, 100], [806, 2434, 55]] });
  drawWater(R, waterOf(ctx.data, 'circus-circus'), function (w) { return { y: .05, deck: 5, loungers: w.A > 80 }; });
  var py = blvdSpot(ctx.data, [872, 2515], 8);
  if (py) pylon(R, py[0], py[1], py[2], { h: 38, w: 14, d: 3, name: 'Circus Circus', color: col });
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
  var tower = pick(R, 1170, 2530, isKind('hotel'));
  if (tower && tower.kind === 'hotel') {
    var t = tower.t;
    R.mass(tower, { facade: 'glass', color: '#3f74c0', crown: 12, lit: .18, parapet: 1.6, plant: .4, coat: .18, albedo: '#142440', light: '#6a92d4' });   // blue-black glass, pale edge lines
    var out = K.offset(tower.o, -.25);
    R.walls(out, t - 1.2, t + .6, R.L.light('#d8f0ff', 1.6), t - 1.2);
    R.walls(out, t - 12.6, t - 11.8, R.L.light('#bfe6ff', 1.25), t - 12.6);
    R.wallSign(tower.o, t - 14, [0, -1], { h: 5, name: 'Fontainebleau' });
  }
  var casino = pick(R, 1060, 2450, isKind('casino'));
  var deck = [[1152, 2572], [1180, 2554], [1200, 2558], [1238, 2586], [1236, 2626], [1160, 2626]];
  if (casino && casino !== tower) {
    R.mass(casino, { facade: 'podium', plant: .9, skylights: 4, color: col, clear: [[1195, 2592, 55], [1170, 2550, 75]] });
    if (deck.every(function (p) { return K.inRing(p, casino.o); })) {
      var dy = casino.t + .08;
      R.deck(deck, [], dy, .012);
      var pools = [K.rect(1186, 2600, 34, 12, .62), K.circle(1218, 2606, 6.5, 20), K.rect(1170, 2614, 16, 7, 0), K.circle(1222, 2585, 4, 16)];
      pools.forEach(function (p, k) { R.pool(p, dy); if (k < 3) R.loungers(p, dy); });
      R.cabanas(1164, 2622, 0, 7, dy); R.cabanas(1232, 2616, PI / 2, 4, dy);
    }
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
  var stone = '#f1e7d2';
  var casino = pick(R, 1420, 3120, isKind('casino'));
  var main = pick(R, 1474, 3043, isKind('hotel'));
  // the main tower is in the data; the other two are on the podium footprint (positions approximate)
  var extra = [[1505, 3128, 92, 18, 0, 62], [1400, 3095, 50, 19, PI / 2, 56]];
  var clear = [[1474, 3043, 40]].concat(extra.map(function (e) { return [e[0], e[1], e[2] * .55]; }));
  if (casino) R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, color: col, clear: clear });
  function dress(ring, t, base) {
    R.walls(K.offset(ring, -.25), t - 3, t - 2.2, R.L.light(col, 1.5), t - 3);
    R.floods(ring, base + .05, { off: 1.2, color: '#e8f8ff', glowK: .04 });
  }
  if (main && main.kind === 'hotel') { R.mass(main, { facade: 'stone', color: stone, crown: 6, cornice: { h: 1, out: .6 }, lit: .3, plant: .5 }); dress(main.o, main.t, casino ? casino.t : 10); }
  if (casino) extra.forEach(function (e) {
    var r = K.rect(e[0], e[1], e[2], e[3], e[4]); if (!r.every(function (p) { return K.inRing(p, casino.o); })) return;
    var b = casino.t, t = e[5];
    R.walls(r, b, t, R.facade('stone', { H: t - b, crown: 5, lit: .3, color: stone }), b);
    R.band(r, K.offset(r, .45), t + .9, t + .9, R.L.trim(.16, stone)); R.walls(K.offset(r, .45).reverse(), t, t + .9, R.facade('plain', { H: .9 }), t);
    R.walls(r, t, t + .9, R.facade('stone', { H: .9, lit: 'blank', color: stone }), t);
    R.cap(K.offset(r, .45), [], t, R.L.roof()); R.plant(K.offset(r, .45), [], t, { density: .5, skylights: 0, blocks: 0 });
    dress(r, t + .9, b);
  });
  drawWater(R, waterOf(ctx.data, 'sahara'), function (w) {
    if (casino && K.inRing(w.c, casino.o)) return { y: casino.t + .08, deck: 4, loungers: w.A > 80 };
    return { y: .05, deck: 5, loungers: w.A > 80 };
  });
  var pk = R.at(1495, 2931); if (pk && pk.kind === 'parking') R.parking(pk);
  var py = blvdSpot(ctx.data, [1330, 3075], 7);
  if (py) pylon(R, py[0], py[1], py[2], { h: 26, w: 10, name: 'Sahara', color: col });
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
    R.mass(hotel, { facade: 'stone', color: '#ece2f4', crown: 6, cornice: { h: 1, out: .6 }, lit: .3, plant: .5, clear: [heroClear] });
    R.walls(K.offset(hotel.o, -.25), hotel.t - 3, hotel.t - 2.2, R.L.light(col, 1.5), hotel.t - 3);
    R.floods(hotel.o, 10.05, { off: 1.2, color: '#f0e6ff', glowK: .04 });
    R.wallSign(hotel.o, hotel.t - 3.4, [0, -1], { h: 4.2, name: 'The STRAT' });
  }
  var casino = pick(R, 1560, 3700, isKind('casino'));
  if (casino) R.mass(casino, { facade: 'podium', color: col, plant: .9, skylights: 3, clear: [heroClear, [1450, 3640, 70]] });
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
/*  LAS VEGAS CONVENTION CENTER: enormous low halls, clean pale roofs, long skylight strips,   */
/*  plant in rows, the West Hall with its sweeping canopy toward the south-west.               */
/* ========================================================================================== */
SR.builders['lvcc'] = function (ctx) {
  var col = ctx.place.color || '#a0aec2';
  var R = K.begin(ctx, { color: '#dfe8f5' });
  function hall(fp, pitch) {
    R.mass(fp, { facade: 'podium', roof: 'none', parapet: 1.1, color: '#dfe8f5' });
    var rr = K.offset(fp.o, .45), hh = fp.h.map(function (h) { return K.offset(h, .45); });
    var rot = K.obb(fp.o).rot; rot = Math.round(rot / (PI / 2)) * (PI / 2);
    R.cap(rr, hh, fp.t, R.L.roof(.005, rot));   // white membrane like the real halls, at roof brightness (sky glow only)
    var st = skyStrips(R, rr, hh, fp.t, rot, pitch, 6, R.L.glassRoof('#e3ecff', .03), 0);
    plantRows(R, rr, hh, fp.t, rot, pitch, pitch / 2, 14, st);
  }
  var main = pick(R, 1843, 1741, function (f) { return f.area > 50000; }); if (main) hall(main, 48);
  var west = pick(R, 1300, 2150, function (f) { return f.area > 30000; }); if (west) hall(west, 42);
  // West Hall's sweeping canopy: a roof-level slab over the south-west entrance plaza
  var can = pick(R, 1300, 1975, function (f) { return f.b > 3; });
  if (can && can.b > 3 && west) { R.use(can); R.canopy(can.o, west.t - 1.6, west.t + .2, { ground: 0, color: '#dfe8f5', fascia: .9, soffit: .55, pool: .18, top: '#cfd9e6' }); }
  R.fps.forEach(function (f) { if (R.used[f.i] || f.t > 12 || f.kind !== 'hotel') return; R.mass(f, { facade: 'plain', color: '#c8d2e0', plant: .3 }); });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  WESTGATE: cream three-wing tower with a bright sign band at the top, low podium and pool.  */
/* ========================================================================================== */
SR.builders['westgate'] = function (ctx) {
  var col = ctx.place.color || '#e6d4a0';
  var R = K.begin(ctx, { color: col });
  var casino = pick(R, 1850, 2150, isKind('casino'));
  var tower = pick(R, 1895, 2349, isKind('hotel'));
  var deck = [[1932, 2236], [1992, 2236], [1992, 2276], [1932, 2276]];
  if (tower && tower.kind === 'hotel') {
    R.mass(tower, { facade: 'stone', color: '#f3e4bb', crown: 7, cornice: { h: 1.1, out: .7 }, lit: .32, plant: .5 });
    R.walls(K.offset(tower.o, -.3), tower.t - 5.5, tower.t - 2, R.L.light('#fff3d6', 1.25), tower.t - 5.5);
    R.floods(tower.o, (casino ? casino.t : 10) + .05, { off: 1.3 });
    R.wallSign(tower.o, tower.t - 6.2, [0, -1], { h: 4.6, name: 'Westgate' });
  }
  if (casino) {
    R.mass(casino, { facade: 'podium', plant: .9, skylights: 3, clear: [[1895, 2349, 70], [1962, 2256, 40]] });
    if (deck.every(function (p) { return K.inRing(p, casino.o); })) {
      var dy = casino.t + .08, pl = K.rect(1960, 2258, 30, 13, 0);
      R.deck(deck, [], dy, .012); R.pool(pl, dy); R.loungers(pl, dy); R.cabanas(1938, 2240, 0, 5, dy);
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
function tent(R, ring, c, y0, h, La, Lb) {
  var lv = [[1, 0], [.72, .17], [.46, .38], [.24, .64], [.08, .88]], rings = lv.map(function (l) { return scaleRing(ring, c, l[0]); }), n = ring.length;
  for (var k = 0; k < lv.length - 1; k++) for (var i = 0; i < n; i++) {
    var j = (i + 1) % n, ya = y0 + h * lv[k][1], yb = y0 + h * lv[k + 1][1];
    R.facePoly([[rings[k][i], ya], [rings[k][j], ya], [rings[k + 1][j], yb], [rings[k + 1][i], yb]], i % 2 ? Lb : La);
  }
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

/* ---- curved bronze tower (Wynn, Encore): bronze glass, thin cream floor bands, lit top band ---- */
function curvedBronze(R, fp, name, dir) {
  var t = fp.t;
  R.mass(fp, { facade: 'glass', color: '#d8a060', crown: 9, lit: .12, parapet: 1.8, plant: .4, coat: .45, albedo: '#5c3c1e', light: '#e0a464' });   // deep bronze, apart from the stone neighbours
  floorBands(R, fp.o, 13.6, t - 8, 13.6, .8, R.L.light('#f4dcb8', .2)); // pale bands every four floors // bronze fins at every second floor: a fine line, not a stripe
  R.walls(K.offset(fp.o, -.22), t - 5.2, t - 1.4, R.L.light('#ffd9a3', 1.1), t - 5.2);
  R.wallSign(fp.o, t - 5.6, dir, { h: 4.4, name: name });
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
