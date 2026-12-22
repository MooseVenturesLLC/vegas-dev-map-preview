/* Hylo Park (id 1991), Tourism, Under Construction. Pictures: _photos/1991/gallery-1.jpg (aerial at night over the corner of
   two streets: a big pale hall with a gently curved ribbed metal roof in the middle, a rounded glass front with terraces at
   its near corner, a plaza beside it under purple-lit shade sails; on the left a long four to five storey residential block
   in pale grey and white with dark roofs; on the right a white hotel block with a rounded glass end joined to a parking
   structure; in front a long bent row of shops along both streets with a purple canopy at the bend, a small pad restaurant
   on a drive loop at the corner, surface parking with trees, tree lined streets), _photos/1991/hero.jpg (the outdoor plaza: a
   wide white steel truss canopy over a paved court with planters, palms and kiosks, a stage).
   Research (sources and dates in notes-status-1991.md): the former Texas Station and Fiesta Rancho at North Rancho Drive and
   West Lake Mead Boulevard; Hylo Park South, "a 90,750-square-foot grocery-anchored retail center" completed in July 2026
   (REBusiness Online, 2026-08-11); the "25-acre final phase" with "a 250,000-square-foot multi-sport indoor field house" and
   "a 177-key Hilton Embassy Suites", ground broken, "Completion is slated for late 2027" (REBusiness Online, 2026-10-07);
   "Nearly 400 homes are already under construction in the area" (KTNV, about August 2026); The West End, a gated community
   of townhomes and two storey houses (Lennar's own pages).
   Under construction (2026-12-21 status check, notes-status-1991.md): the shopping centre (Hylo Park South) is finished, the
   West End homes are under way on this lot, the final phase north of Lake Mead has just begun; the file draws that state
   when the status is Under Construction and the finished design above only when it is Planned. */
