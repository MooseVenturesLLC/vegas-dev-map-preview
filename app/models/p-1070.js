/* Brightline West, Las Vegas station (id 1070), Transportation, Under Construction. Hero model (taken over from batch E).
   Research and every source: app/models/notes-hero.md, Brightline section. Pictures: _photos/1070/ and _photos/1070/research/.
   The block: I-15 on the west (x about -340), Las Vegas Boulevard on the east (x +368), Warm Springs Road on the north
   (y +315), Robindale Road on the south (y -493); local metres, x east, y north (from the street data, batch E).
   Finished (as designed by Grimshaw, renderings of 2023): one at-grade island platform beside I-15 under a long white
   branching canopy, two tracks and the approach south along the east side of the freeway, two sunken pavilions under
   rounded triangular roofs in a landscaped arroyo plaza, paired round solar shades, yellow totems, a drop-off loop, the
   parking garage on the north-east, a surface lot. Under construction (the live status), as the reports of September and
   October 2026 describe it: the garage stands as an unfinished concrete frame of four tiers with rebar out of its columns,
   idle since about spring 2026; the rest of the block is graded with its utility work done; steel girders and formwork
   lie stacked; the station, the platform and the track have not been started, so none of them is drawn.
   Picture switch: &hero1070=finished (or =uc) shows the other state in the live scene. */
