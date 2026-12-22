/* Landmark: the Regional Justice Center, 200 Lewis Avenue (Clark County's courts, opened 2005).
   Not a project: no dot, no card, never selected. Sources and every figure: models/notes-downtown-g.md, section Regional
   Justice Center. Shapes and heights: the City of Las Vegas open data layer "Downtown_Building_Heights" (service
   BuildingFootprints, layer 0, the pieces at 200 Lewis Ave, read 2026-12-21), traced in local metres (x east, y north) round
   lng -115.14634, lat 36.16658 with the map's own rule (89,900 m a degree east, 111,000 m a degree north), outlines thinned to
   within 0.4 m. The look: the builder's project page (Alpha Corporation, "Clark County Regional Justice Center", its pictures
   looked at 2026-12-21, not saved): a podium of red sandstone with punched windows; a glass entrance atrium under a broad flat
   canopy, reached by wide steps lined with palms; the court tower with a red stone tower of stacked bays on one side, a tall
   blank slab of pale grey stone, glass in white horizontal bands, a flat roof overhanging the glass, and a curved metal
   barrel roof on top. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-justice-center', {
  name: 'Regional Justice Center',
  lng: -115.14634, lat: 36.16658,
  clear: 22,
  rot: 0,
  note: 'Shapes and heights from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21, 200 Lewis ' +
    'Ave): the tower 245 ft (74.7 m) rising in two steps (255 and 285 ft) to the crown, which is drawn as the barrel roof the ' +
    'pictures show (crown 86.9 m); the red stone tower on its south-east side 270 ft, the grey slab 265 ft, small glass parts ' +
    '240 and 245 ft; the podium 80 ft (8 storeys in the data) and 60 ft parts; the atrium links 50 ft; a 30 ft part; the steps ' +
    'and the raised entrance plaza (0.5 to 5 ft). LERA (structural engineer) project page and the builder\'s page (read ' +
    '2026-12-21): a podium, a 17-storey court tower and a 4-storey atrium joining them. Look from the builder\'s project ' +
    'pictures (Alpha Corporation). Not used: an FAA obstacle of 417 ft (32-020222, study 2011) at a point on the podium, ' +
    'not this building (a crane stands in the builder\'s picture; what the record is was not found). ASSUMED: which faces ' +
    'carry the red bays and the grey slab beyond the one face pictured; floor bands every 4.4 m; the canopy\'s size; the ' +
    'number of palms; no name sign (none read in the pictures).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#a65a44', glass: '#4c6a7c', coat: .55, light: '#ffeeda', podium: '#9e5540' } });
    var O = function (r) { return K.orient(r, true); }, masks = [], PI = Math.PI;
    var RED = '#a85c45', Lwhite = R.L.paint('#e6e4de', .04), Lgrey = R.L.stoneBlock('#b9b6b0'), Lred = R.L.stoneBlock('#a35842');
    function M(r) { masks.push(K.offset(r, -1.2)); return r; }

    /* ---- the court tower: glass in white bands to 245 ft ---- */
    var TH = 245 * FT;
    var body = M(O([[32.3,20.2],[16.7,-14.8],[-0.4,-43.0],[-3.7,-47.4],[-37.3,-29.5],[-1.4,37.9]]));
    R.tower(body, TH, { facade: 'glass', albedo: '#4c6a7c', coat: .55, lit: .4, crown: 0, parapet: 0, plant: 0, roof: 'none', storey: 4, kind: 'office', light: '#ffeeda' });
    var bo = K.offset(body, -.2);
    for (var y = 4.4; y < TH - 1; y += 4.4) R.walls(bo, y - 1.1, y + .1, Lwhite, y - 1.1);
    R.cap(body, [], TH, R.L.roof(.3));
    // the flat roof overhanging the glass
    var ov = K.offset(body, -2.6); R.walls(ov, TH, TH + .9, Lwhite, TH); R.cap(ov, [], TH + .9, R.L.roof(.32)); R.cap(ov, [], TH, Lwhite, true);

    /* ---- the barrel roof: from the city's 255 ft step to its 285 ft crown, curved metal ---- */
    var A = [10.8, 22.0], B = [-16.0, -29.05], W = 29.5, Y0 = 255 * FT - 1.5, Y1 = 285 * FT;
    var ax = B[0] - A[0], ay = B[1] - A[1], al = Math.hypot(ax, ay), px = -ay / al, py = ax / al;
    var vault = function (s, t) { var u = (t - .5) * W, h = Y0 + (Y1 - Y0) * Math.sqrt(Math.max(0, 1 - 4 * (t - .5) * (t - .5))); return [A[0] + ax * s + px * u, A[1] + ay * s + py * u, h]; };
    R.surface(vault, 6, 14, R.L.shell('#c6cacf', .3, 2.4), { roof: true, from: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Y0] });
    // the vault's ends: glass lunettes, and the base walls up from the roof
    [0, 1].forEach(function (s) { var pts = []; for (var k = 0; k <= 14; k++) { var q = vault(s, k / 14); pts.push([[q[0], q[1]], q[2]]); }
      var far = vault(s === 0 ? 1 : 0, .5); R.facePoly(pts, R.facade('glass', { H: 10, lit: .5, albedo: '#5a7488', coat: .6, light: '#ffeeda' }), { from: [far[0], far[1], Y0 + 2] }); });
    var vb = [vault(0, 0), vault(1, 0), vault(1, 1), vault(0, 1)].map(function (q) { return [q[0], q[1]]; });
    R.walls(O(vb), TH, Y0, Lwhite, TH);

    /* ---- the red stone tower of stacked bays (270 ft), the grey stone slab (265 ft), small glass parts ---- */
    var rt = M(O([[14.1,-27.7],[19.9,-17.0],[31.0,-23.0],[25.3,-33.7]]));
    R.tower(rt, 270 * FT, { facade: 'stone', style: 1, albedo: RED, lit: .3, wash: .7, crown: 0, parapet: 1, plant: .3 });
    // its stacked bays: shallow boxes on the outer face every two storeys
    (function () { var a = rt[0], c = rt[1], best = 0; for (var i = 0; i < rt.length; i++) { var p = rt[i], q = rt[(i + 1) % rt.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (mx + my * .2 > best) { best = mx + my * .2; a = p; c = q; } }
      var dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, rot = Math.atan2(dy, dx);
      for (var yy = 26; yy < 80; yy += 8.8) R.box(a[0] + dx * .5 + nx * .8, a[1] + dy * .5 + ny * .8, yy, l * .7, 1.6, 4.8, rot, Lred, R.L.roof(.3)); })();
    var gs = M(O([[30.1,-20.1],[20.9,-15.1],[25.2,-7.1],[34.4,-12.1]]));
    R.fp(gs, { h: 265 * FT }); R.walls(gs, 0, 265 * FT, Lgrey, 0); R.cap(gs, [], 265 * FT, R.L.roof(.3));
    R.tower(M(O([[30.1,-20.1],[32.0,-21.1],[31.0,-23.0],[19.9,-17.0],[20.9,-15.1]])), 245 * FT, { facade: 'glass', albedo: '#4c6a7c', coat: .55, lit: .4, crown: 0, parapet: .6, plant: 0, storey: 4, kind: 'office' });
    R.tower(M(O([[21.5,-14.1],[18.9,-18.9],[15.4,-17.0],[18.0,-12.2]])), 240 * FT, { facade: 'glass', albedo: '#4c6a7c', coat: .55, lit: .4, crown: 0, parapet: .6, plant: 0, storey: 4, kind: 'office' });

    /* ---- the podium: red sandstone, punched windows (80 ft and 60 ft parts), the 30 ft part ---- */
    var pod = [
      [[[34.7,9.0],[59.7,-4.5],[28.6,-62.4],[2.9,-48.6],[14.1,-27.7],[25.3,-33.7],[32.0,-21.1],[30.1,-20.1],[34.4,-12.1],[25.2,-7.1],[34.1,9.3]], 80],
      [[[21.1,37.7],[32.9,31.4],[28.0,22.3],[1.1,36.6],[6.0,45.8]], 80],
      [[[4.6,49.3],[36.1,33.4],[29.8,21.5],[28.1,22.4],[32.9,31.4],[6.0,45.8],[1.1,36.6],[-1.4,37.9]], 60],
      [[[-41.4,-56.7],[-39.7,-53.5],[-47.8,-49.2],[-37.3,-29.5],[-7.9,-45.2],[-20.1,-68.1]], 60],
      [[[3.7,-69.9],[12.4,-53.7],[28.6,-62.4],[30.1,-59.6],[32.7,-61.0],[27.5,-70.7],[28.9,-71.4],[22.8,-82.7],[11.8,-76.7],[12.8,-74.8]], 60],
      [[[18.9,-18.9],[2.9,-48.6],[1.1,-47.6],[-9.7,-67.8],[-10.8,-67.3],[-4.9,-56.5],[-11.9,-52.7],[-7.9,-45.2],[-3.7,-47.4],[-0.4,-43.0],[15.4,-17.0]], 50],
      [[[2.9,-48.6],[12.4,-53.7],[3.7,-69.9],[-7.5,-63.8],[1.1,-47.6]], 30]
    ];
    pod.forEach(function (q) { var r = M(O(q[0])), H = q[1] * FT;
      R.tower(r, H, { facade: 'stone', style: 1, albedo: RED, lit: .34, wash: .6, crown: 0, parapet: 1, plant: .45, storey: 4, kind: 'office' });
      R.walls(K.offset(r, -.25), H - 1.2, H + .2, R.L.paint('#cfc9c0', .04), H - 1.2); });

    /* ---- the glass entrance atrium (50 ft) under its broad flat canopy, the tall glass wall (60 ft) ---- */
    var at = M(O([[38.2,17.0],[21.5,-14.1],[18.0,-12.2],[32.3,20.2]]));
    R.tower(at, 50 * FT, { facade: 'glass', albedo: '#5a7a8c', coat: .45, lit: .75, crown: 0, parapet: .6, plant: 0, light: '#ffeeda' });
    R.tower(M(O([[41.8,22.2],[34.7,9.0],[34.1,9.3],[40.7,21.7],[41.2,22.5]])), 60 * FT, { facade: 'glass', albedo: '#5a7a8c', coat: .45, lit: .8, crown: 0, parapet: .4, plant: 0, light: '#ffeeda' });
    // the canopy: a thin white slab out over the top of the steps on two slim columns, its soffit lit
    var cx = 44.5, cy = 9.5, crot = Math.atan2(22.2 - 9.0, 41.8 - 34.7);
    R.box(cx, cy, 13.2, 22, 12, .7, crot, Lwhite, Lwhite);
    R.box(cx, cy, 13.15, 21, 11, .05, crot, R.L.light('#fff0dc', .5), R.L.light('#fff0dc', .5), true);
    [[-8, 4.5], [8, 4.5]].forEach(function (o) { var c = Math.cos(crot), s = Math.sin(crot); R.cyl(cx + c * o[0] + s * o[1], cy + s * o[0] - c * o[1], .3, 0, 13.2, 8, Lwhite); });
    R.glow(cx, cy, .3, 14, 10, crot, '#ffe8c8', .35);

    /* ---- the raised plaza and the wide steps down to the street, rows of palms beside them ---- */
    var outer = O([[34.7,9.0],[41.8,22.2],[69.7,9.6],[61.5,-5.5],[55.4,-2.2]]);
    masks.push(K.offset(outer, -1));
    for (var k = 0; k < 10; k++) { var rr = K.offset(outer, k * .4); R.walls(rr, 0, (k + 1) * .152, R.L.mat('concrete'), 0); R.cap(rr, [], (k + 1) * .152, R.L.paving('#c9c1b3', .8)); }
    var PY = 1.52;
    [[38, 22, 64, 10.5], [36, 17.5, 61, 6.5]].forEach(function (ln) { for (var j = 0; j <= 6; j++) { var t = j / 6; R.palm(ln[0] + (ln[2] - ln[0]) * t + 6, ln[1] + (ln[3] - ln[1]) * t - 3, { h: 11, y0: PY }); } });
    R.glow(52, 7, PY + .3, 16, 9, crot, '#ffd8a8', .25);

    var r = R.finish();
    r.masks = masks;
    if (/[?&]lmstats=(1|g)\b/.test(location.search)) console.log('LMSTATS L-justice-center tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
