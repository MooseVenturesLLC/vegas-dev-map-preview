/* Widening of the 215 Project (id 1994), Transportation: the FINISHED DESIGN at Green Valley Parkway. Pictures (the project's own
   site, henderson215.com, read 2026-12-22, saved in _photos/1994/henderson215-*.jpg): the city's plan of the new diverging diamond
   ("Illustration of a diverging diamond interchange"), the 215 cross-section ("I-215 will be five or six lanes depending on
   location": per direction a 12 ft shoulder, an auxiliary lane, four 12 ft lanes and a 13.5 ft shoulder, 97 ft), and three
   renderings and an elevation of the pedestrian bridge over Green Valley Parkway at Village Walk Drive ("Subject to Change").
   The map's diagram (_photos/1994/gallery-1-v.jpg, credited "Source: Henderson") shows the same diamond. Ground: the AWS terrain
   tiles the map draws (z13) less its valley floor, on a 20 m grid (TG, decimetres relative to the map point), so the model stands
   on the same ground as the city's roads. The whole interchange is drawn by the model over its own ground (the map's road layer
   cannot leave freeway ramps out under a model, and its data still shows the old raised ramps here): OLDR lists those raised
   roads as the map draws them (OpenFreeMap z14 tile 14/2954/6432, read 2026-12-22, with the road layer's own rule: decks 8 m,
   their approaches down to the ground over half their length, at most 90 m), so the model's graded ground and decks cover them
   exactly where they are and nowhere else. */
