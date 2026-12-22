/* Historic Westside Office Building (id 3408), Non-Tourism, Under Construction. Pictures: _photos/3408/hero.jpg (the long
   side: a plain box in deep red-orange stucco, small black wall lights, two tall dark window slots, a recessed glazed door,
   COMMUNITY TRAINING CENTER in raised letters near the top, a black iron fence on tan brick piers, gravel planting with
   agaves and red shrubs), _photos/3408/gallery-1.jpg (the street corner: the corner of the box wrapped in a black panel
   with a big pale mural, tall glazed openings in steel frames, a low stone monument sign, a curved kerbed planting bed
   round the corner, young trees). */
VDMModels.define('3408', {
  name: 'Historic Westside Office Building',
  archetype: 'office (single storey)',
  status: 'Under Construction',
  clear: 34,
  rot: 0,
  offset: [-20, 6],
  note: 'One storey box in red-orange stucco with a black corner panel carrying a large pale mural, tall steel framed ' +
    'glazing, wall lights, the training center name on the side wall, an iron fence on brick piers and a gravel garden ' +
    'with agaves round the street corner. The record gives about 4,200 sq ft on one storey: modelled as 30 x 13 m, about ' +
    '5.6 m to the parapet (assumed). Orientation assumed from the address (north-east corner of Owens Ave and J St): ' +
    'the mural corner faces south-west to the crossing, the long side runs east along Owens; placed on the lot from the street data (J St on the west, Owens on the south). Web research found nothing beyond the record (notes-D.md). Under construction: hoarding ' +
    'on the street sides, scaffold on the rear wall, a site light and a small loader; planned shows the finished garden.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffd9b0', material: 'stucco' });
    var PI = Math.PI, uc = R.status === 'uc';
    var red = '#b4432c', W = 30, D = 13, H = 5.6, cx = 4, cy = 4;
    var box = K.rect(cx, cy, W, D, 0);
    var x0 = cx - W / 2, x1 = cx + W / 2, y0 = cy - D / 2, y1 = cy + D / 2;

    /* ---- the box: blank red stucco, the corner bay a black panel, the rear part a touch lower ---- */
    var Lred = R.facade('stone', { H: H, lit: 'blank', albedo: red, wash: .8, color: '#ffd2a8' });
    var Lblk = R.facade('stone', { H: H + .5, lit: 'blank', albedo: '#1e1f22', wash: .5, color: '#ffe2c0' });
    var main = [[x0 + 7, y0], [x1, y0], [x1, y1], [x0 + 7, y1]];
    R.walls(main, 0, H, Lred, 0);
    var corner = [[x0, y0], [x0 + 7.2, y0], [x0 + 7.2, y1], [x0, y1]];             // the black corner volume, a little taller
    R.walls(corner, 0, H + .5, Lblk, 0);
    R.cap(K.offset(main, .3), [], H - .4, R.L.roof(.35, 0)); R.cap(K.offset(corner, .3), [], H + .1, R.L.roof(.3, 0));
    R.band(main, K.offset(main, .3), H, H, R.L.concrete(.02, '#7a3a2a'));
    R.walls(K.offset(main, .3).slice().reverse(), H - .4, H, R.facade('plain', { H: .4, albedo: '#5a3a30' }), H - .4);
    R.band(corner, K.offset(corner, .3), H + .5, H + .5, R.L.concrete(.02, '#2a2a2c'));
    R.walls(K.offset(corner, .3).slice().reverse(), H + .1, H + .5, R.facade('plain', { H: .4, albedo: '#2a2a2c' }), H + .1);
    R.plant(K.rect(cx + 6, cy, 12, 7, 0), [], H - .4, { density: .5, skylights: 0, blocks: 0 });

    // the mural: pale figures on the black panel, both street faces (a faint lit wash so it reads)
    var Lart = R.L.trim(.12, '#f2efe8', '#bdbab2');
    for (var i = 0; i < 9; i++) { var u = .7 + i * .72 + R.rand() * .2, hh = 1.4 + R.rand() * 2.4, y0m = .9 + R.rand() * (H - hh - 1.2);
      R.box(x0 + u, y0 - .05, y0m, .45 + R.rand() * .3, .04, hh, 0, Lart); }
    for (i = 0; i < 6; i++) { var v = .8 + i * 1.9 + R.rand() * .4, h2 = 1.4 + R.rand() * 2.2, z0 = .9 + R.rand() * (H - h2 - 1.2);
      R.box(x0 - .05, y0 + v, z0, .04, .5 + R.rand() * .4, h2, 0, Lart); }

    // tall glazed openings in steel frames (warm inside), the recessed entry door, small black wall lights
    var Lwin = R.L.light('#ffcf98', .42), Lmul = R.L.paint('#202124', .03);
    function opening(xa, xb, ya, yb, z1) { var r = K.orient([[xa, ya], [xb, ya], [xb, yb], [xa, yb]], true); R.walls(r, .15, z1, Lwin, 0);
      var horiz = Math.abs(yb - ya) < Math.abs(xb - xa), out = horiz ? (ya < cy ? ya - .02 : yb + .02) : 0;
      [.15, z1 * .55, z1].forEach(function (z) { R.member([xa, out, z], [xb, out, z], .1, .12, Lmul); });
      [xa, (xa + xb) / 2, xb].forEach(function (x) { R.member([x, out, .15], [x, out, z1], .1, .1, Lmul); });
      R.glow((xa + xb) / 2, ya < cy ? ya - 1.4 : yb + 1.4, .15, 1.6, 1.4, 0, '#ffc890', .08); }
    opening(x0 + 8.5, x0 + 10.3, y0 - .12, y0 + .02, 4.2);                 // the long (south) side: two slots and the door
    opening(x0 + 12.6, x0 + 14.4, y0 - .12, y0 + .02, 4.2);
    opening(x0 + 17.5, x0 + 19.3, y0 - .12, y0 + .02, 3.0);
    opening(x0 + 22.8, x0 + 24.6, y0 - .12, y0 + .02, 4.2);
    opening(x0 + 1.6, x0 + 4.6, y1 - .02, y1 + .12, 4.0);                    // the corner bay's tall glazing to the north
    opening(x0 + 7.6, x0 + 9.2, y1 - .02, y1 + .12, 4.0);
    var Lwl = R.L.light('#ffcf96', 1.4);
    [x0 + 7.9, x0 + 11.5, x0 + 15.6, x0 + 21.0, x0 + 26.4].forEach(function (x) { R.box(x, y0 - .15, 3.6, .3, .2, .3, 0, R.L.paint('#151517', .02)); R.box(x, y0 - .27, 3.62, .2, .02, .1, 0, Lwl);
      R.glow(x, y0 - 1.2, .2, 1.8, 1.4, 0, '#ffc890', .06); });
    // the name near the top of the long side, as the picture shows it
    R.sign(x0 + 20, y0 - .14, H - 1.4, 11, .8, 0, { name: 'COMMUNITY TRAINING CENTER', style: 'painted', albedo: '#d8d4cc', out: .06 });

    /* ---- grounds: sidewalk round the corner, gravel bed, agaves and shrubs, fence on brick piers, monument sign ---- */
    R.road([[-26, y0 - 9.5], [26, y0 - 9.5]], 2.2, { lanes: 0, y: .1, kerb: true, light: '#ffd8a8' });
    R.road([[x0 - 9.5, -20], [x0 - 9.5, 22]], 2.2, { lanes: 0, y: .1, kerb: true, light: '#ffd8a8' });
    var bed = [[x0 - 8.2, y0 - 8.2], [x1 + 2, y0 - 8.2], [x1 + 2, y0 - .6], [x0 - .6, y0 - .6], [x0 - .6, y1 + 6], [x0 - 8.2, y1 + 6]];
    R.pad(K.orient(bed, true), { color: '#9a7a5e', feather: 1.5 });
    var ag = R.L.leaf('#7d9c78', .25), rs = R.L.leaf('#8c3a2c', .3), wh = R.L.leaf('#b8bcb4', .25);
    for (i = 0; i < 34; i++) { var px, py, t = R.rand();
      if (i % 2) { px = x0 - 7.5 + R.rand() * (W + 8); py = y0 - 7.6 + R.rand() * 6.4; } else { px = x0 - 7.5 + R.rand() * 6.4; py = y0 - 7.6 + R.rand() * (D + 13); }
      var L = t < .45 ? ag : t < .75 ? rs : wh, r = .5 + R.rand() * .5;
      if (t < .45) R.cone(px, py, r, .05, .9 + R.rand() * .4, L, 6); else R.lathe(px, py, [[r * .6, .05], [r, .35], [r * .5, .75], [.05, .85]], 6, L); }
    R.trees([[x0 - 5, y0 - 5], [x0 + 12, y0 - 4.5], [x1 - 1, y0 - 4.5], [x0 - 5, y1 + 3]], 'tree', { h: 6.5, color: '#5f7a52' });
    // fence on brick piers along the open yard east of the box (the picture's fenced court)
    var Lpier = R.L.concrete(.02, '#b89c78'), Lir = R.L.paint('#151517', .02);
    var fence = [[x1 + 1, y0 - 1], [x1 + 9, y0 - 1], [x1 + 9, y1 + 1], [x1 + 1, y1 + 1]];
    for (i = 0; i < fence.length - 1; i++) { var A = fence[i], B = fence[i + 1];
      R.box(A[0], A[1], 0, .7, .7, 1.9, 0, Lpier, R.L.concrete(.02, '#cdb894'));
      var n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / .18);
      R.member([A[0], A[1], 1.55], [B[0], B[1], 1.55], .05, .05, Lir); R.member([A[0], A[1], .25], [B[0], B[1], .25], .05, .05, Lir);
      for (var j = 1; j < n; j += 2) { var f = j / n; R.member([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, .1], [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 1.65], .03, .03, Lir); } }
    R.box(fence[3][0], fence[3][1], 0, .7, .7, 1.9, 0, Lpier, R.L.concrete(.02, '#cdb894'));
    R.paving(K.rect(x1 + 5, cy, 7.6, D + 1.6, 0), { color: '#b4aea2', size: .6 });
    // the monument sign at the corner: stone base and a dark panel
    R.box(x0 - 4.6, y0 - 4.6, 0, 2.6, .7, 1.5, PI / 4, R.L.concrete(.02, '#c9b48e'), R.L.concrete(.02, '#d8c6a4'));
    R.box(x0 - 4.6, y0 - 4.6, .3, 2.2, .76, 1.0, PI / 4, R.L.paint('#3a3c40', .05));
    R.glow(x0 - 5.2, y0 - 5.2, .2, 2.6, 1.6, PI / 4, '#ffd9a8', .1);

    /* ---- building site ---- */
    if (uc) {
      R.hoarding([[x0 - 9, y1 + 8], [x0 - 9, y0 - 9], [x1 + 11, y0 - 9]], { open: true, h: 2.0, spacing: 8, color: '#2a3442' });
      R.scaffold([[x1, y1], [x0 + 7, y1]], 0, H + .8, { open: true, off: 1.0 });
      R.floodlight(x1 + 8, y1 + 6, { h: 8, aim: Math.atan2(cy - y1 - 6, cx - x1 - 8), k: .1 });
      R.machine('loader', x1 + 5, cy - 1, PI * .9);
      for (i = 0; i < 4; i++) R.box(x1 + 4 + i * 1.3, y1 + 4, 0, 1.0, 3, .5 + .3 * (i % 2), 0, R.L.paint('#8a6a4a', .02));
    }
    R.site(K.rect(cx, cy + 1, W + 22, D + 20, 0), { feather: 8, pad: false, width: .8, haloW: 5 });
    return R.finish();
  }
});
