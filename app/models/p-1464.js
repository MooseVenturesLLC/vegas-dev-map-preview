/* Henderson Interchange (id 1464), Transportation, Planned. Picture: _photos/1464/gallery-1.jpg (a newspaper diagram of
   the junction of the 215, Lake Mead Parkway, I-515 / US 95 and I-11). Research (2026): the full rebuild was scaled back;
   Phase I widens the westbound 215 west of the junction and adds a lane on the I-11 northbound to 215 westbound flyover.
   Geometry: the real ramps and carriageways from the OpenStreetMap data the city layer draws (z14 tiles, read 2026-12-18),
   in local metres round the map point (x east, y north). */
VDMModels.define('1464', {
  name: 'Henderson Interchange',
  archetype: 'transport (interchange widening)',
  status: 'Planned',
  clear: 0,
  rot: 0,
  note: 'GRADE B (the city\'s written scope and the map\'s own geometry; no design drawing published). The site\'s picture is a diagram of the whole junction, but the project as now planned is smaller: Phase I ' +
    '"includes widening I-215 westbound from the I-11/I-215 interchange to Stephanie Street, and adding an additional lane ' +
    'on the I-11 northbound to I-215 westbound ramp" (City of Henderson news release, 2026-03-17, read 2026-12-22 via pubt.io; it also names an added lane on the Lake Mead Parkway westbound to 215 westbound ramp, not drawn: its geometry was not traced), giving "five general-purpose lanes and ' +
    'an auxiliary lane" (FOX5, 2026-12-11). The junction itself is drawn by the city layer from the map. Modelled: only the ' +
    'new work, on the real geometry: a second deck widening the I-11 northbound to 215 westbound flyover along its outer ' +
    'edge, on new piers, at the height the city layer gives that bridge (8 m), and the new outer lane, shoulder and wall ' +
    'along the westbound 215 west to Stephanie Street (round of 2026-12-22: extended from 0.8 km to the full 2.5 km the city names, the line west of x -812 traced from the scene\'s street layer; a fresh white edge line on the new lane). Assumed: the widening on the outside of the curve, 5 m wide; ' +
    'the wall 3 m high. Planned: finished design, dashed outline round the work.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f4ff', material: 'precast' });
    var PI = Math.PI;
    var Lc = R.L.concrete(.04, '#c9c3b8'), Lnew = R.L.road(1, 2.5, 0), Lwall = R.L.concrete(.05, '#d0c8b8'), Lpole = R.L.paint('#8a8c90', .04), Lamp = R.L.light('#f4f2ec', 2.0);
    function side(pts, d) { return R.sidePts(pts, d); }   // + = left of travel
    function len(pts) { var l = 0; for (var i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; }
    /* a widening strip beside a carriageway: deck surface, outer parapet, piers where it is raised; h(t) its height 0..1 along */
    function widen(pts, off, w, h, piers) {
      var P = side(pts, off), L = len(P);
      R.ribbon(P, w, function (t) { return h(t) + .12; }, Lnew);
      R.ribbon(side(P, -w / 2 + .6), .22, function (t) { return h(t) + .15; }, R.L.mat('#ecebe6'));
      var Q = side(P, -w / 2), acc = 0;
      R.along(Q, 3, { start: 0 }).forEach(function (p, i, arr) { if (!i) return; var q = arr[i - 1], hh = h(p.t), hq = h(q.t);
        R.facePoly([[[q.x, q.y], hq - (hq > .5 ? 1.6 : 0)], [[p.x, p.y], hh - (hh > .5 ? 1.6 : 0)], [[p.x, p.y], hh + 1.15], [[q.x, q.y], hq + 1.15]], Lc); });
      R.ribbon(P, w + .3, function (t) { var hh = h(t); return hh > .5 ? hh - 1.6 : -5; }, R.L.concrete(.01, '#7a756c'));
      if (piers) R.along(P, 28, { start: 6 }).forEach(function (p) { var hh = h(p.t); if (hh < 3) return;
        R.box(p.x, p.y, 0, 1.6, 2.2, hh - 1.6, p.rot, Lc, Lc); R.box(p.x, p.y, hh - 2.4, 2.4, w + .4, .8, p.rot, Lc, Lc); });
      R.along(P, 40, { start: 15 }).forEach(function (p) { var nx = -Math.sin(p.rot), ny = Math.cos(p.rot), hh = h(p.t);
        var px = p.x - nx * (w / 2 - .2), py = p.y - ny * (w / 2 - .2);
        R.member([px, py, hh + 1], [px, py, hh + 12], .25, .25, Lpole); R.box(px + nx * 1.4, py + ny * 1.4, hh + 11.8, 1.2, .5, .25, p.rot, Lamp, Lamp); });
      return P;
    }
    var sm = function (a, b) { return function (t) { var e = Math.max(0, Math.min(1, (t - a) / (b - a))); return e * e * (3 - 2 * e); }; };

    /* ---- the I-11 northbound to 215 westbound flyover (OSM: ramp from the south-east, bridge layer 1 from (323,-111) to the 215) ---- */
    var fly = [[504, -331], [366, -163], [323, -111], [291, -73], [277, -60], [252, -39], [241, -32], [215, -18], [187, -6], [168, 0], [150, 5],
      [131, 8], [91, 10], [60, 8], [45, 6], [31, 3], [10, -3], [-17, -13], [-125, -60], [-155, -70], [-166, -73], [-243, -90]];
    var Lf = len(fly), tA = 194 / Lf, tB = 284 / Lf;                         // up the city's 90 m approach to its 8 m bridge, held on it
    widen(fly, -(3.5 + 2.6), 5.2, function (t) { return 8 * sm(tA, tB)(t); }, true);

    /* ---- the westbound 215 west of the junction: the new outer lane, shoulder and wall ---- */
    var wb = [[-243, -90], [-247, -90], [-470, -121], [-641, -145], [-696, -152], [-812, -179], [-1142, -236], [-1800, -332], [-2522, -437]];   // on to Stephanie Street (traced from the scene's street layer west of x -812)
    var Lw = len(wb);
    var hw = function (t) { return 8 * (1 - sm(0, 90 / Lw)(t)); };           // down off the 215 bridge over the city's 90 m ramp
    var W = widen(wb, -(8.75 + 2.6), 5.2, hw, true);   // on the north, the outside of the westbound carriageway
    var wall = side(W, -3.2);
    R.along(wall, 4, { start: 0 }).forEach(function (p, i, arr) { if (!i || arr[i - 1].t < 90 / Lw || Math.abs(p.x + 1142) < 45) return; var q = arr[i - 1];
      R.facePoly([[[q.x, q.y], 0], [[p.x, p.y], 0], [[p.x, p.y], 3.2], [[q.x, q.y], 3.2]], Lwall);
      R.facePoly([[[p.x, p.y], 0], [[q.x, q.y], 0], [[q.x, q.y], 3.2], [[p.x, p.y], 3.2]], Lwall); });

    /* ---- the outline round the new work ---- */
    function band(pts, a, b) { return K.orient(K.clean(side(pts, a).concat(side(pts, b).reverse())), true); }
    R.site(band(fly, -14, 5), { pad: false, halo: .07 });
    R.site(band(W, -9, 5), { pad: false, halo: .07 });
    return R.finish();
  }
});
