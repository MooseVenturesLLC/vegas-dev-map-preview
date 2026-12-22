/* Vegas Dev Map: the opening, seventh version (owner, 2026-12-21 night: "Just have [the logo] in the middle of the screen and
 * just show the map getting built ... then when it feels like the map's decently loaded, then it transitions to the bird eye
 * view"; "I hate the colors behind the applied analysis animation"). THE LIVE OPENING NOW (the beats below describe the older
 * one, kept only for posed pictures, &introAt=):
 *   Until the 3D has a frame: the page's own black with the logo. From the map's first frame (at most T.holdMax s later, as
 *   soon as the far ground of the view is in) the real map is shown, nothing hidden, paused or fogged: the Guide's own
 *   overview of the Strip (71 degrees, looking east; upright 44), the logo large in the middle with a tight shadow only,
 *   filling with the clock and the load. The resorts rise for T.build s. VDM.prefetchHome() loads the bird's eye view
 *   meanwhile (kept hidden). When it is in (and at least T.minShow s have passed; at the latest T.ceil s, T.ceilPhone upright),
 *   the textures of the hidden tiles are uploaded on a still frame, the logo begins to fade on that frame (T.logoFade s, so it
 *   is gone early in the move's first quarter) and ONE camera move of T.move s (cubic ease in and out, placed from the clock
 *   every frame, the camera parked so the tile system treats each frame as a normal view) lands exactly on Reset View's
 *   view; the menu, dots and names fade in together over its last T.uiLead s (opacity only, ease-out), ending as the camera
 *   comes to rest. The first moment: the black eases off the map and the logo eases in with it (T.wake s, ease-out). Frames during the build
 *   too slow (median over T.slowMedian or 90% over T.slowP90 ms): a quick fade through black instead of the move.
 *   A click, key or wheel: the same quick fade to the valley. Reduced motion, ?sel=, #v=, #shot and the flat map: the logo
 *   on black until the first frame, then gone at once. &intro=0 and #dashboard: no logo at all. &introFly=rig uses the rig's
 *   own flight. From the moment the menu begins to fade in, the page is the visitor's: no skip listeners, the overlay lets
 *   every click through, so the first click on the menu reaches it. The dashboard opened during the opening ends it at once.
 *
 * Vegas Dev Map: the opening, sixth version (owner, 2026-12-21: "a cool loading animation that we can integrate with the
 * 3D model of the strip that we have ... make sure the map is able to be used on the browser without it being super laggy";
 * after the fifth: "I don't think there should be any other color than the white", "you could maybe just focus just on the
 * strip mainly", "the time it takes to load in should be kind of the time it takes for the map to ... load in on people's
 * devices", and the top view must not arrive half loaded).
 *
 * BEAT 0, loading: the Applied Analysis logo by itself (no box) over the dusk gradient while the Guide's model builds. The
 *   logo is the progress: a dim ghost of it fills with white, left to right behind a soft white leading edge. White only.
 * BEAT 1, the Strip rises out of the evening haze: a close, fairly steep view of the Strip (fitted to Sahara, Fontainebleau and
 *   Mandalay Bay, pitched 48 degrees on a laptop, 54 on an upright screen), drifting very slowly. Only the Guide's own scene is
 *   drawn: EVERY streamed layer and the far carpet of lights stay hidden for the whole beat, so nothing ever arrives behind the
 *   Strip. Everything beyond the Guide's own box (and its last few hundred metres) lies under a dusk haze drawn by this module
 *   (a small 2D canvas: the loading screen's own gradient, with the box cut out of it through a wide soft blur; its far side drawn in, its sides pushed out), so no edge of
 *   the box, no flat band and no horizon line is ever seen. The resorts rise in a wave along the boulevard, south to north
 *   (the Guide kit's own per-resort grow uniform), the landmarks with them, the plain buildings of the box with them; then the
 *   resorts' lights come up in a second wave. The logo stays over the calm haze above the Strip on a soft dark shade.
 *   THE BUILD-UP FOLLOWS THE REAL LOAD: the tile system is handed the TOP VIEW all along (the normal opening view, hidden), and
 *   the build-up's share s (0..1) follows the share of the top view's tiles that have arrived: never backwards, never frozen
 *   (it creeps at least T.creep a second), never faster than T.buildMin seconds for the whole of it, and done by T.buildMax at
 *   the latest. The last tenth of it (the northern lights) waits for the top view to be complete. The logo's fill is the
 *   same share. When s reaches 1 the logo is full, and after T.settle the dip starts.
 * BEAT 2, the dip: the Strip view fades to the dusk colour (0.35 s), the camera is put exactly on the normal opening view under
 *   the colour, every layer is shown, and when the map is calm (a frame or two, at most 1.2 s) the top view fades in.
 * BEAT 3, all at once: the map, its far lights, the menu, buttons, dots and names come in TOGETHER in one fade (0.45 s, quick to clear), the map
 *   settling from 1.03 times its size (CSS on the canvas element). Nothing staggered after it.
 *
 * TIME: every moment comes from the clock (performance.now(), setTimeout, CSS) and the load share. VDMIntro.at(t) is the
 * opening as a pure function of time with the load taken as a steady ramp (the build-up done at T.handover).
 * INPUT: during the Strip any click, tap, key or wheel skips straight to the dip (0.2 s out, 0.3 s in; before the Strip's first
 * frame, straight to the top view at that frame); the input itself is held back (it hurries the opening instead). On the plain
 * logo the input is the map's: the logo lets it through from the map's first drawn frame and leaves at once (0.25 s). Reduced motion (or &introRM=1, a test switch
 * for the same code), ?sel=, #v=, #shot... and &intro=0: no Strip, the logo filling over the dusk gradient (reduced motion: it
 * fades from dim to full instead of sweeping), faded when the map is ready (at most T.plainMax). The flat map (VDM.FLAT, a
 * browser without 3D): the logo leaves at once with a short fade.
 * Switches: &introAt=<s> (with ?shot=1) poses the opening at s seconds after the Strip's first frame; &introLog=1 prints the
 *   moments; &introPrefetch=api uses the engine's VDM.prefetchHome() instead of handing the tile system the top view.
 * window.VDMIntro: .timeline, .at(t), .now(). */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), SHOT = Q.get('shot') === '1';
  var AT = Q.get('introAt') != null && Q.get('introAt') !== '' ? Math.max(0, +Q.get('introAt') || 0) : null;
  if (SHOT && AT == null) return;                 // pictures: never, unless posed
  var POSE = AT != null;
  var RM = !POSE && (Q.get('introRM') === '1' || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
  var ASKED = /[#&]v=/.test(location.hash) || !!Q.get('sel') || /^#shot/.test(location.hash);
  /* THE DEFAULT IS THE PLAIN OPENING (owner, 2026-12-21, on the Strip in haze: "why is the top of the screen all blurred
     out? ... Either try to have it with no blur or don't have it at all ... don't force it"): the white logo on the plain
     evening colour, filling as the map really loads, then one fade into the whole valley with its menu. The Strip opening
     plays only when asked for: &introMove=strip (or &intro=1), until a version of it is clean enough to be the default. */
  if (Q.get('intro') === '0' && !POSE) return;   // off: the page as it is, no logo
  /* the address asks for the Project Dashboard (app/ui/ui.js opens it as a layer over the map, z-index 900): no opening at
     all, as with &intro=0: no logo, no black, no Strip view, no move; the map loads on its normal opening view under the layer
     (fault found 2026-12-21: the logo, z-index 1000, lay over the dashboard's cards from about 2 to 8 s) */
  if (location.hash === '#dashboard' && !POSE) return;
  /* the same for the approvals layer, which exists only in dev mode (the hidden door in app/ui/ui.js: ?dev=1 or the value
     remembered in this browser): the page opened at #approve plays no opening, so nothing of it lies over that layer */
  if (window.VDM_PUBLIC !== true && location.hash === '#approve' && !POSE && Q.get('dev') !== '0' && (Q.get('dev') === '1' || (function () { try { return localStorage.getItem('vdm-dev') === '1'; } catch (e) { return false; } })())) return;
  var STRIP = !POSE;   // live: the Strip loading in under the logo, then the move (owner, 2026-12-21 night); posed pictures keep the older beat
  var PLAY = POSE || (!ASKED && !RM);   // the Strip; otherwise the logo over the dusk gradient
  var LOG = Q.get('introLog') === '1';
  var D2R = Math.PI / 180;

  /* ---------- the timeline ----------
     The build-up runs in build units u (0..T.BU): resort at place f (0 south, 1 north) rises from waveStart + waveSpan * f for
     riseDur; the plain buildings rise together; then each resort's lights come up the same way. Live, u = s * T.BU where s is the
     build share that follows the load; posed, s is a steady ramp over T.handover seconds. */
  var T = {
    BU: 2.9, waveStart: 0.15, waveSpan: 1.5, riseDur: 0.9, ctxStart: 0.0, ctxDur: 1.5, lightStart: 0.8, lightSpan: 1.4, lightDur: 0.6,
    buildMin: 3.0, buildMax: 7.0, buildMaxPhone: 8.0, creep: 0.05, follow: 0.3, waitShare: 0.9,
    handover: 3.0,                                          // posed: the build-up done (the load taken as a steady ramp)
    settle: 0.3,                                            // the full logo, then the dip
    dipOut: 0.35, dipIn: 0.45, arrive: 1.03,                 // the Strip to the colour; the colour to the top view, settling from 1.03
    landMax: 1.2, landMaxLoaded: 0.6,                       // under the colour, wait at most this long for the map
    uiDelay: 0, uiFade: 0.45,                               // the interface with the map, one fade (the same length and curve)
    hurryDipOut: 0.2, hurryDipIn: 0.3, hurryLandMax: 0.4, hurryUiDelay: 0, hurryUiFade: 0.3,
    plainFade: 0.6, hurryPlainFade: 0.25, plainMax: 6, hardCap: 25,
    /* the Strip opening (&introMove=strip): the Strip view loads under the logo (at most prepMax s, else the plain fade), is
       shown (the colour and the logo fade out in showFade), the resorts rise from buildDelay for build s while the top view's
       tiles load ahead (at most homeWait s more, else the dip), then one camera move of move s, the menu fading in uiLead s before it ends */
    holdMax: 0.4, fvSettle: 0.2, buildMin: 2.5, calmWait: 1.2, expect: 7.2, expectUp: 3.5, ceil: 8, ceilPhone: 10, move: 2.8, uiLead: 0.95, logoFade: 0.8, wake: 0.6, slowMedian: 24, slowP90: 34
  };
  T.dip = T.handover + T.settle;                           // posed: the dip starts
  T.land = T.dip + T.dipOut;                               // posed: the camera lands
  T.rest = T.land + Math.max(T.dipIn, T.uiDelay + T.uiFade);

  /* easing: CSS's cubic-bezier (posed pictures use the same curves CSS runs live) */
  function bez(x1, y1, x2, y2) {
    function cx(t) { return 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t; }
    function cy(t) { return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t; }
    return function (x) { if (x <= 0) return 0; if (x >= 1) return 1; var lo = 0, hi = 1, t = x;
      for (var k = 0; k < 40; k++) { t = (lo + hi) / 2; if (cx(t) < x) lo = t; else hi = t; } return cy(t); };
  }
  var C_FADE = 'cubic-bezier(.4,0,.2,1)', E_FADE = bez(.4, 0, .2, 1);
  var C_OUT = 'cubic-bezier(.2,.6,.3,1)', E_OUT = bez(.2, .6, .3, 1);
  var E_GROW = bez(.25, .1, .25, 1);
  /* the logo's ink: before the Strip the data file creeps it to 0.3 and the model's build steps take it to 0.55; then the build share */
  function inkOf(s) { return 0.55 + 0.45 * clamp(s, 0, 1); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrapRad(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
  var DRIFT_LOG = 0.010, DRIFT_PITCH = 0.10 * D2R, DRIFT_TURN = 0.22 * D2R, RB = 7 * D2R;

  /* ---------- the markup ---------- */
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var LOGO = new URL('../ui/assets/appliedAnalysis-logo.png', SRC).href;
  var UPRIGHT = '(max-aspect-ratio: 23/20)';   // the Guide's rule: frames narrower than 1.15 to 1 show the Strip upright
  var STOPS = [[0, '#5c5476'], [0.24, '#7a6482'], [0.44, '#5a4860'], [0.72, '#30262f'], [1, '#1c171d']];   // the dusk gradient (the haze uses the same)
  var DUSK = 'radial-gradient(120% 90% at 50% 38%,rgba(255,214,186,.10),rgba(255,214,186,0) 60%),linear-gradient(180deg,' + STOPS.map(function (s) { return s[1] + ' ' + (s[0] * 100) + '%'; }).join(',') + ')';
  function RM_CSS(p) { return p + ' .vi-mark,' + p + ' .vi-mark.full{animation:none}' + p + ' .vi-sweep{transform:none!important;background:#fff;transition:opacity 1s linear}'; }   // reduced motion: by the browser's setting, or the class rm (&introRM=1)
  var css =
    '#vdm-intro{position:fixed;inset:0;z-index:1000;pointer-events:auto;font-family:Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}' +
    '#vdm-intro.through{pointer-events:none}' +
    '#vdm-intro .vi-bg{position:absolute;inset:0;background:' + (POSE ? DUSK : '#000') + '}' +
    '#vdm-intro.strip .vi-bg{opacity:0;transition:none}' +
    /* live: until the map has a frame only the page's own black, no logo; then the page wakes: the black eases off the map and
       the logo eases in with it, the same length and the same ease-out curve, starting together (T.wake s) */
    '#vdm-intro.pre .vi-pos{opacity:0}#vdm-intro.pre.strip .vi-pos{opacity:1;transition:opacity ' + T.wake + 's ' + C_OUT + '}#vdm-intro.pre.strip .vi-bg{transition:opacity ' + T.wake + 's ' + C_OUT + '}' +
    /* the mark: the Applied Analysis logo by itself (the menu's own file as a mask, 5 times the shown size so it is crisp at 2x),
       a dim ghost of it, then white filling it left to right behind a soft white leading edge; a soft dark shade behind it
       over the Strip, so the fill reads on any screen */
    '#vdm-intro .vi-pos{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);transition:top .8s ' + C_OUT + ',opacity .35s ' + C_FADE + '}' +
    /* over the live map the logo is read by a tight shadow hugging its letters, nothing wider */
    '#vdm-intro.live .vi-mark{filter:drop-shadow(0 0 1px rgba(0,0,0,.6)) drop-shadow(0 1px 3px rgba(0,0,0,.45))}' +
    '#vdm-intro.live .vi-ghost{background:rgba(255,255,255,.24)}' +
    '#vdm-intro .vi-back{position:absolute;left:-30%;right:-30%;top:-80%;bottom:-80%;pointer-events:none;opacity:0;transition:opacity .6s ' + C_FADE + ';' +
      'background:radial-gradient(closest-side,rgba(14,12,20,.34),rgba(14,12,20,.18) 55%,rgba(14,12,20,0) 100%)}' +
    '#vdm-intro .vi-mark{position:relative;width:min(500px,62vw);height:min(157px,19.5vw);animation:vi-in .8s ' + C_OUT + ' both}' +
    '#vdm-intro .vi-mark>i{position:absolute;inset:0;-webkit-mask:url("' + LOGO + '") center/contain no-repeat;mask:url("' + LOGO + '") center/contain no-repeat}' +
    '#vdm-intro .vi-ghost{background:rgba(255,255,255,.13)}' +
    '#vdm-intro .vi-ink{overflow:hidden}' +
    '#vdm-intro .vi-sweep{position:absolute;top:0;bottom:0;left:0;width:150%;transform:translateX(-60%);transition:transform 1s ' + C_OUT + ';will-change:transform;' +
      'background:linear-gradient(90deg,#fff 0%,#fff 58%,rgba(255,255,255,.55) 62%,rgba(255,255,255,0) 66%)}' +
    '#vdm-intro .vi-sweep::before{content:"";position:absolute;top:0;bottom:0;right:100%;width:100%;background:#fff}' +
    '#vdm-intro .vi-mark.full{animation:vi-settle .6s ' + C_OUT + ' both}' +
    '@keyframes vi-in{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}' +
    '@keyframes vi-settle{0%{transform:scale(1)}40%{transform:scale(1.02)}100%{transform:scale(1)}}' +
    '@media (max-width:420px){#vdm-intro .vi-mark{width:300px;height:94px}}' +
    RM_CSS('#vdm-intro.rm') + '@media (prefers-reduced-motion:reduce){' + RM_CSS('#vdm-intro') + '}' +
    '#vdm-intro.posed *{animation:none!important;transition:none!important}' +
    /* the dip: the same dusk colour as the loading screen, between the Strip view and the top view */
    '#vdm-intro-dip{position:fixed;inset:0;z-index:999;pointer-events:none;opacity:0;background:' + (POSE ? DUSK : '#000') + '}' +
    /* the interface while the opening plays: its parts hidden (never the menu box itself: an ancestor at part opacity would stop
       its glass blurring the map), then faded in with the map by CSS transitions (posed pictures set --vdm-intro-u by hand) */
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
  var styleEl = document.createElement('style'); styleEl.id = 'vdm-intro-css'; styleEl.textContent = css;
  (document.head || document.documentElement).appendChild(styleEl);
  var HTML = document.documentElement;
  function setU(u) { HTML.style.setProperty('--vdm-intro-u', (+u).toFixed(3)); }
  if (PLAY) { HTML.classList.add('vdm-intro-ui'); setU(0); }

  var born = performance.now();
  function since(t0) { return (performance.now() - t0) / 1000; }
  var box = null, mark = null, sweep = null, posEl = null, hz = null, hzc = null;
  function make() {
    box = document.createElement('div'); box.id = 'vdm-intro'; box.className = (POSE ? 'posed' : 'pre') + (RM ? ' rm' : '');
    box.innerHTML = '<div class="vi-bg"></div><div class="vi-pos"><span class="vi-back"></span><div class="vi-mark" role="progressbar" aria-label="Applied Analysis: loading the map" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
      '<i class="vi-ghost"></i><i class="vi-ink"><b class="vi-sweep"></b></i></div></div>';
    mark = box.querySelector('.vi-mark'); sweep = box.querySelector('.vi-sweep'); posEl = box.querySelector('.vi-pos');
    if (RM) sweep.style.opacity = '0';
    (document.body || document.documentElement).appendChild(box);
  }
  if (document.body) make(); else document.addEventListener('DOMContentLoaded', make);
  var lineAt = -1;
  /* the ink at share p of the logo: the sweep is 1.5 logos wide, solid white to 0.87 of a logo from its left edge, its soft edge
     to 0.99; it is placed so the solid white covers 1.15 p of the logo (all of it at p = 1); reduced motion: the ink fades in */
  function sweepX(p) { return (p * 1.15 - 0.87) / 1.5 * 100; }
  function drawLine(p) { if (!sweep) return; p = clamp(p, 0, 1); if (Math.abs(p - lineAt) < 0.004) return; lineAt = p;
    if (RM) sweep.style.opacity = p.toFixed(3); else sweep.style.transform = 'translateX(' + sweepX(p).toFixed(2) + '%)';
    if (mark) mark.setAttribute('aria-valuenow', Math.round(p * 100)); }
  /* the logo is full: the ink goes to the end, a small settle */
  var fullAt = 0;
  function markFull() { if (fullAt) return; fullAt = performance.now(); if (sweep) sweep.style.transition = 'transform .4s ' + C_OUT + ',opacity .4s linear'; drawLine(1); if (mark) mark.classList.add('full'); }
  /* the mark and its shade fade as the dip begins (the haze stays: the dip colour rises under it, the same colours) */
  function cardOut(dur) { if (!posEl || posEl.dataset.out) return; posEl.dataset.out = '1'; posEl.style.transition = 'opacity ' + dur + 's ' + C_FADE; posEl.style.opacity = '0'; }
  var dip = null;
  function dipEl() { if (!dip) { dip = document.createElement('div'); dip.id = 'vdm-intro-dip'; (document.body || document.documentElement).appendChild(dip); } return dip; }
  function dropDip() { if (dip && dip.parentNode) dip.parentNode.removeChild(dip); dip = null; }

  /* ---------- load progress and readiness ---------- */
  var built = -1;
  if (!POSE) { window.VXL_ON = true; window.VXLoader = window.VXLoader || {}; window.VXLoader.progress = function (v) { if (v >= 0.5) built = Math.max(built, v); }; }
  var ctx = null, VX = null, phase = 'load', firstAt = 0, hurry = false, PLAY_DONE = false;
  var calmFrames = 0, calmSince = 0, readyAsked = false, readyDone = false;
  function tilesBusy() { try { return ctx && ctx.tiles && ctx.tiles.busy ? ctx.tiles.busy() : 0; } catch (e) { return 0; } }
  function calmNow() { var V = window.VDM; try { if (V && typeof V.isCalm === 'function') return !!V.isCalm(); } catch (e) {} return tilesBusy() === 0; }
  function askReady() { if (readyAsked) return; readyAsked = true; var V = window.VDM, p = null;
    try { if (V && typeof V.ready === 'function') p = V.ready(); } catch (e) { p = null; }
    if (p && typeof p.then === 'function') p.then(function () { readyDone = true; }, function () { readyDone = true; }); else readyDone = true; }
  /* calm for at least three drawn frames (or 0.4 s by the clock if the page's loop idles); frames are counted, never timed */
  function mapReady() { if (!readyDone) return false;
    if (!calmNow()) { calmFrames = 0; calmSince = 0; return false; }
    if (!calmSince) calmSince = performance.now();
    return calmFrames >= 3 || since(calmSince) >= 0.4; }
  var plainP = 0;   // the plain logo's load share after the map's first frame
  var bShare = 0;   // the build share s, 0..1 (live: follows the load; see buildStep)
  function lineTarget() {
    var p = 0.3 * (1 - Math.exp(-since(born) / 2.2));
    if (built >= 0.5) p = Math.max(p, 0.3 + 0.25 * clamp((built - 0.5) / 0.48, 0, 1));
    if (firstAt) p = Math.max(p, inkOf(bShare));
    /* the plain logo: from the map's first frame the fill follows the map's real tile load (never backwards, creeping with the
       clock toward the latest moment it may leave), so it keeps moving to the end instead of resting at the model's share */
    if (firstAt && !PLAY && ctx) { plainP = Math.max(plainP, loadShare(), 0.9 * since(firstAt) / T.plainMax); p = Math.max(p, 0.55 + 0.42 * clamp(plainP, 0, 1)); }
    return Math.min(p, bShare >= 1 ? 1 : 0.97);
  }

  /* ---------- the Strip model: what rises, what lights ---------- */
  var M = null;   // {slots:[{g, w0, r, d0, f}], heroes:[{g, sy, f}], ctxs:[{m, sy}]}
  function findModel() {
    var S = VX && VX.strip; if (!S || !S.scene) return null;
    var gb = ctx.guideBox || { z0: -4107, z1: 4107 }, z0 = gb.z0, z1 = gb.z1;
    function f(z) { return clamp((z1 - z) / (z1 - z0), 0, 1); }   // 0 at the south end, 1 at the north
    var m = { slots: [], heroes: [], ctxs: [], u: null };
    (function walk(o) {
      if (o !== S.scene && /^(tiles|nature|locals)$/.test(o.name || '')) return;   // only the Guide's own model
      if (!m.u && o.isMesh && /^resorts:/.test(o.name || '') && o.material && o.material.userData && o.material.userData.u) m.u = o.material.userData.u;
      if ((o.isMesh && o.name === 'context') || (o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.aInfo && o.geometry.attributes.aMisc) || (o.isLineSegments && o.renderOrder === 3)) m.ctxs.push({ m: o, sy: o.scale.y });
      for (var k = 0; k < o.children.length; k++) walk(o.children[k]);
    })(S.scene);
    if (m.u && m.u.uGrow && m.u.uRes) {
      var G = m.u.uGrow.value, R = m.u.uRes.value;
      for (var i = 0; i < G.length; i++) m.slots.push({ g: G[i], w0: G[i].w, r: R[i], d0: R[i].w, f: f(G[i].y) });
    }
    (S.heroes || []).forEach(function (h) { var g = h.obj && h.obj.group; if (g) m.heroes.push({ g: g, sy: g.scale.y, f: f(g.position.z) }); });
    return m;
  }
  /* the build-up at build time u (0..T.BU), a pure function: rise(f) the height share of something at place f, light(f) its lights' share */
  function riseAt(u, f) { return E_GROW(clamp((u - T.waveStart - T.waveSpan * f) / T.riseDur, 0, 1)); }
  function lightAt(u, f) { return E_FADE(clamp((u - T.lightStart - T.lightSpan * f) / T.lightDur, 0, 1)); }
  function ctxAt(u) { return E_GROW(clamp((u - T.ctxStart) / T.ctxDur, 0, 1)); }
  var MIN_H = 0.015;   // never quite flat: roofs on the ground would fight it
  function applyModel(u) {
    if (!M) return;
    /* the grow uniform scales a resort's height by 1 + (H - 1) * uWide; uWide is set by the kit just before each draw from the
       camera distance, so it is worked out here the same way (resortkit.js wideNow) for the frame about to be drawn.
       In the top-view page the Guide's growth is off (strip.js sets VX.wide to 0 every frame, before this hook), so while
       anything is still rising VX.wide is set to a tiny value here: growth in plan and shift stay nil to a thousandth, and the
       height factor alone carries the rise. Once all is up, VX.wide is left alone and every value is the kit's own again. */
    var up = u >= T.waveStart + T.waveSpan + T.riseDur, w = typeof VX.wide === 'number' ? VX.wide : 0, EPS = 1e-3;
    if (!up && !(w > 0.05)) { VX.wide = EPS; w = EPS; }
    M.slots.forEach(function (s) {
      var gM = s.w0 >= 9.5 ? 10 : 0, h = Math.max(MIN_H, riseAt(u, s.f));
      if (up) s.g.w = s.w0;
      else if (w > 0.05) { var gH0 = 1 + (s.w0 - gM - 1) * w; s.g.w = gM + 1 + (gH0 * h - 1) / w; }
      else s.g.w = 1 + (h - 1) / w;   // (a muted part loses its mark for these frames: its mute is scaled by uWide, nil here)
      var hov = s.d0 >= 1.5 ? 1 : 0, d0 = s.d0 - 2 * hov, lt = lightAt(u, s.f);
      s.r.w = Math.max(d0, 1 - lt) + 2 * hov;
    });
    M.heroes.forEach(function (h) { h.g.scale.y = h.sy * Math.max(MIN_H, riseAt(u, h.f)); h.g.updateMatrix(); h.g.updateMatrixWorld(true); });
    var c = Math.max(MIN_H, ctxAt(u)); M.ctxs.forEach(function (o) { o.m.scale.y = o.sy * c; o.m.updateMatrix(); o.m.updateMatrixWorld(true); });
  }
  function restoreModel() {
    if (!M) return;
    M.slots.forEach(function (s) { s.g.w = s.w0; s.r.w = s.d0; });
    M.heroes.forEach(function (h) { h.g.scale.y = h.sy; h.g.updateMatrix(); h.g.updateMatrixWorld(true); });
    M.ctxs.forEach(function (o) { o.m.scale.y = o.sy; o.m.updateMatrix(); o.m.updateMatrixWorld(true); });
    M = null;
  }

  /* ---------- the streamed layers and the far lights: all hidden while the Strip plays ---------- */
  var hidden = [];
  function hideLayers() {
    function hide(o) { if (o && o.visible) { o.visible = false; hidden.push(o); } }
    var root = ctx.tiles && ctx.tiles.root;
    if (root) root.children.forEach(hide);
    if (ctx.scene) ctx.scene.children.forEach(function (o) { if (o.name === 'nature' || o.name === 'locals') hide(o); });
    lightsOn(0);
  }
  function showLayers() { hidden.forEach(function (o) { o.visible = true; }); hidden = []; lightsOn(1); }
  /* the far view's carpet of lights (a group of its own, 'farview-lights'): hidden for the whole Strip, shown with the map */
  var LR = null, gains = null;
  function lightsFind() { if (LR || !ctx.scene) return; LR = ctx.scene.getObjectByName('farview-lights') || null; if (!LR) return;
    var g = { pt: null, rb: null }; LR.traverse(function (o) { var u = o.material && o.material.uniforms; if (!u) return; if (u.uGain && !g.pt) g.pt = u.uGain; if (u.uRibGain && !g.rb) g.rb = u.uRibGain; });
    gains = { pt: g.pt, pt0: g.pt ? g.pt.value : 0, rb: g.rb, rb0: g.rb ? g.rb.value : 0 }; }
  function lightsOn(k) {   // k: 0 hidden, 1 as the far view has them
    lightsFind(); if (!LR) return;
    LR.visible = k > 0;
    if (gains) { if (gains.pt) gains.pt.value = gains.pt0 * (k >= 1 ? 1 : k); if (gains.rb) gains.rb.value = gains.rb0 * (k >= 1 ? 1 : k); }
  }

  /* ---------- the haze beyond the Guide's box ----------
     Drawn on a canvas a quarter of the screen's size: the loading screen's dusk gradient over all of it, then the Guide's box
     (inset INSET metres, projected through the camera, clipped at the near plane) cut out of it through a wide blur (a shadow,
     which every browser blurs), shifted a little down so the box's far edge lies well inside the haze. What remains is the
     Strip standing in dusk haze: no edge of the box, no flat band, no horizon line. Cheap: a few hundred thousand pixels. */
  var HZ_K = 0.25, INSET = 120, SIDE = 60, EXT = 900, _v4 = null, _mi = null, hazeTop = null;
  function boxOnScreen(w, h) {
    var THREE = ctx.THREE || window.THREE, cam = VX.camera, gb = ctx.guideBox; if (!THREE || !cam || !gb) return null;
    if (!_v4) { _v4 = new THREE.Vector4(); _mi = new THREE.Matrix4(); }
    _mi.copy(cam.matrixWorld).invert();
    /* per edge: one that faces away from the camera (the far side) is drawn in by INSET, so its edge lies inside the haze; the
       sides are drawn in only by SIDE (their edge lies under the blur, half hazed, and the ends of the Strip stay clear), and
       the near side is pushed out by EXT */
    var me = cam.matrixWorld.elements, fx = -me[8], fz = -me[10], fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    function off(nx, nz) { var d = nx * fx + nz * fz; return d > 0.55 ? -INSET : d < -0.55 ? EXT : -SIDE; }
    var x0 = gb.x0 - off(-1, 0), x1 = gb.x1 + off(1, 0), z0 = gb.z0 - off(0, -1), z1 = gb.z1 + off(0, 1), e = _mi.elements, pe = cam.projectionMatrix.elements;
    var P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(function (q) {   // view space
      var x = q[0], z = q[1]; return [e[0] * x + e[8] * z + e[12], e[1] * x + e[9] * z + e[13], e[2] * x + e[10] * z + e[14]]; });
    var zn = -(cam.near * 1.05), out = [];   // keep what lies in front of the near plane (Sutherland-Hodgman on one plane)
    for (var i = 0; i < P.length; i++) {
      var a = P[i], b = P[(i + 1) % P.length], ai = a[2] <= zn, bi = b[2] <= zn;
      if (ai) out.push(a);
      if (ai !== bi) { var k = (zn - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, zn]); }
    }
    if (out.length < 3) return null;
    return out.map(function (p) {
      var cx = pe[0] * p[0] + pe[4] * p[1] + pe[8] * p[2] + pe[12], cy = pe[1] * p[0] + pe[5] * p[1] + pe[9] * p[2] + pe[13], cw = pe[3] * p[0] + pe[7] * p[1] + pe[11] * p[2] + pe[15];
      return { x: (cx / cw * 0.5 + 0.5) * w, y: (-cy / cw * 0.5 + 0.5) * h };
    });
  }
  function hazeDraw() {
    if (!hz || !hzc || !VX || !VX.camera || !ctx) return;
    var W = window.innerWidth || 1, H = window.innerHeight || 1, w = Math.max(16, Math.round(W * HZ_K)), h = Math.max(16, Math.round(H * HZ_K));
    if (hz.width !== w) hz.width = w; if (hz.height !== h) hz.height = h;
    var g = hzc; g.save(); g.globalCompositeOperation = 'source-over'; g.shadowColor = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h);
    var gr = g.createLinearGradient(0, 0, 0, h); STOPS.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    var rg = g.createRadialGradient(w / 2, h * 0.38, 0, w / 2, h * 0.38, Math.max(w, h) * 0.6); rg.addColorStop(0, 'rgba(255,214,186,.10)'); rg.addColorStop(1, 'rgba(255,214,186,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h);
    var poly = boxOnScreen(w, h);
    if (poly) {
      var R = Math.max(5, h * 0.06), off = w * 3 + 100;
      g.globalCompositeOperation = 'destination-out'; g.shadowColor = '#000'; g.shadowBlur = R; g.shadowOffsetX = off; g.shadowOffsetY = R * 0.7;
      g.fillStyle = '#000'; g.beginPath(); poly.forEach(function (p, i) { if (i) g.lineTo(p.x - off, p.y); else g.moveTo(p.x - off, p.y); }); g.closePath(); g.fill();
      if (hazeTop == null) {   // where the haze meets the Strip at the middle of the screen (for the logo, once)
        var yb = null; for (var i = 0; i < poly.length; i++) { var a = poly[i], b = poly[(i + 1) % poly.length];
          if ((a.x - w / 2) * (b.x - w / 2) <= 0 && a.x !== b.x) { var y = a.y + (b.y - a.y) * (w / 2 - a.x) / (b.x - a.x); if (yb == null || y < yb) yb = y; } }
        hazeTop = yb == null ? 0.3 : clamp((yb + R * 0.7) / h, 0.12, 0.6);
        if (posEl) posEl.style.setProperty('--vi-top', (clamp(hazeTop * 0.5, VX.W / VX.H < 1.15 ? 0.13 : 0.11, 0.3) * 100).toFixed(1) + '%');
      }
    }
    g.restore();
  }

  /* ---------- the top view's tiles, loaded while the Strip plays ----------
     The tile system's update reads only the view it is given (app/engine/tiles.js update(c): (c || ctx).view), and the engine
     calls ctx.tiles.update(ctx) every frame. While the Strip plays (every streamed layer hidden) it is handed the normal
     opening view instead, so the tiles the visitor lands on load in the background. Put back the moment the camera lands.
     &introPrefetch=api uses the engine's VDM.prefetchHome() with every layer paused instead (a test switch: an earlier
     version of it reported the top view loaded while the far ground was still missing; it has been changed since). */
  var topView = null, origUpdate = null, api = false, topDone = false, outMax = 0;
  function takeTopView() {   // ctx.view as it will be at the normal opening view (vectors copied)
    var keep = {}, V = ctx.view, k; place(B, false);
    for (k in V) keep[k] = V[k] && V[k].clone ? V[k].clone() : V[k];
    topView = keep;
  }
  function prefetchOn() {
    var V = window.VDM;
    if (Q.get('introPrefetch') === 'api' && V && typeof V.prefetchHome === 'function' && typeof V.pauseLayers === 'function') {
      api = true; try { V.pauseLayers([/./]); var pr = V.prefetchHome(); if (pr && pr.then) pr.then(function (r) { if (!r || !r.replaced) topDone = true; }); else topDone = true; } catch (e) { topDone = true; }
      return;
    }
    if (origUpdate || !topView || !ctx.tiles || typeof ctx.tiles.update !== 'function') return;
    origUpdate = ctx.tiles.update; var tv = topView;
    ctx.tiles.update = function () { return origUpdate.call(ctx.tiles, { view: tv }); };
  }
  function prefetchOff() { if (api && window.VDM && VDM.resumeLayers) { try { VDM.resumeLayers(); } catch (e) {} } if (origUpdate) { ctx.tiles.update = origUpdate; origUpdate = null; } }
  function prefetchStop() { if (api && window.VDM && VDM.prefetch) { api = false; try { VDM.prefetch(null); } catch (e) {} } }
  /* the ground of the view: the far view (terrain, far lights) and the town's ground have nothing queued or building */
  var CORE = /^(fv-|ground-)/;
  function tstats() { try { return ctx.tiles && ctx.tiles.stats ? ctx.tiles.stats() : null; } catch (e) { return null; } }
  function groundReady() {
    var st = tstats();
    if (!st || !st.layers) return tilesBusy() === 0;
    for (var k in st.layers) { var l = st.layers[k]; if (CORE.test(k) && (l.queued || l.building)) return false; }
    return true;
  }
  function topReady() { return api ? topDone : topCalm >= 3; }   // wrapper: the tile system (given the top view) has the ground in, three frames running
  /* the share of the top view's tiles that have arrived (every layer). Wrapper: loaded / wanted. API: the outstanding count
     against the most ever outstanding. */
  function loadShare() {
    var st = tstats(); if (!st || !st.layers) return 0;
    var done = 0, out = st.arriving || 0;
    for (var k in st.layers) { var l = st.layers[k]; done += l.loaded || 0; out += (l.queued || 0) + (l.building || 0); }
    if (api) { outMax = Math.max(outMax, out); return outMax ? 1 - out / outMax : 0; }
    return done + out ? done / (done + out) : 0;
  }
  /* the build share, one step (live): follows the load, never backwards, never frozen, between the floor and the ceiling */
  var bLast = 0;
  function buildStep(now) {
    var t = since(firstAt), dt = bLast ? Math.min(0.25, (now - bLast) / 1000) : 0; bLast = now;
    var tmax = VX.W / VX.H < 1.15 ? T.buildMaxPhone : T.buildMax;
    var hi = Math.min(1, t / T.buildMin), lo = Math.min(hi, Math.max(t / tmax, bShare + T.creep * dt));
    var target = clamp(topReady() ? 1 : T.waitShare * loadShare(), lo, hi);
    var s = bShare + (target - bShare) * (1 - Math.exp(-dt / T.follow));
    if (Math.abs(target - s) < 0.004) s = target;
    bShare = clamp(Math.max(s, lo), bShare, 1);
    return bShare;
  }

  /* ---------- the camera (the rig itself) ---------- */
  var A = null, B = null, myTween = null, fitInfo = null;
  function rigNow() { var r = VX.rig; return { tx: r.tx, tz: r.tz, dist: r.dist, yaw: r.yaw, tilt: r.tilt }; }
  /* the Strip view: the Guide's overview heading (laptop: looking east, the Strip across the screen; upright: north-north-east,
     the Strip up the screen), steeper and closer: Sahara and Fontainebleau to Mandalay Bay fitted into the lower part of the
     screen, the haze and the logo above. In TRUE pitch and heading. */
  function startView() {
    var st = VX.app || VX.cam.state, o = st && st.overview; if (!o) o = rigNow();
    if (STRIP && !POSE) {   /* the Strip opening: the Guide's own overview of the whole Strip, as the Guide fits it (app/base/js/app.js
         setupHome: looking east at 71 degrees on a laptop, the Strip across the screen; upright north-north-east at 32 to 44) */
      var r0 = VX.rig, y0 = r0.yaw; r0.yaw = o.yaw; var yy = VX.cam.curYaw(); r0.yaw = y0;
      var upr = VX.W / VX.H < 1.15;
      fitInfo = { overview: true };
      return { tx: o.tx, tz: o.tz, dist: o.dist, yaw: yy, pitch: (upr ? (VX.host ? 32 : 44) : 71) * D2R };
    }
    var r = VX.rig, sv = { tx: r.tx, tz: r.tz, dist: r.dist, tdist: r.tdist, yaw: r.yaw, tilt: r.tilt, tween: r.tween };
    var up = VX.W / VX.H < 1.15, P = (up ? 54 : 48) * D2R, res = null;
    r.yaw = o.yaw; r.tween = null; var y = VX.cam.curYaw();
    var S = VX.strip, pts = [];
    if (S && S.byId && VX.cam.fit) {
      var V3 = (ctx.THREE || window.THREE).Vector3;
      ['sahara', 'fontainebleau', 'strat', 'mandalay-bay', 'luxor', 'mgm-grand'].forEach(function (id) { var p = S.byId[id]; if (!p) return;
        var R = 200, x0 = Math.max(p.min[0], p.x - R), x1 = Math.min(p.max[0], p.x + R), y0 = Math.max(p.min[1], p.y - R), y1 = Math.min(p.max[1], p.y + R), top = Math.min(p.top || 60, 140);
        [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(function (q) { pts.push(new V3(q[0], 0, -q[1]), new V3(q[0], top, -q[1])); }); });
    }
    if (pts.length) {
      var m = up ? { l: VX.W * 0.06, r: VX.W * 0.06, t: VX.H * 0.27, b: VX.H * 0.05 } : { l: VX.W * 0.03, r: VX.W * 0.03, t: VX.H * 0.30, b: VX.H * 0.06 };
      var d = o.dist;
      try { for (var it = 0; it < 4; it++) { r.dist = d; r.tilt = P - VX.cam.tiltFor(d); res = VX.cam.fit(pts, m); d = res.dist; } } catch (e) { res = null; }
    }
    r.tx = sv.tx; r.tz = sv.tz; r.dist = sv.dist; r.tdist = sv.tdist; r.yaw = sv.yaw; r.tilt = sv.tilt; r.tween = sv.tween; VX.cam.apply();
    fitInfo = { points: pts.length, fitted: !!res };
    if (!res) return { tx: o.tx, tz: o.tz, dist: o.dist, yaw: y, pitch: P };
    return { tx: res.tx, tz: res.tz, dist: res.dist, yaw: y, pitch: P };
  }
  function endView() {     // the normal opening view: ask the interface for its Reset View, read where it sent the rig, put the rig back
    var r = VX.rig, s = { tx: r.tx, tz: r.tz, dist: r.dist, tdist: r.tdist, yaw: r.yaw, tilt: r.tilt, tween: r.tween }, b = null;
    try {
      if (window.VDMUI && VDMUI.home) VDMUI.home(); else ctx.map.jumpTo(VDM.home || (VDM.topHome ? VDM.topHome() : { center: [-115.1398, 36.1699], zoom: 10, pitch: 0, bearing: 0 }));
      var tw = r.tween; b = tw && tw !== s.tween && tw.b ? { tx: tw.b.tx, tz: tw.b.tz, dist: tw.b.dist, yaw: tw.b.yaw != null ? tw.b.yaw : r.yaw, tilt: tw.b.tilt || 0 } : rigNow();
    } catch (e) { console.error('VDM intro: could not read the opening view: ' + (e && e.message || e)); }
    r.tx = s.tx; r.tz = s.tz; r.dist = s.dist; r.tdist = s.tdist; r.yaw = s.yaw; r.tilt = s.tilt; r.tween = s.tween; r.anchor = null; VX.cam.apply();
    return b;
  }
  function refresh() { if (!B) B = endView(); if (!A) A = startView(); if (A && B) B.yaw = A.yaw + wrapRad(B.yaw - A.yaw); }
  /* the camera at time t (true values): the Strip view drifting very slowly: a little farther, a little flatter, turning a little
     toward north (the way the top view lies), for as long as the Strip is on screen */
  function pose(t) {
    var ts = B.yaw - A.yaw < 0 ? -1 : 1;
    return { tx: A.tx, tz: A.tz, dist: Math.exp(Math.log(A.dist) + DRIFT_LOG * t), yaw: A.yaw + ts * DRIFT_TURN * t, pitch: Math.max(0, A.pitch - DRIFT_PITCH * t) };
  }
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

  /* ---------- the run ---------- */
  var frameTimes = [], lastF = 0, dipAt = 0, landAt = 0, revealAt = 0, builtAt = 0, timer = 0, topCalm = 0, quickDip = false, topAt = 0;
  function tNow() { return firstAt ? since(firstAt) : 0; }
  function rel(t0) { return t0 && firstAt ? +((t0 - firstAt) / 1000).toFixed(2) : null; }
  function health() {
    var a = frameTimes.slice(-120).sort(function (x, y) { return x - y; }); if (a.length < 10) return { n: a.length };
    return { median: +a[a.length >> 1].toFixed(1), p90: +a[Math.floor(a.length * 0.9)].toFixed(1), n: a.length };
  }
  /* the Strip view fades to the colour; it keeps drifting under it (frameLive goes on) */
  function startDip(quick) {
    if (!/^(strip|show|build|move)$/.test(phase)) return;
    if (VX && VX.rig && VX.rig.tween && VX.rig.tween === moveTw) VX.rig.tween = null;
    phase = 'dipout'; dipAt = performance.now(); quickDip = !!quick; cardOut(quick ? T.hurryDipOut : T.dipOut);
    var d = dipEl(), dur = quick ? T.hurryDipOut : T.dipOut;
    d.style.transition = 'opacity ' + dur + 's ' + C_FADE; void d.offsetWidth; d.style.opacity = '1';
    if (LOG) console.error('INTRO dip at ' + tNow().toFixed(2) + ' s after the Strip' + (quick ? ' (hurried)' : '') + '; build share ' + bShare.toFixed(3) + '; top view loaded ' + topReady() + ' (at ' + rel(topAt) + ')' + (api ? ' (VDM.prefetchHome)' : ' (tile update given the top view)') + '; beat 1 frames ' + JSON.stringify(health()));
  }
  /* under the colour: the camera onto the normal view, the layers shown, the live map one notch larger (still hidden) */
  var landFrames = 0;
  function land() {
    phase = 'land'; landAt = performance.now(); calmFrames = 0; calmSince = 0; landFrames = 0;
    if (VX && VX.rig && moveTw && VX.rig.tween === moveTw) VX.rig.tween = null; moveTw = null;
    prefetchOff(); restoreModel(); if (B) place(B, false); showLayers();
    var cv = document.getElementById('gl');
    if (cv && !RM) { cv.style.transition = 'none'; cv.style.transformOrigin = '50% 50%'; cv.style.transform = 'scale(' + T.arrive + ')'; }
    if (box) { box.style.transition = 'none'; box.style.opacity = '0'; }   // the haze and the faded mark: under the colour now
    if (ctx) ctx.requestFrame();
  }
  function check() {
    if (POSE || phase === 'reveal' || phase === 'done') return;
    drawLine(fullAt ? 1 : lineTarget());
    var t = since(born);
    if (phase === 'load') {
      if (window.VDM && VDM.FLAT) { if (LOG) console.error('INTRO the flat map: leaving at once'); reveal(false); return; }   // no 3D: the still map is up already
      if (t >= T.hardCap) reveal(true); return;
    }
    if (!PLAY || phase === 'wait') { if (mapReady() || since(firstAt) >= T.plainMax) reveal(false); return; }   // (the Strip opening's plain fallback waits here too)
    if (phase === 'dipout') { if (since(dipAt) >= (quickDip ? T.hurryDipOut : T.dipOut) + 0.02) land(); return; }
    if (phase === 'land') { if ((groundReady() && landFrames >= 2) || mapReady() || since(landAt) >= (hurry ? T.hurryLandMax : topReady() ? T.landMaxLoaded : T.landMax)) reveal(hurry); return; }
    if (phase === 'strip' && fullAt && since(fullAt) >= T.settle) startDip(false);
    if (phase === 'build' && since(firstAt) >= ceiling() + 1.5) { fallback = 'stalled'; startDip(false); }   // no frames at all: never hang
  }
  function loop() { timer = 0; check(); if (phase !== 'reveal' && phase !== 'done') timer = setTimeout(loop, 50); }
  if (!POSE) loop();

  var EVTS = ['pointerdown', 'mousedown', 'touchstart', 'wheel', 'keydown', 'dblclick'];
  function onInput(e) {
    if (phase === 'reveal' || phase === 'done') return;
    if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta|CapsLock|Tab)$/.test(e.key)) return;
    /* the plain logo (no Strip): the input is the map's. The overlay lets it through from the first drawn frame, and the logo
       leaves at once (before the map is drawn, it leaves at the first frame) */
    if (!PLAY) { if (!hurry) { hurry = true; if (LOG) console.error('INTRO input in phase ' + phase + ' at ' + since(born).toFixed(2) + ' s after the page started'); if (phase === 'wait') reveal(true); } return; }
    e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); if (e.type === 'wheel' && e.cancelable) e.preventDefault();
    if (hurry) return;
    hurry = true; if (LOG) console.error('INTRO hurried in phase ' + phase + ' at ' + since(born).toFixed(2) + ' s after the page started');
    if (phase === 'strip' || phase === 'show' || phase === 'build' || phase === 'move') startDip(true);
    else if (phase === 'wait') reveal(true);
  }
  if (!POSE) EVTS.forEach(function (t) { window.addEventListener(t, onInput, { capture: true, passive: false }); });
  function unlisten() { EVTS.forEach(function (t) { window.removeEventListener(t, onInput, { capture: true, passive: false }); }); }

  /* the top view fades in from the colour, settling to its true size; the interface with it, in the same fade */
  function reveal(quick) {
    if (phase === 'reveal' || phase === 'done') return;
    var wasPlay = PLAY && phase === 'land';
    phase = 'reveal'; revealAt = performance.now(); unlisten();
    if (timer) { clearTimeout(timer); timer = 0; }
    var dur = wasPlay ? (quick ? T.hurryDipIn : T.dipIn) : quick ? T.hurryPlainFade : T.plainFade;
    if (sweep) { sweep.style.transition = 'transform ' + Math.min(dur, 0.4) + 's ' + C_OUT; drawLine(1); }
    if (box) { box.classList.add('through'); box.style.transition = 'opacity ' + dur + 's ' + C_FADE; box.style.opacity = '0'; }
    if (dip) { dip.style.transition = 'opacity ' + dur + 's ' + C_OUT; dip.style.opacity = '0'; }   // quick to clear, so the map is never long half seen through the colour
    var cv = document.getElementById('gl');
    if (cv && cv.style.transform) { cv.style.transition = 'transform ' + dur + 's ' + C_OUT; cv.style.transform = 'scale(1)'; }
    var uw = quick ? T.hurryUiDelay : T.uiDelay, ud = wasPlay ? (quick ? T.hurryUiFade : T.uiFade) : dur;
    if (PLAY) { HTML.style.setProperty('--vdm-intro-w', uw + 's'); HTML.style.setProperty('--vdm-intro-d', ud + 's'); HTML.classList.add('vdm-intro-rise'); setU(1); namesOn(); }
    setTimeout(function () { dropBox(); dropDip(); }, (dur + 0.05) * 1000);
    setTimeout(finish, (Math.max(dur, PLAY ? uw + ud : 0) + 0.1) * 1000);
    if (ctx) ctx.requestFrame();
    if (LOG) console.error('INTRO top view fading in at ' + tNow().toFixed(2) + ' s after the Strip (' + since(born).toFixed(2) + ' s after the page started), for ' + dur + ' s' + (quick ? ' (hurried)' : '') + '; map calm ' + calmNow() + ', tiles busy ' + tilesBusy() + (ctx && ctx.tiles && ctx.tiles.stats ? ' ' + (function (ls) { var o = []; for (var k in ls) if (ls[k].queued || ls[k].building) o.push(k + ' q' + ls[k].queued + ' b' + ls[k].building + ' l' + ls[k].loaded); return o.join(', '); })(ctx.tiles.stats().layers) : ''));
  }
  function dropBox() { if (box && box.parentNode) box.parentNode.removeChild(box); box = mark = sweep = posEl = hz = hzc = null; }
  function namesOn() { try { if (window.VDM && VDM.labels && VDM.labels.show) VDM.labels.show(true, 0); } catch (e) {} }
  function finish() {
    if (phase === 'done') return;
    var wasLive = phase !== 'reveal' && B; phase = 'done'; unlisten(); dropBox(); dropDip();
    prefetchOff(); prefetchStop(); restoreModel(); if (ctx) showLayers();
    if (VX && VX.rig && VX.rig.tween === myTween) { VX.rig.tween = null; } myTween = null;
    if (wasLive) place(B, false);
    var cv = document.getElementById('gl'); if (cv) { cv.style.transition = ''; cv.style.transform = ''; cv.style.transformOrigin = ''; }
    HTML.classList.remove('vdm-intro-ui', 'vdm-intro-rise', 'vdm-intro-flat'); namesOn();
    ['--vdm-intro-u', '--vdm-intro-w', '--vdm-intro-d'].forEach(function (p) { HTML.style.removeProperty(p); });
    if (ctx) ctx.requestFrame();
    if (LOG) console.error('INTRO at rest ' + since(born).toFixed(2) + ' s after the page started; moments after the Strip: build-up done ' + rel(builtAt) + ', top view loaded ' + rel(topAt) + ', dip ' + rel(dipAt) + ', landed ' + rel(landAt) + ', top view shown ' + rel(revealAt) + ', at rest ' + rel(performance.now()) + '; frames ' + JSON.stringify(health()));
  }

  /* ---------- the frame hook: reads the clock, never counts frames for time ---------- */
  function frameLive() {
    var now = performance.now();
    if (phase === 'load') {
      phase = PLAY ? 'strip' : 'wait'; firstAt = now; askReady();
      if (!PLAY) {   // the map is drawn: input passes through the logo to it from now on; asked to hurry already: the logo leaves now
        if (box) box.classList.add('through');
        if (LOG) console.error('INTRO plain: map first drawn, input reaches it from ' + since(born).toFixed(2) + ' s after the page started');
        if (box) box.classList.add('strip');   // the page's own dark background goes the instant the map has a frame
        reveal(true); return;   // the quick plain path: the logo leaves at once, nothing hidden
      }
      if (PLAY) {
        refresh();
        if (!A || !B) { phase = 'land'; landAt = now; dipEl().style.opacity = '1'; return; }
        if (STRIP) {   // the opening: the camera on the Strip view, the live map shown at once, every layer loading in as it really does
          if (box) box.classList.add('live');
          if (hurry) { if (box) box.classList.add('strip'); place(B, false); reveal(true); return; }
          M = findModel(); phase = 'build'; buildAt = 0; calmFrames = 0; calmSince = 0;
          place(A, true); applyModel(0); ctx.requestFrame();
          if (LOG) console.error('INTRO map first drawn ' + since(born).toFixed(2) + ' s after the page started, on the Strip view: camera ' + Math.round(A.dist) + ' m, pitch ' + (A.pitch / D2R).toFixed(1) + '; resort slots ' + (M ? M.slots.length : 0));
          return;
        }
        takeTopView(); prefetchOn(); M = findModel(); hideLayers();
        if (hurry) { dipEl().style.opacity = '1'; land(); return; }   // asked to skip before the Strip showed: straight to the top view
        place(pose(0), true); applyModel(0); hazeDraw(); if (box) box.classList.add('strip');
        if (LOG) console.error('INTRO strip first drawn ' + since(born).toFixed(2) + ' s after the page started; resort slots ' + (M ? M.slots.length : 0) + ', landmarks ' + (M ? M.heroes.length : 0) + ', building meshes ' + (M ? M.ctxs.length : 0) + '; camera ' + Math.round(A.dist) + ' m, pitch ' + (A.pitch / D2R).toFixed(1));
      }
      return;
    }
    if (lastF && phase === 'strip' && tNow() > 0.5) frameTimes.push(now - lastF);   // intervals between frames, by the clock
    if (lastF && phase === 'build' && buildAt && since(buildAt) > 0.6) buildFT.push(now - lastF);
    if (lastF && phase === 'move') moveFT.push(now - lastF);
    var gap = lastF ? now - lastF : 0;
    lastF = now;
    if (phase === 'prep' || phase === 'show' || phase === 'build' || phase === 'move') { stripFrame(now, gap); return; }
    if (phase === 'land') landFrames++;
    if (phase === 'wait' || phase === 'land') { if (calmNow()) calmFrames++; else { calmFrames = 0; calmSince = 0; } check(); return; }
    if (phase !== 'strip' && phase !== 'dipout') return;
    if (VX.rig.tween !== myTween) { hurry = true; if (phase === 'strip') startDip(true); }   // something else took the camera
    var t = tNow();
    hideLayers();   // a layer added since
    if (phase === 'strip') {
      if ((groundReady() || tilesBusy() === 0) && loadShare() >= 0.9) topCalm++; else topCalm = 0;   // the top view's tiles (the tile system is loading those, see prefetchOn); a tile left queued that nothing is loading does not count
      if (!topAt && topReady()) topAt = now;
      buildStep(now);
      if (bShare >= 1 && !builtAt) { builtAt = now; markFull(); }
    }
    place(pose(t), true); applyModel(bShare * T.BU); hazeDraw();
    check();
  }

  /* ---------- the Strip opening (&introMove=strip), live ----------
     prep: the camera stands on the Guide's overview under the logo; every layer loads for that view as it really is (no wrapper,
       nothing hidden); the logo fills with that load. When the map is calm and the ground and far view have nothing left to
       load (three frames running), show. Not loaded in T.prepMax s: the plain fade (the camera put on the top view under the logo).
     show: the colour and the logo fade out over the complete Strip view; the resorts stand flat, then rise (build) from the
       clock, south to north, their lights after; VDM.prefetchHome() loads the top view's tiles meanwhile, kept hidden.
     move: when the build is done and the top view is in, one flight of the rig itself (the same flight Reset View makes, so the
       tile system loads the landing view and keeps every layer on screen on the way) from the Strip view to the view Reset View
       gives, eased in and out, no lift; the menu, dots and names fade in as it ends. Frames during the build too slow: the dip. */
  var uiEndAt = 0, buildAt = 0, buildDone = 0, homeDone = false, homeAsked = false, moveTw = null, moveAt = 0, moveEnd = 0, uiOn = false, fallback = null, buildFT = [], moveFT = [], stripCalm = 0, stripCalmAt = 0;
  function ftStats(a) { a = a.slice().sort(function (x, y) { return x - y; }); if (!a.length) return { n: 0 };
    return { n: a.length, median: +a[a.length >> 1].toFixed(1), p90: +a[Math.floor(a.length * 0.9)].toFixed(1), worst: +a[a.length - 1].toFixed(1) }; }
  function ceiling() { return VX && VX.W / VX.H < 1.15 ? T.ceilPhone : T.ceil; }
  function askHome(now) {
    if (homeAsked) return; homeAsked = true; homeAskAt = now;
    if (window.VDM && typeof VDM.prefetchHome === 'function') {
      try { var pr = VDM.prefetchHome(); if (pr && pr.then) pr.then(function (r) { if (!r || !r.replaced) { homeDone = true; topAt = performance.now(); } }); else homeDone = true; } catch (e) { homeDone = true; } }
    else homeDone = true;
    if (LOG) console.error('INTRO top view prefetch asked at ' + tNow().toFixed(2) + ' s (Strip view calm: ' + (stripCalm >= 3) + ')');
  }
  var OWNMOVE = Q.get('introFly') !== 'rig', mvA = null, mvB = null;   // the move: placed each frame from the clock (&introFly=rig: the rig's own flight)
  var homeDoneAt = 0, readyAt = 0;
  function allShare() {   // loaded (shown or kept hidden) against everything asked for, on every layer
    var st = tstats(); if (!st || !st.layers) return 0; var d = 0, o = st.arriving || 0;
    for (var k in st.layers) { var l = st.layers[k]; d += (l.loaded || 0) + (l.hidden || 0); o += (l.queued || 0) + (l.building || 0); }
    return d + o ? d / (d + o) : 0; }
  var homeAskAt = 0, fvAt = 0, warmAt = 0, warmInfo = null;
  function warm() {
    var t0 = performance.now(), R = VX.renderer, cam = ctx.camera || VX.camera, nt = 0, seen = new Set();
    function tex(v) { if (v && v.isTexture && !seen.has(v)) { seen.add(v); try { R.initTexture(v); nt++; } catch (e) {} } }
    /* (not renderer.compile: it builds every material in the scene, seconds of work) */
    var t1 = performance.now();
    if (R.initTexture) ctx.scene.traverse(function (o) {
      var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      ms.forEach(function (m) { for (var k in m) if (m[k] && m[k].isTexture) tex(m[k]); var u = m.uniforms; if (u) for (var q in u) tex(u[q] && u[q].value); });
      var d = o.userData; if (d) for (var j in d) tex(d[j]);
    });
    warmInfo = { compileMs: Math.round(t1 - t0), textures: nt, texMs: Math.round(performance.now() - t1) };
    if (LOG) console.error('INTRO warmed before the move: ' + JSON.stringify(warmInfo));
  }
  function fvReady() {   // the far view's ground for the current view: something loaded, nothing queued or building
    var st = tstats(); if (!st || !st.layers) return false; var any = false;
    for (var k in st.layers) { if (!/^fv-(near|mid|far)$/.test(k)) continue; var l = st.layers[k]; if (l.queued || l.building) return false; if (l.loaded) any = true; }
    return any && !(st.arriving > 0); }
  function startMove(now) {
    var h = ftStats(buildFT);
    if (h.n >= 8 && (h.median > T.slowMedian || h.p90 > T.slowP90)) { fallback = 'slow'; if (LOG) console.error('INTRO frames too slow for the move ' + JSON.stringify(h) + ': the dip'); startDip(false); return; }
    /* the logo: already fading since the still frame before the move (see stripFrame); full ink, no settle pulse while it goes */
    bShare = 1; if (!fullAt) fullAt = now; drawLine(1); cardOut(T.logoFade); restoreModel();
    var B2 = endView(); if (B2) { B2.yaw = A.yaw + wrapRad(B2.yaw - A.yaw); B = B2; }
    var r = VX.rig;
    if (OWNMOVE) { mvA = { tx: r.tx, tz: r.tz, dist: r.dist, yaw: r.yaw, tilt: r.tilt }; mvB = { tx: B.tx, tz: B.tz, dist: B.dist, yaw: B.yaw, tilt: B.tilt || 0 }; moveTw = myTween; }
    else { if (r.tween === myTween) r.tween = null; myTween = null;
      VX.cam.flyTo({ tx: B.tx, tz: B.tz, dist: B.dist, yaw: B.yaw, tilt: B.tilt }, T.move);
      moveTw = r.tween; if (moveTw) moveTw.lift = 0; }
    phase = 'move'; moveAt = now; if (ctx) ctx.requestFrame();
    if (LOG) console.error('INTRO move from ' + tNow().toFixed(2) + ' s after the map first drew; build frames ' + JSON.stringify(h) + '; top view loaded at ' + rel(topAt));
  }
  function uiIn(dur, flat) {
    if (uiOn) return; uiOn = true;
    /* the menu begins to appear: from now on the page is the visitor's. The skip listeners go and the overlay lets every
       click through, so the first click on the menu reaches it (fault found 2026-12-21: a real click on Project Dashboard as
       the move ended was taken by the opening) */
    unlisten(); if (box) box.classList.add('through');
    if (flat) HTML.classList.add('vdm-intro-flat');
    uiEndAt = performance.now() + (dur || T.uiFade) * 1000;
    HTML.style.setProperty('--vdm-intro-w', '0s'); HTML.style.setProperty('--vdm-intro-d', (dur || T.uiFade).toFixed(3) + 's'); HTML.classList.add('vdm-intro-rise'); setU(1); namesOn();
  }
  function stripFrame(now, gap) {
    var r = VX.rig, t = tNow();
    if (phase === 'build') {
      if (r.tween !== myTween) { hurry = true; startDip(true); return; }   // something else took the camera
      /* the first moment: the page's own dark background with the logo stays until the far ground of this view is in (so the
         first picture has ground to the horizon, not the Guide's box over an empty band), at most T.holdMax s */
      if (!buildAt) {
        var fv = fvReady(); if (fv && !fvAt) fvAt = now;
        if ((fvAt && since(fvAt) >= T.fvSettle) || t >= T.holdMax) { buildAt = now; if (box) box.classList.add('strip'); askHome(now);   // (asked at 'ready' already)
          if (LOG) console.error('INTRO map shown at ' + t.toFixed(2) + ' s after its first frame (far ground in: ' + (fvAt ? rel(fvAt) : 'no') + ')'); }
        else { applyModel(0); bShare = Math.max(bShare, Math.min(0.3, 0.3 * t / T.holdMax)); return; }
      }
      /* THE BUILD FOLLOWS THE REAL LOAD (pacing, 2026-12-21 night): the share s of every tile asked for (the Strip view's and the
         bird's eye view's, loaded or kept hidden) drives the wave of resorts and their lights, and the logo's fill. Never
         backwards, never frozen (it creeps at least T.creep a second), never faster than T.buildMin s for all of it, done by the
         ceiling at the latest. The last tenth (the northern lights) waits until the bird's eye view is in and the Strip view's
         ground and far view have nothing left to load (at most T.calmWait s after that view is in); then the move starts. */
      if (homeDone && !homeDoneAt) homeDoneAt = now;
      var ready = homeDone && (groundReady() || since(homeDoneAt) >= T.calmWait);
      if (ready && !readyAt) readyAt = now;
      var tb = since(buildAt), dt = bLast ? Math.min(0.25, (now - bLast) / 1000) : 0; bLast = now;
      var hi = Math.min(1, tb / T.buildMin), lo = Math.min(hi, Math.max(t / ceiling(), bShare + T.creep * dt));
      /* the share of all tiles runs ahead of the bird's eye view's own (the Strip view's tiles come quickly), so it is also held
         to the clock against the usual wait (T.expect s on a laptop, T.expectUp upright, as measured on the owner's Mac) */
      var target = clamp(ready ? 1 : T.waitShare * Math.min(allShare(), t / (VX.W / VX.H < 1.15 ? T.expectUp : T.expect)), lo, hi);
      var sN = bShare + (target - bShare) * (1 - Math.exp(-dt / (ready ? 0.12 : T.follow)));
      if (Math.abs(target - sN) < 0.004) sN = target;
      bShare = clamp(Math.max(sN, lo), bShare, 1);
      applyModel(bShare * T.BU);
      if (bShare >= 1 && !buildDone) { buildDone = now; builtAt = now; }
      /* before the move: the textures of everything loaded but not yet drawn (the bird's eye view's tiles, kept hidden) are
         uploaded on a still frame, so none of it stalls a frame of the move when it first comes on screen */
      /* the hand-over begins here: the logo starts to fade on this still frame, a touch before the move, and is gone early in
         the move's first quarter (T.logoFade s in all) */
      if (buildDone && !warmAt) { if (!fullAt) fullAt = now; drawLine(1); cardOut(T.logoFade); warm(); warmAt = now; return; }
      if (warmAt && since(warmAt) >= 0.1) startMove(now);
      return;
    }
    if (phase === 'move' && OWNMOVE) {
      if (r.tween !== myTween) { moveEnd = now; moveTw = null; uiIn(); endStrip(); return; }   // the visitor took the camera
      /* one eased move: place, heading and tilt on a cubic ease in and out; the height on a quintic one, so the middle heights
         (about 15 to 35 km, where the Guide's own box shows against the far view) pass at the move's fastest point */
      var x = clamp(since(moveAt) / T.move, 0, 1), e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
        eh = x < 0.5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2;
      /* the menu, buttons, dots and names: one fade over the move's last T.uiLead s, timed to end as the camera comes to rest */
      if (!uiOn && since(moveAt) >= T.move - T.uiLead) uiIn(Math.max(0.3, T.move - since(moveAt)), true);
      if (x >= 1) { place(mvB, false); moveEnd = now; moveTw = null; endStrip(); return; }
      place({ tx: mvA.tx + (mvB.tx - mvA.tx) * e, tz: mvA.tz + (mvB.tz - mvA.tz) * e, dist: Math.exp(Math.log(mvA.dist) + (Math.log(mvB.dist) - Math.log(mvA.dist)) * eh),
        yaw: mvA.yaw + (mvB.yaw - mvA.yaw) * e, tilt: mvA.tilt + (mvB.tilt - mvA.tilt) * e }, true);
      return;
    }
    if (phase === 'move') {
      var tw = r.tween;
      if (tw === moveTw && tw) { if (!uiOn && tw.t * T.move >= T.move - T.uiLead) uiIn(Math.max(0.3, T.move - tw.t * T.move), true); return; }
      moveEnd = now; moveTw = null; uiIn(); endStrip();   // landed (or the visitor took the camera)
    }
  }
  function endStrip() {   // the move has landed: the overlay goes, the interface is fading in
    phase = 'reveal'; revealAt = performance.now(); unlisten(); if (timer) { clearTimeout(timer); timer = 0; }
    dropBox(); dropDip();
    setTimeout(finish, Math.max(T.uiFade * 1000, uiEndAt - performance.now()) + 100);   // after the interface's fade has ended
    if (LOG) console.error('INTRO move landed at ' + tNow().toFixed(2) + ' s after the map first drew; move frames ' + JSON.stringify(ftStats(moveFT)) + '; camera ' + JSON.stringify(rigNow()) + ' Reset View ' + JSON.stringify(B));
  }

  /* ---------- posed pictures: everything at the moment &introAt= names, the load taken as a steady ramp ---------- */
  var poseHold = null;
  function poseShare(t) { return clamp(t / T.handover, 0, 1); }
  function poseNow() {
    var t = AT, cv = document.getElementById('gl');
    if (t >= T.rest) { finish(); return; }
    if (t < T.land) {
      place(pose(t), false); applyModel(poseShare(t) * T.BU); hazeDraw();
      var c = E_FADE(clamp((t - T.dip) / T.dipOut, 0, 1));
      dipEl().style.opacity = c.toFixed(3);
      if (posEl) posEl.style.opacity = (1 - c).toFixed(3);
      if (box) { var g = clamp((t - T.handover) / 0.4, 0, 1);   // the ink's last stretch to full (CSS takes 0.4 s live)
        drawLine(t < T.handover ? inkOf(poseShare(t)) : inkOf(1) * (1 - E_OUT(g)) + E_OUT(g));
        if (t >= T.handover && mark) { var k = (t - T.handover) / 0.6;   // the settle, as its keyframes
          mark.style.transform = k < 1 ? 'scale(' + (1 + 0.02 * (k < 0.4 ? E_OUT(k / 0.4) : 1 - E_OUT((k - 0.4) / 0.6))).toFixed(4) + ')' : 'none'; } }
      setU(0);
      return;
    }
    if (M) { prefetchOff(); restoreModel(); place(B, false); showLayers(); }
    dropBox();
    var x = clamp((t - T.land) / T.dipIn, 0, 1);
    dipEl().style.opacity = (1 - E_OUT(x)).toFixed(3);
    if (cv) { cv.style.transformOrigin = '50% 50%'; cv.style.transform = x < 1 ? 'scale(' + (T.arrive - (T.arrive - 1) * E_OUT(x)).toFixed(4) + ')' : ''; }
    var u = E_OUT(clamp((t - T.land - T.uiDelay) / T.uiFade, 0, 1)); setU(u); if (u > 0) namesOn();
  }
  function frameShot() {
    if (phase === 'load') {
      phase = 'strip'; firstAt = performance.now();
      refresh(); if (!A || !B) { finish(); release(); return; }
      if (AT >= T.rest) { finish(); release(); return; }
      takeTopView(); prefetchOn(); M = findModel(); hideLayers();
      if (box) box.classList.add('strip');
      poseNow(); ctx.requestFrame(); release();
      if (LOG) { var S = VX.strip, o = {}, out = []; ['sahara', 'strat', 'fontainebleau', 'mandalay-bay'].forEach(function (id) { var p = S && S.byId && S.byId[id]; if (!p) { out.push(id + ' none'); return; }
        VX.cam.project(new (ctx.THREE || THREE).Vector3(p.x, 0, -p.y), o); out.push(id + ' ' + Math.round(o.x) + ',' + Math.round(o.y) + ' (x ' + Math.round(p.x) + ' y ' + Math.round(p.y) + ')'); });
        console.error('INTRO posed: W ' + VX.W + ' H ' + VX.H + ' start ' + JSON.stringify(A) + ' fit ' + JSON.stringify(fitInfo) + ' on screen: ' + out.join('; ')); }
      return;
    }
    if (phase === 'strip') { if (AT < T.land) { hideLayers(); applyModel(poseShare(AT) * T.BU); } }   // every drawn frame: the kit resets its growth before each draw
  }
  function release() { if (poseHold) { var r = poseHold; poseHold = null; setTimeout(r, 80); } }

  var mod = {
    id: 'intro',
    init: function (c) {
      ctx = c; VX = c.VX || window.VX;
      if (POSE && ctx.hold) poseHold = ctx.hold();
      c.on('ready', function () { if (STRIP && PLAY && !hurry) askHome(performance.now()); c.requestFrame(); });   // the bird's eye view's tiles from the start
    },
    frame: function () {
      if (phase === 'done' || phase === 'reveal') return;   // the fade in is CSS's
      if (POSE) frameShot(); else frameLive();
    }
  };

  /* the opening as a pure function of time t (seconds from the Strip's first frame), the load taken as a steady ramp (the
     build-up done at T.handover): camera (true values: dist m eye to look-at point, pitch deg off straight down, heading deg),
     the build-up, the logo, the dip colour's opacity, the live map's size, the interface's share */
  function deg(a) { a = a / D2R; while (a > 180) a -= 360; while (a < -180) a += 360; return a; }
  window.VDMIntro = {
    timeline: T,
    at: function (t) { if (!VX || !VX.rig) return null; refresh(); if (!A || !B) return null;
      var landed = t >= T.land, p = landed ? { tx: B.tx, tz: B.tz, dist: B.dist, yaw: B.yaw, pitch: VX.cam.tiltFor(B.dist) + B.tilt } : pose(t), x = clamp((t - T.land) / T.dipIn, 0, 1), u = poseShare(t) * T.BU;
      return { t: t, camera: { dist: Math.round(p.dist), pitch: +(p.pitch / D2R).toFixed(2), heading: +deg(VX.cam.AZ + p.yaw).toFixed(2) }, buildShare: +poseShare(t).toFixed(3),
        resortsUp: { south: +riseAt(u, 0).toFixed(3), middle: +riseAt(u, 0.5).toFixed(3), north: +riseAt(u, 1).toFixed(3) }, buildingsUp: +ctxAt(u).toFixed(3),
        lightsUp: { south: +lightAt(u, 0).toFixed(3), north: +lightAt(u, 1).toFixed(3) }, logoInk: +(t < T.handover ? inkOf(poseShare(t)) : 1).toFixed(3), logo: +(1 - E_FADE(clamp((t - T.dip) / T.dipOut, 0, 1))).toFixed(3),
        view: landed ? 'top' : 'strip', dip: +(landed ? 1 - E_OUT(x) : E_FADE(clamp((t - T.dip) / T.dipOut, 0, 1))).toFixed(3),
        mapScale: landed ? +(T.arrive - (T.arrive - 1) * E_OUT(x)).toFixed(4) : null, ui: +E_OUT(clamp((t - T.land - T.uiDelay) / T.uiFade, 0, 1)).toFixed(3), atRest: t >= T.rest }; },
    now: function () { return { t: firstAt ? tNow() : null, sincePage: since(born), phase: phase, frames: health(), hurried: hurry, buildShare: +bShare.toFixed(3), loadShare: ctx ? +loadShare().toFixed(3) : null,
      builtAt: rel(builtAt), topLoadedAt: rel(topAt), dipAt: rel(dipAt), landedAt: rel(landAt), revealAt: rel(revealAt),
      calm: phase !== 'done' ? calmNow() : null, readyPromise: readyDone, topLoaded: topReady(), prefetch: api ? 'VDM.prefetchHome' : origUpdate ? 'update wrapper' : null, flat: !!(window.VDM && VDM.FLAT), start: A ? { tx: Math.round(A.tx), tz: Math.round(A.tz), dist: Math.round(A.dist), pitch: +(A.pitch / D2R).toFixed(1) } : null, fit: fitInfo }; }
  };

  /* the Project Dashboard opened while the opening plays (from the menu, or the address changed to #dashboard): the opening
     ends at once, under the layer (finish: the camera on the normal opening view, every layer shown, the overlay and the dip
     colour gone, the interface back), so nothing of it ever lies above the layer */
  function dashEnd() {
    if (POSE || phase === 'done') return;
    hurry = true; if (LOG) console.error('INTRO the dashboard opened in phase ' + phase + ': the opening ends at once');
    if (VX && VX.rig && moveTw && VX.rig.tween === moveTw) VX.rig.tween = null;
    if (timer) { clearTimeout(timer); timer = 0; }
    finish();
  }
  if (!POSE && window.MutationObserver) {
    var dashMO = new MutationObserver(function () {
      if (phase === 'done') { dashMO.disconnect(); return; }
      if (HTML.classList.contains('vdm-dash-on')) { dashMO.disconnect(); dashEnd(); }
    });
    dashMO.observe(HTML, { attributes: true, attributeFilter: ['class'] });
  }

  var V0 = window.VDM = window.VDM || {};
  if (typeof V0.use === 'function') V0.use(mod); else (V0.modules = V0.modules || []).push(mod);
})();
