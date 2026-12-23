/* Landmark: Clark Place, 455 South 3rd Street, an office tower at Clark Avenue and 3rd Street, with the low public garage behind it.
   Not a project: no dot, no card. Sources and every figure: models/notes-clark-place.md (2026-12-23).
   - Outlines: OpenStreetMap ways 226572662 (tower) and 226572665 (garage).
   - Height: the city's layer, 130 ft (39.6 m); our own reading of the photographs is 40.2 to 40.8 m.
   - Look: three Wikimedia Commons photographs of 2022-03-29. Floors, bands, panes, piers, canopies and the footbridge are counted and measured on them.
   Drawn in the building's own grid: u along Clark Avenue toward the east-south-east, v away from Clark Avenue, 0,0 at the corner of Clark
   Avenue and the car park. The photographs show the footbridge over CLARK AVENUE (to the garage on the other side), not over 3rd Street. */
(function () {
'use strict';
VDMModels.define('L-clark-place', {
  name: 'Clark Place',
  category: 'Non-Tourism',
  lng: -115.1455036, lat: 36.1656376,     // the tower's middle
  clear: 8, rot: -27.93,
  note: 'Outlines: OpenStreetMap ways 226572662 and 226572665 (saved 2026-12-22). Height: City of Las Vegas layer, 130 ft. Look: three Wikimedia ' +
    'Commons photographs of 2022-03-29, all four sides of the tower and the south end of the garage on 3rd Street. ASSUMED: the small units ' +
    'on the tower roof, the far end of the footbridge, and on the garage everything but that one corner: its roof bays, ramp, lamps and plain walls.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#cfccc3', glass: '#1c2f52', coat: .8, light: '#ffe2ae' } });
    function g(u, v) { return [u + 21.5, v - 15.25]; }
    var ZT = 39.62, ZO = 37.65, ZB = 6.17, P = 3.71, BH = 1.25, i, k;

    var CON = R.L.paint('#cbc8bf', .02), CON2 = R.L.paint('#bdbab1', .02), JNT = R.L.paint('#98958c', .01), COP = R.L.paint('#dddbd5', .02), BLOCK = R.L.paint('#c2bfb7', .02), BLK = R.L.paint('#a39e94', .02),
      MUL = R.L.paint('#7d8fa3', .02), SILL = R.L.paint('#a9bac8', .02), BLACK = R.L.paint('#15181d', .01), DARK = R.L.paint('#22262c', .01), METAL = R.L.paint('#b9bfc3', .02), ASPH = R.L.paint('#3a3a3b', .01), ROOF = R.L.concrete(.01, '#b3b0a8'), RCON = R.L.concrete(.01, '#aaa69c');
    function dark(lit) { return R.facade('glass', { H: 60, lit: lit == null ? .05 : lit, albedo: '#1b2c4e', coat: .7, light: '#ffe2ae' }); }
    var BLUE = R.facade('glass', { H: 60, lit: 0, albedo: '#3f8ac8', coat: .9 }), NAVY = [dark(.12), dark(.2), dark(.08)], SHOP = R.facade('glass', { H: 8, lit: .45, albedo: '#23302f', coat: .4, light: '#ffe2ae' });

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L, vb) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, vb == null ? y0 : vb, s0, true); }
    /* glass, one quad a pane: the kit's own window lines and lit ground floor fall outside each pane, rooms run over three panes */
    var VG = 7.45, run = 0;
    function pane(f, s0, s1, n, o, y0, y1, L) { var w = (s1 - s0) / n; run += 1; for (var j = 0; j < n; j++) R.walls([f.at(s0 + j * w, o), f.at(s0 + (j + 1) * w, o)], y0, y1, L, y0 - VG, .12 + 4.5 * (Math.floor(j / 3) + 7 * run) + 1.5 * (j % 3), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }

    /* ================= the tower ================= */
    var A = g(-43, 14.7), B = g(-32.7, 14.7), C = g(-29.55, 11.45), D = g(-29.55, 0), E = g(0, 0), F = g(0, 30.5), G = g(-43, 30.5);
    var GA = face(G, A), AB = face(A, B), BC = face(B, C), CD = face(C, D), DE = face(D, E), EF = face(E, F), FG = face(F, G);
    var DG = .3;                                                                 // the glass stands this far behind the frame
    /* glass in bands: nine bright blue ones 1.25 m high, 3.71 m apart, dark glass between them */
    function glass(f, s0, s1, n, foot) {
      var zb = foot ? 0 : ZB, z = ZO, w = (s1 - s0) / n;
      for (k = 0; k < 9; k++) { var b = 35.85 - P * k; pane(f, s0, s1, n, -DG, b + BH, z, NAVY[k % 3]); pane(f, s0, s1, n, -DG, b, b + BH, BLUE); flat(f, s0, s1, -DG + .03, b - .05, b + .04, SILL); z = b; }
      if (foot) { pane(f, s0, s1, n, -DG, 3, z, NAVY[1]); pane(f, s0, s1, n, -DG, 0, 3, NAVY[1]); [3, 1.95].forEach(function (y) { flat(f, s0, s1, -DG + .03, y - .04, y + .04, MUL); }); }
      for (i = 1; i < n; i++) flat(f, s0 + i * w - .032, s0 + i * w + .032, -DG + .045, zb, ZO, MUL);
      side(f, s0, -DG, 0, zb, ZO, CON2); side(f, s1, -DG, 0, zb, ZO, CON2, true); lid(f, s0, s1, -DG, 0, ZO, CON2, true); if (!foot) lid(f, s0, s1, -DG, 0, zb, CON);
    }
    /* the pale frame: piers, the beam over the glass, joints */
    function frame(f, s0, s1, foot) {
      flat(f, 0, s0, 0, foot, ZT, CON); flat(f, s1, f.l, 0, foot, ZT, CON); flat(f, s0, s1, 0, ZO, ZT, CON);
      [[0, s0], [s1, f.l]].forEach(function (q) { if (q[1] - q[0] < 1) return; for (var z = ZT - 4.4; z > 4; z -= 3.71) flat(f, q[0], q[1], .012, z, z + .04, JNT);
        [.33, .72].forEach(function (t) { var s = q[0] + (q[1] - q[0]) * t; flat(f, s - .025, s + .025, .012, 3.8, ZT - .3, JNT); }); });
      for (var s = s0 + 5; s < s1 - 2; s += 5) flat(f, s - .02, s + .02, .012, ZO, ZT - .3, JNT);
      bar(f, -.06, f.l + .06, -.35, .08, ZT - .16, ZT + .04, COP);
    }
    frame(GA, 2, 14.5, 0); glass(GA, 2, 14.5, 11); frame(AB, 1.3, 9.85, 0); glass(AB, 1.3, 9.85, 7, true); frame(BC, .25, 4.27, 0); glass(BC, .25, 4.27, 4, true);
    frame(CD, .55, 10.1, 0); glass(CD, .55, 10.1, 8, true); frame(DE, 1.5, 28.1, 0); glass(DE, 1.5, 28.1, 21); frame(EF, 1.55, 28.95, 0); glass(EF, 1.55, 28.95, 22);

    /* the foot: a deep plain beam on square columns, the ground floor glazed behind it, on 3rd Street and on Clark Avenue */
    function arcade(f, s0, s1, cols, gap) {
      var ZS = 3.35, d = 1.5, q = s0;
      (gap ? [[s0, gap[0]], [gap[1], s1]] : [[s0, s1]]).forEach(function (p) { flat(f, p[0], p[1], 0, ZS, ZB, CON); });
      if (gap) { flat(f, gap[0], gap[1], -.9, 4.3, ZB, DARK); side(f, gap[0], -.9, 0, ZS, ZB, CON2); side(f, gap[1], -.9, 0, ZS, ZB, CON2, true); }
      lid(f, s0, s1, -d, 0, ZS, CON2, true); pane(f, s0, s1, Math.round((s1 - s0) / 1.35), -d, .25, ZS, SHOP); flat(f, s0, s1, -d + .02, 0, .25, CON2); side(f, s0, -d, 0, 0, ZS, CON2); side(f, s1, -d, 0, 0, ZS, CON2, true);
      for (var s = s0 + (s1 - s0) / Math.round((s1 - s0) / 1.35), q1 = s - s0; s < s1 - .1; s += q1) flat(f, s - .035, s + .035, -d + .03, .25, ZS, BLACK);
      cols.forEach(function (c) { bar(f, c - .65, c + .65, -1.1, -.02, 0, ZS, CON); });
    }
    arcade(GA, 2, 13.6, [7.35]); arcade(DE, 1.5, 28.1, [7.9, 15.1, 23.3], [12.9, 15.6]);
    flat(GA, 13.6, 14.5, 0, 0, ZB, CON);
    [0, 1, 2, 3, 4, 5].forEach(function (j) { flat(GA, .9, 1.75, .02, 3.45 + j * .17, 3.55 + j * .17, DARK); });

    /* the car park side: a blank concrete foot, its joints, a door, two louvres and the way in for cars */
    flat(EF, 1.55, 23.9, 0, 0, ZB, CON2); flat(EF, 23.9, 28.95, 0, 4.35, ZB, CON2); flat(EF, 23.9, 28.95, -4, 0, 4.35, BLACK); side(EF, 23.9, -4, 0, 0, 4.35, DARK); side(EF, 28.95, -4, 0, 0, 4.35, DARK, true); lid(EF, 23.9, 28.95, -4, 0, 4.35, DARK, true); lid(EF, 23.9, 28.95, -4, 0, .06, ASPH);
    flat(EF, 2.1, 23.9, .012, 3.67, 3.72, JNT); [2.1, 8.6, 15, 20.6].forEach(function (s) { flat(EF, s - .025, s + .025, .012, 0, s === 2.1 ? 3.7 : ZB, JNT); });
    flat(EF, 20, 21.2, .015, 0, 3.05, DARK); [[20.1, 21.05, 3.8, 5], [18.4, 18.9, 3.72, 4.15]].forEach(function (q) { for (var z = q[2]; z < q[3] - .05; z += .15) flat(EF, q[0], q[1], .02, z, z + .08, DARK); });

    /* the garage side: no windows, nine bands of rough darker block, joints 8.1 m apart, a smooth strip at the 3rd Street corner */
    flat(FG, 0, FG.l, 0, 0, ZT, BLOCK); flat(FG, FG.l - 1.15, FG.l, .015, 0, ZT, CON); flat(FG, 0, .5, .015, 0, ZT, CON2); bar(FG, -.06, FG.l + .06, -.35, .08, ZT - .16, ZT + .04, COP);
    for (k = 0; k < 9; k++) flat(FG, .5, FG.l - 1.15, .012, 34.85 - 3.66 * k, 36.1 - 3.66 * k, BLK);
    for (i = 0; i < 5; i++) flat(FG, FG.l - 8.5 - 8.08 * i - .03, FG.l - 8.5 - 8.08 * i + .03, .024, 0, ZT - .2, JNT);
    bar(FG, 30.2, 37.4, -.4, 0, ZT, ZT + .35, COP);

    // the roof behind its parapet, the louvred unit that shows over the garage side, and small units (assumed)
    var ring = [A, B, C, D, E, F, G], inn = K.offset(K.orient(ring, true), .35); R.cap(inn, [], ZT - .9, ROOF); R.walls(inn.slice().reverse(), ZT - .9, ZT, CON2, 0);
    var pl = g(-20.6, 26.4); R.box(pl[0], pl[1], ZT - .9, 5, 3.6, 3.3, 0, METAL, R.L.plant(2)); for (var y = 1.1; y < 3.2; y += .3) { R.walls([[pl[0] - 2.53, pl[1] + 1.83], [pl[0] - 2.53, pl[1] - 1.83], [pl[0] + 2.53, pl[1] - 1.83]], ZT - .9 + y, ZT - .9 + y + .09, JNT, 0, 0, true); }
    [[-10, 20, 3.2, 2.4, 1.3], [-14.5, 9.5, 2.4, 2.4, 1.2], [-31, 21.5, 2.6, 2, 1.1]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], ZT - .9, q[2], q[3], q[4], 0, METAL, R.L.plant(1)); });

    /* ================= the entrance in the cut corner: two pale slabs with sloping glass over them ================= */
    var TILT = R.L.paint('#26384f', .03);
    function canopy(ua, vc, z0, z1, bu, bv, zb, tu, tv, zt) {
      // front edge from (ua, wall AB) to (wall CD, vc); the soffit runs back to (bu, bv) at zb; the glass leans back to (tu, tv) at zt
      var a = g(ua, 14.68), c = g(-29.57, vc), a2 = g(bu, 14.68), c2 = g(-29.57, bv), t1 = g(tu, 14.62), t2 = g(-29.6, tv), f = face(a, c), from = { toward: [-1, -1, 1] };
      flat(f, 0, f.l, 0, z0, z1, COP); R.facePoly([[a, z0], [c, z0], [c2, zb], [a2, zb]], CON2, { down: true });
      R.facePoly([[a, z1], [c, z1], [t2, zt], [t1, zt]], TILT, from);
      var n = 9, m1 = [a[0], a[1]], j, h; for (j = 1; j < n; j++) { var x = j / n, p = [a[0] + (c[0] - a[0]) * x, a[1] + (c[1] - a[1]) * x], q = [t1[0] + (t2[0] - t1[0]) * x, t1[1] + (t2[1] - t1[1]) * x]; R.member([p[0] - .03, p[1] - .03, z1 + .03], [q[0] - .03, q[1] - .03, zt + .03], .06, .06, MUL); }
      [.33, .68].forEach(function (x) { R.member([a[0] + (t1[0] - a[0]) * x - .03, a[1] + (t1[1] - a[1]) * x - .03, z1 + (zt - z1) * x + .03], [c[0] + (t2[0] - c[0]) * x - .03, c[1] + (t2[1] - c[1]) * x - .03, z1 + (zt - z1) * x + .03], .06, .06, MUL); });
    }
    canopy(-36.6, 7.3, 7.52, 8.2, -33.9, 10, 6.85, -32.7, 11.45, 13.1);
    canopy(-37.7, 6.05, 3.1, 4.05, -34.6, 9.3, 3.1, -33.9, 10, 6.85);
    [[-36.1, 8.9], [-35.2, 7.9]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], 0, .3, .3, 3.1, .8, DARK, DARK); });
    /* a small fan palm: a short trunk, a round head of short leaves */
    function fan(x, y, y0) { var LF = R.L.leaf('#55683a', .4), h = y0 + .7 + R.rand() * .5, a0 = R.rand() * 6; R.cyl(x, y, .16, y0, h, 5, R.L.paint('#6a5a48', .02));
      for (var n = 0; n < 9; n++) { (function (n) { var a = a0 + n * .7, up = .2 + .7 * R.rand(), c = Math.cos(a), q = Math.sin(a); R.surface(function (s, t) { var w = .75 * Math.sin(Math.PI * (.15 + .8 * s)) * (t - .5); return [x + c * 1.05 * s - q * w, y + q * 1.05 * s + c * w, h + up * s * 1.3 - .7 * s * s]; }, 2, 1, LF, { both: true }); })(n); } }
    // the paved corner, two low walled beds with fan palms
    R.cap(K.orient([g(-43, .4), g(-29.8, .4), g(-29.6, 11.4), g(-32.7, 14.6), g(-43, 14.6)], true), [], .05, R.L.paving('#a48b7c', .8));
    [[-39.7, 11.6, 4.2, 1.8], [-33, 3.4, 1.8, 4.2]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], 0, q[2], q[3], .6, 0, CON, R.L.paint('#5c5040', .01)); for (var j = -1; j < 2; j++) fan(p[0] + (q[2] > q[3] ? j * 1.4 : 0), p[1] + (q[2] > q[3] ? 0 : j * 1.4), .6); });

    /* ================= the footbridge over Clark Avenue, second floor to the garage across the street ================= */
    var bE = face(g(-14.3, -24.75), g(-14.3, -1.45)), bW = face(g(-17, -1.45), g(-17, -24.75)), WIN = R.facade('glass', { H: 8, lit: .5, albedo: '#35506a', coat: .7, light: '#ffe8c4' });
    [bE, bW].forEach(function (f) {
      flat(f, 0, f.l, 0, 4.45, 6.05, CON2); pane(f, 0, f.l, 20, -.12, 6.05, 7.4, WIN); flat(f, 0, f.l, 0, 7.4, 8.05, CON2); flat(f, 0, f.l, .16, 8.05, 8.38, COP); lid(f, 0, f.l, -.12, 0, 6.05, CON2); lid(f, 0, f.l, 0, .16, 8.05, COP, true);
      for (var s = f.l / 20; s < f.l - .1; s += f.l / 20) flat(f, s - .035, s + .035, -.08, 6.05, 7.4, BLACK); for (s = 5.8; s < f.l; s += 5.8) flat(f, s - .02, s + .02, .012, 4.45, 6.05, JNT);
    });
    R.cap(K.orient([g(-17.16, -24.75), g(-14.14, -24.75), g(-14.14, -1.45), g(-17.16, -1.45)], true), [], 8.38, R.L.paint('#cfd1d0', .02)); R.cap(K.orient([g(-17, -24.75), g(-14.3, -24.75), g(-14.3, -1.45), g(-17, -1.45)], true), [], 4.45, CON2, true);
    // the dark joint where it meets the tower, and the porch under its first metres
    var jn = g(-15.65, -.5); R.box(jn[0], jn[1], 4.35, 2.5, 1.95, 3.75, 0, DARK, DARK);
    var po = g(-15.65, -2.65); R.box(po[0], po[1], 3.3, 3.3, 5.3, 1.02, 0, CON, CON); R.cap(K.orient([g(-17.3, -5.3), g(-14, -5.3), g(-14, 0), g(-17.3, 0)], true), [], 3.3, CON2, true);
    [-5, -2].forEach(function (v) { var p = g(-15.65, v); R.box(p[0], p[1], 0, 3.1, .6, 3.3, 0, CON, CON); });

    /* ================= the public garage: one storey over the street, parking on its roof ================= */
    var GW = -42, GS = 33.2, ZD = 4.05, ZP = 4.6;
    var TAN = R.L.paint('#b3a48e', .02), TANL = R.L.paint('#c2b59f', .02), RIB = R.L.paint('#8f8371', .02), RIBJ = R.L.paint('#7d7262', .01), DECK = R.L.paint('#8f8c86', .01), DJ = R.L.paint('#7c7974', .01), LINE = R.L.paint('#d6d4cc', .02), RAIL = R.L.paint('#dcdcd8', .02);
    var out = [[GW, GS], [29.4, GS], [29.4, 62.5], [16.5, 62.5], [16.5, 118.9], [-14.8, 118.9], [-14.8, 121.8], [-26.8, 121.8], [-26.8, 119.2], [-36.4, 119.2], [-36.4, 113.9], [GW, 113.9]];
    var gr = K.orient(out.map(function (p) { return g(p[0], p[1]); }), true);
    var RU0 = -7.6, RU1 = -1.4, RV0 = 78, RV1 = 104;                                 // the ramp down from the roof (place assumed)
    var hole = [g(RU0, RV0), g(RU0, RV1), g(RU1, RV1), g(RU1, RV0)];
    R.cap(gr, [hole], ZD, DECK);
    for (i = 0; i < gr.length; i++) { var p0 = out[i], p1 = out[(i + 1) % out.length]; if ((p0[1] === 62.5 && p1[1] === 62.5) || (p0[0] === 16.5 && p1[0] === 16.5)) continue;     // City Centre Place stands against these two
      var f = face(g(p0[0], p0[1]), g(p1[0], p1[1])); if (p1[0] === GW && p0[0] === GW) f = face(g(GW, 113.9), g(GW, 50.4));
      flat(f, 0, f.l, 0, 0, ZP, TAN); bar(f, 0, f.l, -.22, .05, ZP - .12, ZP + .05, TANL); R.walls([f.at(f.l, -.22), f.at(0, -.22)], ZD, ZP, TAN, 0, 0, true);
      flat(f, 0, f.l, .02, 0, .5, TANL); }
    /* the photographed corner on 3rd Street: ribbed and smooth bands, the way in, a recess, a tan panel, a low wall */
    var T = face(g(GW, 50.4), g(GW, GS)), L = T.l; function sv(v) { return 50.4 - v; }     // measured from the south end: sv(GS + metres)
    flat(T, 0, L, 0, 2.68, ZP, RIB); bar(T, 0, L, 0, .1, 2.68, 2.84, TANL, true); bar(T, 0, L, 0, .16, 3.22, 3.52, TANL, true); bar(T, 0, L, 0, .16, 3.62, 3.97, TANL, true); bar(T, 0, L, -.22, .08, ZP - .1, ZP + .05, TANL); R.walls([T.at(L, -.22), T.at(0, -.22)], ZD, ZP, TAN, 0, 0, true);
    for (var s = .35; s < L; s += .35) { flat(T, s - .03, s + .03, .012, 3.97, ZP - .1, RIBJ); flat(T, s - .03, s + .03, .012, 2.84, 3.22, RIBJ); }
    var e0 = L - 12.6, e1 = L - 5; flat(T, 0, e0, 0, 0, 2.68, TAN); lid(T, e0, e1, -5, 0, 2.68, DARK, true); lid(T, e0, e1, -5, 0, .06, ASPH); flat(T, e0, e1, -5, 0, 2.68, BLACK); side(T, e0, -5, 0, 0, 2.68, DARK); side(T, e1, -5, 0, 0, 2.68, DARK, true);
    flat(T, e1, L - 4.2, 0, 0, 2.68, TAN); flat(T, L - 4.2, L - 3.1, -.9, 1, 2.68, BLACK); side(T, L - 4.2, -.9, 0, 1, 2.68, TAN); side(T, L - 3.1, -.9, 0, 1, 2.68, TAN, true); flat(T, L - 3.1, L, 0, 1, 2.68, TANL); flat(T, L - 1.2, L - 1.05, .012, 1, 2.68, RIBJ); lid(T, L - 4.2, L - 3.1, -.9, 0, 1, TAN);
    bar(T, L - 4.2, L, 0, .1, .92, 1.05, TANL, true); flat(T, L - 4.2, L, 0, .45, .92, RIB); bar(T, L - 4.2, L, 0, .12, 0, .45, TANL); flat(T, e1 + .1, L - 4.3, .03, 1.5, 2.6, R.L.paint('#23407a', .03)); flat(T, L - 8.1, L - 5.2, .13, 2.9, 3.2, R.L.paint('#243a5e', .03)); bar(T, e0 + 2.6, e1 - .2, .3, .45, 2.34, 2.48, R.L.paint('#d8b21c', .03), true);
    { var c5 = T.at(L - 5.95, .16); R.letters3D(c5[0], c5[1], 3.24, .5, -Math.PI / 2, { name: '455', style: 'painted', albedo: '#22211f', font: '700', depth: .06, out: .03, rows: 10 }); }
    // the white rail along the roof edge there
    [.32, .62].forEach(function (h) { var a = T.at(0, -.12), b = T.at(L, -.12); R.member([a[0], a[1], ZP + h], [b[0], b[1], ZP + h], .05, .05, RAIL); }); for (s = .1; s < L; s += 1.85) { var rp = T.at(s, -.12); R.box(rp[0], rp[1], ZP, .05, .05, .64, 0, RAIL, RAIL); }
    // on the roof at that corner: a tan shaft with a tall round duct, a flat metal canopy, a second duct
    var sh = g(-38.7, 34.6); R.box(sh[0], sh[1], ZD, 2.6, 2, 2.05, 0, TAN, METAL); R.box(sh[0], sh[1], ZD + 2.05, 2.75, 2.15, .28, 0, METAL, METAL); R.cyl(sh[0], sh[1], .8, ZD + 2.3, ZD + 4, 18, METAL); R.cyl(sh[0], sh[1], .88, ZD + 4, ZD + 5.4, 18, METAL);
    var ca = g(-33.4, 36.95); R.box(ca[0], ca[1], 6, 8.8, 2.9, .38, 0, METAL, METAL); R.cap(K.rect(ca[0], ca[1], 8.8, 2.9, 0), [], 6, DARK, true); [[-4, 1.2], [4, 1.2], [4, -1.2], [0, 1.2]].forEach(function (q) { R.box(ca[0] + q[0], ca[1] + q[1], ZD, .18, .18, 1.95, 0, METAL, METAL); });
    var d2 = g(-23.5, 35.4); R.cyl(d2[0], d2[1], .95, ZD, 9, 18, METAL);

    /* the roof: joints, marked bays, one ramp opening, lamp posts: the plain form of a garage roof, ASSUMED (no picture shows it) */
    function stripe(u0, v0, u1, v1, L, z) { var a = g(u0, v0), b = g(u1, v1); R.cap([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], [], z || ZD + .03, L); }
    for (s = 40; s < 118; s += 9) stripe(GW + .3, s - .04, s < 62 ? 29.1 : 16.2, s + .04, DJ, ZD + .015);
    function row(u, d, v0, v1) { for (var v = v0; v <= v1 + .01; v += 2.7) stripe(Math.min(u, u + d * 5.2), v - .07, Math.max(u, u + d * 5.2), v + .07, LINE); }
    row(GW + .3, 1, 41.3, 111.5); [-24, -6, 10].forEach(function (u, j) { var ramp = j === 1; [[-1, 0], [1, 0]].forEach(function (q) { if (ramp) { row(u, q[0], 41.3, 73.7); row(u, q[0], 108.8, 114.2); } else row(u, q[0], 41.3, 114.2); });
      (ramp ? [[41.3, 73.7], [108.8, 114.2]] : [[41.3, 114.2]]).forEach(function (r) { stripe(u - .07, r[0], u + .07, r[1], LINE); }); });
    row(29, -1, 38.6, 60.2);
    // the ramp: its slope, side walls, low walls round the opening
    var rs = [[g(RU0, RV0), .3], [g(RU1, RV0), .3], [g(RU1, RV1), ZD], [g(RU0, RV1), ZD]]; R.facePoly(rs, R.L.paint('#6f6c67', .01), { toward: [0, 0, 1] });
    var rw = face(g(RU0, RV1), g(RU0, RV0)), re = face(g(RU1, RV0), g(RU1, RV1)), rn = face(g(RU0, RV0), g(RU1, RV0));
    [[rw, 1], [re, 1], [rn, 1]].forEach(function (q) { var f = q[0]; bar(f, 0, f.l, 0, .2, ZD, ZD + .95, TAN); R.walls([f.at(f.l, 0), f.at(0, 0)], .3, ZD + .95, TAN, 0, 0, true); });
    [[-24, 48], [-24, 74], [-24, 100], [10, 48], [10, 74], [10, 100]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], ZD, .5, .5, .7, 0, RCON, RCON); R.box(p[0], p[1], ZD + .7, .14, .14, 6, 0, DARK, DARK); R.box(p[0], p[1], ZD + 6.7, 1.7, .3, .12, 0, DARK, DARK); R.box(p[0], p[1], ZD + 6.66, 1.5, .24, .04, 0, R.L.light('#ffe6bc', 1.1), R.L.light('#ffe6bc', 1.1)); R.glow(p[0], p[1], ZD + .1, 6, 6, 0, '#ffd9a0', .16); });

    var r = R.finish();
    r.masks = [K.offset(K.orient([g(-43, 0), E, F, G], true), -.3), K.offset(gr, -.2)];
    if (/[?&]lmstats=(1|clark)/.test(location.search)) console.log('LMSTATS L-clark-place tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
