/* Landmark: Lied Library, UNLV, 4505 S. Maryland Pkwy., Las Vegas, NV 89154. Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-unlv.md, section UNLV-2 (2026-12-22).
   - Outline: OpenStreetMap way 27525255 and its two building parts 308289401 (under the great roof) and 308289402 (the south
     block), local metres x east, y north round lng -115.14234, lat 36.10713. Main entrance on the east (an OpenStreetMap entrance
     node there; UNLV's page names its picture "East Exterior Entrance").
   - Floors: 5 (UNLV, unlv.edu/maps/llb, read 2026-12-22, 304,749 gross sq ft). The five-floor block 18.3 m = 5 x 3.66 m, our
     conversion. With the parts drawn at 5 and 3 floors the floor area comes to about the published figure.
   - Look: UNLV's photograph from the air (llb-D76280_009, 2026-01, from the south-east at dusk), its street photograph (news
     article "From Round to Remarkable", 2026-03) and its east entrance photograph: a quarter-round dark metal roof springing low on
     the south and rising to the north over a five-floor glass wall with tall pale baffles; a tan masonry block with small square
     windows and a tall red UNLV banner; a curved metal canopy hung from it on three rods; a curved, dark metal clad south-east
     block; metal louvre screens on the east side; a round-roofed plant house.
   ASSUMED from the photograph's proportions: the crown of the great roof 25.5 m, the lower blocks 11 m, the entrance wing 5.5 m, the
   plant house. The west and north sides are in no picture: plain masonry, no windows drawn. */
