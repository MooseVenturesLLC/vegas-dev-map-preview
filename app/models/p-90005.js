/* Jade Promenade (id 90005), Non-Tourism, Planned. GRADE A: built from the developer's own site plan and renderings.
   Sources (all read 2026-12-22):
   - The project's own site, jadepromenade.com (developer Platinum Development, "Architectural Designer: Mehraz Studio"):
     the "First Floor Layout" site plan (gallery, dated 2026-03-31; copy app/models/_photos/90005/map1.jpg) with every
     building (A to F), the shared-use plaza, the drives, the parking and the street names (Pioneer Avenue 60 ft, Wynn Rd
     60 ft, Spring Mountain Road 80 ft); the renderings "Building A - East Facade", "Building F - South Facade - East Part",
     "Building D - East Facade" (2026-12-13), the site banner (the Spring Mountain Road entrance) and the "Jade Promenade
     Vision" pages (2026-08-15), whose page 1 says "APN: 162-18-506-008 & 162-18-506-001" and page 2 shows the plan from
     the air. Address on the site: 3845 W Pioneer Ave.
   - Clark County Assessor parcels (maps.clarkcountynv.gov, Assessor/Layers, read 2026-12-22): 162-18-506-008 (1.21 acres,
     the strip from Spring Mountain Road north) and 162-18-506-001 (6.34 acres, along Pioneer Avenue east of Wynn Road).
   - KTNV (no date on page): two phases, the first facing Spring Mountain Road, the second Valley View Boulevard.
   Placement: the plan laid on the two parcels (local metres round the list's point, x east, y north): the stem's centre
   line at x 61.5, Spring Mountain Road's edge at y 26, Pioneer Avenue's at y 212 (scale 5.7 plan pixels a metre, checked
   against the drive's written 72 ft and building A1's 54 ft 7 in). */