VDMModels.define('1991', {
  name: 'Hylo Park',
  archetype: 'mixed-use district (hall, hotel, housing, retail)',
  status: 'Under Construction',
  clear: 225,
  rot: 0,
  note: 'Placed on the real lot from the street data: the open land east of North Rancho Drive and south of West Lake Mead ' +
    'Boulevard, down to Coran Lane. The aerial rendering is read as seen from over the Rancho and Coran corner: the shop ' +
    'rows follow both streets with the purple canopy at the bend and the pad restaurant at the corner, the big hall (read ' +
    'as the indoor field house) stands in the middle with its long side on the line of Lake Mead, the housing block toward ' +
    'the Lake Mead and Rancho apex, the hotel with its rounded glass end and the parking structure toward the east. The ' +
    'existing rink building in the apex is left to the city layer. Assumed: hall 150 x 86 m, 21 m high; housing five ' +
    'floors; hotel five floors (177 keys reported); garage five decks; shop rows 9 m. This finished design ' +
    'is drawn only for the Planned status. Under construction (sources with dates in notes-status-1991.md) the map shows the ' +
    'district as it stands in December 2026: this lot is the homes\' land, the West End (about 400 townhomes and two storey ' +
    'houses: "Nearly 400 homes are already under construction", KTNV; Lennar\'s pages), drawn as an estate part built: finished homes toward ' +
    'Rancho, timber framing and bare slabs further east, graded ground at the east end, plant and a site yard; the shopping ' +
    'centre in the Lake Mead and Rancho corner, finished in July 2026, is left to the city layer, which draws it from the ' +
    'map data; the final phase (field house and 177-room hotel, ground broken by 2026-10-07, completion slated for late 2027) is ' +
    'an early work site on the former Fiesta land north of Lake Mead, west of the standing arena. Assumed: the street and ' +
    'house layout, the share of homes at each stage, and where on the 25 acres the work site is. No crane: none is reported.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f0eaff', material: { stone: '#e2e0dc', glass: '#34404e', coat: .3, light: '#f2ecff', podium: '#d2ccc6' } });
    var PI = Math.PI, uc = R.status === 'uc', purple = '#a46cff', i;
    /* a big flat roof as it looks from above: membrane laid in panels of slightly different shades, rows of skylights,
       a screened mechanical yard with air handlers and a cooling tower, a pale maintenance walkway, roof drains */
    function roofDetail(ring, y, o) {
      o = o || {}; var b = K.obb(ring), c = Math.cos(b.rot), s = Math.sin(b.rot), cell = o.cell || 24;
      var P = function (u, v) { return [b.cx + u * c - v * s, b.cy + u * s + v * c]; };
      var inside = function (u, v, hw, hd) { return [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(function (q) { return K.inRing(P(u + q[0] * hw, v + q[1] * hd), ring); }); };
      var nu = Math.max(1, Math.floor(b.w / cell)), nv = Math.max(1, Math.floor(b.d / cell)), cu = b.w / nu, cv = b.d / nv, i, j;
      for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var u = -b.w / 2 + (i + .5) * cu, v = -b.d / 2 + (j + .5) * cv;
        if (!inside(u, v, cu / 2 - 1.2, cv / 2 - 1.2)) continue; var q = P(u, v);
        R.cap(K.rect(q[0], q[1], cu - 1.4, cv - 1.4, b.rot), [], y + .04, R.L.roof(.2 + .12 * R.rand(), b.rot, false, o.boost == null ? 2 : o.boost)); }
      var yu = (o.yard ? o.yard[0] : .3) * b.w / 2, yv = (o.yard ? o.yard[1] : 0) * b.d / 2, yw = o.yw || 26, yd = o.yd || 14;
      if (inside(yu, yv, yw / 2 + 2, yd / 2 + 2)) {
        var yc = P(yu, yv), yr = K.rect(yc[0], yc[1], yw, yd, b.rot);
        R.walls(yr, y, y + 3.2, R.L.mesh('#b4b8bc', .35, .08), y); R.walls(yr.slice().reverse(), y, y + 3.2, R.L.mesh('#b4b8bc', .35, .08), y);
        for (i = 0; i < 4; i++) { var a = P(yu - yw / 2 + 4 + i * (yw - 8) / 3, yv - 2.5); R.box(a[0], a[1], y, 3.2, 6.4, 2.4, b.rot + PI / 2, R.L.mat('paintedSteel'), R.L.paint('#9ea4aa', .02)); }
        var ct = P(yu + yw / 2 - 5, yv + 3.5); R.box(ct[0], ct[1], y, 5, 5, 3.4, b.rot, R.L.mat('metalPanel'), R.L.paint('#7a8086', .02)); R.cyl(ct[0], ct[1], 1.6, y + 3.4, y + 4.0, 12, R.L.paint('#5a6066', .02));
        var w0 = P(yu - yw / 2, yv), w1 = P(-b.w / 2 + 3, yv); R.ribbon([w0, w1], .9, y + .1, R.L.mat('concrete'));
      }
      for (i = 0; i < (o.sky || 0); i++) { var su = -b.w / 2 + 8 + (i % 6) * (b.w - 16) / 5, sv = -b.d / 3 + Math.floor(i / 6) * b.d / 3;
        if (!inside(su, sv, 4, 2) || (Math.abs(su - yu) < yw / 2 + 4 && Math.abs(sv - yv) < yd / 2 + 4)) continue; var sp = P(su, sv);
        R.box(sp[0], sp[1], y, 6, 2.4, .5, b.rot, R.L.mat('concrete'), R.L.glassRoof('#cfdce8', .04)); }
    }
    // the lot (metres from the map point, x east, y north), from the street data: Rancho on the south-west, Coran on the
    // south, the east line, Lake Mead on the north-east; the apex with the existing rink cut off
    var lot = [[-55, -243], [338, -243], [338, -56], [230, -36], [150, 4], [-58, 138], [-128, 118], [-220, -10]];
    var C = [-55, -243], dR = [-.595, .804], nR = [.804, .595];          // the Rancho and Coran corner, along Rancho, into the lot
    var aR = Math.atan2(dR[1], dR[0]) - PI, aL = -33 * PI / 180;         // Rancho line angle, Lake Mead line angle
    function onR(s, n) { return [C[0] + dR[0] * s + nR[0] * n, C[1] + dR[1] * s + nR[1] * n]; }
    function rot(p, c, a) { var x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; }

    /* ==== UNDER CONSTRUCTION: the district as the dated sources describe it in December 2026 (notes-status-1991.md) ====
       This lot (between Rancho, Lake Mead and Coran, south and east of the finished shopping centre) is the homes' land: the
       West End, about 400 townhomes and two storey houses under construction (KTNV; Lennar's pages). The shopping
       centre in the Lake Mead and Rancho corner is finished (July 2026) and is drawn by the city layer from the map data.
       The final phase (field house, hotel) is on the former Fiesta land north of Lake Mead: it had broken ground by
       2026-10-07 (REBusiness Online), so it is an early work site there. No hall, hotel, garage, plaza or crane is drawn: none stands. */
    if (uc) {
      var lotIn = K.offset(lot, 10);
      var inLot = function (x, y, m) { m = m || 0; return [[-m, -m], [m, -m], [m, m], [-m, m]].every(function (q) { return K.inRing([x + q[0], y + q[1]], lotIn); }); };
      // how far each part of the estate is: ASSUMED (no source gives a count): built out from the Rancho side eastward
      var stageAt = function (x) { return x < 95 ? 'done' : x < 200 ? 'frame' : x < 282 ? 'slab' : 'graded'; };
      var uroofs = ['#9c5a42', '#8a5a44', '#a4624a', '#7a6658'], uwalls = ['#e4dccd', '#d8cdb9', '#e8e2d6', '#cfc4b0'];
      var Lslab = R.L.concrete(.03, '#bdb7ab'), Lsheath = R.L.timber('#c9a874', true), Lstud = R.L.timber('#b8935e'), nH = 0;
      var spineX = [12, 150, 268], streetY = [-224, -170, -116, -62, -8, 46];
      var span = function (fixed, horiz) { var a = null, b = null, t; for (t = -250; t <= 350; t += 2) if (horiz ? inLot(t, fixed) : inLot(fixed, t)) { if (a === null) a = t; b = t; } return a === null ? null : [a, b]; };
      // the estate's own streets (layout assumed): lamps only where the homes are finished
      streetY.forEach(function (y) { var s = span(y, true); if (!s || s[1] - s[0] < 30) return;
        var mid = Math.min(Math.max(95, s[0]), s[1]);
        if (mid > s[0] + 10) R.road([[s[0], y], [mid, y]], 9, { lanes: 0, lamps: 34, light: '#ffcf96' });
        if (s[1] > mid + 10) R.road([[mid, y], [s[1], y]], 9, { lanes: 0 }); });
      spineX.forEach(function (x) { var s = span(x, false); if (s && s[1] - s[0] > 30) R.road([[x, s[0]], [x, s[1]]], 9, { lanes: 0, lamps: x < 95 ? 34 : 0, light: '#ffcf96' }); });
      // one home at its stage: finished (stucco, concrete tile roof, a lit window or two), timber framing, a bare slab
      function home(x, y, w, d, sd) {
        var st = stageAt(x), k = nH++ % 4, ring = K.rect(x, y, w, d, 0);
        if (st === 'graded') return;
        if (st === 'done') {
          R.tower(ring, 6.4, { facade: 'stone', lit: .3, crown: 0, parapet: 0, plant: 0, albedo: uwalls[k], wash: .6, roof: { type: 'slope', h: 3, inset: Math.min(w, d) * .46, color: uroofs[k], uplight: .06 } });
          R.box(x + w * .25, y - sd * (d / 2 + 2.6), 0, Math.min(5.4, w * .45), 5.2, .05, 0, R.L.concrete(.02, '#8a847a'));
          if (R.rand() < .4) R.tree(x - w * .3, y - sd * (d / 2 + 3.5), { h: 4.5 });
          return;
        }
        R.box(x, y, 0, w + .6, d + .6, .3, 0, Lslab, Lslab);
        if (st === 'slab') { if (R.rand() < .35) R.box(x + w * .3, y - sd * (d / 2 + 2.4), 0, 3.6, 1.2, .6, 0, Lstud, Lstud); return; }
        var top = R.rand() < .55 ? 6.0 : 3.1, inner = K.offset(ring, .15);
        R.walls(ring, .3, top, Lsheath, .3); R.walls(inner.slice().reverse(), .3, top, Lstud, .3);
        R.box(x, y, 3.0, w - .3, d - .3, .12, 0, Lstud, Lstud);                                   // the floor deck
        if (top > 5 && R.rand() < .6) for (var t = 0; t < 6; t++) {                                // roof trusses, unsheathed
          var tx = x - w / 2 + .6 + t * (w - 1.2) / 5; R.member([tx, y - d / 2, top], [tx, y, top + 2.6], .12, .2, Lstud); R.member([tx, y, top + 2.6], [tx, y + d / 2, top], .12, .2, Lstud); }
      }
      streetY.forEach(function (y) { [-1, 1].forEach(function (sd) {
        var cy = y + sd * 16, town = cy > 20;                                                     // townhome rows in the north-west part (assumed)
        var w = town ? 30 : 11, step = town ? 35 : 15, s = span(cy, true); if (!s) return;
        for (var x = s[0] + w / 2 + 2; x < s[1] - w / 2; x += step) {
          if (spineX.some(function (sx) { return Math.abs(x - sx) < w / 2 + 7; })) continue;
          if (!inLot(x - w / 2, cy, 7) || !inLot(x + w / 2, cy, 7)) continue;
          home(x, cy, w, town ? 11 : 13, sd);
        } }); });
      // the unbuilt east end: graded earth; plant and a site yard where the work is
      R.pad(K.rect(312, -150, 50, 180, 0), { color: '#a2927a', feather: 12, alpha: .35 });
      R.machine('loader', 232, -92, 1.2); R.machine('truck', 248, -196, 0); R.machine('excavator', 306, -140, 2.2); R.machine('roller', 300, -88, .4); R.machine('mixer', 236, -146, PI / 2);
      [0, 1, 2].forEach(function (k) { R.box(300 + k * 6.4, -224, 0, 6, 2.5, 2.6, 0, R.L.paint(k % 2 ? '#e8e6e0' : '#3a5a8a', .03), R.L.paint('#cfcfcf', .02));
        R.box(300 + k * 6.4, -225.3, 1.1, 1.6, .04, .9, 0, R.L.light('#ffe6c4', .6), R.L.light('#ffe6c4', .6)); });
      R.floodlight(330, -60, { h: 12, aim: Math.atan2(-90, -90), k: .08 }); R.floodlight(200, -232, { h: 12, aim: Math.atan2(80, 40), k: .08 });
      R.hoarding([[200, -238], [333, -238], [333, -62], [230, -42], [200, -27]], { h: 2.2, spacing: 14, open: true });

      /* the final phase, on the former Fiesta land north of Lake Mead (west of the standing arena, which the city layer
         draws): ground broken by 2026-10-07; an early site only. Where on its 25 acres the work is: assumed. */
      var nRing = [[-445, 292], [-248, 284], [-248, 462], [-562, 462], [-505, 362]];
      R.worksite(nRing, { stage: 'excavation', slab: .0004, cabins: 3, stacks: 5, machines: 3, outline: false });
      // the yard lies over the old casino parking in the map data: it is declared as an extra mask so the city layer keeps
      // its lamps, lots and trees off it; the lot's outline stays the model's own
      R.site(nRing, { pad: false });
      R.site(lot, { feather: 18 });
      var fin = R.finish(); fin.masks = [nRing]; return fin;
    }

    /* ---- the hall: pale metal walls, a gently curved ribbed roof, the rounded glass corner with terraces ---- */
    var hc = [110, -60], hw = 150, hd = 86, hh = 15;
    var hp = function (u, v) { return rot([hc[0] + u, hc[1] + v], hc, aL); };
    var hring = K.rect(hc[0], hc[1], hw, hd, aL);
    R.walls(hring, 0, hh, R.facade('plain', { H: hh, albedo: '#d6d7da', color: '#eef0ff' }), 0);
    for (var u = -hw / 2 + 6; u < hw / 2; u += 6) { var a0 = hp(u, -hd / 2 - .1); R.member([a0[0], a0[1], 0], [a0[0], a0[1], hh], .3, .18, R.L.concrete(.04, '#ecebe8')); }
    R.surface(function (s, t) { var q = hp(-hw / 2 + hw * s, -hd / 2 + hd * t); return [q[0], q[1], hh + 6.5 * Math.sin(PI * t)]; }, 6, 12, R.L.shell('#cfd2d8', .45, 3.2), { from: [hc[0], hc[1], 0] });
    [-1, 1].forEach(function (sd) { for (i = 0; i < 12; i++) { var t0 = i / 12, t1 = (i + 1) / 12, A = hp(sd * hw / 2, -hd / 2 + hd * t0), B = hp(sd * hw / 2, -hd / 2 + hd * t1);
      R.facePoly([[A, hh], [B, hh], [B, hh + 6.5 * Math.sin(PI * t1)], [A, hh + 6.5 * Math.sin(PI * t0)]], R.facade('plain', { H: 7, albedo: '#c8c9cc' })); } });
    // the long front: a band of lit glazing along the foot of the wall toward the plaza
    for (u = -hw / 2 + 40; u < hw / 2 - 6; u += 7) { var g = hp(u, -hd / 2 - .12); R.box(g[0], g[1], .2, 6.2, .05, 5.2, aL, R.L.light(R.rand() < .5 ? '#ffe6cc' : '#ffcf96', .3 + R.rand() * .15)); }
    var rc = hp(-hw / 2 + 18, -hd / 2 + 4);
    R.lathe(rc[0], rc[1], [[24, 0], [24, 16]], 36, R.facade('glass', { H: 16, lit: .6, albedo: '#3a4658', coat: .25, light: '#ffe8d0', fb: 0 }));
    [5.2, 10.4].forEach(function (z) { R.lathe(rc[0], rc[1], [[24, z], [27.5, z], [27.5, z + .5], [24, z + .5]], 36, R.L.concrete(.02, '#ecebe8')); R.lathe(rc[0], rc[1], [[27.4, z + .5], [27.4, z + 1.5]], 36, R.L.light('#e8f0ff', .1)); });
    R.cyl(rc[0], rc[1], 25, 16, 16.8, 36, R.L.concrete(.02, '#ecebe8'), R.L.roof(.3, 0));

    /* ---- the plaza between the hall, the hotel and the Coran shops: purple-lit sails, the white truss canopy ---- */
    var pc = [205, -150];
    R.paving(K.rect(pc[0], pc[1], 80, 44, aL), { color: '#c8bfb0', size: .8, band: 6 });
    R.lawn(K.rect(pc[0] + 14, pc[1] + 8, 40, 16, aL), [], .1, '#4a6a3a');
    var Lsail = R.L.canvas('#cdb4ec', .05);
    [[-30, -12], [-12, -18], [8, -20], [26, -14]].forEach(function (o, k) { var p = rot([pc[0] + o[0], pc[1] + o[1]], pc, aL), r = 7;
      R.sail([[p[0] - r, p[1] - r, 6.5 + (k % 2) * 1.5], [p[0] + r, p[1] - r, 4.2], [p[0] + r, p[1] + r, 6.5 + (k % 2) * 1.5], [p[0] - r, p[1] + r, 4.2]], Lsail);
      R.glow(p[0], p[1], .2, 10, 10, 0, purple, .14); });
    // the white truss canopy over the court (second picture): arched trusses on columns, a translucent roof
    var tc = rot([pc[0] + 6, pc[1] + 18], pc, aL), Ltr = R.L.lattice('#f4f4f2', .3, 1.2), tp = function (a, b, z) { var q = rot([tc[0] + a, tc[1] + b], tc, aL); return [q[0], q[1], z]; };
    for (var k = 0; k <= 5; k++) { var tx = -25 + k * 10, prev = null;
      for (var j = 0; j <= 10; j++) { var tt = j / 10, p3 = tp(tx, -12 + 24 * tt, 9 + 3.5 * Math.sin(PI * tt)); if (prev) R.member(prev, p3, .8, 1.0, Ltr); prev = p3; }
      [-12, 12].forEach(function (b) { R.member(tp(tx, b, 0), tp(tx, b, 9), .5, .5, R.L.paint('#f2f2f0', .02)); }); }
    R.surface(function (s, t) { return tp(-25 + 50 * s, -12 + 24 * t, 9.6 + 3.5 * Math.sin(PI * t)); }, 4, 8, R.L.mesh('#f2f2f0', .25, .06), { both: true });

    /* ---- the housing toward the apex: a long five storey block in pale grey and white, dark roofs, a court ---- */
    var st = 3.3, hT = 5 * st, hcx = [-120, 20], hA = K.rect(hcx[0], hcx[1], 100, 20, aR);
    var hB = K.rect(hcx[0] - 40 * dR[0] + 34 * nR[0], hcx[1] - 40 * dR[1] + 34 * nR[1], 20, 50, aR), hC = K.rect(hcx[0] + 40 * dR[0] + 34 * nR[0], hcx[1] + 40 * dR[1] + 34 * nR[1], 20, 50, aR);
    [[hA, '#e6e6e4'], [hB, '#d2d3d5'], [hC, '#ebe9e5']].forEach(function (h, n) {
      var clad = uc && n === 0 ? 3 * st : hT;
      R.block(h[0], clad / st, { storey: st, albedo: h[1], lit: .3, wash: .6, roof: clad < hT ? 'none' : { type: 'slope', h: 2.2, inset: 3, color: '#585d66' }, parapet: clad < hT ? 0 : .6, plant: 0, bay: 6.6, balconyColor: '#dcdad6' });
      if (clad < hT) R.frame(h[0], clad, hT, { storey: st, cols: 7, lights: 4 }); });
    var crt = [hcx[0] + 34 * nR[0], hcx[1] + 34 * nR[1]]; R.lawn(K.rect(crt[0], crt[1], 56, 40, aR), [], .08, '#4a6a3a'); R.pool(K.rect(crt[0], crt[1], 22, 8, aR), .1);
    R.trees([[crt[0] - 14, crt[1] - 10], [crt[0] + 14, crt[1] + 10], [crt[0] - 6, crt[1] + 16]], 'tree', { h: 7 });

    /* ---- the hotel toward the east with its rounded glass end, joined to a parking structure ---- */
    var ht = 5 * 3.4 + 1.5, hoc = [272, -100], hring2 = K.rect(hoc[0], hoc[1], 64, 22, aL);
    R.tower(hring2, ht, { facade: 'stone', lit: .35, albedo: '#efeeeb', wash: .8, crown: 0, parapet: 1, plant: .5, podium: { h: 5, facade: 'podium', color: '#ffe0c0' }, frontage: .4 });
    var re = rot([hoc[0] - 32, hoc[1]], hoc, aL);
    R.lathe(re[0], re[1], [[11, 0], [11, ht]], 24, R.facade('glass', { H: ht, lit: .55, albedo: '#34404e', light: '#ffe8d0', fb: 0 })); R.cyl(re[0], re[1], 11.4, ht, ht + 1, 24, R.L.concrete(.02, '#ecebe8'), R.L.roof(.3, 0));
    var gc = [300, -188], gar = K.rect(gc[0], gc[1], 60, 72, 0), gT = 5 * 3.1, gTop = uc ? 3 * 3.1 : gT;
    R.tower(gar, gTop, { facade: 'parking', kind: 'parking', crown: 0, parapet: 1.1, plant: 0, roof: 'none' });
    if (uc) R.frame(K.rect(gc[0], gc[1] + 19, 66, 38, 0), gTop, gT, { storey: 3.1, cols: 9, lights: 3, net: false });
    R.parkingLot(K.rect(gc[0], gc[1] - (uc ? 19 : 0), 56, uc ? 34 : 68, 0), { y: gTop + .15, lamp: 22 });

    /* ---- the bent shop row along both streets, lit fronts and LED fascia, the purple canopy at the bend ---- */
    function shops(cx, cy, len, dep, a, face) {   // face: the outward normal of the front (toward the street)
      var ring = K.rect(cx, cy, len, dep, a), c = Math.cos(a), s = Math.sin(a), fx = cx + face[0] * dep / 2, fy = cy + face[1] * dep / 2;
      R.tower(ring, 9, { facade: 'stone', lit: 'blank', albedo: '#dcd8d0', wash: .7, crown: 0, parapet: 1.2, plant: 0 });
      roofDetail(K.offset(ring, .5), 9, { cell: 20, sky: 12, yw: 18, yd: 9, yard: [.5, .2], boost: 3 }); R.plant(K.offset(ring, .5), [], 9.06, { density: .2, skylights: 0, blocks: 0 });
      R.member([fx - c * len / 2 + face[0] * .3, fy - s * len / 2 + face[1] * .3, 7.8], [fx + c * len / 2 + face[0] * .3, fy + s * len / 2 + face[1] * .3, 7.8], .2, 1.0, R.L.light('#8ab0ff', .7));
      for (var t = -len / 2 + 3; t < len / 2 - 2; t += 6) { R.box(fx + c * t + face[0] * .1, fy + s * t + face[1] * .1, .2, 5.2, .04, 4.2, a, R.L.light(R.rand() < .3 ? '#ffe6cc' : '#ffbe80', .25 + R.rand() * .25)); }
      R.box(fx + face[0] * 2.4, fy + face[1] * 2.4, 4.6, len, 4.6, .4, a, R.L.concrete(.02, '#e2e0da'), R.L.roof(.3, a));
    }
    var r1 = onR(118, 80); shops(r1[0], r1[1], 120, 30, aR, [-nR[0], -nR[1]]);
    shops(78, -186, 150, 28, 0, [0, -1]);
    var bend = onR(28, 82);
    R.sail([[bend[0] - 14, bend[1] - 6, 12], [bend[0] + 14, bend[1] - 10, 8], [bend[0] + 12, bend[1] + 14, 12], [bend[0] - 12, bend[1] + 12, 8]], Lsail);
    R.glow(bend[0], bend[1], .2, 16, 14, 0, purple, .2);

    /* ---- the pad restaurant on its drive loop at the corner ---- */
    var pd = onR(48, 36), loop = [];
    for (i = 0; i <= 28; i++) { var an = i / 28 * 2 * PI; loop.push(rot([pd[0] + Math.cos(an) * 28, pd[1] + Math.sin(an) * 17], pd, aR + PI / 2)); }
    R.road(loop, 7, { lanes: 0, kerb: true });
    R.tower(K.rect(pd[0], pd[1], 16, 26, aR + PI / 2 - PI / 2), 5, { facade: 'stone', lit: 'blank', albedo: '#d6cfc2', wash: .7, crown: 0, parapet: 0, plant: 0, roof: { type: 'slope', h: 3, inset: 6, color: '#5a5e66' } });

    /* ---- parking between the shops and the streets, and inside; trees along the streets ---- */
    [[onR(118, 40), 120, 40, aR], [[78, -222], 150, 30, 0], [[-30, -20], 40, 60, aR], [[230, -215], 50, 40, 0], [[92, -150], 110, 22, 0], [[-15, 58], 50, 36, aL]].forEach(function (l) {
      R.parkingLot(K.rect(l[0][0], l[0][1], l[1], l[2], l[3]), { lamp: 26, trees: 24 }); });
    R.treeRow([onR(10, 14), onR(250, 14)], 11, 'tree', { h: 7 });
    R.treeRow([[-40, -233], [330, -233]], 11, 'tree', { h: 7 });
    R.treeRow([[-50, 126], [144, 0], [226, -44], [330, -62]], 12, 'tree', { h: 7 });

    /* ---- building site ---- */
    if (uc) {
      R.crane(-140, -10, { h: 36, jib: 48, rot: aR + .4, mast: 1.8 });
      R.crane(330, -150, { h: 34, jib: 44, rot: -PI * .8, mast: 1.7, color: '#d8d8d4' });
      [[-80, 70], [320, -70], [330, -230], [40, -10]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 14, aim: Math.atan2(-40 - q[1], 90 - q[0]), k: .1 }); });
      R.machine('excavator', -70, 40, 2.2); R.machine('truck', -60, 20, .2); R.machine('mixer', 260, -40, PI); R.machine('loader', 250, -225, 1.4);
    }
    R.site(lot, { feather: 18, pad: false });
    return R.finish();
  }
});
