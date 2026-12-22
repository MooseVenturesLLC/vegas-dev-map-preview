/* Street names for the map (worker side). Registered with the shared tile worker (app/engine/worker.js).
 * From the vector tile's transportation_name layer it keeps every named road line, clips it to the tile exactly (so
 * neighbouring tiles never repeat a piece), joins pieces of the same road that meet end to end, and sends back the lines
 * in tile-local metres. The names are drawn on the main thread by app/modules/labels.js.
 *
 * result.data: { xy: Float32Array (x, z pairs of every line, one after another), off: Uint32Array (first point of each
 *   line, plus the end), cls: Uint8Array (0 motorway, 1 trunk, 2 primary, 3 secondary, 4 tertiary, 5 minor),
 *   text: [name or ''], ref: [route number as signs show it, or ''] } */
(function () {
  'use strict';
  var CLS = { motorway: 0, trunk: 1, primary: 2, secondary: 3, tertiary: 4, minor: 5 };
  /* the route number as signs show it: the network prefix the data carries (route_1_network) plus the number */
  var NETS = { 'US:I': 'I-', 'US:US': 'US ', 'US:NV': 'NV ', 'US:AZ': 'AZ ', 'US:CA': 'CA ' };
  function dispRef(p) {
    var r = String(p.ref || '').replace(/\s+/g, ' ').trim(); if (!r) return '';
    r = r.split(';')[0].trim().replace(/\s+(EXPR|Express|Truck)$/i, '');
    var m = /^(I|US|NV|SR|CC|AZ|CA)[\s-]*(\d+\w*(?:\s+BUS)?)$/i.exec(r);
    if (m) return (m[1].toUpperCase() === 'I' ? 'I-' : m[1].toUpperCase() + ' ') + m[2];
    if (!/^\d/.test(r)) return r;
    var pre = NETS[p.route_1_network || ''] || (p.network === 'us-interstate' ? 'I-' : p.network === 'us-highway' ? 'US ' : '');
    return pre ? pre + r : r;
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  VDMW.define('labels', function (tile, env) {
    var feats = (tile.layers && tile.layers.transportation_name) || [], h = tile.size / 2, lines = [];
    for (var i = 0; i < feats.length; i++) {
      var f = feats[i]; if (f.type !== 2) continue;
      var p = f.props, c = CLS[String(p.class || '').replace('_construction', '')]; if (c === undefined) continue;   // a stretch being rebuilt keeps its name
      if (p.subclass === 'junction' || p.indoor) continue;
      var text = clean(p.name || p.name_en), ref = (c <= 1 || (c === 2 && !text)) ? dispRef(p) : '';
      if (!text && !ref) continue;
      for (var r = 0; r < f.rings.length; r++) {
        var parts = env.clipLine(f.rings[r], h);
        for (var q = 0; q < parts.length; q++) if (parts[q].length >= 4) lines.push({ t: text, r: ref, c: c, p: Array.prototype.slice.call(parts[q]) });
      }
    }
    /* join pieces of the same road that meet end to end (within half a metre), so a long street has room for its name */
    var byEnd = {}, key = function (x, z) { return Math.round(x * 2) + ',' + Math.round(z * 2); };
    function idx(L) { var n = L.p.length; (byEnd[L.t + '|' + L.r + '|' + key(L.p[0], L.p[1])] = byEnd[L.t + '|' + L.r + '|' + key(L.p[0], L.p[1])] || []).push(L);
      (byEnd[L.t + '|' + L.r + '|' + key(L.p[n - 2], L.p[n - 1])] = byEnd[L.t + '|' + L.r + '|' + key(L.p[n - 2], L.p[n - 1])] || []).push(L); }
    lines.forEach(idx);
    function take(L, k) { var a = byEnd[k]; if (!a) return; var j = a.indexOf(L); if (j >= 0) a.splice(j, 1); }
    function other(L, k) { var a = byEnd[k]; if (!a) return null; for (var j = 0; j < a.length; j++) if (a[j] !== L && !a[j].dead && a[j].c === L.c) return a[j]; return null; }
    for (var s = 0; s < lines.length; s++) {
      var A = lines[s]; if (A.dead) continue;
      for (var guard = 0; guard < 64; guard++) {
        var n = A.p.length, kEnd = A.t + '|' + A.r + '|' + key(A.p[n - 2], A.p[n - 1]), B = other(A, kEnd);
        if (!B) break;
        var m = B.p.length, bs = key(B.p[0], B.p[1]) === key(A.p[n - 2], A.p[n - 1]);
        var bp = bs ? B.p : reversePts(B.p);
        take(A, kEnd); take(B, A.t + '|' + A.r + '|' + key(B.p[0], B.p[1])); take(B, A.t + '|' + A.r + '|' + key(B.p[m - 2], B.p[m - 1]));
        A.p = A.p.concat(bp.slice(2)); B.dead = true;
        var n2 = A.p.length; (byEnd[A.t + '|' + A.r + '|' + key(A.p[n2 - 2], A.p[n2 - 1])] = byEnd[A.t + '|' + A.r + '|' + key(A.p[n2 - 2], A.p[n2 - 1])] || []).push(A);
      }
    }
    function reversePts(p) { var o = []; for (var j = p.length - 2; j >= 0; j -= 2) o.push(p[j], p[j + 1]); return o; }
    var keep = lines.filter(function (L) { return !L.dead; }), total = 0;
    keep.forEach(function (L) { total += L.p.length; });
    if (!keep.length) return null;
    var xy = new Float32Array(total), off = new Uint32Array(keep.length + 1), cls = new Uint8Array(keep.length), text = [], ref = [], o = 0;
    keep.forEach(function (L, j) { off[j] = o / 2; xy.set(L.p, o); o += L.p.length; cls[j] = L.c; text.push(L.t); ref.push(L.r); });
    off[keep.length] = o / 2;
    return { data: { xy: xy, off: off, cls: cls, text: text, ref: ref }, transfer: [xy.buffer, off.buffer, cls.buffer] };
  }, { layers: ['transportation_name'] });
})();
