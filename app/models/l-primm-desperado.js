/* Landmark: Desperado, the yellow roller coaster of Buffalo Bill's, Primm (89019). Not a project: no dot, no card.
   Drawn after photographs (models/notes-zip-w29-b.md). The height of the top, 64 m, is the published one; the other heights are measured against it.
   Only the stretches a photograph shows are drawn, plus plain joins named in the notes. Where the track was out of sight it is left out, never guessed:
   the ride inside the house and the tunnel after the first drop.
   Meters from the zero point: x east, y north, h up. */
(function () {
'use strict';
VDMModels.define('L-primm-desperado', {
  name: 'Desperado roller coaster',
  category: 'Tourism',
  lng: -115.3845, lat: 35.6150,
  clear: 0, rot: 0,
  note: 'The coaster as photographed, closed since February 2020. Top at 64 m as published. Across the line of sight of the main photograph its course is good to about 3 m, along it to about 20 to 30 m. Stretches no photograph shows are left out.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b0aca2', glass: '#2a2c31', coat: .3, light: '#ffd9a0' } });
    var P = R.L.paint, i, k;
    var YEL = P('#c4a74a', .01), TIE = P('#a8924a', .01), TIES = R.L.lattice('#a8924a', .01, 1.6), STEEL = P('#7d5a4d', .01), COL = P('#8a6c5e', .01);
    /* the lift out of the house, the top, the first drop into the ground */
    var LIFT = [[-4.9, 9.8, 19.7], [14.4, -25.6, 37], [28.2, -51.2, 49.6], [42.4, -77.2, 62.2], [45.3, -82.5, 63.9], [47.3, -86.3, 63.5], [49.6, -90.4, 61], [52.3, -95.3, 56.2], [54.7, -99.9, 50.5], [56.4, -102.9, 46], [58.6, -107.1, 39.1], [64, -117.6, 18.7], [69.2, -127.5, -1.2]];
    /* the second hill: out of the ground, up, round, down behind the east tower */
    var HILL = [[49, -186, -1.2], [53, -195, 4.1], [58, -206.4, 11.7], [62, -211, 17.5], [66, -215.6, 24.2], [70, -218.9, 30.3], [75, -221.7, 35.9], [79, -223.2, 39.9], [83, -222.7, 42.7], [87, -220.3, 45.6], [91, -217.2, 46.7], [96, -213.9, 44.9], [101, -211.3, 41.4], [106, -208.2, 36.8], [112, -203.9, 30.2], [117, -200.5, 26.2], [123, -195.1, 22.1], [128, -187.7, 18], [132, -180.5, 14.6], [134, -172.9, 13.7]];
    /* from behind the east tower: two dips, the south turn, the way back over the tram line, the spiral, along the west front, round the rock */
    var RUN = [[142, -160.4, 33.5], [136, -172.6, 32.4], [130, -183.9, 31.4], [124, -193.6, 29.2], [118, -201.7, 26.2], [113, -206.8, 21.7], [109, -211.6, 15.7], [105, -215, 10.6], [101, -218.1, 8], [97, -221.2, 9.7], [94, -224.2, 13.9], [90, -227.3, 20.4], [86, -230.4, 26.5], [82, -233.7, 28.5], [78, -236.7, 26.1], [74, -239.6, 20.9], [71, -241.7, 16.6], [67, -244.2, 12.4], [63, -246.9, 11], [59, -249, 12.7], [54, -251.4, 16], [47, -254, 20.1], [38, -256.5, 23.7], [28, -258.6, 25.6], [18, -260.8, 24.2], [8, -263.9, 19.3], [1, -264.7, 15.2], [-9, -262.8, 16.4], [-20, -260.3, 18.7], [-32, -257.5, 21.1], [-44, -254.8, 22.6], [-57, -252.3, 23.2], [-71, -249.6, 22.7], [-85, -247, 21.4], [-100, -244.3, 19.5], [-114, -241.5, 17.4], [-127, -238.6, 15.7], [-138, -236.1, 14.5], [-146, -233, 14.3], [-147, -229.3, 14.9], [-143, -223, 15.6], [-137, -214, 16.4], [-131, -205, 17.6], [-127, -197, 18.4], [-124, -189.1, 19.1], [-122, -180.7, 20.5], [-121, -174, 21.6], [-121, -169.7, 22.5], [-121, -165.4, 23.7], [-121, -161, 24.4], [-121, -156.7, 24.2], [-122, -152.6, 23.9], [-125, -149.6, 23.5], [-129, -148.3, 23.2], [-134, -149.1, 22.6], [-139, -151.4, 21.9], [-142, -155.2, 21.1], [-142, -158.8, 20.2], [-140, -161.4, 19.3], [-135, -161.8, 18.2], [-129, -160.5, 17.3], [-124, -157.9, 16.4], [-121, -153, 15.3], [-119, -147.3, 14.2], [-118, -141.8, 13.4], [-117, -134.8, 12.5], [-116, -127.8, 11.4], [-115, -120, 10], [-114.5, -95, 8.4], [-114, -70.8, 7.6], [-114, -65, 8.8], [-114, -58, 10], [-114, -53.4, 10.5], [-115, -49.2, 10.8], [-117, -45.4, 10.5], [-122, -39, 9.9], [-133, -32.5, 9.1], [-143, -28, 8.5], [-154, -24.2, 7.6], [-166, -20.5, 5.8], [-178, -13.5, 4.4], [-187, -1, 3.1], [-191, 14, 2.4], [-191.5, 30, 2.1]];
    /* the turn that joins the two behind the east tower: that they are one track is certain, this course of it is ASSUMED (no photograph shows it) */
    var JOIN = [[133.5, -161, 15.6], [130.5, -149, 20], [128.5, -138, 25], [130.5, -127.5, 29.5], [137.5, -121.5, 32.6], [145.5, -123.5, 34.3], [149.5, -132, 34.9], [148.5, -146, 34.5]];
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function nrm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    /* a smooth line through the points, cut into pieces of about `step` meters */
    function curve(q, step) {
      var o = [], n = q.length;
      for (var j = 0; j < n - 1; j++) {
        var a = q[Math.max(0, j - 1)], b = q[j], c = q[j + 1], d = q[Math.min(n - 1, j + 2)], l = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]), m = Math.max(1, Math.round(l / step));
        var ta = Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])) || 1, tb = Math.sqrt(l) || 1, tc = Math.sqrt(Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2])) || 1;
        for (var s = 0; s < m; s++) { var t = s / m, t2 = t * t, t3 = t2 * t, p = [];
          for (var x = 0; x < 3; x++) { var m1 = j ? tb * ((b[x] - a[x]) / ta - (c[x] - a[x]) / (ta + tb) + (c[x] - b[x]) / tb) : c[x] - b[x], m2 = j < n - 2 ? tb * ((c[x] - b[x]) / tb - (d[x] - b[x]) / (tb + tc) + (d[x] - c[x]) / tc) : c[x] - b[x];
            p.push((2 * t3 - 3 * t2 + 1) * b[x] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[x] + (t3 - t2) * m2); }
          o.push(p); }
      }
      o.push(q[n - 1]); return o;
    }
    var HW = .8;                                                                                     // half the width of the track
    var M = R.M, run0 = 0;
    function band(a, b, c, d) {                                                                      // a, b across the track at one end, d, c at the other; both faces
      var u = nrm(sub(d, a)), v = nrm(sub(b, a)), n = nrm(cross(v, u)), l = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
      [1, -1].forEach(function (e) { var N = [n[0] * e, n[2] * e, -n[1] * e], V = function (p, x, y) { return M.v(p[0], p[2], p[1], N[0], N[1], N[2], x, y, TIES); };
        M.quad(V(a, run0, 0), V(b, run0, 1.6), V(c, run0 + l, 1.6), V(d, run0 + l, 0), N[0], N[1], N[2]); });
      run0 += l;
    }
    function track(line, box) {
      var n = line.length, A = [], B = [];
      for (var j = 0; j < n; j++) {
        var a = line[Math.max(0, j - 1)], c = line[Math.min(n - 1, j + 1)], T = nrm(sub(c, a)), r = nrm(cross(T, [0, 0, 1])), up = cross(r, T), bank = 0;
        // the track leans into its turns, as the photographs show
        if (j > 1 && j < n - 2) { var u = sub(line[j], line[j - 2]), v = sub(line[j + 2], line[j]), lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]); if (lu > .5 && lv > .5) { var sn = (u[0] * v[1] - u[1] * v[0]) / (lu * lv); bank = Math.max(-.95, Math.min(.95, 24 * Math.asin(Math.max(-1, Math.min(1, sn))) / ((lu + lv) / 2))) * Math.min(1, Math.hypot(T[0], T[1]) * 1.4); } }
        var cb = Math.cos(bank), sb = Math.sin(bank), s = [r[0] * cb + up[0] * sb, r[1] * cb + up[1] * sb, r[2] * cb + up[2] * sb];
        A.push([line[j][0] - s[0] * HW, line[j][1] - s[1] * HW, line[j][2] - s[2] * HW]); B.push([line[j][0] + s[0] * HW, line[j][1] + s[1] * HW, line[j][2] + s[2] * HW]);
      }
      for (j = 0; j < n - 1; j++) {
        [A, B].forEach(function (E) { R.pipe(E[j], E[j + 1], .2, YEL, { seg: 3 });
          if (box) R.member([E[j][0], E[j][1], E[j][2] - 1.7], [E[j + 1][0], E[j + 1][1], E[j + 1][2] - 1.7], .3, .3, YEL); });
        if (box) { var w = j % 2 ? 0 : -1.7, z = j % 2 ? -1.7 : 0; [A, B].forEach(function (E) { R.member([E[j][0], E[j][1], E[j][2] + w], [E[j + 1][0], E[j + 1][1], E[j + 1][2] + z], .2, .2, TIE); }); }
        // between the rails: an open band of cross ties, seen from above and from below
        var q = [A[j], B[j], B[j + 1], A[j + 1]].map(function (p) { return [p[0], p[1], p[2] - .12]; }); band(q[0], q[1], q[2], q[3]);
      }
      return line;
    }
    /* supports, kept off the tram line that passes the west tower */
    var TRAM = [[-69, -133.5], [-69, -176.8], [-67.5, -220], [-49.5, -277.7]];
    // and off the drive under the entrance roof, which carries the track there
    function free(x, y) { return !(x > -121 && x < -102 && y > -73 && y < -51) && TRAM.every(function (a, m) { var b = TRAM[m + 1]; if (!b) return true; var dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) > 4.2; }); }
    function post(x, y, z0, z1, w, L) { if (z1 - z0 > .8 && free(x, y)) R.member([x, y, z0], [x, y, z1], w, w, L); }
    function side(line, j) { var a = line[Math.max(0, j - 1)], c = line[Math.min(line.length - 1, j + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [(c[1] - a[1]) / l, -(c[0] - a[0]) / l]; }
    /* a frame of two legs with its bars and one cross */
    function frame(line, j, z0, sp) {
      var p = line[j], s = side(line, j), top = p[2] - .4, a = [p[0] - s[0], p[1] - s[1]], b = [p[0] + s[0], p[1] + s[1]], A = [p[0] - s[0] * sp, p[1] - s[1] * sp], B = [p[0] + s[0] * sp, p[1] + s[1] * sp]; if (!free(A[0], A[1]) || !free(B[0], B[1])) return;
      var at = function (u, v, z) { var t = (z - z0) / (top - z0); return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, z]; };
      R.member([A[0], A[1], z0], [a[0], a[1], top], .4, .4, STEEL); R.member([B[0], B[1], z0], [b[0], b[1], top], .4, .4, STEEL);
      var n = Math.max(1, Math.min(4, Math.round((top - z0) / 11))), h = (top - z0) / n;
      for (var q = 0; q < n; q++) { var lo = z0 + q * h, hi = lo + h; if (hi < top - 1) R.member(at(A, a, hi), at(B, b, hi), .22, .22, STEEL); R.member(at(q % 2 ? A : B, q % 2 ? a : b, lo + .3), at(q % 2 ? B : A, q % 2 ? b : a, hi - .3), .18, .18, STEEL); }
    }
    /* bars between two neighboring frames */
    function tie(line, i0, i1, z) { [-1, 1].forEach(function (e) { var s = side(line, i0), t = side(line, i1), p = line[i0], q = line[i1]; R.member([p[0] + s[0] * e * 1.8, p[1] + s[1] * e * 1.8, z], [q[0] + t[0] * e * 1.8, q[1] + t[1] * e * 1.8, z], .22, .22, STEEL); }); }
    function near(line, x, y) { var m = 0, d = 1e9; line.forEach(function (p, j) { var e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; m = j; } }); return m; }

    var lift = curve(LIFT, 6), way = curve(HILL.concat(JOIN, RUN), 5), h1 = near(way, 134, -172.9), r0 = near(way, 142, -160.4), hill = way.slice(0, h1 + 1), turn = way.slice(h1, r0 + 1), run = way.slice(r0), nl = near(lift, 47.3, -86.3);
    track(lift.slice(0, nl + 1), true); track(lift.slice(nl)); track(way);
    // the lift: three single columns out of the roof, then the frames under the top, where the main photograph has them
    [[.4, 0], [14.4, -25.6], [28.2, -51.2]].forEach(function (q) { var j = near(lift, q[0], q[1]); post(lift[j][0], lift[j][1], 15, lift[j][2] - 1.7, .95, COL); });
    var LF = [[42.4, -77.2], [45.3, -82.5], [49.0, -89.4], [52.1, -95], [54.7, -99.9]].map(function (q) { return near(lift, q[0], q[1]); });
    LF.forEach(function (j) { frame(lift, j, lift[j][1] > -92 ? 15 : -1, 3.2); }); [24, 32, 40, 48, 55].forEach(function (z) { tie(lift, LF[0], LF[1], z); tie(lift, LF[2], LF[3], z); });
    // the second hill: a thick net of frames
    for (i = 4; i < hill.length - 1; i += 2) frame(hill, i, -1, Math.min(4.5, 1.4 + hill[i][2] * .075));
    frame(hill, hill.length - 1, -1, 2.2);
    for (i = 3; i < turn.length - 2; i += 3) frame(turn, i, -1, 2.2);
    // the long way back: frames on the high parts, single columns on the low ones
    var ns = near(run, -127, -238.6), ne = near(run, -121, -157), nw = near(run, -116, -128), last = -9;
    for (i = 0; i < run.length; i++) { var z = run[i][2];
      if (i < ns - 6) { if (i % 4 == 0) frame(run, i, -1, z > 17 ? 2.6 : 1.8); }
      else if (i < near(run, -127, -197)) { if ((i - ns) % 3 == 0) post(run[i][0], run[i][1], -1, z - .3, .95, COL); }
      else if (i < ne) { if (i % 2 == 0) frame(run, i, -1, 2.4); }
      else if (i < nw) { if (i % 2 == 0) frame(run, i, -1, 1.6); }
      else if (i % 4 == 0) post(run[i][0], run[i][1], -1, z - .3, .6, COL); }
    frame(run, run.length - 1, -1, 1.4);
    var r = R.finish();
    r.plants = [LIFT, HILL, RUN].map(function (q) { return null; }).filter(Boolean);
    return r;
  }
});
})();
