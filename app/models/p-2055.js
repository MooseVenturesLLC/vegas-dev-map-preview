/* Hampton Inn Northwest Las Vegas (id 2055), Tourism, Planned. Pictures: _photos/2055/hero.png (the planning elevations:
   a five-storey slab in light grey stucco over a darker grey ground floor, paired windows in regular bays, a navy blue bay
   in the middle of the long face with the red name at its top, a taller navy stair tower at the east end, a porte-cochere
   with a navy fascia and wood-look panels at the east end, a lower wing at the west end), _photos/2055/gallery-1.png (the
   brand mark only). */
VDMModels.define('2055', {
  name: 'Hampton Inn Northwest Las Vegas',
  archetype: 'mid-rise hotel',
  status: 'Planned',
  clear: 60,
  rot: 0,
  offset: [-12, 10],
  note: 'Modelled from the planning elevations: one slab about 84 x 19 m, five storeys (a 4.5 m ground floor and four of ' +
    '3.1 m, about 17.5 m to the roof), light grey stucco over a dark grey ground floor, a navy bay with the red name on the ' +
    'long south face, a navy stair tower to about 21 m at the east end, the porte-cochere on the east end, a low west wing. ' +
    'Research (notes-I.md) found only that the city planning commission approved a limited-frills Hampton Inn near Oso ' +
    'Blanca Road and Durango Drive next to an existing self-storage building; no room count was found. Placed in the ' +
    'wedge between Durango Drive, the U.S. 95 ramp and the self-storage building, long side east to west, south face ' +
    'toward the storage building (assumed); sizes assumed from the drawing. Planned: dashed outline.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#f4f2ee', material: { stone: '#d9d7d2', light: '#fff2e2', podium: '#5e5e60' } });
    var PI = Math.PI, OX = 0, OY = 0, H0 = 4.5, top = 17.5, navy = '#24395a';
    var slab = K.rect(0 + OX, 0 + OY, 84, 19, 0);
    R.tower(slab, top, { facade: 'stone', lit: .42, crown: 0, parapet: 1.2, plant: .5, wash: .8, fb: 0 });
    // the dark grey ground floor
    R.walls(K.offset(slab, -.08), 0, H0, R.facade('plain', { H: H0, albedo: '#4c4c4e', color: '#ffe2c4' }), 0);
    R.walls(K.offset(slab, -.18), H0 - .25, H0 + .1, R.L.concrete(.05, '#8a8a88'), H0 - .25);
    // the navy bay in the middle of the south face, with the name
    var Lnavy = R.facade('stone', { H: top + 2 - H0, lit: .45, albedo: navy, wash: .55, light: '#dfe8ff' });
    R.box(5 + OX, -9.9 + OY, H0, 7.5, 1.2, top + 2 - H0, 0, Lnavy, R.L.concrete(.03, '#2a3240'));
    R.sign(5 + OX, -10.55 + OY, top - 1.4, 6.6, 1.5, 0, { name: 'Hampton Inn', color: '#e8281e', style: 'letters', mixed: true });
    R.box(5 + OX, 9.9 + OY, H0, 7.5, 1.2, top + 2 - H0, 0, Lnavy, R.L.concrete(.03, '#2a3240'));
    // the navy stair tower at the east end, and a grey one at the west end
    R.box(43.5 + OX, 2 + OY, 0, 5, 9, top + 3.6, 0, R.facade('stone', { H: top + 3.6, lit: 'blank', albedo: navy, wash: .5 }), R.L.roof(.3));
    R.box(-43 + OX, -2 + OY, 0, 4, 8, top + 1.6, 0, R.facade('stone', { H: top + 1.6, lit: 'blank', albedo: '#c8c6c0', wash: .6 }), R.L.roof(.3));
    // the porte-cochere at the east end: navy fascia, wood-look columns
    R.canopy(K.rect(54 + OX, -4 + OY, 12, 14, 0), 5.0, 6.2, { color: '#9ab4ff', fascia: .5, soffit: .8, top: '#4a4844' });
    R.walls(K.offset(K.rect(54 + OX, -4 + OY, 12, 14, 0), -.1), 5.2, 6.2, R.L.paint(navy, .08), 5.2);
    [[48.6, -10.4], [48.6, 2.4]].forEach(function (q) { R.box(q[0] + OX, q[1] + OY, 0, 1.2, 1.2, 5, 0, R.L.paint('#9a6a3c', .1), R.L.paint('#9a6a3c', .1)); });
    R.box(42.4 + OX, -6 + OY, 0, .6, 5, 4.5, 0, R.L.paint('#9a6a3c', .12), R.L.paint('#9a6a3c', .12));   // wood-look panel by the doors
    R.sign(42.75 + OX, -6 + OY, 3.2, 4, 1, PI / 2, { name: 'Hampton Inn', color: '#e8281e', style: 'letters', mixed: true });
    // the low wing to the west
    R.tower(K.rect(-50 + OX, -2 + OY, 16, 14, 0), 4.6, { facade: 'stone', lit: .5, albedo: '#cfcdc8', crown: 0, parapet: .8, plant: .6, wash: .6, fb: 0 });

    /* ---- parking south and north, desert planting (the streets are the map's own) ---- */
    R.parkingLot(K.rect(-4 + OX, -24 + OY, 104, 20, 0), { lamp: 26, trees: 16 });
    R.parkingLot(K.rect(-22 + OX, 26 + OY, 64, 18, 0), { lamp: 26, trees: 16 });
    R.cap(K.rect(56 + OX, -2 + OY, 22, 40, 0), [], .1, R.L.concrete(.02, '#8a857c'));
    R.trees([[-30, -12], [-12, -12], [20, -12], [32, -12], [-30, 12], [30, 12]].map(function (q) { return [q[0] + OX, q[1] + OY]; }), 'tree', { h: 5, color: '#5a6a3a' });
    R.trees([[64, -22], [64, 16], [-60, -22], [-60, 20]].map(function (q) { return [q[0] + OX, q[1] + OY]; }), 'palm', { h: 9 });
    R.site(K.orient([[-64, -36], [70, -36], [70, 22], [30, 40], [-60, 40]].map(function (q) { return [q[0] + OX, q[1] + OY]; }), true), { feather: 14 });
    return R.finish();
  }
});
