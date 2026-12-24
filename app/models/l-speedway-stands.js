/* Landmark: the grandstands of the big oval at Las Vegas Motor Speedway, 7000 Las Vegas Boulevard North. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w22.md (2026-12-23).
   - Outlines: as our own map draws them (open map data), read from our page on 2026-12-23.
   - Which part is which: the Speedway's own seating chart and facility map of 2026.
   - Heights and depths: two photographs from the air fitted on the outlines (2018 and 2011), rows and suites counted on a
     straight view of 2 January 2009; the back of the main stand by a picture of 16 November 2019; state and colors by pictures
     of 2018, 2019 and 2 March 2024.
   The track is banked in truth; the map's ground is flat, so heights are given above the ground inside the oval.
   The masks are pinholes on purpose: see the notes (they take the flat blocks away and leave the ground alone).
   Metres east (x) and north (y) of the point -115.0106, 36.2735, moved by O. */
(function () {
'use strict';
var O = [-150, 100];
VDMModels.define('L-speedway-stands', {
  name: 'Las Vegas Motor Speedway, grandstands',
  category: 'Tourism',
  lng: -115.012269, lat: 36.274401,
  clear: 0, rot: 0,
  note: 'Outlines: as our own map draws them (open map data), read from our page on 2026-12-23. Heights and depths: fitted by us on two air photographs (2011 and 2018), about 2 to 3 m either way; rows and suites counted on a photograph of 2009. ' +
    'Assumed: the back of the two terraces under the seats, the exact depth of the towers behind the stands.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4e2', material: { stone: '#8d857a', glass: '#28484f', coat: .5, light: '#ffd9a0' } });
    var P = R.L.paint, i, k;
    var BAND = P('#aea591', .02), NAMEB = P('#bab09a', .03), BAND2 = P('#928c7e', .01), CONC = P('#85837b', .01), DECK = P('#77766f', .01), DARK = P('#1f2123', .01), UNDER = P('#2c2f31', .01), STEEL = P('#55585a', .01), POLE = P('#8b8d8e', .01),
      GRAV = P('#5e493c', .01), BLUE = P('#3c5f7c', .02), YEL = P('#a8852c', .02), TOWER = P('#a09c90', .02), ROOF = P('#827d70', .01), RED = P('#7d2226', .05), BRACK = P('#4a4c4e', .01), OPEN = P('#17191b', .01),
      GL = P('#1d2726', .01), MUL = P('#3a4240', .01), LIT = R.L.light('#cfc3a4', .4);
    // colors of the seats, warm on purpose: the stands lie in blue shade at our hour
    var S_RED = '#7a3426', S_WHITE = '#a89c84', S_BLUE = '#4b4f52', S_T1 = '#434852', S_T4 = '#a89c84';
    function mix(a, b, t) { return a + (b - a) * t; }
    // the foot of the stands along the track, from turn 1 to turn 4; the first corner is the south end
    var Q = [[-391.7, -218.8], [-314.5, -29.5], [-305.6, -8.9], [-230.2, 89.4], [-151.5, 154.7], [-41.8, 209.6], [-21.3, 214.4], [179.3, 256], [238.1, 257.9]].map(function (p) { return [p[0] - O[0], p[1] - O[1]]; });
    var N = Q.length, nor = [], mit = [];
    for (i = 0; i < N - 1; i++) { var dx = Q[i + 1][0] - Q[i][0], dy = Q[i + 1][1] - Q[i][1], l = Math.hypot(dx, dy); nor.push([-dy / l, dx / l, l]); }
    for (i = 0; i < N; i++) { var a = nor[Math.max(0, i - 1)], b = nor[Math.min(N - 2, i)], m = [a[0] + b[0], a[1] + b[1]], ml = Math.hypot(m[0], m[1]); m = [m[0] / ml, m[1] / ml]; var c = m[0] * a[0] + m[1] * a[1]; mit.push([m[0] / c, m[1] / c]); }
    // a point on the stand: corner n, d metres away from the track
    function pt(n, d) { return [Q[n][0] + mit[n][0] * d, Q[n][1] + mit[n][1] * d]; }
    function line(n0, n1, d) { var o = []; for (var n = n0; n <= n1; n++) o.push(pt(n, d)); return o; }
    function on(n, s, d) { var p = pt(n, d), q = pt(n + 1, d); return [mix(p[0], q[0], s), mix(p[1], q[1], s)]; }
    // walls that look to the track, and walls that look away from it; what stands on the ground goes 1.2 m into it, so that no slit shows
    function toTrack(pts, y0, y1, L) { if (!y0) y0 = -1.2; R.walls(pts, y0, y1, L, y0, 0, true); }
    function away(pts, y0, y1, L) { if (!y0) y0 = -1.2; R.walls(pts.slice().reverse(), y0, y1, L, y0, 0, true); }
    function both(pts, y0, y1, L) { toTrack(pts, y0, y1, L); away(pts, y0, y1, L); }
    function rake(n0, n1, d0, d1, z0, z1, L, down) { for (var n = n0; n < n1; n++) (function (n) { var p = pt(n, d0), q = pt(n + 1, d0), r = pt(n, d1), s = pt(n + 1, d1);
      R.surface(function (u, v) { return [mix(mix(p[0], q[0], u), mix(r[0], s[0], u), v), mix(mix(p[1], q[1], u), mix(r[1], s[1], u), v), mix(z0, z1, v)]; }, 1, 1, L, { from: [(p[0] + s[0]) / 2, (p[1] + s[1]) / 2, down ? 300 : -300] }); })(n); }
    // rows of seats: the aisles of the kit's look start at the south end of each straight piece; their spacing is chosen so that none
    // falls beside the next bend, which has the first aisle of the next piece (one aisle at a bend, never a V)
    function gap(n, dTop) { var p = pt(n, dTop), q = pt(n + 1, dTop), l = Math.hypot(q[0] - p[0], q[1] - p[1]) + 1; return l / Math.max(1, Math.round(l / 15)); }
    function rows(n0, n1, d0, d1, z0, z1, alb, dTop) { for (var n = n0; n < n1; n++) rake(n, n + 1, d0, d1, z0, z1, R.L.seats(alb, .02, gap(n, dTop))); }
    // a band of dark glass at depth d: a few pale lit panes (about 1 in 30), thin uprights
    function glass(n0, n1, s0, s1, d, y0, y1, seed) { toTrack(n1 - n0 > 1 ? line(n0, n1, d) : [on(n0, s0, d), on(n0, s1, d)], y0, y1, GL);
      for (var n = n0; n < n1; n++) { var l = nor[n][2] * (s1 - s0), c = Math.round(l / 3.7), w = .07 / nor[n][2]; for (var j = 1; j < c; j++) { var s = s0 + (s1 - s0) * j / c; toTrack([on(n, s - w, d - .06), on(n, s + w, d - .06)], y0, y1, MUL); }
        for (j = 0; j < 2 * c; j++) if ((j * 17 + seed * 11 + n * 7) % 31 === 0) toTrack([on(n, s0 + (s1 - s0) * (j + .1) / 2 / c, d - .04), on(n, s0 + (s1 - s0) * (j + .9) / 2 / c, d - .04)], y0 + .3, y1 - .3, LIT); } }
    // an upright side at corner n: list of [d, z], from the height b up; side 1 looks along the stand, -1 looks back
    function side(n, prof, b, L, sg) { if (!b) b = -1.2; var u = nor[Math.min(N - 2, n)], cx = pt(n, 30); R.surface(function (s, t) { var j = Math.min(prof.length - 2, Math.floor(s * (prof.length - 1) + 1e-6)), f = s * (prof.length - 1) - j, d = mix(prof[j][0], prof[j + 1][0], f), z = mix(prof[j][1], prof[j + 1][1], f), p = pt(n, d); return [p[0], p[1], mix(b, z, t)]; }, prof.length - 1, 1, L, { from: [cx[0] - u[1] * sg * 50, cx[1] + u[0] * sg * 50, 10] }); }
    function rotAt(n) { return Math.atan2(-nor[n][0], nor[n][1]); }
    function box(p, y0, w, d, h, n, L, T) { if (!y0) { y0 = -1.2; h += 1.2; } R.box(p[0], p[1], y0, w, d, h, rotAt(n), L, T || L); }

    /* ================= the main grandstand, corners 1 to 6: red rows, white rows, blue rows, a walk, blue rows ================= */
    var ZF = 2.2, ZR = 4.9, ZW = 9.8, ZB = 11, ZU = 12, ZT = 16.8;
    toTrack(line(1, 6, .6), .9, ZF, CONC); rake(1, 6, .3, 1.6, ZF, ZF, DECK);
    rows(1, 6, 1.6, 9.6, ZF, ZR, S_RED, 41.4); rows(1, 6, 9.6, 23.2, ZR, ZW, S_WHITE, 41.4); rows(1, 6, 23.2, 26.4, ZW, ZB, S_BLUE, 41.4); rake(1, 6, 26.4, 28.6, ZB, ZB, CONC); toTrack(line(1, 6, 28.6), ZB, ZU, CONC);
    rows(1, 6, 28.6, 41.4, ZU, ZT, S_BLUE, 41.4); rake(1, 6, 41.4, 43, ZT, ZT, CONC); rake(2, 5, 43, 50, ZT, ZT, CONC);
    var MP = [[0, ZF], [1.6, ZF], [26.4, ZB], [28.6, ZU], [41.4, ZT], [43, ZT]];
    side(1, MP, 0, CONC, -1); side(6, MP, 0, CONC, 1);
    // the ways in from below, cut into the upper rows
    for (i = 1; i < 6; i++) { var ga = gap(i, 41.4), p0 = pt(i, 28.6), p1 = pt(i + 1, 28.6), le = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), cnt = Math.round(le / ga); for (k = 1; k <= cnt; k++) { var sv = k * ga / le; if (sv > .97) continue; var g = on(i, sv, 30.6); box(g, ZB, 3.1, 4, 2.9, i, CONC, CONC); var e0 = on(i, sv, 28.52), t = [nor[i][1], -nor[i][0]]; toTrack([[e0[0] - t[0] * 1.15, e0[1] - t[1] * 1.15], [e0[0] + t[0] * 1.15, e0[1] + t[1] * 1.15]], ZB + .05, ZB + 2.6, OPEN); } }
    // the short ends beside the terraces have no suites: a plain back with a rail
    [[1, 2], [5, 6]].forEach(function (q) { away(line(q[0], q[1], 43), 0, ZT + 1, UNDER); toTrack(line(q[0], q[1], 42.9), ZT, ZT + 1, CONC); });

    /* ================= the suites: an open club floor, two bands of glass, and the raised press box over the middle ================= */
    var Z1 = 18.9, DS = 43.1;
    toTrack(line(2, 5, 50), ZT, Z1, OPEN); rake(2, 5, 43, 50.1, Z1, Z1, BAND2, true);
    toTrack(line(2, 5, DS), Z1, 20.4, BAND); glass(2, 5, 0, 1, DS + .2, 20.3, 22.5, 1); toTrack(line(2, 5, DS), 22.4, 23.9, BAND); glass(2, 5, 0, 1, DS + .2, 23.8, 26.3, 2); toTrack(line(2, 5, DS), 26.2, 27.4, BAND);
    rake(2, 5, DS, 58, 27.2, 27.2, ROOF);
    for (i = 2; i < 5; i++) { var nb = Math.round(nor[i][2] / 7.4); for (k = 0; k <= nb; k++) { var c0 = on(i, Math.min(.995, Math.max(.005, k / nb)), 43.6); box(c0, ZT, .55, .55, Z1 - ZT, i, BAND2); } }
    // both ends of the block
    var EP = [[43.1, 27.2], [58, 27.2]]; side(2, EP, Z1, BAND, -1); side(5, EP, Z1, BAND, 1); side(2, [[50, ZT + 2.1], [57.9, ZT + 2.1]], 0, P('#77797a', .01), -1); side(5, [[50, ZT + 2.1], [57.9, ZT + 2.1]], 0, P('#77797a', .01), 1); side(2, [[43, ZT], [50, ZT]], 0, UNDER, -1); side(5, [[43, ZT], [50, ZT]], 0, UNDER, 1);
    // the raised part, on the middle of the three straight blocks
    var A0 = .03, A1 = .985; function mid(d) { return [on(3, A0, d), on(3, A1, d)]; }
    toTrack(mid(DS - .08), 26.2, 28.4, NAMEB); glass(3, 4, A0, A1, DS + .2, 28.3, 29.8, 3); toTrack(mid(DS - .08), 29.7, 30.6, BAND); var pb = Math.round(nor[3][2] * .95 / 7.4); for (k = 0; k <= pb; k++) { var pc = on(3, A0 + (A1 - A0) * Math.min(.997, Math.max(.003, k / pb)), DS + .1); box(pc, 28.3, .5, .4, 1.5, 3, BAND); }
    away(mid(53), 27.2, 30.6, BAND2); (function () { var f = mid(DS - .08), h = mid(53); R.cap(K.orient([f[0], f[1], h[1], h[0]], true), [], 30.45, ROOF); away([f[0], f[1]], 30.45, 30.6, BAND2);
      [[0, -1], [1, 1]].forEach(function (q) { var p = f[q[0]], r = h[q[0]], u = nor[3]; R.surface(function (s, t) { return [mix(p[0], r[0], s), mix(p[1], r[1], s), mix(27.1, 30.6, t)]; }, 1, 1, BAND, { from: [p[0] - u[1] * q[1] * 50, p[1] + u[0] * q[1] * 50, 28] }); }); })();
    // small blocks on the roof
    [[2, .33, 52.5], [2, .83, 52.5], [4, .02, 52.5], [4, .52, 53]].forEach(function (q) { box(on(q[0], q[1], q[2]), 27.2, 6, 5, 3.4, q[0], TOWER, ROOF); });
    // the name on the press box, letters as strokes: each a list of lines in a box one high; first number = width
    var D = Math.PI / 180; function bow(cx, cy, rx, ry, a0, a1, n) { var o = []; for (var j = 0; j <= n; j++) { var w = (a0 + (a1 - a0) * j / n) * D; o.push([cx + rx * Math.cos(w), cy + ry * Math.sin(w)]); } return o; }
    var ABC = { L: [.55, [[[.1, 1], [.1, .1], [.55, .1]]]], A: [.8, [[[.06, 0], [.4, 1]], [[.4, 1], [.74, 0]], [[.2, .3], [.6, .3]]]], V: [.8, [[[.06, 1], [.4, 0]], [[.4, 0], [.74, 1]]]], E: [.6, [[[.55, .9], [.1, .9], [.1, .1], [.55, .1]], [[.1, .5], [.48, .5]]]],
      S: [.64, [[[.58, .88], [.16, .9], [.08, .68], [.52, .4], [.5, .12], [.05, .1]]]], G: [.8, [[[.72, .84], [.4, .92], [.12, .7], [.12, .3], [.4, .08], [.7, .16], [.7, .46], [.45, .46]]]], M: [.94, [[[.1, 0], [.1, 1]], [[.1, 1], [.47, .25]], [[.47, .25], [.84, 1]], [[.84, 1], [.84, 0]]]],
      O: [.8, [bow(.4, .5, .3, .41, 90, 450, 8)]], T: [.7, [[[.02, .9], [.68, .9]], [[.35, .85], [.35, 0]]]], R: [.7, [[[.1, 0], [.1, 1]], [[.1, .9], [.5, .88], [.58, .68], [.48, .48], [.1, .46]], [[.35, .46], [.62, 0]]]], P: [.66, [[[.1, 0], [.1, 1]], [[.1, .9], [.5, .88], [.58, .67], [.48, .45], [.1, .43]]]],
      D: [.74, [[[.1, 0], [.1, 1]], [[.1, .9], [.42, .88], [.64, .62], [.64, .38], [.42, .12], [.1, .1]]]], W: [1.06, [[[.05, 1], [.28, 0]], [[.28, 0], [.53, .8]], [[.53, .8], [.78, 0]], [[.78, 0], [1.01, 1]]]], Y: [.76, [[[.04, 1], [.38, .5]], [[.72, 1], [.38, .5]], [[.38, .5], [.38, 0]]]] };
    (function (text, total, h) { var w = 0, gp = .24, j, ch, sl = .18; for (j = 0; j < text.length; j++) { ch = text.charAt(j); w += ch === ' ' ? .7 : ABC[ch][0] + gp; } var sc = total / (w - gp), x = -total / 2, TH = .13 * h, u = [nor[3][1], -nor[3][0]], md = on(3, .5, DS - .2);
      function put(a, b) { var lx = (b[0] - a[0]), ly = (b[1] - a[1]), ll = Math.hypot(lx, ly) || 1, ex = -ly / ll * TH, ey = lx / ll * TH, q = [[a[0] - ex, a[1] - ey], [b[0] - ex, b[1] - ey], [a[0] + ex, a[1] + ey], [b[0] + ex, b[1] + ey]].map(function (p) { return [md[0] + u[0] * p[0], md[1] + u[1] * p[0], 26.45 + p[1]]; });
        R.surface(function (s, t) { return [0, 1, 2].map(function (z) { return mix(mix(q[0][z], q[1][z], s), mix(q[2][z], q[3][z], s), t); }); }, 1, 1, RED, { from: [md[0] + nor[3][0] * 40, md[1] + nor[3][1] * 40, 27] }); }
      for (j = 0; j < text.length; j++) { ch = text.charAt(j); if (ch === ' ') { x += .7 * sc; continue; } ABC[ch][1].forEach(function (ln) { for (var z = 0; z < ln.length - 1; z++) put([x + ln[z][0] * sc + ln[z][1] * h * sl, ln[z][1] * h], [x + ln[z + 1][0] * sc + ln[z + 1][1] * h * sl, ln[z + 1][1] * h]); }); x += (ABC[ch][0] + gp) * sc; } })('LAS VEGAS MOTOR SPEEDWAY', 52, 1.8);

    /* ================= the back of the main stand (picture of 16 November 2019): a closed gray wall, two open walks above it
       with pale walls behind, gray bands between, and the stair and lift towers standing in front ================= */
    var BG = P('#77797a', .01), BG2 = P('#66686b', .01), BEIGE = P('#978a78', .02);
    away(line(2, 5, 57.7), 0, 14.4, BG); away(line(2, 5, 58), 14.4, 16.4, BG2); away(line(2, 5, 55.4), 16.3, 24.8, BEIGE); away(line(2, 5, 58), 19.3, 21.2, BG2); away(line(2, 5, 58), 24.7, 27.6, BG2);
    rake(2, 5, 55.4, 58, 16.3, 16.3, CONC); rake(2, 5, 55.4, 58, 19.3, 19.3, BG2, true); rake(2, 5, 55.4, 58, 20.2, 20.2, CONC); rake(2, 5, 55.4, 58, 24.7, 24.7, BG2, true);
    for (i = 2; i < 5; i++) { var nw = Math.round(nor[i][2] / 9); for (k = 0; k <= nw; k++) { var wp = on(i, Math.min(.995, Math.max(.005, k / nw)), 57.75); R.box(wp[0], wp[1], 16.4, .5, .4, 8.3, rotAt(i), BAND2, null, true); } }
    [[2, .2], [2, .43], [2, .66], [2, .87], [3, .1], [3, .5], [3, .72], [4, .02], [4, .25], [4, .42], [4, .64], [4, .97]].forEach(function (q) { box(on(q[0], q[1], 62.6), 0, 8, 9.2, 30, q[0], TOWER, ROOF); });

    /* ================= the two terraces: a slope of red gravel, a blue wall, 48 rows, the open back, two towers each ================= */
    function terrace(n0, n1, dt, seat, D0, D1, z1) { var z0 = 12, zg = 10;
      rake(n0, n1, .3, D0 - 3.4, .9, zg, GRAV); rake(n0, n1, D0 - 3.4, D0, zg, zg, CONC); toTrack(line(n0, n1, D0), zg, z0, BLUE); rows(n0, n1, D0, D1, z0, z1, seat, D1);
      away(line(n0, n1, D1), z1 - 1.8, z1 + .9, BAND2); toTrack(line(n0, n1, D1 - .1), z1, z1 + .9, STEEL); rake(n0, n1, D1 - 3.5, D1, z1 - 1.8, z1 - 1.8, UNDER, true); away(line(n0, n1, D1 - 3.5), 0, z1 - 1.8, UNDER); away(line(n0, n1, D1 - 2.6), 10.6, 11.8, CONC); away(line(n0, n1, D1 - 2.6), 19.2, 20, CONC);
      var pr = [[.3, .9], [D0 - 3.4, zg], [D0, zg], [D0, z0], [D1, z1]], lo = [[.3, .9], [D0 - 3.4, zg], [D0, zg]], hi = [[D0, z0 + .5], [D1, z1 + .9]];
      [[n0, -1], [n1, 1]].forEach(function (q) { side(q[0], lo, 0, GRAV, q[1]); side(q[0], hi, 0, UNDER, q[1]); });
      for (var n = n0; n < n1; n++) { var nc = Math.round(nor[n][2] / 15); for (var j = 0; j <= nc; j++) { var p = on(n, Math.min(.994, Math.max(.006, j / nc)), D1 - .6); box(p, 0, .7, .7, z1 - 1.7, n, STEEL); } }
      dt.forEach(function (q) { var p = on(q[0], q[1], q[2]); box(p, 0, 8.4, 8, 39.5, q[0], TOWER, ROOF); var g = q[2] - 4 - D1; if (g > .5) box(on(q[0], q[1], D1 + g / 2), z1 - 2.6, 4, g + .4, 3, q[0], CONC, DECK); }); }
    terrace(0, 1, [[0, .24, 88], [0, .935, 88]], S_T1, 36, 74.4, 30.5);
    terrace(6, 8, [[6, .035, 78.5], [7, .06, 78.5]], S_T4, 32.5, 70.4, 31.5);
    // the open boxes on the edge of the gravel, turn 1
    box(on(0, .54, 34.3), 10, 46, 2.6, 1.1, 0, BAND, BAND2);

    /* ================= along the track: a low wall with a yellow stripe, the posts of the catch fence, the flag stand ================= */
    toTrack(line(0, 8, .25), 0, .9, YEL); away(line(0, 1, .3), .5, .9, BAND2); rake(0, 8, .25, .62, .9, .9, BAND);
    for (i = 0; i < 8; i++) { var np = Math.max(2, Math.round(nor[i][2] / 9)); for (k = 0; k < np; k++) { var fp = on(i, (k + .5) / np, .45), fq = on(i, (k + .5) / np, -1); R.cyl(fp[0], fp[1], .11, .9, 5.4, 3, POLE); R.member([fp[0], fp[1], 5.3], [fq[0], fq[1], 6.6], .16, .16, POLE); } }
    (function () { var f = on(3, .42, -.6); [-1.3, 1.3].forEach(function (s) { var t = [nor[3][1], -nor[3][0]]; R.cyl(f[0] + t[0] * s, f[1] + t[1] * s, .16, .9, 6.4, 5, BAND); }); box(f, 6.3, 3.6, 2.2, 1.7, 3, BAND, DECK); })();

    /* ================= lights: racks on pairs of posts on the suites' roof, a row of single masts on the turn 4 terrace ================= */
    for (i = 2; i < 5; i++) { var nr = Math.round(nor[i][2] / 14.8); for (k = 0; k < nr; k++) { var z = i === 3 ? 30.4 : 27.2, s0 = (k + .25) / nr, s1 = (k + .75) / nr, a0 = on(i, s0, 45), a1 = on(i, s1, 45); R.cyl(a0[0], a0[1], .14, z, z + 3.7, 3, BRACK); R.cyl(a1[0], a1[1], .14, z, z + 3.7, 3, BRACK); box([(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2], z + 3.5, Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) + 1, .6, .6, i, POLE, BRACK); } }
    var EL = nor[6][2] + nor[7][2]; for (k = 0; k < 26; k++) { var es = (k + .4) / 26 * EL, en = es < nor[6][2] ? 6 : 7, ep = on(en, (en === 6 ? es : es - nor[6][2]) / nor[en][2], 70.9); R.cyl(ep[0], ep[1], .17, 29, 43.5, 3, POLE); box(ep, 43.1, 2.2, .7, .9, en, BRACK); }

    var r = R.finish();
    // pinholes: each holds the middle of one flat block and none of the points at which the far ground is sampled
    function pin(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(function (p) { return [p[0] - O[0], p[1] - O[1]]; }); }
    r.masks = [pin(-210, 130.5, -197, 143.5), pin(98, 268.6, 110.2, 281.6), pin(-393.7, -115.9, -381.8, -102.9), pin(-336.2, -16.4, -323.2, -3.4), pin(-43, 228.8, -30, 239.9), pin(-38.5, 205.6, -26.9, 218.6)];
    var pl = line(0, 8, -1).concat(line(0, 8, 80).reverse()); r.plants = [pl];
    return r;
  }
});
})();
