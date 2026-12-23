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
    'the back. Assumed: box 62 x 44 m, 21 m tall over a 7 m glass base; canopy 104 x 76 m at about 30 m, 1.6 m thick, about a quarter open; ' +
    'turned to the downtown grid (62 and 152 degree lines in the street data), the plaza to the south-west, kept (2026-12-23) short of the ' +
    'buildings south and west of it; its size is assumed. Planned: ' +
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

    /* ---- the roof canopy: a wide flat screen of golden slats, thin at the edge. In the rendering of December 2025 it reads as a
       nearly closed screen with fine gaps, crossed by darker ribs. Each slat drawn by itself was too thin to be kept from afar
       and shimmered close up, so the screen is two perforated sheets, one over the ribs and one under them, always drawn. ---- */
    var can = K.rect(6, cy0 - 8, CW, CD, 0), cx0 = 6 - CW / 2, cx1 = 6 + CW / 2, cyA = cy0 - 8 - CD / 2, cyB = cy0 - 8 + CD / 2;
    var Lg = R.L.mat('#8c7557'), Lg2 = R.L.mat('#6b583f');
    R.walls(can, CY + .4, CY + 1.4, Lg, CY + .4);                                  // the thin edge fascia
    R.walls(K.offset(can, .5).slice().reverse(), CY + .4, CY + 1.4, Lg2, CY + .4);
    for (i = 1; i < 12; i++) { var gx = cx0 + i * CW / 12; R.member([gx, cyA + .5, CY + .9], [gx, cyB - .5, CY + .9], .8, .8, Lg2); }
    for (j = 1; j < 5; j++) { var gy = cyA + j * CD / 5; R.member([cx0 + .5, gy, CY + .9], [cx1 - .5, gy, CY + .9], .8, .8, Lg2); }
    // the top sheet is laid in bays between the ribs, the ribs themselves 1.7 m wide and solid at the same level (nothing overlaps), so from afar the
    // canopy still shows light and dark: bays in two tones, ribs darker (2026-12-23, with the bronze a notch less saturated)
    var bx = CW / 12, by = CD / 5, rw = .85, zt = CY + 1.34, Lbay = [R.L.mesh('#887459', .26, 1.1), R.L.mesh('#796850', .26, 1.1)], Lrib = R.L.mat('#54442f');
    function flat(xa, xb, ya, yb, L) { R.cap([[xa, ya], [xb, ya], [xb, yb], [xa, yb]], [], zt, L); }
    for (i = 0; i < 12; i++) { var xa = cx0 + i * bx + (i ? rw : 0), xb = cx0 + (i + 1) * bx - (i < 11 ? rw : 0); if (i) flat(xa - 2 * rw, xa, cyA, cyB, Lrib);
      for (j = 0; j < 5; j++) { var ya = cyA + j * by + (j ? rw : 0); flat(xa, xb, ya, cyA + (j + 1) * by - (j < 4 ? rw : 0), Lbay[i % 2]); if (j) flat(xa, xb, ya - 2 * rw, ya, Lrib); } }
    R.cap(can, [], CY + .46, R.L.mesh('#947c58', .26, 1.1), true);
    R.walls(K.offset(can, -.05), CY + .35, CY + .5, R.L.light('#ffe8c4', .3), CY + .35);
    R.glow(0, cy0, CY - .4, CW * .5, CD * .5, 0, '#ffcf90', .04);

    /* ---- the plaza: pale paving, desert planting, a few trees, the site ---- */
    R.paving([[-49, -47], [57, -47], [57, 41], [-49, 41]], { color: '#c0a68c', size: 1.5 });
    [[-42, -38], [-32, -40], [32, -41], [48, -38], [-42, 30], [50, 34]].forEach(function (p, k) { var bed = K.circle(p[0], p[1], 4 + (k % 2) * 1.2, 16); R.walls(bed, -.4, .8, R.L.concrete(.02, '#b09a84'), 0); R.lawn(bed, [], .8, '#7c8656'); });   // raised beds: laid flat at .12 the paving cut through them and they read as black holes
    R.trees([[-46, -31], [-38, -44], [54, -40], [-46, 37], [58, 44], [40, 50]], 'tree', { h: 6, color: '#56663c' });
    R.palm(-47, 12, { h: 8 }); R.palm(62, 6, { h: 8.5 });
    R.site([[-51.5, -50], [64, -50], [64, 54], [-51.5, 54]], { padColor: '#24221f', feather: 16 });
    return R.finish();
  }
});
