/* The names of real businesses on their buildings: one lit sign board for each named place of the map data, close up.
 * Load after buildings.js (it hands over the places: VDM.buildings.places(), see placeRecord in buildings.worker.js).
 * &signs=0 turns it off.
 *
 * What is shown: the map data's own name (OpenStreetMap, as loaded that day) of a food place, shop, bank, fuel station, cinema or
 * hotel that stands IN a building with a front wall. The board itself is plain, except for the chains in CHAINS below: these carry a
 * likeness of their own sign (its colours, letters and mark), each drawn after a dated picture or sign maker's drawing.
 * Left out: a place only beside a building, a house, a name that is no name (readName), a place whose own spot is not along the
 * front wall (SIDE) unless it is the only one in its building, a spot on ground that a landmark or a project has cleared, and everything inside the Guide's box.
 *
 * How it draws: ONE mesh, one material, two textures. The buffers are made once at their full size (MAX boards of 20 corners) and
 * written over in place. The names are an atlas written with a 2D canvas, one channel (letter or no letter), a name once. The chains'
 * signs are a second, small atlas in colour (SHEET), painted once, only when the first chain comes into view: 1024 x 512, on a phone
 * 512 x 256. (One big atlas in colour instead would cost four times the memory of the names.)
 * No board in view, or the camera too far: nothing is drawn at all. It is worked out again when the near tiles or the cleared
 * ground have changed or the camera has moved on, at most once every GAP ms, never every frame.
 *
 * Light (base/LOOK.md): the board is lit by the Guide's sky light and glows by its own numbers; haze and tone mapping are the Guide's.
 * It is blended and writes no depth, so the sun pass reads the wall right behind it (same facing, a hand's width away), and it keeps
 * the alpha that is there (the sun pass's roof mark). It tests depth, so a building in front hides it. It casts no shadow.
 *
 * A CHAIN'S OWN SIGN: one entry in CHAINS, with its source and the day it was looked at. A chain with no source seen stays plain.
 *
 * VDM.signs = { stats, boards(), refresh(), sheet() (the canvas with the chains' signs), chainOf(record) }.
 */
