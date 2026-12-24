/* Landmark: the two big round buildings beside the water district's land, south of the Springs Preserve, 89107. The open map data has only their outlines (about 87 m across); no page we opened names them.
   That they are water tanks is OUR INFERENCE from their shape and their place. So they are drawn as plain round walls with a low rim and a calm gray, slightly raised roof: no window, no door, no light, no name.
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Height: the map's own, about 9 m, not measured.
   Sources and masks: models/notes-zip-w32-d.md. */
(function () {
'use strict';
VDMModels.define('L-round-tanks-89107', {
  name: 'Two round buildings south of the Springs Preserve',
  category: 'Non-Tourism',
  lng: -115.190675, lat: 36.169259,
  clear: 0, rot: 0, drape: false,
  note: 'Two round buildings beside the water district\'s land, drawn as plain covered tanks. That they are tanks is our inference; the outline is open map data, the height is the map\'s own guess, color and roof are assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#857b6b', glass: '#222a30', coat: .2, light: '#ffe2b8' } }), P = R.L.paint, M = R.M, N = 60, TAU = Math.PI * 2;
    var WALL = P('#83796a', .02), RIM = P('#8c8374', .02), RIMI = P('#5f5a51', .01), ROOF = P('#74736d', .02);
    function tone(L, k) { var o = {}, q; for (q in L) o[q] = L[q]; o.ar = Math.min(1, L.ar * k); o.ag = Math.min(1, L.ag * k); o.ab = Math.min(1, L.ab * k); return o; }
    // heights here count from the model's own point, which stands on the land in the middle of the eastern tank (-1.2)
    [[-98.9, 14.2, 43.6, -5, 8, 3], [0, 0, 43.6, -5, 8.6, 11]].forEach(function (q) {
      var x = q[0], y = q[1], r = q[2], z0 = q[3], z1 = q[4], seed = q[5], i;
      function at(rr, a) { return [x + rr * Math.cos(a), y + rr * Math.sin(a)]; }
      // one ring of faces between two circles; the shade differs a little from piece to piece, as weathered concrete does
      function ring(ra, za, rb, zb, L, n, nz, vary) { for (i = 0; i < n; i++) { var a = TAU * i / n, b = TAU * (i + 1) / n, h = Math.hypot(nz, 1), s = nz > 5 ? 0 : 1 / h, w = nz > 5 ? 1 : nz / h;
          var k = 1 + vary * (((i * 7 + seed) % 5) / 4 - .5), T = tone(L, k), A = at(ra, a), B = at(ra, b), C = at(rb, b), D = at(rb, a);
          var v = function (p, z, t) { return M.v(p[0], z, p[1], s * Math.cos(t), w, -s * Math.sin(t), p[0], p[1], T); };
          M.quad(v(A, za, a), v(B, za, b), v(C, zb, b), v(D, zb, a), s * Math.cos((a + b) / 2), w, -s * Math.sin((a + b) / 2)); } }
      ring(r, z0, r, z1 - .7, WALL, N, 0, .05);          // the wall
      ring(r + .3, z1 - .7, r + .3, z1, RIM, N, 0, .02); // the low rim round the top
      R.asRoof(function () {
        ring(r + .3, z1, r - .5, z1, RIM, N, 9, 0);
        ring(r - .5, z1 - .45, r * .5, z1 + .25, ROOF, N / 2, 9, .035); ring(r * .5, z1 + .25, .02, z1 + .6, ROOF, N / 2, 9, .035); });
      for (i = 0; i < N; i++) { var a = TAU * i / N, b = TAU * (i + 1) / N, A = at(r - .5, a), B = at(r - .5, b); if (i % 2 === 0) { var C = at(r - .5, TAU * (i + 2) / N); R.facePoly([[A, z1 - .47], [C, z1 - .47], [C, z1], [A, z1]], RIMI, { toward: [-Math.cos(b), -Math.sin(b), 0] }); }
        R.facePoly([[at(r, a), z1 - .7], [at(r, b), z1 - .7], [at(r + .3, b), z1 - .7], [at(r + .3, a), z1 - .7]], RIMI, { down: true }); }
    });
    var res = R.finish();
    // small boxes on the middles of the map's own two blocks: they go, the ground stays
    res.masks = [[-105.2, 9.3, -92.6, 20.5], [-6.3, -6.1, 6.3, 8.1]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; });
    function circ(x, y, r) { var o = [], i; for (i = 0; i < 24; i++) o.push([x + r * Math.cos(TAU * i / 24), y + r * Math.sin(TAU * i / 24)]); return o; }
    res.plants = [circ(-98.9, 14.2, 45.5), circ(0, 0, 45.5)];
    return res;
  }
});
})();
