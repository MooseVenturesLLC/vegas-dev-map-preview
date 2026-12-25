/* App: state, the fixed-heading map camera, input, hover and focus, labels, the place card,
   the finder, hash routing, the frame loop, and a local test hook (#shot-... only). */
(function(){
'use strict';
var VX=window.VX,$=VX&&VX.$;
if(!VX||!VX.ok){var ng=document.getElementById('nogl');if(ng)ng.style.display='grid';var b=document.getElementById('boot');if(b)b.style.display='none';return} // VDM: our page has no #nogl (core-guide.js shows the flat map)
var V3=THREE.Vector3,PI=Math.PI,clamp=VX.clamp,lerp=VX.lerp,ease=VX.ease,esc=VX.esc,REDUCED=VX.REDUCED;
var camera=VX.camera,canvas=VX.canvas,renderer=VX.renderer;
var TEST=VX.TEST,SHOT=/^#shot/.test(location.hash)?location.hash.slice(6):'',PIC=TEST&&!SHOT; // VDM: PIC = our picture mode (?shot=1)
/* VDM switches, set by app/engine/core-guide.js (VDM.boot) before the model is built: VX.GUIDE_LABELS (the Guide's names, hover and
   click on its places), VX.TURN ('guide' = the Guide's turn limits, 'free' = any heading), VX.REGION (the box the camera may pan in),
   VX.MAXD (how far out it may zoom), VX.DATA_URL. Without them it behaves as the Guide. */
var SRC=(document.currentScript&&document.currentScript.src)||location.href;
VX.PICTURE=PIC||/[?&]shot=1(&|$)/.test(location.search); // our pictures, also with a #shot- view: heavy passes every frame (core.js heavyOK)
if(TEST&&/norm/.test(SHOT))REDUCED=VX.REDUCED=true;
if(TEST)document.body.classList.add('test');

/* ================================================================
   CAMERA: one fixed bird's-eye heading, pan and zoom only
   Heading: looking north-north-east (azimuth AZ from north). The Google Earth reference looks
   north-east; turning 22 degrees toward north keeps the Bellagio lake clear of the Bellagio
   tower (which stands west of it) and puts the floodlit east faces of the west-side towers
   and the south faces of the boulevard towers toward the camera.
   ================================================================ */
var AZ=(window.__AZ||56)*PI/180,TILT=40*PI/180,TILT_NEAR=47*PI/180,DEG=PI/180;
/* limited angle control (CONTRACT camera amendment): heading may turn YAW_LIM either side of AZ,
   tilt stays within TILT_MIN..tiltMax() off vertical; soft rubber band past the limits, spring back on release */
var HY=0,YAW_LIM=40*DEG,TILT_MIN=20*DEG,RB=7*DEG;
/* VDM top view (VX.TOPVIEW, set by VDM.boot): straight down is allowed, any heading, and the camera's up vector is its true up
   (steady at 0). The base tilt is 0 from TOP_FAR out and TOP_TILT, one constant angle, from TOP_NEAR in (smoothstep in log
   distance between): the whole change of angle happens while single buildings are too small to see, and a zoom closer in is a
   pure zoom with no change of angle (owner, 2026-12-19: buildings must not slide sideways while zooming) */
var TOP=false,TOP_NEAR=20000,TOP_FAR=48000,TOP_TILT=43*PI/180;
function topK(d){return 1-VX.smooth(Math.log(TOP_NEAR),Math.log(TOP_FAR),Math.log(Math.max(d,1)))}
/* the tilt limit opens from 65 to 78 degrees as you pull back, so the mountains and the dusk sky come into view; it eases back as you zoom in */
function tiltMax(){return lerp(65,78,VX.smooth(900,2200,rig.dist))*DEG}
var FWD=new V3(Math.sin(AZ),0,-Math.cos(AZ)),RIGHT=new V3(Math.cos(AZ),0,Math.sin(AZ));
var rig={tx:0,tz:0,dist:6000,tdist:6000,minD:260,maxD:16000,homeD:6000,vx:0,vz:0,anchor:null,tween:null,box:null,yaw:0,tilt:0,vyaw:0,vtilt:0,turning:false};
function rubber(v,lo,hi){if(v>hi)return hi+RB*(1-Math.exp(-(v-hi)/RB));if(v<lo)return lo-RB*(1-Math.exp(-(lo-v)/RB));return v}
function tiltFor(d){var k=clamp(Math.log(d/rig.minD)/Math.log(Math.max(1.01,rig.homeD/rig.minD)),0,1);if(TOP)return TOP_TILT*topK(d);return lerp(TILT_NEAR,TILT,VX.smooth(0,1,k))}
function curTilt(){var t=rubber(tiltFor(rig.dist)+rig.tilt,TILT_MIN,tiltMax());return TOP?Math.max(0,t):t} // VDM: in top view never past straight down
/* VDM: how close a visitor's own zoom may come away from the Strip (2026-12-24, brief NEAR-41). OWNER'S DECISION of 2026-12-24 ("Yes, closer"):
   200 m is the rule; &near=<120 to 400> sets another distance, &near=0 gives the old limit (NEAR is 0 and minAt is rig.minD, as before that day).
   rig.minD itself never changes: the framing of a place or project goes on reading it. Only the visitor's own zoom asks minAt: NEAR metres
   away from the Strip, today's rig.minD inside the hand-built Strip's box, and an even ease between the two over the NEAR_EASE metres
   outside the box. nearHold eases a visitor out who drags from outside into the box. */
var NEAR_Q=/[?&]near=([^&]*)/.exec(location.search),NEAR=NEAR_Q?+NEAR_Q[1]:200,NEAR_EASE=400;if(!(NEAR>=120&&NEAR<=400))NEAR=0;
function minAt(x,z){if(!NEAR||!S)return rig.minD;var b=S.bbox,k=VX.smooth(0,NEAR_EASE,Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(-b.y1-z,0,z+b.y0)));
  return k<=0?rig.minD:k>=1?NEAR:Math.exp(lerp(Math.log(rig.minD),Math.log(NEAR),k))}
function minNow(d){return NEAR?Math.min(minAt(rig.tx,rig.tz),d):rig.minD} // never pushes out a camera (at d) that already stands closer: nearHold does that, gently
function nearHold(){var m=Math.min(minAt(rig.tx,rig.tz),rig.minD);if(rig.tdist<m-.01)rig.tdist=m}
function curYaw(){return rubber(rig.yaw,HY-YAW_LIM,HY+YAW_LIM)}
function fovFor(){var a=VX.W/VX.H;return a>=1?40:lerp(40,56,clamp((1-a)/.55,0,1))}
/* PORTRAIT: a place seen from the Boulevard side, low and near, for its page (camera [x,y north,h], aim [x,y,h], fov):
   the angles that made the stills in tools/p4/stills (shots.py). While a portrait is on, the camera is placed directly. */
var PORTRAIT={"strat":[1360,3150,35,1527,3598,165,55],"sahara":[1250,2960,55,1480,3050,45,50],"fontainebleau":[870,2200,40,1170,2546,100,46],"circus-circus":[980,2350,35,620,2560,45,46],"resorts-world":[961,2050,45,566,2194,100,48],"encore":[400,1450,40,640,1660,110,55],"wynn":[330,1500,50,623,1288,90,50],"trump":[120,1350,25,-13,1619,100,46],"treasure-island":[362,1251,40,59,1076,50,46],"palazzo":[150,1250,60,418,994,100,50],"venetian":[-190,499,40,200,724,60,42],"harrahs":[-179,567,50,215,498,55,42],"linq":[-80,560,50,200,380,50,46],"caesars-palace":[60,-80,60,-400,220,60,44],"flamingo":[-180,330,40,70,170,45,46],"bellagio":[-20,40,60,-330,-280,70,46],"horseshoe":[-120,-20,45,200,-150,40,45],"paris":[-241,-436,30,182,-282,60,42],"cosmopolitan":[-30,-760,60,-330,-570,95,52],"planet-hollywood":[-80,-400,45,130,-560,60,48],"aria":[100,-700,230,-440,-890,100,36],"park-mgm":[170,-1056,50,-322,-1143,55,42],"mgm-grand":[60,-1560,40,310,-1380,80,55],"new-york-new-york":[40,-1650,40,-230,-1450,80,48],"excalibur":[20,-1560,30,-260,-1760,35,50],"luxor":[60,-2230,25,-297,-2168,70,48],"mandalay-bay":[181,-2351,50,-209,-2576,75,46],"sphere":[555,372,40,938,693,55,42],"allegiant-stadium":[-1399,-3115,120,-975,-2691,30,42],"t-mobile-arena":[-912,-1350,80,-512,-1350,20,42],"high-roller":[560,120,30,388,284,85,55],"eiffel-tower":[-315,-342,20,30,-281,80,42],"bellagio-fountains":[60,-120,40,-200,-260,30,46]};
function apply(){
  if(rig.still&&!rig.fitting){var c=rig.still;camera.fov=c.fov;camera.position.set(c.c[0],c.c[2],-c.c[1]);camera.up.set(0,1,0);camera.lookAt(c.t[0],c.t[2],-c.t[1]);
    var d=Math.hypot(c.c[0]-c.t[0],c.c[1]-c.t[1],c.c[2]-c.t[2]);camera.near=Math.max(1.5,Math.min(d*.01,c.c[2]*.3));camera.far=120000;camera.updateProjectionMatrix();camera.updateMatrixWorld();return}
  var az=AZ+curYaw();FWD.set(Math.sin(az),0,-Math.cos(az));RIGHT.set(Math.cos(az),0,Math.sin(az));
  var t=curTilt(),s=Math.sin(t)*rig.dist;
  camera.fov=fovFor();camera.position.set(rig.tx-FWD.x*s,Math.cos(t)*rig.dist,rig.tz-FWD.z*s);
  if(TOP)camera.up.set(FWD.x*Math.cos(t),Math.sin(t),FWD.z*Math.cos(t));else camera.up.set(0,1,0);camera.lookAt(rig.tx,0,rig.tz); // VDM: top view: the true up, so straight down keeps its heading
  camera.near=Math.max(4,rig.dist*.02);camera.far=Math.max(120000,rig.dist*4);camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
var ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),plane=new THREE.Plane(new V3(0,1,0),0),_g=new V3();
function groundAt(sx,sy,out){
  ndc.set(sx/VX.W*2-1,-(sy/VX.H)*2+1);ray.setFromCamera(ndc,camera);var d=ray.ray.direction;
  if(d.y>-.1){d.y=-.1;d.normalize()} // near and above the horizon the ground is taken as a few camera heights away, so a drag that starts on the sky pans calmly
  out=out||new V3();return ray.ray.intersectPlane(plane,out)?out:null}
function clampTarget(){var b=rig.box;if(!b)return;rig.tx=clamp(rig.tx,b.x0,b.x1);rig.tz=clamp(rig.tz,b.z0,b.z1)}
function project(p,o){var v=_pp.copy(p).project(camera);o.x=(v.x*.5+.5)*VX.W;o.y=(-v.y*.5+.5)*VX.H;o.z=v.z;return o}
var _pp=new V3();

/* fit a set of world points into a screen rectangle (margins in px) */
function fit(points,m){
  rig.fitting=true;try{return fit0(points,m)}finally{rig.fitting=false;apply()}}
function fit0(points,m){
  var save={tx:rig.tx,tz:rig.tz,dist:rig.dist},cx=0,cz=0;points.forEach(function(p){cx+=p.x;cz+=p.z});cx/=points.length;cz/=points.length;
  rig.tx=cx;rig.tz=cz;var o={},best=rig.dist;
  var L=m.l,R=VX.W-m.r,T=m.t,B=VX.H-m.b;
  for(var it=0;it<5;it++){
    var lo=80,hi=Math.max(60000,rig.maxD*1.3); // VDM: as far out as the rig may go
    for(var k=0;k<34;k++){var mid=Math.sqrt(lo*hi);rig.dist=mid;apply();var ok=true;
      for(var i=0;i<points.length&&ok;i++){project(points[i],o);if(o.z>1||o.x<L||o.x>R||o.y<T||o.y>B)ok=false}
      if(ok)hi=mid;else lo=mid}
    rig.dist=hi;apply();
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;points.forEach(function(p){project(p,o);x0=Math.min(x0,o.x);x1=Math.max(x1,o.x);y0=Math.min(y0,o.y);y1=Math.max(y1,o.y)});
    var a=groundAt((x0+x1)/2,(y0+y1)/2,new V3()),b=groundAt((L+R)/2,(T+B)/2,new V3());if(!a||!b)break;
    rig.tx+=a.x-b.x;rig.tz+=a.z-b.z;best=hi}
  var res={tx:rig.tx,tz:rig.tz,dist:best};rig.tx=save.tx;rig.tz=save.tz;rig.dist=save.dist;apply();return res}

function flyTo(dst,dur){
  if(rig.still||rig.ptween)leavePortrait();
  if(typeof movedAt!=='undefined'){movedAt=performance.now();idleSent=false}
  rig.anchor=null;rig.vx=rig.vz=0;
  rig.vyaw=rig.vtilt=0;
  if(REDUCED||dur===0){rig.tx=dst.tx;rig.tz=dst.tz;rig.dist=rig.tdist=dst.dist;if(dst.yaw!=null){rig.yaw=dst.yaw;rig.tilt=dst.tilt||0}rig.tween=null;apply();return}
  var travel=Math.hypot(dst.tx-rig.tx,dst.tz-rig.tz),zr=Math.abs(Math.log(dst.dist/rig.dist));
  rig.tween={a:{tx:rig.tx,tz:rig.tz,dist:rig.dist,yaw:curYaw(),tilt:rig.tilt},b:dst,t:0,dur:dur||clamp(.8+travel/3500+zr*.25,.9,1.8),lift:clamp(travel/Math.max(rig.dist,dst.dist)*.35,0,.6)}}
function rigUpdate(dt,rdt){
  var pt=rig.ptween;if(pt){pt.t+=(rdt==null?dt:rdt)/pt.dur;var e=ease(clamp(pt.t,0,1)),L=function(a,b){return a.map(function(v,i){return lerp(v,b[i],e)})};
    rig.still={c:L(pt.a.c,pt.b.c),t:L(pt.a.t,pt.b.t),fov:lerp(pt.a.fov,pt.b.fov,e)};if(pt.t>=1){rig.ptween=null;rig.still=pt.b}apply();return}
  if(rig.still)return; // a portrait holds until the visitor moves the map
  var tw=rig.tween;
  if(tw){tw.t+=(rdt==null?dt:rdt)/tw.dur; // camera moves follow real elapsed time (a slow device must not stretch a 1.5 s flight)
var e=tw.out?1-Math.pow(1-clamp(tw.t,0,1),3.2):ease(clamp(tw.t,0,1));
    rig.tx=lerp(tw.a.tx,tw.b.tx,e);rig.tz=lerp(tw.a.tz,tw.b.tz,e);if(tw.b.yaw!=null){rig.yaw=lerp(tw.a.yaw,tw.b.yaw,e);rig.tilt=lerp(tw.a.tilt,tw.b.tilt||0,e)}
    rig.dist=Math.exp(lerp(Math.log(tw.a.dist),Math.log(tw.b.dist),e))*(1+tw.lift*Math.sin(e*PI));rig.tdist=rig.dist;
    apply();if(tw.t>=1){rig.tween=null;rig.dist=rig.tdist=tw.b.dist;if(tw.b.yaw!=null){rig.yaw=tw.b.yaw;rig.tilt=tw.b.tilt||0}apply()}return}
  // turn / tilt inertia, then spring back inside the limits
  if(!rig.turning){
    if(rig.vyaw||rig.vtilt){var pv=pivot();rig.yaw+=rig.vyaw*dt;rig.tilt+=rig.vtilt*dt;var dk=Math.exp(-dt*6);rig.vyaw*=dk;rig.vtilt*=dk;if(Math.abs(rig.vyaw)<.002)rig.vyaw=0;if(Math.abs(rig.vtilt)<.002)rig.vtilt=0;apply();unpivot(pv)}
    var sk=1-Math.exp(-dt*9);
    if(rig.yaw>HY+YAW_LIM)rig.yaw+=(HY+YAW_LIM-rig.yaw)*sk;else if(rig.yaw<HY-YAW_LIM)rig.yaw+=(HY-YAW_LIM-rig.yaw)*sk;
    var tb=tiltFor(rig.dist),tt=tb+rig.tilt,TM=tiltMax();if(tt>TM)rig.tilt+=(TM-tt)*sk;else if(tt<TILT_MIN)rig.tilt+=(TILT_MIN-tt)*sk}
  // inertia
  if(!drag&&(rig.vx||rig.vz)){rig.tx+=rig.vx*dt;rig.tz+=rig.vz*dt;var dec=Math.exp(-dt*4.5);rig.vx*=dec;rig.vz*=dec;if(Math.hypot(rig.vx,rig.vz)<rig.dist*.002)rig.vx=rig.vz=0}
  // keyboard pan
  if(keys.l||keys.r||keys.u||keys.d){var sp=rig.dist*.75*dt,kx=(keys.r?1:0)-(keys.l?1:0),ky=(keys.u?1:0)-(keys.d?1:0);
    rig.tx+=(RIGHT.x*kx+FWD.x*ky)*sp;rig.tz+=(RIGHT.z*kx+FWD.z*ky)*sp}
  if(NEAR)nearHold(); // VDM: &near=
  // zoom with anchor under the cursor
  if(Math.abs(rig.tdist-rig.dist)>.01){var k=REDUCED?1:1-Math.exp(-dt*10);rig.dist+=(rig.tdist-rig.dist)*k;if(Math.abs(rig.tdist-rig.dist)<.3)rig.dist=rig.tdist;
    apply();if(rig.anchor){var g=groundAt(rig.anchor.sx,rig.anchor.sy,_g);if(g){rig.tx+=rig.anchor.w.x-g.x;rig.tz+=rig.anchor.w.z-g.z}}}
  else rig.anchor=null;
  clampTarget();apply()}
/* keep the ground point under a screen position fixed while the angle changes */
function pivot(sx,sy){if(sx==null){sx=VX.W/2;sy=VX.H/2}var g=groundAt(sx,sy,new V3());return g?{sx:sx,sy:sy,g:g}:null}
function unpivot(pv){if(!pv)return;var g=groundAt(pv.sx,pv.sy,_g);if(g){rig.tx+=pv.g.x-g.x;rig.tz+=pv.g.z-g.z;clampTarget();apply()}}
function turnBy(dyaw,dtilt,sx,sy){var pv=pivot(sx,sy);
  // resist past the limits: raw values move less the further out they are
  var y=rig.yaw-HY,ov=Math.max(0,Math.abs(y)-YAW_LIM);if(ov&&Math.sign(dyaw)===Math.sign(y))dyaw*=Math.exp(-ov/RB);
  var TM2=tiltMax(),tt=tiltFor(rig.dist)+rig.tilt,ot=tt>TM2?tt-TM2:tt<TILT_MIN?TILT_MIN-tt:0;if(ot&&((tt>TM2&&dtilt>0)||(tt<TILT_MIN&&dtilt<0)))dtilt*=Math.exp(-ot/RB);
  rig.yaw+=dyaw;rig.tilt+=dtilt;apply();unpivot(pv)}
VX.turnBy=turnBy;VX.rig=rig;VX.pickAt=function(x,y){return pickAt(x,y)};
/* VDM: the rig's own functions, for app/engine/core-guide.js (ctx.map is built on these) */
VX.cam={apply:function(){apply()},curTilt:function(){return curTilt()},curYaw:function(){return curYaw()},tiltFor:function(d){return tiltFor(d)},tiltMax:function(){return tiltMax()},
  fov:function(){return fovFor()},groundAt:function(x,y,o){return groundAt(x,y,o)},flyTo:function(d,t){flyTo(d,t)},zoomBy:function(f,x,y){zoomBy(f,x,y)},clampTarget:function(){clampTarget()},
  near:NEAR,minAt:function(x,z){return minAt(x,z)},minNow:function(d){return minNow(d)}, // VDM: &near=
  AZ:AZ,hy:function(){return HY},yawLim:function(){return YAW_LIM},tiltMin:TILT_MIN,moving:function(){return !!(rig.tween||drag||pinch||rig.ptween)},state:state,fit:function(p,m){return fit(p,m)},project:function(p,o){return project(p,o)}};
/* VDM: the page's switches (VX.TURN 'free': any heading; VX.TOPVIEW: see topK; VX.MAXD). Read when the model is built AND again
   by VDM.boot (VX.cam.modes), because a page that loads more scripts first (the interface) may call VDM.boot after the model is built */
function modes(){YAW_LIM=VX.TURN==='free'||VX.TOPVIEW?1e9:40*DEG;TOP=!!VX.TOPVIEW;TILT_MIN=TOP?0:20*DEG;VX.cam.tiltMin=TILT_MIN;if(VX.MAXD&&state.home)rig.maxD=VX.MAXD}
VX.cam.modes=function(){modes();if(S)apply()};
function zoomBy(f,sx,sy){
  rig.tween=null;var nd=clamp(rig.tdist*f,minNow(rig.tdist),rig.maxD);if(nd===rig.tdist)return;rig.tdist=nd;
  if(sx==null){sx=VX.W/2;sy=VX.H/2}var w=groundAt(sx,sy,new V3());rig.anchor=w?{sx:sx,sy:sy,w:w}:null}

/* ================================================================
   STATE
   ================================================================ */
var S=null,DATA=null,state={hover:null,focus:null,home:null,touch:false},Venue=VX.Venue;
VX.app=state;
/* hooks for js/guide.js (the Eat / Drink / Shows / Plan layer) */
VX.flyTo=function(d,dur){flyTo(d,dur)};

/* ================================================================
   BOOT
   ================================================================ */
function boot(){
  // touch screens get touch words (capability, not width: a narrow desktop window still hovers)
  if(matchMedia('(hover:none),(pointer:coarse)').matches)state.touch=true;
  VX.initPost();VX.setMode('strip');
  loadData().then(function(d){
    DATA=d;return inSteps(VX.Strip.steps(d),.5,.8,'Building the model')}).then(function(built){
    S=built;if(VX.SAVE){VX.shareTex(S.scene);VX.freeCanvases(S.scene);S.scene.children.forEach(function(o){if(/^(resorts|decks|ground)/.test(o.name))VX.freeObj(o)})}applyNames();warming=!TEST;farPatch(); // VDM: far-out dimming of the Guide's light points (farDim)
    var b=S.bbox,R=VX.REGION;rig.box=R?{x0:R.x0,x1:R.x1,z0:R.z0,z1:R.z1}:{x0:b.x0+200,x1:b.x1-200,z0:-b.y1+200,z1:-b.y0-200}; // VDM: the whole region
    modes();
    setupHome();var o0=TEST?state.home:state.overview;rig.tx=o0.tx;rig.tz=o0.tz;rig.dist=rig.tdist=o0.dist;rig.yaw=o0.yaw;rig.tilt=o0.tilt;apply();
    LABELS_ON=!!VX.GUIDE_LABELS;if(LABELS_ON)buildLabels();else buildRegions();VX.strip=S;setTimeout(flushReady,0);
    if(TEST)return;
    // make the first real pictures (shaders, shadow map) before the first live frame
    return new Promise(function(res){setTimeout(res,0)}).then(function(){return inSteps(firstPictures(),.8,.98,'Turning on the lights')}).then(function(){warming=false},function(e){warming=false;console.warn('Warm-up skipped',e)})}).then(function(){
    if(TEST)runShot();
  }).catch(function(e){console.error('VX: the map could not be built: '+(e&&e.stack||e))});
  last=performance.now();requestAnimationFrame(frame);
}
var LABELS_ON=true;

/* ARRIVAL: as the sign opens, the camera comes in from higher and further out, the last sun sweeps over a city that had only its
   own lights on, and the names come up north to south once it settles. Only on the opening picture; any touch ends it at once. */
var arriving=null;
function arrive(){
  var B=document.body,onMap=!VX.host&&!B.classList.contains('s-page'),onHome=!!VX.host&&B.classList.contains('s-heroFull');
  if(REDUCED||VX.mode!=='strip'||state.focus||rig.still||!(onMap||onHome))return;
  var b={tx:rig.tx,tz:rig.tz,dist:rig.dist,yaw:rig.yaw,tilt:rig.tilt};
  rig.yaw=b.yaw+(upright()?-9:-12)*DEG;rig.tilt=b.tilt-(upright()?6:7)*DEG;rig.dist=rig.tdist=b.dist*1.32;apply();
  rig.tween={a:{tx:b.tx,tz:b.tz,dist:rig.dist,yaw:rig.yaw,tilt:rig.tilt},b:b,t:0,dur:2.6,lift:0,out:true};
  arriving={t0:performance.now(),tw:rig.tween};VX.sunK=0;B.classList.add('arriving')}
function arriveTick(now){if(!arriving)return;var k=clamp((now-arriving.t0-150)/2300,0,1);VX.sunK=k*k*(3-2*k);
  if(!arriving.named&&(rig.tween!==arriving.tw||arriving.tw.t>.62)){arriving.named=true;
    LBL.slice().concat(TAGS).filter(function(o){return o.on}).sort(function(a,c){return a.el.getBoundingClientRect().left-c.el.getBoundingClientRect().left}).forEach(function(o,i){o.el.style.transitionDelay=i*22+'ms'});
    document.body.classList.remove('arriving');setTimeout(function(){LBL.concat(TAGS).forEach(function(o){o.el.style.transitionDelay=''})},1400)}
  if(rig.tween!==arriving.tw&&rig.tween)VX.sunK=1; // sent somewhere else: straight to the finished light
  if(k>=1||VX.sunK===1&&arriving.named){VX.sunK=1;if(arriving.named)arriving=null}}

/* LOADING IN STEPS: the build and the first pictures are generators that offer a pause after each part. Work goes on for about 8 ms
   at a time; then the browser gets its turn, and a whole frame once one is due, so the sign never stops. Tests run straight through,
   and so does a hidden tab (no frames there), except that it still hands over between parts. */
var warming=false,WORK_MS=8,FRAME_MS=13,chan=window.MessageChannel?new MessageChannel():null,chanQ=[],lastPaint=0;
if(chan)chan.port1.onmessage=function(){var f=chanQ.shift();if(f)f()};
function pause(){return new Promise(function(res){
  if(!document.hidden&&performance.now()-lastPaint>FRAME_MS){nextFrame(function(){lastPaint=performance.now();res()});return}
  if(chan){chanQ.push(res);chan.port2.postMessage(0)}else setTimeout(res,0)})}
function inSteps(it,from,to,name){
  return new Promise(function(res,rej){(function run(){var t0=performance.now(),r;
    try{do{r=it.next()}while(!r.done&&typeof r.value!=='string'&&(TEST||performance.now()-t0<WORK_MS))}catch(e){rej(e);return}
    if(r.done){res(r.value);return}
    var ld=LD();if(ld&&r.value>=0)ld.progress(from+(to-from)*r.value,name);
    (r.value==='frame'?new Promise(nextFrame):r.value==='wait'&&!document.hidden?new Promise(function(f){setTimeout(f,4)}):pause()).then(run)})()})}
/* everything the opening shows, made once behind the sign: shaders, shadow map, names, one whole frame */
function* firstPictures(){
  last=performance.now();S.update(T,0);pointScale();yield;
  yield* VX.warmUp(S.scene,camera);
  if(VX.mode!=='strip')return;
  placeLabels();yield;
  VX.renderStrip(S.scene,camera,0);
  // the names choose their spots afresh on the first live frame (this was only a rehearsal)
  document.body.classList.remove('wide');LBL.forEach(function(o){o.w=0;o.ci=-1;o.cs=null;o.skip={};o.skipAt=null;o.k=null;o.rr=null;o.on=false;o.el.classList.remove('on');o.ln.style.display=o.dt.style.display='none'});_uiT=_pbT=0}
function pointScale(){var pr=renderer.getPixelRatio(),sc=VX.H*pr/2/Math.tan(camera.fov*PI/360);
  for(var i=0;i<S.pointMats.length;i++){S.pointMats[i].uniforms.uScale.value=sc;S.pointMats[i].uniforms.uDPR.value=pr}
  farDim()}
/* VDM: far out the Guide's light points and lit lines (lamp heads, point lights, traffic, the airport and road glows) keep a floor
   of energy at their smallest on-screen size, so the light per screen pixel grows as 1 / (metres per pixel)^2 and the box burns
   white. Past FAR_MPP metres per CSS pixel every additive shader with such a floor (a uMin, uMinPx or uScale uniform) is dimmed by
   (FAR_MPP / mpp)^2, which holds the light per pixel steady. The Guide's own views stay under about 13 m per pixel (16 km out at 900 px): unchanged. */
var FAR_MPP=16,FARK={value:1};
/* VDM (top view only): from 6 to 12 km of eye distance, before the dimming above starts, the lights made for the Guide's own
   distances step down further, so from above the airport is small points and the Blvd a warm spine, not white lines:
   the airfield's light ribbons (roadglow, only the airfield's when the valley is off) almost go, the airfield's points (lights)
   to 0.4 and on down as 16 km / distance beyond (its runway lights are closer together than a pixel there, so they add up to
   lines), lamp heads to 0.2, traffic (its far blob carries four times the energy) to 0.08 (the far land layer's street glow
   carries the grid across the box from 8 km out, so these only doubled it). Closer than 6 km, and with the top view
   off (the Guide's page), every factor is 1. */
var FARD={rib:{value:1},air:{value:1},lamp:{value:1},car:{value:1}},FARD_K={rib:.92,air:.6,lamp:.8,car:.92}; // each holds FARK x its own factor
function farDim(){var mpp=2*rig.dist*Math.tan(camera.fov*PI/360)/Math.max(1,VX.H);FARK.value=Math.min(1,Math.pow(FAR_MPP/Math.max(mpp,1e-3),2));
  var t=VX.TOPVIEW?VX.smooth(Math.log(6000),Math.log(12000),Math.log(Math.max(rig.dist,1))):0;for(var k in FARD_K)FARD[k].value=FARK.value*(1-FARD_K[k]*t);
  if(VX.TOPVIEW)FARD.air.value*=Math.min(1,16000/Math.max(rig.dist,1))}
/* run once when the model is built, before any module adds its own meshes: only the Guide's materials are touched */
function farPatch(){var seen=new Set();S.scene.traverse(function(o){var m=o.material;if(!m||Array.isArray(m)||seen.has(m))return;seen.add(m);
    if(!m.isShaderMaterial||m.blending!==THREE.AdditiveBlending||!m.uniforms||!(m.uniforms.uMin||m.uniforms.uMinPx||m.uniforms.uScale))return;
    var f=m.fragmentShader,k=f.lastIndexOf('}');if(k<0||/uFarK/.test(f))return;
    var gr=o.name==='roadglow'?'rib':o.name==='lights'?'air':o.name==='lampheads'?'lamp':m.uniforms.uFar?'car':null;
    m.uniforms.uFarK=gr?FARD[gr]:FARK;m.fragmentShader='uniform float uFarK;\n'+f.slice(0,k)+'gl_FragColor.rgb*=uFarK;\n'+f.slice(k);m.needsUpdate=true})}

/* the sign loader (js/loader.js); every call is a no-op when it is absent or was skipped for a test shot */
function LD(){return window.VXL_ON&&window.VXLoader||null}
/* requestAnimationFrame never fires in a background tab: race it with a timeout so loading finishes there too */
function nextFrame(f){var done=false;function go(){if(done)return;done=true;f()}requestAnimationFrame(go);setTimeout(go,100)}
/* display names that differ from data/strip.json (the data stays as published): the map, card, search, Line and guide use these */
var NAME_NOW={cromwell:{name:'The Vanderpump Hotel',aka:'The Cromwell'}};
function applyNames(){Object.keys(NAME_NOW).forEach(function(id){var p=S.byId[id];if(p){p.aka=p.name;p.name=NAME_NOW[id].name}})}
function setTouchWords(){state.touch=true;$('#lede').textContent='Tap a place to fly in'}
/* VDM: settled once every script written in the page has run. This file starts the fetch at once, but the scripts after it set
   VX.onData (modules/devmodels.js) and the switches the scene is built with (VDM.boot): data that came in first was built without
   them, and nothing said so. While the page is still being read, wait for its end; after that there is nothing to wait for. */
function pageRead(){return new Promise(function(res){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){res()},{once:true});else res()})}
/* the map data (about 2 MB): streamed so the loading bar shows real progress */
function loadData(){ // VDM: the model's data sits beside this file (app/base/data/strip.json)
  return fetch(VX.DATA_URL||new URL('../data/strip.json',SRC).href).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(d){return pageRead().then(function(){return d})}).then(function(d){if(VX.onData){try{VX.onData(d)}catch(e){console.error('VX.onData failed: '+(e&&e.stack||e))}}return d})} // VDM: VX.onData(data) may edit the data before the scene is built (development sites)
