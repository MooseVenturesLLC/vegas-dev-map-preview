/* The Foundry (id 3030), Non-Tourism, Under Construction. GRADE C: PLACEHOLDER. No site plan, elevation or rendering of the
   homes is published (searched 2026-12-22); the earlier model laid out about 800 townhomes, streets and amenities of its own,
   which this placeholder replaces. Picture: _photos/3030/gallery-1.jpg is only the builder's logo.
   Research (read 2026-12-22):
   - Lennar news release, 2026-10-15, "Lennar Breaks Ground on The Foundry, Expanding Opportunity for Attainable
     Homeownership in Downtown Las Vegas" (https://newsroom.lennar.com/2026-10-15-Lennar-Breaks-Ground-on-The-Foundry,-Expanding-Opportunity-for-Attainable-Homeownership-in-Downtown-Las-Vegas):
     "more than 1,000 townhomes and single-family detached homes", "Spanning approximately 70 acres", "former Grant Sawyer
     Building and Cashman Center sites", "near Las Vegas Boulevard and East Washington Avenue", "modern designs and open
     floorplans", "Vertical construction is expected to begin in October 2027"; amenities: swimming pools, outdoor barbecue
     kitchens and picnic areas, walking paths, shade structures, a dog park, a fitness course, a multi-use play field, a
     children's play area, "amphitheater-style seating". No site plan or rendering in the release.
   - City of Las Vegas residential housing applications list, 2025-12-01 (files.lasvegasnevada.gov): case 25-0383 "Cashman",
     "Southeast corner of Washington Avenue and Las Vegas Boulevard", APN 139-26-301-004.
   - A real-estate blog summarising the city staff report (nevadarealestategroup.com, read 2026-12-22; secondary): 781 lots
     on 50.54 gross acres on the Cashman site, approved by the City Council on 2026-01-21; a 2.64-acre corner on Las Vegas
     Boulevard kept for future commercial use; 290 lots on the Grant Sawyer site across Washington Avenue. */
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
VDMModels.define('3030', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'The Foundry',
  archetype: 'placeholder',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'PLACEHOLDER, not a design: no site plan, elevation or rendering of the homes is published. The land is the Cashman ' +
    'Center site, traced from the map data between East Washington Avenue, Las Vegas Boulevard North, North Maryland ' +
    'Parkway and the houses on the east, about 50 acres (781 lots on 50.54 acres in the city\'s approval, as a real-estate ' +
    'summary of the staff report gives it); the dashed outline is that parcel, and the map\'s Cashman Field and Cashman ' +
    'Center buildings are cleared inside it. The builder says townhomes and single-family homes, more than 1,000 across ' +
    'both sites, with pools, play field, amphitheatre-style seating and other amenities; no building size, storey count or ' +
    'layout is published, so the block is only a modest abstract mass (110 x 70 m, 9 m high) in the middle of the land, not ' +
    'a size of the homes. The 290 lots on the Grant Sawyer site across Washington Avenue are not drawn here. When the city ' +
    'or the builder publishes the plan, the real model replaces this.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    /* the Cashman parcel (map data, local metres): Washington Avenue on the north, Las Vegas Boulevard to the west, the
       curve of Maryland Parkway on the south, the houses of the next block on the east */
    var SITE = [[-208, 224], [292, 224], [292, -91], [68, -100], [-2, -126], [-32, -170], [-300, -170], [-300, -30], [-221, -30]];
    vdmPlaceholder(R, K, K.rect(20, 50, 110, 70, 0), 9, [], 0);
    R.site(K.orient(SITE, true), { pad: false });
    var r = R.finish();
    r.masks = [SITE];
    return r;
  }
});
})();
