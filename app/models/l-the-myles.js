/* Landmark: The Myles, the apartment building at Imperial Avenue and Commerce Street, opened in 2026.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w6.md (2026-12-23).
   - Outline: OpenStreetMap by way of OpenFreeMap (127.7 by 49.6 m, an E with its legs to the south); it agrees with the architect's published floor plan.
   - Look and heights: the building's own photographs of August 2026 (north-east corner twice, pool court, terrace), the architect's plan and drawings for the rest.
   Drawn in the building's own grid: u east along the north side, v north, 0,0 at the north-west corner (so the south end is v = -49.6). */
(function () {
'use strict';
VDMModels.define('L-the-myles', {
  name: 'The Myles',
  category: 'Non-Tourism',
  lng: -115.156071, lat: 36.155309,
  clear: 6, rot: -3.627,
  note: 'Outline: OpenStreetMap (read through OpenFreeMap 2026-12-23), the same as the architect\'s published floor plan. Look: the building\'s own photographs of August 2026 for the north and east sides, ' +
    'the pool court and the terrace; the architect\'s drawings for the south side. Height 23.0 m, measured on a photograph. ASSUMED: the west side (drawn as the east side), the back of the base, the roof, and where things stand on the two terraces.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#cfcabf', glass: '#2a4256', coat: .3, light: '#ffe2ae' } });
    function g(u, v) { return [u - 63.86, v + 21.10]; }
    var W = 127.7, D = 49.6, H = 23, ZB = 6.2, ZD = 6.7, P = 3.13, T0 = 22.08, i, j, k;
    var WHITE = R.L.paint('#d6d1c6', .02), WHITE2 = R.L.paint('#c9c4b9', .02), JNT = R.L.paint('#aaa59b', .01), RED = R.L.paint('#8f4033', .03), RED2 = R.L.paint('#7a3429', .03), TAUPE = R.L.paint('#867a6c', .02),
      CREAM = R.L.paint('#cfc5b2', .05), CHAR = R.L.paint('#454341', .02), BLACK = R.L.paint('#201f1f', .01), RIB = R.L.paint('#2f2d2c', .01), FRAME = R.L.paint('#232425', .01), SOFF = R.L.paint('#b9ae9c', .06), CAPL = R.L.paint('#35373b', .02),
      ROOF = R.L.concrete(.01, '#b3aea4'), BASE = R.L.paint('#77736d', .02), WOOD = R.L.paint('#85603f', .03), PAVE = R.L.paving('#bdb6a9', 1.2), RAIL = R.L.mesh('#2a2a2b', .62, .1), LOUNGE = R.L.paint('#a08a6c', .02), GREEN = R.L.leaf('#4d6338', .3);
    function gl(lit, alb) { return R.facade('glass', { H: 60, lit: lit, albedo: alb || '#2a4256', coat: .3, light: '#ffe2ae' }); }
    var GLASS = [gl(.12), gl(.3), gl(.08, '#314b5e')], SHOP = gl(.4, '#26302f');

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function fc(a, b) { var A = g(a[0], a[1]), B = g(b[0], b[1]), l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0;
    function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L || GLASS[Math.floor(R.rand() * 3)], y0 - 7.45, .12 + 4.5 * (Math.floor(run / 3) % 97) + 1.5 * (run % 3), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    /* a wall with openings [s0, s1, y0, y1] left out */
    function wall(f, s0, s1, o, y0, y1, L, ops) {
      var ys = [y0, y1]; ops.forEach(function (q) { [q[2], q[3]].forEach(function (y) { if (y > y0 && y < y1 && ys.indexOf(y) < 0) ys.push(y); }); }); ys.sort(function (a, b) { return a - b; });
      for (var n = 0; n < ys.length - 1; n++) { var a = ys[n], b = ys[n + 1], m = (a + b) / 2, s = s0;
        ops.filter(function (q) { return q[2] < m && q[3] > m; }).sort(function (p, q) { return p[0] - q[0]; }).forEach(function (q) { flat(f, s, q[0], o, a, b, L); s = Math.max(s, q[1]); }); flat(f, s, s1, o, a, b, L); }
    }
    /* a window with its coloured panel: the glass w wide at one side, the panel beside it and in a strip over it; hand = +1: the panel lies toward the far end of the face */
    function win(f, s, t, o, L, hand, w, pw, h) { w = w || 1.75; pw = pw || 2.42; h = h || 2.5; var a = hand > 0 ? s : s + pw - w, b = a + w, m = a + w * (hand > 0 ? .56 : .5), y0 = t - h + .08, y1 = t - .28;
      flat(f, s, s + pw, o + .012, t - h, t, L); flat(f, a, b, o + .03, y0, y1, FRAME); pane(f, a + .07, m - .04, o + .045, y0 + .07, y1 - .07); pane(f, m + .04, b - .07, o + .045, y0 + .72, y1 - .07); pane(f, m + .04, b - .07, o + .045, y0 + .07, y0 + .62); }
    /* a balcony cut into a wall that is drawn round it: floor, ceiling, cheeks, back, doors, railing */
    function balc(f, s0, s1, o, y0, y1, d, LC, LB, doors) { flat(f, s0, s1, o - d, y0, y1, LB); side(f, s0, o - d, o, y0, y1, LC); side(f, s1, o - d, o, y0, y1, LC, true); lid(f, s0, s1, o - d, o, y0, WHITE2); lid(f, s0, s1, o - d, o, y1, LB, true);
      doors.forEach(function (q) { flat(f, q[0], q[1], o - d + .02, y0, y0 + 2.3, FRAME); pane(f, q[0] + .09, q[1] - .09, o - d + .035, y0 + .08, y0 + 2.2); }); rail(f, s0, s1, o - .06, y0); }
    function rail(f, s0, s1, o, y) { flat(f, s0, s1, o, y + .08, y + 1.04, RAIL); flat(f, s0, s1, o + .015, y + 1.02, y + 1.09, FRAME); flat(f, s0, s1, o + .015, y + .05, y + .1, FRAME); }
    function joints(f, s0, s1, o, z0, z1, ts) { ts.forEach(function (t) { [t, t - 2.5].forEach(function (y) { if (y > z0 && y < z1) flat(f, s0, s1, o + .008, y - .02, y + .02, JNT); }); }); }
    var ROWS = [0, 1, 2, 3, 4].map(function (q) { return T0 - P * q; });

    /* ================= the two long street sides of the end blocks: twelve columns, five floors, brick-red panels ================= */
    var COL = [2.78, 6.45, 10.09, 13.7, 17.43, 21.44, 25.5, 29.6, 33.7, 37.75, 41.6, 45.37];
    function street(f, north) { flat(f, 0, D, 0, ZB, H, WHITE); joints(f, 0, D, 0, ZB, H, ROWS); ROWS.forEach(function (t) { COL.forEach(function (s) { win(f, north ? D - s - 2.42 : s, t, 0, RED, north ? 1 : -1); }); }); }
    var E = fc([W, -D], [W, 0]), WW = fc([0, 0], [0, -D]); street(E, true); street(WW, false);          // the west side: assumed, drawn as the east one

    /* ================= the narrow ends: a frame, a red loggia along the top, four floors of window, balconies, window ================= */
    function end(f) {
      var l = f.l, o = -.42, ops = [];
      [[0, .42], [l - .42, l]].forEach(function (q, n) { flat(f, q[0], q[1], 0, ZB, H, WHITE); side(f, n ? l - .42 : .42, o, 0, ZB, H, WHITE2, !!n); });
      flat(f, .42, l - .42, 0, 22.5, H, WHITE); lid(f, .42, l - .42, o, 0, 22.5, SOFF, true);
      ROWS.forEach(function (t, n) { if (n) ops.push([4.65, l - 4.65, t - 2.65, t + .05]); }); wall(f, .42, l - .42, o, ZB, 19.6, WHITE, ops);
      ROWS.forEach(function (t, n) { if (!n) return; win(f, 1.4, t, o, TAUPE, 1, 1.99, 2, 2.5); win(f, l - 3.4, t, o, TAUPE, -1, 1.99, 2, 2.5); var y = t - 2.65;
        balc(f, 4.65, l - 4.65, o, y, t + .05, 1.6, CREAM, CREAM, [[5.4, 6.75], [9.0, 10.5], [12.2, 13.7], [l - 6.75, l - 5.4]]);
        [[8, 8.45], [l - 8.45, l - 8]].forEach(function (q) { flat(f, q[0], q[1], o - .1, y, t + .05, RED); side(f, q[0], o - 1.6, o - .1, y, t + .05, RED2, true); side(f, q[1], o - 1.6, o - .1, y, t + .05, RED2); }); });
      balc(f, .42, l - .42, o, 19.6, 22.5, 1.6, RED, RED2, [[.95, 2.75], [4.8, 6.7], [8.9, 10.6], [12.1, 13.9], [l - 6.7, l - 4.8], [l - 2.75, l - .95]]);
      [[8, 8.45], [l - 8.45, l - 8]].forEach(function (q) { flat(f, q[0], q[1], o - .1, 19.6, 22.5, RED); side(f, q[0], o - 1.6, o - .1, 19.6, 22.5, RED2, true); side(f, q[1], o - 1.6, o - .1, 19.6, 22.5, RED2); });
    }
    end(fc([W, 0], [105, 0])); end(fc([22.7, 0], [0, 0])); end(fc([0, -D], [22.8, -D])); end(fc([105, -D], [W, -D]));

    /* ================= the long middle block on Imperial Avenue: white to the ground, seven rows ================= */
    var NM = fc([97, 0], [30.8, 0]), px = function (x) { return 97 - (x - 101) * .0553; }, R7 = [22, 18.87, 15.74, 12.61, 9.48, 6.56], ops = [];
    var BAL = [[1788, 1732], [1728, 1672], [1552, 1415], [1355, 1257], [1253, 1155], [1095, 965], [838, 781], [777, 720]], WIN = [[1833, 1800], [1658, 1617], [1600, 1558], [1405, 1368], [1143, 1106], [955, 914], [890, 848], [705, 670]];
    R7.forEach(function (t) { BAL.forEach(function (q) { ops.push([px(q[0]), px(q[1]), t - 2.6, t]); }); }); wall(NM, 0, NM.l, 0, 0, H, WHITE, ops); joints(NM, 0, NM.l, 0, 0, H, R7);
    R7.forEach(function (t) { BAL.forEach(function (q) { var a = px(q[0]), b = px(q[1]), m = (a + b) / 2, w = Math.min(1.9, b - a - .7); balc(NM, a, b, 0, t - 2.6, t, 1.6, CREAM, CREAM, [[m - w / 2, m + w / 2]]); });
      WIN.forEach(function (q) { win(NM, px(q[0]), t, 0, TAUPE, 1, px(q[1]) - px(q[0]) - .02, px(q[1]) - px(q[0]), 2.5); }); });
    BAL.concat(WIN).forEach(function (q) { var a = px(q[0]), b = px(q[1]); flat(NM, a, b, .012, .84, 3.29, FRAME); pane(NM, a + .1, b - .1, .03, .94, 3.2, SHOP); });
    // its short returns, and the two set-back links beside it (the same dark grey as the links on the south side)
    [[[97, -2.9], [97, 0]], [[30.8, 0], [30.8, -2.9]]].forEach(function (q) { var f = fc(q[0], q[1]); flat(f, 0, f.l, 0, 0, H, WHITE2); });
    [[[105, 0], [105, -2.9]], [[22.7, -2.9], [22.7, 0]]].forEach(function (q) { var f = fc(q[0], q[1]); flat(f, 0, f.l, 0, 0, H, WHITE2); });
    function link(a, b, z0, n, rows) { var f = fc(a, b), w = f.l / n; flat(f, 0, f.l, 0, z0, H, CHAR); rows.forEach(function (t) { for (var q = 0; q < n; q++) win(f, (q + .5) * w - .95, t, 0, CHAR, 1, 1.88, 1.9, 2.4); }); }
    link([105, -2.9], [97, -2.9], 0, 2, R7); link([30.8, -2.9], [22.7, -2.9], 0, 2, R7);

    /* ================= the two courts on the south side, over the two-storey base ================= */
    var SIX = [2.73, 6.32, 9.88, 13.47, 17.4, 21.25];
    function leg(f, south, LP, skip) { flat(f, 0, f.l, 0, ZD, H, WHITE); joints(f, 0, f.l, 0, ZD, H, ROWS); ROWS.forEach(function (t, r) { SIX.forEach(function (s, c) { if (skip && r > 2 && c < 4) return; if (s + 2.42 < f.l) win(f, south ? s : f.l - s - 2.42, t, 0, LP, south ? 1 : -1); }); }); }
    leg(fc([22.8, -D], [22.8, -25.1]), true, TAUPE); leg(fc([105, -25], [105, -D]), false, TAUPE);
    var ME = fc([75, -D], [75, -25.2]), MW = fc([52.9, -25.2], [52.9, -D]); leg(ME, true, TAUPE, true); leg(MW, false, TAUPE, true);
    // the double-height lounge in the middle leg: an open corner, the screen over glass, tall glass. The west side of it is assumed the same without the screen
    function tall(f, a, b, y0, y1) { flat(f, a, b, .012, y0, y1, FRAME); var n = Math.max(1, Math.round((b - a) / 1.5)), w = (b - a) / n; for (var q = 0; q < n; q++) { pane(f, a + q * w + .05, a + (q + 1) * w - .05, .03, y0 + .08, Math.min(y1 - .08, 9.85), SHOP); if (y1 > 10.2) pane(f, a + q * w + .05, a + (q + 1) * w - .05, .03, 10.15, y1 - .08, SHOP); } }
    tall(ME, 2.9, 5.1, ZD, 12.7); tall(ME, 6.3, 12.3, ZD, 9.7); flat(ME, 6.3, 12.3, .12, 9.7, 12.8, BLACK); lid(ME, 6.3, 12.3, 0, .12, 9.7, BLACK, true); tall(ME, 13.4, 16.3, ZD, 12.7);
    [[2.9, 5.1], [6.3, 12.3], [13.4, 16.3]].forEach(function (q) { tall(MW, MW.l - q[1], MW.l - q[0], ZD, 12.7); });
    var MS = fc([52.9, -D], [75, -D]), M5 = [[1.14, 3.2], [4.4, 7.06], [8.23, 13.8], [15, 17.65], [18.85, 20.95]]; ops = [];
    [0, 1, 2].forEach(function (r) { [1, 2, 3].forEach(function (c) { ops.push([M5[c][0], M5[c][1], ROWS[r] - 2.55, ROWS[r]]); }); }); wall(MS, 0, MS.l, 0, ZD, H, WHITE, ops); flat(MS, 0, MS.l, 0, 0, ZD, BASE); joints(MS, 0, MS.l, 0, ZD, H, ROWS);
    [0, 1, 2].forEach(function (r) { var t = ROWS[r]; [1, 2, 3].forEach(function (c) { var q = M5[c], m = (q[0] + q[1]) / 2; balc(MS, q[0], q[1], 0, t - 2.55, t, 1.6, CREAM, CREAM, c === 2 ? [[q[0] + .5, q[0] + 2.3], [q[1] - 2.3, q[1] - .5]] : [[m - .9, m + .9]]); }); [0, 4].forEach(function (c) { win(MS, M5[c][0], t, 0, TAUPE, 1, M5[c][1] - M5[c][0] - .02, M5[c][1] - M5[c][0]); }); });
    M5.forEach(function (q) { tall(MS, q[0], q[1], ZD, 12.9); }); rail(MS, 0, MS.l, .05, ZD);
    // the main block's south side: a projecting white part with balconies, windows, balconies; dark links beside it
    [[26.7, 48.7], [79.3, 101.3]].forEach(function (u) { var f = fc([u[0], -24.4], [u[1], -24.4]), o = [], B = [[.5, 3.45], [3.85, 6.95], [15.05, 18.15], [18.55, 21.5]];
      ROWS.forEach(function (t) { B.forEach(function (q) { o.push([q[0], q[1], t - 2.55, t]); }); }); wall(f, 0, f.l, 0, ZD, H, WHITE, o); joints(f, 0, f.l, 0, ZD, H, ROWS);
      ROWS.forEach(function (t) { B.forEach(function (q) { var m = (q[0] + q[1]) / 2; balc(f, q[0], q[1], 0, t - 2.55, t, 1.5, CREAM, CREAM, [[m - .95, m + .95]]); }); [8, 11.6].forEach(function (s) { win(f, s, t, 0, TAUPE, 1); }); });
      var a = fc([u[0], -22.6], [u[0], -24.4]), b = fc([u[1], -24.4], [u[1], -22.6]); flat(a, 0, a.l, 0, ZD, H, WHITE2); flat(b, 0, b.l, 0, ZD, H, WHITE2); });
    link([20.4, -22.7], [26.7, -22.7], ZD, 2, ROWS); link([48.7, -22.5], [55.1, -22.5], ZD, 2, ROWS); link([73, -22.5], [79.3, -22.5], ZD, 2, ROWS); link([101.3, -22.6], [107.3, -22.6], ZD, 2, ROWS);
    [[[22.8, -25.1], [20.4, -25.1]], [[55.1, -25.2], [52.9, -25.2]], [[75, -25.2], [73, -25.2]], [[107.3, -25], [105, -25]]].forEach(function (q) { var f = fc(q[0], q[1]); flat(f, 0, f.l, 0, ZD, H, CHAR); });
    [[[20.4, -25.1], [20.4, -22.7]], [[73, -25.2], [73, -22.5]]].forEach(function (q) { var f = fc(q[0], q[1]); flat(f, 0, f.l, 0, ZD, H, CHAR); });
    [[[55.1, -22.5], [55.1, -25.2]], [[107.3, -22.6], [107.3, -25]]].forEach(function (q) { var f = fc(q[0], q[1]); flat(f, 0, f.l, 0, ZD, H, CHAR); });

    /* the terraces themselves, on top of the base */
    R.cap([[20.4, -D], [55.1, -D], [55.1, -22.5], [20.4, -22.5]].map(function (p) { return g(p[0], p[1]); }), [], ZD, PAVE); R.cap([[73, -D], [107.3, -D], [107.3, -22.5], [73, -22.5]].map(function (p) { return g(p[0], p[1]); }), [], ZD, PAVE);
    [[22.8, 52.9], [75, 105]].forEach(function (u) { var f = fc([u[0], -D], [u[1], -D]); flat(f, 0, f.l, 0, 0, ZD + .12, BASE); rail(f, 0, f.l, -.12, ZD + .1); lid(f, 0, f.l, -.25, 0, ZD + .12, BASE);
      for (var s = 1.3; s + 2.6 < f.l; s += 3.7) { flat(f, s, s + 2.6, .015, 3.5, 5.6, CHAR); flat(f, s, s + 2.6, .015, .3, 2.6, CHAR); } });
    function gbox(u0, u1, v0, v1, y0, h, L, top) { var c = g((u0 + u1) / 2, (v0 + v1) / 2); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, h, 0, L, top || L); }
    // the pool, its spa and the timber shades on the east terrace (photographs); distances judged
    R.pool([[83.5, -45], [100, -45], [100, -36.6], [83.5, -36.6]].map(function (p) { return g(p[0], p[1]); }), ZD + .02, { coping: .4, color: '#7fc4c0', halo: .04 });
    R.pool([[79.2, -44], [82, -44], [82, -40.6], [79.2, -40.6]].map(function (p) { return g(p[0], p[1]); }), ZD + .02, { coping: .4, color: '#7fc4c0', halo: .02 });
    function shade(u0, u1, v0, v1, L, h) { [[u0, v0], [u1 - .2, v0], [u0, v1 - .2], [u1 - .2, v1 - .2]].forEach(function (p) { gbox(p[0], p[0] + .2, p[1], p[1] + .2, ZD, h, BLACK); }); gbox(u0, u1, v0, v1, ZD + h, .22, BLACK, L); }
    shade(82.5, 90, -34.4, -30, WOOD, 2.7); shade(91.2, 98.7, -34.4, -30, WOOD, 2.7);
    for (i = 0; i < 7; i++) gbox(84.4 + i * 2.2, 85.05 + i * 2.2, -48.3, -46.5, ZD + .02, .35, LOUNGE);
    // the west terrace: the long dark shade with its timber wall, seats, planters
    shade(29.5, 45, -34.8, -28.6, CHAR, 2.9); gbox(37.5, 44, -29.6, -29.2, ZD, 2.8, WOOD);
    [[28, 47, -36.6, -35.6], [27.5, 34, -47.6, -46.4], [41, 48, -47.6, -46.4], [101.5, 103.3, -44, -33]].forEach(function (q) { gbox(q[0], q[1], q[2], q[3], ZD, .85, CHAR, GREEN); });
    [[31, 33.4, -40, -39], [31, 33.4, -43.4, -42.4], [38, 40.4, -40, -39], [38, 40.4, -43.4, -42.4]].forEach(function (q) { gbox(q[0], q[1], q[2], q[3], ZD, .6, WHITE2); });
    [[29.5, -47], [47, -47], [28.5, -36.1], [46, -36.1], [102.4, -43], [102.4, -34.5]].forEach(function (p) { var q = g(p[0], p[1]); R.palm(q[0], q[1], { y0: ZD + .5, h: 3.4 }); });

    /* ================= the black ribbed base under the end blocks, set back 1.2 m ================= */
    function ribs(f, a, b, y0, y1) { for (var s = a + .2; s < b - .1; s += .42) flat(f, s, s + .1, .05, y0, y1, BLACK); }
    function baseSide(f, list, big, open, fromEnd) {
      var m = function (a, b) { return fromEnd ? [f.l - b, f.l - a] : [a, b]; }; flat(f, 0, f.l, 0, 0, ZB, RIB);
      var edges = []; list.forEach(function (q) { var r = m(q[0], q[1]); edges.push(r); flat(f, r[0] - .08, r[1] + .08, .01, 0, ZB, BLACK); pane(f, r[0], r[1], .025, 4.12, 4.9, SHOP); pane(f, r[0], r[1], .025, 4.98, 5.85, SHOP); pane(f, r[0], r[1], .025, .15, 2.45, SHOP); pane(f, r[0], r[1], .025, 2.53, 3.2, SHOP); });
      big.forEach(function (q) { var r = m(q[0], q[1]), c = (r[0] + r[1]) / 2; edges.push(r); flat(f, r[0], r[1], .01, 0, ZB, BLACK); [[r[0] + .08, c - .04], [c + .04, r[1] - .08]].forEach(function (w) { pane(f, w[0], w[1], .025, 4.1, 5.95, SHOP); pane(f, w[0], w[1], .025, .15, 3.15, SHOP); }); });
      open.forEach(function (q) { var r = m(q[0], q[1]), c = (r[0] + r[1]) / 2; edges.push(r); flat(f, r[0], r[1], .01, 0, ZB, BLACK); flat(f, r[0], r[1], .02, 3.3, 4.05, RIB); pane(f, r[0] + .3, r[1] - .3, .025, .15, 3.15, SHOP); rail(f, r[0], r[1], .04, 4.05); });
      edges.sort(function (a, b) { return a[0] - b[0]; }); var s = 0; edges.concat([[f.l, f.l]]).forEach(function (q) { if (q[0] - s > .5) ribs(f, s, q[0], 0, ZB); s = q[1]; });
    }
    var EB = [[5.5, 6.3], [7.3, 8.05], [9.9, 10.65], [11.65, 12.4], [13, 13.65], [14.4, 15.1], [16.6, 17.4], [18.3, 19.1], [29.2, 30], [31, 31.8], [33.4, 34.2], [35, 35.8], [37.4, 38.2], [39, 39.9], [41, 41.9], [42.6, 43.5], [44.8, 45.7]];
    var b1 = fc([W - 1.2, -D + 1.2], [W - 1.2, -1.2]), b2 = fc([1.2, -1.2], [1.2, -D + 1.2]); baseSide(b1, EB, [[1.87, 4], [20.6, 24.3], [24.5, 28.2]], [], true); baseSide(b2, EB, [[1.87, 4]], [], false);
    var NB = [[.2, 1.9], [17.6, 19.4]], NO = [[2.8, 5.9], [7.1, 9.2], [10.2, 12.9], [13.8, 16.9]];
    baseSide(fc([W - 1.2, -1.2], [105, -1.2]), [], NB, NO, false); baseSide(fc([22.7, -1.2], [1.2, -1.2]), [], NB, NO, true); baseSide(fc([1.2, -D + 1.2], [22.8, -D + 1.2]), [], [[1, 4]], [[6, 10], [12, 16]], false); baseSide(fc([105, -D + 1.2], [W - 1.2, -D + 1.2]), [], [[1, 4], [17.5, 20.5]], [[6, 10], [12, 16]], false);
    [[22.8, -D + 1.2, -D], [105, -D, -D + 1.2]].forEach(function (q) { var f = fc([q[0], q[1]], [q[0], q[2]]); flat(f, 0, f.l, 0, 0, ZB, BASE); });
    // the undersides of the white blocks, the entrance canopy, lamps on the piers
    [[[W, 0], [W, -D], [W - 1.3, -D], [W - 1.3, 0]], [[1.3, 0], [1.3, -D], [0, -D], [0, 0]], [[105, 0], [W - 1.3, 0], [W - 1.3, -1.3], [105, -1.3]], [[1.3, 0], [22.7, 0], [22.7, -1.3], [1.3, -1.3]], [[105, -D + 1.3], [W - 1.3, -D + 1.3], [W - 1.3, -D], [105, -D]], [[1.3, -D + 1.3], [22.8, -D + 1.3], [22.8, -D], [1.3, -D]]]
      .forEach(function (r) { R.cap(K.orient(r.map(function (p) { return g(p[0], p[1]); }), true), [], ZB, SOFF, true); });
    bar(b1, b1.l - 28.4, b1.l - 20.4, 0, 1.1, 3.35, 3.6, BLACK, true);
    var gp = g(W + .5, -24), g2 = g(116, 1.2); R.glow(gp[0], gp[1], .1, 2.4, 15, 0, '#ffd9a6', .14); R.glow(g2[0], g2[1], .1, 9, 2.4, 0, '#ffd9a6', .12);

    /* ================= the roof: one level, a thin dark edge; the machinery on it is assumed ================= */
    var ring = [[0, -D], [22.8, -D], [22.8, -25.1], [20.4, -25.1], [20.4, -22.7], [26.7, -22.7], [26.7, -24.4], [48.7, -24.4], [48.7, -22.5], [55.1, -22.5], [55.1, -25.2], [52.9, -25.2], [52.9, -D], [75, -D], [75, -25.2], [73, -25.2], [73, -22.5], [79.3, -22.5], [79.3, -24.4], [101.3, -24.4], [101.3, -22.6], [107.3, -22.6], [107.3, -25], [105, -25], [105, -D], [W, -D], [W, 0], [105, 0], [105, -2.9], [97, -2.9], [97, 0], [30.8, 0], [30.8, -2.9], [22.7, -2.9], [22.7, 0], [0, 0]].map(function (p) { return g(p[0], p[1]); });
    var inn = K.offset(ring, .35), out = K.offset(ring, -.05);
    R.cap(inn, [], H - .42, ROOF); R.walls(inn.slice().reverse(), H - .42, H, WHITE2, 0); R.band(ring, inn, H + .1, H + .1, CAPL); R.walls(out, H - .12, H + .1, CAPL, 0);
    [[8, -12], [8, -22], [8, -34], [14, -42], [63, -34], [63, -42], [119, -12], [119, -22], [119, -34], [113, -42], [36, -12], [46, -12], [82, -12], [92, -12]].forEach(function (p) { gbox(p[0] - 1.6, p[0] + 1.6, p[1] - 1.1, p[1] + 1.1, H - .42, 1.2, WHITE2, R.L.plant(1)); });
    gbox(60.5, 66.5, -17, -11, H - .42, 3.2, WHITE2, ROOF);

    var r = R.finish();
    r.masks = [[[-.2, -D - .2], [W + .2, -D - .2], [W + .2, .2], [-.2, .2]].map(function (p) { return g(p[0], p[1]); })];
    if (/[?&]lmstats=(1|myles)/.test(location.search)) console.log('LMSTATS L-the-myles tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
