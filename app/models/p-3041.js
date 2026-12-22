/* Big Bend Water District Infrastructure Upgrades (id 3041), Non-Tourism, Under Construction. Picture: _photos/3041/hero.jpg
   (the district's logo only). The visible thing is modelled from the description (water system improvements for
   reliability and storage capacity): a storage reservoir going up in a works compound. */
VDMModels.define('3041', {
  name: 'Big Bend Water District Infrastructure Upgrades',
  archetype: 'infrastructure (water storage and pumping)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'The only picture is the district logo. Research: the district lacks storage ("Laughlin currently has a ' +
    'four-million-gallon potable water storage deficit") and the federal request funds the design of "the first of a pair ' +
    'of two-million-gallon water storage tanks" (May 2025). So the visible part is modelled as one welded steel tank of two ' +
    'million gallons (about 30 m across and 11 m high, sized from that volume; colour and roof form assumed) with a small ' +
    'block pump station and valve yard, inside the district\'s yard on the map point (the yard read from the map data; the ' +
    'tank\'s place in it is assumed, clear of the existing building and the yard roads). Under construction: the shell ' +
    'two thirds up under scaffold with no roof yet, a mobile crane lifting a plate, the trench for the new main, stacked ' +
    'pipe, site offices, machines, site lights and a fence round the works.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: 'precast' });
    var PI = Math.PI, uc = R.status === 'uc';
    var Ltank = R.facade('stone', { H: 14, lit: 'blank', albedo: '#d2c4a6', wash: .6 }), Lgrav = R.L.lawn('#7a7062'), Lpipe = R.L.paint('#3a5a8a', .08);

    /* ---- the yard: gravel pad, a perimeter fence, the access road ---- */
    R.pad(K.circle(-45, -30, 24, 40), { color: '#a89a82' });   // the graded gravel round the tank

    /* ---- the storage tank ---- */
    var tx = -45, ty = -30, tr = 15, th = 11, shell = uc ? 7.4 : th;
    R.cap(K.circle(tx, ty, tr + 1.2, 48), [], .35, R.L.concrete(.04, '#9e988c'));   // the ring foundation
    R.lathe(tx, ty, [[tr, .35], [tr, shell]], 48, Ltank);
    R.lathe(tx, ty, [[tr - .05, shell], [tr - .05, .4]], 48, R.facade('stone', { H: 14, lit: 'blank', albedo: '#8a8070', wash: .3 }));   // the inside face, seen over the rim
    for (var b = 2.4; b < shell - .2; b += 2.4) R.lathe(tx, ty, [[tr + .02, b - .04], [tr + .06, b], [tr + .02, b + .04]], 48, R.facade('stone', { H: 14, lit: 'blank', albedo: '#b8aa90', wash: .5 }));   // plate seams
    if (!uc) {
      R.cap(K.circle(tx, ty, tr + .3, 48), [], th, R.L.roof(.15, 0, false, 3));          // the roof: a very shallow cone, drawn flat (slopes render dark in the scene)
      R.cyl(tx, ty, 1.2, th, th + .8, 10, Ltank, R.L.roof(.15, 0, false, 3));
    } else {
      R.cap(K.circle(tx, ty, tr - .1, 48), [], .4, R.L.concrete(.02, '#8c867a'));          // the floor plates
      R.scaffold(K.circle(tx, ty, tr, 32), 0, shell + 1.6, { off: 1.6, k: .45 });
      R.box(tx, ty, .4, 3, 3, 6, 0, R.L.paint('#5a5e64', .02), R.L.paint('#5a5e64', .02));   // the centre tower for the roof rafters
    }
    // the spiral stair and the ladder cage on the outside
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * .09, h = i * shell / 10;
      R.box(tx + Math.cos(a) * (tr + .8), ty + Math.sin(a) * (tr + .8), h, 1.6, .9, .1, a + PI / 2, R.L.paint('#8c8a84', .05), R.L.paint('#8c8a84', .05)); }
    R.box(tx + Math.cos(-PI / 2) * (tr + 2), ty - tr - 2, 0, 2, 2, .15, 0, R.L.concrete(.05, '#a8a298'));

    /* ---- the pump station and its valve yard ---- */
    var px = 25, py = -35, pr = K.rect(px, py, 18, 11, 0);
    R.walls(pr, 0, 6, R.L.mat('#bfae92'), 0);
    R.box(px - 2, py - 5.56, 2.2, 3, .1, 1.2, 0, R.L.light('#ffe2bc', .5)); R.box(px + 6, py + 5.56, 2.2, 3, .1, 1.2, 0, R.L.light('#ffe2bc', .4));
    R.walls(K.offset(pr, -.15), 5.8, 6.6, R.L.paint('#8a6e52', .05), 5.8); R.cap(pr, [], 6.4, R.L.roof(.3, 0));
    R.plant(K.offset(pr, 2), [], 6.4, { density: .6, skylights: 0, blocks: 0 });
    R.box(px + 4, py - 5.6, 0, 4, .2, 4.2, 0, R.L.paint('#6a6c70', .04));                     // roll-up door
    R.box(px - 5, py - 5.6, 4.6, .5, .3, .2, 0, R.L.light('#ffe6c4', 2), R.L.light('#ffe6c4', 2)); R.glow(px - 5, py - 9, .15, 4, 3, 0, '#ffd9aa', .1);
    // pipes from the station to the tank: above ground manifold, then buried
    R.member([px - 9, py + 2, .6], [px - 14, py + 2, .6], .8, .8, Lpipe);   // the main leaves underground toward the tank
    R.member([px + 9, py - 1, 1.2], [px + 16, py - 1, 1.2], .8, .8, Lpipe);
    for (i = 0; i < 3; i++) R.box(px + 11 + i * 2.2, py + 2, 0, .6, 1.4, 2.0, 0, R.L.paint('#2e4a78', .06), R.L.paint('#2e4a78', .06));   // valves
    R.box(px - 16, py - 2, 0, 6, 3, 2.6, 0, R.L.paint('#8c8f94', .08), R.L.paint('#7a7d82', .05));    // the generator
    R.box(px - 16, py + 6, 0, 4, 3, 2.2, 0, R.L.paint('#d8d6d0', .08), R.L.paint('#c8c6c0', .05));    // the electrical room

    /* ---- the new main: a trench out to the street, stacked pipe ---- */
    if (uc) {
      R.ribbon([[tx + tr + 1, ty - 4], [12, ty - 4], [12, -62]], 2.4, .12, R.L.paint('#14120f', .01));
      R.ribbon([[tx + tr + 1, ty - 1.6], [14.4, ty - 1.6], [14.4, -62]], 1.6, .2, R.L.concrete(.02, '#6e665a'));   // the spoil heap
      for (i = 0; i < 9; i++) { var row = Math.floor(i / 4), col = i % 4 - row * .5;
        R.member([-68 + col * 1.3, -4 - 6, .65 + row * 1.12], [-68 + col * 1.3, -4 + 6, .65 + row * 1.12], 1.2, 1.2, Lpipe, true); }
      // the mobile crane lifting a plate onto the shell
      var mx = tx - 26, my = ty + 14, mr = Math.atan2(ty - my, tx - tr - mx), c = Math.cos(mr), s = Math.sin(mr), Y = R.L.paint('#d8a418', .06), Dk = R.L.paint('#2a2a2c', .02);
      R.box(mx, my, .5, 12, 2.8, 1.4, mr, Y, Y); R.box(mx - 4.8 * c, my - 4.8 * s, 1.9, 2.2, 2.6, 1.9, mr, R.L.paint('#d8d8d4', .04), Dk);
      [-4.6, 4.6].forEach(function (u) { [-1, 1].forEach(function (sd) { R.member([mx + u * c, my + u * s, .9], [mx + u * c - sd * 3.2 * s, my + u * s + sd * 3.2 * c, .9], .4, .35, Y); }); });
      var ang = 42 * PI / 180, len = 28, bx = mx - 2.5 * c, by = my - 2.5 * s, ex = bx + c * len * Math.cos(ang), ey = by + s * len * Math.cos(ang), eh = 3.4 + len * Math.sin(ang);
      R.member([bx, by, 3.4], [ex, ey, eh], 1.0, 1.0, Y); R.member([ex, ey, eh], [ex, ey, shell + 4], .06, .06, R.L.paint('#888', .02));
      R.box(ex, ey, shell + 1.2, 6, .3, 2.4, mr + PI / 2, Ltank, Ltank);
      R.box(ex, ey, eh + .2, .35, .35, .3, mr, R.L.red(3), R.L.red(3));
      // site offices with lit windows, machines, lights, hoarding
      [[-78, -52], [-78, -58]].forEach(function (q) { R.box(q[0], q[1], .4, 12, 3.2, 2.8, 0, R.L.paint('#e2e0da', .08), R.L.paint('#c8c6c0', .04));
        R.box(q[0], q[1] - 1.62, 1.4, 9, .04, 1.0, 0, R.L.light('#ffe6c4', .9)); });
      R.machine('excavator', tx + 24, ty - 16, PI); R.machine('truck', 0, -40, 0); R.machine('loader', 44, -20, 2.2);
      [[-74, -2], [-22, -2], [-22, -58], [-74, -58]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, aim: Math.atan2(ty - q[1], tx - q[0]), k: .12 }); });
      R.hoarding(K.rect(-48, -30, 56, 58, 0), { h: 2.2, spacing: 14 });
    } else R.hoarding(K.rect(-48, -30, 56, 58, 0), { h: 2.2, spacing: 20, color: '#3a3e44' });
    R.site(K.rect(-30, -30, 96, 66, 0), { pad: false });
    return R.finish();
  }
});
