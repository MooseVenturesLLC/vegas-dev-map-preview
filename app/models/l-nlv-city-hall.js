/* Landmark: North Las Vegas City Hall, 2250 Las Vegas Boulevard North, with its curved arcade toward the civic plaza.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w8.md (2026-12-23).
   - Outline of the low building: as our own map draws it (open map data), read from our page on 2026-12-23. The map has no ring for the tower.
   - Look, heights and the tower's place: photographs of the architect and the engineer, and one Wikimedia Commons photograph, all fitted to that outline.
   Drawn in the building's own grid: u along the plaza front, v away from the plaza. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-nlv-city-hall', {
  name: 'North Las Vegas City Hall',
  category: 'Non-Tourism',
  lng: -115.121515, lat: 36.200502,
  clear: 4, rot: 35.5,
  note: 'Low building: the outline our own map draws (open map data, read 2026-12-23). Tower: placed and measured on photographs of the architect and the engineer: nine floors, about 39 by 42 m, 35.4 m to the top of the stone, 40.4 m to the edge of the roof, good to about 2 m. ' +
    'ASSUMED: the back toward Las Vegas Boulevard, the back of the tower and the top of the roof with its gray tone, which no photograph shows.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#ad967b', glass: '#34608f', coat: .35, light: '#ffe2ae' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    function g(u, v) { return [u + 44, v - 18]; }
    var ST = P('#ad967b'), ST2 = P('#a08a71'), ST3 = P('#b7a187'), GRAN = P('#4b3732', .01), GRAN2 = P('#5a443d', .01), MET = P('#c3c6c8'), MET2 = P('#a9adb0'), WHITE = P('#dcdad2'), SOFF = P('#d9cfb8', .3), JNT = P('#7f6d58', .01), DARK = P('#23262a', .01),
      ROOF = R.L.concrete(.01, '#a3a19b'), LOUV = R.L.mesh('#c9ccce', .45, .35), LAMP = R.L.light('#ffc677', 1.3), PAVE = R.L.paving ? R.L.paving('#b9a892') : P('#b9a892');
    function gl(lit, alb) { return R.facade('glass', { H: 60, lit: lit, albedo: alb, coat: .35, light: '#ffe2ae' }); }
    var GL = [gl(.08, '#34608f'), gl(.2, '#2f5885'), gl(.12, '#3a6998')], TOP = gl(.12, '#3a5f86'), SHOP = gl(.3, '#2c3f4d');
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function faces(ring, fn) { ring.forEach(function (p, i) { fn(fc(p, ring[(i + 1) % ring.length]), i); }); }
    function ringOf(list) { return list.map(function (p) { return g(p[0], p[1]); }); }

    function FP(p, L, o) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, o); }
    /* ================= the tower: two floors to a window, nine bays a side, the third and seventh glazed all the way up ================= */
    var W = 39.1, D = 41.6, TU = -44.1, TV = 1.4, Z2 = 10.1, ZP = 35.45, ZG = 39.3;
    var tw = ringOf([[TU - W / 2, TV], [TU + W / 2, TV], [TU + W / 2, TV + D], [TU - W / 2, TV + D]]), body = K.offset(tw, .28);
    var GRP = [[26.29, 30.44, 33.01], [17.94, 22.06, 24.68], [Z2 - 1, 13.74, 16.31]];
    R.walls(body, Z2 - 1.2, 35.1, ST2, 0);
    faces(tw, function (f) {
      var p = (f.l - 1) / 9, hw = p * .37, k, i, o = -.28;
      for (k = 0; k <= 9; k++) { var a = k === 0 ? 0 : .5 + k * p - (p / 2 - hw), b = k === 9 ? f.l : .5 + k * p + (p / 2 - hw); bar(f, a, b, o, 0, Z2 - 1.2, 35.1, k % 2 ? ST : ST3); }
      for (i = 0; i < 6; i++) [30.44, 26.29, 22.06, 17.94, 13.74, 33.01].slice(i, i + 1).forEach(function (y) { flat(f, 0, f.l, .015, y - .03, y + .03, JNT); });
      for (k = 0; k < 9; k++) {
        var c = .5 + (k + .5) * p, tall = k === 2 || k === 6;
        GRP.forEach(function (q) {
          var y0 = q[0], ym = q[1], y1 = q[2], L = GL[Math.floor(R.rand() * 3)], M = GL[Math.floor(R.rand() * 3)];
          pane(f, c - hw, c + hw, o + .05, y0, ym, L); pane(f, c - hw, c + hw, o + .05, ym, y1, M);
          [y0 + .76, y0 + 2, y0 + 2.5, ym + .8, y1 - .5].forEach(function (y) { if (y > Z2) flat(f, c - hw, c + hw, o + .09, y - .035, y + .035, MET); });
          flat(f, c - hw, c + hw, o + .11, ym - .08, ym + .08, MET); flat(f, c - hw, c + hw, o + .11, y0 - .05, y0 + .05, MET);
          if (tall) { pane(f, c - hw, c + hw, o + .05, y1, y1 + (y1 > 30 ? 2.1 : 1.62), GL[1]); flat(f, c - hw, c + hw, o + .11, y1 - .05, y1 + .05, MET); }
          flat(f, c - .07, c + .07, o + .13, y0, tall ? y1 + (y1 > 30 ? 2.1 : 1.62) : y1 + 1.2, MET);
          if (!tall) flat(f, c - hw, c + hw, o + .02, y1 + 1.25, y1 + 1.65, ST);
        });
      }
      /* the metal ledge, the top floor behind it, the leaning fins */
      bar(f, -.12, f.l + .12, -1, .14, 35.1, ZP, MET, true);
      pane(f, .3, f.l - .3, -.25, ZP, 37.25, TOP); pane(f, .3, f.l - .3, -.25, 37.25, ZG, TOP);
      [36.6, 37.25].forEach(function (y) { flat(f, .3, f.l - .3, -.2, y - .04, y + .04, MET); });
      for (k = 0; k < 9; k++) { var cc = .5 + (k + .5) * p; flat(f, cc - .06, cc + .06, -.18, ZP, ZG, MET); }
      for (k = 0; k <= 9; k++) {
        var s = .5 + k * p + (k === 0 ? .15 : k === 9 ? -.15 : 0), t = .33, oa = .12, ob = 1.75, zt = 39.65;
        FP([f.at(s - t, oa).concat(ZP), f.at(s + t, oa).concat(ZP), f.at(s + t, ob).concat(zt), f.at(s - t, ob).concat(zt)], MET2, { from: f.at(s, -3).concat(38) });
        FP([f.at(s - t, -.2).concat(ZP), f.at(s - t, oa).concat(ZP), f.at(s - t, ob).concat(zt), f.at(s - t, -.2).concat(zt)], SOFF, { from: f.at(s + 2, .3).concat(38) });
        FP([f.at(s + t, -.2).concat(ZP), f.at(s + t, oa).concat(ZP), f.at(s + t, ob).concat(zt), f.at(s + t, -.2).concat(zt)], SOFF, { from: f.at(s - 2, .3).concat(38) });
      }
    });
    /* the wide roof: a lit underside, a solid plate, then a rim of open louvres with solid corners */
    var r0 = K.offset(tw, .3), r1 = K.offset(tw, -1.95), r2 = K.offset(tw, -3.35), ZS = 39.42, ZI = 39.95, ZE = 40.4;
    faces(r0, function (f, i) { var a = r0[i], b = r0[(i + 1) % 4], c = r1[(i + 1) % 4], d = r1[i]; FP([a.concat(ZS - .1), b.concat(ZS - .1), c.concat(ZI - .12), d.concat(ZI - .12)], SOFF, { down: true }); });
    R.walls(r1, ZI - .12, ZI + .3, MET, 0); R.asRoof(function () { R.cap(r1, [], ZI + .3, ROOF); });
    faces(r2, function (f, i) {
      var j = (i + 1) % 4, a = r1[i], b = r1[j], c = r2[j], d = r2[i], q = fc(a, b), n = 18, k, w = 1.4, dz = ZE - ZI;
      function pt(s, o) { return q.at(s, o).concat(ZI + .05 + dz * o / w); }
      [[pt(0, 0), pt(2.3, 0), pt(2.3, w), d.concat(ZE)], [pt(q.l - 2.3, 0), pt(q.l, 0), c.concat(ZE), pt(q.l - 2.3, w)]].forEach(function (z) { FP(z, WHITE, { down: true }); R.asRoof(function () { FP(z.map(function (p) { return [p[0], p[1], p[2] + .12]; }), MET, { toward: [0, 0, 1] }); }); });
      var st = (q.l - 4.6) / n; for (k = 0; k < n; k++) { var s0 = 2.3 + k * st + .12, s1 = 2.3 + (k + 1) * st - .12, z = [pt(s0, .1), pt(s1, .1), pt(s1, w - .1), pt(s0, w - .1)]; FP(z, LOUV, { down: true }); FP(z, LOUV, { toward: [0, 0, 1] }); }
      for (k = 0; k <= n; k++) R.member(pt(2.3 + k * st, 0), pt(2.3 + k * st, w), .2, .24, MET);
      R.member(d.concat(ZE), c.concat(ZE), .16, .3, MET);
    });

    /* ================= the two-storey block under it ================= */
    var low = ringOf([[-89.9, -.7], [1.8, -.7], [1.7, 5], [18.9, 5.8], [19.3, 28], [2.7, 28.1], [2.6, 49.4], [-14.8, 45.8], [-58.8, 44.8], [-89.9, 48.6]]);
    R.walls(low, 0, 9.7, ST, 0); R.asRoof(function () { R.cap(K.offset(low, .3), [], 9.5, ROOF); }); R.walls(K.offset(low, .35).slice().reverse(), 9.5, 10.1, ST2, 0); R.band(K.offset(low, -.3), K.offset(low, .35), 10.1, 10.1, MET); R.walls(K.offset(low, -.3), 9.7, 10.1, MET, 0); R.cap(K.offset(low, -.3), [low.slice().reverse()], 9.7, MET2, true);
    faces(low, function (f, i) {
      var n = Math.max(1, Math.round(f.l / 4.23)), p = f.l / n, k; if (f.l < 7) return;
      flat(f, 0, f.l, .03, 0, 1, GRAN); flat(f, 0, f.l, .03, 4.55, 4.7, MET2);
      for (k = 0; k < n; k++) { var c = (k + .5) * p, hid = i === 0 && (c < 31.5 || c > 60.2);
        flat(f, c - 1.07, c + 1.07, .04, 5.05, 7.86, MET); pane(f, c - .99, c - .04, .06, 5.13, 7.78, GL[k % 3]); pane(f, c + .04, c + .99, .06, 5.13, 7.78, GL[k % 3]); flat(f, c - .07, c + .07, .05, 7.86, 9.7, MET);
        if (k) { flat(f, k * p - .04, k * p + .04, .03, 1, 9.7, JNT); }
        if (hid) continue;
        if (i === 0) { flat(f, c - 1.75, c + 1.75, .05, .2, 4.1, DARK); pane(f, c - 1.65, c + 1.65, .07, .25, 4, SHOP); flat(f, c - .06, c + .06, .1, .2, 4.1, MET); }
        else { flat(f, c - 1.07, c + 1.07, .05, .95, 4.2, MET); pane(f, c - .99, c + .99, .07, 1.05, 4.1, k % 4 ? GL[0] : SHOP); flat(f, c - .05, c + .05, .09, 1, 4.2, MET); bar(f, k * p - (k ? .32 : 0), k * p + .32, 0, .3, 0, 9.7, ST3); }
      }
    });

    /* ================= the two low wings, spreading toward the plaza ================= */
    [[[-89.9, -.7], [-89.9, -15.6], [-87.2, -18.3], [-58, -11.3], [-58, -.7]], [[-30, -.7], [-30, -11.3], [1.9, -18], [1.8, -.7]]].forEach(function (w) {
      var q = ringOf(w), n = q.length, j; R.walls(q, 0, 6.15, ST, 0, 0, true); R.asRoof(function () { R.cap(q, [], 6.3, ROOF); });
      for (j = 0; j < n - 1; j++) { var f = fc(q[j], q[j + 1]), m = Math.max(1, Math.round(f.l / 4.2)), p = f.l / m, k;
        bar(f, -.3, f.l + .3, -.4, .5, 6.12, 6.55, MET, true);
        for (k = 0; k <= m; k++) { var a = Math.max(0, k * p - .5), b = Math.min(f.l, k * p + .5); bar(f, a, b, 0, .3, 0, 2.35, GRAN); bar(f, a, b, 0, .28, 2.35, 5.3, ST3); flat(f, a, b, .32, 2.35, 2.47, WHITE); }
        if (f.l > 4) for (k = 0; k < m; k++) { var c = (k + .5) * p, h = p / 2 - .62; flat(f, c - h - .1, c + h + .1, .03, .7, 4.35, MET); pane(f, c - h, c + h, .05, .8, 4.25, k % 3 ? SHOP : GL[0]); [2, 3.2].forEach(function (y) { flat(f, c - h, c + h, .08, y - .04, y + .04, MET); }); flat(f, c - .05, c + .05, .08, .8, 4.25, MET); flat(f, c - h - .1, c + h + .1, .04, 0, .7, GRAN); }
      }
    });

    /* ================= the arcade: square pillars on a curve, dark granite below, louvred shades between them, lamps ================= */
    var CU = -44.05, RA = 66, CV = -15.3 - RA;
    function arc(a, r) { return g(CU + Math.sin(a) * (RA + r), CV + Math.cos(a) * (RA + r)); }
    function pillar(p, a) { var s = 1.08; R.box(p[0], p[1], 0, s + .12, s + .12, .3, -a, GRAN2); R.box(p[0], p[1], .3, s, s, 2.05, -a, GRAN); R.box(p[0], p[1], 2.35, s + .08, s + .08, .12, -a, WHITE); R.box(p[0], p[1], 2.47, s - .02, s - .02, 3.08, -a, ST3);
      [0, 1].forEach(function (q) { var t = -a + (q ? Math.PI / 2 : -Math.PI / 2), x = Math.cos(t), y = Math.sin(t); R.box(p[0] + x * .66, p[1] + y * .66, 3.35, .2, .2, .55, -a, LAMP); }); }
    [-1, 1].forEach(function (sg) {
      var st = 4.15 / RA, a0 = 2.1 / RA, k, N = 13, dep = [3.6, 3.6, 3.6, 3.6, 3.6, 4, 4.6, 5.2, 5.8, 6.4, 7.2, 7.9, 8.4];
      for (k = 0; k < N; k++) { var a = sg * (a0 + k * st); pillar(arc(a, 0), a); if (k > 8) pillar(arc(a, dep[k]), a);
        if (k === N - 1) continue; var b = sg * (a0 + (k + 1) * st), m0 = a + sg * .011, m1 = b - sg * .011, d0 = dep[k], d1 = dep[k + 1], far = k > 7 ? .7 : 0;
        var q = [arc(m0, -1.7).concat(4.4), arc(m1, -1.7).concat(4.4), arc(m1, d1 + far).concat(4.1), arc(m0, d0 + far).concat(4.1)];
        FP(q, LOUV, { down: true }); FP(q, LOUV, { toward: [0, 0, 1] }); for (var e = 0; e < 4; e++) R.member(q[e], q[(e + 1) % 4], .14, .3, WHITE); }
      var A = arc(sg * (a0 + 12 * st), 0), B = arc(sg * (a0 + 12 * st), 8.4); R.member(A.concat(4.2), B.concat(4.2), .2, .34, WHITE);
    });
    /* the paved floor under the arcade, up to the walls */
    (function () { var o = [], i, n = 24, a1 = 52.5 / RA; for (i = 0; i <= n; i++) o.push(arc(-a1 + 2 * a1 * i / n, -2.3)); [[2.6, -17], [-30, -10.8], [-30, -.6], [-58, -.6], [-58, -10.8], [-88, -17.8]].forEach(function (p) { o.push(g(p[0], p[1])); }); R.cap(K.orient(o, true), [], .12, PAVE); })();
    /* three flagpoles by the west end of the plaza, as photographed */
    [[-90.7, -38.6, 6.4], [-89.8, -40.4, 7.4], [-88.6, -41.9, 6.4]].forEach(function (q) { var p = g(q[0], q[1]); R.pipe(p.concat(0), p.concat(q[2]), .07, MET2); });

    var r = R.finish();
    r.masks = [K.offset(ringOf([[-89.9, -15.6], [-87.2, -18.3], [-58, -11.3], [-58, -.7], [-30, -.5], [-30, -11.3], [1.9, -18], [1.7, 5], [18.9, 5.8], [19.3, 28], [2.7, 28.1], [2.6, 49.4], [-14.8, 45.8], [-58.8, 44.8], [-89.9, 48.6]]), -.3)];
    if (/[?&]lmstats=(1|nlvhall)/.test(location.search)) console.log('LMSTATS L-nlv-city-hall ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
