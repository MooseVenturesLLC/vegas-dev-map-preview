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
  /* site controls */ if (window.VDMSite && VDMSite.get('open.on') === false && Q.get('intro') !== '1' && !PSHOT) { plainOnly(); return; }
  if (Q.get('intro') === '0' && !PSHOT) { plainOnly(); return; }   // off: no logo, no move; the plain dusk ground until the real ground is in
  /* the address asks for the Project Dashboard (app/ui/ui.js opens it as a layer over the map, z-index 900): no opening at all */
  if (location.hash === '#dashboard' && !PSHOT) { plainOnly(); return; }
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
  /* the logo's shape, carried in this file so it shows from the first paint with no fetch of its own (the lead, 2026-12-22: on a
     first visit over a slow line the picture took 1.3 to 3 s to arrive): an alpha-only copy of ui/assets/appliedAnalysis-logo.png
     at 880 px wide, used only as the mask the white fills (23 kB). The menu's own logo is still that file. */
  var LOGO = 'data:image/png;base64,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';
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
     the view's ground is all in after the opening (see sheetCheck).
     BLACK CANYON (2026-12-23): in one box, the gorge from Hoover Dam to Lake Mohave, the real ground goes far deeper than the
     sheet (the river about 240 m down at the dam). There the sheet has a hole, exactly that box, and a second sheet of the same
     colour lies 600 m down, seen only through the hole. The box is read from its one home, engine/tiles.js (ctx.ground.canyon);
     with &canyon=0 there is no box and no hole. */
  var sheet = null, sheetCalm = 0, sheetT = 0;
  function makeSheet() {
    var T3 = ctx.THREE || window.THREE; if (!T3 || sheet) return;
    sheet = sheetMesh(T3); ctx.scene.add(sheet);
  }
  function sheetMesh(T3) {
    var u = T3.UniformsUtils.merge([T3.UniformsLib.fog]); u.uC = { value: new T3.Vector3(0.06, 0.059, 0.064) };
    u.uGorge = { value: new T3.Vector4(1, 1, 0, 0) };   // the canyon box in the world: x and z of its north-west and south-east corners (this one is empty: no hole)
    var m = new T3.ShaderMaterial({ uniforms: u, fog: true, depthWrite: true, side: T3.DoubleSide,
      vertexShader: ['#include <fog_pars_vertex>', 'varying vec3 vW;', 'void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;', '#include <fog_vertex>', '}'].join('\n'),
      fragmentShader: ['#include <fog_pars_fragment>', 'uniform vec3 uC;uniform vec4 uGorge;varying vec3 vW;',
        'float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
        'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}',
        'void main(){vec2 p=vW.xz;float fw=max(fwidth(p.x),1.);float n=mix(vn(p/420.)*.6+vn(p/97.)*.4,.5,smoothstep(20.,90.,fw));',
        ' if(vW.y>-200.&&p.x>uGorge.x&&p.x<uGorge.z&&p.y>uGorge.y&&p.y<uGorge.w)discard;',   // the hole: the upper sheet only
        ' gl_FragColor=vec4(uC*(.92+.16*n),1.);', '#include <fog_fragment>', '#include <tonemapping_fragment>', ' gl_FragColor.a=.5;}'].join('\n') });
    var g = new T3.PlaneGeometry(400000, 400000, 1, 1); g.rotateX(-Math.PI / 2);
    /* the second sheet, 525 m under the first (600 m down): the same four corners again in the same mesh, so both come and go as one */
    var a = g.attributes.position.array, n = a.length / 3, P = new Float32Array(a.length * 2), I = Array.prototype.slice.call(g.index.array);
    P.set(a); P.set(a, a.length); for (var i = 0; i < n; i++) P[a.length + i * 3 + 1] = -525;
    g.dispose(); g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setIndex(I.concat(I.map(function (k) { return k + n; })));
    var me = new T3.Mesh(g, m); me.name = 'intro-plain-ground'; me.renderOrder = -40; me.frustumCulled = false; me.position.y = -75;
    /* the box is asked for just before the sheet is drawn: this file starts before the engine that owns it */
    me.onBeforeRender = function () { var C = window.VDM && VDM.ctx, G = C && C.ground; if (!G || !C.geo) return; me.onBeforeRender = function () {};
      var b = G.canyon; if (!b) return; var nw = C.geo.toWorld(b[0], b[3]), se = C.geo.toWorld(b[2], b[1]);
      m.uniforms.uGorge.value.set(nw.x, nw.z, se.x, se.z); m.uniformsNeedUpdate = true; };
    return me;
  }
  /* THE OPENING OFF (&intro=0, turned off in the site's own settings, or the page opened on the dashboard): no logo and no move,
     but never black and never bare ground: the map's canvas fades in from the page's dusk colour on its first frame, and the
     same plain ground sheet lies under the valley until the view's ground has been all in for a second and a half (the lead,
     2026-12-22: with the opening off the map was black, then water blue for about 3 s). A function declaration, so it can be
     called from the early returns above. */
  function plainOnly() {
    var c0 = null, sh = null, calm = 0, tLast = 0, shown = false, cv = document.getElementById('gl');
    if (cv) { cv.style.transition = 'none'; cv.style.opacity = '0'; }   // at once: the canvas is black from the moment the engine makes it
    function groundIn() {
      var st = null; try { st = c0.tiles && c0.tiles.stats ? c0.tiles.stats() : null; } catch (e) {}
      if (!st || !st.layers) return true; var any = false;
      for (var k in st.layers) { if (!/^(fv-|ground-)/.test(k)) continue; var l = st.layers[k];
        if ((l.queued || 0) + (l.building || 0) - (l.pv || 0) > 0) return false; if (/^fv-/.test(k) && l.loaded) any = true; }
      return any;
    }
    function drop() { if (!sh) return; c0.scene.remove(sh); sh.geometry.dispose(); sh.material.dispose(); sh = null; c0.requestFrame(); }
    var plainMod = { id: 'intro-plain',
      init: function (c) { c0 = c; cv = document.getElementById('gl'); if (cv) { cv.style.transition = 'none'; cv.style.opacity = '0'; }
        var T3 = c.THREE || window.THREE; if (T3 && c.scene) { try { sh = sheetMesh(T3); c.scene.add(sh); } catch (e) { sh = null; } } },
      frame: function (c) {
        if (!shown) { shown = true; if (cv) requestAnimationFrame(function () { cv.style.transition = 'opacity .45s ease-out'; cv.style.opacity = '1'; }); }
        if (!sh) return; var V = c.view; if (V) { sh.position.x = Math.round(V.target.x / 1000) * 1000; sh.position.z = Math.round(V.target.z / 1000) * 1000; sh.updateMatrixWorld(true); }
        var now = performance.now(); if (now - tLast < 500) return; tLast = now;
        calm = groundIn() ? calm + 1 : 0; if (calm >= 3) drop();
      } };
    /* this file loads before the engine: the module waits in VDM.modules as the opening's own does */
    var V1 = window.VDM = window.VDM || {};
    if (typeof V1.use === 'function') V1.use(plainMod); else (V1.modules = V1.modules || []).push(plainMod);
    /* the frame hook runs only when the page draws: after the first frames the check also runs on a timer until the sheet goes */
    (function tick() { setTimeout(function () { if (!sh || !c0) { if (!c0) tick(); return; } calm = groundIn() ? calm + 1 : 0; if (calm >= 3) drop(); else tick(); }, 600); })();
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