['pointerdown','keydown','wheel'].forEach(function(t){window.addEventListener(t,function(){if(S)document.body.classList.add('touched')},{passive:true})});

/* the opening frame: the resort core (Caesars and Bellagio to MGM Grand and New York-New York)
   fills the frame, the Strip running diagonally (up the screen on portrait phones); the rest of
   the corridor, from Allegiant Stadium to the Wynn golf course, is a pan or a pinch away.
   Gesture limits (zoom range, tilt curve) stay keyed to that whole-corridor overview. */
/* WAYFINDING: desktop looks east, so the Strip runs across the screen (north left, south right); a phone looks
   north-north-east, so it runs up the screen. Fontainebleau to Mandalay Bay fills the frame edge to edge. */
var HOME_TILT=48*DEG;
function setupHome(){
  var pts=[],P=S.byId;
  function add(id,dx,dy){var p=P[id];if(!p)return;pts.push(new V3(p.cx+(dx||0),0,-(p.cy+(dy||0))));pts.push(new V3(p.cx+(dx||0),Math.min(p.top,140),-(p.cy+(dy||0))))}
  function ends(id){var p=P[id];if(!p)return;var R=260,x0=Math.max(p.min[0],p.x-R),x1=Math.min(p.max[0],p.x+R),y0=Math.max(p.min[1],p.y-R),y1=Math.min(p.max[1],p.y+R);[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].forEach(function(q){pts.push(new V3(q[0],0,-q[1]),new V3(q[0],Math.min(p.top,140)*1.5,-q[1]))})}
  var portrait=upright(),small=VX.W<760;
  /* LEGIBLE OVERVIEW: the opening picture. Desktop: a low view looking east, facades towards us, SAHARA and Fontainebleau to
     Mandalay Bay inside the frame with room for the names above and below; phone: the same Strip upright. */
  ends('sahara');ends('fontainebleau');ends('mandalay-bay');add('luxor');
  var sy=rig.yaw,st=rig.tilt,oldHY=HY;FLY_HY=portrait?-50*DEG:46*DEG;
  var OY=portrait?-50*DEG:34*DEG,OT=(portrait?(VX.host?32:44):71)*DEG;HY=OY;rig.yaw=OY;
  var mg=VX.host?(portrait?{l:12,r:12,t:24,b:24}:{l:Math.min(84,VX.W*.06),r:Math.min(60,VX.W*.045),t:VX.H*.27,b:VX.H*.23}):small?{l:16,r:16,t:110,b:130}:{l:Math.min(90,VX.W*.06),r:30,t:VX.H*(VX.H<620?.28:.37),b:VX.H<620?VX.H*(VX.H<440?.26:.36):Math.min(170,VX.H*.24)};
  rig.tilt=OT-TILT;var over=fit(pts,mg);
  for(var it=0;it<3;it++){rig.homeD=over.dist;rig.tilt=OT-tiltFor(over.dist);over=fit(pts,mg)}
  rig.homeD=over.dist;rig.maxD=VX.MAXD||over.dist*1.7;rig.minD=Math.max(180,over.dist*.05);
  over.yaw=OY;over.tilt=OT-tiltFor(over.dist);
  state.overview=over;state.home=over;
  /* "Centre Strip": the close view on the heart of the Strip (Bellagio, the fountains, Paris, Caesars, Flamingo, High Roller, Sphere) */
  var cd=portrait?1500:1300*Math.max(1,Math.sqrt(900/VX.H)),ct=(portrait?55:58)*DEG;
  state.close={tx:20,tz:200,dist:cd,yaw:0,tilt:ct-tiltFor(cd)};
  HY=portrait?-25*DEG:(Math.max(FLY_HY,OY)+0)/2;
  rig.yaw=sy===oldHY?state.home.yaw:sy;rig.tilt=st;apply();
}
var FLY_HY=0;
/* frames taller than wide, or nearly square, show the Strip upright (it runs up the frame) */
function upright(){return VX.W/VX.H<1.15}
VX.onResize.push(function(){if(!S||VX.mode!=='strip')return;var wasHome=!state.focus&&state.home&&Math.abs(rig.dist-state.home.dist)<1;setupHome();if(wasHome){rig.tx=state.home.tx;rig.tz=state.home.tz;rig.dist=rig.tdist=state.home.dist;rig.yaw=state.home.yaw;rig.tilt=state.home.tilt}apply()});

