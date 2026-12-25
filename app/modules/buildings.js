/* Ordinary buildings of Southern Nevada, streamed from the map data (buildings.worker.js builds the meshes).
 * Two tile layers at zoom 14 share ONE material:
 *   buildings-near  full footprints, hip and gable tile roofs with fascia, parapets     eye distance 0 to ~3.3 km
 *   buildings-mid   simple volumes (box + hip for houses), same shader                 ~2.3 km to 10 km
 * Near and mid meet at one clean line, a fixed distance from the eye (uCut): near inside it, mid outside, so a building is never
 * missing and never doubled. (Until 2026-12-23 the two were mixed dot by dot over 700 m and while a tile arrived; the sun pass
 * reads each dot's facing from its neighbours' depths, so wherever the two forms differ a little the mix showed as a coarse
 * pattern.) A near tile that arrives over a standing mid one takes over from the eye outward in 0.7 s. Far off, and while a middle tile arrives, the middle buildings settle into the ground (vertex
 * shader), so nothing speckles and nothing pops.
 *   buildings-far / -far13   the far form: every building of a tile baked into roof colour and sunset shadow textures,
 *                            laid on the ground, from where the blocks settle (7 to 10 km) out to 45 km (see below)
 *
 * What is drawn (app/PERFORMANCE.md): a tile's mesh is laid out in 8 x 8 cells of about 240 m, and only the cells a camera can see are
 * sent to the card, one call a mesh (VDM.drawCells below; nature.js uses it too). Cells whose every pixel the shader would throw away
 * (near ones past the hand-over, middle ones short of it) are not sent either. The picture
 * is the same. &cells=0 draws whole tiles in the old layout, to compare; &multi=0 tries the way without the browser's multi-draw.
 *
 * Light (app/base/LOOK.md): the material draws ONLY the sky-lit look, on the Guide's own lighting lines (ctxBuildingMat in
 * app/base/js/strip.js: VX.sky.glsl skyLight, VX.ground.glsl lamp light and contact shading), and shares that material's
 * uniform objects (zoom fade uWide, dimming, wayfinding, ground light map), so a house outside the Guide's box is lit,
 * hazed and faded by exactly the numbers of the buildings inside it. The Guide's post pass adds the sun and its shadows;
 * meshes are named "context-..." so they cast. uSunK (default 0 on the Guide's engine) can add a sun here for an engine
 * without that pass. The Guide's own box (tile.guide) is left empty: its scene draws those buildings.
 * Public: VDM.buildings = { material(), uniforms, setSun(dir, colour, k), layers, places() }. places(): the map data's named places that stand in
 * the near buildings now on screen, [{ key, group, list }], a tile each; what a record holds is told at placeRecord in buildings.worker.js.
 * (&places=0: buildings without them, by the old rules, to compare.)
 * uniforms.uReal, set by modules/signs.js (x, z, radius, screen points a metre takes at 1 m): inside that circle a front that carries a real name (flag 3)
 * loses its made-up signs by the same fade that brings the real ones in. All 0, as here or with &signs=0: the made-up signs stay everywhere.
 * VDM.leaveOut (modules/chains.js, set before the page starts): points [lng, lat, ...]; the small building round each is not drawn, near and
 * middle, because a model stands there. The far form keeps it. Not set: nothing changes.
 */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  /* VDM.drawCells(mesh, cells, keep): draw only the parts of a mesh a camera can see. cells: nine numbers a cell (first index, indices,
     a spare 0, box x0 y0 z0 x1 y1 z1 in the mesh's own frame, which may be moved and scaled but not turned). keep(i, near, far) -> 0
     leave the cell out, 1 draw it; near and far are the distances from the eye to its box. Works for every camera (the sun's maps too: they draw with the same materials, which read the eye's place):
     the runs are worked out in the mesh's onBeforeRender and sent in its onAfterRender, where three.js (r128) has the material and the
     buffers set: with the browser's multi-draw in one call, without it in at most four. Nothing here reads the index itself, only the
     table, so it goes on working when a phone lets the page's copy go (VX.freeGeo). Between renders the draw range is the whole mesh
     again, and mesh.userData.cellSeen says how many indices the main view drew. For checks in one page: VDM.drawCells.off = true draws
     everything, VDM.drawCells.multi = false goes the way without multi-draw. */
  var QS = new URLSearchParams(location.search), OFF = QS.get('cells') === '0', PLACES = QS.get('places') !== '0';
  if (window.VDM && window.THREE && !OFF) (function () {
    var T = window.THREE, fr = new T.Frustum(), pm = new T.Matrix4(), MD, st = new Int32Array(256), ct = new Int32Array(256);
    function multi(rend, gl) { if (!VDM.drawCells.multi) return null; if (MD === undefined) { MD = gl.getExtension('WEBGL_multi_draw');
      rend.domElement.addEventListener('webglcontextrestored', function () { MD = undefined; }, { once: true }); } return MD; }   // an extension got before the graphics were lost is dead
    VDM.drawCells = function (mesh, cells, keep) {
      if (!cells || !cells.length) return;
      var n = cells.length / 9, box = null, g = mesh.geometry, before = mesh.onBeforeRender, k = 0, total = 0;
      function world() { var e = mesh.matrixWorld.elements; box = new Float64Array(n * 6);
        for (var i = 0; i < n; i++) for (var a = 0; a < 3; a++) { box[6 * i + a] = cells[9 * i + 3 + a] * e[5 * a] + e[12 + a]; box[6 * i + 3 + a] = cells[9 * i + 6 + a] * e[5 * a] + e[12 + a]; } }
      mesh.onBeforeRender = function (rend, scene, cam, geom, mat, group) {
        before.call(this, rend, scene, cam, geom, mat, group);
        if (VDM.drawCells.off) { k = 0; total = g.index.count; return; }
        if (!box) world(); if (st.length < n) { st = new Int32Array(n); ct = new Int32Array(n); }
        fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        var P = fr.planes, E = VDM.ctx.uniforms.uCam.value; k = 0; total = 0;
        for (var i = 0; i < n; i++) { var o = 6 * i, x0 = box[o], y0 = box[o + 1], z0 = box[o + 2], x1 = box[o + 3], y1 = box[o + 4], z1 = box[o + 5], out = false;
          for (var q = 0; q < 6; q++) { var p = P[q], N = p.normal; if (N.x * (N.x > 0 ? x1 : x0) + N.y * (N.y > 0 ? y1 : y0) + N.z * (N.z > 0 ? z1 : z0) + p.constant < -1) { out = true; break; } }
          if (out) continue; var c = cells[9 * i + 1];
          if (keep) { var dx = Math.max(x0 - E.x, 0, E.x - x1), dy = Math.max(y0 - E.y, 0, E.y - y1), dz = Math.max(z0 - E.z, 0, E.z - z1), fx = Math.max(E.x - x0, x1 - E.x), fy = Math.max(E.y - y0, y1 - E.y), fz = Math.max(E.z - z0, z1 - E.z);
            if (!keep(i, Math.sqrt(dx * dx + dy * dy + dz * dz), Math.sqrt(fx * fx + fy * fy + fz * fz))) continue; }
          if (!c) continue; var s = cells[9 * i]; total += c;
          if (k && st[k - 1] + ct[k - 1] === s) ct[k - 1] += c; else { st[k] = s; ct[k++] = c; } }
        g.drawRange.start = k === 1 ? st[0] : 0; g.drawRange.count = k === 1 ? ct[0] : 0;   // one run: three.js draws it itself; more: it only sets everything up
      };
      mesh.onAfterRender = function (rend, scene, cam) {
        if (k > 1) { var gl = rend.getContext(), md = multi(rend, gl), j;
          if (md) { for (j = 0; j < k; j++) st[j] *= 4; md.multiDrawElementsWEBGL(gl.TRIANGLES, ct, 0, gl.UNSIGNED_INT, st, 0, k); rend.info.update(total, gl.TRIANGLES, 1); }
          else {   // the smallest gaps are drawn along until four runs are left
            while (k > 4) { var b = 1, bg = 1e9; for (j = 1; j < k; j++) { var gap = st[j] - st[j - 1] - ct[j - 1]; if (gap < bg) { bg = gap; b = j; } } ct[b - 1] = st[b] + ct[b] - st[b - 1]; for (j = b + 1; j < k; j++) { st[j - 1] = st[j]; ct[j - 1] = ct[j]; } k--; }
            for (total = 0, j = 0; j < k; j++) { total += ct[j]; gl.drawElements(gl.TRIANGLES, ct[j], gl.UNSIGNED_INT, st[j] * 4); rend.info.update(ct[j], gl.TRIANGLES, 1); } } }
        if (cam === VDM.ctx.camera) mesh.userData.cellSeen = total; g.drawRange.start = 0; g.drawRange.count = Infinity;
      };
    };
    VDM.drawCells.multi = QS.get('multi') !== '0';
  })();
  var GLSL_N = [
    'float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}',
    'float bn(vec2 p,float s,float fw){return mix(vn(p/s),.5,smoothstep(.15,.5,fw/s));}',
    'float ln(float d,float w,float fw){float we=max(w,fw);return (1.-smoothstep(we*.4,we,abs(d)))*w/we;}',
    'float rbox(vec2 f,vec2 b,float r){vec2 e=abs(f)-b+r;return length(max(e,0.))+min(max(e.x,e.y),0.)-r;}',
    // box-filtered coverage of [lo,hi] (energy keeping: a small lamp becomes its average, not nothing)
    'float cv(float f,float lo,float hi,float w){w=max(w,1e-4);return clamp((min(f+w*.5,hi)-max(f-w*.5,lo))/w,0.,1.);}',
    'float cbox(vec2 f,vec2 lo,vec2 hi,vec2 w){return cv(f.x,lo.x,hi.x,w.x)*cv(f.y,lo.y,hi.y,w.y);}',
    'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}', ''].join('\n');
  /* stand-ins for the Guide's light when its engine is not loaded (the old core.js) */
  var STUB_SKY = ['vec3 skyLight(vec3 N){float up=clamp(N.y*.5+.5,0.,1.);vec3 c=mix(vec3(.04,.045,.06),vec3(.32,.43,.7),up*up*(3.-2.*up));',
    ' float w=max(dot(N,vec3(-.94,.34,0.)),0.);float e=max(N.x,0.)*(1.-abs(N.y));return c*(1.-.18*e)+vec3(.11,.11,.14)*w;}',
    'vec3 skyRefl(vec3 R){float e=R.y;vec3 c=mix(vec3(.11,.13,.22),vec3(.03,.06,.19),smoothstep(0.,.5,e));return mix(c,vec3(.045,.045,.055),smoothstep(0.,-.15,e));}', ''].join('\n');
  var STUB_GROUND = ['uniform float uCtxK;vec3 gLight(vec2 p){return vec3(.05,.034,.02);}vec3 gLightB(vec2 p,float b){return vec3(.05,.034,.02);}',
    'vec4 gAO(vec2 p){return vec4(0.,.5,0.,1.);}float gCtx(vec2 p){return 1.;}', ''].join('\n');
  function lightGLSL() {
    var g = window.VX && VX.ground && VX.ground.glsl, sk = window.VX && VX.sky && VX.sky.glsl;
    return (g || STUB_GROUND) + '\n' + (sk || STUB_SKY) + '\n';
  }

  var VERT = [
    '#include <fog_pars_vertex>',
    'uniform float uLod;uniform vec2 uFar;uniform float uAppear;uniform float uRise;uniform vec3 uCam;',
    'attribute vec4 aP;attribute vec4 aQ;attribute vec4 aC;varying vec4 vP;varying vec4 vQ;varying vec4 vC;varying vec3 vN;varying vec3 vWP;varying vec2 vL;varying float vV;',
    'void main(){vP=aP;vQ=aQ;vC=aC;vN=normalize(mat3(modelMatrix)*normal);vL=position.xz;vV=position.y-aP.z;',
    ' vec4 w=modelMatrix*vec4(position,1.);',
    // middle level: far off (and while its tile arrives) the buildings settle into the ground, so nothing speckles or pops
    ' if(uLod>.5){float k=(1.-smoothstep(uFar.x,uFar.y,length(w.xyz-uCam)))*uAppear;k=k*k*(3.-2.*k);w.y=mix(min(w.y,-34.),w.y,k);}',
    // a near tile that arrives where no middle one stands rises the same way
    ' else if(uRise<1.){float k=uRise*uRise*(3.-2.*uRise);w.y=mix(min(w.y,-34.),w.y,k);}',
    ' vWP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;',
    '#include <fog_vertex>',
    '}'].join('\n');

  /* kinds: 0 house, 1 low apartments, 2 apartment tower, 3 office, 4 glass tower, 5 hotel tower, 6 shop, 7 big box,
     8 shed / warehouse, 9 school, 10 hospital, 11 small civic / outbuilding, 12 pad shop, 13 garage.
     parts: 0 wall, 1 flat roof, 2 parapet inner face, 3 hip roof, 4 gable roof, 5 fascia (the roof's edge board). */
  var FRAG = [
    '#include <fog_pars_fragment>',
    'uniform vec3 uCam;uniform float uTime;uniform float uLod;uniform float uCut;uniform float uAppear;uniform float uNearA;uniform float uWide;uniform float uDim;',
    'uniform vec3 uSunDir;uniform vec3 uSunC;uniform float uSunK;uniform float uOnly;uniform sampler2D uShd;uniform vec4 uShdO;uniform float uShdK;uniform float uRoofA;uniform float uOldT;uniform vec4 uReal;',
    'varying vec4 vP;varying vec4 vQ;varying vec4 vC;varying vec3 vN;varying vec3 vWP;varying vec2 vL;varying float vV;',
    GLSL_N, '__LIGHT__',
    // clay and concrete tile: terracotta, brown, red-brown, sand blend, grey blend, charcoal (albedo, linear)
    // what tower glass mirrors at this hour: the Guide's sky (skyRefl) with the sunset in it. Toward the sun's azimuth the low sky
    // is gold and orange, hottest near the mirror angle; the zenith a pale dusk blue; the east a deeper blue with pink at the horizon
    'vec3 skyEnv(vec3 R){float y=R.y;vec3 c=skyRefl(R);c=mix(c,vec3(.12,.16,.28),.55*smoothstep(.05,.8,y));',
    ' vec2 rh=normalize(R.xz+1e-5),sh=normalize(uSunDir.xz+1e-5);float az=dot(rh,sh);float low=exp(-max(y-.24,0.)*1.4);',
    ' c+=vec3(1.,.55,.24)*.85*pow(max(az,0.),2.)*low;',
    ' c+=vec3(1.,.72,.42)*2.4*pow(max(dot(R,uSunDir),0.),40.)+vec3(1.,.6,.3)*.35*pow(max(dot(R,uSunDir),0.),6.);',
    ' c+=vec3(.2,.09,.14)*pow(max(-az,0.),1.5)*exp(-max(y,0.)*2.5);',
    ' return max(c,vec3(.05,.06,.1));}',
    'vec3 tileCol(float s){float t=hh(vec2(s*71.,4.1));',
    ' vec3 c=t<.3?vec3(.3,.13,.075):t<.52?vec3(.2,.12,.08):t<.64?vec3(.25,.1,.065):t<.82?vec3(.34,.23,.14):t<.94?vec3(.2,.185,.165):vec3(.1,.094,.088);',
    ' return c*(.88+.24*hh(vec2(s*13.,9.)));}',
    'void main(){',
    ' float D=length(vWP-uCam);',
    ' if(uAppear<=0.)discard;',   // a tile not yet begun (its born ahead): nothing at all, not even sunk under the ground
    ' if(uLod<.5){if(D>=uCut*uAppear)discard;}else if(D<uCut*uNearA)discard;',
    ' float ty=floor(vQ.x+.5),part=floor(vQ.y+.5),flag=floor(vQ.w+.5);float seed=(vQ.z+256.*floor(vC.a*255.+.5))/65536.;',
    // mk: how much of the made-up signs stays; the fade is the real boards' own (modules/signs.js, VERT: 1.5 to 2.2 screen points a metre)
    ' float mk=1.;if(flag>2.5){flag=1.;mk-=smoothstep(1.5,2.2,uReal.w/max(D,1.))*(1.-smoothstep(.9,1.,length(vWP.xz-uReal.xy)/max(uReal.z,1.)));}',
    ' if(uOnly>-.5&&abs(ty-uOnly)>.5)discard;',
    ' float s1=hh(vec2(seed*97.1,1.3)),s2=hh(vec2(seed*41.3,7.1)),s3=hh(vec2(seed*13.7,3.7)),s4=hh(vec2(seed*5.9,11.3));',
    ' vec3 N=normalize(vN);vec3 alb;vec3 E=vec3(0.);vec3 L;vec2 p=vec2(vWP.x,-vWP.z);vec2 q0=vL;',
    ' if(part>4.5){',
    // ---- fascia: a painted board, pale, under the tile edge
    '  vec3 st=pow(vC.rgb,vec3(2.2));alb=mix(st*.5,vec3(.3,.28,.25),.6);float gck=gCtx(p);L=skyLight(N)*.9+gLight(p)*gck*.5;',
    ' }else if(part>2.5){',
    // ---- clay tile roof: barrel tiles across the slope, courses up it, ridge and hip caps, weathering, solar panels on some
    '  float u=vP.x,w=vP.y,Le=vP.z,S=vP.w;vec3 rc=tileCol(seed);',
    '  float tu=u/.29,fu=fwidth(tu);float barrel=.5+.5*cos(fract(tu)*6.2832);barrel=mix(barrel,.5,smoothstep(.25,.7,fu));',
    '  float tw=w/.34,fwv=fwidth(tw);float course=ln(fract(tw)-.5,.12,fwv);',
    '  float tv=hh(floor(vec2(tu,tw))+seed*31.);tv=mix(tv,.5,smoothstep(.3,.8,max(fu,fwv)));',
    '  float fw=max(fwidth(u),fwidth(w));',
    '  rc*=(.7+.3*barrel)*(1.-.2*course)*(.9+.2*tv)*(.88+.24*bn(vec2(u,w)+seed*40.,5.,fw));',
    // the tile is laid in a mottled blend (each tile a little lighter or darker), dust lies on the lower courses
    '  rc*=mix(1.,.85+.3*hh(floor(vec2(tu*.5,tw))+seed*7.),1.-smoothstep(.3,.8,max(fu,fwv)));rc=mix(rc,vec3(.3,.26,.22),.12*(1.-smoothstep(0.,1.2,w)));',
    '  float cap=0.;if(part<3.5){float hd=min(u-w,Le-u-w);cap=max(cap,ln(hd,.3,fw*1.4));}cap=max(cap,ln(S-w,.4,fw*1.4)*step(.5,S));',
    '  rc=mix(rc,rc*1.2+vec3(.03,.026,.02),cap);',
    // solar: one compact array on the long face that turns most to the south-west sun, on about one house in eight
    '  vec2 hz=normalize(N.xz+1e-5);float sol=step(s4,.13)*step(.82,dot(hz,normalize(vec2(-.5,.87))))*step(6.,Le)*step(2.6,S)*step(.3*Le,u)*step(u,.78*Le)*step(.8,w)*step(w,min(S-.6,4.2))*step(w,u-.4)*step(w,Le-u-.4);',
    '  vec2 sg=vec2(u/1.05,w/1.7);vec2 fs=fwidth(sg);float cel=cbox(fract(sg),vec2(.04),vec2(.96),fs);cel=mix(cel,.85,smoothstep(.3,.8,max(fs.x,fs.y)));',
    '  vec3 V=normalize(vWP-cameraPosition);float fr=.05+.95*pow(1.-clamp(-dot(V,N),0.,1.),5.);',
    '  rc=mix(rc,vec3(.012,.016,.028),sol*cel);E+=sol*cel*skyRefl(reflect(V,N))*fr*.6;',
    '  rc=mix(rc,min(rc,vec3(.21,.21,.205)),uWide*.5);',
    '  alb=rc;vec3 lr=gLightB(p,3.);L=skyLight(N)+mix(vec3(dot(lr,vec3(.3,.5,.2))),lr,.4)*.45;',
    ' }else if(part>.5&&part<1.5){',
    // ---- flat roof (the Guide's context roofs): white or grey single-ply, gravel, bitumen; grime, sections, repairs, plant, skylights
    '  float ang=vP.x;vec2 ax=vec2(cos(ang),sin(ang));vec2 q=vec2(dot(q0,ax),dot(q0,vec2(-ax.y,ax.x)));vec2 fq=fwidth(q);float fwq=max(max(fq.x,fq.y),1e-4);',
    // warm off-white membrane, weathered tan-grey, sand coating, mid grey, gravel ballast, bitumen (Las Vegas commercial roofs)
    '  float rk=s1<.28?0.:s1<.48?1.:s1<.62?2.:s1<.77?3.:s1<.92?4.:5.;',
    '  vec3 rc=rk<.5?vec3(.4,.38,.335):rk<1.5?vec3(.33,.31,.275):rk<2.5?vec3(.32,.27,.205):rk<3.5?vec3(.22,.212,.198):rk<4.5?vec3(.17,.152,.122):vec3(.085,.08,.074);',
    '  rc*=.9+.2*hh(vec2(seed*3.3,7.7));',
    '  if(rk<1.5){rc*=.8+.2*smoothstep(.2,.8,bn(q+seed*29.,9.,fwq))*(.85+.15*bn(q+seed*3.,30.,fwq));}',
    // ponding: soft brown-grey stains where water stood, and dirt washed toward the drains
    '  float pond=smoothstep(.62,.82,bn(q+seed*61.,7.,fwq))*step(rk,3.5);rc=mix(rc,rc*vec3(.78,.74,.68),pond*.7);',
    '  float drn=bn(q+seed*17.,22.,fwq);rc*=.92+.1*drn;',
    '  rc=mix(rc,min(rc,vec3(.205,.192,.172)),uWide);',
    '  if(ty<.5||ty>10.5&&ty<11.5)rc=mix(vec3(.08,.068,.058),vec3(.2,.19,.18),s2);',
    '  rc*=(.88+.24*bn(q+seed*53.,14.,fwq))*(.96+.08*bn(q+seed*19.,2.,fwq))*(.9+.2*bn(q+seed*7.,40.,fwq));',
    '  {float bwd=22.+26.*s3;float bi=floor(q.x/bwd);float bt=hh(vec2(bi,seed*41.));rc*=mix(1.,.86+.26*bt,step(.35,s2));}',
    '  if(rk>1.5&&rk<2.5)rc*=.9+.2*bn(q*1.9+seed,1.,fwq);',
    '  vec2 rpc=q/vec2(13.,9.);vec2 rid=floor(rpc);float rph=hh(rid+seed*71.);vec2 rpf=(fract(rpc)-.5)*vec2(13.,9.);vec2 rpb=vec2(2.+3.5*hh(rid+1.),1.5+2.5*hh(rid+2.));',
    '  float rp=clamp(.5-rbox(rpf,rpb,.1)/fwq,0.,1.)*step(.84,rph);rp=mix(rp,.16*4.*rpb.x*rpb.y/117.,smoothstep(.3,1.,fwq/rpb.y));',
    '  rc=mix(rc,rc*(rph>.93?1.22:.66),rp*step(rk,2.5));',
    '  if(rk<1.5)rc*=1.-.14*ln(abs(fract(q.y/3.+.5)-.5)*3.,.04,fq.y);',
    // conduit and pipe runs on short sleepers between the plant, in some 20 m sections
    '  {float py=mod(q.y+seed*37.,20.)-10.;float on=step(.45,hh(vec2(floor((q.y+seed*37.)/20.),floor(q.x/30.))+seed));float pp=ln(py,.28,fq.y)*on;rc=mix(rc,vec3(.34,.33,.31),pp*(1.-smoothstep(.6,1.6,fwq)));rc*=1.-.25*ln(py-.45,.3,fq.y)*on*(1.-smoothstep(.6,1.6,fwq));}',
    '  float H=vP.w;',
    // a garage's top deck: asphalt, stall stripes, parked cars, light poles' pools
    '  if(ty>12.5&&ty<13.5){rc=vec3(.12,.118,.115)*(.9+.2*bn(q+seed*5.,9.,fwq));float y=mod(q.y,16.);float row=y<5.?1.:(y>11.?2.:0.);float cx=floor(q.x/2.6+.5);float fx=q.x-cx*2.6;',
    '   float pnt=step(.5,row)*ln(abs(fx)-1.3,.06,fq.x);pnt=mix(pnt,.03,smoothstep(.2,.6,fwq));rc=mix(rc,vec3(.5,.5,.47),pnt);',
    '   vec2 cell=vec2(cx,floor(q.y/16.)*2.+row);float has=step(.5,row)*step(hh(cell+seed*7.),.5);vec2 f=vec2(fx,y-(row<1.5?2.5:13.5));float cov=clamp(.5-rbox(f,vec2(.88,2.2),.35)/fwq,0.,1.)*has*(1.-smoothstep(.25,.7,fwq));',
    '   float ct=hh(cell+3.);vec3 cb=ct<.35?vec3(.55,.55,.53):ct<.6?vec3(.04):ct<.82?vec3(.25,.26,.27):vec3(.35,.08,.06);rc=mix(rc,cb,cov);rc=mix(rc,vec3(.19,.185,.18),.6*smoothstep(.25,.7,fwq));}',
    '  if(ty>13.5){rc=vec3(.22,.215,.205);}',
    '  float dens=ty>12.5?(ty>13.5?.85:0.):ty>7.5&&ty<8.5?.38:ty<.5||ty>10.5&&ty<11.5?0.:(H>20.?.5:.46);vec2 cid=floor(q/10.);vec2 cf=q-(cid+.5)*10.;float pr=hh(cid+seed*31.);',
    '  rc*=1.-.16*dens*smoothstep(1.6,3.2,fwq);',
    '  if(pr<dens){vec2 off=(vec2(hh(cid+1.3),hh(cid+2.7))-.5)*4.;vec2 f=cf-off;float big=step(.5,hh(cid+4.1));vec2 hb=mix(vec2(1.2,.85),vec2(2.4,1.5),big);',
    '   float ub=rbox(f,hb,.08);float cov=clamp(.5-ub/fwq,0.,1.);float sh=clamp(.5-rbox(f-vec2(.45,-.45),hb,.35)/fwq,0.,1.)*(1.-cov);float near=1.-smoothstep(1.6,3.2,fwq);',
    '   float fan=1.-smoothstep(.32,.42,length(f-vec2(hb.x*.45,0.)));rc*=1.-.45*sh*near;rc=mix(rc,vec3(.27,.27,.27)*(1.-.65*fan),cov*near);}',
    // skylights: rows on sheds, a grid on big boxes; dark glass with the sky in it, a few lit from inside
    '  if((ty>7.5&&ty<8.5&&s2>.25)||(ty>6.5&&ty<7.5)){float rs=ty>7.5?18.+18.*s2:16.,us=ty>7.5?5.5+4.*s3:16.;float ri=floor(q.y/rs);float ron=step(.3,hh(vec2(ri,seed*3.1)));',
    '   float ui=floor(q.x/us);float uon=step(.18,hh(vec2(ui,ri+seed*5.)));vec2 sg=vec2((fract(q.x/us)-.5)*us,(fract(q.y/rs)-.5)*rs);',
    '   vec2 sb=ty>7.5?vec2(us*.5-.9-.6*hh(vec2(ui,ri+9.)),.75):vec2(1.3,1.3);float sk=rbox(sg,sb,.05);float cov=clamp(.5-sk/fwq,0.,1.)*ron*uon;',
    '   float avg=ron*.82*4.*sb.x*sb.y/(rs*us);cov=mix(cov,avg,smoothstep(.4,1.2,fwq));',
    '   float lit=ty>6.5&&ty<7.5?1.:step(.7,hh(vec2(ri,seed*7.)))*step(.5,s3);rc=mix(rc,vec3(.035,.04,.05),cov*.9);E+=vec3(1.,.86,.62)*(ty<7.5?.1:.07)*cov*lit;}',
    '  alb=rc;vec3 lr=gLightB(p,3.);L=skyLight(vec3(0.,1.,0.))+mix(vec3(dot(lr,vec3(.3,.5,.2))),lr,.4)*.45;',
    ' }else{',
    // ---- walls: the Guide's context walls (sky light, lamp light from the ground falling off up the wall), windows and fronts by kind
    '  float u=vP.x,Lw=vP.y,H=vP.w,hgt=vV;float fu=fwidth(u),fh=fwidth(hgt);',
    '  vec3 st=pow(vC.rgb,vec3(2.2))*.52;if(H>18.)st*=vec3(.9,.86,.8);',   // big pale faces would glare in the low sun
    '  if((ty>2.5&&ty<4.5)&&s3<.5&&H>20.)st=vec3(.11,.13,.155);',   // office curtain wall
    '  alb=st*(.92+.16*bn(vec2(u,hgt)+seed*30.,7.,max(fu,fh)));',
    '  if(part>1.5)alb*=.75;',
    '  float gck=gCtx(p);vec3 gl=gLight(p)*gck,glb=gLightB(p,4.)*gck;',
    '  L=skyLight(N)*.9+gl*1.05*exp(-max(hgt,0.)/8.)+glb*.45*exp(-max(hgt,0.)/30.)+vec3(.05,.032,.016)*exp(-max(hgt,0.)/5.)*step(.004,dot(glb,vec3(.33)));',
    '  L*=1.-.5*exp(-max(hgt,0.)/1.2);',
    '  float wk=floor(N.x*2.7+N.z*5.3+7.);',   // which wall: walls of one house do not share windows
    '  float pane=0.,lit=0.,ml=0.,pa=0.,inW=0.,far=0.;vec3 wc=vec3(1.,.74,.46);',
    '  if(part>1.5){',   // parapet inner face: plain
    '  }else if(ty<.5||ty>10.5&&ty<11.5){',
    // houses: one or two storeys of windows with frames, a garage door and coach lamps on the front, a lit window or two
    '   float nf=H>4.6?2.:1.,fl=H/nf,nb=max(1.,floor(Lw/3.4)),bw=Lw/nb;vec2 g=vec2(u/bw,hgt/fl);vec2 id=floor(g),f=fract(g),fg=fwidth(g);far=smoothstep(.3,.8,max(fg.x,fg.y));',
    '   float small=step(Lw,2.2)+step(10.5,ty);',
    '   float front=step(.5,flag)*step(flag,1.5)*(1.-small);float gx0=s4<.5?.7:Lw-5.6;float gar=front*step(6.5,Lw);',
    '   float inG=gar*step(gx0-.3,u)*step(u,gx0+5.2);',
    '   float has=step(.36,hh(id+vec2(wk*7.,seed*91.)))*(1.-small)*step(id.y,nf-1.)*(1.-inG*step(id.y,.5));',
    '   float ww=min(.62,1.6/bw);inW=has*step(0.,hgt)*step(hgt,H-.2);',
    '   vec2 wlo=vec2(.5-ww*.5,.36),whi=vec2(.5+ww*.5,.8);',
    '   pane=cbox(f,wlo,whi,fg)*inW;pa=ww*.44;',
    '   float frm=(cbox(f,wlo-vec2(.025,.03),whi+vec2(.025,.02),fg)-pane)*inW*(1.-far);alb=mix(alb,vec3(.42,.4,.36),frm*.8);',
    '   float hp=s2<.25?0.:.1+.22*s3;',
    '   lit=step(hh(id+vec2(wk*3.1,seed*53.)),hp)*(.35+.65*hh(id+vec2(wk,seed*7.)));ml=hp*.45;',
    '   float tk=hh(id+vec2(wk,seed*3.));wc=tk<.6?vec3(1.,.6,.3):tk<.9?vec3(1.,.74,.48):vec3(.6,.72,1.);',
    '   if(gar>.5){',
    // the garage: a sectional door in panels, a recess shadow at its head, coach lamps either side
    '    vec2 gp=vec2(u-gx0,hgt);float gd=cbox(gp,vec2(0.,0.),vec2(4.9,2.2),vec2(fu,fh));',
    '    float pn=1.-.3*ln(fract(hgt/.55)-.5,.05,fh/.55)*(1.-far);pn*=1.-.18*ln(fract(gp.x/1.225)-.5,.04,fu/1.225)*(1.-far);',
    '    vec3 dcol=s3<.45?vec3(.4,.38,.34):s3<.75?alb*1.1:vec3(.17,.12,.08);',
    '    alb=mix(alb,dcol*pn*(1.-.35*cv(hgt,2.,2.2,fh)),gd*(1.-far*.4));',
    '    float on=step(.3,s1),lh=2.35;vec2 l1=vec2(gx0-.35,lh),l2=vec2(gx0+5.25,lh);',
    '    float lp=cbox(vec2(u,hgt),l1-vec2(.11,.16),l1+vec2(.11,.16),vec2(fu,fh))+cbox(vec2(u,hgt),l2-vec2(.11,.16),l2+vec2(.11,.16),vec2(fu,fh));',
    '    vec2 d1=(vec2(u,hgt)-l1)*vec2(1.,1.4),d2=(vec2(u,hgt)-l2)*vec2(1.,1.4);float wash=exp(-dot(d1,d1)/1.)+exp(-dot(d2,d2)/1.);',
    '    E+=on*(vec3(1.,.72,.42)*1.6*lp+alb*vec3(1.,.7,.42)*.9*wash*(1.-far));',
    // the entry: a door beside the garage, a sidelight lit on some
    '    float dx0=s4<.5?gx0+6.2:gx0-1.8;float okd=step(dx0,Lw-.6)*step(.4,dx0);float dr=cbox(vec2(u,hgt),vec2(dx0,0.),vec2(dx0+1.,2.1),vec2(fu,fh))*okd;',
    '    float sl=cbox(vec2(u,hgt),vec2(dx0+1.1,.3),vec2(dx0+1.4,2.),vec2(fu,fh))*okd;',
    '    alb=mix(alb,vec3(.09,.06,.04),dr);alb=mix(alb,vec3(.02),sl);E+=sl*step(.5,s2)*vec3(1.,.66,.36)*.5;}',
    '  }else if(ty<2.5||ty>9.5&&ty<10.5){',
    // apartments: two bays a unit, warm, curtains; open stair cores; walkway lamps on the front
    '   float fl=3.05,bw=3.5;vec2 g=vec2(u/bw,(hgt-.4)/fl);vec2 id=floor(g),f=fract(g),fg=fwidth(g);far=smoothstep(.3,.8,max(fg.x,fg.y));',
    '   inW=step(0.,hgt-.4)*step(hgt,H-1.1)*step(3.,H);pane=cbox(f,vec2(.2,.28),vec2(.8,.82),fg)*inW;pa=.6*.54;',
    '   alb=mix(alb,vec3(.4,.38,.34),(cbox(f,vec2(.17,.25),vec2(.83,.84),fg)-pane)*inW*(1.-far)*.7);',
    '   vec2 un=vec2(floor(id.x/2.),id.y);float r=hh(un+seed*17.);float pl=(ty>9.5?.5:.3)*(.7+.6*s3);',
    '   float clu=vn(un/vec2(2.3,1.7)+seed*13.);float pf=.75+.5*hh(vec2(id.y,seed*5.));float pc=clamp(pl*(.25+1.5*clu)*pf,0.,.95);',
    '   lit=step(r,pc)*(.3+.7*hh(un+3.1));ml=pl*.6*pf;',
    '   float tk=hh(un+5.);wc=tk<.55?vec3(1.,.62,.32):tk<.85?vec3(1.,.76,.5):vec3(1.,.88,.74);if(hh(un+8.)>.95)wc=vec3(.55,.7,1.);',
    '   if(ty>9.5){wc=mix(wc,vec3(.86,.92,1.),.7);}',
    '   if(H>5.&&ty<1.5){float sp=26.+14.*s2;float sx=(fract(u/sp+s3)-.5)*sp;float stc=clamp((1.1-abs(sx))/max(fu,1e-3)+.5,0.,1.);stc=mix(stc,1.1/sp,smoothstep(.4,1.5,fu));',
    '    float fl2=fract(hgt/fl);float cor=clamp((.12-abs(fl2-.86))/max(fh/fl,1e-3)/fl+.5,0.,1.);cor=mix(cor,.05,smoothstep(.3,.9,fh));',
    '    float inb=step(.5,hgt)*step(hgt,H-.6);alb=mix(alb,vec3(.03),stc*inb*.8);E+=vec3(.85,.92,1.)*.5*stc*inb*step(.4,s1)+vec3(1.,.84,.62)*.5*cor*inb*step(.5,s2)*(1.-stc)*step(.5,flag);}',
    '  }else if(ty<5.5){',
    // offices and towers: a few floors on, the rest dark (towers get the Guide's curtain wall treatment below)
    '   float fl=ty>4.5?3.2:3.8,bw=3.8;vec2 g=vec2(u/bw,(hgt-1.)/fl);vec2 id=floor(g),f=fract(g),fg=fwidth(g);far=smoothstep(.3,.8,max(fg.x,fg.y));',
    '   inW=step(1.,hgt)*step(hgt,H-1.1)*step(4.,H);pane=cbox(f,ty>4.5?vec2(.22,.26):vec2(.04,.3),ty>4.5?vec2(.78,.8):vec2(.96,.86),fg)*inW;pa=ty>4.5?.42:.5;',
    '   if(ty>4.5){vec2 un=vec2(floor(id.x/2.),id.y);lit=step(hh(un+seed*17.),.32*(.6+.8*vn(un/vec2(2.3,1.7)+seed*13.)))*(.3+.7*hh(un+3.1));ml=.32*.85;float tk=hh(un+5.);wc=tk<.6?vec3(1.,.62,.32):vec3(1.,.8,.56);}',
    '   else{float fr=hh(vec2(id.y,seed*13.));lit=step(fr,.24)*step(.2,hh(id+seed))*.85+step(.96,hh(id+seed*3.))*.6;ml=.24*.68+.015;wc=mix(vec3(.95,.93,.86),vec3(.82,.9,1.),step(.5,hh(id*.7+seed)));}',
    '  }else if(ty<7.5||ty>11.5&&ty<12.5){',
    // shops, pads and big boxes: the front is glass under a sign band and a canopy; the other walls carry wall packs
    '   float fr=step(.5,flag)*step(flag,1.5);',
    '   if(ty>6.5&&ty<7.5){',   // big box: one wide entrance and one big sign
    '    float ec=Lw*(.35+.3*s3);float ent=cbox(vec2(u,hgt),vec2(ec-7.,0.),vec2(ec+7.,4.6),vec2(fu,fh))*fr;',
    '    float mu=1.-.5*ln(fract(u/1.6)-.5,.05,fu/1.6)*(1.-smoothstep(.3,.8,fu/1.6));',
    '    alb=mix(alb,vec3(.02,.022,.026),ent);E+=ent*vec3(1.,.95,.86)*.6*mu;',
    '    float sx=(u-ec)/9.;float sy=(hgt-(H-4.4))/3.;float sgn=cbox(vec2(sx,sy),vec2(-1.,0.),vec2(1.,1.),vec2(fu/9.,fh/3.))*fr*step(7.,H)*mk;',
    '    float let=mix(step(.42,hh(vec2(floor(u/1.1),seed*9.)))*cv(fract(hgt),.15,.85,fh),.55,smoothstep(.3,.8,fu));',
    '    vec3 sc=s2<.3?vec3(1.,.14,.1):s2<.55?vec3(.3,.55,1.):s2<.8?vec3(1.,.95,.88):vec3(1.,.55,.15);E+=sc*.9*sgn*let;',
    '    alb=mix(alb,alb*1.35,cbox(vec2(u,hgt),vec2(0.,H-2.),vec2(Lw,H-.6),vec2(fu,fh))*fr);',
    '   }else{',
    // tenant bays of 7.5 m: storefront glazing with mullions, a sign over each, an arcade canopy line
    '    inW=step(.5,hgt)*step(hgt,3.4)*fr;float seg=floor(u/7.5);float sl=step(.3,hh(vec2(seg,seed*7.)));vec2 sf=vec2(fract(u/7.5),(hgt-.5)/2.9);',
    '    float mu=1.-.7*ln(fract(u/1.875)-.5,.05,fu/1.875)*(1.-smoothstep(.3,.8,fu/1.875));',
    '    pane=cbox(sf,vec2(.04,0.),vec2(.96,1.),vec2(fu/7.5,fh/2.9))*inW*mu;lit=sl*(.6+.4*hh(vec2(seg,seed*3.)));ml=.6*.8;wc=hh(vec2(seg,seed*5.))<.6?vec3(1.,.9,.74):vec3(1.,.8,.58);pa=.9*2.9/max(H,4.);',
    '    float sb=cbox(vec2(fract(u/7.5),hgt),vec2(.15,3.95),vec2(.85,min(H-.5,5.1)),vec2(fu/7.5,fh))*step(.4,hh(vec2(seg*.37,seed*29.)))*fr*step(4.6,H)*mk;',
    '    float let=mix(step(.38,hh(vec2(floor(u/.7),seg+seed*9.)))*cv(fract(hgt-3.95),.12,.88,fh),.55,smoothstep(.3,.8,fu/.7));',
    '    float hc0=hh(vec2(seg,seed*41.));vec3 hc=hc0<.3?vec3(1.,.16,.12):hc0<.55?vec3(1.,.95,.88):hc0<.72?vec3(.3,.6,1.):hc0<.86?vec3(1.,.6,.2):vec3(.3,1.,.5);',
    '    alb=mix(alb,vec3(.05),sb*.6);E+=hc*sb*let*.8;',
    '    float cb=cbox(vec2(u,hgt),vec2(0.,3.45),vec2(Lw,3.85),vec2(fu,fh))*fr;alb=mix(alb,alb*.55,cb);',
    '    float lr=cv(hgt,3.4,3.55,fh)*cv(fract(u/3.)*3.,1.35,1.65,fu)*fr;E+=vec3(1.,.8,.55)*lr*1.6;',
    '   }',
    '   float pk=cv(fract(u/24.)*24.,11.85,12.15,fu)*cv(hgt,4.2,4.45,fh)*(1.-fr)*step(4.8,H);E+=vec3(1.,.86,.66)*1.6*pk;',
    '  }else if(ty<8.5){',
    // sheds: tilt-up panels, dock doors along the truck court with a light over every second one, a glazed office corner
    '   float fr=step(.5,flag)*step(flag,1.5);float pj=ln(fract(u/7.6)-.5,.06,fu/7.6);alb*=1.-.3*pj*(1.-smoothstep(.3,.8,fu/7.6));',
    '   alb*=1.-.12*ln(hgt-4.2,.08,fh);',
    '   float run=step(Lw*.14,u)*step(u,Lw*.78)*fr;float di=floor(u/4.4);float fd=fract(u/4.4);',
    '   float door=cbox(vec2(fd,hgt),vec2(.18,.25),vec2(.82,3.4),vec2(fu/4.4,fh))*run;float open=step(.86,hh(vec2(di,seed*3.)));',
    '   float rib=1.-.25*ln(fract(hgt/.6)-.5,.06,fh/.6)*(1.-smoothstep(.3,.8,fh/.6));',
    '   alb=mix(alb,mix(vec3(.3,.31,.32)*rib,vec3(.02),open),door);E+=door*open*vec3(1.,.9,.72)*.25;',
    '   alb=mix(alb,vec3(.03),(cbox(vec2(fd,hgt),vec2(.14,.2),vec2(.86,3.55),vec2(fu/4.4,fh))-door)*run*(1.-smoothstep(.3,.8,fu/4.4))*.8);',
    '   float wp=cv(fd,.47,.53,fu/4.4)*cv(hgt,4.2,4.5,fh)*run*step(.5,mod(di,2.));E+=vec3(1.,.86,.66)*1.6*wp;',
    '   float off=(s3<.5?step(u,11.):step(Lw-11.,u))*fr*step(.3,s2);vec2 og=vec2(u/2.5,(hgt-.8)/3.2);vec2 ofg=fwidth(og);',
    '   pane=cbox(fract(og),vec2(.08,.15),vec2(.92,.78),ofg)*off*step(.8,hgt)*step(hgt,7.);lit=step(.6,hh(floor(og)+seed));ml=.2;wc=vec3(.92,.94,1.);pa=.5*off;',
    '   float pk=cv(fract(u/30.)*30.,14.85,15.15,fu)*cv(hgt,5.,5.25,fh)*(1.-fr)*step(.35,s4);E+=vec3(1.,.86,.66)*1.6*pk;',
    '  }else if(ty<9.5){',
    // schools: low punched windows, most dark, a few classrooms lit
    '   float fl=3.6,bw=4.2;vec2 g=vec2(u/bw,(hgt-.6)/fl);vec2 id=floor(g),f=fract(g),fg=fwidth(g);far=smoothstep(.3,.8,max(fg.x,fg.y));',
    '   inW=step(.6,hgt)*step(hgt,H-1.)*step(3.,H);pane=cbox(f,vec2(.15,.2),vec2(.85,.75),fg)*inW;pa=.7*.55;',
    '   lit=step(hh(id+seed*19.),.08)*.8;ml=.05;wc=vec3(.9,.94,1.);',
    '   float pk=cv(fract(u/24.)*24.,11.85,12.15,fu)*cv(hgt,3.6,3.85,fh);E+=vec3(1.,.86,.66)*1.4*pk;',
    '  }else if(ty>13.5){',
    // mechanical penthouse: metal louvre screens in a lighter grey, a door, a rooftop light on some
    '   vec3 mc=vec3(.3,.3,.29)*(.85+.3*s4);float lv=ln(fract(hgt/.3)-.5,.1,fh/.3)*(1.-smoothstep(.3,.8,fh/.3));alb=mc*(1.-.35*lv);',
    '   alb=mix(alb,vec3(.05),cbox(vec2(u,hgt),vec2(1.,0.),vec2(2.,2.2),vec2(fu,fh))*step(4.,Lw));',
    '  }else{',
    // garages: open decks under cool light
    '   float lv=fract(hgt/3.1);float open=smoothstep(.36,.42,lv)*(1.-smoothstep(.9,.96,lv))*step(hgt,H-.6)*step(.5,hgt);far=smoothstep(.3,.8,fh/3.1);float fo=mix(open,.5*step(hgt,H-.6),far);',
    '   alb=mix(alb,vec3(.018,.019,.022),fo);E+=vec3(.78,.88,1.)*(.06*fo+.5*exp(-pow((lv-.88)*18.,2.))*open*(1.-far)+.05*far*step(hgt,H-.6));',
    '  }',
    '  vec3 glass=vec3(.022,.025,.03);',
    '  alb=mix(alb,glass,mix(pane,pa*inW*.7,far));',
    '  E+=wc*mix(lit*pane,ml*pa*inW,far)*.75;',
    // window glass mirrors the evening sky it faces (the same sky as the towers' glass), never a black hole
    '  {vec3 Vg=normalize(vWP-cameraPosition);float Fg=.2+.8*pow(1.-clamp(-dot(Vg,N),0.,1.),5.);vec3 sg=mix(vec3(.006,.008,.014),skyEnv(reflect(Vg,N))*(Fg*1.6+.1)*(1.-mix(lit*pane,ml*pa*inW,far)),1.-uOldT);E+=sg*mix(pane,pa*inW,far);}',
    // towers over 40 m: the Guide's reflective curtain wall (glass, offices) or a floodlit masonry face (hotels, condos)
    '  if(H>40.&&part<.5){vec3 Vv=normalize(cameraPosition-vWP);float frs=.06+.94*pow(1.-clamp(dot(N,Vv),0.,1.),4.);float rel=clamp(hgt/H,0.,1.);',
    '   if(ty>2.5&&ty<4.5){}else{vec3 fc=s2<.5?vec3(1.,.8,.56):vec3(.95,.9,.82);E+=alb*fc*(.32*exp(-hgt/24.)+.04+.22*smoothstep(H-5.,H-.5,hgt))*(.85+.3*bn(vec2(u,hgt)+seed*9.,14.,max(fu,fh)));}}',
    // offices and glass towers from 20 m: curtain wall or ribbon glazing or a precast grid; floor bands, mullions, glass that
    // mirrors the sunset sky (the warm west band on faces turned west), a few lit floors, a solid core, a crown screen, a lit lobby
    '  if(part<.5&&ty>2.5&&ty<4.5&&H>20.){',
    '   float sty=ty>3.5?1.:floor(s2*2.99);float fl=3.9,g0=5.;vec2 g=vec2(u/1.5,(hgt-g0)/fl);vec2 fg=fwidth(g);vec2 f=fract(g);vec2 id=floor(g);float fr2=smoothstep(.3,.8,max(fg.x,fg.y));',
    '   float crown=cv(hgt,H-4.5,H+1.,fh)*step(.35,s3),lobby=cv(hgt,-1.,g0,fh);',
    '   float sb=sty<.5?.4:sty<1.5?.24:.32;float spd=mix(cv(f.y,0.,sb,fg.y),sb,fr2);',
    '   float mul=sty>1.5?mix(cv(fract(u/3.)*3.,0.,.85,fu),.85/3.,smoothstep(.3,.8,fu/3.)):mix(ln(f.x-.5,.06,fg.x),.06,fr2);',
    '   float cor=step(28.,Lw)*step(.5,s4)*cv(u,Lw*.5-3.5,Lw*.5+3.5,fu);',
    '   vec3 V=normalize(vWP-cameraPosition);vec3 Rf=reflect(V,N);float F=.22+.78*pow(1.-clamp(-dot(V,N),0.,1.),5.);',
    '   vec3 tint=s1<.35?vec3(.55,.78,.82):s1<.7?vec3(.66,.68,.72):vec3(.86,.68,.5);',
    '   vec3 refl=skyEnv(Rf)*mix(vec3(1.),tint,.5)*(F*2.4+.18)*(.85+.3*mix(hh(vec2(floor(u/1.5),id.y)+seed*5.),.5,fr2));',
    // the bright western sky in the glass: faces turned toward the low sun mirror its glow (a reflection, not diffuse sun)
    '   vec3 sh=normalize(vec3(uSunDir.x,0.,uSunDir.z)+1e-5);float tow=max(dot(N,sh),0.);',
    '   refl*=1.+.15*tow;vec3 reflOld=skyRefl(Rf)*mix(vec3(1.),vec3(1.45,1.08,.92),.55)*tint*((.06+.94*pow(1.-clamp(-dot(V,N),0.,1.),5.))*1.5+.07);',
    // lit offices in zones along each floor (a floor is mostly on or mostly off), in panel-sized cells
    '   float fz=hh(vec2(floor(u/12.),id.y)+seed*13.);float on=step(hh(vec2(floor(u/1.5),id.y)+seed*17.),fz<.22?.75:.04);vec2 zq=vec2(u/12.,(hgt-g0)/fl);vec2 zw=fwidth(zq);float zfar=smoothstep(.4,1.,max(zw.x,zw.y));float zon=(fz<.22?.75:.04)*cv(fract(zq.y),.3,.85,zw.y)*1.8;vec3 rm=(hh(vec2(id.y,seed))<.6?vec3(1.,.86,.66):vec3(.86,.92,1.))*.32;',
    '   vec3 pre=sty<.5?vec3(.3,.28,.25)*(.85+.3*s4):sty<1.5?vec3(.15,.155,.16):vec3(.34,.31,.27)*(.85+.3*s4);vec3 gA=vec3(.016,.02,.024)*tint*1.6;',
    '   float solid=max(max(spd,mul),cor);alb=mix(gA,pre,solid);alb=mix(alb,st*1.15*(1.-.35*ln(fract(hgt/.35)-.5,.12,fh/.35)),crown);',
    '   E=(mix(refl,reflOld,uOldT)+rm*mix(1.6,1.,uOldT)*mix(on,mix(mix(zon,.2,zfar),.2,uOldT),fr2))*(1.-solid)*(1.-crown)*(1.-lobby)+vec3(1.,.82,.6)*.32*lobby*(1.-mul)+vec3(.9,.95,1.)*.7*cv(hgt,H-.7,H-.35,fh)*step(.6,s3);',
    '  }',
    // apartment and hotel towers: a lighter slab edge at every floor and a crown band
    '  if(part<.5&&(ty>1.5&&ty<2.5||ty>4.5&&ty<5.5)&&H>20.){alb*=1.+.22*cv(fract(hgt/3.1),0.,.12,fh/3.1)*(1.-smoothstep(.3,.8,fh/3.1));alb=mix(alb,alb*1.2,cv(hgt,H-3.5,H,fh));}',
    // a lighter coping at the top of a flat-roofed wall
    '  if(part<.5&&ty>.5)alb*=1.+.35*cv(hgt,H-.25,H,fh);',
    ' }',
    // the Guide's last lines: sky-lit albedo plus own light, dimmed and zoom-faded with its uniforms; sun only if asked (uSunK)
    ' float dim=uDim;',
    ' vec3 c=alb*(L+uSunC*uSunK*max(dot(N,uSunDir),0.))*(1.-dim*.55)+E*mix(mix(gCtx(p),1.,.75),gCtx(p),uOldT)*(1.-dim*.6);c*=mix(1.,mix(.7,1.,smoothstep(.4,.8,gAO(p).b)),uWide);',
    // the mountains' long shadows at sunset (farview's regional sweep): drawn darker exactly as the terrain under it is, so the
    // sun pass (which reads albedo from this colour) puts as little sun on the building as on its ground
    ' {vec2 su=(vWP.xz-uShdO.xy)*uShdO.z;if(uShdO.z>0.&&su.x>0.&&su.y>0.&&su.x<1.&&su.y<1.)c*=1.-uShdK*texture2D(uShd,su).r;}',
    ' gl_FragColor=vec4(c,1.);',
    '#include <fog_fragment>',
    '#include <tonemapping_fragment>',
    // roof mark for the sun pass (LOOK.md 2b): faces tilted up take the warm roof shade in shadow; near-vertical ones stay walls
    ' gl_FragColor.a=uRoofA;',
    '}'].join('\n');

  VDM.use({ id: 'buildings', init: function (ctx) {
    var T = ctx.THREE, Q = ctx.quality, low = Q.tier === 'low' || !!Q.phone, W = new URL('buildings.worker.js', SRC).href.replace(/\?.*$/, '') + (SRC.indexOf('?') > 0 ? SRC.slice(SRC.indexOf('?')) : '');
    var sun = (window.VX && VX.sunDir) ? VX.sunDir.clone() : new T.Vector3(-0.84, 0.25, -0.485).normalize();
    /* sourced height corrections (../data/building-fixes.json, from the weekly zip code build): one entry per building, a
       point inside its footprint and its height in metres from a cited source (buildings.worker.js applyFixes). The tile
       layers wait for this small file (held in picture mode) so no tile is ever built without it; when it has entries they
       ride along in each job's params, and a tile with no entry near it skips the check. A missing or broken file changes
       nothing and prints one warning. &fixes=0 turns it off. */
    var FIX = { ready: false, queue: [] };
    function addLayer(spec) { if (FIX.ready) ctx.tiles.addLayer(spec); else FIX.queue.push(spec); }
    (function loadFixes() {
      var rel = ctx.hold ? ctx.hold() : function () {}, done = false;
      function finish(list) {
        if (done) return; done = true; FIX.ready = true;
        var q = FIX.queue; FIX.queue = [];
        q.forEach(function (s) { if (list.length && s.params && typeof s.params === 'object') s.params.fixes = list; if (VDM.leaveOut && s.params && s.worker.fn === 'buildings') s.params.leave = VDM.leaveOut; ctx.tiles.addLayer(s); });
        ctx.requestFrame(); setTimeout(rel, 60);
      }
      if (ctx.query.get('fixes') === '0') { finish([]); return; }
      fetch(new URL('../data/building-fixes.json?v=1224125307', SRC).href).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (d) {
        var out = [];
        function put(lng, lat, h, fl) { if (isFinite(lng) && isFinite(lat) && Math.abs(lng) <= 180 && Math.abs(lat) <= 90 && h > 0 && h < 900) out.push(lng, lat, h, fl); }
        (d && Array.isArray(d.buildings) ? d.buildings : []).forEach(function (b) { var p = b && b.point; if (p) put(+p[0], +p[1], +b.height_m, 0); });
        /* the City of Las Vegas downtown layer, one short row per building (city.columns names the fields): flag 1, plus 2 for
           a flat roof or 4 for a pitched one */
        var C = d && d.city, cols = C && C.columns, rows = C && C.rows;
        if (Array.isArray(cols) && Array.isArray(rows)) { var iL = cols.indexOf('lng'), iT = cols.indexOf('lat'), iH = cols.indexOf('height_m'), iR = cols.indexOf('roof');
          if (iL >= 0 && iT >= 0 && iH >= 0) rows.forEach(function (w) { if (Array.isArray(w)) put(+w[iL], +w[iT], +w[iH], 1 | (iR >= 0 && w[iR] === 'F' ? 2 : iR >= 0 && w[iR] === 'P' ? 4 : 0)); }); }
        finish(out.length ? new Float64Array(out) : []);
      }).catch(function (e) { console.warn('buildings: height fixes not used (' + (e && e.message || e) + ')'); finish([]); });
    })();
    var own = {
      uLod: { value: 0 }, uNear: { value: new T.Vector2(1300, 2000) }, uFar: { value: new T.Vector2(7000, 10000) }, uAppear: { value: 1 }, uRise: { value: 1 }, uCut: { value: 1650 }, uNearA: { value: 0 }, uCam: ctx.uniforms.uCam, uOldT: { value: ctx.query.get('towerlook') === '0' ? 1 : 0 }, uRoofA: { value: ctx.query.get('roofmark') === '0' ? 1 : 0.8 }, uOnly: { value: ctx.query.has('only') ? +ctx.query.get('only') : -1 },
      uReal: { value: new T.Vector4(0, 0, 0, 0) }, uSunDir: { value: sun }, uSunC: { value: new T.Vector3(2.9, 1.68, 0.84).multiplyScalar(0.3) },
      uSunK: { value: +(ctx.query.get('sun') || (ctx.engine === 'guide' ? 0 : 1)) }
    };
    if (low) { own.uNear.value.set(700, 1100); own.uCut.value = 900; own.uFar.value.set(3400, 4500); }
    /* the material is made when the first tile arrives: by then the Guide's scene has made its own, whose uniform objects
       (zoom fade, dimming, wayfinding, ground light map, time, fog) are shared, so both are driven by the same numbers */
    var mat = null, uniforms = null, blank = new T.DataTexture(new Uint8Array([0]), 1, 1, T.RedFormat, T.UnsignedByteType); blank.needsUpdate = true;
    function material() {
      if (mat) return mat;
      var G = window.VX && VX.ctxBuildingMat ? VX.ctxBuildingMat() : null, gu = G && G.uniforms;
      uniforms = T.UniformsUtils.merge([T.UniformsLib.fog]);
      if (gu) Object.keys(gu).forEach(function (k) { uniforms[k] = gu[k]; });
      ['uWide', 'uDim'].forEach(function (k) { if (!uniforms[k]) uniforms[k] = { value: 0 }; });
      if (!uniforms.uCtxK) uniforms.uCtxK = { value: 1 };
      if (!uniforms.uTime) uniforms.uTime = ctx.uniforms.uTime;
      for (var k in own) uniforms[k] = own[k];
      // farview's regional ridge shadow, the same uniform objects the terrain reads (a blank stand-in until it exists)
      var FS = ctx.farview && ctx.farview.shadow, FU = ctx.farview && ctx.farview.U;
      uniforms.uShd = FS ? { get value() { return FS.texture; } } : { value: blank };
      uniforms.uShdO = FS ? FS.origin : { value: new T.Vector4(0, 0, 0, 0) };
      uniforms.uShdK = ctx.query.get('ridge') === '0' ? { value: 0 } : FU && FU.uShdK ? FU.uShdK : { value: 0.6 };
      mat = new T.ShaderMaterial({ uniforms: uniforms, vertexShader: VERT, fragmentShader: FRAG.replace('__LIGHT__', lightGLSL()), fog: true, side: T.FrontSide, extensions: { derivatives: true } });
      mat.name = 'buildings';
      return mat;
    }
    var api = VDM.buildings = { material: material, uniforms: own,
      setSun: function (dir, col, kk) { if (dir) own.uSunDir.value.copy(dir).normalize(); if (col) own.uSunC.value.copy(col); if (kk != null) own.uSunK.value = kk; ctx.requestFrame(); },
      places: function () { return Object.keys(nearTiles).map(function (k) { return { key: k, group: nearTiles[k], list: nearTiles[k].userData.places || [] }; }); } };

    /* per tile: the near tile takes over from its middle tile in 0.7 s, from the eye outward (both read the same clock, set once a
       frame, so they meet at the same line); a middle tile, and a near one with no middle tile under it, rises out of the ground
       over 0.9 s (at once in picture mode). A tile built AGAIN (a hand-built landmark or a project cleared some ground in it) takes
       the clock of the one it replaces: it is already standing, so it neither rises nor fades a second time. */
    var now = function () { return performance.now() / 1000; }, FT = 0, nearTiles = {}, midTiles = {}, farTiles = {};
    VDM.use({ id: 'buildings-clock', frame: function () { FT = now(); } });
    function share(born, sec) { return ctx.shot ? 1 : Math.max(0, Math.min(1, (FT - born) / sec)); }
    function onBefore(rend, scene, cam, geom, m) {
      /* (born may lie a little ahead: the opening, app/modules/intro.js, delays each tile's rise by its distance from the Strip;
         until then the tile stays down) */
      var t = this.userData, a = share(t.born, t.lod || t.rise ? 0.9 : 0.7);
      if (a < 1) ctx.requestFrame();
      own.uLod.value = t.lod; own.uAppear.value = t.rise && a > 0 ? 1 : a; own.uRise.value = t.rise ? a : 1;
      if (t.lod === 1) { var nt = nearTiles[t.key], nu = nt && nt.userData; own.uNearA.value = !nu ? 0 : nu.rise ? (share(nu.born, 0.9) > 0 ? 1 : 0) : share(nu.born, 0.7); }
      m.uniformsNeedUpdate = true;
    }
    /* which cells of a tile need drawing at all, by the very rules of the shaders above, so not one pixel changes. near: none wholly past
       uCut. middle: none wholly inside uCut once the near tile stands. (Leaving out the middle cells whose buildings have sunk
       under their own ground was tried and undone: in the hills some still show past a ridge, up to 768 pixels at Summerlin.) */
    function keepOf(lod, tile) {
      return lod ? function (i, near, far) { return far < own.uCut.value && nearUp(tile.key) ? 0 : 1; } : function (i, near) { return near > own.uCut.value ? 0 : 1; };
    }
    function nearUp(key) { var nt = nearTiles[key]; return !!nt && (ctx.shot || FT - nt.userData.born > 0.95); }   // the near tile stands in full (onBefore: 0.7 s)
    function part(lod, tile, d, tall, born, rise) {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(d.position, 3));
      g.setAttribute('normal', new T.BufferAttribute(d.normal, 3, true));
      g.setAttribute('aP', new T.BufferAttribute(d.aP, 4));
      g.setAttribute('aQ', new T.BufferAttribute(d.aQ, 4, false));
      g.setAttribute('aC', new T.BufferAttribute(d.aC, 4, true));
      g.setIndex(new T.BufferAttribute(d.index, 1));
      g.computeBoundingSphere();
      if (lod) g.boundingSphere.radius += 40;   // the middle level sinks far off, so its bounds reach down that far
      var m = new T.Mesh(g, material()); m.name = 'context-buildings-' + (lod ? 'mid' : 'near') + (tall ? '-tall:' : ':') + tile.key; m.matrixAutoUpdate = false;
      m.userData = { lod: lod, key: tile.key, born: born, rise: rise, castsFar: !!tall };
      m.onBeforeRender = onBefore; if (VDM.drawCells) VDM.drawCells(m, d.cells, keepOf(lod, tile));
      return m;
    }
    function mesh(lod) { return function (tile, d) {
      var reg = lod ? midTiles : nearTiles, old = reg[tile.key], born = old ? old.userData.born : now(), rise = !lod && (old ? old.userData.rise : !midTiles[tile.key]);
      var grp = new T.Group(); grp.name = 'buildings-' + (lod ? 'mid' : 'near') + ':' + tile.key; grp.userData = { born: born, rise: rise, places: lod ? null : d.places };
      if (d.lo) grp.add(part(lod, tile, d.lo, false, born, rise));
      if (d.hi) grp.add(part(lod, tile, d.hi, true, born, rise));
      if (!grp.children.length) return null;
      reg[tile.key] = grp;
      if (ctx.sunDirty) ctx.sunDirty();
      ctx.requestFrame();
      return grp;
    }; }
    function leave(tile, obj) { if (nearTiles[tile.key] === obj) delete nearTiles[tile.key]; if (midTiles[tile.key] === obj) delete midTiles[tile.key]; }
    function drop(tile, obj) { leave(tile, obj); obj.children.forEach(function (m) { m.geometry.dispose(); }); }

    /* near: full detail to 2 km from the eye (the middle level, with the same hip roofs, carries on from 1.3 km, so the
       near triangles are spent only where they show). middle: tiles are chosen around a point between the eye and what it
       looks at (tiles.js center), so the ring that lies within the 10 km fade of the eye is loaded and nothing behind it */
    var R0 = low ? 1500 : 2300, HF = 18.5;
    function geom(v) { var p = v.pitch * Math.PI / 180; return { h: v.dist * Math.cos(p), eh: v.dist * Math.sin(p) }; }
    function midReach(v) { var fe = own.uFar.value.y, G = geom(v); if (G.h >= fe) return null;
      var dn = G.h * Math.tan(Math.max(0, v.pitch - HF) * Math.PI / 180), far = Math.sqrt(fe * fe - G.h * G.h);
      if (Math.sqrt(dn * dn + G.h * G.h) > own.uFar.value.x) return null;   // even the nearest ground in view is past the fade
      return { G: G, a: dn, b: far }; }
    var tmp = new T.Vector3();
    addLayer({ id: 'buildings-near', source: 'omt', zoom: 14, usesMask: true, maxTiles: low ? 3 : 7,
      center: function (v) { var G = geom(v), k = Math.max(0, G.eh - Math.min(G.eh, 1100)) / Math.max(G.eh, 1); return tmp.set(v.target.x + (v.eye.x - v.target.x) * k, 0, v.target.z + (v.eye.z - v.target.z) * k); },
      range: function (v) { var G = geom(v), dn = G.h * Math.tan(Math.max(0, v.pitch - HF) * Math.PI / 180); return Math.sqrt(dn * dn + G.h * G.h) < own.uNear.value.y ? R0 : -1; },
      worker: { script: W, fn: 'buildings' }, params: { lod: 0, split: !low, cells: !OFF, places: PLACES }, onTile: mesh(0), onRemove: drop,
      onHide: leave,   // kept tiles: a hidden near tile no longer fades the middle one out
      onShow: function (tile, obj) { nearTiles[tile.key] = obj; } });
    var cm = new T.Vector3();
    addLayer({ id: 'buildings-mid', source: 'omt', zoom: 14, usesMask: true, maxTiles: low ? 10 : 28,
      center: function (v) { var R = midReach(v); if (!R) return v.target; var ex = v.eye.x - v.target.x, ez = v.eye.z - v.target.z, l = Math.sqrt(ex * ex + ez * ez) || 1, m = (R.a + R.b) / 2;
        return cm.set(v.eye.x - ex / l * m, 0, v.eye.z - ez / l * m); },
      range: function (v) { var R = midReach(v); return R ? Math.min(low ? 5200 : 6000, (R.b - R.a) / 2 + 1200) : -1; },
      worker: { script: W, fn: 'buildings' }, params: { lod: 1, split: !low, cells: !OFF, places: PLACES }, onTile: mesh(1), onRemove: drop, onHide: leave, onShow: function (tile, obj) { midTiles[tile.key] = obj; } });
    api.layers = ['buildings-near', 'buildings-mid'];

    /* ---------- far form: from where the blocks settle into the ground (uFar) out to 45 km ----------
       Every building of a zoom-13 tile baked (buildings.worker.js, buildingsFar) into roof colour + cover and the ground
       its sunset shadow falls on, laid over the terrain as one blended grid per tile (one call). Roofs cross-fade with the
       blocks by distance from the eye exactly as the blocks sink. Shadows are drawn only where the engine draws none:
       never while the near shadow map is on (camera under about 2.3 km), never under the Guide's whole-Strip map while the
       blocks still stand in it, and tall buildings (which cast into the engine's mid map) only once their blocks are gone.
       A drawn shadow darkens the ground's colour so that, after the sun pass adds its light (LOOK.md 1), it ends as dark and
       as cool as a real shadow; a roof is drawn a little lighter than the block's roof because the sun pass shades it as
       ground, not roof. */
    if (ctx.query.get('far') === '0') return;
    var FARZ = +(ctx.query.get('farz') || 13), FEND = low ? new T.Vector2(26000, 34000) : new T.Vector2(36000, 45000);
    var smCam = new T.OrthographicCamera(-4300, 4300, 1150, -1150, 10, 12000); smCam.position.copy(sun).multiplyScalar(6000); smCam.up.set(0, 1, 0); smCam.lookAt(0, 0, 0); smCam.updateMatrixWorld(); smCam.updateProjectionMatrix();
    var SMX = new T.Matrix4().multiplyMatrices(smCam.projectionMatrix, smCam.matrixWorldInverse);
    var farOwn = { uEnd: { value: FEND }, uShK: { value: 0 }, uDK: { value: 1 }, uSM: { value: SMX }, uSunY: { value: sun.y },
      uM: { value: +(ctx.query.get('bfm') || 0.2) }, uTint: { value: new T.Vector3().fromArray((ctx.query.get('bft') || '0,0.006,0.016').split(',').map(Number)) },
      uRG: { value: +(ctx.query.get('bfg') || 1) }, uFin: { value: 1 }, uRoofT: { value: null }, uShT: { value: null }, uBand: { value: new T.Vector4(-2, -1, 1e9, 2e9) } };
    var FVERT = ['#include <fog_pars_vertex>', 'varying vec2 vUv;varying vec3 vWP;',
      'void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;', '#include <fog_vertex>', '}'].join('\n');
    var FFRAG = ['#include <fog_pars_fragment>',
      'uniform float uFin;uniform vec3 uCam;uniform vec2 uFar;uniform vec2 uEnd;uniform vec4 uBand;uniform float uShK;uniform float uDK;uniform mat4 uSM;uniform float uSunY;uniform float uM;uniform vec3 uTint;uniform float uRG;',
      'uniform float uWide;uniform float uDim;uniform sampler2D uRoofT;uniform sampler2D uShT;uniform sampler2D uShd;uniform vec4 uShdO;uniform float uShdK;',
      'varying vec2 vUv;varying vec3 vWP;', '__LIGHT__',
      'void main(){',
      ' float D=length(vWP-uCam);float k=1.-smoothstep(uFar.x,uFar.y,D);k=k*k*(3.-2.*k);float fe=smoothstep(uBand.x,uBand.y,D)*(1.-smoothstep(uBand.z,uBand.w,D));',
      ' vec4 R=texture2D(uRoofT,vUv);vec4 S=texture2D(uShT,vUv);float sLo=S.r,sAll=max(S.a,sLo);',
      // the Guide's whole-Strip shadow map already shades whatever block stands inside it
      ' vec4 q=uSM*vec4(vWP,1.);vec2 sq=q.xy*.5+.5;float ein=min(min(sq.x,1.-sq.x),min(sq.y,1.-sq.y));float inSM=smoothstep(0.,.03,ein);',
      ' float sh=(sLo*(1.-k*inSM)+(sAll-sLo)*(1.-k))*uShK*fe;float cov=R.a*(1.-k)*fe;',
      ' if(cov+sh<.002)discard;',
      ' vec2 p=vec2(vWP.x,-vWP.z);float rdg=0.;{vec2 su=(vWP.xz-uShdO.xy)*uShdO.z;if(uShdO.z>0.&&su.x>0.&&su.y>0.&&su.x<1.&&su.y<1.)rdg=uShdK*texture2D(uShd,su).r;}',
      ' sh*=1.-rdg;',
      // roof: the blocks\' flat-roof lighting lines (sky from above, a little lamp light, the overview dimming, the ridge shadow)
      ' vec3 alb=R.rgb/max(R.a,.004)*.5;vec3 lr=gLightB(p,3.);vec3 L=skyLight(vec3(0.,1.,0.))+mix(vec3(dot(lr,vec3(.3,.5,.2))),lr,.4)*.45;',
      ' vec3 c=alb*L*(1.-uDim*.55);c*=mix(1.,mix(.7,1.,smoothstep(.4,.8,gAO(p).b)),uWide);c*=1.-rdg;',
      // the sun pass will shade this pixel as ground (x .6,.7,.96 before its sun) where a block roof gets (1.05,1.02,.96)
      ' vec3 K=vec3(2.9,1.68,.84)*uSunY*exp(-1.2*min(D/(40000.*uDK),1.))*vec3(3.9,2.75,1.75);c*=(vec3(1.05,1.02,.96)+K)/(vec3(.6,.7,.96)+K)*uRG;',
      ' gl_FragColor=vec4(c,1.);',
      '#include <fog_fragment>',
      '#include <tonemapping_fragment>',
      ' float fF=0.;\n#ifdef FOG_EXP2\n fF=1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth);\n#endif',
      ' float m=mix(uM,1.,fF);vec3 tn=uTint*(1.-fF);',
      ' gl_FragColor=vec4(gl_FragColor.rgb*cov+tn*sh,cov+sh*(1.-m))*uFin;',   // a landing tile fades in (uFin), never a hard square
      '}'].join('\n');
    var fmat = null;
    function farMaterial() {
      if (fmat) return fmat; material();
      var U = {}; for (var kk in uniforms) U[kk] = uniforms[kk]; for (var kf in farOwn) U[kf] = farOwn[kf];
      fmat = new T.ShaderMaterial({ uniforms: U, vertexShader: FVERT, fragmentShader: FFRAG.replace('__LIGHT__', lightGLSL()), fog: true, transparent: true, depthWrite: false, side: T.FrontSide,
        blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, extensions: { derivatives: true } });
      fmat.name = 'buildings-far';
      return fmat;
    }
    var maxAniso = ctx.renderer.capabilities.getMaxAnisotropy ? Math.min(4, ctx.renderer.capabilities.getMaxAnisotropy()) : 1;
    function farTex(data, res, fmt) { var t = new T.DataTexture(data, res, res, fmt, T.UnsignedByteType); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter;
      t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = maxAniso; t.flipY = false; t.needsUpdate = true; if (window.VX && VX.freeTex) VX.freeTex(t); return t; }
    /* a far tile fades in over 0.6 s from its arrival (userData.born, in seconds; at once in picture mode) */
    function farBefore(rend, scene, cam, geom, m) { var u = this.userData, f = ctx.shot ? 1 : Math.max(0, Math.min(1, (now() - u.born) / 0.6)); if (f < 1) ctx.requestFrame();
      m.uniforms.uRoofT.value = u.roof; m.uniforms.uShT.value = u.shd; m.uniforms.uBand.value = u.band; m.uniforms.uFin.value = f * f * (3 - 2 * f); m.uniformsNeedUpdate = true; }
    var farStat = { tiles: 0, buildings: 0 };
    function farTile(tile, d) {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(d.position, 3)); g.setAttribute('uv', new T.BufferAttribute(d.uv, 2)); g.setIndex(new T.BufferAttribute(d.index, 1)); g.computeBoundingSphere();
      var m = new T.Mesh(g, farMaterial()); m.name = 'buildings-far:' + tile.key; m.matrixAutoUpdate = false; m.renderOrder = -2;
      m.userData = { roof: farTex(d.roof, d.res, T.RGBAFormat), shd: farTex(d.shd, d.res, T.LuminanceAlphaFormat), n: d.count, key: tile.key, born: farTiles[tile.key] ? farTiles[tile.key].userData.born : now() }; farTiles[tile.key] = m;   // built again: already standing
      if (ctx.query.get('bfdbg') === '1' && tile.z === 13) console.error('BFDBG ' + tile.key + ' buildings ' + d.count + ' carpet texels ' + d.carpN + ' minor roads ' + d.minor);
      if (d.stat && d.stat[0] > 500) console.error('FVSTAT ' + tile.key + ' res texels ' + d.stat[0] + ' roof ' + (d.stat[1] / d.stat[0]).toFixed(3) + ' shade ' + (d.stat[2] / d.stat[0]).toFixed(3) + ' col ' + [d.stat[3], d.stat[4], d.stat[5]].map(function (x) { return (x / d.stat[1]).toFixed(3); }).join(','));
      m.onBeforeRender = farBefore;
      /* the whole tile is one cell: not sent where its shader would leave every pixel out (outside its band; or all its blocks still
         stand and no drawn shadow is asked for) */
      if (VDM.drawCells) { g.computeBoundingBox(); var bb = g.boundingBox; VDM.drawCells(m, [0, d.index.length, 0, bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z], function (i, near, far) {
        var B = m.userData.band; return B && (near > B.w || far < B.x || (farOwn.uShK.value <= 0 && far < own.uFar.value.x)) ? 0 : 1; }); }
      farStat.tiles++; farStat.buildings += d.count;
      ctx.requestFrame();
      return m;
    }
    function farLeave(tile, m) { if (farTiles[tile.key] === m) delete farTiles[tile.key]; }
    function farDrop(tile, m) { farLeave(tile, m); m.geometry.dispose(); m.userData.roof.dispose(); m.userData.shd.dispose(); farStat.tiles--; farStat.buildings -= m.userData.n; }
    /* which ground the frame shows: from the nearest point in view to the far end (or the far edge of the view), as wide as
       the view is there; tiles nearest the middle of that first */
    var D2R = Math.PI / 180, fc = new T.Vector3();
    function farReach(v, fe) {
      var cam = ctx.camera, f = (cam.fov || 40) / 2, fh = Math.atan(Math.tan(f * D2R) * (cam.aspect || 1.6)), G = geom(v), h = Math.max(G.h, 1);
      if (h >= fe) return null;
      var bmax = Math.sqrt(fe * fe - h * h), a = h * Math.tan((v.pitch - f) * D2R), fa = (v.pitch + f) * D2R, b = fa < 88 * D2R ? Math.min(bmax, h * Math.tan(fa)) : bmax;
      if (a > bmax) return null;
      var hw = Math.sqrt(b * b + h * h) * Math.tan(fh) * 1.05;
      return { a: a, b: b, r: Math.sqrt((b - a) * (b - a) / 4 + hw * hw) + 1500 };
    }
    /* two bands: zoom 14 (every building) from the blocks out to B14, zoom 13 (the bigger buildings, plus the house-street
       tone on residential land) beyond it, cross-faded by distance from the eye */
    var B14 = low ? new T.Vector4(6000, 7500, 0, 0) : new T.Vector4(10500, 12500, 0, 0);
    var CARPET = { roof: +(ctx.query.get('bfcr') || 0.25), shade: +(ctx.query.get('bfcs') || 0.32), col: [.198, .122, .083], streets: ctx.query.get('bfstreets') !== '0' };
    function farLayer(id, zoom, band, fe, maxT, carpet) {
      addLayer({ id: id, source: 'omt', zoom: zoom, usesMask: true, maxTiles: maxT,
        center: function (v) { var R = farReach(v, fe); if (!R) return v.target; var ex = v.eye.x - v.target.x, ez = v.eye.z - v.target.z, l = Math.sqrt(ex * ex + ez * ez);
          if (l < 1) return fc.set(v.eye.x, 0, v.eye.z); var m = (R.a + R.b) / 2; return fc.set(v.eye.x - ex / l * m, 0, v.eye.z - ez / l * m); },
        range: function (v) { var R = farReach(v, fe); return R ? R.r : -1; },
        worker: { script: W, fn: 'buildingsFar' }, params: { places: PLACES, res: low ? 256 : 512, ss: 2, sun: [sun.x, sun.y, sun.z], lift: 1.5, grid: zoom > 13 ? 12 : 24, carpet: carpet, houseGrey: +(ctx.query.get('bfhg') || 0), measure: ctx.query.get('bfmeasure') === '1' },
        onTile: function (tile, d) { var m = farTile(tile, d); m.userData.band = band; return m; }, onRemove: farDrop, onHide: farLeave, onShow: function (tile, m) { farTiles[tile.key] = m; } });
      api.layers.push(id);
    }
    farLayer('buildings-far', 14, new T.Vector4(-2, -1, B14.x, B14.y), B14.y, low ? 8 : 20, null);
    farLayer('buildings-far13', 13, new T.Vector4(B14.x, B14.y, FEND.x, FEND.y), FEND.y, low ? 10 : 24, CARPET);
    api.far = farStat;
    /* the near shadow map is on while the camera is closer than about 2.3 km; the engine stretches its sun fade beyond 9 km */
    VDM.use({ id: 'buildings-far-frame', frame: function () {
      var cd = ctx.view.dist; farOwn.uShK.value = Math.min(1, Math.max(0, (cd - 2300) / 600)); farOwn.uDK.value = Math.max(1, cd / 9000);
    } });
    /* &hud=1: this layer's own numbers in the corner */
    if (ctx.query.get('hud') === '1') {
      var hd = document.createElement('div'); hd.style.cssText = 'position:fixed;left:10px;bottom:34px;color:#cfd8f0;font:11px/1.4 Menlo,monospace;z-index:50;white-space:pre;pointer-events:none;text-shadow:0 1px 2px #000';
      document.body.appendChild(hd);
      VDM.use({ id: 'buildings-hud', frame: function () {
        var fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(ctx.camera.projectionMatrix, ctx.camera.matrixWorldInverse)), sp = new T.Sphere(), out = [];
        ['buildings-near', 'buildings-mid', 'buildings-far', 'buildings-far13'].forEach(function (id) { var L = ctx.tiles.layer(id), c = 0, t = 0, n = 0; if (L) L.root.traverse(function (o) { if (o.isMesh && o.geometry.index) { n++;
          sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); var dn = o.userData.cellSeen != null ? o.userData.cellSeen : o.geometry.index.count; if (dn && fr.intersectsSphere(sp)) { c++; t += dn / 3; } } });
          out.push(id.replace('buildings-', '') + ' ' + c + ' calls ' + Math.round(t / 1000) + 'k tris (' + n + ' loaded)'); });
        hd.textContent = 'buildings\n' + out.join('\n') + '\nfar buildings ' + farStat.buildings;
      } });
    }
  } });
})();
