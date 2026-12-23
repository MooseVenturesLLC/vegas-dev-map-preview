/* Landmark: UNLV's performing arts centre: the Artemus W. Ham Concert Hall, the Judy Bayley Theatre, and between them the raised
   plaza with the Flashlight. 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-unlv3-b.md (2026-12-22).
   - Outlines: OpenStreetMap ways 129477697, 129477687, 1382413813, in one frame turned 2.9 degrees (u east, v north, metres, round
     lng -115.13935, lat 36.11012).
   - Theatre: "The height from stage floor to the bottom of the grid is 68'" (20.7 m), stage 80 ft wall to wall
     (unlv.edu/theatre/theaters). Our reading of UNLV's 1970s photograph gives the stage house 21 m above the plaza: the two agree.
   - Concert hall: no height published; no gridiron ("There is no gridiron", UNLV fact sheet), so no stage house: one tall box, as
     the photographs show. Its height (16.2 m), the glass (9.3 m) and the plaza (2.2 m) are MEASURED BY US on UNLV's photographs
     with the mapped outline and the Flashlight's published height as rulers.
   - The Flashlight: 38 ft 6 in high, 10 ft 6 in across (unlv.edu/pac/visit/visual-art); 24 black steel fins (UNLV news).
   - Look: UNLV's photographs of the south, east and north sides of the hall and the south and west sides of the theatre.
   In NO picture, drawn plain: the hall's west end, its low south-west and north-west blocks, the theatre's north and east. */
