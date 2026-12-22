/* The D Las Vegas (formerly Fitzgeralds, first the Sundance), 301 Fremont Street, between 3rd and 4th Streets on the south
   side of Fremont Street, through to Carson Avenue. A landmark (not a project): placed by modules/landmarks.js.
   Sources and what is assumed: models/notes-downtown-d.md, section "The D".
   Drawn in the downtown street grid of the canopy file (u along Fremont Street, 27.9 degrees south of east, from the canopy's
   middle; v toward the north, Fremont Street's centre line at v = 0, Carson Avenue's at v = -146.5, 3rd Street at u = 116.4,
   4th Street at u = 228.5, all from OpenStreetMap read 2026-12-21). Outlines and heights are the City of Las Vegas open data
   layer Downtown_Building_Heights (parcel 13934601010, read 2026-12-21) in that grid, in metres. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-the-d', {
  name: 'The D Las Vegas',
  archetype: 'landmark: a 34-storey slab tower over a garage podium, a casino on Fremont Street',
  lng: -115.142931, lat: 36.169552,   // grid point (150, -65): the tower's north end, over the podium
  clear: 30,                          // a small circle on the middle; the property's own outline is masked below
  rot: -27.9,                         // the downtown grid (the canopy's line; the city's outlines of the D lie on it)
  note: 'Outlines and heights: City of Las Vegas open data, Downtown_Building_Heights, parcel 13934601010 (read 2026-12-21): the ' +
    'tower 32 storeys 325 ft with its north core 34 storeys 345 ft; a podium 13 storeys 130 ft round it; a 14-storey 145 ft block ' +
    'toward Fremont Street; the casino 35 to 40 ft; 35 ft along Carson Avenue; a 6-storey 60 ft garage at the east. Highest point: ' +
    'FAA Digital Obstacle File 32-000142, 383 ft (116.7 m), verified, red lit (read 2026-12-21). Look from published pictures ' +
    '(Wikimedia Commons, read 2026-12-21: from Carson and 3rd 2022-03-29, at dusk 2021-10-04, the Fremont front 2012 and 2019, ' +
    'the 14-storey block 2022-03-28): a white concrete slab with solid white ends; dark glass broad faces carrying a wrap with ' +
    'a huge red outlined D, "the" and LAS VEGAS down its edge; a lattice mast on the roof; a garage podium in banded concrete with ' +
    'rounded corners; a red wall on Carson Avenue with "the D" in white; the bronze ribbon windows of the 14-storey block; on Fremont ' +
    'Street a curved dark drum with the red neon D, "the" and LAS VEGAS, over a curved LED marquee. ASSUMED: which pictured face is ' +
    'which (the wrap on both broad faces; the garage on the west and north faces of the podium), the D\'s size on the wrap, the ' +
    'drum\'s size and place on the front, the parapets and roof plant, the light.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe4c4', material: { stone: '#e9e4da', podium: '#d9d2c6', glass: '#2c323c', coat: .45, light: '#ffeed8' } });
    var PI = Math.PI, U0 = 150, V0 = -65;
    function g(u, v) { return [u - U0, v - V0]; }
    function rect(u0, v0, u1, v1) { return [g(u0, v0), g(u1, v0), g(u1, v1), g(u0, v1)]; }
    // a rectangle with some corners rounded (corner order: SW, SE, NE, NW in the grid), counter-clockwise
    function rrect(u0, v0, u1, v1, r, which) {
      var cs = [[u0, v0, PI], [u1, v0, -PI / 2], [u1, v1, 0], [u0, v1, PI / 2]], out = [];
      cs.forEach(function (c, i) {
        var rr = which[i] ? r : 0; if (!rr) { out.push(g(c[0], c[1])); return; }
        var cx = c[0] + (i === 0 || i === 3 ? rr : -rr), cy = c[1] + (i === 0 || i === 1 ? rr : -rr);
        for (var k = 0; k <= 5; k++) { var a = c[2] + k / 5 * PI / 2; out.push(g(cx + rr * Math.cos(a), cy + rr * Math.sin(a))); }
      });
      return out;
    }
    var WHITE = '#ebe6dc', Lwhite = R.L.concrete(.02, '#e6e1d6'), Ldark = R.L.paint('#26282e', .03), Lred = R.L.paint('#b8262c', .04);
    var Lroof = R.L.roof(.35), Lend = R.L.concrete(.015, '#e4dfd5');

    /* ---- heights (city, feet to metres) ---- */
    var H_TOW = 325 * FT, H_CORE = 345 * FT, H_POD = 130 * FT, H_SUN = 145 * FT, H_CAS_W = 40 * FT, H_CAS_E = 35 * FT, H_CAR = 35 * FT,
      H_GAR = 60 * FT, H_FAA = 383 * FT;

    /* ---- the podium: 13 storeys round the tower's foot; garage floors in banded concrete, rounded corners (Carson and 3rd picture) ---- */
    var podR = rrect(127, -113, 169, -60, 6, [1, 0, 0, 1]);
    var pod = R.fp(podR, { h: H_POD, kind: 'parking' });
    R.mass(pod, { facade: 'parking', albedo: '#c9c3b8', parapet: 1.2, plant: .3, crown: 0 });
    // the top two floors: a band of dark glass (the dusk picture) set just proud of the garage
    R.walls(K.offset(podR, -.15), H_POD - 6.4, H_POD - .4, R.facade('glass', { H: 6, lit: .45, albedo: '#262b33', coat: .5 }), H_POD - 6.4);

    /* ---- the tower: dark glass broad faces between solid white ends, from the podium's roof to 325 ft ---- */
    var TU0 = 138, TU1 = 158.4, TV0 = -113, TV1 = -67.5;
    R.tower(rect(TU0 + .5, TV0 + 3.2, TU1 - .5, TV1 - 2.4), H_TOW, { base: H_POD, facade: 'glass', lit: .34, albedo: '#262b34', coat: .5,
      parapet: 0, crown: 0, plant: 0, roof: 'none' });
    R.cap(rect(TU0, TV0, TU1, TV1), [], H_TOW + .02, Lroof);
    // horizontal white lines at each floor across the glass (the dusk picture), every second floor
    for (var f = 0; f < 17; f++) { var hf = H_POD + 3.3 + f * 6.6; if (hf > H_TOW - 1) break;
      [[TU0 + .3, -1], [TU1 - .3, 1]].forEach(function (s) { var a = g(s[0], TV0 + 3.2), b = g(s[0], TV1 - 2.4);
        R.member([a[0], a[1], hf], [b[0], b[1], hf], .25, .18, Lwhite); }); }
    // the white ends: solid concrete, full width, standing a little proud; the south end runs down to the street (Carson picture)
    R.box(g((TU0 + TU1) / 2, TV0 + 1.5)[0], g(0, TV0 + 1.5)[1], 0, TU1 - TU0 + .6, 3.4, H_TOW + 1.2, 0, Lend, Lroof);
    R.box(g((TU0 + TU1) / 2, TV1 - 1.1)[0], g(0, TV1 - 1.1)[1], H_POD, TU1 - TU0 + .6, 2.8, H_TOW + 1.2 - H_POD, 0, Lend, Lroof);
    // the north core rising to 345 ft (city), white, with a slot of lit stair windows
    var cc = g((TU0 + TU1) / 2, -65.6);
    R.box(cc[0], cc[1], H_POD, 14, 4.2, H_CORE - H_POD, 0, Lend, Lroof);
    // roof plant, the lattice mast to the FAA's highest point, red lights
    R.plant(rect(TU0 + 3, TV0 + 8, TU1 - 3, TV1 - 8), [], H_TOW + .05, { fans: 6 });
    var mp = g(TU0 + 6, -82), Llat = R.L.lattice('#cfd0cc', .15, 1.2);
    R.member([mp[0], mp[1], H_TOW], [mp[0], mp[1], H_FAA - 1.2], 1.6, 1.6, Llat);
    R.box(mp[0], mp[1], H_FAA - 1.2, .5, .5, 1.2, 0, R.L.red(3.2, 1.6));
    [[TU0 + .4, TV0 + .4], [TU1 - .4, TV0 + .4], [TU0 + .4, -64], [TU1 - .4, -64]].forEach(function (p, i) { var q = g(p[0], p[1]);
      R.box(q[0], q[1], (i > 1 ? H_CORE : H_TOW + 1.2), .5, .5, .5, 0, R.L.red(3.0, 1.6)); });

    /* ---- the wrap on both broad faces: the huge red outlined D, "the", LAS VEGAS down the south edge ---- */
    function wrap(uFace, side) {   // side -1: the west face (seen from 3rd Street and from the map), +1: the east face
      var x = g(uFace + side * .45, 0)[0], rot = side < 0 ? -PI / 2 : PI / 2;
      // the D, read from the face: the stem toward the north end for the west face (left as seen), mirrored for the east face
      var stem = side < 0 ? -78 : -102, bowlDir = side < 0 ? -1 : 1, hb = 56, ht = 92, rv = (ht - hb) / 2, hc = (ht + hb) / 2, rh = 15, vc = stem + bowlDir * 7;
      var pts = [[stem, hb], [stem, ht], [vc, ht]];
      for (var k = 1; k <= 12; k++) { var a = PI / 2 - k / 12 * PI; pts.push([vc + bowlDir * rh * Math.cos(a), hc + rv * Math.sin(a)]); }
      pts.push([stem, hb]);
      for (var i = 0; i < pts.length - 1; i++) { var A = pts[i], B = pts[i + 1], dv = B[0] - A[0], dh = B[1] - A[1], l = Math.hypot(dv, dh) || 1, wv = -dh / l * 1.3, wh = dv / l * 1.3;
        var ext = 1.1, Av = A[0] - dv / l * ext, Ah = A[1] - dh / l * ext, Bv = B[0] + dv / l * ext, Bh = B[1] + dh / l * ext;
        R.facePoly([[[x, g(0, Av - wv)[1]], Ah - wh], [[x, g(0, Bv - wv)[1]], Bh - wh], [[x, g(0, Bv + wv)[1]], Bh + wh], [[x, g(0, Av + wv)[1]], Ah + wh]], Lred, { toward: [side, 0, 0] }); }
      // the legs of the picture across the D's foot: two pale strokes (the pictures)
      var Lskin = R.L.paint('#d8c2ae', .04);
      [[[stem + bowlDir * 2, 48], [stem + bowlDir * 9, 74]], [[stem + bowlDir * 5, 47], [stem + bowlDir * 14, 66]]].forEach(function (s) {
        var A = s[0], B = s[1], dv = B[0] - A[0], dh = B[1] - A[1], l = Math.hypot(dv, dh), wv = -dh / l * 1.1, wh = dv / l * 1.1;
        R.facePoly([[[x, g(0, A[0] - wv)[1]], A[1] - wh], [[x, g(0, B[0] - wv)[1]], B[1] - wh], [[x, g(0, B[0] + wv)[1]], B[1] + wh], [[x, g(0, A[0] + wv)[1]], A[1] + wh]], Lskin, { toward: [side, 0, 0] }); });
      // "the" to the lower left of the D, LAS VEGAS down the far edge (reads top to bottom)
      var vThe = stem - bowlDir * 4.5, vLV = side < 0 ? TV0 + 6.5 : TV1 - 6.5;
      R.sign(x + side * .05, g(0, vThe)[1], 50, 10, 5.2, rot, { name: 'the', style: 'painted', mixed: true, albedo: '#eeece6', color: '#eeece6' });
      R.sign(x + side * .05, g(0, vLV)[1], 54, 38, 3.4, rot, { name: 'LAS VEGAS', style: 'painted', albedo: '#eeece6', color: '#eeece6', turn: -90 });
    }
    wrap(TU0 + .5, -1); wrap(TU1 - .5, 1);

    /* ---- the 14-storey block toward Fremont Street: bronze ribbon windows on its long faces, white ends ---- */
    R.tower(rect(138, -60, 158.4, -15), H_SUN, { facade: 'glass', lit: .4, albedo: '#5a4434', coat: .4, parapet: 1, crown: 0, plant: .5, light: '#ffe2bc' });
    for (var b = 1; b < 14; b++) { var hb2 = b * 3.16; [[137.7], [158.7]].forEach(function (s) { var a = g(s[0], -59.5), c = g(s[0], -15.5);
      R.member([a[0], a[1], hb2], [c[0], c[1], hb2], .3, .7, R.L.paint('#6e5440', .04)); }); }   // the louvred bronze spandrels
    R.box(g(148.2, -14.2)[0], g(148.2, -14.2)[1], H_CAS_W, 21, 2.4, H_SUN - H_CAS_W + 1, 0, Lend, Lroof);

    /* ---- the casino along Fremont Street (40 ft west, 35 ft east), its front under the canopy ---- */
    var casW = R.fp(rect(127, -60, 138, -12.6), { h: H_CAS_W, kind: 'casino' });
    R.mass(casW, { facade: 'podium', frontage: .9, parapet: .8, plant: .4, color: '#ffd2a0', albedo: '#3a3a40' });
    var casE = R.fp(rect(158.4, -60, 188, -12.6), { h: H_CAS_E, kind: 'casino' });
    R.mass(casE, { facade: 'podium', frontage: .9, parapet: .8, plant: .5, color: '#ffd2a0', albedo: '#3a3a40' });
    // the shops at the east end of the block, up to 4th Street (city: 1 to 3 storeys, 10 to 30 ft; in OpenStreetMap's outline of the D)
    var shop = R.fp(rect(188, -53, 220, -12.4), { h: 30 * FT, kind: 'casino' });
    R.mass(shop, { facade: 'podium', frontage: 1, parapet: .8, plant: .6, color: '#ffd2a0', albedo: '#d8d0c4' });
    // the curved LED marquee along the front, at the first floor's head (2019 picture)
    var mq = g(127.5, -12.2), mq1 = g(187.5, -12.2);
    R.box((mq[0] + mq1[0]) / 2, mq[1] - .3, 4.6, 60, 1.4, 2.2, 0, R.L.led(0, '#ffffff', 1.3), Ldark);
    R.cap(rect(127.5, -12.2, 187.5, -10.4), [], 4.6, R.L.light('#ffe2b8', 1.1), true);

    /* ---- the drum on Fremont Street: a curved dark front with the red neon D, "the" and LAS VEGAS (2012 and 2019 pictures) ---- */
    var DC = g(165, -16.5), DRr = 9.5, D0 = 6.8, D1 = 19.5;
    R.surface(function (s, t) { var a = PI * (1 - s); return [DC[0] + DRr * Math.cos(a), DC[1] + 2.2 + 4.4 * Math.sin(a), D0 + (D1 - D0) * t]; }, 16, 2,
      R.L.paint('#1e1e24', .03), { from: [DC[0], DC[1] - 2, (D0 + D1) / 2] });
    R.cap((function () { var o = []; for (var k = 0; k <= 16; k++) { var a = PI * (1 - k / 16); o.push([DC[0] + DRr * Math.cos(a), DC[1] + 2.2 + 4.4 * Math.sin(a)]); } return o; })(), [], D1, Lroof);
    var face = DC[1] + 6.7;
    R.letters3D(DC[0] + 1.2, face, 9.4, 8.2, PI, { name: 'D', style: 'lit', color: '#ff2422', k: 2.6, font: '400', depth: .5, out: .2 });
    var dz = function (x) { return DC[1] + 2.2 + 4.4 * Math.sqrt(Math.max(0, 1 - x * x / (DRr * DRr))) + .35; };   // the drum's face at an offset x
    R.letters3D(DC[0] + 6.2, dz(6.2), 9.6, 3.0, PI, { name: 'the', style: 'lit', color: '#fff2e2', k: 1.9, font: 'italic 400', depth: .3, out: .2 });
    R.sign(DC[0] - 6.4, dz(6.4), 9.0, 9, 1.0, PI, { name: 'LAS VEGAS', style: 'letters', color: '#ffe0a8', k: 1.8, turn: -90 });
    R.glow(DC[0], DC[1] + 12, .15, 14, 7, 0, '#ff4a3a', .3);
    // the old Fitzgeralds rainbow is gone; along the 3rd Street corner the neon "the D" over the Vintage Vegas bar (2019 picture)
    var vt = g(133, -12.3);
    R.letters3D(vt[0], vt[1], 8.0, 3.2, PI, { name: 'the D', style: 'lit', color: '#ff3a26', k: 2.2, font: '400', depth: .3, out: .2 });

    /* ---- Carson Avenue: the low block in front of the podium, its red wall with "the D" in white (Carson and 3rd picture) ---- */
    var car = R.fp(rect(127, -134, 169, -113), { h: H_CAR, kind: 'casino' });
    R.mass(car, { facade: 'podium', frontage: .4, parapet: .8, plant: .5, color: '#ffd2a0', albedo: '#d6d0c6' });
    var rw0 = g(127, -134.5), rw1 = g(169, -134.5);
    R.box((rw0[0] + rw1[0]) / 2, rw0[1] - .1, 4.4, 42.4, .6, H_CAR - 4.4 + .8, 0, Lred, Lroof);
    R.letters3D(g(152, 0)[0], rw0[1] - .45, 5.4, 4.2, 0, { name: 'the D', style: 'painted', albedo: '#f4f2ee', font: '400', depth: .3, out: .15 });
    R.cap(rect(127, -137, 169, -134.8), [], 4.3, R.L.light('#ffe2b8', .9), true);   // the lit soffit over the walk
    R.box(g(127.5, -128)[0], g(127.5, -128)[1], 0, .8, 3.4, 12.5, 0, Ldark, Ldark);    // the blade sign at the corner (dark, unread)
    R.glow(g(148, -138)[0], g(148, -138)[1], .15, 22, 5, 0, '#ffd2a0', .22);

    /* ---- the garage at the east, on Carson Avenue: 6 storeys, its east end rounded (city outline) ---- */
    var garR = [g(173.1, -134.2), g(191.8, -134.2), g(191.8, -122.3)];
    [[193.3, -120.0], [194.3, -117.5], [195.0, -114.9], [195.2, -112.2], [194.9, -109.4], [194.2, -106.8], [193.0, -104.3], [191.4, -102.1]].forEach(function (p) { garR.push(g(p[0], p[1])); });
    garR.push(g(191.4, -95.7)); garR.push(g(173.1, -95.7));
    var gar = R.fp(garR, { h: H_GAR, kind: 'parking' });
    R.mass(gar, { facade: 'parking', albedo: '#c4beb2', parapet: 1.1, plant: 0 });
    // the low wing between it and the casino (city: 2 storeys, 20 ft)
    var low = R.fp(rect(170, -76, 217, -60), { h: 20 * FT, kind: 'casino' });
    R.mass(low, { facade: 'podium', frontage: .2, parapet: .7, plant: .7, color: '#ffd2a0', albedo: '#cfc8bc' });
    R.mass(R.fp(rect(169, -95.7, 173.1, -60), { h: 35 * FT, kind: 'casino' }), { facade: 'podium', parapet: .6, plant: 0, albedo: '#d6d0c6' });

    /* the city keeps off the whole property */
    var masks = [K.offset(rect(126, -135, 189, -12), -.5), K.offset(rect(187, -54, 221, -12), -.3), K.offset(rect(168, -135, 196, -58), -.3), K.offset(rect(196, -77, 218, -58), -.3)];
    var out = R.finish();
    out.masks = masks;
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-the-d tris ' + out.stats.tris + ' calls ' + out.stats.calls);
    return out;
  }
});
})();
