/* Top Gun Vegas (id 90009), Tourism, Planned. GRADE B: the attraction's own published concept rendering, drawn for its
   earlier site, carried to the new one.
   Sources (read 2026-12-22):
   - The owner's release, Advent Allen Entertainment via PR Newswire, 2026-07-21 (republished at finviz.com, item 370487):
     "4815 South Las Vegas Boulevard", "2.48-acre", "Fronting directly on Las Vegas Boulevard, the property backs onto Harry
     Reid International Airport", "just north of the iconic Welcome to Fabulous Las Vegas sign", "Hangar 2-inspired
     architecture and design"; first-look renderings for this site are promised later (Attractions Magazine says no new
     rendering came with the purchase).
   - The rendering: "Official Top Gun Vegas destination rendering" (deeparrival.com, July 2026; the same picture ran in
     May 2025 when the attraction was announced for a site by the Strat, casino.org): copy at
     app/models/_photos/90009/deeparrival-rendering.jpg. A hangar: a shallow barrel roof, a glazed arched front with timber
     trusses behind the glass, dark corrugated hangar doors with steel cross-bracing either side, a grey concrete tower
     behind on the left with a round seal, the TOP GUN wings logo over the entrance, a P-51 Mustang on a pylon by the door,
     a flagpole, palms, a paved forecourt.
   - Site: Clark County Assessor parcels (maps.clarkcountynv.gov, Assessor/Layers, read 2026-12-22) 162-33-101-013 (1.19
     acres), 162-33-101-002 (1.01) and 162-33-101-014 (0.28) add up to exactly 2.48 acres and lie on Las Vegas Boulevard
     between the Pinball Hall of Fame parcel (162-33-101-020) and the parcels north of it; the county's address points put
     4899 S Las Vegas Blvd on 013 and 4925 (the Pinball Hall of Fame) to the south. That these three are the 2.48 acres is
     my inference (the sum and the release's "next to the Pinball Hall of Fame"); no source names the parcels. */
