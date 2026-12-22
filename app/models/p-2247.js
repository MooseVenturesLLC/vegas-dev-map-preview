/* Flamingo Hotel and Casino Renovations (id 2247), Tourism, Under Construction. Pictures: _photos/2247/hero.jpg (the new
   bar with tabletop gaming), _photos/2247/gallery-1.jpg (the new lift lobby); interiors only. The Flamingo itself is
   modelled by hand in the Guide (place 'flamingo'); this file adds only the construction touch at the project point. */
VDMModels.define('2247', {
  name: 'Flamingo Hotel and Casino Renovations',
  archetype: 'renovation',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'GRADE A for what is shown. An interior renovation (lobby, a new bar with tabletop gaming, Bugsy\'s Bar, restaurants) ' +
    'of the Flamingo as it stands; both pictures are interiors and no outside work was found published. The Guide draws ' +
    'the Flamingo itself by hand (its place flamingo), so the finished project is that building and the finished form is ' +
    'the outline alone, round the Strip front of the casino block where the new lobby is (positions from the map data). ' +
    'Design first (2026-12-22): the scaffold, hoist, sidewalk shed and roof laydown of the old work-site form are kept ' +
    'only for the work-site view (&forms=site).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8d0' });
    var PI = Math.PI, H = 23.1, xf = -217.5, uc = R.status === 'uc';           // the front block's roof; its Strip face (west)
    /* design first: the finished renovation is the Flamingo as it stands (the Guide's own model), so the finished form is the
       outline alone; the old work dressing below is kept only for the work-site view (&forms=site) */
    if (uc) {

    /* ---- the scaffold over the entrance facade, the hoist ---- */
    R.scaffold([[xf, 22], [xf, -22]], 7.5, H + 1.2, { open: true, off: .6 });
    R.hoist(xf - .6, -26, 0, H + 1, -PI / 2, { car1: 1.5, car2: 14 });

    /* ---- the covered sidewalk shed along the frontage ---- */
    var x0 = xf - 1.5, x1 = xf - 6.5, y0 = -30, y1 = 30, Lp = R.L.paint('#8a8c90', .05);
    for (var y = y0; y <= y1; y += 5) { R.member([x0, y, 0], [x0, y, 3.6], .25, .25, Lp); R.member([x1, y, 0], [x1, y, 3.6], .25, .25, Lp); }
    R.box((x0 + x1) / 2, 0, 3.6, x0 - x1 + .6, y1 - y0 + .6, .45, 0, R.L.hoard(.45, '#2c2a36', 6, '#fff0d8'), R.L.concrete(.03, '#6a6660'));
    R.cap(K.rect((x0 + x1) / 2, 0, x0 - x1, y1 - y0, 0), [], 3.58, R.L.light('#fff2e0', .8), true);
    R.walls([[x1, y0], [x1, y1]].reverse(), 4.05, 5.6, R.L.hoard(1.55, '#c83a7a', 8, '#fff0d8'), 4.05, 0, true);   // printed panel over the shed
    R.glow((x0 + x1) / 2 - 2, 0, .2, 8, 34, 0, '#ffe8c8', .22);

    /* ---- the laydown on the front block's roof ---- */
    var yd = K.rect(-188, 45, 24, 16, 0);
    R.cap(yd, [], H + .06, R.L.concrete(.03, '#6a6660'));
    R.walls(yd, H, H + 2.2, R.L.hoard(2.2, '#2c2a36', 8, '#fff0d8'), H);
    R.walls(yd.slice().reverse(), H, H + 2.2, R.L.concrete(.01, '#5a5650'), H);
    var Lcab = R.facade('plain', { H: 2.8, albedo: '#d8d4cc', color: '#ffd9a8' }), Lw = R.L.light('#ffe4c0', .9);
    [0, 2.8].forEach(function (z) { R.box(-195, 47, H + z, 3, 9, 2.8, 0, Lcab, R.L.concrete(.03, '#8a8680'));
      [-2.5, 1.5].forEach(function (w) { R.box(-196.52, 47 + w, H + z + 1.1, .05, 1.4, 1, 0, Lw, Lw); }); });
    [['#7a3a5a', -186, 49], ['#2a5a8a', -186, 45.5], ['#6a6a62', -186, 42]].forEach(function (k) { R.box(k[1], k[2], H, 6.1, 2.4, 2.6, 0, R.L.paint(k[0], .06), R.L.paint(k[0], .04)); });
    R.box(-179, 41, H, 4.5, 2.4, 1.6, 0, R.L.paint('#d8a020', .08), R.L.paint('#2a2622', .02), true);
    R.member([-199, 38, H], [-199, 38, H + 8], .25, .25, R.L.paint('#45464a', .02)); R.box(-199, 38, H + 7.6, 2, .5, .7, PI / 4, R.L.light('#f2f4ff', 3.4), R.L.paint('#2a2b2e', .02));
    R.glow(-190, 44, H + .3, 14, 10, 0, '#eef0ff', .18);
    for (var i = 0; i < 4; i++) { var a = yd[i], b = yd[(i + 1) % 4]; R.member([a[0], a[1], H + .12], [b[0], b[1], H + .12], .6, .1, R.L.light(R.cat, 1.6)); }

    }
    /* ---- the site outline round the Strip front (solid: under construction) ---- */
    R.site(K.rect(-200, 0, 40, 80, 0), { pad: false });
    return R.finish();
  }
});