VDMModels.define('90005', {
  name: 'Jade Promenade',
  archetype: 'retail plaza (two-storey shops round a promenade and a plaza)',
  status: 'Planned',
  clear: 20,
  rot: 0,
  offset: [60, 120],
  note: 'From the developer\'s own site plan and renderings (jadepromenade.com, Platinum Development, architectural ' +
    'designer Mehraz Studio). A T-shaped open-air mall on parcels 162-18-506-008 and 162-18-506-001: a promenade runs north ' +
    'from Spring Mountain Road between two-storey shop wings (A and B, then C and E), opens on a round shared-use plaza and ' +
    'ends at building F along Pioneer Avenue, whose middle is a pavilion with a swept, upturned roof of vertical bronze fins ' +
    'and a round JADE sign; D and E7 to E10 flank the plaza; car parks west (Wynn Road side) and east. At the Spring Mountain ' +
    'Road entrance two tall lit stone columns carry a curved roof hung with red lanterns and a footbridge joins the two ' +
    'wings at the upper floor; the wings have arched glass shopfronts, cream lattice panels, glass upper floors between ' +
    'timber-coloured mullions, brown upturned eaves and green patina end blocks with round windows. Assumed: floor heights ' +
    '(6 m shops, 4.6 m upper floor), the eaves and roof heights (wings 11.2 m, gateway crown 17 m, pavilion 16 m), the ' +
    'unseen west and north faces drawn like the seen ones, the flat white roofs (as the developer\'s aerial shows). The ' +
    'second phase toward Valley View Boulevard is not drawn: no plan of it is published.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8c8', material: 'precast' });
    var PI = Math.PI, OX = 60, OY = 120;
    function P(x, y) { return [x - OX, y - OY]; }
    function ring(list) { return K.orient(list.map(function (q) { return P(q[0], q[1]); }), true); }
    var BR = '#4e3729', CREAM = '#d8ccb4', TEAL = '#6f988a', WHITE = '#e4dfd4';
    var Lbronze = R.L.mat('#7a5a42', .01), Leave = R.L.mat(BR, .01), Lcream = R.L.mat(CREAM, .01), Lmesh = R.L.mesh(CREAM, .45, .14);
    var Lteal = R.L.mat(TEAL, .01), Lwhite = R.L.mat(WHITE, .01), Lroof = R.L.roof(.62, 0);
    var Fshop = R.facade('glass', { H: 6, lit: .78, albedo: '#3a3430', coat: .2, color: '#ffd8a8' });
    var Fup = R.facade('glass', { H: 4.6, lit: .62, albedo: '#3c3a36', coat: .35, color: '#ffe0b8' });
    var G1 = 6, G2 = 10.6, EV = 11.2;                                   // shop floor top, upper floor top, eaves

    /* ---- one two-storey wing: shopfronts, fascia, lattice spandrel, glass upper floor with mullions, flat roof, eaves ---- */
    function wing(pts, o) {
      o = o || {}; var r = ring(pts), n = r.length, i;
      R.walls(r, 0, G1, Fshop, 0);
      R.walls(K.offset(r, -.05), G1 - .2, G1 + .5, Lbronze, 0);
      R.walls(r, G1 + .5, G2, Fup, G1 + .5);
      R.walls(K.offset(r, -.25), G1 + .5, G1 + 1.6, Lmesh, 0);           // the lattice balustrade band in front of the upper glass
      R.asRoof(function () { R.cap(r, [], G2, Lroof); });
      R.walls(K.offset(r, .4), G2, G2 + .6, Lcream, G2);                    // parapet
      for (i = 0; i < n; i++) {                                             // mullions on every face, about every 3.2 m
        var a = r[i], b = r[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, m = Math.floor(l / 3.2);
        for (var k = 1; k < m; k++) { var f = k / m, x = a[0] + dx * f + nx * .18, y = a[1] + dy * f + ny * .18;
          R.member([x, y, G1 + .5], [x, y, G2], .22, .3, Lbronze); if (k % 2 === 0) R.member([x, y, 0], [x, y, G1 - .2], .3, .3, Lbronze); }
        // eaves: a brown plate 2 m out from the wall top, its ends swept up
        (function (a, b, l, nx, ny) {
          R.asRoof(function () { R.surface(function (s, t) {
            var e = 2 * s - 1, up = 1.2 * Math.pow(Math.max(0, (Math.abs(e) - .82) / .18), 2), w = t * 1.8, f = -1.6 / l + s * (1 + 3.2 / l);
            return [a[0] + (b[0] - a[0]) * f + nx * w, a[1] + (b[1] - a[1]) * f + ny * w, EV + up - t * .35]; }, 14, 1, Leave, { both: true }); });
        })(a, b, l, nx, ny);
      }
      return r;
    }
    function endBlock(x0, y0, x1, y1) {                                      // green patina end block, a round lit window in its street face
      var r = ring([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
      R.walls(K.offset(r, -.3), 0, G2 + .4, Lteal, 0); R.asRoof(function () { R.cap(K.offset(r, -.3), [], G2 + .4, Lroof); });
      var c = P((x0 + x1) / 2, y0 - .4);
      R.surface(function (s, t) { var a = s * 2 * PI, rr = 1.9 * t; return [c[0] + Math.cos(a) * rr, c[1], 4.6 + Math.sin(a) * rr]; }, 16, 1, R.L.light('#ffcf98', 1.2), { both: true });
      R.surface(function (s, t) { var a = s * 2 * PI, rr = 1.9 + .35 * t; return [c[0] + Math.cos(a) * rr, c[1] - .05, 4.6 + Math.sin(a) * rr]; }, 16, 1, Lbronze, { both: true });
    }

    /* ---- the ground first: promenade paving, the drive, the plaza, the car parks ---- */
    R.paving(ring([[51, 26], [72.4, 26], [72.4, 131], [72, 133], [72, 150.6], [99.6, 150.6], [100.8, 173.4], [20.6, 173.4], [20.6, 150.6], [50, 150.6], [50, 119], [51, 88]]), { size: .9, band: 7, color: '#b9b0a2' });
    var drive = [P(61.7, 24), P(61.7, 150)];
    R.ribbon(drive, 7.3, .1, R.L.road(1, 3.65, 0));
    R.ribbon([P(20, 160), P(102, 160)], 7.3, .1, R.L.road(1, 3.65, 0));
    R.ribbon([P(16, 199.5), P(104, 199.5)], 7.3, .1, R.L.road(1, 3.65, 0));
    var pc = P(61.5, 164.6);
    R.paving(K.circle(pc[0], pc[1], 17.5, 40), { size: 1.2, band: 3, color: '#c4b8a6' });
    R.walls(K.circle(pc[0], pc[1], 6.5, 24), 0, .55, R.L.stoneBlock('#c9bca4'), 0); R.cap(K.circle(pc[0], pc[1], 6.5, 24), [], .55, R.L.paving('#d2c6b2', 1.4, 2));
    for (var j = 0; j < 14; j++) { var aa = j / 14 * 2 * PI + .11; if (Math.sin(aa) < -.75) continue;
      var lx = pc[0] + Math.cos(aa) * 16.8, ly = pc[1] + Math.sin(aa) * 16.8;
      R.member([lx, ly, 0], [lx, ly, 4.2], .22, .22, Lbronze); R.box(lx, ly, 4.2, .55, .55, .7, 0, R.L.light('#ff5a32', 1.6), R.L.light('#ff5a32', 1.6)); }
    R.glow(pc[0], pc[1], .2, 20, 20, 0, '#ffb070', .22);
    R.parkingLot(ring([[-19, 121], [17, 121], [17, 203], [-19, 203]]), { lamp: 30 });
    R.parkingLot(ring([[103, 135], [158, 135], [158, 196], [103, 196]]), { lamp: 30 });

    /* ---- the buildings (plan: A1-A5, B1-B5, C1-C4, D1-D6 with the restroom, E1-E10, F1-F10) ---- */
    wing([[34.5, 27], [51, 27], [51, 79], [34.5, 79]]);                      // A
    wing([[72.4, 27], [85.5, 27], [85.5, 79], [72.4, 79]]);                  // B
    wing([[37.3, 88.3], [50, 88.3], [50, 116.4], [37.3, 116.4]]);            // C
    wing([[21, 119], [50, 119], [50, 150.6], [20.6, 150.6]]);                // D
    wing([[72.4, 88.3], [85.5, 88.3], [85.5, 133], [99.6, 133], [99.6, 150.6], [72, 150.6]]);   // E
    wing([[20.6, 173.4], [43.4, 173.4], [43.4, 191.8], [20.6, 191.8]]);      // F1 to F3
    wing([[78.5, 173.4], [100.8, 173.4], [100.8, 191.8], [78.5, 191.8]]);    // F8 to F10
    endBlock(34.5, 27, 39.8, 33);                                             // the Spring Mountain Road ends of A and B, outer corners
    endBlock(80.2, 27, 85.5, 33);

    /* ---- building D's east face (rendering D): a white tower bay with a small pagoda roof and the round JADE PROMENADE sign ---- */
    (function () { var t = P(48, 140); R.box(t[0], t[1], 0, 4, 9, 13.2, 0, Lwhite, Lroof);
      R.asRoof(function () { R.hip(t[0], t[1], 7, 12.5, PI / 2, 13.2, 1.6, Leave); });
      var s = P(50.4, 128); R.surface(function (u, v) { var a = u * 2 * PI, rr = 2.6 * v; return [s[0] + .02, s[1] + Math.cos(a) * rr, 5.4 + Math.sin(a) * rr]; }, 18, 1, R.L.mat('#ece6da', .01), { both: true });
      R.sign(s[0] + .1, s[1], 4.3, 4.2, 2.2, PI / 2, { name: 'JADE PROMENADE', style: 'painted', albedo: '#2c3a30' });
    })();

    /* ---- F's middle (F4 to F7): the pavilion with the swept roof of bronze fins and the round JADE sign, facing the plaza ---- */
    (function () {
      var x0 = 43.4, x1 = 78.5, yS = 178.6, yN = 197, cx = (x0 + x1) / 2, hw = (x1 - x0) / 2, pr = ring([[x0, yS], [x1, yS], [x1, yN], [x0, yN]]);
      R.walls(pr, 0, G1, Fshop, 0); R.walls(pr, G1, 9.4, R.L.mat('#8a6a4c', .01), 0);
      var top = function (x) { var e = Math.abs(x - cx) / hw; return 9.4 + 6.6 * Math.pow(Math.max(0, 1 - e), 2.2); };   // the concave sweep up to the ridge
      R.prism(pr, 9.4, function (x) { return top(x + OX); }, R.L.timber('#8a6a4c'), { parapet: 0, step: 2 });
      // the fins on the south face, and the eave line over them
      for (var x = x0 + .6; x < x1; x += .9) { var h = top(x), q = P(x, yS - .35); R.member([q[0], q[1], G1 + .2], [q[0], q[1], h - .15], .16, .5, Lbronze); }
      R.asRoof(function () { R.surface(function (s, t) { var x = x0 - 1.5 + (x1 - x0 + 3) * s, q = P(x, yS - 1.6 + (yN - yS + 3.2) * t); return [q[0], q[1], top(Math.max(x0, Math.min(x1, x))) + .25 + (s < .05 || s > .95 ? .5 : 0)]; }, 24, 2, Leave, { both: true }); });
      var sc = P(cx, yS - .8);
      R.surface(function (u, v) { var a = u * 2 * PI, rr = 3.1 * v; return [sc[0] + Math.cos(a) * rr, sc[1], 10.6 + Math.sin(a) * rr]; }, 20, 1, R.L.mat('#6a9080', .01), { both: true });
      R.surface(function (u, v) { var a = u * 2 * PI, rr = 2.6 * v; return [sc[0] + Math.cos(a) * rr, sc[1] - .1, 10.6 + Math.sin(a) * rr]; }, 20, 1, R.L.light('#fff0d6', 1.15), { both: true });
      R.sign(sc[0], sc[1] - .2, 9.9, 4.2, 1.5, 0, { name: 'JADE', style: 'painted', albedo: '#3a2e24' });
      R.glow(sc[0], sc[1] - 6, .2, 16, 8, 0, '#ffc890', .2);
    })();

    /* ---- the Spring Mountain Road gateway: two lit tapering columns, the curved roof with lanterns, the footbridge ---- */
    (function () {
      var gx0 = 51, gx1 = 72.4, gy = 30.5, cx = (gx0 + gx1) / 2, Lcol = R.L.stoneBlock('#e6dac2');
      [gx0 + 1.6, gx1 - 1.6].forEach(function (x) { var q = P(x, gy); R.lathe(q[0], q[1], [[.8, 0], [1.25, 12.4]], 14, Lcol);
        R.glow(q[0], q[1], .2, 4, 4, 0, '#ffd8a0', .4); });
      // the roof: a thick curved plate, low over the middle and swept up at the tips, spanning past both wings' inner edges
      R.asRoof(function () { R.surface(function (s, t) { var x = gx0 - 9 + (gx1 - gx0 + 18) * s, e = (x - cx) / ((gx1 - gx0 + 18) / 2), q = P(x, gy - 4.5 + 9 * t);
        return [q[0], q[1], 13.4 + 3.4 * Math.pow(Math.abs(e), 2.2)]; }, 26, 3, Leave, { both: true }); });
      R.surface(function (s, t) { var x = gx0 - 9 + (gx1 - gx0 + 18) * s, e = (x - cx) / ((gx1 - gx0 + 18) / 2), q = P(x, gy - 4.5 + 9 * t);
        return [q[0], q[1], 12.3 + 3.4 * Math.pow(Math.abs(e), 2.2)]; }, 26, 3, R.L.timber('#9a7650'), { both: true });
      [-4.5, 4.5].forEach(function (dy) { R.surface(function (s, t) { var x = gx0 - 9 + (gx1 - gx0 + 18) * s, e = (x - cx) / ((gx1 - gx0 + 18) / 2), q = P(x, gy + dy);
        return [q[0], q[1], 12.3 + 1.1 * t + 3.4 * Math.pow(Math.abs(e), 2.2)]; }, 26, 1, Leave, { both: true }); });
      for (var i = 0; i < 13; i++) { var x = gx0 + 2.5 + (gx1 - gx0 - 5) * i / 12, y = gy - 2.5 + (i % 3) * 2.5, q = P(x, y), hh = 11.2 - (i % 2) * .8;
        R.member([q[0], q[1], hh + .7], [q[0], q[1], 12.3], .04, .04, Lbronze);
        R.lathe(q[0], q[1], [[.05, hh - .55], [.32, hh - .35], [.36, hh], [.32, hh + .35], [.05, hh + .55]], 7, R.L.light('#ff4a28', 1.5)); }
      // the footbridge at the upper floor, glass rails
      var b0 = P(gx0, gy + 1.2), b1 = P(gx1, gy + 1.2);
      R.box((b0[0] + b1[0]) / 2, b0[1], G1 + .1, gx1 - gx0, 3.2, .7, 0, R.L.mat('#d6d0c4', .01), R.L.paving('#bdb4a6'));
      [-1.55, 1.55].forEach(function (d) { R.box((b0[0] + b1[0]) / 2, b0[1] + d, G1 + .8, gx1 - gx0, .08, 1.1, 0, R.L.glassRoof('#cfe0e6', .06), null, true); });
      R.glow(P(cx, gy)[0], P(cx, gy)[1], .2, 12, 9, 0, '#ff9a60', .25);
    })();

    /* ---- trees: the promenade's double row, the plaza's edge, the car parks' islands, the street edges ---- */
    R.treeRow([P(56.5, 40), P(56.5, 146)], 10, 'tree', { h: 7 });
    R.treeRow([P(66.8, 40), P(66.8, 146)], 10, 'tree', { h: 7 });
    R.treeRow([P(-22, 206), P(160, 212)], 9, 'tree', { h: 6.5 });
    R.treeRow([P(-23, 120), P(-23, 204)], 9, 'tree', { h: 6.5 });
    R.treeRow([P(-1, 125), P(-1, 200)], 13, 'tree', { h: 6 });
    R.treeRow([P(130, 138), P(130, 194)], 13, 'tree', { h: 6 });
    R.treeRow([P(161, 136), P(161, 206)], 9, 'tree', { h: 6.5 });
    R.trees([P(30, 26), P(90, 26), P(44, 158), P(79, 158)], 'tree', { h: 6 });

    /* ---- the site: both parcels as the plan draws them ---- */
    R.site(ring([[34, 25], [89, 26.5], [88, 131], [162, 133], [162, 214], [-24, 208], [-26, 115], [34, 117]]));
    return R.finish();
  }
});
