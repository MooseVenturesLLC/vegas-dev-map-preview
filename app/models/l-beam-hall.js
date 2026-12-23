/* Landmark: Frank and Estella Beam Hall, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv3-a.md (2026-12-22).
   - Outline: OpenStreetMap way 27989848; the taller part on it: building part, way 308289398. Drawn in a frame turned 3 degrees
     (u east, v north, metres, round lng -115.13989, lat 36.10624).
   - Floors: 5, opened 1983 (UNLV, unlv.edu/maps/beh, read 2026-12-22). No height is published.
   - Heights: ESTIMATED BY US from UNLV's photographs: upper roof about 21.7 m, the two-storey fascia 11.6 m, stair tops 23.8 m, give or take 2.5 m.
   - Look, north-east and east: UNLV's photographs (maps page 2026-03, 360 tour, IT classrooms page, business school page): two curved concrete drums over an
     open porch on painted pillars, the banner, the ribbed block walls, the ribbon windows and rounded stair ends.
   - Look, south: UNLV's air picture of Greenspun Hall (2026-01), Beam Hall behind it: a blank pale band over a recessed ground floor, three
     ribbon windows above, the plain rounded east end, the louvred plant room.
   In no picture: the west side, and the block at the north-west (drawn low and plain; its height is a guess). */
