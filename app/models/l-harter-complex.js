/* Landmark: Carol C. Harter Classroom Building Complex (B, C and A) and Student Services Complex A, UNLV, 4505 S. Maryland Pkwy.,
   Las Vegas, NV 89154. Not a project: no dot, no card. Sources and every figure: models/notes-unlv4-a.md (2026-12-22).
   - Outlines: OpenStreetMap ways 1442064165 (B), 27989847 (C), 129477707 (A), 129477672 (Student Services A), its barrel vault and
     turret 1420625522 and 1420625521, the bridge 1442064164. Metres east and north of lng -115.1405, lat 36.1060, moved by P().
   - Floors: B 5, C 3, A 1, Student Services A 3 (UNLV, unlv.edu/maps, read 2026-12-22). No height is published.
   - Heights: MEASURED BY US on UNLV's photographs, the camera worked out from the mapped corners: Student Services A roof 13.6 m, vault
     crown 12.1 m, turret 17.1 m, give or take 0.7 m; Harter about 1.5 m.
   - The ground: in the photographs the walk under the bridge lies about 4.3 m above the plaza inside the complex. The map's land is flat
     here, so the walk and the terrace are drawn 2.4 m up and B and C are set 1.9 m lower than they stand over the plaza.
   In no picture, drawn plain: Student Services A's north and west; B north of y = 2 and its west middle; C's east; A but for its portico. */
