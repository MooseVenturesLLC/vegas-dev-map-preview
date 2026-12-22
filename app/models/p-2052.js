/* Greenlink Nevada, Las Vegas Area Portion (id 2052), Non-Tourism, Under Construction. Pictures: _photos/2052/hero.jpg (the
   Greenlink logo by NV Energy), _photos/2052/gallery-1.jpg (a map of Nevada: Greenlink West 525 kV from the Northwest
   Substation at Las Vegas to Yerington, Greenlink North across the state). Research (see notes-E.md): the Las Vegas segment
   runs from the Northwest Substation to the Harry Allen Substation, on the valley's north-west edge; the federal plan of
   development lists 525 kV steel monopole and steel pole H-frame structures. */
VDMModels.define('2052', {
  name: 'Greenlink Nevada - Las Vegas Area Portion',
  archetype: 'infrastructure (transmission line works: a staging yard)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'The map point stands in a commercial block in the west valley, far from the line itself (the Las Vegas segment ' +
    'runs from the Northwest Substation to the Harry Allen Substation on the valley\'s north-west edge), so no tower is ' +
    'drawn here: a line of towers through these streets would be invented. Modelled instead as the modest, typical trace ' +
    'of the work in town: a fenced staging yard on the open parking east of the buildings, about 46 x 56 m, with ' +
    'conductor reels, galvanised steel monopole sections laid out (the plan of development names steel monopoles), a ' +
    'boom truck, pickups, a site cabin and work lights. Nothing at the point is cleared. Sizes are assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef0f4' });
    var PI = Math.PI, i, cx = 96, cy = 6;
    var Lgalv = R.L.paint('#b4b8be', .12), Lwood = R.L.paint('#7a5a3c', .05), Lreel = R.L.paint('#6a4e34', .04);

    var yard = K.rect(cx, cy, 46, 56, 0);
    R.cap(yard, [], .1, R.L.concrete(.02, '#6e685e'));
    R.hoarding(yard, { h: 2.0, spacing: 14, color: '#3a4450' });

    /* conductor reels standing on their rims, axis east-west */
    function reel(x, y, r, w) {
      R.pipe([x - w / 2 + .15, y, r + .25], [x + w / 2 - .15, y, r + .25], r * .8, Lreel, { seg: 16 });
      [-1, 1].forEach(function (e) { R.pipe([x + e * (w / 2 - .12), y, r + .25], [x + e * w / 2, y, r + .25], r + .25, Lwood, { seg: 18, caps: true }); });
    }
    for (i = 0; i < 6; i++) reel(cx - 14 + (i % 3) * 5.5, cy + 16 - Math.floor(i / 3) * 6.5, 1.9, 2.4);

    /* tapered galvanised monopole sections laid on timber dunnage */
    function section(x, y, len, r0, r1) {
      var n = 4; for (var k = 0; k < n; k++) { var a = x - len / 2 + k * len / n, b = a + len / n, rr = r0 + (r1 - r0) * (k + .5) / n;
        R.pipe([a, y, r0 + .3], [b, y, r0 + .3], rr, Lgalv, { seg: 14, caps: k === 0 || k === n - 1 }); }
      [-len * .3, len * .3].forEach(function (d) { R.box(x + d, y, 0, .3, 3, .3, 0, Lwood, Lwood); });
    }
    section(cx + 2, cy - 4, 24, 1.05, .8); section(cx + 2, cy - 8, 24, .95, .7); section(cx + 4, cy - 12, 20, .8, .6); section(cx + 4, cy - 16, 20, .8, .6);
    section(cx - 2, cy - 20, 22, 1.0, .75);

    /* a boom truck lifting a section, pickups, the cabin, the lights */
    R.machine('truck', cx + 14, cy + 14, -PI / 2, { color: '#e8e6e0' });
    R.member([cx + 14, cy + 12, 3.2], [cx + 6, cy + 4, 14], .5, .6, R.L.paint('#d8b020', .1));
    R.member([cx + 6, cy + 4, 14], [cx + 6, cy + 4, 8], .05, .05, R.L.paint('#888', .02));
    [[cx - 16, cy - 22, .2], [cx - 10, cy - 22, .1]].forEach(function (q) { R.box(q[0], q[1], .3, 5.4, 2.0, 1.5, q[2], R.L.paint('#f2f2ee', .06), R.L.paint('#e8e8e4', .05)); });
    R.box(cx + 15, cy - 20, 0, 9, 3, 2.8, PI / 2, R.L.paint('#d8d6d0', .06), R.L.paint('#8a8a86', .03));
    R.box(cx + 13.48, cy - 20, 1.2, 4.6, .05, .9, PI / 2, R.L.light('#ffe6c4', .9));
    [[cx - 22, cy + 27], [cx + 22, cy - 27]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 8, aim: Math.atan2(cy - q[1], cx - q[0]), k: .1 }); });

    R.site(yard, { feather: 6, pad: false });
    return R.finish();
  }
});
