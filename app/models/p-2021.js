/* Las Vegas Museum of Art (id 2021), Non-Tourism, Planned. Pictures: _photos/2021/gallery-1.jpg (the museum from its plaza:
   a terracotta box lifted over a glazed ground floor under a wide golden roof canopy), _photos/2021/hero.png (an earlier
   street view of a different scheme, a faceted brick block on arches, with the Smith Center tower opposite). */
VDMModels.define('2021', {
  name: 'Las Vegas Museum of Art',
  archetype: 'museum pavilion under a canopy',
  status: 'Planned',
  clear: 85,
  rot: -28,
  note: 'Current design (Kere Architecture with SOM as architect of record, renderings released December 2025; sources in ' +
    'notes-C.md): a 60,000 sq ft museum whose upper galleries appear suspended above a glazed public base, wrapped in a ' +
    'mosaic of locally sourced stone in the reds of Red Rock, with one large inverted triangle of glass, under a broad ' +
    'open lattice canopy that projects well past the roofline to shade the entry plaza; a sculpture plaza with desert planting. The ' +
    'faceted brick block on arches in the site\'s hero picture is the earlier scheme and is not modelled. The renderings ' +
    'show the gallery box widening slightly as it rises and the canopy reaching much further out over the plaza than at ' +
    'the back. Assumed: box 62 x 44 m, 21 m tall over a 7 m glass base; canopy 104 x 76 m at about 30 m, 1.6 m thick; ' +
    'turned to the downtown grid (62 and 152 degree lines in the street data), the plaza to the south-west. Planned: ' +
    'a dashed site outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffd9b0', material: { stone: '#c47a54', glass: '#3a3632', coat: .2, light: '#ffd9b0' } });
    var i, j, PI = Math.PI;
    var BW = 62, BD = 44, G = 7, BT = G + 21, CY = BT + 1.6, CW = 104, CD = 76, cy0 = 4;
    var box = K.rect(0, cy0, BW, BD, 0), x0 = -BW / 2, x1 = BW / 2, y0 = cy0 - BD / 2, y1 = cy0 + BD / 2;

    /* ---- the glazed ground floor: warm lit galleries and lobby, slim copper columns ---- */
    var gl = K.offset(box, 3.4);
    R.walls(gl, 0, G, R.facade('glass', { H: G, lit: .95, coat: .1, albedo: '#5a5048', light: '#ffe2c0' }), 0);
    R.cap(gl, [], G - .02, R.L.light('#ffdcb4', .25), true);
    var Lcol = R.L.concrete(.03, '#b87a54');
    for (i = 0; i <= 7; i++) { var cx = x0 + 3 + i * (BW - 6) / 7; R.cyl(cx, y0 + 3.0, .55, 0, G, 10, Lcol); R.cyl(cx, y1 - 3.0, .55, 0, G, 10, Lcol); }
    for (j = 1; j < 4; j++) { var cyy = y0 + j * BD / 4; R.cyl(x0 + 3.0, cyy, .55, 0, G, 10, Lcol); R.cyl(x1 - 3.0, cyy, .55, 0, G, 10, Lcol); }
    // the interior glow spilling out onto the plaza
    R.glow(0, y0 - 6, .2, BW * .55, 10, 0, '#ffcf98', .22);

    /* ---- the terracotta box: diamond tile pattern, washed from below, a soffit over the glass ---- */
    var Lt = R.L.shell('#a86a50', .08, 1.7, '#ffcfa4');
    R.walls(box, G + 3.5, BT, Lt, G);
    // the lowest band of the walls leans in toward the glass base, so the box widens as it rises
    var bb = K.offset(box, 2.2);
    for (var e = 0; e < 4; e++) { var a0 = bb[e], a1 = bb[(e + 1) % 4], b0 = box[e], b1 = box[(e + 1) % 4];
      R.facePoly([[a0, G], [a1, G], [b1, G + 3.5], [b0, G + 3.5]], Lt); R.facePoly([[b0, G + 3.5], [b1, G + 3.5], [a1, G], [a0, G]], Lt); }
    R.cap(K.offset(box, 2.2), [], G, R.L.concrete(.03, '#9a6248'), true);
    R.walls(K.offset(box, -.15), G - .4, G + .3, R.L.light('#ffd9b0', .9), G - .4);          // a fine lit line at the base of the box
    R.cap(K.offset(box, .3), [], BT - .1, R.L.roof(.3));
    // the inverted triangle of glass on the front, toward the west end
    var tx = x0 + 15, tw = 14, tz = BT - 3.5, tb = G + 6;
    var Ltri = R.facade('glass', { H: 12, lit: .9, coat: .1, albedo: '#4a4640', light: '#ffe2c0' }), Lfr = R.L.concrete(.03, '#e8e4dc');
    R.facePoly([[[tx + tw / 2, y0 - .12], tz], [[tx - tw / 2, y0 - .12], tz], [[tx, y0 - .12], tb]], Ltri);
    R.member([tx - tw / 2, y0 - .2, tz], [tx + tw / 2, y0 - .2, tz], .5, .5, Lfr);
    R.member([tx - tw / 2, y0 - .2, tz], [tx, y0 - .2, tb], .5, .5, Lfr); R.member([tx + tw / 2, y0 - .2, tz], [tx, y0 - .2, tb], .5, .5, Lfr);
    R.glow(tx, y0 - 8, .2, 10, 8, 0, '#ffe2c0', .08);

    /* ---- the roof canopy: an open golden lattice, thin at the edge: girders both ways, fine slats between, sky through ---- */
    var can = K.rect(6, cy0 - 8, CW, CD, 0), cx0 = 6 - CW / 2, cx1 = 6 + CW / 2, cyA = cy0 - 8 - CD / 2, cyB = cy0 - 8 + CD / 2;
    var Lg = R.L.mat('#b8925a'), Lg2 = R.L.mat('#a07c48');
    R.walls(can, CY + .4, CY + 1.4, Lg, CY + .4);                                  // the thin edge fascia
    R.walls(K.offset(can, .5).slice().reverse(), CY + .4, CY + 1.4, Lg2, CY + .4);
    for (i = 1; i < 12; i++) { var gx = cx0 + i * CW / 12; R.member([gx, cyA + .5, CY + .9], [gx, cyB - .5, CY + .9], .5, 1.0, Lg2); }
    for (j = 1; j < 9; j++) { var gy = cyA + j * CD / 9; R.member([cx0 + .5, gy, CY + .9], [cx1 - .5, gy, CY + .9], .5, 1.0, Lg2); }
    // fine slats, set diagonally like the renderings' lattice, about three quarters open
    var nS = 110;
    for (i = 0; i < nS; i++) { var sx = cx0 + 1 + i * (CW - 2) / (nS - 1); R.member([sx, cyA + .6, CY + 1.3], [sx, cyB - .6, CY + 1.3], .32, .22, Lg); }
    for (j = 0; j < 36; j++) { var sy = cyA + 1 + j * (CD - 2) / 35; R.member([cx0 + .6, sy, CY + .55], [cx1 - .6, sy, CY + .55], .28, .2, Lg2); }
    R.walls(K.offset(can, -.05), CY + .35, CY + .5, R.L.light('#ffe8c4', .6), CY + .35);
    R.glow(0, cy0, CY - .4, CW * .5, CD * .5, 0, '#ffcf90', .04);

    /* ---- the plaza: pale paving, desert planting, a few trees, the site ---- */
    R.paving(K.rect(0, cy0 - 14, CW + 10, CD + 26, 0), { color: '#c0a68c', size: 1.5 });
    [[-48, -44], [-36, -50], [30, -48], [46, -42], [-52, 30], [52, 34]].forEach(function (p, k) { R.lawn(K.circle(p[0], p[1], 5 + (k % 2) * 2, 10), [], .12, '#5a6640'); });
    R.trees([[-56, -40], [-44, -52], [56, -40], [-58, 40], [58, 44], [40, 52]], 'tree', { h: 6, color: '#56663c' });
    R.palm(-62, 10, { h: 8 }); R.palm(62, 6, { h: 8.5 });
    R.site(K.rect(0, cy0 - 8, CW + 24, CD + 40, 0), { padColor: '#24221f', feather: 16 });
    return R.finish();
  }
});
