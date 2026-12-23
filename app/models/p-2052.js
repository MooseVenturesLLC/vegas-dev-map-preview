/* Greenlink Nevada, Las Vegas Area Portion (id 2052): the honest placeholder. No layout is
   published; the detailed version is in the history (commit 497055a). Its source: the federal Plan of Development for Greenlink West (revision 1,
   2021-07-30, blm.gov, read 2026-12-22): the Northwest Substation expansion of 17 acres with its listed equipment; the new
   Harry Allen line and the start of the Amargosa line; tangent structures "between 100 feet and 180 feet tall"; the
   substation's amplifier site at 36.334624, -115.330804. No yard plan or structure design is published. */
(function () { if (window.DevKit) { DevKit.noCrane = DevKit.noCrane || {}; DevKit.noCrane['2052'] = 1; } })();
(function () {
/* THE PLACEHOLDER (one kind for the whole map; the same code as p-3231.js and p-90006.js, except the flat yard, see vdmFlat, and with one addition: rotDeg, the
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
function vdmDens(ring, st) { var o = []; ring.forEach(function (a, i) { var b = ring[(i + 1) % ring.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (var t = 0; t < n; t++) o.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]); }); return o; }
/* here the yard is a rectangle w x d round the point, laid in squares of about 14 m that each follow the land (one flat sheet let every
   rise of the desert come up through it), solid, half a metre over the ground, with its sides going down into it. Its tone is dark on purpose: '#4a525c' came out a pale blue in the evening sun */
function vdmFlat(R, K, w, d, h) {
  var nx = Math.ceil(w / 14), ny = Math.ceil(d / 14), id = [], L = R.L.mat('#282d34', .002), i, j, M = R.M, x, y;
  for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) { x = -w / 2 + w * i / nx; y = -d / 2 + d * j / ny; id.push(M.v(x, .5, y, 0, 1, 0, x, y, L)); }
  for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var k = j * (nx + 1) + i; M.quad(id[k], id[k + 1], id[k + nx + 2], id[k + nx + 1], 0, 1, 0); }
  var ring = vdmDens(K.rect(0, 0, w, d, 0), 14), n = ring.length, Ll = R.L.light(R.cat, 1.2);
  R.walls(ring, -1.6, .5, L, 0);
  for (i = 0; i < n; i++) { var a = ring[i], b = ring[(i + 1) % n]; R.member([a[0], a[1], h], [b[0], b[1], h], .35, .35, Ll); }
}
/* a power line between two masts, as one thin sagging line (how many wires it will carry, and how they hang, is not drawn) */
function vdmWire(R, a, b, sag) {
  var L = R.L.mat('#8894a2', .002), n = 10, p = a;
  for (var i = 1; i <= n; i++) { var t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t)]; R.member(p, q, .3, .3, L); p = q; }
}
function vdmMast(R, x, y, h) {
  R.member([x, y, 0], [x, y, h], 1.4, 1.4, R.L.mat('#6e7c8c', .002));
  R.member([x, y, h], [x, y, h + .5], 1.6, 1.6, R.L.light(R.cat, 1.4));
}
VDMModels.define('2052', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Greenlink Nevada - Las Vegas Area Portion',
  archetype: 'placeholder',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  offset: [-9193, 21065],
  note: 'PLACEHOLDER, not a design: the expansion yard of the published 17 acres (drawn 280 x 245 m) as flat ground in the ' +
    'placeholder tone, round the plan\'s point for the substation (36.3346, -115.3308); the equipment the plan lists has no ' +
    'published layout and is not drawn. The two new lines are shown by two masts each at 140 ft (43 m, the middle of the ' +
    'published 100 to 180 ft), leaving east-north-east toward Harry Allen and west-north-west toward Amargosa Valley ' +
    '(directions assumed), joined by one thin line each and by a 20 m mast where they leave the yard (assumed). The list\'s map point lies about 23 km to the south-east, in town.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    var W = 280, D = 245;
    vdmFlat(R, K, W, D, .4);
    [[60, 16], [-60, 160]].forEach(function (q) { var a = q[1] * Math.PI / 180;
      var P = function (k) { return [q[0] + Math.cos(a) * 330 * k, D / 2 - 30 + Math.sin(a) * 330 * k]; }, m1 = P(1), m2 = P(2), y0 = P(0);
      vdmMast(R, m1[0], m1[1], 43); vdmMast(R, m2[0], m2[1], 43); vdmMast(R, y0[0], y0[1], 20);
      vdmWire(R, [y0[0], y0[1], 20], [m1[0], m1[1], 43], 4); vdmWire(R, [m1[0], m1[1], 43], [m2[0], m2[1], 43], 9); });
    R.site(vdmDens(K.offset(K.rect(0, 0, W, D, 0), -4), 11), { pad: false });
    var out = R.finish();
    out.plants = [K.rect(0, 0, W + 4, D + 4, 0)];   // no desert plants on the yard; the land under it is left as it is
    return out;
  }
});
})();
