/* Landmark: Colorado Belle, the riverboat hotel on Casino Drive, Laughlin. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w14.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Heights, decks, wheels, sign, funnels: read by us from three photographs fitted together (June 2008, September 2013, September 2018), good to about 1 m.
   - Colors and trim: the picture of September 2018 (the gold crowns on the small roofs, seen in 2008, are gone in it).
   - Closed: no lit windows, no lit sign.
   Not drawn: the landing stage in the river, the covered walk to the hotel building in the north, that building itself.
   Built along the boat: s = metres from its middle line toward the river, u = metres toward the bow (north). */
(function () {
'use strict';
VDMModels.define('L-colorado-belle', {
  name: 'Colorado Belle',
  category: 'Tourism',
  lng: -114.57205, lat: 35.15789,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Decks, wheels, sign and funnels fitted by us on photographs of 2008, 2013 and 2018, good to about 1 m. ' +
    'Assumed: the roofs seen from above, the hull under the water line, the depth of the wheel wells.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b0aca2', glass: '#2a2c31', coat: .3, light: '#ffd9a0' } });
    var P = R.L.paint, i, k, u;
    var WHITE = P('#b3afa5', .02), WHITE2 = P('#a19d93', .02), HULL = P('#98948a', .01), RED = P('#68251c', .01), RED2 = P('#4c1d17', .01), GOLD = P('#94713a', .02), NAVY = P('#1d2736', .01), BLACK = P('#17181b', .01),
      ROOF = P('#85817a', .01), PANE = P('#2b2d31', .01), DARK = P('#1c1a1a', .01), BLUE = P('#27466f', .01), POLE = P('#a89f87', .01), UNIT = P('#77756f', .01), RAIL = R.L.mesh('#b3afa5', .42, .3);
    var DZ = .8, VC = -3.9, HA = 5.75 * Math.PI / 180, CA = Math.cos(HA), SA = Math.sin(HA), EAST = Math.PI / 2 - HA;
    function V(s, u) { var v = VC + s; return [v * CA + u * SA, -v * SA + u * CA]; }
    function vs(r) { return r.map(function (q) { return V(q[0], q[1]); }); }
    function strip(pts, z0, z1, L) { R.walls(vs(pts), z0 + DZ, z1 + DZ, L, 0, 0, true); }                       // faces the right of its direction
    function face(e, s, u0, u1, z0, z1, L) { strip(e > 0 ? [[s, u0], [s, u1]] : [[-s, u1], [-s, u0]], z0, z1, L); }   // a flat piece on the river side (e 1) or the land side (e -1)
    function wall(r, z0, z1, L) { R.walls(K.orient(vs(r), true), z0 + DZ, z1 + DZ, L, 0); }
    function cap(r, z, L, down) { if (down) R.cap(K.orient(vs(r), true), [], z + DZ, L, true); else R.asRoof(function () { R.cap(K.orient(vs(r), true), [], z + DZ, L); }); }
    function poly(pts, L, o) { R.facePoly(pts.map(function (q) { return [V(q[0], q[1]), q[2] + DZ]; }), L, o); }
    function out(e) { var a = V(e, 0), b = V(0, 0); return { toward: [a[0] - b[0], a[1] - b[1], 0] }; }
    function box(s0, s1, u0, u1, z0, z1, L, T) { var r = [[s0, u0], [s1, u0], [s1, u1], [s0, u1]]; wall(r, z0, z1, L); cap(r, z1, T || L); }
    function inset(r, d) { var o = K.offset(K.orient(vs(r), true), d); return o; }
    function wallX(r, z0, z1, L) { R.walls(r, z0 + DZ, z1 + DZ, L, 0); }

    /* ---- the outline: straight sides, rounded bow (north) and stern (south); both wheel wells are cut out of it ---- */
    var N1 = [[24.9, 26.6], [24.6, 80], [23, 86.4], [19, 90.4], [11, 93], [0, 94]], S1 = [[28, -34], [28, -44], [27, -50.5], [24, -57], [19.6, -62.4], [13.6, -67.4], [7, -70.8], [0, -72.2]];
    function mir(a) { return a.map(function (q) { return [-q[0], q[1]]; }); }
    var WELL = 18.5, U0 = -32.6, U1 = -2.8, UC = -17.7;
    function hull(mid) { var east = [[WELL, U0], [WELL, U1], [mid, U1], [mid, 25.2]].concat(N1), se = S1.slice(0, -1).reverse().concat([[28, U0]]);
      var half = se.concat(east); return half.concat(mir(half).reverse().slice(1)).concat([[0, -72.2]]); }
    var H = hull(27.6), Hx = K.orient(vs(H), true);
    // the southern half stands on red panels, the northern half is an overhanging deck on posts
    wallX(Hx, -8.5, 0, HULL); wallX(K.offset(Hx, -.12), -.2, 2.4, WHITE);
    // lower walls: red, set back under the northern decks
    var LS = S1.slice(0, -1).reverse().concat([[28, U0], [WELL, U0]]), half;
    half = LS.concat([[WELL, U1], [27.2, U1], [27.2, 25], [20.6, 26.6], [20.6, 78], [19, 83], [15, 86.6], [8, 88.8], [0, 89.4]]); var LOW = half.concat(mir(half).reverse().slice(1)).concat([[0, -72.2]]);
    wall(LOW, 2.3, 7.3, RED);
    cap(H, 2.4, WHITE2);
    // southern half above the panels: an open gallery with a white rail
    var SR = S1.slice(0, -1).reverse(), SG = [[0, -72.2]].concat(SR); function south(e) { return e > 0 ? SG.concat([[28, -33]]) : mir(SG.concat([[28, -33]])).reverse(); }
    function shrink(pts, d) { return pts.map(function (q) { var l = Math.hypot(q[0], q[1] + 40) || 1, c = q[1] > -44 ? [1, 0] : [q[0] / l, (q[1] + 40) / l]; return [q[0] - (Math.abs(c[0]) > .99 ? (q[0] > 0 ? 1 : -1) : c[0]) * d, q[1] - (q[1] > -44 ? 0 : c[1]) * d]; }); }
    [1, -1].forEach(function (e) { var a = south(e); strip(a, 7.3, 8.5, RAIL); strip(shrink(a, 2.4), 7.3, 10.5, DARK); });
    cap(SG.concat([[28, -33]]).concat(mir(SG.concat([[28, -33]])).reverse()).slice(0, -1), 7.32, WHITE2);
    // the closed middle part behind the name board
    box(-26, 26, U1 + .1, 26.7, 7.2, 10.5, RED, RED);
    // the entrance hollow beside the wheel, both sides
    [1, -1].forEach(function (e) { face(e, 28.05, -42.4, -37.4, 2.4, 7.3, RED2); face(e, 28.1, -41, -38.4, 2.4, 5, PANE); });
    // low windows under white awnings on the river side
    [[-58, -52.6], [-52.2, -47.6], [-47.2, -42.6]].forEach(function (q, m) { var a = [[24.2, 26.2], [26.6, 28.1], [28.1, 28.1]][m]; strip([[a[0] + .12, q[0] + .5], [a[1] + .12, q[1] - .1]], 3.3, 4.8, PANE); strip([[a[0] + .9, q[0] + .3], [a[1] + .9, q[1]]], 4.8, 5.3, WHITE); R.asRoof(function () { poly([[a[0] + .1, q[0] + .3, 6], [a[1] + .1, q[1], 6], [a[1] + .9, q[1], 5.3], [a[0] + .9, q[0] + .3, 5.3]], WHITE); }); });
    // white posts with braces
    var PS = [[28.15, -37.4], [28.15, -42.5], [27.6, -47.6], [26.4, -52.6], [23.6, -58.1], [19.8, -62.6], [13.8, -67.6], [7.2, -71]];
    [1, -1].forEach(function (e) { PS.forEach(function (q, m) { var n = PS[Math.min(m + 1, 7)], p = PS[Math.max(m - 1, 0)], a = V(e * q[0], q[1]); R.box(a[0], a[1], DZ, .7, .7, 10.4, EAST - e * [0, 0, .12, .35, .65, .75, 1, 1.2][m], WHITE, WHITE, true);
      [n, p].forEach(function (t) { var l = Math.hypot(t[0] - q[0], t[1] - q[1]); if (l > .5) { var f = 1.7 / l; R.member([a[0], a[1], 8.5 + DZ], V(e * (q[0] + (t[0] - q[0]) * f), q[1] + (t[1] - q[1]) * f).concat(10.3 + DZ), .34, .34, WHITE); } }); }); });

    /* ---- northern half: the hanging room deck, gold posts, dark casino windows ---- */
    var ND = N1.concat(mir(N1).reverse().slice(1)), NR = ND.slice();                                         // from the river side round the bow to the land side
    strip(NR, 6.8, 7.8, WHITE); cap(ND, 6.8, WHITE2, true); strip(NR, 7.8, 8.95, RAIL); cap(ND, 7.8, WHITE2);
    var NB = [[22.6, 26.6], [22.3, 79.6], [20.6, 85], [17.4, 88.2], [10.2, 90.6], [0, 91.6]]; NB = NB.concat(mir(NB).reverse().slice(1)); strip(NB, 7.8, 10.5, WHITE2);
    [1, -1].forEach(function (e) {
      for (k = 0; k < 13; k++) { var ud = 30 + k * 4.05; face(e, 22.75, ud - .9, ud + .9, 7.9, 9.9, PANE); if (k < 7) face(e, 20.7, 32.5 + k * 7.1, 37.7 + k * 7.1, 2.7, 6, DARK); }
      [31.4, 36.4, 45, 53.5, 62.2, 70.8, 79.4].forEach(function (u) { var a = V(e * 23.4, u), b = V(e * 24.6, u); R.pipe([a[0], a[1], (e < 0 ? -.5 : 2.2) + DZ], [b[0], b[1], 7 + DZ], .5, GOLD, { seg: 6 }); a = V(e * 21.2, u + 1.4); R.cyl(a[0], a[1], .45, 2.3 + DZ, 6.9 + DZ, 5, GOLD); });
    });
    [[-13, 90.4], [-5, 91.6], [5, 91.6], [13, 90.4], [21.5, 85.6], [-21.5, 85.6]].forEach(function (q, m) { var a = V(q[0], q[1]); R.box(a[0], a[1], DZ, 1, 1, 15, -HA, WHITE, WHITE, true); });
    strip([[14.6, 86.95], [8, 88.95], [0, 89.5], [-8, 88.95], [-14.6, 86.95]], 2.6, 6.2, DARK);
    // the blue, white and red fans on the rails
    function fan(c, d, z, r) { [[1, BLUE, .1], [.72, WHITE, .13], [.36, RED, .16]].forEach(function (t) { var n = t[0] > .5 ? 6 : 3, pts = []; for (var j = 0; j <= n; j++) { var a = -Math.PI * j / n; pts.push([c[0] + d[0] * Math.cos(a) * r * t[0] + d[1] * t[2], c[1] + d[1] * Math.cos(a) * r * t[0] - d[0] * t[2], z + Math.sin(a) * r * t[0] * .82]); } poly(pts, t[1], { toward: (function () { var p = V(d[1], -d[0]), o = V(0, 0); return [p[0] - o[0], p[1] - o[1], 0]; })() }); }); }
    for (k = 0; k < 6; k++) { fan([25, 40.8 + k * 7.6], [0, 1], 8.9, 1.75); fan([-25, 40.8 + k * 7.6], [0, -1], 8.9, 1.75); fan([-25, 40.8 + k * 7.6], [0, -1], 12.7, 1.75); }
    [[17.4, 91], [6, 93.5], [-6, 93.5], [-17.4, 91]].forEach(function (q) { var l = q[0] > 9 ? [-.93, .35] : q[0] < -9 ? [-.93, -.35] : [-1, q[0] > 0 ? .08 : -.08]; fan([q[0], q[1]], l, 8.9, 1.75); });

    /* ---- the upper deck: a white band all round, railing, white posts and scalloped arches, red walls behind ---- */
    var DK = hull(26.4), Dx = K.orient(vs(DK), true); wallX(Dx, 10.4, 11.7, WHITE); R.cap(Dx, [], 10.4 + DZ, WHITE2, true); R.cap(Dx, [], 11.7 + DZ, WHITE2);
    var RF = hull(26.4), Rx = K.offset(K.orient(vs(RF), true), -.15); wallX(Rx, 15, 16.5, WHITE); R.cap(Rx, [], 15 + DZ, WHITE2, true); R.asRoof(function () { var q = K.offset(Rx, .5); R.band(Rx, q, 16.5 + DZ, 16.5 + DZ, WHITE); R.walls(q.slice().reverse(), 16 + DZ, 16.5 + DZ, WHITE2, 0); R.cap(q, [], 16 + DZ, ROOF); });
    wallX(K.offset(Dx, 3), 11.7, 15, RED);
    function arcade(pts, bay) { for (var a = 0; a < pts.length - 1; a++) { var A = pts[a], B = pts[a + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(l / bay)), dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, w = l / n;
      strip([A, B], 11.7, 12.85, RAIL); strip([A, B], 14.75, 15.02, WHITE);
      for (var b = 0; b < n; b++) { var at = function (t) { return [A[0] + dx * (b * w + t), A[1] + dy * (b * w + t)]; }, nn = (function () { var p = V(dy, -dx), o = V(0, 0); return { toward: [p[0] - o[0], p[1] - o[1], 0] }; })(); strip([at(-.13), at(.13)], 11.7, 14.8, WHITE);
        poly([at(0).concat(14.76), at(w * .28).concat(14.76), at(0).concat(14)], WHITE, nn); poly([at(w).concat(14.76), at(w * .72).concat(14.76), at(w).concat(14)], WHITE, nn); } } }
    var AN = [[24.8, 26.8]].concat(N1.slice(1)); arcade(AN, 2.45); arcade(mir(AN).reverse(), 2.45);
    arcade([[26.3, -2.6], [26.3, 25.2]], 2.45); arcade([[-26.3, 25.2], [-26.3, -2.6]], 2.45);
    var AS = [[24, -57], [27, -50.5], [27.9, -44], [27.9, -37.8]]; arcade(AS, 2.45); arcade(mir(AS).reverse(), 2.45);
    // round the stern the wall comes forward, red with windows
    var ST = [[-24, -57], [-19.6, -62.4], [-13.6, -67.4], [-7, -70.8], [0, -72.2], [7, -70.8], [13.6, -67.4], [19.6, -62.4], [24, -57]]; strip(ST, 11.7, 15, RED);
    for (k = 0; k < 8; k++) { var a0 = ST[k], b0 = ST[k + 1]; [[.1, .46], [.54, .9]].forEach(function (t) { var d = [b0[0] - a0[0], b0[1] - a0[1]], l = Math.hypot(d[0], d[1]), o = [d[1] / l * .06, -d[0] / l * .06]; strip([[a0[0] + d[0] * t[0] + o[0], a0[1] + d[1] * t[0] + o[1]], [a0[0] + d[0] * t[1] + o[0], a0[1] + d[1] * t[1] + o[1]]], 12.5, 14.2, PANE); }); }
    // dark windows in the red walls behind the arches
    [1, -1].forEach(function (e) { for (k = 0; k < 11; k++) face(e, 21.95, 30 + k * 4.7, 32.8 + k * 4.7, 12, 14.3, PANE); for (k = 0; k < 5; k++) face(e, 23.45, 1 + k * 4.7, 4 + k * 4.7, 12, 14.3, PANE); });
    // the red-walled hall above that deck, white roof with a deep edge
    box(-21.2, 21.2, U1 + .2, 25.6, 16, 19.4, RED, RED); wall([[-22.2, U1], [22.2, U1], [22.2, 26.8], [-22.2, 26.8]], 19.2, 20.4, WHITE); cap([[-22.2, U1], [22.2, U1], [22.2, 26.8], [-22.2, 26.8]], 19.2, WHITE2, true); cap([[-22.2, U1], [22.2, U1], [22.2, 26.8], [-22.2, 26.8]], 20.4, ROOF);
    // the red box south of each wheel, and the lifeboats
    [1, -1].forEach(function (e) { box(Math.min(e * 22, e * 28.3), Math.max(e * 22, e * 28.3), -37.6, U0 + .1, 11.7, 14.6, RED, RED2);
      var bz = 13.1, L0 = [], q; R.surface(function (t, w) { var a = Math.PI * w, r = 1.5 * Math.pow(Math.sin(Math.PI * Math.min(.985, Math.max(.015, t))), .75); return V(e * 29.4 + Math.cos(a) * r, -47.6 + 9.6 * t).concat(bz + .5 - Math.sin(a) * .85 * r + 2 * (t - .5) * (t - .5) + DZ); }, 6, 4, WHITE, { from: V(e * 29.4, -42.8).concat(bz + .6 + DZ) });
      R.surface(function (t, w) { var a = Math.PI * w, r = 1.5 * Math.pow(Math.sin(Math.PI * Math.min(.985, Math.max(.015, t))), .75); return V(e * 29.4 + Math.cos(a) * r, -47.6 + 9.6 * t).concat(bz + .5 + Math.sin(a) * .25 * r + 2 * (t - .5) * (t - .5) + DZ); }, 6, 2, WHITE2, { from: V(e * 29.4, -42.8).concat(bz - 3) }); });

    /* ---- the two paddle wheels ---- */
    function wheel(e) { var o = out(e), zc = 11.35, sF = 26.6, n = 26, m, a, c;
      function at(s, r, t, z) { return [e * s, UC + Math.cos(t) * r, (z || zc) + Math.sin(t) * r]; }
      function ring(s, r0, r1, L, seg, zz, t0, t1, gap) { t0 = t0 || 0; t1 = t1 == null ? 2 * Math.PI : t1; for (var q = 0; q < seg; q++) { var A = t0 + (t1 - t0) * (q + (gap || 0)) / seg, B = t0 + (t1 - t0) * (q + 1 - (gap || 0)) / seg; poly([at(s, r0, A, zz), at(s, r1, A, zz), at(s, r1, B, zz), at(s, r0, B, zz)], L, o); } }
      // the well: a white back wall above, dark below
      face(e, WELL + .1, U0, U1, 11.7, 16, WHITE2); face(e, WELL + .12, U0, U1, 0, 11.7, DARK);
      // the white half drum over the wheel
      for (m = 0; m < 16; m++) { a = -.06 + (Math.PI + .12) * m / 16; c = -.06 + (Math.PI + .12) * (m + 1) / 16; var A0 = at(27.2, 14.9, a), A1 = at(27.2, 14.9, c), B0 = at(18.9, 14.9, a), B1 = at(18.9, 14.9, c), I0 = at(27.2, 14.3, a), I1 = at(27.2, 14.3, c), J0 = at(18.9, 14.3, a), J1 = at(18.9, 14.3, c), ce = V(e * 23, UC).concat(zc + DZ);
        poly([A0, A1, B1, B0], WHITE, { from: ce }); poly([I0, I1, J1, J0], WHITE2, { toward: (function () { var p = V(e * 23, UC + Math.cos((a + c) / 2) * 5), z = V(e * 23, UC); return [z[0] - p[0], z[1] - p[1], -Math.sin((a + c) / 2) * 5]; })() }); poly([A0, A1, I1, I0], WHITE, o);
        poly([J0, J1, [e * 18.9, UC, zc]], WHITE2, o); poly([at(18.3, 14.9, a), at(18.3, 14.9, c), [e * 18.3, UC, zc]], WHITE2, out(-e)); }
      // paddles, spokes, two white rings, the red scalloped ring behind them, hub
      for (m = 0; m < n; m++) { a = 2 * Math.PI * (m + .5) / n; if (e < 0 && Math.sin(a) < -.86) { } else { var q0 = at(26, 10.4, a), q1 = at(26, 13.7, a), q2 = at(21, 13.7, a), q3 = at(21, 10.4, a); poly([q0, q1, q2, q3], RED, { asGiven: true }); poly([q3, q2, q1, q0], RED, { asGiven: true }); }
        var dt = .0105; poly([at(sF, 1.6, a - dt * 5), at(sF, 10.6, a - dt), at(sF, 10.6, a + dt), at(sF, 1.6, a + dt * 5)], WHITE, o); }
      ring(sF + .03, 10.45, 10.95, WHITE, 28); ring(sF + .02, 8.1, 8.45, WHITE, 22); ring(sF - .3, 9.6, 10.5, RED, 24); ring(sF + .1, 0.01, 2.1, RED, 14);
      if (e > 0) { ring(27.25, 12.3, 15, WHITE, 14, 9.5, Math.PI + .06, 2 * Math.PI - .06, .035); ring(27.1, 11.9, 15.05, DARK, 14, 9.5, Math.PI, 2 * Math.PI); }
      // white fence at the foot, land side
      else { face(-1, 28.4, U0 - 9, U1 + 28, -.6, .5, WHITE2); face(-1, 28.4, U0, U1, .5, 1.5, RAIL); } }
    wheel(1); wheel(-1);

    /* ---- the long name board across each wheel: sixteen white panels between gold posts, red letters ---- */
    // letters from plain strokes, each in a box 0..1 wide and 0..1 high
    var bar = function (a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }, GL = {
      C: [bar(0, .3, .1, .9), bar(.1, .95, 0, .2), bar(.1, .95, .8, 1), bar(.7, 1, .62, .88), bar(.7, 1, .12, .34)], O: [bar(0, .3, .1, .9), bar(.7, 1, .1, .9), bar(.12, .88, 0, .2), bar(.12, .88, .8, 1)],
      L: [bar(.1, .4, 0, 1), bar(0, .55, .87, 1), bar(0, 1, 0, .17), bar(.78, 1, 0, .38)], R: [bar(.08, .36, 0, 1), bar(0, .8, .83, 1), bar(.3, .8, .42, .58), bar(.66, .95, .5, .92), [[.42, .5], [.7, .5], [1, 0], [.7, 0]], bar(0, .46, 0, .13)],
      A: [[[.08, 0], [.34, 0], [.6, 1], [.4, 1]], [[.66, 0], [.94, 0], [.62, 1], [.38, 1]], bar(.25, .75, .24, .4), bar(0, .4, 0, .12), bar(.6, 1, 0, .12)], D: [bar(.08, .36, 0, 1), bar(0, .8, .83, 1), bar(0, .8, 0, .17), bar(.7, .98, .1, .9)],
      B: [bar(.08, .36, 0, 1), bar(0, .82, .83, 1), bar(.3, .85, .43, .58), bar(0, .82, 0, .17), bar(.68, .94, .55, .92), bar(.7, 1, .08, .48)], E: [bar(.08, .36, 0, 1), bar(0, .96, .83, 1), bar(.3, .72, .43, .58), bar(0, 1, 0, .17), bar(.76, .98, .64, 1), bar(.78, 1, 0, .36)] };
    function letter(ch, c, d, z, w, h, L) { var n = V(d[1], -d[0]), o = V(0, 0); (GL[ch] || []).forEach(function (g, m) { poly(g.map(function (q) { var t = (q[0] - .5) * w; return [c[0] + d[0] * t + d[1] * .01 * m, c[1] + d[1] * t - d[0] * .01 * m, z + q[1] * h]; }), L, { toward: [n[0] - o[0], n[1] - o[1], 0] }); }); }
    function back(ch, c, d, z, w, h) { var n = V(d[1], -d[0]), o = V(0, 0); (GL[ch] || []).forEach(function (g) { poly(g.map(function (q) { var t = (q[0] - .5) * w; return [c[0] + d[0] * t, c[1] + d[1] * t, z + q[1] * h]; }), RED2, { toward: [o[0] - n[0], o[1] - n[1], 0] }); }); }
    var TX = ' COLORADO BELLE ';
    [1, -1].forEach(function (e) { var B0 = -41.6, CW = 66.6 / 16, sP = 28.6; box(Math.min(e * 27.5, e * sP), Math.max(e * 27.5, e * sP), B0, B0 + 66.6, 6.9, 11.2, WHITE, WHITE2); cap([[e * 27.5, B0], [e * sP, B0], [e * sP, B0 + 66.6], [e * 27.5, B0 + 66.6]], 6.9, WHITE2, true);
      for (k = 0; k <= 16; k++) { var u = B0 + k * CW, deep = k < 3 && k !== 2 || k > 9 || k === 2 || k === 9; var a = V(e * (sP + .1), u); R.box(a[0], a[1], (deep ? -.3 : 6.8) + DZ, .55, .5, deep ? 11.6 : 4.5, EAST, GOLD, GOLD); }
      for (k = 0; k < 16; k++) { u = B0 + (k + .5) * CW; if (TX[e > 0 ? k : 15 - k] !== ' ') { var ch = TX[e > 0 ? k : 15 - k]; letter(ch, [e * (sP + .1), u + .12], [0, e], 7.3, 2.75, 3.3, RED2); letter(ch, [e * (sP + .22), u], [0, e], 7.45, 2.6, 3.2, RED); }
        if (k > 9) face(e, 27.75, B0 + k * CW, B0 + (k + 1) * CW, e > 0 ? 3 : 0, 6.9, e > 0 ? DARK : RED); } });

    /* ---- the white cabin block: three rows of windows with red shutters, scalloped top edge ---- */
    var CB = [[-10.2, -50.7], [9.3, -50.7], [9.3, 73], [5.4, 75.6], [-6.2, 75.6], [-10.2, 73]], ZC = 27.5; wall(CB, 16, ZC, WHITE); cap(CB, ZC - .3, ROOF);
    var cb = K.offset(K.orient(vs(CB), true), -.08); wallX(cb, 26.5, 26.85, RED);
    for (i = 0; i < 6; i++) { var A = cb[i], B = cb[(i + 1) % 6], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(l / 1.7), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; for (k = 0; k < n; k++) { var t0 = l * k / n, t1 = l * (k + 1) / n; R.facePoly([[[A[0] + d[0] * t0, A[1] + d[1] * t0], ZC - .3 + DZ], [[A[0] + d[0] * t1, A[1] + d[1] * t1], ZC - .3 + DZ], [[A[0] + d[0] * (t0 + t1) / 2, A[1] + d[1] * (t0 + t1) / 2], ZC + .55 + DZ]], WHITE, { toward: [d[1], -d[0], 0] }); } }
    [1, -1].forEach(function (e) { var s = e > 0 ? 9.3 : 10.2; for (k = 0; k < 28; k++) { u = -48.1 + k * 4.29; if (u > -34.6 && u < -26.6) continue; for (i = 0; i < 3; i++) { var z = 25.2 - 3.05 * i; face(e, s + .06, u - 1.25, u + 1.25, z - .75, z + .75, RED); face(e, s + .1, u - .72, u + .72, z - .75, z + .75, PANE); } } });
    for (i = 0; i < 3; i++) { [-6.5, 6].forEach(function (s) { strip([[s - 1, -50.8], [s + 1, -50.8]], 24.5 - 3.05 * i, 25.9 - 3.05 * i, PANE); }); }
    // the bow end of the cabin: its name, two balconies below
    'COLORADO BELLE'.split('').forEach(function (c, m) { letter(c, [4.9 - m * .8 - .4, 75.75], [-1, 0], 24.4, .7, 1.4, RED); });
    [20.6, 17.5].forEach(function (z) { strip([[5.2, 75.7], [-6, 75.7]], z, z + 2.4, RED2); var b = [[9.9, 72.4], [9.9, 73.6], [5.8, 77], [-6.6, 77], [-10.8, 73.6], [-10.8, 72.4]]; strip(b, z - .4, z, WHITE); strip(b, z, z + 1.1, RAIL); cap(b, z - .4, WHITE2, true); cap(b, z, WHITE2); });
    // the red stair tower at the stern end, the two white lift towers, the lookout house
    box(-10.6, -3.6, -54.2, -48.6, 16, 29.8, RED, ROOF); wall([[-10.9, -54.5], [-3.3, -54.5], [-3.3, -48.3], [-10.9, -48.3]], 29.4, 30.6, WHITE); cap([[-10.9, -54.5], [-3.3, -54.5], [-3.3, -48.3], [-10.9, -48.3]], 30.3, ROOF);
    [[4.4, 10.6], [-11.6, -5]].forEach(function (s) { box(s[0], s[1], -34.2, -27.2, 16, 32.4, WHITE, ROOF); var r = [[s[0] - .6, -34.8], [s[1] + .6, -34.8], [s[1] + .6, -26.6], [s[0] - .6, -26.6]]; wall(r, 32.3, 33.3, WHITE); cap(r, 32.3, WHITE2, true); cap(r, 33.3, ROOF); });
    box(-5.8, 5.4, 28.6, 40.2, 27.2, 30.2, RED, ROOF); [[1, 5.5], [-1, 5.9]].forEach(function (q) { face(q[0], q[1], 29.4, 39.4, 28.2, 29.9, PANE); }); strip([[4.6, 40.3], [-5, 40.3]], 28.2, 29.9, PANE); strip([[-5, 28.5], [4.6, 28.5]], 28.2, 29.9, PANE);
    (function () { var r = [[-7.4, 27], [7, 27], [7, 41.8], [-7.4, 41.8]]; wall(r, 30.1, 31.2, WHITE); cap(r, 30.1, WHITE2, true); cap(r, 31.2, ROOF); })();

    /* ---- four funnels: two tall ones with gold crowns, joined by three bars; two thin ones ---- */
    [1, -1].forEach(function (e) { var a = V(e * 13.7, 52.5), z = DZ; R.cyl(a[0], a[1], 1.75, 15.5 + z, 57 + z, 14, NAVY); for (k = 0; k < 9; k++) R.cyl(a[0], a[1], 1.84, 20 + 4.1 * k + z, 20.25 + 4.1 * k + z, 14, GOLD);
      R.lathe(a[0], a[1], [[1.9, 56 + z], [2.1, 57.4 + z], [2.9, 58.7 + z], [3.15, 59.2 + z], [2.9, 59.8 + z], [1.9, 59.9 + z]], 14, GOLD);
      for (k = 0; k < 6; k++) { var t = k * Math.PI / 3 + .3, p = function (r, w, h) { return [[a[0] + Math.cos(t + w) * r, a[1] + Math.sin(t + w) * r], h + z]; }; R.facePoly([p(2, -.42, 59.7), p(2, .42, 59.7), p(2.5, 0, 64.2)], GOLD, { asGiven: true }); R.facePoly([p(2.5, 0, 64.2), p(2, .42, 59.7), p(2, -.42, 59.7)], GOLD, { asGiven: true }); }
      a = V(e * 18.6, 7.6); R.cyl(a[0], a[1], 1.05, 20 + z, 48.6 + z, 10, BLACK); for (k = 0; k < 6; k++) R.cyl(a[0], a[1], 1.13, 24 + 4.3 * k + z, 24.2 + 4.3 * k + z, 10, GOLD); R.lathe(a[0], a[1], [[1.1, 48.3 + z], [1.3, 49.2 + z], [1.85, 49.8 + z], [1.85, 50.2 + z], [.1, 50.2 + z]], 10, GOLD);
      // spars, flagpoles
      R.member(V(e * 21.5, 48.5).concat(16.5 + z), V(e * 20, 70).concat(30.5 + z), .3, .3, POLE);
      [[27.2, -36.6, 11.7, 30], [27, 25.6, 11.7, 32], [27.2, -1.6, 11.7, 31], [19, -62.4, 16.4, 31], [8.4, 74, 27, 36]].forEach(function (q) { var b = V(e * q[0], q[1]); R.lathe(b[0], b[1], [[.17, q[2] + z], [.08, q[3] + z]], 4, POLE); }); });
    [36.7, 44.9, 53.2].forEach(function (z) { R.member(V(-12, 52.5).concat(z + DZ), V(12, 52.5).concat(z + DZ), .26, .26, BLACK); [-6, 0, 6].forEach(function (s) { [1, -1].forEach(function (e) { var f = { toward: (function () { var p = V(0, e), o = V(0, 0); return [p[0] - o[0], p[1] - o[1], 0]; })() }, u = 52.5 + e * .18; poly([[s - .14, u, z - 1.5], [s + .14, u, z - 1.5], [s + .14, u, z + 1.5], [s - .14, u, z + 1.5]], GOLD, f); poly([[s, u, z - .8], [s + .8, u, z], [s, u, z + .8], [s - .8, u, z]], GOLD, f); }); }); });
    // the red name standing on the roof edge round the stern
    (function () { var tx = 'COLORADO BELLE', c0 = [0, -40.6]; tx.split('').forEach(function (c, m) { var t = -Math.PI / 2 + (m - 6.5) * .072, d = [-Math.sin(t), Math.cos(t)], p = [c0[0] + Math.cos(t) * 31, c0[1] + Math.sin(t) * 31]; letter(c, p, d, 16.7, 1.9, 2.5, RED); back(c, p, d, 16.7, 1.9, 2.5); }); })();
    // plant on the roofs
    [[-14, -44, 3, 2.4], [16, -46, 2.6, 2.6], [15, 34, 3, 2], [-15, 66, 3, 2], [15, 70, 4, 2.4], [-17, 82, 3, 2], [8, 84, 3, 2]].forEach(function (q) { box(q[0], q[0] + q[2], q[1], q[1] + q[3], 15.9, 17.4, UNIT, UNIT); });
    [[-4, -20], [2, -8], [-3, 14], [2, 54]].forEach(function (q) { box(q[0], q[0] + 2.6, q[1], q[1] + 3.6, 27.1, 28.5, UNIT, UNIT); });

    var r = R.finish();
    // the map's own shapes give way inside this outline only
    r.masks = [[[-16.3, 87.6], [-32.3, -23.4], [-33.2, -44.4], [-28.4, -57.5], [-20.2, -68.2], [-10.1, -71.6], [2.5, -69.2], [11.2, -64.3], [15.5, -59], [19.8, -49.2], [27.1, 22.3], [23.7, 26.2], [29, 85.6], [19.8, 91.5], [-2.4, 94.4], [-14.9, 92.4]]];
    return r;
  }
});
})();
