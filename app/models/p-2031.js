/* Sunset Station Renovations (id 2031), Tourism, Under Construction. Pictures: _photos/2031/gallery-1.jpg (inside: the new
   sportsbook, a round centre bar under a big ring of video walls), _photos/2031/gallery-2.jpg (inside: a round bar under
   a mirrored ceiling with stained glass arches). Both are interiors of the casino that already stands. */
VDMModels.define('2031', {
  name: 'Sunset Station Renovations',
  archetype: 'renovation',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  note: 'GRADE A for what is shown, with a known gap. The renovation is inside the casino that already stands: "a new ' +
    'sportsbook, a country western bar, a Mexican restaurant, and a redesigned center bar" (project record); both pictures ' +
    'are interiors and no outside work was found published (searched 2026-12-18 and 2026-12-22). So the finished project ' +
    'is the resort as it stands, and the finished form is its outline round the main building (traced from the map data ' +
    'that the city layer draws, about 310 x 375 m south of the map point; nothing is cleared). The old work yard in the ' +
    'car park is gone (design first). Known gap: the city layer draws Sunset Station as one low flat block, without its ' +
    '21-storey, 230 ft hotel tower (Wikipedia, read 2026-12-22) or the domed towers over the casino and porte-cochere ' +
    'that architectural guides describe; a hand-built likeness of the resort needs a picture of the building to place ' +
    'the tower, which was not available to this builder.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc', material: 'stucco' });
    R.site(K.rect(14, -133, 310, 375, 0), { pad: false, halo: .06 });
    return R.finish();
  }
});
