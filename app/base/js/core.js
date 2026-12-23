/* Core: shared helpers, renderer, camera, post-processing and per-mode renderer settings.
   Everything shared between files hangs off one global, window.VX. */
(function(){
'use strict';
var VX=window.VX=window.VX||{};VX.ok=false;VX.wide=0; // keep what earlier scripts registered (VX.wideScale from landmarks.js and resortkit.js) // VX.wide: 0..1 overview factor, set each frame by js/strip.js (smoothstep 1700..3400 m camera distance)
VX.REDUCED=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
VX.$=function(s){return document.querySelector(s)};
VX.clamp=function(v,a,b){return v<a?a:v>b?b:v};
VX.lerp=function(a,b,t){return a+(b-a)*t};
VX.ease=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
VX.smooth=function(a,b,x){var t=VX.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
VX.rng=function(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
VX.money=function(n){return '$'+Math.round(n).toLocaleString('en-US')};
VX.esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
VX.hash=function(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
VX.onResize=[];
/* phones and small touch screens get a lighter scene (fewer palms and trees, coarser far terrain, nearer LOD) and a lower pixel ratio */
VX.LITE=window.innerWidth<768||!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
/* VDM: PHONE MEMORY (app/PERFORMANCE.md "Phones", 2026-12-22). A phone closes a page that takes too much memory, so on phones and small
   touch screens only (never on a computer, whatever its level) what is not needed twice is let go. &phonecuts=0 turns it all off. */
VX.SAVE=VX.LITE&&!/[?&]phonecuts=0(&|$)/.test(location.search);
/* VDM: what each level changes while the page runs (the scene's build-time cuts of light come from VX.LITE). */
VX.TIERS={full:{dprMax:2,dprFloor:1.5,midSun:true,sunEvery:500,arrivalMs:5},balanced:{dprMax:1.5,dprFloor:1.25,midSun:false,sunEvery:1500,arrivalMs:4},light:{dprMax:1.25,dprFloor:1,midSun:false,sunEvery:2500,arrivalMs:3}};
/* VDM: phones run on light but keep the sharpness they had on balanced (up to 1.5): lowering it to 1.25 saves only about 20 MB of graphics memory; it still steps down to 1 when a phone is slow */
if(VX.SAVE)VX.TIERS.light.dprMax=1.5;
VX.tierSet=function(t){var o=VX.TIERS[t]||VX.TIERS.full;VX.TIER=t;VX.TIERO=o;if(!o.midSun)VX.noMidSun=true;else if(!/[?&]midsun=0/.test(location.search))VX.noMidSun=false;
  try{if(!VX.TEST)sessionStorage.setItem('vdm-tier',t)}catch(e){}if(VX.renderer&&VX.setDPR&&VX.mode==='strip')VX.setDPR(VX.stripDPR())};
VX.TEST=/^#shot/.test(location.hash)||/[?&]shot=1(&|$)/.test(location.search); // VDM: our picture mode (?shot=1) counts as a test shot too

if(!window.THREE){return}
var canvas=VX.canvas=VX.$('#gl'),renderer;
try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:!VX.SAVE/* VDM: phones: the screen itself only ever receives one flat picture (the final pass), already smoothed */,powerPreference:'high-performance',preserveDrawingBuffer:VX.TEST})}
catch(e){return}
if(!renderer.getContext()){return}
VX.ok=true;VX.renderer=renderer;
/* VDM: THE THREE LEVELS (app/PERFORMANCE.md). full / balanced / light, guessed here before the first frame from what the browser
   tells (memory, processors, screen, graphics name, phone or not), then measured by app/engine/core-guide.js, which may step down.
   &tier=full|balanced|light forces one; the level reached is remembered for the visit (sessionStorage 'vdm-tier').
   light turns on the Guide's phone scene (VX.LITE) on any screen. */
(function(){var q=/[?&]tier=(full|balanced|light)(&|$)/.exec(location.search),mem=navigator.deviceMemory||0,cores=navigator.hardwareConcurrency||0,why=[],gpu='',t;
  try{var gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');gpu=String(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)||'')}catch(e){}
  var phone=VX.LITE,px=window.screen?screen.width*screen.height*Math.pow(window.devicePixelRatio||1,2):0,ua=navigator.userAgent||'';
  var weakGPU=/SwiftShader|llvmpipe|Software|Mali-[GT]?[2-7]\d|Mali-4|Adreno.{0,8}[3-5]\d\d|PowerVR|Intel.{0,20}(HD Graphics( [2-6]\d\d)?$|HD Graphics [2-5]\d{3})|GMA|Mesa Intel.{0,12}(HD|UHD Graphics 6)/i.test(gpu),
    strongGPU=/Apple M\d|NVIDIA|GeForce|RTX|Radeon (RX|Pro)|Apple GPU/i.test(gpu);
  if(q){t=q[1];why.push('forced by the address')}
  else if(VX.SAVE){t='light';why.push('a phone or small touch screen')}
  else{var kept=null;try{kept=sessionStorage.getItem('vdm-tier')}catch(e){}
    if(/^(full|balanced|light)$/.test(kept||'')){t=kept;why.push('remembered for this visit')}
    else{
      if(weakGPU){t='light';why.push('graphics '+gpu)}
      else if((mem&&mem<=4)||(cores&&cores<=4)){t='light';why.push('memory '+(mem||'?')+' GB, '+(cores||'?')+' processors')}
      else if(/CrOS/.test(ua)){t=mem>=8&&cores>=8?'balanced':'light';why.push('a Chromebook')}
      else if(phone){t='balanced';why.push('a phone or small touch screen')}
      else if(strongGPU&&(!mem||mem>=8)&&(!cores||cores>=8)){t='full';why.push('graphics '+gpu)}
      else if((mem&&mem<8)||(cores&&cores<8)||/Intel/i.test(gpu)){t='balanced';why.push('memory '+(mem||'?')+' GB, '+(cores||'?')+' processors, graphics '+(gpu||'unknown'))}
      else{t='full';why.push('nothing says otherwise')}
      if(t==='full'&&px>9e6){t='balanced';why.push('a very large screen')}}}
  if(VX.TEST&&!q)t='full'; // pictures stay as they were
  VX.TIER=t;VX.TIER0=t;VX.tierWhy=why.join('; ');VX.gpuName=gpu;
  if(t==='light')VX.LITE=true;
  VX.tierSet(t)})();
/* VDM: phones: once the graphics card has a shape or a picture, the page's own copy of it is dead weight (it was several hundred MB).
   VX.freeGeo(geometry), VX.freeObj(object and all under it), VX.freeTex(data texture): let that copy go, now if it is already on
   the card, else as soon as it gets there. Only fixed data of 8 KB and more (small shapes are shared between tiles); anything marked as
   changing (DynamicDrawUsage) is left alone. All three do nothing when VX.SAVE is off. After this a lost graphics context
   cannot be refilled from the page: app/engine/core-guide.js reloads instead. */
var dropArr=function(a){if(a.array&&a.array.length)a.array=new a.array.constructor(0)};
if(VX.SAVE){var onUp=function(){if(this._cb)this._cb();this._up=true;if(this._free)dropArr(this)}; // three.js calls attribute.onUploadCallback() once the data is on the card; it sets an empty one on every attribute it makes, kept here as _cb
  Object.defineProperty(THREE.BufferAttribute.prototype,'onUploadCallback',{configurable:true,get:function(){return onUp},set:function(f){this._cb=f}})}
VX.freeGeo=function(g){if(!VX.SAVE||!g||!g.attributes)return;if(!g.boundingSphere&&g.attributes.position)g.computeBoundingSphere();
  Object.keys(g.attributes).map(function(k){return g.attributes[k]}).concat(g.index?[g.index]:[]).forEach(function(a){
    if(!a.isBufferAttribute||a.usage!==THREE.StaticDrawUsage||!a.array||a.array.byteLength<8192)return;a._free=true;if(a._up)dropArr(a)})};
VX.freeObj=function(o){if(VX.SAVE&&o&&o.traverse)o.traverse(function(x){if(x.geometry)VX.freeGeo(x.geometry)})};
VX.freeTex=function(t){if(!VX.SAVE||!t||!t.isDataTexture)return;t.onUpdate=function(){t.onUpdate=null;t.image={data:null,width:t.image.width,height:t.image.height}}};
/* one picture on the graphics card for one canvas: the Guide's materials each hold a copy of the same light map (three.js copies
   a texture when it copies a material's settings), and every copy was sent to the card again */
VX.shareTex=function(root){if(!VX.SAVE)return;var by=new Map();if(VX.ground)[VX.ground.lm,VX.ground.ao].forEach(function(t){if(t&&t.isTexture)by.set(t.image,[t])});root.traverse(function(o){(Array.isArray(o.material)?o.material:o.material?[o.material]:[]).forEach(function(m){if(!m.uniforms)return;
  Object.keys(m.uniforms).forEach(function(k){var u=m.uniforms[k],t=u&&u.value;if(!t||!t.isCanvasTexture||!t.image)return;var L=by.get(t.image);if(!L)by.set(t.image,L=[]);
    for(var i=0;i<L.length;i++){var s=L[i];if(s===t)return;if(s.wrapS===t.wrapS&&s.wrapT===t.wrapT&&s.minFilter===t.minFilter&&s.magFilter===t.magFilter&&s.anisotropy===t.anisotropy&&s.format===t.format&&s.type===t.type&&s.encoding===t.encoding&&s.flipY===t.flipY&&s.generateMipmaps===t.generateMipmaps){u.value=s;return}}
    L.push(t)})})})};
/* the Guide's painted pictures (sign atlas, window rows, light map, roofs) are finished when the scene is: once on the card, the
   page's canvas goes (4 bytes a pixel, about 45 MB in all). A canvas that two different textures still read stays */
VX.freeCanvases=function(root){if(!VX.SAVE)return;var by=new Map();function see(t){if(t&&t.isCanvasTexture&&t.image&&t.image.getContext){var S=by.get(t.image);if(!S)by.set(t.image,S=new Set());S.add(t)}}
  root.traverse(function(o){(Array.isArray(o.material)?o.material:o.material?[o.material]:[]).forEach(function(m){for(var k in m)if(m[k]&&m[k].isTexture)see(m[k]);[m.uniforms,m.userData&&m.userData.u].forEach(function(u){if(u)for(var k in u)if(u[k])see(u[k].value)})})});
  by.forEach(function(S,c){if(S.size!==1||c.width*c.height<65536)return;S.forEach(function(t){t.onUpdate=function(){t.onUpdate=null;t.image={width:c.width,height:c.height};c.width=c.height=1}})})};
renderer.setClearColor(0x05060a,1);
var camera=VX.camera=new THREE.PerspectiveCamera(34,1,10,90000);
VX.W=window.innerWidth;VX.H=window.innerHeight;VX.mode='strip';

/* ---------- haze ----------
   Fog in the strip scene leans warm and a touch brighter above the Strip itself (light scattered off its
   signs and streets), staying cool elsewhere. Every fogged material gets a world-position varying; the
   warm term reads two uniforms, fogWarm (colour, zero = off) and fogAxis (the Strip as a segment in map
   x,y), shared from VX.haze. Materials without them (built-ins, the venue scene) read zero and are unchanged. */
VX.haze={warm:new THREE.Vector3(0,0,0),axis:new THREE.Vector4(0,0,0,1)};
(function(){
  var C=THREE.ShaderChunk;
  C.fog_pars_vertex+='\n#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif\n';
  C.fog_vertex+='\n#ifdef USE_FOG\n{mat3 fR=mat3(viewMatrix);vec3 fv=mvPosition.xyz-viewMatrix[3].xyz;vFogW=vec3(dot(fR[0],fv),dot(fR[1],fv),dot(fR[2],fv));}\n#endif\n';
  C.fog_pars_fragment+='\n#ifdef USE_FOG\nvarying vec3 vFogW;uniform vec3 fogWarm;uniform vec4 fogAxis;\n'+
    'float fogWarmAmt(){vec2 p=vec2(vFogW.x,-vFogW.z),a=fogAxis.xy,b=fogAxis.zw,ab=b-a;float t=clamp(dot(p-a,ab)/max(dot(ab,ab),1.),0.,1.);float d=length(p-a-ab*t);'+
    'return exp(-d*d/1.6e6)*exp(-max(vFogW.y,0.)/520.);}\n#endif\n';
  C.fog_fragment=C.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',
    'float fogW=fogWarmAmt();gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor+fogWarm*fogW*1.6, fogFactor )+fogWarm*fogW*(1.0-exp(-fogDepth*fogDepth*3.5e-8));');
  THREE.UniformsLib.fog.fogWarm={value:new THREE.Vector3()};THREE.UniformsLib.fog.fogAxis={value:new THREE.Vector4(0,0,0,1)};
})();
var hazeSeen=new WeakSet();
function shareHaze(scene){scene.traverse(function(o){var m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(function(mm){
  if(hazeSeen.has(mm))return;hazeSeen.add(mm);var u=mm.uniforms;if(u&&u.fogWarm&&u.fogAxis){u.fogWarm.value=VX.haze.warm;u.fogAxis.value=VX.haze.axis}})})}

/* ---------- strip post pipeline ----------
   The scene renders with ACES Filmic tone mapping (exposure 1.0) into a linear, multisampled half-float
   target (r128 tone-maps into render targets and leaves them linear). Bloom is a dual-filter pyramid
   (13-tap downsample from a soft-knee luminance threshold of 0.78, tent upsample) so even a one-pixel lamp
   blooms into a round, stable glow. The final pass grades: a light vignette, restrained saturation,
   blacks lifted to a deep blue, very fine grain, sRGB encode and dither. */
var post=null;
var VSQ='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function makePost(){
  var gl2=renderer.capabilities.isWebGL2,type=THREE.HalfFloatType;
  if(!gl2&&!renderer.extensions.get('OES_texture_half_float'))type=THREE.UnsignedByteType;
  var rt;
  if(gl2&&THREE.WebGLMultisampleRenderTarget){rt=new THREE.WebGLMultisampleRenderTarget(4,4,{format:THREE.RGBAFormat,type:type});rt.samples=4;rt.depthTexture=new THREE.DepthTexture(4,4);rt.depthTexture.type=THREE.UnsignedIntType}
  else rt=new THREE.WebGLRenderTarget(4,4,{format:THREE.RGBAFormat,type:type});
  var NL=VX.LITE?5:6,opt={format:THREE.RGBAFormat,type:type,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false};
  var down=[],up=[];for(var i=0;i<NL;i++){down.push(new THREE.WebGLRenderTarget(4,4,opt));if(i<NL-1)up.push(new THREE.WebGLRenderTarget(4,4,opt))}
  var D13=['vec3 S(vec2 o){return texture2D(tSrc,vUv+o*texel).rgb;}',
    'vec3 d13(){vec3 A=S(vec2(-2.,-2.)),B=S(vec2(0.,-2.)),C=S(vec2(2.,-2.)),D=S(vec2(-1.,-1.)),E=S(vec2(1.,-1.)),F=S(vec2(-2.,0.)),G=S(vec2(0.,0.)),H=S(vec2(2.,0.)),I=S(vec2(-1.,1.)),J=S(vec2(1.,1.)),K=S(vec2(-2.,2.)),L=S(vec2(0.,2.)),M=S(vec2(2.,2.));',
    ' return (D+E+I+J)*.125+(A+B+G+F+B+C+H+G+F+G+L+K+G+H+M+L)*.03125;}'].join('\n');
  function mat(fs,u){return new THREE.ShaderMaterial({uniforms:u,vertexShader:VSQ,fragmentShader:fs,depthTest:false,depthWrite:false})}
  var pre=mat(['uniform sampler2D tSrc;uniform vec2 texel;uniform float thr;varying vec2 vUv;',
    // NaN / Inf / negative pixels from any material are dropped here: one bad pixel would otherwise grow into a hard-edged
    // screen-aligned square through the 13-tap pyramid (the boxes seen around the Strat pod and the Luxor beam)
    'vec3 fin3(vec3 c){bvec3 bad=bvec3(!(c.r>=0.&&c.r<6e4),!(c.g>=0.&&c.g<6e4),!(c.b>=0.&&c.b<6e4));if(any(bad))return vec3(0.);return min(c,vec3(48.));}',
    'vec3 S(vec2 o){vec3 c=fin3(texture2D(tSrc,vUv+o*texel).rgb);float l=dot(c,vec3(.2126,.7152,.0722));float k=.1;float s=clamp(l-thr+k,0.,2.*k);s=s*s/(4.*k);return c*max(s,l-thr)/max(l,1e-4)/(1.+.5*l);}',
    'void main(){vec3 c=(S(vec2(-1.,-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.,1.)))*.25;gl_FragColor=vec4(c,1.);}'].join('\n'),
    {tSrc:{value:null},texel:{value:new THREE.Vector2()},thr:{value:.78}});
  var dn=mat(['uniform sampler2D tSrc;uniform vec2 texel;varying vec2 vUv;',D13,'void main(){gl_FragColor=vec4(d13(),1.);}'].join('\n'),{tSrc:{value:null},texel:{value:new THREE.Vector2()}});
  var upm=mat(['uniform sampler2D tSrc;uniform sampler2D tBase;uniform vec2 texel;uniform float rad;varying vec2 vUv;',
    'vec3 S(vec2 o){return texture2D(tSrc,vUv+o*texel).rgb;}',
    'void main(){vec3 t=(S(vec2(-1.,-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.,1.))+2.*(S(vec2(0.,-1.))+S(vec2(0.,1.))+S(vec2(-1.,0.))+S(vec2(1.,0.)))+4.*S(vec2(0.)))/16.;',
    ' gl_FragColor=vec4(texture2D(tBase,vUv).rgb+t*rad,1.);}'].join('\n'),{tSrc:{value:null},tBase:{value:null},texel:{value:new THREE.Vector2()},rad:{value:.8}});
  var fin=mat([
      'uniform sampler2D tDiffuse;uniform sampler2D tBloom;uniform float strength;uniform float vig;uniform vec2 res;uniform float seed;uniform vec3 lift;uniform float sat;uniform float grain;varying vec2 vUv;',
      'vec3 srgb(vec3 c){return mix(pow(c,vec3(0.41666))*1.055-0.055,c*12.92,vec3(lessThanEqual(c,vec3(0.0031308))));}',
      'float h(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031+seed*.0137);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
      'void main(){vec3 c0=texture2D(tDiffuse,vUv).rgb;if(!(c0.r>=0.&&c0.g>=0.&&c0.b>=0.&&c0.r<6e4&&c0.g<6e4&&c0.b<6e4))c0=vec3(0.);',
      ' vec3 c=c0+texture2D(tBloom,vUv).rgb*strength;',
      ' vec2 q=vUv-.5;q.x*=res.x/res.y;float v=1.-vig*smoothstep(.3,1.05,length(q));',
      ' c=clamp(c*v,0.,1.);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);',
      ' c=srgb(c);c=mix(c,c*c*(3.-2.*c),.22);',   // a gentle film curve: deeper darks, cleaner lights
      ' c+=lift*(1.-c)*(1.-c);',   // blacks to deep blue, nothing else moves much
      ' float n=h(vUv*res)+h(vUv*res+17.31)-1.;c+=n*grain*(1.-.8*l);',
      ' c+=(h(vUv*res+5.)-.5)/255.;gl_FragColor=vec4(c,1.);}'
    ].join('\n'),{tDiffuse:{value:null},tBloom:{value:null},strength:{value:.8},vig:{value:.26},res:{value:new THREE.Vector2(1,1)},seed:{value:0},
      lift:{value:new THREE.Vector3(.005,.007,.012)},sat:{value:1.08},grain:{value:.012}});
  var quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fin);quad.frustumCulled=false;
  var qs=new THREE.Scene();qs.add(quad);var qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  /* ---------- last sun ----------
     Low evening sun from the west-north-west, added after the scene is drawn: every pixel's place and facing come from the
     depth buffer, so it works on every material. One shadow map of the whole Strip, drawn from the sun with the scene's own
     materials (redrawn only when the buildings change size with the zoom), and soft contact shading where things meet. */
  var lit=null;
  /* VDM: on the phone tier the sun pass takes 3 contact-shading samples (the Guide's phones: 5) and smooths its light over
     2 x 2 points instead of 4 x 4; VX.PHONE_SUN_FULL keeps the Guide's phone settings. Laptops are unchanged. */
  var PHONE_SUN=!!VX.LITE&&!VX.PHONE_SUN_FULL&&!/[?&]phonesun=full(&|$)/.test(location.search);
  if(rt.depthTexture){
    var SW=VX.LITE?2048:4096,SH=VX.LITE?768:1536,sm=new THREE.WebGLRenderTarget(SW,SH,{format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
    sm.depthTexture=new THREE.DepthTexture(SW,SH);sm.depthTexture.type=THREE.UnsignedIntType;
    var sc=new THREE.OrthographicCamera(-4300,4300,1150,-1150,10,12000),SD=VX.sunDir;
    sc.position.copy(SD).multiplyScalar(6000);sc.up.set(0,1,0);sc.lookAt(0,0,0);sc.updateMatrixWorld();sc.updateProjectionMatrix();sc.layers.enable(VX.SHADOW_LAYER);
    var SM=new THREE.Matrix4().multiplyMatrices(sc.projectionMatrix,sc.matrixWorldInverse);
    /* a second, sharper map close up: the same sun over a few hundred metres around what the camera looks at (about 0.1 to
       0.45 m a texel where the whole-Strip map has about 2 m), redrawn only when the view moves on to another place or
       distance, never while it only turns. The pixel falls back to the whole-Strip map outside it. */
    var NW=VX.LITE?1024:2048,NH=NW/2,sn=new THREE.WebGLRenderTarget(NW,NH,{format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
    sn.depthTexture=new THREE.DepthTexture(NW,NH);sn.depthTexture.type=THREE.UnsignedIntType;
    var nc=new THREE.OrthographicCamera(-1,1,1,-1,10,6000);nc.quaternion.copy(sc.quaternion);
    /* VDM: a third, coarser map that follows the view from about 1.5 to 10 km out: 6 km across, about 3 m a texel, only casters marked
       userData.castsFar (development models, tall streamed buildings). Off on phones (VX.LITE) unless VX.MID_SUN_LITE. */
    var MW=VX.LITE?1024:2048,MH=MW/2,smid=(VX.LITE&&!VX.MID_SUN_LITE)?null:new THREE.WebGLRenderTarget(MW,MH,{format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
    if(smid){smid.depthTexture=new THREE.DepthTexture(MW,MH);smid.depthTexture.type=THREE.UnsignedIntType}
    var mc=new THREE.OrthographicCamera(-1,1,1,-1,10,14000);mc.quaternion.copy(sc.quaternion);
    var aoT=new THREE.WebGLRenderTarget(4,4,{format:THREE.RGBAFormat,type:type,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false}),
      out=new THREE.WebGLRenderTarget(4,4,{format:THREE.RGBAFormat,type:type,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
    /* VDM: wp(): where a pixel's surface is, MEASURED FROM THE EYE (world axes), never from the map's origin: Mesquite and Laughlin lie
       about 120 km out, where a 32-bit number moves in steps of about 0.8 cm, and facings made from the differences of such numbers came
       out as a woven grain. uVP, uSM, uSM2 and uSN take positions from the eye too (sunlight()); add uEye for a true height */
    var POS='uniform sampler2D tDepth;uniform mat4 uInv;uniform vec2 res;vec3 wp(vec2 uv){vec4 q=uInv*vec4(vec3(uv,texture2D(tDepth,uv).r)*2.-1.,1.);return q.xyz/q.w;}';
    // light.r = sunlight that arrives (facing x shadow), light.g = contact shading, light.b = distance, light.a = two measures in
    // eight steps each, packed into 0..1 so it survives an 8-bit target: how upright the surface is (0 = ground or roof, 1 = wall)
    // and how much it is a roof (facing up and more than a few metres above the street, so a shaded roof is told from shaded ground)
    var lm=mat(['uniform float uDbg;uniform sampler2D tCol;uniform sampler2D tSunM;uniform mat4 uSM2;uniform vec2 mres;uniform float uMK;uniform float uDK;uniform sampler2D tSun;uniform mat4 uSM;uniform sampler2D tSunN;uniform mat4 uSN;uniform vec2 nres;uniform float uNK;uniform vec2 uNB;uniform vec3 uSun;uniform vec3 uEye;uniform mat4 uVP;uniform vec2 sres;varying vec2 vUv;',POS,
      'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}',
      'void main(){float z=texture2D(tDepth,vUv).r;if(z>=.999999){gl_FragColor=vec4(0.,1.,1.,0.);return;}',
      ' vec3 P=wp(vUv);vec2 e=1./res;vec3 r=wp(vUv+vec2(e.x,0.))-P,l=P-wp(vUv-vec2(e.x,0.)),u=wp(vUv+vec2(0.,e.y))-P,d=P-wp(vUv-vec2(0.,e.y));',
      ' vec3 dx=dot(r,r)<dot(l,l)?r:l,dy=dot(u,u)<dot(d,d)?u:d;vec3 N=normalize(cross(dx,dy)+1e-9);vec3 V=-P;float D=length(V);if(dot(N,V)<0.)N=-N;',
      ' if(uDbg>.5){gl_FragColor=vec4(P.y+uEye.y,N.x,N.y,N.z);return;}', // VDM debug (VX.sunDebug): world height and the rebuilt normal
      ' float nl=max(dot(N,uSun),0.),px=D*2./res.y*.36;',
      // shadow: 6 rotated taps, softer with distance from the camera so edges never crawl
      ' float n=ign(gl_FragCoord.xy)*6.2832,sh=0.;vec4 q=uSM*vec4(P+N*(2.2+px*1.5),1.);vec3 s=q.xyz*.5+.5;',
      ' if(nl>0.&&s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){for(int i=0;i<6;i++){float f=float(i);float a=n+f*2.4;vec2 o=vec2(cos(a),sin(a))*sqrt((f+.5)/6.)*1.7/sres;sh+=step(s.z-.00035,texture2D(tSun,s.xy+o).r);}sh/=6.;}else sh=1.;',
      // close up the sharper map takes over, faded in from its edges; its offsets are a fraction of the whole-Strip map's
      // VDM: the mid map (tall things only, about 6 km around the view): a pixel is in shadow if either map says so (min, never darker twice)
      ' if(uMK>0.&&nl>0.){vec4 q3=uSM2*vec4(P+N*(4.+px*1.5),1.);vec3 s3=q3.xyz*.5+.5;float e3=min(min(s3.x,1.-s3.x),min(s3.y,1.-s3.y));',
      '  if(e3>0.&&s3.z<1.){float sm=0.;for(int i=0;i<6;i++){float f=float(i);float a=n+f*2.4;vec2 o=vec2(cos(a),sin(a))*sqrt((f+.5)/6.)*1.7/mres;sm+=step(s3.z-.0003,texture2D(tSunM,s3.xy+o).r);}',
      '   sh=min(sh,mix(1.,sm/6.,uMK*smoothstep(0.,.06,e3)));}}',
      ' if(uNK>0.&&nl>0.){vec4 q2=uSN*vec4(P+N*(uNB.x+px*.7),1.);vec3 s2=q2.xyz*.5+.5;float e2=min(min(s2.x,1.-s2.x),min(s2.y,1.-s2.y));',
      '  if(e2>0.&&s2.z<1.){float sn=0.;for(int i=0;i<6;i++){float f=float(i);float a=n+f*2.4;vec2 o=vec2(cos(a),sin(a))*sqrt((f+.5)/6.)*1.6/nres;sn+=step(s2.z-uNB.y,texture2D(tSunN,s2.xy+o).r);}',
      '   sh=mix(sh,sn/6.,uNK*smoothstep(0.,.05,e2));}}',
      // contact shading: points around in the half space the surface faces; what hides them darkens it
      ' float ao=0.,R=clamp(D*.016,7.,60.);vec3 T=normalize(abs(N.y)<.9?cross(N,vec3(0.,1.,0.)):cross(N,vec3(1.,0.,0.))),B=cross(N,T);',
      ' for(int i=0;i<AOS;i++){float f=float(i);float a=n+f*2.4,h=(f+.5)/float(AOS),rr=sqrt(1.-h*h)*.98;vec3 o=(T*cos(a)+B*sin(a))*rr+N*(h+.06);vec3 S=P+o*R*(.2+.8*fract(h*5.3+n));',
      '  vec4 c=uVP*vec4(S,1.);vec2 uv=c.xy/c.w*.5+.5;if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)continue;vec3 H=wp(uv);float ds=length(S),dh=length(H);ao+=step(dh+R*.03,ds)*smoothstep(R*2.2,R*.6,ds-dh);}',
      // VDM: a surface drawn with alpha under .75 (real terrain marks itself 0.5) is ground, never a roof, however high it stands
      // VDM: alpha 0.75 to 0.9 marks a roof material (pitched, hipped, shells): any face of it tilted up by more than about 10 to 20
      // degrees is a roof whatever its slope or height, and is never a wall; walls of the same material stay walls
      ' float A=texture2D(tCol,vUv).a,mk=step(.75,A)*(1.-step(.9,A))*smoothstep(.15,.35,N.y);',
      ' float rf=max(smoothstep(.75,.95,N.y)*smoothstep(2.5,6.,P.y+uEye.y)*step(.75,A),mk);',
      ' gl_FragColor=vec4(nl*sh,1.-ao/float(AOS),min(D/(40000.*uDK),1.),(floor((1.-abs(N.y))*(1.-mk)*7.+.5)+8.*floor(rf*7.+.5))/63.);}'].join('\n').replace(/AOS/g,PHONE_SUN?'3':VX.LITE?'5':'8'),
      {uDbg:{value:0},tCol:{value:rt.texture},tSunM:{value:smid?smid.depthTexture:null},uSM2:{value:new THREE.Matrix4()},mres:{value:new THREE.Vector2(MW,MH)},uMK:{value:0},uDK:{value:1},tDepth:{value:rt.depthTexture},tSun:{value:sm.depthTexture},uInv:{value:new THREE.Matrix4()},uVP:{value:new THREE.Matrix4()},uSM:{value:new THREE.Matrix4()},tSunN:{value:sn.depthTexture},uSN:{value:new THREE.Matrix4()},nres:{value:new THREE.Vector2(NW,NH)},uNK:{value:0},uNB:{value:new THREE.Vector2(.3,.3/5990)},uSun:{value:SD},uEye:{value:new THREE.Vector3()},res:{value:new THREE.Vector2(4,4)},sres:{value:new THREE.Vector2(SW,SH)}});
    var cm=mat(['uniform sampler2D tSrc;uniform sampler2D tL;uniform vec2 res;uniform vec3 uSunC;uniform float uAO;uniform float uK;uniform vec3 uShade;uniform vec3 uShadeW;uniform vec3 uShadeR;uniform vec3 uSkyR;uniform vec3 uSkyW;varying vec2 vUv;',
      'void main(){vec3 c=texture2D(tSrc,vUv).rgb;vec4 m=texture2D(tL,vUv);float w=1.;vec2 L=m.rg;',
      // the grain of the taps is averaged over 4 x 4 pixels of the same surface (same distance)
      ' for(int i=0;i<SMN*SMN;i++){vec2 o=(vec2(mod(float(i),float(SMN)),floor(float(i)/float(SMN)))-float(SMN-1)*.5)/res;vec4 t=texture2D(tL,vUv+o);float k=step(abs(t.b-m.b),.0006+m.b*.012);L+=t.rg*k;w+=k;}L/=w;',
      ' if(m.b<1.){float l=dot(c,vec3(.2126,.7152,.0722));float ao=mix(1.,L.g*L.g,uAO*(1.-smoothstep(.3,.8,l)));',
      // what the surface would reflect, read from how it looks in sky light; lit signs and windows are left alone
      '  vec3 alb=min(c*vec3(3.9,2.75,1.75)+vec3(.016,.013,.01),vec3(.66,.6,.52));float keep=1.-smoothstep(.26,.72,l);vec3 sun=alb*uSunC*uK*L.r*keep*exp(-m.b*1.2);',
      // light from the sky on the shaded side: ground and roofs in shadow keep the deep cool shade (uShade), a wall the sun does
      // not reach still faces half the evening sky, so it keeps nearly its own light, a little cooler (uShadeW), and a faint sky
      // glow lifts its darkest parts (uSkyW), as in the photos, where shaded glass reads blue-grey, never black
      '  float q=floor(m.a*63.+.5),rf=floor(q/8.+.01)/7.,wl=smoothstep(.35,.85,mod(q,8.)/7.);c+=(uSkyW*wl+uSkyR*rf)*(1.-L.r)*(1.-smoothstep(.02,.24,l));',
      // a roof in shadow is open to the whole sky: lighter than shaded ground (uShadeR), so a shaded roof beside a lake or a
      // street reads as a roof, while every shadow on the ground stays as deep as before
      '  c*=mix(mix(mix(uShade,uShadeR,rf),uShadeW,wl),vec3(1.),smoothstep(.02,.24,l))*ao;c=1.-(1.-min(c,1.))*exp(-sun);}',
      ' gl_FragColor=vec4(c,1.);}'].join('\n').replace(/SMN/g,PHONE_SUN?'2':'4'),{tSrc:{value:rt.texture},tL:{value:aoT.texture},res:{value:new THREE.Vector2(4,4)},uSunC:{value:new THREE.Vector3(2.9,1.68,.84)},uAO:{value:.85},uK:{value:1},uShade:{value:new THREE.Vector3(.6,.7,.96)},uShadeW:{value:new THREE.Vector3(1,1.06,1.2)},uShadeR:{value:new THREE.Vector3(1.05,1.02,.96)},uSkyR:{value:new THREE.Vector3(.012,.012,.012)},uSkyW:{value:new THREE.Vector3(.008,.012,.022)}});
    lit={wSM:SM,wSM2:new THREE.Matrix4(),wSN:new THREE.Matrix4(),smid:smid,mc:mc,mid:null,sm:sm,sc:sc,sn:sn,nc:nc,near:null,aoT:aoT,out:out,lm:lm,cm:cm,at:-1}}
  return {lit:lit,rt:rt,down:down,up:up,pre:pre,dn:dn,upm:upm,fin:fin,quad:quad,qs:qs,qc:qc,strength:.8,radius:.4,threshold:.78};
}
/* VDM: something new that casts was added to the scene (a streamed tile): redraw both sun maps at the next quiet frame */
VX.sunDirty=function(){if(post&&post.lit){post.lit.at=-1;post.lit.near=null;post.lit.mid=null}};
VX.sunDirtyFar=function(){if(post&&post.lit)post.lit.mid=null}; // VDM: only the mid map (a far caster arrived)
/* VDM: measuring (debug only): what the scene drew at a pixel, the sun pass's light terms there, and the lit result.
   x, y in drawing-buffer pixels from the bottom left. scene = colour after ACES before the sun; light = (sun x shadow, contact
   shading, distance / 40 km / uDK, packed upright / roof); lit = after the sun pass; alb and sun recomputed as the pass does. */
VX.probe=function(x,y){if(!post||!post.lit)return null;var gl=renderer.getContext(),pr=renderer.properties,f=new Float32Array(4),out={};
  function rd(rt,k,sx,sy){var fb=pr.get(rt).__webglFramebuffer;if(!fb)return;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.readPixels(sx,sy,1,1,gl.RGBA,gl.FLOAT,f);out[k]=[].map.call(f,function(v){return +v.toFixed(4)})}
  var L=post.lit,lx=Math.round(x*L.aoT.width/post.rt.width),ly=Math.round(y*L.aoT.height/post.rt.height);
  rd(post.rt,'scene',x,y);rd(L.aoT,'light',lx,ly);rd(L.out,'lit',x,y);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  var c=out.scene;if(c){var A=[3.9,2.75,1.75],B=[.016,.013,.01],M=[.66,.6,.52],S=[2.9,1.68,.84],l=.2126*c[0]+.7152*c[1]+.0722*c[2],keep=1-VX.smooth(.26,.72,l),m=out.light||[0,1,0,0];
    out.lum=+l.toFixed(4);out.keep=+keep.toFixed(3);out.alb=c.slice(0,3).map(function(v,i){return +Math.min(v*A[i]+B[i],M[i]).toFixed(4)});
    out.sunTerm=out.alb.map(function(a,i){return +(a*S[i]*(VX.sunK==null?1:VX.sunK)*m[0]*keep*Math.exp(-m[2]*1.2)).toFixed(4)})}
  out.uMK=L.lm.uniforms.uMK.value;out.uNK=L.lm.uniforms.uNK.value;out.uDK=L.lm.uniforms.uDK.value;return out};
VX.bloomParams=function(strength,radius,threshold){if(!post)return;if(strength!=null)post.strength=strength;if(radius!=null)post.radius=radius;if(threshold!=null)post.threshold=threshold};
/* toward the sun: azimuth 300 (a June sunset), 14 degrees up */
VX.sunDir=new THREE.Vector3(-.84,.25,-.485).normalize();
/* only solid buildings cast a shadow: ground, sprites, glows and anything see-through stay out. A mesh made for the shadow alone
   (userData.casts, on layer VX.SHADOW_LAYER, which only the sun's camera sees: the trees' crowns, js/landscape.js) casts too */
VX.SHADOW_LAYER=4;
function casts(o){var m=Array.isArray(o.material)?o.material[0]:o.material,n=o.name||'';
  return !!o.isMesh&&!!o.userData.casts||!!o.isMesh&&m.depthWrite!==false&&!m.transparent&&(/^(context|resorts|decks)/.test(n)||!n&&!m.isShaderMaterial)}
var EYE={r:new THREE.Matrix4(),t:new THREE.Matrix4()};
function sunlight(scene,cam){
  var L=post.lit;if(!L||VX.noSun)return post.rt.texture;var w=VX.wide||0;
  var due=Math.abs(L.at-w)>(MV.on?.15:.04)||(!MV.on&&L.at!==w&&(w===0||w===1));
  if(L.at<0||due&&heavyOK()){L.at=w;casters(scene,L.sc,L.sm);MV.heavy=MV.frame}
  midShadow(scene,L);nearShadow(scene,cam,L,w);
  var u=L.lm.uniforms,e=u.uEye.value.setFromMatrixPosition(cam.matrixWorld);
  // VDM: everything the pass reads is measured from the eye (see wp): the view without its move, and the shadow maps' matrices with
  // the eye added here, in the page's own 64-bit numbers
  EYE.r.copy(cam.matrixWorldInverse).setPosition(0,0,0);u.uVP.value.multiplyMatrices(cam.projectionMatrix,EYE.r);u.uInv.value.copy(u.uVP.value).invert();
  EYE.t.makeTranslation(e.x,e.y,e.z);u.uSM.value.multiplyMatrices(L.wSM,EYE.t);u.uSM2.value.multiplyMatrices(L.wSM2,EYE.t);u.uSN.value.multiplyMatrices(L.wSN,EYE.t);
  u.uDK.value=Math.max(1,(VX.rig?VX.rig.dist:0)/(VX.HAZE_D0||9000)); // VDM: beyond the Guide's farthest view the sun fades over a longer distance
  L.cm.uniforms.uK.value=VX.sunK==null?1:VX.sunK;pass(L.lm,L.aoT);pass(L.cm,L.out);return L.out.texture}
/* draw the shadow casters alone from the sun into a map */
function casters(scene,c,target,far){var off=[];
  scene.traverse(function(o){if(o.visible&&(o.isMesh||o.isPoints||o.isLine||o.isSprite)&&!(casts(o)&&(!far||o.userData.castsFar))){o.visible=false;off.push(o)}});
  // same tone mapping as the main pass: another setting would make the browser compile every material a second time
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,c);renderer.toneMapping=THREE.NoToneMapping;off.forEach(function(o){o.visible=true})}
/* the sharper map close up: a box along the sun around the ground the camera looks at, its size from the camera's height in
   steps of 25 percent and its middle snapped to the map's texels, so a redraw never makes the shadows crawl */
var NV={d:new THREE.Vector3(),c:new THREE.Vector3(),r:new THREE.Vector3(),u:new THREE.Vector3()};
/* VDM: the mid map. Centred on the ground point the camera looks at, snapped to its own texels (no crawl while panning), redrawn
   only when the view moves on by more than a seventh of its width or a far caster arrives, never while the camera moves; in a
   picture (VX.PICTURE) every frame may redraw it, so the last frame has it. Fades in from 1.4 to 2 km, out from 9 to 11 km. */
var MV2={r:new THREE.Vector3(),u:new THREE.Vector3(),c:new THREE.Vector3()};
function midShadow(scene,L){
  var u=L.lm.uniforms;u.uMK.value=0;if(!L.smid||VX.noMidSun||!VX.rig)return;
  var d=VX.rig.dist,k=VX.smooth(1400,2000,d)*(1-VX.smooth(9000,11000,d));if(k<=0)return;
  var cx=VX.rig.tx,cz=VX.rig.tz,E=3000,m=L.mid;
  if(m&&Math.hypot(cx-m.x,cz-m.z)<E*.15||m&&MV.on||!heavyOK()){u.uMK.value=m?k:0;return}
  var mc=L.mc,Ey=E*.25+700;mc.left=-E;mc.right=E;mc.top=Ey;mc.bottom=-Ey;mc.updateProjectionMatrix();
  MV2.r.set(1,0,0).applyQuaternion(mc.quaternion);MV2.u.set(0,1,0).applyQuaternion(mc.quaternion);
  var C=MV2.c.set(cx,0,cz),tx=2*E/L.smid.width,ty=2*Ey/L.smid.height,lx=Math.round(C.dot(MV2.r)/tx)*tx,ly=Math.round((C.dot(MV2.u)+300)/ty)*ty,lz=C.dot(VX.sunDir);
  mc.position.copy(MV2.r).multiplyScalar(lx).addScaledVector(MV2.u,ly).addScaledVector(VX.sunDir,lz+6000);mc.updateMatrixWorld(true);
  if(VX.SHADOW_LAYER!=null)mc.layers.enable(VX.SHADOW_LAYER);
  var t0=performance.now();casters(scene,mc,L.smid,true);L.wSM2.multiplyMatrices(mc.projectionMatrix,mc.matrixWorldInverse);
  L.mid={x:cx,z:cz};u.uMK.value=k;MV.heavy=MV.frame;VX.midSun={x:Math.round(cx),y:Math.round(-cz),texel:+tx.toFixed(2),ms:+(performance.now()-t0).toFixed(2),draws:(VX.midSun?VX.midSun.draws:0)+1}}
function nearShadow(scene,cam,L,w){
  var u=L.lm.uniforms,k=1-VX.smooth(.12,.3,w);if(VX.noNearSun)k=0;u.uNK.value=0;if(k<=0){L.near=null;return}
  var p=cam.position,d=cam.getWorldDirection(NV.d),h=Math.max(p.y,2),hl=Math.hypot(d.x,d.z);
  var E=100*Math.pow(1.25,Math.round(Math.log(VX.clamp(h*1.1+70,100,450)/100)/Math.log(1.25)));
  var ahead=Math.min(d.y<-.02?h/-d.y*hl:1e9,E*1.1),cx=p.x+(hl>1e-3?d.x/hl*ahead:0),cz=p.z+(hl>1e-3?d.z/hl*ahead:0);
  var n=L.near,fits=n&&Math.abs(n.w-w)<=.04&&!(n.w!==w&&(w===0||w===1)); // drawn for buildings of this size
  if(fits&&n.E===E&&Math.hypot(cx-n.x,cz-n.z)<E*.2||MV.on||!heavyOK()){u.uNK.value=fits?k:0;return}
  var nc=L.nc,Ey=E*.25+100;nc.left=-E;nc.right=E;nc.top=Ey;nc.bottom=-Ey;nc.updateProjectionMatrix();
  NV.r.set(1,0,0).applyQuaternion(nc.quaternion);NV.u.set(0,1,0).applyQuaternion(nc.quaternion);
  var C=NV.c.set(cx,0,cz),tx=2*E/L.sn.width,ty=2*Ey/L.sn.height,lx=Math.round(C.dot(NV.r)/tx)*tx,ly=Math.round((C.dot(NV.u)+80)/ty)*ty,lz=C.dot(VX.sunDir);
  nc.position.copy(NV.r).multiplyScalar(lx).addScaledVector(NV.u,ly).addScaledVector(VX.sunDir,lz+3000);nc.updateMatrixWorld(true);
  if(VX.SHADOW_LAYER!=null)nc.layers.enable(VX.SHADOW_LAYER);
  casters(scene,nc,L.sn);L.wSN.multiplyMatrices(nc.projectionMatrix,nc.matrixWorldInverse);
  L.near={x:cx,z:cz,E:E,w:w};u.uNK.value=k;MV.heavy=MV.frame;VX.nearSun={E:E,x:cx,y:-cz,texel:+tx.toFixed(3),draws:(VX.nearSun?VX.nearSun.draws:0)+1}}
function pass(m,target){post.quad.material=m;renderer.setRenderTarget(target);renderer.render(post.qs,post.qc)}
function bloom(src){
  var P=post,d=P.down,u=P.up,i;
  P.pre.uniforms.tSrc.value=src;P.pre.uniforms.texel.value.set(1/P.rt.width,1/P.rt.height);P.pre.uniforms.thr.value=P.threshold;pass(P.pre,d[0]);
  for(i=1;i<d.length;i++){P.dn.uniforms.tSrc.value=d[i-1].texture;P.dn.uniforms.texel.value.set(1/d[i-1].width,1/d[i-1].height);pass(P.dn,d[i])}
  // radius 0..1 spreads the glow: how much of each coarser level is carried up
  var rad=.32+P.radius*.75; // phase 4: tighter: each coarser level carries less, so a small core and a faint wide halo
  for(i=d.length-2;i>=0;i--){var lo=i===d.length-2?d[i+1]:u[i+1];P.upm.uniforms.tSrc.value=lo.texture;P.upm.uniforms.tBase.value=d[i].texture;P.upm.uniforms.texel.value.set(1/lo.width,1/lo.height);P.upm.uniforms.rad.value=rad;pass(P.upm,u[i])}
  return u[0].texture}
/* ---------- water mirror ----------
   The lakes lie flat at height 0. While one is in view (VX.mirror.need(cam), set by js/strip.js: 0 = off .. 1 = full), what stands
   above the water (objects on layer VX.MIRROR_LAYER: the sky, the resorts, the landmarks, trees and lights) is drawn a second time
   from the camera mirrored in the water plane, into a picture half the size of the screen with no ground in it. The lake's shader
   reads it (VX.mirror.tex) at each water point projected through the mirrored camera (VX.mirror.vp). Same tone mapping and
   encoding as the main pass, so no material is compiled twice; off when no lake is in view, so it costs nothing there. */
VX.MIRROR_LAYER=3;
VX.mirror={k:0,tex:null,vp:new THREE.Matrix4(),need:null,info:null,pts:null,scale:1};
var mir=null,_mt=new THREE.Vector3(),_mu=new THREE.Vector3(),_mP=new THREE.Matrix4(),_mR=new THREE.Matrix4(),_mv4=new THREE.Vector4();
function mirror(scene,cam){
  var M=VX.mirror,k=M.need&&!VX.noMirror?M.need(cam):0;M.k=k;if(!(k>0))return;
  if(!mir){var gl2=renderer.capabilities.isWebGL2;
    // 8 bits a channel is enough: the picture is already tone mapped, and the lake shows it dimmed and rippled
    mir={rt:new THREE.WebGLRenderTarget(4,4,{format:THREE.RGBAFormat,type:THREE.UnsignedByteType,minFilter:gl2?THREE.LinearMipmapLinearFilter:THREE.LinearFilter,
      magFilter:THREE.LinearFilter,generateMipmaps:gl2,depthBuffer:true,stencilBuffer:false}),cam:new THREE.PerspectiveCamera()};mir.cam.userData.lod0=true;M.tex=mir.rt.texture;M.rt=mir.rt}
  // half the screen's size in points, not device pixels: the water shows it blurred, so a sharp screen gains nothing from more
  var pr=Math.max(1,renderer.getPixelRatio()),w=Math.max(1,Math.round(post.rt.width/pr/2)),h=Math.max(1,Math.round(post.rt.height/pr/2));if(mir.rt.width!==w||mir.rt.height!==h)mir.rt.setSize(w,h);
  // the mirrored camera: position and view direction reflected in y = 0, up reflected too, so it stays a proper (unmirrored)
  // camera and faces keep their winding; the picture comes out turned over, which reading it through the same projection undoes
  var c=mir.cam;c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=cam.far;
  c.position.set(cam.position.x,-cam.position.y,cam.position.z);
  cam.getWorldDirection(_mt);_mt.y=-_mt.y;_mt.add(c.position);_mu.set(0,1,0).applyQuaternion(cam.quaternion);_mu.y=-_mu.y;
  c.up.copy(_mu);c.lookAt(_mt);c.updateMatrixWorld();
  // only the part of the view the lakes take (M.pts: their corners on the water, from js/strip.js; none = the whole view), and a
  // margin for the ripples: what lies outside it is culled, and the picture's pixels all go to the water
  var x0=-1,y0=-1,x1=1,y1=1;
  if(M.pts&&M.pts.length){_mP.multiplyMatrices(cam.projectionMatrix,c.matrixWorldInverse);x0=y0=1;x1=y1=-1;
    for(var i=0;i<M.pts.length;i++){_mv4.copy(M.pts[i]).applyMatrix4(_mP);var px=_mv4.x/_mv4.w,py=_mv4.y/_mv4.w;x0=Math.min(x0,px);y0=Math.min(y0,py);x1=Math.max(x1,px);y1=Math.max(y1,py)}
    var g=.08;x0=Math.max(-1,x0-g);y0=Math.max(-1,y0-g);x1=Math.min(1,x1+g);y1=Math.min(1,y1+g);if(!(x1-x0>.02&&y1-y0>.02)){x0=y0=-1;x1=y1=1}}
  var sx=2/(x1-x0),sy=2/(y1-y0);M.scale=Math.max(sx,sy);
  // and only as deep as a reflection can reach: a ray that meets the water at angle e climbs at e again, so it passes over the
  // tallest building near the Strip (about 300 m) once it is 300 / tan e beyond the water. The sky is drawn at any depth
  if(M.pts&&M.pts.length){var far=0,emin=1.57;for(i=0;i<M.pts.length;i++){var q=M.pts[i],dx=q.x-cam.position.x,dz=q.z-cam.position.z,hd=Math.hypot(dx,dz);
      far=Math.max(far,Math.hypot(hd,cam.position.y));emin=Math.min(emin,Math.atan2(Math.max(cam.position.y,1),hd))}
    c.far=Math.min(cam.far,far+Math.min(6000,300/Math.tan(Math.max(emin,.02)))*1.15)}
  c.updateProjectionMatrix();
  _mR.set(sx,0,0,-sx*(x0+x1)/2, 0,sy,0,-sy*(y0+y1)/2, 0,0,1,0, 0,0,0,1);
  c.projectionMatrix.premultiply(_mR);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  c.layers.set(VX.MIRROR_LAYER);
  // points (lamps, city lights) are sized in pixels: this picture has h / screen height as many, and shows the view sy times enlarged
  c.userData.ptZoom=sy;c.userData.ptK=h/post.rt.height*sy;if(M.before)M.before(c);
  renderer.setRenderTarget(mir.rt);renderer.clear();renderer.render(scene,c);if(M.after)M.after(c);
  var ri=renderer.info.render;M.info={calls:ri.calls,triangles:ri.triangles,points:ri.points,w:w,h:h,scale:+M.scale.toFixed(2),far:Math.round(c.far)};
  M.vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)}
VX.renderStrip=function(scene,cam,dt){
  if(motion(cam))return;
  if(!post){shareHaze(scene);renderer.setRenderTarget(null);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputEncoding=THREE.sRGBEncoding;renderer.render(scene,cam);return}
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.outputEncoding=THREE.LinearEncoding;
  shareHaze(scene);
  mirror(scene,cam);
  renderer.setRenderTarget(post.rt);renderer.clear();renderer.render(scene,cam);
  var ri=renderer.info.render;VX.sceneInfo={calls:ri.calls,triangles:ri.triangles,points:ri.points,lines:ri.lines};
  renderer.toneMapping=THREE.NoToneMapping;
  var src=sunlight(scene,cam),bt=bloom(src),F=post.fin.uniforms;
  F.tDiffuse.value=src;F.tBloom.value=bt;F.strength.value=post.strength*.42*(1-.45*(VX.wide||0)); // crisper overview: less bloom as the camera pulls back
  F.seed.value=VX.TEST||VX.REDUCED?0:(F.seed.value+1.37)%97;
  pass(post.fin,null);
};

/* Shaders first, all at once. Made one by one on first use, a computer that has never opened the site stands still for seconds.
   A stand-in renderer, whose drawing calls go nowhere, writes the text of every shader the scene and the finishing passes need; the
   browser then compiles them side by side in the background (KHR_parallel_shader_compile) while the sign plays, and the real
   renderer finds them done. Without that extension this step is left out: everything still works, only less smoothly. */
var waited=0,cold=false; // this computer had to make them now (not kept from an earlier visit)
var spare=[]; // kept until the real renderer has made its own, so the browser does not throw the work away
function* precompile(scene,cam,list){
  var gl=renderer.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile');if(!ext)return;
  var jobs=[],seen={},nop=function(){},real=/^get(Parameter|Extension|SupportedExtensions|ShaderPrecisionFormat|ContextAttributes)$/;
  var own={createShader:function(t){return {t:t}},shaderSource:function(s,src){s.src=src},attachShader:function(p,s){(p.s=p.s||[]).push(s)},bindAttribLocation:function(p,i,n){p.b=[i,n]},
    linkProgram:function(p){var key=p.s[0].src+p.s[1].src;if(seen[key])return;seen[key]=1;var q=gl.createProgram();
      p.s.forEach(function(s){var h=gl.createShader(s.t);gl.shaderSource(h,s.src);gl.compileShader(h);gl.attachShader(q,h);gl.deleteShader(h)});
      if(p.b)gl.bindAttribLocation(q,p.b[0],p.b[1]);gl.linkProgram(q);jobs.push(q)},
    getProgramParameter:function(p,k){return k===gl.LINK_STATUS?true:0},getShaderParameter:function(){return true},getProgramInfoLog:function(){return ''},getShaderInfoLog:function(){return ''},isContextLost:function(){return false}};
  var stand=new Proxy(gl,{get:function(t,k){if(own[k])return own[k];var v=t[k];if(typeof v!=='function')return v;if(real.test(k))return v.bind(t);return /^create/.test(k)?function(){return {}}:nop},set:function(){return true}});
  var R2=new THREE.WebGLRenderer({context:stand,canvas:{width:4,height:4,style:{},addEventListener:nop,removeEventListener:nop}});
  R2.debug.checkShaderErrors=false;R2.outputEncoding=THREE.LinearEncoding;
  try{
    R2.toneMapping=THREE.NoToneMapping;var qs=new THREE.Scene();finishers().forEach(function(m){qs.add(new THREE.Mesh(post.quad.geometry,m))});R2.compile(qs,post.qc);yield;
    R2.toneMapping=THREE.ACESFilmicToneMapping;
    var part=Object.create(scene),done=new Set();
    for(var i=0;i<list.length;i++){var o=list[i],ms=Array.isArray(o.material)?o.material:[o.material];if(ms.every(function(m){return done.has(m)}))continue;ms.forEach(function(m){done.add(m)});
      part.traverse=function(f){f(o)};R2.compile(part,cam);yield}
    for(var t0=performance.now(),end=t0+8000;performance.now()<end&&!jobs.every(function(q){return gl.getProgramParameter(q,ext.COMPLETION_STATUS_KHR)});)yield 'frame';
    cold=performance.now()-t0>150}
  finally{spare=jobs}}
/* wait for the graphics card without standing still: the first draw with a new shader can take it a while, and the next question to it would hold up the page */
function* settled(){var gl=renderer.getContext();if(!cold||!gl.fenceSync)return;var f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),t0=performance.now(),end=t0+1500;gl.flush();
  do yield 'wait';while(performance.now()<end&&gl.getSyncParameter(f,gl.SYNC_STATUS)!==gl.SIGNALED);gl.deleteSync(f);
  waited+=performance.now()-t0;if(waited>5000)cold=false} // five seconds of waiting in all at most, then straight on
function finishers(){var L=post.lit;return (L?[L.lm,L.cm]:[]).concat([post.pre,post.dn,post.upm,post.fin])}
/* Get everything ready to draw while the sign is still up, in small steps (a generator; js/app.js gives the browser a frame between
   them): each object is drawn once into a 4 x 4 target, which builds its shader and sends its shape to the graphics card, then the
   sun's shadow map is filled object by object, then the finishing passes. Afterwards the first real frame costs what any frame does. */
VX.warmUp=function*(scene,cam){
  if(!post||!post.rt.depthTexture||VX.mode!=='strip')return;
  var LAY=31,bit=1<<LAY,mini=new THREE.WebGLMultisampleRenderTarget(4,4,{format:post.rt.texture.format,type:post.rt.texture.type}),list=[],lights=[];
  mini.samples=post.rt.samples;mini.depthTexture=new THREE.DepthTexture(4,4);mini.depthTexture.type=THREE.UnsignedIntType;
  shareHaze(scene);
  scene.traverseVisible(function(o){if(o.isLight)lights.push(o);else if(o.isMesh||o.isPoints||o.isLine||o.isSprite)list.push(o)});
  yield* precompile(scene,cam,list);
  // one object at a time through a layer of its own: nothing is hidden or moved, so a real frame in between is never affected
  function draw(o,c,target,keep){var m=c.layers.mask,fc=o.frustumCulled,bg=scene.background,ac=renderer.autoClear,tm=renderer.toneMapping,oe=renderer.outputEncoding;
    o.layers.enable(LAY);lights.forEach(function(l){l.layers.enable(LAY)});c.layers.mask=bit;
    if(keep){scene.background=null;renderer.autoClear=false}else o.frustumCulled=false;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.outputEncoding=THREE.LinearEncoding;
    try{renderer.setRenderTarget(target);renderer.render(scene,c)}
    finally{o.layers.disable(LAY);lights.forEach(function(l){l.layers.disable(LAY)});c.layers.mask=m;o.frustumCulled=fc;scene.background=bg;renderer.autoClear=ac;renderer.toneMapping=tm;renderer.outputEncoding=oe;renderer.setRenderTarget(null)}}
  // the shader itself first, then (a step later) the shape and the draw
  var part=Object.create(scene),made=new Set();
  function shader(o){var tm=renderer.toneMapping,oe=renderer.outputEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputEncoding=THREE.LinearEncoding;
    part.traverse=function(f){f(o)};try{renderer.compile(part,cam)}finally{renderer.toneMapping=tm;renderer.outputEncoding=oe}}
  var n=list.length,L=post.lit,cast=L&&!VX.noSun?list.filter(casts):[],all=n+cast.length+4,k=0;
  try{
    for(var i=0;i<n;i++){if(VX.mode!=='strip')return;var known=renderer.info.programs.length;if(!made.has(list[i].material)){made.add(list[i].material);shader(list[i]);yield}draw(list[i],cam,mini,false);yield ++k/all;if(renderer.info.programs.length!==known)yield* settled()}
    if(cast.length){var w=VX.wide||0;renderer.setRenderTarget(L.sm);renderer.clear();renderer.setRenderTarget(null);
      for(i=0;i<cast.length;i++){if(VX.mode!=='strip')return;draw(cast[i],L.sc,L.sm,true);yield ++k/all}
      yield* settled();L.at=w}
    // the finishing passes, each once into a target of the same kind
    var small=new THREE.WebGLRenderTarget(4,4,{format:THREE.RGBAFormat,type:post.rt.texture.type,depthBuffer:false}),fs=finishers();
    for(i=0;i<fs.length;i++){pass(fs[i],fs[i]===post.fin?null:small);renderer.setRenderTarget(null);yield;yield* settled()}
    small.dispose()
  }finally{mini.depthTexture.dispose();mini.dispose();var gl=renderer.getContext();spare.forEach(function(q){gl.deleteProgram(q)});spare=[]}};

/* ---------- modes ----------
   strip: HDR pipeline above (ACES + sRGB at the end).
   venue: the seat-map code was written for linear output with no tone mapping, so it
   renders straight to the canvas with those settings. */
/* desktop may go to 2 when the window is small enough that the pixel count stays within ~5.6 MP; phones stay at 1.5 */
function stripDPR(){var d=window.devicePixelRatio||1,o=VX.TIERO||{dprMax:2};if(VX.LITE)return Math.min(d,1.5,o.dprMax);return Math.min(d,2,o.dprMax,Math.max(1.5,Math.sqrt(5.6e6/Math.max(1,window.innerWidth*window.innerHeight))))}
VX.stripDPR=stripDPR;
VX.setMode=function(m){
  VX.mode=m;document.body.classList.toggle('venue',m==='venue');document.body.classList.toggle('strip',m==='strip');
  if(m==='venue'){renderer.toneMapping=THREE.NoToneMapping;renderer.outputEncoding=THREE.LinearEncoding;renderer.toneMappingExposure=1}
  else VX.setDPR(stripDPR());
};
/* ---------- smooth motion (owner, 2026-12-17: "animation is incredibly low") ----------
   While the camera moves (a fly-in, a drag, a turn, a zoom: any change of the camera, whoever makes it) the map is drawn with at
   most about 2.4 million pixels, so the move keeps up with the screen; 0.25 s after it rests, full sharpness comes back. The
   costly redraws of the sun's shadow maps wait while it moves (the whole-Strip map only follows the buildings' growth in larger
   steps, the close map is not redrawn and is used only where it still fits) and then come one per frame, never in the same frame
   as a change of sharpness. Standing still, a picture that cannot be drawn within one refresh (more than a quarter of the
   frames late) is drawn every other refresh instead: a steady 30 a second for the fountains and the traffic, not a stutter
   between 60 and 30, at full sharpness; it tries every refresh again after 5 s, then after twice as long each time it fails.
   VX.moving says whether it counts as moving; VX.smooth0 = 1 turns all of it off. */
var MV={keep:false,kl:[],kp:0,kn:0,on:false,at:-1e9,m:new Float64Array(17),heavy:-9,frame:0,half:false,odd:false,iv:[],last:0,wait:5000,until:0,drawn:0};
function prMove(){return Math.max(1,Math.sqrt(2.4e6/Math.max(1,VX.W*VX.H)))} // VDM: never under one pixel a point (it was .75 on a very large window: soft and grainy while moving)
function heavyOK(){return !!VX.PICTURE||MV.frame-MV.heavy>=2} // VDM: in our pictures every drawn frame may do the heavy passes (both shadow maps in one frame), so the last frame always has them
/* the fly-in as the sign opens (js/app.js marks its move out:true) is the first thing anyone sees of the map: it keeps the full
   sharpness the map was made ready at behind the sign, so it is never soft and never sharpens with a jump when it lands; only if
   its frames run late (3 of the last 10 over 25 ms), or another fly takes over, does it take the lower sharpness of any other move */
function arrival(){var r=VX.rig;return !!(r&&r.tween&&r.tween.out)}
function other(){var r=VX.rig;return !!(r&&r.tween&&!r.tween.out)} // sent somewhere else while it flies (a click, a search)
function camChanged(cam){var e=cam.matrixWorld.elements,m=MV.m,tp=Math.max(1,Math.abs(e[13]))*3e-4,ch=Math.abs(cam.fov-m[16])>.01;
  for(var i=0;i<16&&!ch;i++)if(Math.abs(e[i]-m[i])>(i>=12?tp:2e-4))ch=true;
  if(ch){for(i=0;i<16;i++)m[i]=e[i];m[16]=cam.fov}return ch}
/* true when this frame is left out (the screen keeps the last picture) */
function motion(cam){
  var now=performance.now();MV.frame++;if(MV.frame===1){camChanged(cam);return false} // the first picture, behind the sign, is no move
  if(VX.TEST||VX.smooth0){if(MV.on){MV.on=false;dprApply()}VX.moving=false;return false}
  // behind the opening sign, once the first picture is made, the map waits: the sign hides it whole until its window opens
  var L=window.VXL_ON&&window.VXLoader;if(L&&L.covering&&L.covering()){camChanged(cam);return true}
  if(MV.on&&MV.keep){if(MV.kp&&++MV.kn>2){MV.kl.push(now-MV.kp>25);if(MV.kl.length>10)MV.kl.shift()}MV.kp=now} // every frame of it; its first two carry the opening itself
  if(camChanged(cam)){MV.at=now;MV.half=false;MV.iv.length=0;MV.last=0;
    if(!MV.on){MV.on=true;MV.keep=arrival();MV.kl=[];MV.kp=now;MV.kn=0;if(dprApply())MV.heavy=MV.frame}
    else if(MV.keep){var late=0;for(var j=0;j<MV.kl.length;j++)if(MV.kl[j])late++;
      if(late>=3||other()){MV.keep=false;if(dprApply())MV.heavy=MV.frame}}}
  else if(MV.on&&now-MV.at>250){MV.on=false;if(dprApply())MV.heavy=MV.frame}
  VX.moving=MV.on;if(MV.on||now-MV.at<1000||document.hidden){MV.last=0;return false}
  if(MV.half){if(now>MV.until){MV.half=false;MV.iv.length=0;MV.last=0}else{MV.odd=!MV.odd;if(MV.odd)return true;MV.drawn++;return false}}
  if(MV.last){var d=now-MV.last;if(d<250)MV.iv.push(d)}MV.last=now;MV.drawn++;
  if(MV.iv.length>=40){var late=0;for(var i=0;i<MV.iv.length;i++)if(MV.iv[i]>25)late++;
    if(late>MV.iv.length/4){MV.half=true;MV.until=now+MV.wait;MV.wait=Math.min(MV.wait*2,60000)}else MV.wait=5000;MV.iv.length=0}
  return false}
VX.motionState=function(){return {keep:MV.keep,moving:MV.on,half:MV.half,pr:renderer.getPixelRatio(),move:+prMove().toFixed(2),drawn:MV.drawn}};
/* ---------- adaptive resolution ----------
   Each mode asks for a pixel ratio (VX.setDPR); the device may get less, but only when it truly cannot keep up with the map
   standing still. app.js reports the time between frames (ms) and whether the camera moves. Only still frames are judged, from
   a second after any move, resize or change of sharpness, so the stalls of a page change or a fly-in never count. A frame over
   26.7 ms missed a refresh at 60 Hz (screens are at least 60 Hz; on faster screens 60 frames a second is still smooth). When more
   than half of 60 still frames miss, the cap steps down 2 -> 1.5 -> 1.25 -> 1. Every new view starts sharp: when a move ends and
   when the map changes size the cap goes back to full, and after a step down it tries full sharpness again 2 s later, waiting
   twice as long after each try that fails (at most 2 minutes).
   (Owner, 2026-12-17: "the map looks blurry when you click on it and it zooms in"; 2026-12-18: "it looks just kind of blurry on
   the right side when you're on that thing". Earlier rules needed frames under 12 ms to step back up, which a 60 Hz screen never
   gives, then learned the refresh interval from the shortest frames, which the bursts after a stall made too short; either left
   the map soft for tens of seconds or the rest of the visit.) Never in a hidden tab, not in the first 2 s, off in tests. */
var DPR_STEPS=[2,1.5,1.25,1],MISS=26.7,dprWant=1,dprCap=0,ad={f:[],t0:performance.now(),hid:0,quiet:0,next:0,wait:2000,tried:false,mv:false};
function dprApply(){var fl=Math.min(dprWant,(VX.TIERO&&VX.TIERO.dprFloor)||1),pr=Math.max(fl,Math.min(dprWant,DPR_STEPS[dprCap],MV.on&&!MV.keep?prMove():9)); /* VDM: the level's floor: sharpness never steps below it (a level step comes first) */if(Math.abs(renderer.getPixelRatio()-pr)>.001){renderer.setPixelRatio(pr);renderer.setSize(VX.W,VX.H,false);sizePost();ad.quiet=performance.now();ad.f.length=0;return true}renderer.setSize(VX.W,VX.H,false);return false}
VX.setDPR=function(want){dprWant=want;dprApply()};
document.addEventListener('visibilitychange',function(){ad.f.length=0;ad.hid=performance.now()});
VX.dprState=function(){return {pr:renderer.getPixelRatio(),cap:DPR_STEPS[dprCap],want:dprWant,wait:ad.wait}};
function dprFresh(){ad.tried=false;ad.wait=2000;if(dprCap>0){dprCap=0;dprApply()}} // a new view: start sharp, judge it again
VX.perfTick=function(ms,moving){
  if(VX.TEST||document.hidden)return;var now=performance.now();
  if(moving){ad.quiet=now;ad.f.length=0;ad.mv=true;return}
  if(ad.mv){ad.mv=false;dprFresh()}                                    // a move (a fly-in, a drag) has just ended
  if(now-ad.t0<2000||now-ad.hid<2000||now-ad.quiet<1000||ms>250)return; // start-up, back from a hidden tab, settling, or a stall
  ad.f.push(ms);if(ad.f.length<60)return;
  var miss=0;for(var i=0;i<ad.f.length;i++)if(ad.f[i]>MISS)miss++;var share=miss/ad.f.length;ad.f.length=0;
  var cur=renderer.getPixelRatio();
  if(share>.5){for(var k=dprCap+1;k<DPR_STEPS.length;k++)if(DPR_STEPS[k]<cur-.001){dprCap=k;if(ad.tried)ad.wait=Math.min(ad.wait*2,120000);ad.tried=false;ad.next=now+ad.wait;dprApply();return}return}
  if(share<.1){if(dprCap>0&&now>ad.next){dprCap=0;ad.tried=true;ad.next=now+ad.wait;dprApply()}else if(dprCap===0&&ad.tried){ad.tried=false;ad.wait=2000}}};
function sizePost(){
  if(!post)return;var pr=renderer.getPixelRatio(),w=Math.max(1,Math.round(VX.W*pr)),h=Math.max(1,Math.round(VX.H*pr));
  post.rt.setSize(w,h);post.fin.uniforms.res.value.set(w,h);
  if(post.lit){var k=Math.min(1,1/pr),lw0=Math.max(1,Math.round(w*k)),lh0=Math.max(1,Math.round(h*k)); // light and contact shading are worked out once per screen point, not per device pixel
    post.lit.aoT.setSize(lw0,lh0);post.lit.out.setSize(w,h);post.lit.lm.uniforms.res.value.set(lw0,lh0);post.lit.cm.uniforms.res.value.set(lw0,lh0)}
  for(var i=0;i<post.down.length;i++){var lw=Math.max(1,w>>(i+1)),lh=Math.max(1,h>>(i+1));post.down[i].setSize(lw,lh);if(post.up[i])post.up[i].setSize(lw,lh)}
}
VX.initPost=function(){try{post=makePost();VX.post=post}catch(e){console.warn('Bloom unavailable',e);post=null}sizePost();return !!post};
/* VX.host: the element the map is mounted in (VX.mount); null = the whole window */
VX.host=null;VX.ox=0;VX.oy=0;
function resize(){
  var hb=VX.host&&VX.host.getBoundingClientRect();VX.W=hb?Math.max(1,Math.round(hb.width)):window.innerWidth;VX.H=hb?Math.max(1,Math.round(hb.height)):window.innerHeight;
  if(VX.mode==='strip')dprWant=stripDPR();
  ad.quiet=performance.now();ad.f.length=0;dprCap=0;ad.tried=false;ad.wait=2000; // a new size (a page's map opening): start sharp, let it settle before judging the frames
  dprApply();camera.aspect=VX.W/VX.H;camera.updateProjectionMatrix();sizePost();
  VX.onResize.forEach(function(f){f(VX.W,VX.H)});
}
window.addEventListener('resize',resize);VX.resize=resize;
dprWant=stripDPR();renderer.setPixelRatio(dprWant);renderer.setSize(VX.W,VX.H,false);camera.aspect=VX.W/VX.H;camera.updateProjectionMatrix();

/* ---------- small shared texture helpers ---------- */
VX.canvasTex=function(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
VX.srgbColor=function(hex){var c=new THREE.Color(hex||'#ffffff');return c.convertSRGBToLinear()};
})();
