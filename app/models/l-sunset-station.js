/* Landmark: Sunset Station, 1301 West Sunset Road, Henderson, 89014 (opened 1997): the casino halls, the valet entrance with its bell tower, domed
   turrets and the gable with the name, the front of Stoney's Sunset beside it, and the road sign on Sunset Road.
   The 21-floor hotel tower is the PROJECT model p-2031.js: not drawn, not hidden and not repeated here. Both files count metres from the same point.
   Sources, the camera, every figure and its error: models/notes-sunset-station.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24.
   - After published pictures (for measuring only, not kept in the project): the entrance from the north-west (8 December 2026), Stoney's front from the
     north (July 2026), the road sign's west face (13 December 2024).
   - Shown by no picture and drawn plain: every other side of the halls, the entrance's north-east side, all roofs, the road sign's east face.
   Metres east (x) and north (y) of -115.0405, 36.061668; heights from the model's zero, which lies .6 m under the drive in front of the entrance. */
(function () {
'use strict';
VDMModels.define('L-sunset-station', {
  name: 'Sunset Station',
  category: 'Tourism',
  lng: -115.0405, lat: 36.061668,
  clear: 0, rot: 0, drape: false,
  note: 'The entrance with its towers, the name, Stoney\'s Sunset and the road sign after published pictures of 2024 and 2026, measured by us: good to about 1 m at the entrance; the road sign\'s place ' +
    'and size good to about 20 m and a quarter. Assumed: every side no picture shows, and all roofs. Outline is open map data. The hotel tower is the project model 2031.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6bc', material: { stone: '#97886a', glass: '#2a2d2c', coat: .3, light: '#ffe2b4' } });
    var G = -1.8, HP = 10.2, i, j, P = R.L.paint, PI = Math.PI,
      WAL = P('#827962', .02), WAL2 = P('#90866c', .02), TRM = P('#b3a88e', .03), COR = P('#6a5d3f', .01), CORD = P('#5c4e33', .01), SOF = P('#5f5238', .03),
      DOM = P('#4b3129', .01), ORG = P('#7f3f2a', .02), DK = P('#1d1a17', .01), PANE = P('#23272c', .03), VAL = P('#2c241b', .1, '#ffc070'), VALB = P('#4d3e2a', .22, '#ffc070'),
      STO = P('#8f897b', .02), STOJ = P('#777164', .01), STOT = P('#aaa598', .03), BLU = P('#27406f', .1), BLK = P('#17181b', .02),
      RED = P('#7d2620', .22, '#ff5a3c'), REDD = P('#35120f', .01), SRED = P('#a31d1a', .6, '#ff3a2a'), YEL = P('#cf9420', .5, '#ffc040'), ORA = P('#b4531f', .45, '#ff8a30'),
      RF1 = R.L.roof(.335, 0, 0, 0), RF2 = R.L.roof(.335, 0, 0, 0), UNIT = P('#6e6f6a', .01), UNITT = P('#84837c', .01);

    /* a front: from the point ox,oy along the unit direction dx,dy; u runs to the viewer's right, n outward */
    function front(ox, oy, dx, dy) { var l = Math.hypot(dx, dy); dx /= l; dy /= l; var f = function (u, n) { return [ox + dx * u + dy * n, oy + dy * u - dx * n]; }; f.d = [dx, dy, 0]; f.o = [dy, -dx, 0]; return f; }
    function strip(p, z0, z1, L) { R.walls(p, z0, z1, L, 0, 0, true); }
    function on(f, a, b, z0, z1, n, L) { strip([f(a, n), f(b, n)], z0, z1, L); }
    function poly(f, p, n, L, back) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: back ? [-f.o[0], -f.o[1], 0] : f.o }); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    function out(f, a, b, z0, z1, n0, n1, L, Tp) { on(f, a, b, z0, z1, n1, L); strip([f(a, n0), f(a, n1)], z0, z1, L); strip([f(b, n1), f(b, n0)], z0, z1, L); var r = [f(a, n0), f(a, n1), f(b, n1), f(b, n0)]; cap(r, z1, Tp || L); if (z0 > 1.6) cap(r, z0, SOF, true); }
    function arc(c, h, zs, rise, m) { var o = [], q, w; for (q = 0; q <= m; q++) { w = PI * q / m; o.push([c + h * Math.cos(w), zs + rise * Math.sin(w)]); } return o; }
    function arch(f, c, h, z0, zs, n, L, m) { poly(f, [[c - h, z0], [c + h, z0]].concat(arc(c, h, zs, h, m || 8)), n, L); }
    // a line of changing width through points [x, y, width]; m turns x, y into u and z, k is metres to a unit
    function stroke(f, p, m, n, L, g) { for (var k = 0; k + 1 < p.length; k++) { var a = p[k], b = p[k + 1], wa = a[2] + (g || 0), wb = b[2] + (g || 0), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ex = dx / l * wa * .2, ey = dy / l * wa * .2, x = -dy / l / 2, y = dx / l / 2; poly(f, [m(a[0] - ex + x * wa, a[1] - ey + y * wa), m(a[0] - ex - x * wa, a[1] - ey - y * wa), m(b[0] + ex - x * wb, b[1] + ey - y * wb), m(b[0] + ex + x * wb, b[1] + ey + y * wb)], n, L); } }
    function same(x, y) { return [x, y]; }
    function trim(f, p, w, n, L) { stroke(f, p.map(function (q) { return [q[0], q[1], w]; }), same, n, L); }
    function ringUp(r, z0, z1, L, Rf, par) { r = K.orient(r.slice(), true); R.walls(r, z0, z1, L, 0); if (Rf) { var q = K.offset(r, .4); R.asRoof(function () { R.band(r, q, z1, z1, TRM); R.cap(q, [], z1 - (par || 0), Rf); }); if (par) R.walls(q.slice().reverse(), z1 - par, z1, CORD, 0); } }
    function eave(cx, cy, w, d, z0, h, ov, rot) { var a = K.rect(cx, cy, w + ov * .9, d + ov * .9, rot), b = K.rect(cx, cy, w + 2 * ov, d + 2 * ov, rot), z = z0 + h * .45; R.walls(a, z0, z, CORD, 0); cap(a, z0, SOF, true); R.walls(b, z, z0 + h, COR, 0); cap(b, z, SOF, true); cap(b, z0 + h, TRM); }
    // a wall between a foot line and a top line, both running left to right (the kit fans its polygons, so a shape with notches is cut into upright pieces)
    function between(f, lo, hi, n, L, back) { var us = lo.concat(hi).map(function (p) { return p[0]; }).sort(function (a, b) { return a - b; }), q; function at(l, u) { var k; for (k = 0; k + 1 < l.length; k++) if (u >= l[k][0] && u <= l[k + 1][0] && l[k + 1][0] - l[k][0] > 1e-6) return l[k][1] + (l[k + 1][1] - l[k][1]) * (u - l[k][0]) / (l[k + 1][0] - l[k][0]); return l[l.length - 1][1]; }
      for (q = 0; q + 1 < us.length; q++) { var a = us[q], b = us[q + 1], e = (b - a) * .001; if (b - a < .01) continue; poly(f, [[a, at(lo, a + e)], [b, at(lo, b - e)], [b, at(hi, b - e)], [a, at(hi, a + e)]], n, L, back); } }
    function urn(x, y, z, s, L) { R.lathe(x, y, [[.55 * s, z], [.55 * s, z + .5 * s], [.25 * s, z + .7 * s], [.75 * s, z + 1.2 * s], [.75 * s, z + 1.4 * s], [.4 * s, z + 1.6 * s], [.32 * s, z + 2 * s], [.04, z + 2.7 * s]], 6, L || TRM); }
    function dome(x, y, r, z, h, rot) { R.asRoof(function () { R.lathe(x, y, [[r * 1.12, z], [r, z + h * .16], [r * .93, z + h * .42], [r * .72, z + h * .7], [r * .42, z + h * .9], [.05, z + h]], 12, DOM, rot || 0); }); }

    /* ---- slab letters, drawn as shapes one unit high; the big first letters and small others of the real name ---- */
    var o8 = function (cx, cy, rx, ry, tx, ty, a0, a1, m) { var o = [], q; for (q = 0; q < m; q++) { var a = a0 + (a1 - a0) * q / m, b = a0 + (a1 - a0) * (q + 1) / m; o.push([[cx + rx * Math.cos(a), cy + ry * Math.sin(a)], [cx + rx * Math.cos(b), cy + ry * Math.sin(b)], [cx + (rx - tx) * Math.cos(b), cy + (ry - ty) * Math.sin(b)], [cx + (rx - tx) * Math.cos(a), cy + (ry - ty) * Math.sin(a)]]); } return o; };
    function bx(a, b, c, d) { return [[a, c], [b, c], [b, d], [a, d]]; }
    var GL = {
      S: [.74, o8(.37, .72, .33, .28, .19, .15, .35, 4.5, 6).concat(o8(.37, .29, .35, .29, .19, .15, -2.75, 1.65, 6), [bx(.6, .7, .68, .98), bx(.03, .13, .02, .34)])],
      U: [.88, [bx(.12, .32, .3, 1), bx(.6, .74, .3, 1), bx(.02, .42, .87, 1), bx(.5, .86, .87, 1)].concat(o8(.43, .31, .31, .31, .17, .16, -PI, 0, 5))],
      N: [.92, [bx(.13, .27, 0, 1), bx(.66, .79, 0, 1), [[.1, 1], [.34, 1], [.79, 0], [.6, 0]], bx(.02, .38, 0, .13), bx(.55, .9, .87, 1), bx(.02, .3, .87, 1)]],
      E: [.8, [bx(.12, .33, 0, 1), bx(.02, .74, .87, 1), bx(.02, .76, 0, .13), bx(.3, .56, .44, .57), bx(.64, .74, .68, 1), bx(.66, .76, 0, .32), bx(.48, .56, .34, .67)]],
      T: [.82, [bx(.31, .52, 0, 1), bx(.03, .8, .86, 1), bx(.03, .13, .64, 1), bx(.7, .8, .64, 1), bx(.2, .63, 0, .13)]],
      A: [.92, [[[.12, 0], [.26, 0], [.5, 1], [.4, 1]], [[.6, 0], [.83, 0], [.56, 1], [.36, 1]], bx(.25, .66, .27, .39), bx(.01, .37, 0, .13), bx(.52, .91, 0, .13)]],
      I: [.46, [bx(.13, .34, 0, 1), bx(.03, .44, 0, .13), bx(.03, .44, .87, 1)]],
      O: [.86, o8(.42, .5, .4, .52, .2, .14, 0, 2 * PI, 10)],
      H: [.94, [bx(.12, .32, 0, 1), bx(.6, .8, 0, 1), bx(.3, .62, .44, .57), bx(.02, .42, 0, .13), bx(.02, .42, .87, 1), bx(.5, .9, 0, .13), bx(.5, .9, .87, 1)]],
      L: [.76, [bx(.12, .33, 0, 1), bx(.02, .43, .87, 1), bx(.02, .74, 0, .13), bx(.63, .74, 0, .36)]],
      C: [.82, o8(.42, .5, .4, .52, .2, .15, .75, 5.5, 8).concat([bx(.66, .76, .64, 1)])],
      '.': [.4, [bx(.1, .3, .38, .6)]], ' ': [.42, []] };
    // text from u0 to u1, foot at z0, small letters h high, first letters of words H high; g grows every stroke for the dark edge behind
    function slab(f, t, u0, u1, z0, h, H, n, L, g) { var w = 0, a = [], q, x = 0, up = true; for (q = 0; q < t.length; q++) { var e = GL[t[q]], s = up && t[q] !== ' ' && t[q] !== '.' ? H : h; a.push([e, x, s]); x += e[0] * s + .07 * h; up = t[q] === ' ' || t[q] === '.'; } w = x - .07 * h; var k = (u1 - u0) / w;
      a.forEach(function (c) { c[0][1].forEach(function (p) { var cx = 0, cy = 0; if (g) p.forEach(function (v) { cx += v[0] / 4; cy += v[1] / 4; }); poly(f, p.map(function (v) { var U = u0 + (c[1] + v[0] * c[2]) * k, Z = z0 + v[1] * c[2]; return g ? [U + (v[0] > cx ? g : -g), Z + (v[1] > cy ? g : -g)] : [U, Z]; }), n, L); }); }); }
    /* ---- the half sun with its flames, traced from the road sign: x 612, y 375 is the middle of its foot ---- */
    var RAY = [[[500, 350, 46], [400, 345, 36], [330, 322, 22], [240, 325, 5]], [[520, 305, 52], [430, 270, 42], [385, 215, 26], [320, 180, 5]], [[550, 280, 48], [505, 200, 40], [500, 130, 26], [460, 70, 5]], [[608, 270, 48], [605, 190, 40], [630, 110, 24], [612, 32, 5]], [[670, 280, 48], [700, 190, 40], [755, 130, 26], [770, 65, 5]], [[715, 305, 52], [780, 255, 42], [865, 230, 26], [902, 165, 5]], [[730, 350, 46], [830, 330, 36], [900, 350, 22], [978, 305, 5]]],
      SPK = [[370, 297], [452, 205], [550, 150], [672, 148], [778, 198], [852, 287]];
    function sunburst(f, c, z, k, n) { var m = function (x, y) { return [c + (x - 612) * k, z + (375 - y) * k]; }; SPK.forEach(function (s) { var dx = s[0] - 612, dy = s[1] - 375, l = Math.hypot(dx, dy), x = -dy / l * 20, y = dx / l * 20, a = 612 + dx / l * 110, b = 375 + dy / l * 110; poly(f, [m(a + x, b + y), m(a - x, b - y), m(s[0], s[1])], n, SRED); });
      RAY.forEach(function (r) { stroke(f, r, m, n + .05, ORA, 14); stroke(f, r.slice(0, 3).concat([[(r[2][0] + r[3][0]) / 2, (r[2][1] + r[3][1]) / 2, 6]]), m, n + .1, YEL, -8); }); poly(f, arc(612, 128, 375, -128, 12).map(function (p) { return m(p[0], p[1]); }), n + .14, ORA); poly(f, arc(612, 112, 375, -112, 12).map(function (p) { return m(p[0], p[1]); }), n + .18, YEL); }

    /* ================= the halls: the outline of our map, the notches of the entrance's north-west side bridged by the gable wall ================= */
    var RG = [[-131.4, -31.9], [-131.4, -43.9], [-130.4, -43.9], [-130, -55.4], [-124.2, -55.4], [-122.7, -130.5], [-127.5, -130.5], [-127.1, -154.6], [-121.3, -154.6], [-120.3, -169], [-111.6, -169], [-111.6, -177.2], [-82.2, -177.2], [-81.2, -313], [-25.3, -312.5], [-24.8, -161.3], [10.4, -160.4], [30.2, -180.6], [55.2, -155.6], [62, -160.9], [70.2, -152.7], [63.9, -146.4], [103, -107.9], [94.3, -98.8], [100.6, -92.5], [106.4, -98.3], [104.4, -100.2], [136.3, -130.5], [158.4, -107.4], [73.1, -26.1], [70.7, 12.4], [74.5, 15.3],
      [48.5, 40.8], [43.2, 36.5], [42.7, 48], [28.2, 47.6], [29.2, 35.5], [24.4, 40.3], [19.1, 36], [2.2, 16.8], [-6.5, 25.9], [-91.9, 25.4], [-91.4, -1.5], [-88.5, -3.9], [-109.7, -27], [-124.7, -27], [-130, -31.9]];
    for (i = 0; i < RG.length; i++) { var a = RG[i], b = RG[(i + 1) % RG.length]; if (i >= 33 && i <= 39) continue; if (i === 31) continue; if (i === 40) a = [-40, 25.7];
      strip([a, b], G, HP, WAL); var fe = front(a[0], a[1], b[0] - a[0], b[1] - a[1]), le = Math.hypot(b[0] - a[0], b[1] - a[1]); if (le > 5) { on(fe, 0, le, HP - .7, HP, .3, COR); cap([fe(0, 0), fe(0, .3), fe(le, .3), fe(le, 0)], HP, TRM); on(fe, 0, le, HP - 2.6, HP - 2.25, .1, COR); } }
    (function () { var r = K.orient(RG.slice(), true), q = K.offset(r, .4); R.asRoof(function () { R.band(r, q, HP, HP, TRM); R.cap(q, [], HP - .8, RF1); }); R.walls(q.slice().reverse(), HP - .8, HP, CORD, 0); })();
    // machines on the roof: kinds as on any casino hall, their places ours
    [[-100, -60], [-78, -38], [-52, -62], [-24, -34], [-62, -96], [-30, -110], [6, -70], [28, -36], [44, -104], [66, -66], [-98, -112], [-54, -190], [-54, -232], [-54, -274], [8, -132], [-104, -150], [52, -10], [-70, -8]].forEach(function (p, k) { var w = 5 + (k % 3) * 1.6; R.box(p[0], p[1], HP - .8, w, 3.4, 1.9 + (k % 2) * .5, 0, UNIT, UNITT); });

    /* ================= the higher hall behind Stoney's, with its corner turret, pilasters and second tower ================= */
    (function () { var H = 14.3, N = front(-6.5, 25.8, -1, -.0015), NE = front(2.2, 16.8, -8.7, 9.1), l = 12.6;   // u on N is metres west of the corner
      ringUp([[2.2, 16.8], [-6.5, 25.8], [-40, 25.75], [-40, -4], [2.2, -4]], G, H, WAL2, RF2, .8);
      [[N, 0, 33.5], [NE, 0, l]].forEach(function (e) { on(e[0], e[1], e[2], H - 1.3, H, .55, COR); cap([e[0](e[1], 0), e[0](e[1], .55), e[0](e[2], .55), e[0](e[2], 0)], H - 1.3, SOF, true); cap([e[0](e[1], 0), e[0](e[1], .55), e[0](e[2], .55), e[0](e[2], 0)], H, TRM); on(e[0], e[1], e[2], 11.1, 11.6, .2, COR); });
      on(N, 1.5, 7, 9.3, 11.1, .06, ORG);
      [7, 13.2, 17.4, 23, 27.2].forEach(function (u) { out(N, u - .6, u + .6, G, H + .6, 0, .8, TRM); out(N, u - .75, u + .75, H + .1, H + .7, 0, .95, COR, TRM); on(N, u - .75, u + .75, 11.1, 11.8, .95, COR); });
      // the round-headed bay with its four-leaf panel, and the two arched windows with their heavy heads
      poly(N, [[18, H - .2], [22.4, H - .2], [22.4, H + .3]].concat(arc(20.2, 2.2, H + .3, 1.1, 8).slice(1)), .6, COR); poly(N, [[18.4, 11.7], [22, 11.7], [22, H]].concat(arc(20.2, 1.8, H, .9, 8).slice(1)), .66, WAL2); [[0, .4], [0, -.4], [.4, 0], [-.4, 0]].forEach(function (q) { poly(N, arc(20.2 + q[0], .42, 13 + q[1], .42, 6).concat(arc(20.2 + q[0], -.42, 13 + q[1], -.42, 6).slice(1, -1)), .7, TRM); });
      [20.2, 25.1].forEach(function (u) { poly(N, [[u - 1.9, 9], [u + 1.9, 9], [u + 1.3, 10.6], [u, 11], [u - 1.3, 10.6]], .12, COR); arch(N, u, 1.35, 3, 8.6, .16, TRM); arch(N, u, 1.05, 3.2, 8.6, .2, PANE); });
      // the corner turret: orange band over a row of small arches, wide eave, tiled cone and white spire
      var x = -7.3, y = 24.9; R.lathe(x, y, [[1.95, G], [1.95, 9]], 14, WAL2); R.lathe(x, y, [[1.95, 9], [1.95, 11]], 14, ORG); R.lathe(x, y, [[2.05, 11], [2.05, 11.3], [1.95, 11.3], [1.95, 12.2]], 14, WAL2); R.lathe(x, y, [[2.1, 12.2], [2.3, 12.7], [2.3, 13], [2.95, 13.8], [2.95, 14.3], [2.4, 14.45]], 14, COR);
      R.asRoof(function () { R.lathe(x, y, [[2.5, 14.4], [1.75, 15.4], [1.1, 16.6], [.68, 17.7], [.5, 18.4]], 14, DOM); }); R.lathe(x, y, [[.4, 18.4], [.3, 20], [.03, 21.4]], 6, TRM);
      for (i = 0; i < 7; i++) { var t = -.35 + i * .56, f = front(x + 1.98 * Math.cos(t), y + 1.98 * Math.sin(t), -Math.sin(t), Math.cos(t)); arch(f, 0, .5, 9, 10, .02, TRM, 6); arch(f, 0, .3, 9.1, 9.95, .06, DK, 6); }
      // the second tower, behind Stoney's right shoulder
      var X = -36.2, Y = 21; ringUp(K.rect(X, Y, 7.2, 7.2, 0), 9, 15.4, WAL, null); eave(X, Y, 7.2, 7.2, 15.4, .9, .9, 0); R.walls(K.rect(X, Y, 5.7, 5.7, 0), 16.2, 19.4, WAL2, 0); eave(X, Y, 5.7, 5.7, 19.4, 1.1, .95, 0);
      [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (d) { var f = front(X + d[0] * 2.85, Y + d[1] * 2.85, -d[1], d[0]); on(f, -2.85, -2, 16.2, 19.4, .14, TRM); on(f, 2, 2.85, 16.2, 19.4, .14, TRM); arch(f, 0, .8, 16.6, 18.1, .1, TRM, 6); arch(f, 0, .55, 16.7, 18.1, .14, DK, 6); });
      dome(X, Y, 2.35, 20.5, 3.7); urn(X, Y, 24, .5); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (s) { R.box(X + s[0] * 3.1, Y + s[1] * 3.1, 20.5, .8, .8, .8, 0, TRM, TRM); }); })();

    /* ================= the valet gable with the name ================= */
    var GA = front(19.1, 36, -16.9, -19.2), LG = 25.58, C = 10.9;
    (function () { var W = 10.9, Z = .6, T1 = [[11, 0], [11, HP], [7.8, HP], [7.8, 10.7], [6.4, 10.9], [5.9, 11.9], [5.5, 12.5], [5.5, 14.6], [2.9, 14.6], [2.2, 15.5], [1.2, 16], [.9, 15.4], [0, 15.4]];
      var top = T1.slice(1).map(function (p) { return [C - p[0], p[1]]; }).concat(T1.slice(1, -1).reverse().map(function (p) { return [C + p[0], p[1]]; }));
      // the wall with the wide opening cut in it, its back above the roof, and the edge between
      between(GA, [[C - 11, G], [C - 9.9, G], [C - 9.9, 4.8], [C - 8.6, 5.3], [C - 7.8, 6.3], [C + 7.8, 6.3], [C + 8.6, 5.3], [C + 9.9, 4.8], [C + 9.9, G], [C + 11, G]], top, .3, WAL);
      between(GA, [[C - 7.8, HP - 1], [C + 7.8, HP - 1]], top.slice(1, -1), -.6, WAL, true); for (i = 0; i + 1 < top.length; i++) { var p = top[i], q = top[i + 1], dx = q[0] - p[0], dz = q[1] - p[1]; R.facePoly([[GA(p[0], .3), p[1]], [GA(q[0], .3), q[1]], [GA(q[0], -.6), q[1]], [GA(p[0], -.6), p[1]]], TRM, { toward: [-dz * GA.d[0], -dz * GA.d[1], dx + .001] }); }
      trim(GA, top, .5, .36, TRM); trim(GA, [[C - 9.9, 0], [C - 9.9, 4.9], [C - 8.7, 5.4], [C - 7.9, 6.4], [C + 7.9, 6.4], [C + 8.7, 5.4], [C + 9.9, 4.9], [C + 9.9, 0]], .4, .36, TRM);
      [[1.15, 14.9], [6.1, 11.3]].forEach(function (s) { [-1, 1].forEach(function (k) { o8(C + k * s[0], s[1], .62, .62, .3, .3, 0, 2 * PI, 8).forEach(function (e) { poly(GA, e, .4, TRM); }); }); }); var m = GA(C, -.15); urn(m[0], m[1], 15.4, 1.35);
      sunburst(GA, C, 10.15, .0094, .42); slab(GA, 'SUNSET STATION', C - 9.2, C + 9.2, 7.45, 1.35, 1.7, .4, REDD, .11); slab(GA, 'SUNSET STATION', C - 9.2, C + 9.2, 7.45, 1.35, 1.7, .5, RED);
      // blue boards under the lintel: their small words cannot be read from the map and are left off
      [[-7.6, -3.7], [-3.2, 1.4], [6.2, 9.4]].forEach(function (e) { on(GA, C + e[0], C + e[1], 5.35, 6.2, .5, TRM); on(GA, C + e[0] + .12, C + e[1] - .12, 5.45, 6.1, .54, BLU); });
      // the covered drive: dark ceiling, side walls, a dim back wall with a lamp row
      cap([GA(1, .2), GA(1, -13), GA(20.8, -13), GA(20.8, .2)], 6.5, VAL, true); on(GA, 1, 20.8, G, 6.5, -13, VALB); strip([GA(1, .2), GA(1, -13)], G, 6.5, VALB); strip([GA(20.8, -13), GA(20.8, .2)], G, 6.5, VALB); [4, 8.6, 13.2, 17.8].forEach(function (u) { [-3, -8].forEach(function (n) { var c = GA(u, n); R.box(c[0], c[1], 6.3, 1.2, 1.2, .18, 0, P('#e0b070', 1, '#ffd28a'), null); }); });
      [5.8, 10.9, 16].forEach(function (u) { var c = GA(u, -13); arch(GA, u, 1.5, 0, 2.6, -12.9, DK, 6); });
      // the roof of striped tiles behind the gable
      var cols = [DOM, TRM, DOM, BLU]; R.asRoof(function () { for (i = 0; i < 28; i++) { var a = .4 + i * .76, b = a + .76; R.facePoly([[GA(a, -.7), HP], [GA(b, -.7), HP], [GA(b, -5.2), 13], [GA(a, -5.2), 13]], cols[i % 4], { toward: [GA.o[0], GA.o[1], 1.5] }); } R.facePoly([[GA(.4, -9.7), HP], [GA(21.7, -9.7), HP], [GA(21.7, -5.2), 13], [GA(.4, -5.2), 13]], DOM, { toward: [-GA.o[0], -GA.o[1], 1.5] }); }); [.4, 21.68].forEach(function (u, k) { R.facePoly([[GA(u, -.7), HP], [GA(u, -9.7), HP], [GA(u, -5.2), 13]], WAL, { toward: [GA.d[0] * (k ? 1 : -1), GA.d[1] * (k ? 1 : -1), 0] }); });
    })();
    // the low tiled dome seen over the entrance: its place along the line of sight is good to about 8 m
    R.lathe(9, 7, [[4.6, HP - .8], [4.6, 13.6], [5, 13.8], [5, 14.2]], 12, WAL2); dome(9, 7, 4.2, 14.2, 4.2);

    /* ---- the two domed turrets that hold the gable ---- */
    [[-5.7, 5.6], [21.5, 5]].forEach(function (e, k) { var c = GA(e[0] + 2.9, -2.3), rt = Math.atan2(GA.d[1], GA.d[0]), w = 5.8, d = 5.2, x = c[0], y = c[1];
      R.walls(K.rect(x, y, w, d, rt), G, 13.8, WAL, 0); eave(x, y, w, d, 13.8, .9, .5, rt); R.walls(K.rect(x, y, 5, 5, rt), 14.7, 19.4, WAL2, 0); eave(x, y, 5, 5, 19.4, 1, 1, rt); dome(x, y, 2.75, 20.4, 2.9, rt); urn(x, y, 22.9, .62);
      for (i = 0; i < 4; i++) { var t = rt + i * PI / 2, dx = Math.cos(t), dy = Math.sin(t), f = front(x + dy * 2.5, y - dx * 2.5, dx, dy), g = front(x + dy * (i % 2 ? w : d) / 2, y - dx * (i % 2 ? w : d) / 2, dx, dy), hw = (i % 2 ? d : w) / 2;
        [-1, 1].forEach(function (s) { arch(f, s * 1.02, .78, 15.2, 17.9, .06, TRM, 6); arch(f, s * 1.02, .52, 15.4, 17.9, .1, PANE, 6); on(f, s > 0 ? 2.05 : -2.5, s > 0 ? 2.5 : -2.05, 14.7, 19.4, .1, TRM); for (j = 0; j < 9; j++) on(g, s > 0 ? hw - .95 : -hw, s > 0 ? hw : -hw + .95, 1.7 + j * 1.33, 2.8 + j * 1.33, .12, TRM); });
        if (i < 1) { arch(g, 0, 1.55, 0, 3.6, .08, TRM); arch(g, 0, 1.2, 0, 3.6, .12, DK); on(g, -1.9, 1.9, 7.4, 7.9, .3, TRM); on(g, -1, 1, 9.9, 10.3, .3, TRM); on(g, -.6, .6, 10.3, 12, .1, PANE); on(g, -.8, .8, 12, 12.3, .3, TRM); } } });

    /* ================= the bell tower ================= */
    (function () { var W = front(28.2, 47.6, 1, -12.1), N = front(42.7, 48, -14.5, -.4), E = front(43.2, 36.5, -.5, 11.5), B = 17, x = 35.6, y = 41.6, k;
      on(W, 0, 12.1, G, B, 0, WAL); on(N, 0, 14.5, G, B, 0, WAL); on(E, 0, 11.5, G, B, 0, WAL); strip([[29.2, 35.5], [43.2, 36.5]], HP - .8, B, WAL);
      var r = [[29.2, 35.5], [43.2, 36.5], [42.7, 48], [28.2, 47.6]], o = K.offset(r, -.95), o1 = K.offset(r, -.25); R.walls(K.offset(r, -.5), B, B + .6, CORD, 0); cap(K.offset(r, -.5), B, SOF, true); cap(o, B + .6, SOF, true); R.walls(o, B + .6, B + 1.3, COR, 0); cap(o, B + 1.3, TRM); R.walls(o1, B - .35, B, TRM, 0);
      [[W, 12.1, 0], [N, 14.5, 1]].forEach(function (q) { var f = q[0], l = q[1], c = l / 2, sg = q[2];
        // corner piers, the shaped gable line, the wide low opening to the drive
        [[0, 1.5], [l - 1.5, l]].forEach(function (e) { out(f, e[0], e[1], G, 12.1, 0, .35, TRM); out(f, e[0] - .1, e[1] + .1, 11.4, 12, 0, .6, TRM); on(f, e[0] + .25, e[1] - .25, 1.4, 4.6, .4, WAL2); });
        if (sg) { // the north side's gable line with its two scrolls and the white corner stones, from the free picture of 2012
          [-1, 1].forEach(function (s) { trim(f, [[c + s * 5.75, 12], [c + s * 4.75, 12.2], [c + s * 4.6, 13.3], [c + s * 4, 14], [c + s * 3.4, 14.2], [c + s * 3.35, 14.9], [c + s * 2.3, 15.4], [c + s * 1.4, 15.7], [c + s * .8, 15.55], [c + s * .5, 15.1]], .5, .2, TRM); o8(c + s * .85, 14.95, .5, .5, .3, .3, 0, 2 * PI, 8).forEach(function (e) { poly(f, e, .22, TRM); }); for (k = 0; k < 4; k++) on(f, s > 0 ? l - 1.2 : 0, s > 0 ? l : 1.2, 12.3 + k * 1.1, 13.3 + k * 1.1, .12, TRM); }); }
        else trim(f, [[1.5, 12], [2.1, 12.2], [2.5, 13.4], [3.4, 13.8], [c - 1.5, 14.9], [c + 1.5, 14.9], [l - 3.4, 13.8], [l - 2.5, 13.4], [l - 2.1, 12.2], [l - 1.5, 12]], .5, .2, TRM);
        poly(f, [[1.5, G], [l - 1.5, G], [l - 1.5, 5.2], [l - 2.6, 6.1], [c + 1.4, 6.6], [c - 1.4, 6.6], [2.6, 6.1], [1.5, 5.2]], .08, VAL); trim(f, [[1.5, 5.3], [2.6, 6.2], [c - 1.4, 6.75], [c + 1.4, 6.75], [l - 2.6, 6.2], [l - 1.5, 5.3]], .45, .2, TRM);
        if (!sg) [[-2.6, .95, 11], [0, 1.15, 11.6], [2.6, .95, 11]].forEach(function (w) { arch(f, c + w[0], w[1] + .25, 9, w[2], .12, TRM); arch(f, c + w[0], w[1], 9.2, w[2], .16, PANE); on(f, c + w[0] - w[1] - .1, c + w[0] + w[1] + .1, 8.4, 9, .4, TRM); });
        else { sunburst(f, c, 11.9, .0062, .24); [['SUNSET', 9.95, 4.25], ['STATION', 8, 4.7]].forEach(function (t) { slab(f, t[0], c - t[2], c + t[2], t[1], 1.65, 1.65, .2, REDD, .1); slab(f, t[0], c - t[2], c + t[2], t[1], 1.65, 1.65, .28, RED); }); } });
      // the belfry: paired open arches, corner columns, a broken gable on every side
      var hb = 4.2; R.walls(K.rect(x, y, 8.4, 8.4, 0), B + 1.3, 24.6, WAL2, 0); eave(x, y, 8.4, 8.4, 24.6, .9, .7, 0);
      for (k = 0; k < 4; k++) { var t = k * PI / 2, dx = Math.cos(t), dy = Math.sin(t), f = front(x + dy * hb, y - dx * hb, dx, dy), g = front(x + dy * 2.6, y - dx * 2.6, dx, dy);
        [-1, 1].forEach(function (s) { arch(f, s * 1.25, 1.12, B + 1.5, 21, .08, TRM); arch(f, s * 1.25, .86, B + 1.5, 21, .12, DK); out(f, s > 0 ? 3.2 : -4.2, s > 0 ? 4.2 : -3.2, B + 1.3, 24.4, 0, .4, TRM); poly(f, [[s * 4.7, 24.5], [s * .3, 27.2], [s * .3, 26.4], [s * 3.4, 24.5]], .75, COR); poly(f, [[s * 4.7, 24.7], [s * .3, 27.4], [s * .3, 27.2], [s * 4.7, 24.5]], .8, TRM); });
        poly(f, [[-3.5, 24.5], [3.5, 24.5], [0, 26.6]], .7, WAL2); poly(f, [[-4.7, 24.6], [4.7, 24.6], [0, 27.4]], .3, WAL, true); on(f, -.3, .3, B + 1.4, 21, .3, TRM); on(g, -2.6, -1.9, 25.4, 30.6, .12, TRM); on(g, 1.9, 2.6, 25.4, 30.6, .12, TRM); on(g, -1.5, 1.5, 26.4, 29.8, .08, WAL); }
      R.walls(K.rect(x, y, 5.2, 5.2, 0), 25.4, 30.6, WAL2, 0); eave(x, y, 5.2, 5.2, 30.6, 1.1, .95, 0); dome(x, y, 2.6, 31.7, 4, PI / 12);
      [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (s) { urn(x + s[0] * 6.2, y + s[1] * 5, B + 1.3, 1.05); urn(x + s[0] * 4, y + s[1] * 4, 25.4, .8); }); })();

    /* ---- the entrance's north-east side: no picture, one plain wall with one plain opening over the lanes our map draws ---- */
    (function () { var f = front(74.5, 15.3, -26, 25.5), l = 36.4; on(f, 0, 8, G, HP, 0, WAL); on(f, l - 7, l, G, HP, 0, WAL); on(f, 8, l - 7, 5.6, HP, 0, WAL); on(f, 0, l, HP - .7, HP, .3, COR); cap([f(0, 0), f(0, .3), f(l, .3), f(l, 0)], HP, TRM); cap([f(8, 0), f(8, -8), f(l - 7, -8), f(l - 7, 0)], 5.6, VAL, true); on(f, 8, l - 7, G, 5.6, -8, VALB); strip([f(8, 0), f(8, -8)], G, 5.6, VALB); strip([f(l - 7, -8), f(l - 7, 0)], G, 5.6, VALB); strip([[48.5, 40.8], [43.2, 36.5]], G, HP, WAL); })();

    /* ================= Stoney's Sunset: the stone front. It stands some 8 m nearer the hall than measured, clear of the road our map draws ================= */
    (function () { var f = front(-17.4, 29.8, -.985, -.174), T = [[8.3, 6.6], [6.6, 7.2], [4.5, 7.5], [3.7, 7.95], [2.9, 8.6], [1.7, 9.25], [0, 9.55]], top = T.map(function (p) { return [-p[0], p[1]]; }).concat(T.slice(0, -1).reverse()), n;
      between(f, [[-8.3, G], [8.3, G]], top, 0, STO); between(f, [[-8.3, 4], [8.3, 4]], top, -.7, STO, true); strip([f(-8.3, -3.2), f(-8.3, 0)], G, 6.6, STO); strip([f(8.3, 0), f(8.3, -3.2)], G, 6.6, STO); cap([f(-8.3, -.7), f(-8.3, -3.4), f(8.3, -3.4), f(8.3, -.7)], 6.4, RF2);
      for (i = 0; i + 1 < top.length; i++) { var p = top[i], q = top[i + 1]; R.facePoly([[f(p[0], .1), p[1]], [f(q[0], .1), q[1]], [f(q[0], -.7), q[1]], [f(p[0], -.7), p[1]]], BLK, { toward: [-(q[1] - p[1]) * f.d[0], -(q[1] - p[1]) * f.d[1], q[0] - p[0]] }); } trim(f, top, .2, .06, BLK);
      // courses of the stone, broken by the openings
      for (i = 0; i < 11; i++) { var z = .9 + i * .52, e = z < 3.4 ? 0 : z < 4.9 ? Math.sqrt(Math.max(0, 2.3 - (z - 3.4) * (z - 3.4))) : -1; [-1, 1].forEach(function (s) { [[3.3, e < 0 ? 0 : 4.1], [7.3, 8.2]].forEach(function (g) { var a = g[0], b = e < 0 && g[0] < 4 ? 8.2 : g[1]; if (e < 0 && g[0] > 4) return; if (z < 6.2 && b > a) on(f, s > 0 ? a : -b, s > 0 ? b : -a, z, z + .05, .03, STOJ); }); }); }
      arch(f, 0, 3.2, .6, 3.5, .08, STOT, 12); arch(f, 0, 2.8, .6, 3.5, .14, BLK, 12); on(f, -2.5, 2.5, 1.7, 2.9, .18, P('#5b5546', .3, '#ffd9a0')); [-1, 1].forEach(function (s) { arch(f, s * 5.7, 1.45, 1.3, 3.6, .08, BLK); on(f, s * 5.7 - 1.1, s * 5.7 + 1.1, 1.5, 2.6, .12, P('#4b3a26', .3, '#ffc070')); out(f, s * 3.75 - .16, s * 3.75 + .16, 3.6, 4.3, 0, .35, P('#c08a48', .8, '#ffd090')); });
      // the name in red script and small slab letters, traced from the July 2026 picture, drawn 1.3 times its real size
      var k = .00403, m = function (x, y) { return [(x - 745) * k, 9.05 - (y - 180) * k]; }, Q = [[[385, 445, 18], [470, 375, 28], [495, 320, 45], [455, 275, 42], [380, 275, 52], [280, 325, 62], [190, 405, 75], [165, 480, 75], [215, 515, 60], [330, 500, 48], [405, 520, 60], [420, 570, 62], [370, 650, 56], [270, 695, 52], [165, 700, 50], [115, 660, 48], [140, 600, 45], [220, 560, 28], [290, 556, 10]], [[555, 290, 62], [535, 400, 62], [490, 500, 52], [490, 560, 42], [540, 570, 42], [600, 520, 36], [625, 470, 22]], [[395, 420, 14], [520, 340, 32], [640, 335, 38], [750, 330, 26], [800, 290, 10]], [[735, 370, 42], [665, 420, 50], [640, 480, 52], [680, 510, 42], [745, 470, 46], [775, 400, 46], [735, 365, 38]], [[860, 320, 46], [815, 400, 46], [775, 495, 42]], [[790, 440, 20], [880, 340, 36], [925, 345, 38], [885, 410, 38], [872, 450, 36], [940, 430, 18]], [[940, 420, 24], [1010, 380, 26], [1030, 335, 34], [985, 330, 34], [940, 400, 42], [960, 445, 36], [1040, 410, 18]], [[1080, 320, 42], [1045, 400, 42], [1060, 440, 36], [1125, 395, 28]], [[1180, 300, 46], [1130, 410, 46], [1040, 510, 42], [930, 550, 42], [850, 540, 34], [850, 500, 26], [960, 472, 20], [1130, 482, 24], [1250, 465, 46], [1330, 410, 48], [1320, 362, 48], [1250, 350, 44], [1260, 312, 42], [1340, 266, 32], [1390, 272, 26], [1370, 302, 18]], [[1225, 200, 44], [1225, 265, 12]]];
      Q.forEach(function (p) { stroke(f, p, m, .3, REDD, 16); }); Q.forEach(function (p) { stroke(f, p, m, .38, SRED); }); slab(f, 'SUNSET', (490 - 745) * k, (1405 - 745) * k, 6.86, .36, .36, .3, SRED);
      // the low white wall toward the gable
      var a = f(-8.3, -.3), b = [-2.4, 27.6], w = front(b[0], b[1], a[0] - b[0], a[1] - b[1]), l = Math.hypot(a[0] - b[0], a[1] - b[1]); out(w, 0, l, G, 3.7, -.4, 0, STOT); strip([w(l, -.4), w(0, -.4)], G, 3.7, STOT); })();
    // date palms, about where the pictures show them
    [[23.6, 45.4, 9], [21.6, 41.6, 8.4], [27, 52, 9], [47, 51, 9], [-1.2, 31.4, 8.6], [-12.4, 32.4, 9.4], [-22.8, 30.4, 9.4]].forEach(function (p) { R.palm(p[0], p[1], { h: p[2], y0: .4 }); });

    /* ================= the road sign on Sunset Road: west face as pictured, the same on the east (assumed); its screens stay dark and blank ================= */
    (function () { var X = -2, Y = 186, D = 1.5, k = .0206, Z0 = 1.4, NAV = P('#0f1c48', .06, '#4060ff'), TEA = P('#1d302e', .03), GOL = P('#8a7436', .15, '#ffd070'), NEO = P('#a8481f', .55, '#ff7a3a'), CRE = P('#d8c9a0', .95, '#ffe6b0'), SCR = P('#121316', .02), STE = P('#a39a82', .02);
      var T = [[462, 375], [462, 285], [405, 280], [375, 235], [312, 205], [312, 160], [212, 135], [140, 75], [70, 48], [0, 35]];
      function face(f) { var m = function (x, y) { return [(x - 612) * k, Z0 + (1825 - y) * k]; };
        function pm(p, n, L) { poly(f, p.map(function (q) { return m(q[0], q[1]); }), n, L); } function bx2(a, b, c, d, n, L) { pm([[a, c], [b, c], [b, d], [a, d]], n, L); }
        function shape(s) { return T.map(function (p) { return [612 - p[0] * s, 375 - (375 - p[1]) * s]; }).concat(T.slice(0, -1).reverse().map(function (p) { return [612 + p[0] * s, 375 - (375 - p[1]) * s]; })); }
        [[1, D, GOL], [.965, D + .05, NEO], [.935, D + .1, TEA]].forEach(function (e) { var t = shape(e[0]).map(function (q) { return m(q[0], q[1]); }), z = m(0, 375)[1]; between(f, [[t[0][0], z], [t[t.length - 1][0], z]], t, e[1], e[2]); });
        sunburst(f, 0, Z0 + (1825 - 372) * k, k, D + .16);
        bx2(36, 1190, 362, 537, D + .5, NEO); bx2(50, 1176, 376, 523, D + .55, NAV); pm([[153, 577], [205, 530], [1015, 530], [1067, 577], [1015, 628], [205, 628]], D + .3, NEO); pm([[172, 577], [212, 542], [1008, 542], [1048, 577], [1008, 616], [212, 616]], D + .35, NAV);
        slab(f, 'SUNSET STATION', (62 - 612) * k, (1162 - 612) * k, Z0 + (1825 - 508) * k, 2, 2.42, D + .62, CRE); slab(f, 'HOTEL.CASINO', (215 - 612) * k, (1005 - 612) * k, Z0 + (1825 - 605) * k, 1.12, 1.24, D + .42, CRE);
        bx2(62, 1160, 662, 1566, D, GOL); bx2(72, 1150, 672, 1556, D + .05, NAV); bx2(150, 1072, 672, 1556, D + .1, SCR); [[82, 140], [1082, 1140]].forEach(function (e) { bx2(e[0], e[1], 700, 1530, D + .1, GOL); bx2(e[0] + 7, e[1] - 7, 707, 1523, D + .14, NAV); }); }
      face(front(X, Y, 0, -1)); face(front(X, Y, 0, 1));
      // edges of the boards and the two legs
      function slabBox(a, b, c, d, dp, L) { R.box(X, Y, Z0 + (1825 - d) * k, 2 * dp, (b - a) * k, (d - c) * k, 0, L, L); cap(K.rect(X, Y, 2 * dp, (b - a) * k, 0), Z0 + (1825 - d) * k, CORD, true); }
      slabBox(36, 1190, 362, 537, D + .48, P('#6b3a22', .1, '#ff7a3a')); slabBox(205, 1015, 530, 628, D + .28, P('#6b3a22', .1, '#ff7a3a')); slabBox(62, 1160, 662, 1566, D - .02, GOL);
      var e = T.map(function (p) { return [p[0], p[1]]; }); [-1, 1].forEach(function (s) { for (i = 1; i + 1 < e.length; i++) { var p = e[i], q = e[i + 1], y0 = Y + s * p[0] * k, y1 = Y + s * q[0] * k, z0 = Z0 + (1825 - p[1]) * k, z1 = Z0 + (1825 - q[1]) * k; R.facePoly([[[X - D, y0], z0], [[X + D, y0], z0], [[X + D, y1], z1], [[X - D, y1], z1]], GOL, { toward: [0, s * (z1 - z0), Math.abs(y1 - y0) + .001] }); } var y2 = Y + s * 462 * k; R.facePoly([[[X - D, y2], Z0 + 1450 * k], [[X + D, y2], Z0 + 1450 * k], [[X + D, y2], Z0 + 1540 * k], [[X - D, y2], Z0 + 1540 * k]], GOL, { toward: [0, s, 0] });
        var yc = Y + s * 340 * k; R.box(X, yc, G, 2.4, 3.3, Z0 + (1825 - 1566) * k - G, 0, STE); R.box(X, yc, G, 3, 3.9, 1.9 - G, 0, STE, TRM); R.box(X, yc, Z0 + (1825 - 662) * k, 1.8, 2.6, .75, 0, STE); }); })();

    var res = R.finish();
    // small rings on the middle of the map's own casino block (its middle by area and by corners): it goes. The cinema, the garage and the shops beside it stay the map's own
    res.masks = [[-16.9, -101.4], [-14.6, -70.8]].map(function (p) { return K.rect(p[0], p[1], 13, 13, 0); });
    // none of the map's own trees on the halls, before the entrance or under the road sign
    res.plants = [K.offset(K.orient(RG.slice(), true), -3), [[-30, 24], [-30, 30], [-8, 34], [18, 44], [26, 56], [50, 54], [60, 34], [2, 10]], [[-8, 170], [4, 170], [4, 202], [-8, 202]]];
    return res;
  }
});
})();
