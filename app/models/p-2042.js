/* Neon Museum (id 2042), Tourism, Planned. Picture: _photos/2042/hero.jpg (the museum's logo only: no building shown). */
VDMModels.define('2042', {
  name: 'Neon Museum',
  archetype: 'museum and sign yard on top of a parking garage',
  status: 'Planned',
  clear: 60,
  rot: -28,
  note: 'The site\'s only picture is the museum logo. Research (sources in notes-C.md): the plan announced in July 2024 put ' +
    'the museum on "the ninth and 10th floors" of a proposed parking garage at Art Way and Boulder Avenue, with 60,000 sq ft ' +
    'of outdoor display and 47,000 sq ft indoors, a $45 million move; this is the plan the record describes and the one ' +
    'modelled. In December 2026 the press reported that the museum, Boyd Gaming and the city signed a letter of intent for ' +
    'a different site at Main Street and Stewart Avenue, and that the garage plan "appears to have gone south"; no design ' +
    'has been published for either. No drawing of the garage exists either, so its form is a typical one: eight levels of ' +
    'open decks with concrete spandrels and two cores, the museum\'s indoor floors as a glass ninth floor and a dark ' +
    'panel tenth floor on half the plate, and the sign yard on the open decks above, restored signs in neon colours with ' +
    'no names. Assumed: 92 x 62 m, about 40 m to the upper deck. Turned to the Arts District grid (152 degree line in ' +
    'the street data). Planned: a dashed site outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe0c0', material: { stone: '#3a3a40', glass: '#2a2c30', coat: .2, light: '#ffe0c0' } });
    var i, j, PI = Math.PI, rnd = R.rand;

    /* ---- the parking garage: eight levels of open decks, stair and lift cores ---- */
    var GW = 92, GD = 62, g1 = 4.6, st = 3.1, P = g1 + 7 * st, F9 = P + .6, F10 = F9 + 5.2, TOP = F10 + 5.2;
    var gr = K.rect(0, 0, GW, GD, 0), x0 = -GW / 2, x1 = GW / 2, y0 = -GD / 2, y1 = GD / 2;
    R.walls(gr, 0, g1, R.facade('podium', { H: g1, color: '#ffd9b0', albedo: '#6e6a66' }), 0);
    var Lslab = R.L.concrete(.03, '#bdb8b0'), Lopen = R.L.concrete(.015, '#1e1f22');
    for (i = 0; i < 7; i++) { var yb = g1 + i * st;
      R.walls(K.offset(gr, .9), yb, yb + st, Lopen, yb);                                   // the dark open deck behind
      R.walls(gr, yb + 1.9, yb + st + .02, Lslab, yb + 1.9); }                              // the spandrel at each level
    for (i = 0; i <= 12; i++) { var cxp = x0 + i * GW / 12; R.box(cxp, y0 + .3, g1, .7, .6, P - g1, 0, Lslab, Lslab); R.box(cxp, y1 - .3, g1, .7, .6, P - g1, 0, Lslab, Lslab); }
    for (j = 0; j <= 8; j++) { var cyp = y0 + j * GD / 8; R.box(x0 + .3, cyp, g1, .6, .7, P - g1, 0, Lslab, Lslab); R.box(x1 - .3, cyp, g1, .6, .7, P - g1, 0, Lslab, Lslab); }
    [[x0 + 5, y0 + 5], [x1 - 5, y1 - 5]].forEach(function (c) { R.box(c[0], c[1], 0, 8, 8, TOP + 3, 0, R.L.concrete(.03, '#a8a49c'), R.L.roof(.5)); });
    R.cap(K.offset(gr, .2), [], P + .6, R.L.concrete(.03, '#5a5650'));

    /* ---- the museum on the ninth and tenth floors: a dark panel box, a glass front, the name ---- */
    var m9 = K.rect(0, 0, GW, GD, 0), m10 = K.rect(-GW / 4, 0, GW / 2, GD, 0);
    R.walls(m9, F9, F10, R.facade('glass', { H: 5.2, lit: .7, coat: .15, albedo: '#2e2c2a', light: '#ffe2c0' }), F9);
    R.walls(m10, F10, TOP, R.L.shell('#3a3a40', .08, 2.6, '#ffe0c0'), F10);
    R.walls([[0, y0 - .1], [-GW / 2, y0 - .1]].reverse(), F10 + .6, TOP - .6, R.facade('glass', { H: 4, lit: .8, coat: .12, albedo: '#3a3430', light: '#ffe2c0' }), F10, 0, true);
    R.cap(K.offset(m10, .2), [], TOP, R.L.concrete(.03, '#4a4844'));
    R.sign(-GW / 4, y0 - .3, TOP + .6, 30, 2.6, 0, { name: 'THE NEON MUSEUM', style: 'letters', color: '#ff4a5a', k: 1.6 });
    R.box(-GW / 4, y0 + .1, TOP, 32, .4, 3.6, 0, R.L.concrete(.03, '#1c1c20'), R.L.concrete(.03, '#1c1c20'));
    R.walls(K.offset(gr, -.2), F10 - .2, F10 + 1.1, R.L.concrete(.03, '#4a4844'), F10 - .2);              // the deck parapet
    R.walls(K.offset(m10, -.2), TOP - .1, TOP + 1.1, R.L.concrete(.03, '#4a4844'), TOP - .1);

    // the sign yard: restored signs along paths on a deck at height Y (all heights are lifted by DY while it is drawn)
    var DY = 0, mv = R.M.v, gp = R.G.p;
    R.M.v = function (x, h, y) { var a = Array.prototype.slice.call(arguments); a[1] = h + DY; return mv.apply(this, a); };
    gp.push = function (x, h, z) { return Array.prototype.push.call(this, x, h + DY, z); };
    var signYard = function (yx, yy, YW, YD, ni, nj) {
      var i, j;
      R.cap(K.rect(yx, yy, YW, YD, 0), [], .06, R.L.concrete(.025, '#6a645c'));
      var Lpath = R.L.concrete(.03, '#9a9288'); R.ribbon([[yx - YW / 2 + 2, yy], [yx + YW / 2 - 2, yy]], 3.0, .09, Lpath);
      var cols = ['#ff3048', '#ff7a1a', '#ffd23a', '#38e070', '#30c8ff', '#4a6cff', '#c040ff', '#ff48b0', '#ffffff'];
      var pick = function () { return cols[Math.floor(rnd() * cols.length)]; };
      var Lpost = R.L.paint('#3a3a3e', .03), Lback = R.L.concrete(.03, '#2c2c30');
      var spots = [];
      for (i = 0; i < ni; i++) for (j = 0; j < nj; j++) { var sx = yx - YW / 2 + 8 + i * (YW - 16) / (ni - 1) + (rnd() - .5) * 4, sy = yy - YD / 2 + 8 + j * (YD - 16) / (nj - 1) + (rnd() - .5) * 4;
        if (Math.abs(sy - yy) < 4 || Math.abs(sx - yx) < 4) continue; spots.push([sx, sy]); }
      spots.forEach(function (p, k) {
        var t = k % 6, c = pick(), c2 = pick(), rot = (rnd() - .5) * 1.2, h;
        if (t === 0) {   // tall pylon with a neon-outlined cabinet
          h = 9 + rnd() * 6; R.member([p[0], p[1], 0], [p[0], p[1], h * .55], .5, .5, Lpost);
          R.box(p[0], p[1], h * .55, 4.5, .8, h * .45, rot, R.L.led(1, c, .9), Lback);
          R.box(p[0], p[1], h + .1, 1.2, 1.2, 1.4, rot, R.L.light(c2, 1.6), R.L.light(c2, 1.6));
        } else if (t === 1) {   // an arrow of bulbs
          h = 4 + rnd() * 3; var L = R.L.light(c, 1.5), ca = Math.cos(rot), sa = Math.sin(rot);
          R.member([p[0] - ca * 5, p[1] - sa * 5, h], [p[0] + ca * 4, p[1] + sa * 4, h], .35, .5, L);
          R.member([p[0] + ca * 5, p[1] + sa * 5, h], [p[0] + ca * 2.6, p[1] + sa * 2.6, h + 1.8], .3, .4, L); R.member([p[0] + ca * 5, p[1] + sa * 5, h], [p[0] + ca * 2.6, p[1] + sa * 2.6, h - 1.8], .3, .4, L);
          R.member([p[0], p[1], 0], [p[0], p[1], h], .3, .3, Lpost);
        } else if (t === 2) {   // starburst
          h = 5 + rnd() * 4; var Ls = R.L.light(c, 1.7);
          R.member([p[0], p[1], 0], [p[0], p[1], h], .3, .3, Lpost);
          for (var a = 0; a < 8; a++) { var an = a / 8 * PI, r = a % 2 ? 1.4 : 2.4;
            R.member([p[0] - Math.cos(an) * r * Math.cos(rot), p[1] - Math.cos(an) * r * Math.sin(rot), h - Math.sin(an) * r], [p[0] + Math.cos(an) * r * Math.cos(rot), p[1] + Math.cos(an) * r * Math.sin(rot), h + Math.sin(an) * r], .18, .18, Ls); }
        } else if (t === 3) {   // oval board on two legs
          h = 3; var w = 6 + rnd() * 3; R.member([p[0] - 1.5, p[1], 0], [p[0] - 1.5, p[1], h], .3, .3, Lpost); R.member([p[0] + 1.5, p[1], 0], [p[0] + 1.5, p[1], h], .3, .3, Lpost);
          var ring = []; for (var q = 0; q < 18; q++) { var aq = q / 18 * 2 * PI; ring.push([p[0] + Math.cos(aq) * w / 2 * Math.cos(rot), p[1] + Math.cos(aq) * w / 2 * Math.sin(rot), h + 1.8 + Math.sin(aq) * 1.8]); }
          for (q = 0; q < 18; q++) R.member(ring[q], ring[(q + 1) % 18], .22, .22, R.L.light(c, 1.6));
          R.box(p[0], p[1], h + .6, w * .7, .3, 2.4, rot, R.L.led(1, c2, .7), Lback);
        } else if (t === 4) {   // letter boards on the ground, leaning
          for (var m = 0; m < 3; m++) { var mx = p[0] + (m - 1) * 2.6 * Math.cos(rot), my = p[1] + (m - 1) * 2.6 * Math.sin(rot);
            R.box(mx, my, 0, 2.2, .5, 2.6 + rnd(), rot, R.L.led(1, m % 2 ? c : c2, .8), Lback); }
        } else {   // a big shell or crown shape like the logo's arches, on a low base
          h = 3.5; var Lc = R.L.light(c, 1.5), pts = [];
          for (var u = 0; u <= 12; u++) { var tu = u / 12, ang = tu * PI; pts.push([p[0] + (tu - .5) * 9 * Math.cos(rot), p[1] + (tu - .5) * 9 * Math.sin(rot), h + Math.sin(ang) * 4.5]); }
          for (u = 0; u < 12; u++) R.member(pts[u], pts[u + 1], .3, .3, Lc);
          R.box(p[0], p[1], 0, 6, 1.2, h, rot, Lback, Lback);
        }
        R.glow(p[0], p[1], .12, 7, 7, 0, c, .14);
      });
    };
    DY = F10; signYard(GW / 4, 0, GW / 2 - 2, GD - 2, 4, 4);
    DY = TOP; signYard(-GW / 4, 0, GW / 2 - 4, GD - 4, 4, 4);
    DY = 0;
    R.glow(0, y0 - 6, .2, GW * .4, 6, 0, '#ffd2a0', .15);
    R.treeRow([[x0, y0 - 5], [x1, y0 - 5]], 11, 'tree', { h: 6 });
    R.site(K.rect(0, 0, GW + 10, GD + 10, 0), { feather: 14 });
    return R.finish();
  }
});
