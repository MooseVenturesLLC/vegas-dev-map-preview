/* CC-215 Beltway Widening, Charleston Blvd to Far Hills Ave (id 90007), Transportation, Under Construction. GRADE A: built
   from the county's own renderings of the finished design and its phasing plan; the exact line of each ramp is my reading
   of those pictures laid on the map's own road lines.
   Sources (read 2026-12-22), Clark County Public Works project page
   (clarkcountynv.gov/government/departments/public_works_department/cc215-charleston-to-far-hills):
   - four rendering exhibits, "Looking North at CC 215 and Braided Ramp to West Charleston Boulevard", "Looking Northeast at
     CC 215 and Braided Ramp ...", "Looking North at West Charleston Overpass Bridge", "Looking North at CC 215 Over
     Summerlin Centre Drive and Braided Ramp ..." (copies app/models/_photos/90007/ex1-v.jpg to ex4-v.jpg);
   - the "Notice of Road Construction" (607768-25): "storm drain improvements, ITS, bridge widening, braided bridge
     construction, beltway widening, overhead signage, DMS sign, striping and site restoration", Las Vegas Paving,
     $73,500,000, start June 1, 2026, estimated completion February 2028;
   - "Project Phasing": Phase I on Hughes Park Drive East "includes temporary shoofly, storm drain, braided bridge, overhead
     signage" (June to December 2026), Phases III and IV the northbound and southbound beltway "PCCP widening".
   What the renderings show (my reading): south of West Charleston Boulevard, between the northbound beltway and Hughes Park
   Drive East (by Red Rock Casino's garage), the northbound exit to Charleston leaves the beltway, climbs on a rock-faced
   embankment and crosses on a short bridge (one pier, terracotta-tinted barriers, sandstone abutments) over a new on-ramp
   that comes from Hughes Park Drive East and runs north under it to join the northbound beltway before the Charleston
   bridge; Hughes Park Drive East runs on unbroken to Charleston; overhead sign gantries.
   Geometry: the beltway, Hughes Park Drive East and Charleston from OpenStreetMap (Overpass, read 2026-12-22), in local
   metres round the list's point (x east, y north); the model stands at the crossing, 259 m east and 1,660 m south of the
   list's point (the point is the middle of the whole 1.5 mile stretch). */
