/* Harry Reid Airport Expansion (id 2027), Transportation, Planned. Site picture: _photos/2027/hero.png (a gate diagram).
   GRADE A: built from the airport's own two conceptual renderings of the new Terminal 1 (saved in _photos/2027/research/):
   las-t1-day-proposed.jpg and las-t1-dusk-proposed.jpg, alt text "LAS T1 Day Proposed" and "LAS T1 Dusk Proposed", from the
   airport's page https://www.harryreidairport.com/maximizing-terminal-one (read 2026-12-22). What they show: Terminal 1's cluster concourses (A and B gates)
   gone; in their place two broad pier concourses run out from a central hub at the Terminal 1 building, one toward the
   west-north-west, one toward the south, each ending in a wider glazed head; long white roofs with deep eaves and a thin lit
   line under the edge, warm-lit glazed hold rooms on a solid apron level, a hub under a sweeping curved roof with a tall
   glazed front to the apron, jet bridges and parked narrow-body jets all round; the C concourse, the garage and the trams
   stay. Sources (all read 2026-12-22):
   - "The cluster concourses will be demolished and replaced with a pier-design concept." "Adds up to 14 new gates."
     "Developing the northeast ramp is critical": https://www.harryreidairport.com/maximizing-terminal-one
   - gates "from 39 to 65" through "a redesign of the A and B gates"; new concourses like "an ocean pier jutting out from the
     main building": https://thenevadaindependent.com/article/reid-airport-expansion-plans-call-for-more-passenger-gates-could-reduce-delays
   Placement: the Guide draws Terminal 1 from its own data (app/base/data/strip.json): the A gates cluster (building 4867)
   and the B gates cluster (7241) are the cluster concourses the plan replaces; the model stands on their ground (offset
   [-262, -113] from the record's point; clear 170 takes exactly those two, and a small apron building, out of the Guide's
   scene before it is built, and keeps the Terminal 1 building 4874, 229 m away, its garage and the C concourse). */
