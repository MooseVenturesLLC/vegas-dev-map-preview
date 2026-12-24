/* Landmark: the ice hall of Water Street, Henderson, 89015 (America First Center, opened in November 2020 under another name): the copper band that frames the corner and slants down to the ground, the silver ribbed tower, two bands of dark glass, white ribbed panels, the long concrete side, the corner stairs, and the south entrance with its bridge, stair and two steel hockey sticks.
   Sources, every figure and its error: models/notes-zip-w31.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Fronts: three makers' pictures (files of December 2022 and August 2023), measured by us with cameras fitted together; the pictures themselves are not kept in the project.
   - The two back sides, the far half of the long sides and the roof are shown by no picture: plain, and the machines on the roof are assumed.
   - Our map's land falls less here than the real street does: the building stands with its ground floor at one level, the corner stair has fewer steps than the real one (notes, section 5). */
(function () {
'use strict';
VDMModels.define('L-ice-hall-henderson', {
  name: 'America First Center',
  category: 'Non-Tourism',
  lng: -114.982303, lat: 36.031778,
  clear: 0, rot: 0, drape: false,
  note: 'The Water Street front, the corner with its copper band and stairs, the first part of the Atlantic Avenue side and the south entrance after pictures by the makers of its metal panels, measured by us. The two back sides are plain and the machines on the roof are assumed: no picture shows them. ' +
    'The team crests and house numbers are left off. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#8f8a82', glass: '#222a30', coat: .2, light: '#ffe2b8' } });
    var P = R.L.paint, i, j, k;
    var CU = R.L.timber('#8c4a30', true), CUD = P('#6d3a26', .01), CUT = P('#7d4330', .01), RIB = R.L.timber('#90949a', true), RIBD = P('#666a6e', .01), WHITE = P('#9b9a96', .03), WHD = P('#858481', .02), SILV = P('#8b8f93', .02), SILD = P('#6d7174', .01);
    var CONC = P('#857c73', .01), JOINT = P('#5d5650', .01), BELT = P('#544d49', .01), DARK = P('#3d3a39', .01), PLIN = P('#9a958d', .01), COPE = P('#76787a', .02), STEEL = P('#5f6163', .02), FRAME = P('#a3a5a6', .03), RAIL = P('#a9abab', .04);
    var STEP = P('#97928a', .02), STEPD = P('#77726b', .01), PAVE = R.L.paving('#8f8b84', 1.8), GAB = R.L.stoneBlock('#7d6057'), SOIL = P('#77583f', .01), SAND = P('#94784f', .01), INOX = P('#8d9297', .03), RUB = P('#1f1f20', .01);
    var PANE = P('#20282e', .02), PANE2 = P('#2b353b', .02), PANE3 = P('#38464a', .03), LIT = R.L.light('#ffd8a4', .3), DOORL = R.L.light('#ffdcae', .42), UNIT = P('#6e6f6a', .01), UNITT = P('#85847c', .01);
    /* Every place below is in the building's own frame, in meters: u along Water Street from the corner of Atlantic Avenue toward the south-east,
       v from Water Street into the building, along Atlantic Avenue. Heights count from the landing before the corner glass; B lifts them to the model's point. */
    var EU = [.6394, -.7689], EV = [-.7707, -.6372], B = .82, G = -2.7;
    function T(u, v) { return [u * EU[0] + v * EV[0], u * EU[1] + v * EV[1]]; }
    function V(u, v, z) { var p = T(u, v); return [p[0], p[1], z + B]; }
    function ring(a) { return K.orient(a.map(function (p) { return T(p[0], p[1]); }), true); }
    // a front: f(a, n) gives [u, v] for a meters along it and n meters out of it
    var FW = function (a, n) { return [a, -n]; }, FA = function (a, n) { return [-n, a]; }, FS = function (a, n) { return [95.7 + n, a]; };
    function dir(f) { var o = f(0, 0), q = f(0, 1), a = T(o[0], o[1]), b = T(q[0], q[1]); return [b[0] - a[0], b[1] - a[1], 0]; }
    function on(f, a, b, z0, z1, n, L) { var p = f(a, n), q = f(b, n), A = T(p[0], p[1]), C = T(q[0], q[1]), o = dir(f); if ((C[1] - A[1]) * o[0] - (C[0] - A[0]) * o[1] < 0) { var t = A; A = C; C = t; } R.walls([A, C], z0 + B, z1 + B, L, B, 0, true); }
    function face(pts, L, to) { R.facePoly(pts.map(function (p) { return [T(p[0], p[1]), p[2] + B]; }), L, { toward: to }); }
    function poly(f, pts, n, L) { face(pts.map(function (p) { var q = f(p[0], n); return [q[0], q[1], p[1]]; }), L, dir(f)); }
    function cap(a, z, L, down) { if (down) R.cap(ring(a), [], z + B, L, true); else R.asRoof(function () { R.cap(ring(a), [], z + B, L); }); }
    // an upright block on the ring a, with its top and, if under is given, its underside
    function block(a, z0, z1, L, top, under) { R.walls(ring(a), z0 + B, z1 + B, L, B); cap(a, z1, top || L); if (under) cap(a, z0, under, true); }
    function box(u0, u1, v0, v1) { return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; }
    function bar(a, b, w, h, L) { R.member(V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), w, h || w, L); }
    // a rail over points [u, v, z of the floor]: posts, top bar, wires between
    function rail(pts, h, st) { for (var q = 0; q + 1 < pts.length; q++) { var a = pts[q], b = pts[q + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / (st || 1.8))), m;
      bar([a[0], a[1], a[2] + h], [b[0], b[1], b[2] + h], .07, .06, RAIL); for (m = 0; m <= n; m++) { if (m === 0 && q) continue; var t = m / n, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t; bar([u, v, z], [u, v, z + h], .06, .06, RAIL); }
for (m = 1; m < 4; m++) bar([a[0], a[1], a[2] + h * m / 4], [b[0], b[1], b[2] + h * m / 4], .03, .03, RAIL); } }
    // a row of glass between the given uprights
    function glass(f, m, z0, z1, n, s) { for (var q = 0; q + 1 < m.length; q++) { var h = (q * 7 + s * 5) % 11; on(f, m[q], m[q + 1], z0, z1, n, h === 3 || h === 8 ? LIT : h < 2 ? PANE3 : h < 6 ? PANE2 : PANE); }
      m.forEach(function (a) { on(f, a - .04, a + .04, z0, z1, n + .05, FRAME); }); on(f, m[0], m[m.length - 1], z0, z0 + .07, n + .05, FRAME); on(f, m[0], m[m.length - 1], z1 - .07, z1, n + .05, FRAME); }
    function seams(f, a, b, z0, z1, n, st, L) { for (var q = Math.ceil((a + .1) / st); q * st < b - .1; q++) on(f, q * st - .035, q * st + .035, z0, z1, n + .045, L); }
    function lines(f, a, b, z0, z1, n, st, L, w) { for (var q = z0 + st; q < z1 - .1; q += st) on(f, a, b, q - (w || .03), q + (w || .03), n + .045, L); }
    var G1 = 7.85, G2 = 7.49, G3 = 4.63, G4 = 4.26, G5 = 2.05, ROOF = 11.75;
    function belts(f, a, b, n) { on(f, a, b, G2, G1, n + .07, BELT); on(f, a, b, G4, G3, n + .07, BELT); }

    /* 1. the hall: outline, concrete walls, roof */
    var TOP = 13.26, SID = .1, END = 95.4;
    var back = [[SID, 74.3], [23.2, 74.6], [23.2, 82.1], [53.3, 82], [53.7, 74.8], [64.3, 74.8], [64, 79], [67.1, 82.8], [76.9, 78.4], [86, 77.2], [86.1, 74.9], [END, 74.6]];
    var hall = [[SID, .3]].concat(back, [[END, .3]]), hr = ring(hall), hi = K.offset(hr, .4), LOW = 12.45;
    R.walls(back.map(function (p) { return T(p[0], p[1]); }), G + B, LOW + B, CONC, B, 0, true);
    R.asRoof(function () { R.cap(hi, [], ROOF + B, R.L.roof(.62, Math.atan2(EU[1], EU[0]), 0, 1)); R.band(hr, hi, LOW + B, LOW + B, COPE); });
    R.walls(hi.slice().reverse(), ROOF + B, LOW + B, CONC, B);
    // the raised edge of the concrete parts
    function parapet(a) { block(a, LOW - .1, TOP, CONC, COPE); }
    parapet(box(SID, SID + .4, 2.4, 74.3));
    // Atlantic Avenue: concrete, from the copper to the far corner
    poly(FA, [[2.3, TOP], [74.3, TOP], [74.3, G], [12.9, G], [12.9, 1]], -SID, CONC);
    [[3.9, 4.35, 10.5], [7.25, 7.8, 7.4]].forEach(function (q) { on(FA, q[2], 74.3, q[0], q[1], -SID + .07, BELT); });
    [10.6, 11.6].forEach(function (z) { on(FA, z < 11 ? 4.6 : 3.8, 74.3, z - .04, z + .04, -SID + .05, JOINT); });
    on(FA, 12.5, 74.3, 1, 2.4, -SID + .06, DARK);
    for (i = 0; i < 14; i++) { var jv = 6.93 + 4.84 * i; if (jv < 74) on(FA, jv - .04, jv + .04, i ? 2.4 : 8.4, TOP, -SID + .05, JOINT); }
    // south-east end behind the silver front: concrete with three pairs of windows, the rest shown by no picture
    var FE = function (a, n) { return [END + n, a]; };
    on(FE, 9.56, 74.6, G, LOW, 0, CONC); on(FE, 9.56, 74.6, G2, G1, .05, BELT); on(FE, 9.56, 74.6, G4, G3, .05, BELT);
    [10.45, 11.55].forEach(function (z) { on(FE, 9.56, 74.6, z - .04, z + .04, .05, JOINT); });
    [[15.2, 18], [19.7, 22.5], [24.15, 27]].forEach(function (w, q) { var m = [w[0], (w[0] + w[1]) / 2, w[1]]; glass(FE, m, G3, G2, .04, q); glass(FE, m, G5, G4, .04, q + 3); });

    /* 2. the corner: white ribbed panels, two bands of glass */
    var MW = [.2, 1.34, 2.58, 3.84, 5.05, 6.26, 7.48, 8.7, 9.93, 11.13, 12.33, 13.55, 14.78, 15.98, 17.21, 18.39], MA = [.19, 1.26, 2.4, 3.5, 4.7, 5.72];
    on(FW, 0, 18.9, G, 10.6, 0, WHITE); poly(FA, [[0, 13.2], [2.3, 13.2], [12.9, 1], [12.9, G], [0, G]], 0, WHITE);
    seams(FW, 0, 18.9, G1, 10.46, 0, .42, WHD); seams(FW, 0, 18.9, 0, G5, 0, .42, WHD); seams(FA, 0, 4.7, G1, 10.46, 0, .42, WHD); seams(FA, 0, 4.7, 0, G5, 0, .42, WHD); seams(FA, 5.75, 10, 1, 7, 0, .42, WHD);
    belts(FW, -.07, 18.9, 0); on(FA, -.07, 7, G2, G1, .07, BELT); on(FA, -.07, 9.6, G4, G3, .07, BELT);
    glass(FW, MW, G3, G2, .04, 1); glass(FW, MW, G5, G4, .04, 4); glass(FA, MA, G3, G2, .04, 2); glass(FA, MA, G5, G4, .04, 7);
    on(FW, 17.21, 18.39, 1, 3.15, .12, FRAME); on(FW, 17.35, 18.25, 1.1, 3.02, .16, DOORL); on(FA, 4.75, 5.8, 1, 3.15, .12, FRAME); on(FA, 4.88, 5.67, 1.1, 3.02, .16, DOORL);

    /* 3. the copper band: along Water Street from the tower, round the corner, then slanting down to the ground */
    var n = 1.025, zt = 13.45, zb = 10.46;
    function copper(f, a, b, z0, z1, m) { on(f, a, b, z0, z1, m, CU); lines(f, a, b, z0, z1, m, .43, CUD, .018); }
    copper(FW, -n, 18.9, zb, zt, n);
    poly(FA, [[-n, zt], [4.28, zt], [2.56, zb], [-n, zb]], n, CU); poly(FA, [[4.28, zt], [15.3, .7], [15.3, .3], [11.1, .3], [2.56, zb]], n, CU);
    for (i = 1; i < 30; i++) { var z = zt - i * .43, o1 = 4.28 + (zt - z) * .8645, i1 = z > zb ? -n : 2.56 + (zb - z) * .8725; on(FA, z > zb ? i1 : i1 + .05, o1 - .06, z - .018, z + .018, n + .045, CUD); }
    cap([[-n, -n], [18.9, -n], [18.9, .5], [.5, .5], [.5, 4.28], [-n, 4.28]], zt, CUT); cap([[-n, -n], [18.9, -n], [18.9, 0], [0, 0], [0, 2.56], [-n, 2.56]], zb, CUD, true);
    R.walls([T(18.9, .5), T(.5, .5), T(.5, 4.28)], ROOF + B, zt + B, CUT, B, 0, true); R.walls([T(.5, 4.28), T(.5, .5), T(18.9, .5)], ROOF + B, zt + B, CUT, B, 0, true);
    face([[-n, 4.28, zt], [.5, 4.28, zt], [.5, 15.3, .7], [-n, 15.3, .7]], CUT, [EV[0], EV[1], 1]); face([[-n, 2.56, zb], [0, 2.56, zb], [0, 11.1, .7], [-n, 11.1, .7]], CU, [-EV[0], -EV[1], -1]);
    on(function (a, m) { return [a, 15.3 + m]; }, -n, .1, .2, .7, 0, CUT);

    /* 4. the silver tower: three depths of ribs, laid flat */
    var U1 = 18.9, U2 = 28.05, W = 2.5, TT = 15.68, TV = .36, F1 = function (a, m) { return [U1 - m, a]; }, F2 = function (a, m) { return [U2 + m, a]; }, F3 = function (a, m) { return [a, TV + m]; };
    on(FW, U1, U2, G, TT, W, RIB); on(F1, -W, TV, G, TT, 0, RIB); on(F2, -W, TV, 7.4, TT, 0, RIB); on(F2, -W, -2.3, G, 7.4, 0, RIB); on(F3, U1, U2, ROOF, TT, 0, RIB); cap(box(U1, U2, -W, TV), TT - .02, COPE);
    for (i = 0, z = -1; z < TT - .15; i++) { var th = .035; on(FW, U1, U2, z - th, z + th, W + .05, RIBD); on(F1, -W, TV, z - th, z + th, .05, RIBD); if (z > 7.5 || z < -2) on(F2, -W, TV, z - th, z + th, .05, RIBD); if (z > ROOF) on(F3, U1, U2, z - th, z + th, .05, RIBD); z += .6; }
    on(F1, -1.15, -.55, 3.05, 3.55, .06, SILD);
    // its south-east side is glass: the street entrance under the balcony
    on(F2, -2.3, .05, G, 7.4, -.05, STEEL); glass(F2, [-2.3, -1.5, -.7, 0], G3, 7.3, 0, 2); glass(F2, [-2.3, -1.5, -.7, 0], 1.75, 4.1, 0, 5); [-2.2, -1.1].forEach(function (a) { on(F2, a, a + 1.02, -.6, 1.6, .04, FRAME); on(F2, a + .1, a + .92, -.5, 1.5, .09, DOORL); });

    /* 5. the balcony bay and the second piece of copper */
    var K1 = 56.66, K2 = 69.88, KW = 1.07, KT = 13.34, m1 = [], m2 = [];
    for (i = 0; i <= 22; i++) m1.push(28.6 + i * 1.22);
    on(FW, U2, K1, 1.3, 10.6, 0, WHITE); on(FW, U2, K1, G, 1.3, .05, PLIN); seams(FW, U2, K1, G1, 10.49, 0, .42, WHD); seams(FW, U2, K1, 1.3, G5, 0, .42, WHD); belts(FW, U2, K1, 0);
    glass(FW, m1, G3, G2, .04, 3); glass(FW, m1, G5, 4.2, .04, 6);
    block(box(28.8, K1 - .05, -3.05, 0), 4.2, 4.55, STEEL, PLIN, COPE); rail([[28.8, -2.98, 4.55], [K1 - .1, -2.98, 4.55]], 1.05); rail([[28.8, -2.98, 4.55], [28.8, -2.5, 4.55]], 1.05); rail([[K1 - .1, -2.98, 4.55], [K1 - .1, -KW, 4.55]], 1.05);
    var beam = box(U2, K1, -KW, .5), blk = box(K1, K2, -KW, .5);
    copper(FW, U2, K1, 10.49, KT, KW); cap(beam, 10.49, CUD, true); cap(beam, KT, CUT); cap(blk, KT, CUT); on(F3, U2, K2, ROOF, KT, .14, CUT);
    copper(FW, K1, K2, 1, KT, KW); on(function (a, m) { return [K1 - m, a]; }, -KW, 0, 1, 10.49, 0, CU); on(function (a, m) { return [K2 + m, a]; }, -KW, .5, 1, KT, 0, CU); cap(box(K1, K2, -KW, 0), 1, CUD, true); block(box(K1 + .1, K2 - .1, -.75, 0), G, 1, PLIN);

    /* 6. the silver front at the south-east end and the south entrance */
    var N0 = -.11, ST = 12.91, MS = [70.7, 72, 73.2, 74.5, 75.6, 76.8, 78, 79.3, 80.5, 81.7, 82.95, 84.1, 85.4, 86.6, 87.8, 89, 90.2, 91.4, 92.6, 93.9, 94.7];
    on(FW, K2, 95.7, 1.2, ST, N0, SILV); on(FW, K2, 95.7, G, 1.2, N0 + .03, PLIN); seams(FW, K2, 95.7, G1, ST, N0, .42, SILD); seams(FW, K2, 95.7, 1.2, G5, N0, .42, SILD); belts(FW, K2, 95.77, N0); glass(FW, MS, G3, G2, N0 + .04, 5); glass(FW, MS, G5, G4, N0 + .04, 9);
    on(FS, .11, 9.56, G, ST, 0, SILV); seams(FS, .11, 9.56, G1, ST, 0, .42, SILD); seams(FS, 6.7, 9.56, 1, G2, 0, .42, SILD); belts(FS, .04, 9.56, 0);
    on(function (a, m) { return [a, 9.56 + m]; }, END, 95.7, G, ST, 0, SILV); R.asRoof(function () { R.cap(ring([[K2, .11], [95.7, .11], [95.7, 9.56], [95.2, 9.56], [95.2, .6], [K2, .6]]), [], ST + B, COPE); }); on(function (a, m) { return [a, .6 + m]; }, K2, 95.2, ROOF, ST, 0, SILV); on(function (a, m) { return [95.2 - m, a]; }, .6, 9.56, ROOF, ST, 0, SILV);
    var ME = [.87, 1.79, 2.67, 3.48, 4.35, 5.2, 6.11];
    glass(FS, ME, G3, 7.45, .04, 1); on(FS, 1.76, 5.2, 6.7, 6.8, .16, FRAME); glass(FS, [1.79, 2.67, 3.48, 4.35, 5.2], 4.72, 6.7, .12, 3);
    glass(FS, ME, 3.1, 4.2, .04, 6); glass(FS, ME, 1, 3.03, .05, 3); [2.67, 3.48].forEach(function (a) { on(FS, a + .1, a + .72, 1.1, 2.9, .13, DOORL); });
    block(box(95.7, 96.3, 6.2, 6.67), G, 4.3, STEEL); block(box(95.7, 96.3, .5, 6.67), 4.22, 4.5, STEEL, COPE, STEEL); block(box(95.7, 96.3, .5, .8), G, 4.3, STEEL);

    // the paved ground before it, level with the floor, then falling to our map's land
    var AP = [[95.4, -2.2], [104, -2.2], [104, 15], [95.4, 15]], AQ = [[104, -2.2], [118, -2.2], [118, 15], [104, 15]], az = function (u) { return u < 104 ? 1 : 1 - (u - 104) * .107; };
    cap([[95.7, -2.2], [104, -2.2], [104, 15], [END, 15], [END, 9.56], [95.7, 9.56]], 1, PAVE); face(AQ.map(function (p) { return [p[0], p[1], az(p[0])]; }), PAVE, [0, 0, 1]);
    // its sides: gravel slopes down into the land
    [[[92, -2.2, 1], [104, -2.2, 1], [104, -5, -1.2], [92, -4, -1.2]], [[104, -2.2, 1], [118, -2.2, -.5], [119, -3.4, -1.3], [104, -5, -1.2]], [[END, 15, 1], [104, 15, 1], [104, 19, -1.4], [END, 19, -1.4]], [[104, 15, 1], [118, 15, -.5], [119, 16.5, -1.4], [104, 19, -1.4]], [[118, -2.2, -.5], [118, 15, -.5], [120, 16, -1.4], [120, -3, -1.4]]].forEach(function (q) { face(q, SAND, [0, 0, 1]); });
    // the bridge from the upper doors, its concrete pier and the stair down
    var DZ = 4.72, U3 = 108.6, U4 = 115.6, v0 = 1.55, v1 = 5.75, sl = (DZ - az(U4)) / (U4 - U3);
    cap(box(95.7, U3, v0, v1), DZ, PAVE); cap(box(95.7, U3, v0, v1), DZ - .42, STEEL, true);
    [[v0, -1], [v1, 1]].forEach(function (q) { var f = function (a, m) { return [a, q[0] + q[1] * m]; }, g = function (a, m) { return [a, q[0] - q[1] * m]; }; on(f, 95.7, U3, DZ - .42, DZ + .04, .02, STEEL); poly(f, [[U3, DZ + .1], [U4, az(U4) + .3], [U4, az(U4) - .35], [U3, DZ - .5]], .02, STEEL); poly(g, [[U3, DZ + .1], [U4, az(U4) + .3], [U4, az(U4) - .35], [U3, DZ - .5]], .1, STEEL);
      rail([[95.9, q[0], DZ], [U3, q[0], DZ], [U4, q[0], az(U4)]], .97, 1.5); });
    block(box(108.05, 108.85, v0 + .05, v1 - .02), G, DZ - .42, PLIN);
    for (i = 0; i < 21; i++) { var s0 = U3 + (U4 - U3) * i / 21, s1 = U3 + (U4 - U3) * (i + 1) / 21, h = DZ - (i + 1) * (DZ - az(U4)) / 21; cap(box(s0, s1, v0 + .1, v1 - .1), h, STEP); on(function (a, m) { return [s0 + m, a]; }, v0 + .1, v1 - .1, h, h + .18, 0, STEPD); }
    face([[U3, v0, DZ - .45], [U3, v1, DZ - .45], [U4, v1, az(U4) - .3], [U4, v0, az(U4) - .3]], STEPD, [0, 0, -1]);
    // two hockey sticks of steel, their blades on the ground, and the pucks they rest by
    bar([99.55, 1.54, 7.37], [102.65, 1.35, 1.35], .34, .22, INOX); bar([102.6, 1.35, 1.3], [105.2, 1, 1.9], .16, .5, INOX); bar([102.47, 5.24, 7.33], [99.63, 5.41, 1.35], .34, .22, INOX); bar([99.7, 5.4, 1.3], [96.9, 6.37, 1.2], .16, .5, INOX);
    [[101.85, 1.75], [99.5, 6.1]].forEach(function (p) { var q = T(p[0], p[1]); R.cyl(q[0], q[1], .56, 1 + B, 1.42 + B, 14, RUB, RUB); });

    /* 7. the corner: terraces, stone walls, planting, stairs */
    var TZ = 1, WU = 2.6, WO = 3.1, LO = 4.6, LZ = -.28, r0 = 6.2, st = .33, e = 1.4;
    cap(box(3.9, U1, -WU, 0), TZ, STEP); cap(box(-WU, .1, 3.8, 15.3), TZ, STEP);
    [0, 1].forEach(function (s) { var q = s ? function (a) { return a.map(function (p) { return [p[1], p[0]]; }); } : function (a) { return a; }, L1 = s ? 22 : U1, L2 = s ? 24.3 : U1;
      block(q(box(e + .45, s ? 15.3 : L1, -WO, -WU)), G, TZ, GAB, PLIN); block(q(box(e, e + .45, -WO, -WU)), G, TZ + .06, PLIN);
      block(q(box(e + .45, L2, -LO, -LO + .4)), G, LZ, GAB, PLIN); block(q(box(e, e + .45, -LO - .25, -WO)), G, LZ + .06, PLIN); cap(q(box(e + .45, L2, -LO + .4, -WO)), LZ - .14, SOIL);
      // the upper flight, six steps from the landing to the terrace
      for (i = 0; i < 6; i++) { var a0 = 2.4 + i * .3, zz = (i + 1) / 6; cap(q(box(a0, i === 5 ? 3.95 : a0 + .3, -WU, 0)), zz, STEP); on(s ? function (a, m) { return [a, a0 - m]; } : function (a, m) { return [a0 - m, a]; }, -WU, 0, zz - .17, zz, 0, STEPD); }
      var Q = function (a, w, z) { return s ? [-w, a, z] : [a, -w, z]; };
      rail(s ? [Q(3.9, WU + .05, TZ), Q(15.1, WU + .05, TZ)] : [Q(3.9, WU + .05, TZ), Q(U1 - .1, WU + .05, TZ)], 1.05); rail([Q(2.3, WU + .05, 1.05), Q(3.9, WU + .05, TZ)], 1.05, 2);
      bar(Q(2.3, .12, .95), Q(3.9, .12, 1.95), .06, .06, RAIL);
      // the slanting side rail of the wide stair
      bar(Q(e - .06, WO - .1, .95), Q(e - .06, 5.1, 0), .06, .06, RAIL); bar(Q(e - .06, WO - .1, 0), Q(e - .06, WO - .1, .95), .06, .06, RAIL); bar(Q(e - .06, 5.1, -.95), Q(e - .06, 5.1, 0), .06, .06, RAIL); });
    // Atlantic side beyond the copper: the stone wall goes on a little lower, soil behind it
    block(box(-WO, -WU, 15.3, 22), G, .62, GAB, PLIN); cap(box(-WU, .1, 15.3, 22), .48, SOIL); on(function (a, m) { return [a, 22 + m]; }, -WU, .1, G, .48, 0, GAB); on(function (a, m) { return [a, 24.3 + m]; }, -LO + .4, 0, G, LZ - .14, 0, GAB); cap([[-WO, 22], [.1, 22], [.1, 24.3], [-WO, 24.3]], LZ - .14, SOIL);
    // the wide fan of steps round the corner
    function arc(r) { var c = 3.1, a = Math.asin((c - e) / r), o = [], q; for (q = 0; q <= 12; q++) { var t = a + (Math.PI / 2 - 2 * a) * q / 12; o.push([c - r * Math.sin(t), c - r * Math.cos(t)]); } return o; }
    cap(arc(r0).concat([[-WU, e], [-WU, 2.4], [0, 2.4], [0, 0], [2.4, 0], [2.4, -WU], [e, -WU]]), 0, STEP);
    for (i = 0; i < 7; i++) { var ra = arc(r0 + i * st), rb = arc(r0 + (i + 1) * st), z2 = -(i + 1) * .153; for (j = 0; j < 12; j++) { var A = ra[j], C = ra[j + 1], mx = A[0] + C[0] - 6.2, my = A[1] + C[1] - 6.2; face([[A[0], A[1], z2], [C[0], C[1], z2], [C[0], C[1], z2 + .153], [A[0], A[1], z2 + .153]], STEPD, [mx * EU[0] + my * EV[0], mx * EU[1] + my * EV[1], 0]);
      if (i < 6) face([[A[0], A[1], z2], [C[0], C[1], z2], [rb[j + 1][0], rb[j + 1][1], z2], [rb[j][0], rb[j][1], z2]], STEP, [0, 0, 1]); } }
    (function () { var a = 3.1 - 5.9 * .7071, b = 3.1 - 8.5 * .7071; bar([a, a, 0], [a, a, .95], .07, .07, RAIL); bar([b, b, -1], [b, b, 0], .07, .07, RAIL); bar([a, a, .95], [b, b, 0], .07, .07, RAIL); })();

    /* 8. planting: low shrubs in the corner beds and along the street front */
    function shrub(u, v, z, s, L) { var p = T(u, v); R.lathe(p[0], p[1], [[s * .55, z + B - .05], [s, z + B + s * .55], [.04, z + B + s * 1.25]], 6, L, u * 1.7); }
    var LF = [R.L.leaf('#46532f', .12), R.L.leaf('#56603a', .12), R.L.leaf('#3d4a2c', .12)];
    for (i = 0; i < 12; i++) shrub(2.7 + i * 1.36, -3.65 - (i % 3 - 1) * .28, LZ - .14, .26 + (i * 5 % 4) * .06, LF[i % 3]);
    for (i = 0; i < 15; i++) shrub(-3.65 - (i % 3 - 1) * .28, 2.6 + i * 1.46, LZ - .14, .28 + (i * 5 % 4) * .08, LF[(i + 1) % 3]);
    for (i = 0; i < 7; i++) shrub(-1.3 - (i % 2) * .7, 16 + i * .85, .48, .3 + (i % 3) * .07, LF[i % 3]);
    function bz(u) { return -.52 + (u - 57) * .005; }
    [[57.5, 92]].forEach(function (q) { face([[q[0], -.8, bz(q[0])], [q[1], .1, bz(q[1])], [q[1], -3, bz(q[1])], [q[0], -3, bz(q[0])]], SAND, [0, 0, 1]); on(FW, q[0], q[1], G, bz(q[0]), 3, SAND); });
    for (i = 0; i < 22; i++) shrub(59 + i * 1.5, -1.6 - (i % 3) * .5, bz(59 + i * 1.5), .22 + (i * 7 % 4) * .05, LF[i % 3]);

    /* 9. machines on the roof: assumed, no picture shows the roof */
    [[14, 14, 5, 2.4, 1.9], [24, 16, 3, 2.2, 1.6], [38, 12, 5.5, 2.4, 2], [50, 15, 3, 2.2, 1.5], [64, 13, 5.5, 2.4, 2], [80, 17, 4, 2.4, 1.7], [30, 41, 3, 2.2, 1.5], [62, 43, 3, 2.2, 1.5], [18, 62, 5, 2.4, 1.9], [44, 66, 7.5, 3, 2.3], [56, 66, 7.5, 3, 2.3], [78, 63, 4, 2.4, 1.7]].forEach(function (q) { var p = T(q[0], q[1]); R.asRoof(function () { R.box(p[0], p[1], ROOF + B, q[2], q[3], q[4], Math.atan2(EU[1], EU[0]), UNIT, UNITT); }); });

    /* 10. the name on the copper (AMERICA FIRST CENTER / IN HENDERSON) is left off: on the map it is only specks */

    var res = R.finish();
    // small boxes on the middles of the map's own two blocks and of a sliver at the edge of a map sheet: they go, the ground stays
    res.masks = [[-2.1, -79.7, 9.9, -70.3], [-7.7, -38.9, -.1, -26.9], [-57.7, -48.9, -53.3, -45.3]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; });
    // no trees of the map's own inside the walls, the corner beds and the south entrance
    res.plants = [ring([[-6, -6], [96, -4], [119, -3], [119, 17], [96, 17], [96, 84], [-1, 84], [-6, 25]])];
    return res;
  }
});
})();
