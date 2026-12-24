/* Landmark: Bass Pro Shops Outdoor World at the Silverton, 89139 (opened 2004): the south front with its green roofs, log gables and signs, the porch with the log gable over the door, the two window wings, the big plain hall behind.
   Sources, cameras, every figure and its error: models/notes-zip-w33-b.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24.
   - After published pictures (for measuring only, not kept in the project), two cameras fitted by us to the south front; the west side from one picture taken far off.
   - Shown by no picture and drawn plain: the east side beyond its first corner, the north side, the flat roof and what stands on it.
   Metres east (x) and north (y) of the point -115.182356, 36.040640; heights from the ground at the front door. */
(function () {
'use strict';
VDMModels.define('L-bass-pro-89139', {
  name: 'Bass Pro Shops Outdoor World',
  category: 'Non-Tourism',
  lng: -115.182356, lat: 36.040640,
  clear: 0, rot: 0,
  note: 'The south front with its log gables, chimneys, porch and three signs after published pictures, measured by us, good to about 1 m; the west side after one far picture. ' +
    'Assumed: the east side, the back, the flat roof, the lengths of the window bays. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#4e3224', glass: '#232a30', coat: .3, light: '#ffd9a0' } });
    var G = -1.2, i, j, P = R.L.paint,
      /* all paint is darker and duller than in the pictures: the low sun of the map lifts and reddens it */
      TIM = P('#50301f', .01), TIML = P('#643e28', .01), TIMD = P('#3a2418', .01), LOG = P('#35291f', .01), CHINK = P('#7a7060', .01), RED = P('#662117', .01), SIDE = R.L.timber('#57341f', true), PLAIN = P('#6a5a48', .01), PLAIND = P('#54473a', .01), TAN = P('#7d6d57', .01),
      GRN = R.L.tile('#4d5744', 0, 0), GRND = P('#3c4536', .01), STO = R.L.stoneBlock('#6a4b3c'), STOC = P('#775a49', .01), MET = P('#3b3f3a', .01), SOF = P('#2c1f17', .01),
      PANE = P('#222a33', .03), PANE2 = P('#2d3844', .03), LIT = P('#8a6636', .34, '#ffd09a'), LITD = P('#5c4328', .2, '#ffc98c'), DOOR = P('#1f3a2c', .01), POLE = P('#4a4642', .01),
      WHITE = P('#ded8cc', .5, '#fff3e4'), SRED = P('#a31a1c', .12, '#ff8070'), SREDD = P('#5c1212', .01), YEL = P('#d1a911', .3, '#ffe27a'), BLK = P('#1b1a17', .01), FG = P('#33502c', .03), FGD = P('#22331f', .02), FGL = P('#5d7a3c', .05), SIL = P('#b5b6aa', .08), BGRN = P('#14452f', .03), BONE = P('#a89f8b', .02), BRONZ = P('#33281f', .01),
      ROCK = [P('#5b4a3e', .01), P('#6a5648', .01), P('#4e4037', .01)], WALK = P('#4b4440', .01), LAMP = P('#f4e6c8', .8, '#ffe2b0'), DGRN = P('#1d3529', .01), WATER = P('#26333a', .03), BUSH = [R.L.leaf('#33402a', .12), R.L.leaf('#454a2e', .12)],
      RF = R.L.roof(.325, 0, 0, 0), UNIT = P('#6e6f6a', .01), UNITT = P('#84837c', .01);

    /* fronts: u runs to the viewer's right, n outward */
    function S(y) { var f = function (u, n) { return [u, y - n]; }; f.o = [0, -1, 0]; return f; }
    function along(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, f = function (u, n) { return [a[0] + dx * u + dy * n, a[1] + dy * u - dx * n]; }; f.o = [dy, -dx, 0]; f.l = l; return f; }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function roof(p, L) { R.asRoof(function () { R.facePoly(p, L || GRN, { toward: [0, 0, 1] }); }); }
    function log(a, b, r, L, c) { R.pipe(a, b, r, L || TIML, { seg: 6, caps: c !== false }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    function lerp(a, b, t) { return a + (b - a) * t; }

    /* ================= lettering: our own outlines after the signs in the pictures ================= */
    function el(x, y, a, b, t0, t1, n) { var o = [], q, w; for (q = 0; q <= n; q++) { w = (t0 + (t1 - t0) * q / n) * Math.PI / 180; o.push([x + a * Math.cos(w), y + b * Math.sin(w)]); } return o; }
    function rg(x, y, a, b, n) { return el(x, y, a, b, 0, 360 - 360 / n, n - 1); }
    var STEM = [[0, 0], [.36, 0], [.36, .07], [.31, .1], [.31, 1], [0, 1], [0, .93], [.05, .9], [.05, .1], [0, .07]], BOWL = { o: [[.2, .42], [.36, .42]].concat(el(.36, .71, .28, .29, -90, 90, 8), [[.2, 1]]), h: [[.31, .52], [.35, .52]].concat(el(.35, .71, .08, .19, -90, 90, 5), [[.31, .9]]) };
    function bandS(cx, w, h, t) { var c = el(cx, h * .74, w, h * .235, 25, 262, 9).concat(el(cx, h * .265, w, h * .24, 82, -155, 9)), L = [], Q = [], q; c.forEach(function (p, k) { var a = c[Math.max(0, k - 1)], b = c[Math.min(c.length - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), e = Math.min(k, c.length - 1 - k), s = t * (e === 0 ? .55 : .62 + .5 * Math.abs(dy / l) * 0 + .5 * Math.pow(Math.min(1, e / 9), 2)); L.push([p[0] - dy / l * s, p[1] + dx / l * s]); Q.push([p[0] + dy / l * s, p[1] - dx / l * s]); }); return { o: L.concat(Q.reverse()) }; }
    var GL = {
      O: [.9, { o: rg(.45, .5, .45, .52, 20), h: rg(.45, .5, .2, .41, 14) }],
      u: [.68, { o: [[0, .64], [0, .57], [.05, .55], [.05, .17], [.09, .05], [.2, -.01], [.33, .02], [.42, .09], [.42, .01], [.68, .01], [.68, .08], [.63, .1], [.63, .64], [.37, .64], [.37, .57], [.42, .55], [.42, .2], [.36, .13], [.3, .14], [.29, .2], [.29, .64]] }],
      t: [.46, { o: [[.1, .54], [0, .54], [0, .6], [.1, .65], [.2, .83], [.31, .83], [.31, .64], [.45, .64], [.45, .55], [.31, .55], [.31, .18], [.35, .12], [.46, .15], [.46, .07], [.32, -.01], [.18, 0], [.1, .1]] }],
      d: [.7, { o: rg(.3, .32, .3, .34, 16), h: rg(.33, .32, .1, .25, 10) }, { o: [[.42, 0], [.7, 0], [.7, .07], [.65, .1], [.65, 1], [.35, 1], [.35, .93], [.42, .9]] }],
      o: [.6, { o: rg(.3, .32, .3, .34, 16), h: rg(.3, .32, .1, .25, 10) }],
      r: [.56, { o: [[0, 0], [.37, 0], [.37, .07], [.31, .1], [.31, .64], [0, .64], [0, .57], [.05, .55], [.05, .1], [0, .07]] }, { o: [[.29, .36], [.38, .46], [.46, .41], [.55, .44], [.57, .58], [.51, .66], [.4, .63], [.29, .52]] }],
      W: [1.2, { o: [[0, 1], [0, .93], [.07, .9], [.29, 0], [.45, 0], [.6, .56], [.75, 0], [.91, 0], [1.13, .9], [1.2, .93], [1.2, 1], [.9, 1], [.9, .93], [.97, .9], [.87, .38], [.7, 1], [.54, 1], [.4, .38], [.3, .9], [.38, .93], [.38, 1]] }],
      l: [.36, { o: STEM }],
      B: [.68, { o: [[0, 0], [.38, 0]].concat(el(.38, .27, .28, .27, -90, 70, 7), el(.35, .76, .25, .24, -55, 90, 6), [[0, 1], [0, .93], [.05, .9], [.05, .1], [0, .07]]) }, { x: [[.29, .1], [.37, .1]].concat(el(.37, .28, .09, .18, -90, 90, 5), [[.29, .46]]) }, { x: [[.29, .57], [.35, .57]].concat(el(.35, .74, .08, .17, -90, 90, 5), [[.29, .91]]) }],
      a: [.58, { o: rg(.21, .19, .21, .2, 12), h: rg(.24, .19, .07, .11, 8) }, { o: [[.32, 0], [.58, 0], [.58, .07], [.54, .1], [.54, .46], [.45, .62], [.3, .66], [.1, .61], [.05, .46], [.19, .46], [.25, .56], [.32, .5]] }],
      s: [.44, bandS(.22, .15, .65, .085)], S: [.62, bandS(.31, .21, 1, .12)],
      P: [.64, { o: STEM }, BOWL],
      h: [.74, { o: STEM }, { o: [[.28, .52], [.38, .63], [.5, .66], [.63, .6], [.68, .46], [.68, .1], [.74, .07], [.74, 0], [.4, 0], [.4, .07], [.43, .1], [.43, .44], [.37, .5], [.28, .4]] }],
      p: [.68, { o: [[0, -.3], [.36, -.3], [.36, -.23], [.31, -.2], [.31, .64], [0, .64], [0, .57], [.05, .55], [.05, -.2], [0, -.23]] }, { o: rg(.38, .32, .29, .34, 14), h: rg(.36, .32, .1, .25, 8) }],
      R: [.72, { o: STEM }, BOWL, { o: [[.26, .46], [.44, .46], [.72, .06], [.72, 0], [.5, 0]] }],
      E: [.6, { o: [[0, 0], [.58, 0], [.6, .27], [.52, .27], [.47, .1], [.31, .1], [.31, .46], [.44, .46], [.44, .56], [.31, .56], [.31, .9], [.45, .9], [.5, .75], [.58, .75], [.56, 1], [0, 1], [0, .93], [.05, .9], [.05, .1], [0, .07]] }],
      D: [.76, { o: [[0, 0], [.34, 0]].concat(el(.34, .5, .42, .5, -90, 90, 10), [[0, 1], [0, .93], [.05, .9], [.05, .1], [0, .07]]), h: [[.31, .1], [.34, .1]].concat(el(.34, .5, .16, .4, -90, 90, 8), [[.31, .9]]) }],
      H: [.82, { o: STEM }, { o: STEM.map(function (p) { return [p[0] + .46, p[1]]; }) }, { o: [[.28, .45], [.54, .45], [.54, .56], [.28, .56]] }],
      A: [.82, { o: [[0, 0], [.27, 0], [.27, .07], [.2, .09], [.24, .24], [.5, .24], [.54, .09], [.47, .07], [.47, 0], [.82, 0], [.82, .07], [.77, .09], [.5, 1], [.32, 1], [.05, .09], [0, .07]], h: [[.27, .34], [.47, .34], [.37, .68]] }]
    };
    /* a word: spacing sp; back(ground) look for the open eyes of the B; e = how far the shape is grown (the coloured edge) */
    function wordW(t, sp) { var w = 0; t.split('').forEach(function (c) { w += c === ' ' ? .45 : GL[c][0] + sp; }); return w - sp; }
    function word(f, t, u0, z0, h, n, L, o) {
      o = o || {}; var sp = o.sp == null ? .05 : o.sp, k = o.kx || 1, sh = o.shear || 0, e = o.e || 0, x = u0; function map(p) { return [x + (p[0] + sh * p[1]) * h * k, z0 + p[1] * h]; }
      t.split('').forEach(function (c) { if (c === ' ') { x += .45 * h * k; return; } var g = GL[c], q;
        for (q = 1; q < g.length; q++) { var s = g[q], a = K.orient((s.o || s.x).map(map), true), b = s.h ? K.orient(s.h.map(map), false) : null; if (s.x && (e || !o.eye)) continue; if (e) { a = K.offset(a, -e); if (b) b = K.offset(b, -e); }
          K.triangulate(a, b ? [b] : []).forEach(function (T) { poly(f, T, s.x ? n + .02 : n, s.x ? o.eye : L); });
          if (o.side && s.o) for (var m = 0; m < a.length; m++) { var A = a[m], B = a[(m + 1) % a.length]; quad([[f(A[0], n), A[1]], [f(B[0], n), B[1]], [f(B[0], n - o.side), B[1]], [f(A[0], n - o.side), A[1]]], o.sideL, [B[1] - A[1], 0, A[0] - B[0]]); } }
        x += (g[0] + sp) * h * k; });
      return x; }

    /* ================= a gable that looks out of a front: roof, soffit, rakes ================= */
    function gable(f, c, hw, z0, z1, n0, n1, wd) { // n0 the front edge of the roof, n1 how far it runs back (negative)
      [-1, 1].forEach(function (s) { roof([[f(c + s * hw, n0), z0], [f(c, n0), z1], [f(c, n1), z1], [f(c + s * hw, n1), z0]]); var t = .16;
        R.facePoly([[f(c + s * hw, n0), z0 - t], [f(c, n0), z1 - t], [f(c, n0 - 1.6), z1 - t], [f(c + s * hw, n0 - 1.6), z0 - t]], SOF, { down: true });
        poly(f, [[c + s * hw, z0 + .02], [c, z1 + .02], [c, z1 - .2], [c + s * hw, z0 - .2]], n0 + .06, GRND);
        poly(f, [[c + s * hw, z0 - .16], [c, z1 - .16], [c, z1 - .16 - wd], [c + s * (hw - wd * .15), z0 - .16 - wd * .85]], n0 + .02, TIM);
        // inner, set back rake: gives the edge its depth
        poly(f, [[c + s * (hw - .35), z0 - .1], [c, z1 - .5], [c, z1 - .5 - wd * 1.1], [c + s * (hw - .55), z0 - .1 - wd * .9]], n0 - .3, TIMD); }); }

    /* ================= wings: low green roof on stone feet, window band, hipped green roof ================= */
    var ZL = 3.6, ZLT = 4.65, ZE = 6.6, ZR = 9.2, DW = 2.6, DE = 1.7, DR = 7, FLAT = 8.5;
    function off(path, d, A, B) { // open path, outside on the right; d inward; A, B: directions of the end cuts
      return path.map(function (p, k) { var a = path[k - 1], b = path[k + 1], n1, n2, l; function nn(q, r) { l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; }
        if (a) n1 = nn(a, p); if (b) n2 = nn(p, b); if (!a && A) { l = d / (n2[0] * A[0] + n2[1] * A[1]); return [p[0] + A[0] * l, p[1] + A[1] * l]; } if (!b && B) { l = d / (n1[0] * B[0] + n1[1] * B[1]); return [p[0] + B[0] * l, p[1] + B[1] * l]; }
        n1 = n1 || n2; n2 = n2 || n1; var mx = n1[0] + n2[0], my = n1[1] + n2[1], q = d * 2 / (mx * mx + my * my); return [p[0] + mx * q, p[1] + my * q]; }); }
    function wing(path, A, B, bays) {
      var o0 = off(path, 0, A, B), oT = off(path, DW - .05, A, B), w = off(path, DW, A, B), e = off(path, DE, A, B), r = off(path, DR, A, B), k, g;
      strip(w, G, ZE, SIDE); strip(o0, ZL - .38, ZL + .01, TIM); strip(e, ZE - .4, ZE + .01, TIM);
      for (k = 0; k + 1 < path.length; k++) {
        roof([[o0[k], ZL], [o0[k + 1], ZL], [oT[k + 1], ZLT], [oT[k], ZLT]]); R.facePoly([[o0[k], ZL - .3], [o0[k + 1], ZL - .3], [w[k + 1], ZL - .3], [w[k], ZL - .3]], SOF, { down: true });
        roof([[e[k], ZE], [e[k + 1], ZE], [r[k + 1], ZR], [r[k], ZR]]); R.facePoly([[e[k], ZE - .3], [e[k + 1], ZE - .3], [w[k + 1], ZE - .3], [w[k], ZE - .3]], SOF, { down: true });
        var F = along(w[k], w[k + 1]), l = F.l, m = Math.max(1, Math.round(l / 3.5)), b = bays[k], O = along(o0[k], o0[k + 1]), mm = Math.max(1, Math.round(O.l / 7));
        on(F, 0, l, ZLT, ZLT + .18, .05, TIMD);
        for (g = 0; g < m; g++) { var u0 = l * g / m, u1 = l * (g + 1) / m, mid = (u0 + u1) / 2, t = mid / l; if (t < b[0] || t > b[1]) continue;
          on(F, u0 + .3, u1 - .3, 5.0, 6.15, .06, (g * 5 + k * 3) % 7 === 1 ? LITD : g & 1 ? PANE : PANE2); on(F, u0 - .2, u0 + .2, ZLT, 6.3, .14, TIML); on(F, u1 - .2, u1 + .2, ZLT, 6.3, .14, TIML);
          // ground floor under the low roof
          if (b[2] === 'glass') { on(F, u0 + .35, u1 - .35, .25, 3.05, .06, g % 3 === 1 ? LIT : LITD); on(F, mid - .06, mid + .06, .25, 3.05, .1, DOOR); on(F, u0 + .3, u1 - .3, 2.3, 2.42, .1, DOOR); } else on(F, u0 + .3, u1 - .3, .5, 3.05, .06, TAN); }
        for (g = 0; g <= mm; g++) { var u = Math.min(O.l - .9, Math.max(.9, O.l * g / mm)), c = O(u, -.75), ro = Math.atan2(O.o[0], -O.o[1]); if (c[0] > -21 && c[0] < 21 && c[1] < -30 || c[1] < -39) continue; R.box(c[0], c[1], G, .95, .95, 2.1 - G, ro, STO, STOC); R.box(c[0], c[1], 2.1, .4, .4, ZL - .3 - 2.1, ro, TIML, null, true); }
      } return r; }
    // a small roof gable with a three-cornered window
    function dormer(f, c, hw, z0, z1, n0, n1) { gable(f, c, hw, z0, z1, n0, n1, .22); poly(f, [[c - hw + .45, z0 + .02], [c + hw - .45, z0 + .02], [c, z1 - .5]], n0 - .32, PANE); on(f, c - .08, c + .08, z0, z1 - .4, n0 - .28, TIML); on(f, c - hw + .3, c + hw - .3, z0 - .12, z0 + .06, n0 - .2, TIML); }

    var s0 = [-90.5, 25.7], s1 = [-67.3, 54.1], sl = Math.hypot(s1[0] - s0[0], s1[1] - s0[1]), SD = [(s1[0] - s0[0]) / sl, (s1[1] - s0[1]) / sl];
    var PA = [s0, [-61, -7.6], [-61.5, -38], [-27.3, -38], [-27.3, -45.4], [-20.4, -45.4]], PB = [[15, -38], [69.8, -38], [70, -24]];
    var rA = wing(PA, SD, [.6, 1], [[.04, .97, 'tan'], [.38, 1, 'tan'], [0, .9, 'glass'], [2, 2, 'tan'], [0, 1, 'glass']]), rB = wing(PB, null, null, [[0, 1, 'glass'], [2, 2, 'tan']]);
    dormer(S(-45.4 + DE + 1), -22.4, 1.8, 7.05, 8.6, .1, -3.3); dormer(S(-38 + DE + 1), 36.6, 2.05, 7.05, 8.85, .1, -3.9); dormer(along([-61.2 + DE + 1, -8], [-61.5 + DE + 1, -38]), 8, 2, 7.05, 8.8, .1, -3.8);

    /* ================= the big hall behind: plain walls, calm gray roof ================= */
    var OUT = [[70, -24], [70.1, 19.4], [34.4, 20.9], [34.9, 69], [16.1, 69.5], [15.6, 53.6], s1, rA[0]];
    strip(OUT, G, ZR, PLAIN); strip([[63, -24], [70, -24]], ZL, ZR, PLAIN); strip(off(OUT, -.02), ZR - .45, ZR, PLAIND);
    // the cut end of the west wing at the seam with the casino, along the outline's own line
    (function () { function at(d, z) { return [off(PA, d, SD, [.6, 1])[0], z]; } var o = { toward: [-SD[1], SD[0], 0] }; R.facePoly([at(DR, G), at(DR, ZR), at(DE, ZE), at(DE, ZE - .4), at(DW, ZE - .4), at(DW, G)], SIDE, o); R.facePoly([at(DW, ZL - .38), at(DW, ZLT), at(0, ZL), at(0, ZL - .38)], TIM, o); })();
    var MB = -36.4, hall = [[-16.2, MB], [15, MB]].concat(rB, [[63, -24.02]], OUT.slice(0, -1), rA.slice(0, 1).concat(rA.slice(1)));
    (function () { var inn = K.orient(hall.slice(), true), q = off([[70, -24]].concat(OUT.slice(1)), .35); R.asRoof(function () { R.cap(inn, [], FLAT, RF); for (i = 0; i + 1 < q.length; i++) { var a = i === 0 ? OUT[0] : OUT[i], b = OUT[i + 1]; R.facePoly([[a, ZR], [b, ZR], [q[i + 1], ZR], [q[i], ZR]], PLAIND, { toward: [0, 0, 1] }); } }); strip(q.slice().reverse(), FLAT, ZR, PLAIND);
      [rA, rB].forEach(function (r) { strip(r.slice().reverse(), FLAT, ZR, GRND); r = r.slice(); var t = off(r, .3); for (i = 0; i + 1 < r.length; i++) roof([[r[i], ZR], [r[i + 1], ZR], [t[i + 1], ZR - .04], [t[i], ZR - .04]], GRND); }); })();
    [[-45, 10, 6, 3], [-30, 32, 6, 3], [-8, 8, 7, 3.2], [-8, 36, 5, 2.6], [20, 6, 7, 3.2], [22, 38, 5, 2.6], [45, -4, 6, 3], [52, 10, 5, 2.6], [-40, -14, 5, 2.6]].forEach(function (p) { R.box(p[0], p[1], FLAT, p[2], p[3], 1.5, 0, UNIT, UNITT); });

    /* ================= the middle of the front ================= */
    var YP = -49.2, PZ = 3.4, PT = 4.6, YW = -42.5, LF = S(YW), HG = 3.75, ZT = 9.15, ZP = 12.45, YR = -39.85;
    // log wall: dark logs with pale lines between them
    strip([[-14.6, -36.4], [-14.6, YW], [14.6, YW], [14.6, -36.4]], G, 9.3, LOG); poly(LF, [[-HG, 9.3], [HG, 9.3], [0, 12.2]], 0, LOG); [-1, 1].forEach(function (s) { on(LF, s * 7.5 - 3.6, s * 7.5 + 3.6, 9.2, 9.5, 0, LOG); }); for (i = 0; i < 15; i++) { var zz = 4.75 + i * .4, hh = zz > 9.2 ? (HG - .35) * (1 - (zz - 9.2) / 3) : 14.4; on(LF, -hh, hh, zz, zz + .05, .02, CHINK); }
    // the high roof, gable ended
    var X = 14.8, FE = YP + 5.75, BE = -36.2, ZH = 12.65;
    (function () { var c = [[-X, FE]], sl = (YR - FE) / (ZH - 9.2); [-7.5, 0, 7.5].forEach(function (g) { c.push([g - 3.3, FE], [g, FE + (ZP - 9.6) * sl], [g + 3.3, FE]); }); c.push([X, FE], [X, YR], [-X, YR]); K.triangulate(c, []).forEach(function (t) { roof(t.map(function (q) { return [q, 9.2 + (q[1] - FE) / sl]; })); }); })(); roof([[[-X, BE], 9.2], [[X, BE], 9.2], [[X, YR], ZH], [[-X, YR], ZH]]); 
    [-1, 1].forEach(function (s) { on(S(FE), s < 0 ? -X : 11.3, s < 0 ? -11.3 : X, 8.85, 9.21, 0, TIM); R.facePoly([[[s * X, FE], 8.9], [[s * 11.3, FE], 8.9], [[s * 11.3, YW], 8.9], [[s * X, YW], 8.9]], SOF, { down: true }); }); strip([[X, BE], [-X, BE]], 8.85, 9.21, TIM); strip([[14.6, -36.4], [-14.6, -36.4]], FLAT, 9.3, PLAIN);
    [-1, 1].forEach(function (s) { var x = s * (X - .02), to = [s, 0, 0]; R.facePoly([[[x - s * .2, FE], 9.1], [[x - s * .2, BE], 9.1], [[x - s * .2, YR], ZH - .05]], RED, { toward: to }); [FE, BE].forEach(function (y) { quad([[[x, y], 9.2], [[x, YR], ZH], [[x, YR], ZH - .55], [[x, y], 8.7]], TIM, to); }); });
    // three log gables
    var GF = S(YP + 6);
    [-7.5, 0, 7.5].forEach(function (c, k) { var mid = k === 1; gable(GF, c, HG + (mid ? 0 : .1), ZT, ZP, .25, -3.4, .5);
      if (!mid) { poly(GF, [[c - 3, ZT + .25], [c + 3, ZT + .25], [c, ZP - .75]], -.35, PANE); [-1, 1].forEach(function (s) { log([c, YP + 6.15, ZT + .4], [c + s * 1.55, YP + 6.15, ZT + 1.45], .13); }); log([c - 3.7, YP + 5.85, ZT + .1], [c + 3.7, YP + 5.85, ZT + .1], .2); log([c, YP + 5.8, ZT - .5], [c, YP + 5.8, ZP - .55], .19); }
      else { poly(GF, [[-1.55, 10.75], [1.55, 10.75], [0, 12.05]], -.35, PANE); log([-2.3, YP + 5.85, 10.65], [2.3, YP + 5.85, 10.65], .18); log([0, YP + 5.8, 10], [0, YP + 5.8, ZP - .55], .18); }
      log([c, YP + 5.5, ZP - .6], [c, YP + 6.6, ZP - .6], .21); });
    [-HG, HG].forEach(function (x) { log([x, YP + 5.4, ZT - .15], [x, YP + 6.8, ZT - .15], .23); });
    // three small red gables on the ridge with the flag poles
    [-7.1, 0, 7.1].forEach(function (c, k) { var f = S(YP + 9.3); gable(f, c, 2.15, 12.3, 13.95, .2, -2.4, .25); poly(f, [[c - 1.9, 12.3], [c + 1.9, 12.3], [c, 13.6]], -.1, RED); [-1, 1].forEach(function (s) { quad([[[c + s * 2.1, YP + 11.6], 12.3], [[c, YP + 11.6], 13.9], [[c, YP + 11.6], 12.3]], RED, [0, 1, 0]); });
      R.box(c, YP + 10.5, 13.6, .5, .5, 1, 0, POLE); R.lathe(c, YP + 10.5, [[.16, 14.6], [.06, 20.6], [.1, 20.65], [.02, 20.8]], 5, POLE);
      // flags, seen from both sides
      [1, -1].forEach(function (s) { var fy = YP + 10.5 - s * .02; function fl(a, b, z0, z1, L, e) { quad([[[c + a, fy - s * e], z0], [[c + b, fy - s * e], z0 - .12 * (b - a)], [[c + b, fy - s * e], z1 - .12 * (b - a)], [[c + a, fy - s * e], z1]], L, [0, -s, 0]); }
        if (k === 1) { for (var q = 0; q < 7; q++) { fl(.06, 2.6, 18.95 + q * .22, 18.95 + (q + .55) * .22, SRED, 0); fl(.06, 2.6, 18.95 + (q + .55) * .22, 19.17 + q * .22, WHITE, 0); } fl(.06, 1.1, 19.72, 20.5, P('#1d2a55', .02), .02); }
        else { fl(.06, 2.2, 19, 20.4, k ? P('#1f3f8c', .03) : SRED, 0); if (!k) quad(rg(c + 1.1, 19.55, .7, .42, 10).map(function (p) { return [[p[0], fy - s * .02], p[1]]; }), YEL, [0, -s, 0]); } }); });
    // chimneys
    [-11.6, 11.6].forEach(function (x) { R.box(x, -40.3, 10, 1.85, 1.85, 4.45, 0, STO, STOC); R.box(x, -40.3, 14.45, 1.65, 1.65, .5, 0, MET, MET); R.lathe(x, -40.3, [[1.45, 14.93], [.08, 15.55]], 4, GRND, Math.PI / 4); });

    /* ================= the two side gables with the round and the green sign ================= */
    var GY = YP + 6.3, SF = S(GY), CX = 14.9, SH = 4.7, S0 = 5.95, S1 = 10.65;
    [-1, 1].forEach(function (s) { var c = s * CX; var bk = s < 0 ? 6.6 : 12.6; gable(SF, c, SH, S0, S1, .75, -bk, .5); quad([[[c - SH, GY + bk - .1], S0], [[c + SH, GY + bk - .1], S0], [[c, GY + bk - .1], S1 - .1]], PLAIN, [0, 1, 0]);
      strip([[c - 4, GY + bk - .2], [c - 4, GY], [c + 4, GY], [c + 4, GY + bk - .2]], G, 6.3, SIDE); poly(SF, [[c - 4.1, 6.2], [c + 4.1, 6.2], [c, S1 - .3]], 0, RED); on(SF, c - 4.05, c + 4.05, 6.2, 6.42, .05, TIMD);
      log([c - 2.3, GY - .3, 8.25], [c + 2.3, GY - .3, 8.25], .17); log([c, GY - .3, 7.65], [c, GY - .3, S1 - .6], .16); log([c, GY - .9, S1 - .75], [c, GY, S1 - .75], .19);
      [-1, 1].forEach(function (t) { log([c + t * 3.75, GY - .2, PT], [c + t * 3.75, GY - .2, 6.2], .17); log([c + t * 3.75, GY - .2, 5.3], [c + t * 4.75, GY - .45, 6.1], .13); log([c + t * 3.4, GY - .45, 6.35], [c + t * 5.05, GY - .45, 5.05], .2); }); });

    /* the round yellow sign (picture v2: the oval, its rope edge, the bass, three red words), drawn 1.15 times larger than measured */
    (function () { var cx = -CX + .15, cz = 6.1, k = 1.15, a = 2.4 * k, b = 1.52 * k, n = .55; function X(p) { return [cx + (p[0] - 226) * .01235 * k, cz - (p[1] - 171) * .01235 * k]; } function V(l) { return l.map(X); }
      function fill(pts, m, L) { K.triangulate(K.orient(V(pts), true), []).forEach(function (T) { poly(SF, T, m, L); }); }
      var e0 = rg(cx, cz, a, b, 28), e1 = rg(cx, cz, a - .13, b - .13, 28); poly(SF, e0, n, BLK); poly(SF, e1, n + .03, YEL); for (i = 0; i < 28; i++) { var A = e0[i], B = e0[(i + 1) % 28]; quad([[SF(A[0], n), A[1]], [SF(B[0], n), B[1]], [SF(B[0], .1), B[1]], [SF(A[0], .1), A[1]]], BLK, [B[1] - A[1], 0, A[0] - B[0]]); }
      // the bass: back, green side, pale belly, open mouth, fins, tail
      var F1 = [[88, 282], [66, 246], [46, 216], [36, 176], [44, 138], [64, 112], [92, 97], [128, 92], [160, 92], [176, 100], [172, 122], [200, 132], [196, 146], [168, 160], [148, 170], [140, 200], [132, 236], [116, 258]];
      fill(F1, n + .07, FGD); fill([[92, 110], [128, 100], [152, 104], [146, 138], [140, 168], [120, 176], [92, 158], [72, 160], [66, 190], [56, 166], [66, 130]], n + .09, FG); fill([[72, 160], [92, 158], [118, 178], [142, 176], [136, 200], [126, 226], [100, 236], [80, 214], [66, 190]], n + .1, SIL);
      fill([[158, 92], [174, 100], [170, 126], [156, 146], [146, 138], [150, 112]], n + .11, SIL); fill([[154, 104], [168, 104], [166, 124], [152, 138]], n + .13, BLK); fill([[150, 140], [172, 128], [201, 130], [196, 144], [166, 158], [146, 166], [138, 152]], n + .12, SIL); fill([[88, 118], [94, 118], [92, 150], [112, 166], [134, 166], [134, 172], [108, 172], [86, 152]], n + .115, SRED);
      fill(rg(131, 102, 8, 7, 8), n + .12, YEL); fill(rg(131, 102, 4, 4, 6), n + .135, BLK); fill([[66, 178], [98, 166], [100, 184], [80, 196]], n + .13, FGL); fill([[104, 200], [124, 190], [128, 216], [112, 232]], n + .13, FGL); fill([[84, 232], [120, 236], [150, 252], [124, 262], [92, 256]], n + .13, FGL); fill([[62, 246], [84, 254], [96, 286], [76, 282]], n + .13, FG); fill([[60, 112], [34, 118], [38, 138], [26, 152], [36, 168], [20, 186], [40, 190], [48, 140]], n + .06, FG);
      [['Bass', 184, 119], ['Pro', 192, 183], ['Shops', 182, 247]].forEach(function (w) { var p = X([w[1], w[2]]), h = 57 * .01235 * k; word(SF, w[0], p[0], p[1], h, n + .06, SREDD, { shear: .13, e: .035, sp: .03, kx: 1.07 }); word(SF, w[0], p[0], p[1], h, n + .09, SRED, { shear: .13, sp: .03, kx: 1.07, eye: YEL }); }); })();

    /* the green and white sign: board with the name, the round field with the green duck's head above it, 1.15 times larger than measured; its small line is left as a plain green bar */
    (function () { var c = CX - .05, z0 = 4.72, z1 = 6.5, w = 2.35, n = .5, f = SF; R.box(c, GY - n / 2, z0, 2 * w, n, z1 - z0, 0, BLK, BLK); on(f, c - w + .1, c + w - .1, z0 + .1, z1 - .1, n + .02, BGRN); on(f, c - w + .17, c + w - .17, z0 + .17, z1 - .17, n + .04, WHITE); on(f, c - 1.85, c + 1.85, z0 + .24, z0 + .5, n + .06, BGRN);
      var x = c - 2.03, kx = .825; [['R', 1.08], ['ED', .86], ['H', 1.08], ['EAD', .86]].forEach(function (g) { x = word(f, g[0], x, z0 + .6, g[1], n + .07, BGRN, { sp: .03, kx: kx, eye: WHITE }); });
      var cc = c, cz = 7.12, r = 1.05; R.facePoly(rg(cc, cz, r, r, 20).map(function (p) { return [f(p[0], n - .04), p[1]]; }), BLK, { toward: f.o }); poly(f, rg(cc, cz, r - .1, r - .1, 20), n - .02, BGRN); poly(f, rg(cc, cz, r - .16, r - .16, 20), n, WHITE); on(f, c - 1.2, c + 1.2, z1 - .1, z1 - .02, n + .05, WHITE);
      function D(l, m, L) { K.triangulate(K.orient(l.map(function (p) { return [cc + p[0], cz + p[1]]; }), true), []).forEach(function (T) { poly(f, T, m, L); }); }
      D([[-.72, -.12], [-.4, .02], [-.12, .3], [.2, .38], [.42, .22], [.74, .16], [.58, -.12], [.2, -.24], [.3, -.62], [.12, -.44], [-.06, -.16], [-.4, -.16]], n + .02, BGRN); D([[.05, .36], [.26, .5], [.34, .46], [.2, .34]], n + .03, SRED); })();

    /* Outdoor World: white letters with a red edge, at the size measured */
    (function () { var h = 2.3, z = 5.95, sp = .06, a = wordW('Outdoor', sp), b = wordW('World', sp), k1 = 11 / a / h, k2 = 7.65 / b / h; [['Outdoor', -10, k1], ['World', 2.35, k2]].forEach(function (w) { word(LF, w[0], w[1], z, h, .3, SRED, { e: .1, sp: sp, kx: w[2], side: .22, sideL: SREDD }); word(LF, w[0], w[1], z, h, .36, WHITE, { sp: sp, kx: w[2] }); }); })();
    // antlers in the middle gable
    (function () { function st(p, w) { for (var q = 0; q + 1 < p.length; q++) { var a = p[q], b = p[q + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = -(b[1] - a[1]) / l * w, dy = (b[0] - a[0]) / l * w; poly(LF, [[a[0] - dx, a[1] - dy], [b[0] - dx, b[1] - dy], [b[0] + dx, b[1] + dy], [a[0] + dx, a[1] + dy]], .4, BONE); } }
      [-1, 1].forEach(function (s) { st([[s * .1, 8.6], [s * .45, 8.72], [s * .62, 9.15]], .13); st([[s * .4, 8.72], [s * .25, 9.1]], .08); st([[s * .95, 8.2], [s * 1.35, 8.45], [s * 1.5, 9]], .05); st([[s * 1.35, 8.45], [s * 1.1, 8.8]], .04); st([[s * .3, 9.65], [s * .8, 9.95], [s * 1.25, 9.8]], .05); st([[s * .8, 9.95], [s * .85, 10.3]], .04); }); })();

    /* ================= the porch ================= */
    var X0 = -27.3, X1 = 23.4, YB = -38, PF = S(YP), hp = 5.4, tw = 19;
    // roof: front slope, the two hipped ends that run back to the wings
    roof([[[X0, YP], PZ], [[-7.7, YP], PZ], [[-4.1, GY - .1], PT], [[X0 + 8.3, GY - .1], PT]]); roof([[[7.7, YP], PZ], [[X1, YP], PZ], [[X1 - 4.6, GY - .1], PT], [[4.1, GY - .1], PT]]); // open under the door gable roof([[[X0, YP], PZ], [[X0 + 8.3, GY - .1], PT], [[X0 + 8.3, GY], PT], [[X0, GY], PZ]]); roof([[[X1, YP], PZ], [[X1 - 4.6, GY - .1], PT], [[X1 - 4.6, YB + 2.7], PT + .05], [[X1, YB + .2], PZ + .2]]);
    roof([[[-11, GY - .1], PT], [[11, GY - .1], PT], [[11, YW], PT + .15], [[-11, YW], PT + .15]]);
    strip([[X0, -45.4], [X0, YP], [-7.8, YP]], PZ - .4, PZ + .01, TIM); strip([[7.8, YP], [X1, YP], [X1, YB]], PZ - .4, PZ + .01, TIM); cap([[X0, -45.3], [X0, YP], [-7.7, YP], [-6.4, GY], [6.4, GY], [7.7, YP], [X1, YP], [X1, YB], [19, YB], [19, GY + .1], [-19, GY + .1], [-19, -45.3]], PZ - .3, SOF, true);
    for (i = 0; i < 26; i++) { var rx = X0 + 1 + i * 1.95; if (Math.abs(rx) > 8.3) log([rx, YP - .28, PZ - .5], [rx, YP + .6, PZ - .5], .12, TIML); }
    // the shop front behind it
    var B0 = S(GY); strip([[-19, YB], [-19, GY], [19, GY], [19, YB]], G, PT, SIDE); cap([[X0 + .4, -42.9], [X0 + .4, YP + .4], [X1 - .4, YP + .4], [X1 - .4, YB]], .12, WALK);
    function shop(a, b, z0, z1, L, m) { on(B0, a - .14, b + .14, z0 - .14, z1 + .14, .06, DOOR); for (var q = 0; q < m; q++) on(B0, lerp(a, b, q / m) + .05, lerp(a, b, (q + 1) / m) - .05, z0, z1, .1, q % 3 === 1 ? LITD : L); }
    shop(-3.4, -1.7, .2, 2.75, LIT, 2); shop(-.95, .95, .2, 2.75, LIT, 2); shop(1.7, 3.4, .2, 2.75, LIT, 2); shop(4.6, 7.6, .7, 2.75, LITD, 2); shop(-8.4, -5, .7, 2.75, LITD, 3); shop(10, 13, .4, 2.75, LITD, 3); shop(14.5, 17.5, .4, 2.75, LITD, 3); shop(-17.6, -13.4, .5, 2.75, LITD, 3);
    [-4.1, 4.1].forEach(function (u) { log([u, GY - .2, .1], [u, GY - .2, 3.1], .2); });
    // stone feet with timber posts
    [-26.2, -20.3, -13.3, 9.9, 16.2, 22.3].forEach(function (x) { var y = YP + .95; R.lathe(x, y, [[.95, G], [.86, .2], [.68, 2.15]], 4, STO, Math.PI / 4); R.box(x, y, 2.15, 1.1, 1.1, .12, 0, STOC, STOC); log([x, y, 2.2], [x, y, PZ - .3], .2, TIML, false); });

    /* the log gable over the door */
    (function () { var hw = 8, z1 = 6.15, z0 = 3.35, n = .5, f = PF; [-1, 1].forEach(function (s) { roof([[f(s * hw, n), z0], [f(0, n), z1], [f(0, -6.7), z1], [f(s * hw, -6.7), z0]]); R.facePoly([[f(s * hw, n), z0 - .15], [f(0, n), z1 - .15], [f(0, -5.9), z1 - .15], [f(s * hw, -5.9), z0 - .15]], SOF, { down: true });
        poly(f, [[s * hw, z0 + .02], [0, z1 + .02], [0, z1 - .18], [s * hw, z0 - .18]], n + .06, GRND); poly(f, [[s * hw, z0 - .15], [0, z1 - .15], [0, z1 - .55], [s * hw, z0 - .55]], n + .02, TIM);
        log([s * 8.1, YP - .15, 2.75], [s * .1, YP - .15, 5.35], .27); log([s * 6.05, YP - .95, 3.55], [s * 6.05, YP + .9, 3.55], .33); log([s * 3.05, YP - .95, 4.6], [s * 3.05, YP + .9, 4.6], .33);
        // the stone feet of the door gable, wider below, and the lanterns on them
        R.lathe(s * 6.05, YP + .35, [[1.5, G], [1.3, .3], [1, 2.45]], 4, STO, Math.PI / 4); R.box(s * 6.05, YP + .35, 2.45, 1.6, 1.6, .13, 0, STOC, STOC); log([s * 6.05, YP + .35, 2.5], [s * 6.05, YP + .35, 3.4], .27, TIML, false);
        R.box(s * 5.95, YP - 1.05, 1.35, .55, .55, .85, 0, P('#8d6f3e', .5, '#ffd090')); R.lathe(s * 5.95, YP - 1.05, [[.48, 2.2], [.06, 2.6]], 4, MET, Math.PI / 4); R.box(s * 5.95, YP - 1.05, 1.2, .62, .62, .16, 0, MET, MET); });
      log([0, YP - 1, 5.45], [0, YP + .9, 5.45], .33); log([0, YP - .15, 2.75], [0, YP - .15, 5.4], .23);
      // the bent red band over the door: its words are too small for the map and are left off
      var b = 10, r = 5.2, zc = 4.35; for (var q = 0; q < b; q++) { var u0 = -4 + 8 * q / b, u1 = -4 + 8 * (q + 1) / b, h0 = zc - u0 * u0 * .062, h1 = zc - u1 * u1 * .062; [1, -1].forEach(function (g) { R.facePoly([[f(u0, .35), h0 - .46], [f(u1, .35), h1 - .46], [f(u1, .35), h1], [f(u0, .35), h0]], SREDD, { toward: [0, -g, 0] }); }); } })();

    /* ================= before the door: walk over the small water, rocks, planting, the bronze ram on its red stone ================= */
    var DK = [], bn = 6;
    cap([[-2.7, YP + .5], [-2.7, YP - 1], [-3.2, YP - 9.4], [-7.5, YP - 11.6], [-20, YP - 13], [-20, YP - 14.2], [20, YP - 14.2], [20, YP - 13], [7.5, YP - 11.6], [3.2, YP - 9.4], [2.7, YP - 1], [2.7, YP + .5]], .16, P('#5c4840', .01));
    cap([[-2.5, YP - .8], [-2.7, YP - 8.4], [2.7, YP - 8.4], [2.5, YP - .8]], .24, WALK);
    [-1, 1].forEach(function (s) { cap([[s * 2.8, YP - 3], [s * 7, YP - 2.6], [s * 12, YP - 3.6], [s * 12.6, YP - 5.4], [s * 8, YP - 6.6], [s * 3, YP - 6]], .1, WATER);
      var a = [s * 2.75, YP - 1.2], b = [s * 3.05, YP - 8.8]; for (i = 0; i <= bn; i++) { var t = i / bn, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); R.box(x, y, -.2, .13, .13, 1.4, 0, TIMD); } [1.12, .42].forEach(function (z) { R.member([a[0], a[1], z], [b[0], b[1], z], .12, .1, TIMD); }); log([b[0], b[1] - .3, -.3], [b[0], b[1] - .3, 1.7], .24, P('#7a6038', .01)); log([a[0], a[1], -.3], [a[0], a[1], 1.7], .2, P('#7a6038', .01)); });
    function rock(x, y, r, h, L) { var n = 6, a0 = R.rand() * 6.28, lo = [], hi = [], q; for (q = 0; q < n; q++) { var a = a0 + q * 6.283 / n, e = r * (.8 + .4 * R.rand()), g = e * (.5 + .25 * R.rand()); lo.push([[x + Math.cos(a) * e * 1.25, y + Math.sin(a) * e], -.4]); hi.push([[x + Math.cos(a) * g * 1.25, y + Math.sin(a) * g], h * (.8 + .3 * R.rand())]); }
      for (q = 0; q < n; q++) { var k = (q + 1) % n; R.facePoly([lo[q], lo[k], hi[k], hi[q]], L, { from: [x, y, 0] }); } R.facePoly(hi, L, { toward: [0, 0, 1] }); }
    function bush(x, y, r, h, L) { R.lathe(x, y, [[r * .7, -.1], [r, h * .45], [r * .6, h * .9], [.05, h]], 6, L, R.rand() * 6); }
    [-1, 1].forEach(function (s) { for (i = 0; i < 13; i++) { var x = s * (4.2 + i * 1.75), y = YP - 7.4 - 1.6 * Math.sin(i * .8) * .5 - (i > 5 ? .8 : 0); rock(x, y, .6 + .4 * R.rand(), .5 + .5 * R.rand(), ROCK[i % 3]); if (i < 8) rock(s * (4.4 + i * 1.5), YP - 1.7 - .4 * R.rand(), .5 + .3 * R.rand(), .45 + .35 * R.rand(), ROCK[(i + 1) % 3]); if (i % 2) bush(s * (6 + i * 1.6), YP - 9.4 - R.rand(), .7 + .4 * R.rand(), .8 + .5 * R.rand(), BUSH[i % 4 >> 1]); if (i > 6) bush(s * (5 + i * 1.6), YP - 3 - 2 * R.rand(), .8 + .4 * R.rand(), .9 + .5 * R.rand(), BUSH[(i + 1) & 1]); } });
    (function () { var y = YP - 11.7; R.lathe(0, y, [[.6, 0], [1.5, .25], [2, .75], [1.7, .85], [.05, .86]], 8, P('#663a2a', .01)); rock(.5, y, .5, 1.45, BRONZ); // the ram, rearing
      log([-.42, y, 1.75], [.1, y, 2.45], .3, BRONZ); log([0, y, 2.3], [.38, y, 2.85], .24, BRONZ); [-1, 1].forEach(function (g) { log([-.5, y + g * .14, .9], [-.62, y + g * .14, 1.35], .07, BRONZ); log([-.62, y + g * .14, 1.35], [-.36, y + g * .14, 1.8], .12, BRONZ); log([.2, y + g * .13, 2.35], [.75, y + g * .13, 2.5], .08, BRONZ); log([.75, y + g * .13, 2.5], [.86, y + g * .13, 2.15], .06, BRONZ);
        [[.42, 3.2, .16, 3.28], [.16, 3.28, .02, 3.08], [.02, 3.08, .12, 2.86], [.12, 2.86, .32, 2.86]].forEach(function (h) { log([h[0], y + g * .2, h[1]], [h[2], y + g * .24, h[3]], .075, BRONZ, false); }); }); log([.35, y, 2.8], [.48, y, 3.12], .16, BRONZ); log([.44, y, 3.14], [.84, y, 2.98], .12, BRONZ); })();
    // green lamp posts with two hanging lamps
    [[-20, YP - 12.6], [18.5, YP - 12.6]].forEach(function (p) { R.lathe(p[0], p[1], [[.24, 0], [.12, .7], [.07, 5.1], [.02, 5.5]], 6, DGRN); [-1, 1].forEach(function (s) { R.member([p[0], p[1], 4.8], [p[0] + s * .5, p[1], 5.2], .06, .06, DGRN); R.member([p[0] + s * .5, p[1], 5.2], [p[0] + s * .85, p[1], 4.7], .06, .06, DGRN); R.lathe(p[0] + s * .85, p[1], [[.02, 3.85], [.23, 4.3], [.18, 4.45], [.05, 4.75]], 6, LAMP); }); });
    // three low fan palms by the water, as in the newer picture
    function fan(x, y, h, w) { var k; R.lathe(x, y, [[.24, -.2], [.2, h]], 6, P('#4a3b30', .02)); for (k = 0; k < 18; k++) { var t = k * 2.4, c = Math.cos(t), q = Math.sin(t), up = 1 - k / 9, d = w * .26, A = [[x + c * .1, y + q * .1], h], z = h + up * w * .75, B1 = [[x + c * w * .7 - q * d, y + q * w * .7 + c * d], z], D1 = [[x + c * w * .7 + q * d, y + q * w * .7 - c * d], z], C1 = [[x + c * w * 1.05, y + q * w * 1.05], h + up * w * .85 - .12]; [1, -1].forEach(function (g) { quad([A, B1, C1, D1], BUSH[k & 1], [-c * up * g, -q * up * g, g]); }); } }
    [[8.8, -57.6, 2.3, 1.5], [11.2, -58.2, 2.7, 1.6], [12.9, -56.8, 2.3, 1.5]].forEach(function (p) { fan(p[0], p[1], p[2], p[3]); });
    // tall palms where the pictures show them
    [[-26.5, -62.2, 10.5], [-29, -56, 11], [12.6, -61, 10.5], [15.6, -59.5, 9.5], [26, -41.5, 6.8], [29.5, -42.5, 6.6], [37, -44.5, 11.5], [42.5, -43.5, 8.5], [45, -45.5, 12]].forEach(function (p) { R.palm(p[0], p[1], { h: p[2] }); });

    var res = R.finish();
    // one small ring on the middle of the map's own block: it goes, and no sample point of the far ground lies in the ring
    res.masks = [[[-12.39, -.27], [.6, -.27], [.6, 12.06], [-12.39, 12.06]]];
    // none of the map's own trees in the building, under the roofs or on the walk before the door
    res.plants = [[[-92.5, 25.5], [-63, -8.6], [-63.5, -40], [-31, -40], [-30, -64], [25, -64], [47, -47.5], [47, -40], [72, -40], [72.2, 21.4], [36.6, 22.8], [37, 71], [14.2, 71.5], [13.6, 55.4], [-67.3, 55.5]]];
    return res;
  }
});
})();
