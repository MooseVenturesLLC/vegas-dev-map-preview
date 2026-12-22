/* Fiesta Henderson Site Redevelopment (id 3809), Non-Tourism, Planned. Picture: _photos/3809/hero.jpg (an aerial
   rendering: a very large fieldhouse under one dark grey gabled roof with HENDERSON written across it, a glazed gable
   end with a projecting glass canopy on raking timber struts, a glass-roofed timber colonnade down its long side, a
   lower gabled hall beside it; to the left a plaza with a round lawn and palms, then a long two-storey retail and
   dining building with shopfronts and signs carrying a parking deck on its roof; surface parking round it all). */
VDMModels.define('3809', {
  name: 'Fiesta Henderson Site Redevelopment',
  archetype: 'sports fieldhouse with retail',
  status: 'Planned',
  clear: 200,
  rot: 0,
  note: 'The rendering shows a very large fieldhouse under a single dark grey gabled roof with HENDERSON across it, a ' +
    'glazed gable end under a projecting glass canopy on raking timber struts, a glass-roofed timber colonnade along one ' +
    'long side, a lower gabled hall beside it, a plaza with a round lawn and palms, and shops and restaurants wrapped round ' +
    'a parking deck. Research: the city "acquired the former Fiesta Henderson site (including the existing parking garage)" ' +
    '(City of Henderson); the plan has a fieldhouse with courts and batting cages, a "145-room hotel", offices and ' +
    'retail on the "35-acre site", and "The existing parking garage is expected to remain" (KTNV, September 2026, read ' +
    '2026-12-22); the site "spans 35 acres" (NVBEX, 2026-09-12, rendering credited to Agora Realty & Management). Placed on the real lot: the existing garage on the east (its footprint ' +
    'from the map) is wrapped in shops as in the rendering, the fieldhouse west of it with its glazed end facing north to ' +
    'Lake Mead Parkway and the colonnade on the west side toward I-11, parking toward the parkway. Assumed: main hall ' +
    '150 x 78 m (14 m eaves, 27 m ridge; its length taken about equal to the garage beside it, as the rendering shows ' +
    'them; no floor area from an allowed source), side hall 66 x 40 m, garage 18 m; the hotel and offices are not shown in the ' +
    'rendering and are not drawn. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#d9d2c4', podium: '#cfc6b6', glass: '#33414e', coat: .35, light: '#fff0dc' } });
    var PI = Math.PI, M = R.M;
    /* site frame from the real lot: u runs up the long axis of the existing parking garage (8.7 degrees west of north),
       v runs across it to the east; the origin is the centre of the fieldhouse, 80 m west of the line of the garage */
    var A = 98.7 * PI / 180, U = [Math.cos(A), Math.sin(A)], V = [Math.cos(A - PI / 2), Math.sin(A - PI / 2)], O = [-79, -12];
    function P(u, v) { return [O[0] + u * U[0] + v * V[0], O[1] + u * U[1] + v * V[1]]; }
    function P3(u, v, h) { var p = P(u, v); return [p[0], p[1], h]; }
    function quad(a, b, e, f, L) { R.facePoly([[[a[0], a[1]], a[2]], [[b[0], b[1]], b[2]], [[e[0], e[1]], e[2]], [[f[0], f[1]], f[2]]], L); }

    /* a gabled hall: ridge along u, centred (u0, v0), length lu, span lv, eave he, ridge hr, overhang o */
    function hall(u0, v0, lu, lv, he, hr, o, Lw, Lr, frontGlass) {
      var ring = K.rect(P(u0, v0)[0], P(u0, v0)[1], lu, lv, A);
      R.walls(ring, 0, he, Lw, 0);
      var u1 = u0 - lu / 2 - o.back, u2 = u0 + lu / 2 + 1.5, u3 = u0 + lu / 2 + o.front, va = v0 - lv / 2 - o.side, vb = v0 + lv / 2 + o.side, hs = he - o.side * (hr - he) / (lv / 2);
      // the two roof slopes; past the glazed end the roof carries on as a glass canopy
      R.asRoof(function () { quad(P3(u1, va, hs), P3(u2, va, hs), P3(u2, v0, hr), P3(u1, v0, hr), Lr);
        quad(P3(u2, vb, hs), P3(u1, vb, hs), P3(u1, v0, hr), P3(u2, v0, hr), Lr); });
      if (o.front > 2) { var Lc = R.L.glassRoof('#eef2f6', .4);
        quad(P3(u2, va, hs), P3(u3, va, hs), P3(u3, v0, hr), P3(u2, v0, hr), Lc); quad(P3(u3, vb, hs), P3(u2, vb, hs), P3(u2, v0, hr), P3(u3, v0, hr), Lc);
        [va, vb].forEach(function (v) { R.member(P3(u2, v, hs), P3(u3, v, hs), .5, .8, R.L.concrete(.1, '#9a5a30')); });
        R.member(P3(u3, va, hs), P3(u3, v0, hr), .5, .8, R.L.concrete(.1, '#9a5a30')); R.member(P3(u3, vb, hs), P3(u3, v0, hr), .5, .8, R.L.concrete(.1, '#9a5a30')); }
      // gable ends: the front (east-north-east, +u) glazed, the back in wall panels
      [[u0 + lu / 2, frontGlass ? R.facade('glass', { H: hr, lit: .7, albedo: '#33414e', coat: .3, light: '#ffe6c8' }) : Lw, 1], [u0 - lu / 2, Lw, -1]].forEach(function (g) {
        var a = P(g[0], v0 + lv / 2 * g[2]), b = P(g[0], v0 - lv / 2 * g[2]), m = P(g[0], v0);   // the frame is mirrored (v to the east)
        R.facePoly([[a, he], [b, he], [m, hr - .4]], g[1]); });
      return ring;
    }

    /* ---- the fieldhouse ---- */
    var Lpanel = R.L.concrete(.09, '#d2cbbd'), Lroof = R.L.shell('#5e626a', .14, 1.6), Lroof2 = R.L.shell('#7a7e86', .14, 1.4);
    var main = hall(0, 0, 150, 78, 14, 27, { front: 14, back: 2, side: 3 }, Lpanel, Lroof, true);
    // the lower front of the glazed end: a full-height glass wall and the entrance
    var fg = R.facade('glass', { H: 14, lit: .8, albedo: '#33414e', coat: .3, light: '#ffe6c8' });
    var e0 = P(75.3, -39), e1 = P(75.3, 39); R.walls([e0, e1, P(75.1, 39), P(75.1, -39)], 0, 14, fg, 0);
    // raking timber struts under the projecting canopy, and its lit underside
    var Ltim = R.L.concrete(.12, '#9a5a30');
    [-30, -12, 12, 30].forEach(function (v) { R.member(P3(78, v, 0), P3(89, v * .9, 15.5), .7, .7, Ltim); R.member(P3(78, v, 0), P3(86, v * 1.15, 15.8), .6, .6, Ltim); });
    R.glow(P(84, 0)[0], P(84, 0)[1], .3, 14, 36, A, '#ffe2c0', .2);
    // the glass-roofed timber colonnade down the west long side
    var vC = -39 - 9;
    for (var u = -70; u <= 74; u += 9) { R.member(P3(u, vC, 0), P3(u, vC, 7.5), .6, .6, Ltim); R.member(P3(u, vC, 7.5), P3(u, -39, 9.5), .45, .5, Ltim); }
    R.member(P3(-70, vC, 7.5), P3(74, vC, 7.5), .5, .7, Ltim);
    quad(P3(-72, vC - .8, 7.3), P3(76, vC - .8, 7.3), P3(76, -39, 9.6), P3(-72, -39, 9.6), R.L.glassRoof('#e8eef4', .35));
    R.box(P(2, -43)[0], P(2, -43)[1], 7.0, 140, .25, .12, A, R.L.light('#fff0dc', 1.6));
    R.glow(P(2, -44)[0], P(2, -44)[1], .25, 76, 8, A, '#ffe0b8', .14);
    // the lower side hall on the east, toward the garage
    hall(-30, 61, 66, 40, 10, 17.5, { front: 2, back: 2, side: 2 }, Lpanel, Lroof2, true);
    // HENDERSON across the west slope of the roof (as on the rendering)
    (function () { var pitch = Math.atan2(13, 39), vm = -24.5, hm = 14 + (vm + 39) / 39 * 13 + .25, c = P(0, vm);
      R.signSlope(c[0], c[1], hm, 104, 15, A + PI, pitch, { name: 'HENDERSON', style: 'painted', albedo: '#d6d8dc' }); })();

    /* ---- the plaza between the side hall and the garage: round lawn ringed by a red paved drive, palms ---- */
    var pz = P(40, 86);
    R.paving(K.circle(pz[0], pz[1], 18, 32), { holes: [K.circle(pz[0], pz[1], 11, 32).reverse()], color: '#9a5a4c', size: 1.2 });
    R.cap(K.circle(pz[0], pz[1], 11, 32), [], .25, R.L.grass());
    R.paving(K.rect(P(10, 92)[0], P(10, 92)[1], 150, 14, A), { size: 1.5, band: 6 });
    R.treeRow([P(-62, 94), P(80, 94)], 11, 'palm', { h: 10 });
    R.treeRow([P(-70, -60), P(78, -60)], 12, 'palm', { h: 10 });

    /* ---- the existing parking garage (kept by the city) wrapped in two storeys of shops and restaurants, its top deck above ---- */
    var rr = K.rect(P(3.7, 141)[0], P(3.7, 141)[1], 152, 80, A);
    R.front = 1; R.tower(rr, 11, { facade: 'podium', frontage: .5, roof: 'none', parapet: 0, color: '#ffd8a8', kind: 'casino' }); R.front = 0;
    var pk = R.fp(K.offset(rr, 2), { h: 18, b: 11, kind: 'parking' }); R.parking(pk);
    R.roofSign(P(70, 100)[0], P(70, 100)[1], 11.2, A - PI / 2, 16, 3.2, { name: 'HENDERSON', k: 1.0, panel: false });
    R.lathe(P(80, 101)[0], P(80, 101)[1], [[9, 0], [9, 14]], 24, R.facade('glass', { H: 14, fb: 1.2, lit: .4, albedo: '#3a4450', coat: .4, light: '#ffe2c0' }));
    R.cyl(P(80, 101)[0], P(80, 101)[1], 9.6, 14, 15, 24, R.L.concrete(.12, '#e8e4dc'), R.L.roof(.3));
    // a lower shop pavilion out toward Lake Mead Parkway
    R.tower(K.rect(P(118, 150)[0], P(118, 150)[1], 30, 66, A), 8, { facade: 'podium', frontage: .5, plant: .6, color: '#ffe0b8', kind: 'casino' });

    /* ---- surface parking north of the fieldhouse toward Lake Mead Parkway ---- */
    R.parkingLot(K.rect(P(150, 20)[0], P(150, 20)[1], 80, 150, A), { lamp: 30, trees: 20 });   // new, as rendered (the lot is bare desert today)
    R.site(K.rect(P(55, 25)[0], P(55, 25)[1], 290, 335, A), { feather: 26 });
    return R.finish();
  }
});
