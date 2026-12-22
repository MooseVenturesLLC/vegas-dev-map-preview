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

  // the Y tower: three wings, each tip stepping down twice
  var tw = R.at(-209, -2576);
  if (tw && tw.t > 100) {
    R.use(tw);
    var cx = -208, cy = -2584, dirs = [[0.09, 1], [-0.925, -0.38], [0.925, -0.38]];
    var pieces = yTiers(tw.o, cx, cy, dirs, [26, 13]);       // [core, step1 pieces..., step2 pieces...]
    var tops = [tw.t, tw.t - 10, tw.t - 21];
    pieces.forEach(function (pc) {
      if (!pc.ring) return;
      var top = tops[pc.lvl];
      skin(R, pc.ring, [], 0, top, { color: gold, base: .32, mid: .15, crownK: .3, crown: 6, plant: pc.lvl === 0 ? .7 : 0, band: '#ffd070', clear: [[cx, cy, 10]] });
      edgeLine(R, pc.ring, top + 1, .5, R.L.light('#ffd27a', 1.3));
    });
    // lit crown band all round the top and the name on the north wing
    R.wallSign(tw.o, tw.t - 9, [1, .1], { h: 4.6, name: 'Mandalay Bay' });
    R.glow(cx, cy, .4, 120, 110, 0, gold, .06);
  }

  // casino podium (keeps plant off the tower)
  var casino = R.at(-330, -2420);
  if (casino) R.mass(casino, { facade: 'podium', plant: .8, skylights: 6, clear: [[-208, -2575, 95]] });

  // convention centre: one vast pale roof with rows of plant and long skylight bands
  var conv = R.at(-400, -3000);
  if (conv) {
    var ci = R.mass(conv, { facade: 'podium', color: '#ffd9a0', plant: .7, skylights: 10, parapet: 1.2 });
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

  // porte-cochere (east), small canopies by autoAll; pylon on the Boulevard
  var pc = R.at(-137, -2531); if (pc && pc.b > 3) { R.use(pc); R.canopy(pc.o, pc.b, pc.t, { color: gold }); }
  R.pylon(-75, -2500, PI / 2, { h: 30, w: 11, name: 'Mandalay Bay', color: gold });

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
    R.use(t); skin(R, t.o, t.h, 0, t.t, { color: '#e8c48a', base: .3, mid: .16, crownK: .3, crown: 5, plant: .6 });
    edgeLine(R, t.o, t.t + 1, .5, R.L.light('#ffe0a8', 1.2));
    R.wallSign(t.o, t.t - 1.5, [1, 0], { h: 3.6, name: 'W Las Vegas' });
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
  var bronze = '#a87a48', edge = '#d6e2ff';
  // the sphinx and its plinth are drawn by the hero: never build them
  [[-156, -2167], [-156, -2166]].forEach(function (p) { var f = R.at(p[0], p[1]); if (f && f.t < 12) R.use(f); });

  var casino = R.at(-300, -2050);
  if (casino) R.mass(casino, { facade: 'podium', color: '#ffcf96', plant: .5, clear: [[-367, -2022, 60], [-229, -2022, 60]] });

  // ziggurat towers: every stepped segment (b = 20, on the casino roof), bronze glass, lit edge on each step
  R.fps.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (f) {
    if (R.used[f.i] || (f.b < 15 && !(f.kind === 'hotel' && f.t > 20))) return;   // every stepped hotel slab: dark glass
    R.mass(f, { facade: 'glass', color: bronze, crown: 0, lit: .2, parapet: .5, plant: 0, coat: .12, albedo: '#1a1a1e', light: '#6e6052' });
    edgeLine(R, f.o, f.t + .5, .6, R.L.light(edge, 1.6));
    R.walls(K.offset(f.o, -.12), f.t - .6, f.t + .5, R.L.light(edge, 1.0), f.t - .6);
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
  var white = '#fff1e2', cones = ['#e8323c', '#2f6bff', '#f0b43c'];

  // hotel towers (two L's = two pairs of slabs), white, red parapet trim
  var towers = R.fps.filter(function (f) { return f.kind === 'hotel' && f.t > 50 && f.area > 2000; });
  towers.forEach(function (f) {
    R.mass(f, { facade: 'stone', color: white, crown: 6, cornice: { h: 1, out: .6 }, parapet: 1.2, lit: .33, plant: .6 });
    edgeLine(R, f.o, f.t + 1.2, .6, R.L.trim(.85, red));
    R.floods(f.o, 10.05, { off: 1.2, color: '#fff3e0', glowK: .05 });
  });
  towers.forEach(function (f) { R.wallSign(f.o, f.t - .6, [1, -.2], { h: 3.8, name: 'Excalibur' }); });

  // casino podium; its holes are courtyards
  var cas = R.at(-300, -1700);
  if (cas && cas.kind === 'casino') {
    R.mass(cas, { facade: 'podium', color: '#ffb08a', plant: .7, clear: [[-220, -1766, 50], [-313, -1804, 50]] });
    cas.h.forEach(function (h) { if (K.area(h) > 40) R.deck(h, [], .15, .01); });
  }

  // turrets and keeps
  var k = 0;
  R.fps.slice().sort(function (a, b) { return a.i - b.i; }).forEach(function (f) {
    if (R.used[f.i] || f.t < 12 || f.kind === 'parking') return;
    var bb = K.obb(f.o), g = R.ground(f);
    if (f.area > 1500 && f.t < 35) {                     // keep: white block, crenellated, red trim
      R.mass(f, { facade: 'stone', color: white, crown: 0, parapet: 0, lit: .18, plant: 0, roof: 'flat' });
      merlons(R, f.o, f.t, 1.6, 1.4, 1.2, R.facade('stone', { H: 2, crown: 0, lit: 'blank', color: white }));
      edgeLine(R, f.o, f.t + .02, .5, R.L.trim(.6, red));
      return;
    }
    if (f.area > 400) return;                             // leave larger plain buildings to autoAll
    R.use(f);
    var r = Math.sqrt(f.area / PI), col = cones[k++ % 3];
    if (f.o.length <= 5 && f.area > 150) {                // square tower: hip roof
      var rh = Math.min(bb.w * .7, 9), wt = f.t - rh;
      R.walls(f.o, g, wt, R.facade('stone', { H: wt - g, crown: 0, lit: .2, color: white }), g);
      merlons(R, f.o, wt, 1.2, 1.1, 1, R.facade('stone', { H: 2, crown: 0, lit: 'blank', color: white }));
      R.cap(f.o, [], wt, R.L.roof(.5));
      R.hip(bb.cx, bb.cy, bb.w * .9, bb.d * .9, bb.rot, wt + .02, rh, R.L.trim(.42, col));
      return;
    }
    var ch = Math.max(2.5, Math.min(r * 2.4, (f.t - g) * .45)), yt = f.t - ch;
    turret(R, f.c[0], f.c[1], r, g, yt, ch, white, col);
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
  var cream = '#ffdcae', brick = '#ff9a70', lib = (ctx.special && ctx.special['statue-of-liberty']) || { x: -67.4, y: -1480 };
  var verd = '#6fae98';

  // casino first (towers stand on the ground through it)
  var cas = R.at(-140, -1460);
  if (cas && cas.kind === 'casino') R.mass(cas, { facade: 'podium', color: '#ffcf8a', plant: .6, skylights: 3, clear: [[-210, -1410, 70], [lib.x, lib.y, 20], [-182, -1340, 30]] });

  // Empire State lookalike: cream, setbacks, lit crown tiers, mast
  var es = R.at(-243, -1460), sp = R.at(-243.5, -1452.5);
  if (sp && sp.area < 40) R.use(sp);
  if (es && es.area > 300) {
    var eb = K.obb(es.o), top = es.t - 33;
    R.mass(es, { facade: 'stone', color: cream, top: top, setbacks: [{ at: top - 38, inset: 1.6 }, { at: top - 14, inset: 1.6 }], crown: 5, lit: .34, parapet: .4, plant: 0 });
    var r0 = Math.min(eb.w, eb.d) / 2 - 3.2, y = top + .4;
    [[r0, 7], [r0 * .72, 6], [r0 * .5, 5]].forEach(function (q, i) {
      R.lathe(eb.cx, eb.cy, [[q[0] * Math.SQRT2, y], [q[0] * Math.SQRT2, y + q[1]]], 4, R.facade('stone', { H: q[1], crown: 1.5, lit: .5, color: cream }), eb.rot + PI / 4);
      R.lathe(eb.cx, eb.cy, [[q[0] * Math.SQRT2 + .15, y + q[1] - .5], [q[0] * Math.SQRT2 + .15, y + q[1]]], 4, R.L.light('#fff0c8', 1.3), eb.rot + PI / 4);
      R.cap(K.rect(eb.cx, eb.cy, q[0] * 2, q[0] * 2, eb.rot), [], y + q[1], R.L.roof(.6)); y += q[1];
    });
    R.lathe(eb.cx, eb.cy, [[2.2, y], [2.2, y + 4], [1.2, y + 4], [1.0, y + 10], [.15, es.t]], 8, R.L.light('#fff2d0', 1.15));
  }
  // Chrysler lookalike: stepped stainless crown with lit arches, needle spire
  var chB = R.at(-182, -1340), crownFp = null;
  R.fps.forEach(function (f) { if (f.t > 150 && f.area < 250 && Math.hypot(f.c[0] + 182, f.c[1] + 1340) < 12) crownFp = f; });
  if (crownFp) R.use(crownFp);
  if (chB && chB !== crownFp) {
    var cb = K.obb(chB.o), base = chB.t;
    R.mass(chB, { facade: 'stone', color: cream, crown: 4, lit: .36, parapet: .4, plant: 0 });
    var ytop = crownFp ? crownFp.t : base + 30, yy = base + .4, rr = Math.min(cb.w, cb.d) / 2 - 1.5;
    for (var i = 0; i < 6; i++) {
      var hh = (ytop - 9 - base) / 6;
      R.lathe(cb.cx, cb.cy, [[rr * Math.SQRT2, yy], [rr * .82 * Math.SQRT2, yy + hh]], 4, R.L.trim(.42, '#dfe6f2'), cb.rot + PI / 4);
      R.lathe(cb.cx, cb.cy, [[rr * Math.SQRT2 + .1, yy + .1], [rr * Math.SQRT2 + .1, yy + .7]], 4, R.L.light('#f4f8ff', 1.5), cb.rot + PI / 4);
      yy += hh; rr *= .8;
    }
    R.lathe(cb.cx, cb.cy, [[rr * Math.SQRT2, yy], [.12, ytop]], 8, R.L.light('#eef4ff', 1.2));
  }
  // the other towers: brick, cream, green glass; copper and slate roofs
  var styles = {
    1882: { f: 'stone', c: brick, roof: { type: 'mansard', h: 6, inset: 2.4, color: C.slate, dormers: true } },
    1881: { f: 'stone', c: cream, roof: { type: 'slope', h: 9, inset: 7, color: verd, pattern: 1, uplight: .3 } },
    1888: { f: 'glass', c: '#5fd9a8', roof: 'flat' },
    1884: { f: 'stone', c: cream, setbacks: true },
    1878: { f: 'stone', c: brick, roof: { type: 'slope', h: 6, inset: 5, color: verd, pattern: 1, uplight: .3 } },
    1880: { f: 'stone', c: brick },
    1885: { f: 'stone', c: cream, roof: { type: 'slope', h: 10, inset: 8.5, color: verd, pattern: 1, uplight: .3 } },
    1883: { f: 'stone', c: brick, roof: { type: 'mansard', h: 5, inset: 2, color: C.slate, dormers: true } },
    1874: { f: 'stone', c: brick }
  };
  R.fps.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (f) {
    if (R.used[f.i] || f.kind !== 'hotel' || f.t < 60) return;
    var st = styles[f.i] || { f: 'stone', c: cream }, o = { facade: st.f, color: st.c, crown: 5, lit: .34, parapet: .6, plant: .3, cornice: st.f === 'stone' ? { h: .9, out: .5 } : false };
    if (st.roof && st.roof !== 'flat') o.roof = st.roof;
    if (st.setbacks) o.setbacks = [{ at: f.t - 20, inset: 2 }, { at: f.t - 9, inset: 2 }];
    o.light = st.c; if (st.c === brick) o.albedo = '#b8705a'; else if (f.i % 3 === 0 && st.f === 'stone') { o.light = '#e6eeff'; o.albedo = '#c8ccd2'; }   // real mixed skyline
    R.mass(f, o);
  });

  // Brooklyn Bridge along the Boulevard: deck, two gothic towers, lit cables
  brooklyn(R, -81, -1432, -81, -1342);

  // the Big Apple coaster: red track looping round the skyline and over the casino roof, on supports
  var pts = [[-104, -1528, 9], [-97, -1486, 26], [-97, -1440, 48], [-100, -1404, 62], [-112, -1378, 46], [-132, -1356, 22],
    [-160, -1356, 16], [-168, -1376, 26], [-158, -1398, 36], [-136, -1404, 30]].concat(loopPts([-131, -1436], [-.52, -.85], 9, 18), [[-150, -1466, 24],
    [-176, -1500, 34], [-206, -1518, 18], [-240, -1530, 26], [-268, -1520, 20], [-284, -1500, 14], [-262, -1536, 12],
    [-214, -1536, 10], [-160, -1534, 9], [-124, -1534, 9]]);
  coaster(R, pts, cas, [[lib.x, lib.y, 16], [-131, -1436, 11]]);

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
    R.use(f); var wv = (f.i * 7) % 3; skin(R, f.o, f.h, R.ground(f), f.t, { color: '#173a28', crown: 6, parapet: .8, plant: f.area > 3000 ? .6 : 0, band: '#8cc49a', bandK: .6, coat: [.6, .65, .7][wv], lit: .26, light: ['#1d3523', '#19301f', '#223c28'][wv], albedo: ['#121c16', '#101a14', '#141f18'][wv] }) /* deep bottle green: the far view shades with the albedo, and the old saturated green read as neon from the opening distance */;
  });
  var tw = R.at(314, -1395);
  if (tw) { R.wallSign(tw.o, tw.t - 2, [-1, 0], { h: 5, name: 'MGM Grand' }); R.wallSign(tw.o, tw.t - 2, [0, -1], { h: 5, name: 'MGM Grand' }); R.glow(314, -1395, .5, 130, 130, 0, green, .06); }

  // The Signature: three slim glass towers
  R.fps.forEach(function (f) {
    if (R.used[f.i] || f.kind !== 'hotel' || f.t < 100 || f.c[0] < 440) return;
    R.use(f); R.muted(function () { skin(R, f.o, f.h, 0, f.t, { color: '#c8975a', crown: 5, band: '#ffd9a0', bandK: .9, plant: .5, coat: .65, lit: .24, light: '#ffd6a0', albedo: '#6e5232' }); });
  });

  // the lion at the Tropicana corner: stepped octagonal plinth (the real footprints) and the bronze lion on top
  var ent = R.at(20, -1470);
  if (ent && ent.area > 6000) R.mass(ent, { facade: 'podium', color: '#ffd38a', top: 6, plant: 0, clear: [[68, -1489, 40]] });
  var tiers = R.fps.filter(function (f) { return !R.used[f.i] && Math.hypot(f.c[0] - 68, f.c[1] + 1489) < 6 && f.area < 5000; }).sort(function (a, b) { return b.area - a.area; });
  var ly = 6;
  tiers.forEach(function (f, i) {
    R.use(f); var y1 = 6 + (i + 1) * 1.1;
    R.walls(f.o, ly, y1, R.facade('stone', { H: y1 - ly + 3, crown: 0, lit: 'blank', color: '#ffd38a' }), ly - 2);
    R.cap(f.o, [], y1, R.L.trim(.08, '#d8c8a8'));
    edgeLine(R, f.o, y1 + .02, .3, R.L.light('#ffd890', 1.1)); ly = y1;
  });
  if (tiers.length) { lion(R, 68, -1489, ly, 13.7, PI * 1.25); R.glow(68, -1489, ly + .3, 22, 22, 0, '#ffc870', .14); R.floods(K.circle(68, -1489, 13, 10), ly, { off: 0, glow: false, k: 2 }); }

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
  R.pylon(-8, -1415, PI / 2, { h: 30, w: 11, name: 'MGM Grand', color: green });
  [[355, -994], [562, -1408]].forEach(function (p) { var f = R.at(p[0], p[1]); if (f && f.kind === 'parking' && !R.used[f.i]) R.parking(f); });
  R.autoAll({ tile: '#3f8a6a' });
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  PARK MGM: cream Monte Carlo-era tower on its long three-wing plan, the casino with the      */
/*  Dolby Live hall on its north side, the pool deck, the Boulevard pylon.                      */
/* ------------------------------------------------------------------------------------------ */
SR.builders['park-mgm'] = function (ctx) {
  var cream = '#d9bd8e', R = K.begin(ctx, { color: cream });
  var tw = R.at(-322, -1143);
  if (tw && tw.t > 60) {
    R.mass(tw, { facade: 'stone', color: '#ffe2b4', crown: 8, cornice: { h: 1.2, out: .8 }, parapet: 1, lit: .33, plant: .6 });
    R.floods(tw.o, 9.05, { off: 1.3 });
    R.wallSign(tw.o, tw.t - .5, [1, 0], { h: 4.2, name: 'Park MGM' });
  }
  var cas = R.at(-200, -1160);
  if (cas && cas.kind === 'casino') {
    R.mass(cas, { facade: 'podium', plant: .7, skylights: 5, clear: [[-322, -1143, 80]] });
    // Dolby Live: a taller hall on the casino's north lobe
    var north = clipHalf(cas.o, 0, -1, 1085);
    if (north) {
      north = clipHalf(north, 1, 0, -318) || north;
      var hy = cas.t, ht = 24;
      R.walls(K.offset(north, 2), hy, ht, R.facade('podium', { H: ht - hy, color: '#ffd4a0' }), hy);
      R.walls(K.offset(K.offset(north, 2), -.15), ht - 4, ht - 1.5, R.L.led(0, '#fff', .9), ht - 4);
      R.cap(K.offset(north, 2), [], ht, R.L.roof(.4));
      R.plant(K.offset(north, 2.5), [], ht, { density: .8, skylights: 0 });
    }
  }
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
  var blue = '#6a4cff', neon = ['#ff2a6a', '#4a6cff', '#ff2a6a', '#b04cff'];
  var cas = R.at(-1400, 230);
  if (cas && cas.kind === 'casino') R.mass(cas, { facade: 'podium', color: '#ff7aa8', plant: .7, skylights: 4, clear: [[-1403, 292, 70], [-1264, 140, 40]] });
  R.fps.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (f) {
    if (R.used[f.i] || f.kind !== 'hotel') return;
    var curved = f.c[1] < 200, col = curved ? (f.area > 1500 ? red : blue) : blue, g = R.ground(f), k = 0;
    R.use(f); skin(R, f.o, f.h, g, f.t, { color: col, base: .3, mid: .16, crownK: .3, crown: 0, parapet: .6, plant: f.area > 2000 ? .5 : 0 });
    for (var y = g + 14; y < f.t - 3; y += 11) { R.walls(K.offset(f.o, -.15), y, y + .9, R.L.light(neon[k++ % neon.length], 1.5), y); }
    edgeLine(R, f.o, f.t + .6, .5, R.L.light(curved ? '#ff5a8a' : '#8a7aff', 1.4));
  });
  var t = R.at(-1264, 139); if (t) R.wallSign(t.o, t.t - 2, [0, -1], { h: 4.5, name: 'Rio' });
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
  [[-1984, -112], [-1947, -14]].forEach(function (p) {
    var f = null; R.fps.forEach(function (q) { if (q.kind === 'hotel' && K.inRing(p, q.o) && (!f || q.t > f.t)) f = q; });
    if (!f) return;
    R.mass(f, { facade: 'stone', color: '#f3dccb', crown: 8, cornice: { h: .9, out: .5 }, lit: .34, parapet: 1, plant: .5 });
    R.walls(K.offset(f.o, -.3), f.t - 6, f.t + 1, R.L.light(purple, 1.25), f.t - 6);
    R.glow(f.c[0], f.c[1], f.t + 1.2, 40, 30, 0, purple, .06);
  });
  var y = cas ? cas.t + .2 : 12.2;
  R.deck(clipToRing(deck, cas ? cas.o : deck), [], y, .02);
  poolRings(ctx.data, deck).forEach(function (p) { R.pool(p, y); if (K.area(p) > 80) R.loungers(p, y); });
  var t = R.at(-1984, -112); if (t) R.wallSign(t.o, t.t - 1, [0, -1], { h: 4, name: 'Palms' });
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
    R.mass(f, { facade: 'stone', color: '#ffe8d2', crown: 4, cornice: { h: .8, out: .5 }, lit: .36, parapet: 1, plant: .5 });
    R.walls(K.offset(f.o, -.2), f.t - 4.2, f.t - 3.6, R.L.light(red, 1.3), f.t - 4.2);
  });
  var t = R.at(1512, -633); if (t) R.wallSign(t.o, t.t - 1, [0, 1], { h: 3.2, name: 'Virgin Hotels' });
  var region = [[1490, -620], [1680, -620], [1680, -490], [1490, -490]];
  var pr = poolRings(ctx.data, region);
  if (pr.length) { R.deck(clipToRing(K.offset(hull([].concat.apply([], pr)), -7), region), [], .12, .02); pr.forEach(function (p) { R.pool(p, .12); if (K.area(p) > 80) R.loungers(p, .12); }); }
  R.autoAll();
  return R.finish();
};

