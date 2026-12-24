/* Landmark: the two tram bridges of Primm, 89019: the white one over Highway 15 between Whiskey Pete's and Primm Valley Resort,
   and the one between Primm Valley Resort and Buffalo Bill's with its brown steel truss over East Primm Boulevard.
   Not a project: no dot, no card. The hotels are closed: nothing is lit and no tram car stands on the track.
   Sources, every figure and its error: models/notes-zip-w29.md (2026-12-23).
   - Lines: as our own map draws them (open map data), read from our page on 2026-12-23, good to about 2 m.
   - West bridge from the castle to the middle of the highway after a photograph of 24 August 2001, measured by us with a camera fitted
     to it: heights to about 1 m, columns to about 3 m along the line. Truss after a photograph of the 2010s, by scale only.
   - Assumed: the west bridge from the middle of the highway to Primm Valley Resort, the exact columns before Buffalo Bill's, and the
     low earth bank south of the truss. No column stands on a roadway.
   Heights below are the map's own; the ground at the zero point is -9.0. */
(function () {
'use strict';
VDMModels.define('L-primm-tram', {
  name: 'Primm tram bridges',
  category: 'Tourism',
  lng: -115.387416, lat: 35.609739,
  clear: 0, rot: 0,
  note: 'The two tram bridges of Primm, unlit, without a car. Lines are open map data; the white bridge as far as the middle of the highway after a photograph of 2001 (heights to about 1 m), ' +
    'the steel truss over the boulevard after one of the 2010s, by scale. Assumed: the white bridge east of the highway and the low bank south of the truss.',
  build: function (K, info) {
    var X0 = 600.9, Y0 = -195.5, BR, SO, R = K.begin(info, { color: '#e6e2d8', material: { stone: '#b5b1a6', glass: '#39393a', coat: .3, light: '#b5b1a6' } }), P = R.L.paint;
    var WHITE = P('#b9b5aa', .02), PALE = P('#aaa69b', .02), LINE = P('#6d6a63', .01), STEEL = P('#4a3626', .02), PIER = P('#54463a', .02), BANK = P('#4a3d32', .02), i;
    function Z(z) { return z + 9; }
    function T(p) { return [p[0] - X0, p[1] - Y0]; }
    // a line of points [x, y] with its length; at(s) gives place and direction
    function path(a) { var s = [0], k; for (k = 1; k < a.length; k++) s.push(s[k - 1] + Math.hypot(a[k][0] - a[k - 1][0], a[k][1] - a[k - 1][1]));
      var f = function (d) { var j = 0; while (j < a.length - 2 && s[j + 1] <= d) j++; var l = s[j + 1] - s[j], t = (d - s[j]) / l, x = (a[j + 1][0] - a[j][0]) / l, y = (a[j + 1][1] - a[j][1]) / l, p = T([a[j][0] + (a[j + 1][0] - a[j][0]) * t, a[j][1] + (a[j + 1][1] - a[j][1]) * t]); return { p: p, x: x, y: y, r: Math.atan2(y, x) }; }; f.s = s; f.L = s[s.length - 1]; return f; }
    // two points more between every pair, so that the line bends as smoothly as the map draws it
    function smooth(a) { var o = [], k, m; for (k = 0; k + 1 < a.length; k++) { var p0 = a[Math.max(0, k - 1)], p1 = a[k], p2 = a[k + 1], p3 = a[Math.min(a.length - 1, k + 2)];
      for (m = 0; m < 3; m++) { var t = m / 3; o.push([0, 1].map(function (i) { return .5 * (2 * p1[i] + (p2[i] - p0[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * t * t * t); })); } } o.push(a[a.length - 1]); return o; }
    function lerp(t, s) { var j = 0; while (j < t.length - 2 && t[j + 1][0] <= s) j++; var a = t[j], b = t[j + 1], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a.slice(1).map(function (v, q) { return v + (b[q + 1] - v) * k; }); }
    function face(p, L, to) { R.facePoly(p, L, { toward: to }); }
    // a beam along a line: cuts at the given lengths, prof gives top and depth, w half the width; g: a groove along both sides
    function beam(f, cuts, prof, w, L, g) { var c = cuts.map(function (s) { var a = f(Math.max(0, s - .05)), b = f(Math.min(f.L, s + .05)), x = a.x + b.x, y = a.y + b.y, l = Math.hypot(x, y), h = lerp(prof, s), o = f(s); return { p: o.p, n: [-y / l, x / l], t: Z(h[0]), b: Z(h[0] - h[1]) }; }), k, sd;
      function q(e, d) { return [e.p[0] + e.n[0] * d, e.p[1] + e.n[1] * d]; }
      for (k = 0; k + 1 < c.length; k++) { var a = c[k], b = c[k + 1]; R.asRoof(function () { face([[q(a, w), a.t], [q(a, -w), a.t], [q(b, -w), b.t], [q(b, w), b.t]], L, [0, 0, 1]); }); face([[q(a, w), a.b], [q(a, -w), a.b], [q(b, -w), b.b], [q(b, w), b.b]], PALE, [0, 0, -1]);
        for (sd = -1; sd < 2; sd += 2) { var n = [a.n[0] * sd, a.n[1] * sd, 0]; face([[q(a, w * sd), a.b], [q(b, w * sd), b.b], [q(b, w * sd), b.t], [q(a, w * sd), a.t]], L, n); if (g) face([[q(a, (w + .04) * sd), a.t - .8], [q(b, (w + .04) * sd), b.t - .8], [q(b, (w + .04) * sd), b.t - .66], [q(a, (w + .04) * sd), a.t - .66]], LINE, n); } }
      [[c[0], -1, 0], [c[c.length - 1], 1, f.L]].forEach(function (e) { var o = f(e[2]), v = e[0]; face([[q(v, w), v.b], [q(v, -w), v.b], [q(v, -w), v.t], [q(v, w), v.t]], L, [o.x * e[1], o.y * e[1], 0]); }); }
    function steps(L, d, more) { var o = [0], s; for (s = d; s < L - d / 2 && o.length < 60; s += d) o.push(s); o.push(L); (more || []).forEach(function (m) { if (!o.some(function (v) { return Math.abs(v - m) < 1; })) o.push(m); }); return o.sort(function (a, b) { return a - b; }); }

    /* the white bridge over the highway */
    var W = path(smooth([[193.7, -34.7], [240.6, -69.3], [291, -109], [337.9, -142.1], [384.7, -165.2], [420.7, -182.5], [456.8, -199.8], [500, -212], [536.1, -216.4], [572.1, -212], [600.9, -195.5]]));
    var WP = [[0, -3.5, .9], [42, -.95, .9], [83, 1.15, .9], [95, 1.75, 1.6], [104, 2.05, 2.7], [126, 1.95, 2.7], [167, 1.35, 2.5], [207, 1.1, 2.4], [430, 1.1, 2.4], [W.L, 1.1, 2.4]];
    beam(W, steps(W.L, 500, W.s.slice(1, -1).concat([83, 95, 104])), WP, 1.2, WHITE, true);
    // columns: broad across the track, thin along it. The first seven stand in the photograph of 2001, the last five are assumed
    [18, 35, 53, 73, 94, 127, 202, 266.5, 312, 347, 382, 413].forEach(function (s) { var o = W(s), h = lerp(WP, s), t = Z(h[0] - h[1]); R.box(o.p[0], o.p[1], -1, 1, 1.8, t + 1.05, o.r, WHITE); });

    /* the line to Buffalo Bill's: a thin white deck on columns, the truss over the boulevard, a low bank */
    var N = path(smooth([[794, 255], [794, 211.7], [795.5, 168.5], [809.7, 123]])), n = Math.floor(N.L / 10); beam(N, steps(N.L, 500, N.s.slice(1, -1)), [[0, -2.6, .7], [N.L, -2.6, .7]], 1.6, WHITE);
    for (i = 0; i <= n; i++) { var o = N(2 + i * (N.L - 4) / n); R.box(o.p[0], o.p[1], -1, .7, .7, Z(-3.8) + 1, o.r, WHITE); R.box(o.p[0], o.p[1], Z(-3.8), .7, 3, .55, o.r, WHITE); }
    (function () { var A = [809.7, 123], C = [830.2, 73.3], f = BR = path([A, C]), l = f.L, q = l / 5, zb = -3.1, zt = 2.3, k;
      beam(f, [0, l], [[0, -2.6, .5], [l, -2.6, .5]], 1.5, STEEL);
      function at(s, d, z) { var o = f(s); return [o.p[0] - o.y * d, o.p[1] + o.x * d, Z(z)]; }
      [-1.75, 1.75].forEach(function (d) { R.member(at(0, d, zb), at(l, d, zb), .35, .45, STEEL); R.member(at(q / 2, d, zt), at(l - q / 2, d, zt), .35, .4, STEEL);
        for (k = 0; k < 5; k++) { R.member(at(k * q, d, zb), at((k + .5) * q, d, zt), .28, .3, STEEL); R.member(at((k + .5) * q, d, zt), at((k + 1) * q, d, zb), .28, .3, STEEL); R.member(at((k + .5) * q, d, zb), at((k + .5) * q, d, zt), .2, .2, STEEL); if (k) R.member(at(k * q, d, zb), at(k * q, d, zt), .2, .2, STEEL); } });
      for (k = 1; k < 10; k++) R.member(at(k * q / 2, -1.75, zt), at(k * q / 2, 1.75, zt), .2, .2, STEEL);
      // the pier in the middle of the road, and one at either end
      [[l * .4, 1.3], [.6, 1.2], [l - .6, 1.2]].forEach(function (s) { var o = f(s[0]); R.box(o.p[0], o.p[1], -1, s[1], 3.4, Z(zb - .2) + 1, o.r, PIER); }); })();
    (function () { var f = SO = path(smooth([[830.2, 73.3], [842.3, 46], [851.7, 2.7], [845.9, -36.9], [817.1, -65.7], [791.9, -87.4]])), top = [[0, -2.6], [30, -5.2], [60, -6.3], [f.L, -6.6]], cuts = f.s, k, sd;
      beam(f, cuts, top.map(function (t) { return [t[0], t[1], .5]; }), 1.5, WHITE);
      // the bank under it, sloping out to both sides
      for (k = 0; k + 1 < cuts.length; k++) { var e = [cuts[k], cuts[k + 1]].map(function (s) { var a = f(Math.max(0, s - .05)), b = f(Math.min(f.L, s + .05)), x = a.x + b.x, y = a.y + b.y, l = Math.hypot(x, y), t = Z(lerp(top, s)[0] - .35); return { p: f(s).p, n: [-y / l, x / l], t: t, w: 2.4 + 1.5 * Math.max(.4, t - 1.2) }; });
        var q = function (v, d) { return [v.p[0] + v.n[0] * d, v.p[1] + v.n[1] * d]; };
        R.asRoof(function () { face([[q(e[0], 2.4), e[0].t], [q(e[0], -2.4), e[0].t], [q(e[1], -2.4), e[1].t], [q(e[1], 2.4), e[1].t]], BANK, [0, 0, 1]); for (sd = -1; sd < 2; sd += 2) face([[q(e[0], 2.4 * sd), e[0].t], [q(e[1], 2.4 * sd), e[1].t], [q(e[1], e[1].w * sd), -.3], [q(e[0], e[0].w * sd), -.3]], BANK, [e[0].n[0] * sd, e[0].n[1] * sd, 1]); }); } })();
    // no palm on the track: a strip along both lines; the map's own thin line stays, it is no building
    function lane(f) { var a = [], b = [], m = Math.ceil(f.L / 25), o; for (i = 0; i <= m; i++) { o = f(f.L * i / m); a.push([o.p[0] - o.y * 2.6, o.p[1] + o.x * 2.6]); b.unshift([o.p[0] + o.y * 2.6, o.p[1] - o.x * 2.6]); } return K.orient(a.concat(b), true); }
    var res = R.finish(); res.masks = []; res.plants = [lane(W), lane(N), lane(BR), lane(SO)];
    return res;
  }
});
})();
