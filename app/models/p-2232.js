/* Bally's Hotel and Entertainment Complex (id 2232), Tourism, Planned. Hero pass 3, coordinated with the ballpark (p-1979.js)
   on one site plan. Research and sources: app/models/notes-hero.md. Pictures: _photos/2232/ and _photos/2232/research/.
   Built from the latest published plan, the August 2026 rendering (Marnell for Bally's): no hotel towers and no casino in it;
   the round sports venue with ring screens on the Strip and Tropicana corner and the tall red Bally's drum beside it, an
   elevated plaza from the corner to the ballpark's concourse, restaurant and shop pavilions with planted roofs along
   Tropicana, a theater with a flame-red video front at the south-west, surface parking between them, and from the phase
   list a parking garage and the central utility plant on the south-east, with a road round the ballpark. The towers of
   the 2024 and 2025 plans are left out because the latest rendering drops them. Local metres around the project point
   (Guide point 50 m east, 1695 m south of the origin): the Strip's east kerb is x = -68, Tropicana's south kerb y = 110,
   Reno Avenue y = -260; the ballpark's outline centre is at (178, -51), radius 110, its paved apron to 124. */
(function () {
'use strict';
var PI = Math.PI, TAU = PI * 2;
VDMModels.define('2232', {
  name: "Bally's Hotel and Entertainment Complex",
  archetype: 'resort district',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'As the August 2026 rendering shows it: the round sports venue with ring video screens and an open terraced top on ' +
    'the corner of the Strip and Tropicana, the tall red drum carrying the Bally\'s name beside it, an elevated plaza ' +
    'from the corner bridges to the ballpark, two- and three-storey restaurant and shop pavilions with planted roofs along ' +
    'Tropicana, a 2,500-seat theater with a flame-red screen on the south-west, surface parking between. From the published ' +
    'phase list: a parking garage and the central utility plant on the south-east and a road round the ballpark. The hotel ' +
    'towers and casino of the earlier plans are not in the latest rendering and are not drawn. Sizes and exact positions ' +
    'are read off the renderings against the corner and the ballpark and are assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c4', material: { stone: '#e6ddcf', light: '#ffe6cc', podium: '#cdc4b6', glass: '#2c3238' },
      street: [[-68, -260], [-68, 110], [320, 110]] });
    var lite = !!(K.cfg && K.cfg.lite), SC = [178, -51];
    function inStadium(x, y, pad) { return Math.hypot(x - SC[0], y - SC[1]) < 124 + (pad || 0); }

    /* ---- ground: paving at street level round the corner and under the plaza ---- */
    var paveG = [[-66, 108], [150, 108], [150, 68], [96, 30], [70, -30], [40, -68], [-66, -68]];
    R.paving(K.orient(paveG, true), { size: .6, color: '#b4ac9c' });

    /* ---- the elevated plaza: a deck at 9.5 m from the corner to the ballpark's concourse, columns under it ---- */
    var dH = 9.5, deck = [[-40, 46], [-26, 72], [126, 72], [118, 44], [90, 16], [72, -12], [56, -46], [14, -60], [-34, -44], [-48, 8]];
    R.paving(K.orient(deck, true), { y: dH, size: .9, band: 7.2, color: '#c2b9a8', kerb: false });
    R.cap(K.orient(deck, true), [], dH - .9, R.L.concrete(.05, '#77736b'), true);
    R.walls(K.orient(deck, true), dH - .9, dH, R.L.concrete(.08, '#d8d4cc'), dH - .9);
    R.walls(K.offset(K.orient(deck, true), .2), dH, dH + 1.1, R.L.light('#f4f6ff', .35), dH);              // glass balustrade, lit
    R.walls(K.offset(K.orient(deck, true), .25), dH - .95, dH - .8, R.L.light('#ffe8c8', 1.2), dH - .95);    // the lit underside edge
    for (var cx = -30; cx <= 110; cx += 12) for (var cy = -52; cy <= 66; cy += 12) {
      if (!K.inRing([cx, cy], K.offset(K.orient(deck, true), 3))) continue; if (Math.hypot(cx + 10, cy - 55) < 27) continue;
      R.cyl(cx, cy, .55, 0, dH - .9, 8, R.L.concrete(.05, '#c8c4bc')); }
    R.glow(30, 10, dH + .1, 70, 50, .3, '#ffe2bc', .1);
    // planters and palms on the deck, lamps, a few canopies (the rendering's tables under shade)
    var pl = [[-20, 30], [0, 0], [22, -30], [40, 30], [60, 10], [80, 40], [100, 55], [-30, -20], [10, 50], [50, -40],
      [-36, 2], [30, 8], [48, 50], [64, -18], [88, 22], [112, 60], [-8, -40], [36, -52], [20, 62], [74, 60]];
    // planting beds between the palm planters: low green islands, lit from their kerbs
    [[16, 18, 14, 6, .5], [52, 44, 16, 5, .1], [84, 6, 10, 5, 1.0], [-12, -22, 12, 5, .8]].forEach(function (b) {
      var bed = K.rect(b[0], b[1], b[2], b[3], b[4]); R.cap(bed, [], dH + .45, R.L.grass()); R.trees([[b[0] - b[2] * .3, b[1]], [b[0] + b[2] * .3, b[1]]], 'tree', { h: 4.5, y0: dH + .45 }); R.walls(bed, dH, dH + .45, R.L.concrete(.1, '#d6d0c4'), dH); });
    pl.forEach(function (p, i) { R.cyl(p[0], p[1], 2.2, dH, dH + .8, 10, R.L.concrete(.08, '#cfc8bb'), R.L.lawn('#3a5a2c')); R.palm(p[0], p[1], { h: 10 + 3 * R.rand(), y0: dH + .8 }); });
    [[-10, 18], [30, -10], [70, 30], [100, 30], [15, -45]].forEach(function (p) {
      R.member([p[0], p[1], dH], [p[0], p[1], dH + 6], .16, .16, R.L.paint('#4a4b50', .02)); R.box(p[0], p[1], dH + 6, .45, .45, .3, 0, R.L.light('#ffe2bc', 2), R.L.light('#ffe2bc', 2)); });
    [[30, 50, .1], [70, 56, .1], [58, -20, .6]].forEach(function (c) { R.canopy(K.rect(c[0], c[1], 16, 8, c[2]), dH + 3.4, dH + 4, { color: '#f4efe6', soffit: .7 }); });
    // stairs and escalators down to the corner (toward the bridges) and to the south
    [[[-56, 70], [-44, 82], [-42, 54], [-30, 66]], [[-36, -62], [-22, -70], [-30, -48], [-16, -56]]].forEach(function (st) {   // broad steps, side walls, lit handrails
      var a0 = st[0], a1 = st[1], b0 = st[2], b1 = st[3];
      R.surface(function (u, v) { var lo = [a0[0] + (a1[0] - a0[0]) * u, a0[1] + (a1[1] - a0[1]) * u], hi = [b0[0] + (b1[0] - b0[0]) * u, b0[1] + (b1[1] - b0[1]) * u];
        return [lo[0] + (hi[0] - lo[0]) * v, lo[1] + (hi[1] - lo[1]) * v, dH * v]; }, 4, 12, R.L.seats('#c4bdb0', .12, 400), { from: [(a0[0] + b1[0]) / 2, (a0[1] + b1[1]) / 2, -50] });
      [[a0, b0], [a1, b1]].forEach(function (e) { R.facePoly([[e[0], 0], [e[1], 0], [e[1], dH + 1], [e[0], 1]], R.L.concrete(.06, '#cfc9bd'));
        R.member([e[0][0], e[0][1], 1.1], [e[1][0], e[1][1], dH + 1.1], .1, .1, R.L.light('#fff0dc', 1.2)); }); });
    // a water table and benches on the deck, as in the rendering's plaza
    R.pool(K.rect(44, 20, 22, 8, .55), dH + .05, { halo: .1 });
    [[0, 36, .2], [20, -6, .6], [66, 40, .1], [88, 52, .1], [-24, -30, .9]].forEach(function (b) { R.box(b[0], b[1], dH, 5, .7, .5, b[2], R.L.concrete(.06, '#cfc8bb'), R.L.paint('#6a5440', .04)); });

    /* ---- the round sports venue on the corner: glass storeys between two ring screens, an open terraced top ---- */
    var dx = -10, dy = 55, dr = 23;
    R.lathe(dx, dy, [[dr, 0], [dr, 6]], 40, R.facade('glass', { H: 6, lit: .9, light: '#ffe6c8', albedo: '#46525c', coat: .3 }));
    R.lathe(dx, dy, [[dr + .6, 6], [dr + .6, 12.5]], 40, R.facade('led', { color: '#5a7cff', mode: 1, k: .95 }));
    R.lathe(dx, dy, [[dr, 12.5], [dr, 16.5]], 40, R.facade('glass', { H: 4, lit: .85, light: '#ffe2c0', albedo: '#46525c', coat: .3 }));
    R.lathe(dx, dy, [[dr + .4, 16.5], [dr + .4, 21.5]], 40, R.facade('led', { color: '#2fae5a', mode: 1, k: .9 }));
    R.cyl(dx, dy, dr + .5, 21.5, 22.6, 40, R.L.concrete(.12, '#d8d4cc'));
    for (var k = 0; k < 5; k++) { var r0 = dr - 1 - k * 2.6, r1 = r0 - 2.6;
      R.band(K.circle(dx, dy, r0, 40), K.circle(dx, dy, r1, 40), 22.5 - k * 1.2, 22.5 - k * 1.2, R.L.seats('#6a5a4a', .6, 9));
      R.walls(K.circle(dx, dy, r1, 40).reverse(), 22.5 - (k + 1) * 1.2, 22.5 - k * 1.2, R.L.concrete(.06, '#8a8278'), 0); }
    R.cap(K.circle(dx, dy, dr - 14.5, 28), [], 22.5 - 5 * 1.2, R.L.road(-2, 1000, 0));
    R.glow(dx, dy, .3, 40, 40, 0, '#9ab4ff', .08);

    /* ---- the Bally's drum: red, the name near the top facing the corner, a screen low down ---- */
    var tx = 14, ty = 36, tr = 8.6, tH = 60, fA = Math.atan2(110 - ty, -68 - tx);
    R.lathe(tx, ty, [[tr, 0], [tr, tH]], 32, R.L.paint('#16161a', .03));
    R.arcWall(tx, ty, tr + .15, fA - 1.35, fA + 1.35, 24, tH - 2, R.L.light('#e8142a', .85), 20);
    R.arcWall(tx, ty, tr + .15, fA + 1.45, fA + TAU - 1.45, 24, tH - 2, R.facade('led', { color: '#e4002b', mode: 1, k: .9 }), 16);
    R.arcWall(tx, ty, tr + .2, fA - 1.1, fA + 1.1, 8, 22, R.facade('led', { color: '#2fae5a', mode: 1, k: .9 }), 16);
    R.cyl(tx, ty, tr + .3, tH - 1.6, tH + .5, 32, R.L.light('#fff2f0', 1.1), R.L.roof(.4));
    R.glow(tx, ty, .3, 26, 26, 0, '#ff5a5a', .12);

    /* ---- restaurant and shop pavilions along Tropicana: dark roofs on deep eaves, planted roof edges, lit fronts ---- */
    var pav = [[42, 92, 36, 26, 14, 0], [86, 90, 40, 30, 18, 1], [126, 92, 28, 22, 12, 0]];
    pav.forEach(function (p) {
      var ring = K.rect(p[0], p[1], p[2], p[3], 0);
      // ground floor: full-height shopfront glazing, lit inside; above: the restaurant floors in warm stone with deep windows
      R.walls(K.offset(ring, .2), 0, 5.6, R.facade('glass', { H: 5.6, lit: .95, light: '#ffd8a8', albedo: '#46525c', coat: .3 }), 0);
      R.tower(ring, p[4], { base: 5.6, facade: 'stone', style: 2, lit: .55, albedo: '#b9a58a', wash: .8, plant: 0, parapet: .4, roof: 'none' });
      R.cap(K.offset(ring, .2), [], 5.6, R.L.concrete(.08, '#8a847a'));
      R.canopy(K.rect(p[0], p[1] - p[3] / 2 - 2.6, p[2] * .9, 5, 0), 4.4, 5, { color: '#f6efe2', soffit: .8 });
      R.canopy(K.rect(p[0], p[1] + p[3] / 2 + 2.6, p[2] * .9, 5, 0), 4.4, 5, { color: '#f6efe2', soffit: .8 });
      R.hedge([[p[0] - p[2] / 2, p[1] + p[3] / 2 + 6], [p[0] + p[2] / 2, p[1] + p[3] / 2 + 6]], 0, 1.4, 1);
      var eave = K.offset(ring, -3.2);
      R.cap(eave, [], p[4] + .6, R.L.roof(.15, 0)); R.cap(eave, [], p[4] - .1, R.L.light('#ffd9a8', .45), true);
      R.walls(eave, p[4] - .1, p[4] + .6, R.L.concrete(.12, '#34302c'), p[4] - .1);
      R.band(K.offset(ring, 3.4), K.offset(ring, 6), p[4] + .65, p[4] + .65, R.L.lawn('#34502a'));
      if (p[5]) R.walls(K.offset(ring, -.3), 3, p[4] - .6, R.L.leaf('#3e5a32', .35), 3);
      // a video screen on the face toward the plaza, as in the rendering
      R.walls([[p[0] - p[2] * .3, p[1] - p[3] / 2 - .4], [p[0] + p[2] * .3, p[1] - p[3] / 2 - .4]], 4.5, p[4] - 1.5, R.facade('led', { color: p[5] ? '#3fae5a' : '#ffb040', mode: 2, k: .9 }), 4.5, 0, true);
      R.treeRow([[p[0] - p[2] / 2 + 4, p[1] - p[3] / 2 + 4], [p[0] + p[2] / 2 - 4, p[1] - p[3] / 2 + 4]], 8, 'palm', { h: 5, y0: p[4] + .6 });
      R.glow(p[0], p[1] + p[3] / 2 + 6, .3, p[2] * .6, 9, 0, '#ffc890', .12);
    });
    R.treeRow([[-50, 104], [160, 104]], 13, 'palm', { h: 11 });

    /* ---- the theater on the south-west: a dark box, the flame-red screen on its north face, red fins ---- */
    var th = K.rect(-6, -208, 84, 78, 0);
    R.tower(th, 30, { facade: 'podium', frontage: .5, plant: .5, parapet: 1, color: '#ffc8a8', albedo: '#4a4446' });
    R.walls([[34, -169.4], [-48.6, -169.4], [-48.6, -205]], 6, 28, R.facade('led', { color: '#ff5a1e', mode: 2, k: 1.1 }), 6, 0, true);
    for (var f = 0; f < 4; f++) { var fx = -58 - f * 2.5; R.facePoly([[[fx, -172 - f * 9], 0], [[fx + 1.2, -172 - f * 9], 0], [[fx + 6 + f * 2, -176 - f * 9], 26 - f * 3], [[fx + 4.8 + f * 2, -176 - f * 9], 26 - f * 3]], R.L.light('#e8142a', .9)); }
    R.walls([[34, -169.3], [-48.5, -169.3]], 0, 6, R.facade('glass', { H: 6, lit: .95, light: '#ffe0c0', albedo: '#46525c', coat: .3 }), 0, 0, true);   // the lobby
    R.canopy(K.rect(-6, -162, 60, 12, 0), 6.2, 7.2, { color: '#ffffff', soffit: .9 });
    R.trees([[-40, -150], [-20, -152], [0, -150], [20, -152], [40, -150]], 'palm', { h: 9 });
    R.glow(-6, -150, .3, 50, 22, 0, '#ff7a40', .14);

    /* ---- surface parking between the plaza, the theater and the ballpark ---- */
    R.parkingLot([[-60, -78], [30, -78], [60, -120], [60, -160], [-60, -160]], { lamp: 30, k: .1 });
    R.parkingLot([[64, -165], [92, -182], [92, -255], [52, -255], [52, -180]], { lamp: 30, k: .1 });

    /* ---- the garage and the central utility plant on the south-east (phase list) ---- */
    var gar = [[106, -186], [250, -186], [250, -254], [106, -254]];
    R.tower(gar, 14.5, { facade: 'parking', color: '#ffe8cc', roof: 'none' });
    R.cap(K.offset(gar, .4), [], 14.55, R.L.decktop(K.mainDir(gar)));
    R.walls(K.offset(gar, .3), 14.5, 15.6, R.L.concrete(.05, '#c8c2b6'), 14.5);
    var cup = [[258, -190], [306, -190], [306, -250], [258, -250]];
    R.tower(cup, 13, { facade: 'plain', color: '#ffe0c0', albedo: '#bdb5a8', plant: .2 });
    for (var c = 0; c < 6; c++) { var px = 266 + (c % 3) * 14, py = -204 - Math.floor(c / 3) * 16; R.box(px, py, 13, 11, 12, 4.5, 0, R.L.plant(1, '#9a9ea4'), R.L.plant(4, '#8a8e94')); }
    R.cyl(300, -244, 1.4, 13, 34, 12, R.L.paint('#b8b6b0', .03));

    /* ---- the road round the ballpark (phase one), with lamps ---- */
    var rr = [], n = lite ? 48 : 72;
    for (var i = 0; i <= n; i++) { var a = i / n * TAU; rr.push([SC[0] + Math.cos(a) * 131, SC[1] + Math.sin(a) * 131]); }
    R.road(rr, 10, { lanes: 2, lamps: 38, light: '#fff0dc' });

    /* ---- the site: the Bally's land round the ballpark (dashed, planned) ---- */
    R.site([[-66, -258], [318, -258], [318, 108], [-66, 108]], { pad: false });
    var r = R.finish();
    /* the Bally's name in its script on the red drum, near the top, facing the corner: a lit sign on a curved strip */
    var T = THREE, cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; var x2 = cv.getContext('2d');
    x2.clearRect(0, 0, 1024, 256); x2.fillStyle = '#fff'; x2.font = 'italic bold 200px Georgia, "Times New Roman", serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle';
    x2.fillText("Bally's", 512, 132);
    var tex = new T.CanvasTexture(cv); tex.anisotropy = 8;
    var SPn = [], SUv = [], SIx = [], na = 8, aw = .62, y0s = 30, y1s = 56, rs = tr + .35;   // the name runs up the drum, as drawn
    for (var q = 0; q <= na; q++) { var aq = fA + aw * (q / na - .5); [y0s, y1s].forEach(function (yy, e) {
      SPn.push(tx + Math.cos(aq) * rs, yy, -(ty + Math.sin(aq) * rs)); SUv.push(e, 1 - q / na); }); }
    for (q = 0; q < na; q++) { var b0 = q * 2; SIx.push(b0, b0 + 2, b0 + 3, b0, b0 + 3, b0 + 1); }
    var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(SPn, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(SUv, 2)); sg.setIndex(SIx);
    sg.computeVertexNormals(); sg.computeBoundingSphere();
    var sm = new T.Mesh(sg, new T.MeshBasicMaterial({ map: tex, color: new T.Color(1.25, 1.2, 1.15), transparent: true, depthWrite: false }));
    sm.name = '2232-name'; sm.renderOrder = 3; sm.userData.noPick = true; r.group.add(sm); r.stats.calls += 1; r.stats.tris += SIx.length / 3;
    r.bounds.h = Math.max(r.bounds.h, 60);
    return r;
  }
});
})();
