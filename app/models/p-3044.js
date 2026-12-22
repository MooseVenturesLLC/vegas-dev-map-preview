/* Mesquite Justice Facility Expansion (id 3044), Non-Tourism, Under Construction. The record has no picture. Research:
   _photos/3044/research/ (the city's own construction progress photos, October 2025 and January 2026: the new wing in
   grey split-face concrete block with a rough-faced band near the top, its walls up with the inside full of shoring and
   scaffold, flat metal carports beside it, then new asphalt and rollers in the yard; the existing facility with its brick-red
   round entry). The existing building stays as the city layer draws it; this is the new wing east of it. */
VDMModels.define('3044', {
  name: 'Mesquite Justice Facility Expansion',
  archetype: 'civic addition',
  status: 'Under Construction',
  clear: 0,
  rot: -10,
  note: 'The city\'s construction photos (October 2025, January 2026) show the expansion as a plain wing of grey split-face ' +
    'concrete block, one tall storey, with a band of rough-faced block near the top, built against the slope behind the ' +
    'existing facility, with flat metal carports beside it and a newly paved yard. Modelled: that wing, about 40 x 24 m and ' +
    '7 m to the parapet (sizes assumed from the photos), a few narrow windows, a flat roof with plant, two carports and the ' +
    'new asphalt, east of the existing building (which stays as the city layer draws it). Its exact place on the property is ' +
    'assumed; turned 10 degrees to the existing building\'s grid. Under construction: scaffold still on the north end, a ' +
    'roller on the fresh asphalt, block pallets, site lights and a fence, a solid outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'precast' });
    var PI = Math.PI, uc = R.status === 'uc', cx = 64, cy = 4, W = 24, D = 40, H = 7.0;
    var ring = K.rect(cx, cy, W, D, 0);
    var Lcmu = R.facade('stone', { H: H + 1, lit: 'blank', albedo: '#aaa69e', wash: .6 }), Lsplit = R.facade('stone', { H: H + 1, lit: 'blank', albedo: '#8e8a84', wash: .5 });

    /* ---- the wing: grey block walls, the rough-faced band, a light coping, a flat roof with plant ---- */
    R.walls(ring, 0, H, Lcmu, 0);
    R.walls(K.offset(ring, -.12), 5.0, 5.9, Lsplit, 5.0);
    R.walls(K.offset(ring, -.15), H - .25, H + .1, R.facade('stone', { H: H + 1, lit: 'blank', albedo: '#c8c4bc', wash: .7 }), H - .25);
    R.cap(K.offset(ring, .3), [], H - .3, R.L.roof(.2, 0, false, 2));
    R.plant(K.offset(ring, 4), [], H - .3, { density: .5, skylights: 0, blocks: 0 });
    // narrow windows and a steel door on the long faces
    [-1, 1].forEach(function (sd) { for (var i = 0; i < 4; i++) { var y = cy - 12 + i * 8;
      R.box(cx + sd * (W / 2 + .02), y, 2.2, .06, 1.0, 1.4, 0, R.facade('glass', { H: 2, lit: .5, albedo: '#262a30', fb: 0 })); } });
    R.box(cx - W / 2 - .03, cy + 14, 0, .08, 1.2, 2.3, 0, R.L.mat('#5a5c60'));

    /* ---- the carports and the new asphalt yard ---- */
    var Lmetal = R.L.roof(.2, 0, false, 3), Lpost = R.L.mat('#b8bcc2');
    [[cx + W / 2 + 12, cy - 6, 34], [cx - W / 2 - 10, cy - 30, 30]].forEach(function (c, n) {
      var w = n ? c[2] : 7, d = n ? 7 : c[2];
      R.box(c[0], c[1], 2.9, w, d, .25, 0, Lpost, Lmetal);
      for (var u = -1; u <= 1; u += 2 / 3) R.cyl(c[0] + (n ? u * (w / 2 - .5) : 0), c[1] + (n ? 0 : u * (d / 2 - .5)), .12, 0, 2.9, 6, Lpost); });
    R.cap(K.rect(cx + 2, cy - 28, 52, 14, 0), [], .1, R.L.road(0, 7, 0));

    /* ---- under construction ---- */
    if (uc) {
      R.scaffold([[cx - W / 2, cy + D / 2], [cx + W / 2, cy + D / 2]].reverse(), 0, H + 1, { open: true, off: 1.3 });
      R.machine('roller', cx - 6, cy - 28, 0); R.machine('roller', cx + 14, cy - 27, PI);
      for (var k = 0; k < 6; k++) R.box(cx - 10 + (k % 3) * 2, cy + D / 2 + 5 + Math.floor(k / 3) * 2.6, 0, 1.6, 2.2, 1.2, 0, Lcmu, Lsplit);   // block pallets
      [[cx - 20, cy + 26], [cx + 24, cy - 34]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 10, aim: Math.atan2(cy - q[1], cx - q[0]), k: .1 }); });
      R.hoarding(K.rect(cx + 2, cy - 2, 44, 52, 0), { h: 2.0, spacing: 14, color: '#4a4e54' });
    }
    R.site(K.rect(cx + 2, cy - 2, 48, 56, 0), { pad: false });
    return R.finish();
  }
});
