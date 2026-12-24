/* Landmark: the buildings in the middle of the big oval at Las Vegas Motor Speedway: the media center on pit road, the ring of
   garages round a courtyard, the two long garages and the scoring tower. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w22.md (2026-12-23).
   - Outlines: as our own map draws them (open map data), read from our page on 2026-12-23.
   - Which building is which: the Speedway's own facility map and infield map of 2026.
   - Form and colors: photographs of 3 March 2024 (media center), 5 November 2018 (all, from the air), and pictures of 2019 and 2025.
   Metres east (x) and north (y) of the point -115.0106, 36.2735, moved by O. */
(function () {
'use strict';
var O = [-10, -30];
VDMModels.define('L-speedway-infield', {
  name: 'Las Vegas Motor Speedway, infield',
  category: 'Tourism',
  lng: -115.010711, lat: 36.27323,
  clear: 0, rot: 0,
  note: 'Outlines: as our own map draws them (open map data), read from our page on 2026-12-23. Heights: fitted by us on photographs of 2018 and 2024, about 1 to 2 m either way. ' +
    'Assumed: the garage doors, the walls no picture shows, the height of the rear part of the media center.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4e2', material: { stone: '#8d857a', glass: '#1d4450', coat: .6, light: '#ffd9a0' } }), P = R.L.paint, i, k;
    var PANEL = P('#8b8f91', .02), PANEL2 = P('#787c7e', .01), WHITE = P('#a5a49e', .02), CONC = P('#86857e', .01), STEELB = P('#66808a', .01), DECK = P('#6d6a61', .01), ROOF = P('#877f70', .01), SLOT = P('#1a2024', .02), DARK = P('#202224', .01), DOOR = P('#3a3d3f', .01), PALE = P('#9a9991', .02),
      BLUE = P('#33557c', .02), REDW = P('#7c2f2c', .02), YELW = P('#a08440', .02), ORAW = P('#99603c', .02), TAN = P('#8c7b66', .01), GREY = P('#7f8080', .01), LET = P('#26282a', .01), TRUSS = P('#2f3f63', .01), TENT = P('#b2b0a8', .03), BLACK = P('#17181a', .01);
    var GL = P('#1b272f', .01), MUL = P('#33424b', .01), LIT = R.L.light('#cfc3a4', .4);
    function mix(a, b, t) { return a + (b - a) * t; }
    function S(p) { return [p[0] - O[0], p[1] - O[1]]; }
    function ring(a) { return K.orient(a.map(S), true); }
    // an upright strip from a to b (site metres), seen from its right-hand side when one walks from a to b
    function strip(a, b, y0, y1, L) { if (!y0) y0 = -1.2; R.walls([S(a), S(b)], y0, y1, L, y0, 0, true); }
    // the wall a to b with its outside on the right; things on it lie e metres in front, s0 to s1 along it in metres
    function onWall(a, b, s0, s1, y0, y1, L, e) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [u[1], -u[0]]; strip([a[0] + u[0] * s0 + n[0] * e, a[1] + u[1] * s0 + n[1] * e], [a[0] + u[0] * s1 + n[0] * e, a[1] + u[1] * s1 + n[1] * e], y0, y1, L); }
    function doors(a, b, w, step, h, L, m) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor((l - 2 * m) / step)), g = (l - n * step) / 2; for (var j = 0; j < n; j++) onWall(a, b, g + j * step + (step - w) / 2, g + j * step + (step + w) / 2, .25, h, L, .06); }

    /* ================= the media center: a tall glass block that leans out toward pit road between two low curved wings ================= */
    var HW = 9.4, HC = 13.5;
    var WN = ring([[-78.7, 49.6], [-90.3, 43.4], [-96.1, 38.1], [-100.4, 32.8], [-105.7, 34.7], [-85, 6], [-73.4, 4], [-78.7, 10.2], [-65.2, 24.6], [-72.9, 31.8], [-67.6, 38.6]]),
      WS = ring([[-123.1, 22.2], [-121.2, 17.4], [-127.4, 11.7], [-133.2, 7.8], [-139, .6], [-133.7, -9.9], [-128.4, -8], [-126, -12.8], [-137.1, -19.1], [-128.9, -32.5], [-113.4, -23.4], [-118.3, -17.6], [-101.9, -7.1], [-97.5, -12.8]]);
    [WN, WS].forEach(function (w) { R.walls(w, -1.2, HW, PANEL, 0); R.cap(w, [], HW - .9, DECK); R.walls(w.slice().reverse(), HW - .9, HW, PANEL2, HW); });
    // the wings' front, north then south: darker joints, a long window high up, two short ones low down
    [[[-90.3, 43.4], [-78.7, 49.6], 1], [[-139, .6], [-133.2, 7.8], 0], [[-133.2, 7.8], [-127.4, 11.7], 0], [[-96.1, 38.1], [-90.3, 43.4], 0]].forEach(function (q) { var a = q[1], b = q[0], l = Math.hypot(b[0] - a[0], b[1] - a[1]); [2.4, 4.6, 7.7].forEach(function (z) { onWall(a, b, .1, l - .1, z, z + .22, PANEL2, .05); }); });
    // the outside of the front is on the north-west: walk it from north to south
    onWall([-78.7, 49.6], [-90.3, 43.4], 7.5, 12.9, 5.6, 6.5, SLOT, .08); onWall([-90.3, 43.4], [-96.1, 38.1], .2, 5.5, 5.6, 6.5, SLOT, .08); onWall([-127.4, 11.7], [-133.2, 7.8], .3, 6.8, 5.6, 6.5, SLOT, .08); onWall([-133.2, 7.8], [-139, .6], .2, 3.8, 5.6, 6.5, SLOT, .08);
    onWall([-133.2, 7.8], [-139, .6], 1.5, 4.5, 1.6, 2.4, SLOT, .08); onWall([-127.4, 11.7], [-133.2, 7.8], 1.6, 4.6, 1.6, 2.4, SLOT, .08);
    // the tall block: glass front leaning out, a grey band on top with the name, a white band along the sides, plain concrete behind
    var F0 = [-123.1, 22.2], F1 = [-105.7, 34.7], u = [.812, .583], v = [.583, -.812];
    function bk(p, d, s) { return [p[0] + v[0] * d + u[0] * (s || 0), p[1] + v[1] * d + u[1] * (s || 0)]; }
    var LEAN = 1.5; function lean(z) { return -LEAN * z / HC; }
    (function (z0, z1, zn) { [[z0, z1, GL], [z1, zn, PANEL2]].forEach(function (q) { var e = q[2] === GL ? 0 : -.12, a = S(bk(F1, lean(q[0]) + e)), b = S(bk(F0, lean(q[0]) + e)), c = S(bk(F1, lean(q[1]) + e)), d = S(bk(F0, lean(q[1]) + e)); R.surface(function (s, t) { return [mix(mix(a[0], b[0], s), mix(c[0], d[0], s), t), mix(mix(a[1], b[1], s), mix(c[1], d[1], s), t), mix(q[0], q[1], t)]; }, 1, 1, q[2], { from: [S(bk(F0, 20, 10))[0], S(bk(F0, 20, 10))[1], 6] }); }); })(0, 10.9, HC);
    // uprights and floor lines on the glass front, and three lit panes
    function onFront(s0, s1, z0, z1, L, e) { var c = [[s0, z0], [s1, z0], [s0, z1], [s1, z1]].map(function (q) { var o = S(bk(F1, lean(q[1]) - e, -q[0])); return [o[0], o[1], q[1]]; }); R.surface(function (s, t) { return [0, 1, 2].map(function (m) { return mix(mix(c[0][m], c[1][m], s), mix(c[2][m], c[3][m], s), t); }); }, 1, 1, L, { from: [S(bk(F0, 30, 10))[0], S(bk(F0, 30, 10))[1], 6] }); }
    for (k = 1; k < 11; k++) onFront(k * 1.945 - .05, k * 1.945 + .05, .1, 10.8, MUL, .05); [3.6, 7.3].forEach(function (z) { onFront(.1, 21.3, z, z + .25, MUL, .07); });
    [[3, 4.1], [8, 7.8], [6, .6]].forEach(function (q) { onFront(q[0] * 1.945 + .15, q[0] * 1.945 + 1.8, q[1], q[1] + 2.6, LIT, .04); });
    // sides: the first 21 m glass with a white band, then concrete
    [[F0, -1], [F1, 1]].forEach(function (q) { var f = q[0], a = bk(f, 0), m = bk(f, 21.5), z = bk(f, 40);
      // the outside must be on the right: the south side is walked from front to back, the north side from back to front
      function w(p, r, y0, y1, L) { if (q[1] < 0) strip(p, r, y0, y1, L); else strip(r, p, y0, y1, L); }
      w(a, m, 0, 11, GL); w(bk(f, -1.4, q[1] * .08), bk(f, 21.5, q[1] * .08), 10.95, HC, WHITE); w(m, z, 0, HC, CONC);
      R.surface(function (s, t) { var y = mix(0, 11, t), p = S(bk(f, lean(y) * (1 - s), 0)); return [p[0], p[1], y]; }, 1, 1, GL, { from: [S(bk(F0, 5, 10))[0], S(bk(F0, 5, 10))[1], 6] }); });
    strip(bk(F1, 40), bk(F0, 40), 0, HC, CONC); strip(bk(F0, 40), bk(F1, 40), 0, HC, CONC); R.cap(ring([bk(F0, -1.5), bk(F0, 40), bk(F1, 40), bk(F1, -1.5)]), [], HC, ROOF);
    [[12, 6, 3, 2.4, 1.3], [20, 15, 2.4, 2.4, 1.5], [30, 9, 5, 3, 1.4]].forEach(function (q) { var p = S(bk(F0, q[0], q[1])); R.box(p[0], p[1], HC, q[2], q[3], q[4], .62, GREY); });
    // the name on the band, letters as strokes
    var ABC = { L: [.6, [[.12, 1, .12, .1], [.05, .1, .58, .1]]], A: [.86, [[.1, 0, .43, 1], [.43, 1, .76, 0], [.22, .32, .64, .32]]], S: [.72, [[.64, .88, .16, .88], [.12, .88, .12, .54], [.12, .52, .6, .5], [.6, .5, .6, .12], [.62, .11, .08, .11]]], V: [.86, [[.1, 1, .43, 0], [.43, 0, .76, 1]]], E: [.66, [[.12, 1, .12, 0], [.12, .9, .6, .9], [.12, .5, .54, .5], [.12, .1, .6, .1]]], G: [.8, [[.7, .88, .14, .88], [.12, .92, .12, .08], [.12, .11, .7, .11], [.66, .08, .66, .5], [.42, .48, .7, .48]]] };
    (function (text, h, z0, s0) { var x = s0, W = .13 * h; for (var j = 0; j < text.length; j++) { var ch = text.charAt(j); if (ch === ' ') { x += .5 * h; continue; } ABC[ch][1].forEach(function (q) { var ax = q[0] * h, ay = q[1] * h, bx = q[2] * h, by = q[3] * h, l = Math.hypot(bx - ax, by - ay) || 1, ex = -(by - ay) / l * W, ey = (bx - ax) / l * W, c = [[ax - ex, ay - ey], [bx - ex, by - ey], [ax + ex, ay + ey], [bx + ex, by + ey]].map(function (p) { var y = z0 + p[1], o = S(bk(F1, lean(y) - .22, -(x + p[0]))); return [o[0], o[1], y]; });
      R.surface(function (s, t) { return [0, 1, 2].map(function (m) { return mix(mix(c[0][m], c[1][m], s), mix(c[2][m], c[3][m], s), t); }); }, 1, 1, LET, { from: [S(bk(F0, 30, 10))[0], S(bk(F0, 30, 10))[1], 12] }); }); x += (ABC[ch][0] + .1) * h; } })('LAS VEGAS', 1.45, 11.55, 7.6);
    // the outside stair at the south end and the bridge to the ring of garages
    (function () { var a = S([-101, -10]), b = S([-88, -34]), w = .62; R.member([a[0], a[1], 4.3], [b[0], b[1], 4.3], 5, .5, DECK); R.member([a[0] + 2.2, a[1] + 1.2, 5.1], [b[0] + 2.2, b[1] + 1.2, 5.1], .1, 1, GREY); R.member([a[0] - 2.2, a[1] - 1.2, 5.1], [b[0] - 2.2, b[1] - 1.2, 5.1], .1, 1, GREY); })();

    /* ================= the ring of garages: colored walls, a walk on top all round, a pale roof set back over it ================= */
    var OUT = [[-104.8, -42.1], [-110.1, -109.8], [-94.2, -129.9], [-23.7, -137.6], [-15.5, -137.1], [7.1, -119.4], [17.2, -131.9], [20.1, -129.5], [10, -116.5], [31.7, -97.8], [42.3, -21.5], [25.4, -.3], [-46.4, 5.9]], GR = OUT.concat([[-47.4, 2.6], [-54.1, 3], [-54.1, -2.2], [-47.9, -2.7], [-47.9, -6.6], [17.2, -12.8], [12.4, -20.5], [15.8, -26.7], [20.1, -31.1], [24, -33.5], [16.8, -99.7], [10, -98.7], [10, -104.5], [-3.5, -116.5], [-9.3, -115.5], [-10.7, -121.3], [-78.2, -116.5], [-79.7, -106.9], [-84, -104.5], [-95.6, -105], [-88.9, -43.5], [-91.7, -43.1], [-90.8, -35.4], [-99, -33.9], [-99.9, -42.1]]);
    var gr = ring(GR), HG = 4; R.walls(gr, -1.2, HG - .5, TAN, 0); R.walls(gr, HG - .5, HG + .02, PALE, HG); R.cap(gr, [], HG, DECK);
    // the four colors on the long outer walls: blue west, red south, yellow east, orange north; dark bay doors in them
    [[OUT[0], OUT[1], BLUE], [OUT[1], OUT[2], BLUE], [OUT[2], OUT[3], REDW], [OUT[4], OUT[5], REDW], [OUT[9], OUT[10], YELW], [OUT[10], OUT[11], ORAW], [OUT[11], OUT[12], ORAW]].forEach(function (q) { var l = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); onWall(q[0], q[1], .05, l - .05, .02, HG - .55, q[2], .04); if (l > 40) doors(q[0], q[1], 3.6, 5.6, 3, DOOR, 3); });
    // the roofs over the walk: a slab on each long side, raised, with a dark gap below
    [[[-97.8, -45], [-103.2, -105.5], 9.6], [[-88.5, -123.5], [-24, -130.2], 9.6], [[25, -95], [34.2, -27], 9.6], [[17.5, -6.4], [-44, -1], 9.6]].forEach(function (q) { var a = S(q[0]), b = S(q[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[1] - a[1], b[0] - a[0]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, n = [-Math.sin(r), Math.cos(r)];
      R.box(cx, cy, HG, l - 3, 6, 2.1, r, DARK); R.box(cx, cy, HG + 2.1, l, q[2], .45, r, PALE, ROOF); R.box(cx, cy, HG + 2.55, l - 1, .5, .3, r, GREY); });
    // the courtyard: two pale low buildings, one smaller, the big white tent under a blue arch of steel
    [[-60, -92, 27, 9, -.1], [-10, -50, 25, 9.5, -.12], [7, -72, 10, 13, .1]].forEach(function (q) { var p = S(q); R.box(p[0], p[1], -1.2, q[2], q[3], 5, q[4], TAN, ROOF); });
    (function () { var c = S([-36, -68.5]), r = 8.5, j, e = []; for (j = 0; j < 8; j++) e.push([c[0] + r * Math.cos(j * Math.PI / 4), c[1] + r * Math.sin(j * Math.PI / 4)]); for (j = 0; j < 8; j++) (function (a, b) { R.surface(function (s, t) { var w = 1 - t; return [mix(c[0], mix(a[0], b[0], s), w), mix(c[1], mix(a[1], b[1], s), w), 3.2 + 6.2 * Math.pow(t, 1.35)]; }, 1, 3, TENT, { from: [c[0], c[1], 1], roof: true }); })(e[j], e[(j + 1) % 8]);
      [.75, -.75].forEach(function (ang) { var pr = null; for (j = 0; j <= 8; j++) { var w = Math.PI * j / 8, x = 12.5 * Math.cos(w), q = [c[0] + x * Math.cos(ang), c[1] + x * Math.sin(ang), .1 + 11.4 * Math.sin(w)]; if (pr) R.member(pr, q, .8, .8, TRUSS); pr = q; } }); })();

    /* ================= the two long garages: pale walls, a row of doors, pale roof with vents ================= */
    function shed(r4, h, base, band, vents) { var q = ring(r4); R.walls(q, -1.2, h * .62, base, 0); R.walls(q, h * .62, h, band, h * .62); R.cap(q, [], h, ROOF); var a = r4[0], b = r4[1], c = r4[2], d = r4[3], lg = Math.hypot(b[0] - a[0], b[1] - a[1]); doors(a, b, 3.8, 7.2, 3, DOOR, 4); doors(c, d, 3.8, 7.2, 3, DOOR, 4);
      for (var j = 0; j < vents; j++) { var t = (j + .5) / vents, m = S([mix((a[0] + d[0]) / 2, (b[0] + c[0]) / 2, t), mix((a[1] + d[1]) / 2, (b[1] + c[1]) / 2, t)]); R.box(m[0], m[1], h, 1.6, 1.6, .9, Math.atan2(b[1] - a[1], b[0] - a[0]), GREY); } }
    // corners walked so that the outside of each long wall is on its right
    shed([[64.5, 109.6], [149.4, 5.9], [165.8, 18.9], [80.4, 122.6]], 5, PALE, WHITE, 9);
    shed([[-178.1, -162.2], [-127.4, -224.1], [-109.8, -209.8], [-160.5, -147.9]], 5.6, P('#5d6f7b', .01), WHITE, 6);

    /* ================= the scoring tower by the last turn: a white post and a tall dark board, nothing written on it ================= */
    (function () { var p = S([166.5, 170]), r = .72; R.box(p[0], p[1], -1.2, 1.3, 1.3, 7.6, r, WHITE); R.box(p[0], p[1], 6.3, 4.4, 1.5, 19.7, r, BLACK, GREY); R.box(p[0], p[1], 24.2, 4.6, 1.7, 1.8, r, GREY); for (k = 0; k < 7; k++) R.box(p[0], p[1], 7.4 + k * 2.4, 4.5, 1.6, .14, r, DOOR); })();

    var r = R.finish();
    // pinholes: each holds the middle of one flat block and none of the points at which the far ground is sampled
    function pin(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(S); }
    r.masks = [pin(-35.8, -78.5, -22.8, -66.6), pin(-108.7, 4.1, -95.7, 12.3), pin(108.7, 59.8, 121.7, 70.6), pin(-148.9, -192.5, -137.4, -179.5)];
    r.plants = [gr, WN, WS, ring([[64.5, 109.6], [149.4, 5.9], [165.8, 18.9], [80.4, 122.6]]), ring([[-178.1, -162.2], [-127.4, -224.1], [-109.8, -209.8], [-160.5, -147.9]])];
    return r;
  }
});
})();
