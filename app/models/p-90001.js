/* I-215 and Airport Connector Interchange Phase 3 (id 90001), Transportation, Under Construction. GRADE A for the layout
   (the county's own plan of the work areas and the map data of the new ramp); the look of the bridge and walls is assumed.
   Sources (read 2026-12-22), Clark County Public Works project page
   (clarkcountynv.gov/government/departments/public_works_department/i-215-airport-connector-ph-3):
   - "Project Phasing" (Flyer_Phase_Locations_and_Timelines.pdf, copy app/models/_photos/90001/phases.png): Area 1
     "Realigning George Crockett Road to the northbound Airport Connector on-ramp", Area 2 "Airport Connector widening from
     three to four lanes", Area 3 "Sunset Road ramp widening from one to two lanes", Area 4 "New ramp from eastbound I-215
     to connect northbound Airport Connector to Sunset Road off-ramp" (2/18/25 to 2/2/27), Area 5 concrete grinding; its
     map draws the new ramp's line east of the northbound Airport Connector, from the I-215 north to the Sunset Road exit.
   - "Project Information" (107.23 Public Outreach Letter): "widening roadway segments, lane realignment, pavement
     rehabilitation, a bridge structure, retaining walls, ramp reconfiguration and new ramp construction, medians,
     sidewalks, signing/striping/lighting, ITS, and landscape/aesthetics", $49,500,000, start November 3, 2025, completion
     November 2027.
   - Clark County news, 2025-10-31: the new ramp "includes a bridge over the westbound I-215 on-ramp" (to the northbound
     Airport Connector).
   - OpenStreetMap (Overpass, read 2026-12-22) maps the new ramp as under construction, "Sunset Road", with its bridge,
     and the Terminal 3 link it crosses: the lines below are those, in local metres round the list's point (x east, y north). */
