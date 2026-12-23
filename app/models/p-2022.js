/* 215 Beltway and Summerlin Parkway Exchange (id 2022), Transportation, Under Construction: the FINISHED DESIGN.
   Pictures: the county's own exhibits (Clark County Public Works project page, read 2026-12-22), saved as
   _photos/2022/exhibit-interchange-p1/p2/p6/p11/p16.jpg, exhibit-trail-p1.jpg (the rendering "LOOKING NORTHWEST AT SUMMERLIN
   PARKWAY INTERCHANGE") and exhibit-phasing.jpg.
   Geometry: every ramp, bridge and trail line of the new design as OpenStreetMap maps it (the "construction" ways of the
   rebuilt exchange, OpenFreeMap z14 tiles 14/2942/6422 and 6423, read 2026-12-22), in local metres round the map point
   (x east, y north). Ground: the AWS terrain tiles the map itself draws (z13), less the map's valley floor, on a 20 m grid
   (TG, decimetres relative to the map point), so the model stands on the same slope as the city's roads (about 5 per cent
   down to the east-south-east here). The whole exchange is drawn by the model: its own ground of gravel mulch covers the
   city's older ramps (the map's road layer cannot leave freeway ramps out under a model), and every raised deck stands at
   least a metre above the city's own bridges so they disappear inside it. */
