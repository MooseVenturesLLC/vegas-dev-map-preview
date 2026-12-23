/* Landmark: Paul B. Sogg Architecture Building, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv4-d.md (2026-12-22).
   - Outline: OpenStreetMap way 27904757 (u east, v north, metres, round lng -115.13868765, lat 36.1022461). Where the photograph from the air shows
     more than the outline (the tower, its canopy, the low court wall), those are placed by a camera fitted to that photograph.
   - Floors: 2, opened 1997 (UNLV, unlv.edu/maps/arc, read 2026-12-22). No height is published.
   - Heights: ESTIMATED BY US from that fitted camera: white walls 11.6 m, the "ARC" block 10.2 m, its low part 8.7 m, block-stone wing 9.1 m, tower
     13.5 m, low wing 7 m, give or take 1 m.
   - Look, south and west: UNLV (one photograph from the air, from the south-west). Look, entrance on the west side: UNLV (two from the ground).
   In no picture: the east and north sides, the low wing's south face, most of the roof's plant: plain. */
(function () {
'use strict';
VDMModels.define('L-architecture', {
  name: 'Paul B. Sogg Architecture Building, UNLV',
  category: 'Non-Tourism',
  lng: -115.13868765, lat: 36.1022461,
  clear: 3, rot: 0,
  note: 'Outline: OpenStreetMap way 27904757. Two floors, opened 1997: UNLV. Heights estimated by us from a photograph (walls about 12 m, tower about 13.5 m, ' +
    'give or take 1 m). Look: UNLV photographs of the south and west sides and the entrance. The east and north sides are plain: no picture shows them.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#cfcac0', glass: '#1f2a3a', coat: .4, light: '#ffe2b4' } });
    var STUC = R.L.paint('#b3b1ac', .02), SJ = R.L.paint('#84817b', .01), CONC = R.L.paint('#92918e', .02), CJ = R.L.paint('#5f5e5c', .01), BLK = R.L.stoneBlock('#5d5a56'), BJ = R.L.paint('#55514c', .01),
      GALV = R.L.paint('#a3a9aa', .04), WHT = R.L.paint('#c2c1bd', .03), SHADE = R.L.paint('#8b9096', .02), DARK = R.L.paint('#1f2226', .01), FR = R.L.paint('#9aa0a4', .02), DOOR = R.L.paint('#b9bbba', .02),
      ROOF = R.L.concrete(.005, '#9c9992'), CAPL = R.L.paint('#8f9092', .03), CREAM = R.L.paint('#cfc7b2', .02), SOF = R.L.paint('#a8a49b', .06, '#ffd9a4');
    function gl(lit, alb) { return R.facade('glass', { H: 40, fb: 2, lit: lit, albedo: alb, coat: .3, light: '#ffe0ae' }); }
    var GL = gl(.12, '#1a212c'), LOB = gl(.45, '#232c38'), i, s, y;

    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + ux * s + uy * (o || 0), A[1] + uy * s - ux * (o || 0)]; } }; }
    /* a wall from A to B (outside on the right hand) with windows set back in it. holes: [from, to, y0, y1, look, mullion spacing, [rail heights]] */
    function wall(A, B, y0, y1, L, holes, dep) {
      var n = line(A, B), l = n.l, at = n.at, D = dep || .25; holes = holes || [];
      var xs = [0, l], ys = [y0, y1]; holes.forEach(function (h) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); }); for (var q = 8; q < l; q += 8) xs.push(q);
      function srt(v) { return v.sort(function (p, q) { return p - q; }).filter(function (p, i, z) { return !i || p - z[i - 1] > .01; }); } xs = srt(xs); ys = srt(ys);
      for (var j = 0; j < ys.length - 1; j++) for (var i = 0; i < xs.length - 1; i++) { var mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2;
        if (!holes.some(function (h) { return mx > h[0] && mx < h[1] && my > h[2] && my < h[3]; })) R.walls([at(xs[i]), at(xs[i + 1])], ys[j], ys[j + 1], L, 0, xs[i], true); }
      holes.forEach(function (h) { var p = at(h[0]), q = at(h[1]), p2 = at(h[0], -D), q2 = at(h[1], -D), k, s;
        R.walls([p2, q2], h[2], h[3], h[4] || GL, h[2] - 3.5, h[0], true); R.cap([p, q, q2, p2], [], h[2], L); R.cap([p, q, q2, p2], [], h[3], L, true); R.walls([p, p2], h[2], h[3], L, 0, 0, true); R.walls([q2, q], h[2], h[3], L, 0, 0, true);
        var m = h[5] ? Math.max(1, Math.round((h[1] - h[0]) / h[5])) : 1; for (k = 1; k < m; k++) { s = h[0] + (h[1] - h[0]) * k / m; R.walls([at(s - .05, -D + .06), at(s + .05, -D + .06)], h[2], h[3], FR, 0, 0, true); }
        (h[6] || []).forEach(function (y) { R.walls([at(h[0], -D + .05), at(h[1], -D + .05)], y - .05, y + .05, FR, 0, 0, true); }); });
    }
    function strip(A, B, s0, s1, y0, y1, L, o) { var n = line(A, B), k = Math.max(1, Math.ceil((s1 - s0) / 9)), g = []; for (var i = 0; i <= k; i++) g.push(n.at(s0 + (s1 - s0) * i / k, o || .03)); R.walls(g, y0, y1, L, 0, s0, true); }
    function bar(A, B, s0, s1, o0, o1, y0, y1, L, T, noB) { var n = line(A, B), g = [n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)]; R.walls(g, y0, y1, L); R.cap(g, [], y1, T || L); if (!noB) R.cap(g, [], y0, L, true); }
    function rows(A, B, ys, L) { var l = line(A, B).l; ys.forEach(function (y) { strip(A, B, 0, l, y - .035, y + .035, L); }); }
    function cols(A, B, y0, y1, ss, L) { ss.forEach(function (s) { strip(A, B, s - .035, s + .035, y0, y1, L); }); }
    function roof(r, top, drop, inL, capL) { var inn = K.offset(r, .3); R.band(r, inn, top, top, capL || WHT); R.walls(inn.slice().reverse(), top - drop, top, inL || STUC); R.cap(inn, [], top - drop, ROOF); }
    function box(u0, u1, v0, v1, y0, y1, L, T) { R.box((u0 + u1) / 2, (v0 + v1) / 2, y0, u1 - u0, v1 - v0, y1 - y0, 0, L, T || L); }
    /* a perforated metal wedge standing out from the wall beside a slot window: wide at the top, narrow at the foot */
    function wedge(A, B, s, y0, y1, w0, w1) { var n = line(A, B), a = n.at(s, 0), b1 = n.at(s, w1), b0 = n.at(s, w0), t = n.at(1, 0), d = [(t[0] - A[0]), (t[1] - A[1]), 0], q = [[a, y0], [b0, y0], [b1, y1], [a, y1]];
      R.facePoly(q, SHADE, { toward: d }); R.facePoly(q, SHADE, { toward: [-d[0], -d[1], 0] }); }

    /* ================= the white main volume: west wall, south wall ================= */
    var H = 11.6, W0 = [-20.4, 15.7], W1 = [-19, -11.9], W2 = [-17.5, -38.7], W3 = [-16.2, -60.3], S0 = W3, S1 = [4.6, -59.1], S2 = [31, -57.6];
    wall(W0, W1, 0, H, STUC, [[0, 6.6, .1, 7.3, LOB, 1.35, [3.6]]], .3); cols(W0, W1, 7.3, H, [6, 13.3, 21.1], SJ);
    wall(W1, W2, 8, H, STUC); cols(W1, W2, 8, H, [5, 12.5, 18.2], SJ);
    wall(W2, W3, 0, H, STUC, [[.3, 1.75, 2.6, 10.3, GL, .72, [9.2]], [12.8, 13.5, 1.1, 7.8, GL]]); rows(W2, W3, [4.55], SJ); cols(W2, W3, 0, H, [4.1, 9.05, 16.2], SJ);
    [5.95, 7.55].forEach(function (y) { bar(W2, W3, .25, 2.5, 0, .7, y - .05, y + .05, GALV); }); wedge(W2, W3, 13.6, 1.1, 7.8, .25, .95); bar(W2, W3, 12.6, 13.9, 0, 1, 7.8, 7.88, GALV); bar(W2, W3, 12.6, 13.9, 0, .8, 4.45, 4.53, GALV);
    wall(S0, S1, 0, H, STUC, [[5, 5.65, .9, 8, GL], [13, 16, 5.3, 7.5, GL, .9], [13.4, 20.2, .05, 2.8, LOB, 1.1]], .5); wall(S1, S2, 6, H, STUC); rows(S0, S1, [4.55], SJ); cols(S0, S1, 0, H, [2.4, 8.7, 17], SJ); cols(S1, S2, 7, H, [4.6, 12, 19.4], SJ);
    wedge(S0, S1, 5.75, .9, 8, .2, 1.1); bar(S0, S1, 4.9, 6.1, 0, 1.2, 8, 8.08, GALV); bar(S0, S1, 4.9, 6.1, 0, .8, 4.45, 4.53, GALV);
    // the balcony, the box pushed out beside it with its two hanging shades, the flat awning over both
    bar(S0, S1, 12.4, 16, 0, 1.85, 3.5, 3.75, STUC); bar(S0, S1, 12.4, 16, 1.7, 1.85, 3.5, 5.55, STUC); bar(S0, S1, 12.4, 12.55, 0, 1.75, 3.5, 5.55, STUC);
    var P0 = line(S0, S1).at(16, 1.85), P1 = line(S0, S1).at(20.8, 1.85); wall(P0, P1, 3, 7.9, STUC, [[1.4, 2.1, 4.9, 6.9, GL], [3.3, 4, 4.9, 6.9, GL]], .2); wall(line(S0, S1).at(16, 0), P0, 3, 6.9, STUC); R.cap([line(S0, S1).at(16, 0), P0, P1, S1], [], 3, STUC, true);
    [2.2, 4.1].forEach(function (s) { var n = line(P0, P1), a = n.at(s, .02), b = n.at(s, .95), q = [[a, 4.6], [b, 6.95], [a, 6.95]]; R.facePoly(q, SHADE, { toward: [1, 0, 0] }); R.facePoly(q, SHADE, { toward: [-1, 0, 0] }); bar(P0, P1, s - 1, s + .05, 0, .95, 6.95, 7, GALV); });
    bar(S0, S1, 12.2, 22.4, 0, 2.7, 7.95, 8.25, SHADE, WHT);
    [13.5, 15.1, 16.7, 18.3].forEach(function (s) { strip(S0, S1, s, s + .95, .05, 2.3, DOOR, -.44); strip(S0, S1, s + .1, s + .85, .25, 2.15, DARK, -.41); });
    // the east and north of it: in no picture
    var E1 = [28.4, -8]; wall(S2, E1, 0, H, STUC); wall([28.4, -8], [21.2, -8], 0, H, STUC); wall([21.2, -8], [20.8, -3.3], 0, H, STUC); wall([20.8, -3.3], [10.4, -3.6], 0, H, STUC); wall([10.4, -3.6], [10.3, .6], 0, H, STUC); wall([10.3, .6], [18.4, 10.3], 0, H, STUC); wall([18.4, 10.3], [3.5, 23.7], 0, H, STUC);
    roof([W0, W1, W2, W3, S1, S2, E1, [21.2, -8], [20.8, -3.3], [10.4, -3.6], [10.3, .6], [18.4, 10.3], [3.5, 23.7], [-14.5, 23.7], [-14.5, 15.7]], H, 1.1);
    // on its roof: the second white parapet and the long cream air units (seen over the west wall)
    wall([-9.5, 19], [-9, -7.5], 10.5, 12.3, STUC); wall([-9, -7.5], [8, -7.5], 10.5, 12.3, STUC); wall([8, -7.5], [8, 19], 10.5, 12.3, STUC); wall([8, 19], [-9.5, 19], 10.5, 12.3, STUC); R.cap([[-9.5, 19], [-9, -7.5], [8, -7.5], [8, 19]], [], 12, ROOF);
    box(-9, -5.8, -25, -9.5, 10.7, 12.5, CREAM); box(-9, -5.4, -35, -27.5, 10.7, 12.6, CREAM); box(-8.6, -5, -52.7, -37.5, 10.7, 12.7, CREAM); box(-9.5, -8.6, -31, -29.6, 10.7, 12.2, CREAM); [[-9.02, -22], [-9.02, -17], [-9.02, -12]].forEach(function (q) { R.walls([[q[0], q[1] + .9], [q[0], q[1] - .9]], 11, 12.3, SJ, 0, 0, true); });
    [[-3, -14], [-3, -17]].forEach(function (q) { R.cyl(q[0], q[1], .22, 10.5, 13.6, 7, WHT); });

    /* ================= the low wing of grey block at the south-east ================= */
    var g0 = [4.6, -61.2], g1 = [5.1, -67.1], g2 = [31.5, -65.5], GH = 7; wall([4.6, -59.2], g1, 0, GH, BLK); wall(g1, g2, 0, GH, BLK); wall(g2, [31, -57.6], 0, GH, BLK); R.cap([[4.6, -59.2], g1, g2, [31, -57.6]], [], GH - .3, ROOF); bar([4.6, -59.2], g1, 0, 7.9, -.3, .02, GH - .05, GH + .05, CAPL);

    /* ================= the "ARC" block: grey concrete panels ================= */
    var A0 = [-29.6, -39.4], A1 = [-17.6, -38.7], A2 = [-30.1, -32.7], A3 = [-31.5, -13], A4 = [-19, -12], AH = 10.2, AL = 8.7;
    wall(A0, A1, 0, AH, CONC, [[1.4, 2.4, 5.9, 7.35], [3.6, 4.6, 5.9, 7.35], [5.8, 6.8, 5.9, 7.35]], .3); [1.1, 3.35, 5.6].forEach(function (s) { bar(A0, A1, s, s + 2.2, 0, .75, 6.85, 6.93, WHT); });
    rows(A0, A1, [2.6, 4.4, 5.8], CJ); strip(A0, A1, 0, 1, 7.36, 7.43, CJ); strip(A0, A1, 7.2, 12, 7.36, 7.43, CJ); cols(A0, A1, 0, AH, [2.7, 5.2, 7.1, 8, 10.6], CJ);
    wall(A2, A0, 0, AH, CONC, [[3.6, 4.4, 1, 2.85, DARK], [1.3, 2.1, 1, 2.85, DARK]], .12); wall([-19, -32], A2, 8, AH, CONC); rows(A2, A0, [4.2, 5.9], CJ); strip(A2, A0, 5.1, 6.7, 2.6, 2.67, CJ); strip(A2, A0, 5.1, 6.7, 7.33, 7.4, CJ); cols(A2, A0, 0, AH, [2.75, 5.1], CJ);
    roof([A0, A1, [-18, -32], A2], AH, .5, CONC); box(-27.5, -19.5, -36.8, -34, 9.7, 10.65, WHT);
    // its lower part runs north under three metal hoods with windows looking south
    wall(A3, A2, 0, AL, CONC, [[14.9, 15.7, .9, 2.85, DARK], [16.5, 17.3, .9, 2.85, DARK], [12.6, 13.4, .9, 2.85, DARK], [10.2, 11, .9, 2.85, DARK], [7.8, 8.6, .9, 2.85, DARK]], .12); wall([-25.5, -12.5], A3, 0, AL, CONC); wall(A4, [-25.5, -12.5], 0, AL, CONC); rows(A3, A2, [4.2, 6.7], CJ); cols(A3, A2, 0, AL, [3, 6, 9, 12, 15, 18], CJ);
    roof([A3, A2, [-18.3, -32], A4], AL, .25, CONC, CONC);
    function wu(v) { return -30.1 - (v + 32.7) * 1.4 / 19.7; }
    [[-30.2, 5.1, 10.2], [-23.2, 5.1, 10.1], [-16, 5.1, 10.1]].forEach(function (h) {
      var v0 = h[0], v1 = v0 + 1.9, u0 = wu(v0) - .85, u1 = -22.4, y1 = h[2], yb = h[1], q = function (u, y) { return [[u, v0], y]; };
      R.facePoly([q(u0, yb + .5), q(wu(v0), yb), q(wu(v0), y1), q(u0 + .25, y1)], WHT, { toward: [0, -1, 0] }); R.facePoly([q(wu(v0), AL - .3), q(u1, AL - .3), q(u1, y1), q(wu(v0), y1)], WHT, { toward: [0, -1, 0] });
      R.walls([[u0 + .3, v0 - .03], [wu(v0) + .05, v0 - .03]], yb + .8, y1 - .3, GL, yb - 2.7, 0, true); R.walls([[wu(v0) + .05, v0 - .03], [u1 - .2, v0 - .03]], AL + .1, y1 - .3, GL, 5.2, 0, true); for (var k = 0; k < 6; k++) { var x = wu(v0) + .1 + (u1 - .2 - wu(v0) - .1) * k / 5; R.walls([[x - .05, v0 - .07], [x + .05, v0 - .07]], k ? AL + .1 : yb + .8, y1 - .3, WHT, 0, 0, true); } [6.6, 7.7, 8.8].forEach(function (y) { R.walls([[u0 + .3, v0 - .07], [wu(v0) + .1, v0 - .07]], y - .04, y + .04, WHT, 0, 0, true); });
      // the hood's bright metal back, bulging a little, its underside and top
      R.surface(function (a, t) { var yy = yb + (y1 - yb) * t; return [u0 + .25 * t + .5 * Math.pow(1 - t, 3) - .12 * Math.sin(Math.PI * t), v1 + (v0 - v1) * a, yy]; }, 1, 6, GALV, { from: [-20, v0 + 1, 8] });
      R.facePoly([[[u0 + .5, v0], yb], [[wu(v0), v0], yb], [[wu(v1), v1], yb], [[u0 + .5, v1], yb]], GALV, { down: true }); R.facePoly([[[u0 + .5, v1], yb], [[wu(v1), v1], yb], [[u1, v1], AL], [[u1, v1], y1], [[u0 + .25, v1], y1]], WHT, { toward: [0, 1, 0] });
      R.cap([[u0 + .1, v0 - .15], [u1, v0 - .15], [u1, v1], [u0 + .1, v1]], [], y1 + .02, WHT); R.walls([[u0 + .1, v0 - .15], [u1, v0 - .15]], y1 - .22, y1 + .02, WHT, 0, 0, true);
    });
    // the raised flat roof between the hoods and the main wall, a band of windows under it
    var C0 = [-22.4, -12.6], C1 = [-21, -29.6], C2 = [-18, -29.6], C3 = [-19, -12.6]; wall(C0, C1, AL - .3, 9.8, CONC, [[.5, 16.4, 8.95, 9.65, GL, 1.6]], .15); wall(C1, C2, AL - .3, 9.8, CONC, [[.3, 2.6, 8.95, 9.65, GL, 1.1]], .15); wall(C3, C0, AL - .3, 9.8, CONC); var cr = [[-22.9, -12.2], [-21.5, -30.1], [-18, -30.1], [-19, -12.2]]; R.walls(cr, 9.8, 10.1, WHT); R.cap(cr, [], 10.1, WHT);

    /* ================= the tower, the canopy and the low court wall beside it ================= */
    var TH = 13.5, t = [[-20.4, 21.45], [-26.9, 19.3], [-23.3, 15.7], [-20.4, 15.7]]; for (i = 0; i < 4; i++) wall(t[i], t[(i + 1) % 4], i === 3 ? 7 : 0, TH, BLK); wall([-14.5, 23.4], t[0], 0, 7.3, BLK); roof(t, TH, .5, BLK, CAPL);
    var cw = [[-25.2, 17.6], [-34.2, 7.4], [-31, 4.2]]; wall(cw[0], cw[1], 0, 3.2, BLK, [[2.2, 4, .05, 2.3, DARK]], .15); wall(cw[1], cw[2], 0, 3.2, BLK); wall([-34, 7.6], [-25, 17.8], 0, 3.2, BLK); R.band(cw, [[-24.9, 17.4], [-33.8, 7.4], [-30.8, 4.5]], 3.2, 3.2, CAPL); wall([-30.7, 4.5], [-33.8, 7.4], 0, 3.2, BLK); wall([-33.8, 7.4], [-24.9, 17.4], 0, 3.2, BLK);
    var ca = [[-31.2, 7.6], [-24.8, 4.6], [-19.8, 13.4], [-20.3, 15.6], [-23.4, 15.6]]; R.walls(ca, 3.75, 4, GALV); R.cap(ca, [], 4, WHT); R.cap(ca, [], 3.75, SHADE, true); R.member([-30.6, 7.4, 3.75], [-29.8, 6.4, 0], .14, .14, FR); R.member([-24.9, 5, 3.75], [-24.6, 5.4, 0], .14, .14, FR);

    /* ================= the entrance: the white band over the recess, the thin canopy, the glass and doors ================= */
    var b0 = [-21.8, 39.4], b1 = [-21.3, 21.1], in0 = [-14.5, 30.2], in1 = [-14.5, 23.4];
    wall(b0, b1, 7.3, 11.2, STUC); wall(b1, [-18, 22.2], 7.3, 11.2, STUC); wall([-14.5, 39.4], b0, 9, 11.2, STUC); R.cap([b0, b1, in1, in0, [-14.5, 39.4]], [], 7.3, SOF, true); R.cap([b0, b1, [-14.5, 21], [-3, 24], [-3, 39.4]], [], 11, ROOF); R.band([b0, b1], [[-21.5, 39.4], [-21, 21.1]], 11.2, 11.2, WHT);
    wall(in0, in1, 0, 7.3, BLK, [[.2, 6.6, .05, 4.1, LOB, 1.28, [2.5, 3.3]], [.2, 6.6, 5.3, 6.9, LOB, 1.28]], .2); [2.8, 4.5].forEach(function (s) { strip(in0, in1, s, s + 1.6, .05, 2.4, DOOR, -.12); strip(in0, in1, s + .12, s + .74, .3, 2.25, DARK, -.09); strip(in0, in1, s + .86, s + 1.48, .3, 2.25, DARK, -.09); });
    var ec = [[-24.6, 38.4], [-25.6, 20.6], [-14.7, 24], [-14.7, 30.2]]; R.walls(ec, 4.35, 4.55, GALV); R.cap(ec, [], 4.55, SHADE); R.cap(ec, [], 4.35, SHADE, true); R.member([-23.6, 37.6, 4.1], [-24.4, 21, 4.1], .22, .42, GALV);

    /* ================= the wing of grey block north of the entrance: tall slots ================= */
    var n0 = [-14.5, 30.2], n1 = [-21.7, 36.8], n2 = [-28, 42.6], n3 = [-21.9, 48.9], n4 = [-22.1, 60.4], NH = 9.1;
    wall(n2, n0, 0, NH, BLK, [[1.3, 2.2, .1, 6.6, GL, 0, [2.9]]], .3); wall(n3, n2, 0, NH, BLK, [[6.4, 7.4, .1, 6.6, GL, 0, [2.9]], [4, 5, .1, 6.6, GL, 0, [2.9]], [1.6, 2.6, .1, 6.6, GL, 0, [2.9]]], .3);
    var nr = [n4, [-17.8, 60.5], [-18, 66.8], [-8.7, 67.1], [-8.5, 64.8], [-3.3, 60], [16.3, 61.2], [17.2, 48.3], [20.9, 48.5], [21.5, 40.2], [17.6, 39.9], [17.8, 33.3], [-1.5, 32.1], [-.8, 23.4]], ny = nr.slice().reverse();  // north and east: in no picture
    wall(n4, n3, 0, NH, BLK); for (i = 0; i < ny.length - 1; i++) wall(ny[i], ny[i + 1], 0, NH, BLK); 
    roof([n2, n1, n0, [-14.5, 26], [-1, 26]].concat(ny.slice(1), [n3]), NH, .5, BLK, CAPL); wall([-.8, 23.7], [-14.5, 23.7], 8.6, H, STUC);
    // the raised roof behind the entrance: dark glass to the west under a thin sloping plate
    box(-14, -3, 12.5, 60, 8.6, 12.3, STUC, ROOF); R.walls([[-14.05, 59.6], [-14.05, 39]], 9.2, 12.2, GL, 5.7, 0, true); for (s = 40.6; s < 59; s += 1.6) R.walls([[-14.1, s + .05], [-14.1, s - .05]], 9.2, 12.2, FR, 0, 0, true);
    var sl = [[-16, 10.5], [-1.5, 10.5], [-1.5, 62], [-16, 62]]; R.walls(sl, 12.3, 12.6, GALV); R.cap(sl, [], 12.6, WHT); R.cap(sl, [], 12.3, SHADE, true);

    // the three trees that stand against the west and south-west walls in the photograph
    [[-20.2, -48.3, 13.5, 3.7, '#4a5638'], [-20, -54.8, 10.8, 3.5, '#465235'], [-32.2, -50.6, 7.6, 4, '#566336']].forEach(function (q) {   // leaning limbs, uneven clumps of leaf
      var t0 = R.rand() * 6.28, LF = R.L.leaf(q[4], .1), BK = R.L.paint('#4a3f34', .01), h = q[2], r = q[3];
      for (var j = 0; j < 6; j++) { var a = t0 + j * 1.05 + R.rand() * .5, d = r * (j ? .45 + .2 * R.rand() : .1), cr = r * (.4 + .16 * R.rand()), x1 = q[0] + d * Math.cos(a), y1 = q[1] + d * Math.sin(a), hc = h * (j ? .5 + .26 * R.rand() : .82), hh = h * (.15 + .06 * R.rand());
        if (x1 > -20.2 + cr * .4 && q[0] > -21) x1 = -20.4 - cr * .4;
        R.member([q[0], q[1], .05], [x1, y1, hc], .16, .16, BK); R.lathe(x1, y1, [[cr * .35, hc - hh], [cr, hc - hh * .25], [cr * .86, hc + hh * .45], [.05, hc + hh]], 7, LF, R.rand() * 6.28); } });

    R.glow(-18, 27, .4, 5, 5, 0, '#ffd29a', .3); R.glow(1, -62, .4, 4, 2.4, 0, '#ffd29a', .26);
    var res = R.finish();
    res.masks = [K.offset([[16.3, 61.2], [17.2, 48.3], [20.9, 48.5], [21.5, 40.2], [17.6, 39.9], [17.8, 33.3], [-1.5, 32.1], [-.8, 23.4], [3.5, 23.7], [18.4, 10.3], [10.3, .6], [10.4, -3.6], [20.8, -3.3], [21.2, -8], [27.8, -7.8], [31.5, -65.5], [5.1, -67.1], [4.6, -61.4], [-16.2, -60.3], [-17.5, -38.7], [-29.6, -39.4], [-31.5, -13], [-25.5, -12.5], [-19, -11.9], [-19.7, 4.4], [-31, 4.2], [-34.2, 7.4], [-26.9, 19.3], [-21.3, 21.1], [-21.7, 36.8], [-28, 42.6], [-21.9, 48.9], [-22.1, 60.4], [-17.8, 60.5], [-18, 66.8], [-8.7, 67.1], [-8.5, 64.8], [-3.3, 60]].reverse(), -.8),
      // the planted bed at the south-west corner: the photograph shows only the three trees drawn above
      [[-34, -59.5], [-16.6, -59.5], [-17.9, -39.6], [-34, -40.4]]];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-architecture tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
