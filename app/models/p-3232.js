/* The Oscar (id 3232), Non-Tourism, Under Construction. Pictures: _photos/3232/hero.jpg (dusk, from above the street: a
   wing end of dark brown frames with glass balconies, the white wing behind, the pool deck between), _photos/3232/gallery-1.jpg
   (daylight from the street corner: two white seven storey wings with brown balcony ends, a one storey base between them
   carrying the pool deck, palms along the street). */
VDMModels.define('3232', {
  name: 'The Oscar',
  archetype: 'mid-rise apartments around a pool deck',
  status: 'Under Construction',
  clear: 62,
  rot: 0,
  note: 'The pictures show a seven storey apartment block in white panel with punched windows, shaped as a U: two wings ' +
    'and a back bar round a courtyard that opens to the street over a one storey base, whose roof is the pool deck ' +
    '(pool, loungers, glass rail). Each wing end facing the street is a deep grid of dark brown frames with glass ' +
    'balconies on every floor. The record gives seven storeys and 236 units. Research: CEDARst Cos., $82 million, "236-unit, seven-story", on "a 1.12-acre plot" at Alta and South ' +
    'Tonopah drives, with "a pool deck" (sources in notes-C.md); the developer\'s renderings match the site\'s. Assumed: ' +
    'wings 20 m deep and 68 m long, a 26 m courtyard, 3.2 m floors over a 4.5 m ground floor, about 24 m high; the open side faces Alta Drive (north), the ' +
    'west wing along Tonopah Drive (street data). Under construction: the lower floors clad, the top two floors as bare ' +
    'frame with the brown frames not yet on, two tower cranes, site lights and hoarding, a solid site outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' });
    var uc = R.status === 'uc', i, j, f, PI = Math.PI;
    var st = 3.2, g = 4.5, nf = 7, top = g + (nf - 1) * st, clad = uc ? g + 4 * st : top;
    var X0 = -42, X1 = 24, Y1 = 42, Y0 = -26, WD = 20;            // overall U: 66 x 68 m, the 1.12 acre lot
    var wW = K.rect(X0 + WD / 2, (Y0 + Y1) / 2, WD, Y1 - Y0, 0), wE = K.rect(X1 - WD / 2, (Y0 + Y1) / 2, WD, Y1 - Y0, 0);
    var bar = K.rect((X0 + X1) / 2, Y0 + 9, X1 - X0 - 2 * WD + .2, 18, 0);
    var opt = { facade: 'stone', style: 2, lit: .55, crown: 0, parapet: 1.0, plant: .5, albedo: '#ecebe8', wash: .8 };
    [wW, wE, bar].forEach(function (r) {
      if (uc) R.tower(r, top, Object.assign({}, opt, { uc: { clad: clad, frame: top, storey: st, lights: 4 } }));
      else R.tower(r, top, opt);
    });

    /* ---- the wing ends on the street: dark brown frames, glass balconies, the wall set back behind them ---- */
    var Lbr = R.L.concrete(.03, '#7a4a30'), Lbr2 = R.L.concrete(.03, '#643c28'), Lrail = R.L.light('#d8e4ec', .12), Lsl = R.L.concrete(.03, '#84583c');
    [X0, X1 - WD].forEach(function (xa) {
      var xb = xa + WD, yf = Y1 + .1, ytop = clad;
      R.walls([[xa + .3, yf + .02], [xb - .3, yf + .02]].reverse(), g, ytop, R.facade('glass', { H: ytop - g, lit: .7, coat: .1, albedo: '#2c3036', light: '#ffe2c0' }), g, 0, true);
      for (i = 0; i <= 6; i++) { var xp = xa + i * WD / 6; R.member([xp, yf + 1.0, g], [xp, yf + 1.0, ytop + .6], i % 6 ? .35 : .7, 2.0, i % 2 ? Lbr : Lbr2); }
      for (f = 1; f <= nf; f++) { var yy = g + (f - 1) * st; if (yy > ytop + .1) break;
        R.box((xa + xb) / 2, yf + 1.0, yy - .35, WD, 2.0, .35, 0, Lsl, Lsl);
        if (yy > g + .5 && yy < ytop - .5) R.walls([[xb, yf + 1.95], [xa, yf + 1.95]], yy, yy + 1.05, Lrail, yy, 0, true); }
      R.box((xa + xb) / 2, yf + 1.0, ytop, WD + .6, 2.4, .9, 0, Lbr, Lbr);
    });
    // the same brown frames on the outer ends facing the back (south), a little shallower
    [X0, X1 - WD].forEach(function (xa) { for (i = 0; i <= 6; i++) { var xp = xa + i * WD / 6; R.member([xp, Y0 - .7, g], [xp, Y0 - .7, clad + .6], .35, 1.4, Lbr2); }
      for (f = 2; f <= nf; f++) { var yy = g + (f - 1) * st; if (yy > clad) break; R.box(xa + WD / 2, Y0 - .7, yy - .3, WD, 1.4, .3, 0, Lsl, Lsl); } });

    /* ---- the base between the wings: one storey, white piers, glazed amenity rooms, the pool deck on its roof ---- */
    var base = K.rect((X0 + X1) / 2, Y1 - 13, X1 - X0 - 2 * WD + .2, 26, 0), bx0 = X0 + WD, bx1 = X1 - WD;
    R.walls(base, 0, g + .6, R.facade('glass', { H: g, lit: .9, coat: .1, albedo: '#3a3a3a', light: '#ffdcb4' }), 0);
    for (i = 0; i <= 5; i++) { var bxp = bx0 + 1 + i * (bx1 - bx0 - 2) / 5; R.box(bxp, Y1 + .6, 0, 1.6, 1.4, g + .6, 0, R.L.concrete(.03, '#eeece8'), R.L.concrete(.03, '#eeece8')); }
    R.walls(K.offset(base, -.3), g - .2, g + 1.2, R.L.concrete(.03, '#eeece8'), g - .2);
    R.deck(K.offset(base, .4), [], g + .6, .02, '#a49a8a');
    var pool = K.rect((bx0 + bx1) / 2, Y1 - 12, 18, 7, 0);
    R.pool(pool, g + .6, { halo: .14 }); R.loungers(pool, g + .6, { spacing: 2.4 });
    R.walls(K.offset(base, -.2), g + 1.2, g + 2.3, R.L.light('#cfe2ea', .1), g + 1.2);       // the glass rail
    R.trees([[bx0 + 3, Y1 - 3], [bx1 - 3, Y1 - 3]], 'tree', { h: 4, y0: g + .6 });
    // the open courtyard behind the deck, at grade, with planting
    R.lawn(K.rect((bx0 + bx1) / 2, Y0 + 27, bx1 - bx0 - 2, 14, 0), [], .1, '#3d5233');

    /* ---- street: palms and trees along Alta and Tonopah ---- */
    R.treeRow([[X0 - 4, Y1 + 6], [X1 + 6, Y1 + 6]], 9, 'palm', { h: 11 });
    R.treeRow([[X0 - 6, Y0], [X0 - 6, Y1]], 11, 'tree', { h: 6 });

    if (uc) {
      R.crane(X0 + 10, Y0 + 40, { y0: 0, h: top + 22, jib: 52, rot: -PI * .15 });
      R.crane(X1 - 10, Y0 + 10, { y0: 0, h: top + 16, jib: 44, rot: PI * .85, color: '#d8d8d4' });
      R.hoist(X1 + .8, Y0 + 30, 0, top + 2, 0);
      [[X0 - 10, Y0 - 10], [X1 + 10, Y0 - 10], [X1 + 10, Y1 + 4]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, k: .12 }); });
      R.hoarding([[X0 - 3, Y0 - 4], [X1 + 4, Y0 - 4], [X1 + 4, Y1 + 3]], { open: true, h: 2.4, spacing: 12 });
      R.machine('mixer', X1 + 14, Y0 + 2, PI / 2); R.machine('truck', X1 + 14, Y0 + 26, PI / 2);
    }
    R.site(K.rect((X0 + X1) / 2, (Y0 + Y1) / 2, X1 - X0 + 16, Y1 - Y0 + 14, 0), { feather: 14 });
    return R.finish();
  }
});
