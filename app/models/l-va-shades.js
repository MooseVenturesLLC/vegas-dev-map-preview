/* Landmark: the shade roofs over the parking rows of the VA hospital, North Las Vegas, 89086. Not a project: no dot, no card.
   Sources: models/notes-zip-w25.md (2026-12-23).
   - Places and sizes: as our own map draws them (open map data), read from our page on 2026-12-23. The map drew them as houses.
   - What they are: a trade site of 10 March 2015 (greentechlead.com) names a 5 MW solar system for this hospital with carports, to be finished in December 2015. That these outlines are those carports is our own inference.
   - Assumed: their height (3.5 to 4.5 m), the single row of posts, and that they tip to the south.
   Metres east (x) and north (y) of the point -115.0944, 36.2851; heights are read above the ground at the model's own zero point. */
(function () {
'use strict';
VDMModels.define('L-va-shades', {
  name: 'VA Medical Center, shade roofs',
  category: 'Non-Tourism',
  lng: -115.095067, lat: 36.284920,
  clear: 0, rot: 0,
  note: '34 solar shade roofs over the parking rows. Places and sizes as on open map data. Assumed: height, posts and slope. That they are the solar carports announced in 2015 is our own inference.',
  build: function (K, info) {
    var OX = 60, OY = 20, CA = Math.cos(14.45 * Math.PI / 180), SA = Math.sin(14.45 * Math.PI / 180), R = K.begin(info, { color: '#ffedd0', material: { stone: '#8f8470', glass: '#3a4a58', coat: .3, light: '#ffe6c4' } }), P = R.L.paint, TOP = P('#232a35', .01), SEAM = P('#3d444d', .01), EDGE = P('#6d7072', .01), BACK = P('#4c4e4e', .01), POST = P('#7a7c78', .01);
    // middle east, middle north, length, width, land under it against the zero point
    var S = [[-245.4, -75.1, 65.0, 12.5, 0.0], [208.0, -1.0, 65.6, 12.0, 0.6], [-250.0, -56.6, 65.3, 12.0, 0.0], [-255.0, -38.4, 64.9, 12.1, 0.0], [-255.2, -18.3, 55.5, 12.6, 0.1], [-112.7, 108.2, 55.7, 12.1, 0.1], [-59.4, 162.1, 55.6, 12.4, 0.2], [-117.8, 126.7, 55.5, 12.5, 0.1], [-122.6, 145.1, 55.5, 12.0, 0.1], [-54.4, 143.7, 55.9, 12.0, 0.2], [-184.6, -39.4, 50.2, 12.9, 0.1], [-179.7, -57.6, 50.1, 12.8, 0.1], [-189.6, -21.0, 50.4, 12.4, 0.2], [-84.0, -171.2, 50.6, 12.3, -0.1], [-47.1, 125.9, 50.8, 12.4, 0.2], [-149.4, -168.8, 50.7, 12.4, -0.1], [-88.6, -152.9, 50.8, 12.4, -0.1], [-144.4, -187.4, 50.4, 12.4, -0.1], [-196.9, -3.1, 45.2, 12.8, 0.1], [84.8, 141.5, 40.5, 12.4, 0.6], [79.7, 160.3, 40.8, 12.5, 0.7], [36.7, 128.6, 40.9, 12.4, 0.5], [41.3, 111.8, 40.4, 12.3, 0.4], [26.8, 165.6, 40.4, 12.5, 0.7], [-264.9, -0.8, 35.5, 12.3, 0.0], [29.1, 146.5, 36.0, 12.1, 0.5], [-36.5, -139.0, 35.9, 12.2, 0.0], [86.6, 124.0, 35.5, 12.2, 0.6], [-255.3, 20.8, 35.3, 12.5, 0.0], [157.1, -33.6, 30.5, 12.0, 0.1], [-217.9, 30.7, 25.1, 12.4, 0.1], [-163.4, 103.7, 24.8, 12.7, 0.1], [-211.6, 13.1, 24.9, 11.9, 0.0], [152.2, -15.9, 30.5, 12.0, 0.2]];
    S.forEach(function (s) {
      var x = s[0] + OX, y = s[1] + OY, l = s[2] / 2, w = s[3] / 2, z = s[4], at = function (a, b) { return [x + a * CA - b * SA, y + a * SA + b * CA]; }, o = [[-l, -w], [l, -w], [l, w], [-l, w]].map(function (p) { return at(p[0], p[1]); }), lo = z + 3.5, hi = z + 4.5, t = [lo, lo, hi, hi], d = .22, k, n = Math.max(2, Math.round(s[2] / 9)), u;
      R.asRoof(function () { R.facePoly(o.map(function (p, q) { return [p, t[q]]; }), TOP, { toward: [0, 0, 1] }); });
      R.facePoly(o.map(function (p, q) { return [p, t[q] - d]; }), BACK, { toward: [0, 0, -1] });
      for (k = 0; k < 4; k++) { var a = o[k], b = o[(k + 1) % 4], e = (k + 1) % 4; R.facePoly([[a, t[k] - d], [b, t[e] - d], [b, t[e]], [a, t[k]]], EDGE, { toward: [b[1] - a[1], a[0] - b[0], 0] }); }
      [-w / 3, w / 3].forEach(function (b) { var f = (b / w + 1) / 2 + lo + .03, g = .07; R.asRoof(function () { R.facePoly([[at(-l, b - g), f], [at(l, b - g), f], [at(l, b + g), f], [at(-l, b + g), f]], SEAM, { toward: [0, 0, 1] }); }); });
      for (k = 0; k < n; k++) { u = -l + s[2] * (k + .5) / n; var c = at(u, 0); R.box(c[0], c[1], z - .6, .3, .3, 4.4, 14.45 * Math.PI / 180, POST, POST, true); }
    });
    var res = R.finish();
    // one pinhole each: the map takes a roof away when the middle of its area lies inside; small, so that the parked cars stay
    res.masks = [[-246.8, -76.3, -244.4, -73.9], [206.8, -2.2, 209.2, -0.2], [-251.2, -57.9, -248.8, -55.5], [-256.2, -39.6, -253.8, -37.2], [-256.2, -19.5, -253.8, -17.1], [-113.9, 107.0, -111.5, 109.4], [-60.7, 161.0, -58.3, 163.4], [-119.0, 125.5, -116.6, 127.9], [-123.9, 144.0, -121.5, 146.4], [-55.5, 142.4, -53.1, 144.8], [-185.8, -40.6, -183.4, -38.2], [-181.0, -58.9, -178.6, -56.5], [-190.7, -22.2, -188.3, -19.8], [-85.1, -172.4, -82.7, -170.0], [-48.4, 124.7, -46.0, 127.1], [-150.6, -170.0, -148.2, -167.6], [-89.9, -154.1, -87.5, -151.7], [-145.5, -188.7, -143.1, -186.3], [-198.1, -4.4, -195.7, -2.0], [83.4, 140.4, 85.8, 142.8], [78.5, 159.1, 80.9, 161.5], [35.5, 127.4, 37.9, 129.8], [40.1, 110.6, 42.5, 113.0], [25.6, 164.3, 28.0, 166.7], [-265.9, -2.0, -263.5, 0.4], [27.9, 145.4, 30.3, 147.8], [-37.8, -140.2, -35.4, -137.8], [85.5, 122.8, 87.9, 125.2], [-256.4, 19.6, -254.0, 22.0], [157.8, -34.4, 160.2, -32.0], [143.0, -37.4, 145.4, -35.0], [-219.1, 29.5, -216.7, 31.9], [-164.7, 102.5, -162.3, 104.9], [-212.8, 11.9, -210.4, 14.3], [155.4, -16.1, 157.8, -13.7], [140.6, -19.5, 143.0, -17.1]].map(function (m) { return [[m[0], m[1]], [m[2], m[1]], [m[2], m[3]], [m[0], m[3]]].map(function (p) { return [p[0] + OX, p[1] + OY]; }); });
    return res;
  }
});
})();
