/* Triple 7 Fremont (id 2047), Non-Tourism, Planned. Pictures: _photos/2047/hero.png (the front elevation drawing, levels
   marked), _photos/2047/gallery-1.jpg (the rendering at dusk from the street corner). */
VDMModels.define('2047', {
  name: 'Triple 7 Fremont',
  archetype: 'residential tower on a parking podium',
  status: 'Planned',
  clear: 70,
  rot: -28,
  note: 'Researched (sources in notes-C.md): WDG Limited\'s Triple 7 Fremont "will include 338 multifamily units and 9,230 ' +
    'square feet of commercial space", and the site was rezoned to T6 Urban Core, which "allows for a maximum height of 20 ' +
    'stories". No new pictures were found beyond the site\'s elevation and rendering. They show a wide residential slab ' +
    'on a five level podium: grey panel with a dark stone base, shopfronts and a lit entry at street level, long horizontal ' +
    'parking openings, two tall dark sign panels reading 777 FREMONT; white above with grey vertical bands, two stacks of ' +
    'balconies either side of the centre and balconies on both ends, a darker band of floors at the top under a tan ' +
    'cornice, and a slim tan and bronze frame round a dark glass slot in the middle that rises above the roof. Assumed: ' +
    '20 storeys in all (the zoning limit; five podium levels and 15 above), podium 84 x 46 m and 19 m, slab 76 x 22 m, ' +
    'about 66 m to the roof and 72 m to the top of the frame. Long side along Fremont Street, the signed front facing it, ' +
    'in the south-west corner of Fremont and 8th (street data). Planned: a dashed site outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' });
    var i, j, f;
    var cx = -18, PW = 84, PD = 46, PH = 19;                       // podium
    var pr = K.rect(cx, -2, PW, PD, 0), py0 = -2 - PD / 2, py1 = -2 + PD / 2, px0 = cx - PW / 2, px1 = cx + PW / 2;

    /* ---- podium: dark stone base with shops, grey parking levels with long openings, two sign towers ---- */
    var Lgrey = R.L.concrete(.03, '#b0b1b4'), Lgrey2 = R.L.concrete(.03, '#bcbdc0'), Lstone = R.L.concrete(.03, '#5a5856');
    R.walls(pr, 0, 5.4, R.facade('podium', { H: 5.4, color: '#ffd9a8', albedo: '#6a6662' }), 0);
    R.front = 0; // shopfronts via frontage below
    R.walls(K.offset(pr, -.25), 5.4, 6.2, Lstone, 5.4);
    R.walls(pr, 6.2, PH, Lgrey, 6.2);
    // the long parking openings: rows of dark slots in the grey panel, three levels, broken by solid piers
    var Lslot = R.L.concrete(.02, '#24262a');
    for (j = 0; j < 3; j++) { var yb = 8.2 + j * 3.6;
      for (i = 0; i < pr.length; i++) { var A = pr[i], B = pr[(i + 1) % pr.length], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), nx = dy / l * .08, ny = -dx / l * .08;
        for (var t = 4; t + 8 < l - 3; t += 11.5) { var t1 = t + 8;
          R.walls([[A[0] + dx * t / l + nx, A[1] + dy * t / l + ny], [A[0] + dx * t1 / l + nx, A[1] + dy * t1 / l + ny]], yb, yb + 1.7, Lslot, yb, 0, true); } } }
    R.walls(K.offset(pr, -.18), PH - .8, PH + 1.0, Lgrey2, PH - .8);       // the cap band
    R.cap(K.offset(pr, .2), [], PH + .02, R.L.mat('#8e8a84'));
    // two sign towers on the front: dark panels, taller than the podium, the name in white
    [cx - 22, cx + 26].forEach(function (sx) {
      R.box(sx, py1 + .9, 0, 14, 2.2, PH + 3.5, 0, R.L.concrete(.03, '#3e3c3a'), R.L.concrete(.03, '#3a3836'));
      R.box(sx - 7.6, py1 + .9, 0, 1.2, 2.6, PH + 3.5, 0, Lstone, Lstone); R.box(sx + 7.6, py1 + .9, 0, 1.2, 2.6, PH + 3.5, 0, Lstone, Lstone);
      R.sign(sx, py1 + .9, 9.5, 11, 4.2, Math.PI, { name: '777 FREMONT', out: 1.15, k: 1.4 });
      R.walls([[sx - 7, py1 + 2.05], [sx + 7, py1 + 2.05]], PH + 3.3, PH + 3.5, R.L.light('#fff2dc', 1.2), PH + 3.3, 0, true);
    });
    // the end wraps: a dark stone pier on each corner
    [[px0, py0], [px1, py0], [px1, py1], [px0, py1]].forEach(function (c) { R.box(c[0], c[1], 0, 2.4, 2.4, PH + 1, 0, Lstone, Lstone); });
    R.canopy(K.rect(cx + 2, py1 + 4, 16, 7, 0), 4.6, 5.3, { color: '#ffffff', soffit: .9, pool: .3 });   // the lit entry

    /* ---- the slab: white with grey bands and balconies, darker top floors, tan cornice ---- */
    var tw = 76, td = 22, tcx = cx + 2, tcy = -1, nf = 15, st = 3.1, y0 = PH, top = y0 + nf * st;
    var tx0 = tcx - tw / 2, tx1 = tcx + tw / 2, ty0 = tcy - td / 2, ty1 = tcy + td / 2;
    var slab = K.rect(tcx, tcy, tw, td, 0);
    R.tower(slab, top - 2 * st, { base: y0, facade: 'stone', style: 2, lit: .55, crown: 0, parapet: 0, roof: 'none', albedo: '#e8e8ea', wash: .7, fb: y0 });
    R.tower(K.offset(slab, -.3), top, { base: top - 2 * st, facade: 'glass', lit: .55, crown: 0, parapet: 1.4, plant: .5, albedo: '#3c4656', coat: .3, fb: y0 });
    // tan cornice band
    R.walls(K.offset(slab, -.7), top + .6, top + 2.2, R.L.concrete(.03, '#a8886a'), top + .6);
    R.band(K.offset(slab, -.7), K.offset(slab, .2), top + 2.2, top + 2.2, R.L.concrete(.03, '#8c7258'));
    // grey vertical bands on the long faces (the elevation's darker stripes)
    var Lband = R.L.concrete(.03, '#a6a8ae');
    [-31, -21, -12, 12, 21, 31].forEach(function (u) { [[ty0 - .3, 1], [ty1 + .3, -1]].forEach(function (s) {
      R.box(tcx + u, s[0], y0, 1.6, .6, nf * st - 2 * st, 0, Lband, Lband); }); });
    // balconies: two stacks either side of the centre on both long faces, and on both ends
    var Lsl = R.L.concrete(.03, '#cfcfd0'), Lrail = R.L.concrete(.03, '#6a6e76');
    for (f = 1; f < nf - 2; f++) { var yy = y0 + f * st;
      [-26, -16.5, 16.5, 26].forEach(function (u) { [[ty0 - .8, -1], [ty1 + .8, 1]].forEach(function (s) {
        R.box(tcx + u, s[0], yy - .2, 3.6, 1.6, .2, 0, Lsl, Lsl); R.box(tcx + u, s[0] + s[1] * .78, yy, 3.6, .05, 1.0, 0, Lrail, Lrail); }); });
      [-6, 0, 6].forEach(function (v) { [[tx0 - .8, -1], [tx1 + .8, 1]].forEach(function (s) {
        R.box(s[0], tcy + v, yy - .2, 1.6, 3.6, .2, 0, Lsl, Lsl); R.box(s[0] + s[1] * .78, tcy + v, yy, .05, 3.6, 1.0, 0, Lrail, Lrail); }); }); }

    /* ---- the centre frame: a dark glass slot in a tan and bronze surround, lit, rising above the roof ---- */
    var Ltan = R.L.concrete(.03, '#c9a888'), Lbr = R.L.concrete(.03, '#6e5a48');
    [ty1, ty0].forEach(function (yf, k) { var sg = k ? -1 : 1, yo = yf + sg * .9;
      R.box(tcx - 5.2, yo, y0, 2.0, 1.8, nf * st + 6, 0, Ltan, Ltan); R.box(tcx + 5.2, yo, y0, 2.0, 1.8, nf * st + 6, 0, Ltan, Ltan);
      R.box(tcx, yo, top + 4.6, 12.4, 1.8, 1.4, 0, Ltan, Ltan);
      R.box(tcx - 3.2, yo - sg * .3, y0, 1.0, 1.2, nf * st + 3.5, 0, Lbr, Lbr); R.box(tcx + 3.2, yo - sg * .3, y0, 1.0, 1.2, nf * st + 3.5, 0, Lbr, Lbr);
      R.walls(sg > 0 ? [[tcx - 2.6, yf + .25], [tcx + 2.6, yf + .25]] : [[tcx + 2.6, yf - .25], [tcx - 2.6, yf - .25]], y0 + 1, top + 3.5,
        R.facade('glass', { H: nf * st, lit: .15, coat: .5, albedo: '#1e2228' }), y0, 0, true);
      // the warm cove light inside the surround
      R.walls(sg > 0 ? [[tcx - 4.1, yf + 1.85], [tcx + 4.1, yf + 1.85]] : [[tcx + 4.1, yf - 1.85], [tcx - 4.1, yf - 1.85]], top + 3.0, top + 3.25, R.L.light('#ffe0b8', 1.4), top, 0, true);
      R.glow(tcx, yf + sg * 2, y0 + .3, 8, 3, 0, '#ffd9a8', .2);
    });
    R.box(tcx, tcy, top, 12.4, td + 3.6, 6, 0, Ltan, R.L.roof(.4));

    /* ---- the street: Fremont in front with lamps, trees, the site ---- */
    R.treeRow([[px0 + 4, py1 + 6], [px1 - 4, py1 + 6]], 13, 'tree', { h: 6 });
    R.trees([[px0 - 5, py0 + 6], [px0 - 5, py0 + 20]], 'tree', { h: 6 });
    R.hedge([[px0 + 3, py1 + 3], [cx - 30, py1 + 3]], 0, 1.2, .9);
    R.site(K.rect(cx, -2, PW + 12, PD + 12, 0), { padColor: '#232326', feather: 16 });
    return R.finish();
  }
});
