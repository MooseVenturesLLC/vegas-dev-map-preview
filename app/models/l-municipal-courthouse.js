/* Landmark: City of Las Vegas Municipal Courthouse, 100 East Clark Avenue (opened 2021). Not a project: no dot, no card.
   Sources, every figure and how the corner was decided: models/notes-municipal-courthouse.md (2026-12-23).
   - Outline: OpenStreetMap way 1213438636. No height is published: every height here is measured by us on the engineer's rendering.
   - Look: ONE RENDERING in two versions (the engineer's and the developer's pages). No photograph was found.
   - Seen in it: the north end on Clark Avenue and the west side on 1st Street. The east and south sides and the roof are in no picture: plain. */
(function () {
'use strict';
VDMModels.define('L-municipal-courthouse', {
  name: 'City of Las Vegas Municipal Courthouse',
  category: 'Non-Tourism',
  lng: -115.148361, lat: 36.165909,       // x runs along Clark Avenue toward the east-south-east, y along 1st Street toward the north-north-east
  clear: 10, rot: -27.79,
  note: 'Outline: OpenStreetMap way 1213438636. Look: a rendering on the engineer\'s and the developer\'s pages (read 2026-12-22), no photograph found. ' +
    'Heights measured by us on the rendering: main roof 18.7 m, fin tower 20.9 m, great canopy 13.3 m. East side, south end and roof plain: in no picture.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#c9c0b0', glass: '#22344f', coat: .5, light: '#ffe2b0' } });
    var W = -8.15, E = 16.8, S = -52.3, GN = 42.8, TW = 7.66, TS = 38.3, TN = 45.3, H = 18.7, HG = 18.3;     // west wall, east wall, south end, glass front, fin tower
    var BLUE = R.L.paint('#39455b', .02), SEAM = R.L.paint('#263146', .01), BLUE2 = R.L.paint('#34425a', .02), PALE = R.L.paint('#9aa0a9', .02), PJ = R.L.paint('#7d838d', .01), FRAME = R.L.paint('#b2b6bc', .02),
      WOOD = R.L.paint('#c3a880', .03), WJ = R.L.paint('#a88e69', .01), COL = R.L.paint('#474c55', .02), MUL = R.L.paint('#8b929c', .02), THICK = R.L.paint('#b4b8be', .02), DARK = R.L.paint('#171d28', .01), SPAN = R.L.paint('#3b4657', .02),
      FIN = R.L.paint('#e6e9ee', .03), FINH = R.L.shell('#e6e9ee', .03, 60), SLOT = R.L.shell('#b2b6bc', .02, 60), STONE = R.L.stoneBlock('#c6bba6'), STOP = R.L.paint('#cdc3b0', .02), ROOF = R.L.roof(.36), RTOP = R.L.concrete(.01, '#a7a8a8'),
      GL = R.facade('glass', { H: 60, lit: .16, albedo: '#2a3a50', coat: .55, light: '#ffe2b0' }), HALL = R.facade('glass', { H: 60, lit: .55, albedo: '#35414f', coat: .35, light: '#ffdca6' }), DG = R.facade('glass', { H: 60, lit: .1, albedo: '#26374f', coat: .55 });

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, n: [y, -x, 0], at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, L === GL || L === HALL || L === DG ? -13.2 : 0, s0, true); }   // glass: no shop floor at its foot
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, 0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function quad(pts, L, o) { R.facePoly(pts.map(function (p) { return [[p[0], p[1]], p[2]]; }), L, o); }
    /* a standing frame on a face: outer corners [s, y] counter-clockwise seen from outside, t thick, from the wall out to o */
    function frame(f, pts, t, o, L) {
      var inn = K.offset(pts, t), n = pts.length, P = function (q, d) { var a = f.at(q[0], d); return [a[0], a[1], q[1]]; };
      for (var i = 0; i < n; i++) { var j = (i + 1) % n, a = pts[i], b = pts[j], c = inn[i], d = inn[j], cx = 0, cy = 0; pts.forEach(function (q) { cx += q[0] / n; cy += q[1] / n; });
        quad([P(a, o), P(b, o), P(d, o), P(c, o)], L, { toward: f.n }); var m = P([cx, cy], o / 2);
        quad([P(a, 0), P(b, 0), P(b, o), P(a, o)], L, { from: m });
        var mm = P([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o / 2); quad([P(c, 0), P(d, 0), P(d, o), P(c, o)], L, { from: mm }); }
    }
    function range(a, b, st, fn) { var n = Math.max(1, Math.round((b - a) / st)); for (var i = 1; i < n; i++) fn(a + (b - a) * i / n); }

    /* ================= the long block: deep blue metal boards, a flat roof behind a low parapet ================= */
    var ring = [[W, S], [12.1, S], [12.1, -42.3], [E, -42.3], [E, TS], [TW, TS], [TW, 32.9], [W, 32.9]];
    R.walls(ring, 0, H, BLUE); var inn = K.offset(ring, .4); R.cap(ring, [inn.slice().reverse()], H, PALE); R.walls(inn.slice().reverse(), H - .6, H, BLUE2); R.cap(inn, [], H - .6, ROOF);
    var west = face([W, 32.9], [W, S]), sw = function (v) { return 32.9 - v; }, z, k;
    for (z = 2.4; z < H - .5; z += 1.15) flat(west, 0, west.l, .012, z, z + .04, SEAM);
    [face([W, S], [12.1, S]), face([E, -42.3], [E, TS])].forEach(function (f) { for (z = 2.4; z < H - .5; z += 2.3) flat(f, 0, f.l, .012, z, z + .05, SEAM); });
    bar(west, 0, west.l, 0, .22, 0, 1.25, STONE);                                               // the pale stone foot
    // two long framed slots of windows, and the tall frame with one slanted side
    function slot(v0, v1, y0, y1, dark) {                                                        // v0 north end, v1 south end
      var a = sw(v0), b = sw(v1); frame(west, [[a, y0], [b, y0], [b, y1], [a, y1]], .24, .95, SLOT);
      flat(west, a + .24, b - dark, .05, y0 + .24, y1 - .24, GL); flat(west, b - dark, b - .24, .05, y0 + .24, y1 - .24, DARK);
      range(a + .24, b - dark, 1.18, function (s) { flat(west, s - .05, s + .05, .1, y0 + .24, y1 - .24, MUL); });
    }
    slot(27.4, 2.5, 14.35, 16.1, 2.1); slot(30.6, 3.6, 9.95, 11.85, 2.4); bar(west, sw(3.7), sw(1.2), 0, .95, 11.6, 11.85, FRAME, true);
    var a3 = sw(23.8); frame(west, [[a3, 1.6], [sw(7.6), 1.6], [sw(3.8), 7.4], [a3, 7.4]], .28, .85, FRAME);
    flat(west, a3 + .28, sw(9.6), .05, 1.88, 7.12, HALL); range(a3 + .28, sw(9.6), 1.15, function (s) { flat(west, s - .05, s + .05, .1, 1.88, 7.12, THICK); }); flat(west, a3 + .28, sw(9.6), .11, 5.3, 5.42, MUL);

    /* ================= the second folded frame on 1st Street: a roof edge that comes out of the wall, runs south and folds down to the ground ================= */
    var t1 = [W, .9, 17.45], t2 = [-13, -3.3, 17.45], t3 = [-13, -32.2, 17.45], b1 = [W, .3, 16.3], b2 = [-12.75, -3.9, 16.2], b3 = [-12.75, -30.9, 16.2], g1 = [W, -5, 15.7], g2 = [W, -24.1, 15.7];
    var OUT = { toward: [-1, 0, 0] };
    quad([t1, t2, b2, b1], PALE, { toward: [-.6, .8, 0] }); quad([t2, t3, b3, b2], PALE, OUT); R.cap([[W, .9], [-13, -3.3], [-13, -32.2], [W, -28]], [], 17.45, PALE);
    quad([b1, b2, g1], WOOD, { down: true }); quad([b2, b3, g2, g1], WOOD, { down: true });
    var f2 = [W - 1.3, -25.8, 0], r2 = [W - 1.4, -27.3, 0], w2 = [W, -24.7, 0];
    quad([g2, b3, f2, w2], WOOD, { toward: [-.6, .8, 0] }); quad([b3, t3, r2, f2], PALE, OUT); quad([t3, [W, -28, 17.45], [W, -27, 0], r2], BLUE, { toward: [0, -1, 0] });
    for (k = 1; k < 9; k++) { var q = k / 9, y = 15.7 * q, a = g2, L1 = [W - .02, w2[1] + (g2[1] - w2[1]) * q, y], L2 = [f2[0] + (b3[0] - f2[0]) * q, f2[1] + (b3[1] - f2[1]) * q, y + .5 * q]; L1[1] += .03; L2[1] += .03; quad([L1, L2, [L2[0], L2[1], L2[2] + .06], [L1[0], L1[1], L1[2] + .06]], WJ, { toward: [-.6, .8, 0] }); }
    for (k = 1; k < 20; k++) { var v = -3.4 - k * 1.45; quad([[-13.01, v, 17.45], [-13.01, v - .05, 17.45], [-12.77, v - .05, 16.2], [-12.77, v, 16.2]], PJ, OUT); }
    // its tall glass
    var s0 = sw(-5), s1 = sw(-24.1); flat(west, s0, s1, .06, 1.25, 15.7, HALL);
    [[12.2, 13.1], [8.55, 9.5], [4.9, 5.85]].forEach(function (b) { flat(west, s0, s1, .09, b[0], b[1], SPAN); });
    range(s0, s1, 1.58, function (s) { flat(west, s - .055, s + .055, .13, 1.25, 15.7, MUL); }); [2.9, 7.2, 10.9, 14.4].forEach(function (y) { flat(west, s0, s1, .12, y, y + .07, MUL); });

    /* the higher corner at the south end, with its strip window */
    R.walls([[W + .02, S + .02], [-2, S + .02], [-2, -43], [W + .02, -43]], H - .6, 20.75, BLUE2, 0); R.box(-5.1, -47.65, 20.75, 6.6, 9.8, .3, 0, PALE, RTOP);
    flat(west, sw(-43.6), sw(-51.9), .02, 19.3, 20.5, GL); range(sw(-43.6), sw(-51.9), 1.2, function (s) { flat(west, s - .05, s + .05, .05, 19.3, 20.5, MUL); });

    /* ================= the glass front: a tall hall under the canopy, a glass storey over it ================= */
    var gw = face([W, GN], [W, 32.9]), gn = face([TW, GN], [W, GN]);
    [[gn, HALL], [gw, HALL]].forEach(function (p) { var f = p[0];
      flat(f, 0, f.l, 0, 1.4, 12.4, HALL); flat(f, 0, f.l, 0, 13, HG, GL); [[8.1, 9], [5.05, 5.95]].forEach(function (b) { flat(f, 0, f.l, .03, b[0], b[1], SPAN); });
      range(0, f.l, 1.42, function (s) { flat(f, s - .05, s + .05, .07, 1.4, 12.4, MUL); flat(f, s - .05, s + .05, .07, 13.3, HG, MUL); });
      [2.9, 4, 7, 10.1].forEach(function (y) { flat(f, 0, f.l, .06, y, y + .07, MUL); }); [15.55, 16.95].forEach(function (y) { flat(f, 0, f.l, .06, y, y + .08, MUL); });
      flat(f, 0, f.l, .1, HG - .16, HG, THICK); });
    R.cap([[W, 32.5], [TW, 32.5], [TW, GN], [W, GN]], [], HG, ROOF); R.walls([[TW, 32.9], [TW, GN], [TW, TS]], 13, HG, BLUE, 0, 0, true);
    [[W, GN]].forEach(function (p) { R.box(p[0], p[1], 1.4, .3, .3, HG - 1.4, 0, THICK, THICK); }); [[gn, 6.3], [gw, 9.6]].forEach(function (p) { flat(p[0], p[1] - .13, p[1] + .13, .12, 1.4, 12.4, THICK); });
    flat(gn, TW - 1, TW + 6.1, .09, 13.3, 15.5, DARK); range(TW - 1, TW + 6.1, 1.42, function (s) { flat(gn, s - .5, s + .5, .1, 13.4, 14.5, HALL); });         // the open balcony cut into it
    bar(gn, TW - 1.1, TW + 6.2, .05, .3, 15.42, 15.6, FRAME, true);

    /* ================= the great canopy: a wide roof edge, a pale wood underside that falls toward the hall, a leg folded down on 1st Street ================= */
    var T1 = [-13, 35.4, 13.35], T2 = [-13, 51.9, 13.35], T3 = [11.2, 51.9, 13.35], T4 = [11.2, TN + .15, 13.35], B1 = [-12.75, 36.6, 12.35], B2 = [-12.75, 51.6, 12.35], B3 = [10.8, 51.6, 12.35], B4 = [10.8, TN + .15, 12.35];
    quad([T1, T2, B2, B1], PALE, OUT); quad([T2, T3, B3, B2], PALE, { toward: [0, 1, 0] }); quad([T3, T4, B4, B3], PALE, { toward: [1, 0, 0] });
    R.cap([[W, 31], [W, GN], [TW, GN], [TW, TN + .15], [11.2, TN + .15], [11.2, 51.9], [-13, 51.9], [-13, 35.4]], [], 13.35, PALE);
    quad([B2, B3, [10.8, GN, 11.25], [W, GN, 11.25]], WOOD, { down: true }); quad([B2, [W, GN, 11.25], [W, 32.2, 11.4], B1], WOOD, { down: true });
    var F1 = [W - 1.4, 32.3, 0], G1 = [W - 1.5, 30.7, 0];
    quad([[W, 32.2, 11.4], B1, F1, [W, 31.2, 0]], WOOD, { toward: [.3, .95, 0] }); quad([B1, T1, G1, F1], PALE, OUT); quad([T1, [W, 31, 13.35], [W, 29.6, 0], G1], BLUE, { toward: [0, -1, 0] });
    for (k = 1; k < 7; k++) { q = k / 7; L1 = [W, 31.2 + q + .03, 11.4 * q]; L2 = [F1[0] + (B1[0] - F1[0]) * q, F1[1] + (B1[1] - F1[1]) * q + .03, 12.35 * q]; quad([L1, L2, [L2[0], L2[1], L2[2] + .06], [L1[0], L1[1], L1[2] + .06]], WJ, { toward: [.3, .95, 0] }); }
    for (k = 1; k < 17; k++) { var x = -13 + k * 24.2 / 17; quad([[x, 51.92, 13.35], [x + .05, 51.92, 13.35], [x + .05, 51.62, 12.35], [x, 51.62, 12.35]], PJ, { toward: [0, 1, 0] }); }
    for (k = 1; k < 12; k++) { v = 35.6 + k * 16.3 / 12; quad([[-13.02, v, 13.35], [-13.02, v + .05, 13.35], [-12.77, v + .05, 12.35], [-12.77, v, 12.35]], PJ, OUT); }
    for (k = 1; k < 8; k++) { x = W + (10.8 - W) * k / 8; var x2 = -12.75 + (10.8 + 12.75) * k / 8; quad([[x2, 51.6, 12.33], [x2 + .06, 51.6, 12.33], [x + .06, GN, 11.23], [x, GN, 11.23]], WJ, { down: true }); }
    // four slanted dark columns
    [[5.3, 7.6], [.1, 1.7], [-3.1, -3.6], [-7.7, -9.4]].forEach(function (c) { R.pipe([c[0], 47.6, 1.1], [c[1], 48, 11.85], .3, COL); });

    /* ================= the tower of white fins on blue, at the east end of the front ================= */
    R.walls([[E + .2, TS], [E + .2, TN], [TW, TN], [TW, TS]], 0, 20.35, BLUE2); R.cap([[E + .2, TS], [E + .2, TN], [TW, TN], [TW, TS]], [], 20.35, RTOP);
    var tn = face([E + .2, TN], [TW, TN]), tw = face([TW, TN], [TW, TS]), ZL = [3.3, 5.27, 7.24, 9.27, 11.3, 13.2, 15.1, 17.1, 19.05];
    function fins(f, n, low, turn) {
      ZL.forEach(function (y) { var l = y > HG ? f.l : low; bar(f, -.2, l + (turn && l === f.l ? .2 : 0), 0, .24, y - .08, y + .08, FINH, true); });
      for (var i = 0; i <= n; i++) { var s = f.l * i / n; bar(f, s - .055, s + .055, 0, .2, 19.05, 20.9, FIN);
        if (s > low + .05) continue; flat(f, s + .16, s + .3, .015, 1, 19, DG);
        for (var j = -1; j < ZL.length - 1; j++) { var a = j < 0 ? 1.4 : ZL[j], b = ZL[j + 1], r = R.rand(), d = b - a; if (i === 0) r = 0;
          if (j < 0) { if (r < .35) bar(f, s - .055, s + .055, 0, .2, b - d * (.4 + .6 * R.rand()), b, FIN, true); }
          else if (r < .4) bar(f, s - .055, s + .055, 0, .2, a, b, FIN); else if (r < .68) bar(f, s - .055, s + .055, 0, .2, b - d * (.35 + .4 * R.rand()), b, FIN, true); else if (r < .9) bar(f, s - .055, s + .055, 0, .2, a, a + d * (.3 + .45 * R.rand()), FIN); } }
    }
    fins(tn, 20, tn.l, true); fins(tw, 15, TN - GN - .1, false);

    /* ================= the forecourt: a raised stone terrace, planted walls, two flights of steps, the dark screen in its frame ================= */
    R.box((W + 13) / 2 - .6, 43.6, 0, 13 - W, 5.6, 1.4, 0, STONE, STOP); R.box(W - .9, 37.4, 0, 1.8, 9, 1.4, 0, STONE, STOP);
    var GREEN = R.L.leaf('#4d6238', .02); function planter(x0, x1, y0, y1, h) { R.box((x0 + x1) / 2, (y0 + y1) / 2, 0, x1 - x0, y1 - y0, h, 0, STONE, STOP); R.box((x0 + x1) / 2, (y0 + y1) / 2, h, x1 - x0 - .6, y1 - y0 - .6, .35, 0, GREEN, GREEN); }
    planter(-1.3, 4.2, 46.4, 49.2, 1.2); planter(-9.4, -3.6, 46.4, 49.4, 1.2); planter(6.6, 16.8, 46.4, 48, 1.1); planter(-11.2, -9.9, 34, 45.4, 1);
    R.box(-6.4, 47.9, 1.2, 4.6, .5, 1.1, 0, STOP, STOP);                                         // the name wall, its lettering left off
    [[-3.6, -1.3], [4.2, 6.6]].forEach(function (s) { for (var i = 0; i < 4; i++) R.box((s[0] + s[1]) / 2, 46.4 + (3 - i) * .4 + .2 - (3 - i) * .2, 0, s[1] - s[0], .4 + (3 - i) * .4, 1.12 - (3 - i) * .28, 0, STOP, STOP); });
    R.box(8.9, 45.95, 1.6, 7.6, .4, 2.9, 0, R.L.paint('#8c7a58', .02)); R.box(8.9, 46.17, 1.95, 6.9, .06, 2.2, 0, DARK);
    R.paving([[-15.6, 28], [-9, 28], [-9, 41], [16.8, 41], [16.8, 55.2], [-15.6, 55.2]], { size: 1.2, color: '#b0a797' });
    [29, 17, 6, -9, -22].forEach(function (v) { R.tree(-15.9, v, { h: 6.4, r: 2.1 }); });

    var out = R.finish();
    out.masks = [K.offset([[-13, S], [12.1, S], [12.1, -42.3], [E, -42.3], [E, 45.3], [11.2, 45.3], [11.2, 51.9], [-13, 51.9]], .3)];
    return out;
  }
});
})();
