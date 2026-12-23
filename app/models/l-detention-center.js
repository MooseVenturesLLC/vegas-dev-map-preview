/* Landmark: Clark County Detention Center, 330 S Casino Center Boulevard, downtown Las Vegas: the north tower, the entrance block
   and the south building. Not a project: no dot, no card. The OUTSIDE only, as two published street photographs show it.
   Sources and every figure: models/notes-detention-center.md (2026-12-22).
   - Outlines and roof levels: City of Las Vegas layer Downtown_Building_Heights and OpenStreetMap ways 226508865, 226508863, 226508855.
   - Look, floor lines and parapet heights: two Wikimedia Commons photographs, 2022-03-29 (tower, from Casino Center and Lewis) and
     December 2007 (south building and entrance, along Casino Center), measured by us with cameras fitted to the city's outline.
   Drawn in the street grid: u along Lewis Avenue (28.3 degrees south of east), v along Casino Center Boulevard (north-east), metres round
   lng -115.1468, lat 36.1676. The street side is +u; the side toward the map's usual view is -v.
   In no picture, so plain: every north-west and north-east side of the tower but its corners, the whole south-west and north-west sides of
   the south building, all roofs (levels from the city layer). */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-detention-center', {
  name: 'Clark County Detention Center',
  category: 'Non-Tourism',
  lng: -115.1468, lat: 36.1676,
  clear: 6, rot: -28.3,
  note: 'Outlines and roof levels: City of Las Vegas layer Downtown_Building_Heights (tower deck 115 ft, stair heads 125 ft, core 130 ft; south ' +
    'building 72, 80 and 100 ft; entrance 30 ft) and OpenStreetMap. Look: Wikimedia Commons photographs of 2022-03-29 (tower) and December 2007 ' +
    '(south building). Parapets, floor lines and the stair block measured by us on them. Sides in no picture are plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#b5a88c', glass: '#20262c', coat: .4, light: '#ffe2b4' } });
    var PI = Math.PI, P = function (c, k) { return R.L.paint(c, k == null ? .02 : k); };
    /* the tower's cream tile and its darker roll mouldings; the south building's panels, louvres and brick */
    var CREAM = P('#f0cd9a'), SMOOTH = P('#ebc791'), ROLL = P('#a88760'), JOINT = P('#b59a74', .01), RAIL = P('#dcccae'), LOUV = P('#b9a888'), SHADE = P('#7d6d54', .01), BASE = P('#ab9a7b'),
      GL = P('#15181c'), GW = P('#23292f'), TAN = P('#a3907a'), TJ = P('#8e7d69', .01), BAND = P('#6b6c72'), WHITE = P('#c9c1b1'), WJ = P('#aaa394', .01), PALE = P('#c9c7c0'), GREY = P('#7c828b'), RIB = P('#979da6'),
      DLOU = P('#23262c', .01), SLAT = P('#3c4149', .01), STEEL = P('#6d7683'), BRICK = P('#95503b', .01), BRK = P('#84432f', .01), SAND = R.L.stoneBlock('#87584a'), CONC = P('#a99e88'),
      ROOF = R.L.concrete(.005, '#a09a90'), GRAV = R.L.concrete(.005, '#8f8a81'), CAPW = P('#c0b69e'), CAPG = P('#b5b0a6'), SLATE = P('#34373b'),
      LIT = R.facade('glass', { H: 36, lit: .8, albedo: '#23282e', coat: .2, light: '#ffe6bc' }), TEAL = P('#2c6a6c', .03),
      LOBBY = R.facade('glass', { H: 9, lit: .5, albedo: '#33504c', coat: .45, light: '#ffeccc' });

    /* ---- small tools: a wall runs from A to B with its outside on the right hand ---- */
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, rot: Math.atan2(uy, ux), at: function (s, o) { return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; } }; }
    function strip(n, s0, s1, y0, y1, L, o) { R.walls([n.at(s0, o == null ? .025 : o), n.at(s1, o == null ? .025 : o)], y0, y1, L, 0, s0, true); }
    /* holes: [s0, s1, y0, y1, back look, depth] */
    function wall(n, y0, y1, L, holes, from, to) {
      holes = holes || []; var a = from || 0, b = to == null ? n.l : to, xs = [a, b], ys = [y0, y1];
      holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); });
      function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); } xs = srt(xs); ys = srt(ys);
      for (var j = 0; j < ys.length - 1; j++) { var run = null; for (var i = 0; i < xs.length; i++) { var solid = false;
        if (i < xs.length - 1) { var mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2; solid = !holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; }); }
        if (solid && run === null) run = xs[i]; if (!solid && run !== null) { R.walls([n.at(run), n.at(xs[i])], ys[j], ys[j + 1], L, 0, run, true); run = null; } } }
      holes.forEach(function (h) { var D = h[5] || .4, p = n.at(h[0]), q = n.at(h[1]), p2 = n.at(h[0], -D), q2 = n.at(h[1], -D), S = h[6] || L;
        R.walls([p2, q2], h[2], h[3], h[4], h[2] - .8, h[0], true); R.cap([p, q, q2, p2], [], h[2], S); R.cap([p, q, q2, p2], [], h[3], S, true); R.walls([p, p2], h[2], h[3], S, 0, 0, true); R.walls([q2, q], h[2], h[3], S, 0, 0, true); });
    }
    /* a raised moulding: front and top */
    function roll(n, s0, s1, y, h, L, o) { o = o || .13; strip(n, s0, s1, y - h / 2, y + h / 2, L, o); R.cap([n.at(s0, o), n.at(s1, o), n.at(s1, 0), n.at(s0, 0)], [], y + h / 2, L); R.cap([n.at(s0, o), n.at(s1, o), n.at(s1, 0), n.at(s0, 0)], [], y - h / 2, SHADE, true); }
    function bar(n, s0, s1, o0, o1, y0, y1, L, T, under) { var g = [n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)]; R.walls(g, y0, y1, L, 0); R.cap(g, [], y1, T || L); if (under) R.cap(g, [], y0, L, true); }
    function box(u0, v0, u1, v1, y0, y1, L, T) { R.walls([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y0, y1, L, 0); R.cap([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], [], y1, T || ROOF); }
    /* a flat roof behind a parapet */
    function roof(ring, top, deck, CL, IN, T, w) { var inn = K.offset(ring, w || .45); R.band(ring, inn, top, top, CL); R.walls(inn.slice().reverse(), deck, top, IN, 0); R.cap(inn, [], deck, T || ROOF); }

    /* ================================================ THE NORTH TOWER ================================================
       roof deck 115 ft, parapet 125 ft (38.1 m: the stair heads are 125 ft and none shows over the parapet in the photograph; our
       measure on it gives 38 m give or take 1.5). Nine rows of slots 2.68 m apart, read off the photograph. */
    var TOP = 125 * FT, DECK = 115 * FT, RC = 1.5, SL = [], k;
    for (k = 0; k < 9; k++) SL.push(28.75 - 2.68 * k);
    /* corner points in order round the tower, outside on the right; third value 1 = a rounded corner */
    var C = [[20.3, -8.9, 1], [20.3, 4.6, 1], [17.6, 4.6], [17.6, 6.2], [31.8, 6.2, 1], [31.8, 19.4, 1], [29.4, 19.4], [29.4, 21.2], [44.1, 21.2, 1], [44.1, 35.4, 1], [42.3, 35.4], [42.3, 36.4], [44.1, 36.4, 1], [44.1, 41.2],
      [9.8, 41.2], [9.8, 23.9], [-9.8, 23.9], [-9.8, 41], [-48, 40.8], [-48, 25], [-44.4, 25], [-44.4, 22.8], [-37.9, 22.8], [-31.8, 17.6], [-31.8, 15.4], [-37.5, 9.3], [-43.8, 9.3], [-43.8, 7.1], [-48, 7.1], [-48, -9],
      [-29, -9, 1], [-29, -3.4], [-27, -3.4], [-27, -9, 1], [-8.2, -9, 1], [-8.2, 8.2], [.1, 8.2], [.1, -8.9, 1]];
    /* what each wall shows (index = its first corner). T: open top floor behind a rail; W: a strip of windows; G: the glazed louvre grid; plain otherwise */
    var LOOKS = { 0: 'T', 4: 'T', 8: 'G', 37: 'W', 3: 'W', 7: 'W', 33: 'T', 29: 'T', 34: 'W' };
    var N = C.length, ring = [], arcs = [];
    function dir(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
    C.forEach(function (c, i) { if (!c[2]) { ring.push([c[0], c[1]]); return; }
      var d0 = dir(C[(i + N - 1) % N], c), d1 = dir(c, C[(i + 1) % N]), cx = c[0] - d0[0] * RC + d1[0] * RC, cy = c[1] - d0[1] * RC + d1[1] * RC, a0 = Math.atan2(-d0[0], d0[1]), pts = [];
      for (var j = 0; j <= 6; j++) { var a = a0 + j / 6 * PI / 2; pts.push([cx + RC * Math.cos(a), cy + RC * Math.sin(a)]); }
      arcs.push({ x: cx, y: cy, a: a0, pts: pts }); pts.forEach(function (q) { ring.push(q); }); });
    /* the round corners: tiled drums ringed at every floor, ringed closely at the top, on a wider foot */
    var RINGS = [37.05, 36.4, 35.7, 35.05, 34.4, 33.75, 33.1, 32.45, 31.8, 31.15, 30.4]; SL.forEach(function (y) { RINGS.push(y + .55, y - .55); }); RINGS.push(5.9, 5.2, 4.5, 3.8);
    arcs.forEach(function (c) {
      function arc(r) { var o = []; for (var j = 0; j <= 6; j++) { var a = c.a + j / 6 * PI / 2; o.push([c.x + r * Math.cos(a), c.y + r * Math.sin(a)]); } return o; }
      R.walls(c.pts, 0, TOP, CREAM, 0, 0, true); var o = arc(RC + .06);
      RINGS.forEach(function (y) { R.walls(o, y - .055, y + .055, ROLL, 0, 0, true); });
      var f = arc(RC + .22); R.walls(f, 0, 2, BASE, 0, 0, true); R.cap(f.concat([[c.x, c.y]]), [], 2, BASE);
    });
    C.forEach(function (c, i) {
      var d = C[(i + 1) % N], n = line(c, d), a = c[2] ? RC : 0, b = n.l - (d[2] ? RC : 0), st = LOOKS[i], holes = [], s, m, w, j;
      if (n.l < 3.2 && !st) { R.walls([n.at(a), n.at(b)], 0, TOP, CREAM, 0, a, true); return; }
      if (!st) {   // in no picture: the plain wall with one joint at each floor
        R.walls([n.at(a), n.at(b)], 0, TOP, CREAM, 0, a, true); SL.forEach(function (y) { strip(n, a, b, y - .05, y + .05, JOINT); }); [31.8, 35.7, 37.05].forEach(function (y) { strip(n, a, b, y - .06, y + .06, JOINT); }); return; }
      var s0 = a + .12, s1 = b - .12;
      SL.forEach(function (y) { holes.push([s0, s1, y - .36, y + .36, GL, .5, SHADE]); });
      if (st === 'T') holes.push([s0, s1, 32.05, 35.2, P('#5c5443', .01), 3.2, SHADE]);
      if (st === 'W') holes.push([s0, s1, 32.8, 34.35, GW, .35, ROLL]);
      if (st === 'G') holes.push([s0, s1, 31.8, 35.25, P('#a39a86'), .3, ROLL]);
      if (st !== 'W') holes.push([s0, s1, 30.5, 31.35, P('#5f5644', .01), .2, SHADE]);
      wall(n, 0, TOP, CREAM, holes, a, b); m = Math.max(3, Math.round((s1 - s0) / 1.35)); w = (s1 - s0) / m;
      SL.forEach(function (y) {   // each slot: brown rolls over and under, two pale rails, a post at every bay, a few lamps on behind
        roll(n, a, b, y + .47, .2, ROLL); roll(n, a, b, y - .47, .2, ROLL); strip(n, s0, s1, y - .13, y - .05, RAIL, -.12); strip(n, s0, s1, y + .1, y + .17, RAIL, -.12);
        for (var j = 0; j <= m; j++) { var x = Math.min(s1 - .05, Math.max(s0 + .05, s0 + j * w)); strip(n, x - .05, x + .05, y - .36, y + .36, RAIL, -.1); if (j < m && R.rand() < .07) strip(n, x + .06, x + w - .06, y - .32, y + .34, LIT, -.44); } });
      [37.05, 36.4, 35.7].forEach(function (y) { roll(n, a, b, y, .16, ROLL, .09); }); [5.9, 5.2, 4.5, 3.8].forEach(function (y) { roll(n, a, b, y, .18, ROLL, .1); });
      if (st === 'W') { [32.3, 31.65, 31, 30.35].forEach(function (y) { roll(n, a, b, y, .16, ROLL, .09); }); for (j = 0; j <= m; j++) { s = Math.min(s1 - .06, Math.max(s0 + .06, s0 + j * w)); strip(n, s - .06, s + .06, 32.8, 34.35, RAIL, -.2); if (j < m && R.rand() < .22) strip(n, s + .08, s + w - .08, 32.86, 34.3, LIT, -.3); } }
      if (st === 'T') { [32.1, 32.65, 33.25].forEach(function (y) { strip(n, s0, s1, y - .05, y + .05, RAIL, -.06); }); for (j = 0; j <= m; j += 2) { s = Math.min(s1 - .06, Math.max(s0 + .06, s0 + j * w)); strip(n, s - .06, s + .06, 32.05, 33.3, RAIL, -.05); } }
      if (st === 'G') { for (j = 0; j <= 7; j++) { s = s0 + .06 + (s1 - s0 - .12) * j / 7; strip(n, s - .07, s + .07, 31.8, 35.25, RAIL, -.1); } for (s = 31.9; s < 35.3; s += .37) strip(n, s0, s1, s - .035, s + .035, RAIL, -.16); strip(n, s0, s1, 33.45, 33.62, RAIL, -.08); }
      if (st !== 'W') { for (s = 30.62; s < 31.3; s += .2) strip(n, s0, s1, s - .05, s + .05, LOUV, -.08); roll(n, a, b, 31.7, .22, ROLL); roll(n, a, b, 30.35, .2, ROLL); }
      // panel joints; the smooth panels on the first bay
      [a + .06, b - .06, a + (b - a) * .36, a + (b - a) * .68].forEach(function (x, q) { SL.concat([4]).forEach(function (y, z) { if (q > 1 && z < 9) strip(n, x - .035, x + .035, y + .6, y + (z ? 2.08 : 1.5), JOINT); }); if (q < 2) strip(n, x - .04, x + .04, 6, 30.2, JOINT, .02); });
      if (i === 0) SL.forEach(function (y, z) { if (z) strip(n, a + .1, a + (b - a) * .36 - .05, y + .62, y + 2.06, SMOOTH, .02); });
      // the foot: louvred panels at the street, a plain plinth
      strip(n, a, b, 0, 1.2, BASE, .1); R.cap([n.at(a, .1), n.at(b, .1), n.at(b), n.at(a)], [], 1.2, BASE);
      if (i === 8 || i === 7) for (s = a + 1; s + 3 < b; s += 3.7) { strip(n, s, s + 3.1, 1.6, 3.3, P('#6b614c', .01), .02); for (j = 0; j < 6; j++) strip(n, s + .08, s + 3.02, 1.7 + j * .27, 1.84 + j * .27, RAIL, .05); }
      if (i === 0 || i === 3 || i === 4) for (s = a + .8; s + 1.9 < b; s += 2.2) { strip(n, s, s + 1.9, .3, 3.2, R.rand() < .45 ? LIT : GW, .11); strip(n, s + .9, s + 1, .3, 3.2, RAIL, .13); }   // the glazing under the entrance canopy
    });
    roof(ring, TOP, DECK, CAPW, CREAM, ROOF, .4);
    // the light well on the 1st Street side: roofs at 95 and 80 ft
    R.cap([[-42.7, 9.3], [-37.5, 9.3], [-31.8, 15.4], [-31.8, 17.6], [-37.9, 22.8], [-42.7, 22.8]], [], 95 * FT, GRAV); R.cap([[-48, 7.1], [-42.7, 7.1], [-42.7, 25], [-48, 25]], [], 80 * FT, GRAV); R.walls([[-42.7, 9.3], [-42.7, 22.8]].reverse(), 80 * FT, 95 * FT, CREAM, 0, 0, true); R.walls([[-48, 25], [-48, 7.1]], 0, 80 * FT, CREAM, 0, 0, true);
    // stair heads (125 ft) and the long core (130 ft), from the city layer
    [[-35, 28, -30.8, 38], [-26, 25, -23, 34.8], [-27, 11.4, -24, 22.4], [-25.8, -2.9, -23, 7.8], [-35.7, -5.2, -31.5, 3.5], [14, 25.8, 17.4, 36.8], [20.2, 28.2, 22.9, 38], [23.6, 21.3, 26.7, 31], [17, 17, 22, 20.3], [16.3, 11.1, 27.1, 14.2]].forEach(function (q) { box(q[0], q[1], q[2], q[3], DECK, TOP - .05, CREAM, GRAV); });
    (function () { var o = []; [[-13.9, 9.9, PI], [5.2, 9.9, -PI / 2], [5.2, 13.3, 0], [-13.9, 13.3, PI / 2]].forEach(function (q) { for (var j = 0; j <= 3; j++) { var a = q[2] + j / 3 * PI / 2; o.push([q[0] + 1.5 * Math.cos(a), q[1] + 1.5 * Math.sin(a)]); } }); R.walls(o, DECK, 130 * FT, CREAM, 0); R.cap(o, [], 130 * FT, GRAV); })();
    [[-18, 30], [-40, 32], [-39, 1], [-18, 0], [-17, 18], [8, 17], [34, 30], [37, 25], [10, 1]].forEach(function (q, i) { R.box(q[0], q[1], DECK, 2.2 + (i % 3), 2, 1.2 + (i % 2) * .5, 0, P('#8b8d8c'), P('#9d9f9d')); });
    // the lower pieces on the garage side (80, 100, 80 ft) and the two links: city layer, plain
    box(-5.6, 23.8, -2, 33.6, 0, 80 * FT, CREAM); box(-2, 23.8, 1.7, 33.6, 0, 100 * FT, CREAM); box(1.7, 23.8, 9.9, 33.6, 0, 80 * FT, CREAM); box(-2.1, 33.6, 2.2, 52.6, 0, 10 * FT, CREAM); box(-41.8, 40.8, -23.5, 52.6, 0, 15 * FT, CREAM);

    /* ================================================ THE ENTRANCE BLOCK (30 ft) ================================================ */
    var ET = 9.4, e0 = [22, -34], e1 = [22, -11.3], en = line(e0, e1);
    var er = [[-48, -17.2], [-32.3, -17.2], [-32.3, -34], e0, e1, [19, -11.3], [19, -8.7], [.1, -8.7], [.1, 8.2], [-8.2, 8.2], [-8.2, -8.8], [-48, -8.8]];
    roof(er, ET, 8.7, CAPG, WHITE, GRAV, .5);
    [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6]].forEach(function (q) { R.walls([er[q[0]], er[q[1]]], 0, ET, WHITE, 0, 0, true); }); R.walls([er[11], er[0]], 0, ET, WHITE, 0, 0, true);
    // the street front: a deep white frame, dark glass set far back in it, a slate wall and a thin dark door canopy
    wall(en, 0, ET, WHITE, [[5.9, 20.3, .05, 6.4, LOBBY, 2.6], [.8, 5.9, .05, 4.4, LOBBY, 2.6]]);
    for (k = .8; k < 20.4; k += 1.62) strip(en, k - .05, k + .05, .05, k < 5.8 ? 4.4 : 6.4, SLATE, -2.5); strip(en, .8, 20.3, 3.55, 3.75, SLATE, -2.48);
    bar(en, .8, 11.2, -1.4, -1, 0, 2.9, SLATE); bar(en, 11.4, 20, -2.5, 1.4, 3.35, 3.6, SLATE, SLATE, true);
    strip(en, 0, en.l, 6.75, 6.79, WJ);   // the name over the door is left off: at the map's nearest view its letters break up
    R.paving([[22, -34], [37, -36.2], [42.4, -30.8], [42.4, 3], [40.6, 5], [20.4, 5], [20.4, -9], [22, -11.3]], { size: 1.2, color: '#a39c90', kerb: false, y: .05 });   // the forecourt behind the red wall: paving assumed

    /* the curved entrance canopy under the tower: a cream band on round columns */
    var cr = [[20, -7.6], [22.6, -7.6], [23.2, -3.2], [28, -2.9]]; for (k = 1; k <= 9; k++) { var an = -PI / 2 + k / 9 * PI / 2; cr.push([28.1 + 10.5 * Math.cos(an), 7.6 + 10.5 * Math.sin(an)]); }
    cr.push([38.6, 9.2], [35.6, 10.4], [35.6, 20.6], [31.6, 20.6], [31.6, 6], [20, 4.4]);
    R.walls(cr, 3.75, 4.85, CAPW, 0); roof(cr, 4.85, 4.45, CAPW, CREAM, GRAV, .3); R.cap(cr, [], 3.75, CONC, true);
    [[23.8, -2.2], [28.1, -1.9], [32.3, -.8], [35.6, 2], [37.4, 5.6], [37.5, 8.9], [34.8, 13], [34.8, 16.6], [34.8, 19.9]].forEach(function (q) { R.cyl(q[0], q[1], .32, 0, 3.75, 8, CREAM); });
    R.glow(30, 4, .25, 8, 8, 0, '#ffe2b0', .24); R.glow(25, -23, .25, 4, 10, 0, '#ffe8c4', .2);

    /* the street edge: the red stone wall, the cream planters and clipped hedges, the palms and the small dark-red trees */
    [[[37.3, -36.4], [42.8, -31]], [[42.8, -31], [42.8, 3]]].forEach(function (q) { var n = line(q[0], q[1]); bar(n, 0, n.l, -.4, 0, 0, 2.35, SAND, P('#8b6153')); });
    var pl = [[41, 3.4], [46, 3.4], [46, 20.4], [41, 20.4]]; R.walls(pl, 0, 1.3, CONC, 0); roof(pl, 1.3, 1.1, CAPW, CONC, P('#54483a'), .3);
    R.hedge([[44.6, 4.6], [44.6, 8.6]], 1.1, 1.7, 1.5); R.hedge([[44.4, 11], [44.4, 18.6]], 1.1, 1.4, .9); R.hedge([[42.3, 11], [42.3, 18.6]], 1.1, 1, .6);
    [[47.4, 10.6], [47.4, 20], [47.4, 29.5]].forEach(function (q) { R.palm(q[0], q[1], { h: 7.6, color: '#5c6b40' }); });
    [[46.9, -6.6], [44.6, .6]].forEach(function (q) { R.tree(q[0], q[1], { h: 7.2, r: 3, color: '#5f6a3a' }); }); [[44.6, -11], [44.6, -4.5], [44.8, -19], [44.8, -25]].forEach(function (q, i) { R.tree(q[0], q[1], { h: i < 2 ? 3.8 : 5, r: 1.5, color: i < 2 ? '#54302c' : '#566338' }); });
    R.member([40.6, -9, 0], [40.6, -9, 12], .14, .14, PALE);

    /* ================================================ THE SOUTH BUILDING ================================================ */
    var ST = 100 * FT, SD = 80 * FT, m0 = [35.7, -104.6], m1 = [35.7, -42], m2 = [20.5, -42], se = line(m0, m1), ne = line(m1, m2), LV = [22.68, 18.15, 13.6, 9.2, 4.75], j, s, y;
    function joints(n, a, b, y0, y1, sx, sy, L) { for (var y = y0 + sy; y < y1 - .4; y += sy) strip(n, a, b, y - .03, y + .03, L); for (var s = a + sx; s < b - sx * .4; s += sx) strip(n, s - .03, s + .03, y0, y1, L); }
    // the tan block at the corner: five grey bands wrapped round it; a gridded opening high on the street side
    wall(se, 0, ST, TAN, [[40.4, 51.4, 25.35, 28.1, P('#3d4a5a'), .5, BAND]].concat(LV.map(function (y) { return [57.3, se.l - .001, y - .32, y + .32, BAND, .18, TJ]; })));
    wall(ne, 0, ST, TAN, LV.map(function (y) { return [.001, 7.4, y - .32, y + .32, BAND, .18, TJ]; })); joints(se, 52, se.l, 0, ST, 5.3, 4.53, TJ); joints(ne, 0, ne.l, 0, ST, 7.4, 4.53, TJ); joints(se, 0, 52, 24, ST, 6, 6, TJ);
    for (s = 40.5; s < 51.4; s += .78) strip(se, s - .06, s + .06, 25.35, 28.1, PALE, -.2); strip(se, 40.4, 51.4, 26.7, 26.8, PALE, -.18);
    // its south-west and north-west sides are in no picture: plain panels
    var sw = line([-4, -104.6], m0), nw = line([-4, -56], [-4, -104.6]); wall(sw, 0, ST, TAN); joints(sw, 0, sw.l, 0, ST, 6.6, 4.53, TJ); R.walls([[-4, -56], [-4, -104.6]], 20, ST, TAN, 0, 0, true);
    var mr = [[-4, -104.6], m0, m1, [-4, -42]]; roof(mr, ST, SD, CAPG, TAN, ROOF, .55);
    var cb = [[6, -95.4], [18.9, -95.4], [18.9, -72.9], [20.6, -72.9], [20.6, -55.2], [6, -55.2]]; R.walls(cb, SD, ST, TAN, 0); R.cap(cb, [], ST, GRAV);   // the middle block (100 ft) and the small heads (90 ft) in the roof well: city layer
    [[21.4, -50, 32.4, -46.4], [26.3, -66.8, 30.4, -59.3], [25.8, -80.7, 33.7, -77.3], [-1.6, -72.6, 2.4, -61.6], [-1.5, -103.8, 2, -94.6], [-1.1, -55.2, 3.8, -50.8]].forEach(function (q) { box(q[0], q[1], q[2], q[3], SD, 90 * FT, TAN, GRAV); });
    [[29, -90], [24.5, -70], [28, -54], [12, -48], [2, -85]].forEach(function (q, i) { R.box(q[0], q[1], SD, 3 + i % 2, 2.2, 1.6, 0, P('#8b8d8c'), P('#9d9f9d')); }); [[10, -64], [14, -86], [11, -76]].forEach(function (q) { R.box(q[0], q[1], ST, 3.4, 2.4, 1.3, 0, P('#8b8d8c'), P('#9d9f9d')); });

    /* the stair block: white, a glass stair down its corner, a steel cage on top (top 33.5 m, measured by us) */
    var XT = 33.5, XD = 29.1, sn = line([20.5, -34], [.5, -34]), ss = line([20.5, -42], [20.5, -34]), FL = [[25.2, 28.4], [20.2, 24.75], [15.6, 19.75], [11.2, 15.25], [4.6, 10.8]];
    wall(sn, 0, XD, WHITE, FL.map(function (f) { return [.001, 2.6, f[0], f[1], TEAL, .1, GREY]; }), 0, 9.5); wall(sn, 0, XT, WHITE, [], 9.5, 20); 
    wall(ss, 0, XD, WHITE, FL.map(function (f) { return [6.1, 7.999, f[0], f[1], TEAL, .1, GREY]; }).concat(FL.map(function (f) { return [.05, .8, f[0] + .5, f[1] - .3, GL, .5, WJ]; }))); R.walls([ss.at(0), ss.at(4.4)], XD, XT, WHITE, 0, 0, true);
    FL.forEach(function (f) { strip(sn, 1.27, 1.35, f[0], f[1], GREY, .02); strip(sn, 0, 2.6, f[1] - 1.15, f[1] - 1.07, GREY, .02); strip(ss, 6.1, 8, f[1] - 1.15, f[1] - 1.07, GREY, .02); roll(sn, 0, 2.7, f[1] + .2, .36, GREY, .1); roll(ss, 6, 8, f[1] + .2, .36, GREY, .1); if (f[1] < 28) roll(sn, 2.7, 9.5, f[1] + .1, .16, GREY, .12); });
    strip(sn, 9.46, 9.54, 0, XT, WJ); strip(sn, 2.62, 2.72, 0, XD, GREY, .04); joints(sn, 9.5, 20, 0, XT, 20, 4.53, WJ); joints(ss, .8, 6, 0, XT - 1, 9, 4.53, WJ);
    R.walls([[.5, -34], [.5, -42]], 0, XT, WHITE, 0, 0, true); R.walls([[.5, -42], [20.5, -42]], ST - 1, XT, WHITE, 0, 0, true); R.cap([[.5, -42], [20.5, -42], [20.5, -37.6], [11, -37.6], [11, -34], [.5, -34]], [], XT, CAPG); R.walls([[20.5, -37.6], [11, -37.6], [11, -34]], XD, XT, WHITE, 0, 0, true); R.cap([[11, -37.6], [20.5, -37.6], [20.5, -34], [11, -34]], [], XD, GRAV);
    (function () { var a = [21.1, -37.9], b = [21.1, -33.4], c = [10.9, -33.4], H0 = 28.9, H1 = 33.85, MS = R.L.mesh('#77818f', .35, .3);
      [[a, b], [b, c]].forEach(function (q) { var n = line(q[0], q[1]), z = Math.round(n.l / 1.5); R.walls([q[0], q[1]], H0, 31.2, MS, 0, 0, true); R.walls([q[1], q[0]], H0, 31.2, MS, 0, 0, true);
        for (var i = 0; i <= z; i++) { var p = n.at(n.l * i / z); R.member([p[0], p[1], H0], [p[0], p[1], H1], .16, .16, STEEL); }
        [H0, 30.1, 31.2, 32.5, H1].forEach(function (h) { R.member([q[0][0], q[0][1], h], [q[1][0], q[1][1], h], .15, .15, STEEL); }); });
      [[15, -35.4], [19.4, -35.4], [15, -33.4]].forEach(function (p) { R.member([p[0], p[1], XD], [p[0], p[1], H1], .3, .3, STEEL); }); R.member([11, -35.4, H1], [21.1, -35.4, H1], .16, .2, STEEL); [13, 16.4, 19.4].forEach(function (u) { R.member([u, -37.6, H1], [u, -33.4, H1], .14, .16, STEEL); }); })();

    /* the red brick wing at the north-west end: rows of small windows, each with a grey fin beside it */
    var bn = line([.5, -42], [-37, -42]), bh = []; [24.55, 21.2, 15.55].forEach(function (y) { for (var s = 8.7; s < 36; s += 4.55) bh.push([s, s + 1.5, y - .6, y + .6, GL, .3, BRK]); });
    wall(bn, 0, ST, BRICK, bh); bh.forEach(function (h) { var p = bn.at(h[1], .02), q = bn.at(h[1] + .55, .7); R.walls([p, q], h[2], h[3], BAND, 0, 0, true); R.walls([q, p], h[2], h[3], BAND, 0, 0, true); });
    var wr = [[-37, -63], [-25.7, -63], [-25.7, -56], [-4, -56], [-4, -42], [-37, -42]]; R.walls([[-37, -42], [-37, -63], [-25.7, -63], [-25.7, -56], [-4, -56]], 0, ST, BRICK, 0, 0, true); roof(wr, ST, 28.6, CAPG, BRK, ROOF);
    // the lower roofs behind it toward 1st Street (72 and 100 ft in the city layer; in no picture, plain)
    var lo = [[-26, -104.6], [-4, -104.6], [-4, -56], [-25.7, -56], [-25.7, -63], [-37, -63], [-34.9, -85], [-26, -85]]; R.walls([[-34.9, -85], [-37, -63]].reverse(), 0, 23, TAN, 0, 0, true); R.walls([[-26, -104.6], [-4, -104.6]], 0, 23, TAN, 0, 0, true); R.walls([[-26, -85], [-26, -104.6]], 0, 23, TAN, 0, 0, true); roof(lo, 23, 72 * FT, CAPG, TAN, GRAV);
    joints(line([-26, -104.6], [-4, -104.6]), 0, 22, 0, 23, 6.6, 4.53, TJ);
    var wc = [[-33.4, -100.6], [-25.6, -100.6], [-25.6, -85], [-34.9, -85]]; R.walls(wc, 0, ST, TAN, 0); roof(wc, ST, 29.4, CAPG, TAN, ROOF); box(-32.3, -42, .5, -34, 0, 15 * FT, TAN, GRAV);
    [[-16, -70], [-14, -90], [-30, -73]].forEach(function (q) { R.box(q[0], q[1], 72 * FT, 4.2, 2.6, 1.8, 0, P('#8b8d8c'), P('#9d9f9d')); });

    /* the louvred stretch along Casino Center Boulevard: dark louvres with folded grey metal panels set in, white at its north end */
    var LT = 24.5, L2 = 26.9, l0 = [44, -94.5], l1 = [44, -52.5], l2 = [35.7, -52.5], ls = line(l0, l1), ln = line(l1, l2), Y0 = 5.2;
    R.walls([l0, l1], 0, LT, DLOU, 0, 0, true); R.walls([ls.at(0), ls.at(17)], LT, L2, DLOU, 0, 0, true);
    for (y = Y0 + .45; y < L2 - .3; y += .62) strip(ls, 0, y > LT - .4 ? 17 : ls.l - .4, y - .13, y + .13, SLAT, .04); for (s = 1.5; s < ls.l; s += 1.5) strip(ls, s - .05, s + .05, Y0, s < 17 ? L2 : LT, SLAT, .06);
    [[16.2, 41.4, 15.45, 18.6], [.3, 26.6, 20, 23.1], [.3, 26.6, 11, 14.05], [16.2, 41.4, 6.4, 9.5]].forEach(function (q) {
      var w = 1.5, x; strip(ls, q[0], q[1], q[2], q[3], GREY, .09); for (x = q[0]; x + w <= q[1] + .3; x += w) { var e = Math.min(q[1], x + w), a = ls.at(x, .1), b = ls.at(x + w * .55, .42), c = ls.at(e, .1); R.walls([a, b], q[2], q[3], RIB, 0, 0, true); R.walls([b, c], q[2], q[3], GREY, 0, 0, true); R.cap([a, b, c], [], q[3], RIB); } });
    bar(ls, 41.35, 42.05, 0, .16, Y0, LT, GREY); bar(ls, 0, 17.2, -.6, .5, L2 - .1, L2 + .25, PALE, PALE); bar(ls, 17, 42.3, -.6, .5, LT - .05, LT + .3, PALE, PALE);
    wall(ln, 0, LT, PALE, [[.95, 2.65, 18.8, 24.1, DLOU, .15, GREY], [.95, 2.65, 9.75, 15.55, DLOU, .15, GREY]]); strip(ln, 0, .93, 4.5, LT, GREY, .02); [[15.57, 18.78], [5, 9.73]].forEach(function (q) { strip(ln, .93, 2.67, q[0], q[1], GREY, .02); });
    [[18.8, 24.1], [9.75, 15.55]].forEach(function (q) { for (y = q[0] + .3; y < q[1]; y += .45) strip(ln, .97, 2.63, y - .1, y + .1, SLAT, -.08); }); strip(ln, 6.26, 6.32, 4, LT, WJ); for (y = 7; y < LT; y += 3.4) strip(ln, 2.67, ln.l, y - .025, y + .025, WJ); bar(ln, -.3, ln.l, 0, .4, LT - .05, LT + .3, PALE, PALE);
    R.cap([l1, l2, [35.7, -77.5], [44, -77.5]], [], LT, ROOF); R.cap([[35.7, -94.5], l0, [44, -77.5], [35.7, -77.5]], [], L2, ROOF); R.walls([[44, -77.5], [35.7, -77.5]], LT, L2, PALE, 0, 0, true);

    /* the brick end on Casino Center: one tall slit, a lower step at the far corner; brick is carried round it (that side is in no picture) */
    var br = [[35.7, -104.7], [45, -104.7], [45, -94.4], [35.7, -94.4]], bs = line(br[1], br[2]); R.walls([br[0], br[1]], 0, 26.9, BRICK, 0, 0, true);
    wall(bs, 0, 26.9, BRICK, [], 0, 2); wall(bs, 0, 30.9, BRICK, [[4, 4.8, 7, 24.4, GL, .35, BRK]], 2); R.walls([br[2], br[3]], 0, 30.9, BRICK, 0, 0, true); R.cap([[35.7, -104.7], [45, -104.7], [45, -102.7], [35.7, -102.7]], [], 26.9, GRAV); R.walls([[35.7, -102.7], [45, -102.7]], 26.9, 30.9, BRICK, 0, 0, true); var b2 = [[35.7, -102.7], [45, -102.7], [45, -94.4], [35.7, -94.4]]; roof(b2, 30.9, 30.3, CAPG, BRK, GRAV, .4);

    /* the street base: red brick with small windows, a glazed corner, and the white frame standing in front of the louvres */
    var c0 = [44.7, -94.4], c1 = [44.7, -39.2], c2 = [22, -34.1], bb = line(c0, c1), BT = 4, FT0 = 4.9, FT1 = 6.5;
    R.walls([[c0[0] - .5, c0[1]], [c1[0] - .5, c1[1] - .3]], 0, BT, GREY, 0, 0, true); R.cap([[35.7, -94.4], [44.7, -94.4], [44.7, -39.2], [22, -34.1], [20.5, -42], [35.7, -42]], [], BT, GRAV);
    wall(bb, 0, BT, BRICK, [[10, 12.4, 2.5, 3.2, GW, .2, GREY], [18.4, 21.6, 2.5, 3.3, LIT, .2, GREY], [28.4, 33.6, 2.5, 3.3, LIT, .2, GREY]], 0, 39.8); strip(bb, 39.8, bb.l, 0, .5, GREY, 0); strip(bb, 39.8, bb.l, .5, 3, LOBBY, 0); strip(bb, 39.8, bb.l, 3, BT, WHITE, 0); for (s = 40.4; s < bb.l; s += 1.9) strip(bb, s - .05, s + .05, .5, 3, GREY, .04);
    bar(bb, 16, bb.l, -1.3, .05, FT0, FT1, WHITE, CAPG, true); [17, 25, 33].forEach(function (x) { bar(bb, x, x + .4, -1.1, -.6, BT, FT0, GREY); });
    var bf = line(c1, c2); wall(bf, 0, BT, WHITE, [[.4, 5.6, .5, 3, LOBBY, .15, GREY]]); bar(bf, 0, 8.2, -1.3, .05, FT0, FT1, WHITE, CAPG, true); bar(bf, 6.3, 8.2, -1.3, .05, 0, FT0, WHITE); 
    [[47.2, -56], [47.2, -65], [47.2, -73], [47.2, -82]].forEach(function (q) { R.palm(q[0], q[1], { h: 11, color: '#4a5c36' }); });

    var res = R.finish();
    /* the city keeps off the real outlines (the garage next door is left alone) */
    res.masks = [K.offset([[-48, -17.2], [-32.3, -17.2], [-32.3, -34], [22, -34], [37, -36], [42.6, -31], [42.6, 3.4], [46, 3.4], [46, 20.4], [44.1, 21], [44.1, 41], [-48, 41]], -.8), K.offset([[-37, -42], [-37, -63], [-34.9, -85], [-33.4, -100.6], [-26, -104.6], [45, -104.6], [45, -39], [22, -34], [-32, -34]], -.8)];
    if (/[?&]lmstatsD=1/.test(location.search)) console.log('LMSTATS L-detention-center tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
