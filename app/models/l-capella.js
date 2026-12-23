/* Landmark: the Capella, Symphony Park, 277 Promenade Place, Las Vegas: a 22-storey apartment tower with a lower wing, a pool deck and
   shops. Not a project (it is not the Cello Tower, project 1910): no dot, no card. Sources and every figure: models/notes-capella.md.
   - Outline: OpenStreetMap way 1481630967. The open map carries the name "Bria Apartments" on it: the names of the two neighbours are
     swapped there (evidence in the notes). The real Bria, relation 20249221, is not touched.
   - Drawn in the block's own grid: x along Promenade Place (north-east), y toward Grand Central Parkway (north-west), 41.35 degrees off
     east; the tower's south corner is at (0, -44).
   - Heights: highest point 83.8 m (FAA 32-103638). The rest MEASURED BY US on the architect's renderings, whose cameras were worked out
     from the mapped outline: storeys 3.3 to 3.4 m, pool deck 26.4 m, podium 19.5 m, dark pool house 32.5 m; roof edge 76.6 m. Give or take 1.5 m.
   - Look: the architect's renderings; the panels, glass and dark north-west end from photographs of the tower going up (August 2024).
   In no picture: the long north-east side toward Bria (drawn plain: panels and floor lines, no windows). */
(function () {
'use strict';
VDMModels.define('L-capella', {
  name: 'Capella, Symphony Park',
  category: 'Non-Tourism',
  lng: -115.152485, lat: 36.170598,
  clear: 0, rot: 41.35,
  note: 'Outline: OpenStreetMap way 1481630967 (named Bria there; the two names are swapped). 22 storeys: the developer. Highest point 275 ft: FAA ' +
    '32-103638. Other heights and the bays measured by us on the architect\'s renderings, give or take 1.5 m. Look: those renderings, and ' +
    'photographs of the tower under construction (tbpenick.com, August 2024) for the real panels and glass. The north-east side is in no picture and stays plain.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c4', material: { stone: '#c4c4c4', glass: '#35527e', coat: .6, light: '#ffdca8' } });
    var i, k, z, PI = Math.PI;
    var WHITE = R.L.paint('#cbc7bf', .02), JOINT = R.L.paint('#8f9196', .01), CHAR = R.L.paint('#50555c', .02), CHARJ = R.L.paint('#3c4046', .01), GREYW = R.L.paint('#85888b', .02),
      SLAB = R.L.paint('#b9b9b8', .02), LINE = R.L.paint('#8f9a9f', .02), MUL = R.L.paint('#26313a', .02), RAIL = R.L.paint('#8f9b9d', .03), BLACK = R.L.paint('#2b2e33', .02), BLK2 = R.L.paint('#444a50', .02),
      BRICK = R.L.brick('#9a9183'), CAPB = R.L.paint('#aaa293', .02), FRAME = R.L.paint('#292b2e', .02), ROOF = R.L.concrete(.005, '#b4b1ab'), WOOD = R.L.paint('#8a5a38', .06), PALE = R.L.paint('#bdb6a8', .02),
      WARM = R.L.light('#ffcf8c', .62), EDGE = R.L.light('#fff0cc', .95), DARKIN = R.L.paint('#1c2330', .02);
    var DIM = R.L.paint('#2e3f4e', .02), LITW = R.L.light('#ffd9a0', .5);
    function G(lit, alb, coat) { return R.facade('glass', { H: 76, lit: lit, albedo: alb || '#35527e', coat: coat == null ? .6 : coat, light: '#ffd9a4' }); }
    var BLUE = [G(.4, '#3d6076'), G(.5, '#426a80'), G(.45, '#38596e')], BAY = G(.3, '#527f94', .8), DEEP = G(.55, '#2c3c44', .3), SHOP = G(.9, '#4a4036', .15), PODG = G(.3, '#87908f', .45), TUR = G(.2, '#5f8ea2', .7), LOUNGE = G(.85, '#5a5a58', .3);

    /* a face from A to B, outside on the right hand: at(along, out) */
    function face(A, B) { var l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; return { l: l, at: function (s, o) { o = o || 0; return [A[0] + ux * s + uy * o, A[1] + uy * s - ux * o]; } }; }
    function quad(n, s0, s1, z0, z1, L, o, vb) { if (s1 - s0 > .01 && z1 - z0 > .01) R.walls([n.at(s0, o), n.at(s1, o)], z0, z1, L, vb == null ? 0 : vb, s0, true); }
    /* a box on a face, from out o0 to out o1; no back */
    function bar(n, s0, s1, o0, o1, z0, z1, L, top, under) { R.walls([n.at(s0, o0), n.at(s0, o1), n.at(s1, o1), n.at(s1, o0)], z0, z1, L, 0, 0, true); var g = [n.at(s0, o0), n.at(s0, o1), n.at(s1, o1), n.at(s1, o0)]; if (top !== false) R.cap(g, [], z1, top || L); if (under) R.cap(g, [], z0, under === true ? L : under, true); }
    /* floor levels: 3 to 8 at 3.3 m over a double-height ground floor, the ninth (lounge and pool deck), 10 to 22 */
    var F = [6.6, 9.9, 13.2, 16.5, 19.8, 23.1, 26.4, 30.6]; for (i = 1; i <= 11; i++) F.push(30.6 + 3.4 * i); F.push(71.7, 75.4);
    var L20 = 64.6, L21 = 68, L22 = 71.7, SOF = 75.4, RT = 76.6;
    function floors(z0, z1, fn) { for (var j = 0; j < F.length - 1; j++) if (F[j] >= z0 - .01 && F[j + 1] <= z1 + .01) fn(F[j], F[j + 1], j); }
    /* glass, one pane of storey height at a time, a pale slab line at each floor, dark mullions */
    function glass(n, s0, s1, z0, z1, o, L, step) { floors(z0, z1, function (a, b, j) { quad(n, s0, s1, a, b, L || BLUE[j % 3], o, a - 3.3 * j); quad(n, s0, s1, a - .13, a + .13, LINE, o + .03); });
      if (step) { var m = Math.max(1, Math.round((s1 - s0) / step)); for (var q = 1; q < m; q++) quad(n, s0 + (s1 - s0) * q / m - .05, s0 + (s1 - s0) * q / m + .05, z0, z1, MUL, o + .04); } }
    function pier(n, s0, s1, z0, z1, L) { bar(n, s0, s1, 0, .4, z0, z1, L || WHITE); }
    /* a balcony: slab, soffit, glass rail on three sides */
    function balc(n, s0, s1, o0, o1, a) { bar(n, s0, s1, o0, o1, a - .22, a, SLAB, SLAB, true); quad(n, s0, s1, a, a + 1.08, RAIL, o1 - .04);
      if (o1 > .5) { R.walls([n.at(s0, .1), n.at(s0, o1)], a, a + 1.08, RAIL, 0, 0, true); R.walls([n.at(s1, o1), n.at(s1, .1)], a, a + 1.08, RAIL, 0, 0, true); } }
    /* a column of recessed balconies */
    function recess(n, s0, s1, z0, z1, d, out, side) { floors(z0, z1, function (a, b, j) { quad(n, s0, s1, a, b, DEEP, -d, a - 3.3 * j); balc(n, s0 + .05, s1 - .05, -d, out, a); });
      R.walls([n.at(s0, 0), n.at(s0, -d)], z0, z1, side || GREYW, 0, 0, true); R.walls([n.at(s1, -d), n.at(s1, 0)], z0, z1, side || GREYW, 0, 0, true); var m = (s0 + s1) / 2; quad(n, m - .05, m + .05, z0, z1, MUL, -d + .04); }
    function wins(n, s0, s1, z0, z1, o) { floors(z0, z1, function (a, b) { var g = pane(); quad(n, s0 - .1, s1 + .1, a + .75, a + 2.75, MUL, o || .03); quad(n, s0, (s0 + s1) / 2 - .05, a + .85, a + 2.65, g, (o || .03) + .03); quad(n, (s0 + s1) / 2 + .05, s1, a + .85, a + 2.65, g, (o || .03) + .03); }); }
    /* a small window's glass: most are dark, about one in four lit */
    function pane() { return R.rand() < .26 ? LITW : DIM; }

    var X0 = .1, YS = -44.1, YN = 41.9, X1 = 23.6, X2 = 26.6, PR = 18.6, DK = 26.4;
    var SW = face([X0, YN], [X0, YS]), SE = face([X0, YS], [X1, YS]), NW = face([X2, YN], [X0, YN]); function S(y) { return YN - y; }

    /* ================= the tower's long south-west face, north to south (bays measured on two renderings) ================= */
    // white fields: [from y, to y, white?]; the strips between piers are windows
    function field(list, z0, z1) { list.forEach(function (q) { var a = S(q[0]), b = S(q[1]); if (q[2]) { pier(SW, a, b, z0, z1); for (var j = 0; j < F.length; j++) if (F[j] > z0 + 1 && F[j] < z1 - 1) quad(SW, a, b, F[j] - .035, F[j] + .035, JOINT, .42); } else glass(SW, a, b, z0, z1, 0, null, q[3]); }); }
    glass(SW, S(35.8), S(31.8), F[4], SOF, 0, null, 1.35);
    var fN = [[31.8, 30.4, 1], [30.4, 29.1], [29.1, 27, 1], [27, 24.4, 0, 1.3], [24.4, 22.9, 1], [22.9, 21.6], [21.6, 19.4, 1], [19.4, 16.8, 0, 1.3], [16.8, 15.3, 1]],
      fM = [[10.1, 8.8, 1], [8.8, 6.3, 0, 1.25], [6.3, 5.6, 1], [2.4, .7, 1], [.7, -.6], [-.6, -1.6, 1], [-1.6, -2.9], [-2.9, -5, 1]],
      fS = [[-27.4, -28.9, 1], [-28.9, -30.2], [-30.2, -32.3, 1], [-32.3, -34.8, 0, 1.25], [-34.8, -36, 1], [-36, -37], [-37, -38.1, 1]];
    quad(SW, S(35.8), S(-9.2), PR - .4, F[4], GREYW, 0);
    field(fN, F[4], L21); glass(SW, S(31.8), S(15.3), L21, SOF, 0, null, 1.35);
    recess(SW, S(15.3), S(10.1), F[4], SOF, 1.7, .9);
    field(fM, F[4], L21); glass(SW, S(5.6), S(2.4), L20, L21, 0, null, 1.6); recess(SW, S(5.6), S(2.4), F[4], L20, 1.6, .15); glass(SW, S(10.1), S(-5), L21, SOF, 0, null, 1.35);
    recess(SW, S(-5), S(-9.2), F[4], SOF, 1.7, .9);
    // the tall glass bay, standing out and rising above the roof
    (function () { var a = S(-9.2), b = S(-23.5), o = 1.1, BT = 78.4; floors(DK, SOF, function (p, q, j) { quad(SW, a, b, p, q, BAY, o, p - 3.3 * j); quad(SW, a, b, p - .1, p + .1, LINE, o + .04); quad(SW, a, b, p + 1, p + 1.06, MUL, o + .03); });
      quad(SW, a, b, SOF, BT, BAY, o, SOF - 66); quad(SW, a, b, SOF - .1, SOF + .1, LINE, o + .04); quad(SW, a, b, BT - .25, BT, MUL, o + .05); for (var q = 0; q <= 10; q++) { var s = a + (b - a) * q / 10; quad(SW, Math.max(a, s - .05), Math.min(b, s + .05), DK, BT, MUL, o + .05); }
      R.walls([SW.at(a, -1.5), SW.at(a, o)], DK, BT, TUR, 0, 0, true); R.walls([SW.at(b, o), SW.at(b, -1.5)], DK, BT, TUR, 0, 0, true); R.walls([SW.at(b, .8), SW.at(a, .8)], RT, BT, PALE, 0, 0, true); R.cap([SW.at(a, .8), SW.at(b, .8), SW.at(b, o), SW.at(a, o)], [], BT, MUL); })();
    // the southern part: down to the street, broken by the ninth floor's frame
    glass(SW, S(-23.5), S(-27.4), F[7], SOF, 0, null, 1.3); field(fS, F[7], L21); glass(SW, S(-27.4), S(-38.1), L21, SOF, 0, null, 1.35);
    glass(SW, S(-24.9), S(-27.4), F[0], DK, 0, DEEP, 1.3); field(fS, F[0], DK);
    recess(SW, S(-38.1), S(-43.9), F[7], L20, 1.7, 1.2); recess(SW, S(-38.1), S(-43.9), F[0], DK, 1.7, 1.2);

    /* ================= the south-east end on Promenade Place ================= */
    function endS(z0, z1, zg) { glass(SE, 0, 5.7, z0, zg, 0, null, 1.4); pier(SE, 5.7, 7.3, z0, z1); glass(SE, 7.3, 9.7, z0, z1, 0, null, 1.2); pier(SE, 9.7, 11.1, z0, z1); }
    endS(F[7], L21, L20); recess(SE, 11.1, 15.6, F[7], SOF, 1.7, .5); quad(SE, 15.6, SE.l, F[7], RT, GREYW, 0); wins(SE, 18.1, 21.6, F[7], SOF);
    endS(F[0], DK, DK); recess(SE, 11.1, 15.6, F[0], DK, 1.7, .5); quad(SE, 15.6, SE.l, 16.5, DK, GREYW, 0); wins(SE, 18.1, 21.6, 16.5, DK); glass(SE, 15.6, SE.l, F[0], 16.5, 0, null, 1.5);
    for (i = 7; i < F.length - 1; i++) quad(SE, 15.6, SE.l, F[i] - .03, F[i] + .03, JOINT, .02);
    // the white portal over the lower storeys
    bar(SE, 5.4, SE.l + .3, 0, 1.3, 15.9, 17.3, WHITE, WHITE, true); bar(SE, 5.4, 7.3, 0, 1.3, 0, 15.9, WHITE); bar(SE, 14.4, 15.8, 0, 1.3, 0, 15.9, WHITE);
    // the open south corner under the roof: glazing set back behind two terraces, the white beam round the twentieth floor
    floors(L20, SOF, function (a, b, j) { R.walls([[X0 + 1.7, -38.1], [X0 + 1.7, YS + 1.7], [j > 17 ? 11.2 : 5.8, YS + 1.7]], a, b, DEEP, a - 3.3 * j, 0, true); });
    quad(SE, 5.7, 11.1, L21, SOF, DEEP, -1.7); R.walls([SE.at(5.7, 0), SE.at(5.7, -1.7)], L20, L21, WHITE, 0, 0, true);
    function corner(a, h, out, L, y1, x1) { var g = [[X0 - out, y1], [X0 - out, YS - out], [x1, YS - out], [x1, YS + 1.7], [X0 + 1.7, YS + 1.7], [X0 + 1.7, y1]]; R.walls(g, a - h, a, L, 0); R.cap(g, [], a, L); R.cap(g, [], a - h, L, true); }
    corner(L20, .25, .1, SLAB, -38.1, 5.8); R.walls([[X0 - .05, -38.1], [X0 - .05, YS - .05], [5.8, YS - .05]], L20, L20 + 1.05, RAIL, 0, 0, true);
    corner(L21 + .35, 1.1, .45, WHITE, -27.4, 11.2);
    corner(L22, .28, 1.3, SLAB, -38.1, 15.6); R.walls([[X0 - 1.26, -38.1], [X0 - 1.26, YS - 1.26], [15.7, YS - 1.26]], L22, L22 + 1.08, RAIL, 0, 0, true); R.cyl(1.4, YS + 1.3, .3, L20, SOF, 8, SLAB);

    /* ================= the north-west end on Grand Central Parkway: dark panels (photograph, August 2024) ================= */
    function N(x) { return X2 - x; }
    quad(NW, 0, N(20.6), PR, RT, CHAR, 0); wins(NW, N(25), N(22.8), F[4], SOF); for (i = 4; i < F.length - 1; i++) quad(NW, 0, N(20.6), F[i] - .04, F[i] + .04, CHARJ, .02); [N(25.6), N(21.9)].forEach(function (s) { quad(NW, s - .04, s + .04, PR, SOF, CHARJ, .02); });
    recess(NW, N(20.6), N(14.2), F[4], SOF, 1.7, .15, CHAR); glass(NW, N(14.2), N(6), F[4], SOF, 0, null, 1.35);
    // the open west corner: balconies on both sides of one round column
    floors(F[4], SOF, function (a, b, j) { R.walls([[6, YN], [6, 35.8], [X0, 35.8]], a, b, DEEP, a - 3.3 * j, 0, true);
      var g = [[X0 - 1, 35.8], [6, 35.8], [6, YN + .3], [X0 - 1, YN + .3]]; R.walls(g, a - .22, a, SLAB, 0); R.cap(g, [], a, SLAB); R.cap(g, [], a - .22, SLAB, true); R.walls([[6, YN + .25], [X0 - .95, YN + .25], [X0 - .95, 35.8]], a, a + 1.08, RAIL, 0, 0, true); });
    R.cyl(1, YN - .9, .33, PR, SOF, 8, SLAB);

    /* ================= the north-east side: in no picture, so plain panels and floor lines ================= */
    R.walls([[X1, YS], [X1, -7.5], [X2, -7.5], [X2, YN]], 0, RT, GREYW, 0, 0, true); F.forEach(function (a) { [[[X1 + .03, YS], [X1 + .03, -7.5]], [[X2 + .03, -7.5], [X2 + .03, YN]]].forEach(function (q) { R.walls(q, a - .1, a + .1, JOINT, 0, 0, true); }); });

    /* ================= the ninth floor: the frame pushed out round the lower corner, with the glazed box ================= */
    (function () {
      var x0 = -2.5, x1 = 26, y0 = -46.8, y1 = -24.9;
      [[25.8, DK + .3], [30.1, 31]].forEach(function (q, j) { var g = [[x0, y1], [x0, y0], [x1, y0], [x1, -38], [X1, -38], [X1, YS], [X0, YS], [X0, y1]]; R.walls(g, q[0], q[1], BLACK, 0); R.cap(g, [], q[1], BLK2); R.cap(g, [], q[0], j ? PALE : BLACK, true); });
      R.walls([[x1 - .8, y0 + .02], [x1, y0 + .02], [x1, -38], [x1 - .8, -38]], DK, 30.2, BLACK, 0);
      var g0 = [[X0 + 1, y1], [X0 + 1, YS + 1.5], [8, YS + 1.5]]; R.walls(g0, DK + .3, 30.1, LOUNGE, DK, 0, true); for (i = 0; i < 9; i++) { var yy = y1 - 1.5 - i * 2; R.walls([[X0 + .95, yy], [X0 + .95, yy - .1]], DK + .3, 30.1, MUL, 0, 0, true); }
      R.walls([[8, YS], [8, y0 + .5], [x1 - .8, y0 + .5]], DK + .3, 30.1, BAY, DK - 13, 0, true); for (i = 0; i <= 8; i++) R.walls([[8 + i * 2.13, y0 + .46], [8.1 + i * 2.13, y0 + .46]], DK + .3, 30.1, MUL, 0, 0, true);
      R.walls([[x0 + .06, y1], [x0 + .06, y0 + .06], [8, y0 + .06]], DK + .3, DK + 1.4, RAIL, 0, 0, true); R.box(2.4, YS - 1.2, DK + .3, .6, .6, 3.8, 0, BLACK);
      R.cap([[x0 + .5, y1], [x0 + .5, y0 + .5], [7.5, y0 + .5], [7.5, YS + 1], [X0 + .8, YS + 1], [X0 + .8, y1]], [], 30.05, R.L.light('#ffe0b0', .34), true);
    })();
    // the double-height lobby and shops at the tower's foot
    quad(SW, S(-24.9), S(YS), 0, F[0], SHOP, -.5); quad(SE, 0, SE.l, 0, F[0], SHOP, -.4); [.05, 2.8, 5.4, 7.4, 9.7, 12, 14.4, 18, 20.8, 23.3].forEach(function (s) { quad(SE, s, s + .16, 0, F[0], FRAME, -.34); }); quad(SE, 0, SE.l, 3.3, 3.5, FRAME, -.33); quad(SW, S(-24.9), S(YS), 3.3, 3.5, FRAME, -.44);
    [-27, -31, -35, -39].forEach(function (y) { bar(SW, S(y), S(y - .9), -.5, .1, 0, F[0], WHITE, false); }); R.cap([[X0, YS], [X1, YS], [X1, YS + .5], [X0 + .5, YS + .5], [X0 + .5, -24.9], [X0, -24.9]], [], F[0], SLAB, true);

    /* ================= the roof: a thin pale edge standing well out, lit underneath; the screen; two plant boxes ================= */
    [[[-1.5, -9.2], [-1.5, 43.4], [X2 + .3, 43.4], [X2 + .3, -7.5], [X0, -7.5], [X0, -9.2]], [[-1.5, -45.8], [-1.5, -23.5], [X0, -23.5], [X0, -7.5], [X1 + .3, -7.5], [X1 + .3, -45.8]]].forEach(function (g) { g = K.orient(g, true); R.walls(g, SOF, RT, PALE, 0); R.cap(g, [], RT, ROOF); R.cap(g, [], SOF, PALE, true); });
    [[[-1.53, 43.43], [-1.53, -9.2]], [[-1.53, -23.5], [-1.53, -45.83], [X1 + .33, -45.83]], [[X2 + .33, 43.43], [-1.53, 43.43]]].forEach(function (g) { R.walls(g, RT - .2, RT - .02, EDGE, 0, 0, true); });
    (function () {
      var n1 = [[1.2, -9.2], [1.2, 40.6], [24.9, 40.6], [24.9, -7.5]], n2 = [[21.9, -7.5], [21.9, -43], [1.2, -43], [1.2, -23.5]];
      [n1.slice().reverse(), n2.slice().reverse()].forEach(function (g) { R.walls(g, RT, RT + 2, PALE, 0, 0, true); R.walls(g.slice().reverse(), RT, RT + 2, GREYW, 0, 0, true); R.along(g, 3.2).forEach(function (p) { R.box(p.x, p.y, RT, .16, .16, 2.3, 0, BLACK); }); });
      R.box(11.5, -30.5, RT, 4.2, 9.5, 83.8 - RT, 0, WHITE, ROOF); R.box(9.5, 25.5, RT, 12, 4.6, 5.2, 0, WHITE, ROOF); R.box(7, 31.5, RT, 6.4, 5.4, 4, 0, WHITE, ROOF); R.box(9.6, -26, 83.8 - .3, .3, .3, .3, 0, R.L.red(2.4, 1.6));
      [[16, 12], [16, 5], [12, -4], [17, -15]].forEach(function (p) { R.box(p[0], p[1], RT, 2.4, 1.6, 1.3, 0, GREYW, R.L.plant(1)); });
    })();

    /* ================= the wing: six storeys of flats over the shops, the pool deck on its roof (level nine) ================= */
    var W0 = -27.6, WS = -24.9, WE = face([W0, WS], [X0, WS]), WW = face([W0, 0], [W0, WS]);
    glass(WE, 0, 5.9, F[0], DK, 0, null, 1.45); [[5.9, 7.2], [9.8, 10.9], [13.8, 14.7], [17, 18], [24.1, 25.2]].forEach(function (q) { pier(WE, q[0], q[1], F[0], DK - .4); }); glass(WE, 7.2, 9.8, F[0], DK, 0); quad(WE, 8.35, 8.65, F[0], DK, WHITE, .1);
    recess(WE, 10.9, 13.8, F[0], DK, 1.6, .2); glass(WE, 14.7, 17, F[0], DK, 0, null, 1.15); recess(WE, 18, 24.1, F[0], DK, 1.7, .3); recess(WE, 25.2, 27.6, F[0], DK, 1.7, .1); quad(WE, 0, 4.6, 0, F[0], WHITE, 0);
    quad(WW, 11.2, 20.9, 0, DK, WHITE, 0); quad(WW, 20.9, 24.9, 0, F[0], WHITE, 0); recess(WW, 20.9, 24.8, F[0], DK, 1.6, 1.1, WHITE); F.slice(0, 6).forEach(function (a) { quad(WW, 13.8, 15.2, a + .8, a + 2.7, MUL, .03); quad(WW, 13.9, 15.1, a + .9, a + 2.6, pane(), .05); quad(WW, 11.2, 20.9, a - .03, a + .03, JOINT, .02); });
    // the roof edge, standing out over the corner, and its glass rail
    (function () { var g = [[W0 - 1.6, -11.2], [W0 - 1.6, WS - 1.5], [X0, WS - 1.5], [X0, -11.2]]; R.walls(g, 25.5, DK + .15, WHITE, 0); R.cap(g, [], 25.5, WHITE, true); R.cap(g, [], DK + .15, R.L.paving('#a39c92', .8)); R.walls([[W0 - 1.5, -11.2], [W0 - 1.5, WS - 1.4], [X0, WS - 1.4]], DK + .15, DK + 1.3, RAIL, 0, 0, true); })();
    var Y = DK + .16;
    R.box(W0 + 2.6, -13.6, Y, 4.6, 3.4, 3, 0, WHITE, ROOF);                                                      // the lift house
    R.cap(K.circle(-21.6, -20.6, 3.6, 14), [], Y + .06, R.L.timber('#8a6547', true)); R.cap(K.rect(-9.5, -14.6, 15, 3, 0), [], Y + .06, R.L.timber('#8a6547', true));
    [[-26.2, -18.5, 1.6, 5], [-17, -23.4, 4, 1.6], [-17.3, -18.4, 1.5, 3.4], [-3, -20.5, 3, 4]].forEach(function (q) { R.box(q[0], q[1], Y, q[2], q[3], .7, 0, PALE, R.L.leaf('#5d5068', .12)); });
    [0, 1, 2].forEach(function (j) { var x = -13.6 + j * 4.2; [[-2, -1.7], [2, -1.7], [-2, 1.7], [2, 1.7]].forEach(function (q) { R.box(x + q[0], -20.6 + q[1], Y, .35, .35, 2.9, 0, WHITE); }); [-1.8, -.6, .6, 1.8].forEach(function (v) { R.box(x, -20.6 + v, Y + 2.7, 4.3, .4, .3, 0, WHITE); }); R.box(x, -20.6, Y, 2.8, 1.2, .5, 0, R.L.canvas('#d9d2c4', .05)); });
    [[-15.6, -15.6], [-10.6, -13.4], [-6, -15.8], [-2.8, -13], [-18.4, -14.2]].forEach(function (p) { R.palm(p[0], p[1], { h: 6.2, y0: Y, color: '#59623e', k: .12 }); });
    for (i = 0; i < 6; i++) R.box(-15 + i * 2.2, -12.2, Y, .75, 1.9, .35, 0, R.L.canvas('#e6e0d4', .05));

    /* ================= the dark pool house, open to the sky in four bays, and its folded metal screen on the avenue ================= */
    (function () {
      var ring = [[W0 - .3, -11.2], [X0 - 1, -11.2], [X0 - 1, .4], [W0 - .3, .4]], holes = [[-22.6, -19.8], [-18.8, -12.9], [-12, -6.6], [-5.7, -2]].map(function (q) { return [[q[0], -8.4], [q[1], -8.4], [q[1], -2.4], [q[0], -2.4]]; });
      R.walls(ring, 31.2, 32.5, BLACK, 0); R.cap(ring, holes, 32.5, BLK2); R.cap(ring, holes, 31.2, BLACK, true); holes.forEach(function (h) { R.walls(h.slice().reverse(), 31.2, 32.5, BLACK, 0); });
      R.cap([[W0, -11.2], [X0, -11.2], [X0, 0], [W0, 0]], [], DK + .1, R.L.paving('#a39c92', .8)); R.pool([[-18.6, -5.8], [-2.2, -5.8], [-2.2, -2.2], [-18.6, -2.2]], DK + .1, { coping: .35 });
      [-24, -19.3, -12.45, -6.15].forEach(function (x) { [-10.8, 0].forEach(function (y) { R.box(x, y, DK + .1, .5, .5, 4.7, 0, BLACK); }); });
      // the wall over the green roof: grey, three storeys, windows and small balconies
      var n = face([X0, .02], [W0, .02]); quad(n, 0, n.l, PR - .4, DK + 1.2, GREYW, 0); [4.5, 11.5, 18.5].forEach(function (s) { F.slice(4, 6).forEach(function (a) { quad(n, s, s + 3.6, a, a + 2.6, DEEP, .03, a - 3); balc(n, s - .1, s + 3.7, 0, .9, a); }); }); [9.2, 16.2, 23.4].forEach(function (s) { F.slice(4, 6).forEach(function (a) { quad(n, s, s + 1.1, a + .8, a + 2.6, MUL, .04); }); });
      // the portal on the avenue
      var P = face([W0, .4], [W0, -11.2]), l = P.l, d = 1; bar(P, 0, 1.5, -3, .7, 0, 32.5, BLACK, BLK2); bar(P, l - 1.5, l, -3, .7, 0, 32.5, BLACK, BLK2); bar(P, 1.5, l - 1.5, -3, .7, 31.2, 32.5, BLACK, BLK2, true);
      quad(P, 1.5, l - 1.5, 8.6, 31.2, BLACK, -d); var nc = 5, nr = 14, w = (l - 3.2) / nc, h = 17.2 / nr, SC = [R.L.paint('#7d868b', .03), R.L.paint('#3a4146', .02), R.L.paint('#5b6469', .02)];
      for (var c = 0; c < nc; c++) for (var r = 0; r < nr; r++) { var a = 1.6 + c * w, b = 13.6 + r * h, m = P.at(a + w * ((c + r) % 2 ? .25 : .75), -d + .75), q = [[P.at(a, -d + .04), b], [P.at(a + w, -d + .04), b], [P.at(a + w, -d + .04), b + h], [P.at(a, -d + .04), b + h]], pk = [m, b + h * .45];
        [[0, 1, 1], [1, 2, 2], [2, 3, 0], [3, 0, 2]].forEach(function (e) { R.facePoly([q[e[0]], q[e[1]], pk], SC[e[2]], { toward: [-1, 0, 0] }); }); }
      quad(P, 1.5, l - 1.5, 0, 8.6, R.L.paint('#a88850', .2), -2.9); R.cap([P.at(1.5, 0), P.at(l - 1.5, 0), P.at(l - 1.5, -2.9), P.at(1.5, -2.9)], [], 8.6, R.L.light('#ffd79a', .5), true); var gp = P.at(l / 2, 2.5); R.glow(gp[0], gp[1], .25, 5, 5, 0, '#ffd08a', .3);
    })();

    /* ================= the podium: long tan brick, big dark-framed windows, a blue glass corner, the lawn on its roof ================= */
    var PT = 19.5, PW = -27.8, PN = 42.1, TX = -23, TY = 37.3, A = face([PW, TY], [PW, .4]), B = face([X2, PN], [TX, PN]);
    function pwin(n, s0, s1, z0, z1, cols, rows) { bar(n, s0 - .25, s1 + .25, 0, .12, z0 - .25, z1 + .25, FRAME); quad(n, s0, s1, z0, z1, PODG, .14, z0 - 3.3); for (var c = 0; c <= cols; c++) { var s = s0 + (s1 - s0) * c / cols, t = c * 2 === cols ? .28 : .06; quad(n, Math.max(s0, s - t), Math.min(s1, s + t), z0, z1, FRAME, .17); } rows.forEach(function (q) { quad(n, s0, s1, q[0], q[1], FRAME, .18); }); }
    quad(A, 0, A.l, 0, PT, BRICK, 0); quad(B, 0, B.l, 0, PT, BRICK, 0);
    [[2.1, 11.2], [12.7, 21.9], [23.2, 32.6]].forEach(function (q) { pwin(A, q[0], q[1], 9.8, 17, 8, [[12.2, 12.7], [14.8, 14.9]]); });
    [[2.5, 8], [10.5, 16.5], [18.6, 26.6], [28.6, 37.6], [39.2, 47.6]].forEach(function (q, j) { pwin(B, q[0], q[1], 6, 17.4, j % 2 ? 8 : 6, [[9.6, j % 2 ? 10.1 : 9.7], [13.4, 13.5]]); });
    [[1, 7], [9, 15], [18, 26], [28.5, 37], [39, 47]].forEach(function (q) { quad(B, q[0], q[1], .1, 3.9, SHOP, .03); for (var s = q[0]; s < q[1]; s += 1.6) quad(B, s, s + .3, .1, 3.9, FRAME, .06); }); quad(B, 0, B.l, 4.1, 4.6, CAPB, .1);
    (function () { var g = [[PW + .45, PN - .45], [PW + .45, TY - .3], [TX, TY - .3], [TX, PN - .45]]; R.walls(g, 0, 22, TUR, 0); R.cap(g, [], 22, R.L.roof(.4)); [2.6, 5.9, 9.2, 12.5, 15.8, 19.1, 21.8].forEach(function (a) { R.walls(K.offset(g, -.04), a, a + .14, MUL, 0); }); [[0, 1], [3, 0]].forEach(function (e) { var n = face(g[e[0]], g[e[1]]); [1.2, 2.4, 3.6].forEach(function (s) { quad(n, s, s + .1, 0, 22, MUL, .05); }); });
      R.walls([[PW, TY], [PW + .45, TY]].reverse(), 0, PT, BRICK, 0, 0, true); })();
    (function () { var g = [[PW, .4], [X0, .4], [X0, PN], [TX, PN], [TX, TY], [PW, TY]]; R.cap(g, [], PR, ROOF); R.walls([[PW + .5, TY], [PW + .5, .4]].reverse(), PR, PT, CAPB, 0, 0, true); R.cap([[PW, .4], [PW + .5, .4], [PW + .5, TY], [PW, TY]], [], PT, CAPB); R.walls([[X0, PN - .5], [TX, PN - .5]].reverse(), PR, PT, CAPB, 0, 0, true); R.cap([[TX, PN - .5], [X2, PN - .5], [X2, PN], [TX, PN]], [], PT, CAPB);
      R.grass([[-18, 3], [-3.2, 3], [-3.2, 28], [-8, 33.6], [-18, 21]], [], PR + .12, '#4a7033'); R.ribbon([[-18, 20], [-12, 18], [-7, 12], [-4, 4]], .8, PR + .16, PALE);
      [[-20, 4], [-20, 9], [-20, 14], [-20, 19], [-18, 24.5], [-15, 29], [-11.5, 33.2], [-6.5, 36.5], [-3, 31.5], [-3.6, 36.8], [-23, 36.2]].forEach(function (p) { R.palm(p[0], p[1], { h: 7.4, y0: PR, color: '#59623e', k: .12 }); });
      [[-13, 9, '#3fb0ac'], [-8, 8, '#c9b24a'], [-12, 14, '#3fb0ac'], [-7, 15, '#e6e0d4'], [-9, 20, '#c9b24a']].forEach(function (p) { R.lathe(p[0], p[1], [[1.2, PR + 2.2], [.02, PR + 2.8]], 7, R.L.canvas(p[2], .06)); }); })();

    /* ================= the low pavilion toward the park corner: a stone band over glass, timber blinds, a thin roof on columns ================= */
    (function () {
      var g = [[-41, 19.9], [PW, 19.9], [PW, 37.5], [-41, 37.5]], t = 8.7; R.walls(g, 5.6, t, PALE, 0); R.walls(K.offset(g, .4), 0, 5.6, SHOP, 0); R.cap(K.offset(g, .4), [], t - .7, ROOF); R.band(g, K.offset(g, .4), t, t, CAPB); R.walls(K.offset(g, .4).slice().reverse(), t - .7, t, CAPB, 0); R.cap(g, [], 5.6, PALE, true);
      var s = face([-41, 19.9], [PW, 19.9]), w = face([-41, 37.5], [-41, 19.9]); [0, 3.2, 6.4, 9.6, 12.5].forEach(function (q) { bar(s, q, q + .7, -.4, .1, 0, 5.6, PALE, false); }); [.2, 3.4, 6.6, 9.7].forEach(function (q) { bar(s, q + .6, q + 2.9, 0, 1.9, 5.1, 5.3, WOOD, WOOD, true); }); for (var q = 0; q < 17; q += 1.7) { quad(w, q, q + .35, 0, 5.6, FRAME, -.35); quad(s, q * .75 + .8, q * .75 + .95, 0, 5.6, FRAME, -.35); }
      var c = [[-45.3, 16.6], [-33, 16.6], [-33, 19.9], [-41, 19.9], [-41, 34], [-45.3, 34]]; R.walls(c, 5.6, 6.5, PALE, 0); R.cap(c, [], 6.5, ROOF); R.cap(c, [], 5.6, WOOD, true); [[-44.8, 17.1], [-44.8, 22.6], [-44.8, 28], [-44.8, 33.5], [-39, 17.1], [-33.5, 17.1]].forEach(function (p) { R.box(p[0], p[1], 0, .55, .55, 5.6, 0, PALE); });
      R.glow(-43, 18, .25, 6, 7, 0, '#ffcf8c', .22);
    })();

    /* ================= the shops on Symphony Park Avenue, set at an angle, their corner pergola ================= */
    (function () {
      var p0 = [-23.6, -24.9], p1 = [-11.9, -43.8], p2 = [-2.6, -38.5], p3 = [-2.6, -24.9], t = 6.1, a = face(p0, p1), b = face(p1, p2), c = face(p2, p3), d, q;
      R.cap([p0, p1, p2, p3], [], t - .5, ROOF); [a, b, c].forEach(function (n) { quad(n, 0, n.l, 4.9, t, PALE, 0); var u = [n.at(0, 0), n.at(n.l, 0), n.at(n.l, -.35), n.at(0, -.35)]; R.cap(u, [], t, CAPB); R.walls([n.at(n.l, -.35), n.at(0, -.35)], t - .5, t, CAPB, 0, 0, true); });
      quad(c, 0, c.l, 0, 4.9, PALE, 0); quad(a, 0, a.l, 0, 3.4, SHOP, -.6); quad(a, 0, a.l, 3.4, 4.9, FRAME, -.3); quad(b, 0, b.l, 0, 4.9, SHOP, -.5);
      d = a.l / 4; for (q = 0; q <= 4; q++) { var s = Math.min(a.l - 1.1, Math.max(0, q * d - .55)); bar(a, s, s + 1.1, -.6, .25, 0, 4.9, PALE); if (q < 4) { bar(a, q * d + .9, (q + 1) * d - .9, 0, 1.5, 3.3, 3.45, WOOD, WOOD, true); for (var m = 1; m < 4; m++) quad(a, q * d + m * d / 4, q * d + m * d / 4 + .1, 0, 3.4, FRAME, -.55); } }
      bar(b, 0, 1.3, -.6, .5, 0, t + .5, PALE); [3.6, 6, 8.4].forEach(function (s) { quad(b, s, s + .14, 0, 4.9, FRAME, -.45); }); bar(b, 9.4, b.l, -.5, .1, 0, 4.9, PALE, false);
      [0, 3.4].forEach(function (o) { [2, 9.6].forEach(function (s) { var g = b.at(s, o + 1); R.box(g[0], g[1], 0, .3, .3, 3.5, 0, BLACK); }); }); for (q = 0; q < 9; q++) { var g0 = b.at(1.8 + q, .2), g1 = b.at(1.8 + q, 4.9); R.member([g0[0], g0[1], 3.6], [g1[0], g1[1], 3.6], .14, .2, BLACK); } [.9, 4.4].forEach(function (o) { var g0 = b.at(1.5, o), g1 = b.at(10.1, o); R.member([g0[0], g0[1], 3.45], [g1[0], g1[1], 3.45], .18, .22, BLACK); });
      [[12.5, 3], [14.6, 1.2], [13.6, 5]].forEach(function (e) { var g = b.at(e[0], e[1]); R.lathe(g[0], g[1], [[.05, 0], [.05, 2.3], [1.5, 2.3], [.02, 2.9]], 7, R.L.canvas('#2f9c98', .08)); });
      [.12, .38, .63, .88].forEach(function (f) { var g = a.at(a.l * f, 2); R.glow(g[0], g[1], .25, 3.6, 3, 0, '#ffcb86', .24); }); var h = b.at(6, 2.5); R.glow(h[0], h[1], .25, 5, 4, .5, '#ffcb86', .22); R.glow(12, YS - 3, .25, 11, 4, 0, '#ffd49a', .2);
      // the row of date palms along the avenue
      for (q = 0; q < 9; q++) { var e = a.at(-3.5 + q * 3.5, 5.6); R.palm(e[0], e[1], { h: 8.6, color: '#59623e', k: .2 }); }
    })();
    // the paved corner and walk at the foot of the shops and the tower
    R.paving([[-26.5, -29], [-16.2, -47.2], [-10, -50.5], [23.5, -50], [23.5, YS - .2], [.2, YS - .2], [-2.6, -38.8], [-11.9, -44], [-23.6, -25.2], [-26.5, -25.2]], { color: '#a59c90', size: .9, y: .08, kerb: .1 });
    // palms and beds in the park corner, the red tree by the pavilion, two street trees and the plum tree at the tower's foot
    R.grass([[-46.5, 14.2], [-34.6, 14.2], [-30.6, 9], [-30.6, -9.5], [-34, -10.6], [-42, -4.2], [-46.5, 5]], [], .14, '#4c5a36'); R.paving([[-30.4, 14.6], [-30.4, -13], [-29, -24], [W0 - .1, -24.9], [W0 - .1, 14.6]], { color: '#a59c90', size: .9, y: .08, kerb: .1 });
    [[-44, 12], [-40, 12.6], [-36.5, 11.5], [-45, 7.5], [-41.4, 8], [-37.6, 7.2], [-43.6, 3], [-39.8, 3.4], [-36, 3], [-41.2, -1], [-37.4, -1.2], [-34, -.8], [-38.4, -5], [-34.6, -5], [-32.6, -8.6]].forEach(function (p) { R.palm(p[0], p[1], { h: 8.4 + R.rand() * 1.4, color: '#59623e', k: .12 }); });
    R.tree(-32.2, 13.2, { h: 5, r: 2.4, color: '#8a4326', k: .1 }); R.tree(8.5, YS - 3.4, { h: 4.2, r: 1.7, color: '#6a2a3c', k: .08 }); [[1.5, YS - 5.2], [5.2, YS - 5.6]].forEach(function (p) { R.tree(p[0], p[1], { h: 5, r: 2.1, color: '#5a6138', k: .08 }); });

    var res = R.finish();
    res.masks = [[[X2 + .6, 42.6], [-28.3, 42.6], [-28.3, 38], [-45.8, 38], [-45.8, 16.2], [-28.2, 13], [-28.2, -25.4], [-24, -25.4], [-12, -44.4], [-2.6, -39], [-2.8, -47], [26.3, -47], [26.3, -7.9], [X2 + .6, -7.9]]];
    if (/[?&]lmstats=(1|cap)\b/.test(location.search)) console.log('LMSTATS L-capella tris ' + res.stats.tris + ' calls ' + res.stats.calls);
    return res;
  }
});
})();
