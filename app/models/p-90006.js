/* Southern Nevada Forensic Facility (id 90006), Non-Tourism, Under Construction. GRADE A: built from the architect's own
   pictures of the design.
   Pictures (saved in _photos/90006/, all from the architect's project page, KGA Architecture, "Southern Nevada Forensic
   Facility", https://kga.design/southern-nevada-forensic-facility.html, no date on the page, read 2026-12-22):
   site-axonometric.jpg (the whole building from the air, the plan this model follows), hero.png and main-entrance.jpg (the
   entrance block from the drive), ipu-view.jpg (an inpatient wing from a courtyard), transverse-drive.jpg (a long wing
   behind the secure fence, seen from Transverse Drive), roof-patio.jpg (the patient roof patio).
   Research: the Governor's office, 2026-06-04: a four-story, 327,000 square foot, 298-bed hospital, finish 2029. The State
   Public Works Division's geotechnical report for the project (updated 2025-08-19): "The site is located in the southwest
   corner of Charleston Boulevard and Jones Boulevard", parcels 163-02-601-007 and 163-02-502-001, "a four-story steel
   framed structure with a footprint of approximately 82,332 square feet", the site now holding "an existing building
   structure, solar farm and other improvements" to be removed; its seismic test line runs from 36.15544, -115.22680 to
   36.15481, -115.22678. The architect's page: "branching wings", three inpatient units and room for a future fourth
   wing, a footprint "flowing across the site in an organic pattern", "muted desert hues, layers of shadow, and
   articulated massing". */
