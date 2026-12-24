/* In-N-Out Burger: ONE house with its sign, built once and drawn at every real place by modules/chains.js. Not a landmark: no entry in landmarks.json.
   Sources, which picture each part follows, every measure and what is assumed: models/notes-in-n-out.md (2026-12-24).
   Frame: metres, origin = middle of the footprint, height 0 = the floor; +y is the front (a short end); the drive-through is on +x, the
   entrance side on -x. info.mirror === true swaps those two sides; the letters and the arrow are drawn after the swap, so they never turn round.
   The walls go .9 m below the floor. One material, one draw call, no glow. */
(function () {
'use strict';
VDMModels.define('L-in-n-out', {
  name: 'In-N-Out Burger', category: 'Tourism', lng: -115.18222, lat: 36.10133, clear: 0, rot: 0, drape: false,
  note: 'The sign with its arrow and the entrance side follow published pictures of the chain\'s signs and of two houses, 2900 W Sahara in Las Vegas (2012) and one in California; stretched to the length the open map data gives the Southern Nevada houses. ' +
    'Assumed: the drive-through side, the back, the roof, the size of the sign and where it stands.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6bc' }), P = R.L.paint, s = info.mirror ? -1 : 1, G = -.9, i;
    /* ---- the few numbers to change ---- */
    var SIGN = { x: -5.2, y: 16, turn: 40, w: 10, h: 3.7, z: 7.2, d: 1.6 };   // x on the entrance side's front corner; turn: degrees from the front toward the entrance side; z: under the box
    var WALL = P('#a7a297', .02), LINE = P('#8d877a', .02), CORN = P('#aba596', .03), RED = P('#8f1a1c', .04), REDD = P('#741416', .03), WHITE = P('#c9c3b6', .05), YEL0 = P('#d49608', .26, '#ffd020'), YELD0 = P('#b97c05', .2, '#ffc818'), YELS = P('#c08c2c', .05),
      BOX = P('#84161b', .1, '#ff3a30'), BOXS = P('#6d1217', .04), NAVY = P('#171c33', .02), LET = P('#e2dcc2', .42, '#fff0b8'), NAME = P('#98161a', .06), YW = P('#cf9208', .06), YWD = P('#b57a05', .04), POLE = P('#a49e92', .02),
      GLASS = P('#8f6c42', .26, '#ffd090'), PANE = P('#2f3435', .04), FRAME = P('#a5a49e', .03), ROOF = P('#7d7a73', 0), TILE = P('#6b3022', .02), TILED = P('#552519', .01);

    /* a front: origin ox,oy, outward nx,ny; u runs to the viewer's right, n outward */
    function front(ox, oy, nx, ny) { var f = function (u, n) { return [ox - ny * u + nx * n, oy + nx * u + ny * n]; }; f.o = [nx, ny, 0]; return f; }
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function on(f, a, b, z0, z1, n, L) { poly(f, [[a, z0], [b, z0], [b, z1], [a, z1]], n, L); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function rect(x0, x1, y0, y1) { return K.orient([[s * x0, y0], [s * x1, y0], [s * x1, y1], [s * x0, y1]], true); }
    function cap(r, z, L, down) { if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    // the four fronts; on the long sides u is given as y through the two helpers
    var FR = front(0, 13, 0, 1), EN = front(-s * 5.5, 0, -s, 0), LA = front(s * 5.5, 0, s, 0), BK = front(0, -13, 0, -1);
    function side(f, y0, y1, z0, z1, n, L) { var d = f.o[0]; on(f, Math.min(d * y0, d * y1), Math.max(d * y0, d * y1), z0, z1, n, L); }
    function fx(x0, x1, z0, z1, n, L) { on(FR, Math.min(-s * x0, -s * x1), Math.max(-s * x0, -s * x1), z0, z1, n, L); }

    /* ================= the house ================= */
    // a moulding round a ring: two steps, the upper one further out
    function cornice(r, z, h, lid) { var a = K.offset(r, -.12), b = K.offset(r, -.28), c = K.offset(r, .22); R.walls(a, z - h - .26, z - h, LINE, 0); R.band(r, a, z - h - .26, z - h - .26, LINE); R.walls(b, z - h, z, CORN, 0); cap(b, z - h, LINE, true); if (lid) { R.asRoof(function () { R.band(b, c, z, z, CORN); }); R.walls(c.slice().reverse(), lid, z, LINE, 0); cap(c, lid, ROOF); } }
    var HOUSE = rect(-5.5, 5.5, -13, 13); R.walls(HOUSE, G, 5, WALL, 0); cornice(HOUSE, 5.3, .32, 4.75);
    // a tower: walls, moulding, low tile roof
    function tower(x0, x1, y0, y1) { var r = rect(x0, x1, y0, y1), e, z = 6.5, c = [s * (x0 + x1) / 2, (y0 + y1) / 2], k, m = 5; R.walls(r, G, 6.2, WALL, 0); cornice(r, z, .34, 0); e = K.offset(r, -.45); cap(e, z, LINE, true); R.walls(e, z, z + .1, TILED, 0);
      R.asRoof(function () { for (k = 0; k < 4; k++) { var a = e[k], b = e[(k + 1) % 4], to = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1], 3], h = 1.55; quad([[a, z + .1], [b, z + .1], [c, z + .1 + h]], TILE, to);
        for (var j = 0; j < m; j++) { var t = (j + .1) / m, v = t + .3 / m, M = function (p, q) { return [[p[0] + (c[0] - p[0]) * q, p[1] + (c[1] - p[1]) * q], z + .13 + h * q]; }; quad([M(a, t), M(b, t), M(b, v), M(a, v)], TILED, to); } } }); }
    tower(-7.1, -1.3, 0, 4.8); tower(1.2, 5.9, 8.4, 13.4);
    var TW = 1.6;   // how far the entrance tower stands out (about 2 m in the Las Vegas picture)
    // the red band and the thin line in the plaster, broken by glass and doors
    function trim(fn) { fn(.9, 1.24, .03, RED); fn(3.02, 3.14, .05, LINE); }
    trim(function (a, b, n, L) { side(EN, -13, -5.7, a, b, n, L); side(EN, -.95, 0, a, b, n, L); [[0, .7], [4.1, 4.8]].forEach(function (q) { side(EN, q[0], q[1], a, b, TW + n, L); }); side(EN, 4.8, 5.5, a, b, n, L); side(EN, 12, 13, a, b, n, L); side(LA, -13, 8.4, a, b, n, L); side(LA, 8.4, 13.4, a, b, n + .4, L); on(BK, -5.5, 5.5, a, b, n, L); fx(-5.5, -4.6, a, b, n, L); fx(1.2, 5.9, a, b, .4 + n, L); });
    // the entrance in its tower: two door leaves, side lights, glass over them
    side(EN, 0, 4.8, 3.14, 3.3, TW + .07, LINE); side(EN, .75, 4.05, 0, 3.02, TW + .02, FRAME);
    [[.83, 1.38, .1, 2.25], [3.42, 3.97, .1, 2.25], [.83, 1.38, 2.35, 2.94], [3.42, 3.97, 2.35, 2.94], [1.48, 3.32, 2.35, 2.94], [1.55, 2.35, .12, 2.2], [2.45, 3.25, .12, 2.2]].forEach(function (q, k) { side(EN, q[0], q[1], q[2], q[3], TW + .06, k < 2 ? GLASS : PANE); });
    var SF = front(0, 4.8, 0, 1); on(SF, Math.min(s * 5.6, s * 6.5), Math.max(s * 5.6, s * 6.5), .1, 3, .03, FRAME); on(SF, Math.min(s * 5.65, s * 6.45), Math.max(s * 5.65, s * 6.45), .2, 2.92, .06, GLASS);   // the glass in the tower's side toward the front
    // the three wide windows with their red awnings: the entrance side on both sides of the tower, and the front end
    function glass(fn, a, b, m) { fn(a, b, .88, 2.62, .04, FRAME); for (var k = 0; k < m; k++) { var w = (b - a) / m; fn(a + k * w + .06, a + (k + 1) * w - .06, .95, 2.6, .07, GLASS); } }
    glass(function (a, b, c, d, n, L) { side(EN, a, b, c, d, n, L); }, 5.6, 11.9, 4); glass(function (a, b, c, d, n, L) { side(EN, a, b, c, d, n, L); }, -5.6, -1.05, 2); glass(fx, -4.5, .9, 3);
    function awning(f, a, b) { var n = 1.25, zt = 3.9, z = 3, zl = 2.5, q, w = (b - a) / 12, O = f.o; quad([[f(a, n), z], [f(b, n), z], [f(b, .04), zt], [f(a, .04), zt]], RED, [O[0], O[1], 1]);
      [[a, -1], [b, 1]].forEach(function (e) { quad([[f(e[0], .04), z], [f(e[0], n), z], [f(e[0], .04), zt]], REDD, [-O[1] * e[1], O[0] * e[1], 0]); quad([[f(e[0], .04), zl], [f(e[0], n), zl], [f(e[0], n), z], [f(e[0], .04), z]], WHITE, [-O[1] * e[1], O[0] * e[1], 0]); });
      on(f, a, b, zl, z, n, WHITE); on(f, a, b, z - .05, z + .02, n + .02, RED); on(f, a, b, zl, zl + .05, n + .02, RED);
      for (q = 0; q < 12; q++) { var u = a + (q + .5) * w; poly(f, [[u - .05, zl + .08], [u + .02, zl + .08], [u + .05, zl + .3]], n + .03, RED); poly(f, [[u - .15, zl + .24], [u + .04, zl + .29], [u + .19, zl + .22], [u + .03, zl + .43]], n + .03, RED); }   // the row of small red palms
      quad([[f(a, .04), zl], [f(b, .04), zl], [f(b, n), zl], [f(a, n), zl]], REDD, [0, 0, -1]); }
    var d = EN.o[0]; awning(EN, Math.min(d * 5.4, d * 12.1), Math.max(d * 5.4, d * 12.1)); awning(EN, Math.min(d * -5.8, d * -.85), Math.max(d * -5.8, d * -.85)); awning(FR, Math.min(-s * -4.7, -s * 1.05), Math.max(-s * -4.7, -s * 1.05));
    // the drive-through window, in the tower at the front of that side: assumed, plain
    side(LA, 9.7, 12, .95, 2.75, .44, FRAME); side(LA, 9.8, 10.8, 1.05, 2.65, .47, GLASS); side(LA, 10.9, 11.9, 1.05, 2.65, .47, GLASS);

    /* ================= letters as strokes: points in letter heights, y up; joins are mitred ================= */
    var T = .2, h = T / 2;
    function arc(cx, cy, rx, ry, a, b, m) { var o = [], q, w; for (q = 0; q <= m; q++) { w = (a + (b - a) * q / m) * Math.PI / 180; o.push([cx + rx * Math.cos(w), cy + ry * Math.sin(w)]); } return o; }
    var GL = {
      I: [.2, [[[h, 0], [h, 1]]]], N: [.82, [[[h, 0], [h, 1]], [[.82 - h, 0], [.82 - h, 1]], [[h, .97], [.82 - h, .03]]]], '-': [.34, [[[0, .46], [.34, .46]]]], '.': [.2, [[[0, .47], [.2, .47]]]],
      O: [1.04, [arc(.52, .5, .52 - h, .5 - h, 90, 450, 16)]], U: [.8, [[[h, 1], [h, .4]].concat(arc(.4, .4, .4 - h, .4 - h, 180, 360, 7).slice(1), [[.8 - h, 1]])]], T: [.74, [[[0, 1 - h], [.74, 1 - h]], [[.37, 1 - T], [.37, 0]]]],
      B: [.72, [[[h, 0], [h, 1]], [[T, 1 - h], [.4, 1 - h]].concat(arc(.4, .745, .2, .155, 90, -90, 5).slice(1, -1), [[.4, .56], [T, .56]]), [[T, .5], [.42, .5]].concat(arc(.42, .3, .2, .2, 90, -90, 5).slice(1, -1), [[.42, h], [T, h]])]],
      R: [.76, [[[h, 0], [h, 1]], [[T, 1 - h], [.42, 1 - h]].concat(arc(.42, .68, .22, .22, 90, -90, 6).slice(1, -1), [[.42, .46], [T, .46]]), [[.36, .46], [.65, 0]]]],
      G: [1, [arc(.52, .5, .52 - h, .5 - h, 42, 352, 13), [[.55, .44], [.97, .44]]]], E: [.66, [[[h, 0], [h, 1]], [[T, 1 - h], [.66, 1 - h]], [[T, .5], [.62, .5]], [[T, h], [.66, h]]]]
    };
    function stroke(f, p, m, n, L, w, e) { var k, N = p.length, S = [], loop = N > 3 && Math.hypot(p[0][0] - p[N - 1][0], p[0][1] - p[N - 1][1]) < 1e-6;
      for (k = 0; k < N; k++) { var a = p[k ? k - 1 : loop ? N - 2 : 0], b = p[k < N - 1 ? k + 1 : loop ? 1 : N - 1], c = p[k], x1 = c[0] - a[0], y1 = c[1] - a[1], x2 = b[0] - c[0], y2 = b[1] - c[1]; if (!k && !loop) { x1 = x2; y1 = y2; } if (k === N - 1 && !loop) { x2 = x1; y2 = y1; }
        var l1 = Math.hypot(x1, y1), l2 = Math.hypot(x2, y2), nx = -(y1 / l1 + y2 / l2), ny = x1 / l1 + x2 / l2, q = Math.hypot(nx, ny), cs = q / 2, g = w / 2 / Math.max(.5, cs); nx /= q; ny /= q; var ex = loop ? 0 : !k ? -e : k === N - 1 ? e : 0, X = c[0] + x1 / l1 * ex, Y = c[1] + y1 / l1 * ex; S.push([m(X + nx * g, Y + ny * g), m(X - nx * g, Y - ny * g)]); }
      for (k = 0; k + 1 < N; k++) poly(f, [S[k][0], S[k][1], S[k + 1][1], S[k + 1][0]], n, L); }
    // a word from u0 to u1, its foot at z, letters hh high; g widens every stroke (the dark edge)
    function word(f, t, u0, u1, z, hh, n, L, g) { var W = 0, k, gap = .19; for (k = 0; k < t.length; k++) W += GL[t[k]][0] + (k ? gap : 0); var sx = (u1 - u0) / W, x = 0; for (k = 0; k < t.length; k++) { (function (x) { GL[t[k]][1].forEach(function (p) { stroke(f, p, function (a, b) { return [u0 + (x + a) * sx, z + b * hh]; }, n, L, T + 2 * g, g); }); })(x); x += GL[t[k]][0] + gap; } }

    /* ---- the arrow, in shares of the box: across 0..1, up 0..1. The bent shaft: outer line, middle ridge, inner line; then the head ---- */
    var OUT = [[.3, -.5], [.012, 1.86], [.05, 1.955], [1.05, 1.24]], MID = [[.35, -.5], [.1, 1.735], [.1, 1.735], [1.045, 1.13]], INN = [[.4, -.5], [.18, 1.5], [.18, 1.5], [1.04, 1.02]], HEAD = [[1.08, 1.4], [1.03, .84], [1.175, 1.03]];
    function arrow(f, m, n, r, wall) { var YEL = wall ? YW : YEL0, YELD = wall ? YWD : YELD0; function q(a, L) { quad(a.map(function (e) { var p = m(e[0][0], e[0][1]); return [f(p[0], n + (e[1] ? r : 0)), p[1]]; }), L, f.o); }
      [0, 2].forEach(function (k) { q([[OUT[k]], [OUT[k + 1]], [MID[k + 1], 1], [MID[k], 1]], k ? YEL : YELD); q([[MID[k], 1], [MID[k + 1], 1], [INN[k + 1]], [INN[k]]], k ? YELD : YEL); }); q([[OUT[1]], [OUT[2]], [MID[1], 1]], YEL);
      var c = [1.1, 1.075]; q([[HEAD[0]], [HEAD[2]], [c, 1]], YEL); q([[HEAD[2]], [HEAD[1]], [c, 1]], YELD); q([[HEAD[1]], [HEAD[0]], [c, 1]], YEL); }
    // its edges: closed from the front plane to the back plane
    function edges(f, m, n0, n1) { var r = OUT.concat([HEAD[0], HEAD[2], HEAD[1]], [INN[3], INN[1], INN[0]]), N = r.length, k; for (k = 0; k < N; k++) { var a = m(r[k][0], r[k][1]), b = m(r[(k + 1) % N][0], r[(k + 1) % N][1]), nu = -(b[1] - a[1]), nz = b[0] - a[0], O = f.o; quad([[f(a[0], n0), a[1]], [f(b[0], n0), b[1]], [f(b[0], n1), b[1]], [f(a[0], n1), a[1]]], YELS, [-O[1] * nu, O[0] * nu, nz]); } }

    /* ================= the tall sign ================= */
    (function () { var S = SIGN, a = S.turn * Math.PI / 180, nx = -s * Math.sin(a), ny = Math.cos(a), cx = s * S.x, cy = S.y, F = front(cx, cy, nx, ny), B = front(cx, cy, -nx, -ny), w = S.w, H = S.h, z = S.z, D = S.d / 2, c = .28;
      var mf = function (x, y) { return [(x - .5) * w, z + y * H]; }, mb = function (x, y) { return [(.5 - x) * w, z + y * H]; };
      // the red box with cut corners; the arrow goes into its top and comes out below
      var ring = [[-w / 2 + c, z], [w / 2 - c, z], [w / 2, z + c], [w / 2, z + H - c], [w / 2 - c, z + H], [-w / 2 + c, z + H], [-w / 2, z + H - c], [-w / 2, z + c]], N = ring.length, k;
      [F, B].forEach(function (f) { poly(f, ring, D - .06, BOXS); poly(f, ring.map(function (p) { return [p[0] * .975, z + H / 2 + (p[1] - z - H / 2) * .935]; }), D, BOX);
        [['IN.N.OUT', .545, .345], ['BURGER', .11, .345]].forEach(function (t) { var u = w * .44, zz = z + t[1] * H, hh = t[2] * H; word(f, t[0], -u, u, zz, hh, D + .07, NAVY, .07); word(f, t[0], -u, u, zz, hh, D + .15, LET, 0); }); });
      for (k = 0; k < N; k++) { var p = ring[k], q = ring[(k + 1) % N], nu = q[1] - p[1], nz = -(q[0] - p[0]), O = F.o; quad([[F(p[0], -D + .06), p[1]], [F(q[0], -D + .06), q[1]], [F(q[0], D - .06), q[1]], [F(p[0], D - .06), p[1]]], BOXS, [-O[1] * nu, O[0] * nu, nz]); }
      // one solid arrow: from behind its head is seen on the other side, as the pictures show; the letters read on both faces
      arrow(F, mf, D - .12, .16); arrow(B, mb, D - .12, .16); edges(F, mf, -D + .12, D - .12);
      var px = -.02 * w, pw = 1.05, pd = .5; R.walls(K.orient([F(px - pw, -pd), F(px + pw, -pd), F(px + pw, pd), F(px - pw, pd)], true), G, z, POLE, 0); })();

    /* ---- the arrow and the short name: on the entrance tower, and on the front of the second tower (pictured there only edge-on) ---- */
    [[EN, EN.o[0] * 2.4, TW], [FR, -s * 3.55, .4]].forEach(function (q) { var f = q[0], u0 = q[1], m = function (x, y) { return [u0 + (x - .594) * 2.02, 4.25 + y * .757]; }; arrow(f, m, q[2] + .1, .08, true); word(f, 'IN-N-OUT', u0 - 1.2, u0 + 1.2, 4.25, .45, q[2] + .22, NAME, 0); });
    return R.finish();
  }
});
})();
