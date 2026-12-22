/* Desert Pines Affordable Housing (id 2033), Non-Tourism, Planned. GRADE A for the plan (the city's published site plan of
   THIS project), B for the look of each building (the city's two published renderings of buildings; which parcel each shows
   is not said).
   Pictures in _photos/2033/: city-siteplan.jpg (the City of Las Vegas site plan: 17 parcels between Bonanza Road, Mojave
   Road, Pecos Road and the I-515, with the clubhouse corner "NOT A PART"; credit City of Las Vegas, published with
   https://www.ktnv.com/news/las-vegas-officials-look-to-break-ground-on-desert-pines-redevelopment-project-in-2027 , read
   2026-12-22), city-render-1.jpg (the city's street rendering with the plan inset: three storey modern buildings in white
   and grey with timber-tone panels and flat roofs along a street with a planted median), factsheet-2025-08-render.jpg (the
   rendering in the city's own fact sheet for the August 2025 information meeting,
   https://files.lasvegasnevada.gov/neighborhood-services/Factsheet_DesertPinesRedevelopment_Informational%20meeting%20Aug%202025.pdf :
   a white four and five storey apartment building with red tile roofs, arched openings and iron balconies round a round
   plaza with pergolas, beside a curving street); hero.png and gallery-1.jpg (the earlier SmithGroup vision renderings,
   kept for reference: the 2025 plan above replaced that layout). */
