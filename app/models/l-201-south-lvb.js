/* Landmark: the former post office at 201 South Las Vegas Boulevard, corner of Carson Avenue. Not a project: no dot, no card.
   Sources and every figure: models/notes-201-south-lvb.md (2026-12-23).
   - Outline: OpenStreetMap way 204736402, which draws the roof with every beam end and every scallop between them.
   - Look and heights: two Wikimedia Commons photographs, 2015-02-20 (from the corner: the Boulevard and Carson sides) and 2018-07-24 (looking up along the Carson side).
   In no picture, left plain: the wall under the roof on the south and east sides, and the roof itself.
   Drawn in the building's own grid: u along Carson Avenue toward the east-south-east, v toward Carson; 0,0 at the roof's south-west corner. */
(function () {
'use strict';
VDMModels.define('L-201-south-lvb', {
  name: '201 South Las Vegas Boulevard',
  category: 'Non-Tourism',
  lng: -115.141258, lat: 36.1677,
  clear: 8, rot: -27.9,
  note: 'Outline: OpenStreetMap way 204736402 (saved 2026-12-22). Look and heights: Wikimedia Commons photographs of 2015-02-20 and 2018-07-24 (roof edge 12.7 m, taller block ' +
    '17.5 m, measured by us; the City of Las Vegas layer gives 40 ft, 12.2 m). The south and east walls and the roof are in no picture: plain; the roof edge with its beam ends ' +
    'runs round all sides on the OpenStreetMap outline. The signs of 2015 are left off.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#c2b294', glass: '#23282d', coat: .35, light: '#ffe2ae' } });
    function g(u, v) { return [u - 19.68, v - 15.4]; }
    var G = 2.8, NV = 26.5, SV = 1.7, EU = 36, NG = 28.4, ZS = 11.95, ZB = 11.75, ZF = 11.85, ZT = 12.72, UN = [3.05, 7.1, 11.2, 15.4, 19.5, 23.6, 27.75, 31.8, 36.1], US = [3.05, 7.1, 11.2, 15.4, 19.5, 23.6, 27.75, 31.7], VW = [26.2, 22.35, 18.5, 14.65, 10.8, 7, 3.2], VE = [.5, 4.7, 8.7, 12.7], i, j;
    var TAN = R.L.paint('#b8a688', .02), TANW = R.L.paint('#b3a083', .02), TANS = R.L.paint('#ba9e76', .02), TANB = R.L.paint('#b09c7d', .02), COL = R.L.paint('#c0ad8c', .02), COLS = R.L.paint('#c4ab84', .02), PALE = R.L.paint('#c3bcad', .02), PALES = R.L.paint('#b9b2a3', .02), SOFF = R.L.paint('#a39a88', .01), BEAM = R.L.paint('#948a78', .01), JNT = R.L.paint('#7d705a', .01), MULL = R.L.paint('#a9aaa6', .02),
      DECK = R.L.paint('#9b958a', .01), BASE = R.L.paint('#8f8675', .01), POLE = R.L.paint('#8a867e', .02), STEEL = R.L.paint('#b4b6b4', .02);
    function gl(lit, alb) { return R.facade('glass', { H: 40, lit: lit, albedo: alb, coat: .12, light: '#ffe2ae' }); }
    var GLASS = [gl(.05, '#262b31'), gl(.3, '#22272c'), gl(.12, '#2b3138'), gl(.08, '#20252a')];

    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function F(u0, v0, u1, v1) { return face(g(u0, v0), g(u1, v1)); }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    function ring(p) { return K.orient(p.map(function (q) { return g(q[0], q[1]); }), true); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (Math.floor(run / 3) % 97) + 1.5 * (run % 3), true); }

    /* ================= the dark glass walls: seven bands of panes, thin pale bars ================= */
    var TR = [.3, 1.18, 3.56, 4.91, 5.63, 7.64, 8.98, 9.71, 11.72];
    function glass(f, ms, doors) { for (var m = 1; m < ms.length; m++) { var door = doors.indexOf(m) >= 0; for (var t = 1; t < TR.length; t++) { if (door && t < 3) continue; pane(f, ms[m - 1], ms[m], 0, TR[t - 1], TR[t], t === 1 ? GLASS[3] : GLASS[Math.floor(R.rand() * 4)]); }
        if (door) { pane(f, ms[m - 1], ms[m], 0, 2.5, 3.56, GLASS[3]); var c = (ms[m - 1] + ms[m]) / 2; [[ms[m - 1] + .1, c - .06], [c + .06, ms[m] - .1]].forEach(function (d) { pane(f, d[0], d[1], 0, .3, 2.4, GLASS[1]); }); flat(f, ms[m - 1], ms[m], .03, 2.36, 2.5, STEEL); [ms[m - 1], c - .06, ms[m] - .12].forEach(function (s) { flat(f, s, s + .12, .03, .3, 2.4, STEEL); }); } }
      TR.slice(1).forEach(function (z, k) { for (var m = 1; m < ms.length; m++) if (k > 0 || doors.indexOf(m) < 0) flat(f, ms[m - 1], ms[m], .04, z - .04, z + .04, MULL); }); ms.forEach(function (s) { flat(f, Math.max(0, s - .04), Math.min(f.l, s + .04), .045, .3, TR[8], MULL); });
      flat(f, 0, f.l, 0, TR[8], ZS, TANW); flat(f, 0, f.l, .02, 0, .3, BASE); }
    var W = F(G, NV, G, SV), N = F(NG, NV, G, NV), NE = F(EU, NV, NG, NV), S = F(G, SV, EU, SV), E = F(EU, SV, EU, NV);
    glass(W, [NV, 25.8, 23.85, 21.9, 19.95, 18, 16, 14, 12.1, 10.13, 8.2, 6.26, 4.3, 2.47, SV].map(function (v) { return NV - v; }), [2, 7]);
    glass(N, [NG, 26.7, 24.6, 22.55, 20.45, 18.45, 16.4, 14.3, 12.2, 10.15, 8, 5.9, G].map(function (u) { return NG - u; }), [2]);
    flat(NE, 0, NE.l, 0, 0, ZS, TAN); [S, E].forEach(function (f) { flat(f, 0, f.l, 0, 0, ZS, TANS); });
    // corner posts of the glass
    [[G, NV], [G, SV]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], 0, .2, .2, ZS, 0, POLE, POLE); });

    /* ================= the roof edge: beam ends, and shallow hollow curves between them ================= */
    var NB = 29.72, WB = -.42, SB = -.35, EB = 36.95;
    function scal(a, b, s) { var o = [], n = 6, k = Math.min(1, Math.abs(b - a) / 4), e = b > a ? .2 : -.2; a += e; b -= e; for (var q = 0; q <= n; q++) { var t = q / n * 2 - 1; o.push([a + (b - a) * q / n, s * k * (1 - t * t)]); } return o; }
    var out = [];
    function run1(ts, sag, fn) { for (var q = 1; q < ts.length; q++) scal(ts[q - 1], ts[q], sag).forEach(function (p) { out.push(fn(p[0], p[1])); }); }
    // round the roof, south-west corner first, going east, north, west, south
    run1([WB - .2].concat(US, [EB + .2]), .3, function (s, d) { return [s, SB + d]; }); run1([SB - .2].concat(VE, [14.5]), .2, function (s, d) { return [EB - d, s]; }); out.push([EB, 14.3], [EB, 24.3]); out.push([EB, NB]); run1([EB].concat(UN.slice().reverse(), [WB - .2]), .3, function (s, d) { return [s, NB - d]; }); run1([NB + .2].concat(VW, [SB - .2]), .12, function (s, d) { return [WB + d, s]; });
    out = out.filter(function (p, n) { var q = out[(n + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > .03; });
    var OR = out.map(function (p) { return g(p[0], p[1]); }), IN = [[.35, .45], [36.2, .45], [36.2, 28.95], [.35, 28.95]].map(function (p) { return g(p[0], p[1]); });
    R.walls(OR, ZF, ZT, PALE, ZF, 0); R.cap(OR, [], ZF + .02, SOFF, true); R.cap(OR, [IN], ZT, PALES); R.walls(IN.slice().reverse(), ZT - .3, ZT, PALES, 0, 0); R.cap(IN, [], ZT - .3, DECK);
    /* beams: under the soffit from the wall out, then the end block standing a little higher than the edge */
    function beam(a, b, end, ax) { var wd = .4, lo = Math.min(a, end), hi = Math.max(a, end), m = (lo + hi) / 2, p = ax === 'v' ? g(b, m) : g(m, b); R.box(p[0], p[1], ZB, ax === 'v' ? wd : hi - lo, ax === 'v' ? hi - lo : wd, ZF + .03 - ZB, 0, BEAM, BEAM); var q = K.rect(p[0], p[1], ax === 'v' ? wd : hi - lo, ax === 'v' ? hi - lo : wd, 0); R.cap(q, [], ZB, BEAM, true);
      var s = end > a ? 1 : -1, c = end - s * .4, e = ax === 'v' ? g(b, c) : g(c, b); R.box(e[0], e[1], ZB, ax === 'v' ? wd : .8, ax === 'v' ? .8 : wd, 12.8 - ZB, 0, PALE, PALES); }
    UN.forEach(function (u) { beam(NV, u, 30.08, 'v'); }); US.forEach(function (u) { beam(SV, u, -.72, 'v'); }); VW.forEach(function (v) { beam(G, v, -.74, 'u'); }); VE.forEach(function (v) { beam(EU, v, 37.5, 'u'); });

    /* ================= the columns: widest at a joint near mid height, thinner to the roof and to the ground ================= */
    function frus(p, w0, w1, z0, z1, L) { var a = w0 / 2, b = w1 / 2, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (var k = 0; k < 4; k++) { var q = c[k], r = c[(k + 1) % 4]; R.facePoly([[[p[0] + q[0] * a, p[1] + q[1] * a], z0], [[p[0] + r[0] * a, p[1] + r[1] * a], z0], [[p[0] + r[0] * b, p[1] + r[1] * b], z1], [[p[0] + q[0] * b, p[1] + q[1] * b], z1]], L, { from: [p[0], p[1], (z0 + z1) / 2] }); } }
    function column(u, v, L) { var p = g(u, v); R.cyl(p[0], p[1], .09, 0, .26, 6, JNT); frus(p, .36, .5, .26, 4.93, L); frus(p, .5, .4, 4.93, 4.99, JNT); frus(p, .4, .5, 4.99, 5.05, JNT); frus(p, .5, .34, 5.05, 11.6, L); R.box(p[0], p[1], 11.6, .24, .24, .16, 0, JNT, JNT); }
    UN.forEach(function (u) { column(u, 28.84, COL); }); VW.forEach(function (v) { column(.53, v, COL); }); US.forEach(function (u) { column(u, .49, COLS); });

    /* ================= the taller blank block at the east end, partly on the roof ================= */
    var AN = [[31.2, 14.3], [39.8, 14.3], [39.8, 16.8], [42.9, 16.8], [42.9, 24.3], [31.2, 24.3]].map(function (p) { return g(p[0], p[1]); }), HA = 17.45, AI = K.offset(AN, .3); R.walls(AN, 0, HA, TANB, 0, 0); R.cap(AN, [AI], HA, PALES); R.walls(AI.slice().reverse(), HA - .4, HA, TANW, 0, 0); R.cap(AI, [], HA - .4, DECK);

    /* the low planter wall and the flagpole at the corner (the sign of 2015 on it left off) */
    var pa = g(-1.3, 33.4), pb = g(-2.6, 28.2), pl = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]); R.box((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, 0, pl, .4, .95, Math.atan2(pb[1] - pa[1], pb[0] - pa[0]), TAN, PALES);
    var fp = g(-.6, 30.9); R.lathe(fp[0], fp[1], [[.09, 0], [.05, 11.7], [.1, 11.75], [.02, 11.95]], 6, POLE);

    /* the tall fan palms of the photographs, in a row on Carson Avenue and a few on the Boulevard */
    var TRK = R.L.paint('#6f6354', .02), SHAG = R.L.paint('#5e4d3e', .02), LEAF = [R.L.leaf('#56683a', .4), R.L.leaf('#485c33', .4), R.L.leaf('#667143', .4)];
    function fan(u, v, h, rad, dx, dy) { var p = g(u, v), a0 = R.rand() * 6.28, zc = h - rad * .95, zs = h * (.32 + .2 * R.rand()), X = dx || 0, Y = dy || 0; function sg(z) { var t = z / zc; return [p[0] + X * t * t, p[1] + Y * t * t]; }
      var prof = [[.3, 0], [.2, .8], [.19, zs], [.29, zs + .7], [.26, (zs + zc) / 2], [.32, zc - 1.1], [.14, zc]]; for (var q = 1; q < prof.length; q++) { var A = prof[q - 1], B = prof[q], ca = sg(A[1]), cb = sg(B[1]); (function () { R.surface(function (s, t) { var a = t * 6.2832, r = A[0] + (B[0] - A[0]) * s; return [ca[0] + (cb[0] - ca[0]) * s + Math.cos(a) * r, ca[1] + (cb[1] - ca[1]) * s + Math.sin(a) * r, A[1] + (B[1] - A[1]) * s]; }, 1, 6, q < 3 ? TRK : SHAG, { from: [(ca[0] + cb[0]) / 2, (ca[1] + cb[1]) / 2, (A[1] + B[1]) / 2] }); })(); }
      var c0 = sg(zc); for (q = 0; q < 24; q++) { var a = a0 + q * 2.4, up = 1.5 - q * .075, c = Math.cos(a), s = Math.sin(a), e = Math.cos(up), f = Math.sin(up), l1 = rad * (.4 + .12 * R.rand()), l2 = rad * (.6 + .12 * R.rand());
        (function () { R.surface(function (x, t) { var w = (t - .5) * 2.7, k = x * l2 * (Math.round(t * 8) % 2 ? .66 : 1), d = l1 + k * Math.cos(w), m = k * Math.sin(w); return [c0[0] + c * e * d - s * m, c0[1] + s * e * d + c * m, zc + f * d - .16 * x * x * rad - Math.abs(m) * .5]; }, 1, 8, LEAF[q % 3], { both: true }); })(); } }
    [[31, 15.1], [27.5, 15.4], [23.8, 14.7], [19.2, 14.4], [16, 14.1], [12, 14.1], [8.6, 14.7], [5, 14.9]].forEach(function (q, n) { fan(q[0], 31.6, q[1], 1.55, (n % 3 - .3) * .9, (n % 2) * .4); });
    fan(-2, 25.3, 14.3, 1.6, .3, -.3); fan(-2, 21.1, 15.2, 1.6, .2, -.5); fan(-2, 7, 14.2, 1.5, 0, .1); fan(-1, 30.2, 7.3, 1.3);
    [[2.4, 30.6], [6.6, 30.7], [10.4, 30.7], [14, 30.7], [17.6, 30.7], [21.6, 30.7], [25.6, 30.7], [29.4, 30.7], [33, 30.7], [-1.3, 28.8], [-.4, 31.6]].forEach(function (q, n) { var p = g(q[0], q[1]); [[0, 0, .6], [.7, .1, .48], [-.6, -.1, .44]].forEach(function (b, m) { R.lathe(p[0] + b[0], p[1] + b[1], [[b[2] * .7, 0], [b[2], .25], [b[2] * .7, .5], [.04, .68]], 6, R.L.leaf((n + m) % 2 ? '#3f4f2c' : '#4d5a33', .25), n + m); }); });

    var r = R.finish();
    r.masks = [K.offset(ring([[-.3, 0], [36.8, 0], [36.8, 14.3], [39.8, 14.3], [39.8, 16.8], [42.9, 16.8], [42.9, 24.3], [36.8, 24.3], [36.8, 29.5], [-.3, 29.5]]), -.15)];
    if (/[?&]lmstats=(1|201)/.test(location.search)) console.log('LMSTATS L-201-south-lvb tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
