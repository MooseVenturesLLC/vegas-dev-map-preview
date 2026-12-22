/* Southern Nevada Supplemental Airport (id 1997), Tourism, Planned. Pictures: _photos/1997/hero.jpg (the planning map: the
   airport site as a long strip between I-15 and the railway south of Jean, two parallel runways along its edges, the
   terminal and its apron in the middle with a concourse drawn as a cross, the landside road coming in from the north),
   _photos/1997/gallery-1.jpg (an aerial of the empty site, a dry lake bed between the freeway and the railway),
   _photos/1997/research/hero-crop.jpg (the airfield part of the planning map enlarged). Facts from the 2025 Federal
   Register notice (see notes-H.md): two runways, 12,000 by 150 feet and 15,000 by 150 feet, parallel and connecting
   taxiways, a passenger terminal, an aircraft parking apron, a control tower, ground access. */
VDMModels.define('1997', {
  name: 'Southern Nevada Supplemental Airport',
  archetype: 'transport (airport)',
  status: 'Planned',
  clear: 200,
  rot: 75,
  note: 'Laid out as the planning map draws it: two parallel runways along the site, 15,000 ft (4,572 m) on the east and ' +
    '12,000 ft (3,658 m) on the west, both 150 ft (46 m) wide (Federal Register, 2025), with parallel taxiways, and the ' +
    'terminal between them on a midfield apron with a cross-shaped concourse, the landside road and parking coming in ' +
    'from the north. The axis runs about 15 degrees east of north, parallel to I-15 (read from the map data). Assumed: ' +
    'the runway spacing (1,430 m), the west runway about 300 m from the freeway, the terminal (300 x 80 m under a ' +
    'curved roof), the concourses (about 40 m wide, 24 gates), the tower height (about 65 m) and where along the site ' +
    'the terminal stands (here at the map point; the planning map is not precise enough to place it better). No ' +
    'building design has been published.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: { glass: '#3a4a5c', coat: .35, light: '#eaf0ff', podium: '#c8cacc', stone: '#d8d6d0' } });
    var PI = Math.PI;
    var Lw = R.L.light('#f4f6ff', 3.0), Lg = R.L.light('#38ff70', 3.0), Lr = R.L.light('#ff3020', 3.0), Lb = R.L.light('#3a5cff', 3.4), Lyel = R.L.paint('#d8a92a', .08);
    var Lwh = R.L.paint('#e8e8ea', .12), Lconc = R.L.concrete(.035, '#8c8880'), Lasph = R.L.concrete(.02, '#4a4844'), Lapron = R.L.concrete(.03, '#7c7872');
    // local frame: x along the runways (toward the north-north-east), y across them (+y toward I-15, the west side)

    /* ---- a runway with its markings and lights, and its parallel taxiway with connectors ---- */
    function runway(y, x0, x1, ty) {
      R.ribbon([[x0 - 60, y], [x1 + 60, y]], 90, .05, R.L.concrete(.012, '#5a554c'));                    // graded strip
      R.ribbon([[x0, y], [x1, y]], 46, .08, Lconc);
      [-1, 1].forEach(function (sd) { R.ribbon([[x0, y + sd * 22], [x1, y + sd * 22]], .9, .11, Lwh); });
      R.along([[x0 + 140, y], [x1 - 140, y]], 60).forEach(function (p) { R.box(p.x, p.y, .1, 36, .9, .02, 0, Lwh, Lwh); });
      [x0 + 10, x1 - 10].forEach(function (xe, e) { for (var k = -7; k <= 7; k++) if (k) R.box(xe + (e ? -20 : 20), y + k * 2.6, .1, 30, 1.6, .02, 0, Lwh, Lwh);
        for (k = -7; k <= 7; k++) R.box(xe + (e ? 10 : -10), y + k * 3.2, .1, .6, .6, .4, 0, e ? Lr : Lg, e ? Lr : Lg); });
      [-1, 1].forEach(function (sd) { R.along([[x0, y + sd * 25], [x1, y + sd * 25]], 60, { start: 0 }).forEach(function (p) { R.box(p.x, p.y, .1, .8, .8, .5, 0, Lw, Lw); R.glow(p.x, p.y, .15, 4, 4, 0, '#f4f6ff', .3); }); });
      for (var a = 1; a <= 12; a++) { var ax = x0 - a * 30; R.member([ax, y - 12, 1.6], [ax, y + 12, 1.6], .3, .3, R.L.paint('#5a5c60', .02)); R.box(ax, y, 1.6, .8, 20, .3, 0, Lw, Lw); }
      R.ribbon([[x0, ty], [x1, ty]], 23, .08, Lasph); R.ribbon([[x0, ty], [x1, ty]], .3, .12, Lyel);
      [-1, 1].forEach(function (sd) { R.along([[x0, ty + sd * 12.5], [x1, ty + sd * 12.5]], 50, { start: 0 }).forEach(function (p) { R.box(p.x, p.y, .1, .6, .6, .45, 0, Lb, Lb); R.glow(p.x, p.y, .15, 3, 3, 0, '#4a6cff', .3); }); });
      var n = Math.round((x1 - x0) / 600); for (var c = 0; c <= n; c++) { var cx = x0 + 30 + (x1 - x0 - 60) * c / n;
        R.ribbon([[cx, ty], [cx, y]], 23, .085, Lasph); R.ribbon([[cx, ty], [cx, y]], .3, .125, Lyel); }
    }
    runway(-1000, -3100, 1472, -820);                                       // east runway, 4,572 m
    runway(430, -2500, 1158, 250);                                          // west runway, 3,658 m

    /* ---- the midfield apron, the terminal and its cross-shaped concourse ---- */
    var ay = -285;
    R.cap([[-900, -790], [262, -790], [262, 220], [-900, 220]], [], .07, Lapron);
    // the terminal: a glass hall under a curved metal roof, its landside front facing north
    var tx = 300, tw = 80, tl = 300, th = 18;
    R.walls(K.rect(tx, ay, tw, tl, 0), 0, th, R.facade('glass', { H: th, lit: .7, albedo: '#3a4a5c', coat: .35, light: '#eaf0ff' }), 0);
    R.surface(function (s, t) { var x = tx - tw / 2 - 8 + (tw + 16) * t, y = ay - tl / 2 - 6 + (tl + 12) * s; return [x, y, th + 8 * Math.sin(t * PI)]; }, 16, 10, R.L.shell('#c4c8ce', .3, 3), { from: [tx, ay, 0] });
    R.surface(function (s, t) { var x = tx - tw / 2 - 8 + (tw + 16) * t, y = ay - tl / 2 - 6 + (tl + 12) * s; return [x, y, th - .1 + 8 * Math.sin(t * PI)]; }, 16, 10, R.L.light('#ffe6c8', .45), { from: [tx, ay, 60] });
    // the concourse: a spine south from the terminal and two cross piers (the cross on the planning map)
    var Lcg = R.facade('glass', { H: 12, lit: .75, albedo: '#3a4a5c', coat: .35, light: '#eaf0ff' });
    function pier(r, h) { R.tower(r, h || 12, { facade: 'glass', kind: 'office', lit: .75, crown: 0, parapet: .8, plant: .35, albedo: '#3a4a5c', coat: .35, light: '#eaf0ff' }); }
    pier(K.rect(-120, ay, 760, 40, 0));                                    // spine, x -500..260
    pier(K.rect(-150, ay, 40, 560, 0), 12.6);                                    // first cross pier
    pier(K.rect(-420, ay, 40, 420, 0), 12.6);                                    // second cross pier
    var gates = [];
    [[-150, 560], [-420, 420]].forEach(function (cp) { [-1, 1].forEach(function (sd) {
      for (var g = 0; g < 4; g++) { var gy = ay + sd * (40 + g * (cp[1] / 2 - 60) / 3); [-1, 1].forEach(function (side) { gates.push([cp[0] + side * 20, gy, side]); }); } }); });
    gates.forEach(function (q, i) { var x = q[0], y = q[1], s = q[2];
      R.member([x, y, 5], [x + s * 18, y + 4, 4.6], 3.2, 3.4, R.L.concrete(.08, '#c8ccd0'));
      R.member([x + s * 18, y + 4, 0], [x + s * 18, y + 4, 3], .8, .8, R.L.paint('#5a5c60', .03));
      if (i % 3 !== 1) jet(x + s * 40, y + 4, s > 0 ? PI : 0); });
    // apron mast lights
    for (var mx = -850; mx <= 650; mx += 150) [-760, 190].forEach(function (my) { R.member([mx, my, 0], [mx, my, 24], .6, .6, R.L.paint('#5a5c60', .02)); R.box(mx, my, 24, 1.2, 2.8, .5, 0, Lw, Lw); R.glow(mx, my + (my > 0 ? -30 : 30), .15, 34, 30, 0, '#fff4e6', .1); });

    /* a twin-engine jet parked nose toward rot + PI (nose points at the pier) */
    function jet(x, y, rot) {
      var c = Math.cos(rot), s = Math.sin(rot), P = function (u, v, h) { return [x + u * c - v * s, y + u * s + v * c, h]; };
      R.member(P(-18, 0, 3.2), P(19, 0, 3.4), 3.9, 4.0, Lwh, true);
      R.member(P(18.5, 0, 3.4), P(21.5, 0, 3.0), 2.2, 2.4, Lwh, true);
      [-1, 1].forEach(function (sd) { R.member(P(1, sd * 1.8, 2.2), P(-6, sd * 17, 3.0), 5.5, .35, Lwh); R.member(P(-15, sd * 1, 4.4), P(-19, sd * 6.5, 4.8), 2.6, .2, Lwh);
        R.member(P(3, sd * 6.2, 1.4), P(-1, sd * 6.2, 1.4), 2.0, 2.0, R.L.paint('#b8bcc2', .1), true); });
      R.member(P(-15, 0, 5.2), P(-19.5, 0, 12.5), 4.4, .3, R.L.paint('#2c4a7a', .14));
    }

    /* ---- the control tower, between the terminal and the east runway ---- */
    var cx = 100, cy = -640;
    R.lathe(cx, cy, [[5.5, 0], [4.2, 8], [3.6, 56]], 14, R.L.concrete(.18, '#dcdad4'));
    R.lathe(cx, cy, [[4.4, 56], [7.4, 58], [7.4, 58.2]], 14, R.L.concrete(.1, '#cfccc4'));
    R.lathe(cx, cy, [[6.8, 58.2], [7.6, 63]], 14, R.facade('glass', { H: 5, lit: .4, albedo: '#2a3440', coat: .5, light: '#bfe0ff' }));
    R.lathe(cx, cy, [[8, 63], [8, 64], [1, 65]], 14, R.L.concrete(.08, '#5a5c60'));
    R.member([cx, cy, 65], [cx, cy, 71], .25, .25, R.L.paint('#8a8e94', .05)); R.box(cx, cy, 71, .5, .5, .5, 0, R.L.red(3.4, 1.4));

    /* ---- landside: the curbside canopy on the north front, the loop road, the garage and lots ---- */
    var fx = tx + tw / 2;
    R.canopy(K.rect(fx + 7, ay, 10, 260, 0), 6.5, 7.4, { color: '#eef2ff', soffit: 1.1, pool: .25 });
    R.road([[fx + 18, ay - 160], [fx + 18, ay + 160]], 18, { lanes: 3, lamps: 30, light: '#fff0dc' });
    R.road([[fx + 18, ay + 160], [fx + 140, ay + 200], [fx + 600, ay + 220], [1500, -200], [2300, -60]], 16, { lanes: 2, lamps: 40, light: '#ffd2a0' });
    R.road([[fx + 18, ay - 160], [fx + 140, ay - 200], [fx + 600, ay - 220], [1500, -360], [2300, -380]], 16, { lanes: 2, lamps: 40, light: '#ffd2a0' });
    var gar = R.fp(K.rect(fx + 100, ay, 100, 240, 0), { h: 16, kind: 'parking' });
    R.mass(gar, { facade: 'parking', parapet: 1.1, plant: .2 });
    R.parkingLot(K.rect(fx + 290, ay, 220, 300, 0), { lamp: 44, trees: 0 });
    R.trees([[fx + 40, ay - 110], [fx + 40, ay - 40], [fx + 40, ay + 40], [fx + 40, ay + 110]], 'palm', { h: 11 });

    R.site([[-3300, -1120], [1600, -1120], [1600, 560], [-3300, 560]], { feather: 50, padColor: '#25221d', dash: [40, 30], width: 3 });
    return R.finish();
  }
});
