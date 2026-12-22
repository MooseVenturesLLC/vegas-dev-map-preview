/* Arida Solar Center (id 3035), Non-Tourism, Planned. Picture: _photos/3035/hero.jpg (the developer's logo only, no
   rendering). Modelled from the description: a utility-scale solar photovoltaic and battery storage facility in southern
   Laughlin Township feeding the regional grid. */
VDMModels.define('3035', {
  name: 'Arida Solar Center',
  archetype: 'infrastructure (solar field and battery storage)',
  status: 'Planned',
  clear: 120,
  rot: 0,
  offset: [-40, 120],
  note: 'No rendering is published (the picture is the developer logo). A utility-scale plant covers far more ground than ' +
    'a map model can; modelled is part of it at the map point: four blocks, each about 440 x 380 m, of single-axis tracker ' +
    'rows running north-south (assumed 6 m apart, modules about 2.3 m wide at 2 m), inverter stations among them, a ' +
    'battery storage yard of 40 white enclosures, a project substation with transformers and gantries, a control ' +
    'building, a perimeter fence, and the first towers of the line to the grid. The trackers are drawn turned about 40 ' +
    'degrees toward the low western sun, as single-axis trackers stand at sunset. Capacity is listed as 370 MW ' +
    '(cleanview.co); a plant of that size covers far more land than this block. The block is set just north of the ' +
    'existing power line corridor seen in the map data. Sizes and layout are assumed and typical.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: { stone: '#d8d4cc', light: '#eef2ff' } });
    var PI = Math.PI;
    var Lpv = R.L.solar(), Lfr = R.L.paint('#8a8e94', .03), Lwhite = R.L.concrete(.1, '#e4e6e8'), Lsteel = R.L.paint('#9a9ea4', .05);

    /* ---- the tracker field: rows north-south, split into tables, a service road between the two halves ---- */
    var tilt = 40 * PI / 180, ca = Math.cos(tilt), sa = Math.sin(tilt);   // trackers turned toward the low western sun
    var pitch = 6, n = 0, Lgr = R.L.mat('#8a7c66');
    function block(x0, x1, y0, y1) {
      var ym = (y0 + y1) / 2;
      for (var x = x0; x <= x1; x += pitch) {
        [[y0, ym - 6], [ym + 6, y1]].forEach(function (seg) {
          for (var y = seg[0]; y < seg[1] - 1; y += 46) { var ye = Math.min(seg[1], y + 44);
            (function (x, y, ye) { R.surface(function (u, t) { return [x + (t - .5) * 2.3 * ca, y + (ye - y) * u, 2.2 + (t - .5) * 2.3 * sa]; }, 1, 1, Lpv, { from: [x + 30, (y + ye) / 2, -10] }); })(x, y, ye);
            R.member([x, y + 1, 1.9], [x, ye - 1, 1.9], .18, .18, Lfr); n++; }
        });
      }
      R.ribbon([[x0 - 10, ym], [x1 + 10, ym]], 8, .06, Lgr);
    }
    // four blocks of trackers, gravel service roads between them
    block(-300, 140, -190, 190); block(-760, -320, -190, 190); block(-760, -320, 222, 602); block(-300, 140, 222, 602);
    var x1 = 140;
    R.ribbon([[x1 + 14, -200], [x1 + 14, 612]], 8, .06, Lgr); R.ribbon([[-310, -200], [-310, 612]], 8, .06, Lgr); R.ribbon([[-770, 206], [150, 206]], 8, .06, Lgr);
    // inverter stations: small skids with a lamp, along the service road
    [-260, -180, -100, -20, 60].forEach(function (xi) { [-4.5, 4.5].forEach(function (sd) {
      R.box(xi, sd * 1.6, 0, 6, 2.4, 2.6, 0, Lwhite, R.L.plant(1)); R.box(xi + 3.1, sd * 1.6, 2.2, .3, .3, .2, 0, R.L.light('#fff0dc', 2)); R.glow(xi + 4, sd * 3, .15, 5, 4, 0, '#fff0dc', .08); }); });

    /* ---- the battery storage yard: rows of white enclosures with their cooling units ---- */
    var bx = 210, by = 90;
    R.cap(K.rect(bx, by, 90, 120, 0), [], .07, R.L.mat('gravel'));
    for (var r = 0; r < 8; r++) for (var c = 0; c < 5; c++) { var ex = bx - 34 + c * 17, ey = by - 48 + r * 13;
      R.box(ex, ey, .3, 12.2, 2.6, 2.9, 0, Lwhite, R.L.concrete(.06, '#cfd1d3'));
      R.box(ex + 6.4, ey, .3, .6, 2.2, 2.4, 0, R.L.paint('#b8bcc0', .05));
      if ((r + c) % 3 === 0) R.box(ex - 6.15, ey + .8, 2.6, .2, .2, .15, 0, R.L.light('#8fd0ff', 1.8)); }
    R.walls(K.rect(bx, by, 96, 126, 0), 0, 2.4, R.L.lattice('#9a9ea4', .12, .8), 0);
    [[bx - 48, by - 63], [bx + 48, by + 63], [bx + 48, by - 63], [bx - 48, by + 63]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 10, aim: Math.atan2(by - q[1], bx - q[0]), k: .1 }); });

    /* ---- the substation: transformers, gantries and bus, a control building ---- */
    var sx = 220, sy = -90;
    R.cap(K.rect(sx, sy, 80, 64, 0), [], .07, R.L.mat('gravel'));
    [[sx - 18, sy + 6], [sx + 4, sy + 6]].forEach(function (q) {
      R.box(q[0], q[1], 0, 7, 5, 5, 0, R.L.paint('#6c7278', .05), R.L.plant(1));
      R.box(q[0] + 4.4, q[1], .5, 1.6, 4.6, 4.2, 0, R.L.paint('#5a6066', .03));
      for (var b = -1; b <= 1; b++) R.member([q[0] - 1.5, q[1] + b * 1.4, 5], [q[0] - 1.5, q[1] + b * 1.4, 8.2], .4, .4, R.L.paint('#c8c0b0', .1)); });
    [-30, -6, 18].forEach(function (gx) { [-12, 22].forEach(function (gy) { R.member([sx + gx, sy + gy, 0], [sx + gx, sy + gy, 16], .6, .6, Lsteel); });
      R.member([sx + gx, sy - 12, 16], [sx + gx, sy + 22, 16], .5, .7, Lsteel); });
    R.member([sx - 30, sy - 4, 15], [sx + 18, sy - 4, 15], .2, .2, Lsteel); R.member([sx - 30, sy + 14, 15], [sx + 18, sy + 14, 15], .2, .2, Lsteel);
    R.walls(K.rect(sx + 26, sy - 22, 18, 10, 0), 0, 4.2, R.L.concrete(.12, '#d6d2c8'), 0); R.cap(K.rect(sx + 26, sy - 22, 18, 10, 0), [], 4.2, R.L.roof(.3));
    R.box(sx + 26, sy - 27.06, 1.4, 6, .1, 1.2, 0, R.L.light('#ffe6c4', .7)); R.box(sx + 26, sy - 27.3, 3.6, .4, .3, .2, 0, R.L.light('#ffe6c4', 2));
    R.walls(K.rect(sx, sy, 84, 68, 0), 0, 2.4, R.L.lattice('#9a9ea4', .12, .8), 0);
    R.floodlight(sx - 42, sy - 34, { h: 10, aim: PI / 4, k: .1 }); R.floodlight(sx + 42, sy + 34, { h: 10, aim: -PI * .75, k: .1 });

    /* ---- the line to the grid: lattice towers heading east ---- */
    [[300, -96], [360, -96]].forEach(function (q) { var hgt = 32;
      [[-3, -3], [3, -3], [3, 3], [-3, 3]].forEach(function (f) { R.member([q[0] + f[0], q[1] + f[1], 0], [q[0] + f[0] * .3, q[1] + f[1] * .3, hgt], .35, .35, Lsteel); });
      R.member([q[0], q[1] - 9, hgt - 4], [q[0], q[1] + 9, hgt - 4], .5, .6, Lsteel); R.member([q[0], q[1], hgt - 8], [q[0], q[1], hgt + 2], .5, .5, Lsteel);
      R.box(q[0], q[1], hgt + 2, .4, .4, .4, 0, R.L.red(3, 1.5)); });
    [-8, 0, 8].forEach(function (o) { R.member([sx + 18, sy - 4 + o * .5 + 9, 15], [300, -96 + o, 27], .08, .08, R.L.paint('#5a5c60', .02)); R.member([300, -96 + o, 27], [360, -96 + o, 27], .08, .08, R.L.paint('#5a5c60', .02)); });

    /* ---- the perimeter fence and the access road ---- */
    var fence = K.rect(-240, 205, 1100, 850, 0);
    R.walls(fence, 0, 2.2, R.L.lattice('#8a8e94', .1, .8), 0);
    R.road([[x1 + 14, -260], [x1 + 14, -212]], 8, { lanes: 0 });
    R.site(fence, { feather: 30, padColor: '#24211d' });
    return R.finish();
  }
});
