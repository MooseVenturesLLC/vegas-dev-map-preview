/* Landmark: the control tower of Harry Reid International Airport, with the brown building at its foot.
   Sources, every figure and its error: models/notes-zip-w28.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Height 352 feet (107 m): the English Wikipedia article on the airport, read 2026-12-23.
   - Shape, steps and colors of the west and north sides: one photograph from the Terminal 3 roof, measured by us to about half a meter.
   - Color of the shaft, tan and not gray: Wikimedia Commons photograph of 17 April 2014, compared by the lead on 2026-12-23.
   - Assumed: the south and east sides repeat the west side of the shaft; the brown building's south and east walls are plain where no picture shows them.
   Heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-airport-tower', {
  name: 'Harry Reid Airport: control tower',
  category: 'Transportation',
  lng: -115.141593, lat: 36.084944,
  clear: 0, rot: 0,
  note: 'The 352-foot tower and the brown building at its foot, after one photograph from the roof of Terminal 3, measured by us to about half a meter. ' +
    'Assumed: the sides the photograph does not show. Outline is open map data.',
  build: function (K, info) {
    var G = -2, H = .7, i;
    var R = K.begin(info, { color: '#ffedd0', material: { stone: '#8f8272', glass: '#28363a', coat: .3, light: '#ffe6c4' } });
    var P = R.L.paint, SHAFT = P('#98795f', .02), RIBC = P('#a08168', .02), FOOT = P('#79593f', .02), FOOTR = P('#805f45', .02), HEAD = P('#8a807a', .02), HEAD2 = P('#847a74', .02), PALE = P('#a5a298', .02), LINE = P('#4c4640', .01), PANE = P('#20393a', .03), CAB = P('#182022', .03),
      WALL = P('#7b5c45', .02), WALL2 = P('#745640', .02), TOP = P('#a09a8c', .02), DARK = P('#3a2c26', .01), BAR = P('#a89c86', .02), BAY = P('#2f2f2b', .03), ROOF = R.L.roof(.4, 0, 1, 1), RAIL = P('#6d6a64', .01), LIT = P('#a08a62', .35, '#ffdca6');
    function wall(r, z0, z1, L) { R.walls(r, z0 + (z0 > G ? H : 0), z1 + H, L, 0); }
    function strip(a, z0, z1, L) { R.walls(a, z0 + H, z1 + H, L, 0, 0, true); }
    function sheet(r, z, L) { K.triangulate(r, []).forEach(function (t) { R.asRoof(function () { R.facePoly(t.map(function (p) { return [p, z + H]; }), L, { toward: [0, 0, 1] }); }); }); }
    function box(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
    // a side from a to b as seen from outside, a on the viewer's left: u runs right, n outward
    function F(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, f = function (u, n) { return [a[0] + dx * u + dy * n, a[1] + dy * u - dx * n]; }; f.L = l; f.o = [dy, -dx, 0]; f.t = [dx, dy, 0]; return f; }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    // a face given by [u, z, n] points
    function poly(f, pts, L, to) { R.facePoly(pts.map(function (p) { return [f(p[0], p[2]), p[1] + H]; }), L, { toward: to || f.o }); }

    /* the shaft: a square with cut corners, two upright ribs on every side that flare out under the head */
    var A = 5.55, C = 3.7, core = [[A, -C], [A, C], [C, A], [-C, A], [-A, C], [-A, -C], [-C, -A], [C, -A]], low = K.offset(core, -.25);
    wall(low, G, 24.2, FOOT); R.asRoof(function () { R.band(low, core, 24.2 + H, 24.2 + H, FOOTR); }); wall(core, 24.2, 30.4, FOOT); wall(core, 30.4, 74, SHAFT);
    [[[-A, 9], [-A, -9]], [[9, A], [-9, A]], [[A, -9], [A, 9]], [[-9, -A], [9, -A]]].forEach(function (s) { var f = F(s[0], s[1]);
      [-2.2, 2.2].forEach(function (c) { var a = 9 + c - .42, b = 9 + c + .42, pr = [[G - H, 1.2, FOOTR], [24.2, 1.2, FOOTR], [24.2, .9, FOOTR], [30.4, .9, RIBC], [62, .9, RIBC], [67, 1.15, RIBC], [71, 1.65, RIBC], [74.5, 2.35, RIBC], [77.5, 3, RIBC]], k;
        for (k = 0; k < pr.length - 1; k++) { var p = pr[k], q = pr[k + 1], L = p[2]; if (p[0] === q[0]) { poly(f, [[a, p[0], q[1]], [b, p[0], q[1]], [b, p[0], p[1]], [a, p[0], p[1]]], L, [0, 0, 1]); continue; }
          poly(f, [[a, p[0], p[1]], [b, p[0], p[1]], [b, q[0], q[1]], [a, q[0], q[1]]], L);
          poly(f, [[a, p[0], 0], [a, p[0], p[1]], [a, q[0], q[1]], [a, q[0], 0]], L, [-f.t[0], -f.t[1], 0]); poly(f, [[b, p[0], 0], [b, p[0], p[1]], [b, q[0], q[1]], [b, q[0], 0]], L, f.t); } }); });

    /* the head: sixteen sides, widest near the top */
    function gon(r) { return K.circle(0, 0, r, 16); }
    function cone(r0, z0, r1, z1, L, up) { var a = gon(r0), b = gon(r1), k, m; for (k = 0; k < 16; k++) { m = (k + 1) % 16; var pts = [[a[k], z0 + H], [a[m], z0 + H], [b[m], z1 + H], [b[k], z1 + H]], d = [a[k][0] + a[m][0], a[k][1] + a[m][1], (r0 - r1) * 12 / Math.max(.05, Math.abs(z1 - z0))]; if (up) R.asRoof(function () { R.facePoly(pts, L, { toward: [0, 0, 1] }); }); else R.facePoly(pts, L, { toward: d }); } }
    cone(5.9, 73.2, 8, 78, PALE); cone(8.05, 78, 8.25, 80.2, HEAD2); cone(8.15, 80.2, 8.2, 80.9, LINE); cone(8.35, 80.9, 10.1, 94.6, HEAD); cone(8.2, 80.9, 8.35, 80.9, LINE); cone(10.3, 94.6, 10.3, 95.3, HEAD2); cone(10.1, 94.6, 10.3, 94.6, LINE);
    cone(10.3, 95.3, 8.75, 97.7, PALE, 1); cone(8.75, 97.7, 8.75, 100.2, HEAD2); cone(8.75, 100.2, 8.3, 100.2, RAIL, 1); cone(8.3, 100.2, 5.6, 101.4, PALE, 1);
    cone(5.6, 101.4, 6.65, 104.4, CAB); cone(6.65, 104.4, 7.25, 105, HEAD2); cone(7.25, 105, 7.2, 106, HEAD); cone(7.2, 106, 6.5, 106.3, PALE, 1); cone(6.5, 106.3, 6.5, 107.4, HEAD2); sheet(gon(6.5), 107.4, ROOF);
    // the ring of windows, one to a side; the frames of the cab
    for (i = 0; i < 16; i++) (function () { var a = gon(1)[i], b = gon(1)[(i + 1) % 16], at = function (t, z, d) { var r = 8.35 + (z - 80.9) * 1.75 / 13.7 + d; return [[(a[0] + (b[0] - a[0]) * t) * r, (a[1] + (b[1] - a[1]) * t) * r], z + H]; }, m = [a[0] + b[0], a[1] + b[1], 0], j;
      R.facePoly([at(.12, 90, .05), at(.88, 90, .05), at(.88, 92.1, .05), at(.12, 92.1, .05)], i % 7 === 3 ? LIT : PANE, { toward: m });
      for (j = 1; j < 3; j++) { var t = .12 + j * .2533; R.facePoly([at(t - .015, 90, .1), at(t + .015, 90, .1), at(t + .015, 92.1, .1), at(t - .015, 92.1, .1)], HEAD2, { toward: m }); }
      R.member([a[0] * 5.68, a[1] * 5.68, 101.4 + H], [a[0] * 6.73, a[1] * 6.73, 104.4 + H], .16, .16, LINE); })();
    [[0, 0, 4.2], [3.6, -2.4, 2.8], [-4.2, 2.6, 2.2]].forEach(function (p) { R.member([p[0], p[1], 107.4 + H], [p[0], p[1], 107.4 + p[2] + H], .14, .14, RAIL); });

    /* the brown building at the foot, on the map's outline */
    var B = [[-4.5, 37.3], [-33.9, 37.3], [-34.4, 21.9], [-50.3, 21.9], [-50.3, 5.5], [-39.7, 5.5], [-34.4, 4.6], [-34.4, -4.1], [-10.3, -4.1], [-7.4, 9.4], [-7.4, 23.4], [-4.5, 23.8]], r = K.orient(B, true), q = K.offset(r, .4);
    wall(r, G, 20.1, WALL); R.asRoof(function () { R.band(r, q, 20.1 + H, 20.1 + H, TOP); }); R.walls(q.slice().reverse(), 19.3 + H, 20.1 + H, TOP, 0); sheet(q, 19.3, ROOF);
    // the higher box at the north-east end
    var hb = box(-11.5, 24, -4.9, 36.9); wall(hb, 19.3, 24, WALL2); sheet(hb, 24, ROOF);
    // glass bays with slanted tops in cream frames: u a to b, foot zb, knee zk, head zt, standing d out
    function bay(f, a, b, zb, zk, zt, d, n, rows) { var k, u, t = [-f.t[0], -f.t[1], 0];
      on(f, a, b, zb, zk, d, BAY); poly(f, [[a, zk, d], [b, zk, d], [b, zt, 0], [a, zt, 0]], BAY, [f.o[0], f.o[1], .6]);
      poly(f, [[a, zb, 0], [a, zb, d], [a, zk, d], [a, zt, 0]], BAY, t); poly(f, [[b, zb, 0], [b, zb, d], [b, zk, d], [b, zt, 0]], BAY, f.t); if (zb > 3) poly(f, [[a, zb, 0], [b, zb, 0], [b, zb, d], [a, zb, d]], DARK, [0, 0, -1]);
      for (k = 0; k <= n; k++) { u = a + (b - a) * k / n; on(f, u - .09, u + .09, zb, zk, d + .07, BAR); poly(f, [[u - .09, zk, d + .07], [u + .09, zk, d + .07], [u + .09, zt, .07], [u - .09, zt, .07]], BAR, [f.o[0], f.o[1], .6]); }
      for (k = 0; k <= rows; k++) { u = zb + (zk - zb) * k / rows; on(f, a, b, u - .09, u + .09, d + .1, BAR); [[a - .05, t], [b + .05, f.t]].forEach(function (e) { poly(f, [[e[0], u - .09, 0], [e[0], u - .09, d], [e[0], u + .09, d], [e[0], u + .09, 0]], BAR, e[1]); }); }
      [[a - .05, t], [b + .05, f.t]].forEach(function (e) { poly(f, [[e[0], zk, d], [e[0], zk + .2, d], [e[0], zt + .1, 0], [e[0], zt - .1, 0]], BAR, e[1]); });
      poly(f, [[a, (zk + zt) / 2 - .08, d / 2 + .1], [b, (zk + zt) / 2 - .08, d / 2 + .1], [b, (zk + zt) / 2 + .08, d / 2 + .02], [a, (zk + zt) / 2 + .08, d / 2 + .02]], BAR, [f.o[0], f.o[1], .6]); }
    var W1 = F([-34.15, 37.3], [-34.4, 21.9]), W2 = F([-34.4, 4.6], [-34.4, -4.1]), S1 = F([-34.4, -4.1], [-10.3, -4.1]), PW = F([-50.3, 21.9], [-50.3, 5.5]), N1 = F([-4.5, 37.3], [-33.9, 37.3]);
    bay(W1, 1.6, 8, 1, 13.6, 17.4, 2.4, 4, 4); bay(W1, 8.7, 15, 1, 13.6, 17.4, 2.4, 4, 4);
    bay(W2, .5, 4.3, 7, 13.6, 17.2, 2.4, 3, 3); bay(W2, 4.8, 8.6, 7, 13.6, 17.2, 2.4, 3, 3); bay(S1, .1, 6.4, 7, 13.6, 17.2, 2.4, 4, 3);
    on(W2, .3, 8.6, G, 6.9, .05, DARK);
    // the blank block toward the west with its two downpipes
    [4.7, 12].forEach(function (u) { on(PW, u - .12, u + .12, G, 18.2, .08, DARK); on(PW, u - .4, u + .4, 18, 19, .14, DARK); });
    // three dark window bands on the north side
    [[2.6, 6.8], [8.6, 11.9], [14.4, 17.9]].forEach(function (z, k) { on(N1, 7.5, 29, z[0], z[1], .05, DARK); on(N1, 5.4, 6.3, z[0], z[1], .05, DARK); for (i = 0; i < 12; i++) { var u = 8.6 + i * 1.7; on(N1, u, u + .7, z[0] + 1.1, z[1] - .9, .1, (i * 5 + k * 3) % 13 === 4 ? LIT : BAY); } });
    var res = R.finish();
    res.masks = [[[-6.8, -6.3], [5.5, -6.3], [5.5, 6.7], [-6.8, 6.7]], [[-31.4, 11.0], [-18.4, 11.0], [-18.4, 25.2], [-31.4, 25.2]], [[-37.2, 11.0], [-24.2, 11.0], [-24.2, 23.1], [-37.2, 23.1]]];
    res.plants = [K.offset(r, -3)];
    return res;
  }
});
})();
