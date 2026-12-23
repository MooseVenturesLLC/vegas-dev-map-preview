/* Landmark: the old casino of the Lake Las Vegas village and the parking garage beside the Hilton. Not a project: no dot, no card.
   Sources and every figure: models/notes-zip-w9.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Look and heights: one aerial photograph from the Library of Congress, seen from the south, its squashed copy put right before measuring.
   Drawn in plain metres, x east, y north, from the group's own zero (36.1015, -114.9305); X0 and Y0 take that to the place point.
   Heights are metres above the lake, as in the bridge's and the hotel's models.
   THE LAND: our map's ground at the south side lies 5 to 10 m above the real ground there. At their measured heights these two would be buried, so
   the garage is lifted 5.8 m (LG) and the casino 9.5 m (LC): each is right in itself, and both stand too high against the hotel. NOT draped. */
(function () {
'use strict';
VDMModels.define('L-lake-las-vegas-old-casino', {
  name: 'Lake Las Vegas, old casino and garage',
  category: 'Non-Tourism',
  lng: -114.930945, lat: 36.101392,
  clear: 0, rot: 0, drape: false,
  note: 'Outline: as our own map draws it (open map data, read 2026-12-23). Roofs, colors and heights follow one aerial photograph from the Library of Congress. ' +
    'Lifted to stand on our map\'s land, which is higher here than the real ground (garage 5.8 m, casino 9.5 m). ASSUMED: every wall that faces north or west, drawn plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#e2d0a4', glass: '#3c4850', coat: .35, light: '#ffe2ae' } });
    var X0 = -40, Y0 = -12, G = -19.1, LG = 5.8, LC = 9.5, LF = 0;
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var CR = P('#e3cfa6'), ORA = P('#c9975a'), TER = P('#c98f6c'), TRM = P('#eadfc6'), SOF = P('#7a6852'), DARK = P('#38332e', .01), WHT = P('#8b8780'), GRY = P('#7d7973'), DECK = P('#837f78'), LINE = P('#aeaba3'), RAMP = P('#75716b'), POLE = P('#d8d6cc', .01);
    var TC = ['#9c6c52', '#98684e', '#9f7056', '#9a6a51', '#96664c', '#9d6b54'].map(function (c) { return R.L.tile(c, 2, .02); });
    function q2(p) { return [p[0] - X0, p[1] - Y0]; }
    function poly(p, L, o) { R.facePoly(p.map(function (q) { return [q2(q), q[2] + G + LF]; }), L, o); }
    function wal(p, z0, z1, L, open) { R.walls(p.map(q2), z0 + G + LF, z1 + G + LF, L, z0 + G + LF, 0, open); }
    function cap(p, z, L) { R.asRoof(function () { R.cap(p.map(q2), [], z + G + LF, L); }); }
    function box(x, y, w, d, z0, z1, L, T, rot) { R.box(x - X0, y - Y0, z0 + G + LF, w, d, z1 - z0, rot || 0, L, T || L); }
    function fc(A, B) { var x = B[0] - A[0], y = B[1] - A[1], l = Math.hypot(x, y); x /= l; y /= l; return { l: l, n: [y, -x, 0], p: function (a, o, z) { return [A[0] + x * a + y * (o || 0), A[1] + y * a - x * (o || 0), z]; } }; }
    function flat(f, a0, a1, o, z0, z1, L) { var A = f.p(a0, o), B = f.p(a1, o); wal([[A[0], A[1]], [B[0], B[1]]], z0, z1, L, true); }
    function arch(f, c, w, o, z0, z1, L) { var r = w / 2, zs = z1 - r, p = [f.p(c - r, o, z0), f.p(c + r, o, z0)], i; for (i = 0; i <= 7; i++) { var t = Math.PI * i / 7; p.push(f.p(c + r * Math.cos(t), o, zs + r * Math.sin(t))); } poly(p, L, { toward: f.n }); }
    function tiles(A, B, C, D, nu, nv) { function mix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; } var i, k;
      R.asRoof(function () { for (k = 0; k < nv; k++) { var a = mix(A, D, k / nv), b = mix(B, C, k / nv), c = mix(B, C, (k + 1) / nv), d = mix(A, D, (k + 1) / nv); for (i = 0; i < nu; i++) { var q = [mix(a, b, i / nu), mix(a, b, (i + 1) / nu), mix(d, c, (i + 1) / nu), mix(d, c, i / nu)]; if (Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]) < .03) q.pop(); poly(q, TC[Math.floor(R.rand() * TC.length)]); } } }); }
    /* a hipped tile roof on a turned rectangle */
    function hip(x, y, w, d, rot, z, h) { box(x, y, w + 1.2, d + 1.2, z - .3, z, SOF, SOF, rot); var c = Math.cos(rot), s = Math.sin(rot), a = w / 2 + .6, b = d / 2 + .6, r = Math.max(0, a - b), t = Math.max(0, b - a); function T(u, v, zz) { return [x + u * c - v * s, y + u * s + v * c, zz]; }
      var p = [T(-a, -b, z), T(a, -b, z), T(a, b, z), T(-a, b, z)], q = [T(-r, -t, z + h), T(r, -t, z + h), T(r, t, z + h), T(-r, t, z + h)], n = w > 10 ? 6 : 3; tiles(p[0], p[1], q[1], q[0], n, 3); tiles(p[1], p[2], q[2], q[1], n, 3); tiles(p[2], p[3], q[3], q[2], n, 3); tiles(p[3], p[0], q[0], q[3], n, 3); }
    function mass(p, z0, z, L, T) { wal(p, z0, z, L); cap(p, z - .5, T || WHT); p.forEach(function (a, i) { var f = fc(a, p[(i + 1) % p.length]); flat(f, 0, f.l, .1, z - .35, z, TRM); }); }

    /* ================= the garage ================= */
    LF = LG;
    var GA = [[-159.1, -49], [-32.3, -49.5], [-31.8, 8.3], [-159.1, 8.8]], DZ = 17.5, B0 = 4, i, k;
    [[-159.1, -31, -31.9, 8.7], [-159.1, -49, -116, -31], [-52.5, -49.3, -32.2, -31], [-116, -49.2, -52.5, -47.6]].forEach(function (q) { cap([[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]], DZ, DECK); });   // the deck, laid round the ramp wal(GA, B0, DZ + .9, CR);
    // openings: three open floors, the lower ones running into the land; posts between
    [0, 1, 2, 3].forEach(function (s) { var f = fc(GA[s], GA[(s + 1) % 4]), n = Math.round(f.l / 6.35); [15, 11.9, 8.8].forEach(function (z) { flat(f, 1.2, f.l - 1.2, .05, z, z + 1.75, DARK); }); for (k = 0; k <= n; k++) { var a = 1 + (f.l - 2) * k / n; flat(f, a - .32, a + .32, .14, B0, DZ + .9, CR); } flat(f, 0, f.l, .16, DZ + .75, DZ + .95, TRM); });
    // the inner face of the edge wall, and the ramp going down eastward
    wal(GA.slice().reverse().map(function (p) { return [p[0] + (p[0] < -90 ? .3 : -.3), p[1] + (p[1] < -20 ? .3 : -.3)]; }), DZ, DZ + .9, CR);
    R.asRoof(function () { poly([[-116, -47.6, DZ], [-52.5, -47.6, DZ - 3.1], [-52.5, -31, DZ - 3.1], [-116, -31, DZ]], RAMP); });
    poly([[-116, -31, DZ], [-52.5, -31, DZ - 3.1], [-52.5, -31, DZ]], DARK, { toward: [0, -1, 0] }); poly([[-52.5, -47.6, DZ - 3.1], [-52.5, -31, DZ - 3.1], [-52.5, -31, DZ], [-52.5, -47.6, DZ]], DARK, { toward: [-1, 0, 0] }); poly([[-116, -47.6, DZ], [-52.5, -47.6, DZ - 3.1], [-52.5, -47.6, DZ]], CR, { toward: [0, 1, 0] });
    for (k = 0; k <= 10; k++) box(-115 + 6.2 * k, -30.7, .35, .35, DZ, DZ + 1, CR);
    // stall lines and lamp posts, as the photograph shows them
    [[-2.5, 5.4], [-16.5, -8.5], [-27.5, -22.5]].forEach(function (r) { for (k = 0; k < 34; k++) { var x = -146 + 3.2 * k; R.asRoof(function () { poly([[x, r[0], DZ + .03], [x + .16, r[0], DZ + .03], [x + .16, r[1], DZ + .03], [x, r[1], DZ + .03]], LINE); }); } });
    [[-138, -12], [-118, -12], [-98, -12], [-78, -12], [-58, -12], [-42, -12], [-138, -38], [-122, -38], [-42, -38]].forEach(function (q) { box(q[0], q[1], .25, .25, DZ, DZ + 6, POLE); box(q[0], q[1], 1.6, .4, DZ + 6, DZ + 6.15, POLE); });
    [[-34, 6.2], [-156.8, 6.6]].forEach(function (q) { box(q[0], q[1], 4.2, 4.2, B0, DZ + 4, ORA); hip(q[0], q[1], 4.2, 4.2, 0, DZ + 4, 1.1); });

    /* ================= the old casino ================= */
    LF = LC;
    var B1 = 0, A1 = Math.atan2(10.1, 14);   // the entrance side is turned 36 degrees
    mass([[-13.5, -19.1], [.5, -19.6], [22.7, -14.8], [24.6, 12], [-14.9, 12.1], [-10.6, 11.6], [-11.1, -1.8], [-13, -1.8]], B1, 14.7, TER);
    mass([[-14.9, 12.1], [24, 9], [27, 33.3], [13, 33.3], [13, 38.1], [7.7, 38.1], [3.9, 43.9], [-3.8, 38.6], [-7.7, 43.9], [-15.4, 38.6], [-15.4, 34.7], [-18.3, 34.7], [-18.3, 27.5], [-14.9, 27.5]], B1, 20.2, CR);
    mass([[24, 9], [36.7, -4.7], [40.5, -1.8], [55.5, -2.8], [55.5, 8.8], [53.1, 8.8], [45.4, 19.8], [45.4, 28.5], [39.6, 28.5], [39.6, 32.8], [36.2, 32.8], [36.2, 36.2], [27, 36.2], [27, 33.3]], B1, 20, CR);
    // the great hall behind the entrance: hipped tile roof, and the roof well beside it
    var t = [Math.cos(A1), Math.sin(A1)], n = [-t[1], t[0]]; function H2(a, b) { return [24.6 + t[0] * a + n[0] * b, -17.2 + t[1] * a + n[1] * b]; }
    var hc = H2(8.65, 14); box(hc[0], hc[1], 17.3, 28, B1, 24.8, ORA, ORA, A1); hip(hc[0], hc[1], 17.3, 28, A1, 24.8, 4);
    var wc = [37, 7.5]; box(wc[0], wc[1], 8.6, 8.6, 19, 26, CR, WHT, A1); box(wc[0], wc[1], 7, 7, 26, 26.03, DARK, DARK, A1); [[-4, 0, .6, 8.6], [4, 0, .6, 8.6], [0, -4, 8.6, .6], [0, 4, 8.6, .6]].forEach(function (q) { box(wc[0] + q[0] * t[0] - q[1] * t[1], wc[1] + q[0] * t[1] + q[1] * t[0], q[2], q[3], 26, 26.7, CR, TRM, A1); });
    // the gabled pavilion west of the entrance and the low wing to it
    var pv = [3.6, -20.2], pr = Math.atan2(-28.8 + 19.6, 7.7 - .5); box(pv[0] + 1.4, pv[1] + .3, 13.4, 4.9, B1, 23, ORA, ORA, pr); hip(pv[0] + 1.4, pv[1] + .3, 13.4, 4.9, pr, 23, 1.5); var wg = H2(-9.5, 1.6); box(wg[0], wg[1], 14, 6, B1, 18.6, ORA, ORA, A1); hip(wg[0], wg[1], 14, 6, A1, 18.6, 1.7);
    // the porch over the drive
    var pc = [36.7, -17.85], CO = [[26.3, -15.3], [35.6, -28.4], [47, -20.3], [37.8, -7.3]]; hip(pc[0], pc[1], 13.8, 15.8, A1, 18.9, 3.2); box(pc[0], pc[1], 13.8, 15.8, 17.3, 18.7, CR, CR, A1); [[-6, -7], [6, -7], [-6, 7], [6, 7], [-6, 0], [6, 0]].forEach(function (q) { box(pc[0] + q[0] * t[0] - q[1] * t[1], pc[1] + q[0] * t[1] + q[1] * t[0], 1.5, 1.5, 8, 17.4, ORA, ORA, A1); });
    R.facePoly(CO.map(function (p) { return [q2(p), 17.3 + G + LF]; }), SOF, { down: true });
    // the entrance arch in the hall's front, and the slim tower beside the porch
    var EF = fc(H2(0, 0), H2(17.3, 0)); arch(EF, 8.65, 9, .08, 14, 21.5, TRM); arch(EF, 8.65, 8, .12, 14, 21, DARK);
    box(49.6, -18.8, 4.2, 4.2, 6, 29, ORA, ORA, A1); hip(49.6, -18.8, 4.2, 4.2, A1, 29, 1.2); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d) { var m = [49.6 + 2.1 * (d[0] * t[0] - d[1] * t[1]), -18.8 + 2.1 * (d[0] * t[1] + d[1] * t[0])], nn = [d[0] * t[0] - d[1] * t[1], d[0] * t[1] + d[1] * t[0]], tt = [-nn[1], nn[0]], f = fc([m[0] - tt[0] * 2, m[1] - tt[1] * 2], [m[0] + tt[0] * 2, m[1] + tt[1] * 2]); arch(f, 2, 1.6, .05, 24.4, 27.4, TRM); arch(f, 2, 1.2, .08, 24.5, 27.2, DARK); });
    // the corner house to the east and the tile roofs on the village side
    box(51.9, 3, 7.2, 11.6, B1, 21.5, ORA); hip(51.9, 3, 7.2, 11.6, 0, 21.5, 2.2); hip(-3.8, 36.6, 20, 4.6, 0, 20.6, 1.6); hip(31.6, 32.6, 8.6, 6.4, 0, 20.6, 2);
    [[-4, 22, 5, 3], [6, 17, 3, 3], [10, 26, 6, 2.4]].forEach(function (q) { box(q[0], q[1], q[2], q[3], 19.7, 21.2, GRY); });

    var r = R.finish();
    /* small rings that hold the middle of each city box replaced: the garage, the casino, its porch */
    r.masks = [[[-157, -47], [-34, -47], [-34, 6], [-157, 6]], [[-10, -17], [22, -13], [38, -5], [53, -1], [53, 7], [44, 19], [38, 30], [-13, 30], [-13, 14], [-9, 10]], [[34, -21], [40, -21], [40, -15], [34, -15]]].map(function (m) { return m.map(q2); });
    if (/[?&]lmstats=(1|oldcasino)/.test(location.search)) console.log('LMSTATS L-lake-las-vegas-old-casino ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
