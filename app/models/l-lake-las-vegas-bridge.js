/* Landmark: the bridge of the Hilton Lake Las Vegas Resort & Spa (opened 2003 as the Ritz-Carlton), a hotel wing standing on three arches across the lake.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w9.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Look and heights: three photographs of its west side, fitted together to that outline (deck 10 m, roof edge 23.5 m, ridge 29 m above the water).
   Drawn along the bridge: x south, y east, height 0 = the lake. NOT draped: every floor stays level, and the piers and end walls reach 2 m below the lake.
   The place point is over the water, so the placer seats height 0 on the lake as the map paints it. Every loop here has a fixed number of turns. */
(function () {
'use strict';
VDMModels.define('L-lake-las-vegas-bridge', {
  name: 'Hilton Lake Las Vegas, the bridge',
  category: 'Tourism',
  lng: -114.931264, lat: 36.103559,
  clear: 0, rot: -81.27, drape: false,
  note: 'Outline: as our own map draws it (open map data, read 2026-12-23). The west side, its three arches, colors, windows and heights follow three photographs of it (the resort community\'s own site, uploaded 2018 and 2026, and a trade site, 2017). ' +
    'The south gate follows an aerial photograph from the Library of Congress. ASSUMED: the east side repeats the west side in plainer form on its own outline; the windows of the north end; the blank wall under the north end, where the map\'s land lies lower than the real bank.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#e2d0a4', glass: '#3c4850', coat: .35, light: '#ffe2ae' } });
    function P(h, k) { return R.L.paint(h, k == null ? .02 : k); }
    var CREAM = P('#e4d4a8'), PALE = P('#e6d9b4'), YEL = P('#c9975a'), GOLD = P('#c18e52'), TOW = P('#c9975a'), RED = P('#8a4532'), RED2 = P('#934d39'), TAU = P('#cda878'), STO = P('#cdb996'), STD = P('#a39277'), TRM = P('#eee3c6'), SOF = P('#77654e'),
      DARK = P('#3d342c', .01), SHU = P('#8ea692'), IRON = P('#4a3d32', .01), UNDER = P('#8d7c62', .01), CAP = P('#d9c49a');
    var TC = ['#9c6c52', '#98684e', '#9f7056', '#9a6a51', '#96664c', '#9d6b54'].map(function (c) { return R.L.tile(c, 2, .02); });
    var GL = [.1, .3, .55].map(function (l) { return R.facade('glass', { H: 30, lit: l, albedo: '#4e5b62', coat: .35, light: '#ffe2ae' }); }), run = 0;
    function poly(p, L, o) { R.facePoly(p.map(function (q) { return [[q[0], q[1]], q[2]]; }), L, o); }

    /* a wall seen from outside: ax 'x' runs along the bridge (y = c), 'y' across it (x = c); sg is the side it faces. a0..a1 are plain coordinates along the wall */
    function F(ax, c, sg) { var f = { ax: ax, c: c, sg: sg, n: ax === 'x' ? [0, sg, 0] : [sg, 0, 0] };
      f.p = function (a, o, z) { return ax === 'x' ? [a, c + sg * (o || 0), z] : [c + sg * (o || 0), a, z]; };
      f.up = ax === 'x' ? sg < 0 : sg > 0;     // true when "left to right from outside" is a rising coordinate
      return f; }
    function flat(f, a0, a1, o, z0, z1, L) { if (a1 - a0 < .005 || z1 - z0 < .005) return; var A = f.p(f.up ? a0 : a1, o), B = f.p(f.up ? a1 : a0, o); R.walls([[A[0], A[1]], [B[0], B[1]]], z0, z1, L, z0, a0, true); }
    function pane(f, a0, a1, o, z0, z1, k) { run += 1; var A = f.p(f.up ? a0 : a1, o), B = f.p(f.up ? a1 : a0, o), L = GL[k == null ? Math.floor(R.rand() * 3) : k]; R.walls([[A[0], A[1]], [B[0], B[1]]], z0, z1, L, z0 - 7.45, .12 + 4.5 * (run % 97), true); }
    function quad(f, a, o0, o1, z0, z1, L, dir) { var n = f.ax === 'x' ? [dir, 0, 0] : [0, dir, 0]; poly([f.p(a, o0, z0), f.p(a, o1, z0), f.p(a, o1, z1), f.p(a, o0, z1)], L, { toward: n }); }
    function lid(f, a0, a1, o0, o1, z, L, down) { poly([f.p(a0, o0, z), f.p(a1, o0, z), f.p(a1, o1, z), f.p(a0, o1, z)], L, down ? { down: true } : {}); }
    function bar(f, a0, a1, o0, o1, z0, z1, L, under) { flat(f, a0, a1, o1, z0, z1, L); quad(f, a0, o0, o1, z0, z1, L, -1); quad(f, a1, o0, o1, z0, z1, L, 1); lid(f, a0, a1, o0, o1, z1, L); if (under) lid(f, a0, a1, o0, o1, z0, L, true); }
    function arch(f, c, w, o, z0, z1, L, n) { var r = w / 2, zs = z1 - r, p = [f.p(c - r, o, z0), f.p(c + r, o, z0)], i; n = n || 8; for (i = 0; i <= n; i++) { var t = Math.PI * i / n; p.push(f.p(c + r * Math.cos(t), o, zs + r * Math.sin(t))); } poly(p, L, { toward: f.n }); }
    /* a window: pale frame, dark glass, a middle post; shutters and an iron balcony where the photographs show them */
    function win(f, c, w, z0, z1, o) { o = o || {}; var b = o.o || 0; flat(f, c - w / 2 - .16, c + w / 2 + .16, b + .03, z0 - .14, z1 + .16, TRM); pane(f, c - w / 2, c + w / 2, b + .05, z0, z1); flat(f, c - .05, c + .05, b + .07, z0, z1, TRM);
      if (o.sh) { flat(f, c - w / 2 - 1.02, c - w / 2 - .2, b + .07, z0 - .08, z1 + .08, SHU); flat(f, c + w / 2 + .2, c + w / 2 + 1.02, b + .07, z0 - .08, z1 + .08, SHU); }
      if (o.bal) { bar(f, c - w / 2 - .45, c + w / 2 + .45, b, b + .75, z0 - .22, z0 - .02, TRM, true); rail(f, c - w / 2 - .4, c + w / 2 + .4, b + .7, z0 - .02, z0 + .92); } }
    function rail(f, a0, a1, o, z0, z1) { var i, n = Math.max(3, Math.min(14, Math.round((a1 - a0) / .32))); flat(f, a0, a1, o, z1 - .08, z1, IRON); for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; flat(f, a - .025, a + .025, o, z0, z1, IRON); } }
    function gallery(f, c, w, o) { arch(f, c, w + .5, o + .03, 10.4, 15.5, TRM); arch(f, c, w, o + .06, 10.5, 15.25, DARK); }
    function balus(f, a0, a1, o) { flat(f, a0, a1, o, 11.25, 11.45, TRM); flat(f, a0, a1, o, 10.35, 10.6, TRM); var i, n = Math.min(40, Math.round((a1 - a0) / .55)); for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; flat(f, a - .1, a + .1, o, 10.6, 11.25, TRM); } }
    /* a box standing out from the wall, with its little tile roof */
    function bay(f, a0, a1, d, z0, z1, L) { bar(f, a0, a1, 0, d, z0, z1, L, true); shed(f, a0 - .25, a1 + .25, d + .3, z1, .62); }
    function shed(f, a0, a1, d, z, h) { R.asRoof(function () { poly([f.p(a0, d, z), f.p(a1, d, z), f.p(a1, 0, z + h), f.p(a0, 0, z + h)], TC[1]); }); [[a0, -1], [a1, 1]].forEach(function (e) { poly([f.p(e[0], 0, z), f.p(e[0], d, z), f.p(e[0], 0, z + h)], CAP, { toward: f.ax === 'x' ? [e[1], 0, 0] : [0, e[1], 0] }); }); flat(f, a0, a1, d, z - .14, z, CAP); lid(f, a0, a1, 0, d, z - .14, SOF, true); }
    /* tile roof laid in patches of slightly different clay */
    function tiles(A, B, C, D, nu, nv) { function mix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; } var i, k;
      R.asRoof(function () { for (k = 0; k < nv; k++) { var a = mix(A, D, k / nv), b = mix(B, C, k / nv), c = mix(B, C, (k + 1) / nv), d = mix(A, D, (k + 1) / nv); for (i = 0; i < nu; i++) { var q = [mix(a, b, i / nu), mix(a, b, (i + 1) / nu), mix(d, c, (i + 1) / nu), mix(d, c, i / nu)]; if (Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]) < .03) q.pop(); poly(q, TC[Math.floor(R.rand() * TC.length)]); } } }); }

    var YW = -11.7, YE = 10.7, YB = -13.1, RY = -.5, SL = .46, W = F('x', YW, -1), E = F('x', YE, 1), N = 6;

    /* ================= the stone bridge: three flat arches, two piers in the water, a solid end at each bank ================= */
    var DK = 10.35, SP = 6.1, spans = [[-50, -20.1, 9], [-13.4, 15.1, 9.25], [22, 54.8, 9]], y0 = YW - .15, y1 = YE + .15, BOT = -2;
    spans.forEach(function (s) { var n = 14, i, p = []; for (i = 0; i <= n; i++) { var t = -1 + 2 * i / n; p.push([s[0] + (s[1] - s[0]) * i / n, SP + (s[2] - SP) * (1 - t * t)]); } 
      for (i = 0; i < n; i++) { var a = p[i], b = p[i + 1]; poly([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y0, DK], [a[0], y0, DK]], STO, { toward: [0, -1, 0] }); poly([[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y1, DK], [a[0], y1, DK]], STO, { toward: [0, 1, 0] });
        poly([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], UNDER, { down: true });
        flat(W, a[0], b[0], .2, Math.max(a[1], b[1]) + .02, Math.max(a[1], b[1]) + .2, TRM); } });
    [[-20.1, -13.4], [15.1, 22]].forEach(function (p) { var c = (p[0] + p[1]) / 2, w = p[1] - p[0]; R.box(c, (y0 + y1) / 2, SP - .01, w, y1 - y0, DK - SP + .01, 0, STO); R.box(c, (YB + y1) / 2, BOT, w - 1.2, y1 - YB, SP + 1.6 - BOT, 0, STO); R.box(c, (YB + y1) / 2, BOT, w - .5, y1 - YB + .7, 3, 0, STO); R.box(c, (YB + y1) / 2, BOT, w - .44, y1 - YB + .76, 2.35, 0, STD); });
    R.box(-53.8, -.5, BOT, 7.6, 25.6, DK - BOT, 0, STO); R.box(-58.7, 1.2, BOT, 3.8, 16.6, DK - BOT, 0, STO); R.box(57.25, -.4, BOT, 4.9, 25.4, DK - BOT, 0, STO); R.box(60.6, -5, BOT, 2.2, 15.8, DK - BOT, 0, STO);
    flat(W, -57.6, 59.7, .3, DK - .2, DK + .05, TRM); flat(E, -57.6, 59.7, .3, DK - .2, DK + .05, TRM);
    R.cap([[-57.6, y0 - .15], [59.7, y0 - .15], [59.7, y1 + .15], [-57.6, y1 + .15]], [], DK, CAP);

    /* ================= the houses on it, north to south: wall color, east line, eaves, ridge ================= */
    var H = [[-56, -24, CREAM, YE, 23.5, 28.9, 9], [-24, -15.4, RED, 12.4, 24.2, 29.7, 3], [-15.4, -9.8, YEL, YE, 23.6, 29, 2], [-9.8, 11.3, PALE, 8, 25.7, 30.6, 6], [11.3, 26.6, YEL, YE, 23.7, 29.1, 5], [26.6, 30.7, RED2, YE, 23.4, 28.7, 1], [30.7, 58, CREAM, YE, 23.7, 29.1, 8]];
    H.forEach(function (h, i) { var a = h[0], b = h[1], L = h[2], ye = h[3], ew = h[4], rz = h[5], k = (rz - ew) / (RY - YW), ee = rz - k * (ye - RY), ov = .65, e = F('x', ye, 1), nt = Math.max(1, Math.round((b - a) / 3.4));
      flat(W, a, b, 0, DK, ew, L); flat(e, a, b, 0, DK, ee, L);
      [[a, -1], [b, 1]].forEach(function (s) { poly([[s[0], YW, DK], [s[0], ye, DK], [s[0], ye, ee], [s[0], RY, rz], [s[0], YW, ew]], L, { toward: [s[1], 0, 0] }); });
      flat(W, a, b, .12, ew - .5, ew - .22, TRM); flat(e, a, b, .12, ee - .5, ee - .22, TRM);
      var a2 = a - (i ? .12 : 0), b2 = b + (i < N ? .12 : 0), hipN = 0, hipS = i === N ? 7 : 0;
      tiles([a2, YW - ov, ew - ov * k + .12], [b2, YW - ov, ew - ov * k + .12], [b2 - hipS, RY, rz + .12], [a2 + hipN, RY, rz + .12], nt, 4); tiles([b2, ye + ov, ee - ov * k + .12], [a2, ye + ov, ee - ov * k + .12], [a2 + hipN, RY, rz + .12], [b2 - hipS, RY, rz + .12], nt, 4);
      if (hipN) tiles([a2, ye + ov, ee - ov * k + .12], [a2, YW - ov, ew - ov * k + .12], [a2 + hipN, RY, rz + .12], [a2 + hipN, RY, rz + .12], 6, 3); if (hipS) tiles([b2, YW - ov, ew - ov * k + .12], [b2, ye + ov, ee - ov * k + .12], [b2 - hipS, RY, rz + .12], [b2 - hipS, RY, rz + .12], 6, 3);
      [[W, ew], [e, ee]].forEach(function (q) { var z = q[1] - ov * k; flat(q[0], a2, b2, ov, z - .16, z + .12, SOF); lid(q[0], a2, b2, 0, ov, z - .16, SOF, true); });
      if (!hipN) poly([[a2, YW - ov, ew - ov * k - .1], [a2, RY, rz - .1], [a2, RY, rz + .12], [a2, YW - ov, ew - ov * k + .12]], CAP, { toward: [-1, 0, 0] }); if (!hipS) poly([[b2, YW - ov, ew - ov * k - .1], [b2, RY, rz - .1], [b2, RY, rz + .12], [b2, YW - ov, ew - ov * k + .12]], CAP, { toward: [1, 0, 0] });
    });
    [-5, 7].forEach(function (x) { R.box(x, -2.4, 28.6, .95, .95, 3, 0, CREAM); R.box(x, -2.4, 31.6, 1.35, 1.35, .25, 0, TC[2]); });

    /* ----- the west side, as photographed ----- */
    var Q = -YB + YW;   // how far the standing-out boxes come forward: 1.4 m
    bay(W, -51.2, -41.4, Q, 9.6, 19.2, GOLD); bay(W, -41.4, -37.3, Q, 9.6, 14.9, GOLD); win(W, -49.2, 1.4, 11.5, 13.7, { o: Q }); arch(W, -46, 1.9, Q + .03, 10.6, 14.2, TRM); arch(W, -46, 1.5, Q + .06, 10.7, 14, SHU); win(W, -39.4, 1.5, 11.5, 13.6, { o: Q }); win(W, -45, 1.4, 16.4, 18.4, { o: Q });
    [-48.5, -44.2, -39.9, -26.8].forEach(function (x) { win(W, x, 1.5, 20.4, 21.9); }); [-35.5, -31.1].forEach(function (x) { win(W, x, 1.5, 20.4, 21.9, { sh: 1 }); }); win(W, -39.9, 1.5, 16.8, 18.4); [-35.4, -31.1, -26.8].forEach(function (x) { win(W, x, 1.3, 16.1, 18.3, { bal: 1 }); });
    [-35.3, -31, -26.6].forEach(function (x) { gallery(W, x, 3.5, 0); }); balus(W, -37.3, -24, .3);
    bar(W, -24, -15.4, 0, Q, 9.6, 24.05, RED, true); bay(W, -15.4, -9.9, Q, 9.6, 15.5, RED); bar(W, -24.1, -9.8, Q, Q + .12, 9.45, 9.75, TRM, true);
    [-22, -17.7].forEach(function (x) { arch(W, x, 2.3, Q + .03, 19.7, 22.9, TRM); arch(W, x, 1.9, Q + .06, 19.8, 22.7, DARK); rail(W, x - 1, x + 1, Q + .12, 19.8, 20.8); win(W, x, 1.7, 16.2, 18.7, { o: Q }); rail(W, x - .9, x + .9, Q + .14, 16.2, 17.1); flat(W, x - .4, x + .4, Q + .04, 14.9, 15.7, TRM); });
    win(W, -22, 1.9, 11.6, 14, { o: Q }); win(W, -17.7, 1.9, 11.6, 14, { o: Q }); flat(W, -13.7, -11.6, Q + .03, 11.2, 14.4, TRM); flat(W, -13.5, -11.8, Q + .06, 11.4, 14.2, SHU);
    win(W, -12.6, 1.5, 20.3, 22, { sh: 1 }); win(W, -12.6, 1.5, 17, 18.7, { sh: 1 });
    flat(W, -9.8, 11.3, .05, DK, 16.6, TAU); flat(W, -9.8, 11.3, .12, 16.5, 16.75, TRM); [-7.9, -3.7, .5, 4.8, 9].forEach(function (x) { gallery(W, x, 3.5, .05); win(W, x, 1.6, 17.6, 19); }); balus(W, -9.8, 11.3, .3);
    [-3.7, .5, 4.8].forEach(function (x) { arch(W, x, 2.4, .03, 19.7, 24.1, TRM); arch(W, x, 1.9, .06, 19.9, 23.85, DARK); flat(W, x - .05, x + .05, .08, 19.9, 23.6, TRM); bar(W, x - 1.3, x + 1.3, 0, .8, 19.55, 19.75, TRM, true); rail(W, x - 1.25, x + 1.25, .75, 19.75, 20.75); }); win(W, -7.9, 1.6, 20.6, 22.3, { sh: 1 }); win(W, 9, 1.6, 20.6, 22.3, { sh: 1 });
    bay(W, 11.3, 21.3, Q, 9.6, 15.6, GOLD); bay(W, 21.3, 26.7, Q, 9.6, 19.6, GOLD); bay(W, 26.7, 30.7, Q, 9.6, 15.5, GOLD); bar(W, 11.2, 30.8, Q, Q + .12, 9.45, 9.75, TRM, true);
    [14.2, 19.1].forEach(function (x) { flat(W, x - 1.25, x + 1.25, Q + .03, 10.7, 14, TRM); flat(W, x - 1.05, x + 1.05, Q + .06, 10.9, 13.8, DARK); }); arch(W, 23.9, 2.2, Q + .03, 10.6, 14.8, TRM); arch(W, 23.9, 1.8, Q + .06, 10.7, 14.6, DARK); win(W, 28.7, 1.7, 11.6, 13.9, { o: Q }); win(W, 24, 1.6, 16.8, 19, { o: Q });
    win(W, 14.4, 1.7, 20.7, 22.4, { sh: 1 }); win(W, 14.4, 1.7, 17.4, 19.1, { sh: 1 }); win(W, 19.2, 1.6, 20.7, 22.4); win(W, 19.2, 1.6, 17.4, 19.1); win(W, 24, 1.6, 20.7, 22.4, { sh: 1 }); win(W, 28.7, 1.4, 20.1, 22.3, { bal: 1 }); win(W, 28.7, 1.4, 16.8, 19, { bal: 1 });
    [33.5, 48.4, 53.2].forEach(function (x) { win(W, x, 1.5, 20.6, 22.4); }); [38.5, 43.6].forEach(function (x) { win(W, x, 1.5, 20.6, 22.4, { sh: 1 }); }); [33.6, 38.5, 43.5].forEach(function (x) { win(W, x, 1.3, 16.8, 19, { bal: 1 }); }); win(W, 48.3, 1.5, 17.4, 19.1);
    [33.6, 38.6, 43.6].forEach(function (x) { gallery(W, x, 3.6, 0); }); balus(W, 30.7, 45.9, .3);
    bay(W, 45.9, 50.8, Q, 9.6, 15.5, GOLD); bay(W, 50.8, 55.6, Q, 9.6, 19.7, GOLD); win(W, 48.2, 1.9, 11.4, 13.9, { o: Q }); arch(W, 53, 2.2, Q + .03, 11.2, 14.3, TRM); arch(W, 53, 1.8, Q + .06, 11.4, 14.1, SHU); win(W, 53.1, 1.6, 16.9, 19, { o: Q });

    /* ----- the east side: the same houses on their own outline, drawn plainer (no photograph shows it near) ----- */
    var RE = F('x', 12.4, 1), CE = F('x', 8, 1);
    [-47, -42.2, -37.4, -32.6, -27.8, 14.5, 19.3, 24.1, 33.8, 38.6, 43.4, 48.2].forEach(function (x) { win(E, x, 1.5, 20.4, 22); win(E, x, 1.5, 17, 18.7); }); [-45.5, -40.8, -36.1, -31.4, -26.8, 14.5, 19.3, 24.1, 33.8, 38.6, 43.4, 48.2].forEach(function (x) { gallery(E, x, 3.4, 0); });
    [-21.8, -17.6].forEach(function (x) { win(RE, x, 1.6, 20.4, 22.2); win(RE, x, 1.6, 16.9, 18.7); win(RE, x, 1.7, 11.6, 14); }); poly([[-24, YE, 9.6], [-15.4, YE, 9.6], [-15.4, 12.4, 9.6], [-24, 12.4, 9.6]], SOF, { down: true }); flat(RE, -24, -15.4, 0, 9.6, DK, RED); win(E, -12.6, 1.5, 20.3, 22); win(E, -12.6, 1.5, 17, 18.7);
    [-7.4, -3.2, 1, 5.2, 9].forEach(function (x) { gallery(CE, x, 3.3, 0); win(CE, x, 1.6, 17.6, 19.2); win(CE, x, 1.6, 20.8, 22.6); }); balus(E, -9.8, 11.3, .2); balus(E, 30.7, 53.5, .2); balus(E, -50, -24, .2);

    /* ================= the four corner towers ================= */
    function tower(x0, x1, ya, yb, z, L, side) { var cx = (x0 + x1) / 2, cy = (ya + yb) / 2, w = x1 - x0, d = yb - ya; R.box(cx, cy, 9.6, w, d, z - 9.6, 0, L); lidDown(x0, x1, ya, yb); R.box(cx, cy, 24.1, w + .24, d + .24, .3, 0, TRM); R.box(cx, cy, z - .1, w + 1.1, d + 1.1, .28, 0, SOF);
      R.asRoof(function () { R.hip(cx, cy, Math.max(w, d) + 1.2, Math.min(w, d) + 1.2, w >= d ? 0 : Math.PI / 2, z + .18, 1.75, TC[0]); });
      var f = F('x', side < 0 ? ya : yb, side), ex = F('y', cx < 0 ? x0 : x1, cx < 0 ? -1 : 1); [[f, cx], [ex, cy]].forEach(function (q) { arch(q[0], q[1], 1.2, .03, 25.3, 27.4, TRM); arch(q[0], q[1], .9, .06, 25.4, 27.25, SHU); win(q[0], q[1], 1.6, 20, 22.4); win(q[0], q[1], 1.6, 16.4, 18.7); arch(q[0], q[1], 2.2, .03, 10.5, 14.4, TRM); arch(q[0], q[1], 1.8, .06, 10.5, 14.2, DARK); }); }
    function lidDown(x0, x1, ya, yb) { poly([[x0, ya, 9.6], [x1, ya, 9.6], [x1, yb, 9.6], [x0, yb, 9.6]], SOF, { down: true }); }
    tower(-57.1, -51.2, YB, -7.2, 28.5, TOW, -1); tower(55.6, 61.5, YB, -7.2, 28.6, PALE, -1); tower(-56.5, -50.2, 7, 13.2, 28.3, TOW, 1); tower(53.5, 59.7, 6.4, 12.5, 28, CREAM, 1);

    /* ================= the two gates: the south one from the Library of Congress aerial; the north one seen only from far off ================= */
    // the paved court before the south gate, level with the bridge's floor: it runs into the rising bank
    R.box(64.4, -.4, BOT, 5.4, 15, DK - BOT - .05, 0, STO, CAP);
    var GS = F('y', 61.6, 1), WS = F('y', 58, 1), GN = F('y', -60.5, -1);
    R.box(59.8, -.8, DK, 3.6, 7.4, 21.6 - DK, 0, PALE); tiles([57.5, -5, 21.5], [62.1, -5, 21.5], [62.1, -.8, 24], [57.5, -.8, 24], 2, 2); tiles([62.1, 3.4, 21.5], [57.5, 3.4, 21.5], [57.5, -.8, 24], [62.1, -.8, 24], 2, 2); poly([[61.6, -4.5, 21.6], [61.6, 2.9, 21.6], [61.6, -.8, 23.8]], PALE, { toward: [1, 0, 0] });
    arch(GS, -.8, 4.6, .04, 10.4, 15.4, TRM); arch(GS, -.8, 3.9, .08, 10.4, 15, DARK); win(GS, -.8, 2, 17.2, 19.6, { bal: 1 }); [4.6].forEach(function (y) { win(WS, y, 1.5, 17.4, 19.2); gallery(WS, y, 2.4, 0); });
    R.box(-58, 1.2, DK, 5, 16.6, 22.4 - DK, 0, CREAM); shed(GN, -7.3, 9.7, -.2, 22.3, 0); tiles([-61, 9.9, 22.3], [-61, -7.5, 22.3], [-54, -6, 25.2], [-54, 8.4, 25.2], 5, 2); flat(GN, -7.3, 9.7, .05, 21.7, 22.2, TRM); arch(GN, 1.2, 4.6, .04, 10.4, 15.4, TRM); arch(GN, 1.2, 3.9, .08, 10.4, 15, DARK); bar(GN, -1.6, 4, 0, .9, 10.15, 10.4, TRM, true); rail(GN, -1.5, 3.9, .85, 10.4, 11.4); [-4.2, 6.6].forEach(function (y) { win(GN, y, 1.6, 17.4, 19.4); win(GN, y, 1.6, 11.6, 13.8); }); win(GN, 1.2, 2, 17.2, 19.6);

    var r = R.finish();
    /* a tiny ring only: the map drops its own gray box when the MIDDLE of the box lies in a ring (that middle is at about 0.4, -0.9 here),
       and it stops painting the lake inside a ring, so a ring round the whole bridge would leave bare ground under the arches */
    r.masks = [[[-0.6, -1.9], [1.4, -1.9], [1.4, 0.1], [-0.6, 0.1]]];
    if (/[?&]lmstats=(1|lakebridge)/.test(location.search)) console.log('LMSTATS L-lake-las-vegas-bridge ' + JSON.stringify(r.stats));
    return r;
  }
});
})();
