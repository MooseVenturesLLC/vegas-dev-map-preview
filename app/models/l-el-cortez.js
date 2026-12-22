/* The El Cortez Hotel & Casino, 600 Fremont Street (Fremont, Sixth Street, Ogden Avenue). A landmark (not a project): placed
   by modules/landmarks.js. Sources and what is assumed: models/notes-downtown.md, section MODELLER-A.
   Drawn in the downtown street grid: u along Fremont Street (27.6 degrees south of east) from the corner of Sixth Street,
   v up Sixth Street toward Ogden Avenue; rot turns the grid onto the map. Metres. */
VDMModels.define('L-el-cortez', {
  name: 'El Cortez Hotel & Casino',
  archetype: 'landmark: 1941 hotel and casino with a 15-storey tower',
  lng: -115.138830, lat: 36.169190,   // grid point (22, 60): the middle of the lot
  clear: 55,                          // the map data's El Cortez outline and tower part; not the garage to the east (60 m) or across Fremont
  rot: -27.6,                         // the downtown grid, from OpenStreetMap's outline of the El Cortez
  note: 'Footprint: OpenStreetMap way 204346639 (the El Cortez outline, 45 m on Fremont Street, 122 m up Sixth Street, with the ' +
    'arcade on Sixth Street) and building part 206147655 (the tower, 44 x 22 m on Ogden Avenue), read 2026-12-21. National Register ' +
    'of Historic Places registration form (NRIS 13000010, listed 2013, read 2026-12-21): two two-story gabled wings face Fremont ' +
    'Street; a three-story hotel wing between them, its ground floor flush, its upper floors set back under a low hipped roof; a ' +
    'one-story circular tower on its roofline; clay tile roofs; a full-width lit marquee along Fremont and down Sixth Street; the ' +
    '"Gambling" sign; the rooftop sign reading El Cortez Hotel over Coffee Shop & Bar, Free Parking on a steel frame on the hotel wing; ' +
    'an arcade over the Sixth Street walk; a 15-story tower (permit 1982, 12,368 sq ft a floor) with a two-story connection along ' +
    'Sixth Street. Height: FAA Digital Obstacle File, 218 ft (66.4 m, obstacle 32-000120, verified). The owner\'s timeline pictures ' +
    '(read 2026-12-21): a white tower with stacked bays, a gabled crown on its west end with the red script name; the old building ' +
    'white today with a green lit marquee. ASSUMED: storey heights (tower roof 55.5 m, crown 63.5 m, the taller east end to the FAA ' +
    '66.4 m), the depth of the old wings (20 m), the size and angle of the rooftop sign, the casino block heights (7 and 9 m), the ' +
    'number of bays.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c4', material: { stone: '#ebe3d4', podium: '#e6ddcc', glass: '#56708a', coat: .25, light: '#fff0da' } });
    var PI = Math.PI, U0 = 22, V0 = 60;
    function g(u, v) { return [u - U0, v - V0]; }
    function rect(u0, v0, u1, v1) { return [g(u0, v0), g(u1, v0), g(u1, v1), g(u0, v1)]; }
    var Ltile = R.L.tile('#8a5240', 0, 0), Lwhite = R.L.paint('#e8e0d2', .04), Ldark = R.L.paint('#34363c', .03), Lsteel = R.L.paint('#5a5c62', .03);
    var RED = '#ff1a14';

    /* ---- the tower (1980s): 15 storeys on Ogden Avenue ---- */
    var TH = 55.5, tw = rect(.6, 99.25, 44.6, 121.75);
    R.tower(tw, TH, { facade: 'stone', style: 1, lit: .42, crown: 4, parapet: 1.2, albedo: '#ede6d8', wash: .9, plant: .3,
      podium: { h: 6, facade: 'podium' }, frontage: .4 });
    var Lbay = R.facade('stone', { H: TH, style: 1, lit: .45, albedo: '#efe8db', wash: 1 });
    for (var k = 0; k < 7; k++) { var bu = 5.2 + k * 5.7;   // the stacked bays on both long faces (owner's picture; count assumed)
      var s1 = g(bu, 98.7), s2 = g(bu, 122.3);
      R.box(s1[0], s1[1], 6, 2.6, 1.1, TH - 6, 0, Lbay, R.L.roof(.3)); R.box(s2[0], s2[1], 6, 2.6, 1.1, TH - 6, 0, Lbay, R.L.roof(.3)); }
    // the gabled crown over the west end, with the name in red script below it and the lit crest in its gable
    var cw = g(4.4, 110.5);
    R.box(cw[0], cw[1], TH, 7.6, 22.5, 1.2, 0, Lwhite, R.L.roof(.3));
    R.gable(cw[0], cw[1], 7.6, 22.5, 0, TH + 1.2, 6.8, Lwhite, { pediment: R.L.paint('#efe8dc', .05) });
    var ce = g(.4, 110.5);
    R.letters3D(ce[0], ce[1], 50.6, 3.6, -PI / 2, { name: 'El Cortez', style: 'lit', color: RED, k: 2.4, font: 'italic 700', depth: .4, out: .3 });
    R.box(ce[0] + .05, ce[1], TH + 2.4, .3, 2.4, 2.4, 0, R.L.light('#ffd27a', 1.3), Lwhite);
    // the taller east end (stair and lifts), to the FAA's highest point
    var ee = g(40.9, 110.5);
    R.box(ee[0], ee[1], TH, 7.4, 13, 66.4 - TH, 0, R.facade('stone', { H: 66.4, style: 1, lit: .08, albedo: '#e8e0d2', wash: .8 }), R.L.roof(.4));

    /* ---- the casino between the old building and the tower; the two-storey connection along Sixth Street ---- */
    var con = R.fp(rect(0, 20, 16, 99.25), { h: 9, kind: 'casino' });
    R.mass(con, { facade: 'podium', frontage: .8, parapet: .8, plant: .2, color: '#ffd2a0' });
    var cas = R.fp(rect(16, 20, 45, 99.25), { h: 7, kind: 'casino' });
    R.mass(cas, { facade: 'podium', frontage: .3, parapet: .9, plant: .7, color: '#ffd2a0' });
    // a tile hip roof with a square cupola over the connection, and a scalloped parapet outlined in pink neon on Sixth Street (owner's picture)
    var hp = g(8, 60); R.hip(hp[0], hp[1], 30, 12, PI / 2, 9.8, 3, Ltile);
    R.box(hp[0], hp[1], 12.2, 3.4, 3.4, 2.8, 0, R.facade('stone', { H: 2.8, lit: .9, albedo: '#ece4d6', wash: .6 }), Lwhite);
    R.hip(hp[0], hp[1], 4.2, 4.2, 0, 15, 1.4, Ltile);
    var Lneon = R.L.light('#ff6fa8', 1.9);
    for (var sc = 0; sc < 18; sc++) { var v0 = 23 + sc * 4.2, prev = null, pts = [];
      for (var t = 0; t <= 6; t++) { var vv = v0 + 4.2 * t / 6, hh = 9.8 + 1.3 * Math.sin(PI * t / 6); pts.push([g(-.12, vv), hh]); var q = g(-.3, vv);
        if (prev) R.member(prev, [q[0], q[1], hh + .1], .14, .14, Lneon); prev = [q[0], q[1], hh + .1]; }
      R.facePoly([[g(-.1, v0), 9.8]].concat(pts.slice(1, 6)).concat([[g(-.1, v0 + 4.2), 9.8]]), Lwhite, { toward: [-1, 0, 0] }); }

    /* ---- the original building (1941, front remodelled 1952) ---- */
    var Lold = function (H, lit) { return { facade: 'stone', style: 1, lit: lit, albedo: '#e6ddcb', wash: .45, parapet: 0, crown: 0, roof: 'none', plant: 0 }; };
    // the three-storey hotel wing, upper floors set back, low hipped roof
    var hw = R.fp(rect(5, 7, 40, 20), { h: 11, kind: 'hotel' }); R.mass(hw, Lold(11, .35));
    var hc = g(22.5, 13.5); R.hip(hc[0], hc[1], 35, 13, 0, 11, 2.6, Ltile);
    // the two gabled wings facing Fremont Street
    [6, 39].forEach(function (cu) {
      var w = R.fp(rect(cu - 6, 0, cu + 6, 20), { h: 7.4, kind: 'hotel' }); R.mass(w, Lold(7.4, .3));
      var c = g(cu, 10); R.gable(c[0], c[1], 20, 12, PI / 2, 7.4, 2.9, Ltile, { pediment: R.L.paint('#e8dfcf', .04) });
      var b = g(cu, -.45); R.box(b[0], b[1], 4.3, 2.4, .9, .2, 0, Lwhite, Lwhite);                       // the small balcony
      R.box(b[0], b[1] - .42, 4.5, 2.4, .05, .9, 0, Ldark, Ldark);                                       // its iron railing
      R.box(b[0], b[1] + .2, 6.6, 2.8, 1.3, .12, 0, R.L.paint('#4a3a30', .03), R.L.paint('#4a3a30', .03)); // its flared hood (flat here)
      var ov = g(cu, -.05); R.cyl(ov[0], ov[1] , .38, 8.4, 8.42, 10, Ldark);
    });
    // the ground floor between the wings, flush with them, the 1952 smooth front
    var gf = R.fp(rect(12, 0, 33, 7), { h: 4.4, kind: 'casino' }); R.mass(gf, { facade: 'podium', frontage: 1, parapet: .4, plant: 0, color: '#ffd8a8' });
    // the round tower on the hotel wing's roofline
    var rt = g(22.5, 13.5); R.cyl(rt[0], rt[1], 2.4, 11, 15.6, 18, R.facade('stone', { H: 4.6, lit: .6, albedo: '#e8e0d0', wash: .5 }));
    R.cone(rt[0], rt[1], 2.9, 15.6, 1.9, Ltile, 18);

    /* ---- the marquee: Fremont Street front and down Sixth Street ---- */
    var Lfas = R.L.light('#2fae8e', .55), Lchase = R.L.light('#fff2cc', 2.0), Lsof = R.L.light('#ffe0b0', 1.1);
    var mq = g(20.3, -1.15); R.cap(K.rect(mq[0], mq[1], 49.4, 2.3, 0), [], 3.8, Lsof, true); R.cap(K.rect(mq[0], mq[1], 49.4, 2.3, 0), [], 5.5, R.L.roof(.35));
    var mf = g(20.3, -2.15); R.box(mf[0], mf[1], 3.8, 49.4, .3, 1.7, 0, Lfas, Lchase);
    R.box(mf[0], mf[1] - .05, 3.8, 49.5, .32, .14, 0, Lchase, Lchase); R.box(mf[0], mf[1] - .05, 5.36, 49.5, .32, .14, 0, Lchase, Lchase);
    var ms = g(-5.55, 8.85); R.cap(K.rect(ms[0], ms[1], 2.3, 22.3, 0), [], 3.8, Lsof, true); R.cap(K.rect(ms[0], ms[1], 2.3, 22.3, 0), [], 5.5, R.L.roof(.35));
    var mw = g(-6.55, 8.85); R.box(mw[0], mw[1], 3.8, .3, 22.3, 1.7, 0, Lfas, Lchase);
    R.box(mw[0] - .05, mw[1], 3.8, .32, 22.4, .14, 0, Lchase, Lchase); R.box(mw[0] - .05, mw[1], 5.36, .32, 22.4, .14, 0, Lchase, Lchase);
    var ft = g(22, -2.32);
    R.sign(ft[0], ft[1], 3.95, 16, 1.4, 0, { name: 'EL CORTEZ', style: 'letters', color: '#ffffff', k: 2.2, out: .02 });
    var f1 = g(5, -2.32); R.sign(f1[0], f1[1], 4.2, 8, .95, 0, { name: 'GAMBLING', style: 'letters', color: '#ffa850', k: 2.2, out: .02 });
    var f2 = g(40, -2.32); R.sign(f2[0], f2[1], 4.2, 6, .95, 0, { name: 'SHOWS', style: 'letters', color: '#ffa850', k: 2.2, out: .02 });
    var ap = g(-6.72, 8.85); R.box(ap[0], ap[1], 3.95, .06, 9, 1.4, 0, R.L.light('#fff6e6', 1.0), Lwhite);   // the changing attraction panel on Sixth Street
    var gl = g(20, -5); R.glow(gl[0], gl[1], .3, 28, 5, 0, '#ffd9a8', .5);
    var gl2 = g(-8, 10); R.glow(gl2[0], gl2[1], .3, 4.5, 14, 0, '#ffd9a8', .45);
    // the "Gambling" blade sign standing out over the walk
    var gb = g(36, -2.0);
    R.box(gb[0], gb[1], 4.2, .5, 3.4, 11.2, 0, R.L.paint('#26345e', .05), Lchase);
    R.letters('GAMBLING', g(35.72, -2.0)[0], g(35.72, -2.0)[1], 4.8, 1.05, -PI / 2, { vertical: true, style: 'letters', color: '#ffa040', k: 2.4 });
    R.letters('GAMBLING', g(36.28, -2.0)[0], g(36.28, -2.0)[1], 4.8, 1.05, PI / 2, { vertical: true, style: 'letters', color: '#ffa040', k: 2.4 });
    [-1.7, 1.7].forEach(function (dv) { var a = g(35.7, -2 + dv), b = g(36.3, -2 + dv); R.member([a[0], a[1], 4.2], [a[0], a[1], 15.4], .1, .1, Lchase); R.member([b[0], b[1], 4.2], [b[0], b[1], 15.4], .1, .1, Lchase); });

    /* ---- the rooftop sign (1952) on its steel frame over the hotel wing, turned toward the corner of Sixth and Fremont ---- */
    var SR = -.26, sc0 = g(29, 14.5), cs = Math.cos(SR), sn = Math.sin(SR);
    function sp(a, h) { return [sc0[0] + cs * a, sc0[1] + sn * a, h]; }
    [-6.2, -2, 2, 6.2].forEach(function (a) { R.member(sp(a, 11.6), sp(a, 23.4), .22, .22, Lsteel);
      R.member([sc0[0] + cs * a - sn * 2.2, sc0[1] + sn * a + cs * 2.2, 11.8], sp(a, 20), .14, .14, Lsteel); });
    [14.8, 16.4, 19.4, 23.2].forEach(function (h) { R.member(sp(-6.4, h), sp(6.4, h), .14, .18, Lsteel); });
    R.letters3D(sc0[0], sc0[1], 19.7, 2.8, SR, { name: 'El Cortez', style: 'lit', color: RED, k: 2.4, font: 'italic 700', depth: .3, out: .25 });
    R.letters3D(sc0[0], sc0[1], 16.6, 2.4, SR, { name: 'HOTEL', style: 'lit', color: RED, k: 2.4, font: '700', depth: .3, out: .25 });
    R.sign(sc0[0], sc0[1], 15.4, 11, .75, SR, { name: 'COFFEE SHOP & BAR   FREE PARKING', style: 'letters', color: '#ff7a66', k: 2.0, out: .25 });
    return R.finish();
  }
});
