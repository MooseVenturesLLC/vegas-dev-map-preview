/* Southern Nevada Supplemental Airport (id 1997), Tourism, Planned. Pictures: _photos/1997/hero.jpg (the planning map),
   _photos/1997/gallery-1.jpg (an aerial of the empty site).
   GRADE A for the layout: drawn from the "Sponsor's Proposed Project" site plan on the FAA and Bureau of Land Management
   public scoping boards, August 2025 (saved as _photos/1997/research/snsa-scoping-boards-2025-08-proposed-project.png;
   https://www.snvairporteis.com/wp-content/uploads/sites/47/2025/08/SNSA-EIS-RMPA-Boards-FINAL.pdf, board 14, read
   2026-12-22). The plan shows: runway 1L/19R on the west (the longer one) and 1R/19L on the east, both parallel to the
   site; a central terminal at the north end of the airfield with its parking and a curbside road loop on its landside
   (north); from the terminal's airside face a long cross concourse, then a stem south to a Y-shaped concourse, and south of
   that a midfield satellite concourse (a long bar with a round middle), all on a big apron between the two runways' parallel
   taxiways; south of the apron a cross taxiway, a small building at its middle, and a row of support or cargo buildings with
   aprons along a service road west of the centre line; detention basins at the south end. Board 12 lists the parts: "Two
   parallel runways & supporting taxiway system", "Airport Traffic Control Tower", "Central terminal with Federal Inspection
   Service (FIS) facility", "Public, employee, and rental car parking", "Support facilities".
   Runway lengths: "12,000 feet long by 150 feet wide and 15,000 feet long by 150 feet wide" (Federal Register, 19 May 2025,
   https://www.govinfo.gov/content/pkg/FR-2025-05-19/html/2025-08124.htm). Measured on the plan with its own scale they come
   out at 4,577 m (west) and 3,637 m (east), so the west runway is the 15,000 ft one.
   Placement: the plan was fitted to the map's own freeway (I-15) and railway lines read from the map tiles (OpenFreeMap,
   2026-12-22): eight points, 14 m root mean square. The airfield axis runs 10.8 degrees east of north. The record's point
   lies 2.6 km north of the terminal, in the plan's landside area, so the model stands 2.6 km south of it (offset). */
