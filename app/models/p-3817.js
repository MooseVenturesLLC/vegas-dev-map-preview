/* Aria Hotel-Casino Renovations (id 3817), Tourism, Under Construction. Picture: _photos/3817/hero.jpg (a remodelled
   guest room with a view of the Strip; nothing of the outside). Aria itself is modelled by hand in the Guide (place
   'aria'); this file adds only the construction touch at the project point. */
VDMModels.define('3817', {
  name: 'Aria Hotel-Casino Renovations',
  archetype: 'renovation',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'GRADE A for what is shown. A remodel of more than 3,200 guest rooms inside the existing Aria tower (project record; ' +
    'the only picture is a finished room). Nothing changes outside, and the Guide draws Aria itself by hand (its place ' +
    'aria), so the finished project is that building and the finished form is the outline alone, on the podium roof ' +
    'west of the main tower where the map\'s eastward view sees it. Design first (2026-12-22): the hoist, the lit ' +
    'stripped floors and the roof laydown of the old work-site form are kept only for the work-site view (&forms=site).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff' });
    var PI = Math.PI, pod = 20, uc = R.status === 'uc';
    /* design first: the finished remodel is Aria as it stands (the Guide's own model; the rooms change inside), so the finished
       form is the outline alone; the old work dressing below is kept only for the work-site view (&forms=site) */
    if (uc) {
    // the main tower's west face (map data, local metres), north to south: the face the map's eastward view sees
    var face = [[-58.2, -0.2], [-58.9, -23.8], [-57.9, -36.9], [-55.7, -49.7], [-51.7, -64.5], [-46.8, -77.3]];
    var out = R.sidePts(face, -.35);                                                 // a hair proud of the glass, outside (west)

    /* ---- the hoist up the west face, standing on the podium roof ---- */
    R.hoist(-58.8, -30, pod, 121, -PI / 2, { car1: pod + 1.5, car2: 84 });
    R.box(-63.5, -30, pod, 5, 4, 3, 0, R.L.paint('#8a8c90', .04), R.L.paint('#5a5c60', .02));           // its landing gate and motor house

    /* ---- floors being stripped: bright work light behind the glass ---- */
    var bays = R.along(out, 4.2);
    [[96.2, .5], [99.5, .32], [129.2, .45]].forEach(function (f) { bays.forEach(function (p) { if (R.rand() < .3) return;
      R.box(p.x, p.y, f[0] + .6, 3.9, .06, 2.1, p.rot, R.L.light(R.rand() < .7 ? '#f2f6ff' : '#ffe8c8', f[1] * (.7 + .5 * R.rand()))); }); });

    /* ---- the laydown on the podium roof ---- */
    var ox = -84, oy = -44, yd = K.rect(4 + ox, -6 + oy, 34, 22, 0);
    R.cap(yd, [], pod + .06, R.L.concrete(.03, '#6a6660'));
    R.walls(yd, pod, pod + 2.2, R.L.hoard(2.2, '#28323e', 8, '#fff0d8'), pod);
    R.walls(yd.slice().reverse(), pod, pod + 2.2, R.L.concrete(.01, '#5a5650'), pod);
    var Lcab = R.facade('plain', { H: 2.8, albedo: '#d8d4cc', color: '#ffd9a8' }), Lw = R.L.light('#ffe4c0', .9);
    [[-6, 0, pod], [-6, 0, pod + 2.8]].forEach(function (c) { R.box(c[0] + ox, c[1] + oy, c[2], 3, 10, 2.8, 0, Lcab, R.L.concrete(.03, '#8a8680'));
      [-3, 1].forEach(function (w) { R.box(c[0] + ox - 1.52, c[1] + oy + w, c[2] + 1.1, .05, 1.4, 1, 0, Lw, Lw); }); });
    [['#8a3a2a', 4, -1], ['#2a5a8a', 4, -4], ['#5a6a3a', 12, -1]].forEach(function (k) { R.box(k[1] + ox, k[2] + oy, pod, 6.1, 2.4, 2.6, 0, R.L.paint(k[0], .06), R.L.paint(k[0], .04)); });
    R.box(14 + ox, -12 + oy, pod, 5, 2.4, 1.6, 0, R.L.paint('#d8a020', .08), R.L.paint('#2a2622', .02), true);       // the skip
    [[-10 + ox, -15 + oy], [19 + ox, 3 + oy]].forEach(function (q) { R.member([q[0], q[1], pod], [q[0], q[1], pod + 9], .25, .25, R.L.paint('#45464a', .02));
      R.box(q[0], q[1], pod + 8.6, 2, .5, .7, Math.atan2(-6 + oy - q[1], 4 + ox - q[0]) + PI / 2, R.L.light('#f2f4ff', 3.5), R.L.paint('#2a2b2e', .02));
      R.glow(q[0] + (4 + ox - q[0]) * .4, q[1] + (-6 + oy - q[1]) * .4, pod + .3, 14, 10, 0, '#eef0ff', .2); });
    R.glowLine(yd, 5, pod + .2, R.cat, .16, true);
    for (var i = 0; i < 4; i++) { var a = yd[i], b = yd[(i + 1) % 4]; R.member([a[0], a[1], pod + .12], [b[0], b[1], pod + .12], .6, .1, R.L.light(R.cat, 1.6)); }

    }
    /* ---- the site outline (at street level it lies under the Guide's podium; the lit line on the roof shows it) ---- */
    R.site(K.rect(-80, -50, 40, 30, 0), { pad: false });
    return R.finish();
  }
});
