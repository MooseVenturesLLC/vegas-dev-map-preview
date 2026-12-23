/* Landmark: the brick office building at 600 South Las Vegas Boulevard, corner of Bonneville Avenue. Not a project: no dot, no card.
   Sources and every figure: models/notes-600-south-lvb.md (2026-12-23).
   - Outline: as our own map draws it (open map data), read from our page on 2026-12-23, checked on the photographs.
   - Look and heights: two Wikimedia Commons photographs of 2022-03-29: one from the north-east (Las Vegas Boulevard and Bonneville sides), one from the
     north-west (its file name says "south side"; it shows the west and Bonneville sides).
   In no picture, left plain: the south side (only that its upper parking floor is open is seen, through the building) and the roof.
   Drawn in the building's own grid: u along Bonneville Avenue toward the east-south-east, v along Las Vegas Boulevard toward the north-north-east;
   0,0 where the planes of the upper west and south walls meet. The ground at the corners differs by about 0.8 m; the model stands on its middle. */
(function () {
'use strict';
VDMModels.define('L-600-south-lvb', {
  name: '600 South Las Vegas Boulevard',
  category: 'Non-Tourism',
  lng: -115.144999, lat: 36.163256,
  clear: 8, rot: -27.8,
  note: 'Outline: as our own map draws it (open map data), read from our page on 2026-12-23. Look and heights: two Wikimedia Commons photographs of 2022-03-29, from the north-east and ' +
    'the north-west (wall top 30 m, measured by us). The SOUTH side is in no picture: plain brick, with the open parking floor that is seen through the building. ASSUMED: the roof, the inside of the parking floors.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#80543f', glass: '#22384f', coat: .4, light: '#ffe2ae' } });
    var U = 35.88, V = 43.29, WU = 2.8, WV = 4.16, OU = -.07, OV = -1.43, RT = 2.73, i, k;
    function g(u, v) { return [u - U / 2, v - V / 2]; }
    function zz(y) { return y <= -.29 ? 0 : y + .3; }
    var ZU = 11.26, ZP = 30.04, ZT = 30.2, ROW = [];               // foot and top of the office floors, tower tops, window rows
    for (k = 3; k >= 0; k--) ROW.push([13.09 + 3.665 * k, 14.85 + 3.665 * k]);

    /* the kit's brick look mixes in pale mortar from afar and turned mauve in the blue shade; the block look keeps its red (as the justice center's base) */
    var BRICK = R.L.stoneBlock('#7d4a38'), BRW = R.L.stoneBlock('#7d4e3f'), BRT = BRICK, BR2 = R.L.stoneBlock('#744434'), JNT = R.L.paint('#4f2c21', .01), PALE = R.L.paint('#a9a196', .02), SILL = R.L.paint('#8f9498', .02), MULL = R.L.paint('#39434d', .02), REV = R.L.paint('#4a2b20', .01),
      CEIL = R.L.paint('#4d463e', .01), FLOOR = R.L.paint('#7f796f', .01), BACK = R.L.paint('#26211d', .01), DARK = R.L.paint('#1b1816', .01), COL = R.L.paint('#a39c8f', .02), BARS = R.L.paint('#5e3127', .01), LOUV = R.L.paint('#b39c64', .02),
      GALV = R.L.paint('#8f9292', .02), RED = R.L.paint('#8c3a33', .02), RED2 = R.L.paint('#4d2620', .01), DOOR = R.L.paint('#8b9096', .02), DOOR2 = R.L.paint('#a3a7aa', .02), ROOF = R.L.paint('#8a857b', .01), WALK = R.L.paint('#989187', .01), LAMP = R.L.light('#ffe6bd', .9);
    function gl(lit, alb) { return R.facade('glass', { H: 60, lit: lit, albedo: alb, coat: .4, light: '#ffe2ae' }); }
    var GLASS = [gl(.06, '#22384f'), gl(.14, '#20354b'), gl(.08, '#253b53')], SHOP = gl(.3, '#20282d');

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function F(u0, v0, u1, v1) { return face(g(u0, v0), g(u1, v1)); }
    function flat(f, s0, s1, o, y0, y1, L) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], zz(y0), zz(y1), L, zz(y0), s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], zz(y0), zz(y1), L, zz(y0), 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], zz(y), L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under, back) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); if (back) R.walls([f.at(s1, o0), f.at(s0, o0)], zz(y0), zz(y1), L, zz(y0), 0, true); }
    function cap(pts, y, L, down) { R.cap(K.orient(pts.map(function (p) { return g(p[0], p[1]); }), true), [], zz(y), L, down); }
    /* corners [u, v, height] */
    function poly(q, L, o) { R.facePoly(q.map(function (p) { return [g(p[0], p[1]), zz(p[2])]; }), L, o); }
    var run = 0; function pane(f, s0, s1, o, y0, y1, L) { if (s1 - s0 < .02) return; run += 1; R.walls([f.at(s0, o), f.at(s1, o)], zz(y0), zz(y1), L, zz(y0) - 7.45, .12 + 4.5 * (Math.floor(run / 3) % 97) + 1.5 * (run % 3), true); }

    /* the upper walls (o = 0) and, a step out, the parking floors' walls in line with the towers */
    var S = F(0, 0, U, 0), E = F(U, 0, U, V), N = F(U, V, 0, V), W = F(0, V, 0, 0);
    function nu(u) { return U - u; } function wv(v) { return V - v; }

    /* ================= four office floors ================= */
    var DG = .16;
    function office(f, a, b, first, step, joints, BRICK) {
      var y = ZP, m; ROW.forEach(function (r) { flat(f, a, b, 0, r[1], y, BRICK); y = r[0];
        lid(f, a, b, -DG, 0, r[1], REV, true); lid(f, a, b, -DG, 0, r[0], SILL); flat(f, a, b, .012, r[0] - .07, r[0], SILL);
        var c = [a]; for (m = 0; m < 40; m++) { var s = first + step * m; if (s > a + .1 && s < b - .1) c.push(s); } c.push(b);
        for (m = 1; m < c.length; m++) { pane(f, c[m - 1], c[m], -DG, r[0], r[1], GLASS[Math.floor(R.rand() * 3)]); if (m > 1) flat(f, c[m - 1] - .035, c[m - 1] + .035, -DG + .03, r[0], r[1], MULL); }
        flat(f, a, b, -DG + .035, r[1] - .08, r[1], MULL); });
      flat(f, a, b, 0, ZU, y, BRICK);
      joints.forEach(function (s) { var t = ZP; ROW.concat([[ZU, ZU]]).forEach(function (r) { flat(f, s - .032, s + .032, .03, r[1], t, JNT); t = r[0] - .07; }); });
    }
    office(N, nu(33.7), nu(2.2), nu(31.84) - 1.64, 1.64, [nu(26.58), nu(20.46), nu(13.83)], BRICK);
    office(E, 1.2, V - 1.2, .05, 1.626, [], BRICK);
    office(W, 1.2, V - 1.2, wv(40.41) - 1.626, 1.626, [wv(33.76), wv(25.74), wv(17.53), wv(9.46)], BRW);
    // the south side, in no picture: plain brick with faint floor joints
    flat(S, 2.2, 33.7, 0, ZU, ZP, BRICK); ROW.forEach(function (r) { flat(S, 2.2, 33.7, .03, r[0] - 1.02, r[0] - .97, JNT); });
    // the vent under the first office floor, west side
    for (i = 0; i < 6; i++) flat(W, wv(25.72), wv(17.53), .03, 11.4 + i * .085, 11.45 + i * .085, LOUV); flat(W, wv(25.72), wv(17.53), .015, 11.38, 11.92, BACK);
    cap([[0, 0], [U, 0], [U, V], [0, V]], ZU, CEIL, true);
    // wall top, roof (assumed: plain, 1 m down) and the thin mast that both photographs show
    [S, E, N, W].forEach(function (f) { lid(f, 0, f.l, -.3, 0, ZP, PALE); flat(f, 1, f.l - 1, .03, ZP - .12, ZP + .01, PALE); R.walls([f.at(f.l, -.3), f.at(0, -.3)], zz(29), zz(ZP), BR2, zz(29), 0, true); });
    cap([[.3, .3], [U - .3, .3], [U - .3, V - .3], [.3, V - .3]], 29, ROOF); var am = g(13.6, 28.2); R.box(am[0], am[1], zz(29), .12, .12, 9.7, 0, GALV, GALV);

    /* ================= the round corner towers ================= */
    [[OU, OV], [U - OU, OV], [U - OU, V - OV], [OU, V - OV]].forEach(function (q) { var c = g(q[0], q[1]);
      R.lathe(c[0], c[1], [[RT, 0], [RT, zz(ZT - .12)]], 36, BRT); R.lathe(c[0], c[1], [[RT + .04, zz(ZT - .12)], [RT + .04, zz(ZT)], [RT + .04, zz(ZT)], [.02, zz(ZT) + .03]], 36, PALE);
      R.lathe(c[0], c[1], [[RT - .28, zz(ZT) + .03], [.02, zz(ZT) + .05]], 36, ROOF); });

    /* ================= two open parking floors ================= */
    var BT = 8.72, BB = 6.5, LT = 5.25, LB = 3.05, D2 = 7.6, TH = .3, IN = 7;
    var Sb = F(OU, -WV, U - OU, -WV), Eb = F(U + WU, OV, U + WU, V - OV), Nb = F(U - OU, V + WV, OU, V + WV), Wb = F(-WU, V - OV, -WU, OV);
    function eb(v) { return v - OV; } function nb(u) { return U - OU - u; } function wb(v) { return V - OV - v; }
    // Bonneville and the Boulevard: two brick bands, upright bars in the slot between them
    [Nb, Eb].forEach(function (f) { bar(f, 0, f.l, -TH, 0, BB, BT, BRICK, true, true); bar(f, 0, f.l, -TH, 0, LB, LT, BRICK, true); flat(f, 0, f.l, -2.6, LT, BB, BACK); lid(f, 0, f.l, -2.6, -TH, LT, DARK); lid(f, 0, f.l, -2.6, -TH, BB, CEIL, true);
      for (var s = .3; s < f.l - .3; s += .22) flat(f, s, s + .1, -.12, LT, BB, BARS); });
    [[Nb, nb(20.46)], [Nb, nb(13.83)]].forEach(function (q) { flat(q[0], q[1] - .032, q[1] + .032, .03, BB, BT, JNT); flat(q[0], q[1] - .032, q[1] + .032, .03, LB, LT, JNT); });
    // the south side below the open floor, in no picture: plain
    bar(Sb, 0, Sb.l, -TH, 0, -.3, BT, BRICK, false, true); [LB, LT, BB].forEach(function (z) { flat(Sb, 0, Sb.l, .03, z - .025, z + .025, JNT); });
    // the main deck, and the ceiling lamps under the offices
    cap([[IN, -WV], [U - OU, -WV], [U + WU, OV], [U + WU, V - OV], [U - OU, V + WV], [OU, V + WV], [-WU, V - OV], [-WU, 33.9], [IN, 33.9]], D2, FLOOR);
    var CU0 = IN, CU1 = U - IN, CV0 = IN, CV1 = V - IN; [F(CU0, CV0, CU1, CV0), F(CU1, CV0, CU1, CV1), F(CU1, CV1, CU0, CV1), F(CU0, CV1, CU0, CV0)].forEach(function (f) { flat(f, 0, f.l, 0, LB, ZU, BACK); });
    [[N, [nu(27), nu(18), nu(9)]], [E, [9, 17, 25, 33]], [W, [wv(37), wv(29), wv(21), wv(13)]], [S, [10, 18, 26]]].forEach(function (q) { q[1].forEach(function (s) { var p = q[0].at(s, -3); R.box(p[0], p[1], zz(ZU) - .1, .9, .9, .08, 0, LAMP, LAMP); }); });
    // concrete posts, a hand behind the office wall
    [22.2, 14].forEach(function (u) { var p = g(u, V - .6); R.box(p[0], p[1], zz(D2), .73, .7, ZU - D2, 0, COL, COL); });
    [11.9, 19.8, 27.8, 35.8].forEach(function (v) { var p = g(U - .6, v); R.box(p[0], p[1], zz(D2), .7, .7, ZU - D2, 0, COL, COL); });
    [10.8, 18.8, 26.7, 34.6].forEach(function (v) { var p = g(.6, v); R.box(p[0], p[1], zz(5), .7, .7, ZU - 5, 0, COL, COL); });

    /* west: the ramp. The upper band runs level, then climbs to the south and stops; the lower band climbs under it and closes the corner */
    var V1 = 33.9, V2 = 9.2, X = -WU, XI = X + TH, OUTW = { toward: [-1, 0, 0] }, INW = { toward: [1, 0, 0] }, UP = { toward: [0, 0, 1] }, DN = { toward: [0, 0, -1] }, cen = V - OV;
    function belt(va, vb, ta, tb, ba, bb) { poly([[X, va, ba], [X, vb, bb], [X, vb, tb], [X, va, ta]], BRW, OUTW); poly([[XI, va, ba], [XI, vb, bb], [XI, vb, tb], [XI, va, ta]], BRW, INW); poly([[X, va, ta], [XI, va, ta], [XI, vb, tb], [X, vb, tb]], BRW, UP); }
    belt(cen, V1, 8.89, 8.89, 7.33, 7.33); belt(V1, V2, 8.89, 10.26, 7.33, 8.62); poly([[X, V2, 8.62], [XI, V2, 8.62], [XI, V2, 10.26], [X, V2, 10.26]], BRW, { toward: [0, -1, 0] });
    poly([[XI, V1, 7.75], [IN, V1, 7.75], [IN, V2, 9.1], [XI, V2, 9.1]], FLOOR, UP); poly([[X, V1, 7.33], [IN, V1, 7.33], [IN, V2, 8.62], [X, V2, 8.62]], CEIL, DN); poly([[X, cen, 7.33], [IN, cen, 7.33], [IN, V1, 7.33], [X, V1, 7.33]], CEIL, DN); poly([[XI, V2, 8.62], [IN, V2, 8.62], [IN, V2, 9.1], [XI, V2, 9.1]], COL, { toward: [0, -1, 0] });
    belt(cen, V1, 6.15, 6.15, LB, LB); belt(V1, 9.3, 6.15, 7.57, LB, LB); var ZS0 = 4.78, ZS1 = 5.9; flat(Wb, wb(9.3), Wb.l, 0, ZS1, 7.6, BRW); flat(Wb, wb(9.3), Wb.l, 0, LB, ZS0, BRW); lid(Wb, wb(9.3), Wb.l, -TH, 0, 7.6, BRW); R.walls([Wb.at(Wb.l, -TH), Wb.at(wb(9.3), -TH)], zz(ZS1), zz(7.6), BRW, 0, 0, true);
    flat(Wb, wb(9.3), Wb.l, -2, ZS0, ZS1, BACK); lid(Wb, wb(9.3), Wb.l, -2, 0, ZS0, DARK); lid(Wb, wb(9.3), Wb.l, -2, 0, ZS1, REV, true); side(Wb, wb(9.3), -2, 0, ZS0, ZS1, REV);
    poly([[XI, cen, 5], [IN, cen, 5], [IN, V1, 5], [XI, V1, 5]], FLOOR, UP); poly([[XI, V1, 5], [IN, V1, 5], [IN, 9.3, 6.45], [XI, 9.3, 6.45]], FLOOR, UP); cap([[XI, 9.3], [IN, 9.3], [IN, -WV + TH], [OU, -WV + TH], [XI, OV]], 6.45, FLOOR);
    R.walls([g(IN, CV0), g(IN, -WV + TH)], zz(6.45), zz(D2), COL, 0, 0, true);
    [[Wb, wb(33.76)], [Wb, wb(17.5)]].forEach(function (q) { flat(q[0], q[1] - .032, q[1] + .032, .03, LB, 6.1, JNT); });

    /* ================= the ground floor, set back under the parking floors ================= */
    cap([[OU, -WV], [U - OU, -WV], [U + WU, OV], [U + WU, V - OV], [U - OU, V + WV], [OU, V + WV], [-WU, V - OV], [-WU, OV]], LB, CEIL, true);
    cap([[OU, -WV], [U - OU, -WV], [U + WU, OV], [U + WU, V - OV], [U - OU, V + WV], [OU, V + WV], [-WU, V - OV], [-WU, OV]], -.22, WALK);
    function shop(f, a, b, o, y0, y1, n) { flat(f, a, b, o, y0 - .3, y0, REV); for (var j = 0; j < n; j++) { var s0 = a + (b - a) * j / n, s1 = a + (b - a) * (j + 1) / n; pane(f, s0, s1, o, y0, y1 - .5, SHOP); pane(f, s0, s1, o, y1 - .5, y1, SHOP); if (j) flat(f, s0 - .04, s0 + .04, o + .03, y0, y1, MULL); } flat(f, a, b, o + .035, y1 - .54, y1 - .46, MULL); }
    // Bonneville: brick, two glazed fronts, planters, the way in for cars beside the west tower
    var og = 1.1; flat(N, nu(34), nu(32), og, -.3, LB, BR2); shop(N, nu(32), nu(25.1), og, 0, 2.35, 7); flat(N, nu(32), nu(25.1), og, 2.35, LB, REV); flat(N, nu(25.1), nu(20), og, -.3, LB, BR2); shop(N, nu(20), nu(17.7), og, 0, 2.55, 2); flat(N, nu(20), nu(17.7), og, 2.55, LB, REV); flat(N, nu(17.7), nu(14), og, -.3, LB, BR2);
    [[34.3, 30.5], [27.3, 22.7], [16, 14]].forEach(function (q) { bar(Nb, nb(q[0]), nb(q[1]), -.7, -.05, -.3, .25, BR2, false, true); });
    side(N, nu(14), -4, WV - .02, -.3, LB, BR2, true); side(N, nu(13.5), WV - .7, WV - .02, -.3, LB, BR2); side(N, nu(13.5), -4, WV - .7, -.3, LB, BACK); flat(Nb, nb(14), nb(13.5), -.01, -.3, LB, BRICK); flat(N, nu(13.5), nu(-1.6), -4, -.3, LB, BACK); side(N, nu(-1.6), -4, 2.9, -.3, LB, BACK);
    // the Boulevard: glass by the corner tower, a brick wall, a pier, the open car floor
    shop(E, 22.3, V, 0, .1, 2.95, 13); flat(E, 12.7, 22.3, 0, -.3, LB, BR2); flat(E, 17.4, 17.47, .012, -.3, LB, JNT); bar(Eb, eb(12.1), eb(12.7), -WU, 0, -.3, LB, BRICK); flat(E, -1, 12.1, -4, -.3, LB, BACK); side(E, 12.1, -4, 0, -.3, LB, BACK);
    bar(Eb, eb(23.3), eb(42), -.25, 0, -.3, .3, BR2, false, true); [.55, .95].forEach(function (h) { bar(Eb, eb(23.4), eb(31), -.15, -.1, h + .25, h + .3, GALV, true, true); }); for (i = 0; i < 5; i++) { var rp = Eb.at(eb(23.4 + 1.9 * i), -.125); R.box(rp[0], rp[1], zz(.3), .06, .06, .97, 0, GALV, GALV); }
    // the west: fenced bays, dark behind; a wide shutter in a red frame at the south end
    flat(Wb, wb(46.2), wb(9.3), -1.2, -.3, LB, BACK); [41.1, 36.9, 33.8, 30.84, 27.4, 24.96, 22.55, 20.1, 17.7, 15.67, 13.78, 11.7, 9.75].forEach(function (v) { flat(Wb, wb(v) - .05, wb(v) + .05, -.05, -.3, LB, GALV); }); [[2.93, 3.03], [-.12, -.05]].forEach(function (q) { flat(Wb, wb(43), wb(9.5), -.04, q[0], q[1], GALV); });
    flat(Wb, wb(9.4), wb(9.15), -.02, -.3, LB, RED); flat(Wb, wb(9.15), wb(.78), -.02, 2.57, LB, RED); flat(Wb, wb(.92), wb(.72), -.02, -.3, 2.57, RED); flat(Wb, wb(.72), wb(-.7), -.03, -.3, 2.57, RED2); flat(Wb, wb(.72), wb(-1), -.02, 2.57, LB, RED);
    flat(Wb, wb(9.15), wb(.92), -.2, -.3, 1.35, DOOR); flat(Wb, wb(9.15), wb(.92), -.2, 1.35, 2.3, DOOR2); flat(Wb, wb(9.15), wb(.92), -.2, 2.3, 2.57, DARK);

    var r = R.finish();
    r.masks = [K.orient([[OU, -WV], [U - OU, -WV], [U + WU, OV], [U + WU, V - OV], [U - OU, V + WV], [OU, V + WV], [-WU, V - OV], [-WU, OV]].map(function (q) { return g(q[0], q[1]); }), true)];
    if (/[?&]lmstats=(1|600)/.test(location.search)) console.log('LMSTATS L-600-south-lvb tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
