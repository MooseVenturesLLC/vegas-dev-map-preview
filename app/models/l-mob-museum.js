/* Landmark: the Mob Museum (the National Museum of Organized Crime and Law Enforcement), 300 Stewart Avenue, in the former
   United States Post Office and Courthouse of 1933. Not a project: no dot, no card, never selected. Placed by modules/landmarks.js.
   Drawn in the downtown street grid: u along Fremont Street (27.6 degrees south of east), v at right angles (north-north-east);
   rot turns the grid onto the map; the front faces Stewart Avenue (-v). Outline: OpenStreetMap way 206128504 (read 2026-12-21);
   heights: the City of Las Vegas open data layer Downtown_Building_Heights (pieces at 300 Stewart Ave, parcel 13934501007, read
   2026-12-21), round lng -115.141265, lat 36.172821. The look: the museum's own site, themobmuseum.org, its building pictures and
   its history of the building (read 2026-12-21). Sources and what is assumed: models/notes-downtown-e.md. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-mob-museum', {
  name: 'The Mob Museum',
  archetype: 'landmark: a neoclassical federal building of 1933',
  lng: -115.141265, lat: 36.172821,
  clear: 16,
  rot: -27.6,
  note: 'Outline from OpenStreetMap (way 206128504: a block on Stewart Avenue with two wings behind it), heights from the City of ' +
    'Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21): the building 3 storeys, 60 ft (18.3 m), small roof ' +
    'structures to 65 ft, the infill behind 40 to 44 ft, a one-storey annex 12 ft. The museum\'s own pages (read 2026-12-21): the ' +
    'former U.S. Post Office and Courthouse, built 1933, neoclassical, on the National Register since 1983. Its pictures: a pale ' +
    'stone centre of pilasters and tall green-framed windows two storeys high, brick end bays, a rusticated stone ground floor ' +
    'with seven arches over a broad flight of steps, NATIONAL MUSEUM OF ORGANIZED CRIME AND LAW ENFORCEMENT on the frieze, a ' +
    'balustraded attic with a brown coping, two black banners THE MOB MUSEUM, lamps and palms; an older picture shows the side ' +
    'in brick over the same stone base with arched windows. ASSUMED: the storey heights inside the 60 ft, the bay widths (counted ' +
    'from the pictures), the side and back faces beyond what the old picture shows, the step and lamp sizes.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#e3dccd', glass: '#2c3a40', coat: .25, light: '#ffe6c4', podium: '#cfc6b4' } });
    var PI = Math.PI, masks = [];
    var STONE = '#ddd5c4', Lst = R.L.stoneBlock(STONE), Lst2 = R.L.paint('#e6dfd0', .05), Lbr = R.L.brick('#7c6a5c');
    var Lgreen = R.L.paint('#2f8a66', .05), Lglass = R.facade('glass', { H: 8, lit: .6, albedo: '#2a3a3e', coat: .25, light: '#ffe6c4' });
    var Ldoor = R.L.light('#ffcf8a', 1.1), Lcope = R.L.paint('#7a5040', .03), Ldark = R.L.paint('#151517', .02), Lshade = R.L.paint('#3a3631', .02);
    var G = 5.6, E0 = 14.6, E1 = 16.7, P = 60 * FT, U0 = -17.8, U1 = 19.2, V0 = -14.7, V1 = 9.9;

    /* ---- the body: an open U (the two wings behind), stone ground floor, brick above, the stone centre on the front ---- */
    var M = [[U0, V0], [U1, V0], [U1, V1], [9.2, V1], [9.2, -2.7], [-7.1, -2.7], [-7.1, V1], [U0, V1]];
    masks.push(K.offset(M, 1));
    R.walls(M, 0, G, Lst, 0);
    R.walls(M, G, E0, Lbr, G);
    R.walls(K.offset(M, -.25), E0, E1, Lst2, E0);
    R.walls(M, E1, P, Lst2, E1);
    R.band(K.offset(M, -.25), M, E0, E0, Lst2);
    R.member([U0 - .55, V0 - .55, E1], [U1 + .55, V0 - .55, E1], .9, .5, Lst2);   // the cornice, front
    R.member([U0 - .55, V0 - .55, E1], [U0 - .55, V1, E1], .9, .5, Lst2);
    R.member([U1 + .55, V0 - .55, E1], [U1 + .55, V1, E1], .9, .5, Lst2);
    R.band(M, K.offset(M, .5), P, P, Lcope);                                    // the brown coping on the attic
    R.walls(K.offset(M, .5).slice().reverse(), P - 1.2, P, R.facade('plain', { H: 1.2, color: '#000', albedo: '#5e5a54' }), P - 1.2);
    R.cap(K.offset(M, .5), [], P - 1.2, R.L.roof(.35));
    R.plant(K.offset(M, 1.5), [], P - 1.2, { density: .35 });
    // the water table and the band at the top of the ground floor
    R.walls(K.offset(M, -.2), G - .5, G + .1, Lst2, G - .5);

    /* face frames: origin at the left end seen from outside, t along the face, n outward */
    var FACES = { S: { o: [U0, V0], t: [1, 0], n: [0, -1] }, W: { o: [U0, V1], t: [0, -1], n: [-1, 0] }, E: { o: [U1, V0], t: [0, 1], n: [1, 0] } };
    function pt(F, s, d) { return [F.o[0] + F.t[0] * s + F.n[0] * d, F.o[1] + F.t[1] * s + F.n[1] * d]; }
    function rotOf(F) { return Math.atan2(F.t[1], F.t[0]); }
    function slab(F, s0, s1, y0, y1, d0, d1, L, top) {   // a box on the face: s0..s1 along it, y0..y1 up, d0..d1 out
      var c = pt(F, (s0 + s1) / 2, (d0 + d1) / 2); R.box(c[0], c[1], y0, s1 - s0, d1 - d0, y1 - y0, rotOf(F), L, top || L); }
    function arch(F, s, w, y0, ys, d, L) {                // a round-headed opening, flat on the face
      var pts = [[pt(F, s - w / 2, d), y0], [pt(F, s + w / 2, d), y0]], n = 10, r = w / 2;
      for (var k = 0; k <= n; k++) { var a = PI * k / n; pts.push([pt(F, s + r * Math.cos(a), d), ys + r * Math.sin(a)]); }
      R.facePoly(pts, L, { toward: [F.n[0], F.n[1], 0] });
    }
    function win(F, s, w, y0, y1, b) {                    // a green-framed window: frame, glass, a mullion and a transom (b: the wall's offset)
      b = b || 0;
      slab(F, s - w / 2 - .18, s + w / 2 + .18, y0 - .18, y1 + .18, b - .05, b + .06, Lgreen);
      slab(F, s - w / 2, s + w / 2, y0, y1, b + .02, b + .08, Lglass);
      slab(F, s - .05, s + .05, y0, y1, b + .08, b + .13, Lgreen); slab(F, s - w / 2, s + w / 2, y0 + (y1 - y0) * .62, y0 + (y1 - y0) * .62 + .1, b + .08, b + .13, Lgreen);
    }

    /* ---- the front on Stewart Avenue ---- */
    var S = FACES.S, LEN = U1 - U0, C0 = 5.6, C1 = LEN - 5.6, NB = 7, BW = (C1 - C0) / NB;
    slab(S, C0, C1, G, E0, 0, .3, Lst);                                           // the stone centre, a little proud of the brick
    for (var i = 0; i <= NB; i++) { var s = C0 + i * BW; slab(S, s - .55, s + .55, G, E0, .3, .75, Lst2); slab(S, s - .7, s + .7, E0 - .6, E0, .3, .85, Lst2); }
    for (i = 0; i < NB; i++) { var sc = C0 + (i + .5) * BW;
      if (i === 0 || i === NB - 1) {                                              // the two black banners
        slab(S, sc - 1.05, sc + 1.05, G + .7, E0 - 1.0, .3, .45, Ldark);
        R.sign(pt(S, sc, .5)[0], pt(S, sc, .5)[1], G + 1.2, 6.8, 1.15, 0, { name: 'THE MOB MUSEUM', style: 'letters', color: '#f4f2ee', k: 1.3, turn: 90 });
      } else {                                                                     // tall windows over two storeys, a green spandrel between
        win(S, sc, BW - 1.7, G + .8, 9.6, .3); slab(S, sc - (BW - 1.7) / 2, sc + (BW - 1.7) / 2, 9.75, 10.55, .3, .36, Lgreen); win(S, sc, BW - 1.7, 10.7, E0 - 1.1, .3);
      }
      // the arches of the ground floor: doors in the middle five, windows at the ends
      arch(S, sc, 2.5, 1.4, 3.6, .02, Lshade);
      if (i === 0 || i === NB - 1) { arch(S, sc, 1.9, 1.7, 3.6, .05, Lglass); slab(S, sc - 1.05, sc + 1.05, 1.55, 1.7, .02, .1, Lgreen); }
      else arch(S, sc, 1.8, 1.4, 3.5, .05, Ldoor);
    }
    // the brick end bays: one window a floor, a square window in the stone base
    [2.8, LEN - 2.8].forEach(function (s) { win(S, s, 1.6, G + 1.0, 9.4); win(S, s, 1.6, 10.6, 13.6); win(S, s, 1.4, 1.6, 3.6); });
    // the frieze: the museum's name cut in the stone (painted dark letters)
    R.sign(pt(S, LEN / 2, .3)[0], pt(S, LEN / 2, .3)[1], E0 + .55, 27, 1.0, 0, { name: 'NATIONAL MUSEUM OF ORGANIZED CRIME AND LAW ENFORCEMENT', style: 'painted', albedo: '#3c3530' });
    // the balustrade: seven panels of balusters between piers
    for (i = 0; i < NB; i++) { var b0 = C0 + i * BW + .9, b1 = C0 + (i + 1) * BW - .9;
      slab(S, b0, b1, E1 + .25, P - .25, -.05, .02, Lshade);
      for (var bs = b0 + .35; bs < b1 - .2; bs += .55) slab(S, bs - .11, bs + .11, E1 + .25, P - .25, .02, .2, Lst2); }
    // the steps to the five doors, the landing, lamps and palms
    var st0 = C0 + BW - .6, st1 = C1 - BW + .6;
    for (var k = 0; k < 7; k++) slab(S, st0 - .4, st1 + .4, 0, 1.4 - k * .2, k * .55, (k + 1) * .55, Lst2);
    slab(S, st0 - 1.6, st0 - .4, 0, 1.6, 0, 3.6, Lst2); slab(S, st1 + .4, st1 + 1.6, 0, 1.6, 0, 3.6, Lst2);
    [st0 - 1, st1 + 1].forEach(function (s) { var q = pt(S, s, 3.0); R.cyl(q[0], q[1], .12, 1.6, 5.4, 6, Ldark);
      [-.45, .45].forEach(function (o) { R.box(q[0] + o, q[1], 5.0, .42, .42, .5, 0, R.L.light('#fff2dc', 1.8)); }); R.box(q[0], q[1], 5.45, .45, .45, .5, 0, R.L.light('#fff2dc', 1.8));
      R.glow(q[0], q[1], .3, 5, 5, 0, '#ffe2bc', .25); });
    R.trees([[U0 - 3, V0 - 4.5], [U1 + 3, V0 - 4.5], [U0 - 3, V0 + 4], [U1 + 3, V0 + 4]], 'palm', { h: 13 });
    // the floodlight that washes the front at night (pictures), as light on the walk
    R.glow(pt(S, LEN / 2, 3)[0], pt(S, LEN / 2, 3)[1], .3, 20, 5, 0, '#fff0dc', .3);

    /* ---- the sides: the same stone base with arched windows, brick above (the old picture) ---- */
    ['W', 'E'].forEach(function (key) { var F = FACES[key], L2 = V1 - V0;
      for (var j = 0; j < 5; j++) { var s2 = 2.6 + j * (L2 - 5.2) / 4;
        arch(F, s2, 2.0, 1.2, 3.4, .02, Lshade); arch(F, s2, 1.6, 1.5, 3.4, .05, Lglass);
        win(F, s2, 1.5, G + 1.0, 9.3); win(F, s2, 1.5, 10.6, 13.5); }
      slab(F, 0, L2, E0 - .2, E0, 0, .2, Lst2); });

    /* ---- behind: the infill between the wings (40 to 44 ft), the annex (12 ft), small roof structures (65 ft) ---- */
    var inf = [[-7.1, -2.7], [9.2, -2.7], [9.9, 13.2], [-8.2, 13.2]];
    R.tower(inf, 44 * FT, { facade: 'podium', albedo: '#bdb4a4', frontage: 0, parapet: .8, plant: .4, crown: 0 }); masks.push(K.offset(inf, 1));
    var ann = [[-8.2, 13.2], [10.0, 13.2], [10.0, 18.8], [-8.1, 19.1]];
    R.tower(ann, 12 * FT, { facade: 'podium', albedo: '#5c5650', frontage: .5, parapet: .6, plant: .2, crown: 0 }); masks.push(K.offset(ann, 1));
    [[-14.3, -.7, -11.0, 6.6], [12.0, -.9, 15.4, 6.4], [-15.3, -10.0, -8.3, -3.9]].forEach(function (b) {
      R.box((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, P - 1.2, b[2] - b[0], b[3] - b[1], 65 * FT - P + 1.2, 0, Lst2, R.L.roof(.3)); });

    var r = R.finish(); r.masks = masks;
    if (/[?&]lmstats=(1|e)\b/.test(location.search)) { var bad = 0; r.group.traverse(function (o) { var Q = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (Q) for (var j = 0; j < Q.array.length; j++) if (!isFinite(Q.array[j])) bad++; });
      console.log('LMSTATS L-mob-museum tris ' + r.stats.tris + ' calls ' + r.stats.calls + ' nan ' + bad); }
    return r;
  }
});
})();
