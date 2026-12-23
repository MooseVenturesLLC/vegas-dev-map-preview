/* Landmark: Virgin River Hotel and Casino, Mesquite. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w13.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The south end of the casino, about 31 m,
     is NOT in the map data: it is drawn from the resort's own drone picture, uploaded September 2026.
   - Fronts, gables, roofs: read by us from that drone picture. Rooms buildings: from it and two pool pictures (2025). Colors as there.
   - The land falls 8 m across the site: every building stands on its own ground (heights read from our map on 2026-12-23).
   Metres east (x) and north (y) of the point -114.0662, 36.8151; heights over the ground at that point. */
(function () {
'use strict';
VDMModels.define('L-virgin-river', {
  name: 'Virgin River Hotel and Casino',
  category: 'Tourism',
  lng: -114.0662, lat: 36.8151,
  clear: 0, rot: 0, drape: false,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23; the south end of the casino is newer than the map data and is drawn from the resort\'s drone picture of 2026. Heights read by us from that picture, good to about 1 m. ' +
    'Assumed: the back walls of the casino, the height of the event tent, the number of floors of the rooms buildings where trees hide them.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b3a58e', glass: '#33343a', coat: .4, light: '#ffd9a0' } });
    var P = R.L.paint, i, k;
    var CREAM = P('#b1a48e', .02), CREAM2 = P('#9f937f', .02), WOOD = P('#46302a', .01), STONE = R.L.stoneBlock('#776a5c'), BROWN = R.L.tile('#5b4238', 1, .04), TILE = R.L.tile('#7d685c', 1, .04), ROOF = P('#a3a099', .01), UNIT = P('#8b8983', .01), DARK = P('#1f1d20', .01),
      BULB = P('#c99a4a', .5, '#ffd08a'), POST = P('#aea595', .02), WALL2 = P('#3a2925', .01), SLAB = P('#a49b8c', .02), RAIL = P('#365c56', .01), PANE = P('#5f6062', .02), LIT = P('#c79a5c', .35, '#ffd9a0'), TENT = P('#b7b5b0', .03), SOFF = P('#6d655b', .01);
    function ccw(r) { return K.orient(r, true); }
    function strip(pts, y0, y1, L) { R.walls(pts, y0, y1, L, y0, 0, true); }
    // the height of the land, from the corners read off our map (metres over the sea-level zero of the map, less that of our point)
    var GP = [[-29.5, 93.4, -11.9], [-55.1, 30.5, -13.5], [3.8, 6.7, -12.1], [-57.5, -45.8, -13.5], [-13.1, -63.4, -11.8], [19.2, -57.2, -10.9], [32.7, -24.3, -10.8], [47.2, 2.8, -10.7], [35.1, 34.3, -10.4], [21.6, 72.9, -9.9], [6, -86, -10.4], [-20, -73, -11.8], [-75.8, 164, -15.5], [-148.6, 195.4, -18.7], [-85, 143.5, -15.5], [4.7, -95.8, -10.2], [-44.9, -161.1, -12.4], [-25.2, -168.8, -11.7],
      [-105.7, -81.5, -14.6], [-126.9, -83.9, -15.4], [-98, -159.7, -13.6], [-99.4, 24.8, -15.4], [-120.2, 27.2, -16.5], [-109.1, -54.4, -15], [-142.3, 133.9, -17.6], [-163.1, 133, -18.3], [-137.5, 55.3, -17.8], [-63.7, -78.2, -13.3], [-55.5, -156.4, -12.7], [-69, 62.4, -13.6], [-39.6, 135.4, -13], [-58.9, 143, -14.3]];
    function gz(x, y) { var s = 0, w = 0; GP.forEach(function (p) { var q = 1 / (Math.pow(p[0] - x, 2) + Math.pow(p[1] - y, 2) + 4); q *= q; s += q * p[2]; w += q; }); return s / w + 12.2; }

    /* ================= the casino: one floor, at the level of its front walk ================= */
    var F0 = 1.5, C = [47.2, 2.8], D = [-.381, -.925], J = [32.7, -24.3], NV = [.925, -.381], CN2 = [35.1, 34.3], CN3 = [30.8, 50];
    function S(s, o) { var b = s < 30.4 ? C : [J[0] - D[0] * 30.4, J[1] - D[1] * 30.4]; return [b[0] + D[0] * s + NV[0] * (o || 0), b[1] + D[1] * s + NV[1] * (o || 0)]; }          // s along the south-east front from the corner
    var nl = Math.hypot(CN3[0] - C[0], CN3[1] - C[1]), ND = [(CN3[0] - C[0]) / nl, (CN3[1] - C[1]) / nl];
    function T(s, o) { return [C[0] + ND[0] * s + ND[1] * (o || 0), C[1] + ND[1] * s - ND[0] * (o || 0)]; }                                                                                // s along the north-east front
    function block(r, zr, zp, y0, L) { r = ccw(r); var inn = K.offset(r, .4); R.walls(r, y0, zp, L || CREAM, y0); R.asRoof(function () { R.band(r, inn, zp, zp, CREAM); R.walls(inn.slice().reverse(), zr, zp, CREAM2, zr); R.cap(inn, [], zr, ROOF); }); }
    var ZP = F0 + 7.6, E1 = S(97.6), EB = [-18.4, -76.3];
    block([[-10, 12.4], [3.8, 6.7], [-1.5, -5.7], [-8.8, -2.4], [-12.1, -11.5], [-4.9, -14.8], [-7.8, -21], [-15, -18.1], [-17.9, -24.3], [-22.3, -22.4], [-28.5, -37.7], [-11, -44.6], [-13.1, -63.4], EB, E1, J, S(30.39), C, CN3, [8, 47]], ZP - .8, ZP, -4);
    block([[-29.5, 93.4], [-55.1, 30.5], [-10, 12.4], [8, 47], CN3, [25.5, 51.9], [27.4, 57.2], [21.6, 72.9]], ZP, ZP + .7, -5);
    block([[-28.5, -37.7], [-50.7, -29.1], [-57.5, -45.8], [-13.1, -63.4], [-6.6, -47.3]], ZP + .4, ZP + 1.2, -5);
    block([[-7.5, -8.5], [10, -15.7], [16.2, -.6], [-1.3, 6.6]], ZP + .7, ZP + 1.4, ZP - .9);
    // timber trusses over river-stone piers: along both fronts
    function poly(p, far) { R.facePoly(p.map(function (v) { return [[v[0], v[1]], v[2]]; }), WOOD, { toward: far }); }
    function trim(f, s0, s1, nb, y) { var st = (s1 - s0) / nb, a, b, m, o = .16, far = f((s0 + s1) / 2, 60).concat(y + 5), q;
      strip(order(f, s0, s1, o), y + 2.42, y + 2.64, WOOD); strip(order(f, s0, s1, o), y + 3.72, y + 3.94, WOOD); strip(order(f, s0, s1, o + .05), y + 2.33, y + 2.41, BULB);
      for (q = 0; q < nb; q++) { a = s0 + q * st; b = a + st; m = (a + b) / 2; strip(order(f, a - .45, a + .45, .12), y - 2, y + 3.72, STONE); strip(order(f, m - .08, m + .08, o), y + 2.64, y + 3.72, WOOD);
        [[a + .5, m - .1], [b - .5, m + .1]].forEach(function (g) { poly([f(g[0], o).concat(y + 3.66), f(g[0], o).concat(y + 3.46), f(g[1], o).concat(y + 2.64), f(g[1], o).concat(y + 2.84)], far); }); } }
    function order(f, a, b, o) { var p = f(a, o), q = f(b, o), n = f((a + b) / 2, o + 5), m = f((a + b) / 2, o); return (q[0] - p[0]) * (n[1] - m[1]) - (q[1] - p[1]) * (n[0] - m[0]) < 0 ? [p, q] : [q, p]; }
    trim(S, .4, 30.2, 8, F0); trim(S, 30.9, 46.2, 4, F0); trim(S, 61.2, 97.4, 9, F0); trim(T, .4, 21.4, 6, F0); trim(T, 34, 49, 4, F0);
    // small gables standing on the walls: s from, to; the point; how far the little roof runs back
    function gable(f, a, b, zb, za, back, o) { o = o == null ? .3 : o; var m = (a + b) / 2, far = f(m, 60).concat(zb), up = [f(m, 0)[0], f(m, 0)[1], 200]; function v(s, d, z) { return [f(s, d), z]; }
      R.walls(ccw([f(a, o), f(b, o), f(b, -.6), f(a, -.6)]), zb - .9, zb, CREAM, zb - .9); R.facePoly([v(a, o, zb), v(b, o, zb), v(m, o, za)], CREAM2, { toward: far });
      [[a, a - .5], [b, b + .5]].forEach(function (g) { var zz = zb - .25; R.facePoly([v(g[1], o + .3, zz), v(m, o + .3, za + .15), v(m, o + .3, za - .3), v(g[0] + (m - g[0]) * .12, o + .3, zz)], CREAM, { toward: far }); R.asRoof(function () { R.facePoly([v(g[1], o + .35, zz + .06), v(m, o + .35, za + .22), v(m, -back, za + .22), v(g[1], -back, zz + .06)], BROWN, { toward: up }); }); });
      strip(order(f, a, b, o + .1), zb - .05, zb + .2, WOOD); strip(order(f, m - .1, m + .1, o + .1), zb, za - .5, WOOD); }
    gable(S, .2, 4.4, ZP - .2, ZP + 1.4, 1.6); gable(S, 30.9, 34.7, ZP - .5, ZP + 1.1, 3); gable(S, 36.6, 44.2, ZP - .8, ZP + 1.7, 7); gable(S, 73.6, 78.2, ZP - .5, ZP + 1.1, 3); gable(S, 90.6, 97.4, ZP + .1, ZP + 1.9, 9);
    gable(T, .2, 3.6, ZP - .2, ZP + 1.4, 1.6); gable(T, 23.8, 30, ZP - .1, ZP + 2, 3); gable(T, 44, 48, ZP - .1, ZP + 1.6, 1.6);
    [[34.9, 36.4], [61.4, 73.2]].forEach(function (q) { R.asRoof(function () { R.facePoly([[S(q[0], .35), ZP - 2.4], [S(q[1], .35), ZP - 2.4], [S(q[1], .05), ZP + .05], [S(q[0], .05), ZP + .05]], BROWN, { toward: S(50, 60).concat(30) }); }); });
    // the main entrance: a gabled porch standing out from the wall, on stone piers
    var pa = 46.6, pb = 61, po = 5.5, pr = ccw([S(pa, po), S(pb, po), S(pb, -1), S(pa, -1)]), ZE = F0 + 7.6; R.walls(pr, F0 + 4.1, ZE, CREAM, F0 + 4.1); R.cap(pr, [], F0 + 4.1, SOFF, true); gable(S, pa, pb, ZE, F0 + 11, 9, po);
    strip(order(S, pa + 2.6, pb - 2.6, .3), F0 - 1, F0 + 4.1, DARK); [[pa + .9, po - .9], [pa + 3.6, po - .9], [pb - 3.6, po - .9], [pb - .9, po - .9], [pa + .9, 1], [pb - .9, 1]].forEach(function (q) { var c = S(q[0], q[1]); R.box(c[0], c[1], F0 - 2, 1.5, 1.5, 6.1, Math.atan2(D[1], D[0]), STONE, STONE, true); });
    var sg = S((pa + pb) / 2, po + .2), rt = Math.atan2(-D[1], -D[0]); R.sign(sg[0], sg[1], F0 + 5, 11, 2.2, rt, { name: 'CASINO', color: '#ffb24a', k: 1.3, out: .12 });
    // the second entrance, on the north-east front
    strip(order(T, 21.8, 33.4, .1), F0 - 1.5, F0 + 4.1, DARK); [22.2, 27.4, 33].forEach(function (s) { var c = T(s, .3); R.box(c[0], c[1], F0 - 2, 1.2, 1.2, 6.1, Math.atan2(ND[1], ND[0]), STONE, STONE, true); }); strip(order(T, 21.6, 33.6, .3), F0 + 4.1, F0 + 4.5, WOOD);
    // machines on the roofs
    [[26, -14, 7, 3, 0], [30, 4, 7, 3, 0], [23, 10, 4, 3, 0], [14, 18, 4, 3, 0], [26, 24, 4, 2.4, 0], [16, 30, 4, 3, 0], [20, -34, 7, 3.2, 0], [12, -30, 5, 3, 0], [4, -26, 5, 3, 0], [8, -60, 6, 5, 0], [0, -66, 4, 3, 0], [2, -46, 5, 3, 0], [18, 60, 5, 3, 1], [10, 66, 4, 3, 1], [-6, 74, 3, 2, 1], [-20, 70, 3, 2, 1], [-30, 48, 3, 2, 1], [-12, 40, 4, 3, 1], [2, 52, 4, 3, 1], [-30, -46, 4, 3, 1], [-40, -42, 4, 3, 1], [5, -6, 3.5, 2.6, 2], [2, 1, 3.5, 2.6, 2]].forEach(function (q) { R.box(q[0], q[1], ZP + [-.8, 0, .7][q[4]], q[2], q[3], 2.1, 1.18, UNIT); });

    /* ================= the white event tent behind ================= */
    var tc = [-41, -3.7], ta = [-.919, .394], tb = [-.394, -.919], t0 = gz(tc[0], tc[1]), TR = [[-15.2, -1.5], [-15.2, 2.8], [-13.4, 6], [-9.6, 9.8], [-5, 12.4], [0, 13.4], [5, 12.4], [9.6, 9.8], [13.4, 6], [15.2, 2.8], [15.2, -1.5]];
    function tp(m, u) { return [tc[0] + ta[0] * u + tb[0] * TR[m][0], tc[1] + ta[1] * u + tb[1] * TR[m][0], t0 + TR[m][1]]; }
    R.asRoof(function () { for (var m = 0; m < 10; m++) { var a = tp(m, -15.6), b = tp(m + 1, -15.6), c = tp(m + 1, 15.6), d = tp(m, 15.6); R.facePoly([a, b, c, d].map(function (v) { return [[v[0], v[1]], v[2]]; }), TENT, { from: [tc[0], tc[1], t0 + 2] }); } });
    [-15.6, 15.6].forEach(function (u) { var c = tp(5, u); R.facePoly(TR.map(function (_, m) { var v = tp(m, u); return [[v[0], v[1]], v[2]]; }), P('#aaa8a4', .03), { from: [tc[0], tc[1], t0 + 4] }); });
    for (k = 1; k < 7; k++) for (i = 1; i < 9; i++) { var u0 = -15.6 + k * 4.46, r0 = tp(i, u0 - .12), r1 = tp(i + 1, u0 - .12), r2 = tp(i + 1, u0 + .12), r3 = tp(i, u0 + .12); R.facePoly([r0, r1, r2, r3].map(function (v) { return [[v[0], v[1]], v[2] + .07]; }), SOFF, { from: [tc[0], tc[1], t0 + 2] }); }

    /* ================= seven rooms buildings: balconies on both long sides, gabled tile roofs ================= */
    function rooms(r, nf, seed) { r = ccw(r); var a = r[0], b = r[1], c = r[2]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < Math.hypot(c[0] - b[0], c[1] - b[1])) r = [r[1], r[2], r[3], r[0]]; a = r[0]; b = r[1]; c = r[3];
      var L = Math.hypot(b[0] - a[0], b[1] - a[1]), W = Math.hypot(c[0] - a[0], c[1] - a[1]), X = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], Y = [(c[0] - a[0]) / W, (c[1] - a[1]) / W], cx = (r[0][0] + r[2][0]) / 2, cy = (r[0][1] + r[2][1]) / 2;
      var g = [0, 1, 2, 3].map(function (m) { return gz(r[m][0], r[m][1]); }), z0 = (g[0] + g[1] + g[2] + g[3]) / 4 + .3, low = Math.min.apply(null, g) - 1.2, H = 2.72, ze = z0 + nf * H + .1, zr = ze + 3.5;
      function q(u, v) { return [cx + X[0] * u + Y[0] * v, cy + X[1] * u + Y[1] * v]; } function V(u, v, z) { return [q(u, v), z]; }
      var hl = L / 2, hw = W / 2, inn = ccw([q(-hl + .3, -hw + 1.9), q(hl - .3, -hw + 1.9), q(hl - .3, hw - 1.9), q(-hl + .3, hw - 1.9)]); R.walls(inn, low, ze + .1, WALL2, low); var up = [cx, cy, 300];
      [-1, 1].forEach(function (e) { R.facePoly([V(e * hl, -hw, ze), V(e * hl, hw, ze), V(e * hl, 0, zr)], POST, { toward: q(e * 200, 0).concat(ze) }); strip(e < 0 ? [q(-hl, hw - 1.9), q(-hl, -hw + 1.9)] : [q(hl, -hw + 1.9), q(hl, hw - 1.9)], low, ze + .05, POST);
        R.asRoof(function () { R.facePoly([V(-hl - .7, e * (hw + .8), ze - .27), V(hl + .7, e * (hw + .8), ze - .27), V(hl + .7, 0, zr + .06), V(-hl - .7, 0, zr + .06)], TILE, { toward: up }); });
        function run(u0, u1, v, y0, y1, M) { strip(e < 0 ? [q(u0, v), q(u1, v)] : [q(u1, v), q(u0, v)], y0, y1, M); }
        for (var f = 0; f < nf; f++) { var zf = z0 + f * H; if (f) { run(-hl, hl, e * hw, zf - .3, zf, SLAB); R.cap(ccw([q(-hl, e * hw), q(hl, e * hw), q(hl, e * (hw - 1.9)), q(-hl, e * (hw - 1.9))]), [], zf - .3, SOFF, true); run(-hl, hl, e * (hw - .04), zf + .15, zf + 1.05, RAIL); }
          for (var w = 0; w < 10; w++) { var um = -hl + L * (w + .5) / 10; run(um - 2.6, um - .6, e * (hw - 1.82), zf + .9, zf + 2.2, (w * 7 + f * 5 + seed) % 13 === 0 ? LIT : PANE); run(um + .9, um + 1.8, e * (hw - 1.82), zf + .1, zf + 2.15, POST); } }
        run(-hl, hl, e * hw, ze - .45, ze, SLAB);
        for (w = 0; w <= 10; w++) { var up1 = -hl + .3 + (L - .6) * w / 10; run(up1 - .3, up1 + .3, e * (hw + .06), low, ze - .3, POST); }
        [[.17, 3.7, 1.7], [.27, 3.7, 1.7], [.5, 8, 2.6], [.73, 3.7, 1.7], [.83, 3.7, 1.7]].forEach(function (d) { var u = -hl + L * d[0], b0 = ze - .1, back = hw * (1 - d[2] / 3.5) - .3; R.facePoly([V(u - d[1], e * (hw + .5), b0), V(u + d[1], e * (hw + .5), b0), V(u, e * (hw + .5), b0 + d[2])], POST, { toward: q(0, e * 200).concat(ze) });
          R.asRoof(function () { [-1, 1].forEach(function (h) { R.facePoly([V(u + h * (d[1] + .4), e * (hw + .75), b0 - .1), V(u, e * (hw + .75), b0 + d[2] + .1), V(u, e * back, b0 + d[2] + .1), V(u + h * (d[1] + .4), e * (hw - .2), b0 + .12)], TILE, { toward: up }); }); }); });
      }); }
    var RB = [[[-75.8, 164], [-148.6, 195.4], [-157.3, 174.9], [-85, 143.5]], [[4.7, -95.8], [-15, -87.7], [-44.9, -161.1], [-25.2, -168.8]], [[-105.7, -81.5], [-126.9, -83.9], [-118.7, -161.6], [-98, -159.7]], [[-99.4, 24.8], [-120.2, 27.2], [-129.3, -52], [-109.1, -54.4]], [[-142.3, 133.9], [-163.1, 133], [-158.3, 54.3], [-137.5, 55.3]], [[-63.7, -78.2], [-84.5, -80.6], [-76.3, -158.3], [-55.5, -156.4]], [[-69, 62.4], [-39.6, 135.4], [-58.9, 143], [-88.3, 70.1]]];
    RB.forEach(function (r, m) { rooms(r, [3, 2, 3, 3, 3, 2, 3][m], m * 4); });

    /* ================= flagpole and palms ================= */
    var fp = S(99.5, 2.5); R.cyl(fp[0], fp[1], .2, gz(fp[0], fp[1]) - .5, gz(fp[0], fp[1]) + 38, 6, POST);
    function palm(x, y, h) { var g = gz(x, y), a = 6.28 * R.rand(), LF = R.L.leaf('#46562f', .3); R.lathe(x, y, [[.32, g - .6], [.22, g + h]], 4, P('#6a5a48', .02));
      for (var q = 0; q < 7; q++) { var b = a + q * .8976, c = Math.cos(b), s = Math.sin(b), l = 2.3 + .7 * R.rand(), d = 1 + R.rand(); R.surface(function (u, v) { var w = .55 * (1 - .8 * u) * (v - .5) * 2; return [x + c * l * u - s * w, y + s * l * u + c * w, g + h + .9 * u - d * u * u * 1.6]; }, 2, 1, LF, { both: true }); } }
    [[31.5, -55.8], [35, -42], [75.5, -20.5], [85.9, -53], [81.8, -36.8], [77.9, -25.3], [74.5, -16.1], [83.9, -58], [58.3, 26.6], [66.3, 6.3], [64.5, 9.4], [53.4, 42.6], [45.4, 57.4], [-30, -84], [-38, -100], [-44, -120], [-46, -138], [-92, -96], [-90, -118], [-94, -140], [-92, -40], [-90, -8], [-82, 40], [-112, 70], [-118, 96], [-112, 120], [-96, 104]].forEach(function (p) { palm(p[0], p[1], 9 + 4 * R.rand()); });

    var r = R.finish();
    // the map's own shapes give way inside these outlines only
    r.masks = [[[-29.5, 93.4], [-55.1, 30.5], [3.8, 6.7], [-1.5, -5.7], [-12.1, -11.5], [-28.5, -37.7], [-50.7, -29.1], [-57.5, -45.8], [-13.1, -63.4], EB, E1, J, C, CN2, CN3, [27.4, 57.2], [21.6, 72.9]], [[-20.8, 4.3], [-49.7, 16.7], [-61.3, -11.9], [-32.4, -23.9]]].concat(RB);
    return r;
  }
});
})();
