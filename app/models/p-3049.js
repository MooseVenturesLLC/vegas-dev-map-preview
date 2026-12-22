/* Boulder City Municipal Airport Improvements (id 3049), Non-Tourism, Planned. Picture: _photos/3049/hero.jpg (the airport
   as it stands today, from a flight simulator: the two storey tan terminal with red trim and its small tower cab, the
   helicopter pads, the apron, and at the back rows of large white box hangars with flat roofs). The project itself is
   not pictured: the description gives about 40 acres east of the existing taxiways, up to 170 new hangars, taxi lanes,
   apron work and a possible clubhouse. */
VDMModels.define('3049', {
  name: 'Boulder City Municipal Airport Improvements',
  archetype: 'airport hangar expansion',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'Placed where the airport master plan (Exhibit 5A) draws the north development area, north-west of the terminal ' +
    'between the golf course and the old closed runway, which is where the 2026 lease is reported ("on the north end"). ' +
    'The terminal at the map point and the existing hangars stay and are not touched (clear 0). Drawn: the master ' +
    'plan\'s large hangars (three 120 x 200 ft, two 100 x 300 ft) with their taxilanes, four rows of T-hangars for most ' +
    'of the 170 hangars of the winning proposal (sizes range "from 40 feet wide for piston singles up to 120 feet ' +
    'wide"), blue-lit taxilanes, the clubhouse the proposal includes, and a few light aircraft. Row layout, building ' +
    'heights (5.5 to 12 m) and the clubhouse form are assumed; no hangar design has been published.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f0f2f6', material: { stone: '#d9c6a4', light: '#ffe8cc' } });
    var PI = Math.PI;
    var Lw = R.L.shed(5.5, '#d4d7da', 0, '#fff0dc'), Lroof = R.L.shell('#b8bcc2', .06, 3.2), Ldoor = R.L.paint('#aeb3b8', .05), Lasp = R.L.road(0, 10, 0, '#ffd9a8');
    var Lblue = R.L.light('#3a5cff', 3.6), Lyel = R.L.paint('#d8a92a', .08);

    /* one T-hangar building: ribbed metal walls, a low gable roof, bi-fold doors on both long sides with a lamp over each */
    function thangar(cx, cy, len) {
      var w = 22, eave = 5.5;
      R.walls(K.rect(cx, cy, len, w, 0), 0, eave, Lw, 0);
      R.gable(cx, cy, len + .6, w + .8, 0, eave, 1.6, Lroof, { pediment: R.L.concrete(.08, '#c8ccd0') });
      var n = Math.max(2, Math.round((len - 4) / 13.5)), dw = (len - 4) / n;
      for (var i = 0; i < n; i++) { var x = cx - len / 2 + 2 + dw * (i + .5);
        [-1, 1].forEach(function (sd) { var y = cy + sd * (w / 2 + .06), open = R.rand() < .12;
          R.box(x, y, 0, dw - 1.4, .1, 4.3, 0, open ? R.L.light('#ffe2bc', .35) : Ldoor);
          R.box(x, y + sd * .25, 4.75, .5, .4, .2, 0, R.L.light('#ffe6c8', 2.2));
          R.glow(x, y + sd * 3.5, .2, 4, 3.2, 0, '#ffdcae', .08); }); }
    }
    /* a small high-wing aircraft parked, nose toward rot */
    function plane(x, y, rot, col) {
      var c = Math.cos(rot), s = Math.sin(rot), P = function (u, v, h) { return [x + u * c - v * s, y + u * s + v * c, h]; }, Lb = R.L.paint('#e6e6e4', .1), Lc = R.L.paint(col, .12);
      R.member(P(-4.2, 0, 1.1), P(3.4, 0, 1.2), 1.1, 1.3, Lb, true);
      R.member(P(-.2, -5.4, 2.0), P(-.2, 5.4, 2.0), 1.5, .14, Lb);
      R.member(P(-4.2, 0, 1.4), P(-4.8, 0, 3.0), .9, .12, Lc);
      R.member(P(-4.5, -1.8, 1.4), P(-4.5, 1.8, 1.4), .8, .1, Lb);
      R.member(P(-3, 0, 1.05), P(2, 0, 1.05), 1.14, .2, Lc);
    }

    /* a box hangar: white ribbed walls, a flat roof with a low parapet, one wide door on the side facing (dx, dy) */
    function box(cx, cy, w, d, H, face, open) {
      R.walls(K.rect(cx, cy, w, d, 0), 0, H, R.L.shed(H, '#e6e8ea', .2, '#fff2e2'), 0);
      R.cap(K.rect(cx, cy, w, d, 0), [], H, R.L.roof(.25, 0, false, 3));
      R.walls(K.offset(K.rect(cx, cy, w, d, 0), -.1), H, H + .7, R.L.concrete(.06, '#d8dadc'), H);
      var horiz = face[1] !== 0, dl = horiz ? w : d, px = cx + face[0] * (w / 2 + .06), py = cy + face[1] * (d / 2 + .06);
      var n = Math.max(1, Math.round(dl / 37)), seg = dl / n;
      for (var i = 0; i < n; i++) { var o = -dl / 2 + seg * (i + .5), qx = horiz ? cx + o : px, qy = horiz ? py : cy + o, op = open && i === 0;
        R.box(qx, qy, 0, seg - 3, .1, H - 2, horiz ? 0 : PI / 2, op ? R.L.light('#ffe6c4', .5) : R.L.paint('#c6cacd', .06));
        R.glow(qx + face[0] * 10, qy + face[1] * 10, .2, horiz ? seg * .4 : 6, horiz ? 6 : seg * .4, 0, '#fff0dc', op ? .2 : .06); }
    }

    /* ---- where it goes: the north development area of the airport master plan (Exhibit 5A), north-west of the terminal,
       between the golf course and the old closed runway; the terminal (the map point) and today's hangars stay as they are ---- */
    var area = [[-612, 644], [-430, 665], [-430, 410], [-324, 379], [-324, 162], [-460, 162], [-359, -131], [-511, -131], [-814, 425]];
    R.cap(area, [], .06, R.L.mat('asphalt'));
    // the master plan's large hangars: three 120 x 200 ft and two 100 x 300 ft, doors to the taxilanes on their east side
    [[-472, 632], [-479, 536], [-484, 437]].forEach(function (q, i) { box(q[0], q[1], 61, 37, 12, [1, 0], i === 1); });
    [[-308, 319], [-309, 213]].forEach(function (q, i) { box(q[0], q[1], 31, 91, 11, [1, 0], i === 0); });
    R.ribbon([[-428, 680], [-428, 420], [-300, 390], [-278, 380], [-278, 150]], 18, .08, Lasp);
    R.ribbon([[-428, 680], [-428, 420], [-300, 390], [-278, 380], [-278, 150]], .3, .12, Lyel);
    // the T-hangar rows (most of the 170 hangars of the winning proposal), taxilanes between them
    var rows = [[402, -760, -470], [332, -728, -470], [262, -694, -476], [192, -660, -476]];
    rows.forEach(function (r) { var len = r[2] - r[1]; thangar((r[1] + r[2]) / 2, r[0], len); });
    [437, 367, 297, 227, 157].forEach(function (y, i) { var x0 = -790 + (437 - y) * .5;
      R.ribbon([[x0, y], [-440, y]], 18, .08, Lasp); R.ribbon([[x0, y], [-440, y]], .25, .12, Lyel);
      R.along([[x0 + 10, y + 10], [-450, y + 10]], 40).forEach(function (p) { R.box(p.x, p.y, .1, .4, .4, .5, 0, Lblue, Lblue); }); });
    R.ribbon([[-440, 440], [-440, 150], [-470, 60], [-500, -110]], 18, .08, Lasp); R.ribbon([[-440, 440], [-440, 150], [-470, 60], [-500, -110]], .3, .12, Lyel);
    // the clubhouse the proposal includes, in the tan stucco and red trim of the terminal, by the north entrance
    var club = R.fp(K.rect(-395, 120, 30, 16, 0), { h: 5.2, kind: 'hotel' });
    R.mass(club, { facade: 'stone', lit: .55, crown: 0, parapet: .9, plant: .4, albedo: '#d6c09a', wash: .9 });
    R.walls(K.offset(K.rect(-395, 120, 30, 16, 0), -.2), 5.2, 6.1, R.L.paint('#a8382a', .12), 5.2);
    R.box(-395, 109, 2.9, 24, 5, .3, 0, R.L.paint('#a8382a', .1), R.L.paint('#8c2e24', .06)); R.cap(K.rect(-395, 109, 24, 5, 0), [], 2.88, R.L.light('#ffdcae', .6), true);
    R.parkingLot(K.rect(-395, 82, 56, 26, 0), { lamp: 26 });
    R.palm(-414, 100, { h: 10 }); R.palm(-376, 100, { h: 11 });
    // a few light aircraft out on the lanes
    plane(-560, 367, 0, '#a8382a'); plane(-620, 297, PI, '#2c4a7a'); plane(-410, 520, -PI / 2, '#3a3c40'); plane(-520, 227, 0, '#a8382a');

    R.site(area, { feather: 20, pad: false });
    return R.finish();
  }
});
