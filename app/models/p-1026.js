/* Boyd Gaming Las Vegas Headquarters (id 1026), Non-Tourism, Planned. GRADE A (the current design's own site plan and
   north-east elevation, by EV&A Architects, as published with the county's credit).
   Pictures (in _photos/1026/): hero.png (the record's picture, the company logo); boyd-site-plan-2026.png (the site plan) and
   boyd-ne-elevation-2026.png ("BUILDING ELEVATION (PARTIAL) - NORTH EAST"), both credited "EV&A Architects/Clark County" in
   NVBEX, "Boyd Gaming Corp. Revives Plans for 200KSF+ Office Headquarters in Spring Valley", 2026-12-11,
   https://nevbex.com/2026/12/11/boyd-gaming-headquarters-project-horizon/ (read 2026-12-22).
   That article: a 213.1 thousand square foot headquarters, "four stories, maximum height of 75 feet"; a parking garage of
   "three stories, 45 feet tall" with 630 spaces, built for a future expansion; the two joined by "a subterranean walkway and
   a ground-level open plaza"; the staff report's design "consists of interconnected metal panels which run down the faces
   of the buildings", with glass walls, painted metal panels, recessed coloured curtain wall in blue or gray and painted
   metal louvers; 740 spaces in all (630 in the garage, 75 visitor spaces in a south-west lot, 35 loading and vendor spaces
   in a north-west lot); four driveways (two from Teco Avenue, one each from Sunset Road and Buffalo Drive); 10.78 acres at
   Buffalo Drive and Teco Avenue; to the Zoning Commission on 16 December 2026. The 2019 plan (two 10-storey towers up to
   180 ft and a 64 ft garage) is replaced by this one. */
