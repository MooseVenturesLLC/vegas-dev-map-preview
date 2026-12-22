/* Harry Reid Airport Expansion (id 2027), Transportation, Planned. Site picture: _photos/2027/hero.png (a gate diagram).
   Research (see notes-E.md): _photos/2027/research/fox5-nextera.png (the airport's "NextEra of LAS" conceptual rendering,
   2026: a new pier concourse running out from Terminal 1 onto the apron, a long broad white roof with deep eaves over
   warm-lit glazed walls, a bend in plan, a wider glazed head at the far end, jet bridges and parked aircraft on both sides,
   the existing Terminal 1 garage behind it). */
VDMModels.define('2027', {
  name: 'Harry Reid Airport Expansion',
  archetype: 'transport (airport pier concourse)',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'Modelled from the airport\'s 2026 conceptual rendering: a new pier concourse out of Terminal 1 (the press: Terminal 1 ' +
    'from "39 gates to 65" through "a pier-style design"), a broad white roof with deep eaves and a raised spine over ' +
    'warm-lit glazed walls on a solid apron level, a bend in plan and a wider glazed head, jet bridges and aircraft at the ' +
    'gates. The rendering is conceptual and no plan is published, so the pier is placed on the open apron south of the ' +
    'Terminal 1 building, between the B and C concourses that the Guide already draws, and nothing existing is cleared ' +
    '(clear 0). Assumed: about 40 m wide, about 430 m long with a 70 x 44 m head, roof 16 m at the eaves and 21 m at the ' +
    'spine. The multimodal centres and roadway work named in the record have no published design or confirmed site at ' +
    'this point and are not drawn. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff4e6', material: { glass: '#2a3440', coat: .3, light: '#fff0dc', stone: '#e6e2da', podium: '#cfcac0' } });
    var PI = Math.PI, i;
    var Lroof = R.L.concrete(.12, '#f1efea'), Lsoff = R.L.paint('#c89a62', .14), Lbase = R.L.concrete(.05, '#c4beb4');
    var Lglass = function (H) { return R.facade('glass', { H: H, lit: .8, albedo: '#2a3440', coat: .3, light: '#ffe2bc' }); };
    var W = 40, eave = 16, ridge = 21, apron = 5.5;

    /* one straight piece of pier from A to B (x, y), width w */
    function pier(A, B, w, ext) {
      var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ex = dx / L, ey = dy / L, nx = -ey, ny = ex, e0 = ext ? ext[0] : 0, e1 = ext ? ext[1] : 0;
      var P = function (u, v) { return [A[0] + ex * u + nx * v, A[1] + ey * u + ny * v]; };
      var body = K.orient([P(-e0, -w / 2), P(L + e1, -w / 2), P(L + e1, w / 2), P(-e0, w / 2)], true);
      R.walls(body, 0, apron, R.facade('plain', { H: apron, albedo: '#b8b2a8', color: '#ffe8cc' }), 0);
      R.walls(K.offset(body, .6), apron, eave - .6, Lglass(eave - apron), apron);
      R.cap(body, [], eave - .6, Lsoff, true);
      // the roof: two shallow slopes from the eaves (4.5 m out) up to the spine, a fascia, the soffit under the eaves
      [-1, 1].forEach(function (sd) {
        R.surface(function (s, t) { var u = -e0 - 4 + (L + e0 + e1 + 8) * s, v = sd * (w / 2 + 4.5) * (1 - t); var p = P(u, v); return [p[0], p[1], eave + (ridge - eave) * t]; }, 6, 2, Lroof, { from: [P(L / 2, 0)[0], P(L / 2, 0)[1], 0] });
        R.surface(function (s, t) { var u = -e0 - 4 + (L + e0 + e1 + 8) * s, v = sd * (w / 2 + (4.5 - 4.5 * t)); var p = P(u, v); return [p[0], p[1], eave - .9]; }, 4, 1, Lsoff, { from: [P(L / 2, 0)[0], P(L / 2, 0)[1], -20] });
        var a = P(-e0 - 4, sd * (w / 2 + 4.5)), b = P(L + e1 + 4, sd * (w / 2 + 4.5));
        R.member([a[0], a[1], eave - .45], [b[0], b[1], eave - .45], .3, .9, R.L.concrete(.1, '#f4f2ee'));
      });
      // gable ends: a triangle of roof edge
      [[-e0 - 4, 1], [L + e1 + 4, -1]].forEach(function (g) { var p0 = P(g[0], -(w / 2 + 4.5)), p1 = P(g[0], w / 2 + 4.5), pm = P(g[0], 0);
        R.facePoly([[p0, eave - .9], [p1, eave - .9], [pm, ridge]], R.L.concrete(.16, '#ecebe6')); });
      // the long skylight along the spine
      var s0 = P(0, 0), s1 = P(L, 0); R.member([s0[0], s0[1], ridge + .15], [s1[0], s1[1], ridge + .15], 3.2, .3, R.L.glassRoof('#ffe6c4', .35));
      return { P: P, L: L, ex: ex, ey: ey, nx: nx, ny: ny };
    }

    /* an aircraft (narrow-body, about 38 m long, 35 m span), nose at (x, y) pointing toward heading h */
    var Lwhite = R.L.paint('#eeeeec', .12), Ltail = R.L.paint('#1e3a6a', .1), Lgrey = R.L.paint('#9a9ea4', .06);
    function plane(x, y, h) {
      var c = Math.cos(h), s = Math.sin(h), Q = function (u, v, z) { return [x - c * u - s * v, y - s * u + c * v, z]; };
      R.surface(function (a, t) { var u = a * 38, r = 1.95 * Math.min(1, Math.sqrt(Math.min(u, 38 - u) / 4)) * (u > 30 ? Math.max(.25, 1 - (u - 30) / 10) : 1), an = t * 2 * PI;
        var p = Q(u, Math.cos(an) * r, 3.4 + Math.sin(an) * r + (u > 30 ? (u - 30) * .18 : 0)); return p; }, 14, 8, Lwhite, { from: Q(19, 0, 3.4) });
      [-1, 1].forEach(function (sd) {
        R.facePoly([[Q(14, sd * 1.8)], [Q(21, sd * 1.8)], [Q(26, sd * 17.5)], [Q(23.5, sd * 17.5)]].map(function (q) { var p = q[0]; return [[p[0], p[1]], 2.6]; }), Lwhite);
        R.facePoly([[Q(33, sd * .5)], [Q(37, sd * .5)], [Q(38.5, sd * 6.5)], [Q(36.6, sd * 6.5)]].map(function (q) { var p = q[0]; return [[p[0], p[1]], 5.2]; }), Lwhite);
        var e = Q(17.5, sd * 5.8); R.member([e[0] - c * 1.6, e[1] - s * 1.6, 2.1], [e[0] + c * 2.2, e[1] + s * 2.2, 2.1], 1.9, 1.9, Lgrey, true);
      });
      var f0 = Q(32, 0), f1 = Q(38, 0), f2 = Q(38.6, 0);
      R.facePoly([[[f0[0], f0[1]], 5.4], [[f1[0], f1[1]], 5.4], [[f2[0], f2[1]], 12.2]], Ltail);
      R.facePoly([[[f1[0], f1[1]], 5.4], [[f0[0], f0[1]], 5.4], [[f2[0], f2[1]], 12.2]], Ltail);
    }
    /* a jet bridge from the pier wall out to a parked aircraft's door */
    function bridge(p, nx, ny, len) {
      var a = [p[0] + nx * 1, p[1] + ny * 1], b = [p[0] + nx * len, p[1] + ny * len];
      R.member([a[0], a[1], apron + 1.6], [b[0], b[1], 4.6], 3.2, 3.2, R.L.concrete(.08, '#c8c8c4'), true);
      R.member([b[0], b[1], 0], [b[0], b[1], 3.0], .5, .5, Lgrey);
      R.box(b[0], b[1], 0, 2.6, 1.2, .8, Math.atan2(ny, nx), Lgrey, Lgrey);
    }

    /* ---- the pier: out of the terminal, a bend, the wide head ---- */
    var A = [15, -58], B = [15, -238], C = [-38, -440];
    var s1 = pier(A, B, W, [0, 14]), s2 = pier(B, C, W, [6, 0]);
    var head = pier([C[0] + (C[0] - B[0]) * .02, C[1] + (C[1] - B[1]) * .02], [C[0] + (C[0] - B[0]) * .2, C[1] + (C[1] - B[1]) * .2], 72);
    // a raised glazed lantern at the head, where the rendering's roof lifts
    var hc = [C[0] + (C[0] - B[0]) * .11, C[1] + (C[1] - B[1]) * .11];
    R.lathe(hc[0], hc[1], [[16, ridge], [16, ridge + 3.5], [14, ridge + 3.5]], 24, R.facade('glass', { H: 3.5, lit: .95, albedo: '#2a3440', light: '#ffe2bc' }));
    R.cap(K.circle(hc[0], hc[1], 14, 24), [], ridge + 3.5, Lroof);

    /* ---- gates: jet bridges and aircraft ---- */
    [[s1, [60, 140]], [s2, [40, 110, 180]]].forEach(function (sg) { var S = sg[0];
      sg[1].forEach(function (u) { [-1, 1].forEach(function (sd) {
        if (S === s1 && sd < 0 && u > 100) return;                                     // keep clear of the B concourse
        var p = S.P(u, sd * W / 2), nx = S.nx * sd, ny = S.ny * sd; bridge(p, nx, ny, 22);
        var door = [p[0] + nx * 22, p[1] + ny * 22]; plane(door[0] - S.ex * 4 + nx * 2, door[1] - S.ey * 4 + ny * 2, Math.atan2(-ny, -nx));
      }); }); });
    var hdir = [(C[0] - B[0]) / Math.hypot(C[0] - B[0], C[1] - B[1]), (C[1] - B[1]) / Math.hypot(C[0] - B[0], C[1] - B[1])];
    [-24, 0, 24].forEach(function (v) { var p = [C[0] + hdir[0] * 30 - hdir[1] * v, C[1] + hdir[1] * 30 + hdir[0] * v];
      bridge(p, hdir[0], hdir[1], 14); plane(p[0] + hdir[0] * 18, p[1] + hdir[1] * 18, Math.atan2(-hdir[1], -hdir[0])); });

    /* ---- apron: service road paint and a few vehicles ---- */
    for (i = 0; i < 10; i++) { var t = R.rand(), q = [15 + (R.rand() - .5) * 120, -80 - t * 340]; if (Math.abs(q[0] - 15) < 26) continue;
      R.box(q[0], q[1], 0, 3.6, 2, 1.8, R.rand() * PI, R.L.paint(R.rand() < .5 ? '#e8e6e0' : '#e0b020', .08), R.L.paint('#cfcfca', .04)); }
    R.site(K.orient([[-50, -50], [80, -50], [80, -250], [30, -470], [-110, -500], [-80, -250], [-50, -230]], true), { feather: 10, pad: false });
    return R.finish();
  }
});
