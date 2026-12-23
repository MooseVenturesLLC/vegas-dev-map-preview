/* Landmark: NV Energy's headquarters, 6226 West Sahara Avenue.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w11.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Look and heights: two Wikimedia Commons photographs of the entrance side (October 2011), fitted to that outline.
   - Only the side toward Sahara Avenue is photographed. The other sides carry the same upper floor and are otherwise plain.
   Drawn in plain metres, x east and y north. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-nv-energy', {
  name: 'NV Energy headquarters',
  category: 'Non-Tourism',
  lng: -115.2283, lat: 36.1448,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The entrance side is measured on two photographs of 2011, good to about 1 m. ' +
    'ASSUMED: every side but the one toward Sahara Avenue, the courtyard, the small round part on the north side, the lower half of the sloping white roof, and the flat roofs, which no photograph shows. The name on the wall is left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff3e2', material: { stone: '#b9b8b2', glass: '#24303f', coat: .35, light: '#ffe6b8' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var WHITE = P('#c6c7c2'), WHITE2 = P('#b4b5b0'), JNT = P('#a3a49f', .01), CONC = P('#9a968d'), GREY = P('#6b6d6d', .01), CMU = P('#8f897e'), RIB = P('#716c63', .01), FR = P('#aeb2b2'), DARK = P('#1b1f24', .01),
      SOFF = P('#a5a198', .06), DECK = R.L.concrete(.01, '#837f78'), ROOF = R.L.concrete(.01, '#8b8780'), LAMP = R.L.light('#ffe2ae', .7);
    function gl(alb, lit) { return R.facade('glass', { H: 60, lit: lit || 0, albedo: alb, coat: .35, light: '#ffe6b8' }); }
    var GL = [gl('#1f2938'), gl('#263243'), gl('#1a2432')], LOB = gl('#25323c', .3), i;
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function FP(p, L, d) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, { toward: d }); }
    /* a ring moved inward, each edge by its own distance */
    function inset(r, d) { return r.map(function (p, n) { var m = (n + r.length - 1) % r.length, a = r[m], b = r[(n + 1) % r.length], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
      u = [u[0] / lu, u[1] / lu]; v = [v[0] / lv, v[1] / lv]; var A = [p[0] - u[1] * d[m], p[1] + u[0] * d[m]], B = [p[0] - v[1] * d[n], p[1] + v[0] * d[n]], c = u[0] * v[1] - u[1] * v[0], t = ((B[0] - A[0]) * v[1] - (B[1] - A[1]) * v[0]) / c; return [A[0] + u[0] * t, A[1] + u[1] * t]; }); }

    var M = 1.524, Z0 = -1.2, ZB0 = 7.45, ZB1 = 8.85, ZS = 11.65, ZW0 = 14.1, ZW1 = 15, ZT = 18.35, ZR = 17.5;
    /* the upper floor's outline: the long front toward Sahara Avenue, the sharp east tip, the slanting arm, the north end, the west side; and the open triangle in the middle */
    var U = [[-55, -11.3], [63.7, -7.5], [-25.6, 77.1], [-26.5, 103.6], [-57.7, 103]], H = [[-32.8, 13.2], [-33.8, 55.5], [10.1, 13.7]];

    /* ================= the big white upper floor with its one thin row of windows ================= */
    R.walls(U, ZS, ZT, WHITE, ZS); R.cap(U, [H], ZS, SOFF, true);
    var UI = K.offset(U, .4); R.asRoof(function () { R.cap(UI, [H], ZR, ROOF); }); R.walls(UI.slice().reverse(), ZR, ZT, WHITE2, ZR); R.band(U, UI, ZT, ZT, WHITE2);
    for (i = 0; i < 5; i++) (function (f, n) { var k, s, N = Math.floor((f.l - .4) / M), e = n === 0 ? 1.86 : (f.l - N * M) / 2 + .3;
      flat(f, .05, f.l - .05, .02, ZW0 - .08, ZW1 + .08, FR); pane(f, .12, f.l - .12, .04, ZW0, ZW1, GL[n % 3]);
      for (k = 0; k < N; k++) { s = f.l - e - k * M; if (s < .3) break; flat(f, s - .04, s + .04, .06, ZW0, ZW1, FR); if (n < 2 || k % 2 === 0) { flat(f, s - .02, s + .02, .015, ZS, ZW0 - .08, JNT); flat(f, s - .02, s + .02, .015, ZW1 + .08, ZT, JNT); } }
    })(fc(U[i], U[(i + 1) % 5]), i);
    /* the green leaves of the company's sign, without the lettering */
    (function (f) { [[[11.69,15.95], [17.08,15.86], [16.69,16.35], '#1f8f68'], [[11.69,15.98], [16.48,16.59], [16.22,16.94], '#27a077'], [[11.69,16.03], [16.0,17.2], [15.82,17.51], '#2f9f7c'], [[13.65,16.87], [14.96,17.38], [14.75,17.65], '#46b595'], [[13.65,16.87], [14.67,17.73], [14.43,18.03], '#79d3bd'], [[11.69,16.05], [13.51,16.71], [13.27,17.02], '#46b595'], [[11.69,16.07], [13.17,17.09], [12.96,17.37], '#79d3bd']].forEach(function (t) {
      FP([0, 1, 2].map(function (n) { var p = f.at(f.l - t[n][0], .05); return [p[0], p[1], t[n][1]]; }), P(t[3], .05), [0, -1, 0]); }); })(fc(U[0], U[1]));

    /* ================= the floor below it, set back behind a white balcony band ================= */
    var B = inset(U, [3, 1.75, 1.75, 1.75, 1.75]), G = inset(U, [6, 2, 2, 2, 2]);
    R.walls(B, ZB0, ZB1, WHITE, ZB0); R.cap(B, [H], ZB0, SOFF, true); R.cap(B, [H], ZB1, DECK); flat(fc(B[0], B[1]), 0, fc(B[0], B[1]).l, .02, ZB1 - .14, ZB1, GREY);
    for (i = 0; i < 5; i++) (function (f, n) { var k, N = Math.floor(f.l / M), st = n < 2 ? 1 : 2; pane(f, 0, f.l, 0, ZB1, ZS, GL[(n + 1) % 3]); for (k = 1; k < N; k += st) flat(f, f.l - k * M - .035, f.l - k * M + .035, .03, ZB1, ZS, FR); })(fc(G[i], G[(i + 1) % 5]), i);
    /* the courtyard: plain walls with two rows of dark glass */
    (function (h) { var j; R.walls(h, Z0, ZT, WHITE2, 0); for (j = 0; j < 3; j++) { var f = fc(h[j], h[(j + 1) % 3]); pane(f, .8, f.l - .8, .04, ZB1, ZS, GL[j]); pane(f, .8, f.l - .8, .04, ZW0, ZW1, GL[j]); pane(f, .8, f.l - .8, .04, 1, 4.2, GL[j]); } })(H);

    /* ================= the ground floor: tall lobby glass, the grey entrance, plain block walls ================= */
    R.walls(G, Z0, ZB0, CMU, 0);
    (function () { var f = fc(G[0], G[1]), S = function (x) { return (x - G[0][0]) / (G[1][0] - G[0][0]) * f.l; }, k, s, a = S(23.5), b = S(46.6), c = S(30.4), d = S(42.2);
      flat(f, a, b, .03, 0, ZB0, FR); pane(f, a + .05, b - .25, .06, .15, 5.05, LOB); pane(f, a + .05, b - .25, .06, 5.15, ZB0 - .1, GL[1]); flat(f, a, b, .08, 2.9, 3, FR);
      for (k = 1; k < 16; k++) { s = b - .25 - k * M; if (s > a) flat(f, s - .04, s + .04, .09, 0, ZB0, FR); }
      /* the grey entrance frame and its doors */
      flat(f, c, d, 2.2, 0, 3.45, GREY); side(f, c, 0, 2.2, 0, 3.45, GREY, true); side(f, d, 0, 2.2, 0, 3.45, GREY); lid(f, c, d, 0, 2.2, 3.45, GREY);
      flat(f, c + 1.6, d - 1.2, 2.23, 0, 2.3, DARK); flat(f, c + 1.6, d - 1.2, 2.25, 2.3, 2.4, LAMP);
      for (k = 0; k < 6; k++) { s = c + 2 + k * 1.5; flat(f, s, s + 1.15, 2.26, .05, 2.2, FR); flat(f, s + .14, s + 1.01, 2.28, .3, 2.05, DARK); }
    })();
    /* the round concrete columns, every six windows, that carry the overhang */
    [31.35, 40.5, 49.6, 58.75].forEach(function (x) { R.cyl(x, -7.5 - (63.7 - x) * .0345 + 2.9, .4, Z0, ZS, 12, CONC); });
    /* the low round part under the east tip, in ribbed block */
    (function () { var n = 44, k, w = P('#a09a8e'); R.cyl(53.5, 10, 13.5, Z0, 6.65, n, w, ROOF); for (k = 0; k < 88; k++) { var a0 = k / 88 * Math.PI * 2, a1 = a0 + .03, r = 13.53; R.walls([[53.5 + r * Math.cos(a0), 10 + r * Math.sin(a0)], [53.5 + r * Math.cos(a1), 10 + r * Math.sin(a1)]], 0, 6.5, RIB, 0, 0, true); } })();
    /* the small round part on the slanting arm (not photographed) */
    R.cyl(5.8, 53.8, 9.6, Z0, ZB1, 32, WHITE2, ROOF);

    /* ================= the low wedge toward the street: a white roof that slopes down to the ground ================= */
    (function () { var W = -52, E = 23.3, y0 = -5.4, yr = -14.8, yb = -19.6, ye = -31.9, yf = -36.4, z0 = 8.9, zr = 9.84, zb = 7.32, ze = .86, j;
      R.asRoof(function () { FP([[W, yr, zr], [E, yr, zr], [E, y0, z0], [W, y0, z0]], ROOF, [0, 0, 1]); FP([[W, yb, zb], [E, yb, zb], [E, yr, zr], [W, yr, zr]], WHITE, [0, -.5, 1]); FP([[W, ye, ze], [E, ye, ze], [E, yb, zb], [W, yb, zb]], WHITE2, [0, -.5, 1]); FP([[W, yf, ze], [E, yf, ze], [E, ye, ze], [W, ye, ze]], ROOF, [0, 0, 1]); });
      var pr = [[y0, Z0], [y0, z0], [yr, zr], [yb, zb], [ye, ze], [yf, ze], [yf, Z0]]; FP(pr.map(function (q) { return [E, q[0], q[1]]; }), WHITE2, [1, 0, 0]); FP(pr.map(function (q) { return [W, q[0], q[1]]; }), WHITE2, [-1, 0, 0]);
      R.walls([[W, yf], [E, yf]], Z0, ze, CMU, 0, 0, true);
      /* the dark line where the bright white band ends */
      FP([[W + .3, yb - .55, zb - .24], [E - .3, yb - .55, zb - .24], [E - .3, yb, zb + .05], [W + .3, yb, zb + .05]], DARK, [0, -.5, 1]);
      for (j = 1; j < 12; j++) { var x = W + j * 6.275, h = .02; FP([[x - .03, yb, zb + h], [x + .03, yb, zb + h], [x + .03, yr, zr + h], [x - .03, yr, zr + h]], JNT, [0, -.5, 1]); }
      for (j = 1; j < 6; j++) { var y = y0 - j * 2.6; R.walls([[E + .02, y], [E + .02, y + .05]], 0, y > yr ? 8.8 : 8.2, JNT, 0, 0, true); }
    })();

    /* the fan palms in front of the entrance, places and heights read off the photograph */
    [[32.5, 12.4], [44.6, 12.2], [47.8, 14.1], [51.3, 13.4], [54.8, 14.2], [57, 12.1], [59.6, 10]].forEach(function (p) { R.palm(p[0], -12.6 + (p[0] % 3) * .5, { h: p[1], color: '#56643a', k: .12 }); });

    var r = R.finish();
    r.masks = [[[-54.6, -10.9], [-51.6, -11], [-51.6, -37.3], [23.2, -35.5], [23.2, -14.5], [62, -14.5], [62.6, -7.1], [66.6, 6], [66.8, 13], [61.7, 20.3], [53.5, 22.9], [45.8, 20.5], [40.5, 14.6], [8.2, 45.4], [14.8, 53], [13.5, 60.4], [5.3, 61.8], [-2.4, 54.5], [-25.9, 76.8], [-26.8, 103.2], [-57.2, 102.6]]];
    if (/[?&]lmstats=(1|nv-energy)/.test(location.search)) console.log('LMSTATS L-nv-energy ' + JSON.stringify(r.stats));
    // a pine and a palm of the map's own in front of the white wedge give way (plants only); the city stays and the ground is not lowered
    r.plants = [[[0.3, -47.6], [8.3, -47.6], [8.3, -39.6], [0.3, -39.6]], [[-31.9, -48.3], [-23.9, -48.3], [-23.9, -40.3], [-31.9, -40.3]]];
    return r;
  }
});
})();
