/* Nellis AFB Campus Expansion (id 3814), Non-Tourism, Planned. Picture: _photos/3814/hero.jpg is only the U.S. Air Force
   emblem; there is no picture of the project. The description: a 117,000 sq ft operations and maintenance facility and a
   41,000 sq ft simulator facility and reprogramming lab on the east side of the base. */
VDMModels.define('3814', {
  name: 'Nellis AFB Campus Expansion',
  archetype: 'military operations campus (hangar and simulator buildings)',
  status: 'Planned',
  clear: 150,
  rot: -137,
  note: 'Research (notes-D.md): the F-47 campus planned on the east side of Nellis AFB: a 116,745 sq ft combined ' +
    'operations and maintenance hangar, a 39,200 sq ft reprogramming laboratory and a 40,903 sq ft simulator facility ' +
    'with four bays, with an apron; a draft solicitation out, award planned for February 2027, completion reported for ' +
    '2031 to 2033. No design is published, so the buildings are typical of new flight line work: a high-bay hangar of ' +
    'about 110 x 62 m, 18 m high, with big sliding doors onto a jointed concrete apron and a two storey operations wing ' +
    'behind it (about 10,300 m2 together), the laboratory as a two storey block of 52 x 36 m, the simulator as a low ' +
    'windowless block of 68 x 56 m with heavy roof plant, desert tan with dark trim, parking, a secure fence. Placed at ' +
    'the map point east of the Perimeter Road (street data); the buildings run parallel to the runways (about 43 degrees ' +
    'from east) with the apron toward them (rot -137). No aircraft are drawn. Planned: a dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe4c4', material: { stone: '#c8b28c', glass: '#2c3440', coat: .25, light: '#ffe4c4', podium: '#bca888' } });
    var PI = Math.PI, tan = '#c6ae88';

    /* ---- the maintenance hangar: high bay, door wall onto the apron (local south), dark trim ---- */
    var hg = K.rect(0, 10, 110, 62, 0), H = 18;
    R.shed(hg, H, { color: tan, clere: .3, skylights: 10, plant: .25, roofShade: .3 });
    // the sliding doors: four leaves per bay, pale grey metal with ribbing, a lit gap where one stands open
    var Ldoor = R.L.shed(15, '#c8c8c0', 0, '#eef0ff'), Lgap = R.L.light('#fff0d8', .5);
    for (var b = 0; b < 3; b++) { var cx = -36 + b * 36;
      R.box(cx, -21.2, 0, 32, .5, 15, 0, Ldoor, R.L.concrete(.02, '#8a8a86'));
      if (b === 1) R.box(cx + 4, -21.5, .1, 4, .05, 14.6, 0, Lgap);
      R.box(cx, -21.4, 15, 34, .8, 1.4, 0, R.L.paint('#4a4038', .03), R.L.paint('#4a4038', .03)); }
    R.glow(-0, -28, .15, 20, 8, 0, '#fff0d8', .1);
    // the operations wing behind, two floors, punched windows
    R.tower(K.rect(0, 49, 110, 16, 0), 9, { facade: 'stone', lit: .3, albedo: tan, wash: .6, crown: 0, parapet: 1, plant: .6 });
    R.walls(K.offset(K.rect(0, 49, 110, 16, 0), -.3), 8.2, 10, R.L.paint('#4a4038', .03), 8.2);
    R.canopy(K.rect(30, 60, 14, 6, 0), 3.6, 4.2, { color: '#ffe6c8', soffit: .7, pool: .2 });

    /* ---- the simulator facility: low, windowless, heavy plant on the roof ---- */
    var sim = K.rect(110, 34, 68, 56, 0);
    R.tower(sim, 9, { facade: 'stone', lit: 'blank', albedo: '#bba480', wash: .6, crown: 0, parapet: 1.2, plant: 1.6 });
    R.walls(K.offset(sim, -.3), 8.2, 10.2, R.L.paint('#4a4038', .03), 8.2);
    R.canopy(K.rect(84, 4, 10, 5, 0), 3.4, 4.0, { color: '#ffe6c8', soffit: .7, pool: .2 });
    for (var i = 0; i < 4; i++) R.box(146 + (i % 2) * 5, 20 + Math.floor(i / 2) * 9, 0, 3.5, 6, 2.6, 0, R.L.paint('#8a8a86', .03), R.L.plant(1));   // condensers

    /* ---- the reprogramming laboratory: two floors, few windows (39,200 sq ft in the planning documents) ---- */
    var lab = K.rect(116, -36, 52, 36, 0);
    R.tower(lab, 9, { facade: 'stone', lit: .12, albedo: '#c2aa84', wash: .6, crown: 0, parapet: 1.2, plant: 1.0 });
    R.walls(K.offset(lab, -.3), 8.2, 10.2, R.L.paint('#4a4038', .03), 8.2);

    /* ---- the apron and taxiway link, floodlight masts ---- */
    var apron = K.rect(-6, -66, 150, 86, 0);
    R.cap(apron, [], .06, R.L.concrete(.02, '#a8a49c'));
    for (i = -7; i <= 7; i++) R.ribbon([[-6 + i * 10, -23], [-6 + i * 10, -109]], .12, .065, R.L.concrete(.02, '#6e6a64'));
    for (i = 0; i < 9; i++) R.ribbon([[-81, -24 - i * 10], [69, -24 - i * 10]], .12, .065, R.L.concrete(.02, '#6e6a64'));
    for (i = -2; i <= 2; i++) R.ribbon([[i * 26, -24], [i * 26, -104]], .3, .08, R.L.paint('#d8b830', .02));
    R.ribbon([[-81, -66], [69, -66]], .3, .08, R.L.paint('#d8b830', .02));
    R.road([[-81, -90], [-150, -90]], 23, { lanes: 0, kerb: false, light: '#cfe0ff' });
    R.glowLine([[-81, -101], [-150, -101]], .8, .14, '#3a7cff', .6); R.glowLine([[-81, -79], [-150, -79]], .8, .14, '#3a7cff', .6);   // blue taxiway edge lights
    [[-74, -104], [62, -104], [-74, -30], [62, -30]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 22, aim: Math.atan2(-50 - q[1], -6 - q[0]), k: .22 }); });

    /* ---- landside: parking, a road, the secure fence ---- */
    R.parkingLot(K.rect(36, 86, 120, 30, 0), { lamp: 26 });
    R.road([[-80, 110], [180, 110]], 12, { lanes: 2, lamps: 34, light: '#ffcf96' });
    var fence = K.rect(20, -18, 260, 230, 0), Lf = R.L.lattice('#9a9c9e', .06, 2.4);
    for (i = 0; i < 4; i++) { var A = fence[i], B = fence[(i + 1) % 4]; R.member([A[0], A[1], 1.2], [B[0], B[1], 1.2], .05, 2.4, Lf); }

    R.site(K.rect(20, -18, 268, 238, 0), { feather: 16, pad: false });
    return R.finish();
  }
});
