/* Landmark: North Vista Hospital, 1409 East Lake Mead Boulevard, North Las Vegas.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w8.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Look and heights of the four-floor wing: the hospital's own photograph of its east front, fitted to that outline with a floor taken as 4.1 m.
   x east, y north, metres from the hospital's point. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-north-vista-hospital', {
  name: 'North Vista Hospital',
  category: 'Non-Tourism',
  lng: -115.122749, lat: 36.195,
  clear: 3, rot: 0,
  note: 'Outline: as our own map draws it (open map data, read 2026-12-23). The north wing, three floors of window bands over an open ground floor, about 18 m high, follows the hospital\'s own photograph of its east front; the heights take one floor as 4.1 m. ' +
    'ASSUMED: every other side of that wing (its window rhythm is repeated) and all the low buildings around it, drawn plain and one floor high; the gray tones of the roofs.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#c9ab86', glass: '#46606c', coat: .35, light: '#ffe2ae' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    function g(x, y) { return [x - 10, y + 10]; }
    var TAN = P('#d2b48e'), TAN2 = P('#c8aa84'), BRN = P('#9a7349'), JNT = P('#6f5138', .01), LINE = P('#a98c6a', .01), COL = P('#b8946a'), FRM = P('#dfe0de'), UND = P('#6a5a48', .08), WHT = P('#f1f0ec', .5), CRED = P('#a81c3a', .4), COP = P('#dcc7a6'),
      ROOF = R.L.concrete(.01, '#8f8a81'), ROOF2 = R.L.concrete(.01, '#837f78'), ASPH = R.L.concrete(.01, '#5f5d5b'), UNIT = P('#a4a8aa'), LOW = P('#c0a37f'), LOW2 = P('#a5835a');
    var GL = [.1, .28, .5].map(function (l) { return R.facade('glass', { H: 40, lit: l, albedo: '#5c7480', coat: .35, light: '#ffe2ae' }); }), run = 0;
    function fc(A, B) { A = g(A[0], A[1]); B = g(B[0], B[1]); var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function poly(l) { return K.orient(l.map(function (p) { return g(p[0], p[1]); }), true); }

    /* ================= the four-floor wing: panels parted by dark upright joints, a band of eight windows to a panel ================= */
    var X0 = -38.3, X1 = -10.8, Y0 = -13.2, Y1 = 58.2, ZB = 2.97, ZN = 4.46, ZH = 18.1, Q = 11.5, PW = 8.07, D = .35;
    var core = poly([[X0 + D, Y0 + D], [X1 - D, Y0 + D], [X1 - D, Y1 - D], [X0 + D, Y1 - D]]), rim = K.offset(core, .4);
    R.walls(core, ZB, ZH - .35, JNT, 0); R.cap(core, [], ZB, UND, true); R.walls(rim.slice().reverse(), ZH - .9, ZH - .1, TAN2, 0); R.asRoof(function () { R.cap(core, [], ZH - .9, ROOF); });
    function panel(f, s0, s1) { bar(f, s0, s1, -D - .4, 0, ZN, ZH, TAN); bar(f, s0, s1, -D, .06, ZB, ZN, BRN, true); bar(f, s0, s1, -D - .4, .05, ZH - .16, ZH, COP); [16.6, 13.4, 12.5, 9.3, 8.4, 5.3].forEach(function (z) { flat(f, s0, s1, .02, z - .03, z + .03, LINE); }); }
    function windows(f, c) { [14.2, 10.1, 6.1].forEach(function (z) { flat(f, c - 3.08, c + 3.08, .03, z - .06, z + 1.44, FRM); for (var k = 0; k < 8; k++) pane(f, c - 3 + k * .75 + .04, c - 3 + (k + 1) * .75 - .04, .06, z, z + 1.38, GL[Math.floor(R.rand() * 3)]); }); }
    [fc([X1, Y0], [X1, Y1]), fc([X0, Y1], [X0, Y0])].forEach(function (f, i) {
      var k, s = 0, e; for (k = 0; k < 8; k++) { e = s + (k === 0 || k === 7 ? Q : PW); panel(f, s + (k ? .32 : 0), e - (k < 7 ? .32 : .5)); if (k > 0 && k < 7) windows(f, (s + e) / 2); s = e; }
      if (!i) { /* the name board on the last panel: white, with the red square and white cross; its lettering is too small to draw */
        bar(f, f.l - 9.7, f.l - 1.3, 0, .3, 15.4, 17.7, WHT, true); flat(f, f.l - 9.7, f.l - 7.2, .33, 15.4, 17.7, CRED); flat(f, f.l - 8.68, f.l - 8.22, .36, 15.8, 17.3, WHT); flat(f, f.l - 9.2, f.l - 7.7, .37, 16.32, 16.78, WHT); flat(f, f.l - 7, f.l - 1.5, .33, 16.5, 16.58, CRED); }
    });
    [fc([X1, Y1], [X0, Y1]), fc([X0, Y0], [X1, Y0])].forEach(function (f) { panel(f, .5, f.l / 2 - .3); panel(f, f.l / 2 + .3, f.l - .5); });
    /* round columns under it, open to the car park */
    var i, j; for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) { var p = g(X1 - 1.1 - j * (X1 - X0 - 2.2) / 3, i ? Y1 - Q - (i - 1) * PW : Y1 - .9); if (p[1] - 10 > 17.6) { R.cyl(p[0], p[1], .55, 0, ZB, 12, COL); } }
    R.cap(poly([[X0, 17.2], [X1, 17.2], [X1, Y1], [X0, Y1]]), [], .06, ASPH); R.walls(poly([[X0 + .4, Y0 + .4], [X1 - .4, Y0 + .4], [X1 - .4, 17.2], [X0 + .4, 17.2]]), 0, ZB, LOW, 0);
    [[-18, 40, 5, 4, 2.4], [-30, 22, 6, 4, 2.6], [-24, 2, 7, 5, 3]].forEach(function (u) { var q = g(u[0], u[1]); R.box(q[0], q[1], ZH - .9, u[2], u[3], u[4], 0, UNIT, R.L.plant(1)); });     // assumed

    /* ================= the low buildings: only their outline is known, so they are plain and one floor high ================= */
    var low = poly([[90.9, -70.9], [90.9, -15.6], [44.1, -15.1], [44.1, -9.8], [40.3, -9.8], [39.8, -4.6], [32.6, .7], [16.7, .7], [8.6, -7.4], [-10.6, 8], [-10.6, -12.9], [-11.3, -12.9], [-11.3, -34.3], [-56.2, -34.3], [-56.2, -70.9], [-15.7, -71.3], [-15.7, -67], [3.2, -67.5], [6, -77.6], [30.6, -77.6], [30.6, -71.3], [45.6, -71.3], [47, -76.2], [66.3, -76.2], [66.3, -70.9]]), li = K.offset(low, .35);
    R.walls(low, 0, .9, LOW2, 0); R.walls(low, .9, 4.4, LOW, 0); R.walls(low, 4.4, 5, LOW2, 0); R.band(li, low, 5, 5, COP); R.walls(li.slice().reverse(), 4.4, 5, LOW, 0); R.asRoof(function () { R.cap(li, [], 4.4, ROOF2); });
    [[62, -40, 5, 3.4, 2], [20, -40, 6, 4, 2.2], [40, -58, 4, 3, 1.8], [-36, -52, 5, 3.2, 1.8], [10, -20, 4, 3, 1.8], [74, -58, 3.6, 3, 1.7]].forEach(function (u) { var q = g(u[0], u[1]); R.box(q[0], q[1], 4.4, u[2], u[3], u[4], 0, UNIT, R.L.plant(1)); });     // assumed

    /* the drive-up canopy at the entrance, brown below and tan above, on round columns */
    var can = poly([[-10.6, 16.9], [-6, 12.7], [-1.2, 17.5], [16.7, .7], [8.6, -7.4], [-10.6, 8]]); R.cap(can, [], 2.95, UND, true); R.walls(can, 2.95, 4.65, BRN, 0); R.walls(can, 4.65, 5.25, TAN, 0); R.asRoof(function () { R.cap(can, [], 5.25, ROOF2); });
    [[-1.4, 15.6], [6.4, 8.3], [14.3, .9]].forEach(function (c) { var q = g(c[0], c[1]); R.cyl(q[0], q[1], .6, 0, 2.95, 12, COL); });
    var EN = fc([8.6, -7.4], [-10.6, 8]); pane(EN, 4, 20, .06, .1, 2.8, GL[2]); for (i = 0; i < 9; i++) flat(EN, 4 + i * 2 - .05, 4 + i * 2 + .05, .1, .1, 2.8, FRM);

    var r = R.finish();
    r.masks = [K.offset(poly([[90.9, -70.9], [90.9, -15.6], [44.1, -15.1], [44.1, -9.8], [40.3, -9.8], [39.8, -4.6], [32.6, .7], [16.7, .7], [-1.2, 17.5], [-6, 12.7], [-10.8, 17.1], [-10.8, 58.4], [-38.3, 57.9], [-38.3, -13.2], [-11.3, -13.2], [-11.3, -34.3], [-56.2, -34.3], [-56.2, -70.9], [-15.7, -71.3], [-15.7, -67], [3.2, -67.5], [6, -77.6], [30.6, -77.6], [30.6, -71.3], [45.6, -71.3], [47, -76.2], [66.3, -76.2], [66.3, -70.9]]), -.2)];
    if (/[?&]lmstats=(1|northvista)/.test(location.search)) console.log('LMSTATS L-north-vista-hospital ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
