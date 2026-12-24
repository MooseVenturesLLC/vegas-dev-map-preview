/* Landmark: The Berkley, Las Vegas, the 18-storey tower beside the Silverton, 89139: a plain pale slab on the bent outline of our own map.
   Sources, camera and every assumption: models/notes-zip-w33.md (2026-12-24).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-24.
   - After one published picture (for measuring only, not kept in the project): the south part of the east end with its one column of small windows and the pointed balcony floors of the top five storeys. The number of storeys, 18, is published.
   - Assumed: the height (2.9 m a storey), every other front with its even plain windows, the roof.
   Metres east (x) and north (y) of the point -115.185197, 36.0404775; heights from the ground there. No name is on it: no picture shows one. */
(function () {
'use strict';
VDMModels.define('L-berkley-89139', {
  name: 'The Berkley, Las Vegas',
  category: 'Tourism',
  lng: -115.185197, lat: 36.0404775,
  clear: 0, rot: 0, drape: false,
  note: 'A plain tower of 18 storeys, as published. The east end with its small windows and the pointed balcony floors at the top after one published picture. ' +
    'Assumed: the height, all other sides with even plain windows, the roof. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#97938a', glass: '#2a2d2c', coat: .3, light: '#ffe2b4' } });
    var G = -.8, H = 2.9, NF = 18, T = NF * H + .4, P = R.L.paint, i, j, k,
      WALL = P('#8a8478', .02), LINE = P('#7b756a', .01), SLAB = P('#93897a', .02), UND = P('#5b5145', .01), EDGE = P('#42443a', .01), PANE = P('#2f3d3b', .03), LIT = P('#a37c48', .32, '#ffd090'), ED = P('#9b9486', .02);
    function front(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, f = function (u, n) { return [a[0] + dx * u + dy * n, a[1] + dy * u - dx * n]; }; f.l = l; return f; }
    function on(f, a, b, z0, z1, n, L) { R.walls([f(a, n), f(b, n)], z0, z1, L, 0, 0, true); }
    function cap(r, z, L, down) { r = K.orient(r.slice(), true); if (down) R.cap(r, [], z, L, true); else R.asRoof(function () { R.cap(r, [], z, L); }); }
    var ring = K.orient([[-186.6, -60.6], [-183.2, -70.7], [-176.5, -68.3], [-175.5, -70.2], [-181.8, -72.6], [-179.4, -78.9], [-172.1, -76], [-170.7, -79.3], [-121.5, -62], [-70.4, -69.7], [-69.9, -68.3], [-65.6, -68.7], [-64.1, -60.6], [-67, -60.1], [-67, -57.7], [-62.2, -58.1], [-60.7, -49.5], [-66.1, -49], [-66.5, -50], [-67.5, -49.5], [-67, -47.1], [-123.9, -38.4]].map(function (p) { return [p[0] + 122, p[1] + 58]; }), true);
    R.walls(ring, G, T, WALL, 0);
    var q = K.offset(ring, .3); R.asRoof(function () { R.band(ring, q, T, T, ED); R.cap(q, [], T - .8, R.L.roof(.325, 0, 0, 0)); }); R.walls(q.slice().reverse(), T - .8, T, LINE, 0);
    // even plain windows on the long fronts (assumed), one line at every second floor
    for (i = 0; i < ring.length; i++) { var a = ring[i], b = ring[(i + 1) % ring.length], f = front(a, b); if (f.l < 7.5) continue;
      for (j = 1; j < NF; j++) on(f, 0, f.l, j * H - .05, j * H + .05, .03, LINE);
      if (f.l < 20) { if (a[0] > 50) { var east = a[1] > -2; if (east) for (j = 0; j < NF; j++) on(f, 2.75, 4.05, j * H + .85, j * H + 2.15, .04, PANE); } continue; }
      var m = Math.floor(f.l / 5.4), w = f.l / m; for (k = 0; k < m; k++) for (j = 0; j < NF; j++) on(f, (k + .5) * w - 1.15, (k + .5) * w + 1.15, j * H + .75, j * H + 2.35, .05, (k * 7 + j * 5 + i * 3) % 9 < 2 ? LIT : PANE); }
    // the pointed balcony floors of the top five storeys at the south-east corner, and the dark roof edge over them
    function fin(z0, z1, L, g) { var r = [[58.3 + g, -2.7], [56.7 + g, -10.6], [55.9 + g, -14.5 - g], [51.5, -13.9 - g], [45, -12.9 - g * .6], [38, -11.2], [38, -9.5], [54, -9.5], [56.5, -2.5]]; r = K.orient(r, true); R.walls(r, z0, z1, L, 0); cap(r, z1, L === EDGE ? EDGE : SLAB); cap(r, z0, UND, true); }
    for (j = 0; j < 5; j++) fin((NF - 5 + j) * H - .1, (NF - 5 + j) * H + .22, SLAB, 0); fin(T - .35, T + .25, EDGE, .9);
    // lift houses on the roof, placed by us
    [[-30, -9, 9, 5, .33], [22, -2, 9, 5, -.15]].forEach(function (p) { R.box(p[0], p[1], T - .8, p[2], p[3], 3.6, p[4], WALL, LINE); });
    var res = R.finish();
    // one small ring on the middle of the map's own block: it goes, and no sample point of the far ground lies in it
    res.masks = [[[-8.6, -5.8], [5.1, -5.8], [5.1, 7.2], [-8.6, 7.2]]];
    res.plants = [K.offset(ring, -2.5)];
    return res;
  }
});
})();
