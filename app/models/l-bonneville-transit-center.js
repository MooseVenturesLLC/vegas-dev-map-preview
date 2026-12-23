/* Landmark: the Bonneville Transit Center, 101 East Bonneville Avenue (the bus station). Not a project: no dot, no card.
   Sources and every figure: models/notes-bonneville-transit-center.md (2026-12-23).
   - Outline: OpenStreetMap way 135294141.
   - Look, heights and every place: six Wikimedia Commons photographs (2011-06-10, 2011-08-09, 2015-09-14), fitted together to the outline.
   Drawn in the building's own grid, which the definition turns: u along Bonneville Avenue toward the south-east, v from the bus yard toward Bonneville Avenue. */
(function () {
'use strict';
VDMModels.define('L-bonneville-transit-center', {
  name: 'Bonneville Transit Center',
  category: 'Non-Tourism',
  lng: -115.14913, lat: 36.164632,
  clear: 8, rot: -28.3,
  note: 'Outline: OpenStreetMap way 135294141. Look and heights: six Wikimedia Commons photographs of 2011 and 2015 fitted together (roof over the terrace 20 m, hall roof 14.3 m, offices 12.5 m, measured by us). ' +
    'The long bus canopy is drawn only as far as the photographs show it; it goes on to the east. The other bus shelters are left out. The west side of the offices is in no picture: a plain wall.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#c2bbb0', glass: '#4a6f6d', coat: .35, light: '#ffe2ae' } });
    var P = R.L.paint, i, k;
    var MET = P('#b5ada2', .02), MET2 = P('#aaa297', .02), RIB = P('#8f8880', .01), RIBT = P('#878179', .01), SOF = P('#7c766f', .01), DECK = P('#8c867d', .01), WH = P('#d6d1c7', .02), BRN = P('#8a6a4c', .02), TAN = P('#a97e4e', .02), SEAM = P('#9b9489', .01),
      BLU = P('#233c78', .02), BLUD = P('#1c3062', .01), SCR = R.L.mesh('#264482', .42, .1), SCR2 = P('#243e78', .02), DG = P('#2f3336', .01), DG2 = P('#3a3f41', .01), LIT = R.L.light('#ffd9a0', .45), TG = P('#5b8480', .02), TG2 = P('#4d7472', .02), TG3 = P('#6b938d', .02), BLK = P('#a39d93', .01), BLK2 = P('#968f85', .01),
      PV = R.L.solar(), CON = P('#a19a8e', .01), LOU = P('#b9b4aa', .01), SAIL = P('#dcd6c8', .04);
    function poly(p, L, o) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, o); }
    function box(u0, v0, u1, v1, z0, z1, L, T) { R.box((u0 + u1) / 2, (v0 + v1) / 2, z0, u1 - u0, v1 - v0, z1 - z0, 0, L, T || L); }
    function on(ax, c, s, a0, a1, z0, z1, L, off) { var o = c + s * (off || 0); poly(ax === 'u' ? [[o, a0, z0], [o, a1, z0], [o, a1, z1], [o, a0, z1]] : [[a0, o, z0], [a1, o, z0], [a1, o, z1], [a0, o, z1]], L, { toward: ax === 'u' ? [s, 0, 0] : [0, s, 0] }); }
    function mem(a, b, w, L) { R.member(a, b, w, w, L); }
    /* height of a roof line at u: points [u, z], smoothed */
    function line(pts) { return function (u) { var j; if (u >= pts[0][0]) return pts[0][1]; for (j = 1; j < pts.length; j++) if (u >= pts[j][0]) { var a = pts[Math.max(0, j - 2)], b = pts[j - 1], c = pts[j], d = pts[Math.min(pts.length - 1, j + 1)], h = c[0] - b[0], t = (u - b[0]) / h, m0 = (c[1] - a[1]) / ((c[0] - a[0]) || 1), m1 = (d[1] - b[1]) / ((d[0] - b[0]) || 1), t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * h * m1; } return pts[pts.length - 1][1]; }; }
    /* a roof ribbon along u: a thin upright edge, then a face sloping in under it, then the flat underside */
    function ribbon(f, uE, uW, vS, vN, n, o) {
      o = o || {}; var lip = o.lip || .38, th = o.th || 1.08, ins = o.ins || .95, eE = o.eE == null ? ins * 1.3 : o.eE, eW = o.eW == null ? ins * 1.3 : o.eW, j;
      function S(u) { return typeof vS === 'function' ? vS(u) : vS; }
      for (j = 0; j < n; j++) { var a = uE + (uW - uE) * j / n, b = uE + (uW - uE) * (j + 1) / n, za = f(a), zb = f(b), m = (a + b) / 2, s = S(m), ia = j ? a : a - eE, ib = j === n - 1 ? b + eW : b, ya = f(ia), yb = f(ib);
        R.asRoof(function () { poly([[a, s, za], [b, s, zb], [b, vN, zb], [a, vN, za]], RIBT); });
        poly([[a, vN, za - lip], [b, vN, zb - lip], [b, vN, zb], [a, vN, za]], RIBT, { toward: [0, 1, 0] }); poly([[ia, vN - ins, ya - th], [ib, vN - ins, yb - th], [b, vN, zb - lip], [a, vN, za - lip]], RIB, { toward: [0, 1, -.6] });
        if (!(o.hideS && o.hideS(m))) { poly([[a, s, za - lip], [b, s, zb - lip], [b, s, zb], [a, s, za]], RIBT, { toward: [0, -1, 0] }); poly([[ia, s + ins, ya - th], [ib, s + ins, yb - th], [b, s, zb - lip], [a, s, za - lip]], RIB, { toward: [0, -1, -.6] }); }
        poly([[ia, s + ins, ya - th], [ib, s + ins, yb - th], [ib, vN - ins, yb - th], [ia, vN - ins, ya - th]], o.sof || SOF, { down: true }); }
      [[uE, -eE, 1], [uW, eW, -1]].forEach(function (e) { var z = f(e[0]), y = f(e[0] + e[1]), s = S(e[0] + e[1] * .5); poly([[e[0], s, z - lip], [e[0], vN, z - lip], [e[0], vN, z], [e[0], s, z]], RIBT, { toward: [e[2], 0, 0] }); poly([[e[0] + e[1], s + ins, y - th], [e[0] + e[1], vN - ins, y - th], [e[0], vN, z - lip], [e[0], s, z - lip]], RIB, { toward: [e[2], 0, -.6] }); });
    }
    /* a glass wall whose top follows a roof: panes between a0 and a1, mullions, cross bars at the heights given */
    function glassV(c, s, a0, a1, z0, top, bars, w, cols, lit) { var n = Math.max(1, Math.round((a1 - a0) / w)), j; for (j = 0; j < n; j++) { var a = a0 + (a1 - a0) * j / n, b = a0 + (a1 - a0) * (j + 1) / n, zs = [z0].concat(bars.filter(function (z) { return z > z0 + .2 && z < Math.min(top(a), top(b)) - .2; })), q; for (q = 0; q < zs.length; q++) { var last = q === zs.length - 1, L = lit && (j * 7 + q * 5 + (j * q) % 4) % lit === 1 ? LIT : cols[(j * 2 + q + (j * j) % 5) % cols.length]; poly([[a, c, zs[q]], [b, c, zs[q]], [b, c, last ? top(b) : zs[q + 1]], [a, c, last ? top(a) : zs[q + 1]]], L, { toward: [0, s, 0] }); if (q) on('v', c, s, a, b, zs[q] - .04, zs[q] + .04, WH, .04); } if (j) on('v', c, s, a - .03, a + .03, z0, top(a), DG2, .03); } }

    /* roof lines, read from photographs of both sides (they agree within .2 m) */
    var hall = line([[18.65, 14.25], [15.2, 13.6], [9.9, 12.65], [5, 11.6], [1.4, 10.95], [-1.8, 10.3], [-6, 9.4]]);
    var wave = line([[17, 5.3], [12.6, 5.45], [9.7, 5.8], [6.8, 6.65], [3.2, 7.6], [.5, 8.05], [-1.7, 8.65], [-3.3, 9], [-4.8, 9.25], [-6.1, 9.35], [-7.5, 9.2], [-9, 8.87], [-11, 8.6], [-12.5, 8.58], [-15, 8.75], [-18.7, 9.17]]);
    var third = line([[6.5, 12.2], [3.4, 12.75], [1.3, 13], [-1, 13.42], [-2.2, 13.65], [-4.8, 13.95], [-6.4, 14.1], [-8, 14.2], [-9.6, 14.12], [-11.4, 13.9], [-14.6, 13.65]]);
    var wing = line([[20.85, 20], [16, 19.75], [11, 19.3], [6.4, 18.87], [.6, 18.22], [-2.5, 17.92], [-6.4, 17.85], [-10.1, 18.25], [-12.9, 18.65], [-15.9, 19.08]]);
    var can = line([[48, 9.8], [44.5, 9.5], [41.5, 9.05], [37.7, 8.75], [34.7, 8.42], [32.2, 8.2], [29.2, 8.22], [26.5, 8.5], [22.7, 9.1], [19.6, 9.72]]);

    /* ================= the offices, south part ================= */
    var S0 = -25.5, W0 = -14.4, E0 = 18, ZT = 12.47, ZD = 12;
    // the big metal frame: a band along the top that comes down at the west end
    on('v', S0, -1, W0, -5.7, 3.3, ZT, MET); on('v', S0, -1, -5.7, E0, 8.8, ZT, MET); on('u', W0, -1, S0, -2.9, 0, ZT, MET2); poly([[-5.7, S0, 8.8], [E0, S0, 8.8], [E0, S0 + .9, 8.8], [-5.7, S0 + .9, 8.8]], SOF, { down: true }); poly([[-5.7, S0, 3.3], [-5.7, S0 + .9, 3.3], [-5.7, S0 + .9, 8.8], [-5.7, S0, 8.8]], MET2, { toward: [1, 0, 0] });
    [6.1, 7.95, 9.8, 11.4].forEach(function (z) { on('v', S0, -1, W0, z > 8.8 ? E0 : -5.7, z - .02, z + .02, SEAM, .02); }); for (i = 0; i < 9; i++) on('v', S0, -1, W0 + 3.6 * (i + 1) - .02, W0 + 3.6 * (i + 1) + .02, i > 1 ? 8.8 : 3.3, ZT, SEAM, .02);
    // dark glass in the gap, and the box standing in it
    on('v', S0 + .6, -1, -5.7, 16.65, 2.9, 8.85, DG); for (i = 0; i < 17; i++) on('v', S0 + .6, -1, -5.7 + i * 1.32 - .03, -5.7 + i * 1.32 + .03, 8, 8.8, WH, .03); box(-4.4, -26.3, 16.62, S0 + .4, 3.1, 8.05, MET, MET2); [4.75, 6.4].forEach(function (z) { on('v', -26.3, -1, -4.4, 16.6, z - .02, z + .02, SEAM, .02); }); for (i = 1; i < 6; i++) on('v', -26.3, -1, -4.4 + 3.5 * i - .02, -4.4 + 3.5 * i + .02, 3.1, 8.05, SEAM, .02);
    // block base, strip window, the walled yard in front
    on('v', S0 + .3, -1, W0, 16.65, 0, 3.3, BLK); on('v', S0 + .3, -1, -12.8, -5.9, 2.6, 3.22, DG, .05); for (i = 0; i < 6; i++) on('v', S0 + .3, -1, -12.8 + 1.38 * i - .03, -12.8 + 1.38 * i + .03, 2.6, 3.22, WH, .08);
    box(-2.6, -28.5, 8.2, -28.25, 0, 2.9, BLK); box(8, -28.5, 8.2, S0, 0, 2.9, BLK2); box(-2.6, -28.5, -2.4, S0, 0, 2.9, BLK2); on('v', S0 + .1, -1, 9, 14.6, .1, 2.9, SCR2, 0); [9, 10.9, 12.8, 14.6].forEach(function (u) { on('v', S0 + .1, -1, u - .05, u + .05, .1, 2.9, BLUD, .03); }); on('v', S0 + .1, -1, 9, 14.6, 1.45, 1.55, BLUD, .03);
    // the side to the buses: metal rim, brown panels, tall dark glass
    on('u', E0, 1, S0, -10.3, 11.75, ZT, MET); on('u', E0, 1, S0, -24.65, 8.8, 11.75, MET); on('u', 17.55, 1, -24.65, -10.3, 8.9, 11.75, BRN); on('u', 17.55, 1, -24.65, -10.3, 8.9, 9.75, TAN, .03); poly([[E0, S0, 11.75], [E0, -10.3, 11.75], [17.55, -10.3, 11.75], [17.55, S0, 11.75]], SOF, { down: true }); poly([[17.55, -25, 8.9], [17.55, -10.3, 8.9], [16.65, -10.3, 8.9], [16.65, -25, 8.9]], SOF, { down: true });
    (function () { var n = 9, a = -25, b = -10.6, zs = [0, .9, 2.6, 3.1, 4.3, 6.4, 8.1, 8.9], q; for (i = 0; i < n; i++) for (q = 0; q < 7; q++) on('u', 16.65, 1, a + (b - a) * i / n, a + (b - a) * (i + 1) / n, zs[q], zs[q + 1], (i * 5 + q * 3) % 13 === 2 && q > 3 ? LIT : (i + q) % 3 ? DG : DG2); for (i = 0; i <= n; i++) on('u', 16.65, 1, a + (b - a) * i / n - .035, a + (b - a) * i / n + .035, 0, 8.9, WH, .05); zs.slice(1, 7).forEach(function (z) { on('u', 16.65, 1, a, b, z - .035, z + .035, WH, .06); }); })();
    on('v', -25, -1, 16.6, 16.65, 0, 8.8, DG); box(16.7, -24.6, 17.5, -10.6, 8.55, 8.68, WH);
    R.cap([[W0, S0], [E0, S0], [E0, -2.9], [W0, -2.9]], [], ZD, DECK); on('v', S0 + .3, 1, W0, E0, ZD, ZT, MET2); on('u', E0 - .3, -1, S0, -10.3, ZD, ZT, MET2); on('u', W0 + .3, 1, S0, -2.9, ZD, ZT, MET2); poly([[W0, S0, ZT], [E0, S0, ZT], [E0, S0 + .3, ZT], [W0, S0 + .3, ZT]], RIBT); poly([[E0, S0, ZT], [E0, -10.3, ZT], [E0 - .3, -10.3, ZT], [E0 - .3, S0, ZT]], RIBT); poly([[W0, S0, ZT], [W0, -2.9, ZT], [W0 + .3, -2.9, ZT], [W0 + .3, S0, ZT]], RIBT);
    /* the blue screen round the roof terrace, posts behind it */
    [[[-8, -22.85], [11.8, -22.85]], [[11.8, -22.85], [11.8, -10.3]], [[-8, -22.85], [-8, -3]]].forEach(function (e) { var A = e[0], B = e[1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(l / 1.45), j; R.surface(function (s, t) { return [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, 12.35 + 2.5 * t]; }, 1, 1, SCR, { both: true }); for (j = 0; j <= n; j++) mem([A[0] + (B[0] - A[0]) * j / n, A[1] + (B[1] - A[1]) * j / n, ZD], [A[0] + (B[0] - A[0]) * j / n, A[1] + (B[1] - A[1]) * j / n, 14.85], .08, BLUD); mem([A[0], A[1], 14.85], [B[0], B[1], 14.85], .1, BLU); });

    /* ================= the blue stair tower ================= */
    var TU = 18.15, TS = -10.3, TN = -2.88, TZ = 16.6;
    on('u', 17.2, 1, TS, TN, 0, 12.6, DG); [[TS, -9.3], [-6.3, TN]].forEach(function (q) { on('u', TU, 1, q[0], q[1], .1, 10.35, SCR2); on('u', TU, -1, q[0], q[1], .1, 10.35, BLUD); }); on('u', TU, 1, TS, TN, 10.35, 13.5, SCR2);
    on('v', TS, -1, 17.2, TU, .1, 13.5, SCR2); on('v', TS, -1, 12.9, 17.2, ZD, 13.5, SCR2); on('v', TN, 1, 12.9, TU, 9, 13.5, SCR2); [[[TU, TS], [TU, TN]], [[12.9, TS], [TU, TS]], [[12.9, TN], [TU, TN]]].forEach(function (e) { var A = e[0], B = e[1], j, n = 6; R.surface(function (s, t) { return [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, 13.5 + (TZ - 13.5) * t]; }, 1, 1, SCR, { both: true }); for (j = 0; j <= n; j++) mem([A[0] + (B[0] - A[0]) * j / n, A[1] + (B[1] - A[1]) * j / n, 13.5], [A[0] + (B[0] - A[0]) * j / n, A[1] + (B[1] - A[1]) * j / n, TZ], .07, BLUD); mem([A[0], A[1], TZ], [B[0], B[1], TZ], .12, BLU); mem([A[0], A[1], 13.5], [B[0], B[1], 13.5], .12, BLU); });
    for (i = 1; i < 6; i++) on('u', TU, 1, TS + 1.24 * i - .025, TS + 1.24 * i + .025, i > 0 && i < 4 ? 10.35 : .1, 13.5, BLUD, .02); [2.3, 4.6, 6.9, 9.2, 11.4].forEach(function (z) { on('u', TU, 1, TS, z < 10 ? -9.3 : TN, z - .04, z + .04, BLU, .03); on('u', TU, 1, -6.3, TN, z - .04, z + .04, BLU, .03); });
    on('u', 17.2, 1, -9.3, -6.3, 9.3, 10.4, MET, .05); on('u', 17.2, 1, -9.3, -6.3, 3, 4.2, MET, .05); [-8.9, -7.8, -6.7].forEach(function (v) { on('u', 17.2, 1, v - .04, v + .04, 0, 9.3, WH, .06); }); [2.4, 5.9, 7.6].forEach(function (z) { on('u', 17.2, 1, -9.3, -6.3, z - .04, z + .04, WH, .07); });
    box(16.6, TN, 17.5, -.9, 0, 11.9, TAN, MET2);
    // white posts and the high roof over the terrace
    [16, 9, 2, -5, -12].forEach(function (u) { [-9.8, -3.6].forEach(function (v) { R.cyl(u, v, .2, ZD, wing(u) - 1, 8, WH); }); }); mem([16, -9.8, 12.2], [12.4, -9.8, 16.4], .12, WH);
    ribbon(wing, 20.85, -15.9, -10.75, -2.42, 22, { th: 1.15, ins: 1.5 });

    /* ================= the glass hall ================= */
    var GU = 17, GN = 19.45, GW = -13.45, BE = 11.9, BW = 1.9;
    function uH(u) { return hall(u) - 1.02; } function uW(u) { return wave(u) - 1.02; }
    // east side: white round columns, tall panes, the entrance under its own small roof
    (function () { var cs = [0, 4.7, 9.5, 14.2, 18.9], zt = 13.1, bars = [2.9, 5.2, 7.8, 10.7], a, b, q, j; for (j = 0; j < 4; j++) for (k = 0; k < 3; k++) { a = cs[j] + (cs[j + 1] - cs[j]) * k / 3; b = cs[j] + (cs[j + 1] - cs[j]) * (k + 1) / 3; var zs = [0].concat(bars, [zt]); for (q = 0; q < 5; q++) on('u', GU, 1, a, b, zs[q], zs[q + 1], q === 0 ? (j < 2 ? DG2 : TG2) : (j * 5 + k * 2 + q * 3) % 11 === 1 ? LIT : [TG, TG2, TG3][(j + k + q) % 3]); on('u', GU, 1, a - .04, a + .04, 0, zt, DG2, .04); } bars.forEach(function (z) { on('u', GU, 1, 0, GN, z - .05, z + .05, WH, .05); }); on('u', GU, 1, 18.9, GN, 0, zt, TG); on('u', GU, 1, -.9, 0, 0, 12.9, TG2);
      cs.forEach(function (v) { R.cyl(17.3, v, .33, 0, 13, 10, WH); }); box(17, 1.2, 18.7, 9.9, 3.95, 4.3, MET, RIBT); on('u', GU, 1, 5.9, 8.6, 0, 2.6, WH, .06); on('u', GU, 1, 6.05, 7.2, .1, 2.45, LIT, .09); on('u', GU, 1, 7.3, 8.45, .1, 2.45, DG2, .09); })();
    // white frames and stretched sails that shade the east side
    [-.1, 19.1].forEach(function (v) { mem([19.1, v, 4.4], [19.1, v, 11.7], .22, WH); mem([19.1, v, 11.7], [17.4, v, 12.4], .18, WH); [4.4, 6.2, 8, 9.8].forEach(function (z) { mem([19.1, v, z], [17.4, v, z + .1], .13, WH); }); });
    [10.9, 9.1, 7.3, 5.6].forEach(function (z, r) { for (var j = 0; j < 4; j++) { var v0 = -.1 + 4.8 * j, up = (j + r) % 2 ? 1 : -1; R.surface(function (s, t) { var pinch = 1 - 1.5 * s * (1 - s); return [18.25 + (t - .5) * 1.7 * pinch, v0 + 4.8 * s, z + up * (.42 * (s - .5) * 2) * (t > .5 ? 1 : -1) * .8 + .15 * Math.cos(s * 6.28)]; }, 4, 1, SAIL, { both: true }); } mem([19.1, -.1, z - .3], [19.1, 19.1, z - .3], .07, WH); });
    // Bonneville side: glass, the blue wall with its louvre and slot window, glass again under the wave
    glassV(GN, 1, BE, GU, 0, uH, [2.7, 5.1, 7.8, 10.3], 1.25, [TG, TG2, TG3], 17); glassV(GN, 1, BW, BE, 7.75, uH, [10.2], 1.6, [TG2, TG, TG3], 0); on('v', GN, 1, BW, BE, 0, 7.75, BLU);
    glassV(GN, 1, GW, BW, 0, function (u) { return uW(u) + .06; }, [1, 2.7, 5.1, 7.2], 1.55, [TG2, P('#456562', .02), P('#3f5a58', .02)], 11);
    poly([[9.3, GN + .06, 5], [3.3, GN + .06, 5], [3.3, GN + .06, 6.15]], LOU, { toward: [0, 1, 0] }); poly([[10.7, GN + .06, 6.75], [3.1, GN + .06, 6.75], [3.1, GN + .06, 6.95], [10.7, GN + .06, 7.25]], LOU, { toward: [0, 1, 0] }); on('v', GN, 1, 4.5, 10.4, 2.4, 2.76, DG, .05); on('v', GN, 1, 12.1, 16.1, 0, 2.7, WH, .05); [12.25, 13.6, 14.95].forEach(function (u) { on('v', GN, 1, u, u + 1.2, .1, 2.55, DG2, .08); });
    // the corner that steps back under the wave; the glass behind the west columns (its line is assumed)
    [[10.6, GN]].forEach(function (q) { on('u', GW, -1, q[0], q[1], 0, 7.5, TG2); [1, 2.7, 5.1].forEach(function (z) { on('u', GW, -1, q[0], q[1], z - .04, z + .04, WH, .04); }); [13.5, 16.5].forEach(function (v) { on('u', GW, -1, v - .03, v + .03, 0, 7.5, DG2, .04); }); });
    on('v', 10.6, 1, -15, GW, 0, 7.6, TG2); (function () { var n = 8, a, b; for (i = 0; i < n; i++) { a = -2.9 + 13.5 * i / n; b = -2.9 + 13.5 * (i + 1) / n; on('u', -15, -1, a, b, 0, 2.7, DG2); on('u', -15, -1, a, b, 2.7, 7.7, i % 4 === 2 ? LIT : [TG2, TG][i % 2]); on('u', -15, -1, a - .03, a + .03, 0, 7.7, WH, .04); } on('u', -15, -1, -2.9, 10.6, 2.66, 2.74, WH, .05); })(); on('v', -2.9, -1, -15, W0, 0, 7.7, MET2);
    // round columns under the wave
    [[11.3, 23.4], [1.5, 23.3], [-8.1, 23.3], [-17.3, 23.4], [-17.3, 18.2], [-17.3, 13.3], [-17.3, 8.3], [-17.3, 3], [-17.3, -2]].forEach(function (c) { R.cyl(c[0], c[1], .36, 0, uW(c[0]) + .05, 10, WH); });
    ribbon(hall, 18.65, -6, -1.53, 20.3, 14, { eW: 0 });
    ribbon(third, 6.5, -14.6, -2, 10.75, 16, { eE: 0 }); glassV(9.6, 1, -13.2, 1, 8, function (u) { return third(u) - 1.02; }, [11.6], 1.75, [TG2, TG], 5); on('u', -13.2, -1, -1, 9.6, 8, 12.7, TG2); [2, 5].forEach(function (v) { on('u', -13.2, -1, v - .04, v + .04, 8, 12.7, WH, .04); });
    ribbon(wave, 17, -18.7, function (u) { return u > -2 ? 18.6 : -3.36; }, 25, 28, { hideS: function (u) { return u > -2; } });

    /* ================= the long canopy over the buses, as far as the photographs show it ================= */
    ribbon(can, 48, 19.55, -1.6, 10.93, 18, { th: 1.55, ins: .8, eE: .3, eW: 1.2, lip: .45 }); ribbon(function (u) { return 6.9 + (u - 44.4) * .2; }, 48, 44.4, -1.6, 10.93, 2, { th: 1.3, ins: .8, eE: .3, lip: .45 });
    [23.05, 40].forEach(function (u) { [0, 9.75].forEach(function (v) { box(u - .75, v - .55, u + .75, v + .55, 0, 2.95, CON); [-1, 1].forEach(function (s) { mem([u + s * .25, v, 2.9], [u + s * 2.45, v, can(u + s * 2.45) - 1.4], .34, BLU); }); }); });

    /* the solar roof over the bus island, seen from two sides, and the shelter by the offices */
    (function () { var u, v, z = 3.62; R.asRoof(function () { for (i = 0; i < 13; i++) poly([[40.4, -34.7 + 2.07 * i, z - .12], [47.4, -34.7 + 2.07 * i, z + .12], [47.4, -32.72 + 2.07 * i, z + .12], [40.4, -32.72 + 2.07 * i, z - .12]], PV); }); poly([[40.4, -34.7, z - .2], [47.4, -34.7, z + .04], [47.4, -7.85, z + .04], [40.4, -7.85, z - .2]], DG2, { down: true }); box(43.6, -34.7, 44.6, -7.8, 3.1, 3.45, WH); [41.3, 42.5, 45.5, 46.6].forEach(function (q) { box(q - .06, -34.7, q + .06, -7.8, 3.3, 3.48, WH); });
      for (i = 0; i < 6; i++) { v = -33.5 + 4.88 * i; box(43.9, v - .45, 44.3, v + .45, 2.2, 3.12, BLU); box(43.95, v - .26, 44.25, v + .26, .7, 2.2, BLUD); box(43.9, v - .4, 44.3, v + .4, 0, .7, BLU); if (i % 2 === 0) box(43, v - 1.5, 45.2, v + 1.5, 0, .55, CON); } })();
    box(19.7, -32.6, 23, -23.8, 2.72, 2.9, RIB, RIBT); [-31.4, -25].forEach(function (v) { [-1, 1].forEach(function (s) { mem([21.15, v + s * .32, 0], [21.15, v - s * .05, 1.3], .22, BLU); mem([21.15, v - s * .05, 1.3], [21.15, v + s * .45, 2.72], .22, BLU); }); }); box(20.8, -30.6, 21.5, -25.8, 0, .5, WH);
    [[22.6, -19, 5.4], [22.5, -4.1, 5.2], [22.4, 14, 5.3]].forEach(function (p) { R.palm(p[0], p[1], { h: p[2] }); });

    var r = R.finish();
    r.masks = [[[-19.6, 22.9], [-19.7, -2.9], [-14.4, -2.9], [-14.4, -25.5], [15, -25.5], [15, -10.6], [20.9, -10.6], [20.9, -3], [17.9, -3], [17.9, 19], [14.5, 18.9], [14.6, 22.9]], [[19.6, -1.6], [48, -1.6], [48, 10.9], [19.6, 10.9]]];
    if (/[?&]lmstats=(1|702)/.test(location.search)) console.log('LMSTATS L-bonneville-transit-center tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
