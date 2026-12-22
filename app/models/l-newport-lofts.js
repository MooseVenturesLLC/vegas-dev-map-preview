/* Landmark: Newport Lofts, 200 Hoover Avenue at South Casino Center Boulevard (a condominium tower of 2006 in the Arts
   District): a square white tower with stacked balconies, six garage levels wrapped in a perforated stainless screen over
   a glazed ground floor, a rounded rooftop level and the arched running-track canopy that juts out over the top.
   Not a project: no dot, no card, never selected. Placed by modules/landmarks.js.
   Drawn in the downtown street grid (x along Fremont Street's line, 27.6 degrees south of east; y at right angles) round
   lng -115.1497, lat 36.1615 with the map's own rule (89,900 m a degree east, 111,000 m a degree north), turned onto the
   map with rot -27.6. Outlines: the City of Las Vegas open data layer Downtown_Building_Heights (parcel 13934412000).
   Sources (each read 2026-12-22) and what is assumed: models/notes-downtown-x.md, section "Newport Lofts". */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-newport-lofts', {
  name: 'Newport Lofts',
  archetype: 'landmark: a residential tower over a screened garage, an arched canopy on the roof',
  lng: -115.1497, lat: 36.1615,
  clear: 6,
  rot: -27.6,
  note: 'Name and place from OpenStreetMap (way 226572663, "Newport Lofts", 200 Hoover Ave / S Casino Center Blvd, height 102, ' +
    'read 2026-12-22); NOT 600 S Las Vegas Blvd, as an earlier note guessed. Outline and heights from the City of Las Vegas ' +
    'open data layer Downtown_Building_Heights (parcel 13934412000, condominiums, read 2026-12-22): the square tower 280 ft ' +
    '(85.3 m, 28 storeys in the data) with one cut corner, a rounded rooftop part 295 ft (89.9 m). The top at 102 m (335 ft) ' +
    'from OpenStreetMap\'s height and the structural engineer\'s figure as search summaries give it (its page did not open). ' +
    'Search summaries of the trade press (not opened): six storeys of enclosed parking over the ground-floor lobby and shops, ' +
    'wrapped in a perforated stainless-steel screen; a rooftop framed by a running track jutting out over the lip of the ' +
    'tower. The look from two Wikimedia Commons pictures (Newport Lofts (2020).jpg; Newport Lofts, Las Vegas.jpg, 2006), ' +
    'looked at, not kept: a white tower, small punched windows, stacks of balconies with glass rails at the corners and in ' +
    'the faces, a grey screened base, the rounded rooftop level with a glass rail, and the thin white arched canopy on posts ' +
    'above it, wider than the tower. ASSUMED: the storey heights (ground 5 m, garage 3 m, homes 3.15 m); where the balcony ' +
    'stacks stand on faces no picture shows; the canopy\'s plan (a rounded ring about 4 m wide, reaching 3 m past the tower ' +
    'on two sides), its rise toward its ends and its posts. No name sign (none in the pictures).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#e4e2dc', glass: '#3c5266', coat: .5, light: '#ffe6c8', podium: '#cfcac0' } });
    var O = function (r) { return K.orient(r, true); }, masks = [], PI = Math.PI;
    var H = 280 * FT, HT = 295 * FT, G = 5.0, PK = G + 6 * 3.0;
    var SQ = O([[-17.8, 22.9], [22.6, 22.4], [22.1, -18.7], [-15.9, -18.2], [-18.2, -15.3]]);
    R.fp(SQ, { h: H, kind: 'hotel' }); masks.push(SQ);

    /* ---- the ground floor (glass, lit), the garage behind its stainless screen ---- */
    var gi = K.offset(SQ, 1.2);
    R.walls(gi, 0, G, R.facade('glass', { H: G, lit: .8, albedo: '#33414e', coat: .35, light: '#ffe6c8' }), 0);
    R.cap(SQ, [], G, R.L.concrete(.02, '#cfcac0'), true);
    R.walls(SQ, G, G + .5, R.L.concrete(.02, '#d8d4cc'), G);
    R.walls(K.offset(SQ, .8), G + .5, PK, R.L.paint('#3a3c40', .01), G);
    R.walls(SQ, G + .5, PK, R.L.mesh('#b9bdc2', .4, .09), G);
    for (var y = G + 3; y < PK; y += 3) R.walls(K.offset(SQ, .6), y - .3, y, R.L.concrete(.02, '#9a9893'), y - .3);
    R.walls(SQ, PK - .4, PK, R.L.concrete(.02, '#e0ddd6'), PK - .4);

    /* ---- the homes: white walls, punched windows; balconies stacked at the corners and in the faces ---- */
    R.walls(SQ, PK, H, R.facade('stone', { H: H - PK, lit: .38, albedo: '#e4e2dc', wash: .5, storey: 3.15 }), PK);
    R.cap(SQ, [], H, R.L.roof(.4));
    var Lslab = R.L.concrete(.03, '#e8e6e0'), Lrail = R.facade('glass', { H: 1, lit: 0, albedo: '#7a90a2', coat: .8 });
    function stack(a, b, t, w) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, rot = Math.atan2(dy, dx), cx = a[0] + dx * t, cy = a[1] + dy * t;
      for (var y2 = PK + 3.15; y2 < H - 1; y2 += 3.15) {
        R.box(cx + nx * .9, cy + ny * .9, y2 - .25, w, 1.8, .25, rot, Lslab, Lslab);
        R.box(cx + nx * 1.75, cy + ny * 1.75, y2, w, .06, 1.05, rot, Lrail, null, true);
      }
    }
    for (var i = 0; i < SQ.length; i++) { var a = SQ[i], b = SQ[(i + 1) % SQ.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 10) continue;
      stack(a, b, 4.2 / l, 7); stack(a, b, 1 - 4.2 / l, 7); stack(a, b, .44, 6); }
    // the parapet with its glass rail at the roof edge
    R.walls(SQ, H, H + 1.1, Lrail, H);

    /* ---- the rounded rooftop level (295 ft): pale walls, a band of glass, a roof deck ---- */
    var TOPR = O([[-10.2, 20.0], [15.4, 19.5], [17.5, 17.2], [17.3, -9.9], [14.6, -13.2], [10.9, -15.5], [6.7, -16.3], [2.5, -15.7], [2.6, -9.7], [-5.0, -9.6], [-8.1, -7.5], [-11.9, -1.6], [-11.3, 1.5], [-10.4, 2.5], [-10.3, 3.9], [-18.1, 4.0], [-18.0, 12.1], [-15.6, 16.0], [-12.3, 19.0]]);
    R.walls(TOPR, H, HT - 1.6, R.facade('glass', { H: 3, lit: .6, albedo: '#3c5266', coat: .5, light: '#ffe6c8' }), H);
    R.walls(TOPR, HT - 1.6, HT, R.L.concrete(.03, '#e2e0da'), HT - 1.6); R.cap(TOPR, [], HT, R.L.roof(.38));
    R.walls(K.offset(TOPR, -.2), HT, HT + 1.1, Lrail, HT);
    R.plant(K.offset(TOPR, 2), [], HT, { density: .3 });

    /* ---- the arched canopy: a thin white ring on posts, rising toward its ends, out past the tower on two sides ---- */
    var cx = 2.3, cy = 2.1, A = 24.0, B = 21.5, W = 4.0, Y0 = HT + 6.5, Y1 = 102.0, n = 40, Lc = R.L.paint('#eceae6', .05), Ls = R.L.paint('#c8ccd0', .04);
    function rr(t, k) { var c = Math.cos(t), s = Math.sin(t), p = 4, d = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), 1 / p);
      return [cx + (A - k) * c / d, cy + (B - k) * s / d]; }
    function hy(t) { return Y0 + (Y1 - Y0) * Math.pow(Math.abs(Math.cos(t)), 2); }   // high at the ends along x, low at the sides
    R.surface(function (s, t) { var th = s * 2 * PI, p = rr(th, t * W); return [p[0], p[1], hy(th) + .2 * t]; }, n, 1, Lc, { both: true, roof: true });
    R.surface(function (s, t) { var th = s * 2 * PI, p = rr(th, 0); return [p[0], p[1], hy(th) - .7 + .7 * t]; }, n, 1, Lc, { from: [cx, cy, Y0] });
    for (var k = 0; k < 8; k++) { var th = (k + .5) / 8 * 2 * PI, p = rr(th, W / 2), q = rr(th, W + 4);
      R.member([q[0], q[1], HT], [p[0], p[1], hy(th) - .4], .35, .35, Ls); }
    R.glow(cx, cy, HT + .3, 14, 13, 0, '#ffe6c8', .15);

    /* ---- the street: shop lights on the walk, a few palms (pictures) ---- */
    R.glow(2, -20, .2, 22, 4, 0, '#ffd8a8', .25); R.glow(-20, 2, .2, 4, 20, 0, '#ffd8a8', .2);
    [[-21, -12], [-21, 2], [-21, 16], [-6, -21], [10, -21]].forEach(function (pp) { R.palm(pp[0], pp[1], { h: 10 + R.rand() * 3 }); });

    var r = R.finish();
    r.masks = masks.map(function (m) { return K.offset(K.orient(m, true), -1); });
    if (/[?&]lmstats=(1|x)\b/.test(location.search)) console.log('LMSTATS L-newport-lofts tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
