/* Landmark: Gemma, three apartment buildings on both sides of 3rd Street, south of Charleston Boulevard; leasing began in 2026.
   Not a project: no dot, no card. Sources and every figure: models/notes-zip-w6.md (2026-12-23).
   - Outlines: OpenStreetMap by way of OpenFreeMap, three rings.
   - Look and heights: the property's own photographs (October 2026) for the 3rd Street sides and the pool court; the developer's published drawing for the Charleston Boulevard end of the east building.
   Drawn in plain metres, x east and y north, 0,0 at the map point in the middle of 3rd Street. */
(function () {
'use strict';
VDMModels.define('L-gemma', {
  name: 'Gemma',
  category: 'Non-Tourism',
  lng: -115.15115, lat: 36.15715,
  clear: 4, rot: 0,
  note: 'Outlines: OpenStreetMap (read through OpenFreeMap 2026-12-23), three buildings. Look: the property\'s own photographs of October 2026 for the 3rd Street sides and the pool court; the developer\'s drawing for the north end of the east building. ' +
    'Height 22.9 m, seven storeys, measured on a photograph. ASSUMED: the alley sides, the back and south sides, the roofs, the ground floor except on 3rd Street, and where things stand on the pool deck.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#cfcabf', glass: '#2a4256', coat: .3, light: '#ffe2ae' } });
    var H = 22.9, P = 3.46, T0 = 20.85, ZP = 4.8, ZD = 6.1, i, j, k;
    var WHITE = R.L.paint('#d4cfc5', .02), WHITE2 = R.L.paint('#c5c0b6', .02), JNT = R.L.paint('#aba69c', .01), DARK = R.L.paint('#3d3c3b', .02), DARK2 = R.L.paint('#2c2b2b', .01), BLACK = R.L.paint('#1f1e1e', .01), WFR = R.L.paint('#dcd8cf', .02), SIDING = R.L.paint('#6a6662', .02),
      OCHRE = R.L.paint('#a8854a', .05), TIMB = R.L.paint('#9a7449', .1), SLAT = R.L.paint('#7d5a3c', .03), LOUV = R.L.mesh('#262525', .45, .16), RAIL = R.L.mesh('#252425', .6, .11), GRAIL = R.L.mesh('#5b6670', .55, .3), ROOF = R.L.concrete(.01, '#b3aea4'), BASE = R.L.paint('#85807a', .02), SAND = R.L.paint('#b59a72', .04),
      PAVE = R.L.paving('#b9ab96', 1.6), SCR = R.L.paint('#1d2a44', .08), DOT = R.L.light('#a9c8ff', .9), GREEN = R.L.leaf('#4d6338', .3), NAVY = R.L.paint('#2f3c57', .02), LOUNGE = R.L.paint('#cfcac0', .02);
    function gl(lit, alb) { return R.facade('glass', { H: 60, lit: lit, albedo: alb || '#2a4256', coat: .3, light: '#ffe2ae' }); }
    var GLASS = [gl(.14), gl(.34), gl(.08, '#314b5e')], SHOP = gl(.55, '#2a3331');

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function fc(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var run = 0;
    function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L || GLASS[Math.floor(R.rand() * 3)], y0 - 7.45, .12 + 4.5 * (Math.floor(run / 3) % 97) + 1.5 * (run % 3), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, top) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, top || L); if (under) lid(f, s0, s1, o0, o1, y0, under === true ? L : under, true); }
    function slab(f, s0, s1, o0, o1, y0, y1, L, under, top) { bar(f, s0, s1, o0, o1, y0, y1, L, under, top); R.walls([f.at(s1, o0), f.at(s0, o0)], y0, y1, L, y0, 0, true); }
    function wall(f, s0, s1, o, y0, y1, L, ops) {
      var ys = [y0, y1]; ops.forEach(function (q) { [q[2], q[3]].forEach(function (y) { if (y > y0 && y < y1 && ys.indexOf(y) < 0) ys.push(y); }); }); ys.sort(function (a, b) { return a - b; });
      for (var n = 0; n < ys.length - 1; n++) { var a = ys[n], b = ys[n + 1], m = (a + b) / 2, s = s0; if (b - a < .004) continue;
        ops.filter(function (q) { return q[2] < m && q[3] > m; }).sort(function (p, q) { return p[0] - q[0]; }).forEach(function (q) { flat(f, s, q[0], o, a, b, L); s = Math.max(s, q[1]); }); flat(f, s, s1, o, a, b, L); }
    }
    function rail(f, s0, s1, o, y, L) { flat(f, s0, s1, o, y + .08, y + 1.06, L || RAIL); flat(f, s0, s1, o + .015, y + 1.02, y + 1.09, BLACK); flat(f, s0, s1, o + .015, y + .04, y + .1, BLACK); }
    /* windows: a wide one of six panes, a narrow one of two; white bars on the white walls, black on the dark ones */
    function six(f, a, b, o, t, F) { flat(f, a, b, o + .015, t - 2.15, t, F); var m = (a + b) / 2; [[a + .05, m - .03], [m + .03, b - .05]].forEach(function (q) { pane(f, q[0], q[1], o + .03, t - 1.42, t - .05); pane(f, q[0], q[1], o + .03, t - 2.1, t - 1.48); }); flat(f, a, b, o + .04, t - .76, t - .71, F); }
    function two(f, a, b, o, t, F) { flat(f, a, b, o + .015, t - 2.15, t, F); pane(f, a + .05, b - .05, o + .03, t - 1.42, t - .05); pane(f, a + .05, b - .05, o + .03, t - 2.1, t - 1.48); }
    function doors(f, list, o, y) { list.forEach(function (q) { flat(f, q[0], q[1], o + .015, y, y + 2.35, q[2] || BLACK); pane(f, q[0] + .08, q[1] - .08, o + .03, y + .08, y + 2.27); }); }

    var TT = [0, 1, 2, 3, 4].map(function (q) { return T0 - P * q; });                       // the window heads of the five upper floors
    function yb(t) { return t - 2.45; } function yt(r) { return r ? TT[r] + .1 : T0 + .15; }
    /* the plain white walls: a row of [kind, from, to]: 'w' wide then narrow window, 'v' narrow then wide, 'b' balcony; every floor alike */
    function plain(f, s0, s1, z0, list, rows, L, FR) {
      L = L || WHITE; FR = FR || WFR; var ops = []; rows.forEach(function (r) { list.forEach(function (q) { if (q[0] === 'b') ops.push([q[1], q[2], yb(TT[r]), yt(r)]); }); }); wall(f, s0, s1, 0, z0, H, L, ops);
      rows.forEach(function (r) { var t = TT[r], y = yb(t); if (y - .8 > z0) { flat(f, s0, s1, .008, y - .16, y - .12, JNT); flat(f, s0, s1, .008, y - .78, y - .74, JNT); }
        list.forEach(function (q) { var a = q[1], b = q[2], w = b - a; if (q[0] === 'w') { six(f, a, a + w * .57, 0, t, FR); two(f, b - w * .27, b, 0, t, FR); } else if (q[0] === 'v') { two(f, a, a + w * .27, 0, t, FR); six(f, b - w * .57, b, 0, t, FR); }
          else { var d = 1.6; flat(f, a, b, -d, y, yt(r), WHITE2); side(f, a, -d, 0, y, yt(r), WHITE2); side(f, b, -d, 0, y, yt(r), WHITE2, true); lid(f, a, b, -d, 0, y, WHITE2); lid(f, a, b, -d, 0, yt(r), WHITE2, true); doors(f, [[a + .35, a + 1.25, WFR], [a + 1.6, Math.min(b - .15, a + 3), WFR]], -d, y); rail(f, a, b, -.05, y); } }); });
    }
    function rhythm(l, from, to) { var o = [], s = from, n = 0; while (true) { var w = n % 2 ? 3.3 : 2.5; if (s + w > to) break; o.push([n % 2 ? 'b' : n % 4 ? 'v' : 'w', s, s + w]); s += w + .85; n++; } return o; }
    /* the end blocks: a white frame, dark fields with black windows, balconies open at the corner. For every floor a list of
       ['d', a, b, [[window], ...]] dark field, ['b', a, b] balcony, ['c', a, b] balcony that runs to the corner at b (or at a when it is 0), ['p', a, b] a white pier in front of it, ['s', a, b] timber slats */
    function framed(f, m, z0, floors) {
      var ops = []; floors.forEach(function (fl, r) { if (!fl) return; var y = yb(TT[r]) - .4, y1 = r ? TT[r] + .02 : T0 + .92; fl.forEach(function (q) { if (q[0] !== 'p' && q[0] !== 's') { var e = m(q[1], q[2]); ops.push([e[0], e[1], y, q[0] === 'l' ? T0 + .5 : y1]); } }); });
      var z = m(0, m.L); wall(f, z[0], z[1], 0, z0, H, WHITE, ops);
      floors.forEach(function (fl, r) { if (!fl) return; var t = TT[r], y = yb(t) - .4, y1 = r ? t + .02 : T0 + .92, D = 1.7;
        fl.forEach(function (q) { var e = m(q[1], q[2]), a = e[0], b = e[1], back = q[0] === 'l' ? WHITE2 : DARK2, top = q[0] === 'l' ? T0 + .5 : y1;
          if (q[0] === 'd') { flat(f, a, b, -.06, y, y1, DARK); q[3].forEach(function (w) { var v = m(w[0], w[1]); two(f, v[0], v[1], -.06, t, BLACK); }); }
          else if (q[0] === 'p') { bar(f, a, b, -.7, 0, y, y1, WHITE); } else if (q[0] === 's') { for (var s = y + .15; s < y1 - .1; s += .2) flat(f, a, b, .04, s, s + .09, SLAT); [a, b - .08].forEach(function (x) { flat(f, x, x + .08, .05, y + .1, y1, SLAT); }); }
          else { var ca = q[0] !== 'b' && a < .01, cb = q[0] !== 'b' && b > f.l - .01, d = q[0] === 'l' ? 5.5 : D, a1 = a + (ca ? D : 0), b1 = b - (cb ? D : 0);
            flat(f, a1, b1, -d, y, top, back); if (!ca) side(f, a, -d, 0, y, top, back); if (!cb) side(f, b, -d, 0, y, top, back, true); lid(f, a, b, -d, 0, y, WHITE2); lid(f, a, b, -d, 0, top, q[0] === 'l' ? TIMB : DARK2, true); if (r === 0 && q[0] !== 'l') { flat(f, a, b, -.08, t + .02, y1, DARK); }
            var n = Math.max(1, Math.round((b1 - a1 - .5) / 1.15)), w = (b1 - a1 - .4) / n, dl = []; for (var x = 0; x < n; x++) dl.push([a1 + .2 + x * w + .06, a1 + .2 + (x + 1) * w - .06]); doors(f, dl, -d, y); rail(f, a, b, -.06, y, q[0] === 'l' ? GRAIL : RAIL); } }); });
    }
    function mir(l, far, off) { var fn = far ? function (a, b) { return [l - off - b, l - off - a]; } : function (a, b) { return [off + a, off + b]; }; return fn; }
    function M(f, L, fromEnd, off) { var fn = mir(f.l, fromEnd, off || 0); fn.L = L; return fn; }
    /* the dark strip between a white wall and an end block, set back a little, with one window a floor */
    function joint(f, a, b, z0, win) { flat(f, a, b, -1.4, z0, H, DARK); side(f, a, -1.4, 0, z0, H, WHITE2); side(f, b, -1.4, 0, z0, H, WHITE2, true); if (win) TT.forEach(function (t) { if (t - 2.2 > z0) six(f, (a + b) / 2 - .75, (a + b) / 2 + .75, -1.4, t, WFR); }); }
    function dots(f, a, b, o, y0, y1) { flat(f, a, b, o, y0, y1, SCR); var ny = Math.floor((y1 - y0) / .24); for (var s = a + .15; s < b - .2; s += .3) for (var q = 0; q < ny; q++) if (R.rand() < .34) flat(f, s, s + .13, o + .02, y0 + .06 + q * .24, y0 + .19 + q * .24, DOT); }

    /* ================= the two west buildings on 3rd Street: white front, dark joint, framed block at the north corner ================= */
    var FRONT = [['w', 2.34, 4.87], ['w', 6.13, 8.63], ['v', 9.89, 12.34], ['b', 12.93, 16], ['v', 16.82, 19.24], ['b', 20.02, 23.5], ['v', 24.3, 26.8], ['b', 27.6, 31.1], ['v', 32.1, 34.7], ['b', 35.5, 39], ['w', 39.8, 42.3]], ALL = [0, 1, 2, 3, 4];
    function tri3(a) { return [[a, a + .92], [a + 1.25, a + 2.17], [a + 2.5, a + 3.42]]; }
    var A = [['d', .9, 5.4, tri3(1.4)], ['c', 5.4, 12.2], ['s', 7.6, 12.2]], B = [['d', .4, 4.3, tri3(.65)], ['c', 5.3, 12.2], ['p', 10.6, 11.5]];
    function west(E, N, S, WS) {
      plain(E, 0, 43.6, ZP, FRONT, ALL); joint(E, 43.6, 46, ZP, true); var m = M(E, E.l - 46, false, 46); framed(E, m, ZP, [A, B, A, B, A].map(function (fl) { return fl.map(function (q) { var c = q.slice(); if (c[2] === 12.2) c[2] = E.l - 46; return c; }); }));
      // the north side: the same block turns the corner, then a dark grey part (seen past the corner in two photographs), then assumed
      var n = M(N, 12.2, false, 0); framed(N, n, ZP, [A, B, A, B, A].map(function (fl) { return fl.map(function (q) { return [q[0], 12.2 - q[2], 12.2 - q[1], (q[3] || []).map(function (w) { return [12.2 - w[1], 12.2 - w[0]]; })]; }); }));
      plain(N, 12.2, N.l, ZP, rhythm(N.l, 14, N.l - 1.2), ALL, DARK, BLACK); plain(S, 0, S.l, ZP, rhythm(S.l, 2, S.l - 2), ALL); WS.forEach(function (f) { plain(f, 0, f.l, ZP, rhythm(f.l, 1.6, f.l - 1), ALL); });
      // the ground: ochre walls and tall black slatted stairs in front of the garage, a terrace over them
      var o = 3.6, z0 = .9, zE = 41; flat(E, z0, zE, o, 0, ZP - .1, OCHRE); lid(E, z0, zE, 0, o, ZP, PAVE); side(E, z0, 0, o, 0, ZP, OCHRE, true); side(E, zE, 0, o, 0, ZP, DARK); flat(E, z0, zE, o + .02, ZP - .5, ZP, DARK2); rail(E, z0, zE, o - .05, ZP);
      for (var q = 0; q < 5; q++) { var a = 6.2 + q * 7.25, b = a + 3.6; flat(E, a, b, o + .06, 0, ZP, SHOP); flat(E, a, b, o + .35, .1, 7.35, LOUV); [a, (a + b) / 2 - .05, b - .12].forEach(function (s) { flat(E, s, s + .12, o + .38, 0, 7.4, BLACK); }); side(E, a, o, o + .36, 0, 7.4, LOUV, true); side(E, b, o, o + .36, 0, 7.4, LOUV); slab(E, a - .05, b + .05, .7, o + .4, 7.4, 7.55, DARK2, true); flat(E, b, b + 2.4, o - 1.6, ZP, ZP + 1.7, DARK2); }
      flat(E, zE, E.l, .3, 0, 3.3, BLACK); for (var s = zE + .2; s < E.l - 1.5; s += 1.9) { pane(E, s, s + 1.75, .32, .15, 2.3, SHOP); pane(E, s, s + 1.75, .32, 2.38, 3.2, SHOP); } dots(E, zE, E.l, .9, 3.35, 4.25); bar(E, zE, E.l, 0, .88, 3.3, ZP, OCHRE, true, WHITE2);
      flat(N, 0, 12.2, .1, 0, ZP, BLACK); for (s = .6; s < 11; s += 1.9) pane(N, s, s + 1.75, .12, .15, 3.6, SHOP); slab(N, .2, 12, .1, 1.9, 3.7, 3.85, BLACK, true); flat(N, 12.2, N.l, 0, 0, ZP, BASE); flat(S, 0, S.l, 0, 0, ZP, BASE);
    }
    west(fc([-16.8, -51.3], [-12.9, 6.8]), fc([-12.9, 6.8], [-49.1, 9.3]), fc([-54.9, -48.9], [-16.8, -51.3]), [fc([-49.1, 9.3], [-52, -11.4]), fc([-52, -11.4], [-35.6, -12.4]), fc([-35.6, -12.4], [-36.6, -28.2]), fc([-36.6, -28.2], [-53.2, -27.2]), fc([-53.2, -27.2], [-54.9, -48.9])]);
    west(fc([-11.5, 31.9], [-8.1, 90]), fc([-8.1, 90], [-46.2, 92.4]), fc([-47.7, 33.8], [-11.5, 31.9]), [fc([-47.7, 54.4], [-47.7, 33.8]), fc([-31.7, 53.5], [-47.7, 54.4]), fc([-30.8, 68.6], [-31.7, 53.5]), fc([-47.7, 67.7], [-30.8, 68.6]), fc([-46.2, 92.4], [-47.7, 67.7])]);
    [[[-49.1, 9.3], [-54.9, -48.9]], [[-46.2, 92.4], [-47.7, 33.8]]].forEach(function (q) { var f = fc(q[0], q[1]); flat(f, 0, f.l, 0, 0, ZP, BASE); for (var s = 3; s < f.l - 4; s += 7) flat(f, s, s + 4.6, .015, .2, 3.4, LOUV); });
    R.cap([[-54, -28.2], [-36.6, -28.2], [-35.6, -12.4], [-52, -11.4]], [], ZP, PAVE); R.cap([[-47.7, 53.5], [-31.7, 53.5], [-30.8, 68.6], [-47.7, 67.7]], [], ZP, PAVE);

    /* ================= the east building: a long white wing with three arms toward 3rd Street ================= */
    var S1 = fc([31.9, -35], [31.4, -35]), SP = fc([34.3, 10.7], [31.9, -35]), l = SP.l, court = [];
    [['v', 1.71, 4.33], ['b', 5.44, 8.7], ['v', 9.79, 12.24], ['b', 13.33, 16.04], ['v', 16.86, 19.3], ['b', 20.02, 22.9], ['v', 24, 26.5], ['b', 27.3, 30.6], ['v', 31.5, 34], ['b', 34.9, 38.2], ['v', 39, 41.5]].forEach(function (q) { court.push([q[0] === 'v' ? 'w' : q[0], l - q[2], l - q[1]]); });
    plain(SP, 0, l, ZD, court, [0, 1, 2, 3]);
    var EA = fc([51.2, -48], [58.4, 69.4]); plain(EA, 0, EA.l, ZP, rhythm(EA.l, 2, EA.l - 2), ALL); flat(EA, 0, EA.l, 0, 0, ZP, BASE); for (var s = 3; s < EA.l - 5; s += 7.2) flat(EA, s, s + 4.8, .015, .2, 3.4, LOUV);
    // --- the south arm with the timber gateway over the end of the pool (its street end and north side in the photographs; its south side assumed the same)
    var SN = fc([30, -32.6], [15.5, -31.6]), SW = fc([15.5, -31.6], [14.6, -45.6]), SS = fc([14.6, -45.6], [51.2, -48]), CZ = 10.2, Ln = SN.l;
    var SA = [['b', .72, 4.52], ['d', 5.33, 9.56, [[5.76, 6.66], [6.88, 7.78], [8, 8.89]]], ['c', 9.56, Ln]], SB = [['b', .72, 4.52], ['d', 4.52, 6.92, [[5.78, 6.68]]], ['d', 7.76, 9.56, [[8.01, 8.89]]], ['c', 9.56, Ln], ['p', 13.09, 13.78]];
    framed(SN, M(SN, Ln, false, 0), CZ, [SA, SB, SA, null, null]);
    var Lw = SW.l, WA = [['c', 0, 5], ['d', 5, 9, tri3(5.3)], ['c', 9, Lw]], WB = [['c', 0, 5], ['p', .75, 1.45], ['d', 5, 9, tri3(5.3)], ['c', 9, Lw], ['p', Lw - 1.45, Lw - .75]]; framed(SW, M(SW, Lw, false, 0), CZ, [WA, WB, WA, null, null]);
    var ms = M(SS, Ln, false, 0), flip = function (fl) { return fl.map(function (q) { return [q[0], Ln - q[2], Ln - q[1], (q[3] || []).map(function (w) { return [Ln - w[1], Ln - w[0]]; })]; }); }; framed(SS, ms, CZ, [flip(SA), flip(SB), flip(SA), null, null]);
    joint(SS, Ln, Ln + 2.2, ZP, true); plain(SS, Ln + 2.2, SS.l, ZP, rhythm(SS.l, Ln + 4, SS.l - 1.4), ALL); flat(SS, 0, SS.l, 0, 0, ZP, BASE); flat(SS, 0, Ln, 0, ZP, ZD, SAND);
    var JS = fc([31.9, -35], [30, -35]); flat(JS, 0, 1.9, 0, ZD, H, DARK); [0, 1, 2, 3].forEach(function (r) { six(JS, .25, 1.7, 0, TT[r], WFR); }); var JR = fc([30, -35], [30, -32.6]); flat(JR, 0, JR.l, 0, ZD, H, WHITE2);
    // the canopy, its timber underside, the dark part beside the passage, the piers, the timber end
    var can = [[31, -31.4], [14, -30.2], [13.2, -46.8], [30, -47.9]]; R.cap(K.orient(can, true), [], CZ + .02, DARK2); R.cap(K.orient(can, true), [], CZ - .32, TIMB, true); R.walls(K.orient(can, true), CZ - .32, CZ - .07, TIMB, 0); R.walls(K.orient(can, true), CZ - .07, CZ + .02, DARK2, 0);
    flat(SN, 0, 5.6, -.15, ZD, CZ - .3, DARK); [[.78, 4.58]].forEach(function (q) { flat(SN, q[0], q[1], -.12, 7.1, 9.75, DARK2); doors(SN, [[1.1, 1.9], [2.1, 3], [3.2, 4.4]], -.11, 7.15); rail(SN, q[0], q[1], .05, 7.05); });
    var PW = fc(SN.at(5.6, -.15), SN.at(5.6, -13.6)); flat(PW, 0, PW.l, 0, ZD, CZ - .3, DARK2); R.walls([SN.at(5.6, -13.6), SN.at(5.6, -.15)], ZD, CZ - .3, DARK2, 0, 0, true); flat(PW, 1.5, 6, .05, 7.4, 9.6, BLACK);
    [[13.4, 14.4, -1.1, 0], [13.4, 14.4, -5.4, -4.4]].forEach(function (q) { slab(SN, q[0], q[1], q[2], q[3], ZD, CZ - .3, DARK2); }); slab(SN, 13.2, Ln, -13.8, -11.2, ZD, CZ - .3, TIMB); slab(SN, 5.6, 13.2, -13.8, -13.2, ZD, ZD + 1, SAND); slab(SN, 5.6, 6.5, -13.8, -13.2, ZD, CZ - .3, TIMB); slab(SN, 6.5, 13.2, -13.8, -13.2, 9.3, CZ - .3, TIMB, true);
    var gw = SN.at(9.6, -6); R.glow(gw[0], gw[1], ZD + .1, 4, 6.5, 0, '#ffd79a', .22);

    // --- the middle arm: an open lounge on the top floor, the two-storey glass room, the timber frame over the terrace
    var MS = fc([18.4, 7.3], [31.9, 6.8]), MW = fc([19.9, 29.4], [18.4, 7.3]), MN = fc([31.9, 29], [19.9, 29.4]), wL = MW.l;
    var bal = ['b', 9.7, 12.9], m2 = [['c', 0, 5.1], ['p', .8, 1.7], ['d', 5.1, 6.9, [[5.8, 6.7]]], ['d', 7.8, 9.7, [[7.95, 8.85]]], bal], m3 = [['c', 0, 5.1], ['p', .8, 1.7], ['d', 5.1, 9.05, tri3(5.4)], bal];
    framed(MS, M(MS, MS.l, false, 0), CZ, [[['l', .6, 9.1], bal], m2, m3, null, null]);
    var w3 = function (a, n) { var o = []; for (var x = 0; x < n; x++) o.push([a + x * 1.15, a + x * 1.15 + .95]); return o; };
    framed(MW, M(MW, wL, false, 0), CZ, [[['b', .8, 2], ['d', 2.8, 7.2, w3(3.2, 3)], ['d', 8, 15.4, w3(8.4, 5)], ['l', 16, wL - .6]], [['b', .8, 2], ['d', 2.8, 7.2, [[3.2, 4.15], [4.35, 5.3], [6, 6.95]]], ['d', 8, 14, [[8.8, 9.75], [9.95, 10.9], [12.2, 13.15]]], ['d', 14.8, 18.4, w3(15.1, 3)], ['c', 18.6, wL], ['p', wL - 1.6, wL - .8]], [['b', .8, 2], ['d', 2.8, 7.2, w3(3.2, 3)], ['d', 8, 14, [[8.8, 9.75], [9.95, 10.9], [12.2, 13.15]]], ['d', 14.8, 18.4, w3(15.1, 3)], ['c', 18.6, wL], ['p', wL - 1.6, wL - .8]], null, null]);
    framed(MN, M(MN, MN.l, false, 0), CZ, [[['b', .7, 4], ['d', 4.6, 11.2, w3(5, 5)]], [['b', .7, 4], ['d', 4.6, 8, w3(5, 2)], ['d', 8.8, 11.2, [[9.4, 10.35]]]], [['b', .7, 4], ['d', 4.6, 11.2, w3(5, 5)]], null, null]);
    [[MS, ZD], [MW, 0], [MN, ZD]].forEach(function (q) { var f = q[0], n = Math.round(f.l / 1.7), w = f.l / n; flat(f, 0, f.l, .05, q[1], CZ - .3, BLACK); for (var x = 0; x < n; x++) { pane(f, x * w + .06, (x + 1) * w - .06, .08, ZD + 2.1, CZ - .4, SHOP); pane(f, x * w + .06, (x + 1) * w - .06, .08, ZD + .05, ZD + 2, SHOP); if (!q[1]) pane(f, x * w + .06, (x + 1) * w - .06, .08, .15, 4.1, SHOP); } });
    dots(MW, 0, wL, .75, 4.75, 5.95); bar(MW, 0, wL, 0, .72, 4.6, ZD, DARK2, true);
    var ca2 = [[17, 30.6], [15.4, -3.2], [18.4, -3.4], [19.4, 6.2], [32, 5.7], [32, 7], [32, 29], [32, 30]]; ca2 = K.orient(ca2, true); R.cap(ca2, [], CZ + .02, DARK2); R.cap(ca2, [], CZ - .32, TIMB, true); R.walls(ca2, CZ - .32, CZ - .07, TIMB, 0); R.walls(ca2, CZ - .07, CZ + .02, DARK2, 0);
    var PF = fc([16.6, -1.2], [15.4, -3.2]); (function () { var f = fc([18.3, -3.3], [15.5, -3.1]); slab(f, 0, f.l, -1.5, 0, 0, CZ - .3, TIMB); })();          // the frame's standing end
    for (i = 0; i < 9; i++) { var yy = 5.6 - i * .95, b0 = fc([18.6, yy], [24.5, yy - .2]); slab(b0, 0, b0.l, -.12, 0, 9.05, 9.25, SLAT, true); } [18.8, 24.2].forEach(function (x) { [-2.2, 5.4].forEach(function (y) { R.box(x, y, ZD, .22, .22, 2.95, 0, DARK2); }); });
    [[[31.9, 10.7], [34.3, 10.7]], [[35.8, 24.2], [31.9, 24.6]]].forEach(function (q, n) { var f = fc(q[0], q[1]); flat(f, 0, f.l, 0, ZD, H, DARK); if (n) [0, 1, 2, 3].forEach(function (r) { six(f, f.l / 2 - .75, f.l / 2 + .75, 0, TT[r], WFR); }); });
    [[[31.9, 6.8], [31.9, 10.7]], [[31.9, 24.6], [31.9, 29]]].forEach(function (q) { var f = fc(q[0], q[1]); flat(f, 0, f.l, 0, CZ, H, WHITE2); flat(f, 0, f.l, 0, ZD, CZ, DARK); });

    // --- the north arm toward Charleston Boulevard: grey boards, white windows, thin black sunshades (the developer's drawing)
    var N2 = fc([37.2, 53.5], [35.8, 24.2]); plain(N2, 0, N2.l, ZD, rhythm(N2.l, 1.2, N2.l - 1), [0, 1, 2, 3]);
    var NS = fc([21.3, 49.6], [34.3, 49.2]), NW = fc([22.3, 71.3], [21.3, 49.6]), NN = fc([58.4, 69.4], [22.3, 71.3]), NE = fc([34.3, 49.2], [37.2, 53.5]); flat(NE, 0, NE.l, 0, ZD, H, DARK);
    plain(NS, 0, NS.l, ZP, [['b', 1, 4.2], ['v', 5.2, 7.7], ['b', 8.8, 12]], ALL, SIDING); plain(NW, 0, NW.l, ZP, [['w', 1.2, 3.7], ['v', 5.2, 7.7], ['w', 9.4, 11.9], ['v', 13.6, 16.1], ['w', 17.8, 20.3]], ALL, SIDING); plain(NN, 0, NN.l, ZP, rhythm(NN.l, 1.6, NN.l - 1.4), ALL, SIDING);
    [[NW, 5, 8], [NW, 13.4, 16.4], [NW, 1, 4], [NW, 17.6, 20.6]].forEach(function (q, n) { (n < 2 ? [0, 2, 4] : [1, 3]).forEach(function (r) { slab(q[0], q[1], q[2], .02, 1, TT[r] + .18, TT[r] + .28, BLACK, true); }); });
    [NW, NN].forEach(function (f) { flat(f, 0, f.l, 0, 0, ZP, DARK); for (var s = .8; s < f.l - 2; s += 2.1) pane(f, s, s + 1.9, .02, .15, 3.7, SHOP); });

    // --- the decks between the arms, their street walls and the pool (photographs; distances judged)
    var D1 = [[15.5, -45.2], [30, -46.2], [31.9, -34.9], [34.2, 10.6], [18.4, 7.2], [16.2, -3], [15.6, -31.5]]; R.cap(K.orient(D1, true), [], ZD, PAVE); R.cap(K.orient([[19.9, 29.4], [35.9, 24], [37.2, 53.6], [21.3, 49.6]], true), [], ZD, PAVE);
    [[[18.4, 7.3], [15.5, -31.6]], [[21.3, 49.6], [19.9, 29.4]], [[15.5, -31.6], [14.6, -45.6]]].forEach(function (q, n) { var f = fc(q[0], q[1]); flat(f, 0, f.l, 0, 0, ZD + .1, n === 1 ? DARK : SAND); for (var s = 1; s < f.l - 3; s += 3.4) { flat(f, s, s + 3, .015, .1, 4.2, BLACK); pane(f, s + .1, s + 1.45, .03, .2, 4.1, SHOP); pane(f, s + 1.55, s + 2.9, .03, .2, 4.1, SHOP); } rail(f, 0, f.l, -.1, ZD + .05, GRAIL); });
    R.pool([[19.3, -32], [22.1, -32.2], [23.9, -22], [24.3, -10.6], [19.9, -10.3]], ZD + .02, { coping: .45, color: '#6fc0cc', halo: .05 }); R.pool([[20.2, -7.9], [24.3, -8.1], [24.4, -5.6], [20.3, -5.4]], ZD + .02, { coping: .4, color: '#6fc0cc', halo: .02 });
    for (i = 0; i < 9; i++) R.box(17.6 + i * .07, -28.5 + i * 2.1, ZD, 1.9, .7, .35, 0, LOUNGE);
    [[28.3, -14.8]].forEach(function (p) { [[-1.7, -6.6], [1.5, -6.6], [-1.7, 6.4], [1.5, 6.4], [-1.7, 0]].forEach(function (q) { R.box(p[0] + q[0], p[1] + q[1], ZD, .25, .25, 2.7, 0, DARK2); }); R.box(p[0], p[1], ZD + 2.7, 3.9, 13.6, .2, 0, SLAT); R.box(p[0] + 1.75, p[1], ZD + .3, .12, 13, 2, 0, SLAT); });
    [[17.2, -26], [17.5, -19], [17.8, -12], [18.1, -5]].forEach(function (p) { R.palm(p[0], p[1], { y0: ZD, h: 5.6 }); R.box(p[0], p[1] + 1.6, ZD, 1.2, 2.4, .3, 0, GREEN); });
    [[18, -22.4], [18.3, -15.6], [28, -26.5]].forEach(function (p) { R.cyl(p[0], p[1], .05, ZD, ZD + 2.5, 4, BLACK); R.lathe(p[0], p[1], [[1.5, ZD + 2.2], [.05, ZD + 2.75]], 8, NAVY); });
    [[-10, -36], [-9.4, -26], [-8.8, -15], [-6, 62], [-5.6, 72]].forEach(function (p) { R.palm(p[0], p[1], { h: 7.5 }); });

    /* ================= the roofs ================= */
    var RW = [[-49.1, 9.3], [-52, -11.4], [-35.6, -12.4], [-36.6, -28.2], [-53.2, -27.2], [-54.9, -48.9], [-16.8, -51.3], [-12.9, 6.8]], RN = [[-47.7, 33.8], [-11.5, 31.9], [-8.1, 90], [-46.2, 92.4], [-47.7, 67.7], [-30.8, 68.6], [-31.7, 53.5], [-47.7, 54.4]],
      RE = [[14.6, -45.6], [51.2, -48], [58.4, 69.4], [22.3, 71.3], [21.3, 49.6], [34.3, 49.2], [37.2, 53.5], [35.8, 24.2], [31.9, 24.6], [31.9, 29], [19.9, 29.4], [18.4, 7.3], [31.9, 6.8], [31.9, 10.7], [34.3, 10.7], [31.9, -35], [30, -35], [30, -32.6], [15.5, -31.6]];
    [RW, RN, RE].forEach(function (r) { r = K.orient(r, true); var inn = K.offset(r, .35); R.cap(inn, [], H - .35, ROOF); R.walls(inn.slice().reverse(), H - .35, H + .06, WHITE2, 0); R.band(r, inn, H + .06, H + .06, WHITE2); R.walls(K.offset(r, -.04), H - .1, H + .06, WHITE2, 0); });
    R.box(34.6, -41, H - .35, 7.4, 9, 2.45, 0, WHITE2, ROOF); R.box(-29, -14, H - .35, 7, 9, 2.4, 0, DARK2, ROOF); R.box(-25, 66, H - .35, 6, 8, 2.4, 0, DARK2, ROOF);     // the first two are in the photograph; their distance from the edge is judged
    [[-24, -40], [-24, -28], [-24, -3], [-44, -40], [-44, 0], [-20, 42], [-20, 52], [-20, 80], [-40, 82], [-40, 42], [45, -30], [44, -16], [45, 4], [46, 24], [47, 44], [50, 60], [34, 60]].forEach(function (p) { R.box(p[0], p[1], H - .35, 3, 2, 1.1, 0, WHITE2, R.L.plant(1)); });   // assumed

    var r = R.finish();
    r.masks = [RW, RN, RE].map(function (q) { return K.offset(K.orient(q, true), -.3); });
    if (/[?&]lmstats=(1|gemma)/.test(location.search)) console.log('LMSTATS L-gemma tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
