/* Landmark: UnCommons, the photographed part of it: two offices, two parking garages, the food hall and two shops, east of Durango Drive.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w10.md (2026-12-23).
   - Outlines: as our own map draws them (open map data), read from our page on 2026-12-23.
   - Look and heights: the architect's, the structural engineer's and the builder's own photographs, fitted to those outlines.
   - The apartments, the other offices and the other shops stay as the map draws them.
   Drawn in plain metres, x east and y north. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-uncommons', {
  name: 'UnCommons',
  category: 'Non-Tourism',
  lng: -115.277922, lat: 36.064041,
  clear: 0, rot: 0,
  note: 'Outlines: as our own map draws them (open map data), read from our page on 2026-12-23. Heights and bays measured on photographs, good to about a metre. ' +
    'ASSUMED: the south and east sides of the southwest office, the east end of the north office, the hidden sides of both garages, the open top deck of the white garage and the bay lines on both, the backs of the food hall and the shops, the food hall and shop roof heights, and all flat roofs. Lettering is left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff3e2', material: { stone: '#a39e96', glass: '#24495c', coat: .35, light: '#ffe2b0' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var CON = P('#9d9890'), CON2 = P('#928d85'), JNT = P('#7f7a73', .01), RUST = P('#63402f', .02), RUST2 = P('#533528', .02), STEEL = P('#26292c', .01), WHITE = P('#b9b8b4'), WHITE2 = P('#a9a8a5'), DARK = P('#17191b', .01), FR = P('#2a2f33', .01), NAVY = P('#2a2c45', .02), CORR = P('#a3a7a9'), WOOD = P('#94683c', .06), SOFF = P('#6f675c', .1), GREYP = P('#5b6063', .01), SILV = P('#8c9092'), ORANGE = P('#a5713a', .04),
      MESH = R.L.mesh('#b4b8b8', .62, .3), SCREEN = R.L.mesh('#9da3a3', .72, .3), DMESH = R.L.mesh('#3a3f43', .55, .2), RMESH = R.L.mesh('#54352a', .7, .2), ROOF = R.L.concrete(.01, '#8b8780'), DECK = R.L.concrete(.01, '#74706a'), BAY = P('#aaa69c', .01), SEAM = P('#573a2e', .01), LED = R.L.light('#ffc98a', .9), ART = P('#6f86a8', .1), ART2 = P('#b5805f', .1);
    function gl(alb, lit) { return R.facade('glass', { H: 60, lit: lit || 0, albedo: alb, coat: .35, light: '#ffe2b0' }); }
    var GL = [gl('#23485b'), gl('#2a5268'), gl('#1f4152')], SHOP = gl('#2b3c44', .3), DIM = gl('#1b2f39');
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function g(p) { return [p[0] + 20, p[1] - 60]; }
    function rect(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(g); }
    var Z0 = -1.5, i, k;

    /* ================= the two concrete offices: four floors, seven bays along, rust boxes round some windows ================= */
    var ROW = [[.1, 3.8], [5.4, 8.1], [9.6, 12.6], [14, 16.6]], ZO = 18.7;
    function win(f, a, b, r, n) { var y0 = ROW[r][0], y1 = ROW[r][1], j, G = r ? GL[run % 3] : DIM;
      flat(f, a, b, .03, y0, y1, FR); pane(f, a + .08, b - .08, .05, y0 + .08, y1 - .08, G); flat(f, a, b, .08, y0 + (r ? .85 : 2.4), y0 + (r ? .93 : 2.48), FR);
      for (j = 1; j < n; j++) { var s = a + (b - a) * j / n; flat(f, s - .035, s + .035, .08, y0, y1, FR); } }
    function box(f, a, b, r, n) { var y0 = ROW[r][0] - .75, y1 = ROW[r][1] + .75, t = .42, d = 1.1, j;
      flat(f, a, b, d, y0, y0 + t, RUST); flat(f, a, b, d, y1 - t, y1, RUST); flat(f, a, a + t, d, y0 + t, y1 - t, RUST); flat(f, b - t, b, d, y0 + t, y1 - t, RUST);
      side(f, a, 0, d, y0, y1, RUST2, true); side(f, b, 0, d, y0, y1, RUST2); lid(f, a, b, 0, d, y1, RUST2); lid(f, a, b, 0, d, y0, RUST2, true); lid(f, a + t, b - t, .1, d, y0 + t, RUST2); lid(f, a + t, b - t, .1, d, y1 - t, RUST2, true); side(f, a + t, .1, d, y0 + t, y1 - t, RUST2); side(f, b - t, .1, d, y0 + t, y1 - t, RUST2, true);
      flat(f, a + t, b - t, .06, y0 + t, y1 - t, FR); pane(f, a + t + .06, b - t - .06, .09, y0 + t + .06, y1 - t - .06, GL[1]); for (j = 1; j < n; j++) { var s = a + t + (b - a - 2 * t) * j / n; flat(f, s - .035, s + .035, .12, y0 + t, y1 - t, FR); } }
    /* an open balcony: a dark recess with glass at its back and a railing */
    function balc(f, a, b, r) { var y0 = ROW[r][0] - .4, y1 = ROW[r][1] + .1; flat(f, a, b, .03, y0, y1, DARK); pane(f, a + .5, b - .3, .05, y0 + .1, y1 - .7, DIM); flat(f, a, b, .08, y0 + 1.02, y0 + 1.1, FR); flat(f, a, b, .07, y0 + .5, y0 + .55, FR); }
    function grid(f, n) { var p = f.l / n, j; [4.6, 8.9, 13.3, 17.5].forEach(function (y) { flat(f, 0, f.l, .015, y - .03, y + .03, JNT); }); for (j = 1; j < n; j++) flat(f, j * p - .03, j * p + .03, .015, 0, ZO, JNT); return p; }
    function body(q) { R.walls(q, Z0, ZO, CON, 0); R.asRoof(function () { R.cap(q, [], ZO, ROOF); }); }

    /* the north office, 8548 Rozita Lee Avenue */
    var A = [[-26.6, 138.8], [36.1, 139.8], [35.6, 168.6], [-27.1, 168.2]].map(g), S = fc(A[0], A[1]), E = fc(A[1], A[2]), N = fc(A[2], A[3]), W = fc(A[3], A[0]), p, skip;
    body(A);
    p = grid(N, 7); skip = { '2': [0, 1], '1': [2, 3], '3': [4, 5] };
    for (i = 0; i < 7; i++) for (k = 0; k < 4; k++) if (!(skip[k] && skip[k].indexOf(i) >= 0)) win(N, i * p + .85, (i + 1) * p - .85, k, 5);
    box(N, .8, 2 * p - .7, 2, 10); box(N, 2 * p + .7, 4 * p - .7, 1, 10); box(N, 4 * p + .7, 6 * p - .7, 3, 10); flat(N, 1.1, 2 * p - 1, 1.12, ROW[2][1] + .4, ROW[2][1] + .5, LED);
    grid(W, 3); [[1.7, 9.6], [11.1, 18.5], [20.4, 27.8]].forEach(function (q, j) { for (var r = 0; r < 4; r++) if (!(r === 2 && j) && (j || r === 0)) win(W, q[0], q[1], r, 5); }); box(W, 11, 28.3, 2, 10);
    bar(W, -1.5, 10.2, .9, 1.05, 3.9, 17.4, SCREEN); R.walls([W.at(10.2, .88), W.at(-1.5, .88)], 3.9, 17.4, SCREEN, 3.9, 0, true); [-1.4, 4.4, 10.1].forEach(function (s) { bar(W, s - .06, s + .06, 0, .9, 3.9, 17.4, STEEL); });
    bar(W, 10.2, W.l, 0, 1.3, 4.35, 4.7, STEEL, true);
    grid(S, 7); box(S, 1.2, 10, 3, 5); balc(S, 1.5, 9, 2); box(S, 1.2, 19.4, 1, 11); balc(S, 10.9, 18.6, 3); balc(S, 20, 27.4, 3); box(S, 10.4, 28.6, 2, 11); balc(S, 20, 27.4, 1); [[1.5, 9.3], [10.9, 18.6], [20, 28]].forEach(function (q) { win(S, q[0], q[1], 0, 5); });
    bar(S, .2, 29.4, 0, 1.5, 4.3, 4.65, STEEL, true);
    /* the entrance slot: tall glass between a slatted wall and a concrete pier */
    flat(S, 31.4, 36, .03, 0, 18.4, FR); pane(S, 31.5, 35.9, .06, .1, 18.3, GL[0]); [33, 34.5].forEach(function (s) { flat(S, s - .04, s + .04, .1, 0, 18.3, FR); }); [4.3, 8.7, 13.2].forEach(function (y) { flat(S, 31.4, 36, .1, y - .1, y + .1, FR); }); bar(S, 29.6, 31.4, 0, 2.6, Z0, 18.9, GREYP); bar(S, 35.4, 36.4, 0, .5, Z0, ZO, CON2);
    flat(S, 36.4, S.l, .04, 0, 3.8, DARK); [[37, 44.5], [46, 53], [54.6, 61.6]].forEach(function (q, j) { if (j) pane(S, q[0], q[1], .07, .1, 3.2, SHOP); balc(S, q[0], q[1], 3); if (j < 2) balc(S, q[0], q[1], 1); }); flat(S, 36.4, S.l + .05, .12, 3.7, 6, RUST); box(S, 36.8, 53.4, 2, 10); balc(S, 54.6, 61.6, 2); win(S, 54.6, 61.6, 1, 5); bar(S, 40, S.l + 4, 0, 2.4, 3.3, 3.6, STEEL, true);
    grid(E, 3); [[1.6, 8.6], [10.8, 18], [20.4, 27.4]].forEach(function (q, j) { for (var r = 0; r < 4; r++) if (!(r === 2 && j === 2)) win(E, q[0], q[1], r, 5); }); box(E, 19.8, 28, 2, 5);
    /* the thin dark roof that flies out over the east half */
    function roofOver(q, y) { R.walls(q, y, y + .45, STEEL, y); R.cap(q, [], y, SOFF, true); R.asRoof(function () { R.cap(q, [], y + .46, ROOF); }); }
    roofOver([[4.3, 136.2], [39.3, 136.8], [38.8, 169.8], [-27.1, 169.4], [-27.1, 166], [4.3, 166.4]].map(g), ZO);
    (function () { var q = [[4.3, 136.2], [39.3, 136.8], [38.8, 169.8]].map(g), a = fc(q[0], q[1]), b = fc(q[1], q[2]); flat(b, .2, b.l - .2, .03, ZO + .05, ZO + .16, LED); flat(a, .2, a.l - .2, .03, ZO + .3, ZO + .4, CON); })();

    /* the southwest office */
    var B = [[-104.3, -48.9], [-39.2, -48.9], [-39.2, -8.5], [-104.3, -9]].map(g), bS = fc(B[0], B[1]), bE = fc(B[1], B[2]), bN = fc(B[2], B[3]), bW = fc(B[3], B[0]);
    body(B); roofOver([[-107, -50.4], [-38, -50.4], [-38, -7], [-107, -7.4]].map(g), ZO);
    [[bN, 7], [bS, 7], [bE, 4], [bW, 4]].forEach(function (q, m) { var f = q[0], n = q[1], w = grid(f, n), a, r;
      for (a = 0; a < n; a++) for (r = 0; r < 4; r++) { if (m === 0 && a > 4 && (r === 2 || r === 0)) continue; win(f, a * w + .95, (a + 1) * w - .95, r, 5); } });
    p = bN.l / 7; box(bN, 5 * p + .7, 7 * p - .7, 2, 10); bar(bN, 5 * p - .4, 7 * p - .3, 0, 2.6, Z0, 5, RUST); flat(bN, 5 * p + .6, 7 * p - 1.2, 2.63, .1, 3.5, FR); pane(bN, 5 * p + .7, 7 * p - 1.3, 2.66, .2, 3.4, SHOP);
    (function () { var a = fc(g([-38, -7]), g([-107, -7.4])); flat(a, 30, a.l, .03, ZO + .05, ZO + .16, LED); })();

    /* ================= the west garage: three decks behind upright fins and metal panels ================= */
    var G5 = [[-85.5, 66.6], [-42, 60.8], [-38, 68], [-37.7, 120], [-37.7, 133], [-42, 139.3], [-69.5, 142.6], [-70, 137.8], [-75.8, 138.3]].map(g), ZH = 10.9;
    function deck(q, z) { R.asRoof(function () { R.cap(q, [], z, DECK); }); }
    /* an open parking deck: the floor 1.1 m below the wall's edge, with thin bay lines */
    function bays(f, s0, n, z, rows) { R.asRoof(function () { rows.forEach(function (o) { for (var j = 0; j <= n; j++) { var s = s0 + j * 2.75; R.cap([f.at(s - .07, o[0]), f.at(s + .07, o[0]), f.at(s + .07, o[1]), f.at(s - .07, o[1])], [], z, BAY); } }); }); }
    function rim(q, z) { deck(q, z - 1.1); R.walls(K.offset(q, .25).slice().reverse(), z - 1.1, z, WHITE2, 0); R.band(K.offset(q, .25), q, z, z, WHITE); }
    R.walls(G5, Z0, ZH, WHITE, 0); rim(G5, ZH);
    var gW = fc(G5[8], G5[0]), gN = fc(G5[5], G5[6]), gE = fc(G5[2], G5[3]), gS = fc(G5[0], G5[1]), OP = [[.1, 2.3], [3.6, 5.1], [6.6, 8.2]];
    function slots(f, a, b, n, list, w) { var j, st = (b - a) / n; list.forEach(function (q) { for (j = 0; j < n; j++) flat(f, a + j * st + w, a + (j + 1) * st - w, .03, q[0], q[1], DARK); }); }
    slots(gN, 7.5, 17.6, 2, OP, .5); slots(gN, 21, 27.2, 1, OP, .5); slots(gS, 1.5, gS.l - 1.5, 5, OP, .6); slots(gE, 1, gE.l - 1, 6, OP.slice(1), .6);
    bar(gN, 12.6, 18.9, .03, .35, 1, 9.3, STEEL); flat(gN, 13, 15.6, .37, 1.4, 8.9, ART); flat(gN, 15.6, 18.5, .37, 1.4, 8.9, ART2); /* a large picture: only its size and tone */
    bar(gW, 0, 3, 0, 1, Z0, 12, RUST); flat(gW, 4.1, 9.6, .06, 3.4, 10.4, NAVY);
    [10, 20.7, 31.5, 42.4, 53.2, 64.3].forEach(function (s, j) { var e = j < 5 ? [20.7, 31.5, 42.4, 53.2, 64.3][j] : gW.l - .3, a = s + (j ? 2.2 : 0); bar(gW, s - .15, s + .15, 0, .9, Z0, ZH + .2, STEEL); if (j) bar(gW, s + .2, s + 2.2, 0, 1.1, 1.6, 11.6, CON);
      flat(gW, a, e, .04, .2, ZH - 1.2, DARK); flat(gW, a, e, .06, Z0, 1.2, WHITE2); [[1.4, 4], [4.3, 7.3], [7.6, 10.5]].forEach(function (q) { flat(gW, a, e, .7, q[0], q[1], MESH); bar(gW, a, e, .55, .8, q[1], q[1] + .25, STEEL); }); });
    bays(gW, 5, 22, ZH - 1.04, [[-.4, -5.4]]); bays(gE, 3, 21, ZH - 1.04, [[-.4, -5.4], [-17, -27]]);
    [6, 23, 40, 57].forEach(function (s) { var p = gE.at(s, -22); R.box(p[0], p[1], ZH - 1.1, .3, .3, 6.4, 0, STEEL); R.box(p[0], p[1], ZH + 5.3, 1.9, .5, .22, 0, STEEL); }); /* four lamp poles, as the street photograph shows; their places along the middle are read off it by eye */
    /* its stair tower and the shop in a metal screen on the street side */
    R.walls(rect(-42.6, 133, -36.4, 138.8), Z0, 14.2, STEEL, 0); R.cap(rect(-42.6, 133, -36.4, 138.8), [], 14.2, STEEL); R.walls(rect(-39.8, 131.5, -34.6, 137.6), Z0, 11.6, DMESH, 0); R.cap(rect(-39.8, 131.5, -34.6, 137.6), [], 11.6, STEEL);
    bar(gE, 6, 28, 0, 1.3, 2.9, 6.3, MESH, true); flat(gE, 6.2, 27.8, .08, 0, 2.9, FR); pane(gE, 6.4, 27.6, .11, .1, 2.8, SHOP); bar(gE, 0, 6, 0, 1.3, Z0, 6.3, MESH); [31, 38, 45].forEach(function (s) { flat(gE, s, s + 5.4, .05, 0, 2.7, NAVY); });

    /* ================= the big garage behind the food hall: white bands, a rust stair tower, a rust shop at the corner ================= */
    var G1 = [[-18.4, 40.1], [-17.9, -32.1], [-13.1, -32.1], [-13.1, -37.4], [39.5, -37.4], [39.5, -32.6], [45.2, -32.6], [44.8, 44.8], [-13.1, 44.6], [-13.1, 40.1]].map(g), ZG = 14, OQ = [[.1, 2.6], [4.1, 5.5], [6.9, 8.4], [10.2, 11.9]];
    R.walls(G1, Z0, ZG, WHITE, 0); rim(G1, ZG);
    var hW = fc(G1[0], G1[1]), hS = fc(G1[3], G1[4]), hE = fc(G1[6], G1[7]), hs1 = fc(G1[1], G1[2]), hs2 = fc(G1[2], G1[3]);
    slots(hW, .8, 37, 4, OQ, .5); slots(hW, 48.3, hW.l - .8, 2, OQ, .5); slots(hS, .8, hS.l - .8, 6, OQ, .5); slots(hE, 1, hE.l - 1, 8, OQ, .5); slots(hs1, .3, hs1.l - .1, 1, OQ, .4); slots(hs2, .1, hs2.l - .3, 1, OQ, .4);
    bays(hE, 2, 26, ZG - 1.04, [[-.4, -5.4], [-11.5, -21.5], [-28, -38], [-44.5, -54.5]]);
    bar(hW, 37, 48, 0, 1.6, Z0, 16.8, STEEL); bar(hW, 42.5, 47.4, .2, 1.8, 15, 18.7, RUST); [[37.6, 41.4], [42.6, 47.2]].forEach(function (q) { [[4.4, 7.4], [8.2, 11.2], [12, 15]].forEach(function (z) { flat(hW, q[0], q[1], 1.66, z[0], z[1], RUST2); }); });
    bar(hW, 8, 33, 0, .5, 3.4, 3.7, STEEL); [9, 13, 17, 21, 25, 29].forEach(function (s) { bar(hW, s, s + 3.2, .1, .6, 3.7, 8.8, RMESH); });
    var C = rect(-17.9, -45.6, 3.3, -33.4), cS = fc(C[0], C[1]), cW = fc(C[3], C[0]); R.walls(C, 2.7, 6.4, RUST, 2.7); R.walls(K.offset(C, .4), Z0, 2.7, DARK, 0); R.cap(C, [], 6.4, ROOF); R.cap(C, [], 2.7, SOFF, true); bar(cW, 0, 6.2, -.3, .02, Z0, 2.7, RUST2);
    pane(cS, 1, 14, -.36, .1, 2.6, SHOP); pane(cW, 6.6, 11.6, -.36, .1, 2.6, SHOP); bar(cS, 6, cS.l + 1.2, 0, 3.2, 2.7, 2.95, STEEL, true); bar(cW, 6, cW.l + 3.2, 0, 1.6, 2.7, 2.95, STEEL, true);
    [7, 13, 19].forEach(function (s) { var q = cS.at(s, 2.9); R.box(q[0], q[1], Z0, .25, .25, 4.2, 0, STEEL); });
    /* the sign beam: the lettering is left off */
    (function () { var x = 14, a = [x, -106.6], b = [x, -93.4]; R.box(a[0], a[1], Z0, .5, .5, 14.2, 0, STEEL); R.member(a.concat(10.4), b.concat(10.4), .35, .35, STEEL); R.member(a.concat(12.6), b.concat(12.6), .35, .35, STEEL); R.box(x, -101.4, 10.5, .3, 9.6, 2, 0, RUST); R.member(b.concat(6.4), b.concat(12.6), .35, .35, STEEL); })();

    /* ================= the food hall and the coffee house: long gabled sheds ================= */
    function shed(x0, y0, x1, y1, ze, zr, wall, roof, over, front) { var ym = (y0 + y1) / 2, a = g([x0, y0]), b = g([x1, y1]), c = g([x0, ym])[1], e = .35, q = rect(x0, y0, x1, y1), sl = (zr - ze) / (c - a[1]); R.walls(q, Z0, ze + .28, wall, 0);
      [[a[0], -1], [b[0], 1]].forEach(function (t) { R.facePoly([[[t[0], a[1]], ze + .28], [[t[0], b[1]], ze + .28], [[t[0], c], zr + .28]], t[1] < 0 ? front : wall, { toward: [t[1], 0, 0] }); });
      [a[1] - e, b[1] + e].forEach(function (t) { var y = ze - e * sl;
        R.asRoof(function () { R.facePoly([[[a[0] - over, t], y + .3], [[b[0] + .3, t], y + .3], [[b[0] + .3, c], zr + .3], [[a[0] - over, c], zr + .3]], roof, { toward: [0, 0, 1] }); });
        R.facePoly([[[a[0] - over, t], y + .3], [[a[0] - over, c], zr + .3], [[a[0] - over, c], zr - .5], [[a[0] - over, t], y - .5]], STEEL, { toward: [-1, 0, 0] });
        R.facePoly([[[a[0] - over, t], y - .1], [[a[0], t], y - .1], [[a[0], c], zr - .1], [[a[0] - over, c], zr - .1]], WOOD, { down: true }); });
      return { W: fc(q[3], q[0]), S: fc(q[0], q[1]), N: fc(q[2], q[3]) }; }
    var F = shed(-17.2, 45.4, 56.6, 63.2, 6.2, 10.4, GREYP, SEAM, 1.9, WHITE2);
    flat(F.W, .2, F.W.l - .2, .03, 0, 6.1, WHITE2); flat(F.W, 7.4, 12.4, .06, 0, 8.7, FR); pane(F.W, 7.5, 12.3, .1, .1, 2.9, SHOP); flat(F.W, 7.5, 12.3, .1, 3.1, 8.6, MESH); flat(F.W, 1, 7, .06, .1, 3, STEEL); flat(F.W, 13, 17, .06, .1, 3, SILV);
    bar(F.W, -.3, .1, 0, 1.9, Z0, 6, WOOD); bar(F.W, F.W.l - .1, F.W.l + .3, 0, 1.9, Z0, 6, WOOD); for (i = 0; i < 9; i++) { flat(F.N, 3 + i * 7.9, 8.4 + i * 7.9, .04, .1, 3.4, FR); pane(F.N, 3.1 + i * 7.9, 8.3 + i * 7.9, .08, .2, 3.3, SHOP); }
    var U = shed(-19.9, 70, .9, 93.1, 6, 9.6, CORR, CORR, 1.2, CORR);
    flat(U.W, 9.6, 21.4, .04, 0, 3.4, FR); pane(U.W, 9.8, 21.2, .08, .1, 3.3, SHOP); flat(U.W, 9.6, 22.6, .06, 3.7, 5.9, MESH); flat(U.W, 2, 9, .04, 0, 4.6, ORANGE); [2, 5.4, 8.8, 12.2, 15.6].forEach(function (s) { flat(U.S, s, s + 1.3, .04, .4, 3.4, FR); pane(U.S, s + .08, s + 1.22, .07, .5, 3.3, SHOP); });
    /* the rust shop at the corner, dark glass below, a canopy on posts */
    var V = [[-18.4, 105.1], [-17.5, 96], [-5.9, 96], [-5.9, 105.1], [-3.5, 105.1], [-3.5, 114.7], [-18.4, 115.2]].map(g); R.walls(V, 3.2, 7, RUST, 3.2); R.walls(K.offset(V, .5), Z0, 3.2, DARK, 0); R.cap(V, [], 7, ROOF); R.cap(V, [], 3.2, SOFF, true);
    (function () { var a = fc(V[6], V[0]), b = fc(V[5], V[6]); [[a, 10.1], [b, 14.9]].forEach(function (q) { pane(q[0], .8, q[1] - .8, -.44, .1, 3.1, SHOP); bar(q[0], -.2, q[1] + 2.2, 0, 2.4, 3.1, 3.4, STEEL, true); [.3, q[1] / 2, q[1]].forEach(function (s) { var t = q[0].at(s, 2.2); R.box(t[0], t[1], Z0, .2, .2, 4.6, 0, STEEL); }); }); })();

    var r = R.finish();
    r.masks = [K.offset(A, .4), K.offset(B, .4), [[-85, 67], [-42.3, 61.3], [-38.1, 68.3], [-38.1, 102], [-38.1, 119.4], [-41, 119.8], [-38.2, 132.6], [-33.6, 132.7], [-32.6, 137.6], [-42.2, 139], [-69.3, 142.3], [-69.8, 137.4], [-75.4, 137.8]].map(g),
      [[-18, 39.8], [-17.6, -45.2], [3, -44.8], [3, -37.1], [39.2, -37.1], [39.2, -32.3], [44.9, -32.3], [44.4, 44.4], [-12.8, 44.4], [-12.8, 39.8]].map(g), rect(-18, 45.8, 56.4, 63), [[-19.6, 70.3], [2.9, 70.3], [2.9, 84.4], [.6, 84.2], [.6, 92.8], [-19.6, 92.8]].map(g), K.offset(V, .3)];
    if (/[?&]lmstats=(1|uncommons)/.test(location.search)) console.log('LMSTATS L-uncommons ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
