/* Landmark: the outlet center beside Primm Valley Resort, Primm, 89019 (Primm Mall, earlier Prizm Outlets): one long low building.
   Sources, every figure and its error: models/notes-zip-w29-p.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - Roof: the higher north part, the pale raised block and the long raised strips after a photograph from the air of 1 November 2011 (CC BY-SA 2.0), places good to about 5 to 10 m.
   - Assumed: every height, every wall, every opening. No picture we could use shows a front. No name, no sign.
   - Nearly all of it is reported closed (one store open in May 2026): only a few openings are faintly lit. */
(function () {
'use strict';
VDMModels.define('L-primm-outlets', {
  name: 'Primm outlet center',
  category: 'Non-Tourism',
  lng: -115.388202, lat: 35.607764,
  clear: 0, rot: 0,
  note: 'The outline is open map data. The raised parts of the roof follow a photograph from the air of 1 November 2011, to about 5 to 10 meters. All heights, walls and openings are assumed and kept plain: no picture we could use shows its fronts. No name is drawn. ' +
    'Nearly all of it is reported closed, so it is almost dark.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9c8', material: { stone: '#8f8a7e', glass: '#2b343a', coat: .2, light: '#ffe2b8' } });
    var P = R.L.paint, WALL = P('#989184', .02), WALL2 = P('#a09a8d', .02), CAPL = P('#a8a295', .03), ROOF = R.L.paving('#858278', 1.6), ROOF2 = R.L.paving('#918e84', 1.6), PANE = P('#2f3538', .02), DIM = R.L.light('#ffd29a', .2), UNIT = P('#6e6f6a', .01), UNITT = P('#85847c', .01);
    var CX = -180, CY = -115, B0 = -2.6, AX = Math.atan2(-63, -29);
    function T(p) { return [p[0] - CX, p[1] - CY]; }
    function ring(a) { return K.orient(a.map(T), true); }
    function sheet(r, z, L) { R.asRoof(function () { R.cap(r, [], z, L); }); }
    function flat(r, z0, z, d, L, Rf) { var k = K.offset(r, .45); R.walls(r, z0, z, L, 0); R.band(r, k, z, z, CAPL); R.walls(k.slice().reverse(), z - d, z, L, 0); sheet(k, z - d, Rf); }
    /* our map's outline, cut in two where the photograph shows a sunlit step in the roof: the north part stands higher */
    var S = [[-86, -11.6], [-129.4, 53.7], [-163.6, 66.3], [-198.4, 42.6], [-212.4, 0], [-187.8, -8.2]],
      M = [[-187.8, -8.2], [-190.6, -16], [-202.2, -12.1], [-205.6, -20.3], [-239.8, -8.2], [-256.7, -55.2], [-238.4, -61.5], [-242.7, -75.1], [-239.8, -76.5], [-243.7, -86.7], [-247.1, -85.7], [-248.5, -89.6], [-236.9, -93.9], [-253.3, -139.9], [-246.6, -142.3], [-250, -151.1], [-255.3, -148.6], [-259.1, -159.3], [-253.3, -161.2], [-256.2, -168.5], [-244.2, -172.4], [-247.6, -180.1], [-261.1, -175.7], [-272.6, -206.2], [-282.8, -202.9], [-294.3, -232.9], [-279.9, -239.2], [-242.3, -236.7], [-223, -256.6], [-238.4, -272.6], [-215.7, -295.3], [-201.3, -279.8], [-193.5, -287.1], [-184.9, -278.9], [-171.8, -291.5], [-134.7, -254.7], [-123.6, -265.8], [-98.5, -241.6], [-102.9, -191.2], [-82.6, -131.7], [-87.4, -129.8], [-82.6, -93.4], [-75.4, -72.6], [-75.9, -36.8], [-85.5, -36.8], [-86, -11.6]];
    var H = 9, HN = 12, r = ring(M), n = ring(S);
    flat(r, B0, H, .9, WALL, ROOF); flat(n, B0, HN, .9, WALL2, ROOF2);
    // the pale raised block and the long raised strips
    function box(x, y, z0, w, d, h, rot, L, Tp) { var q = T([x, y]); R.asRoof(function () { R.box(q[0], q[1], z0, w, d, h, rot, L, Tp); }); }
    box(-180, -75, 8, 20, 20, 6, AX, WALL2, ROOF2);
    [[-178, -119, -207, -182, 9], [-149, -158, -163, -194, 9]].forEach(function (s) { box((s[0] + s[2]) / 2, (s[1] + s[3]) / 2, 8, Math.hypot(s[2] - s[0], s[3] - s[1]), s[4], 4, Math.atan2(s[3] - s[1], s[2] - s[0]), WALL2, ROOF2); });
    // plant boxes on the roofs (assumed)
    [[-130, -40, 8], [-105, -50, 8], [-155, -40, 8], [-215, -40, 8], [-232, -50, 8], [-205, -60, 8], [-125, -75, 8], [-100, -85, 8], [-150, -90, 8], [-215, -95, 8], [-125, -110, 8], [-100, -120, 8], [-150, -125, 8], [-225, -125, 8], [-205, -130, 8], [-120, -145, 8], [-170, -145, 8], [-230, -155, 8], [-120, -180, 8], [-180, -175, 8], [-225, -185, 8], [-135, -205, 8], [-180, -205, 8], [-215, -210, 8], [-250, -210, 8], [-270, -222, 8], [-115, -225, 8], [-150, -225, 8], [-190, -230, 8], [-215, -235, 8], [-125, -245, 8], [-160, -255, 8], [-190, -260, 8], [-215, -275, 8],
      [-120, 15, 11], [-140, 35, 11], [-160, 20, 11], [-180, 30, 11], [-165, 48, 11], [-190, 8, 11]].forEach(function (u, k) { var m = (k * 7) % 5 / 5; if (!K.inRing(T(u), K.offset(u[2] > 9 ? n : r, 4))) return; box(u[0], u[1], u[2] + .1, 2.8 + m * 2.2, 2.2 + (1 - m) * 1.4, 1.4 + m * .6, AX, UNIT, UNITT); });
    // plain openings along the longer walls (assumed), a few of them faintly lit
    var c = 0; [r, n].forEach(function (q) { for (var i = 0; i < q.length; i++) { var a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, m = Math.min(6, Math.floor(l / 15)), j;
      var mx = (a[0] + b[0]) / 2 + dy * 3, my = (a[1] + b[1]) / 2 - dx * 3; if (K.inRing([mx, my], r) || K.inRing([mx, my], n)) continue; if (mx + CX > -162 && my + CY > 45 || mx + CX > -128 && my + CY > 5) if (Math.abs(dx) > .9) continue;
      for (j = 0; j < m; j++) { var t = l * (j + .5) / m, w = 2.6; c++; R.walls([[a[0] + dx * (t - w) + dy * .07, a[1] + dy * (t - w) - dx * .07], [a[0] + dx * (t + w) + dy * .07, a[1] + dy * (t + w) - dx * .07]], -.8, 3.1, c % 9 === 4 ? DIM : PANE, 0, 0, true); } } });
    var res = R.finish();
    // two small boxes in the middle of the map's own blocks: they go, the ground stays as it is
    res.masks = [[-177.2, -127.1, -165.2, -114.1], [-210.3, -228.4, -199.8, -215.4]].map(function (b) { return [T([b[0], b[1]]), T([b[2], b[1]]), T([b[2], b[3]]), T([b[0], b[3]])]; });
    res.plants = [r, n];
    return res;
  }
});
})();
