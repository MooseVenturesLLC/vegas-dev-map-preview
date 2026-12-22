/* Landmark: the former Las Vegas Library and Lied Discovery Children's Museum, 833 North Las Vegas Boulevard (built
   1986 to 1990; the library left in April 2019 and the building passed to the City of Las Vegas):
   the concrete cone, the round concrete tower, the grey and the red sandstone blocks, the silver vaulted gallery, the white
   arched entry.
   Not a project: no dot, no card, never selected. Placed by modules/landmarks.js. Local metres, x east, y north, round
   lng -115.1357, lat 36.1794 with the map's own rule (89,900 m a degree east, 111,000 m a degree north), rot 0. Every outline
   and height is a piece of the City of Las Vegas open data layer Downtown_Building_Heights (833 N Las Vegas Blvd), traced as is.
   Sources (each read 2026-12-22) and what is assumed: models/notes-downtown-x.md, section "Former Las Vegas Library". */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-old-las-vegas-library', {
  name: 'Former Las Vegas Library',
  archetype: 'landmark: a library and museum of geometric shapes (cone, tower, blocks, vault)',
  lng: -115.1357, lat: 36.1794,
  clear: 6,
  rot: 0,
  note: 'Outlines and heights from the City of Las Vegas open data layer Downtown_Building_Heights (833 N Las Vegas Blvd, land ' +
    'use MUSEUMS, read 2026-12-22): the round tower 117 ft (35.7 m), the cone 30 ft (9.1 m), the grey block 50 ft with roof ' +
    'pieces of 53 to 60 ft, the long gallery 42 ft, the square tower block 74 ft, the north wedge 48 and 58 ft, the south ' +
    'block 38 ft, the low wings 15 to 25 ft, the walls and ramps. The library district\'s own post (2019-04-12): the old Las ' +
    'Vegas Library closed on April 20 and "this building now belongs to the City of Las Vegas and will no longer be a library ' +
    'site"; OpenStreetMap (way 218624182, read 2026-12-22) names it for a city department. Architect and dates from search ' +
    'summaries of the Society of Architectural Historians\' entry (its page refused our reader). The look from one Library of ' +
    'Congress picture on Wikimedia Commons (Lied Discovery Children\'s Museum, opened in 1990, LCCN2011634432, public domain), ' +
    'looked at, not kept: a smooth grey concrete cone with rows of round holes and a triangular door, the round concrete tower ' +
    'banded with form joints and topped by a taller curved fin, a plain grey block behind, a red-brown sandstone block with a ' +
    'few small windows, a silver standing-seam vaulted roof, a white concrete entry with a round arch, red-brown sandstone ' +
    'walls with a grid of square openings. ASSUMED: the round tower\'s own top at 32 m (the city gives 117 ft to both tower ' +
    'pieces; the picture shows the fin rising higher); the vault\'s springing (9.5 m) and its axis; which faces carry the grid ' +
    'openings; the materials of every part the picture does not show (the north wing, the wedge, the south block, the east ' +
    'wings: plain render); the arch on the entry block\'s south face; no sign is drawn.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#9c5e46', glass: '#2e3a44', coat: .4, light: '#ffe6c8', podium: '#b8b2a8' } });
    var O = function (r) { return K.orient(r, true); }, masks = [], PI = Math.PI;
    var Lgrey = R.L.concrete(.015, '#8a8680'), Lconc = R.L.concrete(.03, '#b6b4ae'), Lred = R.L.stoneBlock('#7c5244'), Lren = R.L.concrete(.015, '#ada595');
    var Lwhite = R.L.concrete(.04, '#dcdad4'), Lroof = R.L.roof(.4);
    function block(ring, h, L, b) { var r = O(ring); R.fp(r, { h: h, b: b || 0, kind: 'other' }); R.walls(r, b || 0, h, L, b || 0); R.cap(r, [], h, Lroof);
      R.walls(K.offset(r, .35).slice().reverse(), h, h + .6, L, h); R.band(r, K.offset(r, .35), h + .6, h + .6, L); masks.push(r); return r; }

    /* ---- the grey block (50 ft) and its roof pieces ---- */
    block([[-27.6,-4.2],[-18.7,-5.1],[-18.3,-6.1],[-27.2,-21.7],[-54.9,-5.8],[-37.2,25.1],[-14.2,22.4],[-14.3,21.5],[-9.1,20.9],[-9.0,21.6],[-3.0,20.9],[-10.8,6.8],[-26.2,8.5]], 50 * FT, Lgrey);
    [[[[-30.5,13.4],[-26.7,11.3],[-29.6,6.1],[-33.4,8.2]], 60], [[[-33.9,18.7],[-31.9,17.5],[-33.4,15.0],[-35.4,16.2]], 53], [[[-15.3,13.6],[-13.1,12.4],[-14.3,10.3],[-16.5,11.6]], 53],
     [[[-44.5,0.1],[-42.6,-0.9],[-44.0,-3.4],[-45.9,-2.3]], 53], [[[-26.3,-10.8],[-27.5,-12.7],[-30.1,-11.1],[-28.9,-9.1]], 53]].forEach(function (q) {
      var r = O(q[0]); R.walls(r, 50 * FT, q[1] * FT, Lgrey, 50 * FT); R.cap(r, [], q[1] * FT, Lroof); });
    block([[-27.1,0.4],[-26.7,3.9],[-18.2,3.0],[-18.7,-0.5]], 42 * FT, Lgrey);

    /* ---- the round concrete tower: the drum to 32 m (assumed), the curved fin to 117 ft ---- */
    var tx = -12.8, ty = .7, tr = 3.8, TT = 117 * FT, TD = 32.0, Lt = R.L.concrete(.02, '#a9a7a1');
    R.cyl(tx, ty, tr, 0, TD, 20, Lt, Lroof);
    for (var j = 4; j < TD; j += 4) R.lathe(tx, ty, [[tr + .04, j - .06], [tr + .04, j + .06]], 20, R.L.paint('#8e8c86', .01));
    // the fin: a curved wall wrapping the west side, rising above the drum (the city's second 117 ft piece)
    var a0 = PI * .55, a1 = PI * 1.45;
    R.surface(function (s, t) { var a = a0 + (a1 - a0) * s, rr = tr + .5 + 1.2 * s; return [tx + Math.cos(a) * rr, ty + Math.sin(a) * rr, t * (TD - 6 + (TT - TD + 6) * s)]; }, 12, 1, Lt, { from: [tx, ty, 10] });
    R.surface(function (s, t) { var a = a0 + (a1 - a0) * s, rr = tr - .1 + 1.2 * s; return [tx + Math.cos(a) * rr, ty + Math.sin(a) * rr, t * (TD - 6 + (TT - TD + 6) * s)]; }, 12, 1, Lt, { from: [tx - 20, ty, 10] });
    R.member([tx + Math.cos(a1) * (tr + 1.6), ty + Math.sin(a1) * (tr + 1.6), 0], [tx + Math.cos(a1) * (tr + 1.6), ty + Math.sin(a1) * (tr + 1.6), TT], 1.4, .6, Lt);
    R.member([tx - 1.2, ty - 3.4, TT], [tx - 1.2, ty - 3.4, TT + 2.4], .12, .12, R.L.paint('#6a6a6a', .02));
    masks.push(K.circle(tx - .8, ty, 5.6, 16));

    /* ---- the long gallery (42 ft) under a silver standing-seam vault ---- */
    var GA = O([[-17.6,-2.2],[-11.9,-3.1],[-9.4,-1.0],[-9.3,2.2],[-11.6,4.4],[-14.1,4.6],[-12.6,7.0],[-10.8,6.8],[-10.3,7.7],[29.8,2.3],[29.6,-2.5],[28.8,-7.3],[27.6,-11.9],[-18.3,-6.1],[-19.0,-4.4]]);
    var SPR = 9.5, GH = 42 * FT; R.fp(GA, { h: GH, kind: 'other' }); R.walls(GA, 0, SPR, Lren, 0); R.cap(GA, [], SPR, Lroof); masks.push(GA);
    var ga = -7.4 * PI / 180, gc = Math.cos(ga), gs = Math.sin(ga), V0 = -8.3, V1 = 6.2, U0 = -9.0, U1 = 29.0;
    function G2(u, v) { return [u * gc - v * gs, u * gs + v * gc]; }
    var vault = function (s, t) { var u = U0 + (U1 - U0) * s, v = V0 + (V1 - V0) * t, w = (2 * t - 1), p = G2(u, v); return [p[0], p[1], SPR + (GH - SPR) * Math.sqrt(Math.max(0, 1 - w * w))]; };
    R.surface(vault, 10, 12, R.L.shell('#c4c9ce', .3, 1.2), { roof: true, from: [G2(10, -1)[0], G2(10, -1)[1], SPR - 3] });
    [0, 1].forEach(function (s) { var pts = []; for (var k = 0; k <= 12; k++) { var q = vault(s, k / 12); pts.push([[q[0], q[1]], q[2]]); }
      var c = vault(.5, .5); R.facePoly(pts, Lren, { from: [c[0], c[1], SPR] }); });

    /* ---- the red sandstone tower block (74 ft) with a few small windows, and the red sandstone wings ---- */
    var TB = block([[13.6,29.1],[12.5,16.1],[-4.4,18.4],[2.4,30.7]], 74 * FT, Lred);
    R.box(4.6, 17.4, 15.5, 3.2, .2, 3.0, Math.atan2(16.1 - 18.4, 12.5 + 4.4), R.L.mesh('#3a2c26', .55, .35), null, true);
    R.box(9.5, 16.8, 18.0, 4.0, .2, 1.2, Math.atan2(16.1 - 18.4, 12.5 + 4.4), R.facade('glass', { H: 2, lit: .7, albedo: '#2e3a44', coat: .3 }), null, true);
    block([[30.8,16.4],[29.0,2.4],[8.2,5.2],[9.6,16.5],[12.5,16.1],[12.8,18.7]], 24 * FT, Lred);
    block([[23.8,-40.7],[2.9,-37.9],[6.6,-9.2],[27.6,-11.9]], 24 * FT, Lred);
    // the thin 30 ft walls round the entry court
    var CW = O([[-3.7,-7.9],[6.7,-9.2],[4.6,-25.3],[-4.8,-24.0],[-6.5,-36.7],[2.9,-37.9],[2.8,-38.8],[-7.6,-37.4]]);
    R.walls(CW, 0, 30 * FT, Lred, 0); R.cap(CW, [], 30 * FT, Lroof); masks.push(CW);
    // the grid of square openings low on the red walls facing the entry court (picture)
    R.box(-4.4, -30.4, 1.0, 12.4, .15, 3.4, Math.atan2(-36.7 + 24.0, -6.5 + 4.8) + PI, R.L.mesh('#3a2c26', .5, .7), null, true);

    /* ---- the white concrete entry with its round arch ---- */
    var EN = block([[-6.2,-26.6],[-13.7,-25.6],[-3.7,-7.9]], 20 * FT, Lwhite);
    var ea = Math.atan2(-25.6 + 26.6, -13.7 + 6.2), ec = [-9.95, -26.2], en = [Math.sin(ea), -Math.cos(ea)];
    if (en[1] > 0) en = [-en[0], -en[1]];
    var arch = [[0, 0]]; for (var q = 0; q <= 10; q++) { var aa = PI - q / 10 * PI; arch.push([1.9 * Math.cos(aa), 3.0 + 1.9 * Math.sin(aa)]); }
    arch = [[-1.9, 0]].concat(arch.slice(1)).concat([[1.9, 0]]);
    var tdir = [Math.cos(ea), Math.sin(ea)];
    R.facePoly(arch.map(function (p) { return [[ec[0] + tdir[0] * p[0] + en[0] * .05, ec[1] + tdir[1] * p[0] + en[1] * .05], p[1]]; }), R.facade('glass', { H: 5, lit: .85, albedo: '#2a323a', coat: .3, light: '#ffe6c8' }), { toward: [en[0], en[1], 0] });
    R.glow(ec[0] + en[0] * 3, ec[1] + en[1] * 3, .2, 5, 4, ea, '#ffe6c4', .3);

    /* ---- the concrete cone (30 ft) with its rows of round holes and the triangular door ---- */
    var cx = -23.5, cy = -39.0, cr = 6.1, ch = 30 * FT;
    R.lathe(cx, cy, [[cr, 0], [cr * .55, ch * .45], [cr * .55, ch * .45], [.05, ch]], 28, R.L.concrete(.02, '#adaba5'), 0, cr);
    [[.25, 14, .9], [.5, 11, .6], [.72, 7, .35]].forEach(function (row) { var hh = ch * row[0], rr = cr * (1 - row[0]) + .04;
      for (var k = 0; k < row[1]; k++) { var a = k / row[1] * 2 * PI + .2; R.box(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, hh, .32, .1, .32, a + PI / 2, R.L.paint('#3c3a36', .01), null, true); } });
    var da = PI * 1.2, dn = [Math.cos(da), Math.sin(da)], dt = [-dn[1], dn[0]];
    R.facePoly([[[cx + dn[0] * (cr * .98) - dt[0] * 1.4, cy + dn[1] * (cr * .98) - dt[1] * 1.4], .05], [[cx + dn[0] * (cr * .98) + dt[0] * 1.4, cy + dn[1] * (cr * .98) + dt[1] * 1.4], .05], [[cx + dn[0] * (cr * .62), cy + dn[1] * (cr * .62)], 3.6]],
      R.facade('glass', { H: 4, lit: .5, albedo: '#4a6a62', coat: .3 }), { toward: [dn[0], dn[1], .6] });
    masks.push(K.circle(cx, cy, cr, 16));
    // the low concrete wall that runs from the entry out to the cone (16 ft)
    var AW = O([[-3.7,-7.9],[-20.7,-37.7],[-22.9,-36.3],[-22.9,-32.9],[-32.0,-27.5],[-33.5,-29.8],[-41.8,-25.0],[-36.6,-16.3],[-19.6,-26.0],[-13.4,-15.0],[-19.2,-7.8],[-18.3,-6.1]]);
    R.walls(AW, 0, 16 * FT, Lconc, 0); R.cap(AW, [], 16 * FT, Lroof); masks.push(AW);

    /* ---- the parts no picture shows: plain render at the city's heights ---- */
    [[[[50.4,-0.8],[47.4,-24.1],[26.3,-21.4],[27.6,-11.9],[28.4,-9.0],[31.2,-7.8],[32.5,-5.2],[32.0,-2.3],[29.7,-0.4],[29.8,2.3],[29.0,2.4],[30.8,16.5],[36.9,15.6],[35.0,1.3]], 16],
     [[[47.6,14.2],[45.7,-0.1],[35.0,1.3],[36.9,15.6]], 25], [[[36.9,15.6],[37.6,21.5],[48.3,20.1],[47.6,14.2]], 16], [[[37.6,21.5],[36.9,15.6],[30.8,16.5],[31.6,22.3]], 15],
     [[[51.2,5.0],[46.4,5.6],[47.6,14.2],[52.3,13.5]], 16], [[[51.2,5.0],[50.4,-0.8],[45.7,-0.1],[46.4,5.6]], 15], [[[21.3,17.6],[22.0,23.5],[31.6,22.3],[30.8,16.4]], 16],
     [[[31.5,-36.6],[24.5,-35.6],[25.6,-26.7],[32.7,-27.6]], 16], [[[32.7,-27.6],[25.6,-26.7],[26.3,-21.4],[33.4,-22.3]], 15], [[[31.5,-36.6],[30.8,-41.6],[23.8,-40.7],[24.5,-35.6]], 15],
     [[[30.8,-41.6],[27.9,-64.3],[-0.1,-60.7],[2.9,-37.9]], 38], [[[2.8,-38.8],[-0.1,-60.7],[-10.4,-59.3],[-7.6,-37.4]], 16],
     [[[20.7,17.7],[12.8,18.7],[14.2,36.4],[23.0,35.2]], 15], [[[15.0,27.7],[18.3,27.3],[17.6,20.2],[14.3,20.5]], 25],
     [[[6.4,37.9],[0.9,28.1],[-9.4,29.3],[-9.7,26.4],[-13.7,26.8],[-14.2,22.4],[-37.2,25.1],[-27.3,42.3]], 20],
     [[[14.2,36.8],[6.4,37.9],[16.8,56.5]], 48], [[[14.2,36.8],[13.6,29.1],[2.4,30.7],[6.4,37.9]], 58],
     [[[-9.1,20.9],[-14.3,21.5],[-13.7,26.8],[-8.5,26.3]], 55], [[[0.9,28.1],[-3.0,20.9],[-9.0,21.6],[-8.5,26.3],[-9.7,26.4],[-9.4,29.3]], 40]].forEach(function (q) {
      block(q[0], q[1] * FT, Lren); });
    [[[[-23.6,29.3],[-27.9,29.8],[-27.0,37.2],[-22.7,36.7]], 28], [[[-19.6,29.1],[-22.8,29.5],[-22.0,36.6],[-18.8,36.2]], 28], [[[-9.6,32.1],[-10.1,28.3],[-17.0,29.2],[-16.5,33.0]], 38],
     [[[-0.1,32.9],[-0.4,29.8],[-7.7,30.6],[-7.4,33.7]], 30]].forEach(function (q) { var r = O(q[0]); R.walls(r, 20 * FT, q[1] * FT, Lren, 20 * FT); R.cap(r, [], q[1] * FT, Lroof); });
    // the ramp walks along the boulevard (8 and 4 ft)
    [[[[68.2,22.6],[56.2,-19.8],[53.6,-17.9],[65.0,23.5]], 8], [[[58.0,3.2],[55.0,4.1],[61.4,25.5],[64.2,27.0],[67.2,25.9],[68.2,22.6],[64.1,23.6]], 4], [[[58.0,3.2],[55.2,-5.9],[52.5,-4.8],[55.0,4.1]], 2]].forEach(function (q) {
      var r = O(q[0]); R.walls(r, 0, q[1] * FT, Lconc, 0); R.cap(r, [], q[1] * FT, R.L.paving('#b4aea4', .6)); masks.push(r); });

    /* ---- the entry court and plaza: concrete paving; the desert planting of the picture ---- */
    R.pad([[-36, -50], [12, -56], [8, -26], [-12, -14], [-40, -26]], { color: '#b0aca4', feather: 2, alpha: .45 });
    [[-34, -40], [-30, -48], [-14, -44], [-40, -32]].forEach(function (p) { R.tree(p[0], p[1], { h: 4.5, r: 1.6 }); });
    R.glow(-14, -32, .2, 12, 10, 0, '#ffe2c0', .2);

    var r = R.finish();
    r.masks = masks.map(function (m) { return K.offset(K.orient(m, true), -.8); });
    if (/[?&]lmstats=(1|x)\b/.test(location.search)) console.log('LMSTATS L-old-las-vegas-library tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
