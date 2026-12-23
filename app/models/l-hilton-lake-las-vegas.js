/* Landmark: the Hilton Lake Las Vegas Resort & Spa, the hotel south of its bridge (opened 2003 as the Ritz-Carlton). Not a project: no dot, no card.
   Sources and every figure: models/notes-zip-w9.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Look and heights: an aerial photograph from the Library of Congress (the copy on Wikimedia Commons is squashed to two thirds of its height: undone before measuring),
     and four photographs of the resort community's own site, fitted to that outline and to the bridge.
   Drawn in the hotel's own grid, which the definition turns: u along the lake wing toward the bridge, v toward the lake.
   Every height below is metres above the lake, as in the bridge's model; G takes them down to the hotel's own place point, whose ground lies 10.4 m above the lake.
   So the bridge's floor and the hotel's main floor meet at one level. NOT draped: floors stay level, and every wall runs down past the lowest land under it. */
(function () {
'use strict';
VDMModels.define('L-hilton-lake-las-vegas', {
  name: 'Hilton Lake Las Vegas Resort & Spa',
  category: 'Tourism',
  lng: -114.931612, lat: 36.102248,
  clear: 0, rot: 34.7, drape: false,
  note: 'Outline: as our own map draws it (open map data, read 2026-12-23). Heights, roofs and colors follow an aerial photograph from the Library of Congress and four photographs on the resort community\'s own site (uploaded 2018 and 2026). ' +
    'Main floor 10.4 m above the lake, lake wing roof edge 28, corner tower 33. ASSUMED: the window spacing on the lake side, the back of the ballroom, and the garden arcade under the terrace, which our map\'s land covers.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#e2d0a4', glass: '#3c4850', coat: .35, light: '#ffe2ae' } });
    var G = -10.4, BOT = -.5;
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var CR = P('#e8dcbc'), PALE = P('#ece2c8'), YEL = P('#c9975a'), ORA = P('#c18e52'), RED = P('#8a4532'), TRM = P('#efe6cf'), SOF = P('#7a6852'), DARK = P('#3d342c', .01), SHU = P('#9db0a0'), IRON = P('#4a3d32', .01), STO = P('#cdb996'), WHT = P('#8b8780'), GRY = P('#7d7973'), CAP = P('#d9c49a'), UNIT = P('#7d7973', .01);
    var TC = ['#9c6c52', '#98684e', '#9f7056', '#9a6a51', '#96664c', '#9d6b54'].map(function (c) { return R.L.tile(c, 2, .02); });
    var GL = [0, .3, .55].map(function (l) { return R.facade('glass', { H: 30, lit: l, albedo: '#4e5b62', coat: .35, light: '#ffe2ae' }); }), run = 0;
    function poly(p, L, o) { if (o && o.from) o = { from: [o.from[0], o.from[1], o.from[2] + G] }; R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2] + G]; }), L, o); }
    function wal(p, z0, z1, L, open) { R.walls(p, z0 + G, z1 + G, L, z0 + G, 0, open); }
    function cap(p, z, L) { R.asRoof(function () { R.cap(p, [], z + G, L); }); }
    function box(u, v, w, d, z0, z1, L, T, rot) { R.box(u, v, z0 + G, w, d, z1 - z0, rot || 0, L, T || L); }
    /* a wall face from A to B as seen from outside, left to right; what is laid on it stands o metres proud */
    function fc(A, B) { var x = B[0] - A[0], y = B[1] - A[1], l = Math.hypot(x, y); x /= l; y /= l; return { l: l, n: [y, -x, 0], t: [x, y, 0], p: function (a, o, z) { return [A[0] + x * a + y * (o || 0), A[1] + y * a - x * (o || 0), z]; } }; }
    function flat(f, a0, a1, o, z0, z1, L) { var A = f.p(a0, o), B = f.p(a1, o); wal([[A[0], A[1]], [B[0], B[1]]], z0, z1, L, true); }
    function pane(f, a0, a1, o, z0, z1) { run += 1; var A = f.p(a0, o), B = f.p(a1, o), r = R.rand(), L = GL[r < .7 ? 0 : r < .88 ? 1 : 2]; R.walls([[A[0], A[1]], [B[0], B[1]]], z0 + G, z1 + G, L, z0 + G - 7.45, .12 + 4.5 * (run % 97), true); }
    function bar(f, a0, a1, o0, o1, z0, z1, L, under) { flat(f, a0, a1, o1, z0, z1, L); [[a0, -1], [a1, 1]].forEach(function (e) { poly([f.p(e[0], o0, z0), f.p(e[0], o1, z0), f.p(e[0], o1, z1), f.p(e[0], o0, z1)], L, { toward: [f.t[0] * e[1], f.t[1] * e[1], 0] }); }); poly([f.p(a0, o0, z1), f.p(a1, o0, z1), f.p(a1, o1, z1), f.p(a0, o1, z1)], L); if (under) poly([f.p(a0, o0, z0), f.p(a1, o0, z0), f.p(a1, o1, z0), f.p(a0, o1, z0)], L, { down: true }); }
    function arch(f, c, w, o, z0, z1, L, n) { var r = w / 2, zs = z1 - r, p = [f.p(c - r, o, z0), f.p(c + r, o, z0)], i; n = n || 7; for (i = 0; i <= n; i++) { var t = Math.PI * i / n; p.push(f.p(c + r * Math.cos(t), o, zs + r * Math.sin(t))); } poly(p, L, { toward: f.n }); }
    function rail(f, a0, a1, o, z0, z1) { var i, n = Math.max(3, Math.min(10, Math.round((a1 - a0) / .45))); flat(f, a0, a1, o, z1 - .1, z1, IRON); for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; flat(f, a - .03, a + .03, o, z0, z1, IRON); } }
    function win(f, c, w, z, h, o) { o = o || {}; var b = o.o || 0, z0 = z - h / 2, z1 = z + h / 2; flat(f, c - w / 2 - .16, c + w / 2 + .16, b + .03, z0 - .14, z1 + .16, TRM); pane(f, c - w / 2, c + w / 2, b + .05, z0, z1); flat(f, c - .05, c + .05, b + .07, z0, z1, TRM);
      if (o.sh) { flat(f, c - w / 2 - .85, c - w / 2 - .2, b + .07, z0 - .08, z1 + .08, SHU); flat(f, c + w / 2 + .2, c + w / 2 + .85, b + .07, z0 - .08, z1 + .08, SHU); }
      if (o.bal) { bar(f, c - w / 2 - .5, c + w / 2 + .5, b, b + 1.1, z0 - .3, z0 - .08, TRM, true); rail(f, c - w / 2 - .45, c + w / 2 + .45, b + 1.05, z0 - .08, z0 + .9); } }
    function awin(f, c, w, z0, z1, o) { arch(f, c, w + .5, (o || 0) + .03, z0, z1 + .25, TRM); arch(f, c, w, (o || 0) + .06, z0, z1, DARK); }
    function belt(f, z, h, o) { flat(f, 0, f.l, o || .1, z, z + (h || .3), TRM); }
    function tiles(A, B, C, D, nu, nv) { function mix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; } var i, k;
      R.asRoof(function () { for (k = 0; k < nv; k++) { var a = mix(A, D, k / nv), b = mix(B, C, k / nv), c = mix(B, C, (k + 1) / nv), d = mix(A, D, (k + 1) / nv); for (i = 0; i < nu; i++) { var q = [mix(a, b, i / nu), mix(a, b, (i + 1) / nu), mix(d, c, (i + 1) / nu), mix(d, c, i / nu)]; if (Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]) < .03) q.pop(); poly(q, TC[Math.floor(R.rand() * TC.length)]); } } }); }
    function eave(A, B, z) { var f = fc(A, B); flat(f, 0, f.l, 0, z - .35, z, SOF); poly([f.p(0, 0, z - .35), f.p(f.l, 0, z - .35), f.p(f.l, -.8, z - .35), f.p(0, -.8, z - .35)], SOF, { down: true }); }
    function hip(u, v, w, d, z, h) { box(u, v, w + 1.2, d + 1.2, z - .3, z, SOF); var a = w / 2 + .6, b = d / 2 + .6, r = Math.max(0, a - b), s = Math.max(0, b - a), p = [[u - a, v - b, z], [u + a, v - b, z], [u + a, v + b, z], [u - a, v + b, z]], q = [[u - r, v - s, z + h], [u + r, v - s, z + h], [u + r, v + s, z + h], [u - r, v + s, z + h]];
      tiles(p[0], p[1], q[1], q[0], 3, 2); tiles(p[1], p[2], q[2], q[1], 3, 2); tiles(p[2], p[3], q[3], q[2], 3, 2); tiles(p[3], p[0], q[0], q[3], 3, 2); }
    function tower(u0, u1, v0, v1, z0, z1, L) { box((u0 + u1) / 2, (v0 + v1) / 2, u1 - u0, v1 - v0, z0, z1, L); }

    var EV = 28.3;

    /* ================= the entrance wing: two window parts, the tall middle, the yellow tower ================= */
    var U0 = -26.7, U1 = -9.1;
    wal([[U0, 31], [U0, -7.3]], BOT, EV, CR, true); wal([[U1, -7.3], [U1, 37.8]], BOT, EV, CR, true); wal([[-22.4, 31], [U0, 31]], BOT, EV, YEL, true);
    tiles([-27.4, 31, EV], [-27.4, -7.3, EV], [-17.9, -7.3, 31.9], [-17.9, 37, 31.9], 9, 3); tiles([-8.4, -7.3, EV], [-8.4, 40, EV], [-17.9, 40, 31.9], [-17.9, -7.3, 31.9], 9, 3); tiles([-22, 38, EV], [-27.4, 31, EV], [-17.9, 37, 31.9], [-17.9, 37, 31.9], 2, 2); eave([-27.4, 31], [-27.4, -7.3], EV); eave([-8.4, -7.3], [-8.4, 37.3], EV);
    var FS = fc([U0, 31], [U0, -7.3]), FN = fc([U1, -7.3], [U1, 37.8]);
    flat(FS, 0, 38.3, .06, 25.3, EV - .35, YEL); belt(FS, 25.1, .3, .16); flat(FN, 0, 45, .06, 25.3, EV - .35, YEL); belt(FN, 25.1, .3, .16);
    [2.3, 6.5, 10.6, 27.9, 32, 36.2].forEach(function (a) { win(FS, a, 1.7, 26.6, 1.3, { o: .06 }); win(FS, a, 1.5, 23.7, 1.8, { sh: 1 }); win(FS, a, 1.5, 21, 1.8); win(FS, a, 1.5, 18.2, 1.6); });
    [2.2, 6.3, 10.4, 28.2, 32.2, 36.4, 40.6].forEach(function (a, i) { win(FN, a, 1.7, 26.6, 1.3, { o: .06 }); win(FN, a, 1.7, 23.8, 1.7); win(FN, a, 1.7, 21, 1.7, { sh: i % 3 === 1 }); win(FN, a, 1.5, 18, 2.2, { bal: 1 }); awin(FN, a, 2.6, 10.8, 15.3); });
    // the tall middle
    box(-17.35, 12.1, 20.7, 13.6, BOT, 31, PALE); hip(-17.35, 12.1, 20.7, 13.6, 31, 3.4);
    var MS = fc([-27.7, 18.9], [-27.7, 5.3]), MN = fc([-7, 5.3], [-7, 18.9]);
    [4.6, 6.8, 9].forEach(function (a) { awin(MS, a, 1.5, 25.7, 29); }); bar(MS, 3.4, 10.2, 0, .9, 25.2, 25.45, TRM, true); rail(MS, 3.5, 10.1, .85, 25.45, 26.5);
    [3, 10.6].forEach(function (a) { win(MS, a, 1.5, 21, 1.9); bar(MS, a - 1.3, a + 1.3, 0, .8, 18.9, 19.9, TRM, true); }); awin(MS, 6.8, 2, 19.6, 22.6); bar(MS, 5, 8.6, 0, 1, 18.6, 19.8, TRM, true); arch(MS, 6.8, 3.2, .1, 23, 24.5, TRM);
    [2.4, 11.2].forEach(function (a) { [27.3, 23.4, 20.6, 17.6].forEach(function (z) { flat(MN, a - 1.2, a + 1.2, .04, z - 1.2, z + 1.2, DARK); rail(MN, a - 1.1, a + 1.1, .1, z - 1.2, z - .2); }); }); [5.2, 6.8, 8.4].forEach(function (a) { awin(MN, a, 1.3, 25.9, 29); }); [23.4, 20.6, 17.6].forEach(function (z) { flat(MN, 4.2, 9.4, .04, z - 1.2, z + 1.2, DARK); rail(MN, 4.3, 9.3, .1, z - 1.2, z - .2); });
    belt(MN, 16, .35, .2); [2.4, 6.8, 11.2].forEach(function (a) { awin(MN, a, 2.8, 10.8, 15.2); });
    // the yellow tower at the wing's end
    tower(-25.4, -8.4, -17.4, -7.3, BOT, 33, YEL); hip(-16.9, -12.35, 17, 10.1, 33, 3);
    [fc([-25.4, -7.3], [-25.4, -17.4]), fc([-8.4, -17.4], [-8.4, -7.3])].forEach(function (f, i) { belt(f, 28.1, .3, .1); [4.45, 5.75].forEach(function (a) { arch(f, a, 1.35, .04, 29, 31.6, TRM); arch(f, a, 1.1, .07, 29.1, 31.45, SHU); }); if (!i) { awin(f, 5.1, 1.5, 22.6, 25.4); bar(f, 3.9, 6.3, 0, .9, 22.3, 22.5, TRM, true); rail(f, 4, 6.2, .85, 22.5, 23.5); win(f, 5.1, 1.5, 20.6, 2); } }); belt(fc([-25.4, -17.4], [-8.4, -17.4]), 28.1, .3, .1); belt(fc([-8.4, -7.3], [-25.4, -7.3]), 28.1, .3, .1);

    /* ================= the corner on the lake: octagon on a red foot, stair block, yellow blank walls ================= */
    wal([[-22.4, 60.4], [-22.4, 31]], BOT, EV, YEL, true); flat(fc([-22.4, 60.4], [-22.4, 31]), 0, 29.4, .08, BOT, 11.4, RED); wal([[-9.1, 37.8], [15.2, 37.8]], BOT, EV, CR, true); wal([[15.2, 60.4], [-22.4, 60.4]], BOT, EV, CR, true); wal([[15.2, 37.8], [15.2, 60.4]], BOT, EV, CR, true);
    [[.9, 26.6, .9], [1.1, 23.6, 2], [1.1, 20.8, 2], [1.1, 17.9, 2]].forEach(function (q) { win(fc([-22.4, 45.4], [-22.4, 31]), 7.3, q[0], q[1], q[2]); });
    var OC = [-27.2, 49.1]; function ring8(r) { var o = [], i; for (i = 0; i < 8; i++) { var t = Math.PI / 8 + i * Math.PI / 4; o.push([OC[0] + r * Math.cos(t), OC[1] + r * Math.sin(t)]); } return o; }
    var o1 = ring8(6), o2 = ring8(4.9), o3 = ring8(5.6), i; wal(o1, BOT, 16.6, RED); cap(o1, 16.6, STO); wal(o2, 16.6, 31.3, PALE); wal(o3, 31.1, 31.45, SOF); R.asRoof(function () { for (i = 0; i < 8; i++) { var a = o3[i], b = o3[(i + 1) % 8]; poly([[a[0], a[1], 31.45], [b[0], b[1], 31.45], [OC[0], OC[1], 34]], TC[i % 6]); } });
    for (i = 2; i < 6; i++) { var f1 = fc(o1[i], o1[(i + 1) % 8]), f2 = fc(o2[i], o2[(i + 1) % 8]), m1 = f1.l / 2, m2 = f2.l / 2; belt(f1, 10.2, .35, .12); belt(f1, 16.3, .4, .15); awin(f1, m1, 2.5, 13.6, 15.9); rail(f1, m1 - 1.2, m1 + 1.2, .12, 13.6, 14.6); flat(f1, m1 - 1.4, m1 + 1.4, .03, 10.7, 13.1, TRM); flat(f1, m1 - 1.25, m1 + 1.25, .06, 10.8, 13, DARK); rail(f1, m1 - 1.2, m1 + 1.2, .12, 10.8, 11.8);
      flat(f1, 0, f1.l, 0, 16.6, 17.1, TRM); rail(f1, .2, f1.l - .2, 0, 17.1, 17.7); awin(f2, m2, 1.7, 25.4, 28.9); [23, 20.4].forEach(function (z) { win(f2, m2, 1.6, z, 1.9); }); win(f2, m2, 1.5, 17.8, 2); belt(f2, 30.2, .25, .1); }
    // tile roof of the corner and the cream wing; its lake half stops where the flat roof begins
    tiles([-23.1, 37.2, EV], [15.2, 37.2, EV], [15.2, 48.6, 32.2], [-11, 48.6, 32.2], 9, 3); tiles([-23.1, 61, EV], [-23.1, 37.2, EV], [-11, 48.6, 32.2], [-11, 48.6, 32.2], 5, 3); tiles([1, 61, EV], [-23.1, 61, EV], [-11, 48.6, 32.2], [1, 48.6, 32.2], 5, 3);
    eave([-8.4, 37.2], [15.2, 37.2], EV); eave([1, 61], [-23.1, 61], EV); eave([-23.1, 61], [-23.1, 37.2], EV);
    poly([[1, 60.9, EV], [1, 48.6, EV], [1, 48.6, 32.1]], CR, { toward: [1, 0, 0] }); wal([[15.2, 48.6], [1, 48.6]], EV - .5, 32.1, CR, true); poly([[15.2, 37.3, EV], [15.2, 48.6, EV], [15.2, 48.6, 32.1]], CR, { toward: [1, 0, 0] }); cap([[1, 48.6], [15.2, 48.6], [15.2, 60.4], [1, 60.4]], EV - .4, GRY);
    box(-17.4, 43.3, 11.4, 10.4, 26, 33.5, PALE, WHT); box(-17.4, 43.3, 9.8, 8.8, 33.5, 33.53, GRY); belt(fc([-23.1, 48.5], [-23.1, 38.1]), 33.1, .4, .12); belt(fc([-23.1, 38.1], [-11.7, 38.1]), 33.1, .4, .12);
    // garden side of the cream wing
    var CF = fc([-9.1, 37.8], [15.2, 37.8]); flat(CF, 0, CF.l, .06, 25.3, EV - .35, YEL); belt(CF, 25.1, .3, .16); [2.4, 7.1, 11.6, 16.2, 20.9].forEach(function (a, k) { win(CF, a, 1.8, 26.6, 1.3, { o: .06 }); win(CF, a, 1.8, 23.8, 1.7); win(CF, a, 1.8, 21, 1.7, { sh: k === 1 || k === 2 }); if (k < 4) { win(CF, a, 1.5, 18, 2.2, { bal: 1 }); awin(CF, a, 2.6, 10.8, 15.3); } else { win(CF, a, 1.8, 18, 1.7); win(CF, a, 1.8, 13, 1.8); } });
    // the terrace before the main floor, with its stone balusters
    function terr(p, L) { wal(p, BOT, 10.7, L, true); for (var i = 1; i < p.length; i++) { var f = fc(p[i - 1], p[i]), n = Math.max(1, Math.min(30, Math.round(f.l / 1.1))), k; flat(f, 0, f.l, 0, 11.45, 11.7, TRM); flat(f, 0, f.l, 0, 10.7, 10.9, TRM); for (k = 0; k <= n; k++) flat(f, f.l * k / n - .14, f.l * k / n + .14, 0, 10.9, 11.45, TRM); } }
    terr([[-6.3, -7.3], [-6.3, 5], [-4.2, 5], [-4.2, 19.2], [-6.3, 19.2], [-6.3, 35], [12, 35], [12, 37.8]], STO); cap([[-9.1, -7.3], [-6.3, -7.3], [-6.3, 5], [-4.2, 5], [-4.2, 19.2], [-6.3, 19.2], [-6.3, 35], [12, 35], [12, 37.8], [-9.1, 37.8]], 10.7, CAP);
    // lake side
    var LF = fc([15.2, 60.4], [-22.4, 60.4]); belt(LF, 11.2, .3, .14); flat(LF, 14.2, LF.l, .05, 25.3, EV - .35, YEL); [6.4, 9.6, 12.7, 17, 20.6, 24.2, 27.8, 31.4, 35].forEach(function (a, k) { [26.6, 23.9, 21.1, 18.4, 15.6, 12.9].forEach(function (z, r) { win(LF, a, 1.6, z, r ? 1.8 : 1.4, { o: r ? 0 : .05, bal: (k > 3 && k < 7 && r === 1) || (k < 3 && r === 3) || (k === 8 && r > 0 && r < 5), sh: r === 3 && (k === 4 || k === 6) }); }); });
    // the orange bay on its red foot
    box(16.5, 56.8, 12, 9.8, BOT, 14.3, RED); box(16.5, 56.8, 12, 9.8, 14.3, 30.6, ORA, WHT); box(16.5, 56.8, 11, 8.8, 30.6, 30.63, GRY); var BF = fc([22.5, 61.7], [10.5, 61.7]); belt(BF, 14.2, .3, .12); belt(BF, 29.6, .3, .14); [1.7, 4.6, 7.4, 10.3].forEach(function (a, k) { awin(BF, a, 1.6, 25.9, 28.3); [23.4, 20.8, 18.2, 15.6].forEach(function (z, r) { win(BF, a, 1.5, z, 1.7, { bal: (r + (k > 1 ? 1 : 0)) % 3 === 1, sh: r === 1 }); }); win(BF, a, 1.6, 12.8, 1.7); win(BF, a, 1.6, 10, 1.7); });
    // the square tower between the two halves
    tower(15.7, 25.3, 43.1, 52.5, 24, 31.6, PALE); hip(20.5, 47.8, 9.6, 9.4, 31.6, 2.6);

    /* ================= toward the bridge: the yellow part and the end block ================= */
    var YA = [24.3, 43.8], YB2 = [45.5, 42], YC = [49.2, 60.8], YZ = 26.2;
    wal([[15.2, 44.3], YA], BOT, YZ + .3, ORA, true); wal([YA, YB2], BOT, YZ, YEL, true); wal([YB2, YC], BOT, YZ, CR, true); wal([YC, [15.2, 60.5]], BOT, YZ, CR, true); cap([[15.2, 44.3], YA, [30, 43.4], [30, 60.6], [15.2, 60.5]], YZ - .2, GRY);
    tiles([30, 42.7, YZ], [46, 41.3, YZ], [46.5, 51.6, 30], [30, 51.6, 30], 4, 3); tiles([50, 61.5, YZ], [30, 61.3, YZ], [30, 51.6, 30], [46.5, 51.6, 30], 4, 3); poly([[30, 43.3, YZ - .3], [30, 60.8, YZ - .3], [30, 51.6, 29.9]], CR, { toward: [-1, 0, 0] }); poly([[46.3, 42, YZ - .3], [49, 60.8, YZ - .3], [46.5, 51.6, 29.9]], CR, { toward: [1, 0, 0] }); eave([30, 42.7], [46, 41.3], YZ); eave([50, 61.5], [30, 61.3], YZ);
    var YF = fc(YA, YB2); belt(YF, 16.2, .35, .3); [2.2, 6].forEach(function (a) { [24.2, 21.4, 18.6].forEach(function (z) { win(YF, a, 1.8, z, 1.7); }); awin(YF, a, 2.4, 10.8, 15.2); }); [10.4, 15.4].forEach(function (a) { [-.95, .95].forEach(function (d) { awin(YF, a + d, 1.3, 22.7, 25.2); }); win(YF, a, 1.8, 20.9, 1.7); win(YF, a, 1.6, 18.3, 1.9, { bal: 1 }); awin(YF, a, 2.8, 10.8, 15.4); }); [24.2, 21.4, 18.6].forEach(function (z) { win(YF, 19.4, 1.8, z, 1.7); }); awin(YF, 19.4, 2.4, 10.8, 15.2);
    var YL = fc(YC, [15.2, 60.5]); belt(YL, 11.2, .3, .14); [5, 9, 13, 17, 21, 25].forEach(function (a) { [24.4, 21.4, 18.6, 15.6].forEach(function (z) { win(YL, a, 1.6, z, 1.7); }); awin(YL, a, 1.9, 11.8, 14.2); win(YL, a, 1.6, 9.6, 1.6); });
    var EB = [[45.5, 42.1], [63.9, 34.6], [66.1, 40.1], [69.6, 38.7], [74.2, 50.3], [70.7, 51.7], [71.5, 53.5], [56, 60], [56.6, 61.7], [50.4, 64.1], [45.6, 52.6]], EZ = 25.4;
    wal(EB, BOT, EZ, CR); cap(EB, EZ - .4, WHT); EB.forEach(function (a, i) { belt(fc(a, EB[(i + 1) % EB.length]), EZ - .5, .5, .12); });
    [[0, 4, 2.6], [1, 1, 3], [3, 3, 2.4], [6, 4, 2.4], [8, 2, 1.8]].forEach(function (q) { var f = fc(EB[q[0]], EB[(q[0] + 1) % EB.length]), n = q[1], k; for (k = 0; k < n; k++) { var a = f.l * (k + .5) / n; [23.6, 20.9, 18.2, 15.5, 12.8].forEach(function (z, r) { win(f, a, 1.7, z, 1.7, { bal: q[0] === 6 && r === 1 }); }); } });
    [[52, 47, 4, 2.4], [58, 44.5, 3, 3], [62, 49, 4.4, 2.2], [57, 53, 3.4, 2.6]].forEach(function (q) { box(q[0], q[1], q[2], q[3], EZ - .4, EZ + 1, UNIT, UNIT, -.38); });

    /* ================= the garden wing, the red house, and the ballroom under its white roof ================= */
    wal([[16.3, -9.8], [-8.4, -9.8]], BOT, 22.6, CR, true); wal([[16.3, -17.5], [16.3, -9.8]], BOT, 22.6, CR, true); tiles([16.9, -9.1, 22.6], [-8.4, -9.1, 22.6], [-8.4, -17.6, 25], [16.9, -17.6, 25], 6, 2); wal([[-8.4, -17.6], [16.9, -17.6]], 19, 24.9, CR, true); eave([16.9, -9.1], [-8.4, -9.1], 22.6); poly([[16.3, -17.5, 22.3], [16.3, -9.6, 22.3], [16.3, -17.5, 24.8]], CR, { toward: [1, 0, 0] });
    var GW = fc([16.3, -9.8], [-8.4, -9.8]); belt(GW, 11, .3, .14); [2.6, 6.6, 10.6, 14.4, 18, 21.4].forEach(function (a, k) { win(GW, a, 1.7, 20.6, 1.8); if (k < 4) { win(GW, a, 1.5, 17.7, 2.2, { bal: 1 }); awin(GW, a, 2.6, 11.4, 15.6); } else win(GW, a, 1.6, 17.8, 1.7); });
    tower(16.3, 30.9, -26.9, -17.5, BOT, 24.6, RED); hip(23.6, -22.2, 14.6, 9.4, 24.6, 2.8); var RF = fc([30.9, -17.5], [16.3, -17.5]); [2.6, 7.3, 12].forEach(function (a, k) { awin(RF, a, 3, 11, 14.6); if (k === 1) { awin(RF, a, 1.9, 19.8, 22.9); rail(RF, a - 1.3, a + 1.3, .8, 19.8, 20.8); win(RF, a, 1.9, 17.2, 2.2, { bal: 1 }); } else { arch(RF, a, 1.3, .05, 19.8, 22, SHU); flat(RF, a - .65, a + .65, .05, 16.4, 18.4, SHU); } });
    var BR = [[-29.5, -25.5], [-29.6, -51.5], [-12.4, -70], [14.6, -70], [14.5, -62], [19.7, -61.8], [19.7, -26.8], [16.3, -26.8], [16.3, -17.5], [-24, -17.5]]; wal(BR, BOT, 20.6, CR); cap(BR, 20.1, WHT); BR.forEach(function (a, i) { belt(fc(a, BR[(i + 1) % BR.length]), 20.3, .35, .1); });
    [[-22, -36, 5, 2.4], [-18, -44, 3.6, 2.4], [-23, -45, 3, 3], [-14, -52, 5, 2.2], [-10, -60, 3, 2.6], [-6, -40, 1.6, 1.6]].forEach(function (q) { box(q[0], q[1], q[2], q[3], 20.1, 21.5, UNIT, UNIT, .5); });
    var ST = [[19.7, -62], [22, -74], [27.3, -74.5], [27.4, -26.8], [19.7, -26.8]]; wal(ST, BOT, 18.6, CR); tiles([28, -74.5, 18.4], [28, -26.8, 18.4], [23.6, -26.8, 20.2], [23.6, -74.5, 20.2], 9, 2); wal([[23.6, -26.8], [23.6, -74.5]], 18, 20.1, CR, true); cap(ST, 18.6, GRY); eave([28, -74.5], [28, -26.8], 18.4); var SF = fc([27.35, -74.5], [27.35, -26.8]), k; for (k = 0; k < 8; k++) awin(SF, 3.5 + 5.8 * k, 2.4, 13.5, 17.2);
    tower(14.4, 22, -76, -62, BOT, 25.6, YEL); hip(18.2, -69, 7.6, 14, 25.6, 2.2);

    /* ================= the low front: lobby, porch over the drive, arcade to the west ================= */
    [[-32.9, -26.7, -11.4, 5.3], [-32.9, -22.4, 18.9, 36]].forEach(function (q, n) { tower(q[0], q[1], q[2], q[3], BOT, 15, YEL); box((q[0] + q[1]) / 2, (q[2] + q[3]) / 2, q[1] - q[0] - .6, q[3] - q[2] - .6, 15, 15.03, WHT); var f = fc([q[0], q[3]], [q[0], q[2]]); belt(f, 14.7, .35, .12); if (n) flat(f, 0, 5.4, .05, BOT, 14.7, RED); [n ? 8 : 4, n ? 13.6 : 11.5].forEach(function (a) { awin(f, a, 2.4, 10.6, 13.9); }); });
    var PZ = 15.4, px = [-44.9, -27.7, 7.3, 18.9];
    [[px[0] + .8, px[2] + .8], [px[0] + .8, px[3] - .8], [-33.6, px[2] + .8], [-33.6, px[3] - .8]].forEach(function (q) { box(q[0], q[1], 1.7, 1.7, 6, PZ, YEL); box(q[0], q[1], 1.95, 1.95, 6, 11.6, TRM); });
    [fc([px[0], px[3]], [px[0], px[2]]), fc([px[0], px[2]], [-32.8, px[2]]), fc([-32.8, px[3]], [px[0], px[3]])].forEach(function (f) { var n = 8, i, a0 = 1.6, a1 = f.l - 1.6; function z(a) { var t = (a - (a0 + a1) / 2) / ((a1 - a0) / 2); return 12.6 + 1.9 * Math.sqrt(Math.max(0, 1 - t * t)); } for (i = 0; i < n; i++) { var a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; [[0, 1], [-1.2, -1]].forEach(function (s) { poly([f.p(a, s[0], z(a)), f.p(b, s[0], z(b)), f.p(b, s[0], PZ), f.p(a, s[0], PZ)], YEL, { toward: [f.n[0] * s[1], f.n[1] * s[1], 0] }); }); poly([f.p(a, 0, z(a)), f.p(b, 0, z(b)), f.p(b, -1.2, z(b)), f.p(a, -1.2, z(a))], TRM, { down: true }); } });
    poly([[px[0], px[2], PZ], [px[1], px[2], PZ], [px[1], px[3], PZ], [px[0], px[3], PZ]], SOF, { down: true }); tiles([-45.7, 6.5, PZ], [-27.7, 6.5, PZ], [-27.7, 13.1, 18.4], [-39.5, 13.1, 18.4], 5, 2); tiles([-27.7, 19.7, PZ], [-45.7, 19.7, PZ], [-39.5, 13.1, 18.4], [-27.7, 13.1, 18.4], 5, 2); tiles([-45.7, 19.7, PZ], [-45.7, 6.5, PZ], [-39.5, 13.1, 18.4], [-39.5, 13.1, 18.4], 3, 2); eave([-45.7, 6.5], [-27.7, 6.5], PZ); eave([-27.7, 19.7], [-45.7, 19.7], PZ); eave([-45.7, 19.7], [-45.7, 6.5], PZ);
    var LW = [[-25.4, -11.4], [-76.1, -11.4], [-76.4, -19.2], [-55.4, -33.8], [-52.9, -30.2], [-41, -39.1], [-40.6, -42.9], [-29.6, -51.5], [-29.5, -25.5], [-25.4, -17.5]]; wal(LW, BOT, 14.6, YEL); cap(LW, 14.3, WHT);
    tiles([-32.9, -10.8, 14.4], [-76.6, -10.8, 14.4], [-76.6, -15.2, 16.4], [-32.9, -15.2, 16.4], 9, 2); tiles([-76.6, -19.4, 14.6], [-32.9, -19.4, 14.6], [-32.9, -15.2, 16.4], [-76.6, -15.2, 16.4], 9, 2); poly([[-76.1, -11.4, 14.4], [-76.2, -19.2, 14.4], [-76.1, -15.2, 16.3]], YEL, { toward: [-1, 0, 0] }); eave([-32.9, -10.8], [-76.6, -10.8], 14.4);
    var AF = fc([-32.9, -11.4], [-76.1, -11.4]); for (k = 0; k < 8; k++) { arch(AF, 3.4 + 5.2 * k, 3.6, .03, 10.4, 13.9, TRM); arch(AF, 3.4 + 5.2 * k, 3.1, .06, 10.4, 13.65, ORA); }

    var r = R.finish();
    /* the rings hold the middle of every city box replaced, and stay inside the hotel's own walls: no pool, garden or lake in them */
    r.masks = [[[-26, 30], [-26, -7], [-30, -11.4], [-74, -12], [-74, -18.5], [-29.5, -50], [-12, -69], [14.5, -69], [27, -73], [27, -27], [30.5, -26.5], [30.5, -18], [16, -10.2], [-8.5, -10], [-9.3, 37.9], [15, 38], [15, 44.5], [24, 44], [45.5, 42.2], [63.7, 35], [73.5, 50], [50.5, 63.5], [48.5, 60.3], [-22, 60], [-31, 50], [-22.5, 44]], [[-44.5, 7.8], [-27, 7.8], [-27, 18.5], [-44.5, 18.5]], [[-40, -15.3], [-38, -15.3], [-38, -13.3], [-40, -13.3]]];
    if (/[?&]lmstats=(1|hiltonlake)/.test(location.search)) console.log('LMSTATS L-hilton-lake-las-vegas ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