(function () {
'use strict';
VDMModels.define('L-performing-arts', {
  name: 'UNLV Performing Arts Center',
  category: 'Non-Tourism',
  lng: -115.13935, lat: 36.11012,
  clear: 12, rot: 0,
  note: 'Outlines: OpenStreetMap. Stage house: 68 ft to the grid (UNLV). Flashlight: 38 ft 6 in (UNLV). Concert hall 16.2 m, glass 9.3 m, ' +
    'plaza 2.2 m: measured by us on UNLV\'s photographs. West end of the hall, north and east of the theatre plain: no picture.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#b9a88e', glass: '#1d242b', coat: .6, light: '#ffdba8', podium: '#8a8680' } });
    var PI = Math.PI, a = .0505, ca = Math.cos(a), sa = Math.sin(a), Z = 2.2, i, j;
    function P(u, v) { return [u * ca - v * sa, u * sa + v * ca]; }
    function bx(u0, u1, v0, v1, y0, y1, L, T, noTop) { var c = P((u0 + u1) / 2, (v0 + v1) / 2); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, y1 - y0, a, L, T || L, noTop); }
    function ring(r) { return r.map(function (q) { return P(q[0], q[1]); }); }
    function rc(u0, u1, v0, v1) { return ring([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    var BLOCK = R.L.stoneBlock('#b8a78d'), BJ = R.L.paint('#93836c', .01), CAPM = R.L.paint('#cfc6b6', .02), FIN = R.L.paint('#2b2622', .02), FASC = R.L.paint('#8d8a86', .03),
      ROOF = R.L.concrete(.005, '#8d8980'), PLANT = R.L.plant(1), CONC = R.L.concrete(.01, '#a6a097'), PAVE = R.L.paving('#a0988c', 2.2), TREAD = R.L.paving('#aba49a', 1.2),
      RIB = R.L.paint('#9c8a77', .015), WALL = R.L.stoneBlock('#8b7a68'), BEIGE = R.L.paint('#cdb39a', .03), SOFF = R.L.paint('#bfa58c', .05), WHITE = R.L.paint('#dcd6ca', .03),
      TOWER = R.L.stoneBlock('#7c6c5e'), DARK = R.L.paint('#1c1b1c', .01), BLACK = R.L.paint('#19191b', .01), IVY = R.L.grass, RAIL = R.L.paint('#2a2a2c', .02), REDR = R.L.paint('#b3202a', .04), LAMP = R.L.light('#ffe2b4', 1.8);
    function tree(x, y, o) {   // a short trunk, leaning limbs and uneven clumps of leaf, wide and open as in the photographs
      var h = o.h, r = o.r, y0 = o.y0 || 0, n = 5, t0 = R.rand() * 6.28, LF = R.L.leaf(o.color, o.k), BK = R.L.paint('#4a3f34', .01);
      for (var j = 0; j < n; j++) { var t = t0 + j * 6.28 / n + R.rand() * .5, d = r * (j ? .5 + .18 * R.rand() : .1), cr = r * (.46 + .16 * R.rand()), x1 = x + d * Math.cos(t), y1 = y + d * Math.sin(t), hc = y0 + h * (j ? .58 + .14 * R.rand() : .76), hh = h * (.17 + .05 * R.rand());
        R.member([x, y, y0 + .05], [x1, y1, hc], .035 * h / 1.6, .035 * h / 1.6, BK); R.lathe(x1, y1, [[cr * .35, hc - hh], [cr, hc - hh * .25], [cr * .86, hc + hh * .45], [.05, hc + hh]], 6, LF, R.rand() * 6.28); } }
    function gl(lit, alb) { return R.facade('glass', { H: 30, lit: lit, albedo: alb || '#1d242b', coat: .65, light: '#ffd9a2', fb: lit < .3 ? 2 : 0 }); }
    var LOB = gl(0), WARM = gl(.6, '#20262b'), DIM = gl(.5, '#20262b');

    /* ================= the raised plaza, its steps and its slopes ================= */
    var pz = ring([[-46.4, -25], [-3.6, -25], [-3.6, -19], [15.6, -19], [15.6, -18.4], [22, -18.4], [22, 16.8], [16.4, 16.8], [16.4, 21], [-7, 21], [-7, -23], [-46.4, -23]]);
    R.walls(pz, -.6, Z, CONC, 0); R.cap(pz, [], Z, PAVE);
    // south: three broad flights with landings between them (UNLV's 1980s photograph), 14 risers
    var RI = Z / 14, st = [], v = -19; for (i = 1; i <= 13; i++) { var tr = i === 5 || i === 9 ? 4.4 : .95; st.push([v - tr, v, Z - i * RI]); v -= tr; }
    st.forEach(function (q) { bx(-3, 15, q[0], q[1], -.5, q[2], CONC, TREAD); }); var VS = v;
    function railS(u) { var y = -19; [[-19, -23, Z, Z - 4 * RI], [-27.6, -31, Z - 5 * RI, Z - 8 * RI], [-35.6, VS, Z - 9 * RI, .1]].forEach(function (q) { var A = P(u, q[0]), B = P(u, q[1]); R.member([A[0], A[1], q[2] + .95], [B[0], B[1], q[3] + .95], .09, .09, RAIL); [A, B].forEach(function (c, n) { R.box(c[0], c[1], q[2 + n], .08, .08, .95, a, RAIL, RAIL); }); }); }
    [1, 6.05, 11.1].forEach(railS);
    // the planted slopes either side of the steps: from the plaza's edge down to the lawn
    function slope(u0, u1, v0, v1, h, n) { R.surface(function (s, t) { var q = P(u0 + (u1 - u0) * s, v0 + (v1 - v0) * t), k = 1 - t; return [q[0], q[1], h * (k * k * (3 - 2 * k)) + .06]; }, n, 5, IVY('#55683a'), { from: [P((u0 + u1) / 2, v0)[0], P((u0 + u1) / 2, v0)[1], -30] }); }
    slope(-45.5, -3, -25, -36.5, Z - .25, 9); slope(-54, -45.5, -33.4, -37.2, .05, 3);
    // south of the theatre one bank, dipping to the foot of the wall by the service doors (UNLV's 1970s photograph)
    var bank = function (u) { var d = Math.abs(u - 51); return (Z - .25) * Math.max(0, Math.min(1, (d - 3) / 6)) * Math.min(1, (84.4 - u) / 5 + .1); };
    R.surface(function (s, t) { var u = 15 + 69 * s, v = -18.4 - 13 * t, q = P(u, v), k = 1 - t; return [q[0], q[1], bank(u) * k * k * (3 - 2 * k) + .06]; }, 24, 5, IVY('#55683a'), { from: [P(50, -20)[0], P(50, -20)[1], -30] });
    [[-44, -28, 1], [-39, -27.4, 1.2], [-30, -28.4, .9], [-24, -27.2, 1.2], [-17, -28, 1], [-9, -27, 1.2], [19, -21.5, 1.2], [24, -22.4, 1], [31, -21.6, 1.2], [38, -22.6, 1], [60, -21.8, 1.1], [68, -22.4, 1], [77, -21.6, 1.2]].forEach(function (q) { var c = P(q[0], q[1]);
      R.lathe(c[0], c[1], [[.9 * q[2], .9], [1.35 * q[2], 1.6], [.9 * q[2], 2.5], [.1, 2.9]], 7, R.L.leaf(R.rand() < .5 ? '#44522f' : '#556038', .2)); });
    // north: two flights with a planter between them, red rails, and the ramp along the hall's north glass
    [[-3.4, 4], [6.8, 14.4]].forEach(function (q) { for (var n = 0; n < 13; n++) bx(q[0], q[1], 21 + n * .34, 21 + (n + 1) * .34, -.5, Z - (n + 1) * RI, CONC, TREAD);
      [q[0] + .15, q[1] - .15].forEach(function (u) { var A = P(u, 21), B = P(u, 25.4); [.35, .65, .95].forEach(function (h) { R.member([A[0], A[1], Z + h], [B[0], B[1], h + .1], .06, .06, REDR); }); [0, .5, 1].forEach(function (t) { var c = P(u, 21 + 4.4 * t); R.box(c[0], c[1], Z * (1 - t), .1, .1, 1.02, a, REDR, REDR); }); }); });
    bx(4, 6.8, 21, 25.4, -.5, 1.5, CONC, IVY('#55683a'));
    var rampH = function (u) { return .15 + (Z - .15) * Math.max(0, Math.min(1, (u + 33) / 25)); };
    for (i = 0; i < 12; i++) { var u0 = -33 + i * 2.17, u1 = u0 + 2.17, A = P(u0, 21), B = P(u1, 21), C = P(u1, 23.6), D = P(u0, 23.6), h0 = rampH(u0), h1 = rampH(u1);
      R.facePoly([[A, h0], [B, h1], [C, h1], [D, h0]], TREAD); var E0 = P(u0, 23.9), E1 = P(u1, 23.9);
      R.facePoly([[E0, -.5], [E1, -.5], [E1, h1 + .9], [E0, h0 + .9]], CONC, { toward: [0, 1, 0] }); R.facePoly([[D, h0], [C, h1], [C, h1 + .9], [D, h0 + .9]], CONC, { toward: [0, -1, 0] }); R.facePoly([[D, h0 + .9], [C, h1 + .9], [E1, h1 + .9], [E0, h0 + .9]], CONC);
      R.member([E0[0], E0[1], h0 + .7], [E1[0], E1[1], h1 + .7], .07, .07, REDR); }
    bx(-7, -3.6, 21, 23.9, -.5, Z, CONC, PAVE); bx(-7, -3.6, 23.6, 23.9, Z, Z + .9, CONC);

    /* ================= the Artemus W. Ham Concert Hall ================= */
    var HB = Z + 16.2, G = Z + 9.27, GF = Z + 8.67;
    // the masonry box: auditorium and stage under one roof
    R.walls(rc(-67.2, -18.5, -19.1, 15.7), -.6, HB, BLOCK, 0); bx(-67.4, -18.3, -19.3, 15.9, HB, HB + .22, CAPM, ROOF);
    for (i = 1; i < 6; i++) { var ju = -67.2 + 48.7 * i / 6; bx(ju - .05, ju + .05, 15.7, 15.74, 0, HB, BJ); bx(ju - .05, ju + .05, -19.14, -19.1, 0, HB, BJ); } for (i = 1; i < 4; i++) { var jv = -19.1 + 34.8 * i / 4; bx(-67.24, -67.2, jv - .05, jv + .05, 0, HB, BJ); bx(-18.5, -18.46, jv - .05, jv + .05, G, HB, BJ); }
    bx(-31, -28.4, 9.5, 11.6, HB, HB + 1.5, PLANT, PLANT); bx(-52, -47, -6, -2, HB, HB + 1.6, PLANT, PLANT); bx(-60, -57, 4, 8, HB, HB + 1.3, PLANT, PLANT);
    // the glass lobby round three sides: 4 ft bays, deep dark fins, two transoms, a flat metal edge
    var W0 = -45.4, E = -6, S = -23.9, N = 20.5;
    R.walls(ring([[-18.6, S], [E, S], [E, N], [-18.6, N]]), Z, GF, LOB, Z); R.walls(ring([[W0, S], [-18.6, S], [-18.6, -19], [W0, -19]]), Z, GF, LOB, Z); R.walls(ring([[W0, 15.6], [-18.6, 15.6], [-18.6, N], [W0, N]]), Z, GF, LOB, Z);
    bx(W0 - .1, E + .4, S - .4, -19.1, GF, G, FASC, ROOF); bx(W0 - .1, E + .4, 15.7, N + .4, GF, G, FASC, ROOF); bx(-18.5, E + .4, -19.1, 15.7, GF, G, FASC, ROOF);
    function fins(side, at, f, t, n) { for (var k = 0; k <= n; k++) { var x = f + (t - f) * k / n; if (side === 'E') bx(at, at + .34, x - .055, x + .055, Z, GF, FIN, FIN, true); else if (side === 'S') bx(x - .055, x + .055, at - .34, at, Z, GF, FIN, FIN, true); else bx(x - .055, x + .055, at, at + .34, Z, GF, FIN, FIN, true); }
      [0, 2.45, 6.25].forEach(function (h) { if (side === 'E') bx(at, at + .16, f, t, Z + h, Z + h + .13, FIN); else if (side === 'S') bx(f, t, at - .16, at, Z + h, Z + h + .13, FIN); else bx(f, t, at, at + .16, Z + h, Z + h + .13, FIN); }); }
    fins('E', E, S, N, 36); fins('S', S, W0, E, 32); fins('N', N, W0, E, 32);
    // a few lit panes low in the lobby: the evening before a concert
    for (i = 0; i < 36; i++) { var f0 = S + 44.4 * i / 36 + .1; if (R.rand() < .42) bx(E, E + .03, f0, f0 + 1.03, Z + .15, Z + 2.4, WARM, WARM, true); if (i < 32 && R.rand() < .3) bx(W0 + 1.231 * i + .1, W0 + 1.231 * i + 1.13, S - .03, S, Z + .15, Z + 2.4, WARM, WARM, true); }
    [-13.5, -4.2, 3.2, 9.4].forEach(function (d) { bx(E + .02, E + .2, d - 1.2, d + 1.2, Z + .1, Z + 2.3, DIM); bx(E + .2, E + .28, d - .04, d + .04, Z, Z + 2.3, FASC); });   // the doors
    // the low south-west (performers') and north-west (loading dock) blocks: plain, no picture shows them close
    bx(-85.2, -54.7, -33.3, -21.4, -.6, Z + 1.2, BLOCK, ROOF); bx(-66, -54.7, -21.4, -19.1, -.6, Z + 1.2, BLOCK, ROOF);
    bx(-67.6, -52.3, 15.7, 31.4, -.8, Z + 2.9, BLOCK, ROOF);
    // the concrete stair down along the south wall, at the glass's west end
    for (i = 0; i < 12; i++) bx(-46.4 - (i + 1) * .6, -46.4 - i * .6, -25, -22.6, -.5, Z - (i + 1) * Z / 13, CONC, TREAD);
    (function () { var A = P(-46.4, -25.1), B = P(-53.6, -25.1); R.member([A[0], A[1], Z + .35], [B[0], B[1], .45], .22, 1.1, CONC, true); })();

    /* ================= the Judy Bayley Theatre ================= */
    var U0 = 17.1, U1 = 83.6, V0 = -18.2, V1 = 16.8, OV = 1.7, RT = Z + 6.24, FB = Z + 5.62, WT = Z + 4.4;
    var out = K.orient(rc(U0, U1, V0, V1), true), inn = K.offset(out, OV);
    R.cap(out, [], RT, ROOF); R.walls(out, FB, RT, BEIGE, FB); R.walls(K.offset(out, -.06), RT - .1, RT + .06, WHITE, RT);
    var prev = [out, FB]; for (i = 1; i <= 6; i++) { var th = i / 6 * PI / 2, r1 = K.offset(out, OV * (1 - Math.cos(th))), y1 = FB - (FB - WT) * Math.sin(th);      // the curved underside
      for (j = 0; j < 4; j++) { var p0 = prev[0][j], p1 = prev[0][(j + 1) % 4], q1 = r1[(j + 1) % 4], q0 = r1[j]; R.facePoly([[p0, prev[1]], [p1, prev[1]], [q1, y1], [q0, y1]], SOFF, { from: [P(50, -1)[0], P(50, -1)[1], RT + 6] }); } prev = [r1, y1]; }
    for (i = 1; i < 6; i++) { var jw = V0 + 35 * i / 6; bx(U0 - .03, U0, jw - .04, jw + .04, FB, RT, SOFF); }
    // the walls: fluted block, dark recessed doors on the west, tall slots at the west end of the south side
    var WU = U0 + OV, WS = V0 + OV, RU = WU + 3.4;
    bx(RU, U1 - OV, WS, V1 - OV, -.8, WT + .1, WALL); bx(WU, RU, WS, -5.6, -.6, WT + .1, WALL); bx(WU, RU, 6, V1 - OV, -.6, WT + .1, WALL); bx(WU, RU - 1.2, -.2, 2.3, Z, WT + .1, WALL);
    bx(RU - .12, RU, -5.6, 6, Z, WT, DIM); for (i = 0; i <= 8; i++) { var dv = -5.6 + 11.6 * i / 8; bx(RU - .24, RU - .1, dv - .05, dv + .05, Z, WT, FIN); } bx(RU - .24, RU - .1, -5.6, 6, Z + 2.4, Z + 2.55, FIN);
    bx(WU + .5, WU + .7, 2.3, 6, Z + 2.3, WT, WHITE);                                            // the pale panel over the north doorway
    function ribsW(f, t) { for (var x = f + .2; x < t; x += .42) bx(WU - .13, WU, x - .1, x + .1, Z - .4, WT, RIB, RIB, true); } ribsW(WS, -5.6); ribsW(6, V1 - OV);
    var SL = []; for (i = 0; i < 13; i++) SL.push(U0 + 3.5 + i * 1.2);
    for (var x = WU + .2; x < U1 - OV; x += .42) { var hit = false; SL.forEach(function (s) { if (Math.abs(x - s) < .34) hit = true; }); if (!hit && !(x > 38.2 && x < 40.6)) bx(x - .1, x + .1, WS - .13, WS, x > 44 && x < 57 ? -.4 : Z - .4, WT, RIB, RIB, true); }
    SL.forEach(function (s) { bx(s - .26, s + .26, WS - .04, WS + .02, Z + .1, WT, DIM); });
    bx(38.3, 40.5, WS - .12, WS, Z, Z + 2.1, WHITE); bx(45, 49.4, WS - .2, WS, -.3, 2, WHITE);     // the service doors the 1970s photograph shows
    for (i = 0; i < 8; i++) { var cu = U0 + 1.7 + 8.53 * i; bx(cu - .17, cu + .17, V0 + .1, V0 + .62, i > 2 && i < 5 ? -.5 : .4, FB, WHITE, WHITE, true); }   // the white columns, 28 ft apart
    // the raised auditorium roof, the stage house and the low north-east block
    bx(33.4, 56.1, -13.2, 7.5, RT, Z + 8.2, TOWER, ROOF); bx(33.3, 56.1, -13.3, 7.6, Z + 8.2, Z + 8.35, CAPM, ROOF);
    var TH = Z + 21.3; bx(56.1, 69.9, -11.6, 13.8, RT - .5, TH, TOWER, ROOF); bx(56, 70, -11.7, 13.9, TH, TH + .2, R.L.paint('#8f8071', .02), ROOF);
    R.prism(ring([[56.1, 16.4], [75.5, 16.4], [75, 29.7], [56.1, 24]]), -.8, Z + 4.4, WALL, { roof: ROOF });
    [[24, 6, 1.6, 1.4, .7], [73, -9, 2.6, 2, .9], [77, 2, 2.2, 2.2, .8], [28, -9, 1.4, 1.4, .6]].forEach(function (q) { bx(q[0], q[0] + q[2], q[1], q[1] + q[3], RT, RT + q[4], PLANT, PLANT); });

    /* ================= the Flashlight, standing on its lens ================= */
    var F = P(6.45, -1.33), HF = 11.73, core = [[1.18, .12], [1.18, 1.9], [.9, 4.2], [.8, 9.4], [.86, 10], [.86, HF - .25]];
    var prof = [[1.5, .1], [1.6, .7], [1.6, 1.9], [1.42, 2.8], [1.36, 3.4], [1.16, 4.3], [1.1, 5.2], [1.06, 9.1], [1.12, 9.5], [1.3, 9.9], [1.27, 10.3], [1.31, 10.8], [1.27, 11.3], [1.3, HF - .06], [1.12, HF]];
    R.cyl(F[0], F[1], 1.75, Z, Z + .1, 28, CONC, CONC); R.lathe(F[0], F[1], [[1.2, Z + .1], [1.2, Z + .2]], 24, R.L.light('#f4f8ff', 1.1));
    R.lathe(F[0], F[1], core.map(function (q) { return [q[0], Z + q[1]]; }), 24, BLACK); R.cap(K.circle(F[0], F[1], .86, 24), [], Z + HF - .25, BLACK);
    for (i = 0; i < 24; i++) { var an = a + (i + .5) / 24 * PI * 2, cx = Math.cos(an), sx = Math.sin(an), hw = .024, sw = i === 0 || i === 23;   // the switch's bump faces the theatre
      var pr = prof; if (sw) pr = prof.slice(0, 6).concat([[1.12, 5], [1.5, 5.3], [1.62, 5.7], [1.42, 6.1], [1.72, 6.5], [1.8, 6.9], [1.5, 7.3], [1.12, 7.6]], prof.slice(7));
      for (j = 0; j < pr.length - 1; j++) { var b0 = pr[j], b1 = pr[j + 1]; var pt = function (r, s) { return [F[0] + cx * r - sx * hw * s, F[1] + sx * r + cx * hw * s]; };
        [1, -1].forEach(function (s) { R.facePoly([[pt(.78, s), Z + b0[1]], [pt(b0[0], s), Z + b0[1]], [pt(b1[0], s), Z + b1[1]], [pt(.78, s), Z + b1[1]]], BLACK, { toward: [-sx * s, cx * s, 0] }); });
        R.facePoly([[pt(b0[0], -1), Z + b0[1]], [pt(b0[0], 1), Z + b0[1]], [pt(b1[0], 1), Z + b1[1]], [pt(b1[0], -1), Z + b1[1]]], BLACK, { toward: [cx, sx, .01] }); } }

    /* ================= the plaza's own things, as the photographs show them ================= */
    bx(-2.6, -1.9, -15.4, -9.8, Z + .2, Z + 1.5, R.L.paint('#7d4a42', .02));                      // the red stone name block (its small letters are left off)
    [[-3.1, -11], [-3.2, -7.6], [-3.1, 5.6], [-3.2, 8.8], [-3, 12.2]].forEach(function (q) { var p = P(q[0], q[1]); tree(p[0], p[1], { h: 5.2 + R.rand(), r: 2.5, y0: Z, color: '#565c44', k: .15 }); });
    [[-9, 26.4, 11.5], [5.4, 23, 10.5]].forEach(function (q) { var p = P(q[0], q[1]); tree(p[0], p[1], { h: q[2], r: 3.8, y0: .5, color: '#35422a', k: .12 }); });
    [[13.8, -13], [13.6, 9.6]].forEach(function (q) { var p = P(q[0], q[1]); tree(p[0], p[1], { h: 6.4, r: 2.6, y0: Z, color: '#46532f', k: .15 }); });
    [[-12, 25], [-22, 25.6], [-1.6, 26.6], [16.6, 23.4], [-6, -37], [17, -33]].forEach(function (q) { var p = P(q[0], q[1]); R.box(p[0], p[1], -.3, .2, .2, 5.6, a, RAIL, RAIL); R.box(p[0], p[1], 4.95, .95, .12, .1, a, RAIL, RAIL); R.box(p[0] + .42, p[1], 4.62, .42, .42, .3, a, RAIL, RAIL); R.box(p[0] + .42, p[1], 4.54, .34, .34, .08, a, LAMP, LAMP); R.glow(p[0], p[1], .3, 5.5, 5.5, 0, '#ffd9a8', .2); });
    var g = P(-2.4, -2); R.glow(g[0], g[1], Z + .12, 5, 20, a, '#ffd6a0', .22); g = P(6.45, -1.33); R.glow(g[0], g[1], Z + .14, 3, 3, 0, '#eef4ff', .35); g = P(16.4, .2); R.glow(g[0], g[1], Z + .12, 3.4, 6, a, '#ffd6a0', .24);

    var res = R.finish();
    res.masks = [ring([[-86, -34], [-46.5, -37], [16, -39], [47, -31.6], [84.6, -31], [84.6, 17.6], [76.4, 17.6], [76, 30.4], [55.4, 25], [17.4, 22], [16.4, 26], [-34, 26.5], [-52, 32], [-68.4, 32], [-68, -20], [-86, -21]])];
    if (/[?&]lmstatsB=1/.test(location.search)) console.log('LMSTATS L-performing-arts tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
