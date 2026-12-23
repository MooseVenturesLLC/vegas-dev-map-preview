/* Landmark: the Fremont Street Experience parking garage, 111 South 4th Street, between 4th Street and Las Vegas Boulevard. Not a project: no dot, no card.
   Sources and every figure: models/notes-fremont-garage.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23, checked on the photographs.
   - Name, address, five levels: the garage's own page (fremontstreetexperience.com, page dated 2026-08-04).
   - Look: that page's pictures of the Carson Avenue and 4th Street sides, and three Wikimedia Commons photographs of the Fremont Street side (two of 2015-11-04, one at night).
   In no picture, left plain: the Las Vegas Boulevard side and the notched corner at Carson and 4th.
   Drawn in the building's own grid: u along Carson Avenue toward the east-south-east, v along 4th Street toward the north-north-east; 0,0 where the lines of Carson and 4th meet. */
(function () {
'use strict';
VDMModels.define('L-fremont-garage', {
  name: 'Fremont Street Experience garage',
  category: 'Tourism',
  lng: -115.141645, lat: 36.168907,
  clear: 8, rot: -28.2,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Name and five levels: the garage\'s own page (2026-08-04). Look: that page\'s pictures (Carson Avenue, ' +
    '4th Street) and three Wikimedia Commons photographs (Fremont Street, 2015). Heights measured by us (parapet 15.3 m, round tower about 28 m). The LAS VEGAS BOULEVARD side is in no picture and is plain. ' +
    'ASSUMED: the south end of 4th Street, the place of the second painted wall, the roof markings.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#c9c6bf', glass: '#23333c', coat: .4, light: '#ffe2ae' } });
    var U = 87.3, V = 120.45, NU = 6.2, NV = 6.1, GS = U / 15, GW = V / 21, GN = U / 10, CW = .6, D = 7.5, i, k;
    function g(u, v) { return [u - U / 2, v - V / 2]; }
    function zz(y) { return y <= 0 ? 0 : y < 1 ? y * 1.35 : y + .35; }
    var LIP = [4.89, 8.2, 11.24], ZF = 14.08, ZP = 15.33, ZD = 14.3;      // floors 2 to 4, foot and top of the parapet, roof deck

    var WHITE = R.L.paint('#c3c1bb', .02), WH2 = R.L.paint('#aeada9', .02), WHW = R.L.paint('#bdb9b0', .02), GREY = R.L.paint('#8b8e90', .01), JNT = R.L.paint('#92928f', .01), CONC = R.L.paint('#a3a19b', .02),
      SOFF = R.L.paint('#5d574d', .01), FLOOR = R.L.paint('#77736b', .01), BACK = R.L.paint('#25221e', .01), DARK = R.L.paint('#191816', .01), DECK = R.L.paint('#8a867e', .01), LINE = R.L.paint('#c9c6bc', .02), WALK = R.L.paint('#908b82', .01),
      RED = R.L.paint('#a8252b', .03), MESH = R.L.paint('#5c1a1d', .01), PANEL = R.L.paint('#94232a', .02), YEL = R.L.paint('#c99a22', .02), GRN = R.L.paint('#1f6b3c', .05), TEAL = R.L.paint('#5f7f7d', .02),
      AMB = R.L.paint('#a9632b', .03), AMB2 = R.L.paint('#8f4f22', .02), FOAM = R.L.paint('#c9bda8', .02), PLUM = R.L.paint('#54434c', .02), WOOD = R.L.paint('#4a3a2d', .01), STONE = R.L.stoneBlock('#77695a'), NAVY = R.L.paint('#232a3d', .01),
      LAMP = R.L.light('#ffe6bd', .9);
    function gl(lit, alb, H) { return R.facade('glass', { H: H || 20, lit: lit, albedo: alb, coat: .35, light: '#ffe2ae' }); }
    var SHOP = gl(.55, '#23292b', 8), WIN = gl(.2, '#222a30'), CURT = gl(.12, '#2d3a38'), BAND = gl(.35, '#2b3335');

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function F(u0, v0, u1, v1) { return face(g(u0, v0), g(u1, v1)); }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], zz(y0), zz(y1), L, zz(y0), s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], zz(y0), zz(y1), L, zz(y0), 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], zz(y), L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, back) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); if (back) R.walls([f.at(s1, o0), f.at(s0, o0)], zz(y0), zz(y1), L, zz(y0), 0, true); }
    function cap(pts, y, L, down) { R.cap(K.orient(pts.map(function (p) { return g(p[0], p[1]); }), true), [], zz(y), L, down); }
    function panes(f, s0, s1, n, o, y0, y1, L) { var w = (s1 - s0) / n; for (var j = 0; j < n; j++) R.walls([f.at(s0 + j * w, o), f.at(s0 + (j + 1) * w, o)], zz(y0), zz(y1), L, zz(y0) - 3.7, .12 + 4.5 * Math.floor(R.rand() * 40), true); }
    /* a piece of wall in a face: corners [s, height] */
    function poly(f, o, q, L) { var n = f.at(0, 1), m = f.at(0, 0); R.facePoly(q.map(function (p) { return [f.at(p[0], o), zz(p[1])]; }), L, { toward: [n[0] - m[0], n[1] - m[1], 0] }); }

    var S = F(0, 0, U, 0), E = F(U, 0, U, V), N = F(U, V, 0, V), W = F(0, V, 0, NV);

    /* ================= the open frame: floor edges, rails, dim decks behind ================= */
    // one floor's edge: a white lip, a beam a hand back under it; k = 0, 1, 2 for floors 2 to 4
    function edge(f, a, b, k) { var y = LIP[k]; flat(f, a, b, 0, y - .36, y, WHITE); lid(f, a, b, -.35, 0, y, WHITE); lid(f, a, b, -.35, 0, y - .36, GREY, true); flat(f, a, b, -.35, y - .7, y - .36, WH2); lid(f, a, b, -D, -.35, y - .7, SOFF, true); lid(f, a, b, -D, -.35, y, FLOOR); }
    function rail(f, a, b, k) { var y = LIP[k]; flat(f, a, b, -.22, y + .04, y + .93, MESH); flat(f, a, b, -.19, y + .9, y + .98, RED); flat(f, a, b, -.19, y + .25, y + .42, RED); for (var j = 0; j < 4; j++) { var s = a + (b - a) * j / 3; s = Math.min(Math.max(s, a + .04), b - .04); flat(f, s - .035, s + .035, -.18, y, y + .98, RED); } }
    function top(f, a, b) { flat(f, a, b, 0, ZF, ZP, WHITE); lid(f, a, b, -.35, 0, ZF, GREY, true); flat(f, a, b, -.35, ZF - .42, ZF, WH2); lid(f, a, b, -D, -.35, ZF - .42, SOFF, true); }
    function col(f, s, y0, y1, L) { bar(f, s, s + CW, -1, .02, y0, y1, L || WHITE, false); }
    function deep(f, a, b, y0) { flat(f, a, b, -D, y0, ZF - .42, BACK); }
    function lamps(f, a, b, y) { for (var s = a + 2.4; s < b - 1; s += 5.8) { var p = f.at(s, -3); R.box(p[0], p[1], zz(y) - .12, 1.1, .3, .08, 0, LAMP, LAMP); } }

    /* ================= Carson Avenue: open bays, two blind walls two bays wide ================= */
    function su(n) { return GS * n; }
    [[1, 2], [4, 11], [13, 15]].forEach(function (q) { var a = su(q[0]) + (q[0] === 1 ? NU - GS : 0), b = su(q[1]), n; deep(S, a, b, 0); side(S, a, -D, 0, 0, ZF, BACK, false); side(S, b, -D, 0, 0, ZF, BACK, true);
      for (k = 0; k < 3; k++) { edge(S, a, b, k); lamps(S, a, b, LIP[k] - .7); for (n = q[0]; n < q[1]; n++) rail(S, Math.max(a, su(n) + CW), su(n + 1), k); } top(S, a, b); lamps(S, a, b, ZF - .42);
      for (n = q[0] + (q[0] === 1 ? 1 : 0); n <= q[1]; n++) if (n !== 4 && n !== 11 && n !== 13 && n !== 2) col(S, Math.min(su(n), U - CW), 0, ZF); });
    // blind walls: from the near edge of one column to the far edge of the next but one
    [[2, 4], [11, 13]].forEach(function (q) { flat(S, su(q[0]) - .62, su(q[1]) + CW + .02, .03, 0, ZP, WHITE); side(S, su(q[0]) - .62, -1, .03, 0, ZF, WHITE, true); side(S, su(q[1]) + CW + .02, -1, .03, 0, ZF, WHITE); });
    // the street floor: red boards beside the painted wall, exit lanes with yellow kerbs, a wire fence
    [[10, 11], [13, 14], [14, 15]].forEach(function (q) { flat(S, su(q[0]) + CW, su(q[1]) - (q[1] === 11 ? .62 : 0), -.3, 0, 2.95, PANEL); lid(S, su(q[0]) + CW, su(q[1]) - (q[1] === 11 ? .62 : 0), -.36, -.3, 2.95, RED); });
    [[1, 2], [4, 5], [5, 6], [6, 7]].forEach(function (q) { var a = Math.max(su(q[0]) + CW, NU), b = su(q[1]) - (q[1] === 2 ? .62 : 0); flat(S, a, b, -.3, 0, 3.05, MESH); [0, 1.95, 2.98].forEach(function (y) { flat(S, a, b, -.27, y, y + .07, RED); }); for (var j = 0; j < 4; j++) flat(S, a + (b - a - .07) * j / 3, a + (b - a - .07) * j / 3 + .07, -.26, 0, 3.05, RED); });
    [[8, -.9, 1.5], [9, -.9, 1.5], [7.35, -.3, .3]].forEach(function (q) { bar(S, su(q[0]) + q[1], su(q[0]) + q[2], -4, -.2 + (q[1] < -.5 ? .35 : 0), 0, .2, YEL, false); });
    lid(S, su(7) + CW, su(10), -D, 0, .03, WALK);

    /* the painted wall, in broad patches only: the main shapes and colours of the picture, no lettering */
    (function () { var a = su(11) - .62, w = su(13) + CW + .02 - a, h = ZP; function P(o, pts, L) { poly(S, .03 + o, pts.map(function (p) { return [a + p[0] * w, p[1] * h]; }), L); }
      var c = function (x) { return R.L.paint(x, .03); }, Y = c('#c8a02c'), B = c('#3f7fae'), PU = c('#5f4785'), PK = c('#c07f8b'), GR = c('#3c7a45'), BR = c('#6d4030'), GY = c('#55565a'), WT = c('#c4c2bd'), BK = c('#1d1c1c'), RD = c('#9c2b28'), OR = c('#a8622e'), SK = c('#79a5bd'), TL = c('#7fa9a6');
      P(.02, [[0, 0], [1, 0], [1, 1], [0, 1]], c('#85807c'));
      P(.05, [[0, .78], [.2, .7], [.22, .99], [0, .99]], BR); P(.05, [[.22, .8], [.62, .86], [.62, .99], [.22, .99]], Y); P(.05, [[.62, .8], [1, .74], [1, .99], [.62, .99]], PU); P(.07, [[.72, .7], [.93, .68], [.95, .92], [.78, .95]], TL);
      P(.065, [[0, .56], [.24, .6], [.2, .78], [0, .74]], GR); P(.05, [[.78, .42], [1, .42], [1, .7], [.78, .7]], PU); P(.065, [[.84, .16], [1, .16], [1, .44], [.84, .44]], SK);
      P(.07, [[.3, .5], [.52, .5], [.56, .62], [.5, .7], [.36, .7], [.28, .62]], Y); P(.07, [[.24, .7], [.52, .7], [.52, .78], [.28, .8]], GY); P(.07, [[0, .4], [.18, .44], [.22, .56], [0, .55]], PK);
      P(.08, [[.5, .5], [.58, .46], [.66, .5], [.7, .56], [.7, .74], [.5, .74]], Y); P(.1, [[.5, .76], [.5, .83], [.54, .875], [.6, .86], [.63, .78]], B); P(.105, [[.51, .73], [.6, .8], [.7, .79], [.77, .71], [.72, .69]], B); P(.1, [[.72, .7], [.77, .71], [.8, .6], [.77, .5], [.72, .57]], B); P(.11, [[.5, .64], [.57, .67], [.57, .61]], PU); P(.11, [[.6, .65], [.68, .65], [.65, .59]], PU); P(.11, [[.54, .56], [.6, .575], [.64, .56], [.6, .54]], PK);
      P(.09, [[.48, .56], [.58, .48], [.7, .52], [.8, .56], [.8, .42], [.5, .4]], WT); P(.1, [[.6, .3], [.78, .32], [.8, .44], [.62, .44]], BK); P(.08, [[.4, .3], [.6, .3], [.58, .42], [.48, .44], [.42, .38]], PU);
      P(.09, [[.12, .44], [.3, .44], [.28, .49], [.21, .52], [.14, .49]], OR); P(.09, [[.13, .4], [.3, .4], [.3, .44], [.12, .44]], GR);
      P(.09, [[.72, .32], [.86, .29], [.82, .5]], Y); P(.08, [[.56, .16], [.78, .16], [.8, .24], [.7, .3], [.58, .27]], GR);
      P(.08, [[0, 0], [.3, 0], [.32, .16], [.2, .22], [.04, .2]], SK); P(.1, [[.06, .2], [.18, .2], [.18, .3], [.06, .3]], Y); P(.11, [[0, .29], [.22, .29], [.18, .34], [.15, .39], [.05, .38], [.04, .33]], OR); P(.11, [[.08, .13], [.15, .13], [.17, .21], [.07, .21]], RD);
      P(.1, [[.18, 0], [.36, 0], [.38, .18], [.42, .24], [.32, .24], [.26, .12]], Y); P(.11, [[.33, 0], [.46, 0], [.44, .08], [.52, .08], [.5, .14], [.42, .24], [.35, .2]], WT); P(.1, [[.5, 0], [.68, 0], [.68, .13], [.52, .13]], PK); P(.08, [[.68, 0], [.86, 0], [.82, .08], [.7, .14]], B); P(.1, [[.76, .06], [.86, .06], [.9, .2], [.76, .22]], RD); P(.09, [[.88, .02], [1, .02], [1, .18], [.9, .2]], TL); })();

    /* ================= 4th Street ================= */
    function wn(n) { return GW * n; }                                       // columns counted from the Fremont Street corner
    deep(W, .9, W.l, 0); top(W, 0, W.l); lamps(W, wn(3), W.l, ZF - .42);
    for (k = 0; k < 3; k++) { edge(W, 0, W.l, k); lamps(W, wn(3), W.l, LIP[k] - .7); }
    for (i = 0; i < 20; i++) { var a = i ? wn(i) + CW : .8, b = Math.min(wn(i + 1), W.l);
      for (k = 0; k < 3; k++) { if (k === 0 && (i < 4 || i === 9 || i === 10)) continue; if (k === 1 && i < 3) { continue; } rail(W, a, b, k); } col(W, i ? wn(i) : 0, 0, ZF, i < 1 ? WH2 : WHITE); }
    // the first bays from Fremont Street: a blind second storey with a small window in each bay, a red shutter in the fourth
    for (i = 0; i < 3; i++) { flat(W, wn(i) + CW, wn(i + 1), -.12, 4.8, 8.2, WHW); flat(W, wn(i + 1) - 3.2, wn(i + 1) - .5, -.1, 5.76, 6.84, WIN); flat(W, wn(i) + CW, wn(i + 1), -.16, 8.2, 8.75, WHW); }
    flat(W, wn(3) + CW, wn(4), -.14, 4.89, 5.6, WHW); flat(W, wn(3) + CW, wn(4), -.14, 5.6, 7.85, RED);
    // the street floor: a white wall with red strips at the columns and a red door, the red awning by the corner
    flat(W, 0, wn(9) - .02, -.05, 0, 4.6, WHW); for (i = 2; i < 9; i++) flat(W, wn(i) + .05, wn(i) + .55, .06, 0, 3.9, RED); flat(W, wn(8) + 1.2, wn(9) - .4, .03, 0, 3.9, RED);
    panes(W, .8, wn(2), 6, .04, .2, 3, SHOP);
    (function () { var q = [[.4, 4.5], [wn(3) - .4, 4.5]], p = function (s, o, y) { return [W.at(s, o), zz(y)]; }; R.facePoly([p(q[0][0], .1, 4.5), p(q[1][0], .1, 4.5), p(q[1][0], 1.7, 3.05), p(q[0][0], 1.7, 3.05)], RED, { toward: [0, 0, 1] }); [q[0][0], q[1][0]].forEach(function (s, j) { var e = W.at(j ? 1 : 0, 0), h = W.at(j ? 0 : 1, 0); R.facePoly([p(s, .1, 4.5), p(s, 1.7, 3.05), p(s, .1, 3.05)], PANEL, { toward: [e[0] - h[0], e[1] - h[1], 0] }); }); })();
    // the way in, two bays wide: a red portal under a white sill, the green sign on the wall beside it
    flat(W, wn(9) + CW, wn(11), .02, 4.5, 5.95, WHW); lid(W, wn(9) + CW, wn(11), -.35, .02, 5.95, WHITE); bar(W, wn(9) + .05, wn(11) + .5, -.6, .3, 3.6, 4.85, RED, true); bar(W, wn(9) + .05, wn(9) + 1, -.6, .3, 0, 3.6, RED, false); bar(W, wn(11) - .3, wn(11) + .5, -.6, .3, 0, 3.6, RED, false);
    lid(W, wn(9) + 1, wn(11), -D, .3, .03, WALK); flat(W, wn(9) + 3.4, wn(10) + 2.4, .1, 2.5, 3.5, PU2()); function PU2() { return R.L.paint('#6d6796', .12); }
    [[-.9, -.1]].forEach(function () { var p = W.at(wn(9) + .6, 1.25); bar(face(W.at(wn(9) + .35, .2), W.at(wn(9) + .35, 2.1)), 0, 1.9, -.35, 0, 6.3, 12.6, GRN, true, true); var L = R.L.light('#ffcf6a', .7); R.box(p[0], p[1], zz(6.12), .45, .45, .16, 0, L, L); });
    // south of it: open bays behind a red fence with dark cloth
    for (i = 11; i < 20; i++) { var f0 = wn(i) + CW, f1 = Math.min(wn(i + 1), W.l); flat(W, f0, f1, -.3, 0, 2.62, MESH); [1.6, 2.58].forEach(function (y) { flat(W, f0, f1, -.27, y, y + .07, RED); }); for (var j = 0; j < 4; j++) flat(W, f0 + (f1 - f0 - .08) * j / 3, f0 + (f1 - f0 - .08) * j / 3 + .08, -.26, 0, 2.65, RED); }

    /* ================= Fremont Street: four bays, a double bay with a great window, the tavern's front, the round tower ================= */
    function nx(n) { return U - GN * n; }                                    // s along this face of a point n bays from 4th Street
    var hi = nx(0), lo = nx(8);
    flat(N, lo, hi, 0, ZF - .15, ZP, WHITE); lid(N, lo, hi, -.1, 0, ZF - .15, GREY, true); flat(N, lo, hi, -.1, 13.25, ZF - .15, WH2); lid(N, lo, hi, -5, -.1, 13.25, SOFF, true); flat(N, lo, hi, -5, LIP[2], 13.25, BACK); lid(N, lo, hi, -5, 0, LIP[2], FLOOR);
    [0, 1, 2, 3, 4, 6].forEach(function (n) { var b = Math.max(n ? nx(n) + .4 : U, 0), a = n ? b - .8 : U - .9; bar(N, a, b, -.7, .02, 0, 13.4, WHITE, false); });
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 6]].forEach(function (q) { var a = nx(q[1]) + .4, b = nx(q[0]) - (q[0] ? .4 : .9); flat(N, a, b, -.35, LIP[2], LIP[2] + 1, MESH); flat(N, a, b, -.32, LIP[2] + .95, LIP[2] + 1.03, PANEL);
      if (q[0] < 4) { flat(N, a, b, -.06, 6.87, LIP[2], WHW); flat(N, a, b, -.03, 8.17, 8.23, JNT); panes(N, a, b, 3, -.35, 5.85, 6.87, WIN); lid(N, a, b, -.35, -.06, 6.87, GREY, true); lid(N, a, b, -.35, -.06, 5.85, WHITE); }
      else { flat(N, a, b, -.06, 10.5, LIP[2], WHW); flat(N, a, a + .9, -.06, 5.75, 10.5, WHW); flat(N, b - 1.6, b, -.06, 5.75, 10.5, WHW); panes(N, a + .9, b - 1.6, 7, -.3, 5.75, 10.5, CURT); [7.2, 8.9].forEach(function (y) { flat(N, a + .9, b - 1.6, -.26, y, y + .09, GREY); }); for (var j = 1; j < 7; j++) { var s = a + .9 + (b - a - 2.5) * j / 7; flat(N, s - .04, s + .04, -.25, 5.75, 10.5, GREY); } flat(N, a, b, -.06, 4.1, 5.75, WHW); return; }
      flat(N, a, b, -.06, 4.1, 5.85, WHW); });
    // shops at street level; dark awnings by the corner of 4th Street, a straw-coloured one under the great window
    panes(N, nx(6), U - .9, 22, -.4, .15, 4.1, SHOP); lid(N, nx(6), U, -.4, 0, 4.1, GREY, true);
    function awn(a, b, o, y0, y1, L) { var p = function (s, q, y) { return [N.at(s, q), zz(y)]; }; R.facePoly([p(a, .05, y1), p(b, .05, y1), p(b, o, y0), p(a, o, y0)], L, { toward: [0, 0, 1] }); flat(N, a, b, o, y0 - .3, y0, L); }
    awn(nx(1.9), nx(.15), 1.7, 3.1, 4.4, NAVY); awn(nx(6), nx(3.6), 2.6, 3.2, 4.1, R.L.paint('#8d744c', .02));
    // the tavern's glazed front between the frame and the round tower
    var ha = nx(8.1), hb = nx(6.05); bar(N, ha, hb, -.8, .5, 12.55, 13.2, GREY, true); panes(N, ha, hb, 9, .4, 6.6, 12.55, CURT); for (i = 0; i <= 9; i++) { var hs = ha + (hb - ha) * i / 9; bar(N, hs - .13, hs + .13, .3, .5, 6.6, 12.55, GREY, false); } [8.1, 10.4].forEach(function (y) { bar(N, ha, hb, .35, .52, y, y + .13, GREY, true); }); side(N, hb, -.4, .5, 6.6, 12.55, GREY);
    bar(N, ha, hb, -2.5, 1, 5, 6.6, WOOD, true); panes(N, ha, nx(6) - .4, 8, -2.4, .15, 5, SHOP); flat(N, 9, nx(6), -4, 0, ZF, BACK); flat(N, 9, nx(6) - .4, -2.45, 0, .2, DARK); side(N, nx(6) - .4, -4, -.4, 0, 13, WH2, true); lid(N, hb, nx(6) - .4, -2.5, 0, 5, WOOD, true);
    // the round tower: the amber skin of the 2015 photographs toward the streets, the dark worn side toward the roof
    (function () { var RT = 8.9, c = [75, V - 7.5], C = g(c[0], c[1]), n = 40, j;
      function arc(r, y0, y1, pick) { for (j = 0; j < n; j++) { var a0 = j / n * 2 * Math.PI, a1 = (j + 1) / n * 2 * Math.PI, m = (a0 + a1) / 2, L = pick(m, j); if (L) R.walls([[C[0] + r * Math.cos(a0), C[1] + r * Math.sin(a0)], [C[0] + r * Math.cos(a1), C[1] + r * Math.sin(a1)]], zz(y0), zz(y1), L, zz(y0), r * a0, true); } }
      function street(m) { return m < Math.PI * .97 || m > Math.PI * 1.72; }
      function roofSide(L) { return function (m) { return street(m) ? L : PLUM; }; }
      arc(RT, 26, 28.1, function () { return FOAM; }); arc(RT, 24.6, 26, roofSide(R.L.paint('#b5834f', .03))); arc(RT, 10.8, 24.6, roofSide(AMB)); [12.8, 14.8, 16.8, 18.8, 20.8, 22.8].forEach(function (y) { arc(RT + .02, y, y + .07, roofSide(AMB2)); });
      arc(RT - .35, 7.9, 10.8, function (m) { return street(m) ? BAND : BACK; }); arc(RT, 7, 7.9, roofSide(AMB)); arc(RT + .25, 5.4, 7, function () { return WOOD; }); arc(RT - 2.2, 0, 5.4, function (m, q) { return q % 5 === 2 ? STONE : DARK; });
      function ring(r, y, L, down) { var p = []; for (j = 0; j < n; j++) p.push([C[0] + r * Math.cos(j / n * 2 * Math.PI), C[1] + r * Math.sin(j / n * 2 * Math.PI)]); R.cap(p, [], zz(y), L, down); }
      ring(RT, 28.1, CONC); ring(RT, 10.8, WOOD, true); ring(RT, 7.9, WOOD); ring(RT + .25, 5.4, WOOD, true); ring(RT + .25, 7, WOOD);
      for (j = 0; j < n; j += 4) { var a = (j + .5) / n * 2 * Math.PI; if (street(a)) R.box(C[0] + (RT - .1) * Math.cos(a), C[1] + (RT - .1) * Math.sin(a), 0, .8, .8, zz(1.7), a * 180 / Math.PI, STONE, CONC); }
    })();

    /* ================= Las Vegas Boulevard, in no picture: a plain white wall with its floor lines; the corner bay at Carson is open, with the red stair that shows through it ================= */
    var e0 = GW, e1 = V - 11; flat(E, e0, e1, 0, 0, ZP, WHW); LIP.concat([ZF]).forEach(function (y) { flat(E, e0, e1, .03, y - .06, y, JNT); }); side(E, e0, -D, 0, 0, ZF, WH2, true); side(E, e1, -7, 0, 0, ZP, WHW);
    for (k = 0; k < 3; k++) { flat(E, 0, e0, 0, LIP[k] - .36, LIP[k], WHITE); rail(E, CW, e0, k); } flat(E, 0, e0, 0, ZF, ZP, WHITE); flat(E, CW, e0, -.3, 0, 2.95, PANEL); flat(E, 0, CW, .02, 0, ZF, WHITE);
    for (k = 0; k < 3; k++) { var y0 = k ? LIP[k - 1] : 0, y1 = LIP[k]; [-1.2, -2.2].forEach(function (o) { poly(S, o, [[su(14) + 1, y0], [su(14) + 1.5, y0], [U - .7, y1], [U - 1.2, y1]], RED); }); }

    /* the notched corner at Carson and 4th, in no picture: plain */
    var A1 = F(NU, NV, NU, 0), A2 = F(0, NV, NU, NV); [A1, A2].forEach(function (f) { flat(f, 0, f.l, 0, 0, ZP, WH2); LIP.forEach(function (y) { flat(f, 0, f.l, .03, y - .06, y, JNT); }); });

    /* ================= the roof is the fifth parking level ================= */
    cap([[NU, .35], [U - .35, .35], [U - .35, V - 11], [79, V - 11], [74, V - 7], [69, V - .35], [.35, V - .35], [.35, NV + .35], [NU, NV + .35]], ZD, DECK);
    [[S, NU, U], [E, 0, V - 11], [N, nx(7.9), U], [W, 0, W.l]].forEach(function (q) { var f = q[0]; lid(f, q[1], q[2], -.35, 0, ZP, WHITE); R.walls([f.at(q[2], -.35), f.at(q[1], -.35)], zz(ZD), zz(ZP), WH2, 0, 0, true); });
    [[.6, 5.6], [22, 27], [27.2, 32.2], [48.6, 53.6], [53.8, 58.8]].forEach(function (q) { for (var v = 10; v < 100; v += 2.75) { var p = g((q[0] + q[1]) / 2, v); R.cap([[p[0] - 2.4, p[1] - .06], [p[0] + 2.4, p[1] - .06], [p[0] + 2.4, p[1] + .06], [p[0] - 2.4, p[1] + .06]], [], zz(ZD) + .05, LINE); } });

    var r = R.finish();
    r.masks = [K.orient([[NU, -.1], [U + .1, -.1], [U + .1, V + .3], [-.2, V + .3], [-.2, NV], [NU, NV]].map(function (q) { return g(q[0], q[1]); }), true)];
    if (/[?&]lmstats=(1|fremont)/.test(location.search)) console.log('LMSTATS L-fremont-garage tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
