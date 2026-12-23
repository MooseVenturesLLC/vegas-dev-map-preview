/* Arida Solar Center (id 3035): the honest placeholder. No layout is
   published; the detailed version is in the history (commit 497055a). Its sources (read 2026-12-22): "370 MW" (cleanview.co); "roughly 4,000 acres" in southern Laughlin Township,
   battery storage, "a line of 200-foot transmission towers" (NVBEX, 2025-08-23); "an approximately 8.8-mile 500kV
   transmission line between the proposed Arida Substation and the existing Mohave Substation near Laughlin" (the BLM's draft
   assessment as quoted by the Desert Tortoise Council, 2022-03-29). No layout, no outline of the 4,000 acres. */
(function () {
/* THE PLACEHOLDER (one kind for the whole map; the same code as p-3231.js and p-90006.js, except the flat field, see vdmFlat, and with one addition: rotDeg, the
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
    R.walls([a, b], -5, H, R.L.mat(alb, .002), 0, 0, true);
    for (j = 0; j < floors.length; j++) { var o = .06; R.member([a[0] + nx * o, a[1] + ny * o, floors[j]], [b[0] + nx * o, b[1] + ny * o, floors[j]], .08, .12, lineL); }
    R.member([a[0], a[1], H], [b[0], b[1], H], .45, .45, R.L.light(R.cat, 1.4));
  }
  R.cap(ring, [], H, R.L.mat('#7a8692', .002));
}
/* flat ground the project paves or fills (an apron, a yard, a module field), in a darker shade of the same quiet tone, with the category
   light round its edge; and a mast at a published height (a power line structure), in the same tone */
/* the field is a rectangle w x d round (cx, cy), laid in squares of about st metres that each follow the land, as in p-2052.js (one flat
   sheet let every rise of the desert come up through it): solid, half a metre up, dark on purpose, because the evening sun lifts it.
   Its sides go 5 m down: the map draws its own land 4 m lower inside a cleared site. Nothing here is higher than half a metre, or the
   placer would no longer move it the whole way with the land */
function vdmDens(ring, st) { var o = []; ring.forEach(function (a, i) { var b = ring[(i + 1) % ring.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (var t = 0; t < n; t++) o.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]); }); return o; }
function vdmFlat(R, K, cx, cy, w, d, st) {
  var nx = Math.ceil(w / st), ny = Math.ceil(d / st), id = [], L = R.L.mat('#282d34', .002), i, j, x, y, k;
  for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) { x = cx - w / 2 + w * i / nx; y = cy - d / 2 + d * j / ny; id.push(R.M.v(x, .5, y, 0, 1, 0, x, y, L)); }
  for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { k = j * (nx + 1) + i; R.M.quad(id[k], id[k + 1], id[k + nx + 2], id[k + nx + 1], 0, 1, 0); }
  var ring = vdmDens(K.rect(cx, cy, w, d, 0), st), out = vdmDens(K.rect(cx, cy, w + 1.2, d + 1.2, 0), st);
  if (out.length !== ring.length) out = K.offset(ring, -.6);
  R.band(out, ring, .5, .5, R.L.light(R.cat, 1.2));                          // the thin line of light round the edge
  R.walls(out, -5, .5, L, 0);
}
function vdmMast(R, x, y, h) {
  R.member([x, y, 0], [x, y, h], 1.4, 1.4, R.L.mat('#6e7c8c', .002));
  R.member([x, y, h], [x, y, h + .5], 1.6, 1.6, R.L.light(R.cat, 1.4));
}
VDMModels.define('3035', {
  noDesign: true,                       // no published design, site plan or layout of this project was found (the card says so)
  name: 'Arida Solar Center',
  archetype: 'placeholder',
  status: 'Planned',
  clear: 120,
  rot: 0,
  offset: [-40, 120],
  note: 'PLACEHOLDER, not a design: no layout is published. A plant on about 4,000 acres is far larger than a map model; ' +
    'the outline marks a part of it at the map point (1,100 x 850 m), and the module field is shown as flat ground in the ' +
    'placeholder tone. The substation and battery storage have no published size: one modest abstract block (60 x 40 m, 4 m) ' +
    'stands for them. The 500 kV line toward the Mohave substation is three masts at the published 200 feet (61 m), heading ' +
    'north-east. Assumed: every position and the part of the land shown.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f6ff', material: 'precast' });
    vdmFlat(R, K, -310, 206, 920, 800, 29);          // squares of about 29 m: the field is very large, and smaller ones would cost too much
    vdmPlaceholder(R, K, K.rect(220, -20, 60, 40, 0), 4, [], 0);
    var la = 35 * Math.PI / 180;
    for (var t = 0; t < 3; t++) vdmMast(R, 290 + Math.cos(la) * t * 300, 10 + Math.sin(la) * t * 300, 61);
    /* sides in halves: the kit leaves the dashes out of a side longer than 700 m, so this outline had none. No soft tint: one flat sheet
       of it would cut through the field */
    R.site(vdmDens(K.rect(-240, 205, 1100, 850, 0), 600), { pad: false });
    var out = R.finish();
    out.plants = [K.rect(-310, 206, 924, 804, 0)];   // no desert plants on the field
    return out;
  }
});
})();
