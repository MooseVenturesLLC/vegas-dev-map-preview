/* A test walk for measuring memory (app/PERFORMANCE.md "Phones"). Never loaded by a visitor: core-guide.js reads this file only when
 * the address says &walk=<first step at this second>,<seconds between steps> (for example &walk=20,8). It does by itself what a
 * person does on a phone: zoom in on the Strip, open a project, the next one five times, close the card, Reset View, open the
 * dashboard, come back, fly to downtown, fly to Mesquite. window.__walk lists each step with the page memory just before it (Chrome
 * only; Safari tells none), so a run from the shell can read it at the end. */
(function () {
  'use strict';
  var a = (new URLSearchParams(location.search).get('walk') || '').split(',').map(Number), t0 = (a[0] || 20) * 1000, gap = (a[1] || 8) * 1000, log = window.__walk = [];
  function q(s) { return document.querySelector(s); }
  function next() { var b = q('.vdm-hb[aria-label="Next project"]'); if (b) b.click(); return !!b; }
  function go(lng, lat, z, p) { VDM.ctx.map.flyTo({ center: [lng, lat], zoom: z, pitch: p }); }
  var steps = [
    ['at rest, the opening view', function () { go(-115.1725, 36.115, 14.6); }],
    ['zoomed in on the Strip', function () { VDMUI.select('1483'); }],
    ['a dot tapped, its card open', next], ['next project 1', next], ['next project 2', next], ['next project 3', next], ['next project 4', next],
    ['next project 5', function () { VDMUI.select(null); }],
    ['card closed', function () { VDMUI.home(); }],
    ['Reset View', function () { q('.vdm-dash').click(); }],
    ['the dashboard open', function () { history.back(); }],
    ['back on the map', function () { go(-115.144, 36.17, 15.8, 58); }],
    ['downtown', function () { go(-114.067, 36.805, 13.5); }],
    ['Mesquite', function () {}]
  ];
  steps.forEach(function (s, i) { setTimeout(function () {
    var m = performance.memory, inf = VDM.ctx && VDM.ctx.renderer.info.memory, e = null, r; try { r = s[1](); } catch (x) { e = String(x); }
    log.push([s[0], m ? Math.round(m.usedJSHeapSize / 1048576) : null, inf ? inf.geometries : 0, inf ? inf.textures : 0, VX.TIER, e || r === false ? 'STEP FAILED ' + e : '']);
  }, Math.max(0, t0 + gap * i - performance.now())); });
})();
