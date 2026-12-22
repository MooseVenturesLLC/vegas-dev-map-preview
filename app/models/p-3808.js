/* Allegiant Stadium North Entry / Hacienda Pedestrian Plaza (id 3808), Tourism, Planned. GRADE A (built from the architect's
   published renderings of THIS design).
   Pictures, all in _photos/3808/: hero.jpg (the site map from the list: Lot C between Allegiant Stadium Way, Dean Martin Drive,
   Hacienda Avenue and Al Davis Way); grimshaw-*.jpg, the architect's renderings as published by e-architect on 2026-09-12
   (https://www.e-architect.com/lasvegas/allegiant-stadium-north-plaza-las-vegas-usa, credit "Renders: Grimshaw" / "Images:
   Grimshaw"): an aerial at night over the stadium (g040926-6), aerials from the north-east and the north (usa-1, usa-3,
   g040926-7), the canopy at night (g040926-2), the plaza from the canopy (usa-2), the ride-hail level under the deck (usa-4),
   the dark folded canopy close up (g040926-1), and the stadium seen from the plaza (g040926-3, g040926-5, usa-5).
   Sources: Grimshaw, architect of record; two former surface lots (Lots B and C) on the stadium's north side become a
   landscaped plaza; a raised pedestrian deck from the W. Hacienda Avenue overpass to the stadium's northern gate with a
   pick-up and drop-off zone beneath it; a large canopy that shades fans and can serve as a stage; a rideshare hub; a planned
   Boring Company station (e-architect, 2026-09-12). "The planned podium would stretch between Dean Martin [Drive] and Polaris
   Avenue, creating a public plaza and event space" and "is planned to accommodate a future Boring Co. Vegas Loop station"
   (vegas-report.com, 2026-08-22, https://vegas-report.com/newswire/raiders-propose-158m-north-plaza-podium-at-allegiant-stadium-84131/).
   The Review-Journal's page refused our reader (403); dezeen.com refused it too. */
