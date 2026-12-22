/* Hard Rock Rebrand of the Mirage (id 1483), Tourism, Under Construction.
   Site pictures: _photos/1483/hero.jpg (the Strip at dusk from the south, the guitar lit behind Caesars Palace),
   _photos/1483/gallery-1.jpg (the guitar face on from the south: two blues of glass, white floor lines, darker pickguard,
   white neck with strings, curved balconies up the east horn, the renovated tri-tower in blue glass to the west).
   Research (notes-B.md): _photos/1483/research/ casinoorg-2025-10.jpg (Oct 2025 from the north: concrete frame, lower
   floors under the cantilevered bowl, three cranes), casinoorg-2026-01.jpg (Jan 2026 from the north: the bowl clad in blue
   glass, the frame above, the neck core, two cranes, the Mirage tri-tower beside), hri-rendering.jpg and
   casinoorg-rendering.jpg (Hard Rock renderings). Facts: 660 ft, 42 storeys, topped off 1 May 2026, "largely enclosed in
   blue-tinted glass" with "exterior sheathing" on the lower portion (Aug 2026), built on the volcano site, the Mirage
   tri-tower kept and renovated. */
VDMModels.define('1483', {
  name: 'Hard Rock Rebrand of the Mirage',
  archetype: 'hotel tower (guitar) with the renovated resort',
  status: 'Under Construction',
  clear: 70,
  rot: 0,
  note: 'The guitar tower stands on the old volcano site by the Boulevard. Its two broad faces are the guitar body, ' +
    'facing north-north-east and south-south-west (the Strip runs 20 degrees east of north here, so the guitar stands ' +
    'square to it with its narrow end on the sidewalk, as the 2025 and 2026 site photos from the north show). Researched: ' +
    '201 m (660 ft) to the top of the neck, 42 storeys, the first five floors in the lower 30 m (100 ft), two blues of ' +
    'glass. Assumed: body 110 m wide, horns at 152 m (east) and 141 m (west), slab 38 m deep, neck 12 m wide. The ' +
    'Mirage tri-tower (kept: white frame with gold glass ribbon windows, as it stands; whether the new windows change the ' +
    'colour is not published) and its casino are drawn on their real footprints from the ' +
    'Guide\'s map data, tower about 102 m, casino 17 m. Under construction as of late 2026: the tower topped off and ' +
    'glazed, the lower floors in grey sheathing, the neck cladding still in scaffold, one crane left, hoarding along ' +
    'the Boulevard, the forecourt and pool deck not yet built. Planned status shows the finished resort.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: { glass: '#2f66b0', coat: .45, stone: '#e8ecf2', podium: '#d4d6da', light: '#fff0dc' } });
    var PI = Math.PI, uc = R.status === 'uc', M = R.M;
    /* the guitar's own frame: s along its width (east-south-east, square to the Strip), w across (north-north-east) */
    var B = 20 * PI / 180, ax = [Math.cos(B), -Math.sin(B)], nx = [Math.sin(B), Math.cos(B)];
    function G(s, w) { return [s * ax[0] + w * nx[0], s * ax[1] + w * nx[1]]; }
    var D = 38, st = 3.3;

    /* ---- the outline of the body in its own plane (s east, z up), counter-clockwise ---- */
    var body = [
      [0, 14], [20, 14.5], [31, 16.5], [41, 21], [48.5, 28], [53.5, 37], [55.5, 47], [55, 57], [52.5, 66], [48, 74],
      [44.5, 81], [43.5, 89], [45, 97], [47.5, 106], [48.5, 116], [47.5, 126], [44.5, 136], [39, 145], [31.5, 151], [24, 152],
      [17.5, 149], [11.5, 142], [7.5, 134], [6, 126],
      [-6, 121], [-8.5, 125], [-13, 130.5], [-18.5, 136], [-24, 140], [-28.5, 141], [-31.5, 138], [-33, 131], [-33, 119], [-34, 108],
      [-37.5, 98], [-43, 89], [-48.5, 80], [-53, 70], [-55.5, 59], [-56, 47], [-54, 37], [-48.5, 28], [-41, 21], [-31, 16.5], [-20, 14.5]
    ];
    var guard = [[-8, 34], [4, 32], [15, 37], [22, 47], [25, 60], [23, 72], [28, 84], [36, 96], [40, 108], [39, 119],
      [32, 113], [23, 105], [13, 101], [6, 101], [-6, 101], [-14, 99], [-23, 93], [-29, 83], [-30, 71], [-26, 57], [-18, 44]];
    function clipZ(ring, zc, below) {
      var out = [], n = ring.length;
      for (var i = 0; i < n; i++) { var a = ring[i], b = ring[(i + 1) % n], ia = below ? a[1] <= zc : a[1] >= zc, ib = below ? b[1] <= zc : b[1] >= zc;
        if (ia) out.push(a); if (ia !== ib) { var t = (zc - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, zc]); } }
      return out.length >= 3 ? out : null;
    }
    function spans(ring, z) {
      var xs = [], n = ring.length;
      for (var i = 0; i < n; i++) { var a = ring[i], b = ring[(i + 1) % n]; if ((a[1] > z) !== (b[1] > z)) xs.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); }
      xs.sort(function (p, q) { return p - q; }); var o = []; for (var j = 0; j + 1 < xs.length; j += 2) o.push([xs[j], xs[j + 1]]); return o;
    }
    function circ(cs, cz, r, n) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * 2 * PI; o.push([cs + Math.cos(a) * r, cz + Math.sin(a) * r]); } return o; }
    /* a face of an outline in the plane w = wp, facing +n (sg 1) or -n (sg -1); u runs along the face */
    function face(ring, wp, sg, L) {
      var N = [nx[0] * sg, nx[1] * sg];
      K.triangulate(ring, []).forEach(function (t) {
        var ids = t.map(function (p) { var q = G(p[0], wp); return M.v(q[0], p[1], q[1], N[0], 0, -N[1], sg > 0 ? p[0] + 80 : 80 - p[0], p[1], L); });
        M.tri(ids[0], ids[1], ids[2], N[0], 0, -N[1]);
      });
    }
    function sides(ring, w0, w1, L) {
      var n = ring.length;
      for (var i = 0; i < n; i++) { var a = ring[i], b = ring[(i + 1) % n], ds = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(ds, dz); if (l < .05) continue;
        var ns = dz / l, nz = -ds / l, N = [ax[0] * ns, ax[1] * ns];
        var A0 = G(a[0], w0), A1 = G(a[0], w1), B1 = G(b[0], w1), B0 = G(b[0], w0);
        var q0 = M.v(A0[0], a[1], A0[1], N[0], nz, -N[1], 0, a[1], L), q1 = M.v(A1[0], a[1], A1[1], N[0], nz, -N[1], w1 - w0, a[1], L),
          q2 = M.v(B1[0], b[1], B1[1], N[0], nz, -N[1], w1 - w0, b[1], L), q3 = M.v(B0[0], b[1], B0[1], N[0], nz, -N[1], 0, b[1], L);
        M.quad(q0, q1, q2, q3, N[0], nz, -N[1]);
      }
    }
    function line(s0, z0, s1, z1, w, L, wd, ht) { var a = G(s0, w), b = G(s1, w); R.member([a[0], a[1], z0], [b[0], b[1], z1], wd, ht, L); }

    /* ---- looks: two blues of glass, the darker pickguard, white metal lines ---- */
    var Lg = R.facade('glass', { H: 152, lit: .14, coat: .5, albedo: '#2f6cc8', light: '#fff0dc', crown: 0 });
    var Lg2 = R.facade('glass', { H: 152, lit: .14, coat: .5, albedo: '#3aa8dc', light: '#fff0dc', crown: 0 });
    var Lgd = R.facade('glass', { H: 152, lit: .1, coat: .55, albedo: '#1c3a8c', light: '#fff0dc', crown: 0 });
    var Lwh = R.L.concrete(.12, '#f2f4f6'), Lsheath = R.facade('plain', { H: 15, color: '#fff0dc', albedo: '#c8c6c0' });

    /* ---- the base: five lower floors inside and under the bowl ---- */
    var baseR = [G(-27, -16), G(27, -16), G(27, 16), G(-27, 16)];
    if (uc) { R.walls(baseR, 0, 15, Lsheath, 0); R.cap(baseR, [], 15, R.L.roof(.3)); }
    else { R.walls(baseR, 0, 15, R.facade('glass', { H: 15, lit: .7, coat: .3, albedo: '#3a5070', light: '#fff0dc' }), 0); R.cap(baseR, [], 15, R.L.roof(.3));
      R.walls(K.offset(baseR, -.3), 5.6, 6.4, Lwh, 5.6); }

    /* ---- the body ---- */
    var b0 = body;
    face(b0, D / 2, 1, Lg); face(b0, -D / 2, -1, Lg); sides(b0, -D / 2, D / 2, Lg);
    [[D / 2 + .25, 1], [-D / 2 - .25, -1]].forEach(function (f) {
      var disc = circ(0, 62, 21, 32); face(disc, f[0], f[1], Lg2);
      face(guard, f[0] + .15 * f[1], f[1], Lgd);
      face([[-50, 52], [-38, 40], [-30, 52], [-36, 70], [-46, 74]], f[0], f[1], Lg2);
    });
    // white slab lines every floor across both faces and round the edge
    for (var z = 14 + st; z < 152; z += st) {
      spans(body, z).forEach(function (sp) {
        [D / 2 + .5, -D / 2 - .5].forEach(function (w) { line(sp[0] + .2, z, sp[1] - .2, z, w, Lwh, .14, .22); });
        [sp[0] - .15, sp[1] + .15].forEach(function (s) { var a = G(s, -D / 2), b = G(s, D / 2); R.member([a[0], a[1], z], [b[0], b[1], z], .3, .25, Lwh); });
      });
    }
    // the bright rim of each face outline
    [D / 2 + .3, -D / 2 - .3].forEach(function (w) { for (var i = 0; i < body.length; i++) { var a = body[i], c = body[(i + 1) % body.length]; line(a[0], a[1], c[0], c[1], w, Lwh, .55, .55); } });
    // the curved balcony stack up the east horn
    for (var zb = 98; zb < 150; zb += st) { var sp2 = spans(body, zb); if (!sp2.length) continue; var sE = sp2[sp2.length - 1][1];
      var p0 = G(sE + 1.4, 0); R.box(p0[0], p0[1], zb - .25, 2.8, D - 8, .3, -B, Lwh, Lwh);
      var g0 = G(sE + 2.7, -D / 2 + 5), g1 = G(sE + 2.7, D / 2 - 5); R.member([g0[0], g0[1], zb + .55], [g1[0], g1[1], zb + .55], .06, 1.0, R.L.glassRoof('#dfe8f0', .06)); }

    /* ---- the neck: white, proud of both faces, six strings, frets; rising to 201 m ---- */
    var nkW = 12, top = 201, Lnk = R.L.concrete(.1, '#f2f4f7');
    [[1], [-1]].forEach(function (f) { var sg = f[0], wf = sg * (D / 2 + 1.4);
      var c = G(0, wf); R.box(c[0], c[1], 40, nkW, 2.8, 126 - 40, -B, Lnk, Lwh);
      var Lstr = R.L.mat('#6c727c'), Lfr = R.L.mat('#8a929e');
      for (var s = 0; s < 6; s++) { var ss = -4.2 + s * 1.68; line(ss, 40, ss, 126, sg * (D / 2 + 2.95), Lstr, .2, .2); line(ss, 126, ss, 184, sg * 5.2, Lstr, .2, .2); }
      for (var fz = 48; fz < 183; fz += 7) line(-nkW / 2 + .4, fz, nkW / 2 - .4, fz, fz < 126 ? sg * (D / 2 + 2.9) : sg * 5.15, Lfr, .3, .12); });
    // the free neck above the body, then the headstock: a Strat-style paddle flaring to the east, six tuning pegs a side
    var hs0 = 184, nd = 10;
    var nc = G(0, 0); R.box(nc[0], nc[1], 120, nkW, nd, hs0 - 120, -B, Lnk, Lwh);
    var head = [[-6, hs0], [6, hs0], [8, hs0 + 2], [12.5, hs0 + 4.5], [14.5, hs0 + 8.5], [13.5, hs0 + 13], [10, top - 1.2], [5, top], [-2.5, top - .4],
      [-6, top - 2.5], [-6.6, hs0 + 9], [-6, hs0 + 4]];
    face(head, nd / 2, 1, Lnk); face(head, -nd / 2, -1, Lnk); sides(head, -nd / 2, nd / 2, Lnk);
    [nd / 2 + .15, -nd / 2 - .15].forEach(function (w) { for (var i = 0; i < head.length; i++) { var a = head[i], b = head[(i + 1) % head.length]; line(a[0], a[1], b[0], b[1], w, R.L.mat('#c8ccd2'), .35, .35); } });
    for (var t = 0; t < 6; t++) { var tz = hs0 + 2.2 + t * 2.1, ts = 9.5 + Math.sin(t / 5 * Math.PI) * 2.4; [1, -1].forEach(function (sg) {
      var a = G(ts, sg * nd / 2), b = G(ts, sg * (nd / 2 + 1.6)); R.member([a[0], a[1], tz], [b[0], b[1], tz], .9, .9, R.L.mat('#9aa0a8')); }); }
    // the strings run on up the free neck into the headstock
    [1, -1].forEach(function (sg) { for (var s2 = 0; s2 < 6; s2++) { var ss = -4.2 + s2 * 1.68; line(ss, hs0, ss + 1.5 * s2, hs0 + 2.2 + s2 * 2.1, sg * (nd / 2 + .2), R.L.mat('#6c727c'), .2, .2); } });
    if (uc) {   // neck cladding still in scaffold toward the top
      R.scaffold([G(-nkW / 2, -nd / 2), G(nkW / 2, -nd / 2), G(nkW / 2, nd / 2), G(-nkW / 2, nd / 2)], 160, 182, { off: .8, k: .25 });
    }

    /* ---- the Mirage tri-tower, kept and re-windowed, on its real footprint ---- */
    var tri = K.orient([[-323.0, -12.8], [-323.3, -20.5], [-329.1, -20.4], [-329.3, -26.3], [-323.5, -26.4], [-323.8, -34.5], [-235.3, -37.1], [-222.6, -42.3],
      [-154.4, -111.9], [-148.8, -106.5], [-144.8, -110.6], [-140.6, -106.6], [-144.9, -103.3], [-139.1, -97.2], [-203.7, -29.9], [-203.3, -23.9],
      [-135.4, 39.9], [-140.9, 46.0], [-136.7, 49.7], [-140.8, 54.1], [-145.0, 50.5], [-150.2, 56.3], [-164.2, 43.1], [-167.5, 46.4], [-181.4, 33.0],
      [-178.3, 29.7], [-220.5, -10.4], [-228.0, -12.9], [-256.1, -14.0]], true);
    var casino = K.orient([[-179.1, 238.8], [-181.3, 147.1], [-190.2, 147.2], [-190.5, 129.4], [-209.1, 130.3], [-216.5, 148.0], [-249.0, 149.0], [-248.7, 156.8],
      [-243.7, 156.5], [-243.3, 176.1], [-390.0, 179.8], [-391.7, 115.1], [-306.7, 112.7], [-307.8, 57.4], [-324.5, 57.8], [-324.1, 68.4], [-328.4, 68.5],
      [-327.7, 91.0], [-404.1, 92.9], [-404.0, 96.4], [-413.1, 102.2], [-412.9, 111.1], [-415.1, 112.4], [-413.3, 116.2], [-417.0, 118.2], [-413.3, 125.5],
      [-419.3, 128.8], [-412.9, 141.2], [-430.5, 150.5], [-422.2, 167.0], [-439.1, 175.5], [-441.2, 171.8], [-447.7, 174.9], [-452.0, 167.1], [-458.4, 170.8],
      [-461.0, 166.4], [-482.5, 177.7], [-547.9, 50.8], [-484.8, 18.2], [-476.5, 34.5], [-454.8, 23.1], [-450.5, 31.6], [-444.3, 32.6], [-440.0, 34.6],
      [-433.6, 40.3], [-424.9, 40.0], [-425.2, 34.0], [-358.5, 31.6], [-359.4, -9.2], [-341.2, -9.8], [-341.3, -11.8], [-334.4, -12.1], [-334.9, -24.9],
      [-389.2, -23.2], [-389.8, -48.2], [-399.4, -48.0], [-398.9, -18.2], [-425.7, -17.4], [-426.4, -36.4], [-484.7, -35.1], [-484.0, -17.7], [-508.0, -17.4],
      [-510.0, -78.4], [-484.2, -79.2], [-483.7, -63.6], [-427.1, -64.7], [-427.3, -82.6], [-400.6, -83.0], [-400.0, -57.0], [-323.3, -58.8], [-323.3, -61.3],
      [-300.7, -61.4], [-297.2, -63.2], [-294.0, -63.6], [-277.7, -80.8], [-266.5, -80.9], [-266.2, -110.7], [-259.7, -111.1], [-260.2, -154.2], [-251.5, -154.2],
      [-251.0, -135.8], [-242.7, -136.0], [-243.3, -162.3], [-249.3, -162.2], [-249.7, -174.2], [-239.9, -174.5], [-239.9, -172.6], [-140.9, -175.3],
      [-140.2, -147.2], [-106.7, -148.3], [-107.4, -176.5], [-102.6, -176.7], [-102.7, -180.3], [-95.1, -180.6], [-94.9, -177.0], [-88.2, -177.2], [-87.8, -156.2],
      [-84.6, -156.4], [-84.4, -149.2], [-49.1, -150.3], [-36.7, -136.5], [-51.9, -121.3], [-47.3, -116.1], [-47.3, -111.9], [-52.9, -112.2], [-53.2, -82.2],
      [-61.8, -81.6], [-61.7, -49.7], [-65.2, -49.6], [-64.3, -11.5], [-61.7, -11.5], [-60.0, 15.0], [-55.5, 14.9], [-55.2, 32.7], [-50.2, 32.7], [-50.6, 52.0],
      [-45.2, 52.3], [-45.4, 62.1], [-58.4, 62.0], [-57.8, 87.5], [-70.3, 87.0], [-69.8, 82.2], [-92.7, 82.1], [-101.2, 77.3], [-117.2, 72.4], [-127.9, 83.1],
      [-129.1, 90.9], [-136.4, 92.5], [-130.9, 237.9]], true);
    var casH = 17;
    var cfp = R.fp(casino, { h: casH, kind: 'casino', holes: [] });
    R.mass(cfp, { facade: 'stone', style: 1, lit: .12, albedo: '#d9ccb2', wash: .6, crown: 0, cornice: { h: 1.2, out: .6 }, parapet: 1.2, plant: .8, skylights: 2,
      podium: { h: 5.5, facade: 'podium', color: '#ffe0b8' }, frontage: uc ? .1 : .45, clear: [[-230, -30, 110]] });
    // the roofscape: the rainforest atrium's glass dome at the tower's entrance, the theatre and convention blocks standing
    // higher, banks of roof plant (assumed layout, after aerial views of the Mirage)
    R.lathe(-120, 8, [[24, casH], [24, casH + 3], [20, casH + 9], [12, casH + 14], [.5, casH + 16]], 32, R.L.glassRoof('#cfe0d8', .25));
    R.cyl(-120, 8, 24.4, casH, casH + 3.2, 32, R.L.mat('#e8e2d6'));
    var th = R.fp(K.rect(-300, 140, 72, 48, 0), { h: 32, b: casH, kind: 'casino' });
    R.mass(th, { facade: 'stone', lit: 'blank', albedo: '#d4c6aa', wash: .5, crown: 0, parapet: 1, plant: .6, cornice: { h: 1, out: .5 } });
    var cv = R.fp(K.rect(-445, 95, 70, 56, .46), { h: 26, b: casH, kind: 'casino' });
    R.mass(cv, { facade: 'stone', lit: 'blank', albedo: '#d8ccb2', wash: .5, crown: 0, parapet: 1, plant: .7 });
    var sb = R.fp(K.rect(-100, -150, 70, 34, 0), { h: 23, b: casH, kind: 'casino' });
    R.mass(sb, { facade: 'stone', lit: 'blank', albedo: '#d8ccb2', wash: .5, crown: 0, parapet: 1, plant: .8 });
    R.canopy(K.rect(-58, 12, 16, 40, 0), 6.5, 7.6, { color: '#fff0dc', soffit: .9, pool: .2 });
    var tfp = R.fp(tri, { h: 98, b: casH, kind: 'hotel' });
    R.mass(tfp, { facade: 'stone', lit: 'blank', albedo: '#ece8de', wash: .7, crown: 0, parapet: 3, plant: .5, fb: 0 });
    var Lgold = R.facade('glass', { H: 2.2, lit: .18, coat: .45, albedo: '#dca545', light: '#fff0dc', crown: 0 });
    for (var zf = casH + 2.2; zf < 92; zf += 3.25) R.walls(K.offset(tri, -.18), zf, zf + 2.15, Lgold, zf);
    // white wing ends and a white band at the crown, as in the renderings
    R.walls(K.offset(tri, -.3), 93, 95.2, Lwh, 93);
    if (uc) R.hoist(-150, -108, casH, 96, -PI / 4);
    // HARD ROCK in raised letters across the top of the tri-tower's north-east wing, facing the Strip (as in the renderings)
    var wa = [-203.3, -23.9], wb = [-135.4, 39.9], wr = Math.atan2(wb[1] - wa[1], wb[0] - wa[0]);
    R.letters3D((wa[0] + wb[0]) / 2 + Math.sin(wr) * .5, (wa[1] + wb[1]) / 2 - Math.cos(wr) * .5, 84.5, 7.5, wr, { name: 'HARD ROCK', style: 'lit', color: '#ffffff', k: 1.4, depth: .5, out: .4 });

    /* ---- the forecourt on the Boulevard, the pool deck to the south ---- */
    var fore = [G(-46, -60), G(50, -60), G(50, 60), G(-46, 60)];
    if (uc) {
      R.pad(fore, { color: '#5a5048', feather: 14 });
      R.hoarding([[24, -140], [31, -94], [59, -3], [90, 70]], { open: true, h: 2.6, spacing: 12, color: '#2a2622' });
      var hp = G(-nkW / 2 - 1, nd / 2); R.hoist(hp[0], hp[1], 140, 182, -B);
      R.machine('mixer', 40, 40, 1.2); R.machine('truck', 30, -48, .3); R.machine('loader', -70, -60, 2.4); R.machine('excavator', -90, 110, 1.0);
      for (var m = 0; m < 8; m++) R.box(-80 + (m % 4) * 8, -70 + Math.floor(m / 4) * 5, 0, 6.5, 2.2, 1.2, PI / 2 - B, R.L.paint('#6a5a4a', .02), R.L.paint('#8a7a62', .02));
      for (m = 0; m < 4; m++) R.box(-60 + m * 7, 95, 0, 6.1, 2.5, 2.6, 0, R.L.paint('#c9ccd0', .04), R.L.paint('#9a9da2', .02));
      R.site(K.offset(fore, -30), { feather: 14, pad: false });
    } else {
      R.lawn(fore, [baseR.slice().reverse()], .12, '#4a6040');
      var deck = [G(-44, -70), G(44, -70), G(44, -26), G(-44, -26)];
      R.deck(deck, [], 1.2, .02, '#c8bca6'); R.walls(deck, 0, 1.2, R.L.concrete(.1, '#e8e4dc'), 0);
      var pl = [G(-34, -62), G(34, -62), G(34, -36), G(-34, -36)]; R.pool(pl, 1.22, { halo: .14 }); R.loungers(pl, 1.22, { spacing: 2.6 });
      R.trees([G(-40, -66), G(-40, -32), G(40, -66), G(40, -32), G(0, -68), G(-20, -68), G(20, -68)].map(function (p) { return { x: p[0], y: p[1] }; }), 'palm', { h: 11, y0: 1.2 });
      R.treeRow([[24, -140], [31, -94], [59, -3], [90, 70]], 12, 'palm', { h: 13 });
      R.site(K.offset(fore, -30), { feather: 14, pad: false });
    }
    return R.finish();
  }
});
