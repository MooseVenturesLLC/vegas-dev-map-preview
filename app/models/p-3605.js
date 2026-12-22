/* Nevada State University, North Las Vegas Campus (id 3605), Non-Tourism, Under Construction. Picture:
   _photos/3605/hero.jpg (the building from its plaza: a seven storey block clad in white panels, a black recess at the left
   edge, two tall slot windows and a wide blue curtain wall in the white face, the right part a stack of projecting white
   floor fins over blue glass that wraps the corner, the university name and its gold monogram on the white crown, a big
   video screen over the entrance, lawn strips and purple benches on the plaza, palms, shops to either side). */
VDMModels.define('3605', {
  name: 'Nevada State University, North Las Vegas Campus',
  archetype: 'office or campus (mid-rise academic building)',
  status: 'Under Construction',
  clear: 60,
  rot: 0,
  offset: [-113, -75],
  note: 'Research (notes-D.md): a three storey academic building of about 30,000 sq ft at 800 E Lake Mead Blvd, the corner ' +
    'of Lake Mead and Las Vegas Blvd North, anchoring the NLV Gateway; ground broken April 2026, opening planned for fall ' +
    '2027. The site rendering shows a taller version of the design; the model keeps its look (white panels, a black ' +
    'recess at the west edge, slot windows and a wide curtain wall, projecting white floor fins over glass wrapping the ' +
    'east corner, the name on the crown, a video screen over the entrance, a plaza with lawn strips and palms) at the ' +
    'published three storeys. Assumed: 52 x 20 m (3 floors, about 33,000 sq ft gross), 5.2 m ground floor, 4.2 m upper ' +
    'floors, 17 m to the crown; placed from the street data on the vacant land north of Lake Mead just west of the ' +
    'corner gas station, the front facing south to Lake Mead. Under construction: one tower crane, a hoist, hoarding ' +
    'and site lights, the cladding shown finished.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef2ff', material: { stone: '#eceeee', glass: '#24486e', coat: .35, light: '#eef2ff', podium: '#e4e6e6' } });
    var PI = Math.PI, uc = R.status === 'uc';
    var W = 52, D = 20, H = 5.2 + 2 * 4.2 + 3.6, x0 = -W / 2, x1 = W / 2, y0 = -D / 2, y1 = D / 2, fl = 4.2, g = 5.2;
    var Lwh = R.facade('stone', { H: H, lit: 'blank', albedo: '#e8eaea', wash: .9, color: '#eef2ff' });
    var Lglass = R.facade('glass', { H: H, lit: .55, albedo: '#21466c', coat: .35, light: '#e8f0ff', fb: 0 });
    var Lblk = R.L.paint('#1a1b1f', .03);

    /* ---- the glass body (everything that is not white panel reads through as glass) ---- */
    var body = K.rect(0, 0, W - 1.2, D - 1.2, 0);
    R.walls(body, 0, H - 4, Lglass, 0);
    R.cap(K.rect(0, 0, W, D, 0), [], H, R.L.roof(.3, 0));
    R.plant(K.rect(-6, 2, 30, 18, 0), [], H, { density: .6, skylights: 0, blocks: 0 });
    // the white crown band all round, with a parapet
    var crown = K.rect(0, 0, W, D, 0);
    R.walls(crown, H - 4, H + 1.2, Lwh, 0);
    R.band(crown, K.offset(crown, .4), H + 1.2, H + 1.2, R.L.concrete(.03, '#cfd0d0'));
    R.walls(K.offset(crown, .4).slice().reverse(), H, H + 1.2, R.facade('plain', { H: 1.2, albedo: '#5e5c58' }), H);

    /* ---- the white panel front (south), west part: piers between the slot windows, a black recess at the edge ---- */
    function pier(xa, xb, ya, yb, za, zb, L) { var r = K.orient([[xa, ya], [xb, ya], [xb, yb], [xa, yb]], true); R.walls(r, za, zb, L, 0); R.cap(r, [], zb, R.L.concrete(.02, '#d8d8d6')); }
    pier(x0, x0 + 3.4, y0, y1, 0, H - 4, Lblk);                                    // the black recess, full depth of the west end
    var WP = [[x0 + 3.4, x0 + 9], [x0 + 12.5, x0 + 15.5], [x0 + 19.5, x0 + 22]];
    WP.forEach(function (p) { pier(p[0], p[1], y0, y0 + .9, 0, H - 4, Lwh); });
    pier(x0 + 3.4, x0 + 22, y0, y0 + .9, 0, g - .4, Lwh);                           // the white base under the slots
    pier(x0 + 3.4, x0 + 5.5, y0, y1, 0, H - 4, Lwh);                                // the west face is white panel
    pier(x0 + 28.5, x0 + 30.5, y0, y0 + .9, 0, H - 4, Lwh);                         // the pier left of the fins
    // panel joints: thin dark reveals on the white faces
    for (var z = g + fl; z < H - 4; z += fl) WP.forEach(function (p) {
      R.member([p[0], y0 - .02, z], [p[1], y0 - .02, z], .05, .06, R.L.paint('#9a9c9c', .01)); });

    /* ---- the east part: seven projecting white floor fins over glass, wrapping the south-east corner ---- */
    var fx0 = x0 + 30.5, Lfin = R.L.concrete(.02, '#eeeeec'), Lsof = R.L.concrete(.05, '#c8cacb');
    for (var f = 0; f < 3; f++) { var zf = g + f * fl - .2, out = 1.6 + f * .6, ex = 1.2 + f * .5;
      var fin = K.orient([[fx0, y0 - out * .4], [x1 + ex, y0 - out], [x1 + ex, y1 - 2], [x1, y1 - 2], [x1, y0], [fx0, y0]], true);
      R.walls(fin, zf, zf + .55, Lfin, zf); R.cap(fin, [], zf + .55, R.L.concrete(.04, '#d6d6d4')); R.cap(fin, [], zf, Lsof, true);
      // the warm line of lit ceilings under each fin
      R.member([fx0 + .5, y0 - .1, zf - .05], [x1 - .3, y0 - .1, zf - .05], .12, .05, R.L.light('#fff0dc', .5)); }
    pier(x1 - 1.2, x1, y0, y0 + 1.2, 0, H - 4, Lwh);

    /* ---- the entrance: video screen, glazed lobby, name on the crown ---- */
    R.box(-7, y0 - .35, 6.5, 12, .3, 6.5, 0, R.L.paint('#151518', .02));
    R.box(-7, y0 - .52, 6.8, 11.4, .04, 5.9, 0, R.L.led(0, '#cfe0ff', 1.1));
    R.glow(-7, y0 - 6, .2, 9, 6, 0, '#9fb8ff', .12);
    R.box(8, y0 - 3, 4.2, 12, 6, .4, 0, R.L.concrete(.02, '#e6e6e4'), R.L.concrete(.02, '#cfcfcd'));
    R.box(8, y0 - 5.9, 3.9, 12, .1, .3, 0, R.L.light('#fff2dc', 1.2));
    R.glow(8, y0 - 4, .2, 8, 5, 0, '#ffe8c8', .2);
    R.sign(12, y0 - .12, H - 3.0, 22, 1.8, 0, { name: 'NEVADA STATE UNIVERSITY', style: 'painted', albedo: '#2a2a30', out: .05 });
    R.box(-1.2, y0 - .1, H - 3.3, 2.6, .08, 2.3, 0, R.L.trim(.02, '#f0c860', '#c09a38'));   // the gold monogram block
    R.glow(-1.2, y0 - .4, H - 2.0, 2.4, 1.5, 0, '#f0c860', .04);

    /* ---- the plaza: paving, lawn strips, benches, palms; the street to the south ---- */
    var plaza = K.rect(0, y0 - 18, W + 10, 34, 0);
    R.paving(plaza, { color: '#d2cdc4', size: .9, band: 7 });
    [[-20, y0 - 9, 22, 4], [14, y0 - 12, 18, 4], [-4, y0 - 24, 26, 5]].forEach(function (l) { R.lawn(K.rect(l[0], l[1], l[2], l[3], 0), [], .12, '#4a6a36');
      R.box(l[0], l[1] - l[3] / 2 - .6, 0, l[2], .7, .5, 0, R.L.paint('#4a3e8a', .02), R.L.paint('#5a4c9c', .02)); });
    R.trees([[-36, y0 - 4], [36, y0 - 6], [32, y0 - 26], [-34, y0 - 28], [33, 4]], 'palm', { h: 11 });
    R.along([[-40, y0 - 32], [40, y0 - 32]], 16).forEach(function (p) { R.member([p.x, p.y, 0], [p.x, p.y, 5], .15, .15, R.L.paint('#2a2b2e', .02)); R.box(p.x, p.y, 5, .5, .5, .4, 0, R.L.light('#ffe2bc', 1.8));
      R.glow(p.x, p.y, .12, 6, 6, 0, '#ffd9a8', .03); });

    /* ---- building site ---- */
    if (uc) {
      R.mobileCrane(x1 + 9, y1 + 6, PI / 2, { boom: 30, angle: 64, slew: 2.6 });
      R.hoist(x0, -4, 0, H, -PI / 2);
      R.hoarding([[x0 - 8, y0 - 35], [x1 + 8, y0 - 35], [x1 + 8, y1 + 14], [x0 - 8, y1 + 14]], { h: 2.4, spacing: 10 });
      [[x0 - 6, y1 + 12], [x1 + 6, y0 - 33], [x0 - 6, y0 - 33]].forEach(function (q) { R.floodlight(q[0], q[1], { h: 12, aim: Math.atan2(-q[1], -q[0]), k: .1 }); });
      R.machine('loader', x1 - 6, y1 + 8, PI); R.machine('truck', x0 + 8, y1 + 9, 0);
    }
    R.site(K.rect(0, -10, W + 12, D + 52, 0), { feather: 12, pad: false });
    return R.finish();
  }
});