/* ================================================================
   PLACES: hover, focus, card
   ================================================================ */
var KIND={resort:'Resort & casino',arena:'Arena',stadium:'Stadium',venue:'Venue',landmark:'Landmark',attraction:'Attraction',mall:'Shopping',convention:'Convention centre',construction:'Development site'};
var SIDE={west:'West side',east:'East side',off:'Off the Strip'};
function setHover(id){
  if(state.hover===id)return;state.hover=id;S.setHighlight(id,state.focus);
  labelsHot();finderHot();lineHot();renderCard();canvas.classList.toggle('point',!!id)}
function placeView(pl,mm){
  var pts=[],y=Math.min(pl.top||pl.h||40,260);
  // the property's bounds, kept within 420 m of its centre (some footprints take in far-off parking and malls)
  var R0=420,x0=Math.max(pl.min[0],pl.x-R0),x1=Math.min(pl.max[0],pl.x+R0),y0=Math.max(pl.min[1],pl.y-R0),y1=Math.min(pl.max[1],pl.y+R0);
  [[x0,y0],[x1,y0],[x1,y1],[x0,y1]].forEach(function(q){pts.push(new V3(q[0],0,-q[1]),new V3(q[0],y,-q[1]))});
  var small=VX.W<760,ch=0,m=mm?mm:small?{l:24,r:24,t:110,b:Math.max(ch,Math.min(330,VX.H*.42))}:{l:Math.min(420,VX.W*.32),r:Math.min(140,VX.W*.1),t:VX.H*.14,b:VX.H*.12};
  // each place is seen from the home heading, turned per place (VIEW_YAW, degrees) where a neighbour hides it or its face is away
  var sy=rig.yaw,st=rig.tilt;rig.yaw=FLY_HY+(VIEW_YAW[pl.id]||0)*DEG;rig.tilt=(VIEW_TILT[pl.id]||0)*DEG;
  var v=fit(pts,m);v.dist=clamp(v.dist,rig.minD*1.2,rig.homeD*.6);v.yaw=rig.yaw;v.tilt=rig.tilt;rig.yaw=sy;rig.tilt=st;apply();return v}
var VIEW_YAW={},VIEW_TILT={};
/* THE WAY BACK (owner, 2026-12-18: "you click on a place, it changes the camera angle and you can't get back after that"): the view
   someone had when they first clicked into a place is kept, and closing the place (the card's close button, a click on empty map)
   glides back to exactly that view, in under a second. Going from one place to the next keeps the first view. With a mouse
   only: touch screens keep their way back as it was. */
function viewNow(){var tw=rig.tween;if(tw&&tw.b&&tw.b.yaw!=null&&!tw.out)return {tx:tw.b.tx,tz:tw.b.tz,dist:tw.b.dist,yaw:tw.b.yaw,tilt:tw.b.tilt||0};
  return {tx:rig.tx,tz:rig.tz,dist:rig.tdist||rig.dist,yaw:curYaw(),tilt:rig.tilt}}
function backTime(v){return clamp(.55+Math.hypot(v.tx-rig.tx,v.tz-rig.tz)/9000+Math.abs(Math.log(v.dist/rig.dist))*.12,.55,.95)}
function focus(id,opts){
  opts=opts||{};var pl=S.byId[id];if(!pl)return;
  if(!state.focus&&!opts.instant)state.before=viewNow();else if(opts.instant&&!state.focus)state.before=null;
  state.preview=null;state.focus=id;S.setHighlight(state.hover,id);renderCard();flyTo(placeView(pl),opts.instant?0:null);
  labelsHot();finderHot();lineHot();lineCentre(id,true);
  if(!opts.noHash)setHash(Venue&&Venue.byId(id)?'strip':id)}
function unfocus(){if(!state.focus&&!rig.tween&&Math.abs(rig.dist-state.home.dist)<1)return;var bk=state.focus&&FINE.matches&&state.before;state.before=null;state.focus=null;S.setHighlight(state.hover,null);if(bk)flyTo(bk,backTime(bk));else flyTo(state.home);renderCard();labelsHot();finderHot();setHash('strip')}
function openVenueFor(pl){
  if(!pl||!pl.venue||!Venue)return;var v=Venue.byId(pl.venue);if(!v)return;
  state.hover=null;S.setHighlight(null,pl.id);renderCard();
  Venue.open(v)}
VX.onVenueClosed=function(v){
  // back from a seat map: land on the Strip focused on the place that hosts it
  var pl=S&&S.places.filter(function(p){return p.venue===v.id})[0];
  setHash('strip');
  if(pl){state.focus=pl.id;S.setHighlight(null,pl.id);flyTo(placeView(pl),0);renderCard();labelsHot()}
  else{flyTo(state.home,0)}
  last=performance.now()};

/* frame map points {x,y} (metres, y north) inside the screen less margins m {l,r,t,b} */
VX.frame=function(pts,m,instant){if(!S||!pts||!pts.length)return;m=m||{l:0,r:0,t:0,b:0};
  var mm={l:m.l+24,r:m.r+24,t:m.t+24,b:m.b+24},v;
  if(pts.length===1)v={tx:pts[0].x,tz:-pts[0].y,dist:clamp(rig.homeD*.3,rig.minD*1.6,rig.maxD)};
  else{var P=[];pts.forEach(function(p){P.push(new V3(p.x,0,-p.y),new V3(p.x,60,-p.y))});v=fit(P,mm);v.dist=clamp(v.dist,rig.minD*1.6,rig.maxD)}
  flyTo(v,instant?0:null)};
/* light the given places and let the rest recede; the Strip shader lights one place at a time, so a larger set
   answers false and the guide dims the rest with its own overlay */
VX.guideLight=function(ids,level){if(!S)return false;ids=ids||[];
  if(!ids.length){S.setHighlight(state.hover,state.focus);return true}
  if(ids.length===1&&S.byId[ids[0]]){S.setHighlight(null,ids[0]);return true}
  S.setHighlight(state.hover,state.focus);return false};
VX.placeById=function(id){var p=S&&S.byId[id];return p?{id:p.id,name:p.name,x:p.x,y:p.y,kind:p.kind,venue:p.venue||null}:null};
VX.openVenue=function(id){if(!S||!Venue)return;var v=Venue.byId(id),pl=v?S.places.filter(function(p){return p.venue===v.id})[0]:S.byId[id];
  if(!v&&pl&&pl.venue)v=Venue.byId(pl.venue);if(!v)return;if(pl){state.focus=pl.id;S.setHighlight(null,pl.id);flyTo(placeView(pl),0)}Venue.open(v)};

/* ================================================================
   MAP API (CONTRACT.md "MAP API"): tags, inView, idle, mount, pause, route, fly, light
   ================================================================ */
var EVT={};VX.on=function(n,f){(EVT[n]=EVT[n]||[]).push(f)};VX.off=function(n,f){var L=EVT[n]||[],i=L.indexOf(f);if(i>=0)L.splice(i,1)};
function emit(n,a){(EVT[n]||[]).slice().forEach(function(f){try{f(a)}catch(e){console.error(e)}})}
var readyQ=[];VX.ready=function(f){if(S&&state.home)f();else readyQ.push(f)};
function flushReady(){var q=readyQ;readyQ=[];q.forEach(function(f){try{f()}catch(e){console.error(e)}})}
/* camera watch: "move" while it changes (10 a second at most), "idle" 250 ms after it stops */
var camKey='',movedAt=0,moveEmit=0,idleSent=true;
function camK(){return [rig.tx,rig.tz,rig.dist,rig.yaw,rig.tilt].map(function(v){return v.toFixed(2)}).join(',')}
function watchCam(now){var k=camK();
  if(k!==camKey){camKey=k;movedAt=now;idleSent=false;if(now-moveEmit>100){moveEmit=now;emit('move')}}
  else if(!idleSent&&now-movedAt>250){idleSent=true;emit('idle')}}
