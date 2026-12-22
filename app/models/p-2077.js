/* Station Casinos Cactus (id 2077), Tourism, Planned. GRADE C: PLACEHOLDER. No filing, site plan, rendering or size of this
   resort is published (searched 2026-12-18 and 2026-12-22); the earlier model drew the company's Durango resort as a
   stand-in, which this placeholder replaces.
   Pictures: _photos/2077/hero.jpg (the company's wordmark), _photos/2077/gallery-1.jpg (a 2022 newspaper map of the land,
   credited to county property records).
   Research (read 2026-12-18 and 2026-12-22): the company bought "about 126 acres at the southwest corner of Las Vegas
   Boulevard and Cactus Avenue" for $172.4 million in 2022 and sold its older parcel across Cactus to a hospital chain
   (search summaries of the Review-Journal, https://develop.reviewjournal.com/business/casinos-gaming/station-casinos-buys-126-acres-south-of-strip-2372120 ;
   that site refuses our reader); on the call of 3 November 2026 management described it as "the first thing you see coming
   in towards the Las Vegas Strip on I-15" and said Cactus Avenue "captures a tremendous catchment of the local market" with
   visibility to drive-in visitors, without choosing the next project (Q3 2026 transcript, search summaries,
   https://www.fool.com/earnings/call-transcripts/2026/11/04/red-rock-resorts-rrr-q3-2026-earnings-call-transcript/); its Q2
   2026 materials place the site near the planned Brightline West terminal and a future HCA hospital (search summary of
   https://za.investing.com/news/company-news/red-rock-q2-2026-slides-locals-gaming-growth-outpaces-strip-93CH-4407017). The
   parent company shares plans only when they are complete (casinos.com, August 2026). */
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
VDMModels.define('2077', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Station Casinos Cactus',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 140,
  rot: 0,
  offset: [0, 0],
  note: 'PLACEHOLDER, not a design: nothing of this resort is published beyond its land, the 126 acres at the south-west ' +
    'corner of Las Vegas Boulevard and Cactus Avenue between the boulevard and Interstate 15 (map data: the boulevard 310 m ' +
    'east and Cactus 300 m north of the map point; the south edge about 800 m south of Cactus, from the newspaper\'s land ' +
    'map); the dashed outline is that land. No building size is published, so the block is only a modest abstract mass ' +
    '(90 x 70 m, 12 m high) at the map point, not a size or place of the resort. When the company files a plan, the real ' +
    'model replaces this.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    vdmPlaceholder(R, K, K.rect(0, 0, 90, 70, 0), 12, [], 0);
    R.site([[-385, -500], [300, -500], [300, 285], [-385, 285]], { feather: 26 });
    return R.finish();
  }
});
})();
