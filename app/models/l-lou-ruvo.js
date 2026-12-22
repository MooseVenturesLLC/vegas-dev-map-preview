/* Landmark: Cleveland Clinic Lou Ruvo Center for Brain Health and its Keep Memory Alive Event Center, 888 West Bonneville
   Avenue (opened 2010). Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-downtown-f.md, section The Lou Ruvo Center.
   - Shapes and heights: the City of Las Vegas open data layer "Downtown_Building_Heights" (service BuildingFootprints,
     layer 0, the pieces on parcel 13933610024, read 2026-12-21), traced in local metres (x east, y north) round lng
     -115.1547, lat 36.1672 with the map's own rule (89,900 m a degree east, 111,000 m a degree north); feet x .3048. Two
     pieces carry "6 storeys, 7 ft" (a fault of the layer): the clinic's body is taken at 6 x 3.66 m, the hall's core at 24 m.
   - The building's own facts (Keep Memory Alive Event Center, kmaeventcenterlasvegas.com (its page about the building; the page's address carries the architect's name, left out here),
     read 2026-12-21): "18,000 stainless steel shingles", "199 windows, and no two are alike in size or shape", a "75-foot
     tall ceiling", 68,000 sq ft.
   - The look: published pictures (the event center's own page; a university art history site's photographs of 2009 to
     2012, homepages.bluffton.edu; the Commons aerial of the Clark County Government Center, 2010s): the event hall a
     crumpled mass of brushed stainless steel with punched windows of every size, the clinic a white block of stacked boxes
     stepping back with blue glass between them, and between the two a tall white steel grid (the trellis) over the courtyard. */
