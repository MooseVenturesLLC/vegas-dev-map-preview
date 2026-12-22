/* Landmark: the Medical Education Building of the Kirk Kerkorian School of Medicine at UNLV, 625 Shadow Lane (89106), at
   Shadow and Pinto lanes in the Las Vegas Medical District. Not a project: no dot, no card, never selected.
   Sources and every figure: models/notes-zip-w4.md, section 2.
   - Outline: OpenStreetMap way 1236081367 (the map's own footprint here, read 2026-12-22), a rectangle about 76.6 by 36 m,
     its long sides almost east-west (0.75 degrees off). Local metres x east, y north round lng -115.164773, lat 36.164015
     (89,900 m a degree east, 111,000 m a degree north, the map's rule).
   - Floors, area, year: UNLV building page https://www.unlv.edu/maps/meb (read 2026-12-22): "Year Opened: 2022",
     "Building Floors: 5", "Gross Square Feet: 141,814"; the dean's article (unlv.edu/news, 2021-09-24): "The five-story,
     135,000-square-foot Medical Education Building", at Pinto and Shadow lanes, a patio in front and a large staircase.
   - Height: the City of Las Vegas layer Downtown_Building_Heights (piece FID 3057 on parcel 13933305020, 625 Shadow Ln,
     read 2026-12-22) gives 92 ft (28.0 m) to the top; the same piece reads "9 storeys", which the university's 5 floors
     contradict, so only its height is used.
   - The look: UNLV's own photograph on that building page (dusk, from the south-east, Valley Hospital behind) and UNLV's
     rendering in the 2021 article: red terracotta panels with narrow vertical windows and pale grey bands, a projecting
     concrete frame of glass with deep fins over a glazed, recessed ground floor on the long south face, a glass band on the
     top floor, a thin flat roof slab overhanging all round, a grey ribbed penthouse above it carrying KERKORIAN / SCHOOL OF
     MEDICINE in white lit letters on its east end, and a landscaped patio of curving paths, gravel beds and lamps to the south.
   ASSUMED (judged from the two pictures, not published): the floor heights (5.4 m ground, 4.75 m above, roof slab at 24.4 m);
   the slab's overhang (3.5 m, 6 m at the west end) and the penthouse's size; where the frame starts and ends along the south
   face (about 46 m of it); the slots' places on every face (the north and west faces are not in either picture and are drawn
   like the east face); the patio's paths, beds, trees and lamps (its extent from the parking aisles OpenStreetMap maps south). */