(function () {
'use strict';
VDMModels.define('L-harter-complex', {
  name: 'Carol C. Harter Classroom Building Complex and Student Services Complex A, UNLV',
  category: 'Non-Tourism',
  lng: -115.1422798, lat: 36.1053694,
  clear: 0, rot: 0,
  note: 'Outlines: OpenStreetMap. Floors: UNLV. Heights measured by us on UNLV photographs (Student Services A 13.6 m, give or take 0.7 m; Harter ' +
    'B 19.3 m, C 13.6 m over this map\'s flat ground, give or take 1.5 m). Sides in no picture are plain: see notes-unlv4-a.md.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#cfc5b4', glass: '#1f2a3a', coat: .5, light: '#ffe2b4' } });
    var PI = Math.PI, i, j, k, s, y;
    function P(p) { return [p[0] + 160, p[1] + 70]; }
    function ring(r) { return r.map(P); }
    var L = R.L;
    var BLK = L.paint('#aa9d8f', .02), BLKL = L.paint('#beb3a5', .02), COURSE = L.paint('#958878', .01), BRN = L.paint('#73574c', .01), GREYB = L.paint('#8f8a83', .02),
      PAN = L.paint('#b7a89c', .02), PJ = L.paint('#93857b', .01), ROSE = L.paint('#b0807c', .02), RJ = L.paint('#946a67', .01), BLUE = L.paint('#5f6280', .01), BJ = L.paint('#50536f', .01),
      RED = L.paint('#803436', .02), GL = L.paint('#171d28', .02), DARK = L.paint('#24262a', .01), GB = L.paint('#8d9a90', .04, '#e8f2df'), GBJ = L.paint('#66716a', .01),
      PINK = L.paint('#9b7e75', .02), PINKJ = L.paint('#86645a', .01), MAR = L.paint('#80605a', .02), BRK = L.paint('#736663', .02), BRKJ = L.paint('#5f5451', .01),
      WHITE = L.paint('#cfccc6', .03), WJ = L.paint('#a5a29d', .01), VAULT = L.paint('#6d7074', .02), SEAM = L.paint('#54575b', .01), STEEL = L.paint('#85898c', .02), BFR = L.paint('#3d6a88', .03),
      ROOF = L.concrete(.005, '#a8a299'), CAPL = L.paint('#96928b', .03), CONC = L.concrete(.01, '#8c8175'), PALE = L.concrete(.01, '#9d9589'), WALK = L.paving('#a49c90', 2.4), GRAV = L.paint('#6f5c50', .01), HVAC = L.paint('#c4c4c0', .02), RAIL = L.paint('#d6d4cf', .03), LOUV = L.paint('#a9aaa8', .02), DOOR = L.paint('#6d2a2b', .02), PLANT = L.plant(1);
    function gl(lit, alb) { return R.facade('glass', { H: 24, lit: lit, albedo: alb || '#1c2738', coat: .35, light: '#ffe0ae' }); }
    var PANE = [gl(0), gl(.6)], BAY = gl(.3, '#1a2230');

    /* a wall from A to B (outside on the right hand) with openings set back in it. holes: [from, to, y0, y1, look, mullion spacing, frame look] */
    function wall(A, B, y0, y1, Lk, holes, dep) {
      var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, D = dep || .3; holes = (holes || []).filter(function (h) { return h[1] <= l + .01 && h[0] >= -.01; });
      function at(s, o) { return P([A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]); }
      var xs = [0, l], ys = [y0, y1]; holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); });
      function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); } xs = srt(xs); ys = srt(ys);
      for (var j = 0; j < ys.length - 1; j++) { var run = null; for (var i = 0; i < xs.length; i++) { var solid = false;
        if (i < xs.length - 1) { var mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2; solid = !holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; }); }
        if (solid && run === null) run = xs[i]; if (!solid && run !== null) { R.walls([at(run), at(xs[i])], ys[j], ys[j + 1], Lk, 0, run, true); run = null; } } }
      holes.forEach(function (h) { var p = at(h[0]), q = at(h[1]), p2 = at(h[0], -D), q2 = at(h[1], -D), g = h[4] || GL, F = h[6] || STEEL, k, s;
        R.walls([p2, q2], h[2], h[3], g, h[2] - .9, h[0], true); R.cap([p, q, q2, p2], [], h[2], Lk); R.cap([p, q, q2, p2], [], h[3], Lk, true); R.walls([p, p2], h[2], h[3], Lk, 0, 0, true); R.walls([q2, q], h[2], h[3], Lk, 0, 0, true);
        var n = h[5] ? Math.max(1, Math.round((h[1] - h[0]) / h[5])) : 1; for (k = 1; k < n; k++) { s = h[0] + (h[1] - h[0]) * k / n; R.walls([at(s - .05, -D + .05), at(s + .05, -D + .05)], h[2], h[3], F, 0, 0, true); }
        if (g === GL && R.rand() < .2) R.walls([at(h[0] + .06, -D + .03), at(h[1] - .06, -D + .03)], h[2] + .05, h[3] - .05, PANE[R.rand() < .5 ? 1 : 0], h[2] - .9, h[0], true); });
    }
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]); return { l: l, at: function (s, o) { var ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; } }; }
    function strip(A, B, s0, s1, y0, y1, Lk, o) { var n = line(A, B); R.walls([P(n.at(s0, o || .03)), P(n.at(s1, o || .03))], y0, y1, Lk, 0, s0, true); }
    function bar(A, B, s0, s1, o0, o1, y0, y1, Lk, T) { var n = line(A, B), g = ring([n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)]); R.walls(g, y0, y1, Lk); R.cap(g, [], y1, T || Lk); if (y0 > .3) R.cap(g, [], y0, Lk, true); }
    /* thin lines on a wall that stop at its openings: across at height y, and up at s */
    function across(A, B, s0, s1, y, w, Lk, hs) { var c = s0; (hs || []).filter(function (h) { return y > h[2] - .1 && y < h[3] + .1; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (h) { if (h[0] > c + .05) strip(A, B, c, h[0], y - w, y + w, Lk); c = Math.max(c, h[1]); }); if (s1 > c + .05) strip(A, B, c, s1, y - w, y + w, Lk); }
    function upright(A, B, s, y0, y1, w, Lk, hs) { var c = y0; (hs || []).filter(function (h) { return s > h[0] - .06 && s < h[1] + .06; }).sort(function (a, b) { return a[2] - b[2]; }).forEach(function (h) { if (h[2] > c + .05) strip(A, B, s - w, s + w, c, h[2], Lk); c = Math.max(c, h[3]); }); if (y1 > c + .05) strip(A, B, s - w, s + w, c, y1, Lk); }
    function joints(A, B, y0, y1, Lk, sx, sy, hs) { var l = line(A, B).l, s; if (sx) for (s = sx; s < l - sx * .4; s += sx) upright(A, B, s, y0, y1, .03, Lk, hs); if (sy) for (s = y0 + sy; s < y1 - .5; s += sy) across(A, B, 0, l, s, .03, Lk, hs); }
    function roof(r, top, drop, inL, capL) { var g = ring(r), inn = K.offset(g, .3); R.band(g, inn, top, top, capL || CAPL); R.walls(inn.slice().reverse(), top - drop, top, inL || BLK); R.cap(inn, [], top - drop, ROOF); }
    /* a glass wall with a grid of coloured bars: columns every sx, rails at the heights ys */
    function grid(A, B, s0, s1, y0, y1, sx, ys, F, o, g, w) { o = o || 0; w = w || .065; var n = Math.max(1, Math.round((s1 - s0) / sx)), l = line(A, B); R.walls([P(l.at(s0, o)), P(l.at(s1, o))], y0, y1, g || BAY, 0, s0, true);
      for (var k = 0; k <= n; k++) { var c = Math.min(s1 - .08, Math.max(s0 + .08, s0 + (s1 - s0) * k / n)); strip(A, B, c - w, c + w, y0, y1, F, o + .05); }
      [y0 + .09, y1 - .09].concat(ys).forEach(function (h) { strip(A, B, s0, s1, h - w, h + w, F, o + .055); }); }
    /* square holes in rows: columns by their middle */
    function wins(cs, hs, w, h) { var o = []; hs.forEach(function (y) { cs.forEach(function (c) { o.push([c - w / 2, c + w / 2, y - h, y]); }); }); return o; }
    function blockpane(A, B, s0, s1, y0, y1, n, o) { var F = L.paint('#7c7a5c', .02); strip(A, B, s0, s1, y0, y1, GB, o || .03); for (var q = 0; q <= n * 4; q++) { var c = s0 + (s1 - s0) * q / n / 4, w = q % 4 ? .025 : .08; strip(A, B, c - w, c + w, y0, y1, q % 4 ? GBJ : F, (o || .03) + .02); } for (var r = 0; r <= 4; r++) { c = y0 + (y1 - y0) * r / 4; w = r % 4 ? .025 : .07; strip(A, B, s0, s1, c - w, c + w, r % 4 ? GBJ : F, (o || .03) + .025); } }
    function box(A, B, s0, s1, o0, o1, y0, y1, Lk, T) { bar(A, B, s0, s1, o0, o1, y0, y1, Lk, T); }
    /* a clump of desert shrubs, and an open small tree: leaning limbs under uneven clumps of leaf */
    function shrub(x, y, z, r, c) { for (var i = 0; i < 3; i++) { var a = i * 2.1 + R.rand(), d = r * .55, q = r * (.5 + .3 * R.rand()); R.lathe(x + d * Math.cos(a), y + d * Math.sin(a), [[q * .5, z - .1], [q, z + q * .55], [q * .6, z + q * 1.2], [.04, z + q * 1.45]], 5, L.leaf(c || '#5a6240', .08), R.rand() * 6); } }
    function tree(x, y, y0, h, r, c) { var n = 5, t0 = R.rand() * 6.28, LF = L.leaf(c || '#676b43', .08), BK = L.paint('#4a3f34', .01); for (var j = 0; j < n; j++) { var t = t0 + j * 6.28 / n + R.rand() * .5, d = r * (j ? .5 + .18 * R.rand() : .1), cr = r * (.42 + .16 * R.rand()), x1 = x + d * Math.cos(t), y1 = y + d * Math.sin(t), hc = y0 + h * (j ? .56 + .16 * R.rand() : .78), hh = h * (.13 + .05 * R.rand());
      R.member([x, y, y0 - .1], [x1, y1, hc], .12, .12, BK); R.lathe(x1, y1, [[cr * .35, hc - hh], [cr, hc - hh * .2], [cr * .8, hc + hh * .5], [.05, hc + hh]], 6, LF, R.rand() * 6.28); } }
    var UP = 2.4;                                                                             // the walk under the bridge and the terrace over the plaza

    /* ================= HARTER B: the long five-storey slab, its west side measured on UNLV's air picture ================= */
    var S0 = [-196.5, -67.7], N0 = [-200.7, 4], BL = 71.8, HW = [16, 12.5, 8.95, 5.4], TOPB = 19.3, LOWB = 11.3;
    function W(s, o) { return line(N0, S0).at(BL - s, o || 0); }                              // s metres north of the south-west corner, o metres out to the west
    function west(s1, s0, y0, y1, Lk, holes) { var hs = (holes || []).map(function (h) { return [s1 - h[1], s1 - h[0], h[2], h[3], h[4], h[5], h[6]]; }); wall(W(s1), W(s0), y0, y1, Lk, hs); joints(W(s1), W(s0), y0, y1, PJ, 3.05, 1.78, hs); }
    function cw(c, rows) { return wins(c, rows.map(function (q) { return HW[q]; }), 1.3, 1.38); }
    west(13, 1.4, LOWB, TOPB, PAN, cw([4, 6.7, 9.6, 12.2], [0, 1])); west(13, -1.1, 0, LOWB, PAN, cw([.4, 4, 6.7, 9.6, 12.2], [2, 3]));
    west(26.6, 19.6, 0, TOPB, PAN, [[20.3, 26.2, 7.7, 15.95, BAY, 1.05, RED]].concat(wins([21.2, 23.3, 25.4], [5.3], 1, 1.4)));
    [9.4, 10.3, 11.9, 12.8, 14.6].forEach(function (h) { strip(W(26.6), W(19.6), .4, 6.3, h - .07, h + .07, RED, -.24); }); [[20.22, 20.36], [26.14, 26.28]].forEach(function (q) { strip(W(26.6), W(19.6), 26.6 - q[1], 26.6 - q[0], 7.65, 16, RED, .03); }); [7.62, 15.95].forEach(function (h) { strip(W(26.6), W(19.6), .3, 6.4, h, h + .12, RED, .03); });
    west(68.6, 35.4, 0, TOPB, PAN, cw([60, 63, 66], [0, 1, 2, 3])); west(71.8, 68.6, 0, LOWB, PAN, cw([70], [2, 3]));
    // the rose slab standing a little out of the wall
    var ro = .9, rh = wins([5], HW, 1.25, 1.38).map(function (h) { h[5] = .6; h[6] = RED; return h; }); wall(W(19.6, ro), W(12.75, ro), 0, 18.4, ROSE, rh); R.walls([P(W(12.75, ro)), P(W(12.75))], 0, 18.4, ROSE, 0, 0, true); R.walls([P(W(19.6)), P(W(19.6, ro))], 0, 18.4, ROSE, 0, 0, true); R.cap(ring([W(12.75), W(12.75, ro), W(19.6, ro), W(19.6)]).reverse(), [], 18.4, CAPL); joints(W(19.6, ro), W(12.75, ro), 0, 18.4, RJ, 1.7, 1.75, rh);
    // the blue block: four storeys of openings on its south side, a corner balcony round a pale column
    var bo = 4.5, b0 = W(26.6, bo), b1 = W(26.6), b2 = W(28.7, bo), TB = 19; function red(h) { h[5] = .75; h[6] = RED; return h; }
    var bh = [[1.3, 2.8, 14.65, 16], [1.3, 2.8, 11.2, 12.6], [1.3, 2.8, 4.4, 5.8]].map(red).concat([[.02, 2.5, 8.15, 9.95, DARK, 0]]), bk = [[.75, 2.08, 8.15, 9.95, DARK, 0]]; wall(b0, b1, 0, TB, BLUE, bh, .5); wall(b2, b0, 0, TB, BLUE, bk, .5); joints(b0, b1, 0, TB, BJ, 1.1, 1.1, bh); joints(b2, b0, 0, TB, BJ, 1.05, 1.1, bk);
    var pc = P(W(27, 4.1)); R.cyl(pc[0], pc[1], .44, 8.15, 9.95, 10, BLKL); [14.65, 11.2, 4.4].forEach(function (h) { strip(b0, b1, 1.3, 2.8, h + .66, h + .74, RED, -.43); });
    [3.4, 3.4, 3.4].forEach(function (d, q) { strip(b0, b1, 3.3, 3.8, 6.5 + q * 3.4, 6.95 + q * 3.4, L.paint('#8b86a0', .01)); });
    wall(W(28.7, 1), b2, 0, TB, BLUE); wall(W(35.4, 3), W(33, 3), 0, 18.7, BLUE); joints(W(35.4, 3), W(33, 3), 0, 18.7, BJ, 1.1, 1.1); wall(W(35.4), W(35.4, 3), 0, 18.7, BLUE); joints(W(35.4), W(35.4, 3), 0, 18.7, BJ, 1.1, 1.1);
    var rc = P(W(31.2, 2.9)), rr = 2.1, rs = [[0, 3.6, ROSE], [3.6, 5.6, GB], [5.6, 7.3, ROSE], [7.3, 9.1, GB], [9.1, 10.8, ROSE], [10.8, 12.5, GB], [12.5, 15, ROSE], [15, 16.6, DARK], [16.6, 17.6, ROSE], [17.6, 18.9, BLUE]]; rs.forEach(function (q) { R.cyl(rc[0], rc[1], q[2] === GB || q[2] === DARK ? rr - .12 : rr, q[0], q[1], 14, q[2], CAPL); });
    R.cap(ring([W(26.6), W(35.4), W(35.4, 3), W(28.7, 3), b2, b0]), [], 18.95, ROOF); [[b0, b1], [b2, b0]].forEach(function (q) { bar(q[0], q[1], 0, line(q[0], q[1]).l, -.3, 0, TB - .3, TB + .06, CAPL); });
    // the south end: the low step, then the red-framed glass: a tall strip and the bay hung in front of the stair tower
    var c1 = W(-1.1), c2 = [-193.3, -68.4], c3 = [-193.3, -66.1]; wall(c1, c2, 0, LOWB, PAN); joints(c1, c2, 0, LOWB, PJ, 1.6, 1.78); wall(W(1.4), c3, LOWB, TOPB, PAN, [[2, 3, LOWB, LOWB + 2.1, DARK]]); joints(W(1.4), c3, LOWB, TOPB, PJ, 1.6, 1.78); roof([c1, c2, c3, W(1.4)], LOWB + .02, .3, PAN);
    var BR = [3.1, 4.2, 6.3, 7.4, 9.5, 10.6], t0 = [-193.3, -66.1], t1 = [-193.3, -71.3]; grid(t0, t1, 0, 5.2, 0, 12.5, 1.3, BR, RED); grid(t1, [-190.4, -71.3], 0, 2.9, 0, 12.5, 1.45, BR, RED);
    var y0b = [-193.5, -65.9], y1b = [-193.2, -73.4], y2b = [-190.5, -73.3], y3b = [-190.5, -71.2]; grid(y0b, y1b, 0, 7.5, 12.5, 18.5, 1.25, [14.1, 15, 16.7], RED, .02); grid(y1b, y2b, 0, 2.7, 12.5, 18.5, 1.35, [14.1, 15, 16.7], RED, .02); grid(y2b, y3b, 0, 2.1, 12.5, 18.5, 2.1, [14.1, 15, 16.7], RED, .02); R.cap(ring([y0b, y1b, y2b, y3b, [-190.5, -65.9]]), [], 18.5, CAPL); R.cap(ring([[-193.3, -71.3], y1b, y2b, y3b]), [], 12.5, RED, true);
    // the split-block stair tower
    var T1 = [-190.5, -71.3], T2 = [-183.3, -70.9], T3 = [-183.5, -66.3], T4 = [-190.6, -66.5], TT = 20.7; [[T1, T2], [T2, T3], [T3, T4], [T4, T1]].forEach(function (q) { wall(q[0], q[1], 0, TT, BLK); joints(q[0], q[1], 0, TT, COURSE, 0, 1.62); }); roof([T1, T2, T3, T4], TT, .6); blockpane(T1, T2, 2.2, 4.5, 10.8, 13.1, 2);
    // the east side, from the south end north, over a base of grey block
    var hb = 3.2; function east(A, B, y1, Lk, J, holes, base) { if (base !== 0) wall(A, B, 0, hb, GREYB); wall(A, B, base === 0 ? 0 : hb, y1, Lk, holes); joints(A, B, base === 0 ? 0 : hb, y1, J, 1.6, 1.78, holes); }
    var e = [[-188, -66.6], [-188.9, -51.7], [-187.1, -51.6], [-187.4, -45.2], [-189.4, -45.3], [-189.9, -36], [-186.4, -35.8], [-186.9, -26.8], [-190.5, -26.9], [-190.9, -17.6], [-189, -17.6], [-189.2, -11], [-191.1, -11], [-191.7, 3.6]];
    east(e[0], e[1], TOPB, PAN, PJ, wins([2, 5, 8, 11, 13.6], HW, 1.3, 1.38)); east(e[1], e[2], 18.4, ROSE, RJ); east(e[2], e[3], 18.4, ROSE, RJ); east(e[3], e[4], 18.4, ROSE, RJ); east(e[4], e[5], TOPB, PAN, PJ, [[4, 8.6, 10.4, 16, BAY, 1.15, RED]].concat(wins([5, 7.6], [5.4], 1.3, 1.38)));
    east(e[5], e[6], 19.8, PAN, PJ, [], 0); var sm = line(e[6], e[7]).at(4.5); grid(e[6], sm, 0, 4.5, 0, 19.4, 1.5, [2.4, 4, 5.1, 7.6, 8.7, 11.2, 12.3, 14.8, 15.9], RED); strip(e[6], sm, 0, 4.5, 19.4, 19.8, PAN); wall(sm, e[7], 0, 19.8, PAN); joints(sm, e[7], 0, 19.8, PJ, 1.6, 1.78); east(e[7], e[8], 19.8, PAN, PJ, [], 0); R.cap(ring([e[5], e[6], e[7], e[8]]), [], 19.8, CAPL);
    east(e[8], e[9], TOPB, PAN, PJ, [[.3, 8.9, 7.75, 16.4, BAY, 1.7, RED]].concat(wins([1.2, 4.3, 7.6], [5.4], 1.8, 1.4))); [9.6, 10.7, 12.9, 14].forEach(function (h) { strip(e[8], e[9], .3, 8.9, h - .07, h + .07, RED, -.24); });
    bar(e[8], e[9], .1, 8.6, 0, 2.2, 2.3, 3.4, GREYB, CAPL); bar(e[8], e[9], .1, 1.1, 0, 2.6, 0, 3.6, GREYB, CAPL); strip(e[8], e[9], 2, 7, .05, 2.3, DARK);
    [[e[9], e[10]], [e[10], e[11]], [e[11], e[12]]].forEach(function (q, n) { wall(q[0], q[1], 2.1, 16.2, ROSE, n === 1 ? wins([2.2], [12.5, 8.95, 5.4], 1.7, 1.4) : []); joints(q[0], q[1], 2.1, 16.2, RJ, 1.65, 1.75); wall(q[0], q[1], 0, 2.1, GREYB); }); R.cap(ring([e[9], e[10], e[11], e[12]]), [], 16.2, CAPL); wall(e[9], e[12], 16.2, TOPB, PAN); pc = P([-188.4, -17]); R.cyl(pc[0], pc[1], .5, 0, 2.2, 12, BLKL);
    east(e[12], e[13], TOPB, PAN, PJ, wins([1.2, 4.6, 7.7, 10.9, 13.4], HW, 1.7, 1.4)); [1, 5, 9, 13].forEach(function (c) { blockpane(e[12], e[13], c - .9, c + .9, .9, 1.9, 1); });
    wall(e[13], [-191.7, 3.7], 0, TOPB, PAN); wall([-191.7, 3.6], N0, 15, TOPB, PAN); joints([-191.7, 3.6], N0, 15, TOPB, PJ, 3.05, 1.78); wall([-203.7, 3.8], W(68.6), LOWB, TOPB, PAN); wall(N0, W(68.6, .01), LOWB, TOPB, PAN);
    roof([W(1.4), c3, [-190.6, -66.2], e[0], e[1], e[4], e[5], e[8], e[9], e[12], [-191.7, 3.6], N0], TOPB, .7, PAN);
    // roof plant as in the air picture
    var ax = W(0), ay = W(60); box(ax, ay, 3.5, 12.6, 3.4, 6.4, TOPB - .7, 20.9, HVAC); box(ax, ay, 5, 5.2, 3.3, 6.5, TOPB, 20.95, STEEL); box(ax, ay, 9, 9.2, 3.3, 6.5, TOPB, 20.95, STEEL); box(ax, ay, 24, 30, 3.4, 6, TOPB - .7, 20.3, HVAC); box(ax, ay, 44, 49, 3, 6, TOPB - .7, 20.4, PLANT, PLANT);
    // the north block: split block, three storeys high as it shows behind the slab (its other sides are in no picture)
    var nb = [[-203.7, 3.8], [-191.7, 3.6], [-187.5, 3.8], [-188.2, 19.7], [-184.7, 19.9], [-185, 24.5], [-188.4, 24.3], [-189.1, 35.4], [-196.4, 35], [-229.7, 33], [-228.9, 20.2], [-228.3, 9.4], [-218.4, 10.1], [-218, 3]];
    nb.forEach(function (p, n) { var q = nb[(n + 1) % nb.length]; wall(p, q, 0, 15, BLK); joints(p, q, 0, 15, COURSE, 0, 3.7); strip(p, q, 0, line(p, q).l, 13.7, 13.95, BLKL); }); roof(nb, 15, .8); bar([-222, 18], [-210, 18], 0, 9, -4, 0, 14.2, 16.4, HVAC); bar([-206, 26], [-196, 26], 0, 6, -4, 0, 14.2, 15.8, PLANT, PLANT);
    // the low banded service building at the foot of the west side
    var lb = [[-209.5, -59.5], [-196.8, -58.7], [-199.4, -14.6], [-209.1, -15.2], [-208.3, -28], [-211.3, -28.1]], LH = 4.2; [[0, 1], [3, 4], [4, 5], [5, 0]].forEach(function (q) { var A = lb[q[0]], B = lb[q[1]]; wall(A, B, 0, LH, BLKL); [.35, 1.3, 2.25, 3.2].forEach(function (h) { strip(A, B, 0, line(A, B).l, h, h + .42, BRN); }); }); wall(lb[2], lb[3], 0, LH, BLKL); roof(lb, LH, .3, BLKL);
    bar([-208.5, -47], [-200, -46.5], 1, 7.4, 0, 4, LH - .3, 6, HVAC); [[-206, -56], [-209.5, -44], [-208.6, -40], [-206.6, -36.5], [-209.8, -51]].forEach(function (q, n) { var p = P(q); R.cyl(p[0], p[1], n ? .45 : .75, LH - .3, LH + (n ? .8 : 1.1), 10, STEEL); });

    /* ================= the bridge between B and C, on round columns ================= */
    var ba = [-193.9, -72], bb = [-185.4, -79.7], bi = [-182.1, -78.2], bj = [-190.3, -71.3]; wall(ba, bb, 5.4, 10.95, BLK); joints(ba, bb, 5.4, 10.95, COURSE, 0, .92); wall(bi, bj, 5.4, 10.95, BLK); joints(bi, bj, 5.4, 10.95, COURSE, 0, .92); wall(bj, ba, 5.4, 10.95, BLK);
    R.cap(ring([ba, bb, bi, bj]), [], 5.4, BLKL, true); roof([ba, bb, bi, bj], 10.95, .35); blockpane(ba, bb, .5, 11, 7.45, 8.72, 5); blockpane(bi, bj, .6, 10.3, 7.45, 8.72, 5);
    [[.7, -.6], [3.4, -.6], [8.8, -.6], [11, -.6]].forEach(function (q) { var p = P(line(ba, bb).at(q[0], q[1])); R.cyl(p[0], p[1], .42, 0, 5.4, 12, BLKL); });

    /* ================= HARTER C: split block, two heights, the round stair tower ================= */
    var HC = 12.5, HN = 13.6, HL = 8.2;
    function blk(A, B, h, holes, dep, y0) { wall(A, B, y0 || 0, h, BLK, holes, dep); var l = line(A, B).l; for (var y = (y0 || 0) + .9; y < h - .5; y += 1.45) strip(A, B, 0, l, y, y + .05, COURSE); strip(A, B, 0, l, h - 1, h - .84, BLKL); if (h > 9 && !y0) strip(A, B, 0, l, 7.3, 7.46, BLKL); }
    function run(r, h) { for (var i = 0; i < r.length - 1; i++) blk(r[i], r[i + 1], h); }
    // the prow by the bridge and the slot of red-framed glass behind it
    run([[-175.9, -71.2], [-187.7, -84.5], [-182.7, -84.3]], HC); grid([-182.7, -84.3], [-182.5, -88], 0, 3.7, 0, 11.7, 1.85, [3.2, 5.4, 6.3, 8.9, 9.8], RED);
    var gp = [[-184.2, -87.6], [-180.6, -87.6], [-180.6, -84.6], [-184.2, -84.6]], gt = [P([-182.4, -86.1]), HC + .85]; gp.forEach(function (p, n) { var q = gp[(n + 1) % 4], m = [(p[0] + q[0]) / 2 + 182.4, (p[1] + q[1]) / 2 + 86.1, 1]; R.facePoly([[P(p), HC - .05], [P(q), HC - .05], gt], DARK, { toward: m }); R.member([P(p)[0], P(p)[1], HC - .02], [gt[0][0], gt[0][1], gt[1] + .02], .06, .05, RED); });
    // west face and the long south wall: two slots and the louvred boxes seen on the air picture
    blk([-185.2, -87.9], [-184.8, -96], HC); blk([-182.5, -88], [-185.2, -87.9], HC);
    var u0 = [-184.8, -96], u1 = [-166.1, -95]; blk(u0, u1, HC, [[5.9, 6.35, 9.8, 11.35, DARK], [13, 13.45, 9.8, 11.35, DARK]], .25);
    [[8.1, 10.8], [3.7, 6.55]].forEach(function (q) { bar(u0, u1, 15.2, 18.5, 0, 1, q[0], q[1], WHITE); for (y = q[0] + .15; y < q[1] - .1; y += .3) strip(u0, u1, 15.35, 18.35, y, y + .13, SEAM, 1.03); });
    run([[-166.1, -95], [-166, -98.1], [-146.9, -97.2], [-147.1, -93.9], [-130, -92.8], [-130.1, -89.5], [-126.8, -89.4], [-126.6, -92.7], [-118.5, -92.2], [-120.3, -57.5]], HC);
    // the north part: higher, then a long diagonal wall stepping down
    run([[-120.3, -57.5], [-121.7, -33.1]], HN); run([[-121.7, -33.1], [-122.2, -24.5], [-130.6, -24.8], [-130.5, -28.1], [-133.4, -28.1], [-133.5, -23.7]], HL); wall([-121.7, -33.1], [-141.8, -33.1], HL, HN, BLK); joints([-121.7, -33.1], [-141.8, -33.1], HL, HN, COURSE, 0, 1.45);
    var d0 = [-133.5, -23.7], ds = [-141.8, -33.1], d1 = [-150.3, -42.6], LV = L.paint('#3c453f', .01); blk(d0, ds, HL, [[1.6, 4.7, 4.3, 6.7, LV], [1.6, 4.7, .05, 2.3, LV]], 1.1); blk(ds, d1, HN);
    grid(d1, [-154.4, -44.4], 0, 4.5, UP, 11.3, .95, [8.3], RED); wall(d1, [-154.4, -44.4], 11.3, HN, BLK); grid([-161.3, -50.2], [-161.3, -54.8], 0, 4.6, UP, 11, .92, [8.2, 9.2], RED); wall([-161.3, -50.2], [-161.3, -54.8], 11, HN, BLK); wall([-154.4, -44.4], [-161.3, -50.2], 0, HN, BLK);
    blk([-161.3, -54.8], [-164.9, -59], HN); blk([-164.9, -59], [-161.1, -58.8], HN); wall([-161.1, -57.5], [-120.3, -57.5], HC - .8, HN, BLK); strip([-161.1, -57.5], [-120.3, -57.5], 0, 40.8, HN - .9, HN - .7, BLKL);
    run([[-161.1, -58.8], [-159.8, -83], [-163.4, -83.3], [-163.9, -75], [-172.2, -75.5], [-171.7, -83.7], [-175.2, -83.9], [-175.9, -71.2]], HC);
    roof([[-161.1, -57.5], [-120.3, -57.5], [-121.7, -33.1], ds, d1, [-154.4, -44.4], [-161.3, -50.2], [-161.3, -54.8], [-164.9, -59], [-161.1, -58.8]], HN, .9);
    roof([[-121.7, -33.1], [-122.2, -24.5], [-130.6, -24.8], [-130.5, -28.1], [-133.4, -28.1], d0, ds], HL, .5);
    roof([[-161.1, -58.8], [-159.8, -83], [-163.4, -83.3], [-163.9, -75], [-172.2, -75.5], [-171.7, -83.7], [-175.2, -83.9], [-175.9, -71.2], [-187.7, -84.5], [-182.7, -84.3], [-182.5, -88], [-185.2, -87.9], u0, u1, [-166, -98.1], [-146.9, -97.2], [-147.1, -93.9], [-130, -92.8], [-130.1, -89.5], [-126.8, -89.4], [-126.6, -92.7], [-118.5, -92.2], [-120.3, -57.5], [-161.1, -57.5]], HC, .8);
    bar([-152, -70], [-138, -69.4], 0, 14, 0, 6, HC - .8, HC + .7, MAR, ROOF); [[-176, -90], [-168, -88], [-157, -85], [-150, -80], [-133, -84], [-128, -70]].forEach(function (q, n) { var p = P(q); if (n % 2) R.cyl(p[0], p[1], .5, HC - .8, HC + .5, 10, STEEL); else bar(q, [q[0] + 4, q[1]], 0, 3.4, 0, 2.4, HC - .8, HC + .8, PLANT, PLANT); }); bar([-146, -50], [-134, -49.5], 0, 7, 0, 4, HN - .9, HN + 1, PLANT, PLANT);
    // the round tower: brown and pale bands, a tall panel of glass block toward the stairs
    var tc = [-160.3, -46.2], tp = P(tc), tr = 4.15, TW = 12.9; R.cyl(tp[0], tp[1], tr, 0, TW, 32, BLKL, CAPL); for (i = 0; i < 9; i++) R.walls(K.circle(tp[0], tp[1], tr + .03, 32), 3.1 + i * 1.08, 3.55 + i * 1.08, BRN);
    function arcW(a0, a1, r, y0, y1, Lk, n) { var p = []; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; p.push([tp[0] + r * Math.cos(a), tp[1] + r * Math.sin(a)]); } R.walls(p, y0, y1, Lk, 0, 0, true); }
    var ga = 128 * PI / 180, gh = .66; arcW(ga - gh, ga + gh, tr + .08, UP, 11.7, GB, 8); [-gh, 0, gh].forEach(function (d) { arcW(ga + d - .025, ga + d + .025, tr + .14, UP, 11.7, RAIL, 1); }); for (i = 0; i <= 4; i++) { y = UP + 9.3 * i / 4; arcW(ga - gh, ga + gh, tr + .13, y - .07, y + .07, RAIL, 8); }
    for (i = 1; i < 8; i++) if (i !== 4) arcW(ga - gh + gh * i / 4 - .008, ga - gh + gh * i / 4 + .008, tr + .1, UP, 11.7, GBJ, 1); for (i = 0; i < 16; i++) if (i % 4) arcW(ga - gh, ga + gh, tr + .1, UP + 9.3 * i / 16 - .025, UP + 9.3 * i / 16 + .025, GBJ, 8);

    /* ================= the terrace round the tower, its fan of stairs and planters down to the plaza ================= */
    var DG = PI / 180, RI = 18.6, RO = 23.6; function q0(a, r) { return [tc[0] + r * Math.cos(a * DG), tc[1] + r * Math.sin(a * DG)]; } function p3(q, h) { var p = P(q); return [p[0], p[1], h]; }
    var FL = [112, 131.5, 148.5, 165.5], HA = 5.2, edge = []; for (i = 100; i <= 176; i += 4) edge.push(q0(i, RI));
    R.cap(ring([d1].concat([[-148, -40]], edge, [[-187.3, -45.6], [-188.9, -51.7], [-188, -66.6], [-183.5, -66.3], [-183.3, -70.9], [-190.3, -71.3], [-193.9, -72], [-187.7, -84.5], [-175.9, -71.2], [-175.2, -83.9], [-161, -83], [-161.1, -58.8]])), [], UP, WALK);
    FL.forEach(function (a) { var n = 12, r0, r1, h; for (var i = 0; i < n; i++) { r0 = RO - (RO - RI) * i / n; r1 = RO - (RO - RI) * (i + 1) / n; h = UP * (i + 1) / n; var A = q0(a - HA, r0), B = q0(a + HA, r0); R.walls([P(A), P(B)], h - UP / n, h, CONC, 0, 0, true); R.cap(ring([A, B, q0(a + HA, r1), q0(a - HA, r1)]), [], h, i % 2 ? WALK : CONC); }
      [-HA + .5, 0, HA - .5].forEach(function (d) { var b = q0(a + d, RO), t = q0(a + d, RI); R.member(p3(b, 1), p3(t, UP + 1), .09, .09, RAIL, true); R.member(p3(b, .5), p3(t, UP + .5), .05, .05, RAIL); for (var i = 0; i < 5; i++) { var c = q0(a + d, RO - (RO - RI) * i / 4); R.member(p3(c, UP * i / 4), p3(c, UP * i / 4 + 1), .07, .07, RAIL); } }); });
    [[100, 106.6], [117.4, 126.1], [136.9, 143.1], [153.9, 160.1], [170.9, 177]].forEach(function (g) { var R1 = RO + .8, n = 3, pf = []; for (var i = 0; i <= n; i++) pf.push(q0(g[0] + (g[1] - g[0]) * i / n, R1)); R.walls(ring(pf), 0, 1.15, CONC, 0, 0, true);
      [0, 1].forEach(function (e) { var a = g[e], o = q0(a, R1), t = q0(a, RI), s = e ? 1 : -1; R.facePoly([[P(o), 0], [P(t), 0], [P(t), 3], [P(o), 1.15]], CONC, { toward: [-Math.sin(a * DG) * s, Math.cos(a * DG) * s, 0] }); R.member(p3(o, 1.15), p3(t, 3.02), .34, .1, CONC); });
      var a0 = q0(g[0], R1 - .3), a1 = q0(g[1], R1 - .3), a2 = q0(g[1], RI), a3 = q0(g[0], RI); R.facePoly([[P(a0), 1.05], [P(a1), 1.05], [P(a2), 2.85], [P(a3), 2.85]], GRAV, { toward: [0, 0, 1] }); R.facePoly([[P(a2), UP], [P(a3), UP], [P(a3), 2.95], [P(a2), 2.95]], CONC, { toward: [tc[0] - a2[0], tc[1] - a2[1], 0] });
      for (i = 0; i < 4; i++) { var c = q0(g[0] + (g[1] - g[0]) * (.2 + .6 * R.rand()), RI + 1 + 3.6 * R.rand()), z = 1.15 + (R1 - Math.hypot(c[0] - tc[0], c[1] - tc[1])) * .32, p = P(c); shrub(p[0], p[1], z, .55 + .3 * R.rand()); } });
    [[[-148, -40], q0(100, RI)], [q0(176, RI), [-187.3, -45.6]]].forEach(function (q) { R.walls(ring([q[1], q[0]]).reverse(), 0, UP + .9, CONC, 0, 0, true); R.walls(ring([q[0], q[1]]).reverse(), UP, UP + .9, CONC, 0, 0, true); bar(q[0], q[1], 0, line(q[0], q[1]).l, -.12, .12, UP + .8, UP + .92, CONC); });

    /* ================= the raised walk from the south-west to the bridge: gravel banks, a pale concrete path ================= */
    var mo = [-188.5, -76.5], mu = [-.62, -.785], mn = [-.785, .62]; function top(t) { var q = Math.min(1, Math.max(0, (46 - t) / 33)); return UP * q; }
    function hill(t, v) { var hw = v < 0 ? 5 + 9 * Math.min(1, Math.max(0, (32 - t) / 16)) : 5, d = Math.max(0, Math.abs(v) - hw), run = (v < 0 ? 8 : 7) * taper(t), q = Math.max(0, 1 - d / run); q = q * q * (3 - 2 * q); return top(t) * q; }
    function taper(t) { var e = Math.max(0, (t - 28) / 18.2); return Math.max(.05, Math.sqrt(Math.max(0, 1 - e * e))); }   // the banks round off at the foot of the walk
    function mp(t, v) { return P([mo[0] + mu[0] * t + mn[0] * v, mo[1] + mu[1] * t + mn[1] * v]); }
    R.surface(function (s, t) { var a = 46 * s, l = 5 + 9 * Math.min(1, Math.max(0, (32 - a) / 16)) + 8 * taper(a), v = -l + (l + 5 + 7 * taper(a)) * t, h = hill(a, v), p = mp(a, v); return [p[0], p[1], h - .3 * (1 - h / UP)]; }, 16, 18, GRAV, { from: [mp(24, 0)[0], mp(24, 0)[1], -90] });
    for (i = 0; i < 14; i++) { var ta = i * 3.1 - 1, tb = ta + 3.1; R.facePoly([[mp(ta, -4.2), top(ta) + .07], [mp(ta, 4.2), top(ta) + .07], [mp(tb, 4.2), top(tb) + .07], [mp(tb, -4.2), top(tb) + .07]], PALE, { toward: [0, 0, 1] }); }
    for (i = 0; i < 8; i++) { var wa = i * 2.2 + 1, wb = wa + 2.2; R.facePoly([[mp(wa, 4.6), top(wa) - .2], [mp(wb, 4.6), top(wb) - .2], [mp(wb, 4.6), top(wb) + 1], [mp(wa, 4.6), top(wa) + 1]], CONC, { toward: [-mn[0], -mn[1], 0] }); R.facePoly([[mp(wa, 4.9), top(wa) - 1.4], [mp(wb, 4.9), top(wb) - 1.4], [mp(wb, 4.9), top(wb) + 1], [mp(wa, 4.9), top(wa) + 1]], CONC, { toward: [mn[0], mn[1], 0] }); R.facePoly([[mp(wa, 4.6), top(wa) + 1], [mp(wb, 4.6), top(wb) + 1], [mp(wb, 4.9), top(wb) + 1], [mp(wa, 4.9), top(wa) + 1]], CONC, { toward: [0, 0, 1] }); }
    function planter(t0, t1, v0, v1) { var c = mp((t0 + t1) / 2, (v0 + v1) / 2), h = top((t0 + t1) / 2); R.box(c[0], c[1], h - .3, t1 - t0, v1 - v0, 1.3, Math.atan2(mu[1], mu[0]), CONC, GRAV); return [c[0], c[1], h + 1]; }
    var pa = planter(3.5, 8.5, 1.6, 4.4), pb = planter(9, 13.5, -7.6, -4.4); [pa, pb].forEach(function (q) { for (var i = 0; i < 4; i++) shrub(q[0] - 1.1 + 2.2 * R.rand(), q[1] - 1.1 + 2.2 * R.rand(), q[2], .75, '#4c5a38'); });
    [[18, 7.6], [22, 9], [25, 7.2], [29, 8.8]].forEach(function (q, n) { var p = mp(q[0], q[1]), h = hill(q[0], q[1]); R.lathe(p[0], p[1], [[.7, h - .4], [.75, h + .1], [.3, h + .5]], 6, L.paint(n % 2 ? '#74635a' : '#7f6e63', .01), n); });
    // the palms and small trees that stand along it in the pictures
    [[-201, -106], [-192.5, -105.1], [-184.7, -104.2], [-211.1, -85.4], [-218.6, -97], [-187.3, -74]].forEach(function (q, n) { var p = P(q), dx = q[0] - mo[0], dy = q[1] - mo[1], h = n === 5 ? UP + .9 : hill(dx * mu[0] + dy * mu[1], dx * mn[0] + dy * mn[1]); R.palm(p[0], p[1], { h: n === 5 ? 3.4 : 4.6 + R.rand(), y0: h - .2, color: '#46573a', k: .12 }); });
    [[-204.6, -80.9, 5.4], [-190.6, -95.6, 6], [-187, -99.5, 5]].forEach(function (q) { var p = P(q), dx = q[0] - mo[0], dy = q[1] - mo[1]; tree(p[0], p[1], hill(dx * mu[0] + dy * mu[1], dx * mn[0] + dy * mn[1]) - .1, q[2], 2.6); });
    // the tall palms along B's east side
    [-31, -24.5, -20, -14.5, -9, -3].forEach(function (v) { var p = P([-182.6, v]); R.palm(p[0], p[1], { h: 9.4 + R.rand(), color: '#46573a', k: .12 }); });

    /* ================= HARTER A: the round auditorium building with its curved portico on the south-west ================= */
    var cc = [-141.6, 18.3], HA1 = 7.2; function ca(a, r) { return [cc[0] + r * Math.cos(a * DG), cc[1] + r * Math.sin(a * DG)]; }
    var A0 = 203.6, A1 = 250.6, inn = [], n; for (i = 0; i <= 10; i++) inn.push(ca(A0 + (A1 - A0) * i / 10, 26.6));
    var ra = [[-151.1, -9.3], [-147.7, -10.2], [-143.5, -10.6]]; var body = inn.concat([[-149.6, -6.3], [-143.5, -6.2], [-143.5, -11.4], [-137.2, -11], [-137.5, -.5], [-134.4, .4], [-131.6, 1.8], [-128.3, 4.5], [-125.8, 7.3], [-123.2, 12.1], [-122.1, 17.1], [-121, 17.1], [-121.2, 23.4], [-126.4, 23.1], [-128.1, 27], [-130.5, 30.4], [-133, 32.5], [-137.3, 34.7], [-140, 35.4], [-140.1, 40.3], [-146.4, 39.9], [-146.3, 38.6], [-150, 37.6], [-153.1, 35.9], [-156.1, 33.4], [-159.6, 28.6], [-161.6, 23.6], [-162, 21.1], [-172.3, 20.5], [-172, 13.4], [-171.1, 13.5], [-168.9, 6.5]]);
    body.forEach(function (p, i) { var q = body[(i + 1) % body.length], l = line(p, q).l; wall(p, q, 0, HA1, BLKL); [2.4, 4.6].forEach(function (h) { strip(p, q, 0, l, h, h + .06, COURSE); }); strip(p, q, 0, l, HA1 - 1, HA1 - .85, BLK); }); roof(body, HA1, .6, BLKL);
    bar([-143.5, -11.4], [-137.2, -11], 0, 6.3, -10.8, .02, HA1 - .6, 8.4, BLKL, ROOF); bar([-150, 16], [-140, 16], 0, 7, -5, 0, HA1 - .6, 8.6, HVAC); bar([-136, 24], [-130, 24], 0, 4, -3, 0, HA1 - .6, 8.2, PLANT, PLANT);
    // the portico: a deck five steps up, round columns, a curved block beam, a ring of roof with palms coming up through it
    function arcR(r, a0, a1, n) { var o = []; for (var i = 0; i <= n; i++) o.push(ca(a0 + (a1 - a0) * i / n, r)); return o; }
    var DK = .8, FB = 4.05, FT = 5.55, of = arcR(33.7, A0, A1, 14), ob = arcR(31.6, A0, A1, 14); R.cap(ring(arcR(33.4, A0, A1, 14).concat(arcR(26.6, A0, A1, 14).reverse())), [], DK, WALK); R.walls(ring(of), FB, FT, BLK, 0, 0, true); [FB + .5, FB + 1].forEach(function (h) { R.walls(ring(arcR(33.73, A0, A1, 14)), h, h + .05, COURSE, 0, 0, true); }); R.walls(ring(of), FT - .12, FT + .05, CAPL, 0, 0, true);
    R.walls(ring(ob).reverse(), FB, FT, BLKL, 0, 0, true); R.cap(ring(of.concat(ob.slice().reverse())), [], FT, ROOF); R.cap(ring(of.concat(ob.slice().reverse())), [], FB, BLKL, true); var ia = arcR(28.6, A0, A1, 14), ib = arcR(26.5, A0, A1, 14); R.walls(ring(ia), FB, FT, BLKL, 0, 0, true); R.cap(ring(ia.concat(ib.slice().reverse())), [], FT, ROOF); R.cap(ring(ia.concat(ib.slice().reverse())), [], FB, BLKL, true);
    for (i = 0; i < 8; i++) { var cs = A0 + 3 + i * 5.85, cp = P(ca(cs, 32.7)); R.cyl(cp[0], cp[1], .45, 0, FB, 12, WHITE); if (i % 2) { cp = P(ca(cs, 27.9)); R.cyl(cp[0], cp[1], .4, DK, FB, 10, WHITE); } var m0 = p3(ca(cs, 31.7), FB + .7), m1 = p3(ca(cs, 28.5), FB + .7); if (i % 2 === 0) R.member(m0, m1, .5, 1.2, BLKL); }
    [208.5, 214.5, 220.3, 226, 238, 244].forEach(function (a) { var p = P(ca(a, 30.1)); R.palm(p[0], p[1], { h: 7.6 + .8 * R.rand(), y0: DK, color: '#46573a', k: .12 }); });
    [[A0, 1], [A1, -1]].forEach(function (e) { var a = ca(e[0], 33.8), b = ca(e[0], 26), w = e[1] > 0 ? [b, a] : [a, b]; bar(w[1], w[0], 0, 7.8, -.02, 1.7, 0, FT + .7, BLKL, CAPL); }); [[242, 2.2], [248, 2.2], [207, 2.2]].forEach(function (q) { var a = ca(q[0] - 2, 26.66), b = ca(q[0] + 2, 26.66); R.walls(ring([a, b]), DK, DK + 2.5, DOOR, 0, 0, true); [[.12, .48], [.52, .88]].forEach(function (w) { var l = line(a, b); strip(a, b, l.l * w[0], l.l * w[1], DK + .1, DK + 2.2, GL, .04); }); });
    [[A0 + 1, 222], [231, A1 - 1]].forEach(function (g) { var a = arcR(35.6, g[0], g[1], 6), b = arcR(33.5, g[0], g[1], 6); R.walls(ring(a), 0, 1.9, CONC, 0, 0, true); R.cap(ring(a.concat(b.slice().reverse())), [], 1.9, CONC); R.walls(ring(b).reverse(), DK, 1.9, CONC, 0, 0, true); [0, 6].forEach(function (i) { R.walls(ring(i ? [a[6], b[6]] : [b[0], a[0]]), 0, 1.9, CONC, 0, 0, true); }); });
    for (i = 0; i < 5; i++) { var sr = 35.4 - i * .42; R.walls(ring(arcR(sr, 222, 231, 3)), DK * i / 5, DK * (i + 1) / 5, CONC, 0, 0, true); R.cap(ring(arcR(sr, 222, 231, 3).concat(arcR(sr - .42, 222, 231, 3).reverse())), [], DK * (i + 1) / 5, i % 2 ? WALK : CONC); }

    /* ================= STUDENT SERVICES COMPLEX A: pink stucco over grey block, a white vaulted porch, a small round turret ================= */
    var HM = 13.6, HG = 14.65, VE = 10.2, VC = 12.1, HWG = 9.2;
    function pink(A, B, y0, y1, holes, Lk, base) { var l = line(A, B).l; if (base) { wall(A, B, 0, base, BRK, holes ? holes.filter(function (h) { return h[2] < base - .1; }) : []); for (var y = .55; y < base - .2; y += .6) across(A, B, 0, l, y, .02, BRKJ, holes); wall(A, B, base, y1, Lk || PINK, holes ? holes.filter(function (h) { return h[2] >= base - .1; }) : []); } else wall(A, B, y0, y1, Lk || PINK, holes); }
    var G1 = [-121.9, -128.1], G2 = [-119.7, -127.2], G3 = [-123.1, -116.8], XM = [-131.5, -131.1], wf = [[1.36, 2.55], [5.05, 6.2], [8.7, 9.87]], eh = [];
    wf.forEach(function (w) { eh.push([w[0], w[1], 9.25, 10.85], [w[0], w[1], 5.05, 6.67]); }); [[.68, 3.05], [4.33, 6.7], [7.95, 10.2]].forEach(function (w) { eh.push([w[0], w[1], .97, 2.52, GL, 1.2, RAIL]); }); pink(G2, G3, 0, HM, eh, PINK, 5); [6.85, 11].forEach(function (h) { strip(G2, G3, 0, 10.9, h, h + .05, PINKJ); }); wf.forEach(function (w) { [10.5, 6.33].forEach(function (h) { strip(G2, G3, w[0], w[1], h, h + .07, STEEL, -.22); }); });
    pink(G1, G2, 0, HM, [[1.3, 2.1, 9.25, 10.85], [1.3, 2.1, 5.05, 6.67]], PINK, 5); wall(XM, G1, 9, HM, PINK); strip(XM, G1, 0, 10, 10.9, 10.95, PINKJ); wall([-131.5, -137], XM, 9, HM, PINK, [[4.4, 5.7, 9.25, 10.85]]);
    pink(G3, [-169.4, -132.1], 0, HM, [], PINK, 5); pink([-169.4, -132.1], [-170.5, -128.6], 0, HM, [], PINK, 5); pink([-170.5, -128.6], [-185.7, -129.5], 0, HM, [], PINK, 5); strip(G3, [-169.4, -132.1], 0, 48.6, 9, 9.05, PINKJ); wall([-185.7, -129.5], [-184.9, -143.4], 0, HM, PINK); joints([-185.7, -129.5], [-184.9, -143.4], 0, HM, PINKJ, 0, 4.5);
    // the west end of the south side: grey block, a deep opening, a tall dark panel in the return
    var g1 = [-184.7, -147], g2 = [-177.2, -146.9], g3 = [-174.6, -146.2]; wall([-184.9, -143.4], g1, 0, HG, BRK); wall(g1, g2, 0, HG, BRK, [[2.5, 5.4, 8.7, 11.35, PINK]], 1.2); [3.05, 4.2].forEach(function (c) { strip(g1, g2, c, c + .75, 9.5, 11.1, GL, -1.15); }); for (y = .6; y < HG - .3; y += .6) strip(g1, g2, 0, y > 8.6 && y < 11.4 ? 2.45 : 7.5, y, y + .04, BRKJ);
    wall(g2, g3, 0, HG, BRK); var s1 = [-174.9, -150.5], s2 = [-142, -147.2]; wall(g3, s1, 0, HM, PINK, [[.3, 3.4, .05, 11.3, L.paint('#4d5257', .02), 1.5, SEAM]], .25);
    // the long pink screen wall with its rows of tie holes, grey block showing over it
    wall(s1, s2, 0, HM, PINK); [11.75, 9.25, 6.75, 4.2].forEach(function (h) { for (i = 0; i < 9; i++) { var c = 1.95 + i * 3.58; strip(s1, s2, c - .09, c + .09, h - .09, h + .09, DARK); } }); [5.75, 12.7, 19.6, 26.5].forEach(function (c) { strip(s1, s2, c - .02, c + .02, 0, HM, PINKJ); });
    wall([-174.6, -148.9], [-142.1, -145.6], HM - .2, HG, BRK); wall([-142.1, -145.6], [-142.2, -139.9], HM - .2, HG, BRK); wall([-142.2, -139.9], [-174.6, -141.5], HM - .2, HG, BRK); R.cap(ring([[-174.6, -148.9], [-142.1, -145.6], [-142.2, -139.9], [-174.6, -141.5]]), [], HG, ROOF); wall([-174.6, -138], [-184.9, -138], HM - .2, HG, BRK); wall([-174.6, -146.2], [-174.6, -138], HM - .2, HG, BRK); wall([-184.9, -138], [-184.9, -143.4], HM - .2, HG, BRK); R.cap(ring([g1, g2, g3, [-174.6, -138], [-184.9, -138]]), [], HG, ROOF);
    wall(s2, [-142.4, -140], 0, HM, PINK); wall([-142.4, -140], [-137.1, -138.1], 0, HM, MAR, [[1.6, 3.9, 4.4, 11.25, DARK]], .4); pink([-142, -147.2], [-136.9, -143.2], 0, 4.45, null, MAR); for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) strip(s2, [-136.9, -143.2], 2 + i * .9, 2.2 + i * .9, 2.2 + j * .7, 2.4 + j * .7, DARK); R.cap(ring([s2, [-136.9, -143.2], [-137.1, -138.1], [-142.4, -140]]), [], 4.45, ROOF);
    wall([-137.1, -138.1], [-131.5, -136], 9, HM, PINK); roof([G2, G3, [-169.4, -132.1], [-170.5, -128.6], [-185.7, -129.5], [-184.9, -143.4], g1, g2, g3, s1, s2, [-142.4, -140], [-137.1, -138.1], [-131.5, -136], XM], HM, .6, PINK);
    bar([-168, -139], [-156, -138.4], 0, 6, 0, 4, HM - .6, HM + 1.2, PLANT, PLANT); bar([-150, -134], [-140, -131], 0, 4, 0, 3, HM - .6, HM + .8, HVAC);

    // the white vault, from the court to the plaza: u metres east from its west end along the south side
    var v0 = [-136.9, -143.1], v1 = [-108.9, -141.6], VL = 28.04, VW = 6.6, vl = line(v0, v1); function V(u, d) { return vl.at(u, -d); } function v3(u, d, h) { var p = P(V(u, d)); return [p[0], p[1], h]; }
    function arch(d) { var q = 2 * d / VW - 1; return VE + (VC - VE) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(q), 2.3))); }
    wall(V(0, VW), V(0, 0), 0, 7, WHITE, [[.4, 5.9, 4.5, 6.95, BAY, 1, BFR]]); wall(V(0, VW), V(0, 0), 7, VE, WHITE);
    wall(V(0, 0), V(6.2, 0), 0, VE, WHITE, [[1, 3.05, .05, 7, BAY, 1.02, BFR], [4.14, 6.18, .05, 7, BAY, 1.02, BFR]], .5); [1.4, 2.8, 4.2, 5.6].forEach(function (h) { strip(V(0, 0), V(6.2, 0), 1, 3.05, h, h + .09, BFR, -.42); strip(V(0, 0), V(6.2, 0), 4.14, 6.18, h, h + .09, BFR, -.42); }); wall(V(6.2, 0), V(15.6, 0), HWG - .4, VE, WHITE); wall(V(6.2, 0), V(15.6, 0), 0, HWG, WHITE);
    grid(V(6.2, 0), V(9.4, 0), 0, 3.2, 0, HWG, .8, [1.1, 2.2, 3.4, 4.6, 5.8, 7, 8.1], BFR, 1.3); grid(V(6.2, -1.3), V(6.2, 0), 0, 1.3, 0, HWG, 1.3, [1.1, 2.2, 3.4, 4.6, 5.8, 7, 8.1], BFR, 0); R.walls([P(V(6.2, 0)), P(V(6.2, -1.3))], 0, HWG, BAY, 0, 0, true); strip(V(6.2, 0), V(6.2, -1.3), 0, 1.3, HWG - .1, HWG, BFR); R.cap(ring([V(6.2, 0), V(6.2, -1.3), V(9.4, -1.3), V(9.4, 0)]), [], HWG, STEEL);
    // the porch: a solid white band on square columns, open below, and its soffit
    var FB2 = 7.3, V1 = 15.6; wall(V(V1, 0), V(VL, 0), FB2, VE, WHITE); wall(V(VL, 0), V(VL, VW), FB2, VE, WHITE); wall(V(VL, VW), V(V1, VW), FB2, VE, WHITE); wall(V(V1, VW), V(0, VW), 9, VE, WHITE); R.cap(ring([V(V1, 0), V(VL, 0), V(VL, VW), V(V1, VW)]), [], FB2, WJ, true);
    function col(u0, u1, d0, d1) { var r = ring([V(u0, d0), V(u1, d0), V(u1, d1), V(u0, d1)]); R.walls(r, 0, FB2, WHITE); [2.9, 5].forEach(function (h) { R.walls(K.offset(r, -.015), h, h + .05, WJ); }); }
    [[VL - 1.03, VL], [VL - 4.05, VL - 3.05], [VL - 6.95, VL - 5.95], [VL - 9.95, VL - 8.95]].forEach(function (u, n) { col(u[0], u[1], 0, 1.05); col(u[0], u[1], VW - 1.05, VW); }); col(VL - 1.03, VL, 2.4, 3.05); col(VL - 1.03, VL, 4.15, 4.8);
    wall(V(VL - 10.5, VW), V(V1 - .2, VW), 0, FB2, WHITE, [[.1, 1.7, 4.3, 7.1, BAY, .8, BFR], [.1, 1.7, .4, 3.1, BAY, .8, BFR]]);
    // the vault's metal roof with standing seams, its west end flush, its east end a glazed arch behind a leaning white apron
    R.asRoof(function () { R.surface(function (s, t) { var d = -.12 + (VW + .24) * (.5 - .5 * Math.cos(PI * t)), q = v3(-.05 + (VL + .1) * s, d, arch(Math.min(VW, Math.max(0, d)))); return q; }, 1, 14, VAULT, { from: v3(14, 3.3, 5) }); });
    for (i = 1; i < 28; i++) { var us = VL * i / 28, lp = null; for (k = 0; k <= 14; k++) { var dd = -.12 + (VW + .24) * (.5 - .5 * Math.cos(PI * k / 14)), nw = v3(us, dd, arch(Math.min(VW, Math.max(0, dd))) + .03); if (lp) R.surface((function (a, b) { return function (s, t) { return [a[0] + (b[0] - a[0]) * s + .1 * (t - .5), a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s + .03]; }; })(lp, nw), 1, 1, SEAM, { from: v3(us, 3.3, 4) }); lp = nw; } }
    function endArch(u, r, Lk, sd, ex) { var pts = []; for (var i = 0; i <= 14; i++) { var d = VW * (.5 - .5 * Math.cos(PI * i / 14)); pts.push([P(V(u, d)), Math.max(VE, arch(d) - r)]); } var c = [P(V(u, VW / 2)), VE], w = vl.at(1, 0), t = [(w[0] - v0[0]) * sd, (w[1] - v0[1]) * sd, 0]; for (i = 0; i < 14; i++) R.facePoly([c, pts[i], pts[i + 1]], Lk, { toward: t }); return pts; }
    endArch(0, 0, WHITE, -1); endArch(VL - .35, 0, L.paint('#4a4440', .02, '#ffdca8'), 1); var pr = null; for (i = 0; i <= 14; i++) { dd = VW * (.5 - .5 * Math.cos(PI * i / 14)); nw = v3(VL, dd, arch(dd) - .12); if (pr) R.member(pr, nw, .3, .26, STEEL); pr = nw; }
    [1.7, 3.3, 4.9].forEach(function (d) { R.member(v3(VL - .1, d, VE), v3(VL - .1, d, arch(d) - .1), .14, .14, STEEL); }); [[2.7, 1.75], [3.9, 4.85], [1.3, .75], [5.3, 5.85]].forEach(function (d) { R.member(v3(VL - .1, d[0], VE + .3), v3(VL - .1, d[1], arch(d[1]) - .15), .12, .12, STEEL); });
    R.facePoly([[P(V(VL + .02, .25)), VE], [P(V(VL + .02, 6.3)), VE], [P(V(VL + .35, 6.6)), VE + .62], [P(V(VL + .35, .05)), VE + .62]], WHITE, { toward: [1, 0, .1] }); R.facePoly([[P(V(VL + .02, .25)), VE + .02], [P(V(VL + .02, 6.3)), VE + .02], [P(V(VL + .35, 6.6)), VE + .62], [P(V(VL + .35, .05)), VE + .62]], WJ, { toward: [-1, 0, .1] });
    // the blue-framed glass front between porch and pink wall
    var NW = [-121.4, -135.8]; grid(NW, G1, 0, 7.7, 0, HWG, .64, [.8, 1.5, 2.3, 3.6, 4.25, 5.65, 7.05, 7.75, 8.5], BFR, 0, gl(.55, '#1a2230'), .05); R.cap(ring([NW, G1, XM, [-131.5, -136.4]]), [], HWG - .02, ROOF); strip(NW, G1, .6, 3, .05, 2.3, L.paint('#46728f', .03), .08); [[.72, 1.72], [1.86, 2.88]].forEach(function (q) { strip(NW, G1, q[0], q[1], .15, 2.1, GL, .1); });
    // the turret: a white drum, a ring of glass block, a flat cone of a roof on eight struts
    var tq = P([-130.8, -136.4]), TR = 3.15; R.cyl(tq[0], tq[1], TR, 9, 15.05, 28, WHITE, CAPL); R.cyl(tq[0], tq[1], TR - .06, 15.05, 16.45, 28, L.paint('#9b9675', .1, '#ffedbd'), CAPL); for (i = 0; i < 28; i++) { var an = i / 28 * 2 * PI; R.member([tq[0] + TR * Math.cos(an), tq[1] + TR * Math.sin(an), 15.05], [tq[0] + TR * Math.cos(an), tq[1] + TR * Math.sin(an), 16.45], .06, .06, STEEL); } [15.05, 15.4, 15.75, 16.1].forEach(function (h) { R.walls(K.circle(tq[0], tq[1], TR + .02, 28), h, h + .06, STEEL); });
    R.asRoof(function () { R.lathe(tq[0], tq[1], [[3.1, 16.42], [3.85, 16.42], [3.85, 16.6], [2, 16.95], [.05, 17.15]], 28, VAULT); });
    for (i = 0; i < 8; i++) { an = (i + .5) / 8 * 2 * PI; var cs1 = Math.cos(an), sn = Math.sin(an); R.member([tq[0] + 3.2 * cs1, tq[1] + 3.2 * sn, 14.3], [tq[0] + 4.25 * cs1, tq[1] + 4.25 * sn, 16.25], .11, .11, STEEL); R.member([tq[0] + 3.2 * cs1, tq[1] + 3.2 * sn, 16.25], [tq[0] + 4.3 * cs1, tq[1] + 4.3 * sn, 16.25], .11, .11, STEEL); }

    // the south-east wing: small square windows over a panel of grey block, a curved east wall
    var wA = [-124.3, -174.1], wB = [-131.3, -153.2], wh = [], wl = line(wB, wA).l; function wv(q) { return wl - q; }                       // photograph's metres run south from the wing's north end
    [[1.6, 2.85], [5.1, 6.35], [8.5, 9.75], [12, 13.25], [15.7, 16.95]].forEach(function (q) { wh.push([q[0], q[1], 5.2, 6.45, GL, .62, RAIL]); }); [[1.9, 4], [5.9, 7], [11, 13.4], [14.2, 16.4]].forEach(function (q) { wh.push([q[0], q[1], .75, 2, GL, 1.1, BFR]); });
    wall(wB, wA, 0, HWG, PINK, wh); wh.slice(0, 5).forEach(function (q) { strip(wB, wA, q[0], q[1], 5.8, 5.88, RAIL, -.22); }); strip(wB, wA, .9, 17.6, 2.15, 5.05, BRK, .05); for (y = 2.5; y < 5; y += .5) strip(wB, wA, .9, 17.6, y, y + .04, BRKJ, .07);
    wall(wA, [-120.6, -172.8], 0, HWG, PINK); wall([-120.6, -172.8], [-116.7, -184.5], 0, HWG, PINK); wall([-127.6, -151.9], wB, 0, HWG, PINK); wall([-129.7, -145.9], [-127.6, -151.9], 0, HWG, PINK); wall([-130.7, -142.8], [-130.7, -146.1], 0, HWG, PINK); wall([-130.7, -146.1], [-129.7, -145.9], 0, HWG, PINK);
    var ew = [[-116.7, -184.5], [-114.5, -182.2], [-111.4, -179.4], [-109.5, -175], [-109.3, -170], [-110, -162.3], [-112.2, -155], [-114.5, -147.6]]; for (i = 0; i < 7; i++) pink(ew[i], ew[i + 1], 0, HWG, i === 6 ? [[5.6, 6.6, 5.95, 7.3], [7.2, 7.74, 5.95, 7.3], [4.8, 6.7, 1.5, 2.65, GL, .92, RAIL]] : [], PINK, 5.35);
    pink([-114.5, -147.6], [-117.3, -148.5], 0, HWG, [], PINK, 5.35); pink([-117.3, -148.5], [-118.5, -144], 0, HWG, [[1, 1.9, .3, 7, DARK], [2.6, 3.5, .3, 7, DARK]], PINK); pink([-118.5, -144], [-121.1, -144.7], 0, HWG, [], PINK); wall([-121.1, -144.7], [-121.1, -142.3], 0, HWG, PINK);
    roof(ew.concat([[-117.3, -148.5], [-118.5, -144], [-121.1, -144.7], [-121.1, -142.4], [-130.7, -142.9], [-130.7, -146.1], [-129.7, -145.9], [-127.6, -151.9], wB, wA, [-120.6, -172.8]]), HWG, .5, PINK); bar([-124, -160], [-121, -168], 0, 5, 0, 3, HWG - .5, HWG + .9, PLANT, PLANT);
    // soft light in the porch, under the bridge and in the portico
    [[V(20, 3.3), 6, 3, .3], [[-189, -76.5], 4, 3, .22], [ca(227, 30), 9, 4, .18]].forEach(function (q, n) { var p = P(q[0]); R.glow(p[0], p[1], n === 1 ? UP + .15 : n ? DK + .1 : .3, q[1], q[2], n === 2 ? -.8 : 0, '#ffd29a', q[3]); });

    var res = R.finish();
    res.masks = [ring([[-190.3, -72], [-193.9, -73.5], [-196.8, -69], [-196.8, -58.7], [-210.5, -59.8], [-211.8, -27.6], [-209.6, -14.6], [-201.2, -14.2], [-201.2, 2.6], [-218.6, 2.4], [-219, 9.4], [-229.2, 9], [-230.4, 33.6], [-188.5, 36], [-187.8, 25], [-184.2, 25], [-184, 19.4], [-187, 19.4], [-186, -25], [-181, -25], [-176, -21.5], [-164, -21.5], [-157, -28], [-148, -38], [-134, -22.8], [-121.6, -23.8], [-117.8, -93], [-146, -98.4], [-166.6, -99], [-187, -97], [-189, -84]]),
      ring([[-147, 41], [-139.4, 41], [-139.4, 36.3], [-131, 32], [-125.5, 24.2], [-120.2, 24.2], [-121.2, 16], [-125, 7], [-131, .8], [-136.6, -1], [-136.4, -12], [-151, -12], [-158, -13], [-165, -10], [-172, -2], [-175, 5], [-172.6, 13], [-173, 21.4], [-162.8, 22], [-160, 29.6], [-154, 36.8]]),
      ring([[-123, -115.8], [-118.6, -127], [-120.8, -134.2], [-108.2, -134.2], [-108, -142.4], [-117.6, -142.8], [-113.6, -147], [-109, -162], [-108.4, -178], [-116.6, -185.4], [-125.4, -175], [-132.4, -153], [-130.8, -147], [-137.6, -144], [-142, -148.4], [-175.4, -151.6], [-177.4, -147.8], [-185.6, -147.8], [-186.6, -128.8], [-170, -127.8], [-168.6, -131]]),
      [mp(0, 9), mp(0, -9), mp(12, -14), mp(30, -10), mp(40, -6), mp(40, 6), mp(12, 9)]];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-harter-complex tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
