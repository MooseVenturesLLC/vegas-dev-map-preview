/* Red Rock Legacy Trail (id 2071), Non-Tourism, Under Construction. Pictures: _photos/2071/hero.jpg (a map board of the
   trail's five phases: phase 1 starts at Sky Vista Drive in Summerlin and runs west beside Charleston Boulevard, route 159,
   1.1 miles to the conservation area marker sign), _photos/2071/gallery-1.jpg (the trail's emblem: red rocks, a sun, a
   tree, the name). No picture shows the built trail. */
VDMModels.define('2071', {
  name: 'Red Rock Legacy Trail',
  archetype: 'infrastructure (multi-use trail)',
  status: 'Under Construction',
  clear: 25,
  rot: 0,
  note: 'A trail cannot be drawn whole at a map point, so the model is the visible start of phase 1 at Sky Vista Drive: ' +
    'the new paved trail about 3.6 m wide beside Charleston Boulevard (route 159, drawn by the map) heading south-west ' +
    'on its open south-east side with gravel shoulders, and a small trailhead (a shade ramada, a stone monument with the ' +
    'trail name as the emblem shows it, a few parking stalls, desert planting). Under construction: the western part of ' +
    'the trail is still graded earth with a roller, a loader, barriers and site lights. All sizes assumed; clear is small ' +
    'so the neighbourhood stays.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe2c0', material: 'stucco' });
    var PI = Math.PI, uc = R.status === 'uc', i;
    var dir = 3.953, c = Math.cos(dir), s = Math.sin(dir);                  // Charleston heads south-west from the corner (map data)
    var P = function (u, v) { return [u * c - v * s, u * s + v * c]; };          // u along the road westward from the corner, v across it (positive v is the south-east side)
    var road = [], trail = [];
    for (i = 0; i <= 14; i++) { var u = i * 24; road.push(P(u - 60, 0)); trail.push(P(u, 24 + 3 * Math.sin(u * .012) + (u > 200 ? (u - 200) * .03 : 0))); }
    // Charleston Boulevard and Sky Vista Drive are the map's own roads: not drawn here

    /* ---- the trail: paved part from the corner, graded earth beyond (under construction) ---- */
    var built = uc ? 8 : trail.length;
    R.ribbon(trail.slice(0, built + 1), 5.6, .12, R.L.concrete(.02, '#6e5e4c'));           // decomposed granite shoulders
    R.ribbon(trail.slice(0, built + 1), 3.6, .16, R.L.concrete(.05, '#cfc6b4'));          // the paved trail
    R.ribbon(trail.slice(0, built + 1), .12, .17, R.L.concrete(.04, '#e8c84a'));          // centre line
    if (uc) {
      R.ribbon(trail.slice(built), 7, .1, R.L.concrete(.015, '#5a4a3a'));
      var w = trail[built + 2], w2 = trail[built + 4];
      R.machine('roller', w[0], w[1], dir); R.machine('loader', w2[0] + 6, w2[1] - 8, dir + .6); R.machine('truck', trail[built + 5][0] + 4, trail[built + 5][1] - 10, dir);
      [built + 1, built + 5].forEach(function (k) { var q = trail[k]; R.floodlight(q[0] - s * 10, q[1] + c * 10 + 0, { h: 8, aim: dir - PI / 2, k: .1 }); });
      R.hoarding([P(built * 24, 17), P(14 * 24, 17)], { open: true, h: 1.0, spacing: 8, color: '#d8d2c6' });
    }

    /* ---- the trailhead at the corner ---- */
    var th = P(48, 52), trot = dir;
    R.parkingLot(K.rect(th[0], th[1], 40, 18, trot), { lamp: 22 });
    var ram = P(84, 48);
    R.box(ram[0], ram[1], 3.4, 11, 7, .45, trot, R.L.paint('#7a4a34', .08), R.L.roof(.4));       // the ramada roof, rust metal
    [[-4.6, -2.6], [4.6, -2.6], [-4.6, 2.6], [4.6, 2.6]].forEach(function (q) { R.member([ram[0] + q[0] * c - q[1] * s, ram[1] + q[0] * s + q[1] * c, 0], [ram[0] + q[0] * c - q[1] * s, ram[1] + q[0] * s + q[1] * c, 3.4], .3, .3, R.L.paint('#4a4440', .04)); });
    R.cap(K.rect(ram[0], ram[1], 10, 6, trot), [], 3.38, R.L.light('#ffd8a8', .35), true);
    R.glow(ram[0], ram[1], .2, 8, 6, trot, '#ffd0a0', .1);
    R.box(ram[0], ram[1], 0, 3, .6, .45, trot, R.L.concrete(.05, '#a89c8a'), R.L.concrete(.05, '#a89c8a'));
    // the monument: a red stone wall with the name
    var mo = P(22, 36);
    R.box(mo[0], mo[1], 0, 7, 1.2, 2.2, trot + PI, R.L.concrete(.1, '#9a4a36'), R.L.concrete(.05, '#7a3a2c'));
    R.sign(mo[0] + s * .62, mo[1] - c * .62, .5, 6, 1.3, trot, { name: 'RED ROCK LEGACY TRAIL', color: '#fff0dc', k: 1.2 });
    R.glow(mo[0] + s * 3, mo[1] - c * 3, .2, 5, 3, trot, '#ffd0a0', .12);
    // desert planting along the trail: small trees and shrubs
    for (i = 0; i < 16; i++) { var t = trail[Math.min(trail.length - 1, 1 + Math.floor(i * .8))], o = (i % 2 ? -1 : 1) * (6 + R.rand() * 6);
      R.tree(t[0] + s * o, t[1] - c * o, { h: 2.5 + R.rand() * 2, color: '#56603a' }); }
    R.trees([P(30, 70), P(70, 68), P(100, 64)], 'tree', { h: 5, color: '#4e5a34' });

    var ring = [P(-20, -16), P(-20, 66), P(345, 66), P(345, -16)];
    R.site(K.orient(ring, true), { pad: false, halo: .07 });
    return R.finish();
  }
});
