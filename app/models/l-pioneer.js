/* Landmark: the Pioneer Club building, 25 Fremont Street, on the south side of Fremont Street at First Street, with the
   neon cowboy Vegas Vic on its corner. Not a project: no dot, no card, never selected. Placed by modules/landmarks.js.
   Sources and every figure: models/notes-downtown-c.md (MODELLER-C).
   Drawn in the downtown street grid: u along Fremont Street (27.6 degrees south of east), v at right angles toward Fremont
   (north), metres round the centre of OpenStreetMap's outline of 25 Fremont Street (way 1470126525); rot turns it onto the map.
   - Outlines and heights: OpenStreetMap way 1470126525 (25 Fremont Street Experience, the corner part, no height) and the
     City of Las Vegas open data layer Downtown_Building_Heights (parcel 13934111067 and its neighbour 13934111036, 25 and
     21 Fremont St; read 2026-12-21): 3 storeys 30 ft, 2 storeys 20 ft, 1 storey 10 ft at the back.
   - Vegas Vic: "At 40 feet tall" (the Neon Museum, "Largest Neon Signs in Las Vegas", 2024-12-27, read 2026-12-21). The Las
     Vegas Convention and Visitors Authority's 75th anniversary page (read 2026-12-21): "The world-renowned neon version of
     Vic debuted at the Pioneer Club in 1951"; in 1994, "To make way for the Fremont Street Experience canopy, Vegas Vic had
     to come down and be shortened".
   - The look, from the pictures on those two pages (looked at, not saved here): Vic in a yellow checked shirt outlined in
     red, a red scarf, blue jeans in blue neon, boots, a tan hat, one arm raised in a wave, the other down; behind him on the
     roof PIONEER over CLUB in gold bulb letters; the front white with deep red arched panels between gold pilasters.
   - ASSUMED: the corner part at 30 ft like its neighbour (the city gives no height for it); which way Vic faces (toward
     Fremont Street and its west end) and that both his faces are lit; his proportions (from the pictures); the sizes of
     the letters and the arches. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-pioneer', {
  name: 'Pioneer Club',
  archetype: 'landmark: historic casino front with the Vegas Vic neon cowboy',
  lng: -115.14543, lat: 36.17103,     // the centre of OpenStreetMap's outline of 25 Fremont Street (way 1470126525)
  clear: 8,
  rot: -27.6,                         // the downtown grid
  note: 'Outline from OpenStreetMap (way 1470126525) and the City of Las Vegas layer Downtown_Building_Heights (25 Fremont ' +
    'St: 30 ft, 20 ft, 10 ft at the back). Vegas Vic 40 ft tall (the Neon Museum, 2024-12-27), at the Pioneer Club since 1951 ' +
    'and shortened in 1994 to fit under the canopy (the LVCVA). Look from their pictures: yellow checked shirt outlined in ' +
    'red, red scarf, blue neon jeans, a tan hat, one arm waving; PIONEER over CLUB in gold bulbs behind him; a white front ' +
    'with red arched panels and gold pilasters. ASSUMED: the corner part at 30 ft, the way Vic faces and that both faces ' +
    'are lit, his proportions, the sizes of the letters and arches.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe4c0', material: { stone: '#ece8e0', glass: '#3a4450', coat: .3, light: '#ffe6c4', podium: '#e6e0d4' } });
    var PI = Math.PI, O = function (r) { return K.orient(r, true); };
    var FV = 12.6, H3 = 30 * FT;                          // the Fremont face (v) and the main roof

    /* ---- the building: the corner part and its neighbour at 30 ft, 20 ft to the west, 10 ft at the back ---- */
    R.tower(O([[-15.6, -9.7], [6.7, -7.8], [6.7, 11.9], [-15.6, FV]]), H3, { facade: 'podium', frontage: 1, parapet: .9, plant: .6, albedo: '#ece8e0', color: '#ffd8a8' });
    R.tower(O([[-30.4, -23.9], [-15.4, -24.1], [-15.4, FV], [-30.4, FV]]), 20 * FT, { facade: 'podium', frontage: 1, parapet: .8, plant: .6, albedo: '#e8e2d6', color: '#ffd8a8' });
    R.tower(O([[-15.5, -24.1], [-3.1, -24.1], [-3.1, -9.6], [-15.5, -9.6]]), 10 * FT, { facade: 'plain', albedo: '#cfc8bc', parapet: .6, plant: .8 });

    /* ---- the front on Fremont: white, red arched panels between gold bulb pilasters ---- */
    var Lred = R.L.paint('#8a1c24', .05), Lgold = R.L.light('#ffcf6a', 1.4);
    for (var u = -28.5; u < 5; u += 4.1) {
      var a0 = u + .55, a1 = u + 3.55, mid = (a0 + a1) / 2, rr = (a1 - a0) / 2, top = 6.2, pts = [[[a0, FV + .12], 1.4], [[a1, FV + .12], 1.4], [[a1, FV + .12], top]];
      for (var k = 1; k < 8; k++) { var t = k / 8 * PI; pts.push([[mid + rr * Math.cos(t), FV + .12], top + rr * Math.sin(t)]); }
      pts.push([[a0, FV + .12], top]);
      R.facePoly(pts, Lred, { toward: [0, 1, 0] });
      R.member([u, FV + .2, 1.0], [u, FV + .2, (u < -15.4 ? 20 * FT : H3) + .3], .2, .25, Lgold);
    }
    R.box(-11.8, FV + 1.4, 3.6, 37, 2.6, .5, 0, R.L.paint('#f2eee6', .05), R.L.paint('#3a3a3e', .03));    // a shallow marquee
    R.box(-11.8, FV + 2.72, 3.55, 37, .1, .18, 0, Lgold, Lgold);

    /* ---- PIONEER over CLUB in gold bulb letters on a dark frame on the roof, facing Fremont ---- */
    var LX = -7, Ldk = R.L.paint('#26262a', .03);
    [[-11.5, H3], [-2.5, H3]].forEach(function (p) { R.member([LX + p[0] + 4.5, 9, p[1]], [LX + p[0] + 4.5, 9, H3 + 7.4], .25, .25, Ldk); });
    R.box(LX, 9.2, H3 + 4.2, 15, .35, .25, 0, Ldk, Ldk); R.box(LX, 9.2, H3 + 7.2, 15, .35, .25, 0, Ldk, Ldk);
    R.letters3D(LX, 9.4, H3 + 4.6, 2.4, PI, { name: 'PIONEER', style: 'lit', color: '#ffd25a', k: 2.3, depth: .25, out: .05 });
    R.letters3D(LX, 9.4, H3 + 1.4, 2.4, PI, { name: 'CLUB', style: 'lit', color: '#ffd25a', k: 2.3, depth: .25, out: .05 });

    /* ---- Vegas Vic: 40 ft of neon, standing on the corner, facing Fremont Street and its west end ---- */
    var VX = 3.6, VY = 8.6, VZ = H3 + .1, FACE = 120 * PI / 180;          // FACE: the way he looks (grid angle), ASSUMED
    var dir = FACE - PI / 2, ca = Math.cos(dir), sa = Math.sin(dir);       // his own left to right as we see him
    var Lshirt = R.L.light('#ffc832', 1.25), Lchk = R.L.light('#d8641c', 1.1), Ljean = R.L.light('#2f52ff', 1.2), Lred2 = R.L.light('#ff2a22', 1.6),
      Lskin = R.L.light('#ffc89a', 1.0), Lhat = R.L.light('#e8b070', .95), Lboot = R.L.light('#c8743a', .9), Lblue = R.L.light('#4a7aff', 1.8);
    var S = 12.19 / 12.2;                                                  // 40 ft
    // part: a = across (m, + to the viewer's right), z = up from his feet, w, h, depth
    var part = function (a, z, w, h, L, d) { R.box(VX + ca * a * S, VY + sa * a * S, VZ + z * S, w * S, (d || .55), h * S, dir, L, L); };
    part(-.65, 0, .95, 1.2, Lboot); part(.65, 0, .95, 1.2, Lboot);                         // boots
    part(-.55, 1.2, .9, 4.8, Ljean); part(.55, 1.2, .9, 4.8, Ljean);                       // legs
    part(-.55, 1.2, .14, 4.8, Lblue, .65); part(.55, 1.2, .14, 4.8, Lblue, .65);          // the neon seams
    part(0, 5.95, 2.3, .35, R.L.light('#ff3a2a', 1.4), .62);                              // belt
    part(0, 6.3, 2.6, 3.1, Lshirt);                                                        // shirt
    for (var c = 0; c < 4; c++) part(-.98 + c * .65, 6.5, .12, 2.7, Lchk, .62);           // the checks, as stripes
    part(0, 9.2, 1.2, .7, Lred2, .62);                                                     // scarf
    part(0, 9.9, 1.2, 1.35, Lskin);                                                        // head
    part(0, 11.2, 2.4, .25, Lhat, .7); part(0, 11.45, 1.35, .75, Lhat, .62);             // hat brim and crown
    part(-1.65, 6.6, .55, 2.7, Lshirt); part(-1.7, 6.0, .45, .6, Lskin);                  // the arm hanging down
    var sh = [1.3, 8.9], el = [2.3, 9.6], hd = [2.1, 11.0];                                 // the waving arm
    var arm = function (p, q, w, L) { R.member([VX + ca * p[0] * S, VY + sa * p[0] * S, VZ + p[1] * S], [VX + ca * q[0] * S, VY + sa * q[0] * S, VZ + q[1] * S], w, .55, L); };
    arm(sh, el, .55, Lshirt); arm(el, hd, .5, Lshirt); arm(hd, [hd[0] - .05, hd[1] + .45], .5, Lskin);
    // the steel that holds him up behind him
    R.member([VX - Math.cos(FACE) * .9, VY - Math.sin(FACE) * .9, VZ], [VX - Math.cos(FACE) * .9, VY - Math.sin(FACE) * .9, VZ + 9.5], .3, .3, Ldk);
    R.glow(VX + 2, VY + 6, .3, 9, 7, 0, '#ffd27a', .22);                                  // his light on the street

    R.glow(-11.8, FV + 6, .3, 20, 5, 0, '#ffcf8a', .25);
    R.masks = [K.offset(O([[-30.4, -23.9], [6.7, -23.9], [6.7, FV], [-30.4, FV]]), .8)];
    var out = R.finish(); out.masks = R.masks;
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-pioneer tris ' + out.stats.tris + ' calls ' + out.stats.calls);
    return out;
  }
});
})();
