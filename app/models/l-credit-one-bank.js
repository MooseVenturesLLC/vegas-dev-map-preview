/* Landmark: Credit One Bank headquarters, 6801 South Cimarron Road: the first building (2018 awards), the second (2023 award) and the glazed link between them.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w10.md (2026-12-23).
   - Outline: as our own map draws it (open map data, both buildings in one shape), read from our page on 2026-12-23.
   - Look, heights and the bays of every photographed side: the builder's own photographs, fitted to that outline.
   Drawn in plain metres, x east and y north. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-credit-one-bank', {
  name: 'Credit One Bank headquarters',
  category: 'Non-Tourism',
  lng: -115.271366, lat: 36.064987,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Bays, windows and heights measured on the builder\'s photographs, good to about 1.5 m. ' +
    'ASSUMED: the east side of the first building, the far part of the west and south sides of the second, the hidden sides of the raised blue tops, and the plain roofs. The bank\'s lettering is left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eaf1ff', material: { stone: '#a9abac', glass: '#1d4a68', coat: .35, light: '#ffe9c4' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var PALE = P('#adaeae'), PALE2 = P('#9fa1a2'), GREY = P('#56585c', .01), GREY2 = P('#4b4e54', .01), BLUE = P('#1a3a63', .02), NAVY = P('#142c49', .02), FR = P('#b9bdc0'), LINE = P('#7f93a5'), SHB = P('#2b5687', .03), PORT = P('#1b3568', .05), WHITE = P('#bfc2c4'), JNT = P('#8a8c8e', .01),
      LOUV = R.L.mesh('#b9bdc0', .5, .3), SHADE = R.L.mesh('#35597f', .5, .3), ROOF = R.L.concrete(.01, '#8b8780'), DECK = R.L.concrete(.01, '#837f78'), LED = R.L.light('#5f86ff', .9), LAMP = R.L.light('#ffdca6', .9);
    function gl(alb, lit) { return R.facade('glass', { H: 60, lit: lit || 0, albedo: alb, coat: .35, light: '#ffe9c4' }); }
    var GL = [gl('#1b4662'), gl('#21506d'), gl('#184058')], CW = [gl('#1f5674'), gl('#246080')], TOPG = gl('#15324f'), LOB = gl('#2b4d5c', .3);
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function FP(p, L, o) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, o); }
    function g(p) { return [p[0] - 39, p[1] - 43]; }
    var ROW = [[.3, 3.2], [4.2, 7.5], [9, 11.9], [12.5, 16.2]], ZG = 18.7, ZW = 19.4, ZT = 23.1, ZR = 18, Z0 = -1.6, SHZ = [3.55, 8.05, 12.2, 16.75];

    /* a stretch of wall that stands a little proud, with its own top edge */
    function bay(f, s0, s1, o, top, L) { bar(f, s0, s1, -.5, o, Z0, top, L); side(f, s0, -.5, o, ZR, top, L, true); R.walls([f.at(s1, -.5), f.at(s0, -.5)], ZR, top, L, ZR, 0, true); }
    function win(f, a, b, o, y0, y1, n) { var k, G = GL[run % 3];
      flat(f, a - .07, b + .07, o + .03, y0 - .07, y1 + .07, FR); pane(f, a, b, o + .05, y0, y1, G); flat(f, a, b, o + .07, y0 + .72, y0 + .79, FR);
      for (k = 1; k < (n || 2); k++) { var s = a + (b - a) * k / (n || 2); flat(f, s - .03, s + .03, o + .07, y0 + .79, y1, FR); } }
    function col(f, a, b, o, rows, n) { rows.forEach(function (k) { win(f, a, b, o, ROW[k][0], ROW[k][1], n); }); }
    function tall(f, a, b, o) { flat(f, a - .07, b + .07, o + .03, 8.93, 16.27, FR); pane(f, a, b, o + .05, 9, 11.9, GL[run % 3]); flat(f, a, b, o + .05, 11.95, 12.95, BLUE); pane(f, a, b, o + .05, 13, 16.2, GL[run % 3]); flat(f, (a + b) / 2 - .03, (a + b) / 2 + .03, o + .07, 9, 16.2, FR); }
    /* a long shade: a flat tray of thin slats with a lit outer edge */
    function shade(f, a, b, o, y, w, led) { lid(f, a, b, o, o + w, y, SHADE); lid(f, a, b, o, o + w, y - .02, SHADE, true); bar(f, a, b, o + w, o + w + .1, y - .1, y + .1, led ? LED : SHB); side(f, a, o, o + w, y - .08, y + .08, SHB, true); side(f, b, o, o + w, y - .08, y + .08, SHB); }

    /* ================= the first building, along Roy Horn Way ================= */
    var C = [39.5, 82], hq = [C, [36.8, 34], [42.4, 27.8], [53, 27.3], [73.3, 32.6], [120.6, 35.9], [119.1, 86.5], [61.2, 87], [61.2, 83.8], [48, 83.8]].map(g);
    R.walls(hq, Z0, ZR, PALE2, 0); R.asRoof(function () { R.cap(hq, [], ZR, ROOF); });
    var fW = fc(hq[0], hq[1]), fS0 = fc(hq[2], hq[3]), fS1 = fc(hq[3], hq[4]), fS2 = fc(hq[4], hq[5]), fE = fc(hq[5], hq[6]), fN = fc(hq[6], hq[7]), fU = fc(hq[8], hq[9]), fG = fc(hq[9], hq[0]);
    /* glass from floor to roof with dark bands at each floor */
    function curtain(f, a, b, o, n, y0, y1) { var k; flat(f, a, b, o, y0, y1, NAVY);
      [[.2, 3.6], [4.5, 8.1], [9.1, 12.4], [13.3, 16.7]].forEach(function (q, i) { if (q[1] < y0 + 1 || q[0] > y1 - 1) return; var A = Math.max(q[0], y0), B = Math.min(q[1], y1); pane(f, a, b, o + .03, A, B, CW[i % 2]); flat(f, a, b, o + .06, A + .85, A + .92, LINE); flat(f, a, b, o + .06, B - .05, B + .05, LINE); flat(f, a, b, o + .06, A - .05, A + .05, LINE); });
      for (k = 1; k < n; k++) { var s = a + (b - a) * k / n; flat(f, s - .03, s + .03, o + .06, y0, y1, LINE); } }
    curtain(fG, 0, fG.l, .02, 6, 0, ZR); curtain(fW, 0, 8, .02, 6, 0, ZR);
    /* the upright blades beside the corner */
    [1.7, 2.9, 4.1, 5.3, 6.5, 7.7].forEach(function (s) { bar(fW, s - .05, s + .05, .05, 1.15, 0, 21.6, P('#6d7f97')); flat(fW, s - .06, s + .06, 1.17, .5, 21.4, LED); });
    bay(fW, 8, 18.4, .3, ZG, PALE); [[9.4, 11.8], [14.2, 16.7]].forEach(function (q) { win(fW, q[0], q[1], .3, 4.2, 7.5); tall(fW, q[0], q[1], .3); });
    win(fW, 14.2, 16.7, .3, .3, 3.2);
    bay(fW, 18.4, 28.8, .6, ZG, GREY); col(fW, 20.9, 26.4, .6, [0, 1, 2, 3], 3);
    bay(fW, 28.8, fW.l, .3, ZG, PALE); [[32.5, 35.2], [39.6, 42.3]].forEach(function (q) { col(fW, q[0], q[1], .3, [0, 1, 2, 3]); });
    /* its small blue entrance */
    bar(fW, 7.6, 8.5, .3, 3.2, Z0, 4, PORT); bar(fW, 8.5, 17.6, .3, 3.2, 3.5, 4, PORT, true); flat(fW, 8.6, 17.4, 3.23, 3.62, 3.74, LED); pane(fW, 8.6, 13.6, .5, 0, 3.4, LOB);

    /* north: the white box that hangs over the entrance, then pale, dark and pale bays */
    var bx = [[61.2, 83], [61.2, 87], [48, 87], [48, 83]].map(g), fB = fc(bx[1], bx[2]), fBe = fc(bx[2], bx[3]);
    R.walls(bx, 8.2, ZW, PALE, 8.2); R.cap(bx, [], ZW, WHITE); R.cap(bx, [], 8.2, PALE2, true);
    [[1.2, 3.7], [5.9, 8.4], [10.6, 12.2]].forEach(function (q) { tall(fB, q[0], q[1], 0); });
    pane(fBe, .9, 3.1, .04, 9.2, 12, CW[0]); flat(fBe, .9, 3.1, .04, 12, 13, BLUE); pane(fBe, .9, 3.1, .04, 13, 16.6, CW[1]);
    curtain(fU, 0, fU.l, .02, 8, 0, 8.2);
    bar(fU, 1.5, 12.2, 0, 4.6, 3.6, 4.2, PORT, true); bar(fU, 11.6, 12.2, 0, 4.6, Z0, 3.6, PORT); flat(fU, 1.5, 12.2, 4.63, 3.78, 3.92, LED);
    function nx(u) { return 119.1 - ((u - 48.7) * 1.168 + 48); }
    var wPale = fN.l; bay(fN, nx(78.4), wPale, .3, ZW, PALE);
    [[61.9, 64.2], [66, 68.6], [70.4, 72.9], [75, 77]].forEach(function (q) { tall(fN, nx(q[1]), nx(q[0]), .3); col(fN, nx(q[1]), nx(q[0]), .3, [0, 1]); });
    bay(fN, nx(98.2), nx(78.4), .6, ZG, GREY); [[81.2, 85.7], [90.6, 95.8]].forEach(function (q) { col(fN, nx(q[1]), nx(q[0]), .6, [0, 1, 2, 3], 3); });
    bay(fN, -.3, nx(98.2), .3, ZG, PALE); curtain(fN, 1.2, nx(98.2) - 1.4, .33, 6, 0, 16.7);
    shade(fN, -.8, nx(80), .6, 8.05, 1.5, 1); shade(fN, -.8, nx(97), .3, 3.55, 1.5, 1); shade(fN, -.8, nx(98.2), .3, 16.75, 1.5, 1);

    /* south, seen from the link to the far end: pale, blue with wide windows and lit shades, a recess, a pier, dark, darker */
    bay(fS0, 0, fS0.l, .3, ZG, PALE); [[1.9, 4.2], [6.4, 8.7]].forEach(function (q) { col(fS0, q[0], q[1], .3, [1, 2, 3]); });
    bay(fS1, 0, fS1.l, .5, ZG, GREY2); [[2.4, 8.4], [12.2, 18.2]].forEach(function (q) { col(fS1, q[0], q[1], .5, [0, 1, 2, 3], 4); });
    [3.55, 8.05, 12.2, 16.75].forEach(function (y, k) { shade(fS1, 0, fS1.l, .5, y, 1.3, 1); });
    [[1.6, 4], [7, 9.4]].forEach(function (q) { col(fS2, q[0], q[1], 0, [0, 1, 2, 3]); });
    bay(fS2, 11.2, 20.4, .5, ZG, GREY2); col(fS2, 13, 18.4, .5, [0, 1], 3); flat(fS2, 12.93, 18.47, .53, 8.93, 16.27, FR); pane(fS2, 13, 18.4, .55, 9, 16.2, GL[1]); [11.9, 12.5].forEach(function (y) { flat(fS2, 13, 18.4, .57, y - .04, y + .04, FR); }); [14.8, 16.6].forEach(function (s) { flat(fS2, s - .03, s + .03, .57, 9, 16.2, FR); });
    bay(fS2, 20.4, 33.4, .3, ZG, GREY); [[21.8, 24], [26, 28.2], [30.2, 32.4]].forEach(function (q) { col(fS2, q[0], q[1], .3, [0, 1, 2, 3]); });
    bay(fS2, 33.4, fS2.l + .3, .5, ZG, GREY2); [[35, 37], [39.4, 41.4], [43.8, 45.8]].forEach(function (q) { col(fS2, q[0], q[1], .5, [0, 1]); flat(fS2, q[0] - .07, q[1] + .07, .53, 8.93, 16.27, FR); pane(fS2, q[0], q[1], .55, 9, 16.2, GL[2]); });
    shade(fS2, 0, 20.4, .5, 16.75, 1.2, 1); shade(fS2, 0, 33.4, .5, 8.05, 1.2, 1);
    /* east: no photograph; pale wall with the same windows, assumed */
    bay(fE, -.5, fE.l + .3, .3, ZG, PALE); [4, 10.4, 16.8, 23.2, 29.6, 36, 42.4].forEach(function (s) { col(fE, s, s + 2.4, .3, [0, 1, 2, 3]); });
    /* the raised blue top, curved along the north */
    function drum(q, open) { R.walls(q, ZR, ZT, NAVY, ZR); R.asRoof(function () { R.cap(q, [], ZT, ROOF); });
      q.forEach(function (p, i) { if (open.indexOf(i) < 0) return; var f = fc(p, q[(i + 1) % q.length]), n = Math.max(1, Math.round(f.l / 3)), k; pane(f, 0, f.l, .04, ZR + .2, 20.9, TOPG); flat(f, 0, f.l, .06, 19.1, 19.17, LINE); flat(f, 0, f.l, .06, 20.9, 20.98, LINE); flat(f, 0, f.l, .08, ZT - .2, ZT, WHITE); }); }
    drum([C, [38.1, 53], [70, 56], [111, 62], [111.5, 82], [96, 83.6], [80, 84.4], [66, 84.7], [55, 84.6], [48, 83.8]].map(g), [0, 4, 5, 6, 7, 8, 9]);

    /* ================= the second building, toward Agilysys Way ================= */
    var b2 = [[-24.6, 44.1], [-12.1, -24.2], [38.1, -14.1], [35, 13], [27.5, 35], [25, 56.8], [19.7, 56.4], [14.5, 58.6], [-6.3, 49.9]].map(g);
    R.walls(b2, Z0, ZR, PALE2, 0); R.asRoof(function () { R.cap(b2, [], ZR, ROOF); });
    var F = b2.map(function (p, i) { return fc(p, b2[(i + 1) % b2.length]); }), k, W = F[0], S = F[1], E = F[2], EG = F[3], NEg = F[4], NEs = F[5], GS = F[6], NG = F[7], NW = F[8];
    /* west */
    bay(W, -.5, 16.2, .5, ZG, GREY); [[1.5, 4], [6.2, 8.7], [10.8, 13.3]].forEach(function (q) { col(W, q[0], q[1], .5, [0, 1, 2, 3]); });
    SHZ.forEach(function (y) { shade(W, -1.6, 16.4, .5, y, 1.3); });
    function pil(f, a, b, n) { var p = (b - a) / n, j; bay(f, a, b, .1, ZW, PALE); for (j = 0; j < n; j++) { var c = a + (j + .5) * p; bar(f, a + j * p - .22 + (j ? 0 : .22), a + j * p + .22, .1, .95, Z0, 17.2, WHITE); flat(f, c - 1.32, c + 1.32, .13, .3, 16.2, PALE2); col(f, c - 1.2, c + 1.2, .13, [0, 1, 2, 3]); SHZ.forEach(function (y) { lid(f, c - 1.5, c + 1.5, .1, 1, y - .1, LOUV); lid(f, c - 1.5, c + 1.5, .1, 1, y - .12, LOUV, true); bar(f, c - 1.5, c + 1.5, 1, 1.07, y - .18, y - .04, WHITE); }); } bar(f, b - .22, b, .1, .95, Z0, 17.2, WHITE); }
    pil(W, 16.2, 36.8, 4);
    bay(W, 36.8, W.l + .1, .5, ZG, GREY); [[38.5, 41], [43.2, 45.7], [48.6, 51.1], [54, 56.5], [59.4, 61.9], [64.8, 67.3]].forEach(function (q) { col(W, q[0], q[1], .5, [0, 1, 2, 3]); }); SHZ.forEach(function (y) { shade(W, 36.8, W.l, .5, y, 1.3); });
    /* south */
    pil(S, 0, S.l - 25.8, 5);
    bay(S, S.l - 25.8, S.l + .5, .5, ZG, GREY2); [2.1, 6.8, 12.3, 17.2, 21.6].forEach(function (s) { col(S, S.l - s - 2.4, S.l - s, .5, [0, 1, 2, 3]); }); SHZ.forEach(function (y) { shade(S, S.l - 25.8, S.l + 1.6, .5, y, 1.3, 1); });
    /* east, on the garden: grey corner, five white bays with grey panels, blue glass over a low pale wall */
    bay(E, -.5, 5.1, .5, ZG, GREY2); col(E, 1.1, 4, .5, [0, 1, 2, 3], 3); SHZ.forEach(function (y) { shade(E, -1.6, 5.2, .5, y, 1.3, 1); });
    bay(E, 5.1, E.l, .3, ZW, PALE); [[6.3, 8.7], [10.7, 13.1], [15.1, 17.5], [19.6, 22], [24, 26.4]].forEach(function (q) { flat(E, q[0] - .08, q[1] + .08, .32, 3.2, 12.6, GREY); col(E, q[0], q[1], .3, [0, 1, 2, 3]); });
    curtain(EG, 0, EG.l, .02, 14, 8, ZR); bay(EG, 0, EG.l, .8, 8, PALE); [1.5, 5.6, 9.7, 13.8, 17.9].forEach(function (s) { flat(EG, s - .08, s + 2.38, .82, 3.2, 4.3, GREY); col(EG, s, s + 2.3, .8, [0, 1]); });
    shade(EG, 0, EG.l, .1, 12.9, 1.5, 1); shade(EG, 0, EG.l, .1, 17, 1.5, 1);
    /* the dark northeast corner by the round drive */
    bay(NEg, 0, NEg.l + .3, .3, ZG, GREY); [[3, 5], [8, 10], [13, 15], [18, 20]].forEach(function (q) { col(NEg, q[0], q[1], .3, [0, 1]); tall(NEg, q[0], q[1], .3); });
    bay(NEs, -.3, NEs.l, .3, ZG, GREY); col(NEs, 1, 4.4, .3, [0, 1]); tall(NEs, 1, 4.4, .3);
    /* the tall blue glass toward the freeway, the low pale wall before it, the pale and grey bays */
    curtain(GS, 0, GS.l, .02, 4, 0, ZR); curtain(NG, 0, NG.l, .02, 15, 0, ZR);
    bay(NG, 4, NG.l, .8, 8.4, PALE); [5.6, 10, 14.4, 18.8].forEach(function (s) { col(NG, s, s + 2.4, .8, [0, 1]); });
    bay(NW, 0, 8.6, .8, ZW, PALE); [[1.3, 3.7], [5.2, 7.6]].forEach(function (q) { col(NW, q[0], q[1], .8, [0, 1]); tall(NW, q[0], q[1], .8); });
    bay(NW, 8.6, NW.l + .5, .5, ZG, GREY); [[10, 12.9], [15, 17.9]].forEach(function (q) { col(NW, q[0], q[1], .5, [0, 1, 2, 3]); }); SHZ.forEach(function (y) { shade(NW, 8.4, NW.l + 1.6, .5, y, 1.3); });
    drum([[-6.3, 49.9], [2.6, 2.4], [35.2, 4], [33.8, 13], [26.8, 34], [24.2, 45], [20.6, 53], [14.5, 58.6]].map(g), [2, 3, 4, 5, 6, 7]);

    /* ================= the link: entrance hall below, glass above, a roof terrace under white louvres ================= */
    var lk = [[27.5, 34], [33.2, 20], [43, 21.5], [42.4, 28], [37, 34.5]].map(g), up = [[27.5, 34], [32.2, 21], [36.6, 21.6], [36.6, 34.4]].map(g);
    R.walls(lk, Z0, 4.7, PALE, 0); R.cap(lk, [], 4.7, DECK); R.walls(up, 4.7, 9, FR, 4.7); R.asRoof(function () { R.cap(up, [], 9, ROOF); });
    [[lk, 1], [lk, 4]].forEach(function (q) { var f = fc(q[0][q[1]], q[0][(q[1] + 1) % 5]); pane(f, .4, f.l - .6, .04, 0, 4, LOB); });
    [1, 3].forEach(function (i) { var f = fc(up[i], up[(i + 1) % 4]), n = 5, j; pane(f, .2, f.l - .2, .04, 5.2, 8.5, CW[0]); for (j = 1; j < n; j++) flat(f, f.l * j / n - .04, f.l * j / n + .04, .07, 5.2, 8.5, FR); });
    [[lk, 1, 1.2, 6.6], [lk, 4, 1.4, 7.6]].forEach(function (q) { var f = fc(q[0][q[1]], q[0][(q[1] + 1) % 5]), a = q[2], b = q[3];
      bar(f, a, b, 0, 3.4, 3.7, 4.25, NAVY, true); bar(f, a, a + .5, 0, 3.4, Z0, 3.7, PORT); bar(f, b - .5, b, 0, 3.4, Z0, 3.7, PORT); flat(f, a, b, 3.43, 3.9, 4.05, LAMP); });
    (function () { var A = g([37, 22]), B = g([42.8, 22.6]), D = g([42, 29.5]), H = g([37, 32]), t = [A, B, D, H], j; t.forEach(function (p, i) { R.member(p.concat(4.7), p.concat(8.4), .25, .25, WHITE); R.member(p.concat(8.4), t[(i + 1) % 4].concat(8.4), .2, .3, WHITE); });
      R.cap(t, [], 8.5, LOUV); R.cap(t, [], 8.48, LOUV, true); R.walls([A, B], 5.4, 8.3, LOUV, 5.4, 0, true); R.walls([B, A], 5.4, 8.3, LOUV, 5.4, 0, true);
      /* the open stair in its white cage */
      R.box(g([44.8, 20.6])[0], g([44.8, 20.6])[1], 0, 3.2, 3.2, 7.4, 0, LOUV); })();
    /* the flagpole in the round drive */
    R.pipe(g([21.3, 71.8]).concat(0), g([21.3, 71.8]).concat(15), .08, WHITE);

    var r = R.finish();
    r.masks = [[[27.5, 48.9], [26, 53], [19.8, 52.8], [14.5, 58.2], [-6, 49.4], [-24, 43.6], [-11.7, -23.5], [37.5, -13.5], [34, 20.5], [42.8, 22.5], [42.4, 27.8], [53, 27.9], [73.3, 33.2], [120, 36.5], [118.5, 85.5], [55.6, 86], [47.7, 83], [46.8, 79.3], [39.2, 76], [36.2, 65.3], [34.7, 36.8], [28.5, 36.8]].map(g), [[49, 83], [59.7, 83], [59.7, 91.4], [49, 91.4]].map(g)]; /* the second ring is the north entrance canopy and 3 m in front of it: it keeps the map's own trees out of it */
    if (/[?&]lmstats=(1|creditone)/.test(location.search)) console.log('LMSTATS L-credit-one-bank ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
