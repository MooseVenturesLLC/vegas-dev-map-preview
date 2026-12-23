/* Landmark: John S. Wright Hall, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv4-b.md (2026-12-22).
   - Outline: OpenStreetMap relation 11833807 with its inner court; the wings A, B and C from UNLV's own plan (unlv.edu/maps/wri).
   - Floors: 3 in each wing (unlv.edu/maps/wri-a, wri-b, wri-c, read 2026-12-22). Opened 1965, rebuilt and enlarged by 2005. No height published.
   - Heights: MEASURED BY US on UNLV's air view wri-d65364-06 and the 2026 air view together, the outline as the ruler: red frame 10.6 m,
     drum 12.4 m, wing C 8 m at the plaza, 10.55 m at the terrace, 15.2 m at the back; give or take 1 m.
   - Look: east and south-east UNLV and the architects (kga.design); roofs, terrace and wing A's south wall from the two air views; the
     walk between B and C from the west: the architects.
   In NO picture: how the ground floor meets the stairs behind the drum, the west ends of A and C, wing C's north side at the ground, the court's north wall: plain.
   Frame: u east, v north, turned 2.6 degrees. */
(function () {
'use strict';
VDMModels.define('L-wright-hall', {
  name: 'John S. Wright Hall, UNLV',
  category: 'Non-Tourism',
  lng: -115.13994, lat: 36.10708,
  clear: 0, rot: 0,
  note: 'Outline: OpenStreetMap relation 11833807; wings from UNLV\'s plan. Three floors: UNLV. Heights measured by us on UNLV air views (give or ' +
    'take 1 m). Look: UNLV and KGA Architecture photographs of the east, south-east and the walk between the wings. West ends plain: no picture.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#b5aea2', glass: '#1d2630', coat: .5, light: '#ffe0ae' } });
    var a = .045, ca = Math.cos(a), sa = Math.sin(a), PI = Math.PI, i, j, k;
    function P(p) { return [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]; }
    function ring(r) { return r.map(P); }
    function box(u0, u1, v0, v1, y0, y1, L, T, nt) { var c = P([(u0 + u1) / 2, (v0 + v1) / 2]); R.box(c[0], c[1], y0, u1 - u0, v1 - v0, y1 - y0, a, L, T || L, nt); }
    function mem(A, B, w, h, L, caps) { var p = P(A), q = P(B); R.member([p[0], p[1], A[2]], [q[0], q[1], B[2]], w, h, L, caps); }
    var BLK = R.L.paint('#aea79b', .02), BLKJ = R.L.paint('#968f84', .01), TAN = R.L.paint('#a88b70', .02), TANJ = R.L.paint('#8c735b', .01), COP = R.L.paint('#b9a68f', .02), MAR = R.L.paint('#5e3f3a', .015), RED = R.L.paint('#754b41', .02), REDJ = R.L.paint('#613c34', .01), REDL = R.L.paint('#7f5448', .02),
      DRUM = R.L.paint('#b1aa9f', .02), DRUMJ = R.L.paint('#c3bcb0', .02), ROOF = R.L.concrete(.005, '#c2beb6'), DECK = R.L.concrete(.01, '#8f8980'), SLAB = R.L.paint('#8b847a', .02), RAIL = R.L.paint('#a9aeb0', .03), DARK = R.L.paint('#1d1f22', .01), WIN = R.L.paint('#26303a', .03), STEEL = R.L.paint('#5d3732', .015),
      GRN = R.L.paint('#8f9a94', .02), DOOR = R.L.paint('#b09a75', .02), WHT = R.L.paint('#d4d3cd', .05), UMB = R.L.paint('#7a4f66', .02), LAMP = R.L.light('#ffe8c4', 1.3);
    var LIT = R.facade('glass', { H: 12, lit: .8, albedo: '#28313a', coat: .3, light: '#ffdca6' });

    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return P([A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]); } }; }
    function strip(A, B, s0, s1, y0, y1, L, o) { var n = line(A, B); R.walls([n.at(s0, o || .03), n.at(s1, o || .03)], y0, y1, L, 0, s0, true); }
    function uniq(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); }
    /* a pierced wall: at(s, o) gives a plan point s along it and o out from it; holes [s0, s1, y0, y1]; dep thick, both faces and the reveals */
    function pierced(at, S, y0, y1, dep, holes, L, Lin, top) {
      var xs = uniq(S.concat.apply(S.slice(), holes.map(function (h) { return [h[0], h[1]]; }))), n = xs.length;
      function hole(m, y) { return holes.some(function (h) { return m > h[0] && m < h[1] && y > h[2] && y < h[3]; }); }
      for (var i = 0; i < n - 1; i++) { var m = (xs[i] + xs[i + 1]) / 2, ys = uniq([y0, y1].concat.apply([y0, y1], holes.filter(function (h) { return m > h[0] && m < h[1]; }).map(function (h) { return [h[2], h[3]]; })));
        for (var j = 0; j < ys.length - 1; j++) { if (hole(m, (ys[j] + ys[j + 1]) / 2)) continue;
          R.walls([at(xs[i], 0), at(xs[i + 1], 0)], ys[j], ys[j + 1], L, 0, xs[i], true); R.walls([at(xs[i + 1], -dep), at(xs[i], -dep)], ys[j], ys[j + 1], Lin || L, 0, xs[i], true); }
        ys.slice(1, -1).concat([y1]).forEach(function (y) { var up = !hole(m, y + .05) || y === y1, dn = !hole(m, y - .05), q = [at(xs[i], 0), at(xs[i + 1], 0), at(xs[i + 1], -dep), at(xs[i], -dep)]; if (y === y1) R.cap(q, [], y, top || L); else if (dn) R.cap(q, [], y, L); else if (up) R.cap(q, [], y, L, true); }); }
      holes.forEach(function (h) { R.walls([at(h[0], 0), at(h[0], -dep)], h[2], h[3], L, 0, 0, true); R.walls([at(h[1], -dep), at(h[1], 0)], h[2], h[3], L, 0, 0, true); });
      R.walls([at(S[0], -dep), at(S[0], 0)], y0, y1, L, 0, 0, true); R.walls([at(S[S.length - 1], 0), at(S[S.length - 1], -dep)], y0, y1, L, 0, 0, true); }
    /* a roofed block: walls with a low parapet and a white roof set inside */
    function block(g, y0, y1, L, cop, drop, roofL) { var r = ring(g), q = K.offset(r, .3); R.walls(r, y0, y1, L); R.band(r, q, y1, y1, cop || COP); R.walls(q.slice().reverse(), y1 - (drop || .4), y1, L); R.cap(q, [], y1 - (drop || .4), roofL || ROOF); }
    /* windows on a wall: frame, dark glass, now and then a lit one */
    function wins(A, B, list, w, y0, y1) { list.forEach(function (s) { strip(A, B, s - w / 2 - .08, s + w / 2 + .08, y0 - .08, y1 + .08, BLKJ, .025); strip(A, B, s - w / 2, s + w / 2, y0, y1, R.rand() < .2 ? LIT : WIN, .045); strip(A, B, s - .03, s + .03, y0, y1, BLKJ, .06); }); }
    function rails(p, q, y0, n) { for (var r = 0; r < n; r++) mem([p[0], p[1], y0 + r * .26], [q[0], q[1], y0 + r * .26], .07, .07, RAIL); }

    var TA = 10.7, FR = 10.6, UF = 19.6, B0 = -39.9, B1 = -5, G1 = 14.5, F2 = 3.3, F3 = 6.9, DK0 = 9.4;

    /* ================= wings A and B round their court ================= */
    var A = [[-26.3, -37.9], [13.3, -37.3], [G1, -36], [G1, -26.9], [-15.1, -27], [-14.9, -18.7], [G1, -18.1], [G1, -6.2], [-1.3, -6.4], [-1.3, -8.7], [-31.8, -9], [-36.9, -7.1], [-36.7, -19.1], [-27.8, -18.9], [-27.8, -24.7], [-26.3, -24.7]];
    (function () { var r = ring(A), n = r.length, q = K.offset(r, .3);
      // per wall: tan on the south and the link, pale block round wing B and the court
      for (i = 0; i < n; i++) R.walls([r[i], r[(i + 1) % n]], 0, TA, i < 2 || i > 11 ? TAN : i === 4 ? TAN : BLK, 0, 0, true);
      R.band(r, q, TA, TA, COP); R.walls(q.slice().reverse(), TA - .35, TA, COP); R.cap(q, [], TA - .35, ROOF);
    })();
    // the court's south face of wing B: three rows of dark windows (the top row is the one in the air view)
    var CB = [[-14.9, -18.7], [G1, -18.1]], sx = []; for (i = 0; i < 10; i++) sx.push(2.2 + i * 2.75); [1.2, 4.6, 8].forEach(function (y) { wins(CB[0], CB[1], sx, 1, y, y + 1.7); });
    // the link at the court's west end: dark open gallery with rails under a tan top
    [[F2 + .8, F3 - .6], [F3 + .6, 9.4]].forEach(function (h) { strip([-15.1, -27], [-14.9, -18.7], .8, 7.4, h[0], h[1], DARK, .04); for (k = 0; k < 3; k++) strip([-15.1, -27], [-14.9, -18.7], .8, 7.4, h[0] + .2 + k * .26, h[0] + .27 + k * .26, RAIL, .08); });
    // wing A's south wall: seven tall round-headed red panels, cut lines
    var SA = [[-26.3, -37.9], [13.3, -37.3]], sl = line(SA[0], SA[1]);
    for (i = 0; i < 7; i++) (function (c) { var w = 1, n = 6, pts = [[-w, 0], [w, 0]]; for (k = 0; k <= n; k++) { var t = k / n * PI; pts.push([w * Math.cos(t), 8.5 + 1.25 * Math.sin(t)]); }
      R.facePoly(pts.map(function (p) { return [sl.at(c + p[0], .34), p[1]]; }), RED, { toward: [sa, -ca, 0] });
      for (k = 1; k < pts.length; k++) { var p = pts[k], q = pts[(k + 1) % pts.length], z = [[sl.at(c + p[0], .34), p[1]], [sl.at(c + q[0], .34), q[1]], [sl.at(c + q[0], 0), q[1]], [sl.at(c + p[0], 0), p[1]]]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > .02) R.facePoly(z, REDJ, { from: [sl.at(c, .17)[0], sl.at(c, .17)[1], 5] }); } })(9.4 + i * 2.8);
    [3.4, 7].forEach(function (y) { strip(SA[0], SA[1], 0, 39.4, y, y + .06, TANJ); });
    // wing B's north face on the walk: pale block, a tan stepped front toward the west with ribbon windows, a dark red line (architects' view from the west)
    var NB = [[-1.3, -8.7], [-31.8, -9]]; box(-24, -10, -9, -7.4, 0, 7.2, TAN, COP); box(-18, -8, -9, -8, 7.2, TA + .3, TAN, COP);
    [[1.1, 2.9], [4.4, 6.2]].forEach(function (y) { strip([-10, -7.4], [-24, -7.4], 1.5, 12.5, y[0], y[1], WIN, .04); for (k = 0; k < 9; k++) strip([-10, -7.4], [-24, -7.4], 1.5 + k * 1.37, 1.58 + k * 1.37, y[0], y[1], BLKJ, .07); }); strip([-10, -7.4], [-24, -7.4], 0, 14, 3.4, 3.8, MAR); strip([-8, -8], [-18, -8], 1.5, 4, 8, 9.8, WIN, .04); strip([-8, -8], [-18, -8], 5, 9, 8, 9.8, WIN, .04);
    wins([G1, -6.2], [-1.3, -6.4], [3, 6, 9, 12], 1.1, 1.2, 2.9); wins([G1, -6.2], [-1.3, -6.4], [3, 6, 9, 12], 1.1, 4.6, 6.3); wins([G1, -6.2], [-1.3, -6.4], [3, 6, 9, 12], 1.1, 8, 9.7);
    [[1.1, 2.9], [4.4, 6.2]].forEach(function (y) { strip([-24, -7.4], [-24, -9], .35, 1.25, y[0], y[1], WIN, .04); }); strip([-18, -8], [-18, -9], .2, .85, 8, 9.8, WIN, .04); strip([-24, -7.4], [-24, -9], 0, 1.6, 3.4, 3.8, MAR); wins(NB[0], NB[1], [18.2, 20.2, 22.2], .7, 8, 9.8);
    // the west ends (no picture): the mapped blocks, plain and lower
    block([[-43.4, -41.9], [-30.7, -41.7], [-30.7, -37.9], [-26.3, -37.9], [-26.3, -24.9], [-32.9, -24.9], [-32.9, -28.9], [-43.6, -29.1]], 0, 7.2, TAN, COP);
    // roof gear at the west end, and the pale stair box by the frame
    [[-22, -13.5, -23.6, -19.8]].forEach(function (g) { for (k = 0; k < 3; k++) { mem([g[0], g[2], TA + .3 + k * .4], [g[1], g[2], TA + .3 + k * .4], .06, .06, RAIL); mem([g[0], g[3], TA + .3 + k * .4], [g[1], g[3], TA + .3 + k * .4], .06, .06, RAIL); } for (k = 0; k < 6; k++) [2, 3].forEach(function (e) { mem([g[0] + k * 1.7, g[e], TA], [g[0] + k * 1.7, g[e], TA + 1.15], .06, .06, RAIL); }); });
    box(10.6, G1 + .6, -36.4, -32.6, TA - .4, TA + .75, BLK, ROOF); box(-20, -18.6, -34, -32.4, TA - .4, TA + .7, GRN);

    /* ================= the red stone frame along the plaza and the walks behind it ================= */
    var N = 9, BAY = (B1 - B0) / N, W = 2.78, holes = []; function at(s, o) { return P([UF + (o || 0), B0 + s]); }
    for (i = 0; i < N; i++) { var s0 = BAY * i + (BAY - W) / 2, s1 = s0 + W; holes.push([s0, s1, 0, 6.1], [s0, s1, 7.55, 9.15]); }
    pierced(at, [0, B1 - B0], 0, FR, .95, holes, RED, RED, COP);
    R.walls([at(-.06, .06), at(B1 - B0, .06)], FR - .02, FR + .22, COP, 0, 0, true); R.walls([at(-.06, -1.01), at(-.06, .06)], FR - .02, FR + .22, COP, 0, 0, true); R.walls([at(B1 - B0, -1.01), at(-.06, -1.01)], FR - .02, FR + .22, COP, 0, 0, true); R.cap([at(-.06, -1.01), at(-.06, .06), at(B1 - B0, .06), at(B1 - B0, -1.01)].reverse(), [], FR + .22, COP);
    // courses of the sandstone tiles, drawn where there is wall
    [9.55, 10.1, 6.6, 7.1].forEach(function (y) { strip([UF, B0], [UF, B1], 0, B1 - B0, y, y + .035, REDJ, .012); });
    for (i = 0; i <= N; i++) { var e0 = i ? BAY * i - (BAY - W) / 2 : 0, e1 = i < N ? BAY * i + (BAY - W) / 2 : B1 - B0; for (k = 1; k < 9; k++) strip([UF, B0], [UF, B1], e0, e1, k * .68, k * .68 + .035, REDJ, .012); if (i % 2) strip([UF, B0], [UF, B1], e0, e1, 0, 6.1, REDL, .008); }
    // the tan balustrades and steel rails in the bays (the first bay stands free, open to the sky)
    for (i = 1; i < N; i++) { var v0 = B0 + BAY * i + (BAY - W) / 2, v1 = v0 + W; box(UF - .75, UF - .5, v0 - .1, v1 + .1, 2.55, 4.05, TAN); rails([UF - .6, v0], [UF - .6, v1], 4.2, 3); rails([UF - .55, v0], [UF - .55, v1], 7.72, 3); }
    // two walks: slabs, back walls' doors, and the slatted steel over the top one
    var W0 = -36; [[2.6, F2], [F3 - .7, F3]].forEach(function (h) { box(G1 - .1, UF - .95, W0, B1 + .4, h[0], h[1], SLAB, DECK); R.cap(ring([[G1 - .1, W0], [UF - .95, W0], [UF - .95, B1 + .4], [G1 - .1, B1 + .4]]), [], h[0], SLAB, true); });
    [0, F2, F3].forEach(function (y, n) { [[-34.6, -32.8, 0], [-29.6, -28.6, 1], [-16.4, -15.4, 1], [-13.6, -12.6, 1], [-9.6, -8.6, 1]].forEach(function (d) { box(G1, G1 + .06, d[0], d[1], y + .02, y + 2.25, d[2] ? DARK : DOOR); }); box(G1, G1 + .05, -32.4, -30.2, y, y + 2.9, TAN); box(G1, G1 + .05, -28.4, -27, y, y + 2.9, TAN); });
    rails([G1, -26.9], [G1, -18.1], F2 + .3, 4); rails([G1, -26.9], [G1, -18.1], F3 + .3, 4);
    for (var v = W0 + .4; v < B1; v += .92) if (v < -27.4 || v > -17.6) mem([G1, v, 10.1], [UF - .95, v, 10.1], .16, .3, STEEL);

    /* ================= the pierced stone drum ================= */
    var DC = [18.55, -.85], DR = 4.61, DT = 12.4, D2 = PI / 180, dh = []; function dat(s, o) { var t = s * D2; return P([DC[0] + (DR + (o || 0)) * Math.cos(t), DC[1] + (DR + (o || 0)) * Math.sin(t)]); }
    dh.push([-22.5, 22.5, 0, 3.45], [-57, -42, 0, 3.45], [42, 57, 0, 3.45], [-22.5, 22.5, 5.05, 6.35], [-22.5, 22.5, 8, 9.35]);
    [-61.5, -37.5, -18, 0, 18, 37.5, 61.5].forEach(function (c) { dh.push([c - 4.5, c + 4.5, 10.85, 11.5]); }); [-61.5, -37.5, 37.5, 61.5].forEach(function (c) { dh.push([c - 4.5, c + 4.5, 5.3, 5.95], [c - 4.5, c + 4.5, 8.3, 8.95]); });
    var arcs = [-90, -78, -66, -57, -49.5, -42, -33, -22.5, -13.5, -4.5, 4.5, 13.5, 22.5, 33, 42, 49.5, 57, 66, 78, 90];
    pierced(dat, arcs, 0, DT, .5, dh, DRUM, DRUM, DRUMJ);
    for (k = 1; k < 13; k++) { var y = k * .95; for (i = 0; i < arcs.length - 1; i++) { var m = (arcs[i] + arcs[i + 1]) / 2; if (dh.some(function (h) { return h[1] > arcs[i] && h[0] < arcs[i + 1] && y > h[2] - .1 && y < h[3] + .02; })) continue; R.walls([dat(arcs[i], .02), dat(arcs[i + 1], .02)], y, y + .1, DRUMJ, 0, 0, true); } }
    // inside it: two landings and the zigzag stairs with tan sides, the red steel shade on its slab
    [[F2, 12.4], [F3, 12.4]].forEach(function (h) { box(11.2, 19.5, -4.6, 2.9, h[0] - .5, h[0], TAN, DECK); rails([11.2, -4.6], [11.2, 2.9], h[0] + .3, 4); });
    [[F2, 5.2], [F3, DK0]].forEach(function (h) { // a grey railed landing toward the west, its steps, and a tan-sided flight across the walk
      box(5, 11.2, .2, 4, h[0] - .3, h[0], RAIL); rails([5.05, .2], [5.05, 4], h[0] + .25, 4); rails([5.05, .25], [11.2, .25], h[0] + .25, 4);
      mem([8, 2.3, h[0]], [11.6, 2.3, h[1] - .1], 1.7, .2, RAIL); mem([12, -4.3, h[0] - .15], [12, .6, h[1] - .25], 1.7, .5, TAN); box(11.15, 12.85, .6, 3.2, h[1] - .5, h[1], TAN, DECK);
      [11.2, 12.8].forEach(function (u) { [.45, .75, 1.05].forEach(function (d) { mem([u, -4.3, h[0] + d], [u, .6, h[1] + d], .07, .07, RAIL); }); }); rails([11.2, .6], [11.2, 3.2], h[1] + .3, 4); });
    box(11.6, 14.2, 3.3, 3.75, 0, 13.8, MAR); [[9.4], [18.2]].forEach(function (x) { mem([x[0], -1.4, 12.9], [x[0], 4.2, 12.9], .16, .3, STEEL); }); for (k = 0; k < 9; k++) mem([8.4, -1.2 + k * .66, 13.1], [19.2, -1.2 + k * .66, 13.1], .14, .2, STEEL);
    // the red wall between the drum and wing C, open below
    box(17.8, 20.9, 3.7, 5.4, 3, FR, RED, COP); box(17.7, 21, 3.6, 5.5, FR, FR + .2, COP);

    /* ================= wing C: the blind front, the roof terrace, the tall back ================= */
    var UE = 42.1, CS = 5.3, CN = 41.2, UT = 30.9, TS = 8, TP = 10.55, DK = 9.4, UB = 19.6, TB = 15.2, VB = 29.6;
    // the low front with its bands: block foot, dark red line, tan, dark red line, red sandstone edge
    var LF = [[20.9, CS], [UE, CS], [UE, CN], [20.9, CN]], lr = ring(LF);
    function skirt(L, y0, y1, o) { var q = ring([[20.9, CS - o], [UE + o, CS - o], [UE + o, CN + o], [20.9, CN + o]]); R.walls(q, y0, y1, L, 0, 0, true); }
    skirt(BLK, 0, 2.75, 0); skirt(TAN, 3.25, 7.1, .1); skirt(MAR, 2.75, 3.25, .14); skirt(MAR, 7.1, 7.42, .14); skirt(RED, 7.42, TS, .14);
    R.cap(ring([[20.9, CS - .14], [UE + .14, CS - .14], [UE + .14, CN + .14], [20.9, CN + .14]]), [[[UT - .5, CS + .3], [UE - .3, CS + .3], [UE - .3, CN - .3], [UT - .5, CN - .3]].map(P).reverse()], TS, COP); R.walls(ring([[UT - .5, CS + .3], [UE - .3, CS + .3], [UE - .3, CN - .3], [UT - .5, CN - .3]]).reverse(), TS - .45, TS, RED); R.cap(ring([[UT - .5, CS + .3], [UE - .3, CS + .3], [UE - .3, CN - .3], [UT - .5, CN - .3]]), [], TS - .45, ROOF);
    [5.2].forEach(function (y) { strip([20.9, CS - .1], [UE, CS - .1], 0, 21.2, y, y + .06, TANJ); strip([UE + .1, CS], [UE + .1, CN], 0, 35.9, y, y + .06, TANJ); }); [7, 14].forEach(function (s) { strip([20.9, CS - .1], [UE, CS - .1], s, s + .06, 3.25, 7.1, TANJ); }); [7.2, 14.4, 21.6, 28.8].forEach(function (s) { strip([UE + .1, CS], [UE + .1, CN], s, s + .06, 3.25, 7.1, TANJ); });
    // recessed doors at the foot of its east side
    [[12, 14.4], [17, 21.6], [24, 26.2], [32.4, 34.6]].forEach(function (d) { strip([UE, CS], [UE, CN], d[0], d[1], .02, 2.7, DARK, .03); strip([UE, CS], [UE, CN], d[0] + .3, d[1] - .3, .02, 2.3, DOOR, .05); });
    // the low red stone wall that bows round its east side (short pieces, so that it follows the ground)
    var LW = [[43.4, 3.6], [44.6, 4.6], [45.6, 6.4], [46.3, 8.8], [46.6, 11.6], [46.4, 14.6], [46, 17.8], [45.8, 21], [45.6, 24.2], [45.2, 27.6], [44.7, 31], [44.2, 34.4], [43.7, 37.8], [43.3, 41]], lo = [], li = [];
    LW.forEach(function (p, i) { var A = LW[Math.max(0, i - 1)], B = LW[Math.min(LW.length - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[1] - A[1]) / l * .16, y = -(B[0] - A[0]) / l * .16; lo.push(P([p[0] + x, p[1] + y])); li.push(P([p[0] - x, p[1] - y])); });
    R.walls(lo, -.3, 1.25, RED, 0, 0, true); R.walls(li.slice().reverse(), -.3, 1.25, RED, 0, 0, true); for (i = 0; i < lo.length - 1; i++) R.cap([lo[i], lo[i + 1], li[i + 1], li[i]], [], 1.25, REDL); R.walls([li[0], lo[0]], -.3, 1.25, RED, 0, 0, true); R.walls([lo[lo.length - 1], li[li.length - 1]], -.3, 1.25, RED, 0, 0, true);
    // the terrace: a tan parapet, its paved deck, a stair down to the low roof
    R.walls(ring([[20.9, CS + .02], [UT, CS + .02], [UT, CN - 1]]), TS - .4, TP, TAN, 0, 0, true); R.walls(ring([[UT - .3, CN - 1], [UT - .3, CS + .32], [20.9, CS + .32]]), DK, TP, TAN, 0, 0, true); R.cap(ring([[20.9, CS], [UT, CS], [UT, CN - 1], [UT - .3, CN - 1], [UT - .3, CS + .32], [20.9, CS + .32]]), [], TP + .01, COP);
    strip([20.9, CS + .02], [UT, CS + .02], 0, 10, 9, 9.05, TANJ); strip([UT, CS], [UT, CN - 1], 0, 34.9, 9, 9.05, TANJ);
    R.cap(ring([[UB, CS + .3], [UT - .3, CS + .3], [UT - .3, CN - 1], [UB, CN - 1]]), [], DK, DECK); R.walls(ring([[UT, CN - 1], [UB, CN - 1]]), TS - .4, DK + 1, RED, 0, 0, true);
    box(UT, UT + 1.6, 22.6, 24.4, DK - .1, DK, RAIL); mem([UT + 1, 24.4, DK - .1], [UT + 1, 28, TS - .4], 1.1, .16, RAIL); [UT + .45, UT + 1.55].forEach(function (u) { mem([u, 24.4, DK + .9], [u, 28, TS + .6], .06, .06, RAIL); }); rails([UT + 1.6, 22.6], [UT + 1.6, 24.4], DK + .3, 3); mem([UT + 1.5, 22.7, TS - .4], [UT + 1.5, 22.7, DK], .1, .1, RAIL);
    [[25.6, 12.4], [27.4, 19.8], [25.4, 24.6], [27.8, 27.6], [26.4, 34.4]].forEach(function (t) { var p = P(t); R.lathe(p[0], p[1], [[1.35, DK + 2.05], [.05, DK + 2.75]], 6, UMB); R.lathe(p[0], p[1], [[.05, DK], [.05, DK + 2.2]], 4, DARK); R.lathe(p[0], p[1], [[.6, DK + .7], [.6, DK + .78], [.03, DK + .8]], 6, MAR); });
    [[29.9, 13.4], [29.9, 21.8], [29.9, 30], [29.9, 38]].forEach(function (t) { mem([t[0], t[1], DK], [t[0], t[1], DK + 4], .13, .13, WHT); box(t[0] - .8, t[0] + .1, t[1] - .14, t[1] + .14, DK + 3.9, DK + 4.05, WHT); R.cap(ring([[t[0] - .75, t[1] - .1], [t[0] - .3, t[1] - .1], [t[0] - .3, t[1] + .1], [t[0] - .75, t[1] + .1]]), [], DK + 3.89, LAMP, true); });
    // the tall back
    var T = [[-26.3, 4.3], [6.2, 4.6], [UB, CS], [UB, VB], [-2.7, VB], [-2.7, 27.8], [-26.9, 27.4]]; block(T, 0, TB, TAN, COP, .5);
    R.walls(ring([[UB + .06, CS + 2.4], [UB + .06, VB]]), DK, DK + 2.6, RED, 0, 0, true); [[9.4, 10.4, 1], [11.2, 12.2, 1], [15.4, 16.6, 1], [18.6, 19.6, 1], [21.4, 23.4, 0], [27, 28, 1]].forEach(function (d) { strip([UB, 0], [UB, 40], d[0], d[1], DK, DK + 2.15, d[2] ? DOOR : DARK, .1); }); strip([UB, 0], [UB, 40], CS, 7.6, DK, DK + 2.5, DARK, .05);
    strip([UB, CS], [UB, VB], 0, 24.3, 13.3, 13.36, TANJ); [6, 12, 18].forEach(function (s) { strip([UB, CS], [UB, VB], s, s + .06, 12, TB, TANJ); }); for (k = 0; k < 6; k++) { var lv = 10.5 + k * 3.1; box(UB, UB + .3, lv - .35, lv + .35, 12.75, 12.95, WHT); }
    strip([-26.3, 4.3], [6.2, 4.6], 0, 32.5, 12.2, 12.5, MAR); strip([6.2, 4.6], [UB, CS], 0, 4, 12.2, 12.5, MAR); [4.2, 8.4, 13.8].forEach(function (y) { strip([-26.3, 4.3], [6.2, 4.6], 0, 32.5, y, y + .06, TANJ); }); strip([-26.3, 4.3], [6.2, 4.6], 0, 32.5, 0, 2.75, BLK, .02); strip([-26.3, 4.3], [6.2, 4.6], 0, 32.5, 2.75, 3.15, MAR);
    // the lower north strip, plain: only its top shows in the air views
    block([[-2.8, VB - .4], [20.9, VB - .4], [20.9, CN], [-2.8, 40.9]], 0, TS, TAN, COP);
    // roof: the pale green air handler, vents, the dark red flue; the second shade at the terrace's north end; the ladder stair
    var hv = P([10.4, 14]); R.box(hv[0], hv[1], TB - .5, 3, 6.3, 2.4, a + .1, GRN); box(9, 11.6, 17.6, 19.6, TB - .5, TB + .7, WHT); box(4.2, 5.2, 5.6, 6.4, TB - .5, TB + 2.3, MAR); box(5.2, 5.7, 5.6, 6.4, TB + .9, TB + 1.6, MAR); var fn = P([14.6, 7.6]); R.cyl(fn[0], fn[1], .55, TB - .5, TB + .2, 8, WHT, WHT);
    box(22.8, 23.3, 36.8, 39.6, DK, 13.7, MAR); for (k = 0; k < 7; k++) mem([19.4, 36.4 + k * .62, 13.1], [28.4, 36.4 + k * .62, 13.1], .14, .2, STEEL); mem([20.8, 36.2, 12.9], [20.8, 40.3, 12.9], .16, .24, STEEL); mem([26.8, 36.2, 12.9], [26.8, 40.3, 12.9], .16, .24, STEEL);
    mem([19, VB + .5, DK], [12.6, VB + .5, TB], .9, .2, RAIL); mem([19, VB + .95, DK + 1], [12.6, VB + .95, TB + 1], .07, .07, RAIL);

    var res = R.finish();
    // one ring over all the wings and the walk between them: the map tests the middle of the old block, which lies in that walk
    res.masks = [K.offset(ring([[-44, -42.4], [-30.2, -42.2], [-30.2, -40.4], [20.2, -40.4], [20.2, -5.4], [23.6, -4], [23.8, 2.2], [21.2, 4.8], [42.6, 4.8], [42.8, 41.7], [-3.2, 41.4], [-3.2, 28.2], [-27.4, 27.9], [-27.6, -6.6], [-37.4, -6.6], [-37.2, -19.6], [-28.3, -19.4], [-28.3, -24.4], [-33.4, -24.4], [-33.4, -28.4], [-44.1, -28.6]]), 0)];
    return res;
  }
});
})();
