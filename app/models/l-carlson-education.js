/* Landmark: William D. Carlson Education Building, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv5-a.md (2026-12-22).
   - Outline: OpenStreetMap way 27989863, metres round lng -115.14025, lat 36.10916 (x east, y north); corrected where the photographs show more.
   - Floors: 3, opened 1972 (UNLV, unlv.edu/maps/ceb, read 2026-12-22). No height is published.
   - Heights: MEASURED BY US on two UNLV photographs whose cameras were worked out together: scooped cornice 11.45 to 13.6 m, name block 14.1 m,
     stair block 16.6 m, floors 4.4 m. Likely error 1 m.
   - Look: UNLV's pictures from the north-east (air and ground), UNLV's air picture of the North Mall (west ends, from 500 m), and one
     visitor's picture of the east end.
   In no picture: the west wing's south side (plain) and the east wing's long south side (carried on from its north side; only its ends are seen). */
(function () {
'use strict';
VDMModels.define('L-carlson-education', {
  name: 'William D. Carlson Education Building, UNLV',
  category: 'Non-Tourism',
  lng: -115.14025, lat: 36.10916,
  clear: 0, rot: 0,
  note: 'Outline: OpenStreetMap way 27989863. Three floors, opened 1972: UNLV. Heights measured by us on UNLV photographs (cornice 13.6 m, stair block 16.6 m, ' +
    'give or take 1 m). Look: photographs of the north, east and west ends. The west wing\'s south side is plain: no picture shows it.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#cfcac0', glass: '#1f2a3a', coat: .4, light: '#ffe2b4' } });
    var W = R.L.paint('#d3d0c8', .025), JT = R.L.paint('#a5a199', .01), SH = R.L.paint('#c9c6be', .02), SOF = R.L.paint('#b9b5ab', .02), WELL = R.L.paint('#77736b', .01), GL = R.L.paint('#1b1f25', .02), BR = R.L.paint('#2c2723', .02), FR = R.L.paint('#8d8a83', .02),
      ROOF = R.L.concrete(.005, '#aaa69d'), CAPL = R.L.paint('#c9c6bf', .02), DK = R.L.paint('#26282a', .01), SCOOP = R.L.paint('#d0cdc5', .02),
      LIT = R.facade('glass', { H: 20, lit: .8, albedo: '#2a2a2a', coat: .2, light: '#ffe0ae' });
    var C = .99839, S = .05669, F = 13.6, TIP = 2.65, BAY = 6.38;
    function X(u, v) { return [u * C - v * S, u * S + v * C]; }                              // the building's own axes: u along the wings, v across
    /* a wall line from A to B in u, v with the outside on the right hand; at(s, o): s metres along, o metres out */
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), a = (B[0] - A[0]) / l, b = (B[1] - A[1]) / l; return { l: l, a: a, b: b, at: function (s, o) { o = o || 0; return X(A[0] + a * s + b * o, A[1] + b * s - a * o); }, out: [b * C + a * S, b * S - a * C, 0], along: [a * C - b * S, a * S + b * C, 0] }; }
    function wl(n, s0, s1, o, y0, y1, L) { var k = y0 < 4 ? Math.max(1, Math.ceil((s1 - s0) / 8)) : 1, p = []; for (var i = 0; i <= k; i++) p.push(n.at(s0 + (s1 - s0) * i / k, o)); R.walls(p, y0, y1, L, 0, s0, true); }
    function flat(n, s0, s1, o0, o1, y, L, dn) { R.cap([n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)], [], y, L, dn); }
    function neg(d) { return [-d[0], -d[1], 0]; }
    var PAIR = [3.15, 4.25, 7.5, 8.6, 11.8, 12.95];                                          // the grooves cast in the concrete, a pair at each floor
    function grooves(n, s0, s1, o, y0, y1) { PAIR.forEach(function (y) { if (y > y0 + .2 && y < y1 - .2) wl(n, s0, s1, o + .02, y - .035, y + .035, JT); }); }
    /* the cornice: out from the wall in a quarter scoop (measured), foot at 11.45, tip at 13.6 */
    var PR = [[-.5, 11.42], [.35, 11.42], [.9, 11.45], [1.4, 11.65], [1.83, 12], [2.18, 12.45], [2.42, 12.95], [2.57, 13.3], [TIP, F]];
    function scoop(n, s0, s1) { R.surface(function (a, t) { var i = Math.min(PR.length - 2, Math.floor(t * (PR.length - 1))), f = t * (PR.length - 1) - i, o = PR[i][0] + (PR[i + 1][0] - PR[i][0]) * f, h = PR[i][1] + (PR[i + 1][1] - PR[i][1]) * f, q = n.at(s0 + (s1 - s0) * a, o); return [q[0], q[1], h]; }, 1, PR.length - 1, SCOOP, { from: n.at((s0 + s1) / 2, -.5).concat([14]) }); }
    /* a fin standing out from the wall: low ones stop at 9.6 m, tall ones run up under the scoop to its tip */
    function fin(n, s, tall) {
      var t = .17, o1 = tall ? 2.6 : 2.35, top = tall ? F : 9.6, pts = [[n.at(s, -.4), 0], [n.at(s, o1), 0], [n.at(s, o1), top]];
      if (tall) for (var i = PR.length - 2; i >= 0; i--) pts.push([n.at(s, PR[i][0]), PR[i][1]]); else pts.push([n.at(s, -.4), top]);
      function sh(d) { return pts.map(function (p) { return [[p[0][0] + n.along[0] * d, p[0][1] + n.along[1] * d], p[1]]; }); }
      R.facePoly(sh(t), W, { toward: n.along }); R.facePoly(sh(-t), W, { toward: neg(n.along) }); wl(n, s - t, s + t, o1, 0, top, W); if (!tall) flat(n, s - t, s + t, -.4, o1, top, W);
    }
    /* one bay between two fins: glass at the ground, a leaning panel, a band of glass, a parapet beam, four windows between small piers */
    function bay(n, s0, s1, blind) {
      var m = s1 - s0, i, s, g;
      wl(n, s0, s1, .3, 0, .7, W); flat(n, s0, s1, 0, .3, .7, W); wl(n, s0, s1, 0, .7, 3.2, BR); for (i = 1; i < 4; i++) wl(n, s0 + m * i / 4 - .04, s0 + m * i / 4 + .04, .04, .7, 3.2, FR); if (R.rand() < .45) { i = Math.floor(R.rand() * 4); wl(n, s0 + m * i / 4 + .06, s0 + m * (i + 1) / 4 - .06, .03, .75, 3, LIT); }
      flat(n, s0, s1, 0, 2.08, 3.12, SOF, true); wl(n, s0, s1, 2.08, 3.12, 3.27, W);
      R.facePoly([[n.at(s0, 2.08), 3.27], [n.at(s1, 2.08), 3.27], [n.at(s1, .45), 5.35], [n.at(s0, .45), 5.35]], W, { toward: [n.out[0], n.out[1], .8] });
      for (i = 1; i < 4; i++) { s = s0 + m * i / 4; R.facePoly([[n.at(s - .03, 2.1), 3.28], [n.at(s + .03, 2.1), 3.28], [n.at(s + .03, .47), 5.36], [n.at(s - .03, .47), 5.36]], JT, { toward: [n.out[0], n.out[1], .8] }); }
      wl(n, s0, s1, .45, 5.35, 5.7, W); flat(n, s0, s1, 0, .45, 5.7, W); wl(n, s0, s1, 0, 5.7, 7.2, GL); wl(n, s0 + m / 2 - .06, s0 + m / 2 + .06, .05, 5.7, 7.2, FR); if (R.rand() < .3) { i = R.rand() < .5 ? 0 : 1; wl(n, s0 + m * i / 2 + .08, s0 + m * (i + 1) / 2 - .08, .03, 5.75, 7.15, LIT); }
      wl(n, s0, s1, .02, 7.2, 7.5, SH); flat(n, s0, s1, 0, 2.15, 7.5, SOF, true); wl(n, s0, s1, 2.15, 7.5, 8.65, W); wl(n, s0 + m / 2 - .03, s0 + m / 2 + .03, 2.17, 7.5, 8.65, JT); flat(n, s0, s1, 0, 2.15, 8.65, SH);
      wl(n, s0, s1, 0, 8.65, 9.15, W); wl(n, s0, s1, -.05, 9.15, 10.85, GL); wl(n, s0, s1, 0, 10.85, 11.45, SH);
      for (i = 0; i <= 4; i++) { s = s0 + m * i / 4; g = [n.at(s - .27, .5), n.at(s + .27, .5), n.at(s + .27, -.05), n.at(s - .27, -.05)]; R.walls([g[3], g[0], g[1], g[2]], 8.65, 11.45, W, 0, 0, true); if (i < 4 && R.rand() < .16) wl(n, s + .3, s + m / 4 - .3, -.02, 9.2, 10.8, LIT); }
    }
    /* a solid with rounded corners: ring of [u, v, radius] */
    function rnd(p) { var o = [], n = p.length; p.forEach(function (q, i) { var r = q[2] || 0; if (!r) { o.push([q[0], q[1]]); return; } var a = p[(i + n - 1) % n], b = p[(i + 1) % n], la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]), A = [q[0] + (a[0] - q[0]) / la * r, q[1] + (a[1] - q[1]) / la * r], B = [q[0] + (b[0] - q[0]) / lb * r, q[1] + (b[1] - q[1]) / lb * r];
      for (var k = 0; k <= 5; k++) { var t = k / 5; t = t * t * (3 - 2 * t) * .5 + t * .5; var w = .82; var x0 = (1 - t) * (1 - t), x1 = 2 * t * (1 - t) * w, x2 = t * t, d = x0 + x1 + x2; o.push([(A[0] * x0 + q[0] * x1 + B[0] * x2) / d, (A[1] * x0 + q[1] * x1 + B[1] * x2) / d]); } }); return o.map(function (q) { return X(q[0], q[1]); }); }
    function block(p, y0, top, gr) { var r = rnd(p); R.walls(r, y0, top, W); var o = K.offset(r, -.02), inn = K.offset(r, .3); gr.forEach(function (y) { R.walls(o, y - .035, y + .035, JT); }); R.band(r, inn, top, top, CAPL); R.walls(inn.slice().reverse(), top - .6, top, W); R.cap(inn, [], top - .6, ROOF); if (y0 > .5) R.cap(r, [], y0, SOF, true); }
    /* the flat end of a roof: its face is the scoop's own outline at both sides (or at one) */
    function roofEnd(A, B, o, both0, both1) { var n = line(A, B), pts = [], i; if (both0) for (i = PR.length - 1; i >= 1; i--) pts.push([n.at(-PR[i][0], o), PR[i][1]]); else pts.push([n.at(0, o), F], [n.at(0, o), 11.42]); if (both1) for (i = 1; i < PR.length; i++) pts.push([n.at(n.l + PR[i][0], o), PR[i][1]]); else pts.push([n.at(n.l, o), 11.42], [n.at(n.l, o), F]); R.facePoly(pts, W, { toward: n.out }); }
    function roofTop(p) { var r = p.map(function (q) { return X(q[0], q[1]); }), inn = K.offset(r, .35); R.band(r, inn, F, F, CAPL); R.walls(inn.slice().reverse(), F - .5, F, W); R.cap(inn, [], F - .5, ROOF); }

    /* ================= the east wing: scoops on both long sides, the same end elevation at the east and at the west ================= */
    var N = -1.1 - TIP, So = -22.3 + TIP, E = 63.1, We = -12.6, OV = 2.65;                      // the window planes; the roof stands out OV at the ends
    function run(A, B, fins, s0, s1, tall) { var n = line(A, B); for (var i = 0; i < fins.length; i++) { fin(n, fins[i], tall.indexOf(i) >= 0); if (i < fins.length - 1) bay(n, fins[i] + .17, fins[i + 1] - .17); } return n; }
    var i, n, f = [];
    n = line([E, N], [We, N]); f = []; for (i = 0; i <= 8; i++) f.push(.2 + BAY * (i + 1)); run([E, N], [We, N], f, 0, 0, [0]); bay(n, .55, f[0] - .17); scoop(n, -OV, E + 2); wl(n, f[8] + .17, n.l, 0, 0, 11.45, W);
    n = line([We, So], [E, So]); f = []; for (i = 8; i >= 0; i--) f.push(n.l - .2 - BAY * (i + 1)); run([We, So], [E, So], f, 0, 0, [8]); bay(n, f[8] + .17, n.l - .55); scoop(n, -OV, n.l + OV); wl(n, 0, f[0] - .17, 0, 0, 11.45, W); grooves(n, 0, f[0] - .17, 0, 0, 11.4);
    // the two ends: solid corners, two bays between three low fins, the flat white roof edge standing out above
    [[[E, So], [E, N]], [[We, N], [We, So]]].forEach(function (q) {
      var n = line(q[0], q[1]), l = n.l, c = l / 2, e = 2.02;
      [[-e, c - BAY - .17], [c + BAY + .17, l + e]].forEach(function (s) { wl(n, s[0], s[1], .55, 0, 11.45, W); grooves(n, s[0], s[1], .55, 0, 11.45); });
      [[-e, -1], [l + e, 1]].forEach(function (s) { var A = n.at(s[0], .55), B = n.at(s[0], -.35), r = s[1] > 0 ? [A, B] : [B, A]; R.walls(r, 0, 11.6, W, 0, 0, true); var A2 = n.at(s[0] - s[1] * 2.1, -.35), r2 = s[1] > 0 ? [B, A2] : [A2, B]; R.walls(r2, 0, 11.6, W, 0, 0, true); });
      [c - BAY, c, c + BAY].forEach(function (s) { fin(n, s, false); }); bay(n, c - BAY + .17, c - .17); bay(n, c + .17, c + BAY - .17);
      roofEnd(q[0], q[1], OV, true, true); flat(n, -1, l + 1, 0, OV, 11.43, SOF, true); wl(n, c - .03, c + .03, OV + .02, 11.45, F, JT); wl(n, -1.2, l + 1.2, OV + .03, 11.6, 11.66, JT);
    });
    roofTop([[We - OV, So - TIP], [E + OV, So - TIP], [E + OV, N + TIP], [We - OV, N + TIP]]);
    // the white house on its roof, its south side sloping, one dark window to the west (UNLV's air picture of 2020; how far it runs east is assumed)
    (function () { var a = -13, b = -4.8, n = -4.8, m = -14.4, e = -18, y = F - .5, t = 17.4, r = [X(a, m), X(b, m), X(b, n), X(a, n)]; wl(line([b, n], [a, n]), 0, b - a, 0, y, t, W); R.cap(r, [], t, CAPL);
      [a, b].forEach(function (u) { R.facePoly([[X(u, n), y], [X(u, e), y], [X(u, m), t], [X(u, n), t]], W, { toward: [u === a ? -1 : 1, 0, 0] }); });
      R.facePoly([[X(a, e), y], [X(b, e), y], [X(b, m), t], [X(a, m), t]], W, { toward: [0, -1, .8] }); wl(line([a, n], [a, m]), 6.9, 8.6, .03, 14.5, 16.1, DK); })();
    // the solid stair block on its south side: blank, as far as the air picture shows
    block([[-8.4, -18.6], [-8.4, -31.6, .8], [1.4, -31.6, .8], [1.4, -18.6]], 0, 16.6, PAIR);

    /* ================= the west wing: the scoop and its fins on the north, solid ends ================= */
    var WN = 29.7, WS = 5.4, W0 = -65.3, W1 = 3.9;
    n = line([W1 - 7.2, WN], [W0, WN]); f = []; var wb = (n.l - .17) / 10; for (i = 0; i <= 10; i++) f.push(wb * i); run([W1 - 7.2, WN], [W0, WN], f, 0, 0, [0, 1, 7, 8, 9, 10]);
    scoop(line([W1 - 5.3, WN], [W0, WN]), 0, W1 - 5.3 - W0 + .2); n = line([W1 - 5.3, WS], [W1 - 5.3, WN]);
    (function () { var p = [[n.at(n.l - .1, 0), F], [n.at(n.l - .1, 0), 11.42]]; for (var i = 1; i < PR.length; i++) p.push([n.at(n.l + PR[i][0], 0), PR[i][1]]); R.facePoly(p, W, { toward: n.out }); })();
    n = line([W0 - .2, WN], [W0 - .2, WS]);
    (function () { var p = [[n.at(n.l, 0), 0], [n.at(n.l, 0), F]]; for (var i = PR.length - 1; i >= 1; i--) p.push([n.at(-PR[i][0], 0), PR[i][1]]); p.push([n.at(-.3, 0), 0]); R.facePoly(p, W, { toward: n.out }); })(); grooves(n, 0, n.l, 0, 0, F);
    wl(n, n.l / 2 - .03, n.l / 2 + .03, .02, 0, F, JT);
    n = line([W0 - .2, WS], [-6.2, WS]); wl(n, 0, n.l, 0, 0, F, W); grooves(n, 0, n.l, 0, 0, F); for (i = 1; i < 9; i++) wl(n, n.l * i / 9 - .03, n.l * i / 9 + .03, .02, 0, F, JT);   // the south side: in no picture
    roofTop([[W0 - .2, WS], [-1.4, WS], [-1.4, WN + TIP], [W0 - .2, WN + TIP]]);
    // the name block at the north-east corner, and its recess beside the first fin
    block([[-3.3, 20], [W1, 20], [W1, WN, .85], [-3.3, WN]], 0, 14.1, PAIR);
    // the link between the wings, set back, with the way through at its foot
    block([[-6.2, -4], [1.2, -4], [1.2, 9], [-6.2, 9]], 0, 14.05, PAIR); n = line([1.2, -1], [1.2, 9]); wl(n, 1.5, 7.5, .03, .05, 2.6, DK); n = line([-6.2, 5], [-6.2, -3]); wl(n, .8, 5, .03, .05, 2.6, DK);

    /* ================= the stair block: a white slab with a tall opening, the flights seen through it ================= */
    (function () {
      var U = 5.85, B = 0, v0 = 8.4, v1 = 20.3, T = 16.6, H = 2.3, n = line([U, v0], [U, v1]), a = 6.9, b = 10.15, y0 = 4.6, y1 = 15, r = .85, k, m;
      wl(n, 0, a, 0, H, T, W); wl(n, b, n.l - r, 0, H, T, W); wl(n, a, b, 0, H, y0, W); wl(n, a, b, 0, y1, T, W);
      var c = rnd([[U, v1 - r], [U, v1, r], [U - r, v1]]).slice(1, -1); R.walls(c, H, T, W, 0, 0, true); var g = line([U - r, v1], [B, v1]); wl(g, 0, g.l, 0, H, T, W); g = line([B, v1], [B, v0]); wl(g, 0, g.l, 0, 0, T, W); g = line([B, v0], [U, v0]); wl(g, 0, g.l, 0, 0, T, W);
      [1, 2, 3, 4, 5].forEach(function (j) { var y = PAIR[j]; wl(n, 0, a, .02, y - .035, y + .035, JT); wl(n, b, n.l - r, .02, y - .035, y + .035, JT); }); wl(n, 0, n.l - r, .02, 15.75, 15.82, JT);
      R.cap([X(B, v0), X(U, v0), X(U, v1 - 7.9), X(B, v1 - 7.9)], [], T, CAPL); R.cap([X(B, v1 - 1.2), X(U, v1 - 1.2)].concat(c, [X(B, v1)]), [], T, CAPL); R.cap([X(B, v1 - 7.9), X(U - .45, v1 - 7.9), X(U - .45, v1 - 1.2), X(B, v1 - 1.2)], [], T - 1.2, ROOF); flat(n, n.l - 7.9, n.l - 1.2, -.45, 0, T, CAPL);
      // inside the opening: the back wall, the two sides, the flights with their toothed undersides, a door at each landing
      wl(n, a - .6, b + .6, -3, y0, T - 1.2, WELL); [[a, 1], [b, -1]].forEach(function (q) { R.walls(q[1] > 0 ? [n.at(q[0], 0), n.at(q[0], -3)] : [n.at(q[0], -3), n.at(q[0], 0)], y0, y1, WELL, 0, 0, true); }); flat(n, a, b, -3, 0, y1, SOF, true); flat(n, a, b, -3, 0, y0, SOF);
      [[12.75, 10.55, 10.95, 9.05], [8.35, 6.15, 6.6, 4.7]].forEach(function (q) { R.facePoly([[n.at(a, -.25), q[1] - .0], [n.at(b, -.25), q[3] + 2.2 + 0], [n.at(b, -.25), q[0]], [n.at(a, -.25), q[2]]], W, { toward: n.out }); });
      [7.2, 11.6].forEach(function (y) { wl(n, a + 1.9, a + 2.9, -2.96, y - 2.1, y, DK); });
      // the ground floor under the slab: dark doors, a pale round pier
      flat(n, 0, n.l, -5, 0, H, SOF, true); wl(n, 0, n.l, -2.2, 0, H, SH); wl(n, 4.4, 8.6, -2.16, .05, 2.2, DK); wl(n, 0, 4, -.02, 0, H, W); g = n.at(4.2, -.9); R.cyl(g[0], g[1], .85, 0, H, 14, W);
    })();

    // low planting at the foot of the north-east corner and the east end (photographs), a few small trees
    [[8.5, 31], [6.4, 34.6], [1, 36.4], [-6, 37], [-14, 36.6], [70.5, -4], [71, -17]].forEach(function (q) { var p = X(q[0], q[1]); R.lathe(p[0], p[1], [[.4, 0], [1.1, .4], [.9, .9], [.05, 1.2]], 7, R.L.leaf('#44552e', .1)); });
    [[10.5, 23, 4.6], [-12, 38.4, 4], [71.5, -7.5, 4.2]].forEach(function (q) { var p = X(q[0], q[1]); R.tree(p[0], p[1], { h: q[2], r: q[2] * .45, color: '#4a5a30' }); });
    var q = X(7.5, 12); R.glow(q[0], q[1], .25, 4, 5, 0, '#ffd8a4', .22);
    var res = R.finish();
    res.masks = [[[-65.6, 5.5], [-6.4, 5.5], [-6.4, -1], [-15.2, -1], [-15.2, -21.6], [-8.4, -21.8], [-8.4, -31.6], [1.4, -31.6], [1.4, -22.2], [65.7, -22.2], [65.7, -1.2], [5.8, -1.2], [5.8, 20.3], [3.9, 31.4], [-65.6, 32.2]].map(function (p) { return X(p[0], p[1]); })];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-carlson-education tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