(function () {
'use strict';
var FT = .3048, ST = 3.66;
VDMModels.define('L-lou-ruvo', {
  name: 'Cleveland Clinic Lou Ruvo Center for Brain Health',
  category: 'Tourism',
  lng: -115.1547, lat: 36.1672,
  clear: 14,
  rot: 0,
  note: 'Pieces and heights from the City of Las Vegas layer Downtown_Building_Heights (parcel 13933610024, read 2026-12-21): ' +
    'the event hall\'s steel forms at 20 to 85 ft, the trellis 85 ft, the clinic stepping 20, 40, 50 and 60 ft on its north ' +
    'face round a 6-storey body. 18,000 stainless steel shingles, 199 windows no two alike, a 75 ft ceiling (the event ' +
    'center\'s own fact page). Look from published pictures. ASSUMED: which pieces are steel and which white (from the ' +
    'pictures\' viewpoints: steel to the west and south-west, white to the north and east); the clinic body at 6 x 3.66 m ' +
    'and the hall core at 24 m (the layer says 7 ft); the bulge and lean of each steel form; where the windows fall; the ' +
    'grid of the trellis at 3.2 m; the courtyard paving and planting.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#ebe9e4', glass: '#5f7c94', coat: .55, light: '#ffe8c8', podium: '#e6e4de' } });
    var O = function (r) { return K.orient(r, true); }, PI = Math.PI, TAU = PI * 2;
    var Lsteel = R.L.shell('#9da3aa', .08, 1.1), Lsteel2 = R.L.shell('#8f959c', .08, 0.9), Lwhite = R.L.paint('#e9e7e2', .03), Lgrid = R.L.paint('#ecebe6', .04);
    var Lwin = R.facade('glass', { H: 30, lit: .75, albedo: '#4c5a66', coat: .55, light: '#ffe2b8' });

    /* ---------- the event hall: each of the city's steel pieces as a crumpled skin (bulging, leaning, its top rolling) ---------- */
    function smooth(r, n) {   // resample a ring to n points spread by length
      var L = 0, seg = [], i; for (i = 0; i < r.length; i++) { var a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(l); L += l; }
      var out = []; for (var k = 0; k < n; k++) { var d = k / n * L, j = 0; while (d > seg[j] && j < seg.length - 1) { d -= seg[j]; j++; }
        var p = r[j], q = r[(j + 1) % r.length], t = seg[j] ? d / seg[j] : 0; out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      return out; }
    function blob(r, H, o) {
      o = o || {}; var ring = O(r), n = Math.max(16, Math.min(40, Math.round(K.area(ring) / 6))), P = smooth(ring, n), c = K.centroid(ring);
      var ph1 = R.rand() * TAU, ph2 = R.rand() * TAU, bul = o.bulge == null ? 1.6 : o.bulge, lean = o.lean == null ? 1.2 : o.lean, roll = o.roll == null ? .18 : o.roll;
      var top = function (s) { return H * (1 - roll * .5 + roll * .5 * Math.sin(s * TAU * 2 + ph1)) ; };
      var at = function (s, t) { var f = s * n, i = Math.floor(f) % n, u = f - Math.floor(f), a = P[i], b = P[(i + 1) % n], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
        // a draped sheet: nearly upright at the foot, leaning out more and more toward a rolled lip, the lip waving round the form
        var dx = x - c[0], dy = y - c[1], dl = Math.hypot(dx, dy) || 1, w2 = .55 + .45 * Math.sin(s * TAU * 3 + ph2), out = bul * .35 * Math.sin(PI * t) + (lean + bul) * Math.pow(t, 2.2) * w2 - .6 * t * (1 - w2);
        return [x + dx / dl * out, y + dy / dl * out, t * top(s)]; };
      R.asRoof(function () { R.surface(at, n * 2, 8, o.look || Lsteel, { from: [c[0], c[1], H * .4] }); });
      // the roof: a fan from a raised middle to the rolling top edge
      var mid = [c[0], c[1], H * (.78 - roll * .2)];
      R.asRoof(function () { for (var k = 0; k < n * 2; k++) { var p = at(k / (n * 2), 1), q = at((k + 1) / (n * 2), 1);
        R.facePoly([[[mid[0], mid[1]], mid[2]], [[p[0], p[1]], p[2]], [[q[0], q[1]], q[2]]], o.roofLook || Lsteel2); } });
      // windows: dark glass cut into the skin, every size, a few per face (199 in all, none alike)
      var nw = o.windows == null ? Math.round(n * H / 11) : o.windows;
      for (var w = 0; w < nw; w++) { var s = R.rand(), t = .12 + R.rand() * .7, ww = 1.2 + R.rand() * 2.4, wh = 1.0 + R.rand() * 1.6;
        var p0 = at(s, t), ps = at(s + .004, t), pt = at(s, Math.min(1, t + .03)), ux = ps[0] - p0[0], uy = ps[1] - p0[1], ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
        var vx = pt[0] - p0[0], vy = pt[1] - p0[1], vh = pt[2] - p0[2], vl = Math.hypot(vx, vy, vh) || 1; vx /= vl; vy /= vl; vh /= vl;
        var nx = uy, ny = -ux, tw = (R.rand() - .5) * .5, cw = Math.cos(tw), sw = Math.sin(tw);
        var Ux = ux * cw + vx * sw, Uy = uy * cw + vy * sw, Uh = vh * sw, Vx = -ux * sw + vx * cw, Vy = -uy * sw + vy * cw, Vh = vh * cw;
        var q = function (a, b) { return [[p0[0] + Ux * a + Vx * b + nx * .12, p0[1] + Uy * a + Vy * b + ny * .12], p0[2] + Uh * a + Vh * b]; };
        R.facePoly([q(-ww / 2, -wh / 2), q(ww / 2, -wh / 2), q(ww / 2, wh / 2), q(-ww / 2, wh / 2)], Lwin, { toward: [nx, ny, 0] }); }
    }
    var STEEL = [
      [[[-2.6,5.0],[-8.4,0.1],[-1.4,-10.5],[6.1,-5.1]], 85, { bulge: 2.4, lean: 2.6, roll: .3 }],
      [[[-11.3,-15.4],[-10.1,-20.4],[-10.6,-23.7],[-7.1,-25.5],[-0.7,-24.0],[-1.2,-22.4],[0.2,-19.5],[2.2,-16.5],[3.2,-13.1],[2.9,-9.5],[2.4,-7.8],[-1.4,-10.5],[-4.1,-6.4],[-6.5,-9.9],[-8.4,-12.7]], 24 / FT, { bulge: 1.6, lean: 1.4 }],
      [[[-2.6,5.0],[3.2,-1.7],[3.4,0],[-4.6,9.2],[-16.5,15.2],[-18.2,11.5],[-21.7,7.7],[-20.5,0.1],[-21.4,-2.5],[-24.7,-3.3],[-25.3,-4.4],[-21.8,-6.5],[-22.9,-8.2],[-14.9,-7.4],[-15.7,-4.9],[-14.7,0.1],[-11.9,2.9],[-8.2,3.9],[-4.0,3.8]], 50, { bulge: 2.0, lean: 1.8, roll: .25 }],
      [[[-8.2,3.9],[-11.9,2.9],[-14.7,0.1],[-15.8,-3.6],[-14.9,-7.4],[-4.1,-6.4],[-8.4,0.1],[-4.0,3.8]], 60, { bulge: 1.2 }],
      [[[-12.6,-12.5],[-21.9,-15.8],[-21.3,-18.2],[-19.3,-21.2],[-14.6,-19.8],[-10.7,-16.8],[-11.5,-15.2]], 60, { bulge: 1.4, lean: 2.0 }],
      [[[-15.8,-20.3],[-19.3,-21.2],[-21.9,-15.8],[-13.4,-12.1],[-14.8,-7.4],[-22.9,-8.2],[-25.4,-12.1],[-25.5,-17.8],[-18.3,-26.2],[-14.6,-23.4],[-13.4,-20.1]], 50, { bulge: 2.2, lean: 1.6 }],
      [[[-10.4,-14.9],[-8.1,-12.0],[-4.1,-6.4],[-14.8,-7.4],[-13.4,-12.1],[-11.0,-15.1]], 40, { bulge: .8 }],
      [[[2.1,-23.3],[6.5,-24.6],[11.0,-20.8],[13.9,-16.4],[8.5,-14.2],[15.8,-3.9],[12.5,1.5],[7.2,-4.3],[3.4,0],[6.1,-5.1],[2.4,-7.8],[3.2,-13.1],[1.4,-18.1],[-1.1,-21.8]], 50, { bulge: 2.2, lean: 2.2, roll: .28 }],
      [[[1.2,10.1],[-6.1,21.5],[-12.4,18.3],[7.2,-4.4],[12.5,1.4]], 50, { bulge: 1.8, lean: 1.5 }],
      [[[-21.7,7.7],[-20.1,11.7],[-16.5,15.2],[-4.6,9.2],[-12.6,18.4],[-20.9,22.6],[-25.3,14.0],[-27.9,9.1]], 40, { bulge: 1.6, lean: 1.6 }],
      [[[-28.7,9.3],[-28.3,5.2],[-29.3,-0.7],[-24.0,-1.7],[-24.7,-3.3],[-21.4,-2.5],[-20.5,0.1],[-21.7,7.7]], 50, { bulge: 1.4, lean: 2.2, roll: .3 }],
      [[[-28.3,5.2],[-28.7,9.3],[-25.3,14.0],[-30.2,16.9],[-34.4,8.8],[-30.8,6.1]], 20, { bulge: 1.0, windows: 2 }],
      [[[-15.8,-29.1],[-10.6,-23.7],[-10.1,-20.3],[-10.7,-16.8],[-14.1,-19.5],[-14.6,-23.4],[-17.2,-25.8],[-18.3,-26.2]], 20, { bulge: .8, windows: 2 }]
    ];
    STEEL.forEach(function (p) { blob(p[0], p[1] * FT, p[2]); });

    /* ---------- the clinic: a white block of stacked boxes stepping back on its north face, blue glass between ---------- */
    var BODY = O([[-4.4,42.2],[-7.3,42.9],[-11.7,29.3],[-5.6,28.6],[4.7,24.6],[7.2,28.4],[12.3,25.6],[7.6,17.0],[3.7,14.1],[2.8,12.4],[3.7,10.2],[8.7,6.1],[10.6,5.0],[13.7,4.7],[15.4,6.1],[16.1,11.7],[18.9,18.0],[31.0,10.5],[29.8,8.6],[32.5,5.8],[41.4,18.0],[38.9,20.1],[37.7,19.6],[32.2,24.6],[31.4,24.2],[24.7,28.8],[24.8,29.5],[20.0,31.9],[18.9,31.4],[16.5,32.7],[8.4,36.4],[8.4,37.2],[5.6,38.7],[4.1,37.6],[-3.7,41.1]]);
    var HB = 6 * ST;
    R.tower(BODY, HB, { facade: 'stone', style: 2, albedo: '#ebe9e4', lit: .4, wash: .7, crown: 0, parapet: .8, plant: .5, light: '#fff0dc' });
    // the steps of the north face (the city's 20, 40, 50 and 60 ft bands), white
    [[[[-10.5,48.6],[-15.6,29.7],[-14.4,29.6],[-9.8,46.9],[-2.6,45.2],[-1.9,44.0],[3.8,41.8],[4.8,41.3],[5.7,42.7],[11.3,39.3],[11.1,38.1],[18.9,34.7],[19.1,35.7],[27.2,31.4],[27.4,30.0],[32.2,27.5],[32.9,28.2],[35.0,26.8],[34.9,25.8],[37.4,23.5],[37.8,24.1],[43.3,20.0],[45.7,17.9],[34.1,4.1],[34.6,3.6],[46.4,17.2],[47.1,18.0],[43.5,20.7],[35.8,26.3],[36.3,27.6],[32.5,29.5],[32.3,28.4],[28.5,30.2],[28.8,31.4],[18.5,36.7],[18.4,35.9],[12.5,38.2],[12.8,39.8],[5.2,44.4],[4.6,43.0],[-0.8,45.1],[-1.1,46.8]], 20],
     [[[34.1,4.1],[45.7,17.9],[43.3,20.0],[37.8,24.1],[37.4,23.5],[34.9,25.8],[35.0,26.8],[32.9,28.2],[32.2,27.5],[27.4,30.0],[27.2,31.4],[19.1,35.7],[18.9,34.7],[11.1,38.1],[11.3,39.3],[5.7,42.7],[4.8,41.3],[3.8,41.8],[-1.9,44.0],[-2.6,45.2],[-9.8,46.9],[-14.4,29.6],[-13.3,29.4],[-8.7,45.3],[-3.6,44.3],[-2.5,43.0],[4.7,40.0],[5.8,41.2],[10.1,38.7],[10.2,37.7],[18.8,33.7],[19.6,34.5],[26.5,31.1],[26.8,29.6],[32.0,26.5],[33.1,27.2],[34.5,26.5],[34.2,25.3],[37.5,22.4],[38.0,23.2],[44.5,18.1],[33.7,4.5]], 40],
     [[[33.7,4.5],[44.5,18.1],[38.0,23.2],[37.5,22.4],[34.2,25.3],[34.5,26.5],[33.1,27.2],[32.0,26.5],[26.8,29.6],[26.5,31.1],[19.6,34.5],[18.8,33.7],[10.2,37.7],[10.1,38.7],[5.8,41.2],[4.7,40.0],[-2.5,43.0],[-3.6,44.3],[-8.7,45.3],[-13.3,29.4],[-12.3,29.3],[-7.9,44.2],[-4.2,43.2],[-3.1,42.1],[4.2,39.2],[4.7,38.9],[6.1,40.3],[9.3,38.1],[9.4,37.0],[18.8,32.5],[20.0,33.3],[25.7,30.5],[26.2,28.6],[31.6,25.3],[32.1,25.7],[36.6,21.9],[37.7,20.9],[38.5,21.8],[42.9,18.0],[33.2,5.0]], 50],
     [[[-7.9,44.2],[-12.3,29.3],[-11.7,29.3],[-7.3,42.9],[-4.4,42.2],[-3.7,41.1],[4.1,37.6],[5.6,38.7],[8.4,37.2],[8.4,36.4],[16.5,32.7],[18.9,31.4],[20.0,31.9],[24.8,29.5],[24.7,28.8],[31.4,24.2],[32.2,24.6],[37.7,19.6],[38.9,20.1],[41.4,18.0],[32.5,5.8],[33.2,5.0],[42.3,17.2],[42.9,18.0],[38.5,21.8],[37.7,20.9],[36.6,21.9],[32.1,25.7],[31.6,25.3],[26.2,28.6],[25.7,30.5],[20.0,33.3],[18.8,32.5],[9.4,37.0],[9.3,38.1],[6.1,40.3],[4.7,38.9],[4.2,39.2],[-3.1,42.1],[-4.2,43.2]], 60]
    ].forEach(function (b) { var ring = O(b[0]); R.prism(ring, 0, b[1] * FT, R.facade('stone', { H: b[1] * FT, albedo: '#ebe9e4', lit: 'blank', wash: .7 }), { roof: R.L.paint('#d6d4ce', .02) }); });
    // the stacked boxes: along the north face, each storey a run of white boxes and blue glass bays, stepping back as it rises
    var NF = [[-12.9, 47.6], [-1.5, 45.4], [5, 43.2], [11.6, 39.6], [19, 36.1], [27.6, 31.8], [33.4, 28.9], [37.6, 25.2], [44.4, 19.8]];
    var Lbox = R.facade('stone', { H: 22, albedo: '#efede8', lit: 'blank', wash: .8 }), Lbay = R.facade('glass', { H: 22, lit: .55, albedo: '#5f7f9c', coat: .6, light: '#ffeccc' });
    for (var lv = 0; lv < 6; lv++) { var y0 = lv * ST, inset = lv * .9;
      for (var e = 0; e < NF.length - 1; e++) { var a = NF[e], b = NF[e + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = uy, ny = -ux, rot = Math.atan2(dy, dx), t = 0;
        while (t < l - 1) { var glass = R.rand() < .45, w = Math.min(l - t, glass ? 2.4 + R.rand() * 2.2 : 3 + R.rand() * 3), dep = glass ? .6 : 1.1 + R.rand() * .8, cx = a[0] + ux * (t + w / 2) - nx * inset + nx * dep / 2, cy = a[1] + uy * (t + w / 2) - ny * inset + ny * dep / 2;
          R.box(cx, cy, y0 + (glass ? .3 : 0), w, dep, glass ? ST - .5 : ST + (R.rand() < .3 ? 1.2 : 0), rot, glass ? Lbay : Lbox, R.L.paint('#dcdad4', .02)); t += w; } } }
    // the white block east of the hall, under the trellis, with the clinic's name
    var WB = O([[14.4,3.9],[12.4,1.7],[15.8,-3.9],[8.5,-14.2],[13.9,-16.4],[21.0,-19.2],[24.0,-14.0],[29.7,-16.4],[34.5,-5.3],[21.6,0.3]]);
    R.tower(WB, 60 * FT, { facade: 'stone', style: 2, albedo: '#ebe9e4', lit: .3, wash: .7, crown: 0, parapet: .8, plant: .4, light: '#fff0dc' });
    R.sign(27.5, -16.3, 4.2, 9, 1.0, Math.atan2(-16.4 + 14.0, 29.7 - 24.0), { name: 'Cleveland Clinic', style: 'painted', albedo: '#2a3a5a', mixed: true, out: .1 });

    /* ---------- the trellis: a white steel grid, 85 ft, over the courtyard between the clinic and the hall ---------- */
    var TR = [[-5.6, 28.6], [4.7, 24.6], [7.2, 28.4], [12.3, 25.6], [7.6, 17.0], [3.7, 14.1], [2.8, 12.4], [3.7, 10.2], [8.7, 6.1], [12.4, 1.7], [14.4, 3.9], [21.6, 0.3], [21.7, 4.1], [28.1, 1.1], [30.1, -0.7], [34.6, 3.6], [29.8, 8.6], [31.0, 10.5], [18.9, 18.0], [16.1, 11.7], [15.4, 6.1], [13.7, 4.7], [10.6, 5.0], [8.7, 6.1]];
    var HT = 85 * FT, GS = 3.2;
    // its outer grid walls: on the long edges facing the hall, the street and the courtyard
    var WALLS = [[[-6.2, 21.6], [1.1, 10.3], [12.4, 1.7]], [[14.4, 3.9], [21.6, 0.3], [28.1, 1.1], [34.6, 3.6]], [[31.0, 10.5], [18.9, 18.0], [12.3, 25.6], [7.2, 28.4]]];
    WALLS.forEach(function (pl) { for (var i = 0; i < pl.length - 1; i++) { var a = pl[i], b = pl[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), k = Math.max(1, Math.round(l / GS)), j, h;
      for (j = 0; j <= k; j++) { var x = a[0] + dx * j / k, y = a[1] + dy * j / k; R.member([x, y, 0], [x, y, HT], .45, .45, Lgrid, false); }
      for (h = GS * 2; h <= HT + .1; h += GS) R.member([a[0], a[1], h], [b[0], b[1], h], .4, .55, Lgrid, false); } });
    // its roof grid, a lattice of beams over the courtyard
    var tc = [14, 10], tr = 15;
    for (var gx = -tr; gx <= tr; gx += GS) R.member([tc[0] + gx, tc[1] - tr, HT], [tc[0] + gx, tc[1] + tr, HT], .4, .7, Lgrid, false);
    for (var gy = -tr; gy <= tr; gy += GS) R.member([tc[0] - tr, tc[1] + gy, HT], [tc[0] + tr, tc[1] + gy, HT], .4, .7, Lgrid, false);
    void TR;
    // the courtyard under it: pale paving, a few trees, light
    R.paving(O([[3.7, 10.2], [8.7, 6.1], [13.7, 4.7], [15.4, 6.1], [16.1, 11.7], [18.9, 18.0], [12.3, 25.6], [7.2, 28.4], [4.7, 24.6], [7.6, 17.0], [3.7, 14.1]]), { color: '#cfc9be', size: 1.0 });
    R.tree(10, 15, { h: 7, r: 2.6 }); R.tree(13.5, 9, { h: 6, r: 2.2 });
    R.glow(12, 14, .3, 12, 12, 0, '#ffe0b8', .22);

    /* ---------- the walks: palms on Bonneville and Grand Central, light at the doors ---------- */
    R.treeRow([[-30, -24], [24, -26]], 9, 'palm', { inset: 4 });
    R.treeRow([[-38, -8], [-36, 18]], 9, 'palm', { inset: -3 });
    R.glow(-5, -30, .3, 22, 7, 0, '#ffd8a8', .2);

    var r = R.finish();
    r.masks = [K.offset(O([[-23.0,-2.3],[-27.1,-13.3],[-25.2,-20.0],[-19.5,-26.3],[-14.2,-28.5],[-9.5,-24.6],[-6.3,-26.3],[2.8,-22.8],[6.1,-24.5],[8.2,-22.2],[10.8,-21.3],[13.5,-16.8],[21.2,-20.6],[29.3,-4.4],[27.0,-3.5],[32.4,2.9],[32.4,4.6],[45.3,17.6],[39.5,24.2],[38.9,23.4],[34.4,27.1],[34.8,28.1],[18.5,37.2],[18.1,36.1],[9.7,39.4],[10.8,40.7],[5.8,44.4],[4.5,43.4],[-10.4,47.4],[-15.1,30.9],[-16.6,28.3],[-7.5,24.4],[-5.9,20.5],[-11.7,17.9],[-20.9,22.0],[-24.7,15.2],[-29.8,17.7],[-33.6,9.8],[-29.2,7.7],[-31.7,-0.4]]), 1)];   // OpenStreetMap way 484153262
    if (/[?&]lmstatsF=1/.test(location.search)) console.log('LMSTATS L-lou-ruvo tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
