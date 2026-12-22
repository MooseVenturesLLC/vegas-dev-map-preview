/* Station Casinos North Las Vegas Resort (id 1898), Tourism, Planned. Pictures: _photos/1898/hero.jpg (the company logo,
   STATION CASINOS), _photos/1898/gallery-1.jpg (the phase 1 site plan, north up: Severance Lane on the north, Losee Road
   on the east, the 215 Beltway along the south; a casino floor with a centre bar in the middle of the parcel, restaurants
   and a sports bar along its east side, a food hall and bowling to the north, banquet and meeting rooms to the west, a
   central plant in the north-west corner, the hotel lobby south-west of the casino with a motor court loop in front and a
   resort pool with a winding pool beside it; large tree planted parking lots east and south, a future garage, a future
   hotel and future expansion pads left open). */
VDMModels.define('1898', {
  name: 'Station Casinos North Las Vegas Resort',
  archetype: 'resort (locals casino)',
  status: 'Planned',
  clear: 290,
  rot: 0,
  offset: [0, 190],
  note: 'Laid out from the phase 1 site plan, north up: the casino podium in the middle with restaurants on its east side, ' +
    'banquet and meeting rooms west, bowling north, the central plant in the north-west, the hotel lobby with a canopy ' +
    'and a motor court loop to the south-west, the pool with a winding pool, large planted parking lots east and south, ' +
    'the name on a pylon by the 215. No elevation is published: the facades are typical of the company\'s recent ' +
    'resorts (warm stone, dark bands, a lit entrance canopy), the first phase hotel (200 rooms reported) is drawn ' +
    'as a ten floor slab over the meeting wing by the lobby (height assumed; no elevation found). Assumed: parcel about 520 x 500 m (67 acres), casino about 130 x 120 m and 17 m high, banquet ' +
    '14 m. Planned: a dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe0b8', material: { stone: '#cdb89a', glass: '#2e3640', coat: .3, light: '#ffe0b8', podium: '#c8b498' }, street: [[-300, -235], [300, -190]] });
    var PI = Math.PI, uc = R.status === 'uc';
    /* a big flat roof as it looks from above: membrane laid in panels of slightly different shades, rows of skylights,
       a screened mechanical yard with air handlers and a cooling tower, a pale maintenance walkway, roof drains */
    function roofDetail(ring, y, o) {
      o = o || {}; var b = K.obb(ring), c = Math.cos(b.rot), s = Math.sin(b.rot), cell = o.cell || 24;
      var P = function (u, v) { return [b.cx + u * c - v * s, b.cy + u * s + v * c]; };
      var inside = function (u, v, hw, hd) { return [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(function (q) { return K.inRing(P(u + q[0] * hw, v + q[1] * hd), ring); }); };
      var nu = Math.max(1, Math.floor(b.w / cell)), nv = Math.max(1, Math.floor(b.d / cell)), cu = b.w / nu, cv = b.d / nv, i, j;
      for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var u = -b.w / 2 + (i + .5) * cu, v = -b.d / 2 + (j + .5) * cv;
        if (!inside(u, v, cu / 2 - 1.2, cv / 2 - 1.2)) continue; var q = P(u, v);
        R.cap(K.rect(q[0], q[1], cu - 1.4, cv - 1.4, b.rot), [], y + .04, R.L.roof(.2 + .12 * R.rand(), b.rot, false, o.boost == null ? 2 : o.boost)); }
      var yu = (o.yard ? o.yard[0] : .3) * b.w / 2, yv = (o.yard ? o.yard[1] : 0) * b.d / 2, yw = o.yw || 26, yd = o.yd || 14;
      if (inside(yu, yv, yw / 2 + 2, yd / 2 + 2)) {
        var yc = P(yu, yv), yr = K.rect(yc[0], yc[1], yw, yd, b.rot);
        R.walls(yr, y, y + 3.2, R.L.mesh('#b4b8bc', .35, .08), y); R.walls(yr.slice().reverse(), y, y + 3.2, R.L.mesh('#b4b8bc', .35, .08), y);
        for (i = 0; i < 4; i++) { var a = P(yu - yw / 2 + 4 + i * (yw - 8) / 3, yv - 2.5); R.box(a[0], a[1], y, 3.2, 6.4, 2.4, b.rot + PI / 2, R.L.mat('paintedSteel'), R.L.paint('#9ea4aa', .02)); }
        var ct = P(yu + yw / 2 - 5, yv + 3.5); R.box(ct[0], ct[1], y, 5, 5, 3.4, b.rot, R.L.mat('metalPanel'), R.L.paint('#7a8086', .02)); R.cyl(ct[0], ct[1], 1.6, y + 3.4, y + 4.0, 12, R.L.paint('#5a6066', .02));
        var w0 = P(yu - yw / 2, yv), w1 = P(-b.w / 2 + 3, yv); R.ribbon([w0, w1], .9, y + .1, R.L.mat('concrete'));
      }
      for (i = 0; i < (o.sky || 0); i++) { var su = -b.w / 2 + 8 + (i % 6) * (b.w - 16) / 5, sv = -b.d / 3 + Math.floor(i / 6) * b.d / 3;
        if (!inside(su, sv, 4, 2) || (Math.abs(su - yu) < yw / 2 + 4 && Math.abs(sv - yv) < yd / 2 + 4)) continue; var sp = P(su, sv);
        R.box(sp[0], sp[1], y, 6, 2.4, .5, b.rot, R.L.mat('concrete'), R.L.glassRoof('#cfdce8', .04)); }
    }

    /* ---- the casino podium, the restaurants on its east side, banquet west, bowling and food hall north ---- */
    var cas = R.fp(K.orient([[-40, 52], [-40, -66], [70, -66], [70, -40], [86, -40], [86, 46], [60, 60], [-10, 60]], true), { h: 17, kind: 'casino' });
    R.mass(cas, { facade: 'podium', color: '#ffd9a8', lit: .4, crown: 0, parapet: 1.4, frontage: .5, plant: .25 });
    roofDetail(cas.o, 17, { sky: 18, yard: [.45, .45] });
    var ban = R.fp(K.rect(-104, 0, 128, 96, 0), { h: 14, kind: 'casino' });
    R.mass(ban, { facade: 'stone', lit: 'blank', albedo: '#c2ad90', wash: .8, crown: 0, parapet: 1.2, plant: .2 });
    roofDetail(ban.o, 14, { sky: 12, yard: [-.5, -.4] });
    var bowl = R.fp(K.rect(-95, 66, 34, 36, 0), { h: 12, kind: 'casino' });
    R.mass(bowl, { facade: 'stone', lit: 'blank', albedo: '#b8a488', wash: .7, crown: 0, parapet: 1, plant: .2 });
    roofDetail(bowl.o, 12, { cell: 16, yw: 14, yd: 8, yard: [0, 0] });
    // a dark stone band and a lit cornice line round the casino, LED fascia over the east restaurants
    R.walls(K.offset(cas.o, -.3), 12.5, 14.2, R.L.paint('#3a332c', .05), 12.5);
    R.walls(K.offset(cas.o, -.35), 14.2, 14.45, R.L.light('#ffe2bc', 1.3), 14.2);
    R.member([86.4, -38, 9.5], [86.4, 44, 9.5], .3, 1.6, R.L.led(0, '#ffd9a8', 1.0));
    // the main entrance on the south face: a deep lit canopy and glass doors
    R.canopy(K.rect(12, -76, 46, 18, 0), 6.0, 7.4, { color: '#ffe0b8', soffit: .9, pool: .3 });
    R.box(12, -66.2, .2, 30, .05, 5.4, 0, R.L.light('#ffd9a8', .7));
    R.sign(15, -66.3, 12.2, 40, 3.6, 0, { name: 'STATION CASINOS', style: 'letters', color: '#ff2a1a', k: 1.4, out: .1 });

    /* ---- the hotel lobby with its canopy, the motor court loop, the low meeting wing, the pool ---- */
    R.tower(K.rect(-74, -82, 46, 26, 0), 11, { facade: 'glass', lit: .8, albedo: '#3a4652', light: '#ffe6c8', crown: 0, parapet: .8, plant: .4, fb: 0 });
    // the hotel: 200 rooms in the first phase (reported); a slab of about ten floors over the meeting wing (assumed)
    R.tower(K.rect(-128, -88, 58, 20, 0), 9, { facade: 'stone', lit: .35, albedo: '#cdb89a', wash: .8, crown: 0, parapet: 0, plant: 0, roof: 'none' });
    R.tower(K.rect(-128, -88, 58, 20, 0), 9 + 10 * 3.3, { base: 9, facade: 'stone', style: 2, lit: .32, albedo: '#d8c8ae', wash: .7, crown: 4, parapet: 1.4, plant: .8, fb: 9 });
    R.walls(K.offset(K.rect(-128, -88, 58, 20, 0), -.3), 9 + 10 * 3.3 - 2.5, 9 + 10 * 3.3 + 1.4, R.L.paint('#3a332c', .05), 9 + 10 * 3.3 - 2.5);
    R.sign(-128, -98.3, 9 + 10 * 3.3 - 2.6, 30, 2.8, 0, { name: 'STATION CASINOS', style: 'letters', color: '#ff2a1a', k: 1.4, out: .1 });
    var loop = []; for (var i = 0; i <= 32; i++) { var a = i / 32 * 2 * PI; loop.push([-48 + Math.cos(a) * 22, -128 + Math.sin(a) * 18]); }
    R.road(loop, 9, { lanes: 0, kerb: true, light: '#ffd2a0' });
    R.lawn(K.circle(-48, -128, 1, 28).map(function (p) { return [-48 + (p[0] + 48) * 15, -128 + (p[1] + 128) * 11]; }), [], .1, '#3e5a32');
    R.jets(-48, -128, 3, .3, 8, 3.5); R.cap(K.circle(-48, -128, 5, 20), [], .25, R.L.water());
    R.canopy(K.rect(-60, -101, 28, 14, 0), 5.6, 6.8, { color: '#ffe0b8', soffit: .9 });
    R.road([[-48, -146], [-48, -218]], 10, { lanes: 2, lamps: 24 });
    var pool = K.orient([[-150, -118], [-136, -114], [-128, -128], [-136, -146], [-128, -164], [-140, -184], [-152, -170], [-144, -150], [-156, -134]], true);
    R.paving(K.rect(-138, -150, 52, 84, 0), { color: '#d8ccb6', size: .6, band: 8 });
    R.pool(pool, .06, { halo: .14 }); R.loungers(K.rect(-138, -150, 40, 74, 0), .06, { spacing: 3.2 });
    R.cabanas(-112, -122, -PI / 2, 5, .06, {});
    R.trees([[-164, -110], [-114, -110], [-164, -190], [-114, -190], [-118, -150], [-160, -150]], 'palm', { h: 11 });

    /* ---- the central plant in the north-west corner ---- */
    R.tower(K.rect(-168, 200, 22, 82, 0), 12, { facade: 'stone', lit: 'blank', albedo: '#a89e90', wash: .5, crown: 0, parapet: 1, plant: 1.2 });
    R.road([[-130, 20], [-200, 20], [-200, 150]], 10, { lanes: 0 });
    R.cap(K.rect(-188, 30, 24, 40, 0), [], .08, R.L.road(0, 12, 0, '#ffc890'));

    /* ---- the parking lots with their tree islands, the drives ---- */
    [[0, 150, 120, 130], [168, 206, 160, 80], [168, 80, 160, 140], [176, -90, 130, 160], [38, -136, 80, 110], [-60, -190, 80, 50]].forEach(function (l) {
      R.parkingLot(K.rect(l[0], l[1], l[2], l[3], 0), { lamp: 30, trees: 18 }); });
    R.road([[96, 252], [96, -180]], 12, { lanes: 2, lamps: 30 });
    R.road([[96, 6], [268, 6]], 10, { lanes: 2 });
    R.road([[-220, -30], [-220, 240], [96, 240]], 9, { lanes: 0 });

    /* ---- the streets: Losee Road east, Severance Lane north, the 215 to the south; the pylon by the 215 ---- */
    R.pylon(236, -170, -.1, { h: 30, w: 11, name: 'STATION CASINOS' });
    R.treeRow([[-236, -222], [266, -178]], 14, 'palm', { h: 10 });
    R.treeRow([[272, 260], [272, -180]], 14, 'tree', { h: 7 });

    // the tavern on the north-east corner (the plan's small building there; the council heard "a tavern on the corner")
    R.tower(K.rect(222, 234, 30, 20, 0), 6.5, { facade: 'stone', lit: 'blank', albedo: '#b8a488', wash: .7, crown: 0, parapet: 1, plant: .6 });
    R.box(222, 223.8, .2, 18, .05, 3.6, 0, R.L.light('#ffcf96', .45)); R.canopy(K.rect(222, 220, 12, 5, 0), 3.4, 4.0, { color: '#ffe0b8', soffit: .7, pool: .2 });
    R.parkingLot(K.rect(170, 236, 50, 30, 0), { lamp: 20 });

    R.site(K.orient([[-246, 262], [276, 262], [276, -186], [-246, -232]], true), { feather: 20, pad: false });
    return R.finish();
  }
});
