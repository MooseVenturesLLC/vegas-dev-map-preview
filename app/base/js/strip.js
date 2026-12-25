/* The Strip: builds the bird's-eye scene from data/strip.json (metres; X = east, Z = -north).
   Draw-call budget: ground, flat layers, roads, bridges, buildings (place + context),
   roof lines, street lights, traffic, signs, monorail, heroes. */
(function(){
'use strict';
var VX=window.VX;if(!VX||!VX.ok)return;
var V3=THREE.Vector3,PI=Math.PI,clamp=VX.clamp,lerp=VX.lerp,REDUCED=VX.REDUCED;

/* ---------------- small geometry helpers ---------------- */
function num(v,d){v=+v;return isFinite(v)?v:d}
function ringArea(r){var s=0;for(var i=0,n=r.length;i<n;i++){var a=r[i],b=r[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
function cleanRing(r){
  if(!r||r.length<3)return null;var out=[];
  for(var i=0;i<r.length;i++){var p=r[i];if(!p||!isFinite(p[0])||!isFinite(p[1]))continue;var q=out[out.length-1];if(q&&Math.abs(q[0]-p[0])<.05&&Math.abs(q[1]-p[1])<.05)continue;out.push([+p[0],+p[1]])}
  if(out.length>3){var f=out[0],l=out[out.length-1];if(Math.abs(f[0]-l[0])<.05&&Math.abs(f[1]-l[1])<.05)out.pop()}
  return out.length>=3?out:null}
function orient(r,ccw){var a=ringArea(r);if((a>0)!==ccw)r=r.slice().reverse();return r}
/* triangulate a polygon (outer + holes) in data space; returns flat [x,y, x,y, x,y, ...] with CCW triangles */
function tri(outer,holes){
  var c=outer.map(function(p){return new THREE.Vector2(p[0],p[1])});
  var hs=(holes||[]).map(function(h){return h.map(function(p){return new THREE.Vector2(p[0],p[1])})});
  var faces;try{faces=THREE.ShapeUtils.triangulateShape(c,hs)}catch(e){return[]}
  var all=c.concat.apply(c,hs),out=[];
  for(var i=0;i<faces.length;i++){var A=all[faces[i][0]],B=all[faces[i][1]],C=all[faces[i][2]];if(!A||!B||!C)continue;
    var cr=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);if(Math.abs(cr)<1e-6)continue;
    if(cr>0)out.push(A.x,A.y,B.x,B.y,C.x,C.y);else out.push(A.x,A.y,C.x,C.y,B.x,B.y)}
  return out}
function polyArea(outer,holes){var a=Math.abs(ringArea(outer));(holes||[]).forEach(function(h){a-=Math.abs(ringArea(h))});return a}
function centroid(r){var x=0,y=0;r.forEach(function(p){x+=p[0];y+=p[1]});return[x/r.length,y/r.length]}
function inRing(pt,r){var x=pt[0],y=pt[1],c=false;for(var i=0,j=r.length-1;i<r.length;j=i++){var a=r[i],b=r[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c}return c}
/* drop near-collinear vertices (closer than tol metres to the line through their neighbours); keeps 3+ */
function simplifyRing(r,tol){var o=r.slice(),changed=true;while(changed&&o.length>3){changed=false;for(var i=0;i<o.length&&o.length>3;i++){var a=o[(i+o.length-1)%o.length],b=o[i],c=o[(i+1)%o.length];
  var dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy);var d=l<1e-6?Math.hypot(b[0]-a[0],b[1]-a[1]):Math.abs((b[0]-a[0])*dy-(b[1]-a[1])*dx)/l;if(d<tol){o.splice(i,1);i--;changed=true}}}return o}
function plen(p){var L=0;for(var i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L}

/* growable typed arrays */
function Buf(n){this.a=new Float32Array(n||1024);this.n=0}
Buf.prototype.push=function(){for(var i=0;i<arguments.length;i++){if(this.n>=this.a.length){var b=new Float32Array(this.a.length*2);b.set(this.a);this.a=b}this.a[this.n++]=arguments[i]}};
Buf.prototype.arr=function(){return this.a.subarray(0,this.n)};
function geo(attrs){var g=new THREE.BufferGeometry();for(var k in attrs){var s=attrs[k];g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(s.b.arr()),s.n))}g.computeBoundingSphere();return g}

/* ribbon along a polyline (data space), miter joins clamped; emits per-vertex u (metres along) and v (metres across) */
function ribbon(p,w,y,cb){
  var n=p.length;if(n<2)return;var hw=w/2,L=0,prev=null;
  for(var i=0;i<n;i++){
    var a=p[Math.max(i-1,0)],b=p[i],c=p[Math.min(i+1,n-1)];
    var d1x=b[0]-a[0],d1y=b[1]-a[1],d2x=c[0]-b[0],d2y=c[1]-b[1],l1=Math.hypot(d1x,d1y)||1,l2=Math.hypot(d2x,d2y)||1;
    if(i===0){d1x=d2x;d1y=d2y;l1=l2}if(i===n-1){d2x=d1x;d2y=d1y;l2=l1}
    d1x/=l1;d1y/=l1;d2x/=l2;d2y/=l2;var tx=d1x+d2x,ty=d1y+d2y,tl=Math.hypot(tx,ty);if(tl<1e-4){tx=d2x;ty=d2y;tl=1}tx/=tl;ty/=tl;
    var nx=-ty,ny=tx,mi=1/Math.max(.35,nx*-d2y+ny*d2x);mi=Math.min(mi,2.5);
    if(i>0)L+=Math.hypot(b[0]-p[i-1][0],b[1]-p[i-1][1]);
    var yy=typeof y==='function'?y(i,L):y;
    var cur={lx:b[0]+nx*hw*mi,ly:b[1]+ny*hw*mi,rx:b[0]-nx*hw*mi,ry:b[1]-ny*hw*mi,u:L,y:yy};
    if(prev)cb(prev,cur,hw);prev=cur}}
/* asymmetric ribbon: wl metres to the left of travel, wr to the right */
function ribbon2(p,wl,wr,y,cb){
  var n=p.length;if(n<2)return;var L=0,prev=null;
  for(var i=0;i<n;i++){
    var a=p[Math.max(i-1,0)],b=p[i],c=p[Math.min(i+1,n-1)];
    var d1x=b[0]-a[0],d1y=b[1]-a[1],d2x=c[0]-b[0],d2y=c[1]-b[1],l1=Math.hypot(d1x,d1y)||1,l2=Math.hypot(d2x,d2y)||1;
    if(i===0){d1x=d2x;d1y=d2y;l1=l2}if(i===n-1){d2x=d1x;d2y=d1y;l2=l1}
    d1x/=l1;d1y/=l1;d2x/=l2;d2y/=l2;var tx=d1x+d2x,ty=d1y+d2y,tl=Math.hypot(tx,ty);if(tl<1e-4){tx=d2x;ty=d2y;tl=1}tx/=tl;ty/=tl;
    var nx=-ty,ny=tx,mi=1/Math.max(.35,nx*-d2y+ny*d2x);mi=Math.min(mi,2.5);
    if(i>0)L+=Math.hypot(b[0]-p[i-1][0],b[1]-p[i-1][1]);
    var yy=typeof y==='function'?y(i,L):y;
    var cur={lx:b[0]+nx*wl*mi,ly:b[1]+ny*wl*mi,rx:b[0]-nx*wr*mi,ry:b[1]-ny*wr*mi,u:L,y:yy};
    if(prev)cb(prev,cur);prev=cur}}
/* cumulative lengths and sampling along a polyline (extrapolates past the ends) */
function cumOf(p){var c=[0];for(var i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return c}
function segAt(cum,s){var lo=1,hi=cum.length-1;if(s<=cum[1])return 1;if(s>=cum[hi-1])return hi;while(lo<hi){var m=(lo+hi)>>1;if(cum[m]<s)lo=m+1;else hi=m}return lo}
function sampleAt(p,cum,s,o){var k=segAt(cum,s),a=p[k-1],b=p[k],l=(cum[k]-cum[k-1])||1,f=(s-cum[k-1])/l,dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;
  o=o||{};o.x=a[0]+(b[0]-a[0])*f;o.y=a[1]+(b[1]-a[1])*f;o.dx=dx;o.dy=dy;o.k=k;return o}
/* closest point on a polyline: {s, d, x, y, dx, dy} */
function closestOn(p,cum,x,y){var best=null;for(var i=1;i<p.length;i++){var ax=p[i-1][0],ay=p[i-1][1],dx=p[i][0]-ax,dy=p[i][1]-ay,l2=dx*dx+dy*dy||1,t=clamp(((x-ax)*dx+(y-ay)*dy)/l2,0,1),qx=ax+dx*t,qy=ay+dy*t,d=Math.hypot(x-qx,y-qy);
  if(!best||d<best.d){var l=Math.sqrt(l2);best={s:cum[i-1]+t*l,d:d,x:qx,y:qy,dx:dx/l,dy:dy/l}}}return best}

/* ---------------- shared fog-aware shader bits ---------------- */
var FOGU=function(u){return THREE.UniformsUtils.merge([THREE.UniformsLib.fog,u||{}])};
var GLSL_HASH='float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat ls(float a,float b,float x){return 1.-smoothstep(b,a,x);}\n';

/* ================================================================
   BUILD
   ================================================================ */
/* steps: the build as a generator that offers a pause between parts (js/app.js gives the browser a frame there); build: in one go.
   A yielded number is how far along it is, 0..1 of the build's time. */
VX.Strip={build:function(data){var it=build(data),r;do r=it.next();while(!r.done);return r.value},steps:build};
var GLSL_LM='uniform sampler2D uLM;uniform vec4 uLMBox;\nvec3 lmap(vec2 p){vec2 uv=(p-uLMBox.xy)/(uLMBox.zw-uLMBox.xy);vec2 e=min(uv,1.-uv)*(uLMBox.zw-uLMBox.xy);float fe=smoothstep(0.,100.,min(e.x,e.y));vec3 t=texture2D(uLM,clamp(uv,0.,1.)).rgb;return t*t*fe;}\n';
/* Ground lighting model (realism phase 2): every ground surface is albedo x (sky-glow ambient + light map) + true emitters.
   The light map stores sqrt(irradiance / LMS) so dark values keep precision in 8 bits. gAO().r is contact occlusion
   (blurred footprints scaled by height), .g is how built-up the neighbourhood is. */
var LMS=3.0,AMB=new THREE.Vector3(.32,.43,.7); // BLUE HOUR: the clear blue sky ~25 min after sunset lights an up-facing surface with this (linear irradiance)
/* BLUE HOUR shared sky light (VX.sky). World frame: +x east, +y up, -z north (map y = -z). Values are linear irradiance /
   radiance, the same units as VX.ground.amb, before ACES (exposure 1). skyLight(N): diffuse light from the sky dome for a
   world normal (blue hemisphere, dark ground bounce, stronger and a touch warmer from the west where the sun went down).
   skyRefl(R): what a mirror sees along world direction R (glass, water): zenith blue to a pale horizon, a thin warm band low
   in the west, the city glow and the bright Boulevard band just below the horizon. */
var SKY_ZEN=new THREE.Color(.018,.05,.2),SKY_HOR=new THREE.Color(.055,.085,.215),SKY_WARM=new THREE.Color(.34,.16,.06),SKY_DIR=new THREE.Vector3(-.94,.34,0).normalize();
var GLSL_SKY=['vec3 skyLight(vec3 N){float up=clamp(N.y*.5+.5,0.,1.);vec3 c=mix(vec3(.04,.045,.06),vec3(.32,.43,.7),up*up*(3.-2.*up));',
  ' float w=max(dot(N,vec3(-.94,.34,0.)),0.);float e=max(N.x,0.)*(1.-abs(N.y));return c*(1.-.18*e)+vec3(.11,.11,.14)*w;}',
  'vec3 skyRefl(vec3 R){float e=R.y;float west=clamp(-R.x*.5+.5,0.,1.);',
  ' vec3 c=mix(vec3(.11,.13,.22),vec3(.03,.06,.19),smoothstep(0.,.5,e));',
  ' c+=vec3(.34,.16,.06)*west*west*exp(-abs(e)*16.);',
  ' c=mix(c,vec3(.045,.045,.055),smoothstep(0.,-.15,e));',
  ' c+=vec3(1.,.78,.5)*.3*exp(-pow((e+.06)*14.,2.));return c;}',''].join('\n');
var GLSL_GROUND=['uniform sampler2D uLM;uniform sampler2D uAO;uniform vec4 uLMBox;uniform float uLMS;uniform vec3 uAmb;',
  'vec2 gUV(vec2 p){return (p-uLMBox.xy)/(uLMBox.zw-uLMBox.xy);}',
  'float gEdge(vec2 uv){vec2 e=min(uv,1.-uv)*(uLMBox.zw-uLMBox.xy);return smoothstep(0.,100.,min(e.x,e.y));}',
  'vec3 gLight(vec2 p){vec2 uv=gUV(p);vec2 cu=clamp(uv,0.,1.);float fe=gEdge(uv);vec3 t=texture2D(uLM,cu).rgb;vec3 m=texture2D(uLM,cu,6.).rgb;t=mix(m*.8,t,fe);return t*t*uLMS;}',
  'vec3 gLightB(vec2 p,float b){vec2 uv=gUV(p);vec2 cu=clamp(uv,0.,1.);float fe=gEdge(uv);vec3 t=texture2D(uLM,cu,b).rgb;vec3 m=texture2D(uLM,cu,max(b,6.)).rgb;t=mix(m*.8,t,fe);return t*t*uLMS;}',
  'vec4 gAO(vec2 p){return texture2D(uAO,clamp(gUV(p),0.,1.));}',
  // wayfinding: uCtxK (GROUND materials only; 0 = unset = full) dims city light away from the Strip core when zoomed out; gAO().b is that core
  'uniform float uCtxK;float gCtx(vec2 p){float k=uCtxK>0.?uCtxK:1.;return mix(k,1.,smoothstep(.06,.35,gAO(p).b));}',''].join('\n');
var GLSL_GROUND_PUB=GLSL_GROUND;GLSL_GROUND+=GLSL_SKY;
/* hashes and band-limited value noise: bn() fades to its mean before its cells get small enough to alias.
   ih() is an exact small-integer hash so JS can reproduce it (parked cars drawn flat and as 3D boxes agree). */
var GLSL_N=['float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
  'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}',
  'float bn(vec2 p,float s,float fw){return mix(vn(p/s),.5,smoothstep(.15,.5,fw/s));}',
  'float ih(vec2 c,float s){float x=mod(c.x*71.+c.y*233.+s*17.+5.,1021.);x=mod(x*x+c.x*3.+s,1021.);x=mod(x*37.+c.y*11.+7.,1021.);return x/1021.;}',
  'float ln(float d,float w,float fw){float we=max(w,fw);return (1.-smoothstep(we*.4,we,abs(d)))*w/we;}',
  'float rbox(vec2 f,vec2 b,float r){vec2 e=abs(f)-b+r;return length(max(e,0.))+min(max(e.x,e.y),0.)-r;}',''].join('\n');
var Z4=[0,0,0,0],PONDS=new WeakSet();
function cvs(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
// lamp kinds: pool radius (m), peak (0-255, sqrt-encoded), colour, head size (m), head gain
// phase 4: most of the valley is LED retrofit (warm white, 3000-4000 K); sc is the old high-pressure sodium colour a share of streets keep
var LK=[{r:16,pk:64,c:[1,.86,.68],sc:[1,.7,.42],hs:.7,hg:2.6},{r:20,pk:100,c:[1,.93,.82],sc:[1,.93,.82],hs:.9,hg:4.5},{r:10,pk:58,c:[1,.8,.56],sc:[1,.8,.56],hs:.6,hg:2.6},{r:34,pk:17,c:[1,.92,.8],sc:[1,.8,.58],hs:.8,hg:1.3},
  {r:60,pk:56,c:[1,.86,.7],sc:[1,.72,.44],hs:.8,hg:3.0},{r:13,pk:66,c:[1,.84,.64],sc:[1,.72,.46],hs:.55,hg:2.0},{r:19,pk:58,c:[1,.9,.76],sc:[1,.72,.44],hs:.8,hg:2.6},{r:14,pk:82,c:[1,.8,.58],sc:[1,.74,.46],hs:.5,hg:2.2},
  {r:12,pk:100,c:[1,.8,.52],sc:[1,.8,.52],hs:.7,hg:3.0},{r:8,pk:0,c:[1,1,1],sc:[1,1,1],hs:1.5,hg:3.2},{r:20,pk:110,c:[.95,.98,1],sc:[.95,.98,1],hs:.9,hg:4.0}];
/* which lamps are still sodium: whole neighbourhoods (400 m cells) and the freeway's older masts, not lamp by lamp */
function isSodium(l){if(l.k===1||l.k===2)return false;var h=ihJ(Math.floor(l.x/400)+50,Math.floor(l.y/400)+50,l.k===3?9:4);return h<(l.k===3?.2:l.k===4?.5:.32)}
function pmod(a,m){return ((a%m)+m)%m}
function ihJ(cx,cy,s){var x=pmod(cx*71+cy*233+s*17+5,1021);x=pmod(x*x+cx*3+s,1021);x=pmod(x*37+cy*11+7,1021);return x/1021}
/* parked-car paint, albedo (linear): white, silver, grey, black, dark blue, red, beige, dark green */
var CARCOL=[[.5,.5,.49],[.3,.31,.32],[.13,.135,.14],[.025,.025,.028],[.03,.05,.11],[.22,.03,.025],[.3,.26,.2],[.03,.06,.04]];
var CARP=[.24,.2,.17,.2,.07,.06,.04,.02];
function carColour(h){var a=0;for(var i=0;i<CARP.length;i++){a+=CARP[i];if(h<a)return i}return 0}


function* build(data){
  var S=new THREE.Scene(),R=VX.rng(1907);
  var out={scene:S,places:[],byId:{},pick:[],heroes:[],updaters:[],views:[],labelRoads:[],bbox:null,hover:null,focus:null};
  var pointMats=[],pointMatsRoad=null;out.pointMats=pointMats;
  var FOG=new THREE.Color(.03,.045,.085);S.fog=new THREE.FogExp2(FOG.getHex(),.000068);S.background=new THREE.Color(0x060914);

  /* ---- lights (contract reference rig, slightly cooler and dimmer for night) ---- */
  // BLUE HOUR: the scene lights match VX.sky (hemisphere = blue dome over a dark ground bounce, a soft brighter west)
  S.add(new THREE.HemisphereLight(new THREE.Color(.32,.43,.7),new THREE.Color(.04,.045,.06),1.));
  var dl=new THREE.DirectionalLight(new THREE.Color(.11,.11,.14),1.);dl.position.set(-.94,.34,0);S.add(dl);

  /* ---- bbox ---- */
  var bb=data.meta&&data.meta.bbox||[-2203,-4107,2203,4107];
  out.bbox={x0:bb[0],y0:bb[1],x1:bb[2],y1:bb[3]};

  /* ---- places ---- */
  var RBLD=(window.StripResorts&&window.StripResorts.builders)||{};var placeIdx={};
  var DATA_PLACE={};(data.places||[]).forEach(function(p,i){
    if(!p||!p.id)return;DATA_PLACE[p.id]=p;
    var pl={id:p.id,i:out.places.length,name:p.name||p.id,kind:p.kind||'resort',x:num(p.x,0),y:num(p.y,0),h:num(p.h,30),side:p.side||null,rank:num(p.rank,3),
      color:p.color||'#e9c88f',opened:p.opened,stat:p.stat,blurb:p.blurb,venue:p.venue||null,hero:p.hero||null,
      col:VX.srgbColor(p.color||'#e9c88f'),rings:[],min:[1e9,1e9],max:[-1e9,-1e9],top:0,pick:[],heroObj:null};
    placeIdx[p.id]=pl.i;out.places.push(pl);out.byId[p.id]=pl});
  function grow(pl,x,y,h){if(x<pl.min[0])pl.min[0]=x;if(y<pl.min[1])pl.min[1]=y;if(x>pl.max[0])pl.max[0]=x;if(y>pl.max[1])pl.max[1]=y;if(h>pl.top)pl.top=h}

  // warm the cold whites to match the night photos (cream Bellagio, warm-white Caesars)
  var WARM={'bellagio':'#ffd9a0','caesars-palace':'#f6e2c0','aria':'#cfe0ff','crystals':'#d8d0c4'};
  Object.keys(WARM).forEach(function(id){var pl=out.byId[id];if(pl)pl.col=VX.srgbColor(WARM[id])});
  yield;out.frontage=frontage(data,out);yield;
  // the light map's texture exists from the start (materials hold it); its pixels are drawn once roads, lots and lamps are known
  var LMAP=lightMapAlloc(out);out.lmap=LMAP;
  yield;var GMAP=groundMaps(data,out);yield;
  out.ground={lm:LMAP.tex,ao:GMAP.tex,box:LMAP.box,lms:LMS,amb:AMB,glsl:GLSL_GROUND_PUB};VX.ground=out.ground;
  VX.sky={zenith:SKY_ZEN,horizon:SKY_HOR,horizonWarm:SKY_WARM,warm:SKY_WARM,fill:AMB,dir:SKY_DIR,glsl:GLSL_SKY,fn:'skyRefl',uniforms:{}};
  // warm haze over the Strip: the boulevard's principal axis as a segment (core.js reads VX.haze)
  (function(){var P=[];(data.roads||[]).forEach(function(r){if(r&&r.p&&/las vegas (boulevard|blvd)/i.test(r.name||''))r.p.forEach(function(q){P.push(q)})});
    if(!VX.haze||P.length<2)return;var mx=0,my=0;P.forEach(function(q){mx+=q[0];my+=q[1]});mx/=P.length;my/=P.length;
    var a=0,b=0,c=0;P.forEach(function(q){var x=q[0]-mx,y=q[1]-my;a+=x*x;b+=x*y;c+=y*y});var th=.5*Math.atan2(2*b,a-c),ux=Math.cos(th),uy=Math.sin(th),lo=1e9,hi=-1e9;
    P.forEach(function(q){var t=(q[0]-mx)*ux+(q[1]-my)*uy;if(t<lo)lo=t;if(t>hi)hi=t});lo=Math.max(lo,-3600);hi=Math.min(hi,3600);
    VX.haze.axis.set(mx+ux*lo,my+uy*lo,mx+ux*hi,my+uy*hi);VX.haze.warm.set(.05,.031,.015)})();
  var LAMPS=[];out.lamps=LAMPS;
  var KIT=makeKit();
  var GB=groundBuf();

  var LS=null;
  if(window.StripLandscape&&typeof window.StripLandscape.build==='function'){try{LS=yield* window.StripLandscape.steps(data,{bbox:out.bbox,feather:150,lite:!!VX.LITE});if(LS&&LS.group){S.add(LS.group);out.updaters.push(function(t,dt){try{LS.update&&LS.update(t,dt,VX.camera)}catch(e){}})}else LS=null}catch(e){console.warn('Landscape failed, using the built-in valley.',e);LS=null}}
  out.landscape=!!LS;out.landscapeStats=LS&&LS.stats;
  if(!LS)buildSky(S);
  if(!LS)buildGround(S,out.bbox,false);
  GB.plane(out.bbox);sunFloor(S,out.bbox);

  /* ---- flat layers ---- */
  yield .3;var flat=flatLayers(S,data,out);yield;

  /* ---- roads ---- */
  yield* roads(S,data,out);yield .42;

  /* ---- buildings ---- */
  var B=yield* buildings(S,data,out,placeIdx,grow);yield .52;

  /* ---- the lakeside: stone rim and balustrade lamps ---- */
  lakeEdge(out,B.index);

  /* ---- light map pixels, then the single ground draw ---- */
  wallPacks(B.ctxList);yield;
  var CSPILL=ctxLights(B.ctxList,out.roadList||[]);yield;
  // towards the edge of the data box the lamps turn to the valley's older sodium, so the box does not read as a patch
  (function(){var bx=out.bbox;LAMPS.forEach(function(l){var dIn=Math.min(l.x-bx.x0,bx.x1-l.x,l.y-bx.y0,bx.y1-l.y),e=1-VX.smooth(0,1100,dIn);
    l.sod=isSodium(l)||(l.k!==1&&l.k!==2&&l.k!==9&&!l.col&&ihJ(Math.round(l.x),Math.round(l.y),13)<e*.9)})})();
  yield;lightMapFill(data,out,LMAP,LAMPS);yield;
  lightMapSpill(LMAP,out,CSPILL);yield;
  var gMat=GB.finish(S);yield;
  lampHeads(S,LAMPS);yield;
  lampPoles(S,LAMPS);yield;
  parkedCars(S,out);yield .68;


  /* ---- detailed resorts from StripResorts builders (their own files); our pick proxies stay ---- */
  var RK=window.ResortKit,extRes=[];if(RK){RK.poolReg=[];RK.spill=[];RK.lite=!!VX.LITE;if(RK.lod)RK.lod.scale=VX.LITE?.28:1}
  var buildExt=function(id){var pl=out.byId[id],fn=RBLD[id];if(!pl||typeof fn!=='function')return;
    try{var r=fn({place:Object.assign({},DATA_PLACE[id]),buildings:B.ext[id],data:data,special:data.special||{}});
      if(r&&r.group){r.group.traverse(function(o){o.userData.noPick=true});pl.ext=r;extRes.push(r);
        if(r.update)out.updaters.push(function(t,dt){try{r.update(t,dt)}catch(e){}})}}
    catch(e){console.warn('Resort builder '+id+' failed.',e)}};
  for(var extI=0,extIds=Object.keys(B.ext||{});extI<extIds.length;extI++){buildExt(extIds[extI]);yield .68+.2*extI/extIds.length}
  out.extResorts=Object.keys(B.ext||{}).filter(function(id){return out.byId[id]&&out.byId[id].ext});
  var extPl=out.extResorts.map(function(id){return out.byId[id]});

  /* pools: one rule. Every small water body in the data is drawn exactly once: by the builder that drew it (the kit
     keeps a registry of every pool ring any builder drew), else here, lifted onto the roof of the low building it sits
     in, with the kit's lit-water look. */
  var drawn=RK?RK.poolReg:[];
  /* the middle of a bent pool (the mean of its corners) can lie outside its own water, so such a pool was never recognised as
     drawn and was drawn a second time: a point that is surely inside is asked as well (2026-12-23) */
  var drawnIn=drawn.map(function(q){return insidePoint(q.ring)});
  var orphan=flat.pools.filter(function(P){var c=centroid(P.o),w=insidePoint(P.o);
    for(var i=0;i<drawn.length;i++){var q=drawn[i];if(inRing(c,q.ring)||inRing(q.c,P.o)||inRing(w,q.ring)||inRing(drawnIn[i],P.o))return false}
    return true});
  out.poolCheck={water:flat.pools.length,byBuilders:flat.pools.length-orphan.length,byScene:orphan.length,rings:drawn.length};
  if(RK&&orphan.length){try{var PR=RK.begin({place:{id:'scene-pools',name:'',color:'#3fe0d0',x:0,y:0},buildings:[],data:data,special:{}});
    liftPools(orphan,B.index).forEach(function(q){PR.pool(q.ring,q.y,{halo:.1,coping:.5})});
    var pr=PR.finish();extRes.push(pr);out.updaters.push(function(){pr.setDim(out.dim)})}catch(e){console.warn('Scene pools failed.',e)}}
  // all resort bodies in a handful of clustered draw calls (each still culled, LOD'd, hovered and dimmed on its own)
  yield .88;if(RK&&RK.merge&&extRes.length)S.add(RK.merge(extRes));yield .94;

  /* ---- monorail ---- */
  monorail(S,data);yield;

  /* ---- heroes ---- */
  yield* heroes(S,data,out);yield;
  /* the fountains from a distance: the jets widen to stay visible and overlap into a sheet, so ease their
     intensity and the lit lines on the water with distance; the tall shooters still read as separate plumes */
  out.heroes.forEach(function(h){if(h.id!=='bellagio-fountains')return;var jets=[],lines=[];
    h.obj.group.traverse(function(o){if(!o.material)return;var m=o.material;if(m.uniforms&&m.uniforms.uInt)jets.push({m:m,v:m.uniforms.uInt.value});else if(m.transparent&&m.opacity!=null)lines.push({m:m,v:m.opacity})});
    out.updaters.push(function(){var d=VX.rig?VX.rig.dist:3000,k=VX.smooth(350,2600,d);jets.forEach(function(j){j.m.uniforms.uInt.value=j.v*lerp(1,.9,k)});lines.forEach(function(l){l.m.opacity=l.v*lerp(1,.55,k)})})});

  /* ---- signs along the boulevard ---- */
  var SPILL=[];
  marquees(S,out);yield;
  // screens light the pavement around them: the scene's marquees and the resorts' own pylons, painted into the light map
  lightMapSpill(LMAP,out,SPILL.concat(RK&&RK.spill||[]));

  /* ---- pedestrian bridges, then all kit structure in three draw calls ---- */
  yield;pedBridges(out.nodes||[]);yield;
  KIT.finish(S);yield;out.kit=KIT.counts;
  waterMirror(S,out);

  /* finalise place bounds */
  out.places.forEach(function(pl){
    if(pl.min[0]>pl.max[0]){pl.min=[pl.x-60,pl.y-60];pl.max=[pl.x+60,pl.y+60]}
    pl.cx=(pl.min[0]+pl.max[0])/2;pl.cy=(pl.min[1]+pl.max[1])/2;pl.r=Math.max(40,Math.hypot(pl.max[0]-pl.min[0],pl.max[1]-pl.min[1])/2);
    if(!pl.top)pl.top=pl.h||30;pl.labelH=Math.max(pl.h||0,pl.top);
  });

  /* ---- hover / focus / guide state ----
     Wayfinding: the hovered or focused place, and any places the guide layer lights (VX.guideLight(ids, level 0..1)),
     stay full; everything else recedes to about 45% within ~150 ms. Lift is brightness only, never hue. */
  var mats=B.mats,HL={h:null,f:null,g:{},gl:0};
  function applyHL(){var h=HL.h,f=HL.f,gk=Object.keys(HL.g).length&&HL.gl>.01;
    mats.forEach(function(m){if(!m.userData.u)return;m.userData.u.uHover.value=h?h.i:-9;m.userData.u.uFocus.value=f?f.i:-9});
    out.places.forEach(function(pl){var on=(h===pl)||(f===pl)||(gk&&!!HL.g[pl.id]);if(pl._hov!==on){if(pl.heroObj&&pl.heroObj.setHover){try{pl.heroObj.setHover(on)}catch(e){}}if(pl.ext&&pl.ext.setHover){try{pl.ext.setHover(on)}catch(e){}}}pl._hov=on;
      if(on&&!pl.glow)pl.glow=placeGlow(S,pl);if(pl.glow){if(on&&!pl.glow.visible)pl.glow.userData.t=0;pl.glow.visible=on}});
    out.dimTarget=(h||f)?1:gk?HL.gl:0}
  out.setHighlight=function(hoverId,focusId){HL.h=hoverId&&out.byId[hoverId]||null;HL.f=focusId&&out.byId[focusId]||null;applyHL()};
  out.setGuide=function(ids,level){HL.g={};(ids||[]).forEach(function(id){if(out.byId[id])HL.g[id]=1});HL.gl=clamp(level==null?1:+level||0,0,1);applyHL();return true};
  VX.guideLight=function(ids,level){return out.setGuide(ids,level)};
  out.dim=0;out.dimTarget=0;
  // zoom hierarchy: city light (lamps, shopfronts, signs, off-Strip traffic) is a quarter strength at the opening distance and
  // returns smoothly by ~1,800 m; the warm haze over the Strip calms down the same way
  var ctxU=null,wideU=null,HZ=VX.haze?VX.haze.warm.clone():null,lux=null;
  out.zoomK=0;
  out.update=function(t,dt){
    // VX.wide (LEGIBLE OVERVIEW): 0..1 = smoothstep(1700, 3400, camera distance), set here before any other module updates
    // apparent size, not distance alone: a small frame (a phone hero, a map beside a list) counts as farther away. The distance is
    // scaled to what it would be on a 900 px tall, 40 degree view showing the same metres per pixel (MAP/UI, 15 Dec).
    var cdist=VX.rig?VX.rig.dist:(VX.camera?VX.camera.position.length():3000),fovK=VX.camera?Math.tan(VX.camera.fov*Math.PI/360)/Math.tan(20*Math.PI/180):1;
    // (only inside a page frame; full screen keeps the tuned distance curve)
    if(VX.host)cdist*=fovK*900/Math.max(240,VX.H||900);VX.wideDist=cdist;VX.wide=VX.TOPVIEW&&!VX.TOP_WIDE?0:VX.smooth(1700,3400,cdist);var WD=VX.wide; // VDM: top view: no growing of resorts and landmarks with distance (they changed size and moved while zooming)
    for(var wi=0;wi<(wideU||[]).length;wi++)wideU[wi].value=WD;
    out.dim+=(out.dimTarget-out.dim)*(1-Math.exp(-dt*20));gMat.forEach(function(m){m.uniforms.uDim.value=out.dim;m.uniforms.uTime.value=REDUCED?0:t;var M=VX.mirror;if(M){m.uniforms.uMirK.value=M.k;m.uniforms.uMir.value=M.tex;m.uniforms.uMirVP.value.copy(M.vp);m.uniforms.uMirS.value=M.scale||1}});
    var dist=cdist,kz=VX.smooth(1800,4200,dist),ck=dist>=1800?lerp(.45,.25,kz):lerp(1,.45,VX.smooth(700,1300,dist));ck*=lerp(1,.45,WD);out.zoomK=kz; // city light: about 45% at the close opening (1,300-1,800 m), a quarter at the overview, full only well inside
    if(!ctxU){ctxU=[];wideU=[];S.traverse(function(o){var m=o.material;(Array.isArray(m)?m:m?[m]:[]).forEach(function(mm){if(mm.uniforms&&mm.uniforms.uCtxK&&ctxU.indexOf(mm.uniforms.uCtxK)<0)ctxU.push(mm.uniforms.uCtxK);if(mm.uniforms&&mm.uniforms.uWide&&wideU.indexOf(mm.uniforms.uWide)<0)wideU.push(mm.uniforms.uWide)})})}
    for(var ci=0;ci<ctxU.length;ci++)ctxU[ci].value=ck;
    if(HZ)VX.haze.warm.copy(HZ).multiplyScalar(lerp(1,.4,kz)*lerp(1,.5,WD));
    // the Luxor sky beam: fainter far off so it does not slice across other resorts
    if(lux===null){lux=[];out.heroes.forEach(function(h){if(h.id!=='luxor')return;h.obj.group.traverse(function(o){var u=o.material&&o.material.uniforms;if(u&&u.uInt&&u.uLen)lux.push({u:u.uInt,v:u.uInt.value})})})}
    for(var li=0;li<lux.length;li++)lux[li].u.value=lux[li].v*lerp(1,.4,kz);
    // builder resorts recede with the rest of the scene unless they are the hovered, focused or guided place
    for(var ei=0;ei<extPl.length;ei++){var ep=extPl[ei],k=ep._hov?0:out.dim;if(ep.ext.setDim&&Math.abs((ep._dimK==null?-1:ep._dimK)-k)>.002){ep._dimK=k;try{ep.ext.setDim(k)}catch(e){}}}
    mats.forEach(function(m){if(m.userData.u){m.userData.u.uDim.value=out.dim;if(m.userData.u.uTime)m.userData.u.uTime.value=REDUCED?0:t}});
    out.places.forEach(function(pl){if(pl.glow&&pl.glow.visible){pl.glow.userData.t+=dt;pl.glow.children.forEach(function(c){c.material.opacity=c.userData.op*Math.min(1,pl.glow.userData.t*6)})}});
    if(LS&&LS.lod)LS.lod(VX.camera);
    for(var vi=0;vi<out.views.length;vi++)out.views[vi](VX.camera);
    if(!REDUCED)out.updaters.forEach(function(f){f(t,dt)});
  };
  return out;

  /* ================================================================ */
  function buildSky(S){
    // gradient dome: deep blue zenith to a faint warm band at the horizon (warmest to the west)
    var g=new THREE.SphereGeometry(60000,48,24);
    var m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
      vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec3 vD;void main(){float e=clamp(vD.y,0.,1.);float west=clamp(-vD.x*.6+.4,0.,1.);'+
        'vec3 zen=vec3(.004,.008,.04),mid=vec3(.012,.03,.11),hor=mix(vec3(.05,.05,.12),vec3(.34,.14,.07),west);'+
        'vec3 c=mix(hor,mid,smoothstep(.0,.08,e));c=mix(c,zen,smoothstep(.08,.5,e));if(vD.y<0.)c=vec3(.012,.016,.04);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n}'});
    var sky=new THREE.Mesh(g,m);sky.renderOrder=-100;sky.frustumCulled=false;S.add(sky);
    // mountain silhouettes: Spring Mountains west, lower ranges east, north, south
    var pos=[],idx=[],N=360,Rr=VX.rng(77),rad=34000;
    for(var i=0;i<=N;i++){var a=i/N*PI*2,dx=Math.cos(a),dz=Math.sin(a);
      var west=Math.max(0,-dx),hgt=350+1900*Math.pow(west,1.6)+500*Math.abs(Math.sin(a*5.3+1))+280*Math.abs(Math.sin(a*17.1))+160*Rr();
      if(i===N)hgt=pos[4];var r=rad*(1-.25*west);
      pos.push(dx*r,-40,dz*r,dx*r,hgt,dz*r);if(i<N){var q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}}
    var mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));mg.setIndex(idx);
    var mm=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:false,depthWrite:true,
      vertexShader:'varying float vY;void main(){vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying float vY;void main(){vec3 c=mix(vec3(.02,.025,.06),vec3(.008,.01,.026),smoothstep(0.,1400.,vY));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n}'});
    var mt=new THREE.Mesh(mg,mm);mt.renderOrder=-99;mt.frustumCulled=false;S.add(mt);
  }

  /* ---------------- ground + the valley's street grid beyond the data box ---------------- */
  function buildGround(S,box,inner){
    var g=inner?new THREE.PlaneGeometry(box.x1-box.x0+300,box.y1-box.y0+300,1,1):new THREE.PlaneGeometry(90000,90000,1,1);g.rotateX(-PI/2);if(inner)g.translate((box.x0+box.x1)/2,0,-(box.y0+box.y1)/2);
    var m=new THREE.ShaderMaterial({fog:true,depthWrite:false,extensions:{derivatives:true},defines:inner?{INNER:1}:{},blending:inner?THREE.CustomBlending:THREE.NormalBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      uniforms:FOGU({uBox:{value:new THREE.Vector4(box.x0,box.y0,box.x1,box.y1)}}),
      vertexShader:'#include <fog_pars_vertex>\nvarying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader:['#include <fog_pars_fragment>','uniform vec4 uBox;varying vec3 vW;',GLSL_HASH,
        // dot field: points at spacing s, radius r metres; energy kept roughly constant when sub-pixel
        'float dots(vec2 p,float s,float r,float fw,float keep,float seed){vec2 c=floor(p/s);vec2 f=(fract(p/s)-.5)*s;float k=step(1.-keep,h21(c+seed));',
        ' float re=max(r,fw*.9);return k*ls(re,re*.3,length(f))*(r*r)/(re*re);}',
        'float line(float d,float w,float fw){float we=max(w,fw);return ls(we,we*.4,abs(d))*w/we;}',
        'void main(){vec2 p=vec2(vW.x,-vW.z);',
        ' float dOut=max(max(uBox.x-p.x,p.x-uBox.z),max(uBox.y-p.y,p.y-uBox.w));float m=smoothstep(-420.,380.,dOut);',
        ' float fw=length(fwidth(p));',
        ' vec3 base=vec3(.011,.0115,.016);',
        // arterials every half mile (section-line grid), sodium lamps
        ' float ax=mod(p.x+402.,805.)-402.,ay=mod(p.y+402.,805.)-402.;',
        ' float art=max(line(ax,9.,fw),line(ay,9.,fw));',
        ' float lampA=max(line(ax,9.,fw)*dots(p,46.,5.,fw,1.,1.),line(ay,9.,fw)*dots(p+23.,46.,5.,fw,1.,2.));',
        // local streets on a 115 m grid, some blocks dark (empty lots, desert)
        ' vec2 blk=floor(p/805.);float lit=step(.18,h21(blk*1.7+3.));',
        ' float lx=mod(p.x+57.,115.)-57.,ly=mod(p.y+57.,115.)-57.;',
        ' float loc=max(line(lx,4.,fw),line(ly,4.,fw));',
        ' float lampL=max(line(lx,6.,fw)*dots(p+vec2(0.,17.),38.,3.2,fw,.8,3.),line(ly,6.,fw)*dots(p+vec2(17.,0.),38.,3.2,fw,.8,4.));',
        ' float house=dots(p+9.,23.,2.2,fw,.22,5.);',
        ' vec3 sod=vec3(1.,.5,.17),wht=vec3(1.,.85,.62);',
        ' vec3 e=sod*(art*.06+lampA*2.4)+mix(sod,wht,.35)*(loc*.01+lampL*1.8)*lit+mix(sod,wht,.6)*house*1.6*lit;',
        // soft sodium halo along streets (matches the baked light map inside the box)
        ' float far=clamp(fw/6.,0.,1.);',
        ' e+=sod*(exp(-min(abs(ax),abs(ay))/30.)*.07+exp(-min(abs(lx),abs(ly))/14.)*.02*lit)*(1.-.5*far)+sod*.004*lit*far;',
        // lots: buildings as slightly lighter dark blocks
        ' vec2 lc=floor((p+57.)/115.);vec2 lf=abs(mod(p+57.,115.)-57.5);float inb=step(lf.x,46.)*step(lf.y,46.);vec2 sub=floor(p/23.);',
        ' vec3 bt=mix(vec3(.010,.011,.015),vec3(.016,.015,.014),h21(sub+lc))*step(.3,h21(sub*1.3+lc))*inb*lit*(1.-.7*far);',
        ' vec3 c=base+(e+bt)*m;float al=1.;',
        '#ifdef INNER\n c=base+mix(sod,wht,.6)*house*1.1*lit;al=1.-smoothstep(0.,150.,dOut);\n#endif',
        ' gl_FragColor=vec4(c,al);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n}'].join('\n')});
    var mesh=new THREE.Mesh(g,m);mesh.renderOrder=-20;mesh.position.y=-.2;S.add(mesh);
  }

  /* VDM: where the sun pass finds the ground inside the box. The ground drawn here writes no depth, so the pass (js/core.js) read the
     surface under it instead: the far view's terrain, sunk 6.55 m inside the box (2.5 m, and 4 m more since the whole box counts as a model's
     site). Every shadow fell on that lower floor, about 25 m past the foot that cast it, and low buildings on open land seemed to hover
     (2026-12-23). This sheet draws no colour, only depth, just under the ground: after it (order -19), before everything that stands on
     it. The offset keeps it under the flat things from any distance. Named, so it casts no shadow itself. */
  function sunFloor(S,bx){
    var g=new THREE.PlaneGeometry(bx.x1-bx.x0,bx.y1-bx.y0,1,1);g.rotateX(-PI/2);g.translate((bx.x0+bx.x1)/2,0,-(bx.y0+bx.y1)/2);
    var m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4}));
    m.position.y=-.3;m.renderOrder=-19;m.name='sun-floor';m.userData.noPick=true;S.add(m);
  }

  /* ---------------- flat layers: paved, green, water ----------------
     All go into the merged ground buffer (one draw). Each vertex carries its kind and parameters. */
  function flatLayers(S,data,out){
    var pools=[];
    function polysOf(list,filter){var r=[];(list||[]).forEach(function(e){if(!e||!e.p||(filter&&!filter(e)))return;var o=cleanRing(e.p);if(!o)return;o=orient(o,true);
      var hs=(e.holes||[]).map(cleanRing).filter(Boolean).map(function(h){return orient(h,false)});r.push({o:o,h:hs,e:e})});return r}
    function layer(polys,L,K,G,H){polys.forEach(function(P,i){var t=tri(P.o,P.h),k=typeof K==='function'?K(P,i):K,g=typeof G==='function'?G(P,i):(G||Z4),h=typeof H==='function'?H(P,i):(H||Z4);
      for(var j=0;j<t.length;j+=2)GB.v(L,t[j],0,t[j+1],k,g,h)})}
    var paved=data.paved||[],busyAt=busyField(out);
    // parking lots: each carries its frame (long side = q axis, origin at the frame's min corner) so stall paint,
    // flat cars, 3D cars and the light-pole grid all line up with it
    var lots=polysOf(paved,function(e){return e.kind==='parking'}),poles=[],lotFr=[];
    lots.forEach(function(P,li){var o=P.o,best=0,ax=1,ay=0;for(var i=0;i<o.length;i++){var a=o[i],c=o[(i+1)%o.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>best){best=l;ax=(c[0]-a[0])/l;ay=(c[1]-a[1])/l}}
      var q0=1e9,q1=-1e9,r0=1e9,r1=-1e9;o.forEach(function(p){var q=p[0]*ax+p[1]*ay,r=-p[0]*ay+p[1]*ax;q0=Math.min(q0,q);q1=Math.max(q1,q);r0=Math.min(r0,r);r1=Math.max(r1,r)});
      var ox=q0*ax-r0*ay,oy=q0*ay+r0*ax,qL=q1-q0,rL=r1-r0,cc=centroid(o);
      var dens=clamp(busyAt(cc[0],cc[1]),.05,.92),seed=(li*37+11)%997;
      var fr={o:o,h:P.h,ax:ax,ay:ay,ox:ox,oy:oy,qL:qL,rL:rL,dens:dens,seed:seed};lotFr.push(fr);
      layer([P],'lot',[1,ax,ay,seed+dens*.999],[ox,oy,qL,rL]);
      // light poles stand on the islands where two rows of stalls meet nose to nose (band edges), on this lot's own
      // spacing, staggered row to row, with the odd pole missing or nudged: never a perfect grid
      var PR=VX.rng(seed*131+7),sq=30+PR()*14,every=PR()<.35?1:2,kind=3,lpk=.8+PR()*.35,ph=PR()*sq;
      for(var ri=1;ri*18.6<rL-3;ri+=every){var r=ri*18.6,st=((ri/every)%2)*sq*.5;
        for(var q=(ph+st)%sq+6;q<qL-4;q+=sq*(.88+PR()*.24)){if(PR()<.1)continue;var qj=q+(PR()-.5)*3;
          var x=ox+qj*ax-r*ay,y=oy+qj*ay+r*ax;if(inRing([x,y],o)&&!(P.h||[]).some(function(h){return inRing([x,y],h)}))poles.push([x,y,kind,lpk*(.9+PR()*.2)])}}});
    out.lotPoles=poles;out.lots=lotFr;
    poles.forEach(function(q){LAMPS.push({x:q[0],y:q[1],z:10,k:q[2]||3,dx:0,dy:0,pk:q[3]||1})});
    layer(polysOf(paved,function(e){return e.kind==='apron'}),'apron',[2,0,0,0]);
    var green=polysOf(data.green);
    layer(green.filter(function(P){return P.e.kind==='golf'}),'green',[3,0,0,0]);
    layer(green.filter(function(P){return P.e.kind!=='golf'}),'green',function(P){return [4,P.e.kind==='park'?1:0,0,0]});
    var water=polysOf(data.water),lakes=[];
    // small water inside a golf course or park is a pond (dark, reflective), not a lit swimming pool
    var golfR=green.map(function(P){return P.o});
    water.forEach(function(P){var a=polyArea(P.o,P.h);P.area=a;var nm=(P.e.name||'').toLowerCase(),c=centroid(P.o);
      var pond=!/pool/.test(nm)&&golfR.some(function(o){return inRing(c,o)});if(pond)PONDS.add(P.e);
      if((a<4000||/pool/.test(nm))&&!pond)pools.push(P);else lakes.push(P)});
    layer(lakes,'lake',[5,0,0,0]);
    out.lakePolys=lakes;out.lakeBoxes=lakes.map(function(P){var b=[1e9,1e9,-1e9,-1e9];P.o.forEach(function(q){b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]);b[2]=Math.max(b[2],q[0]);b[3]=Math.max(b[3],q[1])});return b});
    // runways and taxiways: ribbons with markings and edge lights
    var lights=new Buf(4096);
    paved.forEach(function(e){if(!e||!e.p||(e.kind!=='runway'&&e.kind!=='taxiway'))return;var w=num(e.w,e.kind==='runway'?45:23),isR=e.kind==='runway'?1:0,p=e.p;
      ribbon(p,w,0,function(a,c,hw){
        GB.v('runway',a.lx,0,a.ly,[6,a.u,hw,isR]);GB.v('runway',a.rx,0,a.ry,[6,a.u,-hw,isR]);GB.v('runway',c.lx,0,c.ly,[6,c.u,hw,isR]);
        GB.v('runway',a.rx,0,a.ry,[6,a.u,-hw,isR]);GB.v('runway',c.rx,0,c.ry,[6,c.u,-hw,isR]);GB.v('runway',c.lx,0,c.ly,[6,c.u,hw,isR])});
      var sp=isR?60:40,acc=0;for(var i=1;i<p.length;i++){var ax=p[i-1][0],ay=p[i-1][1],dx=p[i][0]-ax,dy=p[i][1]-ay,l=Math.hypot(dx,dy);if(l<1)continue;var nx=-dy/l,ny=dx/l;
        for(var s=(sp-acc)%sp;s<l;s+=sp){var x=ax+dx*s/l,y=ay+dy*s/l;lights.push(x+nx*(w/2+1),1,-(y+ny*(w/2+1)),isR?1:0, x-nx*(w/2+1),1,-(y-ny*(w/2+1)),isR?1:0)}acc=(acc+l)%sp}});
    // the landscape draws the airfield's runway and taxiway lights (same data, inside and outside the box): only draw ours without it
    if(lights.n&&!out.landscape){var a2=lights.arr(),n2=a2.length/4,pp=new Float32Array(n2*3),cc=new Float32Array(n2*3);
      for(var j=0;j<n2;j++){pp[j*3]=a2[j*4];pp[j*3+1]=a2[j*4+1];pp[j*3+2]=a2[j*4+2];var r=a2[j*4+3]>.5;cc[j*3]=r?1:.15;cc[j*3+1]=r?.9:.35;cc[j*3+2]=r?.75:1}
      S.add(pointCloud(pp,cc,2.2,1.6,3.0))}
    return {pools:pools};
  }
  /* how busy a lot is: full near the resorts, arenas and the convention centre, thinning out with distance */
  function busyField(out){var hubs=out.places.filter(function(p){return /resort|arena|stadium|convention|mall/.test(p.kind)});
    return function(x,y){var b=.26;hubs.forEach(function(p){var d=Math.hypot(p.x-x,p.y-y),w=p.kind==='resort'?.66:.62;b=Math.max(b,.26+w*Math.exp(-d/750))});return b}}

  /* ---------------- point lights (street lamps, runway lights, cars) ----------------
     size in metres, with a minimum on-screen size in px so the city reads as points from far away */
  function pointCloud(pos,col,sizeM,minPx,gain,dynamic){
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    var m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,
      uniforms:FOGU({uSize:{value:sizeM},uMin:{value:minPx},uGain:{value:gain||1},uScale:{value:500},uDPR:{value:1}}),
      vertexShader:['#include <fog_pars_vertex>','attribute vec3 color;uniform float uSize;uniform float uMin;uniform float uScale;uniform float uDPR;uniform float uGain;varying vec3 vC;varying float vK;',
        'void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;',
        ' float px=uSize*uScale/-mvPosition.z;float ps=max(px,uMin*uDPR);gl_PointSize=ps;vK=uGain*clamp(px*px/(ps*ps),.0,1.)*1.+uGain*.55*(1.-clamp(px/ps,0.,1.));vC=color;',
        '#include <fog_vertex>\n}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','varying vec3 vC;varying float vK;','float ls(float a,float b,float x){return 1.-smoothstep(b,a,x);}',
        'void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;float a=ls(1.,.0,d);a*=a;gl_FragColor=vec4(vC*vK*a,1.);\n#ifdef USE_FOG\n gl_FragColor.rgb*=1.-smoothstep(0.,1.,1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth));\n#endif\n\n#include <tonemapping_fragment>\n}'].join('\n')});
    m.userData.points=true;var pts=new THREE.Points(g,m);pts.frustumCulled=!dynamic;pts.renderOrder=5;out.updaters.length;pointMats.push(m);return pts}

  /* ---------------- roads ----------------
     One ground mesh: verges first (sidewalks, the Blvd's planted median), then asphalt by class.
     Elevated ways get their own deck mesh; freeway structure (slab, parapets, columns, gantries,
     masts) goes to the shared structure kit. Intersections along Las Vegas Blvd are found from
     the data and carry crosswalks, stop lines, signals (for traffic) and the pedestrian bridges. */
  function* roads(S,data,out){
    var CL={motorway:0,ramp:1,primary:2,secondary:3,minor:4,service:5};
    var list=(data.roads||[]).filter(function(r){return r&&r.p&&r.p.length>=2}).map(function(r){
      var c=CL[r.c];if(c==null)c=4;var name=r.name||'';var blvd=/las vegas (boulevard|blvd)/i.test(name)?1:0;
      var w=num(r.w,[24,9,20,14,9,5][c]);var p=cleanLine(r.p);return {r:r,c:c,w:w,lanes:num(r.lanes,0)||Math.max(1,Math.round(w/3.6)),oneway:!!r.oneway,level:num(r.level,0),blvd:blvd,name:name,p:p}}).filter(function(r){return r.p.length>=2});
    list.sort(function(a,b){return b.c-a.c});
    list.forEach(function(r){r.cum=cumOf(r.p);r.L=r.cum[r.cum.length-1]});
    list=list.filter(function(r){return r.L>.5});
    // endpoints shared by elevated ways, so ramps only slope where they meet the ground
    var ends={};function key(p){return Math.round(p[0])+','+Math.round(p[1])}
    list.forEach(function(r){if(r.level>0){[r.p[0],r.p[r.p.length-1]].forEach(function(p){ends[key(p)]=(ends[key(p)]||0)+1})}});
    // VDM (our pages, VX.EDGE_JOIN): an elevated way cut off by the box edge goes on beyond it (the streamed deck), so it keeps its
    // height to the edge instead of ramping down to the ground over its last 90 m; the ends are listed in VX.edgeDecks for the streamed roads
    var bxE=out.bbox,onEdge=function(p){return !!VX.EDGE_JOIN&&Math.min(Math.abs(p[0]-bxE.x0),Math.abs(bxE.x1-p[0]),Math.abs(p[1]-bxE.y0),Math.abs(bxE.y1-p[1]))<6};VX.edgeDecks=[];
    list.forEach(function(r){if(r.level>0){r.H=8+(r.level-1)*6;r.e0=!(ends[key(r.p[0])]>1)&&!onEdge(r.p[0]);r.e1=!(ends[key(r.p[r.p.length-1])]>1)&&!onEdge(r.p[r.p.length-1]);
      [0,r.p.length-1].forEach(function(i){var q=r.p[i];if(onEdge(q)){var b=r.p[i?i-1:1];VX.edgeDecks.push({x:+q[0].toFixed(1),y:+q[1].toFixed(1),H:r.H,level:r.level,w:r.w,c:r.c,name:r.name||'',out:[+(q[0]-b[0]).toFixed(1),+(q[1]-b[1]).toFixed(1)]})}})}});
    function elev(r,u){if(!(r.level>0))return 0;var y=r.H;if(r.e0)y=Math.min(y,r.H*clamp(u/90,0,1));if(r.e1)y=Math.min(y,r.H*clamp((r.L-u)/90,0,1));return Math.max(.4,y)}
    out.elev=elev;
    function push(L,a,c,vl,vr,hw,y0,y1,r,kind){var cls=(r.turn||r.c)+(r.blvd?10:0),g=[r.lanes,cls,r.oneway?1:0,r.level>0?1:0];
      GB.v(L,a.lx,y0,a.ly,[kind,a.u,vl,hw],g);GB.v(L,a.rx,y0,a.ry,[kind,a.u,vr,hw],g);GB.v(L,c.lx,y1,c.ly,[kind,c.u,vl,hw],g);
      GB.v(L,a.rx,y0,a.ry,[kind,a.u,vr,hw],g);GB.v(L,c.rx,y1,c.ry,[kind,c.u,vr,hw],g);GB.v(L,c.lx,y1,c.ly,[kind,c.u,vl,hw],g)}
    // verges: sidewalks along primary and secondary roads, a wide sidewalk and a planted median on the Blvd
    list.forEach(function(r){if(r.level>0)return;var sw=r.blvd?7:r.c===2?3.4:r.c===3?2.6:r.c===4&&r.w>=8?1.8:0;if(!sw)return;var hw=r.w/2;
      var wl=hw+(r.blvd&&r.oneway?6.5:sw),wr=hw+sw;
      ribbon2(r.p,wl,wr,0,function(a,c){push('verge',a,c,wl,-wr,hw,0,0,r,8)})});
    /* turn lanes: the map data files them as ramps, but a ramp at street level that touches no freeway and no bridge is a lane of the
       street it leaves. It takes that street's asphalt (r.turn = its class) and is laid under the streets, so it never lies across their lanes. */
    (function(){var J={},R=list.filter(function(r){return r.c===1}),main={};function k(p){return Math.round(p[0]*2)+','+Math.round(p[1]*2)}
      list.forEach(function(r){if(r.c===0||r.c===2||r.c===3||r.c===4)r.p.forEach(function(p){var q=k(p);main[q]=Math.min(main[q]==null?9:main[q],r.level>0&&r.c!==0?8:r.c)})});
      R.forEach(function(r){r.fw=r.level>0;r.st=9;[r.p[0],r.p[r.p.length-1]].forEach(function(p){var q=k(p),m=main[q];(J[q]||(J[q]=[])).push(r);if(m===0)r.fw=true;else if(m<5)r.st=Math.min(r.st,m)})});
      for(var g=0,ch=1;g<60&&ch;g++){ch=0;Object.keys(J).forEach(function(q){var fw=false,st=9;J[q].forEach(function(r){fw=fw||r.fw;st=Math.min(st,r.st)});J[q].forEach(function(r){if(fw&&!r.fw){r.fw=true;ch=1}if(st<r.st){r.st=st;ch=1}})})}
      R.forEach(function(r){if(!r.fw&&r.st<5)r.turn=r.st})})();
    list.filter(function(r){return r.turn}).concat(list.filter(function(r){return !r.turn})).forEach(function(r){
      if(r.level>0){var yf=function(i,u){return elev(r,u)};ribbon(r.p,r.w,yf,function(a,c,hw){push('deck',a,c,hw,-hw,hw,a.y,c.y,r,7)})}
      else ribbon(r.p,r.w,0,function(a,c,hw){push('road',a,c,hw,-hw,hw,0,0,r,7)})});
    out.roadList=list;
    // intersections on the Blvd, then markings, lamps, freeway structure, traffic
    yield;var nodes=findNodes(list);out.nodes=nodes;
    markings(S,nodes);yield;
    elevated(S,list,elev);yield;
    lamps(S,list,elev);yield;
    yield* traffic(S,list,nodes,elev,out);yield;
    // street names for labels: longest way per name among main roads
    var byName={};list.forEach(function(r){if(!r.name||r.c>3)return;var L=r.L;var e=byName[r.name]||(byName[r.name]={name:r.name,len:0,best:null,bl:0,c:r.c});e.len+=L;if(L>e.bl){e.bl=L;e.best=r.p}});
    out.labelRoads=Object.keys(byName).map(function(k){return byName[k]}).filter(function(e){return e.len>700}).sort(function(a,b){return a.c-b.c||b.len-a.len}).slice(0,14).map(function(e){
      var p=e.best,L=plen(p),acc=0,mid=null,dir=null;for(var i=1;i<p.length;i++){var l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(acc+l>=L/2){var f=(L/2-acc)/(l||1);mid=[p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f];dir=[p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]];break}acc+=l}
      return {name:shortName(e.name),full:e.name,c:e.c,x:mid[0],y:mid[1],dx:dir[0],dy:dir[1],len:e.len}});
  }
  function cleanLine(p){var o=[];for(var i=0;i<p.length;i++){var q=p[i];if(!q||!isFinite(q[0])||!isFinite(q[1]))continue;var l=o[o.length-1];if(l&&Math.abs(l[0]-q[0])<.05&&Math.abs(l[1]-q[1])<.05)continue;o.push([+q[0],+q[1]])}return o}
  function shortName(n){return n.replace(/Las Vegas Boulevard( South| North)?/i,'Las Vegas Blvd').replace(/Interstate 15/i,'I-15').replace(/\bBoulevard\b/,'Blvd').replace(/\bAvenue\b/,'Ave').replace(/\bRoad\b/,'Rd').replace(/\bDrive\b/,'Dr').replace(/\bStreet\b/,'St').replace(/\bParkway\b/,'Pkwy')}
  /* ---------------- intersections along Las Vegas Blvd ----------------
     Crossings of the Blvd's carriageways with primary and secondary streets at grade, clustered into
     nodes. Each node gets a frame (b along the Blvd, k along the cross street) and its box extents. */
  function findNodes(list){
    var A=list.filter(function(r){return r.blvd&&r.level===0}),B=list.filter(function(r){return !r.blvd&&r.level===0&&(r.c===2||r.c===3||(r.c===4&&r.name&&r.w>=8))});
    var cell=80,grid={};
    B.forEach(function(r,ri){for(var i=1;i<r.p.length;i++){var a=r.p[i-1],b=r.p[i];for(var gx=Math.floor(Math.min(a[0],b[0])/cell);gx<=Math.floor(Math.max(a[0],b[0])/cell);gx++)for(var gy=Math.floor(Math.min(a[1],b[1])/cell);gy<=Math.floor(Math.max(a[1],b[1])/cell);gy++){var k=gx+','+gy;(grid[k]||(grid[k]=[])).push([ri,i])}}});
    var hits=[];
    A.forEach(function(ra){for(var i=1;i<ra.p.length;i++){var a=ra.p[i-1],b=ra.p[i],seen={};
      for(var gx=Math.floor(Math.min(a[0],b[0])/cell);gx<=Math.floor(Math.max(a[0],b[0])/cell);gx++)for(var gy=Math.floor(Math.min(a[1],b[1])/cell);gy<=Math.floor(Math.max(a[1],b[1])/cell);gy++){
        (grid[gx+','+gy]||[]).forEach(function(e){var id=e[0]+':'+e[1];if(seen[id])return;seen[id]=1;var rb=B[e[0]],c=rb.p[e[1]-1],d=rb.p[e[1]];
          var rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],den=rx*sy-ry*sx;if(Math.abs(den)<1e-6)return;
          var t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/den,u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/den,la=Math.hypot(rx,ry),lb=Math.hypot(sx,sy);
          if(t<-1.5/la||t>1+1.5/la||u<-1.5/lb||u>1+1.5/lb)return;
          if(Math.abs(rx*sx+ry*sy)/(la*lb)>.8)return; // nearly parallel: not a crossing
          hits.push({a:ra,sa:ra.cum[i-1]+clamp(t,0,1)*la,b:rb,sb:rb.cum[e[1]-1]+clamp(u,0,1)*lb,x:a[0]+rx*t,y:a[1]+ry*t,ad:[rx/la,ry/la],bd:[sx/lb,sy/lb]})})}}});
    var nodes=[];
    hits.forEach(function(h){var nd=null;for(var i=0;i<nodes.length;i++){var n=nodes[i];if(Math.hypot(n.x-h.x,n.y-h.y)<75){nd=n;break}}
      if(!nd){nd={x:h.x,y:h.y,hits:[],names:{}};nodes.push(nd)}nd.hits.push(h);nd.x=(nd.x*(nd.hits.length-1)+h.x)/nd.hits.length;nd.y=(nd.y*(nd.hits.length-1)+h.y)/nd.hits.length;if(h.b.name)nd.names[h.b.name]=1});
    nodes.forEach(function(nd,ni){
      var b0=nd.hits[0].ad,bx=0,by=0,kx=0,ky=0;nd.hits.forEach(function(h){var s=h.ad[0]*b0[0]+h.ad[1]*b0[1]>0?1:-1;bx+=h.ad[0]*s;by+=h.ad[1]*s});var bl=Math.hypot(bx,by)||1;bx/=bl;by/=bl;
      if(by<0){bx=-bx;by=-by} // b points north-ish along the Blvd
      // k: the cross street, made perpendicular to b (pointing east-ish)
      kx=by;ky=-bx;nd.b=[bx,by];nd.k=[kx,ky];
      function pb(x,y){return (x-nd.x)*bx+(y-nd.y)*by}function pk(x,y){return (x-nd.x)*kx+(y-nd.y)*ky}
      // Blvd carriageways near the node (also those the cross street does not reach)
      var K0=1e9,K1=-1e9,wb=0,ways=[];
      A.forEach(function(r){var q=closestOn(r.p,r.cum,nd.x,nd.y);if(q.d>48)return;if(Math.abs(q.dx*bx+q.dy*by)<.85)return;var k=pk(q.x,q.y);K0=Math.min(K0,k-r.w/2);K1=Math.max(K1,k+r.w/2);ways.push({r:r,q:q})});
      var B0=1e9,B1=-1e9,negLeg=false,posLeg=false;
      nd.hits.forEach(function(h){var bb=pb(h.x,h.y);B0=Math.min(B0,bb-h.b.w/2);B1=Math.max(B1,bb+h.b.w/2);
        [h.sb-30,h.sb+30].forEach(function(s){var o=sampleAt(h.b.p,h.b.cum,clamp(s,0,h.b.L));var k=pk(o.x,o.y);if(k<K0-4)negLeg=true;if(k>K1+4)posLeg=true})});
      if(K0>K1){K0=-12;K1=12}
      nd.B0=B0-1.5;nd.B1=B1+1.5;nd.K0=K0-1;nd.K1=K1+1;nd.negLeg=negLeg;nd.posLeg=posLeg;nd.ways=ways;
      var nm=Object.keys(nd.names).join(' ');nd.label=nm;
      nd.bridge=/Tropicana|Flamingo/i.test(nm)?4:/Harmon|Spring Mountain|Sands Ave/i.test(nm)?1:0;
      nd.off=(VX.hash(ni*7+3)%70);nd.i=ni;
      // signal stops: Blvd approaches (planes across the Blvd) and cross-street approaches
      nd.stops=[];
      ways.forEach(function(e){var r=e.r,q=e.q,cb=q.dx*bx+q.dy*by;[1,-1].forEach(function(dir){if(r.oneway&&dir<0)return;
        var tb=cb*dir,plane=tb>0?nd.B0-4.5:nd.B1+4.5;var s=q.s+(plane-pb(q.x,q.y))/cb;nd.stops.push({r:r,dir:dir,s:s,axis:0})})});
      nd.hits.forEach(function(h){var r=h.b,ck=h.bd[0]*kx+h.bd[1]*ky;if(Math.abs(ck)<.3)return;[1,-1].forEach(function(dir){if(r.oneway&&dir<0)return;
        var tk=ck*dir,plane=tk>0?nd.K0-4.5:nd.K1+4.5;var s=h.sb+(plane-pk(h.x,h.y))/ck;
        if(nd.stops.some(function(o){return o.r===r&&o.dir===dir&&Math.abs(o.s-s)<20}))return;nd.stops.push({r:r,dir:dir,s:s,axis:1})})});
    });
    return nodes;
  }
  /* signal state for one approach: 0 green, 1 amber, 2 red. Blvd gets the longer green. */
  function signal(nd,axis,t){var c=(t+nd.off)%70;if(axis===0)return c<36?0:c<39?1:2;return c>=41&&c<64?0:c>=64&&c<67?1:2}

  /* ---------------- markings at the nodes: plain asphalt box, zebra crosswalks, stop lines ---------------- */
  function markings(S,nodes){
    function quad(cx,cy,ax,ay,len,wid,kind){var px=-ay,py=ax,hl=len/2,hw=wid/2;
      var c=[[cx-ax*hl-px*hw,cy-ay*hl-py*hw,-hl,-hw],[cx+ax*hl-px*hw,cy+ay*hl-py*hw,hl,-hw],[cx+ax*hl+px*hw,cy+ay*hl+py*hw,hl,hw],[cx-ax*hl+px*hw,cy-ay*hl+py*hw,-hl,hw]];
      [0,1,2,0,2,3].forEach(function(i){GB.v('mark',c[i][0],0,c[i][1],[9,c[i][2],c[i][3],kind],[len,wid,0,0])})}
    function at(nd,b,k){return [nd.x+nd.b[0]*b+nd.k[0]*k,nd.y+nd.b[1]*b+nd.k[1]*k]}
    nodes.forEach(function(nd){var bm=(nd.B0+nd.B1)/2,km=(nd.K0+nd.K1)/2,c=at(nd,bm,km);
      quad(c[0],c[1],nd.k[0],nd.k[1],nd.K1-nd.K0,nd.B1-nd.B0,2)});
    nodes.forEach(function(nd){
      var kl=nd.K1-nd.K0,km=(nd.K0+nd.K1)/2,bl=nd.B1-nd.B0,bm=(nd.B0+nd.B1)/2,c;
      if(nd.bridge!==4){ // the four-corner bridge crossings have no crosswalks across the Blvd
        c=at(nd,nd.B0-2.2,km);quad(c[0],c[1],nd.k[0],nd.k[1],kl,3.6,0);
        c=at(nd,nd.B1+2.2,km);quad(c[0],c[1],nd.k[0],nd.k[1],kl,3.6,0);
        if(nd.negLeg){c=at(nd,bm,nd.K0-2.2);quad(c[0],c[1],nd.b[0],nd.b[1],bl,3.6,0)}
        if(nd.posLeg){c=at(nd,bm,nd.K1+2.2);quad(c[0],c[1],nd.b[0],nd.b[1],bl,3.6,0)}}
      // stop lines: Blvd northbound stops south of the box on its carriageway (east side), southbound north of it (west side)
      var east=[km,nd.K1],west=[nd.K0,km];
      nd.ways.forEach(function(e){var cb=e.q.dx*nd.b[0]+e.q.dy*nd.b[1];var k=(e.q.x-nd.x)*nd.k[0]+(e.q.y-nd.y)*nd.k[1];if(k>0)east=[Math.min(east[0],k-e.r.w/2),nd.K1];else west=[nd.K0,Math.max(west[1],k+e.r.w/2)]});
      c=at(nd,nd.B0-4.8,(east[0]+east[1])/2);quad(c[0],c[1],nd.k[0],nd.k[1],east[1]-east[0]-1,.5,1);
      c=at(nd,nd.B1+4.8,(west[0]+west[1])/2);quad(c[0],c[1],nd.k[0],nd.k[1],west[1]-west[0]-1,.5,1);
      if(nd.negLeg){c=at(nd,(nd.B0+bm)/2,nd.K0-4.8);quad(c[0],c[1],nd.b[0],nd.b[1],bl/2-1,.5,1)}
      if(nd.posLeg){c=at(nd,(nd.B1+bm)/2,nd.K1+4.8);quad(c[0],c[1],nd.b[0],nd.b[1],bl/2-1,.5,1)}});
  }

  /* ---------------- elevated decks: slab edges and parapets (structure ribbons), columns, ground shadow, gantries, masts ---------------- */
  function elevated(S,list,elev){
    var sh=new Buf(1<<14),R4=VX.rng(23),masts=[];
    var CONC=[.2,.2,.21],CAP=[.34,.33,.32];
    list.forEach(function(r){if(!(r.level>0))return;var hw=r.w/2;
      ribbon(r.p,r.w,function(i,u){return elev(r,u)},function(a,c){
        var nl=[a.lx-a.rx,a.ly-a.ry],l=Math.hypot(nl[0],nl[1])||1;nl[0]/=l;nl[1]/=l;
        // outer faces of the slab and parapet (left / right), parapet caps, inner parapet faces
        KIT.wall(a.lx,a.ly,c.lx,c.ly,a.y-1.9,c.y-1.9,a.y+1.05,c.y+1.05,nl[0],nl[1],CONC);
        KIT.wall(a.rx,a.ry,c.rx,c.ry,a.y-1.9,c.y-1.9,a.y+1.05,c.y+1.05,-nl[0],-nl[1],CONC);
        KIT.flat(a.lx,a.ly,c.lx,c.ly,-nl[0]*.4,-nl[1]*.4,a.y+1.05,c.y+1.05,CAP);
        KIT.flat(a.rx,a.ry,c.rx,c.ry,nl[0]*.4,nl[1]*.4,a.y+1.05,c.y+1.05,CAP);
        KIT.wall(a.lx-nl[0]*.4,a.ly-nl[1]*.4,c.lx-nl[0]*.4,c.ly-nl[1]*.4,a.y,c.y,a.y+1.05,c.y+1.05,-nl[0],-nl[1],CONC);
        KIT.wall(a.rx+nl[0]*.4,a.ry+nl[1]*.4,c.rx+nl[0]*.4,c.ry+nl[1]*.4,a.y,c.y,a.y+1.05,c.y+1.05,nl[0],nl[1],CONC);
        // soft shadow on the ground under the deck (only where the deck is well up)
        var ya=clamp((a.y-2)/5,0,1),yc=clamp((c.y-2)/5,0,1),e=3.5;
        sh.push(a.lx+nl[0]*e,.05,-(a.ly+nl[1]*e),1,ya, a.rx-nl[0]*e,.05,-(a.ry-nl[1]*e),-1,ya, c.lx+nl[0]*e,.05,-(c.ly+nl[1]*e),1,yc,
                a.rx-nl[0]*e,.05,-(a.ry-nl[1]*e),-1,ya, c.rx-nl[0]*e,.05,-(c.ry-nl[1]*e),-1,yc, c.lx+nl[0]*e,.05,-(c.ly+nl[1]*e),1,yc)});
      // columns every ~32 m where the deck is up: one hammerhead pier for narrow decks, a pair for wide ones
      for(var s=16;s<r.L;s+=32){var y=elev(r,s);if(y<4.5)continue;var o=sampleAt(r.p,r.cum,s),ang=Math.atan2(o.dy,o.dx),nx=-o.dy,ny=o.dx;
        if(r.w>15){[-.28,.28].forEach(function(f){KIT.box(o.x+nx*r.w*f,o.y+ny*r.w*f,(y-1.9)/2,2.2,y-1.9,2.2,ang,CONC)})}
        else{KIT.box(o.x,o.y,(y-1.9)/2,2,y-1.9,2.4,ang,CONC);KIT.box(o.x,o.y,y-2.5,2.4,1.2,Math.min(r.w-1,12),ang,CONC)}}
    });
    if(sh.n){var a=sh.arr(),n=a.length/5,P=new Float32Array(n*3),V=new Float32Array(n*2);for(var i=0;i<n;i++){P[i*3]=a[i*5];P[i*3+1]=a[i*5+1];P[i*3+2]=a[i*5+2];V[i*2]=a[i*5+3];V[i*2+1]=a[i*5+4]}
      var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aV',new THREE.BufferAttribute(V,2));
      var m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{},
        vertexShader:'attribute vec2 aV;varying vec2 vV;void main(){vV=aV;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'varying vec2 vV;void main(){float a=.62*vV.y*(1.-smoothstep(.55,1.,abs(vV.x)));gl_FragColor=vec4(0.,0.,0.,a);}'});
      var mesh=new THREE.Mesh(g,m);mesh.renderOrder=-4;S.add(mesh)}
    // sign gantries over the freeway carriageways, roughly every 700 m of each carriageway
    list.forEach(function(r){if(r.c!==0||r.L<120)return;var hw=r.w/2+1.2;
      for(var s=(VX.hash(r.p[0][0]*31+r.p[0][1])%400)+150;s<r.L-40;s+=700){var o=sampleAt(r.p,r.cum,s),y=elev(r,s),ang=Math.atan2(o.dy,o.dx),nx=-o.dy,ny=o.dx;
        [-1,1].forEach(function(sd){KIT.box(o.x+nx*hw*sd,o.y+ny*hw*sd,y+3.6,.7,7.2,.7,ang,[.3,.3,.32])});
        KIT.box(o.x,o.y,y+7.4,1.3,1.1,r.w+2.8,ang,[.32,.32,.34]);
        var np=r.w>13?3:2;for(var j=0;j<np;j++){var f=(j+.5)/np-.5,px=o.x+nx*f*(r.w-2),py=o.y+ny*f*(r.w-2);
          KIT.box(px-o.dx*.75,py-o.dy*.75,y+6.6,.25,2.6,Math.min(4.6,(r.w-2)/np-.6),ang,[.02,.16,.07],true);  // lit sign face
          KIT.glow(px-o.dx*.95,py-o.dy*.95,y+8.05,.12,.12,Math.min(4.6,(r.w-2)/np-.6),ang,[1.6,1.45,1.2])}}});
    // high-mast lighting where ramps leave the freeway
    var mx=[];list.forEach(function(r){if(r.c!==1||r.L<60)return;[r.p[0],r.p[r.p.length-1]].forEach(function(p){mx.push(p)})});
    var mot=list.filter(function(r){return r.c===0});
    mx.forEach(function(p){var near=false;for(var i=0;i<mot.length&&!near;i++){var q=closestOn(mot[i].p,mot[i].cum,p[0],p[1]);if(q.d<40)near=q}
      if(!near)return;for(var j=0;j<masts.length;j++)if(Math.hypot(masts[j][0]-p[0],masts[j][1]-p[1])<260)return;
      var nx=-near.dy,ny=near.dx,sd=((p[0]-near.x)*nx+(p[1]-near.y)*ny)>0?1:-1;masts.push([p[0]+nx*sd*14,p[1]+ny*sd*14])});
    out.masts=masts;
    masts.forEach(function(q){KIT.box(q[0],q[1],19,.9,38,.9,0,[.3,.3,.32]);KIT.box(q[0],q[1],38.3,3.2,.6,3.2,0,[.25,.25,.27]);
      for(var k=0;k<6;k++){var a=k/6*PI*2;LAMPS.push({x:q[0]+Math.cos(a)*1.4,y:q[1]+Math.sin(a)*1.4,z:37.8,k:4,dx:0,dy:0,nopool:k>0,nopole:true})}});
  }

  /* ---------------- street lamps ----------------
     Collected here; drawn as a light pool in the ground light map, a small bright head and a thin pole.
     k: 0 arterial sodium, 1 Blvd median LED, 2 Blvd sidewalk lantern, 3 lot pole, 4 freeway high mast, 5 local street, 6 freeway, 7 wall pack */
  function lamps(S,list,elev){
    var R2=VX.rng(11),LG={};
    list.forEach(function(r){if(r.c>4)return;var p=r.p,w=r.w;
      if(r.blvd&&r.oneway){ // LED lamp standards in the median, lower lanterns along the sidewalk edge
        [[30,r.w/2+1.6,12,1],[42,-(r.w/2+5.5),6.5,2]].forEach(function(cfg){
          for(var s=R2()*cfg[0];s<r.L;s+=cfg[0]){var o=sampleAt(p,r.cum,s),nx=-o.dy,ny=o.dx,sd=cfg[1]>0?1:-1;LAMPS.push({x:o.x+nx*cfg[1],y:o.y+ny*cfg[1],z:cfg[2],k:cfg[3],dx:-nx*sd,dy:-ny*sd,tx:o.dx,ty:o.dy})}});return}
      var sp=r.c<=1?55:r.c===2?36:r.c===3?40:46,kk=r.c<=1?6:r.c<=3?0:5;if(r.blvd)kk=1;var mind=sp*.6;
      for(var s=R2()*sp;s<r.L;s+=sp){var o=sampleAt(p,r.cum,s),nx=-o.dy,ny=o.dx,yl=elev(r,s);
        for(var sd=-1;sd<=1;sd+=2){if(r.c===4&&R2()<.35)continue;if(r.oneway&&r.c<=2&&sd>0&&!r.blvd)continue;
          var lx=o.x+nx*sd*(w/2+1.5),ly=o.y+ny*sd*(w/2+1.5);if(crowded(lx,ly,yl,mind))continue;
          LAMPS.push({x:lx,y:ly,b:yl,z:yl+(r.c<=1?12:r.c===4?8:10),k:kk,dx:-nx*sd,dy:-ny*sd,tx:o.dx,ty:o.dy,el:yl>1})}}});
    function crowded(x,y,yl,md){var c=30,gx=Math.floor(x/c),gy=Math.floor(y/c),md2=md*md;for(var i=gx-2;i<=gx+2;i++)for(var j=gy-2;j<=gy+2;j++){var L=LG[i+','+j];if(L)for(var t=0;t<L.length;t++){var q=L[t];if(Math.abs(q[2]-yl)<3&&(q[0]-x)*(q[0]-x)+(q[1]-y)*(q[1]-y)<md2)return true}}
      (LG[gx+','+gy]||(LG[gx+','+gy]=[])).push([x,y,yl]);return false}
  }

  /* ---------------- traffic (rebuilt 2026-12-25) ----------------
     Cars follow the road graph (ways chained at shared end points), keep to their lane counted from the right kerb and follow
     the car ahead. Drawn as one instanced quad each: head and tail lamps up close, a soft blob of the same energy from far away.
     Four rules keep a car out of another car:
     1. BOXES. Every junction at street level is a box with a stop line on each road (the Blvd's nodes with their signals, and the
        crossings away from the Blvd found by crossBoxes(), which give way by turns). A car commits to a box only when its side has
        the go, nobody from the other side is still in it, and there is room for it past the far line; else it waits at its line.
     2. MERGES. Where several lanes run into one, the cars within 60 m take turns by their distance to the join.
     3. Exit and entry ramps start and end on the middle of the road they serve in the map data: cars take them from the outside
        lane and stay in that lane's line until the ramp itself has reached it.
     4. THE GUARD. No car is moved onto the footprint of another one: a car whose next place is taken stays where it is. It looks
        only into the few 10 m cells round the car, never over all cars.
     Cost: each car is touched once a step; there is no sorting. */
  function crossBoxes(ways,nodes,elev){
    // where two roads that carry cars cross at street level, away from the Blvd's own nodes
    var W=ways.filter(function(r){return r.c>0}),cell=80,grid={},hits=[],J=[];
    function each(a,b,f){for(var gx=Math.floor(Math.min(a[0],b[0])/cell);gx<=Math.floor(Math.max(a[0],b[0])/cell);gx++)for(var gy=Math.floor(Math.min(a[1],b[1])/cell);gy<=Math.floor(Math.max(a[1],b[1])/cell);gy++)f(gx+','+gy)}
    function ends(r,q){return Math.min(Math.hypot(r.p[0][0]-q[0],r.p[0][1]-q[1]),Math.hypot(r.p[r.p.length-1][0]-q[0],r.p[r.p.length-1][1]-q[1]))<1}
    W.forEach(function(r,ri){for(var i=1;i<r.p.length;i++)each(r.p[i-1],r.p[i],function(k){(grid[k]||(grid[k]=[])).push([ri,i])})});
    W.forEach(function(ra,ai){for(var i=1;i<ra.p.length;i++){var a=ra.p[i-1],b=ra.p[i],seen={};
      each(a,b,function(k){(grid[k]||[]).forEach(function(e){if(e[0]<=ai)return;var id=e[0]+':'+e[1];if(seen[id])return;seen[id]=1;
        var rb=W[e[0]],c=rb.p[e[1]-1],d=rb.p[e[1]],rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],den=rx*sy-ry*sx;if(Math.abs(den)<1e-6)return;
        var la=Math.hypot(rx,ry),lb=Math.hypot(sx,sy),cs=Math.abs(rx*sx+ry*sy)/(la*lb),t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/den,u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/den;
        if(cs>.8||t<-1/la||t>1+1/la||u<-1/lb||u>1+1/lb)return;var q=[a[0]+rx*t,a[1]+ry*t],za=elev(ra,ra.cum[i-1]+clamp(t,0,1)*la),zb=elev(rb,rb.cum[e[1]-1]+clamp(u,0,1)*lb);if(Math.abs(za-zb)>1.7)return;
        if((ra.c===1||rb.c===1)&&cs>.5&&(ends(ra,q)||ends(rb,q)))return; // a ramp leaving or joining, not a crossing
        hits.push({x:q[0],y:q[1],z:za,a:ra,b:rb,ad:[rx/la,ry/la],bd:[sx/lb,sy/lb]})})})}});
    nodes.forEach(function(nd){J.push({x:nd.x,y:nd.y,b:nd.b,k:nd.k,B0:nd.B0-4.5,B1:nd.B1+4.5,K0:nd.K0-4.5,K1:nd.K1+4.5,z:0,nd:nd})});
    var nn=J.length;
    hits.forEach(function(h){var i,j;
      for(i=0;h.z<1.7&&i<nn;i++){j=J[i];var B=(h.x-j.x)*j.b[0]+(h.y-j.y)*j.b[1],K=(h.x-j.x)*j.k[0]+(h.y-j.y)*j.k[1];if(B>j.B0-8&&B<j.B1+8&&K>j.K0-8&&K<j.K1+8)return}
      var big=h.a.w>=h.b.w?h.ad:h.bd;
      for(i=nn;i<J.length;i++){j=J[i];if(Math.hypot(j.x-h.x,j.y-h.y)<42&&Math.abs(j.z-h.z)<2){j.h.push(h);j.x+=(h.x-j.x)/j.h.length;j.y+=(h.y-j.y)/j.h.length;return}}
      J.push({x:h.x,y:h.y,b:big,k:[big[1],-big[0]],z:h.z,h:[h],nd:null})});
    J.forEach(function(j,i){j.i=i;j.in=[0,0];j.ap=[];j.cnt=[];j.w0=[];j.w1=[];if(j.nd)return;j.B0=j.K0=1e9;j.B1=j.K1=-1e9;
      j.h.forEach(function(h){[[h.a,h.ad],[h.b,h.bd]].forEach(function(e){var hw=e[0].w/2,nx=-e[1][1]*hw,ny=e[1][0]*hw,B=(h.x-j.x)*j.b[0]+(h.y-j.y)*j.b[1],K=(h.x-j.x)*j.k[0]+(h.y-j.y)*j.k[1],
        db=Math.abs(nx*j.b[0]+ny*j.b[1]),dk=Math.abs(nx*j.k[0]+ny*j.k[1]);j.B0=Math.min(j.B0,B-db-5);j.B1=Math.max(j.B1,B+db+5);j.K0=Math.min(j.K0,K-dk-5);j.K1=Math.max(j.K1,K+dk+5)})});j.h=null});
    return J}
  function* traffic(S,list,nodes,elev,out){
    var ways=list.filter(function(r){return r.blvd||r.c<=3});if(!ways.length)return;
    var small=Math.min(VX.W,VX.H)<700,R3=VX.rng(5),LEN=5.1;
    ways.forEach(function(r,i){r.ti=i;r.lpd=r.oneway?r.lanes:Math.max(1,Math.floor(r.lanes/2));r.lw=clamp((r.oneway?r.w:r.w/2)/r.lpd,2.6,3.7);
      r.use=[r.lpd,r.lpd];r.v0=r.blvd?10:r.c===0?28:r.c===1?16:r.c===2?14:12;r.gap=r.blvd?24:r.c===0?20:r.c===1?90:r.c===2?95:200;
      r.Q=[[],[]];for(var d=0;d<2;d++)for(var l=0;l<r.lpd;l++)r.Q[d].push({q:[],feed:0,zip:false,dc:0,mq:[],pend:0,inb:[],sep:0,sib:null})});
    // graph: r.nx[way end] = the ways that go on from there {r, dir, w: weight, m: lane here -> lane there (-1 = not from this lane)}
    var at={};function K(p){return Math.round(p[0]*2)+','+Math.round(p[1]*2)}
    ways.forEach(function(r){[0,1].forEach(function(e){var k=K(e?r.p[r.p.length-1]:r.p[0]);(at[k]||(at[k]=[])).push({r:r,e:e})})});
    function headOut(r,dir){var o=sampleAt(r.p,r.cum,dir>0?r.L-.1:.1);return dir>0?[o.dx,o.dy]:[-o.dx,-o.dy]}
    function headIn(r,dir){var o=sampleAt(r.p,r.cum,dir>0?.1:r.L-.1);return dir>0?[o.dx,o.dy]:[-o.dx,-o.dy]}
    ways.forEach(function(r){r.nx=[null,null];[1,-1].forEach(function(dir){if(r.oneway&&dir<0)return;var pt=dir>0?r.p[r.p.length-1]:r.p[0],d=headOut(r,dir),c=[],tw=0;
      (at[K(pt)]||[]).forEach(function(e){if(e.r===r)return;var nd=e.e===0?1:(e.r.oneway?0:-1);if(!nd)return;var h=headIn(e.r,nd),cs=d[0]*h[0]+d[1]*h[1];if(cs<-.3)return;
        var w=Math.pow((cs+1)/2,8)*(e.r.name&&e.r.name===r.name?4:1)*(e.r.c===r.c?2:1)*(e.r.c>r.c+1?.3:1)+.002;c.push({r:e.r,dir:nd,w:w,cs:cs,h:h});tw+=w});
      if(c.length){c.tw=tw;c.sort(function(a,b){return b.w-a.w||a.r.ti-b.r.ti});r.nx[dir>0?0:1]=c}})});
    function D(dir){return dir>0?0:1}
    // ramps: the line of the road they leave (or join), and how far the ramp is from it: ofs[i] = metres to its right, every 5 m
    function line(o,fwd,len){var pts=[],L=0,h=0;for(;o&&L<len&&h<12;h++){var q=o.dir>0?o.r.p:o.r.p.slice().reverse();if(!fwd)q=q.slice().reverse();q.forEach(function(p){var l=pts[pts.length-1];if(!l||Math.hypot(l[0]-p[0],l[1]-p[1])>.05)pts.push(p)});L+=o.r.L;
      o=fwd?(o.r.nx[D(o.dir)]||[])[0]:prev(o)}return pts}
    function prev(o){var b=null,pt=o.dir>0?o.r.p[0]:o.r.p[o.r.p.length-1];(at[K(pt)]||[]).forEach(function(e){if(e.r===o.r||e.r.c===1)return;var dir=e.e===1?1:(e.r.oneway?0:-1);if(!dir)return;
      var n=e.r.nx[D(dir)];if(n&&n[0].r===o.r&&(!b||e.r.w>b.r.w))b={r:e.r,dir:dir}});return b}
    function ramp(r,dir,main,fwd){ // fwd: leaving main at r's start; else joining main at r's end
      var pts=line(main,fwd,170),cu,ofs=[],n=Math.min(32,Math.floor(r.L/5)),side=0;if(pts.length<2)return null;cu=cumOf(pts);
      for(var i=0;i<=n;i++){var p=fwd?i*5:r.L-i*5,o=sampleAt(r.p,r.cum,dir>0?p:r.L-p),q=closestOn(pts,cu,o.x,o.y),sg=(o.x-q.x)*q.dy-(o.y-q.y)*q.dx>0?1:-1;if(!fwd)sg=-sg;var v=sg*q.d;ofs.push(v);if(!side&&Math.abs(v)>1)side=sg}
      if(!side)return null;return {ofs:ofs,side:side,main:main.r,mu:main.r.use[D(main.dir)]}}
    /* Lanes left out: where two opposite carriageways lie so close in the map data that their inner lanes cover each other, the
       inner lane of the wider one carries no cars (r.use = lanes in use, counted from the right). */
    var bxT=out.bbox;
    /* points of every lane line, 6 m apart, in 8 m cells: two(i, f) calls f(j) for the points of other lines in the cells round point i */
    var PT={n:0,o:[]},PW=Math.ceil((bxT.x1-bxT.x0)/8)+20,PH=Math.ceil((bxT.y1-bxT.y0)/8)+20,PG=new Int32Array(PW*PH).fill(-1),PN=[];
    function pc(x,y){return clamp(Math.floor((y-bxT.y0)/8)+10,1,PH-2)*PW+clamp(Math.floor((x-bxT.x0)/8)+10,1,PW-2)}
    ways.forEach(function(r){var o={};r.Q.forEach(function(Q,d){if(r.oneway&&d)return;var n=Math.max(1,Math.round(r.L/6)),dr=d?-1:1;
      for(var i=0;i<=n;i++){var p=r.L*i/n;sampleAt(r.p,r.cum,d?r.L-p:p,o);var z=elev(r,d?r.L-p:p),dx=o.dx*dr,dy=o.dy*dr;
        for(var l=0;l<r.lpd;l++){var f=baseOff(r,l),x=o.x+dy*f,y=o.y-dx*f,c=pc(x,y);PT.o.push({r:r,d:d,l:l,p:p,z:z,x:x,y:y,dx:dx,dy:dy});PN.push(PG[c]);PG[c]=PT.n++}}})});
    yield;
    function two(i,f){var a=PT.o[i],c=pc(a.x,a.y),cx=Math.floor((a.x-bxT.x0)/8)*8+bxT.x0,cy=Math.floor((a.y-bxT.y0)/8)*8+bxT.y0,x0=a.x-cx<4.6?-1:0,x1=a.x-cx>3.4?1:0,y0=a.y-cy<4.6?-1:0,y1=a.y-cy>3.4?1:0;
      for(var v=y0;v<=y1;v++)for(var u=x0;u<=x1;u++)for(var j=PG[c+v*PW+u],g=0;j>=0&&g<400;j=PN[j],g++)if(PT.o[j].r!==a.r)f(a,PT.o[j])}
    (function(){function joint(r,s){var a=r.p[0],b=r.p[r.p.length-1],c=s.p[0],d=s.p[s.p.length-1],k=[K(a),K(b)];return k.indexOf(K(c))>=0||k.indexOf(K(d))>=0}
      var ch=1;function facing(a,b){if(a.dx*b.dx+a.dy*b.dy>-.85||b.l>=b.r.use[b.d]||a.l>=a.r.use[a.d]||Math.abs(a.z-b.z)>1.7)return;var X=b.x-a.x,Y=b.y-a.y;if(Math.abs(X*a.dx+Y*a.dy)>4.2||Math.abs(Y*a.dx-X*a.dy)>2)return;
        if(joint(a.r,b.r)&&Math.min(a.p,a.r.L-a.p)<14)return;var w=a.r.use[a.d]>=b.r.use[b.d]?a:b;if(w.l<1)w=w===a?b:a;if(w.l<1)return;w.r.use[w.d]=w.l;ch=1}
      for(var pass=0;pass<6&&ch;pass++){ch=0;for(var i=0;i<PT.n;i++)if(PT.o[i].l===PT.o[i].r.use[PT.o[i].d]-1)two(i,facing)}})();
    PT=PG=PN=null;
    yield;
    ways.forEach(function(r){r.lv=[null,null];r.jn=[null,null]});
    /* who feeds a way: its major feeder first; forks and joins: the minor way hugs the major one's outside lane while they overlap */
    ways.forEach(function(r){[1,-1].forEach(function(dir){var c=r.nx[D(dir)];if(c)c.forEach(function(o){o.m=[];o.turn=o.cs<.5;var f=o.r.fd||(o.r.fd=[[],[]]);f[D(o.dir)].push({r:r,dir:dir,o:o})})})});
    ways.forEach(function(r){[1,-1].forEach(function(dir){var d=D(dir),c=r.nx[d];if(c)c.forEach(function(o,i){if(i&&!o.turn&&!c[0].turn&&!o.r.lv[D(o.dir)])o.r.lv[D(o.dir)]=ramp(o.r,o.dir,c[0],true)});
      var f=r.fd&&r.fd[d];if(f&&f.length>1){f.sort(function(a,b){return b.o.cs*b.r.use[D(b.dir)]*(b.r.c===1?.3:1)-a.o.cs*a.r.use[D(a.dir)]*(a.r.c===1?.3:1)});for(var i=1;i<f.length;i++)if(!f[i].o.turn&&!f[0].o.turn)f[i].r.jn[D(f[i].dir)]=ramp(f[i].r,f[i].dir,f[0],false)}})});
    ways.forEach(function(r){[1,-1].forEach(function(dir){var d=D(dir),c=r.nx[d];if(!c)return;var a=r.use[d],l;
      c.forEach(function(o,i){var e=D(o.dir),b=o.r.use[e],f=o.r.fd[e],t;for(l=0;l<a;l++)o.m.push(Math.min(l,b-1));
        if(c[0].turn){ // a road that ends at another: the right lanes turn right, the left ones left
          if(c.length>1&&a>1){var oh=headOut(r,dir),rt=oh[0]*o.h[1]-oh[1]*o.h[0]<0;for(l=0;l<a;l++)if(rt?l>=Math.ceil(a/2):l<Math.floor(a/2))o.m[l]=-1}return}
        if(i){if(o.turn){for(l=0;l<a;l++)o.m[l]=-1;return}
          var lv=o.r.lv[e],sd=lv?lv.side:1;for(l=0;l<a;l++)o.m[l]=sd>0?(l<b?l:-1):(l>=a-b?l-Math.max(0,a-b):-1);return}
        // the way straight on: lanes it no longer has go off with the fork beside it; lanes a joining way brings are left to it
        var ex=0;for(t=1;t<c.length;t++)if(!c[t].turn&&c[t].r.lv[D(c[t].dir)]&&c[t].r.lv[D(c[t].dir)].side>0)ex=c[t].r.use[D(c[t].dir)];
        var drop=Math.min(ex,Math.max(0,a-b));
        if(f[0].r===r){var add=0;for(t=1;t<f.length;t++)if(f[t].r.jn[D(f[t].dir)]&&f[t].r.jn[D(f[t].dir)].side>0&&!f[t].o.turn)add=f[t].r.use[D(f[t].dir)];add=drop?0:Math.min(add,Math.max(0,b-a));for(l=0;l<a;l++)o.m[l]=l<drop?-1:Math.min(l-drop+add,b-1)}
        else{var jn=r.jn[d];if(jn&&jn.side<0)for(l=0;l<a;l++)o.m[l]=Math.max(0,b-a+l)}})})});
    ways.forEach(function(r){r.nx.forEach(function(c,d){if(!c)return;for(var l=0;l<r.use[d];l++){var any=false;c.forEach(function(o){if(o.m[l]>=0)any=true});if(!any)c[0].m[l]=Math.min(l,c[0].r.use[D(c[0].dir)]-1)}
      c.forEach(function(o){var f=o.r.Q[D(o.dir)];o.m.forEach(function(t){if(t>=0)f[t].feed++})})})});
    function baseOff(r,l){return r.w/2-r.lw*(l+.5)-.3}
    /* where the car should be across the road, metres to the right of the middle line in its direction */
    function tgtOff(c,p){var r=c.r,d=D(c.dir),l=c.lane,t=baseOff(r,l),e,i,u,M,x;
      e=r.lv[d];if(e){x=p/5;i=Math.max(0,Math.floor(x));if(i<e.ofs.length-1){u=lerp(e.ofs[i],e.ofs[i+1],clamp(x-i,0,1));M=baseOff(e.main,e.side>0?l:Math.max(0,e.mu-r.use[d]+l))-u;t=e.side>0?Math.max(t,M):Math.min(t,M)}}
      e=r.jn[d];if(e){x=(r.L-p)/5;i=Math.max(0,Math.floor(x));if(i<e.ofs.length-1){u=lerp(e.ofs[i],e.ofs[i+1],clamp(x-i,0,1));M=baseOff(e.main,e.side>0?l:Math.max(0,e.mu-r.use[d]+l))-u;t=e.side>0?Math.max(t,M):Math.min(t,M)}}
      else if(c.nn&&(x=r.L-p)<32&&c.nn.pre[l])t=lerp(baseOff(c.nn.r,Math.max(0,c.nn.m[l])),t,VX.smooth(2,32,x));
      return t}
    yield;
    // boxes: for each way and direction the stretches inside a box, then for each way that may follow, the boxes ahead (to 130 m past its end)
    var J=crossBoxes(ways,nodes,elev),JG={};out.boxes=J;
    J.forEach(function(j){var R=Math.hypot(Math.max(j.B1,-j.B0),Math.max(j.K1,-j.K0));for(var gx=Math.floor((j.x-R)/100);gx<=Math.floor((j.x+R)/100);gx++)for(var gy=Math.floor((j.y-R)/100);gy<=Math.floor((j.y+R)/100);gy++)(JG[gx+','+gy]||(JG[gx+','+gy]=[])).push(j)});
    function inBox(j,x,y,m){var B=(x-j.x)*j.b[0]+(y-j.y)*j.b[1],Q=(x-j.x)*j.k[0]+(y-j.y)*j.k[1];return B>j.B0-m&&B<j.B1+m&&Q>j.K0-m&&Q<j.K1+m}
    ways.forEach(function(r){r.iv=[[],[]];if(r.c===0)return;[1,-1].forEach(function(dir){if(r.oneway&&dir<0)return;var open={},o={},n=Math.max(2,Math.ceil(r.L/1.5)),I=r.iv[D(dir)];
      for(var i=0;i<=n;i++){var p=r.L*i/n;sampleAt(r.p,r.cum,dir>0?p:r.L-p,o);var L=JG[Math.floor(o.x/100)+','+Math.floor(o.y/100)]||[];
        for(var k=0;k<L.length;k++){var j=L[k];if(inBox(j,o.x,o.y,0)&&(!(r.level>0)&&j.z<1.7||Math.abs(elev(r,dir>0?p:r.L-p)-j.z)<2.2)){var e=open[j.i];if(!e){e=open[j.i]={j:j,er:r,ed:D(dir),a:p,b:p,ax:Math.abs(o.dx*j.b[0]+o.dy*j.b[1])>.707?0:1,s0:i===0,e0:false};I.push(e)}e.b=p;e.e0=i===n}
          else if(open[j.i])open[j.i]=null}}
      I.sort(function(a,b){return a.a-b.a})})});
    ways.forEach(function(r){r.ev=[null,null];[1,-1].forEach(function(dir){if(r.oneway&&dir<0)return;var c=r.nx[D(dir)];
      r.ev[D(dir)]=(c||[null]).map(function(first,fk){var E=[],base=0,cur={r:r,dir:dir},nxt=first,ch=[];
        for(var h=0;h<14&&cur&&base<r.L+130;h++){cur.r.iv[D(cur.dir)].forEach(function(v){var l=null;for(var q=E.length-1;q>=0;q--)if(E[q].j===v.j){l=E[q];break}
            if(l&&l.open&&v.s0){l.b=base+v.b;l.open=v.e0;l.xr=cur.r;l.xd=D(cur.dir);l.xp=v.b;l.ch=ch.slice()}
            else E.push({j:v.j,ax:v.ax,ent:v,ek:h?0:fk,id:-1,a:base+v.a,b:base+v.b,s0:v.s0,open:v.e0,xr:cur.r,xd:D(cur.dir),xp:v.b,ch:ch.slice()})});
          base+=cur.r.L;if(!nxt)break;ch.push(nxt);cur=nxt;nxt=(cur.r.nx[D(cur.dir)]||[])[0]}
        return E.filter(function(e){return !(e.s0&&e.a<.01)&&!(e.open&&!nxt)}).sort(function(a,b){return a.a-b.a})})})});
    /* the ways through a box, and which of them run into each other: ap = one per way in (and way out), cf = the pairs that may not be in the box together */
    ways.forEach(function(r){r.ev.forEach(function(L){if(L)L.forEach(function(E){E.forEach(function(e){var j=e.j,v=e.ent,k=e.ek;if(!v.id)v.id=[];if(v.id[k]==null){v.id[k]=j.ap.length;j.ap.push({r:v.er,d:v.ed,k:k,a:v.a,pts:[]});j.cnt.push(0);j.w0.push(0);j.w1.push(-99)}e.id=v.id[k];
      if(e.er==null)j.ap[e.id].len=Math.max(j.ap[e.id].len||0,e.b-e.a)})})})});
    J.forEach(function(j){j.ap.forEach(function(A){var cur={r:A.r,dir:A.d?-1:1},p=A.a,left=A.len,k=A.k,o={};A.all=[];
        for(var g=0;g<96&&left>=-14&&cur;g++){sampleAt(cur.r.p,cur.r.cum,cur.dir>0?p:cur.r.L-p,o);for(var l=0;l<cur.r.use[D(cur.dir)];l++){var f=baseOff(cur.r,l);var px=o.x+o.dy*cur.dir*f,py=o.y-o.dx*cur.dir*f;A.all.push(px,py);if(left>=0)A.pts.push(px,py)}
          p+=3;left-=3;for(var h=0;h<9&&cur&&p>cur.r.L;h++){p-=cur.r.L;cur=(cur.r.nx[D(cur.dir)]||[])[k];k=0}}});
      var n=j.ap.length;j.cf=new Uint8Array(n*n);for(var a=0;a<n;a++)for(var b=a+1;b<n;b++){var A=j.ap[a],B=j.ap[b],x=0;if(A.r===B.r&&A.d===B.d)continue;for(var u=0;u<A.pts.length&&!x;u+=2)for(var v=0;v<B.pts.length;v+=2){var X=A.pts[u]-B.pts[v],Y=A.pts[u+1]-B.pts[v+1];if(X*X+Y*Y<6.3){x=1;break}}j.cf[a*n+b]=j.cf[b*n+a]=x}
      // a stop line that lies in the way of another road's cars (skewed crossings): the cars wait further back
      j.ap.forEach(function(A){A.back=0;var o={};function clear(bk){for(var p=A.a-bk-.5;p>=Math.max(0,A.a-bk-6.6);p-=2){sampleAt(A.r.p,A.r.cum,A.d?A.r.L-p:p,o);for(var l=0;l<A.r.use[A.d];l++){var f=baseOff(A.r,l)*(A.d?-1:1),x=o.x+o.dy*f,y=o.y-o.dx*f;
          for(var q=0;q<j.ap.length;q++){var B=j.ap[q];if(B.r===A.r&&B.d===A.d||B.r.nx[B.d]&&B.r.nx[B.d][B.k].turn)continue;for(var v=0;v<B.all.length;v+=2){var X=x-B.all[v],Y=y-B.all[v+1];if(X*X+Y*Y<6.3)return false}}}}return true}
        for(var bk=0;bk<=18;bk+=3)if(clear(bk)){A.back=bk;break}});
      j.ap.forEach(function(A){A.pts=A.all=null})});
    ways.forEach(function(r){r.ev.forEach(function(L){if(L)L.forEach(function(E){E.forEach(function(e){e.a-=e.j.ap[e.id].back})})})});
    // merges: lanes fed by more than one lane, outside the boxes; dc = how far before the join the lines already run into each other
    ways.forEach(function(r){[0,1].forEach(function(d){if(r.oneway&&d)return;var q=d?r.p[r.p.length-1]:r.p[0],bx=(JG[Math.floor(q[0]/100)+','+Math.floor(q[1]/100)]||[]).some(function(j){return r.c>0&&inBox(j,q[0],q[1],0)&&Math.abs(elev(r,d?r.L:0)-j.z)<2.2});
      r.Q[d].forEach(function(l){l.zip=l.feed>1&&!bx;l.dc=4})})});
    ways.forEach(function(r){[1,-1].forEach(function(dir){var e=r.jn[D(dir)],c=r.nx[D(dir)];if(!e||!c)return;var n=0;while(n<e.ofs.length-1&&n<28&&Math.abs(e.ofs[n])<e.main.w/2+2.2)n++;
      c.forEach(function(o){o.m.forEach(function(t){if(t>=0)o.r.Q[D(o.dir)][t].dc=Math.min(140,Math.max(o.r.Q[D(o.dir)][t].dc,n*5))})})})});
    // forks: cars that left one lane for two ways follow each other until the ways are clear of each other (sep), and the way straight on keeps its line that long
    ways.forEach(function(r){r.nx.forEach(function(c,d){if(!c||c.length<2)return;c.forEach(function(o,i){var v=o.r.lv[D(o.dir)];o.hold=0;if(!i||o.turn||!v||v.main!==c[0].r)return;
      for(var l=0;l<r.use[d];l++){if(o.m[l]<0)continue;var M=Math.abs(baseOff(c[0].r,v.side>0?0:c[0].r.use[D(c[0].dir)]-1)),n=0;while(n<v.ofs.length-1&&Math.abs(v.ofs[n])<M+2.3)n++;var B=o.r.Q[D(o.dir)][o.m[l]],s=n*5+3;B.sep=Math.max(B.sep,s);c[0].hold=Math.max(c[0].hold||0,Math.min(40,s));
        for(var k=Math.max(0,l-1);k<=l+1&&k<r.use[d];k++)if(c[0].m[k]>=0){var A=c[0].r.Q[D(c[0].dir)][c[0].m[k]];if(k===l){A.sep=Math.max(A.sep,s);(A.sib||(A.sib=[])).push(B);(B.sib||(B.sib=[])).push(A)}}}})})});
    // the last 32 m before a join ease to the next way's lane line, except toward a fork, out of a two-way road, or where lanes run together in a box
    ways.forEach(function(r){r.nx.forEach(function(c,d){if(c)c.forEach(function(o){var e=D(o.dir);o.pre=o.m.map(function(t){if(t<0||o.turn||o.r.lv[e]||(!r.oneway&&o.r.oneway))return false;if(r.oneway&&!o.r.oneway)return true;if(c.some(function(s){return s!==o&&s.r.lv[D(s.dir)]}))return false;var q=o.r.Q[e][t];if(q.feed>1){if(!q.zip)return false;q.dc=Math.max(q.dc,30)}return true})})})});
    yield;
    // cars
    var tot=0;ways.forEach(function(r){r.sw=r.L*(r.use[0]+(r.oneway?0:r.use[1]))/r.gap*(small?.55:1);tot+=r.sw});
    var N=Math.min(VX.LITE?2600:small?3600:8500,Math.round(tot)),cars=[],T=0,tick=0;
    var iP=new Float32Array(N*3),iD=new Float32Array(N*4),iT=new Float32Array(N*2);
    var acc=[],sum=0;ways.forEach(function(r){sum+=r.sw;acc.push(sum)});
    function spawnWay(){var x=R3()*tot,lo=0,hi=acc.length-1;for(var g=0;g<32&&lo<hi;g++){var m=(lo+hi)>>1;if(acc[m]<x)lo=m+1;else hi=m}return ways[lo]}
    // the guard's cells: which cars stand in each 10 m square
    var GS=10,gw=Math.ceil((bxT.x1-bxT.x0)/GS)+40,gh=Math.ceil((bxT.y1-bxT.y0)/GS)+40,head=new Int32Array(gw*gh).fill(-1),nxtC=new Int32Array(N).fill(-1),prvC=new Int32Array(N).fill(-1),cellC=new Int32Array(N).fill(-1);
    var PX=new Float64Array(N),PY=new Float64Array(N),PZ=new Float64Array(N),HX=new Float64Array(N),HY=new Float64Array(N),HL=new Float64Array(N);
    function gi(x){return clamp(Math.floor((x-bxT.x0)/GS)+20,0,gw-1)}function gj(y){return clamp(Math.floor((y-bxT.y0)/GS)+20,0,gh-1)}
    function cellOff(i){var c=cellC[i];if(c<0)return;if(prvC[i]>=0)nxtC[prvC[i]]=nxtC[i];else head[c]=nxtC[i];if(nxtC[i]>=0)prvC[nxtC[i]]=prvC[i];cellC[i]=-1}
    function place(i,x,y,z,hx,hy){PX[i]=x;PY[i]=y;PZ[i]=z;HX[i]=hx;HY[i]=hy;var c=gj(y)*gw+gi(x);if(c===cellC[i])return;cellOff(i);cellC[i]=c;prvC[i]=-1;nxtC[i]=head[c];if(head[c]>=0)prvC[head[c]]=i;head[c]=i}
    var MW=.9; // half a car's width with a little air
    /* is this place taken by another car? (two turned rectangles; a car already touching may still draw away) */
    function taken(i,x,y,z,hx,hy,more){var R=5.4+more,x0=gi(x-R),x1=gi(x+R),y0=gj(y-R),y1=gj(y+R),h=HL[i]+more;
      for(var a=y0;a<=y1;a++)for(var b=x0;b<=x1;b++)for(var j=head[a*gw+b],g=0;j>=0&&g<60;j=nxtC[j],g++){if(j===i)continue;var X=PX[j]-x,Y=PY[j]-y;if(X*X+Y*Y>R*R)continue;var dz=PZ[j]-z;if(dz>1.7||dz<-1.7)continue;
        var c=Math.abs(hx*HX[j]+hy*HY[j]),s=Math.abs(hx*HY[j]-hy*HX[j]);
        if(Math.abs(X*hx+Y*hy)<h+HL[j]*c+MW*s&&Math.abs(Y*hx-X*hy)<MW+MW*c+HL[j]*s&&Math.abs(X*HX[j]+Y*HY[j])<HL[j]+h*c+MW*s&&Math.abs(Y*HX[j]-X*HY[j])<MW+MW*c+h*s)return j+1}
      return 0}
    // a point on a way at progress p in direction dir, off metres to the right of the middle line; the last piece is remembered (c.k)
    var smp={x:0,y:0,dx:0,dy:0,k:1};
    function pt(r,dir,p,k){var s=dir>0?p:r.L-p,cu=r.cum,n=cu.length-1;if(k<1||k>n)k=1;for(var g=0;g<n&&k<n&&cu[k]<s;g++)k++;for(g=0;g<n&&k>1&&cu[k-1]>s;g++)k--;
      var a=r.p[k-1],b=r.p[k],l=(cu[k]-cu[k-1])||1,f=(s-cu[k-1])/l,dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;smp.x=a[0]+(b[0]-a[0])*f;smp.y=a[1]+(b[1]-a[1])*f;smp.dx=dx*dir;smp.dy=dy*dir;smp.k=k;return smp}
    function setNext(c){var o=c.r.nx[D(c.dir)],l=c.lane,k=0;c.nk=0;c.nn=null;if(o&&c.bx.length&&o[0].m[l]>=0)c.nn=o[0];else if(o){var x=0,i;for(i=0;i<o.length;i++)if(o[i].m[l]>=0)x+=o[i].w;x*=R3();for(i=0;i<o.length;i++){if(o[i].m[l]<0)continue;k=i;x-=o[i].w;if(x<=0)break}c.nk=k;c.nn=o[k]}
      c.ev=c.r.ev[D(c.dir)][c.nk]}
    function intoLane(c,l){var q=l.q,i=q.length;while(i>0&&q[i-1].p<c.p)i--;q.splice(i,0,c);c.q=l}
    function unzip(c){if(c.mq){var i=c.mq.mq.indexOf(c);if(i>=0)c.mq.mq.splice(i,1);c.mq=null}}
    function leave(c){var i=c.q?c.q.q.indexOf(c):-1;if(i>=0)c.q.q.splice(i,1);c.q=null;unzip(c);while(c.bx.length)freeBox(c,0);cellOff(c.i)}
    function freeBox(c,i){var b=c.bx[i];b.j.in[b.ax]--;b.j.cnt[b.id]--;b.xl.pend--;var n=b.xl.inb.indexOf(b);if(n>=0)b.xl.inb.splice(n,1);c.bx.splice(i,1)}
    /* put a car on the road where there is room; a car that finds none stays off the road and tries again */
    function spawn(c,tries){for(var g=0;g<tries;g++){var r=spawnWay(),dir=r.oneway?1:(R3()<.5?1:-1),d=D(dir),p=R3()*r.L,l=Math.floor(R3()*r.use[d]),Q=r.Q[d][l],ok=true,i;
        for(i=0;i<r.iv[d].length&&ok;i++){var v=r.iv[d][i];if(p>v.a-1&&p<v.b+1)ok=false}if(!ok||(!r.nx[d]&&p>r.L-30))continue;if(tick)for(i=Q.q.length-1;i>=0&&ok;i--){var a=Q.q[i];if(a.p>p&&a.p<p+90&&a.v<2)ok=false}if(!ok)continue; // not into a queue
        c.r=r;c.dir=dir;c.lane=l;c.p=p;c.k=1;c.nn=null;var off=tgtOff(c,p),o=pt(r,dir,p,1),x=o.x+o.dy*off,y=o.y-o.dx*off,z=elev(r,dir>0?p:r.L-p);
        if(taken(c.i,x,y,z,o.dx,o.dy,2.5))continue;
        c.v0=r.v0*(.8+R3()*.4);c.v=c.v0*.6;c.off=off;c.a=0;c.st=0;c.hid=false;c.hold=0;c.by=-1;c.bt=0;place(c.i,x,y,z,o.dx,o.dy);intoLane(c,Q);setNext(c);return true}
      c.hid=true;return false}
    for(var i=0;i<N;i++){var c={i:i,tint:R3(),bx:[],q:null,mq:null,hid:true,brake:0,a:0,v:0,v0:0,st:0,tk:0,bt:0,wb:-9,hold:0,r:null,dir:1,lane:0,p:0,k:1,off:0,nk:0,nn:null,ev:null,ld:null,xl:null,by:-1,col:CARCOL[carColour(R3())],sz:R3()>.8?1.1:1};HL[i]=2.2*c.sz+.04;cars.push(c);iT[i*2]=.75+.5*c.tint;iT[i*2+1]=R3();spawn(c,12);if(!c.hid)c.a=1;if(i%1500===1499)yield}
    out.carCount=N;
    // instanced quad
    var qg=new THREE.InstancedBufferGeometry();qg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0]),3));qg.setIndex([0,1,2,0,2,3]);
    var aP=new THREE.InstancedBufferAttribute(iP,3),aD=new THREE.InstancedBufferAttribute(iD,4);aP.setUsage(THREE.DynamicDrawUsage);aD.setUsage(THREE.DynamicDrawUsage);
    qg.setAttribute('iPos',aP);qg.setAttribute('iDir',aD);qg.setAttribute('iTint',new THREE.InstancedBufferAttribute(iT,2));qg.instanceCount=N;
    var m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,side:THREE.DoubleSide,
      uniforms:FOGU({uCtxK:{value:1},uScale:{value:500},uDPR:{value:1},uGain:{value:1},uFar:{value:+(window.__CF||3.)}}),
      vertexShader:['#include <fog_pars_vertex>','attribute vec3 iPos;attribute vec4 iDir;attribute vec2 iTint;uniform float uScale;uniform float uDPR;uniform float uFar;uniform float uCtxK;',
        'varying vec2 vL;varying vec3 vHC;varying vec3 vTC;varying vec3 vBlob;varying float vSharp;varying vec2 vHW;varying float vBeam;',
        'void main(){vec3 d=normalize(vec3(iDir.x,0.,-iDir.y)+1e-5);vec3 r=vec3(-d.z,0.,d.x);',
        ' vec4 mc=viewMatrix*vec4(iPos,1.);float pxm=uScale/max(1.,-mc.z);vec3 vd=normalize(iPos-cameraPosition);float fs=max(.4,abs(vd.y));',
        ' float minM=1.3*uDPR/pxm/fs;float HL=max(2.3,minM*.5),HW=max(.95,minM*.5);',
        ' float beam=clamp((pxm/uDPR-1.)/2.5,0.,1.);float front=HL+11.*beam,wq=max(HW,1.7*beam);',
        ' float a=position.x>0.?front:-HL;vec3 wp=iPos+d*a+r*position.y*wq;vL=vec2(a,position.y*wq);vHW=vec2(HL,HW);',
        // which lamps face the camera: heads on cars coming toward it, tails on cars going away
        ' vec2 hz=normalize(vd.xz+1e-5);float f=dot(d.xz,hz);float wh=.05+.95*smoothstep(-.2,.6,-f),wt=.07+.93*smoothstep(-.2,.6,f);float bl=step(1.5,iDir.z);wt*=1.+1.3*(iDir.z-2.*bl);',
        ' float al=iDir.w*iTint.x*mix(uCtxK,1.,bl);vHC=vec3(1.,.86,.66)*wh*al*2.;vTC=vec3(1.,.07,.035)*wt*al*2.4;vBeam=beam*al*wh;',
        ' vSharp=smoothstep(2.,5.,pxm/uDPR)*smoothstep(.45,.95,(2.3*.95)/(HL*HW));float E=.565*(1.+uFar*(1.-vSharp));vBlob=(vHC+vTC)*E*2.5/(3.1416*HL*HW);',
        ' vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','varying vec2 vL;varying vec3 vHC;varying vec3 vTC;varying vec3 vBlob;varying float vSharp;varying vec2 vHW;varying float vBeam;',
        'float g(vec2 q,float r){return exp(-dot(q,q)/(r*r));}',
        'void main(){vec2 q=vL;vec2 sy=vec2(q.x,abs(q.y));',
        ' vec3 det=vHC*g(sy-vec2(2.3,.66),.28)+vTC*g(sy-vec2(-2.3,.64),.26);',
        ' det+=vec3(1.,.82,.6)*vBeam*.05*smoothstep(2.,4.,q.x)*(1.-smoothstep(5.,13.,q.x))*exp(-q.y*q.y/(.8+q.x*.12));',
        ' vec3 blob=vBlob*exp(-2.5*(q.x*q.x/(vHW.x*vHW.x)+q.y*q.y/(vHW.y*vHW.y)));',
        ' vec3 c=mix(blob,det,vSharp);gl_FragColor=vec4(c,1.);\n#ifdef USE_FOG\n gl_FragColor.rgb*=1.-smoothstep(0.,1.,1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth));\n#endif\n\n#include <tonemapping_fragment>\n}'].join('\n')});
    pointMats.push(m);
    var mesh=new THREE.Mesh(qg,m);mesh.frustumCulled=false;mesh.renderOrder=6;S.add(mesh);out.traffic=mesh;
    // solid bodies under the lamps for the cars near the camera
    var TB=carMesh(S,VX.LITE?500:1400,'traffic-bodies'),tcap=VX.LITE?500:1400;
    out.views.push(function(cam){var cp=cam.position,n=0;if(cp.y<1100){var R2=950*950;
      for(var i=0;i<N&&n<tcap;i++){if(iD[i*4+3]<.4)continue;var x=iP[i*3],y=iP[i*3+1],z=iP[i*3+2],dx=x-cp.x,dy=y-cp.y,dz=z-cp.z;if(dx*dx+dy*dy+dz*dz>R2)continue;
        var c=cars[i];TB.a[n*4]=x;TB.a[n*4+1]=y-.75;TB.a[n*4+2]=z;TB.a[n*4+3]=Math.atan2(iD[i*4+1],iD[i*4]);TB.b[n*4]=c.col[0];TB.b[n*4+1]=c.col[1];TB.b[n*4+2]=c.col[2];TB.b[n*4+3]=c.sz;n++}}
      TB.g.instanceCount=n;TB.ia.needsUpdate=true;TB.ib.needsUpdate=true;TB.mesh.visible=n>0});
    // simulation
    function flowing(l,from,far){ // free metres past a point of a lane before the first standing car, less the room the moving cars between will need; 1e9 = open
      var q=l.q;for(var i=q.length-1;i>=0;i--){var o=q[i];if(o.p<from)continue;if(o.p-from>far)return 1e9;if(o.v<5)return o.p-from-LEN*.5-FL.m*7;FL.m++}return -1}
    var FL={m:0};
    /* room past the far line for this car and all that are already in the box for the same lane */
    function room(c,e){var l=c.lane,i,n;for(i=0;i<e.ch.length;i++){n=e.ch[i].m[l];l=n<0?0:n}var xl=e.xr.Q[e.xd][l],from=e.xp,r=e.xr,d=e.xd,done=0;c.xl=xl;FL.m=0;
      // the next stop line within 55 m counts as the end of the road unless that box is letting this side through
      var ix=c.ev.indexOf(e),nx=c.ev[ix+1],lim=55;if(nx&&nx.a-e.b<55&&nx.a-e.b>=7){if(nx.j.nd)i=signal(nx.j.nd,nx.ax,T)!==0||signal(nx.j.nd,nx.ax,T+7)!==0;else{i=false;for(var u=0,w=nx.j.cnt.length;u<w;u++)if(nx.j.cf[nx.id*w+u]&&(nx.j.cnt[u]>0||T-nx.j.w1[u]<.6))i=true}if(i)lim=nx.a-e.b}
      for(var h=0;h<5&&done<lim;h++){var f=flowing(r.Q[d][l],from,lim-done);if(f>=1e8)break;if(f!==-1)return f+done>=7*(xl.pend+1);done+=r.L-from;from=-20;n=r.nx[d];if(!n)return true;l=Math.max(0,n[0].m[l]);
        // the lane runs into another one there: there must be room before the join, or hardly anybody else making for it
        var z=n[0].r.Q[D(n[0].dir)][l];if(z.zip){if(done>=7*(xl.pend+FL.m+1))return true;if(z.mq.length>1+xl.pend)return false}
        r=n[0].r;d=D(n[0].dir)}
      return lim>=55||lim>=7*(xl.pend+FL.m+1)}
    /* may the car go into the box now? */
    function mayGo(c,e){var j=e.j,id=e.id,n=j.cnt.length,i;
      if(j.nd&&(signal(j.nd,e.ax,T)!==0||j.in[1-e.ax]>0))return false;
      if(!room(c,e))return false;
      if(T-j.w1[id]>.6)j.w0[id]=T;j.w1[id]=T; // since when this side has been asking
      for(i=0;i<n;i++)if(j.cf[id*n+i]&&(j.cnt[i]>0||(T-j.w1[i]<.6&&T-j.w0[i]>14&&j.w0[i]<j.w0[id])))return false;
      return true}
    function boxes(c,gap){var E=c.ev,p=c.p,i,k,e,d,held;
      for(i=0;i<E.length;i++){e=E[i];d=e.a-p;if(d<-.5)continue;if(d>60)break;held=false;for(k=0;k<c.bx.length;k++)if(c.bx[k].j===e.j)held=true;if(held)continue;
        // the car ahead in the lane has not gone in yet: just follow it
        if(c.ld&&c.ld.p<e.a&&!c.ld.bx.some(function(b){return b.j===e.j}))return gap;
        var near=d<=c.v*c.v/6.4+4.6,ok=mayGo(c,e),last=i,xs=[c.xl];
        // a second box right behind the first: both or neither
        for(k=i+1;ok&&k<E.length&&k<i+4&&E[k].a-E[k-1].b<7;k++){ok=mayGo(c,E[k]);last=k;xs.push(c.xl)}
        if(!ok){if(last>i)e.j.w1[e.id]=-99;c.wb=tick;return Math.min(gap,d-1.5)}
        if(!near)return gap;
        // lanes that run together in the box: go in only when the gap for this car is there, so that no car stands inside waiting for one
        for(k=0,held=e.b-p+2.6;c.st<25&&k<xs[0].inb.length;k++){var q=xs[0].inb[k];if(q.j===e.j&&q.c.q!==c.q&&q.rem>held-LEN-2&&q.rem<held+9)return Math.min(gap,d-1.5)}
        for(k=i;k<=last;k++){var x=xs[k-i];E[k].j.in[E[k].ax]++;E[k].j.cnt[E[k].id]++;E[k].j.w0[E[k].id]=T;x.pend++;c.bx.push({j:E[k].j,ax:E[k].ax,id:E[k].id,rem:E[k].b-p+2.6,xl:x,c:c});x.inb.push(c.bx[c.bx.length-1])}
        i=last}
      return gap}
    function move(c,dt){var lost=c.st>150||c.bt>14,r=c.r,d=D(c.dir),p=c.p,gap=1e9,i,o,b,q,rest=r.L-p,stat=c.v<.05;
      if(c.ld)gap=c.ld.p-p-LEN;
      else if(c.nn){ // first in its lane: the last car of the lane it runs into, a few ways ahead
        var n=c.nn,l=c.lane,far=rest;
        for(i=0;n&&i<6&&far<75;i++){l=Math.max(0,(i?n.m[l]:n.m[l]));q=n.r.Q[D(n.dir)][l].q;if(q.length){gap=far+q[q.length-1].p-LEN;break}far+=n.r.L;o=n.r.nx[D(n.dir)];n=o&&o[0]}
        o=r.nx[d];if(o.length>1&&rest<40)for(i=0;i<o.length;i++){if(o[i]===c.nn||o[i].m[c.lane]<0)continue;q=o[i].r.Q[D(o[i].dir)][o[i].m[c.lane]];b=Math.max(7,q.sep);q=q.q;if(q.length&&q[q.length-1].p<b)gap=Math.min(gap,rest+q[q.length-1].p-LEN)}}
      if(c.q.sib&&p<c.q.sep)for(i=0;i<c.q.sib.length;i++){q=c.q.sib[i].q;for(b=q.length-1;b>=0;b--){o=q[b];if(o.p<p||(o.p===p&&o.i<c.i))continue;if(o.p<c.q.sep)gap=Math.min(gap,o.p-p-LEN);break}}
      // merging lanes take turns
      if(c.nn&&rest<170){var z=c.nn.r.Q[D(c.nn.dir)][c.nn.m[c.lane]];if(z&&z.zip&&rest<z.dc+30){if(c.mq!==z){unzip(c);z.mq.push(c);c.mq=z}
        for(i=0;i<z.mq.length;i++){o=z.mq[i];if(o===c||o.q===c.q)continue;var od=o.r.L-o.p;if(o.st>2&&(od>z.dc||tick-o.wb<2))continue;if(od<rest||(od===rest&&o.i<c.i))gap=Math.min(gap,rest-od-LEN+.6*Math.max(0,od-z.dc))}}}
      if(c.st>1)for(i=c.bx.length-1;i>=0;i--)if(c.bx[i].rem<3.5)freeBox(c,i); // stands past the far line: the box is free
      gap=boxes(c,gap);
      // in a box: cars bound for the same lane keep behind each other, whatever lane they came from
      for(i=0;i<c.bx.length;i++){b=c.bx[i];q=b.xl.inb;for(var g=0;g<q.length;g++){o=q[g];if(o.c!==c&&o.j===b.j&&(o.rem<b.rem||(o.rem===b.rem&&o.c.i<c.i)))gap=Math.min(gap,b.rem-o.rem-LEN)}}
      var vt=Math.min(c.v0,Math.sqrt(Math.max(0,6.4*(gap-1.8))));c.brake=vt<c.v-.3||c.v<.6?1:0;
      if(vt<c.v)c.v=Math.max(vt,c.v-8*dt);else c.v=Math.min(vt,c.v+2.4*dt);if(gap<.3)c.v=0;
      var ds=Math.min(c.v*dt,Math.max(0,gap-.25));
      if(!c.nn&&rest<25)c.a=Math.max(0,c.a-dt*1.2);else if(lost)c.a=Math.max(0,c.a-dt*1.2);else c.a=Math.min(1,c.a+dt*1.5);
      if(c.a<=0&&(lost||!c.nn)){if(lost)out.unstuck=(out.unstuck||0)+1;leave(c);spawn(c,3);return}
      if(ds<1e-4){c.v=0;c.st+=dt;c.by=-1;c.bt=0;return}
      /* the new place; if it is taken, try it once without the sideways move and once moving a little away from the other car */
      var over=p+ds>=r.L&&c.nn,ease=c.hold>0?0:Math.min(1,ds*.14),t=tgtOff(c,p+ds),lat=clamp((t-c.off)*ease,-.3*ds,.3*ds),np,nr,dir,lane,off,k,s,x,y,hx,hy,zz,ax,ay,hit=0;
      for(var g2=0;g2<3;g2++){np=p+ds;nr=r;dir=c.dir;lane=c.lane;off=c.off+lat;s=pt(r,dir,np,c.k);x=s.x+s.dy*off;y=s.y-s.dx*off;
        if(over){nr=c.nn.r;dir=c.nn.dir;lane=Math.max(0,c.nn.m[c.lane]);k=dir>0?1:nr.p.length-1;s=pt(nr,dir,0,k);ax=x-s.x;ay=y-s.y;np=clamp(ax*s.dx+ay*s.dy,-14,Math.min(14,nr.L*.8));s=pt(nr,dir,np,k);ax=x-s.x;ay=y-s.y;off=ax*s.dy-ay*s.dx;x=s.x+s.dy*off;y=s.y-s.dx*off}
        var he=Math.min(1,ds*.3);hx=HX[c.i]+(s.dx-HX[c.i])*he;hy=HY[c.i]+(s.dy-HY[c.i])*he;var hl=Math.hypot(hx,hy);if(hl<.2){hx=s.dx;hy=s.dy}else{hx/=hl;hy/=hl}
        zz=elev(nr,dir>0?np:nr.L-np);hit=taken(c.i,x,y,zz,hx,hy,0);if(!hit)break;
        if(!g2)lat=0;else if(g2===1){var rs=(PX[hit-1]-x)*s.dy-(PY[hit-1]-y)*s.dx;lat=(rs>0?-1:1)*.25*ds;if(Math.abs(c.off+lat-t)>2.2)break}}
      if(hit){c.v=0;c.brake=1;c.st+=dt;c.by=hit-1;o=cars[hit-1];if(o.bt>0||(o.q!==c.q&&!(c.nn&&c.nn.r===o.r)))c.bt+=dt;
        // two cars nose to nose where lanes run together: one of them backs up a little and lets the other through
        if((o.by===c.i?c.i<o.i:o.by<0&&o.st>2&&o.r===r&&o.q!==c.q)&&c.bt>1.5&&c.bt<6&&p>.5){np=p-.8*dt;s=pt(r,c.dir,np,c.k);x=s.x+s.dy*c.off;y=s.y-s.dx*c.off;if(!taken(c.i,x,y,PZ[c.i],HX[c.i],HY[c.i],0)){place(c.i,x,y,PZ[c.i],HX[c.i],HY[c.i]);c.p=np;for(i=0;i<c.bx.length;i++)c.bx[i].rem+=.8*dt}}
        return}
      c.st=0;c.by=-1;c.bt=0;k=s.k;place(c.i,x,y,zz,hx,hy);
      if(over){c.hold=c.nn.hold||0;q=c.q.q;i=q.indexOf(c);if(i>=0)q.splice(i,1);unzip(c);c.r=nr;c.dir=dir;c.lane=lane;c.p=np;c.v0=c.v0/r.v0*nr.v0;intoLane(c,nr.Q[D(dir)][lane]);setNext(c)}
      if(c.hold>0)c.hold-=ds;
      c.p=np;c.off=off;c.k=k;
      for(i=c.bx.length-1;i>=0;i--){c.bx[i].rem-=ds;if(c.bx[i].rem<=0)freeBox(c,i)}}
    var lanesAll=[];ways.forEach(function(r){r.Q.forEach(function(q){q.forEach(function(l){lanesAll.push(l)})})});
    function step(dt){T+=dt;tick++;var i,k,q,c,n;
      for(i=0,n=lanesAll.length;i<n;i++){q=lanesAll[i].q;if(!q.length)continue;
        for(k=0;k<q.length;){c=q[k];if(c.tk===tick){k++;continue}c.tk=tick;c.ld=k?q[k-1]:null;move(c,dt);if(q[k]===c)k++}}
      for(i=0,n=cars.length;i<n;i++)if(cars[i].hid)spawn(cars[i],1);
      write()}
    /* VDM (our pages, VX.TRAFFIC_EDGE = [from, to] metres inside the box): cars fade out toward the box edge, where the streamed traffic takes over */
    var TE=VX.TRAFFIC_EDGE||null;
    function write(){
      for(var i=0;i<N;i++){var c=cars[i];if(c.hid){iD[i*4+3]=0;continue}
        var x=PX[i],y=PY[i];iP[i*3]=x;iP[i*3+1]=PZ[i]+.75;iP[i*3+2]=-y;
        iD[i*4]=HX[i];iD[i*4+1]=HY[i];iD[i*4+2]=(c.brake||0)+(c.r.blvd?2:0);iD[i*4+3]=c.a*(TE?VX.smooth(TE[0],TE[1],Math.min(x-bxT.x0,bxT.x1-x,y-bxT.y0,bxT.y1-y)):1)}
      aP.needsUpdate=true;aD.needsUpdate=true}
    yield;for(var w=0;w<60;w++){step(.25);if(w%2)yield} // settle into queues and gaps
    /* VDM (balanced and light levels, app/PERFORMANCE.md): the traffic is worked out every 2nd frame from 2.5 km camera distance and
       every 4th from 6 km, with the time of the frames left out (at most 0.12 s), so a car moves less than about half a screen pixel
       between updates: about 3 ms a frame on a slow processor saved. Full level, pictures and &cuts=0: every frame as before. */
    var tAcc=0,tN=0,tCut=!/[?&]cuts=0(&|$)/.test(location.search);
    out.updaters.push(function(t,dt){var k=1;if(tCut&&VX.TIER&&VX.TIER!=='full'&&!VX.TEST){var d=VX.rig?VX.rig.dist:0;k=d>6000?4:d>2500?2:1}
      tAcc+=Math.min(dt,.05);if(++tN<k)return;tN=0;step(Math.min(tAcc,.12));tAcc=0});
  }

  /* ---------------- buildings ---------------- */
  function* buildings(S,data,out,placeIdx,grow){
    var KIND={hotel:0,casino:1,parking:2,retail:3,arena:4,convention:5,other:6};
    function mkB(n){return {pos:new Buf(n),nor:new Buf(n),col:new Buf(n),inf:new Buf(n),msc:new Buf(n),line:new Buf(1<<10),lcol:new Buf(1<<10)}}
    var bufs=[mkB(1<<18),null];
    // context buildings in spatial chunks (3 x 5 over the box, so the low-wall LOD can drop them near the closer opening view), each with roofs and tall walls first, then low walls:
    // far chunks draw only the first part (low walls are a pixel or two there)
    var bxB=out.bbox,CHX=3,CHY=5,TALL=VX.LITE?40:14,chunks=[];for(var ci=0;ci<CHX*CHY;ci++)chunks.push([mkB(1<<15),mkB(1<<15)]);
    function chunkOf(o){var c=centroid(o),i=clamp(Math.floor((c[0]-bxB.x0)/(bxB.x1-bxB.x0)*CHX),0,CHX-1),j=clamp(Math.floor((c[1]-bxB.y0)/(bxB.y1-bxB.y0)*CHY),0,CHY-1);return chunks[j*CHX+i]}
    var pickBufs={},index=[],ctxCol=new THREE.Color(.6,.55,.5),extB={},ctxList=[];
    var list=data.buildings||[],RREP=(window.StripResorts&&window.StripResorts.replaces)||[];
    for(var bi=0;bi<list.length;bi++){if(bi%200===199)yield;
      var b=list[bi];if(!b||b.hero)continue;var o=cleanRing(b.p);if(!o)continue;o=orient(o,true);if(!b.place)o=simplifyRing(o,.7);
      // a plain block that stands where a resort file builds the real thing (StripResorts.replaces: [{ring, why}]) is left out
      if(!b.place&&RREP.length){var rc0=centroid(o);if(RREP.some(function(z){return inRing(rc0,z.ring)}))continue}
      var holes=(b.holes||[]).map(cleanRing).filter(Boolean).map(function(h){return orient(h,false)});
      var base=Math.max(0,num(b.b,0)),top=num(b.h,0);if(!(top>0))top=base+(b.kind==='parking'?12:9);if(top<base+1)top=base+3;
      var pi=(b.place&&placeIdx[b.place]!=null)?placeIdx[b.place]:-1,pl=pi>=0?out.places[pi]:null;
      var kc=KIND[b.kind];if(kc==null)kc=6;if(pl&&pl.kind==='construction')kc=7;
      var CB=pl?null:chunkOf(o),B=pl?bufs[0]:CB[0],col=pl?pl.col:ctxCol,seed=(VX.hash(bi)%997)/997,ext=!!(pl&&RBLD[pl.id]),rax=0;
      if(!pl){var A=polyArea(o,holes),H=top-base,hs=(VX.hash(bi*7+1)%1000)/1000,bk=b.kind;
        kc=bk==='parking'?4:bk==='retail'?3:bk==='hotel'?7:(bk==='casino'||bk==='arena'||bk==='convention')?3:
          H>=30?(hs<.55?2:1):(A>2500&&H<14)?5:(H<7&&A<450)?6:(H>=8&&A<4000)?(hs<.62?1:2):3;
        var bl=0;for(var ri=0;ri<o.length;ri++){var ra=o[ri],rc=o[(ri+1)%o.length],rl=Math.hypot(rc[0]-ra[0],rc[1]-ra[1]);if(rl>bl){bl=rl;rax=Math.atan2(rc[1]-ra[1],rc[0]-ra[0])}}
        ctxList.push({o:o,h:holes,top:top,base:base,A:A,k:kc,seed:seed})}
      // buildings with a known look (LOOKS), found by where they stand
      var KL=pl?null:knownLook(o,top-base);if(KL){kc=KL.kind;if(KL.top)top=KL.top}
      if(ext)(extB[pl.id]||(extB[pl.id]=[])).push(Object.assign({i:bi},b));
      function V(buf,x,y,z,nx,ny,nz,u,roof){if(buf)buf.push(x,y,z);if(ext)return;B.pos.push(x,y,z);B.nor.push(nx,ny,nz);B.col.push(col.r,col.g,col.b);B.inf.push(pi,kc,base,top);B.msc.push(u,seed,roof)}
      var pb=null;if(pl){pb=pickBufs[pi]||(pickBufs[pi]=new Buf(4096))}
      if(KL&&KL.lean)leanTower(o,base,top,KL.lean,rax,function(x,y,z,nx,ny,nz,u,roof){V(null,x,y,z,nx,ny,nz,u,roof)});else{
      // roof
      var t=tri(o,holes),rf=pl?1:2;
      // big flat context roofs get a 1.6 m parapet strip (2 triangles an edge) so the shader can draw the coping and its shadow
      if(!pl&&!holes.length&&A>1400&&o.length<=24){var ins=insetRing(o,1.6);if(ins){for(var ii=0;ii<o.length;ii++){var o0=o[ii],o1=o[(ii+1)%o.length],i0=ins[ii],i1=ins[(ii+1)%o.length];
        V(pb,o0[0],top,-o0[1],0,1,0,rax,1);V(pb,o1[0],top,-o1[1],0,1,0,rax,1);V(pb,i1[0],top,-i1[1],0,1,0,rax,2);
        V(pb,o0[0],top,-o0[1],0,1,0,rax,1);V(pb,i1[0],top,-i1[1],0,1,0,rax,2);V(pb,i0[0],top,-i0[1],0,1,0,rax,2)}t=tri(ins,[])}}
      for(var i=0;i<t.length;i+=2)V(pb,t[i],top,-t[i+1],0,1,0,rax,rf);
      // walls
      if(CB&&top-base<TALL)B=CB[1];
      [o].concat(holes).forEach(function(r){var u=0;for(var i=0;i<r.length;i++){var a=r[i],c=r[(i+1)%r.length],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy);if(l<.05)continue;
        var nx=dy/l,ny=-dx/l; // outward in data space (CCW outer / CW holes)
        var NX=nx,NZ=-ny;
        // A0 B0 B1 / A0 B1 A1, wound so that the front face points outward
        V(pb,a[0],base,-a[1],NX,0,NZ,u,0);V(pb,c[0],base,-c[1],NX,0,NZ,u+l,0);V(pb,c[0],top,-c[1],NX,0,NZ,u+l,0);
        V(pb,a[0],base,-a[1],NX,0,NZ,u,0);V(pb,c[0],top,-c[1],NX,0,NZ,u+l,0);V(pb,a[0],top,-a[1],NX,0,NZ,u,0);
        u+=l}});}
      if(pl){for(var q=0;q<o.length;q++)grow(pl,o[q][0],o[q][1],top);pl.rings.push({o:o,top:top})}
      var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;o.forEach(function(p){if(p[0]<mnx)mnx=p[0];if(p[0]>mxx)mxx=p[0];if(p[1]<mny)mny=p[1];if(p[1]>mxy)mxy=p[1]});
      index.push({o:o,h:holes,top:top,x0:mnx,y0:mny,x1:mxx,y1:mxy});
    }
    // fix triangle winding once (walls written A0 B0 B1 assume outward normal; verify a sample and flip all if needed)
    var mats=[];
    function cat(a,b,k){var x=a[k].arr(),y=b?b[k].arr():new Float32Array(0),z=new Float32Array(x.length+y.length);z.set(x);z.set(y,x.length);return z}
    var ctxMat=null,lodD=VX.LITE?1700:2700,_cv=new THREE.Vector3();
    /* VDM: the very material of the ordinary buildings, shared, so a building drawn outside the box (a streamed tile) is lit,
       hazed, dimmed and zoom-faded by the same uniforms as the ones inside it (app/base/LOOK.md) */
    VX.ctxBuildingMat=function(){return ctxMat||(ctxMat=ctxBuildingMat())};
    /* VDM: the far cut is for the eye only. The sun's cameras (js/core.js; the only orthographic ones that draw the scene) stand 3 to 6 km
       off, so every low building was sent to the shadow maps as a bare roof with no walls: its shadow lay loose on the ground, metres from
       its feet, and the building seemed to hover (2026-12-23) */
    function ctxLod(r,sc,cam){var g=this.geometry,L=g.userData.lod,bs=g.boundingSphere;var d=cam.isOrthographicCamera?0:cam.position.distanceTo(bs.center)-bs.radius;g.drawRange.count=d>lodD?L:Infinity}
    chunks.forEach(function(C){bufs.push(C)});
    var finishBuf=function(B,k){if(!B)return;var B2=null;if(k>1){B2=B[1];B=B[0]}if(!B.pos.n&&!(B2&&B2.pos.n))return;
      var P=cat(B,B2,'pos'),N=cat(B,B2,'nor');flipToNormals(P,N);
      var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));
      g.setAttribute('aCol',new THREE.BufferAttribute(cat(B,B2,'col'),3));g.setAttribute('aInfo',new THREE.BufferAttribute(cat(B,B2,'inf'),4));g.setAttribute('aMisc',new THREE.BufferAttribute(cat(B,B2,'msc'),3));
      g.computeBoundingSphere();var m;if(k===0)m=buildingMat(true);else{m=ctxMat||(ctxMat=ctxBuildingMat())}if(mats.indexOf(m)<0)mats.push(m);var mesh=new THREE.Mesh(g,m);S.add(mesh);
      if(B2){g.userData.lod=B.pos.n/3;mesh.onBeforeRender=ctxLod;mesh.name='context'}
      if(B.line.n){var lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(B.line.arr()),3));lg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(B.lcol.arr()),3));
        var lm=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:k===0?1:.8,depthWrite:false});var ls=new THREE.LineSegments(lg,lm);ls.renderOrder=3;S.add(ls)}};
    for(var fb=0;fb<bufs.length;fb++){yield;finishBuf(bufs[fb],fb)}yield;
    // pick meshes, one per place (not rendered)
    var pickMat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
    Object.keys(pickBufs).forEach(function(k){var pl=out.places[+k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pickBufs[k].arr()),3));g.computeBoundingSphere();g.computeBoundingBox();
      var m=new THREE.Mesh(g,pickMat);m.userData.place=pl.id;m.updateMatrixWorld();pl.pick.push(m);out.pick.push(m)});
    if(VX.SAVE)[].concat.apply([],bufs.map(function(x){return Array.isArray(x)?x:[x]})).concat([pickBufs]).forEach(function(B){for(var k in B)if(B[k]&&B[k].a)B[k].a=null}); // VDM: phones: the lists the shapes were made from (about 45 MB)
    return {mats:mats,index:index,ext:extB,ctxList:ctxList};
  }
  /* Two places beside Crystals that the data knows only as plain blocks (2026-12-23), found by a point on the map inside them:
     - the two Veer towers: 37 floors, 473 feet (144.2 m), each leaning 5 degrees, the two in opposite directions; a checkerboard of
       yellow and clear panes, sun shades at every floor on the east, south and west sides (adamson-associates.com, the architect of
       record; photographs of 2010, 2015 and 2019). The east tower leans north, the west one south, read off the photographs.
     - the low roof on Harmon: dark seamed steel (photograph of 2010-03-06). */
  function knownLook(o,H){var L=[{x:-167,y:-842,lo:100,hi:170,kind:9,top:144.2,lean:Math.tan(5*PI/180)},{x:-225,y:-843,lo:100,hi:170,kind:9,top:144.2,lean:-Math.tan(5*PI/180)},{x:-200,y:-718,lo:0,hi:10,kind:10}];
    for(var i=0;i<L.length;i++)if(H>=L[i].lo&&H<=L[i].hi&&inRing([L[i].x,L[i].y],o))return L[i];return null}
  /* a tower whose walls slide north by lean metres a metre of height (south when negative); the top 6 m are an open screen round a
     sunk roof. put(x,y,z, nx,ny,nz, u, roof) takes one corner */
  function leanTower(o,base,top,lean,rax,put){var deck=top-6;
    function q(p,y,n,u){put(p[0],y,-(p[1]+lean*(y-base)),n[0],n[1],n[2],u,0)}
    function wall(a,c,y0,y1,n,u0,u1){q(a,y0,n,u0);q(c,y0,n,u1);q(c,y1,n,u1);q(a,y0,n,u0);q(c,y1,n,u1);q(a,y1,n,u0)}
    var t=tri(o,[]),u=0;for(var i=0;i<t.length;i+=2)put(t[i],deck,-(t[i+1]+lean*(deck-base)),0,1,0,rax,2);
    for(var j=0;j<o.length;j++){var a=o[j],c=o[(j+1)%o.length],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy);if(l<.05)continue;
      var nx=dy/l,ny=-dx/l,k=1/Math.hypot(1,ny*lean),n=[nx*k,-ny*lean*k,-ny*k];
      wall(a,c,base,top,n,u,u+l);wall(a,c,deck,top,[-n[0],-n[1],-n[2]],u,u+l);u+=l}}
  /* a CCW ring moved inward by w; null when the result is not clean (concave notches, slivers) */
  function insetRing(o,w){var n=o.length,r=[];for(var i=0;i<n;i++){var a=o[(i+n-1)%n],b=o[i],c=o[(i+1)%n],d1x=b[0]-a[0],d1y=b[1]-a[1],d2x=c[0]-b[0],d2y=c[1]-b[1],l1=Math.hypot(d1x,d1y),l2=Math.hypot(d2x,d2y);if(l1<3*w||l2<3*w)return null;
      var n1x=-d1y/l1,n1y=d1x/l1,n2x=-d2y/l2,n2y=d2x/l2,bx=n1x+n2x,by=n1y+n2y,bl=Math.hypot(bx,by);if(bl<.3)return null;bx/=bl;by/=bl;var k=w/Math.max(.35,bx*n1x+by*n1y);if(k>3*w)return null;
      var q=[b[0]+bx*k,b[1]+by*k];if(!inRing(q,o))return null;r.push(q)}
    var a0=ringArea(o),a1=ringArea(r);if(!(a1>0)||a1<a0*.5)return null;return r}
  function flipToNormals(P,N){for(var i=0;i<P.length;i+=9){var ax=P[i],ay=P[i+1],az=P[i+2],bx=P[i+3]-ax,by=P[i+4]-ay,bz=P[i+5]-az,cx=P[i+6]-ax,cy=P[i+7]-ay,cz=P[i+8]-az;
      var nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx;if(nx*N[i]+ny*N[i+1]+nz*N[i+2]<0){for(var j=0;j<3;j++){var t=P[i+3+j];P[i+3+j]=P[i+6+j];P[i+6+j]=t}}}}

  function buildingMat(isPlace){
    var m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0});
    var u={uHover:{value:-9},uFocus:{value:-9},uDim:{value:0},uTime:{value:0},uRoofK:{value:+(window.__RK||1)},uLM:{value:LMAP.tex},uLMBox:{value:LMAP.box}};m.userData.u=u;
    m.onBeforeCompile=function(sh){
      Object.keys(u).forEach(function(k){sh.uniforms[k]=u[k]});
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aCol;attribute vec4 aInfo;attribute vec3 aMisc;varying vec3 vCol;varying vec4 vInfo;varying vec3 vMisc;varying vec3 vWP;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvCol=aCol;vInfo=aInfo;vMisc=aMisc;vWP=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uHover;uniform float uFocus;uniform float uDim;uniform float uTime;uniform float uRoofK;varying vec3 vCol;varying vec4 vInfo;varying vec3 vMisc;varying vec3 vWP;\n'+GLSL_HASH+GLSL_LM+
        'float box(vec2 f,vec2 lo,vec2 hi){return step(lo.x,f.x)*step(f.x,hi.x)*step(lo.y,f.y)*step(f.y,hi.y);}\n')
      .replace('#include <emissivemap_fragment>',['#include <emissivemap_fragment>',
        '{float pI=vInfo.x,kind=vInfo.y,base=vInfo.z,top=vInfo.w,u=vMisc.x,seed=vMisc.y,roof=vMisc.z;',
        ' bool isP=pI>-.5;float hot=(abs(pI-uHover)<.5||abs(pI-uFocus)<.5)?1.:0.;float dim=uDim*(1.-hot);',
        ' vec3 acc=vCol;vec3 E=vec3(0.);vec3 D;',
        ' float hgt=vWP.y-base,H=max(top-base,1.),rel=clamp(hgt/H,0.,1.);',
        ' if(roof>.5){',
        '  float rv=.7+.6*h21(vec2(seed*91.,seed*17.));vec3 rt=mix(vec3(.085,.088,.095),vec3(.11,.1,.088),h21(vec2(seed*53.,3.)));if(h21(vec2(seed*7.,11.))>.75)rt*=1.6;D=rt*rv*uRoofK;',
        // low roofs: small mechanical units in a loose grid
        '  if(H<18.){vec2 q=vWP.xz/6.5;vec2 qi=floor(q),qf=fract(q);float pr=h21(qi+seed*11.);float bx=box(qf,vec2(.3,.3),vec2(.62,.7))*step(.86,pr);float fq=fwidth(q.x);D+=vec3(.035,.036,.04)*bx*(1.-smoothstep(.15,.5,fq));}',
        // rooftop plant: grey boxes in a loose grid on bigger roofs
        '  {vec2 q=vWP.xz/9.;vec2 qi=floor(q),qf=fract(q);float pr=h21(qi+seed*7.);float bx=box(qf,vec2(.2,.25),vec2(.75,.7))*step(.72,pr)*step(18.,H);D+=vec3(.03,.032,.036)*bx;E+=vec3(1.,.7,.4)*.015*bx*step(.93,pr);}',
        '  E+=rt*rv*(.1+lmap(vec2(vWP.x,-vWP.z))*.35);',
        '  vec2 g=vWP.xz/6.;vec2 id=floor(g);vec2 f=fract(g)-.5;float r=h21(id+seed*13.);float fw=fwidth(g.x);',
        '  float re=max(.09,fw*.7);float dotm=ls(re,re*.3,length(f))*(.0081/(re*re));',
        '  if(r>.985)E+=vec3(.15,1.,.8)*dotm*1.4;else if(r>.965)E+=vec3(1.,.6,.3)*dotm*1.1;',
        '  if(isP)E+=vec3(dot(acc,vec3(.3,.5,.2)))*.01;',
        ' }else{',
        '  vec2 g=vec2(u/2.6,(hgt-4.)/3.2);vec2 id=floor(g);vec2 f=fract(g);float fw=max(fwidth(g.x),fwidth(g.y));float far=smoothstep(.3,.9,fw);',
        '  float win=box(f,vec2(.16,.25),vec2(.84,.8))*step(0.,hgt-4.)*step(hgt,H-2.);',
        '  float lit=h21(id+seed*31.);',
        '  bool tower=isP&&kind<6.5&&(kind<.5||H>38.);',
        '  if(tower){', // untagged towers: dark reflective glass, slab lines, a lit crown, ~4% single warm rooms (fading to their mean)
        '   D=vec3(.012,.015,.02);vec3 Vv=normalize(vViewPosition);float frs=.06+.94*pow(1.-clamp(abs(dot(normal,Vv)),0.,1.),4.);',
        '   vec3 sky=mix(vec3(.09,.07,.075),vec3(.03,.045,.1),rel);float fhh=max(fwidth(hgt),1e-3);',
        '   float slab=clamp((.25-abs((fract(hgt/3.6)-.5)*3.6))/fhh+.5,0.,1.);slab=mix(slab,.14,smoothstep(.3,1.,fhh/3.6));',
        '   float rm=step(.96,h21(floor(vec2(u/4.,hgt/3.6))+seed*3.));rm=mix(rm,.04,smoothstep(.3,.9,max(fwidth(u/4.),fhh/3.6)));',
        '   E+=sky*frs*1.6+vec3(.5,.55,.6)*.035*slab+vec3(1.,.8,.55)*.7*rm*step(4.,hgt)*step(hgt,H-3.)+vec3(.9,.95,1.)*1.4*smoothstep(H-2.5,H-.6,hgt);',
        '  }else if(kind>1.5&&kind<2.5){', // parking structure: floors of cool light
        '   D=vec3(.014,.014,.017);float lv=fract(hgt/3.1);float band=smoothstep(.42,.5,lv)*ls(.92,.84,lv);',
        '   float bp=mix(band,.42,far);E+=vec3(.75,.85,1.)*bp*.28+(isP?acc*.05:vec3(0.));',
        '  }else if(isP&&kind<6.5){', // podium / casino / arena: dark with bright edges and a sign band
        '   D=vec3(.016,.016,.019);float sb=smoothstep(.0,.25,hgt-(H-2.4))*smoothstep(.0,.25,(H-.9)-hgt);',
        '   E+=acc*(1.2*sb+.6*exp(-hgt/3.)+.12);E+=acc*.25*ls(.5,.0,abs(hgt-H+.3));',
        '   E+=mix(acc,vec3(1.,.8,.55),.5)*mix(win*step(.6,lit)*.7,.12,far)*step(8.,H);',
        '  }else{', // context: quiet, a few warm windows
        '   D=vec3(.02,.02,.024);float wl=lit>.82?(.35+.4*h21(id+3.)):0.;E+=vec3(1.,.72,.42)*mix(win*wl,.045,far)*.9+vec3(.006,.006,.008);',
        // parapet coping catching the light, a thin line at the top of the wall
        '   float fh=max(fwidth(hgt),.02);float cw=max(.22,fh);E+=vec3(.9,.8,.66)*.05*ls(cw,cw*.4,abs(H-hgt-.3))*.22/cw;',
        // loading docks on some long low walls: dark doors with a small lamp over each
        '   if(H<16.&&kind>5.5&&far<.9){float blk=h21(vec2(floor(u/36.),seed*17.));if(blk>.7){float fd=fract(u/5.);float door=step(.18,fd)*step(fd,.82)*step(.3,hgt)*step(hgt,4.3);D*=1.-.55*door;E*=1.-.8*door;',
        '    float lx=(fd-.5)*5.;float lr=max(.25,max(fwidth(u),fh));E+=vec3(1.,.72,.42)*.9*ls(lr,lr*.3,length(vec2(lx,hgt-4.9)))*.0625/(lr*lr)*(1.-far);}}',
        // lit sign bands on shops and on commercial buildings facing the arterials
        '   {vec3 lw=lmap(vec2(vWP.x,-vWP.z));float art=dot(lw,vec3(.3,.5,.2));float sg=h21(vec2(seed*29.,5.));',
        '    if(H<22.&&sg>.5&&(kind>2.5&&kind<3.5||art>.025)){float sb=smoothstep(.0,.15,hgt-(H-2.4))*smoothstep(.0,.15,(H-1.)-hgt);vec3 hc=sg>.85?vec3(.3,.7,1.):sg>.72?vec3(1.,.35,.25):vec3(1.,.8,.55);E+=hc*sb*.55*(.6+.4*h21(vec2(floor(u/9.),seed)));}}',
        '  }',
        ' }',
        ' if(roof<.5){vec3 lmv=lmap(vec2(vWP.x,-vWP.z));E+=lmv*(.55*exp(-hgt/7.)+.08);}',
        ' if(hot>.5){if(roof<.5){E*=1.9;E+=vec3(.05);}else{E+=vec3(.06);}}',
        ' E*=1.-dim*.6;D*=1.-dim*.5;',
        ' diffuseColor.rgb=D;totalEmissiveRadiance=E;}'].join('\n'));
    };
    m.customProgramCacheKey=function(){return 'bld'};
    return m;
  }

  /* glow on a place's footprints when hovered or focused */
  function placeGlow(S,pl){
    var g=new THREE.Group();var tb=new Buf(4096),lb=new Buf(2048);
    pl.rings.forEach(function(r){var t=tri(r.o,[]);for(var i=0;i<t.length;i+=2)tb.push(t[i],.6,-t[i+1]);
      for(var i2=0;i2<r.o.length;i2++){var a=r.o[i2],c=r.o[(i2+1)%r.o.length];lb.push(a[0],r.top+.6,-a[1],c[0],r.top+.6,-c[1],a[0],.8,-a[1],c[0],.8,-c[1])}});
    var c=new THREE.Color(1,.93,.82).multiplyScalar(.75);
    if(tb.n){var gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(tb.arr()),3));
      var m=new THREE.Mesh(gg,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.userData.op=.45;m.renderOrder=-9;g.add(m)}
    if(lb.n){var lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(lb.arr()),3));
      var l=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:c.clone().multiplyScalar(1.6),transparent:true,opacity:0,depthWrite:false,fog:false}));l.userData.op=1;l.renderOrder=4;g.add(l)}
    g.visible=false;g.userData.t=0;S.add(g);return g}

  /* a point surely inside a ring: the middle of its largest triangle */
  function insidePoint(o){var t=tri(orient(o,true),[]),best=0,p=centroid(o);for(var i=0;i<t.length;i+=6){var a=Math.abs((t[i+2]-t[i])*(t[i+5]-t[i+1])-(t[i+3]-t[i+1])*(t[i+4]-t[i]));if(a>best){best=a;p=[(t[i]+t[i+2]+t[i+4])/3,(t[i+1]+t[i+3]+t[i+5])/3]}}return p}
  /* how much of a pool (0..1) lies over a building's roof: a 16 x 16 grid of points over the pool */
  function poolOver(o,b){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,n=0,k=0;o.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
    for(var i=0;i<16;i++)for(var j=0;j<16;j++){var p=[x0+(i+.5)/16*(x1-x0),y0+(j+.5)/16*(y1-y0)];if(!inRing(p,o))continue;n++;if(inRing(p,b.o)&&!(b.h||[]).some(function(h){return inRing(p,h)}))k++}
    return n?k/n:0}
  /* a pool goes up onto the roof of a low building only when at least 60% of its WATER lies over that roof (a pool deck); a pool
     beside or round a building stays on the ground */
  function liftPools(pools,index){
    var cell=200,grid={};index.forEach(function(b,i){for(var gx=Math.floor(b.x0/cell);gx<=Math.floor(b.x1/cell);gx++)for(var gy=Math.floor(b.y0/cell);gy<=Math.floor(b.y1/cell);gy++){var k=gx+','+gy;(grid[k]||(grid[k]=[])).push(i)}});
    return pools.map(function(P){var c=insidePoint(P.o),k=Math.floor(c[0]/cell)+','+Math.floor(c[1]/cell),y=.1;
      (grid[k]||[]).forEach(function(i){var bd=index[i];if(bd.top+.1>y&&bd.top<45&&c[0]>=bd.x0&&c[0]<=bd.x1&&c[1]>=bd.y0&&c[1]<=bd.y1&&inRing(c,bd.o)&&!(bd.h||[]).some(function(h){return inRing(c,h)})&&poolOver(P.o,bd)>=.6)y=bd.top+.1});
      return {ring:P.o,y:y}})}

  /* ---------------- the lakeside ----------------
     The Bellagio lake (owner, 2026-12-17: "make it as hyper realistic as possible"; photos: docs/reference-images photo 1 and 2) is
     edged by a stone balustrade with a lamp post every few metres along the Boulevard, the drive and the promenade. Here: a pale rim
     on the water's edge, drawn in the ground's one draw, and a warm lamp every 12 m a metre out from the water, except where a
     building stands (the restaurants' terraces have their own light). Only lakes named for Bellagio: the others are not checked. */
  function lakeEdge(out,index){
    (out.lakePolys||[]).forEach(function(P){if(!/bellagio/i.test(P.e.name||''))return;var o=P.o,n=o.length,ring=o.concat([o[0]]);
      ribbon(ring,1.6,0,function(a,c,hw){var A=[10,a.u,hw,hw],Bv=[10,a.u,-hw,hw],Cv=[10,c.u,hw,hw],D=[10,c.u,-hw,hw];
        GB.v('rim',a.lx,0,a.ly,A);GB.v('rim',a.rx,0,a.ry,Bv);GB.v('rim',c.lx,0,c.ly,Cv);GB.v('rim',a.rx,0,a.ry,Bv);GB.v('rim',c.rx,0,c.ry,D);GB.v('rim',c.lx,0,c.ly,Cv)});
      function built(x,y){for(var i=0;i<index.length;i++){var b=index[i];if(b.top<3||x<b.x0||x>b.x1||y<b.y0||y>b.y1)continue;if(inRing([x,y],b.o)&&!(b.h||[]).some(function(h){return inRing([x,y],h)}))return true}return false}
      var acc=6,cnt=0;
      for(var i=0;i<n;i++){var a=o[i],b=o[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<.01)continue;var tx=dx/l,ty=dy/l,nx=ty,ny=-tx;
        if(inRing([a[0]+tx*l/2+nx*1.5,a[1]+ty*l/2+ny*1.5],o)){nx=-nx;ny=-ny} // outward, away from the water
        for(var s=acc;s<l;s+=12){var x=a[0]+tx*s+nx*1.1,y=a[1]+ty*s+ny*1.1;if(built(x,y)||inRing([x,y],o))continue;
          LAMPS.push({x:x,y:y,z:4.4,k:2,dx:0,dy:0,pk:.75});cnt++}
        acc=s-l}
      out.lakeLamps=(out.lakeLamps||0)+cnt})}

  /* ---------------- the water mirror ----------------
     What a lake mirrors goes on layer VX.MIRROR_LAYER (js/core.js draws that layer from the mirrored camera): the sky, the resorts
     and their glow, the landmarks (the fountains' jets with them), the trees and the city's lights. Not the ground, the roads or the
     plain city blocks: the ground lies in the water's own plane, and the blocks are too far from any lake to show in it.
     need(cam) says how much of the screen the lakes take: nothing below about half a percent, the whole effect from 1.5 percent. */
  function waterMirror(S,out){
    if(!VX.mirror||!out.lakeBoxes||!out.lakeBoxes.length)return;var L=VX.MIRROR_LAYER,n=0;
    function on(o){o.traverse(function(c){c.layers.enable(L)});n++}
    // the scene's lights too: a camera sees only the lights on its layers, and without them the same materials would light
    // differently and be compiled a second time
    S.traverse(function(o){var nm=o.name||'';if(o.isLight||/^(sky|stars|lights|lampheads|veg-(sprites|fan|date|tree|pine)|resorts)/.test(nm)&&(o.isMesh||o.isPoints)){o.layers.enable(L);n++}});
    out.heroes.forEach(function(h){on(h.obj.group)});
    var V=new THREE.Vector4(),VP=new THREE.Matrix4(),BX=out.lakeBoxes,PTS=[],POOL=[];
    VX.mirror.need=function(cam){VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);var best=0,all=false;PTS.length=0;
      for(var i=0;i<BX.length;i++){var b=BX[i],x0=1,y0=1,x1=-1,y1=-1,front=0;
        for(var j=0;j<4;j++){V.set(j&1?b[2]:b[0],0,-(j&2?b[3]:b[1]),1).applyMatrix4(VP);if(V.w<=1)continue;front++;var x=V.x/V.w,y=V.y/V.w;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
        if(!front)continue;if(front<4){x0=-1;y0=-1;x1=1;y1=1;all=true} // the camera is over the lake: some corners are behind it
        x0=Math.max(x0,-1);y0=Math.max(y0,-1);x1=Math.min(x1,1);y1=Math.min(y1,1);if(x1<=x0||y1<=y0)continue;
        var a=(x1-x0)*(y1-y0)/4;if(a>best)best=a;if(a>.002)for(var j2=0;j2<4;j2++){var q=POOL[PTS.length]||(POOL[PTS.length]=new THREE.Vector4());PTS.push(q.set(j2&1?b[2]:b[0],0,-(j2&2?b[3]:b[1]),1))}}
      VX.mirror.pts=all?null:PTS;return VX.smooth(.005,.015,best)};
    // the scene's points are sized for the screen (js/app.js pointScale): the mirror's picture has fewer pixels and shows an enlarged part (ptK)
    var PM=out.pointMats||[],keep=[];
    VX.mirror.before=function(c){var k=c.userData.ptK||1;for(var i=0;i<PM.length;i++){var u=PM[i].uniforms.uScale;keep[i]=u.value;u.value*=k}};
    VX.mirror.after=function(){for(var i=0;i<PM.length;i++)PM[i].uniforms.uScale.value=keep[i]};
    out.mirrorLayer={objects:n}}

  /* ---------------- hero landmarks ---------------- */
  function* heroes(S,data,out){
    var sp=data.special||{},LM=window.StripLandmarks;
    var one=function(id){var s=sp[id];if(!s||!isFinite(s.x)||!isFinite(s.y))return;
      var pl=out.places.filter(function(p){return p.hero===id})[0]||null,obj=null;
      if(LM&&typeof LM.build==='function'){try{obj=LM.build(id,s.dims||{});if(!obj||!obj.group)obj=null}catch(e){console.warn('Landmark '+id+' failed, using a simple stand-in.',e);obj=null}}
      if(!obj)obj=fallbackHero(id,s.dims||{});
      var g=obj.group;g.position.set(s.x,0,-s.y);g.rotation.y=num(s.rot,0)*PI/180;S.add(g);g.updateMatrixWorld(true);
      var bnd=obj.bounds||{r:60,h:60};
      if(pl){pl.heroObj=obj;var r=num(bnd.r,60);var c=[[s.x-r,s.y-r],[s.x+r,s.y+r]];c.forEach(function(q){if(q[0]<pl.min[0])pl.min[0]=q[0];if(q[1]<pl.min[1])pl.min[1]=q[1];if(q[0]>pl.max[0])pl.max[0]=q[0];if(q[1]>pl.max[1])pl.max[1]=q[1]});
        pl.top=Math.max(pl.top,num(bnd.h,0));
        g.traverse(function(m){if(m.isMesh&&!(m.userData&&m.userData.noPick)){m.userData.place=pl.id;pl.pick.push(m);out.pick.push(m)}})}
      if(obj.update){try{obj.update(0,0)}catch(e){}out.updaters.push(function(t,dt){try{obj.update(t,dt)}catch(e){}})}
      if(obj.lod)out.views.push(obj.lod); // its small parts are not drawn while the Strip is far (js/landmarks.js, farCut)
      out.heroes.push({id:id,obj:obj,place:pl})};
    for(var i=0,ids=Object.keys(sp);i<ids.length;i++){one(ids[i]);yield}
  }
  function fallbackHero(id,d){
    var g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x3a3d4a,roughness:.8,emissive:0x1a1408,emissiveIntensity:.4}),mesh,r=40,h=60;
    function add(geo,y){var me=new THREE.Mesh(geo,m);me.position.y=y;g.add(me);return me}
    switch(id){
      case 'sphere':r=num(d.d,157)/2;h=num(d.h,112);var s=add(new THREE.SphereGeometry(r,40,24),h-r);break;
      case 'high-roller':r=num(d.d,158.5)/2;h=num(d.h,167.6);var t=add(new THREE.TorusGeometry(r,1.5,8,64),h-r);break;
      case 'eiffel-tower':r=num(d.base,50)/2;h=num(d.h,164.6);add(new THREE.ConeGeometry(r*1.4,h,4),h/2).rotation.y=PI/4;break;
      case 'luxor':r=num(d.base,183)/2;h=num(d.h,107);add(new THREE.ConeGeometry(r*1.414,h,4),h/2).rotation.y=PI/4;break;
      case 'strat':h=num(d.h,350.2);r=25;add(new THREE.CylinderGeometry(5,9,h,12),h/2);add(new THREE.CylinderGeometry(22,14,24,20),h-70);break;
      case 'allegiant-stadium':var l=num(d.l,300),w=num(d.w,250);h=num(d.h,69);r=Math.max(l,w)/2;var cy=add(new THREE.CylinderGeometry(1,1,h,48),h/2);cy.scale.set(l/2,1,w/2);break;
      case 't-mobile-arena':r=num(d.d,165)/2;h=num(d.h,41);add(new THREE.CylinderGeometry(r,r,h,48),h/2);break;
      case 'welcome-sign':var w2=num(d.w,30);h=num(d.h,40);r=w2/2;add(new THREE.BoxGeometry(w2,h*.5,2),h*.7);break;
      case 'bellagio-fountains':r=num(d.l,300)/2;h=2;return {group:g,bounds:{r:r,h:h}};
      case 'venetian-campanile':h=num(d.h,96);r=8;add(new THREE.BoxGeometry(12,h,12),h/2);break;
      case 'statue-of-liberty':h=num(d.h,46);r=6;add(new THREE.CylinderGeometry(3,6,h,8),h/2);break;
      default:add(new THREE.BoxGeometry(40,40,40),20);h=40;r=30}
    return {group:g,bounds:{r:r,h:h},setHover:function(on){m.emissiveIntensity=on?.9:.4}};
  }

  /* ================================================================
     GROUND (realism phase 2)
     ================================================================ */
  /* every flat ground surface in one buffer, drawn in one call: layers are concatenated in paint order
     (primitive order is kept within a draw, and none of them writes depth) */
  function groundBuf(){
    var ORDER=['base','apron','lot','green','lake','rim','runway','verge','road','mark'],B={},G={};
    function get(L){return B[L]||(B[L]={p:new Buf(1<<14),k:new Buf(1<<14),g:new Buf(1<<14)})}
    G.v=function(L,x,y,yd,k,g){var b=get(L);b.p.push(x,y,-yd);b.k.push(k[0],k[1],k[2],k[3]);g=g||Z4;b.g.push(g[0],g[1],g[2],g[3])};
    G.plane=function(bx){var m=280,x0=bx.x0-m,x1=bx.x1+m,y0=bx.y0-m,y1=bx.y1+m;[[x0,y0],[x1,y0],[x1,y1],[x0,y0],[x1,y1],[x0,y1]].forEach(function(q){G.v('base',q[0],0,q[1],Z4)})};
    G.finish=function(S){
      function mesh(names,dw,ro){var n=0;names.forEach(function(L){if(B[L])n+=B[L].p.n/3});if(!n)return null;
        var P=new Float32Array(n*3),K=new Float32Array(n*4),Gg=new Float32Array(n*4),o=0;
        names.forEach(function(L){var b=B[L];if(!b)return;P.set(b.p.arr(),o*3);K.set(b.k.arr(),o*4);Gg.set(b.g.arr(),o*4);o+=b.p.n/3});
        var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aK',new THREE.BufferAttribute(K,4));g.setAttribute('aG',new THREE.BufferAttribute(Gg,4));g.computeBoundingSphere();
        var m=groundMat(dw),me=new THREE.Mesh(g,m);me.renderOrder=ro;me.frustumCulled=false;me.name=dw?'decks':'ground';S.add(me);return m}
      var made=[mesh(ORDER,false,-20),mesh(['deck'],true,2)].filter(Boolean);if(VX.SAVE)for(var L in B)delete B[L]; /* VDM: phones */return made};
    return G}

  function groundMat(deck){
    var bx=out.bbox;
    return new THREE.ShaderMaterial({fog:true,depthWrite:!!deck,extensions:{derivatives:true},side:THREE.DoubleSide,
      blending:deck?THREE.NormalBlending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      uniforms:FOGU({uLM:{value:LMAP.tex},uAO:{value:GMAP.tex},uLMBox:{value:LMAP.box},uLMS:{value:LMS},uAmb:{value:AMB},uTime:{value:0},uDim:{value:0},uCtxK:{value:1},uWide:{value:0},
        uBox:{value:new THREE.Vector4(bx.x0,bx.y0,bx.x1,bx.y1)},uLite:{value:VX.LITE?1:0},uEdge:{value:new THREE.Vector2(VX.EDGE_EASE?VX.EDGE_EASE[0]:0,VX.EDGE_EASE?VX.EDGE_EASE[1]:1)},
        uMir:{value:null},uMirVP:{value:new THREE.Matrix4()},uMirK:{value:0},uMirA:{value:1},uMirG:{value:4},uMirL:{value:10},uMirS:{value:1}}),
      vertexShader:'#include <fog_pars_vertex>\nattribute vec4 aK;attribute vec4 aG;varying vec4 vK;varying vec4 vG;varying vec3 vW;void main(){vK=aK;vG=aG;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader:['#include <fog_pars_fragment>','uniform vec2 uEdge;uniform float uTime;uniform vec4 uBox;uniform float uDim;uniform float uLite;uniform float uWide;varying vec4 vK;varying vec4 vG;varying vec3 vW;',
        'uniform sampler2D uMir;uniform mat4 uMirVP;uniform float uMirK;uniform float uMirA;uniform float uMirG;uniform float uMirL;uniform float uMirS;',
        // three.js ACESFilmicToneMapping (without its two colour matrices) solved back for its input, per channel
        'vec3 invACES(vec3 t){vec3 A=1.-t*.983729,B=.0245786-t*.432951,C=.000090537+t*.238081;return (-B+sqrt(B*B+4.*A*C))/(2.*A)*.6;}',GLSL_GROUND,GLSL_N,
        'vec3 carCol(float h){return h<.24?vec3(.5,.5,.49):h<.44?vec3(.3,.31,.32):h<.61?vec3(.13,.135,.14):h<.81?vec3(.025,.025,.028):h<.88?vec3(.03,.05,.11):h<.94?vec3(.22,.03,.025):h<.98?vec3(.3,.26,.2):vec3(.03,.06,.04);}',
        'const vec3 PAINT=vec3(.5,.5,.47);',
        'void main(){vec2 p=vec2(vW.x,-vW.z);float k=floor(vK.x+.5);',
        ' vec2 fp=fwidth(p);float fw=max(fp.x,fp.y);',
        ' vec4 ao=gAO(p);vec3 alb=vec3(.1);vec3 E=vec3(0.);float al=1.;float occ=1.-.6*ao.r;float lk=1.;',
        ' if(k<.5){', // open ground between everything else: desert gravel where nothing is built, paving where it is
        '  float dOut=max(max(uBox.x-p.x,p.x-uBox.z),max(uBox.y-p.y,p.y-uBox.w));al=1.-smoothstep(-60.,260.,dOut);',
        '  float dev=clamp(ao.g*1.5,0.,1.);',
        '  float n1=bn(p,110.,fw),n2=bn(p+vec2(31.,7.),27.,fw),n3=bn(p-vec2(7.,19.),7.,fw),n4=bn(p+vec2(3.,11.),1.8,fw);',
        '  float paved=smoothstep(.45,.7,dev*.7+n1*.45+(n2-.5)*.15);',
        '  vec3 dirt=mix(vec3(.088,.08,.068),vec3(.11,.1,.084),n2)*(.85+.3*n1);',
        // graded pads and vehicle tracks on the bare lots: soft lighter patches and darker trails, band-limited
        '  float trk=bn(vec2(p.x*.12+p.y*.05,p.y*.9-p.x*.3),9.,fw*.9);dirt*=.95+.12*smoothstep(.55,.8,bn(p+vec2(91.,13.),45.,fw))-.1*smoothstep(.62,.8,trk);',
        '  vec3 pav=mix(vec3(.07,.071,.075),vec3(.1,.099,.096),smoothstep(.4,.62,n2));',
        '  alb=mix(dirt,pav,paved)*(.9+.2*n3)*(.95+.1*n4);',
        // creosote scrub on the open desert lots: small dark shrubs on a jittered grid
        '  vec2 sc=floor(p/6.5);vec2 sj=(vec2(hh(sc),hh(sc+9.1))-.5)*3.6;vec2 sf=p-(sc+.5)*6.5-sj;float sr=.45+.5*hh(sc+3.3);',
        '  float shm=step(.55,hh(sc+1.7))*(1.-smoothstep(sr*.35,sr+fw*.5,length(sf)));',
        '  shm=mix(shm,.45*.43*3.14*.7*.7/42.,smoothstep(.12,.45,fw/1.4))*(1.-paved);',
        '  alb=mix(alb,vec3(.035,.042,.03),shm*.85);',
        ' }else if(k<1.5){', // surface parking: aged asphalt, stall paint, parked cars, lit by the pole grid in the light map
        '  vec2 ax=vK.yz;vec2 d=p-vG.xy;vec2 q=vec2(dot(d,ax),dot(d,vec2(-ax.y,ax.x)));float qL=vG.z,rL=vG.w,seed=floor(vK.w),dens=fract(vK.w);',
        '  vec2 fq=fwidth(q);float fwq=max(max(fq.x,fq.y),1e-4);',
        '  alb=vec3(.118,.118,.122)*(.88+.24*bn(q+seed*7.,17.,fwq))*(.95+.1*bn(q+5.,2.6,fwq));',
        '  float band=floor(q.y/18.6),y=q.y-band*18.6;float row=y<5.8?1.:(y>12.8?2.:0.);',
        '  float cx=floor(q.x/2.7+.5);float fx=q.x-cx*2.7;',
        '  float inb=step(1.,q.x)*step(q.x,qL-1.)*step(1.,q.y)*step(q.y,rL-1.);',
        '  float pnt=(step(.5,row)*ln(abs(fx)-1.35,.05,fq.x)*step(abs(row<1.5?y-2.9:y-15.7),2.75)+ln(min(y,18.6-y),.05,fq.y))*inb;',
        '  pnt=mix(pnt,.026*inb,smoothstep(.45,1.3,fwq));alb=mix(alb,PAINT,clamp(pnt,0.,1.)*.85);',
        // planted islands every 16 stalls, sealcoat of different ages, an oil stripe down each drive aisle
        '  float isc=step(mod(cx+floor(seed),16.),.5)*step(.5,row)*inb;float isl=isc*clamp((1.25-abs(fx))/max(fq.x,1e-3)+.5,0.,1.);',
        '  isl=mix(isl,.055*inb*step(.5,row),smoothstep(.6,1.6,fwq));alb=mix(alb,vec3(.05,.078,.04)*(.8+.4*bn(q*2.,1.5,fwq)),isl);',
        '  alb*=.88+.24*bn(q*vec2(.6,1.)+seed*3.,26.,fwq);float ai=1.-clamp(abs(y-9.3)/1.4,0.,1.);alb*=1.-.12*ai*(1.-smoothstep(.8,2.,fwq))-.03*smoothstep(.8,2.,fwq);',
        // a planted strip between nose-to-nose rows every third band: structure that survives to the opening view
        '  {float bb=mod(band+floor(seed*.13),3.);float ys=min(y,18.6-y);float ps=clamp((.9-ys)/max(fq.y,1e-3)+.5,0.,1.)*step(bb,.5)*inb;ps=mix(ps,.1*inb/3.,smoothstep(.5,1.,fq.y/6.));',
        '   alb=mix(alb,vec3(.045,.065,.036)*(.8+.4*bn(q,3.,fwq)),ps);}',
        '  vec3 a0=alb;',
        '  vec2 cc=vec2(cx*2.7,band*18.6+(row<1.5?2.9:15.7));vec2 cell=vec2(cx,band*2.+row);',
        '  float has=step(.5,row)*step(2.,cc.x)*step(cc.x,qL-2.)*step(3.,cc.y)*step(cc.y,rL-3.)*step(ih(cell,seed),dens)*(1.-isc);',
        '  vec2 f=vec2(fx,q.y-cc.y);float sd=rbox(f,vec2(.88,2.2),.35);float cov=clamp(.5-sd/max(fwq,1e-3),0.,1.)*has;',
        '  vec3 cb=carCol(ih(cell,seed+3.));vec2 fc=f-vec2(0.,row<1.5?.18:-.18);',
        '  vec3 car=mix(cb,vec3(.018,.02,.026),clamp(.5-rbox(fc,vec2(.72,1.2),.25)/fwq,0.,1.));car=mix(car,cb*1.08,clamp(.5-rbox(fc,vec2(.62,.72),.2)/fwq,0.,1.));',
        '  alb*=1.-has*.5*exp(-max(sd,0.)/.28)*(1.-cov);alb=mix(alb,car,cov);',
        // far off the cars do not vanish: each stall row becomes a band of mixed car colour (box-filtered across the row,
        // fading to its mean only when the 18.6 m module itself is sub-pixel), broken along the row by occupancy noise
        '  float fy=max(fq.y,1e-3);float d1=abs(y-2.9),d2=abs(y-15.7);float rw=clamp((2.2-d1)/fy+.5,0.,1.)+clamp((2.2-d2)/fy+.5,0.,1.);',
        '  rw=mix(min(rw,1.),.473,smoothstep(.25,.7,fy/18.6));float occ2=dens*(.7+.6*bn(vec2(q.x,band*2.+step(9.3,y))*vec2(1.,7.),8.,fq.x));',
        '  vec3 cm=mix(vec3(.17,.17,.175),vec3(.09,.085,.08),bn(vec2(q.x,band*3.)+seed,5.,fq.x));',
        '  vec3 farA=mix(a0,cm,clamp(rw*.66*occ2,0.,1.)*inb);',
        '  alb=mix(alb,farA,smoothstep(.45,1.25,fwq));',
        ' }else if(k<2.5){', // apron: concrete slabs
        '  alb=vec3(.15,.15,.148)*(.9+.2*bn(p,40.,fw))*(.96+.08*bn(p,5.,fw));vec2 jd=abs(fract(p/7.5+.5)-.5)*7.5;alb*=1.-.3*max(ln(jd.x,.04,fp.x),ln(jd.y,.04,fp.y));',
        ' }else if(k<3.5){', // golf: fairway mowing stripes, rough
        // fairways (mown stripes, smooth bright turf) winding through darker rough; greens and tees a touch brighter; dry patches
        '  float sw=fract((p.x*.8+p.y*.6)/11.);float s=mix(smoothstep(.45,.55,sw)*(1.-smoothstep(.95,1.,sw)),.5,smoothstep(.2,.5,fw/11.));',
        '  float fwy=smoothstep(.42,.58,bn(p+vec2(37.,11.),70.,fw)*.75+bn(p,24.,fw)*.25);float r=1.-fwy;',
        '  vec3 fair=vec3(.05,.1,.038)*(.9+.2*s),rough=vec3(.044,.068,.034);',
        '  alb=mix(fair,rough,r)*(.86+.28*bn(p,9.,fw))*(.95+.1*bn(p+3.,2.5,fw));',
        '  alb=mix(alb,vec3(.075,.07,.05),.5*smoothstep(.72,.85,bn(p+vec2(5.,77.),30.,fw))*r);',
        ' }else if(k<4.5){', // park and planted ground: lawn with darker planted beds
        '  float bed=smoothstep(.55,.62,bn(p+vec2(5.,9.),16.,fw));alb=mix(vec3(.046,.088,.036),vec3(.06,.05,.038),bed)*(.86+.28*bn(p,4.,fw))*(.92+.16*bn(p+9.,30.,fw));',
        ' }else if(k<5.5){', // lake: dark water reflecting the sky glow and the lit shore, a few glints
        // phase 4: still dark water that mirrors: fresnel reflection of the sky glow (warm low, blue high), the lit shore
        // and nearby lamps as soft streaks, sparkle where ripples catch that light
        '  vec3 V=normalize(cameraPosition-vW);float cv=clamp(V.y,0.,1.);float fr=.02+.98*pow(1.-cv,5.);',
        '  float rip=bn(vec2(p.x*.7,p.y*1.6)+uTime*vec2(.3,.1),5.,fw)-.5;',
        '  vec3 sky=skyRefl(reflect(-V,vec3(0.,1.,0.)))*.9;',
        '  vec2 vd=normalize(V.xz*vec2(1.,-1.)+1e-4);vec2 sd=vec2(-vd.y,vd.x);float wob=rip*3.;vec2 q2=p+sd*bn(vec2(dot(p,sd),dot(p,vd)*.08),2.5,fw)*1.5;',
        '  float stk=bn(vec2(dot(p,sd)/1.2,dot(p,vd)/9.+uTime*.05),1.,fw*.8);stk=mix(.08+2.2*smoothstep(.45,.82,stk),1.,smoothstep(.3,1.,fw/1.2));',
        '  vec3 shore=(gLightB(q2-vd*(12.+wob*.5),1.5)*.3+gLightB(q2-vd*(35.+wob),2.)*.3+gLightB(q2-vd*(75.+wob),2.5)*.25+gLightB(q2-vd*130.,3.)*.15);shore=max(shore-gLightB(q2,3.)*1.05,0.)*.22*stk;',
        '  float g=hh(floor(p/2.5)+floor(uTime*1.5));float re=max(.5,fw);vec2 f=(fract(p/2.5)-.5)*2.5;',
        '  E=vec3(.002,.003,.008)+sky*fr*(1.+.5*rip)+shore*(.3+.9*fr)*(1.+.35*rip)+min(shore,vec3(.6))*smoothstep(.06,.3,dot(shore,vec3(.3,.5,.2)))*vec3(1.,.9,.75)*step(.97,g)*(1.-smoothstep(0.,re,length(f)))*2.2*.25/(re*re);',
        // the water mirror (js/core.js, VX.mirror): what stands above the lake, seen in it. Long low swells across the line of sight
        // and a finer chop tilt the mirror, mostly up and down the picture, which draws each light out into a streak; the slopes
        // also move the reflectance. The picture is tone mapped, so it is turned back into light first, and a light that clipped
        // to white in it is taken as brighter than that white, as lamps and signs are. With the mirror on, its sky replaces the
        // drawn one and the light map streaks give way to the real lamps
        '  if(uMirK>0.){',
        '   vec2 rq=vec2(dot(p,sd),dot(p,vd));float rf=max(fw,1e-3);',
        '   float s1=bn(rq*vec2(.14,.8)+uTime*vec2(.015,.32),1.,rf*.8)-.5,s2=bn(rq*vec2(.45,1.5)+vec2(7.,3.)-uTime*vec2(.04,.5),1.,rf*1.5)-.5;',
        '   vec4 mc=uMirVP*vec4(vW.x,0.,vW.z,1.);vec2 mu=mc.xy/mc.w*.5+.5+vec2((s1*.5+s2)*.0035,(s1+s2*.6)*.026)*uMirA*uMirS;',
        // the picture holds only the lakes' part of the view, uMirS times enlarged: blur by the same few screen pixels whatever that is
        '   vec3 mt=texture2D(uMir,mu,max(log2(1.5*uMirS),0.)+1.6*smoothstep(.5,4.,fw)).rgb;',
        // water outside the picture (a small lake far off while a near one fills it) keeps the drawn sky
        '   vec2 me=min(mu,1.-mu);float mk=uMirK*smoothstep(0.,.03,min(me.x,me.y));',
        // the lights come from a sharper read of the same picture taken at four points down the streak the ripples draw, so a
        // small lamp becomes one continuous shimmering streak instead of a few stray pixels
        '   float hb=max(log2(.5*uMirS),0.)+.8*smoothstep(.5,4.,fw);vec3 hs=vec3(0.);',
        '   for(int i=0;i<4;i++){vec3 t=texture2D(uMir,mu+vec2(0.,(float(i)-1.5)*.0042*uMirS),hb).rgb;hs+=t*smoothstep(.25,.85,max(t.r,max(t.g,t.b)))*.25;}',
        '   vec3 mh=invACES(min(mt,vec3(.985)))+hs*uMirL;',
        '   float fm=.02+.98*pow(1.-clamp(cv+(s1+s2)*.12,0.,1.),5.);',
        '   E=mix(E,vec3(.002,.003,.008)+shore*.35*(.3+.9*fr),mk)+mh*fm*uMirG*mk;',
        '  }',
        '  alb=vec3(.006,.008,.012);',
        ' }else if(k<6.5){', // runway and taxiway
        '  float u=vK.y,v=vK.z;float fv=fwidth(v),fu=fwidth(u);alb=vec3(.125,.125,.13)*(.9+.2*bn(p,40.,fw));',
        '  if(vK.w>.5){float m=ln(abs(v)-20.,.5,fv);float dash=mix(step(fract(u/60.),.5),.5,clamp(fu/20.,0.,1.));m+=ln(v,.45,fv)*dash;alb*=1.-.3*exp(-v*v/40.);alb=mix(alb,vec3(.55),clamp(m,0.,1.)*.9);}',
        '  else alb=mix(alb,vec3(.5,.42,.1),clamp(ln(v,.2,fv),0.,1.)*.9);',
        ' }else if(k<7.5){', // roads
        '  float u=vK.y,v=vK.z,hw=vK.w,lanes=max(vG.x,1.),cls=vG.y;bool ow=vG.z>.5;bool blvd=cls>9.5;if(blvd)cls-=10.;',
        '  float fv=fwidth(v),fu=fwidth(u);float fr=max(fu,fv);bool conc=cls<1.5;',
        '  alb=conc?vec3(.13,.128,.125):vec3(.088,.088,.092);',
        '  alb*=(.9+.2*bn(vec2(u*.25,v),8.,fr))*(.96+.08*bn(vec2(u,v)+7.,1.5,fr));',
        // resurfaced stretches: 40 to 130 m of fresh black, old grey or patched asphalt, each with a crisp end across the road;
        // they read from a helicopter, where the lane wear below has faded to its mean
        '  {float sl=40.+90.*hh(vec2(cls,floor(u/2000.)));float si=floor(u/sl);float sh=hh(vec2(si,cls*3.+floor(u/2000.)));',
        '   float tone=sh<.25?.72:sh<.6?1.:sh<.85?1.2:.88;float se=clamp(min(fract(u/sl),1.-fract(u/sl))*sl/max(fu,.01),0.,1.);alb*=mix(1.,tone,mix(.6,1.,se));}',
        // crack sealing: thin black tar lines that wander along and across the lanes; gone once under a pixel
        '  if(fr<.45){vec2 cq=vec2(u*.06,v*1.1);float cn=bn(cq+vec2(cls*13.,7.),6.,fr*.35);float cline=1.-smoothstep(0.,.035+fr*.12,abs(cn-.5));',
        '   alb*=1.-.45*cline*step(.45,bn(vec2(u,v)*.05+3.,1.,fr*.05))*(1.-smoothstep(.15,.45,fr));}',
        '  float lpd=ow?lanes:max(1.,floor(lanes*.5));float lw=ow?2.*hw/lpd:hw/lpd;float off=ow?v+hw:abs(v);float kk=off/lw;float lf=(fract(kk)-.5)*lw;',
        // oil drip line down each lane, lighter polished wheel paths either side; fades out once a lane is a few pixels
        '  float wear=(-.13*exp(-lf*lf/.3)+.06*exp(-pow(abs(lf)-.95,2.)/.07))*(1.-smoothstep(.25,1.,fv));alb*=1.+wear;',
        // repair patches across a lane every so often
        '  vec2 pc=vec2(floor(u/19.),floor(kk));float ph=hh(pc+cls*7.+11.);',
        '  if(ph>.84&&kk>0.&&kk<lpd*(ow?1.:1.)){vec2 pf=vec2((fract(u/19.)-.5)*19.,lf);float pr=rbox(pf,vec2(2.+5.*hh(pc+1.),lw*.4),.2);alb*=1.-clamp(.5-pr/fr,0.,1.)*(1.-smoothstep(.8,2.5,fr))*(ph>.93?-.1:.2);}',
        '  if(conc){float jd=abs(fract(u/4.6+.5)-.5)*4.6;alb*=1.-.25*ln(jd,.03,fu);}',
        '  float m=0.,ym=0.;',
        '  if(cls<3.5&&hw>4.){m+=ln(abs(v)-(hw-.55),.08,fv);',
        '   float dash=mix(step(fract(u/12.),.25),.25,clamp(fu/5.,0.,1.));float dk=abs(fract(kk+.5)-.5)*lw;float inside=step(.5,kk)*step(kk,lpd-.5);',
        '   m+=ln(dk,.06,fv)*dash*inside;if(!ow)ym=ln(abs(v)-.18,.06,fv);}',
        '  float wornP=.8+.2*bn(vec2(u,v)*2.,3.,fr);',
        '  alb=mix(alb,PAINT,clamp(m*wornP,0.,1.)*.9);alb=mix(alb,vec3(.48,.36,.07),clamp(ym*wornP,0.,1.)*.9);',
        ' }else if(k<8.5){', // verges: concrete sidewalks with a kerb; the Blvd median is a planted bed behind a kerb
        '  float u=vK.y,v=vK.z,hw=vK.w,cls=vG.y;bool ow=vG.z>.5;bool blvd=cls>9.5;float fv=fwidth(v),fu=fwidth(u);float dv=abs(v)-hw;if(dv<0.)discard;',
        '  if(blvd&&ow&&v>0.){alb=vec3(.035,.042,.03)*(.8+.4*bn(vec2(u,dv),2.2,max(fu,fv)));',
        '   float sh=1.-smoothstep(.6,1.1,length(vec2((fract(u/3.2+.5)-.5)*3.2,dv-2.6+.8*sin(u*.7))));alb=mix(alb,vec3(.025,.045,.022),sh*(1.-smoothstep(.3,.9,fu)));',
        '   alb=mix(alb,vec3(.26,.25,.24),ln(dv-.18,.18,fv));',
        '   float pf=fract(u/14.+.5)-.5;float re=max(.35,fv*.8);E+=vec3(1.,.75,.45)*(1.-smoothstep(re*.3,re,length(vec2(pf*14.,dv-2.6))))*.3*.1225/(re*re);',
        '  }else{',
        '   alb=blvd?vec3(.24,.225,.205):vec3(.2,.195,.185);alb*=.92+.16*bn(vec2(u,dv)*1.3,9.,max(fu,fv));',
        '   float j=max(ln(abs(fract(u/1.6+.5)-.5)*1.6,.02,fu),ln(abs(fract(dv/1.6))-.5,.02,fv)*0.);alb*=1.-.3*j*(1.-smoothstep(.2,.6,fu));',
        '   alb=mix(alb,vec3(.07,.07,.072),ln(dv-.02,.04,fv)*.8);', // gutter line
        '   alb=mix(alb,vec3(.3,.295,.285),ln(dv-.3,.13,fv));', // kerb top
        '  }',
        ' }else if(k>9.5){', // lake rim: the pale stone coping of the balustrade, a dark lip of shade on the water side (+v: the ring runs with the water on its left)
        '  float v=vK.z,hw=vK.w;float fv=fwidth(v);alb=vec3(.34,.315,.28)*(.88+.24*bn(vec2(vK.y*.7,v),3.,max(fv,fw)));',
        '  alb=mix(alb,vec3(.05,.05,.055),clamp(ln(v-hw*.8,hw*.25,fv),0.,1.)*.8);',
        ' }else{', // intersection markings
        '  float x=vK.y,y=vK.z,mk=vK.w;float fx=fwidth(x),fy=fwidth(y);',
        // the roads' own asphalt, in the shade every main road starts and ends with, so the junction is one surface with its lanes
        '  float jt=hh(vec2(0.,6.));alb=vec3(.088,.088,.092)*(jt<.25?.72:jt<.6?1.:jt<.85?1.2:.88)*(.9+.2*bn(p*vec2(.6,.6),8.,fw))*(.96+.08*bn(p+7.,1.5,fw));',
        // the lamps, the signs and both streets' traffic all light the middle of a junction: held back so it stays the shade of its lanes, with the tyre marks of both streets
        '  if(mk>1.5){alb*=vec3(.73,.69,.64)*(.84+.32*bn(vec2(x,y*.07),1.7,fx))*(.92+.16*bn(vec2(x*.07,y)+31.,1.7,fy));}',
        '  else if(mk>.5){alb=mix(alb,PAINT,.88);}',
        '  else{float dd=abs(fract(x/1.2)-.5)*1.2;float z=ln(dd,.3,fx);z=mix(z,.5,smoothstep(.3,.8,fx));z*=1.-smoothstep(vG.y*.5-.35,vG.y*.5-.05,abs(y));alb=mix(alb,PAINT,z*.9*(.8+.2*bn(p*3.,2.,fw)));}',
        ' }',
        // near the data box edge the floor eases up to the level of the valley floor outside (LANDSCAPE), so no step shows
        ' float dIn=min(min(p.x-uBox.x,uBox.z-p.x),min(p.y-uBox.y,uBox.w-p.y));float ke=1.-smoothstep(0.,1400.,dIn);',
        // VDM (our pages only, VX.EDGE_EASE = [metres, level]): over the last metres inside the box the light-map glow eases to the level of the streamed roads beyond, so no line shows where they meet
        ' float eE=uEdge.x>0.?mix(uEdge.y,1.,smoothstep(0.,uEdge.x,dIn)):1.;',
        ' float cor=gAO(p).b;vec3 L=mix(skyLight(vec3(0.,1.,0.))*.82,vec3(.26,.32,.46),ke)+gLight(p)*1.15*gCtx(p)*eE+vec3(.05,.048,.046)*smoothstep(.35,.85,cor);',
        ' vec3 c=alb*L*occ+E;',
        // overview: each property on its own slightly lighter ground, a dark gap round it, everything else quiet
        ' {float rg=smoothstep(.4,.8,cor);c=mix(c,c*(.62+.25*smoothstep(.12,.3,cor)),uWide*(1.-rg)*(1.-ke))+vec3(.012,.012,.013)*rg*uWide;}',
        ' c*=1.-uDim*.55;',
        ' gl_FragColor=vec4(c,al);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n}'].join('\n')});
  }

  /* contact occlusion and built-up density, baked once from the footprints into one small texture:
     r = footprints weighted by height, blurred a little (wall bases) plus tall ones blurred wide (between towers);
     g = everything built or paved, blurred wide (how developed the neighbourhood is) */
  /* draw src blurred by a gaussian of about r px into dst ('lighter', alpha a); without canvas filters, a box pyramid */
  function blurInto(dst,src,r,a){var g=dst.getContext('2d');g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.imageSmoothingEnabled=true;
    // RENDER SAFETY: blur by down/up-scaling only (no ctx.filter): at most 5 small drawImage calls per blur
    var lv=src,w=src.width,h=src.height,n=Math.min(5,Math.max(0,Math.round(Math.log2(Math.max(1,r)))));for(var i=0;i<n;i++){w=Math.max(1,w>>1);h=Math.max(1,h>>1);var c=cvs(w,h),cg=c.getContext('2d');cg.imageSmoothingEnabled=true;cg.drawImage(lv,0,0,w,h);lv=c}g.drawImage(lv,0,0,dst.width,dst.height)
    g.restore()}
  function groundMaps(data,out){
    var bx=out.bbox,W=VX.LITE?512:1024,H=W*2,sx=W/(bx.x1-bx.x0),sy=H/(bx.y1-bx.y0);
    function layer(draw){var c=cvs(W,H),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,W,H);g.setTransform(sx,0,0,-sy,-bx.x0*sx,bx.y1*sy);g.lineCap='round';g.lineJoin='round';draw(g);return c}
    function ring(g,p){g.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.closePath()}
    var bl=(data.buildings||[]).filter(function(b){return b&&b.p&&b.p.length>2&&num(b.b,0)<3});
    function hOf(b){return num(b.h,9)}
    var near=layer(function(g){bl.forEach(function(b){var v=Math.round(255*clamp(.5+hOf(b)/50,0,1));g.fillStyle='rgb('+v+',0,0)';g.beginPath();ring(g,b.p);g.fill()})});
    var tall=layer(function(g){bl.forEach(function(b){var h=hOf(b);if(h<20)return;var v=Math.round(255*clamp((h-20)/90,0,1));g.fillStyle='rgb('+v+',0,0)';g.beginPath();ring(g,b.p);g.fill()})});
    var dev=layer(function(g){g.fillStyle='rgb(0,255,0)';bl.forEach(function(b){g.beginPath();ring(g,b.p);g.fill()});
      (data.paved||[]).forEach(function(e){if(e&&e.p&&e.kind==='parking'){g.beginPath();ring(g,e.p);g.fill()}});
      g.strokeStyle='rgb(0,200,0)';(data.roads||[]).forEach(function(r){if(!r||!r.p||r.p.length<2||r.c==='service')return;g.lineWidth=num(r.w,9);g.beginPath();g.moveTo(r.p[0][0],r.p[0][1]);for(var i=1;i<r.p.length;i++)g.lineTo(r.p[i][0],r.p[i][1]);g.stroke()})});
    var k=W/1024,o=cvs(W,H),og=o.getContext('2d');og.fillStyle='#000';og.fillRect(0,0,W,H);
    var res=layer(function(g){g.fillStyle='rgb(0,0,255)';(data.buildings||[]).forEach(function(b){if(!b||!b.p||b.p.length<3||!b.place)return;var pl=out.byId[b.place];if(!pl||pl.kind==='construction')return;g.beginPath();ring(g,b.p);g.fill()});
      g.strokeStyle='rgb(0,0,255)';(data.roads||[]).forEach(function(r){if(!r||!r.p||r.p.length<2||!/las vegas (boulevard|blvd)/i.test(r.name||''))return;g.lineWidth=num(r.w,14)+50;g.beginPath();g.moveTo(r.p[0][0],r.p[0][1]);for(var i=1;i<r.p.length;i++)g.lineTo(r.p[i][0],r.p[i][1]);g.stroke()})});
    blurInto(o,near,1.6*k,.55);blurInto(o,near,3.5*k,.4);blurInto(o,tall,9*k,.5);blurInto(o,dev,12*k,.6);blurInto(o,dev,28*k,.5);blurInto(o,res,2.2*k,1);
    var cd=o.getContext('2d').getImageData(0,0,W,H).data;
    function core(x,y){var i=clamp(Math.floor((x-bx.x0)*sx),0,W-1),j=clamp(Math.floor((bx.y1-y)*sy),0,H-1);return cd[(j*W+i)*4+2]/255}
    var tex=new THREE.CanvasTexture(o);tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;
    return {tex:tex,box:new THREE.Vector4(bx.x0,bx.y0,bx.x1,bx.y1),core:core};
  }

  /* ---------------- baked ground light map ----------------
     Two parts, one texture (sqrt-encoded irradiance, scale LMS): a broad glow drawn from the data and blurred
     (sign spill along the Blvd, resort colour spill, pools, fountains, traffic glow on the arterials), and a sharp
     pool under every lamp (street lamps, lot poles, high masts, wall packs). Buildings sample it as light from below. */
  function lightMapAlloc(out){var bx=out.bbox,W=VX.LITE?1024:2048,H=W*2,c=cvs(W,H);
    var tex=new THREE.CanvasTexture(c);tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.anisotropy=8;tex.generateMipmaps=true;
    return {tex:tex,box:new THREE.Vector4(bx.x0,bx.y0,bx.x1,bx.y1),canvas:c,W:W,H:H}}
  function lightMapFill(data,out,LM,lamps){
    var bx=out.bbox,W=1024,H=2048,sx=W/(bx.x1-bx.x0),sy=H/(bx.y1-bx.y0);
    var c0=cvs(W,H),g=c0.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,W,H);
    g.setTransform(sx,0,0,-sy,-bx.x0*sx,bx.y1*sy);g.lineCap='round';g.lineJoin='round';
    function ring(p){g.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.closePath()}
    function poly(e){if(!e||!e.p||e.p.length<3)return false;g.beginPath();ring(e.p);(e.holes||[]).forEach(function(h){if(h&&h.length>2)ring(h)});return true}
    function rgb(c,k){return 'rgb('+Math.round(Math.min(1,c.r*k)*255)+','+Math.round(Math.min(1,c.g*k)*255)+','+Math.round(Math.min(1,c.b*k)*255)+')'}
    function rw(r){return num(r.w,[24,9,20,14,9,5][['motorway','ramp','primary','secondary','minor','service'].indexOf(r.c)]||9)}
    g.globalCompositeOperation='lighter';
    /* BROAD part (blurred wide): only light that really spreads: the Blvd's wall of signs, resort spill, pools, water, the
       fountains, frontages. Ordinary streets get no broad glow any more (that was the orange smear); they are lit sharp below. */
    g.fillStyle='rgb(24,19,14)';(data.paved||[]).forEach(function(e){if(e&&e.kind==='apron'&&poly(e))g.fill('evenodd')});
    var isB=function(r){return /las vegas (boulevard|blvd)/i.test(r.name||'')};
    var rs=(data.roads||[]).slice().sort(function(a,b){return (isB(a)?1:0)-(isB(b)?1:0)});
    // arterials: a faint business-frontage glow, narrow (the street's own light is sharp, below)
    rs.forEach(function(r){if(!r||!r.p||r.p.length<2)return;var blvd=isB(r);if(!blvd&&r.c!=='primary'&&r.c!=='secondary')return;var w=rw(r);
      g.beginPath();g.moveTo(r.p[0][0],r.p[0][1]);for(var i=1;i<r.p.length;i++)g.lineTo(r.p[i][0],r.p[i][1]);
      if(blvd){g.strokeStyle='rgb(70,55,41)';g.lineWidth=w+14}else{g.strokeStyle=r.c==='primary'?'rgb(12,10,8)':'rgb(8,7,6)';g.lineWidth=w+30}g.stroke()});
    // the Blvd's sidewalks, lit by the resort frontages (right of each one-way carriageway)
    g.strokeStyle='rgb(66,52,40)';g.lineWidth=8;
    rs.forEach(function(r){if(!r||!r.p||r.p.length<2||!r.oneway||!isB(r))return;var o=num(r.w,14)/2+4;
      g.beginPath();for(var i=0;i<r.p.length;i++){var a=r.p[Math.max(0,i-1)],b=r.p[Math.min(r.p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,x=r.p[i][0]+dy/l*o,y=r.p[i][1]-dx/l*o;if(i)g.lineTo(x,y);else g.moveTo(x,y)}g.stroke()});
    // resort spill in each place's colour (floodlit towers and podium signs light the ground and roofs around them), pools turquoise
    (data.buildings||[]).forEach(function(b){if(!b||!b.place)return;var pl=out.byId[b.place];if(!pl||pl.kind==='construction')return;
      var hb=num(b.h,20),k=(pl.rank<=1?.34:.26)*clamp(.55+hb/160,.55,1.25),cl=pl.col,lm=Math.max(cl.r,cl.g,cl.b,.01),sc={r:.2*cl.r/lm+.8,g:.2*cl.g/lm+.71,b:.2*cl.b/lm+.56};g.fillStyle=rgb(sc,k*.8);if(poly(b))g.fill('evenodd')});
    g.fillStyle='rgb(20,150,140)';(data.water||[]).forEach(function(e){if(!e||!e.p)return;var a=Math.abs(ringArea(e.p));if((a<4000||/pool/i.test(e.name||''))&&!PONDS.has(e)){if(poly(e))g.fill('evenodd')}});
    g.fillStyle='rgb(3,4,6)';(data.water||[]).forEach(function(e){if(!e||!e.p)return;var a=Math.abs(ringArea(e.p));if(!(a<4000||/pool/i.test(e.name||''))||PONDS.has(e)){if(poly(e))g.fill('evenodd')}});
    var f=(data.special||{})['bellagio-fountains'];
    if(f&&isFinite(f.x)){var L=num(f.dims&&f.dims.l,300),th=num(f.rot,0)*PI/180;g.save();g.translate(f.x,f.y);g.rotate(th);
      g.fillStyle='rgb(18,24,32)';g.beginPath();g.ellipse(0,-8,L*.4,18,0,0,PI*2);g.fill();g.restore()}
    (out.frontage||[]).forEach(function(q){var gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,45);gr.addColorStop(0,'rgba(130,102,72,1)');gr.addColorStop(1,'rgba(130,96,66,0)');g.fillStyle=gr;g.fillRect(q.x-45,q.y-45,90,90)});
    // blur pyramid into the full-size map: a tight level plus a few wide ones, tapering so spill falls off rather than fogs
    var lv=[c0],w=W,h=H;for(var k=0;k<5;k++){w>>=1;h>>=1;var c=cvs(w,h),gg=c.getContext('2d');gg.imageSmoothingEnabled=true;gg.drawImage(lv[lv.length-1],0,0,w,h);lv.push(c)}
    var oc=LM.canvas,go=oc.getContext('2d');go.fillStyle='#000';go.fillRect(0,0,LM.W,LM.H);go.globalCompositeOperation='lighter';go.imageSmoothingEnabled=true;
    var wts=[.16,.36,.42,.4,.32,.22];lv.forEach(function(c,i){go.globalAlpha=wts[i];go.drawImage(c,0,0,LM.W,LM.H)});go.globalAlpha=1;
    /* SHARP part, drawn at the map's full resolution: each carriageway's own even light (lamps overlapping plus the
       vehicles' headlights), so a lit street is a visible strip of lighter asphalt with crisp edges; lots evenly lit
       by their masts. Lamp pools then go on top. */
    var X=LM.W/(bx.x1-bx.x0),Y=LM.H/(bx.y1-bx.y0);
    // RENDER SAFETY: no canvas filter anywhere. The sharp layer is drawn plain (source-over, so crossings do not double up)
    // into one half-resolution scratch canvas, then added to the map with ONE smoothed upscale (that is its only softening).
    var SW=LM.W>>1,SH=LM.H>>1,sc=cvs(SW,SH),sg=sc.getContext('2d'),SX=SW/(bx.x1-bx.x0),SY=SH/(bx.y1-bx.y0);
    sg.fillStyle='#000';sg.fillRect(0,0,SW,SH);sg.setTransform(SX,0,0,-SY,-bx.x0*SX,bx.y1*SY);sg.lineCap='round';sg.lineJoin='round';
    function gring(p){sg.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)sg.lineTo(p[i][0],p[i][1]);sg.closePath()}
    // lots: busy ones (near the resorts and arenas) lit up, empty outlying ones dimmer
    (out.lots||[]).forEach(function(fr){var v=16+46*clamp((fr.dens-.2)/.55,0,1);sg.fillStyle='rgb('+Math.round(v)+','+Math.round(v*.89)+','+Math.round(v*.78)+')';sg.beginPath();gring(fr.o);(fr.h||[]).forEach(function(hh){if(hh&&hh.length>2)gring(hh)});sg.fill('evenodd')});
    var SR={motorway:'rgb(24,22,19)',ramp:'rgb(19,17,15)',primary:'rgb(28,25,21)',secondary:'rgb(27,24,20)',minor:'rgb(16,14,12)',service:'rgb(4,4,3)'};
    // one path and one stroke per road class and whole-metre width (a few dozen strokes in all, not one per road),
    // lightest class first so brighter roads win at crossings
    var CLS=['service','minor','ramp','secondary','primary','motorway'],BK={};
    rs.forEach(function(r){if(!r||!SR[r.c]||!r.p||r.p.length<2||isB(r))return;if(num(r.level,0)>0&&r.c!=='motorway')return;
      var w=Math.max(2,Math.min(40,Math.round(rw(r)))),key=CLS.indexOf(r.c)*100+w;(BK[key]||(BK[key]=[])).push(r)});
    Object.keys(BK).map(Number).sort(function(a,b){return a-b}).forEach(function(key){var cl=CLS[Math.floor(key/100)];sg.beginPath();
      BK[key].forEach(function(r){sg.moveTo(r.p[0][0],r.p[0][1]);for(var i=1;i<r.p.length;i++)sg.lineTo(r.p[i][0],r.p[i][1])});
      sg.strokeStyle=SR[cl];sg.lineWidth=(key%100)*.7;sg.stroke()});
    go.setTransform(1,0,0,1,0,0);go.globalCompositeOperation='lighter';go.globalAlpha=1;go.imageSmoothingEnabled=true;go.drawImage(sc,0,0,LM.W,LM.H);
    sc.width=sc.height=1;
    // sharp lamp pools: inverse-cube falloff of a lamp at height (pool radius is where it has faded out), thrown a little towards the road
    function sprite(K,col){var n=64,c=cvs(n,n),cg=c.getContext('2d'),id=cg.createImageData(n,n),e=Math.pow(1+3.2*3.2,-1.5);
      for(var j=0;j<n;j++)for(var i=0;i<n;i++){var rr=Math.hypot(i+.5-n/2,j+.5-n/2)/(n/2),v=rr>=1?0:Math.sqrt(Math.max(0,(Math.pow(1+rr*rr*10.24,-1.5)-e)/(1-e))),o=(j*n+i)*4;
        id.data[o]=Math.round(255*v*col[0]);id.data[o+1]=Math.round(255*v*col[1]);id.data[o+2]=Math.round(255*v*col[2]);id.data[o+3]=255}
      cg.putImageData(id,0,0);return c}
    var SP=LK.map(function(K){return [sprite(K,K.c),sprite(K,K.sc||K.c)]});
    lamps.forEach(function(l){if(l.nopool)return;var K=LK[l.k]||LK[0],r=K.r*(l.rs||1),cx=l.x+(l.dx||0)*r*.22,cy=l.y+(l.dy||0)*r*.22;
      var px=(cx-bx.x0)*X,py=(bx.y1-cy)*Y,ang=l.tx!=null?Math.atan2(-l.ty,l.tx):0,a=1.05,b=.9;
      var jt=.82+.36*ihJ(Math.round(l.x*3),Math.round(l.y*3),l.k);
      go.setTransform(Math.cos(ang),Math.sin(ang),-Math.sin(ang),Math.cos(ang),px,py);go.globalAlpha=Math.min(1,K.pk*(l.pk||1)*jt/255);
      go.drawImage((SP[l.k]||SP[0])[l.sod?1:0],-r*X*a,-r*Y*b,2*r*X*a,2*r*Y*b)});
    go.setTransform(1,0,0,1,0,0);go.globalAlpha=1;
    LM.tex.needsUpdate=true;
  }

  function lightMapSpill(LM,out,list){if(!list.length)return;var bx=out.bbox,X=LM.W/(bx.x1-bx.x0),Y=LM.H/(bx.y1-bx.y0),g=LM.canvas.getContext('2d');
    g.save();g.globalCompositeOperation='lighter';
    list.forEach(function(s){var c=typeof s.c==='string'?new THREE.Color(s.c):s.c,l=Math.max(c.r,c.g,c.b,.01),k=s.k||.5;
      // a screen's light is mostly its average content: keep the hue but lean to warm white
      var r=Math.round(255*k*(.55*c.r/l+.45)),gg=Math.round(255*k*(.55*c.g/l+.42)),b=Math.round(255*k*(.55*c.b/l+.36)),px=(s.x-bx.x0)*X,py=(bx.y1-s.y)*Y,rr=s.r*X;
      var gr=g.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,'rgba('+r+','+gg+','+b+',.55)');gr.addColorStop(.4,'rgba('+r+','+gg+','+b+',.22)');gr.addColorStop(1,'rgba('+r+','+gg+','+b+',0)');
      g.fillStyle=gr;g.fillRect(px-rr,py-rr,2*rr,2*rr)});
    g.restore();LM.tex.needsUpdate=true}

  /* wall packs on warehouses, shops and garages: a small light on the wall every ~24 m, pooling on the yard */
  function wallPacks(list){var n=0,cap=VX.LITE?3500:9000;
    (list||[]).forEach(function(b){if(n>=cap)return;if(!(b.k===5||b.k===3||b.k===4)||b.A<500)return;var o=b.o,sp=b.k===5?24:30,acc=b.seed*sp,H=b.top-b.base;
      for(var i=0;i<o.length&&n<cap;i++){var a=o[i],c=o[(i+1)%o.length],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy);if(l<4){acc+=l;continue}var nx=dy/l,ny=-dx/l;
        for(var s=(sp-acc%sp)%sp;s<l-2;s+=sp){if(s<2)continue;var x=a[0]+dx*s/l,y=a[1]+dy*s/l,z=b.base+Math.min(H-.8,b.k===5?6:4.2);if(z<2.5)continue;
          LAMPS.push({x:x+nx*.35,y:y+ny*.35,z:z,k:7,dx:nx,dy:ny,tx:dx/l,ty:dy/l,nopole:true});n++}acc+=l}})}

  /* street-facing commerce: shopfront glazing and canopy downlights, lit sign boxes on the fascia, pylon signs at the
     kerb, fuel-station canopies; apartments are done in the shader. Hundreds of small sharp sources, clustered on the
     arterials, each with its own small pool (coloured ones through the spill list). Bounded by a cap. */
  function ctxLights(list,roads){var cap=VX.LITE?5000:13000,n=0,spill=[],cell=60,grid={},R5=VX.rng(77);
    var SIGN=[[1,.14,.08],[.12,.42,1],[.18,1,.38],[1,.58,.08],[1,.2,.5],[1,.14,.08],[1,.58,.08]];
    roads.forEach(function(r){if(r.level>0||!(r.c<=4||r.blvd))return;for(var i=1;i<r.p.length;i++){var a=r.p[i-1],b=r.p[i];
      for(var gx=Math.floor(Math.min(a[0],b[0])/cell);gx<=Math.floor(Math.max(a[0],b[0])/cell);gx++)for(var gy=Math.floor(Math.min(a[1],b[1])/cell);gy<=Math.floor(Math.max(a[1],b[1])/cell);gy++){var k=gx+','+gy;(grid[k]||(grid[k]=[])).push([a,b,r])}}});
    function near(x,y,main){var best=null,bd=48;for(var gx=Math.floor((x-48)/cell);gx<=Math.floor((x+48)/cell);gx++)for(var gy=Math.floor((y-48)/cell);gy<=Math.floor((y+48)/cell);gy++)(grid[gx+','+gy]||[]).forEach(function(e){if(main&&!(e[2].c<=3||e[2].blvd||e[2].w>=8))return;
      var a=e[0],b=e[1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2,0,1),qx=a[0]+dx*t,qy=a[1]+dy*t,d=Math.hypot(x-qx,y-qy)-e[2].w/2;if(d<bd){bd=d;best={x:qx,y:qy,d:d,r:e[2]}}});return best}
    function L(o){if(n>=cap)return false;LAMPS.push(o);n++;return true}
    // visit in a hashed order so a cap thins the whole city evenly instead of filling the first districts in the data
    list.map(function(b,i){return [ihJ(i,i*7+3,2),b]}).sort(function(a,b){return a[0]-b[0]}).forEach(function(e){var b=e[1];if(n>=cap)return;var k=b.k,H=b.top-b.base,o=b.o;if(b.base>3)return;
      var com=k===3||k===7||k===2||k===4||k===5;var small=H<7&&b.A<700;
      for(var i=0;i<o.length&&n<cap;i++){var a=o[i],c=o[(i+1)%o.length],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy);if(l<7)continue;var tx=dx/l,ty=dy/l,nx=ty,ny=-tx;
        var mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2,rd=near(mx+nx*4,my+ny*4,k!==6);if(!rd)continue;var vx=rd.x-mx,vy=rd.y-my,vl=Math.hypot(vx,vy)||1;if((vx*nx+vy*ny)/vl<.55)continue;
        var art=rd.r.c<=2||rd.r.blvd,h=ihJ(Math.round(mx),Math.round(my),5);if(k!==6&&!(rd.r.c<=3||rd.r.blvd||rd.r.w>=8))continue;
        if(k===6&&!art){if(h<.6)L({x:mx+nx*.5,y:my+ny*.5,z:b.base+2.4,k:8,nopole:true,nopool:h>.3,pk:.45,col:h<.15?[.9,.95,1]:null});break}
        if(com||(small&&art&&h<.5)){
          // glazing / canopy downlights along the frontage, every ~5 m, a pool every third
          var np=Math.max(1,Math.min(7,Math.floor(l/6))),sp=(l-3)/np,cnt=0;for(var s2=1.5+sp/2;s2<l-1.5;s2+=sp){var x=a[0]+tx*s2+nx*.9,y=a[1]+ty*s2+ny*.9;if(!L({x:x,y:y,z:b.base+Math.min(3.4,H-.5),k:8,dx:nx,dy:ny,tx:tx,ty:ty,nopole:true,nopool:(cnt++%3)!==0,pk:k===5?.6:1}))break}
          // sign boxes on the fascia: one to three coloured panels
          if(H>4.5&&(k===3||k===7||k===2||small)&&h<.5){var ns=1;for(var j=0;j<ns;j++){var f=(j+.5)/ns,x2=a[0]+tx*l*f+nx*.4,y2=a[1]+ty*l*f+ny*.4,cl=SIGN[Math.floor(ihJ(j,Math.round(mx*3),9)*SIGN.length)];
            if(!L({x:x2,y:y2,z:b.base+H-1.4,k:9,col:cl,hs:2.6,nopole:true,nopool:true,pk:1.2}))break;spill.push({x:x2+nx*6,y:y2+ny*6,r:16,c:new THREE.Color(cl[0],cl[1],cl[2]),k:.6})}}
          // pylon sign at the kerb on arterials (VDM: wx, wy, ws: the middle of the wall it was made for and its block's number, so it can go with the block, modules/devmodels.js)
          if((art||rd.r.c===3)&&l>14&&h>.3&&b.A>300){var px=rd.x-vx/vl*(rd.r.w/2+3),py=rd.y-vy/vl*(rd.r.w/2+3),cl2=SIGN[Math.floor(h*97)%SIGN.length];
            if(L({x:px,y:py,z:7+6*h,b:0,k:9,col:cl2,hs:4.5,nopool:true,pk:1.5,wx:mx,wy:my,ws:b.seed}))spill.push({x:px,y:py,r:24,c:new THREE.Color(cl2[0],cl2[1],cl2[2]),k:.75})}
          // fuel canopy: a few small buildings on arterial corners
          if(small&&art&&h>.86){var cx=mx+nx*14,cy=my+ny*14;for(var gi=0;gi<3;gi++)for(var gj=0;gj<2;gj++)L({x:cx+tx*(gi-1)*6+nx*(gj-.5)*6,y:cy+ty*(gi-1)*6+ny*(gj-.5)*6,z:5,k:10,nopole:true,nopool:!(gi===1&&gj===0),pk:1})}
          break}}});
    out.ctxLights=n;return spill}

  /* lamp heads: small bright points (real size, at least a pixel and a bit so the valley still reads as a field of lights) */
  function lampHeads(S,lamps){
    var n=lamps.length;if(!n)return;var P=new Float32Array(n*3),C=new Float32Array(n*3),Z=new Float32Array(n),F=new Float32Array(n),Q=new Float32Array(n);
    lamps.forEach(function(l,i){var K=LK[l.k]||LK[0];P[i*3]=l.x;P[i*3+1]=l.z;P[i*3+2]=-l.y;
      var h1=ihJ(Math.round(l.x*5),Math.round(l.y*5),3),h2=ihJ(Math.round(l.y*7),Math.round(l.x*7),11),w=l.col&&l.k===9?.04:.12+.2*h2,hg=K.hg*(l.k===3?.8:1.05)*Math.min(1.3,l.pk||1)*(.7+.5*h1);
      // colour temperature: the kind's own colour, pushed a little warmer (older sodium) or cooler (LED retrofits)
      var ct=h2<.12?[1,.9,.8]:h2>.9?[.94,.97,1]:[1,1,1],kc=l.col||(l.sod?(K.sc||K.c):K.c);
      C[i*3]=hg*(kc[0]*(1-w)+w)*ct[0];C[i*3+1]=hg*(kc[1]*(1-w)+w)*ct[1];C[i*3+2]=hg*(kc[2]*(1-w)+w)*ct[2];Z[i]=(l.hs||K.hs)*(.85+.3*h1);F[i]=l.k===3?34:0;Q[i]=(l.k===1||l.k===2)?1:VX.smooth(.06,.35,GMAP.core(l.x,l.y))});
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aS',new THREE.BufferAttribute(Z,1));g.setAttribute('aF',new THREE.BufferAttribute(F,1));g.setAttribute('aQ',new THREE.BufferAttribute(Q,1));
    var m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,
      uniforms:FOGU({uMin:{value:1.25},uScale:{value:500},uDPR:{value:1},uCtxK:{value:1}}),
      vertexShader:['#include <fog_pars_vertex>','attribute vec3 color;attribute float aS;attribute float aF;attribute float aQ;uniform float uCtxK;uniform float uMin;uniform float uScale;uniform float uDPR;varying vec3 vC;varying float vK;varying float vR;',
        'void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;',
        // drawn a few times the head so the bloom-free falloff fits; energy kept when the head is under a pixel
        // phase 4: a crisp bead. The sprite is the head (at least ~1.6 device px) plus a little room for a tight halo;
        // sub-pixel heads keep a floor of energy so strings of lamps still read from the opening view, then thin out far off
        ' float px=aS*uScale/-mvPosition.z;float ps=min(max(px*2.4,uMin*uDPR*2.2),64.);gl_PointSize=ps;vR=max(px/ps,.42);float a=clamp(px/(uDPR*1.2),0.,1.);vK=mix(.85,1.,a);vC=color;',
        ' vK*=mix(1.,.55,smoothstep(1400.,5200.,-mvPosition.z));',
        // lot pole heads on a regular grid fade into the lot's own glow once their spacing is under ~12 px
        ' if(aF>0.){float spx=aF*uScale/-mvPosition.z/uDPR;vK*=smoothstep(6.,13.,spx);}',
        ' vK*=mix(uCtxK,1.,aQ);',
        '#include <fog_vertex>\n}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','varying vec3 vC;varying float vK;varying float vR;',
        'void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;float r=vR;float core=mix(exp(-d*d*5.5),1.-smoothstep(r*.45,r,d),smoothstep(.43,.6,r));float halo=exp(-d*d*14.)*(1.-d)*.12;',
        ' float a=max(core,halo);if(d>1.)discard;gl_FragColor=vec4(vC*vK*a,1.);\n#ifdef USE_FOG\n gl_FragColor.rgb*=1.-smoothstep(0.,1.,1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth));\n#endif\n\n#include <tonemapping_fragment>\n}'].join('\n')});
    pointMats.push(m);var pts=new THREE.Points(g,m);pts.renderOrder=5;pts.name='lampheads';S.add(pts);
  }

  /* lamp poles: thin camera-facing strips, only for the lamps near the camera (refilled as it moves) */
  function lampPoles(S,lamps){
    var L=lamps.filter(function(l){return !l.nopole});if(!L.length)return;var N=L.length,cap=VX.LITE?1600:4500;
    var g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0, 1,0,0, 1,1,0, -1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
    var arr=new Float32Array(cap*4),at=new THREE.InstancedBufferAttribute(arr,4);at.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iP',at);g.instanceCount=0;
    var m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
      uniforms:FOGU({uCtxK:{value:1},uScale:{value:500},uDPR:{value:1},uLM:{value:LMAP.tex},uAO:{value:GMAP.tex},uLMBox:{value:LMAP.box},uLMS:{value:LMS},uAmb:{value:AMB}}),
      vertexShader:['#include <fog_pars_vertex>','attribute vec4 iP;uniform float uScale;uniform float uDPR;varying float vA;varying float vY;varying float vX;varying vec2 vB;',
        'void main(){vec3 b=iP.xyz;float h=iP.w;vec3 wp=b+vec3(0.,position.y*h,0.);vec3 tc=cameraPosition-wp;vec3 sd=normalize(vec3(-tc.z,0.,tc.x)+vec3(1e-4,0.,0.));',
        ' float D=length(tc);float pxm=uScale/D;float wr=.22*(1.-.35*position.y);float wd=max(wr,.85*uDPR/pxm);wp+=sd*position.x*wd*.5;',
        ' vA=wr/wd*(1.-smoothstep(850.,1200.,D));vY=position.y*h;vX=position.x;vB=vec2(b.x,-b.z);',
        ' vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','varying float vA;varying float vY;varying float vX;varying vec2 vB;',GLSL_GROUND,
        'void main(){vec3 L=skyLight(vec3(.6,.4,0.))*.8+gLight(vB)*gCtx(vB)*.6*exp(-vY/4.);vec3 c=vec3(.2,.2,.21)*L*(.75+.35*vX);gl_FragColor=vec4(c,vA);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n}'].join('\n')});
    pointMats.push(m);var mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=4;mesh.name='lamppoles';S.add(mesh);
    var last=new THREE.Vector3(1e9,0,0);out.polesAgain=function(){last.set(1e9,0,0)}; // VDM: a post went or came back: fill once more at the next picture
    out.views.push(function(cam){var cp=cam.position;if(cp.distanceToSquared(last)<100)return;last.copy(cp);
      var n=nearSubset(L,cp,1200,cap,function(l,j){arr[j*4]=l.x;arr[j*4+1]=(l.b||0);arr[j*4+2]=-l.y;arr[j*4+3]=l.off?0:l.z-(l.b||0)-.15}); // VDM: off: its light is hidden with its block, so no post
      g.instanceCount=n;at.needsUpdate=true});
  }
  /* fill up to cap items within R metres of the camera (R shrinks if there are too many); returns the count */
  function nearSubset(list,cp,R,cap,put){var N=list.length,i,n,R2,dx,dz,dy=cp.y*cp.y;if(dy>R*R)return 0;
    for(var pass=0;pass<4;pass++){n=0;R2=R*R;for(i=0;i<N;i++){var l=list[i];dx=l.x-cp.x;dz=-l.y-cp.z;if(dx*dx+dz*dz+dy<R2)n++}if(n<=cap)break;R*=Math.sqrt(cap/n)*.97}
    n=0;R2=R*R;for(i=0;i<N&&n<cap;i++){var q=list[i];dx=q.x-cp.x;dz=-q.y-cp.z;if(dx*dx+dz*dz+dy<R2){put(q,n);n++}}return n}

  /* ---------------- cars as small solid bodies (parked and moving) ----------------
     Local frame: x along the car (nose +x), y up, z across. A body box and a tapered cabin, no floors. */
  function carGeo(){var P=[],N=[],A=[];
    function quad(a,b,c,d,part){var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;
      [a,b,c,a,c,d].forEach(function(p){P.push(p[0],p[1],p[2]);N.push(nx/l,ny/l,nz/l);A.push(part)})}
    function prism(x0,x1,y0,y1,z,tx0,tx1,tz,pSide,pTop){ // bottom rect x0..x1, +-z at y0; top rect tx0..tx1, +-tz at y1
      var b=[[x0,y0,-z],[x1,y0,-z],[x1,y0,z],[x0,y0,z]],t=[[tx0,y1,-tz],[tx1,y1,-tz],[tx1,y1,tz],[tx0,y1,tz]];
      quad(t[0],t[3],t[2],t[1],pTop);quad(b[0],t[0],t[1],b[1],pSide);quad(b[2],t[2],t[3],b[3],pSide);quad(b[1],t[1],t[2],b[2],pSide);quad(b[3],t[3],t[0],b[0],pSide)}
    prism(-2.2,2.2,.32,.92,.88,-2.15,2.12,.84,0,0);prism(-1.35,1.0,.92,1.4,.8,-1.05,.55,.66,1,2);
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aPart',new THREE.Float32BufferAttribute(A,1));return g}
  function carMesh(S,cap,name){
    var base=carGeo(),g=new THREE.InstancedBufferGeometry();['position','normal','aPart'].forEach(function(k){g.setAttribute(k,base.attributes[k])});
    var a=new Float32Array(cap*4),b=new Float32Array(cap*4),ia=new THREE.InstancedBufferAttribute(a,4),ib=new THREE.InstancedBufferAttribute(b,4);ia.setUsage(THREE.DynamicDrawUsage);ib.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iA',ia);g.setAttribute('iB',ib);g.instanceCount=0;
    var m=new THREE.ShaderMaterial({fog:true,uniforms:FOGU({uCtxK:{value:1},uLM:{value:LMAP.tex},uAO:{value:GMAP.tex},uLMBox:{value:LMAP.box},uLMS:{value:LMS},uAmb:{value:AMB}}),
      vertexShader:['#include <fog_pars_vertex>','attribute float aPart;attribute vec4 iA;attribute vec4 iB;varying vec3 vN;varying vec3 vCol;varying float vPart;varying vec3 vW;varying float vY;',
        'void main(){float c=cos(iA.w),s=sin(iA.w);vec3 lp=position*vec3(iB.w,1.+(iB.w-1.)*1.6,1.);',
        ' vec3 wp=vec3(iA.x+lp.x*c-lp.z*s,iA.y+lp.y,iA.z-(lp.x*s+lp.z*c));vN=vec3(normal.x*c-normal.z*s,normal.y,-(normal.x*s+normal.z*c));',
        ' vCol=iB.rgb;vPart=aPart;vW=wp;vY=lp.y;vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','varying vec3 vN;varying vec3 vCol;varying float vPart;varying vec3 vW;varying float vY;',GLSL_GROUND,
        'void main(){vec3 N=normalize(vN);vec2 p=vec2(vW.x,-vW.z);float up=max(N.y,0.);',
        ' vec3 L=skyLight(N)+gLight(p)*gCtx(p)*(.3+.7*up);',
        ' vec3 alb=vPart>.5&&vPart<1.5?vec3(.016,.018,.022):vCol;vec3 c=alb*L*(.55+.45*smoothstep(.3,.7,vY));',
        ' vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(N,V),0.),4.);',
        ' c+=(vPart>.5&&vPart<1.5?.9:.35)*(.04+fr)*(vec3(.03,.04,.07)+gLight(p)*.25*up);',
        ' gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n}'].join('\n')});
    var mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.name=name;S.add(mesh);
    return {mesh:mesh,g:g,a:a,b:b,ia:ia,ib:ib}}
  /* parked cars: the same stalls and occupancy the lot shader paints, as 3D bodies near the camera */
  function parkedCars(S,out){
    var list=[];(out.lots||[]).forEach(function(fr){var ax=fr.ax,ay=fr.ay,lx=-ay,ly=ax,th=Math.atan2(ly,lx);
      for(var band=0;band*18.6<fr.rL;band++)for(var row=1;row<=2;row++){var cy=band*18.6+(row===1?2.9:15.7);if(cy<3||cy>fr.rL-3)continue;
        for(var cx=1;cx*2.7<=fr.qL-2;cx++){var qx=cx*2.7;if(qx<2)continue;var cid=band*2+row;if(!(ihJ(cx,cid,fr.seed)<=fr.dens*.999))continue;
          var wx=fr.ox+qx*ax-cy*ay,wy=fr.oy+qx*ay+cy*ax;
          if(!inRing([wx+lx*2.1,wy+ly*2.1],fr.o)||!inRing([wx-lx*2.1,wy-ly*2.1],fr.o))continue;
          if((fr.h||[]).some(function(h){return inRing([wx,wy],h)}))continue;
          var col=CARCOL[carColour(ihJ(cx,cid,fr.seed+3))],sz=ihJ(cid,cx,fr.seed+5);
          // nose in: row 1 cars face the back line (-r), row 2 face +r; the cabin sits toward the rear
          list.push({x:wx,y:wy,th:row===1?th+PI:th,c:col,s:sz>.78?1.1:sz<.12?.93:1})}}});
    out.parked=list.length;if(!list.length)return;
    var cap=Math.min(list.length,VX.LITE?1200:4000),M=carMesh(S,cap,'parked'),last=new THREE.Vector3(1e9,0,0);
    out.views.push(function(cam){var cp=cam.position;if(cp.distanceToSquared(last)<100)return;last.copy(cp);
      var n=nearSubset(list,cp,1150,cap,function(q,j){M.a[j*4]=q.x;M.a[j*4+1]=0;M.a[j*4+2]=-q.y;M.a[j*4+3]=q.th;M.b[j*4]=q.c[0];M.b[j*4+1]=q.c[1];M.b[j*4+2]=q.c[2];M.b[j*4+3]=q.s});
      M.g.instanceCount=n;M.ia.needsUpdate=true;M.ib.needsUpdate=true;M.mesh.visible=n>0});
  }

  /* ---------------- context buildings (the ~6,600 that are not resorts) ----------------
     ty (aInfo.y): 0 unused, 1 apartments, 2 offices, 3 shops and commercial, 4 parking garage, 5 warehouse, 6 house, 7 hotel.
     Roofs are albedo lit by the sky glow, with membrane seams, plant and skylights; walls take the ground light from below;
     windows are panes inside 3.8 m bays on 3.2 m floors, lit sparsely by type. */
  function ctxBuildingMat(){
    var U=FOGU({uWide:{value:0},uCtxK:{value:1},uHover:{value:-9},uFocus:{value:-9},uDim:{value:0},uTime:{value:0},uLM:{value:LMAP.tex},uAO:{value:GMAP.tex},uLMBox:{value:LMAP.box},uLMS:{value:LMS},uAmb:{value:AMB}});
    var m=new THREE.ShaderMaterial({fog:true,extensions:{derivatives:true},uniforms:U,
      vertexShader:['#include <fog_pars_vertex>','attribute vec4 aInfo;attribute vec3 aMisc;varying vec4 vInfo;varying vec3 vMisc;varying vec3 vWP;varying vec3 vN;',
        'void main(){vInfo=aInfo;vMisc=aMisc;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','uniform float uDim;uniform float uTime;uniform float uWide;varying vec4 vInfo;varying vec3 vMisc;varying vec3 vWP;varying vec3 vN;',GLSL_GROUND,GLSL_N,
        'float fbox(vec2 f,vec2 lo,vec2 hi,vec2 fw){vec2 a=clamp((f-lo)/fw+.5,0.,1.)*clamp((hi-f)/fw+.5,0.,1.);return a.x*a.y;}',
        'void main(){float ty=floor(vInfo.y+.5),base=vInfo.z,top=vInfo.w,u=vMisc.x,seed=vMisc.y,roof=vMisc.z;',
        ' vec2 p=vec2(vWP.x,-vWP.z);float hgt=vWP.y-base,H=max(top-base,1.);vec3 N=normalize(vN);',
        ' float s1=hh(vec2(seed*97.1,1.3)),s2=hh(vec2(seed*41.3,7.1)),s3=hh(vec2(seed*13.7,3.7));',
        ' vec3 alb;vec3 E=vec3(0.);vec3 L;',
        ' if(roof>.5){',
        '  vec2 ax=vec2(cos(u),sin(u));vec2 q=vec2(dot(p,ax),dot(p,vec2(-ax.y,ax.x)));vec2 fq=fwidth(q);float fwq=max(max(fq.x,fq.y),1e-4);',
        // roof kinds by building: white or grey single-ply, gravel ballast, dark bitumen; repairs and ponding stains
        // most flat commercial roofs here are white or pale grey cool roofs, bright from the air (owner's blue hour aerial, photo 3)
        '  float rk=s1<.42?0.:s1<.68?1.:s1<.86?2.:3.;if((ty>2.5&&ty<3.5||ty>4.5&&ty<5.5)&&s1<.6)rk=0.;',
        '  vec3 rc=rk<.5?vec3(.4,.405,.41):rk<1.5?vec3(.22,.222,.225):rk<2.5?vec3(.15,.138,.115):vec3(.078,.076,.076);',
        // a cool roof weathers: grime spreads from the drains and the low edges, so white is never even
        '  if(rk<.5){rc*=.82+.18*smoothstep(.2,.8,bn(q+seed*29.,9.,fwq))*(.85+.15*bn(q+seed*3.,30.,fwq));}',
        // in the overview the city stays quiet behind the Strip (LEGIBLE OVERVIEW): the bright roofs settle back toward grey
        '  rc=mix(rc,min(rc,vec3(.21,.21,.205)),uWide);',
        '  if(ty>5.5&&ty<6.5)rc=mix(vec3(.08,.068,.058),vec3(.11,.094,.078),s2);',
        '  rc*=(.88+.24*bn(q+seed*53.,14.,fwq))*(.96+.08*bn(q+seed*19.,2.,fwq))*(.9+.2*bn(q+seed*7.,40.,fwq));',
        // roofs are re-covered in sections: bands across the long axis in slightly different tones (newer, older, patched)
        '  {float bwd=22.+26.*s3;float bi=floor(q.x/bwd);float bt=hh(vec2(bi,seed*41.));float edge=clamp((min(fract(q.x/bwd),1.-fract(q.x/bwd))*bwd)/max(fq.x,.01),0.,1.);rc*=mix(1.,.86+.26*bt,step(.35,s2)*mix(1.,.6,1.-edge));}',
        '  if(rk>1.5&&rk<2.5)rc*=.9+.2*bn(q*1.9+seed,1.,fwq);',
        // kind 10: dark steel sheet with standing seams along the long side
        '  if(ty>9.5)rc=vec3(.088,.093,.098)*(.84+.32*bn(vec2(q.x*.2,q.y)+7.,3.,fwq))*(1.-.45*ln(abs(fract(q.y/1.2+.5)-.5)*1.2,.07,fq.y));',
        // parapet: a lighter coping on the outer 0.3 m, then the wall's shadow falling inward; averaged away once sub-pixel
        '  {float ed=clamp(roof-1.,0.,1.)*1.6;float fe=max(fwidth(ed),1e-3);float cop=clamp((.3-ed)/fe+.5,0.,1.);float shd=(1.-smoothstep(.3,1.6,ed))*(1.-cop);',
        '   float k=smoothstep(.4,1.2,fe);rc*=mix(1.+.35*cop-.38*shd,1.,k);}',
        // repairs: rectangles of newer or older sheet aligned with the roof, sparse; they fade to their mean far off
        '  vec2 rpc=q/vec2(13.,9.);vec2 rid=floor(rpc);float rph=hh(rid+seed*71.);vec2 rpf=(fract(rpc)-.5)*vec2(13.,9.);vec2 rpb=vec2(2.+3.5*hh(rid+1.),1.5+2.5*hh(rid+2.));',
        '  float rp=clamp(.5-rbox(rpf,rpb,.1)/fwq,0.,1.)*step(.84,rph);rp=mix(rp,.16*4.*rpb.x*rpb.y/117.,smoothstep(.3,1.,fwq/rpb.y));',
        '  rc=mix(rc,rc*(rph>.93?1.22:.66),rp*step(rk,2.5)*step(ty,5.5));',
        '  if(rk<1.5&&ty<5.5&&ty!=4.)rc*=1.-.14*ln(abs(fract(q.y/3.+.5)-.5)*3.,.04,fq.y);', // membrane seams
        '  if(ty>3.5&&ty<4.5){', // garage top deck: striped asphalt, cars, pools under light poles
        '   rc=vec3(.11,.11,.115)*(.92+.16*bn(q,9.,fwq));float y=mod(q.y,16.);float row=y<5.?1.:(y>11.?2.:0.);float cx=floor(q.x/2.6+.5);float fx=q.x-cx*2.6;',
        '   float pnt=step(.5,row)*ln(abs(fx)-1.3,.05,fq.x);pnt=mix(pnt,.03,smoothstep(.45,1.3,fwq));rc=mix(rc,vec3(.5,.5,.47),pnt);',
        '   vec2 cell=vec2(cx,floor(q.y/16.)*2.+row);float has=step(.5,row)*step(hh(cell+seed*7.),.45);vec2 f=vec2(fx,y-(row<1.5?2.5:13.5));float sd=rbox(f,vec2(.88,2.2),.35);',
        '   float cov=clamp(.5-sd/fwq,0.,1.)*has*(1.-smoothstep(.5,1.3,fwq));vec3 cb=mix(vec3(.03),vec3(.45,.45,.44),step(.55,hh(cell+3.)));rc=mix(rc,mix(cb,vec3(.02),clamp(.5-rbox(f,vec2(.7,1.1),.25)/fwq,0.,1.)*.7),cov);',
        // far off: rows of cars become lighter bands (box-filtered), not a vanishing act
        '   float fy=max(fq.y,1e-3);float rwm=clamp((2.5-abs(y-2.5))/fy+.5,0.,1.)+clamp((2.5-abs(y-13.5))/fy+.5,0.,1.);rwm=mix(min(rwm,1.),.625,smoothstep(.25,.7,fy/16.));',
        '   rc=mix(rc,mix(rc,vec3(.17,.17,.175),rwm*.3*(.7+.6*bn(q+seed*9.,7.,fwq))),smoothstep(.5,1.3,fwq));',
        // deck lights on short poles: overlapping pools that settle to their even mean once a pool is a few pixels
        '   vec2 lq=vec2(mod(q.x,22.)-11.,mod(q.y,16.)-8.);float pool=exp(-dot(lq,lq)/45.);pool=mix(pool,.4,smoothstep(.12,.45,fwq/16.));',
        '   E+=rc*vec3(.95,.97,1.)*(.16*pool+.55);',
        '  }else{',
        // rooftop plant: units on a loose 10 m grid with a fan and a soft shadow; warehouse skylights
        '   float dens=ty>4.5&&ty<5.5?.38:(ty>5.5&&ty<6.5||ty>9.5)?0.:(H>20.?.5:.46);vec2 cid=floor(q/10.);vec2 cf=q-(cid+.5)*10.;float pr=hh(cid+seed*31.);',
        // from afar the units are their average: a roof with plant on it reads a little darker and busier, not bare
        '   rc*=1.-.16*dens*smoothstep(1.6,3.2,fwq);',
        '   if(pr<dens){vec2 off=(vec2(hh(cid+1.3),hh(cid+2.7))-.5)*4.;vec2 f=cf-off;float big=step(.5,hh(cid+4.1));vec2 hb=mix(vec2(1.2,.85),vec2(2.4,1.5),big);',
        '    float ub=rbox(f,hb,.08);float cov=clamp(.5-ub/fwq,0.,1.);float sh=clamp(.5-rbox(f-vec2(.45,-.45),hb,.35)/fwq,0.,1.)*(1.-cov);float near=1.-smoothstep(1.6,3.2,fwq);',
        '    float fan=1.-smoothstep(.32,.42,length(f-vec2(hb.x*.45,0.)));rc*=1.-.45*sh*near;rc=mix(rc,vec3(.27,.27,.27)*(1.-.65*fan),cov*near);}',
        // warehouse skylights: rows along the long axis on this building's own spacing, units of uneven length with
        // gaps, whole rows missing; dark glass with the sky in it, a few lit from inside (night shift)
        '   if(ty>4.5&&ty<5.5&&s2>.25){float rs=18.+18.*s2,us=5.5+4.*s3;float ri=floor(q.y/rs);float ron=step(.3,hh(vec2(ri,seed*3.1)));',
        '    float ui=floor(q.x/us);float uon=step(.18,hh(vec2(ui,ri+seed*5.)));vec2 sg=vec2((fract(q.x/us)-.5)*us,(fract(q.y/rs)-.5)*rs);',
        '    float sk=rbox(sg,vec2(us*.5-.9-.6*hh(vec2(ui,ri+9.)),.75),.05);float cov=clamp(.5-sk/fwq,0.,1.)*ron*uon;',
        '    float avg=ron*.75*2.*.6*(us-1.8)/(rs*us);cov=mix(cov,avg,smoothstep(.4,1.2,fwq));',
        '    float lit=step(.7,hh(vec2(ri,seed*7.)))*step(.5,s3);rc=mix(rc,vec3(.035,.04,.05),cov*.9);E+=vec3(1.,.86,.62)*.07*cov*lit;}',
        '  }',
        '  alb=rc;vec3 lr=gLightB(p,3.);L=skyLight(vec3(0.,1.,0.))+mix(vec3(dot(lr,vec3(.3,.5,.2))),lr,.4)*.45;',
        ' }else{',
        '  float fu=fwidth(u),fh=fwidth(hgt);',
        '  vec3 st=s2<.3?vec3(.3,.272,.228):s2<.55?vec3(.255,.252,.246):s2<.8?vec3(.33,.315,.29):vec3(.3,.255,.2);',
        '  if(ty>1.5&&ty<2.5&&s3<.6)st=vec3(.11,.13,.155);', // office curtain wall
        '  alb=st*.72*(.92+.16*bn(vec2(u,hgt)+seed*30.,7.,max(fu,fh)));',
        // walls: half the sky, a trace of the west afterglow, light from the ground (lamp pools, spill) falling off up the wall
        '  float gck=gCtx(p);vec3 gl=gLight(p)*gck,glb=gLightB(p,4.)*gck;',
        '  L=skyLight(N)*.9+gl*1.05*exp(-hgt/8.)+glb*.45*exp(-hgt/30.)+vec3(.05,.032,.016)*exp(-hgt/5.)*step(.004,dot(glb,vec3(.33)));',
        '  L*=1.-.5*exp(-hgt/1.2);',
        '  float fl=ty>2.5&&ty<3.5?4.2:3.2,bw=3.8,gf=ty>2.5&&ty<3.5?4.4:(ty>5.5&&ty<6.5?.9:1.);',
        '  vec2 g=vec2(u/bw,(hgt-gf)/fl);vec2 id=floor(g),f=fract(g);vec2 fg=fwidth(g);float far=smoothstep(.3,.8,max(fg.x,fg.y));',
        '  float inW=step(0.,hgt-gf)*step(hgt,H-1.1)*step(4.,H);float pane=fbox(f,vec2(.22,.26),vec2(.78,.8),fg)*inW;float pa=.56*.54;',
        '  float lit=0.,ml=0.;vec3 wc=vec3(1.,.74,.46);',
        '  if(ty<.5||ty>6.5||(ty>.5&&ty<1.5)||(ty>5.5&&ty<6.5)){', // homes and hotels: by unit (two bays), warm, curtains half drawn
        // occupancy clusters (a few units by a couple of floors), a per-floor bias and per-building mood; brightness and
        // colour temperature vary unit to unit; far off, each patch keeps its own average instead of one even glow
        '   vec2 un=vec2(floor(id.x/2.),id.y);float r=hh(un+seed*17.);float pl=(ty>6.5?.5:ty>5.5?.32:.32)*(.7+.6*s3);',
        '   float clu=vn(un/vec2(2.3,1.7)+seed*13.),cf=vn(vec2(u/(bw*7.),hgt/(fl*4.))+seed*7.);float pf=.75+.5*hh(vec2(id.y,seed*5.));',
        '   float pc=clamp(pl*(.25+1.5*clu)*pf,0.,.95);',
        '   lit=step(r,pc)*(.25+.75*hh(un+3.1));ml=pl*.62*(.45+1.1*cf)*pf;',
        '   float tk=hh(un+5.);wc=tk<.55?vec3(1.,.62,.32):tk<.85?vec3(1.,.76,.5):vec3(1.,.88,.74);if(hh(un+8.)>.95)wc=vec3(.55,.7,1.);',
        '   wc=mix(wc,mix(vec3(1.,.66,.38),vec3(1.,.8,.6),cf),far);',
        '  }else if(ty<2.5){', // offices: a few floors left on, the rest dark
        '   float fr=hh(vec2(id.y,seed*13.));lit=step(fr,.24)*step(.2,hh(id+seed))*.85+step(.975,hh(id+seed*3.))*.6;ml=.24*.68+.015;wc=vec3(.95,.93,.86);',
        '  }else if(ty<3.5){', // shops: lit glazing at street level, a few lit signs above
        '   inW=step(.4,hgt)*step(hgt,3.5);float seg=floor(u/6.5);float sl=step(.45,hh(vec2(seg,seed*7.)));vec2 sf=vec2(fract(u/6.5),(hgt-.4)/3.1);',
        '   pane=fbox(sf,vec2(.06,.0),vec2(.94,1.),vec2(fu/6.5,fh/3.1))*inW;lit=sl*.9;ml=.45*.85;wc=vec3(1.,.88,.68);pa=.85*3.1/max(H,4.);',
        '   float sb=step(H-2.4,hgt)*step(hgt,H-.9)*step(.62,hh(vec2(seg*.37,seed*29.)))*step(H,22.);vec3 hc=s3>.8?vec3(.3,.7,1.):s3>.6?vec3(1.,.35,.25):vec3(1.,.82,.55);E+=hc*sb*.5*(1.-far*.5);',
        '  }else if(ty<4.5){', // parking garage: open decks under cool fluorescent light
        '   float lv=fract(hgt/3.1);float open=smoothstep(.36,.42,lv)*(1.-smoothstep(.9,.96,lv))*step(hgt,H-.6)*step(.5,hgt);float fo=mix(open,.5*step(hgt,H-.6),far);',
        '   alb=mix(alb,vec3(.018,.019,.022),fo);E+=vec3(.78,.88,1.)*(.06*fo+.5*exp(-pow((lv-.88)*18.,2.))*open*(1.-far)+.05*far*step(hgt,H-.6));',
        '   float car=step(.55,hh(vec2(floor(u/2.6),floor(hgt/3.1))+seed))*smoothstep(.4,.45,lv)*(1.-smoothstep(.62,.66,lv))*(1.-far);alb=mix(alb,vec3(.06),car*open*.6);',
        '   pane=0.;',
        '  }else{pane=0.;', // warehouse: blank walls with dock doors
        '   if(far<.9){float blk=hh(vec2(floor(u/36.),seed*17.));if(blk>.6){float fd=fract(u/5.);float door=step(.16,fd)*step(fd,.84)*step(.25,hgt)*step(hgt,4.3);alb*=1.-.45*door;}}',
        '  }',
        '  if(ty>.5&&ty<1.5&&H>6.){float sp=26.+14.*s2;float sx=(fract(u/sp+s3)-.5)*sp;float fsx=max(fu,1e-3);float stc=clamp((1.1-abs(sx))/fsx+.5,0.,1.);stc=mix(stc,2.2/sp,smoothstep(.4,1.5,fsx));',
        '   float fl2=fract(hgt/3.2);float ffl=max(fh/3.2,1e-3);float cor=clamp((.12-abs(fl2-.86))/ffl+.5,0.,1.);cor=mix(cor,.24,smoothstep(.3,.9,ffl*3.2/.8));',
        '   float inb=step(.5,hgt)*step(hgt,H-.6);E+=vec3(.85,.92,1.)*1.2*stc*inb*step(.4,s1)+vec3(1.,.84,.62)*.75*cor*inb*step(.55,s2)*(1.-stc);}',
        '  vec3 glass=vec3(.022,.025,.03);',
        '  alb=mix(alb,glass,mix(pane,pa*inW*.7,far));',
        '  E+=wc*mix(lit*pane,ml*pa*inW,far)*.75;',
        // glass catches a little of the sky glow
        '  E+=vec3(.006,.008,.014)*mix(pane,pa*inW,far);',
        // towers over 40 m: either a reflective curtain wall (offices, some hotels) or a floodlit masonry face; never a grey box with punched holes
        '  if(H>40.){vec3 Vv=normalize(cameraPosition-vWP);float frs=.06+.94*pow(1.-clamp(dot(N,Vv),0.,1.),4.);float rel=clamp(hgt/H,0.,1.);',
        '   if(true){vec3 gt=s1<.4?vec3(.012,.018,.028):s1<.7?vec3(.018,.02,.024):vec3(.022,.018,.014);alb=gt;',
        '    vec3 sky=mix(vec3(.09,.07,.075),vec3(.03,.045,.1),rel);',
        '    float slab=clamp((.25-abs((fract(hgt/3.6)-.5)*3.6))/max(fh,1e-3)+.5,0.,1.);slab=mix(slab,.14,smoothstep(.3,1.,fh/3.6));',
        '    E=E*.35+sky*frs*1.6+vec3(.5,.55,.6)*.035*slab+gl*.12*exp(-hgt/12.)+vec3(.9,.95,1.)*1.4*smoothstep(H-2.5,H-.6,hgt)+vec3(1.,.8,.55)*.7*mix(step(.96,hh(vec2(floor(u/4.),floor(hgt/3.6))+seed*3.)),.04,far)*step(4.,hgt)*step(hgt,H-3.);}',
        '   else{vec3 fc=s2<.5?vec3(1.,.8,.56):vec3(.95,.9,.82);E+=alb*fc*(.9*exp(-hgt/24.)+.16+.5*smoothstep(H-5.,H-.5,hgt))*(.85+.3*bn(vec2(u,hgt)+seed*9.,14.,max(fu,fh)));}}',
        // kind 9: the Veer towers. Panes 1.45 m wide on 37 floors, yellow ceramic print or clear glass in short runs; each step fades to
        // its own average before it gets smaller than a pixel. No sun shades on the north side.
        '  if(ty>8.5&&ty<9.5){vec3 Vv=normalize(cameraPosition-vWP);vec2 pc=vec2(u/1.45,hgt/3.735),pn=floor(pc),pf=fract(pc),pw=max(fwidth(pc),vec2(1e-4));',
        '   float hc=hh(vec2(floor(pn.x/3.),floor(pn.y/2.))+seed*37.),hf=hh(pn+seed*11.);float yl=mix(step(.54,.6*hc+.4*hf),clamp(1.5*hc-.35,0.,1.),smoothstep(.35,1.1,max(pw.x,pw.y)));yl=mix(yl,.42,smoothstep(.35,1.1,max(pw.x/3.,pw.y/2.)));',
        '   float mu=ln(abs(pf.x-.5)-.5,.045,pw.x),sh=ln(abs(pf.y-.5)-.5,N.z<-.6?.03:.085,pw.y);',
        '   vec3 R=reflect(-Vv,N);float fr=.1+.9*pow(1.-clamp(dot(N,Vv),0.,1.),5.);vec3 sk=skyRefl(R);',
        '   alb=mix(vec3(.1,.14,.145),vec3(.62,.42,.055),yl);E=sk*fr*mix(1.,.45,yl)+vec3(.022,.036,.042)*(1.-yl);',
        '   float rm=step(.93,hh(vec2(floor(pn.x/3.),pn.y)+seed*5.))*(.4+.6*hf);rm=mix(rm,.049,smoothstep(.35,1.1,max(pw.x/3.,pw.y)));E+=vec3(1.,.74,.46)*.3*rm*(1.-yl)*step(4.,hgt);',
        '   float dk=1.-max(mu*.6,sh*.85);alb*=dk;E*=dk;',
        '   float cr=step(H-6.,hgt);float sl=mix(step(.45,fract(hgt/.8)),.55,smoothstep(.3,1.,fh/.8));alb=mix(alb,mix(vec3(.3,.21,.05),vec3(.03,.03,.032),sl),cr);E*=1.-cr*.85;}',
        ' }',
        ' bool hot=false;float dim=uDim;',
        ' vec3 c=alb*L*(1.-dim*.55)+E*gCtx(p)*(1.-dim*.6);c*=mix(1.,mix(.7,1.,smoothstep(.4,.8,gAO(p).b)),uWide);',
        ' gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n}'].join('\n')});
    m.userData.u=U;return m;
  }

  /* ---------------- frontage: where each resort meets Las Vegas Blvd ---------------- */
  function frontage(data,out){
    var blvd=[];(data.roads||[]).forEach(function(r){if(r&&r.p&&/las vegas (boulevard|blvd)/i.test(r.name||''))blvd.push(r.p)});
    var res=[];if(!blvd.length)return res;
    out.places.forEach(function(pl){if(pl.kind!=='resort'||pl.side==='off')return;
      var best=null,bd=1e9;blvd.forEach(function(p){for(var i=1;i<p.length;i++){var ax=p[i-1][0],ay=p[i-1][1],dx=p[i][0]-ax,dy=p[i][1]-ay,l2=dx*dx+dy*dy||1,t=clamp(((pl.x-ax)*dx+(pl.y-ay)*dy)/l2,0,1),x=ax+dx*t,y=ay+dy*t,d=Math.hypot(pl.x-x,pl.y-y);if(d<bd){bd=d;best={x:x,y:y,dx:dx,dy:dy}}}});
      if(!best||bd>650)return;var l=Math.hypot(best.dx,best.dy)||1,tx=best.dx/l,ty=best.dy/l,nx=pl.x-best.x,ny=pl.y-best.y,nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
      res.push({pl:pl,bx:best.x,by:best.y,tx:tx,ty:ty,nx:nx,ny:ny,x:best.x+nx*Math.min(55,bd*.5),y:best.y+ny*Math.min(55,bd*.5)})});
    return res}

  /* ---------------- structure kit ----------------
     Everything built of plain boxes and strips (freeway slabs and parapets, piers, gantries, masts,
     guideways, stations, bridges, sign pylons) lands in three draw calls: merged strips, instanced
     solid boxes, instanced lit boxes. Solids pick up the ground light map from below. */
  function makeKit(){
    var sb=[],gb=[],rp=new Buf(1<<15),rn=new Buf(1<<15),rc=new Buf(1<<15),K={};
    K.box=function(x,y,yc,sx,sy,sz,ang,col,emis){(emis?gb:sb).push([x,yc,-y,sx,sy,sz,ang||0,col[0],col[1],col[2]])};
    K.glow=function(x,y,yc,sx,sy,sz,ang,col){gb.push([x,yc,-y,sx,sy,sz,ang||0,col[0],col[1],col[2]])};
    // quad from 4 scene points with a scene normal
    K.quad=function(q,nx,ny,nz,col){[0,1,2,0,2,3].forEach(function(i){rp.push(q[i][0],q[i][1],q[i][2]);rn.push(nx,ny,nz);rc.push(col[0],col[1],col[2])})};
    K.wall=function(x0,y0,x1,y1,b0,b1,t0,t1,nx,ny,col){K.quad([[x0,b0,-y0],[x1,b1,-y1],[x1,t1,-y1],[x0,t0,-y0]],nx,0,-ny,col)};
    K.flat=function(x0,y0,x1,y1,ox,oy,h0,h1,col){K.quad([[x0,h0,-y0],[x1,h1,-y1],[x1+ox,h1,-(y1+oy)],[x0+ox,h0,-(y0+oy)]],0,1,0,col)};
    K.finish=function(S){
      if(rp.n){var P=new Float32Array(rp.arr()),N=new Float32Array(rn.arr());flipToNormals(P,N);var g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(rc.arr()),3));g.computeBoundingSphere();
        var m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0});lmStd(m,.9);S.add(new THREE.Mesh(g,m))}
      var bg=new THREE.BoxGeometry(1,1,1);bg.setIndex(Array.prototype.slice.call(bg.index.array,0,18).concat(Array.prototype.slice.call(bg.index.array,24)));var mt=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3(),cl=new THREE.Color();
      function inst(list,mat){if(!list.length)return;var im=new THREE.InstancedMesh(bg,mat,list.length);
        list.forEach(function(b,i){e.set(0,b[6],0);q.setFromEuler(e);v.set(b[0],b[1],b[2]);sc.set(b[3],b[4],b[5]);mt.compose(v,q,sc);im.setMatrixAt(i,mt);cl.setRGB(b[7],b[8],b[9]);im.setColorAt(i,cl)});
        im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;S.add(im);return im}
      var sm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,metalness:0});lmStd(sm,.9);inst(sb,sm);
      inst(gb,new THREE.MeshBasicMaterial({color:0xffffff}));
      K.counts={strips:rp.n/9,solid:sb.length,glow:gb.length}};
    return K}
  function lmStd(m,k){
    m.onBeforeCompile=function(sh){sh.uniforms.uLM={value:LMAP.tex};sh.uniforms.uLMBox={value:LMAP.box};
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP2;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvWP2=(modelMatrix*w).xyz;}');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP2;\n'+GLSL_LM).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*lmap(vec2(vWP2.x,-vWP2.z))*'+k.toFixed(2)+'*(.3+.7*exp(-vWP2.y/14.));')};
    m.customProgramCacheKey=function(){return 'lmstd'+k}}

  /* ---------------- monorail and resort trams ----------------
     Rail ways chained into lines; box-girder guideway on piers; stations as side platforms under a
     canopy; one train per line shuttling between its ends and stopping at stations. */
  function monorail(S,data){
    function near(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])<1.5}
    var byName={};(data.rail||[]).forEach(function(r){if(!r||!r.p||r.p.length<2)return;var nm=r.name||'rail';if(!/monorail|tram|express/i.test(nm))return;var p=cleanLine(r.p);if(p.length<2)return;(byName[nm]||(byName[nm]=[])).push(p)});
    var chains=[];
    Object.keys(byName).forEach(function(nm){var segs=byName[nm].slice();
      while(segs.length){var ch=segs.shift().slice(),grew=true;
        while(grew){grew=false;for(var i=0;i<segs.length;i++){var s=segs[i],a=ch[0],b=ch[ch.length-1],s0=s[0],s1=s[s.length-1];
          if(near(b,s0))ch=ch.concat(s.slice(1));else if(near(b,s1))ch=ch.concat(s.slice().reverse().slice(1));else if(near(a,s1))ch=s.slice(0,-1).concat(ch);else if(near(a,s0))ch=s.slice().reverse().slice(0,-1).concat(ch);else continue;
          segs.splice(i,1);grew=true;break}}
        var cum=cumOf(ch);if(cum[cum.length-1]>8)chains.push({name:nm,p:ch,cum:cum,L:cum[cum.length-1],top:/monorail/i.test(nm)?10.5:8.5})}});
    var BEAM=[.3,.3,.32],SIDE=[.2,.2,.22],PIER=[.18,.18,.2];
    chains.forEach(function(ch){var top=ch.top,mono=/monorail/i.test(ch.name);
      ribbon(ch.p,mono?.9:1.6,top,function(a,c){var nl=[a.lx-a.rx,a.ly-a.ry],l=Math.hypot(nl[0],nl[1])||1;nl[0]/=l;nl[1]/=l;
        KIT.quad([[a.lx,top,-a.ly],[c.lx,top,-c.ly],[c.rx,top,-c.ry],[a.rx,top,-a.ry]],0,1,0,BEAM);
        KIT.wall(a.lx,a.ly,c.lx,c.ly,top-1.6,top-1.6,top,top,nl[0],nl[1],SIDE);KIT.wall(a.rx,a.ry,c.rx,c.ry,top-1.6,top-1.6,top,top,-nl[0],-nl[1],SIDE)});
      for(var s=12;s<ch.L;s+=30){var o=sampleAt(ch.p,ch.cum,s),ang=Math.atan2(o.dy,o.dx);KIT.box(o.x,o.y,(top-1.6)/2,1.3,top-1.6,1.3,ang,PIER);KIT.box(o.x,o.y,top-2.1,1.4,1,mono?2.6:3.2,ang,PIER)}});
    // stations
    var trainStops=chains.map(function(){return []});
    var doneSt=[];(data.stations||[]).forEach(function(st){if(!isFinite(st.x))return;if(doneSt.some(function(d){return Math.hypot(d[0]-st.x,d[1]-st.y)<45}))return;doneSt.push([st.x,st.y]);var hits=[];
      chains.forEach(function(ch,ci){var q=closestOn(ch.p,ch.cum,st.x,st.y);if(q.d<32)hits.push({ci:ci,q:q,ch:ch})});if(!hits.length)return;
      hits.sort(function(a,b){return a.q.d-b.q.d});var h0=hits[0],dx=h0.q.dx,dy=h0.q.dy,nx=-dy,ny=dx,ang=Math.atan2(dy,dx),mono=/monorail/i.test(h0.ch.name),top=h0.ch.top;
      var ks=hits.filter(function(h){return Math.abs(h.q.dx*dx+h.q.dy*dy)>.9}).map(function(h){return (h.q.x-h0.q.x)*nx+(h.q.y-h0.q.y)*ny}),k0=Math.min.apply(null,ks),k1=Math.max.apply(null,ks),km=(k0+k1)/2;
      hits.forEach(function(h){if(trainStops[h.ci].every(function(s){return Math.abs(s-h.q.s)>40}))trainStops[h.ci].push(h.q.s)});
      var cx=h0.q.x+nx*km,cy=h0.q.y+ny*km,hwT=(k1-k0)/2+1.4,Lp=mono?66:44,pw=4.6;
      function P(a,k){return [cx+dx*a+nx*k,cy+dy*a+ny*k]}
      [-1,1].forEach(function(sd){var c=P(0,sd*(hwT+pw/2));KIT.box(c[0],c[1],top-.2,Lp,1.4,pw,ang,[.26,.25,.24]);
        var e=P(0,sd*(hwT+.15));KIT.glow(e[0],e[1],top+.52,Lp,.06,.3,ang,[1.5,1.45,1.3]);   // lit platform edge
        var w=P(0,sd*(hwT+pw+.1));KIT.glow(w[0],w[1],top+1.6,Lp*.92,2.2,.12,ang,[.55,.62,.7])}); // glazed screen wall
      var cw=2*(hwT+pw)+1.6;KIT.box(cx,cy,top+6.6,Lp*.62,.5,cw,ang,[.12,.125,.14]);           // canopy
      KIT.glow(cx,cy,top+6.3,Lp*.6,.1,cw-.8,ang,[1.25,1.2,1.08]);                              // lit soffit
      [-1,1].forEach(function(sd){var c=P(sd*Lp*.31,0);KIT.glow(c[0],c[1],top+6.85,.2,.06,cw,ang,[1.4,1.3,1.1])});
      var t=P(-Lp/2-5,(hwT+pw/2));KIT.box(t[0],t[1],(top+3)/2,9,top+3,8,ang,[.14,.14,.15]);KIT.glow(t[0],t[1],top+3.05,9.2,.12,8.2,ang,[1.1,1,.85]);
    });
    // trains
    var specs=[];chains.forEach(function(ch,ci){if(ch.L<150)return;var mono=/monorail/i.test(ch.name);specs.push({ch:ch,n:mono?4:2,cl:mono?14.6:12,s:ch.L*((ci*.37)%1),dir:ci%2?1:-1,v:0,vmax:mono?14:9,dwell:0,stops:trainStops[ci].concat([0,ch.L]).sort(function(a,b){return a-b})})});
    var tot=specs.reduce(function(a,t){return a+t.n},0);if(!tot)return;
    var tm=new THREE.ShaderMaterial({fog:true,uniforms:FOGU({}),
      vertexShader:['#include <fog_pars_vertex>','varying vec3 vN;varying vec3 vL;varying vec3 vS;',
        'void main(){vN=normal;vL=position;vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','varying vec3 vN;varying vec3 vL;varying vec3 vS;',
        'void main(){vec3 c;vec3 m=vL*vS;',
        ' if(vN.y>.5){c=vec3(.09,.095,.11)+vec3(.05,.12,.16)*step(abs(m.z),.25);}',
        ' else if(abs(vN.z)>.5){float x=fract(m.x/1.5);float win=step(-.1,vL.y)*step(vL.y,.3)*step(.12,x)*step(x,.88)*step(abs(m.x),vS.x*.5-.8);',
        '  c=vec3(.06,.065,.075)+vec3(1.,.9,.74)*win*1.25;}',
        ' else{c=vec3(.08)+vec3(1.,.95,.85)*.8*step(abs(m.z),.9)*step(.15,vL.y)*step(vL.y,.35);}',
        ' gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n}'].join('\n')});
    var im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),tm,tot);im.frustumCulled=false;S.add(im);
    var mt=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3(),o1={},o2={};
    function place(){var k=0;specs.forEach(function(t){var len=t.n*t.cl+(t.n-1)*.6;
      for(var j=0;j<t.n;j++){var sc0=clamp(t.s-t.dir*(j*(t.cl+.6)+t.cl/2-len/2),t.cl/2,t.ch.L-t.cl/2);sampleAt(t.ch.p,t.ch.cum,sc0-t.cl/2,o1);sampleAt(t.ch.p,t.ch.cum,sc0+t.cl/2,o2);
        var dx=o2.x-o1.x,dy=o2.y-o1.y;e.set(0,Math.atan2(dy,dx),0);q.setFromEuler(e);v.set((o1.x+o2.x)/2,t.ch.top+1.75,-(o1.y+o2.y)/2);sc.set(t.cl,3.1,2.8);mt.compose(v,q,sc);im.setMatrixAt(k++,mt)}});
      im.instanceMatrix.needsUpdate=true}
    function step(dt){specs.forEach(function(t){var len=t.n*t.cl,lo=len/2,hi=t.ch.L-len/2;
      if(t.dwell>0){t.dwell-=dt;return}
      // next stop ahead in the direction of travel
      var nxt=t.dir>0?hi:lo;t.stops.forEach(function(s){s=clamp(s,lo,hi);if(t.dir>0&&s>t.s+.5&&s<nxt)nxt=s;if(t.dir<0&&s<t.s-.5&&s>nxt)nxt=s});
      var d=Math.abs(nxt-t.s),vt=Math.min(t.vmax,Math.sqrt(2*.9*d)+.3);t.v=vt<t.v?vt:Math.min(vt,t.v+.9*dt);
      var mv=Math.min(d,t.v*dt);t.s+=t.dir*mv;if(d-mv<.05){t.s=nxt;t.v=0;t.dwell=14;if(nxt>=hi-.01)t.dir=-1;else if(nxt<=lo+.01)t.dir=1}})}
    for(var i=0;i<6;i++)step(5);place();
    out.updaters.push(function(t,dt){step(Math.min(dt,.05));place()});
  }

  /* ---------------- pedestrian bridges over the Blvd ----------------
     Four-corner sets at Tropicana and Flamingo, single spans at Harmon and Spring Mountain/Sands. */
  function pedBridges(nodes){
    var DECK=[.2,.2,.21],TOWER=[.16,.16,.17];
    nodes.forEach(function(nd){if(!nd.bridge)return;var b=nd.b,k=nd.k;function at(bb,kk){return [nd.x+b[0]*bb+k[0]*kk,nd.y+b[1]*bb+k[1]*kk]}
      var Kl=nd.K0-10,Kr=nd.K1+10,Bs=nd.B0-12,Bn=nd.B1+12;
      var spans=nd.bridge===4?[[Bs,Kl,Bs,Kr],[Bn,Kl,Bn,Kr],[Bs,Kl,Bn,Kl],[Bs,Kr,Bn,Kr]]:[[Bn+3,Kl,Bn+3,Kr]];
      var towers={};
      spans.forEach(function(sp){var p=at(sp[0],sp[1]),q=at(sp[2],sp[3]),dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx),cx=(p[0]+q[0])/2,cy=(p[1]+q[1])/2,Ld=L-10;
        KIT.box(cx,cy,7.6,Ld,1.3,6.6,ang,DECK);
        KIT.box(cx,cy,8.32,Ld,.14,5.4,ang,[.27,.26,.25]);
        [-1,1].forEach(function(sd){var x=cx+nx*sd*3.15,y=cy+ny*sd*3.15;
          KIT.glow(x,y,8.95,Ld,1.1,.1,ang,[.42,.4,.36]);            // glass balustrade, lit from the deck
          KIT.glow(x,y,9.52,Ld,.07,.16,ang,[1.6,1.45,1.15]);         // handrail light line
          KIT.glow(cx+nx*sd*3.32,cy+ny*sd*3.32,6.95,Ld,.08,.08,ang,[1.4,1.2,.9])}); // underside edge light
        towers[sp[0]+','+sp[1]]=p;towers[sp[2]+','+sp[3]]=q});
      var angB=Math.atan2(b[1],b[0]);
      Object.keys(towers).forEach(function(kk){var t=towers[kk];KIT.box(t[0],t[1],7,11,14,11,angB,TOWER);
        KIT.glow(t[0],t[1],14.05,11.3,.18,11.3,angB,[1.3,1.15,.9]);
        KIT.box(t[0],t[1],14.6,7,1,7,angB,[.2,.2,.22]);
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(f){var ox=b[0]*f[0]*5.56+k[0]*f[1]*5.56,oy=b[1]*f[0]*5.56+k[1]*f[1]*5.56;
          KIT.glow(t[0]+ox,t[1]+oy,6.5,f[0]?.06:7.5,10,f[0]?7.5:.06,angB,[.34,.31,.27])})})});
  }

  /* ---------------- LED marquees: double-sided screens on tall pylons at each resort's Blvd frontage ----------------
     The big ones are 40 to 65 m tall and stand at the back of the sidewalk, square to the Blvd so they face the traffic. */
  function marquees(S,out){
    var F=out.frontage||[];if(!F.length)return;
    var P=new Buf(4096),U=new Buf(4096),C=new Buf(4096),SZ=new Buf(2048),RK=window.ResortKit,SCR=RK&&RK.GLSL_SCREEN;
    function face(a,b,y0,y1,sd,kind,c){P.push(a[0],y0,-a[1], b[0],y0,-b[1], b[0],y1,-b[1],  a[0],y0,-a[1], b[0],y1,-b[1], a[0],y1,-a[1]);
      U.push(0,0,sd,kind, 1,0,sd,kind, 1,1,sd,kind, 0,0,sd,kind, 1,1,sd,kind, 0,1,sd,kind);for(var k=0;k<6;k++){C.push(c.r,c.g,c.b);SZ.push(Math.hypot(b[0]-a[0],b[1]-a[1]),y1-y0)}}
    // a resort whose builder put up its own pylon keeps that one; the scene's marquee only stands in where none was placed
    F=F.filter(function(q){var e=q.pl.ext;return !(e&&e.pylons>0)});
    F.forEach(function(q,i){var pl=q.pl,big=pl.rank<=1,mid=pl.rank===2,hh=VX.hash(pl.id);
      var H=big?44+(hh%22):mid?26+(hh%8):16,sw=big?16:mid?10:7,shh=big?Math.min(22,H*.4):mid?9:5.5,off=20+(big?2:0),crown=big?3:mid?2:1.2;
      var ang=Math.atan2(q.ty,q.tx),sd=(i*7)%11/11,c=pl.col;
      SPILL.push({x:q.bx+q.nx*(off+sw/2),y:q.by+q.ny*(off+sw/2),r:sw*1.5,c:c,k:.5});
      var cx=q.bx+q.nx*(off+sw/2),cy=q.by+q.ny*(off+sw/2),y1=H-crown,y0=y1-shh;
      KIT.box(cx,cy,(y0+H)/2,1.3,H-y0+.4,sw+.8,ang,[.13,.13,.15]);                       // cabinet
      KIT.box(cx,cy,y0/2,1.2,y0,big?3.6:2.2,ang,[.16,.16,.18]);                          // pylon
      [-1,1].forEach(function(s2){var ox=q.tx*s2*.7,oy=q.ty*s2*.7;
        var a=[cx-q.nx*sw/2+ox,cy-q.ny*sw/2+oy],b=[cx+q.nx*sw/2+ox,cy+q.ny*sw/2+oy];
        face(a,b,y0,y1,sd+s2*.03,0,c);face(a,b,y1+.15,H-.1,sd,1,c)})});
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P.arr()),3));g.setAttribute('aU',new THREE.BufferAttribute(new Float32Array(U.arr()),4));g.setAttribute('aC',new THREE.BufferAttribute(new Float32Array(C.arr()),3));g.setAttribute('aS',new THREE.BufferAttribute(new Float32Array(SZ.arr()),2));
    var m=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:true,extensions:{derivatives:true},uniforms:FOGU({uTime:{value:0}}),
      vertexShader:'#include <fog_pars_vertex>\nattribute vec4 aU;attribute vec3 aC;attribute vec2 aS;varying vec4 vU;varying vec3 vC;varying vec2 vS;void main(){vU=aU;vC=aC;vS=aS;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader:SCR?['#include <fog_pars_fragment>','uniform float uTime;varying vec4 vU;varying vec3 vC;varying vec2 vS;',SCR,
        // video screen in a dark cabinet: bezel, LED pitch close up, soft photo-like content (shared with the resort kit)
        'void main(){vec2 uv=vU.xy;vec2 m=uv*vS;vec2 fm=fwidth(m);float fw=max(fm.x,fm.y);vec3 c;',
        ' float bz=.45,fr=smoothstep(bz-fw,bz+fw,min(min(m.x,vS.x-m.x),min(m.y,vS.y-m.y)));',
        ' if(vU.w>.5){vec3 lc=mix(vC,vec3(1.,.95,.88),.45);c=lc*(1.1+.2*sin(uv.x*6.-uTime*1.3));c=mix(vec3(.012,.012,.015),c,fr*step(.18,uv.y)*step(uv.y,.82));}', // name band
        ' else{c=kScreen(m,uTime,vU.z*3.7,vC,fw);vec2 q=fract(m/.16);float px=(1.-smoothstep(.36,.5,abs(q.x-.5)))*(1.-smoothstep(.36,.5,abs(q.y-.5)));px=mix(px,.55,smoothstep(.25,.6,fw/.16));',
        '  c=(c+.006)*(.5+.9*px)*1.1;c=mix(vec3(.012,.012,.015),c,fr);}',
        ' gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n}'].join('\n'):['#include <fog_pars_fragment>','uniform float uTime;varying vec4 vU;varying vec3 vC;varying vec2 vS;',GLSL_HASH,
        'vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}',
        'void main(){vec2 uv=vU.xy;float sd=vU.z,t=uTime*.35+sd*20.;vec3 c;',
        ' if(vU.w>.5){c=vC*(1.5+.3*sin(uv.x*6.-uTime*1.3));float fr=step(.02,uv.x)*step(uv.x,.98)*step(.12,uv.y)*step(uv.y,.88);c=mix(vC*.25,c,fr);}', // crown band in the property colour
        ' else{float ph=floor(t/4.+sd*3.);float md=mod(ph,4.);float tt=fract(t/4.);',
        ' vec3 a=mix(vC,hue(fract(sd+ph*.17)),.55),b=hue(fract(sd+ph*.31+.4));',
        ' if(md<1.)c=mix(a,b,smoothstep(.2,.8,fract(uv.x*1.5-t*.6)));',
        ' else if(md<2.)c=mix(a*.25,b,step(.5,fract(uv.y*4.+t*1.2)))+a*.3*step(.85,fract(uv.x*7.-t));',
        ' else if(md<3.){vec2 q=uv-.5;c=mix(b,a,.5+.5*sin(length(q*vec2(1.,2.))*18.-t*5.));}',
        ' else c=mix(a,vec3(1.,.95,.85),step(.6,h21(floor(uv*vec2(8.,12.))+floor(t*3.))))*.9;',
        ' float fade=smoothstep(0.,.08,tt)*smoothstep(1.,.92,tt);c*=.4+.6*fade;',
        // keep the average energy when the screen is only a few pixels: fine pattern fades to its mean
        ' float far=clamp(max(fwidth(uv.x),fwidth(uv.y))*6.,0.,1.);c=mix(c,(a+b)*.45,far*.6);',
        ' float frame=step(.03,uv.x)*step(uv.x,.97)*step(.03,uv.y)*step(uv.y,.97);c=mix(vec3(.02),c*1.9,frame);}',
        ' gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n}'].join('\n')});
    var mesh=new THREE.Mesh(g,m);mesh.renderOrder=1;S.add(mesh);
    out.updaters.push(function(t){m.uniforms.uTime.value=t});
    // porte-cocheres: lit canopies set back from the Blvd at the main resorts
    var cb=new Buf(2048);F.forEach(function(q){if(q.pl.rank>2||q.pl.ext)return;var cx=q.x,cy=q.y,hl=16,hw=9,y=7;
      var p1=[cx-q.tx*hl-q.nx*hw,cy-q.ty*hl-q.ny*hw],p2=[cx+q.tx*hl-q.nx*hw,cy+q.ty*hl-q.ny*hw],p3=[cx+q.tx*hl+q.nx*hw,cy+q.ty*hl+q.ny*hw],p4=[cx-q.tx*hl+q.nx*hw,cy-q.ty*hl+q.ny*hw];
      cb.push(p1[0],y,-p1[1],p2[0],y,-p2[1],p3[0],y,-p3[1], p1[0],y,-p1[1],p3[0],y,-p3[1],p4[0],y,-p4[1])});
    if(cb.n){var cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(cb.arr()),3));
      S.add(new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:new THREE.Color(1,.82,.55).multiplyScalar(1.3),side:THREE.DoubleSide})))}
  }
}
})();
