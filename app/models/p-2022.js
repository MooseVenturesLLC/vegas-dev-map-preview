/* 215 Beltway and Summerlin Parkway Exchange (id 2022), Transportation, Under Construction. Picture: _photos/2022/hero.jpg (an
   aerial rendering of the rebuilt exchange: the long new curved flyover crosses the Beltway south of the parkway bridge).
   Research (notes-I.md): Clark County, "construction of a new flyover ramp from southbound CC-215 to eastbound Summerlin
   Parkway", "new bridges", "widening of the existing Summerlin Parkway bridge" and "three new trail bridges to expand the
   City of Las Vegas Trail across CC-215"; $130 million; work began February 2025. */
VDMModels.define('2022', {
  name: '215 Beltway-Summerlin Parkway Exchange',
  archetype: 'transport (interchange works)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'The map already draws the freeways and, from the map data, the structures being built: the new flyover bridge ' +
    'crossing the Beltway about 170 m south of the parkway (mapped as under construction, with its span over the east ' +
    'carriageway still missing), the parkway bridge widening and a trail bridge just north of the parkway. So the model ' +
    'draws no deck of its own: it dresses those real structures as new work. In the missing span of the flyover: steel ' +
    'falsework towers, the first girders on them, formwork, a crawler crane setting the next girder and a mobile crane; ' +
    'falsework and fresh pale barrier along the south edge of the parkway bridge where it is being widened; the steel ' +
    'arches going up over the mapped trail bridge; concrete barriers along the work zones; three staging yards with ' +
    'girders, rebar, cabins and machines. The deck height of about 6 m and the exact positions follow the map data; the ' +
    'details of the works are assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'precast' });
    var PI = Math.PI, uc = R.status === 'uc', i;
    var Lnew = R.L.mat('#c9c4b8'), Lfw = R.L.scaffold('#8a8e94', .2), Lst = R.L.paint('#7a7e84', .02), Lbar = R.L.mat('#d4d0c6');
    var DH = 6.0;                                                   // the map's deck level for one bridge level

    /* ---- the flyover's missing span over the east carriageway (map data: deck ends at x 24 and resumes at x 76) ---- */
    var a = [24, -177], b = [76, -168], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    var P = function (t, v) { return [a[0] + (b[0] - a[0]) * t - Math.sin(ang) * v, a[1] + (b[1] - a[1]) * t + Math.cos(ang) * v]; };
    if (uc) {
      [.2, .5, .8].forEach(function (t) { var p = P(t, 0); R.box(p[0], p[1], 0, 3.2, 12, DH - 1.6, ang, Lfw, Lst); R.box(p[0], p[1], DH - 1.6, 3.6, 13, .5, ang, Lst, Lst); });
      [-4, -1.3, 1.3].forEach(function (v) { var p0 = P(0, v), p1 = P(.62, v); R.member([p0[0], p0[1], DH - 1.0], [p1[0], p1[1], DH - 1.0], .8, 1.8, Lnew); });   // girders set so far
      var g0 = P(.62, 4), g1 = P(1, 4); R.member([g0[0], g0[1], DH - 1.0], [g1[0], g1[1], DH - 1.0], .8, 1.8, Lnew);
      var e0 = P(0, 0); R.box(e0[0], e0[1], DH - .3, 3, 12.5, 1.2, ang, R.L.timber('#9a7a54', true), Lnew);                      // formwork at the deck end
      for (i = 0; i < 8; i++) { var rp = P(.05 + i * .06, (i % 2 ? 1 : -1) * 3); R.member([rp[0], rp[1], DH + .1], [rp[0], rp[1], DH + 1.4], .05, .05, R.L.paint('#5a3a28', .01)); }
      var cr = P(.5, 22); R.crawlerCrane(cr[0], cr[1], ang - PI / 2, { boom: 46, angle: 64 });
      var hook = P(.82, 0); R.member([hook[0], hook[1], DH + 3.2], [hook[0], hook[1], DH + 3.6], 26, .9, Lnew);                   // the next girder in the air
      var mc = P(.1, -24); R.mobileCrane(mc[0], mc[1], ang, { boom: 30, angle: 55, slew: 1.6 });
      // k-rail closing the lanes under the span
      [-8, 8].forEach(function (dx) { R.ribbon([[50 + dx, -230], [50 + dx, -110]], .6, .85, Lbar); });
    }

    /* ---- the parkway bridge widening: falsework and fresh barrier along its south edge (map data y about 5) ---- */
    if (uc) {
      for (i = 0; i < 7; i++) R.box(-30 + i * 12, -1.5, 0, 6, 5, DH - .6, 0, Lfw, Lst);
      R.box(8, -1.5, DH - .6, 80, 6, .5, 0, Lst, Lst);
      R.box(8, -4.3, DH - .1, 80, .45, 1.1, 0, Lbar, Lbar);
      R.ribbon([[-36, -10], [52, -16]], .6, .85, Lbar);
    }

    /* ---- the trail bridge north of the parkway (map data: path bridge y about 55 to 60): its steel arches ---- */
    (function () {
      var t0 = [-35, 60], t1 = [59, 52], ta = Math.atan2(t1[1] - t0[1], t1[0] - t0[0]), span = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]);
      var Ls = R.L.paint('#d8d4ca', .02), cx = (t0[0] + t1[0]) / 2, cy = (t0[1] + t1[1]) / 2, c = Math.cos(ta), s = Math.sin(ta);
      var Pt = function (u, v, z) { return [cx + u * c - v * s, cy + u * s + v * c, z]; }, built = uc ? .7 : 1;
      [-1, 1].forEach(function (sd) {
        R.surface(function (q, w) { var u = -span / 2 + span * q * built, z = DH + 9 * Math.sin(PI * q * built) + w * .7; return Pt(u, sd * 2.4, z); }, 14, 1, Ls, { both: true });
        for (var k = 1; k < 10 * built; k++) { var u = -span / 2 + span * k / 10; R.member(Pt(u, sd * 2.4, DH), Pt(u, sd * 2.4, DH + 9 * Math.sin(PI * k / 10)), .1, .1, Ls); } });
      if (uc) { var f = Pt(span * .3, 0, 0); R.box(f[0], f[1], 0, 4, 6, DH - .5, ta, Lfw, Lst); }
    })();

    /* ---- staging yards ---- */
    if (uc) {
      var yards = [[140, -110, 64, 34, .1], [-110, -120, 56, 32, 0], [-90, 120, 50, 30, -.3]];
      yards.forEach(function (q) {
        R.pad(K.rect(q[0], q[1], q[2], q[3], q[4]), { color: '#9a8c78', feather: 8 });
        R.hoarding(K.rect(q[0], q[1], q[2], q[3], q[4]), { h: 1.8, spacing: 12, color: '#c9c3b8' });
        for (i = 0; i < 4; i++) R.member([q[0] - q[2] / 2 + 8 + i * 4, q[1] - 12, .9], [q[0] - q[2] / 2 + 8 + i * 4, q[1] + 12, .9], .8, 1.8, Lnew);
        for (i = 0; i < 3; i++) R.pipe([q[0] + 6, q[1] - 8 + i * 1.2, .4], [q[0] + 18, q[1] - 8 + i * 1.2, .4], .25, R.L.paint('#6a4a34', .01));
        R.box(q[0] + q[2] / 2 - 9, q[1] - q[3] / 2 + 5, 0, 12, 3, 2.9, q[4], R.facade('glass', { H: 2.9, lit: .9, albedo: '#5a5e64' }), R.L.mat('concrete'));
        R.floodlight(q[0] - q[2] / 2, q[1] - q[3] / 2, { h: 11, k: .1 }); R.floodlight(q[0] + q[2] / 2, q[1] + q[3] / 2, { h: 11, k: .1 });
      });
      R.machine('excavator', 150, -100, 2.2); R.machine('loader', 122, -118, .4); R.machine('truck', 168, -122, .15); R.machine('mixer', 40, -150, .3);
      R.machine('roller', -96, 112, -.4); R.machine('truck', -118, -110, 2.7);
      [[10, -150], [90, -195], [-30, -15], [50, -20]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 13, aim: Math.atan2(-170 - q[1], 50 - q[0]), k: .12 }); });
    }
    R.site(K.orient([[-140, 160], [90, 160], [260, 20], [260, -220], [-140, -220]], true), { pad: false, halo: .06 });
    return R.finish();
  }
});
