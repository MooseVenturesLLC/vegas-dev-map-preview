/* Casara at West Henderson (id 90004), Non-Tourism, Planned. GRADE C: PLACEHOLDER. No site plan, elevation or rendering is
   published (searched 2026-12-22); the earlier model drew sixteen walk-up buildings of its own, which this placeholder
   replaces.
   Sources (read 2026-12-22):
   - Federal Register, 2026-03-24 (govinfo.gov, FR-2026-03-24, 2026-05669), notice of realty action for the "West Henderson
     Affordable Housing Apartments": T. 23 S., R. 61 E., parts of sections 16 and 17, "18.59 acres".
   - Clark County's own survey grid (maps.clarkcountynv.gov, CompPlanning/clarktrs_qq_p) places those aliquot parts in the
     north-east of section 17 and the west edge of section 16; the Assessor's parcel 191-17-501-014 (17.95 acres, Assessor/
     Layers) has exactly that stepped outline, east of Las Vegas Boulevard and south of Larson Lane: the site (my inference
     from the match; no source names the parcel number).
   - KTNV (2026, no date on page): 390 affordable units of one to three bedrooms, Ovation, applications from mid 2028;
     OpenStreetMap marks the area "Casara at West Henderson", operator Ovation Development, under construction from
     2026-10-30. The Review-Journal article on the project refused our reader (HTTP 403); Henderson's agenda system
     (Legistar) refused it too. */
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
VDMModels.define('90004', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Casara at West Henderson',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 20,
  rot: 0,
  offset: [60, -250],
  note: 'PLACEHOLDER, not a design: none is public yet. The land is the county parcel whose stepped outline matches the ' +
    'federal sale\'s 18.59 acres east of Las Vegas Boulevard and south of Larson Lane (the dashed outline). Published: 390 ' +
    'affordable homes of one to three bedrooms. No building size, storey count or layout is published, so the block is ' +
    'only a modest abstract mass (110 x 70 m, 10 m high) in the middle of the land, not a size of the buildings. When the ' +
    'developer or the City of Henderson publishes the plan, the real model replaces this.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    var OX = 60, OY = -250;
    function P(x, y) { return [x - OX, y - OY]; }
    var site = K.orient([[103, -149], [153, -147], [153, -173], [178, -172], [178, -198], [203, -196], [201, -351], [175, -353], [175, -379], [150, -381],
      [150, -406], [-78, -404], [-75, -225], [-60, -198], [-41, -162], [-28, -139], [-14, -111], [4, -70], [28, -70], [28, -96], [78, -97], [78, -122], [103, -123]].map(function (q) { return P(q[0], q[1]); }), true);
    var c = P(60, -270);
    vdmPlaceholder(R, K, K.rect(c[0], c[1], 110, 70, 0), 10, [], 0);
    R.site(site);
    return R.finish();
  }
});
})();
