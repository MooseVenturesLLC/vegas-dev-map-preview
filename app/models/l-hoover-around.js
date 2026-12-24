/* Landmark: what stands around Hoover Dam: the visitor building with its green cap and the round terrace, the two low buildings by the Nevada towers, the parking garage cut into the hill, the gray steel tower at the road, the long roof by the Arizona spillway and the two valve houses on the canyon walls.
   Not a project: no dot, no card. Sources and every figure with its error: models/notes-zip-w27.md (2026-12-23).
   - Plans: the outlines our own map draws (open map data), read from our page on 2026-12-23, corrected with a straight-down photograph of 31 July 2001 (Library of Congress, public domain) with a fitted camera, good to about 1 to 2 m.
   - Heights and looks: photographs of 22 September 2017 and 24 April 2026 with fitted cameras (1 to 3 m near the dam, 2 to 4 m at the garage); the valve houses after a view from the bridge of 10 December 2010.
   - MOVED UP so that they stand clear of our map's smoother hills: the garage by 7 m, the valve houses to where our canyon wall lets their fronts be seen. The long roof stands 4 m over our ground.
   NOT draped; the place point is over the flat river (ground -234.2). */
(function () {
'use strict';
VDMModels.define('L-hoover-around', {
  name: 'Hoover Dam, visitor building and garage',
  category: 'Tourism',
  lng: -114.740203, lat: 36.014073,
  clear: 0, rot: 0, drape: false,
  note: 'Outlines from the open map and a straight-down photograph of 31 July 2001; heights and looks from photographs of 2010, 2017 and 2026 (Wikimedia Commons). The garage stands 7 m higher than in life and its far end lies under our map\'s smoother hill; ' +
    'the valve houses are set by our ground, not measured. ASSUMED: the plaza\'s edge, the number of posts and bays.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#958b78', glass: '#2c3234', coat: .3, light: '#ffe6c4' } });
    var P = function (h, k) { return R.L.paint(h, k == null ? .01 : k); }, i, k, AX = -225, AY = -225, AZ = -234.1;
    var PALE = P('#948873'), PALED = P('#82775f'), ROOF = P('#918b7d'), COPPER = P('#694833'), COPPERD = P('#54392a'), PANE = P('#2f2d2b'), GREEN = P('#5c7a6d'), GREEND = P('#4c6659'), PLAZA = P('#85755f'),
      BAND = P('#6b4b3a'), BANDT = P('#745342'), DECK = P('#55443b'), STRIP = P('#85745f'), VOID = P('#2b2521'), LINE = P('#8a7440'), STEEL = P('#767a7c'), STEELW = P('#93948f'), WHITE = P('#97948b'), GLASS = P('#46545a'), SUNP = P('#303a47'), SLOT = P('#38332d');
    function poly(p, L, o) { R.facePoly(p.map(function (q) { return [[q[0] - AX, q[1] - AY], q[2] - AZ]; }), L, o); }
    function loc(r) { return r.map(function (p) { return [p[0] - AX, p[1] - AY]; }); }
    function flat(r, z, L) { R.cap(K.orient(loc(r), true), [], z - AZ, L); }
    function solid(r, z0, z1, L, T) { R.walls(K.orient(loc(r), true), z0 - AZ, z1 - AZ, L, 0); flat(r, z1, T || L); }
    function wall(a, b, z0, z1, L, n) { poly([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], L, { toward: [n[0], n[1], 0] }); }
    function F(a, b, sg) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1] * sg, d[0] * sg], f = function (u, o) { return [a[0] + d[0] * u + n[0] * (o || 0), a[1] + d[1] * u + n[1] * (o || 0)]; }; f.L = l; f.d = d; f.n = n; return f; }
    function pane(f, u, w, z0, z1, o, L) { wall(f(u - w / 2, o), f(u + w / 2, o), z0, z1, L, f.n); }
    function strip(f, o0, o1, z, L) { flat([f(0, o0), f(f.L, o0), f(f.L, o1), f(0, o1)], z, L); }
    function rod(a, z0, b, z1, w, L) { R.member([a[0] - AX, a[1] - AY, z0 - AZ], [b[0] - AX, b[1] - AY, z1 - AZ], w, w, L); }
    function gon(c, r, n, g) { var p = []; for (var m = 0; m < n; m++) p.push([c[0] + r * Math.cos(g + m / n * 2 * Math.PI), c[1] + r * Math.sin(g + m / n * 2 * Math.PI)]); return p; }

    /* ---- the visitor building: eight sides, copper brown with dark glass, a green cap ---- */
    var O = [-134.5, 19.2], T8 = Math.PI / 4, og = gon(O, 7.2, 8, T8 / 2);
    for (i = 0; i < 8; i++) { var f = F(og[i], og[(i + 1) % 8], -1); [[-86, -77.8, PANE], [-77.8, -75.8, COPPER], [-75.8, -70.6, PANE], [-70.6, -67.9, COPPER], [-67.9, -62.3, PANE], [-62.3, -59, COPPER]].forEach(function (b) { pane(f, f.L / 2, f.L, b[0], b[1], 0, b[2]); });
      [-75.8, -67.9].forEach(function (z, q) { var h = q ? 5.6 : 5.2; [.35, f.L - .35].forEach(function (u) { pane(f, u, .7, z, z + h, .06, COPPER); }); pane(f, f.L / 2, .16, z, z + h, .06, COPPERD); pane(f, f.L / 2, f.L, z + h / 2 - .08, z + h / 2 + .08, .05, COPPERD); }); }
    flat(og, -59, ROOF);
    [[5.4, -58.6, 5.4, -59], [5.4, -58.6, 3.4, -57.2], [3.4, -57.2, 1.6, -55.9], [1.6, -55.9, .9, -55], [.9, -55, .9, -53.8], [.9, -53.8, .1, -53]].forEach(function (s) { var a = gon(O, s[0], 8, T8 / 2), b = gon(O, s[2], 8, T8 / 2); for (i = 0; i < 8; i++) { k = (i + 1) % 8; poly([[a[i][0], a[i][1], s[1]], [a[k][0], a[k][1], s[1]], [b[k][0], b[k][1], s[3]], [b[i][0], b[i][1], s[3]]], i % 2 ? GREEN : GREEND, { toward: [Math.cos((i + 1) * T8), Math.sin((i + 1) * T8), s[1] === s[3] ? 1 : .4] }); } });
    rod(O, -53.4, O, -46.5, .22, GREEND);
    // the three steps that lead down from it to the round terrace
    var ln = F([-139.4, 14.2], [-158, -2.9], 1);
    [[0, 8.4, -61.6], [8.4, 16.4, -62.8], [16.4, 24.4, -64.5]].forEach(function (s) { var r = [ln(s[0], -4), ln(s[1], -4), ln(s[1], 4), ln(s[0], 4)]; R.walls(K.orient(loc(r), true), -73 - AZ, s[2] - .9 - AZ, PANE, 0); R.walls(K.orient(loc(r), true), s[2] - .9 - AZ, s[2] - AZ, COPPER, 0); flat(r, s[2], PLAZA); });
    flat([ln(18.4, -1.6), ln(21.8, -1.6), ln(21.8, 1.6), ln(18.4, 1.6)], -64.46, PANE);
    // the round terrace on its tall pale drum, with a wall around it
    var C = [-153.8, -.3]; R.lathe(C[0] - AX, C[1] - AY, [[16.2, -112 - AZ], [16.2, -67.3 - AZ], [15.7, -67.3 - AZ], [15.7, -68.4 - AZ]], 28, PALE); flat(gon(C, 15.7, 28, 0), -68.4, PLAZA);
    // the paved place between the road and the building, and the small round skylight on it
    var pl = [[-112, 42.5], [-130, 37], [-149, 29], [-162.5, 19.5], [-170.5, 9.5], [-172, -1], [-160, -4], [-140, 6], [-126, 13], [-116, 27], [-107, 38], [-107, 44]]; solid(pl, -101, -72.4, PALED, PLAZA);
    var S = [-155.4, 22.4], s0 = gon(S, 4.2, 12, 0), s1 = gon(S, 1.5, 12, 0); R.walls(loc(s0), -72.4 - AZ, -69.6 - AZ, GREEND, 0); for (i = 0; i < 12; i++) { k = (i + 1) % 12; poly([[s0[i][0], s0[i][1], -69.6], [s0[k][0], s0[k][1], -69.6], [s1[k][0], s1[k][1], -68.2], [s1[i][0], s1[i][1], -68.2]], i % 2 ? COPPER : GREEND, { toward: [0, 0, 1] }); } flat(s1, -68.2, GREEN);
    // the pale shade over the visitors' way in, beside the road
    [[-183.2, 26.2], [-190.8, 29.8], [-194, 23.4], [-186.6, 19.8]].forEach(function (p, m) { rod(p, -70, p, m % 2 ? -61.2 : -62.4, .22, PALED); }); poly([[-183.2, 26.2, -62.4], [-190.8, 29.8, -61.2], [-194, 23.4, -62.4]], WHITE, { toward: [0, 0, 1] }); poly([[-183.2, 26.2, -62.4], [-194, 23.4, -62.4], [-186.6, 19.8, -61.2]], WHITE, { toward: [0, 0, 1] });
    poly([[-183.2, 26.2, -62.5], [-190.8, 29.8, -61.3], [-194, 23.4, -62.5]], PALED, { down: true }); poly([[-183.2, 26.2, -62.5], [-194, 23.4, -62.5], [-186.6, 19.8, -61.3]], PALED, { down: true });

    /* ---- the two low buildings by the Nevada towers ---- */
    var A8 = [[-41, 160.8], [-38.1, 134.1], [-21.6, 135.9], [-24.6, 162.6]]; solid(A8, -78, -62.1, PALE, ROOF);
    var g8 = F(A8[2], A8[3], -1); pane(g8, g8.L / 2, g8.L - 1.2, -69.4, -63, .1, GLASS); for (i = 1; i < 12; i++) pane(g8, .6 + i * (g8.L - 1.2) / 12, .22, -69.4, -63, .2, WHITE); pane(g8, g8.L / 2, g8.L - 1.2, -66.3, -66.1, .18, WHITE);
    var t8 = F(A8[1], A8[0], -1); for (i = 0; i < 6; i++) flat([t8(2.4 + i * 3.8, 1.8), t8(5.2 + i * 3.8, 1.8), t8(5.2 + i * 3.8, 14.8), t8(2.4 + i * 3.8, 14.8)], -61.9, SUNP);
    solid([[-61.7, 116.5], [-85.7, 92.7], [-79.2, 86.2], [-55.2, 110]], -76, -65.5, PALE, ROOF); var g10 = F([-79.2, 86.2], [-55.2, 110], -1); pane(g10, g10.L * .7, g10.L * .5, -69.7, -66.9, .1, PANE); for (i = 1; i < 8; i++) pane(g10, g10.L * (.45 + i * .0625), .2, -69.7, -66.9, .2, WHITE);

    /* ---- the parking garage: terraces stepping up into the hill, brown walls with dark openings under them ---- */
    var Z = [-58.5, -53.5, -49.3, -44.9], LL = [[[-275.4, -26.1], [-303.1, -72.1]], [[-277.7, -21.1], [-319, -62.2]], [[-287.3, -13], [-329.1, -54]], [[-295.5, -3.4], [-324.9, -32.1]]],
      E1 = [-347.8, -33.2], E2 = [-361.7, -17.8], W = [[-409, 33], [-411, 41], [-409, 55], [-401, 63.5], [-388.4, 64], [-383, 66], [-338.7, 23]], M = [[-318.4, 1.8], [-310.7, 8]];
    function rail(a, b, z, sg, open) { var f = F(a, b, sg), n = Math.max(1, Math.round(f.L / 6.2)), m; pane(f, f.L / 2, f.L, z - 2.3, z, 0, BAND); wall(f(0, -.35), f(f.L, -.35), z - 1.1, z, BANDT, [-f.n[0], -f.n[1]]); strip(f, 0, -.35, z, BANDT);
      if (open != null) { wall(f(0, -.9), f(f.L, -.9), open, z - 2.3, VOID, f.n); for (m = 0; m <= n; m++) pane(f, Math.min(f.L - .35, Math.max(.35, f.L * m / n)), .7, open, z - 2.3, -.1, BAND); } return f; }
    [[LL[0][0], LL[0][1], LL[1][1], LL[1][0]], [LL[1][0], LL[1][1], LL[2][1], LL[2][0]], [LL[2][0], LL[2][1], E1, LL[3][1], LL[3][0]], [LL[3][0], LL[3][1], E1, E2].concat(W, M)].forEach(function (r, q) { flat(r, Z[q] - 1.1, DECK); });
    LL.forEach(function (l, q) { var f = rail(l[0], l[1], Z[q], 1, q ? Z[q - 1] - 1.1 : -70); if (q) strip(f, -.35, -2.8, Z[q] - .5, STRIP); if (q) wall(f(0, -2.8), f(f.L, -2.8), Z[q] - 1.1, Z[q] - .5, STRIP, [-f.n[0], -f.n[1]]); });
    rail(LL[1][1], LL[0][1], Z[0], -1, -74); rail(LL[2][1], LL[1][1], Z[1], -1, -70); rail(E1, LL[2][1], Z[2], -1, -64); rail(LL[3][1], E1, Z[3], 1, Z[2] - 1.1);
    rail(LL[0][0], LL[1][0], Z[0], 1); rail(LL[1][0], LL[2][0], Z[1], 1); rail(LL[2][0], LL[3][0], Z[2], 1); rail(M[1], LL[3][0], Z[3], -1);
    [[E1, E2], [E2, W[0]]].forEach(function (e) { rail(e[0], e[1], Z[3], 1, Z[3] - 4.2); rail(e[0], e[1], Z[3] - 4.2, 1, Z[3] - 9); });
    [[W[6], M[0]], [M[0], M[1]], [W[5], W[6]], [W[0], W[1]], [W[1], W[2]], [W[2], W[3]], [W[3], W[4]], [W[4], W[5]]].forEach(function (e, q) { rail(e[0], e[1], Z[3], q < 3 ? 1 : (q < 8 ? -1 : 1)); });
    // the oval opening of the ramp, and the line between the two rows of the long deck
    var ov = []; for (i = 0; i < 16; i++) { var q = i / 16 * 2 * Math.PI, u = 8.2 * Math.cos(q), w = 4.6 * Math.sin(q); ov.push([-333.5 + u * .74 - w * .67, -5.5 - u * .67 - w * .74]); } ov = K.orient(ov, true); flat(ov, Z[3] - 1.05, VOID); for (i = 0; i < 16; i++) { var o1 = F(ov[i], ov[(i + 1) % 16], -1); pane(o1, o1.L / 2, o1.L, Z[3] - 1.1, Z[3], .3, BAND); wall(o1(0, 0), o1(o1.L, 0), Z[3] - 1.1, Z[3], BANDT, [-o1.n[0], -o1.n[1]]); strip(o1, 0, .3, Z[3], BANDT); }
    strip(F([-352, 4], [-395, 47], 1), -.25, .25, Z[3] - 1.06, LINE);

    /* ---- the gray steel tower at the road below the garage ---- */
    var tw = F([-316.1, -86.9], [-326.6, -75.7], 1), leg = [[.6, -.6], [.6, 5.2], [7.8, -.6], [7.8, 5.2], [14.8, -.6], [14.8, 5.2]].map(function (p) { return tw(p[0], p[1] * (tw(0, 1)[0] > -316.1 ? 1 : -1)); });
    leg.forEach(function (p) { rod(p, -64, p, -38.6, .5, STEEL); });
    [-39, -45.5, -51].forEach(function (z, m) { [[0, 2], [2, 4], [1, 3], [3, 5], [0, 1], [2, 3], [4, 5]].forEach(function (e) { rod(leg[e[0]], z, leg[e[1]], z, .5, STEEL); }); if (m < 2) solid(m ? [leg[0], leg[2], leg[3], leg[1]] : [leg[0], leg[4], leg[5], leg[1]], z + .2, z + (m ? .5 : 1.1), STEELW, STEELW); });
    [[0, 2], [2, 4], [1, 3], [3, 5]].forEach(function (e) { rod(leg[e[0]], -51, leg[e[1]], -45.5, .3, STEEL); rod(leg[e[0]], -45.5, leg[e[1]], -39, .3, STEEL); });

    /* ---- the long roof on posts by the Arizona spillway ---- */
    var L6 = [[244.3, -267.9], [247.6, -272.7], [336.4, -205.8], [345.1, -193.3], [348.9, -186.5], [352.8, -174], [348, -173], [343.6, -187], [339.8, -193.3], [335.4, -198.6], [290.1, -233.7], [267.4, -252]], ZL = -75.8;
    R.asRoof(function () { flat(L6, ZL, WHITE); }); R.walls(K.orient(loc(L6), true), ZL - .5 - AZ, ZL - AZ, PALE, 0); poly(L6.slice(0, 1).concat(L6.slice(9)).concat([[247.6, -272.7], [336.4, -205.8]].reverse()).map(function (p) { return [p[0], p[1], ZL - .5]; }), SLOT, { down: true });
    [[[246.5, -268.2], [334.9, -200.4], 13], [[249, -271.2], [336, -205.4], 13], [[340.3, -194], [348.6, -174.4], 3], [[345.2, -192], [351.6, -174.6], 3]].forEach(function (l) { for (i = 0; i <= l[2]; i++) { var t = i / l[2], p = [l[0][0] + (l[1][0] - l[0][0]) * t, l[0][1] + (l[1][1] - l[0][1]) * t]; rod(p, -82.5, p, ZL - .4, .3, PALED); } });

    /* ---- the two valve houses on the canyon walls: plain, a row of slots over a row of round openings ---- */
    [[[-167.9, -292.8], [-214, -334.8], [-204.9, -344.7], [-158.9, -302.7], -173, -214], [[-311.3, -239], [-275.6, -193.7], [-284.8, -186.5], [-320.5, -231.8], -166, -200]].forEach(function (v) { var r = v.slice(0, 4), f = F(v[0], v[1], -1), m, q, z = v[4];
      if ((f.n[0] * (v[2][0] - v[1][0]) + f.n[1] * (v[2][1] - v[1][1])) > 0) f = F(v[0], v[1], 1);
      R.walls(K.orient(loc(r), true), v[5] - AZ, z - AZ, PALE, 0); R.asRoof(function () { flat(r, z, WHITE); }); pane(f, f.L / 2, f.L, z - .9, z - .05, .12, PALED);
      for (m = 0; m < 6; m++) { var u = f.L / 2 + (m - 2.5) * 9.3, c = []; pane(f, u, 1.5, z - 8.6, z - 3.2, .1, SLOT); for (q = 0; q < 12; q++) { var e = f(u + 2 * Math.cos(q * Math.PI / 6), .1); c.push([e[0], e[1], z - 13 + 2 * Math.sin(q * Math.PI / 6)]); } poly(c, SLOT, { toward: [f.n[0], f.n[1], 0] }); } });

    var res = R.finish();
    res.masks = [[-154.1, -3.8, -145.1, 10.2], [-191.5, 20.4, -184.2, 29.4], [-198.6, 20.0, -192.9, 29.0], [-37.2, 143.8, -23.1, 152.8], [-75.0, 96.8, -66.0, 102.7], [-72.4, 93.0, -63.4, 102.7], [-84.0, 94.2, -75.0, 102.7], [298.5, -230.4, 307.5, -220.9], [-191.5, -323.3, -181.9, -313.4], [-301.8, -219.5, -292.8, -205.5], [-361.2, 11.6, -352.1, 20.9], [-299.5, -25.4, -293.4, -16.4], [-341.5, -3.8, -331.8, 10.2], [-369.1, -34.6, -360.1, -26.8], [-323.7, -83.8, -316.3, -74.8], [-98.9, -345.6, -84.8, -336.6]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(function (p) { return [p[0] - AX, p[1] - AY]; }); });   // small boxes around the middles of the map's own houses that are replaced here (the last one: a house buried in the Arizona slope, only a corner of its roof showed); none holds a point of the ground grid
    res.plants = [[[-416, 30], [-362, -22], [-348, -38], [-327, -60], [-312, -90], [-300, -78], [-270, -24], [-306, 12], [-336, 28], [-382, 70], [-405, 68]], [[-198, 18], [-184, 16], [-172, -12], [-152, -20], [-134, -8], [-124, 12], [-108, 42], [-150, 36], [-184, 32]], [[-90, 92], [-79, 83], [-52, 110], [-62, 120]], [[-45, 164], [-41, 131], [-18, 133], [-21, 166]], [[240, -268], [247, -276], [340, -207], [357, -172], [346, -170], [334, -196]], [[-218, -335], [-205, -349], [-155, -303], [-168, -289]], [[-314, -242], [-272, -194], [-284, -183], [-324, -231]],
      // the two bare slopes above the cut and the strips along its edge (Nevada, Arizona): the map's garden palms and bushes stood there and shone bright
      [[-60, 30], [-80, 47], [-97, 62], [-116, 46], [-122, 0], [-150, -18], [-190, -42], [-225, -80], [-262, -105], [-285, -145], [-330, -170], [-372, -205], [-372, -250], [-340, -270], [-290, -300], [-262, -336], [-248, -300], [-243, -214], [-250, -176], [-238, -145], [-190, -90], [-76, -12]], [[62, -118], [46, -106], [15, -105], [-56, -168], [-94, -201], [-113, -231], [-140, -262], [-168, -265], [-197, -278], [-241, -335], [-238, -352], [-205, -374], [-160, -375], [-115, -380], [-60, -378], [-38, -355], [-14, -320], [-14, -240], [10, -185], [60, -150]]].map(function (r) { return r.map(function (p) { return [p[0] - AX, p[1] - AY]; }); });
    return res;
  }
});
})();
