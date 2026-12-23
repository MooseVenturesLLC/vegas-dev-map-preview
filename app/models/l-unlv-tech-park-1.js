/* Landmark: UNLV Harry Reid Research & Technology Park, Building 1, 8400 West Sunset Road.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w10.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Look and heights: the builder's own photographs, fitted to that outline.
   Drawn in plain metres, x east and y north of its middle. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-unlv-tech-park-1', {
  name: 'UNLV Harry Reid Research & Technology Park, Building 1',
  category: 'Non-Tourism',
  lng: -115.274973, lat: 36.071411,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Heights and windows measured on the builder\'s photographs, good to about half a metre. ' +
    'ASSUMED: the southwest end, drawn like the northeast end, and the plain roof, which no photograph shows.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b9aa90', glass: '#2b3a4c', coat: .3, light: '#ffe2ae' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var CREAM = P('#b9ab95'), CREAM2 = P('#ada08b'), BROWN = P('#43342c', .01), WHITE = P('#c9c8c4'), LINT = P('#cfcdc6'), EAVE = P('#d3c6aa', .3), JNT = P('#8d806c', .01), FR = P('#25282c', .01), DARK = P('#191c20', .01), RAIL = P('#565e63'),
      SHADE = R.L.mesh('#4a4744', .5, .3), ROOF = R.L.concrete(.01, '#8b8780'), WARM = R.L.light('#ffd9a0', .7);
    function gl(alb) { return R.facade('glass', { H: 60, lit: 0, albedo: alb, coat: .3, light: '#ffe2ae' }); }
    var GL = [gl('#26384c'), gl('#2b4056'), gl('#223244')], LOB = R.facade('glass', { H: 60, lit: .3, albedo: '#2c3a46', coat: .25, light: '#ffe2ae' });
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function FP(p, L, o) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, o); }

    /* the four corners of the building, without the two porches: east, north, west, south */
    var ring = [[110.8, 127.7], [86.7, 152.2], [30.3, 97.4], [54.9, 72.4]].map(function (p) { return [p[0] - 70.55, p[1] - 112.3]; });
    var ZC = 12.2, ZB = 16.45, ZE = 18.1, HEAD = [3.1, 7.05, 10.95], SILL = [.35, 4.4, 8.5];
    R.walls(ring, -2.2, ZC, CREAM, 0); R.walls(K.offset(ring, .12), ZC, ZB, BROWN, 0); R.cap(ring, [K.offset(ring, .12).slice().reverse()], ZC, CREAM2);

    function window_(f, c, w, k) {
      var y0 = SILL[k], y1 = HEAD[k], a = c - w / 2, b = c + w / 2, G = GL[(run + k) % 3];
      flat(f, a - .05, b + .05, .03, y0 - .05, y1, FR); pane(f, a + .04, b - .04, .05, y0, y1 - .04, G);
      flat(f, a - .12, b + .12, .06, y1, y1 + .32, LINT); flat(f, c - .04, c + .04, .08, y0, y1, FR);
      flat(f, a, b, .08, y0 + .95, y0 + 1.03, FR); flat(f, a, b, .08, y1 - .52, y1 - .45, FR);
    }
    function top(f, a, b, open) {
      var n = Math.max(2, Math.round((b - a) / 1.35)), k, x0 = a, x1 = b, w = 2.9;
      if (open === 1) x0 = a + w; if (open === 2) x1 = b - w;
      flat(f, x0 - .05, x1 + .05, -.09, ZC + .02, 14.75, FR); pane(f, x0 + .04, x1 - .04, -.07, ZC + .08, 14.68, GL[run % 3]);
      for (k = 1; k < n; k++) { var s = x0 + (x1 - x0) * k / n; flat(f, s - .035, s + .035, -.04, ZC + .08, 14.7, FR); }
      flat(f, x0, x1, -.04, 13.2, 13.28, FR); flat(f, x0, x1, -.04, 14.15, 14.22, FR);
      if (open) { var p = open === 1 ? a : b - w; flat(f, p, p + w, -.09, ZC + .02, 14.75, DARK); flat(f, p, p + w, -.05, 14.35, 14.72, WARM); flat(f, p, p + w, -.02, ZC + .1, ZC + 1.05, RAIL); }
      /* the louvred shade over it: a tilted plate of thin slats */
      var q = [f.at(a - .45, -.1).concat(14.95), f.at(b + .45, -.1).concat(14.95), f.at(b + .45, 1.45).concat(15.4), f.at(a - .45, 1.45).concat(15.4)];
      FP(q, SHADE, { down: true }); FP(q, SHADE, { toward: [0, 0, 1] }); R.member(q[3], q[2], .1, .16, FR); R.member(q[0], q[3], .1, .14, FR); R.member(q[1], q[2], .1, .14, FR);
    }
    ring.forEach(function (p, i) {
      var f = fc(p, ring[(i + 1) % 4]), m = f.l / 2, longS = i % 2 === 1, southEast = i === 3, k, j;
      [3.75, 7.75, 11.65].forEach(function (y) { flat(f, 0, f.l, .015, y - .03, y + .03, JNT); });
      if (longS) {
        [7.2, 12.1, 16.7, 22, 26.6, 31.9, 36.5].forEach(function (d) { [-1, 1].forEach(function (sg) { for (k = 0; k < 3; k++) window_(f, m + sg * d, 2.75, k); }); });
        [9.6, 14.4, 19.4, 24.3, 29.3, 34.2].forEach(function (d) { [-1, 1].forEach(function (sg) { flat(f, m + sg * d - .03, m + sg * d + .03, .015, 0, ZC, JNT); }); });
        [[5.8, 8.6], [10.4, 17.9], [20.4, 27.9], [30.4, 38]].forEach(function (d, n) {
          top(f, m + d[0], m + d[1], southEast && n === 3 ? 2 : 0); top(f, m - d[1], m - d[0], southEast && n === 3 ? 1 : 0); });
        porch(f, m);
      } else {
        [3, 7.1, 11.3].forEach(function (d) { for (k = 0; k < 3; k++) { window_(f, d, 2.6, k); window_(f, f.l - d, 2.6, k); } });
        [[2, 8.5], [10.4, 16.4], [f.l - 16.4, f.l - 10.4], [f.l - 8.5, f.l - 2]].forEach(function (d, n) { top(f, d[0], d[1], i === 0 && n === 0 ? 1 : i === 2 && n === 3 ? 2 : 0); });
        /* the brown strip in the middle, two windows wide, with small shades */
        flat(f, m - 3.6, m + 3.6, .02, 0, ZC, BROWN); side(f, m - 3.6, 0, .02, 0, ZC, BROWN, true);
        [-1.72, 1.72].forEach(function (d) { for (k = 0; k < 3; k++) { var c = m + d, y0 = SILL[k] - .3, y1 = HEAD[k] + .3;
          pane(f, c - 1.25, c + 1.25, .06, y0, y1, GL[(k + 1) % 3]); flat(f, c - .04, c + .04, .09, y0, y1, FR); flat(f, c - 1.25, c + 1.25, .09, y0 + 1, y0 + 1.08, FR);
          var q = [f.at(c - 1.5, .05).concat(y1 + .05), f.at(c + 1.5, .05).concat(y1 + .05), f.at(c + 1.5, 1.1).concat(y1 + .3), f.at(c - 1.5, 1.1).concat(y1 + .3)]; FP(q, SHADE, { down: true }); FP(q, SHADE, { toward: [0, 0, 1] }); R.member(q[3], q[2], .08, .14, FR); } });
      }
    });

    /* the white porch in the middle of each long side: a splayed frame around tall dark glass, a canopy, the doors */
    function porch(f, m) {
      var hw = 4.75, o = 2.05, z1 = 19, iw = 4.2, zi = 18.45, gw = 3.2, zg = 16.4, k;
      side(f, m - hw, -1, o, -2.2, z1, WHITE, true); side(f, m + hw, -1, o, -2.2, z1, WHITE);
      flat(f, m - hw, m - iw, o, -2.2, z1, WHITE); flat(f, m + iw, m + hw, o, -2.2, z1, WHITE); flat(f, m - iw, m + iw, o, zi, z1, WHITE);
      R.asRoof(function () { lid(f, m - hw, m + hw, -4, o, z1, WHITE); }); R.walls([f.at(m + hw, -4), f.at(m - hw, -4)], ZB, z1, WHITE, 0, 0, true); side(f, m - hw, -4, -1, ZB, z1, WHITE, true); side(f, m + hw, -4, -1, ZB, z1, WHITE);
      [-1, 1].forEach(function (sg) { FP([f.at(m + sg * iw, o).concat(-1), f.at(m + sg * iw, o).concat(zi), f.at(m + sg * gw, .06).concat(zg), f.at(m + sg * gw, .06).concat(-1)], WHITE, { toward: [f.at(m, 0)[0] - f.at(m + sg * 4, 0)[0], f.at(m, 0)[1] - f.at(m + sg * 4, 0)[1], 0] }); });
      FP([f.at(m - iw, o).concat(zi), f.at(m + iw, o).concat(zi), f.at(m + gw, .06).concat(zg), f.at(m - gw, .06).concat(zg)], EAVE, { down: true });
      flat(f, m - gw, m + gw, .06, 0, zg, FR);
      for (k = 0; k < 3; k++) pane(f, m - gw, m + gw, .1, [4.9, 8.7, 12.5][k], [8.7, 12.5, zg - .1][k], GL[k]);
      for (k = 1; k < 5; k++) flat(f, m - gw + 1.28 * k - .04, m - gw + 1.28 * k + .04, .14, 4.9, zg, FR);
      [5.9, 7.4, 7.8, 8.2, 8.7, 9.9, 11.3, 11.7, 12.1, 12.5, 13.7, 15, 15.5].forEach(function (y) { flat(f, m - gw, m + gw, .14, y - .04, y + .04, FR); });
      pane(f, m - gw, m + gw, .1, 0, 3.5, LOB); [-2.1, -1, 0, 1, 2.1].forEach(function (d) { flat(f, m + d - .05, m + d + .05, .14, 0, 3.5, FR); });
      /* the canopy: thin at its lip, sloping underside */
      flat(f, m - 4.35, m + 4.35, 3.6, 4.25, 4.9, WHITE); side(f, m - 4.35, o, 3.6, 4.25, 4.9, WHITE, true); side(f, m + 4.35, o, 3.6, 4.25, 4.9, WHITE); lid(f, m - 4.35, m + 4.35, .1, 3.6, 4.9, WHITE);
      FP([f.at(m - 4.35, 3.6).concat(4.25), f.at(m + 4.35, 3.6).concat(4.25), f.at(m + 3.4, .1).concat(3.6), f.at(m - 3.4, .1).concat(3.6)], EAVE, { down: true });
    }

    /* the flaring cream eave all round, and a plain roof */
    var e0 = K.offset(ring, .12), e1 = K.offset(ring, -1.55), i;
    for (i = 0; i < 4; i++) { var j = (i + 1) % 4; FP([e0[i].concat(ZB), e0[j].concat(ZB), e1[j].concat(ZE - .3), e1[i].concat(ZE - .3)], EAVE, { down: true }); }
    R.walls(e1, ZE - .3, ZE, FR, 0); R.asRoof(function () { R.cap(e1, [], ZE, ROOF); });

    var r = R.finish();
    r.masks = [K.offset(ring, .4)];
    if (/[?&]lmstats=(1|unlvpark)/.test(location.search)) console.log('LMSTATS L-unlv-tech-park-1 ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