setInterval(function(){if(!idleSent&&!rig.tween&&!drag&&!pinch&&performance.now()-movedAt>250){idleSent=true;camKey=camK();emit('idle')}},100); // also when frames are sparse (background tab)
/* places in the visible, uncovered part of the map, nearest the middle first */
VX.inView=function(){if(!S)return [];var out=[],ui=uiBoxes();
  S.places.forEach(function(p){var R=REG[p.id];if(!R)return;grown(p.id,R.axy[0],R.axy[1],Math.min(p.h||30,60),_pe);project(_pe,_o2);
    if(_o2.z>1||_o2.x<0||_o2.x>VX.W||_o2.y<0||_o2.y>VX.H)return;var cx=_o2.x+VX.ox,cy=_o2.y+VX.oy;
    if(ui.some(function(q){return cx>q.x0&&cx<q.x1&&cy>q.y0&&cy<q.y1}))return;out.push([Math.hypot(_o2.x-VX.W/2,_o2.y-VX.H/2),p.id])});
  return out.sort(function(a,b){return a[0]-b[0]}).map(function(a){return a[1]})};
/* ---------- price tags ---------- */
var TAGS=[],TAGBY={}; // VDM: price tags and the Plan route are removed
/* ---------- fly so the subject sits in the uncovered part ---------- */
VX.fly=function(target,o){o=o||{};var pad=o.pad||{},side=o.side||'none',pw=pad.panel||VX.W*.42,mounted=!!VX.host;
  var m={l:(pad.l||0)+(side==='left'?pw+24:24),r:(pad.r||0)+(side==='right'?pw+24:24),t:(pad.t||0)+(mounted?24:96)+(TAGS.length?34:0),b:(pad.b||0)+(mounted?24:130)},v=null;
  // going to the fountains starts a show if the lake is calm, as the engineer does (js/landmarks.js, VX.fountainShow)
  if(typeof target==='string'&&/^(air:bellagio(-fountains)?|centre)$/.test(target)&&VX.fountainShow)VX.fountainShow();
  var am=typeof target==='string'&&/^air:(.+)$/.exec(target);if(am){endPreview();return portrait(am[1],o.instant,true)}
  var pm=typeof target==='string'&&/^portrait:(.+)$/.exec(target);
  if(pm)return portrait(pm[1],o.instant);
  if(typeof target==='string'&&S.byId[target])v=placeView(S.byId[target],m);
  else{var pts=[];(Array.isArray(target)?target:[]).forEach(function(id){var p=S.byId[id];if(p){var R=REG[id];pts.push(new V3(R.axy[0],0,-R.axy[1]),new V3(R.axy[0],Math.min(p.h||30,140),-R.axy[1]))}});
    if(target&&isFinite(target.x0))[[target.x0,target.y0],[target.x1,target.y0],[target.x1,target.y1],[target.x0,target.y1]].forEach(function(q){pts.push(new V3(q[0],0,-q[1]))});
    if(target==='home'||target==='overview')v=VX.host&&upright()&&VX.W<520?state.close:state.overview;else if(target==='centre')v=state.close;else if(pts.length){var sy=rig.yaw,st=rig.tilt;if(o.tilt){rig.yaw=o.yaw!=null?o.yaw*DEG:state.overview.yaw;rig.tilt=o.tilt*DEG-tiltFor(rig.homeD*.6)}else if(pts.length>4){rig.yaw=state.overview.yaw;rig.tilt=state.overview.tilt}var yy=rig.yaw,tt=rig.tilt;v=fit(pts,m);rig.yaw=sy;rig.tilt=st;apply();v.dist=Math.max(rig.minD*1.2,v.dist);if(v.dist>rig.maxD)rig.maxD=v.dist*1.1;v.yaw=yy;v.tilt=tt}}
  if(!v)return Promise.resolve(false);endPreview();flyTo(v,o.instant?0:null);
  return new Promise(function(res){(function w(){if(!rig.tween)res(true);else setTimeout(w,60)})()})};
/* fly into a place's portrait (or its usual view when there is none); the first touch of the map leaves it */
/* "air": the same side of the building, from a helicopter: further back and well up, so it reads as a photo and the street furniture stays small */
function portrait(id,instant,air){var P=PORTRAIT[id],pl=S.byId[id];if(P&&air){var ax=P[0]-P[3],ay=P[1]-P[4],ad=Math.hypot(ax,ay)||1,top=Math.max(P[5]*2,roofH(pl)||60),R=Math.max(430,top*3.1,Math.min(ad*1.25,760));P=[P[3]+ax/ad*R,P[4]+ay/ad*R,R*.5+40,P[3],P[4],top*.34,44]}if(!P){if(!pl)return Promise.resolve(false);flyTo(placeView(pl),instant?0:null);return new Promise(function(res){(function w(){if(!rig.tween)res(true);else setTimeout(w,60)})()})}
  // the stills were framed at about 1.6 wide: a narrower frame keeps the same width of view (so the building still fits)
  var asp=VX.W/VX.H,fv=P[6];if(asp<1.6){var hf=2*Math.atan(Math.tan(fv*PI/360)*1.6);fv=Math.min(88,2*Math.atan(Math.tan(hf/2)/asp)*180/PI)}
  var b={c:[P[0],P[1],P[2]],t:[P[3],P[4],P[5]],fov:fv};rig.still0=id;rig.tween=null;movedAt=performance.now();idleSent=false;
  // the rig meanwhile follows the aim, so names, distance and VX.wide read right
  rig.tx=b.t[0];rig.tz=-b.t[1];rig.dist=rig.tdist=Math.hypot(b.c[0]-b.t[0],b.c[1]-b.t[1],b.c[2]-b.t[2]);
  if(instant||REDUCED||!rig.still&&false){rig.ptween=null;rig.still=b;apply();return Promise.resolve(true)}
  var p0=camera.position,dir=new V3();camera.getWorldDirection(dir);var a={c:[p0.x,-p0.z,p0.y],t:[p0.x+dir.x*400,-(p0.z+dir.z*400),p0.y+dir.y*400],fov:camera.fov};
  rig.ptween={a:a,b:b,t:0,dur:1.8};return new Promise(function(res){(function w(){if(!rig.ptween)res(true);else setTimeout(w,60)})()})}
function leavePortrait(){if(!rig.still&&!rig.ptween)return;var id=rig.still0;rig.still=null;rig.ptween=null;var pl=S.byId[id];if(pl){var v=placeView(pl);rig.tx=v.tx;rig.tz=v.tz;rig.dist=rig.tdist=v.dist;rig.yaw=v.yaw;rig.tilt=v.tilt}apply()}
VX.light=function(ids,level){if(S&&S.setGuide)return S.setGuide(ids||[],level==null?1:level);return VX.guideLight&&VX.guideLight(ids,level)};
/* ---------- one live map, mounted where the page needs it ---------- */
var home0=null,mapActive=false,io=null,pendingView=null;VX.paused=false;
VX.pause=function(){VX.paused=true};VX.resume=function(){if(VX.paused){VX.paused=false;last=performance.now()}};
/* VDM: the Guide's place card is removed (our interface has its own) */
var card=null;function renderCard(){}

/* ================================================================
   LABELS (rank 1 always, rank 2 when closer, rank 3 on hover/focus) + street names
   ================================================================ */
