/* UNLV Medical District Hotel (id 1498), Non-Tourism, Planned. Picture: _photos/1498/hero.jpg (daylight from the drop-off:
   a six storey glass building with white floor bands, a white stone base, a wing of brown wood-look fins, a glass skybridge
   leaving to the left, a long porte-cochere, a coloured LED wall at the corner, LAS VEGAS MEDICAL DISTRICT along the top). */
VDMModels.define('1498', {
  name: 'UNLV Medical District Hotel',
  archetype: 'hotel and medical office with a parking garage',
  status: 'Planned',
  clear: 45,
  rot: 0,
  note: 'Research (sources in notes-C.md) found only the city\'s approval: an agreement with UNLV for "a new hotel, ' +
    'parking garage, and medical office building" near Shadow Lane and Wellness Way, $60,740,000 for the three; no further ' +
    'pictures, sizes or room counts were published. The site\'s picture shows a six storey building: a white stone ground floor, five floors of clear glass above it with ' +
    'thin white bands at the floor lines and a glass corner, a wing at one end clad in brown wood-look vertical fins, a ' +
    'glass skybridge at the second floor leaving from that wing, a long flat porte-cochere over the drop-off, a tall ' +
    'coloured LED wall at the other corner of the base, and the words LAS VEGAS MEDICAL DISTRICT across the top. The ' +
    'description adds a parking garage, drawn as a plain five deck structure on the open lot to the east. Assumed: main building 62 x 28 m, ' +
    'a 6 m ground floor and five floors of 4 m, about 27 m high; garage 54 x 34 m, 16 m; the front faces Wellness Way ' +
    '(south) and the skybridge runs west across Shadow Lane to a glazed stair and lift tower against the existing building there (street data). Planned: ' +
    'a dashed site outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef4ff', material: { stone: '#e8e6e0', glass: '#6a8aa8', coat: .25, light: '#eef4ff', podium: '#e4e2dc' } });
    var i, PI = Math.PI;
    var mx0 = 0, mx1 = 62, my0 = 6, my1 = 34, g = 6, st = 4, top = g + 5 * st;
    var main = K.rect((mx0 + mx1) / 2, (my0 + my1) / 2, mx1 - mx0, my1 - my0, 0);

    /* ---- the base: white stone, glass entry, the LED wall at the east corner ---- */
    var Lst = R.L.concrete(.03, '#ecebe6');
    R.walls(main, 0, g, R.facade('glass', { H: g, lit: .9, coat: .1, albedo: '#4a5058', light: '#fff0dc' }), 0);
    R.box(mx1 - 7, my0 + 6, 0, 14, 12, g + .5, 0, Lst, Lst);
    R.box(mx0 + 12, my0 + 2, 0, 6, 4, g + .5, 0, Lst, Lst);
    R.walls([[mx1 + .15, my0 + 1], [mx1 + .15, my0 + 11]].reverse().reverse(), .4, g + st - .5, R.L.led(0, '#40d0a0', 1.1), .4, 0, true);
    R.walls([[mx1 - 13, my0 - .15], [mx1 + .15, my0 - .15]], .4, g + st - .5, R.L.led(0, '#50b0f0', 1.0), .4, 0, true);
    R.walls(K.offset(main, -.4), g - .4, g + .5, Lst, g - .4);

    /* ---- the glass floors with white bands, the brown fin wing at the west end ---- */
    var up = K.rect(mx0 + 38, (my0 + my1) / 2, 48, my1 - my0, 0);
    R.walls(up, g, top + 1.2, R.facade('glass', { H: top - g, lit: .6, coat: .25, albedo: '#5a7a98', light: '#eef4ff' }), g);
    for (i = 1; i <= 5; i++) { var by = g + i * st - .25; if (i === 5) by = top + .4;
      R.walls(K.offset(up, -.45), by, by + .5, R.L.concrete(.03, '#f4f4f2'), by); }
    R.cap(K.offset(up, .3), [], top + 1.1, R.L.roof(.4));
    R.plant(K.offset(up, 4), [], top + 1.1, { density: .6, skylights: 0, blocks: 0 });
    R.sign(mx0 + 40, my0 - .5, top - 2.6, 30, 2.0, 0, { name: 'LAS VEGAS MEDICAL DISTRICT', style: 'letters', k: 1.2 });
    var wing = K.rect(mx0 + 7, (my0 + my1) / 2, 14, my1 - my0 - 2, 0);
    R.walls(wing, g, top, R.facade('glass', { H: top - g, lit: .55, coat: .2, albedo: '#3c4450', light: '#eef4ff' }), g);
    R.cap(K.offset(wing, .2), [], top, R.L.roof(.3));
    var Lwood = R.L.concrete(.03, '#a8643a'), Lwood2 = R.L.concrete(.03, '#8e5230');
    for (i = 0; i < 10; i++) { var fx = mx0 + 1 + i * 1.35; R.box(fx, my0 + .2, g, .55, .9, top - g, 0, i % 3 ? Lwood : Lwood2, Lwood2); }
    for (i = 0; i < 12; i++) { var fy = my0 + 2 + i * 2.1; R.box(mx0 - .4, fy, g, .9, .55, top - g, 0, i % 3 ? Lwood : Lwood2, Lwood2); }
    [g + st, g + 3 * st].forEach(function (y) { R.walls(K.offset(wing, -.9), y - .2, y + .3, Lst, y - .2); });

    /* ---- the porte-cochere and the drop-off ---- */
    R.canopy(K.rect(mx0 + 30, my0 - 7, 38, 9, 0), 5.0, 5.8, { color: '#ffffff', soffit: .9, pool: .3 });
    R.road([[mx0 + 6, my0 - 18], [mx0 + 10, my0 - 7], [mx0 + 50, my0 - 7], [mx0 + 56, my0 - 18]], 8, { lanes: 0 });
    R.lawn(K.rect(mx0 + 30, my0 - 15, 30, 5, 0), [], .15, '#4a6038');
    R.trees([[mx0 + 20, my0 - 15], [mx0 + 30, my0 - 15], [mx0 + 40, my0 - 15], [mx1 + 8, my0 - 6]], 'tree', { h: 6 });
    R.palm(mx1 + 10, my0 + 6, { h: 9 }); R.palm(mx1 + 12, my0 + 12, { h: 8 });
    // the red sculpture by the corner
    var sp = []; for (i = 0; i <= 14; i++) { var t = i / 14; sp.push([mx1 + 9 + Math.cos(t * 5) * 1.6, my0 - 8 + Math.sin(t * 5) * 1.6, t * 6]); }
    for (i = 0; i < 14; i++) R.member(sp[i], sp[i + 1], .5, .5, R.L.paint('#c41818', .03));

    /* ---- the skybridge west across Shadow Lane, and the parking garage behind ---- */
    R.box(-13.5, my0 + 16, g + .2, 27, 5, 4.4, 0, R.facade('glass', { H: 4.4, lit: .8, coat: .15, albedo: '#6a7a8a', light: '#f0f4ff' }), R.L.roof(.4));
    R.walls(K.rect(-13.5, my0 + 16, 27.4, 5.4, 0), g - .4, g + .2, Lst, g - .4);
    R.cyl(-14, my0 + 16, .8, 0, g - .4, 10, Lst);
    // where it lands on the far side of Shadow Lane: a glazed stair and lift tower against the existing building
    R.box(-30, my0 + 16, 0, 6, 7, g + 6.4, 0, R.facade('glass', { H: g + 6.4, lit: .6, coat: .2, albedo: '#5a6a7a', light: '#f0f4ff' }), R.L.roof(.4));
    R.box(-30, my0 + 16, g + 6.4, 6.6, 7.6, .6, 0, Lst, Lst);
    var gar = R.fp(K.rect(102, 22, 54, 34, 0), { h: 16, kind: 'parking' }); R.parking(gar);
    R.site([[-4, -8], [132, -8], [132, 44], [-4, 44]], { feather: 12 });
    return R.finish();
  }
});
