/* Landmark: the Springs Preserve's first two buildings, 89107: the Origen Museum (two curved walls of board-marked concrete, the entrance between them under a round green glass canopy, the glass ring of its round hall, the poles with steel leaves) and guest services beside it (a long box of rusty pierced steel panels over concrete, the round court with its curved steel screen, the ticket windows).
   Sources, every figure and its error: models/notes-zip-w32.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Names of the buildings: the Preserve's own visitor map, read the same day.
   - Fronts: the architects' and engineers' own pictures, measured by us; the pictures themselves are not kept in the project.
   - The north and east sides of the Origen Museum, the south side of guest services and both roofs are shown by no picture: plain, and the roof boxes assumed.
   - The land falls about 3 m from west to east. Everything low is drawn so that it stands right once the page has set the model on the land (functions land and Z). */
(function () {
'use strict';
VDMModels.define('L-springs-visitor', {
  name: 'Springs Preserve: Origen Museum and guest services',
  category: 'Tourism',
  lng: -115.190202, lat: 36.170876,
  clear: 0, rot: 0,
  note: 'The entrance of the Origen Museum and the east, north and part of the west side of guest services after pictures by their architects and engineers, measured by us. The other sides are plain, the roof boxes and the places of the poles, rocks and shrubs assumed. Outline is open map data.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe9cc', material: { stone: '#7a6c5c', glass: '#1f3232', coat: .3, light: '#ffe2b8' } });
    var P = R.L.paint, i, j, k;
    var CON = R.L.timber('#777063', false), CONP = P('#766e62', .01), CONR = R.L.timber('#7b5d46', false), COPE = P('#857b6f', .01), DARK = P('#1f1b18', .005);
    var RU = [P('#7c5034', .02), P('#70472d', .02), P('#87593b', .02), P('#654129', .02)], RUD = P('#3b2519', .01), RUI = P('#573722', .01), ME = [R.L.mesh('#725039', .3, .12), R.L.mesh('#79604e', .38, .12)], ZINC = P('#565b5e', .02);
    var CREAM = P('#9b8258', .02), SOFF = P('#7f6c49', .015), FLOOR = P('#6b6257', .01), WHITE = P('#a9aba8', .03), STEEL = P('#8f9698', .03), BLUE = P('#7f8c99', .03);
    var GL = P('#1b3132', .03), GL2 = P('#254648', .03), GL3 = P('#386466', .03), PALE = R.L.light('#e2f0d4', .34), WARM = R.L.light('#ffdca4', .36), LAMP = R.L.light('#ffe2b0', 1.1), DOOR = P('#233f42', .03), LIME = P('#626c34', .05), AMBER = P('#7d6234', .05);
    var GREEN = P('#5f7440', .04), GREENE = P('#84924a', .05), PAVE = P('#8a6f62', .01), ROCK = P('#6c5844', .01), ROCK2 = P('#5e4d3c', .01), ROCK3 = P('#736049', .01), UNIT = P('#6e6f6a', .01), UNITT = P('#83827b', .01), LEAFS = P('#a4a9aa', .04), LEAFT = P('#94694a', .02), RAIL = P('#8f8a80', .02);
    var ROOF = R.L.roof(.33, 0, 0, 0), ROOF2 = R.L.roof(.334, 0, 0, 0);
    /* Places are meters east and north of the week's zero point; the model's point is the north-east corner of guest services.
       Heights are meters above the land at that point. The page moves everything lower than 4 m with the land under it (all of it up to 0.5, less and less above);
       Z gives the height to draw so that a thing ends up at the height wanted there. */
    var OX = -90.1, OY = -36, LT = [[-160, 5.2], [-132, 3.3], [-120.5, 2.2], [-108, 1], [-95, .25], [-90, 0], [-78, -.5], [-60, -.8], [-40, -1], [0, -1.1]];
    function land(x) { var q = 1; while (q < LT.length - 1 && LT[q][0] < x) q++; var a = LT[q - 1], b = LT[q]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); }
    function Z(x, z) { var d = land(x); if (z >= 4) return z; if (z - d <= .5) return z - d; return Math.min(4, (z - d * 4 / 3.5) / (1 - d / 3.5)); }
    function X(p) { return [p[0] - OX, p[1] - OY]; }
    function XA(a) { return a.map(X); }
    function V(p) { return [p[0] - OX, p[1] - OY, Z(p[0], p[2])]; }
    function LV(x, y, h) { return [x, y, land(x) + h]; }                                   // h meters above the land
    function wall(a, z0, z1, L) { for (var q = 0; q + 1 < a.length; q++) { var m = (a[q][0] + a[q + 1][0]) / 2; R.walls([X(a[q]), X(a[q + 1])], Z(m, z0), Z(m, z1), L, 0, 0, true); } }   // faces right of travel
    function deep(a, z1, L) { R.walls(XA(a), -1.6, z1, L, 0, 0, true); }                      // a wall into the ground
    function cap(a, z, L, down) { R.cap(K.orient(XA(a), true), [], z, L, !!down); }
    function roof(a, z, L) { R.asRoof(function () { cap(a, z, L); }); }
    function face(pts, L, to) { R.facePoly(pts.map(function (p) { var v = V(p); return [[v[0], v[1]], v[2]]; }), L, { toward: to }); }
    function bar(a, b, w, h, L) { R.member(V(a), V(b), w, h || w, L); }
    function curve(a, n) { var o = [], s, t0, m = a.length; for (s = 0; s + 1 < m; s++) { var p0 = a[Math.max(0, s - 1)], p1 = a[s], p2 = a[s + 1], p3 = a[Math.min(m - 1, s + 2)]; for (t0 = 0; t0 < n; t0++) { var t = t0 / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(function (c) { return .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3); })); } } o.push(a[m - 1]); return o; }
    function path(a) { var L = [0], q; for (q = 1; q < a.length; q++) L.push(L[q - 1] + Math.hypot(a[q][0] - a[q - 1][0], a[q][1] - a[q - 1][1])); return { len: L[L.length - 1], at: function (s, out) { var c = 1; while (c < a.length - 1 && L[c] < s) c++; var u = a[c - 1], v = a[c], d = L[c] - L[c - 1] || 1, t = (s - L[c - 1]) / d, ex = (v[0] - u[0]) / d, ey = (v[1] - u[1]) / d; return [u[0] + (v[0] - u[0]) * t + ey * (out || 0), u[1] + (v[1] - u[1]) * t - ex * (out || 0)]; } }; }
    function arc(cx, cy, r, a0, a1, n) { var o = [], q; for (q = 0; q <= n; q++) { var t = (a0 + (a1 - a0) * q / n) * Math.PI / 180; o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return o; }
    // the back of a parapet along the line a (the building on its left), d thick, and its top
    function para(a, z0, z1, d, L, T) { var o = [], q, n = a.length; for (q = 0; q < n; q++) { var A = a[Math.max(0, q - 1)], B = a[Math.min(n - 1, q + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; o.push([a[q][0] - (B[1] - A[1]) / l * d, a[q][1] + (B[0] - A[0]) / l * d]); }
      R.walls(XA(o.slice().reverse()), z0, z1, L, 0, 0, true); R.asRoof(function () { for (q = 0; q + 1 < n; q++) R.facePoly([[X(a[q]), z1], [X(a[q + 1]), z1], [X(o[q + 1]), z1], [X(o[q]), z1]], T, { toward: [0, 0, 1] }); }); }

    /* 1. THE ORIGEN MUSEUM: the two curved walls */
    var HO = 9.1, HR = 8.4, FL = -.8, LB = 5.5;
    var west = curve([[-95.4, 24.6], [-90.2, 13.4], [-84.3, 3.4], [-77.6, -6], [-71.8, -14.2], [-67.8, -19.2], [-64.4, -21.2], [-62, -20.6], [-60.4, -19], [-59.5, -16]], 3), eastw = curve([[-52.9, -17.1], [-52.2, -18.9], [-49.8, -21.5], [-45, -24.4], [-36, -29.2], [-25.5, -33.6], [-13.9, -36.1]], 3);
    var RC = [-56.3, -4], RR = 9.3, frontArc = arc(RC[0], RC[1], RR, 250, 291, 5);
    deep(west, HO, CON); deep(eastw, HO, CON);
    var tall = west.concat([[-59.5, -12.7]], frontArc, [[-52.9, -12.7]], eastw, [[-13.4, -17.3], [-12.4, -17.3], [-12.4, -10.1], [-23.5, -10.1], [-23.5, -9.1], [-31.2, -9.1], [-31.2, 17.3], [-39.9, 17.3], [-39.9, 24.6]]);
    roof(tall, HR, ROOF); para(west, HR, HO, .4, CONP, COPE); para(eastw, HR, HO, .4, CONP, COPE);
    R.walls(XA([[-59.5, -16], [-59.5, -12.4]]), LB, HO, CONP, 0, 0, true); R.walls(XA([[-52.9, -12.4], [-52.9, -17.1]]), LB, HO, CONP, 0, 0, true);
    // the sides no picture shows: plain
    var eb = [[-13.9, -36.1], [-13.4, -17.3], [-12.4, -17.3], [-12.4, -10.1], [-23.5, -10.1], [-23.5, -9.1], [-31.2, -9.1], [-31.2, 17.3], [-39.9, 17.3], [-39.9, 24.6], [-95.4, 24.6]]; deep(eb, HO, CONP); para(eb, HR, HO, .4, CONP, COPE);
    var lowE = [[-31.2, -8.1], [-15.8, -8.1], [-15.8, 3.4], [-31.2, 3.4]], lowN = [[-39.9, 24.6], [-39.9, 41.4], [-42.8, 41.4], [-42.3, 47.6], [-57.3, 47.2], [-57.3, 52.4], [-80, 52.4], [-80, 40.9], [-82.4, 40.9], [-82.4, 24.6]];
    [[lowE, 6.4], [lowN, 6.4]].forEach(function (q) { deep(q[0], q[1], CONP); roof(q[0], q[1] - .5, ROOF2); para(q[0], q[1] - .5, q[1], .35, CONP, COPE); });
    // the round hall: its glass ring stands above the roof, and over the entrance it shows down to the roof of the doors
    function ringGlass(a0, a1, n, z0, z1) { var p = arc(RC[0], RC[1], RR, a0, a1, n), q = arc(RC[0], RC[1], RR + .05, a0, a1, n), s; for (s = 0; s < n; s++) { [0, .55, .68, .8, 1].forEach(function (t, c, T) { if (c === 4) return; R.walls([X(p[s]), X(p[s + 1])], z0 + (z1 - z0) * t, z0 + (z1 - z0) * T[c + 1], c > 1 && (s + c) % 4 < 2 ? PALE : c === 3 ? GL3 : (s * 3 + c) % 5 < 2 ? GL2 : GL, 0, 0, true); });
      var m = q[s], l = Math.hypot(m[0] - RC[0], m[1] - RC[1]), ex = -(m[1] - RC[1]) / l * .05, ey = (m[0] - RC[0]) / l * .05; R.walls([X([m[0] - ex, m[1] - ey]), X([m[0] + ex, m[1] + ey])], z0, z1, WHITE, 0, 0, true); }
      [.55, .68, .8].forEach(function (t) { var z = z0 + (z1 - z0) * t; R.walls(XA(q), z - .04, z + .04, WHITE, 0, 0, true); }); }
    ringGlass(248, 292, 6, LB, 10.35); ringGlass(292, 608, 26, HR, 10.35);
    R.walls(XA(arc(RC[0], RC[1], RR + .25, 0, 360, 36)), 10.35, 10.95, BLUE, 0, 0, true); R.asRoof(function () { R.cap(XA(arc(RC[0], RC[1], RR + .25, 0, 350, 35)), [], 10.95, ROOF); }); R.cap(XA(arc(RC[0], RC[1], RR + .25, 0, 350, 35)), [], 10.35, BLUE, true);

    /* 2. the entrance between them: three pairs of glass doors, colored panes, the round canopy */
    var FA = path([[-59.55, -16.7], [-52.85, -17]]), fl = FA.len;
    function fr(s0, s1, h0, h1, n, L) { wall([FA.at(s0, n), FA.at(s1, n)], FL + h0, FL + h1, L); }
    roof([[-59.5, -16.9], [-52.9, -17.2], [-52.9, -12.6], [-56.3, -13.4], [-59.5, -12.6]], LB, ROOF2); fr(0, fl, 5.55, 6.3, .25, BLUE); face([FA.at(0, 0).concat(4.75), FA.at(fl, 0).concat(4.75), FA.at(fl, .25).concat(4.75), FA.at(0, .25).concat(4.75)], WHITE, [0, 0, -1]); roof([FA.at(0, .25), FA.at(fl, .25), FA.at(fl, -.3), FA.at(0, -.3)], LB, BLUE);
    fr(0, fl, 0, 5.55, 0, WHITE);
    for (i = 0; i < 3; i++) { var d0 = .35 + i * 2.05; [0, 1].forEach(function (c) { fr(d0 + c * .95 + .04, d0 + c * .95 + .9, .15, 2.4, .05, DOOR); fr(d0 + c * .95 + .8 - c * .74, d0 + c * .95 + .86 - c * .74, .5, 1.9, .09, STEEL);
      fr(d0 + c * .95 + .04, d0 + c * .95 + .9, 2.55, 3.05, .05, (i + c) % 3 === 1 ? AMBER : (i + c) % 3 ? LIME : GL3); fr(d0 + c * .95 + .04, d0 + c * .95 + .9, 3.15, 4.3, .05, (i + c) % 2 ? GL2 : GL3); fr(d0 + c * .95 + .04, d0 + c * .95 + .9, 4.4, 5.45, .05, i === 1 && c ? WARM : (i + c) % 2 ? GL3 : GL2); }); }
    var CC = [-55.8, -20.7], CR = 4.1, CZ = FL + 2.92; (function () { var z0 = Z(-56, CZ), z1 = Z(-56, CZ + .32), o = arc(CC[0], CC[1], CR, 0, 360, 28), q = arc(CC[0], CC[1], CR - .14, 0, 360, 28), full = q.slice(0, -1);
      R.walls(XA(o), z0, z1, WHITE, 0, 0, true); R.walls(XA(q.slice().reverse()), z0, z1, WHITE, 0, 0, true); cap(full, z1 - .1, GREEN); cap(full, z1 - .14, GREENE, true);
      for (i = 0; i < 28; i++) R.facePoly([[X(o[i]), z1], [X(o[i + 1]), z1], [X(q[i + 1]), z1], [X(q[i]), z1]], WHITE, { toward: [0, 0, 1] });
      for (i = 0; i < 16; i++) { var t = i * Math.PI / 8, a = [CC[0] + .8 * Math.cos(t), CC[1] + .8 * Math.sin(t)], b = [CC[0] + (CR - .1) * Math.cos(t), CC[1] + (CR - .1) * Math.sin(t)]; R.member([a[0] - OX, a[1] - OY, z1 - .1], [b[0] - OX, b[1] - OY, z1 - .1], .1, .18, WHITE); }
      [.8, 2, 3.3].forEach(function (r) { var u = XA(arc(CC[0], CC[1], r, 0, 360, 16)); R.walls(u, z0 + .04, z1 - .02, WHITE, 0, 0, true); R.band(u, XA(arc(CC[0], CC[1], r - .1, 0, 360, 16)), z1 - .03, z1 - .03, WHITE); }); })();
    [[-61.4, -20.6], [-51.7, -20]].forEach(function (p) { var z = Z(-56, FL + 4.1); R.box(p[0] - OX, p[1] - OY - .15, z, .5, .3, .25, 0, STEEL, STEEL); R.box(p[0] - OX, p[1] - OY - .32, z + .02, .4, .06, .18, 0, LAMP, LAMP); });
    // the stone bed at the right with its low wall, the plaza, the walk along the ravine
    var bed = [[-51.7, -25.3], [-49.9, -28.6], [-44, -29.6], [-37.4, -29], [-38.6, -28], [-45, -24.6], [-49.6, -21.9]]; for (i = 0; i < 3; i++) (function (a, b) { var n = [b[1] - a[1], a[0] - b[0], 0]; face([LV(a[0], a[1], -.5), LV(b[0], b[1], -.5), LV(b[0], b[1], .75), LV(a[0], a[1], .75)], COPE, n); })(bed[i], bed[i + 1]); face([LV(-51.7, -25.3, -.5), LV(-49.6, -21.9, -.5), LV(-49.6, -21.9, .75), LV(-51.7, -25.3, .75)], COPE, [-1, .6, 0]); face(bed.map(function (p) { return LV(p[0], p[1], .72); }), P('#7b6146', .01), [0, 0, 1]);
    // a rust steel post and two pale boards in the bed (the lettering is left off)
    R.cyl(-48.4 - OX, -25.6 - OY, .46, 0, 2, 12, RUI, RUI); [[-49.75, -25.35, .62], [-46.9, -26.1, 1.95]].forEach(function (q) { R.box(q[0] - OX, q[1] - OY, .8, q[2], .08, .62, -.17, P('#8fa9a8', .02), P('#8fa9a8', .02)); });
    function ground(a, h, L) { var c = K.triangulate ? K.triangulate(a, []) : []; c.forEach(function (t) { face(t.map(function (p) { return LV(p[0], p[1], h); }), L, [0, 0, 1]); }); }
    ground([[-59.5, -16.8], [-52.9, -17.1], [-52.2, -18.9], [-49.8, -21.5], [-51.7, -25.3], [-49.9, -28.6], [-44, -29.6], [-43, -35], [-52, -40], [-60, -40.5], [-68, -37], [-74, -31], [-77, -25], [-73, -22.6], [-67.4, -24], [-64.4, -22.4], [-62, -20.6], [-60.4, -19]], .16, PAVE);
    ground([[-77, -25], [-74, -31], [-78, -32.6], [-88, -33], [-92.8, -33.6], [-92.8, -31.6], [-88, -28], [-91, -20], [-97, -12], [-104, -7.5], [-114, -7], [-121, -13], [-127, -24], [-126, -31], [-122, -31], [-120, -24], [-115, -13.6], [-108.6, -11.2], [-102, -13.6], [-95.4, -20.6], [-91.8, -28]].slice(0, 6), .16, PAVE);
    [[[-92.8, -31.6], [-88, -28], [-91.8, -28]], [[-91.8, -28], [-88, -28], [-91, -20], [-95.4, -20.6]], [[-95.4, -20.6], [-91, -20], [-97, -12], [-102, -13.6]], [[-102, -13.6], [-97, -12], [-104, -7.5], [-108.6, -11.2]], [[-108.6, -11.2], [-104, -7.5], [-114, -7], [-115, -13.6]], [[-115, -13.6], [-114, -7], [-121, -13], [-120, -24]], [[-120, -24], [-121, -13], [-127, -24], [-122, -31]], [[-122, -31], [-127, -24], [-127.5, -33], [-121.6, -33.6]], [[-121.6, -33.6], [-127.5, -33], [-127.8, -42], [-120.8, -41.4]], [[-77, -25], [-88, -28], [-88, -33], [-78, -32.6]], [[-121.6, -33.6], [-120.8, -41.4], [-112.6, -38], [-115.2, -35.5]], [[-102.1, -32.2], [-104.1, -36], [-92.8, -36], [-92.8, -32.2]]].forEach(function (a) { ground(a, .16, PAVE); });

    /* 3. the poles with steel leaves before the entrance: after one picture */
    // [east, north, height, lean] of each pole, read from the picture of the entrance
    [[-55.5, -29.5, 2.6, 0.5], [-56.3, -28.7, 2.6, 0.6], [-56.9, -29.1, 2.7, 0.8], [-57.8, -28.5, 2.7, 0.8], [-56.4, -27.8, 2.8, 0.9], [-56.6, -27.0, 2.8, 0.9], [-57.3, -27.8, 2.8, 0.7], [-57.2, -26.0, 3.1, 0.6], [-57.9, -25.1, 3.3, 0.7], [-58.1, -25.4, 3.2, 0.9], [-58.4, -26.7, 3.3, 0.6], [-58.6, -27.7, 3.1, 0.8], [-58.9, -27.5, 2.8, 0.4], [-60.1, -24.0, 3.1, 0.5], [-59.6, -26.3, 3.1, 0.8], [-58.4, -30.9, 3.7, 1.4], [-59.5, -30.1, 3.5, 0.4], [-59.0, -31.0, 2.9, 0.6], [-58.4, -31.4, 3.7, 0.3], [-57.9, -31.5, 3.1, 0.8], [-57.7, -31.5, 3.1, 1.1], [-60.5, -24.5, 3.6, 0.3], [-59.7, -24.1, 3.3, 0.7], [-58.9, -24.8, 3.1, 0.7], [-60.9, -27.3, 3.3, 0.5], [-61.6, -24.8, 3.3, 0.8], [-60.4, -26.9, 3.6, 0.9]].forEach(function (q, c) { var A = LV(q[0], q[1], .1), h = q[2], l = q[3], ly = -.12 * l, M = [q[0] + l * .3, q[1] + ly * .3, A[2] + h * .5], B = [q[0] + l * .72, q[1] + ly * .72, A[2] + h - .75], T = [q[0] + l, q[1] + ly, A[2] + h];
      bar(A, M, .06, .06, STEEL); bar(M, B, .035, .035, STEEL); var LL = c % 3 === 1 ? LEAFT : LEAFS, th = c * 2.4, wx = Math.cos(th) * .12, wy = Math.sin(th) * .12; function at(t, k) { return [B[0] + (T[0] - B[0]) * t + wx * k, B[1] + (T[1] - B[1]) * t + wy * k, B[2] + (T[2] - B[2]) * t]; }
      var a6 = [B, at(.3, 1), at(.62, .85), T, at(.62, -.85), at(.3, -1)]; face(a6, LL, [-wy, wx, 0]); face(a6, LL, [wy, -wx, 0]); });

    /* 4. GUEST SERVICES: the box of steel panels, its floor at B and its top at H */
    var B = 4.25, H = 10.4, RF = 9.6, XE = -90.1, XW = -121, YS = -77.5, YN = -35.6;
    var well = arc(-108.5, -35, 7.2, -8, -157, 9), boxR = [[XW, YS], [XE, YS], [XE, YN], [-104.1, YN]].concat([[-103.2, -38.2], [-104.9, -41], [-107.9, -42.3], [-110.9, -41.6], [-112.7, -38.4]], [[XW, -41.3]]), pit = [[-104.1, YN], [-103.9, -38.4], [-105.4, -41.1], [-107.9, -42.3], [-110.7, -41.5], [-112.7, -38.4]];
    boxR = [[XW, YS], [XE, YS], [XE, YN]].concat(pit, [[XW, -41.3]]);
    roof(boxR, RF, ROOF); cap(boxR, B, SOFF, true); cap(boxR, B + .4, FLOOR); cap(boxR, 9.3, SOFF, true);
    function up(a, z0, z1, L) { R.walls(XA(a), z0, z1, L, 0, 0, true); }
    // a side of the box: rows of panels between dark steel strips. plan[row] is a list of [end of panel in m, look]; 0 leaves it open
    var ROW = [[B, 5.15], [5.2, 6.4], [6.45, 8.4], [8.45, 9.4], [9.45, H]];
    function side(a, b, plan, back) { var pa = path([a, b]), r; if (back) up([pa.at(0, -.15), pa.at(pa.len, -.15)], B, H, RUD);
      for (r = 0; r < 5; r++) { var s = 0; plan[r].forEach(function (q) { var e = Math.min(q[0], pa.len), L = q[1]; if (L && e > s) { var u = pa.at(s + .012, 0), v = pa.at(e - .012, 0); up([u, v], ROW[r][0], ROW[r][1], L); if (r < 2) up([pa.at(e, -.08), pa.at(s, -.08)], ROW[r][0], ROW[r][1], RUI); } s = q[0]; }); }
      [B, 5.175, 6.425, 8.425, 9.425].forEach(function (z) { up([pa.at(0, .02), pa.at(pa.len, .02)], z - .045, z + .045, RUD); }); up([pa.at(pa.len, -.08), pa.at(0, -.08)], RF, H, RUI); up([pa.at(0, -.06), pa.at(pa.len, -.06)], RF, H, RUI); return pa; }
    var a0 = RU[0], a1 = RU[1], a2 = RU[2], a3 = RU[3], m0 = ME[0], m1 = ME[1];
    // the east side, from the south corner to the north corner, after two pictures (the part behind the trees filled in the same way)
    var ES = side([XE, YS], [XE, YN], [
      [[2.6, a0], [6, m0], [9.4, a2], [14, a0], [18.4, a1], [22.8, a2], [25.6, a0], [30, m0], [33.2, m1], [37.6, a0], [40, a2], [42, a1]],
      [[2.2, m1], [6.4, m0], [8.6, m1], [13, a1], [17.4, m0], [21.6, m1], [25.6, m0], [29.6, m1], [33, 0], [36.4, a0], [39.4, a2], [42, a0]],
      [[1.2, a0], [2.8, m1], [7.2, 0], [9.4, a3], [16.6, 0], [18.6, a3], [28.6, 0], [31.2, a0], [33.4, 0], [36.2, m1], [39.4, m0], [42, m1]],
      [[1.6, a0], [4.2, m1], [8, m0], [11.4, a2], [16.6, a0], [20, m0], [24, a1], [28.8, a0], [32.8, m0], [36, a0], [39.4, m1], [42, m0]],
      [[2.4, a2], [5.2, m0], [8.8, a0], [13.4, m1], [17.6, a2], [22.4, a0], [27.2, a2], [31.6, a0], [35, m0], [38.2, a2], [40.6, a0], [42, m0]]]);
    [[3, 6.8, 5.3], [10, 14.6, 7.1], [20, 24.4, 7.3], [29.4, 32.8, 5.4], [29, 32.4, 7.4]].forEach(function (q) { for (j = 0; j < 4; j++) { var u = ES.at(q[0], .12), v = ES.at(q[1], .12), z = q[2] + j * .3; R.member([u[0] - OX, u[1] - OY, z], [v[0] - OX, v[1] - OY, z], .22, .07, RUI); } });
    for (i = 0; i <= 9; i++) { var s0 = .15 + i * 4.62, pc = ES.at(Math.min(s0, 41.75), -.25); R.member([pc[0] - OX, pc[1] - OY, B + .3], [pc[0] - OX, pc[1] - OY, 9.4], .22, .22, RUI); }
    // the balcony behind it: a cream wall with windows, and its rail
    var XI = -94.4; up([[XI, YS + .2], [XI, YN - .3]], B + .4, 9.3, CREAM);
    [[3, 7.6], [9, 14], [15.4, 20.4], [22, 27], [28.6, 32.4], [34, 38]].forEach(function (q, c) { for (j = 0; j < 3; j++) { var l = (q[1] - q[0]) / 3; up([[XI + .06, YS + q[0] + l * j + .05], [XI + .06, YS + q[0] + l * (j + 1) - .05]], 5.1, 8.3, (c * 3 + j) % 4 === 1 ? WARM : (c + j) % 2 ? GL2 : GL); } });
    [5.05, 5.35, 5.65].forEach(function (z) { up([[XE - .3, YS + .3], [XE - .3, YN - .3]], z, z + .05, RAIL); });
    // the north ends: closed panels (seen at a slant from two sides)
    side([XE, YN], [-104.1, YN], [[[3, a1], [6.4, a0], [9, m0], [14.2, a2]], [[2.2, a0], [6, a3], [10.6, a1], [14.2, a0]], [[3.4, m0], [7.6, a3], [10.8, a0], [14.2, m0]], [[2.6, a2], [6.8, a0], [11.4, m0], [14.2, a1]], [[4, a0], [8, m0], [12, m1], [14.2, a2]]], true);
    side([-112.7, -38.4], [XW, -41.3], [[[4, a0], [8.8, a1]], [[3, m0], [6, a0], [8.8, m1]], [[2.4, a0], [6.4, m0], [8.8, 0]], [[3, a2], [8.8, m1]], [[5, a0], [8.8, a2]]], true);
    // the west side: its north end after one picture; the rest shown by no picture, the same panels closed
    side([XW, -41.3], [XW, YS], [
      [[4, a1], [8.4, a0], [13, a3], [18, a1], [23, a0], [28, a1], [32.6, a0], [36.2, a3]], [[4, a0], [6, m0], [10, a1], [15, a0], [20, a1], [25, a0], [30, a1], [36.2, a0]],
      [[3.8, 0], [8.4, 0], [13, a0], [18, a1], [23, a0], [28, a1], [33, a0], [36.2, a1]], [[3.4, a0], [8.4, m0], [13, a1], [18, a0], [23, a1], [28, a0], [33, a1], [36.2, a0]], [[3, a2], [8, a0], [13, a2], [18, a0], [23, a2], [28, a0], [33, a2], [36.2, a0]]]);
    up([[XW + .9, -42], [XW + .9, YS + .3]], B + .4, 9.3, CREAM); up([[XW + .84, -45.6], [XW + .84, -49.2]], 5.7, 8, WHITE); [0, 1, 2].forEach(function (q) { up([[XW + .78, -45.7 - q * 1.15], [XW + .78, -46.8 - q * 1.15]], 5.8, 7.9, q === 1 ? WARM : GL2); });
    side([XW, YS], [XE, YS], [0, 1, 2, 3, 4].map(function (r) { return [0, 1, 2, 3, 4, 5, 6, 7].map(function (q) { return [(q + 1) * 3.9 + (r % 2) * 1.2, [a0, a1, a0, a3][(q * 3 + r) % 4]]; }); }), true);
    // the gray metal edge under the box
    up([[XW + 1, YS + 1], [XE - .9, YS + 1], [XE - .9, YN - .4]], 4.02, B, ZINC);
    // roof boxes: assumed
    [[-101, -50, 5, 2.4, 1.7], [-112, -56, 6, 2.6, 1.9], [-102, -66, 3, 2.2, 1.3], [-114, -70, 3, 2.2, 1.3]].forEach(function (q) { R.asRoof(function () { R.box(q[0] - OX, q[1] - OY, RF, q[2], q[3], q[4], 0, UNIT, UNITT); }); });
    [[-60, 12, 6, 2.6, 1.9], [-70, 14, 5, 2.4, 1.7], [-40, 0, 5, 2.4, 1.7], [-34, -22, 5, 2.4, 1.7], [-78, 10, 3, 2.2, 1.3]].forEach(function (q) { R.asRoof(function () { R.box(q[0] - OX, q[1] - OY, HR, q[2], q[3], q[4], 0, UNIT, UNITT); }); });

    /* 5. the ground floor under the box: concrete with the marks of its boards, wide glass between */
    deep([[XW + .9, -41.6], [XW + .9, YS + 1.4], [-95.4, YS + 1.4], [-95.4, YN - .3]], 4.2, CONR);
    [[-69, -64.8, -91.3], [-51.8, -45.8, -92.4]].forEach(function (q) { deep([[-95.4, q[0]], [q[2], q[0]], [q[2], q[1]], [-95.4, q[1] + .9]], B - .01, CONR); });
    function shop(y0, y1, n) { var l = (y1 - y0) / n; wall([[-95.34, y0 - .1], [-95.34, y1 + .1]], .1, 3.75, STEEL); for (var q = 0; q < n; q++) [[.2, 1.3], [1.4, 2.6], [2.7, 3.65]].forEach(function (z, c) { wall([[-95.28, y0 + l * q + .06], [-95.28, y0 + l * (q + 1) - .06]], z[0], z[1], c === 1 && q === 1 ? WARM : (q + c) % 2 ? GL : GL2); }); }
    shop(-60, -54.7, 3); wall([[-95.34, -45], [-95.34, -36.2]], -.4, 4.15, P('#4c3a2d', .005)); deep([[-95.4, -41.4], [-93.6, -41.4], [-93.6, -37.8], [-95.4, -37.8]], B - .01, CONR);
    // under the north-east part a concrete wall closes the court
    deep([[-95.4, YN - .3], [-104.1, YN]].concat(pit.slice(1)), 4.2, CONR); deep([[-112.7, -38.4], [XW + .9, -41.6]], 4.2, CONR); up(pit, B, H - .3, CREAM);

    /* 6. the round court: the lower north building with the ticket windows, the curved steel screen on its inner edge, the stair */
    var outer = curve([[-93, -32.2], [-94.2, -26.4], [-97.7, -20.4], [-103, -15.5], [-108.6, -13.4], [-113.6, -15.2], [-117.4, -20.4], [-119.9, -26.6], [-121.4, -33.6]], 3), innerA = [[-121.4, -33.6], [-115.2, -35.5], [-114.4, -31.8], [-112.4, -28.8], [-108.4, -26.9], [-104.8, -28.6], [-102.1, -32.2], [-93, -32.2]];
    deep(outer.concat(innerA.slice(1)), 4.55, CON); roof(outer.slice(0, -1).concat(innerA.slice(0, -1)), 4.1, R.L.roof(.334, 0, 0, 0)); para(outer, 4.1, 4.55, .35, CONP, COPE);
    var SC = arc(-108.5, -34.2, 7.3, 14, 172, 15), S0 = 4.5, S1 = 9.15;
    for (i = 0; i < 15; i++) { [[S0 + .1, 6.7], [6.95, S1 - .2]].forEach(function (z, c) { up([SC[i], SC[i + 1]], z[0], z[1], (i + c) % 5 === 2 ? R.L.mesh('#a9a184', .3, .1) : R.L.mesh('#8d9694', .34, .1)); up([SC[i + 1], SC[i]], z[0], z[1], R.L.mesh('#8d9694', .34, .1)); }); }
    for (i = 0; i <= 15; i++) { var c0 = X(SC[i]); R.member([c0[0], c0[1], S0 - .4], [c0[0], c0[1], S1], .12, .22, WHITE); }
    [[S0, S0 + .16], [6.7, 6.95], [S1 - .2, S1 + .08]].forEach(function (z) { up(arc(-108.5, -34.2, 7.42, 14, 172, 15), z[0], z[1], WHITE); up(arc(-108.5, -34.2, 7.18, 172, 14, 15), z[0], z[1], WHITE); }); R.band(XA(arc(-108.5, -34.2, 7.42, 14, 172, 15).concat(arc(-108.5, -34.2, 7.42, 173, 174, 1))), XA(arc(-108.5, -34.2, 7.18, 14, 172, 15).concat(arc(-108.5, -34.2, 7.18, 173, 174, 1))), S1 + .08, S1 + .08, WHITE);
    // the stair to the upper floor: from the west, then round the court behind the screen, rust panels stepping up on its outer side
    var stair = path(curve([[-124.6, -39.6], [-120.6, -38], [-116.4, -36.2], [-114, -33], [-111.6, -30.2], [-108.4, -29.2], [-105.4, -30.6], [-103.6, -33.4], [-103.4, -36.2]], 4)), sn = 26, zA = 2.35, zB = 4.65;
    for (i = 0; i < sn; i++) { var sa = stair.len * i / sn, sb = stair.len * (i + 1) / sn, zt = zA + (zB - zA) * (i + 1) / sn, p0 = stair.at(sa, .95), p1 = stair.at(sb, .95), p2 = stair.at(sb, -.95), p3 = stair.at(sa, -.95); face([p0.concat(zt), p1.concat(zt), p2.concat(zt), p3.concat(zt)], FLOOR, [0, 0, 1]); face([p0.concat(zt - .2), p3.concat(zt - .2), p3.concat(zt), p0.concat(zt)], DARK, [p0[0] - p1[0], p0[1] - p1[1], 0]);
      if (i % 2 === 0) { var e2 = stair.at(Math.min(stair.len, sb + stair.len / sn), -1), e1 = stair.at(sa, -1), zz = zt + 1.25, n = [e1[1] - e2[1], e2[0] - e1[0], 0], bt = Math.max(land(e1[0]) - .3, zt - 1.3); face([e1.concat(bt), e2.concat(bt), e2.concat(zz), e1.concat(zz)], RU[i / 2 % 3], n); face([e1.concat(bt), e2.concat(bt), e2.concat(zz), e1.concat(zz)], RUI, [-n[0], -n[1], 0]); } }
    for (i = 0; i < 9; i++) { var ra = stair.at(stair.len * i / 9, 1), rb = stair.at(stair.len * (i + 1) / 9, 1); [.55, 1].forEach(function (h) { bar(ra.concat(zA + (zB - zA) * i / 9 + h + .1), rb.concat(zA + (zB - zA) * (i + 1) / 9 + h + .1), .05, .05, STEEL); }); bar(ra.concat(zA + (zB - zA) * i / 9), ra.concat(zA + (zB - zA) * i / 9 + 1.12), .05, .05, STEEL); }
    // the ticket windows round the north side: a green glass canopy on fins of pierced steel, a lamp over each window
    var TK = path(outer), t0 = 6.6, tn = 6, ts = 3.5, tc = 3.62; for (i = 0; i <= tn; i++) { var f0 = TK.at(t0 + i * ts, .02), f1 = TK.at(t0 + i * ts, 1.75), f2 = TK.at(t0 + i * ts, .55), g0 = land(f0[0]) + .05, side2 = [f1[1] - f0[1], f0[0] - f1[0], 0], fin = [f0.concat(g0), f2.concat(g0), f1.concat(tc - .25), f0.concat(tc - .45)], pm = R.L.mesh('#8b958c', .3, .06);
      face(fin, pm, side2); face(fin, pm, [-side2[0], -side2[1], 0]); bar(f2.concat(g0), f1.concat(tc - .2), .14, .1, STEEL);
      if (i < tn) for (j = 0; j < 2; j++) { var u0 = t0 + (i + j / 2) * ts, u1 = u0 + ts / 2, q0 = TK.at(u0, 0), q1 = TK.at(u1, 0), q2 = TK.at(u1, 2.3), q3 = TK.at(u0, 2.3), cz = [q0.concat(tc - .4), q1.concat(tc - .4), q2.concat(tc), q3.concat(tc)]; face(cz, GREENE, [0, 0, 1]); face(cz, GREENE, [0, 0, -1]); wall([q3, q2], tc - .06, tc + .04, STEEL); }
      if (i < tn) { var w0 = t0 + i * ts + .7, wx = TK.at(w0, 0)[0], lg = land(wx); wall([TK.at(w0, .06), TK.at(w0 + 2.1, .06)], lg + 1.0, lg + 2.35, STEEL); wall([TK.at(w0 + .1, .1), TK.at(w0 + 2, .1)], lg + 1.1, lg + 2.27, i % 2 ? WARM : GL2); var sl = [TK.at(w0 - .1, .05), TK.at(w0 + 2.2, .05), TK.at(w0 + 2.2, .5), TK.at(w0 - .1, .5)]; face(sl.map(function (p) { return p.concat(lg + 1); }), STEEL, [0, 0, 1]); wall([sl[3], sl[2]], lg + .85, lg + 1, STEEL); wall([TK.at(w0 + .85, .12), TK.at(w0 + 1.25, .12)], lg + 2.42, lg + 2.56, LAMP); } }

    /* 7. the ravine between the two buildings: made rocks and desert shrubs, seen in four pictures; their places are assumed */
    var RP = [[1, 0], [1.05, .4], [.95, .76], [.6, .98], [0, 1.02]];
    function rock(x, y, rx, ry, h, a, L) { var g = land(x), c = Math.cos(a), s = Math.sin(a); R.surface(function (u, v) { var t = u * 2 * Math.PI, q = RP[Math.round(v * 4)], r = q[0] * (1 + .13 * Math.sin(2 * t + a * 5 + v * 2) + .11 * Math.sin(3 * t + a * 9 - v * 3)), px = rx * r * Math.cos(t), py = ry * r * Math.sin(t), X0 = x + px * c - py * s, Y0 = y + px * s + py * c; return [X0 - OX, Y0 - OY, Z(x, g - .4 + (h + .4) * q[1] * (1 + .09 * Math.sin(t + a * 3)))]; }, 9, 4, L, { from: [x - OX, y - OY, Z(x, g + h * .3)] }); }
    // rows of rocks lying close together: a line of points, how many, how big, how high
    var RL = [ROCK, ROCK2, ROCK3], rc = 0; function rocks(a, n, r, h) { var q = path(a), m; for (m = 0; m < n; m++) { rc++; var p = q.at(q.len * (m + .5) / n, ((rc * 7) % 5 - 2) * .22), k1 = .82 + ((rc * 13) % 7) * .06, k2 = .72 + ((rc * 11) % 5) * .13; rock(p[0], p[1], r * k1, r * k1 * .8, Math.min(h * k2, 1.2 * r * k1), rc * 1.9, RL[rc % 3]); } }
    rocks([[-84.8, -38], [-83.4, -45], [-83.8, -53], [-82, -61]], 9, 1.85, 2.6); rocks([[-81.2, -41], [-80.6, -48], [-80.8, -56]], 6, 1.15, 1.2);
    rocks([[-71.4, -20.4], [-75.4, -15.6], [-80, -9.4], [-84.4, -2.6], [-87.4, 2.6]], 9, 1.7, 2.6); rocks([[-74.6, -20.4], [-79, -14.6], [-83, -8]], 5, 1, 1.1);
    rocks([[-85.6, -21.6], [-88, -14.4], [-92.6, -7.8], [-99.4, -4.2], [-108, -2.8], [-113.6, -3.6]], 12, 1.7, 2.1);
    var LF = [R.L.leaf('#4b5431', .1), R.L.leaf('#5d5f36', .1), R.L.leaf('#3f4b2c', .1)];
    [[-66, -22.6], [-68.2, -21.2], [-63.4, -22.2], [-47.8, -27.4], [-44.6, -28.2], [-41.6, -27.8], [-79.4, -44.6], [-78.8, -52.6], [-86.8, -57], [-87.2, -49], [-86.8, -41.6], [-85.6, -11], [-82.4, -17.6], [-100.6, -3.8], [-106.8, -2.6], [-78.6, -12.4], [-123.6, -46], [-123.4, -50], [-124, -55], [-123.6, -61], [-124, -67]].forEach(function (p, c) { var s = .55 + (c * 7 % 5) * .13, g = land(p[0]); R.lathe(p[0] - OX, p[1] - OY, [[s * .6, 0], [s, s * .5], [s * .55, s * 1.05], [.05, s * 1.25]], 7, LF[c % 3], c * 1.7); });

    var res = R.finish();
    // small boxes on the middles of the map's own blocks: they go, the ground stays
    res.masks = [[-59.1, 1.8, -51.1, 14.8], [-111.7, -64.2, -97.4, -51.2], [-111.7, -30.8, -101.2, -17.8], [-111.7, -50, -97.4, -38.1], [-122.9, -78.1, -112.9, -65.1]].map(function (b) { return XA([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]); });
    // no trees of the map's own inside the walls, on the walks, among the poles and the rocks
    res.plants = [K.orient(XA([[-97.5, 26], [-86, 2], [-91, -1], [-114, -1], [-129, -22], [-129.5, -44], [-123, -45], [-123, -79.5], [-88, -79.5], [-78, -60], [-76, -36], [-60, -42], [-50, -41.5], [-44, -34.5], [-12, -38], [-10.5, -8.5], [-14, 5.5], [-29.5, 5.5], [-29.5, 19], [-38, 26], [-38, 43.5], [-41, 49.5], [-55.5, 49.5], [-55.5, 54.4], [-82, 54.4], [-84.4, 42], [-84.4, 27]]), true)];
    return res;
  }
});
})();
