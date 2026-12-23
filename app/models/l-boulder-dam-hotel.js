/* Landmark: Boulder Dam Hotel, 1305 Arizona Street, Boulder City. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w16.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Front, west end, stacks: read by us from the city survey's photograph of 2020, checked on a photograph of 2008.
   - Middle and rear wing roofs, that the building stands: panorama of 6 October 2026.
   - Not seen in any photograph: the east side, the south side, the windows of the rear wing. Drawn like the sides seen.
   Meters along the street front (x, 0 = its middle) and toward the street (y, 0 = the front wall); turned 4.28 degrees. */
(function () {
'use strict';
VDMModels.define('L-boulder-dam-hotel', {
  name: 'Boulder Dam Hotel',
  category: 'Tourism',
  lng: -114.836610, lat: 35.977947,
  clear: 0, rot: 4.28,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Front and west end read by us from a photograph of 2020, good to about 0.3 meter; roofs behind from a panorama of 6 October 2026, good to about 1 meter. Assumed: the east and south sides and the windows of the rear wing.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#b8b1a3', glass: '#2b3336', coat: .5, light: '#ffe0b0' } });
    var P = R.L.paint, i;
    var WHITE = P('#b5aea1', .02), WHITE2 = P('#a09a8f', .02), GRAY = P('#666a6c', .02), SHUT = P('#3c4140', .01), PANE = P('#2f3737', .02), LIT = P('#c9a878', .2), SASH = P('#9d988e', .02), ROOF = P('#4a4a4a', .01), DECK = P('#7a7771', .01), FLOOR = P('#77736b', .01), DARK = P('#242524', .01), SIGN = P('#b9b4a8', .06);
    var LOW = -3, H = 13.6;                                  // walls run 3 m below the porch floor: the lot falls to the south
    function q(u, v) { return [u - H, v]; }
    function ccw(r) { return K.orient(r, true); }
    function strip(a, b, z0, z1, L) { R.walls([a, b], z0, z1, L, z0, 0, true); }
    // a flat panel on a wall that faces s: north 'n', south 's', west 'w', east 'e'; from c0 to c1 along it, at wall line w, o in front
    function panel(s, w, c0, c1, z0, z1, L, o) { o = o || .05;
      if (s === 'n') strip(q(c1, w + o), q(c0, w + o), z0, z1, L); else if (s === 's') strip(q(c0, w - o), q(c1, w - o), z0, z1, L);
      else if (s === 'w') strip(q(w - o, c1), q(w - o, c0), z0, z1, L); else strip(q(w + o, c0), q(w + o, c1), z0, z1, L); }
    function box(u0, u1, v0, v1, z0, z1, L, T) { R.box((u0 + u1) / 2 - H, (v0 + v1) / 2, z0, u1 - u0, v1 - v0, z1 - z0, 0, L, T || L); }
    var n = 0;
    function sash(s, w, c, wd, z0, z1, shut) { n++; if (shut) panel(s, w, c - wd / 2 - .8, c + wd / 2 + .8, z0 - .02, z1, SHUT, .05); panel(s, w, c - wd / 2, c + wd / 2, z0, z1, SASH, .08); var L = n % 29 === 5 ? LIT : PANE, m = (z0 + z1) / 2; panel(s, w, c - wd / 2 + .1, c + wd / 2 - .1, z0 + .1, m - .04, L, .11); panel(s, w, c - wd / 2 + .1, c + wd / 2 - .1, m + .04, z1 - .1, L, .11); panel(s, w, c - wd / 2 - .1, c + wd / 2 + .1, z0 - .16, z0, GRAY, .13); }
    function flat(pts, L) { R.asRoof(function () { R.facePoly(pts, L, { toward: [0, -20, 400] }); }); }

    /* ================= the front wing: two floors, a shingle roof that runs on over the porch ================= */
    var W = 27.2, S = -12.6, rv = -6.2, rz = 9.5, ez = 6.5, z0 = 7.5;
    R.walls(ccw([q(0, S), q(W, S), q(W, 0), q(0, 0)]), LOW, z0, WHITE, LOW);
    flat([[q(.3, 3.2), ez], [q(W - .3, 3.2), ez], [q(W - .3, rv), rz], [q(.3, rv), rz]], ROOF);
    flat([[q(.3, rv), rz], [q(W - .3, rv), rz], [q(W - .3, S), z0], [q(.3, S), z0]], ROOF);
    // stepped gable walls with gray copings, a chimney block in the middle of each
    function gable(u, dir, y0, y1, top, cap, base) { var c = (y0 + y1) / 2, o = u + dir * .3, prof = [[y1, base], [y1, top - 2.35], [y1 - 1.1, top - 2.3], [c + 2, top - 1], [c - 2, top - 1], [y0 + 1.1, top - 2.3], [y0, top - 2.35], [y0, base]], far = [H + dir * 300 - H, c, 10], back = [-dir * 300, c, 10], k, a, b;
      [[prof[1], prof[2], prof[5], prof[6]], [prof[2], prof[3], prof[4], prof[5]]].forEach(function (f) { R.facePoly(f.map(function (p) { return [q(u, p[0]), p[1]]; }), WHITE, { toward: far }); R.facePoly(f.map(function (p) { return [q(u - dir * .35, p[0]), p[1]]; }), WHITE2, { toward: back }); });
      R.facePoly([[q(u, y1), base], [q(u, y1), top - 2.35], [q(u, y0), top - 2.35], [q(u, y0), base]], WHITE, { toward: far });
      for (k = 1; k < 6; k++) { if (k === 3) continue; a = prof[k]; b = prof[k + 1]; flat([[q(u + dir * .08, a[0]), a[1] + .1], [q(u + dir * .08, b[0]), b[1] + .1], [q(u - dir * .42, b[0]), b[1] + .1], [q(u - dir * .42, a[0]), a[1] + .1]], GRAY); R.facePoly([[q(u + dir * .08, a[0]), a[1] - .12], [q(u + dir * .08, b[0]), b[1] - .12], [q(u + dir * .08, b[0]), b[1] + .1], [q(u + dir * .08, a[0]), a[1] + .1]], GRAY, { toward: far }); }
      var u0 = Math.min(u, u - dir * .9), u1 = Math.max(u, u - dir * .9); box(u0, u1, c - 2, c + 2, top - 1.2, top - .15, WHITE); box(u0 - .06, u1 + .06, c - 2.08, c + 2.08, top - .15, top + .05, GRAY); if (cap) box(u0 + .1, u1 - .1, c + .7, c + 1.9, top + .05, top + .4, DARK);
      var ov = []; for (k = 0; k < 10; k++) ov.push([q(u + dir * .06, c + .52 * Math.cos(k * .6283)), top - 1.95 + .5 * Math.sin(k * .6283)]); R.facePoly(ov, PANE, { toward: far }); }
    gable(0, -1, S, 0, 10.05, true, 7); gable(W, 1, S, 0, 10.05, false, 7);

    /* ================= the porch: ten square columns, pairs at the ends ================= */
    box(0, W, 0, 3.1, LOW, 0, FLOOR);
    var C = [.35, 1.05]; for (i = 1; i < 8; i++) C.push(1.05 + 3.55 * i); C.push(C[8] + .7);
    C.forEach(function (c) { box(c, c + .55, 2.3, 2.85, 0, 5.85, WHITE); box(c - .06, c + .61, 2.24, 2.91, 0, .4, WHITE); box(c - .06, c + .61, 2.24, 2.91, 5.62, 5.85, WHITE); });
    box(.3, W - .3, 2.25, 2.88, 5.85, 6.42, WHITE); [.3, W - .85].forEach(function (u) { box(u, u + .55, 0, 2.25, 5.85, 6.45, WHITE); });
    R.facePoly([[q(.3, 0), 6.4], [q(W - .3, 0), 6.4], [q(W - .3, 2.4), 6.4], [q(.3, 2.4), 6.4]], WHITE2, { down: true });
    panel('n', 3.2, .3, W - .3, 6.36, 6.54, WHITE, .02); [[.3, -1], [W - .3, 1]].forEach(function (e) { R.facePoly([[q(e[0], 0), 6.4], [q(e[0], 3.2), 6.4], [q(e[0], 3.2), 6.5], [q(e[0], 0), 7.5]], WHITE, { toward: [e[1] * 300, 0, 6] }); });

    /* ================= the front wall: seven shuttered windows over six tall ones and the pedimented door ================= */
    for (i = 0; i < 7; i++) sash('n', 0, 3.1 + 3.56 * i, 1, 4.75, 6.15, true);
    [2.9, 6.55, 9.8, 17.15, 20.7, 24.3].forEach(function (c, k) { panel('n', 0, c - .75, c + .75, .5, 3.52, GRAY, .05); var L = k === 3 ? LIT : PANE; [[-.6, -.04], [.04, .6]].forEach(function (h) { panel('n', 0, c + h[0], c + h[1], .72, 2.4, L, .09); panel('n', 0, c + h[0], c + h[1], 2.75, 3.4, PANE, .09); }); });
    var D = 13.75; panel('n', 0, D - 1.25, D + 1.25, 0, 3.95, GRAY, .06); panel('n', 0, D - .75, D + .75, 0, 2.35, DARK, .1); panel('n', 0, D - .75, D + .75, 2.55, 3.1, PANE, .1); panel('n', 0, D - .1, D + .68, .4, 2.2, SASH, .13); box(D - 1.5, D + 1.5, 0, .25, 3.85, 4.02, GRAY);
    R.facePoly([[q(D - 1.65, .25), 4.02], [q(D + 1.65, .25), 4.02], [q(D, .25), 4.78]], GRAY, { toward: [0, 300, 4] }); R.facePoly([[q(D - 1.15, .28), 4.12], [q(D + 1.15, .28), 4.12], [q(D, .28), 4.62]], WHITE, { toward: [0, 300, 4] });
    [-1, 1].forEach(function (s) { flat([[q(D, .25), 4.78], [q(D + s * 1.65, .25), 4.02], [q(D + s * 1.65, 0), 4.02], [q(D, 0), 4.78]], GRAY); });

    /* ================= the west end, and the east end drawn like it ================= */
    [['w', 0], ['e', W]].forEach(function (e) { [-1.7, -6.2, -10.8].forEach(function (c) { sash(e[0], e[1], c, 1.1, 4.8, 6.6); sash(e[0], e[1], c, 1.1, 1, 3.5); }); });

    /* ================= the low part behind it, with the round-arched door ================= */
    var B = -18.4, zb = 4.65; R.walls(ccw([q(0, B), q(W, B), q(W, S), q(0, S)]), LOW, zb, WHITE, LOW); R.asRoof(function () { R.cap(ccw([q(.3, B + .3), q(W - .3, B + .3), q(W - .3, S), q(.3, S)]), [], zb - .25, ROOF); }); [[0, .3], [W - .3, W]].forEach(function (e) { box(e[0], e[1], B, S, zb - .3, zb + .02, WHITE); }); box(0, W, B, B + .3, zb - .3, zb + .02, WHITE);
    function arch(r, L, o) { var p = [[q(-o, -14.1 + r), 0], [q(-o, -14.1 - r), 0]], k; for (k = 0; k < 9; k++) p.push([q(-o, -14.1 - r * Math.cos(k * .3927)), 2.3 + r * Math.sin(k * .3927)]); R.facePoly(p, L, { toward: [-300, 0, 2] }); }
    arch(1.4, GRAY, .05); arch(1.25, PANE, .08); panel('w', 0, -14.95, -13.25, 0, 2.2, SASH, .1); panel('w', 0, -14.8, -14.14, .5, 2.05, PANE, .13); panel('w', 0, -14.06, -13.4, .5, 2.05, PANE, .13);

    /* ================= the tall stack and the stair tower with its overhanging lid ================= */
    box(1.75, 4.1, -14.85, -11.9, zb - .3, 13.2, WHITE); box(1.68, 4.17, -14.92, -11.83, 13.2, 13.4, GRAY);
    box(4.1, 6, -15.4, -13.4, zb - .3, 12.15, WHITE); box(4.1, 6.55, -15.9, -12.9, 12.15, 12.5, GRAY);

    /* ================= the middle wing: two floors, sloping shingle sides, a flat pale deck with machines ================= */
    var M0 = 3.7, M1 = 19.8, MB = -41, zd = 8;
    R.walls(ccw([q(M0, MB), q(M1, MB), q(M1, S), q(M0, S)]), LOW, 6.45, WHITE, LOW);
    flat([[q(M0 - .5, S), 6.4], [q(M0 - .5, MB), 6.4], [q(9, MB), zd], [q(9, S), zd]], ROOF); flat([[q(M1 + .4, S), 6.4], [q(M1 + .4, MB), 6.4], [q(16.2, MB), zd], [q(16.2, S), zd]], ROOF); flat([[q(9, S), zd], [q(9, MB), zd], [q(16.2, MB), zd], [q(16.2, S), zd]], DECK);
    panel('w', M0 - .5, MB, B + 3, 6.22, 6.42, WHITE, .01); panel('e', M1 + .4, MB, B + 3, 6.22, 6.42, WHITE, .01);
    [[10.2, 11.7, -37, -35.4, .9], [12.4, 14.2, -39.4, -37.6, 1], [10, 11.4, -41, -39.6, .8]].forEach(function (a) { box(a[0], a[1], a[2], a[3], zd - .1, zd + a[4], DECK); });
    [-21.6, -25.4, -29.2, -36, -39].forEach(function (c) { sash('w', M0, c, 1, 4.4, 5.9, true); sash('w', M0, c, 1, .7, 2.4); }); [-21.6, -25.4, -29.2, -33, -36.8].forEach(function (c) { sash('e', M1, c, 1, 4.4, 5.9, true); sash('e', M1, c, 1, .7, 2.4); });
    box(2.55, 3.72, -33.6, -32.2, LOW, 10.9, WHITE); box(2.48, 3.79, -33.67, -32.13, 10.9, 11.05, GRAY);

    /* ================= the rear wing: a gable roof between two stepped end walls ================= */
    var E0 = -.6, E1 = 26.8, N = -40.6, Z = -54.2, rm = (N + Z) / 2;
    R.walls(ccw([q(E0, Z), q(E1, Z), q(E1, N), q(E0, N)]), LOW, 6.3, WHITE, LOW);
    flat([[q(E0 + .3, N + .4), 6.2], [q(E1 - .3, N + .4), 6.2], [q(E1 - .3, rm), 8.35], [q(E0 + .3, rm), 8.35]], ROOF); flat([[q(E0 + .3, Z - .4), 6.2], [q(E1 - .3, Z - .4), 6.2], [q(E1 - .3, rm), 8.35], [q(E0 + .3, rm), 8.35]], ROOF);
    panel('s', Z - .4, E0 + .3, E1 - .3, 6, 6.22, WHITE, .01); gable(E0, -1, Z, N, 8.9, false, 5.8); gable(E1, 1, Z, N, 8.9, false, 5.8);
    [['w', E0], ['e', E1]].forEach(function (e) { [-43.4, -47.4, -51.4].forEach(function (c) { sash(e[0], e[1], c, 1, 3.9, 5.4); sash(e[0], e[1], c, 1, .3, 2); }); });
    for (i = 0; i < 7; i++) { sash('s', Z, 1.9 + 3.75 * i, 1, 3.9, 5.4, true); sash('s', Z, 1.9 + 3.75 * i, 1, .3, 2); }

    /* ================= the roof sign over the porch ================= */
    var su = 14.35, sv = 1.6; R.cyl(su - H, sv, .07, 6.9, 7.4, 6, DARK);
    function board(u0, u1, a, b, t, L) { box(u0, u1, sv - t, sv + t, a, b, L); }
    board(su - 1.3, su + 1.3, 7.45, 10, .18, GRAY); board(su - 1.75, su + 1.75, 8.55, 9.25, .24, GRAY);
    [['n', 1], ['s', -1]].forEach(function (f) { panel(f[0], sv + f[1] * .18, su - 1.15, su + 1.15, 7.55, 9.9, SIGN, .02); panel(f[0], sv + f[1] * .24, su - 1.65, su + 1.65, 8.63, 9.17, SIGN, .02); });
    R.facePoly([[q(su - .45, sv + .17), 10], [q(su + .45, sv + .17), 10], [q(su, sv + .17), 10.35]], GRAY, { toward: [0, 300, 10] });
    R.sign(su - H, sv + .27, 9.25, 1.9, .55, Math.PI, { name: 'BOULDER DAM', style: 'painted' }); R.sign(su - H, sv + .27, 7.7, 1.9, .65, Math.PI, { name: 'HOTEL', style: 'painted' });

    var r = R.finish();
    // the map's own building gives way inside this outline; nothing of the ground around is touched
    r.masks = [[q(-.2, 3.2), q(-.2, -19.4), q(2.9, -19.5), q(2.9, -40.4), q(-.9, -40.4), q(-.9, -54.4), q(27, -54.4), q(27, -40.4), q(20.1, -40.4), q(20.1, -18.6), q(27.2, -18.6), q(27.2, 3.2)]];
    r.plants = [[q(-3, 1), q(-3, -14), q(1, -14), q(1, 1)]];
    return r;
  }
});
})();
