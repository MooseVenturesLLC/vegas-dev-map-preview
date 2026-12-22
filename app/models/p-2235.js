/* NHBC Academic Laboratory (id 2235), Non-Tourism, Planned. GRADE A (built from the architect's rendering of THIS design).
   Picture: _photos/2235/hero.jpg (daylight from the drive: a
   two storey lab, a white stucco wing with few windows, a tall mosaic panel of red, yellow and blue capsules on dark blue,
   a red-lined glass entry, a grey metal panel block with wide corner windows and the name, a metal plant screen on the roof). */
VDMModels.define('2235', {
  name: 'NHBC Academic Laboratory',
  archetype: 'two storey laboratory',
  status: 'Planned',
  clear: 55,
  rot: 90,
  scale: .77,
  note: 'GRADE A. The rendering (credit Carpenter Sellers Del Gatto Architects, as captioned on KNPR, 2025-10-24 and 2026-08-07, ' +
    'https://knpr.org/health/2026-08-07/new-academic-laboratory-nears-completion-bringing-multiple-firsts-to-vegas) shows a two storey laboratory: a long white stucco wing with a few small punched windows, a full ' +
    'height mosaic panel of red, yellow and blue capsule shapes on dark blue, a recessed glass entry lined in red, and a ' +
    'grey metal panel block at the corner with long two storey windows wrapping it and the name NHBC ACADEMIC LABORATORY ' +
    'along its top; behind the parapet a long grey metal screen hides the roof plant. Research (sources in notes-C.md): "two stories and 34,000 square feet", $44 million, a blood donor ' +
    'center on the first floor and laboratories on the second, nearing completion in August 2026 with the academic lab ' +
    'opening in the first quarter of 2027; KNPR (2026-08-07): "The site is located just east of the Kirk Kerkorian School of Medicine\'s medical education building"; the building was then "just a shell". Assumed: the drawn plan scaled to 56 x 30 m (scale .77), about 10 m ' +
    'high with a 3.5 m screen; long side north-south on the open ground at the map point, the front facing east toward ' +
    'the large medical building beside it and the parking to the west (street data). Planned: a dashed site outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f2ee', material: { stone: '#efede8', light: '#fff4e6', podium: '#e6e4de' } });
    var i, j;
    var x0 = -36, x1 = 36, y0 = -20, y1 = 20, H = 10;
    var Lwh = R.L.concrete(.03, '#efede8'), Lgr = R.L.shell('#6c7078', .08, 1.4, '#f0f2f6');

    /* ---- the white wing (west two thirds): stucco, a few punched windows ---- */
    var wing = K.rect(-8, 0, 56, 40, 0);
    R.walls(wing, 0, H, Lwh, 0);
    R.cap(K.offset(wing, .3), [], H - .2, R.L.roof(.35));
    var Lwin = R.facade('glass', { H: 2, lit: .8, coat: .1, albedo: '#2a2e34', light: '#fff0dc' });
    [[-32, 6.6, 2.4], [-22, 6.6, 3.4], [-12, 6.6, 2.4], [-30, 1.6, 4.6], [-6, 6.6, 2.4], [-18, 1.6, 3.2]].forEach(function (w) {
      R.walls([[w[0], y0 - .06], [w[0] + w[2], y0 - .06]], w[1], w[1] + (w[1] > 3 ? 1.8 : 1.0), Lwin, w[1], 0, true);
      R.box(w[0] + w[2] / 2, y0 - .25, w[1] - .15, w[2] + .3, .5, .15, 0, R.L.concrete(.03, '#2a2a2e')); });

    // the back and the far end: a regular row of small lab windows on each floor
    for (i = 0; i < 9; i++) { var wx = -32 + i * 7; [1.8, 6.6].forEach(function (wz) {
      R.walls([[wx + 2.2, y1 + .06], [wx, y1 + .06]], wz, wz + 1.2, Lwin, wz, 0, true); }); }
    for (i = 0; i < 4; i++) { var wy = -14 + i * 9; [1.8, 6.6].forEach(function (wz) {
      R.walls([[x0 - .06, wy + 2.2], [x0 - .06, wy]], wz, wz + 1.2, Lwin, wz, 0, true); }); }

    /* ---- the mosaic panel: capsules of red, yellow and blue on dark blue, full height ---- */
    var mx0 = 4, mx1 = 13;
    R.box((mx0 + mx1) / 2, y0 - .3, 0, mx1 - mx0, .6, H, 0, R.L.concrete(.03, '#1a2040'), R.L.concrete(.03, '#1a2040'));
    // the capsules stand in vertical columns, red, yellow and blue, of mixed lengths (rendering)
    var mc = ['#d8402c', '#f0c02c', '#3a7ad8', '#d8402c', '#3a7ad8', '#c83a3a'];
    for (i = 0; i < 12; i++) { var zz = .4, px = mx0 + .45 + i * (mx1 - mx0 - .9) / 11;
      while (zz < H - .6) { var hh = .35 + R.rand() * .9; if (zz + hh > H - .3) break;
        if (R.rand() > .12) { var c = mc[Math.floor(R.rand() * mc.length)]; R.box(px, y0 - .62, zz, .4, .06, hh, 0, R.L.paint(c, .28), R.L.paint(c, .28)); }
        zz += hh + .22; } }
    R.glow((mx0 + mx1) / 2, y0 - 3, .2, 6, 3, 0, '#ffe8d0', .12);

    /* ---- the entry: recessed glass under a red lining ---- */
    R.walls([[13.2, y0 + 1.5], [18, y0 + 1.5]], 0, H - .5, R.facade('glass', { H: H, lit: .95, coat: .1, albedo: '#3a3a3a', light: '#fff2e0' }), 0, 0, true);
    R.box(15.6, y0 + .2, H - 3.6, 5, 2.6, 1.2, 0, R.L.concrete(.03, '#b83a2c'), R.L.concrete(.03, '#b83a2c'));
    R.box(15.6, y0 + .2, 3.4, 5, 2.6, .9, 0, R.L.concrete(.03, '#b83a2c'), R.L.concrete(.03, '#b83a2c'));
    R.cap(K.rect(15.6, y0 + .6, 4.8, 2.4, 0), [], 3.38, R.L.light('#ffe2c0', .8), true);
    R.glow(15.6, y0 - 3, .2, 5, 4, 0, '#ffd9a8', .25);

    /* ---- the grey metal block at the corner: wrapped two storey windows, the name ---- */
    var blk = K.rect(27.5, 0, 17, 40, 0);
    R.walls(blk, 0, H + 1.4, Lgr, 0);
    R.cap(K.offset(blk, .3), [], H + 1.2, R.L.roof(.3));
    var Lbig = R.facade('glass', { H: 4, lit: .95, coat: .12, albedo: '#3a4048', light: '#fff4e6' });
    [[1.6, 3.2], [5.4, 8.2]].forEach(function (b) {
      R.walls([[22, y0 - .08], [36.08, y0 - .08], [36.08, y0 + 10]], b[0], b[1], Lbig, b[0], 0, true);
      R.box(29, y0 - .5, b[1], 14.6, 1.0, .25, 0, R.L.concrete(.03, '#3a3c40')); });
    R.box(29, y0 - .2, 4.2, 14.4, .5, 1.1, 0, R.L.concrete(.03, '#b4b6ba'));
    R.sign(27.5, y0 - .2, 8.7, 16, 1.3, 0, { name: 'NHBC ACADEMIC LABORATORY', style: 'painted', albedo: '#f2f2f2' });

    /* ---- the roof plant screen, the drive, planting, the site ---- */
    // the long ribbed metal screen round the roof plant, a lighter grey than the walls, and the plant penthouse at the far end
    var scr = K.rect(-4, 3, 50, 28, 0);
    R.walls(scr, H - .2, H + 3.6, R.L.mesh('#b4b8be', .25, .12), H - .2);
    for (i = 0; i < 4; i++) R.walls(K.offset(scr, -.05), H + .5 + i * .85, H + .62 + i * .85, R.L.concrete(.03, '#c8ccd2'), H + .5 + i * .85);
    R.plant(K.offset(scr, 2), [], H - .1, { density: .9, skylights: 0, blocks: 0 });
    R.box(-30, 6, H - .2, 10, 18, 4.6, 0, R.L.shell('#c0c4ca', .06, 1.2), R.L.roof(.4));
    R.cap(K.rect(-30, y0 - 7, 28, 6, 0), [], .1, R.L.concrete(.03, '#a8704a'));
    R.trees([[-34, y0 - 3], [-20, y0 - 3], [38, y0 - 4], [40, 6], [40, 16]], 'tree', { h: 5, color: '#5a6a38' });
    R.site(K.rect(0, 14, 84, 72, 0), { feather: 12 });
    return R.finish();
  }
});
