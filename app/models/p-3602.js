/* Starr Vegas Sports Entertainment Complex (id 3602), Tourism, Planned. Picture: _photos/3602/hero.jpg (the stadium at dusk
   from its plaza: a huge smooth ring roof of silver-blue metal with a thick rounded edge and an open oculus over the pitch,
   lit trusses under it; one long side left wide open so the plaza looks straight onto the pitch and the stands; to the
   left of the opening silver metal walls with tall vertical panels, to the right a tall glass curtain wall with lit
   hospitality floors behind it; video boards hung under the roof; market stalls on the plaza). */
VDMModels.define('3602', {
  name: 'Starr Vegas Sports Entertainment Complex',
  archetype: 'stadium and arena',
  status: 'Planned',
  clear: 0,
  rot: 0,
  offset: [-46, -408],
  note: 'The rendering shows a soccer stadium under a silver-blue ring roof with a rounded edge and an oculus over the ' +
    'pitch, one end open to the plaza, silver panelled walls on one side of the opening and a tall glass wall with lit ' +
    'hospitality floors on the other, video boards under the roof. Research (notes-F.md): the 63 acre site is the south-west ' +
    'corner of West Starr Avenue and Las Vegas Boulevard South (the map point stands north of Starr, so the model is drawn ' +
    'about 200 to 600 m south of it, on the real lot between the boulevard and the freeway); the stadium has "one open end ' +
    'to the Vegas Strip" (north here); a 25,000 seat arena; a 40 storey "Big Vision Tower" with a rooftop dome venue. ' +
    'Assumed: stadium about 240 x 290 m, roof edge about 54 m; arena a round drum about 150 m across, 38 m high, on the ' +
    'boulevard; the tower round, about 170 m, on the corner (no design for arena or tower is published). Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#e6eeff', material: { stone: '#d0d4da', glass: '#2e3a4a', coat: .4, podium: '#c0c6ce' } });
    var PI = Math.PI, D = PI / 180, cx = -119, cy = -4;
    function E(t, ax, ay) { return [cx + Math.cos(t) * ax, cy + Math.sin(t) * ay]; }
    function arc(t0, t1, ax, ay, n) { var o = []; for (var i = 0; i <= n; i++) o.push(E(t0 + (t1 - t0) * i / n, ax, ay)); return o; }
    var AXW = 116, AYW = 142, HW = 46, LEAN = 7;                 // outer wall at the ground and its lean at the top
    var oA = 62 * D, oB = 118 * D, gB = 152 * D;                 // the open end (north, toward the Strip), the glass wall west of it
    // the picture's metal is a deep silver-blue; the paler tones used before went white in the low sun
    var Lsh = R.L.shell('#7b8696', .1, 3.0), Lshd = R.L.shell('#717d8e', .1, 3.0), Lwl = R.L.shell('#5f6c80', .1, 6.0), Lseam = R.L.mat('#434d5c', .002);

    /* ---- the pitch and the stands (open on the east side) ---- */
    var FX = 40, FY = 60;                                          // field edge half sizes (pitch 105 x 68 plus run-off)
    R.cap(arc(0, 2 * PI, FX, FY, 48).slice(0, 48), [], .3, R.L.turf('#4d6032', .3));
    R.cap(K.rect(cx, cy, 2 * FX - 6, 2 * FY - 8, 0), [], .32, R.L.turf('#586d36', .35));
    var tiers = [[0, .42, 1.2, 15], [.47, .7, 18, 29], [.74, .97, 32, 44]], Ls = R.L.seats('#3a4258', .85, 14);
    function ell(f) { return [FX + (AXW - 4 - FX) * f, FY + (AYW - 4 - FY) * f]; }
    tiers.forEach(function (tr, k) {
      var a = ell(tr[0]), b = ell(tr[1]), t0 = oB + (k === 0 ? 4 * D : 0), t1 = oA + 2 * PI - (k === 0 ? 4 * D : 0);
      R.surface(function (s, t) { var th = t0 + (t1 - t0) * s, p = E(th, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); return [p[0], p[1], tr[2] + (tr[3] - tr[2]) * t]; }, 56, 2, Ls, { from: [cx, cy, -150] });
      // the tier front: a lit fascia facing the pitch (clockwise arc so it faces in)
      var fr = arc(t1, t0, a[0], a[1], 56);
      R.walls(fr, Math.max(0, tr[2] - 3), tr[2], R.L.concrete(.08, '#c8ccd2'), 0, 0, true);
      R.walls(fr, tr[2] - .6, tr[2] - .25, R.L.light('#f4f6ff', 1.0), 0, 0, true);
      // the stand's ends at the open side: a sloped cheek wall
      [t0, t1].forEach(function (th, e) { var p0 = E(th, a[0], a[1]), p1 = E(th, b[0], b[1]);
        R.facePoly(e ? [[p0, Math.max(0, tr[2] - 3)], [p1, Math.max(0, tr[2] - 3)], [p1, tr[3]], [p0, tr[2]]] : [[p1, Math.max(0, tr[2] - 3)], [p0, Math.max(0, tr[2] - 3)], [p0, tr[2]], [p1, tr[3]]], R.L.concrete(.1, '#b8bcc4')); });
    });
    // the plaza runs straight in to the pitch on the open side
    R.paving(arc(oA, oB, AXW + 30, AYW + 30, 16).concat(arc(oB, oA, FX, FY, 16)), { color: '#b4aa9a', size: .8, band: 10, kerb: false, y: .08 });

    /* ---- the outer walls: silver panels leaning out, the glass wall north of the opening ---- */
    R.surface(function (s, t) { var th = gB + (oA + 2 * PI - gB) * s, h = 6.5 + (HW - 6.5) * t, p = E(th, AXW + LEAN * t * t, AYW + LEAN * t * t); return [p[0], p[1], h]; }, 60, 4, Lwl, { from: [cx, cy, 20] });
    // the tall upright panels of the picture: a dark joint every 6 degrees and one line round the wall a third of the way up
    var wl = function (th, t) { var p = E(th, AXW + LEAN * t * t + .25, AYW + LEAN * t * t + .25); return [p[0], p[1], 6.5 + (HW - 6.5) * t]; }, wn = 45, wa = oA + 2 * PI - gB;
    for (var w1 = 1; w1 < wn; w1++) for (var w2 = 0; w2 < 3; w2++) R.member(wl(gB + wa * w1 / wn, w2 / 3), wl(gB + wa * w1 / wn, (w2 + 1) / 3), .45, .3, Lseam);
    for (w1 = 0; w1 < 60; w1++) R.member(wl(gB + wa * w1 / 60, .34), wl(gB + wa * (w1 + 1) / 60, .34), .3, .45, Lseam);
    // the paved concourse apron all round the stadium, ringed with shade trees
    R.paving(arc(0, 2 * PI, AXW + 30, AYW + 30, 72).slice(0, 72), { holes: [arc(2 * PI, 0, AXW - 3, AYW - 3, 72).slice(0, 72)], color: '#b8ae9e', size: .8, band: 14, y: .05 });
    R.along(arc(0, 2 * PI, AXW + 25, AYW + 25, 96), 18).forEach(function (p) { var th = Math.atan2((p.y - cy) / AYW, (p.x - cx) / AXW); if (th < 0) th += 2 * PI; if (th > oA - .05 && th < oB + .05) return; R.tree(p.x, p.y, { h: 7, color: '#6a7a3a' }); });
    // a lit glass concourse at the foot of the metal walls, set under them
    R.walls(arc(gB, oA + 2 * PI, AXW - 1.5, AYW - 1.5, 60), 0, 6.6, R.facade('podium', { H: 6.5, color: '#eef2ff', albedo: '#c0c6ce' }), 0, 0, true);
    var gl = arc(oB, gB, AXW + 2, AYW + 2, 14);
    R.walls(gl, 0, HW, R.facade('glass', { H: HW, lit: .7, coat: .3, albedo: '#2a3644', light: '#ffe8cc' }), 0, 0, true);
    for (var i = 0; i <= 14; i++) { var q = gl[i]; R.member([q[0], q[1], 0], [q[0], q[1], HW], .5, .9, R.L.concrete(.12, '#c8ccd2')); }
    for (var f = 6; f < HW; f += 6) R.walls(arc(oB, gB, AXW + 2.3, AYW + 2.3, 14), f - .35, f, R.L.concrete(.12, '#b8bcc4'), f - .35, 0, true);
    // the great pier that closes the opening on its south side, and a smaller one on the north
    var pS = E(oA, AXW + 2, AYW + 2), pN = E(oB, AXW + 2, AYW + 2);
    R.box(pS[0], pS[1], 0, 9, 7, HW + 4, oA + PI / 2, Lsh, Lshd); R.box(pN[0], pN[1], 0, 4, 4, HW + 4, oB + PI / 2, Lsh, Lshd);

    /* ---- the ring roof: rounded silver edge, a lit underside, the oculus over the pitch ---- */
    var RXo = AXW + LEAN + 10, RYo = AYW + LEAN + 10, RXi = FX + 32, RYi = FY + 30, Hr0 = 54, Hr1 = 47;
    var rh = function (t) { return Hr0 + (Hr1 - Hr0) * t + 3.2 * Math.sin(PI * t); };
    R.surface(function (s, t) { var p = E(s * 2 * PI, RXo + (RXi - RXo) * t, RYo + (RYi - RYo) * t); return [p[0], p[1], rh(t)]; }, 72, 5, Lsh, { from: [cx, cy, -400] });
    R.surface(function (s, t) { var p = E(s * 2 * PI, RXo + (RXi - RXo) * t, RYo + (RYi - RYo) * t); return [p[0], p[1], rh(t) - 3.2]; }, 72, 3, R.L.light('#c8d2e8', .18), { from: [cx, cy, 400] });
    // the rounded edge: a deep band, a lit reveal along its foot
    R.surface(function (s, t) { var th = s * 2 * PI, a = t * PI, rr = 1 + .028 * Math.sin(a); var p = E(th, RXo * rr, RYo * rr); return [p[0], p[1], Hr0 - 3.2 + 3.2 * (1 - Math.cos(a)) / 2]; }, 72, 4, Lsh, { from: [cx, cy, Hr0 - 1.6] });
    R.walls(arc(0, 2 * PI, RXo + .2, RYo + .2, 72).slice(0, 72), Hr0 - 3.6, Hr0 - 3.1, R.L.light('#e8f0ff', .8), Hr0 - 3.6);
    // the inner edge: a ring of floodlights over the pitch, trusses radiating under the roof
    R.walls(arc(2 * PI, 0, RXi + .3, RYi + .3, 72).slice(0, 72), Hr1 - 3.4, Hr1 - 2.6, R.L.light('#f4f8ff', 2.2), Hr1 - 3.4);
    var Ltr = R.L.lattice('#c8d0dc', .25, 1.4);
    for (i = 0; i < 36; i++) { var th = i / 36 * 2 * PI, a2 = E(th, RXo - 6, RYo - 6), b2 = E(th, RXi + 1, RYi + 1);
      R.member([a2[0], a2[1], rh(.08) - 3.6], [b2[0], b2[1], rh(1) - 3.6], 1.2, 1.6, Ltr); }
    R.glow(cx, cy, .6, FX * 1.25, FY * 1.25, 0, '#e6f0ff', .14);
    // the video boards hung under the roof at the south end, facing the pitch
    var vb = E(-PI / 2, 0, FY + 4);
    R.box(vb[0], vb[1], 30, 34, 3, 9, 0, R.L.paint('#1c1e24', .02), R.L.paint('#1c1e24', .02));
    R.box(vb[0], vb[1] + 1.55, 30.6, 31, .08, 7.8, 0, R.L.led(0, '#7ad070', 1.1));
    R.member([vb[0] - 12, vb[1], 39], [vb[0] - 12, vb[1], rh(1) - 3], .1, .1, R.L.paint('#888', .02)); R.member([vb[0] + 12, vb[1], 39], [vb[0] + 12, vb[1], rh(1) - 3], .1, .1, R.L.paint('#888', .02));

    /* ---- the arena (no design published: a typical NBA-ready arena): a lit glass concourse, a drum of vertical silver
       fins over dark glass, an LED ribbon, a shallow metal roof with a ring of skylights, a glazed entry pavilion on the plaza ---- */
    var ac = [204, -60], ar = 72;
    R.lathe(ac[0], ac[1], [[ar, 0], [ar, 11]], 56, R.facade('glass', { H: 11, lit: .7, coat: .4, albedo: '#3a4a5c', light: '#ffe6c8' }));
    R.cyl(ac[0], ac[1], ar + 6, 10.6, 11.6, 56, R.L.mat('concrete'), R.L.roof(.3));
    R.lathe(ac[0], ac[1], [[ar - 1, 11.6], [ar + 2, 34]], 56, R.facade('glass', { H: 23, lit: .15, coat: .6, albedo: '#46586c', light: '#eef4ff' }));
    for (var fi = 0; fi < 72; fi++) { var fa = fi / 72 * 2 * PI, f0 = [ac[0] + Math.cos(fa) * (ar + .4), ac[1] + Math.sin(fa) * (ar + .4)], f1 = [ac[0] + Math.cos(fa) * (ar + 3.2), ac[1] + Math.sin(fa) * (ar + 3.2)];
      R.member([f0[0], f0[1], 12], [f1[0], f1[1], 34], .9, .35, R.L.paint('#c2c8d0', .04)); }
    R.cyl(ac[0], ac[1], ar + 3.4, 24, 26.4, 56, R.L.led(0, '#e8f0ff', 1.0));
    R.cyl(ac[0], ac[1], ar + 3.6, 34, 36, 56, R.L.paint('#b8c0ca', .04), R.L.roof(.3));
    R.dome(ac[0], ac[1], ar + 2, 36, 8, Lshd, 56, 5);
    R.cyl(ac[0], ac[1], ar * .45, 43.4, 44.2, 32, R.L.glassRoof('#dfe8f2', .2));
    var ep = K.rect(ac[0] - ar - 10, ac[1], 22, 46, 0);
    R.walls(ep, 0, 16, R.facade('glass', { H: 16, lit: .6, coat: .4, albedo: '#3e5064', light: '#ffeedd' }), 0);
    R.cap(ep, [], 16, R.L.paint('#c2c8d0', .04)); R.walls(K.offset(ep, -.5), 15, 16.6, R.L.paint('#c2c8d0', .04), 15);
    R.canopy(K.rect(ac[0] - ar - 27, ac[1], 10, 40, 0), 6, 7, { color: '#eaf0ff', pool: .25 });

    /* ---- the Big Vision Tower (40 storeys in the developer's description; no design published): a round tower of blue-silver
       glass with slim silver floor bands, on a glazed base, the rooftop dome venue under a silver ring, on the corner ---- */
    var bt = [258, 126], btr = 24, BTH = 166;
    R.lathe(bt[0], bt[1], [[btr + 6, 0], [btr + 6, 16]], 48, R.facade('glass', { H: 16, lit: .6, coat: .4, albedo: '#3e5064', light: '#ffe6c8' }));
    R.cyl(bt[0], bt[1], btr + 7, 15.6, 16.6, 48, R.L.paint('#c2c8d0', .04), R.L.roof(.25));
    R.lathe(bt[0], bt[1], [[btr, 16.6], [btr, BTH]], 48, R.facade('glass', { H: BTH - 16.6, lit: .2, coat: .65, albedo: '#6f8ca8', light: '#eef4ff', storey: 4 }));
    for (var fl = 20.8; fl < BTH; fl += 4.2) R.cyl(bt[0], bt[1], btr + .3, fl - .25, fl + .25, 48, R.L.paint('#c8ced6', .04));
    for (fi = 0; fi < 24; fi++) { var ta = fi / 24 * 2 * PI; R.member([bt[0] + Math.cos(ta) * (btr + .4), bt[1] + Math.sin(ta) * (btr + .4), 16.6], [bt[0] + Math.cos(ta) * (btr + .4), bt[1] + Math.sin(ta) * (btr + .4), BTH], .35, .5, R.L.paint('#c8ced6', .04)); }
    R.cyl(bt[0], bt[1], btr + 1.2, BTH, BTH + 2.6, 48, R.L.paint('#c8ced6', .04), R.L.roof(.2));
    R.dome(bt[0], bt[1], btr - 2, BTH + 2.6, 15, R.L.glassRoof('#cfdbe8', .18), 40, 6);
    for (fi = 0; fi < 16; fi++) { var da = fi / 16 * 2 * PI, prv = null;
      for (var k2 = 0; k2 <= 6; k2++) { var e2 = k2 / 6 * PI / 2, q = [bt[0] + Math.cos(da) * (btr - 1.6) * Math.cos(e2), bt[1] + Math.sin(da) * (btr - 1.6) * Math.cos(e2), BTH + 2.6 + 15.2 * Math.sin(e2)];
        if (prv) R.member(prv, q, .3, .3, R.L.paint('#c8ced6', .04)); prv = q; } }

    /* ---- the plaza: from Starr Avenue to the stadium's open end and the arena; lamps, market stalls ---- */
    var plaza = K.orient([[-254, 194], [316, 194], [316, 162], [116, 18], [116, -152], [16, -152], [16, 158], [-254, 158]], true);
    R.paving(plaza, { color: '#b8ae9e', size: .8, band: 12, y: .06 });
    // planted squares with shade trees across the plaza, between the stadium and the arena
    for (var gx = -230; gx <= 300; gx += 26) if (gx < -216 || gx > -100) R.trees([[gx, 186], [gx + 13, 166]], 'tree', { h: 7.5, color: '#6a7a3a' });
    for (var gy = 140; gy >= -140; gy -= 24) R.trees([[30, gy], [62, gy - 12]], 'tree', { h: 7.5, color: '#6a7a3a' });
    R.along([[-244, 176], [296, 176]], 24).forEach(function (p) { R.member([p.x, p.y, .1], [p.x, p.y, 8], .22, .22, R.L.paint('#55565a', .02));
      R.box(p.x, p.y, 8, .6, .6, .3, 0, R.L.light('#ffe2bc', 2), R.L.light('#ffe2bc', 2)); R.glow(p.x, p.y, .2, 10, 10, 0, '#ffd9a8', .09); });
    R.along([[96, 158], [96, -142]], 24).forEach(function (p) { R.member([p.x, p.y, .1], [p.x, p.y, 8], .22, .22, R.L.paint('#55565a', .02));
      R.box(p.x, p.y, 8, .6, .6, .3, 0, R.L.light('#ffe2bc', 2), R.L.light('#ffe2bc', 2)); R.glow(p.x, p.y, .2, 10, 10, 0, '#ffd9a8', .09); });
    for (i = 0; i < 12; i++) { var sx = -204 + (i % 6) * 16, sy = 186 - Math.floor(i / 6) * 16;
      R.box(sx, sy, .1, 7, 4, 2.6, 0, R.L.light('#ffcf90', .45), R.L.paint('#9a2a22', .05)); R.glow(sx, sy, .2, 7, 6, 0, '#ffc888', .1); }
    R.treeRow([[-254, 202], [236, 202]], 15, 'palm', { h: 11 }); R.treeRow([[328, 178], [328, -192]], 15, 'palm', { h: 11 });
    /* ---- car parks: along the freeway side and south of the arena ---- */
    R.parkingLot(K.rect(-304, -12, 60, 330, 0), { lamp: 28, trees: 24, k: .2 });
    R.parkingLot(K.rect(216, -182, 200, 44, 0), { lamp: 28, trees: 24, k: .2 });
    R.site([[-339, 208], [338, 208], [338, -208], [-339, -208]], { feather: 24 });
    var out = R.finish();
    /* where nothing should grow, in the model's own metres: the stadium with its apron, the plaza, the arena with its entry pavilion, the
       tower, the two car parks. The bare land between them keeps its desert plants. Many-sided rings of uneven size, a metre or two out. */
    out.plants = [arc(0, 2 * PI, AXW + 32, AYW + 32, 40).slice(0, 40), K.offset(plaza, -1.5), K.circle(ac[0], ac[1], ar + 8, 36), K.rect(ac[0] - ar - 21, ac[1], 26, 50, 0), K.circle(bt[0], bt[1], btr + 9, 24),
      K.rect(-304, -12, 63, 333, 0), K.rect(216, -182, 203, 47, 0)];
    return out;
  }
});
