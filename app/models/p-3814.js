/* Nellis AFB Campus Expansion (id 3814): the honest placeholder. No layout is
   published; the detailed version is in the history (commit 497055a). Its sources (read 2026-12-22): "a 116,745-square-foot (10,846-square-meter) combined
   operations and maintenance hangar, a 39,200-square-foot reprogramming laboratory and a 40,903-square-foot
   (3,800-square-meter) simulator facility" on the base's east side
   (https://www.airandspaceforces.com/air-force-billion-dollar-campus-testing-f-47-nellis/); "New apron: 1.153 million sq
   ft, with sunshades" (https://theaviationist.com/2026/10/28/nellis-afb-f47-campus/). No layout, storeys or heights. */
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
VDMModels.define('3814', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Nellis AFB Campus Expansion',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 150,
  rot: -137,
  note: 'PLACEHOLDER, not a design: no drawing is published. Drawn at the published floor areas, each as one level (storeys ' +
    'are not published): the hangar 10,846 m2 (110 x 99 m), the laboratory 39,200 sq ft (61 x 60 m), the simulator facility ' +
    '3,800 m2 (62 x 61 m), and the new apron of 1.153 million sq ft (360 x 297 m) as flat ground. Assumed: the heights (15 m ' +
    'and 8 m, modest and abstract), the arrangement in a row behind the apron, and the place: at the record\'s point east of ' +
    'the Perimeter Road, parallel to the runways (rot -137). The sunshades on the apron are published without a size and are ' +
    'not drawn.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    vdmFlat(R, K, [[-190, -322], [170, -322], [170, -25], [-190, -25]], .12);
    vdmPlaceholder(R, K, K.rect(-40, 32, 110, 99, 0), 15, [], -137);
    vdmPlaceholder(R, K, K.rect(60, 15, 62, 61, 0), 8, [], -137);
    vdmPlaceholder(R, K, K.rect(140, 15, 61, 60, 0), 8, [], -137);
    R.site(K.rect(-5, -110, 408, 478, 0), { feather: 16, pad: false });
    return R.finish();
  }
});
})();
