/* Landmark: Auric Symphony Park, 250 Promenade Place, Las Vegas: five storeys, four of apartments over the shops, round a pool court, a second court and
   a garage. Not a project: no dot, no card. Sources and every figure: models/notes-auric.md.
   - Outline: OpenStreetMap way 1079110805, jogs under a metre straightened. The garage in the middle has no outline of its own in our file.
   - Drawn in the block's own grid: x along City Parkway (28 degrees east of north), y toward Promenade Place (west-north-west); rot 61.9.
   - The walls are laid out from photographs flattened onto the outline: the drone photograph (City of Las Vegas, 2021-09-23) and the developer's
     photographs (southernland.com). The numbers in the lists below are metres along each wall, from its left end as seen from outside.
   In no picture, so left plain: the north end, City Parkway beyond the south corner, the garage inside, the walls hidden behind other wings. */
(function () {
'use strict';
VDMModels.define('L-auric', {
  name: 'Auric Symphony Park',
  category: 'Non-Tourism',
  lng: -115.15097, lat: 36.170526,
  clear: 0, rot: 61.9,
  note: 'Outline: OpenStreetMap way 1079110805. Five storeys counted on the photographs. Heights and bays measured by us on photographs (City of Las ' +
    'Vegas drone picture, 2021-09-23; the developer, southernland.com), give or take 1 m. The north end, most of City Parkway and the garage are in no ' +
    'picture and stay plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c4', material: { stone: '#aaa49c', glass: '#3c5658', coat: .5, light: '#ffdca8' } });
    var P = function (c, k) { return R.L.paint(c, k == null ? .02 : k); };
    var GREY = P('#b3aa9e'), WHITE = P('#dad5ca'), PINK = P('#ac9c91'), TAUPE = P('#978c8a'), DTAUPE = P('#5f5757'), DGREY = P('#67655f'), BLUE = P('#3c5f70'), JOINT = P('#85817c', .01), JOINTB = P('#2d4a58', .01),
      FRAME = P('#222326', .01), DARK = P('#2a292b', .01), BACK = P('#8f8a84'), ROOF = R.L.concrete(.005, '#c4c0b8'), BLOCK = R.L.brick('#a39486'), TAN = P('#a08f7e'), UNIT = P('#6a6259'), RACK = P('#cfd0d2'),
      DECK = R.L.concrete(.005, '#7d7a75'), LINE = P('#c9c6bf'), WOOD = P('#8a5a3a'), CONC = P('#a8a198');
    var GL = [P('#46615f'), P('#364a4e'), P('#587672'), P('#2c383c')], BLIND = P('#8fa79b'), LIT = R.L.light('#ffd9a0', .5), RAIL = R.L.mesh('#2b2c2f', .62, .12), GRAIL = R.L.mesh('#56686b', .35, .1),
      GLOWP = R.L.light('#ffd9a0', .3), GR1 = R.L.leaf('#3a5228', .05), GR2 = R.L.leaf('#6f8a35', .05), STRIP = R.L.light('#ffe2b0', .9);
    var F = [0, 0, 4.95, 8.3, 11.65, 15], T = 19.6, OPEN = 2.7, B0 = 4.95;    // F[2] to F[5]: the floors above the shops
    var ALL = [2, 3, 4, 5], UP = [3, 4, 5];

    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { o = o || 0; return [A[0] + x * s + y * o, A[1] + y * s - x * o]; } }; }
    function quad(n, s0, s1, z0, z1, L, o) { if (s1 - s0 > .01 && z1 - z0 > .01) R.walls([n.at(s0, o), n.at(s1, o)], z0, z1, L, 0, s0, true); }
    function cross(n, s, o0, o1, z0, z1, L) { R.walls([n.at(s, o0), n.at(s, o1)], z0, z1, L, 0, 0, true); R.walls([n.at(s, o1), n.at(s, o0)], z0, z1, L, 0, 0, true); }
    function bar(n, s0, s1, o0, o1, z0, z1, L, top, under) { var g = [n.at(s0, o0), n.at(s0, o1), n.at(s1, o1), n.at(s1, o0)]; R.walls(g, z0, z1, L, 0, 0, true); if (top !== false) R.cap(g, [], z1, top || L); if (under) R.cap(g, [], z0, under === true ? L : under, true); }
    function pane() { var r = R.rand(); return r < .1 ? LIT : r < .3 ? BLIND : GL[Math.floor(R.rand() * 4)]; }

    /* ---- pieces of a wall ---- */
    function door(n, a, b, z, o, h) { var m = (a + b) / 2; h = h || 2.35; quad(n, a, b, z, z + h, FRAME, o + .05); quad(n, a + .09, m - .05, z + .08, z + h - .1, pane(), o + .1); quad(n, m + .05, b - .09, z + .08, z + h - .1, pane(), o + .1); }
    /* one sash window: dark frame, blind or sky in the upper half, darker glass below */
    function sash(n, a, b, l, o) { var z = F[l] + .85, h = 1.72, m = z + .84, p = pane(); o = o || 0; quad(n, a, b, z, z + h, FRAME, o + .06); quad(n, a + .07, b - .07, m + .04, z + h - .07, p, o + .11); quad(n, a + .07, b - .07, z + .07, m - .04, p === LIT ? LIT : GL[3], o + .11); }
    function pair(n, a, fl, o, w, g) { w = w || .92; g = g || .22; fl.forEach(function (l) { sash(n, a, a + w, l, o); sash(n, a + w + g, a + 2 * w + g, l, o); }); }
    function wide(n, a, b, l, o) { var z = F[l] + .75, w = (b - a) / 3, i; o = o || 0; quad(n, a, b, z, z + 1.85, FRAME, o + .06); for (i = 0; i < 3; i++) quad(n, a + i * w + .06, a + (i + 1) * w - .06, z + .08, z + 1.77, pane(), o + .11); }
    function guard(n, a, b, z, o, L) { quad(n, a, b, z + .06, z + 1.08, L || RAIL, o); R.walls([n.at(b, o - .02), n.at(a, o - .02)], z + .06, z + 1.08, L || RAIL, 0, 0, true); bar(n, a, b, o - .05, o + .03, z + 1.06, z + 1.13, FRAME); }
    function joints(n, a, b, zs, L) { (zs || [8.05, 11.4, 14.75]).forEach(function (z) { quad(n, a, b, z, z + .06, L || JOINT, .035); }); }

    /* a wall with real recesses. tone: [[to, look], ...] along the wall; bays: {a, b, f floors, d depth, back, slab, dr doors, noR, noL, rail} */
    function facade(n, z0, z1, tone, bays) {
      function paint(s0, s1, a, b) { var p = 0; tone.forEach(function (t) { var x0 = Math.max(s0, p), x1 = Math.min(s1, t[0]); if (x1 > x0) quad(n, x0, x1, a, b, t[1], 0); p = t[0]; }); }
      var s = 0; bays = (bays || []).slice().sort(function (p, q) { return p.a - q.a; });
      bays.forEach(function (c) {
        paint(s, c.a, z0, z1); var z = z0, d = c.d || 1.5, bk = c.back || BACK, sl = c.slab || WHITE;
        c.f.forEach(function (l) { var a = F[l], b = a + (c.h || OPEN), g; if (a > z + .01) paint(c.a, c.b, z, a);
          quad(n, c.a, c.b, a, b, bk, -d); if (!c.noL) R.walls([n.at(c.a, 0), n.at(c.a, -d)], a, b, bk, 0, 0, true); if (!c.noR) R.walls([n.at(c.b, -d), n.at(c.b, 0)], a, b, bk, 0, 0, true);
          g = [n.at(c.a, -d), n.at(c.a, 0), n.at(c.b, 0), n.at(c.b, -d)]; R.cap(g, [], a, CONC); R.cap(g, [], b, sl, true);
          bar(n, c.a, c.b, 0, c.out || .1, a - .62, a, sl, sl, true);
          (c.dr || [[.25, .75]]).forEach(function (q) { var w = c.b - c.a; door(n, c.a + w * q[0], c.a + w * q[1], a, -d); });
          if (c.rail !== 0) { guard(n, c.a, c.b, a, c.out ? c.out - .06 : -.06, c.rail); if (c.out > .3) [c.a + .03, c.b - .03].forEach(function (q) { cross(n, q, 0, c.out - .06, a + .06, a + 1.08, RAIL); }); }
          z = b; });
        if (z < z1) paint(c.a, c.b, z, z1); s = c.b; });
      paint(s, n.l, z0, z1);
    }
    /* foot of a wall: a band of split-face block over set-back glazing between piers */
    function shops(n, a, b, piers, o) { o = o || {}; var d = o.d || 1.1, zt = o.z || 3.7; quad(n, a, b, zt, B0, o.L || BLOCK, .08); R.walls([n.at(a, .08), n.at(b, .08), n.at(b, 0), n.at(a, 0)], B0 - .02, B0, o.L || BLOCK, 0, 0, true); R.cap([n.at(a, 0), n.at(a, .08), n.at(b, .08), n.at(b, 0)], [], B0, BLOCK);
      for (var g = a, h; g < b - .05; g = h) { h = Math.min(b, g + (g === a ? .85 : 1.6)); quad(n, g, h, 0, zt, R.rand() < .22 ? GLOWP : GL[R.rand() < .5 ? 1 : 3], -d); } R.cap([n.at(a, -d), n.at(a, .08), n.at(b, .08), n.at(b, -d)], [], zt, DARK, true); [a, b].forEach(function (s) { cross(n, s, -d, 0, 0, zt, BLOCK); });
      for (var s = a + .8; s < b - .3; s += 1.6) quad(n, s, s + .1, 0, zt, FRAME, -d + .06); quad(n, a, b, 2.75, 2.9, FRAME, -d + .07); (piers || []).forEach(function (p) { bar(n, p - .5, p + .5, -d, .08, 0, zt, BLOCK, false); }); }
    function foot(n, a, b) { quad(n, a == null ? 0 : a, b == null ? n.l : b, 0, B0, BLOCK, 0); }
    /* a panel that rises above the roof edge, half a metre thick */
    function rise(n, a, b, z, L, o) { bar(n, a, b, -.5, o || .03, T - .02, z, L, ROOF); }

    /* ================= the outline, counter-clockwise from the corner of Promenade Place and the park ================= */
    var RING = [[-83, 55.4], [-83, 49.6], [-86, 49.6], [-86, 35.9], [-84.8, 35.9], [-84.8, 33.1], [-85.6, 33.1], [-85.6, 21.3], [-84.8, 21.3], [-84.8, 4.5], [-72.6, 4.5], [-72.6, -13.3], [-61.2, -13.3], [-61.2, 30.6],
      [-58.8, 30.6], [-58.8, 31.9], [-30.4, 31.9], [-30.4, -20.3], [-28.2, -20.3], [-28.2, -24.4], [-68.4, -24.4], [-68.4, -23.9], [-84, -23.9], [-84, -27.9], [-85, -27.9], [-85, -41.3], [-81.5, -41.3], [-81.5, -48.4],
      [-67.2, -48.4], [-67.2, -45.4], [-11.9, -45.4], [1.5, -46.5], [1.5, -43.3], [9.2, -43.3], [9.2, -32.8], [-17.3, -32.8], [-17.3, 21.6], [52.2, 21.6], [52.2, 4], [77.4, 4], [77.4, -19.2], [52.3, -19.2], [52.3, -29.1],
      [44.4, -29.1], [44.4, -32.8], [20.5, -32.8], [20.5, -42.4], [24.6, -42.6], [24.6, -46], [62.2, -46], [62.2, -41.7], [82.4, -41.7], [82.4, -46.8], [101.9, -46.8], [100.9, 18.4], [42.5, 35], [-13.6, 35], [-13.6, 30.6],
      [-17.9, 30.6], [-17.9, 45.2], [-20, 45.2], [-20, 49.1], [-29.5, 49.1], [-29.5, 50.1], [-35.3, 50.1], [-35.3, 48.6], [-40.2, 48.6], [-40.2, 50.1], [-51.2, 50.1], [-51.2, 48.8], [-56.1, 48.8], [-56.1, 53.6], [-69.8, 53.6], [-69.8, 55.4]];
    var N = RING.map(function (p, i) { return face(p, RING[(i + 1) % RING.length]); }), DONE = {};
    function wall(i, z0, tone, bays) { DONE[i] = 1; facade(N[i], z0, T, tone, bays); return N[i]; }
    (function () { var q = K.offset(RING, .35); R.band(RING, q, T, T, WHITE); R.walls(q.slice().reverse(), T - .5, T, WHITE, 0); R.cap(q, [], T - .5, ROOF); })();

    /* ================= the corner block at Promenade Place and the park: white frame, blue band, balconies that turn the corner ================= */
    (function () {
      var n = wall(2, B0, [[13.7, GREY]], [{ a: 9.5, b: 12.8, f: ALL, back: BLUE, dr: [[.35, .9]] }]), s, w = face([-86, 55.4], [-86, 35.9]), g = face([-69.8, 55.4], [-86, 55.4]);
      ALL.forEach(function (l) { sash(n, .95, 1.8, l); sash(n, 2.7, 3.6, l, .06); sash(n, 5.4, 6.3, l, .06); sash(n, 6.5, 7.4, l, .06); }); quad(n, 2.6, 7.5, 5.6, 18, BLUE, .06); joints(n, 0, 2.6); joints(n, 7.5, 9.5);
      wall(RING.length - 1, B0, [[4.7, PINK], [13.2, GREY]], []); s = N[RING.length - 1]; ALL.forEach(function (l) { sash(s, 1.8, 2.65, l); sash(s, 2.9, 3.75, l); wide(s, 10, 12.4, l); var z = F[l] + 1.3; quad(s, 6.6, 7.6, z, z + 1.15, FRAME, .06); quad(s, 6.7, 7.5, z + .08, z + 1.07, pane(), .11); }); joints(s, 0, 13.2);
      // the open corner: floors, post, the head over it
      wall(0, B0, [[5.8, BACK]]); wall(1, B0, [[3, BACK]]);
      ALL.forEach(function (l) { door(N[0], 1.6, 4.2, F[l], 0); door(N[1], .6, 2.4, F[l], 0); bar(w, 0, 5.8, -3, .1, F[l] - .62, F[l], WHITE, CONC, WHITE); guard(w, .3, 5.8, F[l], -.05); guard(g, 13.2, 16, F[l], -.05); });
      bar(w, 0, .32, -.32, .02, B0 - .3, 17.75, WHITE); bar(w, 0, 5.8, -3, 0, 17.7, 19.3, GREY, GREY, WHITE);
      // blue band set under the white frame, the frame itself and its two columns
      quad(w, 0, 14, 19.25, 20.3, BLUE, .05); quad(g, 4.7, 16.2, 19.25, 20.3, BLUE, .05); quad(w, 14, 18.7, 17.7, 20.3, BLUE, .05); quad(g, 0, 4.7, T - .1, 20.3, PINK, 0); quad(w, 18.7, 19.5, T - .1, 20.3, GREY, 0);
      bar(w, -.35, 19.5, -.9, .35, 20.3, 21.35, WHITE, WHITE, true); bar(g, -1, 15.3, -.9, .35, 20.3, 21.35, WHITE, WHITE, true); R.walls([[-85.1, 54.5], [-85.1, 36], [-70, 36], [-70, 54.5]], T - .5, 21.35, WHITE, 0);
      bar(w, 18.65, 19.5, -.2, .35, 0, 20.3, WHITE); bar(g, -1.05, .1, -.6, .4, 0, 20.3, WHITE);
      shops(w, 0, 19.4, [12.4], { d: .9, L: DARK }); shops(g, 0, 16.2, [5, 10.5], { d: .5, L: GREY });
      bar(w, -.4, 14.6, 0, 1.5, 4.25, 4.55, DARK, DARK, true);
      // the dark steel pergola over the terrace on Promenade Place
      [[-71.7, 56], [-79.4, 56], [-87.2, 56], [-71.7, 61.6], [-79.4, 61.6], [-87.2, 61.6]].forEach(function (p) { R.box(p[0], p[1], 0, .25, .25, 4.5, 0, FRAME); }); [55.8, 61.6].forEach(function (y) { R.member([-71.5, y, 4.55], [-87.4, y, 4.55], .2, .4, FRAME); });
      for (s = 0; s <= 22; s++) R.member([-71.7 - s * .705, 55.8, 4.72], [-71.7 - s * .705, 61.7, 4.72], .16, .12, FRAME); R.paving([[-88, 55.6], [-71, 55.6], [-71, 62.2], [-88, 62.2]], { color: '#9d958b', size: .9, y: .07, kerb: .1 });
    })();

    /* ================= the park front: the grey link, the taupe metal bay over the entrance, the grey bay with a white end ================= */
    (function () {
      var a = wall(4, B0, [[2.8, GREY]]), b, c, i; wall(3, B0, [[1.2, GREY]]); wall(5, B0, [[.8, TAUPE]]); wall(7, B0, [[.8, TAUPE]]); foot(N[3]); foot(N[7]); joints(a, 0, 2.8, [8.1, 11.6, 15.1]); shops(a, 0, 2.8, []);
      b = wall(6, B0, [[11.8, TAUPE]], [{ a: 5.1, b: 11.1, f: UP, back: DGREY, slab: DGREY, dr: [[.03, .42], [.54, .97]], h: 2.55 }]);
      quad(b, .8, 3.4, 5.6, 17.6, DGREY, .03); pair(b, 1, ALL, .04, .98, .25); joints(b, 3.4, 5.1, [6.9, 8.6, 10.3, 12, 13.7, 15.4, 17.6], P('#786f6e', .01)); joints(b, 0, 11.8, [18.4], P('#786f6e', .01)); for (i = 1.97; i < 11; i += 1.97) quad(b, i, i + .05, 17.7, 20.3, P('#786f6e', .01), .035);
      rise(b, 0, 11.8, 20.4, TAUPE); bar(b, 4.4, 11.7, 0, 1.7, 5.7, 6.7, TAUPE, TAUPE, WOOD);
      // the way through to the court
      foot(b, 0, .7); foot(b, 4.4, 5.2); foot(b, 11.1, 11.8); shops(b, .7, 4.4, [], { d: .5 }); quad(b, 5.2, 11.1, 0, B0, DARK, -5); cross(b, 5.2, -5, 0, 0, B0, TAN); cross(b, 11.1, -5, 0, 0, B0, TAN); R.cap([b.at(5.2, -5), b.at(5.2, 0), b.at(11.1, 0), b.at(11.1, -5)], [], B0, WOOD, true); quad(b, 6.6, 9.7, 0, 3.4, LIT, -4.95);
      c = wall(8, B0, [[14, GREY], [16.8, WHITE]], [{ a: 3.5, b: 9.6, f: ALL, dr: [[.02, .27], [.42, .82]] }]); pair(c, .6, ALL, 0, .98, .22); pair(c, 11.2, ALL, 0, .88, .22); joints(c, 0, 3.5); joints(c, 9.6, 16.8);
      shops(c, 0, 16.8, [.5, 4.9, 9.4, 13.9]); [16.2, 6.4].forEach(function (z) { quad(c, 15.2, 15.32, z, z + 2, STRIP, .1); });
      wall(9, B0, [[12.2, WHITE]]); joints(N[9], 0, 12.2);
    })();

    /* ================= the blue wall set back beside the terrace, its corner balconies ================= */
    (function () {
      var n = wall(10, B0, [[17.8, BLUE]]), e = face([-72.6, -13.3], [-61.2, -13.3]), i; joints(n, 2.9, 17.8, null, JOINTB); [[14.4, 5], [12.1, 4], [14.5, 3], [7.6, 5], [6.6, 4], [8.4, 3]].forEach(function (q) { sash(n, q[0], q[0] + 1.05, q[1]); });
      wall(11, B0, [[11.4, GREY]]); rise(n, 0, 17.8, 20.5, BLUE); bar(e, 0, 5.6, 0, 1.9, 17.9, 20.5, BLUE, ROOF, WHITE); rise(e, 0, 11.4, 20.5, BLUE);
      UP.forEach(function (l) { bar(e, 0, 5, 0, 1.9, F[l] - .62, F[l], WHITE, CONC, true); guard(e, 0, 5, F[l], 1.84); cross(e, .05, 0, 1.84, F[l] + .06, F[l] + 1.08, RAIL); cross(e, 4.95, 0, 1.84, F[l] + .06, F[l] + 1.08, RAIL); door(e, 1.2, 3.6, F[l], 0); }); [2].forEach(function (l) { door(e, 1.2, 3.6, F[l], 0); });
      // the terrace over the shops: block front, glass guard, planters, the pergola with its timber slats
      var g = [[-84.4, 4.5], [-84.4, -23.9], [-61.2, -23.9], [-61.2, -13.3], [-72.6, -13.3], [-72.6, 4.5]], f = face([-84.4, 4.5], [-84.4, -23.9]), k = face([-61.2, -23.9], [-61.2, -13.3]);
      R.cap(g, [], B0, R.L.paving ? R.L.paving('#a39c92') : CONC); shops(f, 0, 28.4, [.5, 5.6, 10.6, 15.7, 20.8, 25.9]); guard(f, 0, 28.4, B0, -.1, GRAIL); quad(k, 0, 10.6, 0, B0, BLOCK, 0); guard(k, 0, 10.6, B0, -.1, GRAIL);
      [[-83.2, 0], [-83.2, -5.7], [-83.2, -11.4], [-83.2, -17.2], [-78.4, 0], [-78.4, -5.7], [-78.4, -11.4], [-78.4, -17.2]].forEach(function (p) { R.box(p[0], p[1], B0, .28, .28, 3, 0, FRAME); }); [-83.4, -78.2].forEach(function (x) { R.member([x, .9, 8.05], [x, -18.2, 8.05], .2, .42, FRAME); });
      for (i = 0; i < 27; i++) R.member([-83.6, .7 - i * .7, 8.15], [-78, .7 - i * .7, 8.15], .3, .14, WOOD);
      [[-75.6, 1], [-75.4, -8], [-74.6, -20.5], [-82.4, 2.8]].forEach(function (p) { R.box(p[0], p[1], B0, 1.6, 1.6, .7, 0, CONC); R.tree(p[0], p[1], { h: 4, r: 1.3, y0: B0 + .5, color: '#5d7038', k: .08 }); });
    })();

    /* ================= the south end of the east wing: white frame, open top-floor loggia at the City Parkway corner ================= */
    (function () {
      var a = wall(22, B0, [[4, GREY]]), n, e = face([-85, -48.4], [-67.2, -48.4]), w = face([-85, -27.9], [-85, -48.4]), i, l; wall(23, 0, [[1, WHITE]]); foot(a); [5, 3].forEach(function (q) { sash(a, 1, 1.9, q); });
      n = wall(24, B0, [[4, WHITE], [8.4, PINK], [13.4, GREY]], [{ a: 1.4, b: 3.9, f: ALL, back: BLUE, dr: [[.15, .85]] }, { a: 8.4, b: 13.4, f: [5], h: 3.3, d: 4, noR: 1, dr: [[.1, .5], [.52, .92]], back: BLUE, rail: GRAIL }]);
      pair(n, 4.8, ALL, 0, .95, .3); quad(n, 9.9, 12.3, 5.4, 14.2, BLUE, .06); [2, 3, 4].forEach(function (q) { sash(n, 10.1, 11, q, .06); sash(n, 11.2, 12.1, q, .06); }); joints(n, 4, 8.4); quad(n, 8.4, 13.4, 18.3, 20.5, BLUE, .05); rise(n, 0, 13.4, 20.5, BLUE, .02);
      wall(25, B0, [[3.5, BACK]]); wall(26, B0, [[7.1, BACK]]); [2, 3, 4, 5].forEach(function (q) { door(N[26], 1, 3.6, F[q], 0); door(N[26], 4.2, 6.6, F[q], 0); bar(w, 13.4, 20.5, -3.5, .1, F[q] - .62, F[q], WHITE, CONC, WHITE); guard(w, 13.4, 20.4, F[q], -.05, q === 5 ? GRAIL : null); guard(e, 0, 3.5, F[q], -.05, q === 5 ? GRAIL : null); });
      bar(w, 13.4, 20.5, -3.5, .05, 18.3, 20.45, BLUE, ROOF, WOOD);
      // the City Parkway side as photographed beside Parc Haven
      wall(27, B0, [[4.8, GREY], [11.1, BLUE], [14.3, GREY]]); i = N[27]; [2, 3, 4].forEach(function (q) { wide(i, .6, 3.8, q); sash(i, 6.4, 7.5, q); sash(i, 9.4, 10.5, q); }); quad(i, 0, 4.8, 15, 20.5, BLUE, .05); quad(i, .2, 4.7, 15.1, 18.2, DARK, .08); guard(i, 0, 4.8, 15, .2, GRAIL); quad(i, 4.8, 11.1, 14.4, 15, GREY, .05);
      quad(i, 5.4, 7.5, 15.3, 18, FRAME, .07); quad(i, 5.5, 7.4, 16.2, 17.9, GL[2], .12); quad(i, 5.5, 7.4, 15.4, 16.1, GL[1], .12); rise(i, 0, 14.3, 20.5, BLUE, .02); bar(i, 11.4, 12.4, 0, .4, 0, 20.5, WHITE);
      // the frame: two columns and the head
      bar(w, -.05, 1.1, -.9, .4, 0, 20.5, WHITE); bar(w, 19.7, 20.8, -.8, .4, 0, 20.5, WHITE); bar(w, 0, 20.8, -.9, .4, 20.5, 21.7, WHITE, WHITE, true); bar(e, -.3, 15.9, -.9, .4, 20.5, 21.7, WHITE, WHITE, true); R.walls([[-84.1, -28], [-84.1, -47.5], [-70, -47.5], [-70, -28]].slice().reverse(), T - .5, 21.7, WHITE, 0);
      shops(w, 0, 20.5, [4.4, 9.4, 14.6], { d: .6 }); shops(e, 0, 17.8, [5, 10.5, 15.6], { d: .6 }); bar(w, 2.8, 20.9, 0, 1.4, 3.85, 4.15, DARK, DARK, true); quad(a, 3.2, 4, T, 20.6, GREY, 0);
    })();

    /* ================= Promenade Place, from the white column north: read off the drone photograph ================= */
    (function () {
      var L = RING.length, i, n, A = L - 13;    // A: the edge that starts at [-20, 49.1]
      n = wall(L - 2, B0, [[1.8, GREY]]); foot(n);
      n = wall(L - 3, B0, [[3.4, GREY], [6.3, PINK], [13.7, GREY]], [{ a: .3, b: 3.2, f: ALL, out: .7, dr: [[.35, .85]] }, { a: 6.5, b: 10.6, f: ALL, out: .7, dr: [[.35, .85]] }]); pair(n, 3.8, ALL, 0, .95, .3); joints(n, 10.6, 13.7); ALL.forEach(function (l) { sash(n, 11.3, 12.1, l); }); rise(n, 3.4, 6.3, 20.4, PINK); shops(n, 0, 13.7, [.5, 5.2, 9.6], { d: .7 });
      n = wall(L - 4, B0, [[4.8, GREY]]); foot(n);
      n = wall(L - 5, B0, [[4.9, GREY]], [{ a: .5, b: 4.4, f: ALL, out: 1, dr: [[.4, .9]] }]); shops(n, 0, 4.9, [], { d: .7 }); foot(wall(L - 6, B0, [[1.3, GREY]]));
      n = wall(L - 7, B0, [[11, PINK]]); quad(n, 1.9, 8.2, 5.2, 18.3, BLUE, .06); ALL.forEach(function (l) { [2.25, 3.7, 5.6, 7].forEach(function (s) { sash(n, s, s + .92, l, .06); }); }); joints(n, 0, 1.9); joints(n, 8.2, 11); joints(n, 1.9, 8.2, [8.05, 11.4, 14.75], JOINTB); shops(n, 0, 11, [.5, 5.4, 10.5], { d: .7 });
      foot(wall(L - 8, B0, [[1.5, GREY]]));
      n = wall(L - 9, B0, [[4.9, PINK]], [{ a: .4, b: 3.2, f: ALL, out: .8, dr: [[.2, .8]] }]); bar(n, .2, 3.4, 0, 1.3, 18.2, 18.4, DARK, DARK, true); shops(n, 0, 4.9, [], { d: .7 });
      foot(wall(L - 10, B0, [[1.5, PINK]])); n = wall(L - 11, B0, [[5.8, PINK]]); [5, 3].forEach(function (l) { sash(n, 4.1, 4.9, l); }); joints(n, 0, 5.8); rise(n, 0, 5.8, 20.8, PINK); shops(n, 0, 5.8, [], { d: .7 }); foot(wall(L - 12, B0, [[1, BLUE]]));
      n = wall(A, B0, [[9.5, BLUE]]); pair(n, 4.4, ALL, 0, .85, .3); joints(n, 0, 9.5, null, JOINTB); rise(n, 0, 9.5, 20.6, BLUE); shops(n, 0, 9.5, [.5, 4.8, 9], { d: .7 }); rise(face([-20, 45.2], [-20, 49.1]), 0, 3.9, 20.6, BLUE); foot(wall(A - 1, B0, [[3.9, BLUE]]));
      // set back beyond it: the straight wall and the slanting one
      n = wall(L - 19, B0, [[6.3, WHITE], [15.2, GREY], [20.5, DTAUPE], [24.7, GREY], [56.1, PINK]], [{ a: .8, b: 3, f: ALL, back: BLUE, d: .8, rail: 0, dr: [[.1, .9]] }, { a: 3.4, b: 6.1, f: ALL, dr: [[.2, .8]] }, { a: 10.7, b: 15, f: ALL, back: DGREY, dr: [[.1, .5], [.55, .95]] }, { a: 20.8, b: 24.3, f: ALL, back: DGREY, dr: [[.2, .8]] }, { a: 25.4, b: 27.6, f: ALL, dr: [[.1, .9]] }]);
      pair(n, 7.2, ALL, 0, .95, .3); pair(n, 29, ALL, 0, .9, .3); ALL.forEach(function (l) { sash(n, 17.6, 18.5, l); }); rise(n, 15.2, 20.5, 20.4, DTAUPE); rise(n, 6.3, 10.6, 20.1, GREY); joints(n, 24.7, 56.1); shops(n, 0, 32, [6.3, 10.6, 15.3, 20.6, 25, 31.4], { d: .7 }); foot(n, 32, 56.1);
      var t = [], b = []; for (i = 0; i < 5; i++) { t.push([5.6 + i * 12, GREY], [i === 4 ? 60.8 : 12 + i * 12, i % 2 ? PINK : WHITE]); b.push({ a: 1.2 + i * 12, b: 4.8 + i * 12, f: ALL, back: i % 2 ? BLUE : DGREY, dr: [[.15, .85]] }, { a: 9 + i * 12, b: 11.4 + i * 12, f: ALL, back: BLUE, dr: [[.1, .9]] }); }
      n = wall(L - 20, B0, t, b); for (i = 0; i < 5; i++) pair(n, 6.2 + i * 12, ALL, 0, .95, .3); shops(n, 0, n.l, [.5, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60], { d: .7 });
    })();

    /* ================= the pool court ================= */
    (function () {
      // the back of the front wing (hero photograph, square on), the west wall (courtyard photograph), the north wall (drone, top floor), the east wall
      var n = wall(12, 0, [[14.2, WHITE], [28, GREY], [43.9, WHITE]], [[.2, 3.3], [7, 10.2], [14.5, 17.3, .9], [19, 22.6, .9], [23.8, 27.8, .9], [32.5, 36]].map(function (q) { return { a: q[0], b: q[1], f: ALL, out: q[2] || .3, dr: [[.2, .85]] }; }));
      [4, 11, 29, 38].forEach(function (s) { pair(n, s, ALL, 0, .9, .25); }); ALL.forEach(function (l) { sash(n, 17.6, 18.4, l); sash(n, 22.8, 23.5, l); }); quad(n, 0, 43.9, 0, B0 - .65, BLOCK, .05); joints(n, 28, 43.9);
      quad(n, 25, 29.4, 0, 3.4, DARK, .1);
      wall(13, 0, [[2.4, WHITE]]); wall(14, 0, [[1.3, WHITE]]);
      n = wall(15, 0, [[9.6, WHITE], [18.6, PINK], [28.4, WHITE]], [[2.5, 5.9], [9.8, 13.5, 1], [14.9, 18.4, 1], [22, 25.2]].map(function (q) { return { a: q[0], b: q[1], f: ALL, out: q[2] || .3, dr: [[.2, .85]] }; })); [6.7, 19.5, 26.2].forEach(function (s) { pair(n, s, ALL, 0, .9, .2); }); ALL.forEach(function (l) { sash(n, 13.7, 14.5, l); }); quad(n, 0, 28.4, 0, B0 - .65, BLOCK, .05);
      n = wall(16, 0, [[18.2, PINK], [50.1, WHITE], [52.2, PINK]], [[11.2, 13.7], [18.3, 21.1], [25.4, 27.9], [32.5, 35.6], [40.1, 45.1]].map(function (q) { return { a: q[0], b: q[1], f: ALL, out: .3, dr: [[.2, .85]] }; })); [15, 22.2, 29.4, 36.8, 46.6].forEach(function (s) { pair(n, s, ALL, 0, .95, .3); }); quad(n, 0, 52.2, 0, B0 - .65, BLOCK, .05);
      bar(n, 5.2, 11.1, 0, .7, B0, 21, DTAUPE, DTAUPE, true); quad(n, 0, 5.2, T, 20.2, PINK, 0);
      wall(17, 0, [[2.2, PINK]]); wall(18, 0, [[4.1, PINK]]); wall(20, 0, [[.6, GREY]]);
      // east wall: x runs from 28 toward the park
      n = wall(19, 0, [[32.8, GREY], [40.2, WHITE]], [[2, 5.2], [10, 13.2], [18, 21.2], [25.4, 28.6], [33.2, 36]].map(function (q) { return { a: q[0], b: q[1], f: ALL, out: .7, dr: [[.2, .85]] }; })); [6.4, 14.4, 22.4, 29.7].forEach(function (s) { pair(n, s, ALL, 0, .95, .3); }); pair(n, 36.5, ALL, 0, .85, .25); quad(n, 0, 40.2, 0, B0 - .65, BLOCK, .05); joints(n, 0, 32.8);
      n = wall(21, 0, [[3.2, WHITE], [15.6, GREY]]); UP.concat(2).forEach(function (l) { sash(n, .3, 1.2, l); quad(n, 2.1, 2.9, F[l] + .85, F[l] + 2.6, FRAME, .06); quad(n, 2.17, 2.83, F[l] + .92, F[l] + 2.53, GL[2], .11); }); joints(n, 3.2, 15.6);
      // the living wall: planted panels and light strips
      [[5.8, 9.3, 17.7, 18.9], [9.8, 11.5, 17.6, 18.7], [7.5, 9.3, 16.3, 17.6], [5.4, 7.2, 15, 16.2, 1], [7.7, 10.8, 15, 16.1], [4.5, 10.8, 13.8, 14.9], [5.5, 9.1, 10.9, 13.7], [9.5, 11.4, 12.2, 13.4, 1], [4.5, 6.3, 9.5, 10.8, 1], [4.7, 7, 7, 9.4], [7.1, 8.1, 8.1, 9.4, 1], [8.2, 10.5, 6.9, 9.3]].forEach(function (q) { bar(n, q[0], q[1], .02, .14, q[2], q[3], q[4] ? GR2 : GR1); });
      [[7.4, 14.9, 16.8], [10.9, 14.5, 16], [5.3, 11.2, 13], [9.3, 10.2, 12.2], [7.1, 6.6, 8.2]].forEach(function (q) { quad(n, q[0], q[0] + .1, q[1], q[2], STRIP, .2); });
      // the court floor, pool, two-storey white cabana, the raised lounge under the white pergola
      R.paving([[-61.2, -24.3], [-28.3, -24.3], [-28.3, -20.3], [-30.4, -20.3], [-30.4, 31.8], [-61.2, 31.8]], { color: '#a39c90', size: 1.4, y: .08, kerb: .05 });
      R.pool([[-53.5, -11.5], [-43.5, -11.5], [-43.5, 12.5], [-53.5, 12.5]], .1, { color: '#36b6c4', k: .55 });
      var c = face([-59.4, -11.8], [-59.4, -1.9]), i; [0, 3.2, 6.4, 9.65].forEach(function (s) { bar(c, s, s + .25, -.3, 0, 0, 6.1, WHITE); }); bar(c, 0, 9.9, -1.8, 0, 2.95, 3.2, WHITE, WHITE, true); bar(c, 0, 9.9, -1.8, 0, 6, 6.3, WHITE, WHITE, true); quad(c, .2, 9.7, .1, 2.9, R.L.light('#ffd49a', .35), -1.55); guard(c, 0, 9.9, 3.2, -.1); for (i = 0; i < 3; i++) R.box(-60.2, -10 + -0 + i * 3.25 + .1, .1, 1, 2.3, .5, 0, P('#8d8f90'), WHITE);
      R.box(-45, 23.6, .1, 15, 9, 1, 0, BLOCK, CONC); quad(face([-52, 28], [-38, 28]), 0, 14, 1, 3.6, TAN, 0); [[-51.6, 19.4], [-38.4, 19.4], [-51.6, 27.6], [-38.4, 27.6]].forEach(function (p) { R.box(p[0], p[1], 1.1, .3, .3, 4.6, 0, WHITE); }); [19.2, 27.8].forEach(function (y) { R.member([-52.6, y, 5.8], [-37.4, y, 5.8], .22, .4, WHITE); }); for (i = 0; i < 26; i++) R.member([-52.4 + i * .59, 18.6, 6], [-52.4 + i * .59, 28.4, 6], .1, .2, WHITE);
      [[-55.5, -8], [-55.5, -2], [-55.5, 4], [-55.5, 10], [-41, -8], [-41, -2], [-41, 4], [-41, 10], [-35.5, 17], [-57, 21]].forEach(function (p) { R.palm(p[0], p[1], { h: 9 + R.rand() * 1.6, color: '#5a6b3c', k: .12 }); });
      for (i = 0; i < 9; i++) { R.box(-39.4, -10 + i * 2.5, .1, 2, .7, .4, 0, WHITE); R.box(-37.6, -9 + i * 2.5, .1, 1.9, .65, .4, 0, P('#7c8286')); } R.grass([[-36.5, -14], [-31.5, -14], [-31.5, 12], [-36.5, 12]], [], .16, '#4c6a38'); R.glow(-48.5, .5, .5, 9, 17, 0, '#8fdce0', .12);
    })();

    /* ================= the second court and the garage inside the block ================= */
    (function () {
      var n = wall(39, 0, [[23.2, GREY]], [{ a: 13.2, b: 16.1, f: ALL, out: .5, dr: [[.1, .9]] }]); pair(n, 5.6, ALL, 0, .9, .25); pair(n, 10.1, ALL, 0, .9, .25); pair(n, 18, ALL, 0, .8, .2);
      n = wall(40, 0, [[14, PINK], [25.1, GREY]], [{ a: 1.4, b: 4.6, f: ALL, back: DGREY, dr: [[.15, .85]] }, { a: 5.6, b: 9, f: ALL, back: DGREY, dr: [[.15, .85]] }]); ALL.forEach(function (l) { sash(n, 10.6, 11.4, l); sash(n, 13.2, 14.4, l); });
      var D = 12.3, G = [[-17.3, -32.8], [44.4, -32.8], [44.4, -29.1], [52.3, -29.1], [52.3, 21.6], [-17.3, 21.6]], c = face([52.3, -19.2], [52.3, 4]), s = face([9.2, -32.8], [20.5, -32.8]), i, x;
      R.cap(G, [], D, DECK); quad(c, 0, 23.2, 0, D + 1.1, TAN, 0); R.walls([[52.1, 4], [52.1, -19.2]], D, D + 1.1, TAN, 0, 0, true); quad(s, 0, 11.3, 0, D + 1.1, TAN, 0); quad(s, 1.4, 9.6, 0, 4.6, DARK, .06); R.walls([[20.5, -32.6], [9.2, -32.6]], D, D + 1.1, TAN, 0, 0, true);
      R.cap([[9.2, -45], [20.5, -45], [20.5, -32.8], [9.2, -32.8]], [], .1, DECK); R.paving([[52.3, -19.2], [77.4, -19.2], [77.4, 4], [52.3, 4]], { color: '#a39c90', size: 1.4, y: .08, kerb: .05 }); R.grass([[58, -14], [72, -14], [72, -2], [58, -2]], [], .2, '#4c6a38'); [[60, -4], [70, -12], [65, -8]].forEach(function (p) { R.tree(p[0], p[1], { h: 6, r: 2, color: '#5a6640', k: .08 }); });
      var CAR = ['#b9bbbe', '#2c2e33', '#6d7278', '#5f2f2d', '#d2d0cb', '#44474c'].map(function (q) { return P(q); });
      [[-30, 1], [-14.4, 1], [-9.4, 1], [3.6, 1], [8.6, 1], [18.8, 1]].forEach(function (q) { for (i = 0; i < 23; i++) { x = -14.6 + i * 2.75; if (q[0] < -29 && x > 42) continue; R.cap([[x, q[0] - 2.4], [x + .12, q[0] - 2.4], [x + .12, q[0] + 2], [x, q[0] + 2]], [], D + .06, LINE); if (R.rand() < .3) { var L = CAR[Math.floor(R.rand() * 6)]; R.box(x + 1.4, q[0] - .2, D + .25, 1.8, 4.3, .6, 0, L); R.box(x + 1.4, q[0] - .3, D + .85, 1.55, 2.2, .5, 0, FRAME, L); } } });
      [[34.8, 6.1], [16.2, 6.1], [34.8, -11.9], [16.2, -11.9], [-3, 6.1], [-3, -11.9]].forEach(function (p) { R.box(p[0], p[1], D, .18, .18, 7.5, 0, WHITE); R.box(p[0], p[1], D + 7.4, 1.7, .35, .16, 0, WHITE, WHITE); R.box(p[0], p[1], D + 7.32, 1.2, .25, .08, 0, R.L.light('#fff0d4', 1.2)); });
    })();

    /* the east wing's roof stands higher than the rest: the drone photograph shows its edge as one long step above the wing beside it */
    var E1 = 20.9; (function () { var g = [[-84, -23.9], [-84, -46.9], [-67.2, -46.9], [-67.2, -45.4], [-11.9, -45.4], [1.5, -46.5], [1.5, -43.3], [9.2, -43.3], [9.2, -32.8], [-17.3, -32.8], [-17.3, -24.4], [-68.4, -24.4], [-68.4, -23.9]], q = K.offset(g, .35);
      R.walls(g, T - .02, E1, GREY, 0); R.band(g, q, E1, E1, WHITE); R.walls(q.slice().reverse(), E1 - .5, E1, WHITE, 0); R.cap(q, [], E1 - .5, ROOF); })();

    /* ================= every other wall: in no picture, so render, floor joints and a block foot, nothing more ================= */
    N.forEach(function (n, i) { if (DONE[i]) return; quad(n, 0, n.l, B0, T, GREY, 0); quad(n, 0, n.l, 0, B0, BLOCK, 0); if (n.l > 6) joints(n, 0, n.l); });

    /* ================= roofs: long rows of air units under pale racks, low white screens, as on the drone photograph ================= */
    (function () {
      var z = T - .5;
      function row(x0, y0, x1, y1) { var l = Math.hypot(x1 - x0, y1 - y0), r = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(r), s = Math.sin(r), k = Math.round(l / 1.35), i; for (i = 0; i < k; i++) { var t = (i + .5) * l / k; R.box(x0 + c * t, y0 + s * t, z + .15, .85, .85, .75, r, UNIT, P('#8d877e')); }
        R.member([x0, y0, z + 1.25], [x1, y1, z + 1.25], 1.05, .55, RACK, true); }
      [[-21.6, 14, -21.6, 9.4], [-21.6, 5, -21.6, -3.4], [-20.8, -9, -20.8, -15.4], [-20.8, -17, -20.8, -22.4]].forEach(function (q) { row(q[0], q[1], q[2], q[3]); });
      row(56, -26.5, 72, -26.5); row(58, -33, 68, -33); row(22.5, -37.6, 33, -37.6); row(36, -37.6, 47, -37.6); row(86, -14, 86, 3); row(86, -34, 86, -19); row(92.5, -40, 92.5, -30); row(91, 2, 91, 11);
      z = E1 - .5; [[4, -37.6, -15.4, -37.6], [-17, -37.6, -23.4, -37.6], [-25, -37.6, -34, -37.6], [-35.4, -37.6, -46, -37.6], [-49, -37, -59, -37], [-60.6, -35, -71, -35], [-61, -39.6, -66, -39.6]].forEach(function (q) { row(q[0], q[1], q[2], q[3]); }); z = T - .5;
      function screen(x0, y0, x1, y1, h) { R.member([x0, y0, z + h / 2], [x1, y1, z + h / 2], .5, h, WHITE, true); }
      screen(-24, 44.6, -36, 44.6, 1.6); screen(-40, 44.6, -55, 44.6, 1.6); screen(-60, 45.6, -68, 45.6, 1.7); screen(-68.4, 43, -68.4, 40, 1.7); screen(-75.4, 31.6, -75.4, 25.2, 1.5); screen(-75.4, 22.4, -75.4, 5, 1.5); screen(-32, 33.2, -56, 33.2, .9); screen(44, 27.6, 58, 23.6, 1.6); screen(46, 23.8, 58, 20.4, 1.2);
      [[-49.4, 41.4], [-50.6, 41.4], [-69.6, 37.8], [-71, 37.8], [-73.6, 33.2], [-73.6, 23.6], [-22, 37], [48, 25.4], [51, 24.5], [54, 23.6]].forEach(function (p) { R.box(p[0], p[1], z, .9, .9, .95, 0, UNIT, P('#8d877e')); });
    })();

    /* ================= the walks: palms on Promenade Place and along the park, as photographed ================= */
    [[-66, 59.5], [-58, 59], [-50, 57.5], [-42, 57], [-34, 56.6], [-26, 56], [0, 43], [9, 43], [18, 43], [27, 43], [36, 42.5], [-90.5, 46], [-90.5, 38], [-90.5, 30], [-90.5, 13], [-90.5, 5], [-90.5, -4], [-90.5, -13], [-90.5, -22], [-90.5, -34], [-90.5, -43]].forEach(function (p) { R.palm(p[0], p[1], { h: 9.4 + R.rand() * 2.2, color: '#5a633f', k: .12 }); });
    [[-91.5, 22], [-91.5, 9], [-91.5, -8.5], [-91.5, -17.5], [-91.5, -28.5]].forEach(function (p) { R.tree(p[0], p[1], { h: 5, r: 1.9, color: '#66703f', k: .08 }); });
    [[-87, 46, 3, 8], [-86.4, 13, 3, 8], [-85.8, -10, 3, 12], [-87, -39, 3, 8], [-88, 26, 3, 5]].forEach(function (q) { R.glow(q[0], q[1], .25, q[2], q[3], 0, '#ffd49a', .2); });

    // the walks between the walls and the street, pale as on the photographs
    R.paving([[-92.5, -49], [-80, -49], [-80, 55.6], [-92.5, 55.6]], { color: '#9d958b', size: 1.2, y: .06, kerb: .1 }); R.paving([[-70.9, 48], [-18, 44], [-18, 56.8], [-70.9, 61.2]], { color: '#9d958b', size: 1.2, y: .06, kerb: .1 });

    var res = R.finish();
    /* the whole block, then a small ring over the middle of each part (the courts included), so that no city box is left whatever its outline */
    res.masks = [[[-86.8, -49.2], [102.6, -47.6], [101.7, 19.2], [42.6, 35.8], [-13, 36], [-17, 50.8], [-55, 54.4], [-71, 56.2], [-86.8, 56.2]], [[-12, -28], [50, -28], [50, 18], [-12, 18]], [[-60, -24], [-20, -24], [-20, 31], [-60, 31]], [[53, -19], [77, -19], [77, 4], [53, 4]], [[-85, 5], [-62, 5], [-62, 54], [-85, 54]]];
    if (/[?&]lmstats=(1|cap)\b/.test(location.search)) console.log('LMSTATS L-auric tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
