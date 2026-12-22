/* Landmark: the Las Vegas Metropolitan Police Department headquarters, 400 South Martin Luther King Jr. Boulevard (89106).
   Not a project: no dot, no card, never selected. Sources and every figure: models/notes-zip-w4.md, section 3.
   - Outlines: OpenStreetMap relation 19296729 (the headquarters, its three outer ways 397861270, 397861271 and 554597469,
     read 2026-12-22), the map's own footprints here. Local metres x east, y north round lng -115.1625, lat 36.1680 (89,900 m a
     degree east, 111,000 m a degree north, the map's rule).
   - Heights: the City of Las Vegas layer Downtown_Building_Heights, parcel 13933202009, 400 S Martin L King Blvd (read
     2026-12-22): the two wings 6 storeys and 60 ft (pieces 3418, 3419, 3423, 3424) round 5-storey middles; the middle block
     5 storeys round a rounded 8-storey, 80 ft piece (3425); 15 ft entrance pieces. The 5-storey pieces read "7 ft" (the
     layer's known fault): 5 x 3.66 m = 18.3 m is used, which matches the wings' 60 ft.
   - The look: one published picture, Wikimedia Commons "Las Vegas Metropolitan Police headquarters.jpg" (2023-05-19, CC BY-SA
     4.0; looked at, not kept): a six-storey block in pale tan precast with large blue-green windows set in deep stepped frames,
     notched (stepped-in) corners glazed on both sides, a glazed ground floor, and dark letters reading "...TROPOLITAN POLICE
     DEPARTMENT" along the top of one face (the start of the line is hidden by a palm in the picture).
   ASSUMED: the rounded 8-storey middle and the other faces are drawn in the same precast as the pictured face (no picture of
   them was found); which face carries the letters (put on the middle block's east face over the forecourt) and their size;
   the first word of the line ("METROPOLITAN" completed from the visible letters); the palms' places. */
