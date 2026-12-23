/* Majestic Las Vegas (id 1052), Tourism, Planned. Site pictures: _photos/1052/hero.jpeg and gallery-1.jpg (the 2019 design:
   glass slab with white blades). Research: _photos/1052/research/majestic_rendering2025.jpg, majestic2025_1.jpg,
   majestic_rendering2025_1.jpg, majestic_rendering2025_3.jpg (the June 2025 renderings, the current design): a slim square
   tower of amber glass behind a bronze grid of mullions and floor bands, a crown of four bronze folded shells, a cream stone
   base with the Majestic script, a giant bronze folded shell canopy at the entrance, a long podium with a pool deck, a
   lower building with a bronze shell on its roof and green terraces, LED billboards on the plaza front. */
VDMModels.define('1052', {
  name: 'Majestic Las Vegas',
  archetype: 'hotel tower on a podium',
  status: 'Planned',
  clear: 60,
  rot: 0,
  note: 'Modelled on the 2025 renderings (the current design; the older site pictures show the 2019 slab). Researched: ' +
    '45 storeys, 720 rooms, 620 ft (190 m), non-gaming, 305 Convention Center Drive, the former Clarion site. The lot ' +
    'is taken from the Guide\'s street data: Convention Center Drive along the north side, Debbie Reynolds Drive to the ' +
    'east, the Desert Inn houses to the south. Assumed: tower 36 m square in blue-grey glass behind bronze fins (a pair at ' +
    'each corner, one every 9 m, a band every two floors), a 7 m cream stone crown band to 172 m and one ' +
    'folded bronze shell across the roof, its taller lobe to the west, to about 189 m, a 22 m travertine base with the name in script, four bronze petals over the ' +
    'drive (24 to 32 m high), the podium 14 m with the pool deck running east, a 26 m side building with a shell roof to ' +
    'the south-east and a terraced one to the south-west; the plaza and billboard front (Majestic Plaza, id 2041) are in ' +
    'their own file to the east. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c0', material: { glass: '#4c5a6a', coat: .6, stone: '#d8cab0', podium: '#dccfb8', light: '#ffe2c0' } });
    var PI = Math.PI;
    var tx = -34, ty = 0, tw = 36, base = 22, roof = 172;
    var Lbz = R.L.paint('#6a4a36', .02), Lshell = R.L.shell('#94663f', .04, 7, '#ffd8a0'), Ltrav = R.L.stoneBlock('#d4c4a4');

    /* a bronze petal: a curved leaf from its foot to its tip, wd wide at the middle, bowed by bow along n (unit [x, y]) */
    function petal(foot, tip, wd, wdir, n, bow, curl) {
      R.surface(function (s, t) { var u = 2 * t - 1, w = wd * Math.pow(s, .7) * (s > .72 ? Math.pow((1 - s) / .28, .7) : 1) / .8,
        b = bow * (1 - u * u) * Math.sin(PI * s * .9) + curl * s * s;
        return [foot[0] + (tip[0] - foot[0]) * s + wdir[0] * u * w / 2 + n[0] * b,
                foot[1] + (tip[1] - foot[1]) * s + wdir[1] * u * w / 2 + n[1] * b,
                foot[2] + (tip[2] - foot[2]) * Math.pow(s, .85) - 2.5 * u * u * s]; }, 18, 8, Lshell, { both: true });
    }

    /* a roof shell as the aerial rendering shows it on the tower and on the two lower buildings: ONE folded sheet, not separate petals.
       Low in the middle, it rises to a tall lobe at one end and a lower one at the other, stands on four feet, and its long sides
       lift off the roof in an arch. (x, y, z) the roof's middle; dir the way the tall lobe points; len, wd its size; hi, lo the lobes */
    var Lcrown = R.L.shell('#70503f', .03, 5, '#ffd8a0');
    function shell(x, y, z, dir, len, wd, hi, lo) { var c = Math.cos(dir), q = Math.sin(dir);
      R.surface(function (a, b) { var u = 2 * a - 1, v = 2 * b - 1, au = Math.abs(u), top = u > 0 ? hi : lo, ar = 1 - v * v;
        var side = .3 + hi * .36 * Math.max(0, 1 - Math.pow(au / .92, 2)), mid = hi * .46 + (top - hi * .46) * Math.pow(au, 1.8);
        var h = side + (mid - side) * Math.pow(ar, .75), w = wd / 2 * (.74 + .26 * u * u) * v, l = len / 2 * u * (.86 + .24 * ar * au);
        return [x + l * c - w * q, y + l * q + w * c, z + h]; }, 22, 10, Lcrown, { both: true }); }

    /* ---- the cream stone base (travertine, blank but for the tall glass lobby on the drive) ---- */
    var baseR = K.rect(tx, ty, tw + 6, tw + 6, 0);
    R.walls(baseR, 0, base, Ltrav, 0); R.cap(baseR, [], base, R.L.roof(.3));
    R.box(tx + 4, ty + tw / 2 + 3.05, 0, 16, .3, 14, 0, R.facade('glass', { H: 14, lit: .85, albedo: '#3c4048', coat: .3, light: '#ffe2c0' }));
    R.box(tx - 15, ty + tw / 2 + 3.05, 0, 8, .3, 5, 0, R.facade('glass', { H: 5, lit: .8, albedo: '#3c4048', light: '#ffe2c0' }));
    // the name in script on the stone, toward the street (north) and toward the Strip (west)
    R.letters3D(tx - 6, ty + tw / 2 + 3, base - 6.5, 4.2, PI, { name: 'Majestic', font: 'italic 300', style: 'lit', color: '#fff4e2', k: 1.1, depth: .25, out: .1 });
    R.letters3D(tx - tw / 2 - 3, ty, base - 6.5, 4.2, -PI / 2, { name: 'Majestic', font: 'italic 300', style: 'lit', color: '#fff4e2', k: 1.1, depth: .25, out: .1 });

    /* ---- the tower: blue-grey glass behind a bronze frame; the cream crown band ---- */
    var twr = K.rect(tx, ty, tw, tw, 0), crownB = roof - 7;
    R.tower(twr, crownB, { base: base, facade: 'glass', kind: 'hotel', lit: .3, coat: .6, albedo: '#4c5a6a', crown: 0, parapet: 0, plant: 0, roof: 'none' });
    R.walls(K.offset(twr, -.3), crownB, roof, Ltrav, crownB); R.cap(K.offset(twr, -.3), [], roof, R.L.roof(.3));
    // bronze fins: a pair at each corner and every 9 m (the renderings' wide bays), a band every two floors
    var c = [[tx - tw / 2, ty - tw / 2], [tx + tw / 2, ty - tw / 2], [tx + tw / 2, ty + tw / 2], [tx - tw / 2, ty + tw / 2]];
    for (var e = 0; e < 4; e++) { var a = c[e], b = c[(e + 1) % 4], dx = (b[0] - a[0]) / tw, dy = (b[1] - a[1]) / tw, nx = dy * .4, ny = -dx * .4;
      [0, 1.6, 9, 18, 27, tw - 1.6, tw].forEach(function (s) { var x = a[0] + dx * s + nx, y = a[1] + dy * s + ny; R.member([x, y, base], [x, y, crownB], s === 0 || s === tw ? .9 : .5, .7, Lbz); });
      for (var z = base + 6.6; z < crownB; z += 6.6) R.member([a[0] + nx, a[1] + ny, z], [b[0] + nx, b[1] + ny, z], .25, .4, Lbz); }
    // the crown: one shell across the roof, its tall lobe to the west, the lower one to the east (the aerial rendering)
    shell(tx, ty, roof, PI, 33, 25, 17, 11);

    /* ---- the entrance on Convention Center Drive: four bronze petals over the drive ---- */
    var fy = ty + tw / 2 + 5;
    [[-27, -38, 25, 18], [-10, -17, 31, 20], [6, 14, 32, 20], [23, 33, 26, 18]].forEach(function (q) {
      petal([tx + q[0], fy, 0], [tx + q[1], fy + 4, q[2]], q[3], [1, 0], [0, 1], 2.5, 1.5); });
    R.glow(tx, fy + 2, .3, 26, 8, 0, '#ffd8a0', .12);
    R.paving(K.rect(tx, ty + tw / 2 + 6.5, 70, 7, 0), { size: .9, color: '#c2b49a', band: 6 });

    /* ---- the podium and pool deck running east ---- */
    var pod = K.rect(12, -30, 92, 40, 0);
    R.tower(pod, 14, { facade: 'stone', kind: 'hotel', style: 2, lit: .4, crown: 0, parapet: 1.1, albedo: '#e2d6c0', wash: .6, podium: { h: 5, facade: 'podium', color: '#ffd8b0' }, frontage: .4, roof: 'none', plant: 0 });
    R.paving(K.offset(pod, .6), { y: 14, size: .8, color: '#cfc4ae', kerb: false });
    var pool = K.rect(14, -30, 60, 9, 0); R.pool(pool, 14.1, { halo: .1 }); R.loungers(pool, 14.1, { spacing: 2.8 });
    R.cabanas(-20, -45, 0, 6, 14.1, { color: '#f2ece0' });
    R.trees([[-22, -18], [50, -18], [50, -44], [-22, -44], [14, -46], [32, -46]], 'palm', { h: 8, y0: 14 });

    /* ---- the shell-roofed building to the south-east and the terraced one to the south-west ---- */
    var se = K.rect(72, -42, 26, 22, 0);
    R.tower(se, 26, { facade: 'stone', kind: 'hotel', style: 2, lit: .4, crown: 0, parapet: .8, albedo: '#e8dcc6', wash: .6, plant: 0, roof: 'none' });
    R.cap(se, [], 26, R.L.roof(.3));
    shell(72, -42, 26, PI, 27, 20, 11, 6);
    var sw = K.rect(-70, -44, 26, 20, 0);
    R.tower(sw, 22, { facade: 'stone', kind: 'hotel', style: 2, lit: .4, crown: 0, parapet: .8, albedo: '#e8dcc6', wash: .6, plant: 0, roof: 'none' });
    R.grass(K.offset(sw, .5), [], 22.05);
    [[-1, 16], [1, 16]].forEach(function (q) { R.box(-70 + q[0] * 11.6, -44, 22, 1.6, 18, .9, 0, R.L.leaf('#4a6a38', .05), R.L.leaf('#4f7038', .05)); });
    shell(-70, -44, 22.3, -PI / 2, 19, 18, 8, 5);

    /* ---- grounds: desert planting and the drive ---- */
    R.trees([[-60, 24], [-8, 24], [-55, -10], [-80, -15]], 'palm', { h: 10 });
    R.trees([[0, 27], [-70, 27], [70, -15], [-62, 27], [4, 27]], 'tree', { h: 4, color: '#6a7038' });
    R.site(K.rect(10, -16, 180, 96, 0), { padColor: '#2a2622', feather: 14 });
    return R.finish();
  }
});
