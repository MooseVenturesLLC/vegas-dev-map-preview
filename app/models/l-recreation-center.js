/* Landmark: Student Recreation and Wellness Center, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv4-d.md (first build) and models/notes-unlv5-b.md (the roof, 2026-12-22, which overturns part of it).
   - Outline: OpenStreetMap way 129477678 (u east, v north, metres, round lng -115.1420387, lat 36.10320235).
   - Floors: 4, opened 2007 (UNLV, unlv.edu/maps/rwc, read 2026-12-22). Floor plans: UNLV's own rental brochure, version 4-13. No height is published.
   - Heights: ESTIMATED BY US on the photographs. Roof, tall walls, east wall: two UNLV photographs from the air fitted together, a third as the check:
     the wave 17 m at both edges and 22 m at its crest, tall tan walls 20.1 m, lobby roof 14.6 m, plant block 18.9 m, give or take 1 m.
     Leaning boxes, brick, glass tower: the first build's ground photographs, give or take 1.5 to 2 m.
   - Look: UNLV photographs (south lawn, east front, north-east, and from the air from the south-east, north-east and east), McCarthy (north).
   In no picture: the whole west side. It is plain: its shape is from the floor plans. */
(function () {
'use strict';
VDMModels.define('L-recreation-center', {
  name: 'Student Recreation and Wellness Center, UNLV',
  category: 'Non-Tourism',
  lng: -115.1420387, lat: 36.10320235,
  clear: 4, rot: 0,
  note: 'Outline: OpenStreetMap way 129477678. Four floors, opened 2007: UNLV. Heights estimated by us from photographs (the gym roof\'s crest about 22 m, tall tan walls 20 m, ' +
    'lower roofs 12 to 15 m, give or take 1 to 2 m). Look: UNLV and McCarthy photographs of the south, east, north and roof. The west side is plain: no picture shows it.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#cfc6b8', glass: '#1f2a3a', coat: .5, light: '#ffe2b4' } });
    var BRICK = R.L.brick('#94705f'), BJ = R.L.paint('#76584b', .01), CMU = R.L.paint('#bdb5a8', .02), CMUJ = R.L.paint('#6d675f', .01), WCMU = R.L.paint('#c9c2b4', .02),
      TAN = R.L.paint('#ac9475', .03), TAN2 = R.L.paint('#a28b6b', .03), TANR = R.L.paint('#7d4d3a', .02), TJ = R.L.paint('#5d4e3c', .01),
      MET = R.L.paint('#74767a', .02), METJ = R.L.paint('#4d4f54', .01), MET2 = R.L.paint('#8b8d90', .02), SOF = R.L.paint('#4c4a49', .03, '#ffc890'), RIB = R.L.paint('#33333a', .01),
      SILV = R.L.paint('#b9bcbe', .03), FR = R.L.paint('#c4c7c8', .03), DARK = R.L.paint('#22252a', .01), GL = R.L.paint('#1a212d', .02), PIER = R.L.paint('#a89c89', .02),
      ROOF = R.L.concrete(.005, '#c3c1ba'), WHT = R.L.paint('#c6c5c0', .02), CREAM = R.L.paint('#bfa98a', .02), DUCT = R.L.paint('#a5a49b', .02), CLER = R.L.paint('#7f8c93', .05, '#cfd8dc'), CAPL = R.L.paint('#8f9092', .03), KAL = R.L.paint('#b9c4b8', .06, '#fff2dc'), DOOR = R.L.paint('#d2d2ce', .03);
    function gl(lit, alb, H) { return R.facade('glass', { H: H || 40, fb: 2, lit: lit, albedo: alb || '#1c2738', coat: .45, light: '#ffe0ae' }); }
    var PANE = gl(.12, '#48627a'), CLEAR = gl(.25, '#18202c'), TOPG = R.L.paint('#5d6870', .02), LOB = gl(.5, '#2a3848');

    /* a wall from A to B (outside on the right hand) with windows set back in it. holes: [from, to, y0, y1, look, mullion spacing] */
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; } }; }
    function wall(A, B, y0, y1, L, holes, dep) {
      var n = line(A, B), l = n.l, at = n.at, D = dep || .3; holes = holes || [];
      var xs = [0, l], ys = [y0, y1]; holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); });
      for (var q = 8; q < l; q += 8) xs.push(q);                                             // the placer lays low points on the land: give it points
      function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); } xs = srt(xs); ys = srt(ys);
      for (var j = 0; j < ys.length - 1; j++) for (var i = 0; i < xs.length - 1; i++) { var mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2;
        if (!holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; })) R.walls([at(xs[i]), at(xs[i + 1])], ys[j], ys[j + 1], L, 0, xs[i], true); }
      holes.forEach(function (h) { var p = at(h[0]), q = at(h[1]), p2 = at(h[0], -D), q2 = at(h[1], -D), g = h[4] || GL, k, s;
        R.walls([p2, q2], h[2], h[3], g, h[2] - 3.5, h[0], true); R.cap([p, q, q2, p2], [], h[2], L); R.cap([p, q, q2, p2], [], h[3], L, true); R.walls([p, p2], h[2], h[3], L, 0, 0, true); R.walls([q2, q], h[2], h[3], L, 0, 0, true);
        var m = h[5] ? Math.max(1, Math.round((h[1] - h[0]) / h[5])) : 1; for (k = 1; k < m; k++) { s = h[0] + (h[1] - h[0]) * k / m; R.walls([at(s - .05, -D + .06), at(s + .05, -D + .06)], h[2], h[3], FR, 0, 0, true); }
        (h[6] || []).forEach(function (y) { R.walls([at(h[0], -D + .05), at(h[1], -D + .05)], y - .04, y + .04, FR, 0, 0, true); }); });
    }
    function strip(A, B, s0, s1, y0, y1, L, o) { var n = line(A, B), k = Math.max(1, Math.ceil((s1 - s0) / 9)), g = []; for (var i = 0; i <= k; i++) g.push(n.at(s0 + (s1 - s0) * i / k, o || .03)); R.walls(g, y0, y1, L, 0, s0, true); }
    function bar(A, B, s0, s1, o0, o1, y0, y1, L, T) { var n = line(A, B), g = [n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)]; R.walls(g, y0, y1, L); R.cap(g, [], y1, T || L); R.cap(g, [], y0, L, true); }
    function rows(A, B, ys, L, o) { var l = line(A, B).l; ys.forEach(function (y) { strip(A, B, 0, l, y - .035, y + .035, L, o); }); }
    function cols(A, B, y0, y1, ss, L, o) { ss.forEach(function (s) { strip(A, B, s - .035, s + .035, y0, y1, L, o); }); }
    function roof(r, top, drop, capL, inL) { var inn = K.offset(r, .3); R.band(r, inn, top, top, capL || CAPL); R.walls(inn.slice().reverse(), top - drop, top, inL || CMU); R.cap(inn, [], top - drop, ROOF); }
    function box(u0, u1, v0, v1, y0, y1, L, T) { R.box((u0 + u1) / 2, (v0 + v1) / 2, y0, u1 - u0, v1 - v0, y1 - y0, 0, L, T || L); }
    function seq(a, b, d) { var o = []; for (var x = a; x < b - .01; x += d) o.push(x); return o; }
    function fromTo(path, i, o) { return i.map(function (k) { var a = path[Math.max(0, k - 1)], b = path[k], c = path[Math.min(path.length - 1, k + 1)];
      function nn(p, q) { var l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }
      var n1 = k ? nn(a, b) : nn(b, c), n2 = k < path.length - 1 ? nn(b, c) : n1, m = [n1[0] + n2[0], n1[1] + n2[1]], ml = Math.hypot(m[0], m[1]), f = 2 / (ml * ml); return [b[0] + m[0] * o * f, b[1] + m[1] * o * f]; }); }

    /* the glass wall both the pool hall and the glass tower have: silver frames, five or six shelves of louvre blades, a clear strip under each shelf.
       path = the frame's upright positions, outside on the right hand; fins = shelf heights; skip = every how many uprights the blades bend */
    function curtain(path, base, sill, fins, top, fin0, skip, gLow) {
      var i0, all = path.map(function (p, i) { return i; }), P0 = path, ends = all.filter(function (i) { return i % skip === 0 || i === path.length - 1 || corner(i); });
      function corner(i) { if (!i || i === path.length - 1) return false; var a = path[i - 1], b = path[i], c = path[i + 1]; return Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]))) > .2; }
      R.walls(P0, 0, base, CMU, 0, 0, true); R.walls(P0, base, fins[0] - .6, gLow || CLEAR, base - 3.5, 0, true);
      fins.forEach(function (y, i) { var y2 = i < fins.length - 1 ? fins[i + 1] - .62 : top; R.walls(P0, y - .6, y, CLEAR, y - 4.1, 0, true); R.walls(P0, y, y2, i < fins.length - 1 ? PANE : TOPG, y - 3.5, 0, true); });
      var o1 = fromTo(path, ends, .05);                                                     // the rails
      [sill].concat(fins.map(function (y) { return y - .62; }), [base + .04, top - .05]).forEach(function (y) { R.walls(o1, y - .045, y + .045, FR, 0, 0, true); });
      path.forEach(function (p, i) { var a = path[Math.max(0, i - 1)], c = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), tx = (c[0] - a[0]) / l * .045, ty = (c[1] - a[1]) / l * .045, q = fromTo(path, [i], .06)[0];
        R.walls([[q[0] - tx, q[1] - ty], [q[0] + tx, q[1] + ty]], base, top, FR, 0, 0, true); });
      fins.forEach(function (y) { for (var b = 0; b < 5; b++) { var a0 = fromTo(path, ends, fin0 * (b + .3) / 5), a1 = fromTo(path, ends, fin0 * (b + .95) / 5); for (var i = 0; i < a0.length - 1; i++) R.facePoly([[a1[i], y + .02], [a1[i + 1], y + .02], [a0[i + 1], y + .07], [a0[i], y + .07]], SILV);
          if (b === 4) { R.walls(a1, y - .1, y + .06, SILV, 0, 0, true); for (i = 0; i < a0.length - 1; i++) R.facePoly([[fromTo(path, [ends[i]], .1)[0], y - .06], [fromTo(path, [ends[i + 1]], .1)[0], y - .06], [a1[i + 1], y - .1], [a1[i], y - .1]], MET, { down: true }); } } });
      var ci = fromTo(path, all, -.3); for (i0 = 0; i0 < path.length - 1; i0++) R.facePoly([[path[i0], top], [path[i0 + 1], top], [ci[i0 + 1], top], [ci[i0], top]], CAPL);
    }

    /* ================= the pool hall: the curved glass on the south lawn ================= */
    var C = [-1.01, -12.52], RR = 49.55, a1 = Math.atan2(-51.3 - C[1], 29.8 - C[0]), da = 1.81 / RR, south = [], i, s, y;
    for (i = 28; i >= 0; i--) south.push([C[0] + RR * Math.cos(a1 - i * da), C[1] + RR * Math.sin(a1 - i * da)]);
    south.push([31.1, -50], [31.8, -48.3]); for (y = -46.5; y < -37.7; y += 1.78) south.push([31.8, y]); south.push([31.8, -37.65]);
    curtain(south, .5, 1.39, [3.14, 4.94, 6.84, 8.55, 10.3], 11.8, 1, 2);
    R.cap(south.map(function (p) { return [p[0] - .2, p[1] + .25]; }).concat([[-13, -37.6]]), [], 11.8, ROOF);
    var dA = south[13], dB = south[14]; strip(dA, dB, .1, 1.7, .05, 2.5, DOOR, .1); strip(dA, dB, .24, .84, .25, 2.35, CLEAR, .14); strip(dA, dB, .96, 1.56, .25, 2.35, CLEAR, .14);
    south.forEach(function (p, i) { if (i < 1 || i > 30 || i === 13 || i === 14 || i === 15) return; var q = fromTo(south, [i], 1.5 + .5 * R.rand())[0], g = .55 + .35 * R.rand(); R.lathe(q[0], q[1], [[.5, 0], [g + .25, .45], [.1, .8 + .4 * R.rand()]], 5, R.L.leaf(R.rand() < .3 ? '#7f7a3e' : '#56663c', .08)); });

    /* the pale block at its west end, its louvre, and the low screen wall */
    var B0 = [-31.5, -62.2], B1 = [-19.7, -62], BH = 14.1, by = [1, 2.2, 3.5, 4.8, 6.1, 7.4, 8.7, 10, 11.3, 12.6];
    var bk = [B0, B1, [-19.5, -57.5], [-13, -37.6], [-32.3, -37.6]];
    wall(B0, B1, 0, BH, CMU, [[1.8, 4, 6.2, 11.3, MET]], .15); wall(B1, bk[2], 0, BH, CMU); wall(bk[2], bk[3], 11, BH, CMU); wall(bk[4], B0, 0, BH, CMU); wall(bk[3], bk[4], 11, BH, CMU); roof(bk, BH, .5);
    rows(B0, B1, by.filter(function (y) { return y < 6 || y > 11.5; }), CMUJ); by.forEach(function (y) { if (y > 6 && y < 11.5) { strip(B0, B1, 0, 1.75, y - .035, y + .035, CMUJ); strip(B0, B1, 4.05, 11.8, y - .035, y + .035, CMUJ); } }); rows(B1, bk[2], by, CMUJ);
    [[2, '#a9ada3'], [5.7, '#c79c90'], [9.2, '#c27a69']].forEach(function (q) { strip(bk[2], bk[3], q[0], q[0] + 2.2, 12.55, 13.45, R.L.paint(q[1], .02), .06); });   // three small panels over the pool's roof
    for (y = 6.35; y < 11.2; y += .3) strip(B0, B1, 1.85, 3.95, y, y + .12, DARK, -.1);
    box(-38.4, -31.5, -62.2, -61.8, 0, 3.9, CMU, CAPL); rows([-38.4, -62.2], [-31.5, -62.2], [1, 2.2, 3.4], CMUJ);

    /* ================= the tall tan wall: a free blade of big panels ================= */
    var T0 = [24.3, -37.65], T1 = [39.5, -37.65], TH = 20.1, tj = [1.58, 3.56, 5.4, 7.4, 9.35, 11.3, 13.2, 15.1, 17, 18.95], W = 1.96;
    wall(T0, T1, 1.3, TH, TAN); wall(T0, T1, 0, 1.3, TANR); strip(T0, T1, 0, 1.45 + 4, 1.3, TH, TAN2, .012);
    rows(T0, T1, tj, TJ); cols(T0, T1, 0, TH, seq(1.48, 15, W), TJ); strip(T0, T1, 7.33, 7.44, 0, TH, TJ, .035);
    wall(T1, [39.5, -36.85], 0, TH, TAN); wall([39.5, -36.85], [24.3, -36.85], 10, TH, TAN); wall([24.3, -36.85], T0, 11, TH, TAN); R.cap([T0, T1, [39.5, -36.85], [24.3, -36.85]], [], TH, CAPL);

    /* its twin at the south-west corner: the same blade, seen from the air. Its joints are not readable: two are drawn */
    var Q0 = [-39.5, -40.2], Q1 = [-25.7, -40.2], Q2 = [-25.7, -39.4], Q3 = [-39.5, -39.4]; var TAUP = R.L.paint('#978a79', .03), SGR = R.L.paint('#989189', .02); wall(Q0, Q1, 0, TH, TAUP); wall(Q1, Q2, 13, TH, TAUP); wall(Q2, Q3, 13, TH, TAUP); wall(Q3, Q0, 0, TH, TAUP); R.cap([Q0, Q1, Q2, Q3], [], TH, CAPL); cols(Q0, Q1, BH, TH, [4.4, 9.4], TJ);

    /* ================= the gym's roof: ONE long wave, the same line from end to end (north, height), measured on two photographs from the air ================= */
    var VP = [[-38.6, 17], [-36, 18.15], [-32.4, 19.5], [-28.6, 20.75], [-25, 21.4], [-21.5, 21.8], [-17.4, 21.95], [-13.3, 21.75], [-9.2, 21.15], [-5.2, 20.25], [-1.1, 19.2], [2.9, 18.25], [6.9, 17.55], [10.9, 17.2], [14.8, 17], [18.6, 17]], VT = .5, VE = 37.9, VW = -37.9;
    function vz(v) { for (var i = 1; i < VP.length - 1 && VP[i][0] < v; i++); var a = VP[i - 1], b = VP[i]; return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]); }
    function steps(a, b) { return [[a, vz(a)]].concat(VP.filter(function (q) { return q[0] > a + .2 && q[0] < b - .2; }), [[b, vz(b)]]); }
    function vault(e0, e1, a, b) { var S = steps(a, b), n = S.length - 1; function f(d) { return function (s, t) { var q = S[Math.round(s * n)]; return [e0 + (e1 - e0) * t, q[0], q[1] - d]; }; }
      R.surface(f(0), n, 2, ROOF, { from: [0, -10, -400], roof: true }); R.surface(f(VT), n, 1, SOF, { from: [0, -10, 400] }); }
    vault(VW, 24.2, -38.6, 18.6); vault(24.2, VE, -36.8, 18.6);
    // an upright wall under the wave (or the wave's own edge): facing east (d = 1) or west (-1) at u, from the height y0 (a number or 'edge') to the wave
    function gable(u, a, b, y0, L, d) { var S = steps(a, b); for (var i = 0; i < S.length - 1; i++) { var p = S[i], q = S[i + 1], e = y0 === 'edge', t = e ? 0 : VT; R.facePoly([[[u, p[0]], e ? p[1] - VT : y0], [[u, q[0]], e ? q[1] - VT : y0], [[u, q[0]], q[1] - t], [[u, p[0]], p[1] - t]], L, { toward: [d, 0, 0] }); } }
    gable(VE, -36.8, 18.6, 'edge', MET2, 1); gable(VW, -38.6, 18.6, 'edge', MET2, -1);
    R.walls([[VW, -38.6], [24.2, -38.6]], 17 - VT, 17, MET2, 0, 0, true); R.walls([[VE, 18.6], [VW, 18.6]], 17 - VT, 17, MET2, 0, 0, true);
    // the tall units on it: two rows of three, a drum on two pipes; a small box and a small cap
    function unit(u, v) { var z = vz(v) - .25; box(u - 1.2, u + 1.2, v - .65, v + .65, z, z + .7, CAPL); R.cyl(u - .58, v, .46, z + .6, z + 2.3, 7, SILV); R.cyl(u + .58, v, .46, z + .6, z + 2.3, 7, SILV); R.cyl(u, v, 1.02, z + 2.1, z + 3.45, 9, SILV, CAPL); }
    [-8.5, 8.2, 25.5].forEach(function (u) { unit(u, -26.5); unit(u, -7.4); }); box(-30.2, -27.8, -25.6, -24.4, vz(-25) - .3, vz(-25) + 1, SILV, CAPL); R.cyl(26.2, -33, .5, vz(-33) - .3, vz(-33) + .75, 7, CAPL);

    // south wall: grey, with a long row of high windows close under the roof's edge
    var S1 = [-37.6, -37.2], S2 = [24.3, -37.2]; wall(S1, S2, 11, 16.5, SGR, [[10.6, 61.4, 14.95, 16.4, CLEAR, 1.9, [15.7]]]);
    // west end: in no picture. Plain, on the floor plan's lines
    wall([-37.6, 3.4], [-37.6, -39.4], 0, 13.3, CMU); gable(-37.6, -39.4 + 1, 3.4, 13.3, CMU, -1); wall([-34.8, 3.4], [-37.6, 3.4], 0, vz(3.4) - VT, CMU); gable(-34.6, 3.4, 17, 13, CMU, -1);
    // east end, south to north: a glass slot, a brick pier, then the arched wall: pale block, a strip window, the big translucent wall, a second strip window, grey panels up to the wave
    var XE = 37.15, G0 = -32.1, G1 = 3.6, E4 = [XE, G0], E5 = [XE, G1], P1 = 19.9;
    wall([39, -36.85], [39, -35.6], 0, 19.5, CMU, [[.05, 1.2, .3, 19.3, CLEAR, .6, [2.2, 4.4, 6.6, 8.8, 11, 13.2, 15.4, 17.6]]], .1); box(36.4, 39, -36.85, -35.6, 19.4, 19.5, CAPL);
    box(36.4, 39.3, -35.6, G0, 0, P1, BRICK, CAPL);
    wall(E4, E5, 0, 7.75, CMU, [[.15, 29.6, 7.05, 7.7, CLEAR, 1.4]], .12); rows(E4, E5, [1.2, 2.5, 3.8, 5.1, 6.3], CMUJ);
    wall(E4, E5, 7.75, 15.6, KAL); rows(E4, E5, seq(8.2, 15.5, .5), R.L.paint('#97a398', .02)); cols(E4, E5, 7.75, 15.6, seq(1.35, 30, 1.35), R.L.paint('#9aa59b', .02));
    wall(E4, E5, 15.6, 16.4, MET, [[.1, 35.5, 15.66, 16.34, CLEAR, 1.96]], .12); gable(XE, G0, G1, 16.4, MET2, 1);
    for (s = G0 + 1.96; s < G1; s += 1.96) R.facePoly([[[XE + .03, s - .035], 16.4], [[XE + .03, s + .035], 16.4], [[XE + .03, s + .035], vz(s) - VT], [[XE + .03, s - .035], vz(s) - VT]], METJ, { toward: [1, 0, 0] });
    [[17.7, G0, .9], [19, G0 + .7, -3.1], [20.3, -28.3, -8]].forEach(function (q) { strip([XE, 0], [XE, 1], q[1], q[2], q[0] - .03, q[0] + .03, METJ); });
    box(35, 38.1, -2.3, 3.2, 0, 15.7, BRICK, CAPL); wall([XE, G1], [35, 4.6], 0, 14.1, BRICK); R.cyl(38.2, -1.9, .09, .2, 15.6, 6, MET2);
    // north of it the wall runs on over the lower roof, turns the corner and runs west as a low band of windows on a grey curb
    var CT = 14.6, GE = 14.1, XN = XE, VN = 17; gable(XN, G1, VN, CT, MET2, 1);
    wall([XN, VN], [-5.6, VN], CT, 16.5, MET2, [[.3, 42.4, 15.25, 16.45, CLER]], .1); for (s = 1.4; s < 42; s += 3.3) strip([XN, VN], [-5.6, VN], s, s + .22, 15.25, 16.45, METJ, -.04);
    wall([-18, VN], [-34.6, VN], 13, 16.5, MET2);

    /* the roof over gym, tower and canopy: one thin plate with a grey edge; the canopy's soffit, beams and round opening */
    var HO = [30.6, 22], RG = [[-5.6, 3.2], [35, 3.2], [35, 1.6], [39.6, 1.6], [39.6, 27], [-5.6, 27]], hole = [], hin; for (i = 0; i < 20; i++) hole.push([HO[0] + 2.2 * Math.cos(i * Math.PI / 10), HO[1] + 2.2 * Math.sin(i * Math.PI / 10)]); hin = hole.map(function (p) { return [HO[0] + (p[0] - HO[0]) * .955, HO[1] + (p[1] - HO[1]) * .955]; });
    R.cap(RG, [hole], CT, ROOF); R.walls(RG, GE, CT, MET2); R.cap(RG, [hole], GE, SOF, true);
    R.walls(hole, GE - .45, CT + .55, MET2, 0, 0); R.walls(hin.slice().reverse(), GE - .45, CT + .55, MET2, 0, 0); R.band(hole, hin, CT + .55, CT + .55, CAPL);
    for (s = -3.5; s < 39; s += 2.7) if (Math.abs(s - HO[0]) > 2.4) box(s, s + .12, 18.7, 26.9, CT, CT + .07, CAPL);                             // the sheet roof's ribs
    for (s = 24.6; s < 39.5; s += .75) if (Math.abs(s - HO[0]) > 2.3) box(s, s + .08, 16.2, 26.9, GE - .1, GE, RIB); [17.4, 24.9].forEach(function (v) { box(23, 39.4, v - .14, v + .14, GE - .42, GE - .02, MET); });
    R.cyl(34.4, 23.4, .63, 0, 9, 16, MET2, CAPL); [1.5, 3, 4.5, 6, 7.5].forEach(function (y) { R.lathe(34.4, 23.4, [[.655, y - .03], [.655, y + .03]], 16, METJ); }); R.lathe(34.4, 23.4, [[.67, 6.7], [.67, 7.3]], 16, MET); R.cyl(34.4, 23.4, .3, 9, 9.6, 10, DARK);
    [[31.4, 25], [33.4, 25], [36.6, 24.9], [37.2, 22], [33.8, 18.4]].forEach(function (q) { R.member([34.4, 23.4, 9.2], [q[0], q[1], GE - .35], .24, .24, SILV); });
    for (i = 0; i < 4; i++) { var qa = i * Math.PI / 2 + .6; R.cyl(34.4 + .8 * Math.cos(qa), 23.4 + .8 * Math.sin(qa), .1, 6.75, 7.4, 6, R.L.light('#fff0d6', 1.3)); }

    /* ================= the glass tower at the corner (the cardio room) and the glass between it and the brick ================= */
    var tw = [[35, 4.6]]; for (i = 1; i <= 8; i++) tw.push([35, 4.6 + i * 1.4]); for (i = 1; i <= 6; i++) tw.push([35 - i * 1.4, 15.8]);
    curtain(tw, .57, 1.5, [2.45, 4.6, 6.8, 9, 11.2, 13.35], 13.95, .75, 4); R.cyl(35, 15.8, .16, 0, 13.95, 8, SILV);
    var e0 = [26.4, 15.8], e1 = [26.4, 24]; wall([35, 4.6], [35, 15.8], 13.95, GE, MET); wall([35, 15.8], [26.4, 15.8], 13.95, GE, MET); wall(e0, e1, 0, GE, MET, [[.2, 8, 3.9, 13.6, LOB, 1.55, [5.6, 7.4, 9.2, 11, 12.8]], [.6, 7.4, .05, 3, LOB, 1.7]], .2); [1.1, 4.3].forEach(function (s) { strip(e0, e1, s, s + 2.2, .05, 2.45, DOOR, -.12); strip(e0, e1, s + .12, s + 1.02, .25, 2.3, CLEAR, -.09); strip(e0, e1, s + 1.18, s + 2.08, .25, 2.3, CLEAR, -.09); });

    /* ================= the brick entrance block and the brick fin ================= */
    var k0 = [23, 24], k1 = [31.2, 24], k2 = [30, 31.7], k3 = [23, 31.7], KH = 12.5; wall(k0, k1, 0, KH, BRICK); wall(k1, k2, 0, KH, BRICK); wall(k2, k3, 0, KH, BRICK, [[.7, 1.9, .05, 2.4, DARK]], .15); wall(k3, k0, 10, KH, BRICK); R.cap([k0, k1, k2, k3], [], KH - .02, ROOF); R.band([k0, k1, k2, k3], K.offset([k0, k1, k2, k3], .35), KH, KH, CAPL);
    bar(k1, k2, 6, 7, 0, .45, 9.6, 10.7, BJ); strip(k1, k2, 6.2, 6.8, 9.8, 10.4, DARK, .47);
    wall([27.8, 41.1], [32.75, 41.1], 0, 11.6, BRICK, [[.6, 3.1, .05, 2.7, DARK]], 1.4); wall([32.75, 41.1], [32.75, 42.85], 0, 11.6, BRICK); wall([32.75, 42.85], [27.8, 42.85], 0, 11.6, BRICK, [[1.9, 4.4, .05, 2.7, DARK]], .2); R.cap([[27.8, 41.1], [32.75, 41.1], [32.75, 42.85], [27.8, 42.85]], [], 11.6, CAPL);

    /* ================= the two leaning glass boxes under their tilted roofs ================= */
    var LX = -.9887, LY = .149, nX = .149, nY = .9887;
    /* o: corner, length, bay list (width, 1 = grey pilaster), underside, sill, head, lean per metre */
    function leaning(o) {
      function p(s, h, f) { var d = (h - o.y0) * o.k + (f || 0); return [[o.A[0] + LX * s + nX * d, o.A[1] + LY * s + nY * d], h]; }
      function f(s0, s1, h0, h1, L, e) { R.facePoly([p(s0, h0, e), p(s0, h1, e), p(s1, h1, e), p(s1, h0, e)], L, { toward: [nX, nY, 0] }); }
      var s = 0; f(0, o.l, o.y0, o.sill, MET); f(0, o.l, o.head, o.top, MET);
      o.bays.forEach(function (b) { if (b[1]) { f(s, s + b[0], o.sill, o.head, MET, -.02); f(s, s + b[0], o.sill, o.head, MET, .12); } else { f(s, s + b[0], o.sill, o.head, o.g, -.02); f(s - .045, s + .045, o.sill, o.head, FR, .04); } s += b[0]; });
      o.rails.forEach(function (y) { f(.4, o.l - .4, y - .045, y + .045, FR, .03); }); for (s = 1.45; s < o.l; s += 1.45) f(s - .03, s + .03, o.y0, o.sill, METJ, .02); f(0, o.l, (o.y0 + o.sill) / 2 - .03, (o.y0 + o.sill) / 2 + .03, METJ, .02);
      return p;
    }
    function shed(r, h, L) { R.facePoly(r.map(function (q) { return [q, h(q)]; }), ROOF); R.facePoly(r.map(function (q) { return [q, h(q) - .5]; }), SOF, { down: true }); for (var i = 0; i < r.length; i++) { var a = r[i], b = r[(i + 1) % r.length]; R.facePoly([[a, h(a) - .5], [b, h(b) - .5], [b, h(b) + .02], [a, h(a) + .02]], L, { toward: [b[1] - a[1], -(b[0] - a[0]), 0] }); } }
    var bay = [[.45, 1]]; for (i = 0; i < 8; i++) bay.push([1.2]); bay.push([.7, 1]); for (i = 0; i < 5; i++) bay.push([1.15]); bay.push([.9, 1]);
    var AG = gl(.45, '#32465a'), hA = function (q) { return 13.9 - (48 - q[1]) * .15; };
    var pA = leaning({ A: [28.5, 46.9], l: 17.4, bays: bay, y0: 4.2, sill: 5.3, head: 11.5, top: 12.9, k: 1 / 9, rails: [5.33, 6.6, 7.75, 8.9, 10.2, 11.47], g: AG });
    // box A's east wall: panels, the band of high windows under the roof, the slanting slot, the glazed ground floor
    var X = 27.85, EA = [X, 31.7], EB = [X, 46.9]; function ew(v0, h0, v1, h1, v2, h2, v3, h3, L, e) { R.facePoly([[[X + (e || 0), v0], h0], [[X + (e || 0), v1], h1], [[X + (e || 0), v2], h2], [[X + (e || 0), v3], h3]], L, { toward: [1, 0, 0] }); }
    function under(v) { return 13.9 - (48 - v) * .15 - .45; }
    ew(31.7, 3.9, 43.4, 3.9, 43.4, under(43.4), 31.7, under(31.7), MET); ew(43.4, 3.9, 46.85, 3.9, 47.9, under(47.9), 43.4, under(43.4), MET);
    ew(32, 10.3, 41, 10.3, 41, under(41) - .1, 32, under(32) - .1, CLEAR, .03); for (i = 0; i <= 5; i++) { s = 32 + i * 1.8; ew(s - .05, 10.3, s + .05, 10.3, s + .05, under(s) - .1, s - .05, under(s) - .1, FR, .06); } ew(32, 10.25, 41, 10.25, 41, 10.37, 32, 10.37, FR, .06);
    ew(43.5, 5, 44.1, 5, 43.8, under(43.8) - .15, 43.2, under(43.2) - .15, CLEAR, .03); ew(43.42, 5, 43.5, 5, 43.2, under(43.2) - .15, 43.12, under(43.2) - .15, FR, .05); ew(44.1, 5, 44.18, 5, 43.88, under(43.8) - .15, 43.8, under(43.8) - .15, FR, .05); for (y = 6.2; y < 12.5; y += 1.25) ew(43.5 - (y - 5) * .038, y, 44.1 - (y - 5) * .038, y, 44.1 - (y - 5) * .038, y + .07, 43.5 - (y - 5) * .038, y + .07, FR, .05);
    for (y = 4.75; y < 10.2; y += .85) strip(EA, EB, 0, 9.3, y, y + .05, METJ, .02); for (y = 4.9; y < 12.6; y += .95) strip(EA, EB, 12.7, 15.2 + (y - 4.2) / 9, y, y + .05, METJ, .02); cols(EA, EB, 3.9, 10.2, [2.4, 4.8, 7.2], METJ, .02);
    wall(EA, [X, 44], 0, 3.9, MET, [[.5, 9, .05, 3.2, LOB, 1.4, [2.4]], [11.6, 12.2, .05, 3.2, LOB]], .15);
    R.walls([[24.8, 44], [18.2, 45], [11.6, 46]], 0, 4.2, LOB, -3.5, 0, true); rows([24.8, 44], [11.6, 46], [.1, 1.1, 2.3, 3.2, 4.1], FR); cols([24.8, 44], [11.6, 46], 0, 4.2, seq(0.05, 13.3, 1.45), FR, .05); R.walls([[X, 44], [24.8, 44]], 0, 4.2, LOB, -3.5, 0, true); cols([X, 44], [24.8, 44], 0, 4.2, [.1, 1.5, 2.9], FR, .05); R.member([X - .1, 44, 0], [X - .1, 44, 4.2], .35, .35, WCMU);
    R.cap([[X, 43.8], [28.5, 46.9], [11.3, 49.5], [10.8, 45.9]], [], 4.2, R.L.paint('#a89f92', .05, '#ffd9a4'), true);
    wall([11.6, 46], [8.4, 46], 0, 12, MET); R.facePoly([[[11.6, 46], 4.2], [[11.3, 49.5], 4.2], [[11.45, 50.5], 13.2], [[11.6, 46], 12.6]], MET, { toward: [-1, 0, 0] });
    shed([[8.6, 30], [28.9, 30], [28.9, 48.4], [9.4, 51.3]], hA, MET2);
    // box B
    var hB = function (q) { return 14.2 - (58 - q[1]) * .19; }, bb = [[.8, 1]]; for (i = 0; i < 7; i++) bb.push([1.3]); bb.push([.85, 1]);
    leaning({ A: [8.3, 56.5], l: 10.75, bays: bb, y0: 4.3, sill: 6, head: 12.3, top: 13.2, k: 1 / 9, rails: [6.03, 7.2, 8.4, 9.6, 10.8, 12.27], g: AG });
    R.facePoly([[[8.35, 47.5], 4.3], [[8.3, 56.5], 4.3], [[8.45, 57.5], 13.2], [[8.35, 47.5], 12]], MET, { toward: [1, 0, 0] }); R.facePoly([[[-3.1, 51.6], 4.3], [[-2.35, 58.1], 4.3], [[-2.2, 59.1], 13.4], [[-3.1, 51.6], 12.4]], MET, { toward: [-1, 0, 0] });
    R.facePoly([[[8.42, 52.6], 5.2], [[8.42, 53.1], 5.2], [[8.42, 53.5], 11.8], [[8.42, 53], 11.8]], CLEAR, { toward: [1, 0, 0] }); for (y = 5.4; y < 12; y += 1) strip([8.38, 47.5], [8.38, 56.6], 0, 9 + (y - 4.3) / 9, y, y + .05, METJ);
    var b0 = [8, 55], b1 = [-2.6, 56.6]; wall(b0, b1, 0, 4.3, WCMU, [[7.6, 10.6, .9, 3.9, LOB, 1.5, [2.2]]], .12); strip(b0, b1, 0, 7.5, 1.55, 1.63, CMUJ); strip(b0, b1, 0, 7.5, 2.95, 3.03, CMUJ); wall([8.4, 46.2], b0, 0, 4.3, WCMU); wall(b1, [-3.2, 51.6], 0, 4.3, WCMU, [[.2, 1.6, .9, 3.9, LOB]], .12); R.cap([[8.35, 47.5], [8.3, 56.5], [-2.35, 58.1], [-3.1, 51.6]], [], 4.3, MET, true);
    shed([[9.1, 45], [9.1, 57.7], [-3, 59.9], [-3.6, 45]], hB, MET2);

    /* ================= the north entrance, its pier, and the north-west block ================= */
    var n0 = [-2.9, 51.6], n1 = [-10.6, 51.5], WH = 12.8; R.walls([n0, n1], 0, WH, LOB, -3.5, 0, true); rows(n0, n1, [.1, 2.4, 4.2, 5.7, 7.3, 8.9, 10.5, 12.1], FR, .05); cols(n0, n1, 0, WH, [.1, 1.5, 2.6, 4, 5.4, 6.5, 7.6], FR, .06);
    [1.6, 4.3].forEach(function (s) { strip(n0, n1, s, s + 2.1, .05, 2.4, DOOR, .08); strip(n0, n1, s + .13, s + .98, .25, 2.25, CLEAR, .11); strip(n0, n1, s + 1.12, s + 1.97, .25, 2.25, CLEAR, .11); });
    box(-11, -2.4, 51.6, 56.4, 3.45, 3.95, MET2, CAPL);
    /* the tall cream wall beside the entrance: from the air it runs south over the roofs. The name is on its north end (left off) */
    box(-12.4, -10.7, 40, 56, 0, 14.7, CREAM, CAPL); [3.4, 6.7, 10].forEach(function (y) { rows([-10.7, 51.6], [-10.7, 56], [y], TJ); rows([-10.7, 56], [-12.4, 56], [y], TJ); });
    /* the north-west block: grey panels, three rows of windows on the east, a north face that leans out like the glass boxes, a thin white roof */
    var NT = 14.6, NB = 4.8, NV = 60.6, NL = 62.7, NW = -26.5, XB = -12.45, hol = []; [[.1, 3.1], [5.2, 6.6], [9.8, 11.4]].forEach(function (h) { hol.push([2.3, 4.4, h[0], h[1], CLEAR, 1.05], [5, 7.1, h[0], h[1], CLEAR, 1.05]); });
    wall([XB, 53.2], [XB, NV], 0, NT, MET2, hol); rows([XB, 53.2], [XB, NV], [4, 7.8, 9, 12.6], METJ); R.facePoly([[[XB, NV], NB], [[XB, NL], NT], [[XB, NV], NT]], MET2, { toward: [1, 0, 0] }); R.facePoly([[[NW, NV], NB], [[NW, NL], NT], [[NW, NV], NT]], CMU, { toward: [-1, 0, 0] });
    function nf(u0, u1, a, b, L, o) { function v(h) { return NV + (NL - NV) * (h - NB) / (NT - NB) + o; } R.facePoly([[[u0, v(a)], a], [[u1, v(a)], a], [[u1, v(b)], b], [[u0, v(b)], b]], L, { toward: [0, 1, 0] }); }
    nf(XB, NW, NB, NT, MET, 0); nf(XB - .5, NW + .5, 9.8, 11.4, CLEAR, .03); for (s = -13; s > NW; s -= 1.5) nf(s, s - .07, 9.8, 11.4, FR, .06); [6.4, 8, 13].forEach(function (y) { nf(XB, NW, y, y + .06, METJ, .03); });
    wall([XB, NV], [NW, NV], 0, NB, MET); shed([[-28.4, 51.6], [-12.1, 51.6], [-12.1, 63.2], [-27, 63.2]], function () { return NT + .4; }, WHT);
    // west: in no picture, plain
    var LW = 13.3, w3 = [-32, 22.6], w4 = [-32.5, 18.6], w5 = [-34.8, 2.8], wm = [-27.8, 52]; wall([NW, NV], wm, 0, NT, CMU); wall(wm, w3, 0, LW, CMU); wall(w3, w4, 0, LW, CMU); wall(w4, w5, 0, LW, CMU); wall(wm, [-12.4, 52], LW - .5, NT, MET);
    // the lower roof between them and the plant block, with its grey parapet over the glass boxes' roofs
    roof([[-3.3, 51.5], [-12.4, 51.5], [-12.4, 52], wm, w3, w4, w5, [-5.6, 3.4], [-5.6, 33.8]], LW, .5, CAPL, MET2); wall([-5.6, 33.8], [-3.3, 51.5], 11, LW, MET2, [[13.6, 17, 12.1, 12.95, CLEAR, .85]], .1); wall([-3.2, 51.6], n1, 12.8, LW, MET);
    // the roof planes behind the leaning boxes, falling south to the lobby's band of high windows
    [[-5.6, 23, 25.6, 30], [-5.6, 8.6, 30, 35.4]].forEach(function (q) { R.facePoly([[q[0], q[2]], [q[1], q[2]], [q[1], q[3]], [q[0], q[3]]].map(function (p) { return [p, hA(p)]; }), ROOF); }); R.cap([[-5.6, 35.4], [9, 35.4], [9, 46], [-3.3, 46], [-3.3, 51.5], [-5.6, 51.5]], [], 12, ROOF);
    wall([23, 25.6], [-5.6, 25.6], 10.2, GE, MET2, [[.3, 28.3, 12, 13.8, CLER]], .1); for (s = 2.2; s < 28; s += 2.7) strip([23, 25.6], [-5.6, 25.6], s, s + .08, 12, 13.8, FR, -.05);
    /* the grey plant block that rises through the gym's roof, its units, and the six big ducts down its east face */
    var PB = [[-5.6, -1.5], [-5.6, 33.8], [-18, 35.4], [-18, -1.5]]; R.walls(PB, 10.3, 18.9, MET); roof(PB, 18.9, .4, CAPL, MET2); [12.4, 14.5, 16.6].forEach(function (y) { rows(PB[0], PB[1], [y], METJ); rows(PB[1], PB[2], [y], METJ); });
    [[-12.5, 6, 2.2, 1.6, 1], [-10.6, 17.5, 3, 1.5, 1.1], [-10.5, 28.5, 2.6, 1.5, 1.1]].forEach(function (q) { box(q[0] - q[2] / 2, q[0] + q[2] / 2, q[1] - q[3] / 2, q[1] + q[3] / 2, 18.4, 18.5 + q[4], CAPL); });
    strip(PB[0], PB[1], 28.2, 29, 11, 15.9, WHT, .05);
    [[27.9, 15.7], [29, 15.7], [30, 15.3], [30.9, 15.3], [31.8, 15.2], [32.7, 15.2]].forEach(function (q) { var D = [[-.2, q[1], 0, 1], [.4, q[1] - .03, .15, 1], [.75, q[1] - .17, .5, .87], [1.02, q[1] - .45, .87, .5], [1.15, q[1] - .85, 1, 0], [1.15, 10.7, 1, 0]];
      R.surface(function (a, t) { var d = D[Math.round(a * 5)], w = (t + 1 / 16) * 2 * Math.PI, c = Math.cos(w) * .42, l = Math.hypot(d[2], d[3]); return [-5.6 + d[0] + c * d[2] / l, q[0] + Math.sin(w) * .42, d[1] + c * d[3] / l]; }, 5, 8, DUCT, { from: [-5.6, q[0], 5] }); });

    /* the lawn on the south side (OpenStreetMap way 1433139882) runs up to the glass, as in the photograph. It is drawn here because the mask
       below, which keeps the map's random trees off the open grass, also takes the map's own grass away */
    function edge(u) { return u < -19 ? -62.5 : u > 31.5 ? -48 + (u - 31.5) * 2.2 : C[1] - Math.sqrt(RR * RR - (u - C[0]) * (u - C[0])) - .25; }
    function grass(u0, u1, v0, v1, nu, nv) { R.surface(function (x, t) { var u = u0 + (u1 - u0) * x, w = v1 == null ? Math.min(edge(u), -39.2) : v1; return [u, v0 + (w - v0) * t, .07]; }, nu, nv, R.L.grass(), { from: [0, -80, -60] }); }
    grass(-43.6, 45.6, -76, null, 24, 7); grass(-43.8, 45.6, -97, -76, 18, 4); grass(-4.8, 45.9, -112.6, -97, 10, 3);

    /* three date palms along the glass, and the light at the doors */
    [[39.6, 1.6], [39.6, 7], [39.6, 12.4]].forEach(function (p) { R.palm(p[0], p[1], { h: 8.4 + R.rand() }); });
    R.glow(31, 20, .4, 5, 5, 0, '#ffd29a', .3); R.glow(-6.6, 55, .4, 4, 3, 0, '#ffd29a', .28); R.glow(20, 48.5, .4, 9, 3, -.15, '#ffd29a', .25);

    var res = R.finish();
    res.masks = [K.offset([[26.5, 47.9], [9.3, 50.5], [8.3, 56.5], [-2.3, 58.2], [-3.3, 51.6], [-10.6, 53.2], [-12.2, 53.2], [-12.5, 62.4], [-26.4, 62], [-32, 22.6], [-32.5, 18.6], [-34.8, 2.8], [-39.1, 2.5], [-37.9, -34.8], [-39.5, -34.7], [-39.5, -40.2], [-32.3, -39.9], [-31.5, -62.4], [-18.1, -61.7], [-10, -61.3], [-1.7, -62.1], [7.9, -61.4], [18.2, -58], [27, -53.3], [33.1, -48.6], [34.5, -43.6], [32, -39.2], [39.5, -37.6], [39.3, -32.1], [37.2, -32.1], [36.1, 21.4], [35.8, 28.6], [28.8, 28.4], [28.8, 33.7]].reverse(), -.8),
      // the lawn before the glass: the photograph, taken from it, shows open grass and no trees
      [[-43.8, -97], [-4.8, -97], [-4.8, -112.6], [45.9, -112.6], [45.6, -44], [36, -40], [33.4, -47], [29, -53], [18.2, -59], [7.9, -62.4], [-1.7, -63.1], [-10, -62.3], [-19, -62.7], [-38, -63]]];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-recreation-center tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
