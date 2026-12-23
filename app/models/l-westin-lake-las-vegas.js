/* Landmark: The Westin Lake Las Vegas, the hotel on the north shore (opened as a Hyatt). Not a project: no dot, no card.
   Sources and every figure: models/notes-zip-w9.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The two arms toward the lagoon run on past it (17 and 32 m), as the resort's photograph shows.
   - Look and heights: two photographs from the Library of Congress (south, south-west) and the resort's own two pictures (lagoon side).
   Plain metres, x east, y north, from the group's own zero (36.1145, -114.9225); the place point is (0, -50). Heights z: 0 is 9.4 m above the lagoon.
   The hotel is a mirror image of itself about the line through the lobby. NOT draped: floors dead level, walls run down below the land.
   ASSUMED: the west and north sides of the low meeting block and the wings' west ends (no picture shows them), left plain. */
(function () {
'use strict';
VDMModels.define('L-westin-lake-las-vegas', {
  name: 'The Westin Lake Las Vegas',
  category: 'Non-Tourism',
  lng: -114.9225, lat: 36.11405,
  clear: 0, rot: 0, drape: false,
  note: 'Outline: as our own map draws it (open map data, read 2026-12-23), the two arms toward the lagoon carried on as the resort\'s own photograph shows. ' +
    'Shape, colors and heights follow two photographs from the Library of Congress and two of the resort. ASSUMED: the west and north sides of the low meeting block, drawn plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffeeda', material: { stone: '#d8c3a0', glass: '#38434a', coat: .35, light: '#ffe2ae' } });
    var G = 5.4, Y0 = -50, BOT = -10;
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var W = P('#ae7656'), W2 = P('#a66f50'), CRM = P('#dccfb2'), TRM = P('#e8dfcd'), SOF = P('#6e5746'), DARK = P('#322f2c', .01), IRON = P('#453a33', .01), FLT = P('#8b8780'), UNIT = P('#7d7973'), PAV = P('#8a7f70');
    var TC = ['#7e4e3c', '#7a4a38', '#815140', '#7c4c3b', '#784836', '#7f4d3e'].map(function (c) { return R.L.tile(c, 2, .02); });
    var GL = [0, .3, .55].map(function (l) { return R.facade('glass', { H: 30, lit: l, albedo: '#46545c', coat: .35, light: '#ffe2ae' }); }), run = 0;
    function q2(p) { return [p[0], p[1] - Y0]; }
    function poly(p, L, o) { R.facePoly(p.map(function (q) { return [q2(q), q[2] + G]; }), L, o); }
    function wal(p, z0, z1, L, open) { R.walls(p.map(q2), z0 + G, z1 + G, L, z0 + G, 0, open); }
    function cap(p, z, L) { R.asRoof(function () { R.cap(p.map(q2), [], z + G, L); }); }
    function box(x, y, w, d, z0, z1, L, T, rot) { R.box(x, y - Y0, z0 + G, w, d, z1 - z0, rot || 0, L, T || L); }
    function fc(A, B) { var x = B[0] - A[0], y = B[1] - A[1], l = Math.hypot(x, y); x /= l; y /= l; return { l: l, n: [y, -x, 0], p: function (a, o, z) { return [A[0] + x * a + y * (o || 0), A[1] + y * a - x * (o || 0), z]; } }; }
    function flat(f, a0, a1, o, z0, z1, L) { var A = f.p(a0, o), B = f.p(a1, o); wal([[A[0], A[1]], [B[0], B[1]]], z0, z1, L, true); }
    function pane(f, a0, a1, o, z0, z1) { run += 1; var A = q2(f.p(a0, o)), B = q2(f.p(a1, o)), r = R.rand(), L = GL[r < .75 ? 0 : r < .9 ? 1 : 2]; R.walls([A, B], z0 + G, z1 + G, L, z0 + G - 7.45, .12 + 4.5 * (run % 97), true); }
    function bar(f, a0, a1, o, z0, z1, L) { flat(f, a0, a1, o, z0, z1, L); [[a0, a0 - 1], [a1, a1 + 1]].forEach(function (e) { var a = f.p(e[0], 0, 0), b = f.p(e[1], 0, 0); poly([f.p(e[0], 0, z0), f.p(e[0], o, z0), f.p(e[0], o, z1), f.p(e[0], 0, z1)], L, { toward: [b[0] - a[0], b[1] - a[1], 0] }); }); poly([f.p(a0, 0, z1), f.p(a1, 0, z1), f.p(a1, o, z1), f.p(a0, o, z1)], L); }
    function arch(f, c, w, o, z0, z1, L) { var r = w / 2, zs = z1 - r, p = [f.p(c - r, o, z0), f.p(c + r, o, z0)], i; for (i = 0; i <= 8; i++) { var t = Math.PI * i / 8; p.push(f.p(c + r * Math.cos(t), o, zs + r * Math.sin(t))); } poly(p, L, { toward: f.n }); }
    function disc(f, c, z, r, n, o) { var p = [], i; for (i = 0; i < n; i++) { var t = 2 * Math.PI * i / n; p.push(f.p(c + r * Math.cos(t), o || .08, z + r * Math.sin(t))); } poly(p, TRM, { toward: f.n }); }
    /* one white frame holding the windows of two floors, as on every front */
    function frame(f, c, z0, z1, o) { flat(f, c - 1.05, c + 1.05, (o || 0) + .04, z0, z1, TRM); var m = (z0 + z1) / 2; [[z0 + .2, m - .25], [m + .1, z1 - .2]].forEach(function (z) { pane(f, c - .82, c + .82, (o || 0) + .08, z[0], z[1]); flat(f, c - .05, c + .05, (o || 0) + .11, z[0], z[1], TRM); }); }
    function one(f, c, z, h, o) { flat(f, c - 1.05, c + 1.05, (o || 0) + .04, z - h / 2 - .2, z + h / 2 + .2, TRM); pane(f, c - .82, c + .82, (o || 0) + .08, z - h / 2, z + h / 2); flat(f, c - .05, c + .05, (o || 0) + .11, z - h / 2, z + h / 2, TRM); }
    function balc(f, a0, a1, z, o) { bar(f, a0, a1, (o || 0) + .75, z, z + 1, TRM); var n = Math.round((a1 - a0) / .75), i; for (i = 0; i < n; i++) flat(f, a0 + (a1 - a0) * (i + .3) / n, a0 + (a1 - a0) * (i + .7) / n, (o || 0) + .78, z + .3, z + .7, SOF); }
    function parch(f, c, w, z0, z1, o, rail) { arch(f, c, w + .5, (o || 0) + .03, z0, z1 + .25, TRM); arch(f, c, w, (o || 0) + .07, z0, z1, DARK); [-.17, .17].forEach(function (k) { flat(f, c + k * w - .05, c + k * w + .05, (o || 0) + .1, z0, z1 - .4, IRON); }); flat(f, c - w / 2, c + w / 2, (o || 0) + .1, z1 - w / 2 - .1, z1 - w / 2 + .08, IRON); if (rail) flat(f, c - w / 2, c + w / 2, (o || 0) + .14, z0 + .1, z0 + 1, IRON); }
    function tiles(A, B, C, D, nu, nv) { function mix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; } var i, k;
      R.asRoof(function () { for (k = 0; k < nv; k++) { var a = mix(A, D, k / nv), b = mix(B, C, k / nv), c = mix(B, C, (k + 1) / nv), d = mix(A, D, (k + 1) / nv); for (i = 0; i < nu; i++) { var q = [mix(a, b, i / nu), mix(a, b, (i + 1) / nu), mix(d, c, (i + 1) / nu), mix(d, c, i / nu)]; if (Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]) < .03) q.pop(); poly(q, TC[Math.floor(R.rand() * TC.length)]); } } }); }
    function hip(x, y, w, d, rot, z, h, e) { e = e || .9; box(x, y, w + 2 * e, d + 2 * e, z - .35, z, SOF, SOF, rot);
      var c = Math.cos(rot), s = Math.sin(rot), a = w / 2 + e, b = d / 2 + e, r = Math.max(0, a - b), t = Math.max(0, b - a); function T(u, v, zz) { return [x + u * c - v * s, y + u * s + v * c, zz]; }
      poly([T(-a, -b, z - .35), T(a, -b, z - .35), T(a, b, z - .35), T(-a, b, z - .35)], SOF, { down: true });
      var p = [T(-a, -b, z), T(a, -b, z), T(a, b, z), T(-a, b, z)], q = [T(-r, -t, z + h), T(r, -t, z + h), T(r, t, z + h), T(-r, t, z + h)]; [0, 1, 2, 3].forEach(function (i) { var j = (i + 1) % 4, l = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]); tiles(p[i], p[j], q[j], q[i], Math.max(2, Math.min(7, Math.round(l / 4))), 2); }); }
    /* a polygon moved inward (or, with a minus, outward) by d */
    function inset(p, d) { return p.map(function (q, i) { var a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], u = fc(a, q).n, v = fc(q, b).n, k = 1 + u[0] * v[0] + u[1] * v[1]; return [q[0] - d * (u[0] + v[0]) / k, q[1] - d * (u[1] + v[1]) / k]; }); }
    /* walls under a tile skirt with a flat roof sunk in the middle */
    function skirt(p, z0, z, h, d, L) { wal(p, z0, z, L); var a = inset(p, -.95), b = inset(p, d); wal(a, z - .35, z, SOF); p.forEach(function (q, i) { var j = (i + 1) % p.length; poly([[p[i][0], p[i][1], z - .35], [p[j][0], p[j][1], z - .35], [a[j][0], a[j][1], z - .35], [a[i][0], a[i][1], z - .35]], SOF, { down: true }); var l = Math.hypot(a[j][0] - a[i][0], a[j][1] - a[i][1]); tiles([a[i][0], a[i][1], z], [a[j][0], a[j][1], z], [b[j][0], b[j][1], z + h], [b[i][0], b[i][1], z + h], Math.max(2, Math.min(9, Math.round(l / 5))), 2); }); wal(b.slice().reverse(), z + h - .8, z + h, L); cap(b, z + h - .8, FLT); }

    /* ================= the main block and its two wings, one mirrored shape ================= */
    var EV = 17.95, MP = [[35.1, -65.6], [16.3, -29], [-4.5, -18], [-47.9, -16.5], [-47.9, -49.3], [-7.8, -49.2], [4.2, -71.8], [-18.9, -105.9], [11, -122.8], [35.1, -87.7]], CO = [1, 5.3, 9.7, 14, 18.4, 22.7, 27.1, 31.4, 35.8, 40.1];
    skirt(MP, BOT, EV, 2.1, 6.2, W);
    function front(f, low) { var k = f.l / 41.2, c = CO.map(function (a) { return a * k; }), o = .5, b0 = c[3] - 1.9, b1 = c[6] + 1.9;
      // the middle bay with its white coping
      bar(f, b0, b1, o, BOT, 19.6, W); var m = f.p((b0 + b1) / 2, -1.6, 0), rt = Math.atan2(f.n[0], -f.n[1]); box(m[0], m[1], b1 - b0, 3.9, EV - 1, 19.6, W, FLT, rt); bar(f, b0, b1, o + .15, 19.35, 19.75, TRM); [b0 + .9, b1 - .9].forEach(function (a) { bar(f, a - .9, a + .9, o + .3, 19.1, 20.3, TRM); });
      [0, 3, 6, 9].forEach(function (i) { var q = i === 3 || i === 6 ? o : 0; frame(f, c[i], 12.9, 17.4, q); frame(f, c[i], 7.6, 12.1, q); if (low !== 'lobby') frame(f, c[i], 2.4, 6.9, q); });
      [[1, 2], [7, 8]].forEach(function (p) { var a = c[p[0]], b = c[p[1]]; flat(f, a - 1.3, b + 1.3, .03, 10.2, 17.4, CRM); p.forEach(function (i) { one(f, c[i], 16.4, 1.7); arch(f, c[i], 2.3, .06, 11.2, 14.7, TRM); arch(f, c[i], 1.8, .09, 11.2, 14.4, DARK); one(f, c[i], 8.6, 1.7); if (low !== 'lobby') frame(f, c[i], 2.4, 6.9); }); balc(f, a - 1.4, b + 1.4, 14.7); balc(f, a - 1.4, b + 1.4, 10.2); disc(f, (a + b) / 2, 16.4, .55, 4); });
      flat(f, c[4] - 1.3, c[5] + 1.3, o + .03, 12, 17.6, CRM); [4, 5].forEach(function (i) { arch(f, c[i], 2.3, o + .06, 13, 17.2, TRM); arch(f, c[i], 1.8, o + .09, 13, 16.9, DARK); frame(f, c[i], 7.6, 11.8, o); if (low !== 'lobby') frame(f, c[i], 2.4, 6.9, o); }); balc(f, c[4] - 1.4, c[5] + 1.4, 12, o); disc(f, (c[4] + c[5]) / 2, 18.6, .6, 4, o + .08);
      if (low === 'arcade') { c.slice(1, 9).forEach(function (a, i) { parch(f, a, 3.1, -2.6, 1.5, i > 1 && i < 6 ? o : 0); }); flat(f, 0, f.l, .06, 1.9, 2.2, TRM); }
      if (low === 'lobby') { [11.75, 20.5, 29.2].forEach(function (a) { a *= k; parch(f, a, 6.3, -2, 4.5, o); }); [6.6, 34.4].forEach(function (a) { disc(f, a * k, 2.6, .8, 8); }); } }
    front(fc(MP[0], MP[1]), 'lobby'); front(fc(MP[8], MP[9]), 'arcade'); front(fc(MP[2], MP[3]), 'arcade'); front(fc(MP[4], MP[5]), 'plain'); front(fc(MP[6], MP[7]), 'plain');
    // the two square towers over the ends of the main front
    [[21, -79.3, -.245], [-3.1, -31.9, -.379]].forEach(function (t) { box(t[0], t[1], 13, 11.6, EV - 1, 22.9, W, W, t[2]); hip(t[0], t[1], 13, 11.6, t[2], 22.9, 3.3, 1.5); var c = Math.cos(t[2]), s = Math.sin(t[2]); function T(u, v) { return [t[0] + u * c - v * s, t[1] + u * s + v * c]; } var q = [T(-6.5, -5.8), T(6.5, -5.8), T(6.5, 5.8), T(-6.5, 5.8)]; q.forEach(function (p, i) { var f = fc(p, q[(i + 1) % 4]); [.27, .73].forEach(function (k) { disc(f, f.l * k, 20.7, .75, 10); }); }); });
    [[-30, -33, .1], [-14, -33, .1], [10, -52, 1.1], [16, -62, 1.1], [6, -98, .9], [-1, -108, .9]].forEach(function (q) { box(q[0], q[1], 4.6, 2.8, EV + 1, EV + 2.5, UNIT, UNIT, q[2]); });

    /* ================= the stepped arms: two tile roofs, a flat strip between, a stair block at every step ================= */
    function arm(o, dx, dy, k, wd, st, base) { var l = Math.hypot(dx, dy); dx /= l; dy /= l; var rot = Math.atan2(dy, dx), nx = -dy * k, ny = dx * k, ws = 7.6, prev = -4; function Q(s, t) { return [o[0] + dx * s - nx * t, o[1] + dy * s - ny * t]; }
      function face(t, s0, s1) { var in0 = t === 0, a = Q(s0, t), b = Q(s1, t); return (k > 0) === in0 ? fc(b, a) : fc(a, b); }
      st.forEach(function (T, n) { var s1 = T[0], e = T[1], L = s1 - prev, last = n === st.length - 1, c;
        c = Q(prev + L / 2, wd / 2); box(c[0], c[1], L, wd, BOT, e, W, FLT, rot); [ws / 2, wd - ws / 2].forEach(function (t) { var h = Q(prev + L / 2 - 1, t); hip(h[0], h[1], L + 2, ws, rot, e, 1.9); });
        c = Q(s1 - .4, wd / 2); box(c[0], c[1], 6, 5.2, BOT, e + 1.5, W2, FLT, rot); box(c[0], c[1], 6.3, 5.5, e + 1.2, e + 1.6, TRM, FLT, rot);
        var ef = k > 0 ? fc(Q(s1, wd), Q(s1, 0)) : fc(Q(s1, 0), Q(s1, wd)), sf = k > 0 ? fc(Q(s1 + 2.6, wd / 2 + 2.6), Q(s1 + 2.6, wd / 2 - 2.6)) : fc(Q(s1 + 2.6, wd / 2 - 2.6), Q(s1 + 2.6, wd / 2 + 2.6));
        [e - 1.2].concat(last ? [e - 6, e - 9.6] : []).forEach(function (z) { disc(sf, 2.6, z, .75, 4); }); [ws / 2, wd - ws / 2].forEach(function (t) { if (last) flat(ef, t - 1.6, t + 1.6, .05, e - 4.6, e - .9, CRM); else disc(ef, t, e - 2, .75, 10); });
        [0, wd].forEach(function (t, side) { var s0 = Math.max(0, n ? st[n - 1][0] : 0), f = face(t, s0, s1), m = Math.max(2, Math.round((s1 - s0) / 4.9)), i, rows = e > 12 ? [[7.6, 12.1], [2.4, 6.9]] : e > 7 ? [[2.4, 6.9]] : []; for (i = 0; i < m; i++) { var a = f.l * (i + .5) / m; rows.forEach(function (r, j) { frame(f, a, r[0], r[1]); if (!side && j === rows.length - 1) balc(f, a - 1.25, a + 1.25, 2.1); });
            if (side ? base && !last : !(last && base && (k > 0 ? i === 0 : i === m - 1))) parch(f, a, 3.6, -2.6, 1.5, 0, 1); else frame(f, a, -2.4, 1.8);
            if (!side || base) { flat(f, a - .85, a + .85, .06, BOT, -4.7, DARK); [-1.65, 1.65].forEach(function (u) { bar(f, a + u - .7, a + u + .7, .7, BOT, -2.5, W2); }); } }
          if (!side || base) bar(f, 0, f.l, .5, -3.2, -2.75, W2); });
        prev = s1 - 4; }); }
    arm([35.1, -65.6], 1, 0, 1, 20.5, [[22, 12.6], [41.5, 7.2], [61.3, 2.2]], 1);
    arm([16.3, -29], 16.8, 26.9, -1, 20.5, [[20, 12.6], [43.5, 7.2]], 0);
    arm([11, -122.8], 7.7, -14.5, 1, 22, [[18, 12.6], [32, 7.2]], 0);

    /* ================= the lobby terrace over the lagoon ================= */
    var LF = fc(MP[0], MP[1]), TP = [[7, 0], [9, 13], [14, 17.5], [20.5, 19], [27, 17.5], [32, 13], [34, 0]].map(function (q) { var p = LF.p(q[0], q[1], 0); return [p[0], p[1]]; });
    if (fc(TP[0], TP[1]).n[0] * (TP[3][0] - TP[0][0]) + fc(TP[0], TP[1]).n[1] * (TP[3][1] - TP[0][1]) > 0) TP.reverse();   // counterclockwise
    cap(TP, -2.1, PAV); wal(TP, BOT, -1.5, CRM); wal(TP.slice().reverse(), -2.1, -1.5, CRM);

    /* ================= the low meeting block in the west ================= */
    var CL = 2, CV = [[-107.7, -88.7], [-68.1, -68.5], [-49.3, -59.3], [-44, -49.7], [-47.9, -47], [-47.9, -21.3], [-61.9, 3.2], [-81.6, 47.4], [-91.8, 41.7], [-90.3, 38.3], [-121.2, 22.4], [-119.7, 19.1], [-134.7, 11.4], [-115.9, -24.7], [-122.6, -28.1], [-118.8, -35.3], [-129.9, -41.1], [-126.5, -47.8], [-134.7, -51.6], [-127.4, -66.1], [-121.2, -63.2]], E1 = 7.9 + CL, E2 = 10.8 + CL;
    wal(CV, BOT, E1, W); cap(CV, E1 - .5, FLT); CV.forEach(function (a, i) { var f = fc(a, CV[(i + 1) % CV.length]); flat(f, 0, f.l, .08, E1 - .3, E1 + .02, TRM); });
    var ua = [-.456, .89], ub = [.89, .456], RT = Math.atan2(ub[1], ub[0]); function AB(a, b) { return [ua[0] * a + ub[0] * b, ua[1] * a + ub[1] * b]; }
    skirt([AB(-14, -114), AB(-14, -65), AB(60, -65), AB(60, -114)], 6, E2, 2.6, 7, W);
    // tile roof along the arrival side, its arches, and the corner pavilions
    var SF = fc(CV[0], CV[1]), i; tiles(SF.p(-.5, .9, E1), SF.p(SF.l, .9, E1), SF.p(SF.l, -5, E1 + 1.8), SF.p(-.5, -5, E1 + 1.8), 9, 2); flat(SF, -.5, SF.l, .9, E1 - .35, E1, SOF); flat(SF, 0, SF.l, .05, BOT, CL + 1.6, CRM); for (i = 0; i < 9; i++) parch(SF, 2.6 + 4.75 * i, 2.7, CL - 2, CL + 4.6, .04);
    var NF = fc(CV[6], CV[7]); for (i = 0; i < 8; i++) parch(NF, 8 + 4.5 * i, 3, CL - 2, CL + 5, .04);
    [[AB(71, -58.5), 12, 15, .5], [AB(-1, -55.5), 11, 13, .5], [AB(8, -137), 12, 14, .4]].forEach(function (q) { box(q[0][0], q[0][1], q[1], q[2], BOT, E1 + q[3], W, W, RT); hip(q[0][0], q[0][1], q[1], q[2], RT, E1 + q[3], 2.2); });

    /* ================= the one storey tile roofs round the arrival court ================= */
    box(-30, -105.5, 31.5, 12.6, BOT, 3.2, W); hip(-30, -105.5, 31.5, 12.6, 0, 3.2, 2.2); [fc([-45.75, -111.8], [-14.25, -111.8]), fc([-14.25, -99.2], [-45.75, -99.2])].forEach(function (f) { flat(f, 12.4, 19.2, .05, BOT, 1.7, DARK); [5.2, 26.3].forEach(function (a) { flat(f, a - 1, a + 1, .05, -3.2, -.6, TRM); flat(f, a - .75, a + .75, .08, -2.95, -.85, CRM); }); });
    var pr = Math.atan2(34.1, 23.1); box(-9.6, -86.6, 27, 6.4, BOT, 3.2, W, W, pr); hip(-9.6, -86.6, 27, 6.4, pr, 3.2, 1.6);
    box(-57.5, -65, 13.5, 10.5, BOT, 4.6, W, W, .55); hip(-57.5, -65, 13.5, 10.5, .55, 4.6, 2);

    var r = R.finish();
    /* rings inside the walls, never over the court or the lagoon; the first holds the middle of the one city box replaced */
    r.masks = [[[-56, -57], [-50.5, -57], [-46, -49], [-42, -48.5], [-42, -19], [-47.5, -19], [-56, -8]], [[-105, -84], [-70, -66], [-52, -24], [-82, 42], [-130, 10], [-113, -26], [-126, -52]], [[32, -66], [14, -30], [-5, -20], [-46, -19], [-46, -47], [-6, -47], [6, -72], [-15, -106], [10, -120], [33, -87]]].map(function (m) { return m.map(q2); });
    if (/[?&]lmstats=(1|westin)/.test(location.search)) console.log('LMSTATS L-westin-lake-las-vegas ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
