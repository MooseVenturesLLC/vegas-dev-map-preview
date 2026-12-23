/* Landmark: Molasky Corporate Center, 100 North City Parkway, an office tower standing on a long parking garage, by the freeway.
   Not a project: no dot, no card. Sources and every figure: models/notes-molasky-center.md (2026-12-23).
   - Outlines: OpenStreetMap ways 397861269 (tower) and 544016659 (garage).
   - Heights: our own reading of three photographs fitted together (tower 69 m, garage 24.4 m); no published figure is used.
   - Look: three Wikimedia Commons photographs (south-west, south-east, north) and one from the developer (north-west).
   Drawn in the building's own grid: u along the south front toward the east-north-east, v back from it, 0,0 at the tower's south-west corner. */
(function () {
'use strict';
VDMModels.define('L-molasky-center', {
  name: 'Molasky Corporate Center',
  category: 'Non-Tourism',
  lng: -115.14835, lat: 36.17408,
  clear: 8, rot: 14.48,
  note: 'Outlines: OpenStreetMap ways 397861269 and 544016659 (saved 2026-12-22). Heights measured by us on three Wikimedia Commons photographs fitted together ' +
    '(tower 69 m, garage 24.4 m). Look: those three and one photograph from the developer: all four sides of the tower, the south, west and most of the north side of ' +
    'the garage. ASSUMED: the garage\'s stepped east end and the far part of its north side (in no picture, plain), its roof, the depth of the recesses.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#c3b9a6', glass: '#1f5a62', coat: .5, light: '#ffe2ae' } });
    function g(u, v) { return [u - 56.26, v - 23.07]; }
    var ZT = 69.05, ZB = 65.57, ZS = 31.9, ZG = 24.35, ZD = 23.1, FL = 4.235, WT = 65.52, i, k, n;

    var CREAM = R.L.paint('#c2b8a5', .02), CRM2 = R.L.paint('#b0a48c', .02), JNT = R.L.paint('#978c79', .01), COP = R.L.paint('#cfc7b7', .02), COL = R.L.paint('#c6c4bd', .03), SOF = R.L.paint('#a59c8c', .02),
      LINE = R.L.paint('#a9b1a6', .02), MUL = R.L.paint('#86a092', .02), DARK = R.L.paint('#14181b', .01), BLACK = R.L.paint('#0c0e10', .01), METAL = R.L.paint('#a7afb4', .02), SCREEN = R.L.paint('#cbc5b7', .02), PANEL = R.L.paint('#8d959b', .02),
      DECK = R.L.paint('#827e76', .01), ROOF = R.L.concrete(.01, '#b9b6ae'), WHITE = R.L.paint('#d9d9d4', .02), SOLAR = R.L.paint('#1f2a3c', .03);
    /* glass: plain dark colours, not mirrors (a mirror turns cream or plum in the low sun) */
    var SPAN, VIS, TEAL, PANE, DEEP, CREAMS = [CREAM, R.L.paint('#cfc09f', .02)], LIT = R.facade('glass', { H: 80, lit: .8, albedo: '#2b7f74', coat: .15, light: '#ffdba0' });
    function P2(list) { return list.map(function (h) { return R.L.paint(h, .02); }); }
    /* the blue sky light of the shaded south and east sides turns a true teal blue, so those two sides are painted a step greener and the cream a step warmer */
    var SETS = [[P2(['#0d4a52', '#0f525a']), P2(['#2b7f8c', '#22707e', '#358d98']), R.L.paint('#48a89f', .03), P2(['#1f5d6b', '#194f5e', '#27697a']), P2(['#0d3640', '#114450'])],
      [P2(['#0b4c38', '#0d543f']), P2(['#2b7f62', '#227056', '#358d6e']), R.L.paint('#4bab84', .03), P2(['#1f5d4e', '#194f43', '#276958']), P2(['#0d362c', '#114438'])]];
    function shade(on) { var q = SETS[on ? 1 : 0]; SPAN = q[0]; VIS = q[1]; TEAL = q[2]; PANE = q[3]; DEEP = q[4]; CREAM = CREAMS[on ? 1 : 0]; }
    shade(true);
    var SHOP = R.facade('glass', { H: 8, lit: .5, albedo: '#1f3438', coat: .3, light: '#ffe2ae' });

    /* a face from A to B, its outside on the right hand: at(s, o) = s along it, o out from it */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { return [A[0] + x * s + y * (o || 0), A[1] + y * s - x * (o || 0)]; } }; }
    function F(u0, v0, u1, v1) { return face(g(u0, v0), g(u1, v1)); }
    function flat(f, s0, s1, o, y0, y1, L, vb) { if (s1 - s0 > .005 && y1 - y0 > .005) R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, L, vb == null ? y0 : vb, s0, true); }
    function side(f, s, o0, o1, y0, y1, L, toStart) { R.walls(toStart ? [f.at(s, o0), f.at(s, o1)] : [f.at(s, o1), f.at(s, o0)], y0, y1, L, y0, 0, true); }
    function lid(f, s0, s1, o0, o1, y, L, down) { R.cap([f.at(s0, o1), f.at(s1, o1), f.at(s1, o0), f.at(s0, o0)], [], y, L, down); }
    function bar(f, s0, s1, o0, o1, y0, y1, L, under) { flat(f, s0, s1, o1, y0, y1, L); side(f, s0, o0, o1, y0, y1, L, true); side(f, s1, o0, o1, y0, y1, L); lid(f, s0, s1, o0, o1, y1, L); if (under) lid(f, s0, s1, o0, o1, y0, L, true); }
    function cap(pts, y, L, down) { R.cap(K.orient(pts.map(function (p) { return g(p[0], p[1]); }), true), [], y, L, down); }
    function litPane(f, s0, s1, o, y0, y1) { R.walls([f.at(s0, o), f.at(s1, o)], y0, y1, LIT, y0 - 7.45, .12 + 4.5 * Math.floor(R.rand() * 40), true); }
    function pick(a) { return a[Math.floor(R.rand() * a.length) % a.length]; }

    /* the curtain wall: every floor a clear band 1.7 m high under a line of small panes, then two rows of dark panels; thin pale fins between */
    function curtain(f, s0, s1, o, z0, z1, pw, dim, litP) {
      function clip(a, b, L, fn) { a = Math.max(a, z0); b = Math.min(b, z1); if (b - a > .05) (fn || function (y0, y1) { flat(f, s0, s1, o, y0, y1, L); })(a, b); }
      for (var k = -2; k < 10; k++) { var t = 61.2 - FL * k; if (t - FL > z1 || t < z0) continue;
        clip(t - .57, t, dim ? DEEP[1] : VIS[0]);
        clip(t - 1.7, t - .57, null, function (y0, y1) { var s = s0; while (s < s1 - .01) { var e = Math.min(s1, s + pw * (1 + Math.floor(R.rand() * 4))); if (s1 - e < pw * .6) e = s1; if (R.rand() < (litP == null ? .05 : litP)) litPane(f, s, e, o, y0, y1); else flat(f, s, e, o, y0, y1, pick(dim ? DEEP : VIS)); s = e; } });
        clip(t - FL, t - 1.7, dim ? DEEP[0] : SPAN[(k + 2) % 2]);
        [t, t - .57, t - 1.7, t - 2.95].forEach(function (z, j) { if (z > z0 + .1 && z < z1 - .1) flat(f, s0, s1, o + (j === 1 ? .03 : .07), z - .05, z + (j === 1 ? .03 : .06), LINE); }); }
      var m = Math.max(1, Math.round((s1 - s0) / pw)); for (var i = 1; i < m; i++) { var s = s0 + (s1 - s0) * i / m; flat(f, s - .025, s + .025, o + .02, z0, z1, dim ? DEEP[0] : SPAN[1]); }
    }
    /* joints of the cream panels */
    function joints(f, s0, s1, zs, us, z0, z1) { zs.forEach(function (z) { flat(f, s0, s1, .012, z - .03, z + .03, JNT); }); us.forEach(function (s) { flat(f, s - .03, s + .03, .012, z0, z1, JNT); }); }

    /* ================= the tower: the cream part ================= */
    var S = F(0, 0, 64, 0), W = F(.02, 21.2, .02, 0), E = F(64, 0, 64, 20.9), D3 = 3.5;
    /* a wall with one window strip a floor; strips = function(row) -> list of [s0, s1, height] from the same top line */
    function strips(f, a, b, z0, rows, list, pw, bright) {
      var top = ZB; for (var r = 0; r < rows; r++) { var t = WT - FL * r, q = list(r), low = t; flat(f, a, b, 0, t, top, CREAM);
        q.forEach(function (w) { var y0 = t - w[2], y1 = w[3] ? t - 1.97 : t; flat(f, a, w[0], 0, y0, y1, CREAM); flat(f, w[1], b, 0, y0, y1, CREAM); low = y0; });
        q.forEach(function (w) { var o = -.16, s = w[0]; if (w[3]) { flat(f, w[0], w[1], o, t - w[2], t - 1.97, PANE[1]); }
          else { flat(f, w[0], w[1], o, t - .72, t, bright ? TEAL : PANE[2]); while (s < w[1] - .01) { var e = Math.min(w[1], s + pw * (1 + Math.floor(R.rand() * 4))); if (w[1] - e < pw * .6) e = w[1]; if (R.rand() < .05) litPane(f, s, e, o, t - 1.97, t - .72); else flat(f, s, e, o, t - 1.97, t - .72, pick(PANE)); s = e; } flat(f, w[0], w[1], o + .03, t - .76, t - .69, LINE); }
          var m = Math.round((w[1] - w[0]) / pw), y1 = w[3] ? t - 1.97 : t; for (var i = 1; i < m; i++) { var c = w[0] + (w[1] - w[0]) * i / m; flat(f, c - .03, c + .03, o + .03, t - w[2], y1, MUL); }
          if (w[3]) flat(f, w[0], w[1], o + .03, t - 2.01, t - 1.94, LINE);
          lid(f, w[0], w[1], o, 0, t - w[2], CRM2); lid(f, w[0], w[1], o, 0, t, CRM2, true); side(f, w[0], o, 0, t - w[2], t, CRM2); side(f, w[1], o, 0, t - w[2], t, CRM2, true); });
        top = low; }
      flat(f, a, b, 0, z0, top, CREAM);
    }
    // south: strips that step one pane to the west with every floor down
    strips(S, 0, 37.4, ZS, 8, function (r) { return [[.1, 35.07, 1.97], [10.75 - 1.115 * r, 33.02 - 1.115 * r, 2.93, 1]]; }, 1.115, true);
    shade(false); strips(W, 0, 21.2, ZS, 8, function () { return [[21.2 - 16.1, 21.1, 1.97]]; }, 1.15);
    shade(true); strips(E, 10.15, 20.9, ZG, 8, function () { return [[12.6, 19.65, 1.97]]; }, 1.175);
    var jz = []; for (k = 0; k < 8; k++) jz.push(WT - FL * k - 2.98 - .62);
    joints(S, 0, 37.4, jz, [9.35, 18.7, 28], ZS, WT); joints(S, 0, 64, [67.9, 66.7], [9.35, 18.7, 28, 37.4, 46.4, 55.2], ZB, ZT - .2); joints(W, 0, 21.2, jz.concat([67.9, 66.7]), [2.6], ZS, ZT - .2); joints(E, 10.15, 20.9, jz.concat([30.5, 28.2, 26]), [11.4], ZG, ZT - .2); joints(E, 0, 20.9, [67.9, 66.7], [5.2, 10.15], ZB, ZT - .2);
    [[S, 0, 64], [W, 0, 21.2], [E, 0, 20.9]].forEach(function (q, j) { shade(j !== 1); flat(q[0], q[1], q[2], 0, ZB, ZT, CREAM); bar(q[0], q[1] - .05, q[2] + .05, -.4, .06, ZT - .14, ZT + .03, COP); });
    // its west foot: glass flush with the wall, cream beyond; the corner stands open on its columns
    shade(false); flat(W, 0, 5.5, 0, ZG - 1, ZS, CREAM);
    function lattice(f, s0, s1, o, z0, z1, n) { var w = (s1 - s0) / n, zs = [z0, 26.4, 27.5, 29.05, 30.4, z1]; for (var j = 0; j < 5; j++) for (var i = 0; i < n; i += 2) { var e = Math.min(n, i + 2); if (R.rand() < .14) litPane(f, s0 + i * w, s0 + e * w, o, zs[j], zs[j + 1]); else flat(f, s0 + i * w, s0 + e * w, o, zs[j], zs[j + 1], j > 2 ? pick(DEEP) : pick(PANE)); }
      for (j = 1; j < 5; j++) flat(f, s0, s1, o + .03, zs[j] - .05, zs[j] + .05, LINE); for (i = 0; i <= n; i++) flat(f, Math.max(s0, s0 + i * w - .04), Math.min(s1, s0 + i * w + .04), o + .035, z0, z1, LINE); }
    lattice(W, 5.5, 21.2 - D3, 0, ZG - 1, ZS, 10);
    shade(true); var SG = F(0, D3, 44.7, D3); lattice(SG, 0, 37.4, 0, ZG - 1, ZS, 24); cap([[0, 0], [37.4, 0], [37.4, D3], [0, D3]], ZS, SOF, true);
    for (i = 0; i < 9; i++) { var p = g(1.3 + 4.43 * i, .62); R.cyl(p[0], p[1], .53, ZD, ZS, 14, COL); }
    // the recess beside it: dark glass, lines on every floor, cream returns
    curtain(SG, 37.4, 44.7, 0, ZD, ZB, 1.5, true, .06); R.walls([g(37.4, 0), g(37.4, D3)], ZS, ZB, CREAM, 0, 0, true); cap([[37.4, 0], [64, 0], [64, 10.15], [62.5, 10.15], [62.5, D3], [37.4, D3]], ZB, SOF, true);

    /* ================= the glass bay at the south-east corner, open floors with round columns above and below it ================= */
    var BZ0 = 26.66, BZ1 = 62.66, BS = F(44.7, -.02, 64.05, -.02), BE = F(64.05, -.02, 64.05, 10.15), BW = F(44.7, D3, 44.7, -.02);
    curtain(BS, 0, BS.l, 0, BZ0, BZ1, 1.5); curtain(BE, 0, BE.l, 0, BZ0, BZ1, 1.25); curtain(BW, 0, BW.l, 0, BZ0, BZ1, 1.2, true);
    [BS, BE].forEach(function (f) { bar(f, 0, f.l, -.3, .1, BZ1 - .05, BZ1 + .06, LINE); }); cap([[44.7, 0], [64, 0], [64, 10.15], [62.5, 10.15], [44.7, D3]], BZ1 - .02, DECK); cap([[44.7, 0], [64, 0], [64, 10.15], [44.7, 10.15]], BZ0, SOF, true);
    [[ZD, BZ0], [BZ1 - .02, ZB]].forEach(function (q, j) { var a = F(44.7, D3, 62.5, D3), b = F(62.5, D3, 62.5, 10.15); [a, b].forEach(function (f) { var m = Math.round(f.l / 3); for (var i = 0; i < m; i++) { if (R.rand() < .3) litPane(f, f.l * i / m, f.l * (i + 1) / m, 0, q[0], q[1]); else flat(f, f.l * i / m, f.l * (i + 1) / m, 0, q[0], q[1], pick(DEEP)); flat(f, f.l * i / m, f.l * i / m + .08, .03, q[0], q[1], MUL); } });
      for (var i = 0; i < 5; i++) { var p = g(45.5 + 4.42 * i, .72); R.cyl(p[0], p[1], .56, q[0], q[1], 14, COL); } p = g(63.2, 5.35); R.cyl(p[0], p[1], .56, q[0], q[1], 14, COL); });
    R.walls([g(62.5, 10.15), g(64, 10.15)], BZ1, ZB, CREAM, 0, 0, true); R.walls([g(62.5, 10.15), g(64, 10.15)], ZD, BZ0, CREAM, 0, 0, true);

    /* ================= the bowed north side, all glass, a deep slot in it, its west half on columns ================= */
    var bow = [], NB = 24; function bv(u) { var c = [[.5, 35.3], [18.3, 37.6], [30, 37.75], [40.6, 36.9], [50.3, 35.5], [59.6, 34], [69.5, 32.35]]; var t = (u - 35) / 34.5; return 37.6 - 1.45 * t - 3.78 * t * t + 0 * c.length; }
    var brk = []; for (i = 0; i <= 12; i++) brk.push(69.5 - (69.5 - 35.2) * i / 12); for (i = 1; i <= 3; i++) brk.push(35.2 - 7.8 * i / 3); for (i = 1; i <= 10; i++) brk.push(27.4 - 26.9 * i / 10);
    for (i = 0; i < brk.length; i++) bow.push([brk[i], bv(brk[i])]);
    shade(false); var SZ = 65.9;
    for (i = 0; i < bow.length - 1; i++) { var um = (bow[i][0] + bow[i + 1][0]) / 2, f = F(bow[i][0], bow[i][1], bow[i + 1][0], bow[i + 1][1]), inSlot = um < 35.2 && um > 27.4;
      if (inSlot) curtain(f, 0, f.l, 0, SZ, 68.9, 1.4); else curtain(f, 0, f.l, 0, um > 35 ? ZD : ZS, 68.9, 1.4);
      bar(f, 0, f.l, -.35, .08, 68.85, 69, LINE); }
    // the slot: glass set back, a post up its middle, a ledge at its foot
    var sb = F(35.2, 33.2, 27.4, 33.2), s1 = F(27.4, 33.2, 27.4, bv(27.4)), s2 = F(35.2, bv(35.2), 35.2, 33.2); curtain(sb, 0, sb.l, 0, ZD, SZ, 1.3, true, .2); curtain(s1, 0, s1.l, 0, ZD, SZ, 1.3, true); curtain(s2, 0, s2.l, 0, ZD, SZ, 1.3, true);
    cap([[27.4, 33.2], [35.2, 33.2], [35.2, bv(35.2)], [27.4, bv(27.4)]], SZ, COP, true); p = g(32.1, 36.2); R.box(p[0], p[1], ZD, .5, .5, SZ - ZD, 0, METAL, METAL); p = g(31.3, 36.6); R.box(p[0], p[1], 32.6, 7.6, 1.6, .7, 0, METAL, METAL);
    // west end of the bow, and its under side on columns
    var nw = bow[bow.length - 1], NWF = F(.5, nw[1], .5, 22.4), NE = F(64.8, 22.7, 69.5, bv(69.5)); curtain(NWF, 0, NWF.l, 0, ZS, 68.9, 1.4); bar(NWF, 0, NWF.l, -.35, .08, 68.85, 69, LINE); R.walls([g(.5, 22.4), g(2.2, 22.4)], ZS, 68.9, DEEP[0], 0, 0, true); R.walls([g(2.2, 22.4), g(2.2, 21.2)], ZD, 68.9, DARK, 0, 0, true); R.walls([g(2.2, 21.2), g(0, 21.2)], ZD, ZT, CRM2, 0, 0, true);
    shade(true); curtain(NE, 0, NE.l, 0, ZD, 68.9, 1.4); bar(NE, 0, NE.l, -.35, .08, 68.85, 69, LINE); var NS = F(62.6, 22.55, 64.8, 22.7); curtain(NS, 0, NS.l, 0, ZD, 68.9, 1.1); R.walls([g(63.5, 20.9), g(63.5, 22.6)], ZD, ZT, CRM2, 0, 0, true);
    var und = [[.5, 22.4]].concat([[27.4, 22.4]]); for (i = bow.length - 11; i < bow.length; i++) und.push(bow[i]); cap(und, ZS - .02, SOF, true);
    shade(false); var rb = F(27.4, 33.4, 4.2, 32.2), rw = F(4.2, 32.2, 4.2, 21.2); [rb, rw].forEach(function (f) { var m = Math.round(f.l / 2.8); for (var i = 0; i < m; i++) { if (R.rand() < .35) litPane(f, f.l * i / m, f.l * (i + 1) / m, 0, 27.6, ZS); else flat(f, f.l * i / m, f.l * (i + 1) / m, 0, 27.6, ZS, pick(PANE)); flat(f, f.l * i / m, f.l * i / m + .09, .03, ZD, ZS, MUL); } flat(f, 0, f.l, 0, ZD, 27.6, DEEP[1]); flat(f, 0, f.l, .03, 27.55, 27.7, LINE); });
    for (i = 0; i < 7; i++) { var cu = 25.5 - 4.05 * i; p = g(cu, bv(cu) - .85); R.cyl(p[0], p[1], .56, ZD, ZS, 14, COL); } [30.2, 26].forEach(function (v) { var p = g(1.3, v); R.cyl(p[0], p[1], .56, ZD, ZS, 14, COL); });

    /* the roof, its parapet, and the tall sloping screen round the plant */
    var top = [[.4, .4], [63.6, .4], [63.6, 21], [63.2, 22.9], [64.6, 23.1]]; bow.forEach(function (q) { top.push([Math.max(.9, Math.min(69, q[0])), q[1] - .4]); }); top.push([.9, 22.4], [.4, 21.2]);
    cap(top, ZT - 1.1, ROOF); var tr = K.orient(top.map(function (q) { return g(q[0], q[1]); }), true); R.walls(tr.slice().reverse(), ZT - 1.1, ZT - .05, CRM2, 0);
    var sc = [[4.3, 5.9], [61.4, 5.9], [61.4, 31.4], [50, 33], [38.6, 34.1], [21, 34.3], [4.3, 33]], st = [[4.3, 6.9], [61.4, 6.9], [61.4, 30.3], [50, 32], [38.6, 33.1], [21, 33.3], [4.3, 32]], z0 = ZT - 1.1, z1 = 73.7, mid = g(33, 20);
    for (i = 0; i < sc.length; i++) { var a = sc[i], c = sc[(i + 1) % sc.length], at = st[i], ct = st[(i + 1) % sc.length]; R.facePoly([g(a[0], a[1]).concat([z0]), g(c[0], c[1]).concat([z0]), g(ct[0], ct[1]).concat([z1]), g(at[0], at[1]).concat([z1])].map(function (q) { return [[q[0], q[1]], q[2]]; }), SCREEN, { from: [mid[0], mid[1], 70] }); }
    var si = K.offset(K.orient(st.map(function (q) { return g(q[0], q[1]); }), true), .3); R.walls(si.slice().reverse(), z0, z1, METAL, 0); for (i = 0; i < si.length; i++) { var o0 = K.offset(si, -.3); R.cap(K.orient([o0[i], o0[(i + 1) % si.length], si[(i + 1) % si.length], si[i]], true), [], z1, SCREEN); }
    [[14, 14, 8, 5, 3.2], [27, 14, 8, 5, 3.2], [41, 15, 9, 7, 2.6], [53, 17, 5, 9, 3], [20, 26, 12, 4, 2.2]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], z0, q[2], q[3], q[4], 0, METAL, R.L.plant(3)); });

    /* ================= the garage: cream panels, five rows of slots ================= */
    var RT = [21.25, 18.05, 14.83, 11.6, 8.3], SH = 1.22;
    /* a wall from z0 to z1 with open slots: list = [s0, s1, rows] */
    function slots(f, a, b, z0, z1, list, last) {
      var top = z1; RT.forEach(function (t, r) { var h = r === 4 && last ? last : SH, q = list.filter(function (w) { return !w[2] || w[2].indexOf(r) >= 0; }), x = a; flat(f, a, b, 0, t, top, CREAM); q.forEach(function (w) { flat(f, x, w[0], 0, t - h, t, CREAM); x = w[1]; }); flat(f, x, b, 0, t - h, t, CREAM); top = t - h;
        q.forEach(function (w) { flat(f, w[0], w[1], -.9, t - h, t, BLACK); lid(f, w[0], w[1], -.9, 0, t - h, CRM2); lid(f, w[0], w[1], -.9, 0, t, DARK, true); side(f, w[0], -.9, 0, t - h, t, CRM2); side(f, w[1], -.9, 0, t - h, t, CRM2, true); }); });
      flat(f, a, b, 0, z0, top, CREAM);
    }
    var gz = [22.75, 21.55, 19.45, 18.35, 16.25, 15.1, 13, 11.9, 9.8, 8.6, 6.6];
    function coping(f, a, b, z) { bar(f, a, b, -.3, .07, z - .12, z + .04, COP); }
    var GL = F(-3.72, -1.1, 37.45, -1.1), GR = F(44.75, 0, 122, 0), GW = F(-3.72, 21.4, -3.72, -1.1);
    shade(true); slots(GL, 0, GL.l, 5.9, ZG, [[5.08, 12.78], [14.03, 21.67], [23.03, 30.62], [31.94, 39.55]]); joints(GL, 0, GL.l, gz, [4.3, 13.4, 22.35, 31.3], 6, ZG); coping(GL, -.05, GL.l, ZG);
    slots(GR, 0, GR.l, 5.9, ZG, [[1.45, 9.12], [28.65, 35.75], [37.05, 43.85], [45, 51.75], [53.1, 59.9], [61.15, 67.95], [69.2, 71.95]], 1.15); joints(GR, 0, GR.l, gz, [9.5, 18.6, 27.85, 36.4, 44.3, 52.3, 60.3, 68.5], 6, ZG); coping(GR, 0, GR.l, ZG); flat(GR, 27.8, 27.95, .014, 6, ZG, JNT);
    shade(false); slots(GW, 0, GW.l, 5.9, ZG, [[21.4 - 14.4, 21.4 - 7.2], [21.4 - 5.4, 21.4 - 3.8]]); joints(GW, 0, GW.l, gz, [4.8, 14.8], 6, ZG); coping(GW, 0, GW.l, ZG);
    shade(true); R.walls([g(37.45, -1.1), g(37.45, 0)], 0, ZG, CRM2, 0, 0, true);
    // the glass stair front in the middle of the south side
    var ST = F(37.45, 0, 44.75, 0); for (k = 0; k < 15; k++) { var y0 = 8.4 + k * 1.063; flat(ST, 0, ST.l, -.05, y0, y0 + 1.063, SPAN[k % 2]); flat(ST, 0, ST.l, .03, y0 - .04, y0 + .05, LINE); } [2.4, 4.9].forEach(function (s) { flat(ST, s - .03, s + .03, .02, 8.4, ZG, DEEP[1]); }); coping(ST, 0, ST.l, ZG);
    flat(ST, 0, ST.l, -3.5, 0, 8.4, DARK); lid(ST, 0, ST.l, -3.5, 0, 8.4, DARK, true); side(ST, 0, -3.5, 0, 0, 8.4, CRM2); side(ST, ST.l, -3.5, 0, 0, 8.4, CRM2, true);
    // the west side north of it: a glass stair edge, then the wall back at the tower's line, a cut corner
    shade(false); var gs = F(-3.72, 23.6, -3.72, 21.4), gn = F(-.1, 23.6, -3.72, 23.6); flat(gs, 0, 2.2, 0, 0, 26.6, SPAN[0]); flat(gn, 0, gn.l, 0, 0, 26.6, SPAN[0]); for (k = 0; k < 14; k++) { flat(gs, 0, 2.2, .03, 1.9 * k + .9, 1.9 * k + 1, LINE); flat(gn, 0, gn.l, .03, 1.9 * k + .9, 1.9 * k + 1, LINE); }
    var hb = F(-3.72, 21.4, -3.72, 11), hs = F(-3.72, 11, -.4, 11), he = F(-.4, 11, -.4, 23.6); flat(hb, 0, hb.l, 0, ZG, 26.2, PANE[1]); for (i = 0; i < 9; i++) flat(hb, i * 1.27, i * 1.27 + .07, .02, ZG, 26.2, MUL); flat(hs, 0, hs.l, 0, ZD, 26.6, COP); flat(he, 0, he.l, 0, ZD, 26.6, CREAM); bar(hb, -2.2, hb.l + .1, -.3, .08, 26.15, 26.65, COP); cap([[-3.72, 11], [-.4, 11], [-.4, 23.6], [-3.72, 23.6]], 26.6, ROOF);
    var GX = F(-.1, 45.7, -.1, 23.6), GD = F(11.4, 51.4, -.1, 45.7), GT = F(26.7, 51.3, 11.4, 51.4), GE1 = F(26.8, 55.3, 26.7, 51.3);
    slots(GX, 0, GX.l, 0, ZG, [[5.6, 8.4], [10.2, 17.2]]); joints(GX, 0, GX.l, gz.concat([4.4, 2.2]), [9.3, 18], 0, ZG); coping(GX, 0, GX.l, ZG);
    slots(GD, 0, GD.l, 0, ZG, [[5.8, 11.6, [2, 3, 4]]]); joints(GD, 0, GD.l, gz.concat([4.4, 2.2]), [], 0, ZG); coping(GD, 0, GD.l, ZG); bar(GD, .7, 12.1, .1, .75, 15.2, 23.9, PANEL, true); flat(GD, 1, 11.8, .78, 15.5, 23.6, R.L.paint('#a9aca4', .02));   // the hoarding on the cut corner, left blank
    flat(GT, 0, GT.l, 0, 0, ZG, CREAM); joints(GT, 0, GT.l, gz.concat([4.4, 2.2]), [7.6], 0, ZG); coping(GT, 0, GT.l, ZG); slots(GE1, 0, GE1.l, 0, ZG, [[.7, 3.2]]); coping(GE1, 0, GE1.l, ZG);
    // the freeway side: level rows to the west, sloping ones beside the ramp, a lower edge east of it
    var N = F(156.9, 57, 26.8, 55.3), ZL = 22, e = N.l - (95.9 - 26.8); function nu(u) { return 156.9 - u; }
    slots(N, nu(87), N.l, 0, ZG, [[nu(78.9), nu(72.1)], [nu(70.7), nu(63.1)], [nu(61.9), nu(54.4)], [nu(49.5), nu(45.9)], [nu(44.6), nu(37.3)], [nu(36), nu(28.6)]]); flat(N, e, nu(87), 0, 0, ZG, CREAM); flat(N, 0, e, 0, 0, ZL, CREAM);
    joints(N, e, N.l, gz.concat([4.4, 2.2]), [nu(94.9), nu(87.3), nu(79.5), nu(71.4), nu(62.4), nu(50.8), nu(45.2), nu(36.6)], 0, ZG); joints(N, 0, e, gz.slice(1).concat([4.4, 2.2]), [8, 16, 24, 32, 40, 48, 54], 0, ZL); coping(N, e, N.l, ZG); coping(N, 0, e, ZL);
    function slope(u0, u1, z0, z1, d0, d1) { var a = N.at(nu(u0), .03), b = N.at(nu(u1), .03); R.facePoly([[a, z0], [b, z1], [b, z1 - d1], [a, z0 - d0]], BLACK, { asGiven: false, toward: [-.25, .97, 0] }); }
    [0, 3.2, 6.45, 9.7].forEach(function (d, j) { slope(86.7, 80.1, 21.2 - d - (j ? .05 * j : 0), 21.15 - d, .74 + (j ? .5 : 0), 1.12); if (j < 3) { slope(94.6, 87.9, 18.86 - d, 18.52 - d, 1.2, 1.2); slope(102.5, 95.8, 19.29 - d, 19.01 - d, 1.25, 1.25); } });
    // its stepped east end, in no picture: plain
    var est = [[122, 0], [122, 5], [127.8, 5.2], [127.8, 15], [137.4, 15.1], [137.5, 18.4], [141.3, 18.5], [157.2, 37.8], [156.9, 57]];
    shade(true); for (i = 0; i < est.length - 1; i++) { f = F(est[i][0], est[i][1], est[i + 1][0], est[i + 1][1]); flat(f, 0, f.l, 0, 0, i ? ZL : ZG, CREAM); coping(f, 0, f.l, i ? ZL : ZG); if (i > 2) joints(f, 0, f.l, [18.35, 15.1, 11.9, 8.6], [], 0, ZL); }

    /* the roof decks: the upper one level with the tower's garden, the lower one north-east (assumed) */
    var up = [[-3.5, -.9], [37.45, -.9], [37.45, .2], [121.8, .2], [121.8, 18.4], [95.9, 18.4], [95.9, 56], [27, 55.1], [26.9, 51.1], [11.4, 51.2], [.1, 45.6], [.1, 23.6], [-3.5, 23.6]], lo = [[121.8, 5.2], [127.6, 5.4], [127.6, 15.2], [137.2, 15.3], [137.3, 18.6], [141.2, 18.7], [157, 37.9], [156.7, 56.8], [95.9, 56], [95.9, 18.4], [121.8, 18.4]];
    cap(up, ZD, DECK); cap(lo, ZL - 1.1, DECK); R.walls([g(121.8, 5), g(121.8, 18.4), g(95.9, 18.4), g(95.9, 56.1)], ZL - 1.1, ZG, CREAM, 0, 0, true); R.walls([g(95.7, 56.1), g(95.7, 18.2), g(121.6, 18.2), g(121.6, .2)], ZD, ZG, CRM2, 0, 0, true);
    var ur = [[121.8, .28], [44.75, .28]], pl = [[37.45, -.8], [-3.42, -.8], [-3.42, 11]]; [ur, pl, [[.2, 23.6], [.2, 45.5], [11.5, 51.1], [27, 51], [27, 55], [95.9, 55.9]]].forEach(function (q) { R.walls(q.map(function (p) { return g(p[0], p[1]); }), ZD, ZG, CRM2, 0, 0, true); });
    function stripe(u0, v0, u1, v1, z) { cap([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], z, LINE); }
    [[5.4, 73, 120.5, ZD + .03], [36, 73, 94, ZD + .03]].forEach(function (q) { for (var u = q[1]; u < q[2]; u += 2.75) stripe(u - .06, q[0] - 5, u + .06, q[0], q[3]); }); [[24, 98, 138], [42, 98, 155], [51, 98, 155]].forEach(function (q) { for (var u = q[1]; u < q[2]; u += 2.75) stripe(u - .06, q[0] - 5, u + .06, q[0], ZL - 1.07); });
    // solar panels on single posts along the south edge
    var so = F(72, .3, 121.5, .3); R.facePoly([[so.at(0, 0), 26.5], [so.at(so.l, 0), 26.5], [so.at(so.l, -5.5), 26.15], [so.at(0, -5.5), 26.15]], SOLAR, { toward: [0, 0, 1] }); R.facePoly([[so.at(0, 0), 26.3], [so.at(so.l, 0), 26.3], [so.at(so.l, -5.5), 25.95], [so.at(0, -5.5), 25.95]], METAL, { down: true }); flat(so, 0, so.l, .02, 26.25, 26.52, WHITE); R.walls([so.at(0, -5.5), so.at(0, 0)], 26.05, 26.45, WHITE, 0, 0, true);
    for (i = 1; i < 17; i++) { var sx = so.at(i * so.l / 17, 0), sy = so.at(i * so.l / 17, -5.5); R.member([sx[0], sx[1], 26.54], [sy[0], sy[1], 26.19], .07, .04, METAL); } for (i = 0; i < 7; i++) { p = g(73.4 + 7.8 * i, 2.8); R.box(p[0], p[1], ZD, .3, .3, 2.9, 0, METAL, METAL); }
    [[83.8, 12.9], [89, 39.6], [110, 12.9]].forEach(function (q) { var p = g(q[0], q[1]); R.box(p[0], p[1], ZD, .14, .14, 5.8, 0, DARK, DARK); R.box(p[0], p[1], ZD + 5.8, 1.6, .3, .12, 0, DARK, DARK); });
    // planting along the north and west edge of the deck, a tall evergreen on each side
    [[[26, 50], [13, 50]], [[92, 54.3], [60, 53.9]], [[60, 53.9], [28.5, 53.6]]].forEach(function (q) { R.hedge(q.map(function (p) { return g(p[0], p[1]); }), ZD, 1.6, 1.7); });
    var LF = [R.L.leaf('#3f5a34', .4), R.L.leaf('#56713c', .4)]; function evergreen(u, v, h, r) { var p = g(u, v); R.cyl(p[0], p[1], .16, ZD, ZD + 1.6, 5, DARK); R.lathe(p[0], p[1], [[r * .35, ZD + 1], [r, ZD + h * .22], [r * .86, ZD + h * .42], [r * .62, ZD + h * .64], [r * .34, ZD + h * .84], [.03, ZD + h]], 9, LF[0]); }
    evergreen(69.2, 4.5, 10.4, 1.9); evergreen(30, 47.5, 9.5, 2.6); [[40, 51.5], [47, 51.8], [54, 52], [62, 52.4], [70, 52.6], [78, 52.8], [20, 47.5], [12, 46.5], [5, 42.5]].forEach(function (q, j) { var p = g(q[0], q[1]), h = 3.2 + 1.8 * R.rand(); R.cyl(p[0], p[1], .09, ZD, ZD + 1.4, 5, DARK); R.lathe(p[0], p[1], [[.3, ZD + 1.1], [1.2, ZD + h * .55], [.95, ZD + h * .82], [.05, ZD + h]], 7, LF[1]); });

    /* the foot: shops behind a long flat metal canopy, glazed fronts to the east */
    flat(GL, 0, GL.l, 0, 4.5, 5.9, PANEL); flat(GL, 0, GL.l, 0, 0, .35, CRM2); [[1, 8], [10, 17.5], [19.3, 26], [27.4, 34.2]].forEach(function (q) { var m = 5; for (var i = 0; i < m; i++) { var a = q[0] + (q[1] - q[0]) * i / m, b = q[0] + (q[1] - q[0]) * (i + 1) / m; R.walls([GL.at(a, 0), GL.at(b, 0)], .35, 4.5, SHOP, .35 - 7.45, .12 + 4.5 * Math.floor(R.rand() * 40), true); flat(GL, a, a + .09, .03, .35, 4.5, LINE); } });
    [[0, 1], [8, 10], [17.5, 19.3], [26, 27.4], [34.2, GL.l]].forEach(function (q) { flat(GL, q[0], q[1], 0, .35, 4.5, PANEL); }); flat(GW, 0, 9, 0, 0, 5.9, CRM2); flat(GW, 13.8, GW.l, 0, 0, 5.9, PANEL); flat(GW, 9, 13.8, 0, 4.2, 5.9, PANEL); flat(GW, 9, 13.8, -.8, 0, 4.2, SHOP, -7.45); side(GW, 9, -.8, 0, 0, 4.2, CRM2); side(GW, 13.8, -.8, 0, 0, 4.2, PANEL, true);
    bar(GL, 0, GL.l, 0, 2.6, 5.82, 6.12, METAL, true); bar(GW, 1, GW.l + 2.6, 0, 2.4, 5.82, 6.12, METAL, true); bar(ST, 0, ST.l + .2, 0, 3.5, 5.82, 6.12, METAL, true); bar(GR, 0, 28.6, 0, 2.8, 5.82, 6, METAL, true); for (i = 0; i < 24; i++) { var q0 = GR.at(.6 + i * 1.2, 2.75), q1 = GR.at(.6 + i * 1.2, .05); R.member([q0[0], q0[1], 6.05], [q1[0], q1[1], 6.9], .09, .09, METAL); }
    var win = [[10.6, 17.6], [18.9, 24.4], [29.2, 32.6], [33.9, 39.1], [41.5, 53.6], [53.6, 66.4]], x = 0; win.forEach(function (q) { flat(GR, x, q[0], 0, 0, 5.9, CREAM); flat(GR, q[0], q[1], 0, 4.9, 5.9, CREAM); flat(GR, q[0], q[1], 0, 0, .5, CRM2); var m = Math.round((q[1] - q[0]) / 1.35); for (var i = 0; i < m; i++) { var a = q[0] + (q[1] - q[0]) * i / m, b = q[0] + (q[1] - q[0]) * (i + 1) / m; R.walls([GR.at(a, 0), GR.at(b, 0)], .5, 4.9, SHOP, .5 - 7.45, .12 + 4.5 * Math.floor(R.rand() * 40), true); flat(GR, a - .04, a + .04, .03, .5, 4.9, WHITE); } [1.6, 2.7, 3.8].forEach(function (z) { flat(GR, q[0], q[1], .03, z - .04, z + .04, WHITE); }); x = q[1]; }); flat(GR, x, GR.l, 0, 0, 5.9, CREAM);

    // the date palms of the photographs along the south front
    [[-4.7, 0], [-.5, 0], [4, 0], [8.1, 0], [12.4, 0], [16.4, 0], [68.8, 0], [75.3, 0], [81.4, 0], [87.8, 0], [94.4, 0], [102, 0], [109.7, 0], [117.4, 0]].forEach(function (q) { var p = g(q[0], -7); R.palm(p[0], p[1], { h: 10.5 + R.rand() }); });

    var r = R.finish();
    r.masks = [K.offset(K.orient([[-3.72, -1.1], [37.45, -1.1], [37.45, 0]].concat(est, [[26.8, 55.3], [26.7, 51.3], [11.4, 51.4], [-.1, 45.7], [-.1, 23.6], [-3.72, 23.6]]).map(function (q) { return g(q[0], q[1]); }), true), -.15)];
    if (/[?&]lmstats=(1|molasky)/.test(location.search)) console.log('LMSTATS L-molasky-center tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
