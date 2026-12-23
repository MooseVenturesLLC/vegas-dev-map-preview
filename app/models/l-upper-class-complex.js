/* Landmark: Upper Class Complex, UNLV student housing: Hughes Hall, halls B and C, Faiman Hall. Not a project: no dot, no card.
   Sources and every figure: models/notes-unlv5-c.md (2026-12-22).
   - Place and turn of each hall: OpenStreetMap ways 129477689, 129477685, 129477693, 129477679. Stepped outlines: UNLV's own plan of the complex.
   - Floors: 3, opened 1989 (UNLV, unlv.edu/maps/huh, mfh, rhb, rhc, read 2026-12-22). No height is published.
   - Heights: MEASURED BY US on UNLV's air photograph D74864_019, whose camera was worked out from the four outlines (fit 3.6 pixels in 2000):
     halls B, C and Faiman 9.9 m, their ridges 12.8 m; Hughes Hall steps from 8.5 m in the east to 12.1 m in the west, ridges 14.4 and 15 m. Likely error 0.7 m.
   - Halls B, C and Faiman are one design; each photographed side is used on all three (Faiman stands turned half round).
   In no picture: Hughes Hall's whole south side (plain, only the two stair walls of the plan). */
(function () {
'use strict';
VDMModels.define('L-upper-class-complex', {
  name: 'Upper Class Complex, UNLV',
  category: 'Non-Tourism',
  lng: -115.14078, lat: 36.10346,
  clear: 0, rot: 0,
  note: 'Four halls: Hughes, B, C and Faiman. Place: OpenStreetMap. Stepped outlines: UNLV plan of the complex. Three floors, opened 1989: UNLV. Heights measured by us on a ' +
    'UNLV air photograph (9.9 m for three halls, 8.5 to 12.1 m for Hughes Hall, give or take 0.7 m). Look: UNLV photographs. The south side of Hughes Hall is plain: no picture shows it.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#b09a8c', glass: '#2c3a40', coat: .3, light: '#ffe2b4' } });
    var BODY = R.L.paint('#8f7b74', .02), JOI = R.L.paint('#766660', .01), BASE = R.L.paint('#6c4e4a', .02), BAL = R.L.paint('#7c6762', .02), CAPL = R.L.paint('#603c3d', .02), GATE = R.L.paint('#5a4544', .02), GTOP = R.L.paint('#94776a', .02),
      MET = R.L.paint('#645351', .02), RIB = R.L.paint('#524341', .01), BLOCK = R.L.paint('#8a6257', .02), SOF = R.L.paint('#7d6257', .02), REC = R.L.paint('#6c5b56', .02), FR = R.L.paint('#c3c0ba', .02), GL = R.L.paint('#3c474c', .02), GL2 = R.L.paint('#8f9694', .02), DARK = R.L.paint('#2b2526', .01),
      ROOF = R.L.concrete(.005, '#b3ada2'), PAR = R.L.paint('#b8b2a8', .02), AC = R.L.paint('#a9abaa', .02), LIT = R.facade('glass', { H: 13, lit: .8, albedo: '#4a4c48', coat: .2, light: '#ffe0ae' });

    /* a frame for one hall: u along it, v across it, metres from its middle */
    var F;
    function frame(cx, cy, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); F = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; }; F.deg = a; }
    function ring(r) { return r.map(function (p) { return F(p[0], p[1]); }); }
    /* a wall from A to B in hall metres, outside on its right */
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return F(A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)); } }; }
    function v(n, s0, s1, o, y0, y1, L) { R.walls([n.at(s0, o), n.at(s1, o)], y0, y1, L, 0, s0, true); }
    function h(n, s0, s1, o0, o1, y, L, down) { R.cap([n.at(s0, o1), n.at(s1, o1), n.at(s1, o0), n.at(s0, o0)], [], y, L, down); }
    function e(n, s, o0, o1, y0, y1, L, fwd) { R.walls(fwd ? [n.at(s, o1), n.at(s, o0)] : [n.at(s, o0), n.at(s, o1)], y0, y1, L, 0, 0, true); }
    function box(n, s0, s1, o0, o1, y0, y1, L, T, B) { v(n, s0, s1, o1, y0, y1, L); e(n, s0, o0, o1, y0, y1, L); e(n, s1, o0, o1, y0, y1, L, true); if (T) h(n, s0, s1, o0, o1, y1, T); if (B) h(n, s0, s1, o0, o1, y0, B, true); }

    function pane(n, a, b, y0, y1) { v(n, a - .06, b + .06, .03, y0 - .06, y1 + .06, FR); v(n, a, b, .05, y0, y1, R.rand() < .13 ? LIT : R.rand() < .45 ? GL2 : GL); }
    /* four small square windows; t = their top */
    function four(n, a, b, t, one) { var w = .62; [t - .62, t - 1.62].forEach(function (y, i) { if (i && one) return; pane(n, a, a + w, y, y + w); pane(n, b - w, b, y, y + w); }); }
    var BZ = 1.35;
    /* a plain wall: brick-red foot, stucco, fine level joints; split every few metres so it can follow the ground */
    function plain(n, s0, s1, H, js) { var m = Math.max(1, Math.ceil((s1 - s0) / 6)), d = (s1 - s0) / m, i; for (i = 0; i < m; i++) { v(n, s0 + d * i, s0 + d * (i + 1), 0, 0, BZ, BASE); v(n, s0 + d * i, s0 + d * (i + 1), 0, BZ, H, BODY); }
      (js || []).forEach(function (y) { if (y < H - .3) v(n, s0, s1, .015, y - .025, y + .025, JOI); }); }
    /* a long face: groups of windows and columns of deep balconies; tops = window tops, one per floor */
    /* a balcony front with one slanted end (ch = 'a' or 'b'), g = how much bigger than the front itself */
    function front(n, a, b, O, y0, y1, ch, L, T, g) { a -= g; b += g; O += g; var c = Math.min(1, (b - a) * .28), q = ch === 'a' ? [[a, 0], [a + c, O], [b, O], [b, 0]] : [[a, 0], [a, O], [b - c, O], [b, 0]], r = q.map(function (p) { return n.at(p[0], p[1]); }); R.walls(r, y0, y1, L, 0, 0, true); if (y0 > .3 && !T) R.cap(r, [], y0, SOF, true);
      if (T) { var i = (ch === 'a' ? [[a + .2, 0], [a + c + .1, O - .2], [b - .2, O - .2], [b - .2, 0]] : [[a + .2, 0], [a + .2, O - .2], [b - c - .1, O - .2], [b - .2, 0]]).map(function (p) { return n.at(p[0], p[1]); }), f = Math.max(.12, y1 - 1.1); R.band(r, i, y1, y1, T); R.walls(i.slice().reverse(), f, y1, BAL, 0, 0, true); R.cap(i, [], f, REC); } }
    function face(n, H, tops, items, ch) {
      var p = 0, last = tops[tops.length - 1];
      items.forEach(function (q) { if (q[0] !== 'b') { tops.forEach(function (t) { four(n, q[1], q[2], t); }); return; }
        var a = q[1], b = q[2], D = -1.5, O = 1.25, t0 = tops[0] + .3; plain(n, p, a, H, joints(tops)); p = b;
        v(n, a, b, 0, t0, H, BODY); h(n, a, b, D, 0, t0, SOF, true); v(n, a, b, D, 0, t0, REC); e(n, a, D, 0, 0, t0, REC, true); e(n, b, D, 0, 0, t0, REC);
        tops.forEach(function (t, k) { var r = t - 1.6; v(n, a + .5, a + 1.4, D + .03, r - .95, r + 1.1, GL); v(n, a + 1.7, b - .6, D + .03, r, r + 1.1, R.rand() < .3 ? LIT : GL2);
          if (k === tops.length - 1 && r < 2) { front(n, a, b, O, 0, r - .12, ch, BLOCK, null, .06); front(n, a, b, O, r - .12, r, ch, CAPL, CAPL, .12); return; }
          front(n, a, b, O, r - 1.35, r - .12, ch, BAL, null, 0); front(n, a, b, O, r - .12, r, ch, CAPL, CAPL, .05); h(n, a, b, D, 0, r - 1.35, SOF, true); h(n, a, b, D, 0, r - 1.05, SOF);
          (ch === 'a' ? [[.38, .54], [.7, .86]] : [[.14, .3], [.46, .62]]).forEach(function (c) { v(n, a + (b - a) * c[0], a + (b - a) * c[1], O + .02, r - .72, r - .56, DARK); }); }); });
      plain(n, p, n.l, H, joints(tops));
    }
    function joints(t) { return t.map(function (y) { return y + .45; }).concat(t.map(function (y) { return y - 1.75; })); }
    /* a flat roof behind its parapet, r = the roof's outline in hall metres */
    function flat(r, H) { var o = ring(r), i = K.offset(o, .3); R.band(o, i, H, H, PAR); R.walls(i.slice().reverse(), H - .55, H, PAR); R.cap(i, [], H - .5, ROOF); }
    /* a dark red ribbed metal gable whose ridge runs across the hall from v0 to v1; lo and hi = its foot and ridge */
    function gable(u, v0, v1, half, lo, hi, front) {
      var A = F(u, v0), B = F(u, v1), s, i, m = Math.round((v1 - v0) / .75), o = front ? .12 : -.12;
      [-1, 1].forEach(function (d) { var x = half + .12, zl = lo - .12 * (hi - lo) / half; R.facePoly([[A, hi], [B, hi], [F(u + d * x, v1), zl], [F(u + d * x, v0), zl]], MET, { toward: [F(u + d, 0)[0] - F(u, 0)[0], F(u + d, 0)[1] - F(u, 0)[1], 1] });
        for (i = 0; i <= m; i++) { s = v0 + (v1 - v0) * i / m; var P = F(u, s), Q = F(u + d * x, s); R.member([P[0], P[1], hi + .03], [Q[0], Q[1], zl + .03], .07, .07, RIB); } });
      [[v1, 1], [v0, -1]].forEach(function (q) { var nn = [F(0, q[1])[0] - F(0, 0)[0], F(0, q[1])[1] - F(0, 0)[1], 0]; R.facePoly([[F(u - half, q[0]), lo - .6], [F(u + half, q[0]), lo - .6], [F(u + half, q[0]), lo], [F(u, q[0]), hi], [F(u - half, q[0]), lo]], BODY, { toward: nn });
        if (q[1] !== front && front !== 2) return; var c = [], z = lo + (hi - lo) * .42; [[.52, FR, .03], [.42, DARK, .05]].forEach(function (g) { c = []; for (i = 0; i < 12; i++) { var a = i * Math.PI / 6; c.push([F(u + g[0] * Math.cos(a), q[0] + g[2] * q[1]), z + g[0] * Math.sin(a)]); } R.facePoly(c, g[1], { toward: nn }); }); });
    }
    /* the pointed maroon wall that stands before each end: outer face on u = U, dir = +1 east end, -1 west end, back to the hall's wall at W */
    function gate(U, dir, va, vb, ea, ap, W, door) {
      var T = U - dir * .8, m = (va + vb) / 2, n = dir > 0 ? line([U, va], [U, vb]) : line([U, vb], [U, va]), l = n.l, nn = [F(dir, 0)[0] - F(0, 0)[0], F(dir, 0)[1] - F(0, 0)[1], 0], d0 = door ? .9 : 0, d1 = door ? 2.9 : 0;
      if (door) { v(n, 0, d0, 0, 0, 2.6, GATE); v(n, d1, l, 0, 0, 2.6, GATE); v(n, d0, d1, -.8, 0, 2.6, DARK); e(n, d0, -.8, 0, 0, 2.6, GTOP, true); e(n, d1, -.8, 0, 0, 2.6, GTOP); h(n, d0, d1, -.8, 0, 2.6, SOF, true); } else v(n, 0, l, 0, 0, 2.6, GATE);
      function top(u, nx) { R.facePoly([[F(u, va), 2.6], [F(u, vb), 2.6], [F(u, vb), ea], [F(u, m), ap], [F(u, va), ea]], GATE, { toward: nx }); }
      top(U, nn); top(T, [-nn[0], -nn[1], 0]); var bk = dir > 0 ? line([T, vb], [T, va]) : line([T, va], [T, vb]); v(bk, 0, l, 0, 0, 2.6, GATE);
      e(n, 0, -.8, 0, 0, ea, GATE); e(n, l, -.8, 0, 0, ea, GATE, true);
      [[va, m], [vb, m]].forEach(function (q) { R.facePoly([[F(U, q[0]), ea], [F(U, q[1]), ap], [F(T, q[1]), ap], [F(T, q[0]), ea]], GTOP, { toward: [0, 0, 1] }); });
      [[-.62, 0], [.62, 0], [-.62, -.95], [.62, -.95]].forEach(function (q) { v(n, l / 2 + q[0] - .3, l / 2 + q[0] + .3, .02, ap - 2.1 + q[1], ap - 1.5 + q[1], DARK); });
      [[va + .5, ea - 1.2], [vb - .5, ea - 1.2], [vb - .5, 3]].forEach(function (q) { var a = F(T, q[0]), b = F(W, q[0]); R.member([a[0], a[1], q[1]], [b[0], b[1], q[1]], .35, .5, GATE); });
    }
    function unit(u, w, H, long) { var p = F(u, w), q = F(u + 1.7, w - .5); R.box(p[0], p[1], H - .5, 1.3, 1.2, 1, F.deg, AC); R.box(q[0], q[1], H - .5, long || 1.9, .9, .75, F.deg + .3, AC); }

    /* ================= halls B, C and Faiman: one design ================= */
    function hall() {
      var H = 9.9, T = [8.5, 5.7, 2.9], gy = 7.35;
      var n1 = line([-4.9 + 1.3, 6.7], [-23, 6.7]), n2 = line([20.8, 10.5], [3.6, 10.5]), s1 = line([-23.9, -8.5], [-7.2, -8.5]), s2 = line([6, -4.25], [22.6, -4.25]);
      function f(o, L) { return function (k, a, b) { return [k, o - b, o - a]; }; }
      var a = f(-3.6), b = f(20.8);
      face(n1, H, T, [a('w', -6.2, -4.45), a('b', -10.9, -6.85), a('w', -13.2, -11.45), a('w', -15.7, -13.95), a('b', -20.25, -16.2), a('w', -22.6, -20.8)], 'a');
      face(n2, H, T, [b('w', 18.85, 20.5), b('b', 14.8, 18.4), b('w', 12.7, 14.4), b('w', 10.4, 12.1), b('b', 6.3, 9.9), b('w', 4.1, 5.8)], 'a');
      face(s1, H, T, [['w', .5, 2.25], ['b', 2.8, 6.8], ['w', 7.4, 9.1], ['w', 9.7, 11.4], ['b', 12, 16]], 'b');
      face(s2, H, T, [['b', 2.4, 6.1], ['w', 6.8, 8.5], ['w', 9.2, 10.9], ['b', 11.4, 14.6], ['w', 15, 16.4]], 'b');
      // the entrance wall under the gable, with big square windows that step at each floor
      var g = line([3.6, 6.7], [-3.6, 6.7]); plain(g, 0, g.l, H, joints(T)); T.forEach(function (t) { pane(g, 5.45, 6.35, t - .9, t); pane(g, 5.45, 6.35, t - 2.3, t - 1.4); pane(g, 6.75, 7.65, t - 2.3, t - 1.4); });
      // the stair wall and the lintel over the door beside it
      box(line([.9, 9.4], [-1.5, 9.4]), 0, 2.4, -2.7, 0, 0, BZ, BASE); box(line([.9, 9.4], [-1.5, 9.4]), 0, 2.4, -2.7, 0, BZ, 8.7, BODY, PAR); box(line([3.6, 9], [.9, 9]), 0, 2.7, -.6, 0, 2.6, 4.7, BODY, PAR, SOF); R.walls(ring([[.9, 8.4], [3.6, 8.4]]), 2.6, 4.7, BODY, 0, 0, true); v(g, .6, 1.7, .03, .02, 2.15, DARK);
      // ends and returns
      [[[22.6, -4.25], [22.6, 2.4]], [[22.6, 2.4], [20.8, 2.4]], [[20.8, 2.4], [20.8, 10.5]], [[3.6, 10.5], [3.6, 6.7]], [[-23, 6.7], [-23, -3.4]], [[-23, -3.4], [-23.9, -3.4]], [[-23.9, -3.4], [-23.9, -8.5]], [[-7.2, -8.5], [-7.2, -4.25]], [[-7.2, -4.25], [6, -4.25]]].forEach(function (q) { var n = line(q[0], q[1]); plain(n, 0, n.l, H, n.l > 3 ? joints(T) : []); });
      // the low part behind the gable, and the windows over and in it
      [[[-7.2, -10.6], [6, -10.6]], [[6, -10.6], [6, -4.25]], [[-7.2, -4.25], [-7.2, -10.6]]].forEach(function (q) { var n = line(q[0], q[1]); plain(n, 0, n.l, gy, []); if (q[0][0] === -7.2 && q[1][0] === 6) pane(n, 1.6, 2.6, 4.2, 5.2); }); (function () { var n = line([-7.2, -4.25], [6, -4.25]); pane(n, 7.6, 8.5, 7.75, 8.65); pane(n, 9.1, 10, 7.75, 8.65); pane(n, .8, 1.4, 8.3, 8.9); pane(n, .8, 1.4, 7.6, 8.1); unit(-2, -7, gy, 4); })(); flat([[-7.2, -10.6], [6, -10.6], [6, -4.3], [-7.2, -4.3]], gy);
      flat([[-23.9, -8.5], [-7.2, -8.5], [-7.2, -4.25], [22.6, -4.25], [22.6, 2.4], [20.8, 2.4], [20.8, 10.5], [3.6, 10.5], [3.6, 6.7], [-23, 6.7], [-23, -3.4], [-23.9, -3.4]], H);
      gable(-2.3, -4.25, 6.7, 3.1, H, 12.8, 2);
      gate(24.4, 1, 1.9, 8.1, 6.5, 9.6, 20.8, true); gate(-25.6, -1, -3.4, 3, 6.5, 9.6, -23, true);
      [[2.2, 4.6, 2.6], [2.4, 2.4, 3.2], [4.6, .6, 2.4], [2.2, -1.6, 3.4], [12.6, 3.2], [-13.6, -.8]].forEach(function (q) { unit(q[0], q[1], H, q[2]); });
      return ring([[-23.9, -8.5], [-7.2, -8.5], [-7.2, -10.6], [6, -10.6], [6, -4.25], [22.6, -4.25], [22.6, 10.5], [3.6, 10.5], [3.6, 6.7], [-23, 6.7]]);
    }
    var masks = [];
    frame(5.75, 36.75, 1.66); masks.push(hall());
    frame(19.9, -40.5, 13.9); masks.push(hall());
    frame(22.25, -83.65, 180); masks.push(hall());

    /* ================= Hughes Hall: two gables, three steps of roof ================= */
    frame(-8.23, 75.9, 12.57);
    (function () {
      var HE = 8.5, HP = 12.5, HM = 11.5, HW = 12.1, TE = [6.6, 3.7], TM = [9.9, 7.1, 4.3], TW = [10.6, 7.7, 4.8];
      function rv(o) { return function (k, a, b) { return [k, o - b, o - a]; }; }
      var a = rv(36.7), m = rv(12.4), w = rv(-7);
      face(line([36.7, 7.4], [19.9, 7.4]), HE, TE, [a('w', 34.75, 36.4), a('b', 30.6, 34.2), a('w', 28.4, 30.1), a('w', 26, 27.7), a('b', 21.7, 25.4), a('w', 20.1, 21.3)], 'b');
      face(line([12.4, 10.7], [-7, 10.7]), HM, TM, [m('w', 9.65, 11.4), m('b', 5.25, 9.1), m('w', 3.15, 4.8), m('w', .95, 2.65), m('b', -3.6, .3), m('w', -5.8, -4.15)], 'b');
      face(line([-7, 8.05], [-34.4, 8.05]), HW, TW, [w('b', -23.4, -19.6), w('w', -25.7, -24), w('w', -27.9, -26.2), w('b', -32, -28.4), w('w', -34.2, -32.5)], 'b');
      four(line([-7, 8.05], [-34.4, 8.05]), 5.4, 7.6, 10.6, true);
      var p = line([19.9, 7.4], [12.4, 7.4]); plain(p, 0, p.l, HP, [8, 10.7]); four(p, 2.4, 4.1, 9.9);
      // ends, returns and the south side (plain: in no picture)
      [[[34.4, -7.9], [34.4, .5], HE], [[34.4, .5], [36.7, .5], HE], [[36.7, .5], [36.7, 7.4], HE], [[17.6, -7.9], [34.4, -7.9], HE], [[17.6, -4], [17.6, -7.9], HE], [[-11.4, -4], [17.6, -4], HM], [[-16.1, -4], [-11.4, -4], HW], [[-16.1, -7.3], [-16.1, -4], HW], [[-33.4, -7.3], [-16.1, -7.3], HW], [[-33.4, -4.9], [-33.4, -7.3], HW], [[-34.4, -4.9], [-33.4, -4.9], HW], [[-34.4, 8.05], [-34.4, -4.9], HW], [[12.4, 7.4], [12.4, 10.7], HM], [[-7, 10.7], [-7, 8.05], HM]].forEach(function (q) { var n = line(q[0], q[1]); plain(n, 0, n.l, q[2], n.l > 4 ? [2.8, 5.6, 8.4, 10.9] : []); });
      // where one roof steps up from the next
      R.walls(ring([[19.9, -4], [19.9, 7.4]]), HE - .5, HP, BODY, 0, 0, true); R.walls(ring([[11.4, 7.4], [11.4, -4]]), HM - .5, HP, BODY, 0, 0, true); R.walls(ring([[11.4, -4], [19.9, -4]]), HE - .5, HP, BODY, 0, 0, true); R.walls(ring([[-7, -4], [-7, 8.05]]), HM - .5, HW, BODY, 0, 0, true);
      R.walls(ring([[-11.4, -4], [-7, -4]]), HM - .5, HW, BODY, 0, 0, true);
      flat([[17.6, -7.9], [34.4, -7.9], [34.4, .5], [36.7, .5], [36.7, 7.4], [19.9, 7.4], [19.9, -4], [17.6, -4]], HE); flat([[11.4, -4], [19.9, -4], [19.9, 7.4], [11.4, 7.4]], HP); flat([[-7, -4], [11.4, -4], [11.4, 7.4], [12.4, 7.4], [12.4, 10.7], [-7, 10.7]], HM); flat([[-33.4, -7.3], [-16.1, -7.3], [-16.1, -4], [-7, -4], [-7, 8.05], [-34.4, 8.05], [-34.4, -4.9], [-33.4, -4.9]], HW);
      gable(13.2, -3.5, 7.4, 3.1, 11.6, 14.6, 1); gable(-8.35, -3.5, 8.05, 3, 11.9, 15, 1);
      // the two low parts on the north side, and the open yard with its walls
      [[[-4.9, 10.7], [-4.9, 13.8]], [[-4.9, 13.8], [-17.5, 13.8]], [[-17.5, 13.8], [-17.5, 8.05]]].forEach(function (q, i) { var n = line(q[0], q[1]); plain(n, 0, n.l, 9.1, [5.8]); if (i === 1) { four(n, .9, 2.8, 7.3, true); four(n, 8.4, 10, 7.4, true); pane(n, 11.1, 11.78, 6.72, 7.4); } }); flat([[-17.5, 8.05], [-7, 8.05], [-7, 10.7], [-4.9, 10.7], [-4.9, 13.8], [-17.5, 13.8]], 9.1);
      [[[19.9, 7.4], [19.9, 13.6]], [[19.9, 13.6], [16.6, 13.6]], [[16.6, 13.6], [16.6, 7.4]]].forEach(function (q) { var n = line(q[0], q[1]); plain(n, 0, n.l, 8.6, [5.6]); }); flat([[16.6, 7.4], [19.9, 7.4], [19.9, 13.6], [16.6, 13.6]], 8.6);
      box(line([16.6, 13.6], [12.4, 13.6]), 0, 4.2, -.3, 0, 0, 3, BODY, PAR); R.walls(ring([[12.4, 13.3], [16.6, 13.3]]), 0, 3, BODY, 0, 0, true); box(line([12.4, 13.6], [12.4, 10.7]), 0, 2.9, -.3, 0, 0, 3, BODY, PAR); R.walls(ring([[12.7, 10.7], [12.7, 13.3]]), 0, 3, BODY, 0, 0, true);
      // the two stair walls the plan shows on the south side
      [[[12.1, -6.7], [15.2, -6.7], 3.1, -2.7], [[-14.3, -6.2], [-11.1, -6.2], 3.2, -2.2]].forEach(function (q) { var n = line(q[0], q[1]); box(n, 0, q[2], q[3], 0, 0, BZ, BASE); box(n, 0, q[2], q[3], 0, BZ, 8.7, BODY, PAR); });
      gate(38.2, 1, -6, .5, 5.9, 9, 34.4, false); gate(-36.3, -1, -4.9, 1.4, 7.2, 10.6, -34.4, true);
      [[24, 1, HE], [27, .5, HE], [17.6, 4.5, HP], [17.8, 1.6, HP, 3], [17.5, -1.4, HP], [1, 3.4, HM], [-13.6, 5.6, HW, 3], [-13.4, 2.8, HW, 3.4], [-13.6, -.4, HW, 2.6], [-24.4, 1.6, HW], [-13.2, 11.6, 9.1, 4]].forEach(function (q) { unit(q[0], q[1], q[2], q[3]); });
      masks.push(ring([[-33.4, -7.3], [-16.1, -7.3], [-16.1, -4], [17.6, -4], [17.6, -7.9], [34.4, -7.9], [36.7, 7.4], [19.9, 7.4], [19.9, 13.6], [12.4, 13.6], [12.4, 10.7], [-4.9, 10.7], [-4.9, 13.8], [-17.5, 13.8], [-17.5, 8.05], [-34.4, 8.05]]));
    })();

    /* ================= the low residential life building between halls B and C: outline only, plain, a flat roof (UNLV air photograph D74864_019) =================
       not one of the four halls. OpenStreetMap way 158777676; its height (4 m) is measured on the same photograph, give or take 0.6 m */
    (function () {
      var r = [[-19.5, 4.6], [-19.1, -21.6], [-10.9, -21.5], [-11.1, -13.6], [-1.6, -13.5], [-1.7, -8.5], [-2, 7.5], [-8.6, 7.4], [-8.5, 4.7]], LH = 4, TAN = R.L.paint('#9a8c78', .02), CREAM = R.L.paint('#b3a48e', .02), i = K.offset(r, .3);
      R.walls(r, 0, LH, TAN); R.walls(K.offset(r, -.04), LH - 1.9, LH - 1.3, BASE); R.band(r, i, LH, LH, CREAM); R.walls(i.slice().reverse(), LH - .55, LH, CREAM); R.cap(i, [], LH - .5, ROOF);
      R.box(-15.8, -8.7, LH - .5, 1.5, 1.5, 2.6, 0, BASE, CREAM);                                                        // the chimney
      [[-8.7, -6.2, 1.9, 1.4], [-5.5, -4.3, 1.4, 1.2], [-12.1, -7.8, 1.4, 1.2], [-11.6, -4.3, 2.2, 1], [-14, -4.4, 1, 1], [-12.4, 2.9, 2, 1], [-14.8, 3, 1.2, 1], [-14.4, -16.9, 2.2, 1.4]].forEach(function (q) { R.box(q[0], q[1], LH - .5, q[2], q[3], 1, 0, AC, AC); });      // roof units, as in the photograph
      masks.push(r);
    })();

    var res = R.finish();
    res.masks = masks.map(function (r, i) { return K.offset(r, i === 3 ? -2.2 : .6); });   // Hughes: a little outside the walls, so that no random tree grows into them
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-upper-class-complex tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
