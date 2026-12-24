/* Landmark: the Desert Living Center of the Springs Preserve, 89107 (now "Desert Conference Center" and "Nature Exchange" on the Preserve's own map): five buildings of rammed earth round a round lattice of rusty steel.
   Sources, cameras, every figure and its error: models/notes-zip-w32-d.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23.
   - After pictures, with three cameras fitted together (pictures for measuring only, not kept in the project): the east end and the north side of the southern building (Nature Exchange) with its wind tower and balcony, the rusty steel
     screen, the round lattice, the curved wall behind it, the stair, and the south-west roof corner of the building north of the plaza.
   - Everything else is shown by no picture we could place: plain rammed earth under plain sloped roofs. No name, no sign.
   - The real upper court lies one full floor above the plaza; our map's land hardly rises there, so it stands on its own walls and a bank (notes, section 4). */
(function () {
'use strict';
VDMModels.define('L-desert-living-center', {
  name: 'Desert Living Center, Springs Preserve',
  category: 'Non-Tourism',
  lng: -115.189584, lat: 36.169978,
  clear: 0, rot: 0, drape: false,
  note: 'The east end and north side of the southern building, the wind tower, the steel screen, the round steel lattice and the curved wall behind it after published pictures, measured by us. ' +
    'All other sides are plain rammed earth and their roofs are assumed: no picture we could place shows them. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#8f7d66', glass: '#222a30', coat: .2, light: '#ffe2b8' } });
    var P = R.L.paint, M = R.M, i, j, k, TAU = Math.PI * 2;
    var EARTH = P('#a08c74', .02), CONC = P('#8d7a6a', .02), CONCD = P('#77675a', .01), TAN = P('#8f7863', .02), TAND = P('#7a6553', .01), COPE = P('#a08f7b', .02), RUST = P('#5b3828', .02), RUSTD = P('#432a20', .01), BLADE = P('#4c3025', .01);
    var ROOF = P('#7d7b74', .02), SEAM = P('#98968e', .02), EDGE = P('#a6a196', .03), SOFF = P('#6f6048', .02), WOOD = P('#7b5a3a', .02), GREEN = P('#4d5a45', .02), DARK = P('#26262a', .01), SHADE = P('#3a322b', .01), GRAY = P('#74736c', .02), CAPR = P('#6f6e68', .01);
    var G1 = P('#33475a', .03), G2 = P('#3b5267', .03), G3 = P('#2a3742', .02), LIT = R.L.light('#ffd49a', .3), LITD = R.L.light('#ffd8a4', .22), PAVE = R.L.paving('#857d73', 1.6), STEP = P('#8d8172', .02), STEPD = P('#6d6256', .01), SAIL = P('#54372b', .02), BANK = P('#75675a', .01), RAIL = P('#5a4034', .02);
    var MESH = R.L.mesh('#7a4c33', .42, .09), WIRE = R.L.mesh('#6b4a3a', .6, .1);

    /* ---- places ---- meters from a zero point 34.5 m east and 135.6 m north of this model's own point; heights count from the map's valley zero, Z0 lifts them to the model's point.
       A(e, n): the southern building's frame, e along its length to the east, n to the north, from the north-east corner of its outline. */
    var OX = -34.5, OY = -135.6, Z0 = -.1, CS = Math.cos(.2199), SN = Math.sin(.2199);
    function A(e, n) { return [-36.1 + e * CS - n * SN - OX, -177.7 + e * SN + n * CS - OY]; }
    function W(p) { return [p[0] - OX, p[1] - OY]; }
    // the land as read at the corners of the map's own outlines, evened out between them (good to about .2 m)
    var LAND = [[-41.7, -181, -1], [-64.6, -186.2, -1.3], [-60.3, -205.2, -1.5], [-37.4, -200.1, -1.5], [-32.3, -194.7, -1.3], [-36.1, -177.7, -.95], [-68.5, -111.9, .8], [-105.5, -121.3, 1.8], [-99.6, -144.2, 1.4], [-62.6, -134.8, .4], [.7, -112.9, 0], [-27.3, -120.1, .2], [-22.9, -137.2, 0], [5.1, -130, -.1], [-18.7, -131.5, 0], [-34.5, -135.6, 0], [-30.6, -150.7, -.2], [-14.8, -146.6, -.2], [-55.6, -114, .5], [-51.2, -131.7, .2], [-40.8, -129.2, .1], [-45.3, -111.4, .4], [9.2, -125.1, 0], [-41.6, -108.3, .3], [-88, -161, .7], [-78, -181, -.3], [-60.4, -173, -.8]];
    function land(p) { var s = 0, w = 0, q; for (q = 0; q < LAND.length; q++) { var dx = p[0] + OX - LAND[q][0], dy = p[1] + OY - LAND[q][1], g = 1 / (dx * dx + dy * dy + 9); g *= g; s += g * LAND[q][2]; w += g; } return s / w; }
    function V(p, z) { return [p[0], p[1], z + Z0]; }
    function poly(pts, L, o) { R.facePoly(pts.map(function (q) { return [[q[0], q[1]], q[2] + Z0]; }), L, o); }
    function cap(r, z, L, down) { if (down) R.cap(r, [], z + Z0, L, true); else R.cap(r, [], z + Z0, L); }
    function walls(r, z0, z1, L, open) { R.walls(r, z0 + Z0, z1 + Z0, L, z0 + Z0, 0, open); }
    function block(r, z0, z1, L, top) { r = K.orient(r, true); walls(r, z0, z1, L); cap(r, z1, top || L); }
    function bar(a, b, w, h, L) { R.member([a[0], a[1], a[2] + Z0], [b[0], b[1], b[2] + Z0], w, h || w, L); }
    function box(e0, e1, n0, n1) { return [A(e0, n0), A(e1, n0), A(e1, n1), A(e0, n1)]; }

    /* ---- rammed earth ---- one lift upon the other, 18 to 42 cm, each a little lighter or redder than the next, dark at its foot and pale at its crown, its bed never quite level: soft bands, not stripes */
    function hash(a, b) { var s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }
    function bed(q, t) { return .035 * Math.sin(t * (.5 + .4 * hash(q, 21)) + 6.3 * hash(q, 22)) + .02 * Math.sin(t * (1.3 + hash(q, 23)) + 6.3 * hash(q, 24)); }
    var BEDS = [], z = -7.2; for (i = 0; i < 80; i++) { BEDS.push(z); z += .18 + .24 * hash(i, 3); }
    function shadeOf(L, f, red) { return { k: L.k, r: L.r, g: L.g, b: L.b, p1: L.p1, p2: L.p2, p3: L.p3, ar: Math.min(1, L.ar * f * (1 + red)), ag: Math.min(1, L.ag * f), ab: Math.min(1, L.ab * f * (1 - red)) }; }
    /* a wall in the plane through a and b (plan points, the outside on the right hand from a to b). side(z) gives [t0, t1], how far along it reaches at a height; hole [t0, t1, z0, z1] stays open.
       step: how many lifts are drawn as one (far sides), col: about how wide a piece is */
    function earth(a, b, z0, z1, side, o) {
      o = o || {}; var len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, nx = uy, ny = -ux, st = o.step || 1, h = o.hole, zs = [z0, z1].concat(o.at || [], h ? [h[2], h[3]] : []), q, B = o.band;
      for (q = 0; q < BEDS.length; q += st) if (BEDS[q] > z0 && BEDS[q] < z1 && !zs.some(function (e) { return Math.abs(e - BEDS[q]) < .08; })) zs.push(BEDS[q]);
      zs.sort(function (x, y) { return x - y; });
      side = side || function () { return [0, len]; };
      for (q = 0; q + 1 < zs.length; q++) { var za = zs[q], zb = zs[q + 1]; if (zb - za < .005) continue; var mid = (za + zb) / 2, lift = 0; while (lift < BEDS.length - 1 && BEDS[lift + 1] < mid) lift++;
        var sa = side(za + .001), sb = side(zb - .001), smooth = mid < (o.plinth == null ? -99 : o.plinth) || B && mid > B[0] && mid < B[1];
        (h && mid > h[2] && mid < h[3] ? [[0, h[0]], [h[1], 1]] : [[0, 1]]).forEach(function (part, pi) {
          var lo = [part[0] === 0 ? sa[0] : part[0], part[1] === 1 ? sa[1] : part[1]], hi = [part[0] === 0 ? sb[0] : part[0], part[1] === 1 ? sb[1] : part[1]];
          var wd = Math.max(lo[1] - lo[0], hi[1] - hi[0]), cw = o.col || 3.4, g0 = Math.max(lo[0], hi[0]) + .35, g1 = Math.min(lo[1], hi[1]) - .35, G = [null], c; for (c = Math.ceil(g0 / cw); c * cw <= g1; c++) G.push(c * cw); G.push(null); var n = G.length - 1;
          if (wd < .02) return;
          var tn = .965 + .07 * hash(lift, 7), rd = .025 * (hash(lift, 11) - .4), prev = null, calm = o.calm == null ? 99 : o.calm, ba = za > calm ? -1 : BEDS.indexOf(za), bb = zb > calm ? -1 : BEDS.indexOf(zb);
          for (c = 0; c <= n; c++) { var ta = c === 0 ? lo[0] : c === n ? lo[1] : G[c], tb = c === 0 ? hi[0] : c === n ? hi[1] : G[c], gl = Math.round(ta / 3);
            // the bed line dies out toward the ends of the wall and is level (calm) under a sloping top, so that corners and slopes stay closed
            var wa = ba < 0 || c === 0 || c === n ? 0 : bed(ba, ta) * Math.min(1, (ta - lo[0]) / 1.5, (lo[1] - ta) / 1.5), wb = bb < 0 || c === 0 || c === n ? 0 : bed(bb, tb) * Math.min(1, (tb - hi[0]) / 1.5, (hi[1] - tb) / 1.5);
            var v = .045 * (hash(lift + 5, gl) - .5), LA = smooth ? shadeOf(B && mid > B[0] ? EARTH : CONC, B && mid > B[0] ? 1.05 : 1 + v * .5, 0) : shadeOf(EARTH, tn + v - .03, rd), LB = smooth ? LA : shadeOf(EARTH, tn + v + .02, rd);
            var pa = [a[0] + ux * ta, a[1] + uy * ta], pb = [a[0] + ux * tb, a[1] + uy * tb], i0 = M.v(pa[0], za + wa + Z0, pa[1], nx, 0, -ny, ta, za, LA), i1 = M.v(pb[0], zb + wb + Z0, pb[1], nx, 0, -ny, tb, zb, LB);
            if (prev) M.quad(prev[0], i0, i1, prev[1], nx, 0, -ny); prev = [i0, i1]; }
        }); }
    }
    // a wall seen only from afar: from a to b, down into the land, its top following the function top(p)
    function plain(a, b, top, o) { var len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < .3) return; var za = top(a), zb = top(b), lo = Math.min(land(a), land(b)) - 1, hi = Math.max(za, zb);
      earth(a, b, lo, hi, function (h) { var m = Math.min(za, zb); if (h <= m || Math.abs(za - zb) < .02) return [0, len]; var t = len * (h - za) / (zb - za); return za < zb ? [Math.min(len, Math.max(0, t)), len] : [0, Math.max(0, Math.min(len, t))]; }, Object.assign({ step: 2, col: 7, at: [Math.min(za, zb)], calm: Math.min(za, zb) }, o || {})); }

    /* ---- roofs ---- a flat sheet over the ring r, its height by f(p); pale edge, wood-colored underside, standing seams along dir every sp meters */
    function sheet(r, f, th, seams) {
      r = K.orient(r, true); var tp = r.map(function (p) { return [p[0], p[1], f(p)]; });
      R.asRoof(function () { poly(tp, ROOF); if (seams) seams.forEach(function (s) { var d = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]), x = -(s[1][1] - s[0][1]) / d * .05, y = (s[1][0] - s[0][0]) / d * .05; poly([[s[0][0] - x, s[0][1] - y, f(s[0]) + .06], [s[1][0] - x, s[1][1] - y, f(s[1]) + .06], [s[1][0] + x, s[1][1] + y, f(s[1]) + .06], [s[0][0] + x, s[0][1] + y, f(s[0]) + .06]], SEAM); }); });
      poly(tp.map(function (p) { return [p[0], p[1], p[2] - th]; }), SOFF, { down: true });
      for (var q = 0; q < tp.length; q++) { var a = tp[q], b = tp[(q + 1) % tp.length]; poly([[a[0], a[1], a[2] - th], [b[0], b[1], b[2] - th], b, a], EDGE, { toward: [b[1] - a[1], a[0] - b[0], 0] }); }
    }

    /* 1. THE SOUTHERN BUILDING (Nature Exchange) */
    var RN = function (n) { return 10.19 + .28 * n; }, RS = function (n) { return 7.95 - .162 * (n + 12.6); };
    function nOf(p) { return -(p[0] + OX + 36.1) * SN + (p[1] + OY + 177.7) * CS; }
    var sn = [], ss = []; for (i = 0; i < 26; i++) sn.push([A(-2.3 - i * 1.04, -11.2), A(-2.3 - i * 1.04, 0)]); for (i = 0; i < 12; i++) ss.push([A(-6.3 - i * 2.05, -21.9), A(-6.3 - i * 2.05, -11.4)]);
    sheet([A(-1.75, 0), A(-28.6, 0), A(-28.6, -11.3), A(-3.1, -11.3), A(-3.1, -9.8), A(-1.75, -9.8)], function (p) { return RN(nOf(p)); }, .34, sn);
    sheet([A(-5.5, -11.3), A(-29.9, -11.3), A(-29.9, -22.1), A(-5.5, -22.1)], function (p) { return RS(nOf(p)); }, .3, ss);
    walls([A(-5.5, -11.3), A(-29.9, -11.3)], 6.6, RS(-11.3) - .3, CAPR, true);
    // the teeth along the high eave: the ribs of the roof sheet stand out over the edge
    for (i = 0; i < 34; i++) { var te = -1.95 - i * .78; poly([V2(te, .02, 9.95), V2(te - .34, .02, 9.95), V2(te - .3, .02, 10.33), V2(te - .04, .02, 10.33)], SEAM, { toward: [-SN, CS, 0] }); }
    function V2(e, n, h) { var p = A(e, n); return [p[0], p[1], h]; }
    // south block: plain rammed earth, a dark gap under the roof as the east end shows it
    var TS = function (p) { return Math.min(8.3, RS(nOf(p)) - .75); }, IN = box(-29.2, -6.35, -20.9, -11.4);
    plain(A(-6, -21.6), A(-6, -13), TS, { step: 1, col: 4 }); plain(A(-29.6, -21.6), A(-6, -21.6), TS); plain(A(-29.6, -11.3), A(-29.6, -21.6), TS);
    for (i = 0; i < 4; i++) if (i !== 2) { var g0 = IN[i], g1 = IN[(i + 1) % 4]; poly([[g0[0], g0[1], 6.6], [g1[0], g1[1], 6.6], [g1[0], g1[1], RS(nOf(g1)) - .28], [g0[0], g0[1], RS(nOf(g0)) - .28]], DARK, { toward: [g1[1] - g0[1], g0[0] - g1[0], 0] }); }
    // the west end of the north part, and the small block on the south side: plain
    plain(A(-28.2, -1), A(-28.2, -11.3), function (p) { return RN(nOf(p)) - .8; }); poly([V2(-27.9, -1, 6.4), V2(-27.9, -11.3, 5.6), V2(-27.9, -11.3, 6.75), V2(-27.9, -1, 9.6)], DARK, { toward: [-CS, -SN, 0] });
    (function () { var b = box(-19.3, -12.3, -25.7, -21.5), t = function () { return 5.4; }; plain(b[0], b[1], t); plain(b[1], b[2], t); plain(b[3], b[0], t); R.asRoof(function () { cap(b, 5.35, ROOF); }); })();

    // the east pier under the high corner of the roof: earth in front, the second wall behind it leaning back
    var PT = function (p) { return 8.94 + .3 * (nOf(p) + .66); };
    plain(A(-2.4, -9.9), A(-2.4, -.66), PT, { step: 1, col: 3, plinth: .2, band: [3.5, 4.1] }); earth(A(-2.4, -.66), A(-3.16, -.66), -2, 8.94, null, { plinth: .2, band: [3.5, 4.1] });
    earth(A(-3.16, -.7), A(-6.9, -.7), -2, 7.97, function (h) { return [0, 2.55 + (7.97 - h) * .113]; }, { plinth: .2, band: [3.5, 4.1], col: 2 });
    poly([V2(-2.4, -.66, 8.94), V2(-3.16, -.66, 8.94), V2(-3.16, -9.9, 6.17), V2(-2.4, -9.9, 6.17)], COPE); poly([V2(-3.16, -.7, 7.97), V2(-5.7, -.7, 7.97), V2(-5.7, -1.4, 7.97), V2(-3.16, -1.4, 7.97)], COPE);
    poly([V2(-2.8, -9.8, 6), V2(-2.8, -1.2, 8), V2(-2.8, -1.2, 9.6), V2(-2.8, -9.8, 7.2)], SHADE, { toward: [CS, SN, 0] });
    // the north side: glass between green steel posts, a beam of wood between the floors, timber brackets under the eave
    var NY = -1.4, FN = [A(-5.7, NY), A(-27.6, NY)], posts = [-5.2, -10.5, -15.8, -21.1, -26.4];
    function north(e0, e1, z0, z1, n, L) { poly([V2(e0, n, z0), V2(e1, n, z0), V2(e1, n, z1), V2(e0, n, z1)], L, { toward: [-SN, CS, 0] }); }
    north(-5.7, -28.2, -2, 9.4, NY - .1, G3); north(-3.2, -5.7, 7.9, 9.5, NY, SHADE);
    north(-5.8, -28.2, 3.35, 4.1, NY + .06, WOOD); north(-5.8, -28.2, 8.55, 9.45, NY + .06, WOOD);
    for (i = 0; i < 4; i++) { var e0 = posts[i], e1 = posts[i + 1]; for (j = 0; j < 4; j++) { var x0 = e0 - .1 - (e0 - e1 - .2) * j / 4, x1 = e0 - .1 - (e0 - e1 - .2) * (j + 1) / 4, q = (i * 5 + j * 3) % 7;
        if (i) { north(x0, x1, 4.1, 5.9, NY, q === 1 ? LITD : q % 2 ? G1 : G2); north(x0, x1, 5.9, 7.3, NY, q % 3 ? G2 : G1); north(x0, x1, 7.3, 8.55, NY, G1); bar(V2(x1, NY + .06, 4.1), V2(x1, NY + .06, 8.55), .09, .06, GREEN); }
        north(x0, x1, -.6, 2.1, NY, q < 2 ? LIT : G3); north(x0, x1, 2.1, 3.35, NY, q === 3 ? LITD : G3); bar(V2(x1, NY + .06, -1.4), V2(x1, NY + .06, 3.35), .09, .06, GREEN); }
      if (i) [5.9, 7.3].forEach(function (h) { bar(V2(e0, NY + .06, h), V2(e1, NY + .06, h), .06, .09, GREEN); }); bar(V2(e0, NY + .06, 2.1), V2(e1, NY + .06, 2.1), .06, .09, GREEN); }
    // the first bay of the upper floor is an open balcony room
    north(-5.8, -10.5, 4.1, 8.55, NY + .02, DARK); north(-7, -8.2, 6.9, 7.1, NY + .05, LITD); north(-6, -10.4, 3.95, 4.95, NY + .3, WIRE); bar(V2(-6, NY + .3, 4.98), V2(-10.4, NY + .3, 4.98), .07, .07, RAIL);
    posts.forEach(function (e) { bar(V2(e, NY + .45, -2), V2(e, NY + .45, 9.2), .26, .26, GREEN); bar(V2(e, NY + .2, 9.15), V2(e, -.12, 9.72), .24, .42, WOOD); });
    // the glass porch at the foot
    (function () { var b = box(-9.9, -4.7, NY, .5); walls([b[1], b[2], b[3], b[0]], -2, 1.95, G3, true); cap(b, 1.98, GRAY); [-4.7, -6, -7.3, -8.6, -9.9].forEach(function (e) { bar(V2(e, .55, -1.6), V2(e, .55, 2), .1, .1, GREEN); }); bar(V2(-4.7, .55, 1.95), V2(-9.9, .55, 1.95), .1, .14, GREEN); bar(V2(-4.7, .55, .9), V2(-9.9, .55, .9), .07, .08, GREEN); north(-6.1, -7.2, -.9, .85, .52, LIT); })();

    // the east wall with the balcony: it rises to a blunt peak beside the tower, falls to the north, and its north end leans
    var EE = -.38, EB = -1.28, S0 = -14.6;
    var LEFT = [[-2.4, -14.6], [4.75, -14.6], [5.1, -13.2], [7, -9.9], [7.5, -9.5], [8.06, -8.5], [8.37, -7.1]], RIGHT = [[-2.4, 2.35], [.2, 2.15], [3.25, 1], [4.25, -.5], [5.95, -.7], [7.26, -3.1], [8.37, -7.1]];
    function at(T, h) { for (var q = 0; q + 1 < T.length; q++) if (h <= T[q + 1][0]) return T[q][1] + (T[q + 1][1] - T[q][1]) * Math.max(0, (h - T[q][0]) / (T[q + 1][0] - T[q][0])); return T[T.length - 1][1]; }
    var EA = [4.75, 5.1, 7, 7.5, 8.06, 3.25, 4.25, 5.95, 7.26];
    earth(A(EE, S0), A(EE, 2.35), -2.4, 8.37, function (h) { return [at(LEFT, h) - S0, at(RIGHT, h) - S0]; }, { hole: [S0 * -1 - 6.86, S0 * -1 - 4.37, 3.9, 6.31], at: EA, calm: 5.9, plinth: .2, band: [3.5, 4.1], col: 2.6 });
    earth(A(EB, 2.35), A(EB, S0), -2.4, 8.37, function (h) { return [2.35 - at(RIGHT, h), 2.35 - at(LEFT, h)]; }, { at: EA, step: 3, col: 9 });
    for (i = 0; i + 1 < RIGHT.length; i++) { var r0 = RIGHT[i], r1 = RIGHT[i + 1], steep = i < 4; if (steep) { var zz = r0[0], nn = Math.max(1, Math.round((r1[0] - r0[0]) / .45)); for (j = 0; j < nn; j++) { var h0 = r0[0] + (r1[0] - r0[0]) * j / nn, h1 = r0[0] + (r1[0] - r0[0]) * (j + 1) / nn; poly([V2(EE, at(RIGHT, h0), h0), V2(EB, at(RIGHT, h0), h0), V2(EB, at(RIGHT, h1), h1), V2(EE, at(RIGHT, h1), h1)], h1 < .3 ? CONC : shadeOf(EARTH, .94 + .1 * hash(j, i + 60), 0), { toward: [-SN, CS, .2] }); } }
      else poly([V2(EE, r0[1], r0[0]), V2(EB, r0[1], r0[0]), V2(EB, r1[1], r1[0]), V2(EE, r1[1], r1[0])], COPE); }
    [[1, 2], [3, 4], [4, 5], [5, 6]].forEach(function (q) { var a = LEFT[q[0]], b = LEFT[q[1]]; poly([V2(EE, a[1], a[0]), V2(EB, a[1], a[0]), V2(EB, b[1], b[0]), V2(EE, b[1], b[0])], COPE); });
    walls([A(EB, S0), A(EE, S0)], -2.4, 4.75, CONC, true);
    // the opening and its balcony of rusty steel
    poly([V2(EB + .1, -6.86, 3.9), V2(EB + .1, -4.37, 3.9), V2(EB + .1, -4.37, 6.31), V2(EB + .1, -6.86, 6.31)], DARK, { toward: [CS, SN, 0] });
    poly([V2(EE, -6.86, 3.9), V2(EB, -6.86, 3.9), V2(EB, -6.86, 6.31), V2(EE, -6.86, 6.31)], CONCD, { toward: [-SN, CS, 0] }); poly([V2(EE, -4.37, 3.9), V2(EB, -4.37, 3.9), V2(EB, -4.37, 6.31), V2(EE, -4.37, 6.31)], CONCD, { toward: [SN, -CS, 0] }); poly([V2(EE, -6.86, 6.31), V2(EB, -6.86, 6.31), V2(EB, -4.37, 6.31), V2(EE, -4.37, 6.31)], CONCD, { down: true });
    (function () { var b = K.orient(box(EE, 1.34, -7.54, -3.93), true), c = [[EE, -7.5], [1.3, -7.5], [1.3, -3.97], [EE, -3.97]]; walls(b, 3.55, 3.93, RUST); cap(b, 3.93, CONCD); cap(b, 3.55, RUSTD, true);
      for (i = 0; i < 3; i++) { var a = c[i], d = c[i + 1]; [5.04, 4.72, 4.08].forEach(function (h) { bar(V2(a[0], a[1], h), V2(d[0], d[1], h), .07, h > 5 ? .08 : .05, RUST); }); var n = i === 1 ? 4 : 2; for (j = 0; j <= n; j++) bar(V2(a[0] + (d[0] - a[0]) * j / n, a[1] + (d[1] - a[1]) * j / n, 3.6), V2(a[0] + (d[0] - a[0]) * j / n, a[1] + (d[1] - a[1]) * j / n, 5.06), .1, .07, RUST);
        var pa = A(a[0], a[1]), pd = A(d[0], d[1]); [1, -1].forEach(function (s) { poly([[pa[0], pa[1], 4.1], [pd[0], pd[1], 4.1], [pd[0], pd[1], 4.72], [pa[0], pa[1], 4.72]], WIRE, { toward: [s * (pd[1] - pa[1]), s * (pa[0] - pd[0]), 0] }); }); } })();
    // the rain spout: a rusty beam out of the wall, a chain down from its tip
    bar(V2(EB, -8.75, 8.0), V2(1.55, -8.75, 7.9), .3, .26, RUST); bar(V2(1.2, -8.75, 7.8), V2(1.2, -8.75, -1.3), .07, .07, RUSTD);

    // the wind tower
    (function () { var e0 = -3.1, e1 = -.27, n0 = -12.93, n1 = -9.9, b = K.orient(box(e0, e1, n0, n1), true); walls(b, -2.4, 10.05, CONC); walls(b, 10.05, 12.3, SHADE);
      var hs = 13.5, hn = 12.84; [[e1, 1], [e0, -1]].forEach(function (q) { poly([V2(q[0], n0, 12.25), V2(q[0], n1, 12.25), V2(q[0], n1, hn), V2(q[0], n0, hs)], CONC, { toward: [q[1] * CS, q[1] * SN, 0] }); });
      poly([V2(e0, n0, 12.25), V2(e1, n0, 12.25), V2(e1, n0, hs), V2(e0, n0, hs)], CONC, { toward: [SN, -CS, 0] }); poly([V2(e0, n1, 12.25), V2(e1, n1, 12.25), V2(e1, n1, hn), V2(e0, n1, hn)], CONC, { toward: [-SN, CS, 0] }); R.asRoof(function () { poly([V2(e0, n0, hs), V2(e1, n0, hs), V2(e1, n1, hn), V2(e0, n1, hn)], COPE); });
      // steel louvers on the east and west faces, reaching past the shaft
      [[e1, .92, 1], [e0, -.75, -1]].forEach(function (q) { var x0 = q[0], x1 = q[0] + q[1]; for (i = 0; i < 9; i++) { var h = 10.05 + i * .27; poly([V2(x0, -12.75, h + .17), V2(x0, -8.95, h + .17), V2(x1, -8.95, h), V2(x1, -12.75, h)], BLADE); poly([V2(x0, -12.75, h + .15), V2(x0, -8.95, h + .15), V2(x1, -8.95, h - .02), V2(x1, -12.75, h - .02)], RUSTD, { down: true }); poly([V2(x1, -12.75, h - .06), V2(x1, -8.95, h - .06), V2(x1, -8.95, h + .06), V2(x1, -12.75, h + .06)], RUST, { toward: [q[2] * CS, q[2] * SN, 0] }); }
        [-12.75, -8.95].forEach(function (n, s) { [1, -1].forEach(function (g) { poly([V2(x0, n, 9.98), V2(x1, n, 9.98), V2(x1, n, 12.3), V2(x0, n, 12.3)], RUST, { toward: [-g * SN, g * CS, 0] }); }); }); poly([V2(x0, -12.75, 12.3), V2(x0, -8.95, 12.3), V2(x1, -8.95, 12.3), V2(x1, -12.75, 12.3)], RUST); });
      // north face: a gray frame with a dark window under its own small roof
      north(e1 - .1, e0 + .1, 10.1, 12.3, n1 + .06, GRAY); north(e1 - .5, e0 + .75, 10.3, 11.95, n1 + .1, G3); poly([V2(e1 + .1, n1 - .2, 12.65), V2(e0 - .1, n1 - .2, 12.65), V2(e0 - .1, n1 + .95, 12.35), V2(e1 + .1, n1 + .95, 12.35)], SEAM); poly([V2(e1 + .1, n1 - .2, 12.5), V2(e0 - .1, n1 - .2, 12.5), V2(e0 - .1, n1 + .95, 12.2), V2(e1 + .1, n1 + .95, 12.2)], SOFF, { down: true }); north(e1 + .1, e0 - .1, 12.2, 12.35, n1 + .95, EDGE); })();

    /* 2. THE STEEL SCREEN before the stairs: posts in fours, sheets of pierced rusty steel, open bands between */
    var M1 = [-8.37, 8.03], M2 = [-11.88, 18.97], ML = Math.hypot(M2[0] - M1[0], M2[1] - M1[1]), dm = [(M2[0] - M1[0]) / ML, (M2[1] - M1[1]) / ML], nm = [dm[1], -dm[0]], MD = 3.3;
    function S(s, d) { return A(M1[0] + dm[0] * s - nm[0] * d, M1[1] + dm[1] * s - nm[1] * d); }
    function on(a, b, z0, z1, L, both) { var o = [b[1] - a[1], a[0] - b[0], 0]; poly([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], L, { toward: o }); if (both) poly([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], L, { toward: [-o[0], -o[1], 0] }); }
    var MS = [0, .86, 2, 2.86, 8.58, 9.45, 10.58, 11.49], LV = [1.24, 2.41, 3.62, 4.95, 6.2, 7.4, 8.6];
    MS.forEach(function (s) { [0, .24].forEach(function (d) { bar(S(s, d).concat(-2), S(s, d).concat(8.82), .11, .2, RUST); }); });
    MS.slice(0, 7).forEach(function (s, q) { var a = S(s, 0), b = S(MS[q + 1], 0), open = q === 1 || q === 3 || q === 5; (open ? [[1.24, 2.41], [3.62, 4.95], [6.2, 7.4], [7.4, 8.6]] : [[q % 2 ? 1.24 : -.6, 2.41], [2.41, 4.95], [4.95, 7.4], [7.4, 8.6]]).forEach(function (h) { on(a, b, h[0], h[1], MESH, true); }); });
    LV.forEach(function (h) { bar(S(0, .1).concat(h), S(ML, .1).concat(h), .1, .13, RUST); });
    [[S(ML, 0), S(ML, MD)], [S(0, MD), S(0, 0)]].forEach(function (q) { [[1.24, 2.41], [3.62, 6.2], [6.2, 8.6]].forEach(function (h) { on(q[0], q[1], h[0], h[1], MESH, true); }); [2.41, 4.95, 6.2, 7.4, 8.6].forEach(function (h) { bar(q[0].concat(h), q[1].concat(h), .1, .13, RUST); }); });
    [0, ML].forEach(function (s) { bar(S(s, MD).concat(-2), S(s, MD).concat(8.7), .16, .16, RUST); });
    // behind it: floors, a slanting flight, the dark ground floor and a thin sheet roof
    var MB = [S(.1, .35), S(ML - .1, .35), S(ML - .1, MD), S(.1, MD)];
    [[3.75, CONCD], [1.2, CONCD]].forEach(function (q) { cap(MB, q[0], q[1]); cap(MB, q[0] - .2, SHADE, true); on(MB[0], MB[1], q[0] - .2, q[0], q[1]); });
    [[2.2, -1, 7.8, 1.2], [8.2, 1.2, 3, 3.75], [2.6, 3.8, 8.2, 6.1]].forEach(function (q) { bar(S(q[0], 1.6).concat(q[1]), S(q[2], 1.6).concat(q[3]), 1.2, .22, TAND); });
    R.asRoof(function () { cap([S(-.1, .3), S(ML + .1, .3), S(ML + .1, MD + .3), S(-.1, MD + .3)], 8.56, CAPR); }); cap([S(-.1, .3), S(ML + .1, .3), S(ML + .1, MD + .3), S(-.1, MD + .3)], 8.45, RUSTD, true);

    /* 3. THE CURVED BUILDING and the court on the upper floor */
    var UP = 4, WT = 9, cx = -18.1, cy = 30.2, cr = 11.7, arc = [], t0 = Math.atan2(18.7 - cy, -20.5 - cx), t1 = Math.atan2(34.4 - cy, -28.8 - cx); if (t0 > 0) t0 -= TAU; if (t1 > 0) t1 -= TAU;
    for (i = 0; i <= 14; i++) { var ta = t0 + (t1 - t0) * i / 14; arc.push([cx + cr * Math.cos(ta), cy + cr * Math.sin(ta)]); }
    var five = [[-28.8, 34.4], [-47, 39.5], [-48.1, 27.9], [-45.6, 18.9], [-41.7, 12.2], [-44.5, 8.3], [-40.8, 5], [-30.4, -1.2], [-29.1, 2], [-24.9, 1.1]].map(function (p) { return A(p[0], p[1]); }), curve = arc.map(function (p) { return A(p[0], p[1]); }), ring5 = K.orient(five.concat(curve.slice(0, 14)), true);
    walls(ring5, -2.6, WT, TAN); var in5 = K.offset(ring5, .4); R.asRoof(function () { R.band(ring5, in5, WT + Z0, WT + Z0, COPE); cap(in5, 8.35, ROOF); }); walls(in5.slice().reverse(), 8.35, WT, TAND);
    // openings in the curve that the pictures show, and the dark doors behind the screen
    function onArc(a0, a1, z0, z1, L) { for (var q = 0; q < 2; q++) { var u = a0 + (a1 - a0) * q / 2, v = a0 + (a1 - a0) * (q + 1) / 2, p = A(cx + (cr - .06) * Math.cos(u), cy + (cr - .06) * Math.sin(u)), w = A(cx + (cr - .06) * Math.cos(v), cy + (cr - .06) * Math.sin(v)), c = A(cx, cy); poly([[p[0], p[1], z0], [w[0], w[1], z0], [w[0], w[1], z1], [p[0], p[1], z1]], L, { toward: [c[0] - p[0], c[1] - p[1], 0] }); } }
    var d0 = Math.atan2(21.8 - cy, -26.2 - cx), d1 = Math.atan2(23.6 - cy, -27.8 - cx); onArc(d0, d1, UP, 6.55, DARK); onArc(d0 - .04, d0 - .1, 6.0 - 1.9, 6.2, G3); onArc(Math.atan2(31.6 - cy, -29.7 - cx) - TAU, Math.atan2(33.6 - cy, -29.3 - cx) - TAU, UP, 6.1, DARK);
    // the court: a floor at +4, held by plain walls; the lower terrace before it; a bank on the north side down to our map's land
    var edge = [[-10.2, 21.4], [-9.2, 23], [-8.6, 25.4], [-8.4, 28.4], [-8.6, 31.6], [-9.4, 35], [-10.8, 38]], court = K.orient(arc.map(function (p) { return A(p[0], p[1]); }).concat([[-28.8, 38.6], [-10.8, 38]].map(function (p) { return A(p[0], p[1]); }), edge.slice(0, 6).reverse().map(function (p) { return A(p[0], p[1]); }), [A(-13.9, 21.4), A(-13.9, 19.2), S(ML - .1, MD)]), true);
    cap(court, UP, PAVE);
    cap(K.orient([A(-24.9, 1.1), A(-17.2, 2.2), S(0, MD), S(ML - .1, MD), A(-20.5, 18.7)], true), UP, PAVE);
    walls([A(-24.9, 1.1), A(-17.2, 2.2), S(0, MD)], 3.6, UP, CONCD, true); walls([A(-24.9, 2.2), A(-17.8, 3.2), S(0, MD + .5), S(ML, MD + .5)], -2, 3.6, SHADE, true);
    [[2, 3.2], [4.4, 5.4], [6.6, 8.4]].forEach(function (q, s) { on(S(q[0], MD + .4), S(q[1], MD + .4), -.9, 1.7, s === 1 ? LITD : G3); });
    walls(edge.map(function (p) { return A(p[0], p[1]); }), -1.5, UP + .02, TAN, true);
    function railing(pts, z, L) { for (var q = 0; q + 1 < pts.length; q++) { var a = pts[q], b = pts[q + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.9)); bar(a.concat(z + 1.05), b.concat(z + 1.05), .07, .06, RAIL); on(a, b, z + .1, z + .95, L || WIRE, true); for (var m = q ? 1 : 0; m <= n; m++) bar([a[0] + (b[0] - a[0]) * m / n, a[1] + (b[1] - a[1]) * m / n, z], [a[0] + (b[0] - a[0]) * m / n, a[1] + (b[1] - a[1]) * m / n, z + 1.05], .07, .06, RAIL); } }
    railing([A(-24.2, 1.3), A(-17.3, 2.35), S(.1, MD + .1)], UP);
    // the low terrace with its own wall, soil and rail
    var low = [[-7.4, 21.4], [-5.4, 22.8], [-3.2, 25.2], [-1, 27.4], [1.6, 29.8], [1.4, 33.5], [-2.4, 37.2], [-10.8, 38]].map(function (p) { return A(p[0], p[1]); });
    walls(low, -1.8, 1.2, TAN, true); railing(low.slice(0, 4), 1.2); cap(K.orient(low.concat(edge.slice().reverse().map(function (p) { return A(p[0], p[1]); })), true), 1.1, BANK); block([A(1.7, 27.6), A(4.6, 28.4), A(4.1, 30.3), A(1.4, 29.6)], -1.5, .2, TAN, BANK);
    var bk = [[-28.8, 34.4], [-28.8, 38.6], [-10.8, 38], [1.4, 33.5], [-2, 44.5], [-13, 46], [-31, 46.2], [-40, 44]].map(function (p) { return A(p[0], p[1]); }), g = function (q, d) { return [bk[q][0], bk[q][1], land(bk[q]) - (d || .25)]; }, u = function (q, h) { return [bk[q][0], bk[q][1], h]; };
    poly([u(1, UP), u(2, UP), g(5), g(6)], BANK, { toward: [0, 0, 1] }); poly([u(2, UP), [bk[2][0], bk[2][1], 1.1], g(4), g(5)], BANK, { toward: [.3, .3, 1] }); poly([u(0, UP), u(1, UP), g(6), g(7)], BANK, { toward: [0, 0, 1] }); poly([u(2, 1.1), u(3, 1.1), g(4)], BANK, { toward: [0, 0, 1] });
    // the stair from the plaza: nine steps to a landing, then the long flight between curved walls
    function flight(e0, e1, n0, n1, z0, z1, n) { for (var q = 0; q < n; q++) { var a = e0 + (e1 - e0) * q / n, b = e0 + (e1 - e0) * (q + 1) / n, h = z0 + (z1 - z0) * (q + 1) / n; poly([V2(a, n0, h), V2(a, n1, h), V2(b, n1, h), V2(b, n0, h)], STEP); poly([V2(a, n0, h - (z1 - z0) / n), V2(a, n1, h - (z1 - z0) / n), V2(a, n1, h), V2(a, n0, h)], STEPD, { toward: [CS, SN, 0] }); } }
    flight(-5, -7.4, 19.2, 21.4, -.25, 1.2, 8); cap(box(-9.2, -7.4, 19.2, 21.4), 1.2, STEP); flight(-9.2, -13.9, 19.2, 21.4, 1.2, UP, 15);
    [[18.9, 19.2], [21.4, 21.7]].forEach(function (q) { var T = [[-4.8, .5], [-6.4, 1], [-7.6, 2], [-9.3, 2.6], [-11, 3.7], [-12.6, 4.5], [-14, 5]], s; for (s = 0; s + 1 < T.length; s++) { var a = T[s], b = T[s + 1]; [[q[0], -1], [q[1], 1]].forEach(function (f) { poly([V2(a[0], f[0], -1.6), V2(b[0], f[0], -1.6), V2(b[0], f[0], b[1]), V2(a[0], f[0], a[1])], TAN, { toward: [-f[1] * SN, f[1] * CS, 0] }); }); poly([V2(a[0], q[0], a[1]), V2(a[0], q[1], a[1]), V2(b[0], q[1], b[1]), V2(b[0], q[0], b[1])], COPE); } poly([V2(-4.8, q[0], -1.6), V2(-4.8, q[1], -1.6), V2(-4.8, q[1], .5), V2(-4.8, q[0], .5)], TAN, { toward: [CS, SN, 0] }); });
    // the rounded steps at its foot
    (function () { var c = [-6.5, 24.5], n = 9; function rg(r) { var o = [], q; for (q = 0; q <= n; q++) { var a = -1.75 + 1.75 * q / n; o.push(A(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a))); } return o; }
      for (var s = 0; s < 4; s++) { var o = rg(7.6 + s * .42), h = .1 - s * .16, inn = s ? rg(7.6 + (s - 1) * .42) : [A(-6.5, 20)].concat([]), q; walls(o, h - .5, h, STEPD, true); if (s) { walls([o[n], inn[n]], h - .5, h, STEPD, true); walls([inn[0], o[0]], h - .5, h, STEPD, true); } else walls([o[n], A(-1, 27.4)], h - 1, h, STEPD, true); if (s) for (q = 0; q < n; q++) poly([o[q].concat(h), o[q + 1].concat(h), inn[q + 1].concat(h), inn[q].concat(h)], STEP); else cap(K.orient(o.concat([A(-1, 27.4), A(-3.2, 25.2), A(-5.4, 22.8), A(-5, 21.6), A(-5, 19)]), true), h, STEP); } })();

    // a thin canopy on the court, two rusty posts and the brown shade sails between the buildings
    sheet([A(-16.8, 3.4), A(-15.2, 9.6), A(-22.2, 11.6), A(-23.6, 4)], function (p) { var e = (p[0] + OX + 36.1) * CS + (p[1] + OY + 177.7) * SN; return 7.1 - (e + 16) * .12; }, .16); [[-17, 4], [-15.8, 9.2]].forEach(function (p) { bar(A(p[0], p[1]).concat(UP), A(p[0], p[1]).concat(7.1), .14, .14, RUST); });
    [[-15.4, 1.2], [-15.7, 4.1]].forEach(function (p) { bar(A(p[0], p[1]).concat(-2), A(p[0], p[1]).concat(8.82), .28, .28, RUST); });
    [[[-15.4, 1.2, 7.7], [-15.7, 4.1, 8.1], [-20.6, 2.8, 7.6]], [[-15.7, 4.1, 8.4], [-13.4, 9.2, 8.2], [-20, 7.6, 7.9]]].forEach(function (T) { [1, 0].forEach(function (f) { poly(T.map(function (p) { return V2(p[0], p[1], p[2]); }), SAIL, f ? null : { down: true }); }); });

    /* 4. THE ROUND LATTICE: twelve pairs of leaning posts, six rings of two bars */
    var lx = -15.3, ly = 28.9, ZR = [12.86, 11.29, 9.83, 8.45, 7.15, 5.97], rad = function (h) { return 5.49 - .3 * (h - 5.97); };
    function L3(a, h, dr) { var r = rad(h) + (dr || 0), p = A(lx + r * Math.cos(a), ly + r * Math.sin(a)); return [p[0], p[1], h]; }
    for (i = 0; i < 12; i++) { var an = -1.15 + TAU * i / 12; [-.035, .035].forEach(function (d) { bar(L3(an + d, UP - .1), L3(an + d * 1.3, 13), .13, .2, RUST); }); }
    ZR.forEach(function (h, q) { [0, -.3].forEach(function (dz) { var hh = h + .15 + dz, n = 20, s, prev = null; for (s = 0; s <= n; s++) { var a = TAU * s / n, c = Math.cos(a), t = Math.sin(a), wx = c * CS - t * SN, wy = c * SN + t * CS, o = L3(a, hh, .2), p = L3(a, hh, .04), B = [];
          [[o, -.07, 1, 0], [o, .07, 1, 0], [o, .07, 0, 1], [p, .07, 0, 1], [p, .07, -1, 0], [p, -.07, -1, 0], [p, -.07, 0, -1], [o, -.07, 0, -1]].forEach(function (e) { B.push(M.v(e[0][0], e[0][2] + e[1] + Z0, e[0][1], wx * e[2], e[3], -wy * e[2], s, 0, RUST)); });
          if (prev) [0, 2, 4, 6].forEach(function (e) { var nx = e === 0 ? wx : e === 4 ? -wx : 0, ny = e === 2 ? 1 : e === 6 ? -1 : 0, nz = e === 0 ? -wy : e === 4 ? wy : 0; M.quad(prev[e], B[e], B[e + 1], prev[e + 1], nx, ny, nz); }); prev = B; } }); });

    /* 5. THE OTHER BUILDINGS: plain rammed earth to the map's outlines under one plain sloped roof each (assumed) */
    function tilt(p0, z0, d, s) { return function (p) { return z0 + s * ((p[0] - p0[0]) * d[0] + (p[1] - p0[1]) * d[1]); }; }
    function house(r, f, skip, over) { r = K.orient(r.map(W), true); var n = r.length, q; for (q = 0; q < n; q++) if (!skip || skip.indexOf(q) < 0) plain(r[q], r[(q + 1) % n], function (p) { return f(p) - .75; });
      var ri = K.offset(r, .35), ro = K.offset(r, -(over == null ? .7 : over)); for (q = 0; q < n; q++) { var a = ri[q], b = ri[(q + 1) % n]; poly([[a[0], a[1], f(a) - 1.3], [b[0], b[1], f(b) - 1.3], [b[0], b[1], f(b) - .2], [a[0], a[1], f(a) - .2]], DARK, { toward: [b[1] - a[1], a[0] - b[0], 0] }); } return ro; }
    function seamsOf(a, b, c, d, sp) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / sp), o = []; for (var q = 1; q < n; q++) { var t = q / n; o.push([[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [d[0] + (c[0] - d[0]) * t, d[1] + (c[1] - d[1]) * t]]); } return o; }
    var NO = [-.2487, .9686];
    [ // outline, height of the south edge, slope to the north, overhang
      [[[-105.5, -121.3], [-99.6, -144.2], [-62.6, -134.8], [-68.5, -111.9]], 6.9, -.07],       // west of the court
      [[[-34.5, -135.6], [-30.6, -150.7], [-14.8, -146.6], [-18.7, -131.5]], 8.35, -.12, 1.6],   // north of the plaza: its south-west roof corner follows a picture
      [[[-41.6, -108.3], [-36.7, -127.3], [-20.9, -123.2], [-25.8, -104.2]], 6.4, .1],
      [[[-27.3, -120.1], [-22.9, -137.2], [5.1, -130], [.7, -112.9]], 8.9, -.09],
      [[[-1.6, -117.5], [.9, -127.3], [9.2, -125.1], [6.7, -115.3]], 6.4, -.05]
    ].forEach(function (h) { var r = h[0].map(W), f = tilt(r[1], h[1], NO, h[2]), o = house(h[0], f, null, h[3]); sheet(o, f, .32, seamsOf(o[1], o[2], o[3], o[0], 2.4)); });
    (function () { var r = [[-55.6, -114], [-51.2, -131.7], [-40.8, -129.2], [-45.3, -111.4]].map(W), t = function () { return 3.1; }; for (i = 0; i < 4; i++) plain(r[i], r[(i + 1) % 4], t); R.asRoof(function () { R.band(r, K.offset(r, .4), 3.1 + Z0, 3.1 + Z0, COPE); cap(K.offset(r, .4), 2.8, ROOF); }); })();
    // the leaning pier and the timber bracket under that south-west corner
    (function () { var a = W([-30.9, -151.1]), dx = .9682, dy = .25; earth([a[0] - dx * .6, a[1] - dy * .6], [a[0] + dx * 3, a[1] + dy * 3], -1.4, 7.5, function (h) { var e = (7.5 - h) * .09; return [.6 - Math.min(.6, e * .7), 1.9 + e]; }, { col: 2, plinth: .6 }); bar([a[0] + .5, a[1] + .3, 7.45], [a[0] + .8, a[1] - 1.1, 7.85], .24, .4, WOOD); })();

    /* 6. THE PLAZA: paving that follows our map's land, a few small trees and two clay pots where a picture shows them */
    (function () { var S0 = [[-9, .6], [-4, 1], [3.2, 2.4], [6, -4], [14, -5], [23, -2]], N0 = [[-9, 7.4], [-6.5, 15.2], [-1.5, 16.6], [2.4, 21], [11.4, 24.4], [24, 24.6]], m = 6, g = [], q, s; for (q = 0; q < 5; q++) for (s = 0; s < (q === 4 ? 3 : 2); s++) { var t = s / 2, a = [0, 1].map(function (c) { return S0[q][c] + (S0[q + 1][c] - S0[q][c]) * t; }), b = [0, 1].map(function (c) { return N0[q][c] + (N0[q + 1][c] - N0[q][c]) * t; }), row = []; for (k = 0; k <= m; k++) { var p = A(a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m); row.push([p[0], p[1], land(p) + .2]); } g.push(row); }
      for (q = 0; q + 1 < g.length; q++) for (s = 0; s < m; s++) { var id = [g[q][s], g[q + 1][s], g[q + 1][s + 1], g[q][s + 1]].map(function (p) { return M.v(p[0], p[2] + Z0, p[1], 0, 1, 0, p[0], p[1], PAVE); }); M.quad(id[0], id[1], id[2], id[3], 0, 1, 0); }
      var rim = g.map(function (r) { return r[0]; }).concat(g[g.length - 1].slice(1), g.slice(0, -1).reverse().map(function (r) { return r[m]; })); for (q = 0; q + 1 < rim.length; q++) { var a = rim[q], b = rim[q + 1]; poly([[a[0], a[1], a[2] - .8], [b[0], b[1], b[2] - .8], b, a], STEPD, { toward: [b[1] - a[1], a[0] - b[0], 0] }); }
      [[16.1, 4.4, 4.6], [19.7, 10.9, 5], [7.4, 9.5, 4.8], [13.3, 13.6, 4.4], [8.2, 2.4, 4.6], [5.1, 20.5, 4.4]].forEach(function (t) { var p = A(t[0], t[1]); R.tree(p[0], p[1], { h: t[2], r: 1.25, y0: land(p) + .15 + Z0, color: '#565e33', k: .15 }); });
      [[18.2, 13.6], [15.5, 7.7], [3.1, 14.5]].forEach(function (t) { var p = A(t[0], t[1]), y = land(p) + .2 + Z0; R.lathe(p[0], p[1], [[.42, y], [.62, y + .8], [.72, y + .8], [.72, y + 1], [.02, y + .95]], 9, P('#8a4a2c', .02)); }); })();

    var res = R.finish();
    // small boxes on the middles of the map's own blocks: they go, the ground stays
    res.masks = [[-55.9, 1.2, -47.5, 13.8], [-46.3, -37.3, -32.1, -24.7], [15.4, 4.2, 29.7, 16.8], [0, 6.4, 11.6, 26.2], [0, -12.2, 14.2, 5.2], [-20, 6.4, -7.4, 20.6], [30.9, 6.4, 45.1, 20.6], [-22.8, -63.8, -10.2, -56.3], [-10.9, -55.1, 1.7, -45.4], [-20.4, -55.1, -7.8, -40.9], [-18.5, -70.5, -5.9, -60.9]].map(function (b) { return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; });
    // none of the map's own trees on the buildings, the court, the stair and the plaza
    res.plants = [[[-107, -120], [-100.6, -146], [-61.5, -136], [-67.5, -110.4]], [[-43, -107], [-38, -128], [-32, -152.5], [-13.3, -148], [-16.5, -137], [6.3, -131.5], [10.8, -126], [7.6, -113.8], [-24.5, -102.6]], [[-57, -112.5], [-52.5, -133.5], [-39.5, -130.5], [-44, -110]]].map(function (r) { return r.map(W); })
      .concat([[[2, -23], [25.5, -4], [25, 25], [3, 25.5], [2, 34], [-2, 45], [-31, 47], [-49, 41], [-50, 27], [-46.5, 7], [-31, -3], [-31.5, -23.5], [-20.5, -27.5], [-11, -27.5]].map(function (p) { return A(p[0], p[1]); })]);
    return res;
  }
});
})();
