/* Landmark: the Lloyd D. George U.S. Courthouse, 333 South Las Vegas Boulevard (the federal district court, completed
   2000 to 2002 by the sources): an L of stone wings round a glass atrium, the giant louvred canopy over the atrium on one
   tapered column, the entry rotunda, the raised plaza and its steps on the boulevard.
   Not a project: no dot, no card, never selected. Placed by modules/landmarks.js.
   Drawn in the downtown street grid (x along Fremont Street's line, 27.6 degrees south of east; y at right angles, toward
   north-north-east, along Las Vegas Boulevard) round lng -115.1426, lat 36.1652 with the map's own rule (89,900 m a degree
   east, 111,000 m a degree north), and turned onto the map with rot -27.6 (the grid the Plaza and the El Cortez use).
   Every outline is the City of Las Vegas open data layer Downtown_Building_Heights (parcel 13934701001), traced in that frame.
   Sources (each read 2026-12-22) and what is assumed: models/notes-downtown-x.md, section "Lloyd D. George U.S. Courthouse". */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-lloyd-george-courthouse', {
  name: 'Lloyd D. George U.S. Courthouse',
  archetype: 'landmark: a federal courthouse, stone wings round a glass atrium under a giant canopy on one column',
  lng: -115.1426, lat: 36.1652,
  clear: 8,
  rot: -27.6,
  note: 'Outlines and heights from the City of Las Vegas open data layer Downtown_Building_Heights (parcel 13934701001, ' +
    '333 S Las Vegas Blvd, read 2026-12-22): the stone L 175 ft (53.3 m) with a 185 ft (56.4 m) block on it; the curved ' +
    'south and east ends 155 ft (47.2 m); the atrium strip 155 ft; a 7 m square 155 ft piece in the plaza (the column); ' +
    'the round entry drum 30 ft; the raised plaza 8 ft and the north terrace 8 ft with fourteen steps up to it (0.5 to 7 ft); ' +
    'the low north building 25 and 30 ft; the low south parts 10 ft and a 40 ft block. United States Courts (2016-11-15): ' +
    '"the eight-story Lloyd D. George Courthouse", "the 175-foot column that supports the courthouse\'s giant canopy". The ' +
    'precast maker\'s project page (Clark Pacific, read 2026-12-22): L-shaped, 450,000 sq ft, a steel and aluminum canopy ' +
    'from the top of the building shading the plaza, a three-storey rotunda, glass curtain wall in precast frames on the ' +
    'plaza faces with a louvred sunscreen. The look from the maker\'s three pictures and two Wikimedia Commons pictures ' +
    '(Lasvegascourthouse.jpg; Lloyd D. George Courthouse.jpg), looked at, not kept. ASSUMED: the canopy\'s extent (the ' +
    'city\'s atrium piece and the column\'s place: about 43 by 49 m, a few metres past the column) and its height (fascia ' +
    '50.5 to 53 m, at the stone\'s top); its beam grid (about 5.4 m) and louvre spacing; the column\'s taper; the place and ' +
    'number of the slit windows on the stone; the louvre bands on the curved ends every 5.2 m; the low south block drawn ' +
    '6.5 m as the maker\'s picture shows it (the city gives one storey, 10 ft, by its storeys rule); the white entry box\'s ' +
    'size and turn; the palm row along the boulevard; light roof plant. No name sign is drawn (the name is cut small in ' +
    'the entry box, too small to read from the map).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#bcae99', glass: '#3e5466', coat: .55, light: '#ffeeda', podium: '#cfc4b2' } });
    var O = function (r) { return K.orient(r, true); }, masks = [], PI = Math.PI;
    var STONE = '#bcae99', TOP = 175 * FT, LOW = 155 * FT, PEN = 185 * FT, PLZ = 8 * FT;
    var Lstone = R.L.stoneBlock(STONE), Lstone2 = R.L.stoneBlock('#b2a58f'), Lsilver = R.L.paint('#c8ccd0', .05), Lwhite = R.L.paint('#e4e2dc', .05);
    var Lslit = R.facade('glass', { H: 3, lit: .45, albedo: '#2c3a46', coat: .6, light: '#ffeeda' });
    var Lgl = R.facade('glass', { H: LOW, lit: .55, albedo: '#3e5466', coat: .55, light: '#ffeeda', storey: 4 });
    var Lcurve = R.facade('glass', { H: LOW, lit: .4, albedo: '#7d93a6', coat: .6, light: '#ffeeda', storey: 4 });

    /* ---- the stone L (175 ft) and the block on it (185 ft) ---- */
    var L1 = O([[30.6,25.5],[30.2,-47.1],[-33.9,-45.5],[-33.7,-19.7],[9.7,-20.4],[9.9,25.8]]);
    R.fp(L1, { h: TOP, kind: 'office' });
    R.walls(L1, 0, TOP, Lstone, 0);
    R.cap(L1, [], TOP, R.L.roof(.42));
    var par = K.offset(L1, .5); R.walls(par.slice().reverse(), TOP - .9, TOP, R.L.paint('#8c867c', .02), TOP - .9); R.band(L1, par, TOP, TOP, Lstone2);
    R.plant(par, [], TOP - .9, { density: .35 });
    var pen = O([[9.7,-19.5],[23.0,-19.6],[22.9,-33.9],[9.6,-33.6]]);
    R.walls(pen, TOP - .9, PEN, Lstone2, TOP); R.cap(pen, [], PEN, R.L.roof(.38));
    masks.push(L1);

    // slit windows: short horizontal slots in the stone, one or two columns a face, one per storey (pattern assumed from the pictures)
    function slits(a, b, cols) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, rot = Math.atan2(dy, dx);
      cols.forEach(function (t) { for (var y = 8.2; y < TOP - 4; y += 6.5) R.box(a[0] + dx * t + nx * .06, a[1] + dy * t + ny * .06, y, 2.6, .12, .75, rot, Lslit, null, true); });
    }
    slits([30.2,-47.1], [30.6,25.5], [.62, .8]);       // the east wing's inner stone above the curved end (seen from the east)
    slits([-33.9,-45.5], [30.2,-47.1], [.25, .5]);      // the south wing's back, above the curved south end
    slits([-33.7,-19.7], [-33.9,-45.5], [.35, .7]);     // the south wing's west end, on the boulevard
    slits([9.9,25.8], [30.6,25.5], [.5]);               // the east wing's north end

    /* ---- the curved ends (155 ft): glass behind white horizontal louvres on outriggers ---- */
    var S1 = O([[6.1,-46.5],[6.0,-62.6],[-3.9,-63.3],[-12.8,-63.4],[-21.7,-63.0],[-30.6,-62.1],[-30.5,-45.6]]);
    var E1 = O([[42.8,28.9],[43.5,22.8],[44.1,5.8],[43.8,-11.2],[42.7,-28.1],[30.3,-27.8],[30.6,25.5],[15.6,25.9],[15.8,29.5]]);
    [S1, E1].forEach(function (r) { R.fp(r, { h: LOW, kind: 'office' }); R.walls(r, 0, LOW, Lcurve, 0); R.cap(r, [], LOW, R.L.roof(.4)); masks.push(r); });
    function louvres(pl, out) {
      var d = [0], i; for (i = 1; i < pl.length; i++) d.push(d[i - 1] + Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]));
      var L = d[d.length - 1];
      function at(s, o) { var x = s * L, k = 1; while (k < pl.length - 1 && d[k] < x) k++; var f = (x - d[k - 1]) / Math.max(1e-6, d[k] - d[k - 1]);
        var ax = pl[k - 1][0], ay = pl[k - 1][1], bx = pl[k][0], by = pl[k][1], tx = (bx - ax), ty = (by - ay), tl = Math.hypot(tx, ty) || 1;
        return [ax + tx * f + ty / tl * o * out, ay + ty * f - tx / tl * o * out]; }
      var nseg = Math.max(3, Math.round(L / 7));
      for (var y = 5.2; y < LOW - 1; y += 5.2) for (var q = 0; q < 3; q++) for (var j = 0; j < nseg; j++) {
        var a = at(j / nseg, 1.0 + q * .35), b = at((j + 1) / nseg, 1.0 + q * .35); R.member([a[0], a[1], y + .6 - q * .45], [b[0], b[1], y + .6 - q * .45], .32, .06, Lwhite); }
      var nf = Math.max(2, Math.round(L / 4.6));
      for (j = 0; j <= nf; j++) { var p0 = at(j / nf, .3), p1 = at(j / nf, 1.8); R.member([(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 1], [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, LOW + 1.6], .18, 1.4, Lsilver); }
      // the white frame along the top of the curve
      for (j = 0; j < nseg; j++) { var c0 = at(j / nseg, 1.4), c1 = at((j + 1) / nseg, 1.4); R.member([c0[0], c0[1], LOW + 1.6], [c1[0], c1[1], LOW + 1.6], 1.6, .35, Lwhite); }
    }
    louvres([[6.0,-62.6],[-3.9,-63.3],[-12.8,-63.4],[-21.7,-63.0],[-30.6,-62.1]], 1);     // the south face
    louvres([[42.7,-28.1],[43.8,-11.2],[44.1,5.8],[43.5,22.8],[42.8,28.9]], 1);            // the east face

    /* ---- the glass atrium in the L's inner corner (155 ft), in a stone frame up to the wings' top ---- */
    var AT = O([[-31.2,-19.8],[9.7,-20.2],[9.9,25.9],[2.0,25.9],[1.9,-12.9],[-31.2,-12.8]]);
    R.fp(AT, { h: TOP, kind: 'office' }); R.walls(AT, 0, LOW, Lgl, 0); masks.push(AT);
    var ATo = K.offset(AT, -.4); R.walls(ATo, LOW, TOP, Lstone, LOW); R.cap(ATo, [], TOP, R.L.roof(.42)); R.cap(ATo, [], LOW, Lstone2, true);
    // the stone piers that frame the glass: the south wing's west end and the east wing's north end come forward
    R.walls(O([[-33.9,-19.8],[-31.0,-19.8],[-31.0,-12.6],[-33.9,-12.6]]), 0, TOP, Lstone, 0); R.cap(O([[-33.9,-19.8],[-31.0,-19.8],[-31.0,-12.6],[-33.9,-12.6]]), [], TOP, R.L.roof(.42));
    R.walls(O([[1.8,25.7],[9.9,25.7],[9.9,29.3],[1.8,29.3]]), 0, TOP, Lstone, 0); R.cap(O([[1.8,25.7],[9.9,25.7],[9.9,29.3],[1.8,29.3]]), [], TOP, R.L.roof(.42));
    // the curtain wall's louvred sunscreen: thin silver blades across both plaza faces, two to a storey
    for (var yb = 3.4; yb < LOW - 1; yb += 3.35) {
      R.member([-31.0, -12.4, yb], [1.5, -12.4, yb], .7, .08, Lsilver);
      R.member([2.4, -12.5, yb], [2.4, 25.6, yb], .7, .08, Lsilver);
    }
    [-24, -16, -8].forEach(function (u) { R.member([u, -12.5, 0], [u, -12.5, LOW], .3, .5, Lsilver); });
    [-4, 6, 16].forEach(function (v) { R.member([2.3, v, 0], [2.3, v, LOW], .5, .3, Lsilver); });

    /* ---- the entry rotunda (30 ft drum) and the white stone entry box ---- */
    var DR = O([[2.1,-5.0],[2.0,-13.2],[-8.6,-13.3],[-8.7,-9.6],[-7.0,-6.3],[-3.9,-4.3],[-0.2,-4.1]]);
    var DH = 30 * FT; R.walls(DR, PLZ, DH, Lstone2, PLZ); R.cap(DR, [], DH, R.L.roof(.4));
    var dro = K.offset(DR, -.15); R.walls(dro.slice(1, 6), DH - 2.2, DH - 1.5, Lslit, DH - 2.2, 0, true);
    var er = Math.atan2(.45, -.9) + PI / 2;   // its face looks toward the boulevard and the steps (turn assumed)
    R.box(-9.6, -8.8, PLZ, 7.5, 4.2, 5.6, er, R.L.paint('#eceae4', .05), R.L.paint('#eceae4', .04));
    R.box(-11.3, -8.0, PLZ, 3.6, .2, 3.0, er, R.facade('glass', { H: 3, lit: .85, albedo: '#3a4652', coat: .3, light: '#ffeeda' }), null, true);
    R.glow(-12, -7, PLZ + .2, 7, 5, er, '#ffe6c4', .3);

    /* ---- the raised plaza (8 ft), the north terrace and the fourteen steps from the boulevard ---- */
    var PZ = O([[6.0,33.4],[2.3,28.7],[2.1,-5.0],[-1.5,-3.9],[-5.1,-4.8],[-7.7,-7.2],[-8.9,-10.7],[-8.7,-13.1],[-32.2,-12.9],[-32.3,-16.1],[-36.7,-16.1],[-36.4,34.0]]);
    R.walls(PZ, 0, PLZ, Lstone2, 0); R.cap(PZ, [], PLZ, R.L.paving('#aba192', .9, 6));
    var NT = O([[-30.6,33.9],[-30.4,71.9],[45.4,70.6],[45.2,38.6],[41.2,38.6],[41.4,61.1],[4.7,61.7],[4.6,40.1],[6.9,40.1],[6.8,28.9],[6.0,33.4]]);
    R.walls(NT, 0, PLZ, Lstone2, 0); R.cap(NT, [], PLZ, R.L.paving('#a69c8c', .9, 6));
    masks.push(PZ); masks.push(NT);
    var steps = [[-41.9,82.4,27.4,.5],[-41.6,81.8,27.4,1],[-41.0,80.9,27.4,1.5],[-40.5,80.1,27.4,2],[-39.8,79.3,27.3,2.5],[-39.0,78.5,27.3,3],[-38.4,77.4,27.3,3.5],
      [-35.7,75.5,34.0,4],[-35.0,74.7,34.0,4.5],[-34.2,73.7,34.0,5],[-33.6,72.9,34.0,5.5],[-32.8,72.1,34.0,6],[-32.1,71.2,34.0,6.5],[-31.4,70.4,34.0,7]];
    var Lstep = R.L.paving('#b4ab9d', .5);
    steps.forEach(function (s) { var r = O([[s[0], s[2]], [-30.4, s[2]], [-30.4, s[1]], [s[0], s[1]]]); R.walls(r, 0, s[3] * FT, R.L.mat('concrete'), 0); R.cap(r, [], s[3] * FT, Lstep); });
    masks.push(O([[-42.4,27.0],[-30.0,27.0],[-30.0,82.9],[-42.4,82.9]]));
    // stainless rails up the steps (the pictures show several)
    [40, 50, 60].forEach(function (v) { R.member([-42, v, 1.0], [-31, v, PLZ + 1.0], .06, .06, Lsilver); });
    // the bollards along the plaza edge on the boulevard (pictures)
    for (var bv = -14; bv <= 26; bv += 2.6) R.cyl(-37.6, bv, .35, 0, 1.0, 8, Lwhite, Lwhite);

    /* ---- the low parts: the north building (25 and 30 ft), the south block, the 40 ft block, the planter wall ---- */
    var NB = O([[34.9,40.2],[35.0,57.0],[13.0,57.3],[12.8,39.7],[10.0,39.7],[9.9,29.3],[7.7,29.3],[6.9,40.1],[4.6,40.1],[4.7,61.7],[41.4,61.1],[41.2,40.1]]);
    R.walls(NB, PLZ, 25 * FT, Lstone2, PLZ); R.walls(NB, 0, PLZ, R.facade('glass', { H: 3, lit: .7, albedo: '#3a4652', coat: .4, light: '#ffeeda' }), 0); R.cap(NB, [], 25 * FT, R.L.roof(.4)); masks.push(NB);
    R.tower(O([[12.9,38.3],[13.0,57.3],[35.0,57.0],[34.9,38.2]]), 30 * FT, { facade: 'plain', albedo: '#cbbfac', crown: 0, parapet: .6, plant: .4 });
    R.tower(O([[32.3,38.2],[32.2,29.1],[28.9,29.2],[29.0,38.0]]), 25 * FT, { facade: 'plain', albedo: '#cbbfac', crown: 0, parapet: .4, plant: 0 });
    R.tower(O([[48.4,38.7],[48.5,30.8],[40.1,30.7],[40.0,38.6]]), PLZ, { facade: 'plain', albedo: '#b9ae9e', crown: 0, parapet: .3, plant: 0 });
    var B40 = O([[39.6,-28.1],[36.4,-47.3],[30.2,-47.1],[30.3,-27.8]]);
    R.walls(B40, 0, 40 * FT, Lstone, 0); R.cap(B40, [], 40 * FT, R.L.roof(.4)); masks.push(B40);
    // the long low south block: white, a glass clerestory under a thin overhanging roof (maker's picture); 6.5 m assumed
    [O([[31.2,-47.1],[31.2,-48.6],[29.5,-48.5],[29.5,-51.2],[19.1,-50.9],[19.0,-58.4],[6.0,-60.2],[6.1,-46.5]]),
     O([[5.0,-62.7],[4.9,-84.0],[-30.8,-83.1],[-30.6,-62.1],[-21.7,-63.0],[-12.8,-63.4],[-3.9,-63.3]])].forEach(function (r) {
      R.walls(r, 0, 4.4, R.L.mat('whiteRender'), 0);
      R.walls(r, 4.4, 5.9, R.facade('glass', { H: 2, lit: .75, albedo: '#33414e', coat: .45, light: '#ffeeda' }), 4.4);
      var ov = K.offset(r, -.9); R.walls(ov, 5.9, 6.5, Lwhite, 5.9); R.cap(ov, [], 6.5, R.L.roof(.45)); R.cap(ov, [], 5.9, Lwhite, true); masks.push(r); });
    R.tower(O([[23.1,-59.0],[19.0,-58.6],[19.1,-50.9],[22.9,-51.0]]), PLZ, { facade: 'plain', albedo: '#d8d4cc', crown: 0, parapet: .3, plant: 0 });
    // the planter terrace along the boulevard (8 ft): stone wall, gravel and bare trees on top
    var PW = O([[-30.8,-85.6],[-37.2,-85.4],[-36.7,-16.1],[-32.4,-16.1],[-31.3,-19.7],[-33.7,-19.7],[-33.9,-45.5],[-30.5,-45.6]]);
    R.walls(PW, 0, PLZ, Lstone2, 0); R.cap(PW, [], PLZ, R.L.paint('#a49882', .01)); masks.push(PW);
    for (var tv = -80; tv <= -24; tv += 8) R.tree(-34.6, tv, { h: 5.5, r: 1.6, y0: PLZ });

    /* ---- the canopy: a square of steel beams and aluminium louvres at the top, on the one tapered column ---- */
    var CU0 = -33.2, CU1 = 10.0, CV0 = -20.0, CV1 = 29.6, CY0 = 50.5, CY1 = 53.0, CX = -26.2, CVc = 23.4;
    var Lfas = R.L.paint('#d4d8dc', .06), Lbeam = R.L.paint('#b8bec4', .04), Lslat = R.L.paint('#dfe3e6', .05);
    // the deep fascia all round
    R.walls(O([[CU0, CV0], [CU1, CV0], [CU1, CV1], [CU0, CV1]]), CY0 + .4, CY1, Lfas, CY0);
    R.walls(O([[CU0 + .5, CV0 + .5], [CU1 - .5, CV0 + .5], [CU1 - .5, CV1 - .5], [CU0 + .5, CV1 - .5]]).reverse(), CY0 + .4, CY1, Lbeam, CY0);
    R.band(O([[CU0, CV0], [CU1, CV0], [CU1, CV1], [CU0, CV1]]), O([[CU0 + .5, CV0 + .5], [CU1 - .5, CV0 + .5], [CU1 - .5, CV1 - .5], [CU0 + .5, CV1 - .5]]), CY1, CY1, Lfas);
    R.band(O([[CU0, CV0], [CU1, CV0], [CU1, CV1], [CU0, CV1]]).reverse(), O([[CU0 + .5, CV0 + .5], [CU1 - .5, CV0 + .5], [CU1 - .5, CV1 - .5], [CU0 + .5, CV1 - .5]]).reverse(), CY0 + .4, CY0 + .4, Lfas);
    // the beam grid (about 5.4 m) both ways
    var nu = 8, nv = 9, k;
    for (k = 1; k < nu; k++) { var uu = CU0 + (CU1 - CU0) * k / nu; R.member([uu, CV0 + .4, CY0 + 1.4], [uu, CV1 - .4, CY0 + 1.4], .35, 1.3, Lbeam); }
    for (k = 1; k < nv; k++) { var vv = CV0 + (CV1 - CV0) * k / nv; R.member([CU0 + .4, vv, CY0 + 1.1], [CU1 - .4, vv, CY0 + 1.1], .35, .9, Lbeam); }
    // the louvre blades between the beams (along x, about 1.1 m apart)
    for (var sv = CV0 + .9; sv < CV1 - .5; sv += 1.1) R.member([CU0 + .5, sv, CY1 - .5], [CU1 - .5, sv, CY1 - .5], .55, .06, Lslat);
    // the column: a tapered spindle of bowed fins, from the plaza to the canopy, four struts out to the beams
    var prof = [[.75, PLZ], [1.05, PLZ + 6], [1.55, PLZ + 18], [1.7, PLZ + 27], [1.4, 38], [.9, 46], [.7, CY0 - 3.2]];
    R.lathe(CX, CVc, prof, 8, Lsilver, PI / 8);
    [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (d4) { R.member([CX + d4[0] * 1.2, CVc + d4[1] * 1.2, PLZ + 4], [CX + d4[0] * 1.2, CVc + d4[1] * 1.2, CY0 - 4], .25, .6, Lsilver); });
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d4) { R.member([CX, CVc, CY0 - 3.4], [CX + d4[0] * 6.2, CVc + d4[1] * 6.2, CY0 + .5], .5, .5, Lbeam); });
    R.cyl(CX, CVc, 2.4, PLZ, PLZ + .5, 12, Lstone2, Lstone2);
    // light: the canopy's underside and the column lit from the plaza (night picture), soft pools on the plaza
    R.box(CX, CVc, PLZ + .5, 1.2, 1.2, .25, 0, R.L.light('#ffeeda', 1.4));
    R.glow(CX, CVc, PLZ + .2, 9, 9, 0, '#ffe6c4', .3);
    R.glow(-14, 8, PLZ + .2, 18, 16, 0, '#ffe8cc', .18);
    R.glow(-10, 6, CY0 - .4, 20, 22, 0, '#dfe8ff', .08);

    /* ---- palms along the boulevard (the pictures show a row of tall palms on the walk in front) ---- */
    for (var pv = -78; pv <= 24; pv += 9.5) R.palm(-40.2, pv, { h: 13 + R.rand() * 3 });

    var r = R.finish();
    r.masks = masks.map(function (m) { return K.offset(K.orient(m, true), -.8); });
    if (/[?&]lmstats=(1|x)\b/.test(location.search)) console.log('LMSTATS L-lloyd-george-courthouse tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
