/* Landmark: The Smith Center for the Performing Arts, 361 Symphony Park Ave., with the Discovery Children's Museum on the
   same block (360 Promenade Place). Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-downtown-f.md, section The Smith Center.
   - Shapes and heights: the City of Las Vegas open data layer "Downtown_Building_Heights" (service BuildingFootprints,
     layer 0, the pieces on parcel 13933610026, read 2026-12-21), traced in local metres (x east, y north) round lng
     -115.1522, lat 36.1688 with the map's own rule (89,900 m a degree east, 111,000 m a degree north). Heights in feet x .3048.
     Three pieces carry "5 or 6 storeys, 7 ft" (a fault of the layer); the storeys x 3.66 m are used, or the piece is read as
     the courtyard the architect names.
   - The tower: 170 ft with 47 bells (the owner's About page, as quoted by the search engine on 2026-12-21; the owner's site
     sent our reader to a waiting room, so it was not opened); the city layer gives its shaft 160 ft.
   - The look: Wikipedia (read 2026-12-21: Neo Art Deco, white Indiana limestone, a 17-storey carillon tower) and three published
     pictures on Wikimedia Commons: the campus from the north-west with the Discovery Children's Museum (red brick, a great
     glazed arch, the DISCOVERY sign with a red star and swoosh), and the tower and hall (stepped tower with corner piers, a
     glass lantern, a grey metal hipped roof over the hall, crenellated parapets).
   - Which block is which: the architect's page (dmsas.com, Boman Pavilion, read 2026-12-21): "To the west of Reynolds Hall,
     across the courtyard, is Boman Pavilion"; OpenStreetMap ways 135294818 (the Smith Center), 182464619 (the pavilion block)
     and 182464620 (the museum). */
