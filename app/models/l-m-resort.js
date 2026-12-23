/* Landmark: the M Resort, Las Vegas Boulevard South at St. Rose Parkway, Henderson. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-m-resort.md (2026-12-23).
   - Outline of the low parts and the garage: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Main tower (2009): plan, curve and heights fitted by us on five photographs together; about 1 m on height.
   - East Tower (opened December 2025): place and height from a press photograph from the air and a news photograph of December 2024;
     its length, depth, roof and finished look from the press photograph alone. Its north and east sides are in no picture: plain.
   - Casino roofs: heights read where a photograph shows them, a plain flat roof elsewhere. Garage: three levels, published.
   Metres east (x) and north (y) of the point -115.17, 35.965; height 0 is the entrance drive under the porte cochere.
   The real site falls away to the north and east; our map's ground hardly does. So the model stands level (drape off) and its
   walls go down to -3.2; lower floors that in truth stand open on the pool side are below our ground and are not drawn. */
(function () {
'use strict';
VDMModels.define('L-m-resort', {
  name: 'M Resort',
  category: 'Tourism',
  lng: -115.17, lat: 35.965,
  clear: 8, rot: 0, drape: false,
  note: 'Outline of the low parts and the garage: as our own map draws it (open map data), read from our page on 2026-12-23. Main tower: fitted by us on five photographs of 2009 to 2026 (top 50 m above the entrance). ' +
    'East Tower, opened December 2025: about 90 by 16 m and 44 m high, from a press photograph and a news photograph of December 2024. In no picture, left plain: the East Tower\'s north and east sides, the casino\'s east and north-east walls, most of the garage.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b39a7c', glass: '#22384a', coat: .5, light: '#ffe2ae' } });
    var LOW = -3.2, P = R.L.paint, i, k;
    var CLEAR = [], BLUE = [];
    for (i = 0; i < 3; i++) { CLEAR.push(R.facade('glass', { H: 60, lit: [.1, .16, .06][i], albedo: ['#243b4c', '#213747', '#284152'][i], coat: .5, light: '#ffe2ae' })); BLUE.push(R.facade('glass', { H: 60, lit: 0, albedo: ['#3f7284', '#3b6d7e', '#437789'][i], coat: .7 })); }
    var EB = R.facade('glass', { H: 60, lit: 0, albedo: '#2c6572', coat: .7 }), EC = R.facade('glass', { H: 60, lit: .08, albedo: '#1d3640', coat: .6, light: '#ffe2ae' });
    var METAL = P('#aeb6ba', .02), SEAM = P('#54788c', .01), BAND = P('#b9b3ab', .02), TRAV = R.L.stoneBlock('#b2977a'), RED = R.L.stoneBlock('#765041'), ZINC = P('#3a3c40', .01), ZINC2 = P('#46484c', .01), ROOF = P('#a99b8b', .01), PARA = P('#b8a68f', .02),
      PLANT = P('#9b9184', .01), DARK = P('#22262a', .01), CREAM = P('#d8c6a8', .03), WHITE = P('#eef0f0', .05), SOFFIT = P('#8d7355', .02), WARM = R.L.light('#ffb45e', .8), CONC = P('#a79c8d', .01), CONC2 = P('#8c8378', .01), PALE = P('#b7a58d', .02), TANW = P('#ab9272', .02), CANG = P('#4a5257', .01), BROWN = P('#5e4f45', .01);

    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function ring(r) { return K.orient(r, true); }
    /* one floor of glass along a line of points; the kit's own floor rhythm (3.3 m) is started afresh on every floor */
    var nf = 0;
    function glass(pts, y0, y1, set) { nf += 1; R.walls(pts, y0, y1, set[nf % 3], y0 - 3.3 * (nf % 14) - .2, 4.5 * (nf * 7 % 31), true); }
    function strip(pts, y0, y1, L) { R.walls(pts, y0, y1, L, y0, 0, true); }

    /* ================= the main tower: a lens, its long curve to the south ================= */
    var XC = -33.06, YC = 40.44, RAD = 122.29, STEP = 17.6, HB = 56.8, TIP = 73.43, YF = -79.39, YN = -55.82, YE = -57.35, PW = 1.52;
    var ZT = 49.96, ZTC = 49.55, Z1 = 46.39, Z2 = 43.09, ZW = 40.29, ZB = 8.64, ZS = 5, FL = (ZW - ZB) / 11;
    function arcY(dx, o) { var q = RAD + (o || 0); return YC - Math.sqrt(q * q - dx * dx); }
    function arc(a, b, o) { var n = Math.max(1, Math.round(Math.abs(b - a) / (2 * PW))), r = []; for (var m = 0; m <= n; m++) { var d = a + (b - a) * m / n; r.push([XC + d, arcY(d, o)]); } return r; }
    function line(x0, x1, y) { return [[x0, y], [x1, y]]; }
    function floors(pts, set, topline) { for (var m = 0; m < 11; m++) glass(pts(0), ZB + FL * m, ZB + FL * (m + 1), set); if (topline !== false) for (m = 0; m <= 11; m++) strip(pts(.07), ZB + FL * m - .09, ZB + FL * m + .09, METAL); }
    function seams(pts, y0, y1, L) { for (var m = 0; m < pts.length - 1 && m < 60; m++) { var f = face(pts[m], pts[m + 1]), n = Math.max(1, Math.round(f.l / PW)); for (var j = 0; j < n; j++) flat(f, f.l * j / n - .03, f.l * j / n + .03, .03, y0, y1, L || SEAM); } }
    var CL1 = STEP + 7 * PW, CL2 = 55.4;     // clear glass next to the centre and at the ends, mirror-like blue panels between
    [-1, 1].forEach(function (s) {
      function A(a, b) { return function (o) { return s > 0 ? arc(a, b, o) : arc(-b, -a, o); }; }
      floors(A(STEP, CL1), CLEAR); floors(A(CL2, TIP), CLEAR);
      var mid = A(CL1, CL2); glass(mid(0), ZB, ZW, BLUE); seams(mid(0), ZB, ZW); for (k = 1; k < 11; k++) strip(mid(.03), ZB + FL * k - .03, ZB + FL * k + .03, SEAM);
      // the blank glass above the rooms: up to the terrace edge at the ends, to the roof in the middle
      var up = A(STEP, TIP), hi = A(STEP, HB); glass(up(0), ZW, Z2, BLUE); glass(hi(0), Z2, Z1, BLUE); glass(hi(0), Z1, ZT, BLUE); seams(up(0), ZW, Z2); seams(hi(0), Z2, ZT);
      strip(up(.09), Z2 - .11, Z2 + .11, METAL); strip(hi(.09), Z1 - .11, Z1 + .11, METAL); strip(hi(.09), ZT - .12, ZT + .05, METAL); strip(up(.07), ZW - .07, ZW + .07, METAL);
      // pale metal band under the glass, the stone foot below it
      strip(up(.12), ZS, ZB - .09, BAND); R.band(up(.12), up(0), ZB - .09, ZB - .09, BAND); strip(up(-.35), LOW, ZS, RED);
      // the step to the centre part
      var yS = arcY(STEP), xS = XC + s * STEP, st = s > 0 ? [[xS, YF], [xS, yS]] : [[xS, yS], [xS, YF]]; glass(st, ZB, ZT, BLUE); strip(st, LOW, ZB, BAND); R.member([xS, yS, ZB], [xS, yS, ZT], .14, .14, METAL);
      // the north side of the end piece, a recess two panels wide beside the high block
      var x0 = XC + s * HB, x1 = XC + s * (HB + 2 * PW), x2 = XC + s * TIP;
      function N(xa, xb, y) { return function (o) { return line(Math.max(xa, xb), Math.min(xa, xb), y + (o || 0)); }; }
      floors(N(x1, x2, YE), CLEAR); glass(N(x1, x2, YE)(0), ZW, Z2, BLUE); strip(N(x1, x2, YE)(.09), Z2 - .11, Z2 + .11, METAL); seams(N(x1, x2, YE)(0), ZB, Z2, METAL);
      floors(N(x0, x1, YE - 1.6), CLEAR); glass(N(x0, x1, YE - 1.6)(0), ZW, Z2, BLUE);
      var rc = s > 0 ? [[x1, YE - 1.6], [x1, YE]] : [[x1, YE], [x1, YE - 1.6]]; strip(rc.slice().reverse(), ZB, Z2, BLUE[0]);
      strip(N(x0, x2, YE)(.1), ZS, ZB - .09, BAND); strip(N(x0, x2, YE)(-.2), LOW, ZS, RED); R.cap(ring([[x0, YE + .1], [x1, YE + .1], [x1, YE - 1.6], [x0, YE - 1.6]]), [], ZB - .09, BAND);
      // the high block's end wall above the terrace, its corner beside the recess
      var e0 = [x0, arcY(HB)], e1 = [x0, YN], ew = s > 0 ? [e0, e1] : [e1, e0]; glass(ew, Z2 - .7, ZT, BLUE); var er0 = [x0, YE - 1.6], ec = s > 0 ? [er0, e1] : [e1, er0], fE = face(ec[0], ec[1]); strip(ec, ZS, ZB, BAND); glass(ec, ZW, Z2 - .7, BLUE); for (k = 0; k < 11; k++) { glass(ec, ZB + FL * k, ZB + FL * (k + 1), CLEAR); flat(fE, 0, fE.l, .07, ZB + FL * (k + 1) - .09, ZB + FL * (k + 1) + .09, METAL); } R.member([x0, YN, ZS], [x0, YN, ZT], .16, .16, METAL); [Z1, ZT].forEach(function (z) { var f = face(ew[0], ew[1]); flat(f, 0, f.l, .08, z - .11, z + .05, METAL); });
      // the terrace on the low end, the sharp corner trim
      var tr = arc(HB, TIP, 0).map(function (q) { return [XC + s * (q[0] - XC), q[1]]; }); R.asRoof(function () { R.cap(ring(tr.concat([[x0, YE]])), [], Z2 - .75, ROOF); });
      R.member([x2, YE, LOW], [x2, YE, Z2 + .1], .28, .28, METAL, true);
      // the pale louvred crown: three thin plates with a hole, on square posts
      var pl = []; for (k = 0; k <= 5; k++) { var d = HB + .15 + (72 - HB - .15) * k / 5; pl.push([XC + s * d, arcY(d, -.25)]); } pl.push([x0 + s * .15, YE - .3]);
      var pc = ring(pl), hx = HB + 2.2, h0 = [[hx, arcY(hx) + 2.2], [HB + 8.6, YE - 2.1], [hx, YE - 2.1]].map(function (q) { return [XC + s * q[0], q[1]]; }), hr = K.orient(h0, false);
      [[48.75, .42], [47.45, .42], [45.95, .42]].forEach(function (z) { R.walls(pc, z[0], z[0] + z[1], CREAM, z[0]); R.walls(hr, z[0], z[0] + z[1], CREAM, z[0]); R.cap(pc, [hr], z[0] + z[1], CREAM); R.cap(pc, [hr], z[0], CREAM, true); });
      [[60.2, arcY(60.2) + .9], [67.6, arcY(67.6) + .7], [61.5, YE - 1]].forEach(function (q) { R.box(XC + s * q[0], q[1], Z2 - .75, .75, .75, 49.15 - Z2 + .75 - .1, 0, CREAM); });
    });
    // the flat centre: clear floors under bright floor bars
    var cS = function (o) { return line(XC - STEP, XC + STEP, YF - (o || 0)); }; floors(cS, CLEAR, false); var fC = face([XC - STEP, YF], [XC + STEP, YF]);
    for (k = 0; k <= 11; k++) bar(fC, 0, fC.l, 0, .16, ZB + FL * k - .11, ZB + FL * k + .11, METAL, true);
    for (k = 1; k < 23; k++) flat(fC, fC.l * k / 23 - .035, fC.l * k / 23 + .035, .04, ZB, ZTC, SEAM);
    [[ZW, Z2], [Z2, Z1], [Z1, ZTC]].forEach(function (z) { glass(cS(0), z[0], z[1], BLUE); bar(fC, 0, fC.l, 0, .12, z[1] - .11, z[1] + .06, METAL); }); strip(cS(.1), ZS, ZB - .09, BAND); strip(cS(-.6), LOW, ZS, CLEAR[2]); for (k = 1; k < 12; k++) flat(fC, fC.l * k / 12 - .06, fC.l * k / 12 + .06, -.55, 0, ZS, ZINC);
    // the straight north side
    var xa = XC + 56.72, xb = XC - 56.72, nS = function (o) { return line(xa, xb, YN + (o || 0)); }, fN = face([xa, YN], [xb, YN]); floors(nS, CLEAR);
    [[ZW, Z2], [Z2, Z1], [Z1, ZT]].forEach(function (z) { glass(nS(0), z[0], z[1], z[0] === Z2 ? CLEAR : BLUE); flat(fN, 0, fN.l, .09, z[1] - .11, z[1] + .06, METAL); }); for (k = 0; k <= 74; k++) flat(fN, fN.l * k / 74 - .03, fN.l * k / 74 + .03, .03, ZB, ZT, SEAM); strip(nS(.1), LOW, ZB - .09, BAND);
    // roof
    var top = arc(-HB, -STEP).concat([[XC - STEP, YF], [XC + STEP, YF]], arc(STEP, HB), [[XC + HB, YN], [XC - HB, YN]]), tin = K.offset(ring(top), .35);
    R.asRoof(function () { R.cap(tin, [], ZT - 1.1, ROOF); }); R.walls(tin.slice().reverse(), ZT - 1.1, ZT, PARA, ZT - 1.1); R.band(ring(top), tin, ZT, ZT, METAL);
    [[-40, -62, 7, 3, 1.6], [-20, -64, 5, 3, 1.4], [-3, -66, 9, 4, 1.8], [14, -66, 5, 4, 1.5], [30, -63, 8, 3, 1.4]].forEach(function (q) { R.box(XC + q[0], q[1], ZT - 1.1, q[2], q[3], q[4], 0, PLANT); });

    /* the M sign, three strokes. q: points [place along the wall, height]; at(u, out) puts them on the wall */
    function sign(at, M, wd) {
      M.forEach(function (q) { for (var m = 0; m < q.length - 1; m++) { var a = q[m], b = q[m + 1], pa = at(a[0], .75), pb = at(b[0], .75); R.member([pa[0], pa[1], a[1]], [pb[0], pb[1], b[1]], wd, .5, WHITE, true); } });
    }
    var SM = [[[-55.4, 48.1], [-52.9, 45.7], [-50.1, 42.3], [-47.4, 38.5], [-45.4, 34.9]], [[-51.8, 43.6], [-51.7, 35.7]], [[-43.5, 44.4], [-43.4, 35.8]], [[-43.7, 44.1], [-47, 39.8]]];
    sign(function (u, o) { return [XC + u, arcY(u, o)]; }, SM, .82);
    sign(function (u, o) { return [u, YN + o]; }, [[[21.3, 48.4], [18.7, 46], [16.2, 43.2], [13.4, 39.7], [11, 35.6]], [[17.7, 44], [17.5, 36.3]], [[8.3, 44.6], [8.5, 36.3]], [[8.5, 44.3], [12.2, 40]]], .82);

    /* ================= the low parts ================= */
    /* a flat-roofed block: walls from below the ground, a parapet, the roof a little lower */
    function block(r, y, wall, o) {
      o = o || {}; r = ring(r); var inn = K.offset(r, .4), dr = o.drop == null ? .8 : o.drop; if (o.walls !== false) R.walls(r, o.y0 == null ? LOW : o.y0, y, wall, 0);
      R.asRoof(function () { R.cap(inn, [], y - dr, o.roof || ROOF); }); R.walls(inn.slice().reverse(), y - dr, y, o.para || PARA, y - dr); R.band(r, inn, y, y, o.para || PARA); return r;
    }
    /* a deep dark zinc roof edge with a warm line under it, over a glass front with stone piers */
    function eave(r, y, d, over, open) {
      r = ring(r); var out = K.offset(r, -over); R.walls(out, y - d, y, ZINC, 0); R.cap(out, [], y - d, SOFFIT, true); R.walls(K.offset(r, -over + .5), y - d - .16, y - d, WARM, 0);
      var inn = K.offset(out, .6); R.band(out, inn, y, y, ZINC2); R.walls(inn.slice().reverse(), y - .5, y, ZINC2, 0); R.asRoof(function () { R.cap(inn, [], y - .5, ROOF); }); return r;
    }
    function front(A, B, y1, every) { var f = face(A, B), n = Math.max(1, Math.round(f.l / every)); flat(f, 0, f.l, 0, LOW, .3, TRAV); flat(f, 0, f.l, -.3, .3, y1, CLEAR[1]); for (var m = 0; m <= n; m++) { var s = f.l * m / n; bar(f, Math.max(0, s - .5), Math.min(f.l, s + .5), -.3, .1, .3, y1, TRAV); } }
    // west side: a long low roof, dark ribbed plant screen set back on it, a stone block and the west door's canopy
    var W1 = [[-90.6, -2], [-90.1, -42.5], [-72.3, -42.5], [-72.3, -2]]; eave(W1, 4.3, 1.3, .4); strip([[-72.3, -2], [-90.6, -2], [-90.1, -42.5]], LOW, 3, BROWN);   // the picture shows a dark wall there, no openings that can be read
    var scr = ring([[-80, -14.6], [-80, -47.5], [-58, -47.5], [-58, -14.6]]); R.walls(scr, 3.8, 8.65, ZINC2, 0); for (k = 0; k < 9; k++) { var fW = face([-80, -14.6], [-80, -47.5]), fT = face([-58, -14.6], [-80, -14.6]); flat(fW, 0, fW.l, .04, 4.3 + .5 * k, 4.42 + .5 * k, DARK); flat(fT, 0, fT.l, .04, 4.3 + .5 * k, 4.42 + .5 * k, DARK); } R.cap(scr, [], 8, DARK); R.walls(K.offset(scr, .3).slice().reverse(), 8, 8.65, ZINC2, 0); R.band(scr, K.offset(scr, .3), 8.65, 8.65, ZINC2);
    block([[-93.7, -42.5], [-93.7, -56], [-86.6, -56], [-86.6, -42.5]], 8.2, TRAV);
    var W3 = [[-100.8, -42.5], [-100.8, -57], [-93.7, -57], [-93.7, -42.5]]; eave(W3, 6.1, 1.5, .15); front([-93.7, -42.7], [-100.6, -42.7], 4.6, 7); front([-100.6, -42.7], [-100.6, -57], 4.6, 7);
    block([[-90.1, -42.5], [-86.6, -56], [-58, -56], [-58, -42.5]], 4.2, TRAV);
    // the pavilion beside the pool
    var W2 = [[-72.3, 1.3], [-72.3, -40], [-48.2, -40], [-48.2, 1.3]]; eave(W2, 6.1, 1.5, 1.2); front([-48.2, 1.3], [-72.3, 1.3], 4.6, 6); front([-48.2, -25.6], [-48.2, 1.3], 4.6, 6.5); front([-72.3, 1.3], [-72.3, -2], 4.6, 4);
    // the lobby in the middle: glass under long dark beams that run on from the porte cochere
    block([[-58, -40], [-58, -56], [-21.2, -56], [-21.2, -26.1], [-25.5, -26.1], [-25.5, -20], [-40, -20.3], [-40, -25.6], [-48.2, -25.6], [-48.2, -40]], 6.2, CLEAR[2], { para: ZINC2, roof: CANG });
    for (k = 0; k < 5; k++) R.box(-40.2 + 3.7 * k, -36.5, 6.1, .5, 35.5, 1.7, 0, ZINC);
    // the tall stone block, the terrace roof before it
    block([[-21.2, -14.6], [-21.2, -56], [3, -56], [3, -14.6]], 9.4, TRAV);
    var C1 = [[-18.8, 2.8], [-18.8, -14.6], [17.9, -14.6], [17.9, 10.5], [-8.2, 10.5], [-8.2, 2.8]]; eave(C1, 4.8, 1.2, .3); front([-8.2, 2.8], [-18.8, 2.8], 3.6, 5.3); front([-8.2, 10.5], [-8.2, 2.8], 3.6, 7.7); front([-.9, 10.5], [-8.2, 10.5], 3.6, 7.3); front([-18.8, 2.8], [-18.8, -14.6], 3.6, 6);
    // the east pavilion and the roofs behind it (height read on its west edge only)
    var E1 = [[-.4, 39.4], [-.9, 10.5], [17.9, 10.5], [17.9, 39.4]]; eave(E1, 6.5, 1.4, 2.6); front([17.9, 39.4], [-.4, 39.4], 5.1, 6); front([-.4, 39.4], [-.9, 10.5], 5.1, 6);
    block([[17.9, 10.5], [140.9, 10.5], [141.3, 65.9], [199.2, 65.4], [199.2, 93.9], [141.3, 94.4], [141.8, 84.2], [98.4, 84.7], [98.4, 98.7], [86.4, 98.7], [86.4, 107.9], [83.5, 108.3], [83.9, 115.1], [37.7, 115.1], [38.6, 68.3], [17.9, 67.9]], 6.4, TANW);
    // the south part between the towers
    block([[3, -14.6], [3, -80.6], [68, -80.1], [68, -61.3], [90.2, -61.8], [89.7, -48.8], [140.9, -48.8], [140.9, 10.5], [17.9, 10.5], [17.9, -14.6]], 4.6, TANW, { roof: P('#b09c88', .01) });
    var fP = face([3, -80.6], [68, -80.1]); flat(fP, 0, fP.l, .06, .4, 3.6, ZINC); // the front wall under the roof edge is in shade in the picture: dark
    // roof houses seen in the picture from the air: two pale halls, a lower one, dark clad plant
    block([[107, -2], [107, -46], [140.6, -46], [140.6, -2]], 8.6, PARA, { y0: 3.6 }); block([[117, 24], [117, 45], [140.6, 45], [140.6, 24]], 8.2, TANW, { y0: 5.4 }); block([[133, 1], [133, 23.6], [140.6, 23.6], [140.6, 1]], 8.2, TANW, { y0: 3.6 });
    [[84, -10, 12, 7, 3.6, 2.6], [97, -17, 8, 10, 3.6, 2.4], [77, -30, 14, 5, 3.6, 2.2], [100, -36, 7, 6, 3.6, 2.4]].forEach(function (q) { R.box(q[0], q[1], q[4], q[2], q[3], q[5], 0, ZINC, DARK); });
    block([[142, 53], [142, 62.4], [170, 62.4], [170, 53]], 10.6, ZINC, { y0: 3, para: ZINC2 });
    // the stone block before the west wing
    block([[-88.2, -66], [-88.2, -79.1], [-68.4, -79.6], [-68.4, -73]], 6, TRAV);

    /* ================= the porte cochere: eight dark beams, each ending in a deep fin ================= */
    var c1 = [-44.62, -124.2, 8.41], c2 = [-13.25, -131.91, 10.67], c3 = [-12.37, -80.88, 9.39], c4 = [-43.37, -80.21, 6.93];
    function mix(a, b, t) { return [0, 1, 2].map(function (m) { return a[m] + (b[m] - a[m]) * t; }); }
    for (k = 0; k < 8; k++) {
      var t = (k + .012) / 7.024, s0 = mix(c1, c2, t), n0 = mix(c4, c3, t), hw = .32, dS = 3, dN = 1.2;
      [-1, 1].forEach(function (g) { var q = [[[s0[0] + g * hw, s0[1]], s0[2]], [[n0[0] + g * hw, n0[1]], n0[2]], [[n0[0] + g * hw, n0[1]], n0[2] - dN], [[s0[0] + g * hw, s0[1] + 7], mix(s0, n0, .15)[2] - dN], [[s0[0] + g * hw, s0[1] + .5], s0[2] - dS]]; R.facePoly(q, ZINC, { toward: [g, 0, 0] }); });
      R.facePoly([[[s0[0] - hw, s0[1]], s0[2]], [[s0[0] + hw, s0[1]], s0[2]], [[n0[0] + hw, n0[1]], n0[2]], [[n0[0] - hw, n0[1]], n0[2]]], ZINC2);
      R.facePoly([[[s0[0] - hw, s0[1]], s0[2]], [[s0[0] + hw, s0[1]], s0[2]], [[s0[0] + hw, s0[1] + .5], s0[2] - dS], [[s0[0] - hw, s0[1] + .5], s0[2] - dS]], ZINC2, { toward: [0, -1, 0] });
      R.facePoly([[[s0[0] - hw, s0[1] + .5], s0[2] - dS], [[s0[0] + hw, s0[1] + .5], s0[2] - dS], [[s0[0] + hw, s0[1] + 7], mix(s0, n0, .15)[2] - dN], [[s0[0] - hw, s0[1] + 7], mix(s0, n0, .15)[2] - dN]], ZINC, { down: true });
      R.facePoly([[[s0[0] - hw, s0[1] + 7], mix(s0, n0, .15)[2] - dN], [[s0[0] + hw, s0[1] + 7], mix(s0, n0, .15)[2] - dN], [[n0[0] + hw, n0[1]], n0[2] - dN], [[n0[0] - hw, n0[1]], n0[2] - dN]], ZINC, { down: true });
      [[.06, dS - .9], [.55, dN]].forEach(function (q) { var p = mix(s0, n0, q[0]); R.box(p[0], p[1], LOW, 1.35, 1.7, p[2] - q[1] - LOW - (q[0] < .1 ? .1 : 0), 0, TRAV); });
      if (k) { var ps = mix(c1, c2, (k - 1 + .012) / 7.024), pn = mix(c4, c3, (k - 1 + .012) / 7.024), a = mix(ps, pn, .1), b = mix(s0, n0, .1); // glass between the beams, on cross ribs
        [false, true].forEach(function (dn) { R.facePoly([[[a[0] + hw, a[1]], a[2] - .75], [[b[0] - hw, b[1]], b[2] - .75], [[n0[0] - hw, n0[1]], n0[2] - .75], [[pn[0] + hw, pn[1]], pn[2] - .75]], dn ? SOFFIT : CANG, dn ? { down: true } : {}); });
        for (i = 1; i < 9; i++) { var u = mix(a, pn, i / 9), w = mix(b, n0, i / 9); R.member([u[0] + hw, u[1], u[2] - .62], [w[0] - hw, w[1], w[2] - .62], .14, .22, ZINC2); } }
    }

    /* ================= the East Tower ================= */
    var EA = -1.24 * Math.PI / 180, EC0 = [68.54, -84.16], EL = 90.31, ED = 16.12, ET = 43.98, EG = 6.3, E1L = 40.56, E2L = 36.54, E3L = 32.76, S0 = 21.43, S1 = 30.42, JT = S1 + (EL - S1) * .56, EF = (E3L - EG) / 8;
    function e(s, t) { return [EC0[0] + Math.cos(EA) * s - Math.sin(EA) * t, EC0[1] + Math.sin(EA) * s + Math.cos(EA) * t]; }
    var eS = face(e(0, 0), e(EL, 0)), eE = face(e(EL, 0), e(EL, ED)), eN = face(e(EL, ED), e(0, ED)), eW = face(e(0, ED), e(0, 0));
    function eg(f, a, b, o, y0, y1, L) { nf += 1; if (b > a) R.walls([f.at(a, o), f.at(b, o)], y0, y1, L, y0 - 3.3 * (nf % 14) - .2, 4.5 * (nf * 7 % 31), true); }
    function eseam(f, a, b, y0, y1) { var n = Math.round((b - a) / PW); for (var m = 0; m <= n; m++) flat(f, a + (b - a) * m / n - .03, a + (b - a) * m / n + .03, .03, y0, y1, SEAM); }
    [[0, 3.3, 0], [3.3, S0, 1], [S1, JT - .5, 1], [JT - .5, JT + .5, 0], [JT + .5, EL - 3.3, 1], [EL - 3.3, EL, 0]].forEach(function (z) {
      if (!z[2]) { eg(eS, z[0], z[1], 0, EG, E3L, EB); eg(eS, z[0], z[1], 0, E3L, E1L, EB); } else { for (k = 0; k < 8; k++) { eg(eS, z[0], z[1], 0, EG + EF * k, EG + EF * (k + 1), k ? EC : EB); if (k) flat(eS, z[0], z[1], .03, EG + EF * k - .03, EG + EF * k + .03, SEAM); }
        eg(eS, z[0], z[1], 0, E3L, E2L, EC); eg(eS, z[0], z[1], 0, E2L, E1L, EC); [E2L, E3L].forEach(function (y) { eg(eS, z[0], z[1], .04, y - 1, y, EB); }); }
      eg(eS, z[0], z[1], 0, E1L, ET, EB); eseam(eS, z[0], z[1], EG, ET); });
    // west wall: a dark slot, the top cut down in a slope toward the south corner
    var SL = ED * .45; eg(eW, 0, SL - .55, 0, EG, E1L, EB); eg(eW, SL + .55, ED, 0, EG, E1L, EB); flat(eW, SL - .55, SL + .55, -.5, EG, E1L, DARK); side(eW, SL - .55, -.5, 0, EG, E1L, DARK); side(eW, SL + .55, -.5, 0, EG, E1L, DARK, true); eseam(eW, 0, SL - .55, EG, E1L); eseam(eW, SL + .55, ED, EG, E1L);
    R.facePoly([[eW.at(0, 0), E1L], [eW.at(ED - 1.4, 0), E1L], [eW.at(ED - 1.4, 0), E1L + .5], [eW.at(3.2, 0), ET], [eW.at(0, 0), ET]], EB, { toward: [-1, 0, 0] }); eg(eW, ED - 1.4, ED, 0, E1L, ET, EB);
    // north and east walls: in no picture, the same glass with no more than the floor lines
    [eE, eN].forEach(function (f) { eg(f, 0, f.l, 0, EG, ET, EB); [E1L, E2L, E3L, ET].forEach(function (y) { flat(f, 0, f.l, .1, y - .13, y + .07, METAL); }); flat(f, 0, f.l, .5, EG - .85, EG, BAND); lid(f, 0, f.l, 0, .5, EG, BAND); lid(f, 0, f.l, 0, .5, EG - .85, BAND, true); });
    [[eS, [[-.12, S0], [S1, EL + .12]]], [eW, [[-.12, ED + .12]]]].forEach(function (z) { z[1].forEach(function (q) { [E1L, E2L, E3L].forEach(function (y) { bar(z[0], q[0], q[1], 0, .3, y - .16, y + .1, METAL, true); }); bar(z[0], q[0] < 0 ? -.5 : q[0], q[1] > z[0].l ? z[0].l + .5 : q[1], 0, .5, EG - .85, EG, BAND, true); }); });
    [[0, S0], [S1, EL]].forEach(function (q) { flat(eS, q[0], q[1], .05, ET - .12, ET + .03, METAL); flat(eS, q[0], q[1], .05, E3L - EF - .06, E3L - EF + .06, METAL); });
    // the pale stone strip with the slim M
    bar(eS, S0, S1, -2.2, .55, LOW, ET + .9, PALE); R.walls([eS.at(S1, -2.2), eS.at(S0, -2.2)], ET - 1, ET + .9, PALE, 0, 0, true); for (k = 1; k < 9; k++) flat(eS, S0, S1, .56, 5 * k - .02, 5 * k + .02, TANW);
    var mS = (S0 + S1) / 2; [[[-3.4, 38.3], [-2.4, 37.3], [-.9, 35.2], [.4, 32.5], [1.1, 30]], [[-2.4, 35.6], [-2.6, 30]], [[3.3, 37.6], [3.1, 30]], [[3.2, 37.4], [.2, 33.3]]].forEach(function (q) { for (var m = 0; m < q.length - 1; m++) { var a = eS.at(mS + q[m][0], .72), b = eS.at(mS + q[m + 1][0], .72); R.member([a[0], a[1], q[m][1]], [b[0], b[1], q[m + 1][1]], .3, .22, WHITE, true); } });
    // the foot: glass corners, a dark wall set back between them, a flat canopy beside the strip
    var IN = -1, EY = EG - .85; [[eS, 0, 7.5, CLEAR[0]], [eS, 7.5, S0, BROWN], [eS, S1, EL - 5, BROWN], [eS, EL - 5, EL, EB], [eW, 0, ED - 7, TANW], [eW, ED - 7, ED, CLEAR[0]], [eE, 0, ED, TANW], [eN, 0, EL, TANW]].forEach(function (q) { flat(q[0], q[1], q[2], IN, LOW, EY, q[3]); });
    bar(eS, 11, S0 + 1.2, -1, 3.4, 3.6, 4.1, BAND, true); [12.2, 20.4].forEach(function (s) { var p = eS.at(s, 2.6); R.box(p[0], p[1], LOW, .35, .35, 3.6 - LOW, EA, METAL); });
    // roof with its parapet, small plant, the pale screen wall by the strip
    var er = ring([e(0, 0), e(EL, 0), e(EL, ED), e(0, ED)]), ei = K.offset(er, .35); R.asRoof(function () { R.cap(ei, [], E1L + .1, ROOF); }); R.walls([ei[0], ei[1], ei[2], ei[3]].reverse(), E1L + .1, ET, PARA, 0); R.band(er, ei, ET, ET, METAL);
    [[17, 9, 14, 5, 3.6], [36, 9, 6, 4, 2.4], [48, 8, 7, 4, 2.2], [60, 9, 5, 5, 2.6], [72, 9, 8, 6, 3.4], [84, 9, 6, 7, 3.6], [6, 9, 3, 3, 1.4]].forEach(function (q) { var p = e(q[0], q[1]); R.box(p[0], p[1], E1L + .1, q[2], q[3], q[4], EA, q[0] === 17 || q[0] > 70 ? PALE : PLANT); });
    // the dark roof that joins its north-west corner to the casino
    var J = ring([[60, -58.4], [60, -63.2], [66, -70], [76.5, -70], [77.5, -59.4]]); R.walls(J, 6, 6.8, ZINC, 0); R.cap(J, [], 6.8, ZINC2); R.cap(J, [], 6, SOFFIT, true); [[61.5, -62.5], [67, -69], [75.5, -69]].forEach(function (q) { R.box(q[0], q[1], LOW, .5, .5, 6 - LOW, 0, ZINC); });

    /* ================= the parking garage: three levels (published), the lowest below our map's ground ================= */
    var G = ring([[324.2, 62.6], [141.4, 63], [140.9, -30], [145.7, -30], [145.2, -31.4], [151, -31.4], [151, -43.5], [300.5, -44.9], [300.5, -31.9], [323.7, -31.9]]), gi = K.offset(G, 1.6), gp = K.offset(G, .3), GT = 4.6, GD = 3.5;
    R.walls(G, LOW, 1.35, CONC, 0); R.walls(gi, 1.2, 2.95, DARK, 0); R.walls(G, 2.95, GT, CONC, 0); R.band(G, gi, 1.35, 1.35, CONC2); R.cap(G, [gi.slice().reverse()], 2.95, CONC2, true);
    R.walls(gp.slice().reverse(), GD, GT, CONC, 0); R.band(G, gp, GT, GT, CONC); R.cap(gp, [], GD, CONC2);
    for (i = 0; i < G.length; i++) { var fG = face(G[i], G[(i + 1) % G.length]), nG = Math.round(fG.l / 8.5); for (k = 0; k <= nG; k++) { var sG = fG.l * k / Math.max(1, nG); if (nG) flat(fG, Math.max(0, sG - .3), Math.min(fG.l, sG + .3), -.02, 1.3, 3, CONC); } }

    var r = R.finish();
    r.masks = [ring([[89.7, -48.8], [140.9, -48.8], [141.3, 65.9], [199.2, 65.4], [199.2, 93.9], [141.3, 94.4], [141.8, 84.2], [98.4, 84.7], [98.4, 98.7], [86.4, 98.7], [86.4, 107.9], [83.5, 108.3], [83.9, 115.1], [37.7, 115.1], [38.6, 68.3], [17.9, 67.9], [17.9, 39.4], [-.4, 39.4], [-.9, 10.5], [-8.2, 10.5], [-8.2, 2.8], [-18.8, 2.8], [-19.3, -15], [-40, -20.3], [-48.2, -25.6], [-48.2, 1.3], [-72.3, 1.3], [-90.6, -2], [-90.1, -42.5], [-100.8, -42.5], [-107, -57], [-88.2, -69.5], [-88.2, -79.1], [-44.8, -81.5], [-44.8, -124.4], [-12, -132.6], [-12, -81.1], [2.9, -80.6], [68, -80.1], [68, -61.3], [90.2, -61.8]]), G];
    if (/[?&]lmstats=(1|mresort)/.test(location.search)) console.log('LMSTATS L-m-resort tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