VDMModels.define('90006', {
  name: 'Southern Nevada Forensic Facility',
  archetype: 'hospital',
  status: 'Under Construction',
  clear: 95,
  rot: 0,
  offset: [-22, 48],
  note: 'From the architect\'s pictures (KGA project page): a four storey hospital of branching wings round a large ' +
    'courtyard, clad in warm grey-beige panels with a shallow random relief, small narrow punched windows scattered over ' +
    'the walls and tall dark glazed slots where wings meet; the entrance block on the drive is a stone frame round a ' +
    'three storey glass bay over a dark recessed ground floor carrying the name SOUTHERN NEVADA FORENSIC FACILITY, with ' +
    'flags by the drop-off; fenced patient yards between the wings, a patient roof patio on a lower wing, a low plant ' +
    'building apart to the north-east. The plan is traced by eye from the site axonometric, which looks west from over ' +
    'Jones Boulevard (assumed from the roads it shows: the wide road along the front, the campus loop road curving ' +
    'behind); the parts were scaled together so that the footprint is the state report\'s 82,332 square feet (about ' +
    '7,650 square metres): the whole spans about 150 x 145 m. Assumed: storeys of 4.6 m (about 19 to 21 m to the roofs), ' +
    'the courtyard wing with the roof patio kept at three storeys, the faces the pictures do not show drawn like the ' +
    'rest, the entrance on the east end facing Jones Boulevard. Place: on the parcels the state\'s report names, over ' +
    'its seismic test line (the line crosses the south wings), the east end about 18 m west of Jones Boulevard and the ' +
    'whole inside the loop of Transverse Drive, on the ground of the solar farm the report says is removed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' });
    var S = .97, PI = Math.PI, i, j, k;
    var sc = function (r) { return r.map(function (p) { return [p[0] * S, p[1] * S]; }); };
    var rc = function (x0, x1, y0, y1) { return sc([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); };
    var panel = '#d4c7b3', panel2 = '#c8baa5';                               // muted desert hues (two tones by wing)
    var Lp = R.L.mat(panel, .01), Lp2 = R.L.mat(panel2, .01), Lrel = R.L.mat('#d8d0c3', .01), Lrel2 = R.L.mat('#bcb2a2', .01);
    var Lwin = R.L.mat('#2a2f35', .01), Ldark = R.L.mat('#1f2328', .01);
    var slotGlass = function (H) { return R.facade('glass', { H: H, lit: .35, coat: .5, albedo: '#2c3540', light: '#fff0dc' }); };

    /* ---- the wings: [ring, roof height, tone] (plan from the axonometric; x east, y north) ---- */
    var W = {
      wbar: [rc(-39, -27, -24, 39), 19.4, 0], nbar: [rc(-27, 10, 27, 39), 15.0, 1], ebar: [rc(10, 19, -13, 27), 19.0, 1],
      e2: [rc(10, 61, 27, 40), 20.2, 0], w1: [sc([[-39, -12], [-39, 2], [-70, 9], [-70, -4]]), 18.8, 1],
      w2: [rc(-60, -46, -48, -7), 18.6, 0], sbar: [rc(-39, 10, -25, -13), 19.2, 1],
      w4: [sc([[-21, -34.5], [46.2, -85.8], [55.8, -74.2], [-7, -17.5]]), 19.8, 0],
      w5: [rc(42, 60, -60, -14), 18.9, 1], ctr: [rc(19, 60, -14, 27), 20.6, 0], w7: [rc(12, 28, 40, 62), 19.6, 1]
    };
    var well = rc(31, 48, -3, 15), court = rc(-27, 10, -13, 27);
    var names = Object.keys(W);
    var inside = function (x, y, h, self) {                                     // is (x, y) inside another wing taller than h?
      for (var q = 0; q < names.length; q++) { var w = W[names[q]]; if (names[q] === self || w[1] < h) continue;
        if (K.inRing([x, y], w[0]) && !(names[q] === 'ctr' && K.inRing([x, y], well))) return true; }
      return false;
    };
    var dressFace = function (a, b, H, self, tone, zmin) {                             // relief panels and scattered punched windows on one face
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = uy, ny = -ux;
      var LR = tone ? Lrel2 : Lrel;
      // relief: shallow proud panels in a stepped random pattern (the pictures' "pixel" relief)
      for (var s = 1.5; s < L - 1.5; s += 2.6 + R.rand() * 2.2) for (var f = 0; f < 4; f++) {
        if (R.rand() < .55) continue; var h0 = 1.2 + f * 4.6 + R.rand() * 1.6, ph = 1.4 + R.rand() * 2.2, pw = 1.2 + R.rand() * 2.4;
        if (h0 + ph > H - 1.4 || h0 < (zmin || 0)) continue; var cx = a[0] + ux * s + nx * .09, cy = a[1] + uy * s + ny * .09;
        if (inside(cx + nx * .6, cy + ny * .6, h0 + ph, self)) continue;
        R.walls([[cx - ux * pw / 2, cy - uy * pw / 2], [cx + ux * pw / 2, cy + uy * pw / 2]], h0, h0 + ph, LR, h0, 0, true); }
      // windows: narrow vertical slots, about one per 4 m a floor, jittered; a few lit
      for (var f2 = 0; f2 < 4; f2++) { var y0 = f2 === 0 ? 1.0 : 1.0 + f2 * 4.6 + .4;
        for (var s2 = 2; s2 < L - 2; s2 += 3.2 + R.rand() * 2.4) {
          if (R.rand() < .3) continue; var ww = R.rand() < .25 ? 1.3 : .65, wh = R.rand() < .25 ? 1.3 : 2.1, z0 = y0 + R.rand() * .5;
          if (z0 + wh > H - 1.6 || z0 < (zmin || 0)) continue; var wx = a[0] + ux * s2 + nx * .12, wy = a[1] + uy * s2 + ny * .12;
          if (inside(wx + nx * .6, wy + ny * .6, z0 + wh, self)) continue;
          var lit = R.rand() < .14 ? R.L.light(R.rand() < .5 ? '#ffd6a0' : '#ffe6c4', .45 + .3 * R.rand()) : Lwin;
          R.walls([[wx - ux * ww / 2, wy - uy * ww / 2], [wx + ux * ww / 2, wy + uy * ww / 2]], z0, z0 + wh, lit, z0, 0, true);
          R.walls([[wx - ux * (ww / 2 + .12), wy - uy * (ww / 2 + .12)], [wx + ux * (ww / 2 + .12), wy + uy * (ww / 2 + .12)]], z0 + wh, z0 + wh + .14, Ldark, z0 + wh, 0, true); } }
    };
    names.forEach(function (nm) {
      var w = W[nm], ring = w[0], H = w[1], Lw = w[2] ? Lp2 : Lp, n = ring.length;
      var holes = nm === 'ctr' ? [well.slice().reverse()] : [];
      R.walls(ring, 0, H + .9, Lw, 0);
      if (holes.length) R.walls(holes[0], 0, H + .9, Lw, 0);
      R.cap(ring, holes, H, R.L.roof(.72, 0));
      var pin = K.offset(ring, .35);                                              // parapet: inner face and top
      R.walls(pin.slice().reverse(), H, H + .9, R.L.mat('#bcb3a5', .01), H); R.band(ring, pin, H + .9, H + .9, Lw);
      for (var e = 0; e < n; e++) dressFace(ring[e], ring[(e + 1) % n], H, nm, w[2]);
      if (holes.length) { var hr = holes[0]; for (var e2 = 0; e2 < hr.length; e2++) dressFace(hr[e2], hr[(e2 + 1) % hr.length], H, nm, w[2]); }
    });

    /* ---- the entrance block on the east end: a stone frame round a tall glass bay over a dark recessed ground floor ---- */
    var x0 = 60 * S, x1 = 87 * S, yS = -25 * S, yN = -11 * S, HE = 21.0, base = 5.0;
    var fy0 = yS + 2.2, fy1 = yN - 2.2;
    R.walls([[x1, yN], [x0, yN], [x0, yS], [x1, yS]], base, HE + .9, Lp, base, 0, true);   // north, west and south faces
    R.walls([[x1, yS], [x1, fy0]], base, HE + .9, Lp, base, 0, true); R.walls([[x1, fy1], [x1, yN]], base, HE + .9, Lp, base, 0, true);
    R.walls([[x1, fy0], [x1, fy1]], HE - 2.2, HE + .9, Lp, HE - 2.2, 0, true); R.walls([[x1, fy0], [x1, fy1]], base, base + 1.4, Lp, base, 0, true);
    R.walls([[x1, fy0], [x1 - 1.4, fy0]], base + 1.4, HE - 2.2, Lp, base, 0, true); R.walls([[x1 - 1.4, fy1], [x1, fy1]], base + 1.4, HE - 2.2, Lp, base, 0, true);
    R.cap([[x1 - 1.4, fy0], [x1, fy0], [x1, fy1], [x1 - 1.4, fy1]], [], HE - 2.2, Lp, true); R.cap([[x1 - 1.4, fy0], [x1, fy0], [x1, fy1], [x1 - 1.4, fy1]], [], base + 1.4, Lp);
    R.walls([[x0, yS + .8], [x1 - 2.2, yS + .8], [x1 - 2.2, yN - .8], [x0, yN - .8]], 0, base, R.facade('glass', { H: base, lit: .8, coat: .2, albedo: '#262b31', light: '#ffe2bc' }), 0);
    R.cap([[x0, yS], [x1, yS], [x1, yN], [x0, yN]], [], base, R.L.mat('#2a2c30', .01), true);
    R.cap([[x0, yS], [x1, yS], [x1, yN], [x0, yN]], [], HE, R.L.roof(.72, 0));
    var pe = K.offset([[x0, yS], [x1, yS], [x1, yN], [x0, yN]], .35);
    R.walls(pe.slice().reverse(), HE, HE + .9, R.L.mat('#bcb3a5', .01), HE); R.band([[x0, yS], [x1, yS], [x1, yN], [x0, yN]], pe, HE + .9, HE + .9, Lp);
    R.walls([[x1 - 1.4, fy0], [x1 - 1.4, fy1]], base + 1.4, HE - 2.2, R.facade('glass', { H: HE - base, lit: .7, coat: .45, albedo: '#5c7088', light: '#fff0da' }), base, 0, true);
    R.box(x1 + .4, fy0 - .5, base, .8, 1.0, HE - base, 0, Lrel, Lrel); R.box(x1 + .4, fy1 + .5, base, .8, 1.0, HE - base, 0, Lrel, Lrel);   // the proud frame
    R.box(x1 + .4, (fy0 + fy1) / 2, HE - 2.2, .8, fy1 - fy0, 2.2, 0, Lrel, Lrel); R.box(x1 + .4, (fy0 + fy1) / 2, base, .8, fy1 - fy0, 1.4, 0, Lrel, Lrel);
    for (i = 1; i < 4; i++) R.member([x1 - 1.2, fy0, base + 1.4 + i * (HE - base - 3.6) / 4], [x1 - 1.2, fy1, base + 1.4 + i * (HE - base - 3.6) / 4], .25, .3, Ldark);
    for (i = 1; i < 3; i++) R.member([x1 - 1.2, fy0 + i * (fy1 - fy0) / 3, base + 1.4], [x1 - 1.2, fy0 + i * (fy1 - fy0) / 3, HE - 2.2], .3, .25, Ldark);
    for (j = 0; j < 2; j++) dressFace(j ? [x1, yN] : [x0, yS], j ? [x0, yN] : [x1, yS], HE, 'w6', 0, base + .3);
    R.sign(x1 - 2.1, (yS + yN) / 2, 3.9, 11, .55, PI / 2, { name: 'SOUTHERN NEVADA FORENSIC FACILITY', style: 'letters', k: 1.2 });

    /* ---- tall dark glazed slots where wings meet (as the pictures show them) ---- */
    [[[60 * S, 27 * S - 4], [60 * S, 27 * S - 1.4], 20.6], [[61 * S, 31.5 * S], [61 * S, 35.5 * S], 20.2],
     [[-46 * S, -14 * S], [-46 * S, -10.5 * S], 18.6], [[19 * S, -14 * S], [23 * S, -14 * S], 20.6],
     [[-70 * S, 4.5 * S], [-70 * S, .5 * S], 18.8], [[42 * S, -40 * S], [42 * S, -44 * S], 18.9], [[28 * S, 46 * S], [28 * S, 50 * S], 19.6]]
      .forEach(function (s) { var a = s[0], b = s[1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l * .1, ny = -dx / l * .1;
        R.walls([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]], .6, s[2] - 1.4, slotGlass(s[2]), .6, 0, true); });

    /* ---- the drop-off: a low canopy with skylights, the drive, the flags ---- */
    R.box(68 * S, 6 * S, 4.2, 14, 16, .7, 0, R.L.mat('#d2cabd', .01), R.L.glassRoof('#9fb4d0', .05));
    R.cap(rc(61, 75, -2, 14), [], 4.18, R.L.light('#ffe2bd', .35), true);
    [[73, -1], [73, 13]].forEach(function (p) { R.cyl(p[0] * S, p[1] * S, .35, 0, 4.2, 8, R.L.mat('#d2cabd', .01)); });
    R.paving(sc([[61, -1], [80, -1], [80, 17], [61, 17]]), { color: '#9c968c', size: 1.4, kerb: false });             // the drop-off
    R.paving(sc([[87.5, -24], [92, -24], [92, -12], [87.5, -12]]), { color: '#a8a296', size: .9, kerb: false });         // the entry walk
    R.paving(sc([[80, 3], [100, 3], [100, 12], [80, 12]]), { color: '#57575a', size: 2.4, kerb: false });              // the drive from Jones
    R.pad(sc([[62, -30], [98, -30], [98, 22], [62, 22]]), { color: '#9a8a70', feather: 6, alpha: .45 });
    [[93, -6, '#2a3f8f'], [93, -2, '#b8343c']].forEach(function (f) {
      R.member([f[0] * S, f[1] * S, 0], [f[0] * S, f[1] * S, 12], .16, .16, R.L.mat('#c8ccd0', .01));
      R.box(f[0] * S, f[1] * S + .9, 10.4, .05, 1.8, 1.2, 0, R.L.mat(f[2], .02), R.L.mat(f[2], .02)); });

    /* ---- the courtyard and the well: grass, paths, trees; the patient roof patio on the lower courtyard wing ---- */
    R.grass(court, [], .06);
    R.paving(K.rect(-8.5 * S, 7 * S, 35, 3, 0), { y: .09, color: '#b6ae9f', size: .9, kerb: false });
    R.paving(K.rect(-8.5 * S, 7 * S, 3, 38, 0), { y: .1, color: '#b6ae9f', size: .9, kerb: false });
    R.trees([[-21, -7], [4, -7], [-21, 21], [4, 21], [-15, 12], [-2, 0]].map(function (p) { return [p[0] * S, p[1] * S]; }), 'tree', { h: 6.5 });
    R.paving(well, { color: '#b2aa9c', size: .8, kerb: false });
    R.trees([[35, 2], [43, 9]].map(function (p) { return [p[0] * S, p[1] * S]; }), 'tree', { h: 6 });
    var patio = rc(-25, 8, 28.5, 37.5);
    R.paving(patio, { y: 15.04, color: '#b9b2a6', size: .8, kerb: false });
    for (i = 0; i < 7; i++) R.box((-21 + i * 4.6) * S, 33 * S, 15.0, 2.2, 1.4, .8, 0, R.L.mat('#d6d0c6', .01), R.L.leaf('#4e6234'));
    R.walls(K.offset(rc(-27, 10, 27, 39), -.2).slice(2).concat([K.offset(rc(-27, 10, 27, 39), -.2)[0]]), 15.0, 17.4, R.L.mesh('#5a5c60', .55, .1), 15.0, 0, true);

    /* ---- the fenced patient yards between the south wings ---- */
    var yard = K.orient(sc([[9, -26], [38, -26], [40, -52], [24, -44]]), true);
    R.grass(yard, [], .06, '#5a6a40');
    R.walls(K.offset(yard, -.3), 0, 3.6, R.L.mesh('#2e3034', .7, .12), 0);
    R.trees([[18, -32], [30, -34], [34, -46]].map(function (p) { return [p[0] * S, p[1] * S]; }), 'tree', { h: 6 });
    var yard2 = K.orient(sc([[-36, -36], [-22, -36], [-28, -48], [-44, -50]]), true);
    R.grass(yard2, [], .06, '#5a6a40');
    R.walls(K.offset(yard2, -.3), 0, 3.6, R.L.mesh('#2e3034', .7, .12), 0);

    /* ---- roof plant on the long wings; the low plant building apart to the north-east ---- */
    [[-30, 8, 8, 14], [24, -8, 6, 6], [14, 30, 10, 6], [-52, -30, 6, 10], [30, -56, 8, 6]].forEach(function (p) {
      var hb = 0; names.forEach(function (nm) { if (K.inRing([p[0] * S, p[1] * S], W[nm][0])) hb = Math.max(hb, W[nm][1]); });
      R.box(p[0] * S, p[1] * S, hb, p[2], p[3], 2.4, 0, R.facade('plain', { H: 2.4, albedo: '#b8b4ac' }), R.L.roof(.5, 0)); });
    var plantB = rc(52, 80, 66, 92);
    R.walls(plantB, 0, 8.5, Lp2, 0); R.cap(plantB, [], 8.5, R.L.roof(.6, 0));
    R.plant(K.offset(plantB, 2), [], 8.5, { density: .8, skylights: 0 });
    for (i = 0; i < 4; i++) R.box((56 + i * 6) * S, 88 * S, 8.5, 3.4, 3.4, 3.0, 0, R.facade('plain', { H: 3, albedo: '#9ea2a6' }), R.L.roof(.4, 0));
    R.parkingLot(sc([[30, 42], [62, 42], [62, 63], [30, 63]]), { lamp: 26 });                // the hospital's own lots (the axonometric
    R.parkingLot(K.orient(sc([[-75, -62], [-40, -62], [0, -98], [-75, -98]]), true), { lamp: 26 });   // shows parking round the building)

    /* ---- the site: the outline round the building (the state's parcels are larger) ---- */
    R.site(sc([[-80, -104], [64, -104], [100, -32], [100, 98], [-30, 98], [-80, 44]]));
    return R.finish();
  }
});