/* =============================== local helpers =============================== */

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
  var pts = spline(P, 9), n = pts.length, Lt = R.L.trim(.95, '#ff2a1e'), Ls = R.L.trim(.14, '#c8c0b8'), Ll = R.L.light('#ffd0a0', 1.6);
  for (var i = 0; i < n; i++) {
    var a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, sx = dy / l * .6, sy = -dx / l * .6;
    beam3(R, [a[0] + sx, a[1] + sy, a[2]], [b[0] + sx, b[1] + sy, b[2]], .5, .45, Lt);
    beam3(R, [a[0] - sx, a[1] - sy, a[2]], [b[0] - sx, b[1] - sy, b[2]], .5, .45, Lt);
    beam3(R, [a[0], a[1], a[2] - .7], [b[0], b[1], b[2] - .7], .8, .8, Lt);
    if (i % 4 === 0) {
      if (clear.some(function (q) { return Math.hypot(a[0] - q[0], a[1] - q[1]) < q[2]; })) continue;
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
/* a round turret: white stone drum, lit band, coloured cone roof, gold finial */
function turret(R, x, y, r, y0, yt, ch, wall, cone) {
  var seg = r > 4 ? 16 : 10;
  R.lathe(x, y, [[r, y0], [r, yt]], seg, R.facade('stone', { H: yt - y0, crown: 0, lit: r > 4 ? .18 : 'blank', color: wall }));
  R.lathe(x, y, [[r + .35, yt - .9], [r + .35, yt]], seg, R.L.trim(.5, wall));
  R.cap(K.circle(x, y, r + .35, seg), [], yt, R.L.roof(.4));
  R.lathe(x, y, [[r * 1.12, yt], [r * .03, yt + ch]], seg, R.L.trim(.48, cone));
  R.lathe(x, y, [[.18, yt + ch - .2], [.18, yt + ch + Math.max(1, r * .4)]], 4, R.L.light('#ffd070', 1.4));
}
/* crenellation: merlons along a ring's top */
function merlons(R, ring, y, w, gap, h, L) {
  for (var i = 0; i < ring.length; i++) {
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
/* seated lion (bronze, floodlit) on a top surface at y0, height H, facing direction rot */
function lion(R, x, y, y0, H, rot) {
  var k = H / 13.5, c = Math.cos(rot), s = Math.sin(rot), Lb = R.L.trim(.36, '#ffbe5a'), Ld = R.L.trim(.26, '#e8a040');
  var P = function (u, v) { return [x + (u * c - v * s) * k, y + (u * s + v * c) * k]; };
  var h = R.lathe, p;
  R.box(x, y, y0, 9.5 * k, 7.5 * k, .6 * k, rot, R.L.trim(.14, '#d8c8a8'));
  p = P(-1.8, 0); h(p[0], p[1], [[.1, y0 + .6 * k], [3.0 * k, y0 + .8 * k], [3.4 * k, y0 + 2.6 * k], [3.0 * k, y0 + 4.6 * k], [2.0 * k, y0 + 6.2 * k], [.2, y0 + 6.8 * k]], 12, Lb);   // haunches
  p = P(.4, 0); h(p[0], p[1], [[2.2 * k, y0 + 3 * k], [2.5 * k, y0 + 6 * k], [2.1 * k, y0 + 8.6 * k], [1.2 * k, y0 + 9.6 * k]], 12, Lb);                               // chest
  p = P(1.4, 0); h(p[0], p[1], [[.2, y0 + 7.6 * k], [2.2 * k, y0 + 8.4 * k], [2.8 * k, y0 + 10 * k], [2.4 * k, y0 + 11.6 * k], [1.2 * k, y0 + 12.6 * k], [.1, y0 + 12.9 * k]], 12, Ld); // mane
  p = P(3.0, 0); h(p[0], p[1], [[.1, y0 + 9 * k], [1.3 * k, y0 + 9.4 * k], [1.4 * k, y0 + 10.8 * k], [.9 * k, y0 + 11.7 * k], [.1, y0 + 12 * k]], 10, Lb);            // face
  p = P(3.9, 0); R.box(p[0], p[1], y0 + 9.4 * k, 1.4 * k, 1.4 * k, 1.1 * k, rot, Lb, Lb);                                                                              // muzzle
  [-1, 1].forEach(function (sv) {
    var q = P(2.4, sv * 1.1); h(q[0], q[1], [[.75 * k, y0 + .6 * k], [.6 * k, y0 + 4 * k], [.7 * k, y0 + 6.5 * k]], 8, Lb);                                         // forelegs
    q = P(3.1, sv * 1.1); R.box(q[0], q[1], y0 + .6 * k, 1.8 * k, 1.1 * k, .8 * k, rot, Lb, Lb);                                                                       // paws
  });
  p = P(-4.6, 1.6); R.box(p[0], p[1], y0 + .6 * k, 3.4 * k, .7 * k, .6 * k, rot + .3, Lb, Lb);                                                                         // tail
}
})();
