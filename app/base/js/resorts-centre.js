/*
 * resorts-centre.js - Bellagio, Caesars Palace and Paris Las Vegas, built with ResortKit (js/resortkit.js).
 * These three are the worked examples for the other resort files: copy the pattern.
 *
 *   1. R = ResortKit.begin(ctx, {color})           the place colour is the facade light
 *   2. find footprints by a point inside them        R.at(x, y)   (data space: x east, y north)
 *   3. dress the signature buildings                 R.mass(fp, {...}), roofs, crowns, pools, signs
 *   4. R.autoAll()                                    everything else gets sensible defaults
 *   5. return R.finish()                              2 draw calls, world coordinates
 *
 * Every R.at() is guarded (if (fp) ...) so a change in the data never breaks the build.
 */
(function () {
'use strict';
var K = window.ResortKit; if (!K) return;
var SR = window.StripResorts = window.StripResorts || { builders: {} };
SR.builders = SR.builders || {};
var C = K.C, PI = Math.PI;

/* ------------------------------------------------------------------------------------------ */
/*  BELLAGIO: three-wing curved cream tower, verdigris crown roofs, central cupola, Spa Tower,  */
/*  Italianate lakeside village, Via Bellagio glass vault, conservatory, pool courtyard.        */
/* ------------------------------------------------------------------------------------------ */
SR.builders['bellagio'] = function (ctx) {
  var R = K.begin(ctx, { color: '#ffd9a6' });                 // warm cream floodlight (photos), not cold white
  // realism step 1 (owner, 2026-12-17: "make it as hyper realistic as possible"): the roof is a muted verdigris in the photos,
  // not a bright cyan; the tower facades take the Bellagio style (style: 1 in js/resortkit.js, kStone): paired bays between piers,
  // a cornice band two thirds up, arched windows on top, and fewer lit rooms (the photos show most rooms dark or dim)
  var crownRoof = { type: 'slope', h: 6, inset: 5.5, color: '#98a294', pattern: 1, uplight: .12, ridgeK: .05 };   // pale weathered metal, only faintly green (photo of April 2026)

  // main tower: Y of three wings, the curved east wings face the lake
  var main = R.at(-440, -210);
  if (main) {
    // the two lakeside wings step down at their ends: the last third of each is about 12 m lower, without the arched top floor
    // (photos 2019, 2021-10-05, 2026-05-13; the height is read off them, about 2 m either way). The west wing is in no picture: left as it was
    var D = SR.details, cut = [[.19, .982, 80], [.19, -.982, 80]], core = main.o, ends = [];
    if (D && D.clipHalf) cut.forEach(function (q) { var c = q[0] * -346.5 + q[1] * -209.5 + q[2], e = D.clipHalf(main.o, -q[0], -q[1], -c), n = D.clipHalf(core, q[0], q[1], c); if (e && n) { core = n; ends.push({ r: e, q: q, c: c }); } });
    var info = R.mass(main, { ring: core, facade: 'stone', style: 1, top: main.t - 6, crown: 9, cornice: { h: 1.3, out: .9 }, parapet: .3, lit: .17,
      roof: crownRoof, clear: [[-346.5, -209.5, 16]] });
    if (ends.length) D.quiet(R, function () {
      var T = main.t - 18, Lc = R.L.trim(.24, '#ffe6bc', '#e4d6bc'), Lw = R.L.trim(.11, '#ffe6bc', '#e4d6bc');
      ends.forEach(function (e) {
        R.walls(e.r, 0, T, info.L, 0); D.crownBand(R, e.r, T - 1.3, T + .5, .9, Lc); R.walls(K.offset(e.r, -.12), T - 3.4, T - 1.3, R.L.light('#ffe6bc', .34), T - 3.4);
        R.cap(e.r, [], T + .3, R.L.roof(.45)); R.plant(e.r, [], T + .3, { density: .5, skylights: 0 });
        for (var i = 0; i < core.length; i++) { var p = core[i], r = core[(i + 1) % core.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]);   // the blank wall left standing above the lower roof
          if (l < 8 || Math.abs(e.q[0] * p[0] + e.q[1] * p[1] - e.c) > .2 || Math.abs(e.q[0] * r[0] + e.q[1] * r[1] - e.c) > .2) continue;
          D.panel(R, (p[0] + r[0]) / 2, (p[1] + r[1]) / 2, (r[0] - p[0]) / l, (r[1] - p[1]) / l, e.q[0], e.q[1], l, T, main.t - 7, .15, Lw); }
      });
    });
    R.floods(main.o, 9.05, { off: 1.4 });
    litLedge(R, main.o, 27);                                       // the lit ledge low on the tower (photos 2021-10-05, 2026-05-13); no name stands on this wall
  }
  var cup = R.at(-346.5, -209.5);                                // central cupola on the tower roof
  if (cup && cup !== main) { R.use(cup); R.cupola(-346.5, -209.5, 10, main ? main.t : 120, { drum: 13, dome: 4.5, color: '#ffe2b8', tile: '#c8bda6' });   // a low pale cap, not a green dome (same photos)
    if (SR.details) lanternName(R, -346.5, -209.5, 10.9, (main ? main.t : 120) + 2.2); }

  // Spa Tower (south)
  var spa = R.at(-437, -450);
  if (spa) { R.mass(spa, { facade: 'stone', style: 1, top: spa.t - 6, crown: 9, cornice: { h: 1.3, out: .9 }, parapet: .3, lit: .17, roof: crownRoof }); R.floods(spa.o, 9.05, { off: 1.4 }); litLedge(R, spa.o, 27); }

  // the casino podium; its hole is the pool courtyard
  var casino = R.at(-560, -200);
  if (casino) {
    R.mass(casino, { facade: 'podium', plant: 1.1, skylights: 6, clear: [[-346, -209, 70], [-437, -450, 30], [-365, -332, 30]] });
    casino.h.forEach(function (hole) {
      R.deck(hole, [], .3, .01);
      // formal garden beds along the courtyard edges, low hedges on the axis
      var bb = K.obb(hole);
      [[-.32, .38], [.32, .38], [-.32, -.38], [.32, -.38]].forEach(function (q) {
        var c = Math.cos(bb.rot), s = Math.sin(bb.rot), u = q[0] * bb.w, v = q[1] * bb.d, x = bb.cx + u * c - v * s, y = bb.cy + u * s + v * c;
        var bed = K.rect(x, y, bb.w * .18, bb.d * .14, bb.rot);
        if (bed.every(function (p) { return K.inRing(p, hole); })) R.lawn(bed, [], .45);
      });
    });
  }
  // pools in the courtyard (real OSM pools)
  poolsIn(R, ctx.data, casino && casino.h[0], .3, { loungers: true });
  if (casino && casino.h[0]) { var hb = K.obb(casino.h[0]); R.cabanas(hb.cx - Math.cos(hb.rot) * hb.w * .42 + Math.sin(hb.rot) * hb.d * .4, hb.cy - Math.sin(hb.rot) * hb.w * .42 - Math.cos(hb.rot) * hb.d * .4, hb.rot, 6, .3); }

  // Via Bellagio: glass barrel vault along the north of the lake
  var via = R.at(-165, -106);
  if (via && via.b > 5) {
    R.use(via); var g = R.ground(via);
    R.walls(via.o, g, via.b, R.facade('podium', { H: via.b - g }), g);
    var glassTeal = R.L.glassRoof('#8fe8cc', .3);
    R.barrel(-197.5, -112.5, 36, 9.5, Math.atan2(15, 35), via.b, 3.6, glassTeal, 12);
    R.barrel(-150, -103.5, 62, 9.5, Math.atan2(8, 62), via.b, 3.6, glassTeal, 12);
    R.cap(via.o, [], via.b, R.L.roof(.3));
  }
  // conservatory: glazed hip roof over the lobby garden
  var cons = R.at(-365, -332);
  if (cons) { var cg = R.ground(cons), ins = 9; R.use(cons);
    R.walls(cons.o, cg, cons.b, R.facade('stone', { H: cons.b - cg, color: '#ffd9a6' }), cg);
    var inner = R.slope(cons.o, cons.b, 4.5, ins, R.L.glassRoof('#b9f0c8', .34));
    R.cap(inner, [], cons.b + 4.5, R.L.glassRoof('#b9f0c8', .34));
    R.band(cons.o, K.offset(cons.o, .4), cons.b + .02, cons.b + .02, R.L.trim(.35));
    R.glow(-365, -332, cons.b + 5, 26, 22, 0, '#a8f0c8', .06);
  }
  // porte-cochere at the north entrance
  var pc = R.at(-232, -100);
  if (pc && pc.b > 3) { R.use(pc); R.canopy(pc.o, pc.b, pc.t, { ground: 0, color: '#ffd9a6' }); }

  // the Italianate village along the lake: stucco, arcades, terracotta hip roofs, small copper domes
  [[-332, -200], [-262, -229], [-245, -183], [-247, -148], [-250, -332]].forEach(function (p) {
    var f = R.at(p[0], p[1]); if (!f || R.used[f.i] || f.t > 30) return;
    if (f.roof === 'dome') return; // domes are handled by autoAll
    var g = R.ground(f), fb = K.obb(f.o), ins = Math.min(fb.d * .4, 7), rh = Math.max(1.6, ins * .55);
    R.mass(f, { facade: 'stone', top: Math.max(g + 4, f.t - rh), crown: 0, parapet: 0, lit: .45,
      roof: { type: 'slope', h: rh, inset: ins, color: C.terracotta, pattern: 2, uplight: .25, ridge: false }, plant: 0 });
  });

  // the sign: a cream stone panel with a dark screen beside a bell tower, on the island of the drive south of the lake (photo of April 2026)
  bellagioSign(R, -92, -428.5);
  // the arcaded stone bridge that carries the drive along the lake's south-west shore (photos 2019, 2026-05-13)
  lakeBridge(R);

  // parking garage, back-of-house, small domes and everything else
  var park = R.at(-330, -410); if (park && park.kind === 'parking') R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  CAESARS PALACE: warm-white towers with classical crowns and temple roofs, the Colosseum,   */
/*  the Garden of the Gods pools, fountains and temple fronts toward the Boulevard.             */
/* ------------------------------------------------------------------------------------------ */
SR.builders['caesars-palace'] = function (ctx) {
  var R = K.begin(ctx, { color: '#f6e6cc' });                 // warm white
  var gold = '#ffd38a';

  // towers: stone, lit crown, cornice, and a pale gable "temple" roof that reads from above
  [[-400, 195], [-400, 40], [-260, 30], [-280, 270], [-282, 135], [-295, 205], [-240, 190]].forEach(function (p, k) {
    var f = R.at(p[0], p[1]); if (!f || R.used[f.i] || f.kind !== 'hotel') return;
    var tall = f.t > 60, bb = K.obb(f.o), rh = tall ? Math.min(6, bb.d * .2) : 0;
    var info = R.mass(f, { facade: 'stone', crown: tall ? 8 : 5, cornice: { h: tall ? 1.4 : 1, out: tall ? 1 : .7 }, parapet: .9, lit: .3, plant: tall ? .5 : .8 });
    R.floods(f.o, 10.05, { off: 1.2 });
  });
  // the temple fronts that mark every tower: a bay standing a little out of the wall with tall columns, a pediment, and the name in
  // red under it where the photos show it (2019-06-30, 2026-04-24, 2026-05-13; only the south and east sides are pictured)
  [[-404, 180.2, 0, -1, 27, 133, 0], [-455, 182.3, 0, -1, 24, 133, 0], [-353, 178.2, 0, -1, 24, 133, 0], [-317.4, 191.5, 1, 0, 29, 133, 2],
    [-253, 7.4, 0, -1, 44, 111, 1], [-188.1, 27, 1, 0, 27, 111, 1], [-366, 22.8, 0, -1, 32, 107, 0], [-232, 244, 1, 0, 23, 71, 0], [-263, 130.6, 1, 0, 29, 52, 1]].forEach(function (q) { templeBay(R, q); });

  // the Colosseum: drum with columns and LED screens toward the entrance, ribbed shallow dome
  var cx = -215.5, cy = 322.5, r = 38.2;
  // a blank pale drum with a ring of blind round arches between pilasters, no windows and no screens (photo 2025-07 of its Boulevard side)
  R.lathe(cx, cy, [[r, 0], [r, 24]], 48, R.facade('stone', { H: 24, crown: 5, lit: 'blank', color: '#fff0d8' }));
  if (SR.details) SR.details.quiet(R, function () { var D = SR.details, Lp = R.L.trim(.13, '#f0f0ff', '#dedcd6'), Li = R.L.trim(.1, '#ffe8c4', '#c4a878');
    [[10.6, 11.6], [21.4, 22.4]].forEach(function (q) { R.lathe(cx, cy, [[r + .1, q[0] - .4], [r + .6, q[0]], [r + .6, q[1]], [r + .1, q[1]]], 48, Lp); });
    for (var i = 0; i < 28; i++) { var a = (i + .5) / 28 * PI * 2, c = Math.cos(a), s = Math.sin(a), X = cx + c * r, Y = cy + s * r; D.arch(R, X, Y, -s, c, c, s, 5.2, 12.4, 20.6, .2, Lp); D.arch(R, X, Y, -s, c, c, s, 4.1, 12.4, 20, .3, Li);
      a = i / 28 * PI * 2; c = Math.cos(a); s = Math.sin(a); D.panel(R, cx + c * r, cy + s * r, -s, c, c, s, 1, 11.6, 21.4, .35, Lp); } });
  R.lathe(cx, cy, [[r + .8, 23.2], [r + .8, 25.2]], 40, R.L.trim(.5, gold));
  R.cap(K.circle(cx, cy, r + .8, 40), [], 25.2, R.L.trim(.2, '#e8dcc4'));
  R.dome(cx, cy, r - 3, 25.2, 8, R.L.tile('#9aa0a8', 1, .2), 40, 6);
  R.lathe(cx, cy, [[6, 33], [6, 34.2], [4.5, 34.2]], 24, R.L.light(gold, 1.2));
  R.floods(K.circle(cx, cy, r, 40), 0, { off: 2 });
  R.glow(cx, cy, .35, r + 18, r + 18, 0, '#fff0d8', .1);

  // casino podium (the Colosseum circle and tower bases kept clear of plant)
  var casino = R.fps.filter(function (f) { return f.kind === 'casino' && f.area > 50000; })[0];      // by kind: at the old point the taller convention hall was found instead
  // the map's outline fills the space under the entrance canopy: the front wall is set back to the canopy's inner curve
  var canopy = SR.details ? R.fps.filter(function (f) { return f.b > 3 && K.inRing([-178, 128], f.o); })[0] : null, cr = casino && casino.o;
  if (canopy && cr) { var back = [[-186, 99], [-190.7, 110], [-192.8, 119], [-192.4, 136], [-188.9, 148], [-183.2, 157]], out = [], put = false;
    cr.forEach(function (p) { if (Math.hypot(p[0] + 165, p[1] - 128) < 18 && p[0] > -170) { if (!put) { out = out.concat(back); put = true; } return; } out.push(p); }); if (put && K.area(out) > 80000) cr = out; }
  if (casino) R.mass(casino, { ring: cr, facade: 'podium', color: gold, plant: 1, skylights: 5, clear: [[-163, 191, 27], [cx, cy, r + 6], [-400, 195, 90], [-282, 190, 60]] });

  // Garden of the Gods: deck, lawns, the real pools, cabanas
  var gx0 = -512, gx1 = -346, gy0 = 60, gy1 = 176;
  var deck = [[gx0, gy0], [gx1, gy0], [gx1, gy1], [gx0, gy1]];
  R.deck(deck, [], .3, .01);
  R.lawn(K.rect(-460, 132, 40, 14, 0), [], .45); R.lawn(K.rect(-365, 150, 26, 16, 0), [], .45); R.lawn(K.rect(-470, 74, 36, 10, 0), [], .45);
  poolsIn(R, ctx.data, deck, .3, { loungers: true });
  R.cabanas(-505, 168, 0, 7, .3); R.cabanas(-350, 66, PI / 2, 5, .3);
  var tp = [-397, 107]; R.tholos(tp[0], tp[1], 3.5, .6, 4.2, { color: '#fff3e0' });        // island temple in the Temple Pool

  // fountains and temple fronts toward the Boulevard
  [[-93, 126, 7], [-151, 126, 3], [-66, -4, 5]].forEach(function (f) {
    var w = fountainAt(ctx.data, f[0], f[1]); if (w) R.pool(w, .2, { color: '#5fc8ff', k: .75, halo: .08, coping: .9 });
    R.jets(f[0], f[1], f[2], .6, f[2] > 4 ? 10 : 6, 5);
  });
  var tf = R.at(-71, 80); if (tf) { R.use(tf); var tb = K.obb(tf.o); R.temple(tb.cx, tb.cy, Math.max(tb.w, tb.d), Math.min(tb.w, tb.d), PI / 2, 0, 7.5, { cols: 10, k: .42, color: '#fff3e0' }); }
  // the round entrance by the Boulevard in front of the Colosseum: a low white dome on a lettered frieze, dark marble behind white columns (photo 2025-07)
  var rd = R.at(-75, 290); if (rd && rd.area < 400 && SR.details) { R.use(rd); roundEntrance(R, rd.c[0], rd.c[1], Math.sqrt(rd.area / PI)); }
  // the great curved canopy over the main entrance, hollow side to the fountains, and the red tiled roof of the wing beside it (photos 2026-04-24, 2026-05-13)
  if (canopy) { R.use(canopy); entranceCanopy(R); }
  [[-160, 40], [-75, 290]].forEach(function (p) { var f = R.at(p[0], p[1]); if (!f || R.used[f.i]) return; R.use(f); var rr = Math.sqrt(f.area / PI); R.tholos(f.c[0], f.c[1], rr * .82, 0, Math.max(4.5, f.t - 3), { color: '#fff3e0' }); });

  caesarsSign(R, -70, 168);

  [[-560, 300], [-400, 300], [-616, 460]].forEach(function (p) { var f = R.at(p[0], p[1]); if (f && f.kind === 'parking' && !R.used[f.i]) R.parking(f); });
  R.autoAll();
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  PARIS LAS VEGAS: gold hotel X with a slate mansard and dormers, casino with opera and      */
/*  Louvre-style pavilions, the Arc de Triomphe on the roundabout, the balloon sign, the pool  */
/*  on the casino roof. The Eiffel Tower is a hero model: its footprint stays clear.           */
/* ------------------------------------------------------------------------------------------ */
SR.builders['paris'] = function (ctx) {
  var R = K.begin(ctx, { color: '#f3b847' });
  var eiffel = (ctx.special && ctx.special['eiffel-tower']) || { x: 29.8, y: -280.7, dims: { base: 56 } };
  var clearE = [eiffel.x, eiffel.y, (eiffel.dims && eiffel.dims.base || 56) * .8];

  // hotel tower: the X, gold floodlit, mansard with dormers
  var tower = R.at(183, -282);
  if (tower) {
    R.mass(tower, { facade: 'stone', top: tower.t - 11, crown: 7, cornice: { h: 1.2, out: .8 }, parapet: .4, lit: .34,
      roof: { type: 'mansard', h: 11, inset: 3.2, color: '#6f86a8', dormers: true, uplight: .4 } });
    R.floods(tower.o, 9.05, { off: 1.3 });
    // the wing ends stand up as pavilions with their own steep roofs, the one toward the Boulevard corner the tallest; no name on the walls
    // (photo 2026-09-26, which shows three of the four ends; the fourth is left as it was)
    if (SR.details) SR.details.quiet(R, function () {
      [[127.8, -336.2, PI / 4, 12], [237.2, -337.3, -PI / 4, 3], [126.6, -227.3, -PI / 4, 3]].forEach(function (q) {
        var c = Math.cos(q[2]), n = q[0] < 180 ? 1 : -1, x = q[0] + c * 8.5 * n, y = q[1] + Math.sin(q[2]) * 8.5 * n, T = tower.t - 11, ring = K.rect(x, y, 19, 21.5, q[2]);
        R.walls(ring, T - 2, T + q[3], R.facade('stone', { H: q[3] + 2, crown: 0, lit: .3 }), T - 2); R.band(K.offset(ring, -.7), ring, T + q[3], T + q[3], R.L.trim(.3, '#ffd9a0', '#dccaa8'));
        var inn = R.mansard(ring, T + q[3], 13, 4.2, { color: '#6f86a8', dormers: true, uplight: .4 }); R.cap(inn, [], T + q[3] + 13, R.L.roof(.4)); });
    });
  }

  // casino podium, Eiffel legs and the pool deck kept clear
  var casino = R.at(280, -250);
  // the pool deck on the casino roof between the tower's west wings (the real OSM pool is there)
  var deckRing = [[157, -282.5], [117, -242], [80, -258], [80, -307], [117, -323]];
  if (casino) R.mass(casino, { facade: 'podium', plant: 1, skylights: 4, clear: [clearE, [183, -282, 62], [110, -282, 46], [82, -378, 32]] });
  var dy = casino ? casino.t + .05 : 9.05;
  R.deck(deckRing, [], dy, .015);
  poolsIn(R, ctx.data, deckRing, dy, { loungers: true });
  R.cabanas(124, -250, -PI / 4, 5, dy); R.cabanas(96, -312, PI / 4, 4, dy);
  R.lawn(K.rect(140, -282, 12, 7, 0), [], dy + .1);

  // Louvre-style pavilion on the casino's north front
  R.box(92, -228, casino ? casino.t : 9, 36, 18, 11, 0, R.facade('stone', { H: 20, crown: 3, lit: .4 }), R.L.roof());
  R.mansard(K.rect(92, -228, 36, 18, 0), 20, 5, 2, { color: C.slate, dormers: true, spacing: 3 });
  R.cap(K.offset(K.rect(92, -228, 36, 18, 0), 2), [], 25, R.L.roof(.4));

  // opera house: gold stone, green copper roof and dome, gilded statues
  var op = R.at(29, -331);
  if (op) { var ob = K.obb(op.o);
    R.mass(op, { facade: 'stone', top: op.t - 6, crown: 3, cornice: { h: 1, out: .6 }, parapet: .5, lit: .5,
      roof: { type: 'slope', h: 2.5, inset: 4, color: C.verdigris, pattern: 1, uplight: .3 }, plant: 0 });
    R.dome(ob.cx + 2, ob.cy, 6.5, op.t - 3.5, 5, R.L.tile(C.verdigris, 1, .35), 20, 6);
    K.rect(ob.cx, ob.cy, ob.w - 1, ob.d - 1, ob.rot).forEach(function (p) { R.box(p[0], p[1], op.t - 6 + .5, .8, .8, 2.2, 0, R.L.light('#ffcf6a', 1.4)); });
  }

  // Arc de Triomphe on the driveway roundabout
  var pn = R.at(82, -368), ps = R.at(82, -389), sp = R.at(82, -378);
  if (pn && ps) {
    var Ls = R.facade('stone', { H: 23.1, crown: 4, lit: 'blank', color: '#ffcf80' });
    [pn, ps].forEach(function (f) { R.use(f); R.walls(f.o, 0, f.t, Ls, 0); R.cap(f.o, [], f.t, R.L.trim(.3, '#ffcf80')); });
    if (sp) { R.use(sp); R.walls(sp.o, sp.b, sp.t, Ls, 0); R.cap(sp.o, [], sp.b, R.L.light('#ffd9a0', 1.1), true); R.cap(sp.o, [], sp.t, R.L.trim(.3, '#ffcf80')); }
    var ab = K.obb((sp || pn).o);
    R.box(82.5, -378.5, 23.1, 30.6, 16.6, .9, PI / 2, R.L.trim(.55, '#ffcf80'), R.L.trim(.3, '#ffcf80'));     // cornice / attic cap
    R.floods(K.rect(82.5, -378.5, 15, 30, PI / 2), 0, { off: 3, spacing: 7.5, k: 2 });
    R.glow(82.5, -378.5, .4, 26, 26, 0, '#ffcf80', .2);
  }

  // the balloon sign by the Boulevard
  var bl = R.at(-3, -399);
  if (bl) { R.use(bl); balloon(R, bl.c[0], bl.c[1], bl.t); }

  var park = R.at(370, -300); if (park && park.kind === 'parking') R.parking(park);
  monAmiGabi(R);
  R.autoAll();
  return R.finish();
};

/* ------------------------------------------------------------------------------------------ */
/*  MON AMI GABI, a trial of one restaurant front (owner, 2026-12-17: "it'd be cool if you      */
/*  could actually see the 3D model of the actual restaurant front. Like Mon Ami Gabi").        */
/*  From the credited photo (photos/mon-ami-gabi.jpg, Tomas Del Coro, CC BY-SA 2.0) and the     */
/*  owner's night photo: a single-storey glass pavilion in green-painted ironwork against       */
/*  Paris's cream front, a long coral-red sloped awning whose red band is lettered in gold,     */
/*  a patio behind a green iron railing with red market umbrellas and green lamp posts, low     */
/*  hedges and black and white bollards at the kerb. Where it stands is read from the night     */
/*  photo (on the Boulevard just south of the Eiffel Tower's legs, before the opera house);     */
/*  the sizes are estimated from the photo, not measured.                                       */
/* ------------------------------------------------------------------------------------------ */
// the map data has two plain blocks where the restaurant stands (a 9 m and a 6 m retail outline on the Boulevard front between
// the Eiffel Tower's legs and the opera house); its own model takes their place (js/strip.js leaves plain blocks in this ring out)
SR.replaces = (SR.replaces || []).concat([{ ring: K.rect(-2.6, -334, 12, 40, 0), why: 'Mon Ami Gabi' }]);
function monAmiGabi(R) {
  var FX = 6.4, Y0 = -352, Y1 = -315, cy = (Y0 + Y1) / 2, len = Y1 - Y0;   // Paris's front (x) and the pavilion's ends (y)
  var px0 = FX - 10, iron = R.L.trim(.6, '#4aa894'), cream = R.L.trim(.4, '#e9dcc0');
  // pavilion: floor, warm-lit glass walls, green mullions every 2.3 m, a transom bar, the cornice under the awning
  R.deck(K.rect((px0 + FX) / 2, cy, FX - px0, len, 0), [], .3, .2, '#bfae92');
  var glass = R.L.light('#f0a860', .32);                                                 // warm rooms seen through the glass
  R.box(px0 + .05, cy, .3, .1, len, 4.3, 0, glass);                                     // the long front, toward the Boulevard
  R.box((px0 + FX) / 2, Y0 + .05, .3, FX - px0, .1, 4.3, 0, glass);                       // the two ends
  R.box((px0 + FX) / 2, Y1 - .05, .3, FX - px0, .1, 4.3, 0, glass);
  for (var y = Y0; y <= Y1 + .01; y += len / 28) R.box(px0 - .05, y, .3, .2, .2, 4.3, 0, iron);  // green iron every 1.2 m
  R.box(px0 - .05, cy, .3, .26, len + .3, .7, 0, iron);                                    // the green base under the glass
  R.box(px0 - .05, cy, 3.0, .3, len + .3, .3, 0, iron); R.box(px0 - .05, cy, 3.75, .3, len + .3, .55, 0, iron);  // transom and frieze
  R.box(px0 - .1, cy, 4.6, .5, len + .6, .35, 0, cream);
  // awning: coral canvas sloping down toward the street, its red band lettered in gold
  R.hip(px0 + 4.4, cy, len + 1.2, 10.2, PI / 2, 4.95, 2.2, R.L.canvas('#e07a68', .36));
  R.box(px0 - .55, cy, 3.95, .14, len + 1.2, 1.0, 0, R.L.trim(.42, '#a8232c'));
  var words = ['POISSON', 'FRUITS DE MER', 'PLAT DU JOUR', 'MON AMI GABI', 'VINS', 'MOULES', 'STEAK-FRITES', 'POISSON'];
  var wsz = [1, 1.6, 1.6, 2.2, .7, 1.1, 1.7, 1], tot = wsz.reduce(function (a, b) { return a + b; }, 0), at = Y1 - .3;
  words.forEach(function (w, i) {                                                        // north to south, as read from the pavement
    var span = (len - .6) * wsz[i] / tot, c = at - span / 2; at -= span;
    R.wallSign(K.rect(px0 - .62, c, .1, span, 0), 4.95, [-1, 0], { name: w, h: w === 'MON AMI GABI' ? .62 : .5, drop: .2, color: '#ffd27a', k: .9 });
  });
  // patio: pavers, the green railing with posts, tables under red umbrellas (some closed), lamp posts, warm light
  var rx = px0 - 8.6;
  R.deck(K.rect((rx + px0) / 2, cy, px0 - rx, len, 0), [], .12, .15, '#a99d88');
  R.box(rx, cy, .12, .07, len, .95, 0, iron); R.box(rx, cy, 1.02, .12, len, .07, 0, iron);
  for (y = Y0; y <= Y1 + .01; y += 2.6) R.box(rx, y, .12, .12, .12, 1.0, 0, iron);
  var red = R.L.canvas('#c8302e', .32), white = R.L.trim(.4, '#e8e2d6'), n = 0;
  for (var row = 0; row < 2; row++) for (y = Y0 + 2.6; y < Y1 - 1.5; y += 4.2) {
    var ux = rx + 2.4 + row * 3.5, uy = y + row * 2.1, shut = ((n++ * 7) % 5) === 0;
    R.cyl(ux, uy, .05, .12, shut ? 2.9 : 2.5, 5, white);
    if (shut) R.cone(ux, uy, .28, 1.0, 2.0, red, 6);                                      // a furled umbrella
    else { R.cone(ux, uy, 1.6, 2.2, .55, red, 10); R.cyl(ux, uy, .48, .12, .86, 8, white, white); }
  }
  for (y = Y0 + 1; y <= Y1 - .5; y += 6.6) {
    R.cyl(rx + .35, y, .07, .12, 3.4, 6, iron);
    R.box(rx + .35, y, 3.4, .32, .32, .45, 0, R.L.light('#ffdca0', 1.6));
    R.glow(rx + 2, y, .2, 4.5, 4.5, 0, '#ffc98a', .12);
  }
  R.glow((rx + FX) / 2, cy, .25, (FX - rx) / 2 + 2, len / 2 + 2, 0, '#ffcf94', .08);
  // the kerb side: low hedges in planters and black and white bollards
  var leaf = R.L.lawn('#56844a');
  [[Y0, cy - 3], [cy + 3, Y1]].forEach(function (q) { R.box(rx - 3.2, (q[0] + q[1]) / 2, .1, .9, q[1] - q[0], .8, 0, leaf, leaf); });
  for (y = Y0; y <= Y1 + .01; y += 3.1) R.cyl(rx - 5.2, y, .16, 0, 1.0, 6, R.L.trim(.25, (Math.round((y - Y0) / 3.1) % 2) ? '#1a1a1c' : '#e8e8e4'), R.L.trim(.4, '#e8e8e4'));
}

/* ---------------- helpers shared by the three ---------------- */
/* a projecting ledge with a line of light washing the wall above it */
function litLedge(R, ring, y) {
  var o = K.offset(ring, -.7), L = R.L.trim(.12, '#ffe6bc', '#d8c8aa'); R.walls(o, y - 1.3, y, L, y - 1.3); R.band(o, ring, y, y, L);
  R.walls(K.offset(ring, -.12), y, y + 1.9, R.L.light('#ffe6bc', .36), y);
}
/* the name round the lantern, toward the lake, one letter at a time on the curve (photos 2019, 2021-10-05, 2026-05-13) */
function lanternName(R, x, y, r, h) {
  var D = SR.details, w = [.7, .6, .58, .58, .9, .86, .06, .9], t = 'BELLAGIO', H = 2.7, tot = 0, L = R.L.light('#fff0cc', .85); w.forEach(function (q) { tot += q + .34; });
  var a = -tot * H / r / 2; for (var i = 0; i < t.length; i++) { var m = a + (w[i] + .34) * H / r / 2, c = Math.cos(m), s = Math.sin(m); D.letters(R, t[i], x + c * r, y + s * r, -s, c, c, s, h, H, L, { weight: .12, out: .15 }); a += (w[i] + .34) * H / r; }
}
/* the sign in the drive; heights judged from the April 2026 photo against the balloon sign across the road: panel about 26 m, tower about 38 m, 6 m either way */
function bellagioSign(R, x, y) {
  var D = SR.details; if (!D) { R.pylon(x, y, 0, { h: 26, w: 10, name: 'Bellagio', color: '#ffd9a6' }); return; }
  D.quiet(R, function () { R.nPylon = (R.nPylon || 0) + 1;
    var Ls = R.L.trim(.17, '#fff0d8', '#d8cbb2'), Ld = R.L.trim(.04, '#fff', '#5a4a34'), px = x + 4, tx = x - 7;
    R.box(px, y, 0, 15, 5.4, 3, 0, Ls, Ls); R.box(px, y, 3, 13.4, 4, 20, 0, Ls, Ls); R.box(px, y, 23, 14.6, 5, 1.2, 0, Ls, Ls); R.gable(px, y, 4.4, 9, PI / 2 + PI / 2 * 0, 24.2, 1.8, Ls, { pediment: Ls });
    [1, -1].forEach(function (g) { var yy = y + g * 2; [-5.9, 5.9].forEach(function (u) { D.panel(R, px + u, yy, -g, 0, 0, g, 1.3, 3, 23, .4, Ls); });
      D.panel(R, px, yy, -g, 0, 0, g, 9.6, 4.6, 17.6, .25, R.L.led(0, '#fff', .9)); D.letters(R, 'BELLAGIO', px, yy, -g, 0, 0, g, 19.2, 1.9, Ld, { out: .3, fit: 10.2 }); });
    R.box(tx, y, 0, 6.4, 6.4, 3, 0, Ls, Ls); R.box(tx, y, 3, 5.2, 5.2, 22, 0, Ls, Ls); R.box(tx, y, 25, 6.2, 6.2, .9, 0, Ls, Ls); R.box(tx, y, 25.9, 4.8, 4.8, 5.4, 0, Ls, Ls); R.box(tx, y, 31.3, 5.8, 5.8, .8, 0, Ls, Ls);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (n) { D.arch(R, tx + n[0] * 2.4, y + n[1] * 2.4, -n[1], n[0], n[0], n[1], 2.2, 26.6, 30.6, .1, R.L.light('#ffd08a', .3)); });
    R.cyl(tx, y, 1.8, 32.1, 34.4, 10, Ls, Ls); R.dome(tx, y, 2, 34.4, 2.2, R.L.tile('#a8aca4', 1, .15), 10, 4); R.cone(tx, y, .3, 36.4, 2, Ls, 5); });
  K.spill.push({ x: x, y: y, r: 16, c: '#ffe6cc', k: .45 });
}
/* the arcade along the shore: round arches in a pale stone wall, a walk on top between two balustrades */
function lakeBridge(R) {
  var D = SR.details; if (!D) return; D.quiet(R, function () {
    var P = [[-199, -293.5], [-192, -302], [-187.5, -318], [-182, -334], [-168, -357], [-159, -369], [-136, -388], [-128, -394], [-119, -397], [-113, -398], [-88, -399]], S = [], i, j;
    for (i = 0; i < P.length - 1; i++) for (j = 0; j < 4; j++) { var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], t = j / 4, q = [0, 1].map(function (k) { return .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t); }); S.push(q); }
    S.push(P[P.length - 1]); var at = [0], n = 15, Q = []; for (i = 1; i < S.length; i++) at.push(at[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
    for (j = 0; j <= n; j++) { var d = at[at.length - 1] * j / n; for (i = 1; i < at.length - 1 && at[i] < d; i++); var f = (d - at[i - 1]) / (at[i] - at[i - 1]); Q.push([S[i - 1][0] + (S[i][0] - S[i - 1][0]) * f, S[i - 1][1] + (S[i][1] - S[i - 1][1]) * f]); }
    var Ls = R.L.trim(.15, '#f4e6e0', '#cdbfb0'), Lt = R.L.trim(.1, '#f4e6e0', '#b4a898'), Lk = R.L.trim(.02, '#6a8cff', '#232a3a');
    for (j = 0; j < n; j++) { var a = Q[j], b = Q[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, nx = -uy, ny = ux, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, rot = Math.atan2(uy, ux);   // n points over the water
      R.box(mx - nx * .7, my - ny * .7, 0, l + .3, 3, 3.9, rot, Ls, Lt); D.arch(R, mx + nx * .8, my + ny * .8, -ux, -uy, nx, ny, l * .72, .3, Math.min(3.3, .3 + l * .36), .04, Ls); D.arch(R, mx + nx * .8, my + ny * .8, -ux, -uy, nx, ny, l * .62, .3, Math.min(2.9, .3 + l * .31), .1, Lk);
      R.box(mx + nx * .85, my + ny * .85, 3.5, l + .3, .5, .4, rot, Ls, Ls); [.55, -1.95].forEach(function (o) { R.box(mx + nx * o, my + ny * o, 4.75, l + .2, .35, .2, rot, Ls, Ls); });
      R.box(a[0] + nx * .55, a[1] + ny * .55, 3.9, .9, .6, 1.2, rot, Ls, Ls); for (i = 1; i < 7; i++) R.box(a[0] + ux * l * i / 7 + nx * .55, a[1] + uy * l * i / 7 + ny * .55, 3.9, .3, .3, .85, rot, Ls, Ls, true); }
  });
}
/* a temple front on a Caesars tower: q = [x, y, facing x, facing y, width, tower height, name (0 none, 1 one line, 2 two lines on a blank wall)] */
function templeBay(R, q) {
  var D = SR.details; if (!D) return; D.quiet(R, function () {
    var x = q[0], y = q[1], nx = q[2], ny = q[3], ux = -ny, uy = nx, w = q[4], T = q[5], rot = Math.atan2(uy, ux), dp = 9, foot = T > 60 ? T * .3 : 12;
    var Ls = R.L.trim(.15, '#f0f0ff', '#dcdad4'), Ld = R.L.trim(.03, '#fff', '#3a3b40'), Lr = R.L.light('#ff3324', .85), cx = x - nx * (dp / 2 - 1.6), cy = y - ny * (dp / 2 - 1.6), blank = q[6] === 2;
    R.box(cx, cy, T - 13, w, dp, 14.5, rot, Ls, Ls); R.box(cx, cy, T - 13.8, w + 1.4, dp + 1.2, 1, rot, Ls, Ls); R.box(cx, cy, T + 1.2, w + 2, dp + 1.6, 1.2, rot, Ls, Ls);
    R.gable(cx - nx * 3, cy - ny * 3, dp + 8, w + 2, Math.atan2(ny, nx), T + 2.4, w * .19, R.L.tile('#a09a8e', 2, .1), { pediment: Ls });
    if (blank) D.panel(R, x, y, ux, uy, nx, ny, w * .62, 12, T - 13, .5, Ls);
    else { var n = Math.max(4, Math.round(w / 6.5)); for (var i = 0; i < n; i++) { var u = -w / 2 + 1.2 + i * (w - 2.4) / (n - 1); R.box(x + ux * u + nx * .7, y + uy * u + ny * .7, foot, 1.5, 1.4, T - 13.8 - foot, rot, Ls, Ls, true);
      if (i < n - 1) D.panel(R, x + ux * (u + (w - 2.4) / (n - 1) / 2), y + uy * (u + (w - 2.4) / (n - 1) / 2), ux, uy, nx, ny, (w - 2.4) / (n - 1) * .42, foot, T - 15, .25, Ld); } }
    if (q[6] === 1) D.letters(R, 'CAESARS PALACE', x + nx * 1.6, y + ny * 1.6, ux, uy, nx, ny, T - 9.5, 3.6, Lr, { weight: .12, out: .4, fit: w * .84 });
    if (blank) { D.letters(R, 'CAESARS', x + nx * 1.6, y + ny * 1.6, ux, uy, nx, ny, T - 6.5, 3, Lr, { weight: .12, out: .4 }); D.letters(R, 'PALACE', x + nx * 1.6, y + ny * 1.6, ux, uy, nx, ny, T - 11, 3, Lr, { weight: .12, out: .4 }); }
  });
}
/* the round entrance: r is the map outline's radius; the heights follow the photo's proportions against that width */
function roundEntrance(R, x, y, r) {
  var D = SR.details; D.quiet(R, function () {
    var Lw = R.L.trim(.2, '#fff4e6', '#e6e2da'), Lm = R.L.trim(.1, '#ffd8c0', '#4c2024'), Lb = R.L.trim(.03, '#fff', '#4a3524'), a0 = 0, i, a;
    R.cyl(x, y, r + 1.6, 0, .5, 28, Lw, Lw); R.cyl(x, y, r * .8, .5, 4.6, 24, Lm);
    for (i = 0; i < 16; i++) { a = i / 16 * PI * 2; R.cyl(x + Math.cos(a) * r, y + Math.sin(a) * r, .36, .5, 4.6, 7, Lw); }
    R.cap(K.circle(x, y, r + .7, 28), [], 4.6, R.L.light('#ffd09a', .3), true); R.lathe(x, y, [[r + .7, 4.6], [r + .7, 5.3], [r * .95, 5.3], [r * .95, 7], [r + .3, 7], [r + .3, 8.4], [r + 1, 8.7], [r + 1, 9.1], [r * .93, 9.2]], 28, Lw);
    for (i = 0; i < 14; i++) { a = (i + .5) / 14 * PI * 2; var c = Math.cos(a), s = Math.sin(a); if (i % 2) D.arch(R, x + c * r * .95, y + s * r * .95, -s, c, c, s, 2, 5.4, 6.7, .1, Lb, 6); }
    'CAESARSPALACECAESARSPALACE'.split('').forEach(function (t, k) { var g = k + (k > 6) + (k > 12) * 2 + (k > 19), b = PI / 2 * -1.0 + g / 31 * PI, c = Math.cos(b), s = Math.sin(b); D.letters(R, t, x + c * (r + .3), y + s * (r + .3), -s, c, c, s, 7.3, .8, Lb, { weight: .15, out: .1 }); });   // on the half toward the Boulevard
    R.dome(x, y, r * .94, 9.15, r * .36, R.L.trim(.2, '#fff8f0', '#f0eeea'), 28, 6);
    R.glow(x, y, .8, r * 2, r * 2, 0, '#ffd9a8', .1);
  });
}
/* the entrance canopy: a crescent about the middle of the round fountain; its edges are the map's outline, its heights (soffit 8 m, top 11 m,
   about 1 m either way) are read against the cars and people in the photo of 2026-05-13 */
function entranceCanopy(R) {
  var D = SR.details; D.quiet(R, function () {
    var cx = -140, cy = 128, r0 = 26.8, r1 = 53, a0 = 2.52, a1 = 3.76, n = 14, h0 = 8, h1 = 11, i, M = R.M, Lw = R.L.trim(.17, '#fff0e0', '#dedad2'), Lc = R.L.light('#ffc56a', .62), Lb = R.L.trim(.03, '#fff', '#54463a');
    var P = function (r, i) { var a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }, ring = []; for (i = 0; i <= n; i++) ring.push(P(r1, i)); for (i = n; i >= 0; i--) ring.push(P(r0, i));
    R.walls(ring, h0, h1, Lw, h0); [[h0, .5, .5], [h1 - .9, 1, .9], [h0 + 1.9, .2, .15]].forEach(function (q) { var o = K.offset(ring, -q[1]); R.walls(o, q[0], q[0] + q[2], Lw, q[0]); R.band(o, ring, q[0] + q[2], q[0] + q[2], Lw); });
    R.cap(ring, [], h0, Lc, true); R.cap(K.offset(ring, .8), [], h1 + .05, R.L.roof(.75)); R.band(ring, K.offset(ring, .8), h1 + .1, h1 + .1, Lw);
    for (i = 0; i < n; i++) { var a = a0 + (a1 - a0) * (i + .5) / n, c = Math.cos(a), s = Math.sin(a); D.arch(R, cx + c * r0, cy + s * r0, s, -c, -c, -s, .9, h0 + .65, h0 + 1.75, .06, Lb, 6); }    // the wreaths on the frieze
    [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (k) { var p = P(r1 - 2.5, 1 + k * (n - 2) / 7); R.cyl(p[0], p[1], .7, 0, h0, 8, Lw); }); [[r0 + 5, 0.6], [r0 + 14, .6], [r0 + 5, n - .6], [r0 + 14, n - .6]].forEach(function (q) { var p = P(q[0], q[1]); R.cyl(p[0], p[1], .8, 0, h0, 8, Lw); });
    var g = P((r0 + r1) / 2, n / 2); R.glow(g[0], g[1], .4, 26, 34, 0, '#ffc97a', .22); K.spill.push({ x: g[0] + 8, y: g[1], r: 38, c: '#ffcf96', k: .8 });
    R.hip(-163, 191, 50, 13, .86, 11.1, 3.6, R.L.tile('#9a5240', 2, .12)); R.box(-163, 191, 9.8, 51, 14, 1.3, .86, Lw, Lw);
  });
}
/* the white stone sign on the Boulevard: red letters over two screens between pilasters, a wide cornice (photo 2026-05-13) */
function caesarsSign(R, x, y) {
  var D = SR.details; if (!D) { R.pylon(x, y, PI / 2, { h: 30, w: 11, name: 'Caesars Palace', color: '#ffd38a' }); return; }
  D.quiet(R, function () { R.nPylon = (R.nPylon || 0) + 1; var Ls = R.L.trim(.2, '#fff0e0', '#dcd7cc'), Lr = R.L.light('#ff3a24', .9);
    R.box(x, y, 0, 13, 6, 2, 0, Ls, Ls); R.box(x, y, 2, 11, 4.4, 26.5, 0, Ls, Ls); R.box(x, y, 13, 12.4, 5.2, .9, 0, Ls, Ls); R.box(x, y, 28.5, 13.4, 6, 1.4, 0, Ls, Ls);
    [1, -1].forEach(function (g) { var yy = y + g * 2.2; [-4.7, 4.7].forEach(function (u) { D.panel(R, x + u, yy, -g, 0, 0, g, 1.3, 2, 28.5, .5, Ls); });
      D.panel(R, x, yy, -g, 0, 0, g, 7.4, 14.6, 20.6, .3, R.L.led(0, '#fff', 1)); D.panel(R, x, yy, -g, 0, 0, g, 7.4, 6, 12.4, .3, R.L.led(0, '#fff', 1));
      D.letters(R, 'CAESARS', x, yy, -g, 0, 0, g, 25.2, 1.9, Lr, { weight: .13, out: .5, fit: 7.8 }); D.letters(R, 'PALACE', x, yy, -g, 0, 0, g, 22.3, 1.9, Lr, { weight: .13, out: .5, fit: 7.8 }); }); });
  K.spill.push({ x: x, y: y, r: 18, c: '#ffe6cc', k: .55 });
}
/* pools from data.water inside a region ring (or all small water within 400 m if no ring) */
function poolsIn(R, data, region, y, o) {
  o = o || {};
  (data.water || []).forEach(function (w) {
    var ring = K.clean(w.p); if (!ring) return; var A = K.area(ring); if (A > 4000 && !/pool/i.test(w.name || '')) return;
    var c = K.centroid(ring); if (!region || !K.inRing(c, region)) return;
    ring = K.orient(ring, true); R.pool(ring, y); if (o.loungers && A > 80) R.loungers(ring, y);
  });
}
function fountainAt(data, x, y) {
  var best = null, bd = 20;
  (data.water || []).forEach(function (w) { var r = K.clean(w.p); if (!r) return; var c = K.centroid(r), d = Math.hypot(c[0] - x, c[1] - y); if (d < bd && K.area(r) < 3000) { bd = d; best = K.orient(r, true); } });
  return best;
}
function roundRect(cx, cy, w, d, r) {
  var o = [], hw = w / 2 - r, hd = d / 2 - r, cs = [[hw, hd, 0], [-hw, hd, PI / 2], [-hw, -hd, PI], [hw, -hd, 1.5 * PI]];
  cs.forEach(function (q) { for (var i = 0; i <= 4; i++) { var a = q[2] + i / 4 * PI / 2; o.push([cx + q[0] + Math.cos(a) * r, cy + q[1] + Math.sin(a) * r]); } });
  return o;
}
/* hot-air-balloon sign: plinth, marquee screens with the name, neon-gored LED balloon */
function balloon(R, x, y, top) {
  var gold = '#ffcf6a', Lp = R.L.trim(.25, gold);
  R.cyl(x, y, 5.5, 0, 1.2, 16, Lp, R.L.trim(.2, gold));
  R.box(x, y, 1.2, 13, 3, 8, PI / 2, R.L.led(0, '#fff', 1.1), R.L.light(gold, 1.2));
  var uv = K.nameUV('Paris'), w = 9, h = w / uv.aspect;
  R.box(x, y, 9.2, 10, 2.4, h + 1, PI / 2, R.look(K.KIND.LIGHT, '#0b0b10', .02), R.L.light(gold, 1.3));
  signFace(R, x + 1.25, y, 9.7, w, h, PI / 2, uv); signFace(R, x - 1.25, y, 9.7, w, h, -PI / 2, uv);
  R.cyl(x, y, .6, 10 + h, 20, 8, R.L.light(gold, 1.1));
  R.box(x, y, 19.4, 3, 3, 2.2, 0, R.L.trim(.4, gold), R.L.trim(.4, gold));            // basket
  var b0 = 22, prof = [[1.6, b0], [3.2, b0 + 2.2], [6.2, b0 + 6], [8.6, b0 + 10.5], [9.4, b0 + 14], [9.1, b0 + 17], [7.6, b0 + 20.5], [4.6, b0 + 23], [.2, top]];
  R.lathe(x, y, prof, 24, R.L.led(1, '#2d55ff', 1.15), 0, 9.4);
  for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; R.box(x + Math.cos(a) * 1.1, y + Math.sin(a) * 1.1, 21.4, .15, .15, 1.2, a, R.L.light(gold, 1)); }
  R.glow(x, y, .4, 16, 16, 0, '#6d8cff', .18);
}
function signFace(R, x, y, y0, w, h, rot, uv) {
  // a name panel quad facing the direction rot+PI/2 (right of rot)
  var c = Math.cos(rot), s = Math.sin(rot), nx = s, ny = -c, L = R.L.sign('#fff4e0', 1.7), M = R.M, hw = w / 2;
  var a = M.v(x - c * hw, y0, y - s * hw, nx, 0, -ny, uv.u0, uv.v0, L), b = M.v(x + c * hw, y0, y + s * hw, nx, 0, -ny, uv.u1, uv.v0, L),
    e = M.v(x + c * hw, y0 + h, y + s * hw, nx, 0, -ny, uv.u1, uv.v1, L), f = M.v(x - c * hw, y0 + h, y - s * hw, nx, 0, -ny, uv.u0, uv.v1, L);
  M.quad(a, b, e, f, nx, 0, -ny);
}
})();