var LBYID={},LBL=[],STR=[],labelsEl=$('#labels'),SVGNS='http://www.w3.org/2000/svg',leaders=null;
function buildLabels(){
  buildRegions();buildBlvd();
  leaders=document.createElementNS(SVGNS,'svg');leaders.id='leaders';leaders.setAttribute('aria-hidden','true');labelsEl.appendChild(leaders);
  S.places.forEach(function(pl){
    var el=document.createElement('div');el.className='lbl r'+pl.rank;el.style.setProperty('--c',pl.color);
    el.innerHTML='<span class="stem"></span><span class="dot"></span><span class="tx">'+esc(pl.name)+'</span>';labelsEl.appendChild(el);
    var tx=el.querySelector('.tx');
    tx.addEventListener('pointerenter',function(){if(!drag)setHover(pl.id)});tx.addEventListener('pointerleave',function(){setHover(null)});
    tx.addEventListener('click',function(){clickPlace(pl.id)});
    var ln=document.createElementNS(SVGNS,'line'),dt=document.createElementNS(SVGNS,'circle');dt.setAttribute('r','2.2');ln.style.display=dt.style.display='none';leaders.appendChild(ln);leaders.appendChild(dt);
    var o={pl:pl,el:el,tx:tx,ln:ln,dt:dt,w:0,h:16,on:false,x:0,y:0,ci:-1,major:VX.W<761?PHONE_MAJORS.indexOf(pl.id)>=0:pl.kind==='resort'&&pl.side!=='off'&&pl.rank<=2||['sphere','high-roller','eiffel-tower'].indexOf(pl.id)>=0,anchor:new V3(REG[pl.id].axy[0],Math.max(8,roofH(pl)*(/landmark|venue|attraction/.test(pl.kind)?.6:1)),-REG[pl.id].axy[1]),base:new V3(REG[pl.id].axy[0],4,-REG[pl.id].axy[1])};
    LBL.push(o);LBYID[pl.id]=o});
  S.labelRoads.forEach(function(r){var el=document.createElement('div');el.className='street';el.textContent=r.name;labelsEl.appendChild(el);
    STR.push({r:r,el:el,on:false,w:0,p:new V3(r.x,0,-r.y),q:new V3(r.x+r.dx,0,-(r.y+r.dy))})});
}
/* a name's leader starts on the roof that is drawn: never above it (seen from low down, a point in the air over a roof is off the building) */
function roofH(pl){var h=pl.h||pl.top||20,t=REG[pl.id]&&REG[pl.id].top;return t?Math.min(h,t):h}
var _uiT=0,_ui=[];
function uiBoxes(){var now=performance.now();if(now-_uiT>250){_uiT=now;_ui=[];['#masthead','#ctrl','#card.on','#findBtn','#credit','#finder','#lede','#line','#gModes','#gPanel:not([hidden])','#gPlace:not([hidden])','.s-exit'].forEach(function(sel){var e=document.querySelector(sel);if(!e||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')return;var r=e.getBoundingClientRect(),pd=sel==='#masthead'?18:6;if(r.width&&r.height)_ui.push({x0:r.left-pd,x1:r.right+pd,y0:r.top-pd,y1:r.bottom+pd})})}return _ui.slice()}
/* parts of the page that lie over a mounted map (the search bar, the button, the map credit), in the map's own pixels */
var _pbT=0,_pb=[];
function pageBoxes(){if(!VX.host)return [];var now=performance.now();if(now-_pbT>250){_pbT=now;_pb=[];(VX.W>760?['.s-search','.s-explore','#vxCredit']:['.s-search','.s-explore']).forEach(function(sel){var e=document.querySelector(sel);if(!e||!e.getClientRects().length)return;var r=e.getBoundingClientRect();
    if(r.bottom>VX.oy&&r.top<VX.oy+VX.H&&r.right>VX.ox&&r.left<VX.ox+VX.W&&r.top>VX.oy+VX.H*.5)_pb.push({x0:r.left-VX.ox-6,x1:r.right-VX.ox+6,y0:r.top-VX.oy-4,y1:r.bottom-VX.oy+4})})}return _pb}
function finderHot(){} // VDM: the finder is removed
function labelsHot(){LBL.forEach(function(o){o.el.classList.toggle('hot',o.pl.id===state.hover||o.pl.id===state.focus||o.pl.id===state.preview)})}
var _o={},_o2={},_pe=new V3();
/* ================================================================
   WHICH BUILDING IS WHICH. Every place gets a screen region each frame: the convex hull of its tall buildings (top and
   base), or a small square for places without buildings. A name is only shown where it is unambiguous:
   its leader starts inside its own region, and (phone) no other place is nearer to the name than its own, or (desktop,
   longer leaders) the leader crosses no other place. A name that cannot be placed so is hidden.
   ================================================================ */
var REG={},regFrame=0,REGL=[];
/* LEGIBLE OVERVIEW: as the camera pulls back, resorts and landmarks grow about their own ground centre
   (VX.wideScale from RESORTS and LANDMARKS). Names, outlines, picking and tags use the same grown shape. */
function wsOf(id){var w=null;try{w=VX.wideScale&&VX.wideScale(id)}catch(e){}if(!w&&window.ResortKit&&ResortKit.wideScale)w=ResortKit.wideScale(id);
  if(!w||!(VX.wide>0))return null;var g=window.ResortKit&&ResortKit.growOf&&ResortKit.growOf[id];w.ox=g?g.x:w.x;w.oy=g?g.y:w.y;return w}
var _wsf=-1,_wsc={};function wsCached(id){if(_wsf!==regFrame){_wsf=regFrame;_wsc={}}if(!(id in _wsc))_wsc[id]=wsOf(id);return _wsc[id]}
/* a point of place id (map x, y north, height h) as drawn now */
function grown(id,x,y,h,out){var w=wsCached(id);if(!w)return out.set(x,h,-y);return out.set(w.x+(x-w.ox)*w.s,h*w.h,-(w.y+(y-w.oy)*w.s))}
var _ga=new V3();function anchorV(o,useBase){var a=useBase?o.base:o.anchor,id=o.pl.real===false||o.pl.pseudo?null:o.pl.id;return id?grown(id,a.x,-a.z,a.y,_ga):_ga.copy(a)}
/* parts of one property never count against each other */
var PROPERTY=(function(){var g=[['venetian','palazzo','venetian-expo','venetian-campanile'],['caesars-palace','forum-shops','caesars-forum'],['bellagio','bellagio-fountains'],['paris','eiffel-tower'],['new-york-new-york','statue-of-liberty'],['mandalay-bay','four-seasons'],['aria','crystals','vdara','waldorf-astoria']],m={};
  g.forEach(function(L){L.forEach(function(a){m[a]=(m[a]||[]).concat(L.filter(function(b){return b!==a}))})});return m})();
function buildRegions(){var by={};(DATA&&DATA.buildings||[]).forEach(function(b){if(b.place&&S.byId[b.place])(by[b.place]=by[b.place]||[]).push(b)});
  S.places.forEach(function(pl){var bs=by[pl.id]||[],mh=0,pts=[],x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;bs.forEach(function(b){mh=Math.max(mh,b.h||0)});
    // only the place's own core: tall buildings within 260 m of its point (some places carry far-off parking or annexes)
    bs=bs.filter(function(b){var q=b.p[0];return Math.hypot(q[0]-pl.x,q[1]-pl.y)<260});mh=0;bs.forEach(function(b){mh=Math.max(mh,b.h||0)});
    bs.forEach(function(b){if((b.h||0)<mh*.6)return;var st=Math.max(1,Math.ceil(b.p.length/12));for(var k=0;k<b.p.length;k+=st){var q=b.p[k];pts.push(q[0],b.h,-q[1],q[0],0,-q[1]);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}});
    if(!pts.length){var r=Math.min(45,pl.r||45),h=pl.h||30;[[r,r],[-r,r],[-r,-r],[r,-r]].forEach(function(d){pts.push(pl.x+d[0],h,-(pl.y+d[1]),pl.x+d[0],0,-(pl.y+d[1]))});x0=pl.x-r;x1=pl.x+r;y0=pl.y-r;y1=pl.y+r}
    // the anchor: a point that is really on the tallest building's roof (the vertex average of a Y or a curve can fall in the courtyard)
    var tb=null;bs.forEach(function(b){if(!tb||(b.h||0)>(tb.h||0))tb=b});var axy=[pl.x,pl.y];
    if(tb){var r=tb.p,ins=function(x,y){var c=false;for(var i=0,j=r.length-1;i<r.length;j=i++){var a=r[i],b2=r[j];if((a[1]>y)!==(b2[1]>y)&&x<(b2[0]-a[0])*(y-a[1])/(b2[1]-a[1])+a[0])c=!c}return c};
      var mx=0,my=0;r.forEach(function(q){mx+=q[0];my+=q[1]});mx/=r.length;my/=r.length;
      if(ins(mx,my))axy=[mx,my];else{var bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9,bd=1e18;r.forEach(function(q){bx0=Math.min(bx0,q[0]);bx1=Math.max(bx1,q[0]);by0=Math.min(by0,q[1]);by1=Math.max(by1,q[1])});
        for(var gx=0;gx<=16;gx++)for(var gy=0;gy<=16;gy++){var X=bx0+(bx1-bx0)*gx/16,Y=by0+(by1-by0)*gy/16;if(!ins(X,Y))continue;
          // prefer points deep inside the wing (away from the edge) and near the middle
          var e=1e9;for(var i=0;i<r.length;i++){var a=r[i],b3=r[(i+1)%r.length],ex=b3[0]-a[0],ey=b3[1]-a[1],t=clamp(((X-a[0])*ex+(Y-a[1])*ey)/(ex*ex+ey*ey||1),0,1);e=Math.min(e,Math.hypot(a[0]+ex*t-X,a[1]+ey*t-Y))}
          var sc=Math.hypot(X-mx,Y-my)-e*2;if(sc<bd){bd=sc;axy=[X,Y]}}}}
    REG[pl.id]={id:pl.id,top:bs.length?mh:0,pts:pts,bb:[x0,y0,x1,y1],hull:null,f:-1,axy:axy}});
  // nested places (a landmark or mall inside a resort's grounds) never count against each other
  REGL=S.places.map(function(p){return REG[p.id]});
  REGL.forEach(function(a){a.nest={};(PROPERTY[a.id]||[]).forEach(function(id){a.nest[id]=1});REGL.forEach(function(b){if(a===b)return;var pb=S.byId[b.id],pa=S.byId[a.id];
    if((pb.x>=a.bb[0]-30&&pb.x<=a.bb[2]+30&&pb.y>=a.bb[1]-30&&pb.y<=a.bb[3]+30)||(pa.x>=b.bb[0]-30&&pa.x<=b.bb[2]+30&&pa.y>=b.bb[1]-30&&pa.y<=b.bb[3]+30))a.nest[b.id]=1})})}
function hullOf(R){if(R.f===regFrame)return R.hull;R.f=regFrame;var P=[],ok=false;R.near=1e9;
  for(var k=0;k<R.pts.length;k+=3){grown(R.id,R.pts[k],-R.pts[k+2],R.pts[k+1],_pe);R.near=Math.min(R.near,_pe.distanceTo(camera.position));project(_pe,_o2);if(_o2.z<1){P.push([_o2.x,_o2.y]);ok=true}}
  if(!ok||P.length<3){R.hull=null;return null}
  P.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});var lo=[],up=[],cr=function(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])};
  P.forEach(function(p){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)});
  for(var i=P.length-1;i>=0;i--){var p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
  var H=lo.slice(0,-1).concat(up.slice(0,-1)),bx=[1e9,1e9,-1e9,-1e9];H.forEach(function(p){bx[0]=Math.min(bx[0],p[0]);bx[1]=Math.min(bx[1],p[1]);bx[2]=Math.max(bx[2],p[0]);bx[3]=Math.max(bx[3],p[1])});
  if(bx[2]<-200||bx[0]>VX.W+200||bx[3]<-200||bx[1]>VX.H+200){R.hull=null;return null}
  H.bx=bx;R.hull=H;return H}
function inHull(H,x,y,pad){if(!H)return false;if(x<H.bx[0]-pad||x>H.bx[2]+pad||y<H.bx[1]-pad||y>H.bx[3]+pad)return false;return hullDist(H,x,y)<=pad}
function hullDist(H,x,y){var inside=true,d=1e9;for(var i=0;i<H.length;i++){var a=H[i],b=H[(i+1)%H.length],ex=b[0]-a[0],ey=b[1]-a[1];
    if(ex*(y-a[1])-ey*(x-a[0])<0)inside=false;var t=clamp(((x-a[0])*ex+(y-a[1])*ey)/(ex*ex+ey*ey||1),0,1),dx=a[0]+ex*t-x,dy=a[1]+ey*t-y;d=Math.min(d,Math.hypot(dx,dy))}
  return inside?0:d}
function segHits(H,ax,ay,bx,by){if(!H)return false;if(Math.max(ax,bx)<H.bx[0]||Math.min(ax,bx)>H.bx[2]||Math.max(ay,by)<H.bx[1]||Math.min(ay,by)>H.bx[3])return false;
  for(var t=0;t<=1.0001;t+=.1){if(hullDist(H,ax+(bx-ax)*t,ay+(by-ay)*t)===0)return true}return false}
/* is this name, with its leader from (ax,ay) to (lx,ly) and its box b, unambiguous? returns '' or the reason */
function ambiguity(o,ax,ay,lx,ly,b){var own=REG[o.pl.id],H=hullOf(own);if(!H)return 'own building off screen';var ownD=camera.position.distanceTo(anchorV(o,false));
  if(!inHull(H,ax,ay,4))return 'leader does not start on its building';
  if(Math.hypot(lx-ax,ly-ay)>(VX.wide>.5?150:110))return 'leader too long';if(o.pl.pseudo)return ''; // a name far from its building reads as belonging elsewhere
  var cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,d0=hullDist(H,lx,ly),portrait=upright(),lead=Math.hypot(lx-ax,ly-ay);
  for(var i=0;i<REGL.length;i++){var R=REGL[i];if(R===own||own.nest[R.id])continue;var G=hullOf(R);if(!G)continue;
    var op=S.byId[R.id],rival=op.rank<=2&&/resort|arena|stadium|venue|construction/.test(op.kind)||op.rank===1; // the places a name could be mistaken for (major resorts, arenas, the big landmarks)
    if(!rival)continue;
    if(rival&&lead<12){var d1=hullDist(G,lx,ly);if(d1<d0-1)return 'nearer to '+R.id}  // a name without a real leader must be nearest its own building; a leader ending in a dot on it settles the rest
    var unnamedVenue=op.kind!=='resort'&&!(LBYID[R.id]&&LBYID[R.id].on); // an arena or stadium whose own name is not on screen cannot be mistaken via a leader
    var airy=R.id==='high-roller'||R.id==='eiffel-tower'; // a wheel and a spire: the outline is mostly air, a thin line past them misleads nobody
    if(!unnamedVenue&&!airy&&segHits(G,ax,ay,lx,ly)&&!(R.near>ownD+40))return 'leader crosses '+R.id; // a building wholly behind the name's own anchor is not crossed
    if(rectOnHull(G,b))return 'name sits on '+R.id}
  return ''}
/* does the name's box overlap a region? (any hull corner inside the box, or a 7 x 3 grid of the box inside the hull) */
function rectOnHull(G,b){if(b.x1<G.bx[0]||b.x0>G.bx[2]||b.y1<G.bx[1]||b.y0>G.bx[3])return false;
  for(var i=0;i<G.length;i++)if(G[i][0]>b.x0&&G[i][0]<b.x1&&G[i][1]>b.y0&&G[i][1]<b.y1)return true;
  if(hullDist(G,(b.x0+b.x1)/2,(b.y0+b.y1)/2)===0)return true;
  // exact: any outline edge crossing the box's edges
  var E=[[b.x0,b.y0,b.x1,b.y0],[b.x1,b.y0,b.x1,b.y1],[b.x1,b.y1,b.x0,b.y1],[b.x0,b.y1,b.x0,b.y0]];
  for(var i2=0;i2<G.length;i2++){var p=G[i2],q=G[(i2+1)%G.length];for(var e=0;e<4;e++)if(segX(p[0],p[1],q[0],q[1],E[e][0],E[e][1],E[e][2],E[e][3]))return true}
  return false}
function segX(ax,ay,bx,by,cx,cy,dx,dy){var d=(bx-ax)*(dy-cy)-(by-ay)*(dx-cx);if(!d)return false;var t=((cx-ax)*(dy-cy)-(cy-ay)*(dx-cx))/d,u=((cx-ax)*(by-ay)-(cy-ay)*(bx-ax))/d;return t>=0&&t<=1&&u>=0&&u<=1}
/* phone spots: [gap from the building's outer edge in px, vertical offset]; the name stands right beside its own building */
var PH_CANDS=[[3,0],[14,0],[-1,8],[-2,8],[-1,24],[-2,24],[3,-14],[3,14],[28,0],[14,-18],[14,18],[44,0],[28,-22],[28,22],[60,0],[999,0],[999,-18],[999,18],[44,-26],[44,26],[999,-36],[999,36],[3,-30],[3,30],[60,-30],[60,30],[28,40],[44,50],[60,60],[28,-40],[44,-50],[1003,0],[1003,-14],[1003,14],[1014,0],[1014,-18],[1014,18],[1028,0],[1028,-20],[1028,20],[1044,0]];
/* where a name and its leader go for one candidate: element position (ex,ey,st), box b, leader (ax,ay)->(lx,ly) */
function spot(o,x,y,c,pad,portrait){
  if(!portrait){var dx=Math.round(c[0]*(o.w/2+14)),st=c[1],cx=x+dx,le=leaderEnd(o,x,y,dx,st);
    return {ex:cx,ey:y,st:st,b:{x0:cx-o.w/2-pad,x1:cx+o.w/2+pad,y0:y-st-o.h-4-pad,y1:y-st+pad},ax:x,ay:y,lx:le[0],ly:le[1]}}
  var H=hullOf(REG[o.pl.id]);if(!H)return null;var east=o.pl.side!=='west',g=c[0],Ly=y+c[1],xe=null;
  if(g>=1000){g-=1000;east=!east} // last resort: on the Boulevard side
  if(g<0){ // above (-1) or below (-2) its own building, with a vertical leader
    var up=g===-1,Ly2=up?H.bx[1]-c[1]:H.bx[3]+c[1],cx0=clamp(x,o.w/2+8,VX.W-o.w/2-8),bb2={x0:cx0-o.w/2-pad,x1:cx0+o.w/2+pad,y0:up?Ly2-o.h-pad:Ly2-pad,y1:up?Ly2+pad:Ly2+o.h+pad};
    var bd=1e9,ax2=x,ay2=y;for(var i2=0;i2<H.length;i2++){var a2=H[i2],b2=H[(i2+1)%H.length],ex2=b2[0]-a2[0],ey2=b2[1]-a2[1],t2=clamp(((x-a2[0])*ex2+(Ly2-a2[1])*ey2)/(ex2*ex2+ey2*ey2||1),0,1),px2=a2[0]+ex2*t2,py2=a2[1]+ey2*t2,d2=Math.hypot(px2-x,py2-Ly2);if(d2<bd){bd=d2;ax2=px2;ay2=py2}}
    return {ex:cx0,ey:Math.round(up?Ly2:Ly2+o.h),st:0,b:bb2,ax:Math.round(ax2),ay:Math.round(ay2),lx:cx0,ly:Ly2}}
  // the building's own outline at the name's height (its outer edge), so the leader is only a few pixels long
  for(var k=0;k<H.length;k++){var p0=H[k],p1=H[(k+1)%H.length];if((p0[1]-Ly)*(p1[1]-Ly)<=0&&p0[1]!==p1[1]){var xi=p0[0]+(Ly-p0[1])/(p1[1]-p0[1])*(p1[0]-p0[0]);xe=xe==null?xi:east?Math.max(xe,xi):Math.min(xe,xi)}}
  if(xe==null)xe=east?H.bx[2]:H.bx[0];
  // g of 999: the name stands at the screen edge on its own side, in the free city there (leader up to ~90 px)
  var Lx=g===999?(east?VX.W-8-o.w-2:8+o.w+2):east?xe+g:xe-g;if(g===999&&(east?Lx-xe:xe-Lx)>90)return null;if(g===999&&(east?Lx<xe+4:Lx>xe-4))return null;
  var x0=east?Lx+2:Lx-2-o.w,x1=x0+o.w,b={x0:x0-pad,x1:x1+pad,y0:Ly-o.h/2-pad,y1:Ly+o.h/2+pad};
  // the leader starts at the nearest point of the building's own outline
  var best=1e9,ax=x,ay=y;for(var i=0;i<H.length;i++){var a=H[i],bb=H[(i+1)%H.length],exx=bb[0]-a[0],eyy=bb[1]-a[1],t=clamp(((Lx-a[0])*exx+(Ly-a[1])*eyy)/(exx*exx+eyy*eyy||1),0,1),px=a[0]+exx*t,py=a[1]+eyy*t,d=Math.hypot(px-Lx,py-Ly);if(d<best){best=d;ax=px;ay=py}}
  if(o.pl.id==='eiffel-tower'||o.pl.id==='high-roller'){ax=x;ay=y} // a spire and a wheel: the outline is mostly air, so the leader starts on the structure itself
  return {ex:(x0+x1)/2,ey:Math.round(Ly+o.h/2),st:0,b:b,ax:Math.round(ax),ay:Math.round(ay),lx:east?Lx:Lx,ly:Ly}}
function leaderEnd(o,x,y,dx2,st2){var side=Math.abs(dx2)>o.w/2-1;return side?[x+dx2-Math.sign(dx2)*(o.w/2+2),y-st2-o.h/2-2]:[x+dx2*.4,st2>0?y-st2+1:y-st2-o.h-2]}
/* label spots: [sideways shift in half-widths, height above the building in px] */
/* east-side names sit in rows above their buildings, west-side names in rows below, so the Boulevard stays clear;
   on a phone (Strip running up the screen) east names go right of their building, west names left */
/* phones name about a dozen majors right beside their building; the rest come with zoom or the Line */
var PHONE_MAJORS=['bellagio','caesars-palace','cosmopolitan','venetian','wynn','flamingo','paris','mgm-grand','aria','luxor','mandalay-bay','sphere','eiffel-tower','high-roller']; // in placement priority
var CANDS_UP=[[0,30],[0,52],[0,76],[-.5,52],[.5,52],[0,100],[-.5,76],[.5,76],[-1,30],[1,30],[0,126],[-1,100],[1,100],[-1.5,60],[1.5,60],[0,154]];
var CANDS_DN=CANDS_UP.map(function(c){return [c[0],-c[1]+4]});
var CANDS_R=[[1,-8],[1,10],[1,-26],[1,28],[1.3,-8],[1.3,10],[1.6,-8],[1.6,10],[.6,-44],[.6,46],[1,-44],[1,64],[0,26],[0,-30]]; // always on the building's own side of the Boulevard
var CANDS_L=CANDS_R.map(function(c){return [-c[0],c[1]]});
var CANDS_SIDE=[[1.1,6],[-1.1,6],[1.1,-14],[-1.1,-14],[1.1,24],[-1.1,24],[1.6,6],[-1.6,6],[1.1,-34],[-1.1,-34],[.8,-60],[-.8,-60],[1.2,-80],[-1.2,-80],[1.8,-50],[-1.8,-50],[1.4,-104],[-1.4,-104]];
var CANDS_UPDN=CANDS_UP.concat(CANDS_SIDE,CANDS_DN),CANDS_DNUP=CANDS_DN.concat(CANDS_SIDE,[[-1,30],[-1,52],[-1.5,60],[0,30],[-.5,52],[0,52],[.5,52],[0,76],[-.5,76],[0,100]]); // the last ones stand above the roof: only when nothing below or beside fits // west names stay below their building (never across the Boulevard) // own side first, then the other
function candsFor(o){var portrait=upright(),east=o.pl.side==='east';return portrait?(east?CANDS_R:CANDS_L):(east||o.pl.side==='off'?CANDS_UPDN:CANDS_DNUP)}
/* phone: the Strip runs up the screen, so the resorts' names stand in two columns, west on the left and east on the
   right, each in true north-to-south order; names are only pushed down or up to clear each other, so leaders never cross */
function phoneColumns(boxes){
  var done={},cols={west:[],east:[]},top=110,top0=top,bot=VX.H-(VX.W<761?120:60);
  LBL.forEach(function(o){if(!o.major||o.pl.id===state.focus&&false)return;var side=o.pl.side;if(!cols[side])return;done[o.pl.id]=1;
    project(o.anchor,_o);var ok=_o.z<1&&_o.y>top-20&&_o.y<bot+20&&_o.x>-30&&_o.x<VX.W+30;
    if(!ok){if(o.on){o.on=false;o.el.classList.remove('on');o.ln.style.display=o.dt.style.display='none'}return}
    if(!o.w||o.wHot!==(o.pl.id===state.hover||o.pl.id===state.focus)){o.w=o.tx.offsetWidth||80;o.h=o.tx.offsetHeight||18;o.wHot=(o.pl.id===state.hover||o.pl.id===state.focus)}
    // the leader meets the building's outer edge (away from the Boulevard), so leaders do not bunch on the road
    var p=o.pl,R0=150,x0=Math.max(p.min[0],p.x-R0),x1=Math.min(p.max[0],p.x+R0),y0=Math.max(p.min[1],p.y-R0),y1=Math.min(p.max[1],p.y+R0),hh=Math.min(p.top||40,90)*.5,ex=_o.x,ey=_o.y;
    [[x0,y0],[x1,y0],[x1,y1],[x0,y1],[(x0+x1)/2,y0],[(x0+x1)/2,y1],[x0,(y0+y1)/2],[x1,(y0+y1)/2]].forEach(function(q){_pe.set(q[0],hh,-q[1]);project(_pe,_o2);if(_o2.z<1&&(side==='west'?_o2.x<ex:_o2.x>ex)){ex=_o2.x;ey=_o2.y}});
    cols[side].push({o:o,ax:ex,ay:ey,k:STRIP_ORDER.indexOf(o.pl.id)})});
  // the zoom and reset buttons stand top right: the east column starts below them
  var cr=$('#ctrl')&&$('#ctrl').getBoundingClientRect(),topE=cr&&cr.height?Math.max(top,cr.bottom+8):top;
  ['west','east'].forEach(function(side){var L=cols[side].sort(function(a,b){return a.ay-b.ay||a.k-b.k});if(!L.length)return;var top=side==='east'?topE:top0;
    var gap=2,xs=L.map(function(c){return c.ax}),xc=side==='west'?Math.min.apply(null,xs)-14:Math.max.apply(null,xs)+14;
    L.forEach(function(c,i){var want=c.ay;c.y=i?Math.max(want,L[i-1].y+L[i-1].o.h+gap):Math.max(want,top+c.o.h/2)});
    for(var i=L.length-1;i>=0;i--){var lim=i<L.length-1?L[i+1].y-c0h(L[i])-gap:bot-L[i].o.h/2;if(L[i].y>lim)L[i].y=lim}
    function c0h(c){return c.o.h}
    L.forEach(function(c){var o=c.o,w=o.w,cx=side==='west'?Math.max(w/2+6,xc-w/2):Math.min(VX.W-w/2-6,xc+w/2),ly=Math.round(c.y+o.h/2);
      var key=Math.round(cx)+','+ly+','+Math.round(c.ax)+','+Math.round(c.ay);
      if(o.k!==key){o.k=key;o.el.style.transform='translate('+Math.round(cx)+'px,'+ly+'px)';o.el.style.setProperty('--stem','0px');
        var lx=side==='west'?cx+w/2+2:cx-w/2-2;o.ln.setAttribute('x1',Math.round(c.ax));o.ln.setAttribute('y1',Math.round(c.ay));o.ln.setAttribute('x2',Math.round(lx));o.ln.setAttribute('y2',ly-o.h/2+1);
        o.dt.setAttribute('cx',Math.round(c.ax));o.dt.setAttribute('cy',Math.round(c.ay))}
      boxes.push({x0:cx-w/2,x1:cx+w/2,y0:ly-o.h,y1:ly});o.ci=-1;o.cs=null;
      if(!o.on){o.on=true;o.el.classList.add('on');o.ln.style.display=o.dt.style.display=''}})});
  return done}
/* "Las Vegas Blvd" written on the road itself, along it, near the middle of the view (only when close) */
var BLVD=[],blvdEl=null,_b1={},_b2={},_bp=new V3();
function buildBlvd(){blvdEl=document.createElement('div');blvdEl.id='blvd';blvdEl.textContent='Las Vegas Blvd';labelsEl.appendChild(blvdEl);
  (DATA&&DATA.roads||[]).forEach(function(r){if(r.name!=='South Las Vegas Boulevard')return;for(var i=1;i<r.p.length;i++){var a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/40));
    for(var k=0;k<n;k++){var t=k/n;BLVD.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/L,(b[1]-a[1])/L])}}})}
