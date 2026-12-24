/* Landscape: the Las Vegas Valley around the modelled box, the mountain ring, the dusk sky,
   and (inside the box) trees and the airport's lights and aircraft.

   window.StripLandscape.build(data, opts) -> { group, update(t, dt, camera), stats }
     data  strip.json (metres, x east, y north)
     opts  { bbox: {x0,y0,x1,y1} | [x0,y0,x1,y1]   data box (default data.meta.bbox)
             feather: 150      width of the scene ground's fade past the box (metres)
             palms: true, trees: true, airport: true, valley: true, sky: true
             seed: 1907 }
   World: X = x, Y = up, Z = -y, 1 unit = 1 m. Plain script, three.js r128 global THREE.
   Draw calls (all on): sky, stars, terrain, road glow, light pools, city lights, blocks, vegetation shadows,
   vegetation sprites, up to four vegetation meshes (fan palm, date palm, tree, pine; only when near), aircraft,
   airfield surfaces = at most 16. Everything is noPick. lod(camera) (called every frame by strip.js) picks which
   palms/trees get real meshes; vegetation and the far floor read VX.ground (light map, AO, ambient).
   update() writes uniforms only (time). Point and line sizes come from the renderer in
   onBeforeRender, so nothing else has to be wired up. */
(function(){
'use strict';
if(!window.THREE)return;
var PI=Math.PI,TAU=PI*2;

/* ---------------- math ---------------- */
function clamp(v,a,b){return v<a?a:v>b?b:v}
function sstep(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
function lerp(a,b,t){return a+(b-a)*t}
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ih(x,y){var h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return h>>>0}
function h01(x,y){return ih(x,y)/4294967296}
var GX=new Float32Array(256),GY=new Float32Array(256);for(var gi=0;gi<256;gi++){var ga=gi/256*TAU+.37;GX[gi]=Math.cos(ga);GY[gi]=Math.sin(ga)}
function gnoise(x,y){ // gradient noise, about -1..1
  var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
  var u=xf*xf*xf*(xf*(xf*6-15)+10),v=yf*yf*yf*(yf*(yf*6-15)+10);
  var a=ih(xi,yi)&255,b=ih(xi+1,yi)&255,c=ih(xi,yi+1)&255,d=ih(xi+1,yi+1)&255;
  var na=GX[a]*xf+GY[a]*yf,nb=GX[b]*(xf-1)+GY[b]*yf,nc=GX[c]*xf+GY[c]*(yf-1),nd=GX[d]*(xf-1)+GY[d]*(yf-1);
  return (na+(nb-na)*u+(nc-na)*v+(na-nb-nc+nd)*u*v)*1.45}
function fbm(x,y,o){var s=0,a=.5,f=1,n=0;for(var i=0;i<o;i++){s+=a*gnoise(x*f+i*17.31,y*f-i*9.13);n+=a;a*=.5;f*=2.03}return s/n}
function ridged(x,y,o){var s=0,a=.5,f=1,w=1,n=0;for(var i=0;i<o;i++){var r=1-Math.abs(gnoise(x*f+i*31.7,y*f+i*11.3));r*=r;s+=r*a*w;n+=a;w=clamp(r*1.5,0,1);a*=.5;f*=2.07}return s/n}
function segDist2(px,py,ax,ay,bx,by){var dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1,t=clamp(((px-ax)*dx+(py-ay)*dy)/l2,0,1),x=ax+dx*t-px,y=ay+dy*t-py;return x*x+y*y}
function ringArea(r){var s=0;for(var i=0,n=r.length;i<n;i++){var a=r[i],b=r[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
function inRing(x,y,r){var c=false;for(var i=0,j=r.length-1;i<r.length;j=i++){var a=r[i],b=r[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c}return c}
function polyDist(x,y,r){var m=1e18;for(var i=0,j=r.length-1;i<r.length;j=i++){var d=segDist2(x,y,r[j][0],r[j][1],r[i][0],r[i][1]);if(d<m)m=d}return Math.sqrt(m)}
function lineDist(x,y,p){var m=1e18;for(var i=1;i<p.length;i++){var d=segDist2(x,y,p[i-1][0],p[i-1][1],p[i][0],p[i][1]);if(d<m)m=d}return Math.sqrt(m)}
function plen(p){var L=0;for(var i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L}
function km(a){return a.map(function(p){return [p[0]*1000,p[1]*1000]})}
function srgb(hex){return new THREE.Color(hex).convertSRGBToLinear()}
function acesTM(c,out){ // three r128 ACESFilmicToneMapping at exposure 1, for colours the sky must match
  function f(v){return Math.max(0,(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081))}
  var r=c.r/.6,g=c.g/.6,b=c.b/.6,ir=f(.59719*r+.35458*g+.04823*b),ig=f(.076*r+.90834*g+.01566*b),ib=f(.0284*r+.13383*g+.83777*b);
  return out.setRGB(clamp(1.60475*ir-.53108*ig-.07367*ib,0,1),clamp(-.10208*ir+1.10813*ig-.00605*ib,0,1),clamp(-.00327*ir-.07276*ig+1.07602*ib,0,1))}
function noPick(o){o.userData.noPick=true;o.raycast=function(){};return o}

/* ---------------- shared GLSL ---------------- */
var GL_FOG=['float lsFog(float d){',
  '#ifdef USE_FOG','#ifdef FOG_EXP2',' return 1.-exp(-fogDensity*fogDensity*d*d);','#else',' return smoothstep(fogNear,fogFar,d);','#endif','#else',' return 0.;','#endif','}'].join('\n');
var GL_TM='vec3 lsTM(vec3 c){\n#ifdef TONE_MAPPING\n return toneMapping(c);\n#else\n return c;\n#endif\n}';
/* LEGIBLE OVERVIEW: uWD = VX.wide, eased back out past 6-9 km (where the valley is the subject). lsWide(p) is the factor for
   a light or surface at map point p: ~0.17 just outside the box rising to 1 toward the horizon, 0.25 inside the box (airfield). */
var GL_WIDE='uniform float uWD;uniform vec4 uBx;\nfloat lsWide(vec2 p){if(uWD<=0.)return 1.;vec2 d=max(vec2(uBx.x-p.x,uBx.y-p.y),vec2(p.x-uBx.z,p.y-uBx.w));float db=length(max(d,0.));'+
  'float g=max(d.x,d.y)<0.?.45:mix(.62,1.,smoothstep(1500.,16000.,db));return mix(1.,g,uWD);}\n';
/* the dusk sky by direction (display-ready, no tone mapping). One function for the dome and for the far haze of the terrain, so the
   ground meets the sky in the same colour. West: the last warm light. East: the rose band over the blue shadow of the earth. */
var GL_SKY='uniform vec3 uZen;uniform vec3 uHor;uniform vec3 uWarm;\nvec3 lsSky(vec3 d){float ee=max(d.y,0.);vec2 h=normalize(d.xz+1e-5);float west=max(0.,-h.x),east=max(0.,h.x);'+
  'vec3 c=mix(uHor*(1.+.5*west*west),uZen,pow(smoothstep(0.,.42,ee),.6));'+
  'c+=uWarm*(pow(west,2.2)*exp(-ee*20.)+(.3+.3*east)*exp(-ee*30.));'+
  'float b=(ee-.045)/.045;c+=vec3(.06,.014,.03)*(.35+.65*east)*exp(-b*b);return c;}\n';
var GL_HASH='float lh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n';
/* aircraft on approach / rollout. A = (thrX, thrZ, dirX, dirZ) in world xz, dir = landing direction;
   B = (cycle s, approach length m, speed m/s, glide tangent). s < 0 before the threshold.
   VDM: path 0 rolls out where our ground lies 0.8 to 1.8 m under the box's floor, so it sits 1.2 m lower. */
var GL_PATH=['uniform vec4 uPathA[2];uniform vec4 uPathB[2];',
  'vec3 lsPath(float pid,float ph,out vec2 fwd,out float scl,out float air){',
  ' vec4 A=pid<.5?uPathA[0]:uPathA[1];vec4 B=pid<.5?uPathB[0]:uPathB[1];',
  ' float T=B.x,L=B.y,v=B.z,g=B.w;float ta=(L+300.)/v;float D=max(T-ta-5.,1.);',
  ' float tt=mod(uTime+ph*T,T);float s;scl=1.;air=0.;',
  ' if(tt<ta){s=-L+v*tt;air=1.;scl=smoothstep(0.,4.,tt);}',
  ' else{float u=tt-ta;float a=(v-7.)/D;float uu=min(u,D);s=300.+v*uu-.5*a*uu*uu+7.*max(0.,u-D);scl=1.-smoothstep(D+.5,D+4.5,u);}',
  ' float h=max(0.,300.-s)*g-(pid<.5?1.2:0.);fwd=A.zw;return vec3(A.x+A.z*s,h,A.y+A.w*s);}'].join('\n');

/* ================================================================ */
function* steps(data,opts){
  opts=opts||{};data=data||{};
  var t0=performance.now();
  var R=rng(opts.seed||1907);
  var bbI=opts.bbox||(data.meta&&data.meta.bbox)||[-2203,-4107,2203,4107];
  var bb=Array.isArray(bbI)?{x0:bbI[0],y0:bbI[1],x1:bbI[2],y1:bbI[3]}:{x0:bbI.x0,y0:bbI.y0,x1:bbI.x1,y1:bbI.y1};
  var FEATHER=opts.feather||150;
  var _ambFb=new THREE.Vector3(.2,.215,.28);function AMBREF(){var G=window.VX&&VX.ground;return G&&G.amb?G.amb:_ambFb}
  var VALLEY=window.VX&&VX.LANDSCAPE_VALLEY!=null?!!VX.LANDSCAPE_VALLEY:/[?&](guideValley=1|tiles=0)(&|$)/.test(location.search); // VDM: on our pages the Guide's invented outside is off (the streamed real one replaces it): VX.LANDSCAPE_VALLEY, or &guideValley=1 / &tiles=0 to keep it
  var ON=function(k){if(k==='valley'&&!VALLEY)return false;return opts[k]!==false}; // VDM: 'valley' = outside terrain and mountains, made-up street-light grid and road glows, placeholder blocks (BLK, DOWNTOWN, CASINOS)
  var FLAT=opts.flatFloor!=null?!!opts.flatFloor:!!(window.VX&&VX.LANDSCAPE_FLAT); // VDM
  var group=new THREE.Group();group.name='landscape';
  var stats={};

  /* shared uniforms (one object each, shared by every material) */
  var U={uHK:{value:1},uTime:{value:0},uViewH:{value:1000},uDPR:{value:1},uWD:{value:0},uBx:{value:new THREE.Vector4(bb.x0,bb.y0,bb.x1,bb.y1)}};
  var _v2=new THREE.Vector2();
  function sizeHook(renderer,scene,cam){var rt=renderer.getRenderTarget();U.uViewH.value=(rt?rt.height:renderer.getDrawingBufferSize(_v2).y)*(cam&&cam.userData.ptZoom||1);U.uDPR.value=renderer.getPixelRatio()} // ptZoom: the lake's mirror (js/core.js) draws an enlarged part of the view
  function shared(m,extra){m.uniforms.uWD=U.uWD;m.uniforms.uBx=U.uBx;m.uniforms.uTime=U.uTime;m.uniforms.uViewH=U.uViewH;m.uniforms.uDPR=U.uDPR;if(extra)for(var k in extra)m.uniforms[k]=extra[k];return m}
  function FOGU(u){return THREE.UniformsUtils.merge([THREE.UniformsLib.fog,u||{}])}

  function boxDist(x,y){var dx=Math.max(bb.x0-x,0,x-bb.x1),dy=Math.max(bb.y0-y,0,y-bb.y1);return Math.sqrt(dx*dx+dy*dy)}
  function inBox(x,y,m){m=m||0;return x>bb.x0-m&&x<bb.x1+m&&y>bb.y0-m&&y<bb.y1+m}

  /* ================================================================
     GEOGRAPHY (data metres)
     ================================================================ */
  // mountain ranges: spine south->north (or west->east); wl = half width on the left of the spine direction
  var RANGES=[
    {n:'Spring Mountains',s:[[-31,-24],[-28.5,-12],[-27.5,-2],[-29,8],[-33,17],[-37,27],[-40,38]],H:[900,1450,1850,2150,2750,2350,1600],wl:12000,wr:8500,sp:420,sc:5200},
    {n:'Red Rock',s:[[-22.6,-7],[-21.4,0],[-21.8,6],[-23.8,11.5]],H:[480,930,1000,700],wl:4200,wr:2300,sp:200,sc:2600},
    {n:'La Madre',s:[[-24.5,12.5],[-20.5,16.5],[-17,19.5]],H:[1000,850,600],wl:3200,wr:2800,sp:300,sc:3000},
    {n:'Sheep Range',s:[[-13,30],[-3,33.5],[8,38],[17,43]],H:[900,1500,1750,1300],wl:6500,wr:6500,sp:520,sc:5200},
    {n:'Las Vegas Range',s:[[3.5,24.5],[10,26.5],[17.5,30.5]],H:[650,1000,850],wl:3800,wr:3800,sp:300,sc:3200},
    {n:'Frenchman Mountain',s:[[12.7,1.2],[12.35,4.6],[12.75,6.9],[13.8,9.6],[15.8,12.6]],H:[330,560,660,560,420],wl:1650,wr:3100,sp:105,sc:1500,steep:1},
    {n:'River Mountains',s:[[17.2,-3.2],[18.8,-6.8],[20.4,-10.6]],H:[480,640,540],wl:2800,wr:2800,sp:260,sc:2400},
    {n:'McCullough Range',s:[[0,-30.5],[4,-26.3],[10,-23.6],[17,-22.2],[23,-19]],H:[800,1000,900,820,620],wl:6000,wr:5200,sp:400,sc:4200},
    {n:'Black Mountain',s:[[6.6,-18.7],[8.6,-18.1],[10.6,-18.3]],H:[520,700,560],wl:2500,wr:2700,sp:200,sc:2200},
    {n:'Bird Spring',s:[[-21,-12],[-17,-17],[-13.5,-23],[-12,-29.5]],H:[520,760,820,640],wl:4200,wr:4000,sp:340,sc:3400},
    {n:'Muddy Mountains',s:[[27,2],[30,14],[29,26]],H:[800,1100,900],wl:6500,wr:6500,sp:650,sc:5000}
  ];
  RANGES.forEach(function(Rg,i){Rg.s=km(Rg.s);Rg.seed=i*7.31;Rg.cum=[0];for(var k=1;k<Rg.s.length;k++)Rg.cum.push(Rg.cum[k-1]+Math.hypot(Rg.s[k][0]-Rg.s[k-1][0],Rg.s[k][1]-Rg.s[k-1][1]));Rg.len=Rg.cum[Rg.cum.length-1];
    var w=Math.max(Rg.wl,Rg.wr)*2.6;Rg.bx=[1e9,1e9,-1e9,-1e9];Rg.s.forEach(function(p){Rg.bx[0]=Math.min(Rg.bx[0],p[0]-w);Rg.bx[1]=Math.min(Rg.bx[1],p[1]-w);Rg.bx[2]=Math.max(Rg.bx[2],p[0]+w);Rg.bx[3]=Math.max(Rg.bx[3],p[1]+w)})});
  // nearest point on a range spine: returns [dist, side(+1 left), along m, H at that point, dirx, diry]
  var _rq=[0,0,0,0,0,0];
  function rangeNear(Rg,x,y){var best=1e18,bi=1,bt=0;var s=Rg.s;
    for(var k=1;k<s.length;k++){var ax=s[k-1][0],ay=s[k-1][1],dx=s[k][0]-ax,dy=s[k][1]-ay,l2=dx*dx+dy*dy,t=clamp(((x-ax)*dx+(y-ay)*dy)/l2,0,1),px=ax+dx*t-x,py=ay+dy*t-y,d=px*px+py*py;if(d<best){best=d;bi=k;bt=t}}
    var ax=s[bi-1][0],ay=s[bi-1][1],dx=s[bi][0]-ax,dy=s[bi][1]-ay,l=Math.sqrt(dx*dx+dy*dy);
    _rq[0]=Math.sqrt(best);_rq[1]=(dx*(y-ay)-dy*(x-ax))>0?1:-1;_rq[2]=Rg.cum[bi-1]+bt*l;_rq[3]=lerp(Rg.H[bi-1],Rg.H[bi],bt);_rq[4]=dx/l;_rq[5]=dy/l;return _rq}
  // mountain height above the floor for one range; fan = alluvial apron (smooth, goes into the floor)
  function rangeH(Rg,x,y,detail,out){
    out.h=0;out.fan=0;out.core=0;
    if(x<Rg.bx[0]||x>Rg.bx[2]||y<Rg.bx[1]||y>Rg.bx[3])return out;
    var q=rangeNear(Rg,x,y);var d=q[0],w=q[1]>0?Rg.wl:Rg.wr,H=q[3];
    // rounded, tapered ends
    var e0=q[2],e1=Rg.len-q[2],taper=sstep(-w*.2,w*.9,Math.min(e0,e1)+(d<w?0:0));
    var r=d/w;
    out.fan=H*.085*Math.exp(-Math.max(0,r-.75)*1.5)*taper;
    if(r>=1)return out;
    var core=1-r;core=core*core*(3-2*core);out.core=core*taper;
    if(!detail){out.h=H*out.core*.7;return out}
    // spurs run across the spine (anisotropic ridged noise in spine coordinates), plus isotropic detail
    var sx=q[4],sy=q[5],al=(x*sx+y*sy),ac=(-x*sy+y*sx);
    var sc=Rg.sc;
    var n1=ridged(al/(sc*.55)+Rg.seed,ac/(sc*1.6),4),n2=ridged(x/(sc*.32)-Rg.seed,y/(sc*.32)+3.1,4);
    var n=n1*.62+n2*.38;
    var prof=Rg.steep&&q[1]>0?Math.pow(core,.55):core; // Frenchman: steep west face
    var hh=H*taper*prof*(.28+.95*n)*(.85+.3*gnoise(x/9000+Rg.seed,y/9000));
    // crest emphasis near the spine so the silhouette is a ridge, not a dome
    hh*=.78+.32*sstep(.55,1,core);
    out.h=Math.max(0,hh);return out}
  var _ro={h:0,fan:0,core:0};
  function floorH(x,y){ // valley floor: flat round the Strip, rising west to Summerlin and gently everywhere
    var db=boxDist(x,y);
    var h=FLAT?-(window.VX&&VX.FLOOR_DROP!=null?VX.FLOOR_DROP:20)*sstep(900,3000,db):.0075*Math.max(0,db-6000)+.016*Math.max(0,-x-4000)*sstep(-4000,-9000,x)+.004*Math.max(0,y-9000); // VDM: FLAT keeps the floor flat like the streamed ground (app/engine/tiles.js), and from 3 km off the box 20 m under it, so streamed things on the real ground (a few metres above or below 0) are never buried
    if(FLAT)return h; // VDM: no alluvial fans on the flat floor (the streamed ground has the real ones)
    for(var i=0;i<RANGES.length;i++){rangeH(RANGES[i],x,y,false,_ro);h+=_ro.fan}
    return h}
  function mtnH(x,y,detail){var h=0;for(var i=0;i<RANGES.length;i++){rangeH(RANGES[i],x,y,detail,_ro);if(_ro.h>h)h=_ro.h}return h}
  function mtnCore(x,y){var c=0;for(var i=0;i<RANGES.length;i++){rangeH(RANGES[i],x,y,false,_ro);if(_ro.core>c)c=_ro.core}return c}
  function groundY(x,y){if(inBox(x,y,0))return 0;return floorH(x,y)+mtnH(x,y,true)}

  // the developed valley (km), clockwise from the west
  var URB=km([[-17.2,-2],[-18.2,4],[-17.4,10],[-14.5,15],[-10.5,19.2],[-5,21],[0,21.2],[6,20.2],[10,17.2],[11.4,13],[10.7,9.2],[10.35,4],[10.7,.2],[12.2,-2.8],[15.2,-5.8],[17.6,-8.8],[17,-13],[13.2,-17],[8.2,-17.6],[4,-16.2],[1,-16.4],[-3,-17.2],[-7,-14.2],[-11,-12.2],[-14,-8.4],[-16.2,-5]]);
  var AIRPORT=[[200,-1500],[2350,-1400],[3200,-2300],[4900,-3300],[5150,-5150],[3900,-5550],[150,-5350],[-150,-4200]];
  var DARK_RECT=[ // parks, golf, detention basins, airfields (x0,y0,x1,y1, strength)
    [4250,-5950,5450,-5150,.92],[2400,2250,3300,3350,.85],[-2800,9950,-1350,11400,.9],[-15700,7200,-14000,9200,.8],[-13300,5800,-12000,7200,.8],
    [-8600,-3400,-7300,-2300,.75],[6500,-10800,8000,-9800,.7],[-4900,13000,-3700,14600,.6],[9700,12500,14300,15800,.55],[-200,-13600,1000,-12400,.5]];
  var WASHES=[km([[-9,19.5],[-4,15.2],[0,12.6],[4,10.1],[7,7.5],[9.1,4],[10.9,.2],[13,-3],[16,-5.6],[18.5,-7.2]]),
    km([[-13,-3.6],[-9,-2.6],[-6,-1.6],[-3.6,-.8]]),km([[-12.5,-9],[-8,-7.2],[-5,-5.6],[-3,-4.4]]),km([[-2,-12.5],[2,-11],[6,-9],[9,-6.5]])];
  var MILE=1609.3,GX0=-1648,GY0=51;
  function urbanRaw(x,y){
    var inside=inRing(x,y,URB),dd=polyDist(x,y,URB),sd=inside?dd:-dd;
    var e=sstep(-300,1700,sd+fbm(x/2600+4.2,y/2600-1.3,3)*1500);
    if(e<=0)return 0;
    var r=Math.hypot(x-800,y-1500);
    var v=e*(1-.42*sstep(7000,19000,r))*(.66+.42*fbm(x/1700+3,y/1700-7,3));
    if(inRing(x,y,AIRPORT))v*=.0;else{var da=polyDist(x,y,AIRPORT);if(da<250)v*=da/250}
    for(var i=0;i<DARK_RECT.length;i++){var q=DARK_RECT[i];if(x>q[0]-150&&x<q[2]+150&&y>q[1]-150&&y<q[3]+150){var dx=Math.max(q[0]-x,0,x-q[2]),dy=Math.max(q[1]-y,0,y-q[3]);v*=1-q[4]*(1-sstep(0,150,Math.hypot(dx,dy)))}}
    for(var j=0;j<WASHES.length;j++){var w=lineDist(x,y,WASHES[j]);if(w<260)v*=sstep(70,260,w)}
    var mc=mtnCore(x,y);if(mc>0)v*=1-sstep(0,.08,mc);
    return clamp(v,0,1)}
  // sampled once on a 175 m grid; everything else reads it bilinearly
  var UGC=175,UGH=26600,UGN=Math.round(2*UGH/UGC)+1,UG=new Float32Array(UGN*UGN);
  if(opts.valley!==false)for(var uj=0;uj<UGN;uj++)for(var ui=0;ui<UGN;ui++)UG[uj*UGN+ui]=urbanRaw(-UGH+ui*UGC,-UGH+uj*UGC);
  function urbanAny(x,y){var fx=(x+UGH)/UGC,fy=(y+UGH)/UGC;if(fx<0||fy<0||fx>=UGN-1||fy>=UGN-1)return 0;var i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,o=j*UGN+i;
    return (UG[o]*(1-tx)+UG[o+1]*tx)*(1-ty)+(UG[o+UGN]*(1-tx)+UG[o+UGN+1]*tx)*ty}
  /* half-mile superblocks: built, half built, or empty desert parcel (sharp-edged, as the valley really is) */
  var HALF=MILE/2,QM=MILE/4,SBN=128,SBO=[GX0-64*QM,GY0-64*QM],SB=new Uint8Array(SBN*SBN*4);
  for(var sj=0;sj<SBN;sj++)for(var si=0;si<SBN;si++){var cx=SBO[0]+(si+.5)*QM,cy=SBO[1]+(sj+.5)*QM,env=urbanAny(cx,cy),db=boxDist(cx,cy);
    var bi_=si>>1,bj_=sj>>1;var pv=db<1600?0:.035+.38*Math.pow(1-env,1.5)+.1*sstep(8000,18000,Math.hypot(cx-800,cy-1500));
    var rb=h01(bi_*7+3,bj_*13+5),rq=h01(si*5+11,sj*3+17);
    var v=rb<pv?(rq<.25?.45:0):rq<pv*.6?0:rq<pv*.6+.14?.5:rq>.93?.7:1;
    var o=(sj*SBN+si)*4;SB[o]=SB[o+1]=SB[o+2]=Math.round(v*255);SB[o+3]=255}
  function occAt(x,y){var i=Math.floor((x-SBO[0])/QM),j=Math.floor((y-SBO[1])/QM);if(i<0||j<0||i>=SBN||j>=SBN)return 0;return SB[(j*SBN+i)*4]/255}
  function urban(x,y){return inBox(x,y,0)?0:urbanAny(x,y)*occAt(x,y)}

  yield;
  /* ================================================================
     OFF-STRIP CASINOS AND DOWNTOWN (positions approximate, from memory of the valley)
     ================================================================ */
  var CASINOS=[
    {n:'Boulder Station',x:6070,y:2775,h:58,w:60,d:28,c:'#ffb35a'},{n:"Sam's Town",x:10920,y:330,h:48,w:70,d:26,c:'#ffc27a'},
    {n:'Sunset Station',x:10340,y:-5600,h:55,w:60,d:26,c:'#ff9e5a'},{n:'Green Valley Ranch',x:7800,y:-11260,h:72,w:70,d:24,c:'#ffd7a0'},
    {n:'South Point',x:-400,y:-11380,h:110,w:120,d:24,c:'#cfe0ff'},{n:'M Resort',x:45,y:-16540,h:92,w:90,d:26,c:'#bcd4ff'},
    {n:'Red Rock',x:-12350,y:4700,h:80,w:80,d:26,c:'#ffcf8a'},{n:'Suncoast',x:-11440,y:9000,h:40,w:70,d:24,c:'#ffb070'},
    {n:'Santa Fe Station',x:-6970,y:17650,h:44,w:60,d:24,c:'#ffb070'},{n:'Aliante',x:675,y:19400,h:50,w:60,d:24,c:'#ffcf8a'},
    {n:'Durango',x:-9660,y:-6100,h:70,w:70,d:26,c:'#e8f0ff'},{n:'Silverton',x:-1300,y:-9270,h:40,w:60,d:24,c:'#ffb070'},
    {n:'Texas Station',x:-3100,y:11800,h:36,w:60,d:30,c:'#ff8a5a'},{n:'Cannery',x:6500,y:15800,h:30,w:70,d:30,c:'#ffb070'},
    {n:'Arizona Charlie\'s',x:-4800,y:4550,h:40,w:50,d:24,c:'#ff9a6a'},{n:'Eastside Cannery',x:8200,y:-2200,h:45,w:55,d:24,c:'#c8a0ff'},
    {n:'UNLV',x:3350,y:-800,h:36,w:70,d:40,c:'#e8f0ff'}];
  var DT_ROT=-33*PI/180;
  var DOWNTOWN=[ // local coords along Fremont (u) and across (v), from the canopy centre (2560, 6230)
    [-470,80,40,30,108,'#ffd9a8'],[-320,95,36,30,142,'#ff6a4a'],[-300,-60,30,28,72,'#ffe1b0'],[-170,-80,38,30,82,'#ffd27a'],[-140,90,30,22,62,'#ff5a5a'],
    [-40,-70,26,22,48,'#ffd27a'],[40,80,24,22,52,'#ff8a5a'],[130,-80,34,26,110,'#ff3a6a'],[230,90,30,24,50,'#ffb070'],[330,-60,28,24,44,'#ffd27a'],
    [560,-120,30,26,80,'#e8f0ff'],[700,40,30,24,40,'#ffb070'],[-600,300,50,40,62,'#cfe0ff'],[-760,180,36,30,70,'#e8f0ff'],[-200,360,40,30,56,'#ffd9a8'],
    [480,260,34,30,70,'#e8f0ff'],[-1100,-300,80,70,62,'#cfe0ff'],[-1250,-120,70,60,80,'#cfe0ff'],[-1300,-420,60,60,48,'#cfe0ff'],[900,300,40,30,52,'#ffd9a8'],
    [-900,600,40,40,44,'#ffd9a8'],[300,-400,40,30,38,'#ffd9a8']];
  var DTC=[2560,6230];
  function dt2w(u,v){var c=Math.cos(DT_ROT),s=Math.sin(DT_ROT);return [DTC[0]+u*c-v*s,DTC[1]+u*s+v*c]}

  var POOLS=[]; // ground light pools: x, y, radius, r, g, b
  /* street grid: section lines every mile (Flamingo, Tropicana, Sahara ... Valley View, Paradise, Maryland, Eastern) */
  function gridOff(v,o){var k=(v-o)/(MILE/2);return Math.abs(k-Math.round(k))*(MILE/2)} // distance to nearest half-mile line

  yield;
  /* ================================================================
     ROADS OUTSIDE THE BOX: grid lines, real continuations, freeways
     ================================================================ */
  var ROADS=[]; // {p:[[x,y]...], cls:0 freeway 1 mile 2 half-mile 3 connector, hw, k}
  var FREEWAYS=[
    {n:'I-15 N',p:[[.762,4.107],[1.1,4.7],[1.34,5.6],[1.44,6.42],[2,7.6],[3.3,9.6],[5.5,13],[8,16.5],[11,20.5],[14,25],[18,31],[24,40]]},
    {n:'I-15 S',p:[[-.743,-4.107],[-.76,-6],[-.86,-8.3],[-1.2,-11],[-2.2,-14.5],[-4,-19],[-7,-26],[-11,-35],[-15,-45]]},
    {n:'US-95 W',p:[[1.44,6.42],[.3,6.47],[-1,6.56],[-2.6,7.2],[-4.5,8.6],[-7,10.5],[-9.5,13.2],[-12,16.5],[-15,20],[-20,26],[-28,35]]},
    {n:'US-95 E',p:[[1.44,6.42],[3,6.3],[5,5.8],[7,4.2],[8.6,1.8],[9.6,-1.5],[10.6,-4.8],[12,-7.6],[14.5,-10.5],[17,-13],[22,-18],[28,-24]]},
    {n:'I-215',p:[[14.5,-10.5],[12.5,-10.3],[10.5,-10],[8,-9],[5.5,-8.4],[3,-8.4],[-.86,-8.3],[-4,-8.3],[-8,-8.3],[-11.5,-8],[-13,-6.5],[-13.2,-2],[-13,3],[-13.3,8],[-12.5,13],[-10.5,16.5],[-7,18.8],[-2,19.3],[3,19.2],[8,18.5],[11.2,17.6]]},
    {n:'Summerlin Pkwy',p:[[-2.6,7.2],[-6,7],[-10,6.3],[-13.3,6]]},
    {n:'Airport connector',p:[[3,-8.4],[2.6,-6.6],[2.2,-5.6]]}
  ];
  FREEWAYS.forEach(function(f){f.p=km(f.p)});
  // real roads leaving the box
  var exits=[];
  (data.roads||[]).forEach(function(r){if(!r||!r.p||r.p.length<2||(r.c!=='primary'&&r.c!=='secondary'))return;if(r.level>0)return;
    var nm=r.name||'';if(/terminal|wayne newton|airport/i.test(nm))return;
    [[r.p[0],r.p[1]],[r.p[r.p.length-1],r.p[r.p.length-2]]].forEach(function(ab){var a=ab[0],b=ab[1];
      var ed=Math.min(a[0]-bb.x0,bb.x1-a[0],a[1]-bb.y0,bb.y1-a[1]);if(ed>4)return;
      var dx=a[0]-b[0],dy=a[1]-b[1],l=Math.hypot(dx,dy);if(l<1)return;dx/=l;dy/=l;
      var nx=a[0]-bb.x0<4?-1:bb.x1-a[0]<4?1:0,ny=a[1]-bb.y0<4?-1:bb.y1-a[1]<4?1:0;if(dx*nx+dy*ny<.5)return;
      for(var i=0;i<exits.length;i++){if(Math.hypot(exits[i].x-a[0],exits[i].y-a[1])<60&&exits[i].dx*dx+exits[i].dy*dy>.8)return}
      exits.push({x:a[0],y:a[1],dx:dx,dy:dy,c:r.c,name:nm,w:+r.w||14})})});
  stats.exits=exits.length;
  // grid lines (data coords), clipped to outside the box and to the developed area
  var RXT=48000;
  function addGridLine(axis,c,cls){ // axis 'x': x = c, runs north-south
    var pieces=[];
    if(axis==='x'){if(c>bb.x0&&c<bb.x1){pieces.push([[c,bb.y1],[c,RXT]]);pieces.push([[c,bb.y0],[c,-RXT]])}else pieces.push([[c,-RXT],[c,RXT]])}
    else{if(c>bb.y0&&c<bb.y1){pieces.push([[bb.x1,c],[RXT,c]]);pieces.push([[bb.x0,c],[-RXT,c]])}else pieces.push([[-RXT,c],[RXT,c]])}
    pieces.forEach(function(pc){
      // snap to a real exit near the start: bend from the exit to the grid line over 400 m
      var a=pc[0],b=pc[1],dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]),start=[a[0],a[1]],pre=null;
      if(inBox(a[0],a[1],1)){for(var i=0;i<exits.length;i++){var e=exits[i];if(e.used)continue;if(e.dx*dx+e.dy*dy<.94)continue;
          var off=axis==='x'?Math.abs(e.x-c):Math.abs(e.y-c);var ed=axis==='x'?Math.abs(e.y-a[1]):Math.abs(e.x-a[0]);
          if(off<140&&ed<6){e.used=true;pre=[[e.x,e.y],[e.x+dx*120,e.y+dy*120]];start=[a[0]+dx*480,a[1]+dy*480];break}}}
      // walk in 200 m steps and keep runs where the city is
      var L=Math.hypot(b[0]-start[0],b[1]-start[1]),st=200,run=null,first=true;
      for(var s=0;s<=L;s+=st){var x=start[0]+dx*s,y=start[1]+dy*s,u=urban(x+dx*st*.5,y+dy*st*.5);
        var keep=u>.07;
        if(keep){if(!run){run={p:[],k:[]};if(first&&pre){run.p.push(pre[0],pre[1]);run.k.push(1,1)}}run.p.push([x,y]);run.k.push(clamp(u*1.4,.25,1))}
        else if(run){if(run.p.length>1)ROADS.push({p:run.p,k:run.k,cls:cls});run=null}
        first=false}
      if(run&&run.p.length>1)ROADS.push({p:run.p,k:run.k,cls:cls})});
  }
  if(ON('valley')){
    for(var gk=-14;gk<=12;gk++){addGridLine('x',GX0+gk*MILE,1);addGridLine('x',GX0+(gk+.5)*MILE,2)}
    for(var gj=-12;gj<=13;gj++){addGridLine('y',GY0+gj*MILE,1);addGridLine('y',GY0+(gj+.5)*MILE,2)}
    // real exits that did not land on the grid: continue straight while the city lasts
    exits.forEach(function(e){if(e.used)return;var L=e.c==='primary'?6000:2200,p=[[e.x,e.y]],k=[1];
      for(var s=200;s<=L;s+=200){var x=e.x+e.dx*s,y=e.y+e.dy*s,u=urban(x,y);if(u<.05||inRing(x,y,AIRPORT))break;p.push([x,y]);k.push(clamp(u*1.4,.3,1))}
      if(p.length>1)ROADS.push({p:p,k:k,cls:e.c==='primary'?1:2})});
    // Las Vegas Blvd north to downtown and on toward Nellis, Main Street, Boulder Highway
    [[[1.85,4.107],[2.3,5],[2.7,6.1],[3.25,7],[4.3,8.8],[6.5,11.2],[9.5,13.6]],
     [[1.654,4.107],[1.66,5.2],[1.95,6.2],[2.05,7.4]],
     [[3.1,5.8],[4.6,4.6],[6.4,2.8],[8,.6],[9.7,-2.2],[11.4,-5],[13.4,-8.2]],
     [[-.03,-4.107],[-.04,-6],[-.12,-9],[-.2,-12.5],[-.25,-16]]].forEach(function(p){p=km(p);var k=p.map(function(q){return clamp(urban(q[0],q[1])*1.4+.3,.3,1)});ROADS.push({p:p,k:k,cls:1,blvd:1})});
    FREEWAYS.forEach(function(f){var run=null;function flush(){if(run&&run.p.length>1)ROADS.push(run);run=null}
      for(var i=1;i<f.p.length;i++){var A=f.p[i-1],B=f.p[i],L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.ceil(L/300));
        for(var k=(i===1?0:1);k<=n;k++){var x=A[0]+(B[0]-A[0])*k/n,y=A[1]+(B[1]-A[1])*k/n,u=urbanAny(x,y);
          if(u>.04||inBox(x,y,600)){if(!run)run={p:[],k:[],cls:0};run.p.push([x,y]);run.k.push(clamp(.35+u,.35,1))}else flush()}}flush()});
  }

  yield;
  /* ================================================================
     TERRAIN: valley floor (rect grid snapped to the box) + mountain patches, one mesh
     ================================================================ */
  var TERR_R=(window.VX&&VX.TERRAIN_R)||95000; // VDM: the region needs about 140000
  if(ON('valley')){(function(){
    var GR=opts.lite?1.22:1.14;function axis(e0,e1){var L=[e0,e1,e0+170,e1-170,(e0+e1)/2],s=150,p=e0;while(p>-TERR_R){s=Math.min(s*GR,3600);p-=s;L.push(Math.max(p,-TERR_R))}s=150;p=e1;while(p<TERR_R){s=Math.min(s*GR,3600);p+=s;L.push(Math.min(p,TERR_R))}
      L.sort(function(a,b){return a-b});return L.filter(function(v,i){return i===0||v-L[i-1]>1})}
    var xs=axis(bb.x0,bb.x1),ys=axis(bb.y0,bb.y1);
    var P=[],M=[],I=[],base=0;
    function vtx(x,y,h,m){P.push(x,h,-y);M.push(m)}
    // floor
    for(var j=0;j<ys.length;j++)for(var i=0;i<xs.length;i++){var x=xs[i],y=ys[j],h;
      if(inBox(x,y,.5)){var edge=(Math.abs(x-bb.x0)<.5||Math.abs(x-bb.x1)<.5||Math.abs(y-bb.y0)<.5||Math.abs(y-bb.y1)<.5);h=edge?-.3:-2.5}
      else h=-.3+floorH(x,y);
      vtx(x,y,h,0)}
    var nx=xs.length;
    for(var j2=0;j2<ys.length-1;j2++)for(var i2=0;i2<nx-1;i2++){var a=j2*nx+i2,b=a+1,c=a+nx,d=c+1;I.push(a,b,c,b,d,c)}
    var floorTris=I.length/3;
    // mountain patches: full height, sunk 14 m under the floor where the range fades out
    base=P.length/3;
    RANGES.forEach(function(Rg){
      var sp=Rg.sp*(opts.lite?2.5:1.3),x0=Rg.bx[0]+Math.max(Rg.wl,Rg.wr)*1.5,x1=Rg.bx[2]-Math.max(Rg.wl,Rg.wr)*1.5,y0=Rg.bx[1]+Math.max(Rg.wl,Rg.wr)*1.5,y1=Rg.bx[3]-Math.max(Rg.wl,Rg.wr)*1.5;
      var nX=Math.ceil((x1-x0)/sp)+1,nY=Math.ceil((y1-y0)/sp)+1,b0=P.length/3,vis=new Uint8Array(nX*nY);
      for(var jj=0;jj<nY;jj++)for(var ii=0;ii<nX;ii++){var x=x0+ii*sp,y=y0+jj*sp;
        rangeH(Rg,x,y,true,_ro);var h=_ro.h,core=_ro.core,fl=floorH(x,y);
        var sink=14*(1-sstep(0,.2,core));vis[jj*nX+ii]=h-sink>0?1:0;
        vtx(x,y,fl+h-sink-.3,sstep(4,90,h))}
      for(var jj2=0;jj2<nY-1;jj2++)for(var ii2=0;ii2<nX-1;ii2++){var k=jj2*nX+ii2;if(!(vis[k]|vis[k+1]|vis[k+nX]|vis[k+nX+1]))continue;
        var a2=b0+k,b2=a2+1,c2=a2+nX,d2=c2+1;I.push(a2,b2,c2,b2,d2,c2)}});
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(M,1));
    g.setIndex(new THREE.BufferAttribute(P.length/3>65535?new Uint32Array(I):new Uint16Array(I),1));g.computeVertexNormals();
    // compact: drop unused mountain vertices is not worth it (they cost memory only)
    stats.terrainTris=I.length/3;stats.floorTris=floorTris;
    var DEN=densityTexture();
    var m=new THREE.ShaderMaterial({fog:true,extensions:{derivatives:true},
      uniforms:FOGU({uDen:{value:DEN.tex},uDenBox:{value:DEN.box},uSB:{value:sbTexture()},uSBo:{value:new THREE.Vector3(SBO[0],SBO[1],SBN*QM)},uBox:{value:new THREE.Vector4(bb.x0,bb.y0,bb.x1,bb.y1)},
        uGlow:{value:.04},uDots:{value:1.1},uHazeD:{value:52000},uHK:{value:1},uHaze:{value:new THREE.Vector3(.035,.048,.105)},uHazeW:{value:new THREE.Vector3(.05,.05,.075)},uAmb:{value:AMBREF()},uZen:{value:new THREE.Vector3()},uHor:{value:new THREE.Vector3()},uWarm:{value:new THREE.Vector3()}}),
      vertexShader:['#include <fog_pars_vertex>','attribute float aM;varying vec3 vW;varying vec3 vN;varying float vM;',
        'void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vM=aM;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','uniform float uHK;uniform sampler2D uDen;uniform sampler2D uSB;uniform vec3 uSBo;uniform vec4 uDenBox;uniform vec4 uBox;uniform float uGlow;uniform float uDots;uniform float uHazeD;uniform vec3 uHaze;uniform vec3 uHazeW;uniform vec3 uAmb;',
        'varying vec3 vW;varying vec3 vN;varying float vM;',GL_FOG,GL_TM,GL_HASH,GL_WIDE,GL_SKY,
        'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1,1)),f.x),f.y);}',
        'float lsDots(vec2 p,float s,float r,float fw,float keep,float seed){vec2 c=floor(p/s);vec2 j=(vec2(lh(c+seed),lh(c+seed+7.1))-.5)*s*.5;vec2 f=(fract(p/s)-.5)*s-j;',
        ' float k=step(1.-keep,lh(c*1.31+seed+3.));float re=max(r,fw*.75);float v=k*exp(-dot(f,f)/(re*re)*2.)*(r*r)/(re*re);',
        ' float mean=keep*1.5708*r*r/(s*s);return mix(v,mean,smoothstep(.22,.42,fw/s));}',
        'void main(){vec2 p=vec2(vW.x,-vW.z);vec3 N=normalize(vN);',
        ' float dOut=max(max(uBox.x-p.x,p.x-uBox.z),max(uBox.y-p.y,p.y-uBox.w));float db=length(max(vec2(uBox.x-p.x,uBox.y-p.y),max(vec2(p.x-uBox.z,p.y-uBox.w),0.)));',
        ' vec4 den=texture2D(uDen,(p-uDenBox.xy)/(uDenBox.zw-uDenBox.xy));',
        ' vec4 denW=texture2D(uDen,(p-uDenBox.xy)/(uDenBox.zw-uDenBox.xy),4.);float lw=lsWide(p);',
        // floor: the scene's ground tone, warmed by the city's light
        ' vec3 base=vec3(.1,.095,.086)*uAmb*(.9+.1*vn(p/160.));',
        ' vec3 sod=vec3(1.,.58,.28);',
        ' float ramp=mix(.22,1.,smoothstep(0.,3000.,dOut));',
        ' vec2 sbuv=(p-uSBo.xy)/uSBo.z;float occ=texture2D(uSB,sbuv).r;float occS=texture2D(uSB,sbuv,2.).r;',
        ' float res=den.r*occ;',
        ' vec3 fl=base+sod*(den.r*mix(occ,occS,.5)*.55+den.g*.9)*uGlow*ramp*lw;',
        // house and yard lights: a jittered dot field, energy kept when a dot is under a pixel, and the
        // field fades to its average before the cells get small enough to alias (no shimmer)
        ' float fwp=length(fwidth(p));',
        ' fl+=lsDots(p,36.,1.9,fwp,res*.95,1.)*mix(vec3(1.,.72,.42),vec3(1.,.6,.3),lh(floor(p/36.)+4.))*uDots*ramp*lw;',
        ' fl+=lsDots(p+18.,61.,2.6,fwp,res*.55+den.g*.6,7.)*vec3(1.,.82,.6)*uDots*1.2*ramp*lw;',
        // rock: cool sky light from above, a trace of the afterglow on west faces, city bounce on low slopes facing the valley
        ' float fw=fwidth(p.x);float tex=mix(vn(p/90.)*.5+vn(p/23.)*.5,.5,smoothstep(8.,40.,fw));',
        ' float sky=.5+.5*N.y;float west=max(0.,dot(N,normalize(vec3(-1.,.25,.1))));float key=max(0.,dot(N,normalize(vec3(-.45,.8,.35))));',
        ' vec3 toC=normalize(vec3(800.-p.x,0.,-(1500.-p.y)));float faceC=max(0.,dot(normalize(vec3(N.x,0.,N.z)+1e-4),toC))*(1.-N.y*.6);',
        ' float crest=smoothstep(.15,.9,vM)*smoothstep(300.,1600.,vW.y);',
        ' vec3 rock=vec3(.018,.03,.06)*(.55+.5*tex)*(.4+.6*sky)+vec3(.05,.07,.13)*key*.18+vec3(.1,.06,.04)*west*.1;',
        ' rock+=vec3(.07,.045,.03)*faceC*.12*(.6+.4*tex);', // the valley's sodium glow on the faces that look at it
        ' rock+=vec3(.03,.034,.05)*crest*sky*.35;',
        ' float low=1.-smoothstep(20.,420.,vW.y);rock+=sod*denW.r*.05*low*max(0.,.6-N.y);',
        ' vec3 c=mix(fl,rock,vM);',
        // fog before tone mapping, as the scene's own ground does, so the two match at the join
        '#ifdef USE_FOG',' c=mix(c,fogColor,lsFog(fogDepth)*.6*(1.-.65*smoothstep(150.,1300.,vW.y)));','#endif',
        ' c=lsTM(c);',
        // valley haze (after tone mapping): grows with distance and away from the box, warmer over the lit city
        ' float cd=length(vW-cameraPosition)/uHK;',
        ' float hz=(1.-exp(-cd*cd/(uHazeD*uHazeD)))*smoothstep(1500.,9000.,db)*(1.-.88*smoothstep(100.,1100.,vW.y));',
        ' vec3 hzc=mix(uHaze,uHazeW,clamp(denW.r*1.4,0.,1.)*(1.-vM*.7));',
        ' float hy=1.-.9*smoothstep(80.,900.,vW.y);float fz=smoothstep(15000.,46000.,cd);hzc=mix(hzc,lsSky(vec3(vW.x-cameraPosition.x,0.,vW.z-cameraPosition.z)),fz);hz=max(hz,fz*mix(.94*hy,1.,smoothstep(55000.,85000.,cd)));',' c=mix(c,hzc,hz);',
        ' gl_FragColor=vec4(c,1.);}'].join('\n')});
    m.uniforms.uWD=U.uWD;m.uniforms.uBx=U.uBx;m.uniforms.uHK=U.uHK;var mesh=noPick(new THREE.Mesh(g,m));mesh.renderOrder=-30;mesh.frustumCulled=false;mesh.name='terrain';mesh.onBeforeRender=function(){var K=window.VX&&VX.sky,u=m.uniforms;if(K){u.uZen.value.set(K.zenith.r,K.zenith.g,K.zenith.b);u.uHor.value.set(K.horizon.r,K.horizon.g,K.horizon.b);u.uWarm.value.set(K.warm.r,K.warm.g,K.warm.b)}};group.add(mesh);
  })();}

  function sbTexture(){var t=new THREE.DataTexture(SB,SBN,SBN,THREE.RGBAFormat,THREE.UnsignedByteType);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
  /* density texture for the ground glow: r = residential, g = commercial */
  function densityTexture(){
    var N=256,S=48000,a=new Uint8Array(N*N*4);
    for(var j=0;j<N;j++)for(var i=0;i<N;i++){var x=-S+(i+.5)/N*2*S,y=-S+(j+.5)/N*2*S,u=urbanAny(x,y),c=0;
      if(u>0){var gx=gridOff(x,GX0),gy=gridOff(y,GY0),mx=Math.abs(((x-GX0)/MILE)-Math.round((x-GX0)/MILE))*MILE,my=Math.abs(((y-GY0)/MILE)-Math.round((y-GY0)/MILE))*MILE;
        c=u*(Math.exp(-(mx*mx+my*my)/(260*260))*.9+Math.exp(-Math.min(gx,gy)/120)*.25)}
      var o=(j*N+i)*4;a[o]=Math.round(clamp(u,0,1)*255);a[o+1]=Math.round(clamp(c,0,1)*255);a[o+2]=0;a[o+3]=255}
    // downtown and the off-Strip casinos brighten the glow
    function blob(x,y,r,v){var ci=Math.round((x+S)/(2*S)*N),cj=Math.round((y+S)/(2*S)*N),rr=Math.ceil(r/(2*S)*N)+1;
      for(var j=cj-rr;j<=cj+rr;j++)for(var i=ci-rr;i<=ci+rr;i++){if(i<0||j<0||i>=N||j>=N)continue;var x2=-S+(i+.5)/N*2*S,y2=-S+(j+.5)/N*2*S,d=Math.hypot(x2-x,y2-y)/r;if(d>1)continue;var o=(j*N+i)*4;a[o+1]=Math.min(255,a[o+1]+Math.round(v*255*(1-d*d)))}}
    blob(2550,6200,900,.9);CASINOS.forEach(function(c){blob(c.x,c.y,420,.5)});
    var tex=new THREE.DataTexture(a,N,N,THREE.RGBAFormat,THREE.UnsignedByteType);
    tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
    return {tex:tex,box:new THREE.Vector4(-S,-S,S,S)}}

  yield;
  /* ================================================================
     POINT LIGHTS (one Points draw): streetlights, houses, commercial, freeways + cars,
     downtown, foothills, airport, palm uplights, aircraft lights
     ================================================================ */
  var PP=[],PC=[],PS=[],PT=[],PM=[];
  function pt(x,y,z,col,size,ty,a,b,c,m0,m1,m2,m3){PP.push(x,z,-y);PC.push(col[0],col[1],col[2]);PS.push(size);PT.push(ty||0,a||0,b||0,c||0);PM.push(m0||0,m1||0,m2||0,m3||0)}
  function cmul(c,k){return [c[0]*k,c[1]*k,c[2]*k]}
  var SOD=[1,.56,.24],LED=[1,.86,.7],WARMW=[1,.74,.45],COOL=[.78,.86,1],RED=[1,.07,.04],GRN=[.15,1,.35],BLU=[.2,.42,1],WHT=[1,.97,.92],AMB=[1,.7,.2];
  function lightsAlong(p,sp,off,col,size,keepFn,jit){ // both kerbs when off > 0
    var acc=R()*sp;for(var i=1;i<p.length;i++){var ax=p[i-1][0],ay=p[i-1][1],dx=p[i][0]-ax,dy=p[i][1]-ay,l=Math.hypot(dx,dy);if(l<1)continue;var nx=-dy/l,ny=dx/l;
      for(var s=acc;s<l;s+=sp){var x=ax+dx*s/l,y=ay+dy*s/l;if(inBox(x,y,8))continue;if(keepFn&&!keepFn(x,y))continue;
        for(var sd=-1;sd<=1;sd+=2){if(!off&&sd>0)break;var px=x+nx*off*sd+(R()-.5)*(jit||0),py=y+ny*off*sd+(R()-.5)*(jit||0);var cc=typeof col==='function'?col():col;pt(px,py,floorH(px,py)+9,cc,size)}}
      acc=(acc-l)%sp;if(acc<0)acc+=sp}}
  if(ON('valley')){
    // streetlights on the arterials (mix of old sodium and newer LED)
    ROADS.forEach(function(rd){var cls=rd.cls;var sp=cls===0?42:cls===1?48:60,off=cls===0?22:cls===1?16:9;
      var col=function(){var r=R();return r<.62?SOD:r<.9?cmul(LED,.9):WARMW};
      lightsAlong(rd.p,sp,cls===2?(R()<.5?off:0):off,col,cls===0?4.2:3.4,function(x,y){return R()<.35+.65*urban(x,y)||cls===0},2)});
    // houses and local streets: lattice of short streets inside each half-mile block, alternating direction
    (function(){var S=30000,step=190,along=64;
      for(var bj=Math.floor((-S-GY0)/HALF);bj<=Math.ceil((S-GY0)/HALF);bj++)for(var bi=Math.floor((-S-GX0)/HALF);bi<=Math.ceil((S-GX0)/HALF);bi++){
        var bx0=GX0+bi*HALF,by0=GY0+bj*HALF,cx=bx0+HALF/2,cy=by0+HALF/2;
        if(inBox(cx,cy,-HALF*.6))continue;
        var u0=urban(cx,cy);if(u0<.04&&urban(bx0+60,by0+60)<.04&&urban(bx0+HALF-60,by0+HALF-60)<.04)continue;
        var hb=h01(bi*3+7,bj*5+1),ori=hb<.5,curvy=hb>.78,kind=h01(bi,bj+99); // kind: residential / apartments / industrial
        for(var a=step/2+15;a<HALF-20;a+=step){for(var s=25;s<HALF-20;s+=along){
          var x,y;if(curvy){var ang=(a/HALF)*PI*1.2+hb*9;x=bx0+s+Math.sin(ang+s/180)*30;y=by0+a+Math.cos(s/150+hb*5)*35}else if(ori){x=bx0+a;y=by0+s}else{x=bx0+s;y=by0+a}
          x+=(R()-.5)*14;y+=(R()-.5)*14;
          if(inBox(x,y,10))continue;
          var u=urban(x,y)*(1-sstep(15000,27000,Math.hypot(x-800,y-1500)+fbm(x/3000,y/3000,2)*5000));if(R()>u*1.02)continue;
          var r=R(),col=r<.4?cmul(WARMW,.9):r<.7?cmul(SOD,.9):r<.9?[1,.85,.62]:cmul(COOL,.75);
          pt(x,y,floorH(x,y)+7,col,3,0,0,0,0,1)}}}
    })();
    // commercial corners at mile intersections: lot poles, signs (some coloured), brighter
    (function(){for(var gk=-14;gk<=12;gk++)for(var gj=-12;gj<=13;gj++){var cx=GX0+gk*MILE,cy=GY0+gj*MILE;if(inBox(cx,cy,300))continue;var u=urban(cx,cy);if(u<.3)continue;
      var corners=[[1,1],[-1,1],[1,-1],[-1,-1]];corners.forEach(function(q){if(R()>u*.95)return;var lx=cx+q[0]*(60+R()*40),ly=cy+q[1]*(60+R()*40),W=120+R()*130,D=100+R()*120;
        var nl=Math.round(W*D/2600*(.4+R()*.6));for(var a=0;a<nl;a++){var x=lx+q[0]*R()*W,y=ly+q[1]*R()*D;if(inBox(x,y,8))continue;pt(x,y,floorH(x,y)+10,R()<.6?LED:WARMW,3.2)}
        for(var k=0;k<4;k++){var x2=lx+q[0]*R()*W*.4,y2=ly+q[1]*R()*D*.4;if(inBox(x2,y2,8))continue;var rr=R();var sc=rr<.25?RED:rr<.4?[1,.25,.6]:rr<.55?BLU:rr<.65?GRN:rr<.85?AMB:WHT;pt(x2,y2,floorH(x2,y2)+7,cmul(sc,1.2),4.5)}
        POOLS.push([lx+q[0]*W/2,ly+q[1]*D/2,Math.max(W,D)*.6,.018,.013,.008])})}})();
    // freeway high-masts and traffic (cars move in the shader: type 3)
    FREEWAYS.forEach(function(f){var p=f.p;
      lightsAlong(p,70,24,function(){return R()<.7?SOD:LED},4.6,function(x,y){return urbanAny(x,y)>.06||R()<.08},0);
      for(var i=1;i<p.length;i++){var ax=p[i-1][0],ay=p[i-1][1],dx=p[i][0]-ax,dy=p[i][1]-ay,l=Math.hypot(dx,dy);if(l<10)continue;dx/=l;dy/=l;var nx=-dy,ny=dx;
        var ua=Math.max(urbanAny(ax,ay),urbanAny(ax+dx*l,ay+dy*l));var n=Math.round(l/55*(ua>.05?.6+urban(ax,ay):.04));for(var k=0;k<n;k++){var dir=R()<.5?1:-1,lane=(1+Math.floor(R()*3))*3.6;var sx=dir>0?ax:ax+dx*l,sy=dir>0?ay:ay+dy*l;
          var ox=nx*lane*(dir>0?-1:1),oy=ny*lane*(dir>0?-1:1);if(inBox(sx+ox,sy+oy,30)&&inBox(sx+dx*l*dir+ox,sy+dy*l*dir+oy,30))continue;
          var head=(dx*dir*.55+dy*dir)<0;pt(sx+ox,sy+oy,floorH(sx,sy)+1.2,head?cmul(WHT,1.1):cmul(RED,1.2),2.6,3,R(),0,0,dx*dir,-dy*dir,(22+R()*10),l)}}});
    // downtown: dense bright core, Fremont canopy, towers (below)
    for(var k2=0;k2<1400;k2++){var u2=(R()-.5)*1700,v2=(R()-.5)*900,d2=Math.hypot(u2/850,v2/450);if(d2>1&&R()>.3)continue;var w2=dt2w(u2,v2);var rr2=R();
      pt(w2[0],w2[1],floorH(w2[0],w2[1])+6+R()*8,rr2<.5?LED:rr2<.8?WARMW:rr2<.88?RED:rr2<.94?[1,.3,.7]:BLU,3.4)}
    // off-Strip casinos: lot lights and signs
    CASINOS.forEach(function(c){for(var k=0;k<70;k++){var x=c.x+(R()-.5)*420,y=c.y+(R()-.5)*360;pt(x,y,floorH(x,y)+9,R()<.7?LED:WARMW,3.4)}
      for(var k3=0;k3<6;k3++){var x3=c.x+(R()-.5)*120,y3=c.y-60+(R()-.5)*30;pt(x3,y3,floorH(x3,y3)+12,cmul(srgbArr(c.c),1.6),6)}
      POOLS.push([c.x,c.y,330,.03,.022,.015])});
    // foothill lights climbing the lower slopes near the city, and red beacons on the peaks' antennae
    [[1,140],[5,90],[8,110],[7,60],[9,70]].forEach(function(q){var Rg=RANGES[q[0]];for(var k=0;k<q[1];k++){var t=R()*Rg.len,si=1;
        // point on spine at t
        var i=1;while(i<Rg.cum.length-1&&Rg.cum[i]<t)i++;var f=(t-Rg.cum[i-1])/(Rg.cum[i]-Rg.cum[i-1]),sx=lerp(Rg.s[i-1][0],Rg.s[i][0],f),sy=lerp(Rg.s[i-1][1],Rg.s[i][1],f);
        var dx=Rg.s[i][0]-Rg.s[i-1][0],dy=Rg.s[i][1]-Rg.s[i-1][1],l=Math.hypot(dx,dy);
        // the side that faces the valley centre
        var nx=-dy/l,ny=dx/l;if(nx*(800-sx)+ny*(1500-sy)<0){nx=-nx;ny=-ny}
        var w=(nx*(-dy)+ny*dx)>0?Rg.wl:Rg.wr;var r=.62+R()*.36;var x=sx+nx*w*r+(R()-.5)*600,y=sy+ny*w*r+(R()-.5)*600;
        var h=groundY(x,y);if(h-floorH(x,y)>260)continue;pt(x,y,h+6,R()<.6?cmul(WARMW,.9):SOD,2.8)}});
    [[12750,6900],[12900,7050],[8600,-18100],[8700,-18150],[-21400,0]].forEach(function(q){var h=groundY(q[0],q[1]);pt(q[0],q[1],h+40,cmul(RED,1.6),7,1,R(),2.2,.15)});
  }
  function srgbArr(hex){var c=srgb(hex);return [c.r,c.g,c.b]}

  yield;
  /* ================================================================
     INSIDE THE BOX: data indexes for placing trees
     ================================================================ */
  var BG=80,bIdx={},rIdx={};
  function cellKey(i,j){return i+','+j}
  (data.buildings||[]).forEach(function(b,bi){if(!b||!b.p||b.p.length<3)return;var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;b.p.forEach(function(p){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])});
    var e={p:b.p,x0:x0,y0:y0,x1:x1,y1:y1,h:+b.h||8,kind:b.kind,place:b.place};
    for(var j=Math.floor(y0/BG);j<=Math.floor(y1/BG);j++)for(var i=Math.floor(x0/BG);i<=Math.floor(x1/BG);i++){var k=cellKey(i,j);(bIdx[k]||(bIdx[k]=[])).push(e)}});
  function inBuilding(x,y,m){m=m||0;var a=bIdx[cellKey(Math.floor(x/BG),Math.floor(y/BG))];if(!a)return null;for(var i=0;i<a.length;i++){var e=a[i];if(x<e.x0-m||x>e.x1+m||y<e.y0-m||y>e.y1+m)continue;if(inRing(x,y,e.p))return e;if(m>0&&polyDist(x,y,e.p)<m)return e}return null}
  var ROADW={motorway:24,ramp:9,primary:20,secondary:14,minor:9,service:5};
  (data.roads||[]).forEach(function(r){if(!r||!r.p||r.p.length<2)return;var hw=(+r.w||ROADW[r.c]||8)/2;
    for(var i=1;i<r.p.length;i++){var a=r.p[i-1],b=r.p[i],x0=Math.min(a[0],b[0])-hw,x1=Math.max(a[0],b[0])+hw,y0=Math.min(a[1],b[1])-hw,y1=Math.max(a[1],b[1])+hw;var s={a:a,b:b,hw:hw,lv:r.level||0};
      for(var j=Math.floor(y0/BG);j<=Math.floor(y1/BG);j++)for(var ii=Math.floor(x0/BG);ii<=Math.floor(x1/BG);ii++){var k=cellKey(ii,j);(rIdx[k]||(rIdx[k]=[])).push(s)}}});
  (data.paved||[]).forEach(function(e){if(!e||!e.p||(e.kind!=='runway'&&e.kind!=='taxiway'))return;var hw=(+e.w||30)/2+8;
    for(var i=1;i<e.p.length;i++){var a=e.p[i-1],b=e.p[i],x0=Math.min(a[0],b[0])-hw,x1=Math.max(a[0],b[0])+hw,y0=Math.min(a[1],b[1])-hw,y1=Math.max(a[1],b[1])+hw;var s={a:a,b:b,hw:hw,lv:0};
      for(var j=Math.floor(y0/BG);j<=Math.floor(y1/BG);j++)for(var ii=Math.floor(x0/BG);ii<=Math.floor(x1/BG);ii++){var k=cellKey(ii,j);(rIdx[k]||(rIdx[k]=[])).push(s)}}});
  function onRoad(x,y,m){var a=rIdx[cellKey(Math.floor(x/BG),Math.floor(y/BG))];if(!a)return false;for(var i=0;i<a.length;i++){var s=a[i];var d=segDist2(x,y,s.a[0],s.a[1],s.b[0],s.b[1]);var r=s.hw+(m||0);if(d<r*r)return true}return false}
  var waters=(data.water||[]).filter(function(w){return w&&w.p&&w.p.length>2}).map(function(w){var a=Math.abs(ringArea(w.p));var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;w.p.forEach(function(p){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])});
    return {p:w.p,area:a,pool:a<4000||/pool|river/i.test(w.name||''),x0:x0,y0:y0,x1:x1,y1:y1,name:w.name||''}});
  function inWater(x,y,m){m=m||0;for(var i=0;i<waters.length;i++){var w=waters[i];if(x<w.x0-m||x>w.x1+m||y<w.y0-m||y>w.y1+m)continue;if(inRing(x,y,w.p))return true;if(m&&polyDist(x,y,w.p)<m)return true}return false}
  // tree spacing hash
  var TG=6,tIdx={};
  function treeFree(x,y,r){var i0=Math.floor((x-r)/TG),i1=Math.floor((x+r)/TG),j0=Math.floor((y-r)/TG),j1=Math.floor((y+r)/TG);for(var j=j0;j<=j1;j++)for(var i=i0;i<=i1;i++){var a=tIdx[cellKey(i,j)];if(!a)continue;for(var k=0;k<a.length;k++){if(Math.hypot(a[k][0]-x,a[k][1]-y)<r)return false}}return true}
  function treeMark(x,y){var k=cellKey(Math.floor(x/TG),Math.floor(y/TG));(tIdx[k]||(tIdx[k]=[])).push([x,y])}

  yield;
  /* ---------------- vegetation: every palm and tree in the box ----------------
     VEG item: [x, y, kind, h (top, m), r (crown radius, m), lit (0-1 base uplight), seed, cy (crown centre height)]
     kind 0 Mexican fan palm, 1 date palm, 2 broad canopy tree, 3 pine */
  var VEG=[];
  var LITE=!!opts.lite,DF=LITE?.42:1,VCAP=LITE?6500:15000;
  var pIdx={};
  (data.paved||[]).forEach(function(e){if(!e||!e.p||e.p.length<3||e.kind!=='parking')return;var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;e.p.forEach(function(q){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])});
    var o={p:e.p,x0:x0,y0:y0,x1:x1,y1:y1};for(var j=Math.floor(y0/BG);j<=Math.floor(y1/BG);j++)for(var i=Math.floor(x0/BG);i<=Math.floor(x1/BG);i++){var k=cellKey(i,j);(pIdx[k]||(pIdx[k]=[])).push(o)}});
  function inParking(x,y){var a=pIdx[cellKey(Math.floor(x/BG),Math.floor(y/BG))];if(!a)return false;for(var i=0;i<a.length;i++){var e=a[i];if(x<e.x0||x>e.x1||y<e.y0||y>e.y1)continue;if(inRing(x,y,e.p))return true}return false}
  function vegOK(x,y,clear,minD,roadM,lotOK){if(VEG.length>=VCAP)return false;if(!inBox(x,y,-3))return false;if(onRoad(x,y,roadM))return false;if(inBuilding(x,y,clear))return false;
    if(inWater(x,y,clear*.6+.8))return false;if(!lotOK&&inParking(x,y))return false;return treeFree(x,y,minD)}
  function addVeg(x,y,kind,h,r,lit){treeMark(x,y);var cy=kind===0?h-.5:kind===1?h-.4:kind===2?h-r*.72:h*.58;VEG.push([x,y,kind,h,r,lit,R(),cy]);return true}
  function vFan(x,y,lit,minD,roadM,hm){if(!vegOK(x,y,2.2,minD||6,roadM==null?1.2:roadM))return false;var h=(14+R()*9)*(hm||1);return addVeg(x,y,0,h,2.1+R()*.6,lit)}
  function vDate(x,y,lit,minD,roadM){if(!vegOK(x,y,3,minD||7,roadM==null?1.6:roadM))return false;return addVeg(x,y,1,7+R()*4.5,3.4+R()*1.2,lit)}
  function vTree(x,y,r,lit,minD,roadM,pine,lotOK){if(!vegOK(x,y,r*.75,minD||r*1.7,roadM==null?r*.5:roadM,lotOK))return false;
    return pine?addVeg(x,y,3,r*3.4+3+R()*3,r,lit):addVeg(x,y,2,r*1.35+2.6+R()*2,r,lit)}
  function edges(p,closed,fn){var n=p.length;for(var i=0;i<(closed?n:n-1);i++){var a=p[i],b=p[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<1)continue;fn(a,dx/l,dy/l,l)}}
  var resortIds={};(data.places||[]).forEach(function(p){if(p&&p.kind==='resort')resortIds[p.id]=p});
  if(ON('palms')){(function(){
    var places=(data.places||[]).filter(function(p){return p&&p.kind==='resort'&&p.side!=='off'});
    function nearResort(x,y){for(var i=0;i<places.length;i++){if(Math.hypot(places[i].x-x,places[i].y-y)<420)return true}return false}
    var blvd=(data.roads||[]).filter(function(r){return r&&r.p&&r.p.length>1&&/las vegas (boulevard|blvd)/i.test(r.name||'')&&!(r.level>0)});
    // junctions on the Blvd: the ends of every crossing street near it (the cross streets often stop at the kerb)
    var JN=[];(data.roads||[]).forEach(function(r){if(!r||!r.p||r.p.length<2||r.level>0||/las vegas (boulevard|blvd)/i.test(r.name||'')||r.c==='service')return;
      [r.p[0],r.p[r.p.length-1]].forEach(function(q){for(var i=0;i<blvd.length;i++)if(lineDist(q[0],q[1],blvd[i].p)<45){JN.push(q);return}})});
    function nearJn(x,y){for(var i=0;i<JN.length;i++){var dx=JN[i][0]-x,dy=JN[i][1]-y;if(dx*dx+dy*dy<26*26)return true}return false}
    // 1. Las Vegas Blvd: palms on each outer sidewalk and in the median, up-lit in front of the resorts
    blvd.forEach(function(r){var w=+r.w||14,p=r.p,acc=R()*8;
      for(var i=1;i<p.length;i++){var ax=p[i-1][0],ay=p[i-1][1],dx=p[i][0]-ax,dy=p[i][1]-ay,l=Math.hypot(dx,dy);if(l<1)continue;var tx=dx/l,ty=dy/l,rx=ty,ry=-tx;
        for(var s=acc;s<l;){var x=ax+tx*s,y=ay+ty*s,res=nearResort(x,y),sp=res?11:15;if(nearJn(x,y)){s+=6;continue}
          if(res||R()<.7*DF+.1){var o=w/2+3.2+R()*1.2;vFan(x+rx*o,y+ry*o,res?1:.45,6.5,1.2,res?1.05:.95)}
          var t1=0;for(var t=w/2+.5;t<w/2+8;t+=.5){if(!onRoad(x-rx*t,y-ry*t,0)){t1=t;break}}
          if(t1){var t2=t1;while(t2<t1+20&&!onRoad(x-rx*t2,y-ry*t2,0))t2+=.5;if(t2-t1>2.4&&t2-t1<19.5){var mid=(t1+t2)/2;var mx=x-rx*mid,my=y-ry*mid;if(!onRoad(mx+tx*7,my+ty*7,.5)&&!onRoad(mx-tx*7,my-ty*7,.5)&&vegOK(mx,my,2,8.5,-.6,true))addVeg(mx,my,0,15+R()*6,2.2+R()*.5,.95)}}
          s+=sp+(R()-.5)*3}
        acc=Math.max(0,s-l)}});
    stats.palmsBlvd=VEG.length;
    // 2. pools at ground level: palms round the deck, a step back from the water
    waters.forEach(function(w){if(!w.pool)return;var c=[0,0];w.p.forEach(function(q){c[0]+=q[0];c[1]+=q[1]});c[0]/=w.p.length;c[1]/=w.p.length;
      var bld=inBuilding(c[0],c[1],0);if(bld&&bld.h>4)return;
      var ccw=ringArea(w.p)>0,acc=R()*5;
      edges(w.p,true,function(a,tx,ty,l){var nx=ccw?ty:-ty,ny=ccw?-tx:tx;for(var s=acc;s<l;s+=11+R()*6){var o=3.5+R()*4,x=a[0]+tx*s+nx*o,y=a[1]+ty*s+ny*o;if(R()<.5)vDate(x,y,.85,6.5,.8);else vFan(x,y,.85,6,.8,.8)}acc=0})});
    // 3. resort setbacks and porte-cocheres: palms and specimen trees round the podium at ground level
    (data.buildings||[]).forEach(function(b){if(!b||!b.p||b.p.length<3||!resortIds[b.place])return;var ccw=ringArea(b.p)>0;
      edges(b.p,true,function(a,tx,ty,l){if(l<10)return;var nx=ccw?ty:-ty,ny=ccw?-tx:tx;for(var s=4+R()*6;s<l-3;s+=14+R()*6){if(R()>.6*DF+.05)continue;var o=6+R()*6,x=a[0]+tx*s+nx*o,y=a[1]+ty*s+ny*o,k=R();
        if(k<.45)vDate(x,y,.9,7,1.5);else if(k<.75)vFan(x,y,.8,6,1.5,.9);else vTree(x,y,2.6+R()*1.6,.6,7,1.5)}})});
    stats.palms=VEG.length;
  })();}
  if(ON('trees')){yield* (function*(){
    // 6. golf: winding tree lines between the fairways (contours of a smooth field), a dense perimeter, the odd palm
    var plant=function(g){if(!g||!g.p||g.p.length<3)return;var a=Math.abs(ringArea(g.p));var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;g.p.forEach(function(p){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])});
      if(g.kind==='golf'){var st=LITE?6.5:4.5;
        for(var y=y0;y<y1;y+=st)for(var x=x0;x<x1;x+=st){var px=x+(R()-.5)*st,py=y+(R()-.5)*st;var n=fbm(px/210+3.1,py/210-1.7,3)*3.2;var f=Math.abs(n-Math.round(n));
          var clump=fbm(px/60,py/60,2);if(f>.15+.07*clump)continue;if(!inRing(px,py,g.p))continue;var k=R();
          if(k<.42)vTree(px,py,2.4+R()*1.4,0,5,1,true);else if(k<.96)vTree(px,py,3+R()*2.2,0,5.5,1);else vFan(px,py,0,7,1)}
        // the cart path runs between the tree lines: low bollard lights, and a few floodlit greens
        var PL=[];for(var y2=y0;y2<y1;y2+=9)for(var x2=x0;x2<x1;x2+=9){var n2=fbm(x2/210+3.1,y2/210-1.7,3)*3.2;var f2=Math.abs(n2-Math.round(n2)-.5);if(f2>.02||!inRing(x2,y2,g.p)||inWater(x2,y2,4))continue;
          var ok=true;for(var q=0;q<PL.length;q++)if(Math.abs(PL[q][0]-x2)<34&&Math.abs(PL[q][1]-y2)<34){ok=false;break}if(!ok)continue;PL.push([x2,y2]);pt(x2,y2,.9,[1,.8,.55],1.5);if(R()<.18)POOLS.push([x2,y2,9,.03,.024,.016])}
        for(var gk=0;gk<Math.round(a/60000);gk++){var gx=x0+R()*(x1-x0),gy=y0+R()*(y1-y0);if(!inRing(gx,gy,g.p)||inWater(gx,gy,10))continue;pt(gx,gy,7,[1,.92,.8],3);POOLS.push([gx,gy,26,.03,.03,.026])}
        stats.cartLights=PL.length;
        edges(g.p,true,function(A,tx,ty,l){for(var s=0;s<l;s+=8)if(R()<.85*DF)vTree(A[0]+tx*s,A[1]+ty*s,2.6+R()*1.8,0,6,1,R()<.35)})}
      else{var n3=Math.min(320,Math.round(a/(g.kind==='park'?160:300)*DF));for(var k2=0;k2<n3*2;k2++){var x3=x0+R()*(x1-x0),y3=y0+R()*(y1-y0);if(!inRing(x3,y3,g.p))continue;if(R()<.15)vFan(x3,y3,.3,6,1);else vTree(x3,y3,2.4+R()*2.4,.35,6.5,1,R()<.12)}
        edges(g.p,true,function(A,tx,ty,l){for(var s=0;s<l;s+=12)if(R()<.5*DF)vTree(A[0]+tx*s,A[1]+ty*s,2.2+R()*1.5,.3,6.5,1)})}};
    for(var gi2=0,GL=data.green||[];gi2<GL.length;gi2++){plant(GL[gi2]);yield}
    // 7. lake banks
    // the Bellagio lake: a close row of broad trees, lit from below, between the balustrade and the walks (photos: trees line the
    // drive and the Boulevard side, each warm in its uplight); the rule below finds no room there, 7 m out is road or building
    waters.forEach(function(w){if(w.pool||!/bellagio/i.test(w.name))return;var ccw=ringArea(w.p)>0;edges(w.p,true,function(A,tx,ty,l){var nx=ccw?ty:-ty,ny=ccw?-tx:tx;
      for(var s=R()*5;s<l;s+=8.5+R()*3){var o=3.6+R()*2.2,x=A[0]+tx*s+nx*o,y=A[1]+ty*s+ny*o;stats.lakeTry=(stats.lakeTry||0)+1;if(R()<.12?vFan(x,y,.85,6.5,.6):vTree(x,y,2.3+R()*1.1,.9,6.5,.6))stats.lakeTrees=(stats.lakeTrees||0)+1}})});
    waters.forEach(function(w){if(w.pool||w.area<4000)return;var ccw=ringArea(w.p)>0;edges(w.p,true,function(A,tx,ty,l){var nx=ccw?ty:-ty,ny=ccw?-tx:tx;
      for(var s=R()*10;s<l;s+=12){var o=7+R()*5;if(R()<.3)vFan(A[0]+tx*s+nx*o,A[1]+ty*s+ny*o,.6,7,1);else vTree(A[0]+tx*s+nx*o,A[1]+ty*s+ny*o,2.6+R()*1.5,.6,8,1)}})});
    yield;
    // 4. arterials: street trees and palms both sides (the Blvd is done above)
    (data.roads||[]).forEach(function(r){if(!r||!r.p||r.p.length<2||r.level>0)return;if(/las vegas (boulevard|blvd)/i.test(r.name||''))return;
      var c=r.c,pr=c==='primary'?.55:c==='secondary'?.5:c==='minor'?.28:0;if(!pr)return;var w=+r.w||ROADW[c]||9,sp=c==='minor'?24:19,palm=h01(r.p[0][0]|0,r.p[0][1]|0)<.4;
      edges(r.p,false,function(a,tx,ty,l){var nx=ty,ny=-tx;for(var s=R()*sp;s<l;s+=sp+(R()-.5)*5){for(var sd=-1;sd<=1;sd+=2){if(R()>pr*DF)continue;var o=w/2+3+R()*2,x=a[0]+tx*s+nx*o*sd,y=a[1]+ty*s+ny*o*sd;
        if(palm&&R()<.8)vFan(x,y,.3,7,1);else vTree(x,y,2.4+R()*1.6,.3,7,1)}}})});
    yield;
    // 5. car parks: trees in the perimeter planters and at the ends of the parking rows
    (data.paved||[]).forEach(function(e){if(!e||!e.p||e.p.length<3||e.kind!=='parking')return;var ccw=ringArea(e.p)>0;
      edges(e.p,true,function(a,tx,ty,l){var nx=ccw?-ty:ty,ny=ccw?tx:-tx;for(var s=R()*10;s<l;s+=17+R()*6){if(R()>.75*DF)continue;var x=a[0]+tx*s+nx*2.6,y=a[1]+ty*s+ny*2.6;if(!inRing(x,y,e.p))continue;
        if(R()<.25)vFan(x,y,.35,6,.6,.75);else vTree(x,y,2.2+R()*1.3,.35,6,.6,false,true)}})});
    yield;
    // 8. yards round the low context buildings (apartments, houses, small commercial)
    (data.buildings||[]).forEach(function(b){if(!b||!b.p||b.p.length<3||resortIds[b.place])return;var h=+b.h||8;if(h>24)return;var ar=Math.abs(ringArea(b.p));if(ar>6000||R()>.55*DF)return;
      var ccw=ringArea(b.p)>0,n=ar>1500?3:ar>400?2:1;for(var k=0;k<n;k++){var i=Math.floor(R()*b.p.length),A=b.p[i],B=b.p[(i+1)%b.p.length],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);if(l<3)continue;
        var tx=dx/l,ty=dy/l,nx=ccw?ty:-ty,ny=ccw?-tx:tx,s=R()*l,o=3.5+R()*4,x=A[0]+tx*s+nx*o,y=A[1]+ty*s+ny*o;if(R()<.25)vFan(x,y,.15,6,1,.8);else vTree(x,y,2.2+R()*1.8,.15,6,1,R()<.08)}});
    stats.veg=VEG.length})();}

  yield;
  /* ================================================================
     AIRPORT (Harry Reid): runways from the data finished outside the box, taxiways, lights, aircraft.
     The two east-west runways south of the box are not in this data: our map's ground draws them (modules/ground.worker.js)
     ================================================================ */
  var RWYS=[],APRON_OUT=[],GATES=[],AIRF=[],AIR_RIB=[];
  if(ON('airport')){(function(){
    // chain the runway pieces in the data
    var pcs=(data.paved||[]).filter(function(e){return e&&e.kind==='runway'&&e.p&&e.p.length>1}).map(function(e){return {p:e.p.slice(),w:+e.w||45}});
    var chains=[];pcs.forEach(function(pc){var a=pc.p[0],b=pc.p[pc.p.length-1],hit=null;
      for(var i=0;i<chains.length;i++){var c=chains[i],ca=c.p[0],cb=c.p[c.p.length-1];
        if(Math.hypot(cb[0]-a[0],cb[1]-a[1])<6){c.p=c.p.concat(pc.p.slice(1));hit=c;break}if(Math.hypot(cb[0]-b[0],cb[1]-b[1])<6){c.p=c.p.concat(pc.p.slice().reverse().slice(1));hit=c;break}
        if(Math.hypot(ca[0]-b[0],ca[1]-b[1])<6){c.p=pc.p.slice(0,-1).concat(c.p);hit=c;break}if(Math.hypot(ca[0]-a[0],ca[1]-a[1])<6){c.p=pc.p.slice().reverse().slice(0,-1).concat(c.p);hit=c;break}}
      if(!hit)chains.push({p:pc.p.slice(),w:pc.w})});
    chains.forEach(function(c){var a=c.p[0],b=c.p[c.p.length-1];RWYS.push({a:[a[0],a[1]],b:[b[0],b[1]],w:c.w})});
    // extend runways that leave the box to their real lengths (1L/19R 2739 m, 1R/19L 2978 m)
    var edgeR=RWYS.filter(function(r){return !inBox(r.a[0],r.a[1],-3)||!inBox(r.b[0],r.b[1],-3)});
    edgeR.sort(function(p,q){return Math.min(p.a[0],p.b[0])-Math.min(q.a[0],q.b[0])});
    edgeR.forEach(function(r,i){var real=i===edgeR.length-1?2978:2739;var L=Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1]);var ext=Math.max(0,real-L);
      var endA=!inBox(r.a[0],r.a[1],-3),e=endA?r.a:r.b,o=endA?r.b:r.a,dx=(e[0]-o[0])/L,dy=(e[1]-o[1])/L;
      var ne=[e[0]+dx*ext,e[1]+dy*ext];r.out={from:[e[0],e[1]],to:ne};if(endA)r.a=ne;else r.b=ne;r.name=i===edgeR.length-1?'1R':'1L'});
    // VDM (2026-12-23): the Guide guessed two east-west runways here (at y -4350 and -4760), ten taxiway lines and a beacon at
    // [2380,-2900]; our map's ground draws the real ones from the map data, so the guesses are gone. The ten taxiways' random numbers
    // are still taken (below), so every other light and plane stays exactly as it was.
    RWYS.forEach(function(r){if(r.name==='1L'||r.name==='1R')r.als=[r.a[1]<r.b[1]?0:1]});
    // VDM (2026-12-23): the Guide guessed Terminal 3 here (an apron, nine gates, 160 lights, a pool); our map draws the real one from
    // the map data, so the guess is no longer drawn. It keeps its places in the lists and draws the same random numbers (gone:1 =
    // take the numbers, draw nothing), so every other plane, light and mast stays exactly as it was.
    var T3_GONE=[[2380,-3050],[2890,-3050],[2890,-3700],[2380,-3700]];
    for(var gy=-3110;gy>-3660;gy-=62)GATES.push({x:2890-25,y:gy,dx:1,dy:0,s:R()<.35?1.55:1,gone:1});
    // gates in the box: along terminal edges that face an apron
    var aprons=(data.paved||[]).filter(function(e){return e&&e.kind==='apron'&&e.p&&e.p.length>2});
    function inApron(x,y){for(var i=0;i<aprons.length;i++)if(inRing(x,y,aprons[i].p))return true;return false}
    function airBld(b){if(!b||!b.p||b.p.length<3)return false;if(b.place==='airport')return true;if(b.place)return false;var c=b.p[0];return inRing(c[0],c[1],AIRPORT)}
    var blds=(data.buildings||[]).filter(airBld);
    // gates: walk each terminal/pier outline in even steps (round pier ends included); a stand needs open, non-taxiway ground in front
    var others=(data.places||[]).filter(function(p){return p&&p.id!=='airport'&&typeof p.x==='number'});function nearOther(x,y){for(var i=0;i<others.length;i++){var o=others[i];if(Math.abs(o.x-x)<260&&Math.abs(o.y-y)<260)return true}return false}
    blds.forEach(function(b){var p=b.p,ccw=ringArea(p)>0;if(Math.abs(ringArea(p))<1500)return;var acc=20;
      for(var i=0;i<p.length;i++){var A=p[i],B=p[(i+1)%p.length],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);if(l<.5)continue;var tx=dx/l,ty=dy/l,nx=ccw?ty:-ty,ny=ccw?-tx:tx;
        for(var s=acc;s<l;s+=46){var ex=A[0]+tx*s,ey=A[1]+ty*s,cx=ex+nx*24,cy=ey+ny*24;acc=s+46-l;
          if(!(inApron(cx,cy)||(b.place==='airport'&&inRing(cx,cy,AIRPORT))))continue;if(b.place!=='airport'&&!inApron(ex+nx*40,ey+ny*40))continue;if(inBuilding(ex+nx*3,ey+ny*3,0)||inBuilding(cx,cy,14)||inBuilding(ex+nx*45,ey+ny*45,4))continue;if(onRoad(cx,cy,8)||onRoad(ex+nx*42,ey+ny*42,2))continue;if(nearOther(cx,cy))continue;
          var ok=true;for(var g=0;g<GATES.length;g++)if(Math.hypot(GATES[g].x-cx,GATES[g].y-cy)<40){ok=false;break}if(!ok)continue;
          GATES.push({x:cx,y:cy,dx:-nx,dy:-ny,s:R()<.18?1.5:1});if(GATES.length>140)return}
        if(acc<0)acc=0}});
    // every stand has a floodlit apron in front of it
    stats.gates=GATES.filter(function(gt){return !gt.gone}).length;
    GATES.forEach(function(gt){if(!gt.gone)POOLS.push([gt.x-gt.dx*12,gt.y-gt.dy*12,32,.032,.03,.026,2])});
    // apron floodlight masts: in the box aprons (and the numbers of the guessed Terminal 3 apron, drawn as nothing)
    aprons.concat(APRON_OUT.map(function(p){return {p:p}}),[{p:T3_GONE,gone:1}]).forEach(function(a){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;a.p.forEach(function(q){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])});
      for(var x=x0+60;x<x1;x+=150)for(var y=y0+60;y<y1;y+=150){var px=x+(R()-.5)*50,py=y+(R()-.5)*50;if(!inRing(px,py,a.p)||R()<.3)continue;if(a.gone){R();continue}
        pt(px,py,25,[1,.9,.72],4.5);POOLS.push([px,py,62+R()*20,.022,.019,.015])}});
    // runway lights
    RWYS.forEach(function(r){var L=Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1]),dx=(r.b[0]-r.a[0])/L,dy=(r.b[1]-r.a[1])/L,nx=-dy,ny=dx,hw=r.w/2;
      function P(s,o,col,sz,ty,a,b,c){var x=r.a[0]+dx*s+nx*o,y=r.a[1]+dy*s+ny*o;pt(x,y,.6,col,sz||2.2,ty,a,b,c)}
      for(var s=0;s<=L;s+=60){var end=Math.min(s,L-s);var c=cmul(end<600?[1,.78,.3]:WHT,2.6);P(s,hw+1.5,c,5.5);P(s,-hw-1.5,c,5.5)}
      for(var s2=7.5;s2<L;s2+=15){var e2=Math.min(s2,L-s2);var c2=e2<300?RED:(e2<900&&Math.round(s2/15)%2)?RED:cmul(WHT,.85);P(s2,0,cmul(c2,1.8),3.4)}
      [0,1].forEach(function(end){for(var s3=60;s3<=900;s3+=30){var ss=end?L-s3:s3;[-1,1].forEach(function(sd){for(var k=0;k<3;k++)P(ss,sd*(10+k*1.6),cmul(WHT,.8),1.4)})}
        var sT=end?L+2:-2,sE=end?L-2:2;for(var o=-hw-3;o<=hw+3;o+=3.2){P(sT,o,cmul(GRN,1.2),1.8);P(sE,o,cmul(RED,1.1),1.6)}});
      // approach lights + sequenced flashers off the landing ends
      (r.als||[]).forEach(function(end){var sg=end?1:-1,base=end?L:0;
        for(var d=30;d<=720;d+=30){var ss=base+sg*d;for(var k=-2;k<=2;k++)P(ss,k*1.05,cmul(WHT,1.2),1.8);if(d===300)for(var k2=-7;k2<=7;k2++)if(Math.abs(k2)>2)P(ss,k2*2.1,cmul(WHT,1.2),1.8);
          if(d>=330)P(ss,0,cmul(WHT,2.2),4,2,-(d-330)/390,.5)}})});
    // taxiway lights: blue edges, green centre line (the data's taxiways)
    var tw=(data.paved||[]).filter(function(e){return e&&e.kind==='taxiway'&&e.p}).map(function(e){return {p:e.p,w:+e.w||23}});
    tw.forEach(function(t){var hw=t.w/2+1,acc=R()*30,p=t.p;for(var i=1;i<p.length;i++){var ax=p[i-1][0],ay=p[i-1][1],dx=p[i][0]-ax,dy=p[i][1]-ay,l=Math.hypot(dx,dy);if(l<1)continue;var nx=-dy/l,ny=dx/l;
      for(var s=acc;s<l;s+=50){var x=ax+dx*s/l,y=ay+dy*s/l;pt(x+nx*hw,y+ny*hw,.5,cmul(BLU,1.4),2.6);pt(x-nx*hw,y-ny*hw,.5,cmul(BLU,1.4),2.6);if((Math.round(s/50)&1)===0)pt(x,y,.4,cmul(GRN,.9),2.2)}acc=(acc-l)%50;if(acc<0)acc+=50}});
    for(var k9=0;k9<10;k9++)R(); // the ten guessed taxiways took one number each: taken, not drawn
    // seen from a few km the edge lights merge into lines: give them a faint ribbon so they never break up
    RWYS.forEach(function(r){var L=Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1]),nx=-(r.b[1]-r.a[1])/L,ny=(r.b[0]-r.a[0])/L,hw=r.w/2+1.5;
      [-1,1].forEach(function(sd){AIR_RIB.push({p:[[r.a[0]+nx*hw*sd,r.a[1]+ny*hw*sd],[r.b[0]+nx*hw*sd,r.b[1]+ny*hw*sd]],hw:3,ik:.75,col:[1,.93,.8],inside:1})});AIR_RIB.push({p:[r.a,r.b],hw:1.6,ik:.35,col:[1,1,1],inside:1})});
    tw.forEach(function(t){if(t.p.length>1)[-1,1].forEach(function(sd){var q=[],hw=t.w/2+1;for(var i=0;i<t.p.length;i++){var A=t.p[Math.max(0,i-1)],B=t.p[Math.min(t.p.length-1,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1;q.push([t.p[i][0]-dy/l*hw*sd,t.p[i][1]+dx/l*hw*sd])}AIR_RIB.push({p:q,hw:1.6,ik:.05,col:[.4,.55,1],inside:1})})});
    // the guessed Terminal 3's 160 lights took four numbers each: taken, not drawn
    for(var k=0;k<160*4;k++)R();
  })();}

  yield;
  /* ---------------- aircraft (instanced; parked at gates, plus arrivals on final) ---------------- */
  var PATHS=null;
  if(ON('airport')){
    // VDM (2026-12-23): arrivals from the east come down on the REAL southern runway (8R/26L). It lies outside this file's data, so its two
    // ends are written here as our map's ground draws it from the map data (OpenStreetMap), read from its threshold lights on 2026-12-23
    // to about 0.1 m: a west end, b east end, 3201 m
    var r26={a:[994.47,-4592.48],b:[4195.72,-4589.59]},r1L=RWYS.filter(function(r){return r.name==='1L'})[0];
    PATHS={A:[new THREE.Vector4(),new THREE.Vector4()],B:[new THREE.Vector4(),new THREE.Vector4()]};
    {var L8=Math.hypot(r26.a[0]-r26.b[0],r26.a[1]-r26.b[1]);PATHS.A[0].set(r26.b[0],-r26.b[1],(r26.a[0]-r26.b[0])/L8,-(r26.a[1]-r26.b[1])/L8);PATHS.B[0].set(150,9000,72,.0524)}
    if(r1L){var lo=r1L.a[1]<r1L.b[1]?r1L.a:r1L.b,hi=lo===r1L.a?r1L.b:r1L.a,L=Math.hypot(hi[0]-lo[0],hi[1]-lo[1]);PATHS.A[1].set(lo[0],-lo[1],(hi[0]-lo[0])/L,-(hi[1]-lo[1])/L);PATHS.B[1].set(170,8000,70,.0524)}
  }

  yield;
  /* ================================================================
     BUILD THE GPU OBJECTS
     ================================================================ */
  yield;
  // ---- sky dome + stars ----
  var skyFog={value:new THREE.Color(.0044,.008,.0284)};
  if(ON('sky')){
    var sg=new THREE.SphereGeometry(1,48,24);
    var sm=new THREE.ShaderMaterial({depthWrite:false,side:THREE.BackSide,toneMapped:false,fog:false,
      uniforms:{uFogC:skyFog,uZen:{value:new THREE.Vector3(.0042,.0125,.058)},uHor:{value:new THREE.Vector3(.03,.075,.19)},uWarm:{value:new THREE.Vector3(.34,.13,.045)}},
      vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}',
      fragmentShader:['uniform vec3 uFogC;varying vec3 vD;',GL_SKY,
        'void main(){vec3 d=normalize(vD);float e=d.y;',
        // BLUE HOUR (~25 min after sunset); dithered so the dark gradient never bands in 8 bits
        ' vec3 c=lsSky(d);',
        ' float dn=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);c*=1.+(dn-.5)*.09;',
        ' if(e<0.)c=mix(c,uFogC,smoothstep(.06,.25,-e));',
        ' gl_FragColor=vec4(c,1.);}'].join('\n')});
    var sky=noPick(new THREE.Mesh(sg,sm));sky.renderOrder=-100;sky.frustumCulled=false;sky.name='sky';group.add(sky);
    sky.onBeforeRender=function(r,s){if(s&&s.fog&&s.fog.color)acesTM(s.fog.color,skyFog.value);var K=window.VX&&VX.sky;if(K){if(K.zenith)sm.uniforms.uZen.value.set(K.zenith.r,K.zenith.g,K.zenith.b);if(K.horizon)sm.uniforms.uHor.value.set(K.horizon.r,K.horizon.g,K.horizon.b);if(K.warm)sm.uniforms.uWarm.value.set(K.warm.r,K.warm.g,K.warm.b)}};
    // stars: fixed, no twinkle; denser and brighter toward the zenith, none in the afterglow
    var SPn=[],SBn=[],Rs=rng(4242);
    for(var k=0;k<1100;k++){var z=Rs(),e=Math.asin(.12+.88*z),az=Rs()*TAU,x=Math.cos(e)*Math.cos(az),y=Math.sin(e),zz=Math.cos(e)*Math.sin(az);
      var m=Math.pow(Rs(),3.2);var fade=sstep(.5,.85,y)*.75*(1-.8*Math.max(0,-x));if(fade<.05)continue;
      SPn.push(x,y,zz);var tint=Rs();SBn.push((.35+1.3*m)*fade,tint);}
    var stg=new THREE.BufferGeometry();stg.setAttribute('position',new THREE.Float32BufferAttribute(SPn,3));stg.setAttribute('aB',new THREE.Float32BufferAttribute(SBn,2));
    var stm=shared(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false,uniforms:{},
      vertexShader:'uniform float uDPR;attribute vec2 aB;varying vec3 vC;void main(){vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);gl_PointSize=(1.6+aB.x*.7)*uDPR;vC=mix(vec3(.75,.82,1.),vec3(1.,.9,.78),aB.y)*aB.x*.16;}',
      fragmentShader:'varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q)*4.;if(d>1.)discard;gl_FragColor=vec4(vC*exp(-d*3.)*(1.-d),1.);}'}));
    var stars=noPick(new THREE.Points(stg,stm));stars.renderOrder=-99;stars.frustumCulled=false;stars.name='stars';stars.onBeforeRender=sizeHook;group.add(stars);
    stats.stars=SPn.length/3;
  }

  yield;
  // ---- road glow ribbons ----
  if(ROADS.length||AIR_RIB.length){(function(){ // VDM: the airfield's ribbons stay when the valley is off
    var P=[],N=[],S=[],C=[],I=[];
    ROADS.concat(AIR_RIB).forEach(function(rd){var cls=rd.cls,hw=rd.hw||(cls===0?30:cls===1?16:cls===2?9:8),ik=rd.ik||(cls===0?.8:cls===1?.4:.13);var col=rd.col||(cls===0?[1,.6,.3]:rd.blvd?[1,.74,.48]:[1,.58,.28]);
      var p=rd.p,u=0;
      for(var i=1;i<p.length;i++){var a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<1)continue;
        // never draw inside the box (the scene owns it)
        if(!rd.inside&&inBox(a[0],a[1],-1)&&inBox(b[0],b[1],-1)){u+=l;continue}
        var nx=-dy/l,ny=dx/l,ka=(rd.k?rd.k[i-1]:1)*ik*(rd.inside?-1:1),kb=(rd.k?rd.k[i]:1)*ik*(rd.inside?-1:1);var ya=floorH(a[0],a[1])+.6,yb=floorH(b[0],b[1])+.6;
        var o=P.length/3;
        [[a,ya,-1,ka,u],[a,ya,1,ka,u],[b,yb,-1,kb,u+l],[b,yb,1,kb,u+l]].forEach(function(v){P.push(v[0][0],v[1],-v[0][1]);N.push(nx,-ny);S.push(v[2],hw,v[3],v[4]);C.push(col[0],col[1],col[2])});
        I.push(o,o+2,o+1,o+1,o+2,o+3);u+=l}});
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aN',new THREE.Float32BufferAttribute(N,2));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,4));g.setAttribute('aC',new THREE.Float32BufferAttribute(C,3));
    g.setIndex(new THREE.BufferAttribute(P.length/3>65535?new Uint32Array(I):new Uint16Array(I),1));
    var m=shared(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,extensions:{derivatives:true},
      uniforms:FOGU({uMinPx:{value:1.6},uGain:{value:1.05},uBox:{value:new THREE.Vector4(bb.x0,bb.y0,bb.x1,bb.y1)}}),
      vertexShader:['#include <fog_pars_vertex>','uniform float uViewH;uniform float uDPR;uniform float uMinPx;attribute vec2 aN;attribute vec4 aS;attribute vec3 aC;varying vec3 vC;varying float vV;varying float vI;varying float vU;varying vec2 vP;',
        'void main(){vec3 c=position;vec3 off=vec3(aN.x,0.,aN.y)*aS.y;',
        ' vec4 ca=projectionMatrix*modelViewMatrix*vec4(c,1.);vec4 cb=projectionMatrix*modelViewMatrix*vec4(c+off,1.);float f=1.;',
        ' if(ca.w>1.&&cb.w>1.){float asp=projectionMatrix[1][1]/projectionMatrix[0][0];vec2 d=(cb.xy/cb.w-ca.xy/ca.w)*.5*vec2(uViewH*asp,uViewH);f=clamp(uMinPx*uDPR*.5/max(length(d),1e-4),1.,40.);}',
        ' vec3 wp=c+off*aS.x*f;vP=vec2(wp.x,-wp.z);vec4 mvPosition=modelViewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;',
        ' vC=aC;vV=aS.x;vI=aS.z/f;vU=aS.w;','#include <fog_vertex>','}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','uniform float uGain;uniform vec4 uBox;varying vec3 vC;varying float vV;varying float vI;varying float vU;varying vec2 vP;',GL_FOG,GL_TM,GL_WIDE,
        'void main(){float v2=vV*vV;float g=exp(-v2*3.2)*(1.-v2);',
        ' float fu=fwidth(vU);float pool=exp(-pow((fract(vU/46.)-.5)*46./6.,2.));float m=mix(.62+.9*pool,1.,smoothstep(4.,14.,fu));',
        ' float dOut=max(max(uBox.x-vP.x,vP.x-uBox.z),max(uBox.y-vP.y,vP.y-uBox.w));if(dOut<0.&&vI>=0.)discard;',
        ' vec3 c=vC*abs(vI)*g*m*uGain*lsWide(vP);c=lsTM(c);',
        '#ifdef USE_FOG',' c*=1.-lsFog(fogDepth)*.55;','#endif',
        ' gl_FragColor=vec4(c,1.);}'].join('\n')}));
    var mesh=noPick(new THREE.Mesh(g,m));mesh.renderOrder=-4;mesh.frustumCulled=false;mesh.onBeforeRender=sizeHook;mesh.name='roadglow';group.add(mesh);
    stats.roadTris=I.length/3;
  })();}

  yield;
  // ---- ground light pools (flat additive quads) + the Fremont Street canopy ----
  if(ON('valley'))POOLS.push([DTC[0],DTC[1],900,.035,.026,.018]);
  (function(){
    var P=[],D=[],C=[],I=[];
    function quad(cx,cy,y,ux,uy,vx,vy,col,anim){var o=P.length/3;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){P.push(cx+ux*q[0]+vx*q[1],y,-(cy+uy*q[0]+vy*q[1]));D.push(q[0],q[1],anim,0);C.push(col[0],col[1],col[2])});I.push(o,o+2,o+1,o+1,o+2,o+3)}
    POOLS.forEach(function(p){var y=inBox(p[0],p[1],0)?.45:floorH(p[0],p[1])+.5;quad(p[0],p[1],y,p[2],0,0,p[2],[p[3],p[4],p[5]],p[6]||0)});
    if(ON('valley')){var c=Math.cos(DT_ROT),s=Math.sin(DT_ROT);quad(DTC[0],DTC[1],floorH(DTC[0],DTC[1])+27,c*215,s*215,-s*14,c*14,[1,1,1],1)}
    if(!P.length)return;
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aD',new THREE.Float32BufferAttribute(D,4));g.setAttribute('aC',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
    var m=shared(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,side:THREE.DoubleSide,uniforms:FOGU({}),
      vertexShader:['#include <fog_pars_vertex>','attribute vec4 aD;attribute vec3 aC;varying vec4 vD;varying vec3 vC;varying vec2 vWp;void main(){vD=aD;vC=aC;vWp=vec2(position.x,-position.z);vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','uniform float uTime;varying vec4 vD;varying vec3 vC;varying vec2 vWp;',GL_FOG,GL_TM,GL_WIDE,
        'vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}',
        'void main(){vec3 c;if(vD.z<.5||vD.z>1.5){float r2=dot(vD.xy,vD.xy);if(r2>1.)discard;c=vD.z>1.5?vC*(1.-smoothstep(.35,1.,r2)):vC*exp(-r2*2.6)*(1.-r2);}',
        ' else{float u=vD.x*.5+.5;float w=1.-smoothstep(.8,1.,abs(vD.y));c=mix(hue(fract(u*1.3-uTime*.07)),hue(fract(u*.5+uTime*.05+.5)),.5+.5*sin(u*24.-uTime*1.7))*1.6*w+vec3(.4)*w;c=lsTM(c);}',
        '#ifdef USE_FOG',' c*=1.-lsFog(fogDepth)*.8;','#endif',' c*=lsWide(vWp);gl_FragColor=vec4(c,1.);}'].join('\n')}));
    var mesh=noPick(new THREE.Mesh(g,m));mesh.renderOrder=-6;mesh.frustumCulled=false;mesh.name='lightpools';group.add(mesh);
  })();

  yield;
  // ---- low blocks round the box, downtown towers, off-Strip casinos (one instanced draw) ----
  var BLK=[]; // x, y, w, d, h, rot, lit, kind(0 block, 1 tower), accent rgb
  if(ON('valley')){(function(){
    // rows of buildings along each superblock's local streets: warehouses west of I-15, apartments and
    // houses east, mixed north; dense against the box, thinning out by 1.4 km so the fabric never stops dead
    var bad=function(px,py,ext){if(inBox(px,py,ext+4))return true;if(gridOff(px,GX0)<ext+20||gridOff(py,GY0)<ext+20)return true;if(inRing(px,py,AIRPORT))return true;
      for(var r=0;r<ROADS.length;r++){var rd=ROADS[r];if(rd.cls===0||rd.blvd){if(lineDist(px,py,rd.p)<ext+(rd.cls===0?50:24))return true}}return false};
    for(var bj=Math.floor((bb.y0-1700-GY0)/HALF);bj<=Math.ceil((bb.y1+1700-GY0)/HALF);bj++)for(var bi=Math.floor((bb.x0-1700-GX0)/HALF);bi<=Math.ceil((bb.x1+1700-GX0)/HALF);bi++){
      var bx0=GX0+bi*HALF,by0=GY0+bj*HALF,hb=h01(bi*3+7,bj*5+1),ori=hb<.5;
      if(inBox(bx0+HALF/2,by0+HALF/2,-HALF*.55))continue;
      var cxm=bx0+HALF/2,west=cxm<bb.x0,east=cxm>bb.x1;
      var kind=west?0:east?(h01(bi,bj+5)<.55?1:2):(h01(bi+3,bj)<.5?1:2); // 0 warehouse, 1 apartments, 2 houses
      var rowSp=kind===0?95:kind===1?62:44,lenA=kind===0?[45,110]:kind===1?[45,80]:[40,70],dep=kind===0?[35,70]:kind===1?[16,22]:[11,14],hh=kind===0?[7,12]:kind===1?[9,15]:[4,6];
      for(var a=rowSp*.6;a<HALF-25;a+=rowSp){for(var s2=30;s2<HALF-30;){var L=lenA[0]+R()*(lenA[1]-lenA[0]),D=dep[0]+R()*(dep[1]-dep[0]);var cx=ori?bx0+a:bx0+s2+L/2,cy=ori?by0+s2+L/2:by0+a;
          s2+=L+8+R()*(kind===0?30:14);
          var db=boxDist(cx,cy);if(db>1400)continue;if(fbm(cx/320+7,cy/320-2,2)<-.18||h01((cx/23)|0,(cy/19)|0)<.16)continue;var u=urban(cx,cy);if(R()>u*1.3*(1-sstep(250,1400,db)))continue;
          var w=ori?D:L,d=ori?L:D;if(bad(cx,cy,Math.max(w,d)/2))continue;
          BLK.push([cx,cy,w,d,hh[0]+R()*(hh[1]-hh[0]),0,kind===0?.04:kind===1?.18:.1,0,0,0,0]);if(BLK.length>2600)break}
        if(BLK.length>2600)break}}
    DOWNTOWN.forEach(function(q){var w=dt2w(q[0],q[1]),c=srgb(q[5]);BLK.push([w[0],w[1],q[2],q[3],q[4],DT_ROT,.32,1,c.r,c.g,c.b])});
    CASINOS.forEach(function(q){var c=srgb(q.c);BLK.push([q.x,q.y,q.w,q.d,q.h,(h01(q.x|0,q.y|0)-.5)*.6,.3,1,c.r,c.g,c.b]);BLK.push([q.x+q.w*.2,q.y-q.d*1.6,q.w*1.6,q.d*1.8,10,0,.05,2,c.r,c.g,c.b])});
    // Terminal 3 and its garage
    BLK.push([2960,-3360,140,520,26,0,.3,3,.42,.46,.55]);BLK.push([3180,-3360,180,260,24,0,.15,2,.9,.8,.6]);
    stats.blocks=BLK.length})();}
  if(ON('airport')&&GATES.length){(function(){
    // jet bridges from the building face to the forward door (left side of the nose)
    GATES.forEach(function(gt){var ex=gt.x+gt.dx*24,ey=gt.y+gt.dy*24,nx=-gt.dx,ny=-gt.dy,sx=-ny,sy=nx;var s=gt.s||1;
      if(gt.gone){BLK.push({7:4,gone:1});for(var g=3*(1+Math.floor(R()*3));g>0;g--)R();return} // no bridge, no vehicles (one to three of them, three numbers each)
      var cx=ex+nx*9+sx*4.2*s,cy=ey+ny*9+sy*4.2*s,a=Math.atan2(nx,-ny);BLK.push([cx,cy,3,17,3.4,a,.2,4,1,1,1,2.6]);
      // service vehicles: amber beacons and headlights round the stand
      var k=1+Math.floor(R()*3);for(var i=0;i<k;i++){var o=(R()-.5)*30,f=6+R()*30,vx=gt.x-gt.dx*f*.5+sx*o,vy=gt.y-gt.dy*f*.5+sy*o;pt(vx,vy,2,cmul(AMB,1.3),1.4,1,R(),.9,.05);pt(vx+sx,vy+sy,1.2,cmul(WHT,.9),1.2)}
      pt(gt.x-gt.dx*30,gt.y-gt.dy*30,18,[1,.92,.78],3.4);});
    // roof plant on the big airfield buildings in the box
    (data.buildings||[]).forEach(function(b){if(!b||!b.p||b.p.length<3)return;if(b.place&&b.place!=='airport')return;var c=b.p[0];if(!(b.place==='airport'||inRing(c[0],c[1],AIRPORT)))return;var ar=Math.abs(ringArea(b.p));if(ar<2500)return;
      var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;b.p.forEach(function(q){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])});var h=+b.h||12;
      for(var i=0;i<Math.min(14,ar/2200);i++){var x=x0+R()*(x1-x0),y=y0+R()*(y1-y0);if(!inRing(x,y,b.p)||polyDist(x,y,b.p)<6)continue;BLK.push([x,y,3+R()*7,3+R()*6,1.4+R()*1.6,0,0,4,1,1,1,h])}});
    stats.airportBlocks=BLK.filter(function(b){return !b.gone}).length})();}
  // concourse glazing: a lit band of curtain wall round every terminal and pier in the box (one draw)
  if(ON('airport')){(function(){var P=[],Q=[],I=[];
    (data.buildings||[]).forEach(function(b){if(!b||!b.p||b.p.length<3)return;if(b.place&&b.place!=='airport')return;var c=b.p[0];if(!(b.place==='airport'||inRing(c[0],c[1],AIRPORT)))return;
      // VDM (2026-12-24): the ring is far wider than the airport. Not airport buildings, so no glass, unless the data marks them airport: the hotels, motels
      // and shops between Tropicana Avenue and the airfield, those along Paradise Road, and those along the Boulevard (the Pinball Hall of Fame among them)
      if(b.place!=='airport'&&((c[0]<800&&c[1]>-2200)||(c[0]>1900&&c[1]>-2000)||c[0]<130))return;
      var h=+b.h||10;if(h<7||Math.abs(ringArea(b.p))<1200)return;
      var ccw=ringArea(b.p)>0,y0=Math.min(3.4,h*.32),y1=Math.min(h-2.2,y0+2.8),u=0;
      edges(b.p,true,function(A,tx,ty,l){var nx=(ccw?ty:-ty)*.3,ny=(ccw?-tx:tx)*.3,o=P.length/3,B=[A[0]+tx*l,A[1]+ty*l];
        [[A,y0,u,0],[B,y0,u+l,0],[B,y1,u+l,1],[A,y1,u,1]].forEach(function(v){P.push(v[0][0]+nx,v[1],-(v[0][1]+ny));Q.push(v[2],v[3])});I.push(o,o+1,o+2,o,o+2,o+3);u+=l})});
    if(!P.length||P.length>300000)return;
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aQ',new THREE.Float32BufferAttribute(Q,2));g.setIndex(I);
    var m=new THREE.ShaderMaterial({fog:true,side:THREE.DoubleSide,extensions:{derivatives:true},polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,uniforms:FOGU({}),
      vertexShader:['#include <fog_pars_vertex>','attribute vec2 aQ;varying vec2 vQ;void main(){vQ=aQ;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','varying vec2 vQ;',GL_HASH,
        'void main(){float fu=fwidth(vQ.x);float mu=mix(step(.1,fract(vQ.x/2.4)),.9,smoothstep(.15,.6,fu/2.4));float bay=mix(.75+.5*lh(vec2(floor(vQ.x/7.2),3.)),1.,smoothstep(.2,.7,fu/7.2));',
        ' float rail=1.-.6*(1.-smoothstep(.0,.08,vQ.y))-.5*smoothstep(.9,1.,vQ.y);vec3 c=vec3(1.,.84,.6)*.42*mu*bay*rail+vec3(.015);',
        ' gl_FragColor=vec4(c,1.);','#include <fog_fragment>','#include <tonemapping_fragment>','}'].join('\n')});
    var mesh=noPick(new THREE.Mesh(g,m));mesh.name='airport-glazing';group.add(mesh);stats.glazingTris=I.length/3})();}
  if(opts.lite)BLK=BLK.filter(function(b,i){return b[7]||i%3===0});
  BLK.forEach(function(b,i){b.no=i});BLK=BLK.filter(function(b){return !b.gone}); // a block's shade comes from its number: number them first, then drop the guessed Terminal 3's
  if(BLK.length){(function(){
    var g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);
    // drop the bottom face (never seen)
    var idx=g.index.array,keep=[];for(var i=0;i<idx.length;i+=3){var ny=g.attributes.normal.getY(idx[i]);if(ny>-.5)keep.push(idx[i],idx[i+1],idx[i+2])}g.setIndex(keep);
    var n=BLK.length,mesh,inf=new Float32Array(n*4);
    var m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,metalness:0});
    m.onBeforeCompile=function(sh){
      sh.uniforms.uTime=U.uTime;sh.uniforms.uWD=U.uWD;sh.uniforms.uBx=U.uBx;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 iInfo;varying vec4 vInfo;varying vec3 vLoc;varying vec3 vLN;varying vec3 vScl;varying vec2 vWp;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvInfo=iInfo;vLN=normal;\n#ifdef USE_INSTANCING\nvScl=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));\n#else\nvScl=vec3(1.);\n#endif\nvLoc=position*vScl;\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(position,1.)).xz*vec2(1.,-1.);\n#else\nvWp=vec2(0.);\n#endif');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vInfo;varying vec3 vLoc;varying vec3 vLN;varying vec3 vScl;varying vec2 vWp;\n'+GL_WIDE+GL_HASH+'float bx(vec2 f,vec2 lo,vec2 hi){return step(lo.x,f.x)*step(f.x,hi.x)*step(lo.y,f.y)*step(f.y,hi.y);}\nfloat ls1(float a,float b,float x){return 1.-smoothstep(b,a,x);}\n')
        .replace('#include <color_fragment>','vec3 acc=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\nacc=vColor;\n#endif\n')
        .replace('#include <emissivemap_fragment>',['#include <emissivemap_fragment>',
          '{float lit=vInfo.x,kind=vInfo.y,seed=vInfo.z;float H=vScl.y,hgt=vLoc.y;vec3 E=vec3(0.);vec3 D;',
          ' if(vLN.y>.5){float rv=lh(vec2(seed*7.,1.));D=mix(vec3(.022,.023,.027),vec3(.03,.027,.023),lh(vec2(seed,3.)))*(.5+1.1*rv);if(rv>.86)D=vec3(.07,.07,.068);',
          '  vec2 rc=floor(vLoc.xz/5.);float fwr=fwidth(vLoc.x)/5.;float pl=step(.78,lh(rc+seed))*step(1.,min(abs(vLoc.x),abs(vLoc.z)))*(1.-smoothstep(.3,.8,fwr));D*=1.-.45*pl;',
          '  if(kind>2.5){D=kind<3.5?vec3(.075,.077,.082):vec3(.06,.06,.064);}E=D*.3;if(kind>.5&&kind<1.5)E+=acc*.06;if(kind>2.5&&kind<3.5)E+=vec3(.9,.95,1.)*.5*step(.93,fract(vLoc.x/14.))*(1.-smoothstep(.3,.8,fwidth(vLoc.x)/14.))+vec3(.03);}',
          ' else{float u=abs(vLN.x)>.5?vLoc.z:vLoc.x;vec2 g=vec2(u/2.8,(hgt-1.5)/3.3);vec2 id=floor(g);vec2 f=fract(g);float fw=max(fwidth(g.x),fwidth(g.y));float far=smoothstep(.3,.9,fw);',
          '  float win=bx(f,vec2(.18,.25),vec2(.82,.78))*step(1.5,hgt)*step(hgt,H-1.5);float on=step(1.-lit,lh(id+seed*31.));',
          '  D=vec3(.02,.02,.024);',
          '  if(kind>.5&&kind<1.5){D=vec3(.02,.02,.025);E+=acc*(1.1*exp(-hgt/8.)+.16*exp(-hgt/40.)+2.2*ls1(1.6,.2,H-hgt));E+=mix(acc,vec3(1.,.82,.58),.5)*mix(win*on*(.6+.4*lh(id+7.)),lit*.6,far)*1.25;}',
          '  else if(kind>3.5){D=vec3(.055,.056,.06);E+=vec3(1.,.86,.66)*.45*step(H*.45,hgt)*step(hgt,H*.7)*step(H,6.);}',
          '  else if(kind>2.5){D=vec3(.03,.032,.036);float gb=step(4.,hgt)*step(hgt,max(5.,H-3.));float mu=mix(step(.12,fract(u/3.)),.88,smoothstep(.2,.6,fwidth(u)/3.));E+=vec3(1.,.9,.74)*gb*mu*.85+vec3(1.,.8,.55)*.25*exp(-hgt/3.);}',
          '  else if(kind>1.5){float lv=fract(hgt/3.1);float band=smoothstep(.42,.5,lv)*ls1(.92,.84,lv);E+=vec3(.75,.85,1.)*mix(band,.42,far)*.25+acc*.05;}',
          '  else{E+=vec3(1.,.72,.42)*mix(win*on*(.4+.4*lh(id+3.)),lit*.5,far)*.9+vec3(.012,.008,.005)+vec3(1.,.5,.15)*.05*exp(-hgt/2.5);}',
          ' }',
          ' float lw=lsWide(vWp);diffuseColor.rgb=D*mix(1.,lw,.6);totalEmissiveRadiance=E*lw;}'].join('\n'))};
    m.customProgramCacheKey=function(){return 'ls-blocks'};
    mesh=new THREE.InstancedMesh(g,m,n);var mt=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),ax=new THREE.Vector3(0,1,0),col=new THREE.Color();
    BLK.forEach(function(b,i){q.setFromAxisAngle(ax,b[5]);sc.set(b[2],b[4],b[3]);var y=b[11]!=null?b[11]:inBox(b[0],b[1],0)?0:floorH(b[0],b[1])-.3;ps.set(b[0],y,-b[1]);mt.compose(ps,q,sc);mesh.setMatrixAt(i,mt);
      col.setRGB(b[8]||1,b[9]||1,b[10]||1);if(!b[7])col.setRGB(1,.6,.3);mesh.setColorAt(i,col);inf[i*4]=b[6];inf[i*4+1]=b[7];inf[i*4+2]=h01(b.no,77)*50;inf[i*4+3]=0});
    g.setAttribute('iInfo',new THREE.InstancedBufferAttribute(inf,4));
    mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    noPick(mesh);mesh.frustumCulled=false;mesh.name='blocks';group.add(mesh);
    stats.blockTris=n*10;
  })();}

  yield;
  // ---- vegetation ----
  /* Three layers, all lit like the scene's ground (VX.ground: ambient sky glow + baked light map from below):
     - contact shadows: one flat quad per item, multiplicative (cheap, no texture), always on;
     - canopy sprites: one camera-facing quad per item, OPAQUE and alpha-tested, at least ~2 px across; they shrink away
       as the item's real mesh grows in, so a tree is a small dark-green mass far away and a real silhouette near;
     - real meshes per kind (fan palm, date palm, broad tree, pine): instanced, and every frame the camera moved only the
       items bigger than uThr pixels (and in view) are copied into the instance buffers, capped per kind. */
  var VEGLOD=null;
  (function(){
    var G=window.VX&&VX.ground;
    var VU={uLM:{value:G?G.lm:null},uAO:{value:G?G.ao:null},uLMBox:{value:G?G.box:new THREE.Vector4(bb.x0,bb.y0,bb.x1,bb.y1)},uLMS:{value:G?(G.lms||3):3},
      uAmb:{value:G&&G.amb?G.amb:new THREE.Vector3(.2,.215,.28)},uThr:{value:new THREE.Vector4(9,9,9,9)}};
    var GLG=G&&G.glsl&&G.lm?G.glsl:'uniform vec3 uAmb;vec3 gLight(vec2 p){return vec3(0.);}vec4 gAO(vec2 p){return vec4(0.);}\n';
    VEGLOD={U:VU,kinds:[]};
    var N=VEG.length;if(!N)return;
    if(N>20000){console.warn('landscape: vegetation over budget',N);VEG.length=N=20000}
    var A=new Float32Array(N*4),B=new Float32Array(N*4);
    VEG.forEach(function(v,i){A[i*4]=v[0];A[i*4+1]=v[1];A[i*4+2]=v[3];A[i*4+3]=v[4];B[i*4]=v[2];B[i*4+1]=v[5];B[i*4+2]=v[6];B[i*4+3]=v[7]});
    // uplit palms: a small sodium head at the base (the lamp itself)

    var VS_HEAD=['#include <fog_pars_vertex>','uniform float uViewH;uniform float uDPR;uniform float uTime;uniform vec4 uThr;','attribute vec4 iA;attribute vec4 iB;',
      'float kThr(float k){return k<.5?uThr.x:k<1.5?uThr.y:k<2.5?uThr.z:uThr.w;}',
      'float sizePx(vec3 c,float h,float r){float d=max(length(cameraPosition-c),1.);return 2.*r*projectionMatrix[1][1]*uViewH*.5/d;}'].join('\n');
    var ALB='vec3 albOf(float k,float part,float sd){vec3 a;if(part<.5)a=k<.5?vec3(.15,.11,.075):k<1.5?vec3(.19,.145,.095):vec3(.07,.055,.04);'+
      // foliage: the grey olive of desert-city trees (palms, olives, mesquite, pines) rather than a saturated lawn green
      'else if(part<1.5)a=k<.5?vec3(.074,.1,.054):k<1.5?vec3(.084,.1,.058):k<2.5?vec3(.07,.1,.052):vec3(.05,.084,.05);else a=vec3(.16,.12,.07);'+
      'return a*(.82+.36*fract(sd*13.7));}\n'+
      // value noise for clumps of leaves (crowns read as many leaf masses, not one smooth lump)
      'float lh3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}\n'+
      'float lvn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(lh3(i),lh3(i+vec3(1.,0.,0.)),f.x),mix(lh3(i+vec3(0.,1.,0.)),lh3(i+vec3(1.,1.,0.)),f.x),f.y),'+
      'mix(mix(lh3(i+vec3(0.,0.,1.)),lh3(i+vec3(1.,0.,1.)),f.x),mix(lh3(i+vec3(0.,1.,1.)),lh3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}\n';

    /* ---- contact shadows (multiplicative) and a warm uplight pool at the foot of lit palms (second pass would cost a call: folded in as a tint) ---- */
    (function(){
      var g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setIndex([0,2,1,0,3,2]);
      g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iB',new THREE.InstancedBufferAttribute(B,4));g.instanceCount=N;
      var m=shared(new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.MultiplyBlending,premultipliedAlpha:true,
        polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{uThr:VU.uThr},
        vertexShader:[VS_HEAD,'varying vec2 vQ;varying float vS;varying float vL;',
          'void main(){vec3 base=vec3(iA.x,0.,-iA.y);float r=iA.w,k=iB.x;float d=max(length(cameraPosition-base),1.);float rpx=r*projectionMatrix[1][1]*uViewH*.5/d;',
          ' float g=max(1.,1.1*uDPR/max(rpx,1e-4));float sr=r*(k<1.5?.75:1.15)*g;vQ=position.xz;vS=(k<1.5?.38:.55)/(g*g);vL=iB.y;',
          ' vec4 mv=viewMatrix*vec4(base+vec3(position.x*sr,.05,position.z*sr),1.);gl_Position=projectionMatrix*mv;}'].join('\n'),
        fragmentShader:'varying vec2 vQ;varying float vS;varying float vL;void main(){float r2=dot(vQ,vQ);if(r2>1.)discard;float a=vS*exp(-r2*2.2)*(1.-r2);gl_FragColor=vec4(vec3(1.-a),1.);}'}));
      var mesh=noPick(new THREE.Mesh(g,m));mesh.frustumCulled=false;mesh.renderOrder=1;mesh.name='veg-shadows';mesh.onBeforeRender=sizeHook;group.add(mesh)})();

    /* ---- canopy sprites (opaque, alpha-tested) ---- */
    (function(){
      var g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
      g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iB',new THREE.InstancedBufferAttribute(B,4));g.instanceCount=N;
      var m=shared(new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]),
        vertexShader:[VS_HEAD,'varying vec2 vQ;varying vec4 vB;varying vec2 vP;varying float vG;',
          'void main(){vec3 base=vec3(iA.x,0.,-iA.y);float h=iA.z,r=iA.w,k=iB.x;vec3 cc=base+vec3(0.,iB.w,0.);',
          ' float px=sizePx(cc,h,r);float t=kThr(k);float keep=1.-smoothstep(t,t*1.45,px);',
          ' float rpx=r*projectionMatrix[1][1]*uViewH*.5/max(length(cameraPosition-cc),1.);float g=max(1.,.95*uDPR/max(rpx,1e-4));',
          ' vec4 mvPosition=viewMatrix*vec4(cc,1.);mvPosition.xy+=position.xy*r*g*keep*(k<1.5?1.:1.06);',
          ' vQ=position.xy;vB=iB;vP=iA.xy;vG=g;gl_Position=projectionMatrix*mvPosition;if(keep<.01)gl_Position=vec4(2.,2.,2.,1.);','#include <fog_vertex>','}'].join('\n'),
        fragmentShader:['#include <fog_pars_fragment>',GLG,ALB,'uniform float uWD;varying vec2 vQ;varying vec4 vB;varying vec2 vP;varying float vG;',
          'void main(){float k=vB.x,lit=vB.y,sd=vB.z;float r=length(vQ);',
          // palms: a star of fronds; trees: a cloud-like edge of leaf masses (three scales), not a regular polygon
          ' float an=atan(vQ.y,vQ.x);float e=k<1.5?.5+.5*sin(an*7.+sd*40.):.5+.25*sin(an*3.+sd*40.)+.15*sin(an*7.+sd*23.)+.1*sin(an*13.+sd*11.);',
          ' float lob=1.-(k<1.5?.22:.2)*e*step(vG,1.5);if(r>lob)discard;',
          ' vec3 gl=gLight(vP);vec3 alb=albOf(k,1.,sd);float top=vQ.y*.5+.5;',
          ' if(k>1.5)alb*=mix(.78+.44*lvn3(vec3(vQ*2.6,sd*50.)),1.,smoothstep(1.2,2.,vG));',
          ' vec3 L=uAmb*(.65+.45*top)+vec3(.05,.09,.18)*top+gl*(.55-.3*top)+vec3(1.,.6,.3)*lit*(k<1.5?2.2:.8)*(1.-top)*(.4+.6*r);',
          ' vec3 c=alb*L*(.85+.25*r)*(1.-.5*uWD);',
          // an enlarged (sub-pixel) sprite drifts toward the ground it covers, so a far grove does not read darker than it is
          ' vec3 gnd=vec3(.1,.098,.092)*(uAmb+gl);c=mix(gnd,c,1./vG);',
          ' gl_FragColor=vec4(c,1.);','#include <fog_fragment>','#include <tonemapping_fragment>','}'].join('\n')}));
      m.uniforms.uThr=VU.uThr;['uLM','uAO','uLMBox','uLMS','uAmb'].forEach(function(k){m.uniforms[k]=VU[k]});
      var mesh=noPick(new THREE.Mesh(g,m));mesh.frustumCulled=false;mesh.name='veg-sprites';mesh.onBeforeRender=sizeHook;group.add(mesh)})();

    /* ---- the crowns' shadows: each crown as a lobed disc facing the sun at its true size and height, drawn only into the sun's
       shadow map (layer VX.SHADOW_LAYER, js/core.js), so every tree casts a long sunset shadow on the ground, the street and the
       walls behind it. The map is redrawn only when the buildings change size with the zoom, so this costs nothing per frame.
       (Not the sprites themselves: their size rule keeps them a pixel wide for the screen, which from the sun swelled every tree
       into a blot and filled the map.) Trunks are left out: under the map's 2 m a texel. ---- */
    (function(){if(!window.VX||VX.SHADOW_LAYER==null||!VX.sunDir)return;
      var g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
      g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iB',new THREE.InstancedBufferAttribute(B,4));g.instanceCount=N;
      var m=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:false,uniforms:{uSun:{value:VX.sunDir}},
        vertexShader:['uniform vec3 uSun;attribute vec4 iA;attribute vec4 iB;varying vec2 vQ;varying vec2 vB;',
          'void main(){vec3 S=normalize(uSun);vec3 U=normalize(cross(S,vec3(0.,1.,0.)));vec3 V=cross(U,S);float r=iA.w,k=iB.x;',
          // palms: the crown alone (a star of fronds); broad trees and pines: the whole crown, a little taller than wide
          // set back a crown's width along the sun's rays: the shadow on the ground is the same, and the crown does not shade itself
          ' vec3 cc=vec3(iA.x,iB.w,-iA.y)-S*r*1.1;vec3 w=cc+U*position.x*r*(k<1.5?.85:1.)+V*position.y*r*(k<1.5?.6:k>2.5?1.6:1.05);',
          ' vQ=position.xy;vB=iB.xz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}'].join('\n'),
        fragmentShader:['varying vec2 vQ;varying vec2 vB;',
          'void main(){float k=vB.x,an=atan(vQ.y,vQ.x),r=length(vQ);',
          ' float lob=k<1.5?.55+.45*pow(.5+.5*cos(an*8.+vB.y*40.),2.):.86+.14*sin(an*5.+vB.y*40.);if(r>lob)discard;gl_FragColor=vec4(0.,0.,0.,1.);}'].join('\n')});
      var mesh=noPick(new THREE.Mesh(g,m));mesh.frustumCulled=false;mesh.name='veg-casters';mesh.userData.casts=true;mesh.layers.set(VX.SHADOW_LAYER);group.add(mesh)})();

    /* ---- real meshes ---- */
    function Geo(){this.P=[];this.Nn=[];this.Q=[]}
    Geo.prototype.tri=function(a,b,c,part,nrm){var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;
      var self=this;[a,b,c].forEach(function(p,i){self.P.push(p[0],p[1],p[2]);var n=nrm?nrm(p,i):[nx/l,ny/l,nz/l];self.Nn.push(n[0],n[1],n[2]);self.Q.push(part)})};
    Geo.prototype.quad=function(a,b,c,d,part,nrm){this.tri(a,b,c,part,nrm);this.tri(a,c,d,part,nrm)};
    Geo.prototype.tube=function(rings,sides,part,rot){ // rings: [y, r]; radial normals
      var self=this;rot=rot||0;function P(y,r,i){var a=i/sides*TAU+rot;return [Math.cos(a)*r,y,Math.sin(a)*r]}function rn(p){var l=Math.hypot(p[0],p[2])||1;return [p[0]/l,.08,p[2]/l]}
      for(var j=1;j<rings.length;j++)for(var i=0;i<sides;i++){var a=P(rings[j-1][0],rings[j-1][1],i),b=P(rings[j-1][0],rings[j-1][1],i+1),c=P(rings[j][0],rings[j][1],i+1),d=P(rings[j][0],rings[j][1],i);self.quad(a,b,c,d,part,rn)}};
    Geo.prototype.build=function(){var g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.Nn,3));g.setAttribute('aPart',new THREE.Float32BufferAttribute(this.Q,1));return g};
    function add(v,s,a){return [v[0]+s[0]*a,v[1]+s[1]*a,v[2]+s[2]*a]}
    var RG=rng(77);
    // fan palm (Washingtonia): ref height 18, crown radius 2.3. Tall thin trunk, short dead skirt, a tight ball of fan leaves
    // fan palm (Washingtonia): ref height 18, crown radius 2.8. Slim trunk, short dead skirt, 16 fan leaves on petioles radiating
    // from the crown: a few upright, most level, the oldest drooping; each blade a pleated fan whose tips hang
    function fanPalm(){var g=new Geo(),H=18;g.tube([[0,.4],[1,.26],[H-2.2,.19]],6,0);g.tube([[H-3,.24],[H-.7,.55]],6,2,.4);
      var top=[0,H-.5,0];for(var f=0;f<16;f++){var az=f/16*TAU*2.618+RG()*.3,el=f<3?1.05:f<7?.45:f<12?.05:-.5;el+=(RG()-.5)*.25;var ce=Math.cos(el),dir=[Math.cos(az)*ce,Math.sin(el),Math.sin(az)*ce],side=[-Math.sin(az),0,Math.cos(az)];
        var b0=add(top,dir,1.05);b0[1]-=.1;var pl=add(top,side,.06),pr=add(top,side,-.06);g.tri(pl,add(b0,side,-.06),add(b0,side,.06),1);g.tri(pl,pr,add(b0,side,-.06),1);
        var R0=1.75,dr=.35+.45*Math.max(0,-el)+.25*(1-Math.abs(el));var rim=[-1.2,-.6,0,.6,1.2].map(function(t){var p=add(add(b0,dir,Math.cos(t)*R0),side,Math.sin(t)*R0);p[1]-=dr*(.55+.6*Math.abs(t))*R0*.6;return p});
        for(var k=0;k<4;k++)g.tri(b0,rim[k],rim[k+1],1)}
      return {g:g.build(),H:H,R:2.8}}
    // date palm: ref height 9, crown radius 4.2. Thick trunk with a leaf-base knob, wide crown of arching feathery fronds
    function datePalm(){var g=new Geo(),H=9;g.tube([[0,.55],[.7,.44],[H-1.1,.4],[H-.4,.62],[H,.3]],7,0);
      var top=[0,H-.15,0];for(var f=0;f<15;f++){var az=f/15*TAU*2.618+RG()*.25,el=f<3?1.05:f<8?.45:-.05;el+=(RG()-.5)*.25;var hz=[Math.cos(az),0,Math.sin(az)],side=[-Math.sin(az),0,Math.cos(az)],L=4.1+RG()*.6;
        var sp=[0,.5,1].map(function(t){var p=add(top,hz,L*t*Math.cos(el*.85));p[1]+=L*t*Math.sin(el)-1.5*L*.3*t*t;return p});var w=[.12,.62,.08];
        for(var j=1;j<3;j++)for(var sdd=-1;sdd<=1;sdd+=2){var a=sp[j-1],b=sp[j];var la=add(a,side,w[j-1]*sdd),lb=add(b,side,w[j]*sdd);la[1]+=w[j-1]*.35;lb[1]+=w[j]*.35;
          if(sdd>0)g.quad(a,la,lb,b,1);else g.quad(a,b,lb,la,1)}}
      return {g:g.build(),H:H,R:4.2}}
    // broad canopy tree: ref height 9, radius 4. Short trunk, a full crown: a rounded main mass and five noisy lumps round it
    function broadTree(){var g=new Geo(),H=9,Rr=4;g.tube([[0,.26],[3.4,.17]],5,0);
      var IC=[new THREE.IcosahedronGeometry(1,0).attributes.position,new THREE.IcosahedronGeometry(1,1).attributes.position];
      [[0,6.1,0,2.5,1],[1.6,5.4,.8,1.9,0],[-1.5,5.6,-.9,2,0],[.4,5,-1.7,1.8,0],[-.7,5.1,1.6,1.8,0],[.2,7.2,.3,1.6,0]].forEach(function(L,li){var seed=li*3.1,ip=IC[L[4]];
        for(var i=0;i<ip.count;i+=3){var vs=[];for(var k=0;k<3;k++){var x=ip.getX(i+k),y=ip.getY(i+k),z=ip.getZ(i+k),n=1+.18*Math.sin(x*3.1+seed)*Math.cos(z*2.7-seed)+.1*Math.sin(y*4+seed);
            vs.push([L[0]+x*L[3]*n,L[1]+y*L[3]*n*.82,L[2]+z*L[3]*n])}
          g.tri(vs[0],vs[1],vs[2],1,function(p){var dx=p[0]-L[0]*.6,dy=(p[1]-5.4)*1.2,dz=p[2]-L[2]*.6,l=Math.hypot(dx,dy,dz)||1;return [dx/l,dy/l,dz/l]})}});
      return {g:g.build(),H:H,R:Rr}}
    // pine: ref height 13, radius 3. Tall trunk, four stacked cones (undersides closed so they can be lit from below)
    function pine(){var g=new Geo(),H=13,S=9;g.tube([[0,.3],[H-1,.1]],5,0);
      [[3,3,7.6],[5.2,2.5,9.6],[7.4,1.9,11.4],[9.4,1.2,H]].forEach(function(c){for(var i=0;i<S;i++){var a0=i/S*TAU,a1=(i+1)/S*TAU,p0=[Math.cos(a0)*c[1],c[0],Math.sin(a0)*c[1]],p1=[Math.cos(a1)*c[1],c[0],Math.sin(a1)*c[1]],ap=[0,c[2],0],ctr=[0,c[0]+.3,0];
        g.tri(p0,ap,p1,1,function(p){var l=Math.hypot(p[0],p[2]);if(l<.01)return [0,1,0];return [p[0]/l*.8,.6,p[2]/l*.8]});g.tri(p0,p1,ctr,1,function(){return [0,-1,0]})}});
      return {g:g.build(),H:H,R:3}}
    var DEFS=[fanPalm(),datePalm(),broadTree(),pine()];
    var CAPS=LITE?[280,80,130,100]:[440,150,170,160]; // desktop: fewer near palms and trees as meshes, now each tree is fuller (stays under 130,000 triangles)
    var tris=0;DEFS.forEach(function(d,k){tris+=d.g.attributes.position.count/3*CAPS[k]});stats.vegMeshTrisMax=tris;
    if(tris>130000)console.warn('landscape: vegetation mesh cap over budget',tris);
    DEFS.forEach(function(d,k){
      var idx=[];for(var i=0;i<N;i++)if(VEG[i][2]===k)idx.push(i);
      var cap=Math.min(CAPS[k],Math.max(1,idx.length)),ga=new Float32Array(cap*4),gb=new Float32Array(cap*4);
      var aA=new THREE.InstancedBufferAttribute(ga,4),aB=new THREE.InstancedBufferAttribute(gb,4);aA.setUsage(THREE.DynamicDrawUsage);aB.setUsage(THREE.DynamicDrawUsage);
      d.g.setAttribute('iA',aA);d.g.setAttribute('iB',aB);d.g.instanceCount=0;
      var m=shared(new THREE.ShaderMaterial({fog:true,side:THREE.DoubleSide,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uRef:{value:new THREE.Vector2(d.H,d.R)}}]),
        vertexShader:[VS_HEAD,'uniform vec2 uRef;attribute float aPart;varying vec3 vW;varying vec3 vN;varying float vPart;varying float vH;varying vec4 vB;',
          'void main(){vec3 base=vec3(iA.x,0.,-iA.y);float h=iA.z,r=iA.w,k=iB.x;',
          ' float px=sizePx(base+vec3(0.,iB.w,0.),h,r);float t=kThr(k);float grow=smoothstep(t,t*1.45,px);',
          ' vec3 sc=vec3(r/uRef.y,h/uRef.x,r/uRef.y);if(aPart<.5){sc.x=sc.z=mix(1.,sc.x,.5)*(k<1.5?1.:sc.y);}',
          ' vec3 p=position*sc;vec3 n=normal/sc;',
          ' if(aPart>.5&&k<1.5){float sw=sin(uTime*.7+iB.z*40.+p.x*.3)*.05*max(0.,length(p.xz)-.6);p.y+=sw;}',
          ' float an=iB.z*6.2832;float c=cos(an),s=sin(an);p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);n=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);',
          ' p.xz*=grow;p.y=mix(iB.w,p.y,grow);', // grows out of the sprite's crown centre
          ' vec3 w=base+p;vW=w;vN=normalize(n);vPart=aPart;vH=position.y/uRef.x;vB=iB;',
          ' vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;if(grow<.01)gl_Position=vec4(2.,2.,2.,1.);','#include <fog_vertex>','}'].join('\n'),
        fragmentShader:['#include <fog_pars_fragment>',GLG,ALB,'uniform float uWD;varying vec3 vW;varying vec3 vN;varying float vPart;varying float vH;varying vec4 vB;',
          'void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec2 p=vec2(vW.x,-vW.z);float k=vB.x,lit=vB.y,sd=vB.z,part=vPart;',
          ' vec3 alb=albOf(k,part,sd);',
          // leaf masses about 0.6 m and 0.25 m across, lighter where they bulge, dark gaps between; faded to the mean when sub-pixel
          ' if(part>.5&&part<1.5){float fw3=length(fwidth(vW));float cl=mix(lvn3(vW*1.7+sd*9.)*.65+lvn3(vW*4.2+7.)*.35,.5,smoothstep(.3,1.,fw3*1.7));alb*=.72+.56*cl;}',
          ' if(part<.5&&k>.5&&k<1.5){float dm=abs(fract(vW.y*2.4+atan(N.z,N.x)*1.1)-.5);alb*=.8+.4*smoothstep(.1,.3,dm);}', // date palm leaf-base scars
          ' vec3 gl=gLight(p);float ao=gAO(p).r;float up=N.y;',
          ' vec3 L=(uAmb*(.55+(k>1.5&&part>.5?.9:.45)*max(up,0.)+.12*max(-up,0.))+vec3(.05,.09,.18)*max(up,0.)*(part>.5?1.:.4))*(1.-.35*ao)+gl*(.3+.7*max(-up,0.)+.25*(1.-abs(up)))*exp(-vW.y/22.);',
          ' vec3 W=vec3(1.,.6,.3);',
          ' if(part<.5)L+=W*lit*(k<1.5?(3.2*exp(-vH*2.2)+.55):.6*exp(-vH*3.));', // up-lights at the foot: warm trunk
          ' else L+=W*lit*(k<1.5?(.35+2.4*max(-up,0.)+.6*(1.-abs(up))):(.15+.9*max(-up,0.)));', // lit underside of the fronds
          ' if(part>1.5)L+=W*lit*1.4;',
          ' vec3 c=alb*L*(1.-.5*uWD);','gl_FragColor=vec4(c,1.);','#include <fog_fragment>','#include <tonemapping_fragment>','}'].join('\n')}));
      m.uniforms.uThr=VU.uThr;['uLM','uAO','uLMBox','uLMS','uAmb'].forEach(function(kk){m.uniforms[kk]=VU[kk]});
      var mesh=noPick(new THREE.Mesh(d.g,m));mesh.frustumCulled=false;mesh.visible=false;mesh.name='veg-'+['fan','date','tree','pine'][k];mesh.onBeforeRender=sizeHook;group.add(mesh);
      // per-kind source arrays for the selection
      var n=idx.length,sx=new Float32Array(n),sy=new Float32Array(n),sz=new Float32Array(n),ss=new Float32Array(n),sr=new Float32Array(n);
      idx.forEach(function(i,j){var v=VEG[i];sx[j]=v[0];sy[j]=v[1];sz[j]=v[7];ss[j]=2*v[4];sr[j]=Math.max(v[3],v[4])+4});
      VEGLOD.kinds.push({k:k,idx:idx,n:n,cap:cap,ga:ga,gb:gb,aA:aA,aB:aB,g:d.g,mesh:mesh,x:sx,y:sy,z:sz,s:ss,r:sr,tris:d.g.attributes.position.count/3});
    });
    stats.vegKinds=VEGLOD.kinds.map(function(K){return K.n});
  })();
  var _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_lastCam=new Float64Array(17).fill(NaN);
  var VEG_THR=LITE?7:6;
  function vegSelect(cam){
    if(!VEGLOD||!cam||!cam.isPerspectiveCamera)return;
    var G=window.VX&&VX.ground;if(G&&G.amb&&VEGLOD.U.uAmb.value!==G.amb)VEGLOD.U.uAmb.value=G.amb;
    var e=cam.matrixWorld.elements,same=_lastCam[16]===U.uViewH.value*1000+cam.fov+U.uWD.value*.5;for(var i=0;i<16;i++)if(_lastCam[i]!==e[i])same=false;if(same)return;
    for(var i2=0;i2<16;i2++)_lastCam[i2]=e[i2];_lastCam[16]=U.uViewH.value*1000+cam.fov+U.uWD.value*.5;
    _pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);var PL=_fr.planes;
    var P=U.uViewH.value*.5/Math.tan(cam.fov*PI/360),cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,thrs=[0,0,0,0],tris=0;
    VEGLOD.kinds.forEach(function(K){var thr=VEG_THR*(1+2.5*U.uWD.value),cnt=0;
      for(var it=0;it<6;it++){cnt=0;var full=false;
        for(var j=0;j<K.n;j++){var x=K.x[j],y=K.z[j],z=-K.y[j],dx=x-cx,dy=y-cy,dz=z-cz,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;if(K.s[j]*P/d<thr)continue;
          var vis=true;for(var q=0;q<6;q++){var pl=PL[q];if(pl.normal.x*x+pl.normal.y*y+pl.normal.z*z+pl.constant<-K.r[j]){vis=false;break}}if(!vis)continue;
          if(cnt>=K.cap){full=true;break}var i3=K.idx[j];for(var c=0;c<4;c++){K.ga[cnt*4+c]=VEG[i3][c===0?0:c===1?1:c===2?3:4]}
          K.gb[cnt*4]=VEG[i3][2];K.gb[cnt*4+1]=VEG[i3][5];K.gb[cnt*4+2]=VEG[i3][6];K.gb[cnt*4+3]=VEG[i3][7];cnt++}
        if(!full)break;thr*=1.4}
      thrs[K.k]=thr;K.g.instanceCount=cnt;K.mesh.visible=cnt>0;tris+=cnt*K.tris;
      if(cnt){K.aA.updateRange.offset=0;K.aA.updateRange.count=cnt*4;K.aA.needsUpdate=true;K.aB.updateRange.offset=0;K.aB.updateRange.count=cnt*4;K.aB.needsUpdate=true}});
    for(var k=0;k<4;k++)if(!thrs[k])thrs[k]=VEG_THR*(1+2.5*U.uWD.value);
    VEGLOD.U.uThr.value.set(thrs[0],thrs[1],thrs[2],thrs[3]);stats.vegLiveTris=tris}

  yield;
  // ---- aircraft ----
  if(ON('airport')&&(GATES.length||PATHS)){(function(){
    var P=[],Nn=[],A=[];
    function tri(a,b,c,part,dbl){var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;
      [a,b,c].forEach(function(p){P.push(p[0],p[1],p[2]);Nn.push(nx/l,ny/l,nz/l);A.push(part)})}
    function quad(a,b,c,d,part){tri(a,b,c,part);tri(a,c,d,part)}
    // fuselage: hexagonal tube along x, nose +x
    var fr=2,fy=3.2,sides=6,x0=-18,x1=16;
    function ring(x,r,y){var o=[];for(var i=0;i<sides;i++){var a=i/sides*TAU+PI/6;o.push([x,y+Math.sin(a)*r,Math.cos(a)*r])}return o}
    var rA=ring(x0,fr,fy),rB=ring(x1,fr,fy),nose=[19.6,fy-.4,0],tail=[-23,fy+1.3,0];
    for(var i=0;i<sides;i++){var j=(i+1)%sides;quad(rA[i],rB[i],rB[j],rA[j],0);tri(rB[i],nose,rB[j],0);tri(rA[j],tail,rA[i],0)}
    // wings (low, swept, both faces)
    function plate(pts,part){tri(pts[0],pts[1],pts[2],part);tri(pts[0],pts[2],pts[3],part);tri(pts[0],pts[2],pts[1],part);tri(pts[0],pts[3],pts[2],part)}
    plate([[3,2.3,1.8],[-6.2,3.0,17.4],[-8.4,3.0,17.4],[-4,2.3,1.8]],1);plate([[3,2.3,-1.8],[-4,2.3,-1.8],[-8.4,3.0,-17.4],[-6.2,3.0,-17.4]],1);
    plate([[-15.5,4.2,.8],[-19.6,4.6,6.4],[-21,4.6,6.4],[-19.2,4.2,.8]],1);plate([[-15.5,4.2,-.8],[-19.2,4.2,-.8],[-21,4.6,-6.4],[-19.6,4.6,-6.4]],1);
    plate([[-14.2,5,0],[-19.4,11.6,0],[-21.4,11.6,0],[-21.2,5,0]],2);
    // engines
    [-5.8,5.8].forEach(function(z){var e0=2.8,e1=-1.6,r=.95,y=1.7;var q=[[0,r],[r,0],[0,-r],[-r,0]];for(var k=0;k<4;k++){var a=q[k],b=q[(k+1)%4];quad([e0,y+a[0],z+a[1]],[e1,y+a[0],z+a[1]],[e1,y+b[0],z+b[1]],[e0,y+b[0],z+b[1]],3)}});
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('aPart',new THREE.Float32BufferAttribute(A,1));
    var moving=PATHS?[[0,0],[0,.5],[1,.25]]:[];
    var stand=GATES.filter(function(gt){return !gt.gone}).length,n=stand+moving.length,mv=new Float32Array(n*4);
    var LIV=['#d8202a','#1d4fa0','#f2b632','#0f7d7a','#e5e7ea','#7a2a8c','#e0662a','#1a1a1a'].map(srgb);
    var m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.55,metalness:.1});
    m.onBeforeCompile=function(sh){sh.uniforms.uTime=U.uTime;sh.uniforms.uWD=U.uWD;sh.uniforms.uPathA={value:PATHS?PATHS.A:[new THREE.Vector4(),new THREE.Vector4()]};sh.uniforms.uPathB={value:PATHS?PATHS.B:[new THREE.Vector4(1,1,1,0),new THREE.Vector4(1,1,1,0)]};
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;\n'+GL_PATH+'\nattribute float aPart;attribute vec4 iMove;varying float vPart;varying float vY;')
        .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec2 lsF=vec2(1.,0.);float lsS=1.,lsAir=0.;vec3 lsC=vec3(0.);if(iMove.x>-.5){lsC=lsPath(iMove.x,iMove.y,lsF,lsS,lsAir);objectNormal=vec3(lsF.x,0.,lsF.y)*objectNormal.x+vec3(0.,1.,0.)*objectNormal.y+vec3(-lsF.y,0.,lsF.x)*objectNormal.z;}')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvPart=aPart;vY=position.y;if(iMove.x>-.5){vec3 q=transformed*lsS;transformed=lsC+vec3(lsF.x,0.,lsF.y)*q.x+vec3(0.,q.y,0.)+vec3(-lsF.y,0.,lsF.x)*q.z;}');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWD;varying float vPart;varying float vY;')
        .replace('#include <color_fragment>','vec3 liv=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\nliv=vColor;\n#endif\nfloat pp=vPart;diffuseColor.rgb=pp<.5?vec3(.62,.64,.68):pp<1.5?vec3(.42,.44,.48):pp<2.5?liv*.7:vec3(.3,.31,.34);')
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=(vPart>1.5&&vPart<2.5?liv*.55+vec3(.08):vec3(.035,.035,.04))+vec3(1.,.85,.6)*.04*smoothstep(4.,1.,vY);totalEmissiveRadiance*=1.-.7*uWD;diffuseColor.rgb*=1.-.7*uWD;')};
    m.customProgramCacheKey=function(){return 'ls-aircraft'};
    var mesh=new THREE.InstancedMesh(g,m,n),mt=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),ax=new THREE.Vector3(0,1,0),col=new THREE.Color();
    var i=0;GATES.forEach(function(gt){if(gt.gone){R();R();if(R()<.45)R();return}var ang=Math.atan2(gt.dy,gt.dx);q.setFromAxisAngle(ax,ang);var s=gt.s*(.95+R()*.1);sc.set(s,s,s);ps.set(gt.x,0,-gt.y);mt.compose(ps,q,sc);mesh.setMatrixAt(i,mt);
      col.copy(LIV[Math.floor(R()*LIV.length)]);mesh.setColorAt(i,col);mv[i*4]=-1;
      // lights: beacon on some, nav lights, tail logo light
      var fx=gt.dx,fy=gt.dy,rx=fy,ry=-fx; // right of the nose (data coords)
      function L(lx,ly,lz,c,sz,ty,a,b,cc){pt(gt.x+fx*lx*s+rx*lz*s,gt.y+fy*lx*s+ry*lz*s,ly*s,c,sz,ty,a,b,cc)}
      if(R()<.45)L(0,5.4,0,cmul(RED,1.6),2.6,1,R(),1.1,0);
      L(-7.4,3.1,-17.6,cmul(RED,.8),1.4);L(-7.4,3.1,17.6,cmul(GRN,.8),1.4);i++});
    moving.forEach(function(mvv,k){var i=stand+k;mt.identity();mesh.setMatrixAt(i,mt);col.copy(LIV[k%LIV.length]);mesh.setColorAt(i,col);mv[i*4]=mvv[0];mv[i*4+1]=mvv[1];
      // attached lights (type 4): landing lights, beacon, nav, tail strobe
      [[8,1.4,2.8,2,WHT,9],[8,1.4,-2.8,2,WHT,9],[0,5.4,0,1,RED,3],[-7.4,3.1,-17.6,0,RED,1.8],[-7.4,3.1,17.6,0,GRN,1.8],[-23,4.5,0,3,WHT,2.6]].forEach(function(L){pt(0,0,0,cmul(L[4],L[3]===2?2.4:1.6),L[5],4,mvv[1],mvv[0],L[3],L[0],L[1],L[2],0)})});
    g.setAttribute('iMove',new THREE.InstancedBufferAttribute(mv,4));mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    noPick(mesh);mesh.frustumCulled=false;mesh.name='aircraft';group.add(mesh);stats.aircraft=n;stats.aircraftTris=n*P.length/9;
  })();}

  yield;
  // ---- airfield surfaces outside the box (the ends of 1L and 1R) ----
  if(ON('airport')&&RWYS.length){(function(){
    var P=[],Q=[],I=[];
    function strip(a,b,w,kind){var L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return;var dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L,nx=-dy*w/2,ny=dx*w/2,o=P.length/3;
      [[a,-1,0],[a,1,0],[b,-1,L],[b,1,L]].forEach(function(v){P.push(v[0][0]+nx*v[1],.05,-(v[0][1]+ny*v[1]));Q.push(v[2],v[1]*w/2,kind,w/2)});I.push(o,o+2,o+1,o+1,o+2,o+3)}
    RWYS.forEach(function(r){if(!r.out)return;var L=Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1]);
      // draw only the outside part; u measured from the runway's own a-end so markings line up
      var f=r.out.from,t=r.out.to,sf=Math.hypot(f[0]-r.a[0],f[1]-r.a[1]),st=Math.hypot(t[0]-r.a[0],t[1]-r.a[1]);var a=sf<st?f:t,b=sf<st?t:f;var s0=Math.min(sf,st);
      var o=P.length/3;strip(a,b,r.w,1);for(var k=o;k<P.length/3;k++){Q[k*4]+=s0;Q[k*4+2]=1+L/100000}});
    APRON_OUT.forEach(function(p){var o=P.length/3;p.forEach(function(q){P.push(q[0],.04,-q[1]);Q.push(0,0,-1,0)});I.push(o,o+1,o+2,o,o+2,o+3)});
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aR',new THREE.Float32BufferAttribute(Q,4));g.setIndex(I);
    var m=new THREE.ShaderMaterial({fog:true,depthWrite:false,side:THREE.DoubleSide,extensions:{derivatives:true},uniforms:FOGU({}),
      vertexShader:['#include <fog_pars_vertex>','attribute vec4 aR;varying vec4 vR;void main(){vR=aR;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','varying vec4 vR;',GL_FOG,GL_TM,
        'float ls1(float a,float b,float x){return 1.-smoothstep(b,a,x);}float ln(float d,float w,float fw){float we=max(w,fw);return ls1(we,we*.4,abs(d))*w/we;}',
        'void main(){float u=vR.x,v=vR.y,k=vR.z,hw=vR.w;float fv=fwidth(v),fu=fwidth(u);vec3 c=vec3(.016,.016,.019);',
        ' if(k>.5){float L=(k-1.)*100000.;float e=min(u,L-u);c+=vec3(.5)*ln(abs(v)-(hw-1.),.45,fv)*.35;float dash=mix(step(fract(u/60.),.5),.5,clamp(fu/20.,0.,1.));c+=vec3(.5)*ln(v,.45,fv)*dash*.45;',
        '  float keys=step(e,45.)*step(6.,e)*step(.5,fract(v/3.6))*step(abs(v),hw-3.);c+=vec3(.45)*mix(keys,.25*step(e,45.),clamp(fv*2.,0.,1.));}',
        ' else if(k>-.5){c=vec3(.017,.017,.02)+vec3(.9,.75,.1)*ln(v,.2,fv)*.3;}else c=vec3(.022,.022,.026);',
        ' c=lsTM(c);','#ifdef USE_FOG',' c=mix(c,fogColor,lsFog(fogDepth));','#endif',' gl_FragColor=vec4(c,1.);}'].join('\n')});
    var mesh=noPick(new THREE.Mesh(g,m));mesh.renderOrder=-25;mesh.name='airfield';group.add(mesh);
  })();}

  yield;
  // ---- the point cloud ----
  if(PP.length){(function(){
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(PP,3));g.setAttribute('color',new THREE.Float32BufferAttribute(PC,3));g.setAttribute('aSize',new THREE.Float32BufferAttribute(PS,1));
    g.setAttribute('aT',new THREE.Float32BufferAttribute(PT,4));g.setAttribute('aM',new THREE.Float32BufferAttribute(PM,4));
    var m=shared(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,
      uniforms:FOGU({uMinPx:{value:1.7},uGain:{value:1.5},uFloor:{value:.42},uPathA:{value:PATHS?PATHS.A:[new THREE.Vector4(),new THREE.Vector4()]},uPathB:{value:PATHS?PATHS.B:[new THREE.Vector4(1,1,1,0),new THREE.Vector4(1,1,1,0)]}}),
      vertexShader:['#include <fog_pars_vertex>','uniform float uTime;uniform float uViewH;uniform float uDPR;uniform float uMinPx;uniform float uGain;uniform float uFloor;',GL_PATH,
        GL_WIDE,'attribute vec3 color;attribute float aSize;attribute vec4 aT;attribute vec4 aM;varying vec3 vC;varying float vK;',
        'void main(){vec3 p=position;float k=1.;float ty=aT.x;',
        ' if(ty>.5&&ty<1.5){float ph=fract(uTime/aT.z+aT.y);k=aT.w+(1.-aT.w)*smoothstep(0.,.03,ph)*(1.-smoothstep(.07,.16,ph));}',
        ' else if(ty>1.5&&ty<2.5){float ph=fract(uTime/aT.z-aT.y*.5);k=exp(-ph*28.)*1.5;}',
        ' else if(ty>2.5&&ty<3.5){float s=mod(uTime*aM.z+aT.y*aM.w,aM.w);p.xz+=aM.xy*s;k=smoothstep(0.,30.,s)*smoothstep(aM.w,aM.w-30.,s);}',
        ' else if(ty>3.5){vec2 f;float sc,air;vec3 c=lsPath(aT.z,aT.y,f,sc,air);p=c+vec3(f.x,0.,f.y)*aM.x+vec3(0.,aM.y,0.)+vec3(-f.y,0.,f.x)*aM.z;',
        '  float lk=aT.w;if(lk<.5)k=1.;else if(lk<1.5){float ph=fract(uTime/1.15+aT.y*7.);k=smoothstep(0.,.03,ph)*(1.-smoothstep(.07,.16,ph));}else if(lk<2.5)k=mix(.08,1.,air);else{float ph=fract(uTime/1.35+aT.y*3.);k=exp(-ph*40.)*1.6;}k*=sc;}',
        ' vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;',
        ' float px=aSize*projectionMatrix[1][1]*uViewH*.5/max(1.,-mvPosition.z);float ps=max(px,uMinPx*uDPR);gl_PointSize=ps;float r=px/ps;',
        ' vK=uGain*k*max(r*r,uFloor)*lsWide(vec2(p.x,-p.z));vC=color;if(k<.002)gl_PointSize=0.;',
        '#include <fog_vertex>','}'].join('\n'),
      fragmentShader:['#include <fog_pars_fragment>','varying vec3 vC;varying float vK;',GL_FOG,GL_TM,
        'void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q)*4.;if(d>1.)discard;float a=exp(-d*3.2)*(1.-d);vec3 c=lsTM(vC*vK*a);',
        '#ifdef USE_FOG',' c*=1.-lsFog(fogDepth)*.3;','#endif',' gl_FragColor=vec4(c,1.);}'].join('\n')}));
    var pts=noPick(new THREE.Points(g,m));pts.renderOrder=5;pts.frustumCulled=false;pts.onBeforeRender=sizeHook;pts.name='lights';group.add(pts);
    stats.points=PP.length/3;
  })();}

  stats.buildMs=Math.round(performance.now()-t0);
  group.traverse(function(o){noPick(o)});
  return {group:group,stats:stats,
    update:function(t,dt,camera){U.uTime.value=t||0;var V=window.VX||{},d=V.rig&&V.rig.dist!=null?V.rig.dist:(camera?camera.position.length():3000);U.uWD.value=(V.wide||0)*(1-sstep(6000,9000,d));U.uHK.value=Math.max(1,d/(V.HAZE_D0||9000))},
    lod:vegSelect,
    // helpers for tooling and tests
    groundY:groundY,urban:urban};
}

/* the same build, in one go or (steps) with a pause offered between parts, so the page stays alive while it runs */
function build(data,opts){var it=steps(data,opts),r;do r=it.next();while(!r.done);return r.value}
window.StripLandscape={build:build,steps:steps,version:1};
})();
