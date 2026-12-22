/* The Fremont Hotel & Casino, 200 Fremont Street: the whole block north of Fremont Street between
   Casino Center Boulevard and 3rd Street. A landmark (not a project): placed by modules/landmarks.js. Sources and what is
   assumed: models/notes-downtown-d.md, section "Fremont Hotel".
   Drawn in the downtown street grid of the canopy file (u along Fremont Street, 27.9 degrees south of east, from the canopy's
   middle; v toward the north; Fremont Street's centre line at v = 0, Casino Center Boulevard at u = -2, 3rd Street at
   u = 115, Ogden Avenue at v = 149; OpenStreetMap, read 2026-12-21). Outlines and heights: City of Las Vegas open data layer
   Downtown_Building_Heights (parcels 13934111015, 13934111017, 13934510009; read 2026-12-21). */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-fremont-hotel', {
  name: 'Fremont Hotel & Casino',
  archetype: 'landmark: a patchwork-panelled hotel slab on Casino Center Boulevard over a neon casino',
  lng: -115.143264, lat: 36.170968,   // grid point (50, 60): the middle of the block
  clear: 26,
  rot: -27.9,
  note: 'Outlines and heights: City of Las Vegas open data, Downtown_Building_Heights, parcels 13934111015, 13934111017 and ' +
    '13934510009 (read 2026-12-21): the hotel slab along Casino Center Boulevard 14 storeys 140 ft at Fremont Street, 15 storeys ' +
    '150 ft beyond, a 160 ft penthouse; the sign tower at the corner 180 ft; a 6-storey 60 ft wing; a 4-storey 40 ft block; the ' +
    'casino 30 to 35 ft over the rest of the block. OpenStreetMap way 699874292 ("Fremont Hotel & Casino Las Vegas", 15 levels) gives ' +
    'the block. Look from published pictures (Wikimedia Commons, read 2026-12-21: from South Casino Center Boulevard and from the D, ' +
    'both 2022-03-29; the corner at night): the slab clad in a patchwork of peach, terracotta and white panels round small angled ' +
    'windows, a white top band over a dark glass ribbon, a white penthouse; the tall peach sign tower with a pink stripe, FREMONT in ' +
    'white letters and a small script on top (not lettered here); a PARKING blade; the casino front in flared bands of orange, pink and red ' +
    'bulbs round a central panel with FREMONT, a screen and CASINO, wrapping the corner; marquee panels along Casino Center ' +
    'Boulevard. ASSUMED: the panel pattern (drawn by a fixed random draw at the pictured proportions, not copied panel by panel), ' +
    'the sign tower\'s width and where FREMONT sits on it, the flared bands\' size, the east part of the block (only its height is ' +
    'given), roof plant, the light.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c4', material: { stone: '#e4c6a4', podium: '#5a3a34', glass: '#2e4652', coat: .3, light: '#fff0da' } });
    var PI = Math.PI, U0 = 50, V0 = 60;
    function g(u, v) { return [u - U0, v - V0]; }
    function rect(u0, v0, u1, v1) { return [g(u0, v0), g(u1, v0), g(u1, v1), g(u0, v1)]; }
    var Lroof = R.L.roof(.35), Ldark = R.L.paint('#2a2426', .03);
    var Lpeach = R.L.paint('#e6c4a0', .03), Lterra = R.L.paint('#b87856', .03), Lwh = R.L.paint('#eeebe4', .03), Lwin = R.L.paint('#2c4450', .03),
      Lframe = R.L.paint('#4a8a88', .03), Llit = R.L.light('#ffd9a6', .85);
    var H_T1 = 140 * FT, H_T2 = 150 * FT, H_PH = 160 * FT, H_SIGN = 180 * FT, H_WING = 60 * FT, H_BLK = 40 * FT, H_CAS = 30 * FT, H_FRONT = 35 * FT;
    var BASE = 9.1;   // the slab's own facade starts over the casino's marquee

    /* ---- the slab on Casino Center Boulevard (u 12 to 29, v 13.4 to 97) ---- */
    var TU0 = 12.2, TU1 = 29.0, TV0 = 13.4, TV1 = 96.9, TVs = 47.7;
    R.tower(rect(TU0, TV0, TU1, TVs), H_T1, { base: BASE, facade: 'plain', albedo: '#e4c6a4', lit: 'blank', parapet: 1, crown: 0, plant: .3 });
    R.tower(rect(TU0, TVs, TU1, TV1), H_T2, { base: BASE, facade: 'plain', albedo: '#e4c6a4', lit: 'blank', parapet: 1, crown: 0, plant: .3 });
    // the patchwork faces: on the two long faces and the south end, a window and a panel in every bay (fixed random draw)
    function face(x0, y0, x1, y1, h0, h1, out, nb) {   // a wall from (x0, y0) to (x1, y1), outward normal out = [nx, ny]
      var L = Math.hypot(x1 - x0, y1 - y0), bw = L / nb, ux = (x1 - x0) / L, uy = (y1 - y0) / L, ox = out[0] * .08, oy = out[1] * .08, st = 3.05;
      for (var fl = 0; h0 + (fl + 1) * st <= h1 + .01; fl++) for (var b = 0; b < nb; b++) {
        var r = R.rand(), Lp = r < .34 ? Lterra : (r < .52 ? Lwh : null), y = h0 + fl * st, s0 = b * bw, s1 = s0 + bw;
        var P = function (s, d) { return [x0 + ux * s + out[0] * d, y0 + uy * s + out[1] * d]; };
        if (Lp) R.facePoly([[P(s0 + .05, .06), y + .05], [P(s1 - .05, .06), y + .05], [P(s1 - .05, .06), y + st - .05], [P(s0 + .05, .06), y + st - .05]], Lp, { toward: [out[0], out[1], 0] });
        // the window: an angled bay, its frame in teal (the pictures), a few lit
        var w0 = s0 + bw * .25, w1 = s0 + bw * .72, wy0 = y + .8, wy1 = y + 2.35, Lw = R.rand() < .22 ? Llit : Lwin;
        R.facePoly([[P(w0 - .07, .1), wy0 - .07], [P(w1 + .07, .1), wy0 - .07], [P(w1 + .07, .1), wy1 + .07], [P(w0 - .07, .1), wy1 + .07]], Lframe, { toward: [out[0], out[1], 0] });
        R.facePoly([[P(w0, .14), wy0], [P(w1, .5), wy0], [P(w1, .5), wy1], [P(w0, .14), wy1]], Lw, { toward: [out[0] + uy * .3, out[1] - ux * .3, 0] });
      }
      // the top: a dark glass ribbon under a white band
      var a = P0(x0, y0, out), c = P0(x1, y1, out);
      R.facePoly([[a, h1 - 3.4], [c, h1 - 3.4], [c, h1 - 1.1], [a, h1 - 1.1]], R.facade('glass', { H: 3, lit: .5, albedo: '#262e36', coat: .5 }), { toward: [out[0], out[1], 0] });
      R.facePoly([[a, h1 - 1.1], [c, h1 - 1.1], [c, h1 + 1], [a, h1 + 1]], Lwh, { toward: [out[0], out[1], 0] });
    }
    function P0(x, y, out) { return [x + out[0] * .12, y + out[1] * .12]; }
    var p00 = g(TU0, TV0), p10 = g(TU1, TV0), p0s = g(TU0, TVs), p1s = g(TU1, TVs), p01 = g(TU0, TV1), p11 = g(TU1, TV1);
    var W = [-1, 0], E = [1, 0];
    face(p00[0], p00[1], p0s[0], p0s[1], BASE + 1, H_T1 - 3.4, W, 11);   // the west face on Casino Center Boulevard, south part
    face(p0s[0], p0s[1], p01[0], p01[1], BASE + 1, H_T2 - 3.4, W, 16);   // and north part
    face(p10[0], p10[1], p1s[0], p1s[1], H_FRONT + 1, H_T1 - 3.4, E, 11); // the east face over the casino
    face(p1s[0], p1s[1], p11[0], p11[1], H_WING + 1, H_T2 - 3.4, E, 16);
    // the white penthouse on the roof (city 160 ft), with a rail
    var ph = g(18.7, 66.5); R.box(ph[0], ph[1], H_T2, 7.6, 17, H_PH - H_T2, 0, R.L.concrete(.015, '#e8e6e0'), Lroof);
    R.plant(rect(TU0 + 2, TVs + 4, TU1 - 2, TV1 - 4), [], H_T2 + .05, { fans: 4 });

    /* ---- the south end over Fremont Street: peach with a pink stripe, FREMONT across its top, the crest over the
       roof, and the sign fin behind it rising to 180 ft (city) ---- */
    var se = g((TU0 + TU1) / 2, TV0 - .1), sw = TU1 - TU0;
    R.box(se[0], se[1] + .15, H_FRONT, sw + .2, .5, H_T1 + 1 - H_FRONT, 0, R.L.paint('#e9b08a', .04), Lroof);
    R.box(se[0], se[1] - .15, H_FRONT + 1.5, 3.2, .2, H_T1 - H_FRONT - 8, 0, R.L.paint('#c84e7c', .05), Lroof);   // the pink stripe
    R.letters3D(se[0], se[1] - .2, H_T1 - 6.4, 3.4, 0, { name: 'FREMONT', style: 'lit', color: '#fff4e6', k: 1.5, font: '700', depth: .45, out: .25 });
    var fin = g(17.15, 18.4);
    R.box(fin[0], fin[1], H_T1, 1.7, 10, H_SIGN - H_T1, 0, R.L.paint('#e9b08a', .04), Lroof);
    R.box(se[0], se[1] - .3, H_T1 + 1, 10, .6, 3.6, 0, R.L.paint('#b8343a', .05), Lroof);
    /* the small script above the name carries a person's name on the real building; our rules keep people's names out, so it is not lettered here */
    R.box(fin[0], fin[1], H_SIGN, .5, .5, .5, 0, R.L.red(3.0, 1.6));

    /* ---- the casino over the rest of the block, the 6-storey wing and the 4-storey block ---- */
    var cas = R.fp([g(11.4, 13.4), g(100.9, 13.4), g(101, 105.2), g(65.8, 104.9), g(66.3, 92.2), g(61.7, 91.7), g(50.4, 97.6), g(50.2, 132.5), g(11.4, 132.4)], { h: H_CAS, kind: 'casino' });
    R.mass(cas, { facade: 'podium', frontage: .9, parapet: .8, plant: .5, color: '#ffc890', albedo: '#c9b8a4' });
    var fr = R.fp(rect(29, 13.4, 67.5, 36.5), { h: H_FRONT, kind: 'casino' });
    R.mass(fr, { facade: 'podium', frontage: .8, parapet: .8, plant: .4, color: '#ffc890', albedo: '#c9b8a4' });
    var wing = R.fp([g(28.9, 36.5), g(67.8, 36.5), g(67.8, 53.8), g(28.8, 53.8)], { h: H_WING, kind: 'hotel' });
    R.mass(wing, { facade: 'stone', style: 2, lit: .35, albedo: '#e2cbb0', parapet: .9, plant: .6, crown: 0 });
    var blk = R.fp([g(35.7, 53.8), g(52.2, 53.8), g(51.8, 82), g(51.6, 90.4), g(41.4, 90.5), g(41.3, 95.3), g(31.3, 95.3), g(31.5, 82.8), g(35.2, 82.8)], { h: H_BLK, kind: 'parking' });
    R.mass(blk, { facade: 'parking', albedo: '#cdbca8', parapet: .9, plant: 0 });

    /* ---- the casino front: flared bands of bulbs round a central panel at the corner, wrapping onto Casino Center ---- */
    var hues = ['#ff7a3a', '#ff4a6a', '#ff9a4a', '#e83a8a', '#ff5a3a'];
    function flare(p0, p1, side, n, h0, h1, ph0) {   // bands along a front from p0 to p1 ([u, v]); side = outward normal in the grid
      for (var i = 0; i < n; i++) { var t = (i + .5) / n, u = p0[0] + (p1[0] - p0[0]) * t, v = p0[1] + (p1[1] - p0[1]) * t, L = R.L.light(hues[(i + ph0) % hues.length], 1.35);
        var b = g(u + side[0] * .6, v + side[1] * .6), tp = g(u + side[0] * 2.4, v + side[1] * 2.4), along = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / n * .78;
        R.member([b[0], b[1], h0], [tp[0], tp[1], h1], along, .35, L); }
    }
    flare([29.5, 13.0], [66, 13.0], [0, -1], 12, 4.8, H_FRONT - .6, 0);
    flare([67.5, 13.0], [100.5, 13.0], [0, -1], 10, 4.6, H_CAS - .6, 2);
    flare([10.8, 20], [10.8, 46], [-1, 0], 8, 4.8, H_CAS - .6, 1);
    // the central panel at the corner: FREMONT in gold bulbs, a screen, CASINO
    var cp = g(19.5, 12.2);
    R.box(cp[0], cp[1], 3.8, 15, 1.2, 7.4, 0, R.L.light('#ff3a2a', 1.1), Ldark);
    R.box(cp[0], cp[1] - .65, 6.0, 7.8, .2, 3.4, 0, R.L.led(0, '#ffffff', 1.2), Ldark);
    R.letters3D(cp[0], cp[1] - .7, 9.9, 1.9, PI, { name: 'FREMONT', style: 'lit', color: '#ffd890', k: 2.2, font: '700', depth: .3, out: .15 });
    R.letters3D(cp[0], cp[1] - .7, 4.5, 1.2, PI, { name: 'CASINO', style: 'lit', color: '#ffd890', k: 2.0, font: '700', depth: .25, out: .15 });
    // the white marquee panels along Casino Center Boulevard, over a lit soffit
    for (var m = 0; m < 6; m++) { var mv = 50 + m * 9.5, mp = g(10.4, mv); R.box(mp[0], mp[1], 4.6, .4, 8, 2.2, 0, R.L.light('#fff4e8', .9), Ldark); }
    R.cap(rect(8.8, 20, 11.4, 108), [], 4.4, R.L.light('#ffe0b0', 1.0), true);
    // the PARKING blade on Casino Center Boulevard, reading top to bottom (pink letters on peach)
    var pk = g(9.2, 88);
    R.box(pk[0], pk[1], H_CAS - 2, 2.2, .7, 14, 0, R.L.paint('#e8a880', .05), Lroof);
    R.sign(pk[0], pk[1] - .38, H_CAS - 1.2, 2, 1.25, 0, { name: 'PARKING', vertical: true, style: 'lit', color: '#ff7aa8', k: 1.8 });
    R.glow(g(20, 8)[0], g(20, 8)[1], .15, 30, 5, 0, '#ff7a50', .3);
    R.glow(g(6, 60)[0], g(6, 60)[1], .15, 4, 42, 0, '#ffc890', .25);

    var masks = [K.offset([g(10.6, 13.2), g(103, 13.2), g(103, 135), g(10.6, 135)], -.4)];
    var out = R.finish();
    out.masks = masks;
    if (/[?&]lmstats=1/.test(location.search)) console.log('LMSTATS L-fremont-hotel tris ' + out.stats.tris + ' calls ' + out.stats.calls);
    return out;
  }
});
})();
