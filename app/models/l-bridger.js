/* Landmark: the Bridger Building, 225 East Bridger Avenue at 3rd Street, with 310 South 3rd Street at its foot. Clark County offices.
   Not a project: no dot, no card. Sources and every figure: models/notes-bridger.md (2026-12-23).
   - Outlines: OpenStreetMap ways 207212836 (the building) and 226508878 (310 South 3rd Street).
   - Look and heights: four Wikimedia Commons photographs (three of March 2022), all four sides of the slab; every pier, window, joint and slot counted and
     measured on them. The big name on the 3rd Street end is only in the older photograph and gone in those of 2022: it is not drawn.
   Drawn in the building's own grid: u along Bridger Avenue toward 3rd Street, v toward Bridger Avenue, 0,0 at the inner corner where 310 begins. */
(function () {
'use strict';
VDMModels.define('L-bridger', {
  name: 'Bridger Building',
  category: 'Non-Tourism',
  lng: -115.144951, lat: 36.167779,
  clear: 8, rot: -27.883,
  note: 'Outlines: OpenStreetMap ways 207212836 and 226508878 (saved 2026-12-22). Look: four Wikimedia Commons photographs, all four sides. Height 38.5 m, ' +
    'measured on them; no height is published in the files we hold. ASSUMED: all roofs but the grey metal screen, the mast and the two tan units on 310, ' +
    'and the alley side of 310 South 3rd Street, which no picture shows.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#c9c5bb', glass: '#1d4a63', coat: .25, light: '#ffe2ae' } });
    function g(u, v) { return [u - 21.46, v - 18.27]; }
    var W = 42.9, V = 36.58, S0 = -12.03, SV = -.54, ZP = 11.29, ZB = 4.32;               // the base
    var A = .27, B = 42.65, C = 13.49, D = 33.98, Z0 = 12.73, ZT = 38.48, F = 3.92, i, j, k, y, s;   // the slab
    function pt(hex, q) { return R.L.paint(hex, q == null ? .02 : q); }
    /* all sides but the alley end stand in the map's blue shade: their colours (TURQS, CREAMS, the blinds) carry less blue, so that they come out as photographed; the uprights on Bridger Avenue catch the low sun and stay neutral */
    var TURQS = pt('#aac5ae'), CREAMS = pt('#d6c8a6'), CREAMN = pt('#c6c3bb'), TURQ = pt('#7cbfd0'), TURQ2 = pt('#76b9c9'), TJ = pt('#5f8c8a', .01), RIB = pt('#2f7f83'), CREAM = pt('#cbc5b5'), CREAM2 = pt('#a8a295'), SOFF = pt('#5f5c55'), MET = pt('#a5a5aa'), MET2 = pt('#86868d'), METS = pt('#aba795'), METS2 = pt('#8b8776'), SILL = pt('#cfcfcc'), WHITE = pt('#cbc8c4'), WHITE2 = pt('#bcb9b5'), WJ = pt('#a9a6a3', .01),
      SLOT = pt('#2d2f34', .01), SLIT = pt('#5e5d60', .01), CONC = pt('#8d8a86'), CONC2 = pt('#a09d98'), SLATE = pt('#2b2d31'), SLATEJ = pt('#3b3d42', .01), DARK = pt('#17181a', .01), GREY = pt('#5a5b5e'), GREY2 = pt('#48494c'), TAN = pt('#b39a76'), YEL = pt('#b8983c'), ROOF = R.L.concrete(.01, '#a9a69f'), ALU = pt('#a9abad');
    var TEAL = pt('#48827a', .08), TEAL2 = pt('#4d8766', .08), PALE = pt('#95a99b', .08), OCH = pt('#7d6a42', .05);
    function gl(lit, alb, h) { return R.facade('glass', { H: h || 60, lit: lit, albedo: alb, coat: .25, light: '#ffe2ae' }); }
    var NIGHT = [gl(.05, '#1d4f69'), gl(.14, '#1b4a63'), gl(.08, '#20566f')], INK = gl(.05, '#252d36'), BLACKG = gl(.12, '#1c2024'), DOOR = gl(.6, '#39423f');

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(P, Q) { var l = Math.hypot(Q[0] - P[0], Q[1] - P[1]), x = (Q[0] - P[0]) / l, z = (Q[1] - P[1]) / l; return { l: l, at: function (s, o) { return [P[0] + x * s + z * (o || 0), P[1] + z * s - x * (o || 0)]; } }; }
    function fc(a, b) { return face(g(a[0], a[1]), g(b[0], b[1])); }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 < s0) return; if (s1 - s0 < .06) { s0 = (s0 + s1) / 2 - .03; s1 = s0 + .06; } if (y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0, s0, true); }
    var VG = 7.45, run = 0;
    function pane(f, s0, s1, o, y0, y1, L) { run += 1; R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - VG, .12 + 4.5 * (Math.floor(run / 3) % 97) + 1.5 * (run % 3), true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function hole(f, s0, s1, d, y0, y1, L, back) { flat(f, s0, s1, -d, y0, y1, back || DARK); side(f, s0, -d, 0, y0, y1, L); side(f, s1, -d, 0, y0, y1, L, true); lid(f, s0, s1, -d, 0, y0, L); lid(f, s0, s1, -d, 0, y1, L, true); }
    function boxAt(u0, u1, v0, v1, z0, h, L, T) { var c = g((u0 + u1) / 2, (v0 + v1) / 2); R.box(c[0], c[1], z0, u1 - u0, v1 - v0, h, 0, L, T || L); }
    function ringOf(a) { return K.orient(a.map(function (p) { return g(p[0], p[1]); }), true); }

    /* ================= the slab: six floors ================= */
    var SF = fc([A, C], [B, C]), EF = fc([B, C], [B, D]), NF = fc([B, D], [A, D]), WF = fc([A, D], [A, C]), L0 = B - A, RD = .3;
    /* the two long sides: a turquoise panel at each end, 18 bays between them: a cream upright, then a column of six windows between ribbed metal.
       see(bay from the alley end, row from the top) gives the window */
    function longSide(f, mirror, see) {
      var a = 2.62, b = L0 - 2.65, TQ = TURQS, CR = mirror ? CREAMN : CREAMS; if (mirror) { a = 2.65; b = L0 - 2.62; }
      flat(f, a, b, -RD, Z0, ZT, mirror ? MET : METS); var w = 1.07, st = (b - a - w) / 17;
      [[0, a], [b, L0]].forEach(function (q) { flat(f, q[0], q[1], 0, Z0, ZT + .06, TQ); lid(f, q[0], q[1], -.4, 0, ZT + .06, TQ); [30.45, 20.5].forEach(function (z) { flat(f, q[0], q[1], .012, z - .025, z + .025, TJ); }); });
      side(f, a, -RD, 0, Z0, ZT + .06, TQ); side(f, b, -RD, 0, Z0, ZT + .06, TQ, true); lid(f, 0, a, -RD, 0, Z0, TQ, true); lid(f, b, L0, -RD, 0, Z0, TQ, true);
      for (var c = 0; c < 18; c++) {
        var s0 = a + st * c, bay = mirror ? 17 - c : c;
        if (c) bar(f, s0 - st + w, s0, -.35, 0, Z0 - .12, ZT + .14, CR, true);
        [.2, .42, .64, .86].forEach(function (q, n) { flat(f, s0 + q * w - (n % 2 ? .05 : .03), s0 + q * w + (n % 2 ? .05 : .03), -RD + .012, Z0, ZT, n % 2 ? (mirror ? MET2 : METS2) : mirror ? WHITE2 : SILL); });
        for (var r = 0; r < 6; r++) { var z1 = 36.12 - F * r, z0 = z1 - 1.86, L = see(bay, r); (L === TEAL || L === TEAL2 || L === PALE || L === OCH ? flat : pane)(f, s0, s0 + w, -RD + .03, z0, z1, L); flat(f, s0, s0 + w, -RD + .045, z0 - .07, z0, SILL); flat(f, s0, s0 + w, -RD + .045, z1, z1 + .05, SILL); }
      }
      [30.45, 20.5].forEach(function (z) { for (var c = 1; c < 18; c++) flat(f, a + st * c - st + w, a + st * c, .012, z - .02, z + .02, CREAM2); });
    }
    /* the side toward Lewis Avenue as photographed on 2022-03-29, bay by bay from the alley end, top row first: t turquoise blinds, g greener, d dark glass, p pale, o boarded.
       The lowest windows of the far bays stand behind 310 South 3rd Street in the picture: given as turquoise */
    var SEEN = ['dttttt', 'tttttt', 'tdtttt', 'tttttt', 'tttttt', 'tttttt', 'tdtttt', 'dtdttt', 'tttgtt', 'ptpdtt', 'tttdtt', 'ttpddt', 'dtottt', 'dtdttt', 'ttddtd', 'ttttdt', 'pppott', 'ttttgt'], KEY = { t: TEAL, g: TEAL2, d: INK, p: PALE, o: OCH };
    longSide(SF, false, function (c, r) { return KEY[SEEN[c].charAt(r)]; });
    longSide(NF, true, function (c, r) { return NIGHT[Math.floor(R.rand() * 3)]; });

    /* the two blank ends: turquoise panels, thin joints; on 3rd Street an open stair slot with ribbed metal fronts, on the alley four dark ribs */
    var HJ = [36.15, 32.24, 28.35, 24.46, 20.53, 16.64], VJ = [14.26, 15.31, 16.52, 17.71, 18.97, 20.19, 21.38, 22.59, 24.97, 26.16, 27.35, 28.59, 29.78, 31, 32.19, 33.4];
    function sE(v) { return v - C; } function sW(v) { return D - v; }
    var sl0 = sE(23.18), sl1 = sE(24.39);
    [[0, sl0], [sl1, EF.l]].forEach(function (q) { flat(EF, q[0], q[1], 0, Z0, ZT, TURQS); HJ.forEach(function (z) { flat(EF, q[0], q[1], .012, z - .03, z + .03, TJ); }); bar(EF, q[0], q[1], -.35, .04, ZT - .05, ZT + .1, TURQS); });
    flat(EF, sl0, sl1, -1.8, Z0, ZT, DARK); side(EF, sl0, -1.8, 0, Z0, ZT, GREY); side(EF, sl1, -1.8, 0, Z0, ZT, GREY, true); lid(EF, sl0, sl1, -1.8, 0, Z0, CREAM2, true);
    for (i = 0; i < 7; i++) { var t = [38.14, 34.13, 30.25, 26.39, 22.49, 18.63, 14.74][i], q = [35.45, 31.66, 27.79, 23.95, 20.16, 16.35, 12.84][i]; bar(EF, sl0, sl1, -.25, -.1, q, t, MET, true); for (s = sl0 + .1; s < sl1; s += .2) flat(EF, s, s + .07, -.09, q, t, SILL); lid(EF, sl0, sl1, -1.8, -.1, q - .02, GREY2); lid(EF, sl0, sl1, -1.8, -.1, q - .14, DARK, true); flat(EF, sl0, sl1, -.1, q - .14, q, CREAM2); }
    flat(WF, 0, WF.l, 0, Z0, ZT, TURQ); HJ.forEach(function (z) { flat(WF, 0, sW(24.25), .012, z - .03, z + .03, TJ); flat(WF, sW(23.1), WF.l, .012, z - .03, z + .03, TJ); }); bar(WF, 0, WF.l, -.35, .04, ZT - .05, ZT + .1, TURQ2);
    VJ.forEach(function (v) { flat(EF, sE(v) - .022, sE(v) + .022, .014, Z0, ZT - .05, TJ); flat(WF, sW(v) - .022, sW(v) + .022, .014, Z0, ZT - .05, TJ); });
    [24.17, 23.86, 23.55, 23.24].forEach(function (v) { flat(WF, sW(v) - .085, sW(v) + .085, .03, Z0 + .1, 38.1, RIB); });

    /* the open storey between slab and base: pale walls at the ends, dark behind the long sides */
    var under = ringOf([[A, C], [B, C], [B, D], [A, D]]); R.cap(under, [], Z0, SOFF, true);
    var zr = 10.55, UN = fc([B - 2, D - 1.7], [A + 1.2, D - 1.7]), US = fc([A + .5, C + .5], [B - .5, C + .5]), UE = fc([B - .35, C], [B - .35, D]), UW = fc([A + .35, D], [A + .35, C]);
    flat(UN, 0, UN.l, 0, zr, Z0, DARK); flat(US, 0, US.l, 0, zr, Z0, WHITE2); flat(UE, 0, sl0 - .1, 0, zr, Z0, WHITE); flat(UE, sl0 - .1, sE(24.45), -.8, zr, Z0, DARK); bar(UE, sE(24.45), sE(24.75), -.8, 0, zr, Z0, WHITE); flat(UE, sE(24.75), sE(27), -1.5, zr, Z0, DARK); flat(UE, sE(27), sE(33.3), -.8, zr, Z0, WHITE2); bar(UE, sE(33.3), UE.l, -.8, 0, zr, Z0, WHITE);
    flat(UW, 0, UW.l, -.25, zr, Z0, WHITE); [[33.4, 33.95], [20, 26.7], [13.5, 13.95]].forEach(function (q) { bar(UW, sW(q[1]), sW(q[0]), -.25, 0, zr, Z0, WHITE); });
    for (i = 0; i < 8; i++) boxAt(4.2 + 4.9 * i - .2, 4.2 + 4.9 * i + .2, D - 1.7, D - .5, zr, Z0 - zr, CREAM2);          // the stubs that carry the slab, seen on Bridger Avenue

    /* ================= the base: a white screen with dark slots over black glass and slate ================= */
    var PN = fc([W, V], [0, V]), PE = fc([W, SV], [W, V]), PW = fc([0, V], [0, SV]), BK = .3;
    function sN(u) { return W - u; } function sP(v) { return v - SV; }
    function screen(f, s0, n, st) { flat(f, 0, f.l, 0, ZB, ZP, WHITE); for (var z = ZB + .62; z < ZP - .2; z += .62) flat(f, 0, f.l, .008, z - .012, z + .012, WJ); for (var q = 0; q < n; q++) { var x = s0 + q * st; flat(f, x - .055, x + .055, .02, ZB, ZP - .02, SLIT); flat(f, x + .055, x + .1, .02, ZB, ZP - .02, WHITE2); } lid(f, 0, f.l, -BK, 0, ZB, DARK, true); }
    screen(PN, sN(40.15), 36, 1.065); screen(PE, sP(2.39), 31, 1.033);
    flat(PW, 0, PW.l, 0, 0, ZP, WHITE); for (y = 5; y < 11; y += .62) flat(PW, 0, PW.l, .008, y - .012, y + .012, WJ); bar(PW, 0, PW.l, 0, .07, ZB - .08, ZB + .05, WHITE2, true); [1.05, 2.15, 3.25].forEach(function (z) { flat(PW, .4, PW.l, .01, z - .015, z + .015, WJ); }); for (s = 2.1; s < PW.l; s += 1.95) flat(PW, s - .015, s + .015, .01, 0, ZB - .08, WJ);
    flat(PW, V - 32.6, V - 31.85, .015, 5.96, 6.7, SLOT);
    // the roof of the base behind its parapet, the yellow rail on 3rd Street
    var base = ringOf([[0, SV], [W, SV], [W, V], [0, V]]), inn = K.offset(base, .25); R.cap(inn, [], zr, ROOF); R.walls(inn.slice().reverse(), zr, ZP, WHITE2, 0); [PN, PE, PW].forEach(function (f) { lid(f, 0, f.l, -.25, 0, ZP, WHITE); });
    [ZP + .3, ZP + .55].forEach(function (z) { var a = g(W - .5, SV), b = g(W - .5, C); R.member([a[0], a[1], z], [b[0], b[1], z], .05, .05, YEL); }); for (s = SV; s < C; s += 1.75) boxAt(W - .53, W - .47, s, s + .06, zr, ZP + .55 - zr, YEL);

    /* the ground floor. Bridger Avenue, from the alley: a grille, black glass, slate, the open corner; 3rd Street: slate, then black glass to 310 */
    var GN = fc([W - BK, V - BK], [0, V - BK]), GE = fc([W - BK, S0], [W - BK, V - BK]); function gN(u) { return W - BK - u; } function gE(v) { return v - S0; }
    flat(GN, gN(.6), gN(0), 0, 0, ZB, SLATE); flat(GN, gN(8), gN(.6), -.4, 0, 2.55, DARK); for (y = .25; y < 2.5; y += .28) flat(GN, gN(7.95), gN(.65), -.35, y, y + .03, GREY); for (s = .9; s < 8; s += .3) flat(GN, gN(s) - .015, gN(s) + .015, -.35, .05, 2.5, GREY); lid(GN, gN(8), gN(.6), -.4, 0, 2.55, DARK, true); side(GN, gN(8), -.4, 0, 0, 2.55, SLATE);
    for (i = 0; i < 4; i++) pane(GN, gN(8 - 1.85 * i), gN(8 - 1.85 * (i + 1)), 0, 2.55, ZB, BLACKG); for (i = 0; i < 5; i++) { pane(GN, gN(17.85 - 1.97 * i) + .04, gN(17.85 - 1.97 * (i + 1)) - .04, 0, .15, ZB, BLACKG); } flat(GN, gN(17.85), gN(8), -.02, 0, ZB, DARK);
    flat(GN, gN(35), gN(17.85), 0, 0, ZB, SLATE); [1.45, 2.9].forEach(function (z) { flat(GN, gN(35), gN(17.85), .01, z - .012, z + .012, SLATEJ); }); for (s = 19.6; s < 35; s += 1.75) flat(GN, gN(s) - .012, gN(s) + .012, .01, 0, ZB, SLATEJ);
    var VR = 34, VE = 34; flat(GN, 0, gN(35), 0, 3.65, ZB, SLATE); side(GN, gN(35), -(V - BK - VR), 0, 0, 3.65, SLATE, true); lid(GN, 0, gN(35), -(V - BK - VR), 0, 3.65, SLATE, true);
    var GB = fc([W - BK, VR], [35, VR]); flat(GB, 0, GB.l, 0, 0, 3.65, SLATE); [0, 1, 2].forEach(function (n) { pane(GB, GB.l - 1.27 * (n + 1), GB.l - 1.27 * n, .02, .1, 3.45, DOOR); }); [.05, 1.27, 1.9, 2.54, 3.76].forEach(function (x) { flat(GB, GB.l - x - .05, GB.l - x + .05, .04, 0, 3.5, ALU); }); [.05, 1.75, 2.35, 3.45].forEach(function (z) { flat(GB, GB.l - 3.81, GB.l, .04, z, z + .07, ALU); });
    flat(GE, gE(VE), gE(V - BK), 0, 3.65, ZB, SLATE); flat(GE, gE(24), gE(VE), 0, 0, ZB, SLATE); lid(GE, gE(VE), gE(V - BK), -.3, 0, 3.65, SLATE, true); [1.45, 2.9].forEach(function (z) { flat(GE, gE(24), gE(VE), .01, z - .012, z + .012, SLATEJ); }); for (s = 25.2; s < VE; s += 1.2) flat(GE, gE(s) - .012, gE(s) + .012, .01, 0, ZB, SLATEJ);
    flat(GE, 0, gE(-3.55), -.02, 0, ZB, DARK); flat(GE, gE(-1.1), gE(24.1), -.02, 0, ZB, DARK); for (s = S0; s < 23.9; s += 1.2) { var e = Math.min(24, s + 1.2), m = (s + e) / 2; if (m > -3.2 && m < -1) continue; [[.1, 1.5], [1.5, 2.9], [2.9, ZB]].forEach(function (z) { pane(GE, gE(s) + .02, gE(e) - .02, 0, z[0] + .015, z[1] - .015, BLACKG); }); }
    hole(GE, gE(-3.12), gE(-1.19), 1.6, 0, 2.96, WHITE2, DARK); flat(GE, gE(-3.63), gE(-1.02), .005, 2.96, ZB, DARK); flat(GE, gE(-3.63), gE(-3.12), .005, 0, 2.96, DARK); flat(GE, gE(-1.19), gE(-1.02), .005, 0, 2.96, DARK);

    /* ================= 310 South 3rd Street: two storeys, a grey concrete front, white block on the side ================= */
    var TE = fc([W, S0], [W, SV]), TS = fc([0, S0], [W, S0]), TW = fc([0, SV], [0, S0]), ZS = 10.65;
    flat(TE, 0, TE.l, 0, ZB, ZP, CONC); for (i = 0; i < 11; i++) { s = .97 + .94 * i; flat(TE, s, s + .15, .02, ZB, ZP - .02, CONC2); } lid(TE, 0, TE.l, -BK, 0, ZB, DARK, true); flat(TE, TE.l - .06, TE.l + .04, .025, ZB, ZP, SLOT);
    R.walls([TE.at(TE.l, -.3), TE.at(0, -.3)], ZS - .5, ZP, CONC2, 0, 0, true); lid(TE, 0, TE.l, -.3, 0, ZP, CONC2); side(TE, 0, -.3, 0, ZB, ZP, CONC2, true);
    flat(TS, 0, W - .3, 0, 0, ZS, WHITE); for (y = .4; y < ZS; y += .4) flat(TS, 0, W - .3, .008, y - .012, y + .012, WJ); for (s = .8; s < W - .5; s += .8) flat(TS, s - .012, s + .012, .008, 0, ZS, WJ); flat(TW, 0, TW.l, 0, 0, ZS, WHITE2);
    var ring3 = ringOf([[0, S0], [W - .3, S0], [W - .3, SV], [0, SV]]), in3 = K.offset(ring3, .25); R.cap(in3, [], ZS - .5, ROOF); R.walls(in3.slice().reverse(), ZS - .5, ZS, WHITE2, 0); [TS, TW].forEach(function (f) { lid(f, 0, f === TS ? W - .3 : f.l, -.25, 0, ZS, WHITE2); }); bar(TS, 34.4, 42.3, -.6, -.3, ZS - .3, ZS + .3, TAN);
    [28.7, 30.4, 32.1, 33.8].forEach(function (u) { bar(TS, u, u + .2, 0, .5, 8.7, 9.2, SILL, true); });          // four small lamps on the side wall
    flat(PE, 0, .01, 0, ZS, ZP, WHITE2); var SW = fc([0, SV], [W, SV]); flat(SW, 0, W, 0, ZS - .5, ZP, WHITE2); lid(SW, 0, W, -.25, 0, ZP, WHITE);
    boxAt(19.9, 22.8, -9, -6.6, ZS - .5, 3.6, TAN); boxAt(22.9, 25.5, -8.7, -6.6, ZS - .5, 3, TAN);                                  // two tan units, their depth on the roof is judged

    /* ================= the roof: the grey ribbed screen over 3rd Street and the mast; small units assumed ================= */
    var ring = ringOf([[A, C], [B, C], [B, D], [A, D]]), in2 = K.offset(ring, .4); R.cap(in2, [], ZT - .6, ROOF); R.walls(in2.slice().reverse(), ZT - .6, ZT + .05, CREAM2, 0);
    var SC = fc([B - .1, 24.6], [B - .1, 32.8]); boxAt(B - 4.1, B - .1, 24.6, 32.8, ZT - .6, 39.95 - ZT + .6, GREY, ROOF); for (s = .15; s < SC.l; s += .3) flat(SC, s, s + .1, .015, ZT + .1, 39.95, GREY2); flat(fc([B - 1.1, 24.6], [B - .1, 24.6]), 0, 1, .02, ZT + .1, 39.95, SILL);
    var mp = g(B - .2, 33); R.member([mp[0], mp[1], ZT], [mp[0], mp[1], 47.2], .13, .13, SILL);
    [[12, 24, 3, 2.4, 1.4], [22, 21, 2.4, 2.4, 1.1], [31, 27, 3.2, 2.2, 1.3]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], ZT - .6, q[2], q[3], q[4], 0, ALU, R.L.plant(1)); });

    var r = R.finish();
    r.masks = [K.offset(ringOf([[0, 0], [W, 0], [W, V], [0, V]]), -.2), K.offset(ringOf([[0, S0], [W, S0], [W, 0], [0, 0]]), -.2)];
    if (/[?&]lmstats=(1|bridger)/.test(location.search)) console.log('LMSTATS L-bridger tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