VDMModels.define('90009', {
  name: 'Top Gun Vegas',
  archetype: 'attraction (hangar)',
  status: 'Planned',
  clear: 15,
  rot: 0,
  offset: [6, -28],                 // measured from the list's point on parcel 162-33-101-002 (the dot moved there 2026-12-22)
  note: 'From the attraction\'s own concept rendering (published with the 2025 announcement and again in July 2026; drawn ' +
    'for the earlier site by the Strat), since the owner says the new site keeps a Hangar 2-inspired design and its own ' +
    'renderings are still to come. A hangar facing Las Vegas Boulevard (west): a shallow silver barrel roof, a glazed ' +
    'arched front showing timber trusses, dark corrugated hangar doors with pale steel cross-bracing either side, a grey ' +
    'concrete tower behind on the north side with a round seal, the TOP GUN wings logo over the door, a P-51 Mustang on a ' +
    'pylon by the entrance, a flagpole, palms and a paved forecourt; car parking behind. Assumed: every size (arch span ' +
    '26 m, doors 12.7 m, crown 16.3 m, hall 50 m deep, tower 19 m, read from the people and the aircraft in the rendering), ' +
    'the plan, the sides and back, which the rendering does not show, and the parking. Site: the three county parcels that ' +
    'add up to the release\'s 2.48 acres, north of the Pinball Hall of Fame (the list\'s point was on the Pinball Hall of ' +
    'Fame itself until 2026-12-22; it is now on parcel 162-33-101-002, the stated address, and the model stands 6 m east and 28 m south of it).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' });
    var PI = Math.PI, OX = -104, OY = 63;   // the plan below is written in metres from the list's OLD point (before 2026-12-22); these two put it in the model's own frame
    function P(x, y) { return [x - OX, y - OY]; }
    function ring(list) { return K.orient(list.map(function (q) { return P(q[0], q[1]); }), true); }
    var XF = -130, XB = -80, YS = 49, YN = 75, YC = 62, SPR = 12.7, RISE = 3.6;            // front, back, arch sides, springing, rise
    var Ldoor = R.L.timber('#3a3c40'), Lsteel = R.L.mat('#c4c6c4', .01), Ldark = R.L.mat('#2e3034', .01), Lconc = R.L.mat('#9c9a96', .01);
    var Lroof = R.L.shell('#a4a8ac', .05, 1.6), Ltruss = R.L.mat('#9a7448', .01);
    var Fglass = R.facade('glass', { H: 16, lit: .82, albedo: '#3e3a34', coat: .35, color: '#ffd9a8' });
    function archH(y) { var e = (y - YC) / ((YN - YS) / 2); return SPR + RISE * Math.max(0, 1 - e * e); }   // the arch line over the front

    /* ---- the forecourt and the parking ---- */
    R.paving(ring([[-150, 17], [-130, 17], [-130, 108], [-166, 108], [-166, 72], [-150, 72]]), { size: 1.1, band: 6, color: '#cbbfae' });
    R.paving(ring([[-130, 22], [-82, 22], [-82, 47], [-130, 47]]), { size: .8, color: '#bfb5a6' });
    R.parkingLot(ring([[-76, 20], [-44, 20], [-44, 70], [-76, 70]]), { lamp: 24 });

    /* ---- the hall: long walls of dark corrugated metal, the barrel roof ---- */
    R.walls(ring([[XF, YS], [XB, YS], [XB, YN], [XF, YN]]), 0, SPR, Ldoor, 0);
    R.asRoof(function () { R.barrel(P((XF + XB) / 2, YC)[0], P((XF + XB) / 2, YC)[1], XB - XF + 1.2, YN - YS + 1.2, 0, SPR, RISE, Lroof, 14); });
    // the back gable, filled
    R.facePoly([[P(XB, YS), SPR]].concat([0, .1, .25, .4, .5, .6, .75, .9, 1].map(function (f) { var y = YS + (YN - YS) * f; return [P(XB, y), archH(y)]; })).concat([[P(XB, YN), SPR]]), Ldoor, { from: P(XB - 5, YC).concat([SPR]) });

    /* ---- the front: glazed arch in the middle, hangar doors either side, a dark band under the arch over the doors ---- */
    var g0 = 54.5, g1 = 69.5, x = P(XF, 0)[0];
    R.walls([P(XF, g1), P(XF, g0)], 0, SPR, Fglass, 0, 0, true);                          // the glass up to the springing
    R.facePoly([[P(XF - .05, g0), SPR]].concat([0, .2, .4, .5, .6, .8, 1].map(function (f) { var y = g0 + (g1 - g0) * f; return [P(XF - .05, y), archH(y) - .4]; })).concat([[P(XF - .05, g1), SPR]]), R.L.glassRoof('#ffd29a', .5), { from: P(XF + 3, YC).concat([SPR + 1]) });
    // the dark band over the doors up to the arch, and the arch's edge
    [[YS - .6, g0], [g1, YN + .6]].forEach(function (b) { var pts = [[P(XF - .1, b[0]), SPR]]; for (var f = 0; f <= 1.001; f += .25) { var y = b[0] + (b[1] - b[0]) * f; pts.push([P(XF - .1, y), archH(Math.max(YS, Math.min(YN, y)))]); } pts.push([P(XF - .1, b[1]), SPR]); R.facePoly(pts, Ldark, { from: P(XF + 3, YC).concat([SPR + 1]) }); });
    for (var i = 0; i < 16; i++) { var ya = YS - .6 + (YN - YS + 1.2) * i / 16, yb = YS - .6 + (YN - YS + 1.2) * (i + 1) / 16, pa = P(XF - .4, ya), pb = P(XF - .4, yb);
      R.member([pa[0], pa[1], archH(Math.max(YS, Math.min(YN, ya))) + .2], [pb[0], pb[1], archH(Math.max(YS, Math.min(YN, yb))) + .2], .8, .7, Ldark); }
    // timber trusses seen through the glass: a row of V struts under the arch
    for (i = 0; i < 9; i++) { var y0 = g0 + .8 + i * 1.6, pa2 = P(XF + .6, y0), pb2 = P(XF + .6, y0 + .8);
      R.member([pa2[0], pa2[1], SPR - .2], [pb2[0], pb2[1], archH(y0 + .8) - .9], .22, .22, Ltruss); R.member([pb2[0], pb2[1], archH(y0 + .8) - .9], [pa2[0], pa2[1] + 1.6, SPR - .2], .22, .22, Ltruss); }
    // a mezzanine edge behind the glass
    R.box(P(XF + 1.2, YC)[0], P(XF + 1.2, YC)[1], 5.2, 1.2, g1 - g0 - .4, .5, 0, Lsteel, Lsteel);
    // the hangar doors: north 69.5 to 80 (past the arch, as the rendering shows), south 49.5 to 54.5, then a narrow glass bay
    function doors(ya, yb, h) { var a = P(XF - .3, ya), b = P(XF - .3, yb), n = Math.max(1, Math.round((yb - ya) / 5));
      R.walls([b, a], 0, h, Ldoor, 0, 0, true); R.walls([P(XF - .2, yb), P(XF - .2, ya)].map(function (q) { return q; }), h - .01, h + .01, Ldark, 0, 0, true);
      for (var k = 0; k <= n; k++) { var y = ya + (yb - ya) * k / n, q = P(XF - .55, y); R.member([q[0], q[1], 0], [q[0], q[1], h], .35, .3, Lsteel); }
      for (k = 0; k < n; k++) { var y1 = ya + (yb - ya) * k / n, y2 = ya + (yb - ya) * (k + 1) / n, q1 = P(XF - .6, y1), q2 = P(XF - .6, y2);
        R.member([q1[0], q1[1], .3], [q2[0], q2[1], h / 2], .2, .2, Lsteel); R.member([q2[0], q2[1], .3], [q1[0], q1[1], h / 2], .2, .2, Lsteel);
        R.member([q1[0], q1[1], h / 2], [q2[0], q2[1], h - .3], .2, .2, Lsteel); R.member([q2[0], q2[1], h / 2], [q1[0], q1[1], h - .3], .2, .2, Lsteel);
        R.member([q1[0], q1[1], h / 2], [q2[0], q2[1], h / 2], .25, .25, Lsteel); } }
    doors(g1, 80, SPR); doors(49.5, g0, SPR);
    R.walls([P(XF, 49.5), P(XF, 46.8)], 0, SPR - .5, Fglass, 0, 0, true);
    // the north door bay's own box behind (it stands out past the hall) and the south glass bay
    R.walls(ring([[XF, YN], [XF + 14, YN], [XF + 14, 80], [XF, 80]]), 0, SPR, Ldoor, 0);
    R.asRoof(function () { R.cap(ring([[XF, YN], [XF + 14, YN], [XF + 14, 80], [XF, 80]]), [], SPR, R.L.roof(.35, 0)); });
    R.walls(ring([[XF, 40], [XF + 30, 40], [XF + 30, YS], [XF, YS]]), 0, SPR - .5, R.facade('glass', { H: 12.2, lit: .6, albedo: '#3e4248', coat: .5 }), 0);
    R.asRoof(function () { R.cap(ring([[XF, 40], [XF + 30, 40], [XF + 30, YS], [XF, YS]]), [], SPR - .5, R.L.roof(.35, 0)); });

    /* ---- the grey concrete tower behind, north side, with its round seal ---- */
    var tw = ring([[XF + 4, 80], [XF + 17, 80], [XF + 17, 92], [XF + 4, 92]]);
    R.walls(tw, 0, 19, Lconc, 0); R.asRoof(function () { R.cap(tw, [], 19, R.L.roof(.4, 0)); });
    for (i = 1; i < 6; i++) R.walls(K.offset(tw, -.08), 3.2 * i, 3.2 * i + .12, R.L.mat('#8e8a82', .01), 0);
    var sc = P(XF + 3.9, 88);
    R.surface(function (s, t) { var a = s * 2 * PI, r = 1.7 * t; return [sc[0], sc[1] + Math.cos(a) * r, 16 + Math.sin(a) * r]; }, 18, 1, R.L.mat('#2c3a5a', .02), { both: true });
    R.surface(function (s, t) { var a = s * 2 * PI, r = 1.7 + .25 * t; return [sc[0] - .02, sc[1] + Math.cos(a) * r, 16 + Math.sin(a) * r]; }, 18, 1, R.L.mat('#c8a24a', .02), { both: true });

    /* ---- the TOP GUN wings logo over the entrance ---- */
    (function () { var c = P(XF - 1.6, YC), z = 11.4, red = R.L.light('#e8332a', .9), wht = R.L.mat('#eeeae2', .03);
      R.box(c[0], c[1], z - 1.7, .4, 9.6, 3.4, 0, R.L.mat('#1c1e24', .01), R.L.mat('#1c1e24', .01));
      R.sign(c[0] - .25, c[1], z - 1.5, 9.2, 3.0, -PI / 2, { name: 'TOP GUN', style: 'letters', color: '#ffffff', k: 1.3 });
      [-1, 1].forEach(function (sd) { for (var k = 0; k < 4; k++) { var y0 = c[1] + sd * 4.8, y1 = c[1] + sd * (9.6 - k * 1.1), zz = z + 1.2 - k * .62;
        R.member([c[0] + .1, y0, zz], [c[0] + .1, y1, zz + .3 * (3 - k)], .3, .5, k % 2 ? wht : red); } });
      // the star under the name
      var st = []; for (var k = 0; k < 10; k++) { var a = PI / 2 + k * PI / 5, r = k % 2 ? .55 : 1.35; st.push([[c[0] - .25, c[1] + Math.cos(a) * r], z - 2.9 + Math.sin(a) * r]); }
      R.facePoly(st, R.L.mat('#f2efe8', .05), { from: [c[0] + 2, c[1], z - 2.9] });
      R.glow(c[0] - 4, c[1], .3, 10, 8, 0, '#ffd8b0', .25); })();

    /* ---- the P-51 Mustang on its pylon, nose up toward the boulevard ---- */
    (function () { var b = P(-137, 45), hdg = PI + .45, pitch = .22, Lal = R.L.mat('#c9ccd0', .02), Lred = R.L.mat('#c8302a', .02);
      var ch = Math.cos(hdg), sh = Math.sin(hdg), cp = Math.cos(pitch), sp = Math.sin(pitch), z0 = 4.2;
      function A(u, v, w) { var uu = u * cp - w * sp, ww = u * sp + w * cp; return [b[0] + ch * uu - sh * v, b[1] + sh * uu + ch * v, z0 + ww]; }
      R.member([b[0], b[1], 0], [b[0], b[1], z0 - .6], .7, .7, R.L.mat('#8a8c90', .02));
      R.pipe(A(-5.2, 0, .2), A(4.4, 0, 0), .62, Lal, { caps: true });
      R.pipe(A(4.3, 0, 0), A(5.0, 0, 0), .36, Lred, { caps: true });
      R.member(A(4.75, -1.6, 0), A(4.75, 1.6, 0), .25, .05, R.L.mat('#2a2a2c', .01)); R.member(A(4.75, 0, -1.6), A(4.75, 0, 1.6), .25, .05, R.L.mat('#2a2a2c', .01));
      R.member(A(.9, -5.6, -.35), A(.9, 5.6, -.35), 1.9, .22, Lal);                        // the wing
      R.member(A(-4.6, -2.1, .15), A(-4.6, 2.1, .15), 1, .14, Lal);                        // the tailplane
      R.member(A(-4.7, 0, .2), A(-4.9, 0, 1.9), 1.3, .14, Lal);                            // the fin
      R.member(A(1.5, 0, .55), A(-.4, 0, .55), .62, .45, R.L.glassRoof('#9fb4c4', .1));      // the canopy
      R.glow(b[0], b[1], .3, 7, 7, 0, '#ffe6c4', .22); })();

    /* ---- flagpole, palms ---- */
    var fp = P(-142, 82); R.member([fp[0], fp[1], 0], [fp[0], fp[1], 19], .2, .2, Lsteel);
    R.box(fp[0], fp[1] - 2.3, 15.6, .05, 4.4, 2.6, 0, R.L.mat('#b8423a', .02), null, true); R.box(fp[0] - .02, fp[1] - 1.1, 16.9, .05, 1.9, 1.3, 0, R.L.mat('#2c3a66', .02), null, true);
    R.trees([P(-147, 22), P(-147, 32), P(-147, 40), P(-147, 86), P(-147, 95), P(-147, 104), P(-134, 40), P(-134, 86), P(-158, 76), P(-158, 104)], 'palm', { h: 12 });
    R.treeRow([P(-76, 74), P(-44, 74)], 8, 'tree', { h: 6 });

    /* ---- the site: the three parcels ---- */
    R.site(ring([[-150, 16], [-41, 19], [-42, 74], [-55, 74], [-55, 110], [-167, 107], [-166, 71], [-151, 71]]));
    return R.finish();
  }
});