VDMModels.define('1997', {
  name: 'Southern Nevada Supplemental Airport',
  archetype: 'transport (airport)',
  status: 'Planned',
  clear: 200,
  rot: 79.2,
  offset: [-320, -2580],
  note: 'Grade A for the layout, built from the sponsor\'s proposed-project site plan on the FAA and BLM scoping boards ' +
    '(August 2025): the 15,000 ft runway 1L/19R on the west and the 12,000 ft runway 1R/19L on the east (lengths from the ' +
    'Federal Register, 19 May 2025), both 150 ft wide, 1.4 km apart, with parallel taxiways; the central terminal at the ' +
    'north end of the airfield with its parking and curbside loop to the north; a long cross concourse on its airside face, ' +
    'a stem to a Y-shaped concourse and a midfield satellite concourse with a round middle, on a big apron; a cross taxiway, ' +
    'the control tower and a row of support buildings with aprons to the south. Fitted to the map\'s I-15 and railway lines ' +
    '(14 m error); the axis runs 10.8 degrees east of north; the terminal stands 2.6 km south of the record\'s point. ' +
    'Assumed (no building design is published): heights (terminal 26 m under a curved roof, concourses 17 m, tower 68 m, ' +
    'support sheds 13 m), the glass and white metal look, the gate positions and the aircraft; the tower is placed on the ' +
    'small building the plan draws at the middle of the cross taxiway. The landside parking is drawn as a surface lot, as ' +
    'the plan colours it as pavement, not as a building.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: { glass: '#33445a', coat: .35, light: '#ffe8cc', podium: '#c8cacc', stone: '#d8d6d0' } });
    var PI = Math.PI;
    // local frame: x along the runways (toward 10.8 degrees east of north), y across them (+y toward I-15, the west side)
    var Lw = R.L.light('#f4f6ff', 3.0), Lg = R.L.light('#38ff70', 3.0), Lr = R.L.light('#ff3020', 3.0), Lb = R.L.light('#3a5cff', 3.4), Lyel = R.L.paint('#d8a92a', .02);
    var Lwh = R.L.paint('#e8e8ea', .04), Lconc = R.L.mat('#86827a'), Lasph = R.L.mat('#56544f'), Lapron = R.L.mat('#7d7972'), Lshoulder = R.L.mat('#7e7a72');
    var Lroof = R.L.shell('#dcdee0', .2, 3), Lsoff = R.L.mat('#cfc6b6'), Lfas = R.L.mat('#eceae4');
    var glass = function (H, lit) { return R.facade('glass', { H: H, lit: lit == null ? .8 : lit, albedo: '#33445a', coat: .35, light: '#ffe2bc' }); };

    /* ---- a runway with its markings and lights, its parallel taxiway (on the apron side) and connectors ---- */
    function runway(y, x0, x1, ty, num0, num1) {
      R.pad([[x0 - 300, y - 75], [x1 + 300, y - 75], [x1 + 300, y + 75], [x0 - 300, y + 75]], { color: '#9a8c74', feather: 40 });   // graded runway strip
      R.ribbon([[x0 - 60, y], [x0, y]], 46, .07, Lshoulder); R.ribbon([[x1, y], [x1 + 60, y]], 46, .07, Lshoulder);                 // blast pads
      R.ribbon([[x0, y], [x1, y]], 46, .08, Lconc);
      [-1, 1].forEach(function (sd) { R.ribbon([[x0, y + sd * 22], [x1, y + sd * 22]], .9, .11, Lwh); });
      R.along([[x0 + 400, y], [x1 - 400, y]], 60).forEach(function (p) { R.box(p.x, p.y, .1, 36, .9, .02, 0, Lwh, Lwh); });
      [[x0, 1], [x1, -1]].forEach(function (e) { var xe = e[0], d = e[1];
        for (var k = -7; k <= 7; k++) if (k) R.box(xe + d * 26, y + k * 2.6, .1, 30, 1.6, .02, 0, Lwh, Lwh);                          // threshold bars
        [-1, 1].forEach(function (sd) { R.box(xe + d * 320, y + sd * 9, .1, 45, 9, .02, 0, Lwh, Lwh); });                             // aiming points
        for (k = -7; k <= 7; k++) { R.box(xe - d * 2, y + k * 3.2, .1, .6, .6, .4, 0, Lg, Lg); R.box(xe + (x1 - x0) * 0 - d * 4, y + k * 3.2, .1, .6, .6, .4, 0, Lr, Lr); }
        for (var a = 1; a <= 14; a++) { var ax = xe - d * a * 30; R.member([ax, y - 12, 1.6], [ax, y + 12, 1.6], .3, .3, R.L.mat('paintedSteel')); R.box(ax, y, 1.6, .8, 20, .3, 0, Lw, Lw); R.glow(ax, y, .15, 8, 14, 0, '#f4f6ff', .08); } });
      R.signFlat(x0 + 110, y, .1, 30, 18, -PI / 2, { name: num0, style: 'painted', albedo: '#e8e8ea' });
      R.signFlat(x1 - 110, y, .1, 30, 18, PI / 2, { name: num1, style: 'painted', albedo: '#e8e8ea' });
      [-1, 1].forEach(function (sd) { R.along([[x0, y + sd * 25], [x1, y + sd * 25]], 60, { start: 0 }).forEach(function (p) { R.box(p.x, p.y, .1, .8, .8, .5, 0, Lw, Lw); R.glow(p.x, p.y, .15, 4, 4, 0, '#f4f6ff', .25); }); });
      // the parallel taxiway with blue edge lights, a yellow centre line, and connectors every 600 m
      R.ribbon([[x0 - 40, ty], [x1 + 40, ty]], 23, .08, Lasph); R.ribbon([[x0 - 40, ty], [x1 + 40, ty]], .3, .12, Lyel);
      [-1, 1].forEach(function (sd) { R.along([[x0, ty + sd * 12.5], [x1, ty + sd * 12.5]], 60, { start: 0 }).forEach(function (p) { R.box(p.x, p.y, .1, .6, .6, .45, 0, Lb, Lb); R.glow(p.x, p.y, .15, 3, 3, 0, '#4a6cff', .25); }); });
      var n = Math.round((x1 - x0) / 600); for (var c = 0; c <= n; c++) { var cx = x0 + 20 + (x1 - x0 - 40) * c / n;
        R.ribbon([[cx, ty], [cx, y]], 23, .085, Lasph); R.ribbon([[cx, ty], [cx, y]], .3, .125, Lyel); }
    }
    runway(651, -4993, -417, 480, '1L', '19R');       // west: 15,000 ft
    runway(-755, -3142, 495, -605, '1R', '19L');      // east: 12,000 ft

    /* ---- the midfield apron and its taxilanes, the cross taxiway to the south ---- */
    R.cap([[-1530, -590], [-215, -590], [-215, 460], [-1530, 460]], [], .05, Lapron);
    for (var jx = -1500; jx < -215; jx += 30) R.ribbon([[jx, -589], [jx, 459]], .2, .07, R.L.mat('#66625c'));   // slab joints every 30 m
    for (var jy = -560; jy < 460; jy += 30) R.ribbon([[-1529, jy], [-216, jy]], .2, .07, R.L.mat('#66625c'));
    [[-1500, -1450], [-950, -1000], [-420, -470]].forEach(function (b) { R.ribbon([[b[0], -590], [b[0], 460]], 23, .09, Lasph); R.ribbon([[b[0], -590], [b[0], 460]], .3, .13, Lyel); });
    R.ribbon([[-2420, 480], [-2420, -605]], 30, .085, Lasph); R.ribbon([[-2420, 480], [-2420, -605]], .3, .125, Lyel);
    R.ribbon([[-1530, 300], [-2420, 300]], 23, .085, Lasph); R.ribbon([[-1530, -420], [-2420, -420]], 23, .085, Lasph);
    // apron mast lights
    for (var mx = -1450; mx <= -300; mx += 190) [-560, 430].forEach(function (my) { R.member([mx, my, 0], [mx, my, 28], .7, .7, R.L.mat('paintedSteel')); R.box(mx, my, 28, 1.4, 3, .5, 0, Lw, Lw); R.glow(mx, my + (my > 0 ? -34 : 34), .15, 40, 34, 0, '#fff4e6', .1); });

    /* ---- buildings: a concourse bar from A to B, width w, height h; glass over a solid apron level, white roof, lit eave ---- */
    function bar(A, B, w, h, lit) {
      var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ex = dx / L, ey = dy / L, nx = -ey, ny = ex;
      var P = function (u, v) { return [A[0] + ex * u + nx * v, A[1] + ey * u + ny * v]; };
      var ring = K.orient([P(0, -w / 2), P(L, -w / 2), P(L, w / 2), P(0, w / 2)], true);
      R.walls(ring, 0, 5, R.facade('plain', { H: 5, albedo: '#c4c0b8', color: '#ffe8cc' }), 0);
      R.walls(K.offset(ring, .6), 5, h - .8, glass(h - 5.8, lit), 5);
      var rr = K.orient([P(-3, -w / 2 - 4), P(L + 3, -w / 2 - 4), P(L + 3, w / 2 + 4), P(-3, w / 2 + 4)], true);
      R.asRoof(function () { R.cap(rr, [], h + .6, Lroof); });
      R.cap(rr, [], h - .8, Lsoff, true);
      R.walls(rr, h - .8, h + .6, R.facade('plain', { H: 1.4, albedo: '#eceae4', color: '#fff' }), h - .8);
      R.glowLine(rr, .5, h - .9, '#ffe2bc', .45, true);
      // a glazed clerestory along the spine and roof plant at intervals
      var s0 = P(8, 0), s1 = P(L - 8, 0); R.member([s0[0], s0[1], h + 1.3], [s1[0], s1[1], h + 1.3], 7, 1.4, R.L.glassRoof('#ffe6c4', .35));
      for (var q = 30; q < L - 20; q += 70) { var pp = P(q, w / 2 - 7); R.box(pp[0], pp[1], h + .6, 9, 5, 2.2, Math.atan2(ey, ex), R.L.mat('#b4b6b8'), R.L.plant(1)); }
      return { P: P, L: L, ex: ex, ey: ey, nx: nx, ny: ny, w: w };
    }
    /* aircraft, nose at (x, y), pointing toward heading hd; sc 1 = narrow-body (38 m), 1.6 = wide-body */
    var Lwhite = R.L.mat('#eeeeec'), Lgrey = R.L.mat('#9a9ea4'), tails = ['#2a4a7c', '#c23a2a', '#1e2a44', '#e8b020', '#3a7ab8', '#2c6a4a'].map(function (c) { return R.L.paint(c, .02); });
    function plane(x, y, hd, sc, tl) {
      var c = Math.cos(hd), s = Math.sin(hd), Q = function (u, v, z) { return [x - c * u * sc - s * v * sc, y - s * u * sc + c * v * sc, z * sc]; };
      R.surface(function (a, t) { var u = a * 38, r = 1.95 * Math.min(1, Math.sqrt(Math.min(u, 38 - u) / 4)) * (u > 30 ? Math.max(.25, 1 - (u - 30) / 10) : 1), an = t * 2 * PI;
        return Q(u, Math.cos(an) * r, 3.4 + Math.sin(an) * r + (u > 30 ? (u - 30) * .18 : 0)); }, 10, 6, Lwhite, { from: Q(19, 0, 3.4) });
      [-1, 1].forEach(function (sd) {
        R.facePoly([Q(14, sd * 1.8), Q(21, sd * 1.8), Q(26, sd * 17.5), Q(23.5, sd * 17.5)].map(function (p) { return [[p[0], p[1]], 2.6 * sc]; }), Lwhite, { toward: [0, 0, 1] });
        R.facePoly([Q(33, sd * .5), Q(37, sd * .5), Q(38.5, sd * 6.5), Q(36.6, sd * 6.5)].map(function (p) { return [[p[0], p[1]], 5.2 * sc]; }), Lwhite, { toward: [0, 0, 1] });
        var e = Q(17.5, sd * 5.8); R.member([e[0] - c * 1.6 * sc, e[1] - s * 1.6 * sc, 2.1 * sc], [e[0] + c * 2.2 * sc, e[1] + s * 2.2 * sc, 2.1 * sc], 1.9 * sc, 1.9 * sc, Lgrey, true);
      });
      var f0 = Q(32, 0), f1 = Q(38, 0), f2 = Q(38.6, 0);
      [[-s, c], [s, -c]].forEach(function (tw) { R.facePoly([[[f0[0], f0[1]], 5.4 * sc], [[f1[0], f1[1]], 5.4 * sc], [[f2[0], f2[1]], 12.2 * sc]], tl, { toward: [tw[0], tw[1], 0] }); });
    }
    var gk = 0, Lbr = R.L.mat('#c9cbc8');
    /* a gate on a wall point, outward normal (nx, ny), along-wall direction (ex, ey) */
    function gate(wall, nx, ny, ex, ey, wide) {
      var sc = wide ? 1.55 : 1, nose = [wall[0] + nx * 6, wall[1] + ny * 6];
      plane(nose[0], nose[1], Math.atan2(-ny, -nx), sc, tails[gk++ % tails.length]);
      var rot = [wall[0] - ex * 13 * sc + nx, wall[1] - ey * 13 * sc + ny], door = [wall[0] - ex * 2.4 * sc + nx * 6 + nx * 6 * sc, wall[1] - ey * 2.4 * sc + ny * 6 + ny * 6 * sc];
      R.member([rot[0], rot[1], 5.3], [door[0], door[1], 4.4 * sc], 3, 3.1, Lbr, true);
      R.lathe(rot[0], rot[1], [[2.3, 0], [2.3, 7.5]], 8, Lbr);
      R.ribbon([[wall[0] + nx * 3, wall[1] + ny * 3], [wall[0] + nx * 70 * sc, wall[1] + ny * 70 * sc]], .25, .12, Lyel);
    }
    function gates(S, us, sides, wide) { us.forEach(function (u, i) { sides.forEach(function (sd) { var w = S.P(u, sd * (S.w / 2 + .4)); gate(w, S.nx * sd, S.ny * sd, S.ex * sd, S.ey * sd, wide && (i % 2 === 0)); }); }); }

    /* the central terminal: a glass hall under a curved metal roof, its landside front (north) with the curbside canopy */
    var T0 = -74, T1 = 50, TY0 = -187, TY1 = 155, TH = 22;
    var tr = K.rect((T0 + T1) / 2, (TY0 + TY1) / 2, T1 - T0, TY1 - TY0, 0);
    R.walls(tr, 0, 6, R.facade('plain', { H: 6, albedo: '#c8c4bc', color: '#ffe8cc' }), 0);
    R.walls(K.offset(tr, .6), 6, TH, glass(TH - 6, .85), 6);
    var troof = function (s, t) { return TH + 1 + 7 * Math.sin(PI * s); };   // s across the depth (x), t along the width (y)
    R.surface(function (s, t) { var x = T0 - 10 + (T1 - T0 + 26) * s, y = TY0 - 10 + (TY1 - TY0 + 20) * t; return [x, y, troof(s, t)]; }, 10, 8, Lroof, { from: [(T0 + T1) / 2, 0, 0], roof: true });
    [TY0 - 10, TY1 + 10].forEach(function (yy) { R.surface(function (s, t) { var x = T0 - 10 + (T1 - T0 + 26) * s; return [x, yy, TH - .3 + (troof(s, 0) - TH + .3) * t]; }, 10, 1, Lfas, { from: [(T0 + T1) / 2, 0, TH] }); });
    R.cap(K.rect((T0 + T1) / 2 + 3, (TY0 + TY1) / 2, T1 - T0 + 26, TY1 - TY0 + 20, 0), [], TH - .3, Lsoff, true);
    R.glowLine(K.rect((T0 + T1) / 2 + 3, (TY0 + TY1) / 2, T1 - T0 + 26, TY1 - TY0 + 20, 0), .6, TH - .4, '#ffe2bc', .4, true);
    R.canopy(K.rect(T1 + 12, (TY0 + TY1) / 2, 12, 300, 0), 7, 8, { color: '#eef2ff', soffit: 1.1, pool: .25 });
    // the connector block and the long cross concourse on the airside face
    var conn = K.rect(-130, -53, 111, 229, 0);
    R.walls(conn, 0, 6, R.facade('plain', { H: 6, albedo: '#c8c4bc', color: '#ffe8cc' }), 0); R.walls(K.offset(conn, .6), 6, 19, glass(13), 6);
    R.asRoof(function () { R.cap(K.offset(conn, -3), [], 20, Lroof); }); R.walls(K.offset(conn, -3), 18.6, 20, R.L.mat('#eceae4'), 18.6);
    var cross = bar([-250, 250], [-250, -356], 47, 17);
    var stem = bar([-273, -48], [-586, -46], 43, 17);
    var armW = bar([-586, -46], [-763, 130], 43, 17), armE = bar([-586, -46], [-768, -245], 43, 17);
    var sat = bar([-1166, 188], [-1166, -306], 47, 17);
    R.lathe(-1166, -56, [[38, 0], [38, 6], [37.4, 6], [37.4, 19], [38, 19], [38, 20.4], [30, 22], [0, 23]], 24, R.L.mat('#eceae4'));
    R.lathe(-1166, -56, [[37.6, 6.2], [37.6, 18.6]], 24, glass(12.4, .85));
    // gates: the cross concourse's south (airside) face; both sides of the stem's far half, the arms and the satellite
    gates(cross, [50, 120, 190, 400, 470, 540], [1], false);
    gates(armW, [60, 120, 180], [-1, 1], false); gates(armE, [60, 120, 180, 240], [-1, 1], false);
    gates(sat, [40, 100, 160, 330, 390, 450], [-1, 1], true);

    /* ---- the control tower (assumed on the small building the plan draws at the middle of the cross taxiway) ---- */
    var cx = -2539, cy = -153;
    R.box(cx, cy, 0, 30, 22, 8, 0, R.facade('stone', { H: 8, lit: .5, albedo: '#d6d2ca' }), R.L.roof(.3));
    R.lathe(cx, cy, [[5.5, 0], [4.2, 8], [3.6, 58]], 14, R.L.mat('#dcdad4'));
    R.lathe(cx, cy, [[4.4, 58], [7.6, 60], [7.6, 60.3]], 14, R.L.mat('#cfccc4'));
    R.lathe(cx, cy, [[6.8, 60.3], [7.8, 65.5]], 14, R.facade('glass', { H: 5, lit: .4, albedo: '#2a3440', coat: .5, light: '#bfe0ff' }));
    R.lathe(cx, cy, [[8.2, 65.5], [8.2, 66.6], [1, 67.6]], 14, R.L.mat('#5a5c60'));
    R.member([cx, cy, 67.6], [cx, cy, 73], .25, .25, R.L.mat('paintedSteel')); R.box(cx, cy, 73, .5, .5, .5, 0, R.L.red(3.4, 1.4));

    /* ---- the support / cargo buildings along the service road, each with its apron to the west runway's taxiway ---- */
    R.ribbon([[-2450, 40], [-3000, 40], [-4000, 10], [-5250, 0]], 12, .08, Lasph);
    [[-2570, 138, 30, 24], [-2790, 180, 49, 49], [-2973, 150, 49, 49], [-3214, 143, 63, 49], [-3554, 59, 49, 68], [-4283, 43, 49, 49], [-4624, 13, 49, 49], [-4889, -285, 24, 24], [-5103, -251, 24, 20], [-5222, -274, 24, 20]].forEach(function (b, i) {
      var sh = K.rect(b[0], b[1], b[2], b[3], 0);
      R.shed(sh, b[2] > 30 ? 13 : 7, { color: i % 2 ? '#cfd2d4' : '#d8d6d0', skylights: 4, plant: .3 });
      R.ribbon([[b[0], b[1] - b[3] / 2], [b[0], 40]], 8, .085, Lasph);
      if (b[2] > 30) { R.cap(K.rect(b[0] + 10, b[1] + b[3] / 2 + 70, 120, 140, 0), [], .07, Lapron); R.floodlight(b[0] - 40, b[1] + b[3] / 2 + 8, { h: 18, aim: PI / 2, k: .15 }); } });

    /* ---- landside: the parking (a surface lot on the plan), the curbside loop, the access road north to the interchange ---- */
    R.parkingLot(K.rect(237, -18, 340, 300, 0), { lamp: 46, trees: 0 });
    R.road([[T1 + 26, TY0 - 30], [T1 + 26, TY1 + 30]], 18, { lanes: 3, lamps: 30, light: '#fff0dc' });
    R.road([[T1 + 26, TY1 + 30], [120, 200], [420, 190], [900, 160], [1500, 150], [2600, 150]], 16, { lanes: 2, lamps: 40, light: '#ffd2a0' });
    R.road([[T1 + 26, TY0 - 30], [120, -220], [440, -210], [440, 190]], 14, { lanes: 2, lamps: 40, light: '#ffd2a0' });
    R.trees([[T1 + 40, -120], [T1 + 40, -60], [T1 + 40, 0], [T1 + 40, 60], [T1 + 40, 120]], 'palm', { h: 11 });

    // the whole airport site as the plan outlines it, from its north tip near Jean down to the new interchange in the south,
    // between the freeway (west) and the railway (east); traced from the plan, approximate to about 100 m
    R.site(K.orient([[5000, 380], [5150, -1300], [2400, -1380], [-2600, -1250], [-5000, -1150], [-5950, -1150], [-5950, 980], [-3000, 1020], [-600, 1000], [2000, 760], [3900, 520]], true), { feather: 50, pad: false, dash: [40, 30], width: 3 });
    return R.finish();
  }
});
