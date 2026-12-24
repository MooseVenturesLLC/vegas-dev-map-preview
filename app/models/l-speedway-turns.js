/* Landmark: turns 3 and 4 and the backstretch of the big oval at Las Vegas Motor Speedway: the slope of red gravel where a grandstand
   stood until 2015, and the light masts along the track. Not a project: no dot, no card.
   Sources, every figure and its error: models/notes-zip-w22.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - No seats today: a report of 13 October 2015, the air photograph of 5 November 2018, pictures of 2024 and 2025.
   - Masts of the backstretch: placed along the outer wall by a photograph of 3 March 2024 with 11 of them in it.
   Metres east (x) and north (y) of the point -115.0106, 36.2735, moved by O. */
(function () {
'use strict';
var O = [390, 100];
VDMModels.define('L-speedway-turns', {
  name: 'Las Vegas Motor Speedway, turns 3 and 4',
  category: 'Tourism',
  lng: -115.006262, lat: 36.274401,
  clear: 0, rot: 0,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. The grandstand that stood here was taken down from October 2015; pictures of 2018, 2024 and 2025 show a slope of red gravel with a flat top. ' +
    'Assumed: the bank behind the flat top (in truth the ground behind lies higher, our ground there is flat) and the exact place of the masts in turns 3 and 4.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4e2', material: { stone: '#8d857a', glass: '#28484f', coat: .5, light: '#ffd9a0' } }), P = R.L.paint, i, k;
    var GRAV = P('#5e493c', .01), GRAV2 = P('#5a4639', .01), TOP = P('#4b4a48', .01), BANK = P('#8f7a5f', .01), RAIL = P('#9c9b95', .02), YEL = P('#a8852c', .02), POLE = P('#8b8d8e', .01), HEAD = P('#4a4c4e', .01);
    function mix(a, b, t) { return a + (b - a) * t; }
    function S(p) { return [p[0] - O[0], p[1] - O[1]]; }
    // the foot of the slope along the track, from the end of the turn 4 terrace round to the backstretch
    var Q = [[239.2, 257.8], [263.7, 253.6], [314.8, 237.8], [334.1, 228.7], [381.4, 195.5], [405.9, 171], [438.3, 124.5], [457.6, 70.7], [465.3, 17.4]].map(S), N = Q.length, nor = [], mit = [];
    for (i = 0; i < N - 1; i++) { var dx = Q[i + 1][0] - Q[i][0], dy = Q[i + 1][1] - Q[i][1], l = Math.hypot(dx, dy); nor.push([-dy / l, dx / l, l]); }
    for (i = 0; i < N; i++) { var a = nor[Math.max(0, i - 1)], b = nor[Math.min(N - 2, i)], m = [a[0] + b[0], a[1] + b[1]], ml = Math.hypot(m[0], m[1]); m = [m[0] / ml, m[1] / ml]; var c = m[0] * a[0] + m[1] * a[1]; mit.push([m[0] / c, m[1] / c]); }
    function pt(n, d) { return [Q[n][0] + mit[n][0] * d, Q[n][1] + mit[n][1] * d]; }
    function line(d) { var o = []; for (var n = 0; n < N; n++) o.push(pt(n, d)); return o; }
    function on(n, s, d) { var p = pt(n, d), q = pt(n + 1, d); return [mix(p[0], q[0], s), mix(p[1], q[1], s)]; }
    function toTrack(pts, y0, y1, L) { if (!y0) y0 = -1.2; R.walls(pts, y0, y1, L, y0, 0, true); }
    function away(pts, y0, y1, L) { if (!y0) y0 = -1.2; R.walls(pts.slice().reverse(), y0, y1, L, y0, 0, true); }
    function rake(d0, d1, z0, z1, L) { for (var n = 0; n < N - 1; n++) (function (n) { var p = pt(n, d0), q = pt(n + 1, d0), r = pt(n, d1), s = pt(n + 1, d1);
      R.surface(function (u, v) { return [mix(mix(p[0], q[0], u), mix(r[0], s[0], u), v), mix(mix(p[1], q[1], u), mix(r[1], s[1], u), v), mix(z0, z1, v)]; }, 1, 1, L, { from: [(p[0] + s[0]) / 2, (p[1] + s[1]) / 2, -300] }); })(n); }
    var H = 10, D1 = 31, D2 = 36.4, D3 = 41.6;
    toTrack(line(.25), 0, .9, YEL); rake(.25, .62, .9, .9, RAIL); rake(.62, 16, .9, .9 + (H - .9) * .5, GRAV); rake(16, D1, .9 + (H - .9) * .5, H, GRAV2); rake(D1, D2, H, H, TOP); rake(D2, D3, H, -.6, BANK);
    toTrack(line(D1 + .5), H, H + 1, RAIL); away(line(D1 + .6), H, H + 1, RAIL);
    // the two ends
    [[0, -1], [N - 1, 1]].forEach(function (q) { var u = nor[Math.min(N - 2, q[0])], pr = [[.3, .9], [D1, H], [D2, H], [D3, -.6]], n = q[0], ce = pt(n, 20);
      R.surface(function (s, t) { var j = Math.min(2, Math.floor(s * 3 + 1e-6)), f = s * 3 - j, d = mix(pr[j][0], pr[j + 1][0], f), z = mix(pr[j][1], pr[j + 1][1], f), p = pt(n, d); return [p[0], p[1], mix(-1.2, z, t)]; }, 3, 1, GRAV2, { from: [ce[0] - u[1] * q[1] * 50, ce[1] + u[0] * q[1] * 50, 4] }); });
    // posts of the catch fence
    for (i = 0; i < N - 1; i++) { var np = Math.max(1, Math.round(nor[i][2] / 9)); for (k = 0; k < np; k++) { var fp = on(i, (k + .5) / np, .45), fq = on(i, (k + .5) / np, -1); R.cyl(fp[0], fp[1], .11, .9, 5.4, 3, POLE); R.member([fp[0], fp[1], 5.3], [fq[0], fq[1], 6.6], .16, .16, POLE); } }
    // light masts: eight round the turns, eleven down the backstretch
    function mast(p, z0, ang) { R.cyl(p[0], p[1], .22, z0, 22, 4, POLE); R.box(p[0], p[1], 21.6, 3, .7, .8, ang, HEAD); }
    var EL = 0; nor.forEach(function (n) { EL += n[2]; });
    for (k = 0; k < 8; k++) { var s = (k + .5) / 8 * EL, n = 0; while (n < N - 2 && s > nor[n][2]) { s -= nor[n][2]; n++; } mast(on(n, s / nor[n][2], 1.6), 1, Math.atan2(-nor[n][0], nor[n][1])); }
    [[463.8, -91.5], [434.1, -116.5], [403.9, -141.9], [377.1, -164.4], [349, -188], [321.5, -211.1], [297.2, -231.5], [273.2, -251.7], [246.2, -274.4], [221.3, -295.4], [197, -315.8]].forEach(function (p) { mast(S(p), 0, Math.atan2(224.3, 266.8)); });

    var r = R.finish();
    // a pinhole: it holds the middle of the flat block and none of the points at which the far ground is sampled
    r.masks = [[[398, 167.3], [411, 167.3], [411, 180.1], [398, 180.1]].map(S)];
    r.plants = [line(-1).concat(line(42).reverse())];
    return r;
  }
});
})();
