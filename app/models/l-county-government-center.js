/* Landmark: the Clark County Government Center, 500 South Grand Central Parkway (opened 1995). Not a project:
   no dot, no card, never selected. Sources and every figure: models/notes-downtown-f.md, section The County Government Center.
   - Shapes and heights: the City of Las Vegas open data layer "Downtown_Building_Heights" (service BuildingFootprints,
     layer 0, parcel 13933710002, read 2026-12-21), traced in local metres (x east, y north) round lng -115.1538, lat 36.1652
     with the map's own rule (89,900 m a degree east, 111,000 m a degree north); feet x .3048. The pyramid's height is
     OpenStreetMap's (way 1410016952, height 12 m, pyramidal roof). The buildings to the south on the same parcel (the
     Regional Transportation Commission's, OpenStreetMap way 226737937) are not part of this landmark.
   - Facts: Wikipedia, Clark County Government Center (read 2026-12-21): a six-storey administration building, a six-storey
     cylindrical reception hall, a pyramid-shaped cafeteria, one-storey commission chambers, a circular shaded arcade, three
     rows of trees aligned radially, a sloped lawn amphitheatre 280 ft (85 m) across with a raised stage at its centre.
   - The look: two published pictures on Wikimedia Commons (the amphitheatre from the lawn; the campus from the air): red
     sandstone throughout, deep-set windows, round columns under the main block, the drum with a sloping top and a pale
     beam rising from it, saw-tooth glass roofs over the chambers, the pyramid. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-county-government-center', {
  name: 'Clark County Government Center',
  category: 'Tourism',
  lng: -115.1538, lat: 36.1652,
  clear: 20,
  rot: 0,
  note: 'Pieces and heights from the City of Las Vegas layer Downtown_Building_Heights (parcel 13933710002, read 2026-12-21): ' +
    'the administration block 85 ft with a 100 ft middle, the drum 85 to 100 ft with a 110 ft beam, wings of 25 to 50 ft, ' +
    'the chambers 35 ft. Pyramid 12 m (OpenStreetMap). The parts and the 85 m amphitheatre from Wikipedia; the look from two ' +
    'Commons pictures: red sandstone, deep windows, round columns, the sloping drum and its beam, saw-tooth glass roofs, the ' +
    'pyramid. ASSUMED: which way the drum\'s top slopes (from the city\'s rim heights); the column spacing and height; the ' +
    'saw-tooth count; the lawn\'s fall to the stage; the trees\' places in their three rings; the arcade\'s columns.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c4', material: { stone: '#ad6850', glass: '#3a4656', coat: .45, light: '#ffe2c0', podium: '#a5644c' } });
    var O = function (r) { return K.orient(r, true); }, PI = Math.PI, TAU = 2 * PI;
    var RED = '#ad6850', RED2 = '#b8775c';
    var Lstone = R.L.stoneBlock(RED), Lpale = R.L.paint('#d9cbb8', .03), Lroof = R.L.roof(.4);
    var red = function (lit, o) { return Object.assign({ facade: 'stone', style: 1, albedo: RED, lit: lit == null ? .35 : lit, wash: .6, crown: 0, parapet: 1.0, plant: .4, light: '#ffe2c0' }, o || {}); };
    function piece(r, ft, lit, o) { var ring = O(r); R.tower(ring, ft * FT, red(lit, o)); return ring; }

    /* ---------- the administration block: 85 ft round a 100 ft middle, deep red sandstone ---------- */
    var MAIN = piece([[32.8,81.0],[33.4,77.0],[32.8,73.0],[31.2,69.8],[29.1,67.4],[25.7,65.2],[21.7,64.2],[19.7,64.1],[18.8,58.8],[20.2,52.9],[20.9,47.1],[20.9,41.2],[20.3,35.4],[19.1,29.6],[17.0,23.0],[14.4,16.7],[20.5,13.0],[37.9,2.0],[42.2,4.5],[73.0,22.9],[63.6,38.4],[70.4,42.3],[74.3,44.6],[64.4,60.9],[60.6,67.3],[48.2,87.7]], 85, .45);
    piece([[57.5,32.7],[52.3,41.2],[60.2,46.5],[57.1,51.8],[46.6,69.0],[50.1,70.6],[43.5,81.5],[39.3,79.7],[39.6,76.3],[39.2,73.2],[38.4,70.4],[37.2,67.9],[35.5,65.5],[33.5,63.5],[31.2,61.8],[28.6,60.6],[29.6,56.1],[30.2,51.6],[30.7,46.1],[30.7,39.5],[30.2,33.7],[42.2,26.3],[44.4,24.2]], 100, .4, { base: 85 * FT - 1 });
    // its west face to the lawn stands on round columns two storeys high, the glass lobby set back behind them (the picture)
    var WF = [[19.7,64.1],[18.8,58.8],[20.2,52.9],[20.9,47.1],[20.9,41.2],[20.3,35.4],[19.1,29.6],[17.0,23.0]];
    var Lcol = R.L.stoneBlock(RED2), Lglass = R.facade('glass', { H: 9, lit: .8, albedo: '#3a4656', coat: .45, light: '#ffe2c0' });
    for (var i = 0; i < WF.length - 1; i++) { var a = WF[i], b = WF[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l;
      if (nx > 0) { nx = -nx; ny = -ny; }   // the face looks west, to the lawn
      R.box((a[0] + b[0]) / 2 + nx * .15, (a[1] + b[1]) / 2 + ny * .15, 0, l, .3, 7.6, Math.atan2(dy, dx), Lglass, Lroof);
      R.cyl(a[0] + nx * 2.4, a[1] + ny * 2.4, .75, 0, 7.6, 12, Lcol); }
    R.walls(K.offset(MAIN, -.25), 7.6, 8.4, R.L.paint('#9c5c46', .03), 7.6);

    /* ---------- the reception hall: a six-storey drum, its top sloping, a pale beam rising from it ---------- */
    var DC = [21, 77.1], DR = 12.3, H0 = 85 * FT, H1 = 100 * FT;
    var top = function (x, y) { return H0 + (H1 - H0) * Math.max(0, Math.min(1, (DC[1] + DR - y) / (2 * DR))); };
    R.prism(K.circle(DC[0], DC[1], DR, 40), 0, top, Lstone, { parapet: .8, roof: Lroof });
    // a tall slot of glass on its west side, and small square windows scattered up the drum
    for (var k = 0; k < 3; k++) { var ang = PI * (.86 + k * .045), px = DC[0] + Math.cos(ang) * (DR + .05), py = DC[1] + Math.sin(ang) * (DR + .05);
      R.box(px, py, .5, 1.3, .25, 15.5, ang + PI / 2, R.facade('glass', { H: 16, lit: .85, albedo: '#3a4656', coat: .4 }), Lroof); }
    var Lsq = R.facade('glass', { H: 3, lit: .7, albedo: '#2a3038', coat: .3 });
    for (k = 0; k < 26; k++) { var a2 = R.rand() * TAU, hh = 4 + R.rand() * 18; R.box(DC[0] + Math.cos(a2) * (DR + .06), DC[1] + Math.sin(a2) * (DR + .06), hh, .9, .15, .9, a2 + PI / 2, Lsq, Lsq); }
    // the beam: pale, square, rising from the drum's high south-west rim to 110 ft and beyond the wall
    R.member([DC[0] - 6, DC[1] - 9, H1 - 4], [DC[0] - 13, DC[1] - 17.5, 110 * FT + 2], 1.1, 1.1, Lpale, true);
    R.box(DC[0] - 9.5, DC[1] + 3, H0 + 1, 9, 1.2, 1.0, .3, Lpale, Lpale);   // the pale shade on the north-west rim (the picture)

    /* ---------- the wings and the low buildings round the lawn ---------- */
    piece([[10.3,113.2],[-0.8,92.3],[2.3,90.8],[5.2,88.9],[7.8,86.6],[10.1,84.0],[11.4,85.6],[14.4,88.0],[18.0,89.3],[21.9,89.6],[25.9,88.5],[29.4,86.1],[31.9,82.8],[32.8,80.9],[48.2,87.6],[60.6,67.3],[66.6,70.7],[55.3,89.3],[51.3,95.8],[39.3,115.6],[35.2,113.2],[28.7,123.8]], 50, .4);
    piece([[12.9,149.8],[11.1,150.9],[-4.4,141.8],[-9.1,151.4],[-42.1,129.9],[-44.8,127.6],[-41.6,111.6],[-38.3,94.5],[-33.8,95.0],[-28.4,95.1],[-22.2,94.6],[-16.9,93.8],[-11.7,92.4],[-6.6,90.7],[-1.8,88.5],[2.9,85.9],[7.4,82.9],[8.9,81.7],[10.1,84.0],[7.8,86.6],[2.3,90.8],[-0.8,92.3],[10.3,113.2],[28.7,123.8]], 25, .35);
    piece([[-9.5,136.5],[-26.8,126.2],[-18.5,112.6],[-1.7,123.6]], 40, .3);
    piece([[45.4,119.1],[39.3,115.6],[51.3,95.8],[56.8,100.4],[55.8,102.0]], 40, .3);
    piece([[51.4,122.5],[45.4,119.1],[55.8,102.0],[61.8,105.4]], 30, .3);
    piece([[56.8,100.4],[51.3,95.8],[55.3,89.3],[61.5,92.6]], 30, .3);
    piece([[78.8,77.8],[68.7,94.6],[62.5,91.0],[72.7,74.3]], 30, .3);
    piece([[72.6,74.1],[62.5,91.0],[61.5,92.6],[55.3,89.3],[66.6,70.7]], 40, .3);
    piece([[66.7,70.8],[60.6,67.3],[64.4,60.9],[70.6,64.4]], 30, .3);
    piece([[78.8,77.8],[72.7,74.3],[81.4,59.7],[75.5,56.3],[70.6,64.4],[64.4,61.0],[74.3,44.6],[82.1,49.1],[92.4,55.5]], 10, .3, { parapet: .6 });
    piece([[70.4,42.3],[63.6,38.4],[73.0,22.9],[42.2,4.5],[44.2,3.7],[47.9,2.7],[51.3,1.2],[83.6,20.5]], 40, .35);
    piece([[55.0,-1.0],[58.4,-3.6],[61.4,-6.7],[63.9,-10.1],[66.0,-13.9],[77.2,-7.2],[73.8,-1.5],[85.0,5.2],[81.6,10.9],[87.2,14.3],[83.6,20.5],[51.3,1.2]], 30, .35);

    /* ---------- the commission chambers: low red walls under saw-tooth glass roofs ---------- */
    var CH = O([[7.6,33.1],[-7.5,9.8],[0,-0.2],[3.7,2.4],[7.1,5.4],[10.0,8.8],[12.4,12.6],[14.4,16.7],[17.0,23.0],[19.0,29.4]]);
    R.prism(CH, 0, 35 * FT - 3.5, Lstone, { parapet: .6, roof: Lroof });
    (function () { var ax = [Math.cos(-.58), Math.sin(-.58)], c = K.centroid(CH), Lsaw = R.facade('glass', { H: 4, lit: .55, albedo: '#5c4a78', coat: .55, light: '#ffe6c8' });
      for (var j = -3; j <= 3; j++) { var cx = c[0] + ax[0] * j * 4.2, cy = c[1] + ax[1] * j * 4.2, rot = Math.atan2(ax[1], ax[0]) + PI / 2, y0 = 35 * FT - 3.5 + .6;
        var w = 14 - Math.abs(j) * 1.4, ca = Math.cos(rot), sa = Math.sin(rot), ux = Math.cos(rot - PI / 2), uy = Math.sin(rot - PI / 2);
        var A = [cx - ca * w / 2, cy - sa * w / 2], B = [cx + ca * w / 2, cy + sa * w / 2];
        // the sloping solid back and the near-vertical glass face of each tooth
        R.asRoof(function () { R.facePoly([[A, y0], [B, y0], [[B[0] + ux * 3.6, B[1] + uy * 3.6], y0 + 3.2], [[A[0] + ux * 3.6, A[1] + uy * 3.6], y0 + 3.2]], R.L.roof(.5), { toward: [-ux, -uy, 1] }); });
        R.facePoly([[[A[0] + ux * 3.6, A[1] + uy * 3.6], y0 + 3.2], [[B[0] + ux * 3.6, B[1] + uy * 3.6], y0 + 3.2], [[B[0] + ux * 4.0, B[1] + uy * 4.0], y0], [[A[0] + ux * 4.0, A[1] + uy * 4.0], y0]], Lsaw, { toward: [ux, uy, 0] }); } })();
    piece([[-0.8,35.8],[-13.7,18.1],[-7.5,9.8],[7.6,33.1]], 10, .5, { parapet: .5 });

    /* ---------- the pyramid (the cafeteria): red stone faces to a point at 12 m ---------- */
    (function () { var P = [[-106.1,103.3],[-80.3,75.8],[-50.4,99.5],[-78.2,128.7]], c = [-78.8, 101.8], hw = 3.2, hp = 12;
      R.walls(O(P), 0, hw, Lstone, 0);
      R.asRoof(function () { for (var j = 0; j < 4; j++) { var a = P[j], b = P[(j + 1) % 4]; R.facePoly([[a, hw], [b, hw], [c, hp]], R.L.stoneBlock('#c28a6c'), { from: [c[0], c[1], hw] }); } });
      for (var j = 0; j < 4; j++) { var a = P[j], b = P[(j + 1) % 4], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; R.box(m[0], m[1], 0, 10, .3, 2.6, Math.atan2(b[1] - a[1], b[0] - a[0]), Lglass, Lroof); } })();
    piece([[-44.1,124.6],[-49.5,123.1],[-55.4,121.2],[-61.3,119.1],[-66.6,116.8],[-62.8,112.7],[-57.6,107.2],[-53.0,108.8],[-48.7,110.0],[-44.4,111.1],[-41.6,111.6]], 15, .3, { parapet: .5 });

    /* ---------- the amphitheatre: the lawn falling to the stage, three rings of trees, the shaded arcade ---------- */
    var AC = [-31, 44], RL = 44;
    (function () { var n = 48, rings = 6;
      // the lawn falls about a metre from the arcade toward the stage on the east, clipped short of the building
      var pt = function (rr, a) { var x = AC[0] + Math.cos(a) * rr, y = AC[1] + Math.sin(a) * rr; return [Math.min(x, 10), y]; };
      R.surface(function (s, t) { var a = s * TAU, rr = .3 + (RL - .3) * t, p = pt(rr, a); return [p[0], p[1], .06 + 1.1 * Math.max(0, Math.min(1, (AC[0] + 12 - p[0]) / (RL + 12)))]; }, n, rings, R.L.grass('#55703e'), { from: [AC[0], AC[1], -10] }); })();
    R.cyl(AC[0] + 31, AC[1], 8.5, 0, .9, 28, R.L.paving('#c2b29c', 1.0), R.L.paving('#c8b8a2', 1.0));
    R.cyl(AC[0] + 31, AC[1], 10, 0, .45, 28, R.L.paving('#bfae98', 1.0), R.L.paving('#bfae98', 1.0));
    R.glow(AC[0] + 31, AC[1], 1.0, 12, 12, 0, '#ffe2bc', .25);
    // three rings of trees aligned with the arcade's columns
    for (var tr = 0; tr < 3; tr++) for (var ta = 108; ta <= 244; ta += 9) { var aa = ta * PI / 180, rr2 = RL + 1.5 + tr * 2.8 + (tr % 2) * .2; if (tr === 1 && (ta / 9) % 2) continue;
      R.tree(AC[0] + Math.cos(aa) * rr2, AC[1] + Math.sin(aa) * rr2, { h: 7 + R.rand() * 2, r: 2.4 }); }
    // the arcade: red columns under a flat roof round the west of the lawn (the city's 10 ft ring)
    (function () { var a0 = 103.7 * PI / 180, a1 = 247.2 * PI / 180, r0 = 52.2, r1 = 56.2, n = 36, ro = [], ri = [];
      for (var j = 0; j <= n; j++) { var a = a0 + (a1 - a0) * j / n; ro.push([AC[0] + Math.cos(a) * r1, AC[1] + Math.sin(a) * r1]); ri.push([AC[0] + Math.cos(a) * r0, AC[1] + Math.sin(a) * r0]);
        if (j % 2 === 0) R.cyl(AC[0] + Math.cos(a) * (r0 + 2), AC[1] + Math.sin(a) * (r0 + 2), .35, 0, 2.6, 8, Lcol); }
      var roof = O(ro.concat(ri.slice().reverse()));
      R.walls(roof, 2.6, 3.05, R.L.stoneBlock(RED2), 2.6); R.cap(roof, [], 3.05, Lroof); R.cap(roof, [], 2.6, R.L.paint('#7a4a38', .02), true);
      R.glowLine(ri.map(function (p) { return [p[0], p[1]]; }), 4, .3, '#ffd6a8', .18, false); })();

    var r = R.finish();
    r.masks = [K.circle(AC[0], AC[1], 58, 40), K.offset(O([[14.5,68.8],[11.1,74.1],[12.3,77.4],[1.2,86.7],[-13.1,93.6],[-28.6,95.5],[-37.9,94.5],[-40.7,111.3],[-56.4,107.0],[-50.5,100.3],[-60.6,94.4],[-65.0,95.8],[-75.3,86.7],[-74.9,82.2],[-81.9,73.4],[-109.0,104.2],[-78.0,130.8],[-66.1,117.4],[-56.2,121.7],[-43.0,125.3],[-44.2,131.3],[-10.1,151.3],[-3.5,140.2],[13.0,150.0],[35.8,111.4],[52.2,121.7],[62.6,104.2],[57.8,100.2],[62.9,91.8],[68.9,94.1],[92.0,54.7],[70.4,41.5],[86.3,14.2],[80.7,11.0],[84.1,5.3],[73.0,-1.1],[76.4,-6.8],[64.6,-14.1],[57.7,-3.7],[49.4,1.5],[44.4,3.6],[39.5,0.4],[20.0,12.7],[14.6,5.3],[9.7,0.3],[4.0,-4.0],[-11.5,19.6],[-0.1,36.5],[22.7,30.5],[24.3,40.3],[22.3,57.2],[15.4,57.0],[11.3,64.3]]), 1)];   // the amphitheatre and its arcade (the map data draws the arcade as buildings); OpenStreetMap relation 19293385 (outer way 226508856)
    if (/[?&]lmstatsF=1/.test(location.search)) console.log('LMSTATS L-county-government-center tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