(function () {
'use strict';
VDMModels.define('L-beam-hall', {
  name: 'Frank and Estella Beam Hall, UNLV',
  category: 'Non-Tourism',
  lng: -115.13989, lat: 36.10624,
  clear: 8, rot: 0,
  note: 'Outline: OpenStreetMap ways 27989848 and 308289398. Five floors: UNLV. Heights estimated by us from UNLV photographs (upper roof about ' +
    '21.7 m, give or take 2.5 m). Look: UNLV photographs of the north-east, east and south sides. West side plain: no picture shows it.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#cfc6b8', glass: '#1f2a3a', coat: .55, light: '#ffe2b4' } });
    var PI = Math.PI, a = .0519, ca = Math.cos(a), sa = Math.sin(a);
    function P(p) { return [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]; }
    function ring(r) { return r.map(P); }
    var WHITE = R.L.paint('#d9d3c8', .02), FASC = R.L.paint('#c9beae', .02), JNT = R.L.paint('#8f8678', .01), RIB = R.L.paint('#8b7965', .02), RIBD = R.L.paint('#66584a', .01), OLIVE = R.L.paint('#a19876', .03),
      ROOF = R.L.concrete(.005, '#b9b4aa'), CAPL = R.L.paint('#b7b6b2', .03), DARK = R.L.paint('#2a2622', .01), CONC = R.L.concrete(.01, '#a59c8e'), STEP = R.L.concrete(.01, '#9b8f82'), STEEL = R.L.paint('#2b2b2f', .02),
      FR = R.L.paint('#22262e', .02), SOF = R.L.paint('#b9ad98', .1, '#ffe2b4'), SPOT = R.L.light('#ffe6bc', 1.3), LOUV = R.L.paint('#8d8f92', .02);
    function gl(lit) { return R.facade('glass', { H: 24, lit: lit, albedo: '#141c2a', coat: .2, light: '#ffe0ae' }); }
    var RIBBON = R.L.paint('#1a212d', .02), PANE = [gl(0), gl(.5)], LOB = R.facade('glass', { H: 24, lit: .85, albedo: '#3a4650', coat: .4, light: '#ffe2b4' });
    var SO = 6.4, HF = 11.6, TOP = 21.7, ST = 23.8, HEAD = [13.45, 16.75, 20.05], WH = 1.25;

    /* a wall from A to B (its outside on the right hand) with windows set back in it. holes: [from, to, y0, y1, look, mullion spacing] */
    function wall(A, B, y0, y1, L, holes, dep) {
      var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, nx = uy, ny = -ux, D = dep || .4; holes = holes || [];
      function at(s, o) { return P([A[0] + ux * s + nx * (o || 0), A[1] + uy * s + ny * (o || 0)]); }
      var xs = [0, l], ys = [y0, y1]; holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); });
      function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); } xs = srt(xs); ys = srt(ys);
      for (var j = 0; j < ys.length - 1; j++) { var run = null; for (var i = 0; i < xs.length; i++) { var solid = false;
        if (i < xs.length - 1) { var mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2; solid = !holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; }); }
        if (solid && run === null) run = xs[i]; if (!solid && run !== null) { R.walls([at(run), at(xs[i])], ys[j], ys[j + 1], L, 0, run, true); run = null; } } }
      holes.forEach(function (h) { var p = at(h[0]), q = at(h[1]), p2 = at(h[0], -D), q2 = at(h[1], -D);
        R.walls([p2, q2], h[2], h[3], h[4], h[2] - .9, h[0], true); R.cap([p, q, q2, p2], [], h[2], L); R.cap([p, q, q2, p2], [], h[3], L, true); R.walls([p, p2], h[2], h[3], L, 0, 0, true); R.walls([q2, q], h[2], h[3], L, 0, 0, true);
        if (h[5]) { var n = Math.max(1, Math.round((h[1] - h[0]) / h[5])); for (var k = 1; k < n; k++) { var s = h[0] + (h[1] - h[0]) * k / n; R.walls([at(s - .05, -D + .06), at(s + .05, -D + .06)], h[2], h[3], FR, 0, 0, true); } }
        if (h[4] === RIBBON) { n = n || 1; for (k = 0; k < n; k++) if (R.rand() < .2) { var w0 = (h[1] - h[0]) / n; R.walls([at(h[0] + k * w0 + .06, -D + .03), at(h[0] + (k + 1) * w0 - .06, -D + .03)], h[2] + .05, h[3] - .05, PANE[R.rand() < .3 ? 1 : 0], h[2] - .9, h[0] + k * w0, true); } } });
    }
    /* a thin line on a wall: proud by 2 cm */
    function vline(A, B, s, w, y0, y1, L) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; function at(t) { return P([A[0] + ux * t + uy * .025, A[1] + uy * t - ux * .025]); } R.walls([at(s - w / 2), at(s + w / 2)], y0, y1, L, 0, 0, true); }
    function hline(A, B, y, h, L) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]); vline(A, B, l / 2, l, y - h / 2, y + h / 2, L); }
    function joints(pts, step, y0, y1) { for (var i = 0; i < pts.length - 1; i++) { var l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); for (var s = step; s < l - step * .4; s += step) vline(pts[i], pts[i + 1], s, .09, y0, y1, JNT); } }
    /* a flat roof behind a low parapet with a light metal cap */
    function roof(r, top, drop, holes) { var g = ring(r), inn = K.offset(g, .35); R.band(g, inn, top, top, CAPL); R.walls(inn.slice().reverse(), top - drop, top, WHITE); R.cap(inn, holes || [], top - drop, ROOF); }
    function arc(cx, cy, rr, a0, a1, n) { var o = []; for (var i = 0; i <= n; i++) { var t = a0 + (a1 - a0) * i / n; o.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]); } return o; }
    function box(u0, u1, v0, v1, y0, y1, L, T) { var c = P([(u0 + u1) / 2, (v0 + v1) / 2]); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, y1 - y0, a, L, T || L); }

    /* ================= the two-storey base: the blank band over a recessed ground floor ================= */
    var BC = [20.9, 4.95], BR = 19.95, B0 = .605, B1 = 1.62;                              // the banner drum's circle
    var DC = [10.5, 3.5], DR = 22.77, D0 = 1.39, D1 = 2.69;                               // the name drum's circle
    var ban = arc(BC[0], BC[1], BR, B0, B1, 10), dru = arc(DC[0], DC[1], DR, D0, D1, 14);
    var south = [[-38.4, -41.8], [35.4, -41.7], [38.1, -40.5], [39.1, -38.9]], east = [[39.1, -38.9], [41.6, 5], [41.1, 6.9], [39.7, 7.7], [37.6, 7.7]], de = dru[dru.length - 1];
    var west = [[-43.1, 13.6], [-41.9, -39.9], [-40.5, -41.3], [-38.4, -41.8]];
    var nch = [[20.2, 19.7], [14.8, 20.2]];
    var base = south.concat(east.slice(1), ban, nch, dru, [[de[0], 13.6]], west.slice(0, 3));
    R.walls(ring(base), SO, HF, FASC); R.cap(ring(base), [], SO, SOF, true); roof(base, HF, .7);
    joints(south.slice(0, 2), 6.1, SO, HF); joints(east.slice(0, 2), 4.7, SO, HF); joints(west.slice(0, 2), 6.1, SO, HF);
    [2, 5, 8].forEach(function (i) { vline(ban[i], ban[i + 1], 0, .08, SO, HF, JNT); }); [2, 4, 6, 8, 10, 12].forEach(function (i) { vline(dru[i], dru[i + 1], 0, .08, SO, HF, JNT); });
    // the ground floor, set back under it: ribbed block walls; dark glass on the east side
    var W0 = [36.6, -38.2], W1 = [38.7, 5.2];
    wall(W0, W1, 0, SO, RIB, [[1.5, 13, 3.1, 5.6, RIBBON, 1.9], [22, 42.2, 3.1, 5.6, RIBBON, 1.9]], .3);
    var gr = [W1, [37.6, 7.7], [37.2, 13], [28, 13], [28, 14.6], [9, 14.6], [9, 13], [de[0] + .5, 13], [-40.5, 13], [-39.3, -39.4], [35.4, -39.3], W0];
    R.walls(ring(gr), 0, SO, RIB, 0, 0, true);
    for (var i = 0; i < gr.length - 1; i++) { var gl0 = Math.hypot(gr[i + 1][0] - gr[i][0], gr[i + 1][1] - gr[i][1]); for (var s = .6; s < gl0; s += 1.2) vline(gr[i], gr[i + 1], s, .16, .1, SO - .1, RIBD); }
    [-37, -10, -1.4].forEach(function (v) { var c = P([39.3 + v * .056, v]); R.cyl(c[0], c[1], .55, .9, SO, 14, FASC); });
    // the ribbed wall between the east band and the banner drum
    R.walls(ring([[39.6, 7.6], [38, 16.6], [36.6, 16.6], [36.6, 7.6]]), 0, HF + .15, RIB); R.cap(ring([[39.6, 7.6], [38, 16.6], [36.6, 16.6], [36.6, 7.6]]), [], HF + .15, CAPL);
    for (s = .4; s < 9; s += .8) vline([39.6, 7.6], [38, 16.6], s, .14, .1, HF, RIBD);
    // the stair's foot on the east side, down to the ground, with its door
    var foot = [[36, -34.5], [40.6, -34.5], [41.4, -33.7], [41.8, -26], [41, -25], [36, -25]]; R.walls(ring(foot), 0, SO, FASC); vline([41, -25], [36, -25], 1.8, 1.3, .1, 2.6, DARK);
    // the ribbed planter walls along the east side
    function plant(r, h, L) { var g = ring(r), inn = K.offset(g, .3); R.walls(g, 0, h, L); R.band(g, inn, h, h, CONC); R.cap(inn, [], h - .15, R.L.leaf('#4c5a34', .1)); for (var i = 0; i < r.length; i++) { var q = r[(i + 1) % r.length], l = Math.hypot(q[0] - r[i][0], q[1] - r[i][1]); for (var s = .4; s < l; s += .8) vline(r[i], q, s, .16, .05, h - .1, RIBD); } }
    plant([[39.6, -23.6], [42.6, -23.6], [44, 4.8], [41.5, 4.8]], 1.25, CONC);

    /* ================= the porch under the drums: beam, pillars, steps, doors ================= */
    function ringBeam(C, r, t0, t1, n) { var o = arc(C[0], C[1], r, t0, t1, n), q = arc(C[0], C[1], r - .7, t0, t1, n), g = o.concat(q.slice().reverse()); R.walls(ring(g), 5, SO, OLIVE); R.cap(ring(g), [], 5, OLIVE, true); }
    ringBeam(BC, BR - 1.1, B0 + .06, 1.55, 10); ringBeam(DC, DR - 1.5, D0 - .03, 2.6, 14);
    var MUR = ['#8e3326', '#27346a', '#9c6b3e', '#26315f', '#a4603a', '#4a6c84'];         // the pillars carry painted murals (UNLV, campus murals): colour only
    [[BC, BR - 1.45, .74], [BC, BR - 1.45, 1.08], [BC, BR - 1.45, 1.42], [DC, DR - 1.85, 1.62], [DC, DR - 1.85, 1.98], [DC, DR - 1.85, 2.32]].forEach(function (q, n) {
      var c = P([q[0][0] + q[1] * Math.cos(q[2]), q[0][1] + q[1] * Math.sin(q[2])]), rt = q[2] + a; R.box(c[0], c[1], 0, 1.1, 1.9, 5.05, rt, OLIVE);
      var m = [c[0] - Math.sin(rt) * .97, c[1] + Math.cos(rt) * .97]; R.box(m[0], m[1], .5, 1, .05, 4, rt, R.L.paint(MUR[n], .03)); m = [c[0] + Math.sin(rt) * .97, c[1] - Math.cos(rt) * .97]; R.box(m[0], m[1], .5, 1, .05, 4, rt, R.L.paint(MUR[n], .03)); });
    for (i = 0; i < 7; i++) { var rr = 14.6 + (7 - i) * .42, st = arc(20, 5.2, rr - 1.2, 1.05, 2.02, 8); R.walls(ring(st.concat([[12, 14.6], [27, 14.6]])), 0, .17 * (i + 1), STEP); R.cap(ring(st.concat([[12, 14.6], [27, 14.6]])), [], .17 * (i + 1), STEP); }
    vline([27.5, 14.6], [9.5, 14.6], 8, 9, 1.2, 4.5, LOB); for (i = 0; i <= 6; i++) vline([27.5, 14.68], [9.5, 14.68], 3.5 + i * 1.5, .12, 1.2, 4.5, FR); hline([24, 14.68], [15, 14.68], 3.6, .12, FR); hline([24, 14.68], [15, 14.68], 4.5, .16, FR);
    [[15.4, 5.6], [18.4, 5.6], [11, 6.6], [6, 7]].forEach(function (q, n) { for (var t = 0; t < 3; t++) { var e0 = P([q[0], 15.5]), e1 = P([q[0] - (n > 1 ? 1.4 : .2), 15.5 + q[1]]); R.member([e0[0], e0[1], 2.1 - t * .32], [e1[0], e1[1], 1 - t * .3], .07, .07, STEEL); } });
    for (i = 0; i < 5; i++) for (var j = 0; j < 2; j++) { var sp = P([11 + i * 4.2, 17 + j * 2.6]); R.box(sp[0], sp[1], SO - .12, .4, .4, .06, a, SPOT); }
    plant([[27.4, 17.6], [35.6, 15.4], [34.2, 21.6], [28.2, 24.6]], 1.1, CONC); var pm = P([33, 18.5]); R.palm(pm[0], pm[1], { h: 5.2, y0: 1 });
    [[30.5, 21.5], [29.6, 19.6]].forEach(function (q) { var c = P(q); R.lathe(c[0], c[1], [[.5, 1], [.9, 1.7], [.1, 2.5]], 6, R.L.leaf('#54682f', .3)); });
    var g0 = P([18, 19.5]); R.glow(g0[0], g0[1], .4, 9, 5, a, '#ffd9a0', .3);

    /* ================= the banner and the names ================= */
    var RED = R.L.paint('#c23645', .05), NAVY = R.L.paint('#25273b', .03), EDGE = R.L.paint('#d8cfc0', .04);
    function bt(f) { return B1 - .13 - (B1 - .13 - B0 - .17) * f; }                         // f 0..1 along the banner, left to right as seen from outside is east to west
    function bpanel(f0, f1, y0, y1, L, out) { var g = arc(BC[0], BC[1], BR + out, bt(1 - f0), bt(1 - f1), 8); R.walls(ring(g), y0, y1, L, 0, 0, true); }
    bpanel(-.015, 1.015, 6.95, 11.25, EDGE, .05); bpanel(0, 1, 7.05, 11.15, RED, .09); bpanel(.11, .6, 9.35, 11.15, NAVY, .13); bpanel(0, .46, 7.35, 9.15, NAVY, .13); bpanel(.48, 1, 7.45, 9.25, NAVY, .13);
    // The banner's words (REBELS / UNLV / MAKE IT / HAPPEN) are left off: they break up at the map's distance. Its red and navy panels stay.
    // The two names on the olive beam (LEE BUSINESS SCHOOL, FRANK & ESTELLA BEAM HALL) are left off: they do not read at the map's distance.

    /* ================= the south bar: three ribbon windows a side, a rounded stair at its east end ================= */
    function rib(s0, s1) { return HEAD.map(function (h) { return [s0, s1, h - WH, h, RIBBON, 1.55]; }); }
    function bands(A, B) { HEAD.forEach(function (h) { hline(A, B, h - WH - .5, .07, JNT); }); hline(A, B, TOP - .75, .07, JNT); }
    var YB = HF - .8, SW = [-39.2, -35.4], SE = [30.6, -35.4], NE = [30.6, -22.6], NW = [-39.2, -22.6];
    wall(SW, SE, YB, TOP, WHITE, rib(1.2, 67.6)); bands(SW, SE); wall(NE, NW, YB, TOP, WHITE, rib(2.2, 68.6)); bands(NE, NW);
    wall(NW, SW, YB, TOP, WHITE); joints([NW, SW], 6.4, YB, TOP);
    var se = [[30.6, -35.4]].concat(arc(34.6, -32.4, 3, -PI / 2, 0, 5), arc(34.6, -25.6, 3, 0, PI / 2, 5), [[30.6, -22.6]]); R.walls(ring(se), YB, TOP, WHITE, 0, 0, true);
    vline(SW, SE, 69.5, .5, YB, TOP, DARK); vline(NE, NW, .3, .5, YB, ST - .3, DARK);
    roof([SW, SE].concat(se.slice(1, -1), [NE, NW]), TOP, .6);
    var up = [[30.6, -29.4], [37.6, -29.4]].concat(arc(34.6, -25.6, 3, 0, PI / 2, 5), [[30.6, -22.6]]); R.walls(ring(up), TOP - .7, ST, WHITE); roof(up, ST, .4); box(28.8, 30.4, -27, -22.6, TOP - .7, ST - .5, WHITE, CAPL); hline([37.6, -29.4], [37.6, -25.6], TOP, .07, JNT);

    /* ================= the link and the north bar ================= */
    var L0 = [8.6, -22.6], L1 = [8.6, 1.1]; wall(L0, L1, YB, TOP, WHITE, rib(.6, 19)); bands(L0, L1);
    var wl = [[-2.2, 1.1], [-2.2, -3.6], [-6.6, -3.6], [-6.6, -12.4], [-1.8, -12.4], [-1.8, -22.6]]; R.walls(ring(wl), YB, TOP, WHITE, 0, 0, true);
    var nE = arc(13.8, 4.1, 3, -PI / 2, 0, 5).concat(arc(13.8, 10.4, 3, 0, PI / 2, 5));
    wall([10.4, 13.4], [-28.5, 13.4], YB, TOP, WHITE, rib(2, 37.4)); bands([10.4, 13.4], [-28.5, 13.4]); wall([-28.5, 13.4], [-28.5, 1.1], YB, TOP, WHITE); wall([-28.5, 1.1], [-2.2, 1.1], YB, TOP, WHITE); joints([[-28.5, 1.1], [-2.2, 1.1]], 6.4, YB, TOP); joints([[-28.5, 13.4], [-28.5, 1.1]], 6.1, YB, TOP);
    R.walls(ring([[8.6, 1.1]].concat(nE, [[10.4, 13.4]])), YB, TOP, WHITE, 0, 0, true); vline([10.4, 13.4], [-28.5, 13.4], .3, .5, YB, ST - .3, DARK);
    roof([[-28.5, 1.1], [-2.2, 1.1], [-2.2, -3.6], [-6.6, -3.6], [-6.6, -12.4], [-1.8, -12.4], [-1.8, -22], [8.6, -22], [8.6, 1.1]].concat(nE, [[-28.5, 13.4]]), TOP, .6);
    var nu = [[10.4, 1.1]].concat(nE, [[10.4, 13.4]]); R.walls(ring(nu), TOP - .7, ST, WHITE); roof(nu, ST, .4);
    // the louvred plant room on the link
    box(-6, 5.6, -19, -5, TOP - .6, 25.2, WHITE, ROOF); [[[-6, -19], [5.6, -19]]].forEach(function (q) { var l = 11.6; vline(q[0], q[1], l * .62, 4.6, 22.8, 24.7, LOUV); for (var y = 22.95; y < 24.7; y += .28) { vline(q[0], q[1], l * .62, 4.4, y, y + .09, DARK); } });

    /* ================= the block at the north-west: low and plain (in no picture) ================= */
    var low = [[-43.1, 13.6], [-9, 13.6], [-7.6, 17.4], [-5.2, 20.6], [-1.4, 24], [-1.4, 25.7], [-28.5, 25.7], [-28.5, 32.4], [-48.5, 32.3], [-47.7, 14.4]];
    R.walls(ring(low), 0, 5.6, FASC); roof(low, 5.6, .5); joints([[-1.4, 25.7], [-28.5, 25.7], [-28.5, 32.4], [-48.5, 32.3], [-47.7, 14.4]], 6, 0, 5.6);

    var res = R.finish();
    res.masks = [K.offset(ring([[-38.4, -41.8], [35.4, -41.7], [39.1, -38.9], [44, 5], [38, 17], [32, 22.4], [25, 26], [10, 27], [-28.5, 26], [-28.5, 32.6], [-48.5, 32.5], [-47.7, 14.4], [-43.1, 13.6], [-41.9, -39.9]]), -1.2)];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-beam-hall tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