VDMModels.define('2033', {
  name: 'Desert Pines Affordable Housing',
  archetype: 'master-planned neighbourhood',
  status: 'Planned',
  clear: 60,
  rot: 0,
  note: 'Built on the city\'s site plan (2025): parcels 1 to 3 along Bonanza Road mixed-use buildings ("One building will be ' +
    'affordable senior housing, while the other two will be mixed-income housing"), parcels 4 to 6 commercial toward Pecos ' +
    'Road, parcel 10 "the recreation and open space area, with a trail", the yellow parcels (7, 8, 9, 12, 13) "single-family ' +
    'attached homes and single-family detached homes, which will be for sale" (KTNV, read 2026-12-22); at least 1,566 units; ' +
    '"about 10 acres of recreation space"; first parcel to break ground in 2027, the whole by 2036 (same page). SmithGroup\'s ' +
    'page: a 100-acre city-owned golf course, "a public, multi-modal neighborhood street grid", "a transit-oriented grand paseo ' +
    'on Bonanza Road" (https://www.smithgroup.com/projects/desert-pines-redevelopment , read 2026-12-22). The street grid and ' +
    'parcel edges are traced from the site plan, scaled to the course\'s edges in the street data (Bonanza Road on the north, ' +
    'Mojave Road on the west, Pecos Road on the east, the freeway on the south; the plan is stretched 7 % north to south to fit the course). Looks: the mixed-use buildings in the style ' +
    'of the fact sheet\'s rendering (white render, red tile roofs, four storeys); the townhouses in the style of the city\'s ' +
    'street rendering (three storeys, white and grey, timber panels, flat roofs). ASSUMED: which parcel each rendering shows; ' +
    'that parcels 7 to 9 are attached townhouses and 12 and 13 detached houses; that the brown parcels (11, 14, 15, 16), ' +
    'whose use the reports do not give, are three and four storey apartments in the same modern style; that parcel 17 holds ' +
    'a one storey community building (a community center and an early education center are mentioned in reports, their ' +
    'parcels are not); every height, footprint and the shops\' layout. The clubhouse corner is left to the city layer.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c4', material: { stone: '#ece8e0', glass: '#3a4652', coat: .25, light: '#ffe2c0', podium: '#d8d2c8' } });
    var PI = Math.PI, i, j;
    var tile = '#8e4630', white = '#ece8e0', grey = '#c4c3bf', timber = '#a26e48';
    var Ltimber = R.L.timber ? R.L.timber(timber, false) : R.L.paint(timber, .03);
    var rect = function (x0, y0, x1, y1) { return K.orient([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true); };
    /* the plan was traced at one scale; the course in the street data is 7 % longer north to south than the plan's width
       gives (Bonanza Road at y 81, the freeway at y -531 on Mojave Road and -611 on Pecos Road). Everything drawn below is
       stretched north to south about Bonanza Road while it is drawn; the outline is given already stretched. */
    var SY = 1.0714, YO = 81, mv = R.M.v, gp = R.G.p, sy = function (y) { return YO - (YO - y) * SY; };
    R.M.v = function (x, h, y) { var a = Array.prototype.slice.call(arguments); a[2] = sy(y); return mv.apply(this, a); };
    gp.push = function (x, h, z) { return Array.prototype.push.call(this, x, h, -sy(-z)); };

    /* ---- the street grid (site plan): two east-west streets, the north-south streets, the curving street, parcel 17's loop ---- */
    var rd = function (pts, w) { R.road(pts, w || 12, { lanes: 2, lamps: 32, light: '#ffcf96', kerb: true }); };
    rd([[-487, -117], [136, -117]]); rd([[-487, -285], [136, -285]]);
    rd([[-354, 81], [-354, -117]], 10); rd([[-260, 81], [-260, -117]], 10);
    rd([[-162, 81], [-158, 0], [-152, -60], [-158, -117]], 11);                       // the curving street between parcels 3 and 4
    rd([[-43, 81], [-43, -117]], 10); rd([[-160, -117], [-160, -285]], 11); rd([[-41, -117], [-41, -285]], 11);
    rd([[-163, -285], [-163, -370], [-31, -370], [-31, -285]], 9);                    // the loop round parcel 17
    // the grand paseo along Bonanza Road: a wide planted promenade
    R.paving(rect(-487, 66, 0, 79), { y: .05, color: '#bdb4a4', size: 1.2, kerb: false });
    R.treeRow([[-484, 72], [-4, 72]], 13, 'tree', { h: 7, r: 3.2 });

    /* ---- parcels 1 to 3: mixed-use, four storeys of white render over shops, red tile roofs, round courtyards ---- */
    function med(x0, y0, x1, y1, floors) {
      var d = 18, H = floors * 3.3 + 1.6, bars = [rect(x0, y1 - d, x1, y1), rect(x0, y0, x1, y0 + d), rect(x0, y0 + d, x0 + d, y1 - d), rect(x1 - d, y0 + d, x1, y1 - d)];
      bars.forEach(function (b, k) {
        R.block(b, floors, { storey: 3.3, extra: 1.6, albedo: white, lit: .4, wash: .7, plant: 0, bay: 9, balconies: k < 2, balconyColor: '#2e2c2a', parapet: .4,
          podium: k === 0 ? { h: 5, facade: 'podium', color: '#ffd9a8' } : undefined, frontage: k === 0 ? .7 : 0,
          roof: { type: 'slope', h: 2.6, inset: 4, color: tile } }); });
      // taller corner pieces with their own tile hips (the rendering's towers)
      [[x0 + d / 2, y1 - d / 2], [x1 - d / 2, y1 - d / 2], [x0 + d / 2, y0 + d / 2], [x1 - d / 2, y0 + d / 2]].forEach(function (c) {
        R.tower(K.rect(c[0], c[1], d + 1, d + 1, 0), H + 3.3, { facade: 'stone', lit: .4, albedo: white, wash: .7, crown: 0, parapet: 0, plant: 0, roof: { type: 'slope', h: 3.2, inset: 5, color: tile } }); });
      // the courtyard: a round plaza with pergolas and lawn (fact sheet rendering)
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.min(x1 - x0, y1 - y0) / 2 - d - 6;
      R.grass(rect(x0 + d, y0 + d, x1 - d, y1 - d), [], .05, '#55683e');
      R.paving(K.circle(cx, cy, r, 28), { y: .07, color: '#c2b49c', size: 1, kerb: false });
      R.lawn(K.circle(cx, cy, r * .6, 24), [], .1, '#4e6a38');
      for (var q = 0; q < 10; q++) { var a = q / 10 * 2 * PI; R.member([cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8, 3], [cx + Math.cos(a + .5) * r * .8, cy + Math.sin(a + .5) * r * .8, 3], .3, .3, R.L.paint('#6a4632', .03)); }
      R.trees([[cx - r * .8, cy], [cx + r * .8, cy], [cx, cy + r * .8], [cx, cy - r * .8]], 'tree', { h: 6, r: 2.8 });
      R.glow(cx, cy, .2, r, r, 0, '#ffe2c0', .12);
    }
    med(-482, -104, -366, 62, 4); med(-344, -104, -270, 62, 4); med(-250, -104, -172, 62, 5);

    /* ---- parcels 4 to 6: shops toward Pecos Road, their own car parks ---- */
    function shops(ring, H, sign) {
      R.tower(ring, H, { facade: 'podium', lit: .5, albedo: '#e2dcd2', wash: .6, crown: 0, parapet: 1.4, plant: .6, frontage: .9, roof: 'flat' });
      var c = K.centroid ? K.centroid(ring) : ring[0];
    }
    shops(rect(-146, 30, -56, 62), 7); R.parkingLot(rect(-146, -28, -56, 24), { lamp: 28, trees: 16 });
    shops(rect(-146, -102, -100, -60), 6.5); R.parkingLot(rect(-96, -102, -56, -46), { lamp: 28, trees: 16 });
    shops(rect(-30, -60, 16, -104), 8); shops(rect(22, -70, 128, -104), 7.5);
    R.parkingLot(rect(-30, -54, 16, -36), { lamp: 28 }); R.parkingLot(rect(22, -38, 128, -64), { lamp: 28, trees: 16 });
    R.parkingLot(rect(-30, -30, 16, 62), { lamp: 28, trees: 16 });

    /* ---- parcels 7 to 9: three storey townhouses in white and grey with timber panels, flat roofs (city street rendering) ---- */
    function townRows(x0, y0, x1, y1) {
      var rowD = 11, gap = 14, y = y1 - 4, k = 0;
      while (y - rowD > y0 + 2) {
        var segs = Math.max(1, Math.round((x1 - x0 - 8) / 48)), segL = (x1 - x0 - 8 - (segs - 1) * 6) / segs;
        for (var s = 0; s < segs; s++) { var sx0 = x0 + 4 + s * (segL + 6), sx1 = sx0 + segL, alb = (k + s) % 2 ? white : '#dedbd4';
          R.tower(rect(sx0, y - rowD, sx1, y), 10.2, { facade: 'stone', style: 2, lit: .42, albedo: alb, wash: .6, crown: 0, parapet: .8, plant: 0, roof: 'flat' });
          // the grey and timber bays every second unit on the street face
          for (var u = sx0 + 3; u < sx1 - 3; u += 12) { var face = (k % 2) ? y : y - rowD, sg = (k % 2) ? 1 : -1;
            R.box(u, face + sg * .25, 3.4, 3.2, .5, 6.4, 0, R.L.concrete(.03, grey), R.L.concrete(.03, grey));
            R.box(u + 5, face + sg * .2, 3.6, 2.4, .4, 5.8, 0, Ltimber, Ltimber); } }
        y -= rowD + (k % 2 ? gap + 4 : gap - 6); k++;
      }
    }
    [[-472, -270, -360, -130], [-350, -270, -262, -130], [-252, -270, -168, -130], [-461, -494, -159, -294]].forEach(function (b) { R.grass(rect(b[0], b[1], b[2], b[3]), [], .04, '#62683e'); });
    townRows(-472, -270, -360, -130); townRows(-350, -270, -262, -130); townRows(-252, -270, -168, -130);

    /* ---- parcels 12 and 13: detached houses, two storeys, small lots ---- */
    for (var row = 0; row < 7; row++) for (var col = 0; col < 13; col++) {
      var hx = -452 + col * 22.5, hy = -306 - row * 27; if (hy < -488 + (hx + 487) * .02) continue;
      if ((row === 3) && col % 4 === 0) continue;                                       // a pocket park now and then
      if ((row + col) % 2 === 0) R.tree(hx + 9, hy + 5, { h: 5 + R.rand() * 2, r: 2.4 });
      R.tower(K.rect(hx, hy, 12, 14, 0), 7.2, { facade: 'stone', lit: .32, albedo: (row + col) % 3 ? white : '#e2d8c8', wash: .6, crown: 0, parapet: 0, plant: 0,
        roof: { type: 'slope', h: 2.4, inset: 3, color: (row + col) % 2 ? '#7a6a60' : '#8a5a44' } });
    }
    [[-400, -350], [-260, -350], [-330, -460]].forEach(function (q) { R.road([[-461, q[1]], [-159, q[1]]], 9, { lanes: 2, lamps: 36, light: '#ffcf96' }); });

    /* ---- the brown parcels (11, 14, 15, 16): apartments, three and four storeys, modern white and grey ---- */
    function apts(x0, y0, x1, y1, floors) {
      var d = 18, bars = [rect(x0, y1 - d, x1, y1), rect(x0, y0, x1, y0 + d), rect(x0, y0 + d, x0 + d, y1 - d)];
      bars.forEach(function (b, k) { R.block(b, floors, { storey: 3.2, albedo: k % 2 ? '#dad8d2' : white, lit: .4, wash: .7, plant: 0, balconies: k === 0, bay: 9, balconyColor: '#5a5c60', parapet: 1, roof: 'flat' }); });
      var mid = (y0 + y1) / 2; R.box(x0 + d / 2, mid, 0, d + .4, 10, floors * 3.2 + 1, 0, Ltimber, R.L.roof(.3));
      R.grass(rect(x0 + d, y0 + d, x1 - 2, y1 - d), [], .05, '#55683e');
      R.pool(K.rect((x0 + x1) / 2 + 6, mid, 18, 7, 0), .1);
      R.trees([[x1 - 12, mid + 10], [x1 - 12, mid - 10], [(x0 + x1) / 2 - 10, mid + 12]], 'tree', { h: 6 });
    }
    apts(-26, -268, 128, -132, 4);                       // parcel 11
    apts(-148, -500, -40, -390, 3);                      // parcel 14
    apts(-24, -548, 128, -360, 4);                       // parcel 15
    R.block(rect(-24, -346, 60, -330), 3, { storey: 3.2, albedo: white, lit: .4, wash: .7, plant: 0, balconies: false, bay: 6.6, balconyColor: '#5a5c60', roof: 'flat' });   // parcel 16
    R.block(rect(70, -346, 128, -330), 3, { storey: 3.2, albedo: '#dad8d2', lit: .4, wash: .7, plant: 0, balconies: false, bay: 6.6, balconyColor: '#5a5c60', roof: 'flat' });

    /* ---- parcel 17: a one storey community building with a shade canopy and a play area (use assumed) ---- */
    R.tower(rect(-140, -352, -86, -312), 6.5, { facade: 'glass', lit: .7, albedo: '#3a4652', coat: .25, crown: 0, parapet: 1, plant: .3, light: '#ffe6c8' });
    R.box(-113, -308, 5.6, 60, 6, .5, 0, Ltimber, Ltimber);
    R.grass(rect(-80, -360, -44, -300), [], .05, '#55683e');
    R.sail([[-76, -350, 4], [-50, -352, 3.4], [-52, -318, 4.2], [-74, -320, 3.2]], R.L.concrete(.05, '#f0eee8'));

    /* ---- parcel 10: the park with its trail (site plan) ---- */
    R.grass(rect(-148, -270, -52, -128), [], .05, '#4e6a38');
    var trail = []; for (i = 0; i <= 40; i++) { var t = i / 40 * 2 * PI; trail.push([-100 + 38 * Math.cos(t) + 6 * Math.sin(3 * t), -199 + 58 * Math.sin(t)]); }
    R.ribbon(trail, 3, .09, R.L.deck('#3a3634', .04));
    R.box(-100, -199, 0, 22, 12, .3, 0, R.L.concrete(.03, '#c8c0b2'));
    R.sail([[-112, -206, 4.5], [-88, -206, 3.8], [-88, -192, 4.6], [-112, -192, 3.6]], R.L.concrete(.05, '#f2f0ea'));
    for (i = 0; i < 26; i++) { var tx = -146 + R.rand() * 92, ty = -268 + R.rand() * 138; if (Math.abs(tx + 100) < 20 && Math.abs(ty + 199) < 14) continue; R.tree(tx, ty, { h: 7 + R.rand() * 4 }); }

    /* ---- street trees along the inner streets ---- */
    R.treeRow([[-487, -110], [136, -110]], 24, 'tree', { h: 7 }); R.treeRow([[-487, -278], [136, -278]], 24, 'tree', { h: 7 });
    R.treeRow([[-150, -124], [-150, -270]], 20, 'tree', { h: 7 }); R.treeRow([[-52, -124], [-52, -270]], 20, 'tree', { h: 7 });
    [-347, -267, -50].forEach(function (x) { R.treeRow([[x, 60], [x, -104]], 22, 'tree', { h: 7 }); });
    [-350, -400, -460].forEach(function (y) { R.treeRow([[-458, y + 7], [-162, y + 7]], 26, 'tree', { h: 6.5 }); });

    R.M.v = mv; delete gp.push;
    R.site(K.orient([[-487, 81], [22, 81], [22, sy(-32)], [136, sy(-32)], [136, sy(-560)], [-487, sy(-494)]], true), { feather: 20, pad: false });
    return R.finish();
  }
});