(function () {
'use strict';
var FT = .3048, ST = 3.66;
VDMModels.define('L-metro-police-hq', {
  name: 'Las Vegas Metropolitan Police Department Headquarters',
  category: 'Non-Tourism',
  lng: -115.1625, lat: 36.1680,
  clear: 10,                          // the middle only; the masks follow the OpenStreetMap outlines
  rot: 0,
  note: 'Outlines OpenStreetMap relation 19296729; heights from the City of Las Vegas layer (parcel 13933202009): wings 60 ft, the ' +
    'middle 5 storeys with a rounded 80 ft part. Look from one Commons picture (2023): pale tan precast, big blue-green windows in ' +
    'deep frames, notched corners, dark letters along the top. ASSUMED: the faces not pictured, where the letters are and their size.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#ffe6c8', material: { stone: '#d2bf98', glass: '#3e6c7e', coat: .55, light: '#ffe6c4', podium: '#c9b791' } });
    var O = function (r) { return K.orient(r, true); }, PI = Math.PI;
    var TAN = '#d2bf98';
    var pre = function (H, lit) { return { facade: 'stone', style: 2, albedo: TAN, lit: lit == null ? .3 : lit, wash: .55, crown: 0, parapet: 1.1, plant: .45, light: '#ffe6c4' }; };
    var HW = 60 * FT, HM = 5 * ST, HT = 80 * FT;

    /* the three blocks, on OpenStreetMap's outlines */
    var NW = O([[4.5,43.8],[73.8,42.5],[74.5,45.2],[79.9,45.2],[80.2,76.4],[77.0,76.4],[77.0,79.3],[4.8,79.9],[4.8,77.2],[-0.6,77.2],[-0.9,46.4],[3.9,46.3]]);
    var SW = O([[0.9,-59.7],[0.9,-63.0],[-3.8,-62.9],[-3.9,-90.2],[1.0,-90.2],[1.0,-93.4],[33.5,-93.5],[33.5,-91.1],[43.7,-91.2],[43.7,-93.6],[76.5,-93.7],[76.5,-90.5],[81.5,-90.5],[81.6,-63.4],[76.8,-63.4],[76.8,-59.9]]);
    var MID = O([[36.1,-42.9],[36.6,26.2],[33.9,26.8],[33.8,32.2],[2.5,32.1],[2.6,28.9],[-0.4,28.9],[0.0,-43.0],[2.7,-43.0],[2.7,-48.5],[33.6,-48.3],[33.6,-43.6]]);
    R.tower(NW, HW, pre(HW, .32));
    R.tower(SW, HW, pre(HW, .32));
    R.tower(MID, HM, pre(HM, .3));
    // the rounded 8-storey middle (city piece 3425), standing on the middle block
    var LENS = O([[32.4,-13.0],[31.3,-19.6],[29.5,-26.2],[27.3,-32.6],[24.5,-38.8],[5.6,-38.7],[2.2,-26.4],[-0.4,-13.9],[-0.3,-3.3],[0.4,4.2],[1.8,11.7],[3.9,18.9],[6.8,25.9],[24.3,25.8],[27.3,18.9],[29.6,11.7],[31.4,4.3],[32.5,-3.2]]);
    R.tower(K.offset(LENS, .6), HT, Object.assign(pre(HT, .34), { base: HM, parapet: 1.2, plant: .7 }));

    /* the notched corners are glazed on both sides (the picture): a glass strip up each inner corner of the wings */
    var Lcorner = R.facade('glass', { H: HW, lit: .45, albedo: '#3e6c7e', coat: .55, light: '#ffe6c4' });
    [[-0.6,77.2],[4.8,77.2],[77.0,76.4],[74.5,45.2],[3.9,46.3],[0.9,-63.0],[1.0,-90.2],[76.5,-90.5],[76.8,-63.4]].forEach(function (p) {
      R.box(p[0], p[1], 1, 1.6, 1.6, HW - 2.2, PI / 4, Lcorner, R.L.roof(.3)); });

    /* glazed entrances in the 15 ft pieces between the parts (city pieces 3416, 3417, 3421, 3422, 3426, 3427) */
    var Lent = R.facade('glass', { H: 5, lit: .8, albedo: '#3e6c7e', coat: .4, light: '#ffe8c8' });
    [[[33.2,-63.0],[42.0,-63.1],[42.0,-60.6],[33.3,-60.5]], [[34.3,76.1],[43.0,76.0],[43.0,78.6],[34.3,78.6]], [[33.7,45.0],[44.4,44.9],[44.5,47.1],[33.7,47.2]],
     [[-3.3,-13.9],[-0.4,-13.9],[-0.3,-3.3],[-3.3,-3.3]], [[32.4,-13.0],[37.7,-13.0],[37.7,-3.2],[32.5,-3.2]]].forEach(function (r) {
      R.tower(O(r), 15 * FT, { facade: 'glass', albedo: '#3e6c7e', coat: .4, lit: .8, crown: 0, parapet: .5, plant: 0, light: '#ffe8c8' }); });
    R.glow(46, -8, .3, 14, 22, PI / 2, '#ffe2bc', .22);

    /* the dark letters along the top of the middle block's east face, over the forecourt */
    R.sign(36.75, -8.5, HM - 1.45, 30, 1.05, PI / 2, { name: 'METROPOLITAN POLICE DEPARTMENT', style: 'painted', albedo: '#3a342e' });

    /* palms along the forecourt (the picture shows date palms by the building; their places are assumed) */
    R.treeRow([[42, 36], [42, -52]], 11, 'palm', { inset: 0 });
    R.treeRow([[84, 40], [84, -56]], 12, 'palm', { inset: 0 });

    var r = R.finish();
    r.masks = [ K.offset(NW, -1), K.offset(SW, -1), K.offset(MID, -1) ];
    if (/[?&]lmstatsF=1/.test(location.search)) console.log('LMSTATS L-metro-police-hq tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
