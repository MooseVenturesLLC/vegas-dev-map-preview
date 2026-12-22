/* Recreational Hockey Facility (id 3231), Non-Tourism, Planned. GRADE C: PLACEHOLDER. No design exists in public: the city's
   request for proposals closed on 2026-12-17 and no developer, plan or picture has been announced. Picture: _photos/3231/hero.jpg
   (the city seal only).
   Research (read 2026-12-22): the city's post of 2026-10-12, "approximately five acres of city-owned land in northwest Las
   Vegas", "The site is located at 10257 W. Deer Springs Way, adjacent to the Clark County-215", "Submissions are due by 5 p.m.
   on Dec. 17, 2026" (https://www.lasvegasnevada.gov/News/Blog/Detail/city-accepting-proposals-for-ice-hockey-facility). The
   request itself (https://files.lasvegasnevada.gov/eud/Ice-Hockey-RFP-2026.pdf): "a multi-sheet ice hockey facility and
   complementary mixed-use development"; "Deliver a multi-sheet NHL-regulation ice facility"; a Primary Development Area of
   about 10 acres made of the "Core RFP Parcel - APN 126-24-701-018" (5.15 acres, city-owned) and the "Committed Acquisition
   Parcel - APN 126-24-701-020" (5 acres, from the BLM), plus an optional 12.5-acre "Conditional Expansion Parcel - APN
   126-24-701-022"; "Provide sufficient parking". */
(function () {
/* THE PLACEHOLDER (one kind for the whole map; the same code as p-90006.js): a clean massing in a quiet blue-grey tone, matte;
   faint lines at the heights the record supports; a thin line of light in the category colour round the roof edge; the dashed
   site outline. No facade, windows or signs: it does not pretend to be the design. */
function vdmPlaceholder(R, K, ring, H, floors) {
  var sun = [-.92, .38];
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
VDMModels.define('3231', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Recreational Hockey Facility',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 60,
  rot: 0,
  offset: [0, 0],
  note: 'PLACEHOLDER, not a design: none is public (the city\'s call for proposals closed on 2026-12-17; no developer or plan ' +
    'announced). The site: the empty block between Deer Springs Way, Hualapai Way and the 215 Beltway, where the list\'s map ' +
    'point stands; the city gives 10257 W. Deer Springs Way "adjacent to the Clark County-215". Which part of the block the ' +
    '5.15-acre core parcel is could not be read (the parcel map in the request is a drawing we could not extract), so the ' +
    'block is drawn round the map point. Size: the one thing the request fixes is at least two NHL sheets (an NHL rink is 200 ' +
    'by 85 feet, 61 by 26 metres); drawn as one 76 x 72 m hall, 13 m high (assumed: two sheets side by side with their ' +
    'surrounds), with a faint line at 4.5 m; the outline is about five acres round it. When a design is chosen, the real ' +
    'model replaces this.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    vdmPlaceholder(R, K, K.rect(0, 0, 76, 72, 0), 13, [4.5]);
    R.site(K.rect(0, 0, 150, 136, 0));
    return R.finish();
  }
});
})();
