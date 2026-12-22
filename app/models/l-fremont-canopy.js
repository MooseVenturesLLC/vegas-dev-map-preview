/* The Fremont Street Experience: the Viva Vision canopy, the long barrel vault over the pedestrian mall on Fremont Street,
   from Main Street (the Plaza) to 4th Street. A landmark (not a project): placed by modules/landmarks.js. */
VDMModels.define('L-fremont-canopy', {
  name: 'Fremont Street Experience',
  archetype: 'landmark: barrel-vault LED canopy on columns',
  lng: -115.1440675, lat: 36.1707015,   // the middle of the canopy's own outline in OpenStreetMap (way 1428180251, building=roof)
  clear: 0,                             // nothing cleared in a circle: the casinos stand right against it (its own outline is masked instead)
  rot: -27.9,                           // the line of the mall: from the outline's ends, 27.9 degrees south of east toward 4th Street
  note: 'Size from the owner: "1,375 feet long, 90 feet wide and suspended 90 feet above Fremont Street" ' +
    '(fremontstreetexperience.com/vivatest/, the Viva Vision page, read 2026-12-21); the same owner\'s article "Everything You Need to ' +
    'Know About the Viva Vision Canopy Upgrade" (updated 2023-07-27, read 2026-12-21) gives 1,367 feet and "32 video screens on the ' +
    'columns that support the Viva Vision canopy". Built 419.1 m long, 27.4 m wide, the screen\'s crown 27.4 m above the street. ' +
    'Place and line: OpenStreetMap way 1428180251 (building=roof, layer 2, the canopy outline) and the covered pedestrian Fremont Street ' +
    'ways 14322022 and 1427207960 (read 2026-12-21): the outline is 422 m end to end and dead straight. ASSUMED (not published): the vault ' +
    'springs at 20 m (a 7.4 m rise to the crown), a 2.2 m deep space frame over the LED crates, 16 white columns in 8 pairs at the block ' +
    'corners clear of the cross streets (1st Street, Casino Center Boulevard, 3rd Street), each with two screens (the owner\'s 32), screen size ' +
    'and the light on the street below.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2bc', material: 'precast' });
    var L = 419.1, W = 27.43, APEX = 27.43, SPRING = 20.0, hw = W / 2, hl = L / 2;
    var sag = APEX - SPRING, Rv = (hw * hw + sag * sag) / (2 * sag), Hc = APEX - Rv, PHI = Math.asin(hw / Rv);   // the vault: a circular arc through both eaves and the crown
    var FRAME = 2.2;   // space frame depth over the screen (assumed)
    function arc(r, a) { return [Math.sin(a) * r, Hc + Math.cos(a) * r]; }   // a: 0 at the crown, +-PHI at the eaves -> [across (north), height]

    var white = R.L.paint('#e4e2dc', .04), steel = R.L.paint('#cfd0cf', .03);
    var crates = R.L.shell('#737980', .1, 2.4);                  // the backs of the LED crates: metal panels
    var frame = R.L.lattice('#dcdbd6', .12, 3.0);                 // the space frame on top: white tubes, open between them
    var screen = R.L.led(0, '#ffffff', 1.5);                     // the Viva Vision screen, on the underside
    var edge = R.L.light('#ffdcb0', 1.5);

    // 1. the screen: the underside of the vault, facing down onto the street, the length of the mall
    R.surface(function (s, t) { var a = -PHI + 2 * PHI * t, p = arc(Rv, a); return [-hl + L * s, p[0], p[1]]; }, 24, 18, screen, { from: [0, 0, APEX + 6] });
    // 2. the crates' backs, just over the screen (a roof for the sun pass)
    R.surface(function (s, t) { var a = -PHI + 2 * PHI * t, p = arc(Rv + 1.0, a); return [-hl + L * s, p[0], p[1]]; }, 24, 18, crates, { from: [0, 0, Hc - 4], roof: true });
    // 3. the space frame over it, in strips about 3 m wide so the lattice draws its chords, posts and diagonals
    var NS = 12;
    for (var i = 0; i < NS; i++) { (function (a0, a1) {
      R.surface(function (s, t) { var p = arc(Rv + FRAME, a0 + (a1 - a0) * t); return [-hl + L * s, p[0], p[1]]; }, 8, 1, frame, { from: [0, 0, Hc - 4] }); })(-PHI + 2 * PHI * i / NS, -PHI + 2 * PHI * (i + 1) / NS); }
    // the frame's edges close the gap to the screen along both eaves: a white edge truss, and a fine bright line where the screen ends
    [-1, 1].forEach(function (sg) {
      var e0 = arc(Rv, sg * PHI), e1 = arc(Rv + FRAME, sg * PHI);
      R.member([-hl, (e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2], [hl, (e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2], 1.1, FRAME + .6, white, true);
      R.member([-hl, e0[0] + sg * .62, e0[1] - .5], [hl, e0[0] + sg * .62, e0[1] - .5], .2, .2, edge);   // a fine lit line on the outer foot of each eave truss (assumed)
    });

    // 4. arch trusses: heavy white arches at both open ends and over every pair of columns
    var ST = [-195, -145, -85, -45, 45, 85, 145, 195];   // column lines (assumed): at block corners, clear of the cross streets at about -115, 0 and +112 m
    function archAt(x, w, d) { var n = 14; for (var k = 0; k < n; k++) {
      var p0 = arc(Rv + FRAME / 2, -PHI + 2 * PHI * k / n), p1 = arc(Rv + FRAME / 2, -PHI + 2 * PHI * (k + 1) / n);
      R.member([x, p0[0], p0[1]], [x, p1[0], p1[1]], w, d, white, k === 0 || k === n - 1); } }
    archAt(-hl + .6, 1.4, FRAME + 1.0); archAt(hl - .6, 1.4, FRAME + 1.0);
    ST.forEach(function (x) { archAt(x, 1.0, FRAME + .4); });

    // 5. the columns: 16 white steel columns in 8 pairs, each carrying two screens (one up the mall, one down it), and a knee brace to the eave
    ST.forEach(function (x) { [-1, 1].forEach(function (sg) {
      var cy = sg * (hw - .9);
      R.box(x, cy, 0, 1.5, 1.5, SPRING - .4, 0, white, steel);
      R.box(x, cy, 0, 2.3, 2.3, .9, 0, R.L.concrete(.01, '#b9b4aa'));             // footing collar at the pavement
      R.box(x, cy, SPRING - 1.2, 2.2, 2.2, 1.4, 0, steel);                          // cap under the edge truss
      R.member([x, cy, SPRING - 5.5], [x - 4.5, cy, SPRING - .4], .45, .45, white); // braces along the eave
      R.member([x, cy, SPRING - 5.5], [x + 4.5, cy, SPRING - .4], .45, .45, white);
      R.box(x - 1.0, cy, 4.2, .3, 2.2, 6.6, 0, screen, steel);                     // the column's two screens, facing up and down the mall
      R.box(x + 1.0, cy, 4.2, .3, 2.2, 6.6, 0, screen, steel);
    }); });

    // 6. the light the screen throws on the mall below: soft pools in the show's colours along the street, spilling a little past
    //    the open ends onto Main Street and 4th Street (additive, on the ground)
    var hues = ['#ffb070', '#6f8cff', '#ffd6a0', '#ff6a4a', '#5fd6cf', '#c070c8', '#ffe8c8'];
    for (var g = 0; g <= 20; g++) { var gx = -hl + 10 + (L - 20) * g / 20;
      R.glow(gx, (R.rand() - .5) * 4, .14, 17, 11.5, 0, hues[g % hues.length], .2 + .06 * R.rand()); }
    R.glow(0, 0, .15, hl - 4, 10.5, 0, '#ffd2a0', .16);                   // the even wash under the whole screen
    [-115, 0, 112].forEach(function (cx, n) { R.glow(cx, 0, .14, 11, 30, 0, hues[(n * 2 + 1) % hues.length], .3); });   // spilling out along the three cross streets
    R.glow(-hl - 6, 0, .14, 16, 14, 0, '#ffd0a0', .14); R.glow(hl + 6, 0, .14, 16, 14, 0, '#ffd0a0', .14);

    // the canopy's own ground: the general city keeps off the strip under it (its outline in the map data is a flat "roof" building)
    R.masks = [K.rect(0, 0, L, W - 2, 0)];
    var out = R.finish();
    out.masks = R.masks;
    return out;
  }
});
