/* UNLV Lee Business School Building (id 90010), Non-Tourism, Planned. PLACEHOLDER: the lot is known, the design is
   published only in renderings we did not see (notes-new-2026-12-21.md).
   Research: UNLV news, 2026-04-08: "Located at the corner of Maryland Parkway and Harmon Avenue", "130,631-square-foot",
   four storeys, a two-storey main lobby, "The university's pedestrian mall will border the building on the west", by
   Carpenter Sellers Del Gatto Architects. Press (Poets and Quants, 2026-05-11): between the Flora Dungan Humanities
   building and the Tam Alumni Center; in OpenStreetMap (2026-12-21) that is a gap of about 78 m north to south, west of
   Maryland Parkway. */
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
VDMModels.define('90010', {
  name: 'UNLV Lee Business School Building',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 45,
  rot: 0,
  offset: [-43, -65],
  note: 'PLACEHOLDER, not the design. The lot: between the Humanities building and the Tam Alumni Center, at Maryland ' +
    'Parkway and Harmon Avenue (UNLV; press); the model is centred in that gap (36.10753, -115.13815), 43 m west and 65 m ' +
    'south of the record\'s point. Size: 130,631 square feet over four storeys (UNLV) is about 3,030 square metres a ' +
    'floor, drawn as a 62 x 49 m block, 18 m tall (four teaching floors of 4.5 m), with faint lines at the floors. Assumed: ' +
    'the block square to Maryland Parkway and filling the gap evenly. When the university\'s renderings are studied, ' +
    'the real model replaces this.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    vdmPlaceholder(R, K, K.rect(0, 0, 62, 49, 0), 18, [4.5, 9, 13.5]);
    R.site(K.rect(0, 0, 74, 61, 0));
    return R.finish();
  }
});
})();