(function () {
'use strict';
var PI = Math.PI, TAU = PI * 2;
VDMModels.define('1070', {
  name: 'Brightline High-Speed Rail',
  archetype: 'transport (high-speed rail station)',
  status: 'Under Construction',
  clear: 340,
  rot: 0,
  note: 'GRADE A (Grimshaw\'s published renderings of 2023 and the press pictures in _photos/1070/research). ' +
    'Brightline West Las Vegas station by Grimshaw, on the block between I-15, Las Vegas Boulevard, Warm Springs and ' +
    'Robindale roads. As designed: one at-grade island platform for two coupled trains (about 1,350 feet) beside I-15 under ' +
    'a white branching canopy, the station largely sunk into the ground so that its two rounded triangular roofs read ' +
    'above a planted arroyo plaza, round solar shades, yellow totems, a drop-off loop, a parking garage to the north-east. ' +
    'Under construction as reported in September and October 2026: the parking garage is an unfinished concrete frame, ' +
    'idle for months, the rest of the site graded with utility work complete; station, platform and track not started ' +
    '(financing pending). Assumed: the garage position and size (from the aerial rendering and press photographs), the ' +
    'pavilion and canopy sizes (scaled from the renderings), the finished garage height (seven storeys, the 2020 plans). Round of 2026-12-22: the arroyo\'s slopes ' +
    'redrawn from the aerial and entrance renderings as low stepped beds (1.1 and 2.2 m, rust stone faces) under dense ' +
    'desert planting on brown mulch, with paved paths and yellow escalator flights down to the plaza, instead of one ' +
    '4.2 m raised deck; the plaza islands planted densely; the plant counts and step heights are assumed. Round of 2026-12-23: the block lies on the ' +
    'land. The model lays its own bare ground over the whole block, the garden\'s outer side comes down to it as a planted bank, ' +
    'and the plaza, the drop-off loop, its road, the paths and the car park follow it; the access road and a footpath beside it ' +
    'now run through the garden to the plaza (assumed).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff2e2', material: { glass: '#4a5a66', coat: .3, light: '#fff2e2', stone: '#d9d4cb', podium: '#cfcac0' } });
    var uc = R.status === 'uc', lite = !!(K.cfg && K.cfg.lite), i, j, k;
    var qs = (window.location && window.location.search || '').match(/[?&]hero1070=(\w+)/); if (qs) uc = qs[1] === 'uc';
    var Lconc = R.L.mat('concrete'), Lyel = R.L.paint('#f2c418', .04), Lgold = R.L.paint('#b8935a', .03), Lwhite = R.L.paint('#ecebe6', .03);
    var SITE = [[-332, -488], [362, -488], [362, 308], [-332, 308]];

    /* ======================================== the parking garage (north-east) ===================================== */
    var GX = 175, GY = 205, GW = 210, GD = 105, LV = 3.4, gar = K.rect(GX, GY, GW, GD, 0);
    function garPt(u, v) { return [GX + u, GY + v]; }
    if (uc) {
      /* the frame as photographed in September 2026: slab on grade and three suspended decks, columns on a 9 m grid, edge
         beams, the top deck's west part still in formwork with its timber edge forms, column rebar standing out above, two
         stair and lift cores a level higher, orange edge barriers; nobody working */
      var decks = 3, topY = decks * LV;
      R.paving(gar, { y: .05, size: 3, color: '#a7a297', kerb: .2 });
      for (k = 1; k <= decks; k++) { var y = k * LV, part = k === decks ? K.rect(GX + GW * .02, GY, GW * .46, GD, 0) : gar;
        R.cap(K.offset(part, .02), [], y, R.L.paving(k === decks ? '#a29c90' : '#97928a', 9));
        R.cap(K.offset(part, .02), [], y - .45, R.L.concrete(.02, '#8e8a82'), true);
        R.walls(part, y - .45, y + .95, Lconc, y - .45);                                         // the upstand edge beams
        if (k === decks) R.walls(K.offset(part, -.25), y + .95, y + 2.0, R.L.paint('#d8682a', .04), y + .95); }
      // the west end of the top deck: shores and timber forms, not yet poured
      var fw = K.rect(GX - GW * .29, GY, GW * .14, GD, 0);
      R.walls(fw, topY - .45, topY + .8, R.L.timber('#8a6a4c', true), topY - .45);
      R.cap(K.offset(fw, .1), [], topY - .2, R.L.timber('#9a7a58'));
      for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) R.member([GX - GW * .35 + i * 5, GY - GD * .45 + j * 30, (decks - 1) * LV], [GX - GW * .35 + i * 5, GY - GD * .45 + j * 30, topY - .25], .12, .12, R.L.paint('#d4a020', .03));
      // columns: perimeter and interior grid, rebar out of the tops of the outer row
      for (var cu = -GW / 2 + 4.5; cu <= GW / 2 - 4.4; cu += 9) for (var cv = -GD / 2 + 4.5; cv <= GD / 2 - 4.4; cv += 9) {
        var edge = Math.abs(cu) > GW / 2 - 9 || Math.abs(cv) > GD / 2 - 9; if (!edge && ((cu / 9 | 0) + (cv / 9 | 0)) % 2) continue;
        var cp = garPt(cu, cv), onTop = cu > -GW * .36 && cu < GW * .25, ct = onTop ? topY : (decks - 1) * LV + 1.6; R.member([cp[0], cp[1], 0], [cp[0], cp[1], ct], .7, .7, Lconc);
        if (!onTop || edge) { topY = ct; for (var b = 0; b < 4; b++) R.member([cp[0] + (b % 2 - .5) * .4, cp[1] + (b > 1 ? .2 : -.2), topY], [cp[0] + (b % 2 - .5) * .4, cp[1] + (b > 1 ? .2 : -.2), topY + 2.6], .06, .06, R.L.paint('#5a3a26', .01));
          topY = decks * LV; } }
      // two cores a storey above the deck, with their rebar; the ramp slope inside
      [[-GW * .3, GD * .38], [GW * .36, -GD * .38]].forEach(function (c) { var p = garPt(c[0], c[1]);
        R.box(p[0], p[1], 0, 8, 6.5, topY + 4.2, 0, R.facade('plain', { H: topY + 4.2, albedo: '#a9a59c', color: '#000' }), Lconc);
        for (var b2 = 0; b2 < 8; b2++) R.member([p[0] - 3.6 + b2, p[1] + 3, topY + 4.2], [p[0] - 3.6 + b2, p[1] + 3, topY + 6.4], .05, .05, R.L.paint('#5a3a26', .01)); });
      var rp0 = garPt(-GW * .3, -GD * .2), rp1 = garPt(GW * .1, -GD * .2);
      R.facePoly([[[rp0[0], rp0[1] - 8], LV], [[rp1[0], rp1[1] - 8], 2 * LV], [[rp1[0], rp1[1] + 8], 2 * LV], [[rp0[0], rp0[1] + 8], LV]], Lconc);
      // a mobile light tower and a portable toilet by the garage, a stack of shoring frames
      R.floodlight(GX - GW / 2 - 14, GY - 30, { h: 9, aim: 0, k: .08 });
      R.box(GX - GW / 2 - 8, GY + 40, 0, 1.2, 1.2, 2.3, 0, R.L.paint('#2a5a9a', .03), R.L.paint('#2a5a9a', .03));
    } else {
      var gTop = 7 * LV;
      R.tower([0, 1, 2, 3].reduce(function (o, e) { var A = gar[e], B = gar[(e + 1) % 4]; for (var t = 0; t < 8; t++) o.push([A[0] + (B[0] - A[0]) * t / 8, A[1] + (B[1] - A[1]) * t / 8]); return o; }, []), gTop, { facade: 'parking', kind: 'parking', parapet: 1.1, crown: 0, plant: 0, roof: 'none' });
      R.cap(K.offset(gar, .45), [], gTop, R.L.decktop(K.mainDir(gar)));
      for (i = 0; i < 6; i++) for (j = 0; j < 2; j++) R.box(95 + i * 32, 185 + j * 40, gTop + 3.2, 26, 12, .35, 0, R.L.mat('steel'), R.L.solar());
      [[70, 160], [280, 250]].forEach(function (q) { R.tower(K.rect(q[0], q[1], 9, 14, 0), gTop + 4, { facade: 'glass', lit: .7, crown: 0, parapet: .6, plant: 0 }); });
      R.letters3D(GX + GW / 2, GY, gTop - 4.5, 3.2, 0, { name: 'brightline', style: 'painted', albedo: '#f2c418', depth: .3, out: .25 });
    }

    /* ======================================== under construction: the site ======================================== */
    if (uc) {
      // graded terraces in the desert's own tan, a few tones, the berms (windrows) the graders leave, compacted haul roads
      R.pad(K.orient(SITE, true), { color: '#b89670', feather: 10 });
      [[[-300, -150], [-20, -180], [40, 60], [-280, 100]], [[60, -420], [330, -420], [330, -150], [80, -120]], [[-300, -470], [20, -470], [0, -220], [-300, -200]]]
        .forEach(function (p, n) { R.pad(K.orient(p, true), { color: ['#c4a37a', '#a98a64', '#bc9a72'][n], feather: 16 }); });
      function berm(pts, w, h) { h *= .5; w *= 1.6; var L = R.L.concrete(.01, '#b4936c');
        R.surface(function (s, t) { var x = s * (pts.length - 1), m = Math.min(pts.length - 2, Math.floor(x)), f = x - m, a = pts[m], c = pts[m + 1];
          var dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, o = (t - .5) * w;
          return [a[0] + dx * f + nx * o, a[1] + dy * f + ny * o, h * Math.sin(PI * t)]; }, (pts.length - 1) * 8, 4, L, { from: [pts[0][0], pts[0][1], -50] }); }
      berm([[-320, -160], [-120, -190], [40, -170], [140, -120]], 6, 1.3);
      berm([[-310, 120], [-150, 110], [0, 140]], 5, 1.0);
      berm([[90, -440], [220, -400], [330, -380]], 6, 1.2);
      var Lhaul = R.L.concrete(.01, '#8e7556');
      [[[350, -60], [200, -40], [60, -80], [-100, -60], [-260, -40]], [[60, -80], [20, -240], [-60, -380], [-200, -440]], [[200, -40], [190, 120], [175, 150]],
        [[-100, -60], [-150, 80], [-250, 150]]].forEach(function (p) { R.ribbon(p, 9, .08, Lhaul); R.ribbon(R.sidePts(p, 2.4), .6, .1, R.L.concrete(.01, '#6e5a44')); R.ribbon(R.sidePts(p, -2.4), .6, .1, R.L.concrete(.01, '#6e5a44')); });
      // the storm drain and sewer work along the Boulevard, done: a backfilled strip, manholes, a culvert headwall
      R.ribbon([[340, -480], [340, 300]], 6, .07, R.L.concrete(.01, '#9a8466'));
      for (i = 0; i < 9; i++) R.cyl(340, -460 + i * 90, .8, 0, .15, 10, R.L.mat('steel'), R.L.paint('#3a3a3c', .02));
      R.box(345, -470, 0, 12, 2, 1.6, PI / 2, Lconc, Lconc);
      // the power line across the site on wooden poles (the October 2025 drone picture)
      var prev = null; for (i = 0; i < 10; i++) { var py = -460 + i * 82, px = 300 - i * 3, ph = 12;
        R.cyl(px, py, .18, 0, ph, 6, R.L.timber('#6a5040')); R.box(px, py, ph - 1, 3.2, .2, .2, 0, R.L.timber('#6a5040'), R.L.timber('#6a5040'));
        if (prev) [-1.4, 1.4].forEach(function (o) { R.member([prev[0] + o, prev[1], ph - .8], [px + o, py, ph - .8], .03, .03, R.L.paint('#2a2a2a', .01)); });
        prev = [px, py]; }
      // the laydown south of the garage: red plate girders on timber dunnage (the September 2026 photograph), formwork and rebar
      for (i = 0; i < 10; i++) { var gy = 128 - (i % 5) * 4.2, gx = 110 + Math.floor(i / 5) * 34;
        R.box(gx, gy, .3, 26, .5, 1.8, 0, R.L.paint('#8a2e24', .03), R.L.paint('#8a2e24', .03));
        R.box(gx - 10, gy, 0, .3, 1.6, .3, 0, R.L.timber('#8a6a4c'), R.L.timber('#8a6a4c')); R.box(gx + 10, gy, 0, .3, 1.6, .3, 0, R.L.timber('#8a6a4c'), R.L.timber('#8a6a4c')); }
      for (i = 0; i < 8; i++) R.box(200 + (i % 4) * 7, 120 - Math.floor(i / 4) * 5, 0, 5.4, 2.4, 1.2 + (i % 3) * .5, 0, R.L.timber('#9a7a58'), R.L.timber('#a88860'));
      for (i = 0; i < 4; i++) R.box(240, 126 - i * 2, 0, 12, 1.2, .6, 0, R.L.paint('#5a3a26', .01), R.L.paint('#5a3a26', .01));
      R.hoarding([[96, 108], [262, 108], [262, 140], [96, 140]], { h: 1.9, spacing: 0, glow: false, color: '#8a8e92' });
      // the contractor's compound by Warm Springs: cabins two high with lit windows, a car park of pickups, a fence
      for (i = 0; i < 10; i++) { var cx = -60 + (i % 5) * 13, cy = 280 - Math.floor(i / 5) * 9, lv = i % 5 === 4 ? 1 : 2;
        for (var l = 0; l < lv; l++) { R.box(cx, cy, l * 2.9, 12, 3.2, 2.8, 0, R.facade('plain', { H: 2.8, albedo: '#d8d4ca', color: '#ffd9a8' }), R.L.roof(.6));
          R.box(cx, cy - 1.62, l * 2.9 + 1.1, 8, .05, .9, 0, R.L.light('#ffe2bc', .55)); } }
      var pk = ['#e8e8e4', '#2a2c30', '#8a8c90', '#c8c8c4', '#5a1e1a', '#e8e8e4', '#3a4a6a', '#d0d0cc'];
      for (i = 0; i < 8; i++) R.box(10 + i * 3.4, 262, 0, 2.1, 5.6, 1.8, PI / 2, R.L.paint(pk[i], .03), R.L.paint(pk[i], .03));
      R.walls([[-80, 245], [50, 245], [50, 300], [-80, 300]].concat([[-80, 245]]).slice(0, 4), 0, 2, R.L.mesh('#a8acb0', .7, .06), 0);
      // a few machines parked idle in a row, a water truck, light towers at the compound and the gate
      [['loader', 70, 250, PI / 2], ['excavator', 84, 250, PI / 2], ['roller', 96, 252, PI / 2], ['truck', 110, 252, PI / 2]].forEach(function (q) { R.machine(q[0], q[1], q[2], q[3]); });
      R.floodlight(-90, 270, { h: 9, aim: 0, k: .08 }); R.floodlight(350, 130, { h: 9, aim: PI, k: .08 });
      // stockpiles of fill
      [[-40, -300, 14], [120, -300, 10], [-220, 40, 9], [260, -250, 12]].forEach(function (s) { R.lathe(s[0], s[1], [[s[2], .05], [s[2] * .55, s[2] * .22], [.5, s[2] * .3]], 14, R.L.concrete(.01, '#b8966c')); });
      // the fence: screened panels along the Boulevard and Warm Springs, chain link on the freeway side
      R.hoarding([[358, -484], [358, 304], [-328, 304]], { open: true, h: 2.2, spacing: 0, glow: false, color: '#2a3442' });
      R.walls([[-328, 304], [-328, -484], [358, -484]], 0, 2, R.L.mesh('#a8acb0', .75, .06), 0, 0, true);
      R.walls([[358, -484], [-328, -484], [-328, 304]], 0, 2, R.L.mesh('#a8acb0', .75, .06), 0, 0, true);
      R.site(SITE, { feather: 14 });
    }

    /* ======================================== the finished station ================================================ */
    if (!uc) {
      /* rounded triangle (the roofs in the aerial): a triangle of circumradius r with corners rounded */
      function blob(cx, cy, r, rot, kk) { var rc = r * (kk == null ? .3 : kk * 2), ri = r - rc, o = [];
        for (var v = 0; v < 3; v++) { var av = rot + v * 2 * PI / 3, vx = cx + Math.cos(av) * ri, vy = cy + Math.sin(av) * ri;
          for (var a = 0; a <= 8; a++) { var t = av - PI / 3 + a / 8 * 2 * PI / 3; o.push([vx + Math.cos(t) * rc, vy + Math.sin(t) * rc]); } }
        return o; }
      var pavA = { x: -95, y: -30, r: 36, rot: -PI / 2 }, pavB = { x: -190, y: 40, r: 27, rot: PI / 2 };
      /* ---- lying on the land. The placer (modules/devmodels.js, seat) moves every point lower than half a metre to the land under
         it, but only at its corners: a long flat piece spans the dips between them. So every low piece is cut along the squares
         of the elevation data itself (one zoom 13 pixel, about 15.4 m; the land is straight between their lines), and long low
         walls and strips get a point every 12 m. Low = under LOW metres; roofs and floors above it are drawn as before. ---- */
      var LAT = 36.054091, LNG = -115.176529, N13 = 2097152, CW = 360 / N13 * 111320 * Math.cos(LAT * PI / 180), LOW = 2.6;
      var gx0 = (LNG + 180) / 360 * N13 - .5, gy0 = (1 - Math.log(Math.tan(LAT * PI / 180) + 1 / Math.cos(LAT * PI / 180)) / PI) / 2 * N13 - .5, FX = gx0 - Math.floor(gx0), FY = gy0 - Math.floor(gy0);
      function gX(i) { return (i - FX) * CW; } function gY(j) { return (j + FY) * CW; }   // the lines of the squares, local metres
      function cutHalf(q, a, v, sg) { var o = []; for (var m = 0; m < q.length; m++) { var A = q[m], B = q[(m + 1) % q.length], da = (A[a] - v) * sg, db = (B[a] - v) * sg;
        if (da >= 0) o.push(A); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { var f = da / (da - db); o.push([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]); } } return o; }
      function lay(ring, holes, y, L) { var M = R.M; K.triangulate(ring, holes || []).forEach(function (t) {
        var xs = t.map(function (p) { return p[0]; }), ys = t.map(function (p) { return p[1]; });
        var i0 = Math.floor(Math.min.apply(null, xs) / CW + FX), i1 = Math.ceil(Math.max.apply(null, xs) / CW + FX), j0 = Math.floor(Math.min.apply(null, ys) / CW - FY), j1 = Math.ceil(Math.max.apply(null, ys) / CW - FY);
        for (var a = i0; a < i1; a++) { var col = cutHalf(cutHalf(t, 0, gX(a), 1), 0, gX(a + 1), -1); if (col.length < 3) continue;
          for (var b = j0; b < j1; b++) { var q = K.clean(cutHalf(cutHalf(col, 1, gY(b), 1), 1, gY(b + 1), -1)); if (!q) continue;
            var id = q.map(function (p) { return M.v(p[0], y, p[1], 0, 1, 0, p[0], p[1], L); }); for (var m = 1; m + 1 < id.length; m++) M.tri(id[0], id[m], id[m + 1], 0, 1, 0); } } }); }
      function dens(pts, closed, st) { var o = [], n = pts.length; for (var m = 0; m < (closed ? n : n - 1); m++) { var A = pts[m], B = pts[(m + 1) % n], c = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / (st || 12)));
        for (var t = 0; t < c; t++) o.push([A[0] + (B[0] - A[0]) * t / c, A[1] + (B[1] - A[1]) * t / c]); } if (!closed) o.push(pts[n - 1]); return o; }
      var cap0 = R.cap, walls0 = R.walls, ribbon0 = R.ribbon, band0 = R.band;
      R.cap = function (ring, holes, y, L, down) { if (down || y > LOW) cap0(ring, holes, y, L, down); else lay(ring, holes, y, L); };
      R.walls = function (ring, y0, y1, L, vB, u0, open) { return walls0(y0 > .5 || y1 > LOW ? ring : dens(ring, !open), y0, y1, L, vB, u0, open); };
      R.ribbon = function (pts, w, h, L, o) { return ribbon0(typeof h === 'number' && h <= LOW ? dens(pts, false) : pts, w, h, L, o); };
      R.band = function (ra, rb, ya, yb, L, m) { if (ya > LOW || yb > LOW) return band0(ra, rb, ya, yb, L, m); var a = [], b = [], n = ra.length;
        for (var e = 0; e < n; e++) { var f = (e + 1) % n, c = Math.max(1, Math.ceil(Math.hypot(ra[f][0] - ra[e][0], ra[f][1] - ra[e][1]) / 12));
          for (var t = 0; t < c; t++) { a.push([ra[e][0] + (ra[f][0] - ra[e][0]) * t / c, ra[e][1] + (ra[f][1] - ra[e][1]) * t / c]); b.push([rb[e][0] + (rb[f][0] - rb[e][0]) * t / c, rb[e][1] + (rb[f][1] - rb[e][1]) * t / c]); } }
        return band0(a, b, ya, yb, L, m); };
      var plaza = [[-260, -140], [-20, -150], [10, -60], [-40, 60], [-150, 110], [-250, 90]];
      R.paving(K.orient(plaza, true), { color: '#c4baa8', size: 1.2 });
      // planted islands in the plaza (the rendering's desert gardens): low stone kerbs, gravel, shrubs and small trees
      [[-200, -100, 30, 14, .4], [-120, -110, 26, 12, -.2], [-40, -90, 22, 12, .9], [-230, 20, 18, 26, .1], [-140, 70, 30, 12, -.5], [-60, 60, 18, 16, .3],
        [-20, -20, 16, 24, 1.2], [-170, -30, 14, 10, .7], [-250, -110, 18, 12, .2], [-90, -150, 24, 8, 0]].forEach(function (b) {
        var bed = K.rect(b[0], b[1], b[2], b[3], b[4]); R.walls(bed, 0, .6, R.L.stoneBlock('#8a6248'), 0); R.cap(bed, [], .6, R.L.concrete(.01, '#6c5c48'));
        for (var t = 0; t < 22; t++) { var tx3 = b[0] + (R.rand() - .5) * b[2] * .85, ty3 = b[1] + (R.rand() - .5) * b[3] * .85;
          if (t % 4 === 0) R.tree(tx3, ty3, { h: 4 + R.rand() * 3, r: 1.8 + R.rand() * 1.4, y0: .6, color: ['#4f5f34', '#5a6b3a', '#66703f', '#47562f'][t % 4] });
          else R.lathe(tx3, ty3, [[.8, .6], [1.1, 1.1], [.05, 1.8 + R.rand()]], 4, R.L.leaf(['#4f5f34', '#5a6b3a', '#66703f', '#76784a'][t % 4]), R.rand() * TAU); } });
      /* the arroyo's planted slopes (the aerial and entrance renderings): not one raised deck but low stepped beds rising
         away from the sunken plaza, each step faced in rust stone, the tops dense desert planting on red-brown mulch (shrubs,
         grasses, small trees), cut by pale paved paths and yellow escalator flights down to the plaza */
      var GI = [[-260, -140], [-20, -150], [10, -60], [-40, 60], [-150, 110]], GO = [[-270, -205], [60, -230], [80, -40], [40, 120], [-120, 180]];   // the garden's side toward the plaza, and its outer side
      function mix(A, B, t) { return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; }
      // the beds, each from the plaza's edge (two points) to the outer edge (two points); the first is parted where the access road passes
      var beds = [[GI[0], mix(GI[0], GI[1], .229), mix(GO[0], GO[1], .1606), GO[0]], [mix(GI[0], GI[1], .3208), GI[1], GO[1], mix(GO[0], GO[1], .2273)],
        [GI[1], GI[2], GO[2], GO[1]], [GI[2], GI[3], GO[3], GO[2]], [GI[3], GI[4], GO[4], GO[3]]];
      var ends = [[0, 0], [0, 1], [1, 0], [4, 1]];   // the sides of a bed that stand open: [bed, 0 its first side | 1 its second]
      var Lrust = R.L.stoneBlock('#8a6248'), Lmulch = R.L.concrete(.01, '#665a48'), Lmulch2 = R.L.concrete(.01, '#74644e'), shrubC = ['#4f5f34', '#5a6b3a', '#66703f', '#47562f', '#76784a'];
      var BT = 1.1, BW = 11;   // the bed's height over the land and the width of the bank that brings its outer side down to the land
      // a small desert tree with fewer sides than the kit's
      function dtree(x, y, h, r, y0, c) { R.cyl(x, y, .16 * h / 7, y0, y0 + h * .5, 3, R.L.paint('#4a3a2c', .01)); R.lathe(x, y, [[r * .35, y0 + h * .36], [r, y0 + h * .62], [r * .6, y0 + h * .9], [.05, y0 + h]], 6, R.L.leaf(c), R.rand() * TAU); }
      function shrub(x, y, y0, h, r, c) { R.lathe(x, y, [[r * .8, y0], [r, y0 + h * .4], [.05, y0 + h]], 4, R.L.leaf(c), R.rand() * TAU); }
      beds.forEach(function (q, n) { var la = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), lb = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]);
        var ma = mix(q[3], q[0], BW / la), mb = mix(q[2], q[1], BW / lb), top = K.orient([q[0], q[1], mb, ma], true), c0 = K.centroid(top), all = K.orient(q, true);
        R.cap(top, [], BT, Lmulch2);
        R.walls([q[1], q[0]], -.3, BT, Lrust, 0, 0, true);                                       // the stone face toward the plaza
        R.surface(function (s, t) { var A = mix(q[3], q[2], s), B = mix(ma, mb, s), P = mix(A, B, t); return [P[0], P[1], -.3 + (BT + .3) * t]; }, Math.ceil(Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]) / 12), 2, Lmulch2, { from: [c0[0], c0[1], -60] });   // the bank
        // a second step 1.1 m higher, pulled toward the far side, away from the plaza (not on the small bed west of the road)
        var r1 = n ? top.map(function (p) { return [c0[0] + (p[0] - c0[0]) * .66 + (c0[0] - pavA.x) * .05, c0[1] + (p[1] - c0[1]) * .66 + (c0[1] - pavA.y) * .05]; }) : null;
        if (r1) { R.walls(r1, BT - .2, 2 * BT, Lrust, BT - .2); R.cap(r1, [], 2 * BT, Lmulch); }
        var bb = K.obb(all), many = n ? 180 : 32;
        for (var t = 0; t < many; t++) { var tx2 = bb.cx + (R.rand() - .5) * bb.w * .96, ty2 = bb.cy + (R.rand() - .5) * bb.d * .96; if (!K.inRing([tx2, ty2], all)) continue;
          var y0 = r1 && K.inRing([tx2, ty2], r1) ? 2 * BT : K.inRing([tx2, ty2], top) ? BT : .3, c = shrubC[t % 5];
          if (t % 10 === 0) dtree(tx2, ty2, 4.5 + R.rand() * 3, 2.4 + R.rand() * 1.6, y0, c);
          else shrub(tx2, ty2, y0, 1.0 + R.rand() * 1.4, .9 + R.rand() * 1.0, c); }
        if (!n) return;
        // a paved path up through the slope and a yellow escalator flight at its foot
        var m = mix(q[0], q[1], .5), far = mix(m, c0, 1.35), dir = Math.atan2(far[1] - m[1], far[0] - m[0]);
        R.ribbon([m, far], 5, 2 * BT + .05, R.L.paving('#cfc6b4', .6));
        R.box(m[0] + Math.cos(dir) * 4, m[1] + Math.sin(dir) * 4, 0, 9, 5.4, 2.2, dir, Lyel, R.L.paint('#d8d2c4', .03)); });
      ends.forEach(function (e) { var q = beds[e[0]], I = e[1] ? q[1] : q[0], O = e[1] ? q[2] : q[3], l = Math.hypot(O[0] - I[0], O[1] - I[1]), n = Math.ceil((l - BW) / 12), c = K.centroid(q), prev = null;
        for (var t = 0; t <= n + 1; t++) { var P = t > n ? O : mix(I, O, (l - BW) / l * t / n), h = t > n ? -.28 : BT; if (prev) R.facePoly([[prev[0], -.3], [P, -.3], [P, h], [prev[0], prev[1]]], Lrust, { from: [c[0], c[1], .4] }); prev = [P, h]; } });
      // the pavilions: continuous glazing under rounded triangular roofs; a slightly domed metal top, a white edge, a timber
      // soffit, a skylight; gold columns; yellow escalator portals
      [pavA, pavB].forEach(function (p, n) {
        var hall = blob(p.x, p.y, p.r * .74, p.rot, .12), roof = blob(p.x, p.y, p.r, p.rot), rY = n ? 8.6 : 9.6;
        R.walls(hall, 0, rY, R.facade('glass', { H: rY, lit: .8, albedo: '#5a6a76', coat: .35, light: '#fff0dc' }), 0);
        R.cap(roof, [], rY, R.L.timber('#a87a52'), true);
        R.walls(roof, rY, rY + 1.1, Lwhite, rY);
        R.surface(function (s, t) { var m = s * roof.length, a = Math.floor(m) % roof.length, f = m - Math.floor(m), q0 = roof[a], q1 = roof[(a + 1) % roof.length];
          var e = [q0[0] + (q1[0] - q0[0]) * f, q0[1] + (q1[1] - q0[1]) * f], sc = 1 - t * .82; return [p.x + (e[0] - p.x) * sc, p.y + (e[1] - p.y) * sc, rY + 1.1 + 1.6 * Math.sin(t * PI / 2)]; },
          roof.length, 4, R.L.shell('#50555e', .02, 2.4), { roof: true, from: [p.x, p.y, -100] });
        R.cap(K.circle(p.x, p.y, p.r * .17, 18), [], rY + 2.75, R.L.glassRoof('#ffe6c4', .35));
        hall.forEach(function (q, m) { if (m % 4) return; R.member([q[0], q[1], 0], [q[0], q[1], rY], .35, .35, Lgold); });
        var ex = p.x + Math.cos(p.rot + PI) * p.r * .8, ey = p.y + Math.sin(p.rot + PI) * p.r * .8;
        R.box(ex, ey, 0, 14, 1.2, 4.2, p.rot + PI / 2, Lyel, Lyel);
      });
      // the name over the entrance, raised letters as on the entrance rendering
      R.letters3D(pavA.x + pavA.r * .62, pavA.y, 5.2, 2.4, PI / 2, { name: 'brightline', style: 'lit', color: '#fff6e8', k: 1.3, depth: .3, out: .4 });
      // paired round solar shades on gold stems
      var shades = [[-150, -100], [-200, -60], [-120, 60], [-40, -110], [-230, -10], [-60, 30], [20, -120], [-280, -150], [70, 40], [-10, 90], [-90, -150], [40, -20]];
      shades.forEach(function (s, n) { var a = R.rand() * PI, d = 4.6;
        [[s[0] + Math.cos(a) * d, s[1] + Math.sin(a) * d, 5.2], [s[0] - Math.cos(a) * d, s[1] - Math.sin(a) * d, 4.2]].forEach(function (c) {
          var top = (n % 3 === 0) ? 9.5 : 7.5;
          R.cyl(c[0], c[1], .35, 0, top - 1.2, 8, Lgold);
          R.lathe(c[0], c[1], [[.4, top - 1.4], [c[2], top - .1], [c[2], top]], 16, Lgold);
          R.cap(K.circle(c[0], c[1], c[2], 16), [], top + .01, R.L.solar()); }); });
      // yellow totems with the name running up them
      [[-20, -170], [-200, 130], [60, 80], [-300, -60]].forEach(function (t) { R.box(t[0], t[1], 0, 4, 1.4, 16, PI / 2, Lyel, Lyel);
        R.sign(t[0] + .72, t[1], 3, 12, 2.6, PI / 2, { name: 'brightline', mixed: true, style: 'painted', albedo: '#f4f2ec', turn: 90 }); });
      // the rest of the block: desert planting on gravel, paths
      for (i = 0; i < 90; i++) { var lx = -320 + R.rand() * 660, ly = -470 + R.rand() * 600; if (lx < 40 && ly > -160 && ly < 120) continue; if (lx > 60 && ly > 140) continue; if (lx < -270) continue;
        if (Math.hypot(lx + 220, (ly + 300) * 1.3) < 58 || (lx < -178 && ly > -345 && ly < -140)) continue;   // off the loop and its road
        dtree(lx, ly, 3 + R.rand() * 4, 1.5 + R.rand() * 1.5, 0, R.rand() < .5 ? '#6a7044' : '#7c7a4e'); }
      R.ribbon([[-207, -262], [-186, -143]], 4, .12, R.L.paving('#c8bfae', .6));   // the footpath, beside the access road
      // the drop-off loop in the south-west, a bus lane, the surface car park north of the plaza with shade canopies
      var loop = []; for (i = 0; i <= 32; i++) { var a2 = i / 32 * TAU; loop.push([-220 + Math.cos(a2) * 46, -300 + Math.sin(a2) * 34]); }
      R.road(loop, 10, { lanes: 0 }); R.grass(K.circle(-220, -300, 36, 24).map(function (p) { return [p[0], -300 + (p[1] + 300) * .72]; }), [], .12, '#5f6440');
      R.road([[-220, -266], [-197, -143.5]], 10, { lanes: 2 });
      R.parkingLot([[-150, 150], [50, 150], [50, 290], [-150, 290]], { lamp: 34 });
      for (i = 0; i < 4; i++) R.box(-50, 172 + i * 34, 4, 180, 8, .3, 0, R.L.mat('steel'), R.L.solar());

      /* the platform beside I-15: one island at grade, two tracks, the white branching canopy with a timber soffit, two
         coupled trains, the overhead line; the tracks run on south beside the freeway to the end of the block */
      var PX = -296, Y0 = -330, Y1 = 82, cH = 8.5;
      R.paving([[PX - 5.5, Y0], [PX + 5.5, Y0], [PX + 5.5, Y1], [PX - 5.5, Y1]], { y: 1.1, size: .6, color: '#c8c2b6' });
      R.walls(K.rect(PX, (Y0 + Y1) / 2, 11, Y1 - Y0, 0), 0, 1.15, Lconc, 0);
      R.ribbon([[PX - 5.1, Y0], [PX - 5.1, Y1]], .5, 1.2, Lyel); R.ribbon([[PX + 5.1, Y0], [PX + 5.1, Y1]], .5, 1.2, Lyel);
      [-1, 1].forEach(function (sd) { R.track([[PX + sd * 8, -488], [PX + sd * 8, Y1 + 12]], { y: .15 }); R.box(PX + sd * 8, Y1 + 13, 0, 3.6, 1, 1.2, 0, R.L.paint('#c8281c', .03), R.L.paint('#c8281c', .03)); });
      for (var cy2 = Y0 + 9; cy2 < Y1; cy2 += 18) {   // branching columns: a trunk and four arms to the canopy
        R.cyl(PX, cy2, .42, 1.1, 5.2, 10, Lwhite);
        [[-3.6, -4], [3.6, -4], [-3.6, 4], [3.6, 4]].forEach(function (a) { R.member([PX, cy2, 5.2], [PX + a[0], cy2 + a[1], cH - .3], .28, .28, Lwhite); }); }
      R.asRoof(function () { R.box(PX, (Y0 + Y1) / 2, cH, 26, Y1 - Y0 + 6, .5, 0, Lwhite, R.L.tile('#d6d6d2', 1, .04)); });
      for (var rb = Y0 - 2; rb <= Y1 + 2; rb += 9) R.box(PX, rb, cH + .5, 26, .5, .35, 0, Lwhite, Lwhite);
      R.box(PX, (Y0 + Y1) / 2, cH + .5, 3, Y1 - Y0, .12, 0, R.L.glassRoof('#fff2dc', .3), R.L.glassRoof('#fff2dc', .3));
      R.cap(K.rect(PX, (Y0 + Y1) / 2, 25.6, Y1 - Y0 + 5.6, 0), [], cH - .02, R.L.timber('#a87a52'), true);
      R.box(PX, (Y0 + Y1) / 2, cH - .1, 1.2, Y1 - Y0, .06, 0, R.L.light('#fff4e6', 1.0));
      [[-1, -120], [1, -40], [0, 0]].forEach(function (h) { if (h[0] === 0) return; R.box(PX, h[1], 1.15, 4, 12, 3.4, 0, R.facade('glass', { H: 3.4, lit: .8, albedo: '#5a6a76' }), R.L.roof(.3)); });
      for (var my = -480; my < Y1; my += 50) [-1, 1].forEach(function (sd) { var mx = PX + sd * 14; R.cyl(mx, my, .2, 0, 8.4, 6, R.L.mat('steel'));
        R.member([mx, my, 8], [PX + sd * 8, my, 8], .1, .1, R.L.mat('steel')); });
      [-1, 1].forEach(function (sd) { R.member([PX + sd * 8, -480, 7.4], [PX + sd * 8, Y1, 7.4], .04, .04, R.L.paint('#3a3a3a', .01)); });
      // the trains: white with a dark nose and yellow sweep (the livery picture); one at each platform edge
      [[-1, -320], [1, -250]].forEach(function (t, n) { var tx = PX + t[0] * 8, Lb = R.L.paint('#efefea', .04);
        for (i = 0; i < 8; i++) { var c0 = t[1] + 13 + i * 26.4; R.box(tx, c0, .9, 3.0, 25.6, 3.6, 0, Lb, R.L.paint('#d4d4d2', .03));
          R.box(tx, c0, 1.1, 3.04, 25, .45, 0, Lyel, Lyel); [-1, 1].forEach(function (sd) { R.box(tx + sd * 1.52, c0, 2.6, .04, 22, .9, 0, R.L.light('#fff0dc', .5)); }); }
        R.box(tx, t[1] + 1.5, .9, 2.9, 3, 3.2, 0, R.L.paint('#1a1c22', .03), R.L.paint('#1a1c22', .03)); });
      /* the block's bare ground. The map draws its own land 4 m lower inside a model's cleared site (modules/farview.worker.js: "the
         far view's ground sinks under the model's own surfaces"), so whatever lay on the land here hung 4 m in the air. This is the
         model's own surface: one square of the elevation data at a time, a little under everything else, its edge going down under
         the streets round the block. Tone: the land's, read from the map's picture of this site, softly mottled. */
      var cover = [K.orient(plaza, true), K.offset(gar, 6), [[-146, 154], [46, 154], [46, 286], [-146, 286]]].concat(beds.map(function (q) { return K.orient(q, true); }));
      function covered(p) { for (var m = 0; m < cover.length; m++) if (K.inRing(p, cover[m])) return true; return false; }
      var Lland = R.L.paving('#97806c', .2), X0 = SITE[0][0], Y0s = SITE[0][1], X1 = SITE[2][0], Y1s = SITE[2][1], gi, gj, vid = {};
      function low(x, y) { var e = Math.min(x - X0, X1 - x, y - Y0s, Y1s - y); return e < 24 ? -.32 : -.1; }
      function soil(x, y) { var n = .5 * Math.sin(x * .021 + 1.3 * Math.sin(y * .013)) + .32 * Math.sin(y * .037 + 1.1 * Math.sin(x * .017 + 2)) + .22 * Math.sin((x + y) * .061 + .7), k = 1 + .075 * n + .05 * (R.rand() - .5);
        return Object.assign({}, Lland, { ar: Math.min(1, Lland.ar * k), ag: Math.min(1, Lland.ag * k), ab: Math.min(1, Lland.ab * (k + .02 * n)) }); }
      function corner(a, b) { var key = a + ',' + b; if (vid[key]) return vid[key]; var x = Math.max(X0, Math.min(X1, gX(a))), y = Math.max(Y0s, Math.min(Y1s, gY(b)));
        return (vid[key] = [R.M.v(x, low(x, y), y, 0, 1, 0, x, y, soil(x, y)), x, y]); }
      var ga0 = Math.floor(X0 / CW + FX), ga1 = Math.ceil(X1 / CW + FX), gb0 = Math.floor(Y0s / CW - FY), gb1 = Math.ceil(Y1s / CW - FY);
      // east of the garden nothing but trees stands on it, so there it is laid in squares twice as wide (the seam shares its corners)
      var gs = Math.ceil(100 / CW + FX);
      for (gi = gs; gi < ga1; gi += 2) for (gj = gb0; gj < gb1; gj += 2) { var e0 = Math.min(gi + 2, ga1), e1 = Math.min(gj + 2, gb1);
        if (covered([gX(gi), gY(gj)]) && covered([gX(e0), gY(gj)]) && covered([gX(e0), gY(e1)]) && covered([gX(gi), gY(e1)])) continue;
        var f4 = [corner(gi, gj), corner(e0, gj), corner(e0, e1), corner(gi, e1)].concat(gi === gs && e1 - gj > 1 ? [corner(gi, gj + 1)] : []).map(function (c) { return c[0]; });
        R.M.tri(f4[0], f4[1], f4[2], 0, 1, 0); if (f4.length < 5) R.M.tri(f4[0], f4[2], f4[3], 0, 1, 0); else { R.M.tri(f4[4], f4[2], f4[3], 0, 1, 0); R.M.tri(f4[0], f4[2], f4[4], 0, 1, 0); } }
      for (gi = ga0; gi < gs; gi++) for (gj = gb0; gj < gb1; gj++) { var cx0 = Math.max(X0, gX(gi)), cx1 = Math.min(X1, gX(gi + 1)), cy0 = Math.max(Y0s, gY(gj)), cyy = Math.min(Y1s, gY(gj + 1));
        if (covered([cx0, cy0]) && covered([cx1, cy0]) && covered([cx1, cyy]) && covered([cx0, cyy]) && covered([(cx0 + cx1) / 2, (cy0 + cyy) / 2])) continue;
        R.M.quad(corner(gi, gj)[0], corner(gi + 1, gj)[0], corner(gi + 1, gj + 1)[0], corner(gi, gj + 1)[0], 0, 1, 0); }
      var rim = dens(K.orient(SITE, true), true, 24), rimO = K.offset(rim, -9);
      band0(rimO, rim, -4.6, -.34, Lland);
      // grain and patches over it: the kit's soft ground tint, in squares of about 31 m
      var tint = new THREE.Color('#a48a70').convertSRGBToLinear(), G2 = R.G;
      for (gi = ga0 + 1; gi < ga1 - 2; gi += 2) for (gj = gb0 + 1; gj < gb1 - 2; gj += 2) { if (covered([gX(gi + 1), gY(gj + 1)])) continue; var i4 = [[0, 0], [2, 0], [2, 2], [0, 2]].map(function (d) {
          G2.p.push(gX(gi + d[0]), .12, -gY(gj + d[1])); G2.g.push(tint.r, tint.g, tint.b, .34); G2.q.push(0, 0); G2.m.push(1); return G2.cnt++; }); G2.i.push(i4[0], i4[1], i4[2], i4[0], i4[2], i4[3]); }
      R.cap = cap0; R.walls = walls0; R.ribbon = ribbon0; R.band = band0;
      R.site(dens(SITE, true, 24), { pad: false });
    }

    var r = R.finish();
    r.masks = [SITE];
    r.bounds.h = Math.max(r.bounds.h, uc ? 20 : 26);
    return r;
  }
});
})();
