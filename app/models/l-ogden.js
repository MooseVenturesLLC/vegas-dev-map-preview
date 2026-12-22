/* Landmark: The Ogden, 150 North Las Vegas Boulevard (a 21-storey condominium tower, opened 2008 as Streamline Tower).
   Not a project: no dot, no card, never selected. Sources and every figure: models/notes-downtown-g.md, section The Ogden.
   Shapes and step heights: the City of Las Vegas open data layer "Downtown_Building_Heights" (service BuildingFootprints,
   layer 0, the pieces on parcel 13934613000, read 2026-12-21), traced in local metres (x east, y north) round lng -115.13953,
   lat 36.16988 with the map's own rule (89,900 m a degree east, 111,000 m a degree north). Top: FAA Digital Obstacle File,
   obstacle 32-020015, 276 ft (84.1 m), verified. The look: two published pictures (Wikimedia Commons, 2013 and 2014): a white
   rendered slab stepping up in wings, punched windows, tall strips of dark glass, columns of balconies, segmental arched
   parapets on the wing ends, a six-level base at the Las Vegas Boulevard corner and a slim vertical OGDEN sign lit blue-white. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-ogden', {
  name: 'The Ogden',
  lng: -115.13953, lat: 36.16988,
  clear: 24,                          // the middle only; the masks follow the city's outlines of every piece
  rot: 0,
  note: 'Shapes and heights from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21, parcel ' +
    '13934613000): a slab on the downtown grid stepping 265 ft (centre), 185 ft (two wings), 160 ft (the two ends), 145 and ' +
    '125 ft (the low middle block on the south face), and a 6-storey strip along the south-west face (its HEIGHT field says 7 ft; ' +
    'the 6 storeys and the pictures are followed). Top 276 ft (84.1 m), FAA obstacle 32-020015. 21 storeys (Wikipedia, The Ogden, ' +
    'read 2026-12-21; the city layer counts its 10 ft rule, 26). Look from two published pictures (Wikimedia Commons, January ' +
    '2013 and 2014). ASSUMED: the arches are 4 m high and on every wing end facing along the slab; the glass strips 2.6 m wide ' +
    'near both ends of each long face; balcony columns at the middle of the long faces of the wings; the pool and sky deck ' +
    '(named by the owner, their places not) are put on the base roof and the 145 ft roof; the sign about 17 m tall on a dark blade (the 2013 picture shows the letters, not the blade colour).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#ece8e0', glass: '#2c3a52', coat: .55, light: '#fff0d8', podium: '#e6e1d8' } });
    var O = function (r) { return K.orient(r, true); }, PI = Math.PI;
    var AX = [Math.cos(-28.2 * PI / 180), Math.sin(-28.2 * PI / 180)];   // the slab's long axis (the downtown grid)
    var WHITE = '#ece8e0';
    var Lglass = function (H) { return R.facade('glass', { H: H, lit: .45, albedo: '#26324a', coat: .6, light: '#ffe8c8' }); };
    var Lrail = R.L.paint('#8a96a2', .03), Lslab = R.L.paint('#e8e4dc', .03);

    // the city's pieces (ft); a = arched ends, b = balcony columns, g = glass strips
    var P = [
      { r: [[1.1,25.2],[-0.3,22.6],[17.7,13.0],[19.1,15.6],[28.1,10.8],[26.3,7.5],[22.1,9.8],[18.3,2.6],[25.7,-1.3],[21.3,-9.5],[-20.5,12.9],[-15.9,21.6],[-8.6,17.6],[-5.2,24.0],[-9.4,26.2],[-7.5,29.8]], h: 265, a: 1, g: 1 },
      { r: [[19.1,15.6],[17.7,13.0],[-0.3,22.6],[1.1,25.2]], h: 185 },
      { r: [[38.7,-16.4],[33.1,-13.5],[30.6,-18.1],[23.5,-14.3],[25.8,-10.2],[22.0,-8.2],[25.7,-1.3],[18.3,2.6],[22.1,9.8],[26.3,7.5],[28.1,10.8],[47.6,0.3]], h: 185, a: 1, b: 1, g: 1 },
      { r: [[-19.6,14.6],[-23.2,16.5],[-24.8,13.6],[-27.5,15.1],[-28.1,14.1],[-35.4,18.0],[-33.7,21.3],[-36.5,22.9],[-34.5,26.7],[-36.5,27.8],[-29.2,41.5],[-7.5,29.8],[-9.4,26.2],[-5.2,24.0],[-8.6,17.6],[-15.9,21.6]], h: 185, a: 1, b: 1, g: 1 },
      { r: [[-24.8,13.6],[-31.9,0.3],[-42.0,5.7],[-43.7,2.7],[-48.6,5.3],[-36.5,27.8],[-34.5,26.7],[-36.5,22.9],[-33.7,21.3],[-35.4,18.0],[-28.1,14.1],[-27.5,15.1]], h: 160, a: 1, b: 1 },
      { r: [[25.8,-34.5],[27.5,-31.2],[17.4,-25.8],[19.6,-21.7],[22.0,-17.1],[23.5,-14.3],[30.6,-18.1],[33.1,-13.5],[38.7,-16.4],[28.3,-35.9]], h: 160, a: 1, b: 1 },
      { r: [[7.2,-2.0],[4.2,-7.6],[-8.9,-0.6],[-5.9,5.0]], h: 145 },
      { r: [[4.2,-7.6],[7.2,-2.0],[21.3,-9.5],[22.0,-8.2],[25.8,-10.2],[23.5,-14.3],[22.0,-17.1]], h: 125, g: 1 },
      { r: [[-5.9,5.0],[-8.9,-0.6],[-27.2,9.2],[-24.8,13.6],[-23.2,16.5],[-19.6,14.6],[-20.5,12.9]], h: 125, g: 1 }
    ];
    var BASE = 6 * 3.3, masks = [];

    P.forEach(function (p) {
      var ring = O(p.r), H = p.h * FT;
      R.tower(ring, H, { facade: 'stone', albedo: WHITE, lit: .3, wash: .8, crown: 0, parapet: 1.0, plant: .5, light: '#fff0d8' });
      masks.push(K.offset(ring, -1.2));
      var n = ring.length;
      for (var i = 0; i < n; i++) {
        var a = ring[i], c = ring[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 9) continue;
        var ux = dx / l, uy = dy / l, nx = uy, ny = -ux, rot = Math.atan2(dy, dx), along = Math.abs(nx * AX[0] + ny * AX[1]);
        // segmental arched parapet on the wing ends (faces looking along the slab)
        if (p.a && along > .85) {
          var rise = 4.2, segs = 10, pts = [];
          for (var k = 0; k <= segs; k++) { var t = k / segs; pts.push([a[0] + dx * t + nx * .05, a[1] + dy * t + ny * .05, H + 1 + rise * Math.sin(PI * t)]); }
          var Lp = R.facade('stone', { H: H + 6, albedo: WHITE, lit: 'blank', wash: 1.1, light: '#fff0d8' });
          for (k = 0; k < segs; k++) {
            var A = pts[k], B = pts[k + 1];
            R.facePoly([[[A[0], A[1]], H], [[B[0], B[1]], H], [[B[0], B[1]], B[2]], [[A[0], A[1]], A[2]]], Lp, { toward: [nx, ny, 0] });
            R.facePoly([[[A[0] - nx * .5, A[1] - ny * .5], H], [[B[0] - nx * .5, B[1] - ny * .5], H], [[B[0] - nx * .5, B[1] - ny * .5], B[2]], [[A[0] - nx * .5, A[1] - ny * .5], A[2]]], R.L.paint('#cfcac0', .02), { toward: [-nx, -ny, 0] });
            R.member([A[0] - nx * .25, A[1] - ny * .25, A[2] + .1], [B[0] - nx * .25, B[1] - ny * .25, B[2] + .1], .6, .2, R.L.trim(.05, '#fff0d8', '#f2eee6'));
          }
          // a small lit diamond under the arch (the pictures' ornaments), then a lit line along the arch at night
          var mx = a[0] + dx * .5 + nx * .12, my = a[1] + dy * .5 + ny * .12;
          R.box(mx, my, H + 1.2, 1.4, .12, 1.4, rot, R.L.paint('#d8d2c6', .03), R.L.paint('#d8d2c6', .03));
        }
        // tall strips of dark glass near both ends of the long faces, from above the base to the roof
        if (p.g && along < .3 && l > 14) {
          [.12, .88].forEach(function (f) { var px = a[0] + dx * f + nx * .25, py = a[1] + dy * f + ny * .25;
            R.box(px, py, BASE * .5, 2.6, .5, H + .6 - BASE * .5, rot, Lglass(H), R.L.paint('#2a2f38', .02)); });
        }
        // a column of balconies (slab and glass rail) at the middle of the long faces of the wings
        if (p.b && along < .3 && l > 14) {
          var bx = a[0] + dx * .5 + nx * .7, by = a[1] + dy * .5 + ny * .7;
          for (var y = BASE + 3.3; y < H - 2; y += 3.3) {
            R.box(bx, by, y, 4.2, 1.4, .22, rot, Lslab, Lslab);
            R.box(bx + nx * .66, by + ny * .66, y + .22, 4.2, .06, 1.0, rot, Lrail, Lrail, true);
          }
        }
      }
    });

    /* ---- the six-level base along the south-west face (the city's strip, 6 storeys) ---- */
    var base = O([[-27.2,9.2],[22.0,-17.1],[19.6,-21.7],[17.4,-25.8],[27.5,-31.2],[25.8,-34.5],[-43.7,2.7],[-42.0,5.7],[-31.9,0.3],[-29.6,4.7]]);
    R.tower(base, BASE, { facade: 'stone', albedo: WHITE, lit: .6, style: 2, wash: .7, crown: 0, parapet: 1.1, plant: 0, frontage: .8, light: '#fff0d8' });
    masks.push(K.offset(base, -1.2));
    // the pool and deck on the base roof (assumed place)
    var dk = O([[-22,0.5],[4,-13.5],[1.5,-18],[-24.5,-4]]);
    R.paving(dk, { color: '#d9d2c4', size: .8, y: BASE + .02, kerb: false });
    R.pool(O([[-16,-3],[-2,-10.5],[-3.6,-13.4],[-17.6,-5.9]]), BASE + .05, { halo: .12 });
    R.loungers(O([[-20,-1],[0,-11.7],[-1.4,-14.3],[-21.4,-3.6]]), BASE + .05, { spacing: 2.4 });
    // the sky deck on the 145 ft roof (assumed place): pavers, desert planting, a shade frame
    var sk = O([[6.2,-2.6],[4.6,-5.8],[-7.6,-.9],[-6,2.2]]), skY = 145 * FT + .05;
    R.cap(sk, [], skY + .02, R.L.deck('#cbbfa8', .02));
    R.box(-.7, -1.6, skY, 9, 3, .1, -28.2 * PI / 180, R.L.paint('#d8d4cc', .03), R.L.paint('#d8d4cc', .03));
    [[-4.5, .4], [3, -3.6]].forEach(function (q) { R.tree(q[0], q[1], { h: 3.2, r: 1.1, y0: skY }); });

    /* ---- the lit line along the roof edge of the centre slab (the 2013 night picture: lights round the top) ---- */
    var top = O(P[0].r), Ht = 265 * FT + 1.05;
    R.glowLine(top, .25, Ht + .2, '#fff2dc', .5, true);

    /* ---- the OGDEN sign: slim and vertical, letters lit blue-white, at the Las Vegas Boulevard end of the base ---- */
    var sx = -46.9, sy = 11.2, srot = (-28.2 + 90) * PI / 180;   // facing west, along the boulevard
    R.box(sx, sy, 3.5, 3.0, .6, 17, srot, R.L.paint('#2a3040', .03), R.L.paint('#2a3040', .03));
    R.letters('OGDEN', sx - Math.cos(-28.2 * PI / 180) * .35, sy - Math.sin(-28.2 * PI / 180) * .35, 4.6, 2.7, srot + PI, { vertical: true, style: 'letters', color: '#b8ccff', k: 3, gap: .2 });
    R.glow(sx - 1.5, sy + .8, .3, 4, 9, srot, '#9fb8ff', .18);

    // the entrance on the boulevard: a lit canopy and light on the walk
    R.box(-42.6, 20.2, 3.8, 9, 2.6, .35, srot, R.L.paint('#e0dcd4', .03), R.L.paint('#e0dcd4', .03));
    R.glow(-43.5, 20.6, .3, 6, 10, srot, '#ffe6c4', .3);
    R.palm(-50.5, 7.5, { h: 9 }); R.palm(-46, 26.5, { h: 9 });

    var r = R.finish();
    r.masks = masks;
    if (/[?&]lmstats=(1|g)\b/.test(location.search)) console.log('LMSTATS L-ogden tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
