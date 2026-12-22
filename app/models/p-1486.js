/* Huntridge Theater Renovation (id 1486), Tourism, Planned. Pictures: _photos/1486/hero.jpg (an aerial at night: the theatre
   with its fluted white tower and HUNTRIDGE sign, the curved WELCOME BACK marquee, palms, and a new two storey brewery with a
   rooftop beer garden beside it), _photos/1486/gallery-1.jpg (the same at dusk from the street). */
VDMModels.define('1486', {
  name: 'Huntridge Theater Renovation',
  archetype: 'renovation with a new wing',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'Research (sources in notes-C.md): the owner\'s site describes "a 1,150-seat multi-use concert hall and a 450-seat ' +
    'Off-Broadway theatre" in the theatre, a 100-seat cabaret and a 199-seat theatre added on the property, and the press ' +
    'reports plans to turn "a couple of empty buildings near the Huntridge" into restaurants and bars. The owner\'s newer ' +
    'renderings show the same massing as the site\'s brewery picture (the restored fluted tower with HUNTRIDGE across its ' +
    'top, and next to it a two storey corner building with a planted roof terrace under a thin floating roof) with ' +
    'placeholder tenant signs, so no tenant name is shown here. A renovation: the theatre itself already stands and the city layer draws it (the long building on the south side ' +
    'of Charleston, east of the map point, in the street data). Modelled only what the renovation adds or brings back, ' +
    'as the pictures show it: the tall fluted white tower at the theatre front with the lit HUNTRIDGE name box and round ' +
    'emblem, the curved marquee reading WELCOME BACK on a white entrance wing, palms along the front, and the converted two ' +
    'storey building next to it on the forecourt next to the theatre: wood fins and glass below, a dark sign band without a name, ' +
    'a planted roof terrace under a thin white roof plate. Assumed: tower 26 m, the corner building 40 x 44 m and ' +
    '9 m to the terrace; it is placed on the open forecourt west of the theatre facing Charleston, which the pictures ' +
    'suggest but do not prove. Planned: a dashed outline round the property.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: { stone: '#eceef2', light: '#eaf0ff', podium: '#e4e6ea' } });
    var i, PI = Math.PI;
    var Lw = R.L.concrete(.03, '#eef0f4'), Lw2 = R.L.concrete(.03, '#e0e2e8');

    /* ---- the theatre front: the fluted tower with its name box, the white entrance wing, the marquee ---- */
    var tx = 66, ty = 72;                                      // north-west corner of the theatre, on Charleston
    R.box(tx, ty - 4, 0, 9, 6, 22, 0, Lw, Lw);
    for (i = 0; i < 6; i++) R.box(tx - 3.6 + i * 1.45, ty - .7, 1, .7, .6, 19, 0, Lw2, Lw2);              // the vertical flutes
    R.box(tx, ty - 4, 22, 11, 7, 4.2, 0, R.L.mat('whiteRender'), R.L.mat('whiteRender'));
    R.sign(tx, ty - .45, 22.6, 10, 2.8, PI, { name: 'HUNTRIDGE', style: 'painted', albedo: '#b8302a' });
    R.walls(K.rect(tx, ty - 4, 11.2, 7.2, 0), 26, 26.3, R.L.light('#eaf0ff', 1.4), 26);
    // the round emblem with a blue-white glow under the name box
    var ring = []; for (i = 0; i <= 20; i++) { var a = i / 20 * 2 * PI; ring.push([tx + Math.cos(a) * 1.3, ty - .9, 18.5 + Math.sin(a) * 1.3]); }
    for (i = 0; i < 20; i++) R.member(ring[i], ring[i + 1], .25, .2, R.L.light('#cfe0ff', 1.6));
    R.glow(tx, ty + 6, .2, 10, 8, 0, '#dfe8ff', .18);
    // the white entrance wing west of the tower, its round logo panel, and the curved marquee
    R.box(tx - 12, ty - 8, 0, 14, 14, 13, 0, Lw2, R.L.roof(.4));
    var dsk = []; for (i = 0; i < 20; i++) { var b = i / 20 * 2 * PI; dsk.push([[tx - 12 + Math.cos(b) * 2.4, ty - .9], 8.5 + Math.sin(b) * 2.4]); }
    R.facePoly(dsk.slice().reverse(), R.L.concrete(.02, '#18181c'));
    var mq = []; for (i = 0; i <= 10; i++) { var t = i / 10; mq.push([tx - 18 + t * 13, ty + 2.5 + Math.sin(t * PI) * 2.2]); }
    for (i = 0; i < 10; i++) R.box((mq[i][0] + mq[i + 1][0]) / 2, (mq[i][1] + mq[i + 1][1]) / 2, 4.2, Math.hypot(mq[i + 1][0] - mq[i][0], mq[i + 1][1] - mq[i][1]) + .1, 1.0, 2.2, Math.atan2(mq[i + 1][1] - mq[i][1], mq[i + 1][0] - mq[i][0]), R.L.concrete(.03, '#f4f4f6'), R.L.concrete(.03, '#f4f4f6'));
    R.sign(tx - 11.5, ty + 4.9, 4.5, 11, 1.6, PI, { name: 'WELCOME BACK!', style: 'dark', albedo: '#1a2a5a', color: '#fff6ea', k: .6 });
    R.walls([[tx - 5, ty + 5.1], [tx - 18, ty + 5.1]], 4.25, 4.45, R.L.light('#fff2dc', 1.6), 4.25, 0, true);
    R.cap(K.rect(tx - 11.5, ty + 4.5, 15, 5, 0), [], 4.15, R.L.light('#ffe2bd', .9), true);
    R.glow(tx - 11.5, ty + 8, .2, 10, 6, 0, '#ffd9a8', .3);
    R.box(tx - 6.5, ty + 1, 0, 1.4, 1.4, 5.5, 0, Lw, Lw);                                                    // the clock post
    R.box(tx - 6.5, ty + 1, 5.5, 2.2, 1.6, 2.2, 0, R.L.light('#fff6ea', .8), Lw);

    /* ---- the brewery: wood fins and glass below, a dark sign band, the rooftop beer garden under a white plate ---- */
    var bx = 37, by = 50, BW = 40, BD = 44, BH = 9, b0 = bx - BW / 2, b1 = bx + BW / 2, c0 = by - BD / 2, c1 = by + BD / 2;
    var brew = K.rect(bx, by, BW, BD, 0);
    R.walls(brew, 0, 5, R.facade('glass', { H: 5, lit: .95, coat: .1, albedo: '#4a3a2a', light: '#ffd2a0' }), 0);
    R.walls(K.offset(brew, -.2), 5, BH, R.L.concrete(.03, '#efefef'), 5);
    for (i = 0; i < 14; i++) { var fx = b0 + 2 + i * (BW - 4) / 13; R.box(fx, c1 + .35, 0, .5, .7, 5, 0, R.L.concrete(.03, '#a86a3a'), R.L.concrete(.03, '#a86a3a')); }
    R.box(bx, c1 + .9, 5.2, BW - 6, 1.2, 1.8, 0, R.L.concrete(.03, '#2a2622'), R.L.concrete(.03, '#3a3632'));
    R.walls([[b1 + .25, c1 - 4], [b1 + .25, c0 + 4]].reverse(), 5.4, 6.9, R.L.led(1, '#30d0c8', .8), 5.4, 0, true);
    R.cap(K.offset(brew, .2), [], BH, R.L.deck('#8a6c4a', .2));
    R.walls(K.offset(brew, -.15), BH, BH + 1.1, R.L.light('#dce8f0', .1), BH);                               // glass rail
    for (i = 0; i < 5; i++) { var py = c0 + 6 + i * 8; R.box(bx + 4, py, BH, 26, .4, .3, 0, R.L.paint('#5a4632', .03)); R.box(bx + 4, py, BH + 3.2, 26, .5, .3, 0, R.L.paint('#5a4632', .03)); }
    for (i = 0; i < 9; i++) R.box(bx - 4 + (i % 3) * 10, c0 + 10 + Math.floor(i / 3) * 12, BH, 2.6, 1.2, .9, 0, R.L.concrete(.03, '#7a5a3a'), R.L.concrete(.03, '#8a6a4a'));
    R.walls(K.rect(bx, by, BW - 2, BD - 2, 0), BH + 2.8, BH + 3.0, R.L.light('#ffe2b0', 1.3), BH + 2.8);  // string lights
    R.glow(bx, by, BH + .2, BW * .45, BD * .45, 0, '#ffcf90', .2);
    var plate = K.rect(bx + 3, c0 + 12, BW + 2, 22, 0);
    R.cap(plate, [], BH + 6, R.L.concrete(.03, '#f0f0f2')); R.cap(plate, [], BH + 5.6, R.L.light('#ffe6c8', .5), true);
    R.walls(plate, BH + 5.6, BH + 6, R.L.concrete(.03, '#f4f4f6'), BH + 5.6);
    [[b0 + 1, c0 + 22], [b1 + 3, c0 + 22], [b1 + 3, c0 + 2], [b0 + 1, c0 + 2]].forEach(function (p) { R.box(p[0], p[1], BH, .5, .5, 5.6, 0, R.L.paint('#2a2a2e', .03)); });

    /* ---- the forecourt: palms, the drop-off, the site round the property ---- */
    R.cap(K.rect(40, 80, 90, 8, 0), [], .07, R.L.concrete(.03, '#a8a49c'));
    R.treeRow([[2, 78], [56, 78]], 9, 'palm', { h: 11 });
    R.trees([[72, 78], [80, 78], [86, 78]], 'palm', { h: 10 });
    R.site([[12, -46], [126, -46], [126, 82], [12, 82]], { feather: 12 });
    return R.finish();
  }
});