function placeBlvd(boxes){if(!blvdEl)return;var on=rig.dist<2600&&BLVD.length>0,best=null,bd=1e9,tx=VX.W*.5,ty=VX.H*.5;
  if(on){for(var i=0;i<BLVD.length;i+=1){var q=BLVD[i];_bp.set(q[0],0,-q[1]);project(_bp,_b1);if(_b1.z>1||_b1.x<60||_b1.x>VX.W-60||_b1.y<120||_b1.y>VX.H-140)continue;var d=Math.hypot(_b1.x-tx,(_b1.y-ty)*1.4);if(d<bd){bd=d;best=[q,_b1.x,_b1.y]}}
    if(!best)on=false}
  if(on){var q=best[0];_bp.set(q[0]+q[2]*60,0,-(q[1]+q[3]*60));project(_bp,_b2);var ang=Math.atan2(_b2.y-best[2],_b2.x-best[1]);if(ang>PI/2)ang-=PI;if(ang<-PI/2)ang+=PI;
    var w=blvdEl.offsetWidth||150,h=blvdEl.offsetHeight||24,x=Math.round(best[1]),y=Math.round(best[2]);
    blvdEl.style.transform='translate('+(x-w/2)+'px,'+(y-h/2)+'px) rotate('+(ang*180/PI).toFixed(1)+'deg)';
    var c=Math.abs(Math.cos(ang)),sn=Math.abs(Math.sin(ang)),hw=(w*c+h*sn)/2,hh=(w*sn+h*c)/2;boxes.push({x0:x-hw,x1:x+hw,y0:y-hh,y1:y+hh,blvd:1})}
  blvdEl.classList.toggle('on',on)}
var BLVDL=[];function placeBlvdLine(){BLVDL=[];if(!(VX.wide>.3)||!BLVD.length)return;for(var i=0;i<BLVD.length;i+=3){var q=BLVD[i];_bp.set(q[0],0,-q[1]);project(_bp,_b1);if(_b1.z<1&&_b1.x>-20&&_b1.x<VX.W+20&&_b1.y>-20&&_b1.y<VX.H+20)BLVDL.push({x0:_b1.x-9,x1:_b1.x+9,y0:_b1.y-6,y1:_b1.y+6,road:1})}}
/* NO NAMES FROM FAR OUT (owner, 2026-12-17, picking between two pictures: "No names from far"; before that he turned down all 27
   names at once, "jumbled", and the best known 11, "just having a few seems weird"): pulled back to the overview, no place carries a
   name or a dot; pointing at or tapping a building shows its name and card; the names come back as you move closer. */
function calmNow(){return state.overview.dist/rig.dist<1.3}
function majNow(o,calm){return calm?false:o.major}
function placeLabels(){
  if(!LABELS_ON)return;regFrame++;var calm=calmNow();
  // pulled back (the overview), names step down a size so all the Strip fits; widths are measured again
  var wideCls=VX.wide>.5;if(document.body.classList.contains('wide')!==wideCls){document.body.classList.toggle('wide',wideCls);
    // long names take two lines there ("New York-" / "New York"), so they fit between their neighbours
    LBL.forEach(function(o){o.w=0;o.k=null;var n=o.pl.name;if(n.length>16){if(wideCls){var cut=-1,bd=1e9;for(var i=1;i<n.length-1;i++){var c=n.charAt(i);if(c===' '||c==='-'){var d=Math.abs(i-n.length/2);if(d<bd){bd=d;cut=i}}}
      if(cut>0)o.tx.innerHTML=esc(n.slice(0,n.charAt(cut)==='-'?cut+1:cut))+'<br>'+esc(n.slice(cut+1))}else o.tx.textContent=n}})}
  placeBlvdLine();
  var zf=state.overview.dist/rig.dist,boxes=uiBoxes().concat(pageBoxes(),BLVDL),_bx=placeBlvd(boxes),nUI=boxes.length,small=VX.W<760,portrait=upright();
  var order=LBL.concat(TAGS).sort(function(a,b){return pri(b)-pri(a)});
  function pri(o){if(o.isTag)return (o.state==='chosen'?3e6:o.state==='muted'?2.2e6:2.5e6)-o.k;var p=o.pl,k=portrait?PHONE_MAJORS.indexOf(p.id):-1;return (p.id===state.focus?1e6:0)+(p.id===state.hover?5e5:0)+(o.major?2e5:0)+(k>=0?(20-k)*1e3*10:0)+(4-p.rank)*1e4+(o.on?2e3:0)+(p.h||0)}
  /* WAYFINDING: every Strip resort is always named (never dropped); crowded names fan out into tidy rows to either
     side with a thin leader line to their building. Each label keeps its last spot while it still fits, so panning is calm. */
  // towers are obstacles too: no name lies over a resort's tower (its own included)
  LBL.forEach(function(o){var p=o.pl;if(!o.major&&p.rank>1)return;project(anchorV(o,false),_o);if(_o.z>1)return;var tx=_o.x,ty=_o.y;project(anchorV(o,true),_o2);
    boxes.push({x0:tx-12,x1:tx+12,y0:Math.min(ty,_o2.y),y1:Math.max(ty,_o2.y),tower:1})});
  var done=null;
  for(var i=0;i<order.length;i++){var o=order[i],p=o.pl,hot=p.id===state.focus||p.id===state.hover||p.id===state.preview;
    if(done&&done[p.id])continue;
    var tg=!o.isTag&&TAGBY[p.id];if(tg&&tg.on&&!o.isTag){if(o.on){o.on=false;o.el.classList.remove('on');o.ln.style.display=o.dt.style.display='none'}o.ci=-1;continue} // a tag on screen stands for the name
    var maj=majNow(o,calm);var want=o.isTag||hot||maj||!calm&&(small?p.rank<=2&&zf>=1.8||p.rank===3&&zf>=4:p.rank===1&&(zf>.9||p.h>100||p.kind!=='resort')||p.rank===2&&zf>=1.75||p.rank===3&&zf>=3.6);var dotOnly=!o.isTag&&o.major&&!want&&!document.body.classList.contains('s-isSplit')&&!calm;
    if(want){project(anchorV(o,o.pl.side==='west'&&!upright()),_o);if(_o.z>1||_o.x<-20||_o.x>VX.W+20||_o.y<-10||_o.y>VX.H+30)want=false}
    var x=Math.round(_o.x),y=Math.round(_o.y),ci=-1,bx=null;
    if(want){
      if(!o.w||o.wHot!==hot){o.w=o.tx.offsetWidth||80;o.h=o.tx.offsetHeight||16;o.wHot=hot}
      var CANDS=portrait?PH_CANDS:candsFor(o);if(o.cs!==CANDS){o.cs=CANDS;o.ci=-1}
      var pad=5,best=-1,bestOv=1e18,bestNm=0,bestP=null,P=null,tries=o.ci>=0?[o.ci].concat(CANDS.map(function(c,k){return k})):CANDS.map(function(c,k){return k});
      var sk=x+','+y;if(o.skipAt!==sk){o.skipAt=sk;o.skip={}}
      // a west name placed above its building hangs from the roof, not from the ground
      var wT=!portrait&&o.pl.side==='west';if(wT){project(anchorV(o,false),_o2);var xT=Math.round(_o2.x),yT=Math.round(_o2.y)}
      for(var t=0;t<tries.length;t++){if(o.skip[tries[t]])continue;var cc=CANDS[tries[t]],up=wT&&cc[1]>0;var pc=spot(o,up?xT:x,up?yT:y,cc,pad,portrait);if(!pc)continue;var b=pc.b,ov=0;
        if(b.x0<2||b.x1>VX.W-2||b.y0<2||b.y1>VX.H-2)continue // never cut off at the edge
        var uiHit=false,nm=0;for(var j=0;j<boxes.length;j++){var q=boxes[j];if(o.isTag&&(q.blvd||j>=nUI&&!q.tag))continue; // tags give way only to other tags (names then give way to tags)
          var ix=Math.min(b.x1,q.x1)-Math.max(b.x0,q.x0),iy=Math.min(b.y1,q.y1)-Math.max(b.y0,q.y0);if(ix>0&&iy>0){ov+=ix*iy*(q.name?40:1);if(q.name)nm+=ix*iy;if(j<nUI||q.tag)uiHit=true}} // a name over another name is far worse than one over a tower
        // names never go under a price tag either
        if(uiHit)continue // never under the header, tabs, the Line or a panel
        if(ambiguity(o,pc.ax,pc.ay,pc.lx,pc.ly,b))continue // never a doubtful name
        if(ov===0){ci=tries[t];P=pc;break}
        if(ov<bestOv){bestOv=ov;bestNm=nm;best=tries[t];bestP=pc}}
      if(ci<0){if((hot||maj)&&best>=0&&!(p.id==='eiffel-tower'&&!hot&&bestNm>40)){ci=best;P=bestP}else want=false}
      if(ci>=0&&ci!==tries[0]&&bestOv>0&&!hot&&!maj&&!o.isTag)want=false}
    if(want&&ci>=0&&P){o.ci=ci;bx=P.b;
      boxes.push({x0:bx.x0+pad,x1:bx.x1-pad,y0:bx.y0+pad,y1:bx.y1-pad,tag:o.isTag?1:0,name:1});
      var key=Math.round(P.ex)+','+Math.round(P.ey)+','+P.st+','+Math.round(P.ax)+','+Math.round(P.ay);if(o.k!==key){o.k=key;o.el.style.transform='translate('+Math.round(P.ex)+'px,'+Math.round(P.ey)+'px)';o.el.style.setProperty('--stem',P.st+'px');
        // leader: from the building to the near end of the name
        o.ln.setAttribute('x1',P.ax);o.ln.setAttribute('y1',P.ay);o.ln.setAttribute('x2',P.lx);o.ln.setAttribute('y2',P.ly);o.dt.setAttribute('cx',P.ax);o.dt.setAttribute('cy',P.ay);
        // last check on the box as laid out (the font may differ from the estimate): doubtful means hidden
        var rr=o.tx.getBoundingClientRect();o.rr={x0:rr.left-VX.ox-2,x1:rr.right-VX.ox+2,y0:rr.top-VX.oy-2,y1:rr.bottom-VX.oy+2}}
      // checked every frame against the box as laid out (the grown shapes change as the camera moves)
      o.bad=!!(o.rr&&ambiguity(o,P.ax,P.ay,P.lx,P.ly,o.rr));
      o.ln.style.opacity=hot?1:'';if(o.bad){o.skip[ci]=1;ci=-1;o.ci=-1;o.k=null}} // the laid-out box failed: try the next spot next frame
    else if(!want)o.ci=-1;
    var vis=want&&ci>=0;
    if(vis!==o.on){o.on=vis;o.el.classList.toggle('on',vis);o.ln.style.display=o.dt.style.display=vis?'':'none'}
    // a listed place keeps its dot on the map when there is no room for its tag
    if(dotOnly){project(anchorV(o,false),_o);var dv=_o.z<1&&_o.x>0&&_o.x<VX.W&&_o.y>0&&_o.y<VX.H;o.dt.style.display=dv?'':'none';o.dt.classList.add('quiet');o.dotted=true;if(dv){o.dt.setAttribute('cx',Math.round(_o.x));o.dt.setAttribute('cy',Math.round(_o.y))}}
    else if(o.dotted){o.dotted=false;o.k=null;o.dt.classList.remove('quiet');if(!vis)o.dt.style.display='none';else{o.dt.setAttribute('cx',P.ax);o.dt.setAttribute('cy',P.ay)}}
    if(o.pin){if(!vis){project(o.base,_o);var pin=_o.z<1&&_o.x>0&&_o.x<VX.W&&_o.y>0&&_o.y<VX.H;o.dt.style.display=pin?'':'none';if(pin){o.dt.setAttribute('cx',Math.round(_o.x));o.dt.setAttribute('cy',Math.round(_o.y))}}}}
  // street names: quiet, only once closer in, never over a place label
  for(var k=0;k<STR.length;k++){var s=STR[k],show=zf>=(s.r.c<=1?1.25:1.9)&&!small;
    if(show){project(s.p,_o);project(s.q,_o2);if(_o.z>1||_o.x<20||_o.x>VX.W-20||_o.y<20||_o.y>VX.H-20)show=false}
    if(show){var ang=Math.atan2(_o2.y-_o.y,_o2.x-_o.x);if(ang>PI/2)ang-=PI;if(ang<-PI/2)ang+=PI;if(!s.w)s.w=s.el.offsetWidth||100;
      var hw=s.w/2+6,bb={x0:_o.x-hw,x1:_o.x+hw,y0:_o.y-hw*Math.abs(Math.sin(ang))-8,y1:_o.y+hw*Math.abs(Math.sin(ang))+8};
      for(var j2=0;j2<boxes.length;j2++){var c2=boxes[j2];if(bb.x0<c2.x1&&bb.x1>c2.x0&&bb.y0<c2.y1&&bb.y1>c2.y0){show=false;break}}
      if(show){boxes.push(bb);s.el.style.transform='translate('+Math.round(_o.x)+'px,'+Math.round(_o.y)+'px) translate(-50%,-50%) rotate('+(ang*180/PI).toFixed(1)+'deg)'}}
    if(show!==s.on){s.on=show;s.el.classList.toggle('on',show)}}
}

