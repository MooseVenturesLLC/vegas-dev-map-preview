/* Southern Nevada Forensic Facility (id 90006), Non-Tourism, Under Construction. PLACEHOLDER: the parcels are known, the
   design is not published in a form we could read (notes-new-2026-12-21.md).
   Research: the Governor's office, 2026-06-04: a four-story, 327,000 square foot, 298-bed hospital. The State Public Works
   Division's own geotechnical report for the project (updated 2025-08-19): "The site is located in the southwest corner
   of Charleston Boulevard and Jones Boulevard", the building site is parcels 163-02-601-007 and 163-02-502-001, "a
   four-story steel framed structure with a footprint of approximately 82,332 square feet", and its seismic test line
   on parcel 163-02-601-007 runs from 36.15544, -115.22680 to 36.15481, -115.22678. The architect (KGA) describes
   "branching wings" and an organic footprint in words; its drawings were not seen. */
(function () {
/* THE PLACEHOLDER (one kind for the whole map; the same code in p-90003.js, p-90006.js, p-90010.js): a clean massing in a
   quiet blue-grey glass tone, matte; the faces the low western sun reaches and the faces in shade take different
   albedos so that, after the scene's sky light and sun, every face reads about the same tone (one even box, not two-tone);
   faint floor lines at the storey heights the record supports; a thin line of light in the category colour round the
   roof edge; the dashed site outline. No facade, windows or signs: it does not pretend to be the design. */
function vdmPlaceholder(R, K, ring, H, floors) {
  var sun = [-.92, .38];                                   // toward the low sun, west-north-west (x east, y north)
  var lineL = R.L.mat('#4c5866', .002), n = ring.length, i, j;
  for (i = 0; i < n; i++) {
    var a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    var lit = nx * sun[0] + ny * sun[1];                   // > 0: a face the sun reaches
    var alb = lit > .2 ? '#62758a' : (lit > -.2 ? '#6e7c8c' : '#83878c');
    R.walls([a, b], 0, H, R.L.mat(alb, .002), 0, 0, true);
    for (j = 0; j < floors.length; j++) {                  // faint floor lines, a hair proud of the wall
      var o = .06; R.member([a[0] + nx * o, a[1] + ny * o, floors[j]], [b[0] + nx * o, b[1] + ny * o, floors[j]], .08, .12, lineL);
    }
    R.member([a[0], a[1], H], [b[0], b[1], H], .45, .45, R.L.light(R.cat, 1.4));   // the roof edge
  }
  R.cap(ring, [], H, R.L.mat('#7a8692', .002));
}
VDMModels.define('90006', {
  name: 'Southern Nevada Forensic Facility',
  archetype: 'placeholder',
  status: 'Under Construction',
  clear: 70,
  rot: 0,
  offset: [0, 0],                       // the list's point was moved onto the site on 2026-12-21 (change log M-001); before that this was [88, 264]
  note: 'PLACEHOLDER, not the design. The model stands where the state\'s own geotechnical report puts its test line on the ' +
    'building\'s parcel (36.1551, -115.2268); the list\'s map point was moved there on 2026-12-21 (it had been about ' +
    '270 m to the south-west). Size from the same report: a footprint of about 82,332 square feet (7,650 square ' +
    'metres), four storeys; drawn as one 102 x 75 m block, 19 m tall (four hospital floors of about 4.75 m), with faint ' +
    'lines at the floors. Assumed: the block centred on the test line and square to the street grid. The architect\'s ' +
    'branching wings are not drawn because their plan could not be read; when it can, the real model replaces this.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    vdmPlaceholder(R, K, K.rect(0, 0, 102, 75, 0), 19, [4.75, 9.5, 14.25]);
    R.site(K.rect(0, 0, 118, 91, 0));
    return R.finish();
  }
});
})();
