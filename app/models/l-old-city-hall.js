/* Landmark: the former Las Vegas City Hall, 400 Stewart Avenue (completed 1973; since 2013 a company headquarters).
   Not a project: no dot, no card, never selected. Sources and every figure: models/notes-downtown-g.md, section Old City Hall.
   Shapes and heights: the City of Las Vegas open data layer "Downtown_Building_Heights" (service BuildingFootprints, layer 0,
   the pieces on parcel 13934501003 at 400 Stewart Ave, read 2026-12-21), traced in local metres (x east, y north) round
   lng -115.13962, lat 36.17218 with the map's own rule (89,900 m a degree east, 111,000 m a degree north), outlines thinned
   to within half a metre. The look: the published picture on Wikimedia Commons "Las Vegas City Hall.jpg" (the infobox picture
   of the Wikipedia article "Las Vegas City Hall (1973)", read 2026-12-21): an 11-storey tower whose south side is one great
   curved wall of pale stone panels with no windows, a ribbon of dark glass round its top floor under a dark parapet band;
   the flat north part dark glass in bands; thin masts on the roof; a low curved podium of the same pale stone with a ribbon
   of dark glass, standing on columns over the walk. */
(function () {
'use strict';
var FT = .3048;
VDMModels.define('L-old-city-hall', {
  name: 'Former Las Vegas City Hall',
  lng: -115.13962, lat: 36.17218,
  clear: 18,
  rot: 0,
  note: 'Shapes and heights from the City of Las Vegas open data layer Downtown_Building_Heights (read 2026-12-21, parcel ' +
    '13934501003): the curved tower 11 storeys, 140 ft (42.7 m); its flat north block 156 ft (47.5 m); the low curved podium ' +
    '44 and 48 ft and a 36 ft wing; the three-storey addition to the north 52 ft; additions to the east 25 to 50 ft; two ' +
    'stair towers 50 and 57 ft. Wikipedia (Las Vegas City Hall (1973), read 2026-12-21): 11 floors, completed 1973; a ' +
    'three-storey surround with offices, a parking deck and a sky bridge added in 2003; occupied by a company headquarters ' +
    'since 2013 after a renovation. Look from the Wikimedia Commons picture. ASSUMED: the heights of the glass ribbon and the ' +
    'dark parapet band (about one storey and 3 m); the number and height of the masts; the look of the 2003 addition and the ' +
    'east additions (no picture of them was opened: drawn in the same pale stone with glass bands); no sign (the old City Hall ' +
    'letters are gone; the present sign was not seen in any picture opened).',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { stone: '#d9d3c6', glass: '#3c3a38', coat: .55, light: '#ffeeda', podium: '#d2ccbf' } });
    var O = function (r) { return K.orient(r, true); }, masks = [];
    var Lstone = R.L.stoneBlock('#d7d0c2'), Lstone2 = R.L.stoneBlock('#cfc8ba'), Ldark = R.L.paint('#4a4844', .03), Lmast = R.L.paint('#b8bcc0', .04);
    var Lrib = R.facade('glass', { H: 4, lit: .55, albedo: '#33363a', coat: .6, light: '#ffeeda' });
    function M(r) { masks.push(K.offset(r, -1.2)); return r; }

    /* ---- the curved tower: one blank wall of stone panels, a glass ribbon at the top floor, a dark band above ---- */
        // the curve: a circle fitted to the city's own points (centre (11.9, 20.8), radius 36.6 m, within 0.1 m of each), drawn smooth
    var arc = []; for (var ai = 0; ai <= 18; ai++) { var aa = (-71.6 - 93.3 * ai / 18) * Math.PI / 180; arc.push([11.9 + 36.6 * Math.cos(aa), 20.8 + 36.6 * Math.sin(aa)]); }
    var tw = M(O([[-9.8,4.1],[-7.5,2.7],[-6.3,5.1],[8.5,-2.9],[7.3,-5.3],[9.8,-6.9],[16.8,6.6]].concat(arc).concat([[-2.6,17.3]])));
    var TH = 140 * FT, RIB0 = TH - 7.2, RIB1 = TH - 3.4;
    var fp = R.fp(tw, { h: TH });
    R.walls(tw, 0, RIB0, Lstone, 0);
    R.walls(K.offset(tw, .25), RIB0, RIB1, Lrib, RIB0);
    R.walls(tw, RIB1, TH + 1, Ldark, RIB1);
    R.band(tw, K.offset(tw, .25), RIB0, RIB0, Ldark);
    R.cap(tw, [], TH + 1, R.L.trim(.02, '#ffeeda', '#5a5752'));
    var rr = K.offset(tw, .6); R.walls(rr.slice().reverse(), TH, TH + 1, Ldark, TH); R.cap(rr, [], TH, R.L.roof(.35));
    R.plant(rr, [], TH, { density: .5 });
    // a soft wash of light up the curved wall from the podium roof (the stone reads at dusk)
    R.glow(0, -12, 14, 26, 8, -.2, '#ffe6c8', .08);

    /* ---- the flat north block: dark glass in bands, to 156 ft ---- */
    var nb = M(O([[12.2,18.9],[13.7,17.9],[13.7,16.0],[15.0,15.7],[15.5,11.2],[14.2,8.7],[17.1,7.0],[9.8,-6.9],[7.3,-5.3],[8.5,-2.9],[-6.3,5.1],[-7.5,2.7],[-9.8,4.1],[-2.4,17.7],[0.2,16.3],[1.5,18.8],[6.0,20.1],[6.9,19.3],[8.5,20.7]]));
    var NH = 156 * FT;
    R.tower(nb, NH, { facade: 'glass', albedo: '#3a3836', coat: .55, lit: .42, crown: 0, parapet: .8, plant: .6, storey: 4, kind: 'office', light: '#ffeeda' });
    var nbo = K.offset(nb, -.15);
    for (var y = 4; y < NH - 1; y += 3.9) R.walls(nbo, y - .55, y + .35, Ldark, y - .55);
    // thin masts on the roof (the picture shows several)
    [[2, 8, 9], [6, 12, 11], [-1, 12, 7], [9, 4, 8], [4, 15, 10]].forEach(function (m) { R.member([m[0], m[1], NH + .8], [m[0], m[1], NH + .8 + m[2]], .18, .18, Lmast); });

    /* ---- the low curved podium round the south (44 and 48 ft) and the west wing (36 ft) ---- */
    var p1 = M(O([[-22.9,3.8],[-16.7,-5.2],[-8.4,-12.1],[-3.6,-14.7],[1.5,-16.6],[12.3,-18.3],[23.1,-17.0],[25.3,-23.0],[33.5,-26.1],[39.6,-32.4],[36.1,-38.8],[37.7,-40.9],[32.6,-41.5],[22.6,-40.6],[17.7,-39.3],[8.7,-34.7],[0.8,-27.7],[3.3,-28.7],[6.4,-21.1],[-0.1,-18.3],[-1.9,-23.0],[-5.7,-21.4],[-12.0,-38.0],[-22.0,-32.3],[-26.0,-28.7],[-32.2,-20.0],[-35.8,-10.0],[-37.2,-1.7],[-35.8,6.6]]));
    var PH = 44 * FT;
    R.fp(p1, { h: PH });
    // on columns over the walk: a dark recess at the foot, pale stone above, a ribbon of dark glass under the coping
    R.walls(K.offset(p1, 1.6), 0, 4.2, R.facade('glass', { H: 4.2, lit: .7, albedo: '#3a3c3e', coat: .4, light: '#ffe6c8' }), 0);
    R.band(p1, K.offset(p1, 1.6), 4.2, 4.2, R.L.paint('#cfc8ba', .06));
    R.walls(p1, 4.2, PH - 3.4, Lstone2, 4.2);
    R.walls(K.offset(p1, .2), PH - 3.4, PH - 1.2, Lrib, PH - 3.4);
    R.walls(p1, PH - 1.2, PH + .8, Lstone2, PH - 1.2);
    R.cap(p1, [], PH + .8, R.L.trim(.02, '#ffeeda', '#bdb6a8'));
    var p1i = K.offset(p1, .5); R.walls(p1i.slice().reverse(), PH, PH + .8, Ldark, PH); R.cap(p1i, [], PH, R.L.roof(.4)); R.plant(p1i, [], PH, { density: .35 });
    // columns along the curved front
    for (var i = 2; i < 10; i++) { var a = p1[i], c = p1[(i + 1) % p1.length]; if (!a || !c) continue;
      for (var t = 0; t < 1; t += .5) { var px = a[0] + (c[0] - a[0]) * t, py = a[1] + (c[1] - a[1]) * t;
        var dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; R.box(px + dy / l * .3, py - dx / l * .3, 0, .7, .7, 4.2, Math.atan2(dy, dx), Lstone2, Lstone2, true); } }
    R.glow(6, -24, .3, 26, 9, -.3, '#ffe2bc', .22);
    var p2 = M(O([[22.1,-14.4],[23.1,-17.0],[12.3,-18.3],[1.5,-16.6],[-3.6,-14.7],[-8.4,-12.1],[-16.7,-5.2],[-20.1,-0.9],[-25.1,8.9],[-22.9,9.5],[-21.0,4.7],[-15.3,-3.7],[-7.5,-10.3],[-2.9,-12.7],[6.9,-15.5],[17.1,-15.5]]));
    R.tower(p2, 48 * FT, { facade: 'glass', albedo: '#3a3c3e', coat: .5, lit: .5, crown: 0, parapet: .6, plant: 0, light: '#ffeeda' });
    var w36 = M(O([[-22.9,3.8],[-35.8,6.6],[-37.2,-1.7],[-35.8,-10.0],[-38.6,-11.9],[-40.0,1.4],[-42.4,1.6],[-42.4,6.4],[-40.2,15.6],[-36.6,22.1],[-26.9,16.7],[-26.1,12.3]]));
    R.tower(w36, 36 * FT, { facade: 'stone', style: 1, albedo: '#d2ccbf', lit: .3, wash: .6, crown: 0, parapet: .8, plant: .4, storey: 4, kind: 'office' });
    // two stair towers (50 and 57 ft)
    R.tower(M(O([[0.8,-27.7],[-3.0,-25.6],[-0.1,-18.3],[6.4,-21.1],[3.3,-28.7]])), 50 * FT, { facade: 'plain', albedo: '#cfc8ba', lit: 'blank', crown: 0, parapet: .5, plant: 0 });
    R.tower(O([[5.4,-21.6],[3.0,-27.4],[-2.1,-25.3],[0.1,-19.4]]), 57 * FT, { base: 50 * FT, facade: 'plain', albedo: '#cfc8ba', lit: 'blank', crown: 0, parapet: .5, plant: 0 });

    /* ---- the 2003 addition on the north and the east additions (look assumed: pale stone, glass bands) ---- */
    [[[[15.5,11.9],[15.0,15.7],[20.8,15.5],[26.3,17.3],[30.8,20.8],[33.9,25.7],[35.2,31.4],[34.5,37.1],[32.3,42.3],[30.5,44.6],[26.0,48.1],[17.8,50.2],[11.9,49.2],[6.7,46.2],[2.8,41.7],[0.7,36.1],[0.6,30.1],[1.7,26.2],[6.0,20.1],[2.4,19.1],[-0.3,23.0],[-2.3,28.2],[-2.6,34.8],[-0.8,41.7],[-13.1,48.0],[8.7,89.8],[16.7,85.3],[23.0,97.6],[49.9,83.4],[31.8,49.5],[36.5,43.7],[38.0,40.3],[39.2,33.0],[37.9,25.6],[34.2,19.2],[28.0,14.1],[21.9,12.0]], 52],
     [[[-2.7,31.3],[-17.7,39.1],[-13.1,48.0],[-0.8,41.7],[-2.0,38.3]], 40],
     [[[54.7,32.0],[51.6,32.1],[41.3,12.9],[34.2,19.2],[37.9,25.6],[39.2,33.0],[38.0,40.3],[36.5,43.7],[31.8,49.5],[37.1,59.4],[62.3,46.0]], 38],
     [[[42.3,59.4],[76.2,41.4],[70.8,31.5],[54.7,32.0],[62.3,46.0],[37.1,59.4],[38.3,61.6]], 50],
     [[[54.7,32.0],[72.6,31.3],[50.2,-10.5],[30.7,15.9],[34.2,19.2],[41.3,12.9],[51.6,32.1]], 25]].forEach(function (q) {
      var r = M(O(q[0])), H = q[1] * FT;
      R.tower(r, H, { facade: 'stone', style: 2, albedo: '#d4cec2', lit: .38, wash: .6, crown: 0, parapet: .8, plant: .5, storey: 4, kind: 'office', frontage: .3 });
    });
    // the light court inside the 2003 addition's curve, round the tower's north side
    R.glow(18, 32, .3, 12, 12, 0, '#ffe6c8', .15);

    var r = R.finish();
    r.masks = masks;
    if (/[?&]lmstats=(1|g)\b/.test(location.search)) console.log('LMSTATS L-old-city-hall tris ' + r.stats.tris + ' calls ' + r.stats.calls);
    return r;
  }
});
})();