var STRIP_ORDER=['strat','sahara','fontainebleau','circus-circus','resorts-world','encore','wynn','trump','treasure-island','palazzo','venetian','harrahs','linq',
  'caesars-palace','flamingo','bellagio','horseshoe','paris','cosmopolitan','planet-hollywood','aria','park-mgm','mgm-grand','new-york-new-york','excalibur','luxor','mandalay-bay'];
VX.STRIP_ORDER=STRIP_ORDER;
function stripOrder(){return STRIP_ORDER.map(function(id){return S.byId[id]}).filter(Boolean)}
function preview(id,fly){var pl=S&&S.byId[id];if(!pl)return;
  if(state.focus){state.focus=null;renderCard()}
  state.preview=id;S.setHighlight(id,null);labelsHot();lineHot();lineVisT=0;
  if(fly){var v=placeView(pl,{l:20,r:20,t:110,b:150});v.dist*=1.15;flyTo(v,fly===2?0:null)}}
function endPreview(){if(!state.preview)return;state.preview=null;S.setHighlight(state.hover,state.focus);labelsHot();lineHot()}
var lineVisT=0;function lineHot(){}function lineCentre(){}
/* previous / next along the Strip (card buttons and the arrow keys when a resort is focused) */
function stepResort(dir){var L=stripOrder(),k=L.map(function(p){return p.id}).indexOf(state.focus);if(k<0)return false;var n=L[k+dir];if(!n)return true;focus(n.id);return true}
var FINE=matchMedia('(hover:hover) and (pointer:fine)');

/* ================================================================
   INPUT
   ================================================================ */
var ptrs={},drag=null,pinch=null,hoverXY=null,keys={},lastTap=0;
canvas.addEventListener('contextmenu',function(e){e.preventDefault()});
/* Space held with the pointer on the map: a drag turns and tilts, like the right button or Shift (owner, 2026-12-18: "I don't know if
   you put something where you hold space bar and then you can kind of turn"); the page never scrolls for it */
var spaceDown=false,overMap=false;
window.addEventListener('pointermove',function(e){var t=e.target;overMap=e.pointerType==='mouse'&&(t===canvas||!!(t&&t.closest&&t.closest('#labels,#tags')))},{passive:true,capture:true}); // the names on the map count as the map
document.addEventListener('mouseleave',function(){overMap=false});
function spaceKey(e){return e.code==='Space'||e.key===' '}
window.addEventListener('keydown',function(e){if(!spaceKey(e)||VX.mode!=='strip'||!S)return;var t=e.target,tag=(t&&t.tagName)||'';
  if(/INPUT|TEXTAREA|SELECT/.test(tag)||t&&t.isContentEditable)return;if(!overMap&&!(drag&&drag.turn))return;
  e.preventDefault();if(!spaceDown){spaceDown=true;canvas.classList.add('spin')}},true);
window.addEventListener('keyup',function(e){if(!spaceKey(e)||!spaceDown)return;e.preventDefault();spaceDown=false;canvas.classList.remove('spin')},true);
window.addEventListener('blur',function(){spaceDown=false;canvas.classList.remove('spin');spin.held=false});
function two(){var ids=Object.keys(ptrs),a=ptrs[ids[0]],b=ptrs[ids[1]];return {d:Math.hypot(a.x-b.x,a.y-b.y),ang:Math.atan2(b.y-a.y,b.x-a.x),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,ay:a.y,by:b.y}}
function angDiff(a,b){var d=a-b;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return d}
canvas.addEventListener('pointerdown',function(e){
  if(VX.mode!=='strip'||!S)return;endPreview();leavePortrait();canvas.setPointerCapture(e.pointerId);ptrs[e.pointerId]={x:(e.clientX-VX.ox),y:(e.clientY-VX.oy)};
  state.touch=e.pointerType==='touch';var ids=Object.keys(ptrs);rig.tween=null;rig.anchor=null;rig.vyaw=rig.vtilt=0;
  if(ids.length===2){var t=two();pinch={d:t.d,ang:t.ang,mx:t.mx,my:t.my,ay:t.ay,by:t.by,ay0:t.ay,by0:t.by,mx0:t.mx,my0:t.my,mode:null,acc:{rot:0,sc:0},lt:performance.now()};rig.turning=true;drag=null;hintTouch();return}
  if(ids.length>2)return;
  // right button or Shift: turn and tilt (desktop)
  if(e.pointerType==='mouse'&&(e.button===2||e.shiftKey||spaceDown&&e.button===0)){drag={turn:true,sx:(e.clientX-VX.ox),sy:(e.clientY-VX.oy),px:(e.clientX-VX.ox),py:(e.clientY-VX.oy),t:performance.now(),lt:performance.now(),moved:false};rig.turning=true;canvas.classList.add('drag');return}
  var g=groundAt((e.clientX-VX.ox),(e.clientY-VX.oy),new V3());
  drag={sx:(e.clientX-VX.ox),sy:(e.clientY-VX.oy),t:performance.now(),g:g,moved:false,lt:performance.now()};rig.vx=rig.vz=0;canvas.classList.add('drag')});
var TURN_K=.0042,TILT_K=.0036;
canvas.addEventListener('pointermove',function(e){
  if(VX.mode!=='strip'||!S)return;
  if(ptrs[e.pointerId]){ptrs[e.pointerId].x=(e.clientX-VX.ox);ptrs[e.pointerId].y=(e.clientY-VX.oy)}
  var ids=Object.keys(ptrs),now=performance.now();
  if(pinch&&ids.length===2){var t=two(),dt=Math.max(1,now-pinch.lt)/1000;
    var dAng=angDiff(t.ang,pinch.ang),sc=Math.log(Math.max(t.d,1)/Math.max(pinch.d,1)),dyA=t.ay-pinch.ay,dyB=t.by-pinch.by;
    pinch.acc.rot+=dAng;pinch.acc.sc+=sc;
    // two fingers moving the same way vertically, roughly side by side, distance steady: tilt
    // decide once per gesture (small dead zone): both fingers travelling up or down together, side by side = tilt; anything else = map
    if(!pinch.mode){var TA=t.ay-pinch.ay0,TB=t.by-pinch.by0,same=TA*TB>0&&Math.min(Math.abs(TA),Math.abs(TB))>.45*Math.max(Math.abs(TA),Math.abs(TB));
      var flat=Math.abs(Math.sin(t.ang))<.7,tx=Math.abs(t.mx-pinch.mx0);
      if(same&&Math.abs(TA+TB)/2>12&&flat&&tx<Math.abs(TA+TB)/2*.6&&Math.abs(pinch.acc.sc)<.08&&Math.abs(pinch.acc.rot)<.1)pinch.mode='tilt';
      else if(Math.abs(pinch.acc.rot)>.12||Math.abs(pinch.acc.sc)>.07||Math.hypot(t.mx-pinch.mx0,t.my-pinch.my0)>28)pinch.mode='map'}
    if(pinch.mode==='tilt'){var dy=t.my-pinch.my;turnBy(0,-dy*TILT_K);rig.vtilt=lerp(rig.vtilt,-dy*TILT_K/dt,.3);rig.vyaw=0}
    else if(pinch.mode==='map'){
      // pinch + twist + pan in one continuous gesture, all about the finger midpoint
      var g0=groundAt(pinch.mx,pinch.my,new V3());
      rig.dist=rig.tdist=clamp(rig.dist*pinch.d/Math.max(t.d,1),minNow(rig.dist),rig.maxD);
      var twist=Math.abs(pinch.acc.rot)>.1?dAng:0;if(twist){var yr=rig.yaw-HY;rig.yaw-=twist*(Math.abs(yr)>YAW_LIM&&Math.sign(-twist)===Math.sign(yr)?Math.exp(-(Math.abs(yr)-YAW_LIM)/RB):1);rig.vyaw=lerp(rig.vyaw,-twist/dt,.3)}
      apply();var g1=groundAt(t.mx,t.my,new V3());if(g0&&g1){rig.tx+=g0.x-g1.x;rig.tz+=g0.z-g1.z}clampTarget();apply()}
    pinch.d=t.d;pinch.ang=t.ang;pinch.mx=t.mx;pinch.my=t.my;pinch.ay=t.ay;pinch.by=t.by;pinch.lt=now;return}
  if(drag&&drag.turn){var dx=(e.clientX-VX.ox)-drag.px,dy2=(e.clientY-VX.oy)-drag.py,dtt=Math.max(1,now-drag.lt)/1000;drag.px=(e.clientX-VX.ox);drag.py=(e.clientY-VX.oy);drag.lt=now;drag.moved=true;
    turnBy(-dx*TURN_K,-dy2*TILT_K);rig.vyaw=lerp(rig.vyaw,-dx*TURN_K/dtt,.3);rig.vtilt=lerp(rig.vtilt,-dy2*TILT_K/dtt,.3);return}
  if(drag){
    if(Math.abs((e.clientX-VX.ox)-drag.sx)+Math.abs((e.clientY-VX.oy)-drag.sy)>5)drag.moved=true;
    if(drag.moved&&drag.g){if(state.hover)setHover(null);var g=groundAt((e.clientX-VX.ox),(e.clientY-VX.oy),_g);if(g){var dx3=drag.g.x-g.x,dz=drag.g.z-g.z,dt3=Math.max(1,now-drag.lt)/1000;
      rig.tx+=dx3;rig.tz+=dz;var bx=rig.tx,bz=rig.tz;clampTarget();apply();
      rig.vx=lerp(rig.vx,(rig.tx-bx+dx3)/dt3,.35);rig.vz=lerp(rig.vz,(rig.tz-bz+dz)/dt3,.35);drag.lt=now}}
  }else if(e.pointerType==='mouse')hoverXY={x:(e.clientX-VX.ox),y:(e.clientY-VX.oy)}});
function endPtr(e){
  if(VX.mode!=='strip'){delete ptrs[e.pointerId];return}
  delete ptrs[e.pointerId];canvas.classList.remove('drag');
  if(pinch){if(Object.keys(ptrs).length<2){if(performance.now()-pinch.lt>80)rig.vyaw=rig.vtilt=0;pinch=null;rig.turning=false}drag=null;return}
  if(drag&&drag.turn){if(performance.now()-drag.lt>80)rig.vyaw=rig.vtilt=0;rig.turning=false;drag=null;return}
  if(drag){if(!drag.moved&&e.type==='pointerup'&&performance.now()-drag.t<650)tap((e.clientX-VX.ox),(e.clientY-VX.oy),e.pointerType);
    if(performance.now()-drag.lt>80){rig.vx=rig.vz=0}}
  drag=null}
function hintTouch(){}
canvas.addEventListener('pointerup',endPtr);canvas.addEventListener('pointercancel',endPtr);
canvas.addEventListener('pointerleave',function(){if(VX.mode==='strip'&&S){hoverXY=null;if(!drag)setHover(null)}});
function onWheel(e){if(VX.mode!=='strip'||!S)return;if(VX.host&&!mapActive)return;e.preventDefault();leavePortrait();var dy=e.deltaMode===1?e.deltaY*30:e.deltaY;zoomBy(Math.exp(e.ctrlKey?clamp(dy,-50,50)*.01:clamp(dy,-240,240)*.0018),(e.clientX-VX.ox),(e.clientY-VX.oy))}
canvas.addEventListener('wheel',onWheel,{passive:false});
// over a name on the map the wheel and a trackpad still zoom the map (they did nothing there)
document.addEventListener('wheel',function(e){var t=e.target;if(t&&t.closest&&t.closest('#labels,#tags'))onWheel(e)},{passive:false});
/* VDM: THE PAGE ITSELF NEVER ZOOMS (owner, 2026-12-21: "Sometimes I zoom in on the actual page itself, and it looks a little weird").
   A trackpad pinch arrives as the wheel with ctrlKey (Chrome, Edge, Firefox; ctrl plus the wheel too): it is always kept from the
   browser, and anywhere but over a scrolling panel it zooms the map at that point (also while the map is still loading, when the
   map's own handler is not ready yet). Safari's pinch arrives as gesture events: kept from the browser, and the map zooms by
   their scale. Double-tap zoom and pinch zoom of the page are off for touch (touch-action on the page; the map's canvas already
   has touch-action:none and its own pinch). */
