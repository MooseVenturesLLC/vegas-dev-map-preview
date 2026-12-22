/* Campus Village (id 1471), Non-Tourism, Planned. Picture: _photos/1471/hero.jpg (street view from Maryland Parkway: two
   white residential towers with dark grey balcony bays and red edge fins over a dark grey podium with tall art panels;
   on the right an office block whose street face is framed by a deep red portal and crossed by white diagonal braces,
   glass behind; a white mid-rise with punched windows behind it; palms along the street). */
VDMModels.define('1471', {
  name: 'Campus Village',
  archetype: 'mid-rise and tower housing over a retail podium, with an office block',
  status: 'Planned',
  clear: 85,
  rot: 3.4,
  offset: [14, 1],
  note: 'The rendering shows, from the street: two white residential towers (alternating white precast and dark grey ' +
    'balcony bays, red fins at the edges) on a three floor dark grey podium with tall art panels and shops; to the right an ' +
    'office block with a deep red portal frame and white X braces over a glass front; behind it a white mid-rise with ' +
    'punched windows. Placed on the open lot between Maryland Parkway, University Avenue and Harmon Avenue, turned 3.4 degrees to ' +
    'run with the parkway. Assumed: Maryland Parkway along the west side (the project is across the street ' +
    'from the university, on a 3.4 acre lot per the press, its west face set back from the east kerb); podium about 11 m; main tower about 19 floors (62 m), the second tower about 17 floors (56 m), ' +
    'each about 62 x 20 m and 50 x 20 m; office block about 8 floors (34 m), 36 x 30 m; mid-rise 7 floors (24 m). ' +
    'Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1e2', material: { stone: '#ebe7e0', light: '#fff1e2', podium: '#4a4c52', glass: '#3a4250', coat: .3 } });
    var PI = Math.PI, st = 3.2, podH = 11;
    var Lred = R.L.paint('#c4282a', .1), Lwhite = R.L.concrete(.1, '#f2f0ec'), Lslab = R.L.concrete(.12, '#d8d6d2');
    var Lgrey = function (H) { return R.facade('glass', { H: H, lit: .5, albedo: '#3c4048', coat: .2, light: '#ffe8cc' }); };

    /* ---- the podium along the street: dark grey panels, shopfronts, a roof deck ---- */
    var pod = R.fp(K.rect(-22, 18, 52, 74, 0), { h: podH, kind: 'casino' });
    R.mass(pod, { facade: 'podium', color: '#ffe0b8', albedo: '#4a4c52', frontage: .7, parapet: 1, roof: 'flat', plant: .2 });
    // tall art panels on the podium's street face (lit, as the rendering's banners)
    R.box(-48.4, 2, 1.5, 7, .4, 15, PI / 2, R.L.light('#f4f2ee', .55), R.L.concrete(.05, '#ddd'));
    R.box(-48.4, -12, 1, 6, .4, 9, PI / 2, R.L.light('#e2457e', .55), R.L.concrete(.05, '#ddd'));
    for (var p = 0; p < 5; p++) R.box(-48.5, 14 + p * 9.5, 3, 6.5, .3, 7, PI / 2, R.L.paint('#2e3036', .04), R.L.paint('#2e3036', .04));

    /* ---- tower A (main) and tower B: white precast, dark grey balcony bays, red fins ---- */
    function tower(cx, cy, w, d, rot, top, bays) {
      var ring = K.rect(cx, cy, w, d, rot);
      R.tower(ring, top, { base: podH, facade: 'stone', style: 2, lit: .38, crown: 0, parapet: 1.2, plant: .4, wash: 1.2, albedo: '#eeebe5' });
      var c = Math.cos(rot), s = Math.sin(rot), nx = s, ny = -c;   // the long face on the right of rot
      [1, -1].forEach(function (sd) {
        bays.forEach(function (b) {
          var ox = cx + c * b[0] + nx * sd * (d / 2 + .7), oy = cy + s * b[0] + ny * sd * (d / 2 + .7);
          R.box(ox, oy, podH, b[1], 1.4, top - podH - st, rot, Lgrey(top - podH - st), R.L.concrete(.05, '#9a9894'));
          for (var f = 1; f * st < top - podH - st; f++) R.box(ox + nx * sd * .75, oy + ny * sd * .75, podH + f * st - .25, b[1], .3, .25, rot, Lslab, Lslab);
          // red fins either side of the bay
          [-1, 1].forEach(function (e) { var fx = ox + c * e * (b[1] / 2 + .4), fy = oy + s * e * (b[1] / 2 + .4);
            R.member([fx, fy, podH], [fx, fy, top + 1.2], .5, 2.2, Lred); });
        });
      });
      // red fins on the end corners
      K.rect(cx, cy, w + 1, d + 1, rot).forEach(function (q) { R.member([q[0], q[1], podH], [q[0], q[1], top + 1.2], .7, .7, Lred); });
    }
    tower(-34, 20, 58, 20, PI / 2, podH + 16 * st + 2.8, [[-16, 12], [8, 14]]);
    tower(26, 38, 50, 19, 0, podH + 14 * st + 2.2, [[-12, 12], [12, 12]]);
    // tower B's own podium wing behind the street block
    var podB = R.fp(K.rect(26, 36, 48, 30, 0), { h: podH, kind: 'casino' });
    R.mass(podB, { facade: 'podium', color: '#ffe0b8', albedo: '#4a4c52', frontage: .4, parapet: 1, plant: .2 });
    // the roof deck of the podium between the towers: a pool and planting
    R.pool(K.rect(-8, 18, 6, 16, 0), podH + 1.05);
    R.trees([[-6, 4], [-6, 32], [-12, 40]], 'tree', { h: 4.5, y0: podH + 1 });

    /* ---- the office block: glass, a deep red portal on the street face, white X braces ---- */
    var oc = [-30, -38], ow = 34, od = 32, oH = 34;
    R.tower(K.rect(oc[0], oc[1], ow, od, 0), oH, { facade: 'glass', lit: .55, crown: 0, parapet: .8, plant: .5, albedo: '#34404e', coat: .3,
      podium: { h: 6, facade: 'podium', color: '#ffe2bc' }, frontage: .8 });
    // horizontal floor bands (the rendering's dark spandrel lines)
    for (var f = 1; f < 8; f++) R.walls(K.offset(K.rect(oc[0], oc[1], ow, od, 0), -.15), 6 + f * 3.5 - .3, 6 + f * 3.5 + .25, R.L.concrete(.06, '#5a5e66'), 0);
    // red portal: a deep frame standing proud of the west face
    var fx = oc[0] - ow / 2 - 2.2, y0 = oc[1] - od / 2 - 1, y1 = oc[1] + od / 2 + 1;
    R.box(fx, y0, 0, 4.4, 2.2, oH + 3, 0, Lred, Lred);
    R.box(fx, y1, 9, 4.4, 2.2, oH + 3 - 9, 0, Lred, Lred);
    R.box(fx, (y0 + y1) / 2, oH + .6, 4.4, y1 - y0 + 2.2, 2.4, 0, Lred, Lred);
    R.box(oc[0] - ow / 2 + 2, y1, 7, ow / 2, 1.4, 2.2, 0, Lred, Lred);   // red soffit band over the corner entrance
    // white braces across the frame: an X and two flanking diagonals
    var bx = fx - .4, Lb = Lwhite;
    R.member([bx, y0 + 3, 0], [bx, y1 - 3, oH], 1.0, 1.4, Lb);
    R.member([bx, y1 - 4, 0], [bx, y0 + 3, oH], 1.0, 1.4, Lb);
    R.member([bx, y0 + 3, 0], [bx, (y0 + y1) / 2 - 3, oH], .9, 1.2, Lb);
    R.member([bx, y1 - 4, 0], [bx, (y0 + y1) / 2 + 4, oH], .9, 1.2, Lb);
    // the corner kiosk canopy (orange posts in the rendering)

    /* ---- the white mid-rise behind: punched windows ---- */
    R.tower(K.rect(28, -30, 40, 30, 0), 7 * 3.3 + 1, { facade: 'stone', style: 2, lit: .4, crown: 0, parapet: 1, plant: .5, albedo: '#efece6', wash: .9 });
    K.rect(28, -30, 41, 31, 0).forEach(function (q, i) { if (i === 1 || i === 2) R.member([q[0], q[1], 0], [q[0], q[1], 7 * 3.3 + 2], .6, .6, Lred); });

    /* ---- the sidewalk palms on Maryland Parkway (the street itself is the city's), the lot ---- */
    R.treeRow([[-52, -56], [-52, 52]], 13, 'palm', { h: 11 });
    R.site(K.rect(11, -2, 122, 114, 0), { feather: 10 });
    return R.finish();
  }
});