VDMModels.define('90007', {
  name: 'CC-215 Beltway Widening - Charleston Blvd to Far Hills Ave',
  archetype: 'transport (braided ramps and bridge)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  offset: [259, -1660],
  note: 'The finished design from the county\'s four renderings: south of West Charleston Boulevard the northbound exit to ' +
    'Charleston climbs on a rock-faced embankment and crosses on a short one-pier bridge with terracotta-tinted barriers ' +
    'and sandstone abutments over a new on-ramp from Hughes Park Drive East, which runs north under it and joins the ' +
    'northbound beltway before the Charleston bridge; Hughes Park Drive East runs unbroken to Charleston; overhead sign ' +
    'gantries and lights. The beltway itself, its widening (a lane each way, in concrete) and the Charleston bridge are ' +
    'drawn by the map\'s own road layer. Assumed: the exact lines (read from the renderings onto the map\'s road lines), ' +
    'the bridge height (6.8 m to the deck), the slopes, the sign and light positions.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f4ff', material: 'precast' });
    var PI = Math.PI, OX = 259, OY = -1660;
    function P(x, y) { return [x - OX, y - OY]; }
    function line(list) { return list.map(function (q) { return P(q[0], q[1]); }); }
    var Lc = R.L.concrete(.02, '#c9c3b8'), Lrock = R.L.stoneBlock('#7a7268'), Lsand = R.L.stoneBlock('#c4a88a'), Lterra = R.L.mat('#a47c6c', .01);
    var Lpole = R.L.paint('#8a8c90', .02), Lamp = R.L.light('#f4efe4', 1.9), Lgreen = R.L.mat('#1f6a3c', .02);
    /* resample a polyline: n+1 points at even spacing with their left normals */
    function samp(pts, n) {
      var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      var tot = L[L.length - 1], out = [], j = 0;
      for (var k = 0; k <= n; k++) { var d = tot * k / n; while (j < pts.length - 2 && L[j + 1] < d) j++;
        var f = (d - L[j]) / ((L[j + 1] - L[j]) || 1), a = pts[j], b = pts[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
        out.push({ x: a[0] + dx * f, y: a[1] + dy * f, nx: -dy / l, ny: dx / l, t: k / n }); }
      return out;
    }
    /* a carriageway: deck, barriers either side, rock slopes down to the ground where it is raised, none over a span */
    function carriage(pts, w, lanes, hf, o) {
      o = o || {}; var S = samp(pts, o.n || 40), hw = w / 2;
      R.ribbon(pts, w, function (t) { return hf(t) + .12; }, R.L.road(lanes, hw, 0));
      [1, -1].forEach(function (sd) {
        var Lb = o.terra ? Lterra : Lc;
        R.surface(function (s, t) { var q = S[Math.round(s * (S.length - 1))], h = hf(q.t); return [q.x + q.nx * sd * (hw + .2), q.y + q.ny * sd * (hw + .2), h + .12 + t * 1.05]; }, S.length - 1, 1, Lb, { both: true });
        R.surface(function (s, t) { var q = S[Math.round(s * (S.length - 1))], h = hf(q.t), span = o.span && q.t > o.span[0] && q.t < o.span[1];
          var hh = span ? h - .1 : h, run = span ? .05 : Math.max(.5, hh * 1.7);
          return [q.x + q.nx * sd * (hw + .4 + run * t), q.y + q.ny * sd * (hw + .4 + run * t), span ? h - 1.6 : hh * (1 - t)]; }, S.length - 1, 2, Lrock, { both: true });
      });
      return S;
    }
    function smooth(a, b) { return function (t) { var e = Math.max(0, Math.min(1, (t - a) / (b - a))); return e * e * (3 - 2 * e); }; }

    /* ---- the new on-ramp from Hughes Park Drive East to the northbound beltway (at grade, under the bridge) ---- */
    var onR = line([[293, -1880], [286, -1820], [276, -1760], [266, -1702], [258, -1655], [252, -1605], [247, -1550], [241, -1490], [235, -1440], [231, -1400]]);
    carriage(onR, 6.6, 1, function () { return 0; }, { n: 30 });

    /* ---- Hughes Park Drive East, unbroken to Charleston (the map's line stops at the works) ---- */
    var hp = line([[292, -1826], [290, -1760], [286, -1680], [282, -1600], [279, -1540], [278, -1499]]);
    R.ribbon(hp, 13, .1, R.L.road(3, 6.5, 0));
    [1, -1].forEach(function (sd) { R.ribbon(R.sidePts(hp, sd * 6.7), .35, .25, R.L.mat('concrete')); });

    /* ---- the northbound exit to Charleston: off the beltway, up the embankment, over the bridge, down to Hughes Park Drive East ---- */
    var exR = line([[242, -1812], [246, -1770], [251, -1725], [256, -1690], [260, -1662], [264, -1632], [269, -1595], [274, -1555], [277, -1525], [278, -1505]]);
    var DH = 6.8, up = smooth(.05, .36), dn = smooth(.6, .93), hEx = function (t) { return DH * up(t) * (1 - dn(t)); };
    var SP = [.405, .565];                                               // the bridge span, as a share of the ramp's length
    var Sx = carriage(exR, 8.4, 1, hEx, { n: 48, span: SP, terra: true });
    // the bridge: girders under the span, sandstone abutments at its ends, one pier in the middle (as rendering 2 shows)
    var spanPts = Sx.filter(function (q) { return q.t >= SP[0] - .01 && q.t <= SP[1] + .01; });
    R.surface(function (s, t) { var q = spanPts[Math.round(s * (spanPts.length - 1))], h = hEx(q.t); return [q.x + q.nx * (t - .5) * 8.6, q.y + q.ny * (t - .5) * 8.6, h - 1.6]; }, spanPts.length - 1, 1, R.L.concrete(.01, '#8e8a82'), { both: true });
    [1, -1].forEach(function (sd) { R.surface(function (s, t) { var q = spanPts[Math.round(s * (spanPts.length - 1))], h = hEx(q.t); return [q.x + q.nx * sd * 4.3, q.y + q.ny * sd * 4.3, h - 1.6 + t * 1.75]; }, spanPts.length - 1, 1, Lc, { both: true }); });
    [spanPts[0], spanPts[spanPts.length - 1]].forEach(function (q) { var h = hEx(q.t), rot = Math.atan2(q.ny, q.nx);
      R.box(q.x, q.y, 0, 11, 1.6, h - 1.6, rot, Lsand, Lsand);
    });
    var mid = spanPts[Math.floor(spanPts.length / 2)], mh = hEx(mid.t), mrot = Math.atan2(mid.ny, mid.nx);
    R.box(mid.x, mid.y, 0, 1.4, 1.4, mh - 2.6, 0, Lc, Lc); R.box(mid.x, mid.y, mh - 2.7, 7.6, 1.8, 1.1, mrot, Lc, Lc);

    /* ---- lights along the ramps and the drive ---- */
    function lights(S, off, hf, step) { for (var k = step; k < S.length - 1; k += step) { var q = S[k], h = hf ? hf(q.t) : 0, px = q.x + q.nx * off, py = q.y + q.ny * off;
      R.member([px, py, h], [px, py, h + 12], .25, .25, Lpole); R.member([px, py, h + 12], [px - q.nx * Math.sign(off) * 2.6, py - q.ny * Math.sign(off) * 2.6, h + 12], .14, .14, Lpole);
      R.box(px - q.nx * Math.sign(off) * 2.9, py - q.ny * Math.sign(off) * 2.9, h + 11.8, .9, .4, .22, Math.atan2(q.ny, q.nx), Lamp, Lamp);
      R.glow(px - q.nx * Math.sign(off) * 3.5, py - q.ny * Math.sign(off) * 3.5, h + .2, 11, 9, 0, '#f4ead8', .06); } }
    lights(Sx, 5, hEx, 8); lights(samp(onR, 30), -4.2, null, 7);

    /* ---- overhead sign gantries: over the northbound beltway before the exit, and over Hughes Park Drive East ---- */
    function gantry(a, b, z, panels) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, rot = Math.atan2(dy, dx);
      [a, b].forEach(function (p) { R.member([p[0], p[1], 0], [p[0], p[1], z + 2.2], .6, .6, Lpole); });
      R.member([a[0], a[1], z + 2], [b[0], b[1], z + 2], .5, 1.2, R.L.lattice('#a0a4a8', .02, .5));
      panels.forEach(function (pn) { var cx = a[0] + ux * pn[0], cy = a[1] + uy * pn[0];
        R.box(cx, cy, z, pn[1], .2, 3.6, rot, Lgreen, Lgreen);
        R.sign(cx + uy * .12, cy - ux * .12, z + 1.0, pn[1] - .8, 1.5, rot, { name: 'Charleston Blvd', style: 'painted', mixed: true, albedo: '#f2f2ee' }); }); }
    gantry(P(214, -1900), P(252, -1902), 6.6, [[24, 6.5], [33, 5.5]]);
    gantry(P(283, -1860), P(304, -1860), 6.6, [[10, 7]]);

    /* ---- the site: the braid and the new stretch of Hughes Park Drive East ---- */
    R.site(K.orient(line([[236, -1830], [300, -1890], [300, -1500], [262, -1495], [226, -1395], [218, -1420]]), true), { pad: false, halo: .06 });
    return R.finish();
  }
});
