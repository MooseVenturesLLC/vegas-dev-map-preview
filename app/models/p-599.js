/* Water Pipeline to Apex Industrial Park (id 599), Non-Tourism, Under Construction. Picture: _photos/599/hero.jpg is a
   marked-up satellite map of the Apex area (I-15 running north-east past the motor speedway to the Apex interchange, the
   Union Pacific line beside it, a 351 acre parcel outlined in red by the interchange); it shows no structure. */
VDMModels.define('599', {
  name: 'Water Pipeline to Apex Industrial Park',
  archetype: 'infrastructure (pipeline works)',
  status: 'Under Construction',
  clear: 45,
  rot: 0,
  note: 'Research (notes-D.md): the Southern Nevada Water Authority board approved construction contracts totaling $227 ' +
    'million in May 2025 for the Garnet Valley water and wastewater systems serving the Apex industrial area (water ' +
    'transmission, sewer pipeline, wastewater works; 20 million gallons a day when complete); an earlier phase was a 12 ' +
    'mile line from North Hollywood Boulevard near I-15 to the southern part of Apex. The exact route of the 2025 work ' +
    'was not found. A pipeline is underground, so the model is the visible work at the map point: an open trench beside ' +
    'I-15 on its north-east side (placed from the street data clear of the interchange ramps), a spoil bank, large ' +
    'steel pipe sections lowered in and strung out, excavators, a loader and roller, a fenced lay-down yard with stacked ' +
    'pipe and lit site trailers, mast lights. Assumed: pipe about 1.5 m across in 12 m sections, 260 m of line shown, ' +
    'the yard about 70 x 44 m. Nothing stays above ground, so clear is small.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#eef0ff', material: 'stucco' });
    var PI = Math.PI, a = 135 * PI / 180, c = Math.cos(a), s = Math.sin(a), O = [-20, 170];   // the line runs north-west, beside I-15
    var P = function (u, v) { return [O[0] + u * c - v * s, O[1] + u * s + v * c]; };
    var Lpipe = R.L.paint('#3a3632', .02);
    function pipe(A, B, r, z) {
      var dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
      R.pipe([A[0], A[1], z + r], [B[0], B[1], z + r], r, Lpipe, { seg: 12, caps: true });
    }

    /* ---- the trench and the spoil bank, the haul road beside it ---- */
    var line = [P(-130, 0), P(130, 0)];
    R.ribbon(line, 4.2, .03, R.L.paint('#16120e', .01));
    R.ribbon([P(-130, -3.2), P(130, -3.2)], 1.6, .05, R.L.concrete(.02, '#8a7458'));
    
    // the spoil bank: a long low ridge of dug earth on the north-west side
    R.surface(function (ss, t) { var u = -125 + 250 * ss, v = 4 + 7 * t, p = P(u, v); return [p[0], p[1], 2.2 * Math.sin(PI * t) * (.8 + .2 * Math.sin(u * .07))]; }, 30, 4, R.L.concrete(.02, '#a08460'), { from: [P(0, 7.5)[0], P(0, 7.5)[1], -5] });
    R.road([P(-135, -9), P(135, -9)], 7, { lanes: 0, kerb: false, light: '#ffd2a0' });

    /* ---- pipe: lowered sections in the trench to the south-west, strung sections along the edge ahead ---- */
    for (var u = -125; u < -20; u += 12.2) pipe(P(u, 0), P(u + 12, 0), .75, -.6);
    for (u = 0; u < 120; u += 15) pipe(P(u, -4.6), P(u + 12, -4.6), .75, .15);

    /* ---- machines on the line, work lights ---- */
    R.machine('excavator', P(-34, 6)[0], P(-34, 6)[1], a - PI / 2);
    R.machine('excavator', P(-8, 6.5)[0], P(-8, 6.5)[1], a - PI / 2 + .3);
    R.machine('loader', P(-60, -9)[0], P(-60, -9)[1], a);
    R.machine('truck', P(30, -9)[0], P(30, -9)[1], a + PI);
    R.machine('roller', P(-110, -6)[0], P(-110, -6)[1], a);
    [[-40, -14], [-90, 12], [10, -14]].forEach(function (q) { var p = P(q[0], q[1]); R.floodlight(p[0], p[1], { h: 10, aim: a + (q[1] > 0 ? -PI / 2 : PI / 2), k: .14 }); });

    /* ---- the lay-down yard: fence, stacked pipe, site office trailers, parked trucks ---- */
    var yc = P(40, -48), yard = K.rect(yc[0], yc[1], 70, 44, a);
    R.pad(yard, { color: '#8a7c66', feather: 4 });
    R.hoarding(yard, { h: 2.0, spacing: 14, color: '#3a3f46' });
    for (var row = 0; row < 3; row++) for (var k = 0; k < 4 - row; k++) { var v = -14 + k * 1.6 + row * .8, A = P(18 + 0, v - 48), B = P(18 + 12, v - 48);
      pipe([A[0], A[1]], [B[0], B[1]], .75, row * 1.35); }
    for (row = 0; row < 2; row++) for (k = 0; k < 3 - row; k++) { var v2 = 2 + k * 1.6 + row * .8, A2 = P(16, v2 - 48), B2 = P(28, v2 - 48);
      pipe([A2[0], A2[1]], [B2[0], B2[1]], .75, row * 1.35); }
    var Lwin = R.L.light('#ffe2b8', .7);
    [[54, -40], [54, -52], [64, -46]].forEach(function (q, i) { var p = P(q[0], q[1]);
      R.box(p[0], p[1], .6, 12, 3.6, 3.0, a + (i === 2 ? PI / 2 : 0), R.L.paint('#d8d6d0', .05), R.L.paint('#9a9890', .03));
      R.box(p[0] - s * 1.82, p[1] + c * 1.82, 1.8, 6, .05, 1.0, a, Lwin); R.glow(p[0] - s * 4, p[1] + c * 4, .1, 4, 3, a, '#ffd9a8', .08); });
    R.machine('truck', P(40, -31)[0], P(40, -31)[1], a); R.machine('truck', P(40, -66)[0], P(40, -66)[1], a + PI);
    [[8, -28], [72, -68]].forEach(function (q) { var p = P(q[0], q[1]); R.floodlight(p[0], p[1], { h: 12, aim: a + PI * .6, k: .14 }); });

    R.site(K.rect(P(0, -24)[0], P(0, -24)[1], 290, 80, a), { feather: 14, padColor: '#6a5a46', padAlpha: .6 });
    return R.finish();
  }
});