(function () {
'use strict';
VDMModels.define('L-kerkorian-medicine', {
  name: 'Kirk Kerkorian School of Medicine at UNLV',
  category: 'Non-Tourism',
  lng: -115.164773, lat: 36.164015,
  clear: 12,                          // the middle only; the mask follows the OpenStreetMap outline
  rot: 0,
  note: 'Outline OpenStreetMap way 1236081367. Five floors and 141,814 gross sq ft (UNLV building page); top 92 ft (City of Las ' +
    'Vegas layer, piece 3057). Look from UNLV\'s photograph and rendering: red terracotta, a concrete glass frame over a recessed ' +
    'lobby on the south face, a glass top floor, an overhanging roof slab, the grey penthouse with KERKORIAN on its east end, the ' +
    'patio to the south. ASSUMED: floor heights, overhangs, the frame\'s extent, window places, the north and west faces, the patio layout.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#bb4e2a', glass: '#3a4c56', coat: .45, light: '#ffe4c0', podium: '#a9a59c' } });
    var PI = Math.PI, a0 = -0.01311, ca = Math.cos(a0), sa = Math.sin(a0);
    var P = function (u, v) { return [u * ca - v * sa, u * sa + v * ca]; };
    var W = 76.6, D = 36.1, uW = -W / 2, uE = W / 2, vS = -D / 2, vN = D / 2;
    var F1 = 5.4, FL = 4.75, TOP = F1 + 4 * FL;                 // roof slab at 24.4 m
    var floorY = [0, F1, F1 + FL, F1 + 2 * FL, F1 + 3 * FL, TOP];
    var Lred = R.L.brick('#bb4e2a'), Lband = R.L.paint('#c6c7c4', .03), Lconc = R.L.concrete(.015, '#aaa69e'), Lroof = R.L.roof(.2);
    var Lpent = R.L.timber('#7d8389', true);
    var gl = function (H, lit, alb) { return R.facade('glass', { H: H, lit: lit, albedo: alb || '#3e535c', coat: .45, light: '#ffe2b8' }); };
    var Lslot = gl(5, .12, '#3d6168'), Latr = gl(10, .9, '#4c5e64'), Llob = gl(10, .85, '#4a5c62'), Lrib = gl(5, .5, '#44585f');
    /* a box placed in the building's own frame: u along the long side (east), v across (north) */
    function bx(u, v, y0, w, d, h, L, top, rot) { var c = P(u, v); R.box(c[0], c[1], y0, w, d, h, a0 + (rot || 0), L, top || L); }

    /* ================= the body: red terracotta, five floors to the roof slab ================= */
    var BODY = K.rect(0, 0, W, D, a0);
    R.prism(BODY, 0, TOP, Lred, { parapet: 0, roof: Lroof });
    // the pale grey bands at the floor lines of floors 3, 4 and 5 (the pictures)
    [floorY[2], floorY[3], floorY[4]].forEach(function (y) { R.walls(K.offset(BODY, -.12), y - .18, y + .18, Lband, y - .18); });

    /* narrow vertical windows in the red, staggered floor by floor (seeded, so always the same) */
    var bands = [[.5, floorY[2] - .5], [floorY[2] + .4, floorY[3] - .4], [floorY[3] + .4, floorY[4] - .4], [floorY[4] + .4, TOP - .3]];
    function slots(face, from, to, per) {   // face: 'S','N','E','W'; from..to along the face (u for S/N, v for E/W)
      bands.forEach(function (b) { var len = to - from, n = Math.max(1, Math.round(len / per));
        for (var i = 0; i < n; i++) { var t = from + (i + .25 + .5 * R.rand()) * len / n, w = R.rand() < .3 ? 2.2 : 1.1;
          if (face === 'S') bx(t, vS - .14, b[0], w, .3, b[1] - b[0], Lslot);
          else if (face === 'N') bx(t, vN + .14, b[0], w, .3, b[1] - b[0], Lslot);
          else if (face === 'E') bx(uE + .14, t, b[0], w, .3, b[1] - b[0], Lslot, null, PI / 2);
          else bx(uW - .14, t, b[0], w, .3, b[1] - b[0], Lslot, null, PI / 2); } }); }
    slots('E', vS + 2, vN - 4.5, 6.2);
    slots('W', vS + 2, vN - 2, 6.5);
    slots('N', uW + 2, uE - 2, 7.5);
    slots('S', uW + 1.5, -27, 5.5);
    slots('S', 25, uE - 1.5, 5.5);
    // a glass corner at the north-east, floors 2 to 5 (the photograph's right edge)
    bx(uE - 1.3, vN + .15, floorY[1], 2.6, .3, TOP - floorY[1] - .3, gl(TOP, .7));
    bx(uE + .15, vN - 1.3, floorY[1], 2.6, .3, TOP - floorY[1] - .3, gl(TOP, .7), null, PI / 2);

    /* ================= the south face: the concrete glass frame over a recessed, glazed lobby ================= */
    var f0 = -24, f1 = 22, fm = (f0 + f1) / 2, fw = f1 - f0, DEP = 2.8, yb = floorY[2] - .45, yt = floorY[4] + .45;
    // the lobby, floors 1 and 2: a tall glass wall behind sloping concrete columns
    bx(fm, vS - .2, .15, fw, .3, yb - .15, Llob, Lconc);
    for (var c = 0; c < 6; c++) { var uc = f0 + 2 + c * (fw - 4) / 5, A = P(uc, vS - DEP + .5), B = P(uc + 1.8, vS - DEP + 1.2);
      R.member([A[0], A[1], 0], [B[0], B[1], yb], .8, .8, Lconc, true); }
    // the frame: bottom and top slabs, two end walls, three deep fins, glass behind, lit warm (the atrium and its staircase)
    bx(fm, vS - DEP / 2, yb, fw + .8, DEP, .6, Lconc, Lconc);
    bx(fm, vS - DEP / 2, yt - .6, fw + .8, DEP, .6, Lconc, R.L.roof(.45));
    [f0, f1].forEach(function (u) { bx(u, vS - DEP / 2, yb, .8, DEP, yt - yb, Lconc, Lconc); });
    [-12.5, -1, 10.5].forEach(function (u) { bx(u, vS - DEP / 2 + .1, yb + .6, .5, DEP - .2, yt - yb - 1.2, Lconc, Lconc); });
    bx(fm, vS - .25, yb + .6, fw, .3, yt - yb - 1.2, Latr, Lconc);
    for (var k = 1; k < 4; k++) bx(fm, vS - .5, yb + .6 + k * (yt - yb - 1.2) / 4, fw, .12, .14, Lband, Lband);   // horizontal mullions
    R.glow(P(fm, vS - 8)[0], P(fm, vS - 8)[1], .3, 22, 9, a0, '#ffdcb0', .28);
    // the top floor on the south face: a band of glass under the slab
    bx(-1.5, vS - .2, floorY[4] + .5, 51, .3, TOP - floorY[4] - .7, Lrib, Lconc);

    /* ================= the roof slab, overhanging all round, and the grey penthouse with the name ================= */
    var ovS = 3.5, ovE = 3.5, ovN = 3.5, ovW = 6;
    var su0 = uW - ovW, su1 = uE + ovE, sv0 = vS - ovS, sv1 = vN + ovN;
    bx((su0 + su1) / 2, (sv0 + sv1) / 2, TOP, su1 - su0, sv1 - sv0, .8, Lconc, Lroof);
    // a soft light along the underside of its south and west edges (the photograph at dusk)
    bx((su0 + su1) / 2, sv0 + .5, TOP - .08, su1 - su0 - 1, .4, .06, R.L.light('#f2e2ff', .55));
    bx(su0 + .5, (sv0 + sv1) / 2, TOP - .08, .4, sv1 - sv0 - 1, .06, R.L.light('#f2e2ff', .55));
    var PU0 = -33, PU1 = uE - .8, PV0 = vS + 4.2, PV1 = vN - 3.2, PH = 28.0;
    R.prism(K.rect(P((PU0 + PU1) / 2, (PV0 + PV1) / 2)[0], P((PU0 + PU1) / 2, (PV0 + PV1) / 2)[1], PU1 - PU0, PV1 - PV0, a0), TOP + .8, PH, Lpent, { parapet: 0, roof: R.L.roof(.3) });
    // KERKORIAN / SCHOOL OF MEDICINE, white lit letters, on the penthouse's east end (the photograph)
    var sc = P(PU1 + .12, (PV0 + PV1) / 2 + .5);
    R.sign(sc[0], sc[1], TOP + 1.65, 21, 1.75, a0 + PI / 2, { name: 'KERKORIAN', style: 'letters', color: '#f4f8ff', k: 1.6 });
    R.sign(sc[0], sc[1], TOP + .9, 13, .62, a0 + PI / 2, { name: 'SCHOOL OF MEDICINE', style: 'letters', color: '#f4f8ff', k: 1.4 });
    var mast = P(PU1 - 6, PV1 - 3); R.member([mast[0], mast[1], PH], [mast[0], mast[1], PH + 4.5], .12, .12, R.L.paint('#8a8e92', .02), false);

    /* ================= the patio to the south: curving paths, gravel beds, a lawn, trees and lamps ================= */
    var pv0 = vS - 4, pv1 = -61;   // from the building to the parking aisles OpenStreetMap maps south
    var PAT = [P(-58, pv0), P(-58, pv1), P(52, pv1), P(52, pv0)];   // counter-clockwise
    R.pad(PAT, { color: '#b1a183', feather: 5, alpha: .55 });
    R.paving([P(uW - 4, vS - .1), P(uW - 4, vS - 4.5), P(uE + 2, vS - 4.5), P(uE + 2, vS - .1)], { color: '#bdb7ac', size: .9, band: 6, kerb: false });
    var Lpath = R.L.paving('#c6c0b4', .8);
    function path(u0, v0, u1, v1, amp, ph) { var pts = []; for (var i = 0; i <= 14; i++) { var t = i / 14, u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * t + amp * Math.sin(PI * (t * 1.6 + ph)); pts.push(P(u, v)); } R.ribbon(pts, 3.0, .07, Lpath); }
    path(-56, -30, 50, -27, 4.5, .1);
    path(-40, -58, 46, -40, 5.5, .6);
    path(-12, vS - 4.5, 8, -60, 6, .3);
    path(30, vS - 4.5, 44, -60, 4, .8);
    R.grass([P(4, -46), P(10, -59), P(34, -55), P(30, -44)], [], .05);
    [[-50, -40], [-36, -48], [-30, -33], [-18, -52], [-4, -38], [14, -34], [24, -51], [38, -30], [46, -48], [-46, -55]].forEach(function (q) { var p = P(q[0], q[1]); R.tree(p[0], p[1], { h: 5 + 2.5 * R.rand() }); });
    var Lpole = R.L.paint('#5c6064', .02), Llamp = R.L.light('#ffe6c4', 1.6);
    [[-50, -27], [-30, -31], [-10, -26], [12, -30], [34, -27], [-28, -46], [-6, -50], [18, -44], [40, -42], [-44, -58]].forEach(function (q) { var p = P(q[0], q[1]);
      R.member([p[0], p[1], 0], [p[0], p[1], 4.2], .14, .14, Lpole, false); R.box(p[0], p[1], 4.2, .5, .5, .25, a0, Llamp, Llamp); R.glow(p[0], p[1], .3, 5, 5, 0, '#ffd9a8', .22); });
    // the broad steps down from the patio at its east end (the photograph)
    for (var s = 0; s < 4; s++) bx(44 - s * .1, vS - 6 - s * 1.2, 0, 7, 1.2, .9 - s * .22, Lconc, R.L.paving('#bdb7ac', .6));

    var r = R.finish();
    r.masks = [ K.offset([[-38.35, 17.95], [-38.25, -17.55], [38.05, -18.55], [38.55, 18.15]], -1) ];   // OSM way 1236081367, 1 m out
    if (/[?&]lmstatsF=1/.test(location.search)) console.log('LMSTATS L-kerkorian-medicine tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