(function () {
'use strict';
var FT = .3048, ST = 3.66;
VDMModels.define('L-smith-center', {
  name: 'The Smith Center for the Performing Arts',
  category: 'Tourism',
  lng: -115.1522, lat: 36.1688,
  clear: 16,                          // the middle only; the masks follow OpenStreetMap's outlines (kept off the art museum's site)
  rot: 0,
  note: 'Pieces and heights from the City of Las Vegas layer Downtown_Building_Heights (parcel 13933610026, read 2026-12-21): ' +
    'Reynolds Hall at 90 and 100 ft round a 110 ft stage house, wings of 40 to 65 ft, the tower 160 ft to its shaft; Boman ' +
    'Pavilion at 50 to 80 ft west of the hall across the courtyard (architect\'s page); the Discovery Children\'s Museum at 50 ' +
    'to 65 ft. Tower 170 ft with 47 bells (owner, via a search summary). Look from Wikipedia and three Commons pictures: Neo Art ' +
    'Deco in white Indiana limestone, a stepped tower with corner piers and a glass lantern, a grey metal hipped roof over the ' +
    'hall; the museum in red brick with cream bands and a glazed arch under the DISCOVERY sign. ASSUMED: three pieces the layer ' +
    'gives as 5 or 6 storeys at 7 ft (storeys x 3.66 m, or the courtyard); the hipped roof from 28.5 to 33.5 m; the pier and ' +
    'rib spacing; the lantern\'s two glass stages lit warm at dusk; the porch on the north face; the museum\'s arch size; ' +
    'which museum face carries the arch (the north-west, from the picture\'s viewpoint against the outlines).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8cc', material: { stone: '#d8cbb0', glass: '#3e5a5a', coat: .35, light: '#ffe6c4', podium: '#d6ccb9' } });
    var O = function (r) { return K.orient(r, true); }, PI = Math.PI;
    var LIME = '#d8cbb0', LIME2 = '#e2d7c2', BRICK = '#9c5640', CREAM = '#e2d6bf';
    var Lrib = R.L.paint(LIME2, .03), Lband = R.L.paint('#cfc4b0', .03), Ldark = R.L.paint('#3c3e40', .03);
    var Lgreen = function (H, lit) { return R.facade('glass', { H: H, lit: lit == null ? .7 : lit, albedo: '#4a6e66', coat: .3, light: '#ffe2bc' }); };
    var stone = function (H, lit) { return { facade: 'stone', style: 1, albedo: LIME, lit: lit == null ? .22 : lit, wash: .75, crown: 0, parapet: .9, plant: .25, light: '#ffe6c4' }; };

    /* along every long edge of a ring: f(a, ux, uy, nx, ny, len, rot) with the outward normal (nx, ny) */
    function edges(ring, minLen, f) { var n = ring.length;
      for (var i = 0; i < n; i++) { var a = ring[i], c = ring[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < minLen) continue;
        f(a, dx / l, dy / l, dy / l, -dx / l, l, Math.atan2(dy, dx)); } }
    /* Art Deco ribs: slim pilasters standing proud of the wall, every sp metres, from y0 to y1 (a hair past the parapet) */
    function ribs(ring, y0, y1, sp, w, minLen) {
      edges(ring, minLen || 10, function (a, ux, uy, nx, ny, l, rot) { var k = Math.max(2, Math.round(l / sp));
        for (var j = 1; j < k; j++) { var t = j * l / k; R.box(a[0] + ux * t + nx * .3, a[1] + uy * t + ny * .3, y0, w, .6, y1 - y0, rot, Lrib, Lrib); } }); }
    /* a cornice band and a crenellated (stepped) parapet: the deco skyline the pictures show */
    function crown(ring, H, merlon) {
      R.walls(K.offset(ring, -.35), H - 1.6, H - .9, Lband, H - 1.6);
      if (!merlon) return;
      edges(ring, 6, function (a, ux, uy, nx, ny, l, rot) { var k = Math.floor(l / 2.4);
        for (var j = 0; j < k; j++) { var t = (j + .5) * l / k; if (j % 2) continue; R.box(a[0] + ux * t - nx * .25, a[1] + uy * t - ny * .25, H + .9, 1.2, .5, .9, rot, Lrib, Lrib); } }); }
    function piece(r, H, o) { var ring = O(r); R.tower(ring, H, Object.assign(stone(H), o || {})); return ring; }
    /* blank ashlar walls (the hall and the stage house have almost no windows in the pictures) */
    var Lash = R.L.stoneBlock(LIME);
    function ashlar(r, y0, H) { var ring = O(r); R.prism(ring, y0, H, Lash, { parapet: .9, roof: R.L.roof(.35) }); return ring; }

    /* ================= Reynolds Hall ================= */
    var HALL = O([[1.7,-8.5],[3.7,-9.5],[26.3,-21.6],[30.8,-24.0],[42.6,-1.9],[42.8,-1.5],[46.9,6.2],[45.4,12.8],[20.8,25.9],[16.3,23.7],[9.3,10.6],[11.3,9.6]]);
    var H90 = 90 * FT, H100 = 100 * FT, H110 = 110 * FT;
    R.prism(HALL, 0, H90, Lash, { parapet: .9, roof: R.L.roof(.35) });
    ribs(HALL, 2, H90 + .9, 3.6, .7); crown(HALL, H90 + .9, true);
    // the hall roof: grey standing-seam metal, hipped (the picture), on the 100 ft core
    var CORE = O([[41.6,7.1],[19.0,19.2],[3.7,-9.5],[26.3,-21.6]]);
    R.walls(CORE, H90, 28.5, Lash, 0);
    R.asRoof(function () { R.hip(22.65, -1.2, 25.6, 32.5, -28.2 * PI / 180, 28.5, 5.0, R.L.shell('#666c72', .03, 1.0)); });
    // the stage house (110 ft), plain limestone with deco ribs on its long faces
    var FLY = ashlar([[1.7,-8.5],[-0.1,-11.8],[-2.0,-10.8],[-3.5,-13.6],[-5.7,-17.8],[-9.1,-24.3],[-1.3,-28.5],[21.7,-41.1],[30.8,-24.0],[26.3,-21.6],[3.7,-9.5]], 0, H110);
    ribs(FLY, H110 - 9, H110 + .9, 2.6, .55, 12); crown(FLY, H110 + .9, false);
    // the east wing (60 ft) and its two 65 ft corner blocks
    var EW = piece([[56.7,-6.4],[50.2,-3.0],[49.0,-5.3],[42.6,-1.9],[30.8,-24.0],[27.3,-30.6],[40.2,-37.4]], 60 * FT, { lit: .3 });
    crown(EW, 60 * FT + .9, true); ribs(EW, 4, 60 * FT + .9, 4.2, .6, 14);
    piece([[40.2,-37.4],[27.3,-30.6],[23.8,-37.1],[36.7,-43.9]], 65 * FT, { lit: .2 });
    piece([[56.7,-6.4],[60.1,0],[53.8,3.3],[50.4,-3.1]], 65 * FT, { lit: .2 });
    // the grand lobby on the park side (the layer: 5 storeys, height faulty): 5 x 3.66 m, tall lit windows to the north-east
    var LOB = piece([[62.1,18.9],[59.7,20.2],[55.7,22.3],[54.3,23.0],[56.6,27.4],[29.3,41.9],[20.8,25.9],[45.4,12.8],[46.9,6.2],[42.8,-1.5],[42.6,-1.9],[49.0,-5.3],[50.2,-3.0],[53.8,3.3]], 5 * ST, { lit: .5 });
    crown(LOB, 5 * ST + .9, true);
    // tall windows on the lobby's long north-east face (behind the porch): 2 storeys of glass in each bay between ribs
    (function () { var a = [56.6, 27.4], b = [29.3, 41.9], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), rot = Math.atan2(dy, dx), nx = dy / l, ny = -dx / l;
      for (var j = 0; j < 6; j++) { var t = (j + .5) / 6; R.box(a[0] + dx * t + nx * .15, a[1] + dy * t + ny * .15, 1.2, 3.2, .3, 12.4, rot, Lgreen(13.6, .85), Lband); }
      for (j = 1; j < 6; j++) { t = j / 6; R.box(a[0] + dx * t + nx * .45, a[1] + dy * t + ny * .45, 0, 1.3, .9, 5 * ST + .9, rot, Lrib, Lrib); } })();
    // the porch along the north face (the layer: 40 ft): square limestone piers, a deep cornice, light under it
    (function () { var a = [57.7, 29.4], b = [30.4, 44.0], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), rot = Math.atan2(dy, dx), nx = dy / l, ny = -dx / l, H = 40 * FT;
      for (var j = 0; j <= 7; j++) { var t = j / 7; R.box(a[0] + dx * t + nx * 1.6, a[1] + dy * t + ny * 1.6, 0, 1.4, 1.4, H - 1.6, rot, R.facade('stone', { H: H, albedo: LIME2, lit: 'blank', wash: .9 }), Lrib); }
      R.box(a[0] + dx / 2 + nx * 1.4, a[1] + dy / 2 + ny * 1.4, H - 1.6, l + 1.6, 3.6, 1.6, rot, R.facade('stone', { H: 2, albedo: LIME2, lit: 'blank', wash: .9 }), R.L.roof(.4));
      R.box(a[0] + dx / 2 + nx * 1.4, a[1] + dy / 2 + ny * 1.4, H - 1.7, l, 3.2, .1, rot, R.L.light('#ffe0b4', .9), R.L.light('#ffe0b4', .9));
      R.glow(a[0] + dx / 2 + nx * 5, a[1] + dy / 2 + ny * 5, .3, l / 2 + 4, 7, rot, '#ffd6a0', .35); })();
    // the south wing (50 ft) and the low service blocks
    var SW = piece([[-6.4,-38.0],[1.9,-42.4],[5.9,-44.6],[17.9,-51.0],[13.3,-59.7],[6.8,-71.9],[5.3,-74.6],[17.0,-80.9],[34.6,-47.9],[36.7,-43.9],[23.8,-37.1],[21.7,-41.1],[-1.4,-28.7]], 50 * FT, { lit: .3 });
    crown(SW, 50 * FT + .9, true);
    piece([[-1.4,-28.7],[-9.1,-24.3],[-14.2,-33.8],[-6.4,-38.0]], 40 * FT, { lit: .25 });
    piece([[1.3,-53.3],[5.8,-55.7],[13.3,-59.7],[17.9,-51.0],[5.9,-44.6]], 18 * FT, { lit: .1 });
    piece([[5.1,-53.6],[12.1,-57.3],[13.5,-54.6],[6.5,-50.9]], 36 * FT, { lit: 'blank' });
    piece([[5.8,-55.7],[-1.1,-68.6],[6.4,-72.6]], 10 * FT, { lit: 'blank', parapet: .5 });

    /* ================= the tower: 170 ft (owner), shaft to 160 ft (city) ================= */
    (function () {
      var C = [59.9, 24.15], a0 = -27.7 * PI / 180, ca = Math.cos(a0), sa = Math.sin(a0), W = 8.8, D = 7.2;
      var P = function (u, v) { return [C[0] + u * ca - v * sa, C[1] + u * sa + v * ca]; };
      var Hs = 160 * FT, Htop = 170 * FT;
      var LsB = R.L.stoneBlock(LIME2), Ls = function () { return LsB; };
      // the shaft, slightly narrower than the corner piers
      R.box(C[0], C[1], 0, W - 1.2, D - 1.2, Hs - 4, a0, Ls(Hs), Lband);
      // the four corner piers rising past the shaft as pinnacles, each stepped twice near the top
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s) { var p = P(s[0] * (W / 2 - .9), s[1] * (D / 2 - .9)), q = P(s[0] * (W / 2 - .7), s[1] * (D / 2 - .7));
        R.box(p[0], p[1], 0, 1.8, 1.8, Hs - 3, a0, Ls(Hs), Lrib);
        R.box(q[0], q[1], Hs - 3, 1.3, 1.3, 3.2, a0, Ls(Hs), Lrib);
        R.box(q[0], q[1], Hs + .2, .8, .8, 1.9, a0, Ls(Hs), Lrib); });
      // on each face: a recessed slot of glass with thin stone mullions, high up (the bell chamber), and small windows below
      [[0, -1, 0], [1, 0, PI / 2], [0, 1, PI], [-1, 0, -PI / 2]].forEach(function (f) {
        var wide = f[1] ? W - 3.2 : D - 3.2, c = P(f[0] * (W / 2 - .55), f[1] * (D / 2 - .55)), rot = a0 + f[2];
        R.box(c[0], c[1], Hs - 19, wide, .2, 14.5, rot, R.facade('glass', { H: 15, lit: .9, albedo: '#556a74', coat: .5, light: '#ffe8c0' }), Lband);
        for (var m = -2; m <= 2; m++) { var mc = P(f[0] * (W / 2 - .45) + (f[1] ? m * wide / 5.4 : 0), f[1] * (D / 2 - .45) + (f[0] ? m * wide / 5.4 : 0));
          R.box(mc[0], mc[1], Hs - 19, .35, .35, 14.5, rot, Lrib, Lrib); }
        for (var k = 0; k < 5; k++) { var wc = P(f[0] * (W / 2 - .55), f[1] * (D / 2 - .55)); R.box(wc[0], wc[1], 8 + k * 5.4, 1.0, .15, 1.8, rot, R.facade('glass', { H: 3, lit: .6, albedo: '#3e4e56', coat: .4 }), Lband); }
      });
      // fluting: three slim ribs up each face of the shaft, below the bell chamber
      [[0, -1, 0], [1, 0, PI / 2], [0, 1, PI], [-1, 0, -PI / 2]].forEach(function (f) { var wide = f[1] ? W - 3.2 : D - 3.2;
        for (var m = -1; m <= 1; m++) { var mc = P(f[0] * (W / 2 - .45) + (f[1] ? m * wide / 4 : 0), f[1] * (D / 2 - .45) + (f[0] ? m * wide / 4 : 0));
          R.box(mc[0], mc[1], 3, .45, .5, Hs - 23, a0 + f[2], Lrib, Lrib); } });
      // cornice at the top of the shaft
      R.box(C[0], C[1], Hs - 4, W - .2, D - .2, 1.2, a0, Lband, Lrib);
      // the lantern: two stepped stages of glass between stone ribs, lit warm, and a cap
      R.box(C[0], C[1], Hs - 2.8, W - 3.0, D - 3.0, 3.6, a0, R.facade('glass', { H: 4, lit: 1, albedo: '#7a8a8c', coat: .4, light: '#ffe2b0' }), Lband);
      R.box(C[0], C[1], Hs + .8, W - 4.4, D - 4.4, Htop - Hs - 1.6, a0, R.L.light('#ffe4b8', 1.35), Lband);
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s) { var p = P(s[0] * (W - 4.4) / 2, s[1] * (D - 4.4) / 2); R.box(p[0], p[1], Hs + .8, .45, .45, Htop - Hs - 1.4, a0, Lrib, Lrib); });
      R.box(C[0], C[1], Htop - .8, W - 4.0, D - 4.0, .5, a0, Lrib, Lrib);
      R.box(C[0], C[1], Htop - .3, W - 5.2, D - 5.2, .3, a0, Lrib, Lrib);
      R.glow(C[0], C[1], Htop - 2, 6, 6, a0, '#ffd9a0', .18);
    })();
    // the 40 ft block east of the tower
    piece([[71.8,21.9],[65.5,25.3],[62.1,18.9],[53.8,3.3],[60.1,0]], 40 * FT, { lit: .2 });

    /* ================= the courtyard between the hall and the pavilion ================= */
    R.paving(O([[23.9,47.4],[19.7,39.5],[19.1,39.9],[4.8,13.0],[9.3,10.6],[16.3,23.7],[20.8,25.9],[29.3,41.9],[30.4,44.0]]), { color: '#c4b8a4', size: 1.2, band: 6 });

    /* ================= Boman Pavilion ================= */
    var BOM = piece([[-9.7,64.9],[-21.8,71.3],[-44.7,28.0],[-25.8,18.0],[-22.0,25.2],[-11.2,19.5],[3.5,47.5],[-5.6,52.4],[-9.5,45.0],[-17.9,49.4]], 50 * FT, { lit: .3 });
    crown(BOM, 50 * FT + .9, true); ribs(BOM, 1, 50 * FT + .9, 4.0, .6, 14);
    piece([[-10.5,63.5],[-20.1,68.6],[-40.9,29.2],[-26.8,21.7],[-23.5,28.1],[-13.8,23.0],[0.1,49.3],[-5.6,52.4],[-9.5,45.0],[-17.9,49.4]], 5 * ST, { lit: .2, parapet: .6 });
    piece([[-1.4,60.3],[-9.7,64.9],[-17.9,49.4],[-9.5,45.0],[-5.6,52.4]], 80 * FT, { lit: 'blank' });
    piece([[3.8,48.0],[4.0,50.0],[3.9,51.9],[3.5,53.8],[2.8,55.6],[1.8,57.3],[0.6,58.8],[-0.9,60.1],[-1.4,60.3],[-5.6,52.4],[3.5,47.5]], 40 * FT, { lit: .4 });
    var BE = piece([[11.0,44.2],[6.8,36.3],[8.3,35.5],[-1.8,16.5],[4.8,13.0],[19.1,39.9]], 60 * FT, { lit: .3 });
    crown(BE, 60 * FT + .9, true);
    piece([[8.3,35.5],[6.8,36.3],[-3.3,17.3],[-1.8,16.5]], 50 * FT, { lit: .3 });
    piece([[22.4,48.1],[20.9,48.5],[19.2,48.7],[17.6,48.6],[16.0,48.2],[14.5,47.5],[13.2,46.6],[12.0,45.5],[11.0,44.2],[19.1,39.9],[19.7,39.5],[23.9,47.4]], 40 * FT, { lit: .4 });
    piece([[-33.8,28.6],[-27.7,25.4],[-26.5,27.9],[-32.5,31.1]], 80 * FT, { lit: 'blank', parapet: .4 });
    // the pavilion's west face (seen from Grand Central Parkway): tall green-glass windows two storeys high (the picture)
    (function () { var a = [-21.8, 71.3], b = [-44.7, 28.0], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), rot = Math.atan2(dy, dx), nx = dy / l, ny = -dx / l;
      for (var j = 0; j < 7; j++) { var t = (j + .5) / 7; R.box(a[0] + dx * t + nx * .2, a[1] + dy * t + ny * .2, .6, 3.4, .3, 7.4, rot, Lgreen(8, .8), Lband);
        R.box(a[0] + dx * t + nx * .2, a[1] + dy * t + ny * .2, 9.6, 2.4, .3, 2.0, rot, Lgreen(12, .5), Lband); }
      R.walls(K.offset(BOM, -.3), 8.4, 9.0, Lband, 8.4); })();

    /* ================= Discovery Children's Museum: red brick, cream bands, the glazed arch ================= */
    var Lbrick = function (H, lit) { return { facade: 'stone', style: 1, albedo: BRICK, lit: lit == null ? .3 : lit, wash: .7, crown: 0, parapet: 1.0, plant: .3, light: '#ffe2bc' }; };
    var DCM = O([[-30.0,11.0],[-47.7,20.4],[-67.1,-15.4],[-19.2,-40.9],[-18.2,-41.4],[-14.2,-33.8],[-9.1,-24.3],[-5.7,-17.8],[-18.0,-11.2],[-17.2,-9.7],[-27.9,-4.0],[-28.5,-5.3],[-36.5,-1.0],[-34.5,2.7],[-33.4,4.6]]);
    R.tower(DCM, 60 * FT, Lbrick(60 * FT));
    R.walls(K.offset(DCM, -.25), 0, 3.4, R.L.paint(CREAM, .03), 0);                    // cream base
    R.walls(K.offset(DCM, -.3), 60 * FT - .6, 60 * FT + 1.6, R.L.paint(CREAM, .03), 60 * FT - .6);   // cream cornice band
    R.walls(K.offset(DCM, -.2), 12.6, 13.2, R.L.paint(CREAM, .03), 12.6);
    var DW = O([[-3.5,-13.6],[-11.5,-9.3],[-10.8,-8.0],[-29.2,1.8],[-30.0,0.3],[-34.5,2.7],[-36.5,-1.0],[-28.5,-5.3],[-27.9,-4.0],[-17.2,-9.7],[-18.0,-11.2],[-5.7,-17.8]]);
    R.tower(DW, 50 * FT, Lbrick(50 * FT, .35));
    [[[-50.4,-7.6],[-43.4,-5.0],[-46.6,3.5],[-53.5,0.9]], [[-43.2,-23.0],[-40.1,-24.6],[-34.5,-13.9],[-37.6,-12.3]], [[-34.6,-26.7],[-31.9,-28.2],[-26.7,-18.3],[-29.3,-16.9]], [[-27.5,-30.6],[-24.8,-32.0],[-19.5,-22.4],[-22.2,-20.9]]].forEach(function (r) {
      R.tower(O(r), 65 * FT, { facade: 'glass', albedo: '#5c6870', coat: .5, lit: .6, parapet: .6, crown: 0, plant: 0, light: '#ffe6c4' }); });
    // the north-west face: the great arch of glass under a cream frame, glass bays with banners either side, the sign
    (function () { var a = [-47.7, 20.4], b = [-67.1, -15.4], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), rot = Math.atan2(dy, dx), nx = dy / l, ny = -dx / l;
      var at = function (t, o) { return [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]; };
      var tm = .55, RA = 7.6, yS = 7.2, m = at(tm, .25);
      // the arch: a glazed panel (rectangle + half disc), then a cream frame of short members round it
      R.box(m[0], m[1], 0, 2 * RA, .3, yS, rot, Lgreen(yS + RA, .85), Lband);
      var prev = null, prevO = null;
      for (var k = 0; k <= 16; k++) { var th = PI * k / 16, u = -RA * Math.cos(th), h = yS + RA * Math.sin(th), p = at(tm + u / l, .3), po = at(tm + u * 1.12 / l, .4), ho = yS + RA * 1.12 * Math.sin(th);
        if (prev) { R.facePoly([[[prev[0], prev[1]], prev[2]], [[p[0], p[1]], h], [[p[0], p[1]], yS], [[prev[0], prev[1]], yS]], Lgreen(yS + RA, .85), { toward: [nx, ny, 0] });
          R.member([prevO[0], prevO[1], prevO[2]], [po[0], po[1], ho], 1.1, .8, R.L.paint(CREAM, .03), false); }
        prev = [p[0], p[1], h]; prevO = [po[0], po[1], ho]; }
      for (k = 1; k < 6; k++) { var mu = -RA + 2 * RA * k / 6, mp = at(tm + mu / l, .45), top = yS + Math.sqrt(Math.max(0, RA * RA - mu * mu)); R.member([mp[0], mp[1], .2], [mp[0], mp[1], top], .25, .25, Ldark, false); }
      [-1, 1].forEach(function (s) { var p = at(tm + s * RA * 1.1 / l, .4); R.box(p[0], p[1], 0, 1.4, .9, yS, rot, R.L.paint(CREAM, .03), R.L.paint(CREAM, .03)); });
      // the entry canopy and its light
      var e = at(tm, 2.2); R.box(e[0], e[1], 3.6, 2 * RA + 4, 3.6, .35, rot, Ldark, R.L.roof(.3));
      R.box(e[0], e[1], 3.55, 2 * RA + 3.6, 3.2, .06, rot, R.L.light('#ffe2b8', 1.0), R.L.light('#ffe2b8', 1.0));
      R.glow(e[0] + nx * 5, e[1] + ny * 5, .3, 12, 8, rot, '#ffd8a8', .3);
      // the two glass-and-metal bays either side (grey frames, a vertical banner each)
      [.2, .86].forEach(function (t, i) { var p = at(t, .45); R.box(p[0], p[1], 2, 4.2, .9, 60 * FT - 1, rot, R.facade('glass', { H: 19, lit: .6, albedo: '#56646e', coat: .5 }), Ldark);
        var bn = at(t, 1.0); R.box(bn[0], bn[1], 6, 1.3, .12, 8.5, rot, R.L.paint(i ? '#2a2f6a' : '#7a2a7a', .03), Ldark); });
      // DISCOVERY on a rising diagonal across the arch, purple letters, and the red star with its orange swoosh
      var sc = at(tm - .02, 1.1);
      R.text([sc[0], sc[1], yS + RA * .55], [Math.cos(rot) * .94, Math.sin(rot) * .94, .34], [-Math.cos(rot) * .34, -Math.sin(rot) * .34, .94], 12.5, 2.6, { name: 'DISCOVERY', style: 'painted', albedo: '#5a2a8a' });
      var sw = []; for (k = 0; k <= 10; k++) { var tt = k / 10, uu = -RA * .95 + 2.0 * RA * tt, hh = yS + 2 + RA * 1.05 * Math.sin(PI * (.15 + .7 * tt)); sw.push(at(tm + uu / l, 1.2).concat([hh])); }
      for (k = 0; k < 10; k++) R.member(sw[k], sw[k + 1], .55, .35, R.L.light('#ff6a28', 1.3), false);
      var st = sw[10]; R.box(st[0], st[1], st[2] - 1, 1.8, .3, 1.8, rot + PI / 4, R.L.light('#ff2a1a', 1.5), R.L.light('#ff2a1a', 1.5));
      // Children's Museum in red letters over the doors
      var cm = at(tm, .9); R.sign(cm[0], cm[1], 4.2, 10, 1.1, rot, { name: "Children's Museum", style: 'letters', color: '#ff3020', k: 1.5, mixed: true });
    })();

    /* ================= palms and light on the walks ================= */
    R.treeRow([[-44, 32], [-23, 73]], 7.5, 'palm', { inset: -5 });
    R.treeRow([[-68, -18], [-49, 18]], 7.5, 'palm', { inset: -5 });
    R.treeRow([[30, 47], [56, 33]], 8, 'palm', { inset: -7 });
    R.glow(-52, 40, .3, 10, 26, 61 * PI / 180, '#ffd0a0', .18);

    var r = R.finish();
    r.masks = [
      K.offset(O([[43,39],[20.6,51.4],[1.8,16.2],[12.0,10.8],[-1.7,-15.1],[-12.4,-35.2],[22.7,-53.7],[12.1,-73.6],[22.4,-79.1],[43,-40.4]]), 1),   // the Smith Center (OSM 135294818), cut short of the art museum's site
      K.offset(O([[-22.8,19.4],[-16.8,30.9],[-8.1,26.3],[0.4,44.1],[5.4,41.9],[8.6,48.0],[0.1,52.3],[5.2,62.2],[-1.2,66.6],[-2.8,64.5],[-16.3,71.3],[-38.7,28.0]]), 1),   // Boman Pavilion (OSM 182464619)
      K.offset(O([[-46.2,21.8],[-65.7,-14.1],[-17.5,-40.5],[-12.4,-35.2],[-1.7,-15.1],[-32.4,1.8],[-26.9,11.9]]), 1)   // the museum (OSM 182464620)
    ];
    if (/[?&]lmstatsF=1/.test(location.search)) console.log('LMSTATS L-smith-center tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
