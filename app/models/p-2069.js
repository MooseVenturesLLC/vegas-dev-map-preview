/* Las Vegas Boulevard Project (id 2069), Transportation, Under Construction. Picture: _photos/2069/gallery-1.jpg (a map of
   the work phases along the Boulevard from I-215 to Sahara Avenue). Research (2026-12-22, saved in _photos/2069/research/):
   - Clark County Public Works, "Notice of Road Construction, Las Vegas Blvd, Russell Rd to Tropicana Ave (Phase C&D)"
     (lvblvnoticeenglish.pdf on clarkcountynv.gov, read 2026-12-22): construction began Monday, June 16, 2025, a two year job
     that "involves the installation of a replacement waterline for the Las Vegas Valley Water District along Las Vegas
     Boulevard between Russell Road and Tropicana Avenue"; the $60 million project "includes roadway resurfacing, traffic
     signal modifications, street lighting and smart poles, power upgrades, and bollard installation".
   - Clark County Public Works, "Las Vegas Boulevard Cross Section" for Phase C&D (las-vegas-blvd-ph-c-and-d-cross-section.pdf,
     read 2026-12-22): a 187 ft right of way, four travel lanes each way (11 ft, 11 ft, 11 ft and a 14 ft kerb lane), 2 ft
     curb and gutter, sidewalks of varying width, a raised median with landscaping of varying width carrying twin-arm
     street lights on green poles.
   - Clark County project page "Las Vegas Blvd Phase C & D" (read 2026-12-22): Russell Road to Tropicana Avenue. */
VDMModels.define('2069', {
  name: 'Las Vegas Boulevard Project',
  archetype: 'road improvements (boulevard corridor)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  offset: [4, -814],                // the middle of the Phase C&D stretch on the Boulevard (the list's point is at the Boulevard and Tropicana since 2026-12-22)
  note: 'GRADE A (the county\'s own cross-section and notice). The work now under way is Phase C&D, Las Vegas Boulevard from ' +
    'Russell Road to Tropicana Avenue (Clark County notice and project page): a replacement waterline under the road, ' +
    'resurfacing, signal changes, street lighting and smart poles, power and bollards. The finished street is what the ' +
    'county\'s cross-section shows: four lanes each way, a raised landscaped median with twin-arm lights on green poles. ' +
    'The Guide\'s Strip already draws this stretch of the Boulevard (lanes, the planted median with its palms, lamps), so ' +
    'the model adds only what the county names as new and that shows from above: the twin-arm green median lights every ' +
    '40 m and the line of steel bollards along both kerbs, on the real line of the Boulevard (the Guide\'s street data: ' +
    'carriageway centres about 25 m apart, almost due north to south), and the outline of the 1.6 km stretch. Placed by ' +
    'offset [4, -814] on the middle of the stretch, between Luxor and Mandalay Bay: the list\'s map point is at the north end, the crossing of the ' +
    'Boulevard and Tropicana Avenue (moved there 2026-12-22 from the I-15 interchange). Assumed: the pole spacing, the bollard spacing (3.5 m), the bollards just ' +
    'behind the kerb; the smart poles are not drawn (no published picture).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc' });
    var PI = Math.PI;
    // the Boulevard's centre line, Tropicana (north end) to Russell (south end), local metres (Guide street data)
    var C = [[-3, 815], [-1.5, 400], [0, -20], [1.5, -420], [3, -812]];
    var half = 19.7;                                                          // centre to kerb: half the median plus 47 ft of lanes
    var Lpole = R.L.paint('#2e5236', .03), Lhead = R.L.light('#fff1dc', 1.8), Lbol = R.L.paint('#4a4640', .03);

    /* twin-arm lights on green poles down the middle of the median (cross-section) */
    R.along(C, 40, { start: 14 }).forEach(function (p) {
      var nx = -Math.sin(p.rot), ny = Math.cos(p.rot), H = 11;
      R.cyl(p.x, p.y, .2, .3, H, 8, Lpole);
      [-1, 1].forEach(function (sd) { var ax = p.x + nx * sd * 3.2, ay = p.y + ny * sd * 3.2;
        R.member([p.x, p.y, H - .4], [ax, ay, H + .2], .16, .16, Lpole);
        R.box(ax, ay, H - .05, 1.3, .55, .22, p.rot, Lhead, Lpole);
        R.glow(p.x + nx * sd * 7, p.y + ny * sd * 7, .2, 9, 7, p.rot, '#ffe8c8', .06); });
    });

    /* steel bollards a little behind both kerbs (the notice's bollard installation) */
    [-1, 1].forEach(function (sd) { R.along(R.sidePts(C, sd * (half + .9)), 3.5, { start: 0 }).forEach(function (p) {
      R.box(p.x, p.y, 0, .3, .3, 1.05, p.rot, Lbol, R.L.paint('#5a5650', .03)); }); });

    /* the outline of the stretch: the 187 ft right of way */
    var band = K.orient(K.clean(R.sidePts(C, 29).concat(R.sidePts(C, -29).reverse())), true);
    R.site(band, { pad: false, halo: .06 });
    return R.finish();
  }
});
