/* Sunrise Ranch Apartments (id 2058), Non-Tourism, Under Construction. Picture on the site: the developer's logo only.
   Research picture: _photos/2058/research/sneak.jpg (the developer's "Sneak Peek" rendering, nevadahand.org, read
   2026-12-18): three-storey apartment buildings in cream and pale sage render under red clay tile hip roofs, broken into
   bays with stepped roofs, a single-storey clubhouse with a tile roof by the street, solar carports over the parking, trees
   with autumn colour along the street. */
VDMModels.define('2058', {
  name: 'Sunrise Ranch Apartments',
  archetype: 'mid-rise housing',
  status: 'Under Construction',
  clear: 110,
  rot: 0,
  note: 'Research: Nevada HAND\'s community at the corner of Broadbent Boulevard and Boulder Highway "will bring 144 new ' +
    'affordable housing units", with "a clubhouse, computer lab, fitness center, outdoor recreation areas, and a playground" ' +
    '(Nevada HAND, groundbreaking, March 2025); residents have begun moving in (KTNV, 2026). The developer\'s rendering ' +
    'shows three-storey buildings in cream and pale sage render under red tile hip roofs, broken into bays, a single-storey ' +
    'tile-roofed clubhouse on the street, and solar carports. Modelled to that design: three buildings of three storeys ' +
    '(about 48 homes each), the clubhouse with its playground, carports with solar panels, street trees. Assumed: buildings ' +
    'about 72 x 17 m and 10 m to the eaves, layout round the map point (the lot\'s exact outline is not in the map). Under ' +
    'construction: essentially finished (people are moving in); the last landscaping, a site light and one machine.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe8c8', material: { stone: '#e4d6bc', podium: '#cdbfa8', light: '#ffe8c8' } });
    var PI = Math.PI, uc = R.status === 'uc', st = 3.2;
    var Ltile = '#8a5a46';
    /* a three-storey building broken into bays: each bay its own hip roof, alternate bays stepped forward 1.5 m and one
       storey of colour change at the stair bays */
    function bldg(cx, cy, rot, nb, cols) {
      var bw = 72 / nb, c = Math.cos(rot), s = Math.sin(rot);
      for (var b = 0; b < nb; b++) { var u = -36 + bw * (b + .5), fwd = b % 2 ? 1.5 : 0, x = cx + u * c - fwd * s, y = cy + u * s + fwd * c;
        var stair = b % 3 === 1, d = 17 + (stair ? -2 : 0), alb = cols[b % cols.length];
        R.tower(K.rect(x, y, bw + .3, d, rot), 3 * st + .6, { facade: 'stone', lit: .35, crown: 0, parapet: 0, plant: 0, albedo: alb, wash: .6,
          roof: { type: 'slope', h: 3.4, inset: 4.5, color: Ltile }, kind: 'hotel' });
        if (b % 2 === 0) [-1, 1].forEach(function (sd) { for (var f = 1; f < 3; f++) { var bx = x - s * sd * (d / 2 + .8), by = y + c * sd * (d / 2 + .8);
          R.box(bx, by, f * st, 4, 1.6, .22, rot, R.L.concrete(.05, '#d8ccb8'), R.L.concrete(.05, '#d8ccb8')); R.box(bx - s * sd * .78, by + c * sd * .78, f * st, 4, .06, 1.0, rot, R.L.paint('#3a3430', .02)); } }); }
    }
    var cream = ['#e8dcc2', '#e2d2b6'], sage = ['#cfd2b4', '#c6c8a8'];
    bldg(-30, 42, 0, 6, cream); bldg(-30, -6, 0, 6, sage); bldg(62, 20, PI / 2, 6, cream);

    /* the clubhouse by the street: single storey, tile hip roof, a deep porch on the street side */
    var club = K.rect(-30, -56, 34, 15, 0);
    R.tower(club, 4.6, { facade: 'stone', lit: .5, crown: 0, parapet: 0, plant: 0, albedo: '#e4d6bc', wash: .7, roof: { type: 'slope', h: 3.2, inset: 4, color: Ltile }, kind: 'hotel' });
    R.box(-44, -66, 0, 8, 6, .1, 0, R.L.concrete(.04, '#c8bca8'));
    [[-48, -68.5], [-40, -68.5]].forEach(function (p) { R.box(p[0], p[1], 0, .5, .5, 3.4, 0, R.L.concrete(.06, '#e8dcc8')); });
    R.box(-44, -66, 3.4, 9, 6.4, .4, 0, R.L.paint(Ltile, .04), R.L.paint(Ltile, .04));
    var play = K.rect(10, -56, 22, 14, 0);
    R.cap(play, [], .08, R.L.paint('#3e6c86', .04));
    R.box(6, -54, 0, 6, 3, 2.6, 0, R.L.paint('#e0a020', .1), R.L.paint('#c8343a', .1)); R.box(16, -58, 0, 4, 4, 1.8, .4, R.L.paint('#2f74c8', .1), R.L.paint('#7fbf3e', .1));
    R.walls(K.offset(play, -.2), 0, 1.2, R.L.paint('#2c2e33', .02), 0);
    R.lawn(K.rect(16, 18, 30, 30, 0), [], .06, '#3d5a34');
    R.trees([[4, 8], [26, 30], [10, 26], [-62, 18], [-4, 18]], 'tree', { h: 7, color: '#4a6234' });

    /* parking with solar carports (dark panels tilted on steel posts) */
    function carport(x0, y0, len) { for (var k = 0; k < len / 6; k++) { var x = x0 + k * 6 + 3;
      R.member([x, y0 - 2, 0], [x, y0 - 2, 3.1], .2, .2, R.L.paint('#8a8c90', .04)); }
      R.facePoly([[[x0, y0 - 3.6], 3.0], [[x0 + len, y0 - 3.6], 3.0], [[x0 + len, y0 + 3.6], 4.0], [[x0, y0 + 3.6], 4.0]], R.L.glassRoof('#1c2a44', .05)); }
    carport(-72, 72, 84); carport(-72, 84, 84);
    R.treeRow([[-80, -76], [40, -76]], 11, 'tree', { h: 7, color: '#4a6234' });

    /* ---- finishing touches ---- */
    if (uc) { R.machine('loader', 40, -40, 2.2); R.floodlight(84, -60, { h: 12, aim: 2.4 }); }
    R.site(K.rect(10, 8, 200, 180, 0), { pad: false });
    return R.finish();
  }
});