VDMModels.define('90001', {
  name: 'I-215 and Airport Connector Interchange Phase 3',
  archetype: 'transport (new ramp and bridge, widening)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  offset: [-105, -440],
  note: 'The finished layout from the county\'s plan: a new one-lane ramp leaves the northbound Airport Connector just north ' +
    'of the I-215 bridge, climbs and crosses on a bridge over the westbound I-215 on-ramp (the Terminal 3 link), comes ' +
    'down east of the Connector and runs north as the lane for the Sunset Road exit; the Connector gets a fourth lane on its ' +
    'east side up to the Sunset Road exit, and the Sunset Road ramp a second lane; lights along the new ramp. The ramp\'s ' +
    'line and its bridge follow the map data, which marks them as under construction. Assumed: the heights (deck 6.2 m ' +
    'over the on-ramp; the ramp stays at grade where it passes under the existing flyover to the eastbound I-215), a single-span bridge on sandstone-tinted abutments, desert-landscaped slopes in the rust colour ' +
    'of the county\'s plan, the lights; the George Crockett Road realignment is left to the map\'s own road layer. The ' +
    'county\'s exhibit draws the ramp close along the long building south of Pilot Road, as here.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f4ff', material: 'precast' });
    var OX = -105, OY = -440;
    function line(list) { return list.map(function (q) { return [q[0] - OX, q[1] - OY]; }); }
    var Lc = R.L.concrete(.02, '#cbc5ba'), Lslope = R.L.stoneBlock('#a87458'), Lsand = R.L.stoneBlock('#c6a684');
    var Lpole = R.L.paint('#8a8c90', .02), Lamp = R.L.light('#f4efe4', 1.9);
    function samp(pts, n) {
      var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      var tot = L[L.length - 1], out = [], j = 0;
      for (var k = 0; k <= n; k++) { var d = tot * k / n; while (j < pts.length - 2 && L[j + 1] < d) j++;
        var f = (d - L[j]) / ((L[j + 1] - L[j]) || 1), a = pts[j], b = pts[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
        out.push({ x: a[0] + dx * f, y: a[1] + dy * f, nx: -dy / l, ny: dx / l, t: k / n }); }
      return out;
    }
    // a point every 11 m or so along a road line, so it lies on the land between its corners
    function dens(pts) { var o = [pts[0]]; for (var m = 1; m < pts.length; m++) { var A = pts[m - 1], B = pts[m], c = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 11)); for (var q = 1; q <= c; q++) o.push([A[0] + (B[0] - A[0]) * q / c, A[1] + (B[1] - A[1]) * q / c]); } return o; }
    function smooth(a, b) { return function (t) { var e = Math.max(0, Math.min(1, (t - a) / (b - a))); return e * e * (3 - 2 * e); }; }

    /* ---- the new ramp (map data: under construction, "Sunset Road"; the bridge where it crosses the Terminal 3 link) ---- */
    var ramp = line([[-201, -606], [-149, -507], [-110, -441], [-97, -419], [-85, -397], [-73, -362], [-69, -339], [-67, -317], [-63, -267], [-59, -243], [-54, -224], [-26, -121], [3, 10]]);
    var DH = 6.2, up = smooth(.155, .265), dn = smooth(.4, .56), hf = function (t) { return DH * up(t) * (1 - dn(t)); }, SP = [.268, .37];
    var S = samp(ramp, 60), hw = 3.9;
    R.ribbon(dens(ramp), hw * 2, function (t) { return hf(t) + .12; }, R.L.road(1, hw, 0));
    [1, -1].forEach(function (sd) {
      R.surface(function (s, t) { var q = S[Math.round(s * 60)]; return [q.x + q.nx * sd * (hw + .2), q.y + q.ny * sd * (hw + .2), hf(q.t) + .12 + t * 1.05]; }, 60, 1, Lc, { both: true });
      R.surface(function (s, t) { var q = S[Math.round(s * 60)], h = hf(q.t), span = q.t > SP[0] && q.t < SP[1], run = span ? .05 : Math.max(.5, h * (sd > 0 ? .25 : 1.6));
        return [q.x + q.nx * sd * (hw + .4 + run * t), q.y + q.ny * sd * (hw + .4 + run * t), span ? h - 1.6 : h * (1 - t)]; }, 60, 2, sd > 0 ? Lsand : Lslope, { both: true });
    });
    // the bridge: the girders' soffit and sides over the span, sandstone abutments at either end
    var SS = S.filter(function (q) { return q.t >= SP[0] - .005 && q.t <= SP[1] + .005; }), n = SS.length - 1;
    R.surface(function (s, t) { var q = SS[Math.round(s * n)]; return [q.x + q.nx * (t - .5) * 8, q.y + q.ny * (t - .5) * 8, hf(q.t) - 1.6]; }, n, 1, R.L.concrete(.01, '#8e8a82'), { both: true });
    [1, -1].forEach(function (sd) { R.surface(function (s, t) { var q = SS[Math.round(s * n)]; return [q.x + q.nx * sd * 4.1, q.y + q.ny * sd * 4.1, hf(q.t) - 1.6 + t * 1.7]; }, n, 1, Lc, { both: true }); });
    [SS[0], SS[n]].forEach(function (q) { R.box(q.x, q.y, 0, 10.5, 1.8, hf(q.t) - 1.6, Math.atan2(q.ny, q.nx), Lsand, Lsand); });
    // lights along the ramp, on its east side
    for (var k = 4; k < 60; k += 5) { var q = S[k], h = hf(q.t), px = q.x - q.nx * (hw + .8), py = q.y - q.ny * (hw + .8);
      R.member([px, py, h], [px, py, h + 12], .25, .25, Lpole); R.member([px, py, h + 12], [px + q.nx * 2.6, py + q.ny * 2.6, h + 12], .14, .14, Lpole);
      R.box(px + q.nx * 2.9, py + q.ny * 2.9, h + 11.8, .9, .4, .22, Math.atan2(q.ny, q.nx), Lamp, Lamp);
      R.glow(px + q.nx * 3.4, py + q.ny * 3.4, h + .2, 11, 9, 0, '#f4ead8', .06); }

    /* ---- the Connector's fourth lane, east side, from the on-ramp's merge to the Sunset Road exit (Area 2) ---- */
    var ac = line([[-52, -159], [-36, -111], [3, 10], [88, 272]]);
    R.ribbon(R.sidePts(dens(ac), -9.2), 3.8, .13, R.L.road(1, 1.9, 0));
    R.ribbon(R.sidePts(dens(ac), -11.4), .5, .9, Lc);
    /* ---- the Sunset Road ramp's second lane (Area 3), on its outer side ---- */
    var su = line([[88, 272], [122, 337], [135, 366], [151, 389], [169, 407], [190, 419], [211, 426], [241, 430], [300, 430]]);
    R.ribbon(R.sidePts(dens(su), -4.2), 3.8, .13, R.L.road(1, 1.9, 0));
    R.ribbon(R.sidePts(dens(su), -6.3), .5, .9, Lc);

    /* ---- the site: a narrow band round the new ramp itself, with the slope of its raised part; a point every 11 m, so the line lies
       on the land. Kept under 3 hectares on purpose: the map then keeps its trees off the band (modules/devmodels.js, "plants-only
       mask") and leaves the ground, the freeway and the buildings beside it as they are. ---- */
    var west = [], east = [];
    S.forEach(function (q) { var e = hw + 3.4 + Math.min(10, hf(q.t) * 1.6); west.push([q.x + q.nx * (hw + 3), q.y + q.ny * (hw + 3)]); east.push([q.x - q.nx * e, q.y - q.ny * e]); });
    R.site(K.orient(K.clean(west.concat(east.reverse())), true), { pad: false, halo: .06 });
    return R.finish();
  }
});
