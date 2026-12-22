/* The Plaza Hotel & Casino, 1 South Main Street, at the head of Fremont Street. A landmark (not a project): placed by
   modules/landmarks.js. Sources and what is assumed: models/notes-downtown.md, section MODELLER-A.
   Drawn in the downtown street grid: u along Fremont Street (27.6 degrees south of east), v along Main Street; rot turns
   the grid onto the map. Footprints are OpenStreetMap's own outlines (read 2026-12-21) in that grid, in metres. */
VDMModels.define('L-plaza', {
  name: 'Plaza Hotel & Casino',
  archetype: 'landmark: two hotel towers on a casino podium',
  lng: -115.147166, lat: 36.171465,   // grid point (13, 40): between the towers, over the podium
  clear: 75,                          // takes out the map data's own Plaza outlines (both tower parts and the main outline), not Golden Gate (85 m)
  rot: -27.6,                         // the downtown grid: OpenStreetMap's outline of the Plaza has its walls on this line
  note: 'Footprints: OpenStreetMap way 33967431 (the Plaza outline, with the round corner of the dome), building parts 206291998 ' +
    '(south tower) and 34000107 (north tower, a three-wing plan), read 2026-12-21. Heights: FAA Digital Obstacle File, south tower ' +
    '277 ft (84.4 m, obstacle 32-000141), north tower 254 ft (77.4 m, obstacle 32-000114), both verified, read 2026-12-21. The owner ' +
    '(press release 2021-02-16): opened 1971 at 22 stories, a second tower added in the 1980s, the glass dome over Main and Fremont ' +
    'Streets (now the steakhouse), a rooftop pool and recreation deck with cabanas and pickleball courts, three 21-story murals on ' +
    'the north tower (press release 2017-09-11: one faces the I-15 freeway). Look from the owner\'s media kit pictures: white towers, ' +
    'the red script name on the crowns, lit outlines up the wing ends of the north tower, the dome on a lit ring at its foot. ' +
    'ASSUMED: podium 15 m; roofs at 80.5 m (south) and 72 m (north) with the name signs reaching the FAA heights; which tower faces ' +
    'which way in each picture; where the other two murals are and their colours (broad colour fields only, not the artworks); ' +
    'the deck layout; the dome\'s height (about 17 m).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#ebe5d9', podium: '#e4ddd0', glass: '#5a7088', coat: .3, light: '#fff0dc' } });
    var PI = Math.PI, U0 = 13, V0 = 40;
    function g(u, v) { return [u - U0, v - V0]; }
    function ring(list) { return list.map(function (p) { return g(p[0], p[1]); }); }
    var white = '#ece6da', PH = 15;
    var Lsteel = R.L.paint('#d8d6d0', .04), Ldark = R.L.paint('#3a3a3e', .03), Lled = R.L.light('#fff0d2', 1.7);
    var RED = '#ff1414';

    /* ---- the podium: casino, showroom and meeting rooms, the whole outline less the dome ---- */
    var podR = ring([[-26, -40], [50, -40], [52.6, -37.6], [53, -34.8], [52, 78.7], [41.4, 78.7], [35.3, 89.4], [35.3, 102.5],
      [49.1, 124.2], [41.6, 128.8], [42, 147.6], [-19.7, 147.8], [-19.6, 146.2], [-34.3, 146.2], [-34.8, 115], [-20.4, 114.8],
      [-20.7, 100.3], [-25.2, 100.2]]);
    var pod = R.fp(podR, { h: PH, kind: 'casino' });
    var dk = g(12, 10);
    R.mass(pod, { facade: 'podium', frontage: .7, parapet: 1.1, plant: .35, color: '#ffd9a8', clear: [[dk[0], dk[1], 48]] });

    /* ---- the south tower: a long slab on the podium's south edge, its east corner rounded (OSM) ---- */
    var stR = ring([[-26, -40], [46.5, -40], [49.6, -39.2], [51.8, -37.4], [52.9, -34.8], [52.2, -18], [-26, -18.5]]);
    R.tower(stR, 80.5, { facade: 'stone', style: 1, lit: .38, crown: 6, parapet: 1.4, albedo: white, wash: .9, plant: .5 });
    // the centre bay of the long south face, standing proud and rising past the roof to carry the name (to the FAA's 84.4 m)
    var sb = g(13, -40.8);
    R.box(sb[0], sb[1], PH, 16, 1.8, 84.4 - PH, 0, R.facade('stone', { H: 84.4 - PH, style: 1, lit: .34, albedo: '#f0eadf', wash: 1 }), R.L.roof(.3));
    R.letters3D(sb[0], sb[1] - .9, 78.9, 4.6, 0, { name: 'Plaza', style: 'lit', color: RED, k: 2.4, font: 'italic 700', depth: .45, out: .25 });

    /* ---- the north tower: three wings round a core (OSM part 34000107), rounded ends ---- */
    var HUB = [16, 96], HW = 9.5, D = HW / Math.sin(PI / 3);
    var WINGS = [[-57, 14.8], [63, 16.5], [183, 18.8]];   // axis angle in the grid (degrees) and length to the end's centre
    var yR = [];
    WINGS.forEach(function (w) {
      var a = w[0] * PI / 180, b = a - PI / 3, ex = HUB[0] + w[1] * Math.cos(a), ey = HUB[1] + w[1] * Math.sin(a);
      yR.push(g(HUB[0] + D * Math.cos(b), HUB[1] + D * Math.sin(b)));
      for (var k = 0; k <= 8; k++) { var t = a - PI / 2 + PI * k / 8; yR.push(g(ex + HW * Math.cos(t), ey + HW * Math.sin(t))); }
    });
    var NT = 72;
    R.tower(yR, NT, { facade: 'stone', style: 1, lit: .42, crown: 5, parapet: 1.2, albedo: white, wash: .9, plant: .4 });
    // the lower block south of the south-east wing (OSM part), assumed to rise with the tower as its service core
    R.tower(K.rect(g(20.5, 69.5)[0], g(20.5, 69.5)[1], 11, 13, 0), NT - 4, { facade: 'stone', style: 1, lit: .2, crown: 0, parapet: 1, albedo: '#e6e0d4', wash: .7, plant: .6 });

    function wingPt(wi, t, side) {   // a point on wing wi: t metres out along its axis, side +1 left / -1 right of it at its face
      var a = WINGS[wi][0] * PI / 180; return [HUB[0] + t * Math.cos(a) - side * HW * Math.sin(a), HUB[1] + t * Math.sin(a) + side * HW * Math.cos(a)];
    }
    // the murals: three flat faces, 21 storeys each (owner); colour fields only. Faces chosen as the three broad faces seen from the west.
    function mural(wi, side, cols) {
      var a = WINGS[wi][0] * PI / 180, t0 = D * .5 + .6, t1 = WINGS[wi][1] - .4, n = cols.length, len = t1 - t0;
      for (var i = 0; i < n; i++) {
        var c = cols[i], tA = t0 + len * c[0], tB = t0 + len * c[1], p = wingPt(wi, (tA + tB) / 2, side * 1.016), q = g(p[0], p[1]);
        R.box(q[0], q[1], PH + 1.5 + c[2] * 52, tB - tA, .3, (c[3] - c[2]) * 52, a, R.L.paint(c[4], .03), R.L.paint(c[4], .03));
      }
    }
    mural(2, 1, [[0, .42, 0, 1, '#6b4f98'], [.42, 1, 0, 1, '#d8687e'], [.5, .85, .25, .62, '#e8c454'], [.08, .3, .3, .55, '#3fa3a0']]);   // south face of the west wing (the media kit picture)
    mural(0, -1, [[0, 1, 0, 1, '#2d5f9a'], [.1, .9, .55, .95, '#e04a3c'], [.2, .75, .1, .45, '#f0d8b0']]);                         // south-west face of the south-east wing
    mural(1, 1, [[0, 1, 0, 1, '#c84a5a'], [.15, .85, .15, .8, '#f2c24e'], [.35, .65, .35, .6, '#2b3448']]);                         // north-west face of the north-east wing, toward I-15

    // lit outlines up the ends of the two wings that face Fremont Street, the inner ones arching over to the name (media kit picture)
    function strip(p, y0, y1) { var q = g(p[0], p[1]); R.member([q[0], q[1], y0], [q[0], q[1], y1], .45, .45, Lled); }
    [[0, 1], [0, -1], [1, 1], [1, -1]].forEach(function (s) { var p = wingPt(s[0], WINGS[s[0]][1], s[1] * 1.02); strip(p, PH + .5, NT + 1.2); });
    var S = [HUB[0] + D + .6, HUB[1] + .6], ST = NT + 9.5;
    [[0, 1], [1, -1]].forEach(function (s) {
      var p = wingPt(s[0], WINGS[s[0]][1], s[1] * 1.02), prev = null;
      for (var k = 0; k <= 10; k++) { var t = k / 10, x = p[0] + (S[0] - p[0]) * t, y = p[1] + (S[1] - p[1]) * t, h = NT + 1.2 + (ST - NT - 1.2) * Math.sin(t * PI / 2);
        var q = g(x, y); if (prev) { R.member([prev[0], prev[1], prev[2]], [q[0], q[1], h], .5, .5, Lsteel); R.member([prev[0], prev[1], prev[2] + .3], [q[0], q[1], h + .3], .28, .28, Lled); } prev = [q[0], q[1], h]; }
    });
    // the name in the angle between the front wings, on a dark frame on the roof edge
    var sn = g(HUB[0] + D + .3, HUB[1] + .6);
    R.box(sn[0], sn[1], NT + 1.2, 15, .8, 5.2, PI / 2, Ldark, Ldark);
    R.letters3D(sn[0] + .45, sn[1], NT + 1.5, 4.2, PI / 2, { name: 'Plaza', style: 'lit', color: RED, k: 2.4, font: 'italic 700', depth: .4, out: .2 });

    /* ---- the glass dome at Main and Fremont: a lit ring at the street, the dome over it ---- */
    var dm = g(44, 96), DR = 8.6;
    R.cyl(dm[0], dm[1], DR - .4, 0, 6.6, 28, R.facade('glass', { H: 6.6, lit: .75, albedo: '#4a5a6a', coat: .2, light: '#ffe8c8' }));
    R.cyl(dm[0], dm[1], DR + 1.8, 6.6, 8.4, 36, R.L.light('#ffe6bc', 1.25));
    R.cap(K.circle(dm[0], dm[1], DR + 1.8, 36), [], 6.6, R.L.light('#ffd9a8', 1.0), true);
    R.cap(K.circle(dm[0], dm[1], DR + 1.8, 36), [], 8.4, R.L.roof(.4));
    R.cyl(dm[0], dm[1], DR, 8.4, 9.4, 32, R.L.paint('#c8c2b8', .06));
    R.dome(dm[0], dm[1], DR, 9.4, 7.6, R.L.glassRoof('#ffcf96', .5), 32, 8);
    for (var r = 0; r < 16; r++) { var a0 = r / 16 * 2 * PI, prev = null;   // the dome's ribs
      for (var j = 0; j <= 6; j++) { var ph = j / 6 * PI / 2, rr = DR * Math.cos(ph) + .08, hh = 9.4 + 7.6 * Math.sin(ph) + .08, q = [dm[0] + rr * Math.cos(a0), dm[1] + rr * Math.sin(a0), hh];
        if (prev) R.member(prev, q, .22, .22, R.L.paint('#5a4a3a', .05)); prev = q; } }
    R.cyl(dm[0], dm[1], .8, 16.9, 18.2, 10, R.L.light('#fff0d0', 1.4));
    R.glow(dm[0], dm[1], .3, 22, 22, 0, '#ffd9a8', .5);

    /* ---- the rooftop deck between the towers: pickleball courts, the pool, cabanas (owner) ---- */
    var Y = PH + .02, Lcourt = R.L.paint('#3c6fa8', .02), Lrun = R.L.paint('#4e7a5c', .02), Lline = R.L.paint('#f2f0ea', .04);
    R.cap(ring([[-24.5, -16.5], [24.5, -16.5], [24.5, 16.5], [-24.5, 16.5]]), [], Y + .02, Lrun);
    for (var i = 0; i < 6; i++) for (var jj = 0; jj < 2; jj++) {
      var cu = -20.4 + i * 7.9, cv = -8 + jj * 16, cr = ring([[cu - 3.05, cv - 6.7], [cu + 3.05, cv - 6.7], [cu + 3.05, cv + 6.7], [cu - 3.05, cv + 6.7]]);
      R.cap(cr, [], Y + .05, Lcourt); R.band(cr, K.offset(cr, .1), Y + .07, Y + .07, Lline);
      var n0 = g(cu - 3.3, cv), n1 = g(cu + 3.3, cv); R.member([n0[0], n0[1], Y + .85], [n1[0], n1[1], Y + .85], .06, .1, Ldark);
    }
    R.deck(ring([[26, 16], [50.5, 16], [50.5, 62], [26, 62]]), [], Y + .03, .02, '#d4cdbf');
    R.pool(ring([[30, 22], [46, 22], [46, 33], [30, 33]]), Y + .06, { halo: .12 });
    R.loungers(ring([[28, 35], [48, 35], [48, 44], [28, 44]]), Y + .06, { spacing: 2.6 });
    var cb = g(38, 54); R.cabanas(cb[0], cb[1], 0, 5, Y + .03, { color: '#3aa39a' });
    var cb2 = g(-14, 30); R.cabanas(cb2[0], cb2[1], 0, 4, Y + .03, { color: '#e8c454' });
    R.deck(ring([[-25, 20], [24, 20], [24, 40], [-25, 40]]), [], Y + .03, .02, '#d9d3c6');

    /* ---- the street: light on the walk along Main Street ---- */
    var mw = g(56, 30); R.glow(mw[0], mw[1], .3, 8, 60, PI / 2, '#ffc890', .35);
    return R.finish();
  }
});
