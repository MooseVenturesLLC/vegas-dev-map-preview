/* Cello Tower at Symphony Park (id 1910), Non-Tourism, Under Construction. Under construction this file draws the site as
   the newest dated sources describe it (notes-status-2026-12-21.md): ceremonial groundbreaking 29 April 2025, and through
   June 2026 the tower still "preparing for its next major construction phase", vertical work only "targeted"; no dated
   source reports a crane, a foundation or a floor. So: the lot fenced and graded, the podium's ground dug out, plant and
   cabins; no structure. Planned: the finished design below, unchanged. Pictures: _photos/1910/hero.jpg (the tower at dusk from the
   street), _photos/1910/gallery-1.jpg (the amenity deck: pool on the podium roof under the tower, which stands on columns). */
VDMModels.define('1910', {
  name: 'Cello Tower at Symphony Park',
  archetype: 'residential tower on a podium',
  status: 'Under Construction',
  clear: 120,
  rot: 41,
  note: 'Researched (sources in notes-C.md): a 32 storey condominium tower of 240 residences, 379 ft (116 m), by Perkins ' +
    'Eastman for Red Ridge Development, at Grand Central Parkway and West Carson Avenue, the tower on top of Origin, a ' +
    'mixed-use base with a grocery market with workplace above, apartments, retail and a pedestrian promenade (an ' +
    'extension of Promenade Place). The architect\'s renderings show one slender residential slab standing on columns over an open amenity floor (pool, cabanas, ' +
    'trees, a glazed lounge) on top of a wide podium. The tower is a deep white precast frame: projecting piers and floor ' +
    'bands with dark glass set back between them, thick white pilasters at the corners, a recessed vertical slot a third ' +
    'of the way along each long face, and a roofline that falls from one end to the other in a curve. The podium is the ' +
    'same precast with deep vertical piers, shopfronts on the street and planted terraces where its top floor steps back. ' +
    'Origin: a five storey white apartment block with dark recessed balconies and a three storey grocery and office ' +
    'building in dark metal and glass under a thin angled roof, with a palm-lined promenade between. Height 116 m to the ' +
    'high end of the roof (published); assumed: 101 m at the low end, tower 48 x 21 m, podium 84 x 56 m, apartment block ' +
    '18 m deep, grocery building 30 x 44 m; the lot between the parkway, the curved street to the south-east and the ' +
    'street to the west (street data), long side on the 41 degree line of the parkway; where each Origin building stands ' +
    'on the lot is assumed from the renderings. Planned: the finished buildings on a site marked by a dashed outline. ' +
    'Under construction (sources in notes-status-2026-12-21.md): ground was broken on 29 April 2025 (radio station page, ' +
    '2025-05-12); a sales page dated 2026-06-25 says the tower is "preparing for its next major construction phase" with ' +
    '"vertical construction targeted for late spring and completion expected in fall 2028"; no later dated source says ' +
    'vertical work began. So the work-site form shows an early site only: the lot behind hoarding, graded, the podium ' +
    'footprint dug out (earthworks), spoil heaps, machines, site cabins and floodlights, a solid outline; no crane and no ' +
    'floors, since no dated source reports them. Assumed: that earthworks are under way at all (the record says Under ' +
    'Construction; no source describes the ground).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' });
    var st = 3.3, i, j, PI = Math.PI, uc = R.status === 'uc';

    if (uc) {
      /* ---- the site as dated sources leave it (to June 2026): broken ground, vertical work not yet reported ---- */
      var lot = [[-112, -66], [86, -66], [86, 62], [-112, 62]];
      R.pad(K.offset(lot, -4), { color: '#a08c72', feather: 8 });
      // the yard (cabins, stacks) from the kit; the podium's footprint (84 x 56 m round the origin) dug out
      // (the kit's own pit is kept tiny under the dig drawn below: one big flat quad cannot follow the land)
      R.worksite(K.rect(18, -5, 150, 100, 0), { stage: 'excavation', slab: .0004, rot: 0, cabins: 3, stacks: 4, machines: 2, hoarding: false, outline: false, lights: false });
      [[-30, 14, .4, 'excavator'], [22, -12, 2.6, 'excavator'], [-60, -40, .2, 'truck'], [-78, 20, 1.6, 'truck'], [56, -48, 3.1, 'loader'], [-92, -20, 0, 'roller']]
        .forEach(function (m) { R.machine(m[3], m[0], m[1], m[2]); });
      // the dug floor a shade darker inside the pit's edge, and the haul ramp down into it, so the dig reads from above
      /* earthworks as ground tints only (anything standing proud of the land throws a long false shadow in the low sun):
         an irregular, round-cornered outline; a lighter band of freshly cut slope round the rim, a mid tone, a darker
         floor with soft patches; the ramp a lighter tongue; wheel tracks to it */
      var blob = function (cx, cy, w, d, jit) { var pts = [], n = 56, k;
        for (k = 0; k < n; k++) { var a = k / n * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
          var ex = Math.sign(ca) * Math.pow(Math.abs(ca), .4), ey = Math.sign(sa) * Math.pow(Math.abs(sa), .4), j = 1 + (R.rand() - .5) * jit;
          pts.push([cx + ex * w / 2 * j, cy + ey * d / 2 * j]); }
        for (var pass = 0; pass < 2; pass++) pts = pts.map(function (p, q) { var a0 = pts[(q + n - 1) % n], b0 = pts[(q + 1) % n];
          return [(a0[0] + 2 * p[0] + b0[0]) / 4, (a0[1] + 2 * p[1] + b0[1]) / 4]; });
        return K.orient(pts, true); };
      var strip = function (path, w) { var L = [], Rt = [], k;
        for (k = 0; k < path.length; k++) { var a0 = path[Math.max(0, k - 1)], b0 = path[Math.min(path.length - 1, k + 1)], dx = b0[0] - a0[0], dy = b0[1] - a0[1], l = Math.hypot(dx, dy) || 1;
          L.push([path[k][0] - dy / l * w / 2, path[k][1] + dx / l * w / 2]); Rt.push([path[k][0] + dy / l * w / 2, path[k][1] - dx / l * w / 2]); }
        return K.orient(L.concat(Rt.reverse()), true); };
      var dig = function (cx, cy, w, d, ramp, tracks) {
        tracks.forEach(function (t) { R.pad(strip(t, 2.4), { color: '#6a5846', feather: 1.2, alpha: .55, y: -.012 }); });
        R.pad(blob(cx, cy, w + 10, d + 10, .08), { color: '#c8ae8a', feather: 4, alpha: .8, y: -.026 });      // fresh cut rim
        R.pad(blob(cx, cy, w, d, .07), { color: '#7c6650', feather: 5, alpha: .8, y: -.022 });                // the slopes
        R.pad(blob(cx, cy, w - 12, d - 12, .1), { color: '#56463a', feather: 7, alpha: .85, y: -.018 });       // the floor
        for (var k = 0; k < 4; k++) { var px = cx + (R.rand() - .5) * (w - 24), py = cy + (R.rand() - .5) * (d - 24);
          R.pad(blob(px, py, 10 + R.rand() * 14, 6 + R.rand() * 10, .2), { color: R.rand() < .5 ? '#4a3c30' : '#64523f', feather: 5, alpha: .5, y: -.014 }); }
        R.pad(strip(ramp, 7), { color: '#bea684', feather: 3.5, alpha: .9, y: -.008 });                       // the ramp
      };
      dig(0, 0, 84, 56, [[60, -15], [48, -13], [32, -10]], [[[28, -66], [42, -46], [54, -28], [62, -16]], [[31, -66], [45, -46], [57, -28], [65, -17]]]);
      [[-80, 40, 6], [58, 44, 5], [-96, -50, 4.5]].forEach(function (sp) {   // spoil heaps from the dig
        R.lathe(sp[0], sp[1], [[sp[2], .1], [sp[2] * .6, 1.5], [.4, 2.1]], 14, R.L.concrete(.01, '#7e6a54')); });
      [[-110, -64], [84, 60], [84, -64], [-110, 60]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, aim: Math.atan2(-q[1], -q[0]), k: .1 }); });
      R.hoarding(K.offset(lot, .5), { h: 2.4, spacing: 16 });
      R.site(lot, { padColor: '#25231e', feather: 14 });
      return R.finish();
    }
    var Lpc = R.L.concrete(.03, '#e6e2da'), LpcD = R.L.concrete(.03, '#d6d2ca');   // precast frame (lit face, shade face)

    /* ---- podium: 6 full floors and a stepped 7th, deep piers, shopfronts on the street ---- */
    var podW = 84, podD = 56, podH = 6 * st + 1.6, pod7 = podH + st;
    var pod = R.fp(K.rect(0, 0, podW, podD, 0), { h: podH, kind: 'hotel' });
    R.mass(pod, { facade: 'stone', style: 2, lit: .5, crown: 0, parapet: .6, podium: { h: 5.4, facade: 'podium', color: '#ffd9a8' }, frontage: .85, plant: 0, roof: 'none', wash: .7, albedo: '#e8e4dc' });
    R.deck(K.offset(pod.o, .3), [], podH + .02, .02, '#8f8a80');
    // the top podium floor sits back from both short ends: planted terraces with trees at the corners
    var p7 = K.rect(0, 0, podW - 22, podD, 0);
    R.tower(p7, pod7, { base: podH, facade: 'stone', style: 2, lit: .5, crown: 0, parapet: .9, plant: 0, roof: 'none', wash: .6, albedo: '#e8e4dc', fb: podH });
    [-1, 1].forEach(function (sx) {
      var cx = sx * (podW / 2 - 5.5);
      R.lawn(K.rect(cx, 0, 9, podD - 4, 0), [], podH + .08, '#3c5232');
      R.trees([[cx, -18], [cx, -6], [cx, 8], [cx, 20]], 'tree', { h: 5, y0: podH });
      R.walls(K.rect(cx, 0, 11, podD + .4, 0), podH + .9, podH + 1.05, R.L.light('#fff4e6', .35), podH);
    });
    // deep vertical piers on the podium faces (every 8.4 m), the gallery picture's rhythm
    for (i = 0; i <= 10; i++) { var px = -podW / 2 + i * podW / 10;
      [-1, 1].forEach(function (sy) { R.box(px, sy * (podD / 2 + .45), 5.4, 1.1, .9, podH - 5.4 + .6, 0, Lpc, Lpc); }); }
    for (j = 0; j <= 6; j++) { var py = -podD / 2 + j * podD / 6;
      [-1, 1].forEach(function (sx) { R.box(sx * (podW / 2 + .45), py, 5.4, .9, 1.1, podH - 5.4 + .6, 0, LpcD, LpcD); }); }
    R.walls(K.offset(K.rect(0, 0, podW, podD, 0), -.5), 5.0, 5.6, Lpc, 5.0);   // the slab band over the shops

    /* ---- the amenity floor: the tower lifted on columns, a glazed lounge, the pool along the south-east edge ---- */
    var tx = -10, ty = 7, tw = 48, td = 21, amen = 6.4, y0 = pod7 + amen;
    var x0 = tx - tw / 2, x1 = tx + tw / 2, yS = ty - td / 2, yN = ty + td / 2;
    var lounge = K.rect(tx + 2, ty + 1, 30, 13, 0);
    R.walls(lounge, pod7, y0, R.facade('glass', { H: amen, lit: .95, albedo: '#3a4450', coat: .12, light: '#ffe6c8' }), pod7);
    R.cap(K.rect(tx, ty, tw + 1.4, td + 1.4, 0), [], y0 - .05, R.L.light('#ffe2bd', .45), true);   // lit soffit
    R.deck(K.rect(0, 0, podW - 22, podD, 0), [], pod7 + .02, .02, '#958f85');
    [-1, 1].forEach(function (sy) { for (i = 0; i < 6; i++) { var cx = x0 + 3 + i * (tw - 6) / 5, cy = ty + sy * (td / 2 - 1.6);
      R.cyl(cx, cy, .85, pod7, y0, 12, R.L.concrete(.03, '#e2ded6')); } });
    var pool = K.rect(8, -19.5, 30, 6, 0);
    R.pool(pool, pod7 + .02, { halo: .12 }); R.loungers(pool, pod7 + .02, { spacing: 2.6 });
    R.cabanas(-24, -21, 0, 3, pod7 + .02, { color: '#2e3a52' });
    R.trees([[-28, -18], [26, -14], [28, 20], [20, 22]], 'tree', { h: 6, y0: pod7 });
    R.palm(25, -23, { h: 7, y0: pod7 });
    R.walls(K.rect(0, 0, podW - 21.4, podD + .6, 0), pod7 + 1.0, pod7 + 1.12, R.L.light('#fff4e6', .3), pod7);   // glass balustrade line

    /* ---- the tower: dark glass behind a deep white precast frame, roofline falling in a curve from west to east ---- */
    var hi = 116, lo = 101;
    var slope = function (x) { var t = Math.max(0, Math.min(1, (x - x0) / tw)); return hi - (hi - lo) * Math.pow(t, 1.5); };
    var Lg = R.facade('glass', { H: hi - y0, lit: .12, crown: 0, coat: .3, albedo: '#2a323c', fb: 1.2, light: '#fff1de' });
    R.prism(K.rect(tx, ty, tw, td, 0), y0, slope, Lg, { parapet: 0, step: 3.25 });
    // floor bands: projecting precast slabs on every floor, cut by the sloping roof
    var nf = Math.floor((hi - y0) / st), slot = x0 + 17;                          // the recessed slot on the long faces
    var cut = function (h) { if (h <= lo) return x1; var t = Math.pow((hi - h) / (hi - lo), 1 / 1.5); return x0 + t * tw; };
    for (i = 0; i <= nf; i++) { var h = y0 + i * st; if (h > hi - .5) break; var xe = Math.min(x1, cut(h)) - .3;
      [[yS - .45, -1], [yN + .45, 1]].forEach(function (s) {
        var L = s[1] < 0 ? Lpc : LpcD;
        if (xe > slot + 2.2) { R.member([x0 + 1, s[0], h], [slot - 1.6, s[0], h], .9, .62, L); R.member([slot + 1.6, s[0], h], [xe, s[0], h], .9, .62, L); }
        else if (xe > x0 + 1.5) R.member([x0 + 1, s[0], h], [Math.min(xe, slot - 1.6), s[0], h], .9, .62, L);
      });
      if (h < slope(x0) - .5) R.member([x0 - .45, yS + 1, h], [x0 - .45, yN - 1, h], .9, .62, Lpc);
      if (h < slope(x1) - .5) R.member([x1 + .45, yS + 1, h], [x1 + .45, yN - 1, h], .9, .62, LpcD);
    }
    // piers: long faces every ~3.6 m (skipping the slot), short faces every ~3.7 m
    var nb = 14;
    for (i = 1; i < nb; i++) { var xp = x0 + i * tw / nb; if (Math.abs(xp - slot) < 2.4) continue;
      [[yS - .35, Lpc], [yN + .35, LpcD]].forEach(function (s) { R.member([xp, s[0], y0], [xp, s[0], slope(xp) - .2], .55, .7, s[1]); }); }
    for (j = 1; j < 6; j++) { var yp = yS + j * td / 6;
      R.member([x0 - .35, yp, y0], [x0 - .35, yp, slope(x0) - .2], .7, .55, Lpc); R.member([x1 + .35, yp, y0], [x1 + .35, yp, slope(x1) - .2], .7, .55, LpcD); }
    // the slot: wide pilasters either side, dark glass held back between them
    [-1, 1].forEach(function (sd) { [[yS - .6, Lpc], [yN + .6, LpcD]].forEach(function (s) {
      var xs = slot + sd * 1.9; R.member([xs, s[0], y0], [xs, s[0], slope(xs) + 1.4], 1.3, 1.2, s[1]); }); });
    // thick corner pilasters and the white crown along the sloped top
    [[x0, yS, Lpc], [x1, yS, Lpc], [x1, yN, LpcD], [x0, yN, LpcD]].forEach(function (c) {
      var ox = c[0] === x0 ? .5 : -.5, oy = c[1] === yS ? .5 : -.5;
      R.member([c[0] + ox, c[1] + oy, y0 - .4], [c[0] + ox, c[1] + oy, slope(c[0]) + 2.4], 2.3, 2.3, c[2]); });
    var crownPts = []; for (i = 0; i <= 12; i++) crownPts.push(x0 + i * tw / 12);
    for (i = 0; i < 12; i++) { var a = crownPts[i], b = crownPts[i + 1];
      R.member([a, yS - .5, slope(a) + 1.2], [b, yS - .5, slope(b) + 1.2], 1.0, 2.4, Lpc);
      R.member([a, yN + .5, slope(a) + 1.2], [b, yN + .5, slope(b) + 1.2], 1.0, 2.4, LpcD); }
    R.member([x0 - .5, yS, hi + 1.2], [x0 - .5, yN, hi + 1.2], 1.0, 2.4, Lpc); R.member([x1 + .5, yS, lo + 1.2], [x1 + .5, yN, lo + 1.2], 1.0, 2.4, LpcD);
    // lit rooms: a warm pane in about half the bays, set just in front of the glass (the glass shader carries the rest)
    var warm = ['#ffc27a', '#ffcf94', '#ffd9a8', '#ffe4c0', '#ffc27a', '#e8ecff'];
    var pane = function (ax, ay, bx, by, h0) { if (R.rand() > .2) return; var c = warm[Math.floor(R.rand() * warm.length)];
      R.walls([[ax, ay], [bx, by]], h0 + .5, h0 + st - .55, R.L.light(c, .25 + .3 * R.rand()), h0 + .5, 0, true); };
    for (i = 0; i < nf; i++) { var hf = y0 + i * st;
      for (j = 0; j < nb; j++) { var xa = x0 + j * tw / nb + .45, xb = x0 + (j + 1) * tw / nb - .45;
        if (hf + st > slope(xb) - .3) continue; if (xb > slot - 2.6 && xa < slot + 2.6) continue;
        pane(xa, yS - .08, xb, yS - .08, hf); pane(xb, yN + .08, xa, yN + .08, hf); }
      for (j = 0; j < 6; j++) { var ya = yS + j * td / 6 + .4, yb = yS + (j + 1) * td / 6 - .4;
        if (hf + st < slope(x0) - .3) pane(x0 - .08, yb, x0 - .08, ya, hf);
        if (hf + st < slope(x1) - .3) pane(x1 + .08, ya, x1 + .08, yb, hf); } }
    R.plant(K.rect(tx - 10, ty, 16, 12, 0), [], slope(tx - 2) - .2, { density: .3, skylights: 0, blocks: 0 });
    R.glow(tx, ty, y0 + .2, tw * .6, td * .9, 0, '#ffe6c8', .1);

    /* ---- the street: trees and lamps round the block, the site ---- */
    R.site([[-112, -66], [86, -66], [86, 62], [-112, 62]], { padColor: '#232326', feather: 14 });
    R.treeRow([[-46, -34], [46, -34]], 10, 'tree', { h: 7 }); R.treeRow([[46, 34], [-46, 34]], 10, 'tree', { h: 7 });
    R.treeRow([[-48, 30], [-48, -30]], 12, 'palm', { h: 10 });

    /* ---- Origin: the five storey apartment block to the west, the promenade, the grocery and office building ---- */
    var apt = K.rect(-88, 0, 18, 112, 0), apt2 = K.rect(-70, -47, 20, 18, 0);
    [apt, apt2].forEach(function (r) { R.tower(r, 5 * st + 1.4, { facade: 'stone', style: 2, lit: .3, crown: 0, parapet: 1.0, plant: .5, albedo: '#e8e6e0', wash: .6, podium: { h: 5, facade: 'podium', color: '#ffe0b8' }, frontage: .4 }); });
    var Lbal = R.L.concrete(.03, '#3a3a3e');
    for (i = 0; i < 9; i++) for (j = 1; j < 5; j++) { var by = -48 + i * 12; R.box(-78.6, by, 5 + (j - 1) * st + 1.0, 3.4, 1.4, 2.4, 0, Lbal, Lbal); R.box(-97.4, by + 6, 5 + (j - 1) * st + 1.0, 3.4, 1.4, 2.4, 0, Lbal, Lbal); }
    R.paving(K.rect(-60, 0, 22, 120, 0), { color: '#b4aa9c', size: 1.2 });
    R.treeRow([[-66, -56], [-66, 56]], 10, 'palm', { h: 13 }); R.treeRow([[-54, -56], [-54, 56]], 10, 'palm', { h: 12 });
    var gx = 64, gy = 36, gw = 30, gd = 44, gr = K.rect(gx, gy, gw, gd, 0);
    R.walls(gr, 0, 6, R.facade('glass', { H: 6, lit: .9, coat: .1, albedo: '#3a3a36', light: '#ffe6c8' }), 0);
    R.walls(K.offset(gr, .8), 6, 14.5, R.facade('glass', { H: 8.5, lit: .6, coat: .2, albedo: '#2e3238', light: '#f4f6ff' }), 6);
    [6, 10.2, 14.5].forEach(function (y) { R.walls(K.offset(gr, -.5), y - .3, y + .5, R.L.concrete(.03, '#2a2c30'), y - .3); });
    var ang = function (x) { return 15.5 + 2.6 * (x - (gx - gw / 2)) / gw; };
    R.prism(K.offset(gr, -1.2), 14.5, function (x) { return ang(x); }, R.L.concrete(.03, '#2a2c30'), { step: 6 });
    R.sign(gx - 4, gy - gd / 2 - .3, 2.2, 8, 1, 0, { name: 'FRESH MARKET', style: 'letters', mixed: true, k: 1.1 });
    return R.finish();
  }
});
