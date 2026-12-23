/* Landmark: 302 East Carson Avenue, an office tower of 1965 at Carson Avenue and 3rd Street, beside the D. Not a project: no dot, no card.
   Sources and every figure: models/notes-302-east-carson.md (2026-12-22).
   - Outline: OpenStreetMap way 180482467 (the base), City of Las Vegas Downtown_Building_Heights FID 3844 (the tower's shape).
   - Heights: the same city layer, tower 140 ft, base 30 ft. Roof screen, brick end and stair block: measured on the photographs, 45 m
     (the city says 150 ft, 45.7 m).
   - Look: four Wikimedia Commons photographs of 2022-03-28 and 29: the long north side (day and night), the west end, and the south side with
     the west end. Floors, bays, panes, the fins of the screen and the holes in the roof screen are counted on them.
   In no picture: the east side (plain). */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-302-east-carson', {
  name: '302 East Carson Avenue',
  category: 'Non-Tourism',
  lng: -115.1435589, lat: 36.1686301,     // the tower's middle, on the downtown street grid of l-the-d.js
  clear: 12, rot: -27.9,
  note: 'Outline: OpenStreetMap way 180482467 and City of Las Vegas open data (FID 3844). Heights: the city layer, tower 140 ft, base 30 ft (read ' +
    '2026-12-22); roof screen and stair block measured by us on the photographs, 45 m. Look: Wikimedia Commons photographs of the north, west and ' +
    'south sides, 2022-03-28 and 29. East side plain: no picture shows it. Left off: the temporary graphics on the ground floor.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#d9d6cf', glass: '#1c2430', coat: .4, light: '#ffe6b8' } });
    /* the grid of l-the-d.js (u along Carson Avenue toward the east-south-east, v toward Fremont Street), moved to this tower's middle */
    var U0 = -2, V0 = -116.85; function g(u, v) { return [u - U0, v - V0]; }
    var UW = -22.2, UE = 18.25, VS = -130.5, VN = -103.2;                 // the tower
    var BW = -23.3, BE = 18.6, BS = -139.6, BN = -93.8;                    // the walls of the base, inside its screen
    var ZF = 140 * FT, ZB = 30 * FT, ZR = 45.1, ZC = 45.3, ST = 3.55, ZL = 37.6;      // frame, base, roof screen, stair block, storey, first ledge

    var WHITE = R.L.paint('#d3d2cd', .02), LIP = R.L.paint('#dcdbd6', .02), SPAN = R.L.paint('#c6c5c0', .02), SCR = R.L.paint('#dcdbd6', .02), BRICK = R.L.paint('#d2d1cc', .02),
      RIB = R.L.paint('#cdc9bf', .02), SEAM = R.L.paint('#a5a198', .01), RIBJ = R.L.paint('#b7b4ab', .01), COURSE = R.L.paint('#c4c1b9', .01), GL = R.L.paint('#131d30', .02), BLIND = R.L.paint('#2c4249', .02), MUL = R.L.paint('#666b70', .02),
      DARK = R.L.paint('#15181d', .01), LIT = R.facade('glass', { H: 24, lit: .85, albedo: '#1c222b', coat: .2, light: '#ffe2a6' }), ROOF = R.L.roof(.34), RTOP = R.L.concrete(.01, '#aaa69c'), PAN = R.L.paint('#3b3e42', .02), PANJ = R.L.paint('#2c2e32', .01),
      PEB = R.L.paint('#6d7074', .02), PIERCE = R.L.paint('#8d8a83', .01), HOLE = R.L.paint('#3a3a3a', .01);

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function flat(f, s0, s1, o, y0, y1, L) { R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, y0 - .9, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, 0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    /* a solid bar on a face; under: draw its underside too */
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }

    var south = face(g(UW, VS), g(UE, VS)), north = face(g(UE, VN), g(UW, VN)), west = face(g(UW, VN), g(UW, VS)), east = face(g(UE, VS), g(UE, VN));

    /* ================= one bay of nine floors: glass set deep, a sill wall and a lip that stands out under each floor of windows ================= */
    var DG = .8, DS = .42;
    function zb(k) { return ZL - ST * k; }
    function bay(f, s0, s1, n, blankTop) {
      var w = (s1 - s0) / n, k, i, top = ZF - 1.35;
      flat(f, s0, s1, -DG, ZB, top, GL); side(f, s0, -DG, 0, ZB, top, WHITE); side(f, s1, -DG, 0, ZB, top, WHITE, true); lid(f, s0, s1, -DG, 0, top, SPAN, true);
      for (k = 0; k < 9; k++) {
        var b = zb(k), sill = b + .88, head = k ? zb(k - 1) : top, tr = head - (head - sill) * .33;
        flat(f, s0 - .05, s1 + .05, .07, b, b + .4, LIP); lid(f, s0, s1, -DS, .07, b + .4, LIP); lid(f, s0, s1, -DG, .07, b, SPAN, true);
        flat(f, s0, s1, -DS, b + .4, sill, SPAN); lid(f, s0, s1, -DG, -DS, sill, LIP);
        if (blankTop && k === 0) { flat(f, s0, s1, -.45, sill, head, WHITE); for (i = 1; i < n; i++) flat(f, s0 + i * w - .035, s0 + i * w + .035, -.43, sill, head, SEAM); continue; }
        for (i = 0; i < n; i++) { var a = s0 + i * w, r = R.rand(), lit = r < (k === 4 || k === 6 ? .5 : .05);           // the two floors lit in the night photograph
          if (lit) flat(f, a + .05, a + w - .05, -DG + .02, sill + .05, tr, LIT); else if (k > 1 && R.rand() < .42) flat(f, a + .05, a + w - .05, -DG + .02, sill + .05, tr - .1, BLIND);
          if (i) flat(f, a - .035, a + .035, -DG + .06, sill, head, MUL); }
        flat(f, s0, s1, -DG + .05, tr - .035, tr + .035, MUL);
      }
    }
    /* the beam over the top floor: square panels and one long joint; posts run through it */
    function beam(f, s0, s1, n) { flat(f, s0, s1, 0, ZF - 1.35, ZF, WHITE); flat(f, s0, s1, .02, ZF - .98, ZF - .94, SEAM); for (var i = 0; i <= n; i++) { var s = s0 + (s1 - s0) * i / n; if (i && i < n) flat(f, s - .02, s + .02, .02, ZF - 1.35, ZF, SEAM); } }
    function post(f, s0, s1) { bar(f, s0, s1, -.1, .1, ZB, ZF, WHITE); }

    // the long sides: columns 7 m apart, the end bays a little narrower (five panes there, six in the others)
    var cols = [-16, -9, -2, 5, 12], h = .24;
    function longSide(f, toS, list, blanks) {
      list.forEach(function (c, j) { var a = Math.min(toS(c[0]), toS(c[1])), b = Math.max(toS(c[0]), toS(c[1])); bay(f, a, b, c[2], blanks && blanks[j]); beam(f, a, b, c[2]); });
    }
    longSide(south, function (u) { return u - UW; }, [[UW + .75, -16 - h, 5], [-16 + h, -9 - h, 6], [-9 + h, -2 - h, 6], [-2 + h, 5 - h, 6], [5 + h, 11.2, 5]], [0, 0, 1, 1, 1]);
    longSide(north, function (u) { return UE - u; }, [[UW + .75, -16 - h, 5], [-16 + h, -9 - h, 6], [-9 + h, -2 - h, 6], [-2 + h, 5 - h, 6], [5 + h, 12 - h, 6], [12 + h, UE - .75, 5]]);
    cols.forEach(function (c, i) { if (i < 4) post(south, c - h - UW, c + h - UW); post(north, UE - c - h, UE - c + h); });
    // corner posts, notched
    post(south, 0, .75); post(north, UE - UW - .75, UE - UW); post(north, 0, .75);

    /* ================= the west end: a blank white brick panel higher than the frame, two thin pierced strips, one glass bay each side ================= */
    var B0 = 7.2, B1 = 20.1, L = west.l;
    [[.65, 6.1], [L - 6.1, L - .65]].forEach(function (q) { bay(west, q[0], q[1], 5); beam(west, q[0], q[1], 5); });
    [[0, .65], [6.1, 6.5], [L - 6.5, L - 6.1], [L - .65, L]].forEach(function (q) { flat(west, q[0], q[1], .02, ZB, ZF, WHITE); });
    [[6.5, B0], [B1, L - 6.5]].forEach(function (q) { flat(west, q[0], q[1], -.05, ZB, ZF, PIERCE);
      var w = (q[1] - q[0]) / 3; for (var z = ZB + .2; z < ZF - .2; z += .34) for (var i = 0; i < 3; i++) flat(west, q[0] + w * (i + .2), q[0] + w * (i + .8), -.03, z, z + .21, HOLE); });
    bar(west, B0, B1, -.45, .06, ZB, 44.9, BRICK); R.walls([west.at(B1, -.45), west.at(B0, -.45)], ZF - .3, 44.9, BRICK, 0, 0, true);
    for (var z0 = ZB + 1.2; z0 < 44.6; z0 += 1.2) flat(west, B0 + .02, B1 - .02, .075, z0, z0 + .03, COURSE);

    /* ================= the east side, in no picture: plain; and the blank stair block at the south-east corner ================= */
    flat(east, 0, east.l, 0, 0, ZF, WHITE);
    R.box(g(15.1, 0)[0], g(0, (VS - .15 - 110.2) / 2)[1], ZB, 6.6, 20.45, ZC - ZB, 0, BRICK, RTOP);
    flat(south, 33.4, 33.9, .1, ZB, ZC - .25, WHITE); side(south, 33.4, -.8, .1, ZB, ZC - .25, WHITE, true);

    /* ================= the roof and its two tall ribbed screens, with their square openings (the sky shows through them) ================= */
    R.cap([g(UW, VS), g(UE, VS), g(UE, VN), g(UW, VN)], [], ZF - .35, ROOF);
    [[north, 0, north.l], [west, 0, 6.5], [west, L - 6.5, L], [east, 20.4, east.l]].forEach(function (q) { var f = q[0]; R.walls([f.at(q[2], -.35), f.at(q[1], -.35)], ZF - .35, ZF, WHITE, 0, 0, true); lid(f, q[1], q[2], -.35, 0, ZF, LIP); });
    function screen(f, s0, s1, o, holes) {
      var HY0 = ZF + .22, HY1 = ZF + .74, xs = [s0]; holes.forEach(function (c) { xs.push(c - .36, c + .36); }); xs.push(s1);
      [[o, 0], [o - .14, 1]].forEach(function (p) { function q(a, b, y0, y1) { if (p[1]) R.walls([f.at(b, p[0]), f.at(a, p[0])], y0, y1, RIB, 0, 0, true); else flat(f, a, b, p[0], y0, y1, RIB); }
        q(s0, s1, HY1, ZR); q(s0, s1, ZF - .35, HY0); for (var i = 0; i < xs.length; i += 2) q(xs[i], xs[i + 1], HY0, HY1); });
      side(f, s0, o - .14, o, ZF - .35, ZR, RIB, true); side(f, s1, o - .14, o, ZF - .35, ZR, RIB); lid(f, s0, s1, o - .14, o, ZR, LIP);
      for (var s = s0 + 1; s < s1 - .2; s += 1) { var cut = holes.some(function (c) { return Math.abs(s - c) < .46; }); flat(f, s - .07, s + .07, o + .015, cut ? HY1 : ZF, ZR, RIBJ); }
    }
    screen(south, 0, 33.4, 0, [-19.7, -12.8, -5.9, 1.9, 9].map(function (u) { return u - UW; }));
    screen(north, .85, 37, -2, [9.9, .6, -2.4, -6.7, -10.7, -13.4, -17.2].map(function (u) { return UE - u; }));
    R.box(g(-19.9, 0)[0], g(0, -119.55)[1], ZF - .35, 4.1, 6.5, 2.4, 0, BRICK, RTOP);                        // the stair head behind the brick panel (city, FID 3852)
    [[-11, -118, 2.6, 2.6, 1.5], [-7.4, -118, 2.6, 2.6, 1.5], [-1, -114.5, 3.4, 2.4, 1.7], [5.5, -118, 2.4, 2.4, 1.3]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], ZF - .35, q[2], q[3], q[4], 0, R.L.paint('#9b9d9e', .01), R.L.plant(1)); });

    /* ================= the base: three storeys, its upper wall behind the screen, the ground floor set back between white piers ================= */
    var bn = face(g(BE, BN), g(BW, BN)), bw = face(g(BW, BN), g(BW, BS)), bs = face(g(BW, BS), g(BE, BS)), be = face(g(BE, BS), g(BE, BN));
    R.cap([g(BW, BS), g(BE, BS), g(BE, BN), g(BW, BN)], [[g(UW + .8, VS + .8), g(UW + .8, VN - .8), g(UE - .8, VN - .8), g(UE - .8, VS + .8)]], ZB, R.L.concrete(.01, '#b9b5ab'));
    function foot(f, wins, piers) {
      flat(f, 0, f.l, 0, 3.95, 4.5, WHITE); lid(f, 0, f.l, -1.3, 0, 3.95, SPAN, true); flat(f, 0, f.l, -.12, 4.5, 8.5, SPAN); flat(f, 0, f.l, 0, 8.5, ZB, WHITE); lid(f, 0, f.l, -.12, 0, 4.5, LIP); lid(f, 0, f.l, -.12, 0, 8.5, SPAN, true);
      wins.forEach(function (w) { flat(f, w[0], w[1], -.1, 5.3, 8.1, DARK); for (var s = w[0] + 1.15; s < w[1] - .3; s += 1.15) flat(f, s - .03, s + .03, -.09, 5.3, 8.1, MUL); });
      flat(f, 0, f.l, -1.3, 0, 3.95, PEB); for (var s = 1.6; s < f.l; s += 1.6) flat(f, s - .03, s + .03, -1.28, 0, 3.95, DARK); flat(f, 0, f.l, -1.27, 2.5, 2.56, DARK);
      piers.forEach(function (p) { bar(f, p - .42, p + .42, -1.3, -.05, 0, 3.95, WHITE); });
    }
    var np = cols.map(function (c) { return BE - c; }).reverse(), nw = [], pv = .7; np.concat([bn.l - .3]).forEach(function (p) { nw.push([pv, p - .5]); pv = p + .5; });
    foot(bn, nw, [.45].concat(np, [bn.l - .45]));
    function vv(v) { return BN - v; }
    foot(bw, [[.7, vv(-103) - .5], [vv(-103) + .5, vv(-109)], [vv(-117), vv(-123.6)], [vv(-124.5), vv(-130)], [vv(-131), vv(BS) - .6]], [.45, vv(-103), vv(-109.6), vv(-117), vv(-124), vv(-130.5), vv(BS) - .45]);
    flat(bw, vv(-115.2), vv(-116.1), -.09, 4.5, 8.5, PIERCE); for (var hz = 4.62; hz < 8.4; hz += .34) for (var hi = 0; hi < 3; hi++) flat(bw, vv(-115.2) + .3 * (hi + .2), vv(-115.2) + .3 * (hi + .8), -.07, hz, hz + .21, HOLE);
    flat(bw, vv(-119.3), vv(-120.9), -1.24, 0, 2.7, DARK);                                                     // the doorway on 3rd Street
    // the south wall: plain white brick, a hand high over the roof; a lower piece at its west end; one joint; the rail on it toward the east
    bar(bs, 1.7, bs.l, -.3, 0, 0, ZB + .35, BRICK); R.walls([bs.at(bs.l, -.3), bs.at(1.7, -.3)], ZB, ZB + .35, BRICK, 0, 0, true); flat(bs, 0, 1.7, -.3, 2.9, ZB - .3, WHITE); flat(bs, 0, 1.7, -1.2, 0, 2.9, PEB); lid(bs, 0, 1.7, -1.2, -.3, 2.9, SPAN, true);
    flat(bs, 1.72, bs.l, .012, 3.35, 3.4, SEAM); for (var y = 1; y < ZB; y += 1.1) flat(bs, 1.72, bs.l, .01, y, y + .025, COURSE);
    [.35, .68, 1].forEach(function (r) { var a = bs.at(17.4, -.15), b = bs.at(20.2, -.15), c = bs.at(34.5, -.15); R.member([a[0], a[1], ZB + .4], [b[0], b[1], ZB + .35 + r], .06, .06, LIP); R.member([b[0], b[1], ZB + .35 + r], [c[0], c[1], ZB + .35 + r], .06, .06, LIP); });
    for (var s = 20.2; s < 35; s += 2.4) { var rp = bs.at(s, -.15); R.box(rp[0], rp[1], ZB + .35, .07, .07, 1.03, 0, LIP, LIP); }
    flat(be, 0, be.l, 0, 0, ZB, WHITE);

    /* ================= the screen of interlocking concrete pieces: fins 0.59 m apart in groups of twelve, short shelves between them, every second row
       moved over by one fin; six rows and five between. Counted: west, six and a half groups; north, five and a half at each end ================= */
    var S0 = 3.15, S1 = 9.5, STEP = 1.17, OUT = .95;
    function lattice(f, start, groups, p, gap) {
      var s = start; groups.forEach(function (n) {
        for (var i = 0; i < n; i++) bar(f, s + i * p - .085, s + i * p + .085, OUT - .3, OUT, S0, S1, SCR, true);
        for (var r = 0; r < 11; r++) for (i = r % 2; i < n - 1; i += 2) bar(f, s + i * p - .15, s + (i + 1) * p + .15, OUT - .3, OUT + .13, S1 - .28 - r * STEP / 2, S1 - .18 - r * STEP / 2, SCR, true);
        // the arms that tie the group back to the wall
        [0, n - 1].forEach(function (i) { [8.75, 4.2].forEach(function (y) { bar(f, s + i * p - .07, s + i * p + .07, 0, OUT - .3, y, y + .16, SCR, true); }); });
        s += (n - 1) * p + gap; });
    }
    var pw = .59, gp = .85; lattice(bw, -.6, [6, 12, 12, 12, 12, 12, 12], pw, gp);
    var pn = (BE + .1 - BW + .8 - 6 * gp) / 65; lattice(bn, -.1, [6, 12, 12, 12, 12, 12, 6], pn, gp);

    /* the dark pierced panel at the Carson Avenue corner, with 302 down its edge in orange */
    var P0 = 1, P1 = 6.6, PO = OUT + .75, PB = 2.3, PT = 10.6;
    bar(bn, P0, P1, PO - .12, PO, PB, PT, PAN, true); R.walls([bn.at(P1, PO - .12), bn.at(P0, PO - .12)], PB, PT, PAN, 0, 0, true);
    for (var j = 1; j < 6; j++) flat(bn, P0 + j * .81 - .02, P0 + j * .81 + .02, PO + .012, PB, PT, PANJ);
    [[P0 + .4, 0], [P1 - .4, 0]].forEach(function (q) { [9, 3.9].forEach(function (y) { bar(bn, q[0] - .06, q[0] + .06, 0, PO - .12, y, y + .14, PAN, true); }); });
    [['3', 9.03], ['0', 6.4], ['2', 3.76]].forEach(function (q) { var c = bn.at(P1 - .8, PO); R.letters3D(c[0], c[1], q[1] - .75, 1.5, Math.PI, { name: q[0], style: 'painted', albedo: '#d2601c', font: '500', depth: .1, out: .06, rows: 14 }); });

    var out = R.finish();
    out.masks = [K.offset([g(-24.3, -140.6), g(18.7, -140.6), g(18.7, -92.7), g(-24.3, -92.7)], -.3)];
    if (/[?&]lmstats=(1|302)/.test(location.search)) console.log('LMSTATS L-302-east-carson tris ' + out.stats.tris + ' calls ' + out.stats.calls);
    return out;
  }
});
})();
