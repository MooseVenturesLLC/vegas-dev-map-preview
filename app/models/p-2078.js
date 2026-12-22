/* Station Casinos Town Center (id 2078), Tourism, Planned. GRADE C: PLACEHOLDER. No filing, site plan, rendering or size of
   this resort is published (searches of county records, news and the company's pages, 2026-12-18 and 2026-12-22); the
   earlier model drew the company's Durango resort as a stand-in, which this placeholder replaces.
   Picture: _photos/2078/hero.jpg (the record's picture, the company's red script name only).
   Research (read 2026-12-18 and 2026-12-22): the company holds "A 58-acre parcel at the intersection of Flamingo Road and
   Town Center Drive in Summerlin" that is "designated for a hotel-casino" (The Nevada Independent,
   https://thenevadaindependent.com/article/durango-casino-heralds-a-new-red-rock-resorts-growth-spurt); the parent company
   shares plans only when they are complete (casinos.com, August 2026, https://www.casinos.com/us/news/red-rock-resorts-reinvests-record-revenue-into-las-vegas-casinos);
   on its call of 3 November 2026 management named Inspirada and Cactus, not Town Center, as candidates for the next build
   (search summaries of the Q3 2026 transcripts, https://www.fool.com/earnings/call-transcripts/2026/11/04/red-rock-resorts-rrr-q3-2026-earnings-call-transcript/). */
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
VDMModels.define('2078', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Station Casinos Town Center',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 150,
  rot: 0,
  offset: [-200, 225],
  note: 'PLACEHOLDER, not a design: nothing of this resort is published beyond its 58 acre parcel at Flamingo Road and Town ' +
    'Center Drive, "designated for a hotel-casino". The map point is the parcel\'s south-east corner at the junction; the ' +
    'dashed outline is the parcel as the street data bounds it (its centre about 200 m west and 225 m north of the point). ' +
    'No building size is published, so the block is only a modest abstract mass (90 x 70 m, 12 m high) in the middle of ' +
    'the parcel, not a size or place of the resort. When the company files a plan, the real model replaces this.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    vdmPlaceholder(R, K, K.rect(0, 20, 90, 70, 0), 12, [], 0);
    R.site([[222, -207], [0, -183], [-220, -113], [-270, -25], [-100, 75], [0, 105], [100, 245], [252, 245]], { feather: 20 });
    return R.finish();
  }
});
})();