(function () {
  'use strict';
  var Q0 = new URLSearchParams(location.search);
  if (Q0.get('signs') === '0' || !window.VDM || !VDM.use) return;

  /* ---------- the chains' own signs ----------
     SIGN: one picture each, painted in a frame 100 high and `w` wide; what is not painted stays clear, so the wall shows between letters.
     px: its height on the sheet. glow: [of dark colours, of light colours]. side: the colour of a box's own sides, only for a sign that IS a flat box.
     Simple likenesses in plain canvas shapes and the page's own system fonts; nothing is loaded. */
  var SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif', SLAB = 'Rockwell, "Roboto Slab", Georgia, "Times New Roman", serif', PEN = '"Brush Script MT", "Snell Roundhand", "Segoe Script", cursive';
  /* one word from x0 to x1, standing on `base`, capitals `cap` high. o: fill, fat (extra weight, a line round the letters in the same colour), edge + ew (an outline), font, it (slanted) */
  function word(g, s, x0, x1, base, cap, o) {
    g.save(); g.font = (o.it ? 'italic ' : '') + (o.font === PEN ? '400' : '700') + ' 100px ' + (o.font || SANS); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    var w = Math.max(20 * s.length, Math.min(130 * s.length, g.measureText(s).width || 60 * s.length));
    g.translate(x0, base); g.scale((x1 - x0) / w, cap / 71.6);
    if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = o.ew + (o.fat || 0); g.strokeText(s, 0, 0); }
    if (o.fat) { g.strokeStyle = o.fill; g.lineWidth = o.fat; g.strokeText(s, 0, 0); }
    g.fillStyle = o.fill; g.fillText(s, 0, 0); g.restore();
  }
  function poly(g, fill, p) { g.fillStyle = fill; g.beginPath(); for (var i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill(); }
  function oval(g, fill, x, y, rx, ry, turn) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, turn || 0, 0, 2 * Math.PI); g.fill(); }
  function round(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function arches(g, x, k) {   // 114 wide, 100 high at k = 1
    g.save(); g.translate(x, 0); g.scale(k, k); g.fillStyle = '#FFC72C';
    [0, 50].forEach(function (d) { g.beginPath(); g.moveTo(d, 100); g.bezierCurveTo(d, 42, d + 14, 0, d + 32, 0); g.bezierCurveTo(d + 50, 0, d + 64, 42, d + 64, d ? 100 : 93); g.lineTo(d + 50, d ? 100 : 93); g.bezierCurveTo(d + 50, 42, d + 41, 7, d + 32, 7); g.bezierCurveTo(d + 23, 7, d + 14, 42, d + 14, 100); g.closePath(); g.fill(); }); g.restore();
  }
  var SIGN = {
    depot: { w: 1190, px: 62, glow: [0.38, 0.38], draw: function (g) { var o = { fill: '#F45A00', fat: 5, edge: '#2a1a12', ew: 8, font: SLAB }; word(g, 'THE', 12, 280, 90, 80, o); word(g, 'HOME', 345, 725, 90, 80, o); word(g, 'DEPOT', 790, 1178, 90, 80, o); } },
    walmart: { w: 410, px: 112, glow: [0.42, 0.95], side: [0, 0.05, 0.4, 0], draw: function (g) { g.fillStyle = '#0053E2'; g.fillRect(-1, -1, 420, 102); word(g, 'Walmart', 22, 258, 71, 45, { fill: '#fff', fat: 5 });
      g.strokeStyle = '#FFC220'; g.lineCap = 'round'; g.lineWidth = 12; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; g.beginPath(); g.moveTo(348 + 16 * Math.sin(a), 50 - 16 * Math.cos(a)); g.lineTo(348 + 32 * Math.sin(a), 50 - 32 * Math.cos(a)); g.stroke(); } } },
    costco: { w: 400, px: 96, glow: [0.95, 0.95], draw: function (g) { word(g, 'COSTCO', 6, 390, 63, 57, { fill: '#E31837', fat: 7, it: 1 }); word(g, 'WHOLESALE', 112, 384, 97, 24, { fill: '#0E68B8', fat: 5, it: 1 }); g.fillStyle = '#0E68B8'; for (var i = 0; i < 3; i++) g.fillRect(4, 73 + 9 * i, 100, 6.5); } },
    cvs: { w: 716, px: 68, glow: [0.6, 0.8], draw: function (g) { var r = '#E01F33'; g.fillStyle = r; g.beginPath(); g.moveTo(50, 80); g.lineTo(6, 37); g.bezierCurveTo(-4, 24, 6, 14, 18, 3); g.bezierCurveTo(30, -2, 40, 4, 50, 15); g.bezierCurveTo(60, 4, 70, -2, 82, 3); g.bezierCurveTo(94, 14, 104, 24, 94, 37); g.closePath(); g.fill();
      word(g, 'CVS', 110, 317, 78, 74, { fill: r, fat: 5 }); word(g, 'pharmacy', 340, 712, 78, 66, { fill: r }); } },
    seven: { w: 330, px: 112, glow: [0.45, 0.7], draw: function (g) { [['#F58220', 40, 0, 290], ['#00704A', 55, 0, 310], ['#EE2526', 71, 0, 330]].forEach(function (s) { g.fillStyle = s[0]; g.fillRect(s[2], s[1], s[3], 8); });
      var X = 118; function shield(d, fill) { g.fillStyle = fill; g.beginPath(); g.moveTo(X + 8 + d, d); g.lineTo(X + 86 - d, d); g.quadraticCurveTo(X + 94 - d, d, X + 93 - d, 8 + d); g.lineTo(X + 85 - d, 94 - d); g.quadraticCurveTo(X + 84 - d, 100 - d, X + 77 - d, 100 - d); g.lineTo(X + 17 + d, 100 - d); g.quadraticCurveTo(X + 10 + d, 100 - d, X + 9 + d, 94 - d); g.lineTo(X + 1 + d, 8 + d); g.quadraticCurveTo(X + d, d, X + 8 + d, d); g.closePath(); g.fill(); }
      shield(0, '#fff'); shield(2, '#00704A'); shield(4, '#fff');
      g.fillStyle = '#F58220'; g.beginPath(); g.moveTo(X + 17, 11); g.lineTo(X + 66, 11); g.quadraticCurveTo(X + 52, 18, X + 45, 31); g.lineTo(X + 17, 31); g.closePath(); g.fill();
      g.fillStyle = '#EE2526'; g.beginPath(); g.moveTo(X + 78, 11); g.lineTo(X + 78, 31); g.quadraticCurveTo(X + 63, 36, X + 60, 51); g.lineTo(X + 39, 51); g.quadraticCurveTo(X + 44, 18, X + 78, 11); g.closePath(); g.fill(); g.fillRect(X + 37, 73, 21, 18);
      word(g, 'ELEVEn', X + 15, X + 79, 70, 15, { fill: '#00704A', fat: 5 }); } },
    mcd: { w: 480, px: 112, glow: [0.9, 0.95], draw: function (g) { arches(g, 2, 1); word(g, 'McDonald\u2019s', 142, 474, 78, 42, { fill: '#fff', fat: 7, edge: '#6a6a66', ew: 7 }); } },
    mcdMark: { w: 118, px: 112, glow: [0.9, 0.95], draw: function (g) { arches(g, 2, 1); } },
    subway: { w: 430, px: 80, glow: [0.45, 0.95], side: [0.01, 0.12, 0.03, 0], draw: function (g) { g.fillStyle = '#00803A'; g.fillRect(-1, -1, 440, 102); word(g, 'SUB', 52, 208, 77, 52, { fill: '#FFC20D', fat: 5 }); word(g, 'WAY', 214, 380, 77, 52, { fill: '#fff', fat: 5 });
      poly(g, '#FFC20D', [18, 71, 38, 55, 38, 64.5, 60, 64.5, 60, 78, 38, 78, 38, 87]); poly(g, '#fff', [412, 32, 392, 16, 392, 25.5, 366, 25.5, 366, 39, 392, 39, 392, 48]); } },
    burger: { w: 92, px: 128, glow: [0.12, 0.25], draw: function (g) { function bun(d, c) { g.fillStyle = c; g.beginPath(); g.moveTo(d, 30); g.bezierCurveTo(d + 6, 4 + d, 28, d, 46, d); g.bezierCurveTo(64, d, 86 - d, 4 + d, 92 - d, 30); g.lineTo(92 - d, 78); g.bezierCurveTo(90 - d, 98 - d, 66, 100 - d, 46, 100 - d); g.bezierCurveTo(26, 100 - d, 2 + d, 98 - d, d, 78); g.closePath(); g.fill(); }
      bun(0, '#a9a9a9'); bun(2, '#fff'); g.fillStyle = '#FF8732'; g.beginPath(); g.moveTo(6, 30); g.bezierCurveTo(10, 11, 28, 5, 46, 5); g.bezierCurveTo(64, 5, 82, 11, 86, 30); g.closePath(); g.fill(); g.beginPath(); g.moveTo(6, 80); g.lineTo(86, 80); g.bezierCurveTo(84, 95, 66, 95, 46, 95); g.bezierCurveTo(26, 95, 8, 95, 6, 80); g.closePath(); g.fill();
      word(g, 'BURGER', 7, 85, 50.5, 15.5, { fill: '#D62300', fat: 6 }); word(g, 'KING', 7, 85, 76.5, 22, { fill: '#D62300', fat: 6 }); } },
    chick: { w: 100, px: 112, glow: [0.4, 0.75], side: [0.55, 0.01, 0.03, 0], draw: function (g) { g.fillStyle = '#D5132E'; g.fillRect(-1, -1, 102, 102); [[18, 30, 6, 8, -0.8], [34, 20, 7, 12.5, -0.4], [58, 13, 8, 15, 0.12], [84, 23, 17, 10, -0.6]].forEach(function (e) { oval(g, '#fff', e[0], e[1], e[2], e[3], e[4]); });
      poly(g, '#fff', [74, 56, 88, 64, 73, 71]); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 9.5; g.beginPath(); g.moveTo(5, 106); g.bezierCurveTo(8, 72, 28, 41, 52, 38); g.bezierCurveTo(76, 38, 70, 76, 44, 106); g.moveTo(35, 74); g.bezierCurveTo(24, 84, 26, 95, 36, 104); g.stroke(); oval(g, '#fff', 53, 57, 4.5, 5.5, 0.4); } },
    canes: { w: 212, px: 112, glow: [0.45, 0.85], draw: function (g) { oval(g, '#111', 106, 52, 105, 47, -0.03); oval(g, '#D21F2B', 106, 52, 100, 42.5, -0.03);
      oval(g, '#111', 116, 85, 72, 14.5); oval(g, '#F3C21F', 116, 85, 69, 11.5); word(g, 'CHICKEN FINGERS', 62, 170, 89.5, 9.5, { fill: '#111', fat: 6 });
      word(g, 'Raising', 78, 150, 24, 15, { fill: '#FFE12E', font: PEN, fat: 3 }); g.save(); g.translate(8, 80); g.rotate(-0.13); word(g, 'Cane\u2019s', 6, 188, 0, 52, { fill: '#fff', fat: 4, edge: '#111', ew: 14, font: PEN }); g.restore(); } },
    dutch: { w: 320, px: 104, glow: [0.5, 0.85], draw: function (g) { var o = { fill: '#fff', fat: 6, edge: '#005B96', ew: 11 }; word(g, 'D', 4, 42, 50, 46, o); word(g, 'UTC', 48, 141, 50, 37, o); word(g, 'H', 146, 173, 50, 46, o); word(g, 'B', 187, 219, 50, 46, o); word(g, 'ROS', 225, 314, 50, 37, o);
      [['#FDE021', 59], ['#D7282F', 70], ['#005B96', 81]].forEach(function (s) { g.fillStyle = s[0]; g.fillRect(2, s[1], 262, 11.2); }); for (var i = 0; i < 7; i++) oval(g, '#FDE021', 281 + 21 * Math.cos(i * 0.9), 77 + 9 * Math.sin(i * 0.9), 13, 12); word(g, 'Coffee', 254, 310, 85, 24, { fill: '#C8242B', font: PEN, fat: 5 }); } },
    dutchMark: { w: 76, px: 112, glow: [0.5, 0.85], draw: function (g) { var p = [17, 3, 7, 19, 11, 27, 31, 38, 23, 47, 26, 47.5, 20, 54, 1, 59, 18, 67, 23, 62, 18, 98, 28, 99, 48, 99, 57, 97, 52, 62, 58, 76, 65, 60, 50, 46, 54, 46, 45, 36, 74, 19, 57, 11, 38, 31, 36, 29, 34, 31]; poly(g, '#fff', p); g.strokeStyle = '#005B96'; g.lineJoin = 'miter'; g.lineWidth = 3; g.stroke(); } },
    wells: { w: 480, px: 88, glow: [0.5, 0.95], side: [0.045, 0.045, 0.05, 0], draw: function (g) { g.fillStyle = '#3f3f42'; g.fillRect(-1, -1, 490, 102); g.fillStyle = '#FFCD41'; g.fillRect(-1, 70, 490, 6); g.fillStyle = '#D71E28'; g.fillRect(-1, 76, 490, 26); word(g, 'WELLS', 40, 238, 54, 38, { fill: '#fff', fat: 4, font: SLAB }); word(g, 'FARGO', 258, 440, 54, 38, { fill: '#fff', fat: 4, font: SLAB }); } },
    bestbuy: { w: 210, px: 104, glow: [0.42, 0.95], side: [0, 0.06, 0.45, 0], draw: function (g) { g.fillStyle = '#0A4ABF'; g.fillRect(-1, -1, 220, 102); word(g, 'BEST', 20, 156, 47, 34, { fill: '#fff', fat: 6 }); word(g, 'BUY', 20, 136, 88, 34, { fill: '#fff', fat: 6 });
      poly(g, '#FFE000', [144, 78, 152, 68, 192, 68, 192, 92, 152, 92, 144, 85]); oval(g, '#222', 151, 80, 2, 2); } },
    target: { w: 100, px: 112, glow: [0.5, 0.8], draw: function (g) { oval(g, '#CC0000', 50, 50, 49, 49); g.save(); g.globalCompositeOperation = 'destination-out'; oval(g, '#000', 50, 50, 33, 33); g.restore(); oval(g, '#CC0000', 50, 50, 16.5, 16.5); } },
    star: { w: 100, px: 128, glow: [0.35, 0.75], draw: function (g) { var G = '#00704A', W = '#fff', i, k; oval(g, '#111', 50, 50, 50, 50); oval(g, G, 50, 50, 48, 48); g.save(); g.beginPath(); g.arc(50, 50, 48, 0, 7); g.clip();
      g.lineCap = 'butt'; for (k = -1; k < 2; k += 2) { poly(g, W, [50 + k * 47, 24, 50 + k * 29, 33, 50 + k * 35, 48, 50 + k * 49, 50, 50 + k * 40, 38]); g.strokeStyle = W; g.lineWidth = 3.4; for (i = 0; i < 6; i++) { g.beginPath(); g.arc(50 + k * 50, 104, 16 + i * 6.3, Math.PI * (k > 0 ? 1.04 : 1.55), Math.PI * (k > 0 ? 1.45 : 1.96)); g.stroke(); } }
      poly(g, W, [30, 29, 28, 17, 36, 21, 40, 14, 45, 20, 50, 15, 55, 20, 60, 14, 64, 21, 72, 17, 70, 29, 50, 25]); poly(g, W, [50, 3, 52, 8, 57, 8.5, 53, 12, 54.5, 17, 50, 14, 45.5, 17, 47, 12, 43, 8.5, 48, 8]);
      g.fillStyle = W; g.beginPath(); g.moveTo(50, 26); g.bezierCurveTo(70, 26, 73, 44, 72, 58); g.bezierCurveTo(71, 72, 80, 82, 78, 100); g.lineTo(22, 100); g.bezierCurveTo(20, 82, 29, 72, 28, 58); g.bezierCurveTo(27, 44, 30, 26, 50, 26); g.fill();
      g.strokeStyle = G; g.lineWidth = 2.6; for (k = -1; k < 2; k += 2) for (i = 0; i < 3; i++) { g.beginPath(); g.moveTo(50 + k * (9 + i * 4), 32 + i * 2); g.bezierCurveTo(50 + k * (17 + i * 5), 50, 50 + k * (6 + i * 5), 66, 50 + k * (13 + i * 6), 100); g.stroke(); }
      oval(g, W, 50, 44, 9, 12); g.fillStyle = G; g.fillRect(43.5, 41, 5, 1.8); g.fillRect(51.5, 41, 5, 1.8); g.fillRect(47, 50, 6, 1.8); g.beginPath(); g.moveTo(50, 60); g.lineTo(60, 102); g.lineTo(40, 102); g.closePath(); g.fillStyle = W; g.fill(); g.restore(); } }
  };
  /* CHAINS: which place of the map data gets which sign. names: the WHOLE name as chainKey() gives it, never a part of one ("Target Optical",
     "Walmart Pharmacy", "Costco Gasoline" stay plain). is: what the map data must say the place is. pics: the whole sign, then the mark alone
     where the chain hangs it alone. tall: the sign's height in metres at most (as large as the wall takes, like the plain boards).
     source: where the picture or drawing was seen; date: of the source; every one was opened and looked at on 2026-12-24. */
  var CHAINS = {
    'The Home Depot': { names: ['the home depot', 'home depot'], is: 'store', pics: ['depot'], tall: 2.6, date: '2026-03-16', source: 'corporate.homedepot.com/news/company/home-depot-adds-12-new-stores-across-eight-states-its-us-footprint' },
    'Walmart': { names: ['walmart', 'walmart supercenter'], is: 'store', pics: ['walmart'], tall: 5, date: '2025-01-13', source: 'corporate.walmart.com/news/2025/01/13/walmart-introduces-updated-look-and-feel-a-testament-to-heritage-and-innovation/press-center' },
    'Costco': { names: ['costco', 'costco wholesale'], is: 'store', pics: ['costco'], tall: 4.8, date: '2026-12-03', source: 'mynorthwest.com/local/costco-locations-open/4312749' },
    'CVS': { names: ['cvs', 'cvs pharmacy'], is: 'store', pics: ['cvs'], tall: 2, date: '2025-07-10', source: 'permitbulletin.mercerisland.gov/public/DSR25-011/SUB2/plans%20r2.pdf sheet 5' },
    '7-Eleven': { names: ['7 eleven', '7eleven', '7 11'], is: 'store', pics: ['seven'], tall: 2.8, date: '2026-06-02', source: 'andersontownshipoh.gov, 8452 Beechmont 7eleven.pdf sheets 2 and 5' },
    'McDonald\u2019s': { names: ['mcdonald s', 'mcdonalds'], is: 'food', pics: ['mcd', 'mcdMark'], tall: 2.6, date: '2024-03-20', source: 'phila.gov/media/20241213091500/1604-Chestnut-St-Sign-Application.pdf sheets 8 and 10' },
    'Subway': { names: ['subway'], is: 'food', pics: ['subway'], tall: 2, date: '2026-11-04', source: 'newsroom.subway.com/image/sign-subway.jpg' },
    'Burger King': { names: ['burger king'], is: 'food', pics: ['burger'], tall: 3, date: '2025-02-14', source: 'phila.gov/media/20250620103245/2037-S-Broad-St-Sign-Application.pdf sheet 7' },
    'Chick-fil-A': { names: ['chick fil a'], is: 'food', pics: ['chick'], tall: 2.8, date: '2024-03-06', source: 'cms3.revize.com/revize/auburnhillsmi, planning packet of March 6, 2024, page 48' },
    'Raising Cane\u2019s': { names: ['raising cane s', 'raising canes', 'raising cane s chicken fingers'], is: 'food', pics: ['canes'], tall: 2.9, date: '2026-01-30', source: 'mccmeetings.blob.core.usgovcloudapi.net/homewoodil-pubu/MEET-Packet-aaeb640345a3490291863266f62dfdbe.pdf pages 24 and 27' },
    'Dutch Bros': { names: ['dutch bros', 'dutch bros coffee', 'dutch bros coffee co', 'dutch bros cafe'], is: 'food', pics: ['dutch', 'dutchMark'], tall: 2.8, date: '2021-06-03', source: 'agendas.addisontx.gov/docs/2022/CM/20220308_6875 plans, sheets 3 and 4' },
    'Wells Fargo': { names: ['wells fargo', 'wells fargo bank'], is: 'bank', pics: ['wells'], tall: 2, date: '2024-11-20', source: 'phila.gov/media/20241122142745/1501-Chestnut-Street-submission.pdf pages 2 and 6' },
    'Best Buy': { names: ['best buy'], is: 'store', pics: ['bestbuy'], tall: 5.6, date: '2021-02', source: 'corporate.bestbuy.com, picture "Storefront"' },
    'Target': { names: ['target'], is: 'store', pics: ['target'], tall: 4.6, date: '2023-09-13', source: 'corporate.target.com/press, picture of a store front' },
    'Starbucks': { names: ['starbucks', 'starbucks coffee'], is: 'food', pics: ['star'], tall: 2.6, date: '2019-04-24', source: 'veronanj.org, Starbucks renderings for 30 Pompton Ave, pages 2, 6 and 7' }
  };
  function chainKey(name) { return String(name || '').toLowerCase().replace(/ *# ?\d+$/, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  var BYNAME = {}; Object.keys(CHAINS).forEach(function (c) { CHAINS[c].names.forEach(function (n) { BYNAME[n] = CHAINS[c]; }); });
  function chainOf(r) {   // r: a record of VDM.buildings.places(): its whole name and what the map data says it is must both fit
    var k = chainKey(r.name), c = Object.prototype.hasOwnProperty.call(BYNAME, k) ? BYNAME[k] : null; if (!c) return null;
    var bank = r['class'] === 'bank', ok = c.is === 'food' ? r.cat === 'food' : c.is === 'bank' ? bank : !bank && r.cat !== 'food' && r.cat !== 'hotel' && r.cat !== 'motel'; return ok ? c : null;
  }

  /* the two plain boards: a dark one with lit letters, and for some large names a lit pale one with dark letters (small ones read badly on it). [r, g, b, own glow], linear */
  var DARK = { board: [0.045, 0.045, 0.05, 0], letters: [1, 0.93, 0.82, 0.95] }, PALE = { board: [0.86, 0.82, 0.74, 0.42], letters: [0.035, 0.035, 0.04, 0] };

  /* ---------- which places, and what is written ---------- */
  var SORTS = { food: 1, shop: 1, big: 1, hall: 1, hotel: 1, motel: 1 };   // record.cat
  var LETTERS = 28, SIDE = 8;   // longest name; metres a place may lie past the end of the front wall
  function readName(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (s.length > LETTERS) { var k = s.lastIndexOf(' ', LETTERS); s = k > 2 ? s.slice(0, k) : ''; s = s.replace(/[\s,;:&\-\u2013(\/]+$/, '').replace(/ (and|of|the|at|by)$/i, ''); }
    var bare = s.replace(/[\d\s.,#&()\/\-]+/g, '');
    return bare.length < 2 ? '' : s;
  }

  /* ---------- where the boards go ----------
     All in the tile's own metres. K: the building layer's kinds. Returns [{ name, x, y, z, tx, tz, nx, nz, w, h, cap }]: the middle
     of the board's back, the direction along the wall, the outward normal, its size and its letters' height.
     width(name) gives a name's width for letters 1 m high. Every loop here has a fixed number of turns. */
  var K = { HOUSE: 0, APT: 1, OFFICE: 3, SHOP: 6, BIGBOX: 7, SHED: 8, PAD: 12, PLANT: 14 };
  var SHIFTS = [0, 1.5, -1.5, 3, -3, 4.5, -4.5], MINCAP = 0.36, BAY = 7.5, ROW = 40, ONE = 1.5, TWO = 2.75;   // ONE, TWO: a board's height for one or two lines, in letters
  /* what a name may look like on a wall, biggest letters first: [letters' height, lines]. The closest the map lets a visitor come is about
     350 m, so the letters are as large as the wall takes, up to 1.25 m (1.9 m on a large store): the upper end of real shop signs */
  var SIZES = [[1, 1], [0.8, 1], [0.72, 2], [0.62, 1], [0.58, 2], [0.5, 1], [0.44, 2], [0.4, 1], [0.32, 2], [0.3, 1]];
  function band(kind, h, L) {   // the strip of wall for a sign: [foot, height] above the ground at the wall, or null
    if (kind === K.BIGBOX && h >= 7) return [h - 3.05, 3.1, 1.9];   // a large store: high on the wall
    var top = h + (L >= 14 && (kind === K.SHOP || kind === K.PAD || kind === K.SHED || kind === K.OFFICE) ? 0.75 : -0.15);   // these stand 0.9 m or more above their roof (the parapet)
    if (top > 6) top = 6;
    if (top < 3.1) return null;
    var hgt = Math.min(2.1, Math.max(0.8, top - 3.85)); return [top - hgt, hgt, 1.25];
  }
  /* a name in two lines, cut at the space that leaves the longer one shortest: [first, second], or null */
  function twoLines(name, width) {
    var a = name.split(' '), best = null, bw = 1e9; for (var i = 1; i < a.length && i < 8; i++) { var p = a.slice(0, i).join(' '), q = a.slice(i).join(' '), w = Math.max(width(p), width(q)); if (w < bw) { bw = w; best = [p, q]; } }
    return best;
  }
  function plan(list, size, width) {
    var groups = {}, out = [], stats = plan.stats, i, r;
    for (i = 0; i < list.length; i++) { r = list[i];
      if (!SORTS[r.cat] || !r['class'] || r.miss || !r.front) continue;
      if (r.kind === K.HOUSE || r.kind === K.PLANT || (r.kind === K.APT && r.cat !== 'hotel' && r.cat !== 'motel')) continue;
      var name = readName(r.name); if (!name) { stats.noName++; continue; }
      var f = r.front, dx = f[2] - f[0], dz = f[3] - f[1], L = Math.sqrt(dx * dx + dz * dz), e = size / 2 - 0.6; if (!(L > 3)) continue;
      if (r.cut && size && ((Math.abs(f[0]) > e && Math.abs(f[2]) > e && f[0] * f[2] > 0) || (Math.abs(f[1]) > e && Math.abs(f[3]) > e && f[1] * f[3] > 0))) { stats.edge++; continue; }   // not a wall: where the tile's edge cuts the building
      var u = ((r.x - f[0]) * dx + (r.z - f[1]) * dz) / L;
      var b = band(r.kind, r.h, L); if (!b) { stats.low++; continue; }
      var key = f[0].toFixed(1) + ',' + f[1].toFixed(1) + ',' + r.y.toFixed(1), g = groups[key] = groups[key] || { f: f, L: L, dx: dx / L, dz: dz / L, y: r.y, b: b, h: r.h, kind: r.kind, at: [], off: [] };
      if (u < -SIDE || u > L + SIDE) { g.off.push({ name: name, u: Math.max(0, Math.min(L, u)), chain: chainOf(r) }); continue; }   // not along this wall
      for (var q = 0, twin = false; q < g.at.length; q++) if (g.at[q].name === name && Math.abs(g.at[q].u - u) < 15) twin = true;
      if (twin) continue;   // the same place mapped twice
      if (g.at.length < ROW) g.at.push({ name: name, u: u, chain: chainOf(r) }); else stats.full++;
    }
    Object.keys(groups).forEach(function (key) {
      var g = groups[key], best = null, top = 0; if (!g.at.length && g.off.length === 1) g.at = g.off; else stats.side += g.off.length;   // the only business of its building: the name is the building's, so it goes on the front all the same
      g.at.sort(function (a, c) { return a.u - c.u; });
      for (var s = 0; s < SIZES.length; s++) {   // most boards first, then the largest letters on the smallest of them
        var t = row(g, s, width), m = 9; t.forEach(function (o) { m = Math.min(m, o.cap); }); m += t.length * 10; if (!best || m > top) { best = t; top = m; } if (g.at.length === 1 && t.length) break; }
      stats.crowded += g.at.length - best.length;
      best.forEach(function (o) { var y = g.y + (o.pic ? (g.kind === K.BIGBOX ? g.h - Math.max(1.5, o.h / 2 + 0.35) : g.b[0] + g.b[1] - o.h / 2) : g.b[0] + (g.kind === K.BIGBOX ? g.b[1] / 2 : o.h / 2));
        out.push({ name: o.name, lines: o.lines, pic: o.pic || '', x: g.f[0] + g.dx * o.u, y: y, z: g.f[1] + g.dz * o.u, tx: g.dx, tz: g.dz, nx: g.f[4], nz: g.f[5], w: o.w, h: o.h, cap: o.cap, wide: o.wide }); });
    });
    return out;
  }
  plan.stats = { noName: 0, edge: 0, side: 0, low: 0, full: 0, crowded: 0 };
  /* one wall's boards, all of one size where they fit (step s of SIZES), a later one smaller or a little aside, else left out */
  function row(g, s, width) {
    var put = [], shops = g.kind === K.SHOP || g.kind === K.PAD, one = g.at.length === 1, most = Math.min(g.L - 0.6, Math.max(8, g.L * 0.72));
    for (var i = 0; i < g.at.length; i++) { var a = g.at[i], done = false, two = twoLines(a.name, width);
      /* a chain with a sign of its own: the whole sign while it is at least 0.6 of the size the wall takes, else its mark alone, as large as fits */
      if (a.chain) { var tall = Math.min(a.chain.tall, g.kind === K.BIGBOX ? g.h - 3.2 : Math.max(g.b[1], g.b[0] + g.b[1] - 2.7)), pics = a.chain.pics;
        for (var t = 0; t < pics.length && !done; t++) for (var z = s; z < SIZES.length && !done; z++) { var H = tall * SIZES[z][0], W = H * SIGN[pics[t]].w / 100;
          if (SIZES[z][1] > 1 || H < 0.8 || W > most || (t < pics.length - 1 && z > s && SIZES[z][0] < 0.6)) continue;
          for (var v = 0; v < SHIFTS.length && !done; v++) { var m = a.u + SHIFTS[v]; if (one && v === 0) { if (g.kind === K.BIGBOX) m = g.L / 2; else if (shops && (Math.floor(a.u / BAY) + 0.5) * BAY + 2.9 < g.L) m = (Math.floor(a.u / BAY) + 0.5) * BAY; }
            m = Math.max(W / 2 + 0.3, Math.min(g.L - W / 2 - 0.3, m)); var clear = true; for (var y = 0; y < put.length; y++) if (Math.abs(put[y].u - m) < (put[y].w + W) / 2 + 0.35) clear = false;
            if (clear) { put.push({ name: a.name, lines: [a.name], pic: pics[t], u: m, w: W, h: H, cap: H / ONE, wide: true }); done = true; } } } }
      for (var k = s; k < SIZES.length && !done; k++) { var n = SIZES[k][1], cap = Math.min(g.b[2], g.b[1] / ONE) * SIZES[k][0]; if (n === 2) { if (!two) continue; cap = Math.min(cap, g.b[1] / TWO); }
        if (cap < MINCAP) continue;
        var h = cap * (n === 2 ? TWO : ONE), w = (n === 2 ? Math.max(width(two[0]), width(two[1])) : width(a.name)) * cap + cap * 1.2; if (w > most) continue;
        for (var j = 0; j < SHIFTS.length && !done; j++) {
          var u = a.u + SHIFTS[j], ww = w, wide = false;
          /* the wall behind is drawn in tenant bays of 7.5 m (its made-up signs go where a real name hangs, uReal): a shop alone on its wall stands over the middle of its bay */
          if (shops && one && j === 0) { var c = (Math.floor(a.u / BAY) + 0.5) * BAY; if (c + 2.9 < g.L) u = c; }
          /* a large store alone on its wall: its name in the middle, on a board a little longer than the name */
          if (g.kind === K.BIGBOX && one && g.b[2] > 1.5) { u = g.L / 2; wide = true; ww = Math.min(g.L - 0.6, w + 1.2 * cap); }
          u = Math.max(ww / 2 + 0.3, Math.min(g.L - ww / 2 - 0.3, u));
          for (var p = 0, free = true; p < put.length; p++) if (Math.abs(put[p].u - u) < (put[p].w + ww) / 2 + 0.35) { free = false; break; }
          if (free) { put.push({ name: a.name, lines: n === 2 ? two : [a.name], u: u, w: ww, h: h, cap: cap, wide: wide }); done = true; } } } }
    return put;
  }

  /* ---------- the material ---------- */
  var VERT = ['#include <fog_pars_vertex>',
    'uniform vec3 uCam;uniform float uPx;uniform float uNow;',
    'attribute vec3 aUv;attribute vec4 aCell;attribute vec4 aBoard;attribute vec4 aLet;',
    'varying vec3 vUv;varying vec4 vCell;varying vec4 vBoard;varying vec4 vLet;varying vec3 vN;varying float vA;',
    'void main(){vUv=vec3(aUv.xy,step(.5,aUv.z));vCell=aCell;vBoard=aBoard;vLet=aLet;vN=normal;',
    ' vec4 w=modelMatrix*vec4(position,1.);',
    // uPx / distance: how many screen points one metre takes there. The boards come in from 1.5 points to 2.2
    ' vA=smoothstep(1.5,2.2,uPx/max(length(w.xyz-uCam),1.))*smoothstep(0.,.5,uNow-abs(aUv.z)+1.);',
    ' vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;',
    '#include <fog_vertex>', '}'].join('\n');
  var FRAG = ['#include <fog_pars_fragment>',
    'uniform sampler2D uMap;uniform sampler2D uSheet;uniform float uDim;',
    'varying vec3 vUv;varying vec4 vCell;varying vec4 vBoard;varying vec4 vLet;varying vec3 vN;varying float vA;',
    '__SKY__',
    'void main(){if(vA<.004)discard;',
    ' vec3 L=skyLight(normalize(vN))*.9+vec3(.05,.034,.02);',
    ' float in1=step(vCell.x,vUv.x)*step(vUv.x,vCell.y)*step(vCell.z,vUv.y)*step(vUv.y,vCell.w)*vUv.z;float t=texture2D(uMap,vUv.xy,-.5).r*in1;',
    ' vec3 b=vBoard.rgb*(L+vBoard.a),l=vLet.rgb*(L*.5+vLet.a);',
    ' b*=mix(.72,1.,vUv.z);',
    ' vec3 c=mix(b,l,t)*(1.-uDim*.58);',
    ' float al=vA;',
    // a chain's sign (vLet.a < 0): colour and cover from the sheet. vLet: glow of the dark colours, glow of the light ones, how much of the sides shows
    ' vec4 p=texture2D(uSheet,vUv.xy,-.5)*in1;',
    ' if(vLet.a<0.){vec3 q=p.rgb/max(p.a,.004);q=q*(q*(q*.305306+.682171)+.012523);float g=mix(vLet.r,vLet.g,smoothstep(.2,.5,dot(q,vec3(.2126,.7152,.0722))));',
    '  c=mix(vBoard.rgb*L*.72,q*(L*.9+g),vUv.z)*(1.-uDim*.58);al*=mix(vLet.b,p.a,vUv.z);if(al<.004)discard;}',
    ' gl_FragColor=vec4(c,al);',
    '#include <fog_fragment>', '#include <tonemapping_fragment>', '}'].join('\n');

  VDM.use({ id: 'signs', init: function (ctx) {
    if (!ctx || ctx.flat || !ctx.THREE) return;
    var T = ctx.THREE, low = ctx.quality.tier === 'low' || !!ctx.quality.phone;
    var MAX = low ? 40 : 120, GAP = low ? 900 : 500, NEAR = 1.6;             // boards at most; ms between two rebuilds; points a metre (at 1.5 the shader has them gone)
    var AW = low ? 1024 : 2048, AH = AW, CH = low ? 48 : 64, CH2 = low ? 72 : 96, CAPPX = low ? 25 : 34, PAD = low ? 8 : 12, WMAX = low ? 740 : 990;   // atlas, a cell's height, its letters' height, the edge round a name, the longest name, in pixels
    var FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif', SPACE = 0.075, CAPH = 0.716;   // plain bold lettering; space between letters and capitals' height as shares of the font size
    var mesh = null, mat = null, tex = null, cv = null, g2 = null, cells = {}, rowY = 0, shelf = {};
    var P, N, U, C, B, L, geo, boards = [], known = new WeakMap(), widths = {}, born = {}, gone = 0;
    var real = VDM.buildings && VDM.buildings.uniforms && VDM.buildings.uniforms.uReal && VDM.buildings.uniforms.uReal.value;   // x, z, radius, px: where the building layer takes its made-up signs away
    var sig = '', eye = new T.Vector3(1e9, 0, 0), aim = new T.Vector3(1e9, 0, 0), last = -1e9, sent = -1e9, wait = false;
    var stats = { boards: 0, near: 0, triangles: 0, atlas: AW + ' x ' + AH, names: 0, builds: 0, drawn: 0, ms: 0, left: plan.stats };

    /* a name's width for letters 1 m high */
    var probe = null;
    function setFont(c, px) { c.font = '700 ' + px + 'px ' + FONT; }
    function width(name) {
      if (widths[name] !== undefined) return widths[name];
      if (!probe) { var pc = document.createElement('canvas'); pc.width = pc.height = 4; probe = pc.getContext('2d'); }
      setFont(probe, 100); var a = Array.from(name), w = 0;
      for (var i = 0; i < a.length; i++) w += Math.min(160, Math.max(15, probe.measureText(a[i]).width || 60));
      w = (w / 100 + SPACE * (a.length - 1)) / CAPH; return (widths[name] = Math.max(1, Math.min(40, w)));
    }

    /* ---------- the atlas ---------- */
    function atlas() {
      if (cv) return; cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; g2 = cv.getContext('2d', { alpha: false }); wipe();
      tex = new T.CanvasTexture(cv); tex.format = ctx.renderer.capabilities.isWebGL2 ? T.RedFormat : T.LuminanceFormat; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter;
      tex.anisotropy = low ? 2 : Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy()); mat.uniforms.uMap.value = tex;
    }
    function wipe() { g2.setTransform(1, 0, 0, 1, 0, 0); g2.fillStyle = '#000'; g2.fillRect(0, 0, AW, AH); cells = {}; shelf = {}; rowY = 0; }
    /* writes one name into the next free cell; null: no room. The only place that draws into the atlas: a chain's picture would be
       drawn here, into a cell of its own shape, with the atlas in colour (T.RGBAFormat, four times the memory) and vLet.a < 0 as the
       mark for "take the colour from the picture" */
    function drawName(b) {
      var n = b.lines.length, H = n === 2 ? CH2 : CH, fs = CAPPX / CAPH, full = 0, k; for (k = 0; k < n; k++) full = Math.max(full, width(b.lines[k]) * CAPPX);
      var w = Math.min(WMAX, full), cw = Math.ceil(w) + 2 * PAD, S = shelf[n];   // one open shelf for each height
      if (!S || S.x + cw > AW) { if (rowY + H > AH) return null; S = shelf[n] = { x: 0, y: rowY }; rowY += H; }
      setFont(g2, fs); g2.fillStyle = '#fff'; g2.textBaseline = 'alphabetic'; g2.textAlign = 'left';
      for (k = 0; k < n; k++) { var a = Array.from(b.lines[k]), x = (full - width(b.lines[k]) * CAPPX) / 2;
        g2.setTransform(w / full, 0, 0, 1, S.x + PAD, S.y + H / 2 + CAPPX * (n === 2 ? (k ? 1.13 : -0.13) : 0.5));
        for (var i = 0; i < a.length; i++) { g2.fillText(a[i], x, 0); x += Math.min(1.6 * fs, Math.max(0.15 * fs, g2.measureText(a[i]).width || 0.6 * fs)) + SPACE * fs; } }
      g2.setTransform(1, 0, 0, 1, 0, 0);
      var c = cells[b.text] = { x: S.x, w: cw, mid: S.x + cw / 2, cy: S.y + H / 2, h: H / 2, squeeze: w / full }; S.x += cw; stats.drawn++; return c;
    }

    /* ---------- the chains' signs, all of them, painted once ---------- */
    var SW = low ? 512 : 1024, SH = SW / 2, SK = low ? 0.4 : 0.8, GUT = low ? 3 : 5, sheetCv = null, sheetTex = null, pics = null;
    function sheet() {
      if (sheetCv) return; sheetCv = document.createElement('canvas'); sheetCv.width = SW; sheetCv.height = SH; pics = {};
      var g = sheetCv.getContext('2d'), x = GUT, y = GUT, tallest = 0, ids = Object.keys(SIGN).sort(function (a, c) { return SIGN[c].px - SIGN[a].px || (a < c ? -1 : 1); }); stats.unplaced = 0;
      ids.forEach(function (id) { var S = SIGN[id], h = Math.round(S.px * SK), w = Math.round(h * S.w / 100);
        if (x + w + GUT > SW) { x = GUT; y += tallest + 2 * GUT; tallest = 0; } if (y + h + GUT > SH || x + w + GUT > SW) { stats.unplaced++; return; }
        g.save(); g.setTransform(h / 100, 0, 0, h / 100, x, y); g.beginPath(); g.rect(0, 0, S.w, 100); g.clip(); S.draw(g); g.restore(); pics[id] = { x: x, y: y, w: w, h: h }; x += w + 2 * GUT; tallest = Math.max(tallest, h); });
      sheetTex = new T.CanvasTexture(sheetCv); sheetTex.premultiplyAlpha = true; sheetTex.generateMipmaps = true; sheetTex.minFilter = T.LinearMipmapLinearFilter; sheetTex.magFilter = T.LinearFilter; sheetTex.anisotropy = tex.anisotropy; mat.uniforms.uSheet.value = sheetTex; stats.sheet = SW + ' x ' + SH;
    }

    /* ---------- the mesh ---------- */
    function make() {
      var V = MAX * 20, ix = new Uint16Array(MAX * 30), i; for (i = 0; i < MAX * 5; i++) { ix[6 * i] = 4 * i; ix[6 * i + 1] = ix[6 * i + 3] = 4 * i + 1; ix[6 * i + 2] = ix[6 * i + 5] = 4 * i + 3; ix[6 * i + 4] = 4 * i + 2; }
      geo = new T.BufferGeometry(); P = new Float32Array(V * 3); N = new Float32Array(V * 3); U = new Float32Array(V * 3); C = new Float32Array(V * 4); B = new Float32Array(V * 4); L = new Float32Array(V * 4);
      [['position', P, 3], ['normal', N, 3], ['aUv', U, 3], ['aCell', C, 4], ['aBoard', B, 4], ['aLet', L, 4]].forEach(function (a) { var t = new T.BufferAttribute(a[1], a[2]); t.setUsage(T.DynamicDrawUsage); geo.setAttribute(a[0], t); });
      geo.setIndex(new T.BufferAttribute(ix, 1)); geo.boundingSphere = new T.Sphere();
      var bu = VDM.buildings.material().uniforms, un = T.UniformsUtils.merge([T.UniformsLib.fog, { uPx: { value: 1000 }, uNow: { value: 0 }, uMap: { value: null }, uSheet: { value: null } }]);
      un.uCam = ctx.uniforms.uCam; un.uDim = bu.uDim || { value: 0 };
      mat = new T.ShaderMaterial({ uniforms: un, vertexShader: VERT, fragmentShader: FRAG.replace('__SKY__', VX.sky.glsl), fog: true, side: T.FrontSide, transparent: true, depthWrite: false, depthTest: true,
        blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
      mat.name = 'signs'; mesh = new T.Mesh(geo, mat); mesh.name = 'signs'; mesh.renderOrder = -1; mesh.visible = false; ctx.scene.add(mesh);
    }
    var OFF = 0.12, DEEP = 0.16;   // the front stands 12 cm off the wall; the sides reach 4 cm into it
    function write(n, b, now) {
      var ox = mesh.position.x, oy = mesh.position.y, oz = mesh.position.z, hw = b.w / 2, hh = b.h / 2, c = b.cell, v = n * 20;
      var S = b.pic ? SIGN[b.pic] : null, look = S ? { board: S.side || [0, 0, 0, 0], letters: [S.glow[0], S.glow[1], S.side ? 1 : 0, -1] } : (b.pale ? PALE : DARK), aw = S ? SW : AW, ah = S ? SH : AH;
      var px = CAPPX / b.cap, bw = S ? c.w / 2 : hw * px * c.squeeze, bh = S ? c.h / 2 : hh * px, mid = S ? c.x + c.w / 2 : c.mid, cy = S ? c.y + c.h / 2 : c.cy, cell = S ? [c.x - 1, c.x + c.w + 1, c.y + c.h + 1, c.y - 1] : [c.x + 1, c.x + c.w - 1, c.cy + c.h - 1, c.cy - c.h + 1];
      function pt(a, up, out, nx, ny, nz, face, uu, vv) {   // a: along, up, out of the wall, in metres from the middle of the board
        var x = b.x + b.tx * a + b.nx * out - ox, y = b.y + up - oy, z = b.z + b.tz * a + b.nz * out - oz;
        P[3 * v] = x; P[3 * v + 1] = y; P[3 * v + 2] = z; N[3 * v] = nx; N[3 * v + 1] = ny; N[3 * v + 2] = nz;
        U[3 * v] = uu / aw; U[3 * v + 1] = 1 - vv / ah; U[3 * v + 2] = face; C[4 * v] = cell[0] / aw; C[4 * v + 1] = cell[1] / aw; C[4 * v + 2] = 1 - cell[2] / ah; C[4 * v + 3] = 1 - cell[3] / ah;
        for (var k = 0; k < 4; k++) { B[4 * v + k] = look.board[k]; L[4 * v + k] = look.letters[k]; } v++; }
      /* seen from outside, the wall's own direction runs right when (tx, 0, tz) x up points out, else left: r turns it so the name reads */
      var r = b.tz * b.nx - b.tx * b.nz > 0 ? -1 : 1, X = b.tx * r, Z = b.tz * r, i = OFF - DEEP;
      function quad(p) { for (var q = 0; q < 4; q++) pt.apply(null, p[q]); }
      quad([[-hw * r, -hh, OFF, b.nx, 0, b.nz, b.t0 + 1, mid - bw, cy + bh], [hw * r, -hh, OFF, b.nx, 0, b.nz, b.t0 + 1, mid + bw, cy + bh], [hw * r, hh, OFF, b.nx, 0, b.nz, b.t0 + 1, mid + bw, cy - bh], [-hw * r, hh, OFF, b.nx, 0, b.nz, b.t0 + 1, mid - bw, cy - bh]]);
      var s = -(b.t0 + 1);   // the sides carry no letters: marked by the minus sign
      quad([[-hw * r, hh, OFF, 0, 1, 0, s, 0, 0], [hw * r, hh, OFF, 0, 1, 0, s, 0, 0], [hw * r, hh, i, 0, 1, 0, s, 0, 0], [-hw * r, hh, i, 0, 1, 0, s, 0, 0]]);
      quad([[-hw * r, -hh, i, 0, -1, 0, s, 0, 0], [hw * r, -hh, i, 0, -1, 0, s, 0, 0], [hw * r, -hh, OFF, 0, -1, 0, s, 0, 0], [-hw * r, -hh, OFF, 0, -1, 0, s, 0, 0]]);
      quad([[hw * r, -hh, OFF, X, 0, Z, s, 0, 0], [hw * r, -hh, i, X, 0, Z, s, 0, 0], [hw * r, hh, i, X, 0, Z, s, 0, 0], [hw * r, hh, OFF, X, 0, Z, s, 0, 0]]);
      quad([[-hw * r, -hh, i, -X, 0, -Z, s, 0, 0], [-hw * r, -hh, OFF, -X, 0, -Z, s, 0, 0], [-hw * r, hh, OFF, -X, 0, -Z, s, 0, 0], [-hw * r, hh, i, -X, 0, -Z, s, 0, 0]]);
    }

    /* ---------- one tile's boards, in the world's metres; worked out once a tile ---------- */
    var v3 = new T.Vector3();
    function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0) % 1000 / 1000; }
    function ofTile(t) {
      var k = known.get(t.group); if (k) return k;
      var q = t.key.split('/'), inf = ctx.geo.tile(+q[0], +q[1], +q[2]), M = inf.matrix, e = M.elements, kx = e[0], kz = e[10];
      k = plan(t.list, inf.size, width).map(function (b) {
        v3.set(b.x, b.y, b.z).applyMatrix4(M); var tl = Math.sqrt(b.tx * b.tx * kx * kx + b.tz * b.tz * kz * kz), nl = Math.sqrt(b.nx * b.nx / kx / kx + b.nz * b.nz / kz / kz);
        return { name: b.name, lines: b.lines, pic: b.pic, text: b.lines.join('\n'), x: v3.x, y: v3.y, z: v3.z, tx: b.tx * kx / tl, tz: b.tz * kz / tl, nx: b.nx / kx / nl, nz: b.nz / kz / nl, w: b.w * tl, h: b.h, cap: b.cap, pale: !b.wide && b.cap >= 0.95 && hash(b.name) < 0.35, id: b.name + '@' + Math.round(v3.x) + ',' + Math.round(v3.z), cell: null, t0: 0 }; });
      known.set(t.group, k); return k;
    }
    /* ground a landmark or a project cleared, and the Guide's box: no board there. Also right after the clearing, while the old tile still stands */
    function cleared(b) {
      var M = ctx.mask.list, x = b.x - b.nx * 2, z = b.z - b.nz * 2;
      for (var i = 0; i < M.length; i++) { var m = M[i], c = m.bbox, r = m.ring, on = false; if (m.tag === 'plants' || x < c[0] || x > c[2] || z < c[1] || z > c[3]) continue;
        for (var a = 0, p = r.length - 1; a < r.length; p = a++) if ((r[a][1] > z) !== (r[p][1] > z) && x < (r[p][0] - r[a][0]) * (z - r[a][1]) / (r[p][1] - r[a][1]) + r[a][0]) on = !on;
        if (on) return true; }
      return false;
    }

    var fr = new T.Frustum(), pm = new T.Matrix4(), sp = new T.Sphere(new T.Vector3(), 1);
    function hide() { if (mesh) mesh.visible = false; stats.boards = stats.triangles = 0; boards = []; }
    function rebuild(tiles, px) {
      var t0 = performance.now(), V = ctx.view, E = ctx.uniforms.uCam.value, reach = px / NEAR, now = ctx.shot ? 10 : t0 / 1000, all = [], i, cam = ctx.camera;
      if (!mesh) make();
      fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); sp.radius = 12 + V.dist * 0.2;   // a margin round the view, so a small turn finds its boards already there
      tiles.forEach(function (t) { ofTile(t).forEach(function (b) {
        var dx = b.x - E.x, dy = b.y - E.y, dz = b.z - E.z; if (dx * dx + dy * dy + dz * dz > reach * reach) return; sp.center.set(b.x, b.y, b.z); if (!fr.intersectsSphere(sp) || cleared(b)) return;
        b.d = Math.hypot(b.x - V.target.x, b.z - V.target.z) + (dx * b.nx + dz * b.nz > 0 ? 1e5 : 0); all.push(b); }); });   // nearest the middle of the view first, those that face away last
      all.sort(function (a, c) { return a.d - c.d || (a.id < c.id ? -1 : 1); }); stats.near = all.length;
      if (real) { real.set(V.target.x, V.target.z, all.length > MAX && all[MAX - 1].d < 1e5 ? all[MAX - 1].d : 1e9, px); }   // more names than boards: beyond the last board the made-up signs stay
      if (all.length > MAX) all.length = MAX;
      stats.builds++; if (!all.length) { hide(); stats.ms = performance.now() - t0; return; }
      /* sending the atlas to the card costs a frame a few ms: while the camera moves new names go at most every 2.5 s, the rest when it stops */
      atlas(); if (!sheetCv) for (i = 0; i < all.length; i++) if (all[i].pic) { sheet(); break; }
      var fresh = false, again = false; wait = false;
      if (VX.moving && !ctx.shot && t0 - sent < 2500) { i = all.length; all = all.filter(function (b) { return b.pic || cells[b.text]; }); wait = all.length < i; if (!all.length) { hide(); return; } }
      for (i = 0; i < all.length; i++) if (!all[i].pic && !cells[all[i].text]) { if (!drawName(all[i])) { again = true; break; } fresh = true; }
      if (again) { wipe(); for (i = 0; i < all.length; i++) if (!all[i].pic && !cells[all[i].text] && !drawName(all[i])) break; fresh = true; }   // full: start over with only what is on screen now, once
      if (fresh) { tex.needsUpdate = true; sent = t0; }
      all = all.filter(function (b) { return (b.cell = b.pic ? pics[b.pic] : cells[b.text]); });
      mesh.position.set(Math.round(V.target.x), 0, Math.round(V.target.z)); mesh.updateMatrixWorld(true);
      var was = born; born = {}; var bx = new T.Box3(); bx.makeEmpty();
      all.forEach(function (b, n) { b.t0 = born[b.id] = was[b.id] !== undefined ? was[b.id] : now; write(n, b, now); bx.expandByPoint(v3.set(b.x - mesh.position.x, b.y, b.z - mesh.position.z)); });
      bx.getBoundingSphere(geo.boundingSphere); geo.boundingSphere.radius += 20;
      ['position', 'normal', 'aUv', 'aCell', 'aBoard', 'aLet'].forEach(function (k) { var a = geo.attributes[k]; a.updateRange.count = all.length * 20 * a.itemSize; a.needsUpdate = true; });
      geo.setDrawRange(0, all.length * 30); mesh.visible = true; boards = all; stats.boards = all.length; stats.triangles = all.length * 10; stats.names = Object.keys(cells).length; stats.ms = Math.round((performance.now() - t0) * 10) / 10; ctx.requestFrame();
    }
    function free() { if (sheetTex) sheetTex.dispose(); if (sheetCv) sheetCv.width = sheetCv.height = 0; sheetCv = sheetTex = pics = null; if (tex) tex.dispose(); if (cv) cv.width = cv.height = 0; tex = cv = g2 = null; cells = {}; if (mat) mat.uniforms.uMap.value = mat.uniforms.uSheet.value = null; if (geo) geo.dispose(); }   // the buffers are sent again if boards come back

    this.frame = function () {
      if (!ctx.scene || !VDM.buildings || !VDM.buildings.places || !window.VX) return;
      var V = ctx.view, E = ctx.uniforms.uCam.value, t = performance.now(), px = (VX.H || 900) / 2 / Math.tan((ctx.camera.fov || 40) * Math.PI / 360);
      if (px / Math.max(1, V.dist * 0.45) < NEAR) {   // too far for even the nearest ground in view: nothing to do; after a while the texture goes too
        if (mesh && mesh.visible) hide(); if (real) real.w = 0; if (!gone) gone = t; if (cv && t - gone > 20000) free(); sig = ''; return; }
      gone = 0; if (mesh) { if (real) real.w = px; mat.uniforms.uPx.value = px; mat.uniforms.uNow.value = ctx.shot ? 20 : t / 1000; if (mesh.visible && !ctx.shot && mat.uniforms.uNow.value - stats.at < 0.7) ctx.requestFrame(); }
      if (!ctx.shot && t - last < GAP) return;
      /* what stands: the near tiles that have risen (their clock is performance.now() in seconds) */
      var s = 'm' + ctx.mask.version, up = VDM.buildings.places().filter(function (q) { var a = q.group.children[0]; return a && q.group.visible && (ctx.shot || t / 1000 - q.group.userData.born > 0.95); });
      for (var i = 0; i < up.length; i++) s += '|' + up[i].group.uuid;
      var far = Math.max(12, V.dist * 0.08), moved = eye.distanceTo(E) > far || aim.distanceTo(V.target) > far;
      if (s === sig && !moved && !(wait && (!VX.moving || t - sent >= 2500))) return;
      if (low && VX.moving && s === sig && t - last < 2500) return;   // a phone: while the finger moves, rarely
      sig = s; last = t; eye.copy(E); aim.copy(V.target); rebuild(up, px); stats.at = t / 1000;
      if (!ctx.shot) ctx.requestFrame();
    };
    VDM.signs = { stats: stats, boards: function () { return boards; }, refresh: function () { sig = ''; last = -1e9; ctx.requestFrame(); }, plan: plan, chainOf: chainOf, sheet: function () { return sheetCv; } };
  } });
})();
