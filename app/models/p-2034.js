/* LVXP Resort and Arena (id 2034), Tourism, Planned. Site pictures: _photos/2034/hero.png (sunset, arena in front, a tower
   with a lit crown), _photos/2034/gallery-1.jpg (aerial from the east: round arena, the curved canopy falling from the tall
   slab to the lower one, the slim rounded tower at the south). Research: _photos/2034/research/new-arena-renderings-1..9.jpg
   (KTNV, the county elevations: a tall flat-topped slab and a lower slab in silver curtain wall with gold metal panels, a
   curved LED canopy hung from the top of the tall slab over the lower one, a rounded silver glass tower with a lower gold
   glass companion, a podium of white metal bands, a white garage block, the round arena with an LED skin). Facts (notes-B.md):
   three towers, the tallest 752 ft, 2,605 hotel and condo units, an 18,000 seat arena, a curved LED canopy between the two
   towers nearest the arena, a 27 acre lot. */
VDMModels.define('2034', {
  name: 'LVXP Resort and Arena',
  archetype: 'resort with arena',
  status: 'Planned',
  clear: 110,
  rot: 0,
  note: 'Built from the county elevations: along the Boulevard, from south to north, a rounded silver glass tower with a ' +
    'lower gold glass companion, the tall slab (752 ft, 229 m, flat top) and the lower slab, linked by a curved LED canopy ' +
    'that falls from the tall slab\'s top over the lower slab and turns up past its end; a podium of white metal bands ' +
    'along the Boulevard with a pool deck; the round arena east of the towers; a white garage to the south-east. Lot: the ' +
    'former Wet n Wild site between the Boulevard (running 28 degrees east of north here) and Paradise Road, the Sahara to ' +
    'the north. Assumed from the drawings\' proportions: tall slab 122 x 38 m, lower slab 72 x 34 m and 142 m, rounded ' +
    'tower 225 m, gold companion 170 m, podium 26 m, arena 160 m across and 38 m high (one report gives 250 ft for the ' +
    'arena, the renderings show it far lower). Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2bc', material: { glass: '#a8a49a', coat: .55, stone: '#e8e2d6', podium: '#d8d2c6', light: '#ffe2bc' } });
    var PI = Math.PI, M = R.M, Bs = 28 * PI / 180, eu = [Math.sin(Bs), Math.cos(Bs)], ev = [Math.cos(Bs), -Math.sin(Bs)], A = Math.atan2(eu[1], eu[0]);
    function P(u, v) { return [-139.5 + u * eu[0] + v * ev[0], 74.1 + u * eu[1] + v * ev[1]]; }   // u along the Boulevard (north), v in from its east kerb
    function rectUV(u, v, lu, lv) { var c = P(u, v); return K.rect(c[0], c[1], lu, lv, A); }
    var pod = 26;
    var Lsil = function (H, lit) { return R.facade('glass', { H: H, lit: lit, coat: .6, albedo: '#8e8a82', light: '#ffe6c8', crown: 0 }); };
    var Lgold = R.facade('glass', { H: 170, lit: .3, coat: .7, albedo: '#c49a58', light: '#ffe2bc', crown: 0 });
    var Lgp = R.L.mat('#b88c4e');
    var Lwm = R.L.concrete(.04, '#eeece6');

    /* ---- the podium along the Boulevard: stacked white metal bands with rounded ends, glass between ---- */
    var podR = rectUV(-95, 72, 290, 140);
    R.tower(podR, pod, { facade: 'podium', kind: 'casino', color: '#ffd8a8', parapet: .6, plant: .2, frontage: .5 });
    [6, 12.5, 19, 25.4].forEach(function (z) { R.walls(K.offset(podR, -1.6), z - 1.1, z + .4, Lwm, z - 1.1); R.band(K.offset(podR, -1.6), podR, z + .4, z + .4, Lwm); });
    R.canopy(rectUV(-70, -2, 60, 14), 7, 8, { color: '#ffe2bc', soffit: 1, pool: .2 });

    /* ---- the tall slab and the lower slab ---- */
    var uA = -88, wA = 122, dA = 38, hA = 229, uB = 14, wB = 72, dB = 34, hB = 142, vS = 52;
    var sA = rectUV(uA, vS, wA, dA), sB = rectUV(uB, vS, wB, dB);
    R.tower(sA, hA, { base: pod, facade: 'glass', kind: 'hotel', lit: .2, coat: .6, albedo: '#8a8478', crown: 0, parapet: 1.5, plant: .5 });
    R.tower(sB, hB, { base: pod, facade: 'glass', kind: 'hotel', lit: .2, coat: .6, albedo: '#8a8478', crown: 0, parapet: 1.5, plant: .4 });
    // the gold metal panel grain: short vertical gold fins in a staggered pattern on the broad faces
    [[uA, wA, dA, hA], [uB, wB, dB, hB]].forEach(function (s) {
      [-1, 1].forEach(function (sd) { for (var u = s[0] - s[1] / 2 + 2; u < s[0] + s[1] / 2 - 1.5; u += 4) {
        var p = P(u, vS + sd * (s[2] / 2 + .3)); for (var z = pod + 4 + ((u / 4 | 0) % 2) * 4; z < s[3] - 4; z += 8) R.member([p[0], p[1], z], [p[0], p[1], z + 4.6], .8, .35, Lgp); } });
      // the slab's rounded edges: a white rib up each end
      [-1, 1].forEach(function (e) { [-1, 1].forEach(function (sd) { var p = P(s[0] + e * s[1] / 2, vS + sd * s[2] / 2); R.member([p[0], p[1], pod], [p[0], p[1], s[3] + 1.5], 1.2, 1.2, Lwm); }); });
    });
    // the canopy: from the tall slab's top, 38 m in from its north end, down over the lower slab and up past its north end
    var u0 = uA + wA / 2 - 38, u1 = uB + wB / 2 + 18;
    function cz(t) { var u = u0 + (u1 - u0) * t, lowU = uB - wB / 2 + 6, h;
      if (u > lowU) { var q = (u - lowU) / (u1 - lowU); h = hB + 6 + 26 * q * q; }
      else { var q2 = (lowU - u) / (lowU - u0); h = hB + 6 + (hA + 2 - hB - 6) * Math.pow(q2, 1.6); }
      return h; }
    function cpt(s, t, off) { var u = u0 + (u1 - u0) * s, p = P(u, vS - dB / 2 - 2 + (dB + 4) * t); return [p[0], p[1], cz(s) + off]; }
    R.surface(function (s, t) { return cpt(s, t, 1.2); }, 40, 2, R.L.concrete(.04, '#ece8e0'), { from: [P(u0, vS)[0], P(u0, vS)[1], -500] });
    R.surface(function (s, t) { return cpt(s, t, 0); }, 40, 2, R.L.led(1, '#ffc070', .5), { from: [P(u0, vS)[0], P(u0, vS)[1], 2000] });
    [0, 1].forEach(function (t) { var prev = null; for (var i = 0; i <= 40; i++) { var q = cpt(i / 40, t, .6); if (prev) R.member(prev, q, .9, 1.4, Lwm); prev = q; } });

    /* ---- the rounded silver tower and its gold companion at the south end ---- */
    function lozenge(cu, cv, a, b, z0, z1, L, taper) {
      var n = 36, uu = 0, ring = function (sc) { var o = []; for (var i = 0; i < n; i++) { var t = i / n * 2 * PI, x = Math.cos(t) * a * sc, y = Math.sin(t) * b * sc * (1 - .15 * Math.pow(Math.abs(Math.cos(t)), 4)); var p = P(cu + x, cv + y); o.push(p); } return o; };
      var k, levels = 10;
      for (k = 0; k < levels; k++) { var za = z0 + (z1 - z0) * k / levels, zb = z0 + (z1 - z0) * (k + 1) / levels, ra = ring(1 - taper * Math.pow(k / levels, 3)), rb = ring(1 - taper * Math.pow((k + 1) / levels, 3)); uu = 0;
        for (var e = 0; e < n; e++) { var a0 = ra[e], a1 = ra[(e + 1) % n], b0 = rb[e], b1 = rb[(e + 1) % n], dx = a1[0] - a0[0], dy = a1[1] - a0[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l;
          var q0 = M.v(a0[0], za, a0[1], nx, 0, -ny, uu, za - z0, L), q1 = M.v(a1[0], za, a1[1], nx, 0, -ny, uu + l, za - z0, L), q2 = M.v(b1[0], zb, b1[1], nx, 0, -ny, uu + l, zb - z0, L), q3 = M.v(b0[0], zb, b0[1], nx, 0, -ny, uu, zb - z0, L);
          M.quad(q0, q1, q2, q3, nx, 0, -ny); uu += l; } }
      var top = ring(1 - taper); R.cap(K.orient(top, true), [], z1, R.L.roof(.3));
      for (var j = 0; j < n; j += 3) { var p0 = ring(1.01)[j], p1 = ring((1 - taper) * 1.01)[j]; R.member([p0[0], p0[1], z0], [p1[0], p1[1], z1], .5, .5, Lwm); }
    }
    lozenge(-196, 50, 22, 18, pod, 225, Lsil(225 - pod, .3), .12);
    lozenge(-228, 58, 24, 22, pod, 170, Lgold, .18);

    /* ---- the arena east of the towers: LED skin band, white metal rims, a dark low dome ---- */
    var ac = P(-80, 250), ar = 80, aH = 38;
    R.lathe(ac[0], ac[1], [[ar - 4, 0], [ar - 4, 8]], 56, R.facade('glass', { H: 8, lit: .8, albedo: '#3a3c42', light: '#ffe2bc' }));
    R.lathe(ac[0], ac[1], [[ar - 4, 8], [ar + 2, 10], [ar + 3, 12]], 56, Lwm);
    R.lathe(ac[0], ac[1], [[ar + 3, 12], [ar + 3, 30]], 56, R.L.led(1, '#ffc878', .75));
    R.lathe(ac[0], ac[1], [[ar + 3, 30], [ar + 4, 32], [ar + 1, 34]], 56, Lwm);
    R.lathe(ac[0], ac[1], [[ar + 1, 34], [ar * .7, aH + 2], [ar * .3, aH + 5], [.5, aH + 5.5]], 56, R.L.shell('#8c8a86', .2, 4));
    R.glow(ac[0], ac[1], .3, ar + 26, ar + 26, 0, '#ffc888', .12);
    // the bridge from the podium deck to the arena concourse
    var b0 = P(-80, 142), b1 = P(-80, 172); R.member([b0[0], b0[1], 12], [b1[0], b1[1], 12], 14, 5, R.L.concrete(.04, '#e4e0d8'));

    /* ---- the pool deck on the podium between the towers and the arena ---- */
    [[-150, 110, 64, 8], [-80, 118, 80, 7], [-14, 108, 46, 8], [-110, 128, 36, 4]].forEach(function (q) { var pr = rectUV(q[0], q[1], q[2], q[3]); R.pool(pr, pod + .04, { halo: .12 }); R.loungers(pr, pod + .04, { spacing: 3 }); });
    R.trees([P(-180, 112), P(-120, 106), P(-40, 124), P(10, 122), P(-150, 130), P(-60, 104)].map(function (p) { return { x: p[0], y: p[1] }; }), 'palm', { h: 9, y0: pod });

    /* ---- the garage to the south-east: white panels with horizontal slots ---- */
    var gar = rectUV(-185, 280, 100, 130);
    R.tower(gar, 42, { facade: 'parking', kind: 'parking', parapet: 1.2, plant: 0 });
    for (var z = 4; z < 42; z += 3.5) R.walls(K.offset(gar, -.3), z, z + 1.6, Lwm, z);

    /* ---- the lot ---- */
    R.treeRow([P(-232, -3), P(44, -3)], 14, 'palm', { h: 12 });
    R.site(K.orient([[-243, -140], [255, -150], [262, 112], [-115, 118]], true), { padColor: '#2a2622', feather: 22 });
    return R.finish();
  }
});
