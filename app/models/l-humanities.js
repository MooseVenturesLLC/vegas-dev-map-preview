/* Landmark: Flora Dungan Humanities Building, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv4-b.md (2026-12-22).
   - Outline: OpenStreetMap way 27525258 (39.7 x 79.3 m). It is the two LOW WINGS together. The tower stands across them and is wider: five
     bays by two, its corner ribs in line with the wings' walls (UNLV pictures fdh-d67807_15 and the 2026 air view).
   - Floors: 7, opened 1972 (unlv.edu/maps/fdh, read 2026-12-22): two in the base, five in the tower. No height is published.
   - Sizes: MEASURED BY US on fdh-d67807_15 (camera worked out from the ribs' vanishing points, the outline's width as the ruler, people as the
     check): bay 7.9 m, tower 48.6 x 22.6 m, underside 8.3 m, glass head 28.2 m, rib tips 29.3 m, plant storey 31.8 m; give or take 2 m.
   - Look: south and west fdh-d67807_15; north and west it.unlv.edu's picture; north and the edge of the east the 2026 air view; the rest of the east is ASSUMED to match the west. The south wing's back
     (south) face is seen only at a slant; the east side's ground floor only in part.
   Frame: u east, v north along the building, turned 4.2 degrees. */
(function () {
'use strict';
VDMModels.define('L-humanities', {
  name: 'Flora Dungan Humanities Building, UNLV',
  category: 'Non-Tourism',
  lng: -115.13849, lat: 36.10681,
  clear: 0, rot: 0,
  note: 'Outline of the low wings: OpenStreetMap way 27525258. Seven floors: UNLV. Tower size and heights measured by us on UNLV photographs ' +
    '(rib tips about 29 m, give or take 2 m). Look: UNLV photographs of the west, south and north; the east is assumed to match the west.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#c9c1b3', glass: '#1d2530', coat: .5, light: '#ffe0ae' } });
    var a = .0731, ca = Math.cos(a), sa = Math.sin(a), i, j, k;
    function P(p) { return [p[0] * ca - p[1] * sa - .2, p[0] * sa + p[1] * ca - .1]; }
    function ring(r) { return r.map(P); }
    function box(u0, u1, v0, v1, y0, y1, L, T, nt) { var c = P([(u0 + u1) / 2, (v0 + v1) / 2]); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, y1 - y0, a, L, T || L, nt); }
    function mem(A, B, w, h, L, caps) { var p = P(A), q = P(B); R.member([p[0], p[1], A[2]], [q[0], q[1], B[2]], w, h, L, caps); }
    var PALE = R.L.paint('#c4bcae', .02), PALE2 = R.L.paint('#b3ab9d', .015), JO = R.L.paint('#a39a8b', .01), SOF = R.L.paint('#8f877a', .02), TIP = R.L.paint('#cfc8bb', .02),
      BRN = [R.L.paint('#836750', .015), R.L.paint('#8a6a4e', .015), R.L.paint('#7d6550', .015)], FIN = R.L.paint('#43342a', .01), LIN = R.L.paint('#4d3a2c', .01), WF = R.L.paint('#1d1a18', .01), WG = R.L.paint('#28323d', .03),
      LIT = [R.facade('glass', { H: 24, lit: .7, albedo: '#2a323b', coat: .3, light: '#ffdca6' }), R.facade('glass', { H: 24, lit: 0, albedo: '#39444f', coat: .5 })],
      RED = R.L.paint('#6a5048', .02), REDJ = R.L.paint('#5a433c', .01), GRND = R.L.paint('#85796b', .02), DARK = R.L.paint('#1c1d20', .01), LOB = R.facade('glass', { H: 9, lit: .55, albedo: '#1b242c', coat: .35, light: '#ffdfae' }),
      ROOFW = R.L.concrete(.005, '#bdb8ae'), ROOFT = R.L.concrete(.005, '#aaa294'), CAPM = R.L.paint('#aaa69e', .02), GREY = R.L.paint('#8f9294', .02), PLANT = R.L.paint('#b9b5ab', .02), REDM = R.L.paint('#a2362c', .04), WHT = R.L.paint('#d9d7d0', .04);

    var B = 7.94, BW = 6.7, C = 4.6, HX = 19.85 + C, HY = BW + C, VC = -15.9, ZS = 8.3, ST = 3.62, ZT = ZS + 5.5 * ST, WT = 7.6, WB = 2.6, RW = .62;

    /* ================= the tower: brown curtain wall between pale ribs, folded plates at the four corners ================= */
    // how far the pale concrete stands out from the glass at height z: straight, a curl out at the head, a lip, then back in to the tip
    var PROF = [[ZS, .5], [ZT - 3, .5], [ZT - 2.1, .56], [ZT - 1.3, .76], [ZT - .7, 1.08], [ZT - .2, 1.5], [ZT + .12, 1.5], [ZT + .16, 1.2], [ZT + .5, .92], [ZT + 1.1, .72]];
    // the four faces: origin at the face's middle, s along it (outside on the right hand), o out from it
    var FACES = [{ m: [0, VC - HY], s: [1, 0], n: [0, -1], bays: 5, b: B }, { m: [HX, VC], s: [0, 1], n: [1, 0], bays: 2, b: BW }, { m: [0, VC + HY], s: [-1, 0], n: [0, 1], bays: 5, b: B }, { m: [-HX, VC], s: [0, -1], n: [-1, 0], bays: 2, b: BW }];
    function on(F, s, o) { return [F.m[0] + F.s[0] * s + F.n[0] * o, F.m[1] + F.s[1] * s + F.n[1] * o]; }
    function quad(F, s0, s1, o, y0, y1, L) { R.walls([P(on(F, s0, o)), P(on(F, s1, o))], y0, y1, L, y0, s0, true); }
    function rise(pt, n) { return function (s, t) { var q = PROF[Math.min(PROF.length - 1, Math.round(t * (PROF.length - 1)))], w = pt(s, q[1]), p = P(w); return [p[0], p[1], q[0]]; }; }
    FACES.forEach(function (F) {
      var s0 = -F.bays * F.b / 2;
      for (var b = 0; b < F.bays; b++) {
        var x0 = s0 + b * F.b + RW, x1 = s0 + (b + 1) * F.b - RW, w = (x1 - x0) / 10;
        // panels: ten strips, browns a shade apart, as the weathered panels are; dark fins between; the joint lines at sill and head
        for (i = 0; i < 10; i++) quad(F, x0 + i * w, x0 + (i + 1) * w, 0, ZS, ZT, BRN[(i * 7 + b * 3) % 3]);
        for (i = 1; i < 10; i++) { var f = x0 + i * w, fw = .055, fo = .2; quad(F, f - fw, f + fw, fo, ZS, ZT, FIN); R.walls([P(on(F, f - fw, 0)), P(on(F, f - fw, fo))], ZS, ZT, FIN, 0, 0, true); R.walls([P(on(F, f + fw, fo)), P(on(F, f + fw, 0))], ZS, ZT, FIN, 0, 0, true); }
        for (k = 0; k < 5; k++) { var z0 = ZS + (k + .54) * ST, z1 = ZS + (k + 1.03) * ST;
          quad(F, x0, x1, .015, z0 - .05, z0, LIN); quad(F, x0, x1, .015, z1, z1 + .05, LIN);
          [0, 4, 8].forEach(function (c, ci) { var e0 = x0 + c * w + .05, e1 = x0 + (c + 1) * w - .05, r = R.rand(); if (ci === 0) e0 = x0; quad(F, e0, e1, .03, z0, z1, WF); quad(F, e0 + .1, e1 - .06, .045, z0 + .08, z1 - .08, r < .16 ? LIT[0] : r < .5 ? LIT[1] : WG); }); }
        quad(F, x0 - .1, x1 + .1, .24, ZT - .12, ZT + .1, FIN);                                  // the dark line under the roof's edge
        R.cap(ring([on(F, x0 - .1, .24), on(F, x1 + .1, .24), on(F, x1 + .1, -1.2), on(F, x0 - .1, -1.2)]), [], ZT + .1, TIP);
        R.cap(ring([on(F, x0, .2), on(F, x1, .2), on(F, x1, -.4), on(F, x0, -.4)]), [], ZS, FIN, true);
      }
      // the ribs between bays
      for (b = 1; b < F.bays; b++) { var c = s0 + b * F.b, pts = [[c - RW - .12, 0], [c - RW + .1, 1], [c + RW - .1, 1], [c + RW + .12, 0]];
        for (j = 0; j < 3; j++) (function (q0, q1) { R.surface(rise(function (s, o) { return on(F, q0[0] + (q1[0] - q0[0]) * s, (q0[1] + (q1[1] - q0[1]) * s) * o); }), 1, PROF.length - 1, j === 1 ? PALE : PALE2, { from: [P(on(F, c, -1.5))[0], P(on(F, c, -1.5))[1], ZT - .7] }); })(pts[j], pts[j + 1]);
        var tp = PROF[PROF.length - 1], ap = [P(on(F, c, -2.4)), ZT + .15], q = pts.map(function (p) { return [P(on(F, p[0], p[1] * tp[1])), tp[0]]; });
        R.facePoly([q[0], q[1], ap], TIP); R.facePoly([q[1], q[2], ap], TIP); R.facePoly([q[2], q[3], ap], TIP);
        R.facePoly([q[0], ap, [P(on(F, c - RW - .12, 0)), ZT]], TIP, { toward: [F.s[0] * -1, F.s[1] * -1, .1] }); R.facePoly([q[3], ap, [P(on(F, c + RW + .12, 0)), ZT]], TIP, { toward: [F.s[0], F.s[1], .1] });
        R.cap(ring(pts.map(function (p) { return on(F, p[0], p[1] * .5); })), [], ZS, SOF, true); }
    });
    // the corner plates: thin concrete bowed inward, from the last rib line of one face to the first of the next
    for (i = 0; i < 4; i++) (function (F, G) {
      var A = on(F, F.bays * F.b / 2, 0), Z = on(G, -G.bays * G.b / 2, 0), N = 8, inn = P([0, VC]), sag = .95;
      function pl(s, o) { var bow = sag * 4 * s * (1 - s), nx = F.n[0] * (1 - s) + G.n[0] * s, ny = F.n[1] * (1 - s) + G.n[1] * s, l = Math.hypot(nx, ny); nx /= l; ny /= l; return [A[0] + (Z[0] - A[0]) * s + nx * (o - bow), A[1] + (Z[1] - A[1]) * s + ny * (o - bow)]; }
      R.surface(rise(pl), N, PROF.length - 1, PALE, { from: [inn[0], inn[1], ZT - .7] });
      // the plates' thick ends, stepping back to the glass
      [[F, F.bays * F.b / 2, -1, 0], [G, -G.bays * G.b / 2, 1, 1]].forEach(function (e) { var H = e[0], s = e[1], d = e[2], pt = [[s, 1], [s + d * .3, 1], [s + d * .34, .55], [s + d * .6, .55], [s + d * .66, 0]];
        for (var j = 0; j < 4; j++) (function (q0, q1) { R.surface(rise(function (t, o) { return on(H, q0[0] + (q1[0] - q0[0]) * t, (q0[1] + (q1[1] - q0[1]) * t) * o); }), 1, PROF.length - 1, j % 2 ? PALE2 : PALE, { from: [P(on(H, s - d * 1, -6))[0], P(on(H, s - d * 1, -6))[1], ZT - .7] }); })(pt[j], pt[j + 1]);
        var tp = PROF[PROF.length - 1]; R.facePoly([[P(on(H, s, tp[1])), tp[0]], [P(on(H, s + d * .3, tp[1])), tp[0]], [P(on(H, s + d * .66, 0)), tp[0] - .1], [P(on(H, s + d * .2, -1.6)), ZT + .15]], TIP); });
      // the lifted parapet's back, and the shallow roof behind it
      var tz = ZT + 1.1, o1 = .72; for (var j = 0; j < N; j++) { var s = j / N, t = (j + 1) / N; R.facePoly([[P(pl(s, o1)), tz], [P(pl(t, o1)), tz], [P(pl(t, o1 - .3)), tz], [P(pl(s, o1 - .3)), tz]], TIP);
        R.walls([P(pl(t, o1 - .3)), P(pl(s, o1 - .3))], ZT, tz, PALE2, 0, 0, true); }
      // fine cut lines at each floor and up the plate
      for (k = 1; k < 5; k++) for (j = 0; j < N; j++) R.walls([P(pl(j / N, .515)), P(pl((j + 1) / N, .515))], ZS + k * ST + .3, ZS + k * ST + .36, JO, 0, 0, true);
      var und = []; for (j = 0; j <= N; j++) und.push(pl(j / N, .5)); und.push(on(G, -G.bays * G.b / 2 + .6, -.5), on(F, F.bays * F.b / 2 - .6, -.5)); R.cap(ring(und), [], ZS, SOF, true);
    })(FACES[i], FACES[(i + 1) % 4]);
    // the tower's underside and roof
    var h1 = HX - .3, h2 = HY - .3, oct = [[-h1 + C, VC - h2], [h1 - C, VC - h2], [h1, VC - h2 + C], [h1, VC + h2 - C], [h1 - C, VC + h2], [-h1 + C, VC + h2], [-h1, VC + h2 - C], [-h1, VC - h2 + C]];
    R.cap(ring(oct), [], ZS + .02, SOF, true); R.cap(ring(oct), [], ZT + .08, ROOFT);

    /* the plant storey: a plain pale box, its east end open, with vents, dishes and the red and white mast */
    var p0 = -12.4, p1 = 13.1, q0 = VC - 8.9, q1 = VC + 8.9, PT = 31.8;
    R.walls(ring([[p0, q1], [p0, q0], [p1, q0]]), ZT, PT, PALE, ZT, 0, true); R.walls(ring([[p1, q1], [p0, q1]]), ZT, PT, PALE, ZT, 0, true);
    R.cap(ring([[p0, q0], [p1, q0], [p1, q1], [p0, q1]]), [], PT - .02, ROOFT); R.walls(ring([[p1, q0], [p1, q1]]), PT - .7, PT, PALE, 0, 0, true); R.walls(ring([[p1 - 3, q0], [p1 - 3, q1]]), ZT, PT - .7, DARK, 0, 0, true);
    [q0, VC - 3, VC + 3, q1 - .5].forEach(function (v) { box(p1 - .5, p1, v, v + .5, ZT, PT - .7, PALE); }); R.cap(ring([[p1 - 3, q0], [p1, q0], [p1, q1], [p1 - 3, q1]]), [], PT - .7, PALE2, true);
    R.band(ring([[p0, q0], [p1, q0], [p1, q1], [p0, q1]]), ring([[p0 + .3, q0 + .3], [p1 - .3, q0 + .3], [p1 - .3, q1 - .3], [p0 + .3, q1 - .3]]), PT + .02, PT + .02, CAPM);
    for (i = 0; i < 9; i++) mem([-2.8, VC, PT + i * 1.22], [-2.8, VC, PT + (i + 1) * 1.22], .3 - i * .018, .3 - i * .018, i % 2 ? WHT : REDM, i === 8);
    [[8.5, -8.4, 4.2], [10, -9.4, 3.3]].forEach(function (m) { mem([m[0], m[1], PT], [m[0], m[1], PT + m[2]], .13, .13, GREY); mem([m[0] - .7, m[1], PT + m[2] * .7], [m[0] + .7, m[1], PT + m[2] * .7], .08, .08, GREY); });
    box(6.6, 8, -10.4, -9.2, PT, PT + 1.3, PLANT); box(-1.8, -.4, -9.6, -8.4, PT, PT + 1.1, PLANT); box(-.2, 1.2, -9.6, -8.4, PT, PT + 1, PLANT); var vp = P([10.8, -20]); R.cyl(vp[0], vp[1], .28, PT, PT + 1.6, 8, GREY, GREY); box(-6, -2.4, -24.2, -23.2, PT, PT + .35, DARK);

    /* ================= the open ground floor under the tower: piers that arch up into the floor above, the lobby set back ================= */
    var XL = 19.85, V0 = -26.9, V1 = -8, PV = [VC - BW, VC, VC + BW];
    [-1, 1].forEach(function (sd) {
      var u = sd * XL, tw = [sd, 0, 0];
      PV.forEach(function (v) { box(u - .45, u + .45, v - .6, v + .6, 0, 6, PALE); box(u - .62, u + .62, v - .82, v + .82, 0, .5, PALE2);
        [-.6, .6].forEach(function (d) { // the bracket that sweeps out from the pier to the tower's edge
          var pts = [[P([u, v + d * .8]), 5.2], [P([u, v + d * .8]), ZS]], n = 6; pts.push([P([u + sd * (C - .2), v + d * .8]), ZS]); for (var t = 0; t <= n; t++) { var g = t / n; pts.push([P([u + sd * (C - .2) * (1 - g), v + d * .8]), ZS - .35 - 2.7 * g * g]); }
          for (t = 2; t < pts.length - 1; t++) R.facePoly([pts[1], pts[t], pts[t + 1]], PALE, { toward: [0, d, 0] }); });
        R.surface(function (s, t) { var p = P([u + sd * (C - .2) * (1 - t), v - .48 + .96 * s]); return [p[0], p[1], ZS - .35 - 2.7 * t * t]; }, 1, 6, SOF, { from: [P([u + sd * 2, v])[0], P([u + sd * 2, v])[1], 20] }); });
      // arches from pier to pier
      for (i = 0; i < 2; i++) { var va = PV[i] + .6, vb = PV[i + 1] - .6, n = 8; for (k = 0; k < n; k++) { var f = function (t) { var x = 2 * t - 1; return 7.5 - 2.1 * Math.pow(Math.abs(x), 2.6); }, t0 = k / n, t1 = (k + 1) / n;
        [.4, -.4].forEach(function (o) { R.facePoly([[P([u + o, va + (vb - va) * t0]), f(t0)], [P([u + o, va + (vb - va) * t1]), f(t1)], [P([u + o, va + (vb - va) * t1]), ZS], [P([u + o, va + (vb - va) * t0]), ZS]], PALE, { toward: [o, 0, 0] }); });
        R.facePoly([[P([u - .4, va + (vb - va) * t0]), f(t0)], [P([u + .4, va + (vb - va) * t0]), f(t0)], [P([u + .4, va + (vb - va) * t1]), f(t1)], [P([u - .4, va + (vb - va) * t1]), f(t1)]], SOF, { down: true }); } }
      // the lobby wall behind: glass by the south wing, plain wall beside it
      var w = sd * 14.6, r1 = sd < 0 ? [[w, VC - 1], [w, V0]] : [[w, V0], [w, VC - 1]], r2 = sd < 0 ? [[w, V1], [w, VC - 1]] : [[w, VC - 1], [w, V1]];
      R.walls(ring(r1), 0, ZS, LOB, 0, 0, true); R.walls(ring(r2), 0, ZS, sd < 0 ? GRND : RED, 0, 0, true);
      for (i = 1; i < 6; i++) { var mv = V0 + (VC - 1 - V0) * i / 6; box(w + (sd < 0 ? -.12 : 0), w + (sd < 0 ? 0 : .12), mv - .06, mv + .06, 0, ZS, DARK); } [2.6, 5.4].forEach(function (y) { box(w + (sd < 0 ? -.1 : 0), w + (sd < 0 ? 0 : .1), V0, VC - 1, y, y + .12, DARK); });
      if (sd < 0) box(w - .12, w, VC + 2, VC + 4, 0, 2.6, DARK);
    });
    var core = [[-15.2, VC - 6.7], [15.2, VC - 6.7], [15.2, VC + 6.7], [-15.2, VC + 6.7]]; R.walls(ring(core), WT - .1, ZS, DARK);   // the dark gap between the wings' roofs and the tower

    /* ================= the two low wings: a blind upper storey over a set-back ground floor, white roofs ================= */
    function wing(v0, v1, open) { var g = [[-XL, v0], [XL, v0], [XL, v1], [-XL, v1]], inn = [[-XL + 1.7, v0 + (open < 0 ? 1.7 : 0)], [XL - 1.7, v0 + (open < 0 ? 1.7 : 0)], [XL - 1.7, v1 - (open > 0 ? 1.7 : 0)], [-XL + 1.7, v1 - (open > 0 ? 1.7 : 0)]];
      R.walls(ring(g), WB, WT, RED); R.cap(ring(g), [], WB, SOF, true); R.walls(ring(inn), 0, WB, GRND);
      var r = ring(g), q = K.offset(r, .3); R.band(r, q, WT, WT, CAPM); R.walls(q.slice().reverse(), WT - .22, WT, CAPM); R.cap(q, [], WT - .22, ROOFW);
      for (var e = 0; e < 4; e++) { var A = g[e], Z = g[(e + 1) % 4], l = Math.hypot(Z[0] - A[0], Z[1] - A[1]), ux = (Z[0] - A[0]) / l, uy = (Z[1] - A[1]) / l; function at(s) { return P([A[0] + ux * s + uy * .02, A[1] + uy * s - ux * .02]); }
        if (e === (open > 0 ? 0 : 2)) continue; R.walls([at(0), at(l)], (WB + WT) / 2 - .03, (WB + WT) / 2 + .03, REDJ, 0, 0, true); for (var s = B; s < l - 2; s += B) R.walls([at(s - .03), at(s + .03)], WB, WT, REDJ, 0, 0, true); } }
    wing(V1, 39.65, 1); wing(-39.65, V0, -1);
    // north wing: dark doors in the set-back wall under the overhang; south wing: louvred vents and the dish on its roof
    [[-16, -11], [-8, -6], [0, 5], [9, 11]].forEach(function (d) { box(d[0], d[1], 37.95, 38.05, 0, 2.3, DARK); }); [[-12, -8], [2, 4]].forEach(function (d) { box(d[0], d[1], -38.05, -37.95, 0, 2.2, DARK); });
    [[3.4, -28.4], [10.8, -28.4]].forEach(function (d) { box(d[0], d[0] + 2.6, d[1], d[1] + 1.1, WT - .2, WT + 1.2, GREY, PLANT); for (i = 0; i < 4; i++) box(d[0] - .05, d[0] + 2.65, d[1] - .05, d[1], WT + .05 + i * .3, WT + .15 + i * .3, DARK); });
    var dc = P([-1.6, -30.6]); R.cyl(dc[0], dc[1], .14, WT - .2, WT + 1.2, 6, GREY);
    R.surface(function (s, t) { var an = s * 6.2832, r = 1.5 * t, x = r * Math.cos(an), y = r * Math.sin(an), d = .42 * t * t, p = P([-1.6 + .62 * d + x * .48, -30.6 + y]); return [p[0] - d * .5, p[1], WT + 1.7 + x * .78 + d * .6]; }, 12, 3, GREY, { both: true });

    var res = R.finish();
    res.masks = [K.offset(ring([[-20.4, -40.2], [20.4, -40.2], [20.4, -27.8], [25.2, -22], [25.2, -9.8], [20.4, -4], [20.4, 40.2], [-20.4, 40.2], [-20.4, -4], [-25.2, -9.8], [-25.2, -22], [-20.4, -27.8]]), 0)];
    return res;
  }
});
})();
