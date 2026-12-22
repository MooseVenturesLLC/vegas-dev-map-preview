/* UNLV Learning Center for the Arts (id 2066), Non-Tourism, Planned. Pictures: _photos/2066/hero.jpg (the street front: a
   glass building lifted over a recessed, double-height glass lobby, wrapped in a white metal scrim of fine vertical strands
   whose top edge waves and rises at one corner, a thin roof plate overhanging the top, a large LED screen hung under the
   cantilever, the UNLV sign at the corner), _photos/2066/gallery-1.jpg (two massing views: the same lifted box under a
   dark flat roof plate, wide timber amphitheatre steps cut into the slope on one side). */
VDMModels.define('2066', {
  name: 'UNLV Learning Center for the Arts',
  archetype: 'arts building (performance, studios, galleries) on a campus',
  status: 'Planned',
  clear: 58,
  rot: 0,
  offset: [-12, 0],
  note: 'The renderings show a three level glass box lifted over a recessed double-height glass lobby, wrapped in a white ' +
    'metal scrim of vertical strands with a waving top that rises at the north-east corner, a thin dark roof plate on slim ' +
    'columns over a roof terrace, a big LED screen under the cantilever, and timber amphitheatre steps on the side. ' +
    'Placed on the site of Grant Hall (the university: the new building "will take over the spot occupied by Grant Hall"), ' +
    'with Maryland Parkway about 60 m to the east. Assumed: the street front faces east to Maryland Parkway (the UNLV sign ' +
    'stands at that corner in the rendering); body about 70 x 44 m, lobby 9 m, box to 23 m, scrim to 24 to 31 m, roof plate at 28 m overhanging about 7 m. Planned: ' +
    'dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4ea', material: { glass: '#5a6878', coat: .25, light: '#fff2e4', stone: '#e8e6e2', podium: '#d8d6d2' } });
    var PI = Math.PI, W = 44, D = 70, gH = 9, bH = 23;

    /* ---- the recessed glass lobby (warm interior) and the lifted glass box ---- */
    var lobby = K.rect(-4, -2, W - 18, D - 22, 0);
    R.walls(lobby, 0, gH, R.facade('glass', { H: gH, lit: .95, albedo: '#3a3c40', coat: .1, light: '#ffcf9e' }), 0);
    R.cap(lobby, [], gH - .1, R.L.roof(.3));
    var body = K.rect(0, 0, W, D, 0);
    R.walls(body, gH, bH, R.facade('glass', { H: bH - gH, lit: .45, albedo: '#4a5868', coat: .35, light: '#fff0de' }), gH);
    R.cap(body, [], gH, R.L.light('#f4f0ea', .55), true);                       // the lit white soffit of the cantilever
    R.walls(K.offset(body, -.1), gH, gH + 1.2, R.L.concrete(.1, '#eeece8'), gH);  // white slab edge
    R.cap(body, [], bH, R.L.roof(.25));
    // two slim cores carry it down
    R.box(-14, 20, 0, 8, 8, gH, 0, R.L.concrete(.1, '#dcdad6')); R.box(-14, -26, 0, 8, 8, gH, 0, R.L.concrete(.1, '#dcdad6'));

    /* ---- the white scrim: fine vertical strands round the box, the top edge waving and rising to the north-east ---- */
    var veil = K.offset(body, -1.8), Lv = R.L.concrete(.1, '#f4f2ee'), per = 0, i;
    for (i = 0; i < veil.length; i++) per += Math.hypot(veil[(i + 1) % 4][0] - veil[i][0], veil[(i + 1) % 4][1] - veil[i][1]);
    function topAt(x, y) { var ne = Math.max(0, (x + W / 2) / W) * Math.max(0, (y + D / 2) / D); return 24.5 + 1.6 * Math.sin(y * .11 + x * .07) + 7 * ne * ne; }
    var ring = veil.concat([veil[0]]);
    R.along(ring, .8, { start: 0 }).forEach(function (p) {
      var c = Math.cos(p.rot), s = Math.sin(p.rot);
      // leave the lobby front and the screen open at the bottom on the east side
      var y0 = (p.x > W / 2 && p.y < 20) ? gH + .6 : gH - 1.4;
      R.member([p.x, p.y, y0], [p.x, p.y, topAt(p.x, p.y)], .12 * Math.abs(c) + .4 * Math.abs(s), .12 * Math.abs(s) + .4 * Math.abs(c), Lv);
    });
    // horizontal ties at the floors (barely visible in the rendering, they keep it from reading as a fence)
    [gH - 1.2, 16, 22.6].forEach(function (h) { R.walls(K.offset(veil, -.1), h, h + .14, Lv, h); });

    /* ---- the roof terrace and the thin roof plate on slim columns ---- */
    var plate = [[-W / 2 - 10, -D / 2 - 9], [W / 2 + 2, -D / 2 - 5], [W / 2 - 4, D / 2 - 22], [-W / 2 - 6, D / 2 - 12]], pY = 28.2;
    R.asRoof(function () { R.cap(plate, [], pY + 1.5, R.L.shell('#b4aea4', .1, 3.2)); });
    R.walls(plate, pY, pY + 1.5, R.L.concrete(.1, '#e8e4de'), pY);
    R.cap(plate, [], pY, R.L.light('#fff0dc', .35), true);
    [[-20, -30], [-20, 0], [-20, 22], [8, -30], [8, 0], [8, 18]].forEach(function (q) { R.cyl(q[0], q[1], .35, bH, pY, 8, R.L.concrete(.1, '#e2e0dc')); });
    R.walls(K.rect(-6, 0, 26, 40, 0), bH, bH + 4.2, R.facade('glass', { H: 4.2, lit: .9, albedo: '#3a3c40', light: '#ffe2c0' }), bH);   // the rooftop event room
    R.cap(K.rect(-6, 0, 26, 40, 0), [], bH + 4.2, R.L.roof(.3));
    R.trees([[12, -32], [14, 28], [-18, 34], [-18, -34], [12, 0]], 'tree', { h: 3.6, y0: bH });
    R.walls(K.offset(body, .6), bH, bH + 1.1, R.L.light('#fff6ea', .3), bH);      // glass balustrade

    /* ---- the LED screen hung under the cantilever on the street front ---- */
    R.box(W / 2 - 3, -14, 1.8, 24, .7, gH - 2.2, PI / 2, R.L.concrete(.04, '#2a2a2e'));
    R.box(W / 2 - 2.6, -14, 2.1, 23, .1, gH - 2.8, PI / 2, R.L.led(0, '#ff8a6a', 1.15));
    R.glow(W / 2 + 6, -14, .3, 12, 18, 0, '#ff9a78', .12);

    /* ---- grounds: the plaza, the UNLV sign, the timber steps, trees ---- */
    R.pad(K.rect(4, -4, W + 40, D + 36, 0), { color: '#3a3936', feather: 14, alpha: .9 });
    R.box(W / 2 + 18, -D / 2 - 4, 0, 16, 1.2, 2.6, PI / 2, R.L.concrete(.08, '#d6d2ca'));
    R.sign(W / 2 + 18.65, -D / 2 - 4, .6, 13, 1.8, PI / 2, { name: 'UNLV', color: '#ff2a2a', k: 1.5 });
    for (i = 0; i < 6; i++) R.box(-W / 2 - 6 - i * 2.6, -8, 0, 2.6, 34 - i * 2, 4.2 - i * .7, 0, R.L.timber('#8a6646', true), R.L.timber('#8a6646'));
    R.trees([[-W / 2 - 14, 22], [-W / 2 - 12, -32], [W / 2 + 10, 30], [W / 2 + 12, 12], [W / 2 + 12, -36], [-10, -D / 2 - 10], [12, D / 2 + 9], [-14, D / 2 + 10]], 'tree', { h: 7.5 });
    R.site(K.rect(2, 0, W + 46, D + 40, 0), { feather: 16 });
    return R.finish();
  }
});
