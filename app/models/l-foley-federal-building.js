/* Landmark: the Foley Federal Building and United States Courthouse, 300 South Las Vegas Boulevard (1960s, renovated with
   new entries): a long five-storey block in a deep white precast grid, its grey metal entry front with the seal, steps and
   the name wall on the boulevard.
   Not a project: no dot, no card, never selected. Placed by modules/landmarks.js.
   Drawn in the downtown street grid (x along Fremont Street's line, 27.6 degrees south of east; y at right angles, north-
   north-east along Las Vegas Boulevard) round lng -115.1430, lat 36.1666 with the map's own rule (89,900 m a degree east,
   111,000 m a degree north), turned onto the map with rot -27.6. Outlines: the City of Las Vegas open data layer
   Downtown_Building_Heights (parcel 13934601001). Sources (each read 2026-12-22) and what is assumed:
   models/notes-downtown-x.md, section "Foley Federal Building". */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-foley-federal-building', {
  name: 'Foley Federal Building',
  archetype: 'landmark: a federal office building and courthouse in a white precast grid',
  lng: -115.1430, lat: 36.1666,
  clear: 6,
  rot: -27.6,
  note: 'Outline and heights from the City of Las Vegas open data layer Downtown_Building_Heights (parcel 13934601001, 300 S ' +
    'Las Vegas Blvd, read 2026-12-22): the block 41.6 by 91 m, 5 storeys, 55 ft (16.8 m); an inner court whose floor the city ' +
    'puts at 7 ft; a 60 ft (18.3 m) wedge on the boulevard front (the entry tower); two 50 ft pieces on the back; eight ' +
    'steps from 0.5 to 4 ft up to the entry. The design architect of the renovation (Gruen Associates, project page, read ' +
    '2026-12-22): about 200,000 sq ft, new security, blast protection, a lobby enlarged at the lobby level. Its two outside ' +
    'pictures (looked at, not kept): the long white precast grid of deep fins and floor bands over dark glass, an open ' +
    'white frame at the roof, the grey metal-panel entry front with the round seal, glass bays with projecting slabs, a ' +
    'tall grey panel tower beside it, a flat entry canopy, wide steps with rails, a low white wall lettered FOLEY FEDERAL ' +
    'BUILDING / UNITED STATES COURTHOUSE, white bollards along the walk. Miyamoto International (structural engineer) names ' +
    'new front and rear entry canopies. ASSUMED: the fin spacing (3 m, every other one deep); the floor heights (3.1 m on a ' +
    '1.2 m plinth); the inner court drawn open from the roof (the city records its floor at 7 ft); the entry front\'s split ' +
    'into tower, glass bays and seal panel; the canopy\'s size; the name wall\'s place south of the steps (both pictures) and ' +
    'size; the back pieces drawn as grey stair towers. The seal is drawn as a plain disc.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#e2ded4', glass: '#2a3440', coat: .5, light: '#ffeeda', podium: '#d8d4ca' } });
    var O = function (r) { return K.orient(r, true); }, masks = [], PI = Math.PI;
    var H = 55 * FT, PL = 4 * FT, Lw = R.L.concrete(.03, '#e2ded4'), Lw2 = R.L.concrete(.02, '#d6d2c8'), Lgrey = R.L.paint('#8e959c', .04), Lgrey2 = R.L.paint('#767d84', .03);
    var Lgl = R.facade('glass', { H: H, lit: .5, albedo: '#26303c', coat: .55, light: '#ffeeda', storey: 3.1 });

    /* ---- the block: dark glass set back behind the white grid; an open inner court ---- */
    var U0 = -17.1, U1 = 24.4, V0 = -51.0, V1 = 39.8;
    var outer = O([[U0, V0], [U1, V0], [U1, V1], [U0, V1]]), court = K.orient([[-13.7, -18.0], [13.3, -18.0], [13.3, 6.8], [-13.7, 6.8]], false);
    R.fp(outer, { h: H, kind: 'office', holes: [court] });
    var gin = K.offset(outer, 1.2);
    R.walls(gin, PL, 15.4, Lgl, PL); R.walls(outer, 0, PL, Lw2, 0);
    R.cap(outer, [court], PL, Lw2);
    R.walls(court, 7 * FT, H, R.facade('glass', { H: H, lit: .45, albedo: '#2e3844', coat: .5, light: '#ffeeda' }), 7 * FT);
    R.cap(court.slice().reverse(), [], 7 * FT, R.L.paving('#a8a196', .8));
    // the roof: a flat roof over the glass line, the white frame band round it, an open frame of beams across the court's edge
    R.cap(outer, [court], 15.4, R.L.roof(.4));
    R.walls(outer, 15.4, H, Lw, 15.4); R.band(outer, K.offset(outer, .6), H, H, Lw);
    R.walls(K.offset(outer, .6).slice().reverse(), 15.4, H, Lw2, 15.4);
    R.plant(K.offset(outer, 2), [court], 15.4, { density: .3 });
    masks.push(outer);
    // the grid: fins every 3 m (every other one deep and coming down to the plinth as a column), floor bands every 3.1 m
    function grid(a, b, skip) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, rot = Math.atan2(dy, dx), n = Math.round(l / 3);
      for (var j = 0; j <= n; j++) { var t = j / n, px = a[0] + dx * t, py = a[1] + dy * t;
        if (skip && skip(px, py)) continue;
        var deep = j % 2 === 0, d = deep ? 1.25 : .7;
        R.box(px + nx * (d / 2 - .05), py + ny * (d / 2 - .05), deep ? PL : 4.6, deep ? .55 : .3, d, (deep ? 15.4 - PL : 15.4 - 4.6), rot, Lw, Lw); }
      for (var y = 4.6; y < 15; y += 3.1) R.box(a[0] + dx / 2 + nx * .55, a[1] + dy / 2 + ny * .55, y - .35, l, 1.1, .45, rot, Lw, Lw);
    }
    var inEntry = function (px, py) { return px > 20 && py > -15 && py < 6; };
    grid([U0, V0], [U1, V0]); grid([U1, V0], [U1, V1], inEntry); grid([U1, V1], [U0, V1]); grid([U0, V1], [U0, V0]);
    // the open frame at the roof: short beams out over the top band (the pictures show it open against the sky)
    for (var bu = U0 + 3; bu < U1; bu += 6) { R.member([bu, V0 - .6, H - .5], [bu, V0 + 5, H - .5], .45, .9, Lw); R.member([bu, V1 + .6, H - .5], [bu, V1 - 5, H - .5], .45, .9, Lw); }

    /* ---- the entry front on the boulevard: the grey tower (60 ft), the glass bays with slabs, the seal panel, the canopy ---- */
    var ET = O([[20.6, .2], [26.2, .2], [26.2, 5.4], [20.6, 5.4]]); R.walls(ET, PL, 60 * FT, Lgrey, PL); R.cap(ET, [], 60 * FT, R.L.roof(.4));
    [[24.6, 1.0, 9], [24.6, 1.0, 13.5]].forEach(function (q) { R.box(26.25, 2.8, q[2], .1, 1.2, 2.2, PI / 2, R.facade('glass', { H: 3, lit: .5, albedo: '#26303c', coat: .5 }), null, true); });
    var eA = [24.4, -14.2], eB = [26.2, 2.2], er = Math.atan2(eB[1] - eA[1], eB[0] - eA[0]);
    // the glass bays: glass to the seal panel, a projecting grey slab at each floor
    R.facePoly([[eA, PL], [eB, PL], [eB, 10.6], [eA, 10.6]], R.facade('glass', { H: 10, lit: .7, albedo: '#33414e', coat: .45, light: '#ffeeda' }), { toward: [1, 0, 0] });
    [4.6, 7.7].forEach(function (y) { R.box((eA[0] + eB[0]) / 2 + .9, (eA[1] + eB[1]) / 2, y - .3, 16.5, 2.0, .45, er, Lgrey, Lgrey); });
    // the seal panel: grey panels over the top floors, leaning out a little toward the top, the seal on it
    R.facePoly([[eA, 10.6], [eB, 10.6], [[eB[0] + .6, eB[1]], H + .6], [[eA[0] + .6, eA[1]], H + .6]], Lgrey, { toward: [1, 0, 0] });
    R.walls(O([[eA[0] - 1.2, eA[1]], eA, [eA[0] + .6, eA[1] + .1], [eA[0] - 1.2, eA[1] + .1]]), 10.6, H + .6, Lgrey2, 10.6);
    R.pipe([26.0, -1.2, 14.0], [26.6, -1.2, 14.0], 1.25, R.L.paint('#5e646a', .06));
    R.pipe([26.5, -1.2, 14.0], [26.7, -1.2, 14.0], .95, R.L.paint('#b9a06a', .06));
    // the flat entry canopy over the doors
    R.box(27.8, -4.5, 4.6, 6.5, 15.5, .55, 0, Lgrey, Lgrey); R.box(27.8, -4.5, 4.55, 6.2, 15.2, .05, 0, R.L.light('#ffeeda', .6), null, true);
    R.glow(28, -4, PL + .2, 9, 10, 0, '#ffe6c4', .3);
    masks.push(O([[20, -15], [33, -15], [33, 8], [20, 8]]));

    /* ---- the steps (the city's eight, 0.5 to 4 ft), the plinth walk, the name wall, rails and bollards ---- */
    var st = [[32.6, .5], [32.1, 1], [31.3, 1.5], [30.4, 2], [29.4, 2.5], [28.4, 3], [27.6, 3.5], [26.7, 4]], Lstep = R.L.paving('#c2bcb0', .5);
    st.forEach(function (s) { var r = O([[24.4, -10.1], [s[0], -10.1], [s[0], 7.7], [24.4, 7.7]]); R.walls(r, 0, s[1] * FT, R.L.mat('concrete'), 0); R.cap(r, [], s[1] * FT, Lstep); });
    [-6, 0, 5].forEach(function (v) { R.member([32.4, v, 1.0], [26.6, v, PL + 1.0], .06, .06, R.L.paint('#c8ccd0', .05)); });
    // the low white wall south of the steps, lettered as the pictures show
    R.box(31.0, -19.0, 0, .6, 15.0, 1.7, PI / 2, R.L.mat('whiteRender'), R.L.mat('whiteRender'));
    R.box(30.4, -24.0, 0, .9, 7.5, 2.6, PI / 2, R.L.mat('whiteRender'), R.L.mat('whiteRender'));
    R.text([30.87, -24.0, 1.85], [0, 1, 0], [0, 0, 1], 6.6, .7, { name: 'FOLEY FEDERAL BUILDING', style: 'painted', albedo: '#2c2c2e' });
    R.text([30.87, -24.0, 1.05], [0, 1, 0], [0, 0, 1], 4.4, .42, { name: 'UNITED STATES COURTHOUSE', style: 'painted', albedo: '#2c2c2e' });
    R.box(30.4, 25, 0, .6, 28, 1.2, PI / 2, R.L.mat('whiteRender'), R.L.mat('whiteRender'));
    for (var bv = -48; bv <= 38; bv += 3.2) if (bv < -12 || bv > 9) R.cyl(35.6, bv, .38, 0, 1.0, 8, R.L.mat('whiteRender'), R.L.mat('whiteRender'));
    for (bv = -10; bv <= 7.5; bv += 2.2) R.cyl(34.2, bv, .38, 0, 1.0, 8, R.L.mat('whiteRender'), R.L.mat('whiteRender'));
    [[33, -40], [33, -30], [33, 18], [33, 30]].forEach(function (p) { R.tree(p[0], p[1], { h: 8, r: 3 }); });

    /* ---- the back: two grey stair towers (50 ft) and the rear entry canopy ---- */
    [O([[-21.1, -15.3], [-17.0, -15.3], [-17.0, -11.6], [-21.1, -11.6]]), O([[-20.9, 20.6], [-17.0, 20.6], [-17.0, 29.5], [-20.9, 29.5]])].forEach(function (r) {
      R.walls(r, 0, 50 * FT, Lgrey, 0); R.cap(r, [], 50 * FT, R.L.roof(.4)); masks.push(r); });
    R.box(-20.5, 0, 3.6, 6, 12, .5, 0, Lgrey, Lgrey);

    var r = R.finish();
    r.masks = masks.map(function (m) { return K.offset(K.orient(m, true), -.8); });
    if (/[?&]lmstats=(1|x)\b/.test(location.search)) console.log('LMSTATS L-foley-federal-building tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
