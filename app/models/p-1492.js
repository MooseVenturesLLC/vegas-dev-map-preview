/* Jean Industrial Park (id 1492), Non-Tourism, Planned. Pictures: _photos/1492/gallery-1.jpg (a rendering of one of the
   warehouses: a very long white concrete tilt-up building, panels marked by thin dark reveal lines, a dark grey base
   band, a raised office corner with dark grey pilasters, two storeys of dark tinted glazing with metal sunshades over
   each band, the parapet stepping up at the corner), _photos/1492/hero.jpg (the developer's logo only). */
VDMModels.define('1492', {
  name: 'Jean Industrial Park',
  archetype: 'industrial park (distribution warehouses)',
  status: 'Planned',
  clear: 100,
  rot: 58,
  offset: [412, -152],
  note: 'The rendering shows long white tilt-up concrete warehouses with dark grey reveals and base, raised office ' +
    'corners glazed on two storeys under metal sunshades. The park was first reported as about 140 acres and 1.9 million ' +
    'sq ft, later as about 3 million sq ft in eight buildings. Modelled: the first phase, the 1,000,209 sq ft building ' +
    'listed at 2 Goodsprings Road (drawn 610 x 152 m, cross-dock), and one later building on the old hotel-casino land ' +
    'south of Goodsprings Road (assumed 420 x 150 m); 12.5 m to the parapet, 14.5 m at the office corners (assumed), ' +
    'truck courts, trailers, car parks and a service road. They stand east of I-15 between the freeway and Las Vegas ' +
    'Blvd, long sides parallel to the freeway (read from the map data); the map point is the interchange itself.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f2f0ea', material: { stone: '#e8e8e4', light: '#f4f2ee' } });
    var PI = Math.PI, H = 12.5;
    var Lrev = R.L.paint('#55585e', .02), Lbase = R.L.paint('#5c5f64', .05), Lpil = R.L.paint('#6a6d72', .07), Lwh = R.L.concrete(.14, '#ecebe7');
    var Lgl = R.facade('glass', { H: 8, lit: .7, albedo: '#2a3038', coat: .3, light: '#eaf0ff' }), Lsun = R.L.paint('#c4c8cc', .1);

    /* one tilt-up warehouse: the kit shed, dressed as precast panels (reveal lines, panel joints, base band) */
    function warehouse(cx, cy, w, d, docks) {
      var ring = K.rect(cx, cy, w, d, 0);
      R.shed(ring, H, { docks: docks, color: '#e2e2de', trailers: .55, apron: 40, plant: .15, roofShade: .18, clere: 0, light: '#fff2e2' });
      var out = K.offset(ring, -.08);
      R.walls(out, 0, 1.3, Lbase, 0);
      [4.6, 9.4].forEach(function (z) { R.walls(K.offset(ring, -.1), z, z + .16, Lrev, z); });
      for (var i = 0; i < 4; i++) { var a = out[i], b = out[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 9.6);
        for (var j = 1; j < n; j++) { var t = j / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
          R.member([x, y, 1.3], [x, y, H + .7], .1, .1, Lrev); } }
      return ring;
    }
    /* the office corner: a raised block of white panels, dark grey pilasters, two glazed bands with sunshades */
    function office(x, y, sx, sy) {   // (x, y) the building corner, sx / sy the directions into the building
      var w = 34, d = 26, cx = x + sx * (w / 2 - 1.5), cy = y + sy * (d / 2 - 1.5);
      R.box(cx, cy, 0, w, d, H + 2.2, 0, Lwh, R.L.roof(.2));
      // glazing on both outward faces: two bands (ground floor and first floor), dark grey frames
      [[0, 1], [1, 0]].forEach(function (f) {
        var along = f[0] ? w : d, nxF = f[0] ? 0 : -sx, nyF = f[0] ? -sy : 0, fx = f[0] ? cx : x - sx * .15 + sx * 0, fy = f[0] ? y - sy * .15 : cy;
        if (f[0]) fy = y - sy * 1.5 - sy * .02; else fx = x - sx * 1.5 - sx * .02;
        var rot = f[0] ? 0 : PI / 2;
        [[1.0, 4.6], [5.6, 8.9]].forEach(function (bnd) {
          R.box(fx + nxF * .1, fy + nyF * .1, bnd[0], along * .62, .2, bnd[1] - bnd[0], rot, Lgl, Lgl);
          R.box(fx + nxF * 1.3, fy + nyF * 1.3, bnd[1] + .1, along * .64, 2.4, .18, rot, Lsun, Lsun);
        });
        // pilasters: dark grey piers framing the glass
        [-1, 1].forEach(function (e) { var off = e * along * .34; R.box(fx + (f[0] ? off : 0) + nxF * .6, fy + (f[0] ? 0 : off) + nyF * .6, 0, 2.2, 1.4, H + .6, rot, Lpil, Lpil); });
        R.glow(fx + nxF * 6, fy + nyF * 6, .2, along * .4, 5, rot, '#fff0dc', .12);
      });
      // the parapet step and the reveal band carried round the corner block
      R.walls(K.offset(K.rect(cx, cy, w, d, 0), -.12), 10.6, 10.8, Lrev, 10.6);
    }

    /* local frame: x runs along I-15 toward the north-north-east, y across it (+y toward the freeway); the model stands
       off the map point (the I-15 / Goodsprings Road interchange) by its offset, on the strip between the freeway and
       Las Vegas Blvd east of it; Goodsprings Road crosses this frame at about x = -90 */
    /* ---- phase one, north of Goodsprings Road: the 1,000,209 sq ft cross-dock building ---- */
    var A = warehouse(275, 30, 610, 152, [0, 2]);
    office(-30, -46, 1, 1); office(-30, 106, 1, -1); office(580, 106, -1, -1); office(580, -46, -1, 1);
    R.parkingLot(K.rect(-58, 30, 40, 120, 0), { lamp: 30 }); R.parkingLot(K.rect(608, 30, 40, 120, 0), { lamp: 30 });
    /* ---- a later building on the old hotel-casino land south of the road (assumed size) ---- */
    var B = warehouse(-420, -15, 400, 140, [2]);
    office(-220, 55, -1, -1); office(-220, -85, -1, 1);
    R.parkingLot(K.rect(-192, -15, 40, 100, 0), { lamp: 30 });

    /* ---- the park's own service road (Goodsprings Road and the freeway are the city's: the road drawn here along x = -90 lay on top of
       Goodsprings Road and was taken out, the map's own road is the way in) ---- */
    R.road([[-610, -145], [630, -145]], 13, { lanes: 2, lamps: 45, light: '#ffd2a0' });
    R.treeRow([[-590, -162], [610, -162]], 22, 'tree', { h: 5.5, color: '#5a6438' });

    R.site(K.rect(0, 0, 1270, 330, 0), { feather: 30 });
    return R.finish();
  }
});
