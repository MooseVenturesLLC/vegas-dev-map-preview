/* Landmark: the office building at 330 South 3rd Street, Lewis Avenue and 3rd Street (its photographs are titled Lewis Street Professional Center).
   Not a project: no dot, no card. Sources and every figure: models/notes-lewis-street.md (2026-12-23).
   - Outline: OpenStreetMap way 226508858 (41.6 m along Lewis Avenue).
   - Look and heights: three Wikimedia Commons photographs (one titled 2022, two without a date in the file name), all four sides; panels and floors counted and measured on them.
   Drawn in the building's own grid: u along Lewis Avenue toward 3rd Street, v away from Lewis Avenue, 0,0 at the corner by the alley. */
(function () {
'use strict';
VDMModels.define('L-lewis-street', {
  name: '330 South 3rd Street',
  category: 'Non-Tourism',
  lng: -115.145436, lat: 36.167049,
  clear: 8, rot: -28.105,
  note: 'Outline: OpenStreetMap way 226508858 (saved 2026-12-22). Look: three Wikimedia Commons photographs, all four sides. Height 35.5 m, measured on them ' +
    '(the City of Las Vegas layer gives 120 ft, 36.6 m, by its rule of 10 ft a storey). ASSUMED: the roof but for the round stair tower and one white unit, ' +
    'the alley side behind its first garage bay, and the inside of the corner entrance.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#c4bfb4', glass: '#1f4474', coat: .3, light: '#ffe2ae' } });
    function g(u, v) { return [u - 20.86, v - 9.65]; }
    var W = 41.6, D = 20.9, H = 35.55, P = 3.16, R1 = 32.95, ZG = 12.03, ZB = 4.65, HT = 39.4, i, j, k;

    var SPAN = [R.L.paint('#7e7e7a', .05), R.L.paint('#84837f', .05), R.L.paint('#797975', .05)], /* in the map's blue shade: less blue */ SPANS = [R.L.paint('#8c7a66', .05), R.L.paint('#92806c', .05), R.L.paint('#877562', .05)], MESH = R.L.paint('#9d978b', .02), MESH2 = R.L.paint('#5f5b53', .02), LINE = R.L.paint('#3b3733', .02), PALE = R.L.paint('#a59a8c', .02), CON = R.L.paint('#c3beb3', .02), CON2 = R.L.paint('#b2ada2', .02), CONN = R.L.paint('#bfb5a4', .02), JNT = R.L.paint('#8f8a80', .01),
      WHITE = R.L.paint('#d6d6d4', .02), DARK = R.L.paint('#1c1b1b', .01), BLACK = R.L.paint('#121214', .01), LOUV = R.L.paint('#8d8a86', .02), ROOF = R.L.concrete(.01, '#aaa69d'), SIGN = R.L.paint('#2b4a78', .02), RED = R.L.paint('#4a1f1e', .03), TUBE = R.L.light('#ffc27a', 1.2);
    function gl(lit, alb) { return R.facade('glass', { H: 60, lit: lit, albedo: alb || '#28507f', coat: .3, light: '#ffe2ae' }); }
    var GLASS = [gl(.05), gl(.16), gl(.08, '#2d588a')], SHOP = R.facade('glass', { H: 60, lit: .3, albedo: '#23302f', coat: .35, light: '#ffe2ae' });

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function fc(a, b) { return face(g(a[0], a[1]), g(b[0], b[1])); }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 < s0) return; if (s1 - s0 < .06) { s0 = (s0 + s1) / 2 - .03; s1 = s0 + .06; } if (y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var VG = 7.45, run = 0;
    function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - VG, .12 + 4.5 * (Math.floor(run / 3) % 97) + 1.5 * (run % 3), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    /* a hole in a wall that is drawn round it: floor, ceiling, cheeks and back */
    function hole(f, s0, s1, d, y0, y1, L, back) { flat(f, s0, s1, -d, y0, y1, back || BLACK); side(f, s0, -d, 0, y0, y1, L); side(f, s1, -d, 0, y0, y1, L, true); lid(f, s0, s1, -d, 0, y0, L); lid(f, s0, s1, -d, 0, y1, DARK, true); }

    /* the glass skin: bronze panels, on every floor two rows of blue panes under each other. rows: [top of the upper row, 'both' | 'up' | 'lou'];
       ask(column, top row?) says whether that pane is there */
    function skin(f, es, z0, z1, rows, ask) {
      var n = es.length - 1, p0 = f.at(0, 0), p1 = f.at(0, 1), SP = p1[0] - p0[0] < -.25 ? SPAN : SPANS; flat(f, es[0], es[n], 0, z0, z1, SP[0]);
      for (var c = 0; c < n; c++) {
        var a = es[c], b = es[c + 1], z = z1;
        rows.forEach(function (r) { var up = ask(c, true, n, r), lo = ask(c, false, n, r), bot = r - (lo ? 1.79 : up ? .9 : 0), L = SP[Math.floor(R.rand() * 3)];
          if (z - r > .1) flat(f, a, b, .012, r, z, L);
          if (up) pane(f, a, b, .02, r - .9, r, GLASS[Math.floor(R.rand() * 3)]); if (lo) pane(f, a, b, .02, r - 1.79, r - .9, GLASS[Math.floor(R.rand() * 3)]);
          z = bot; });
        if (c) flat(f, a - .035, a + .035, .035, z0, z1, LINE);
      }
      rows.forEach(function (r) { [r, r - .9].forEach(function (y) { flat(f, es[0], es[n], .03, y - .03, y + .03, LINE); });
        for (var c = 0; c < n; c++) if (ask(c, false, n, r)) flat(f, es[c], es[c + 1], .03, r - 1.82, r - 1.76, LINE); });
      [0, n].forEach(function (c) { flat(f, es[c] - (c ? .06 : 0), es[c] + (c ? 0 : .06), .035, z0, z1, LINE); });
    }
    function even(a, b, n) { var o = []; for (var q = 0; q <= n; q++) o.push(a + (b - a) * q / n); return o; }
    var ROWS = [0, 1, 2, 3, 4, 5, 6].map(function (q) { return R1 - P * q; }), R8 = R1 - 7 * P, R9 = R1 - 8 * P;
    function ends(c, top, n) { return top || (c > 1 && c < n - 2); }

    /* ================= the seven glazed floors ================= */
    var S = fc([0, 0], [W, 0]), E = fc([W, 0], [W, D]), N = fc([W, D], [0, D]), A = fc([0, D], [0, 0]);
    var TW = [[21.1, 0], [22.2, -.6], [23.35, -1], [24.52, -1.2], [25.69, -1], [26.84, -.6], [27.94, 0]];                       // the round stair tower, six panels
    skin(S, even(0, 21.1, 14), ZG, H, ROWS, function (c, top) { return top || c > 1; });
    var right = even(27.94, 34.08, 6).concat(even(34.08, W, 5).slice(1));
    skin(S, right, R9, H, ROWS, function (c, top, n) { return top || c < n - 2; });
    skin(N, even(0, W, 28), ZG, H, ROWS, ends);
    skin(A, even(0, D, 14), ZG, H, ROWS, function (c, top, n) { return top ? !(c >= 5 && c <= 7) : (c > 1 && c < n - 2); });     // from the alley's far end to Lewis Avenue: three columns have the lower pane only
    skin(E, even(0, D, 14), ZG, H, ROWS, ends); skin(E, even(0, 2.986, 2), R9, ZG, [R8], function (c, top) { return top; });
    // the eighth row over Lewis Avenue: glass, then grey louvres to the corner
    right.forEach(function (s, c) { if (c === right.length - 1) return; var e = right[c + 1]; [0, 1].forEach(function (lo) { if (lo && c > 8) return; var y1 = R8 - .9 * lo, y0 = y1 - .89;
      if (c < 5) pane(S, s, e, .022, y0, y1, GLASS[c % 3]); else { flat(S, s, e, .022, y0, y1, LOUV); for (var y = y0 + .15; y < y1 - .05; y += .18) flat(S, s, e, .028, y, y + .05, JNT); } flat(S, s, e, .032, y0 - .03, y0 + .03, LINE); }); flat(S, s, e, .032, R8 - .03, R8 + .03, LINE); });

    /* ================= the round stair tower and the round bay on 3rd Street ================= */
    function facets(pts, z0, z1, rows, ask, hl) {
      for (var q = 0; q < pts.length - 1; q++) (function (q) { var f = fc(pts[q], pts[q + 1]); skin(f, [0, f.l], z0, z1, rows, function (c, top) { return ask(q, top); }); (hl || []).forEach(function (y) { flat(f, 0, f.l, .03, y - .03, y + .03, LINE); }); bar(f, 0, f.l, -.2, .06, z1 - .1, z1 + .05, PALE); })(q);
    }
    facets(TW, R9, HT, [R1 + P].concat(ROWS, [R8]), function (q, top) { return top; }, [37.85]);
    var TB = [TW[6], [27.94, 3.4], [21.1, 3.4], TW[0]]; for (i = 0; i < 3; i++) { var ft = fc(TB[i], TB[i + 1]), nt = Math.round(ft.l / 1.13); skin(ft, even(0, ft.l, nt), H - .9, HT, [R1 + P], function (c, top) { return top; }); flat(ft, 0, ft.l, .03, 37.82, 37.88, LINE); bar(ft, 0, ft.l, -.2, .06, HT - .1, HT + .05, PALE); }
    var tw = K.orient(TW.concat([[27.94, 3.4], [21.1, 3.4]]).map(function (p) { return g(p[0], p[1]); }), true); R.cap(tw, [], HT - .02, ROOF);
    var BAY = [[41.6, 2.4], [42.8, 3.6], [43.8, 5], [44.6, 6.6], [45, 8.5], [45.1, 10.4], [45, 12.3], [44.6, 14.2], [43.8, 15.8], [42.8, 17.2], [41.6, 18.4]], ZBT = 22.6;
    facets(BAY, ZB, ZBT, [ROWS[4], ROWS[5], ROWS[6], R8, R9], function (q, top) { return top || (q > 0 && q < 9); });
    var bay = K.orient(BAY.map(function (p) { return g(p[0], p[1]); }), true); R.cap(bay, [], ZBT - .02, ROOF); R.cap(bay, [], ZB, DARK, true);

    /* ================= the second floor over the pavement: its left end follows the round tower, then it runs straight to the corner ================= */
    var LOW = [TW[0], TW[1], TW[2], TW[3]]; for (i = 1; i <= 12; i++) LOW.push([24.52 + (W - 24.52) * i / 12, -1.2]); LOW.push([W, 2.4]);
    for (i = 0; i < LOW.length - 1; i++) { var fl = fc(LOW[i], LOW[i + 1]); skin(fl, i === LOW.length - 2 ? even(0, fl.l, 2) : [0, fl.l], ZB, R9, [R9 - .06], function (c, top) { return top; }); bar(fl, 0, fl.l, -.15, .06, R9 - .06, R9 + .08, PALE); }
    var low = K.orient(LOW.concat([[W, .2], [21.1, .2]].slice(1)).map(function (p) { return g(p[0], p[1]); }), true);
    R.cap(low, [], R9 + .02, ROOF); R.cap(low, [], ZB, DARK, true);

    /* the ground floor: black frames and dark glass, set back under the second floor and under the bay */
    function shop(f, s0, s1, n, o, lines) { flat(f, s0, s1, o - .02, 0, ZB, BLACK); var w = (s1 - s0) / n; for (var q = 0; q < n; q++) pane(f, s0 + q * w + .06, s0 + (q + 1) * w - .06, o, .12, ZB - .1, SHOP); lines.forEach(function (y) { flat(f, s0, s1, o + .02, y - .05, y + .05, BLACK); }); }
    var F1 = fc([21.2, -.2], [23.9, -.85]), F2 = fc([23.9, -.85], [36.5, -.85]), F3 = fc([36.5, -.85], [36.5, 1.4]), F4 = fc([36.5, 1.4], [W - .1, 1.4]), F5 = fc([W - .1, 1.4], [W - .1, D]);
    shop(F1, 0, F1.l, 3, 0, [2.16, 3.65]); shop(F2, 0, F2.l, 12, 0, [2.05, 3.65]); shop(F3, 0, F3.l, 2, 0, [2.05]); shop(F4, 0, F4.l, 4, 0, [2.05, 3.65]); shop(F5, 0, F5.l, 14, 0, [2.17, 3.65]);
    var cc = g(W - .35, -.8); R.box(cc[0], cc[1], 0, .5, .5, ZB, 0, DARK, DARK); var co = g(21.3, -.1); R.box(co[0], co[1], 0, .45, .45, ZB, 0, DARK, DARK);
    // the red drum over the corner entrance and the red awning on 3rd Street, both without lettering
    var dr = g(40.4, -.2); R.cyl(dr[0], dr[1], .85, 2.1, 2.95, 20, RED);
    var aw = fc([W, 13.6], [W, 18.8]); R.facePoly([aw.at(0, 0).concat(3.75), aw.at(aw.l, 0).concat(3.75), aw.at(aw.l, 1.3).concat(3), aw.at(0, 1.3).concat(3)].map(function (p) { return [[p[0], p[1]], p[2]]; }), RED, { toward: [0, 0, 1] }); flat(aw, 0, aw.l, 1.3, 2, 3, RED); side(aw, 0, 0, 1.3, 2, 3.05, RED, true); side(aw, aw.l, 0, 1.3, 2, 3.05, RED); lid(aw, 0, aw.l, 0, 1.3, 2, DARK, true);
    R.glow(g(31, -2.4)[0], g(31, -2.4)[1], .1, 10, 2.6, 0, '#ffdca8', .2);

    /* ================= the garage under the glass, Lewis Avenue: two open decks, louvres, a door, the way in ================= */
    var C = [[0, .45], [7.3, 8.65], [15.1, 16.85], [20.55, 21.1]], O = [[.45, 7.3], [8.65, 15.1], [16.85, 20.55]];
    C.forEach(function (q) { flat(S, q[0], q[1], 0, 6.87, ZG, CON); });
    O.forEach(function (q, m) {
      [[6.87, 8.77], [10.08, 11.55]].forEach(function (z) { hole(S, q[0], q[1], 5, z[0], z[1], CON2); lid(S, q[0], q[1], -.25, 0, z[0] + .01, CON);
        if (m < 2 || z[0] < 9) { var s = q[0] + (q[1] - q[0]) * (z[0] < 9 ? .35 : .55); flat(S, s, s + 1.1, -4.9, z[1] - .3, z[1] - .2, TUBE); } });
      flat(S, q[0], q[1], 0, 8.77, 10.08, CON); flat(S, q[0], q[1], 0, 11.55, ZG, CON); flat(S, q[0], q[1], .012, 9.4, 9.44, JNT); flat(S, q[0], q[1], .012, 6.22, 6.26, JNT);
    });
    flat(S, 0, 21.1, .1, ZG - .12, ZG + .03, DARK); lid(S, 0, 21.1, 0, .1, ZG - .12, DARK, true);
    flat(S, 0, 21.1, 0, 5.58, 6.87, CON); flat(S, 0, 5.7, 0, 0, 5.58, CON); flat(S, 5.7, 16.85, 0, 0, 4.1, CON2); flat(S, 8.03, 8.67, 0, 4.1, 5.58, CON); flat(S, 16.25, 16.9, 0, 0, 5.58, CON); flat(S, 16.9, 20.75, 0, 1.95, 3.75, CON); flat(S, 20.6, 21.1, 0, 0, 5.58, CON);
    [1.1, 2.5, 4.4].forEach(function (s) { flat(S, s - .02, s + .02, .012, 0, 5.58, JNT); }); [4.12, 2.6, 5.6].forEach(function (y) { flat(S, 0, 5.6, .012, y - .02, y + .02, JNT); });
    [[5.7, 8.03, 4.1, 2], [8.67, 16.25, 4.1, 5], [16.9, 20.6, 3.75, 3]].forEach(function (q) { flat(S, q[0], q[1], -.35, q[2], 5.58, MESH2); side(S, q[0], -.35, 0, q[2], 5.58, CON2); side(S, q[1], -.35, 0, q[2], 5.58, CON2, true); lid(S, q[0], q[1], -.35, 0, 5.58, CON2, true);
      for (var s = 1; s < q[3]; s++) { var x = q[0] + (q[1] - q[0]) * s / q[3]; flat(S, x - .03, x + .03, 0, q[2], 5.58, WHITE); } });
    bar(S, 5.7, 16.85, 0, .14, .15, 4.05, MESH, true); var y; for (i = 0; i < 5; i++) { var x = 5.7 + 11.15 * i / 4; flat(S, x - (i ? .05 : 0), x + (i < 4 ? .05 : 0), .165, .15, 4.05, WHITE); }
    flat(S, 2.55, 4.3, .015, .6, 2.8, WHITE); flat(S, 3.41, 3.44, .02, .62, 2.78, JNT); flat(S, 2.6, 4.25, .015, 2.86, 4, LOUV); 
    flat(S, .35, 2.2, .04, 2.95, 3.85, SIGN); flat(S, 17.2, 19.9, .04, 2.2, 3.35, SIGN);
    hole(S, 16.9, 20.6, 6, 0, 1.95, CON2, BLACK); flat(S, 16.9, 20.6, .02, 1.95, 2.07, DARK);

    /* the alley side: one bay of the same decks, the caged recess, the way in; the rest plain (a tree hides it) */
    function a(v) { return D - v; }                      // along the alley face, from a distance v measured from Lewis Avenue
    flat(A, a(.85), a(0), 0, 0, ZG, CON); flat(A, 0, a(5.3), 0, 5.5, ZG, CON);
    [[6.93, 8.8], [10.08, 11.5]].forEach(function (z) { hole(A, a(5.3), a(.85), 5, z[0], z[1], CON2); }); [[5.5, 6.93], [8.8, 10.08], [11.5, ZG]].forEach(function (z) { flat(A, a(5.3), a(.85), 0, z[0], z[1], CON); });
    hole(A, a(5.4), a(.95), 1.6, 0, 5.5, CON2, CONN); flat(A, a(7.3), a(5.4), 0, 0, 5.5, CON); hole(A, a(11.2), a(7.3), 6, 0, 2.3, CON2, BLACK); flat(A, a(11.2), a(7.3), 0, 2.65, 5.5, CON); flat(A, a(11.2), a(7.3), -.1, 2.3, 2.65, DARK); flat(A, 0, a(11.2), 0, 0, 5.5, CON);
    for (var v = 1.05; v < 5.35; v += .48) flat(A, a(v) - .025, a(v) + .025, -.05, .35, 3.4, WHITE); [.4, 3.2].forEach(function (y) { flat(A, a(5.4), a(.95), -.04, y, y + .06, WHITE); });
    flat(A, 0, D, .1, ZG - .12, ZG + .03, DARK);

    /* the side toward the Security Building: a plain rendered wall under the glass, its joints; it turns the corner for the last two panels on 3rd Street */
    flat(N, 0, W, 0, 0, ZG, CONN); flat(E, 18.45, D, 0, ZB, ZG, CONN); flat(N, 0, W, .1, ZG - .12, ZG + .03, DARK); flat(E, 18.45, D, .1, ZG - .12, ZG + .03, DARK);
    flat(N, .6, W - 1, .012, 10.2, 10.24, JNT); [10.3, 10.75, 17.3, 23.4, 29.5, 35.6].forEach(function (s) { flat(N, s - .02, s + .02, .012, 7.6, ZG - .1, JNT); }); flat(E, 18.45, D, .012, 10.2, 10.24, JNT);

    /* ================= the roof ================= */
    var ring = [[0, 0], [W, 0], [W, D], [0, D]].map(function (p) { return g(p[0], p[1]); }), inn = K.offset(K.orient(ring, true), .3);
    R.cap(inn, [], H - .9, ROOF); R.walls(inn.slice().reverse(), H - .9, H, CON2, 0); [S, E, N, A].forEach(function (f) { if (f === S) { bar(f, 0, 21.1, -.3, .06, H - .1, H + .04, PALE); bar(f, 27.94, W, -.3, .06, H - .1, H + .04, PALE); } else bar(f, 0, f.l, -.3, .06, H - .1, H + .04, PALE); });
    var wb = g(14.4, 4.4); R.box(wb[0], wb[1], H - .9, 3.4, 2.8, 3.5, 0, WHITE, R.L.plant(2)); var w2 = g(16.7, 4.2); R.box(w2[0], w2[1], H - .9, 1.1, 1.6, 2.6, 0, WHITE, WHITE);     // the white unit in the photograph; its distance from the edge is judged
    [[33, 13, 3, 2.4, 1.3], [8, 13.5, 2.4, 2, 1.1], [23, 14.5, 2.6, 2.2, 1.2]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], H - .9, q[2], q[3], q[4], 0, LOUV, R.L.plant(1)); });         // assumed

    var r = R.finish();
    r.masks = [K.offset(K.orient(ring, true), -.2)];
    if (/[?&]lmstats=(1|lewis)/.test(location.search)) console.log('LMSTATS L-lewis-street tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
