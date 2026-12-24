/* Landmark: the Nevada State Museum at the Springs Preserve, 89107: the long curved tan wall that ends in a glass corner tower, the low rust-colored canopy over the entrance, the row of dark windows under a slatted shade, the small block with four square openings, and the orange-brown ring of the round drum above the roof.
   Sources, every figure and its error: models/notes-zip-w32.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Fronts: one picture in a city planning paper (Nevada State Museum, grants of 2011 to 2024), measured by us with a camera fitted to the outline; the picture itself is not kept in the project.
   - It shows the south side only. The west, north and east sides are shown by no picture: plain tan walls. What stands on the roof is assumed.
   - The floor stands level; the land falls from west to east, so the walls go down into it (drape: false). */
(function () {
'use strict';
VDMModels.define('L-nv-state-museum', {
  name: 'Nevada State Museum',
  category: 'Tourism',
  lng: -115.190246, lat: 36.172209,
  clear: 0, rot: 0, drape: false,
  note: 'The south side after one picture in a city planning paper, measured by us: the curved wall with its glass corner tower, the entrance canopy, the window row under its shade, the drum with its orange-brown ring. The other sides are plain and the roof boxes assumed: no picture shows them. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#97795f', glass: '#1f3232', coat: .3, light: '#ffe2b8' } });
    var P = R.L.paint, i, j;
    var TAN = P('#957a62', .01), TAN2 = P('#8a7059', .01), TAN3 = P('#a08268', .01), PLINTH = P('#8f7667', .01), COPE = P('#7c6a58', .01), JOINT = P('#7d6753', .01), ORANGE = P('#ac5c22', .02), ORIM = P('#b9743c', .01);
    var GL = P('#1d3534', .03), GL2 = P('#27474a', .03), GL3 = P('#345c5e', .03), WARM = R.L.light('#ffdca8', .3), FR = P('#1f1b19', .01), SLAT = P('#5a3a2a', .01), RUST = P('#7a4a30', .02), RUSTD = P('#4d3022', .01);
    var CONC = P('#80807d', .01), CONCD = P('#6d6c69', .01), PAVE = R.L.paving('#8f7d70', 2.4), BRICK = R.L.brick('#74503f'), DARK = P('#241f1c', .005), UNIT = P('#6e6f6a', .01), UNITT = P('#83827b', .01), RAIL = P('#2a2523', .01);
    var ROOF = R.L.roof(.33, 0, 0, 0);
    /* Places are meters east and north of the week's zero point; the model's point is the middle of the outline. Heights count from the museum's floor; F lifts them to the model's point. */
    var OX = -94, OY = 112, F = 1.4, G = -5;
    function X(p) { return [p[0] - OX, p[1] - OY]; }
    function XA(a) { return a.map(X); }
    function wall(a, z0, z1, L) { R.walls(XA(a), z0 + F, z1 + F, L, F, 0, true); }          // solid to the left of travel, faces right
    function ringWall(a, z0, z1, L) { R.walls(K.orient(XA(a), true), z0 + F, z1 + F, L, F); }
    function cap(a, z, L, down) { if (down) R.cap(K.orient(XA(a), true), [], z + F, L, true); else R.cap(K.orient(XA(a), true), [], z + F, L); }
    function roof(a, z, L) { R.asRoof(function () { cap(a, z, L); }); }
    function face(pts, L, to) { R.facePoly(pts.map(function (p) { return [X(p), p[2] + F]; }), L, { toward: to }); }
    function block(a, z0, z1, L, top, under) { ringWall(a, z0, z1, L); cap(a, z1, top || L); if (under) cap(a, z0, under, true); }
    function bar(a, b, w, h, L) { R.member([a[0] - OX, a[1] - OY, a[2] + F], [b[0] - OX, b[1] - OY, b[2] + F], w, h || w, L); }
    // a smooth line through the points a, n steps between two of them
    function curve(a, n) { var o = [], s, k, m = a.length; for (s = 0; s + 1 < m; s++) { var p0 = a[Math.max(0, s - 1)], p1 = a[s], p2 = a[s + 1], p3 = a[Math.min(m - 1, s + 2)]; for (k = 0; k < n; k++) { var t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(function (c) { return .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3); })); } } o.push(a[m - 1]); return o; }
    // a line by its length: at(s, out) gives the point s meters along it, out meters to its right
    function path(a) { var L = [0], q; for (q = 1; q < a.length; q++) L.push(L[q - 1] + Math.hypot(a[q][0] - a[q - 1][0], a[q][1] - a[q - 1][1])); return { len: L[L.length - 1], at: function (s, out) { var k = 1; while (k < a.length - 1 && L[k] < s) k++; var u = a[k - 1], v = a[k], d = L[k] - L[k - 1] || 1, t = (s - L[k - 1]) / d, ex = (v[0] - u[0]) / d, ey = (v[1] - u[1]) / d; return [u[0] + (v[0] - u[0]) * t + ey * (out || 0), u[1] + (v[1] - u[1]) * t - ex * (out || 0)]; } }; }
    function on(pa, s0, s1, z0, z1, n, L) { var m = Math.max(1, Math.round((s1 - s0) / 3.4)), o = [], q; for (q = 0; q <= m; q++) o.push(pa.at(s0 + (s1 - s0) * q / m, n)); wall(o, z0, z1, L); }

    /* 1. the outline: tip under the glass tower, the window wall, the east part, the north edge, the long west curve back to the tip */
    var TIP = [-104.5, 65.4], TW = 11, HW = 9.1, HE = 8.4, HC = 9.5;
    var court = [TIP, [-104.5, 69.2], [-107.3, 72.5], [-111.2, 80], [-111.8, 87.6]];
    var win = curve([[-111.8, 87.6], [-104.2, 88.05], [-96.4, 89.2], [-88, 91.2], [-80, 93.8]], 3), WP = path(win);
    var eastA = [[-80, 93.8], [-80, 96.2], [-75.1, 96.2], [-74.3, 95.4], [-73.6, 144.6], [-79, 150]], northA = [[-79, 150], [-83.8, 154.8]];
    var westN = curve([[-83.8, 154.8], [-94.4, 150], [-101.7, 144.7], [-109.4, 138], [-116.1, 130.3]], 2), westM = curve([[-118.1, 132.2], [-125.8, 121.7], [-130.1, 111.1], [-132, 101.5], [-131.3, 91], [-127.7, 81.6], [-120.9, 74.9], [-112.7, 69], TIP], 4), MP = path(westM);
    var main = win.concat([[-80, 96.2]], northA, westN, westM.slice(0, -1), court.slice(0, 4)), east = eastA.slice(1);
    roof(main, 8.4, ROOF); roof(east, 7.7, R.L.roof(.334, 0, 0, 0));
    wall([[-80, 96.2], [-79, 150]], 7.7, HW, TAN2);
    wall(win, G, HW, TAN3); wall([[-80, 93.8], [-80, 96.2]], G, HW, TAN); wall(eastA.slice(1), G, HE, TAN); wall(northA.concat(westN.slice(1)), G, HW, TAN); wall([[-116.1, 130.3], [-118.1, 132.2]], G, HW, TAN);
    // the far side of the parapets, seen from the air
    function inner(a, z0, z1, d) { var q = path(a), o = [], k, n = a.length; for (k = 0; k < n; k++) { var A = a[Math.max(0, k - 1)], B = a[Math.min(n - 1, k + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; o.push([a[k][0] - (B[1] - A[1]) / l * d, a[k][1] + (B[0] - A[0]) / l * d]); }
      wall(o.slice().reverse(), z0, z1, TAN2); R.asRoof(function () { for (k = 0; k + 1 < n; k++) face([[a[k][0], a[k][1], z1], [a[k + 1][0], a[k + 1][1], z1], [o[k + 1][0], o[k + 1][1], z1], [o[k][0], o[k][1], z1]], COPE, [0, 0, 1]); }); return q; }
    inner(win, 8.4, HW, .45); inner(eastA.slice(1), 7.7, HE, .45); inner(northA.concat(westN.slice(1)), 8.4, HW, .45);

    /* 2. the long curved wall: it rises from the west to the tip; the entrance is cut into it */
    var E0 = MP.len - 16.2, E1 = MP.len - 6, ET = 6.3, NW = westM.length;
    function topAt(s) { var t = Math.max(0, (s - (MP.len - 32)) / 32); return HC + (TW - HC) * t * t; }
    function sweep(s0, s1, z0) { var m = Math.max(2, Math.round((s1 - s0) / 3.2)), q; for (q = 0; q < m; q++) { var a = s0 + (s1 - s0) * q / m, b = s0 + (s1 - s0) * (q + 1) / m, A = MP.at(a, 0), B = MP.at(b, 0), C = MP.at(a, -.5), D = MP.at(b, -.5), ta = topAt(a), tb = topAt(b), nx = B[1] - A[1], ny = A[0] - B[0];
      face([[A[0], A[1], z0], [B[0], B[1], z0], [B[0], B[1], tb], [A[0], A[1], ta]], TAN3, [nx, ny, 0]); face([[C[0], C[1], 8.3], [D[0], D[1], 8.3], [D[0], D[1], tb], [C[0], C[1], ta]], TAN2, [-nx, -ny, 0]);
      face([[A[0], A[1], ta], [B[0], B[1], tb], [D[0], D[1], tb], [C[0], C[1], ta]], COPE, [0, 0, 1]); } }
    sweep(0, E0, G); sweep(E0, E1, ET); sweep(E1, MP.len - 1.4, G);
    [[MP.len - 30, 0], [MP.len - 42, 0]].forEach(function (q) { on(MP, q[0], q[0] + .08, 0, HC - .1, .03, JOINT); });
    // the entrance: a dark hall behind the wall, a glass box at its left end
    var e0 = MP.at(E0, 0), e1 = MP.at(E1, 0), i0 = MP.at(E0, -5), i1 = MP.at(E1, -5);
    wall([i0, i1], 0, ET, DARK); wall([e0, i0], 0, ET, TAN2); wall([i1, e1], 0, ET, TAN2); cap([e0, e1, i1, i0], ET, SLAT, true); cap([e0, e1, i1, i0], .03, PAVE);
    function panes(pa, s0, s1, z0, z1, n, cols, rows, lit) { var q, w; for (q = 0; q < cols; q++) for (w = 0; w < rows; w++) { var h = (q * 5 + w * 3) % 7, a = s0 + (s1 - s0) * q / cols, b = s0 + (s1 - s0) * (q + 1) / cols, c = z0 + (z1 - z0) * w / rows, d = z0 + (z1 - z0) * (w + 1) / rows; wall([pa.at(a + .05, n), pa.at(b - .05, n)], c + .05, d - .05, lit && h === 3 && w < 2 ? WARM : h < 2 ? GL3 : h < 5 ? GL2 : GL); } wall([pa.at(s0, n - .03), pa.at(s1, n - .03)], z0, z1, FR); }
    panes(MP, E0 + .2, E0 + 3.6, 0, 5.2, -.4, 3, 5, true); panes(path([MP.at(E0 + 3.6, -.4), MP.at(E0 + 3.6, -4.8)]), 0, 4.4, 0, 5.2, 0, 3, 5, true); panes(path([i0, i1]), 3.8, 9.8, 0, 4.6, .1, 4, 3, true);
    // the canopy: thin curved rust-colored panels on dark ribs, one post at its outer corner
    function cz(t) { return 5.45 + .8 * (1 - t) * (1 - t); }
    function cp(s, t) { var p = MP.at(E0 + .5 + 9.3 * s, -1.4 + 5.9 * t); return [p[0] - OX, p[1] - OY, cz(t) + F + .16 * Math.abs(Math.sin(s * Math.PI * 4))]; }
    R.surface(cp, 8, 3, RUST, { both: true });
    for (i = 0; i <= 4; i++) { var ca = cp(i / 4, 0), cm = cp(i / 4, .45), cb = cp(i / 4, 1); R.member([ca[0], ca[1], ca[2] - .1], [cm[0], cm[1], cm[2] - .1], .12, .2, RUSTD); R.member([cm[0], cm[1], cm[2] - .1], [cb[0], cb[1], cb[2] - .1], .12, .2, RUSTD); }
    [.06, .94].forEach(function (s) { var p = cp(s, .9); R.member([p[0], p[1], G + F], [p[0], p[1], p[2] - .1], .16, .16, FR); });

    /* 3. the glass corner tower at the tip, eight rows of glass, on its plain base */
    var LP = path([MP.at(MP.len - 1.45, 0), TIP]), RP = path([TIP, [-104.5, 68.45]]), Z0 = 3.25, Z1 = 10.55;
    wall([MP.at(MP.len - 1.45, 0), TIP, [-104.5, 69.2]], Z1, TW, TAN3); wall([[-104.5, 68.4], [-104.5, 69.2]], G, Z1, TAN3);
    for (i = 0; i < 8; i++) { var za = Z0 + (Z1 - Z0) * i / 8, zb = Z0 + (Z1 - Z0) * (i + 1) / 8; on(LP, .06, LP.len, za + .05, zb - .05, 0, i % 3 ? GL2 : GL3); wall([RP.at(0, 0), RP.at(1.9, 0)], za + .05, zb - .05, i % 2 ? GL : GL2); wall([RP.at(1.98, 0), RP.at(2.95, 0)], za + .05, zb - .05, i % 2 ? GL2 : GL3); }
    wall([MP.at(MP.len - 1.45, -.06), [-104.56, 65.42], [-104.56, 68.45]], Z0, Z1, FR);
    for (i = 0; i <= 8; i++) { za = Z0 + (Z1 - Z0) * i / 8; bar([MP.at(MP.len - 1.5, .1)[0], MP.at(MP.len - 1.5, .1)[1], za], [-104.35, 65.3, za], .3, .07, FR); bar([-104.4, 65.3, za], [-104.4, 68.8, za], .35, .07, FR); }
    bar([-104.5, 65.38, Z0], [-104.5, 65.38, Z1], .1, .1, FR);
    block([[-104.15, 65], [-104.15, 69.2], [-107, 69.6], MP.at(MP.len - 6, -.2), MP.at(MP.len - 6, .35), MP.at(MP.len - 3, .35)], G, 3.2, PLINTH, COPE);
    block([MP.at(MP.len - 1.55, .14), [-104.38, 65.2], [-104.38, 68.6], [-105.4, 68.6], MP.at(MP.len - 1.55, -.6)], TW - .02, TW + .16, COPE, COPE, COPE);
    wall([[-104.5, 69.2], [-107.3, 72.5], [-111.2, 80], [-111.8, 87.6]], G, HW, TAN); wall([[-105, 69.2], [-105, 66.2], MP.at(MP.len - 1.6, -.5)], 8.4, TW, TAN2);
    // the door from the terrace beside the tower
    var DP = path([[-111.2, 80], [-111.8, 87.6]]); panes(DP, 3.6, 7.2, 0, 2.9, .05, 3, 1, true);

    /* 4. the window wall: windows with their dark cross bars, the slatted shade on struts */
    [[.05, 3.1], [4, 7.2], [8.2, 11.5], [12.5, 15.9], [16.8, 20.1], [25.6, 28.8], [29.8, 32]].forEach(function (q, k) { var b = WP.at(q[0], .03), c = WP.at(q[1], .03); wall([b, c], .8, 4.1, FR);
      for (j = 0; j < 4; j++) { var z = .86 + j * .81; wall([WP.at(q[0] + .06, .06), WP.at(q[1] - .06, .06)], z, z + .73, k === 2 && j === 1 || k === 6 && j === 2 ? WARM : j === 1 ? GL3 : (k + j) % 3 ? GL : GL2); } });
    var SZ = 6.05, seg = 9;
    for (j = 0; j < 5; j++) for (i = 0; i < seg; i++) { var sa = -.0 + 33.6 * i / seg, sb = 33.6 * (i + 1) / seg, A = WP.at(Math.min(sa, 32.5), .5 + j * .5), B = WP.at(Math.min(sb, 32.5), .5 + j * .5); if (i === seg - 1) B = [B[0] + 1.2, B[1] + .35]; face([[A[0], A[1], SZ], [B[0], B[1], SZ], [B[0] + .06, B[1] - .24, SZ], [A[0] + .06, A[1] - .24, SZ]], SLAT, [0, 0, 1]); face([[A[0], A[1], SZ - .06], [B[0], B[1], SZ - .06], [B[0] + .06, B[1] - .24, SZ - .06], [A[0] + .06, A[1] - .24, SZ - .06]], RUSTD, [0, 0, -1]); }
    for (i = 0; i < seg; i++) { A = WP.at(32.5 * i / seg, 2.75); B = WP.at(32.5 * (i + 1) / seg, 2.75); wall([A, B], SZ - .2, SZ + .06, SLAT); }
    for (i = 0; i < 9; i++) { var ss = 3.55 + (i > 4 ? 25.2 + (i - 5) * 1.9 - 3.55 : i * 4.2); if (ss > 32.4) continue; var w0 = WP.at(ss, .05), w1 = WP.at(ss, 2.6), wt = WP.at(ss, .05); bar([w0[0], w0[1], 3.9], [w1[0], w1[1], SZ - .1], .1, .12, SLAT); bar([wt[0], wt[1], SZ - .12], [w1[0], w1[1], SZ - .12], .1, .14, SLAT); }

    /* 5. the block with four square openings, the deck, the ramp down to the garden */
    var BK = [[-90.2, 75.5], [-86, 75.2], [-85.3, 88.9], [-85.3, 92.2], [-89.6, 91.2]], BE = path([[-86, 75.2], [-85.3, 88.9]]);
    ringWall(BK, G, 5.7, TAN3); roof(BK, 5.35, ROOF); wall([[-89.7, 91], [-89.8, 75.9], [-86.4, 75.6], [-85.7, 91.4]].reverse(), 5.35, 5.7, TAN2);
    [[2.6, 5.3], [6.2, 9.3]].forEach(function (q) { [[-.05, 1.15], [1.35, 2.6]].forEach(function (z) { on(BE, q[0], q[1], z[0], z[1], .03, DARK); on(BE, q[0], q[1], z[0] - .08, z[0], .1, COPE); }); });
    var deck = [[-119.5, 71.5], [-117, 66], [-109.5, 60.5], [-101, 59], [-96, 66], [-91, 74.5], [-86, 75.5], [-85.3, 87.1], [-77.2, 88.8], [-76.4, 95.8], [-80, 95.8]].concat(win.slice().reverse(), [[-111.2, 80], [-107.3, 72.5], [-104.5, 69.2], TIP, [-112.7, 69]]);
    cap(deck, 0, PAVE); wall([[-119.5, 71.5], [-117, 66], [-109.5, 60.5], [-101, 59], [-96, 66], [-91, 74.5]], G, .02, PLINTH); wall([[-85.3, 87.1], [-77.2, 88.8], [-76.4, 95.8]], G, .02, TAN);
    function rail(a, b, z) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2)), q; [.5, 1.05].forEach(function (h) { bar([a[0], a[1], z + h], [b[0], b[1], z + h], .05, .05, RAIL); }); for (q = 0; q <= n; q++) { var x = a[0] + (b[0] - a[0]) * q / n, y = a[1] + (b[1] - a[1]) * q / n; bar([x, y, z], [x, y, z + 1.05], .05, .05, RAIL); } }
    rail([-83, 87.6], [-77.3, 88.9], 0); rail([-77.3, 88.9], [-76.6, 95.4], 0); rail([-100.6, 59.6], [-96.3, 66], 0); rail([-96.3, 66], [-91.2, 74.4], 0);
    // the ramp: two pale walls, falling toward the garden
    (function () { var a = [-83.9, 87.2], b = [-75.9, 60], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / l, ey = (b[1] - a[1]) / l, nx = -ey, ny = ex, zb = -2.75, w = 1.25;
      function pt(s, o, z) { return [a[0] + ex * s * l + nx * o, a[1] + ey * s * l + ny * o, z]; }
      face([pt(0, -w, 0), pt(1, -w, zb), pt(1, w, zb), pt(0, w, 0)], PAVE, [0, 0, 1]);
      [-1, 1].forEach(function (s) { var o0 = s * w, o1 = s * (w + .3); [[o0, -s], [o1, s]].forEach(function (q) { face([pt(0, q[0], G), pt(1, q[0], G), pt(1, q[0], zb + .95), pt(0, q[0], .95)], CONC, [nx * q[1], ny * q[1], 0]); }); face([pt(0, o0, .95), pt(1, o0, zb + .95), pt(1, o1, zb + .95), pt(0, o1, .95)], CONC, [0, 0, 1]); face([pt(1, o0, G), pt(1, o1, G), pt(1, o1, zb + .95), pt(1, o0, zb + .95)], CONC, [ex, ey, 0]); }); })();

    // low desert shrubs on the bank below the terrace, as the picture shows them; their places are assumed
    var LF = [R.L.leaf('#4b5431', .1), R.L.leaf('#6a6334', .1), R.L.leaf('#3f4b2c', .1)];
    [[-113, 60.5], [-110, 58.4], [-107, 58.2], [-104, 57], [-101, 56.6], [-98.6, 58.6], [-97.2, 61.6], [-95, 62], [-93.6, 65.4], [-93.8, 68.6], [-91.2, 69.4], [-90.2, 72.2], [-88, 70.6], [-87.6, 73.2], [-79.2, 80.6], [-79.6, 84.2], [-77.6, 85.6], [-75.6, 88.4], [-84, 74], [-75.4, 71]].forEach(function (p, k) { var s = .7 + (k * 7 % 5) * .14, z = -1.55 - Math.max(0, p[0] + 100) * .055; R.lathe(p[0] - OX, p[1] - OY, [[s * .6, z - .5 + F], [s, z + s * .5 + F], [s * .55, z + s * 1.05 + F], [.05, z + s * 1.25 + F]], 7, LF[k % 3], k * 1.7); });

    /* 6. the glass strip and the low brick terrace with its frame at the east end */
    var GP = path([[-80, 96.2], [-75.1, 96.2], [-73.2, 94.3]]);
    wall([[-77.7, 96.14], [-75.1, 96.14]], -1.6, 6.3, FR); for (i = 0; i < 9; i++) wall([[-77.6, 96.08], [-75.2, 96.08]], -1.5 + i * .87, -.72 + i * .87, i === 5 ? WARM : i % 2 ? GL2 : GL);
    // the brick terrace beside it; beyond its corner the picture shows nothing above eye height, so the rest is drawn low
    var ter = [[-74.3, 95.4], [-73.2, 94.3], [-68.8, 98.8], [-71.4, 106.6], [-74, 106.6]], low = [[-74, 106.6], [-71.4, 106.6], [-68.8, 98.8], [-46.7, 121.7], [-50.1, 127.9], [-53.9, 132.7], [-58.7, 129.3], [-65, 135.6], [-62.6, 137.5], [-68.4, 143.3], [-70.3, 141.4], [-73.6, 144.6]];
    wall(ter.slice(1), G, 1.7, BRICK); wall([[-73.9, 106.2], [-71.7, 106.2], [-69.25, 98.95], [-73, 95.1]], .6, 1.7, BRICK); R.asRoof(function () { cap(ter, .6, R.L.paving('#80776d', 2.4)); });
    wall(low.slice(2), G - 1, -.3, BRICK); wall([[-73.4, 143.8], [-70.3, 140.8], [-68.4, 142.7], [-63.2, 137.5], [-65.6, 135.6], [-58.7, 128.7], [-54, 132], [-50.6, 127.6], [-47.3, 121.8], [-69, 99.4]], -.9, -.3, BRICK); R.asRoof(function () { cap(low, -.9, R.L.paving('#80776d', 2.4)); });
    block([[-70.9, 96.8], [-69.9, 97.8], [-70.5, 98.4], [-71.5, 97.4]], G, 5.9, TAN3, COPE); block([[-73.9, 95.3], [-73.2, 94.6], [-70.3, 97.5], [-71, 98.2]], 4.9, 5.9, TAN, COPE, TAN2);
    rail([-73, 94.8], [-69, 98.8], 1.55); rail([-69, 98.8], [-71.5, 106.3], 1.55);
    for (i = 0; i < 7; i++) { var t = (i + .5) / 7; bar([-73.6 + 2.8 * t, 95.4 + 2.8 * t, 5.2], [-74 + 1.6 * t, 99.6 + 2.6 * t, 4.3], .14, .3, SLAT); }

    /* 7. the drum above the roof: tan below, the flaring orange-brown ring above */
    var DX = -109.8 - OX, DY = 107 - OY;
    R.lathe(DX, DY, [[13.6, 8.3 + F], [13.6, 11.7 + F]], 40, TAN3); R.lathe(DX, DY, [[13.85, 11.5 + F], [14.5, 13.4 + F]], 40, ORANGE); R.lathe(DX, DY, [[13.6, 11.5 + F], [13.85, 11.5 + F]], 40, COPE);
    R.asRoof(function () { R.lathe(DX, DY, [[14.5, 13.4 + F], [14.1, 13.4 + F]], 40, ORIM); R.lathe(DX, DY, [[14.1, 13.4 + F], [13.9, 12.6 + F]], 40, P('#7f4a24', .01)); var c = []; for (i = 0; i < 40; i++) c.push([DX + 13.9 * Math.cos(i * Math.PI / 20), DY + 13.9 * Math.sin(i * Math.PI / 20)]); R.cap(c, [], 12.6 + F, R.L.roof(.334, 0, 0, 0)); });

    /* 8. boxes on the roof: assumed, no picture shows them */
    [[-88, 122, 5, 2.4, 1.8], [-92, 134, 6.5, 2.6, 2], [-86, 104, 3, 2.2, 1.4], [-104, 128, 3, 2.2, 1.4], [-76.6, 128, 3, 2.2, 1.4]].forEach(function (q) { R.asRoof(function () { R.box(q[0] - OX, q[1] - OY, (q[0] > -79 ? 7.7 : 8.4) + F, q[2], q[3], q[4], .75, UNIT, UNITT); }); });

    var res = R.finish();
    // a small box on the middle of the map's own block: it goes, the ground stays
    res.masks = [[-7.4, -4.7, 5.6, 3.8]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; });
    // no trees of the map's own inside the walls, on the terrace, the ramp and under the canopy
    res.plants = [K.orient(XA([[-124, 72], [-118, 63], [-109, 58], [-99, 56.5], [-79, 57], [-73, 58.5], [-73, 92], [-45, 121.5], [-49, 130], [-54, 135], [-61, 138], [-68.5, 146], [-83.5, 157], [-104, 146], [-118.5, 135], [-128, 123], [-134, 108], [-134, 88], [-129.5, 79]]), true)];
    return res;
  }
});
})();
