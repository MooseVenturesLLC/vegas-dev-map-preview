/* Station Casinos Skye Canyon (id 2076), Tourism, Planned. GRADE C: PLACEHOLDER. No filing, site plan, rendering or size of
   this resort is published (searched 2026-12-18 and 2026-12-22); the earlier model drew the company's Inspirada design as a
   stand-in, which this placeholder replaces.
   Picture: _photos/2076/hero.jpg (the record's picture, the company's red script name only).
   Research (read 2026-12-18 and 2026-12-22): about 40 acres bought in 2018 at Kyle Canyon Road and U.S. 95 (AP, 2018-11-25,
   https://m.washingtontimes.com/news/2018/nov/25/station-casinos-scoops-up-more-land-in-fast-growin/ , search summary), later
   "47 acres in Skye Canyon" in a securities filing and "a 48-acre plot within Skye Canyon in the far northwest end of the
   valley" (https://thenevadaindependent.com/article/durango-casino-heralds-a-new-red-rock-resorts-growth-spurt); a 2022
   report: projects in Skye Canyon and Inspirada "will likely begin smaller than its Durango project, by about 50 to 75
   percent" (search summary of the Review-Journal; that site refuses our reader). That gives no building size. */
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
VDMModels.define('2076', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Station Casinos Skye Canyon',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 110,
  rot: 47,
  offset: [3, 80],
  note: 'PLACEHOLDER, not a design: nothing of this resort is published beyond its land, about 47 acres in Skye Canyon ' +
    'between U.S. 95 and the curving street to the south (the open land the map point stands in; the outline stands 3 m ' +
    'east and 80 m north of the point, turned 47 degrees to lie square to the highway, clear of the street). The outline ' +
    'marks part of that land (about 23 acres; the parcel\'s exact edges were not traced). No building size is published, ' +
    'so the block is only a modest abstract mass (90 x 70 m, 12 m high) in the middle of the land, not a size of the ' +
    'resort. When the company files a plan, the real model replaces this.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    vdmPlaceholder(R, K, K.rect(-25, 5, 90, 70, 0), 12, [], 47);
    R.site(K.rect(-25, 5, 320, 290, 0), { feather: 20 });
    return R.finish();
  }
});
})();
