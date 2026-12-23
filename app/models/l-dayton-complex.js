/* Landmark: Dayton Complex, UNLV student housing, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv5-b.md (2026-12-22).
   - Outlines: OpenStreetMap relation 19649267 (members 1433149718 and 158777684, bridge 1433149719), metres round lng -115.142009, lat 36.101789
     (x east, y north).
   - Floors: 4, opened 2004 (UNLV, unlv.edu/maps/day, read 2026-12-22). The north-west half has four, the south-east half three: counted on the photographs.
   - Heights: MEASURED BY US on three photographs whose cameras were worked out from the mapped outlines (fit within 1 to 5 pixels): roofs 14.75 and
     11.6 m, green stair towers 16.8 and 14 m, open stair tower 13.5 m, ground floor 4.3 m, upper floors 3 m. Likely error 0.5 m.
   - Look: UNLV (one picture from the air, three from the ground, two air pictures of its neighbours) and the builder's own page
     (clarksullivan.com) for the south-east corner.
   In no picture: the whole west side, and the south end of the west wing (both plain). */
(function () {
'use strict';
VDMModels.define('L-dayton-complex', {
  name: 'Dayton Complex, UNLV',
  category: 'Non-Tourism',
  lng: -115.142009, lat: 36.101789,
  clear: 0, rot: 0,
  note: 'Outlines: OpenStreetMap relation 19649267. Four floors, opened 2004: UNLV. Heights measured by us on photographs (roofs 14.75 and 11.6 m, give or take ' +
    'half a metre). Look: UNLV and Clark/Sullivan photographs of the north, east and south sides and the courtyard. West side plain: no picture shows it.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#c0b5a6', glass: '#2c4a48', coat: .4, light: '#ffe2b4' } });
    var CREAM = R.L.paint('#c0ad95', .02), CJ = R.L.paint('#8d8377', .01), BLOCK = R.L.paint('#948b81', .02), BJ = R.L.paint('#6b5f57', .01), CONC = R.L.paint('#9b958c', .02),
      SAGE = R.L.paint('#93a18c', .02), SAGE2 = R.L.paint('#82937d', .02), PANEL = R.L.paint('#bfc0c1', .02), PJ = R.L.paint('#87898c', .01), EDGE = R.L.paint('#868e98', .02),
      WHITE = R.L.paint('#cfccc6', .02), ROOF = R.L.concrete(.005, '#b5afa5'), FR = R.L.paint('#c3c8c6', .02), BLIND = R.L.paint('#667d73', .03), BLIND2 = R.L.paint('#778c81', .03),
      GL = R.L.paint('#1f3533', .02), TEAL = R.L.paint('#1f4f48', .02), DARK = R.L.paint('#2b2a29', .01), SHADE = R.L.paint('#5a544d', .01), RAIL = R.L.paint('#b4b8ba', .02),
      STEEL = R.L.paint('#8f979e', .02), DOOR = R.L.paint('#d3d2ce', .02), SOFF = R.L.paint('#6f675d', .03, '#ffc890'), PLANT = R.L.paint('#a68d77', .02), SOIL = R.L.paint('#7a5a48', .01),
      LIT = R.facade('glass', { H: 20, lit: .8, albedo: '#2c4a48', coat: .3, light: '#ffe0ae' }), LOB = R.facade('glass', { H: 20, lit: .35, albedo: '#28433f', coat: .45, light: '#ffe0ae' });
    var BASE = 4.3, F2 = [5.2, 7], F3 = [8.17, 9.95], F4 = [11.17, 13.1];

    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; } }; }
    function strip(A, B, s0, s1, y0, y1, L, o) { var n = line(A, B); R.walls([n.at(s0, o || .02), n.at(s1, o || .02)], y0, y1, L, 0, s0, true); }
    function bar(A, B, s0, s1, o0, o1, y0, y1, L, T, under) { var n = line(A, B), g = [n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)]; R.walls(g, y0, y1, L); R.cap(g, [], y1, T || L); if (under) R.cap(g, [], y0, under, true); }
    /* a wall from A to B (outside on the right hand), set out by o, with openings set back in it. holes: [from, to, y0, y1, look, depth] */
    function wall(A, B, y0, y1, L, holes, o) {
      var n = line(A, B), l = n.l, off = o || 0; holes = holes || []; function at(s, d) { return n.at(s, off + (d || 0)); }
      var xs = [0, l], ys = [y0, y1]; holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); });
      function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); } xs = srt(xs); ys = srt(ys);
      for (var j = 0; j < ys.length - 1; j++) { var run = null, low = ys[j] < 4; for (var i = 0; i < xs.length; i++) { var solid = false;
        if (i < xs.length - 1) { var mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2; solid = !holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; }); }
        if (solid && run === null) run = xs[i];
        if (run !== null && (!solid || (low && xs[i] - run > 7))) { if (xs[i] > run) R.walls([at(run), at(xs[i])], ys[j], ys[j + 1], L, 0, run, true); run = solid ? xs[i] : null; } } }
      holes.forEach(function (h) { var D = h[5] || .26, p = at(h[0]), q = at(h[1]), p2 = at(h[0], -D), q2 = at(h[1], -D);
        R.walls([p2, q2], h[2], h[3], h[4] || GL, h[2] - .9, h[0], true); R.cap([p, q, q2, p2], [], h[2], L); if (h[3] > 11 || h[4] === SHADE) R.cap([p, q, q2, p2], [], h[3], L, true); R.walls([p, p2], h[2], h[3], L, 0, 0, true); R.walls([q2, q], h[2], h[3], L, 0, 0, true); });
    }
    /* the bedroom window: green blinds behind two panes, a slim head light, a small metal shelf under it, a white tray at the sill */
    function pane() { var r = R.rand(); return r < .1 ? LIT : r < .24 ? GL : r < .62 ? BLIND : BLIND2; }
    function dress(A, B, h, off, tray, yard) { // yard: the courtyard's windows, seen from further off, go without the shelf's top and the half-drawn blind
      var n = line(A, B), m = (h[0] + h[1]) / 2, o = (off || 0) - .24, s = h[3] - .42;
      if (!yard && R.rand() < .35) strip(A, B, R.rand() < .5 ? h[0] : m, h[1] - (R.rand() < .5 ? 0 : 1.02), h[2] + .2, h[2] + .75, GL, o - .005);
      strip(A, B, m - .035, m + .035, h[2], h[3], FR, o + .03); if (tray) strip(A, B, h[0] + .02, h[1] - .02, h[2], h[2] + .24, FR, o + .05);
      strip(A, B, h[0], h[1], s, h[3], TEAL, o + .01);
      R.walls([n.at(h[0], (off || 0) - .02), n.at(h[1], (off || 0) - .02)], s - .05, s + .04, FR, 0, 0, true); if (!yard) R.facePoly([[n.at(h[0], (off || 0) - .02), s + .04], [n.at(h[1], (off || 0) - .02), s + .04], [n.at(h[1], (off || 0) - .24), s + .04], [n.at(h[0], (off || 0) - .24), s + .04]], FR);
    }
    /* one side of a wing. S: where the windows start; W: their width; rows: the floors; top: the roof; ground: 1 = block base with windows, 0 = none here */
    function side(A, B, top, S, rows, o) {
      o = o || {}; var W = o.w || 2.07, hs = [], l = line(A, B).l, low = o.from == null ? BASE : o.from;
      rows.forEach(function (r) { S.forEach(function (s) { hs.push([s, s + W, r[0], r[1], pane()]); }); });
      wall(A, B, low, top, CREAM, hs); hs.forEach(function (h) { dress(A, B, h, 0, true, o.yard); });
      rows.forEach(function (r) { var e = 0; S.concat([l]).forEach(function (s) { if (s - e > .3) strip(A, B, e, s, r[1] - .02, r[1] + .02, CJ, .012); e = s + W; }); });
    }
    function base(A, B, S, o) { // the block ground floor, a hand proud of the wall above, with its tall windows
      o = o || {}; var W = o.w || 2.07, hs = (S || []).map(function (s) { return [s, s + W, o.sill == null ? .3 : o.sill, 2.6, pane()]; }).concat(o.more || []), l = line(A, B).l;
      wall(A, B, 0, BASE, BLOCK, hs, .08); hs.forEach(function (h, i) { if (i < (S || []).length) { dress(A, B, h, .08, false, o.yard); if (!o.yard) strip(A, B, h[0], h[1], .78, .84, FR, -.13); } });
      var n = line(A, B); R.facePoly([[n.at(0, .08), BASE], [n.at(l, .08), BASE], [n.at(l, 0), BASE], [n.at(0, 0), BASE]], EDGE); strip(A, B, 0, l, BASE - .07, BASE, EDGE, .1);
      strip(A, B, 0, l, 2.68, 2.74, BJ, .095); [3.2, 3.7].forEach(function (y) { strip(A, B, 0, l, y, y + .025, BJ, .09); }); var e = 0; hs.map(function (h) { return [h[0], h[1]]; }).sort(function (p, q) { return p[0] - q[0]; }).concat([[l, l]]).forEach(function (h) { if (h[0] - e > .2) strip(A, B, e, h[0], .8, .83, BJ, .09); e = h[1]; });
    }
    function flat(r, top, drop, inL) { var inn = K.offset(r, .32); R.band(r, inn, top, top, EDGE); R.walls(inn.slice().reverse(), top - drop, top, inL || WHITE); R.cap(inn, [], top - drop, ROOF);
      for (var i = 0; i < r.length; i++) { var a = r[i], b = r[(i + 1) % r.length]; strip(a, b, 0, line(a, b).l, top - .13, top + .005, EDGE, .03); } }
    function glassWall(A, B, y0, y1, n) { var l = line(A, B).l, i; wall(A, B, y0, y1, LOB); strip(A, B, 0, l, y1 - .95, y1, TEAL, .015); for (i = 0; i <= n; i++) { var s = Math.min(l - .06, Math.max(.06, l * i / n)); strip(A, B, s - .05, s + .05, y0, y1, FR, .05); }
      [y0 + .08, y0 + .8, y1 - 1.35, y1 - .06].forEach(function (y) { strip(A, B, 0, l, y - .045, y + .045, FR, .045); }); bar(A, B, 0, l, 0, .4, y1 - 1, y1 - .9, FR, FR, FR); }
    function rail(P, y, both) { [.2, .48, .76, 1.05].forEach(function (h, i) { var t = i === 3 ? .06 : .035; R.walls(P, y + h - t / 2, y + h + t / 2, RAIL, 0, 0, true); if (both !== false) R.walls(P.slice().reverse(), y + h - t / 2, y + h + t / 2, RAIL, 0, 0, true); });
      for (var i = 0; i < P.length - 1; i++) { var n = line(P[i], P[i + 1]), m = Math.max(1, Math.round(n.l / 3.6)); for (var k = 0; k <= m; k++) { var q = n.at(n.l * k / m); R.box(q[0], q[1], y - .1, .07, .07, 1.17, 0, RAIL, RAIL, true); } } }

    /* ================= outlines ================= */
    var a0 = [14.61, 34.1], a1 = [-25.5, 33.02], a2 = [-35.1, 32.78], a3 = [-34.94, 26.2], a4 = [-38.05, 26.12], a5 = [-36.6, -28.27], a6 = [-28.1, -28.04], a7 = [-28.27, -19.45], a8 = [-23.01, -19.34], a9 = [-23.82, 19.01], a10 = [14.98, 20];
    var b0 = [36.98, 21.1], b1 = [22.56, 20.77], b2 = [23.45, -18.1], b3 = [-14.94, -18.98], b4 = [-14.8, -25.25], b5 = [-18.47, -25.33], b6 = [-18.29, -34.14], b7 = [25.4, -32.4], b8 = [35.85, -30.8], b9 = [35.7, -24.14], b10 = [38.01, -23.86];
    var H4 = 14.75, H3 = 11.6, i, s, y;

    /* ================= the north-west half: four floors ================= */
    // north side: ten windows a floor; the glass corner at its east end, then the block
    side(a0, a1, H4, [.58, 4.56, 8.09, 11.99, 15.52, 19.42, 22.9, 26.75, 30.29, 34.2], [F2, F3, F4], { from: 3.37 });
    var n0 = line(a0, a1), g0 = n0.at(7.31); base(g0, a1, [], { more: [[13.4, 14.35, .05, 2.4, DOOR, .3], [28.1, 29.1, .05, 2.4, DOOR, .3]] }); glassWall(n0.at(0, -.06), n0.at(7.31, -.06), 0, 3.37, 4);
    [[7.8, .85], [8.75, .8]].forEach(function (q) { bar(g0, a1, q[0], q[0] + q[1], .12, .5, 2.55, 3.65, DOOR); strip(g0, a1, q[0] + .1, q[0] + q[1] - .1, 2.65, 3.55, STEEL, .52); });
    // east end: blank, with the three doors to the walkways, over the glass corner and the open passage
    var dr = [[4.6, 6.75], [7.5, 9.7], [10.45, 12.85]].map(function (q) { return [6.16, 7.65, q[0], q[1], SHADE, .9]; }); wall(a10, a0, 3.37, H4, CREAM, dr);
    dr.forEach(function (h) { strip(a10, a0, 6.62, 7.55, h[2] + .02, h[3] - .35, DARK, -.86); strip(a10, a0, 6.62, 6.7, h[2], h[3] - .35, FR, -.84); strip(a10, a0, 7.47, 7.55, h[2], h[3] - .35, FR, -.84); });
    [5.2, 7, 8.17, 9.95, 11.17, 13.1].forEach(function (z) { strip(a10, a0, 0, 6.1, z, z + .035, CJ, .012); strip(a10, a0, 7.7, 14.1, z, z + .035, CJ, .012); });
    var e0 = line(a10, a0), q0 = e0.at(7.77, -.06); glassWall(q0, e0.at(14.1, -.06), 0, 3.37, 4); bar(a10, a0, 10.6, 11.4, -.1, .06, 0, 3.37, CONC);
    var p1 = [7.35, 27.55], p2 = [7.5, 19.8]; glassWall(p1, q0, 0, 3.37, 4); wall(p2, p1, 0, 3.37, BLOCK); R.cap([a10, [14.8, 27.75], p1, p2], [], 3.37, SOFF, true); R.box(14.5, 20.6, 0, .6, .6, 3.37, .03, CONC); R.box(8, 20.4, 0, .5, .5, 3.37, .03, CONC);
    // courtyard sides
    var cS = [.42, 4.45, 8.11, 12.07, 15.67, 19.73, 23.3, 27.25, 30.85, 34.8], wS = [.61, 4.58, 8.18, 12.2, 15.81, 19.76, 23.37, 27.3, 31, 35.26];
    var L9 = line(a9, a10).l, nS = cS.map(function (s) { return L9 - s - 2.07; }).reverse(); side(a9, a10, H4, nS, [F2, F3, F4], { from: 3.37, yard: 1 });
    var bw = line(a9, a10), b_ = bw.at(31.3); base(a9, b_, nS.filter(function (s) { return s < 29; }), { sill: .2, yard: 1 });
    side(a8, a9, H4, wS, [F2, F3, F4], { yard: 1 }); base(a8, a9, wS, { sill: .5, yard: 1 });
    // the grey block stair tower at the south end, two slits a floor
    var sl = []; [[5.4, 6.55], [8.4, 9.55], [11.3, 12.45]].forEach(function (r) { sl.push([5.55, 5.85, r[0], r[1], DARK, .2], [6.55, 6.85, r[0], r[1], DARK, .2]); });
    wall(a6, a7, 0, H4, BLOCK, sl); wall(a7, a8, 0, H4, BLOCK); wall(a5, a6, 0, H4, CREAM); [2.7, 4.3, 7.3, 10.3, 13.2].forEach(function (z) { strip(a6, a7, 0, 8.6, z, z + .04, BJ, .015); });
    // west side: in no picture. Plain, with the base and the joints the other sides have
    wall(a4, a5, BASE, H4, CREAM); base(a4, a5, []); [F2, F3, F4].forEach(function (r) { [r[0], r[1]].forEach(function (z) { strip(a4, a5, 0, 54.4, z, z + .035, CJ, .012); }); });

    /* the white panelled corner bay: two tall windows a floor on a face. ss = where they start; blank faces carry only the joints */
    function bay(A, B, top, ss, rows) {
      var hs = [[.12, 2.62]].concat(rows).reduce(function (o, r, k) { ss.forEach(function (s) { o.push([s, s + 2.24, r[0], r[1], k ? GL : BLIND]); }); return o; }, []), l = line(A, B).l;
      wall(A, B, 0, top, PANEL, hs, 0); hs.forEach(function (h) { var sh = h[3] - .38, k = h[2] < 1 ? .72 : .78; strip(A, B, h[0], h[1], h[2] + k - .035, h[2] + k + .035, FR, -.2); strip(A, B, h[0], h[1], sh, h[3], TEAL, -.24); strip(A, B, (h[0] + h[1]) / 2 - .02, (h[0] + h[1]) / 2 + .02, h[2], h[3], GL, -.22);
        [h[0] + .035, h[1] - .035].forEach(function (s) { strip(A, B, s - .035, s + .035, h[2], h[3], FR, -.2); }); bar(A, B, h[0] - .04, h[1] + .04, -.2, .12, sh - .05, sh + .05, FR); if (h[2] > 1 && R.rand() < .5) strip(A, B, h[0] + .07, h[1] - .07, h[2] + .04, h[2] + k - .05, BLIND, -.235); });
      var js = ss.length ? [ss[0] - .1, ss[0] + 2.38, ss[1] + 2.34] : [l / 3, l * 2 / 3]; js.forEach(function (s) { if (s > .1 && s < l - .1) { strip(A, B, s, s + .03, 2.75, 4.1, PJ, .012); strip(A, B, s, s + .03, rows[rows.length - 1][1] + .1, top - .15, PJ, .012); } });
      [2.75, 4.05, 7.03].concat(top > 13 ? [10.05, 13, 14.2] : [10, 11.05]).forEach(function (z) { strip(A, B, 0, l, z, z + .03, PJ, .012); });
    }
    var B2 = [4.2, 6.85], B3 = [7.2, 9.85], B4 = [10.2, 12.85], ln = line(a1, a2).l;
    bay(a1, a2, H4, [ln - 5.24, ln - 2.7], [B2, B3, B4]); bay(a2, a3, H4, [], [B2, B3, B4]); wall(a3, a4, 0, H4, CREAM);
    flat([a0, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10], H4, 1);

    /* ================= the south-east half: three floors ================= */
    // Wilbur Street side: twelve windows a floor; block base, then the glass lobby, then open ground under the building
    var eS = [.91, 4.79, 8.3, 12.19, 15.74, 19.63, 23.18, 27.08, 30.62, 34.53, 38.05, 42]; side(b10, b0, H3, eS, [F2, F3], { from: 3.37 });
    var E = line(b10, b0), m0 = E.at(19.65), m1 = E.at(24.5, -.1); base(b10, m0, [.95, 4.9, 8.44, 12.27, 15.75], { sill: .12 }); glassWall(E.at(19.65, -.1), m1, 0, 3.37, 3);
    var m2 = [22.98, .32], m3 = [23.1, -5.2]; glassWall(m1, m2, 0, 3.37, 7); glassWall(m2, m3, 0, 3.37, 3); R.cap([m1, b0, b1, m2], [], 3.37, SOFF, true);
    [[35.2, 20.3], [35.45, 12.3], [35.6, 4.6], [24.3, 20], [24.45, 12], [24.6, 4.4]].forEach(function (p) { R.box(p[0], p[1], 0, .8, .8, 3.37, -.023, CONC, CONC, true); });
    [[29, 17], [29.2, 8]].forEach(function (p) { R.glow(p[0], p[1], .3, 6, 6, 0, '#ffcf96', .22); }); R.glow(11, 24, .3, 4, 4, 0, '#ffcf96', .2);
    // north end: blank
    wall(b0, b1, 3.37, H3, CREAM); [5.2, 7, 8.17, 9.95].forEach(function (z) { strip(b0, b1, 0, 14.4, z, z + .035, CJ, .012); });
    // courtyard sides
    var L2 = line(b1, b2).l, vS = cS.map(function (s) { return s + .5; }); side(b1, b2, H3, vS, [F2, F3], { from: 3.37, yard: 1 }); base(m3, b2, [1.6, 5.2, 8.9], { sill: .4, w: 1.5, yard: 1 });
    var L3 = line(b2, b3).l, sS = cS.map(function (s) { return L3 - s - 2.07; }).reverse(); side(b2, b3, H3, sS, [F2, F3], { yard: 1 }); base(b2, b3, sS, { sill: .8, yard: 1 });
    wall(b3, b4, 0, H3, CREAM); wall(b4, b5, 0, H3, CREAM); wall(b5, b6, 0, H3, CREAM);
    // south side, to Tropicana: ten windows a floor and on the ground
    var tS = [4.83, 8.81, 12.34, 16.32, 19.85, 23.83, 27.36, 31.34, 34.87, 38.86]; side(b6, b7, H3, tS, [F2, F3]); base(b6, b7, tS, { sill: .5 });
    var bs = [27.8, -31], ls = line(bs, b8).l; bay(bs, b8, H3, [ls - 5.6, ls - 3.06], [B2, B3]); bay(b8, b9, H3, [.95, 3.47], [B2, B3]);
    wall(b9, b10, BASE, H3, CREAM); base(b9, b10, []); [5.2, 7, 8.17, 9.95].forEach(function (z) { strip(b9, b10, 0, 2.3, z, z + .035, CJ, .012); });
    flat([b0, b1, b2, b3, b4, b5, b6, b7, [25.45, -31.07], b8, b9, b10], H3, 1);

    /* ================= the two green stair towers: a slim slab out past the wall, a wider block on the roof ================= */
    function sage(A, B, C, D, W, top, rf, doors) { // A..D the slab, counter-clockwise from its outer east corner; W the roof block
      R.walls([A, B, C, D], 0, 2.55, SAGE2, 0, 0); R.walls([A, B, C, D], 2.55, top, SAGE, 0, 0); [2.55, 7.3, rf + .9].forEach(function (z) { var r = [A, B, C, D]; for (var k = 0; k < 4; k++) strip(r[k], r[(k + 1) % 4], 0, line(r[k], r[(k + 1) % 4]).l, z, z + .035, SAGE2, .012); });
      flat([A, B, C, D], top, .35, WHITE); R.walls(W, rf, top - .28, SAGE, 0, 0); flat(W, top - .28, .35, WHITE);
      doors.forEach(function (d) { R.box(d[0], d[1], rf + .1, .12, 1.05, 2.1, .02, DOOR, DOOR); });
    }
    sage([-22.75, 34.55], [-25.5, 34.47], [-25.08, 17.3], [-22.3, 17.37], [[-22.72, 32.2], [-28.1, 32.06], [-27.7, 17.25], [-22.32, 17.39]], 16.8, 13.75, [[-22.66, 30.2]]);
    sage([27.6, -17.3], [24.85, -17.37], [25.1, -33.2], [27.88, -33.13], [[27.62, -17.28], [22.6, -17.4], [22.9, -30.4], [27.86, -30.28]], 13.8, 10.6, [[27.85, -29], [27.8, -26]]);
    R.lathe(-22.42, 24.4, [[0.02, 15.4], [0.02, 15.41]], 3, DARK); R.box(-22.35, 24.4, 15, .2, .8, .8, 0, STEEL, STEEL);

    /* ================= the open stair tower on the north-east, and the walkways it feeds ================= */
    var t0 = [36.55, 29.14], t1 = [27.75, 28.9], t2 = [27.82, 26.32], t3 = [36.62, 26.58], TT = 13.5, tj = [1, 2.6, 4.3, 5.44, 7.32, 8.38, 10.24, 11.3];
    var op = [[4.33, 5.44], [7.32, 8.38], [10.24, 11.3]], nh = op.map(function (r) { return [.78, 4.77, r[0], r[1], SHADE, .5]; }).concat([[6.93, 7.7, 4.33, 11.3, DARK, .5]]);
    wall(t0, t1, 0, TT, BLOCK, nh); wall(t3, t0, 0, TT, BLOCK, [[.45, 2.2, 2.8, 12.55, SHADE, .9]]); wall(t1, t2, 0, TT, BLOCK, [[.5, 2.1, 4.5, 6.7, DARK, .5], [.5, 2.1, 7.5, 9.7, DARK, .5], [.5, 2.1, 10.45, 12.6, DARK, .5]]); wall(t2, t3, 0, TT, BLOCK); flat([t0, t1, t2, t3], TT, .7);
    [[t0, t1, 0, .75], [t0, t1, 4.8, 6.9], [t0, t1, 7.72, 8.8], [t3, t0, 0, .43], [t3, t0, 2.22, 2.56], [t1, t2, 0, .48], [t2, t3, 0, 8.8]].forEach(function (q) { tj.forEach(function (z) { strip(q[0], q[1], q[2], q[3], z, z + .05, BJ, .015); }); });
    op.forEach(function (r) { [.2, .4, .6, .8, 1].forEach(function (h) { strip(t0, t1, .8, 2.1, r[0] + h - .015, r[0] + h + .015, RAIL, -.12); strip(t0, t1, 3.6, 4.75, r[0] + h - .015, r[0] + h + .015, RAIL, -.3); }); var n = line(t0, t1); R.facePoly([[n.at(1.6, -.4), r[1]], [n.at(3.9, -.4), r[0]], [n.at(3.4, -.4), r[0]], [n.at(1.1, -.4), r[1]]], CONC, { toward: [0, 1, 0] }); });
    [2.8, 5.85, 8.75].forEach(function (z) { var n = line(t3, t0); strip(t3, t0, .47, 2.18, z, z + .2, CONC, -.1); [.4, .58, .76, .94, 1.12, 1.3].forEach(function (h) { strip(t3, t0, .47, 2.18, z + h - .02, z + h + .02, RAIL, -.1); }); strip(t3, t0, 1.3, 1.36, z + .2, z + 1.3, RAIL, -.09); R.facePoly([[n.at(.5, -.7), z + 1.3], [n.at(2.1, -.7), z + 2.7], [n.at(2.1, -.7), z + 2.4], [n.at(.5, -.7), z + 1]], CONC, { toward: [1, 0, 0] }); });
    [[4.5, 1.1], [7.5, .38], [10.42, .38]].forEach(function (q) { var g = [[14.8, 26.05], [27.8, 26.35], [27.76, 28.05], [14.75, 27.75]], h = [[25.7, 21.02], [27.85, 21.08], [27.8, 26.35], [25.65, 26.3]];
      [g, h].forEach(function (r) { R.walls(r, q[0] - q[1], q[0], CONC, 0, 0); R.cap(r, [], q[0], CONC); R.cap(r, [], q[0] - q[1], SOFF, true); }); rail([g[2], g[3]], q[0]); rail([g[0], [25.65, 26.3], h[0]], q[0]); rail([h[1], [27.82, 26.35]], q[0]); });
    [[21.75, 28.4, 11.2], [21.8, 25.7, 11.2]].forEach(function (c) { R.box(c[0], c[1], 0, .62, .5, c[2], .023, CONC); }); [[27.4, 21.8], [25.9, 25.9]].forEach(function (c) { R.box(c[0], c[1], 0, .4, .4, 10.1, .023, CONC); });

    /* the covered bridge on the south-west (OpenStreetMap way 1433149719) */
    [4.5, 7.5].forEach(function (z) { var g = [[-28.1, -28.02], [-18.4, -27.78], [-18.45, -25.95], [-28.13, -26.2]]; R.walls(g, z - .38, z, CONC, 0, 0); R.cap(g, [], z, CONC); R.cap(g, [], z - .38, SOFF, true); rail([g[0], g[1]], z); rail([g[2], g[3]], z); });
    var cv = [[-28.1, -28.3], [-18.4, -28.05], [-18.45, -25.7], [-28.13, -25.95]]; R.walls(cv, 10.25, 10.58, CONC, 0, 0); R.cap(cv, [], 10.58, ROOF); R.cap(cv, [], 10.25, SOFF, true); [[-23.2, -27.9], [-23.25, -26.05]].forEach(function (c) { R.box(c[0], c[1], 0, .5, .4, 10.25, .023, CONC); });

    /* ================= on the roofs: vents, hatches, two cooling units, the solar rows ================= */
    function vent(x, y, z) { R.box(x, y, z, .75, .75, .35, 0, WHITE); R.cyl(x, y, .27, z + .35, z + 1.15, 5, STEEL, STEEL); }
    [[24.3, -13.6], [24.3, -5.6], [24.2, 1.8], [24.1, 9.3], [23.9, 17], [12.9, -31.2], [5.7, -31.4], [-2.2, -31.6], [-9.7, -31.8], [-16.6, -31.9]].forEach(function (p) { vent(p[0], p[1], 10.6); });
    [[-35.1, -20.8], [-35.3, -14], [-35.5, -6.4], [-35.7, 1], [-35.9, 8.6], [10.5, 21.3], [4.8, 21.3], [-2, 21.1], [-9.6, 20.9], [-17, 20.7]].forEach(function (p) { vent(p[0], p[1], 13.75); });
    [[33, -10], [32.4, 4], [31.8, 15], [4, -24], [-8, -26]].forEach(function (p) { R.box(p[0], p[1], 10.6, .9, .7, .25, 0, STEEL); }); R.box(29.9, -20.6, 10.7, .95, .95, 1, .02, DARK, STEEL); R.box(-20.9, 27.4, 13.9, .95, .95, 1, .02, DARK, STEEL); R.box(32.6, -23.3, 10.6, .8, .6, .8, .4, STEEL);
    var SOL = R.L.paint('#3d4a5c', .03), SOE = R.L.paint('#a5adb5', .02);
    function solar(x0, x1, y, z) { var a = 1.15; R.facePoly([[[x0, y], z + .22], [[x1, y], z + .22], [[x1, y + a], z + .5], [[x0, y + a], z + .5]], SOL, { toward: [0, 0, 1] }); R.walls([[x0, y - .01], [x1, y - .01]], z + .12, z + .24, SOE, 0, 0, true); R.walls([[x1, y + a + .01], [x0, y + a + .01]], z, z + .5, SOE, 0, 0, true);
      for (var x = x0 + 2.72; x < x1 - .5; x += 2.72) R.facePoly([[[x - .03, y], z + .24], [[x + .03, y], z + .24], [[x + .03, y + a], z + .52], [[x - .03, y + a], z + .52]], SOE, { toward: [0, 0, 1] }); }
    for (i = 0; i < 5; i++) { y = 24.3 + i * 1.62; if (i === 1 || i === 2) { solar(-16.3, -4, y, 13.75); solar(3, 11.2, y, 13.75); } else solar(-16.3, 11.2, y, 13.75); }
    for (i = 0; i < 16; i++) solar(-32.9, -24.7, -16.5 + i * 1.98, 13.75);

    /* ================= the ground the pictures show: low block planters on the street corner, the round one in the courtyard ================= */
    function planter(r, h) { var inn = K.offset(r, .3); R.walls(r, 0, h, PLANT, 0, 0); R.band(r, inn, h, h, PLANT); R.cap(inn, [], h - .12, SOIL); }
    planter([[44.2, 38.8], [43.2, 43.6], [40.6, 44.1], [41.3, 38.9]], .9); planter([[37.8, 40.8], [37.4, 44.3], [31, 43.9], [32.3, 39.9]], .9); planter([[42.1, 3.6], [41.4, -1.7], [45, -2.6], [45, 1.4]], .9); planter([[41.2, 24.9], [40.9, 21.6], [44.1, 22], [44.4, 25.3]], .8); planter([[30.6, 15.7], [30.8, 11.5], [34.3, 11.6], [34.2, 17]], .8);
    var rd = []; for (i = 0; i < 20; i++) rd.push([.5 + 3.3 * Math.cos(i * Math.PI / 10), .75 + 3.3 * Math.sin(i * Math.PI / 10)]); planter(rd, .65);
    for (i = 0; i < 9; i++) { s = i * .698 + .2; var pr = i === 8 ? 0 : 9.2; R.cyl(.5 + pr * Math.cos(s), .75 + pr * Math.sin(s), .13, 0, 5.2, 4, STEEL, STEEL); }
    for (i = 0; i < 5; i++) { s = i * 2.4; R.lathe(.5 + .5 * i * Math.cos(s), .75 + .5 * i * Math.sin(s), [[.35, .5], [.75, .9], [.1, 1.3]], 5, R.L.leaf(i % 3 ? '#56663c' : '#7d8a72', .08)); }
    [[42.4, 41.4, 6], [34.4, 42, 6.4], [43.2, .4, 5], [42.6, 23.3, 6.5], [41.6, -13, 5.2]].forEach(function (p) { R.tree(p[0], p[1], { h: p[2], color: '#445a30' }); });
    [[-11, 12.5, 6, '#a07a35'], [12.5, 10, 6, '#a88235'], [14.5, -9, 5.5, '#9a6a30'], [-12.5, -11, 6, '#445a30'], [4, -13, 5.6, '#a5762f']].forEach(function (p) { R.tree(p[0], p[1], { h: p[2], color: p[3] }); });
    for (i = 0; i < 9; i++) { s = i < 4 ? [30.8 + i * 1.8 + .4 * R.rand(), -34.6 - .8 * R.rand()] : [39 + 1.2 * R.rand(), -30 + (i - 4) * 4.6]; R.lathe(s[0], s[1], [[.45, 0], [.8, .45], [.1, .95]], 5, R.L.leaf(i % 3 ? '#66683c' : '#8a8a6a', .08)); }

    var res = R.finish();
    res.masks = [[a0, [-22.7, 34.6], [-25.5, 34.5], a2, a3, a4, a5, a6, a7, a8, a9, a10], [b0, b1, b2, b3, b4, b5, b6, b7, [25.1, -33.2], [27.9, -33.1], [27.85, -31], b8, b9, b10], [t0, t1, t2, t3],
      // both halves are L-shaped: the middle of each lies out in the courtyard, and the city drops its own box only when a mask covers that middle
      [[-24.5, 7], [-15, 7], [-15, 18.5], [-24.5, 18.5]], [[9.5, -19.5], [24, -19.5], [24, -10], [9.5, -10]],
      [[-27.9, -28], [-18.5, -28], [-18.5, -25.9], [-27.9, -25.9]]];   // the bridge, which the city also has as a box of its own
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-dayton-complex tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
