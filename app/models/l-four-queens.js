/* The Four Queens, 202 Fremont Street, the south side of Fremont Street between Casino Center Boulevard and 3rd Street.
   A landmark (not a project): placed by modules/landmarks.js. Sources and what is assumed: models/notes-downtown-d.md,
   section "Four Queens".
   Drawn in the downtown street grid of the canopy file (u along Fremont Street, 27.9 degrees south of east, from the canopy's
   middle; v toward the north; Fremont Street's centre line at v = 0, Casino Center Boulevard at u = -2, 3rd Street at
   u = 116.4, Carson Avenue at v = -146.5; OpenStreetMap, read 2026-12-21). Outlines and heights: City of Las Vegas open data
   layer Downtown_Building_Heights (parcels 13934111054, ...058, ...059, ...063, ...064, 13934210046; read 2026-12-21). */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-four-queens', {
  name: 'Four Queens',
  archetype: 'landmark: two white hotel slabs on a casino, the bulb sign on the corner',
  lng: -115.143787, lat: 36.170072,   // grid point (55, -50): between the two towers
  clear: 24,                          // a small circle in the middle; the property's outline is masked below
  rot: -27.9,                         // the downtown grid (the canopy's line)
  note: 'Outlines and heights: City of Las Vegas open data, Downtown_Building_Heights (read 2026-12-21): the north tower on ' +
    'Fremont Street 20 storeys 200 ft, its east end 22 storeys 220 ft and a west core 210 ft; the south tower 20 storeys 200 ft, an L, ' +
    'its cores 220 ft; the casino 20 to 50 ft; the self parking on Carson Avenue 5 storeys 50 ft (OpenStreetMap way 206291995, ' +
    '"Four Queens Self Parking"). Look from published pictures (Wikimedia Commons, read 2026-12-21: the north tower 2022-03-29 and ' +
    'at night 2022-03-28, the south tower 2022-03-29, the main sign, the corner at dusk): white panelled slabs whose long faces ' +
    'zigzag in angled window bays, solid white end walls hung with a cascade of gold bulb strings, the east end of the north tower ' +
    'stepping up above its roof; on the corner of Fremont Street and Casino Center Boulevard the bulb sign: a red crown, a big 4, ' +
    'QUEENS, over a ring of gold bulb petals on a round marquee; FOUR QUEENS in lit letters along the Fremont front; a dark casino ' +
    'front with a band of lit windows. ASSUMED: which end each string cascade hangs on (the pictured east ends), the west ends ' +
    'plain white, the bays\' size (4.2 m, 1 m deep), the sign\'s size and its turn to face the corner, roof plant, the light.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#e6e1d6', podium: '#4a3c34', glass: '#4a5462', coat: .3, light: '#fff0da' } });
    var PI = Math.PI, U0 = 55, V0 = -50;
    function g(u, v) { return [u - U0, v - V0]; }
    function rect(u0, v0, u1, v1) { return [g(u0, v0), g(u1, v0), g(u1, v1), g(u0, v1)]; }
    var WHITE = '#e9e5dc', Lend = R.L.concrete(.015, '#e3ded4'), Lroof = R.L.roof(.35), Ldark = R.L.paint('#2a2624', .03);
    var Lgold = R.L.light('#ffbf5a', 1.15), Lbulb = R.L.light('#ffcf78', 1.9);
    var H_N = 200 * FT, H_NE = 220 * FT, H_NW = 210 * FT, H_S = 200 * FT, H_SC = 220 * FT;

    // a slab whose two long faces zigzag in angled window bays (the pictures); ring counter-clockwise
    function zigSlab(u0, v0, u1, v1, w, d) {
      var n = Math.max(2, Math.round((u1 - u0) / w)), st = (u1 - u0) / n, r = [];
      r.push(g(u0, v0));
      for (var i = 0; i < n; i++) { r.push(g(u0 + st * (i + .5), v0 - d)); r.push(g(u0 + st * (i + 1), v0)); }
      r.push(g(u1, v1));
      for (i = n - 1; i >= 0; i--) { r.push(g(u0 + st * (i + .5), v1 + d)); r.push(g(u0 + st * i, v1)); }
      r.pop(); return r;
    }
    function strings(uF, vA, vB, h0, h1, side, n) {   // a cascade of gold bulb strings on an end wall: longest in the middle
      for (var i = 0; i < n; i++) { var t = (i + .5) / n, v = vA + (vB - vA) * t, drop = (h1 - h0) * (1 - Math.pow(Math.abs(t - .5) * 2, 1.4)) * .92 + 4;
        var p = g(uF + side * .25, v); R.member([p[0], p[1], h1 - drop], [p[0], p[1], h1 - .6], .12, .12, Lgold); }
      var a = g(uF + side * .25, vA), b = g(uF + side * .25, vB); R.member([a[0], a[1], h1 - .5], [b[0], b[1], h1 - .5], .2, .2, Lgold);
    }

    /* ---- the north tower on Fremont Street ---- */
    var NU0 = 3.4, NU1 = 47.6, NV0 = -31.4, NV1 = -13.2;
    R.tower(zigSlab(NU0 + 1.5, NV0 + 1, NU1 - 1.5, NV1 - 1, 4.2, 1.0), H_N, { base: 12.2, facade: 'stone', style: 1, lit: .4, albedo: WHITE, wash: .8,
      parapet: 1.1, crown: 0, plant: .45 });
    // the solid white ends
    R.box(g(NU0 + .9, 0)[0], g(0, (NV0 + NV1) / 2)[1], 12.2, 1.8, NV1 - NV0, H_NW - 12.2, 0, Lend, Lroof);
    R.box(g(NU1 + 3, 0)[0], g(0, (NV0 + NV1) / 2)[1], 12.2, 6, NV1 - NV0 + .6, H_NE - 12.2, 0, Lend, Lroof);
    strings(NU1 + 6, NV0 + 3, NV1 - 3, 14, H_NE, 1, 15);
    R.box(g(NU1 + 3, 0)[0], g(0, NV1 - 6)[1], H_NE, 4, 5, 2.6, 0, Lend, R.L.plant(2));

    /* ---- the south tower: an L, its arms along 3rd Street's side and toward Carson Avenue ---- */
    var SU0 = 51, SU1 = 99.6, SV0 = -72, SV1 = -58.5;
    R.tower(zigSlab(SU0 + 21.5, SV0, SU1 - 1.5, SV1, 4.2, .9), H_S, { base: 12.2, facade: 'stone', style: 1, lit: .38, albedo: WHITE, wash: .8,
      parapet: 1.1, crown: 0, plant: .4 });
    R.tower(rect(SU0, -88.1, SU0 + 21.7, SV1), H_S, { base: 12.2, facade: 'stone', style: 1, lit: .38, albedo: WHITE, wash: .8, parapet: 1.1, crown: 0, plant: .5 });
    R.box(g(SU1 - .7, 0)[0], g(0, (SV0 + SV1) / 2)[1], 12.2, 1.6, SV1 - SV0 + .4, H_S - 12.2 + 1.1, 0, Lend, Lroof);
    var sc = g(59.4, -72.1); R.box(sc[0], sc[1], H_S, 17, 5.5, H_SC - H_S, 0, Lend, Lroof);
    var sc2 = g(92.1, -69.3); R.box(sc2[0], sc2[1], H_S, 2.8, 5.2, H_SC - H_S, 0, Lend, Lroof);
    strings(SU1 + .1, SV0 + 2, SV1 - 2, 16, H_S + 1, 1, 9);
    // the windowless west face of the L's foot carries a strip of windows up its middle (south tower picture)
    R.box(g(SU0 - .2, 0)[0], g(0, -80)[1], 12.2, .5, 2.2, H_S - 14, 0, R.facade('glass', { H: H_S, lit: .5, albedo: '#3c4450' }), Lroof);

    /* ---- the casino: dark front with a band of lit windows; 40 ft at the west, 30 ft toward 3rd Street ---- */
    var cw = R.fp(rect(3.4, -58.7, 53.6, -13.2), { h: 12.2, kind: 'casino' });
    R.mass(cw, { facade: 'podium', frontage: .9, parapet: .8, plant: .3, color: '#ffcf96' });
    var ce = R.fp([g(53.6, -58.6), g(99.6, -58.5), g(99.6, -54.8), g(102, -54.8), g(102, -13.2), g(53.6, -13.2)], { h: 30 * FT, kind: 'casino' });
    R.mass(ce, { facade: 'podium', frontage: .9, parapet: .8, plant: .6, color: '#ffcf96' });
    R.mass(R.fp(rect(13.4, -88.2, 51, -58.7), { h: 25 * FT, kind: 'casino' }), { facade: 'podium', frontage: .2, parapet: .7, plant: .6, albedo: '#cfc7ba' });
    // the band of lit windows over the marquee, along Fremont Street
    var bw0 = g(4, -13.0), bw1 = g(101.5, -13.0);
    R.box((bw0[0] + bw1[0]) / 2, (bw0[1] + bw1[1]) / 2, 6.6, 97.5, .3, 2.2, 0, R.facade('glass', { H: 2.2, lit: .8, albedo: '#3a3a44', light: '#ffd6a0' }), Ldark);
    // the marquee: a deep canopy along the front edged in gold bulbs
    R.box((bw0[0] + bw1[0]) / 2, (bw0[1] + bw1[1]) / 2 + 1.6, 4.4, 92, 3.2, 1.0, 0, Lbulb, Ldark);
    R.cap(rect(8, -13, 101.5, -9.8), [], 4.4, R.L.light('#ffe0b0', 1.1), true);
    // FOUR QUEENS in lit letters along the front, east of the corner (dusk picture)
    var fq = g(62, -12.4); R.letters3D(fq[0], fq[1], 7.6, 2.6, PI, { name: 'FOUR QUEENS', style: 'lit', color: '#ffe6c0', k: 1.9, font: '500', depth: .3, out: .2 });

    /* ---- the bulb sign on the corner of Fremont Street and Casino Center Boulevard ---- */
    var SR = -3 * PI / 4, fx = Math.sin(SR), fy = -Math.cos(SR);   // facing the corner (north-west in the grid)
    var cs = g(9.5, -19.5), cx = cs[0] + fx * 6.2, cy = cs[1] + fy * 6.2;
    // the round marquee at the corner: a drum of bulbs
    R.cyl(cx, cy, 7.4, 4.0, 5.4, 28, Lbulb, Ldark);
    R.cyl(cx, cy, 6.2, 5.4, 10.6, 24, Ldark, Ldark);
    // the ring of gold bulb petals round the drum (the main sign picture): tall lit lobes
    for (var p = 0; p < 13; p++) { var a = SR - PI / 2 - PI * .55 + p / 12 * PI * 1.1, px = cx + Math.cos(a) * 6.6, py = cy + Math.sin(a) * 6.6;
      R.member([px, py, 5.6], [px, py, 10.4], 1.1, .5, Lbulb); R.box(px, py, 10.4, 1.4, 1.4, .5, a, Lbulb); }
    // QUEENS and the 4 over it, the red crown on top
    R.box(cx - fx * .6, cy - fy * .6, 10.6, 16, 1.0, 13.2, SR, Ldark, Lroof);
    R.letters3D(cx + fx * .1, cy + fy * .1, 11.2, 3.3, SR, { name: 'QUEENS', style: 'lit', color: '#ffd890', k: 2.1, font: '600', depth: .35, out: .25 });
    R.letters3D(cx + fx * .1, cy + fy * .1, 15.2, 5.6, SR, { name: '4', style: 'lit', color: '#ffd890', k: 2.1, font: '600', depth: .35, out: .25 });
    R.box(cx, cy, 21.2, 2.4, .8, 1.6, SR, R.L.light('#ff2a24', 2.0), R.L.light('#ff2a24', 2.0));
    R.glow(cx + fx * 6, cy + fy * 6, .15, 12, 9, SR, '#ffc070', .35);
    R.glow(g(55, -9)[0], g(55, -9)[1], .15, 48, 4, 0, '#ffcf90', .22);

    /* ---- the self parking on Carson Avenue: 5 decks ---- */
    var gar = R.fp([g(14.1, -129), g(99.7, -128.7), g(100.1, -94.5), g(95.5, -94.5), g(95.6, -87.9), g(72.6, -88.1), g(50.5, -88.1), g(14.1, -88.2)], { h: 50 * FT, kind: 'parking' });
    R.mass(gar, { facade: 'parking', albedo: '#c2bcb0', parapet: 1.1, plant: 0 });
    R.mass(R.fp(rect(72.6, -88, 99.5, -72), { h: 30 * FT, kind: 'casino' }), { facade: 'podium', parapet: .7, plant: .6, albedo: '#cfc7ba' });

    var masks = [K.offset(rect(3, -129.5, 102.5, -12.8), -.4)];
    var out = R.finish();
    out.masks = masks;
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-four-queens tris ' + out.stats.tris + ' calls ' + out.stats.calls);
    return out;
  }
});
})();
