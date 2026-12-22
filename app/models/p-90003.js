/* AC Hotel and Residence Inn by Marriott Las Vegas Convention Center (id 90003), Tourism, Planned.
   Picture: app/photos/90003/hero.jpg, the developer's rendering (Mortenson news page, 2026-06-04,
   https://www.mortenson.com/news-insights/marriott-hotel-las-vegas-convention-center-construction; credit "Rendering:
   Mortenson"), seen from Paradise Road looking west: the new tower on the left, the existing SpringHill Suites tower on
   the right with its parking deck between them.
   Research (notes-new-2026-12-21.md): 2989 Paradise Road, 397 rooms, 233,330 square feet, a rooftop pool deck, PK
   Architects (developer); an "18-story project" on the SpringHill Suites' former surface car park (Las Vegas
   Review-Journal via hotel-online.com, 2026-06-10). */
VDMModels.define('90003', {
  name: 'AC Hotel and Residence Inn by Marriott Las Vegas Convention Center',
  archetype: 'hotel tower',
  status: 'Planned',
  clear: 45,
  rot: 0,
  offset: [-42, 0],
  note: 'From the developer\'s rendering (Mortenson news page, credit "Rendering: Mortenson"): a white slab of 18 storeys ' +
    'with a regular grid of square windows in blue glass. Its short end faces Paradise Road (east) and carries three ' +
    'copper-brown bands running the full height between the window bays; its long south side has a copper-brown panelled ' +
    'section beside the south-east corner and is white beyond; a copper band runs round the roof edge; above it, a glazed ' +
    'top floor on the north part of the east end and a taller white corner piece carrying the two names (the AC logo ' +
    'and Residence Inn) high on the south-east corner; a glass rail round the rooftop pool deck (developer: rooftop pool ' +
    'deck). Assumed: the footprint 56 x 24 m (the rendering shows the depth only foreshortened; 233,330 square feet over ' +
    '18 floors is about 1,200 square metres a floor), 61 m to the roof (a 5 m ground floor and 17 floors of 3.3 m), the ' +
    'corner piece 7 m higher, the glazed floor 4 m; the north and west faces, which the rendering does not show, drawn ' +
    'white like the rest; the pool on the west half of the roof. Place: on the car park south of the SpringHill Suites ' +
    'tower, 42 m west of the address point, which falls on Paradise Road itself (a street match).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff3e4', material: 'precast' });
    var PI = Math.PI, W = 56, D = 24, H = 61, x1 = W / 2, y0 = -D / 2, y1 = D / 2;
    var white = '#e4e0d8', copper = '#8e5a3e';
    var Fw = R.facade('stone', { H: H, lit: .3, albedo: white, wash: .5 });
    var Fc = R.facade('stone', { H: H, lit: .3, albedo: copper, wash: .5 });
    var Lcu = R.L.mat(copper, .01);

    /* ---- the slab: white everywhere except the copper panelled stretch of the south face by the south-east corner ---- */
    var cuW = 10;                                                     // copper section length along the south face
    R.walls([[x1, y0], [x1, y1]], 0, H, Fw, 0, 0, true);              // east end (Paradise Road)
    R.walls([[x1, y1], [-x1, y1]], 0, H, Fw, 0, 0, true);             // north
    R.walls([[-x1, y1], [-x1, y0]], 0, H, Fw, 0, 0, true);            // west
    R.walls([[-x1, y0], [x1 - cuW, y0]], 0, H, Fw, 0, 0, true);       // south, white part
    R.walls([[x1 - cuW, y0], [x1, y0]], 0, H, Fc, 0, 0, true);        // south, copper panels
    var ring = K.rect(0, 0, W, D, 0);
    R.cap(ring, [], H, R.L.roof(.4, 0));

    /* ---- the three copper bands on the east end, full height (rendering: at about .36, .62 and .87 of its width) ---- */
    [.36, .62, .87].forEach(function (f) { var y = y0 + D * f; R.box(x1 + .25, y, 0, .5, .7, H, 0, Lcu, Lcu); });

    /* ---- the copper band round the roof edge ---- */
    var n = ring.length, i;
    for (i = 0; i < n; i++) { var a = ring[i], b = ring[(i + 1) % n];
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l * .2, ny = -dx / l * .2;
      R.member([a[0] + nx, a[1] + ny, H + .1], [b[0] + nx, b[1] + ny, H + .1], .4, 1.3, Lcu); }

    /* ---- on the roof: the white corner piece with the names (south-east), the glazed top floor (north-east), the pool deck (west) ---- */
    R.box(x1 - 6, y0 + 7, H, 12, 14, 7, 0, R.facade('plain', { H: 7, albedo: white }), R.L.roof(.5, 0));
    R.box(x1 - 9.5, y1 - 5, H, 18, 9.4, 4, 0, R.facade('glass', { H: 4, lit: .5, coat: .5, albedo: '#5a7aa6' }), R.L.roof(.3, 0));
    var deck = K.rect(-8, 0, 36, D - 2, 0);
    R.deck(deck, [], H + .05, .02, '#b8b2a8');
    R.pool(K.rect(-10, -1, 18, 7, 0), H + .05);
    R.walls(K.offset(deck, .1), H, H + 1.1, R.L.glassRoof('#cfe4ee', .05), H);

    /* ---- the names high on the south-east corner, facing Paradise Road (as the rendering shows them) ---- */
    R.sign(x1 + .05, y0 + 3.2, H + 2.2, 3.4, 3.4, PI / 2, { name: 'AC', style: 'lit', k: 1.4 });
    R.sign(x1 + .05, y0 + 4.6, H - 3.4, 8, 1.8, PI / 2, { name: 'Residence Inn', style: 'painted', mixed: true, albedo: '#2a2a2c' });

    R.site(K.rect(0, 0, W + 14, D + 14, 0));
    return R.finish();
  }
});
