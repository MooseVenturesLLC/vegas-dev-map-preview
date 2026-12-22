/* Boulder City Municipal Airport Improvements (id 3049): the honest placeholder. No layout is
   published; the detailed version is in the history (commit 497055a). Its sources (read 2026-12-22): "170 hangars and a clubhouse" on the 41-acre "Northwest
   Land Development Area" (Boulder City Review, 2025-06-26); a 36-acre lease on the north side, hangars "from 40ft in width
   ... up to 100ft in width", a clubhouse (Business Air News, 2026-08-31; AIN, 2026-08-26); the area from the airport master
   plan's Exhibit 5A. No layout, unit depth or height of the north complex is published. */
(function () {
/* THE PLACEHOLDER (one kind for the whole map; the same code as p-3231.js and p-90006.js, with one addition: rotDeg, the
   model's own rot, so the faces toward the low sun are found in true map directions): a clean massing in a quiet
   blue-grey tone, matte; faint lines at the heights the record supports; a thin line of light in the category colour round
   the roof edge; the dashed site outline. No facade, windows or signs: it does not pretend to be the design. */
function vdmPlaceholder(R, K, ring, H, floors, rotDeg) {
  var ra = -(rotDeg || 0) * Math.PI / 180, sun = [-.92 * Math.cos(ra) - .38 * Math.sin(ra), -.92 * Math.sin(ra) + .38 * Math.cos(ra)];
  var lineL = R.L.mat('#4c5866', .002), n = ring.length, i, j;
  for (i = 0; i < n; i++) {
    var a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    var lit = nx * sun[0] + ny * sun[1];
    var alb = lit > .2 ? '#62758a' : (lit > -.2 ? '#6e7c8c' : '#83878c');
    R.walls([a, b], 0, H, R.L.mat(alb, .002), 0, 0, true);
    for (j = 0; j < floors.length; j++) { var o = .06; R.member([a[0] + nx * o, a[1] + ny * o, floors[j]], [b[0] + nx * o, b[1] + ny * o, floors[j]], .08, .12, lineL); }
    R.member([a[0], a[1], H], [b[0], b[1], H], .45, .45, R.L.light(R.cat, 1.4));
  }
  R.cap(ring, [], H, R.L.mat('#7a8692', .002));
}
/* flat ground the project paves or fills (an apron, a yard, a module field), in a darker shade of the same quiet tone, with the category
   light round its edge; and a mast at a published height (a power line structure), in the same tone */
function vdmFlat(R, K, ring, h) {
  R.pad(ring, { color: '#3c434c', feather: 3, alpha: .9 });                 // lies on the ground, whatever its slope
  for (var i = 0; i < ring.length; i++) { var a = ring[i], b = ring[(i + 1) % ring.length]; R.member([a[0], a[1], h], [b[0], b[1], h], .35, .35, R.L.light(R.cat, 1.2)); }
}
function vdmMast(R, x, y, h) {
  R.member([x, y, 0], [x, y, h], 1.4, 1.4, R.L.mat('#6e7c8c', .002));
  R.member([x, y, h], [x, y, h + .5], 1.6, 1.6, R.L.light(R.cat, 1.4));
}
VDMModels.define('3049', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Boulder City Municipal Airport Improvements',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 0,
  rot: 0,
  offset: [-560, 330],
  note: 'PLACEHOLDER, not a design: the hangar complex\'s layout is not published. The outline is the master plan\'s north ' +
    'development area (Exhibit 5A), between taxiway B and the golf course, north-west of the terminal, where the 2026 lease ' +
    'is reported. Published: about 170 hangars from 40 to 100 ft wide and an owners\' clubhouse; no depth, height or ' +
    'arrangement, so the block is only a modest abstract mass (60 x 160 m, 8 m high) in the west part of the area, not the size ' +
    'of the complex. The terminal and the existing hangars are not touched.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    var O = [-560, 330];
    function P(x, y) { return [x - O[0], y - O[1]]; }
    var area = [[-612, 644], [-430, 665], [-430, 410], [-324, 379], [-324, 162], [-460, 162], [-359, -131], [-511, -131], [-814, 425]];
    var c = P(-710, 410);                                    // the west part of the area, clear of the runway
    vdmPlaceholder(R, K, K.rect(c[0], c[1], 60, 160, 0), 8, [], 0);
    R.site(K.orient(area.map(function (q) { return P(q[0], q[1]); }), true), { feather: 20, pad: false });
    return R.finish();
  }
});
})();
