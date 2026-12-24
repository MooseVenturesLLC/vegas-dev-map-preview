/* Landmark: Caesars Palace's new tall sign at the north-west corner of the Boulevard and Flamingo Road, 89109 (unveiled 1 July 2026): a stone-clad pier with the lit laurel mark, a tall four-sided screen, the frieze with CAESARS PALACE in red, a pitched roof with a round gold medallion on both faces.
   Sources, every figure and its error: models/notes-caesars-sign.md (2026-12-24).
   - Sizes: written on the sign maker's own drawing for the county: 210 feet tall, 62 wide at the roof, screen 52.5 by 135 by 12 feet, pier 18 wide and 44 high, medallion 20 feet, roof 12 feet 10 inches deep.
   - Look: after the maker's picture of the finished sign (south and east faces); north and west as the drawing shows them, alike.
   - The screen shows a soft plain red glow only, never an advertisement or a picture. The medallion carries the gold laurel and head of the drawing.
   It stands INSIDE the Strip's box: its list entry carries "box": 1 and no drop point (see the notes).
   Metres east (x) and north (y) of the point; the two broad faces look south and north. */
(function () {
'use strict';
VDMModels.define('L-caesars-sign', {
  name: 'Caesars Palace sign', category: 'Tourism',
  lng: -115.173259, lat: 36.115154,
  clear: 0, rot: 0, drape: false,
  note: 'The new sign at its published sizes, after the maker\'s drawing and a picture of the finished sign. Its place comes from the drawing\'s site plan, good to about 3 metres. ' +
    'The screens show a plain red glow on purpose. The north and west faces follow the drawing, not a picture.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: 'precast' }), P = R.L.paint, i, FT = .3048;
    var ST = P('#a39c90', .2, '#fff0dc'), STL = P('#b3aca0', .24, '#fff0dc'), STD = P('#857e74', .1, '#fff0dc'), JOINT = P('#5f5a53', .01), DK = P('#232123', .01),
      RED = P('#c01c12', 1.35, '#ff2410'), GOLD = P('#b88a30', .7, '#ffc658'), GOLDL = P('#c79a3c', .95, '#ffd680'), BRZ = P('#6b4a16', .16, '#ffb040'),
      HALO = P('#d8cdb4', .8, '#fff0cc');
    var Z1 = 44 * FT, Z2 = 179 * FT, Z3 = 186 * FT, Z4 = 190.3 * FT, ZT = 210 * FT, RM = 20.0625 * FT / 2, ZM = ZT - RM, HS = 52.5 * FT / 2, HD = 6 * FT, HR = 31 * FT, DR = 12.833 * FT / 2, HP = 9 * FT;

    /* a face: u to the viewer's right, n outward from the middle line; e = 1 south, -1 north */
    function face(e) { var f = function (u, n) { return [e * u, -e * n]; }; f.o = [0, -e, 0]; return f; }
    var FS = [face(1), face(-1)];
    function poly(f, p, n, L) { R.facePoly(p.map(function (q) { return [f(q[0], n), q[1]]; }), L, { toward: f.o }); }
    function flat(f, ring, n, L) { K.triangulate(ring, []).forEach(function (t) { poly(f, t, n, L); }); }
    function quad(p, L, to) { R.facePoly(p, L, { toward: to }); }
    function rect(f, a, b, z0, z1, n, L) { poly(f, [[a, z0], [b, z0], [b, z1], [a, z1]], n, L); }
    function slab(hw, hd, z0, z1, L, under) { var r = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]; R.walls(r, z0, z1, L, 0); R.cap(r, [], z1, L); if (under) R.cap(r, [], z0, under, true); }
    function arc(c, z, r, a0, a1, m) { var o = [], k; for (k = 0; k <= m; k++) { var a = (a0 + (a1 - a0) * k / m) * Math.PI / 180; o.push([c + r * Math.cos(a), z + r * Math.sin(a)]); } return o; }
    function hoop(f, z, r0, r1, a0, a1, m, n, L) { var a = arc(0, z, r0, a0, a1, m), b = arc(0, z, r1, a0, a1, m), k; for (k = 0; k < m; k++) poly(f, [a[k], b[k], b[k + 1], a[k + 1]], n, L); }

    /* ---- the pier: stone panels with their joints ---- */
    slab(HP, HD - .1, 0, Z1, ST);
    slab(HP + .12, HD, 0, .5, STD);
    for (i = 1; i < 5; i++) { var z = i * Z1 / 5; R.walls([[-HP - .02, -HD + .08], [HP + .02, -HD + .08], [HP + .02, HD - .08], [-HP - .02, HD - .08]], z - .05, z + .05, JOINT, 0); }
    FS.forEach(function (f) { rect(f, -.05, .05, .5, Z1, HD - .08, JOINT); });
    // the service door on the west side
    quad([[[-HP - .13, -.55], 0], [[-HP - .13, .55], 0], [[-HP - .13, .55], 2.2], [[-HP - .13, -.55], 2.2]], STD, [-1, 0, 0]);

    /* ---- the screen: one dark skin round all four sides with a soft plain red glow (the plain field of the picture, no message), a thin dark edge ---- */
    var S = [[-HS, -HD], [HS, -HD], [HS, HD], [-HS, HD]];
    var NB = 28, s0 = Z1 + .15, sh = (Z2 - .1 - s0) / NB;
    for (i = 0; i < NB; i++) { var q = (i + .5) / NB, g0 = .15 + .45 * Math.exp(-Math.pow((q - .5) / .3, 2)); R.walls(S, s0 + i * sh, s0 + (i + 1) * sh, R.L.light('#d0140e', +g0.toFixed(3)), 0); }
    R.walls(S, Z1, Z1 + .15, DK, 0); R.walls(S, Z2 - .1, Z2, DK, 0); R.cap(S, [], Z1, DK, true);
    // the media company's small cabinet under one end of the screen, drawn without its name
    [1, -1].forEach(function (e) { R.box(e * (HS - 1.6), -e * (HD - .35), Z1 - .5, 3, .6, .5, 0, DK, DK); });

    /* ---- the frieze, the stepped cornice, the pitched roof ---- */
    slab(HS + .33, DR - .02, Z2, Z2 + .32, STL, STD); slab(HS, HD, Z2 + .32, Z3, ST);
    var st = (Z4 - Z3) / 3; [[.3, .04], [.8, .08]].forEach(function (q, k) { slab(HS + q[0], HD + q[1], Z3 + k * st, Z3 + (k + 1) * st, k ? STL : ST, STD); }); slab(HR, DR, Z3 + 2 * st, Z4, STL, STD);
    // three dark vent openings on each end of the frieze
    [1, -1].forEach(function (e) { [-1.05, 0, 1.05].forEach(function (v) { quad([[[e * (HS + .03), v - .33], Z2 + .75], [[e * (HS + .03), v + .33], Z2 + .75], [[e * (HS + .03), v + .33], Z3 - .4], [[e * (HS + .03), v - .33], Z3 - .4]], DK, [e, 0, 0]); }); });
    var RISE = HR * .484, TOP = Z4 + RISE, inX = HR - 2.6, inZ = Z4 + .55, inT = TOP - .95, DI = DR - .3;
    FS.forEach(function (f) {
      poly(f, [[-HR, Z4], [HR, Z4], [inX, inZ], [-inX, inZ]], DR, STL);
      [1, -1].forEach(function (s) { poly(f, [[s * HR, Z4], [0, TOP], [0, inT], [s * inX, inZ]], DR, STL);
        quad([[f(s * inX, DR), inZ], [f(0, DR), inT], [f(0, DI), inT], [f(s * inX, DI), inZ]], STD, [-s * f(1, 0)[0], 0, -1.5]); });
      quad([[f(-inX, DR), inZ], [f(inX, DR), inZ], [f(inX, DI), inZ], [f(-inX, DI), inZ]], STL, [0, 0, 1]);
      poly(f, [[-inX, inZ], [inX, inZ], [0, inT]], DI, ST);
      // the stone collar round the medallion, where it stands clear of the cornice
      [[-22, 30], [150, 202]].forEach(function (a) { hoop(f, ZM, RM, RM + .5, a[0], a[1], 5, DR + .03, STL); });
    });
    [1, -1].forEach(function (s) { R.asRoof(function () { quad([[[s * HR, -DR], Z4], [[s * HR, DR], Z4], [[0, DR], TOP], [[0, -DR], TOP]], STD, [s, 0, 2]); }); });

    /* ---- the medallion: a drum through the roof, gold on both faces: rim, laurel, the head looking left ---- */
    R.pipe([0, -DR - .1, ZM], [0, DR + .1, ZM], RM, STD, { seg: 32 });
    var HEAD = [[-.02, .56], [.2, .52], [.36, .36], [.4, .12], [.34, -.1], [.24, -.24], [.27, -.42], [.38, -.56], [-.2, -.56], [-.1, -.38], [-.14, -.3], [-.28, -.3], [-.3, -.2], [-.26, -.14], [-.32, -.08], [-.28, 0], [-.4, .04], [-.3, .18], [-.31, .36], [-.2, .5]];
    /* laurel: two branches from the foot, leaves in pairs; open at the top */
    function laurel(f, z, r, w, m, n, L) { var k; [1, -1].forEach(function (s) { for (k = 0; k < m; k++) { var a = (-84 + k * 158 / m) * Math.PI / 180, c = Math.cos(a), t = Math.sin(a), l = r * 158 / m * Math.PI / 180 * 1.25;
      [1, -1].forEach(function (g) { var x = r * c, y = r * t, tx = -t, ty = c, ex = x + tx * l + g * c * w, ey = y + ty * l + g * t * w, mx = x + tx * l * .35 + g * c * w * .95, my = y + ty * l * .35 + g * t * w * .95, qx = x + tx * l * .7 + g * c * w * .15, qy = y + ty * l * .7 + g * t * w * .15;
        poly(f, [[s * x, z + y], [s * mx, z + my], [s * ex, z + ey], [s * qx, z + qy]], n, L); }); } }); }
    FS.forEach(function (f) { var n = DR + .1;
      poly(f, arc(0, ZM, RM - .02, 0, 337.5, 15), n, BRZ); poly(f, arc(0, ZM, RM - .16, 0, 348.75, 31), n + .03, GOLDL); hoop(f, ZM, 2.74, RM - .16, 0, 360, 28, n + .06, GOLD);
      laurel(f, ZM, 2.2, .3, 9, n + .09, BRZ); flat(f, HEAD.map(function (p) { return [p[0] * 2.35, ZM + p[1] * 2.35]; }), n + .09, BRZ); });

    /* ---- the lit mark on the pier: 11 feet 6 inches, a gold laurel round the pale disc and the head ---- */
    FS.forEach(function (f) { var n = HD, z = 23 * FT; poly(f, arc(0, z, 1.72, 0, 337.5, 15), n - .04, HALO); poly(f, arc(0, z, 1.5, 0, 337.5, 15), n - .01, STL);
      laurel(f, z, 1.5, .3, 9, n + .06, GOLDL); flat(f, HEAD.map(function (p) { return [p[0] * 1.75, z + p[1] * 1.75]; }), n + .06, GOLD); });

    /* ---- CAESARS PALACE: the resort's cut-stone letters as wedge strokes, red; x and y in letter heights ---- */
    var G = {
      C: [.66, [[.62, .98, .3, .82, .1, .16], [.34, .86, .06, .5, .16, .2], [.06, .5, .34, .14, .2, .16], [.3, .18, .62, .02, .16, .1]]],
      A: [.8, [[.42, 1, .08, 0, .1, .2], [.38, 1, .7, 0, .16, .22], [.2, .34, .62, .34, .13, .13]]],
      E: [.62, [[.58, .95, .28, .84, .1, .16], [.32, .88, .08, .52, .16, .2], [.08, .52, .32, .12, .2, .16], [.28, .16, .58, .05, .16, .1], [.1, .5, .52, .5, .15, .1]]],
      S: [.58, [[.52, .92, .16, .84, .13, .15], [.14, .88, .12, .62, .16, .15], [.1, .66, .5, .36, .19, .19], [.48, .4, .46, .12, .15, .16], [.46, .15, .06, .07, .15, .13]]],
      R: [.68, [[.14, 1, .14, 0, .16, .22], [.12, .93, .5, .84, .13, .15], [.52, .9, .5, .58, .16, .15], [.52, .62, .14, .46, .15, .12], [.26, .5, .6, 0, .15, .22]]],
      P: [.64, [[.14, 1, .14, 0, .16, .22], [.12, .93, .5, .84, .13, .15], [.52, .9, .5, .56, .16, .15], [.52, .6, .14, .44, .15, .12]]],
      L: [.56, [[.14, 1, .14, 0, .16, .2], [.1, .08, .52, .08, .16, .14]]]
    }, TXT = 'CAESARS PALACE', GAP = .13, SP = .5, tot = 0, H = 4.6 * FT, W = 15.1, c, k;
    for (c = 0; c < TXT.length; c++) tot += TXT[c] === ' ' ? SP : G[TXT[c]][0] + GAP;
    var KX = W / (tot - GAP), z0 = (Z2 + .32 + Z3) / 2 - H / 2, x0 = -W / 2;
    for (c = 0; c < TXT.length; c++) { if (TXT[c] === ' ') { x0 += SP * KX; continue; } var g = G[TXT[c]];
      for (k = 0; k < g[1].length; k++) { var s = g[1][k], ax = x0 + s[0] * KX, ay = z0 + s[1] * H, bx = x0 + s[2] * KX, by = z0 + s[3] * H, dl = Math.hypot(bx - ax, by - ay), px = -(by - ay) / dl, py = (bx - ax) / dl;
        [[HD + .15, .035, RED]].forEach(function (o) { var wa = s[4] * H / 2 + o[1], wb = s[5] * H / 2 + o[1], p = [[ax + px * wa, ay + py * wa], [ax - px * wa, ay - py * wa], [bx - px * wb, by - py * wb], [bx + px * wb, by + py * wb]];
          FS.forEach(function (f) { poly(f, p, o[0], o[2]); }); }); }
      x0 += (g[0] + GAP) * KX; }
    return R.finish();
  }
});
})();
