/* SNWA Paradise Hills Pumping Station and Pipeline Project (id 2070), Non-Tourism, Planned. Picture: _photos/2070/hero.png
   (the water authority's logo only, no rendering). Modelled from the description: a new pumping station and pipeline. */
VDMModels.define('2070', {
  name: 'SNWA Paradise Hills Pumping Station and Pipeline Project',
  archetype: 'infrastructure (pumping station)',
  status: 'Planned',
  clear: 0,
  rot: 0,
  offset: [40, 190],
  note: 'No rendering is published (the picture is the water authority logo). Known: a "35 MG pumping station west of ' +
    'Nevada State University" with "22,000 linear feet of pipeline interconnecting the pumping station" (water ' +
    'authority), built on city of Henderson land, opening at 35 mgd with room to grow to 65 mgd (trade press, 2025). ' +
    'Drawn as a typical large valley pumping station, kept plain: a pump hall of tan split-face block with a low ' +
    'standing-seam metal roof, piers, louvres, roll-up doors and a clerestory (assumed 72 x 28 m, 12 m to the eaves), an ' +
    'electrical building, a transformer yard, three surge tanks, large pipes into the hall, valve vaults, a lit block ' +
    'wall and gate, and the pipeline easement leaving the site. It stands on the open land north of the basin at the map ' +
    'point (the point itself is on the basin\'s edge in the map data); nothing nearby is cleared. Layout assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#c9ae88', light: '#ffe6c8' } });
    var PI = Math.PI;
    var Lblock = R.L.concrete(.13, '#cdb28c'), LblockB = R.L.concrete(.08, '#b89c78');
    var Lseam = R.L.shell('#7a6a58', .05, 1.2), Lpipe = R.L.paint('#5a80aa', .14), Lsteel = R.L.paint('#8a8e94', .05), Lgrav = R.L.concrete(.012, '#5a5248');

    /* horizontal cylinder (pipe or tank) between two points at centre height h, radius r */
    function tube(x0, y0, x1, y1, h, r, L, both) {
      var dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
      R.surface(function (s, t) { var a = t * 2 * PI; return [x0 + dx * s + nx * Math.cos(a) * r, y0 + dy * s + ny * Math.cos(a) * r, h + Math.sin(a) * r]; }, 1, 14, L, { from: [(x0 + x1) / 2, (y0 + y1) / 2, h], both: both });
    }

    /* ---- the pump hall ---- */
    var hx = -10, hy = 10, hw = 72, hd = 28, eave = 12;
    R.walls(K.rect(hx, hy, hw, hd, 0), 0, eave, Lblock, 0);
    R.walls(K.offset(K.rect(hx, hy, hw, hd, 0), -.12), 0, 1.4, LblockB, 0);                               // darker block base course
    R.walls(K.offset(K.rect(hx, hy, hw, hd, 0), -.12), eave - 1.0, eave - .6, LblockB, eave - 1.0);       // a band under the eaves
    R.gable(hx, hy, hw + 1.4, hd + 1.4, 0, eave, 3.2, Lseam, { pediment: Lblock });
    // tall louvres and roll-up doors on the long south face, lamps over the doors
    for (var i = 0; i < 6; i++) { var x = hx - hw / 2 + 8 + i * 11.2;
      if (i === 1 || i === 4) { R.box(x, hy - hd / 2 - .06, 0, 6, .1, 6.5, 0, R.L.paint('#a8a49c', .05)); R.box(x, hy - hd / 2 - .35, 7.0, .6, .5, .25, 0, R.L.light('#ffe6c4', 2.2)); R.glow(x, hy - hd / 2 - 5, .2, 6, 5, 0, '#ffdcae', .14); }
      else R.box(x, hy - hd / 2 - .06, 4, 3.2, .1, 6.5, 0, R.L.paint('#6a6660', .03)); }
    // a bridge crane hint: clerestory glow line high on the north face
    for (i = 0; i < 9; i++) R.box(hx - hw / 2 + 6 + i * 7.5, hy + hd / 2 + .06, 8.6, 4.6, .1, 1.4, 0, R.L.light('#fff0d8', .5));
    [-1, 1].forEach(function (sd) { for (var j = 0; j <= 6; j++) R.box(hx - hw / 2 + 2.4 + j * (hw - 4.8) / 6, hy + sd * (hd / 2 + .3), 0, 1.0, .6, eave, 0, LblockB, LblockB); });

    /* ---- the electrical building and transformer yard ---- */
    R.walls(K.rect(-28, -42, 40, 14, 0), 0, 6.5, R.L.concrete(.12, '#cfb796'), 0);
    R.cap(K.rect(-28, -42, 40, 14, 0), [], 6.5, R.L.roof(.3)); R.walls(K.offset(K.rect(-28, -42, 40, 14, 0), -.12), 6.5, 7.3, LblockB, 6.5);
    R.plant(K.rect(-28, -42, 30, 8, 0), [], 6.5, { density: .8, skylights: 0, blocks: 0 });
    R.cap(K.rect(22, -42, 36, 20, 0), [], .08, R.L.mat('gravel'));
    [[12, -42], [24, -42], [36, -42]].forEach(function (q) {   // transformers: tank, radiators, bushings
      R.box(q[0], q[1], 0, 4.2, 3.2, 3.6, 0, R.L.paint('#6c7278', .05), R.L.plant(1));
      R.box(q[0] + 2.6, q[1], .4, 1.0, 2.8, 3.0, 0, R.L.paint('#5a6066', .03));
      for (var b = -1; b <= 1; b++) R.member([q[0] - .8, q[1] + b * .9, 3.6], [q[0] - .8, q[1] + b * .9, 5.6], .3, .3, R.L.paint('#c8c0b0', .1)); });
    [[8, -50], [40, -50], [8, -34], [40, -34]].forEach(function (q) { R.member([q[0], q[1], 0], [q[0], q[1], 11], .5, .5, Lsteel); });
    R.member([8, -50, 11], [40, -50, 11], .4, .5, Lsteel); R.member([8, -34, 11], [40, -34, 11], .4, .5, Lsteel);
    R.floodlight(46, -56, { h: 10, aim: PI * .8, k: .1 });

    /* ---- surge tanks on saddles, and the big pipes rising into the hall ---- */
    [0, 1, 2].forEach(function (k) { var y = 48 + k * 9;
      tube(20, y, 46, y, 3.8, 3.2, R.L.paint('#d4d0c8', .1));
      [24, 42].forEach(function (x) { R.box(x, y, 0, 1.2, 5, 1.2, 0, R.L.concrete(.03, '#9e988c')); }); });
    tube(-110, 15, -46, 15, 1.4, 1.3, Lpipe); tube(-110, 5, -46, 5, 1.4, 1.3, Lpipe);
    [[-80, 10], [-60, 10]].forEach(function (q) { R.box(q[0], q[1], 0, 6, 18, 1.0, 0, R.L.concrete(.04, '#a8a296'), R.L.concrete(.03, '#8e887c')); });   // valve vault lids
    tube(26, -4, 64, -4, 1.2, 1.1, Lpipe); tube(64, -4, 64, -64, 1.2, 1.1, Lpipe);

    /* ---- the grounds: gravel, a block wall and gate, desert trees, the drive, the pipeline easement ---- */
    var yard = K.rect(-20, 4, 190, 150, 0);
    R.pad(yard, { color: '#9a9286', feather: 6, alpha: .8 });
    R.walls(K.offset(yard, -.2), 0, 2.6, R.L.concrete(.06, '#b8a07e'), 0);
    R.walls(yard.slice().reverse(), 0, 2.6, R.L.concrete(.03, '#a48c6a'), 0);
    R.along(K.offset(yard, -.2).concat([K.offset(yard, -.2)[0]]), 24).forEach(function (p) { R.box(p.x, p.y, 2.6, .6, .6, .3, 0, R.L.light('#ffe2bc', 1.6)); R.glow(p.x, p.y, .15, 5, 5, 0, '#ffd6a0', .07); });
    R.road([[-20, -71], [-20, -96]], 9, { lanes: 0 });
    R.box(-20, -71.2, 0, 9, .2, 2.2, 0, R.L.paint('#5a5c60', .03));
    R.trees([[-90, -60], [-70, -60], [30, -60], [70, -60], [-100, 70], [70, 70], [-100, -20]], 'tree', { h: 6, color: '#5a6438' });
    R.pad([[-110, -3], [-180, -3], [-262, 22], [-258, 48], [-180, 23], [-110, 23]], { color: '#9a8a72', feather: 8, alpha: .5 });
    R.along([[-112, 22], [-180, 22], [-258, 47]], 40).forEach(function (p) { R.box(p.x, p.y, 0, .25, .25, 1.6, 0, R.L.paint('#d8b030', .06)); });

    R.site(yard, { feather: 18 });
    return R.finish();
  }
});