var gestScale=1,lastCtrlWheel=0;
window.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();lastCtrlWheel=performance.now();var t=e.target;
  if(t===canvas||(t&&t.closest&&t.closest('#labels,#tags')))return; // the map's own handlers zoom it
  if(t&&t.closest&&t.closest('#vdm-ui .vdm-panel,#vdm-ui aside,.vdm-sheet,iframe'))return; // over the menu: nothing (the page does not zoom)
  onWheel(e)},{passive:false,capture:true});
['gesturestart','gesturechange','gestureend'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault();
  if(n==='gesturestart'){gestScale=1;return}if(n!=='gesturechange'||!S||VX.mode!=='strip'||performance.now()-lastCtrlWheel<300)return;
  var f=gestScale/Math.max(.05,e.scale);gestScale=e.scale;if(!(f>0)||Math.abs(f-1)<1e-4)return;leavePortrait();zoomBy(clamp(f,.5,2),e.clientX!=null?e.clientX-VX.ox:VX.W/2,e.clientY!=null?e.clientY-VX.oy:VX.H/2)},{passive:false})});
document.documentElement.style.touchAction='pan-x pan-y';
document.addEventListener('dblclick',function(e){if(e.target!==canvas&&!(e.target&&e.target.closest&&e.target.closest('input,textarea')))e.preventDefault()});
canvas.addEventListener('dblclick',function(e){if(VX.mode!=='strip'||!S)return;if(!pickAt((e.clientX-VX.ox),(e.clientY-VX.oy)))zoomBy(.5,(e.clientX-VX.ox),(e.clientY-VX.oy))});

function pickAt(x,y){
  // pulled back, buildings are drawn grown: pick by the grown outline on screen (the nearest one in front wins)
  if(VX.wide>.25&&REGL.length){var bp=null,bd=1e18;REGL.forEach(function(R){var p=S.byId[R.id];if(!p||p.kind==='construction'&&p.rank>2)return;var H=hullOf(R);if(!H||!inHull(H,x,y,6))return;
      var sc=R.near+(p.kind==='resort'||p.rank===1?0:400);if(sc<bd){bd=sc;bp=R.id}});if(bp)return bp}
  ndc.set(x/VX.W*2-1,-(y/VX.H)*2+1);ray.setFromCamera(ndc,camera);
  var hits=ray.intersectObjects(S.pick,false);
  for(var i=0;i<hits.length;i++){var o=hits[i].object;if(o.userData.noPick)continue;var id=o.userData.place;if(id)return id}
  /* WAYFINDING 5: the whole property is the target. Off the buildings, the ground point under the pointer picks the
     nearest property footprint (its bounds) within a generous slack of about 18 px; inside several, the nearest centre wins. */
  var g=groundAt(x,y,_pk);if(!g)return null;var gx=g.x,gy=-g.z,mpp=2*rig.dist*Math.tan(camera.fov*PI/360)/VX.H,slack=Math.max(25,18*mpp),best=null,bs=1e18;
  for(var k=0;k<S.places.length;k++){var p=S.places[k];if(!p.min)continue;
    var dx=Math.max(p.min[0]-gx,0,gx-p.max[0]),dy=Math.max(p.min[1]-gy,0,gy-p.max[1]),d=Math.hypot(dx,dy);if(d>slack)continue;
    var sc=d*4+Math.hypot(gx-p.cx,gy-p.cy)*.25+(p.kind==='resort'?0:30);if(sc<bs){bs=sc;best=p.id}}
  return best}
var _pk=new V3();
function tap(x,y,type){
  if(!LABELS_ON){if(VX.onTap)VX.onTap(x,y,type);return}
  var id=pickAt(x,y);
  if(type==='touch'){ // tap = select and fly; second tap on the focused place = open its seat map
    if(!id){if(state.focus)unfocus();else setHover(null);return}
    clickPlace(id);return}
  if(id)clickPlace(id);else if(state.focus)unfocus()}
function clickPlace(id){
  var pl=S.byId[id];if(!pl)return;if(VX.onPlaceTap)setTimeout(function(){VX.onPlaceTap(id)},0);
  if(state.focus===id&&!rig.tween){if(pl.venue)openVenueFor(pl);return}
  focus(id)}
function hover(){
  if(!LABELS_ON){hoverXY=null;return}
  if(!hoverXY||drag||pinch)return;var x=hoverXY.x,y=hoverXY.y;hoverXY=null;
  var el=document.elementFromPoint(x+VX.ox,y+VX.oy);if(el!==canvas)return;
  setHover(pickAt(x,y))}

window.addEventListener('keydown',function(e){
  var tag=(e.target&&e.target.tagName)||'';if(tag==='INPUT')return;
  if(VX.host&&!mapActive)return; // a map inside a page takes keys only once it has been clicked
  if(e.key==='Escape'){if(state.focus)unfocus();return}
  if(VX.mode!=='strip'||!S||e.metaKey||e.ctrlKey||e.altKey)return;
  var inBtn=tag==='BUTTON';
  if(e.shiftKey&&/^Arrow/.test(e.key)){e.preventDefault();rig.tween=null;turnBy(e.key==='ArrowLeft'?-4*DEG:e.key==='ArrowRight'?4*DEG:0,e.key==='ArrowUp'?3*DEG:e.key==='ArrowDown'?-3*DEG:0);return}
  if(state.focus&&!inBtn&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();
    // on screen the Strip runs north to south left to right (desktop), and bottom to top on a phone
    stepResort((e.key==='ArrowRight'?1:-1)*(upright()?-1:1));return}
  if(e.key==='ArrowLeft'){keys.l=1;rig.tween=null}else if(e.key==='ArrowRight'){keys.r=1;rig.tween=null}
  else if(e.key==='ArrowUp'&&!inBtn){keys.u=1;rig.tween=null;e.preventDefault()}else if(e.key==='ArrowDown'&&!inBtn){keys.d=1;rig.tween=null;e.preventDefault()}
  else if(e.key==='+'||e.key==='='){zoomBy(1/1.5)}else if(e.key==='-'||e.key==='_'){zoomBy(1.5)}
  else if(e.key==='0'||e.key==='Home'){if(state.focus)unfocus();state.focus=null;if(VX.onHome)VX.onHome();else flyTo(state.home)}});
window.addEventListener('keyup',function(e){if(e.key==='ArrowLeft')keys.l=0;if(e.key==='ArrowRight')keys.r=0;if(e.key==='ArrowUp')keys.u=0;if(e.key==='ArrowDown')keys.d=0});
window.addEventListener('blur',function(){keys={}});
/* STEERING HE CAN SEE (owner, 2026-12-18: "it's very hard to navigate the map on the computer"): beside zoom in and out, turn left
   and turn right; a press turns a little, a press held keeps turning (about 50 degrees a second, within the turn the map allows),
   a key on the focused button turns a step. The last button glides back to the view the map opens with. Mouse screens only:
   touch screens never show these buttons. */
var spin={dir:0,held:false,until:0},SPIN=50*DEG;
function spinStart(d,held){if(rig.still||rig.ptween)leavePortrait();endPreview();spin.dir=d;spin.held=held;spin.until=performance.now()+(held?260:320);rig.tween=null;rig.vyaw=rig.vtilt=0}
function spinTick(dt){if(!spin.dir)return;if(!spin.held&&performance.now()>spin.until){spin.dir=0;return}if(rig.tween){spin.dir=0;return}
  var y=rig.yaw-HY;if(spin.dir*y>=YAW_LIM)return; // at the edge of the turn the map allows it stops, it does not push against it
  turnBy(spin.dir*Math.min(SPIN*Math.min(dt,.05),YAW_LIM-spin.dir*y),0)}
[['tL',-1],['tR',1]].forEach(function(b){var el=$('#'+b[0]);if(!el)return;
  el.addEventListener('pointerdown',function(e){if(e.button!==0)return;e.preventDefault();spinStart(b[1],true);try{el.setPointerCapture(e.pointerId)}catch(x){}});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){el.addEventListener(t,function(){spin.held=false})});
  el.addEventListener('click',function(e){if(e.detail===0)spinStart(b[1],false)})}); // a key on the button (Enter, Space)

/* VDM: the address belongs to the Dev Map (#v=...): the Guide's routing is removed */
function setHash(h){}

/* ================================================================
   LOOP
   ================================================================ */
var last=0,T=0,fpsLog=null;
function frame(now){
  requestAnimationFrame(frame);
  // dt (clamped) drives physics, particles and easing springs; rdt (real time, only a long stall is cut) drives scripted camera moves
  var raw=Math.max(0,(now-last)/1000),dt=Math.min(.05,raw),rdt=Math.min(.25,raw);last=now;if(TEST&&!/perf/.test(SHOT))dt=rdt=1/60;
  if(fpsLog)fpsLog.push(now);
  var moving=VX.mode==='venue'?!!(Venue.moving&&Venue.moving()):!!(rig.tween||drag||pinch);
  if(VX.perfTick)VX.perfTick(raw*1000,moving);
  if(VX.paused)return;
  if(!S||warming)return;
  // VDM picture mode: time stands still and a frame is drawn only when something asked for one (no endless drawing)
  if(PIC){VX.picTicks=(VX.picTicks||0)+1;if(!(VX.picFrames>0))return;VX.picFrames--;VX.picDrawn=(VX.picDrawn||0)+1;T=VX.PIC_T||12;rigUpdate(1/60,1/60);S.update(T,0);pointScale();placeLabels();watchCam(now);if(VX.onFrame)VX.onFrame(T,0);VX.renderStrip(S.scene,camera,0);return}
  var PF=VX.PF,p0=PF?PF.start():0; // VDM: the timing aid (&perf=1, VDM.perf(); app/engine/core-guide.js)
  T+=dt;arriveTick(now);spinTick(rdt);rigUpdate(dt,rdt);hover();if(PF)p0=PF.lap('guide.camera',p0);
  S.update(T,dt);pointScale();if(PF)p0=PF.lap('guide.update',p0);
  placeLabels();watchCam(now);if(PF)p0=PF.lap('guide.names',p0);
  if(VX.onFrame)VX.onFrame(T,dt); // VDM: the modules' frame (app/engine/core-guide.js)
  if(PF)p0=performance.now();
  VX.renderStrip(S.scene,camera,dt);
  if(PF)PF.end(moving);
}

/* ================================================================
   TEST HOOK (inert unless the hash starts with #shot). Examples:
   #shot-home  #shot-hover-bellagio  #shot-focus-luxor  #shot-zoom-bellagio
   #shot-venue-t-mobile-arena  #shot-back-t-mobile-arena  #shot-perf  #shot-cam-<x>_<y>_<dist>
   #shot-venueintro-<id> (opening frame)  #shot-venueintro-<id>-0.5 (that fraction of the opening move)
   #shot-section-<id>  #shot-seat-<id> (seat panel)  #shot-cart-<id> (two seats held)  #shot-seatview-<id>
   #shot-search  #shot-search-<text> (search open / with results)  #shot-loading  #shot-error
   #shot-ticket-<id> (the ticket card)  #shot-vhover-<venue id> (a section's hover card on the map)  #shot-vperf-<id> (draw calls / triangles in the map)
   ================================================================ */
function runShot(){
  var s=SHOT,m;
  window.__test={rig:rig,S:S,state:state,focus:focus,setHover:setHover,flyTo:flyTo,renderer:renderer};
  if((m=/^hover-(.+)$/.exec(s))){setHover(m[1]);hoverLock(m[1])}
  else if((m=/^focus-(.+)$/.exec(s)))focus(m[1],{instant:true});
  else if((m=/^zoom-(.+)$/.exec(s))){var pl=S.byId[m[1]];if(pl){var v=placeView(pl);v.dist*=2.2;flyTo(v,0)}}
  else if((m=/^cam-(-?[\d.]+)_(-?[\d.]+)_([\d.]+)$/.exec(s)))flyTo({tx:+m[1],tz:-m[2],dist:+m[3]},0);
  else if((m=/^view-(-?[\d.]+)_(-?[\d.]+)_([\d.]+)(?:_(-?[\d.]+)_([\d.]+))?$/.exec(s))){ // x_y_dist[_yaw_tilt], tilt in degrees off vertical
    rig.tx=+m[1];rig.tz=-m[2];rig.dist=rig.tdist=+m[3];if(m[4]!=null){rig.yaw=+m[4]*DEG;rig.tilt=+m[5]*DEG-tiltFor(rig.dist)}rig.tween=null;apply()}
  else if((m=/^ang-(-?[\d.]+)_([\d.]+)(?:_([\d.]+))?$/.exec(s))){rig.yaw=+m[1]*DEG;rig.tilt=+m[2]*DEG-tiltFor(rig.dist);if(m[3]){rig.dist=rig.tdist=+m[3]}apply()}
  // #shot-overview: the Whole Strip view; #shot-flyin-<0..1>: that point of the opening flight from the overview down to the close view
  else if(s==='overview'){var ov=state.overview;rig.tx=ov.tx;rig.tz=ov.tz;rig.dist=rig.tdist=ov.dist;rig.yaw=ov.yaw;rig.tilt=ov.tilt;apply()}
  else if((m=/^flyin-([01](?:\.\d+)?)$/.exec(s))){var a=state.overview,b=state.close,e=ease(+m[1]);rig.tx=lerp(a.tx,b.tx,e);rig.tz=lerp(a.tz,b.tz,e);rig.dist=rig.tdist=Math.exp(lerp(Math.log(a.dist),Math.log(b.dist),e));rig.yaw=lerp(a.yaw,b.yaw,e);rig.tilt=lerp(a.tilt,b.tilt,e);apply()}
  else if(/perf/.test(s)){setTimeout(function(){
      var gl=renderer.getContext(),N=90,ts=[];
      for(var i=0;i<N;i++){var t0=performance.now();T+=1/60;rigUpdate(1/60);S.update(T,1/60);placeLabels();if(VX.onFrame)VX.onFrame(T,1/60);VX.renderStrip(S.scene,camera,1/60);gl.finish();ts.push(performance.now()-t0)}
      ts=ts.slice(10).sort(function(a,b){return a-b});var avg=ts.reduce(function(a,b){return a+b},0)/ts.length,inf=VX.sceneInfo||{};
      var t='frame avg '+avg.toFixed(2)+' ms | p50 '+ts[ts.length>>1].toFixed(2)+' | p95 '+ts[Math.floor(ts.length*.95)].toFixed(2)+' | calls '+inf.calls+' | tris '+inf.triangles+' | points '+inf.points+' | lines '+inf.lines+' | dpr '+renderer.getPixelRatio()+' | size '+VX.W+'x'+VX.H+' | gl2 '+renderer.capabilities.isWebGL2;
      console.log('PERF '+t);var el=$('#perf');if(el){el.textContent=t.replace(/ \| /g,'\n');el.style.display='block'}},1500)}
}
function uiBoxesReset(){_uiT=0}
function hoverLock(id){var keep=function(){if(state.hover!==id)setHover(id)};setInterval(keep,50)}

boot();
})();