VDMModels.define('1026', {
  name: 'Boyd Gaming Las Vegas Headquarters',
  archetype: 'office headquarters',
  status: 'Planned',
  clear: 70,
  rot: 0,
  offset: [0, 0],
  note: 'GRADE A: drawn from the architect\'s site plan and north-east elevation of the current (December 2026) design. ' +
    'The block between Buffalo Drive (west), Teco Avenue (north) and Sunset Road (south), as the site plan draws it; the ' +
    'map data puts Teco 100 m north and Sunset 100 m south of the record\'s point and Buffalo 164 m west, so the plan was ' +
    'scaled to that block (0.335 m a pixel): the traced office footprint then comes to 4,956 square metres, times four ' +
    'floors 213,400 square feet, against the published 213.1 thousand, which confirms the scale. The office is one bent bar: ' +
    'a block on Buffalo Drive, a long arm running diagonally south-east, and a wing down to Sunset Road. Its north-east face ' +
    'follows the elevation: four levels to a 75 ft parapet (floors at 17 ft, the top one 24 ft to the parapet), pale metal ' +
    'panels running down the face between narrow vertical glass strips with grey spandrels, a continuous blue glass top ' +
    'floor under a dark roof edge, and in the middle a recessed blue curtain wall held in a dark slanted frame (two ' +
    'horizontal bars and leaning legs, pale wedges either side); the ends turn at an angle in lighter panels. The other ' +
    'faces are not published: they are drawn in the same panels, strips and top floor (assumed). The garage (site plan: ' +
    'about 104 x 54 m along Teco Avenue) is three storeys and 45 ft, in matching panels (assumed); the plaza between with ' +
    'its round feature, the garden toward Sunset Road, the visitor lot at Buffalo and Sunset and the loading lot at Buffalo ' +
    'and Teco are placed as the site plan shows. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef4ff', material: { glass: '#3e5f86', coat: .45, light: '#e6eeff', stone: '#d4cdc0', podium: '#c8c8c8' } });
    var PI = Math.PI, i, j;
    var F1 = 5.2, F2 = 10.4, F3 = 15.5, ROOF = 21.4, PAR = 22.9;
    var PANEL = '#d2cbbd', PANEL2 = '#e4e1da', DARK = '#33363c';
    var Lpan = R.L.concrete(.03, PANEL), Lpan2 = R.L.concrete(.03, PANEL2), Ldk = R.L.concrete(.03, DARK), Lsp = R.L.concrete(.03, '#7c828a');
    var Gstrip = R.facade('glass', { H: F3, lit: .55, albedo: '#4a6280', coat: .4, light: '#eef3ff' });
    var Gtop = R.facade('glass', { H: PAR, lit: .22, albedo: '#335f92', coat: .6, light: '#eef3ff' });
    var Gcw = R.facade('glass', { H: F3, lit: .6, albedo: '#3a6496', coat: .6, light: '#eef3ff' });

    /* ---- the office footprint, traced from the site plan (counter-clockwise) ---- */
    var P = [[-133.3, 41.4], [-133.3, 4.6], [-103.1, 4.6], [-66.3, -30.6], [-66.3, -60.8], [-34.4, -60.8], [-34.4, -11.5], [-88.0, 41.4]];
    var n = P.length;
    // the body: panel walls to the top floor, the glass top floor, the dark roof edge
    R.walls(P, 0, F3, Lpan, 0);
    R.walls(K.offset(P, .05), F3, ROOF, Gtop, F3);
    R.walls(K.offset(P, -.6), ROOF, PAR, Ldk, ROOF);
    R.band(K.offset(P, -.6), K.offset(P, .4), PAR, PAR, Ldk);
    R.cap(K.offset(P, .4), [], PAR - .4, R.L.roof(.4, 0));
    R.cap(K.offset(P, -.6), [], ROOF, R.L.concrete(.03, '#2c2e33'), true);   // soffit of the roof edge
    R.plant(K.rect(-118, 24, 20, 20, 0), [], PAR - .4, { density: .5, skylights: 0 });
    R.plant(K.rect(-52, -38, 18, 26, 0), [], PAR - .4, { density: .5, skylights: 0 });
    // spandrel lines at the floors on the top floor glass (as the elevation's thin bands)
    R.walls(K.offset(P, -.08), F3 - .2, F3 + .6, Ldk, F3);

    /* ---- every face: narrow vertical glass strips with grey spandrels between pale panels; the north-east face gets the
       elevation's slanted frame and recessed curtain wall ---- */
    for (i = 0; i < n; i++) {
      var a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = uy, ny = -ux;
      var isNE = Math.abs(a[0] + 34.4) < .1 && Math.abs(a[1] + 11.5) < .1;   // edge from P[6] (-34.4,-11.5) to P[7] (-88,41.4): the published face
      var at = function (t, off) { return [a[0] + dx * t + nx * off, a[1] + dy * t + ny * off]; };
      var pitch = 4.2, ns = Math.floor(L / pitch);
      for (j = 0; j < ns; j++) {
        var t = (j + .5) / ns;
        if (isNE && t > .36 && t < .86) continue;                              // the frame zone (t from the south-east end, the elevation's left)
        var p0 = at(t - .8 / L, .06), p1 = at(t + .8 / L, .06);
        R.walls([p0, p1], .3, F3 - .25, Gstrip, 0, 0, true);
        for (var f = 1; f < 3; f++) { var hh = f * F1; R.member([p0[0], p0[1], hh], [p1[0], p1[1], hh], .9, .12, Lsp); }
      }
      if (isNE) {
        // the published face runs from P[6] (south-east end, the elevation's left) to P[7] (north-west end)
        var Q = function (te, off) { return at(te, off); };
        // recessed blue curtain wall in the frame zone, full height to the top floor, a little set back
        var c0 = Q(.36, -.5), c1 = Q(.86, -.5);
        R.walls([c1, c0], 0, F3, Gcw, 0, 0, true);
        // mullions on the curtain wall
        for (j = 0; j <= 16; j++) { var tm = .36 + .5 * j / 16, m0 = Q(tm, -.35); R.member([m0[0], m0[1], 0], [m0[0], m0[1], F3], .12, .2, Ldk); }
        [F1, F2].forEach(function (hh) { var e0 = Q(.36, -.35), e1 = Q(.86, -.35); R.member([e0[0], e0[1], hh], [e1[0], e1[1], hh], .12, .3, Ldk); });
        // the dark slanted frame: lower bar at level 2, upper bar at level 4, leaning legs, standing proud of the face
        var fr = function (te0, h0, te1, h1) { var A = Q(te0, .7), B = Q(te1, .7); R.member([A[0], A[1], h0], [B[0], B[1], h1], 1.0, 1.1, Ldk); };
        fr(.41, F1, .80, F1); fr(.45, F3, .84, F3); fr(.36, 0, .45, F3); fr(.80, F1, .84, F3);
        // the pale wedges either side of the frame (solid panel triangles, as the elevation's beige wedges)
        var w0 = Q(.33, .1), w1 = Q(.36, .1), w2 = Q(.45, .1);
        R.facePoly([[w0, 0], [w1, 0], [w2, F3], [w0, F3]], Lpan2, { toward: [nx, ny, 0] });
        var v0 = Q(.84, .1), v1 = Q(.88, .1), v2 = Q(.80, .1);
        R.facePoly([[v2, F1], [v1, 0], [v1, F3], [v0, F3]], Lpan2, { toward: [nx, ny, 0] });
        R.facePoly([[v2, 0], [v1, 0], [v2, F1]], Lpan2, { toward: [nx, ny, 0] });
        // the lit lobby behind the lower bar
        var g0 = Q(.42, -.45), g1 = Q(.80, -.45); R.glow((g0[0] + g1[0]) / 2 + nx * 4, (g0[1] + g1[1]) / 2 + ny * 4, .3, 16, 6, Math.atan2(dy, dx), '#ffe6c4', .22);
      }
    }
    // the lighter end panels where the faces turn at an angle (the elevation's "ANGLED" ends): the Buffalo and Sunset ends
    R.walls(K.offset([[-133.3, 41.4], [-133.3, 4.6]], 0).map(function (q) { return [q[0] - .15, q[1]]; }), .3, F3, Lpan2, 0, 0, true);
    R.walls([[-66.15, -60.95], [-34.55, -60.95]], .3, F3, Lpan2, 0, 0, true);
    // no name: the published elevation shows none

    /* ---- the garage along Teco Avenue: three storeys, 45 ft, panels to match, lit top deck ---- */
    var gar = K.rect(7.5, 59.8, 104, 54, 0), gt = 10.4;
    var gfp = R.fp(gar, { h: gt, kind: 'parking' }); R.parking(gfp, {});
    R.walls(K.offset(gar, -.4), 0, 13.7, R.L.mesh ? R.L.mesh('#c9c3b6', .55, .25) : Lpan, 0);
    for (i = 0; i <= 26; i++) { var gx = -44.5 + i * 4; [32.6, 87].forEach(function (gy) { R.box(gx, gy + (gy < 50 ? -.5 : .5), 0, .7, .7, 13.7, 0, Lpan, Lpan); }); }
    R.box(-40, 36, 0, 7, 7, 15.5, 0, R.facade('glass', { H: 15.5, lit: .8, albedo: '#3e5f86' }), R.L.roof(.4, 0));   // stair and lift tower by the plaza

    /* ---- the plaza: paving, the round feature, planting; the garden toward Sunset Road ---- */
    R.paving([[-34, -8], [-34, 30], [-46, 30], [-46, 34], [52, 30], [52, -14], [10, -26], [-20, -26]], { color: '#9e9586', size: 1.2 });
    R.paving(K.circle(-7.6, -2.1, 16.7, 36), { color: '#8f877a', size: .8, band: 1 });
    R.lawn(K.circle(-7.6, -2.1, 6, 24), [], .24, '#4d6638'); R.trees([[-7.6, -2.1]], 'tree', { h: 8 });
    for (i = 0; i < 12; i++) { var aa = i / 12 * 2 * PI; R.box(-7.6 + Math.cos(aa) * 12, -2.1 + Math.sin(aa) * 12, 0, 3, .5, .45, aa + PI / 2, R.L.concrete(.03, '#cfc6b4')); }
    var gd = []; for (i = 0; i < 28; i++) { var ga = i / 28 * 2 * PI; gd.push([0 + Math.cos(ga) * (30 + 3 * Math.sin(3 * ga)), -58 + Math.sin(ga) * (18 + 2 * Math.cos(2 * ga))]); }
    R.grass(gd, [], .08); R.paving([[-34, -36], [-30, -32], [-6, -44], [14, -40], [34, -50], [30, -54], [12, -45], [-6, -49]], { color: '#a39a8a', size: .9 });
    R.trees([[-24, -46], [-10, -60], [6, -50], [20, -66], [24, -44], [-16, -74], [12, -76], [-30, -64]], 'tree', { h: 7, color: '#5e7234' });
    R.trees([[-40, 20], [-20, 26], [0, 26], [20, 26], [40, 26], [48, 0], [30, -16]], 'tree', { h: 7 });

    /* ---- the lots: visitors at Buffalo and Sunset, loading at Buffalo and Teco; the driveways ---- */
    R.parkingLot(K.rect(-110, -38, 62, 72, 0), { lamp: 24, trees: 14, k: .18 });
    R.parkingLot(K.rect(-108, 66, 66, 42, 0), { lamp: 24, trees: 10, k: .18 });
    R.drive([[-149, 10], [-136, 10]], 8, .1); R.drive([[-70, -82], [-70, -64]], 8, .1);
    R.drive([[-60, 92], [-60, 88]], 8, .1); R.drive([[40, 92], [40, 87]], 8, .1);

    /* ---- the street edges and the site ---- */
    R.treeRow([[-147, -78], [-147, 88]], 12, 'tree', { h: 7 }); R.treeRow([[-140, -79], [62, -79]], 12, 'tree', { h: 7 });
    R.treeRow([[-140, 89], [62, 89]], 14, 'tree', { h: 6 });
    R.site([[-149, -82], [66, -82], [66, 91], [-149, 91]], { feather: 16 });
    return R.finish();
  }
});