VDMModels.define('3808', {
  name: 'Allegiant Stadium North Entry / Hacienda Pedestrian Plaza',
  archetype: 'raised plaza, canopy and ride-hail hub',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'GRADE A: from the architect\'s renderings (Grimshaw, published 2026-09-12). What they show: the whole north side of the ' +
    'stadium, from Dean Martin Drive to Polaris Avenue, turned from parking into one pale plaza laced with long white light ' +
    'lines that run at angles across it, with desert planting and palms. Over Lot C a raised deck at about the height of the ' +
    'Hacienda Avenue bridge, its edges smooth white folded concrete with light strips, the ride-hail and drop-off lanes and a ' +
    'glass lobby under it; along its north edge a long flat glazed canopy lit from within, held by two dark angular piers, ' +
    'its glazed tips pointed; a central walkway at ground level runs north to south through the deck under a dark folded ' +
    'bridge with stairs down either side; wide seating steps fall from the deck to the stadium\'s north gate; on the west lot ' +
    'a low round building with a dark band wall and a shallow lit glazed dome (the renderings do not say what it is; the ' +
    'reports say the podium will hold a future Loop station: that it is this building is our inference); a dark curved ' +
    'wall sweeps along the stadium side. Placed by the street data on the site map\'s lots: Lot C between Allegiant Stadium ' +
    'Way (x -92) and Dean Martin Drive (x 100), Hacienda Avenue (y 48) and Al Davis Way (y -40); Lot B west of it to Polaris ' +
    'Avenue. Assumed (no drawing gives sizes): the deck at 7 m over x -84 to 88, y -50 to 36 (it bridges Al Davis Way); the ' +
    'canopy 160 x 28 m with its roof at 16 m; the west plaza raised 2.4 m; the round building 54 m across and 9 m high, ' +
    'centred 205 m west and 15 m south of the map point; the seating steps 60 m wide each side of the central walkway. The ' +
    'black pedestrian bridge with a glass lift seen at one corner of one rendering is left out (where it lands is not clear).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0de', material: { stone: '#e8e6e2', podium: '#dcd8d0', light: '#fff0de' } });
    var PI = Math.PI, i, j;
    var DH = 7, WH = 2.4;                                                        // deck and west plaza heights
    var Lwhite = R.L.concrete(.03, '#e9e7e2'), LwhiteS = R.L.concrete(.03, '#dedbd4');
    var Ldark = R.L.paint('#1d1e21', .05), LdarkB = R.L.paint('#2a2b2f', .04);
    var Lline = R.L.light('#fff3e2', 1.7), LlineS = R.L.light('#fff3e2', 1.2);
    var pave = '#bdb6aa';

    /* a lit line laid on a surface at height h (the white light lines of the renderings) */
    function line(pts, h, w) { for (var k = 0; k < pts.length - 1; k++) R.member([pts[k][0], pts[k][1], h + .03], [pts[k + 1][0], pts[k + 1][1], h + .03], w || .32, .06, Lline); }
    /* a slab: white folded edge, light strip under the lip, lit soffit, paved top */
    function slab(ring, h, th, holes) {
      R.walls(ring, h - th, h, Lwhite, h - th);
      R.walls(K.offset(ring, -.06), h - th - .02, h - th + .28, LlineS, h - th);
      R.cap(ring, holes || [], h - th, R.L.light('#fff1de', .55), true);
      R.paving(ring, { y: h - .08, color: pave, size: 1.4, kerb: false, holes: holes || [] });
      R.walls(K.offset(ring, .15), h, h + 1.05, R.L.glassRoof('#d8e6ec', .05), h);   // glass balustrade
    }

    /* ================= LOT C: the raised deck over the ride-hail level ================= */
    var deck = K.orient([[-84, -50], [60, -50], [88, -28], [88, 28], [76, 36], [-72, 36], [-84, 24]], true);
    var slot = K.orient([[-9, -50.5], [9, -50.5], [9, 36.5], [-9, 36.5]], true);    // the central walkway at ground level
    // the deck in two halves either side of the slot (so the slot is open to the sky)
    var west = K.orient([[-84, -50], [-9, -50], [-9, 36], [-72, 36], [-84, 24]], true), east = K.orient([[9, -50], [60, -50], [88, -28], [88, 28], [76, 36], [9, 36]], true);
    slab(west, DH, 1.6); slab(east, DH, 1.6);
    // columns and the ride-hail lanes beneath; waiting cars; the glass lobby under the middle
    for (var x = -74; x <= 80; x += 16) for (var y = -40; y <= 28; y += 17) { if (Math.abs(x) < 14) continue; R.cyl(x, y, .55, 0, DH - 1.6, 10, Lwhite); }
    [[-82, -8, -14, -8], [14, -8, 86, -8], [-82, 16, -14, 16], [14, 16, 86, 16]].forEach(function (l) { R.road([[l[0], l[1]], [l[2], l[3]]], 7, { lanes: 1, kerb: true }); });
    var cars = ['#d8d8dc', '#2a2c30', '#8a9098', '#6a2a24', '#e4e2dc', '#3a4a5c'];
    for (i = 0; i < 16; i++) { var cxp = (i < 8 ? -78 + i * 8 : 18 + (i - 8) * 8.5) + R.rand() * 2, lane = i % 2 ? -8 : 16;
      R.box(cxp, lane + (R.rand() - .5), .1, 4.6, 1.9, 1.35, 0, R.L.paint(cars[i % 6], .05), R.L.paint('#1c1d20', .03)); }
    [[-50, 4], [50, 4]].forEach(function (p) {                                   // glass lobbies under the deck (usa-4)
      var r = K.rect(p[0], p[1], 26, 9, 0);
      R.walls(r, 0, DH - 1.7, R.facade('glass', { H: DH - 1.7, lit: .95, coat: .1, albedo: '#3a4048', light: '#fff2e0' }), 0); });
    R.glow(0, -6, .2, 90, 42, 0, '#fff0dc', .3);
    // the central walkway: lit paving at grade, lines down its sides
    R.paving(slot, { y: .04, color: '#d6cfc2', size: 1.2, kerb: false });
    line([[-7.5, -50], [-7.5, 36]], 0); line([[7.5, -50], [7.5, 36]], 0); line([[0, -50], [0, -12]], 0, .2);
    R.glow(0, -8, .15, 10, 46, 0, '#fff0dc', .35);
    // the dark folded bridge over the walkway, with stairs down either side (g040926-2)
    var by = -16;
    R.facePoly([[[-12, by - 7], DH + .1], [[12, by - 7], DH + .1], [[12, by + 7], DH + .1], [[-12, by + 7], DH + .1]], R.L.paving(pave, 1.4));
    [[-1, by - 7], [1, by + 7]].forEach(function (s) {
      var yy = s[1];   // a dark side beam, deeper at the middle (a shallow fold)
      R.facePoly([[[-12, yy], DH + 1.1], [[12, yy], DH + 1.1], [[12, yy], DH - 1.2], [[0, yy], DH - 2.6], [[-12, yy], DH - 1.2]], Ldark, { from: [0, by, DH] }); });
    R.facePoly([[[-12, by - 7], DH - 1.2], [[0, by - 7], DH - 2.6], [[0, by + 7], DH - 2.6], [[-12, by + 7], DH - 1.2]], R.L.light('#ffe8cc', .5), { down: true });
    R.facePoly([[[0, by - 7], DH - 2.6], [[12, by - 7], DH - 1.2], [[12, by + 7], DH - 1.2], [[0, by + 7], DH - 2.6]], R.L.light('#ffe8cc', .5), { down: true });
    [-1, 1].forEach(function (sx) {                                              // twin stairs from the deck down into the walkway
      for (var s = 0; s < 12; s++) { var hs = DH - (s + 1) * DH / 12; R.box(sx * 6.2, by - 8 - s * .9, Math.max(0, hs), 3.4, .9, DH / 12, 0, LdarkB, R.L.paving('#bdb6aa', .6)); }
      R.member([sx * 4.4, by - 8, DH + 1], [sx * 4.4, by - 19, 1], .3, 1.0, Ldark); });

    /* ---- the canopy along Hacienda Avenue: a flat glazed roof lit from within, two dark angular piers, pointed glazed tips ---- */
    var CY0 = 8, CY1 = 34, CH = 16, cmid = (CY0 + CY1) / 2;
    var canopy = K.orient([[-82, cmid], [-62, CY0], [62, CY0], [82, cmid], [62, CY1], [-62, CY1]], true);
    R.cap(canopy, [], CH, R.L.glassRoof('#f2f4f2', .55));
    R.cap(canopy, [], CH - .6, R.L.light('#fff2e0', .85), true);
    R.walls(canopy, CH - .6, CH + .15, R.L.light('#fff6ec', 1.6), CH - .6);
    for (i = -60; i <= 60; i += 12) R.member([i, CY0 + .3, CH + .2], [i, CY1 - .3, CH + .2], .5, .35, R.L.light('#fff6ec', 1.2));   // the panel joints, lit
    R.member([-62, cmid, CH + .2], [62, cmid, CH + .2], .4, .3, R.L.light('#fff6ec', 1.2));
    [-44, 44].forEach(function (px) {                                            // the dark piers: angled blocks, wider at the roof
      var lo = K.orient([[px - 3, CY0 + 3], [px + 3, CY0 + 3], [px + 3, CY1 - 3], [px - 3, CY1 - 3]], true);
      var hi = K.orient([[px - 5, CY0 - .5], [px + 5, CY0 - .5], [px + 5, CY1 + .5], [px - 5, CY1 + .5]], true);
      R.band(lo, hi, DH, CH + .5, Ldark); R.cap(hi, [], CH + .5, R.L.paint('#55575c', .05));
      R.glow(px, cmid, DH + .2, 10, 16, 0, '#ffd9a8', .2); });
    [[-22, 20], [0, 26], [22, 20], [-30, 30], [30, 30]].forEach(function (p) { R.box(p[0], p[1], DH, 3.2, 2.2, 2.4, 0, R.L.paint('#2a2b2f', .04), R.L.paint('#3a3b40', .04)); });   // stands under the canopy
    R.glow(0, cmid, DH + .2, 70, 16, 0, '#fff0dc', .3);
    [[-62, CY0 - 3], [62, CY0 - 3], [-62, CY1 + 2], [62, CY1 + 2]].forEach(function (p) { R.palm(p[0], p[1], { h: 9, y0: DH }); });

    /* ---- on the deck: angular light lines, desert planters, the seating steps down to the stadium ---- */
    line([[-80, -40], [-40, -20], [-14, -30]], DH); line([[14, -30], [40, -14], [84, -24]], DH);
    line([[-80, -2], [-50, -12], [-14, 2]], DH); line([[14, 2], [44, -6], [84, 6]], DH);
    line([[-70, 36], [-30, 0], [-14, -44]], DH); line([[14, -44], [32, -2], [72, 34]], DH);
    [[-66, -32], [-30, -36], [30, -34], [68, -36], [-70, -12], [70, -10]].forEach(function (p, k) {
      var pr = K.orient([[p[0] - 6, p[1] - 2.5], [p[0] + 6, p[1] - 3.5], [p[0] + 5, p[1] + 3], [p[0] - 6, p[1] + 2.5]], true);
      R.walls(pr, DH, DH + .7, Lwhite, DH); R.cap(pr, [], DH + .6, R.L.lawn('#56603e'));
      R.tree(p[0] - 2, p[1], { h: 3.2, r: 1.6, y0: DH + .6, color: '#6a7448' });
      if (k % 2) R.palm(p[0] + 3, p[1], { h: 8, y0: DH + .6 }); });
    // wide seating steps from the deck's south edge down to the stadium plaza, either side of the central walkway (usa-2)
    [[-66, -12], [12, 66]].forEach(function (sx) {
      var n = 12, run = 2.6;
      for (var s = 0; s < n; s++) { var h0 = DH - (s + 1) * DH / n, yy = -50 - s * run - run / 2;
        R.box((sx[0] + sx[1]) / 2, yy, Math.max(0, h0), sx[1] - sx[0], run, DH / n + .02, 0, LwhiteS, R.L.paving('#d2cbbf', .8));
        if (s % 3 === 1) R.member([sx[0] + 1, yy + run / 2 + .05, h0 + DH / n + .05], [sx[1] - 1, yy + run / 2 + .05, h0 + DH / n + .05], .25, .06, Lline); }
      R.walls([[sx[0], -50], [sx[0], -50 - n * run]], 0, DH, Lwhite, 0, 0, true);
      R.walls([[sx[1], -50 - n * run], [sx[1], -50]], 0, DH, Lwhite, 0, 0, true); });
    R.paving(K.orient([[-74, -82], [74, -82], [60, -104], [-60, -104]], true), { y: .05, color: '#c4bdb1', size: 1.2, kerb: false });   // the landing toward the north gate
    line([[-70, -84], [-20, -100], [0, -106]], 0); line([[70, -84], [20, -100], [0, -106]], 0); line([[0, -82], [0, -106]], 0, .2);
    R.glow(0, -92, .15, 60, 12, 0, '#fff0dc', .2);

    /* ---- a bridge over Allegiant Stadium Way to the west plaza, steps down to it ---- */
    slab(K.orient([[-108, -6], [-84, -6], [-84, 14], [-108, 14]], true), DH, 1.4);
    for (var s2 = 0; s2 < 8; s2++) { var hh = DH - (s2 + 1) * (DH - WH) / 8; R.box(-110 - s2 * 1.6, 4, hh, 1.6, 20, (DH - WH) / 8 + .02, 0, LwhiteS, R.L.paving('#d2cbbf', .8)); }

    /* ================= LOT B: the west plaza, raised a little, the round building ================= */
    var wp = K.orient([[-270, -70], [-228, -66], [-186, -48], [-158, -38], [-110, -38], [-110, 44], [-270, 46]], true);
    R.walls(wp, 0, WH, Lwhite, 0);
    R.walls(K.offset(wp, -.06), WH - .3, WH - .05, LlineS, WH - .3);
    R.paving(wp, { y: WH - .08, color: pave, size: 1.4, kerb: false });
    // terraces: shallow angled steps along its south and east edges
    [[-262, -64, -232, -60, -190, -42, -160, -32], [-160, -32, -116, -32]].forEach(function (e) {
      for (var t = 1; t <= 3; t++) { var pts = []; for (var q = 0; q < e.length; q += 2) pts.push([e[q], e[q + 1] - t * 2.2]);
        R.ribbon(pts, 2.2, WH - t * WH / 4, R.L.paving('#d0c9bd', .8)); } });
    line([[-264, 30], [-220, 10], [-180, 30], [-120, -4]], WH); line([[-250, -52], [-196, -30], [-140, -32], [-114, -10]], WH);
    line([[-240, 42], [-170, -20], [-150, -34]], WH); line([[-180, 40], [-130, 16], [-112, 30]], WH);
    // the round building: a dark band wall over a lit glazed ground floor, a shallow lit glazed dome (g040926-6, usa-1, usa-3)
    var dx = -205, dy = -15, dr = 27;
    R.cyl(dx, dy, dr - 1.2, WH, WH + 4.2, 40, R.facade('glass', { H: 4.2, lit: .95, coat: .15, albedo: '#3a4048', light: '#fff2e0' }));
    R.lathe(dx, dy, [[dr - 1.6, WH + 4.2], [dr + .4, WH + 4.6], [dr + .8, WH + 7.4], [dr, WH + 8.6], [dr - 1.4, WH + 8.8]], 48, Ldark);
    R.cyl(dx, dy, dr + .5, WH + 4.4, WH + 4.7, 48, R.L.light('#fff3e2', 1.4));
    R.dome(dx, dy, dr - 1.4, WH + 8.6, 3.2, R.L.glassRoof('#e8f0f4', .4), 40, 5);
    for (i = 0; i < 12; i++) { var a = i / 12 * PI; R.member([dx + Math.cos(a) * (dr - 1.5), dy + Math.sin(a) * (dr - 1.5), WH + 8.7], [dx - Math.cos(a) * (dr - 1.5), dy - Math.sin(a) * (dr - 1.5), WH + 8.7], .25, .2, R.L.concrete(.03, '#c8ccd0')); }
    R.glow(dx, dy, WH + .1, dr + 14, dr + 14, 0, '#fff0dc', .22);
    // planters and palms round the west plaza
    [[-250, 20], [-250, -40], [-160, 26], [-140, -20], [-232, -50], [-176, -26], [-130, 36], [-262, 0]].forEach(function (p, k) {
      var pr = K.rect(p[0], p[1], 9, 4.5, k * .5);
      R.walls(pr, WH, WH + .7, Lwhite, WH); R.cap(pr, [], WH + .6, R.L.lawn('#56603e'));
      R.palm(p[0], p[1], { h: 9 + (k % 3), y0: WH + .6 }); R.tree(p[0] + 3, p[1], { h: 2.6, r: 1.4, y0: WH + .6, color: '#6a7448' }); });
    R.glow(-190, 0, WH + .1, 70, 40, 0, '#fff0dc', .14);

    /* ---- the dark curved wall sweeping along the stadium side (usa-1, g040926-7) ---- */
    var arc = []; for (i = 0; i <= 24; i++) { var aa = (96 + i * 46 / 24) * PI / 180; arc.push([-80.5 + 166 * Math.cos(aa), -256.8 + 166 * Math.sin(aa)]); }
    R.walls(arc, 0, 2.4, Ldark, 0, 0, true); R.walls(arc.slice().reverse(), 0, 2.4, Ldark, 0, 0, true);
    for (i = 0; i < arc.length - 1; i++) R.member([arc[i][0], arc[i][1], 2.42], [arc[i + 1][0], arc[i + 1][1], 2.42], .5, .06, LlineS);

    R.site(K.orient([[-276, -76], [-186, -54], [-150, -44], [-90, -56], [-78, -110], [78, -110], [96, -30], [96, 40], [-276, 52]], true), { feather: 16, pad: false });
    return R.finish();
  }
});