(function () {
'use strict';
VDMModels.define('L-lied-library', {
  name: 'Lied Library, UNLV',
  category: 'Non-Tourism',
  lng: -115.14234, lat: 36.10713,
  clear: 10, rot: 0,
  note: 'Outline: OpenStreetMap way 27525255 and its parts. Five floors: UNLV; 18.3 m is our conversion. Look: UNLV photographs of ' +
    '2026. Assumed from them: great roof crown 25.5 m, lower blocks 11 m. West and north sides plain: no picture shows them.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2b0', material: { stone: '#a89c8d', glass: '#4a5560', coat: .4, light: '#ffdf9e', podium: '#a89c8d' } });
    var PI = Math.PI;
    var MAS = R.L.paving('#a99d8e', .8, 0, true), MET = R.L.paving('#605f5e', 1.6, 0, true), SLATE = R.L.paint('#4a505a', .02), RIM = R.L.paint('#c3c7cb', .08), PALE = R.L.paint('#c9c2ab', .3, '#ffe0a0'), STEEL = R.L.paint('#a7abb0', .05), ROOF = R.L.concrete(.005, '#a8a59d'),
      CONC = R.L.concrete(.01, '#b2aca2'), PLANT = R.L.plant(1), DK = R.L.paint('#3f444b', .02), FR = R.L.paint('#d9dadb', .03), SPOT = R.L.light('#ffe2ae', 1.5);
    function gl(lit, alb, H) { return R.facade('glass', { H: H || 40, lit: lit, albedo: alb || '#46525d', coat: .45, light: '#ffdc9a', fb: lit === 0 ? 2 : 0 }); }
    var WIN = gl(0), GREAT = gl(1, '#6a6350'), LITW = R.L.light('#ffd890', .62);
    function box(x0, x1, y0, y1, h0, h1, L, T) { if (L === PLANT) { var nu = Math.max(1, Math.round((x1 - x0) / 2.6)), nv = Math.max(1, Math.round((y1 - y0) / 2.4)), wu = (x1 - x0) / nu, wv = (y1 - y0) / nv; for (var a1 = 0; a1 < nu; a1++) for (var b1 = 0; b1 < nv; b1++) if ((a1 * 7 + b1 * 5 + nu) % 6) { R.box(x0 + (a1 + .5) * wu, y0 + (b1 + .5) * wv, h0, wu - .5, wv - .5, (h1 - h0) * (.7 + .3 * ((a1 + b1) % 2)), .04, PLANT, PLANT); } return; } R.box((x0 + x1) / 2, (y0 + y1) / 2, h0, x1 - x0, y1 - y0, h1 - h0, 0, L, T || L); }
    /* a thin box on the wall from A to B (walls run counter-clockwise, so the outside is on the right), from s to t metres along it */
    function on(A, B, s, t, h0, h1, L, out, off) { var dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); dx /= l; dy /= l; out = out || .1; off = off || 0; var m = (s + t) / 2, d = off + out / 2 - .03;
      R.box(A[0] + dx * m + dy * d, A[1] + dy * m - dx * d, h0, t - s, out + .06, h1 - h0, Math.atan2(dy, dx), L); }
    function grid(A, B, s, t, h0, h1, n, m, L) { for (var i = 0; i <= n; i++) { var x = s + (t - s) * i / n; on(A, B, x - .05, x + .05, h0, h1, L || FR, .16); } for (i = 0; i <= m; i++) { var y = h0 + (h1 - h0) * i / m; on(A, B, s, t, y - .05, y + .05, L || FR, .16); } }

    /* ================= the lower blocks: south, west and the curved south-east block ================= */
    var LOW = K.orient([[-51.2, -40.5], [-34.6, -39.5], [-34.2, -43.4], [-25.6, -42.7], [-24.4, -56], [1.9, -53.6], [.7, -39.8], [3.9, -39.7], [4.1, -41.8], [8.5, -41.6],
      [8.6, -45.7], [12.9, -42.7], [17.7, -37.5], [22.2, -31.3], [26.2, -23.4], [28.3, -16.4], [26.1, -16.3], [27.3, -9.5], [17.1, -8.1], [16.6, -12.7], [-28, -14], [-28, 20], [-39.3, 20], [-39.3, 38.4], [-48.8, 37.7]], true);
    var HL = 11, HM = 18.3;
    R.prism(LOW, 0, HL, MAS, { parapet: .5, roof: ROOF, step: 60 });
    // the curved front, clad in metal, with small windows and a glass strip at the foot
    var CV = [[8.6, -45.7], [12.9, -42.7], [17.7, -37.5], [22.2, -31.3], [26.2, -23.4], [28.3, -16.4]], cvO = [], i, j;
    for (i = 0; i < CV.length - 1; i++) { var A = CV[i], B = CV[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]); on(A, B, -.05, l + .05, 0, HL + .55, MET, .12);
      on(A, B, .2, l - .2, .5, 2.7, WIN, .1, .1); grid(A, B, .2, l - .2, .5, 2.7, 4, 1);
      for (j = 0; j < 2; j++) { on(A, B, l * (.15 + j * .5), l * (.15 + j * .5) + 1.3, 4.5, 5.3, WIN, .1, .12); on(A, B, l * (.3 + j * .45), l * (.3 + j * .45) + .8, 7.5, 8.3, (i + j) % 3 ? WIN : LITW, .1, .12); } }
    // the glass corner beside the entrance court
    var G0 = [28.3, -16.4], G1 = [26.1, -16.3], G2 = [27.3, -9.5], G3 = [17.1, -8.1]; box(26.0, 27.4, -16.6, -9.6, .3, HL - .2, WIN); on([26.9, -16.4], G2, .1, 6.9, .4, HL - .3, WIN, .3); grid([27.1, -16.4], [27.5, -9.5], .1, 6.8, .4, HL - .3, 4, 7); on(G2, G3, .1, 5, .4, HL - .3, WIN, .1); grid(G2, G3, .1, 5, .4, HL - .3, 3, 7);
    // roof of the south block: a raised curb with a dark wedge skylight, plant
    R.prism([[-20, -46], [-3, -44.8], [-4.4, -26], [-21.4, -27.2]], HL, 12.4, CONC, { roof: ROOF, step: 60 });
    R.prism([[-15, -40], [-9, -39.6], [-9.6, -32], [-15.6, -32.4]], 12.4, function (x, y) { return 12.6 + (x + 15.6) * .34; }, SLATE, { roof: SLATE, step: 60 });
    [[2, -34, 5, 3.4], [9, -30, 4, 3], [-44, -30, 7, 4], [-46, -10, 6, 4], [-45, 14, 5, 4]].forEach(function (q) { box(q[0], q[0] + q[2], q[1], q[1] + q[3], HL, HL + 1.6, PLANT, PLANT); });

    /* ================= the five-floor masonry block on the north ================= */
    var N = [[-39.3, 20], [16.8, 19.6], [50.6, 21.6], [50.3, 26.6], [48.3, 26.4], [48.2, 27.5], [51, 27.6], [49.4, 47.1], [42.9, 49.1], [33.2, 51.7], [24.3, 53.5], [15.4, 54.8], [10.1, 55.3], [9.8, 48.9], [2.4, 48.8], [2, 55.9], [-15.1, 56.7], [-24.8, 56.5], [-33.6, 56.1], [-40.4, 55.4], [-39.3, 38.4]];
    R.prism(N, 0, HM, MAS, { parapet: .7, roof: ROOF, step: 60 });
    var S0 = N[1], S1 = N[2];       // the banner wall, looking south over the entrance court (33.9 m long)
    on(S0, S1, 25.6, 32, 5.9, 17.2, R.L.paint('#b4142c', .12), .12);
    var bc = [S0[0] + (S1[0] - S0[0]) * .85, S0[1] + (S1[1] - S0[1]) * .85], ba = Math.atan2(S1[1] - S0[1], S1[0] - S0[0]);
    R.sign(bc[0], bc[1], 6.6, 10, 4.6, ba, { name: 'UNLV', turn: 90, style: 'painted', albedo: '#f2efe8', out: .14 });
    for (i = 0; i < 6; i++) for (j = 0; j < 2; j++) on(S0, S1, 12.6 + i * 2.1, 13.4 + i * 2.1, 10 + j * 3.6, 10.8 + j * 3.6, LITW, .06);
    for (i = 0; i < 3; i++) on(S0, S1, 21 + i * 1.6, 21.6 + i * 1.6, 7.2, 7.8, DK, .05);
    R.sign(bc[0] - 3, bc[1] - .2, 17.3, 6, .5, ba, { name: 'LIED LIBRARY', style: 'painted', albedo: '#8d949b', out: .1 });
    // the east side: the lit glass slot and the metal clad bay with its louvre screens
    on(N[4], N[5], .1, 1, 1.2, HM - .4, LITW, .1); var E0 = N[6], E1 = N[7], EL = 19.5;
    on(E0, E1, 0, EL, 0, HM + .75, MET, .1); on(E0, E1, 6.2, EL - .8, 6.4, 17.4, gl(.85, '#5b5a50'), .1, .1);
    [6.4, 10.1, 13.8].forEach(function (y) { on(E0, E1, 6, EL - .6, y - .12, y + .05, STEEL, 1.5, .1); for (i = 0; i < 22; i++) on(E0, E1, 6.2 + i * .575, 6.36 + i * .575, y, y + 3.5, PALE, .5, .75); }); on(E0, E1, 6, EL - .6, 17.35, 17.55, STEEL, 1.5, .1);
    on(E0, E1, 1, EL - 1, .6, 3.4, WIN, .1, .1); grid(E0, E1, 1, EL - 1, .6, 3.4, 9, 1);
    // the round-roofed plant house on its roof
    var rf2 = function (y) { return HM + 5.6 - 2.6 * Math.pow((y - 23) / 19, 2); };
    R.asRoof(function () { R.prism([[-31, 22.4], [4, 22.4], [4, 42], [-31, 42]], HM, HM + 1.6, SLATE, { roof: SLATE, step: 60 }); });
    R.surface(function (s, t) { var y = 22.2 + 20 * t; return [-31.4 + 35.8 * s, y, rf2(y)]; }, 1, 10, SLATE, { from: [-14, 32, 0], roof: true });
    [4, -31].forEach(function (x) { R.surface(function (s, t) { var y = 22.4 + 19.6 * s; return [x, y, HM + (rf2(y) - .1 - HM) * t]; }, 10, 1, R.L.paint('#6d727a', .02), { both: true }); }); [22.4, 42].forEach(function (y) { box(-31, 4, y - .05, y + .05, HM, rf2(y), R.L.paint('#6d727a', .02)); });
    [[14, 30, 6, 4], [28, 36, 7, 4], [22, 44, 5, 3]].forEach(function (q) { box(q[0], q[0] + q[2], q[1], q[1] + q[3], HM, HM + 1.6, PLANT, PLANT); });

    // the north entrance, recessed under a metal faced slab (UNLV's north entrance photograph)
    R.prism([[2.4, 48.8], [9.8, 48.9], [10.1, 55.3], [2, 55.9]], 4, 6.8, MET, { roof: ROOF, step: 60 }); box(3.2, 9, 48.85, 49.05, .1, 3, LITW); for (i = 0; i < 6; i++) box(3.2 + i * 1.13, 3.35 + i * 1.13, 48.95, 49.15, .1, 3, FR);

    /* ================= the great quarter-round roof over the reading room ================= */
    var VY0 = -14.4, VY1 = 19.9, X0 = -28, X1 = 16.6, H0 = 12.6, HC = 25.5;
    var arc = function (y) { var t = Math.max(0, Math.min(1, (VY1 - y) / (VY1 - VY0))); return H0 + (HC - H0) * Math.sqrt(Math.max(0, 1 - t * t * .985)); };
    var pt = function (t) { var q = t * PI / 2 * .985; return [VY1 - (VY1 - VY0) * Math.cos(q), H0 + (HC - H0) * Math.sin(q) / Math.sin(PI / 2 * .985)]; };
    R.surface(function (s, t) { var q = pt(t); return [X0 - .6 + (X1 + 2.6 - X0) * s, q[0], q[1] + .5]; }, 1, 24, SLATE, { from: [-6, 12, 0], roof: true });
    R.surface(function (s, t) { var q = pt(t); return [X1 - .2 + 2.2 * s, q[0] + .1, q[1] - .1]; }, 1, 24, PALE, { from: [17.5, -60, 90] });      // the underside of its overhang
    R.surface(function (s, t) { var q = pt(t); return [X1 + 2.02, q[0] + .1 * (1 - s), q[1] - .15 + .7 * s]; }, 1, 24, RIM, { both: true });                                  // its pale rim
    for (i = 1; i < 30; i++) (function (x) { for (var k = 0; k < 12; k++) { var a = pt(k / 12), b = pt((k + 1) / 12); R.member([x, a[0], a[1] + .54], [x, b[0], b[1] + .54], .09, .1, SLATE); } })(X0 + i * 1.55);   // standing seams
    box(X0 - .6, X1 + 1.9, VY1 - .1, VY1 + .5, HM, HC + .45, MET, SLATE);                                       // its upright north side
    R.surface(function (s, t) { var y = VY0 + (VY1 - VY0) * s; return [X0, y, 10 + (arc(y) - 10) * t]; }, 20, 1, MET, { from: [0, 5, 14] });   // the west end: plain metal, no picture shows it
    // the low glass band where the roof springs, with sloping metal fins
    box(X0, X1, VY0 - .1, VY0 + 1, HL, H0 + .5, LITW, SLATE); box(X0, X1 + 1.8, VY0 - .75, VY0 + .5, H0 + .1, H0 + .6, MET, SLATE);
    for (i = 0; i < 8; i++) { var x = X0 + 1 + i * 5.9; R.member([x, VY0 - 3.4, HL + .3], [x, VY0 - .4, H0 + .4], .7, .7, MET, true); box(x - .35, x + .35, VY0 - 3, VY0, HL, HL + .9, MET); }
    // the east end: five floors of glass, lit from inside, behind tall pale baffles
    var NB = 14, bw = (VY1 - VY0 - 1) / NB, xg = X1 - .6;
    R.surface(function (s, t) { var y = VY0 + .8 + (VY1 - VY0 - .9) * s; return [xg, y, 5.6 + (arc(y) - .2 - 5.6) * t]; }, 24, 1, GREAT, { from: [0, 5, 14] });
    [8.4, 11.9, 15.4, 18.9, 22].forEach(function (h) { var ya = VY0 + .8; while (arc(ya) < h + .5 && ya < VY1) ya += .4; if (ya < VY1 - 1) { box(xg, xg + .16, ya, VY1, h - .1, h + .1, FR); box(xg + .02, xg + .1, ya, VY1, h + .2, h + .75, LITW); } });
    for (i = 0; i <= NB; i++) { var y = VY0 + .9 + i * bw; if (y > VY1 - .1) y = VY1 - .1; box(xg, xg + .2, y - .07, y + .07, 5.6, arc(y) - .1, FR); }
    for (i = 1; i < NB; i++) { y = VY0 + .9 + (i + .5) * bw; var top = Math.min(arc(y) - 1.2, 21.5 - (i % 2) * 1.6); if (top > 7.5) R.box(xg + .75, y, 6.2 + (i % 3) * .4, .9, .16, top - 6.2 - (i % 3) * .4, .5, PALE, PALE); }

    /* ================= the entrance: doors, the metal band with the name, the masonry portal ================= */
    box(13, X1 - .3, -8.2, 19.6, 0, 5.6, MET, ROOF); box(X1 - .35, X1 - .1, 1.2, 14, 4.5, 6.3, STEEL); box(X1 - .3, X1 - .12, 2.4, 13.4, .1, 3.2, LITW);
    for (i = 0; i <= 10; i++) box(X1 - .2, X1, 2.35 + i * 1.1, 2.45 + i * 1.1, .1, 3.2, FR); box(X1 - .2, X1, 2.4, 13.4, 2.3, 2.42, FR); box(X1 - .2, X1, 2.4, 13.4, 3.15, 3.3, FR);
    R.sign(X1 - .05, 7.9, 3.55, 6.4, .62, PI / 2, { name: 'LIED LIBRARY', style: 'painted', albedo: '#dfe2e4', out: .12 });
    box(X1 - 1, 24.6, -1.4, -.4, 0, 8, MAS, CONC); box(X1 - .3, X1 + .4, -8, -1.4, 0, 6.4, MAS, CONC); box(X1 + .3, X1 + .5, -6.6, -2.8, .2, 3, WIN);

    /* ================= the entrance wing and the hung canopy ================= */
    R.prism([[X1, 11.4], [22.1, 11.5], [39.4, 13.1], [51, 14.1], [50.6, 21.6], [X1, 19.6]], 0, 5.5, MAS, { parapet: .4, roof: ROOF, step: 60 });
    for (i = 0; i < 14; i++) on([22.1, 11.5], [51, 14.1], 2 + i * 1.7, 2.3 + i * 1.7, 2.2, 2.5, DK, .04);
    var cn = function (d) { return function (s, t) { var q = s * PI / 2 * .96, x = 16.8 + 22 * Math.sin(q), h = 6.1 + 6.9 * Math.pow(Math.cos(q), .5); return [x, 12.9 + (x - 16.8) * .06 + 6.6 * t, h - d]; }; };
    R.surface(cn(0), 18, 1, STEEL, { from: [22, 16, 0], roof: true }); R.surface(cn(.32), 18, 1, PALE, { from: [30, 16, 40] });
    R.surface(function (s, t) { var p = cn(0)(s, 0); return [p[0], p[1], p[2] - .34 * t]; }, 18, 1, RIM, { both: true }); R.surface(function (s, t) { var p = cn(0)(s, 1); return [p[0], p[1], p[2] - .34 * t]; }, 18, 1, RIM, { both: true });
    [[.2, 22], [.38, 28], [.56, 33.4]].forEach(function (q) { var p = cn(0)(q[0], .12), w = S0[1] + (q[1] - S0[0]) * .06; R.member([p[0], p[1], p[2]], [q[1], w, 16.6], .2, .2, STEEL, true); });
    [[27, 18.6], [32, 18.9], [36.4, 19]].forEach(function (p) { box(p[0] - .5, p[0] + .5, p[1] + .5, p[1] + .7, 6.6, 6.9, SPOT); }); R.glow(30, 16.6, 6.0, 9, 3, .06, '#ffd890', .5);

    /* ================= the entrance court: paving, a low wall, path lights, palms at the curved front ================= */
    R.paving([[17, -8], [28, -9.2], [30, -18], [58, -14], [58, 13.6], [51, 13.8], [22, 11.2], [17, 11]], { color: '#b4aa9c', size: 1.6, band: 8, kerb: false });
    R.glow(24, 6, .4, 9, 7, 0, '#ffd48c', .42); for (i = 0; i < 7; i++) { var ta = -.9 + i * .3, qx = 36 + 9 * Math.cos(ta), qy = -3 + 9 * Math.sin(ta); R.box(qx, qy, .1, .25, .25, .35, 0, SPOT, SPOT); R.glow(qx, qy, .3, 2.4, 2.4, 0, '#ffe2ae', .3); }
    for (i = 0; i < 26; i++) box(38 + i * .9, 38.7 + i * .9, 8.2 + i * .08, 8.4 + i * .08, 0, 1.2, CONC);
    [[15.6, -46], [21.4, -40.6], [26, -34.6], [30, -28], [33, -21]].forEach(function (p) { R.palm(p[0], p[1], { h: 9 + 1.6 * R.rand() }); });
    [[30, 8.6, 3.6], [33, 4.6, 3.2], [35.4, 2.4, 2.8], [28, -12, 3], [40, 10.6, 2.6], [44, 11, 2.4], [48, 11.6, 2.6]].forEach(function (p) { R.tree(p[0], p[1], { h: p[2], r: p[2] * .5, color: '#3f5430' }); });

    var res = R.finish();
    res.masks = [K.offset([[-51.2, -40.5], [-24.4, -56], [1.9, -53.6], [8.6, -45.7], [22.2, -31.3], [28.3, -16.4], [27.3, -9.5], [24, -2.4], [41.2, -1], [40.4, 13.2], [51, 14.1], [49.4, 47.1], [24.3, 53.5], [10.1, 55.3], [-15.1, 56.7], [-40.4, 55.4], [-48.8, 37.7]], -1.2)];
    if (/[?&]lmstatsU=1/.test(location.search)) console.log('LMSTATS L-lied-library tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