VDMModels.define('2027', {
  name: 'Harry Reid Airport Expansion',
  archetype: 'transport (airport pier concourses)',
  status: 'Planned',
  clear: 170,
  rot: 0,
  offset: [-262, -113],
  note: 'Grade A. Built from the airport\'s two conceptual renderings of the new Terminal 1 ("LAS T1 Day Proposed" and "LAS T1 ' +
    'Dusk Proposed", harryreidairport.com, maximizing-terminal-one, read 2026-12-22): the cluster concourses (A and B gates) ' +
    'replaced by two broad pier concourses from a central hub at the Terminal 1 building, one west-north-west and one south, ' +
    'each with a wider glazed head; long white roofs with deep eaves and a lit line under the edge over warm-lit glazed hold ' +
    'rooms on a solid apron level; the hub under a sweeping curved roof with a tall glazed front; jet bridges and narrow-body ' +
    'jets at every gate. Placed on the ground of the two cluster concourses in the Guide\'s own data (they are taken out; the ' +
    'Terminal 1 building, garage and C concourse stay). Assumed (the renderings are conceptual and no plan is published): ' +
    'pier lengths about 265 and 235 m, widths 44 and 48 m, heads 70 x 50 m, roof eaves 17.5 m, the hub about 130 x 80 m with ' +
    'its roof 19 to 30 m, 26 gates in all. The multimodal centres, roadway flyovers and the wing on the former Terminal 2 site ' +
    'have no published design and are not drawn. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4e6', material: { glass: '#2a3440', coat: .3, light: '#fff0dc', stone: '#e6e2da', podium: '#cfcac0' } });
    var PI = Math.PI, i;
    /* the Guide's frame (metres east and north of its origin) to this model's local frame (the record's point plus the offset) */
    var GX = 2022.4 - 262, GY = -3286.6 - 113;
    function G(gx, gy) { return [gx - GX, gy - GY]; }

    var Lroof = R.L.shell('#ebe9e3', .2, 3.4), Lsoff = R.L.mat('#d9cbb4'), Lfascia = R.L.mat('#f2f0ea');
    var Lbase = R.facade('plain', { H: 5.5, albedo: '#c9c5bd', color: '#ffe8cc' });
    var Lline = R.L.light('#ffe9cc', 1.3);
    var glass = function (H) { return R.facade('glass', { H: H, lit: .85, albedo: '#2c3646', coat: .28, light: '#ffdcb0' }); };
    var apron = 5.5, eave = 17.5, ridge = 19.4, ovh = 5;

    /* one straight pier from A to B (local x, y), width w; ext extends the body past A and B. Returns its frame. */
    function pier(A, B, w, ext) {
      var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ex = dx / L, ey = dy / L, nx = -ey, ny = ex, e0 = ext ? ext[0] : 0, e1 = ext ? ext[1] : 0;
      var P = function (u, v) { return [A[0] + ex * u + nx * v, A[1] + ey * u + ny * v]; };
      var body = K.orient([P(-e0, -w / 2), P(L + e1, -w / 2), P(L + e1, w / 2), P(-e0, w / 2)], true);
      R.walls(body, 0, apron, Lbase, 0);
      R.walls(K.offset(body, .8), apron, eave - .7, glass(eave - apron), apron);
      // mullion rhythm on the glass: slim white fins every 9 m on both long sides
      [-1, 1].forEach(function (sd) { for (var u = -e0 + 4.5; u < L + e1 - 2; u += 9) { var p = P(u, sd * (w / 2 - .8 + .25)); R.box(p[0], p[1], apron, .35, .35, eave - apron - .7, Math.atan2(ey, ex), Lfascia); } });
      // the roof: two shallow slopes from the eaves (ovh out) up to a low spine; soffit under the overhang; a thick white fascia with the lit line under it
      var from = P(L / 2, 0);
      [-1, 1].forEach(function (sd) {
        R.surface(function (s, t) { var u = -e0 - ovh + (L + e0 + e1 + 2 * ovh) * s, v = sd * (w / 2 + ovh) * (1 - t); var p = P(u, v); return [p[0], p[1], eave + (ridge - eave) * t]; }, 4, 2, Lroof, { from: [from[0], from[1], 0], roof: true });
        R.surface(function (s, t) { var u = -e0 - ovh + (L + e0 + e1 + 2 * ovh) * s, v = sd * (w / 2 + ovh * (1 - t)); var p = P(u, v); return [p[0], p[1], eave - 1.1]; }, 3, 1, Lsoff, { from: [from[0], from[1], -30] });
        var a = P(-e0 - ovh, sd * (w / 2 + ovh)), b = P(L + e1 + ovh, sd * (w / 2 + ovh));
        R.member([a[0], a[1], eave - .5], [b[0], b[1], eave - .5], .35, 1.2, Lfascia);
        var a2 = P(-e0 - ovh + 1, sd * (w / 2 + ovh - .5)), b2 = P(L + e1 + ovh - 1, sd * (w / 2 + ovh - .5));
        R.member([a2[0], a2[1], eave - 1.18], [b2[0], b2[1], eave - 1.18], .5, .08, Lline);
      });
      // the far end: fascia and a lit line across the gable, a triangle of roof edge
      [[-e0 - ovh, 1], [L + e1 + ovh, -1]].forEach(function (g) { var p0 = P(g[0], -(w / 2 + ovh)), p1 = P(g[0], w / 2 + ovh), pm = P(g[0], 0);
        R.facePoly([[p0, eave - 1.1], [p1, eave - 1.1], [pm, ridge], ], Lfascia, { from: [from[0], from[1], eave] }); });
      return { P: P, L: L, ex: ex, ey: ey, nx: nx, ny: ny, w: w, e0: e0, e1: e1 };
    }
    /* a pier's wider glazed head at its far end, its roof lifted a little above the pier's */
    function head(S, w2, d2) {
      var P = S.P, u0 = S.L - 6, u1 = S.L + d2 - 6, ring = K.orient([P(u0, -w2 / 2), P(u1, -w2 / 2), P(u1, w2 / 2), P(u0, w2 / 2)], true), c = P((u0 + u1) / 2, 0);
      R.walls(ring, 0, apron, Lbase, 0);
      R.walls(K.offset(ring, .8), apron, eave + 1.3, glass(eave + 1.3 - apron), apron);
      var roofR = K.orient([P(u0 - 2, -w2 / 2 - ovh), P(u1 + ovh, -w2 / 2 - ovh), P(u1 + ovh, w2 / 2 + ovh), P(u0 - 2, w2 / 2 + ovh)], true);
      R.asRoof(function () { R.cap(roofR, [], eave + 2.6, Lroof); });
      R.cap(roofR, [], eave + 1.4, Lsoff, true);
      R.walls(roofR, eave + 1.4, eave + 2.6, R.facade('plain', { H: 1.2, albedo: '#f0eee8', color: '#fff' }), eave + 1.4);
      R.glowLine(roofR, .6, eave + 1.3, '#ffe2bc', .5, true);
      return { c: c, u1: u1, w2: w2 };
    }

    /* aircraft: a narrow-body jet (about 38 m long, 35 m span), nose at (x, y), pointing toward heading h */
    var Lwhite = R.L.mat('#eeeeec'), Ltail = R.L.paint('#2a4a7c', .02), Lgrey = R.L.mat('#9a9ea4'), Lbelly = R.L.mat('#c8ccd0');
    function plane(x, y, h, tail) {
      var c = Math.cos(h), s = Math.sin(h), Q = function (u, v, z) { return [x - c * u - s * v, y - s * u + c * v, z]; };
      R.surface(function (a, t) { var u = a * 38, r = 1.95 * Math.min(1, Math.sqrt(Math.min(u, 38 - u) / 4)) * (u > 30 ? Math.max(.25, 1 - (u - 30) / 10) : 1), an = t * 2 * PI;
        return Q(u, Math.cos(an) * r, 3.4 + Math.sin(an) * r + (u > 30 ? (u - 30) * .18 : 0)); }, 12, 6, Lwhite, { from: Q(19, 0, 3.4) });
      [-1, 1].forEach(function (sd) {
        R.facePoly([Q(14, sd * 1.8), Q(21, sd * 1.8), Q(26, sd * 17.5), Q(23.5, sd * 17.5)].map(function (p) { return [[p[0], p[1]], 2.6]; }), Lwhite, { toward: [0, 0, 1] });
        R.facePoly([Q(14, sd * 1.8), Q(21, sd * 1.8), Q(26, sd * 17.5), Q(23.5, sd * 17.5)].map(function (p) { return [[p[0], p[1]], 2.55]; }), Lbelly, { down: true });
        R.facePoly([Q(33, sd * .5), Q(37, sd * .5), Q(38.5, sd * 6.5), Q(36.6, sd * 6.5)].map(function (p) { return [[p[0], p[1]], 5.2]; }), Lwhite, { toward: [0, 0, 1] });
        var e = Q(17.5, sd * 5.8); R.member([e[0] - c * 1.6, e[1] - s * 1.6, 2.1], [e[0] + c * 2.2, e[1] + s * 2.2, 2.1], 1.9, 1.9, Lgrey, true);
      });
      var f0 = Q(32, 0), f1 = Q(38, 0), f2 = Q(38.6, 0);
      R.facePoly([[[f0[0], f0[1]], 5.4], [[f1[0], f1[1]], 5.4], [[f2[0], f2[1]], 12.2]], tail || Ltail, { toward: [-s, c, 0] });
      R.facePoly([[[f0[0], f0[1]], 5.4], [[f1[0], f1[1]], 5.4], [[f2[0], f2[1]], 12.2]], tail || Ltail, { toward: [s, -c, 0] });
    }
    var tails = [R.L.paint('#2a4a7c', .02), R.L.paint('#c23a2a', .02), R.L.paint('#e8b020', .02), R.L.paint('#1e2a44', .02), R.L.paint('#3a7ab8', .02)];
    /* one gate: the plane parked nose-in at lateral position u along a wall whose outward normal is (nx, ny); an apron-drive
       jet bridge from the wall's rotunda to its forward door; the yellow lead-in line; a tug and baggage carts */
    var Lbr = R.L.mat('#c9cbc8'), Lyel = R.L.paint('#d8a92a', .02), Lgse = R.L.paint('#e8e6e0', .03);
    function gate(wall, nx, ny, ex, ey, k) {
      var nose = [wall[0] + nx * 6, wall[1] + ny * 6];
      plane(nose[0], nose[1], Math.atan2(-ny, -nx), tails[k % tails.length]);
      var rot = [wall[0] - ex * 13 + nx * 1, wall[1] - ey * 13 + ny * 1], door = [wall[0] - ex * 2.4 + nx * 12, wall[1] - ey * 2.4 + ny * 12];
      R.member([rot[0], rot[1], apron + .3], [door[0], door[1], 4.6], 3.0, 3.1, Lbr, true);
      R.lathe(rot[0], rot[1], [[2.4, 0], [2.4, apron + 2.2]], 10, Lbr);
      R.member([door[0] - nx * 3, door[1] - ny * 3, 0], [door[0] - nx * 3, door[1] - ny * 3, 3.0], .5, .5, Lgrey);
      R.ribbon([[wall[0] + nx * 3, wall[1] + ny * 3], [wall[0] + nx * 60, wall[1] + ny * 60]], .25, .1, Lyel);
      var t = [wall[0] + ex * 9 + nx * 20, wall[1] + ey * 9 + ny * 20];
      R.box(t[0], t[1], 0, 3.4, 1.9, 1.7, Math.atan2(ny, nx), Lgse, R.L.mat('#cfcfca'));
      for (var j = 0; j < 3; j++) R.box(t[0] + nx * (4.5 + j * 3.4), t[1] + ny * (4.5 + j * 3.4), .3, 2.8, 1.6, 1.3, Math.atan2(ny, nx), R.L.mat('#b8bcc0'), R.L.mat('#d8d8d4'));
    }

    /* ---- the hub: at the Terminal 1 building where the old cluster concourses left it; its glazed front faces the apron
       (south-west); a sweeping roof rises from the apron edge to the landside and swells along its length ---- */
    var hc = G(1838, -3357), hrot = 117 * PI / 180, HW = 130, HD = 80, hcs = Math.cos(hrot), hsn = Math.sin(hrot);
    var HP = function (s, t) { return [hc[0] + hcs * s - hsn * t, hc[1] + hsn * s + hcs * t]; };   // s along (117 deg), t toward the landside (27 deg)
    var hubRing = K.orient([HP(-HW / 2, -HD / 2), HP(HW / 2, -HD / 2), HP(HW / 2, HD / 2), HP(-HW / 2, HD / 2)], true);
    var hroof = function (s, t) { return 19.5 + 5.5 * Math.sin(PI * Math.max(0, Math.min(1, s))) + 6 * t * t; };   // s, t 0..1
    var hubTop = function (x, y) { var dx = x - hc[0], dy = y - hc[1], s = (dx * hcs + dy * hsn) / HW + .5, t = (-dx * hsn + dy * hcs) / HD + .5; return hroof(s, t) - 1.4; };
    R.walls(hubRing, 0, apron, Lbase, 0);
    R.prism(K.offset(hubRing, .8), apron, hubTop, R.facade('glass', { H: 24, lit: .95, albedo: '#3a4a60', coat: .35, light: '#ffe6c4' }), { vBase: apron, roof: Lsoff });
    // tall mullions on the apron front
    for (i = -6; i <= 6; i++) { var mp = HP(i * 10, -HD / 2 + .9); R.box(mp[0], mp[1], apron, .5, .5, hubTop(mp[0], mp[1]) - apron, hrot, Lfascia); }
    R.surface(function (s, t) { var S2 = -.06 + 1.12 * s, T2 = -.14 + 1.1 * t, p = HP((S2 - .5) * HW, (T2 - .5) * HD); return [p[0], p[1], hroof(S2, T2)]; }, 10, 6, Lroof, { from: [hc[0], hc[1], 0], roof: true });
    R.surface(function (s, t) { var S2 = -.06 + 1.12 * s, T2 = -.14 + .14 * t, p = HP((S2 - .5) * HW, (T2 - .5) * HD); return [p[0], p[1], hroof(S2, T2) - 1.2]; }, 10, 1, Lsoff, { from: [hc[0], hc[1], -40] });
    var e0 = HP(-.56 * HW, -.64 * HD), e1 = HP(.56 * HW, -.64 * HD);
    R.surface(function (s, t) { var p = HP((-.56 + 1.12 * s) * HW, -.64 * HD); return [p[0], p[1], hroof(-.06 + 1.12 * s, -.14) - 1.25 * t]; }, 10, 1, Lfascia, { from: [hc[0], hc[1], 10] });
    R.ribbon([e0, e1], .1, function (t) { return hroof(-.06 + 1.12 * t, -.14) - 1.3; }, Lline);
    R.glow(HP(0, -HD / 2 - 12)[0], HP(0, -HD / 2 - 12)[1], .15, 50, 14, hrot, '#ffd9aa', .12);

    /* ---- the two piers and their heads ---- */
    var pW = pier(G(1812, -3337), G(1578, -3229), 44, [0, 0]);       // west-north-west (the old A gates)
    var pS = pier(G(1852, -3398), G(1814, -3630), 48, [0, 0]);       // south (the old B gates)
    var hW = head(pW, 70, 50), hS = head(pS, 72, 50);

    /* ---- gates along both sides of each pier, then round each head ---- */
    var k = 0;
    [[pW, [62, 112, 162, 212]], [pS, [58, 108, 158]]].forEach(function (sg) { var S = sg[0];
      sg[1].forEach(function (u) { [-1, 1].forEach(function (sd) {
        if (S === pS && sd > 0 && u < 70) return;                                     // the hub's corner
        var wall = S.P(u, sd * S.w / 2), nx = S.nx * sd, ny = S.ny * sd;
        gate([wall[0] + nx * .5, wall[1] + ny * .5], nx, ny, S.ex * sd, S.ey * sd, k++); }); }); });
    [[pW, hW], [pS, hS]].forEach(function (q) { var S = q[0], H = q[1];
      [-1, 1].forEach(function (sd) { var wall = S.P(S.L + 14, sd * H.w2 / 2); gate(wall, S.nx * sd, S.ny * sd, S.ex * sd, S.ey * sd, k++); });
      [-20, 20].forEach(function (v) { var wall = S.P(H.u1, v); gate(wall, S.ex, S.ey, -S.nx, -S.ny, k++); }); });
    // two more on the hub's apron front, between the piers
    [-22, 26].forEach(function (s) { var wall = HP(s, -HD / 2); gate(wall, hsn, -hcs, hcs, hsn, k++); });

    /* ---- apron lighting: tall masts between the gate rows ---- */
    [G(1640, -3330), G(1730, -3470), G(1720, -3590), G(1690, -3170), G(1905, -3560)].forEach(function (q) {
      R.member([q[0], q[1], 0], [q[0], q[1], 30], .7, .7, R.L.mat('paintedSteel')); R.box(q[0], q[1], 30, 1.6, 3.2, .6, 0, R.L.light('#fff4e6', 2.4));
      R.glow(q[0], q[1], .15, 40, 40, 0, '#fff1de', .1); });

    R.site(K.orient([G(1900, -3300), G(1895, -3430), G(1880, -3700), G(1740, -3705), G(1750, -3420), G(1520, -3290), G(1545, -3150), G(1800, -3270)], true), { feather: 10, pad: false });
    return R.finish();
  }
});
