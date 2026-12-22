/* Neonopolis, 450 Fremont Street (the north side of Fremont Street between 4th Street and Las Vegas Boulevard), and the
   SlotZilla launch tower standing in Fremont Street in front of it, at the east end of the canopy. A landmark (not a project):
   placed by modules/landmarks.js. Sources and what is assumed: models/notes-downtown-d.md, section "Neonopolis and SlotZilla".
   Drawn in the downtown street grid of the canopy file (u along Fremont Street, 27.9 degrees south of east, from the canopy's
   middle; v toward the north; Fremont Street's centre line at v = 0, 4th Street at u = 229, Las Vegas Boulevard at u = 345;
   OpenStreetMap, read 2026-12-21). Outlines: OpenStreetMap relation 18772105 (Neonopolis, with its courtyard) and way
   1093169256 (Slotzilla launch tower); heights: City of Las Vegas open data, parcel 13934513000; the owner's fact sheet. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-neonopolis', {
  name: 'Neonopolis',
  archetype: 'landmark: a ring of shops and venues round a courtyard, and the SlotZilla launch tower',
  lng: -115.141008, lat: 36.169797,   // grid point (290, 40): the courtyard
  clear: 20,
  rot: -27.9,
  note: 'Neonopolis: outline OpenStreetMap relation 18772105 with its round courtyard (read 2026-12-21); heights City of Las Vegas ' +
    'open data, parcel 13934513000 (read 2026-12-21): 5 storeys 55 ft, the corner on Las Vegas Boulevard 6 storeys 60 ft, the north ' +
    'part 4 storeys (its height field reads 7 ft, so 4 storeys at 3.66 m, our conversion); 250,000 sq ft (Wikipedia, read 2026-12-21). ' +
    'Look from published pictures (Wikimedia Commons, read 2026-12-21: the Fremont front, the courtyard, the view up Fremont Street ' +
    '2015-11-04): cream bands with a teal glass band, a rounded corner, white masts and struts along the roof edge, NEONOPOLIS in ' +
    'green lit letters with an orange star over a tall open portal between two pink columns, a footbridge over Fremont Street. ' +
    'SlotZilla: the owner\'s fact sheet (fremontstreetexperience.com, slotzilla_fact_sheet.pdf, 2019, read 2026-12-21): a 12-story ' +
    'slot-machine-themed tower, the lower zipline launching 77 ft up, the upper zoomline 114 ft up, 850 ft and 1,750 ft long; footprint ' +
    'OpenStreetMap way 1093169256; height 12 storeys x 3.66 m = 43.9 m (our conversion). Look from a published picture (Commons, ' +
    'SlotZilla Zip Line): a giant slot machine, SLOTZILLA in gold, a tray of gold coins, showgirl figures on its sides, a dark base ' +
    'with Fremont Street Experience in neon over the gateway. ASSUMED: the band heights, the masts\' spacing, the portal\'s size, the ' +
    'footbridge\'s place and height, the tower\'s tiers and the size of each part, the zip lines drawn only from the tower to the ' +
    'canopy\'s end.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#e6dabe', podium: '#d8ccb2', glass: '#3a6a6c', coat: .35, light: '#fff0da' } });
    var PI = Math.PI, U0 = 290, V0 = 40;
    function g(u, v) { return [u - U0, v - V0]; }
    function ring(l) { return l.map(function (p) { return g(p[0], p[1]); }); }
    var Lroof = R.L.roof(.35), Ldark = R.L.paint('#26242a', .03), Lwhite = R.L.paint('#e8e8e4', .04), Lteal = R.facade('glass', { H: 4, lit: .55, albedo: '#3c6e70', coat: .4 });
    var H_MAIN = 55 * FT, H_CORNER = 60 * FT, H_NORTH = 4 * 3.66;

    /* ---- Neonopolis: the ring round the courtyard (OpenStreetMap), south half 55 ft, north half 4 storeys ---- */
    var OUT = ring([[251.4, 13.6], [257.8, 10.7], [266.2, 8.2], [278.5, 9.0], [287.3, 11.8], [296.0, 15.7], [301.7, 16.7], [308.6, 14.2], [313.6, 10.4],
      [317.8, 8.4], [322.3, 7.8], [325.0, 8.3], [327.7, 9.2], [329.9, 10.6], [331.9, 12.4], [333.5, 14.7], [334.7, 17.2], [335.3, 20.0], [335.4, 22.8],
      [334.9, 25.2], [334.1, 27.5], [333.7, 31.2], [333.8, 38.6], [334.0, 49.3], [333.0, 62.2], [332.9, 73.6], [334.7, 73.7], [334.2, 96.0],
      [331.8, 103.4], [334.3, 110.1], [333.8, 133.2], [237.0, 134.8], [237.5, 86.9], [237.7, 65.5], [237.9, 52.0], [234.7, 47.9], [234.6, 31.4],
      [238.7, 30.1], [239.6, 29.7], [240.7, 29.4], [242.0, 25.1], [244.8, 20.7], [247.9, 16.3]]);
    var CY = ring([[304.1, 35.1], [303.6, 87.4], [295.8, 95.9], [289.4, 93.6], [283.1, 89.6], [277.7, 84.0], [274.8, 78.4], [272.6, 71.7], [272.4, 65.0],
      [273.6, 58.4], [277.0, 51.2], [280.5, 46.1], [285.0, 41.9], [290.2, 39.3], [296.9, 36.9]]);
    // split at v = 79 (the city's line between the 55 ft part and the 4-storey north part)
    var south = R.fp(ring([[251.4, 13.6], [257.8, 10.7], [266.2, 8.2], [278.5, 9.0], [287.3, 11.8], [296.0, 15.7], [301.7, 16.7], [308.6, 14.2], [313.6, 10.4],
      [317.8, 8.4], [322.3, 7.8], [325.0, 8.3], [327.7, 9.2], [329.9, 10.6], [331.9, 12.4], [333.5, 14.7], [334.7, 17.2], [335.3, 20.0], [335.4, 22.8],
      [334.9, 25.2], [334.1, 27.5], [333.7, 31.2], [333.8, 38.6], [334.0, 49.3], [333.0, 62.2], [332.9, 73.6], [333.0, 79], [303.7, 79], [304.1, 35.1],
      [296.9, 36.9], [290.2, 39.3], [285.0, 41.9], [280.5, 46.1], [277.0, 51.2], [273.6, 58.4], [272.6, 65.0], [272.6, 71.7], [273.8, 79], [237.6, 79],
      [237.7, 65.5], [237.9, 52.0], [234.7, 47.9], [234.6, 31.4], [238.7, 30.1], [239.6, 29.7], [240.7, 29.4], [242.0, 25.1], [244.8, 20.7], [247.9, 16.3]]), { h: H_MAIN, kind: 'casino' });
    R.mass(south, { facade: 'plain', albedo: '#e8dcc2', lit: 'blank', podium: { h: 5.4, facade: 'podium' }, frontage: .9, parapet: 1.1, plant: .4, color: '#ffd2a0' });
    var north = R.fp(ring([[237.6, 79], [273.8, 79], [274.8, 78.4], [277.7, 84.0], [283.1, 89.6], [289.4, 93.6], [295.8, 95.9], [303.6, 87.4], [303.7, 79],
      [333.0, 79], [334.7, 79], [334.2, 96.0], [331.8, 103.4], [334.3, 110.1], [333.8, 133.2], [237.0, 134.8], [237.5, 86.9]]), { h: H_NORTH, kind: 'casino' });
    R.mass(north, { facade: 'plain', albedo: '#d8ccb4', lit: 'blank', podium: { h: 5.4, facade: 'podium' }, frontage: .4, parapet: 1, plant: .6, color: '#ffd2a0' });
    // the bands on the street faces of the south half: a teal glass band, a pale gold band over it (pictures)
    var front = ring([[234.6, 31.4], [238.7, 30.1], [240.7, 29.4], [242.0, 25.1], [244.8, 20.7], [247.9, 16.3], [251.4, 13.6], [257.8, 10.7], [266.2, 8.2],
      [278.5, 9.0], [287.3, 11.8], [296.0, 15.7], [301.7, 16.7], [308.6, 14.2], [313.6, 10.4], [317.8, 8.4], [322.3, 7.8], [325.0, 8.3], [327.7, 9.2],
      [329.9, 10.6], [331.9, 12.4], [333.5, 14.7], [334.7, 17.2], [335.3, 20.0], [335.4, 22.8], [334.9, 25.2], [334.1, 27.5], [333.7, 31.2], [333.8, 38.6],
      [334.0, 49.3], [333.0, 62.2], [332.9, 73.6]]);
    var fo = K.offset(front, -.15);   // the street side is to the right of this line's travel: offset outward
    R.walls(fo, 9.2, 12.6, Lteal, 9.2, 0, true);
    R.walls(K.offset(front, -.25), 12.6, 13.4, R.L.paint('#d8b46a', .05), 12.6, 0, true);
    R.walls(K.offset(front, -.25), 5.4, 6.2, R.L.paint('#c9a860', .05), 5.4, 0, true);
    // the rounded corner on Las Vegas Boulevard rises to 60 ft (city): a drum with a glass band
    var rc = g(321.5, 21.5);
    R.lathe(rc[0], rc[1], [[13.4, H_MAIN], [13.4, H_CORNER]], 28, R.facade('glass', { H: 2, lit: .5, albedo: '#3c6e70', coat: .4 }));
    R.cap(K.circle(rc[0], rc[1], 13.4, 28), [], H_CORNER, Lroof);
    // white masts and struts along the roof edge of the front (pictures)
    var prevTop = null;
    for (var i = 2; i < front.length - 6; i += 2) { var p = front[i], q = front[i + 1] || p, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
      var b = [p[0] - nx * .6, p[1] - ny * .6], t = [p[0] + nx * 1.6, p[1] + ny * 1.6];
      R.member([b[0], b[1], H_MAIN], [t[0], t[1], H_MAIN + 6.5], .35, .35, Lwhite, true);
      R.member([b[0] - nx * 4, b[1] - ny * 4, H_MAIN + .3], [t[0], t[1], H_MAIN + 5], .18, .18, Lwhite);
      if (prevTop) R.member([prevTop[0], prevTop[1], H_MAIN + 6.3], [t[0], t[1], H_MAIN + 6.3], .22, .22, Lwhite);
      prevTop = t; }
    // the portal on Fremont Street: a tall dark opening between two pink columns, lit inside, NEONOPOLIS and the star over it
    var pc = g(283, 10.4), Lpink = R.L.paint('#b05a7a', .05);
    R.box(pc[0], pc[1] + .4, 0, 18, .4, 8.8, 0, Ldark, Ldark);
    R.cap(ring([[274, 10.2], [292, 11.4], [292, 4.5], [274, 4.5]]), [], 8.6, R.L.light('#ffdcb0', 1.0), true);
    [-7, 7].forEach(function (s) { R.cyl(pc[0] + s, pc[1] - 2.6, .8, 0, 8.6, 10, Lpink); });
    R.letters3D(pc[0] - 1.5, pc[1] - .2, 9.4, 2.4, 0, { name: 'NEONOPOLIS', style: 'lit', color: '#9cff6a', k: 2.0, font: '700', depth: .3, out: .25 });
    R.box(pc[0] + 1.2, pc[1] - .6, 9.0, 2.8, .4, 2.8, PI / 4, R.L.light('#ff8a2a', 2.0), R.L.light('#ff8a2a', 2.0));
    R.glow(pc[0], pc[1] - 6, .15, 14, 6, 0, '#ffd2a0', .28);
    // the footbridge over Fremont Street toward the garage on the south side (2015 picture; its place assumed)
    var fb0 = g(306, 13.4), fb1 = g(306, -13.8);
    R.member([fb0[0], fb0[1], 7.6], [fb1[0], fb1[1], 7.6], 4.2, 1.4, R.L.paint('#d8c8a8', .04), true);
    R.member([fb0[0] - 2, fb0[1], 8.9], [fb1[0] - 2, fb1[1], 8.9], .12, 1.1, R.L.paint('#5a6a6a', .03));
    R.member([fb0[0] + 2, fb0[1], 8.9], [fb1[0] + 2, fb1[1], 8.9], .12, 1.1, R.L.paint('#5a6a6a', .03));
    R.cap(ring([[304, -13.8], [308, -13.8], [308, 13.4], [304, 13.4]]), [], 6.9, R.L.light('#ffdcb0', .8), true);

    /* ---- SlotZilla: the slot machine tower in the street (OpenStreetMap way 1093169256), 12 storeys ---- */
    var SZ = g(285.5, 0), SW = 17.5, SD = 11.9, H_SZ = 12 * 3.66, H_LO = 77 * FT, H_UP = 114 * FT;
    var Lbody = R.L.paint('#4a2a24', .04), Lchrome = R.L.paint('#c8c4bc', .05), Lgold = R.L.light('#ffc848', 1.8), Lbulb = R.L.light('#ffe0a0', 1.6);
    // four legs and a dark base with the gateway under it
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s) { R.box(SZ[0] + s[0] * (SW / 2 - 1), SZ[1] + s[1] * (SD / 2 - 1), 0, 2, 2, H_LO - 1, 0, Ldark, Ldark); });
    R.box(SZ[0], SZ[1], 6.5, SW, SD, H_LO - 6.5 - 1, 0, R.L.paint('#262a3a', .03), Lroof);
    R.cap(ring([[276.7, -5], [294.2, -5], [294.2, 5], [276.7, 5]]), [], 6.4, R.L.light('#ffcfa0', 1.2), true);
    R.letters3D(SZ[0] - SW / 2 - .1, SZ[1], 7.2, 1.6, -PI / 2, { name: 'Fremont Street', style: 'lit', color: '#ffb070', k: 2.0, font: 'italic 600', depth: .2, out: .15 });
    R.box(SZ[0] - SW / 2 - .15, SZ[1], 11.5, .2, 6, 3.2, 0, R.L.led(0, '#ffffff', 1.0), Ldark);   // the screen on the base
    // the lower launch deck at 77 ft and the machine above it: tray of coins, reel window, SLOTZILLA, the topper
    R.box(SZ[0], SZ[1], H_LO - 1, SW + 1.2, SD + 1.2, 1, 0, Lchrome, R.L.paint('#5a5c60', .03));
    R.box(SZ[0], SZ[1], H_LO, SW, SD, H_SZ - H_LO, 0, Lbody, Lroof);
    var fx = SZ[0] - SW / 2 - .2;   // the west face, toward the canopy
    R.box(fx - .9, SZ[1], H_LO + .6, 2.2, SD - 1.2, 2.2, 0, Lchrome, R.L.light('#ffcc40', 1.5));   // the coin tray
    R.box(fx, SZ[1], H_LO + 4.2, .2, SD - 2.4, 4.4, 0, R.L.paint('#14161c', .02), Ldark);         // the reel window (the upper deck behind it)
    R.letters3D(fx - .1, SZ[1], H_LO + 9.4, 2.3, -PI / 2, { name: 'SLOTZILLA', style: 'lit', color: '#ffd040', k: 2.4, font: '800', depth: .3, out: .2 });
    R.box(fx, SZ[1], H_UP + 1.5, .25, SD - 1, 3.2, 0, Lbulb, Ldark);                              // the topper's reels
    R.walls(K.offset(ring([[276.7, -5.95], [294.2, -5.95], [294.2, 5.95], [276.7, 5.95]]), -.2), H_LO + .2, H_LO + .6, Lbulb, H_LO, 0);
    R.walls(K.offset(ring([[276.7, -5.95], [294.2, -5.95], [294.2, 5.95], [276.7, 5.95]]), -.2), H_SZ - .5, H_SZ - .1, Lbulb, H_SZ - .5, 0);
    // the showgirl figures on the two sides (pictured): tall slim forms with a plume
    [-1, 1].forEach(function (s) { var y = SZ[1] + s * (SD / 2 + .9), x = SZ[0] - 3;
      R.member([x, y, H_LO + 1], [x + .6, y, H_LO + 9.5], 1.1, .8, R.L.paint('#d8b090', .04));
      R.box(x + .6, y, H_LO + 9.5, 2.6, 1.2, 3.4, 0, R.L.light('#ff6aa0', 1.3), R.L.light('#ff6aa0', 1.3)); });
    R.box(SZ[0], SZ[1], H_SZ, 2, 2, 1.2, 0, Lroof); R.box(SZ[0] + 4, SZ[1] + 3, H_SZ, .4, .4, .4, 0, R.L.red(3.0, 1.6));
    // the zip lines: the lower and upper lines leaving the tower westward, drawn as far as the canopy's end (u 211)
    [[H_LO + 1.2, 22.5, -2.2], [H_LO + 1.2, 22.5, 2.2], [H_UP - .5, 25.8, -1], [H_UP - .5, 25.8, 1]].forEach(function (z) {
      var a = g(276.4, z[2]), c = g(212, z[2]); R.member([a[0], a[1], z[0]], [c[0], c[1], z[1]], .08, .08, R.L.paint('#2a2a2c', .02)); });
    R.glow(SZ[0] - 12, SZ[1], .15, 14, 9, 0, '#ffc060', .32);

    var masks = [K.offset(OUT, -.5), K.offset(ring([[276.7, -6], [294.2, -6], [294.2, 6], [276.7, 6]]), -.3)];
    var out = R.finish();
    out.masks = masks;
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-neonopolis tris ' + out.stats.tris + ' calls ' + out.stats.calls);
    return out;
  }
});
})();
