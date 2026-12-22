/* Arts and Cultural Center (id 2072), Non-Tourism, Planned. GRADE A (built from the one published rendering of THIS design;
   every size assumed). Pictures: _photos/2072/hero.jpeg (the centre seen across its
   parking lot: a long, low pavilion under a wide white shade trellis on slender columns, a glowing translucent hall with a
   mural on the left, a glass atrium block, an open court of trees, a yellow stair up to a roof terrace on the right, a white
   cylinder tower behind), _photos/2072/gallery-1.jpg (a sketch of the wider Commercial Center plan with the arts centre). */
VDMModels.define('2072', {
  name: 'Arts and Cultural Center',
  archetype: 'arts pavilion under a shade trellis',
  status: 'Planned',
  clear: 80,
  rot: 180,
  note: 'GRADE A (the one rendering on the list, of this pavilion; every size assumed). Sources: "The 925 E. Sahara Ave. site ' +
    'is planned to have the Arts and Cultural Center, which is expected to cost $3M"; the site "was purchased for $5M in 2024"; ' +
    'the county sought bids to demolish parts of the old buildings there; "Gensler is currently working on designs for the ' +
    'building" (nevbex.com, 2025-08-08, https://nevbex.com/2025/08/08/clark-county-redevelopment-request-for-bids/). No newer ' +
    'design was found on 2026-12-22 (8newsnow.com refused our reader). ' +
    'The rendering shows a long, low arts pavilion: at one end a two storey hall in glowing translucent panels with a ' +
    'mural of coloured circles and stripes on its lower face and a tall glass atrium beside it; in the middle an open ' +
    'court with trees and sculpture; at the other end a smaller glazed hall with a planted roof terrace reached by a ' +
    'yellow stair; all of it under one very wide white steel trellis roof on slim columns; a white cylinder tower rises ' +
    'behind. Assumed: trellis 116 x 34 m at 11 m, halls about 9 m high, tower 30 m; the open long face and the parking lot ' +
    'face south toward Sahara Avenue (the Commercial Center lies north of it), centred on the map point (street data), the mural hall at the west end so that ' +
    'seen from the lot it is on the left as in the picture. The wider Commercial Center plan in the sketch is left ' +
    'to the city layer. Planned: a dashed site outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: { stone: '#eef0f2', light: '#f4f6ff', podium: '#e8eaec' } });
    var i, PI = Math.PI;
    var cx = 0, cy = -8, TW = 116, TD = 34, TH = 11, tx0 = cx - TW / 2, tx1 = cx + TW / 2, ty0 = cy - TD / 2, ty1 = cy + TD / 2;
    var Lst = R.L.concrete(.03, '#f2f2f4');

    /* ---- the translucent hall (west) with the mural, and the glass atrium ---- */
    var hall = K.rect(tx0 + 19, cy, 34, 26, 0);
    R.walls(hall, 0, 9, R.L.shell('#eceef0', .22, 1.2, '#fff4e4'), 0);
    R.cap(K.offset(hall, .2), [], 9, R.L.roof(.5));
    var mc = ['#e07a4a', '#e8a8a0', '#4a7ab0', '#f0c080', '#c85a5a'];
    for (i = 0; i < 6; i++) { var px = tx0 + 5 + i * 4.6; R.box(px, cy - 13.2, .6, 4.2, .2, 3.8, 0, R.L.paint(mc[i % 5], .22), R.L.paint(mc[i % 5], .2));
      var dsk = []; for (var a = 0; a < 14; a++) { var an = a / 14 * 2 * PI; dsk.push([[px + Math.cos(an) * 1.6, cy - 13.35], 2.5 + Math.sin(an) * 1.6]); }
      if (i % 2) R.facePoly(dsk, R.L.paint(mc[(i + 2) % 5], .3)); }
    var atr = K.rect(tx0 + 40, cy - 2, 9, 18, 0);
    R.walls(atr, 0, 13, R.facade('glass', { H: 13, lit: .9, coat: .1, albedo: '#5a6068', light: '#fff2e0' }), 0);
    R.cap(atr, [], 13, R.L.roof(.4));
    for (i = 0; i <= 3; i++) R.box(tx0 + 35.5 + i * 3, cy - 11.1, 0, .25, .25, 13, 0, Lst, Lst);

    /* ---- the court: trees, sculpture, benches; a slatted screen at its back ---- */
    R.cap(K.rect(cx + 4, cy, 44, TD - 2, 0), [], .07, R.L.concrete(.03, '#b0aaa0'));
    R.trees([[cx - 10, cy - 8], [cx, cy - 9], [cx + 10, cy - 8], [cx + 19, cy - 9]], 'tree', { h: 7, r: 3.4 });
    R.box(cx + 4, cy - 4, 0, 1.6, 1.6, 1.2, 0, R.L.concrete(.03, '#8a8478')); R.box(cx + 4, cy - 4, 1.2, .9, .9, 1.4, 0, R.L.concrete(.03, '#5a5650'));
    for (i = 0; i < 30; i++) R.box(cx - 14 + i * 1.2, cy + 10, 0, .25, .4, 8, 0, Lst, Lst);
    for (i = 0; i < 5; i++) R.box(cx - 8 + i * 6, cy - 2, 0, 2.4, .7, .5, 0, R.L.paint(mc[i], .2));

    /* ---- the east hall with the roof terrace and the yellow stair ---- */
    var east = K.rect(tx1 - 15, cy, 28, 26, 0);
    R.walls(east, 0, 7, R.facade('glass', { H: 7, lit: .85, coat: .12, albedo: '#4a5058', light: '#fff0dc' }), 0);
    for (i = 0; i < 8; i++) R.box(tx1 - 28 + i * 3.8, cy - 13.2, 0, .5, .4, 7, 0, Lst, Lst);
    R.cap(K.offset(east, .1), [], 7, R.L.deck('#9a907e', .1));
    R.walls(K.offset(east, -.1), 7, 8.1, R.L.light('#e0eaf0', .12), 7);
    R.treeRow([[tx1 - 27, cy - 11], [tx1 - 3, cy - 11]], 3, 'tree', { h: 1.4, y0: 7, r: .9 });
    var Ly = R.L.paint('#f4b414', .12);
    for (i = 0; i < 14; i++) { var s = i / 14; R.box(tx1 - 36 + s * 14, cy - 15.4, s * 7, 1.1, 3.0, .35, 0, Ly, Ly); }
    R.member([tx1 - 36.5, cy - 16.2, 1.1], [tx1 - 22.5, cy - 16.2, 8.1], .14, .14, Ly); R.member([tx1 - 36.5, cy - 13.8, 1.1], [tx1 - 22.5, cy - 13.8, 8.1], .14, .14, Ly);

    /* ---- the white trellis roof over everything, on slim columns ---- */
    for (i = 0; i <= 8; i++) { var colx = tx0 + 1 + i * (TW - 2) / 8; R.member([colx, ty1 - .6, 0], [colx, ty1 - .6, TH], .4, .4, Lst); R.member([colx, ty0 + .6, 0], [colx, ty0 + .6, TH], .4, .4, Lst); }
    R.member([tx0, ty1 - .6, TH + .5], [tx1, ty1 - .6, TH + .5], .5, 1.0, Lst); R.member([tx0, ty0 + .6, TH + .5], [tx1, ty0 + .6, TH + .5], .5, 1.0, Lst);
    for (i = 0; i <= 8; i++) { var bx = tx0 + 1 + i * (TW - 2) / 8; R.member([bx, ty0 + .6, TH + .5], [bx, ty1 - .6, TH + .5], .4, .9, Lst); }
    var Lsl = R.L.concrete(.03, '#f4f4f6');
    for (i = 0; i < 78; i++) { var sx = tx0 + .8 + i * (TW - 1.6) / 77; R.member([sx, ty0 + .2, TH + 1.15], [sx, ty1 - .2, TH + 1.15], .34, .34, Lsl); }
    R.walls(K.rect(cx, cy, TW, TD, 0), TH + 1.0, TH + 1.25, R.L.light('#f4f6ff', .6), TH + 1.0);
    R.glow(cx, cy, .2, TW * .5, TD * .5, 0, '#ffe8cc', .07);

    /* ---- the white cylinder tower behind, the parking lot in front, the site ---- */
    R.cyl(tx1 - 6, ty1 + 8, 3.2, 0, 30, 24, R.L.concrete(.03, '#f2f2f4'), R.L.roof(.5));
    R.walls(K.circle(tx1 - 6, ty1 + 8, 3.25, 24), 29.2, 29.5, R.L.light('#f4f6ff', .9), 29.2);
    R.site(K.rect(cx, cy, TW + 10, TD + 10, 0), { feather: 12 });
    return R.finish();
  }
});
