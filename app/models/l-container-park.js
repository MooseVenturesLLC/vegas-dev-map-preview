/* Landmark: the Downtown Container Park, 707 East Fremont Street (shops in stacked shipping containers round a play area).
   Not a project: no dot, no card, never selected. Sources and every figure: models/notes-downtown-g.md, section Container Park.
   Shapes and heights: the City of Las Vegas open data layer "Downtown_Building_Heights" (service BuildingFootprints, layer 0,
   the 26 pieces at 707 Fremont St, read 2026-12-21: container stacks of 10, 20 and 30 ft, the dome 30 ft, two 40 ft towers)
   and OpenStreetMap (read 2026-12-21: the park's outline, way 255442249; the dome, way 397861232; the event stage, way
   397861246; the treehouse playground, way 479815109; the points "Giant Treehouse Slide at Downtown Container Park" and "Fire
   Breathing Praying Mantis Statue"), in local metres (x east, y north) round lng -115.13849, lat 36.16742 with the map's own
   rule. The look: published pictures on Wikimedia Commons (the Fremont Street front at night; the courtyard at dusk; the
   mantis by day): the entrance under a grey container bridge with CONTAINER PARK in big lit yellow letters, a white geodesic
   dome lit teal beside it, the giant metal praying mantis in front; inside, containers stacked up to three high with white
   frames, glass shop fronts and walkways, a tall black container on end with a clock, strings of lights over the paving. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-container-park', {
  name: 'Downtown Container Park',
  lng: -115.13849, lat: 36.16742,
  clear: 14,
  rot: 0,
  note: 'Stacks, dome and towers from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21, 707 ' +
    'Fremont St): stacks of one, two and three containers (10, 20, 30 ft), the dome 30 ft, two 40 ft towers, the stage 2 ft. ' +
    'The outline, the dome, the stage, the playground, the slide and the mantis placed from OpenStreetMap (read 2026-12-21). ' +
    'Look from published pictures on Wikimedia Commons (2013 to 2015). ASSUMED: each stack filled with 40 ft containers set ' +
    'across it (2.44 m wide, 2.9 m high); which side of each stack faces the courtyard; the container colours (mostly grey and ' +
    'white, a few in colour); the gate bridge\'s place between the three-high stack and the mantis, its length (about 16 m) and ' +
    'height; the treehouse slide drawn ' +
    'as a steel tree with a platform and a spiral tube (no picture of it was opened); the strings of lights; the clock tower ' +
    'is the 40 ft piece near the playground (the picture shows it there). LEFT OUT: the dome, the mantis and two stacks in the ' +
    'north-east, because the planned project next door (Triple 7 Fremont, p-2047.js) draws its site over them; the code for ' +
    'them is kept (the mantis drawn from the daytime picture, about 12 m to its raised arms, not measured).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#d9d6cf', glass: '#4a5a66', coat: .4, light: '#ffe6c4', podium: '#cfcbc2' } });
    var O = function (r) { return K.orient(r, true); }, PI = Math.PI, masks = [];
    var Lwhite = R.L.paint('#e8e6e0', .05), Lblack = R.L.paint('#2a2b2d', .02), Lgrey = R.L.paint('#8e9296', .03);
    var PAL = ['#9ca1a5', '#9ca1a5', '#a7abae', '#d9d6cf', '#d9d6cf', '#cfccc4', '#8e9296', '#8e9296', '#3b3d40', '#9ca1a5', '#d9d6cf', '#8e9296', '#7a4034', '#2f4f6a', '#9ca1a5', '#d9d6cf'].map(function (c) { return R.L.paint(c, .03); });
    var Lshop = R.facade('glass', { H: 3, lit: .9, albedo: '#3e4a54', coat: .3, light: '#ffdcae' });
    var Lbulb = R.L.light('#ffd9a0', 2.2);

    /* ---- the park's own paving inside its outline (OpenStreetMap), the city's buildings kept off it ---- */
    var park = O([[-47.9,-29.8],[-4.8,-53.1],[33.0,22.8],[50.6,57.9],[9.4,77.7]]);
    /* The planned project 2047 (Triple 7 Fremont, models/p-2047.js) stands next door: its clear circle (70 m round its map point,
       here (77, 30)) and its drawn site (a 96 x 58 m rectangle on its podium, turned -28 degrees, centre here (60.2, 36.7)) reach
       into the park's north-east part. Rule: never clear or cover a project's site. So the mask stops at the project's circle,
       and nothing of this model is drawn inside the project's site rectangle (the dome, the mantis and two stacks are left out;
       said in notes-downtown-g.md for the lead). */
    var PC = [77, 30], PR = 70.5, SC = [60.2, 36.7], SU = [Math.cos(-28 * PI / 180), Math.sin(-28 * PI / 180)];
    function inSite(x, y) { var dx = x - SC[0], dy = y - SC[1], u = dx * SU[0] + dy * SU[1], v = -dx * SU[1] + dy * SU[0]; return Math.abs(u) < 48 && Math.abs(v) < 29; }
    var mk = [[-47.9,-29.8],[-4.8,-53.1],[17.9,-7.6]];
    for (var ai = 0; ai <= 8; ai++) { var aa = (212.5 - 69.5 * ai / 8) * PI / 180; mk.push([PC[0] + PR * Math.cos(aa), PC[1] + PR * Math.sin(aa)]); }
    mk.push([21.1, 72.1], [9.4, 77.7]);
    masks.push(O(mk));
    R.paving(O(mk), { color: '#cbc3b4', size: .9, band: 9, y: .04 });

    /* ---- containers: each stack (a city piece) filled with containers set across it, tiers of 10 ft ---- */
    var SPINE = [[-18, -36], [24, 58]];   // the courtyard's middle line: shop fronts face it
    function toSpine(x, y) { var a = SPINE[0], b = SPINE[1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return [a[0] + dx * t - x, a[1] + dy * t - y]; }
    function stack(ring, tiers) {
      var bb = K.obb(O(ring)), c = Math.cos(bb.rot), s = Math.sin(bb.rot), n = Math.max(1, Math.floor(bb.w / 2.5)), dep = Math.min(bb.d, 12.2), step = bb.w / n;
      var sp = toSpine(bb.cx, bb.cy), side = (sp[0] * -s + sp[1] * c) >= 0 ? 1 : -1, nx = -s * side, ny = c * side;   // the courtyard side
      for (var t = 0; t < tiers; t++) {
        var y0 = t * 3.05;
        for (var i = 0; i < n; i++) {
          var u = -bb.w / 2 + step * (i + .5), px = bb.cx + c * u, py = bb.cy + s * u, L = PAL[Math.floor(R.rand() * PAL.length)];
          R.box(px, py, y0, step - .12, dep, 2.9, bb.rot, L, R.L.roof(.4));
          // the shop front: glass in a white frame on the courtyard end
          var fx = px + nx * (dep / 2 + .04), fy = py + ny * (dep / 2 + .04);
          R.box(fx, fy, y0 + .1, step - .35, .08, 2.65, bb.rot, Lshop, Lwhite, true);
          R.box(fx + nx * .06, fy + ny * .06, y0 + 2.75, step - .1, .12, .18, bb.rot, Lwhite, Lwhite, true);
        }
        if (t > 0) {   // the walkway in front of the upper tiers, with its rail and a light under it
          var wx = bb.cx + nx * (dep / 2 + .8), wy = bb.cy + ny * (dep / 2 + .8);
          R.box(wx, wy, y0 - .05, bb.w, 1.5, .18, bb.rot, Lwhite, Lgrey);
          R.box(wx + nx * .72, wy + ny * .72, y0 + .13, bb.w, .06, 1.05, bb.rot, Lwhite, Lwhite, true);
          R.box(wx, wy, y0 - .08, bb.w - .4, 1.2, .03, bb.rot, R.L.light('#ffe2b8', .6), R.L.light('#ffe2b8', .6), true);
        }
      }
      // white posts at the corners of the stack
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var px = bb.cx + c * q[0] * bb.w / 2 - s * q[1] * dep / 2, py = bb.cy + s * q[0] * bb.w / 2 + c * q[1] * dep / 2;
        R.box(px, py, 0, .22, .22, tiers * 3.05, bb.rot, Lwhite, Lwhite, true); });
      R.glow(bb.cx + nx * (dep / 2 + 3), bb.cy + ny * (dep / 2 + 3), .2, bb.w * .55, 4, bb.rot, '#ffd8a8', .18);
    }
    var STACKS = [
      [[[6.5,60.3],[8.9,59.0],[6.5,54.7],[9.9,53.3],[8.6,50.8],[11.0,49.7],[9.1,46.1],[7.8,46.8],[6.3,43.5],[9.1,42.2],[7.3,38.9],[4.4,40.3],[3.0,37.2],[4.3,36.6],[2.4,33.0],[1.1,33.8],[-0.6,30.5],[0.8,29.9],[-1.0,26.6],[-9.7,31.1],[-7.9,34.6],[-7.1,34.2],[-5.5,37.4],[-6.3,37.7],[-4.5,41.3],[-3.7,40.9],[-2.1,44.0],[-1.6,43.7],[-0.1,46.6],[-0.7,46.9],[1.0,50.2],[0.3,50.5],[5.6,60.7]], 3],
      [[[33.4,26.0],[19.3,0.1],[14.0,2.7],[28.0,28.6]], 2],
      [[[16.4,52.1],[18.3,53.7],[23.6,46.6],[21.6,45.2]], 2],
      [[[16.4,52.1],[21.6,45.2],[36.1,32.2],[32.3,29.6],[15.6,51.6]], 1],
      [[[-26.5,-14.9],[-28.5,-25.5],[-31.9,-24.9],[-33.3,-32.1],[-40.8,-30.6],[-39.5,-23.4],[-35.0,-24.2],[-33.0,-13.5]], 2],
      [[[-21.7,-11.5],[-25.0,-28.8],[-28.5,-25.6],[-26.5,-14.9],[-33.0,-13.6],[-32.2,-9.5]], 1],
      [[[-24.6,0.5],[-24.1,0.2],[-29.8,-10.0],[-32.0,-9.5],[-25.9,1.3]], 1],
      [[[-14.0,11.4],[-11.7,10.1],[-19.1,-3.1],[-24.6,0.5],[-17.4,13.3]], 1],
      [[[-6.3,25.9],[-10.8,14.5],[-16.3,16.7],[-11.7,28.1]], 2],
      [[[-21.7,-32.0],[-0.5,-36.8],[-1.3,-40.4],[-27.5,-34.5],[-26.7,-30.9]], 1],
      [[[-21.5,-41.3],[-20.2,-38.8],[-9.8,-44.4],[-11.2,-46.9]], 2],
      [[[9.6,61.1],[11.3,62.9],[18.3,53.7],[16.4,52.1]], 1],
      [[[11.3,62.9],[9.6,61.1],[7.2,64.3],[9.1,65.8]], 2],
      [[[8.2,-10.8],[12.6,0.3],[17.6,-1.9],[13.1,-12.9]], 1],
      [[[9.0,-20.6],[7.6,-24.0],[2.0,-21.6],[3.3,-18.3]], 1]
    ];
    STACKS.forEach(function (q) { var b = K.obb(O(q[0])); if (!inSite(b.cx, b.cy)) stack(q[0], q[1]); });

    /* ---- the gate: a grey container bridge over the way in from Fremont Street, the name in big lit yellow letters ---- */
    var g0 = [8.0, 67.5], g1 = [21.6, 60.9], gr = Math.atan2(g1[1] - g0[1], g1[0] - g0[0]), gl = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]);
    var gc = [(g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2], gnx = Math.sin(gr), gny = -Math.cos(gr);   // gn: the side facing the street (north-east)
    gnx = -gnx; gny = -gny;
    R.box(gc[0], gc[1], 3.6, gl, 2.44, 2.9, gr, Lgrey, R.L.roof(.4));
    R.box(g1[0] - Math.cos(gr) * 1.3, g1[1] - Math.sin(gr) * 1.3, 0, 2.44, 2.44, 3.6, gr, Lgrey, Lgrey, true);   // its east leg
    R.letters3D(gc[0] + gnx * 1.25, gc[1] + gny * 1.25, 3.9, 2.1, gr + PI, { name: 'CONTAINER PARK', style: 'lit', color: '#ffc63a', k: 2.2, depth: .25, out: .12, font: '800' });
    R.glow(gc[0] + gnx * 4, gc[1] + gny * 4, .3, 12, 6, gr, '#ffd27a', .35);

    /* ---- the white geodesic dome, lit teal at night (OpenStreetMap way 397861232; 30 ft) ---- */
    var dx0 = 36.8, dy0 = 54.5, DR = 6.4;
    if (!inSite(dx0, dy0)) {
    R.cyl(dx0, dy0, DR, 0, 2.2, 24, R.L.paint('#dfe4e6', .05));
    R.dome(dx0, dy0, DR, 2.2, 6.9, R.L.lattice('#e6ecee', .25, 1.2), 24, 7);
    R.glow(dx0, dy0, .3, DR + 5, DR + 5, 0, '#5fd6d0', .45);
    R.glow(dx0, dy0, 6, DR + 1, DR + 1, 0, '#6fe0da', .12); }

    /* ---- the praying mantis (OpenStreetMap point "Fire Breathing Praying Mantis Statue"), metal, green and rust ---- */
    (function () {
      var mx = 27.5, my = 60.0, h0 = 0; if (inSite(mx, my)) return; var a = gr + PI * .55, ca = Math.cos(a), sa = Math.sin(a);
      var P = function (f, sd, h) { return [mx + ca * f - sa * sd, my + sa * f + ca * sd, h]; };
      var Lg = R.L.paint('#6e8a3a', .05), Lr = R.L.paint('#9a5a2c', .05), Ly = R.L.paint('#b8a640', .06);
      R.pipe(P(-6, 0, 2.6), P(-1, 0, 3.4), .9, Lg); R.pipe(P(-1, 0, 3.4), P(1.5, 0, 7.5), .45, Lg);   // abdomen and thorax
      R.cyl(P(2, 0, 8.4)[0], P(2, 0, 8.4)[1], .7, 7.7, 9.1, 8, Ly);                                  // head
      [-1, 1].forEach(function (sd) {
        R.pipe(P(1.4, sd * .3, 7), P(3.2, sd * 1.1, 9.6), .28, Lr); R.pipe(P(3.2, sd * 1.1, 9.6), P(4.4, sd * 1.4, 7.4), .22, Lg);   // the raised fore-arms
        R.pipe(P(-.5, sd * .2, 3.2), P(.2, sd * 2.8, 0), .18, Lg); R.pipe(P(-2.5, sd * .2, 3), P(-3.8, sd * 3, 0), .18, Lg);        // legs
        R.pipe(P(2.2, sd * .2, 9), P(4.4, sd * 1.6, 12.4), .06, Lr);                                     // antennae
        R.cyl(P(4.4, sd * 1.6, 12.4)[0], P(4.4, sd * 1.6, 12.4)[1], .14, 12.3, 12.6, 6, R.L.light('#ffb050', 2.5));   // the burners at their tips
      });
      R.glow(mx, my, .3, 7, 7, 0, '#ffb878', .25);
    })();

    /* ---- the clock tower: a black container on end, 40 ft, a clock near its top ---- */
    var ck = K.obb(O([[-4.3,-4.8],[-4.6,-8.8],[-7.2,-8.4],[-6.7,-4.5]]));
    R.box(ck.cx, ck.cy, 0, ck.w, ck.d, 40 * FT, ck.rot, Lblack, R.L.roof(.3));
    [0, 1, 2, 3].forEach(function (k) { var r = ck.rot + k * PI / 2, half = (k % 2 ? ck.w : ck.d) / 2 + .03, nx = Math.sin(r), ny = -Math.cos(r);
      R.box(ck.cx + nx * half, ck.cy + ny * half, 40 * FT - 3.6, 1.9, .04, 1.9, r, R.L.light('#bcd2ff', .9), R.L.light('#bcd2ff', .9), true);
      R.member([ck.cx + nx * (half + .03), ck.cy + ny * (half + .03), 40 * FT - 2.65], [ck.cx + nx * (half + .03) + Math.cos(r) * .7, ck.cy + ny * (half + .03) + Math.sin(r) * .7, 40 * FT - 2.4], .08, .08, Lblack); });

    /* ---- the giant treehouse slide (OpenStreetMap point; form assumed): a steel tree, its platform, a spiral tube ---- */
    var tx = 1.5, ty = 2.2;
    R.cyl(tx, ty, .9, 0, 9.5, 10, R.L.paint('#6a5a48', .03));
    R.cyl(tx, ty, 3.2, 8.4, 8.8, 14, R.L.timber('#8a6a4c'));
    R.lathe(tx, ty, [[2.5, 9.6], [5.2, 10.8], [4.8, 12.4], [2.4, 13.4], [.1, 13.8]], 10, R.L.leaf('#4a5c30', .3));
    var prev = null; for (var k = 0; k <= 24; k++) { var aa = k / 24 * PI * 3.2, rr = 3.6, q = [tx + Math.cos(aa) * rr, ty + Math.sin(aa) * rr, 8.4 - 7.6 * k / 24]; if (prev) R.pipe(prev, q, .55, R.L.paint('#d8d4cc', .06)); prev = q; }
    R.glow(tx, ty, .3, 9, 9, 0, '#ffe0b0', .18);

    /* ---- the event stage (the city's 2 ft piece, OpenStreetMap way 397861246) ---- */
    var stg = O([[-8.1,-35.1],[-21.7,-32.0],[-20.1,-24.9],[-6.5,-28.0]]);
    R.walls(stg, 0, .6, R.L.paint('#2a2b2d', .02), 0); R.cap(stg, [], .6, R.L.timber('#6a5a4a', true));
    R.glow(-14, -30, .7, 8, 5, .22, '#ffd8b0', .25);

    /* ---- strings of lights over the courtyard between the stacks ---- */
    [[[-5, 36, 8.4], [18, 24, 5.6]], [[-9, 22, 5.6], [14, 6, 5.6]], [[-16, 6, 2.6], [10, -6, 2.6]], [[2, 52, 8.4], [20, 40, 5.6]], [[-24, -8, 5.6], [8, -12, 2.6]]].forEach(function (s) {
      var A = s[0], B = s[1], sag = 1.2, pv = null;
      for (var k2 = 0; k2 <= 8; k2++) { var t = k2 / 8, p = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t + .4 - sag * 4 * t * (1 - t)];
        if (pv) R.member(pv, p, .03, .03, Lblack); R.box(p[0], p[1], p[2] - .18, .22, .22, .22, 0, Lbulb, Lbulb); pv = p; } });

    var r = R.finish();
    r.masks = masks;
    if (/[?&]lmstats=(1|g)\b/.test(location.search)) console.log('LMSTATS L-container-park tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
