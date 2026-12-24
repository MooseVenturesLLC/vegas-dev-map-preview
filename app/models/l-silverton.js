/* Landmark: Silverton Casino Lodge, Blue Diamond Road and the freeway, 89139 (opened 1994 as Boomtown, Silverton since 1997): the log and stone entrance with its green canopy, the second gable beside it, the casino halls, the three-storey lodge hotel round its pool court, the tall freeway sign and the car house.
   Sources, cameras, every figure and its error: models/notes-zip-w33.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24.
   - After published pictures (for measuring only, not kept in the project), cameras fitted by us: the entrance front from the second gable to a little right of the main gable, the canopy, the pool court with the bar house, the ends of the two hotel wings, the tall sign.
   - Shown by no picture and drawn plain: all other sides of the halls and the hotel, the car house, all roofs behind the fronts, the far end of the canopy.
   Metres east (x) and north (y) of the point -115.18384, 36.0410; heights from the drive in front of the entrance. The seam with Bass Pro runs from 42.9,-14.3 to 66.1,14.1: nothing here crosses it. */
(function () {
'use strict';
VDMModels.define('L-silverton', {
  name: 'Silverton Casino Lodge',
  category: 'Tourism',
  lng: -115.18384, lat: 36.0410,
  clear: 0, rot: 0, drape: false,
  note: 'The entrance with its gables, signs and canopy after published pictures, measured by us, good to about half a metre; the pool court and the tall sign good to a few metres. ' +
    'Assumed: every other side of the casino and the hotel, the car house, the roofs. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6bc', material: { stone: '#97938a', glass: '#2a2d2c', coat: .3, light: '#ffe2b4' } });
    var G = -.7, i, j, P = R.L.paint,
      CR = P('#8d8674', .02), CRD = P('#777160', .02), CRL = P('#a09885', .04), SOF = P('#6d6350', .06, '#ffd9a0'),
      LOG = P('#644327', .03), LOGD = P('#4b321e', .02), LOGL = P('#75512f', .05, '#ffd9a0'), SID = P('#2f2219', .02), CHINK = P('#8d8270', .04), BRD = P('#56412d', .02), RBR = P('#4d2f2a', .02), RBRL = P('#3f2723', .01), REDP = P('#4b1c1a', .02), KERB = P('#7d2521', .02),
      GRN = P('#3d4634', .01), GRND = P('#30382a', .01), TAN = P('#464636', .01), TAND = P('#38382b', .01), TEAL = P('#4b5f55', .02),
      STO = R.L.stoneBlock('#5c4740'), STOC = P('#6b5a50', .01),
      DK = P('#25211e', .01), DK2 = P('#38332f', .01), PANE = P('#2b3238', .03), WARM = P('#a37c48', .4, '#ffd090'), AMB = P('#e0a850', 1, '#ffcf80'), DOOR = P('#5b432a', .05, '#ffd090'),
      CONC = P('#75716a', .01), ASPH = P('#5e5b56', .01), PEB = P('#6e675b', .01),
      TIM = P('#80603c', .04, '#ffd9a0'), TIMD = P('#664a2d', .02), BRN = P('#4a382d', .02), BRNL = P('#5a4537', .02), WHF = P('#8d8a81', .02), RAIL = P('#6a5a4a', .02), STEEL = P('#40352f', .01), STEELL = P('#4d4a46', .01),
      SCR = P('#15171a', .03), CREAM = P('#a69e8a', .05), CLOTH = P('#a9a69d', .05), UNIT = P('#6e6f6a', .01), UNITT = P('#84837c', .01), TERRA = P('#6c4c3b', .01),
      RF1 = R.L.roof(.325, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0), RF3 = R.L.roof(.32, .785, 0, 0);

    /* a front: from the point ox,oy along the unit direction dx,dy; u runs to the viewer's right, n outward */
    function front(ox, oy, dx, dy) { var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.d = [dx, dy, 0]; f.o = [dy, -dx, 0]; return f; }
    function E(x) { return front(x, 0, 0, 1); } function S(y) { return front(0, y, 1, 0); } function N(y) { return front(0, y, -1, 0); } function W(x) { return front(x, 0, 0, -1); }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    function lid(r, z, d, Rf, ed, wall) { r = K.orient(r.slice(), true); var q = K.offset(r, .35); R.asRoof(function () { R.band(r, q, z, z, ed); R.cap(q, [], z - d, Rf); }); R.walls(q.slice().reverse(), z - d, z, wall || CRD, 0); }
    function out(f, a, b, z0, z1, n0, n1, L, Tp) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, Tp || L); if (z0 > .4) cap(r, z0, DK2, true); }
    function arc(c, h, zs, rise, m) { var o = [], q, w; for (q = 0; q <= m; q++) { w = Math.PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    function pt(f, u, n, z) { var p = f(u, n); return [p[0], p[1], z]; }
    function log(a, b, r, L, caps) { R.pipe(a, b, r, L || LOG, { seg: 6, caps: !!caps }); }
    function line(f, a, b, w, n, L) { var dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, x = -dz / l * w / 2, z = dx / l * w / 2; poly(f, [[a[0] + x, a[1] + z], [a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z]], n, L); }

    /* ---- the name, traced from its published letter form (1140 wide, 299 high, down is plus) ---- */
    var GL = [[[167, 6], [190, 6], [190, 112], [167, 115]], [[159, 5], [198, 5], [198, 15], [159, 15]], [[159, 106], [198, 101], [198, 111], [159, 117]],
      [[243, 6], [270, 6], [270, 104], [243, 108]], [[234, 5], [279, 5], [279, 15], [234, 15]], [[234, 98], [338, 86], [341, 101], [234, 110]], [[326, 70], [341, 70], [341, 100], [331, 100]],
      [[352, 6], [385, 6], [412, 97], [392, 97]], [[414, 6], [436, 6], [412, 97], [394, 97]], [[345, 5], [391, 5], [391, 14], [345, 14]], [[405, 5], [445, 5], [445, 14], [405, 14]],
      [[478, 6], [503, 6], [503, 98], [478, 98]], [[470, 5], [555, 5], [555, 19], [470, 19]], [[503, 44], [540, 44], [540, 57], [503, 57]], [[470, 84], [555, 84], [555, 99], [470, 99]], [[543, 5], [555, 5], [555, 30], [548, 30]], [[548, 74], [555, 74], [555, 99], [543, 99]],
      [[597, 6], [621, 6], [621, 97], [597, 97]], [[589, 5], [656, 5], [668, 18], [589, 18]], [[648, 8], [664, 12], [673, 31], [648, 31]], [[648, 31], [673, 31], [664, 52], [648, 56]], [[621, 45], [660, 45], [656, 58], [621, 58]], [[633, 57], [658, 57], [691, 97], [664, 97]], [[589, 89], [629, 89], [629, 97], [589, 97]],
      [[757, 4], [781, 4], [781, 104], [757, 104]], [[713, 2], [822, 2], [822, 19], [713, 19]], [[713, 2], [725, 2], [720, 33], [713, 33]], [[810, 2], [822, 2], [822, 33], [815, 33]], [[749, 95], [788, 95], [788, 104], [749, 104]],
      [[1001, 6], [1018, 6], [1018, 128], [1001, 124]], [[996, 5], [1032, 5], [1120, 152], [1100, 147]], [[1104, 6], [1120, 6], [1120, 152], [1104, 138]], [[1092, 5], [1133, 5], [1133, 14], [1092, 14]], [[992, 119], [1030, 126], [1030, 135], [992, 127]]];
    var SS = [[116, 42, 9], [100, 24, 17], [66, 14, 21], [30, 22, 25], [17, 41, 29], [32, 58, 25], [66, 67, 22], [102, 77, 25], [114, 96, 29], [98, 116, 25], [62, 125, 21], [27, 116, 17], [9, 95, 9]];
    // a line of changing width through points; m(x, y) gives u and z
    function stroke(f, p, m, n, L, w) { for (var k = 0; k + 1 < p.length; k++) { var a = p[k], b = p[k + 1], wa = w || a[2], wb = w || b[2], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ex = dx / l * wa * .22, ey = dy / l * wa * .22, x = -dy / l / 2, y = dx / l / 2; poly(f, [m(a[0] - ex + x * wa, a[1] - ey + y * wa), m(a[0] - ex - x * wa, a[1] - ey - y * wa), m(b[0] + ex - x * wb, b[1] + ey - y * wb), m(b[0] + ex + x * wb, b[1] + ey + y * wb)], n, L); } }
    function ringO(f, cx, cy, rx, ry, tx, ty, k, m, n, L) { for (var q = 0; q < k; q++) { var a = q / k * 6.28319, b = (q + 1) / k * 6.28319; poly(f, [m(cx + rx * Math.cos(a), cy + ry * Math.sin(a)), m(cx + rx * Math.cos(b), cy + ry * Math.sin(b)), m(cx + (rx - tx) * Math.cos(b), cy + (ry - ty) * Math.sin(b)), m(cx + (rx - tx) * Math.cos(a), cy + (ry - ty) * Math.sin(a))], n, L); } }
    function silverton(f, m, n, L, g) { GL.forEach(function (q) { if (g) { var cx = 0, cy = 0; q.forEach(function (e) { cx += e[0] / 4; cy += e[1] / 4; }); q = q.map(function (e) { return [e[0] + (e[0] > cx ? g : -g), e[1] + (e[1] > cy ? g : -g)]; }); } poly(f, q.map(function (e) { return m(e[0], e[1]); }), n, L); }); g = g || 0; stroke(f, SS.map(function (e) { return [e[0], e[1], e[2] + 2 * g]; }), m, n, L); ringO(f, 903, 61, 66 + g, 60 + g, 27 + 2 * g, 14 + 2 * g, 14, m, n, L); }
    var RULE = [[15, 183, 3], [150, 160, 9], [290, 146, 12], [430, 138, 14], [570, 136, 15], [710, 139, 14], [850, 149, 12], [990, 165, 9], [1125, 189, 3]];
    var SCRIPT = [[[196, 219], [193, 200], [178, 205], [155, 232], [142, 258], [150, 272], [170, 268], [188, 250]], [[212, 243], [199, 243], [191, 259], [198, 271], [210, 262], [217, 243], [211, 268], [224, 266]], [[224, 266], [241, 241], [249, 261], [241, 272], [230, 267]], [[250, 264], [263, 243], [257, 268], [268, 266]], [[268, 266], [279, 244], [275, 271], [287, 247], [295, 246], [291, 270], [300, 263]], [[317, 247], [306, 244], [299, 260], [305, 272], [316, 264], [317, 247]],
      [[486, 217], [497, 203], [486, 201], [470, 232], [455, 262], [437, 273], [417, 268], [424, 256], [445, 263], [472, 273], [490, 262]], [[512, 246], [502, 244], [495, 259], [501, 272], [512, 262], [512, 246]], [[541, 245], [528, 244], [520, 260], [527, 272], [538, 262], [553, 203], [541, 268], [553, 266]], [[578, 245], [566, 243], [558, 258], [565, 271], [576, 260], [581, 243], [570, 284], [555, 295], [547, 286], [576, 270]], [[582, 262], [599, 251], [592, 242], [582, 256], [588, 272], [603, 262]]];

    /* ================= the entrance wall, slanting: u 0 is the middle of the canopy ================= */
    var D = [.6687, -.7435], EN = front(-11.6 + 52.9 * D[0], 46.3 + 52.9 * D[1], D[0], D[1]), U0 = -52.9, U1 = 28.6, HZ = 10.3;
    function wallBit(a, b) { on(EN, a, b, G, .95, .05, STO); on(EN, a, b, .95, 4.55, 0, CR); on(EN, a, b, 4.55, 4.85, .06, LOGD); on(EN, a, b, 4.85, HZ, .02, BRD); }
    // u -52.9 to -33 and right of 15.5: no picture, one plain cream wall
    on(EN, U0, -33, G, HZ, 0, CR); on(EN, 15.5, U1, G, HZ, 0, CR); wallBit(-33, -28.9); wallBit(-20.5, 12.4);
    on(EN, 12.4, 15.5, G, .95, .05, STO); on(EN, 12.4, 15.5, .95, 4.55, 0, CR); on(EN, 12.4, 15.5, 4.55, 4.85, .06, LOGD); on(EN, 12.4, 15.5, 4.85, 8.1, .04, RBR); on(EN, 14, 15.4, 5.3, 7.4, .08, SCR);
    R.asRoof(function () { quad([[EN(12.4, .7), 8], [EN(15.6, .7), 8], [EN(15.6, 0), 9], [EN(12.4, 0), 9]], GRN, [EN.o[0], EN.o[1], 1]); }); on(EN, 12.4, 15.6, 7.75, 8, .7, CRD); on(EN, 12.4, 15.5, 9, HZ, 0, CR);

    // green tile roof plane with its courses: a, b the low edge, c, d the high edge (above b and a)
    function slope(a, b, c, d, L, Ld, m) { var to = [(b[0][1] - a[0][1]) * .001, 0, 1], q; R.asRoof(function () { quad([a, b, c, d], L, to); for (q = 0; q < m; q++) { var t = (q + .12) / m, s = t + .24 / m; function mix(p, r, t) { return [[p[0][0] + (r[0][0] - p[0][0]) * t, p[0][1] + (r[0][1] - p[0][1]) * t], p[1] + (r[1] - p[1]) * t + .02]; } quad([mix(a, d, t), mix(b, c, t), mix(b, c, s), mix(a, d, s)], Ld, to); } }); }
    // a gable standing out of the front: middle c, top za, half width h, tips at zt, front plane n1, back n0, fascia fd deep
    function gable(f, c, za, h, zt, n0, n1, fd, m) { [-1, 1].forEach(function (s) { var e = c + s * h, k = (za - zt) / h, hi = fd * .72, ei = e - s * .62, zi = zt - .98;
        slope([f(e, n0), zt], [f(e, n1), zt], [f(c, n1), za], [f(c, n0), za], GRN, GRND, m);
        poly(f, [[c, za - .2], [e, zt - .2], [ei, zi], [c, za - fd]], n1, CRL); poly(f, [[c, za + .06], [e + s * .1, zt - .02], [e + s * .06, zt - .24], [c, za - .2]], n1 + .06, GRND);
        quad([[f(ei, n0), zi], [f(ei, n1), zi], [f(c, n1), za - fd], [f(c, n0), za - fd]], SOF, [-s * D[0] * .5, -s * D[1] * .5, -1]); quad([[f(e, n0), zt], [f(e, n1), zt], [f(ei, n1), zi], [f(ei, n0), zi]], CRD, [s * D[0], s * D[1], -.3]);
        log(pt(f, c, n1 - .05, za - fd - .12), pt(f, ei, n1 - .05, zi - .1), .19, LOG, true); }); }

    /* ---- the main gable with the name ---- */
    gable(EN, .1, 17.35, 12.7, 7.2, -7, 1.35, 1.45, 11);
    var PB = P('#a08a62', .2, '#ffc070'), PO = P('#8f5a2c', .34, '#ffa850'), PR = P('#6f4322', .16, '#ffa850'), EDG = P('#f0d890', .9, '#ffe39a');
    poly(EN, [[-7.05, 10.1], [7.25, 10.1], [.1, 15.9]], .3, PO); [-5.6, -4.1, -2.5, -.85, .85, 2.5, 4.1, 5.6].forEach(function (a) { line(EN, [.1 + a * .06, 15.4], [.1 + a, 10.2], .05, .33, PR); });
    // the light along the edges
    poly(EN, [[-7.05, 10.1], [-6.2, 10.1], [.1, 15.25], [.1, 15.9]], .32, EDG); poly(EN, [[7.25, 10.1], [6.4, 10.1], [.1, 15.25], [.1, 15.9]], .32, EDG); poly(EN, [[-5.9, 10.1], [6.6, 10.1], [6, 10.42], [-5.4, 10.42]], .34, P('#e2b468', .6, '#ffcf80'));
    var kx = 7.7 / 1140, nm = function (x, y) { return [.05 + (x - 570) * kx, 12.62 - (y - 5) * kx]; };
    silverton(EN, nm, .44, P('#1f3a24', .05), 9); silverton(EN, nm, .5, P('#a9d6a0', .95, '#8dff9a')); stroke(EN, RULE, nm, .47, P('#5fae62', .7, '#7dff8a'));
    (function () { var k = .0108, m = function (x, y) { return [.05 + (x - 372) * k, 11.36 - (y - 200) * k]; }, L = P('#17120e', 0); SCRIPT.forEach(function (p) { stroke(EN, p, m, .48, L, 11); }); ringO(EN, 370, 252, 12, 12, 11.5, 11.5, 6, m, .48, L); poly(EN, [m(264, 224), m(272, 224), m(272, 234), m(264, 234)], .48, L); })();
    [[-.62, 12.83, .95], [.08, 12.83, 1.3], [.72, 12.83, .95]].forEach(function (t) { for (var q = 0; q < 4; q++) { var z = t[1] + q * t[2] * .21, w = t[2] * (.33 - q * .065); poly(EN, [[t[0] - w, z + .06], [t[0] + w, z + .06], [t[0], z + t[2] * .4]], .5 + q * .004, q & 1 ? P('#2c3228', 0) : DK); } on(EN, t[0] - .04, t[0] + .04, t[1] - .06, t[1] + .12, .5, DK); });
    // the big log under the panel, two standing logs on stone feet, log wall between them
    log(pt(EN, -8.3, .45, 9.95), pt(EN, 8.5, .45, 9.95), .3, LOGL, true);
    on(EN, -7.6, 7.6, 4.3, 9.8, .1, SID); for (i = 0; i < 12; i++) on(EN, -7.2, 7.2, 4.72 + i * .44, 4.8 + i * .44, .13, CHINK); on(EN, -7.6, -5.4, G, 4.3, .1, SID); on(EN, 4.6, 7.6, G, 4.3, .1, SID); for (i = 0; i < 9; i++) [[-7.2, -5.5], [4.7, 7.2]].forEach(function (b) { on(EN, b[0], b[1], .76 + i * .44, .84 + i * .44, .13, CHINK); });
    [-7.6, 7.6].forEach(function (u) { log(pt(EN, u, .5, 2.95), pt(EN, u, .5, 9.75), .43, LOG); out(EN, u - .85, u + .85, G, 3, 0, 1.3, STO, STOC); });
    [-1, 1].forEach(function (s) { poly(EN, [[.1 + s * 7.95, 6.95], [.1 + s * 10.9, 6.95], [.1 + s * 7.95, 9.35]], .07, REDP); on(EN, Math.min(s * 12.4, s * 8), Math.max(s * 12.4, s * 8), 6.9, 7, .1, LOGD); });
    // stone arch, arched frame and three pairs of doors
    (function () { var c = -.4, h = 5, zs = 3.1; on(EN, c - h - .6, c + h + .6, G, zs, .14, STO); function seg(h, r, zs, m) { return arc(c, h, zs, r, m); }
      poly(EN, seg(h + .6, 1.5, zs, 12), .16, STO); poly(EN, [[c - h, G], [c + h, G]].concat(seg(h, .9, zs, 12)), .2, LOGL); poly(EN, [[c - h + .3, 0], [c + h - .3, 0]].concat(seg(h - .3, .66, zs - .02, 12)), .24, WARM);
      [[-5, -2.45], [-1.65, .85], [1.65, 4.2]].forEach(function (d) { on(EN, d[0] - .18, d[0], 0, 3.72, .3, LOG); on(EN, d[1], d[1] + .18, 0, 3.72, .3, LOG); on(EN, d[0], d[1], 2.45, 2.62, .3, LOG); on(EN, d[0], d[1], 2.62, 3.5, .27, PANE); for (var q = 0; q < 2; q++) { var a = d[0] + .04 + q * (d[1] - d[0]) / 2, b = a + (d[1] - d[0]) / 2 - .08; on(EN, a, b, .02, 2.45, .29, DOOR); on(EN, a + .2, b - .2, .35, 2.25, .32, PANE); } });
      [-2.05, 1.25].forEach(function (u) { on(EN, u - .22, u + .22, .1, 3.4, .28, PANE); }); })();

    /* ---- the upper block behind the main gable: red-brown boards, low green roof, white ends ---- */
    (function () { var a = -12.4, b = 12.7, n0 = -13, n1 = .7, z = 14, L = RBR; poly(EN, [[a, 7.4], [-4.05, z], [a, z]], n1, BRD); poly(EN, [[b, 7.3], [b, z], [4.3, z]], n1, BRD); strip([EN(b, n1), EN(b, n0)], HZ - .9, z, L); strip([EN(a, n0), EN(a, n1)], HZ - .9, z, L); strip([EN(b, n0), EN(a, n0)], HZ - .9, z, L);
      slope([EN(a - .6, n1 + .7), z - .1], [EN(-4.15, n1 + .7), z - .1], [EN(-.9, -5), 16.5], [EN(a - .6, -5), 16.5], GRN, GRND, 6); slope([EN(4.35, n1 + .7), z - .1], [EN(b + .6, n1 + .7), z - .1], [EN(b + .6, -5), 16.5], [EN(1.1, -5), 16.5], GRN, GRND, 6); slope([EN(b + .6, n0 - .6), z - .1], [EN(a - .6, n0 - .6), z - .1], [EN(a - .6, -5), 16.5], [EN(b + .6, -5), 16.5], GRN, GRND, 6);
      [[a - .6, -4], [4.2, b + .6]].forEach(function (e) { on(EN, e[0], e[1], z - .42, z - .1, n1 + .7, CRL); cap([EN(e[0], n1), EN(e[0], n1 + .7), EN(e[1], n1 + .7), EN(e[1], n1)], z - .4, SOF, true); });
      [[b, 1], [a, -1]].forEach(function (e) { R.facePoly([[EN(e[0], n1), z], [EN(e[0], n0), z], [EN(e[0], -5), 16.35]], CRL, { toward: [e[1] * D[0], e[1] * D[1], 0] }); }); for (i = 1; i < 9; i++) { var zb = 9.6 + i * .5, ub = (17.35 - zb) / .8 + .1; on(EN, a, -ub + .2, zb, zb + .04, n1 + .02, SID); on(EN, ub, b, zb, zb + .04, n1 + .02, SID); strip([EN(b + .02, n1), EN(b + .02, n0)], HZ + i * .42, HZ + .04 + i * .42, RBRL); strip([EN(a - .02, n0), EN(a - .02, n1)], HZ + i * .42, HZ + .04 + i * .42, RBRL); } })();
    // flag of the United States on the roof
    (function () { var p = EN(4.4, -5); R.pipe([p[0], p[1], 16], [p[0], p[1], 23.6], .06, STEELL, { seg: 5 }); var f0 = front(p[0], p[1], .9, .436), b0 = front(p[0], p[1], -.9, -.436), RD = P('#7d2521', .04), WH = P('#a9a59b', .04), BL = P('#29304f', .03); for (i = 0; i < 7; i++) { on(f0, .06, 2.1, 22.3 + i * .17, 22.47 + i * .17, 0, i & 1 ? WH : RD); on(b0, -2.1, -.06, 22.3 + i * .17, 22.47 + i * .17, 0, i & 1 ? WH : RD); } on(f0, .06, .9, 22.81, 23.49, .02, BL); on(b0, -.9, -.06, 22.81, 23.49, .02, BL); })();

    /* ---- the second gable: log frame, red-brown boards, cream fields; its board carries advertisements, so it stays blank ---- */
    (function () { var c = -24.9, n = 3.4; gable(EN, c, 14.3, 7.7, 5.9, -5, 5.3, 1.3, 9);
      var lo = c - 5.8, hi = c + 5.8; poly(EN, [[lo, 4.7], [hi, 4.7], [hi, 6.6], [c, 12.95], [lo, 6.6]], n - .2, RBR); for (i = 0; i < 10; i++) { var z = 5.1 + i * .42, w = Math.min(5.7, (12.95 - z) / 1.095); on(EN, c - w, c + w, z, z + .04, n - .17, RBRL); }
      poly(EN, [[c - 3.25, 9.4], [c + 3.25, 9.4], [c, 12.95]], n - .12, CRL); [-2.2, -1.1, 0, 1.1, 2.2].forEach(function (a) { line(EN, [c + a * .1, 12.6], [c + a, 9.45], .035, n - .09, CRD); });
      [-1, 1].forEach(function (s) { poly(EN, [[c + s * 3.6, 6.7], [c + s * 5.7, 6.7], [c + s * 3.6, 9]], n - .12, CRL); log(pt(EN, c + s * 3.4, n, 4.7), pt(EN, c + s * 3.4, n, 9.2), .17); [5.7, 7.2, 8.4].forEach(function (z) { if (z < 8.4) log(pt(EN, c + s * 2.7, n, z), pt(EN, c + s * (z < 6 ? 5.7 : 5), n, z), .13); }); log(pt(EN, c + s * 1.5, n, 8.45), pt(EN, c + s * 1.5, n, 9.4), .13); });
      log(pt(EN, c - 4, n, 9.4), pt(EN, c + 4, n, 9.4), .2, LOG); log(pt(EN, c - 6.6, n + .15, 4.72), pt(EN, c + 6.6, n + .15, 4.72), .27, LOG, true);
      out(EN, c - 2.75, c + 2.75, 5.5, 8.6, n - .2, n + .2, LOG); on(EN, c - 2.45, c + 2.45, 5.8, 8.3, n + .24, P('#3a3733', .02));
      // bent log between the posts, posts on stone piers, braces
      var A = [], q; for (q = 0; q <= 8; q++) { var t = q / 8 * 2 - 1; A.push(pt(EN, c + t * 5.4, n + .15, 4.15 - 1.05 * t * t)); } for (q = 0; q < 8; q++) log(A[q], A[q + 1], .17, LOGL); [-3, -1, 1, 3].forEach(function (u) { log(pt(EN, c + u, n + .15, 4), pt(EN, c + u, n + .15, 4.6), .12); });
      [c - 5.4, c + 5.4].forEach(function (u, k) { var s = k ? 1 : -1; out(EN, u - .82, u + .82, G, 2.55, n - .65, n + .95, STO, STOC); log(pt(EN, u, n + .15, 2.5), pt(EN, u, n + .15, 6.3), .3); log(pt(EN, u + s * .15, n + .15, 3.6), pt(EN, u + s * 1.6, n + .15, 5.2), .15); log(pt(EN, u, n + .15, 5.3), pt(EN, u + s * 2, n + .15, 5.3), .16, LOG, true); log(pt(EN, u, .1, 4.6), pt(EN, u, n + .15, 4.6), .2); });
      cap([EN(lo, 0), EN(lo, n), EN(hi, n), EN(hi, 0)], 4.68, SOF, true); strip([EN(lo, 0), EN(lo, n - .2)], 4.7, 7, RBR); strip([EN(hi, n - .2), EN(hi, 0)], 4.7, 7, RBR);
      on(EN, -29, -20.4, G, 5, 0, CR); on(EN, -29, -26.6, G, .95, .05, STO); on(EN, -22.4, -20.4, G, .95, .05, STO); on(EN, -26.5, -22.5, 0, 4, .05, CRL); on(EN, -24.53, -24.47, 0, 4, .08, DK); [-26.5, -22.5].forEach(function (u) { on(EN, u - .04, u + .04, 0, 4, .08, CRD); }); on(EN, -26.5, -22.5, 3.96, 4.04, .08, CRD);
      [c - 5, c, c + 5].forEach(function (u) { R.lathe(EN(u, 2)[0], EN(u, 2)[1], [[.04, 4.3], [.2, 4.2], [.04, 4.05]], 6, AMB); });
      on(EN, -14.65, -12.3, 1.45, 4.15, .08, LOGD); on(EN, -14.45, -12.5, 1.65, 3.95, .1, SCR); })();

    /* ================= the canopy: green and tan tile, timber edge, logs on stone piers ================= */
    (function () { var h = 8.95, ze = 5.63, zr = 8.8, n0 = .15, nj = 4.7, n1 = 30, nh = 23, e, s;
      [-1, 1].forEach(function (s) { var a = [EN(s * h, n0), ze], b = [EN(s * h, nj), ze], c = [EN(0, nj), zr], d = [EN(0, n0), zr]; slope(a, b, c, d, GRN, GRND, 8);
        slope([EN(s * h, nj), ze + .02], [EN(s * h, n1), ze + .02], [EN(0, nh), zr + .02], [EN(0, nj), zr + .02], TAN, TAND, 9);
        var o = [s * D[0], s * D[1], 0]; function fa(n, z0, z1, L, a, b) { var p = [EN(s * (h + n), a), EN(s * (h + n), b)]; if (s < 0) p.reverse(); p.reverse(); strip(p, z0, z1, L); }
        fa(.02, 5.18, 5.6, LOGL, n0, n1); fa(-.12, 4.82, 5.18, BRD, n0, n1 - .1); fa(.08, 5.56, 5.68, s ? TAND : GRND, n0, n1 + .08);
        quad([[EN(s * (h - .15), n0), 4.85], [EN(s * (h - .15), n1), 4.85], [EN(0, nh), 7.9], [EN(0, n0), 7.9]], SOF, [-o[0] * .3, -o[1] * .3, -1]);
        for (i = 0; i < 12; i++) { var n = 1.4 + i * 2.05; R.member(pt(EN, s * (h - .3), n, 4.86), pt(EN, s * .1, n, 7.78), .16, .22, LOGD); } });
      R.asRoof(function () { quad([[EN(-h, n1), ze], [EN(h, n1), ze], [EN(0, nh), zr]], TAN, [EN.o[0], EN.o[1], 1.5]); }); on(EN, -h, h, 5.18, 5.6, n1 + .02, LOGL); on(EN, -h + .1, h - .1, 4.82, 5.18, n1 - .1, BRD); quad([[EN(-h + .1, n1 - .1), 4.85], [EN(h - .1, n1 - .1), 4.85], [EN(0, nh), 7.9]], SOF, [-EN.o[0], -EN.o[1], -1]);
      log(pt(EN, 0, n0, zr + .02), pt(EN, 0, nh, zr + .02), .16, TAND);
      // tie beams, long beams and bowl lamps
      [4.3, 8.9, 13.7, 18.5, 23.3, 28].forEach(function (n) { R.member(pt(EN, -h + .3, n, 4.95), pt(EN, h - .3, n, 4.95), .4, .55, LOG); }); [-7.4, 7.4].forEach(function (u) { R.member(pt(EN, u, n0, 4.72), pt(EN, u, n1 - .3, 4.72), .42, .5, LOG); });
      [6.6, 11.3, 16.1, 20.9, 25.6].forEach(function (n) { [-3.6, 3.6].forEach(function (u) { var p = EN(u, n); R.lathe(p[0], p[1], [[.03, 4.55], [.42, 4.68], [.72, 4.98], [.74, 5.06]], 8, AMB); R.lathe(p[0], p[1], [[.75, 5.03], [.77, 5.12], [.72, 5.12]], 8, DK); R.member([p[0], p[1], 5.1], [p[0], p[1], 6.4], .05, .05, DK); }); });
      // piers: the first pair as wide joint piers with two logs, the second pair with one; the third pair is assumed
      function pier(u, n, w0, w1, z) { var r0 = K.rect(EN(u, n)[0], EN(u, n)[1], w0, w0 * .82, Math.atan2(D[1], D[0])), r1 = K.rect(EN(u, n)[0], EN(u, n)[1], w1, w1 * .82, Math.atan2(D[1], D[0])), k; for (k = 0; k < 4; k++) { var a = r0[k], b = r0[(k + 1) % 4], c = r1[(k + 1) % 4], d = r1[k]; R.facePoly([[a, G], [b, G], [c, z], [d, z]], STO, { toward: [(a[0] + b[0]) / 2 - EN(u, n)[0], (a[1] + b[1]) / 2 - EN(u, n)[1], 0] }); } cap(r1, z, STOC); }
      [-7.4, 7.4].forEach(function (u) { pier(u, 4.3, 2.95, 2.6, 3.15); [-.62, .62].forEach(function (d) { log(pt(EN, u, 4.3 + d, 3.1), pt(EN, u, 4.3 + d, 4.6), .4, LOGL); }); [18.5, 28].forEach(function (n) { pier(u, n, 2.9, 2.4, 3.2); log(pt(EN, u, n, 3.1), pt(EN, u, n, 4.6), .5, LOGL);
          var q = u < 0 ? -1 : 1, f = q > 0 ? front(EN(u, n)[0], EN(u, n)[1], -EN.o[0], -EN.o[1]) : front(EN(u, n)[0], EN(u, n)[1], EN.o[0], EN.o[1]); on(f, -.2, .2, 2.4, 3.05, 1.42, DK); on(f, -.14, .14, 2.48, 2.95, 1.45, AMB); on(f, -.26, .26, 3.05, 3.15, 1.45, DK);
          var r = [], k; for (k = 0; k < 10; k++) r.push(EN(u + 2.6 * Math.cos(k * .6283), n + 2.9 * Math.sin(k * .6283))); r = K.orient(r, true); R.walls(r, G, .2, KERB, 0); cap(r, .2, CONC); }); });
      // the lane boards on the right hand edge
      var se = front(EN(h + .1, 0)[0], EN(h + .1, 0)[1], -EN.o[0], -EN.o[1]); [[22.6, 'VALET', 1.9], [16.5, 'VALET', 1.9], [12.9, 'THRU TRAFFIC', 2.6], [9.3, 'TAXI', 1.6]].forEach(function (b) { on(se, -b[0] - b[2] / 2 - .1, -b[0] + b[2] / 2 + .1, 4.86, 5.58, .04, P('#2a1512', .02)); var p = se(-b[0], .08); R.text([p[0], p[1], 5.22], se.d, [0, 0, 1], b[2], .5, { name: b[1], color: '#ff6a3c', k: 1.1, style: 'letters', albedo: '#d8553a' }); }); })();

    /* ---- the walk along the front with its red kerb, trees in dark pots ---- */
    (function () { function slab(a, b, n) { var r = [EN(a, 0), EN(a, n), EN(b, n), EN(b, 0)]; cap(r, .16, CONC); on(EN, a, b, G, .16, n, KERB); strip([EN(a, 0), EN(a, n)], G, .16, KERB); strip([EN(b, n), EN(b, 0)], G, .16, KERB); } slab(-34, 16, 6.2);
      [[10.8, 2.2, 5], [14, 2.2, 4.6], [-10.6, 2, 4.2], [-17.3, 2, 3.6]].forEach(function (t) { var p = EN(t[0], t[1]), L1 = R.L.leaf('#33432b', .35), L2 = R.L.leaf('#3d4f31', .4); R.lathe(p[0], p[1], [[.38, .15], [.55, .6], [.5, 1.05], [.4, 1.02]], 8, DK); for (var q = 0; q < 4; q++) R.lathe(p[0], p[1], [[(1.08 - q * .22) * t[2] / 5, 1.1 + q * (t[2] - 1.4) * .23], [.05, 1.1 + (q + 1.55) * (t[2] - 1.4) * .25]], 7, q & 1 ? L2 : L1, q); }); })();

    /* ================= the casino halls: plain cream walls, assumed ================= */
    var HALL = [[-11.6, 46.3], [42.9, -14.3], [66.1, 14.1], [66.6, 35.3], [44.4, 35.5], [40, 36.2], [41, 141.2], [3.9, 142.1], [3.9, 130.6], [-6.7, 131.6], [-6.7, 151.3], [-12.5, 151.3], [-12.5, 142.6], [-31.3, 143.6], [-31.3, 124.3], [-61.2, 124.3], [-61.7, 98.3], [-69.9, 98.8], [-69.9, 108.4], [-109, 109.9], [-110.4, 62.2], [-122, 62.2], [-122, 39.6], [-112.8, 39.6], [-110.4, 36.7], [-23.6, 35.3]];
    // the slanting front (first side) is drawn above; the second side is the seam with Bass Pro, only its part above the ground is closed
    (function () { var n = HALL.length; for (i = 1; i < n; i++) { var a = HALL[i], b = HALL[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); strip([a, b], G, HZ, CR); if (i > 3 && l > 6) { var f = front(a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l); on(f, 0, l, G, .95, .04, STO); on(f, 0, l, HZ - .55, HZ - .3, .05, CRD); if (l > 25) for (j = 1; j < Math.floor(l / 9); j++) on(f, j * 9 - .05, j * 9 + .05, .95, HZ - .55, .03, CRD); } } })();
    lid(HALL, HZ, .9, RF1, CRL);
    [[-40, 60, 8, 5], [-70, 55, 6, 4], [-95, 80, 7, 4], [-45, 95, 9, 5], [-10, 80, 8, 5], [15, 60, 6, 4], [20, 105, 8, 5], [-20, 115, 6, 4], [10, 125, 7, 4], [30, 20, 5, 3.4], [48, 12, 6, 4], [-85, 45, 5, 3], [30, 85, 5, 3]].forEach(function (p, k) { R.box(p[0], p[1], HZ - .9, p[2], p[3], 1.7 + (k % 3) * .25, 0, UNIT, UNITT); });

    /* ================= the lodge hotel: three storeys of brown boards round the pool court ================= */
    (function () { var EZ = 10.4, FL = [.5, 3.75, 7], r = [[44.4, 35.6], [66.6, 35.4], [123, 35.4], [123, 55], [66.6, 56.9], [67.5, 101.2], [111.4, 101.2], [111.9, 122.4], [46.8, 122.9]], n = r.length;
      for (i = 0; i < n; i++) { var a = r[i], b = r[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = front(a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l); if (i === 0) { strip([a, b], G, EZ, BRN); continue; }
        on(f, 0, l, G, 9.1, 0, BRN); on(f, 0, l, 9.1, EZ, 0, WHF); [3.45, 6.7, 9.05].forEach(function (z) { on(f, 0, l, z, z + .22, .06, BRNL); }); on(f, 0, .4, G, 9.1, .07, BRNL); on(f, l - .4, l, G, 9.1, .07, BRNL);
        // even plain windows, assumed; the court ends carry the stairs seen in the pictures
        var m = Math.floor(l / 4.3), w = l / m, k; for (j = 0; j < m; j++) { var u = (j + .5) * w; if (i === 3 && u < 11.5 || i === 5 && u > l - 11.5) continue; for (k = 0; k < 3; k++) { var g = (j * 5 + k * 3 + i) % 7; on(f, u - .95, u + .95, FL[k] + .45, FL[k] + 2.15, .04, BRNL); on(f, u - .82, u + .82, FL[k] + .57, FL[k] + 2.03, .07, g < 2 ? WARM : PANE); on(f, u - .03, u + .03, FL[k] + .57, FL[k] + 2.03, .09, BRNL); } } }
      // green roofs, form after the bit seen over the court, the rest assumed
      function hip(x0, y0, x1, y1, h) { var o = .7, z = EZ, a = [x0 - o, y0 - o], b = [x1 + o, y0 - o], c = [x1 + o, y1 + o], d = [x0 - o, y1 + o], w = Math.min(x1 - x0, y1 - y0) / 2 + o, p, q; if (x1 - x0 > y1 - y0) { p = [a[0] + w, (y0 + y1) / 2]; q = [b[0] - w, p[1]]; } else { p = [(x0 + x1) / 2, a[1] + w]; q = [p[0], d[1] - w]; }
        R.walls([a, b, c, d], z - .28, z + .04, TEAL, 0); cap([a, b, c, d], z - .27, SOF, true); if (x1 - x0 > y1 - y0) { slope([a, z], [b, z], [q, z + h], [p, z + h], GRN, GRND, 5); slope([c, z], [d, z], [p, z + h], [q, z + h], GRN, GRND, 5); R.asRoof(function () { quad([[b, z], [c, z], [q, z + h]], GRN, [1, 0, 2]); quad([[d, z], [a, z], [p, z + h]], GRN, [-1, 0, 2]); }); } else { slope([b, z], [c, z], [q, z + h], [p, z + h], GRN, GRND, 5); slope([d, z], [a, z], [p, z + h], [q, z + h], GRN, GRND, 5); R.asRoof(function () { quad([[a, z], [b, z], [p, z + h]], GRN, [0, -1, 2]); quad([[c, z], [d, z], [q, z + h]], GRN, [0, 1, 2]); }); } }
      hip(45.4, 35.6, 66.9, 122.7, 3.3); hip(54, 35.4, 123, 55.4, 3.1); hip(54, 101.6, 111.7, 122.6, 3.15);
      // open stairs and landings at the court ends of the two wings
      function stair(f, a, b) { var d = 2.6, m = (a + b) / 2, z, k; [a, m, b].forEach(function (u) { R.box(f(u, d)[0], f(u, d)[1], G, .42, .42, 10.1 - G, 0, BRNL); }); [3.55, 6.8].forEach(function (z) { out(f, a, b, z - .32, z, 0, d, BRN, CONC); on(f, a, b, z + .98, z + 1.06, d, RAIL); for (k = 0; k <= 18; k++) { var u = a + (b - a) * k / 18; on(f, u - .025, u + .025, z, z + 1, d, RAIL); } });
        [[.1, 3.55, a + .4, m - .3], [3.55, 6.8, a + .4, m - .3]].forEach(function (s) { [d - .1, d - 1.2].forEach(function (n) { R.member(pt(f, s[2], n, s[0] + .1), pt(f, s[3], n, s[1] - .15), .1, .34, BRNL); R.member(pt(f, s[2], n, s[0] + 1.1), pt(f, s[3], n, s[1] + .9), .06, .08, RAIL); }); quad([[f(s[2], d - .1), s[0] + .1], [f(s[3], d - .1), s[1]], [f(s[3], d - 1.2), s[1]], [f(s[2], d - 1.2), s[0] + .1]], CONC, [0, 0, 1]); quad([[f(s[2], d - .1), s[0]], [f(s[3], d - .1), s[1] - .1], [f(s[3], d - 1.2), s[1] - .1], [f(s[2], d - 1.2), s[0]]], DK2, [0, 0, -1]); });
        out(f, a - .3, b + .3, 9.8, 10.12, 0, d + .4, BRN, GRN); [[m + 1, 0], [m + 3, 1]].forEach(function (q) { FL.forEach(function (z) { on(f, q[0], q[0] + 1, z, z + 2.15, .06, DK2); }); }); }
      stair(N(55.3), -121.6, -112); stair(S(101.2), 100.6, 110.2); })();

    /* ================= the pool court ================= */
    var DZ = .16;
    (function () { var r = K.orient([[66.7, 57], [118, 55.3], [124.5, 55.3], [124.5, 101.1], [67.6, 101.1]], true), pool = [[80, 75.7], [87, 76.4], [90.5, 77], [92.5, 75.8], [94.5, 72.6], [98, 70.4], [102.5, 70.3], [106, 73], [107.6, 77], [107.8, 82], [106.4, 86.4], [102.6, 88.9], [98, 88.8], [94.5, 86.6], [92.5, 83.3], [90.5, 82], [87, 82.6], [80, 83.3]];
      var STONE = R.L.paving('#7d705d', 1.1, 0, 1), WET = P('#6a4c38', .02); R.cap(r, [], DZ, STONE); strip([[124.5, 55.3], [124.5, 101.1]], G, DZ, CONC); var po = K.orient(pool, true); R.asRoof(function () { R.band(K.offset(po, -2.1), po, DZ + .03, DZ + .03, WET); }); R.pool(po, -.12, { coping: .55 });
      // the gate at the west end, its name read when looking east to the pool
      var gx = 73.5, gf = W(gx), gc = -79.5, gw = 4.6; [-1, 1].forEach(function (s) { R.box(gx, -gc + s * gw, G, .5, .5, 3.6 - G, 0, BRN); }); R.box(gx, -gc, 3.05, .42, 2 * gw + 1.2, .85, 0, BRN);
      // The Swimmin' Hole, traced from the picture in points of 1200 across the gate
      var T = [[[44, 90], [75, 80], [122, 82]], [[104, 80], [92, 118], [84, 152]], [[128, 78], [112, 118], [104, 152], [122, 126], [134, 124], [130, 148], [142, 146]], [[146, 138], [166, 124], [160, 114], [148, 128], [150, 148], [166, 150], [186, 130]],
        [[330, 82], [338, 56], [312, 42], [264, 44], [226, 66], [224, 92], [262, 108], [310, 122], [322, 146], [292, 172], [240, 174], [210, 146]], [[338, 118], [340, 154], [352, 164], [376, 122], [378, 160], [396, 156], [414, 114]], [[446, 116], [438, 158], [456, 160], [474, 140]], [[474, 140], [490, 114], [484, 160], [508, 118], [518, 118], [512, 160], [538, 118], [550, 118], [546, 158], [562, 150]], [[562, 150], [584, 114], [578, 162], [604, 118], [614, 118], [608, 162], [634, 118], [648, 118], [642, 160], [662, 152]], [[684, 114], [672, 158], [690, 162], [706, 144]], [[706, 144], [724, 114], [716, 162], [742, 118], [754, 118], [748, 160], [772, 148]], [[772, 148], [826, 70]],
        [[888, 48], [884, 110], [878, 172]], [[984, 44], [960, 110], [946, 178]], [[850, 134], [900, 122], [976, 120]], [[1018, 118], [1000, 122], [992, 148], [1004, 166], [1026, 156], [1036, 132], [1018, 118]], [[1036, 140], [1072, 104], [1096, 66], [1082, 56], [1066, 90], [1060, 136], [1070, 162], [1092, 152]], [[1096, 146], [1138, 130], [1136, 114], [1116, 122], [1108, 150], [1124, 166], [1160, 142]]];
      var kk = 9.4 / 1140, mm = function (x, y) { return [gc + (x - 602) * kk, 5.1 - (y - 40) * kk * 1.12]; }, NEON = P('#ff7a4a', 1.5, '#ff6a3a'), BK = P('#241613', .02); T.forEach(function (p) { stroke(gf, p, mm, .3, BK, 24); stroke(gf, p, mm, .4, NEON, 9); }); [[458, 86], [704, 82]].forEach(function (d) { [[BK, 22, .3], [NEON, 9, .4]].forEach(function (e) { stroke(gf, [[d[0] - 4, d[1]], [d[0] + 4, d[1]]], mm, e[2], e[0], e[1]); }); });
      // fence left and right of the gate, and along the freeway side
      [[[73.5, 57], [73.5, 74.4]], [[73.5, 84.6], [73.5, 101]]].forEach(function (p) { [p, p.slice().reverse()].forEach(function (q) { strip(q, 1.55, 1.65, DK); strip(q, .3, .4, DK); }); var l = p[1][1] - p[0][1], m = Math.round(l / 1.1); for (i = 0; i <= m; i++) R.box(73.5, p[0][1] + l * i / m, DZ, .06, .06, 1.6, 0, DK); });
      var bw = [[124.3, 55.6], [124.3, 101]]; strip(bw, G, 2, BRN); strip(bw.slice().reverse(), DZ, 2, BRN);

      /* the bar house: light timber, teal roof edges, the dark screen on top (a screen: left blank) */
      var c = -80.1, X = 115, B = W(X), zt = 6.7;
      function roof(f, a, b, n0, n1, z, m) { out(f, a, b, z - .3, z, n0, n1, TEAL, RF2); out(f, a + .12, b - .12, z - .85, z - .3, n0, n1 - .12, TIM); for (var q = 0; q < m; q++) { var u = a + 1 + (b - a - 2) * q / (m - 1); out(f, u - .16, u + .16, z - 1.35, z - .85, n1 - 1.4, n1 - .35, TIM); } }
      roof(B, c - 8.7, c + 8.7, -8, 1.1, zt, 11); out(B, c - 7.9, c + 7.9, zt - 2.15, zt - 1.35, -.5, .2, TIM); [-1, 1].forEach(function (s) { out(B, c + s * 7.35 - .5, c + s * 7.35 + .5, DZ, zt - 2.15, -.75, .2, TIM); out(B, c + s * 5.6 - .3, c + s * 5.6 + .3, DZ, zt - 2.15, -4.4, -3.8, TIMD); });
      [[c - 15, c - 8.1, 5], [c + 8.1, c + 10.9, 3]].forEach(function (e) { roof(B, e[0], e[1], -8, -.6, 5.75, e[2]); out(B, e[0] + .7, e[1], 3.7, 4.4, -2.3, -1.7, TIM); var u = e[0] < c ? e[0] + 1.1 : e[1] - 1.1; out(B, u - .35, u + .35, DZ, 3.7, -2.4, -1.7, TIM); });
      var GRAY = P('#4f4740', .06, '#ffd9a0'); on(B, c - 14.6, c + 10.5, DZ, 5.6, -6.5, GRAY); strip([[X + 7.9, 95], [X + 7.9, 69.3]].reverse(), G, 5.4, GRAY); strip([[X + 7.9, 95], [X + 2, 95]], G, 4.9, GRAY); strip([[X + 2, 69.3], [X + 7.9, 69.3]], G, 4.9, GRAY); cap([B(c - 7.9, -7.9), B(c - 7.9, .9), B(c + 7.9, .9), B(c + 7.9, -7.9)], zt - 1.36, TIMD, true);
      out(B, c - 3.4, c + 3.4, .7, 3.5, -6.5, -6.1, TIMD); on(B, c - 1.6, c + 1.6, 1.3, 3.1, -6.05, WARM); on(B, c - 3.1, c - 1.8, 1.9, 2.8, -6.05, SCR); on(B, c + 1.8, c + 3.1, 1.9, 2.8, -6.05, SCR); out(B, c - 4.6, c + 4.6, DZ, 1.25, -4.4, -3.7, TIM, TIMD); out(B, c - 5.2, c + 5.2, DZ, .75, -.3, .5, TERRA); for (i = 0; i < 9; i++) { var p0 = B(c - 4.6 + i * 1.15, .1); R.lathe(p0[0], p0[1], [[.42, .72], [.44, 1.05], [.05, 1.35]], 6, R.L.leaf('#43552f', .35)); } [-3, -1, 1, 3].forEach(function (u) { var p = B(c + u, -4); R.lathe(p[0], p[1], [[.04, 3.1], [.17, 2.9], [.05, 2.68]], 5, AMB); });
      out(B, c - 5.6, c + 5.6, 7.35, 13.4, -4, -3.5, DK2, DK); on(B, c - 5.45, c + 5.45, 7.5, 13.25, -3.46, SCR); on(E(X + 4), 74.5, 85.7, 7.35, 13.4, 0, DK2); [-4.8, -1.6, 1.6, 4.8].forEach(function (u) { out(B, c + u - .12, c + u + .12, zt, 7.4, -3.9, -3.6, DK); });

      /* cabanas, umbrellas, loungers, lamps and palms: kinds as in the pictures, their exact places ours */
      [[-91.6, 111.2], [-96.2, 111.2], [-66.9, 111.4], [-62.3, 111.4]].forEach(function (e) { var f = W(e[1]), a = e[0] - 2, b = e[0] + 2, d = -2.9, W2 = P('#5c3a24', .02); out(f, a - .15, b + .15, 2.75, 3.1, d - .15, .15, TEAL, RF2); out(f, a, b, 2.5, 2.75, d, 0, W2); [[a, 0], [b, 0], [a, d], [b, d]].forEach(function (q) { var p = f(q[0], q[1]); R.box(p[0], p[1], DZ, .2, .2, 2.4, 0, W2); }); [-1, 1].forEach(function (s) { var u = s < 0 ? a : b; poly(f, [[u, 2.5], [u - s * 1.2, 2.5], [u - s * .35, 1.2], [u - s * .5, .2], [u, .2]], -.05, CREAM); }); on(f, a, b, DZ, 2.5, d + .1, CREAM); out(f, a + .5, b - .5, DZ, .6, d + .2, d + 1.1, CLOTH); });
      function brolly(x, y, r) { R.lathe(x, y, [[.04, DZ], [.04, 2.9]], 4, DK); var k, z = 2.35; R.lathe(x, y, [[r, z], [.05, z + .62]], 8, CLOTH); for (k = 0; k < 8; k++) { var a = k * .7854, b = a + .7854, q0 = [x + r * Math.cos(a), y + r * Math.sin(a)], q1 = [x + r * Math.cos(b), y + r * Math.sin(b)], m = [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2]; [1, -1].forEach(function (s) { R.facePoly([[q0, z], [q1, z], [q1, z - .18], [m, z - .34], [q0, z - .18]], CLOTH, { toward: [s * (m[0] - x), s * (m[1] - y), 0] }); }); } }
      function bed(x, y, t, w) { var f = front(x, y, Math.cos(t), Math.sin(t)); out(f, -w / 2, w / 2, DZ, .42, -1, 1, TIMD, CLOTH); quad([[f(-w / 2, -.3), .45], [f(w / 2, -.3), .45], [f(w / 2, -1), 1.05], [f(-w / 2, -1), 1.05]], CLOTH, [f.o[0], f.o[1], 1]); quad([[f(-w / 2, -.3), .43], [f(w / 2, -.3), .43], [f(w / 2, -1), 1.02], [f(-w / 2, -1), 1.02]], TIMD, [-f.o[0], -f.o[1], -.5]); }
      [[111.2, 84.6], [111.4, 78.2], [96, 91.8], [89, 87.4], [83, 88.2], [96, 67.3], [89, 71.6], [83, 70.6]].forEach(function (p) { brolly(p[0], p[1], 1.45); });
      [[110.6, 88, 4.712, .8], [110.6, 86.6, 4.712, .8], [110.7, 82.4, 4.712, 1.7], [110.7, 79.8, 4.712, 1.7], [110.6, 75.6, 4.712, .8], [110.6, 74.2, 4.712, .8], [98.6, 92.6, 0, 1.7], [93.4, 92.4, 0, 1.7], [86.8, 87.8, 0, 1.7], [81.2, 88.4, 0, 1.7], [98.6, 66.6, 3.1416, 1.7], [93.4, 66.8, 3.1416, 1.7], [86.8, 71.2, 3.1416, 1.7], [81.2, 70.4, 3.1416, 1.7], [100, 96.4, 0, 1.7], [94, 96.4, 0, 1.7], [88, 95.4, 0, 1.7], [100, 62.4, 3.1416, 1.7], [94, 62.4, 3.1416, 1.7], [88, 63.4, 3.1416, 1.7]].forEach(function (b) { bed(b[0], b[1], b[2], b[3]); });
      [[112.8, 88.6], [112.8, 71.8], [91.4, 90.2], [91.4, 69]].forEach(function (p) { R.box(p[0], p[1], DZ, .16, .16, 6, 0, DK); [-1, 1].forEach(function (s) { R.box(p[0], p[1] + s * .35, 5.7, .22, .5, .22, 0, DK); }); });
      [[89.6, 85.4, 5.2], [89.6, 73.8, 5.4], [102.8, 91.2, 6], [103.4, 67.6, 6], [109.4, 95.4, 6.6], [109.6, 64.6, 6.6], [77.8, 92.8, 5.6], [77.8, 66.2, 5.6]].forEach(function (p, k) { if (k < 4) { R.lathe(p[0], p[1], [[1.75, DZ], [1.75, .52], [1.5, .52]], 10, TERRA); R.lathe(p[0], p[1], [[1.5, .5], [.3, .72]], 8, R.L.leaf('#4a4a2c', .3)); } R.palm(p[0], p[1], { h: p[2], y0: DZ }); }); })();

    /* ================= the tall freeway sign: its place from two pictures, good to about 10 m; the name on its south face is assumed (no picture shows that side) ================= */
    (function () { var x0 = 154, x1 = 169, y = 52, z0 = 16.8, z1 = 30.7, c = (x0 + x1) / 2, f = N(y + 1.2), b = S(y - 1.2), m = -c, sh = [[-7.5, z0], [7.5, z0], [7.5, z1], [4.4, z1 + 1.1]].concat(arc(0, 2.6, z1 + 1.7, 1.5, 6)).concat([[-4.4, z1 + 1.1], [-7.5, z1]]);
      poly(f, sh.map(function (p) { return [m + p[0], p[1]]; }), 0, STEEL); poly(b, sh.map(function (p) { return [c + p[0], p[1]]; }), 0, STEEL); for (i = 0; i < sh.length; i++) { var p = sh[i], q = sh[(i + 1) % sh.length]; quad([[f(m + p[0], 0), p[1]], [f(m + q[0], 0), q[1]], [f(m + q[0], -2.4), q[1]], [f(m + p[0], -2.4), p[1]]], STEELL, [-(q[1] - p[1]), 0, -(q[0] - p[0])]); }
      var k = 13.6 / 1140, mp = function (x, y) { var u = (x - 570) * k; return [m + u, z1 + .55 - (y - 5) * k * 1.05 - .028 * u * u]; }; silverton(f, mp, .14, P('#2a211c', 0), 8); silverton(f, mp, .24, P('#e4d0a4', .95, '#ffe2ae')); stroke(f, [[-10, 212, 14], [150, 190, 18], [360, 178, 20], [570, 175, 20], [780, 178, 20], [990, 190, 18], [1150, 212, 14]], mp, .12, P('#b9b4a8', .4));
      // the south face, for traffic from the south: the same name, the same size and height; assumed, the rest of that face stays plain
      var ms = function (x, y) { var q = mp(x, y); return [c + q[0] - m, q[1]]; }; silverton(b, ms, .14, P('#2a211c', 0), 8); silverton(b, ms, .24, P('#e4d0a4', .95, '#ffe2ae'));
      on(f, m - 6.9, m + 6.9, z0 + 1.6, z1 - 3.1, .1, SCR); poly(f, arc(m, 2.5, z0 + .1, 2.5, 10).concat(arc(m, -2.5, z0 + .1, -2.5, 10).slice(1, -1)), .3, DK2); poly(f, arc(m, 2.25, z0 + .1, 2.25, 10).concat(arc(m, -2.25, z0 + .1, -2.25, 10).slice(1, -1)), .36, P('#8f8a68', .25, '#fff0c8'));
      [-5.6, -1.9, 1.9, 5.6].forEach(function (u) { R.box(c + u, y, G, .95, 1.5, z0 - G + .1, 0, STEEL); }); [[-5.6, -1.9], [-1.9, 1.9], [1.9, 5.6]].forEach(function (s) { for (j = 0; j < 3; j++) { var a = .6 + j * 5.4; R.member([c + s[0], y, a], [c + s[1], y, a + 5.2], .2, .2, STEELL); R.member([c + s[1], y, a], [c + s[0], y, a + 5.2], .2, .2, STEELL); R.member([c + s[0], y, a + 5.3], [c + s[1], y, a + 5.3], .26, .26, STEELL); } }); })();

    /* ================= the car house: plain, that it is one is our inference ================= */
    (function () { var r = K.orient([[-272, 54], [-240.6, -14.8], [-131.6, 36.2], [-124.9, 41], [-124.4, 63.2], [-146.1, 114.7]], true), n = r.length, inn = K.offset(r, 1.2), k; R.walls(inn, G, 9.6, P('#2b2926', .03), 0);
      for (k = 0; k < 4; k++) { var z = k * 3.2, z0 = k ? z - .45 : G, zt = z + 1.05; R.walls(r, z0, zt, CR, 0); if (k) R.asRoof(function () { R.cap(K.orient(r.slice(), true), [], z0, DK2, true); }); R.asRoof(function () { R.band(r, K.offset(r, .3), zt, zt, CRL); }); R.walls(K.offset(r, .3).slice().reverse(), z, zt, CRD, 0); }
      cap(K.offset(r, .3), 9.62, RF3); for (i = 0; i < n; i++) { var a = r[i], b = r[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = front(a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l), m = Math.max(1, Math.round(l / 8.5)); for (j = 0; j <= m; j++) { var u = Math.min(l - .4, Math.max(.4, l * j / m)); on(f, u - .35, u + .35, 1, 9.4, -.12, CRD); } } })();

    var res = R.finish();
    // three small rings on the middles of the map's own blocks (the halls, the car house, the canopy): they go, and no sample point of the far ground lies in them
    res.masks = [[-8.6, 67.6, 4.4, 81.5], [-200.8, 43.1, -187.8, 51], [6.2, -9.5, 19.2, 3.5]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; });
    // none of the map's own trees on the buildings, the walk, under the canopy and in the pool court
    res.plants = [[[-124, 33.5], [-41, 33.5], [-34, 27], [-13, 10], [-16, -6], [9, -31], [35, .5], [40, -13], [45, -13], [67, 14], [67.5, 34], [125.5, 34], [125.5, 124], [43, 124], [43, 143], [6, 144], [2, 133], [-5, 133], [-5, 153], [-14, 153], [-33, 145], [-33, 126], [-63, 126], [-66, 110], [-111, 112], [-112, 64], [-124, 64]],
      [[-274.5, 54.5], [-241.5, -17.5], [-130.5, 34], [-122.8, 40], [-122.3, 64], [-145, 117.5]], [[152.5, 49], [170.5, 49], [170.5, 55], [152.5, 55]]];
    return res;
  }
});
})();
