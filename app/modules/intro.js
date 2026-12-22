/* Vegas Dev Map: the opening, eighth version (owner, 2026-12-21 late night: "can we also toy with making the opening a cooler
 * animation and not just a black screen can we try to make the zoom out clean and cool looking"; then "make the laoding screen a
 * better angle of the strip so it shows less open space behind the stip and so u can see it a little closer too").
 * Earlier words that still hold: the logo in the middle, white only, the map showing behind it (no haze, no blur, no colour
 * panel behind the logo), no staggered pop-in, no view that arrives half loaded, one clean move to the bird's eye view.
 *
 * THE OPENING NOW:
 *   1. From the first paint: a still picture of OUR OWN map at the starting view (a poster, site/poster-wide.jpg on a wide
 *      screen, site/poster-tall.jpg upright; made from this page by the picture tool, see POSES below), the white logo over it,
 *      filling with the real load. The poster is alive: it drifts back very slowly (a scale set by the browser's own clock, on
 *      the compositor, so a busy page never stutters it), exactly as the camera will drift.
 *   2. The real 3D map draws behind the poster from its first frame, on the same view and the same drift. When the ground,
 *      far ground and far lights of that view are in (at most T.handMax s after the map's first frame), the poster cross-fades
 *      away over T.xfade s. Same camera, same framing, same drift: nothing jumps.
 *   3. The wait: the camera keeps drifting back, slowly and steadily (set from the clock every frame), while VDM.prefetchHome()
 *      loads the bird's eye view hidden. The logo's fill follows the real load (never backwards, never frozen, at least
 *      T.buildMin s, at most T.ceil s / T.ceilPhone s upright from the map's first frame).
 *   4. When it is in: textures uploaded on a still frame, the logo fades (T.logoFade s), and ONE move of T.move[kind] s from
 *      wherever the drift is, at the drift's own speed, to exactly Reset View's view (VDM.homeCamera()), placed from the clock
 *      every frame, eased to rest. Two moves (&introMove=): 'rise' (up and back, every part of the camera on one curve) and
 *      'sweep' (the same rise, the turn led early while the camera is still oblique, so the valley swings round under it as it
 *      climbs). The menu, dots and names fade in together over its last T.uiLead s.
 *   Frames too slow during the wait (median over T.slowMedian or 90% over T.slowP90 ms): the quick fade through black instead
 *   of the move. A click, key or wheel: the same quick fade to the valley. Reduced motion (or &introRM=1), ?sel=, #v=, #shot: the
 *   poster and logo, no drift, gone at the map's first frame. The flat map: gone at once. &intro=0 and #dashboard (and #approve
 *   in dev mode): no opening at all. From the moment the menu begins to fade in, the page is the visitor's: no skip listeners,
 *   the overlay lets every click through. The dashboard opened during the opening ends it at once.
 *
 * PICTURES (the posters and posed checks): ?shot=1&ui=0&names=0&introPose=poster places the camera on the starting view at the
 *   moment the poster shows (nothing of the opening drawn); &introPose=<0..1> places it at that share of the move (&introMove=).
 *   &introStart=x,y,dist,pitch,heading tries another starting view (metres east and north of the Guide's origin, metres from
 *   eye to the point looked at, degrees off straight down, compass degrees). Remake both posters after changing POSES:
 *     python3 -I tools/shot.py "stage/app/site/index.html?shot=1&ui=0&names=0&introPose=poster" stage/app/site/poster-wide.png 1728 720 30000
 *     python3 -I tools/shot.py "stage/app/site/index.html?shot=1&ui=0&names=0&introPose=poster" stage/app/site/poster-tall.png 540 1170 30000
 *   then (in stage/app/site) each to JPEG under 120 KB and the PNGs removed:
 *     sips -s format jpeg -s formatOptions 30 --resampleWidth 1440 poster-wide.png --out poster-wide.jpg
 *     sips -s format jpeg -s formatOptions 40 --resampleWidth 450 poster-tall.png --out poster-tall.jpg && rm poster-wide.png poster-tall.png
 * Switches: &introLog=1 prints the moments; &introMove=rise|sweep; &introForce=1 (test only) makes the move even when the wait's
 *   frames are too slow for it. window.VDMIntro: .timeline, .poses, .now().
 * KNOWN, NOT FIXED HERE (2026-12-21 night): for a moment half way up the move a district north-west of the Strip shows as one or
 *   two darker squares fading in and out. Ruled out by test runs: the near, mid and far buildings layers, the ground and nature
 *   layers, the development models and landmarks, the close sun shadow maps, the regional sun shadow, loading (the view half way
 *   up prefetched beforehand: no change). Most likely the far view's own streamed town data (app/modules/farview.js, den/blt). */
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
  var PLAY = PSHOT || (!ASKED && !RM);   // the full opening; otherwise the poster and logo until the map's first frame
  var LOG = Q.get('introLog') === '1';
  var D2R = Math.PI / 180;
  var KIND = Q.get('introMove') === 'rise' ? 'rise' : 'sweep';   // the default is the owner's choice from the two films (2026-12-22: "The slow turn")

  /* ---------- THE STARTING VIEW: plain numbers, one place ----------
     x, y: the point looked at, metres east and north of the Guide's origin (36.115, -115.1725); dist: metres from the eye to
     that point; pitch: degrees off straight down; heading: compass degrees the camera looks toward; logo: where the logo's
     middle sits, as a share of the screen's height from the top. This is the view at the moment the poster shows (the drift's
     far end, DP s): before it the camera is a little nearer. The posters are pictures of exactly this view. */
  var POSES = {
    wide: { x: 560, y: 40, dist: 5800, pitch: 58, heading: 66, logo: 0.28 },
    upright: { x: 380, y: 150, dist: 6200, pitch: 56, heading: 20, logo: 0.20 }
  };
  (function () { var s = Q.get('introStart'); if (!s) return; var a = s.split(',').map(Number); if (a.length < 5 || a.some(isNaN)) return;
    var p = { x: a[0], y: a[1], dist: a[2], pitch: a[3], heading: a[4], logo: a.length > 5 ? a[5] : null };
    ['wide', 'upright'].forEach(function (k) { POSES[k] = { x: p.x, y: p.y, dist: p.dist, pitch: p.pitch, heading: p.heading, logo: p.logo != null ? p.logo : POSES[k].logo }; }); })();

  /* ---------- the timeline ---------- */
  var T = {
    handMin: 0.3, handMax: 2.5, xfade: 0.7,                 // the poster leaves when the view is in (s after the map's first frame)
    buildMin: 2.5, calmWait: 1.2, expect: 7.2, expectUp: 3.5, ceil: 7.8, ceilPhone: 9.5, creep: 0.05, follow: 0.3, waitShare: 0.9,
    move: { rise: 2.9, sweep: 3.2 }, uiLead: 0.95, logoFade: 0.8, slowMedian: 24, slowP90: 34,
    dipOut: 0.35, dipIn: 0.45, arrive: 1.03, landMax: 1.2, landMaxLoaded: 0.6, uiFade: 0.45,
    hurryDipOut: 0.2, hurryDipIn: 0.3, hurryLandMax: 0.4, hurryUiFade: 0.3, plainFade: 0.6, hurryPlainFade: 0.25, plainMax: 6, hardCap: 25
  };
  /* THE DRIFT: the eye backs away along its line of sight, K of its distance a second (log), steady until D1 s, then easing to
     a stop at DP s (only a very slow load keeps the poster up that long). The poster is the view at DP; before that it is shown
     larger by exactly the drift still to come. After the hand-over the 3D keeps drifting at K (back up to full speed over DC s
     if it had eased). */
  var K = 0.008, D1 = 8, DP = 10, DC = 1;
  function tau(t) { return t <= D1 ? t : D1 + (DP - D1) * (1 - Math.exp(-(t - D1) / (DP - D1))); }
  function tauV(t) { return t <= D1 ? 1 : Math.exp(-(t - D1) / (DP - D1)); }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrapRad(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
  function smoother(x) { x = clamp(x, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); }
  var C_FADE = 'cubic-bezier(.4,0,.2,1)', C_OUT = 'cubic-bezier(.2,.6,.3,1)';

  /* ---------- the markup ---------- */
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var LOGO = new URL('../ui/assets/appliedAnalysis-logo.png', SRC).href;
  var UPR_Q = '(max-aspect-ratio: 23/20)';   // the Guide's rule: frames narrower than 1.15 to 1 are upright
  function upright() { return (window.innerWidth || 1) / (window.innerHeight || 1) < 1.15; }
  var POSTER = { wide: new URL('../site/poster-wide.jpg', SRC).href, upright: new URL('../site/poster-tall.jpg', SRC).href };
  var UP0 = upright(), PCLASS = UP0 ? 'upright' : 'wide', P0 = POSES[PCLASS];
  /* under the poster until its picture is decoded (a few milliseconds): the poster's own two average colours, never black */
  var UNDER = 'linear-gradient(180deg,#5d4f63 0%,#3a3038 35%,#2a2428 100%)';
  function RM_CSS(p) { return p + ' .vi-mark,' + p + ' .vi-mark.full{animation:none}' + p + ' .vi-sweep{transform:none!important;background:#fff;transition:opacity 1s linear}'; }
  var css =
    '#vdm-intro{position:fixed;inset:0;z-index:1000;pointer-events:auto;overflow:hidden;font-family:Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}' +
    '#vdm-intro.through{pointer-events:none}' +
    '#vdm-intro .vi-bg{position:absolute;inset:0;background:' + UNDER + '}' +
    '#vdm-intro.mapon .vi-bg{display:none}' +
    /* the poster: the wide picture fitted to the screen's height (the camera's own rule: the same field of view up and down on
       any landscape screen, so it matches exactly from 1.15 to 2.4 wide), the upright one covering; the drift scales it about
       the middle, which is the point the camera looks at */
    '#vdm-intro .vi-poster{position:absolute;inset:0;background:url("' + POSTER.wide + '") center/auto 100% no-repeat;transform-origin:50% 50%;will-change:transform,opacity;opacity:0;transition:opacity .25s ' + C_OUT + '}' +
    '@media (min-aspect-ratio:12/5){#vdm-intro .vi-poster{background-size:cover}}' +
    '@media ' + UPR_Q + '{#vdm-intro .vi-poster{background-image:url("' + POSTER.upright + '");background-size:cover}}' +
    '#vdm-intro .vi-poster.on{opacity:1}' +
    '#vdm-intro .vi-pos{position:absolute;left:50%;top:var(--vi-top,50%);transform:translate(-50%,-50%);transition:opacity .35s ' + C_FADE + '}' +
    /* the logo: the Applied Analysis mark by itself (the menu's own file as a mask), a dim ghost of it filling with white left to
       right behind a soft white edge; over the picture only a tight shadow hugging its letters, nothing wider */
    '#vdm-intro .vi-mark{position:relative;width:min(500px,62vw);height:min(157px,19.5vw);animation:vi-in .9s ' + C_OUT + ' both;filter:drop-shadow(0 0 1px rgba(0,0,0,.6)) drop-shadow(0 1px 3px rgba(0,0,0,.45))}' +
    '#vdm-intro .vi-mark>i{position:absolute;inset:0;-webkit-mask:url("' + LOGO + '") center/contain no-repeat;mask:url("' + LOGO + '") center/contain no-repeat}' +
    '#vdm-intro .vi-ghost{background:rgba(255,255,255,.24)}' +
    '#vdm-intro .vi-ink{overflow:hidden}' +
    '#vdm-intro .vi-sweep{position:absolute;top:0;bottom:0;left:0;width:150%;transform:translateX(-60%);transition:transform 1s ' + C_OUT + ';will-change:transform;' +
      'background:linear-gradient(90deg,#fff 0%,#fff 58%,rgba(255,255,255,.55) 62%,rgba(255,255,255,0) 66%)}' +
    '#vdm-intro .vi-sweep::before{content:"";position:absolute;top:0;bottom:0;right:100%;width:100%;background:#fff}' +
    '#vdm-intro .vi-mark.full{animation:vi-settle .6s ' + C_OUT + ' both}' +
    '@keyframes vi-in{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}' +
    '@keyframes vi-settle{0%{transform:scale(1)}40%{transform:scale(1.02)}100%{transform:scale(1)}}' +
    '@media (max-width:420px){#vdm-intro .vi-mark{width:300px;height:94px}}' +
    RM_CSS('#vdm-intro.rm') + '@media (prefers-reduced-motion:reduce){' + RM_CSS('#vdm-intro') + '}' +
    /* the quick fade's colour (the slow device and the skip) */
    '#vdm-intro-dip{position:fixed;inset:0;z-index:999;pointer-events:none;opacity:0;background:#000}' +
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
  var box = null, mark = null, sweep = null, posEl = null, posterEl = null, posterAnim = null, dOrigin = born;
  if (PSHOT) { var hideEl = document.createElement('style'); hideEl.textContent = '.vdm-credit{display:none!important}'; (document.head || document.documentElement).appendChild(hideEl); }   // the posters carry no credit line (the page's own shows after the opening)
  if (!PSHOT) {
    var styleEl = document.createElement('style'); styleEl.id = 'vdm-intro-css'; styleEl.textContent = css;
    (document.head || document.documentElement).appendChild(styleEl);
    if (PLAY) { HTML.classList.add('vdm-intro-ui'); setU(0); }
    /* the poster's picture asked for at once (this script runs before the page's big scripts), shown the moment it is decoded */
    var pimg = new Image(); pimg.src = POSTER[PCLASS];
    if (document.body) make(); else document.addEventListener('DOMContentLoaded', make);
  }
  function make() {
    box = document.createElement('div'); box.id = 'vdm-intro'; box.className = RM ? 'rm' : '';
    box.innerHTML = '<div class="vi-bg"></div><div class="vi-poster"></div><div class="vi-pos"><div class="vi-mark" role="progressbar" aria-label="Applied Analysis: loading the map" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
      '<i class="vi-ghost"></i><i class="vi-ink"><b class="vi-sweep"></b></i></div></div>';
    mark = box.querySelector('.vi-mark'); sweep = box.querySelector('.vi-sweep'); posEl = box.querySelector('.vi-pos'); posterEl = box.querySelector('.vi-poster');
    posEl.style.setProperty('--vi-top', (P0.logo * 100).toFixed(1) + '%');
    if (RM) sweep.style.opacity = '0';
    (document.body || document.documentElement).appendChild(box);
    /* shown at once if the picture is already in memory, else a quarter-second fade the moment it is decoded */
    function on() { if (posterEl) posterEl.classList.add('on'); }
    if (pimg.complete && pimg.naturalWidth) { posterEl.style.transition = 'none'; on(); }
    else if (pimg.decode) pimg.decode().then(on, on); else pimg.onload = pimg.onerror = on;
    /* the drift, on the compositor: the poster's scale at every moment is exp(K (DP - tau(t))), keyframes every 0.25 s */
    if (PLAY && !RM && posterEl.animate) {
      var kf = [], N = 80, END = 20;
      for (var i = 0; i <= N; i++) { var t = END * i / N; kf.push({ transform: 'scale(' + Math.exp(K * (DP - tau(t))).toFixed(5) + ')', offset: i / N }); }
      try {
        posterAnim = posterEl.animate(kf, { duration: END * 1000, easing: 'linear', fill: 'forwards' });
        if (posterAnim.ready) posterAnim.ready.then(function () { if (posterAnim && posterAnim.startTime != null) dOrigin = posterAnim.startTime; });
      } catch (e) { posterAnim = null; }
    }
  }
  function dT() { return (performance.now() - dOrigin) / 1000; }   // the drift's clock (the poster's own animation clock)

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
    var p = 0.3 * (1 - Math.exp(-since(born) / 2.2));
    if (built >= 0.5) p = Math.max(p, 0.3 + 0.25 * clamp((built - 0.5) / 0.48, 0, 1));
    if (firstAt) p = Math.max(p, 0.55 + 0.45 * clamp(bShare, 0, 1));
    if (firstAt && !PLAY && ctx) { plainP = Math.max(plainP, loadShare(), 0.9 * since(firstAt) / T.plainMax); p = Math.max(p, 0.55 + 0.42 * clamp(plainP, 0, 1)); }
    return Math.min(p, bShare >= 1 ? 1 : 0.97);
  }
  function tstats() { try { return ctx.tiles && ctx.tiles.stats ? ctx.tiles.stats() : null; } catch (e) { return null; } }
  var CORE = /^(fv-|ground-)/;   // the ground of the view: the far view (terrain, far lights) and the town's ground
  function groundReady() {
    var st = tstats();
    if (!st || !st.layers) return tilesBusy() === 0;
    for (var k in st.layers) { var l = st.layers[k]; if (CORE.test(k) && (l.queued || l.building)) return false; }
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
    for (var k in st.layers) { if (!/^fv-(near|mid|far)$/.test(k)) continue; var l = st.layers[k]; if (l.queued || l.building) return false; if (l.loaded) any = true; }
    return any && !(st.arriving > 0); }

  /* ---------- the camera (the rig itself) ---------- */
  var B = null, myTween = null, P = null;
  function rigNow() { var r = VX.rig; return { tx: r.tx, tz: r.tz, dist: r.dist, yaw: r.yaw, tilt: r.tilt }; }
  /* the starting view (POSES) as the rig takes it: target, distance, heading as the rig's yaw, true pitch */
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
  /* the drift: the log of the distance, as an offset from the starting view's (0 at DP), and its speed per second */
  var handAt = 0, hOff = 0, hG = 1;   // drift time at the hand-over, the offset and speed share there
  function driftOff(t) {
    if (!handAt) return K * (tau(t) - DP);
    var s = Math.max(0, t - handAt); return hOff + K * (s - (1 - hG) * DC * (1 - Math.exp(-s / DC)));
  }
  function driftV(t) { if (!handAt) return K * tauV(t); var s = Math.max(0, t - handAt); return K * (1 - (1 - hG) * Math.exp(-s / DC)); }
  function driftPose(t) { return { tx: P.tx, tz: P.tz, dist: P.dist * Math.exp(driftOff(t)), yaw: P.yaw, pitch: P.pitch }; }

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
  var frameTimes = [], lastF = 0, dipAt = 0, landAt = 0, revealAt = 0, builtAt = 0, timer = 0, quickDip = false, topAt = 0;
  function tNow() { return firstAt ? since(firstAt) : 0; }
  function rel(t0) { return t0 && firstAt ? +((t0 - firstAt) / 1000).toFixed(2) : null; }
  function ftStats(a) { a = a.slice().sort(function (x, y) { return x - y; }); if (!a.length) return { n: 0 };
    return { n: a.length, median: +a[a.length >> 1].toFixed(1), p90: +a[Math.floor(a.length * 0.9)].toFixed(1), worst: +a[a.length - 1].toFixed(1) }; }
  /* the quick fade: the view fades to black (the logo with it); under it the camera goes to the normal view */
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
    if (phase === 'land') { if ((groundReady() && landFrames >= 2) || mapReady() || since(landAt) >= (hurry ? T.hurryLandMax : homeDone ? T.landMaxLoaded : T.landMax)) reveal(hurry); return; }
    if (phase === 'build' && since(firstAt) >= ceiling() + 1.5) { fallback = 'stalled'; startDip(false); }   // no frames at all: never hang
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
    if (phase === 'build' || phase === 'move') startDip(true);
    else if (phase === 'wait') reveal(true);
  }
  if (!PSHOT) EVTS.forEach(function (t) { window.addEventListener(t, onInput, { capture: true, passive: false }); });
  function unlisten() { EVTS.forEach(function (t) { window.removeEventListener(t, onInput, { capture: true, passive: false }); }); }

  /* the map fades in from the colour (or from the poster), settling to its true size; the interface with it */
  function reveal(quick) {
    if (phase === 'reveal' || phase === 'done') return;
    var wasPlay = PLAY && phase === 'land';
    phase = 'reveal'; revealAt = performance.now(); unlisten();
    if (timer) { clearTimeout(timer); timer = 0; }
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
    if (LOG) console.error('INTRO map fading in at ' + tNow().toFixed(2) + ' s after its first frame (' + since(born).toFixed(2) + ' s after the page started), for ' + dur + ' s' + (quick ? ' (hurried)' : ''));
  }
  function dropBox() { if (posterAnim) { try { posterAnim.cancel(); } catch (e) {} posterAnim = null; } if (box && box.parentNode) box.parentNode.removeChild(box); box = mark = sweep = posEl = posterEl = null; }
  function namesOn() { try { if (window.VDM && VDM.labels && VDM.labels.show) VDM.labels.show(true, 0); } catch (e) {} }
  function finish() {
    if (phase === 'done') return;
    var wasLive = phase !== 'reveal' && B; phase = 'done'; unlisten(); dropBox(); dropDip();
    if (VX && VX.rig && VX.rig.tween === myTween) { VX.rig.tween = null; } myTween = null;
    if (wasLive) place(B, false);
    var cv = document.getElementById('gl'); if (cv) { cv.style.transition = ''; cv.style.transform = ''; cv.style.transformOrigin = ''; }
    HTML.classList.remove('vdm-intro-ui', 'vdm-intro-rise', 'vdm-intro-flat'); namesOn();
    ['--vdm-intro-u', '--vdm-intro-w', '--vdm-intro-d'].forEach(function (p) { HTML.style.removeProperty(p); });
    if (ctx) ctx.requestFrame();
    if (LOG) console.error('INTRO at rest ' + since(born).toFixed(2) + ' s after the page started; after the map first drew: poster handed over ' + rel(handWall) + ', logo full ' + rel(builtAt) + ', top view loaded ' + rel(topAt) + ', move ' + rel(moveAt0) + ' to ' + rel(moveEnd) + ', quick fade ' + rel(dipAt) + ', at rest ' + rel(performance.now()));
  }

  /* ---------- the frame hook: reads the clock, never counts frames for time ---------- */
  var uiEndAt = 0, homeDone = false, homeAsked = false, moveAt0 = 0, moveEnd = 0, uiOn = false, fallback = null, waitFT = [], moveFT = [];
  var handWall = 0, homeDoneAt = 0, readyAt = 0, warmAt = 0, groundRun = 0, mvS = null, mvV = 0, bLast = 0, moveLog = [];
  function ceiling() { return VX && VX.W / VX.H < 1.15 ? T.ceilPhone : T.ceil; }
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
      if (!PLAY) {   // the poster and logo leave as the map's first frame is drawn
        phase = 'wait'; if (box) box.classList.add('through');
        if (LOG) console.error('INTRO plain: map first drawn ' + since(born).toFixed(2) + ' s after the page started');
        reveal(true); return;
      }
      B = endView(); P = poseView();
      if (!B) { phase = 'land'; landAt = now; dipEl().style.opacity = '1'; return; }
      B.yaw = P.yaw + wrapRad(B.yaw - P.yaw);
      if (hurry) { place(B, false); reveal(true); return; }
      phase = 'build'; place(driftPose(dT()), true); ctx.requestFrame();
      if (LOG) console.error('INTRO map first drawn ' + since(born).toFixed(2) + ' s after the page started (drift ' + dT().toFixed(2) + ' s), under the poster');
      return;
    }
    if (lastF && phase === 'build' && handWall && since(handWall) > 0.6) waitFT.push(now - lastF);
    if (lastF && phase === 'move') moveFT.push(now - lastF);
    lastF = now;
    if (phase === 'build' || phase === 'move') { stripFrame(now); return; }
    if (phase === 'land') landFrames++;
    if (phase === 'wait' || phase === 'land') { if (calmNow()) calmFrames++; else { calmFrames = 0; calmSince = 0; } check(); }
  }
  function stripFrame(now) {
    var r = VX.rig, t = tNow(), td = dT();
    if (phase === 'build') {
      if (r.tween !== myTween) { hurry = true; startDip(true); return; }   // something else took the camera
      /* the poster covers the map until its ground, far ground and far lights are in (three frames running), at most T.handMax s */
      if (!handWall) {
        groundRun = groundReady() && fvReady() ? groundRun + 1 : 0;
        if ((groundRun >= 3 && t >= T.handMin) || t >= T.handMax) {
          handWall = now; hOff = driftOff(td); hG = tauV(td); handAt = td;
          if (box) box.classList.add('mapon');
          if (posterEl) { posterEl.style.transition = 'opacity ' + T.xfade + 's ' + C_FADE; posterEl.style.opacity = '0'; }
          if (LOG) console.error('INTRO poster handing over at ' + t.toFixed(2) + ' s after the map first drew (drift ' + td.toFixed(2) + ' s, ground in: ' + (groundRun >= 3) + ')');
        }
      }
      place(driftPose(td), true);
      /* the logo's fill follows the real load: every tile asked for (this view's and the bird's eye view's, shown or kept
         hidden), never backwards, never frozen, at least T.buildMin s from the map's first frame, done by the ceiling at the
         latest; the last tenth waits until the bird's eye view is in and the ground has nothing left to load */
      if (homeDone && !homeDoneAt) homeDoneAt = now;
      var ready = homeDone && (groundReady() || since(homeDoneAt) >= T.calmWait);
      if (ready && !readyAt) readyAt = now;
      var dt = bLast ? Math.min(0.25, (now - bLast) / 1000) : 0; bLast = now;
      var hi = Math.min(1, t / T.buildMin), lo = Math.min(hi, Math.max(t / ceiling(), bShare + T.creep * dt));
      var target = clamp(ready ? 1 : T.waitShare * Math.min(allShare(), t / (VX.W / VX.H < 1.15 ? T.expectUp : T.expect)), lo, hi);
      var sN = bShare + (target - bShare) * (1 - Math.exp(-dt / (ready ? 0.12 : T.follow)));
      if (Math.abs(target - sN) < 0.004) sN = target;
      bShare = clamp(Math.max(sN, lo), bShare, 1);
      if (bShare >= 1 && handWall && since(handWall) >= T.xfade && !builtAt) {
        builtAt = now; fullAt = now; drawLine(1);
        /* textures of everything loaded but not yet drawn (the bird's eye view's tiles, kept hidden) uploaded now, a still
           moment for the GPU (the camera keeps drifting), so none of it stalls a frame of the move */
        warm(); warmAt = now; cardOut(T.logoFade); return;
      }
      if (warmAt && since(warmAt) >= 0.12) startMove(now, td);
      return;
    }
    if (phase === 'move') {
      if (r.tween !== myTween) { moveEnd = now; uiIn(); endStrip(); return; }   // the visitor took the camera
      var dur = T.move[KIND], s = since(moveAt0), x = clamp(s / dur, 0, 1);
      if (!uiOn && s >= dur - T.uiLead) uiIn(Math.max(0.3, dur - s), true);
      if (x >= 1) { place(B, false); moveEnd = now; endStrip(); return; }
      place(moveAt(x, mvS, B, mvV, dur, KIND), true);
      if (LOG && moveLog.length < 400) moveLog.push([+s.toFixed(3), Math.round(r.dist)]);
    }
  }
  function startMove(now, td) {
    var h = ftStats(waitFT);
    if (h.n >= 8 && (h.median > T.slowMedian || h.p90 > T.slowP90) && Q.get('introForce') !== '1') {   // (&introForce=1: a test switch, the move even on slow frames)
      fallback = 'slow'; if (LOG) console.error('INTRO frames too slow for the move ' + JSON.stringify(h) + ': the quick fade'); startDip(false); return; }
    var B2 = endView(); if (B2) { B2.yaw = VX.rig.yaw + wrapRad(B2.yaw - VX.rig.yaw); B = B2; }
    mvS = rigNow(); mvV = driftV(td);
    phase = 'move'; moveAt0 = now; if (ctx) ctx.requestFrame();
    if (LOG) console.error('INTRO ' + KIND + ' move from ' + tNow().toFixed(2) + ' s after the map first drew (' + since(born).toFixed(2) + ' s after the page started), drift speed ' + (mvV * 100).toFixed(2) + '% a second; wait frames ' + JSON.stringify(h) + '; bird\'s eye view loaded: ' + homeDone + (topAt ? ' (at ' + rel(topAt) + ')' : ''));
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
    if (LOG) { var rn = rigNow(); console.error('INTRO move landed at ' + tNow().toFixed(2) + ' s after the map first drew; move frames ' + JSON.stringify(ftStats(moveFT)) + '; on Reset View exactly: ' + (rn.tx === B.tx && rn.tz === B.tz && rn.dist === B.dist && rn.yaw === B.yaw && rn.tilt === B.tilt)); }
  }

  /* ---------- posed pictures (?shot=1&introPose=poster | <0..1>) ---------- */
  var poseHold = null;
  function frameShot() {
    if (phase !== 'load') return;
    phase = 'posed'; firstAt = performance.now();
    P = poseView(); B = endView();
    if (PS === 'poster' || !B) place({ tx: P.tx, tz: P.tz, dist: P.dist, yaw: P.yaw, pitch: P.pitch }, false);
    else {   // the move at share x, from the drift as it stands 9.5 s into the page (as on this Mac)
      var x = clamp(+PS || 0, 0, 1), d0 = driftPose(9.5); B.yaw = P.yaw + wrapRad(B.yaw - P.yaw);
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
      c.on('ready', function () { if (PLAY && !PSHOT && !hurry) askHome(); c.requestFrame(); });   // the bird's eye view's tiles from the start
    },
    frame: function () {
      if (phase === 'done' || phase === 'reveal') return;
      if (PSHOT) frameShot(); else frameLive();
    }
  };

  window.VDMIntro = {
    timeline: T, poses: POSES, move: KIND,
    now: function () { return { t: firstAt ? tNow() : null, sincePage: since(born), drift: dT(), phase: phase, hurried: hurry, logo: +bShare.toFixed(3), loadShare: ctx ? +loadShare().toFixed(3) : null,
      handedOver: rel(handWall), logoFull: rel(builtAt), topLoadedAt: rel(topAt), moveAt: rel(moveAt0), moveEnd: rel(moveEnd), quickFade: rel(dipAt), flat: !!(window.VDM && VDM.FLAT), move: KIND, moveLog: LOG ? moveLog : null }; }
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
