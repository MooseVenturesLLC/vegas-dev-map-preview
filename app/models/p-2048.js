/* Area15 Expansion (id 2048), "Zone 2: The Terminals", Tourism. Redrawn 2026-12-23 on its right ground: the triangle between Sirius Avenue,
   Meade Avenue and Rancho Drive. Until then the halls stood about 80 m too far west, on the neighbors' warehouses.
   Every corner is read by us from pictures whose cameras were fitted together (method, errors, addresses: models/notes-B.md, 2048):
   - photograph of 15 May 2026 (Wikimedia Commons, "Area15 2026-05-15 1.jpg", CC BY-SA 4.0): wall colors, heights, sign, stairs, frame, ride;
   - aerial of May 2025 (_photos/2048/research/lp-1.jpg): plan and height of the halls, the 747, roof units;
   - Area15's own Zone 2 map (area15.com/map-zone2, read 2026-12-23): which hall is which, the terrace, the foot of the ride.
   Universal Horror Unleashed stands on its outline from open map data (OpenStreetMap contributors, our own Strip file).
   Metres east (x) and north (y) of the project's new map point, -115.18055, 36.13490 (moved 2026-12-23). */
(function () { if (window.DevKit) { DevKit.noCrane = DevKit.noCrane || {}; DevKit.noCrane['2048'] = 1; } })();   // the photograph of 15 May 2026 shows no crane on the site: none beside the ride
VDMModels.define('2048', {
  name: 'Area15 Expansion',
  archetype: 'entertainment halls (expansion beside an existing venue)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  drop: [[-115.180811,36.135904],[-115.180738,36.133691],[-115.180785,36.134841],[-115.180861,36.134123],[-115.180934,36.135386],[-115.180255,36.134692],[-115.180099,36.135558],[-115.180323,36.134141]],
  note: 'The halls of Zone 2, The Terminals, north of Sirius Avenue: on the west side the long hall of Interstellar Arc, the row with the Museum of Ice Cream and two halls north of it; ' +
    'on the freeway side the hall with the AREA15 DISTRICT sign, a terrace, the hall that holds the tail of the 747, and Universal Horror Unleashed; the Eye Dropper ride at the south tip. ' +
    'Places and heights read by us from an aerial of May 2025 and a photograph of 15 May 2026, good to about 1 to 2 m, the ride and the terrace to about 3 m. ' +
    'Assumed: the walls on the west and north sides (plain), the back edge of the terrace, how the 747 is carried at the rear, the paving. Not drawn: the murals, the red A frames, the game terrace beside the ride.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c0', material: 'precast' }), P = R.L.paint;
    var DARK = P('#3b3d3f', .02), PANEL = P('#2b2c2d', .01), CAPS = P('#4b4c4c', .01), INNER = P('#a5a199', .01), UNIT = P('#a29e96', .01), HATCH = P('#7d7b76', .01), OPEN = P('#232425', .01),
      RUST = P('#7f5139', .02), PALE = P('#aeaaa1', .02), BEIGE = P('#a8987c', .02), BASE = P('#5f4c42', .01), WHITE = P('#c4c1ba', .05), STEEL = P('#6b6a67', .02), PINK = P('#96706c', .02), RED = P('#8c352b', .03), JET = P('#d8d5ce', .03), CONC = P('#8f8a81', .01);
    // a wall as a line A to B, outside on the right: at(a, o) = a metres along, o metres out
    function line(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; return { l: l, d: d, n: [d[1], -d[0]], at: function (a, o) { return [A[0] + d[0] * a + d[1] * (o || 0), A[1] + d[1] * a - d[0] * (o || 0)]; } }; }
    function on(w, a, b, z0, z1, L, o) { R.walls([w.at(a, o || .08), w.at(b, o || .08)], z0, z1, L, 0, 0, true); }
    function poly(w, pts, o, L, back) { R.facePoly(pts.map(function (p) { return [w.at(p[0], o), p[1]]; }), L, { toward: [w.n[0] * (back ? -1 : 1), w.n[1] * (back ? -1 : 1), 0] }); }
    // a flat hall: walls, a parapet .8 m high, a white membrane roof behind it
    function hall(ring, H, wall, low) { var r = K.orient(ring, true), q = K.offset(r, .4), z = H - (low || .8); R.walls(r, -1, H, wall, 0);
      R.asRoof(function () { R.band(r, q, H, H, CAPS); R.walls(q.slice().reverse(), z, H, INNER, 0); R.cap(q, [], z, R.L.roof(.15, K.obb(q).rot, false, 3)); }); }
    function units(list, z, w, d, h, rot, L) { list.forEach(function (p) { R.box(p[0], p[1], z, w, d, h, rot, L || UNIT); }); }
    function flight(w, a, z, b, y, o) { var A = w.at(a, o), B = w.at(b, o), m = w.at(a, o + .75), n = w.at(b, o + .75); R.member([A[0], A[1], z], [B[0], B[1], y], 1.5, .35, STEEL, true); R.member([m[0], m[1], z + 1], [n[0], n[1], y + 1], .12, .12, STEEL); }

    /* ================= the ground: one paved lane between the halls, a soft pale ground round them ================= */
    var SITE = [[-42.7, -132], [-33.2, -143.7], [7.3, -146], [14.7, -138.9], [36.3, -78], [85.3, 43.5], [122.8, 127.5], [110.7, 136.9], [-52.2, 147.1], [-59.7, 138.5]];
    R.pad(SITE, { color: '#8d877c', feather: 5, alpha: .6 });
    R.paving([[-31.7, -125.5], [6.3, -131.5], [22.3, -102.5], [2.3, -93], [15.1, -60], [21.3, -26.5], [3.3, -18.5], [9.3, -5], [-0.1, 26], [17.3, 60.5], [30.3, 95.5], [33.3, 102.5], [6.3, 101.5], [-23.9, 90.5], [-20.3, 79], [-17.3, 42.5], [-10.9, -37], [-6.3, -89.8], [-4.3, -115.3], [-32.2, -117.9]], { color: '#989287', size: 3, kerb: false });

    /* ================= west side, south to north ================= */
    // 1. Interstellar Arc: 28 m wide, 79 m long, 18.1 m high, its south wall rising to an arch of 19.7 m
    var A = [[-32.6, -117.3], [-4.8, -114.8], [-6.9, -89.8], [-8.5, -90], [-12.7, -36.2], [-43.3, -37.7], [-37.8, -93.4], [-34.4, -93.2]], s = line(A[0], A[1]), i, arch = [];
    hall(A, 18.1, DARK); for (i = 0; i <= 8; i++) arch.push([s.l * i / 8, 18.1 + 1.6 * (1 - Math.pow(i / 4 - 1, 2))]);
    poly(s, arch, 0, DARK); poly(s, arch, -.4, INNER, true); R.asRoof(function () { for (i = 0; i < 8; i++) { var p = arch[i], q = arch[i + 1]; R.facePoly([[s.at(p[0], 0), p[1]], [s.at(q[0], 0), q[1]], [s.at(q[0], -.4), q[1]], [s.at(p[0], -.4), p[1]]], CAPS, { toward: [0, 0, 1] }); } });
    on(s, 8.5, 10.2, 0, 2.8, OPEN); units([[-34.1, -82.3], [-34.5, -79.1], [-34.8, -76.1], [-35.1, -73.1]], 17.3, 3.4, 2.3, 1.9, .1);
    units([[-23.7, -72.5], [-20, -71.9], [-24.1, -68.1], [-20.6, -67.4], [-24.7, -63.6], [-21, -63.1], [-25, -59], [-21.5, -58.4], [-25.1, -54.8], [-21.8, -54.2], [-22, -98.7], [-18, -98.2], [-21, -103.4], [-17.4, -103.2], [-20.6, -108], [-17.1, -107.7]], 17.3, 2.1, 1.5, .45, .1, HATCH);
    // 2. the row with the Museum of Ice Cream: 15 m high, dark bays, its front rising to a low peak of 16.5 m
    var B = [[-32.5, -37.3], [-11.4, -37.4], [-17.8, 42.7], [-38.8, 41.8]], e = line(B[1], B[2]), pk = [[30, 15], [54, 16.5], [78, 15]];
    hall(B, 15, DARK, 1.3); poly(e, pk, 0, DARK); poly(e, pk, -.4, DARK, true); for (i = 0; i < 9; i++) { on(e, 9.2 + 7.95 * i, 15.4 + 7.95 * i, 7.7, 11.5, PANEL); on(e, 9.2 + 7.95 * i, 15.4 + 7.95 * i, .2, 5, PANEL); }
    units([[-28.4, -10.1]], 13.7, 7, 3, 3, -.03, DARK);
    // the tall pink frame of the Museum of Ice Cream at the corner of halls 1 and 2
    var G = [[-9.3, -45.9], [-10.4, -36.3]]; G.forEach(function (p) { R.box(p[0], p[1], 0, .8, .8, 24.1, 0, PINK); }); [23.7, 16.5].forEach(function (z) { R.member(G[0].concat(z), G[1].concat(z), .7, .8, PINK); });
    // 3. the rust-colored hall, 16.1 m
    var C = [[-50.1, 50.5], [-40.1, 50.7], [-38.8, 41.8], [-17.8, 42.7], [-20.9, 79.4], [-52.7, 78.9]], c = line(C[3], C[4]);
    hall(C, 16.1, RUST); for (i = 0; i < 4; i++) { on(c, 3 + 8.4 * i, 9.2 + 8.4 * i, 8, 12.4, PANEL); on(c, 3 + 8.4 * i, 9.2 + 8.4 * i, .2, 4.6, PANEL); }
    // 4. the pale hall at the north end, 17.1 m, an L
    hall([[-55, 92.7], [-24.2, 91.3], [-24.4, 102.3], [5.8, 101.8], [5.5, 138.7], [-57.3, 140.5]], 17.1, PALE); units([[-46.1, 133]], 16.3, 15, 3, 2.3, -.03, PALE);

    /* ================= freeway side, south to north ================= */
    // 5. the hall with the AREA15 DISTRICT sign: 34 by 23 m, 15.5 m high, few small windows, a stair outside
    var D = [[3.3, -92.2], [24.6, -100.7], [37.2, -69.3], [15.9, -60.5]], f = line(D[1], D[2]), g = line(D[0], D[1]), a;
    hall(D, 15.5, DARK); units([[17, -73.5], [15.2, -77.6], [13.4, -81.7], [11.9, -85.8], [20, -80.1], [18.4, -83.7], [16.7, -87.9]], 14.7, 2.1, 1.5, .45, 1.19, HATCH);
    [.9, 7.1, 23.8].forEach(function (x) { on(f, x - .8, x + .8, 8.5, 9.6, OPEN); }); on(f, 22.4, 26, 0, 3.1, OPEN); on(g, 2.1, 8.1, 7.8, 11.5, OPEN); on(g, 2.1, 8.1, 0, 3.6, OPEN); on(g, 12, 13.1, 0, 2.2, OPEN); on(g, 18, 19.1, 0, 2.2, OPEN);
    var fr = Math.atan2(f.d[1], f.d[0]); a = f.at(-.6, .9); R.box(a[0], a[1], 7.6, 3.4, 1.6, .3, fr, STEEL); a = f.at(-1.9, .9); R.box(a[0], a[1], 0, .4, 1.4, 7.6, fr, STEEL); flight(f, 1.1, 7.8, 16, .1, .9);
    [[16, 33.6, 12.1, 12.35], [16, 33.6, 14.95, 15.2], [16, 16.25, 12.35, 14.95], [24.7, 24.95, 12.35, 14.95], [32.4, 32.65, 12.35, 14.95]].forEach(function (q) { on(f, q[0], q[1], q[2], q[3], WHITE, .1); });
    function name(w, x, z, wd, h, t) { var q = w.at(x, .14); R.text([q[0], q[1], z], [w.d[0], w.d[1], 0], [0, 0, 1], wd, h, { name: t, style: 'painted', albedo: '#c4c1ba', k: .05 }); } name(f, 20.45, 13.65, 7.6, 2.5, 'AREA15'); name(f, 28.7, 13.65, 6.6, 1.9, 'DISTRICT');
    // 6. the hall that holds the tail of the 747, 15.1 m, and the terrace in front of it, 7.5 m
    var E = [[3.9, -17.8], [40.7, -35.3], [45.4, -24.1], [10, -6.1]], h = line(E[0], E[1]);
    hall(E, 15.1, DARK, 1.2); units([[19.6, -21], [22.1, -21.9], [24.9, -20.1], [26.3, -23.9], [29.6, -23.9], [33.7, -25.9]], 13.9, 1.8, 1.8, 1.9, -.44, WHITE);
    on(h, 2.2, 7.4, 9.2, 12.4, OPEN); on(h, 21.2, 27, 8, 12, OPEN); on(h, 30.6, 38.6, 8, 12, OPEN);
    var TR = K.orient([[20.7, -62.4], [28.5, -65.6], [40.6, -35.4], [24.7, -27.8], [23.3, -39.5]], true), MS = R.L.mesh('#6b6a67', .6, .12); R.walls(TR, -1, 7.5, DARK, 0); R.cap(TR, [], 7.5, CONC); R.walls(TR, 7.5, 8.6, MS, 7.5); R.walls(TR.slice().reverse(), 7.5, 8.6, MS, 7.5);
    var t = line([28.5, -65.7], [40.7, -35.3]); flight(t, 16.8, 7.5, 13.1, 5.2, .9); flight(t, 13.1, 5.2, 6.3, 1.4, .9); flight(t, 9.1, 2.2, 14.8, .1, 2.6);
    // 7. Universal Horror Unleashed: flat ends of 10.9 and 12.6 m, a gabled middle with its ridge at 16.5 m
    var U = [[111.7, 109.2], [55.9, 137.3], [34.7, 93.3], [31.5, 94.9], [15.1, 61.9], [18.2, 60.9], [0.5, 26.7], [57, 0.1]], E1 = [73.4, 32.7], E2 = [89.8, 65.6], EP = [81.6, 49.2], WP = [23.3, 78.4], RF = R.L.roof(.15, 1.107, false, 3);
    hall([U[6], U[7], E1, U[5]], 10.9, BEIGE); hall([U[2], E2, U[0], U[1]], 12.6, BEIGE);
    [[E1, E2], [U[3], U[4]], [U[4], U[5]], [U[2], U[3]]].forEach(function (w) { R.walls(w, -1, 11, BEIGE, 0, 0, true); });
    R.facePoly([[E1, 11], [E2, 11], [EP, 16.5]], BEIGE, { toward: [.9, -.45, 0] }); R.facePoly([[U[3], 11], [U[4], 11], [WP, 16.5]], BEIGE, { toward: [-.9, .45, 0] });
    R.asRoof(function () { R.facePoly([[U[4], 11], [E1, 11], [EP, 16.5], [WP, 16.5]], RF, { toward: [0, 0, 1] }); R.facePoly([[E2, 11], [U[3], 11], [WP, 16.5], [EP, 16.5]], RF, { toward: [0, 0, 1] }); });
    [line(U[7], U[0]), line(U[6], U[7])].forEach(function (w) { on(w, .3, w.l - .3, 0, 2.6, BASE); });
    units([[18.7, 20.9], [23.3, 18.9], [32.3, 14.7], [51.6, 5.2], [54.9, 3.9]], 10.1, 2.2, 3.4, 1.9, -.44, WHITE); units([[56.3, 125.5], [60.3, 123.5], [64.3, 121.5], [81.9, 112.9], [87.3, 110.3], [92.3, 107.7]], 11.8, 2.6, 3, 2, -.46, WHITE);

    /* ================= the 747: nose to the south-west 9 m up, the tail end inside hall 6 ================= */
    var N0 = [-1.2, -60.2], ux = .461, uy = .888, LEN = 42, rad = 3.25;
    function at(x, v, z) { return [N0[0] + ux * x + uy * v, N0[1] + uy * x - ux * v, z]; }          // x metres back from the nose, v metres to the freeway side
    function mid(x) { return 9.6 - .05 * x; }
    function sm(x, a, b) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
    R.surface(function (p, q) { var x = LEN * p * (.35 + .65 * p), w = x < 9 ? rad * Math.sqrt(Math.max(0, 1 - Math.pow(1 - x / 9, 2.1))) : rad, an = q * 2 * Math.PI, up = w + 1.35 * sm(x, 1.5, 7) * (1 - sm(x, 20, 30)), z = Math.sin(an), nose = -.65 * Math.pow(1 - Math.min(1, x / 9), 1.5);
      return at(x, Math.cos(an) * w, mid(x) + nose + z * (z > 0 ? up : w)); }, 18, 14, JET, { from: at(20, 0, mid(20)) });
    [-1, 1].forEach(function (v) { var k = .24, q = at(13.9, v * (rad * Math.cos(k) + .2), mid(13.9) + rad * Math.sin(k));
      R.text(q, [v * ux, v * uy, -.05 * v], [-v * Math.sin(k) * uy, v * Math.sin(k) * ux, Math.cos(k)], 7.6, 2.4, { name: 'AREA15', style: 'painted', albedo: '#a02c26', k: .05 });
      var r = [at(24, v * 2.6, mid(24) - 1.7), at(33, v * 2.6, mid(33) - 1.7), at(34.5, v * 10.6, mid(33) - 1), at(30, v * 10.6, mid(33) - 1)], low = function (z) { return [z[0], z[1], z[2] - .8]; }, F = function (l, d) { R.facePoly(l.map(function (z) { return [[z[0], z[1]], z[2]]; }), JET, d); };   // the stub of a wing
      F(r, { toward: [0, 0, 1] }); F(r.map(low), { down: true }); [[3, 0], [2, 3], [1, 2]].forEach(function (m, j) { F([r[m[0]], r[m[1]], low(r[m[1]]), low(r[m[0]])], { toward: j === 1 ? [v * uy, -v * ux, 0] : [(j ? 1 : -1) * ux, (j ? 1 : -1) * uy, 0] }); });
      R.member(at(3.4, v * .55, mid(3) + 2.1), at(4.6, v * 2, mid(4) + 2.3), .1, .75, OPEN); });
    a = at(6.2, 0, 0); R.box(a[0], a[1], 0, 1.8, 1.8, 4.2, 1.09, CONC); R.box(a[0], a[1], 4.2, .7, .7, 2.6, 1.09, STEEL);
    [-2.2, 2.2].forEach(function (v) { a = at(33, v, 0); R.box(a[0], a[1], 0, 1, 1, 5, 1.09, CONC); });

    /* ================= Eye Dropper, the drop ride at the south tip: a white lattice mast, 56.4 m to the top ================= */
    var RD = [-2.5, -133.9], X = RD[0], Y = RD[1], hw = 1.25, cr = [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]], st = 5.4, j;
    cr.forEach(function (p) { R.box(X + p[0], Y + p[1], 0, .34, .34, 54.4, 0, WHITE); });
    for (j = 0; j < 10; j++) for (i = 0; i < 4; i++) { var o = cr[i], n = cr[(i + 1) % 4], fl = j % 2; R.member([X + (fl ? n : o)[0], Y + (fl ? n : o)[1], j * st + .3], [X + (fl ? o : n)[0], Y + (fl ? o : n)[1], (j + 1) * st + .3], .2, .2, WHITE); }
    R.box(X, Y, 0, .9, .9, 54.4, 0, OPEN); R.lathe(X, Y, [[1.6, 54.2], [2.35, 54.5], [2.35, 56.4], [.05, 56.4]], 8, OPEN);
    R.lathe(X, Y, [[3.9, 2.6], [3.9, 2.9], [1.2, 3.5]], 10, RED);

    /* ================= young trees along the lane, as the pictures of the finished lane show ================= */
    R.trees([[-4.2, -27.5], [-5.7, -15.5], [-7.2, -3.5], [-8.7, 10.5], [-10.2, 24.5], [-1.7, -21.5], [9.3, -51.5]], 'tree', { h: 5 });
    R.site(SITE, { pad: false, feather: 5 });
    return R.finish();
  }
});
