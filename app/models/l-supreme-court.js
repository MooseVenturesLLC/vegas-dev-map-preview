/* Landmark: the Supreme Court of Nevada in Las Vegas, 408 East Clark Avenue (opened 2017). Not a project: no dot, no card.
   Sources, every figure and what is assumed: models/notes-supreme-court.md (2026-12-23).
   - Look and proportions: a photograph of the finished building from the corner of Clark Avenue and 4th Street, taken 2018-09-13
     (Wikimedia Commons). It wins over the approved drawing of 2015 wherever they differ.
   - Size: the width along Clark Avenue comes from the OpenStreetMap outline (way 227012808); everything else is measured by us on the photograph
     with a camera worked out from it. No height is published. The outline runs 17 m further south than the building in the photograph.
   - The east and south sides are in no picture: plain stone with the same courses. */
(function () {
'use strict';
VDMModels.define('L-supreme-court', {
  name: 'Supreme Court of Nevada',
  category: 'Non-Tourism',
  lng: -115.144723, lat: 36.164615,       // x runs along Clark Avenue toward the east-south-east, y along 4th Street toward the north-north-east
  clear: 10, rot: -27.7,
  note: 'Look and proportions: a photograph of the finished building, 2018-09-13 (Wikimedia Commons, State appellate courthouse, Las Vegas). Width: OpenStreetMap way 227012808. ' +
    'Heights measured by us on the photograph, not published: wall top 10.5 m, dome 18.6 m, tip of the sword 24.8 m. East and south sides plain: in no picture.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4e2', material: { stone: '#d9d7d2', glass: '#2d4a46', coat: .3, light: '#ffe6bc' } });
    var W = -20.3, E = 21.3, S = -7.4, N = 21.4, ZT = 10.5, ZE = 7.85, ZS = 3.5, PC = .78, MV = 7.59, ZR = 9.9;   // walls; wall top, column heads, string course; middle of the two porticoes; flat roof
    var STONE = R.L.stoneBlock('#bdbbb5'), SMOOTH = R.L.paint('#c6c4be', .02), COLM = R.L.paint('#cfcdc7', .02), SHADE = R.L.paint('#a9a7a2', .01), DEEP = R.L.paint('#6d6c69', .01),
      SHUT = R.L.paint('#35504b', .02), SLAT = R.L.paint('#263936', .01), PANE = R.facade('glass', { H: 14, lit: .4, albedo: '#33534e', coat: .3, light: '#ffe2b0' }), WOOD = R.L.paint('#7a5430', .02), WOODD = R.L.paint('#4b3320', .01),
      ROOF = R.L.roof(.24), METAL = R.L.paint('#a3a4a1', .02), SEAM = R.L.paint('#7f817f', .01), DOME = R.L.shell('#2e3632', .02, 60), RIB = R.L.shell('#222a26', .01, 60), BLACK = R.L.shell('#141517', .01, 60),
      GOLD = R.L.shell('#c8943a', .06, 60), IRON = R.L.paint('#1b1c1e', .01), HEDGE = R.L.leaf('#3f5a34', .05);

    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], rot: Math.atan2(y, x), at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, 0, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, 0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    /* a course that runs round a ring: stands out by o, from y0 to y1, with its top and its underside */
    function course(ring, o, y0, y1, L) { var r = K.offset(ring, -o); R.walls(r, y0, y1, L); R.cap(r, [ring.slice().reverse()], y1, L); R.cap(r, [ring.slice().reverse()], y0, L, true); }
    /* a cornice whose face leans out from o0 at y0 to o1 at y1, closed on top */
    function lean(ring, o0, o1, y0, y1, L) { var a = K.offset(ring, -o0), b = K.offset(ring, -o1); a.forEach(function (p, i) { var j = (i + 1) % a.length, d = face(p, a[j]); R.facePoly([[p, y0], [a[j], y0], [b[j], y1], [b[i], y1]], L, { toward: d.n }); }); R.cap(b, [ring.slice().reverse()], y1, L); }
    function archPts(f, s, hw, y0, ys, o) { var p = [[f.at(s - hw, o), y0], [f.at(s + hw, o), y0]], i; for (i = 0; i <= 8; i++) { var a = Math.PI * i / 8; p.push([f.at(s + hw * Math.cos(a), o), ys + hw * Math.sin(a)]); } return p; }
    function arch(f, s, hw, y0, ys, o, L) { R.facePoly(archPts(f, s, hw, y0, ys, o), L, { toward: f.n }); }
    /* tall arched window of the pediment block: moulded ring, dark reveal, one tall pane */
    function archWin(f, s, hw, y0, ys, o, pane) { arch(f, s, hw + .2, y0 - .15, ys, o + .04, SMOOTH); arch(f, s, hw, y0, ys, o + .07, DEEP); arch(f, s, hw - .12, y0 + .08, ys, o + .09, pane); bar(f, s - hw - .25, s + hw + .25, o, o + .14, y0 - .3, y0 - .14, SMOOTH); }
    /* small street-level arch with its keystone */
    function lowArch(f, s, hw, ys) { arch(f, s, hw, .1, ys, .04, DEEP); arch(f, s, hw - .14, .1, ys - .03, .06, SLAT); bar(f, s - .15, s + .15, 0, .16, ys + hw - .02, ys + hw + .4, SMOOTH, true); }
    function rectWin(f, s, hw, pane) { var y0 = 4.32, y1 = 6.8; flat(f, s - hw - .2, s + hw + .2, .05, y0 - .14, y1 + .2, SMOOTH); bar(f, s - hw - .26, s + hw + .26, 0, .13, y1 + .2, y1 + .3, SMOOTH, true); flat(f, s - hw, s + hw, .07, y0, y1, DEEP); flat(f, s - hw + .08, s + hw - .08, .09, y0 + .06, y1 - .08, pane); flat(f, s - .03, s + .03, .11, y0, y1, SLAT); }
    function column(x, y, r, y0, y1, seg) { R.box(x, y, y0, r * 2.6, r * 2.6, .16, 0, COLM); R.lathe(x, y, [[r * 1.2, y0 + .16], [r * 1.2, y0 + .3], [r, y0 + .38], [r * .88, y1 - r * .8], [r * 1.2, y1 - r * .35]], seg, COLM); R.box(x, y, y1 - r * .35, r * 2.6, r * 2.6, r * .35, 0, COLM, null, true); }
    /* carved console under the cornice: a deep head that curves back to a thin foot */
    function console_(f, s, y0, y1, d) { var h = y1 - y0, pr = [[.1, y0], [.16, y0 + h * .3], [d * .62, y0 + h * .66], [d, y1 - h * .12], [d, y1]], w = .17, i; for (i = 0; i < 4; i++) R.facePoly([[f.at(s - w, pr[i][0]), pr[i][1]], [f.at(s + w, pr[i][0]), pr[i][1]], [f.at(s + w, pr[i + 1][0]), pr[i + 1][1]], [f.at(s - w, pr[i + 1][0]), pr[i + 1][1]]], COLM, { toward: f.n });
      [-1, 1].forEach(function (m) { var q = pr.map(function (p) { return [f.at(s + m * w, p[0]), p[1]]; }); q.push([f.at(s + m * w, 0), y1]); q.push([f.at(s + m * w, 0), y0]); var a = f.at(0, 0), b = f.at(m, 0); R.facePoly(q, SHADE, { toward: [b[0] - a[0], b[1] - a[1], 0] }); }); }
    /* plain stone letters as flat strokes on a 4 by 6 grid (few triangles, and they read as clean capitals) */
    var FONT = { S: '46 16 05 04 13 33 42 41 30 10 01', U: '06 01 10 30 41 46', P: '00 06 36 45 44 33 03', R: '00 06 36 45 44 33 03|23 40', E: '46 06 00 40|03 33', M: '00 06 23 46 40', C: '45 36 16 05 01 10 30 41', O: '16 36 45 41 30 10 01 05 16', T: '06 46|26 20', F: '00 06 46|03 33', N: '00 06 40 46', V: '06 20 46', A: '00 26 40|12 32', D: '00 06 26 44 42 20 00', L: '06 00 40' };
    function words(f, s, o, y0, h, w, str, L) { var u = h / 6, adv = w / (str.length - .28), cw = adv * .72 / 4, t = u * .62, x = s - w / 2; str.split('').forEach(function (c, k) { (FONT[c] ? FONT[c].split('|') : []).forEach(function (run) { var p = run.split(' ').map(function (q) { return [x + k * adv + q[0] * cw, y0 + q[1] * u]; });
      for (var i = 0; i + 1 < p.length; i++) { var a = p[i], b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l * t, dy = (b[1] - a[1]) / l * t, e = .6; R.facePoly([[f.at(a[0] - dx * e - dy, o), a[1] - dy * e + dx], [f.at(a[0] - dx * e + dy, o), a[1] - dy * e - dx], [f.at(b[0] + dx * e + dy, o), b[1] + dy * e - dx], [f.at(b[0] + dx * e - dy, o), b[1] + dy * e + dx]], L, { toward: f.n }); } }); }); }

    /* ================= the body: ground storey, string course, upper storey, the deep bracketed band and cornice all round ================= */
    var ring = [[W, S], [E, S], [E, N], [W, N]], cf = face([E, N], [W, N]), ff = face([W, N], [W, S]), ef = face([E, S], [E, N]), sf = face([W, S], [E, S]), i, s;   // Clark Avenue, 4th Street, east, south
    function cs(u) { return E - u; } function fs(v) { return N - v; }
    R.walls(ring, 0, ZR, STONE); course(ring, .12, 0, .5, SMOOTH); course(ring, .1, ZS - .3, ZS - .12, SMOOTH); course(ring, .24, ZS - .12, ZS, SMOOTH);
    course(ring, .14, ZE, 8.6, SMOOTH); course(ring, .26, 8.6, 8.8, SMOOTH); course(ring, .06, 8.8, 9.85, SMOOTH); course(ring, .52, 9.85, 10.05, SMOOTH); lean(ring, .46, .6, 10.05, ZT, SMOOTH);
    var inn = K.offset(ring, .45); R.cap(ring, [inn.slice().reverse()], ZT, SMOOTH); R.walls(inn.slice().reverse(), ZR, ZT, SMOOTH); R.cap(inn, [], ZR, ROOF);
    for (i = 0; i < 12; i++) { s = -18.87 + i * 1.285; if (s < -5.2) console_(cf, cs(s), 8.82, 9.85, .5); s = 2 * PC + 18.87 - i * 1.285; if (s > 6.8) console_(cf, cs(s), 8.82, 9.85, .5); }
    for (i = 0; i < 7; i++) { console_(ff, fs(20.3 - i * 1.21), 8.82, 9.85, .5); console_(ff, fs(2 * MV - 20.3 + i * 1.21), 8.82, 9.85, .5); } console_(ff, fs(S + 1.05), 8.82, 9.85, .5);

    /* Clark Avenue, upper storey: five windows each side of the portico between round half columns, small urns below; arches at the street */
    [-1, 1].forEach(function (m) { for (var i = 0; i < 5; i++) { var u = PC + m * (8.78 + i * 2.42); rectWin(cf, cs(u), .5, i % 3 === 1 ? PANE : SHUT); lowArch(cf, cs(PC + m * (8.2 + i * 2.46)), .88, 1.4); R.lathe(u, N + .3, [[.16, ZS], [.1, ZS + .16], [.36, ZS + .34], [.4, ZS + .5]], 6, COLM); }
      for (i = 0; i < (m < 0 ? 6 : 5); i++) column(PC + m * (7.57 + i * 2.42), N + .12, .27, ZS, ZE, 8); });
    /* 4th Street, upper storey: three windows each side of the portico between plain flat pilasters */
    [-1, 1].forEach(function (m) { for (var i = 0; i < 3; i++) { rectWin(ff, fs(MV + m * (6.23 + i * 2.67)), .53, i === 1 ? PANE : SHUT); lowArch(ff, fs(MV + m * (5.66 + i * 2.7)), .7, 1.6); var s = fs(MV + m * (4.67 + i * 2.72)); bar(ff, s - .38, s + .38, 0, .12, ZS, ZE, COLM); } });
    /* the corner blocks: deep-jointed courses on both faces */
    [[cf, cs(W + 1.4), cs(W) + .12], [cf, -.12, 1.3], [ff, -.12, 1.07], [ff, fs(S + 1.9), fs(S) + .12]].forEach(function (q) { for (var i = 0; i < 6; i++) bar(q[0], q[1], q[2], 0, .12, ZS + .04 + i * .72, ZS + .64 + i * .72, SMOOTH, true); });

    /* ================= the Clark Avenue portico: four square pillars, three tall arched windows, three wooden doorways, the lettered block, the pediment ================= */
    var PW = 5.86, PN = 24.89, PI = 24.12, PZ = 7.49, GW = 6.29, GF = 25.3, X0 = PC - PW, X1 = PC + PW, bk = [[X0, N], [X1, N], [X1, PI], [X0, PI]], fr = [[X0, N], [X1, N], [X1, PN], [X0, PN]], pf = face([X1, PI], [X0, PI]), hf = face([X1, PN], [X0, PN]), pe = face([X1, N], [X1, PN]), pw = face([X0, PN], [X0, N]);
    R.walls(bk, 0, PZ, STONE); R.walls(fr, PZ, 9.95, SMOOTH); R.cap(fr, [], PZ, SHADE, true); course(fr, .2, PZ, PZ + .16, SMOOTH); course(fr, .14, 9.28, 9.45, SHADE); lean(fr, .2, .42, 9.45, 9.95, SMOOTH);
    [0, 3.57, 7.13, 11.04].forEach(function (s) { var a = s, b = s + .68, d = PN - PI; bar(pf, a, b, 0, d - .04, .95, 6.4, SMOOTH); bar(pf, a - .16, b + .16, -.1, d + .12, 0, .97, SMOOTH); bar(pf, a - .05, b + .05, 0, d, 6.4, 6.95, COLM, true); bar(pf, a - .16, b + .16, 0, d + .1, 6.95, PZ, COLM, true);   // plinth, shaft, carved head
      [.2, .34, .48].forEach(function (q) { flat(pf, a + q - .025, a + q + .025, d - .03, 1.1, 6.3, SHADE); }); });                                                                                                   // the flutes
    [2.14, 5.7, 9.4].forEach(function (s, i) { archWin(pf, s, .9, 4.38, 5.95, 0, SHUT); flat(pf, s - .85, s + .85, .05, 3.2, 3.88, SHADE); flat(pf, s - .77, s + .77, .07, 3.28, 3.8, SMOOTH);
      flat(pf, s - 1.12, s + 1.12, .06, 0, 2.7, WOOD); flat(pf, s - .84, s + .84, .09, .05, 2.2, WOODD); [-.41, .41].forEach(function (d) { [[.2, .75], [.88, 1.4], [1.52, 2.08]].forEach(function (z) { flat(pf, s + d - .3, s + d + .3, .12, z[0], z[1], WOOD); }); });
      if (i === 1) R.facePoly([[pf.at(s - 1.25, .3), 2.6], [pf.at(s + 1.25, .3), 2.6], [pf.at(s, .3), 3.12]], WOODD, { toward: pf.n }); bar(pf, s - 1.2, s + 1.2, 0, .28, 2.6, i === 1 ? 2.68 : 2.84, WOODD, true); });
    [pw, pe].forEach(function (f) { var c = f === pw ? 1.85 : f.l - 1.85; archWin(f, c, .78, 4.4, 6.08, 0, SHUT); flat(f, c - .8, c + .8, .05, .05, 2.7, SLAT); });
    // the pediment: a thick raking cornice, a moulding below it, a carved round seal shown as a plain disc
    var P3 = function (x, y, z) { return [[PC + x, y], z]; }, AP = 13.8, EV = 10.67, UN = [0, 1, 0], seal = function (r, y, L) { var a = []; for (var i = 0; i < 20; i++) { var t = i / 20 * Math.PI * 2; a.push(P3(r * Math.cos(t), y, 11.05 + 1.05 * r * Math.sin(t))); } R.facePoly(a, L, { toward: UN }); };
    R.facePoly([P3(PW, PN, 9.95), P3(-PW, PN, 9.95), P3(-PW, PN, 10.25), P3(0, PN, AP - .55), P3(PW, PN, 10.25)], STONE, { toward: UN }); seal(.95, PN + .05, SMOOTH); seal(.78, PN + .08, SHADE); seal(.68, PN + .1, SMOOTH);
    [1, -1].forEach(function (m) {
      R.facePoly([P3(m * GW, GF, EV), P3(0, GF, AP), P3(0, GF, AP - .62), P3(m * GW, GF, EV - .7)], SMOOTH, { toward: UN });                        // raking face
      R.facePoly([P3(m * GW, GF, EV - .7), P3(0, GF, AP - .62), P3(0, PN, AP - .62), P3(m * GW, PN, EV - .7)], SHADE, { down: true });
      R.facePoly([P3(m * (GW - .5), PN + .2, 9.97), P3(0, PN + .2, AP - .62), P3(0, PN + .2, AP - 1.05), P3(m * (GW - 1.35), PN + .2, 9.97)], SMOOTH, { toward: UN });
      R.facePoly([P3(m * (GW - 1.45), PN + .06, 9.97), P3(0, PN + .06, AP - 1.05), P3(0, PN + .06, AP - 1.35), P3(m * (GW - 2.05), PN + .06, 9.97)], SHADE, { toward: UN });
      R.facePoly([P3(m * GW, 24, EV - .7), P3(m * GW, GF, EV - .7), P3(m * GW, GF, EV), P3(m * GW, 24, EV)], SMOOTH, { toward: [m, 0, 0] });
      R.asRoof(function () { R.facePoly([P3(m * GW, 24, EV), P3(m * GW, GF, EV), P3(0, GF, AP), P3(0, 24, AP)], SMOOTH, { toward: [m * .4, 0, 1] }); });
      R.facePoly([P3(m * GW, 24, EV - .7), P3(m * GW, 24, EV), P3(0, 24, AP), P3(0, 24, AP - .6)], SMOOTH, { toward: [0, -1, 0] });
      // the ribbed grey metal roof behind it, back to the drum of the dome
      var RB = 10, drop = .42; R.asRoof(function () { R.facePoly([P3(m * GW, RB, EV - drop), P3(m * GW, 24, EV - drop), P3(0, 24, AP - drop), P3(0, RB, AP - drop)], METAL, { toward: [m * .4, 0, 1] }); });
      R.facePoly([P3(m * GW, RB, ZR), P3(m * GW, 24, ZR), P3(m * GW, 24, EV - drop), P3(m * GW, RB, EV - drop)], METAL, { toward: [m, 0, 0] });
      for (var y = RB + .3; y < 24; y += .62) R.facePoly([P3(m * GW, y, EV - drop + .03), P3(m * GW, y + .1, EV - drop + .03), P3(0, y + .1, AP - drop + .03), P3(0, y, AP - drop + .03)], SEAM, { toward: [m * .4, 0, 1] });
      R.facePoly([P3(m * GW, RB, ZR), P3(m * GW, RB, EV - drop), P3(0, RB, AP - drop), P3(0, RB, ZR)], SMOOTH, { toward: [0, -1, 0] }); });
    words(hf, cs(.9) - (E - X1), .03, 8.34, .54, 10.9, 'SUPREME COURT OF NEVADA', DEEP);      // the smaller second line (Nevada Court of Appeals) does not read at the map's distance: left off

    /* ================= the 4th Street portico: four round columns, a tall flat block with the same two lines, a deep leaning cornice ================= */
    var QT = 10.96, QE = 7.83, QH = 4.45, QO = 1, qf = face([W - QO, MV + QH], [W - QO, MV - QH]), qr = [[W - QO, MV - QH], [W + 3, MV - QH], [W + 3, MV + QH], [W - QO, MV + QH]];
    R.walls(qr, QE, QT, SMOOTH); R.cap(qr, [], QE, SHADE, true); R.cap(qr, [], QT, SMOOTH); course(qr, .1, QE, QE + .16, SMOOTH); course(qr, .1, 9.95, 10.12, SMOOTH); lean(qr, .12, .4, 10.12, 10.78, SMOOTH); course(qr, .44, 10.78, QT, SMOOTH);
    for (s = .1; s < qf.l; s += .36) flat(qf, s, s + .17, .06, 9.68, 9.88, COLM);
    [-3.84, -1.28, 1.28, 3.84].forEach(function (d) { column(W - QO + .45, MV + d, .36, .25, QE, 12); });
    bar(qf, -.2, qf.l + .2, -QO, .15, 0, .25, SMOOTH); [-2.56, 0, 2.56].forEach(function (d) { var c = fs(MV + d); flat(ff, c - .75, c + .75, .05, .45, 6.9, SMOOTH); flat(ff, c - .55, c + .55, .08, .6, 6.7, SHUT); flat(ff, c - .55, c + .55, .1, 3.35, 3.5, SLAT); flat(ff, c - .03, c + .03, .1, .6, 6.7, SLAT); });
    words(qf, qf.l / 2 - .1, .03, 9.03, .54, 7.8, 'SUPREME COURT OF NEVADA', DEEP);

    /* ================= the dome: a pale eight-sided drum, a low ribbed dome of dark grey-green copper, a black open lantern, the gold Lady Justice ================= */
    var CX = .2, CY = 6.2, dr = [], a, j, D0 = 15.52, DR = 2.9, DH = 3.1; for (i = 0; i < 8; i++) { a = (i + .5) / 8 * Math.PI * 2; dr.push([CX + 3.75 / Math.cos(Math.PI / 8) * Math.cos(a), CY + 3.75 / Math.cos(Math.PI / 8) * Math.sin(a)]); }
    R.walls(dr, ZR, 15.4, SMOOTH); course(dr, .16, 14.75, 14.95, SMOOTH); lean(dr, .16, .45, 14.95, 15.45, SMOOTH); R.cap(dr, [], 15.45, SMOOTH);
    R.lathe(CX, CY, [[3.08, 15.45], [3.08, D0 + .06], [2.88, D0 + .06]], 32, RIB); R.asRoof(function () { R.dome(CX, CY, DR, D0, DH, DOME, 32, 8); });
    for (i = 0; i < 28; i++) { a = i / 28 * Math.PI * 2; var pv = null; for (j = 0; j <= 5; j++) { var t = j / 5 * 1.27, p = [CX + (DR + .015) * Math.cos(t) * Math.cos(a), CY + (DR + .015) * Math.cos(t) * Math.sin(a), D0 + (DH + .015) * Math.sin(t)]; if (pv) R.member(pv, p, .07, .06, RIB); pv = p; } }
    R.lathe(CX, CY, [[.95, 18.45], [.95, 18.62], [.82, 18.72], [.7, 18.95], [.62, 19.05]], 12, BLACK); R.lathe(CX, CY, [[.62, 20.72], [.7, 20.85], [.78, 21.05], [.78, 21.15], [.36, 21.22]], 12, BLACK); R.cyl(CX, CY, .2, 19, 20.8, 6, BLACK, BLACK);
    for (i = 0; i < 8; i++) { a = (i + .5) / 8 * Math.PI * 2; R.member([CX + .57 * Math.cos(a), CY + .57 * Math.sin(a), 19], [CX + .57 * Math.cos(a), CY + .57 * Math.sin(a), 20.8], .16, .16, BLACK); }
    // Lady Justice as photographed from the corner: the sword raised to the north-east, the scales held out to the south-west
    var J = function (r, z) { return [CX + r * .72, CY + r * .69, z]; };
    R.lathe(CX, CY, [[.18, 21.15], [.33, 21.35], [.35, 21.55], [.22, 21.78], [.3, 21.85], [.36, 22.1], [.3, 22.7], [.19, 23.12], [.26, 23.5], [.22, 23.66], [.08, 23.74], [.08, 23.8], [.14, 23.88], [.14, 24.05], [.03, 24.16]], 10, GOLD);
    [[J(.18, 23.55), J(.6, 23.46), .11], [J(.6, 23.46), J(.79, 23.8), .1], [J(.78, 23.75), J(1.07, 24.75), .06], [J(-.18, 23.55), J(-.34, 23.62), .11], [J(-.2, 23.66), J(-.62, 23.66), .05]].forEach(function (q) { R.member(q[0], q[1], q[2], q[2], GOLD, true); });
    [-.24, -.62].forEach(function (r) { var q = J(r, 0); R.cyl(q[0], q[1], .12, 23.3, 23.35, 6, GOLD, GOLD); R.member([q[0], q[1], 23.35], [q[0], q[1], 23.66], .025, .025, GOLD); });

    /* ================= the ground of the photograph: pale paving to the kerbs, the black iron fence, stone balls, fluted planters, small trees ================= */
    R.paving([[-25.6, -7.4], [W, -7.4], [W, N], [E, N], [E, 30.4], [-25.6, 30.4]], { size: 1.5, color: '#b9b5ac' });
    var fence = function (A, B) { var f = face(A, B), n = Math.max(1, Math.round(f.l / 2.6)), i, p; var g = face(B, A), q; for (q = .2; q < f.l; q += .38) { flat(f, q, q + .06, 0, .1, 1.95, IRON); flat(g, g.l - q - .06, g.l - q, 0, .1, 1.95, IRON); } bar(f, 0, f.l, -.03, .03, 1.7, 1.76, IRON); bar(f, 0, f.l, -.03, .03, .2, .26, IRON); for (i = 0; i <= n; i++) { p = f.at(f.l * i / n, 0); R.box(p[0], p[1], 0, .11, .11, 2.15, f.rot, IRON, IRON); } };
    fence([X0 - .1, 24.2], [-22.6, 24.2]); fence([-22.6, 24.2], [-22.6, S]); fence([E, 24.2], [X1 + .1, 24.2]);
    [[-21.8, 27], [-18.5, 27], [-14.2, 29.6], [-7.8, 29.6], [-5.3, 29.6], [-3, 29.6], [-.9, 29.6], [1.2, 29.6], [-24.8, 23.2], [-24.8, 20.9], [-24.8, 9.5]].forEach(function (p) { R.lathe(p[0], p[1], [[.12, 0], [.32, .12], [.41, .41], [.32, .7], [.03, .82]], 8, COLM); });
    [[-11, 28.8, 3.2, 1.2], [-17, 28.8, 3.4, 1.2], [4.2, 28.8, 3.2, 1.2]].forEach(function (p, i) { R.box(p[0], p[1], 0, p[2], p[3], .62, 0, SMOOTH, SMOOTH); R.box(p[0], p[1], .62, p[2] - .3, p[3] - .3, .32, 0, HEDGE, HEDGE); var f = face([p[0] + p[2] / 2, p[1] + p[3] / 2], [p[0] - p[2] / 2, p[1] + p[3] / 2]); for (var s = .1; s < p[2]; s += .3) flat(f, s, s + .1, .01, .05, .55, SHADE); });
    [[-17, 28.8], [4.2, 28.8], [-24, 15], [-24, 6]].forEach(function (p) { R.tree(p[0], p[1], { h: 4.4, r: 1.35 }); });

    var out = R.finish();
    out.masks = [K.offset([[-21.4, -24.9], [21.4, -24.9], [21.4, 24.9], [-21.4, 24.9]], .3)];
    return out;
  }
});
})();
