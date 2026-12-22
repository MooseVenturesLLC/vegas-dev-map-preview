/* Vegas Dev Map: the opening, tenth version (owner, 2026-12-22, about the ninth: "it uses like an old blurry image, and it
 * should just use the actual map world getting built. It doesn't have to show a completed image at the start. It's kind of cool
 * when you see it get built up ... I like how it zooms out, but you can just show it from 0 ... You can just show the real
 * thing. People are gonna think it's cool when you see it built"; the lead, same day: no long wait anywhere).
 * Earlier words that still hold: the logo, white only, nothing behind it (no shade, haze, blur or colour panel), no still
 * picture, no staggered pop-in after landing, no view that lands bare, one clean move to the bird's eye view (the slow turn).
 *
 * THE OPENING NOW:
 *   1. From the first paint: the plain dusk ground colour of the map (DUSK below, also the page's own background in
 *      site/index.html), the white logo filling over it with the real load. Never black.
 *   2. The 3D scene's first frame, on the owner's starting view (POSES: "Closer, no sky"), drifting back very slowly: the
 *      overlay's colour fades off it in T.wake s. Under the whole city lies a plain ground of the same colour (a large flat
 *      sheet a few tens of metres under the valley, marked as ground for the sun pass), so wherever a tile has not arrived the
 *      ground reads as plain dusk ground, never as the navy sky behind it. Tiles arrive softly (farview.js, ground.js,
 *      buildings.js: patches, fades and rises, never a hard square).
 *   3. THE BUILD, from the clock and the load: the ground and the roads first (the Strip's own ground is there from the first
 *      frame; the streamed ground of the starting view, at most T.riseHold s); then the Strip's resorts rise, south to north,
 *      with the Guide kit's own per-resort grow (as the seventh version did), the Guide's plain buildings with them; then the
 *      city round it rises outward from the Strip (the streamed buildings, held hidden until then, each rising from the ground
 *      with a delay by its distance from the Strip; the landmarks and development models with them); the lights last (the
 *      resorts' lights in a wave, the valley's carpet of lights coming up).
 *   4. THE MOVE (the slow turn, the owner's choice; &introMove=rise the other) starts once the Strip stands and its lights are
 *      up (at least T.minMove s after the first frame) and the starting view has its ground; it waits for the resting view
 *      (Reset View) to be loaded at most until T.homeWait s, and for anything at all at most until T.moveMax s. It lands
 *      exactly on VDM.homeCamera(); the menu, dots and names come in over its end. Whatever has not arrived by then keeps
 *      arriving softly over the plain ground; the plain ground is taken away once the view's ground is all in.
 *   Frames too slow during the build (median over T.slowMedian or 90% over T.slowP90 ms): the move still plays, shorter, one detail level lighter (no fade; 2026-12-22). OLD: a quick fade through the dusk colour
 *   to the valley instead of the move. A click, key or wheel: the same quick fade (the city shown whole at once under it). Reduced
 *   motion (or &introRM=1), ?sel=, #v=, #shot: the logo on the dusk colour until the first frame, then gone. The flat map:
 *   gone at once. &intro=0 and #dashboard (and #approve in dev mode): no opening at all. From the moment the menu begins to fade
 *   in, the page is the visitor's. The dashboard opened during the opening ends it at once.
 *
 * PICTURES: ?shot=1&ui=0&names=0&introPose=start places the camera on the starting view (nothing of the opening drawn);
 *   &introPose=<0..1> at that share of the move. &introStart=x,y,dist,pitch,heading[,logo] tries another starting view.
 * Switches: &introLog=1 prints the moments and frame times; &introMove=rise|sweep; &introForce=1 (test only: films) makes the
 *   move even when the build's frames are too slow for it. window.VDMIntro: .timeline, .poses, .now().
 * THE DARKER SQUARES MID-MOVE (seen in the ninth version, 2026-12-21/22): found and fixed in app/modules/farview.js. A far-view
 *   ground tile that landed during the move dissolved in through a per-pixel screen-door over the coarser level, which lies a
 *   little deeper; the sun pass (base/js/core.js) rebuilds each pixel's facing from its neighbours' depths, so the mixed depths
 *   left the whole landing tile unlit (navy) for its half second. The dissolve now runs in soft patches fixed on the ground. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), SHOT = Q.get('shot') === '1';
  var PS = Q.get('introPose'), PSHOT = SHOT && PS != null && PS !== '';   // a posed picture
  if (SHOT && !PSHOT) return;                                              // pictures: never, unless posed
  var RM = !PSHOT && (Q.get('introRM') === '1' || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
  var ASKED = /[#&]v=/.test(location.hash) || !!Q.get('sel') || /^#shot/.test(location.hash);
  /* site controls */ if (window.VDMSite && VDMSite.get('open.on') === false && Q.get('intro') !== '1' && !PSHOT) return;
  if (Q.get('intro') === '0' && !PSHOT) return;   // off: the page as it is, no logo
  /* the address asks for the Project Dashboard (app/ui/ui.js opens it as a layer over the map, z-index 900): no opening at all */
  if (location.hash === '#dashboard' && !PSHOT) return;
  /* the same for the approvals layer, which exists only in dev mode (the hidden door in app/ui/ui.js: ?dev=1 or the value
     remembered in this browser) */
  if ((window.VDM_PUBLIC !== true || window.VDM_APPROVE === true) && location.hash === '#approve' && !PSHOT && Q.get('dev') !== '0' && (Q.get('dev') === '1' || (function () { try { return localStorage.getItem('vdm-dev') === '1'; } catch (e) { return false; } })())) return;
  var PLAY = PSHOT || (!ASKED && !RM);   // the full opening; otherwise the logo until the map's first frame
  var LOG = Q.get('introLog') === '1';
  var D2R = Math.PI / 180;
  var KIND = Q.get('introMove') === 'rise' ? 'rise' : 'sweep';   // the default is the owner's choice from the two films (2026-12-22: "The slow turn")

  /* ---------- THE STARTING VIEW: plain numbers, one place (the owner's pick, 2026-12-21: "Closer, no sky") ----------
     x, y: the point looked at, metres east and north of the Guide's origin (36.115, -115.1725); dist: metres from the eye to
     that point; pitch: degrees off straight down; heading: compass degrees the camera looks toward; logo: where the logo's
     middle sits, as a share of the screen's height from the top (over the city north of the Strip, clear of the resorts). */
  var POSES = {
    wide: { x: 560, y: 40, dist: 5800, pitch: 58, heading: 66, logo: 0.2 },
    upright: { x: 380, y: 150, dist: 6200, pitch: 56, heading: 20, logo: 0.15 }
  };
  (function () { var s = Q.get('introStart'); if (!s) return; var a = s.split(',').map(Number); if (a.length < 5 || a.some(isNaN)) return;
    var p = { x: a[0], y: a[1], dist: a[2], pitch: a[3], heading: a[4], logo: a.length > 5 ? a[5] : null };
    ['wide', 'upright'].forEach(function (k) { POSES[k] = { x: p.x, y: p.y, dist: p.dist, pitch: p.pitch, heading: p.heading, logo: p.logo != null ? p.logo : POSES[k].logo }; }); })();

  /* ---------- the timeline (seconds) ---------- */
  var T = {
    wake: 0.6,                                    // the dusk colour eases off the first frame
    riseHold: 1.6,                                // the build waits for the starting view's ground at most this long after the first frame
    /* the build, in seconds from its start (u): the streamed ground and roads come up outward from the Strip (each tile after a
       delay by its distance from the Strip, up to groundRipple); the resorts rise in a wave south to north, the Guide's plain
       buildings with them; the city round it from cityAt (each streamed building tile rising after a delay by its distance from
       the Strip, up to cityRipple), the landmarks, development models and structures with it; the lights last */
    groundRipple: 1.2,
    waveStart: 0.5, waveSpan: 1.4, riseDur: 1.0, ctxStart: 0.3, ctxDur: 1.5,
    cityAt: 1.3, cityRipple: 1.6, localsDur: 1.1, deckDur: 0.9,
    lightStart: 2.2, lightSpan: 1.2, lightDur: 0.6, carpetStart: 2.0, carpetDur: 1.6,
    minMove: 5.0, homeWait: 8, moveMax: 11,       // the move: not before minMove s after the first frame; waits for the resting view to homeWait, for anything to moveMax
    move: { rise: 2.9, sweep: 3.2 }, uiLead: 0.95, logoFade: 0.8, slowMedian: 24, slowP90: 34,
    /* THE ZOOM OUT ALWAYS PLAYS (owner: he likes how it zooms out, never a blank screen; the lead, 2026-12-22): on a device whose
       build frames were slow it plays shorter (moveSlow s) with the detail one level lighter (set on the still moment before
       it); a click plays it quick (moveQuick s), from wherever the camera is. Placed from the clock, so it lands on time. */
    moveSlow: 2.3, moveQuick: 0.9,
    dipOut: 0.35, dipIn: 0.45, arrive: 1.03, landHold: 1.6, hurryLandHold: 1.0, uiFade: 0.45,
    hurryDipOut: 0.2, hurryDipIn: 0.3, hurryUiFade: 0.3, plainFade: 0.6, hurryPlainFade: 0.25, plainMax: 6, hardCap: 25
  };
  T.build = T.lightStart + T.lightSpan + T.lightDur;   // the whole build (u), lights included
  /* THE DRIFT: the eye backs away along its line of sight, K of its distance a second, from the first frame */
  var K = 0.008;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrapRad(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
  function smoother(x) { x = clamp(x, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function grow(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3) * (1 - x * 0.6); }   // a rise that starts briskly and settles
  var C_FADE = 'cubic-bezier(.4,0,.2,1)', C_OUT = 'cubic-bezier(.2,.6,.3,1)';

  /* ---------- the markup ---------- */
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var LOGO = new URL('../ui/assets/appliedAnalysis-logo.png', SRC).href;
  /* the plain dusk ground: the colour of the map's ground at the starting view where nothing stands on it (matched by picture to
     the plain ground sheet below as the sun pass lights it). site/index.html paints the page with the same colour. */
  var DUSK = '#4a3c45';
  var UP0 = (window.innerWidth || 1) / (window.innerHeight || 1) < 1.15, P0 = POSES[UP0 ? 'upright' : 'wide'];
  function RM_CSS(p) { return p + ' .vi-mark,' + p + ' .vi-mark.full{animation:none}' + p + ' .vi-sweep{transform:none!important;background:#fff;transition:opacity 1s linear}'; }
  var css =
    '#vdm-intro{position:fixed;inset:0;z-index:1000;pointer-events:auto;overflow:hidden;font-family:Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}' +
    '#vdm-intro.through{pointer-events:none}' +
    '#vdm-intro .vi-bg{position:absolute;inset:0;background:' + DUSK + ';transition:opacity ' + T.wake + 's ' + C_OUT + '}' +
    '#vdm-intro.mapon .vi-bg{opacity:0}' +
    '#vdm-intro .vi-pos{position:absolute;left:50%;top:var(--vi-top,50%);transform:translate(-50%,-50%);transition:opacity .35s ' + C_FADE + '}' +
    /* the logo: the Applied Analysis mark by itself (the menu's own file as a mask), a dim ghost of it filling with white left to
       right behind a soft white edge; over the map only a tight shadow hugging its letters, nothing wider */
    '#vdm-intro .vi-mark{position:relative;width:min(440px,58vw);height:min(138px,18.2vw);animation:vi-in .9s ' + C_OUT + ' both;filter:drop-shadow(0 0 1px rgba(0,0,0,.6)) drop-shadow(0 1px 3px rgba(0,0,0,.45))}' +
    '#vdm-intro .vi-mark>i{position:absolute;inset:0;-webkit-mask:url("' + LOGO + '") center/contain no-repeat;mask:url("' + LOGO + '") center/contain no-repeat}' +
    '#vdm-intro .vi-ghost{background:rgba(255,255,255,.24)}' +
    '#vdm-intro .vi-ink{overflow:hidden}' +
    '#vdm-intro .vi-sweep{position:absolute;top:0;bottom:0;left:0;width:150%;transform:translateX(-60%);transition:transform 1s ' + C_OUT + ';will-change:transform;' +
      'background:linear-gradient(90deg,#fff 0%,#fff 58%,rgba(255,255,255,.55) 62%,rgba(255,255,255,0) 66%)}' +
    '#vdm-intro .vi-sweep::before{content:"";position:absolute;top:0;bottom:0;right:100%;width:100%;background:#fff}' +
    '@keyframes vi-in{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}' +
    '@media (max-width:420px){#vdm-intro .vi-mark{width:280px;height:88px}}' +
    RM_CSS('#vdm-intro.rm') + '@media (prefers-reduced-motion:reduce){' + RM_CSS('#vdm-intro') + '}' +
    /* the quick fade's colour (the slow device and the skip): the same dusk ground, never black */
    '#vdm-intro-dip{position:fixed;inset:0;z-index:999;pointer-events:none;opacity:0;background:' + DUSK + '}' +
    /* the interface while the opening plays: its parts hidden (never the menu box itself: an ancestor at part opacity would stop
       its glass blurring the map), then faded in by CSS transitions */
    'html.vdm-intro-ui .vdm-side::before,html.vdm-intro-ui .vdm-side::after,html.vdm-intro-ui .vdm-side>*,html.vdm-intro-ui .vdm-marks,' +
      'html.vdm-intro-ui .vdm-ctrl>*,html.vdm-intro-ui .vdm-mbrand,html.vdm-intro-ui .vdm-credit,html.vdm-intro-ui canvas.vdm-names{opacity:var(--vdm-intro-u,0)!important;transition:none!important}' +
    'html.vdm-intro-ui:not(.vdm-glass) .vdm-side{opacity:var(--vdm-intro-u,0)!important}' +
    'html.vdm-intro-ui.vdm-glass .vdm-side{box-shadow:0 24px 64px rgba(0,0,0,calc(.45*var(--vdm-intro-u,0))),0 4px 16px rgba(0,0,0,calc(.25*var(--vdm-intro-u,0)))!important}' +
    'html.vdm-intro-ui .vdm-side,html.vdm-intro-ui .vdm-ctrl,html.vdm-intro-ui .vdm-mbrand{translate:0 calc((1 - var(--vdm-intro-u,0)) * 6px)}' +
    'html.vdm-intro-ui.vdm-intro-rise .vdm-side::before,html.vdm-intro-ui.vdm-intro-rise .vdm-side::after,html.vdm-intro-ui.vdm-intro-rise .vdm-side>*,html.vdm-intro-ui.vdm-intro-rise .vdm-marks,' +
      'html.vdm-intro-ui.vdm-intro-rise .vdm-ctrl>*,html.vdm-intro-ui.vdm-intro-rise .vdm-mbrand,html.vdm-intro-ui.vdm-intro-rise .vdm-credit,html.vdm-intro-ui.vdm-intro-rise canvas.vdm-names,' +
      'html.vdm-intro-ui.vdm-intro-rise:not(.vdm-glass) .vdm-side{transition:opacity var(--vdm-intro-d) ' + C_OUT + ' var(--vdm-intro-w)!important}' +
    'html.vdm-intro-ui.vdm-intro-rise .vdm-side,html.vdm-intro-ui.vdm-intro-rise .vdm-ctrl,html.vdm-intro-ui.vdm-intro-rise .vdm-mbrand{transition:translate var(--vdm-intro-d) ' + C_OUT + ' var(--vdm-intro-w),box-shadow var(--vdm-intro-d) ' + C_OUT + ' var(--vdm-intro-w),opacity var(--vdm-intro-d) ' + C_OUT + ' var(--vdm-intro-w)!important}' +
    /* the hand-over at the end of the camera move: the interface fades in place (opacity only), no rise against the moving camera */
    'html.vdm-intro-ui.vdm-intro-flat .vdm-side,html.vdm-intro-ui.vdm-intro-flat .vdm-ctrl,html.vdm-intro-ui.vdm-intro-flat .vdm-mbrand{translate:none!important}' +
    /* from the moment the interface begins to appear (vdm-intro-rise) it takes clicks: a click on the menu then always reaches it */
    'html.vdm-intro-ui:not(.vdm-intro-rise) #vdm-ui,html.vdm-intro-ui:not(.vdm-intro-rise) #vdm-ui *,html.vdm-intro-ui:not(.vdm-intro-rise) #labels{pointer-events:none!important}' +
    'html.vdm-intro-ui:not(.vdm-intro-rise) .vdm-card{visibility:hidden!important}';
  var HTML = document.documentElement;
  function setU(u) { HTML.style.setProperty('--vdm-intro-u', (+u).toFixed(3)); }
  var born = performance.now();
  function since(t0) { return (performance.now() - t0) / 1000; }
  var box = null, mark = null, sweep = null, posEl = null;
  if (PSHOT) { var hideEl = document.createElement('style'); hideEl.textContent = '.vdm-credit{display:none!important}'; (document.head || document.documentElement).appendChild(hideEl); }
  if (!PSHOT) {
    var styleEl = document.createElement('style'); styleEl.id = 'vdm-intro-css'; styleEl.textContent = css;
    (document.head || document.documentElement).appendChild(styleEl);
    if (PLAY) { HTML.classList.add('vdm-intro-ui'); setU(0); }
    if (document.body) make(); else document.addEventListener('DOMContentLoaded', make);
  }
  function make() {
    box = document.createElement('div'); box.id = 'vdm-intro'; box.className = RM ? 'rm' : '';
    box.innerHTML = '<div class="vi-bg"></div><div class="vi-pos"><div class="vi-mark" role="progressbar" aria-label="Applied Analysis: loading the map" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
      '<i class="vi-ghost"></i><i class="vi-ink"><b class="vi-sweep"></b></i></div></div>';
    mark = box.querySelector('.vi-mark'); sweep = box.querySelector('.vi-sweep'); posEl = box.querySelector('.vi-pos');
    posEl.style.setProperty('--vi-top', (P0.logo * 100).toFixed(1) + '%');
    if (RM) sweep.style.opacity = '0';
    (document.body || document.documentElement).appendChild(box);
  }

  var lineAt = -1;
  /* the ink at share p of the logo (reduced motion: the ink fades in) */
  function sweepX(p) { return (p * 1.15 - 0.87) / 1.5 * 100; }
  function drawLine(p) { if (!sweep) return; p = clamp(p, 0, 1); if (Math.abs(p - lineAt) < 0.004) return; lineAt = p;
    if (RM) sweep.style.opacity = p.toFixed(3); else sweep.style.transform = 'translateX(' + sweepX(p).toFixed(2) + '%)';
    if (mark) mark.setAttribute('aria-valuenow', Math.round(p * 100)); }
  var fullAt = 0;
  function cardOut(dur) { if (!posEl || posEl.dataset.out) return; posEl.dataset.out = '1'; posEl.style.transition = 'opacity ' + dur + 's ' + C_FADE; posEl.style.opacity = '0'; }
  var dip = null;
  function dipEl() { if (!dip) { dip = document.createElement('div'); dip.id = 'vdm-intro-dip'; (document.body || document.documentElement).appendChild(dip); } return dip; }
  function dropDip() { if (dip && dip.parentNode) dip.parentNode.removeChild(dip); dip = null; }

  /* ---------- load progress and readiness ---------- */
  var built = -1;
  if (!PSHOT) { window.VXL_ON = true; window.VXLoader = window.VXLoader || {}; window.VXLoader.progress = function (v) { if (v >= 0.5) built = Math.max(built, v); }; }
  var ctx = null, VX = null, phase = 'load', firstAt = 0, hurry = false;
  var calmFrames = 0, calmSince = 0, readyAsked = false, readyDone = false;
  function tilesBusy() { try { return ctx && ctx.tiles && ctx.tiles.busy ? ctx.tiles.busy() : 0; } catch (e) { return 0; } }
  function calmNow() { var V = window.VDM; try { if (V && typeof V.isCalm === 'function') return !!V.isCalm(); } catch (e) {} return tilesBusy() === 0; }
  function askReady() { if (readyAsked) return; readyAsked = true; var V = window.VDM, p = null;
    try { if (V && typeof V.ready === 'function') p = V.ready(); } catch (e) { p = null; }
    if (p && typeof p.then === 'function') p.then(function () { readyDone = true; }, function () { readyDone = true; }); else readyDone = true; }
  function mapReady() { if (!readyDone) return false;
    if (!calmNow()) { calmFrames = 0; calmSince = 0; return false; }
    if (!calmSince) calmSince = performance.now();
    return calmFrames >= 3 || since(calmSince) >= 0.4; }
  var plainP = 0, bShare = 0;
  function lineTarget() {
    var p = 0.42 * (1 - Math.exp(-since(born) / 6));   // the page's own scripts loading (on a slow line many seconds): it keeps creeping
    if (built >= 0.5) p = Math.max(p, 0.3 + 0.25 * clamp((built - 0.5) / 0.48, 0, 1));
    if (firstAt) p = Math.max(p, 0.55 + 0.45 * clamp(bShare, 0, 1));
    if (firstAt && !PLAY && ctx) { plainP = Math.max(plainP, loadShare(), 0.9 * since(firstAt) / T.plainMax); p = Math.max(p, 0.55 + 0.42 * clamp(plainP, 0, 1)); }
    return Math.min(p, bShare >= 1 ? 1 : 0.97);
  }
  function tstats() { try { return ctx.tiles && ctx.tiles.stats ? ctx.tiles.stats() : null; } catch (e) { return null; } }
  var CORE = /^(fv-|ground-)/;   // the ground of the view: the far view (terrain, far lights) and the town's ground
  function groundReady() {   // the view on screen: tiles wanted only by the hidden resting view's prefetch (l.pv) are left out
    var st = tstats();
    if (!st || !st.layers) return tilesBusy() === 0;
    for (var k in st.layers) { var l = st.layers[k]; if (CORE.test(k) && (l.queued || 0) + (l.building || 0) - (l.pv || 0) > 0) return false; }
    return true;
  }
  function loadShare() {
    var st = tstats(); if (!st || !st.layers) return 0;
    var done = 0, out = st.arriving || 0;
    for (var k in st.layers) { var l = st.layers[k]; done += l.loaded || 0; out += (l.queued || 0) + (l.building || 0); }
    return done + out ? done / (done + out) : 0;
  }
  function allShare() {   // loaded (shown or kept hidden) against everything asked for, on every layer
    var st = tstats(); if (!st || !st.layers) return 0; var d = 0, o = st.arriving || 0;
    for (var k in st.layers) { var l = st.layers[k]; d += (l.loaded || 0) + (l.hidden || 0); o += (l.queued || 0) + (l.building || 0); }
    return d + o ? d / (d + o) : 0; }
  function fvReady() {   // the far view's ground for the current view: something loaded, nothing queued or building
    var st = tstats(); if (!st || !st.layers) return false; var any = false;
    for (var k in st.layers) { if (!/^fv-(near|mid|far)$/.test(k)) continue; var l = st.layers[k]; if ((l.queued || 0) + (l.building || 0) - (l.pv || 0) > 0) return false; if (l.loaded) any = true; }
    return any; }

  /* ---------- the plain ground under the city ----------
     One large flat sheet (400 km square, following the point looked at) a little under the lowest ground of the valley, in the
     plain dusk ground colour with a faint grain, fogged like the terrain and marked as ground (alpha 0.5) so the sun pass
     lights it as ground. Every real surface lies above it, so it shows only where a tile has not arrived yet. It goes once
     the view's ground is all in after the opening (see sheetCheck). */
  var sheet = null, sheetCalm = 0, sheetT = 0;
  function makeSheet() {
    var T3 = ctx.THREE || window.THREE; if (!T3 || sheet) return;
    var u = T3.UniformsUtils.merge([T3.UniformsLib.fog]); u.uC = { value: new T3.Vector3(0.06, 0.059, 0.064) };
    var m = new T3.ShaderMaterial({ uniforms: u, fog: true, depthWrite: true, side: T3.DoubleSide,
      vertexShader: ['#include <fog_pars_vertex>', 'varying vec3 vW;', 'void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;', '#include <fog_vertex>', '}'].join('\n'),
      fragmentShader: ['#include <fog_pars_fragment>', 'uniform vec3 uC;varying vec3 vW;',
        'float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
        'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}',
        'void main(){vec2 p=vW.xz;float fw=max(fwidth(p.x),1.);float n=mix(vn(p/420.)*.6+vn(p/97.)*.4,.5,smoothstep(20.,90.,fw));',
        ' gl_FragColor=vec4(uC*(.92+.16*n),1.);', '#include <fog_fragment>', '#include <tonemapping_fragment>', ' gl_FragColor.a=.5;}'].join('\n') });
    var g = new T3.PlaneGeometry(400000, 400000, 1, 1); g.rotateX(-Math.PI / 2);
    sheet = new T3.Mesh(g, m); sheet.name = 'intro-plain-ground'; sheet.renderOrder = -40; sheet.frustumCulled = false; sheet.position.y = -75;
    ctx.scene.add(sheet);
  }
  function sheetFollow() { if (!sheet || !ctx.view) return; var V = ctx.view; sheet.position.x = Math.round(V.target.x / 1000) * 1000; sheet.position.z = Math.round(V.target.z / 1000) * 1000; sheet.updateMatrixWorld(true); }
  function dropSheet() { if (!sheet) return; ctx.scene.remove(sheet); sheet.geometry.dispose(); sheet.material.dispose(); sheet = null; if (LOG) console.error('INTRO plain ground taken away ' + since(born).toFixed(2) + ' s after the page started'); if (ctx) ctx.requestFrame(); }
  /* after the opening: the sheet stays while the view still has ground on its way, and goes once the ground has been all in for
     a second and a half (checked twice a second) */
  function sheetCheck() {
    if (!sheet) return; var now = performance.now(); if (now - sheetT < 500) return; sheetT = now;
    sheetCalm = groundReady() && fvReady() ? sheetCalm + 1 : 0;
    if (sheetCalm >= 3) dropSheet();
  }

  /* ---------- the Strip model: what rises, what lights (the seventh version's grow, on the Guide kit's own uniforms) ---------- */
  var M = null;   // {slots:[{g, w0, r, d0, f}], heroes:[{g, sy, f}], ctxs:[{m, sy}]}
  function findModel() {
    var S = VX && VX.strip; if (!S || !S.scene) return null;
    var gb = ctx.guideBox || { z0: -4107, z1: 4107 }, z0 = gb.z0, z1 = gb.z1;
    function f(z) { return clamp((z1 - z) / (z1 - z0), 0, 1); }   // 0 at the south end, 1 at the north
    var m = { slots: [], heroes: [], ctxs: [], u: null }; IDM = IDM || new (ctx.THREE || window.THREE).Matrix4();
    (function walk(o) {
      if (o !== S.scene && /^(tiles|nature|locals|intro-plain-ground)$/.test(o.name || '')) return;   // only the Guide's own model
      if (!m.u && o.isMesh && /^resorts:/.test(o.name || '') && o.material && o.material.userData && o.material.userData.u) m.u = o.material.userData.u;
      if ((o.isMesh && o.name === 'context') || (o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.aInfo && o.geometry.attributes.aMisc) || (o.isLineSegments && o.renderOrder === 3)) m.ctxs.push({ m: o, ob: o.onBeforeRender });
      for (var k = 0; k < o.children.length; k++) walk(o.children[k]);
    })(S.scene);
    if (m.u && m.u.uGrow && m.u.uRes) {
      var G = m.u.uGrow.value, R = m.u.uRes.value;
      for (var i = 0; i < G.length; i++) m.slots.push({ g: G[i], w0: G[i].w, r: R[i], d0: R[i].w, f: f(G[i].y) });
    }
    (S.heroes || []).forEach(function (h) { var g = h.obj && h.obj.group; if (g) m.heroes.push({ g: g, sy: g.scale.y, f: f(g.position.z) }); });
    return m;
  }
  function riseAt(u, f) { return grow((u - T.waveStart - T.waveSpan * f) / T.riseDur); }
  function lightAt(u, f) { return ease((u - T.lightStart - T.lightSpan * f) / T.lightDur); }
  function ctxAt(u) { return grow((u - T.ctxStart) / T.ctxDur); }
  var MIN_H = 0.015, CTXK = 1, IDM = null;   // never quite flat: roofs on the ground would fight it
  var RISE_END = T.waveStart + T.waveSpan + T.riseDur;
  function applyModel(u) {
    if (!M) return;
    /* the grow uniform scales a resort's height by 1 + (H - 1) * uWide; uWide is set by the kit just before each draw from the
       camera distance, so it is worked out here the same way for the frame about to be drawn. In this page the Guide's growth is
       off (strip.js sets VX.wide to 0 every frame, before this hook), so while anything is still rising VX.wide is set to a tiny
       value here: growth in plan and shift stay nil to a thousandth, and the height factor alone carries the rise. Once all is
       up, VX.wide is left alone and every value is the kit's own again. */
    var up = u >= RISE_END, w = typeof VX.wide === 'number' ? VX.wide : 0, EPS = 1e-3;
    if (!up && !(w > 0.05)) { VX.wide = EPS; w = EPS; }
    M.slots.forEach(function (s) {
      var gM = s.w0 >= 9.5 ? 10 : 0, h = Math.max(MIN_H, riseAt(u, s.f));
      if (up) s.g.w = s.w0;
      else if (w > 0.05) { var gH0 = 1 + (s.w0 - gM - 1) * w; s.g.w = gM + 1 + (gH0 * h - 1) / w; }
      else s.g.w = 1 + (h - 1) / w;
      var hov = s.d0 >= 1.5 ? 1 : 0, d0 = s.d0 - 2 * hov, lt = lightAt(u, s.f);
      s.r.w = Math.max(d0, 1 - lt) + 2 * hov;
    });
    M.heroes.forEach(function (h) { h.g.scale.y = h.sy * Math.max(MIN_H, riseAt(u, h.f)); h.g.updateMatrix(); h.g.updateMatrixWorld(true); });
    /* the Guide's plain buildings: flattened at the moment each is drawn (the world matrix set just before the draw, in every
       pass, sun maps included; a scale set on the object itself did not reach the picture) */
    CTXK = Math.max(MIN_H, ctxAt(u));
    M.ctxs.forEach(function (o) { if (o.hooked) return; o.hooked = true; var ob = o.ob;
      o.m.onBeforeRender = function (r, sc, cam, g, mt, gr) { if (ob) ob.call(this, r, sc, cam, g, mt, gr); if (CTXK < 1) { this.matrixWorld.multiplyMatrices(this.parent ? this.parent.matrixWorld : IDM, this.matrix); var e = this.matrixWorld.elements; e[4] *= CTXK; e[5] *= CTXK; e[6] *= CTXK; } }; });
  }
  function restoreModel() {
    if (!M) return;
    M.slots.forEach(function (s) { s.g.w = s.w0; s.r.w = s.d0; });
    M.heroes.forEach(function (h) { h.g.scale.y = h.sy; h.g.updateMatrix(); h.g.updateMatrixWorld(true); });
    sunNow(performance.now()); CTXK = 1; M.ctxs.forEach(function (o) { if (!o.hooked) return; o.m.onBeforeRender = o.ob || function () {}; o.m.matrixWorld.multiplyMatrices(o.m.parent ? o.m.parent.matrixWorld : IDM, o.m.matrix); });
    M = null;
  }

  /* ---------- the ground and the city round the Strip: held, then coming up outward from the Strip ---------- */
  var cityHeld = false, groundAt = 0, cityAt = 0, LOC = null, locSY = 1, carpet = null, decks = null;
  var GROUND = ['fv-near', 'fv-mid', 'fv-far', 'ground-near', 'ground-mid'];
  function roots(ids) { var out = []; ids.forEach(function (id) { var L = ctx.tiles && ctx.tiles.layer(id); if (L && L.root) out.push(L.root); }); return out; }
  function bIds() { return (window.VDM && VDM.buildings && VDM.buildings.layers) || ['buildings-near', 'buildings-mid', 'buildings-far', 'buildings-far13']; }
  function natureRoot() { return ctx.scene.getObjectByName('nature'); }
  /* Held tiles are not hidden (a hidden tile's buffers, textures and shaders would all go to the graphics card in one frame
     when it is let go: a stall of a few hundred ms). They are drawn but not yet begun: each tile's own arrival clock is set far
     ahead, so it draws nothing (farview.js and ground.js discard, buildings.js draws nothing at uAppear 0, the far roofs at
     uFin 0), and the work of loading it onto the card is spread over the frames as the tiles arrive. Done once per new tile,
     every frame until each kind is let go. */
  var NEVER = 1e9, deckList = [];
  function veil(tg, kind) {
    if (tg.__vdmIntro) return; tg.__vdmIntro = 1;
    tg.traverse(function (o) {
      if (kind === 'd') { if (o.isMesh && o.name === 'context-ground-decks' && o.visible) { o.visible = false; deckList.push(o); } }
      else if (kind === 'g') {
        var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        ms.forEach(function (m) { var u = m.uniforms; if (!u) return; if (u.uBorn && o.userData.fvE) u.uBorn.value = NEVER; if (u.uBornG && o.name === 'ground') u.uBornG.value = NEVER; });
        if (o.isMesh && o.name === 'context-ground-decks' && o.visible) { o.visible = false; deckList.push(o); }
      } else if (o.userData && o.userData.born != null) o.userData.born = NEVER;
    });
  }
  function hideHeld() {
    if (!groundAt) roots(GROUND).forEach(function (r) { r.children.forEach(function (tg) { veil(tg, 'g'); }); });
    if (!cityAt) { if (groundAt) roots(['ground-near', 'ground-mid']).forEach(function (r) { r.children.forEach(function (tg) { veil(tg, 'd'); }); });   // ground arriving later: only its structures wait for the city
      roots(bIds()).forEach(function (r) { r.children.forEach(function (tg) { veil(tg, 'b'); }); }); var n = natureRoot(); if (n) n.visible = false; }
  }
  function holdCity() {   // the streamed ground and buildings hidden, the landmarks and models flat, the carpet of lights dark
    if (cityHeld) return; cityHeld = true;
    hideHeld();
    LOC = ctx.scene.getObjectByName('locals'); if (LOC) { locSY = LOC.scale.y; LOC.scale.y = locSY * MIN_H; LOC.updateMatrix(); LOC.updateMatrixWorld(true); }
    var FU = ctx.farview && ctx.farview.U; if (FU && FU.uGain && FU.uRibGain) { carpet = { g: FU.uGain.value, r: FU.uRibGain.value }; FU.uGain.value = 0; FU.uRibGain.value = 0; }
  }
  function stripDist(o) { var e = o.matrixWorld.elements; return Math.hypot(e[12], e[14]); }   // from the middle of the Strip (the Guide's origin)
  function delayOf(d, spread) { return spread * clamp((d - 1500) / 9000, 0, 1); }
  /* the ground comes up: every terrain and road tile already loaded starts its own arrival (farview.js: a dissolve in soft patches
     from uBorn; ground.js: a fade from uBornG) after a delay by its distance from the Strip */
  function releaseGround(spread) {
    groundAt = performance.now(); var now = groundAt / 1000, n = 0;
    roots(GROUND).forEach(function (r) {
      r.children.forEach(function (tg) {
        var d = stripDist(tg), b = now + (spread ? delayOf(d, T.groundRipple) : 0);
        tg.traverse(function (o) { var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(function (m) { var u = m.uniforms; if (!u) return;
          if (u.uBorn && o.userData.fvE) { u.uBorn.value = b; n++; } if (u.uBornG && o.name === 'ground') { u.uBornG.value = b; n++; } }); });
      });
    });
    if (ctx.farview) ctx.farview._fading = true;
    if (LOG) console.error('INTRO the ground coming up ' + (firstAt ? since(firstAt).toFixed(2) + ' s after the map first drew' : '') + ' (' + n + ' tile surfaces)');
    if (ctx) ctx.requestFrame();
  }
  /* the city rises: every streamed building tile already loaded starts its own rise (buildings.js: a tile rises from the ground,
     or dithers in close up, from its userData.born) after a delay by its distance from the Strip, so the city spreads outward;
     the ground's structures (parking decks, bridges) rise with it */
  function releaseCity(spread) {
    cityAt = performance.now();
    var now = cityAt / 1000, n = 0;
    roots(bIds()).forEach(function (r) {
      r.traverse(function (o) {
        if (!o.userData || o.userData.born == null || !o.parent) return;
        o.userData.born = now + (spread ? delayOf(stripDist(o.parent), T.cityRipple) : 0); n++;
      });
    });
    var nr = natureRoot(); if (nr) nr.visible = true;
    decks = [];
    deckList.forEach(function (o) { o.visible = true; if (spread) { decks.push({ m: o, sy: o.scale.y, at: now + delayOf(stripDist(o.parent || o), T.cityRipple) }); o.scale.y = o.scale.y * MIN_H; o.updateMatrix(); o.updateMatrixWorld(true); } });
    deckList = [];
    if (LOG) console.error('INTRO the city rising ' + (firstAt ? since(firstAt).toFixed(2) + ' s after the map first drew' : '') + ' (' + n + ' building parts, ' + decks.length + ' structure meshes)');
    if (ctx) ctx.requestFrame();
  }
  function cityFrame(u) {   // the landmarks, models and structures, and the carpet of lights, by the build clock
    if (LOC) { var k = Math.max(MIN_H, grow((u - T.cityAt) / T.localsDur)); LOC.scale.y = locSY * k; LOC.updateMatrix(); LOC.updateMatrixWorld(true); if (k >= 1) LOC = null; }
    if (decks && decks.length) { var tn = performance.now() / 1000, left = 0;
      decks.forEach(function (d) { if (d.done) return; var k2 = Math.max(MIN_H, grow((tn - d.at) / T.deckDur)); d.m.scale.y = d.sy * k2; d.m.updateMatrix(); d.m.updateMatrixWorld(true); if (k2 >= 1) d.done = true; else left++; });
      if (!left) decks = null; }
    if (carpet) { var FU = ctx.farview.U, c = ease((u - T.carpetStart) / T.carpetDur); FU.uGain.value = carpet.g * c; FU.uRibGain.value = carpet.r * c; if (c >= 1) carpet = null; }
  }
  function cityAll() {   // everything at once (a skip, the end): the ground and the city shown, the models standing, the lights on
    if (cityHeld && !groundAt) releaseGround(false);
    if (cityHeld && !cityAt) releaseCity(false);
    if (LOC) { LOC.scale.y = locSY; LOC.updateMatrix(); LOC.updateMatrixWorld(true); LOC = null; }
    if (decks) { decks.forEach(function (d) { d.m.scale.y = d.sy; d.m.updateMatrix(); d.m.updateMatrixWorld(true); }); decks = null; }
    if (carpet && ctx.farview) { ctx.farview.U.uGain.value = carpet.g; ctx.farview.U.uRibGain.value = carpet.r; carpet = null; }
  }

  /* ---------- the camera (the rig itself) ---------- */
  var B = null, myTween = null, P = null;
  function rigNow() { var r = VX.rig; return { tx: r.tx, tz: r.tz, dist: r.dist, yaw: r.yaw, tilt: r.tilt }; }
  function poseView() { var p = POSES[VX.W / VX.H < 1.15 ? 'upright' : 'wide'];
    return { tx: p.x, tz: -p.y, dist: p.dist, yaw: p.heading * D2R - VX.cam.AZ, pitch: p.pitch * D2R }; }
  function endView() {     // the normal opening view: ask the interface for its Reset View, read where it sent the rig, put the rig back
    var r = VX.rig, s = { tx: r.tx, tz: r.tz, dist: r.dist, tdist: r.tdist, yaw: r.yaw, tilt: r.tilt, tween: r.tween }, b = null;
    try {
      if (window.VDMUI && VDMUI.home) VDMUI.home(); else ctx.map.jumpTo(VDM.home || (VDM.topHome ? VDM.topHome() : { center: [-115.1398, 36.1699], zoom: 10, pitch: 0, bearing: 0 }));
      var tw = r.tween; b = tw && tw !== s.tween && tw.b ? { tx: tw.b.tx, tz: tw.b.tz, dist: tw.b.dist, yaw: tw.b.yaw != null ? tw.b.yaw : r.yaw, tilt: tw.b.tilt || 0 } : rigNow();
    } catch (e) { console.error('VDM intro: could not read the opening view: ' + (e && e.message || e)); }
    r.tx = s.tx; r.tz = s.tz; r.dist = s.dist; r.tdist = s.tdist; r.yaw = s.yaw; r.tilt = s.tilt; r.tween = s.tween; r.anchor = null; VX.cam.apply();
    return b;
  }
  var RB = 7 * D2R;
  function rigTilt(pitch, dist) { var hi = VX.cam.tiltMax(), v = pitch; if (pitch > hi) v = hi - RB * Math.log(1 - Math.min(pitch - hi, RB * 0.97) / RB); return v - VX.cam.tiltFor(dist); }
  function place(p, park) {
    var r = VX.rig; r.tx = p.tx; r.tz = p.tz; r.dist = r.tdist = p.dist; r.yaw = p.yaw; r.tilt = p.pitch != null ? rigTilt(p.pitch, p.dist) : p.tilt;
    r.vx = r.vz = r.vyaw = r.vtilt = 0; r.anchor = null;
    if (park) { var q = { tx: r.tx, tz: r.tz, dist: r.dist, yaw: r.yaw, tilt: r.tilt }; myTween = { a: q, b: q, t: 0, dur: 1e9, lift: 0, out: true, intro: true }; r.tween = myTween; }
    else { if (r.tween === myTween) r.tween = null; myTween = null; }
    VX.cam.apply(); view();
  }
  function view() {        // ctx.view as core-guide.js fills it, so modules after this one in the same frame see the new camera
    var V = ctx.view, cam = VX.camera, r = VX.rig, e = cam.matrixWorld.elements;
    V.eye.copy(cam.position); V.target.set(r.tx, 0, r.tz); V.dist = V.eye.distanceTo(V.target);
    V.pitch = VX.cam.curTilt() / D2R; var b = (VX.cam.AZ + VX.cam.curYaw()) / D2R; while (b > 180) b -= 360; while (b < -180) b += 360; V.bearing = b;
    var c = ctx.geo.toLngLat(r.tx, r.tz); V.lng = c.lng; V.lat = c.lat; V.k = ctx.geo.kAt(c.lat); if (VDM.distToZoom) V.zoom = VDM.distToZoom(r.dist, c.lat);
    V.right.set(e[0], e[1], e[2]); V.up.set(e[4], e[5], e[6]); V.forward.set(-e[8], -e[9], -e[10]); V.near = cam.near; V.far = cam.far;
    ctx.uniforms.uCam.value.copy(V.eye); ctx.uniforms.uViewDist.value = V.dist;
  }
  function driftPose(t) { return { tx: P.tx, tz: P.tz, dist: P.dist * Math.exp(K * t), yaw: P.yaw, pitch: P.pitch }; }

  /* THE MOVE at share x (0..1) of its time, from S (the rig as the drift left it, moving vL in log distance a second) to B.
     The height (log distance) leaves at the drift's own speed and comes to rest with no jolt (a quintic ease with the start
     speed added); the place looked at moves on the same curve. 'rise': the heading and the tilt on that curve too, so the
     whole camera moves as one. 'sweep': the turn leads (done by 78% of the time) and the tilt toward straight down lags (it
     starts at 12%), so the camera turns while still looking across the valley and the valley swings round under it. */
  function moveAt(x, S, Bv, vL, dur, kind) {
    var e = smoother(x), lS = Math.log(S.dist), lB = Math.log(Bv.dist);
    var L = lS + vL * dur * x * (1 - x) * (1 - x) + (lB - lS) * e;
    var eY = kind === 'sweep' ? smoother(x / 0.78) : e, eP = kind === 'sweep' ? smoother((x - 0.12) / 0.88) : e;
    return { tx: S.tx + (Bv.tx - S.tx) * e, tz: S.tz + (Bv.tz - S.tz) * e, dist: Math.exp(L), yaw: S.yaw + (Bv.yaw - S.yaw) * eY, tilt: S.tilt + (Bv.tilt - S.tilt) * eP };
  }

  /* ---------- the run ---------- */
  var dipAt = 0, landAt = 0, revealAt = 0, builtAt = 0, timer = 0, quickDip = false, topAt = 0, lastF = 0;
  function tNow() { return firstAt ? since(firstAt) : 0; }
  function rel(t0) { return t0 && firstAt ? +((t0 - firstAt) / 1000).toFixed(2) : null; }
  function ftStats(a) { a = a.slice().sort(function (x, y) { return x - y; }); if (!a.length) return { n: 0 };
    return { n: a.length, median: +a[a.length >> 1].toFixed(1), p90: +a[Math.floor(a.length * 0.9)].toFixed(1), worst: +a[a.length - 1].toFixed(1) }; }
  /* the quick fade: the view fades to the dusk colour (the logo with it); under it the camera goes to the normal view */
  function startDip(quick) {
    if (!/^(build|move)$/.test(phase)) return;
    if (VX && VX.rig && VX.rig.tween === myTween) VX.rig.tween = null;
    phase = 'dipout'; dipAt = performance.now(); quickDip = !!quick; cardOut(quick ? T.hurryDipOut : T.dipOut);
    var d = dipEl(), dur = quick ? T.hurryDipOut : T.dipOut;
    d.style.transition = 'opacity ' + dur + 's ' + C_FADE; void d.offsetWidth; d.style.opacity = '1';
    if (LOG) console.error('INTRO quick fade at ' + tNow().toFixed(2) + ' s after the map first drew' + (quick ? ' (hurried)' : '') + (fallback ? ' (' + fallback + ')' : ''));
  }
  var landFrames = 0;
  function land() {
    phase = 'land'; landAt = performance.now(); calmFrames = 0; calmSince = 0; landFrames = 0;
    restoreModel(); cityAll();
    if (B) place(B, false);
    var cv = document.getElementById('gl');
    if (cv && !RM) { cv.style.transition = 'none'; cv.style.transformOrigin = '50% 50%'; cv.style.transform = 'scale(' + T.arrive + ')'; }
    if (box) { box.style.transition = 'none'; box.style.opacity = '0'; }
    if (ctx) ctx.requestFrame();
  }
  function check() {
    if (PSHOT || phase === 'reveal' || phase === 'done') return;
    drawLine(fullAt ? 1 : lineTarget());
    var t = since(born);
    if (phase === 'load') {
      if (window.VDM && VDM.FLAT) { if (LOG) console.error('INTRO the flat map: leaving at once'); reveal(false); return; }
      if (t >= T.hardCap) reveal(true); return;
    }
    if (phase === 'wait') { if (mapReady() || since(firstAt) >= T.plainMax) reveal(false); return; }
    if (phase === 'dipout') { if (since(dipAt) >= (quickDip ? T.hurryDipOut : T.dipOut) + 0.02) land(); return; }
    /* after the quick fade the normal view shows with its ground in, or after a short hold: the plain ground covers what is
       still on its way, and it arrives softly */
    if (phase === 'land') { if ((groundReady() && fvReady() && landFrames >= 2) || mapReady() || since(landAt) >= (hurry ? T.hurryLandHold : T.landHold)) reveal(hurry); return; }
    if (phase === 'build' && since(firstAt) >= T.moveMax + 2) { fallback = 'stalled'; startDip(false); }   // no frames at all: never hang
  }
  function loop() { timer = 0; check(); if (phase !== 'reveal' && phase !== 'done') timer = setTimeout(loop, 50); }
  if (!PSHOT) loop();

  var EVTS = ['pointerdown', 'mousedown', 'touchstart', 'wheel', 'keydown', 'dblclick'];
  function onInput(e) {
    if (phase === 'reveal' || phase === 'done') return;
    if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta|CapsLock|Tab)$/.test(e.key)) return;
    if (!PLAY) { if (!hurry) { hurry = true; if (LOG) console.error('INTRO input in phase ' + phase + ' at ' + since(born).toFixed(2) + ' s after the page started'); if (phase === 'wait') reveal(true); } return; }
    e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); if (e.type === 'wheel' && e.cancelable) e.preventDefault();
    if (hurry) return;
    hurry = true; if (LOG) console.error('INTRO hurried in phase ' + phase + ' at ' + since(born).toFixed(2) + ' s after the page started');
    if (phase === 'build' || phase === 'move') quickMove();
    else if (phase === 'wait') reveal(true);
  }
  if (!PSHOT) EVTS.forEach(function (t) { window.addEventListener(t, onInput, { capture: true, passive: false }); });
  function unlisten() { EVTS.forEach(function (t) { window.removeEventListener(t, onInput, { capture: true, passive: false }); }); }

  /* the map fades in from the colour, settling to its true size; the interface with it */
  function reveal(quick) {
    if (phase === 'reveal' || phase === 'done') return;
    var wasPlay = PLAY && phase === 'land';
    phase = 'reveal'; revealAt = performance.now(); unlisten();
    if (timer) { clearTimeout(timer); timer = 0; }
    restoreModel(); if (ctx) cityAll();
    var dur = wasPlay ? (quick ? T.hurryDipIn : T.dipIn) : quick ? T.hurryPlainFade : T.plainFade;
    if (sweep) { sweep.style.transition = 'transform ' + Math.min(dur, 0.4) + 's ' + C_OUT; drawLine(1); }
    if (box) { box.classList.add('through'); box.style.transition = 'opacity ' + dur + 's ' + C_FADE; box.style.opacity = '0'; }
    if (dip) { dip.style.transition = 'opacity ' + dur + 's ' + C_OUT; dip.style.opacity = '0'; }
    var cv = document.getElementById('gl');
    if (cv && cv.style.transform) { cv.style.transition = 'transform ' + dur + 's ' + C_OUT; cv.style.transform = 'scale(1)'; }
    var ud = wasPlay ? (quick ? T.hurryUiFade : T.uiFade) : dur;
    if (PLAY) { HTML.style.setProperty('--vdm-intro-w', '0s'); HTML.style.setProperty('--vdm-intro-d', ud + 's'); HTML.classList.add('vdm-intro-rise'); setU(1); namesOn(); }
    setTimeout(function () { dropBox(); dropDip(); }, (dur + 0.05) * 1000);
    setTimeout(finish, (Math.max(dur, PLAY ? ud : 0) + 0.1) * 1000);
    if (ctx) ctx.requestFrame();
    if (LOG) console.error('INTRO map fading in at ' + tNow().toFixed(2) + ' s after its first frame (' + since(born).toFixed(2) + ' s after the page started), for ' + dur + ' s' + (quick ? ' (hurried)' : '') + '; view ground in: ' + (ctx ? groundReady() && fvReady() : false));
  }
  function dropBox() { if (box && box.parentNode) box.parentNode.removeChild(box); box = mark = sweep = posEl = null; }
  function namesOn() { try { if (window.VDM && VDM.labels && VDM.labels.show) VDM.labels.show(true, 0); } catch (e) {} }
  function finish() {
    if (phase === 'done') return;
    var wasLive = phase !== 'reveal' && B; phase = 'done'; unlisten(); dropBox(); dropDip();
    restoreModel(); if (ctx) cityAll();
    if (VX && VX.rig && VX.rig.tween === myTween) { VX.rig.tween = null; } myTween = null;
    if (wasLive) place(B, false);
    var cv = document.getElementById('gl'); if (cv) { cv.style.transition = ''; cv.style.transform = ''; cv.style.transformOrigin = ''; }
    HTML.classList.remove('vdm-intro-ui', 'vdm-intro-rise', 'vdm-intro-flat'); namesOn();
    ['--vdm-intro-u', '--vdm-intro-w', '--vdm-intro-d'].forEach(function (p) { HTML.style.removeProperty(p); });
    if (ctx) ctx.requestFrame();
    if (LOG) console.error('INTRO at rest ' + since(born).toFixed(2) + ' s after the page started; after the map first drew: build started ' + rel(buildAt) + ', city rising ' + rel(cityAt) + ', resting view loaded ' + rel(topAt) + ', logo full ' + rel(builtAt) + ', move ' + rel(moveAt0) + ' to ' + rel(moveEnd) + ', quick fade ' + rel(dipAt) + ', at rest ' + rel(performance.now()) + '; view ground in at rest: ' + (ctx ? groundReady() && fvReady() : false));
  }

  /* ---------- the frame hook: reads the clock, never counts frames for time ---------- */
  var uiEndAt = 0, homeDone = false, homeAsked = false, moveAt0 = 0, moveEnd = 0, uiOn = false, fallback = null, buildFT = [], moveFT = [];
  var buildAt = 0, warmAt = 0, mvS = null, mvV = 0, bLast = 0, moveLog = [], groundRun = 0, viewGroundAt = 0;
  var sunAt = 0, sunUp = false;
  function sunNow(now) { sunAt = now; try { if (VX && VX.sunDirty) VX.sunDirty(); } catch (e) {} }
  function askHome() {
    if (homeAsked) return; homeAsked = true;
    if (window.VDM && typeof VDM.prefetchHome === 'function') {
      try { var pr = VDM.prefetchHome(); if (pr && pr.then) pr.then(function (r) { if (!r || !r.replaced) { homeDone = true; topAt = performance.now(); } }); else homeDone = true; } catch (e) { homeDone = true; } }
    else homeDone = true;
  }
  function warm() {
    var R = VX.renderer, nt = 0, seen = new Set(), t0 = performance.now();
    function tex(v) { if (v && v.isTexture && !seen.has(v)) { seen.add(v); try { R.initTexture(v); nt++; } catch (e) {} } }
    if (R.initTexture) ctx.scene.traverse(function (o) {
      var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      ms.forEach(function (m) { for (var k in m) if (m[k] && m[k].isTexture) tex(m[k]); var u = m.uniforms; if (u) for (var q in u) tex(u[q] && u[q].value); });
      var d = o.userData; if (d) for (var j in d) tex(d[j]);
    });
    if (LOG) console.error('INTRO warmed before the move: ' + nt + ' textures in ' + Math.round(performance.now() - t0) + ' ms');
  }
  function frameLive() {
    var now = performance.now();
    if (phase === 'load') {
      firstAt = now; askReady();
      if (!PLAY) {   // the logo leaves as the map's first frame is drawn
        phase = 'wait'; if (box) box.classList.add('through', 'mapon');
        if (LOG) console.error('INTRO plain: map first drawn ' + since(born).toFixed(2) + ' s after the page started');
        reveal(true); return;
      }
      B = endView(); P = poseView();
      if (!B) { phase = 'land'; landAt = now; dipEl().style.opacity = '1'; return; }
      B.yaw = P.yaw + wrapRad(B.yaw - P.yaw);
      if (hurry) { place(B, false); reveal(true); return; }
      M = findModel(); holdCity(); applyModel(0); sunNow(now);
      phase = 'build'; place(driftPose(0), true); sheetFollow();
      if (box) box.classList.add('mapon');   // the dusk colour eases off the first frame
      ctx.requestFrame();
      if (LOG) console.error('INTRO map first drawn ' + since(born).toFixed(2) + ' s after the page started; resort slots ' + (M ? M.slots.length : 0) + ', landmarks ' + (M ? M.heroes.length : 0) + ', Guide building meshes ' + (M ? M.ctxs.length : 0));
      return;
    }
    if (lastF && phase === 'build' && tNow() > 0.8) buildFT.push(now - lastF);
    if (lastF && phase === 'move') moveFT.push(now - lastF);
    lastF = now;
    if (phase === 'build' || phase === 'move') { stripFrame(now); return; }
    if (phase === 'land') landFrames++;
    if (phase === 'wait' || phase === 'land') { if (calmNow()) calmFrames++; else { calmFrames = 0; calmSince = 0; } check(); }
  }
  function stripFrame(now) {
    var r = VX.rig, t = tNow();
    if (phase === 'build') {
      if (r.tween !== myTween) { hurry = true; restoreModel(); cityAll(); fullAt = performance.now(); cardOut(T.hurryDipOut); moveEnd = performance.now(); uiIn(); endStrip(); return; }   // something else took the camera: the opening steps aside, no fade
      place(driftPose(t), true);
      var gIn = groundReady() && fvReady(); groundRun = gIn ? groundRun + 1 : 0;
      if (groundRun >= 2 && !viewGroundAt) viewGroundAt = now;
      /* the ground and the roads first: the build starts once the starting view's ground is in (at most T.riseHold s) */
      if (!buildAt) {
        if (viewGroundAt || t >= T.riseHold) { buildAt = now; releaseGround(true); if (LOG) console.error('INTRO build starts ' + t.toFixed(2) + ' s after the map first drew (view ground in: ' + !!viewGroundAt + ')'); }
        else { applyModel(0); hideHeld(); bShare = Math.max(bShare, Math.min(0.15, 0.15 * t / T.riseHold)); return; }
      }
      var u = since(buildAt);
      applyModel(u); if (!cityAt) hideHeld(); ctx.requestFrame();
      /* the sun's shadow maps: drawn flat at the first frame (no tall shadow of a resort not yet risen), again once the Strip
         stands (a redraw costs a long frame, so not more often) */
      if (!sunUp && u >= RISE_END) { sunUp = true; sunNow(now); }
      if (!cityAt && u >= T.cityAt) releaseCity(true);
      cityFrame(u);
      if (homeDone && !topAt) topAt = now;
      /* the logo fills with the build and the real load: never backwards, never frozen, full when the move begins */
      var dt = bLast ? Math.min(0.25, (now - bLast) / 1000) : 0; bLast = now;
      var target = Math.max(Math.min(u / T.build, 0.4 + 0.6 * allShare()), t / T.moveMax) * 0.97;
      bShare = clamp(Math.max(bShare + (target - bShare) * (1 - Math.exp(-dt / 0.3)), bShare + 0.02 * dt), bShare, 0.97);
      /* THE MOVE WAITS FOR: the Strip standing with its lights up, at least T.minMove s; the starting view's ground (and, until
         T.homeWait s, the resting view's tiles); never longer than T.moveMax s */
      var standing = u >= T.build && t >= T.minMove;
      var go = standing && ((viewGroundAt && (homeDone || t >= T.homeWait)) || t >= T.moveMax || tooSlow());   // (a device too slow for the move: the quick fade at once, no waiting)
      if (go && !warmAt) {
        builtAt = now; fullAt = now; bShare = 1; drawLine(1);
        if (tooSlow()) { slowStep(); }
        /* textures of everything loaded but not yet drawn (the resting view's tiles, kept hidden) uploaded now, on a still
           moment for the GPU (the camera keeps drifting), so none of it stalls a frame of the move */
        warm(); warmAt = now; cardOut(T.logoFade); return;
      }
      if (warmAt && since(warmAt) >= 0.12) startMove(now, t);
      return;
    }
    if (phase === 'move') {
      if (r.tween !== myTween) { moveEnd = now; uiIn(); endStrip(); return; }   // the visitor took the camera
      var dur = moveDur(), s = since(moveAt0), x = clamp(s / dur, 0, 1);
      if (!uiOn && s >= dur - T.uiLead) uiIn(Math.max(0.3, dur - s), true);
      if (x >= 1) { place(B, false); moveEnd = now; endStrip(); return; }
      place(moveAt(x, mvS, B, mvV, dur, KIND), true);
      if (LOG && moveLog.length < 400) moveLog.push([+s.toFixed(3), Math.round(r.dist)]);
    }
  }
  var mvDur = 0;
  function moveDur() { return mvDur || T.move[KIND]; }
  function tooSlow() { var h = ftStats(buildFT); return h.n >= 8 && (h.median > T.slowMedian || h.p90 > T.slowP90) && Q.get('introForce') !== '1'; }   // (&introForce=1: a test switch, the move even on slow frames)
  /* a slow device: one detail level lighter for the move (and the visit), on the still moment before it, so the change
     itself costs no frame of the move; never below light; not when the level is held by the site's own settings or set in the address */
  function slowStep() {
    var L = window.VDM && VDM.level ? VDM.level() : null, i = L ? ['full', 'balanced', 'light'].indexOf(L.level) : -1;
    fallback = 'slow';
    if (i >= 0 && i < 2 && !VDM.levelHeld && !Q.get('tier') && VDM.setLevel) { VDM.setLevel(['full', 'balanced', 'light'][i + 1]); if (LOG) console.error('INTRO slow build frames ' + JSON.stringify(ftStats(buildFT)) + ': the move plays shorter, the detail ' + L.level + ' to ' + ['full', 'balanced', 'light'][i + 1]); }
    else if (LOG) console.error('INTRO slow build frames ' + JSON.stringify(ftStats(buildFT)) + ': the move plays shorter');
  }
  /* a click (or anything that hurries the opening) during the build or the move: the zoom out plays quick from where the
     camera is, never a fade through a plain colour */
  function quickMove() {
    var now = performance.now();
    if (phase === 'build') { builtAt = builtAt || now; fullAt = now; bShare = 1; drawLine(1); cardOut(T.hurryDipOut); mvDur = T.moveQuick; startMove(now, tNow()); return; }
    if (phase === 'move') {
      var left = moveDur() - since(moveAt0); if (left <= T.moveQuick) return;
      mvS = rigNow(); mvV = 0; mvDur = T.moveQuick; moveAt0 = now;
      if (!uiOn) uiIn(T.moveQuick, true);
      if (LOG) console.error('INTRO hurried: the rest of the move in ' + T.moveQuick + ' s');
    }
  }
  function startMove(now, t) {
    var h = ftStats(buildFT);
    if (!mvDur) mvDur = tooSlow() ? T.moveSlow : T.move[KIND];
    restoreModel(); cityAll();
    var B2 = endView(); if (B2) { B2.yaw = VX.rig.yaw + wrapRad(B2.yaw - VX.rig.yaw); B = B2; }
    mvS = rigNow(); mvV = K;
    phase = 'move'; moveAt0 = now; if (ctx) ctx.requestFrame();
    if (LOG) console.error('INTRO ' + KIND + ' move from ' + t.toFixed(2) + ' s after the map first drew (' + since(born).toFixed(2) + ' s after the page started); build frames ' + JSON.stringify(h) + '; starting view ground in at ' + rel(viewGroundAt) + '; resting view loaded: ' + homeDone + (topAt ? ' (at ' + rel(topAt) + ')' : ''));
  }
  function uiIn(dur, flat) {
    if (uiOn) return; uiOn = true;
    /* the menu begins to appear: from now on the page is the visitor's */
    unlisten(); if (box) box.classList.add('through');
    if (flat) HTML.classList.add('vdm-intro-flat');
    uiEndAt = performance.now() + (dur || T.uiFade) * 1000;
    HTML.style.setProperty('--vdm-intro-w', '0s'); HTML.style.setProperty('--vdm-intro-d', (dur || T.uiFade).toFixed(3) + 's'); HTML.classList.add('vdm-intro-rise'); setU(1); namesOn();
  }
  function endStrip() {   // the move has landed: the overlay goes, the interface is fading in
    phase = 'reveal'; revealAt = performance.now(); unlisten(); if (timer) { clearTimeout(timer); timer = 0; }
    dropBox(); dropDip();
    setTimeout(finish, Math.max(T.uiFade * 1000, uiEndAt - performance.now()) + 100);
    if (LOG) { var rn = rigNow(); console.error('INTRO move landed at ' + tNow().toFixed(2) + ' s after the map first drew; move frames ' + JSON.stringify(ftStats(moveFT)) + '; on Reset View exactly: ' + (rn.tx === B.tx && rn.tz === B.tz && rn.dist === B.dist && rn.yaw === B.yaw && rn.tilt === B.tilt) + '; view ground in: ' + (groundReady() && fvReady())); }
  }

  /* ---------- posed pictures (?shot=1&introPose=start | <0..1>) ---------- */
  var poseHold = null;
  function frameShot() {
    if (phase !== 'load') return;
    phase = 'posed'; firstAt = performance.now();
    P = poseView(); B = endView();
    if (PS === 'start' || PS === 'poster' || !B) place({ tx: P.tx, tz: P.tz, dist: P.dist, yaw: P.yaw, pitch: P.pitch }, false);
    else {   // the move at share x, from the drift as it stands 5.5 s after the first frame
      var x = clamp(+PS || 0, 0, 1), d0 = driftPose(5.5); B.yaw = P.yaw + wrapRad(B.yaw - P.yaw);
      place(d0, false); var S = rigNow();
      place(moveAt(x, S, B, K, T.move[KIND], KIND), false);
    }
    ctx.requestFrame(); release();
    if (LOG) console.error('INTRO posed ' + PS + ': ' + JSON.stringify(rigNow()) + ' pitch ' + (VX.cam.curTilt() / D2R).toFixed(1) + ' heading ' + ((VX.cam.AZ + VX.cam.curYaw()) / D2R).toFixed(1) + ' W ' + VX.W + ' H ' + VX.H);
  }
  function release() { if (poseHold) { var r = poseHold; poseHold = null; setTimeout(r, 80); } }

  var mod = {
    id: 'intro',
    init: function (c) {
      ctx = c; VX = c.VX || window.VX;
      if (PSHOT && ctx.hold) poseHold = ctx.hold();
      if (!PSHOT) { try { makeSheet(); } catch (e) { console.error('VDM intro: no plain ground: ' + (e && e.message || e)); } }
      c.on('ready', function () { if (PLAY && !PSHOT && !hurry) askHome(); c.requestFrame(); });   // the resting view's tiles from the start
    },
    frame: function () {
      if (sheet) { sheetFollow(); if (phase === 'done') sheetCheck(); }
      if (phase === 'done' || phase === 'reveal') return;
      if (PSHOT) frameShot(); else frameLive();
    }
  };
  /* after the opening the frame hook runs only when the page draws: the plain ground is also checked on a timer */
  if (!PSHOT) (function sheetTimer() { setTimeout(function () { if (!sheet) return; if (phase === 'done') { sheetCheck(); if (ctx) ctx.requestFrame(); } sheetTimer(); }, 600); })();

  window.VDMIntro = {
    timeline: T, poses: POSES, move: KIND,
    now: function () { return { t: firstAt ? tNow() : null, sincePage: since(born), phase: phase, hurried: hurry, logo: +bShare.toFixed(3), loadShare: ctx ? +loadShare().toFixed(3) : null,
      buildAt: rel(buildAt), cityAt: rel(cityAt), viewGroundAt: rel(viewGroundAt), logoFull: rel(builtAt), topLoadedAt: rel(topAt), moveAt: rel(moveAt0), moveEnd: rel(moveEnd), quickFade: rel(dipAt), plainGround: !!sheet,
      flat: !!(window.VDM && VDM.FLAT), move: KIND, moveLog: LOG ? moveLog : null }; }
  };

  /* the Project Dashboard opened while the opening plays: the opening ends at once, under the layer */
  function dashEnd() {
    if (PSHOT || phase === 'done') return;
    hurry = true; if (LOG) console.error('INTRO the dashboard opened in phase ' + phase + ': the opening ends at once');
    if (timer) { clearTimeout(timer); timer = 0; }
    finish();
  }
  if (!PSHOT && window.MutationObserver) {
    var dashMO = new MutationObserver(function () {
      if (phase === 'done') { dashMO.disconnect(); return; }
      if (HTML.classList.contains('vdm-dash-on')) { dashMO.disconnect(); dashEnd(); }
    });
    dashMO.observe(HTML, { attributes: true, attributeFilter: ['class'] });
  }

  var V0 = window.VDM = window.VDM || {};
  if (typeof V0.use === 'function') V0.use(mod); else (V0.modules = V0.modules || []).push(mod);
})();
