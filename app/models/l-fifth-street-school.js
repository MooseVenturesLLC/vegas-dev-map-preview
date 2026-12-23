/* Landmark: the Historic Fifth Street School, 401 South 4th Street (opened 1936; city offices and halls today). Not a project: no dot, no card.
   Sources and every figure: models/notes-fifth-street-school.md (2026-12-23).
   - Outline: OpenStreetMap relation 19562016 as the map's own tile gives it: the edge of the tile roofs, with every wing.
   - Look and heights: an aerial photograph in the City of Las Vegas's own 2026 brochure and three Wikimedia Commons photographs of 2010-12-18, fitted together to the outline.
   Drawn in the building's own grid, which the definition turns: u along Clark Avenue toward Las Vegas Boulevard, v along 4th Street toward Lewis Avenue. */
(function () {
'use strict';
VDMModels.define('L-fifth-street-school', {
  name: 'Historic Fifth Street School',
  category: 'Non-Tourism',
  lng: -115.143766, lat: 36.165388,
  clear: 8, rot: -27.8,
  note: 'Outline: OpenStreetMap relation 19562016. Look and heights: the aerial photograph in the City of Las Vegas 2026 brochure and Wikimedia Commons photographs of 2010-12-18 ' +
    '(gymnasium top 12.4 m, tile roofs 6.4 to 6.9 m at the ridge, measured by us). The side to Las Vegas Boulevard is drawn from a 2011 photograph of part of it and an old postcard: ' +
    'the number and places of its windows are assumed. The north sides are in no picture: plain walls.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#d9d2c4', glass: '#2a2f33', coat: .3, light: '#ffe2ae' } });
    var P = R.L.paint, W = P('#dad3c6', .02), WL = P('#d3cbbd', .02), WD = P('#a79f92', .01), RF = P('#dedad2', .02), DK = P('#4a4540', .01), RED = P('#6e3028', .01), REDP = P('#8a4234', .01), SOF = P('#7d6a5c', .01), TAN = P('#b9ab8c', .02),
      GLS = P('#3b4146', .01), GLL = R.L.light('#ffd9a0', .5), MUN = P('#c9c0aa', .01), STEP = P('#a8a297', .01), DUCT = P('#8d989d', .01), UNIT = P('#b9ad98', .01), IRON = P('#33312f', .01), VENT = P('#57524c', .01);
    // clay tile in the mixed colours of the photographs: mostly red brown, some buff, some dark
    var TC = ['#9a6656', '#9a6656', '#935e4f', '#a16e5b', '#9a6656', '#8f5b4d', '#aa826b', '#87574b', '#a57861', '#80584c', '#9d6a58', '#ae8a72'].map(function (c) { return R.L.tile(c, 2, .02); });
    function box(u0, v0, u1, v1, z0, z1, L, T) { R.box((u0 + u1) / 2, (v0 + v1) / 2, z0, u1 - u0, v1 - v0, z1 - z0, 0, L, T || L); }
    function poly(p, L, o) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, o); }
    /* one roof slope: eave from A to B, ridge from D to C (D above A), points [u, v, z]; laid in patches of tile */
    function slope(A, B, C, D, pw, ph) {
      function l3(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); } function mix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; }
      var nv = Math.max(1, Math.round((l3(A, D) + l3(B, C)) / 2 / (ph || .85))), k, i;
      R.asRoof(function () { for (k = 0; k < nv; k++) { var a = mix(A, D, k / nv), b = mix(B, C, k / nv), c = mix(B, C, (k + 1) / nv), d = mix(A, D, (k + 1) / nv), nu = Math.max(1, Math.round((l3(a, b) + l3(d, c)) / 2 / (pw || 1.25)));
        for (i = 0; i < nu; i++) { var q = [mix(a, b, i / nu), mix(a, b, (i + 1) / nu), mix(d, c, (i + 1) / nu), mix(d, c, i / nu)], L = TC[Math.floor(R.rand() * TC.length)]; if (l3(q[2], q[3]) < .02) q.pop(); if (l3(q[0], q[1]) < .02) q.splice(1, 1); if (q.length > 2) poly(q, L); } } });
    }
    /* the edge of a roof: a thin tile edge with dark red rafter ends under it, facing away from `inn` */
    function eave(A, B, inn, h) { poly([[A[0], A[1], A[2] - (h || .24)], [B[0], B[1], B[2] - (h || .24)], B, A], RED, { from: [inn[0], inn[1], A[2] - 1] }); }
    function soffit(p, L) { poly(p, L || SOF, { down: true }); }
    /* a wall in the plane u = c (ax 'u') or v = c, seen from the side s (+1 or -1); rectangles laid on it stand a little proud */
    function on(ax, c, s, a0, a1, z0, z1, L, off) { var o = c + s * (off == null ? .04 : off), p = ax === 'u' ? [[o, a0, z0], [o, a1, z0], [o, a1, z1], [o, a0, z1]] : [[a0, o, z0], [a1, o, z0], [a1, o, z1], [a0, o, z1]]; poly(p, L, { toward: ax === 'u' ? [s, 0, 0] : [0, s, 0] }); }
    function win(ax, c, s, a0, a1, z0, z1, nx, nz, lit) { on(ax, c, s, a0 - .1, a1 + .1, z0 - .1, z1 + .1, MUN, .03); on(ax, c, s, a0, a1, z0, z1, lit ? GLL : GLS, .05); var i, w = (a1 - a0) / nx, h = (z1 - z0) / nz;
      for (i = 1; i < nx; i++) on(ax, c, s, a0 + w * i - .025, a0 + w * i + .025, z0, z1, MUN, .06); for (i = 1; i < nz; i++) on(ax, c, s, a0, a1, z0 + h * i - .025, z0 + h * i + .025, MUN, .065); }
    function pinnacle(u, v, z) { box(u - .62, v - .62, u + .62, v + .62, 0, z, W); box(u - .75, v - .75, u + .75, v + .75, z, z + .16, RF); var a = [[.62, .16], [.5, .42], [.42, .46], [.32, .72], [.25, .76], [.02, 1.2]], r = Math.SQRT2; R.lathe(u, v, a.map(function (q) { return [q[0] * r, z + q[1]]; }), 4, RF, Math.PI / 4); }

    /* ================= the gymnasium on 4th Street ================= */
    var UW = -52.2, UE = -28.4, VS = -16.5, VN = 11, VC = -2.95, SH = 8.22, ES = 7.65;
    function ped(v) { var d = Math.abs(v - VC); return d < SH ? 10.86 + 1.59 * (.5 + .5 * Math.cos(Math.PI * d / SH)) : d < 11.9 ? 10.42 - .95 * Math.pow((d - SH) / (11.9 - SH), 1.5) : 9.2; }
    function gableWall(u, s, z0) { // the shaped end wall: front, back and coping, .5 thick
      var vs = [VS], i, n = 20, a = VC - SH, b = VC + SH; [VC - 11.9].concat([.33, .66].map(function (t) { return VC - 11.9 + (11.9 - SH) * t; })).forEach(function (v) { vs.push(v); }); for (i = 0; i <= n; i++) vs.push(a + (b - a) * i / n); [.33, .66, 1].forEach(function (t) { vs.push(b + (11.9 - SH) * t); }); vs.push(VN);
      function seg(v0, v1, y0, y1) { var o = u + s * .06, q = u - s * .5; poly([[u, v0, z0], [u, v1, z0], [u, v1, y1], [u, v0, y0]], W, { toward: [s, 0, 0] }); poly([[q, v0, z0], [q, v1, z0], [q, v1, y1], [q, v0, y0]], WL, { toward: [-s, 0, 0] }); poly([[o, v0, y0], [o, v1, y1], [q - s * .06, v1, y1], [q - s * .06, v0, y0]], RF); poly([[o, v0, y0 - .3], [o, v1, y1 - .3], [o, v1, y1], [o, v0, y0]], RF, { toward: [s, 0, 0] }); poly([[o, v0, y0 - .34], [o, v1, y1 - .34], [o, v1, y1 - .3], [o, v0, y0 - .3]], WD, { toward: [s, 0, 0] }); }
      for (i = 1; i < vs.length; i++) { var v0 = vs[i - 1], v1 = vs[i], e = 1e-4; seg(v0, v1, ped(v0 + e), ped(v1 - e)); }
      [[a, 1], [b, -1], [VC - 11.9, 1], [VC + 11.9, -1]].forEach(function (q) { var hi = ped(q[0] + q[1] * e), lo = ped(q[0] - q[1] * e); poly([[u + s * .06, q[0], lo - .3], [u - s * .56, q[0], lo - .3], [u - s * .56, q[0], hi], [u + s * .06, q[0], hi]], RF, { toward: [0, -q[1], 0] }); }); }
    gableWall(UW, -1, 0); gableWall(UE, 1, 0);
    on('v', VS, -1, UW, UE, 0, ES, W, 0); on('v', VN, 1, -46, UE, 0, 8.2, WL, 0); on('v', VN, 1, UW, -46, 0, 8.6, W, 0);
    // the white roof between the two ends, a little lower than their edge, and the tile coping along both sides
    var i, n = 14, a0 = VC - SH + .2, a1 = VC + SH - .2; function rz(v) { return 10.62 + 1.3 * (.5 + .5 * Math.cos(Math.PI * Math.min(1, Math.abs(v - VC) / SH))); }
    for (i = 0; i < n; i++) { var p0 = a0 + (a1 - a0) * i / n, p1 = a0 + (a1 - a0) * (i + 1) / n; R.asRoof(function () { poly([[UW + .5, p0, rz(p0)], [UE - .5, p0, rz(p0)], [UE - .5, p1, rz(p1)], [UW + .5, p1, rz(p1)]], RF); }); }
    [[VC - SH, -1, 10.2], [VC + SH, 1, 8.2]].forEach(function (q) { on('v', q[0], q[1], UW + .5, UE - .5, q[2] - .1, 10.95, RF, 0); for (var u = UW + .5; u < UE - .6; u += 1.16) { var L = TC[Math.floor(R.rand() * TC.length)]; box(u, q[0] - .2, u + 1.16, q[0] + .2, 10.92, 11.1, L); } });
    slope([UW + 1.25, -16.85, 7.98], [UE - 1.25, -16.85, 7.98], [UE - .5, VC - SH, 10.3], [UW + .5, VC - SH, 10.3], .95, .62); eave([UW + 1.25, -16.85, 7.98], [UE - 1.25, -16.85, 7.98], [-40, 0], .42); soffit([[UW + 1.25, -16.85, 7.56], [UE - 1.25, -16.85, 7.56], [UE - 1.25, VS, 7.56], [UW + 1.25, VS, 7.56]], RED);
    pinnacle(UW + .56, VS + .5, 9.2); pinnacle(UW + .56, VN - .5, 9.2); pinnacle(UE - .56, VS + .5, 9.2); pinnacle(UE - .56, VN - .9, 9.2);
    // the west end: round window with its iron grille, the panel (its word left off), the two shields
    (function () { var r = .62, o = [], k, z = 9.95, v = -2.92; for (k = 0; k < 14; k++) o.push([UW - .05, v + r * Math.cos(k / 14 * 6.2832), z + r * Math.sin(k / 14 * 6.2832)]); poly(o, DK, { toward: [-1, 0, 0] }); [-.32, 0, .32].forEach(function (d) { on('u', UW, -1, v + d - .03, v + d + .03, z - .95, z + .95, IRON, .1); on('u', UW, -1, v - .95, v + .95, z + d - .03, z + d + .03, IRON, .11); });
      [[1.06, -7.1, 7.62, 8.42]].forEach(function (q) { on('u', UW, -1, q[1], q[0], q[3] - .05, q[3], WD, .05); on('u', UW, -1, q[1], q[0], q[2], q[2] + .05, WD, .05); on('u', UW, -1, q[0] - .05, q[0], q[2], q[3], WD, .05); on('u', UW, -1, q[1], q[1] + .05, q[2], q[3], WD, .05); }); [2.9, -8.8].forEach(function (c) { on('u', UW, -1, c - .32, c + .32, 7.55, 8.45, WL, .1); on('u', UW, -1, c - .4, c - .32, 7.55, 8.45, WD, .06); }); })();
    // the side to the parking court: two groups of three tall windows, the middle window over the door
    [-48.6, -36.4].forEach(function (u0, g) { on('v', VS, -1, u0 - .3, u0 + 4.45, 6.85, 7, RF, .12); on('v', VS, -1, u0 - .3, u0 + 4.45, 4.62, 4.78, RF, .12); [0, 1.52, 3.04].forEach(function (d, k) { win('v', VS, -1, u0 + d, u0 + d + 1.1, 4.95, 6.7, 2, 4, (g * 3 + k) % 4 === 1); }); });
    win('v', VS, -1, -40.9, -39.5, 5.15, 6.75, 3, 3, false); box(-42.1, VS - .4, -38.1, VS, 4.3, 4.62, RF); [[-42, -41.4], [-38.8, -38.2]].forEach(function (q) { box(q[0], VS - .3, q[1], VS, 0, 4.3, W); box(q[0] + .1, VS - .3, q[1] - .1, VS, 4.62, 5.3, RF); });
    on('v', VS, -1, -41.2, -39, .75, 3.55, TAN, .05); on('v', VS, -1, -41.1, -39.1, 3.05, 3.45, GLS, .07); on('v', VS, -1, -40.13, -40.07, .75, 3.05, DK, .07); box(-41.4, VS - 1.1, -38.8, VS, 0, .5, STEP); box(-41.4, VS - .7, -38.8, VS, .5, .75, STEP);
    on('v', VS, -1, UW + 1.1, UE - 1.1, 0, .5, WL, .06);

    /* the entrance porch: three round arches under a tile roof */
    var PU = -56.03, PS = -10.37, PN = 3.97, ZP = 5.25, AR = 1.39, ZA = 2.7, AC = [.1, -3.18, -6.45], ZF = .31, m;
    function archWall(ax, c, s, lo, hi, cs, r, zs, zt, L, base) { // a wall with round arched openings, its reveals and a raised rim
      var at = lo, D = P('#8d867b', .01), dp = .5; function pt(a, z, d) { var o = c - s * (d || 0); return ax === 'u' ? [o, a, z] : [a, o, z]; } var tw = ax === 'u' ? [s, 0, 0] : [0, s, 0], nn = 12;
      var so = cs.slice().sort(function (x, y) { return x - y; }); so.forEach(function (q, w) { on(ax, c, s, at, q - r, at > lo ? zs : base, zt, L, 0); at = q + r; for (var k = 0; k < nn; k++) { var t0 = Math.PI * (1 - k / nn), t1 = Math.PI * (1 - (k + 1) / nn), x0 = q + r * Math.cos(t0), x1 = q + r * Math.cos(t1), z0 = zs + r * Math.sin(t0), z1 = zs + r * Math.sin(t1);
          poly([pt(x0, z0), pt(x1, z1), pt(x1, zt), pt(x0, zt)], L, { toward: tw }); poly([pt(x0, z0), pt(x1, z1), pt(x1, z1, dp), pt(x0, z0, dp)], D, { down: true }); var R1 = r + .16, R2 = r + .4; poly([pt(q + R1 * Math.cos(t0), zs + R1 * Math.sin(t0), -.06), pt(q + R1 * Math.cos(t1), zs + R1 * Math.sin(t1), -.06), pt(q + R2 * Math.cos(t1), zs + R2 * Math.sin(t1), -.06), pt(q + R2 * Math.cos(t0), zs + R2 * Math.sin(t0), -.06)], RF, { toward: tw }); }
        [[q - r, 1], [q + r, -1]].forEach(function (e, j) { if (j ? w < so.length - 1 : w > 0) return; poly([pt(e[0], base), pt(e[0], zs), pt(e[0], zs, dp), pt(e[0], base, dp)], D, { toward: ax === 'u' ? [0, e[1], 0] : [e[1], 0, 0] }); }); });
      on(ax, c, s, at, hi, base, zt, L, 0); }
    // solid parts left and right, columns between the arches
    (function () { var lo = AC[2] - AR, hi = AC[0] + AR; on('u', PU, -1, PS, lo, 0, ZP, W, 0); on('u', PU, -1, hi, PN, 0, ZP, W, 0); [0, 1].forEach(function (k) { var c = (AC[k] + AC[k + 1]) / 2; R.lathe(PU + .3, c, [[.3, ZF], [.3, ZF + .12], [.21, ZF + .2], [.19, 2.4], [.24, 2.5]], 10, W); box(PU, c - .3, PU + .6, c + .3, 2.5, 2.72, RF); });
      archWall('u', PU, -1, lo + .001, hi - .001, AC, AR, ZA, ZP, W, ZF); [[lo - .35, lo + .05], [hi - .05, hi + .35]].forEach(function (q) { on('u', PU, -1, q[0], q[1], 2.52, 2.72, RF, .1); }); })();
    [[PS, -1], [PN, 1]].forEach(function (q) { poly([[PU, q[0], 0], [UW, q[0], 0], [UW, q[0], 6.95], [PU, q[0], ZP]], W, { toward: [0, q[1], 0] }); }); on('u', -52.75, -1, PS, PN, 0, 5.2, WD, 0); poly([[PU + .5, PS, 4.6], [-52.7, PS, 4.6], [-52.7, PN, 4.6], [PU + .5, PN, 4.6]], WD, { down: true }); poly([[PU, PS, ZF], [UW, PS, ZF], [UW, PN, ZF], [PU, PN, ZF]], STEP);
    AC.forEach(function (c) { on('u', -52.75, -1, c - .9, c + .9, ZF, 2.55, TAN, .05); on('u', -52.75, -1, c - .02, c + .02, ZF, 2.55, DK, .07); });
    win('v', PS, -1, -54.6, -53.8, 1.7, 3.3, 2, 4, false); [0, 1].forEach(function (k) { box(PU - .4 - .35 * (1 - k), -7.95, PU, 1.6, -.1, .16 + .15 * k, STEP); });
    slope([-56.75, -10.95, 5.12], [-56.75, 4.55, 5.12], [UW, 4.4, 7.1], [UW, -10.4, 7.1], .8, .5); eave([-56.75, -10.95, 5.12], [-56.75, 4.55, 5.12], [-50, 0], .2); soffit([[-56.75, -10.95, 4.92], [-56.75, 4.55, 4.92], [PU, 4.55, 5.1], [PU, -10.95, 5.1]], REDP); [[-10.7, -1], [4.48, 1]].forEach(function (q) { poly([[-56.75, q[0], 4.92], [UW, q[0], 6.9], [UW, q[0], 7.1], [-56.75, q[0], 5.12]], REDP, { toward: [0, q[1], 0] }); }); on('u', UW, -1, -10.4, 4.4, 7.08, 7.2, RF, .15);

    /* the lower parts north of the gymnasium: a flat white roof with a tile edge, its cooling unit, and the small tiled room on the street */
    var NB = [[-45.3, 5.4], [-30, 5.4], [-30, 15], [-37, 15], [-37, 20.2], [-45.3, 20.2]]; R.walls(NB, 0, 8.45, W, 0, 0); R.cap(NB, [], 8.2, RF); on('u', -45.05, 1, 5.4, 19.2, 8.2, 8.45, RF, 0);
    for (m = 11.2; m < 18.8; m += 1.1) box(-45.55, m, -45.05, m + 1.1, 8.42, 8.64, TC[Math.floor(R.rand() * TC.length)]); pinnacle(-44.75, 19.6, 8.1);
    box(-41.4, 11.9, -31, 14.9, 8.2, 10, UNIT); box(-43.2, 12.2, -41.4, 14, 8.2, 9.5, DUCT); box(-31, 12.4, -28.9, 14.4, 8.2, 9.3, DUCT);
    box(-52, 11, -45.3, 15, 0, 4.4, W); slope([-52.9, 15.9, 4.42], [-52.9, 11, 4.42], [-45.35, 11, 6.7], [-45.35, 15.9, 6.7], 1, .7); eave([-52.9, 15.9, 4.42], [-52.9, 11, 4.42], [-45, 13]); poly([[-52, 15, 4.3], [-45.3, 15, 4.3], [-45.3, 15, 6.6]], W, { toward: [0, 1, 0] }); poly([[-52.9, 15.9, 4.2], [-45.3, 15.9, 6.5], [-45.3, 15.9, 6.7], [-52.9, 15.9, 4.42]], REDP, { toward: [0, 1, 0] });
    [11.9, 13.4].forEach(function (v) { win('u', -52, -1, v, v + 1, 1.5, 3.4, 2, 4, v < 12); });

    /* ================= the classroom wings: low tile roofs round three courts ================= */
    function gable(u0, u1, v0, vr, v1, z0, zr, z1, o) { // a wing along u: eaves at v0 (height z0) and v1 (z1), ridge at vr
      o = o || {}; var w0 = o.w0 == null ? v0 + .55 : o.w0, w1 = o.w1 == null ? v1 - .55 : o.w1, uw = u0 + (o.end == null ? .5 : o.end); slope([u0, v0, z0], [u1, v0, z0], [u1 + (o.x0 || 0), vr, zr], [u0, vr, zr]); slope([u1, v1, z1], [u0, v1, z1], [u0, vr, zr], [u1 + (o.x1 || 0), vr, zr]); eave([u0, v0, z0], [u1, v0, z0], [u0, vr]); eave([u0, v1, z1], [u1, v1, z1], [u0, vr]);
      function rf(v) { return (v < vr ? z0 + (zr - z0) * (v - v0) / (vr - v0) : z1 + (zr - z1) * (v1 - v) / (v1 - vr)) - .16; }
      on('v', w0, -1, uw, u1, 0, rf(w0), o.back || W, 0); on('v', w1, 1, uw, u1, 0, rf(w1), W, 0); soffit([[u0, v0, z0 - .2], [u1, v0, z0 - .2], [u1, w0, rf(w0)], [u0, w0, rf(w0)]], o.sof || SOF); soffit([[u0, v1, z1 - .2], [u1, v1, z1 - .2], [u1, w1, rf(w1)], [u0, w1, rf(w1)]]);
      if (o.end !== null) { poly([[uw, w0, 0], [uw, w1, 0], [uw, w1, rf(w1)], [uw, vr, zr - .16], [uw, w0, rf(w0)]], W, { toward: [-1, 0, 0] }); [[v0, z0, vr, zr], [vr, zr, v1, z1]].forEach(function (e) { poly([[u0, e[0], e[1] - .22], [u0, e[2], e[3] - .22], [u0, e[2], e[3]], [u0, e[0], e[1]]], REDP, { toward: [-1, 0, 0] }); poly([[uw + .02, vr - .28, zr - 1.05], [uw + .02, vr + .28, zr - 1.05], [uw + .02, vr, zr - .7]].map(function (q) { return [uw - .05, q[1], q[2]]; }), DK, { toward: [-1, 0, 0] }); }); } }
    // south wing with its white arcade on the parking court
    gable(-30.6, 14.4, -20.55, -14.6, -8.9, 4.7, 6.9, 4.85, { w0: -17.1, end: .25, sof: WD, x0: 0 });
    archWall('u', -30.4, -1, -20.35, -17.1, [-18.72], .98, 3.05, 4.62, W, 0); box(-30.4, -20.35, 8.2, -19.85, 4.05, 4.52, W);
    [-29.9, -27.6, -24.6, -21.3, -18.4, -15, -12.6, -10.1, -6.3, -3.9, -1.35, 1.3, 3.7, 6.1].forEach(function (u, k, l) { box(u - .23, -20.33, u + .23, -19.87, 0, 4.05, W); if (k && k < 6) { box(l[k - 1] + .23, -20.2, u - .23, -20, 0, .85, WL); box(l[k - 1] + .23, -20.28, u - .23, -19.92, .85, 1, REDP); } });
    [-25.5, -17, -8, 2].forEach(function (u) { on('v', -17.1, -1, u, u + 1.1, 0, 2.3, TAN, .04); }); box(-14.7, -15.6, -13.8, -14.7, 5.5, 8.35, W, RF);
    // middle wing (behind the gymnasium)
    gable(-30.4, 13, 2.9, 9, 15.05, 4.6, 6.45, 4.6, {});
    // the short north wing and the long one with red posts
    gable(-2.1, 15, 26.75, 33, 38.7, 4.6, 6.4, 4.65, {}); gable(-11.8, 15.4, 49.65, 57.6, 61.55, 3.6, 6.6, 4.75, { w0: 53.2, sof: RED });
    [-11, -8, -4.9, -1.4, 1.8, 5.2, 8.5].forEach(function (u) { box(u - .13, 50.05, u + .13, 50.35, 0, 3.35, REDP); }); box(-11.5, 50.05, 9, 50.35, 3.3, 3.55, REDP); win('u', -11.3, -1, 54.85, 55.75, 2.4, 3.95, 3, 4, true); on('u', -11.3, -1, 53.35, 54.2, .3, 2.4, TAN, .05);
    // low flat roof with ducts between the gymnasium and the inner court
    box(-28.4, -9.2, -20.4, 3, 0, 4.3, W, P('#a8a49b', .01)); box(-27, -7.8, -22, -6.2, 4.3, 5.2, DUCT); box(-24.5, -6.2, -23.3, -1, 4.3, 5, DUCT);

    /* ================= the long building on Las Vegas Boulevard ================= */
    // its south part: ridge roof, white arcade on the court side
    slope([8, -57.2, 4.68], [8, -20.6, 4.68], [13.8, -14.6, 6.9], [13.8, -57.2, 6.9]); slope([20.4, -13, 4.75], [20.4, -57.2, 4.75], [13.8, -57.2, 6.9], [13.8, -13, 6.9]); eave([8, -57.2, 4.68], [8, -20.6, 4.68], [14, -30]); eave([20.4, -57.2, 4.75], [20.4, -10.5, 4.75], [14, -30]);
    on('u', 11.4, -1, -56.8, -17, 0, 5.7, W, 0); on('u', 19.8, 1, -56.8, -10.5, 0, 4.75, W, 0); poly([[11.4, -56.8, 0], [19.8, -56.8, 0], [19.8, -56.8, 4.8], [13.8, -56.8, 6.75], [11.4, -56.8, 5.8]], W, { toward: [0, -1, 0] }); poly([[8.1, -56.8, 4.05], [11.4, -56.8, 4.05], [11.4, -56.8, 5.8], [8.1, -56.8, 4.55]], W, { toward: [0, -1, 0] }); poly([[8, -57.2, 4.46], [13.8, -57.2, 6.68], [13.8, -57.2, 6.9], [8, -57.2, 4.68]], REDP, { toward: [0, -1, 0] }); poly([[20.4, -57.2, 4.5], [13.8, -57.2, 6.68], [13.8, -57.2, 6.9], [20.4, -57.2, 4.75]], REDP, { toward: [0, -1, 0] }); soffit([[8, -57.2, 4.46], [8, -20.6, 4.46], [11.4, -20.6, 4.5], [11.4, -57.2, 4.5]], WD); soffit([[19.8, -57.2, 4.55], [19.8, -10.5, 4.55], [20.4, -10.5, 4.52], [20.4, -57.2, 4.52]]);
    box(8.2, -56.8, 8.66, -20.1, 4.05, 4.5, W); for (i = 0; i < 12; i++) box(8.2, -56.8 + i * 3.31, 8.66, -56.34 + i * 3.31, 0, 4.05, W); [-53, -45, -37, -29].forEach(function (v) { on('u', 11.4, -1, v, v + 1.1, 0, 2.3, TAN, .04); });
    // its north part: a low slope over the walk on the court side, a wall with small vents above it, and a long slope down to the Boulevard
    slope([9.2, -8.9, 3.62], [9.2, 49.6, 3.62], [15.3, 49.6, 5.9], [15.3, -8.9, 5.9]); eave([9.2, -8.9, 3.62], [9.2, 49.6, 3.62], [15, 20]); soffit([[9.2, -8.9, 3.4], [9.2, 49.6, 3.4], [12.4, 49.6, 4.5], [12.4, -8.9, 4.5]], RED); on('u', 12.4, -1, -8.9, 53.2, 0, 4.7, W, 0);
    on('u', 15.3, -1, -14.6, 57.6, 5, 7.02, W, 0); on('u', 15.3, -1, 15.5, 57.6, 7, 7.18, REDP, .15); [27.4, 22.5, 17.7, 49.4, 43.8, 38.3, 32.9, -6.6, -10.7].forEach(function (v) { on('u', 15.3, -1, v - .45, v + .45, 6.17, 6.5, VENT, .04); });
    [16, 19.4, 22.8, 26, 39.6, 43, 46.4, 49.7].forEach(function (v) { box(9.55, v - .13, 9.85, v + .13, 0, 3.3, REDP); });
    slope([20.95, 49.5, 4.75], [20.95, 15.4, 4.75], [15.2, 15.4, 7.18], [15.2, 49.5, 7.18]); eave([20.95, 49.5, 4.75], [20.95, 15.4, 4.75], [15, 30]); on('u', 20.35, 1, 15.4, 49.6, 0, 4.85, W, 0); soffit([[20.35, 15.4, 4.55], [20.35, 49.5, 4.55], [20.95, 49.5, 4.53], [20.95, 15.4, 4.53]]);
    /* the taller hall in the middle, with a dark red eave, and the lower hipped roofs beside it */
    function hip(u0, v0, u1, v1, z, zr, run, o) { // eaves ring at z, ridge along the longer side
      o = o || {}; var along = (v1 - v0) > (u1 - u0), a, b, k; if (along) { a = [(u0 + u1) / 2, v0 + run, zr]; b = [(u0 + u1) / 2, v1 - run, zr]; if (b[1] < a[1]) a[1] = b[1] = (v0 + v1) / 2; } else { a = [u0 + run, (v0 + v1) / 2, zr]; b = [u1 - run, (v0 + v1) / 2, zr]; if (b[0] < a[0]) a[0] = b[0] = (u0 + u1) / 2; }
      var A = [u0, v0, z], B = [u1, v0, z], C = [u1, v1, z], D = [u0, v1, z]; if (along) { slope(A, B, a, a); slope(B, C, b, a); slope(C, D, b, b); slope(D, A, a, b); } else { slope(A, B, b, a); slope(B, C, b, b); slope(C, D, a, b); slope(D, A, a, a); }
      var q = [A, B, C, D]; for (k = 0; k < 4; k++) eave(q[k], q[(k + 1) % 4], [(u0 + u1) / 2, (v0 + v1) / 2], o.f || .24); R.cap([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], [], z - (o.f || .24), RED, true); }
    box(12.9, -4.7, 20.9, 15.5, 0, 7.15, W); hip(12.4, -5.2, 21.4, 16, 7.5, 9.65, 4.8, { f: .4 }); [13.7, 10.05, .87, -2.82].forEach(function (v) { on('u', 12.9, -1, v - .45, v + .45, 6.38, 6.72, VENT, .04); });
    box(15.3, -13, 20.4, -4.7, 4.5, 6.6, W); hip(15, -13.3, 20.7, -4.6, 6.7, 8.2, 3.6); box(20.8, -10, 27.7, .8, 0, 4.7, W); hip(20.4, -10.5, 28.2, 1.3, 4.9, 7, 4.2);
    box(15.3, 50, 27.4, 61, 0, 4.6, W); hip(15.1, 49.5, 27.9, 61.5, 4.75, 7.4, 6.2);
    // the Boulevard entrance: two arches in the hall's wall; the old windows in groups between plain wall
    [4.75, 8.35].forEach(function (c, k) { var o = [], r = 1.5, j; for (j = 0; j <= 10; j++) o.push([20.96, c + r * Math.cos(Math.PI * j / 10), 3 + r * Math.sin(Math.PI * j / 10)]); o.push([20.96, c - r, .15], [20.96, c + r, .15]); poly(o, P('#6b645b', .01), { toward: [1, 0, 0] }); for (j = 0; j < 10; j++) { var t = Math.PI * j / 10, t1 = Math.PI * (j + 1) / 10; poly([[21, c + r * Math.cos(t), 3 + r * Math.sin(t)], [21, c + r * Math.cos(t1), 3 + r * Math.sin(t1)], [21, c + 1.85 * Math.cos(t1), 3 + 1.85 * Math.sin(t1)], [21, c + 1.85 * Math.cos(t), 3 + 1.85 * Math.sin(t)]], RF, { toward: [1, 0, 0] }); } on('u', 20.96, 1, c - .8, c + .8, .15, 2.7, k ? GLS : DK, .03); }); [2.95, 6.55, 10.15].forEach(function (v) { R.lathe(21.1, v, [[.3, 0], [.2, .25], [.18, 2.6], [.3, 3]], 8, RF); });
    [[-55.2, 19.8], [-44.8, 19.8], [-34.4, 19.8], [-24, 19.8], [17.6, 20.35], [28, 20.35], [38.4, 20.35]].forEach(function (g, q) { [0, 2.35, 4.7].forEach(function (d, k) { var v = g[0] + d; win('u', g[1], 1, v, v + 1.85, .35, 2.5, 4, 3, (q * 3 + k) % 5 === 2); win('u', g[1], 1, v, v + 1.85, 2.72, 3.75, 4, 2, (q * 3 + k) % 5 === 2); }); });
    [-8.6, -5.4, -2.2].forEach(function (v, k) { win('u', 27.7, 1, v, v + 1.7, .6, 3.6, 3, 5, k === 1); }); [51.6, 54.6, 57.6].forEach(function (v) { win('u', 27.4, 1, v, v + 1.85, .35, 3.7, 4, 5, false); });

    /* ================= the ground the school itself paves, the gate piers, a few of its trees ================= */
    R.paving([[-52, -21], [-50, -16.6], [-30.6, -16.6], [-30.6, -20.4], [7.8, -20.4], [7.8, -57], [4.4, -57], [4.4, -26], [-30, -25.4]], { size: 1.5, color: '#9a7466' }); R.paving([[-44, 21], [-36, 21], [-36, 15.6], [8.8, 15.6], [8.8, 26.4], [-2.4, 26.4], [-2.4, 39], [8.8, 39], [8.8, 49.4], [-44, 49.4]], { size: 2.4, color: '#a69a88' });
    [[-24.5, 45.5, 5.2, 3.6], [-37.5, 35.5, 5.6, 3.8]].forEach(function (q) { var o = [], k; for (k = 0; k < 22; k++) o.push([q[0] + q[2] * Math.cos(k / 22 * 6.2832), q[1] + q[3] * Math.sin(k / 22 * 6.2832)]); R.grass(o, [], .16); });
    [[-58, -23.4], [-58, -25.8], [-57.6, -28.2], [-57.4, -34.6]].forEach(function (q, k) { var h = k === 1 ? 1.9 : 2.5; box(q[0] - .45, q[1] - .45, q[0] + .45, q[1] + .45, 0, h, W); box(q[0] - .55, q[1] - .55, q[0] + .55, q[1] + .55, h, h + .14, RF); }); [[-25.35, -23.85], [-27.75, -26.25]].forEach(function (q) { box(-58.1, q[0], -57.9, q[1], 0, .35, W); [.5, 1.55].forEach(function (z) { box(-58.03, q[0], -57.97, q[1], z, z + .06, IRON); }); for (var v = q[0] + .15; v < q[1]; v += .3) box(-58.02, v - .02, -57.98, v + .02, .4, 1.75, IRON); });
    [[-61.8, -13.6, 3.7], [-61.8, -19.1, 4], [-61.5, -23.4, 3.7], [-59.6, 8, 3.8], [-48.9, -20.4, 4], [-44.5, -21.4, 4.2], [-34.1, -21.6, 4.4], [-24.1, -22.6, 4], [-13.9, -22.6, 4], [-3, -22.8, 3.8], [-14, -2, 4.6], [-2, -5, 5], [4, -1, 4.6], [-34, 25, 3.6], [-26, 30, 3.8], [-18, 26, 3.6], [-14, 35, 3.8], [-30, 48, 3.8]].forEach(function (q) { R.tree(q[0], q[1], { h: q[2], r: q[2] * .36 }); });

    var r = R.finish();
    r.masks = [[[-57, -10.9], [-52.4, -10.9], [-52.4, -16.8], [-30.8, -16.8], [-30.8, -20.7], [7.8, -20.7], [7.8, -57.2], [20.4, -57.2], [20.4, -10.5], [28.2, -10.5], [28.2, 1.3], [21, 1.3], [21, 49.4], [28, 49.4], [28, 61.6], [-12, 61.6], [-12, 49.5], [8.8, 49.5], [8.8, 15.2], [-37, 15.2], [-37, 20.4], [-45.4, 20.4], [-45.4, 15.9], [-53, 15.9], [-53, 4.6], [-57, 4.6]]];
    if (/[?&]lmstats=(1|701)/.test(location.search)) console.log('LMSTATS L-fifth-street-school tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
