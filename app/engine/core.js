/* VDM engine core.
 * Our own 3D renderer for the whole region. MapLibre is used only as the hidden host: it gives the camera, the
 * gestures (mouse, touch, fly-to) and text labels. EVERY 3D pixel is drawn here with three.js r128, in the
 * Las Vegas Guide's dusk pipeline: ACES tone mapping into a linear half-float target, bloom (.8 / .4 / .78),
 * then sRGB and a light vignette. See app/CONTRACT.md for the rules every module follows.
 *
 * World frame (right-handed, same sense as the Guide's scene):  X = east, Y = up, Z = south.
 * Units are metres at the origin latitude (36.115, -115.1725, the Guide's origin). An object placed far north or
 * south is scaled by k(lat) (0.98 to 1.02) so it lines up with the map exactly: use ctx.addLocal / ctx.geo.tile. */
(function () {
  'use strict';
  var T = window.THREE, ML = window.maplibregl;
  var Q = new URLSearchParams(location.search);
  var SHOT = Q.has('shot');
  var PHONE = window.matchMedia('(max-width: 767px)').matches || /Android|iPhone|iPad|iPod/.test(navigator.userAgent);
  var ORIGIN = { lng: -115.1725, lat: 36.115 }, EARTH = 40075016.686;

  var VDM = window.VDM = window.VDM || {};
  VDM.modules = []; VDM.ctx = null; VDM.SHOT = SHOT; VDM.PHONE = PHONE;
  /* Picture mode only (?shot=1). The picture tool runs the page on a fast "virtual" clock that does not wait for
     background work (web workers, JSON parsing). VDM.hold() slows that clock until you call the function it returns.
     Hold while you are loading or building something a picture must show. Outside picture mode it does nothing. */
  var holds = 0, holding = false, PING = (document.currentScript && document.currentScript.src || '').replace(/core\.js.*$/, 'ping.txt');
  function holdLoop() { if (holds <= 0) { holding = false; return; }
    for (var i = 0; i < 6; i++) { try { var x = new XMLHttpRequest(); x.open('GET', PING + '?' + Math.random(), false); x.send(); } catch (e) {} }
    setTimeout(holdLoop, 3); }
  VDM.hold = function () { if (!SHOT) return function () {}; var done = false; holds++; if (!holding) { holding = true; setTimeout(holdLoop, 0); }
    return function () { if (!done) { done = true; holds--; } }; };
  VDM.use = function (m) { VDM.modules.push(m); if (VDM.ctx && m.init) { try { m.init(VDM.ctx); } catch (e) { console.error('VDM module ' + m.id + ' init failed: ' + (e && e.stack || e)); } } return m; };

  /* ---------- geography ---------- */
  function mercX(lng) { return (lng + 180) / 360; }
  function mercY(lat) { return (180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))) / 360; }
  function sAt(lat) { return 1 / (EARTH * Math.cos(lat * Math.PI / 180)); }          // mercator units per metre
  var MX0 = mercX(ORIGIN.lng), MY0 = mercY(ORIGIN.lat), S0 = sAt(ORIGIN.lat);
  var geo = {
    origin: ORIGIN, S0: S0,
    toWorld: function (lng, lat) { return { x: (mercX(lng) - MX0) / S0, z: (mercY(lat) - MY0) / S0, k: sAt(lat) / S0 }; },
    toLngLat: function (x, z) { var mx = MX0 + x * S0, my = MY0 + z * S0; return { lng: mx * 360 - 180, lat: (360 / Math.PI) * Math.atan(Math.exp((180 - my * 360) * Math.PI / 180)) - 90 }; },
    kAt: function (lat) { return sAt(lat) / S0; },
    /* a map tile: its centre in the world, its true size in metres, its scale k, and the matrix that places tile-local metres in the world */
    tile: function (z, x, y) { var n = Math.pow(2, z), cx = (x + 0.5) / n, cy = (y + 0.5) / n;
      var lat = (360 / Math.PI) * Math.atan(Math.exp((180 - cy * 360) * Math.PI / 180)) - 90, s = sAt(lat), k = s / S0;
      var wx = (cx - MX0) / S0, wz = (cy - MY0) / S0;
      return { z: z, x: x, y: y, lat: lat, lng: cx * 360 - 180, k: k, size: (1 / n) / s, wx: wx, wz: wz,
        matrix: new T.Matrix4().makeScale(k, k, k).setPosition(wx, 0, wz) }; },
    /* which tile holds a world point */
    tileAt: function (z, wx, wz) { var n = Math.pow(2, z); return { z: z, x: Math.floor((MX0 + wx * S0) * n), y: Math.floor((MY0 + wz * S0) * n) }; }
  };
  VDM.geo = geo;

  /* ---------- the dusk the Guide uses (keep every module on these numbers) ---------- */
  var DUSK = {
    clear: 0x05060a,
    skyTop: [0.0024, 0.0035, 0.012], skyHorizon: [0.023, 0.028, 0.09], skyWarm: [0.11, 0.06, 0.045],   // linear, before ACES
    fog: [0.007, 0.01, 0.026],
    hemiSky: 0x8fa8ff, hemiGround: 0x2a2230, hemiK: 0.32, dirColor: 0xbfd0ff, dirK: 0.3, dirPos: [-0.45, 0.8, 0.35],
    ground: [0.011, 0.012, 0.016],                       // bare ground, linear
    sodium: [1.0, 0.62, 0.28], led: [0.86, 0.92, 1.0],   // street light colours
    bloom: [0.8, 0.4, 0.78]
  };
  VDM.DUSK = DUSK;

  VDM.boot = function (opts) {
    opts = opts || {};
    var quality = { tier: SHOT ? 'shot' : PHONE ? 'low' : 'high', shot: SHOT, phone: PHONE,
      msaa: (SHOT || PHONE) ? 0 : 4, bloom: Q.get('bloom') !== '0',
      pixelRatio: SHOT ? 1 : Math.min(window.devicePixelRatio || 1, PHONE ? 2 : 1.75) };
    var view0 = opts.view || { center: [ORIGIN.lng, ORIGIN.lat], zoom: 14, pitch: 60, bearing: 0 };
    var hv = /[#&]v=([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+)/.exec(location.hash);   // #v=lng,lat,zoom,pitch,bearing (for pictures and links)
    if (hv) view0 = { center: [+hv[1], +hv[2]], zoom: +hv[3], pitch: +hv[4], bearing: +hv[5] };
    var map = new ML.Map({
      container: opts.container || 'map',
      style: { version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#05060a' } }] },
      center: view0.center, zoom: view0.zoom, pitch: view0.pitch || 0, bearing: view0.bearing || 0, bounds: (!hv && opts.bounds) || undefined, fitBoundsOptions: opts.fitBoundsOptions,
      minZoom: 7.5, maxZoom: 18.2, maxPitch: 80, pixelRatio: quality.pixelRatio, antialias: false, attributionControl: false, fadeDuration: SHOT ? 0 : 200
    });
    map.addControl(new ML.AttributionControl({ compact: true, customAttribution: 'Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> via <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>. Terrain: Mapzen, USGS 3DEP' }), 'bottom-right');

    var renderer, scene = new T.Scene(), camera = new T.PerspectiveCamera(37, 1, 1, 1e6), rt = null, bloom = null, fin, quadScene, quadCam, sky, hemi, dir;
    camera.matrixAutoUpdate = false;
    var M = new T.Matrix4().set(S0, 0, 0, MX0, 0, 0, S0, MY0, 0, S0, 0, 0, 0, 0, 0, 1);       // world -> mercator
    var P = new T.Matrix4(), A = new T.Matrix4(), Ai = new T.Matrix4(), CW = new T.Matrix4(), v4 = new T.Vector4();
    var fwd = new T.Vector3(), up = new T.Vector3(), right = new T.Vector3(), lastT = 0, frameN = 0, sizeW = 0, sizeH = 0;
    var masks = [], localRoot = new T.Group(); localRoot.name = 'locals'; scene.add(localRoot);

    var ctx = VDM.ctx = {
      THREE: T, map: map, scene: scene, camera: camera, renderer: null, geo: geo, quality: quality, shot: SHOT, DUSK: DUSK, query: Q,
      /* shared uniforms: put these objects straight into your materials so one update reaches everything */
      uniforms: { uTime: { value: 0 }, uCam: { value: new T.Vector3() }, uViewDist: { value: 1000 }, uPixel: { value: 1 } },
      /* the view, refreshed before every frame */
      view: { target: new T.Vector3(), eye: new T.Vector3(), dist: 1000, pitch: 0, bearing: 0, zoom: 14, forward: fwd, up: up, right: right, far: 1e5, near: 1, lng: 0, lat: 0, k: 1 },
      hold: VDM.hold,
      time: function () { return SHOT ? parseFloat(Q.get('t') || '12') : performance.now() / 1000; },
      requestFrame: function () { map.triggerRepaint(); },
      /* a group whose inside is plain true metres (X east, Y up, Z south) around a place on the map */
      addLocal: function (obj, lng, lat, o) { var w = geo.toWorld(lng, lat), g = new T.Group(); g.position.set(w.x, (o && o.y) || 0, w.z); g.scale.setScalar(w.k);
        if (o && o.rot) g.rotation.y = o.rot * Math.PI / 180; if (obj) g.add(obj); g.userData.lngLat = [lng, lat]; localRoot.add(g); g.updateMatrixWorld(true); return g; },
      /* areas where the general city is cleared because something hand-built stands there. ring: [[lng,lat],...] */
      mask: { list: masks, version: 0,
        add: function (ringLngLat, tag) { var r = ringLngLat.map(function (p) { var w = geo.toWorld(p[0], p[1]); return [w.x, w.z]; }), b = [1e12, 1e12, -1e12, -1e12];
          r.forEach(function (p) { if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; });
          masks.push({ ring: r, bbox: b, tag: tag || '' }); ctx.mask.version++; },
        addCircle: function (lng, lat, radius, tag) { var w = geo.toWorld(lng, lat), r = [], n = 20; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, q = geo.toLngLat(w.x + Math.cos(a) * radius * w.k, w.z + Math.sin(a) * radius * w.k); r.push([q.lng, q.lat]); } ctx.mask.add(r, tag); },
        test: function (x, z) { for (var i = 0; i < masks.length; i++) { var m = masks[i]; if (x < m.bbox[0] || x > m.bbox[2] || z < m.bbox[1] || z > m.bbox[3]) continue; if (inRing(x, z, m.ring)) return m; } return null; } },
      /* ground height above the valley floor, metres. Replaced by the tile system once elevation is loaded. */
      ground: { height: function () { return 0; } },
      tiles: null, lights: null, fog: null, sky: null,
      on: function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); },
      emit: function (name, a) { (handlers[name] || []).forEach(function (fn) { try { fn(a); } catch (e) { console.error(e); } }); },
      stats: { calls: 0, tris: 0, ms: 0 }
    };
    var handlers = {};
    function inRing(x, z, r) { var c = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { var a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

    function makeTargets(W, H) {
      if (rt) rt.dispose();
      var o = { format: T.RGBAFormat, type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
      if (quality.msaa && renderer.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget) { rt = new T.WebGLMultisampleRenderTarget(W, H, o); rt.samples = quality.msaa; }
      else rt = new T.WebGLRenderTarget(W, H, o);
      if (quality.bloom && T.UnrealBloomPass) { if (bloom) bloom.dispose && bloom.dispose(); var bs = quality.tier === 'low' ? 0.5 : 1;
        bloom = new T.UnrealBloomPass(new T.Vector2(Math.round(W * bs), Math.round(H * bs)), DUSK.bloom[0], DUSK.bloom[1], DUSK.bloom[2]); }
      fin.uniforms.res.value.set(W, H); sizeW = W; sizeH = H;
    }

    function updateCamera(matrix) {
      P.fromArray(matrix); A.multiplyMatrices(P, M); Ai.copy(A).invert();
      v4.set(0, 0, 1, 0).applyMatrix4(Ai); if (!v4.w) return false;
      var ex = v4.x / v4.w, ey = v4.y / v4.w, ez = v4.z / v4.w;
      var c = map.getCenter(), wt = geo.toWorld(c.lng, c.lat), b = map.getBearing() * Math.PI / 180, p = map.getPitch() * Math.PI / 180, V = ctx.view;
      V.target.set(wt.x, 0, wt.z); V.eye.set(ex, ey, ez); V.dist = V.eye.distanceTo(V.target); V.pitch = map.getPitch(); V.bearing = map.getBearing(); V.zoom = map.getZoom(); V.lng = c.lng; V.lat = c.lat; V.k = wt.k;
      fwd.set(Math.sin(b) * Math.sin(p), -Math.cos(p), -Math.cos(b) * Math.sin(p)); up.set(Math.sin(b) * Math.cos(p), Math.sin(p), -Math.cos(b) * Math.cos(p)); right.crossVectors(fwd, up);
      // our own depth range, keeping the map's exact x, y and w: z' = a*w + b
      v4.set(wt.x, 0, wt.z, 1).applyMatrix4(A); var wc = Math.max(v4.w, 1e-6), n = wc * 0.03, f = wc * 420, a = (f + n) / (f - n), bb = -2 * f * n / (f - n), te = A.elements;
      te[2] = a * te[3]; te[6] = a * te[7]; te[10] = a * te[11]; te[14] = a * te[15] + bb;
      V.near = V.dist * 0.03; V.far = V.dist * 420;
      CW.makeBasis(right, up, fwd.clone().negate()).setPosition(ex, ey, ez);
      camera.matrixWorld.copy(CW); camera.matrixWorldInverse.copy(CW).invert(); camera.position.set(ex, ey, ez); camera.quaternion.setFromRotationMatrix(CW);
      camera.projectionMatrix.multiplyMatrices(A, CW); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      ctx.uniforms.uCam.value.set(ex, ey, ez); ctx.uniforms.uViewDist.value = V.dist;
      return true;
    }

    var layer = {
      id: 'vdm-3d', type: 'custom', renderingMode: '3d',
      onAdd: function (m, gl) {
        renderer = ctx.renderer = new T.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: false });
        renderer.autoClear = false; renderer.setPixelRatio(1); renderer.debug.checkShaderErrors = true;
        hemi = new T.HemisphereLight(DUSK.hemiSky, DUSK.hemiGround, DUSK.hemiK); dir = new T.DirectionalLight(DUSK.dirColor, DUSK.dirK); dir.position.set(DUSK.dirPos[0], DUSK.dirPos[1], DUSK.dirPos[2]);
        scene.add(hemi); scene.add(dir); ctx.lights = { hemi: hemi, dir: dir };
        scene.fog = ctx.fog = new T.FogExp2(new T.Color(DUSK.fog[0], DUSK.fog[1], DUSK.fog[2]).getHex(), 0.00004);
        // the sky: a dome that follows the camera (the Guide's dusk gradient). A module may replace ctx.sky.material.
        sky = ctx.sky = new T.Mesh(new T.SphereGeometry(1, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
          vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: 'varying vec3 vP;void main(){vec3 d=normalize(vP);float y=d.y;vec3 top=vec3(' + DUSK.skyTop.join(',') + '),hz=vec3(' + DUSK.skyHorizon.join(',') + '),warm=vec3(' + DUSK.skyWarm.join(',') + ');' +
            'vec3 c=mix(hz,top,smoothstep(.0,.45,y));c=mix(c,warm,exp(-abs(y)*28.)*.6*clamp(-d.x*.7+.3,0.,1.));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n}' }));
        sky.frustumCulled = false; sky.renderOrder = -1000; sky.name = 'sky'; scene.add(sky);
        fin = new T.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.3 }, res: { value: new T.Vector2(1, 1) } }, depthTest: false, depthWrite: false,
          vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader: 'uniform sampler2D tDiffuse;uniform float vig;uniform vec2 res;varying vec2 vUv;vec3 srgb(vec3 c){return mix(pow(c,vec3(0.41666))*1.055-0.055,c*12.92,vec3(lessThanEqual(c,vec3(0.0031308))));}' +
            'void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec2 q=vUv-.5;q.x*=res.x/res.y;float v=1.-vig*smoothstep(.35,1.05,length(q));gl_FragColor=vec4(srgb(clamp(c*v,0.,1.)),1.);}' });
        var quad = new T.Mesh(new T.PlaneGeometry(2, 2), fin); quad.frustumCulled = false; quadScene = new T.Scene(); quadScene.add(quad); quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        VDM.modules.forEach(function (mod) { if (mod.init) { try { mod.init(ctx); } catch (e) { console.error('VDM module ' + mod.id + ' init failed: ' + (e && e.stack || e)); } } });
        ctx.emit('ready', ctx);
      },
      /* the whole 3D scene is drawn here, off screen, before the map's own pass */
      prerender: function (gl, matrix) {
        if (!renderer || !updateCamera(matrix)) return;
        var cv = map.getCanvas(), W = cv.width, H = cv.height; if (!W || !H) return;
        if (W !== sizeW || H !== sizeH) makeTargets(W, H);
        var t = ctx.time(), dt = Math.min(0.1, Math.max(0, t - lastT)); lastT = t; ctx.uniforms.uTime.value = t; ctx.uniforms.uPixel.value = quality.pixelRatio; frameN++;
        var V = ctx.view; sky.position.copy(V.eye); sky.scale.setScalar(V.far * 0.5); sky.updateMatrixWorld(true);
        ctx.fog.density = Math.min(0.00004, 0.55 / Math.max(V.dist, 1));
        if (ctx.tiles && ctx.tiles.update) { try { ctx.tiles.update(ctx); } catch (e) { console.error(e); } }
        for (var i = 0; i < VDM.modules.length; i++) { var mod = VDM.modules[i]; if (mod.frame) { try { mod.frame(ctx, dt); } catch (e) { if (!mod._err) { mod._err = 1; console.error('VDM module ' + mod.id + ' frame failed: ' + (e && e.stack || e)); } } } }
        var t0 = performance.now();
        renderer.resetState(); renderer.setRenderTarget(rt); renderer.setClearColor(DUSK.clear, 1); renderer.clear();
        renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.outputEncoding = T.LinearEncoding;
        renderer.info.reset(); renderer.render(scene, camera); ctx.stats.calls = renderer.info.render.calls; ctx.stats.tris = renderer.info.render.triangles;
        renderer.toneMapping = T.NoToneMapping;
        if (bloom) bloom.render(renderer, null, rt, dt, false);
        renderer.setRenderTarget(null); renderer.resetState(); ctx.stats.ms = performance.now() - t0;
      },
      /* then one full-screen pass puts it on the page; the map's labels are drawn over it afterwards */
      render: function (gl) {
        if (!renderer || !rt) return; var cv = map.getCanvas();
        renderer.resetState(); renderer.setRenderTarget(null); renderer.setViewport(0, 0, cv.width, cv.height);
        fin.uniforms.tDiffuse.value = rt.texture; renderer.render(quadScene, quadCam); renderer.resetState();
      }
    };

    map.on('load', function () { map.addLayer(layer); ctx.emit('map', map); if (opts.onReady) opts.onReady(ctx); });
    if (!SHOT) setInterval(function () { if (!document.hidden && ctx.view.dist < (ctx.animateWithin || 9000)) map.triggerRepaint(); }, 34);
    map.on('error', function (e) { if (e && e.error) console.warn('map: ' + e.error.message); });
    return ctx;
  };
})();
