/* SNWA Paradise Hills Pumping Station and Pipeline Project (id 2070): the honest placeholder. No layout is
   published; the detailed version is in the history (commit 497055a). Its sources (read 2026-12-22): "Construction of 35 MG pumping station
   west of Nevada State University" and "22,000 linear feet of pipeline" (snwa.com, Horizon Lateral page); a "Single level
   Pump Building", a "65 MGD pumping station", surge tanks, perimeter security walls (the construction manager request, as
   listed by ConstructConnect). No size or site plan of the station is published; the site itself is not published. */
(function () {
/* THE PLACEHOLDER (one kind for the whole map; the same code as p-3231.js and p-90006.js, with one addition: rotDeg, the
   model's own rot, so the faces toward the low sun are found in true map directions): a clean massing in a quiet
   blue-grey tone, matte; faint lines at the heights the record supports; a thin line of light in the category colour round
   the roof edge; the dashed site outline. No facade, windows or signs: it does not pretend to be the design. */
function vdmPlaceholder(R, K, ring, H, floors, rotDeg) {
  var ra = -(rotDeg || 0) * Math.PI / 180, sun = [-.92 * Math.cos(ra) - .38 * Math.sin(ra), -.92 * Math.sin(ra) + .38 * Math.cos(ra)];
  var lineL = R.L.mat('#4c5866', .002), n = ring.length, i, j;
  for (i = 0; i < n; i++) {
    var a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    var lit = nx * sun[0] + ny * sun[1];
    var alb = lit > .2 ? '#62758a' : (lit > -.2 ? '#6e7c8c' : '#83878c');
    R.walls([a, b], 0, H, R.L.mat(alb, .002), 0, 0, true);
    for (j = 0; j < floors.length; j++) { var o = .06; R.member([a[0] + nx * o, a[1] + ny * o, floors[j]], [b[0] + nx * o, b[1] + ny * o, floors[j]], .08, .12, lineL); }
    R.member([a[0], a[1], H], [b[0], b[1], H], .45, .45, R.L.light(R.cat, 1.4));
  }
  R.cap(ring, [], H, R.L.mat('#7a8692', .002));
}
/* flat ground the project paves or fills (an apron, a yard, a module field), in a darker shade of the same quiet tone, with the category
   light round its edge; and a mast at a published height (a power line structure), in the same tone */
function vdmFlat(R, K, ring, h) {
  R.pad(ring, { color: '#3c434c', feather: 3, alpha: .9 });                 // lies on the ground, whatever its slope
  for (var i = 0; i < ring.length; i++) { var a = ring[i], b = ring[(i + 1) % ring.length]; R.member([a[0], a[1], h], [b[0], b[1], h], .35, .35, R.L.light(R.cat, 1.2)); }
}
function vdmMast(R, x, y, h) {
  R.member([x, y, 0], [x, y, h], 1.4, 1.4, R.L.mat('#6e7c8c', .002));
  R.member([x, y, h], [x, y, h + .5], 1.6, 1.6, R.L.light(R.cat, 1.4));
}
VDMModels.define('2070', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'SNWA Paradise Hills Pumping Station and Pipeline Project',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 0,
  rot: 0,
  offset: [-130, -40],
  note: 'PLACEHOLDER, not a design: no drawing, size or parcel is published; the sources say only that the station stands ' +
    '"west of" the Nevada State campus and has a single level pump building. The block is a modest abstract mass (60 x 30 ' +
    'm, 9 m high, one level) and the outline a yard of 176 x 136 m (assumed), both on the open desert west of the basin by ' +
    'the map point (the same assumed place as the detailed model). When the water authority publishes a plan, the real ' +
    'model replaces this.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    vdmPlaceholder(R, K, K.rect(-6, 20, 60, 30, 0), 9, [], 0);
    R.site(K.rect(-6, 10, 176, 136, 0), { feather: 18 });
    return R.finish();
  }
});
})();
