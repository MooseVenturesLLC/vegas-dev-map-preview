/* Landmark: the Thomas and Mack Center, UNLV's arena, 4505 S. Maryland Pkwy., Las Vegas, NV 89154 (the university's own
   building page https://www.unlv.edu/maps/tmc, read 2026-12-21). Not a project: no dot, no card, never selected.
   Weekly zip code build, week 3 (UNLV). Sources and every figure: models/notes-unlv.md.
   - The outline: the arena's own outline in the map tiles the map is drawn from (OpenFreeMap build of 2026-12-20, zoom 14,
     from OpenStreetMap way 27146787), traced in local metres (x east, y north) round lng -115.14429, lat 36.1049 with the
     map's own rule (89,900 m a degree east, 111,000 m a degree north).
   - The height at the crown of the roof: 104 ft (31.7 m), UNLV Athletics' facilities page ("Height from floor to ceiling
     is 104 feet", https://unlvrebels.com/sports/2018/5/18/facilities-unlv-m-baskbl-tmc-html, read 2026-12-21). The page
     gives it from the arena floor; that the floor is at street level is ASSUMED.
   - The look: the university's own picture on that building page (tmc-D74286_020, 2026): a pale grey drum on a lower grey
     ring with a red stripe at its foot; deep red recesses between columns round the drum's lower half; a shallow tan dome;
     a front block of pale panels with "UNLV" and "Thomas & Mack Center" in red letters; a white steel truss arch in front of
     it; glass doors under a curved canopy at the top of two broad flights of steps.
   - Which way the front faces: south, about 10 degrees toward the east, toward the Jerry Tarkanian statue and the two
     flights of steps that OpenStreetMap maps south of the arena (in the same map tiles). ASSUMED from those.
   - ASSUMED from the picture's proportions (no source gives them): the lower ring 7 m, the drum's radius 50 m and its top
     24 m, the front block 34 m wide and 25 m high, the arch's span 92 m and crown 31 m, the steps' length. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-thomas-mack', {
  name: 'Thomas & Mack Center',
  category: 'Tourism',
  lng: -115.14429, lat: 36.1049,
  clear: 70,
  rot: 0,
  note: 'UNLV\'s arena (unlv.edu/maps/tmc, read 2026-12-21: opened 1983, 18,500 seats). Outline from the map tiles ' +
    '(OpenStreetMap way 27146787). Crown of the roof 104 ft (31.7 m): UNLV Athletics, "Height from floor to ceiling is 104 ' +
    'feet" (read 2026-12-21); the floor at street level is assumed. Look from the university\'s own picture: grey drum on a ' +
    'lower ring with a red stripe, red recesses between columns, a shallow tan dome, a pale front block with UNLV and ' +
    'Thomas & Mack Center in red, a white truss arch, glass doors and two flights of steps. Assumed from the picture: the ' +
    'ring 7 m, the drum 50 m in radius to 24 m, the front block 34 m by 25 m, the arch 92 m across and 31 m high. Front ' +
    'faces south (10 degrees east), toward the Tarkanian statue and the steps OpenStreetMap maps there (assumed).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#c9c9c6', glass: '#33414f', coat: .5, light: '#ffe8c8', podium: '#b9b8b4' } });
    var TAU = Math.PI * 2, A = 10 * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A);
    var P = function (x, y) { return [x * ca - y * sa, x * sa + y * ca]; };           // the front's frame turned 10 degrees
    var Pr = function (ring) { return ring.map(function (q) { return P(q[0], q[1]); }); };
    var circ = function (r, n) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * TAU; o.push([Math.cos(a) * r, Math.sin(a) * r]); } return o; };

    var GREY = R.L.concrete(.015, '#a3a29e'), PANEL = R.L.paint('#aeb0b0', .02), RED = R.L.paint('#9c2c3c', .02),
      WHITE = R.L.paint('#e6e8ea', .03), DARK = R.L.paint('#3a3c42', .02), PALE = R.L.paint('#d4d5d3', .02);

    /* ---- the lower ring: the arena's whole outline, 7 m, a red stripe at its foot, a paved concourse terrace on top ---- */
    var OUT = K.orient([[-55.8, -26.6], [-62.0, -14.5], [-64.9, -3.0], [-60.6, -1.6], [-61.1, 11.4], [-58.7, 23.0], [-49.0, 40.8], [-39.4, 50.9],
      [-31.2, 56.7], [-18.1, 62.4], [-4.6, 64.3], [8.9, 62.4], [22.4, 57.1], [29.6, 51.4], [53.2, 29.7], [61.4, 18.2], [64.8, 6.6], [65.3, -8.3],
      [63.4, -17.4], [58.1, -29.5], [38.8, -51.1], [28.2, -56.4], [17.5, -60.3], [6.0, -60.7], [5.5, -65.5], [-5.1, -64.1], [-12.8, -61.7],
      [-21.5, -57.4], [-27.8, -53.0], [-29.7, -55.0], [-50.0, -35.7], [-48.5, -34.3]], true);
    var H1 = 7, RD = 50, H2 = 24, HC = 104 * FT;
    R.walls(OUT, 0, H1, GREY, 0);
    R.walls(K.offset(OUT, -.12), .9, 2.1, RED, 0);
    R.cap(OUT, [K.orient(circ(RD - .5, 64), false)], H1, R.L.paving('#a8a49c', 1.2));
    R.walls(K.offset(OUT, .4), H1, H1 + 1.1, PALE, H1);                 // the terrace's parapet

    /* ---- the drum: red recesses between columns from 7 to 13 m, pale grey panels from 13 to 24 m ---- */
    R.lathe(0, 0, [[RD - 3, H1], [RD - 3, 13.4]], 64, RED);
    var NC = 48; for (var i = 0; i < NC; i++) { var a = i / NC * TAU, cx = Math.cos(a) * (RD - 1), cy = Math.sin(a) * (RD - 1);
      R.box(cx, cy, H1, 1.8, 2.2, 13.4 - H1, a, PALE, PALE); }
    R.lathe(0, 0, [[RD, 13.0], [RD, H2], [RD - .6, H2 + .5]], 64, PANEL);
    R.cap(K.orient(circ(RD, 64), true), [K.orient(circ(RD - 3, 64), false)], 13.0, PALE, true);   // the soffit over the recesses
    R.lathe(0, 0, [[RD + .15, 18.4], [RD + .15, 18.8]], 64, DARK);       // a panel joint line

    /* ---- the roof: a shallow dome from the drum's edge up to the crown at 104 ft ---- */
    R.asRoof(function () { R.dome(0, 0, RD - .6, H2 + .5, HC - H2 - .5, R.L.shell('#a99d89', .02, 3.2), 64, 8); });

    /* ---- the front block (south, turned 10 degrees east): pale panels, a lit glass slot, the two red names ---- */
    var FY = -(RD + 4);   // its face, 4 m proud of the drum
    R.tower(Pr([[-17, FY], [17, FY], [17, -RD + 8], [-17, -RD + 8]]), 25, { base: H1, facade: 'plain', albedo: '#d9dad8', lit: 'blank', parapet: .6, plant: 0, crown: 0 });
    R.tower(Pr([[-3.2, FY - .3], [3.2, FY - .3], [3.2, FY + 1], [-3.2, FY + 1]]), 15.4, { base: H1 + .2, facade: 'glass', lit: .7, albedo: '#33414f', coat: .55, parapet: 0, plant: 0, crown: 0 });
    var fc = P(0, FY - .35), rotF = A;    // the face looks south (the right of its own east-west line)
    R.sign(fc[0], fc[1], 20.2, 18, 3.8, rotF, { name: 'UNLV', style: 'painted', color: '#b3202e', albedo: '#b3202e' });
    R.sign(fc[0], fc[1], 16.4, 44, 2.9, rotF, { name: 'Thomas & Mack Center', style: 'painted', color: '#b3202e', albedo: '#b3202e', mixed: true });
    // two dark screens either side of the front block, on the drum
    [-1, 1].forEach(function (s) { var c = P(s * 26, -RD + .2); R.box(c[0], c[1], 14.4, 14, .6, 5.4, A + s * .24, DARK, DARK); });

    /* ---- the doors: a glass front at the top of the steps under a curved, lit canopy ---- */
    R.tower(Pr([[-14, FY - 2], [14, FY - 2], [14, FY], [-14, FY]]), H1 + 5.2, { base: H1, facade: 'glass', lit: .8, albedo: '#3b4b5c', coat: .45, parapet: 0, plant: 0, crown: 0 });
    R.canopy(Pr([[-17, FY - 8], [17, FY - 8], [17, FY - 1.5], [-17, FY - 1.5]]), H1 + 5.6, H1 + 6.4, { color: '#ffe6c8', soffit: .9, pool: .25 });

    /* ---- the white steel truss arch in front of the block: two chords and a web, springing from the terrace ---- */
    var AY = FY - 3, SP = 46, CR = 31, NS = 28, top = [], bot = [];
    for (var k = 0; k <= NS; k++) { var t = k / NS, x = -SP + 2 * SP * t, h = H1 + (CR - H1) * (1 - Math.pow(x / SP, 2));
      var hb = H1 + (CR - 2.6 - H1) * (1 - Math.pow(x / (SP - 1.2), 2)); top.push([x, h]); bot.push([x * (SP - 1.2) / SP, Math.max(H1, hb)]); }
    var at = function (q, dy) { var p = P(q[0], AY + dy); return [p[0], p[1], q[1]]; };
    for (k = 0; k < NS; k++) {
      [-.9, .9].forEach(function (dy) {
        R.member(at(top[k], dy), at(top[k + 1], dy), .42, .42, WHITE, true);
        R.member(at(bot[k], dy), at(bot[k + 1], dy), .32, .32, WHITE, true);
        R.member(at(top[k], dy), at(bot[k + 1], dy), .16, .16, WHITE, false);
      });
      R.member(at(top[k], -.9), at(top[k], .9), .14, .14, WHITE, false);
    }

    /* ---- the two broad flights of steps down to the plaza (real treads), a sunken middle between them ---- */
    var SL = 13, NT = 20, TREAD = R.L.paving('#a29e96', .35);
    [-1, 1].forEach(function (s) {
      var x0 = s < 0 ? -29 : 7, x1 = s < 0 ? -7 : 29, xm = (x0 + x1) / 2;
      for (var n = 0; n < NT; n++) { var ya = FY - 6 - SL + n * SL / NT, c = P(xm, ya + SL / NT / 2 + (NT - 1 - n) * 0);
        var d = SL - n * SL / NT, cc = P(xm, ya + d / 2); R.box(cc[0], cc[1], 0, x1 - x0, d, H1 * (n + 1) / NT, A, GREY, TREAD); }
      var lc = P(xm, FY - 3); R.box(lc[0], lc[1], 0, x1 - x0, 6, H1, A, GREY, R.L.paving('#a8a49c', 1.2));
      // a handrail down the middle of each flight
      var r0 = P(xm, FY - 6), r1 = P(xm, FY - 6 - SL); R.member([r0[0], r0[1], H1 + 1], [r1[0], r1[1], 1], .08, .08, WHITE, false);
    });

    /* ---- light at dusk: the doors and the plaza ---- */
    var g0 = P(0, FY - 12); R.glow(g0[0], g0[1], .3, 30, 14, A, '#ffd8a8', .16);
    var g1 = P(0, FY - 32); R.glow(g1[0], g1[1], .3, 44, 12, A, '#ffd0a0', .08);

    var r = R.finish();
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-thomas-mack tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
