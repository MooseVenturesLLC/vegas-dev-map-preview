/* CSN Northwest Campus, Building One (id 2036), Non-Tourism, Planned. Pictures: _photos/2036/ (the college mark, an older
   concept rendering, a site map). Research (notes-I.md, pictures in _photos/2036/research/): the architect's renderings of
   the Center for Excellence in Public Safety, "a 62,750-square-foot, two-story facility": a tall light grey ribbed metal
   box, a long black-framed glass band on the upper floor under a dark fascia, cantilevered over a recessed ground floor of
   wood-tone slats and dark perforated screen walls, a blue perforated panel at a corner, the main entrance under a deep
   flat canopy with a wood soffit and a yellow band, the college mark on the grey panels, all on a raised plinth with
   terraced planters, stairs and a wide banded campus mall. */
VDMModels.define('2036', {
  name: 'CSN Northwest Campus - Building One Development',
  archetype: 'college building',
  status: 'Planned',
  clear: 70,
  rot: 0,
  note: 'Placed from the newspaper site map: a block about 48 x 75 m running north to south just west of the map point, ' +
    'south of the campus roundabout, between Durango Drive and Grand Montecito Parkway, north of Elkhorn Road. Built from ' +
    'the architect\'s renderings: two storeys, a grey metal box about 19 m high rising behind a 12.5 m main mass whose upper floor ' +
    'is a black-framed glass band, the entrance with its deep wood-soffit canopy at the north-west corner facing the ' +
    'campus mall, the blue screen panel and the college mark on the north front. Assumed: the footprint from the map, ' +
    'storey heights (5 m and 5 m) and which corner holds the entrance. The driving course and future buildings are not ' +
    'drawn. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f2ee', material: { stone: '#c9cbcc', glass: '#24282c', coat: .3, light: '#f2f4f8' } });
    var PI = Math.PI, cx = -14, cy = 6, W = 48, D = 75, pl = 1.2;
    var Lgrey = R.facade('stone', { H: 16, lit: 'blank', albedo: '#c8cacb', wash: .7, fb: 0 });
    var Lblk = R.L.paint('#1e2124', .04), Lwood = R.L.paint('#9a6a40', .06), Lgl = R.facade('glass', { H: 5, lit: .55, albedo: '#34404c', coat: .4, light: '#f6f2ea' });

    /* ---- the plinth and the mall ---- */
    var plinth = K.rect(cx, cy, W + 16, D + 16, 0);
    R.walls(plinth, 0, pl, R.L.mat('concrete'), 0); R.paving(plinth, { y: pl - .1, kerb: false, color: '#c4beb2', size: 1.2 });
    R.paving(K.rect(cx, cy + D / 2 + 34, 90, 44, 0), { color: '#c4beb2', size: 1.5, band: 7 });
    // stairs up to the plinth on the north
    for (var st = 0; st < 6; st++) R.box(cx - 8, cy + D / 2 + 8 + 2.8 - st * .45, 0, 22, .45, pl * (st + 1) / 6, 0, R.L.concrete(.04, '#cfcac0'), R.L.concrete(.04, '#cfcac0'));

    /* ---- the grey high box (south and east) ---- */
    var hb = K.rect(cx + 6, cy - 10, W - 12, D - 20, 0);
    R.walls(hb, pl, 19, Lgrey, pl);
    R.cap(hb, [], 19, R.L.roof(.6)); R.plant(K.offset(hb, 3), [], 19, { density: .5, skylights: 0 });
    for (var r = 0; r < 26; r++) R.member([cx + 6 + (W - 12) / 2 + .05, cy - 10 - (D - 20) / 2 + 2 + r * 2.1, pl], [cx + 6 + (W - 12) / 2 + .05, cy - 10 - (D - 20) / 2 + 2 + r * 2.1, 19], .08, .12, R.L.concrete(.04, '#b4b6b8'));

    /* ---- the main mass: recessed ground floor, the black-framed glass band, the dark fascia ---- */
    var main = K.rect(cx, cy, W, D, 0), inner = K.offset(main, 2.2);
    R.walls(inner, pl, pl + 5, R.facade('glass', { H: 5, lit: .45, albedo: '#2a2a28', coat: .2, light: '#fff0dc' }), pl);
    R.box(cx - W / 2 + 2.6, cy - 10, pl, .5, 40, 4.2, 0, Lwood, Lwood);                         // wood slat base on the west
    R.box(cx, cy - D / 2 + 2.6, pl, W - 8, .5, 4.2, 0, R.L.mesh('#2a2c2e', .35, .1), Lblk);        // dark perforated screen wall
    R.walls(main, pl + 5, pl + 5.8, Lblk, pl + 5);
    R.cap(main, [], pl + 5, Lblk, true);
    R.walls(main, pl + 5.8, pl + 10, Lgl, pl + 5.8);
    for (var m = 0; m <= 30; m++) { var t = m / 30;
      R.member([cx - W / 2 - .06, cy - D / 2 + D * t, pl + 5.8], [cx - W / 2 - .06, cy - D / 2 + D * t, pl + 10], .14, .25, Lblk);
      if (m <= 19) R.member([cx - W / 2 + W * m / 19, cy + D / 2 + .06, pl + 5.8], [cx - W / 2 + W * m / 19, cy + D / 2 + .06, pl + 10], .14, .25, Lblk); }
    R.walls(main, pl + 10, pl + 11.6, Lblk, pl + 10);
    R.cap(K.offset(main, .3), [], pl + 11.6, R.L.roof(.5));
    R.walls(K.offset(main, .5).slice().reverse(), pl + 11.6, pl + 12.4, Lblk, pl + 11.6); R.walls(main, pl + 11.6, pl + 12.4, Lblk, pl + 11.6);

    /* ---- the north-west entrance: two-storey glass, a yellow band, the deep wood-soffit canopy ---- */
    var ex = cx - W / 2 + 8, ey = cy + D / 2;
    R.box(ex, ey + 1, pl, 14, 2, 10, 0, R.facade('glass', { H: 10, lit: .7, albedo: '#262a2e', coat: .2, light: '#fff2dc' }), Lblk);
    R.box(ex - 1, ey + 2.1, pl + 4.6, 10, .2, 1.4, 0, R.L.paint('#e0c820', .06), R.L.paint('#e0c820', .06));
    R.box(ex - 4, ey + 8, pl + 10.4, 30, 18, 1.2, 0, R.L.paint('#4a4c52', .05), R.L.paint('#5a5c62', .05));
    R.cap(K.rect(ex - 4, ey + 8, 30, 18, 0), [], pl + 10.38, R.L.paint('#a8744a', .04), true);
    R.glow(ex - 4, ey + 8, pl + .2, 16, 10, 0, '#ffe2c0', .12);
    // the blue perforated panel and the college mark on the north front
    R.box(cx - W / 2 + .2, cy + D / 2 - 12, pl + 1, .5, 14, 6, 0, R.L.mesh('#2a52c8', .3, .12), R.L.paint('#2a52c8', .04));
    R.sign(cx + 12, cy + D / 2 + .25, pl + 6.5, 9, 2.6, 0, { name: 'CSN', color: '#2a4aa8', style: 'painted' });

    /* ---- planting: terraced planters, trees along the mall and the plinth ---- */
    R.treeRow([[cx - W / 2 - 4, cy - D / 2], [cx - W / 2 - 4, cy + D / 2]], 10, 'tree', { h: 6.5, color: '#4f7036', y0: pl });
    R.treeRow([[cx - 40, cy + D / 2 + 16], [cx + 40, cy + D / 2 + 16]], 11, 'tree', { h: 6.5, color: '#4f7036' });
    R.treeRow([[cx - 40, cy + D / 2 + 52], [cx + 40, cy + D / 2 + 52]], 11, 'tree', { h: 6, color: '#6a3a4a' });
    for (var k = 0; k < 4; k++) R.box(cx + W / 2 + 6, cy - 24 + k * 16, 0, 5, 12, .9, 0, R.L.concrete(.04, '#b8b2a8'), R.L.lawn('#5a6a3a'));
    R.site(K.rect(cx, cy + 14, 104, 130, 0), { feather: 16, padColor: '#6a5e50' });
    return R.finish();
  }
});
