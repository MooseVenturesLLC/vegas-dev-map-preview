/* Space 2.0 Community Center (id 2059), Non-Tourism, Planned. Pictures: _photos/2059/gallery-1.jpg (the building by day
   from the street: white sculpted volumes, a lace-like white screen, a tilted box wrapped in a colourful graphic),
   _photos/2059/hero.jpg (the organisation's logo only). */
VDMModels.define('2059', {
  name: 'Space 2.0 Community Center',
  archetype: 'community building',
  status: 'Planned',
  clear: 45,
  rot: 0,
  note: 'The rendering shows a white sculptural building of three parts: a long smooth white volume whose roof rises toward ' +
    'the middle, with one long slot window, lifted over a ground floor wrapped in a lace-like white screen of crossing ' +
    'lines; a taller block wrapped entirely in that screen; and, breaking out of the top of the taller block, a tilted ' +
    'box covered in a vivid graphic of pink, teal and violet shards with a few windows cut into it. Assumed: about ' +
    '54 x 36 m, the screened block about 32 m, the graphic box reaching about 40 m; the front on the south toward ' +
    'Harmon Avenue, the taller block at the east end toward Polaris Avenue (the map point sits on the lot). Reported: about 80,000 ' +
    'square feet. The west end, which the map shows, is not in the rendering: the slot window is assumed to turn the corner.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4ea', material: { stone: '#f2f0ec', light: '#fff2e4', podium: '#eceae6' } });
    var PI = Math.PI, M = R.M;
    // a flat quad in any plane (data points [x, y, h]), facing away from point o
    function quad(A, B, C, D, L, o) {
      var P3 = [A, B, C, D].map(function (q) { return [q[0], q[2], -q[1]]; }), u = [0, 1, 2].map(function (k) { return P3[1][k] - P3[0][k]; }), v = [0, 1, 2].map(function (k) { return P3[3][k] - P3[0][k]; });
      var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map(function (x) { return x / l; });
      var m = [(P3[0][0] + P3[2][0]) / 2 - o[0], (P3[0][1] + P3[2][1]) / 2 - o[2], (P3[0][2] + P3[2][2]) / 2 + o[1]];
      if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = n.map(function (x) { return -x; });
      var lu = Math.hypot(u[0], u[1], u[2]), lv = Math.hypot(v[0], v[1], v[2]);
      var ids = [[A, 0, 0], [B, lu, 0], [C, lu, lv], [D, 0, lv]].map(function (q) { return M.v(q[0][0], q[0][2], q[0][1], n[0], n[1], n[2], q[1], q[2], L); });
      M.quad(ids[0], ids[1], ids[2], ids[3], n[0], n[1], n[2]);
    }
    var Lw = R.L.concrete(.04, '#f4f2ee'), Lin = R.facade('glass', { H: 30, lit: .55, light: '#ffe8cc', albedo: '#3a3e44' });
    // the lace: a screen of crossing white lines in front of a lit glass wall, along one straight wall
    function lace(a, b, y0, y1, n) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, H = y1 - y0;
      R.walls([a, b], y0, y1, Lin, y0, 0, true);
      for (var i = 0; i < n; i++) { var t0 = R.rand(), t1 = t0 + (R.rand() < .5 ? -1 : 1) * (.3 + .7 * R.rand()) * Math.min(1, 34 / l), h0 = y0 + H * R.rand(), h1 = h0 + (R.rand() - .5) * Math.min(H, 14);
        t1 = Math.max(0, Math.min(1, t1)); h1 = Math.max(y0, Math.min(y1, h1));
        R.member([a[0] + dx * t0 + nx * .9, a[1] + dy * t0 + ny * .9, h0], [a[0] + dx * t1 + nx * .9, a[1] + dy * t1 + ny * .9, h1], .13, .1, Lw); }
      R.member([a[0] + nx * .9, a[1] + ny * .9, y1], [b[0] + nx * .9, b[1] + ny * .9, y1], .5, .5, Lw);
    }
    var x0 = -24, x1 = 30, y0 = -16, y1 = 20, xm = 8;

    /* ---- the screened ground floor and the long white volume over it ---- */
    [[[x0, y0], [xm, y0]], [[xm, y1], [x0, y1]], [[x0, y1], [x0, y0]]].forEach(function (e) { lace(e[0], e[1], 0, 8, Math.round(Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]) * 5.5)); });
    R.cap(K.rect((x0 + xm) / 2, (y0 + y1) / 2, xm - x0, y1 - y0, 0), [], 8, R.L.light('#ffe6c8', .35), true);
    var slope = function (x) { return 19 + 8 * (x - x0) / (xm - x0); };
    R.prism(K.rect((x0 + xm) / 2, (y0 + y1) / 2, xm - x0, y1 - y0, 0), 8, function (x) { return slope(x); }, Lw, { roof: R.L.concrete(.08, '#d8d6d2') });
    // the long slot window on the front
    R.walls([[x0 + 6, y0 - .05], [xm - 7, y0 - .05]], 13, 16.4, R.facade('glass', { H: 3.4, lit: .9, light: '#ffe6c8', albedo: '#2e3238' }), 13, 0, true);
    R.walls([[x0 + 6, y0 - .3], [xm - 7, y0 - .3]], 12.6, 13, Lw, 12.6, 0, true);
    // the west end, the face the map sees (assumed: the rendering shows only the front): the slot turns the corner, a
    // tall recessed glazed strip by the north edge
    R.walls([[x0 - .05, y0 + 22], [x0 - .05, y0 + 4]], 13, 16.4, R.facade('glass', { H: 3.4, lit: .9, light: '#ffe6c8', albedo: '#2e3238' }), 13, 0, true);
    R.walls([[x0 - .3, y0 + 22], [x0 - .3, y0 + 4]], 12.6, 13, Lw, 12.6, 0, true);
    R.walls([[x0 - .05, y1 - 2], [x0 - .05, y1 - 6]], 8.5, 21, R.facade('glass', { H: 12, lit: .6, light: '#ffe6c8', albedo: '#2e3238' }), 8.5, 0, true);

    /* ---- the taller screened block ---- */
    var top = 32;
    [[[xm, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [xm, y1]]].forEach(function (e) { lace(e[0], e[1], 4, top, Math.round(Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]) * 15)); });
    R.walls(K.rect((xm + x1) / 2, (y0 + y1) / 2, x1 - xm + 1.8, y1 - y0 + 1.8, 0), 0, 4, Lw, 0);       // the solid white base
    R.cap(K.rect((xm + x1) / 2, (y0 + y1) / 2, x1 - xm, y1 - y0, 0), [], top, R.L.roof(.4));
    R.walls([[x1 + .95, -4], [x1 + .95, 6]], 0, 3.4, R.facade('glass', { H: 3.4, lit: 1, light: '#fff0dc', albedo: '#222' }), 0, 0, true);   // the entrance

    /* ---- the tilted graphic box ---- */
    var gc = [14, -14, 30], ga = .16, gb = -.22, hw = 6.5, hd = 7.5, hh = 14;
    function G(u, v, w) {                                              // box corner (u across x, v along y, w up), tilted about y then x
      var x = u, z = w, y = v;
      var x2 = x * Math.cos(ga) - z * Math.sin(ga), z2 = x * Math.sin(ga) + z * Math.cos(ga);
      var y3 = y * Math.cos(gb) - z2 * Math.sin(gb), z3 = y * Math.sin(gb) + z2 * Math.cos(gb);
      return [gc[0] + x2, gc[1] + y3, gc[2] + z3];
    }
    var cols = ['#ff4a9a', '#26c6b4', '#8a4cff', '#e0287a', '#5ce0b0', '#2a2c5a', '#c86cff', '#ff7ab8'];
    function face(c) {                                                  // one face of the box as a field of coloured shards
      var nu = 6, nv = 8, J = [];
      for (var i = 0; i <= nu; i++) { J.push([]); for (var j = 0; j <= nv; j++) { var e = i > 0 && i < nu && j > 0 && j < nv;
        J[i].push([(i + (e ? (R.rand() - .5) * .8 : 0)) / nu, (j + (e ? (R.rand() - .5) * .8 : 0)) / nv]); } }
      var p = function (q) { return [c[0][0] + (c[1][0] - c[0][0]) * q[0] + (c[3][0] - c[0][0]) * q[1], c[0][1] + (c[1][1] - c[0][1]) * q[0] + (c[3][1] - c[0][1]) * q[1], c[0][2] + (c[1][2] - c[0][2]) * q[0] + (c[3][2] - c[0][2]) * q[1]]; };
      for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) {
        var Lc = R.L.paint(cols[Math.floor(R.rand() * cols.length)], .05), Lc2 = R.L.paint(cols[Math.floor(R.rand() * cols.length)], .05);
        var A = p(J[i][j]), B = p(J[i + 1][j]), C = p(J[i + 1][j + 1]), D = p(J[i][j + 1]);
        if (R.rand() < .5) { quad(A, B, C, C, Lc, gc); quad(A, C, D, D, Lc2, gc); } else { quad(A, B, D, D, Lc, gc); quad(B, C, D, D, Lc2, gc); }
      }
    }
    var c = [G(-hw, -hd, -hh), G(hw, -hd, -hh), G(hw, hd, -hh), G(-hw, hd, -hh), G(-hw, -hd, hh), G(hw, -hd, hh), G(hw, hd, hh), G(-hw, hd, hh)];
    [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]].forEach(function (f) { face(f.map(function (k) { return c[k]; })); });
    quad(c[4], c[5], c[6], c[7], R.L.paint('#f0eeea', .04), gc); quad(c[0], c[1], c[2], c[3], R.L.paint('#d8d6d2', .1), gc);
    // windows cut into its east face, the white reveals
    [[.3, -.1], [.3, .4]].forEach(function (q) { var a = G(hw + .1, -2.5, q[1] * hh * 2 - hh), b = G(hw + .1, 2.5, q[1] * hh * 2 - hh), d = G(hw + .1, -2.5, q[1] * hh * 2 - hh + 4), e = G(hw + .1, 2.5, q[1] * hh * 2 - hh + 4);
      quad(a, b, e, d, R.L.light('#ffe2c0', .9), gc); });

    /* ---- the street: planting along the front, lamps ---- */
    R.cap(K.rect(3, -22, 64, 9, 0), [], .08, R.L.concrete(.1, '#bdb8ae'));
    R.trees([[-20, -21], [-12, -21], [-4, -21], [20, -22], [36, 2]], 'tree', { h: 6 });
    R.site(K.rect(4, 2, 72, 56, 0), { feather: 12, padColor: '#232325' });
    return R.finish();
  }
});