VDMModels.define('2022', {
  name: '215 Beltway-Summerlin Parkway Exchange',
  archetype: 'transport (interchange)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  drape: false,          // the model follows the ground itself (TG): its decks must not be bent by the placer
  note: 'The finished exchange as the county\'s published rendering shows it (Clark County, "Looking northwest at Summerlin ' +
    'Parkway interchange"): the long curved flyover from the southbound Beltway to the eastbound parkway crossing the whole ' +
    'freeway on tan piers, with brown retaining walls between its two bridges and at its abutments; the widened parkway ' +
    'bridge (eastbound, westbound, a new ramp deck between them and the ramp deck on the north side) and the second parkway ' +
    'bridge to the west over the flyover\'s first leg; the loop ramps in the north-west and south-east quarters, the ' +
    'south-east one with its curved retaining wall; the braided ramp lanes beside the main lanes; three steel truss trail ' +
    'bridges with the new trail between them; a median barrier and barrier rail; high-mast lights in the loops; gravel ' +
    'mulch slopes with planted patches. Every road line follows the new design as mapped in OpenStreetMap (read ' +
    '2026-12-22). Assumed: lane counts and widths read from the rendering (four lanes and shoulders each way on the ' +
    'Beltway, three each way on the parkway, one or two on the ramps), deck heights (9.4 m parkway, 8.8 m flyover, 7 m trail), ' +
    'the trail\'s ramps and the exact positions of piers, walls, masts and planted patches.',
  build: function (K, info) {
    K.noCrane = K.noCrane || {}; K.noCrane['2022'] = true;   // a road interchange: no tower crane (design first)
    var R = K.begin(info, { color: '#f2f4ff', material: 'precast' });
    var TG = { x0: -360, y0: -360, s: 20, nx: 43, ny: 36, g: [101,92,81,68,55,43,32,21,9,-3,-16,-28,-38,-48,-59,-68,-75,-83,-93,-104,-114,-123,-131,-140,-151,-162,-173,-183,-193,-200,-208,-217,-224,-231,-238,-246,-252,-259,-266,-271,-277,-284,-296,105,93,84,73,61,47,34,25,16,5,-8,-20,-29,-39,-49,-58,-66,-75,-85,-95,-106,-116,-124,-133,-143,-154,-166,-178,-188,-195,-203,-212,-221,-228,-235,-241,-248,-255,-261,-266,-271,-277,-289,110,97,87,78,67,54,41,34,25,14,2,-8,-19,-30,-40,-50,-59,-69,-79,-89,-100,-109,-117,-125,-136,-148,-160,-172,-181,-190,-198,-207,-217,-226,-232,-238,-244,-250,-256,-263,-270,-276,-286,116,105,96,86,75,63,53,45,34,22,11,0,-11,-22,-33,-43,-53,-63,-73,-83,-93,-103,-111,-119,-129,-141,-154,-165,-175,-183,-192,-201,-211,-220,-227,-233,-239,-245,-252,-259,-267,-275,-283,123,113,104,93,82,71,62,53,42,31,19,7,-4,-15,-26,-37,-48,-57,-67,-77,-87,-97,-105,-114,-123,-135,-148,-159,-169,-177,-186,-195,-204,-213,-220,-227,-233,-240,-247,-254,-262,-270,-279,130,120,110,100,89,79,69,60,51,39,25,13,1,-10,-21,-32,-42,-52,-61,-72,-82,-92,-101,-109,-119,-130,-142,-153,-163,-172,-180,-189,-198,-205,-213,-220,-227,-235,-242,-249,-256,-265,-274,136,126,116,106,95,85,75,66,57,44,30,17,5,-6,-17,-27,-37,-47,-57,-67,-78,-88,-97,-105,-115,-126,-137,-147,-157,-166,-174,-183,-191,-199,-206,-214,-222,-230,-237,-244,-251,-260,-270,142,132,122,112,102,91,80,70,59,48,34,21,8,-3,-13,-23,-33,-43,-53,-63,-73,-84,-93,-102,-112,-122,-132,-142,-152,-160,-169,-177,-186,-193,-201,-209,-216,-225,-233,-240,-247,-255,-266,147,137,128,118,107,96,85,74,62,51,39,26,12,1,-8,-18,-28,-39,-49,-59,-69,-79,-89,-99,-108,-118,-127,-137,-146,-155,-163,-172,-181,-188,-195,-203,-212,-220,-229,-237,-244,-252,-262,152,142,132,122,112,101,90,79,69,57,45,32,20,8,-3,-13,-23,-34,-44,-54,-64,-74,-84,-94,-103,-113,-122,-132,-141,-150,-159,-167,-176,-183,-190,-199,-208,-216,-225,-234,-243,-250,-258,156,146,136,127,117,106,95,85,75,63,51,38,26,14,3,-8,-18,-29,-39,-49,-59,-70,-79,-87,-97,-108,-118,-127,-136,-145,-154,-163,-171,-179,-187,-195,-204,-213,-221,-230,-238,-246,-254,159,150,141,132,121,110,100,91,82,69,56,44,33,21,8,-3,-14,-24,-34,-44,-55,-65,-74,-82,-92,-104,-115,-125,-133,-142,-150,-159,-167,-175,-184,-192,-200,-209,-217,-225,-232,-241,-250,163,153,144,134,124,115,105,96,87,74,60,47,37,25,11,-2,-11,-19,-29,-40,-51,-61,-69,-78,-88,-100,-113,-124,-132,-139,-147,-155,-163,-171,-179,-188,-196,-205,-214,-222,-230,-238,-246,168,153,143,135,128,122,111,99,88,78,65,48,35,25,10,-5,-11,-17,-26,-36,-47,-58,-66,-74,-85,-97,-110,-123,-131,-137,-144,-152,-159,-167,-175,-184,-192,-201,-210,-220,-228,-235,-243,180,157,143,138,136,132,121,105,92,85,72,52,37,27,9,-12,-18,-19,-25,-34,-44,-55,-65,-73,-82,-92,-105,-117,-126,-132,-140,-148,-156,-163,-171,-180,-189,-198,-206,-215,-224,-231,-239,201,181,155,150,150,148,133,113,104,97,80,59,48,34,12,-11,-20,-22,-25,-31,-40,-52,-63,-71,-78,-87,-98,-108,-118,-126,-135,-144,-152,-160,-168,-176,-185,-194,-202,-211,-219,-227,-235,217,203,174,163,161,157,136,116,109,100,82,61,49,37,18,-1,-12,-19,-22,-26,-34,-45,-54,-62,-70,-80,-91,-102,-112,-121,-130,-139,-148,-157,-166,-173,-180,-189,-198,-207,-215,-223,-231,217,203,177,165,160,152,130,110,104,97,82,61,47,39,26,10,-4,-10,-12,-18,-27,-37,-45,-52,-62,-73,-86,-97,-108,-117,-125,-133,-143,-152,-160,-168,-176,-185,-194,-204,-212,-219,-226,210,197,173,161,157,149,128,109,102,98,88,69,56,48,36,22,9,4,0,-9,-19,-29,-38,-46,-55,-67,-80,-92,-104,-112,-120,-128,-137,-145,-153,-162,-171,-179,-189,-199,-207,-214,-221,211,201,183,171,162,152,138,123,115,111,100,84,69,57,45,35,25,18,10,-1,-11,-22,-32,-42,-52,-62,-73,-85,-97,-105,-113,-122,-131,-139,-147,-156,-165,-174,-183,-192,-200,-208,-216,221,213,198,182,171,164,153,139,130,124,112,96,79,65,56,47,36,27,17,7,-4,-15,-26,-37,-46,-55,-66,-77,-88,-98,-107,-116,-125,-134,-142,-151,-159,-168,-177,-185,-193,-201,-210,238,229,210,192,184,180,167,152,141,132,120,105,90,78,70,58,46,34,23,12,2,-9,-19,-28,-37,-47,-59,-70,-80,-90,-100,-109,-120,-129,-137,-146,-155,-162,-170,-178,-186,-194,-203,246,237,218,199,190,185,174,161,150,138,127,115,101,90,78,65,55,43,28,17,9,-1,-11,-21,-29,-40,-52,-63,-74,-84,-94,-103,-113,-124,-134,-142,-149,-156,-164,-171,-180,-188,-197,243,236,222,202,189,184,179,169,158,146,134,122,110,98,86,76,66,52,38,27,18,7,-4,-15,-26,-36,-46,-56,-68,-79,-88,-97,-107,-117,-128,-136,-143,-150,-157,-165,-174,-183,-192,242,237,227,211,199,195,189,179,167,154,141,131,121,109,97,88,76,62,49,37,26,14,4,-8,-20,-30,-39,-49,-60,-71,-81,-90,-99,-110,-119,-128,-135,-143,-150,-158,-167,-176,-184,251,244,236,225,215,208,199,189,177,165,153,143,131,118,107,96,83,71,58,45,33,23,12,1,-10,-20,-30,-40,-51,-62,-72,-82,-91,-101,-110,-119,-127,-135,-143,-151,-160,-167,-175,265,256,247,237,227,218,208,199,188,176,164,152,139,127,115,103,91,80,67,55,43,32,21,10,0,-10,-21,-32,-43,-54,-64,-74,-84,-93,-103,-111,-119,-127,-135,-144,-152,-159,-167,277,268,258,248,237,227,218,210,199,187,173,159,147,136,125,112,101,89,77,65,53,41,30,19,8,-2,-13,-24,-35,-46,-56,-67,-76,-86,-95,-103,-112,-120,-128,-137,-145,-152,-160,288,278,268,257,246,237,228,220,210,197,184,170,157,146,134,122,110,99,87,74,62,50,39,28,17,6,-4,-15,-27,-38,-49,-59,-69,-79,-88,-96,-105,-113,-122,-130,-138,-146,-153,297,286,275,264,254,245,236,228,220,207,193,180,168,156,144,131,119,108,95,83,71,59,47,36,25,14,3,-8,-19,-30,-41,-52,-62,-72,-81,-90,-99,-107,-115,-123,-132,-140,-148,306,294,282,272,262,253,244,236,228,216,202,189,177,166,153,140,128,116,104,91,79,67,56,44,33,22,12,1,-11,-23,-35,-45,-56,-65,-75,-84,-93,-101,-109,-118,-126,-134,-142,315,302,290,279,269,260,251,243,234,223,210,197,185,174,161,148,136,124,112,100,87,75,63,52,41,29,19,9,-4,-16,-28,-39,-50,-59,-69,-78,-87,-95,-104,-112,-120,-128,-136,323,310,298,286,276,267,258,249,239,229,216,204,192,181,168,155,143,131,120,107,94,82,71,59,48,36,26,15,3,-10,-22,-33,-44,-54,-63,-72,-81,-90,-98,-106,-115,-123,-131,331,318,305,294,283,274,265,255,245,235,223,210,198,186,174,162,149,138,126,113,101,89,78,66,54,43,32,20,8,-4,-16,-28,-39,-49,-58,-67,-76,-85,-93,-101,-110,-118,-126,338,325,313,301,291,281,271,261,251,240,229,216,204,192,180,168,155,143,131,119,107,95,84,73,61,49,37,25,14,1,-11,-22,-34,-43,-53,-62,-71,-79,-88,-96,-105,-113,-122,344,332,320,308,298,288,278,267,257,246,234,222,210,198,186,173,161,149,136,125,113,101,90,79,67,54,42,30,19,7,-5,-17,-28,-38,-48,-57,-66,-75,-84,-92,-100,-109,-117] };
    var PI = Math.PI;
    /* ---------------- looks (daylight albedos read from the rendering) ---------------- */
    /* the gravel's tone: a warm grey stone mulch (GRAV), brought to the map's own desert ground (LAND, its colour read back by the
       scene probe beside the site: albedo about .33 / .22 / .13) over the outer 80 m or so, in an uneven line, so the graded ground fades into the land. 2026-12-23: LAND was
       (86, 66, 48) and came out more orange and lighter than the desert beside it on the map's own picture; both tones brought down */
    var GRAV = [85, 78, 71], LAND = [72, 58, 47], OLD = [129, 128, 124];
    function hx(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
    function landT(x, y) { return sm((edgeDist(x, y) + 13 * Math.sin(x * .037 + 1.2 * Math.sin(y * .021)) + 9 * Math.sin(y * .053 + 1) - 14) / 74); }
    function groundRGB(x, y) { var t = landT(x, y); return [0, 1, 2].map(function (k) { return LAND[k] + (GRAV[k] - LAND[k]) * t; }); }
    // a tone given against the old grey (#81807c), moved onto the ground's own tone at (x, y), in 4 steps so the looks stay few
    function shiftHex(old, x, y, q) { q = q || 4; var o = [1, 3, 5].map(function (i) { return parseInt(old.substr(i, 2), 16); }), t = x == null ? 1 : Math.round(landT(x, y) * q) / q;
      return hx([0, 1, 2].map(function (k) { return LAND[k] + (GRAV[k] - LAND[k]) * t + o[k] - OLD[k]; })); }
    var Lgrav = R.L.mat(hx(GRAV), .002), Lslope = R.L.mat(shiftHex('#7f7e7a'), .002);
    var Lcon = R.L.concrete(.012, '#bdb8ae'), Lbar = R.L.concrete(.012, '#cdc8be'), Lsof = R.L.concrete(.005, '#8a857c');
    var Lwall = R.L.stoneBlock('#86644e'), Lpier = R.L.concrete(.008, '#a48a70'), Lmed = R.L.mat('#55534f', .002);
    var Ltrail = R.L.paving('#c2bcb0', 1.6), Ltruss = R.L.paint('#5c4232', .01), Lpole = R.L.paint('#b8bcc0', .01), Lsign = R.L.paint('#1e5e38', .02);
    var Lamp = R.L.light('#ffe2b8', 2.2);

    /* ---------------- ground: the map's terrain on a 20 m grid ---------------- */
    function G(x, y) {
      var fx = (x - TG.x0) / TG.s, fy = (y - TG.y0) / TG.s;
      fx = Math.max(0, Math.min(TG.nx - 1.001, fx)); fy = Math.max(0, Math.min(TG.ny - 1.001, fy));
      var i = fx | 0, j = fy | 0, u = fx - i, t = fy - j, g = TG.g, n = TG.nx, k = j * n + i;
      return ((g[k] * (1 - u) + g[k + 1] * u) * (1 - t) + (g[k + n] * (1 - u) + g[k + n + 1] * u) * t) / 10;
    }

    /* ---------------- the site: the model's own ground covers all of it ---------------- */
    var FP = [[-80, -322], [66, -322], [108, -258], [148, -206], [198, -166], [250, -134], [290, -118], [360, -92], [472, -72], [472, 30],
      [350, 46], [275, 66], [209, 74], [160, 94], [128, 110], [112, 150], [112, 332], [-232, 332], [-348, 140], [-348, -52], [-262, -132], [-150, -232]];
    function edgeDist(x, y) {
      var d = 1e9; for (var i = 0; i < FP.length; i++) { var a = FP[i], b = FP[(i + 1) % FP.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        var t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)), ex = a[0] + dx * t - x, ey = a[1] + dy * t - y; d = Math.min(d, Math.hypot(ex, ey)); }
      return K.inRing([x, y], FP) ? d : -d;
    }
    function sm(e) { e = Math.max(0, Math.min(1, e)); return e * e * (3 - 2 * e); }
    /* the gravel ground stands 0.9 m over the land inside (so the city's old ramps and their traffic stay under it) and comes
       down to the land over the last 22 m to the edge of the site */
    function base(x, y) { return .12 + .78 * sm(edgeDist(x, y) / 22); }

    /* ---------------- polyline helpers ---------------- */
    function dens(pts, st) {
      var out = [pts[0]];
      for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / st));
        for (var k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
      return out;
    }
    function cum(P) { var S = [0]; for (var i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return S; }
    function nearS(P, S, x, y) { var b = 0, d = 1e9; for (var i = 0; i < P.length; i++) { var q = Math.hypot(P[i][0] - x, P[i][1] - y); if (q < d) { d = q; b = i; } } return S[b]; }
    function nrm(P, i) { var a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }
    function side(P, d) { return P.map(function (p, i) { var n = nrm(P, i); return [p[0] + n[0] * d, p[1] + n[1] * d]; }); }
    function quad(a, b, c, d, L, o) { R.facePoly([a, b, c, d], L, o); }

    /* ---------------- a filled area on the ground or a deck, on a grid so it follows the land ---------------- */
    function clipCell(ring, x0, y0, x1, y1) {
      var poly = ring;
      [[1, 0, -x0], [-1, 0, x1], [0, 1, -y0], [0, -1, y1]].forEach(function (e) { if (!poly.length) return; var out = [];
        for (var i = 0; i < poly.length; i++) { var p = poly[i], q = poly[(i + 1) % poly.length], dp = e[0] * p[0] + e[1] * p[1] + e[2], dq = e[0] * q[0] + e[1] * q[1] + e[2];
          if (dp >= 0) out.push(p); if ((dp >= 0) !== (dq >= 0)) { var t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
        poly = out; });
      return poly;
    }
    function fill(ring, cell, hf, L, fo) {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; ring.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      for (var y = y0; y < y1; y += cell) for (var x = x0; x < x1; x += cell) {
        var cx = [x, y], c = [[x, y], [x + cell, y], [x + cell, y + cell], [x, y + cell]], allIn = c.every(function (p) { return K.inRing(p, ring); }), cross = false;
        if (allIn) for (var i = 0; i < ring.length && !cross; i++) { var p = ring[i]; if (p[0] > x && p[0] < x + cell && p[1] > y && p[1] < y + cell) cross = true; }
        var poly = allIn && !cross ? c : clipCell(ring, x, y, x + cell, y + cell);
        if (poly.length < 3 || Math.abs(K.area(poly)) < .5) continue;
        var tris = poly.length === 4 && allIn && !cross ? [[poly[0], poly[1], poly[2]], [poly[0], poly[2], poly[3]]] : K.triangulate(K.orient(poly, true), []);
        tris.forEach(function (t) { var Lt = typeof L === 'function' ? L((t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3) : L; R.facePoly(t.map(function (p) { return [p, hf(p[0], p[1])]; }), Lt, fo); });
      }
    }

    /* ---------------- roads ---------------- */
    var ROADS = [], XTRA = [];   // XTRA: [x, y, reach] of things that are not roads (the parkway fill, walls) for the ground's mounds to keep off
    /* o = {pts, w, lanes, keys [[x, y, h]] (h above the land; 0 = on the ground), bridges [[x0, y0, x1, y1]], walls [[x0, y0, x1, y1, side]],
       slab: true (a shared deck draws the structure), lift, k (slope run per metre of height), rail (barrier on raised parts), look} */
    function road(o) {
      var P = dens(o.pts, 5), S = cum(P), n = P.length, tot = S[n - 1], w = o.w, hw = w / 2, i;
      var ks = (o.keys || []).map(function (q) { return [nearS(P, S, q[0], q[1]), q[2]]; }).sort(function (a, b) { return a[0] - b[0]; });
      function prof(s) { if (!ks.length) return 0; if (s <= ks[0][0]) return ks[0][1]; for (var j = 1; j < ks.length; j++) if (s <= ks[j][0]) { var a = ks[j - 1], b = ks[j]; return a[1] + (b[1] - a[1]) * sm((s - a[0]) / Math.max(1, b[0] - a[0])); } return ks[ks.length - 1][1]; }
      function span(list) { return (list || []).map(function (q) { var a = nearS(P, S, q[0], q[1]), b = nearS(P, S, q[2], q[3]); return [Math.min(a, b), Math.max(a, b), q[4] || 0]; }); }
      var brs = span(o.bridges), wls = span(o.walls), H = [], B = [];
      for (i = 0; i < n; i++) { B[i] = base(P[i][0], P[i][1]); H[i] = Math.max(prof(S[i]), B[i]) + .1 + (o.lift || 0); }
      var rd = { P: P, S: S, H: H, B: B, w: w, prof: prof };
      ROADS.push(rd);
      R.ribbon(P, w, function (t) { var s = t * tot, lo = 0, hi = n - 1; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (S[m] < s) lo = m; else hi = m; } return Math.abs(S[lo] - s) < Math.abs(S[hi] - s) ? H[lo] : H[hi]; },
        o.look || R.L.road(o.lanes || 1, hw, 0));
      if (o.flat) return rd;
      var inB = function (s) { return brs.some(function (q) { return s >= q[0] && s <= q[1]; }); };
      var wallAt = function (s, sd) { return wls.some(function (q) { return s >= q[0] && s <= q[1] && (!q[2] || q[2] === sd); }); };
      var EL = side(P, hw), ER = side(P, -hw), kk = o.k || 2, sOff = (ROADS.length % 6) * .035;
      for (i = 0; i + 1 < n; i++) {
        var e0 = H[i] - B[i] - .1, e1 = H[i + 1] - B[i + 1] - .1; if (Math.max(e0, e1) < .45) continue;
        var sm2 = (S[i] + S[i + 1]) / 2, br = inB(sm2);
        if (br && !o.slab) {   // a bridge span: the deck's edge beams and its underside
          quad([ER[i], H[i] - 1.9], [EL[i], H[i] - 1.9], [EL[i + 1], H[i + 1] - 1.9], [ER[i + 1], H[i + 1] - 1.9], Lsof, { down: true });
        }
        [1, -1].forEach(function (sd) {
          var E = sd > 0 ? EL : ER, a = E[i], b = E[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * sd, ny = dx / l * sd;
          if (o.slab && br) return;
          if (br) quad([a, H[i] - 1.9], [b, H[i + 1] - 1.9], [b, H[i + 1]], [a, H[i]], Lcon, { toward: [nx, ny, 0] });
          else if (wallAt(sm2, sd)) quad([a, B[i] - .3], [b, B[i + 1] - .3], [b, H[i + 1] - .05], [a, H[i] - .05], Lwall, { toward: [nx, ny, 0] });
          else { var o0 = [a[0] + nx * (kk * Math.max(0, e0) + .3), a[1] + ny * (kk * Math.max(0, e0) + .3)], o1 = [b[0] + nx * (kk * Math.max(0, e1) + .3), b[1] + ny * (kk * Math.max(0, e1) + .3)];
            quad([a, H[i] - .06], [b, H[i + 1] - .06], [o1, B[i + 1] - .02 - sOff], [o0, B[i] - .02 - sOff], Lslope); }
          if (o.rail !== false && Math.max(e0, e1) > 1.4 && !(o.slab && br)) barrierSeg(a, b, H[i], H[i + 1], nx, ny, o.railH || 1.05, o.railLook || Lbar, o.railW || .5);
        });
      }
      return rd;
    }
    /* a concrete barrier (or a railing) on the edge a-b, its outer face toward n */
    function barrierSeg(a, b, ha, hb, nx, ny, hh, L, bw) {
      var ai = [a[0] - nx * bw, a[1] - ny * bw], bi = [b[0] - nx * bw, b[1] - ny * bw];
      quad([a, ha - .2], [b, hb - .2], [b, hb + hh], [a, ha + hh], L, { toward: [nx, ny, 0] });
      quad([ai, ha], [bi, hb], [bi, hb + hh], [ai, ha + hh], L, { toward: [-nx, -ny, 0] });
      quad([a, ha + hh], [b, hb + hh], [bi, hb + hh], [ai, ha + hh], L);
    }
    function barrierLine(pts, hf, hh, L, bw) {   // a free-standing barrier along a line (the median)
      var P = dens(pts, 6); for (var i = 0; i + 1 < P.length; i++) { var a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        var a2 = [a[0] + nx * bw / 2, a[1] + ny * bw / 2], b2 = [b[0] + nx * bw / 2, b[1] + ny * bw / 2]; barrierSeg(a2, b2, hf(a[0], a[1]), hf(b[0], b[1]), nx, ny, hh, L, bw); }
    }
    function pier(x, y, h0, h1, rot, wide, L) {   // a wall pier with its cap under a deck (rot: the deck's direction)
      R.box(x, y, h0, 1.8, wide * .62, h1 - h0 - 1.1, rot, L || Lpier, L || Lpier);
      R.box(x, y, h1 - 1.2, 2.4, wide * .95, 1.2, rot, Lcon, Lcon);
    }
    function abut(x, y, rot, wide, h0, h1) { R.box(x, y, h0, 1.6, wide, h1 - h0, rot, Lwall, Lcon); }
    function dirAt(P, x, y) { var b = 0, d = 1e9; for (var i = 0; i < P.length; i++) { var q = Math.hypot(P[i][0] - x, P[i][1] - y); if (q < d) { d = q; b = i; } }
      var a = P[Math.max(0, b - 1)], c = P[Math.min(P.length - 1, b + 1)]; return Math.atan2(c[1] - a[1], c[0] - a[0]); }

    /* ================= the parkway ================= */
    var HP = 9.4, HF = 8.8, HT = 7.0;
    var EB = [[-348, 28], [-338, 30], [-313, 31], [-282, 29], [-247, 25], [-212, 22], [-174, 18], [-37, 3], [49, -6], [216, -24], [275, -29], [337, -29], [366, -28], [419, -22], [441, -18], [472, -12]];
    var WB = [[472, 9], [461, 6], [408, -3], [381, -7], [350, -10], [299, -11], [270, -10], [146, 2], [50, 11], [-36, 20], [-103, 26], [-176, 33], [-213, 36], [-247, 39], [-335, 48], [-348, 50]];
    function yOn(L, x) { for (var i = 1; i < L.length; i++) { var a = L[i - 1], b = L[i]; if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
      var f = L[0], l = L[L.length - 1]; return Math.abs(x - f[0]) < Math.abs(x - l[0]) ? f[1] : l[1]; }
    var R533 = [[89, 8], [66, 18], [51, 25.5], [-34, 32.5]];
    /* the parkway's height above the land along x: on fill from the west, level over both bridges, down to the ramp junction
       east of the freeway; always at least a metre over the city's own bridges and approaches (8 m, 90 m ramps) */
    function parkH(x) {
      if (x <= -320) return 0; if (x < -214) return HP * sm((x + 320) / 106); if (x <= 52) return HP;
      var T = [[52, HP], [80, 6.8], [115, 3.4], [140, 1.4], [168, 0]];
      for (var i = 1; i < T.length; i++) if (x <= T[i][0]) { var a = T[i - 1], b = T[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; }
      return 0;
    }
    var keysOf = function (L) { return dens(L, 6).map(function (p) { return [p[0], p[1], parkH(p[0])]; }); };
    // the fill under both carriageways: a corridor from the eastbound's south edge to the westbound's north edge
    (function () {
      var C = [], W = [];
      for (var x = -348; x <= 472; x += 5) { var ys = yOn(EB, x) - 7.5, yn = yOn(WB, x) + (x > -130 && x < -37 ? 6.5 : 7.5);
        if (x >= -37 && x <= 89) yn = Math.max(yn, yOn(R533, x) + 4.5);
        C.push([x, (ys + yn) / 2]); W.push(yn - ys); }
      var P = C, n = P.length, i;
      var H = P.map(function (p) { return Math.max(parkH(p[0]), base(p[0], p[1])) + .12; }), B = P.map(function (p) { return base(p[0], p[1]); });
      var hwAt = function (i) { return W[i] / 2; };
      for (i = 0; i < n; i++) XTRA.push([P[i][0], P[i][1], W[i] / 2 + 2 * Math.max(0, H[i] - B[i])]);
      var Lft = P.map(function (p, i) { var nn = nrm(P, i); return [p[0] + nn[0] * hwAt(i), p[1] + nn[1] * hwAt(i)]; }), Rgt = P.map(function (p, i) { var nn = nrm(P, i); return [p[0] - nn[0] * hwAt(i), p[1] - nn[1] * hwAt(i)]; });
      for (i = 0; i + 1 < n; i++) {
        var x = (P[i][0] + P[i + 1][0]) / 2, e0 = H[i] - B[i], e1 = H[i + 1] - B[i + 1];
        var onBridge = (x > -212 && x < -174) || (x > -37 && x < 50);
        if (!onBridge) quad([Rgt[i], H[i]], [Rgt[i + 1], H[i + 1]], [Lft[i + 1], H[i + 1]], [Lft[i], H[i]], Lmed);
        if (Math.max(e0, e1) < .45 || onBridge) continue;
        [1, -1].forEach(function (sd) {
          var E = sd > 0 ? Lft : Rgt, a = E[i], b = E[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * sd, ny = dx / l * sd;
          var wall = sd > 0 && x > -130 && x < -37;   // north side beside the loop ramp: a retaining wall
          if (wall) quad([a, B[i] - .3], [b, B[i + 1] - .3], [b, H[i + 1] - .05], [a, H[i] - .05], Lwall, { toward: [nx, ny, 0] });
          else { var o0 = [a[0] + nx * (2 * e0 + .3), a[1] + ny * (2 * e0 + .3)], o1 = [b[0] + nx * (2 * e1 + .3), b[1] + ny * (2 * e1 + .3)];
            quad([a, H[i] - .06], [b, H[i + 1] - .06], [o1, B[i + 1] - .03], [o0, B[i] - .03], Lslope); }
          if (Math.max(e0, e1) > 1.4) barrierSeg(a, b, H[i], H[i + 1], nx, ny, 1.05, Lbar, .5);
        });
      }
      // street lights along the parkway median (twin arms), every 50 m
      for (x = -300; x <= 460; x += 50) { var ye2 = yOn(EB, x), yw2 = yOn(WB, x); if (x > -40 && x < 52) continue; var ym = (ye2 + yw2) / 2, hh = Math.max(parkH(x), base(x, ym)) + .1;
        R.member([x, ym, hh], [x, ym, hh + 12], .28, .28, Lpole);
        [1, -1].forEach(function (sd) { R.member([x, ym, hh + 12], [x, ym + sd * 3, hh + 12.3], .14, .14, Lpole); R.box(x, ym + sd * 3.3, hh + 12, .9, .45, .22, 0, Lamp, Lamp); R.glow(x, ym + sd * 6, hh + .15, 14, 11, 0, '#ffd9a8', .06); }); }
    })();
    road({ pts: EB, w: 12, lanes: 3, keys: keysOf(EB), flat: true, lift: .08 });
    road({ pts: WB, w: 12, lanes: 3, keys: keysOf(WB), flat: true, lift: .08 });

    /* ---- the main parkway bridge over the freeway (the widened bridge): one deck under four roadways ---- */
    var AXr = Math.atan2(650, 63);   // the freeway's direction (about 6 degrees east of north)
    function deck(x0, x1, ySouth, yNorth, h, piers) {
      // ySouth / yNorth: functions of x; abutment lines parallel to the freeway
      var c = Math.cos(AXr), s = Math.sin(AXr), k = c / s;   // x shift per metre north
      var ys0 = ySouth(x0), ys1 = ySouth(x1), yn0 = yNorth(x0), yn1 = yNorth(x1);
      var ring = [[x0 + k * (ys0 - (ys0 + yn0) / 2), ys0], [x1 + k * (ys1 - (ys1 + yn1) / 2), ys1], [x1 + k * (yn1 - (ys1 + yn1) / 2), yn1], [x0 + k * (yn0 - (ys0 + yn0) / 2), yn0]];
      fill(ring, 8, function () { return h + .03; }, Lcon);
      fill(ring, 8, function () { return h - 1.9; }, Lsof, { down: true });   // (its underside reads from the low views only)
      for (var e = 0; e < 4; e++) { var a = ring[e], b = ring[(e + 1) % 4], P = dens([a, b], 6);
        for (var i = 0; i + 1 < P.length; i++) { var dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l;
          quad([P[i], h - 1.9], [P[i + 1], h - 1.9], [P[i + 1], h + .03], [P[i], h + .03], Lcon, { toward: [nx, ny, 0] });
          if (e === 0 || e === 2) barrierSeg(P[i], P[i + 1], h + .03, h + .03, nx, ny, 1.05, Lbar, .5); } }
      // abutment walls at both ends (brown, as the rendering), from the ground to the deck
      [[ring[0], ring[3]], [ring[1], ring[2]]].forEach(function (q) { var mx = (q[0][0] + q[1][0]) / 2, my = (q[0][1] + q[1][1]) / 2, L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
        abut(mx, my, Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]) - PI / 2, L + 2, base(mx, my) - .3, h - 1.9); });
      (piers || []).forEach(function (px) { var ym = (ySouth(px) + yNorth(px)) / 2, wd = yNorth(px) - ySouth(px);
        for (var q = -1; q <= 1; q += 2) { var yy = ym + q * wd * .25; R.box(px + k * (yy - ym), yy, base(px, yy) - .3, 1.6, wd * .32, h - 3 - base(px, yy) + .3, AXr - PI / 2, Lpier, Lpier); }
        R.box(px, ym, h - 3.1, 2.2, wd * .96, 1.2, AXr - PI / 2, Lcon, Lcon); });
      return ring;
    }
    deck(-37, 50, function (x) { return yOn(EB, x) - 9.5; }, function (x) { return yOn(R533, x) + 4.5; }, HP, [6.6]);
    deck(-212, -174, function (x) { return Math.min(yOn(EB, x) - 9.5, yOn([[-212, 19], [-174, 10]], x) - 5); }, function (x) { return yOn(WB, x) + 7.5; }, HP, []);

    /* ================= the Beltway: two carriageways of four lanes and shoulders, a median barrier ================= */
    // the axis midway between the two mapped carriageways
    var AX = [[-21.5, -322], [-19.7, -270], [-17.8, -240], [-15.0, -210], [-12.1, -180], [-9.1, -150], [-6.0, -120], [-3.0, -90], [0.1, -60], [3.3, -30], [6.6, 0], [9.9, 30],
      [13.2, 60], [16.6, 90], [19.9, 120], [23.2, 150], [26.2, 180], [29.1, 210], [32.0, 240], [34.9, 270], [38.1, 300], [41.5, 332]];
    road({ pts: side(dens(AX, 6), 10).reverse(), w: 18, lanes: 5, flat: true });   // southbound (west of the median)
    road({ pts: side(dens(AX, 6), -10), w: 18, lanes: 5, flat: true });            // northbound
    barrierLine(AX, function (x, y) { return base(x, y) + .1; }, 1.05, Lbar, .6);
    [1, -1].forEach(function (sd) { var E = side(dens(AX, 6), sd * 19.4); barrierLine(sd > 0 ? E.reverse() : E, function (x, y) { return base(x, y) + .1; }, .85, Lbar, .45); });
    // freeway lights in the median every 60 m (twin arms), as the rendering's poles
    R.along(AX, 60).forEach(function (q) { var p = [q.x, q.y]; if (Math.abs(p[1] - 12) < 30 || edgeDist(p[0], p[1]) < 15) return; var h0 = base(p[0], p[1]) + .1;
      R.member([p[0], p[1], h0], [p[0], p[1], h0 + 13], .3, .3, Lpole);
      [1, -1].forEach(function (sd) { var c = Math.cos(AXr - PI / 2) * sd, s = Math.sin(AXr - PI / 2) * sd; R.member([p[0], p[1], h0 + 13], [p[0] + c * 3.5, p[1] + s * 3.5, h0 + 13.3], .14, .14, Lpole);
        R.box(p[0] + c * 3.8, p[1] + s * 3.8, h0 + 13, .9, .45, .22, AXr, Lamp, Lamp); R.glow(p[0] + c * 8, p[1] + s * 8, h0 + .15, 16, 12, AXr, '#ffd9a8', .07); }); });
    // overhead sign gantries (green panels) over each carriageway, north and south of the exchange
    [[-200, -10, 1], [250, 10, -1]].forEach(function (g) {
      var y = g[0], p = [6.6 + y * .1 + (y < 0 ? 0 : 3), y], c = Math.cos(AXr - PI / 2), s = Math.sin(AXr - PI / 2), h0 = base(p[0], p[1]) + .1, x0 = p[0] + c * g[1], y0 = p[1] + s * g[1];
      [-1, 1].forEach(function (q) { R.member([x0 + c * q * 10, y0 + s * q * 10, h0], [x0 + c * q * 10, y0 + s * q * 10, h0 + 7.5], .5, .5, Lpole); });
      R.member([x0 - c * 10, y0 - s * 10, h0 + 7.2], [x0 + c * 10, y0 + s * 10, h0 + 7.2], .6, .9, Lpole);
      R.box(x0 - c * 4, y0 - s * 4, h0 + 6.2, 7, .3, 3.2, AXr - PI / 2, Lsign, Lsign); R.box(x0 + c * 4.5, y0 + s * 4.5, h0 + 6.2, 6, .3, 3.2, AXr - PI / 2, Lsign, Lsign);
    });

    /* ================= ramps (lines of the new design as mapped) ================= */
    // the flyover: southbound Beltway to eastbound parkway (leaves north-west, round the west side, over the freeway, to the parkway east)
    var FLY = [[-89, 264], [-155, 181], [-167, 163], [-177, 146], [-190, 116], [-200, 77], [-202, 30], [-197, 0], [-185, -41], [-170, -71], [-157, -90], [-144, -105],
      [-119, -128], [-99, -143], [-75, -157], [-66, -160], [-39, -169], [-7, -175], [24, -177], [46, -176], [59, -174], [76, -170], [98, -164], [119, -155], [146, -139],
      [209, -98], [234, -83], [272, -65], [291, -58], [322, -50], [379, -37], [428, -24], [452, -18], [472, -14]];
    var fly = road({ pts: FLY, w: 11, lanes: 2, keys: [[-170, -71, 0], [-66, -160, HF], [119, -155, HF], [250, -75, 0]],
      bridges: [[-66, -160, 24, -177], [76, -170, 119, -155]], walls: [[24, -177, 76, -170], [-80, -154, -66, -160], [119, -155, 134, -146]], lift: .26 });
    (function () { // its piers and abutments: between the braided lanes and the southbound, in the median, east of the northbound
      [[-30, -171], [-11, -174], [8, -176]].forEach(function (p) { var r = dirAt(fly.P, p[0], p[1]); pier(p[0], p[1], base(p[0], p[1]) - .3, HF - 1.8, r, 11); });
      [[-66, -160], [24, -177], [76, -170], [119, -155]].forEach(function (p) { var r = dirAt(fly.P, p[0], p[1]); abut(p[0], p[1], r, 13, base(p[0], p[1]) - .3, HF - 1.8); });
    })();
    // the north-west loop: westbound parkway to southbound Beltway, then the two braided lanes west of the southbound
    road({ pts: [[-21, 18], [-35, 24], [-60, 33], [-92, 41], [-107, 43], [-116, 45], [-130, 51], [-135, 55], [-148, 66], [-153, 74], [-156, 79], [-164, 99], [-166, 113], [-165, 132], [-162, 142],
      [-159, 153], [-154, 161], [-146, 170], [-129, 184], [-118, 190], [-110, 193], [-95, 196], [-74, 194], [-66, 192], [-52, 186], [-40, 179], [-34, 174], [-23, 160], [-18, 152],
      [-14, 143], [-10, 126], [-10, 110], [-24, -8], [-35, -85], [-46, -171], [-48, -206], [-53, -322]], w: 10, lanes: 2, keys: [[-21, 18, HP], [-35, 24, HP], [-135, 55, 0]], slab: true, bridges: [[-21, 18, -35, 24]], lift: .2 });
    // eastbound parkway to southbound Beltway (its own deck on the west bridge, then down the south-west quarter)
    road({ pts: [[-236, 24], [-212, 19], [-174, 10], [-136, 2], [-120, -5], [-100, -16], [-92, -24], [-80, -37], [-71, -49], [-68, -56], [-61, -75], [-57, -108], [-59, -186], [-61, -300], [-62, -322]],
      w: 7.5, lanes: 1, keys: [[-236, 24, parkH(-236)], [-212, 19, HP], [-174, 10, HP], [-80, -37, 0]], slab: true, bridges: [[-236, 24, -174, 10]], lift: .2 });
    // the south-east loop: eastbound parkway to northbound Beltway, then the added lane east of the northbound
    var SEL = road({ pts: [[48, -8], [90, -21], [105, -28], [115, -37], [122, -49], [126, -60], [124, -77], [123, -85], [118, -94], [112, -101], [100, -110], [84, -114], [75, -114],
      [63, -112], [51, -107], [41, -98], [33, -86], [30, -76], [31, -24], [34, 182], [38, 250]], w: 7.5, lanes: 1, keys: [[48, -8, HP], [118, -94, 0]], lift: .22, k: 1.6 });
    // northbound Beltway to the parkway (the outer south-east ramp; two lanes up to the signal at the parkway)
    road({ pts: [[24, -322], [26, -310], [32, -291], [42, -269], [114, -127], [131, -91], [136, -76], [136, -60], [133, -46], [129, -38], [119, -24]], w: 10, lanes: 2,
      keys: [[136, -66, 0], [119, -24, parkH(119)]], lift: .14 });
    // its branch to westbound: up the parkway median onto the new middle deck of the bridge
    road({ pts: [[133, -46], [129, -38], [109, -10], [103, -5], [98, -2], [89, 0], [50, 5], [-25, 12], [-36, 14], [-82, 24]], w: 7.5, lanes: 1,
      keys: [[133, -46, 0], [118, -22, parkH(118)], [50, 5, HP], [-82, 24, HP]], slab: true, bridges: [[50, 5, -82, 24]], lift: .2 });
    // the ramp deck on the north side of the bridge
    road({ pts: R533, w: 7.5, lanes: 1, keys: R533.map(function (p) { return [p[0], p[1], parkH(p[0])]; }), slab: true, bridges: [[51, 25.5, -34, 32.5]], lift: .2 });
    // northbound Beltway to eastbound parkway (south-east, joins the flyover)
    road({ pts: [[58, -322], [61, -312], [79, -271], [98, -238], [138, -184], [164, -159], [191, -136], [227, -110], [259, -92], [320, -64], [356, -54]], w: 7.5, lanes: 1, lift: .2 });
    // westbound parkway to northbound Beltway (north-east), and the north-east ramp beside the houses
    road({ pts: [[146, 2], [118, 17], [106, 18], [100, 21], [96, 24], [93, 28], [90, 34], [84, 180], [78, 332]], w: 7.5, lanes: 1, keys: [[146, 2, parkH(146)], [106, 18, 0]], lift: .2 });
    road({ pts: [[472, 19], [408, 8], [375, 8], [295, 12], [249, 22], [204, 37], [174, 54], [164, 61], [140, 82], [123, 101], [112, 116], [98, 144], [91, 161], [86, 178], [82, 222]], w: 7.5, lanes: 1, lift: .26 });
    // southbound Beltway to the parkway west (north-west; the flyover leaves it at its bend)
    road({ pts: [[-40, 332], [-44, 323], [-89, 264], [-218, 114], [-235, 89], [-241, 73], [-245, 55], [-247, 39]], w: 9, lanes: 2, keys: [[-218, 114, 0], [-247, 39, parkH(-247)]], lift: .14 });

    /* ---- the south-east loop's curved retaining wall (inside the loop, on its south side) and the raised ground it holds ---- */
    (function () {
      var P = SEL.P, S = SEL.S, a = nearS(P, S, 123, -85), b = nearS(P, S, 41, -98), C = [78, -68];
      var IN = [], i;
      for (i = 0; i < P.length; i++) if (S[i] >= a && S[i] <= b) { var dx = C[0] - P[i][0], dy = C[1] - P[i][1], l = Math.hypot(dx, dy); IN.push([P[i][0] + dx / l * 4.8, P[i][1] + dy / l * 4.8, dx / l, dy / l]); }
      for (i = 0; i + 1 < IN.length; i++) { var p = IN[i], q = IN[i + 1], hb = base(p[0], p[1]), hc = base(q[0], q[1]), top = 1.8; XTRA.push([p[0] + p[2] * 8, p[1] + p[3] * 8, 10]);
        quad([[p[0], p[1]], hb - .3], [[q[0], q[1]], hc - .3], [[q[0], q[1]], hc + top], [[p[0], p[1]], hb + top], Lwall, { toward: [-p[2], -p[3], 0] });
        var p2 = [p[0] + p[2] * 16, p[1] + p[3] * 16], q2 = [q[0] + q[2] * 16, q[1] + q[3] * 16];
        quad([[p[0], p[1]], hb + top], [[q[0], q[1]], hc + top], [q2, base(q2[0], q2[1]) + .02], [p2, base(p2[0], p2[1]) + .02], Lslope); }
    })();

    /* ---- retaining walls along the Beltway south of the flyover (county: "retaining walls along CC-215 between Far Hills Ave
       and Summerlin Parkway"; the rendering shows them east of the northbound lanes and west of the braided ramps) ---- */
    function retWall(pts, face, top) {   // face: +1 faces left of the line's direction, -1 right; the ground behind is raised by top
      var P = dens(pts, 6);
      for (var i = 0; i + 1 < P.length; i++) { var a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * face, ny = dx / l * face;
        var ha = base(a[0], a[1]), hb = base(b[0], b[1]), a2 = [a[0] - nx * 9, a[1] - ny * 9], b2 = [b[0] - nx * 9, b[1] - ny * 9]; XTRA.push([a[0] - nx * 4, a[1] - ny * 4, 8]);
        quad([a, ha - .3], [b, hb - .3], [b, hb + top], [a, ha + top], Lwall, { toward: [nx, ny, 0] });
        quad([a, ha + top], [b, hb + top], [b2, base(b2[0], b2[1]) + .02], [a2, base(a2[0], a2[1]) + .02], Lslope);
      }
    }
    retWall(side(AX.filter(function (p) { return p[1] <= -180; }), -22.5), 1, 2.4);
    retWall([[-66.5, -190], [-67.5, -300], [-68, -318]], 1, 2.4);

    /* ================= the trail and its three steel truss bridges ================= */
    (function () {
      var TR = [[-193, 200], [-188, 192], [-144, 157], [-129, 150], [-116, 150], [-92, 165], [-80, 166], [-68, 160], [-58, 146], [-58, 84], [-57, 75], [-52, 69], [-41, 61], [-35, 60],
        [59, 52], [69, 53], [89, 58], [97, 58], [109, 58], [124, 53], [129, 50], [159, 30], [196, 13], [208, 12], [218, 15], [247, 39], [259, 44], [267, 43], [277, 40], [303, 35],
        [353, 28], [418, 24], [456, 29], [472, 33]];
      var t = road({ pts: TR, w: 4.5, look: Ltrail, keys: [[-193, 200, HT], [-144, 157, HT], [-68, 160, 0], [-58, 140, 0], [-35, 60, HT], [97, 58, HT], [159, 30, 3], [218, 15, HT], [247, 39, HT], [303, 35, 0]],
        bridges: [[-188, 192, -144, 157], [-35, 60, 59, 52], [218, 15, 247, 39]], k: 1.5, rail: true, railH: 1.2, railW: .12, railLook: Ltruss, lift: .02 });
      // the older trail it lands on in the north-west, raised over a berm to meet the bridge (assumed)
      road({ pts: [[-348, 79], [-339, 82], [-257, 116], [-193, 204], [-102, 332]], w: 4, look: Ltrail, keys: [[-252, 122, 0], [-193, 204, HT], [-140, 277, 0]], k: 1.5, railH: 1.2, railW: .12, railLook: Ltruss });
      // trusses: two side trusses on each bridge (a Warren truss with verticals), weathering steel
      [[[-188, 192], [-144, 157]], [[-35, 60], [59, 52]], [[218, 15], [247, 39]]].forEach(function (q) {
        var a = q[0], b = q[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy, ny = ux, N = Math.max(4, Math.round(L / 4.5)), h0 = HT + .25, h1 = HT + 3.4;
        [1, -1].forEach(function (sd) { var ox = nx * sd * 2.5, oy = ny * sd * 2.5, P = function (f, h) { return [a[0] + ux * L * f + ox, a[1] + uy * L * f + oy, h]; };
          R.member(P(0, h1), P(1, h1), .32, .32, Ltruss); R.member(P(0, h0), P(1, h0), .32, .45, Ltruss);
          for (var k = 0; k <= N; k++) { R.member(P(k / N, h0), P(k / N, h1), .2, .2, Ltruss); if (k < N) R.member(P((k + (k % 2)) / N, h0), P((k + 1 - (k % 2)) / N, h1), .18, .18, Ltruss); } });
        for (var k2 = 0; k2 <= N; k2 += 2) { var f = k2 / N; R.member([a[0] + ux * L * f + nx * 2.5, a[1] + uy * L * f + ny * 2.5, h1], [a[0] + ux * L * f - nx * 2.5, a[1] + uy * L * f - ny * 2.5, h1], .16, .16, Ltruss); }
        [a, b].forEach(function (p) { abut(p[0], p[1], Math.atan2(uy, ux), 6, base(p[0], p[1]) - .3, HT - .9); });
        R.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, base((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) - .3, 1.2, 3.2, HT - 1.1 - base((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + .3, Math.atan2(uy, ux), Lpier, Lpier);
      });
    })();

    /* ================= high-mast lights in the loops and the infields ================= */
    [[-95, 118], [-118, -48], [80, -68], [-26, 250], [-232, -118], [196, -56]].forEach(function (p) {
      var h0 = base(p[0], p[1]); R.member([p[0], p[1], h0 - .2], [p[0], p[1], h0 + 34], .9, .9, Lpole); R.cyl(p[0], p[1], 1.6, h0 + 33.4, h0 + 34.4, 10, Lpole);
      for (var k = 0; k < 4; k++) { var a = k * PI / 2 + .4; R.box(p[0] + Math.cos(a) * 1.4, p[1] + Math.sin(a) * 1.4, h0 + 33.2, .7, .5, .35, a, Lamp, Lamp); }
      R.glow(p[0], p[1], h0 + .15, 45, 45, 0, '#ffe0b8', .06);
    });

    /* ================= the ground: graded gravel mulch over the whole site (county: "installation of gravel mulch") ================= */
    // how far a point is from the nearest road, ramp slope, fill or wall (a 25 m bucket grid)
    var RG = {}; function addR(x, y, r) { var k = Math.floor(x / 25) + ',' + Math.floor(y / 25); (RG[k] = RG[k] || []).push(x, y, r); }
    ROADS.forEach(function (rd) { rd.P.forEach(function (p, i) { addR(p[0], p[1], rd.w / 2 + 2 * Math.max(0, rd.H[i] - rd.B[i] - .1)); }); });
    XTRA.forEach(function (q) { addR(q[0], q[1], q[2]); });
    function dRoad(x, y) { var cx = Math.floor(x / 25), cy = Math.floor(y / 25), d = 80;
      for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) { var L = RG[(cx + i) + ',' + (cy + j)]; if (!L) continue;
        for (var k = 0; k < L.length; k += 3) { var q = Math.hypot(L[k] - x, L[k + 1] - y) - L[k + 2]; if (q < d) d = q; } }
      return d; }
    /* the infields are graded into low mounds and swales (up to about 1.8 m), flat where they meet a road, a slope or the site edge,
       so the low sun shades them as it does the rendering's graded ground */
    var GM = {};
    function gH(x, y) { var key = Math.round(x * 4) + ',' + Math.round(y * 4); if (GM[key] != null) return GM[key];
      var n = .55 * Math.sin(x * .029 + 1.1) * Math.cos(y * .023 - .7) + .35 * Math.sin((x * .6 + y) * .041 + 2.3) + .22 * Math.sin((x - y * .8) * .067 + .4);
      var m = 2.6 * Math.max(0, n + .1) * sm((dRoad(x, y) - 3) / 26) * sm(edgeDist(x, y) / 45);
      return (GM[key] = base(x, y) + m); }
    var TONE = {}; function tone(hex, x, y, q) { var h = shiftHex(hex, x, y, q); return TONE[h] || (TONE[h] = R.L.mat(h, .002)); }
    fill(FP, 10, gH, function (x, y) { return tone('#81807c', x, y, 14); });
    // tone over the gravel: opaque layers a little over the ground; soft edges from nested rings stepping toward the gravel's tone
    function lay(ring, cell, dz, hex) { var c = [0, 0]; ring.forEach(function (p) { c[0] += p[0] / ring.length; c[1] += p[1] / ring.length; }); fill(ring, cell, function (x, y) { return gH(x, y) + dz; }, tone(hex, c[0], c[1])); }
    function blob(x, y, r, sx, sy, nk, ph) { var ring = []; ph = ph || [R.rand() * PI, R.rand() * 6.3, R.rand() * 6.3, R.rand() * 6.3];
      for (var k = 0; k < nk; k++) { var a = k / nk * 2 * PI, rr = r * (1 + .22 * Math.sin(2 * a + ph[1]) + .14 * Math.sin(3 * a + ph[2]) + .08 * Math.sin(5 * a + ph[3]));
        ring.push([x + Math.cos(a + ph[0]) * rr * sx, y + Math.sin(a + ph[0]) * rr * sy]); } return ring; }
    function soft(x, y, r, sx, sy, cols, cell) {   // nested rings: outermost the faintest step
      var ph = [R.rand() * PI, R.rand() * 6.3, R.rand() * 6.3, R.rand() * 6.3];
      cols.forEach(function (c, i) { lay(blob(x, y, r * (1 - i * .26), sx, sy, 16, ph), cell, .12 + i * .07, c); }); }
    // the cut banks along the Beltway north and south of the exchange read darker (shaded stone, as the rendering)
    [[-320, -200], [70, 320]].forEach(function (rg) { [1, -1].forEach(function (sd) {
      var seg = dens(AX.filter(function (p) { return p[1] >= rg[0] && p[1] <= rg[1]; }), 10), a = side(seg, sd * 21), b = side(seg, sd * (sd > 0 ? 31 : 28)), c = side(seg, sd * 23.5), d = side(seg, sd * (sd > 0 ? 28.5 : 26));
      lay(a.concat(b.reverse()), 10, .12, '#7a7974'); lay(c.concat(d.reverse()), 10, .19, '#6e6d68'); }); });
    // broad drifts of darker and paler stone
    for (var mi = 0; mi < 54; mi++) { var mx = -330 + R.rand() * 790, my = -300 + R.rand() * 620, mr = 12 + R.rand() * 24; if (edgeDist(mx, my) < mr * 1.5 + 10 || dRoad(mx, my) < mr * 1.2 + 4) continue;
      soft(mx, my, mr, 1.5, .8, mi % 3 ? ['#777672', '#6c6b67', '#615f5b'] : ['#8b8a85', '#94938e'], 8); }
    // a fine grain of stones and shadows
    for (mi = 0; mi < 1700; mi++) { var gx = -330 + R.rand() * 790, gy = -300 + R.rand() * 620, gr = .7 + R.rand() * 1.6; if (edgeDist(gx, gy) < 8 || dRoad(gx, gy) < gr + 2) continue;
      var gring = blob(gx, gy, gr, 1.3, .8, 5), gc = ['#666561', '#6f6e6a', '#787773', '#8c8a85', '#62615d', '#757470'][mi % 6];
      R.facePoly(gring.map(function (p) { return [p, gH(p[0], p[1]) + .14]; }), tone(gc, gx, gy)); }
    for (mi = 0; mi < 700; mi++) { var bx = -350 + R.rand() * 825, by = -325 + R.rand() * 660, bd = edgeDist(bx, by); if (bd < 1.5 || bd > 50 || R.rand() * 50 < bd || dRoad(bx, by) < 3) continue;
      var bring = blob(bx, by, .9 + R.rand() * 1.4, 1.1, 1, 5); R.facePoly(bring.map(function (p) { return [p, gH(p[0], p[1]) + .14]; }), tone(mi % 2 ? '#55524d' : '#625f5a', bx, by)); }
    /* planted patches: soft sage and straw, their edges stepping out into the gravel (the rendering's seeded native planting) */
    [[-110, 128, 16], [-70, 120, 10], [-128, -40, 18], [-95, -95, 12], [-150, 40, 10], [72, -60, 14], [200, -40, 16], [150, -95, 12], [240, -115, 9], [-260, -70, 14], [-200, -150, 12],
      [-280, 200, 16], [-140, 250, 12], [60, 120, 12], [50, 230, 10], [-10, -250, 9], [100, -200, 10], [400, -50, 10], [-30, 80, 8]].forEach(function (q, qi) {
      if (dRoad(q[0], q[1]) < q[2] * 1.3 + 4 || edgeDist(q[0], q[1]) < q[2] + 25) return;
      soft(q[0], q[1], q[2], 1.4, .8, qi % 3 === 1 ? ['#8c8878', '#958e77', '#a09579', '#aa9e7c'] : ['#868a7a', '#8c927b', '#93997d', '#999f80'], 5);
    });

    /* ---- the outline (solid: under construction), just outside the model's ground ---- */
    R.site(K.offset(FP, -4), { pad: false, halo: .05, width: .9 });
    var out = R.finish();

    /* ---- stand every vertex on the map's ground (TG), relative to the map point where the placer sets the model ---- */
    var g0 = G(0, 0);
    out.group.traverse(function (m) { var P = m.isMesh && m.geometry && m.geometry.attributes.position; if (!P) return;
      for (var i = 0; i < P.count; i++) P.setY(i, P.getY(i) + G(P.getX(i), -P.getZ(i)) - g0);
      P.needsUpdate = true; m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); });
    out.masks = [FP];   // the city keeps off the whole site and the far ground sinks under it
    return out;
  }
});
