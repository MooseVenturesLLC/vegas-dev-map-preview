/* Landmark: South Complex, UNLV (Kitty Rodman, William S. Boyd and Claudine Williams halls and the two links between them), 4505 S. Maryland Pkwy.,
   Las Vegas, NV 89154. Not a project: no dot, no card. Sources and every figure: models/notes-unlv5-d.md (2026-12-22).
   - Outline: OpenStreetMap ways 158777679, 158777682, 158777692 (the links are in them), checked against UNLV's own plan.
   - Storeys: COUNTED on UNLV's photographs: Rodman 3, Boyd 4, Williams 5 (UNLV's pages say 4 for each hall). Opened 1990 (UNLV).
   - Heights: MEASURED BY US on three UNLV photographs from the air, cameras fitted to the outline (within 2 to 5 pixels): roof edges 9.55, 12.35
     and 15.3 m, storey 2.93 m, link ridges 16.4 and 18.95 m. Likely error 0.5 m. No height is published.
   - Look: UNLV photographs of the north, south and east sides, and of the west end of Boyd Hall.
   In no picture: the west ends of Rodman and Williams (plain). */
(function () {
'use strict';
VDMModels.define('L-south-complex', {
  name: 'South Complex, UNLV: Rodman, Boyd and Williams halls',
  category: 'Non-Tourism',
  lng: -115.140715, lat: 36.1019582,
  clear: 0, rot: 0,
  note: 'Outline: OpenStreetMap ways 158777679, 158777682, 158777692. Storeys counted on UNLV photographs: 3, 4 and 5. Heights measured by us on the same ' +
    'photographs (9.6, 12.4 and 15.3 m, links up to 19 m, give or take half a metre). Look: UNLV photographs. West ends of Rodman and Williams plain: no picture shows them.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#c4bdb1', glass: '#1b2027', coat: .4, light: '#ffe2b4' } });
    var UX = .981, UY = .194, TH = Math.atan2(UY, UX);
    /* a runs along the halls (east 11 degrees north), b across them (north): the halls, the links and UNLV's plan all share these axes */
    function T(a, b) { return [a * UX - b * UY, a * UY + b * UX]; }
    var WALL = R.L.paint('#b7b0a5', .02), JNT = R.L.paint('#8d877e', .01), TILE = R.L.paint('#bdb39b', .02), TJ = R.L.paint('#9d957f', .01), LINK = R.L.paint('#a9a79e', .02), LJ = R.L.paint('#8b897f', .01),
      SILL = R.L.paint('#cbc5ba', .02), JAMB = R.L.paint('#a59e93', .02), VENT = R.L.paint('#6f7174', .02), FRAME = R.L.paint('#b9b4a4', .02), ALU = R.L.paint('#b4b8ba', .02), SCREEN = R.L.paint('#3f3935', .01), TEAL = R.L.paint('#2f5e5a', .02),
      GL = R.facade('glass', { H: 40, fb: 2, lit: .06, albedo: '#1b2a30', coat: .35, light: '#ffe0ae' }), LIT = R.facade('glass', { H: 40, fb: 2, lit: .8, albedo: '#28333a', coat: .25, light: '#ffdca6' }), DARK = R.L.paint('#25282b', .01),
      ROOF = R.L.concrete(.005, '#86888a'), CAPL = R.L.paint('#c4beb3', .02), DUCT = R.L.paint('#9aa2a8', .03), UNIT = R.L.paint('#bdb9ac', .02), METAL = R.L.paint('#8d9194', .02), DOOR = R.L.paint('#8f8b82', .02), SEAM = R.L.shell('#cfd4d6', .02, .5), RIB = R.L.paint('#c3c9cb', .02);
    var ST = 2.93, HEAD = 2.3, OPEN = 1.6;

    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, n: [uy, -ux], u: [ux, uy], at: function (s, o) { return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; } }; }
    function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); }
    /* a wall from A to B (outside on the right hand) with bare openings [s0, s1, y0, y1]; low rows are cut every few metres so they follow the ground */
    function sheet(A, B, y0, y1, L, holes) {
      var n = line(A, B), xs = [0, n.l], ys = [y0, y1], i, j; holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); }); if (y0 < 4) for (i = 8; i < n.l - 2; i += 8) xs.push(i); xs = srt(xs); ys = srt(ys);
      for (j = 0; j < ys.length - 1; j++) { var run = null, my = (ys[j] + ys[j + 1]) / 2; for (i = 0; i < xs.length; i++) { var solid = false; if (i < xs.length - 1) { var mx = (xs[i] + xs[i + 1]) / 2; solid = !holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; }); }
        if (solid && run === null) run = xs[i]; else if (run !== null && (!solid || (ys[j] < 4 && xs[i] - run > 7))) { R.walls([n.at(run), n.at(xs[i])], ys[j], ys[j + 1], L, 0, run, true); run = solid ? xs[i] : null; } } }
    }
    function strip(A, B, s0, s1, y0, y1, L, o) { var n = line(A, B), k = y0 < 4 ? Math.max(1, Math.ceil((s1 - s0) / 8)) : 1, g = []; for (var i = 0; i <= k; i++) g.push(n.at(s0 + (s1 - s0) * i / k, o == null ? .025 : o)); R.walls(g, y0, y1, L, 0, s0, true); }
    /* one deep bedroom window: straight head and sides, a steep pale sill, sliding panes (insect screen on the west half, curtain on the east) */
    function room(n, s0, s1, y1, west) {
      var D = .6, y0 = y1 - OPEN, yb = y0 + .36, p = n.at(s0), q = n.at(s1), p2 = n.at(s0, -D), q2 = n.at(s1, -D), t = [n.u[0], n.u[1], 0], m = (s0 + s1) / 2, wide = s1 - s0 > 1.8, g0 = wide ? m - .62 : s0 + .02, g1 = wide ? m + .62 : s1 - .02;
      R.facePoly([[p, y0], [q, y0], [q2, yb], [p2, yb]], SILL, { toward: [n.n[0], n.n[1], 1] }); R.cap([p, q, q2, p2], [], y1, JAMB, true);
      R.facePoly([[p, y0], [p2, yb], [p2, y1], [p, y1]], JAMB, { toward: t }); R.facePoly([[q, y0], [q2, yb], [q2, y1], [q, y1]], JAMB, { toward: [-t[0], -t[1], 0] });
      R.walls([p2, q2], yb, y1, wide ? JAMB : FRAME, 0, 0, true); if (wide) R.walls([n.at(g0, -D + .02), n.at(g1, -D + .02)], yb, y1, FRAME, 0, 0, true);
      var gm = (g0 + g1) / 2, r = R.rand(), E = r < .13 ? LIT : r < .6 ? TEAL : GL; [[g0 + .06, gm - .035, west < 0], [gm + .035, g1 - .06, west > 0]].forEach(function (z) { R.walls([n.at(z[0], -D + .04), n.at(z[1], -D + .04)], yb + .07, y1 - .06, z[2] ? SCREEN : E, 0, 0, true); });
    }
    function vent(n, s, y) { var a = n.at(s - .53, .1), b = n.at(s + .53, .1); R.walls([n.at(s - .53), a, b, n.at(s + .53)], y - .9, y - .47, VENT, 0, 0, true); R.cap([a, b, n.at(s + .53), n.at(s - .53)], [], y - .47, VENT); }
    /* one long face of a hall. ws, vs: window and vent centres in metres from A; wd: the wider window; west: which end of the wall is west (-1 = A) */
    function face(A, B, top, fl, ws, wd, vs, west) {
      var n = line(A, B), holes = [], k, all = ws.map(function (s) { return [s - .7, s + .7]; }).concat(wd == null ? [] : [[wd - 1.08, wd + 1.08]]);
      for (k = 0; k < fl; k++) all.forEach(function (w) { holes.push([w[0], w[1], HEAD + ST * k - OPEN, HEAD + ST * k]); });
      sheet(A, B, 0, top, WALL, holes); joints(A, B, top, fl);
      for (k = 0; k < fl; k++) { all.forEach(function (w) { room(n, w[0], w[1], HEAD + ST * k, west); }); vs.forEach(function (s) { vent(n, s, HEAD + ST * k); }); }
    }
    /* the panel joints: one at every window head and one at every sill, broken nowhere (the openings lie between them) */
    function joints(A, B, top, fl) { var l = line(A, B).l; for (var k = 0; k < fl; k++) { [HEAD + ST * k + .03, HEAD + ST * k - OPEN - .03].forEach(function (y) { strip(A, B, 0, l, y - .022, y + .022, JNT, .015); }); } }
    /* a hall's end wall; ends that a picture shows have the corridor's deep openings, one above the other, a door at the foot */
    function end(A, B, top, fl, c) {
      if (c == null) { sheet(A, B, 0, top, WALL, []); joints(A, B, top, fl); return; }
      var n = line(A, B), holes = [], k; for (k = 0; k < fl; k++) holes.push([c - .8, c + .8, k ? HEAD + ST * k - OPEN : .05, HEAD + ST * k]);
      sheet(A, B, 0, top, WALL, holes); joints(A, B, top, fl); [c - .84, c + .84].forEach(function (s) { strip(A, B, s - .02, s + .02, 0, top, JNT, .02); });
      holes.forEach(function (h, k) { var D = 1.3, p = n.at(h[0]), q = n.at(h[1]), p2 = n.at(h[0], -D), q2 = n.at(h[1], -D); R.walls([p2, q2], h[2], h[3], JAMB, 0, 0, true); R.cap([p, q, q2, p2], [], h[2], SILL); R.cap([p, q, q2, p2], [], h[3], JAMB, true); R.walls([p, p2], h[2], h[3], JAMB, 0, 0, true); R.walls([q2, q], h[2], h[3], JAMB, 0, 0, true);
        strip(A, B, h[0] + .3, h[1] - .05, k ? h[2] + .35 : h[2], h[3] - .1, k ? DARK : DOOR, -D + .03); });
    }
    /* an angled bay: tiled, a big window a floor on its east side, two pairs of vents a floor on its west side. P0 -> P1 -> P2 with the point at P1 */
    function bay(P0, P1, P2, top, fl, glassFirst) {
      [[P0, P1, glassFirst], [P1, P2, !glassFirst]].forEach(function (f) {
        var A = f[0], B = f[1], n = line(A, B), k, s, y, holes = [], g0 = glassFirst ? 1.08 : n.l - 2.98 - .02, x;
        if (f[2]) for (k = 0; k < fl; k++) holes.push([g0, g0 + 1.9, HEAD + ST * k - 1.88, HEAD + ST * k]);
        sheet(A, B, 0, top, TILE, holes); for (y = .4; y < top - .1; y += .4) { x = holes.filter(function (h) { return y > h[2] - .03 && y < h[3] + .03; }); if (x.length) { strip(A, B, 0, x[0][0], y - .013, y + .013, TJ, .012); strip(A, B, x[0][1], n.l, y - .013, y + .013, TJ, .012); } else strip(A, B, 0, n.l, y - .013, y + .013, TJ, .012); }
        for (s = .4; s < n.l - .1; s += .4) { if (!f[2] || s < g0 || s > g0 + 1.9) strip(A, B, s - .013, s + .013, 0, top, TJ, .012); else for (k = 0; k <= fl; k++) strip(A, B, s - .013, s + .013, k ? HEAD + ST * (k - 1) : 0, k < fl ? HEAD + ST * k - 1.88 : top, TJ, .012); }
        holes.forEach(function (h) { var D = .14, p = n.at(h[0]), q = n.at(h[1]), p2 = n.at(h[0], -D), q2 = n.at(h[1], -D); R.walls([p2, q2], h[2], h[3], GL, h[2] - .6, h[0], true); R.cap([p, q, q2, p2], [], h[2], ALU); R.cap([p, q, q2, p2], [], h[3], TILE, true); R.walls([p, p2], h[2], h[3], TILE, 0, 0, true); R.walls([q2, q], h[2], h[3], TILE, 0, 0, true);
          var m = (h[0] + h[1]) / 2, o = -D + .04; [[m - .035, m + .035, h[2], h[3]], [h[0], h[0] + .06, h[2], h[3]], [h[1] - .06, h[1], h[2], h[3]], [h[0], h[1], h[2] + .4, h[2] + .47], [h[0], h[1], h[2], h[2] + .07], [h[0], h[1], h[3] - .06, h[3]]].forEach(function (z) { strip(A, B, z[0], z[1], z[2], z[3], ALU, o); }); });
        if (!f[2]) for (k = 0; k < fl; k++) [glassFirst ? 1.3 : n.l - 1.3, glassFirst ? 2.7 : n.l - 2.7].forEach(function (s) { vent(n, s, HEAD + ST * k); });
      });
    }
    function roof(r, top, inL, drop) { var inn = K.offset(r, .32); R.band(r, inn, top, top, CAPL); R.walls(inn.slice().reverse(), top - (drop || .55), top, inL || WALL); R.cap(inn, [], top - (drop || .55), ROOF); }
    function box(a, b, y0, w, d, h, L, T2) { var c = T(a, b); R.box(c[0], c[1], y0, w, d, h, TH, L, T2 || L); }
    function exhaust(a, b, y) { box(a, b, y, .75, .75, .28, METAL); box(a, b, y + .28, 1.25, 1.1, .16, DUCT); }
    /* the galvanised duct down the middle of each roof, in lengths with a seam between them */
    function duct(pts, y) { for (var i = 0; i < pts.length - 1; i++) { var p = pts[i], q = pts[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), al = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; box(m[0], m[1], y + .22, al ? l + .6 : .62, al ? .62 : l + .6, .5, DUCT);
      for (var s = 1.5; s < l; s += 1.5) { var x = p[0] + (q[0] - p[0]) * s / l, z = p[1] + (q[1] - p[1]) * s / l; box(x, z, y, al ? .07 : .7, al ? .7 : .07, .76, METAL); } } }
    function plantUnit(a, b, y) { box(a, b, y + .15, 3, 2, 1.15, UNIT); box(a + 1.0, b, y + .3, 1.04, 2.05, .75, METAL, UNIT); [-.45, .45].forEach(function (d) { var c = T(a + .9, b + d); R.cyl(c[0], c[1], .36, y + 1.3, y + 1.36, 8, DARK); }); }

    /* window rhythm, measured. A: a face with a bay near its far end; B: a face with a link near its near end; C: Boyd Hall, both faces */
    var AW = [2.5, 5.65, 10.58, 13.65, 18.65, 21.8, 30.8, 33.9], AV = [1, 7.2, 9, 15.2, 17.05, 23.3, 27.4, 29.25, 35.45], AD = 25.45,
      BW = [3.06, 6.18, 19.75, 28.7, 31.85, 36.7, 39.75, 44.6, 47.6], BV = [1.55, 7.8, 21.4, 25.4, 27.2, 33.4, 35.1, 41.25, 43, 49.1], BD = 23.6,
      CW = [2.7, 5.75, 16.1, 19.1, 24.2, 27.35, 36.4, 39.6], CV = [1.2, 7.25, 14.4, 20.55, 22.45, 28.8, 32.95, 34.8, 41.15], CD = 31.1,
      SW = [2.3, 5.35], SV = [.75, 6.9];
    function sh(v, d) { return v.map(function (x) { return x + d; }); }

    /* ================= Kitty Rodman Hall: three storeys ================= */
    var H1 = 9.55, r = { se: T(57.75, 25.5), ne: T(57.75, 35.85), nm: T(55.3, 35.85), ni: T(55.3, 39.35), b2: T(19.1, 39.35), b1: T(16.03, 42.4), b0: T(13.1, 39.35), nw: T(5.2, 39.35), sw: T(5.2, 25.5) };
    face(r.sw, r.se, H1, 3, BW, BD, BV, -1); end(r.se, r.ne, H1, 3, 6.8); sheet(r.ne, r.nm, 0, H1, WALL, []); joints(r.ne, r.nm, H1, 3); sheet(r.nm, r.ni, 0, H1, WALL, []); joints(r.nm, r.ni, H1, 3);
    face(r.ni, r.b2, H1, 3, AW, AD, AV, 1); bay(r.b2, r.b1, r.b0, H1, 3, true); face(r.b0, r.nw, H1, 3, SW, null, SV, 1); end(r.nw, r.sw, H1, 3, null);
    roof([r.sw, r.se, r.ne, r.nm, r.ni, r.b2, r.b1, r.b0, r.nw], H1);
    var y1 = H1 - .55; [50.9, 43, 34.9, 22.8, 9.3].forEach(function (a) { exhaust(a, 29.15, y1); exhaust(a, 36.95, y1); }); plantUnit(28, 31.3, y1); duct([[57, 33.6], [29, 33.6], [20.7, 34.3], [20.7, 27.9]], y1);

    /* ================= William S. Boyd Hall: four storeys, a bay on each side ================= */
    var H2 = 12.35, b = { sw: T(-28.9, -5.6), s2: T(12.96, -5.6), s1: T(15.96, -8.45), s0: T(18.86, -5.6), se: T(26.85, -5.6), ne: T(26.85, 8.4), n2: T(-14.9, 8.4), n1: T(-17.93, 11.4), n0: T(-20.96, 8.4), nw: T(-28.9, 8.4) };
    face(b.sw, b.s2, H2, 4, CW, CD, CV, -1); bay(b.s2, b.s1, b.s0, H2, 4, false); face(b.s0, b.se, H2, 4, SW, null, SV, -1); end(b.se, b.ne, H2, 4, 7);
    face(b.ne, b.n2, H2, 4, CW, CD, CV, 1); bay(b.n2, b.n1, b.n0, H2, 4, true); face(b.n0, b.nw, H2, 4, SW, null, SV, 1); end(b.nw, b.sw, H2, 4, 7.2);
    roof([b.sw, b.s2, b.s1, b.s0, b.se, b.ne, b.n2, b.n1, b.n0, b.nw], H2);
    var y2 = H2 - .55; [-24.7, -11.2, -3.1, 9.1, 22.6].forEach(function (a) { exhaust(a, -2.85, y2); }); [-24.6, -11.2, .9, 9.1, 22.6].forEach(function (a) { exhaust(a, 5.1, y2); }); plantUnit(-7.5, -.7, y2); duct([[12.3, 1.7], [-13.9, 1.7], [-13.9, -4.6]], y2);

    /* ================= Claudine Williams Hall: five storeys ================= */
    var H3 = 15.3, w = { sw: T(-59.85, -36.35), s2: T(-21.55, -36.35), s1: T(-18.17, -39.35), s0: T(-15.26, -36.35), se: T(-7.2, -36.35), ne: T(-7.2, -22.55), ni: T(-57.15, -22.55), nm: T(-57.15, -25.95), nw: T(-59.85, -25.95) };
    face(w.sw, w.s2, H3, 5, sh(AW, 2.45), AD + 2.45, sh(AV, 2.4), -1); bay(w.s2, w.s1, w.s0, H3, 5, false); face(w.s0, w.se, H3, 5, SW, null, SV, -1); end(w.se, w.ne, H3, 5, 6.6);
    face(w.ne, w.ni, H3, 5, BW, BD, BV, 1); sheet(w.ni, w.nm, 0, H3, WALL, []); joints(w.ni, w.nm, H3, 5); sheet(w.nm, w.nw, 0, H3, WALL, []); joints(w.nm, w.nw, H3, 5); end(w.nw, w.sw, H3, 5, null);
    roof([w.sw, w.s2, w.s1, w.s0, w.se, w.ne, w.ni, w.nm, w.nw], H3);
    var y3 = H3 - .55; [-53.6, -45.6, -37.5, -25.3, -11.6].forEach(function (a) { exhaust(a, -32.9, y3); exhaust(a, -25.2, y3); }); plantUnit(-32.6, -29.7, y3); duct([[-59, -27], [-22.2, -27]], y3);

    /* ================= the two links: tall and narrow, a steep pale metal roof between two stepped gables ================= */
    function link(ac, b0, b1, hs, hn, ev, rg, lowS, lowN, wins, hub) {
      var W = 3.1, E0 = T(ac + W, lowS), E1 = T(ac + W, lowN), top = ev - .05, sl = (rg - ev) / W, i;
      function wallAB(A, B, y0, holes) { sheet(A, B, y0, top, LINK, holes); }
      wallAB(E0, E1, 0, wins); wallAB(T(ac + W, b0), E0, hs, []); wallAB(E1, T(ac + W, b1), hn, []);
      var n = line(E0, E1); wins.forEach(function (h) { var D = .16, p = n.at(h[0]), q = n.at(h[1]), p2 = n.at(h[0], -D), q2 = n.at(h[1], -D); R.walls([p2, q2], h[2], h[3], GL, h[2] - .6, h[0], true); R.cap([p, q, q2, p2], [], h[2], ALU); R.cap([p, q, q2, p2], [], h[3], LINK, true); R.walls([p, p2], h[2], h[3], LINK, 0, 0, true); R.walls([q2, q], h[2], h[3], LINK, 0, 0, true);
        [[h[0], h[0] + .06, h[2], h[3]], [h[1] - .06, h[1], h[2], h[3]], [h[0], h[1], h[2], h[2] + .06], [h[0], h[1], h[3] - .06, h[3]]].forEach(function (z) { strip(E0, E1, z[0], z[1], z[2], z[3], ALU, -D + .03); }); });
      // the west wall: its middle stretch stands .4 m further out, between the two notches in the roof
      var N = [[b1 - 21.2, b1 - 18.7], [b1 - 6.8, b1 - 4]], a0 = ac - W, a9 = a0 - .4, cut = [[b1, N[1][1], a0], [N[1][1], N[1][0], a0 + .5], [N[1][0], N[0][1], a9], [N[0][1], N[0][0], a0 + .5], [N[0][0], b0, a0]];
      cut.forEach(function (c, i) { [[Math.max(lowN, c[1]), c[0], hn], [Math.max(lowS, c[1]), Math.min(lowN, c[0]), 0], [c[1], Math.min(lowS, c[0]), hs]].forEach(function (q) { if (q[1] - q[0] > .05) sheet(T(c[2], q[1]), T(c[2], q[0]), q[2], i === 2 ? top - .4 * sl : top, LINK, []); });
        if (i < 4) { var x = cut[i + 1][2], base = c[1] > lowN ? hn : c[1] < lowS ? hs : 0; R.walls([T(c[2], c[1]), T(x, c[1])], base, top - (i === 1 || i === 2 ? .4 * sl : 0), LINK, 0, 0, true); } });
      function z(a) { return rg - Math.abs(a - ac) * sl; }
      R.asRoof(function () {
        function slope(aa, ab, bs, be, L) { var p = [[T(aa, bs), z(aa)], [T(aa, be), z(aa)], [T(ab, be), z(ab)], [T(ab, bs), z(ab)]]; R.facePoly(p, L || SEAM, { toward: [(ab > aa ? 1 : -1) * UX * .5, (ab > aa ? 1 : -1) * UY * .5, 1] }); }
        slope(ac, ac + W + .25, b0, b1); slope(ac, ac - .5, b0, b1); [[N[1][1], b1, a0 - .2], [N[0][1], N[1][0], a9 - .2], [b0, N[0][0], a0 - .2]].forEach(function (q) { slope(ac - .5, q[2], q[0], q[1]); });
        for (var q = b0 + 1.4; q < b1 - .8; q += 1.4) { var c0 = T(ac, q), c1 = T(ac + W + .25, q); R.member([c0[0], c0[1], rg + .03], [c1[0], c1[1], z(ac + W + .25) + .03], .05, .06, RIB); if (!N.some(function (m) { return q > m[0] - .1 && q < m[1] + .1; })) { var mid = q > N[0][1] && q < N[1][0], c2 = T(mid ? a9 - .2 : a0 - .2, q); R.member([c0[0], c0[1], rg + .03], [c2[0], c2[1], z(mid ? a9 - .2 : a0 - .2) + .03], .05, .06, RIB); } }
      });
      // each notch: a flat floor at the eave, a low back wall under the ridge, two three-sided cheeks
      N.forEach(function (m) { var ai = ac - .5, ao = a0 + .5; R.cap([T(ao, m[0]), T(ai, m[0]), T(ai, m[1]), T(ao, m[1])], [], top, ROOF); R.walls([T(ai, m[1]), T(ai, m[0])], top, z(ai), LINK, 0, 0, true);
        [[m[0], 1], [m[1], -1]].forEach(function (e) { R.facePoly([[T(ai, e[0]), top], [T(ai, e[0]), z(ai)], [T(a0 - .1, e[0]), top]], LINK, { toward: [-UY * e[1], UX * e[1], 0] }); }); });
      // eaves trim and the gutter line on the east
      strip(E0, E1, -4, n.l + 4, top - .02, top + .14, METAL, .27);
      // the gables, standing .4 m above the metal roof
      [[b0, -1, hs], [b1, 1, hn]].forEach(function (g) { var t = .55, up = .42, bo = g[0] + g[1] * .02, bi = g[0] - g[1] * t, X = W + .28; function pg(bb) { return [[T(ac - X, bb), g[2]], [T(ac + X, bb), g[2]], [T(ac + X, bb), ev + up - .28 * sl], [T(ac, bb), rg + up], [T(ac - X, bb), ev + up - .28 * sl]]; }
        var po = pg(bo), pi = pg(bi); R.facePoly(po, LINK, { toward: [-UY * g[1], UX * g[1], 0] }); R.facePoly(pi, LINK, { toward: [UY * g[1], -UX * g[1], 0] });
        [[1, 2], [2, 3], [3, 4], [4, 0]].forEach(function (e, i) { R.facePoly([po[e[0]], po[e[1]], pi[e[1]], pi[e[0]]], i === 1 || i === 2 ? CAPL : LINK, { toward: i === 0 ? [UX, UY, 0] : i === 3 ? [-UX, -UY, 0] : [i === 1 ? .7 : -.7, 0, 1] }); });
        var pts = [], q, c = ev - .85; for (q = 0; q < 14; q++) pts.push([T(ac + .43 * Math.cos(q / 7 * Math.PI), bo + g[1] * .03), c + .43 * Math.sin(q / 7 * Math.PI)]); R.facePoly(pts, METAL, { toward: [-UY * g[1], UX * g[1], 0] }); });
      // the two-storey rooms at its foot
      hub.forEach(function (h) { var q = [T(h[0], h[2]), T(h[1], h[2]), T(h[1], h[3]), T(h[0], h[3])], east = h[1] > ac; [0, 1, 2, 3].forEach(function (i) { if (i === (east ? 3 : 1)) return; var A = q[i], B = q[(i + 1) % 4], g = i === 1 ? h[4] : []; sheet(A, B, 0, 6.5, LINK, g); strip(A, B, 0, line(A, B).l, 3.02, 3.07, LJ, .02);
          var m = line(A, B); g.forEach(function (k) { R.walls([m.at(k[0], -.14), m.at(k[1], -.14)], k[2], k[3], GL, k[2] - .6, 0, true); R.cap([m.at(k[0]), m.at(k[1]), m.at(k[1], -.14), m.at(k[0], -.14)], [], k[2], ALU); [(k[0] + k[1]) / 2, k[0] + .03, k[1] - .03].forEach(function (s) { strip(A, B, s - .03, s + .03, k[2], k[3], ALU, -.1); }); strip(A, B, k[0], k[1], k[2] + .45, k[2] + .52, ALU, -.1); }); });
        roof(q, 6.5, LINK, .45); });
    }
    function pane(s, y, h) { return [s - .58, s + .58, y, y + (h || 1.45)]; }
    var G = [[1.9, 3.7, .45, 2.65], [1.9, 3.7, 3.35, 5.4], [5.4, 7.1, .45, 2.65], [5.4, 7.1, 3.35, 5.4]];
    // b along the wall is counted from the hall it starts at (8.4 for the north link, -22.55 for the south one)
    link(15.85, 2.65, 31.8, y2, y1, 12.95, 16.4, 8.4, 25.5, [pane(7.2, 10), pane(13, 10), pane(7.2, 7.05), pane(13, 7.05), [14, 16.2, .05, 2.5]], [[18.95, 22.75, 11.6, 20.3, G], [10, 12.75, 11.4, 16.6, []]]);
    link(-18.3, -30.8, .3, y3, y2, 15.75, 18.95, -22.55, -5.6, [pane(7.65, 12.8), pane(14.65, 12.8), pane(7.65, 9.9), pane(14.65, 9.9), pane(14.65, 7)], [[-15.2, -11.2, -19.5, -10.8, G]]);
    // on the north link: the flue near the ridge, the roof door and the cooler on its north gable
    var fl = T(16.5, 30); R.cyl(fl[0], fl[1], .42, 15.4, 17, 10, METAL); R.cyl(fl[0], fl[1], .62, 17.05, 17.4, 10, DUCT);
    strip(T(18.95, 31.85), T(12.75, 31.85), .75, 2.65, y1, y1 + 2.1, DOOR, .03); box(15.4, 32.2, y1 + .7, .8, .6, 1.1, UNIT);

    /* shrubs close to the walls, where the photographs show them */
    [[-30.6, 6.6, 1.1], [-30.8, 4.6, 1.3], [-30.4, 9.6, 1], [-25.5, 10, .8], [-23, 10.1, .8], [-56, -38.2, 1.1], [-53.5, -38.3, 1.2], [-50.5, -38.2, 1.1], [-47.5, -38.6, 1.2], [-44.6, -38.4, 1], [-40.5, -38.8, 1], [-34.6, -39.4, 1.3], [-29.5, -38.4, .9], [-27, -38.6, .9]].forEach(function (q) { var c = T(q[0], q[1]); R.lathe(c[0], c[1], [[q[2] * .5, 0], [q[2], q[2] * .6], [q[2] * .75, q[2] * 1.15], [.05, q[2] * 1.4]], 7, R.L.leaf('#46502f', .1), q[0]); });

    var res = R.finish();
    res.masks = [[r.sw, r.se, r.ne, r.nm, r.ni, r.b2, r.b1, r.b0, r.nw], [b.sw, b.s2, b.s1, b.s0, b.se, b.ne, b.n2, b.n1, b.n0, b.nw], [w.sw, w.s2, w.s1, w.s0, w.se, w.ne, w.ni, w.nm, w.nw],
      [T(10, 7.5), T(22.75, 7.5), T(22.75, 26), T(12.4, 26), T(12.4, 17), T(10, 17)], [T(-21.6, -23), T(-11.2, -23), T(-11.2, -5), T(-21.6, -5)]].map(function (g) { return K.offset(g, -.8); });
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-south-complex tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