VDMModels.define('1994', {
  name: 'Widening of the 215 Project',
  archetype: 'transport (freeway widening and interchange)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  drape: false,          // the model follows the ground itself (TG)
  note: 'The finished design at Green Valley Parkway, from the project\'s own pages (henderson215.com, read 2026-12-22): the 215 ' +
    'widened by "adding two lanes in each direction between Pecos Rd. and Stephanie St." to "five or six lanes depending on ' +
    'the location" (each direction 97 ft: shoulders, an auxiliary lane and four lanes, as its cross-section); the "conversion ' +
    'of the Green Valley Pkwy bridge over I-215 into a diverging diamond interchange" laid out as the city\'s plan: the two ' +
    'directions cross at signals either side of the bridge, with a light concrete island between them, and each quarter has ' +
    'a pair of two-lane ramps, one into the middle (onto the bridge ends), one outside; and "a new pedestrian bridge ... over ' +
    'Green Valley Pkwy. at Village Walk Dr." as its renderings and elevation (subject to change): rose perforated mesh sides ' +
    'with a mountain line, a cream arched chord, two stucco towers with a taupe band, cream cornices and tall windows, stairs ' +
    'and ramps, palms along the parkway. The north-west pair of ramps is read from an enlargement of the same plan. Assumed: deck ' +
    'heights (9.5 m), the parkway\'s and the ramps\' grades (at most about 8 per cent), the ramps\' line where they leave the plan ' +
    '(along the 215) and where they run on into the roadway they join, the bridge deck widened at its four corners where the ' +
    'ramps come onto it, plain concrete abutment walls and 2:1 graded slopes (the plan shows graded rock fill in the quarters ' +
    'but no walls), the bridge span (about 43 m between the towers) and its 6.8 m deck, lights, the island and landscape tones.',
  build: function (K, info) {
    K.noCrane = K.noCrane || {}; K.noCrane['1994'] = true;   // road works: no tower crane (design first)
    var R = K.begin(info, { color: '#f2f4ff', material: 'precast' });
    var TG = { x0: -360, y0: -340, s: 20, nx: 37, ny: 35, g: [26,25,24,22,19,16,14,15,15,15,15,14,12,10,9,8,7,4,-1,-6,-15,-28,-30,-21,-1,17,26,27,26,25,24,23,22,21,21,19,17,26,25,23,21,19,16,14,14,14,14,13,12,11,10,8,7,5,2,-3,-8,-14,-20,-24,-23,-7,13,22,25,25,24,23,23,22,22,21,20,18,27,25,23,21,19,16,14,13,12,12,12,11,11,10,8,7,4,0,-5,-9,-14,-17,-19,-17,-3,13,21,22,23,22,22,22,22,22,21,21,19,27,25,22,19,17,15,14,12,11,10,10,10,9,9,8,6,4,0,-5,-11,-15,-16,-14,-10,4,15,20,21,20,21,21,21,21,21,22,21,20,24,23,21,18,16,14,12,11,10,8,8,7,7,7,7,7,5,3,-2,-8,-14,-12,-8,0,11,17,20,20,19,18,19,20,21,21,21,21,20,21,21,19,17,15,12,10,9,7,6,6,6,6,6,7,8,8,6,2,-4,-9,-7,0,9,16,20,21,20,19,17,17,20,21,21,21,20,19,19,18,17,15,13,11,8,6,5,4,4,3,4,5,6,8,9,8,6,0,-5,1,8,14,19,22,21,19,18,16,16,18,20,20,19,18,17,15,14,13,13,12,10,6,3,2,3,3,1,2,4,5,7,9,10,9,2,-5,2,11,17,21,23,21,19,17,16,15,16,18,18,17,16,15,11,10,11,12,13,11,7,2,1,2,2,1,2,4,4,6,8,9,9,0,-16,-15,5,20,23,24,21,19,17,16,15,15,16,16,15,14,13,6,7,10,12,14,12,8,4,1,2,2,1,1,3,3,4,6,6,3,-9,-31,-39,-14,17,24,23,21,18,17,15,14,14,14,13,13,12,11,8,7,9,12,14,13,9,5,3,2,2,1,1,2,2,2,2,-1,-6,-17,-30,-38,-24,6,18,20,19,17,16,14,13,13,12,11,10,10,9,15,13,11,12,15,14,11,8,5,3,2,2,2,2,1,-1,-3,-6,-12,-19,-27,-31,-22,-1,11,16,17,16,15,13,12,11,11,10,9,8,8,16,16,13,13,14,14,12,9,7,5,4,2,2,1,-1,-4,-6,-9,-13,-18,-24,-25,-16,-1,7,12,13,14,13,12,11,10,9,9,8,6,6,16,15,14,13,13,12,11,9,7,6,4,3,2,0,-3,-6,-10,-12,-13,-16,-21,-19,-10,0,5,9,11,12,12,12,10,8,7,8,7,5,5,15,15,14,13,12,12,11,9,7,6,4,3,1,0,-2,-5,-11,-15,-14,-14,-16,-13,-5,0,4,7,10,12,12,11,10,8,6,7,7,6,5,15,14,13,13,12,11,10,9,7,5,3,2,1,0,-3,-5,-8,-12,-12,-11,-11,-8,-4,-1,2,5,9,12,12,10,9,8,6,5,6,6,5,14,13,13,12,11,10,9,8,6,5,3,2,2,1,-4,-7,-5,-5,-6,-6,-5,-3,-2,0,2,5,9,11,12,11,8,7,6,5,4,4,4,14,13,12,11,10,9,9,8,6,4,1,0,1,3,0,-6,-4,1,0,-1,1,3,4,6,7,8,8,10,12,11,8,6,6,5,4,4,4,13,13,11,10,10,9,8,8,7,5,0,-1,0,4,5,-1,-5,0,-1,-4,1,8,11,13,14,13,9,9,9,9,7,6,5,4,3,3,3,13,12,11,10,9,7,6,6,8,8,4,0,0,4,5,-3,-19,-22,-18,-13,-2,11,14,15,17,15,10,8,7,6,4,4,2,2,2,2,2,12,12,12,11,9,7,6,6,8,11,9,3,0,1,-2,-13,-34,-42,-37,-24,-5,6,10,13,14,13,10,8,6,4,3,2,0,0,0,0,1,12,13,13,12,9,7,6,6,8,11,10,5,0,-3,-10,-21,-34,-41,-38,-24,-10,0,6,10,11,11,10,7,5,3,1,0,-1,-1,-1,-1,0,12,13,14,13,11,8,7,8,9,10,9,6,1,-5,-14,-24,-32,-35,-31,-21,-13,-5,2,6,8,8,8,6,5,3,0,-1,-2,-2,-3,-3,-1,12,13,14,14,12,10,9,9,9,9,8,5,1,-6,-14,-24,-31,-31,-27,-20,-15,-7,0,4,6,7,7,6,4,3,0,-2,-3,-3,-2,-2,-1,12,13,13,13,12,12,11,10,9,9,8,5,2,-4,-11,-19,-25,-26,-25,-22,-16,-7,-1,3,6,6,7,7,5,3,1,-1,-2,-2,-1,-1,0,12,13,13,12,12,12,12,11,9,9,8,6,4,0,-5,-11,-17,-20,-21,-19,-14,-6,0,3,5,6,7,7,7,4,2,0,0,-1,0,1,2,13,14,13,13,13,12,13,12,11,11,10,8,7,5,2,-1,-6,-12,-14,-14,-11,-4,1,4,5,6,7,8,8,6,4,3,2,1,2,2,3,14,14,14,14,13,13,13,13,12,11,11,9,9,9,7,4,2,-2,-6,-9,-7,-2,2,4,5,6,7,8,8,7,6,5,4,3,3,4,4,14,14,14,14,13,14,14,13,13,12,12,10,10,9,8,7,6,3,0,-4,-4,0,2,3,4,5,6,7,8,8,7,6,5,5,5,6,6,14,14,14,14,14,14,14,13,13,13,12,11,11,10,8,8,9,7,3,0,-2,0,0,1,3,4,5,6,7,8,8,7,6,7,8,7,7,13,13,14,15,15,15,14,14,14,13,13,12,12,11,9,8,10,9,5,0,-2,-3,-4,-4,-2,0,2,4,6,7,8,8,8,9,9,9,9,11,13,15,16,16,15,14,14,13,13,13,12,13,12,10,9,9,9,5,-1,-5,-9,-12,-12,-10,-6,-2,2,5,7,9,9,10,10,10,9,9,10,13,16,17,17,16,15,13,13,14,15,13,14,13,11,9,8,7,3,-2,-8,-15,-22,-24,-18,-11,-4,2,6,9,10,10,11,11,10,10,10,10,15,17,17,18,18,17,14,15,15,18,16,14,13,11,9,8,6,2,-3,-9,-17,-25,-27,-20,-11,-3,3,8,10,10,11,12,11,11,11,11,12,17,18,17,18,19,18,17,16,16,17,16,14,13,11,9,8,6,1,-4,-9,-14,-20,-22,-17,-8,0,5,9,11,12,13,13,12,12,11,11] };
    /* the city's raised roads inside the site, as the map's road layer draws them: [half width, x, y, height, x, y, height, ...] */
    var OLDR = [[3.5, 37.2, 62.2, 0, 34.1, 60, 0.35, 31.1, 57.7, 1.23, 28, 55.5, 2.11, 24.9, 53.3, 3, 22.6, 51.1, 3.74, 20.4, 48.8, 4.47, 18.1, 46.6, 5.21, 15.7, 43.4, 6.14, 13.3, 40.2, 7.07, 10.9, 37, 8],
      [3.5, -57.7, -63.8, 0.01, -54.2, -62.8, 0.59, -50.8, -61.8, 1.16, -47.8, -60.2, 1.72, -44.7, -58.6, 2.27, -41.7, -57, 2.82, -39.1, -54.6, 3.4, -36.4, -52.1, 3.98, -33.8, -49.7, 4.56, -31.1, -47.3, 5.13, -28.9, -44.5, 5.71, -26.7, -41.7, 6.28, -24.4, -39, 6.85, -22.2, -36.2, 7.43, -20, -33.4, 8],
      [3.5, -37.3, 27.3, 8, -40.3, 28.6, 6.99, -43.3, 30, 5.98, -46.4, 31.3, 4.97, -49.4, 32.6, 3.96, -53.2, 33.5, 2.75, -57.1, 34.3, 1.55, -60.9, 35.1, 0.34, -64.8, 36, 0],
      [3.5, 28.2, -24.2, 8, 31.7, -25.5, 6.71, 35.2, -26.9, 5.42, 38.6, -28.2, 4.12, 42.1, -29.6, 2.83, 45.6, -30.9, 1.54, 49.5, -31, 0.18, 53.5, -31.2, 0],
      [8.65, -4.5, -32.4, 8, -3.5, -36.1, 7.27, -2.4, -39.9, 6.55, -1.4, -43.6, 5.82, -0.4, -47.4, 5.09, 0.6, -51.1, 4.36, 1.7, -54.8, 3.64, 2.7, -58.6, 2.91, 3.7, -62.3, 2.18, 4.7, -66.1, 1.45, 5.8, -69.8, 0.73, 6.8, -73.6, 0],
      [8.65, -6, 38.4, 8, -7, 42.2, 7.65, -7.9, 46.1, 7.3, -8.9, 49.9, 6.95, -9.9, 53.7, 6.6, -10.8, 57.6, 6.24, -11.8, 61.4, 5.89, -12.8, 65.2, 5.54, -13.7, 69, 5.19, -14.7, 72.9, 4.84, -15.7, 76.7, 4.49, -16.6, 80.5, 4.14, -17.6, 84.4, 3.79, -18.5, 88.2, 3.44, -19.5, 92, 3.08, -20.5, 95.9, 2.73, -21.4, 99.7, 2.38, -22.4, 103.5, 2.03, -23.4, 107.3, 1.68, -24.3, 111.2, 1.33, -25.3, 115, 0.98, -26.3, 118.8, 0.63, -27.2, 122.7, 0.28, -28.2, 126.5, 0],
      [8.65, 23.2, -66.3, 0, 22.1, -62.7, 0.8, 20.9, -59, 1.6, 19.8, -55.3, 2.4, 18.7, -51.6, 3.2, 17.5, -47.9, 4, 16.4, -44.2, 4.8, 15.3, -40.6, 5.6, 14.2, -36.9, 6.4, 13, -33.2, 7.2, 11.9, -29.5, 8],
      [8.65, -35.6, 79.1, 0, -34.5, 75.3, 0.67, -33.4, 71.6, 1.33, -32.3, 67.8, 2, -31.2, 64.1, 2.67, -30.1, 60.3, 3.33, -29, 56.6, 4, -27.9, 52.8, 4.67, -26.8, 49.1, 5.33, -25.7, 45.3, 6, -24.6, 41.6, 6.67, -23.5, 37.8, 7.33, -22.4, 34.1, 8],
      [3.5, 11.9, -29.5, 8, 9.5, -26.5, 8, 7.1, -23.6, 8, 4.7, -20.6, 8, 2.2, -17.6, 8, -0.2, -14.7, 8, -2.6, -11.7, 8],
      [3.5, -22.4, 34.1, 8, -20.4, 31.2, 8, -18.4, 28.3, 8, -16.4, 25.4, 8, -14.4, 22.5, 8, -12.4, 19.6, 8, -10.4, 16.7, 8, -8.4, 13.8, 8],
      [3.5, 10.9, 37, 8, 9.1, 33.5, 8, 7.4, 29.9, 8, 5.6, 26.4, 8, 4.5, 22.6, 8, 3.4, 18.9, 8, 2.3, 15.2, 8, 1.2, 11.4, 8],
      [3.5, -20, -33.4, 8, -18.7, -30.3, 8, -17.5, -27.2, 8, -16.2, -24.1, 8, -15, -21, 8, -13.7, -17.9, 8, -12.9, -14.4, 8, -12.1, -10.9, 8, -11.3, -7.4, 8],
      [3.5, -11.3, -7.4, 8, -11, -4.7, 8, -10.6, -1.9, 8, -10.3, 0.8, 8],
      [3.5, -15.6, 9, 8, -18.5, 11.7, 8, -21.4, 14.4, 8, -24.3, 17.1, 8, -27.2, 19.8, 8, -30.1, 22.5, 8, -32.5, 24.1, 8, -34.9, 25.7, 8, -37.3, 27.3, 8],
      [3.5, -2.6, -11.7, 8, -2.9, -15.1, 8, -3.2, -18.6, 8, -3.5, -22, 8, -3.9, -25.5, 8, -4.2, -28.9, 8, -4.5, -32.4, 8],
      [3.5, -2.6, -11.7, 8, -4.5, -8.6, 8, -6.5, -5.4, 8, -8.4, -2.3, 8, -10.3, 0.8, 8],
      [3.5, -0.7, 3.7, 8, -1.2, -0.1, 8, -1.6, -4, 8, -2.1, -7.8, 8, -2.6, -11.7, 8],
      [3.5, -0.7, 3.7, 8, 1.1, 1.5, 8, 2.8, -0.8, 8, 4.6, -3, 8],
      [3.5, 1.2, 11.4, 8, 0.2, 7.6, 8, -0.7, 3.7, 8],
      [3.5, 4.6, -3, 8, 7, -5.7, 8, 9.4, -8.3, 8, 11.9, -10.9, 8, 14.3, -13.6, 8, 17.1, -15.7, 8, 19.9, -17.8, 8, 22.6, -20, 8, 25.4, -22.1, 8, 28.2, -24.2, 8],
      [3.5, -8.4, 13.8, 8, -6.5, 11.3, 8, -4.6, 8.8, 8, -2.6, 6.2, 8, -0.7, 3.7, 8],
      [3.5, -8.4, 13.8, 8, -8.1, 17.3, 8, -7.7, 20.8, 8, -7.4, 24.3, 8, -7, 27.9, 8, -6.7, 31.4, 8, -6.3, 34.9, 8, -6, 38.4, 8],
      [3.5, -10.3, 0.8, 8, -9.8, 4, 8, -9.4, 7.3, 8, -8.9, 10.6, 8, -8.4, 13.8, 8],
      [3.5, -10.3, 0.8, 8, -12.1, 3.5, 8, -13.8, 6.3, 8, -15.6, 9, 8],
      [8.65, 11.9, -29.5, 8, 10.9, -25.7, 8, 9.8, -21.9, 8, 8.8, -18.1, 8, 7.7, -14.4, 8, 6.7, -10.6, 8, 5.6, -6.8, 8, 4.6, -3, 8],
      [8.65, -22.4, 34.1, 8, -21.4, 30.5, 8, -20.5, 26.9, 8, -19.5, 23.3, 8, -18.5, 19.8, 8, -17.5, 16.2, 8, -16.6, 12.6, 8, -15.6, 9, 8],
      [8.65, -11.3, -7.4, 8, -10.3, -11, 8, -9.4, -14.5, 8, -8.4, -18.1, 8, -7.4, -21.7, 8, -6.4, -25.3, 8, -5.5, -28.8, 8, -4.5, -32.4, 8],
      [8.65, -15.6, 9, 8, -14.8, 6.3, 8, -14, 3.5, 8, -13.2, 0.8, 8],
      [8.65, 1.2, 11.4, 8, 0.2, 15.3, 8, -0.9, 19.1, 8, -1.9, 23, 8, -2.9, 26.8, 8, -3.9, 30.7, 8, -5, 34.5, 8, -6, 38.4, 8],
      [8.65, 2.7, 4.2, 8, 2, 7.8, 8, 1.2, 11.4, 8],
      [8.65, 4.6, -3, 8, 3.6, 0.6, 8, 2.7, 4.2, 8],
      [8.65, -13.2, 0.8, 8, -12.6, -1.9, 8, -11.9, -4.7, 8, -11.3, -7.4, 8]];
    var PI = Math.PI;
    /* ---------------- looks (daylight albedos read from the rendering) ---------------- */
    /* the ground's tone: a warm grey decorative rock (GRAV) in the infields, brought to the dark grey of the paved lots round the
       site (LAND, read back by the scene probe beside it: albedo about .08) over the outer 14 m */
    var GRAV = [76, 72, 66], LAND = [58, 56, 56], OLD = [129, 128, 124];
    function hx(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
    function landT(x, y) { return sm((edgeDist(x, y) + 3 * Math.sin(x * .05) + 2 * Math.sin(y * .07 + 1) - 2) / 14); }
    // a tone given against the old grey (#81807c), moved onto the ground's own tone at (x, y), in steps so the looks stay few
    function shiftHex(old, x, y, q) { q = q || 4; var o = [1, 3, 5].map(function (i) { return parseInt(old.substr(i, 2), 16); }), t = x == null ? 1 : Math.round(landT(x, y) * q) / q;
      return hx([0, 1, 2].map(function (k) { return LAND[k] + (GRAV[k] - LAND[k]) * t + o[k] - OLD[k]; })); }
    var Lcon = R.L.concrete(.012, '#bdb8ae'), Lbar = R.L.concrete(.012, '#cdc8be'), Lsof = R.L.concrete(.005, '#8a857c'), Labut = R.L.concrete(.01, '#b3ada2');
    var Lpier = R.L.concrete(.008, '#a48a70'), Ledge = R.L.mat('#55534f', .002);
    var Lpole = R.L.paint('#b8bcc0', .01), Lamp = R.L.light('#ffe2b8', 2.2);
    var Lisl2 = R.L.concrete(.01, '#c4beb2'), Lmast = R.L.paint('#5a5c60', .03), Lhead = R.L.paint('#2a2a2c', .02);
    var Lmesh = R.L.mesh('#8c5f66', .45, .12), Lcream = R.L.paint('#e4dccb', .02), Ltruss2 = R.L.paint('#6e6a66', .02), Lstucco = R.L.mat('#d2cbbf', .004), Ltaupe = R.L.mat('#8a7e70', .004), Lwin = R.L.paint('#3c3a38', .01);

    /* ---------------- ground: the map's terrain on a 20 m grid ---------------- */
    function G(x, y) {
      var fx = (x - TG.x0) / TG.s, fy = (y - TG.y0) / TG.s;
      fx = Math.max(0, Math.min(TG.nx - 1.001, fx)); fy = Math.max(0, Math.min(TG.ny - 1.001, fy));
      var i = fx | 0, j = fy | 0, u = fx - i, t = fy - j, g = TG.g, n = TG.nx, k = j * n + i;
      return ((g[k] * (1 - u) + g[k + 1] * u) * (1 - t) + (g[k + n] * (1 - u) + g[k + n + 1] * u) * t) / 10;
    }

    /* ---------------- the site: the 215 corridor and the parkway to Village Walk Drive (laid out in the parkway frame, see below) ---------------- */
    var FPst = [[-90, -200], [85, -200], [85, -36], [135, -36], [165, -26], [250, -26], [250, -34], [292, -34], [292, 34], [250, 34], [250, 26], [165, 26], [135, 36], [85, 36],
      [85, 230], [-80, 230], [-80, 36], [-130, 36], [-160, 26], [-200, 26], [-200, -26], [-160, -26], [-130, -36], [-98, -36]];
    var FP = FPst.map(function (q) { return [-3 + q[0] * .257 + q[1] * .966, 3 - q[0] * .966 + q[1] * .257]; });
    function edgeDist(x, y) {
      var d = 1e9; for (var i = 0; i < FP.length; i++) { var a = FP[i], b = FP[(i + 1) % FP.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        var t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)), ex = a[0] + dx * t - x, ey = a[1] + dy * t - y; d = Math.min(d, Math.hypot(ex, ey)); }
      return K.inRing([x, y], FP) ? d : -d;
    }
    function sm(e) { e = Math.max(0, Math.min(1, e)); return e * e * (3 - 2 * e); }
    /* the gravel ground stands 0.9 m over the land inside (so the city's roads at grade and their traffic stay under it) and comes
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
    function nrm(P, i) { var a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }
    function side(P, d) { return P.map(function (p, i) { var n = nrm(P, i); return [p[0] + n[0] * d, p[1] + n[1] * d]; }); }
    function quad(a, b, c, d, L, o) { R.facePoly([a, b, c, d], L, o); }
    function clipCell(ring, x0, y0, x1, y1) {
      var poly = ring;
      [[1, 0, -x0], [-1, 0, x1], [0, 1, -y0], [0, -1, y1]].forEach(function (e) { if (!poly.length) return; var out = [];
        for (var i = 0; i < poly.length; i++) { var p = poly[i], q = poly[(i + 1) % poly.length], dp = e[0] * p[0] + e[1] * p[1] + e[2], dq = e[0] * q[0] + e[1] * q[1] + e[2];
          if (dp >= 0) out.push(p); if ((dp >= 0) !== (dq >= 0)) { var t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
        poly = out; });
      return poly;
    }
    function clipHalf(poly, nx, ny, c) {   // keep the part where nx * x + ny * y >= c
      var out = []; for (var i = 0; i < poly.length; i++) { var p = poly[i], q = poly[(i + 1) % poly.length], dp = nx * p[0] + ny * p[1] - c, dq = nx * q[0] + ny * q[1] - c;
        if (dp >= 0) out.push(p); if ((dp >= 0) !== (dq >= 0)) { var t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
      return out;
    }
    function tris(poly, whole) { return whole && poly.length === 4 ? [[poly[0], poly[1], poly[2]], [poly[0], poly[2], poly[3]]] : K.triangulate(K.orient(poly, true), []); }
    function fill(ring, cell, hf, L, fo) {   // a filled area on a grid, so it follows the land
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; ring.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      for (var y = y0; y < y1; y += cell) for (var x = x0; x < x1; x += cell) {
        var c = [[x, y], [x + cell, y], [x + cell, y + cell], [x, y + cell]], allIn = c.every(function (p) { return K.inRing(p, ring); }), cross = false;
        if (allIn) for (var i = 0; i < ring.length && !cross; i++) { var p = ring[i]; if (p[0] > x && p[0] < x + cell && p[1] > y && p[1] < y + cell) cross = true; }
        var poly = allIn && !cross ? c : clipCell(ring, x, y, x + cell, y + cell);
        if (poly.length < 3 || Math.abs(K.area(poly)) < .3) continue;
        tris(poly, allIn && !cross).forEach(function (t) { var Lt = typeof L === 'function' ? L((t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3) : L; R.facePoly(t.map(function (p) { return [p, hf(p[0], p[1])]; }), Lt, fo); });
      }
    }

    /* ================= frames ================= */
    // Green Valley Parkway frame: s along the parkway southward, t across it (east positive), origin where it crosses the 215's median
    var O = [-3, 3], D = [.257, -.966], N = [.966, .257];
    function M(s, t) { return [O[0] + s * D[0] + t * N[0], O[1] + s * D[1] + t * N[1]]; }
    function ML(list) { return list.map(function (q) { return M(q[0], q[1]); }); }
    function toST(p) { var dx = p[0] - O[0], dy = p[1] - O[1]; return [dx * D[0] + dy * D[1], dx * N[0] + dy * N[1]]; }
    /* the city's own plan of the new interchange (henderson215.com, "Illustration of a diverging diamond interchange"), read in its
       1882 px image: 0.345 m a pixel, the parkway at 17.6 degrees in the image, the middle of the island between the crossovers at
       (760, 610); a point of the plan in the parkway frame */
    var PA = 17.6 * PI / 180, PC = Math.cos(PA), PS = Math.sin(PA);
    function PL(px, py) { var dx = px - 760, dy = 610 - py; return [.345 * (dx * PC + dy * PS), .345 * (-dx * PS + dy * PC)]; }

    /* the 215: two carriageways of 97 ft (shoulder, auxiliary lane, four lanes, shoulder; henderson215.com), on the line midway between
       the two mapped carriageways; its frame: u along it eastward, v across it (north positive) */
    var EBL = [[-515, -108], [-264, -62], [172, 27], [488, 81]], WBL = [[-428, -73], [18, 18], [147, 44], [304, 70]];
    function yOn(L, x) { for (var i = 1; i < L.length; i++) { var a = L[i - 1], b = L[i]; if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
      var f = L[0], l = L[L.length - 1]; return Math.abs(x - f[0]) < Math.abs(x - l[0]) ? f[1] : l[1]; }
    var AX = []; for (var ax = -230; ax <= 255; ax += 15) AX.push([ax, (yOn(EBL, ax) + yOn(WBL, ax)) / 2]);
    var AXS = []; (function () { var acc = 0; for (var i = 0; i + 1 < AX.length; i++) { var a = AX[i], b = AX[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); AXS.push([a[0], a[1], dx / l, dy / l, l, acc]); acc += l; } })();
    function segAX(x, y) { var bd = 1e9, bi = 0; for (var i = 0; i < AXS.length; i++) { var q = AXS[i], px = x - q[0], py = y - q[1], t = px * q[2] + py * q[3];
      var tc = Math.max(i === 0 ? -1e9 : 0, Math.min(i === AXS.length - 1 ? 1e9 : q[4], t)), d = Math.hypot(px - q[2] * tc, py - q[3] * tc); if (d < bd) { bd = d; bi = i; } } return AXS[bi]; }
    function vOf(x, y) { var q = segAX(x, y); return -(x - q[0]) * q[3] + (y - q[1]) * q[2]; }
    var VC = 31.3;   // the corridor of the 215 (its lanes, shoulders and edge barriers): bridges over it, graded ground beside it

    /* ================= the parkway profile ================= */
    var HB = 9.5, WN = 9.5, WS = 12, WM = 13.8, SX = 57;   // deck height (over the city's 8 m bridge and its parapets); half-spacing north, south, between the crossovers
    function hG(s) { var a = Math.abs(s), f = (a - 36) / 156, e = .25, m = 1 / (1 - e); if (f <= 0) return HB; if (f >= 1) return 0;   // level over the bridge, then down at about 8 per cent, eased at both ends
      return HB * (1 - (f < e ? m * f * f / (2 * e) : f > 1 - e ? 1 - m * (1 - f) * (1 - f) / (2 * e) : m * (f - e / 2))); }
    // the southbound lanes' offset across the parkway: west of the middle outside the crossovers, east of it between them
    function tSB(s) { var we = s < 0 ? WN : WS; if (Math.abs(s) >= 2 * SX) return -we; var c = Math.cos(PI * s / (2 * SX)); return (we + (WM - we) * (1 + c) / 2) * c; }
    function gap(s) { return Math.abs(tSB(s)) - 6.25; }   // half the width between the two roadways (the island or the median)

    /* ================= roads: a register of every road surface (centre line, half width, height above the land) ================= */
    var RD = [];
    function addRoad(o) {   // o = {pts, w, h: function (p, s, i) -> height, lanes, lift, look, deck: (over the corridor), barrier}
      var P = dens(o.pts, o.step || 4), S = cum(P), H = P.map(function (p, i) { return o.h(p, S[i], i); }), i, j;
      if (o.merge) {   // where a ramp runs into a roadway it takes the roadway's height, easing to it at no more than 7 per cent
        var F = P.map(function (p) { var best = null; [RSB, RNB].forEach(function (rw) { for (var k = 0; k + 1 < rw.P.length; k++) { var q = segQ([rw.P[k][0], rw.P[k][1], rw.P[k + 1][0], rw.P[k + 1][1], rw.H[k], rw.H[k + 1]], p[0], p[1]);
          if (q[0] < rw.hw + o.w / 2 - 1.5 && (!best || q[0] < best[0])) best = q; } }); return best ? best[1] : null; });
        var H0 = H.slice(); for (i = 0; i < P.length; i++) { if (F[i] != null) { H[i] = F[i]; continue; } var lo = -1e9, hi = 1e9;
          for (j = 0; j < P.length; j++) if (F[j] != null) { var dS = Math.abs(S[i] - S[j]) * .07; lo = Math.max(lo, F[j] - dS); hi = Math.min(hi, F[j] + dS); }
          H[i] = Math.max(lo, Math.min(hi, H0[i])); }
      }
      if (o.w < 20) {   // where the road passes over one of the city's old raised roads it stays above it (and its parapet), easing in at 7 per cent
        var need = P.map(function (p) { var m = -1e9; OLDR.forEach(function (w) { for (var k = 1; k + 3 < w.length; k += 3) { var dx = w[k + 3] - w[k], dy = w[k + 4] - w[k + 1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - w[k]) * dx + (p[1] - w[k + 1]) * dy) / l2));
          if (Math.hypot(w[k] + dx * t - p[0], w[k + 1] + dy * t - p[1]) < o.w / 2 + w[0] + 1.2) { var h = w[k + 2] + (w[k + 5] - w[k + 2]) * t; if (h > .3) m = Math.max(m, h + (h > 2.3 ? 1.1 : .35) - .1 - (o.lift || .1)); } } }); return m; });
        for (i = 0; i < P.length; i++) for (j = 0; j < P.length; j++) if (need[j] > -1e8) H[i] = Math.max(H[i], need[j] - .07 * Math.abs(S[i] - S[j]));
      }
      var rd = { P: P, S: S, H: H, hw: o.w / 2, lanes: o.lanes, lift: o.lift || .1, look: o.look, rail: o.rail !== false, id: RD.length };
      RD.push(rd); return rd;
    }
    /* a bucket grid of segments (ours and the city's old ones) for the ground's queries */
    var BK = {}, BS = 20;
    function addSeg(rec, reach) { var x0 = Math.floor((Math.min(rec[0], rec[2]) - reach) / BS), x1 = Math.floor((Math.max(rec[0], rec[2]) + reach) / BS), y0 = Math.floor((Math.min(rec[1], rec[3]) - reach) / BS), y1 = Math.floor((Math.max(rec[1], rec[3]) + reach) / BS);
      for (var i = x0; i <= x1; i++) for (var j = y0; j <= y1; j++) { var k = i + ',' + j; (BK[k] = BK[k] || []).push(rec); } }
    function segQ(rec, x, y) { var dx = rec[2] - rec[0], dy = rec[3] - rec[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - rec[0]) * dx + (y - rec[1]) * dy) / l2));
      return [Math.hypot(rec[0] + dx * t - x, rec[1] + dy * t - y), rec[4] + (rec[5] - rec[4]) * t]; }

    /* ================= the 215 ================= */
    var R215 = [];
    R215.push(addRoad({ pts: side(dens(AX, 6), 15.6).reverse(), w: 29.6, lanes: 7, h: function (p) { return base(p[0], p[1]); }, rail: false }));   // westbound, north of the median
    R215.push(addRoad({ pts: side(dens(AX, 6), -15.6), w: 29.6, lanes: 7, h: function (p) { return base(p[0], p[1]); }, rail: false }));          // eastbound

    /* ================= Green Valley Parkway as a diverging diamond ================= */
    var SS = []; for (var s = -200; s <= 292; s += 4) SS.push(s);
    var SBp = SS.map(function (s) { return M(s, tSB(s)); }), NBp = SS.map(function (s) { return M(s, -tSB(s)); }).reverse();
    var hPk = function (p) { return Math.max(hG(toST(p)[0]), base(p[0], p[1])); };
    var RSB = addRoad({ pts: SBp, w: 12.5, lanes: 3, h: hPk, lift: .1, step: 4 });
    var RNB = addRoad({ pts: NBp, w: 12.5, lanes: 3, h: hPk, lift: .16, step: 4 });

    /* ================= the eight ramps, as the plan draws them: each quarter a pair, one onto the bridge end, one outside ================= */
    var RAMPS = [
      { band: [[542, 320], [548, 420], [552, 480]], a: [[552, 480], [535, 540], [508, 590], [465, 625]], b: [[552, 480], [570, 540], [602, 575], [660, 590]], out: 1 },   // north-east
      { band: [[847, 245], [852, 360], [857, 430]], a: [[857, 430], [840, 490], [808, 530], [755, 550]], b: [[857, 430], [883, 470], [935, 490], [1020, 490]], out: 1 },   // south-east
      { band: [[987, 800], [987, 690], [977, 640]], a: [[977, 640], [950, 650], [902, 658], [855, 655]], b: [[977, 640], [1003, 625], [1055, 612], [1130, 608]], out: -1 },   // south-west
      /* north-west, read again from an enlargement of the same plan (in the parkway frame, the bridge end first): two ramps side by side
         beside the 215, the inner one curving onto the bridge end, the outer one onto the parkway north of the crossover */
      { own: true, a: [[-87.9, -19.5], [-80, -22], [-73.8, -28.2], [-71, -45], [-69.4, -67.5], [-72.5, -85], [-77.6, -100]],
        b: [[-24, -17.2], [-33, -18.5], [-39.5, -23], [-42, -34], [-46, -50], [-50.8, -66.4], [-55, -85], [-60.3, -105.5]], out: -1 } ];
    var FWD = [.059, .998];   // the 215's direction in the parkway frame
    var RRAMP = [];
    // where the plan's line stops short of the roadway it joins, carry it on into that roadway's outer lane (so no ramp ends in the air)
    function join(pts) { pts.n0 = 0; var e = pts[0], ts = tSB(e[0]), tw = Math.abs(e[1] - ts) < Math.abs(e[1] + ts) ? ts : -ts, out = Math.abs(e[1] - tw) - 6.25 + 4.3;
      if (out > 2.5) { var ds = e[0] - pts[1][0], sg = ds > 0 ? 1 : -1, s1 = e[0] + sg * Math.max(12, 2.2 * out), t1 = tSB(s1) * (tw === ts ? 1 : -1), t2 = t1 + (e[1] > t1 ? 2.2 : -2.2);
        pts.unshift([(e[0] + s1) / 2, (e[1] + t2) / 2 + (e[1] - t2) * .18]); pts.unshift([s1, t2]); pts.n0 = 2; }
      return pts; }
    function lead(pts) { var a = pts[0], c = pts[1], l = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, n0 = (pts.n0 || 0) + 1; pts.unshift([a[0] + (a[0] - c[0]) / l * 8, a[1] + (a[1] - c[1]) / l * 8]); pts.n0 = n0; return pts; }   // 8 m more into the roadway it joins, under its lanes
    RAMPS.forEach(function (rp, ri) {
      // a branch: its line from the roadway it joins (carried on into it where the plan stops short) to its far end; S0 = where the plan's line ends
      function branch(pts) { pts = lead(join(pts)); var S = cum(pts), n0 = pts.n0 || 0; return { pts: pts, S0: S[n0], hm: hG(pts[n0][0]), L: S[S.length - 1] }; }
      function pkH(p) { return hG(toST(p)[0]); }   // beside or in the roadway it joins: the roadway's own height
      if (rp.own) { ['a', 'b'].forEach(function (b, bi) {   // two ramps of their own, each carried on along the 215 to the edge of the site
        var br = branch(rp[b].slice()), st = br.pts, l = st[st.length - 1]; for (var k = 1; k <= 12; k++) { var tt = l[1] + rp.out * k * 18; if (rp.out > 0 ? tt > 226 : tt < -196) break; st.push([l[0] + FWD[0] * (tt - l[1]), tt]); }
        var Ld = br.hm / .055;
        RRAMP.push(addRoad({ pts: ML(st), w: 8.6, lanes: 2, merge: true, lift: .04 + ri * .012 + bi * .006, h: function (p, s) {
          return Math.max(s < br.S0 ? pkH(p) : br.hm * (1 - sm((s - br.S0) / Ld)), base(p[0], p[1])); } })); }); return; }
      var band = rp.band.map(function (q) { return PL(q[0], q[1]); }), split = band[band.length - 1], far = band[0];
      var tail = band.slice().reverse().slice(1);   // from the split out along the 215, then on to the edge of the site
      for (var k = 1; k <= 12; k++) { var tt = far[1] + rp.out * k * 18; if (rp.out > 0 ? tt > 226 : tt < -196) break; tail.push([far[0] + FWD[0] * (tt - far[1]), tt]); }
      var br = ['a', 'b'].map(function (b) { return branch(rp[b].map(function (q) { return PL(q[0], q[1]); }).reverse()); });
      // the height at the split: midway between the two merges, so neither branch is steeper than about 8 per cent
      var hi = br[0].hm > br[1].hm ? br[0] : br[1], lo = hi === br[0] ? br[1] : br[0], lb = hi.hm - .08 * (hi.L - hi.S0), ub = lo.hm + .08 * (lo.L - lo.S0);
      var hs = lb > ub ? (lb + ub) / 2 : Math.max(lb, Math.min(ub, (hi.hm + lo.hm) / 2)), Lg = Math.max(30, hs / .05);
      br.forEach(function (b) {
        var off = (b.pts[0][0] - split[0]) > 0 ? 4.6 : -4.6;   // the branch that ends further south keeps the south lane of the band
        var st = b.pts.slice(), dT = 0, prev = split;
        tail.forEach(function (q) { dT += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; st.push([q[0] + off * sm(dT / 24), q[1]]); });
        var P = ML(st), Sb = b.L;
        RRAMP.push(addRoad({ pts: P, w: 8.6, lanes: 2, merge: true, lift: .04 + ri * .012 + (b === br[0] ? 0 : .006), h: function (p, s) {
          var hh = s < b.S0 ? pkH(p) : s <= Sb ? hs + (b.hm - hs) * sm(1 - (s - b.S0) / (Sb - b.S0)) : hs * (1 - sm((s - Sb) / Lg));
          return Math.max(hh, base(p[0], p[1])); } }));
      });
    });

    /* ---- over the 215 the city's old decks reach out past ours at the four corners of the bridge, where the ramps onto the bridge
       ends come in: there our deck widens (a plain paved taper beside the lanes) until it covers them ---- */
    RD.forEach(function (rd) { rd.FL = [rd.P.map(function () { return 0; }), rd.P.map(function () { return 0; })]; });
    (function () {
      function inAny(x, y) { for (var r = 0; r < RD.length; r++) { var rd = RD[r]; if (rd.hw > 10) continue; for (var i = 0; i + 1 < rd.P.length; i++) { var a = rd.P[i], b = rd.P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
        if (Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) < rd.hw + .4) return true; } } return !!islandAt(x, y); }
      OLDR.forEach(function (w) { var hw = w[0]; for (var i = 1; i + 3 < w.length; i += 3) { var a = [w[i], w[i + 1]], b = [w[i + 3], w[i + 4]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
        for (var f = 0; f <= 1; f += .2) { var h = w[i + 2] + (w[i + 5] - w[i + 2]) * f; if (h < 2) continue;
          for (var o = -hw - .5; o <= hw + .5; o += 1) { var x = a[0] + (b[0] - a[0]) * f + nx * o, y = a[1] + (b[1] - a[1]) * f + ny * o;
            if (Math.abs(vOf(x, y)) > VC - .2 || inAny(x, y)) continue;
            // the nearest of our decks: widen it on that side to reach past this point
            var best = null; RD.forEach(function (rd) { if (rd.hw > 10) return; for (var j = 0; j < rd.P.length; j++) { if (rd.H[j] < 2.5) continue; var p = rd.P[j], nn = nrm(rd.P, j), lo = (x - p[0]) * nn[0] + (y - p[1]) * nn[1], along = Math.abs((x - p[0]) * nn[1] - (y - p[1]) * nn[0]);
              if (along > 3) continue; var dl = Math.abs(lo) - rd.hw; if (dl > 0 && (!best || dl < best[3])) best = [rd, j, lo > 0 ? 0 : 1, dl]; } });
            if (best && best[3] < 22) best[0].FL[best[2]][best[1]] = Math.max(best[0].FL[best[2]][best[1]], best[3] + 1.2); } } } });
      // smooth each flare into a taper: the widest reach held a few metres, eased out along the road
      RD.forEach(function (rd) { rd.FL = rd.FL.map(function (F) { var n = F.length, G2 = F.map(function (_, i) { var m = 0; for (var k = -1; k <= 1; k++) m = Math.max(m, F[Math.max(0, Math.min(n - 1, i + k))] || 0); return m; }), G3 = G2.slice();
        for (var it = 0; it < 10; it++) for (var i = 0; i < n; i++) { var g = G3[i], ea = 0; for (var k = -1; k <= 1; k += 2) { var q = G3[Math.max(0, Math.min(n - 1, i + k))]; ea = Math.max(ea, q - 1.0); } G3[i] = Math.max(g, ea, G2[i]); }
        return G3.map(function (g, i) { return g > .2 ? g : 0; }); }); });
    })();

    /* ---- the island between the crossovers and the median outside them ---- */
    function islandAt(x, y) { var st = toST([x, y]), s = st[0], g = gap(s); if (s < -200 || s > 292 || g < .3 || Math.abs(st[1]) > g) return null; return [s, st[1], g]; }

    /* ---- segments for the ground: ours (with their heights) and the city's raised ones ---- */
    RD.forEach(function (rd) { for (var i = 0; i + 1 < rd.P.length; i++) { var a = rd.P[i], b = rd.P[i + 1], h = Math.max(rd.H[i], rd.H[i + 1]);
      addSeg([a[0], a[1], b[0], b[1], rd.H[i], rd.H[i + 1], rd.hw, 0, rd.id], rd.hw + 2 + 2 * h); } });
    var OLDS = [];
    OLDR.forEach(function (w) { for (var i = 1; i + 3 < w.length; i += 3) { var rec = [w[i], w[i + 1], w[i + 3], w[i + 4], w[i + 2], w[i + 5], w[0], 1, -1]; OLDS.push(rec); addSeg(rec, w[0] + 2 + 2 * (Math.max(w[i + 2], w[i + 5]) + 1.6)); } });

    /* ================= the design ground ================= */
    /* zone: 1 beside the 215 (graded ground: embankments under the roads on fill, the city's old raised roads buried under graded fill,
       low mounds elsewhere), 0 in the 215's corridor (the ground under its lanes). Heights above the land, before the drape. */
    var SL = .5;   // a 2:1 slope
    function topOld(h) { return h + (h > 2.3 ? 1.1 : .35) + .2; }   // the top of an old raised road with its parapet, and a margin
    function probe(x, y) {
      var L = BK[Math.floor(x / BS) + ',' + Math.floor(y / BS)] || [], e = -1e9, cap = 1e9, infl = 80;
      for (var k = 0; k < L.length; k++) { var r = L[k], q = segQ(r, x, y), d = q[0], h = q[1];
        if (r[7] === 0) { if (d < r[6] + .3) cap = Math.min(cap, h - .28); var top = h - .28 - Math.max(0, d - r[6] - .3) * SL; if (top > e) e = top; infl = Math.min(infl, d - r[6] - .3 - Math.max(0, h - .9) / SL); }
        else { var t2 = topOld(h) - Math.max(0, d - r[6] - .6) * SL; if (t2 > e) e = t2; infl = Math.min(infl, d - r[6] - .6 - Math.max(0, topOld(h) - .9) / SL); } }
      var isl = islandAt(x, y); if (isl) { var hi = Math.max(hG(isl[0]), base(x, y)); cap = Math.min(cap, hi - .1); e = Math.max(e, hi - .28); infl = -1; }
      return { e: e, cap: cap, infl: infl };
    }
    var GM = {};
    function mound(x, y, infl) { var n = .55 * Math.sin(x * .029 + 1.1) * Math.cos(y * .023 - .7) + .35 * Math.sin((x * .6 + y) * .041 + 2.3) + .22 * Math.sin((x - y * .8) * .067 + .4);
      return 2.2 * Math.max(0, n + .1) * sm((infl - 3) / 26) * sm(edgeDist(x, y) / 45) * sm((Math.abs(vOf(x, y)) - VC - 4) / 20); }
    function Eg(x, y, zone) {
      var key = zone + ':' + Math.round(x * 8) + ',' + Math.round(y * 8); if (GM[key] != null) return GM[key];
      var b = base(x, y), v;
      if (zone === 0) v = b - .3;
      else { var p = probe(x, y), g = b + mound(x, y, p.infl), e = Math.max(g, p.e);
        // near the edge of the site the fill comes down to the land (steeper there)
        var ed = Math.max(0, edgeDist(x, y)); e = Math.min(e, b + ed * 1.2);
        v = Math.max(b - .3, Math.min(e, p.cap)); }
      return (GM[key] = v);
    }
    function zoneOf(x, y) { return Math.abs(vOf(x, y)) < VC ? 0 : 1; }
    var TONE = {}; function tone(hex, x, y, q) { var h = shiftHex(hex, x, y, q); return TONE[h] || (TONE[h] = R.L.mat(h, .002)); }
    /* the ground on a 4 m grid over the whole site, each cell split along the corridor's edges so the slopes stop at the walls */
    (function () {
      var cell = 4, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; FP.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      for (var y = y0; y < y1; y += cell) for (var x = x0; x < x1; x += cell) {
        var c = [[x, y], [x + cell, y], [x + cell, y + cell], [x, y + cell]], allIn = c.every(function (p) { return K.inRing(p, FP); }), cross = false;
        if (allIn) for (var i = 0; i < FP.length && !cross; i++) { var p = FP[i]; if (p[0] > x && p[0] < x + cell && p[1] > y && p[1] < y + cell) cross = true; }
        var poly = allIn && !cross ? c : clipCell(FP, x, y, x + cell, y + cell);
        if (poly.length < 3 || Math.abs(K.area(poly)) < .2) continue;
        var q = segAX(x + cell / 2, y + cell / 2), nx = -q[3], ny = q[2], na = nx * q[0] + ny * q[1];
        var vs = poly.map(function (p) { return nx * p[0] + ny * p[1] - na; }), vmin = Math.min.apply(null, vs), vmax = Math.max.apply(null, vs);
        var pieces = [];
        if (vmin >= VC || vmax <= -VC) pieces.push([poly, 1, allIn && !cross]);
        else if (vmin >= -VC && vmax <= VC) pieces.push([poly, 0, allIn && !cross]);
        else {
          pieces.push([clipHalf(poly, nx, ny, VC + na), 1]); pieces.push([clipHalf(poly, -nx, -ny, VC - na), 1]);
          pieces.push([clipHalf(clipHalf(poly, -nx, -ny, -VC - na), nx, ny, -VC + na), 0]);
        }
        pieces.forEach(function (pc) { var pl = pc[0], z = pc[1]; if (pl.length < 3 || Math.abs(K.area(pl)) < .05) return;
          tris(pl, pc[2]).forEach(function (t) { var cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
            var hs3 = t.map(function (p) { return Eg(p[0], p[1], z); }), rise = Math.max.apply(null, hs3) - base(cx, cy);
            R.facePoly(t.map(function (p, k) { return [p, hs3[k]]; }), z === 0 ? Ledge : tone(rise > 1.2 ? '#7d7b76' : '#81807c', cx, cy, 14)); }); });
      }
    })();
    /* abutment walls along the corridor's edges, where the graded ground beside it stands higher than the 215's verge */
    [1, -1].forEach(function (sd) {
      var E = side(dens(AX, 3), sd * VC);
      for (var i = 0; i + 1 < E.length; i++) { var a = E[i], b = E[i + 1]; if (edgeDist(a[0], a[1]) < .5 || edgeDist(b[0], b[1]) < .5) continue;
        var ha = Eg(a[0], a[1], 1), hb = Eg(b[0], b[1], 1), la = base(a[0], a[1]) - .4, lb = base(b[0], b[1]) - .4; if (Math.max(ha - la, hb - lb) < .8) continue;
        var wl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = -(b[1] - a[1]) / wl * sd * .6, oy = (b[0] - a[0]) / wl * sd * .6;
        quad([a, la], [b, lb], [b, hb + .15], [a, ha + .15], Labut, { toward: [-ox, -oy, 0] });
        quad([a, ha + .15], [b, hb + .15], [[b[0] + ox, b[1] + oy], hb + .15], [[a[0] + ox, a[1] + oy], ha + .15], Labut); }
    });

    /* ================= drawing the roads ================= */
    // is the point inside another road (or the island)? (a barrier or an edge face is left out there, where roads meet)
    function covered(x, y, self, h) { var L = BK[Math.floor(x / BS) + ',' + Math.floor(y / BS)] || []; for (var k = 0; k < L.length; k++) { var r = L[k]; if (r[7] !== 0 || r[8] === self) continue; var q = segQ(r, x, y); if (q[0] < r[6] - .2 && Math.abs(q[1] - h) < 1.2) return true; }
      var il = islandAt(x, y); return !!il && Math.abs(Math.max(hG(il[0]), base(x, y)) - h) < 1.2; }
    function barrierSeg(a, b, ha, hb, nx, ny, hh, L, bw) {   // a concrete barrier on the edge a-b, its outer face toward n
      var ai = [a[0] - nx * bw, a[1] - ny * bw], bi = [b[0] - nx * bw, b[1] - ny * bw];
      quad([a, ha - .2], [b, hb - .2], [b, hb + hh], [a, ha + hh], L, { toward: [nx, ny, 0] });
      quad([ai, ha], [bi, hb], [bi, hb + hh], [ai, ha + hh], L, { toward: [-nx, -ny, 0] });
      quad([a, ha + hh], [b, hb + hh], [bi, hb + hh], [ai, ha + hh], L);
    }
    var Lflare = R.L.road(0, 5);
    function drawRoad(rd) {
      var P = rd.P, S = rd.S, H = rd.H, n = P.length, hw = rd.hw, L = rd.look || R.L.road(rd.lanes || 1, hw, 0), M3 = R.M, i, k, FL = rd.FL || [[], []];
      var na = Math.max(1, Math.ceil(rd.hw * 2 / 4.5)), prev = null, pl = null, pr = null, NR = [];
      function fl(sd, j) { return (sd > 0 ? FL[0][j] : FL[1][j]) || 0; }
      // the surface: split across into strips no wider than 4.5 m, so it follows the land as the ground does; the tapers beside it plain
      for (i = 0; i < n; i++) {
        var a = P[Math.max(0, i - 1)], c = P[Math.min(n - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, kk = 1;
        if (i > 0 && i < n - 1) { var ex = P[i][0] - P[i - 1][0], ey = P[i][1] - P[i - 1][1], el = Math.hypot(ex, ey) || 1; kk = 1 / Math.max(.5, -(ey / el) * nx + (ex / el) * ny); }
        NR.push([nx * kk, ny * kk]);
        var row = [], y = H[i] + .1 + rd.lift;
        for (k = 0; k <= na; k++) { var v = -hw + 2 * hw * k / na; row.push(M3.v(P[i][0] - nx * kk * v, y, P[i][1] - ny * kk * v, 0, 1, 0, S[i], v, L)); }
        if (prev) for (k = 0; k < na; k++) M3.quad(prev[k + 1], row[k + 1], row[k], prev[k], 0, 1, 0);
        prev = row;
        var cl = [M3.v(P[i][0] + nx * kk * hw, y - .015, P[i][1] + ny * kk * hw, 0, 1, 0, S[i], 0, Lflare), M3.v(P[i][0] + nx * kk * (hw + fl(1, i)), y - .015, P[i][1] + ny * kk * (hw + fl(1, i)), 0, 1, 0, S[i], 0, Lflare)];
        var cr = [M3.v(P[i][0] - nx * kk * hw, y - .015, P[i][1] - ny * kk * hw, 0, 1, 0, S[i], 0, Lflare), M3.v(P[i][0] - nx * kk * (hw + fl(-1, i)), y - .015, P[i][1] - ny * kk * (hw + fl(-1, i)), 0, 1, 0, S[i], 0, Lflare)];
        if (pl && (fl(1, i) > 0 || fl(1, i - 1) > 0)) M3.quad(pl[0], cl[0], cl[1], pl[1], 0, 1, 0);
        if (pr && (fl(-1, i) > 0 || fl(-1, i - 1) > 0)) M3.quad(pr[0], cr[0], cr[1], pr[1], 0, 1, 0);
        pl = cl; pr = cr;
      }
      // edges: a deck edge and its underside over the corridor; a short face down to the graded ground elsewhere; barriers where raised
      for (i = 0; i + 1 < n; i++) {
        var m0 = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2], onDeck = zoneOf(m0[0], m0[1]) === 0 && Math.max(H[i], H[i + 1]) > 2.5;
        var y0 = H[i] + .1 + rd.lift, y1 = H[i + 1] + .1 + rd.lift;
        var E0 = function (sd, j) { var w = hw + fl(sd, j); return [P[j][0] + NR[j][0] * w * sd, P[j][1] + NR[j][1] * w * sd]; };
        if (onDeck) quad([E0(-1, i), y0 - 1.9], [E0(1, i), y0 - 1.9], [E0(1, i + 1), y1 - 1.9], [E0(-1, i + 1), y1 - 1.9], Lsof, { down: true });
        [1, -1].forEach(function (sd) {
          var a = E0(sd, i), b = E0(sd, i + 1);
          var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * sd, ny = dx / l * sd;
          var mo = [(a[0] + b[0]) / 2 + nx * 1.2, (a[1] + b[1]) / 2 + ny * 1.2], hh = (H[i] + H[i + 1]) / 2, cov = covered(mo[0], mo[1], rd.id, hh) || covered((a[0] + b[0]) / 2 - nx * .3, (a[1] + b[1]) / 2 - ny * .3, rd.id, hh) || covered(a[0], a[1], rd.id, H[i]) || covered(b[0], b[1], rd.id, H[i + 1]);
          if (onDeck) { if (!cov) quad([a, y0 - 1.9], [b, y1 - 1.9], [b, y1], [a, y0], Lcon, { toward: [nx, ny, 0] }); }
          else if (!cov) { var za = zoneOf(a[0], a[1]), zb = zoneOf(b[0], b[1]); quad([a, Math.min(y0 - .25, Eg(a[0], a[1], za) - .05)], [b, Math.min(y1 - .25, Eg(b[0], b[1], zb) - .05)], [b, y1], [a, y0], Ledge, { toward: [nx, ny, 0] }); }
          var raised = Math.max(H[i], H[i + 1]) - Math.max(base(a[0], a[1]), base(b[0], b[1])) > 1.4;
          if (rd.rail && raised && !cov) barrierSeg(a, b, y0, y1, nx, ny, 1.05, Lbar, .5);
        });
      }
    }
    RD.forEach(drawRoad);
    // the 215's median barrier and edge barriers, and its lights
    barrierLine(AX, function (x, y) { return base(x, y) + .2; }, 1.05, Lbar, .6);
    [1, -1].forEach(function (sd) { var E = side(dens(AX, 6), sd * 30.8); barrierLine(sd > 0 ? E.reverse() : E, function (x, y) { return base(x, y) + .2; }, .9, Lbar, .45); });
    function barrierLine(pts, hf, hh, L, bw) {   // a free-standing barrier along a line, clipped to the site
      var P = dens(pts, 6); for (var i = 0; i + 1 < P.length; i++) { var a = P[i], b = P[i + 1]; if (edgeDist(a[0], a[1]) < 1 || edgeDist(b[0], b[1]) < 1) continue; var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        var a2 = [a[0] + nx * bw / 2, a[1] + ny * bw / 2], b2 = [b[0] + nx * bw / 2, b[1] + ny * bw / 2]; barrierSeg(a2, b2, hf(a[0], a[1]), hf(b[0], b[1]), nx, ny, hh, L, bw); }
    }
    R.along(AX, 55).forEach(function (q) { var h0 = base(q.x, q.y) + .2; if (Math.hypot(q.x - O[0], q.y - O[1]) < 45 || edgeDist(q.x, q.y) < 12) return;
      R.member([q.x, q.y, h0], [q.x, q.y, h0 + 13], .3, .3, Lpole);
      [1, -1].forEach(function (sd) { var c = -Math.sin(q.rot) * sd, s = Math.cos(q.rot) * sd; R.member([q.x, q.y, h0 + 13], [q.x + c * 3.5, q.y + s * 3.5, h0 + 13.3], .14, .14, Lpole);
        R.box(q.x + c * 3.8, q.y + s * 3.8, h0 + 13, .9, .45, .22, q.rot, Lamp, Lamp); R.glow(q.x + c * 8, q.y + s * 8, h0 + .15, 16, 12, q.rot, '#ffd9a8', .07); }); });

    /* ---- the island (light concrete, kerbed, as the plan) between the crossovers, and the raised median of rock outside them ---- */
    (function () {
      var Lf = [];
      for (var s = -200; s <= 292; s += 2) { var g = gap(s) - .05; if (g < .35) { if (Lf.length > 1) piece(Lf); Lf = []; continue; } Lf.push([s, g]); }
      if (Lf.length > 1) piece(Lf);
      function hAt(s, t) { var p = M(s, t); return Math.max(hG(s), base(p[0], p[1])); }
      function piece(Lf) {
        var inner = Math.abs(Lf[0][0]) < SX, up = inner ? .3 : .22;
        for (var i = 0; i + 1 < Lf.length; i++) { var a = Lf[i], c = Lf[i + 1], na = Math.max(1, Math.ceil(2 * Math.max(a[1], c[1]) / 4));
          for (var k = 0; k < na; k++) { var f0 = -1 + 2 * k / na, f1 = -1 + 2 * (k + 1) / na, q = [[a[0], a[1] * f0], [c[0], c[1] * f0], [c[0], c[1] * f1], [a[0], a[1] * f1]];
            var Lk = inner ? Lisl2 : tone('#8c8984', M(a[0], 0)[0], M(a[0], 0)[1]);
            R.facePoly(q.map(function (p) { return [M(p[0], p[1]), hAt(p[0], p[1]) + up]; }), Lk); }
          [1, -1].forEach(function (sd) { var p0 = M(a[0], a[1] * sd), p1 = M(c[0], c[1] * sd), h0 = hAt(a[0], a[1] * sd), h1 = hAt(c[0], c[1] * sd);
            quad([p0, h0 - .1], [p1, h1 - .1], [p1, h1 + up], [p0, h0 + up], Lcon, { toward: [N[0] * sd, N[1] * sd, 0] }); }); }
        // the tips
        [Lf[0], Lf[Lf.length - 1]].forEach(function (e, j) { var p0 = M(e[0], e[1]), p1 = M(e[0], -e[1]), h = hAt(e[0], 0); quad([p0, h - .1], [p1, h - .1], [p1, h + up], [p0, h + up], Lcon, { toward: [D[0] * (j ? 1 : -1), D[1] * (j ? 1 : -1), 0] }); });
      }
    })();
    // the bridge's piers in the 215's median, and a cap beam under the decks
    (function () { var ang = Math.atan2(D[1], D[0]), pm = M(0, 0);
      [-1, 1].forEach(function (q) { var p = M(0, q * 13.8); R.box(p[0], p[1], base(p[0], p[1]) - .3, 1.6, 10, HB - 2.9 - base(p[0], p[1]), ang, Lpier, Lpier); });
      R.box(pm[0], pm[1], HB - 3.1, 2.2, 40, 1.2, ang, Lcon, Lcon); })();
    // signals at the two crossovers: mast arms over each approach
    [-SX, SX].forEach(function (sx) { [1, -1].forEach(function (sd) {
      var p = M(sx + sd * 4, sd * 15), h = hG(sx) + .3, q = M(sx + sd * 4, sd * 2), g = Math.min(h, Eg(p[0], p[1], 1));
      R.member([p[0], p[1], g - .2], [p[0], p[1], h + 7.4], .42, .42, Lmast); R.member([p[0], p[1], h + 7.1], [q[0], q[1], h + 7.1], .26, .3, Lmast);
      [.25, .55, .85].forEach(function (f) { var x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f; R.box(x, y, h + 5.8, .5, .45, 1.3, Math.atan2(D[1], D[0]), Lhead, Lhead); R.box(x, y, h + 6.75, .3, .3, .3, 0, R.L.light(f < .5 ? '#ff3a20' : '#30ff70', 2.2)); }); }); });
    // street lights along the parkway (twin arms on the island and the medians)
    SS.forEach(function (s) { if (s % 44 !== 0 || Math.abs(s) < 20 || gap(s) < 1.2) return; var p = M(s, 0), h = Math.max(hG(s), base(p[0], p[1])) + .3;
      R.member([p[0], p[1], h], [p[0], p[1], h + 11], .26, .26, Lpole);
      [1, -1].forEach(function (sd) { var a = M(s, sd * 3), b = M(s, sd * 6); R.member([p[0], p[1], h + 11], [a[0], a[1], h + 11.3], .12, .12, Lpole); R.box(a[0], a[1], h + 11, .8, .4, .2, 0, Lamp, Lamp); R.glow(b[0], b[1], h + .15, 12, 10, 0, '#ffd9a8', .06); }); });

    /* ================= the pedestrian bridge over the parkway at Village Walk Drive (henderson215.com renderings and elevation) ================= */
    (function () {
      var s0 = 270, TW = 25, DK = 6.8, ang = Math.atan2(N[1], N[0]), b0 = Math.max(base(M(s0, 0)[0], M(s0, 0)[1]), .12);
      var A = M(s0, -TW + 3.6), Bp = M(s0, TW - 3.6), L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]), ux = (Bp[0] - A[0]) / L, uy = (Bp[1] - A[1]) / L, nx = -uy, ny = ux;
      var Pt = function (f, v, h) { return [A[0] + ux * L * f + nx * v, A[1] + uy * L * f + ny * v, b0 + h]; };
      R.ribbon([[A[0], A[1]], [Bp[0], Bp[1]]], 4.6, b0 + DK, Lcon);
      quad([[A[0] + nx * 2.4, A[1] + ny * 2.4], b0 + DK - 1.1], [[Bp[0] + nx * 2.4, Bp[1] + ny * 2.4], b0 + DK - 1.1], [[Bp[0] - nx * 2.4, Bp[1] - ny * 2.4], b0 + DK - 1.1], [[A[0] - nx * 2.4, A[1] - ny * 2.4], b0 + DK - 1.1], Lsof, { down: true });
      [1, -1].forEach(function (sd) {
        var v = sd * 2.45;
        quad([[A[0] + nx * v, A[1] + ny * v], b0 + DK - 1.1], [[Bp[0] + nx * v, Bp[1] + ny * v], b0 + DK - 1.1], [[Bp[0] + nx * v, Bp[1] + ny * v], b0 + DK + .1], [[A[0] + nx * v, A[1] + ny * v], b0 + DK + .1], Lcon, { toward: [nx * sd, ny * sd, 0] });
        R.surface(function (f, g) { var p = Pt(f, v, 0); return [p[0], p[1], b0 + DK + .1 + g * 3.6]; }, 12, 1, Lmesh, { both: true });
        for (var k = 0; k < 16; k++) { var f0 = k / 16, f1 = (k + 1) / 16; R.member(Pt(f0, v, DK + .5 + 2.9 * Math.sin(PI * f0)), Pt(f1, v, DK + .5 + 2.9 * Math.sin(PI * f1)), .34, .34, Lcream); }
        R.member(Pt(0, v, DK + 3.8), Pt(1, v, DK + 3.8), .28, .3, Ltruss2);
        for (k = 0; k <= 12; k++) R.member(Pt(k / 12, v, DK), Pt(k / 12, v, DK + 3.8), .16, .16, Ltruss2);
      });
      [[A, -1], [Bp, 1]].forEach(function (q) { var p = q[0], sd = q[1], cx = p[0] + ux * sd * 3.6, cy = p[1] + uy * sd * 3.6, bb = Math.max(base(cx, cy), .12);
        R.box(cx, cy, bb - .3, 7, 7, DK + 6.2 - bb + b0, ang, Lstucco, Lstucco);
        R.box(cx, cy, b0 + DK + 4.2, 7.3, 7.3, .7, ang, Ltaupe, Ltaupe);
        R.box(cx, cy, b0 + DK + 5.9, 8.2, 8.2, .9, ang, Lcream, Lcream);
        [-1.4, 1.4].forEach(function (o) { R.box(cx - ux * sd * 3.55 + nx * o, cy - uy * sd * 3.55 + ny * o, b0 + DK + 1.2, .12, .9, 2.6, ang, Lwin, Lwin); });
        var wx = cx + ux * sd * 6.2, wy = cy + uy * sd * 6.2;
        R.box(wx, wy, bb - .3, 5.4, 7, DK + 3 - bb + b0, ang, Lstucco, Ltaupe);
        R.box(wx, wy, b0 + DK + 2.6, 5.7, 7.3, .6, ang, Lcream, Lcream);
        [[1, 3.2, 14], [-1, 3.6, 30]].forEach(function (st) { var dir = st[0], wdt = st[1], len = st[2], sx = wx + ux * sd * 2 + D[0] * dir * 4.5, sy = wy + uy * sd * 2 + D[1] * dir * 4.5;
          R.ribbon([[sx, sy], [sx + D[0] * dir * len, sy + D[1] * dir * len]], wdt, function (t) { return b0 + DK * (1 - t) + .05; }, Lcon); });
      });
      for (var s = 180; s <= 262; s += 12) [1, -1].forEach(function (sd) { var p = M(s, sd * 21.5); R.palm(p[0], p[1], { h: 13 + R.rand() * 3 }); });
    })();

    /* ================= dressing the graded ground: drifts of darker and paler stone, a grain of stones, planted patches ================= */
    function flatHere(x, y, r) { if (Math.abs(vOf(x, y)) < VC + r + 2 || edgeDist(x, y) < r + 4) return false; var p = probe(x, y); return p.infl > r * 1.2 + 3; }
    function lay(ring, cell, dz, hex) { var c = [0, 0]; ring.forEach(function (p) { c[0] += p[0] / ring.length; c[1] += p[1] / ring.length; }); fill(ring, cell, function (x, y) { return Eg(x, y, 1) + dz; }, tone(hex, c[0], c[1])); }
    function blob(x, y, r, sx, sy, nk, ph) { var ring = []; ph = ph || [R.rand() * PI, R.rand() * 6.3, R.rand() * 6.3, R.rand() * 6.3];
      for (var k = 0; k < nk; k++) { var a = k / nk * 2 * PI, rr = r * (1 + .22 * Math.sin(2 * a + ph[1]) + .14 * Math.sin(3 * a + ph[2]) + .08 * Math.sin(5 * a + ph[3]));
        ring.push([x + Math.cos(a + ph[0]) * rr * sx, y + Math.sin(a + ph[0]) * rr * sy]); } return ring; }
    function soft(x, y, r, sx, sy, cols, cell) { var ph = [R.rand() * PI, R.rand() * 6.3, R.rand() * 6.3, R.rand() * 6.3];
      cols.forEach(function (c, i) { lay(blob(x, y, r * (1 - i * .26), sx, sy, 16, ph), cell, .12 + i * .07, c); }); }
    var BB = [1e9, 1e9, -1e9, -1e9]; FP.forEach(function (p) { BB[0] = Math.min(BB[0], p[0]); BB[1] = Math.min(BB[1], p[1]); BB[2] = Math.max(BB[2], p[0]); BB[3] = Math.max(BB[3], p[1]); });
    function rpt() { return [BB[0] + R.rand() * (BB[2] - BB[0]), BB[1] + R.rand() * (BB[3] - BB[1])]; }
    for (var mi = 0; mi < 40; mi++) { var mp = rpt(), mr = 8 + R.rand() * 14; if (!flatHere(mp[0], mp[1], mr * 1.4)) continue;
      soft(mp[0], mp[1], mr, 1.4, .8, mi % 3 ? ['#777672', '#6c6b67', '#615f5b'] : ['#8b8a85', '#94938e'], 4); }
    for (mi = 0; mi < 1400; mi++) { var gp = rpt(), gr = .6 + R.rand() * 1.3; if (!flatHere(gp[0], gp[1], gr)) continue;
      var gring = blob(gp[0], gp[1], gr, 1.3, .8, 5), gc = ['#666561', '#6f6e6a', '#787773', '#8c8a85', '#62615d', '#757470'][mi % 6];
      R.facePoly(gring.map(function (p) { return [p, Eg(p[0], p[1], 1) + .14]; }), tone(gc, gp[0], gp[1])); }
    for (mi = 0; mi < 60; mi++) { var pp = rpt(), pr = 6 + R.rand() * 8; if (!flatHere(pp[0], pp[1], pr * 1.3)) continue;
      soft(pp[0], pp[1], pr, 1.3, .9, mi % 3 === 1 ? ['#8c8878', '#958e77', '#a09579', '#aa9e7c'] : ['#868a7a', '#8c927b', '#93997d', '#999f80'], 3); }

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
