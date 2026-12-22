/* Greenlink Nevada, Las Vegas Area Portion (id 2052): the honest placeholder. No layout is
   published; the detailed version is in the history (commit 497055a). Its source: the federal Plan of Development for Greenlink West (revision 1,
   2021-07-30, blm.gov, read 2026-12-22): the Northwest Substation expansion of 17 acres with its listed equipment; the new
   Harry Allen line and the start of the Amargosa line; tangent structures "between 100 feet and 180 feet tall"; the
   substation's amplifier site at 36.334624, -115.330804. No yard plan or structure design is published. */
(function () { if (window.DevKit) { DevKit.noCrane = DevKit.noCrane || {}; DevKit.noCrane['2052'] = 1; } })();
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
VDMModels.define('2052', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Greenlink Nevada - Las Vegas Area Portion',
  archetype: 'placeholder',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  offset: [-9193, 21065],
  note: 'PLACEHOLDER, not a design: the expansion yard of the published 17 acres (drawn 280 x 245 m) as flat ground in the ' +
    'placeholder tone, round the plan\'s point for the substation (36.3346, -115.3308); the equipment the plan lists has no ' +
    'published layout and is not drawn. The two new lines are shown by two masts each at 140 ft (43 m, the middle of the ' +
    'published 100 to 180 ft), leaving east-north-east toward Harry Allen and west-north-west toward Amargosa Valley ' +
    '(directions assumed). The list\'s map point lies about 23 km to the south-east, in town.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    var W = 280, D = 245;
    vdmFlat(R, K, K.rect(0, 0, W, D, 0), .3);
    [[60, 16], [-60, 160]].forEach(function (q) { var a = q[1] * Math.PI / 180;
      for (var k = 1; k <= 2; k++) vdmMast(R, q[0] + Math.cos(a) * 330 * k, D / 2 - 30 + Math.sin(a) * 330 * k, 43); });
    R.site(K.offset(K.rect(0, 0, W, D, 0), -4), { pad: false });
    return R.finish();
  }
});
})();
