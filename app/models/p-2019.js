/* Maryland Parkway Bus Rapid Transit Line (id 2019), Transportation, Under Construction. Pictures:
   _photos/2019/gallery-1.jpg (the route map: 12.5 miles from the South Strip Transit Terminal by the airport, up Maryland
   Parkway past UNLV, to downtown and the Medical District), _photos/2019/gallery-2.jpg (the street as designed: red bus and
   bike lanes along both kerbs with BUS LANE and a bike symbol painted on them, stops with a white roof, a red fascia and a
   red end panel, bollards). Research (see notes-E.md): RTC and press on the scope (42 shelters, shared bus and bike lanes,
   completion planned for the end of 2026, Las Vegas Paving the contractor). */
VDMModels.define('2019', {
  name: 'Maryland Parkway Bus Rapid Transit Line',
  archetype: 'bus rapid transit line (lanes and stops on an existing street)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'The street itself is the city layer\'s; this model adds only the project\'s own work on the real Maryland Parkway ' +
    'at UNLV, traced from the street data (two carriageways about 14 m apart, bending slightly): the red shared bus and ' +
    'bike lanes along both outer kerbs with BUS LANE and the bike symbol painted on them, a pair of stops north of ' +
    'University Avenue (white roof, red fascia, red end panel, art panel, bollards, the shelter light), and the last ' +
    'works of a job due to finish at the end of 2026: one stop still behind barriers with a cone line and a roller. ' +
    'About 600 m of the 12.5 mile line is drawn. Stop positions are assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c0' });
    var PI = Math.PI, uc = R.status === 'uc', i;
    var Lred = R.L.paint('#a8402f', .04), Lpaint = R.L.sign('#f2ece2', .45);

    /* the two carriageways as the street data has them (local metres from the map point), each listed in its own direction */
    var SB = [[-23.6, 374.5], [-10.1, 135.9], [-8.2, 90.2], [-5.3, 50.2], [-4.8, 38.2], [-3.8, 28.6], [4.4, -115.3], [6.8, -159.5], [14.0, -282.2]];
    var NB = [[31.4, -322.1], [21.7, -159.0], [16.9, -97.5], [13.5, -29.6], [9.7, 27.1], [9.2, 35.8], [3.4, 123.3], [-8.2, 326.3]];

    /* painted words flat on the lane: centred at p, w wide across, letter tops toward dir (unit vector of travel) */
    function flatText(p, dir, w, word) {
      var uv = K.nameUV(word), h = w / uv.aspect, M = R.M, ax = [dir[1], -dir[0]], yy = .35;   // ax: to the right of travel
      var q = function (a, b) { return [p[0] + ax[0] * a + dir[0] * b, p[1] + ax[1] * a + dir[1] * b]; };
      var A = q(-w / 2, -h / 2), B = q(w / 2, -h / 2), C = q(w / 2, h / 2), D = q(-w / 2, h / 2);
      var a = M.v(A[0], yy, A[1], 0, 1, 0, uv.u0, uv.v0, Lpaint), b = M.v(B[0], yy, B[1], 0, 1, 0, uv.u1, uv.v0, Lpaint),
        c = M.v(C[0], yy, C[1], 0, 1, 0, uv.u1, uv.v1, Lpaint), d = M.v(D[0], yy, D[1], 0, 1, 0, uv.u0, uv.v1, Lpaint);
      M.quad(a, b, c, d, 0, 1, 0);
    }
    /* the bike symbol, two rings and a frame */
    function bike(p, dir) { var ax = [dir[1], -dir[0]];
      [-.8, .8].forEach(function (s) { var c = [p[0] + dir[0] * s, p[1] + dir[1] * s], ring = K.circle(c[0], c[1], .55, 12); R.cap(ring, [K.orient(K.circle(c[0], c[1], .42, 12), false)], .15, Lpaint); });
      R.ribbon([[p[0] - dir[0] * .8, p[1] - dir[1] * .8], [p[0] + ax[0] * .1, p[1] + ax[1] * .1], [p[0] + dir[0] * .8, p[1] + dir[1] * .8]], .12, .35, Lpaint); }

    var lanes = [];
    [SB, NB].forEach(function (cw) {
      var lane = R.sidePts(cw, -3.6);
      R.ribbon(lane, 3.6, .32, Lred);
      lanes.push(lane);
      R.along(lane, 85, { start: 30 }).forEach(function (p) { var d = [Math.cos(p.rot), Math.sin(p.rot)];
        flatText([p.x - d[0] * 1.6, p.y - d[1] * 1.6], d, 3.0, 'BUS'); flatText([p.x + d[0] * 1.6, p.y + d[1] * 1.6], d, 3.0, 'LANE');
        bike([p.x + d[0] * 6.5, p.y + d[1] * 6.5], d); });
    });

    /* ---- the stops: white roof, red fascia and end panel, art panel, seat, bollards ---- */
    function stop(cw, at, bare) {
      var o = R.along(R.sidePts(cw, -8.6), 1000, { start: at })[0]; if (!o) return;
      var d = [Math.cos(o.rot), Math.sin(o.rot)], ax = [d[1], -d[0]], P = function (a, b) { return [o.x + ax[0] * a + d[0] * b, o.y + ax[1] * a + d[1] * b]; };
      if (bare) {
        [-6, 0, 6].forEach(function (b) { var q = P(.8, b); R.member([q[0], q[1], .25], [q[0], q[1], 3.3], .25, .25, R.L.paint('#9a9ca0', .04)); });
        R.along([P(-1.6, -12), P(-1.6, 12)], 3.9).forEach(function (q) { R.box(q.x, q.y, .1, 3.8, .6, .9, q.rot, R.L.concrete(.12, '#cfcac0')); });
        R.cap([P(-1.4, -12), P(2.4, -12), P(2.4, 12), P(-1.4, 12)], [], .2, R.L.concrete(.02, '#6e6a62'));
        return;
      }
      var roof = [P(-2, -7.5), P(2, -7.5), P(2, 7.5), P(-2, 7.5)];
      R.cap(roof, [], 3.6, R.L.paint('#eeece8', .12)); R.cap(roof, [], 3.25, R.L.light('#fff4e6', .55), true);
      R.walls(roof, 3.25, 3.6, R.L.paint('#c62a22', .1), 3.25);
      var e0 = P(1.7, 7.2), e1 = P(1.7, 5.6); R.box((e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2, .2, 1.6, .4, 3.05, o.rot, R.L.paint('#c62a22', .1), R.L.paint('#c62a22', .1));
      var bp = P(1.8, 0); R.box(bp[0], bp[1], .2, 12.5, .25, 2.6, o.rot, R.L.light('#d8dde8', .3), R.L.paint('#4a4c50', .03));
      [-5, 5].forEach(function (b) { var q = P(1.6, b); R.member([q[0], q[1], .2], [q[0], q[1], 3.3], .2, .2, R.L.paint('#d8d8d6', .06)); });
      var sp = P(1.1, -1); R.box(sp[0], sp[1], .2, 6, .6, .5, o.rot, R.L.concrete(.08, '#bdb8ae'));
      for (var b = 0; b < 7; b++) { var q = P(-2.6, -10 - b * 1.6); R.cyl(q[0], q[1], .14, .2, 1.1, 6, R.L.paint('#2a2b2e', .03)); }
      R.glow(o.x, o.y, .3, 4, 9, o.rot, '#fff0dc', .2);
    }
    stop(SB, 330, false);          // southbound, north of University Avenue
    stop(NB, 470, uc);             // northbound, still being finished

    /* ---- the last works ---- */
    if (uc) {
      var lane = lanes[1], seg = R.along(lane, 3.5, { start: 430 }).slice(0, 22);
      seg.forEach(function (p) { var ax = [Math.sin(p.rot), -Math.cos(p.rot)]; R.cone(p.x - ax[0] * 2.4, p.y - ax[1] * 2.4, .3, .12, .8, R.L.paint('#ff6a10', .1), 6); });
      var m = seg[Math.floor(seg.length / 2)]; if (m) R.machine('roller', m.x, m.y, m.rot);
      var f = R.along(R.sidePts(NB, -14), 1000, { start: 470 })[0]; if (f) R.floodlight(f.x, f.y, { h: 7, aim: f.rot + PI / 2, k: .1 });
    }
    return R.finish();
  }
});
