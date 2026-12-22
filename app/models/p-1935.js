/* Harry Reid Baggage Claim Renovation (id 1935), Tourism, Under Construction. Picture: _photos/1935/hero.png (only the
   airport's name on a blue band). Research (see notes-E.md): the $31 million federal grant (2023) pays to replace eight of
   the 16 baggage carousels in Terminal 1 and upgrade Terminal 3's baggage controls; the airport reported the wider
   baggage system work finished in October 2026. All of it is inside the terminals. */
VDMModels.define('1935', {
  name: 'Harry Reid Baggage Claim Renovation',
  archetype: 'renovation (works inside an existing terminal)',
  status: 'Under Construction',
  clear: 0,
  rot: 0,
  offset: [-888, 343],
  note: 'The work is inside Terminal 1 (new carousels) and Terminal 3 (baggage controls), and the airport reported the ' +
    'baggage work finished in October 2026, so nothing of it shows from outside. The map point lies on the D gates ' +
    'concourse, airside, where no baggage claim is; the model is moved about 950 m west to the landside of Terminal 1 ' +
    '(the terminal building is the Guide\'s), beside the arrivals kerb by the baggage claim: a small contractor\'s yard ' +
    'being cleared at the end of the job, about 30 x 16 m, with two containers, a site cabin, a skip, carousel crates and ' +
    'a forklift. Nothing is cleared. The yard\'s exact place is assumed.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff0dc' });
    var PI = Math.PI, i;
    var yard = K.rect(0, 0, 30, 16, 0);
    R.cap(yard, [], .12, R.L.concrete(.03, '#7a746a'));
    R.hoarding(yard, { h: 2.0, spacing: 10, color: '#1e3a6a' });
    R.box(-9, 4, .12, 6.1, 2.44, 2.6, 0, R.L.paint('#2a5a8a', .06), R.L.paint('#2a5a8a', .04));
    R.box(-9, -1.5, .12, 6.1, 2.44, 2.6, 0, R.L.paint('#8a3a2a', .06), R.L.paint('#8a3a2a', .04));
    R.box(2, 4.5, .12, 7, 2.8, 2.7, 0, R.L.paint('#d8d6d0', .06), R.L.paint('#8a8a86', .03));
    R.box(2, 3.08, 1.3, 4.6, .05, .9, 0, R.L.light('#ffe6c4', .8));
    R.box(10, 3, .12, 5.4, 2.4, 1.6, 0, R.L.paint('#c4a020', .08), R.L.paint('#3a3a36', .02));
    for (i = 0; i < 4; i++) R.box(-1 + (i % 2) * 4.2, -4 - Math.floor(i / 2) * 2.4, .12, 3.6, 1.8, 1.4, 0, R.L.paint('#9a8a70', .04), R.L.paint('#b8a888', .04));
    R.machine('loader', 9, -4, PI * .9, { color: '#d27a10' });
    R.floodlight(-15.5, -8.5, { h: 6, aim: PI * .25, k: .08 });
    R.site(K.rect(0, 0, 34, 20, 0), { feather: 4, pad: false });
    return R.finish();
  }
});
