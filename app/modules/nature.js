/* Nature: trees and palms, parks, golf courses, sports fields with their floodlights, ponds, washes and swimming pools,
 * streamed from the map data for the whole region outside the Guide's own box. Builders: app/modules/nature.worker.js.
 * Engine: app/engine/core-guide.js on the Guide's scene. Materials follow app/base/LOOK.md: every surface is drawn as it looks
 * in sky light only (the Guide's numbers: its sky light, its ground light at the box edge, its lamp light map), and the
 * Guide's post pass adds the low sun, its shadows and the shaded sides afterwards. Trees cast real shadows: the 3D trees are
 * named context-... and the far crowns have a sun-facing stand-in on the shadow layer, as the Guide's own trees do.
 *
 * Draw calls (all on, whatever the number of tiles): ground chunks (one per 8 km square in view, usually 2 to 6), far
 * shapes (one per 16 km tile in view), far pools 1, ground glows 1, floodlight heads 1, tree crowns 1, crown shadow
 * stand-ins 1 (sun pass only), tree meshes 4 (fan palm, date palm, broad tree, pine).
 *
 * Shared light uniforms (nature.light, also VDM.natureLight), wired to the Guide's values at start:
 *   uSunDir (towards the sun, VX.sunDir: only used to aim the shadow stand-ins), uAmb (sky light on an up-facing surface),
 *   uGndL (the Guide's ground light at its box edge), uNight (how much artificial light shows: pools' underwater lamps,
 *   floodlights; 0 daylight, 1 night; at the Guide's sunset 0.3), uGuideBox (the Guide's box: nothing of this layer is drawn
 *   inside it), uFogD (the scene's fog density, for the additive glows).
 */
(function () {
  'use strict';
  VDM.use({ id: 'nature', stats: { calls: 0, tris: 0, trees: 0, pools: 0, lit: 0 },
    init: function (ctx) {
      var T = ctx.THREE, self = this, Q = ctx.quality, LOW = Q.tier === 'low' || !!Q.phone, W = '../modules/nature.worker.js';
      var VX = window.VX || {}, GG = VX.ground || null, SKY = VX.sky || null, D = ctx.DUSK;
      var GB = ctx.guideBox || { x0: -2203, z0: -4107, x1: 2203, z1: 4107 };
      var sun = VX.sunDir ? VX.sunDir.clone() : new T.Vector3(-0.84, 0.25, -0.485).normalize();
      var LU = self.light = VDM.natureLight = {
        uSunDir: { value: sun }, uNight: { value: ctx.query.has('night') ? +ctx.query.get('night') : 0.3 },
        uGndL: { value: new T.Vector3(0.26, 0.32, 0.46) }, uGuideBox: { value: new T.Vector4(GB.x0, GB.z0, GB.x1, GB.z1) },
        uTarget: { value: new T.Vector3() }, uNearR: { value: 5000 }, uViewH: { value: 900 }, uThr: { value: new T.Vector4(6, 6, 6, 6) },
        uFogD: { value: D.fogDensity || 0.000068 },
        // the mountains' long shadows (farview's regional sweep): plants and turf there lose the direct sun like the ground
        uShd: { value: null }, uShdO: { value: new T.Vector4(0, 0, 0, 0) }, uShdK: { value: 0.6 },
        uRn: { value: LOW ? 380 : 650 }   // the instanced bushes stand within this distance of the eye; the stipple beyond
      };
      var noShd = new T.DataTexture(new Uint8Array([0]), 1, 1, T.RedFormat); noShd.needsUpdate = true; LU.uShd.value = noShd;
      function wireShadow() { var S = ctx.farview && ctx.farview.shadow; if (S && LU.uShd.value !== S.texture) { LU.uShd.value = S.texture; LU.uShdO.value = S.origin.value; } }
      // the Guide's ground light: lamp light map (its box; outside it, its mean, "a lit city"), contact shading, sky light
      var GU = GG ? { uLM: { value: GG.lm }, uAO: { value: GG.ao }, uLMBox: { value: GG.box }, uLMS: { value: GG.lms }, uAmb: { value: GG.amb }, uCtxK: { value: 1 } }
        : { uAmb: { value: new T.Vector3(0.32, 0.43, 0.7) } };
      var GLSL_G = GG ? GG.glsl : 'uniform vec3 uAmb;vec3 gLight(vec2 p){return vec3(0.);}vec3 gLightB(vec2 p,float b){return vec3(0.);}vec4 gAO(vec2 p){return vec4(0.);}float gCtx(vec2 p){return 1.;}\n';
      /* outside the Guide's box its lamp light map has nothing to say, and the map's own rule there (js/strip.js gLight) repeats the box edge's nearest
         blurred value for ever outward: a bright spot on the edge lit a band of grass and trees for kilometres beyond it (the lawn by the art museum,
         2 km north of the box, glowed yellow-green). Here the edge's light fades within 150 m to the whole map's mean, "a lit city", the same everywhere */
      if (GG) GLSL_G += '\nvec3 nLight(vec2 p){vec2 q=max(max(uLMBox.xy-p,p-uLMBox.zw),0.);float far=smoothstep(0.,150.,length(q));vec3 m=textureLod(uLM,vec2(.5),20.).rgb*.8;return mix(gLight(p),m*m*uLMS,far);}\n#define gLight nLight\n';
      var GLSL_S = SKY ? SKY.glsl : 'vec3 skyLight(vec3 N){float up=clamp(N.y*.5+.5,0.,1.);return mix(vec3(.04,.045,.06),vec3(.32,.43,.7),up*up*(3.-2.*up));}vec3 skyRefl(vec3 R){return mix(vec3(.11,.13,.22),vec3(.03,.06,.19),smoothstep(0.,.5,R.y));}\n';
      /* the land layer's haze (farview: the Guide's valley haze, which thins round the point looked at and turns to the sky far off):
         the ground here takes the same haze as the land under it, so a park far off is the land's tone gone green, not a dark hole */
      var FU = (ctx.farview && ctx.farview.U) || {};
      var HZ = { uHazeC: FU.uHaze || { value: new T.Vector3(0.035, 0.048, 0.105) }, uHazeCW: FU.uHazeW || { value: new T.Vector3(0.05, 0.05, 0.075) },
        uHazeDist: FU.uHazeD || { value: 52000 }, uHazeK: FU.uHK || { value: 1 }, uHazeT: FU.uTgt || { value: new T.Vector2() },
        uHorC: FU.uHor || { value: new T.Vector3(0.055, 0.085, 0.215) }, uWarmC: FU.uWarm || { value: new T.Vector3(0.34, 0.16, 0.06) } };
      var SH = { uTime: ctx.uniforms.uTime, uCam: ctx.uniforms.uCam };
      for (var hk in HZ) SH[hk] = HZ[hk];
      for (var k in LU) SH[k] = LU[k]; for (var g in GU) SH[g] = GU[g];
      var root = new T.Group(); root.name = 'nature'; ctx.scene.add(root); self.root = root;
      /* a ShaderMaterial on the Guide's fog (its patched chunks link the warm haze by themselves) with the shared uniforms */
      function mat(o) {
        var u = T.UniformsUtils.merge([T.UniformsLib.fog, o.own || {}]); for (var k in SH) u[k] = SH[k];
        var m = new T.ShaderMaterial(Object.assign({ uniforms: u, fog: true, side: T.FrontSide }, o.opts || {}, { vertexShader: o.vs, fragmentShader: o.fs }));
        m.extensions = { derivatives: true, fragDepth: !!o.fragDepth }; return m;
      }

      /* ---------------- shader pieces ---------------- */
      var COMMON = [
        'uniform float uTime;uniform vec3 uCam;uniform vec3 uSunDir;uniform float uNight;uniform vec3 uGndL;uniform vec4 uGuideBox;uniform float uFogD;uniform sampler2D uShd;uniform vec4 uShdO;uniform float uShdK;',
        'float ridgeShd(vec2 w){if(uShdO.z<=0.)return 0.;vec2 su=(w-uShdO.xy)*uShdO.z;if(su.x<0.||su.y<0.||su.x>1.||su.y>1.)return 0.;return texture2D(uShd,su).r;}',
        'float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
        'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}',
        'float bn(vec2 p,float s,float fw){return mix(vn(p/s),.5,smoothstep(.15,.5,fw/s));}',
        'float ln(float d,float w,float fw){float we=max(w,fw);return (1.-smoothstep(we*.4,we,abs(d)))*w/we;}',
        'bool inGuide(vec2 p){return p.x>uGuideBox.x&&p.x<uGuideBox.z&&p.y>uGuideBox.y&&p.y<uGuideBox.w;}',
        // additive light does not fog to the fog colour: it fades (strip.js pointCloud)
        'float fogFade(float d){return 1.-smoothstep(0.,1.,1.-exp(-d*d*uFogD*uFogD));}'
      ].join('\n');
      var PIX = 'uniform float uViewH;float pxPerM(float d){return projectionMatrix[1][1]*uViewH*.5/max(d,1.);}';

      /* ---------------- the ground: golf, lawns, fields, ponds, pools, washes, floodlight poles ---------------- */
      var GROUND_VS = ['#include <fog_pars_vertex>', 'attribute vec4 aK;attribute vec4 aU;varying vec4 vK;varying vec4 vU;varying vec3 vW;',
        'void main(){vK=aK;vU=aU;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;',
        ' vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;',
        // each kind a level above the one it lies on (course < fairway < green, bunker < water): a depth bias, not a height
        ' float k=aK.x;float lv=k<.5?0.:k<1.5?1.:k<3.5?2.:k<4.5?0.:k<6.5?1.:k<8.5?3.:k<9.5?2.:k<10.5?1.:k<12.5?0.:k<13.5?2.:k<14.5?2.:k<15.5?0.:k<16.5?1.:k<17.5?2.:aK.y>.5?2.:1.;',
        ' gl_Position.z-=lv*4e-6*gl_Position.w;', '#include <fog_vertex>', '}'].join('\n');
      var GROUND_FS = ['#include <fog_pars_fragment>', COMMON, GLSL_G, GLSL_S, 'uniform vec3 uTarget;uniform float uNearR;varying vec4 vK;varying vec4 vU;varying vec3 vW;',
        'uniform vec3 uHazeC;uniform vec3 uHazeCW;uniform float uHazeDist;uniform float uHazeK;uniform vec2 uHazeT;uniform vec3 uHorC;uniform vec3 uWarmC;',
        'void main(){',
        ' vec2 p=vec2(vW.x,-vW.z);if(inGuide(vW.xz))discard;',
        // near tiles and far tiles share one dithered seam round the view target, so each pixel is drawn once
        ' float dt=length(vW.xz-uTarget.xz),th=uNearR*(.9+.1*hh(floor(vW.xz/3.)));',
        '#ifdef FAR', ' if(dt<th)discard;', '#else', ' if(dt>th)discard;', '#endif',
        ' float k=vK.x,fw=length(fwidth(vW.xz));float dc=length(vW-uCam);vec3 alb=vec3(.1);vec3 E=vec3(0.);bool flat3=true;vec3 N=vec3(0.,1.,0.);',
        ' if(k<.5||(k>14.5&&k<16.5)){', // golf: rough round the holes; old courses grass edge to edge, desert courses ribbons through the desert
        '  float sw=fract((p.x*.8+p.y*.6)/11.);float s=mix(smoothstep(.45,.55,sw)*(1.-smoothstep(.95,1.,sw)),.5,smoothstep(.2,.5,fw/11.));',
        '  float fv=bn(p+vec2(37.,11.),70.,fw)*.75+bn(p,24.,fw)*.25;float fwy=smoothstep(.42,.58,fv);bool proc=vK.y>.5&&k<.5;float r=proc?1.-fwy:1.;',
        '  float edgeN=bn(p+vec2(13.,71.),9.,fw)*.6+bn(p,3.,fw)*.4;',
        '  if(k>14.5){if(vK.y<.25+.5*edgeN)discard;}',   // the collar round a mapped fairway, with a ragged outer edge
        '  else if(vK.z>.5){if(!proc)discard;if(fv<.3+.14*edgeN)discard;}',   // a desert course: the desert shows between the holes
        '  vec3 fair=vec3(.045,.078,.03)*(.84+.32*s),rough=vec3(.042,.062,.03);',
        '  alb=mix(fair,rough,r)*(.86+.28*bn(p,9.,fw))*(.95+.1*bn(p+3.,2.5,fw));',
        '  alb=mix(alb,vec3(.085,.075,.05),.45*smoothstep(.72,.85,bn(p+vec2(5.,77.),30.,fw))*r);',
        // past the distance where the real trees have gone, their mass stays along the rough as darker clumps
        '  float tf=smoothstep(2600.,4200.,dc);float cl=smoothstep(.55,.68,bn(p+vec2(91.,13.),12.,fw*.5))*smoothstep(.3,.55,r);alb*=1.-.5*tf*cl;',
        ' }else if(k<2.5){', // mapped fairway and green: mown stripes along the hole, greens finer and brighter
        '  float a=vK.y;vec2 d=vec2(cos(a),-sin(a));float per=k<1.5?11.:3.;float sw=fract(dot(p,d)/per);',
        '  float s=mix(smoothstep(.45,.55,sw)*(1.-smoothstep(.95,1.,sw)),.5,smoothstep(.2,.5,fw/per));',
        '  alb=(k<1.5?vec3(.045,.078,.03):vec3(.048,.085,.032))*(.84+.32*s)*(.93+.14*bn(p,7.,fw));',
        ' }else if(k<3.5){', // bunker: pale raked sand
        '  alb=vec3(.46,.42,.35)*(.92+.16*bn(p,1.5,fw));',
        ' }else if(k<4.5){', // park and lawn: the Guide's lawn (planted beds only in small gardens)
        '  float bed=smoothstep(.55,.62,bn(p+vec2(5.,9.),16.,fw))*(1.-vK.y);alb=mix(vec3(.04,.07,.028),vec3(.06,.05,.038),bed)*(.86+.28*bn(p,4.,fw))*(.92+.16*bn(p+9.,30.,fw));',
        ' }else if(k<5.5){', // sports field: sunlit turf and its markings first; the floodlights only just on at sunset
        '  float sport=vK.y,lit=vK.z;vec2 q=vU.xy;float L=vU.z,Wd=vU.w;float fq=max(fwidth(q.x),fwidth(q.y));float lw=.09;float m=0.;',
        '  bool dia=(sport>2.5&&sport<3.5)||(sport>9.5&&sport<10.5);float sw=fract(q.x/(dia?6.:9.));float s=mix(step(.5,sw),.5,smoothstep(.3,.8,fq/4.));',
        '  alb=vec3(.043,.075,.029)*(.86+.28*s)*(.94+.12*bn(p,6.,fw));',
        '  if(sport>.5&&sport<2.5){float hl=L*.5-4.,hw=Wd*.5-3.;',
        '   m=max(ln(abs(q.x)-hl,lw,fq)*step(abs(q.y),hw+lw),ln(abs(q.y)-hw,lw,fq)*step(abs(q.x),hl+lw));',
        '   if(sport<1.5){m=max(m,ln(q.x,lw,fq)*step(abs(q.y),hw));m=max(m,ln(length(q)-9.15,lw,fq));',
        '    float bx=hl-16.5;m=max(m,ln(abs(q.x)-bx,lw,fq)*step(abs(q.y),20.2)*step(bx,abs(q.x)+lw));m=max(m,ln(abs(q.y)-20.2,lw,fq)*step(bx,abs(q.x)));}',
        '   else{float y5=hl/11.;m=max(m,ln(fract(q.x/y5+.5)-.5,lw/y5,fq/y5)*step(abs(q.x),hl-y5*.9)*step(abs(q.y),hw));',
        '    float ez=step(hl-y5,abs(q.x))*step(abs(q.x),hl);alb=mix(alb,vec3(.035,.05,.11),.35*ez);}}',
        '  else if(dia){', // ball diamond: Q from home plate along the axis to second base; softball: 60 foot bases (two thirds of 90) and no grass in the infield
        '   float sc=sport>9.5?.667:1.;vec2 Q=q/sc;float fQ=fq/sc,r=length(Q),an=abs(atan(Q.y,Q.x));',
        '   float inf=step(length(Q-vec2(18.4,0.)),29.)*step(an,.8)+step(r,4.);float grassIn=step(abs(Q.x-19.4)+abs(Q.y),17.4)*step(sport,9.5);',
        '   vec3 dirt=vec3(.25,.13,.07)*(.9+.2*bn(p,2.,fw));alb=mix(alb,dirt,clamp(inf-grassIn,0.,1.));',
        '   m=max(m,ln((abs(q.y)-q.x)*.7071,lw*1.4,fq)*step(0.,q.x)*step(length(q),vU.z*.98));',
        '   alb=mix(alb,dirt*1.15,1.-smoothstep(2.4,2.6+fQ,length(Q-vec2(18.4,0.))));',
        '  }else if(sport>8.5&&sport<9.5){alb=vec3(.22,.165,.115)*(.86+.28*bn(p,2.5,fw));', // boules, horseshoes, a riding ring: plain earth
        '  }else if(sport>7.5&&sport<8.5){alb=vec3(.105,.105,.108)*(.92+.16*bn(p,3.,fw));', // a hard court whose sport the data does not name (or a half court): no lines of any sport
        '  }else if(sport>3.5){', // tennis, basketball, pickleball, volleyball (its surface is not in the data: one plain tone), beach volleyball (sand)
        '   bool ten=sport<4.5,bas=!ten&&sport<5.5,pic=sport>5.5&&sport<6.5,bea=sport>10.5;',
        '   vec3 inC=ten||pic?vec3(.03,.065,.15):bas?vec3(.11,.065,.04):bea?vec3(.36,.31,.225):vec3(.17,.155,.13),outC=ten||pic?vec3(.03,.085,.05):bas?vec3(.06,.06,.065):inC;',
        '   float cw=ten?10.97:bas?15.:pic?6.1:bea?8.:9.,cl=ten?23.77:bas?28.:pic?13.41:bea?16.:18.;float nC=max(1.,floor(Wd/(cw+(pic?3.:5.))+.3));float pitch=Wd/nC;float qy=mod(q.y+Wd*.5,pitch)-pitch*.5;',
        '   cl=min(cl,L-.3);cw=min(cw,pitch-.2);',
        '   float inside=step(abs(q.x),cl*.5)*step(abs(qy),cw*.5);alb=mix(outC,inC,inside)*(.92+.16*bn(p,3.,fw));',
        '   m=max(ln(abs(q.x)-cl*.5,.05,fq)*step(abs(qy),cw*.5),ln(abs(qy)-cw*.5,.05,fq)*step(abs(q.x),cl*.5));',
        '   if(ten){m=max(m,ln(abs(qy)-4.115,.05,fq)*step(abs(q.x),cl*.5));m=max(m,ln(abs(q.x)-6.4,.05,fq)*step(abs(qy),4.115));m=max(m,ln(qy,.05,fq)*step(abs(q.x),6.4));m=max(m,ln(q.x,.08,fq)*step(abs(qy),cw*.5+.9)*.6);}',
        '   else if(bas){m=max(m,ln(q.x,.05,fq)*step(abs(qy),cw*.5));m=max(m,ln(length(vec2(abs(q.x)-cl*.5,qy))-6.75,.05,fq)*step(abs(q.x),cl*.5));}',
        '   else if(pic){m=max(m,ln(abs(q.x)-2.13,.05,fq)*step(abs(qy),cw*.5));m=max(m,ln(qy,.05,fq)*step(2.13,abs(q.x))*step(abs(q.x),cl*.5));m=max(m,ln(q.x,.08,fq)*step(abs(qy),cw*.5)*.6);}',
        '   else{m=max(m,ln(q.x,.08,fq)*step(abs(qy),cw*.5)*.6);if(!bea)m=max(m,ln(abs(q.x)-3.,.05,fq)*step(abs(qy),cw*.5));}',
        '  }',
        '  alb=mix(alb,vec3(.5,.5,.47),m*.9);',
        '  float fall=1.-.25*smoothstep(.3,1.,max(abs(q.x)/max(L*.5,1.),abs(q.y)/max(Wd*.5,1.)));if(dia)fall=1.-.3*smoothstep(.5,1.,length(q)/max(L,1.));',
        '  E=alb*lit*uNight*uNight*fall*vec3(.95,.98,1.)*5.;',
        ' }else if(k<6.5){', // running track: rubber lanes round the infield; the infield is left to what is mapped there
        '  vec2 q=vU.xy;float L=vU.z,Wd=vU.w,R=Wd*.5,a=max(L*.5-R,0.);float dd=length(vec2(max(abs(q.x)-a,0.),q.y))-R;float fq=max(fwidth(q.x),fwidth(q.y));',
        '  if(dd<-10.)discard;alb=vec3(.22,.075,.05)*(.92+.16*bn(p,2.,fw));float lane=fract(-dd/1.22);alb=mix(alb,vec3(.5),ln(lane-.5,.04,fq/1.22)*(1.-smoothstep(.2,.6,fq))*.8);',
        ' }else if(k<7.5){', // pond: the Guide's lake: still dark water mirroring the sky glow, a few glints where ripples catch it
        '  vec3 V=normalize(cameraPosition-vW);float cv=clamp(V.y,0.,1.);float fr=.02+.98*pow(1.-cv,5.);',
        '  float rip=bn(vec2(p.x*.7,p.y*1.6)+uTime*vec2(.3,.1),5.,fw)-.5;vec3 sky=skyRefl(reflect(-V,vec3(0.,1.,0.)))*.9;',
        '  float gk=hh(floor(p/2.5)+floor(uTime*1.5));float re=max(.5,fw);vec2 f=(fract(p/2.5)-.5)*2.5;',
        '  alb=vec3(0.);E=vec3(.002,.003,.008)+sky*fr*(1.+.5*rip)+vec3(.012,.018,.026)*(.6+.4*vK.y);',
        '  E=max(E,vec3(.026,.034,.048)*smoothstep(1500.,5000.,dc));',   // from afar a pond reads as dark slate water, not a hole
        ' }else if(k<8.5){', // swimming pool: the Guide's pool (resortkit WATER): brighter at the walls, moving caustics
        '  vec3 col=vec3(.05,.745,.63);float t=uTime;vec2 q=p+vK.z*40.;',
        '  float c1=sin(q.x*1.6+t*1.2+sin(q.y*1.2+t*.7)*1.3),c2=sin(q.y*1.8-t*1.+sin(q.x*1.1-t*.5)*1.3);',
        '  float ca=pow(1.-abs(c1*c2),5.);ca=mix(ca,.28,smoothstep(.25,.9,fwidth(q.x*1.7)));float edge=1.-smoothstep(0.,1.,vK.y);',
        '  vec3 deep=col*vec3(.09,.3,.42),lite=mix(col,vec3(.78,1.,.96),.3);float lamp=vn(q/8.+3.)*.6+.4*vn(q/2.6);',
        '  vec3 w=mix(deep,lite,.03+.28*ca*(.5+lamp)+.6*edge*edge+.22*lamp*lamp);w=mix(vec3(dot(w,vec3(.3,.55,.15))),w,.82);',
        '  alb=vec3(.005,.02,.025);E=w*.62;',
        ' }else if(k<9.5){', // pool coping: the Guide's pale trim
        '  alb=vec3(.34,.315,.28)*(.9+.2*bn(p,.8,fw));E=vec3(.91,.88,.82)*.035;',
        ' }else if(k<10.5){', // wash: concrete channel (walls, a dark low-flow line) or a sandy desert wash
        '  float x=vK.y;if(vK.z<.5){float wall=smoothstep(.78,.92,abs(x));alb=mix(vec3(.2,.195,.185),vec3(.13,.125,.12),wall)*(.9+.2*bn(p,6.,fw));',
        '   alb=mix(alb,vec3(.06,.058,.055),(1.-smoothstep(.04,.1+fw/max(vK.w,1.),abs(x)))*.8);}',
        '  else{float e2=smoothstep(.55,1.,abs(x)+(bn(p,5.,fw)-.5)*.5);if(e2>.98)discard;alb=mix(vec3(.4,.34,.26),vec3(.36,.3,.24),e2)*(.9+.2*bn(p,3.,fw));}',
        ' }else if(k<11.5){', // floodlight pole: painted steel
        '  alb=vec3(.16,.16,.17);N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,cameraPosition-vW)<0.)N=-N;flat3=false;',
        ' }else if(k<12.5){', // floodlight head: the lamps, only just on at sunset
        '  alb=vec3(.05);E=vec3(1.,.98,.92)*(.15+uNight*6.);flat3=false;',
        ' }else if(k>17.5){', // a play area: one plain soft surface (buff, no pattern: the data gives no colour) inside a pale kerb
        '  alb=vK.y>.5?vec3(.27,.26,.245):vec3(.235,.17,.115)*(.94+.12*bn(p,1.5,fw));',
        ' }else if(k>16.5){', // a park path: pale concrete with clean edges; where the data says unpaved, packed tan earth with ragged ones
        '  float av=abs(vK.y);if(vK.z>.5&&av>.72+.5*(bn(p,1.6,fw)-.25))discard;',
        '  alb=vK.z>.5?vec3(.235,.185,.13)*(.88+.24*bn(p,2.5,fw)):vec3(.25,.242,.228)*(.92+.16*bn(p,4.,fw))*(1.-.18*smoothstep(.86,1.,av)*(1.-smoothstep(.2,.8,fw)));',
        ' }else if(k>15.5){', // a park lawn's worn edge: thin dry grass and bare patches along paths and kerbs
        '  float wv=vK.y+(bn(p,4.,fw)-.5)*.5;if(wv<.35)discard;alb=mix(vec3(.04,.07,.028),vec3(.11,.1,.075),smoothstep(.35,1.,wv)*(.6+.4*bn(p+7.,2.,fw)));',
        ' }else if(k>13.5&&k<14.5){', // cart path: pale concrete
        '  alb=vec3(.27,.26,.245)*(.92+.16*bn(p,4.,fw));',
        ' }else{', // pond shore: damp ground going down to the water
        '  alb=mix(vec3(.1,.095,.086),vec3(.05,.05,.045),vK.y)*(.9+.2*bn(p,2.,fw));',
        ' }',
        // from a few km out turf reads as one dark muted green (irrigated grass at sunset): darker than the town round it, never black;
        // mottled by fairways, tree clumps and water at the scale that still shows (the detailed look above is kept close in)
        ' float grass=(k<2.5||(k>14.5&&k<16.5)||(k>3.5&&k<5.5))?1.:0.;float fdk=smoothstep(2500.,7000.,dc)*grass;',
        ' if(fdk>0.){float mv=bn(p+vec2(71.,19.),190.,fw)*.6+bn(p+vec2(-13.,5.),70.,fw)*.4;float tc=smoothstep(.56,.7,bn(p+vec2(91.,13.),40.,fw*.5));',
        '  vec3 fa=vec3(.07,.112,.05)*(.84+.32*mv)*(1.-.22*tc)*mix(1.,1.6,smoothstep(10000.,40000.,dc));alb=mix(alb,fa,fdk);}',   // (lifted far off, where the land round it gets more of the sun pass than turf this dark does)
        ' vec3 L=flat3?uGndL+gLight(p)*1.15*gCtx(p):skyLight(N)*.9;',
        ' vec3 c=alb*L*(1.-uShdK*ridgeShd(vW.xz))+E;',
        // alpha: flat things on the ground write under .75 (the sun pass reads them as ground, never as a roof); poles 1
        ' gl_FragColor=vec4(c,flat3?.5:1.);',
        '#ifdef USE_FOG', '#ifdef FOG_EXP2', ' gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,(1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth))*.6);', '#endif', '#endif',
        '#include <tonemapping_fragment>',
        // the land layer's valley haze, after tone mapping as it does it: grows with distance, kept clear round the point looked at
        // and round the Guide's box, and far off turns to the sky at the horizon
        ' {float ce=dc/max(uHazeK,1.);vec2 gq=vec2(vW.x,vW.z);float db=length(max(max(uGuideBox.xy-gq,gq-uGuideBox.zw),0.));',
        '  float hz=(1.-exp(-ce*ce/(uHazeDist*uHazeDist)))*smoothstep(1500.,9000.,min(db,length(gq-uHazeT)*.7));',
        '  vec2 hd=normalize(gq-uCam.xz+1e-3);float west=max(0.,-hd.x),east=max(0.,hd.x);vec3 sk=uHorC*(1.+.5*west*west)+uWarmC*(pow(west,2.2)+.3+.3*east);',
        '  float fz=smoothstep(15000.,46000.,ce);vec3 hzc=mix(mix(uHazeC,uHazeCW,.5),sk,fz);hz=max(hz,fz*.94);gl_FragColor.rgb=mix(gl_FragColor.rgb,hzc,hz);}',
        '}'].join('\n');
      function groundMat(far) { return mat({ vs: GROUND_VS, fs: GROUND_FS, opts: { defines: far ? { FAR: 1 } : {}, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 } }); }
      var gMat = groundMat(false), fMat = groundMat(true);

      /* ---------------- instanced: far pools, glows on the ground, floodlight heads ---------------- */
      function quadGeo(attrs, faceUp) {
        var g = new T.InstancedBufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(faceUp ? [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1] : [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
        g.setIndex(faceUp ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
        attrs.forEach(function (a) { var at = new T.InstancedBufferAttribute(new Float32Array(a[1]), a[1]); at.setUsage(T.DynamicDrawUsage); g.setAttribute(a[0], at); });
        g.instanceCount = 0; return g;
      }
      var BIAS = '';
      // far pools: a turquoise speck at least most of a pixel across, its light kept to the pool's real share of the pixel
      var poolMat = mat({ opts: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor },
        vs: ['#include <fog_pars_vertex>', COMMON, PIX, 'attribute vec4 iP;attribute vec4 iS;varying vec2 vQ;varying float vA;varying float vE;',
          'void main(){vec3 c=iP.xyz;float d=length(c-uCam);float ppm=pxPerM(d);float s=min(iS.x,iS.y)*ppm;float g=max(1.,.75/max(s,1e-4));',
          ' float a=iS.z;vec2 q=position.xz*iS.xy*g;vec4 w=vec4(c+vec3(q.x*cos(a)-q.y*sin(a),0.,q.x*sin(a)+q.y*cos(a)),1.);vQ=position.xz;' + BIAS,
          ' vA=smoothstep(2200.,3000.,d)*(1.-smoothstep(16000.,26000.,d))*(inGuide(c.xz)?0.:1.);vE=max(1./(g*g),.25);',
          ' vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;if(vA<.003)gl_Position=vec4(2.,2.,2.,1.);', '#include <fog_vertex>', '}'].join('\n'),
        fs: ['#include <fog_pars_fragment>', 'varying vec2 vQ;varying float vA;varying float vE;',
          'void main(){vec2 q=abs(vQ);float r=length(max(q-.6,0.))/.4;float a=1.-smoothstep(.6,1.,r);if(a<.01)discard;',
          ' vec3 c=vec3(.05,.745,.63)*.62*mix(vec3(.6,.75,.8),vec3(1.),.6)*vE;gl_FragColor=vec4(c,a*vA);', '#include <fog_fragment>', '#include <tonemapping_fragment>', '}'].join('\n') });
      var poolGeo = quadGeo([['iP', 4], ['iS', 4]], true), poolMesh = new T.Mesh(poolGeo, poolMat); poolMesh.frustumCulled = false; poolMesh.renderOrder = 2; poolMesh.name = 'nature-pools-far'; root.add(poolMesh);
      // glows: the water's light on the deck round a pool; a floodlit field's spill on the ground (additive, scaled by uNight)
      var glowMat = mat({ opts: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, fog: false },
        vs: [COMMON, 'attribute vec4 iP;attribute vec4 iS;attribute vec4 iC;varying vec2 vQ;varying vec4 vC;varying float vF;varying float vT;',
          'void main(){vec3 c=iP.xyz;float a=iP.w;vec2 q=position.xz*iS.xy;vec4 w=vec4(c+vec3(q.x*cos(a)-q.y*sin(a),0.,q.x*sin(a)+q.y*cos(a)),1.);' + BIAS,
          ' float d=length(c-uCam);vT=iS.w;vF=(iS.w<.5?1.-smoothstep(5000.,9000.,d):1.-smoothstep(18000.,30000.,d))*(inGuide(c.xz)?0.:1.)*fogFade(d);vQ=position.xz;vC=iC;',
          ' gl_Position=projectionMatrix*viewMatrix*w;if(vF<.003)gl_Position=vec4(2.,2.,2.,1.);}'].join('\n'),
        fs: [COMMON, 'varying vec2 vQ;varying vec4 vC;varying float vF;varying float vT;',
          'void main(){float r2=dot(vQ,vQ);if(r2>1.)discard;float g=vT<.5?exp(-r2*4.)*(1.-r2):(exp(-r2*2.2)*(1.-r2*r2));',
          ' gl_FragColor=vec4(vC.rgb*vC.a*g*vF*(vT<.5?.5+uNight:uNight*uNight*3.),1.);', '#include <tonemapping_fragment>', '}'].join('\n') });
      var glowGeo = quadGeo([['iP', 4], ['iS', 4], ['iC', 4]], true), glowMesh = new T.Mesh(glowGeo, glowMat); glowMesh.frustumCulled = false; glowMesh.renderOrder = 3; glowMesh.name = 'nature-glows'; root.add(glowMesh);
      // floodlight heads from afar: a point at least a pixel and a half across, faint at sunset (the bloom does the rest at night)
      var headMat = mat({ opts: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, fog: false },
        vs: [COMMON, PIX, 'attribute vec4 iP;attribute vec4 iC;varying vec2 vQ;varying vec3 vC;',
          'void main(){vec3 c=iP.xyz;float d=length(c-uCam);float ppm=pxPerM(d);float r=max(1.6*iP.w,1.6/ppm);vec4 mv=viewMatrix*vec4(c,1.);mv.xy+=position.xy*r;',
          ' float e=min(1.,(1.6*iP.w*ppm)/1.6);float f=(1.-smoothstep(22000.,34000.,d))*(inGuide(c.xz)?0.:1.)*smoothstep(500.,1400.,d)*fogFade(d);',
          ' vC=iC.rgb*(2.5+5.*e)*max(e,.35)*uNight*uNight*1.5*f;vQ=position.xy;gl_Position=projectionMatrix*mv;if(f<.003||uNight<.01)gl_Position=vec4(2.,2.,2.,1.);}'].join('\n'),
        fs: ['varying vec2 vQ;varying vec3 vC;', 'void main(){float r2=dot(vQ,vQ);if(r2>1.)discard;gl_FragColor=vec4(vC*exp(-r2*3.),1.);', '#include <tonemapping_fragment>', '}'].join('\n') });
      var headGeo = quadGeo([['iP', 4], ['iC', 4]], false), headMesh = new T.Mesh(headGeo, headMat); headMesh.frustumCulled = false; headMesh.renderOrder = 4; headMesh.name = 'nature-heads'; root.add(headMesh);

      /* ---------------- ground tiles, merged into 8 km chunks (one draw per chunk) ---------------- */
      var chunks = {}, groundTiles = {}, instDirty = false, chunkDirty = {};
      function kxz(t) { return [t.kx || t.k, t.kz || t.k]; }
      function chunkKey(t) { return (t.x >> 2) + '/' + (t.y >> 2); }
      function onGround(tile, d) {
        var s = kxz(tile), kx = s[0], kz = s[1], km = (kx + kz) / 2, rec = { tile: tile, mesh: d.mesh || null, pools: null, glows: null, heads: null };
        function conv(src, stride, sc) { var o = new Float32Array(src.length); for (var i = 0; i < src.length; i += stride) { o[i] = tile.wx + src[i] * kx; o[i + 1] = src[i + 1]; o[i + 2] = tile.wz + src[i + 2] * kz; for (var j = 3; j < stride; j++) o[i + j] = src[i + j] * (sc[j] ? km : 1); } return o; }
        if (d.pools) rec.pools = conv(d.pools, 8, { 4: 1, 5: 1 });
        if (d.glows) rec.glows = conv(d.glows, 11, { 4: 1, 5: 1 });
        if (d.heads) rec.heads = conv(d.heads, 9, {});
        if (d.stats && ctx.query.has('log')) console.log('nature tile ' + tile.key + ' ' + JSON.stringify(d.stats));
        groundTiles[tile.key] = rec; chunkDirty[chunkKey(tile)] = 1; instDirty = true;
        var token = new T.Group(); token.name = 'nature-ground-token'; token.userData.rec = rec; return token;
      }
      /* kept tiles (app/engine/tiles.js): out of the chunk while hidden, back with the same record */
      function showGround(tile, o) { if (!o.userData.rec) return; groundTiles[tile.key] = o.userData.rec; chunkDirty[chunkKey(tile)] = 1; instDirty = true; }
      /* a tile built again (its cleared ground changed) puts its new record in before the old one is taken away, and taking the old one
         away used to drop the new one with it: grass, trees and pools gone from that tile. It shows on phones, where models are built
         as the view comes near them, and on computers too, most when the page starts slowly (measured 2026-12-23, Strip view, page opened in a
         hidden tab: 28% of the ground pieces and 73% of the desert plants left), so a record is only dropped by its own token. */
      function stale(list, tile, o) { return !!o && !!o.userData.rec && list[tile.key] !== o.userData.rec; }
      function offGround(tile, o) { if (!groundTiles[tile.key] || stale(groundTiles, tile, o)) return; delete groundTiles[tile.key]; chunkDirty[chunkKey(tile)] = 1; instDirty = true; }
      /* a tile's blocks (nature.worker.js byBlock) as they lie in its 8 km chunk: moved by the tile's place, their indices by what lies before
         them. A chunk is drawn block by block, only those in view (VDM.drawCells, app/modules/buildings.js; &cells=0 whole) */
      var CELLS = !!VDM.drawCells && ctx.query.get('cells') !== '0';
      function moveCells(all, cells, first, t, s, ox, oz) { if (cells) for (var i = 0; i < cells.length; i += 9) all.push(cells[i] + first, cells[i + 1], 0,
        t.wx + cells[i + 3] * s[0] - ox, cells[i + 4], t.wz + cells[i + 5] * s[1] - oz, t.wx + cells[i + 6] * s[0] - ox, cells[i + 7], t.wz + cells[i + 8] * s[1] - oz); }
      function rebuildChunk(ck) {
        var c = chunks[ck], list = [];
        for (var key in groundTiles) { var r = groundTiles[key]; if (r.mesh && chunkKey(r.tile) === ck) list.push(r); }
        if (c) { root.remove(c); c.geometry.dispose(); delete chunks[ck]; }
        if (!list.length) return;
        var nv = 0, ni = 0; list.forEach(function (r) { nv += r.mesh.position.length / 3; ni += r.mesh.index.length; });
        var P = new Float32Array(nv * 3), A = new Float32Array(nv * 4), UV = new Float32Array(nv * 4), I = new Uint32Array(ni), o = 0, oi = 0, CL = [];
        var q = ck.split('/'), ct = ctx.geo.tile(12, +q[0], +q[1]), ox = ct.wx, oz = ct.wz;
        list.forEach(function (r) {
          var m = r.mesh, t = r.tile, s = kxz(t), n = m.position.length / 3, sp = m.position;
          for (var i = 0; i < n; i++) { P[(o + i) * 3] = t.wx + sp[i * 3] * s[0] - ox; P[(o + i) * 3 + 1] = sp[i * 3 + 1]; P[(o + i) * 3 + 2] = t.wz + sp[i * 3 + 2] * s[1] - oz; }
          A.set(m.aK, o * 4); UV.set(m.aU, o * 4);
          for (var j = 0; j < m.index.length; j++) I[oi + j] = m.index[j] + o;
          moveCells(CL, m.cells, oi, t, s, ox, oz); o += n; oi += m.index.length;
        });
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aK', new T.BufferAttribute(A, 4)); g.setAttribute('aU', new T.BufferAttribute(UV, 4));
        g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); if (VX.freeGeo) VX.freeGeo(g);
        var mesh = new T.Mesh(g, gMat); mesh.position.set(ox, 0, oz); mesh.name = 'nature-chunk:' + ck; mesh.updateMatrixWorld(true); if (CELLS) VDM.drawCells(mesh, CL); root.add(mesh); chunks[ck] = mesh;
      }
      function setInst(geo, name, arr) { var a = geo.attributes[name]; if (a.array.length < arr.length) { var na = new T.InstancedBufferAttribute(new Float32Array(Math.ceil(arr.length * 1.3)), a.itemSize); na.setUsage(T.DynamicDrawUsage); geo.setAttribute(name, na); a = na; } a.array.set(arr); a.updateRange.offset = 0; a.updateRange.count = arr.length; a.needsUpdate = true; }
      function rebuildInstances() {
        var nP = 0, nG = 0, nH = 0, lit = 0, key, r;
        for (key in groundTiles) { r = groundTiles[key]; if (r.pools) nP += r.pools.length / 8; if (r.glows) nG += r.glows.length / 11; if (r.heads) nH += r.heads.length / 9; }
        var iP = new Float32Array(nP * 4), iS = new Float32Array(nP * 4), gP = new Float32Array(nG * 4), gS = new Float32Array(nG * 4), gC = new Float32Array(nG * 4), hP = new Float32Array(nH * 4), hC = new Float32Array(nH * 4), p = 0, q = 0, h = 0;
        for (key in groundTiles) {
          r = groundTiles[key];
          // pools: iP (x, y, z, seed), iS (half length, half width, angle, area)
          if (r.pools) for (var i = 0; i < r.pools.length; i += 8, p++) { var a = r.pools; iP[p * 4] = a[i]; iP[p * 4 + 1] = a[i + 1]; iP[p * 4 + 2] = a[i + 2]; iP[p * 4 + 3] = a[i + 3]; iS[p * 4] = a[i + 4]; iS[p * 4 + 1] = a[i + 5]; iS[p * 4 + 2] = a[i + 6]; iS[p * 4 + 3] = a[i + 7]; }
          // glows: iP (x, y, z, angle), iS (rx, rz, 0, type), iC (r, g, b, intensity)
          if (r.glows) for (var j = 0; j < r.glows.length; j += 11, q++) { var G = r.glows; gP[q * 4] = G[j]; gP[q * 4 + 1] = G[j + 1]; gP[q * 4 + 2] = G[j + 2]; gP[q * 4 + 3] = G[j + 3]; gS[q * 4] = G[j + 4]; gS[q * 4 + 1] = G[j + 5]; gS[q * 4 + 3] = G[j + 10]; gC[q * 4] = G[j + 6]; gC[q * 4 + 1] = G[j + 7]; gC[q * 4 + 2] = G[j + 8]; gC[q * 4 + 3] = G[j + 9]; if (G[j + 10] > 0.5) lit++; }
          if (r.heads) for (var m = 0; m < r.heads.length; m += 9, h++) { var H = r.heads; hP[h * 4] = H[m]; hP[h * 4 + 1] = H[m + 1]; hP[h * 4 + 2] = H[m + 2]; hP[h * 4 + 3] = H[m + 3]; hC[h * 4] = H[m + 4]; hC[h * 4 + 1] = H[m + 5]; hC[h * 4 + 2] = H[m + 6]; hC[h * 4 + 3] = 1; }
        }
        setInst(poolGeo, 'iP', iP); setInst(poolGeo, 'iS', iS); poolGeo.instanceCount = nP;
        setInst(glowGeo, 'iP', gP); setInst(glowGeo, 'iS', gS); setInst(glowGeo, 'iC', gC); glowGeo.instanceCount = nG;
        setInst(headGeo, 'iP', hP); setInst(headGeo, 'iC', hC); headGeo.instanceCount = nH;
        self.stats.pools = nP; self.stats.lit = lit;
      }
      function groundRange(v) { return Math.max(LOW ? 3000 : 3500, Math.min(LOW ? 4000 : 7000, v.dist * 0.55 + 2500)); }
      ctx.tiles.addLayer({ id: 'nature-ground', source: 'omt', zoom: 14, range: groundRange, maxTiles: LOW ? 24 : 64, usesMask: true,
        worker: { script: W, fn: 'nature-ground' }, params: { phone: LOW, cells: CELLS }, onTile: onGround, onRemove: offGround, onHide: offGround, onShow: showGround });
      ctx.tiles.addLayer({ id: 'nature-far', source: 'omt', zoom: 11, range: LOW ? 22000 : 32000, maxTiles: 16, ground: true, groundZoom: 11, usesMask: true,
        worker: { script: W, fn: 'nature-far' }, onRemove: function (t, o) { o.geometry.dispose(); },
        onTile: function (tile, d) { if (!d.mesh) return null; var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(d.mesh.position, 3)); g.setAttribute('aK', new T.BufferAttribute(d.mesh.aK, 4)); g.setAttribute('aU', new T.BufferAttribute(d.mesh.aU, 4)); g.setIndex(new T.BufferAttribute(d.mesh.index, 1)); g.computeBoundingSphere(); var m = new T.Mesh(g, fMat); m.name = 'nature-far'; return m; } });

      /* ---------------- trees ---------------- */
      // the Guide's tree shapes (js/landscape.js): fan palm, date palm, broad canopy tree, pine; aPart 0 trunk, 1 leaves, 2 skirt
      var TAU = Math.PI * 2, RG = (function () { var a = 77; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
      function Geo() { this.P = []; this.Nn = []; this.Q = []; }
      Geo.prototype.tri = function (a, b, c, part, nrm) { var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
        var s = this; [a, b, c].forEach(function (p, i) { s.P.push(p[0], p[1], p[2]); var n = nrm ? nrm(p, i) : [nx / l, ny / l, nz / l]; s.Nn.push(n[0], n[1], n[2]); s.Q.push(part); }); };
      Geo.prototype.quad = function (a, b, c, d, part, nrm) { this.tri(a, b, c, part, nrm); this.tri(a, c, d, part, nrm); };
      Geo.prototype.tube = function (rings, sides, part, rot) { var s = this; rot = rot || 0; function P(y, r, i) { var a = i / sides * TAU + rot; return [Math.cos(a) * r, y, Math.sin(a) * r]; } function rn(p) { var l = Math.hypot(p[0], p[2]) || 1; return [p[0] / l, 0.08, p[2] / l]; }
        for (var j = 1; j < rings.length; j++) for (var i = 0; i < sides; i++) { var a = P(rings[j - 1][0], rings[j - 1][1], i), b = P(rings[j - 1][0], rings[j - 1][1], i + 1), c = P(rings[j][0], rings[j][1], i + 1), d = P(rings[j][0], rings[j][1], i); s.quad(a, d, c, b, part, rn); } };
      Geo.prototype.build = function () { var g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.Nn, 3)); g.setAttribute('aPart', new T.Float32BufferAttribute(this.Q, 1)); return g; };
      function add(v, s, a) { return [v[0] + s[0] * a, v[1] + s[1] * a, v[2] + s[2] * a]; }
      function fanPalm() { var g = new Geo(), H = 18; g.tube([[0, 0.4], [1, 0.26], [H - 2.2, 0.19]], 6, 0); g.tube([[H - 3, 0.24], [H - 0.7, 0.55]], 6, 2, 0.4);
        var top = [0, H - 0.5, 0]; for (var f = 0; f < 16; f++) { var az = f / 16 * TAU * 2.618 + RG() * 0.3, el = f < 3 ? 1.05 : f < 7 ? 0.45 : f < 12 ? 0.05 : -0.5; el += (RG() - 0.5) * 0.25; var ce = Math.cos(el), dir = [Math.cos(az) * ce, Math.sin(el), Math.sin(az) * ce], side = [-Math.sin(az), 0, Math.cos(az)];
          var b0 = add(top, dir, 1.05); b0[1] -= 0.1; var pl = add(top, side, 0.06), pr = add(top, side, -0.06); g.tri(pl, add(b0, side, -0.06), add(b0, side, 0.06), 1); g.tri(pl, pr, add(b0, side, -0.06), 1);
          var R0 = 1.75, dr = 0.35 + 0.45 * Math.max(0, -el) + 0.25 * (1 - Math.abs(el)); var rim = [-1.2, -0.6, 0, 0.6, 1.2].map(function (t) { var p = add(add(b0, dir, Math.cos(t) * R0), side, Math.sin(t) * R0); p[1] -= dr * (0.55 + 0.6 * Math.abs(t)) * R0 * 0.6; return p; });
          for (var k = 0; k < 4; k++) g.tri(b0, rim[k], rim[k + 1], 1); }
        return { g: g.build(), H: H, R: 2.8 }; }
      function datePalm() { var g = new Geo(), H = 9; g.tube([[0, 0.55], [0.7, 0.44], [H - 1.1, 0.4], [H - 0.4, 0.62], [H, 0.3]], 7, 0);
        var top = [0, H - 0.15, 0]; for (var f = 0; f < 15; f++) { var az = f / 15 * TAU * 2.618 + RG() * 0.25, el = f < 3 ? 1.05 : f < 8 ? 0.45 : -0.05; el += (RG() - 0.5) * 0.25; var hz = [Math.cos(az), 0, Math.sin(az)], side = [-Math.sin(az), 0, Math.cos(az)], L = 4.1 + RG() * 0.6;
          var sp = [0, 0.5, 1].map(function (t) { var p = add(top, hz, L * t * Math.cos(el * 0.85)); p[1] += L * t * Math.sin(el) - 1.5 * L * 0.3 * t * t; return p; }); var w = [0.12, 0.62, 0.08];
          for (var j = 1; j < 3; j++) for (var s = -1; s <= 1; s += 2) { var a = sp[j - 1], b = sp[j]; var la = add(a, side, w[j - 1] * s), lb = add(b, side, w[j] * s); la[1] += w[j - 1] * 0.35; lb[1] += w[j] * 0.35; if (s > 0) g.quad(a, la, lb, b, 1); else g.quad(a, b, lb, la, 1); } }
        return { g: g.build(), H: H, R: 4.2 }; }
      function broadTree() { var g = new Geo(), H = 9; g.tube([[0, 0.26], [3.4, 0.17]], 5, 0);
        var IC = [new T.IcosahedronGeometry(1, 0).attributes.position, new T.IcosahedronGeometry(1, 1).attributes.position];
        [[0, 6.1, 0, 2.5, 1], [1.6, 5.4, 0.8, 1.9, 0], [-1.5, 5.6, -0.9, 2, 0], [0.4, 5, -1.7, 1.8, 0], [-0.7, 5.1, 1.6, 1.8, 0], [0.2, 7.2, 0.3, 1.6, 0]].forEach(function (L, li) { var seed = li * 3.1, ip = IC[L[4]];
          for (var i = 0; i < ip.count; i += 3) { var vs = []; for (var k = 0; k < 3; k++) { var x = ip.getX(i + k), y = ip.getY(i + k), z = ip.getZ(i + k), n = 1 + 0.18 * Math.sin(x * 3.1 + seed) * Math.cos(z * 2.7 - seed) + 0.1 * Math.sin(y * 4 + seed); vs.push([L[0] + x * L[3] * n, L[1] + y * L[3] * n * 0.82, L[2] + z * L[3] * n]); }
            g.tri(vs[0], vs[1], vs[2], 1, function (p) { var dx = p[0] - L[0] * 0.6, dy = (p[1] - 5.4) * 1.2, dz = p[2] - L[2] * 0.6, l = Math.hypot(dx, dy, dz) || 1; return [dx / l, dy / l, dz / l]; }); } });
        return { g: g.build(), H: H, R: 4 }; }
      function pine() { var g = new Geo(), H = 13, S = 9; g.tube([[0, 0.3], [H - 1, 0.1]], 5, 0);
        [[3, 3, 7.6], [5.2, 2.5, 9.6], [7.4, 1.9, 11.4], [9.4, 1.2, H]].forEach(function (c) { for (var i = 0; i < S; i++) { var a0 = i / S * TAU, a1 = (i + 1) / S * TAU, p0 = [Math.cos(a0) * c[1], c[0], Math.sin(a0) * c[1]], p1 = [Math.cos(a1) * c[1], c[0], Math.sin(a1) * c[1]], ap = [0, c[2], 0], ctr = [0, c[0] + 0.3, 0];
          g.tri(p0, ap, p1, 1, function (p) { var l = Math.hypot(p[0], p[2]); if (l < 0.01) return [0, 1, 0]; return [p[0] / l * 0.8, 0.6, p[2] / l * 0.8]; }); g.tri(p0, p1, ctr, 1, function () { return [0, -1, 0]; }); } });
        return { g: g.build(), H: H, R: 3 }; }

      // the Guide's albedos (landscape.js): the grey olive of desert-city trees, warm trunks; shrubs a dusty olive
      var ALB = 'vec3 albOf(float k,float part,float sd){vec3 a;if(part<.5)a=k<.5?vec3(.15,.11,.075):k<1.5?vec3(.19,.145,.095):vec3(.07,.055,.04);' +
        'else if(part<1.5)a=k<.5?vec3(.074,.1,.054):k<1.5?vec3(.084,.1,.058):k<2.5?vec3(.07,.1,.052):k<3.5?vec3(.05,.084,.05):k<4.5?vec3(.078,.082,.056):k<5.5?vec3(.07,.084,.05):vec3(.082,.094,.06);else a=vec3(.16,.12,.07);' +
        'return a*(.82+.36*fract(sd*13.7));}\n' +
        'float lh3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}\n' +
        'float lvn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(lh3(i),lh3(i+vec3(1.,0.,0.)),f.x),mix(lh3(i+vec3(0.,1.,0.)),lh3(i+vec3(1.,1.,0.)),f.x),f.y),' +
        'mix(mix(lh3(i+vec3(0.,0.,1.)),lh3(i+vec3(1.,0.,1.)),f.x),mix(lh3(i+vec3(0.,1.,1.)),lh3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}\n';
      // per instance: iA (x, y, z, height), iB (kind, radius, seed, lit). Crown centre height by kind
      var VHEAD = [COMMON, PIX, 'uniform vec4 uThr;attribute vec4 iA;attribute vec4 iB;',
        'float kThr(float k){return k<.5?uThr.x:k<1.5?uThr.y:k<2.5?uThr.z:k<3.5?uThr.w:4.;}',
        'float crownY(float k,float h,float r){return k<.5?h-1.2:k<1.5?h-.6:k<2.5?h*.62:k<3.5?h*.55:k<4.5?r*.55:k<5.5?h*.78:h*.5;}',
        // near detail: full inside 2.5 km, gone by 4 km (each tree at its own distance in that band); shrubs sooner
        'float keepD(float k,float d,float s){return k>3.5?1.:1.-smoothstep(2300.+700.*s,2900.+1100.*s,d);}'].join('\n');

      var MAXS = LOW ? 11000 : 40000, CAPS = LOW ? [140, 60, 170, 90, 60] : [440, 150, 420, 220, 200];
      var sprA = new Float32Array(MAXS * 4), sprB = new Float32Array(MAXS * 4);
      function instAttr(arr) { var a = new T.InstancedBufferAttribute(arr, 4); a.setUsage(T.DynamicDrawUsage); return a; }
      var sA = instAttr(sprA), sB = instAttr(sprB);
      // crowns as camera-facing discs with a leafy edge (the Guide's canopy sprites), drawn as domes in the depth buffer so the
      // Guide's sun pass lights them on the sun's side and shades the other, as it does a real crown
      var spGeo = new T.InstancedBufferGeometry(); spGeo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); spGeo.setIndex([0, 1, 2, 0, 2, 3]);
      spGeo.setAttribute('iA', sA); spGeo.setAttribute('iB', sB); spGeo.instanceCount = 0;
      var spMat = mat({ fragDepth: true, own: { uP: { value: new T.Matrix4() }, uNoDome: { value: ctx.query.get('pdbg') === '4' ? 1 : 0 } },
        vs: ['#include <fog_pars_vertex>', VHEAD, 'uniform float uNoDome;varying vec2 vQ;varying vec4 vB;varying vec2 vP;varying float vG;varying vec3 vC;varying float vRad;varying float vPull;',
          'void main(){vec3 base=iA.xyz;float h=iA.w,k=iB.x,r=iB.y;float d=length(base-uCam);vec3 cc=base+vec3(0.,crownY(k,h,r),0.);',
          ' float rpx=r*pxPerM(length(cc-uCam));float t=kThr(k);float keep=((k>3.5&&k<4.5)||k>5.5?1.:1.-smoothstep(t,t*1.45,rpx))*keepD(k,d,iB.z);',
          ' float g=max(1.,.95/max(rpx,1e-4));vec4 mvPosition=viewMatrix*vec4(cc,1.);vC=mvPosition.xyz;vRad=r*g*keep*(k<1.5?1.:1.06);',
          ' mvPosition.xy+=position.xy*vRad*(k>3.5?vec2(1.,.75):vec2(1.));',
          ' vQ=position.xy;vB=iB;vG=g;vP=vec2(cc.x,-cc.z);',
          ' gl_Position=projectionMatrix*mvPosition;vPull=1.;',
          ' if(keep<.01||inGuide(base.xz))gl_Position=vec4(2.,2.,2.,1.);', '#include <fog_vertex>', '}'].join('\n'),
        fs: ['#include <fog_pars_fragment>', COMMON, GLSL_G, ALB, 'varying vec2 vQ;varying vec4 vB;varying vec2 vP;varying float vG;varying vec3 vC;varying float vRad;varying float vPull;uniform mat4 uP;uniform float uNoDome;',
          'void main(){float k=vB.x,lit=vB.y*0.+vB.w,sd=vB.z;float r=length(vQ);',
          // palms: a star of fronds; trees: a cloud-like edge of leaf masses (three scales), not a regular polygon
          ' float an=atan(vQ.y,vQ.x);float e=k<1.5?.5+.5*sin(an*7.+sd*40.):.5+.25*sin(an*3.+sd*40.)+.15*sin(an*7.+sd*23.)+.1*sin(an*13.+sd*11.);',
          ' float lob=1.-(k<1.5?.22:.2)*e*step(vG,1.5);if(r>lob)discard;',
          ' vec3 gl=gLight(vP);vec3 alb=albOf(k,1.,sd);float top=vQ.y*.5+.5;',
          ' if(k>1.5)alb*=mix(.78+.44*lvn3(vec3(vQ*2.6,sd*50.)),1.,smoothstep(1.2,2.,vG));',
          ' vec3 L=uAmb*(.65+.45*top)+vec3(.05,.09,.18)*top+gl*(.55-.3*top)+vec3(1.,.6,.3)*lit*uNight*(k<1.5?2.2:.8)*(1.-top)*(.4+.6*r);',
          ' vec3 c=alb*L*(.85+.25*r);',
          ' vec3 gnd=vec3(.1,.098,.092)*(uAmb+gl);c=mix(gnd,c,1./vG);c*=1.-uShdK*ridgeShd(vec2(vP.x,-vP.y));',
          // the dome: the crown's front surface, so the depth (and the sun pass after it) sees a ball, not a card
          ' float zr=sqrt(max(1.-r*r,0.))*vRad*(k<1.5?.55:.9)*step(vG,1.5);vec4 cp=uP*vec4((vC+vec3(vQ*vRad,zr))*vPull,1.);gl_FragDepthEXT=uNoDome>.5?gl_FragCoord.z:cp.z/cp.w*.5+.5;',
          ' gl_FragColor=vec4(c,1.);', '#include <fog_fragment>', '#include <tonemapping_fragment>', '}'].join('\n') });
      spMat.uniforms.uP.value = ctx.camera.projectionMatrix;
      if (ctx.query.get('pdbg') === '2') spMat.depthTest = false;
      var spMesh = new T.Mesh(spGeo, spMat); spMesh.frustumCulled = false; spMesh.name = 'nature-tree-crowns'; root.add(spMesh);
      // the crowns' shadows: each crown as a lobed disc facing the sun at its true size and height, drawn only into the sun's
      // shadow maps (the Guide's veg-casters, js/landscape.js)
      var csGeo = new T.InstancedBufferGeometry(); csGeo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); csGeo.setIndex([0, 1, 2, 0, 2, 3]);
      csGeo.setAttribute('iA', sA); csGeo.setAttribute('iB', sB); csGeo.instanceCount = 0;
      var csMat = new T.ShaderMaterial({ side: T.DoubleSide, fog: false, uniforms: { uSun: LU.uSunDir, uGuideBox: LU.uGuideBox },
        vertexShader: ['uniform vec3 uSun;uniform vec4 uGuideBox;attribute vec4 iA;attribute vec4 iB;varying vec2 vQ;varying vec2 vB;',
          'float crownY(float k,float h,float r){return k<.5?h-1.2:k<1.5?h-.6:k<2.5?h*.62:k<3.5?h*.55:k<4.5?r*.55:k<5.5?h*.78:h*.5;}',
          'void main(){vec3 S=normalize(uSun);vec3 U=normalize(cross(S,vec3(0.,1.,0.)));vec3 V=cross(U,S);float r=iB.y,k=iB.x;',
          ' vec3 cc=iA.xyz+vec3(0.,crownY(k,iA.w,r),0.)-S*r*1.1;vec3 w=cc+U*position.x*r*(k<1.5?.85:1.)+V*position.y*r*(k<1.5?.6:k>2.5?1.6:1.05);',
          ' vQ=position.xy;vB=iB.xz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);',
          ' if(k>3.5||(iA.x>uGuideBox.x&&iA.x<uGuideBox.z&&iA.z>uGuideBox.y&&iA.z<uGuideBox.w))gl_Position=vec4(2.,2.,2.,1.);}'].join('\n'),
        fragmentShader: ['varying vec2 vQ;varying vec2 vB;',
          'void main(){float k=vB.x,an=atan(vQ.y,vQ.x),r=length(vQ);',
          ' float lob=k<1.5?.55+.45*pow(.5+.5*cos(an*8.+vB.y*40.),2.):.86+.14*sin(an*5.+vB.y*40.);if(r>lob)discard;gl_FragColor=vec4(0.,0.,0.,1.);}'].join('\n') });
      var csMesh = new T.Mesh(csGeo, csMat); csMesh.frustumCulled = false; csMesh.name = 'nature-veg-casters'; csMesh.userData.casts = true; csMesh.layers.set(VX.SHADOW_LAYER != null ? VX.SHADOW_LAYER : 4); root.add(csMesh);
      // real meshes per kind, grown in from the crown as the tree gets bigger on screen; named context-... so they cast
      // Joshua tree: ref height 6, radius 1.8. A shaggy trunk, three or four arms, each ending in a spiky ball of leaves
      function joshua() { var g = new Geo(), H = 6; g.tube([[0, 0.28], [2.6, 0.22]], 5, 0);
        function arm(a, b, r) { var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz), ux = dx / l, uy = dy / l, uz = dz / l, px = -uz, pz = ux, pl = Math.hypot(px, pz) || 1; px /= pl; pz /= pl;
          var qx = uy * pz, qy = uz * px - ux * pz, qz = -uy * px, S = 4;
          for (var i = 0; i < S; i++) { var a0 = i / S * TAU, a1 = (i + 1) / S * TAU; function P(c, an) { return [c[0] + (px * Math.cos(an) + qx * Math.sin(an)) * r, c[1] + qy * Math.sin(an) * r, c[2] + (pz * Math.cos(an) + qz * Math.sin(an)) * r]; }
            g.quad(P(a, a0), P(a, a1), P(b, a1), P(b, a0), 0, function (p) { return [p[0] - a[0], 0.2, p[2] - a[2]]; }); } }
        var IC = new T.IcosahedronGeometry(1, 0).attributes.position, ends = [];
        [[0.2, 4.6, 0.1], [1.4, 4.1, 0.6], [-1.2, 4.3, -0.5], [0.3, 3.6, -1.3]].forEach(function (b, i) { var a = [0, 2.4 + i * 0.12, 0]; arm(a, b, 0.14); ends.push(b); });
        ends.forEach(function (c, ci) { for (var i = 0; i < IC.count; i += 3) { var vs = []; for (var k = 0; k < 3; k++) { var x = IC.getX(i + k), y = IC.getY(i + k), z = IC.getZ(i + k), sp = 0.55 + 0.25 * Math.abs(Math.sin(i * 1.7 + k * 2.1 + ci)); vs.push([c[0] + x * sp, c[1] + y * sp * 1.1, c[2] + z * sp]); }
          g.tri(vs[0], vs[1], vs[2], 1, function (p) { var l = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) || 1; return [(p[0] - c[0]) / l, (p[1] - c[1]) / l, (p[2] - c[2]) / l]; }); } });
        return { g: g.build(), H: H, R: 1.8 }; }
      var DEFS = [fanPalm(), datePalm(), broadTree(), pine(), joshua()], KINDS = [];
      DEFS.forEach(function (d, k) {
        var cap = CAPS[k], ga = new Float32Array(cap * 4), gb = new Float32Array(cap * 4), aA = instAttr(ga), aB = instAttr(gb);
        d.g.setAttribute('iA', aA); d.g.setAttribute('iB', aB); d.g.instanceCount = 0;
        var m = mat({ own: { uRef: { value: new T.Vector2(d.H, d.R) } }, opts: { side: T.DoubleSide },
          vs: ['#include <fog_pars_vertex>', VHEAD, 'uniform vec2 uRef;attribute float aPart;varying vec3 vW;varying vec3 vN;varying float vPart;varying float vH;varying vec4 vB;',
            'void main(){vec3 base=iA.xyz;float h=iA.w,k=iB.x,r=iB.y;vec3 cc=base+vec3(0.,crownY(k,h,r),0.);',
            ' float rpx=r*pxPerM(length(cc-uCam));float t=kThr(k);float grow=smoothstep(t,t*1.45,rpx)*keepD(k,length(base-uCam),iB.z);',
            ' vec3 sc=vec3(r/uRef.y,h/uRef.x,r/uRef.y);if(aPart<.5){sc.x=sc.z=mix(1.,sc.x,.5)*(k<1.5?1.:sc.y);}',
            ' vec3 p=position*sc;vec3 n=normal/sc;',
            ' if(aPart>.5&&k<1.5){float sw=sin(uTime*.7+iB.z*40.+p.x*.3)*.05*max(0.,length(p.xz)-.6);p.y+=sw;}',
            ' float an=iB.z*6.2832;float c=cos(an),s=sin(an);p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);n=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);',
            ' p.xz*=grow;p.y=mix(cc.y-base.y,p.y,grow);',
            ' vec3 w=base+p;vW=w;vN=normalize(n);vPart=aPart;vH=position.y/uRef.x;vB=iB;',
            ' vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;if(grow<.01||inGuide(base.xz))gl_Position=vec4(2.,2.,2.,1.);', '#include <fog_vertex>', '}'].join('\n'),
          fs: ['#include <fog_pars_fragment>', COMMON, GLSL_G, ALB, 'varying vec3 vW;varying vec3 vN;varying float vPart;varying float vH;varying vec4 vB;',
            'void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec2 p=vec2(vW.x,-vW.z);float k=vB.x,lit=vB.w,sd=vB.z,part=vPart;',
            ' vec3 alb=albOf(k,part,sd);',
            ' if(part>.5&&part<1.5){float fw3=length(fwidth(vW));float cl=mix(lvn3(vW*1.7+sd*9.)*.65+lvn3(vW*4.2+7.)*.35,.5,smoothstep(.3,1.,fw3*1.7));alb*=.72+.56*cl;}',
            ' if(part<.5&&k>.5&&k<1.5){float dm=abs(fract(vW.y*2.4+atan(N.z,N.x)*1.1)-.5);alb*=.8+.4*smoothstep(.1,.3,dm);}',
            // the Guide's tree light (landscape.js): sky light from above, lamp light from below, contact shade at the foot
            ' vec3 gl=gLight(p);float ao=gAO(p).r;float up=N.y;',
            ' vec3 L=(uAmb*(.55+(k>1.5&&part>.5?.9:.45)*max(up,0.)+.12*max(-up,0.))+vec3(.05,.09,.18)*max(up,0.)*(part>.5?1.:.4))*(1.-.35*ao)+gl*(.3+.7*max(-up,0.)+.25*(1.-abs(up)))*exp(-vW.y/22.);',
            ' vec3 Wm=vec3(1.,.6,.3);',
            ' if(part<.5)L+=Wm*lit*uNight*(k<1.5?(3.2*exp(-vH*2.2)+.55):.6*exp(-vH*3.));',
            ' else L+=Wm*lit*uNight*(k<1.5?(.35+2.4*max(-up,0.)+.6*(1.-abs(up))):(.15+.9*max(-up,0.)));',
            ' if(part>1.5)L+=Wm*lit*uNight*1.4;',
            ' vec3 c=alb*L*(1.-uShdK*ridgeShd(vW.xz));gl_FragColor=vec4(c,1.);', '#include <fog_fragment>', '#include <tonemapping_fragment>', '}'].join('\n') });
        var mesh = new T.Mesh(d.g, m); mesh.frustumCulled = false; mesh.visible = false; mesh.name = 'context-nature-' + ['fan', 'date', 'tree', 'pine', 'joshua'][k]; root.add(mesh);
        KINDS.push({ cap: cap, ga: ga, gb: gb, aA: aA, aB: aB, g: d.g, mesh: mesh, tris: d.g.attributes.position.count / 3 });
      });


      /* ---------------- desert plants: one field for the whole region ----------------
         A 4.5 m grid in world metres; each cell holds at most one plant, chosen by an integer hash of the cell that this file
         computes the same way in JavaScript (the instanced bushes near the eye) and in the cover shader (the stipple and its
         long shadows farther out, then the average tone). The plant grid of each tile (nature-plants) says how likely a plant
         is there (R), how much it is a wash (G), a riverside thicket (B) or Joshua tree country (A). */
      var PC = 4.5, BUSH_MAX = LOW ? 7000 : 20000, RN0 = LOW ? 380 : 650, bushArr = new Float32Array(BUSH_MAX * 8), plantTiles = {}, plantsDirty = false;
      function ph(x) { x = (x ^ (x >>> 16)) >>> 0; x = Math.imul(x, 0x7feb352d) >>> 0; x = (x ^ (x >>> 15)) >>> 0; x = Math.imul(x, 0x846ca68b) >>> 0; x = (x ^ (x >>> 16)) >>> 0; return x; }
      function pr(cx, cz, k) { var a = (Math.imul((cx + 1048576) >>> 0, 1664525) + Math.imul((cz + 1048576) >>> 0, 1013904223) + Math.imul(k, 2654435761 | 0)) >>> 0; return (ph(a) >>> 8) / 16777216; }
      var PLANT_GLSL = ['uint ph(uint x){x^=x>>16u;x*=0x7feb352du;x^=x>>15u;x*=0x846ca68bu;x^=x>>16u;return x;}',
        'float pr(ivec2 c,uint k){uint a=uint(c.x+1048576)*1664525u+uint(c.y+1048576)*1013904223u+k*2654435761u;return float(ph(a)>>8u)/16777216.;}'].join('\n');
      /* one plant from a cell and its grid values: [present, x, z, kind, radius, height, near-distance factor] */
      function plantAt(cx, cz, g) {
        var d = g[0] / 255, wash = g[1] / 255, rip = g[2] / 255, jos = g[3] / 255, de = Math.min(0.7, d * (1 + 0.5 * wash));
        if (pr(cx, cz, 0) >= de) return null;
        var x = (cx + 0.5) * PC + (pr(cx, cz, 1) - 0.5) * PC * 0.7, z = (cz + 0.5) * PC + (pr(cx, cz, 2) - 0.5) * PC * 0.7, t = pr(cx, cz, 3), u = pr(cx, cz, 4), kind, r, h;
        if (t < jos * 0.05) { kind = 5; r = 1.6 + 0.6 * u; h = 4.5 + 2.5 * u; }
        else if (t < jos * 0.15) { kind = 6; r = 0.7 + 0.3 * u; h = 1.3 + 0.6 * u; }
        else if (t < rip * 0.75) { kind = 2; r = 2 + 1.4 * u; h = 3.5 + 2 * u; }
        else { kind = 4; r = (0.55 + 0.7 * u) * (1 + 0.15 * wash); h = r * 1.5; }
        return [x, z, kind, r, h, 0.75 + 0.25 * pr(cx, cz, 5)];
      }
      function gridAt(x, z) {   // the plant grid values at a world point, or null where no plant tile is loaded
        var tk = ctx.geo.tileAt(14, x, z), rec = plantTiles[14 + '/' + tk.x + '/' + tk.y]; if (!rec) return null; var b = rec.box, n = rec.n;
        var i = Math.floor((x - b.x0) / (b.x1 - b.x0) * n), j = Math.floor((z - b.z0) / (b.z1 - b.z0) * n); if (i < 0 || j < 0 || i >= n || j >= n) return null;
        var o = (j * n + i) * 4, G = rec.grid; return [G[o], G[o + 1], G[o + 2], G[o + 3]];
      }
      /* the ground height under a plant, from its tile's own grid (the same ground the worker and the cover stand on) */
      function plantGround(x, z) {
        var tk = ctx.geo.tileAt(14, x, z), rec = plantTiles[14 + '/' + tk.x + '/' + tk.y]; if (!rec || !rec.hgt) return ctx.ground.height(x, z); var b = rec.box, m = rec.hn - 1;
        var fx = Math.max(0, Math.min(m - 1e-4, (x - b.x0) / (b.x1 - b.x0) * m)), fz = Math.max(0, Math.min(m - 1e-4, (z - b.z0) / (b.z1 - b.z0) * m)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, H = rec.hgt, n = rec.hn;
        return (H[j * n + i] * (1 - u) + H[j * n + i + 1] * u) * (1 - v) + (H[(j + 1) * n + i] * (1 - u) + H[(j + 1) * n + i + 1] * u) * v;
      }
      /* the instanced bushes: every plant of the field within uRn of the eye (each at its own distance in the last quarter) */
      function bushes(ex, ey, ez, PL) {
        // every plant within RN0 of the eye, nearest first (by distance over its own factor); up to the cap. The distance actually
        // reached becomes uRn, which the stipple uses to leave out exactly these plants and paint every other one
        var Rn = RN0, gy = plantGround(ex, ez), hh = Math.max(0, ey - gy), rh2 = Rn * Rn - hh * hh; LU.uRn.value = Rn; if (rh2 <= 0 || !Object.keys(plantTiles).length) return 0;
        var rh = Math.sqrt(rh2), c0 = Math.floor((ex - rh) / PC), c1 = Math.floor((ex + rh) / PC), d0 = Math.floor((ez - rh) / PC), d1 = Math.floor((ez + rh) / PC), gb = GB, cand = [];
        for (var cz = d0; cz <= d1; cz++) for (var cx = c0; cx <= c1; cx++) {
          var mx = (cx + 0.5) * PC, mz = (cz + 0.5) * PC, ddx = mx - ex, ddz = mz - ez; if (ddx * ddx + ddz * ddz > rh2 + 40) continue;
          if (mx > gb.x0 && mx < gb.x1 && mz > gb.z0 && mz < gb.z1) continue;
          var g = gridAt(mx, mz); if (!g || !g[0]) continue; var pl = plantAt(cx, cz, g); if (!pl) continue;
          var y = plantGround(pl[0], pl[1]), dx = pl[0] - ex, dy = y - ey, dz = pl[1] - ez, d = Math.sqrt(dx * dx + dy * dy + dz * dz), key = d / pl[5]; if (key > Rn) continue;
          cand.push([key, pl, y, cx, cz]);
        }
        if (cand.length > BUSH_MAX) { cand.sort(function (a, b) { return a[0] - b[0]; }); LU.uRn.value = cand[BUSH_MAX][0]; cand.length = BUSH_MAX; }
        var n = 0;
        for (var i = 0; i < cand.length; i++) { var C2 = cand[i], p2 = C2[1], y2 = C2[2];
          var vis = true; for (var q = 0; q < 6; q++) { var P2 = PL[q]; if (P2.normal.x * p2[0] + P2.normal.y * (y2 + p2[4] * 0.5) + P2.normal.z * p2[1] + P2.constant < -p2[4] - 2) { vis = false; break; } } if (!vis) continue;
          var o = n * 8; bushArr[o] = p2[0]; bushArr[o + 1] = y2; bushArr[o + 2] = p2[1]; bushArr[o + 3] = p2[2]; bushArr[o + 4] = p2[4]; bushArr[o + 5] = p2[3]; bushArr[o + 6] = pr(C2[3], C2[4], 6); bushArr[o + 7] = 0; n++;
        }
        if (ctx.query.get('pdbg') === '3' && n) { var o3 = []; for (var t3 = 0; t3 < Math.min(n, 4000); t3 += 400) { var xb = bushArr[t3 * 8], zb = bushArr[t3 * 8 + 2]; o3.push((bushArr[t3 * 8 + 1] - ctx.ground.height(xb, zb)).toFixed(2) + '@' + Math.round(Math.hypot(xb - ex, zb - ez))); } console.error('PDBG3 ground@eye ' + plantGround(ex, ez).toFixed(1) + ' eyeY ' + ey.toFixed(1) + ' ' + o3.join(' ')); }
        return n;
      }
      // the cover: per 8 km chunk one mesh and one texture of the plant grids of its 16 tiles; the stipple and its shadows are
      // multiplied into the ground under it (the ground's alpha is left alone), so the Guide's sun pass sees darker plants
      var plantChunks = {}, plantChunkDirty = {};
      var COVER_VS = [COMMON, 'attribute float aDev;varying vec3 vW;', 'void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec3 tc=cameraPosition-w.xyz;float dc=length(tc);',
        // a sheet just above the highest ground of each cell (worker), pulled a little toward the eye; the shader finds the real ground
        ' gl_Position=projectionMatrix*viewMatrix*w;float pl=min((aDev+.4)/max(tc.y/dc,.2)+dc*.0015+max(dc-2500.,0.)*.005,dc*.3);vec4 cq=projectionMatrix*viewMatrix*vec4(w.xyz+tc/dc*pl,1.);gl_Position.z=cq.z/cq.w*gl_Position.w;}'].join('\n');
      var COVER_FS = ['#ifdef PDBG\n#define PDBGK 1.\n#else\n#define PDBGK 0.\n#endif', COMMON, PLANT_GLSL, 'uniform sampler2D uPT;uniform vec4 uPB;uniform float uRn;uniform sampler2D uHT;varying vec3 vW;',
        // the real ground under this pixel: the cover is a coarse sheet, so step along the line of sight to the ground the bushes stand on
        'float hAt(vec2 w){vec2 g=clamp((w-uPB.xy)*uPB.zw*512.,vec2(0.),vec2(511.999));ivec2 i=ivec2(floor(g));vec2 f=g-vec2(i);',
        ' float a=texelFetch(uHT,i,0).r,b=texelFetch(uHT,i+ivec2(1,0),0).r,c=texelFetch(uHT,i+ivec2(0,1),0).r,d=texelFetch(uHT,i+ivec2(1,1),0).r;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}',
        'vec4 den(vec2 w){vec2 uv=(w-uPB.xy)*uPB.zw;if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return vec4(0.);return texture2D(uPT,uv);}',
        // the far tone: the grid interpolated (texels clamped inside this chunk, whose edge texels match the neighbour's) with a
        // few metres of noise in the position, so no grid step and no straight edge shows
        'vec4 denS(vec2 w){w+=(vec2(vn(w/23.),vn(w/23.+7.3))-.5)*14.;vec2 g=clamp((w-uPB.xy)*uPB.zw*1024.-.5,vec2(0.),vec2(1022.999));vec2 i=floor(g),f=g-i;',
        ' vec4 a=texture2D(uPT,(i+vec2(.5,.5))/1024.),b=texture2D(uPT,(i+vec2(1.5,.5))/1024.),c=texture2D(uPT,(i+vec2(.5,1.5))/1024.),d=texture2D(uPT,(i+vec2(1.5,1.5))/1024.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}',
        'uniform float uPlantR;uniform vec3 uTarget;',
        'void main(){vec3 Rv=normalize(vW-uCam);vec3 Pg=vW;', '#ifndef NOMARCH', ' for(int it=0;it<4;it++){float dh=Pg.y-hAt(Pg.xz);Pg+=Rv*(dh/max(-Rv.y,.12));}', '#endif',
        ' vec2 q=Pg.xz;if(inGuide(q))discard;float C=4.5;',
        ' vec4 D0=denS(q);float fw=max(length(fwidth(q)),1e-3);float dc=length(Pg-uCam);',
        ' vec3 Ng=normalize(vec3(hAt(q-vec2(3.,0.))-hAt(q+vec2(3.,0.)),6.,hAt(q-vec2(0.,3.))-hAt(q+vec2(0.,3.))));',
        ' vec3 S=normalize(uSunDir);vec2 sd=-normalize(S.xz+1e-5);float sNL=dot(S,Ng);float tanE=max(sNL,.03)/max(Ng.y*length(S.xz),.05);float shd=max(ridgeShd(q),1.-smoothstep(.02,.08,sNL));',
        ' vec3 bushC=mix(mix(vec3(.36,.4,.3),vec3(.32,.4,.28),D0.g),vec3(.24,.34,.2),D0.b),shC=vec3(.6,.64,.78);',
        // the average, for where a plant is under a few pixels: its share of the ground and its long shadow's share
        ' float de=min(.7,D0.r*(1.+.5*D0.g));float rr=(.9+.9*D0.b)*(1.+.15*D0.g);float Lm=min(rr*1.5/tanE,9.);',
        ' float cB=min(.9,de*3.14*rr*rr/(C*C)),cS=min(.85,de*1.6*rr*Lm/(C*C))*(1.-shd);',
        ' vec3 fm=mix(vec3(1.),bushC,cB)*mix(vec3(1.),shC,cS);fm=max(vec3(1.)-(vec3(1.)-fm)*2.8,vec3(.45));',   // far off the plants and their shadows read as a mottled darker tone, as in photographs
        ' float nearK=1.-smoothstep(.4*C,.7*C,fw);vec3 f=fm;',
        ' if(nearK>0.){float dotA=0.,shA=0.;vec3 dotC=bushC;ivec2 c0=ivec2(floor(q/C));',
        '#ifdef PHONE', '  for(int iz=-1;iz<=1;iz++)for(int ix=-1;ix<=1;ix++){', '#else', '  for(int iz=-2;iz<=2;iz++)for(int ix=-2;ix<=2;ix++){', '#endif',
        '   ivec2 c=c0+ivec2(ix,iz);vec2 cc=(vec2(c)+.5)*C;vec4 g=den(cc);float d=min(.7,g.r*(1.+.5*g.g));if(pr(c,0u)>=d)continue;',
        '   vec2 pos=cc+(vec2(pr(c,1u),pr(c,2u))-.5)*C*.7;float t=pr(c,3u),u=pr(c,4u),r,h;vec3 col=mix(vec3(.3,.36,.24),vec3(.27,.36,.22),g.g);',
        '   if(t<g.a*.05){r=1.6+.6*u;h=4.5+2.5*u;col=vec3(.32,.4,.28);}else if(t<g.a*.15){r=.7+.3*u;h=1.3+.6*u;col=vec3(.42,.48,.34);}',
        '   else if(t<g.b*.75){r=2.+1.4*u;h=3.5+2.*u;col=vec3(.26,.36,.24);}else{r=(.55+.7*u)*(1.+.15*g.g);h=r*1.5;}',
        '   vec2 v=q-pos;float dd=length(v);',
        // the plant itself (a dark olive dot, its west edge lit)
        '   float rb=clamp(r,.45*fw,3.*fw),ab=min(1.,(r*r)/(rb*rb));float a=(1.-smoothstep(rb-fw*.5,rb+fw*.5,dd))*ab;',   // every plant is painted with its shadow; a built bush stands on its own painted footprint
        '   if(a>dotA){dotA=a;vec2 wn=v/max(dd,1e-3);float lit=clamp(dot(wn,normalize(S.xz+1e-5))*.5+.5,0.,1.)*smoothstep(r*.45,r,dd);dotC=mix(col,col*1.45,lit*(1.-smoothstep(.3*C,.8*C,fw)));}',
        // its shadow along the ground away from the low sun, narrowing toward its end
        '   float tt=dot(v,sd),lat=length(v-sd*tt),Ls=min(h/tanE,16.);float sw=max(r*.85,.4*fw)*(1.-.35*clamp(tt/Ls,0.,1.));float as=min(1.,r*.85/max(r*.85,.4*fw));',
        '   shA=max(shA,as*step(-r*.3,tt)*(1.-smoothstep(Ls*.75,Ls,tt))*(1.-smoothstep(sw-fw*.5,sw+fw*.5,lat)));}',
        '  vec3 fd=mix(vec3(1.),shC,shA*.9*(1.-shd))*mix(vec3(1.),dotC,dotA);float bst=mix(1.,1.8,smoothstep(.1*C,.6*C,fw));fd=max(vec3(1.)-(vec3(1.)-fd)*bst,vec3(.4));f=mix(fm,fd,nearK);}',
        // haze takes the plants with the ground
        ' f=mix(vec3(1.),f,fogFade(dc)*(1.-smoothstep(.6*uPlantR,.9*uPlantR,length(q-uTarget.xz)+(vn(q/900.)-.5)*.2*uPlantR)));',
        '#ifdef PDBG', ' f=mix(vec3(1.),vec3(1.,.15,.15),clamp(D0.r*2.,0.,1.));', '#endif',
        ' gl_FragColor=vec4(f,1.);}'].join('\n');
      LU.uPlantR = { value: 8000 }; SH.uPlantR = LU.uPlantR;
      var coverBase = new T.ShaderMaterial({ uniforms: Object.assign({ uPT: { value: null }, uPB: { value: new T.Vector4() }, uHT: { value: null } }, SH), vertexShader: COVER_VS, fragmentShader: COVER_FS,
        defines: Object.assign(LOW ? { PHONE: 1 } : {}, ctx.query.get('pdbg') === '1' ? { PDBG: 1 } : {}, ctx.query.get('nomarch') === '1' ? { NOMARCH: 1 } : {}), transparent: true, depthWrite: false, fog: false, toneMapped: false,
        blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
      coverBase.extensions = { derivatives: true };
      function rebuildPlantChunk(ck) {
        var c = plantChunks[ck], list = [];
        for (var key in plantTiles) { var r = plantTiles[key]; if (chunkKey(r.tile) === ck) list.push(r); }
        if (c) { root.remove(c.mesh); c.mesh.geometry.dispose(); c.tex.dispose(); c.htex.dispose(); c.mesh.material.dispose(); delete plantChunks[ck]; }
        if (!list.length) return;
        var q = ck.split('/'), ct = ctx.geo.tile(12, +q[0], +q[1]), cb = ct.box, ox = ct.wx, oz = ct.wz, N = 1024, data = new Uint8Array(N * N * 4), nv = 0, ni = 0;
        list.forEach(function (r) { nv += r.pos.length / 3; ni += r.idx.length; var tx = r.tile.x & 3, ty = r.tile.y & 3, n = r.n;
          for (var j = 0; j < n; j++) data.set(r.grid.subarray(j * n * 4, (j + 1) * n * 4), ((ty * n + j) * N + tx * n) * 4); });
        // the ground's height over the chunk (513 x 513 corners, from each tile's 129 x 129 grid)
        var HN = 513, hd = new Float32Array(HN * HN);
        list.forEach(function (r) { if (!r.hgt) return; var tx = r.tile.x & 3, ty = r.tile.y & 3, m = r.hn;
          for (var j = 0; j < m; j++) for (var i = 0; i < m; i++) hd[(ty * 128 + j) * HN + tx * 128 + i] = r.hgt[j * m + i]; });
        var htex = new T.DataTexture(hd, HN, HN, T.RedFormat, T.FloatType); htex.magFilter = htex.minFilter = T.NearestFilter; htex.generateMipmaps = false; htex.needsUpdate = true; if (VX.freeTex) VX.freeTex(htex);
        var P = new Float32Array(nv * 3), DVA = new Float32Array(nv), I = new Uint32Array(ni), o = 0, oi = 0, CL = [];
        list.forEach(function (r) { var t = r.tile, s = kxz(t), n = r.pos.length / 3, sp = r.pos; moveCells(CL, r.cells, oi, t, s, ox, oz); if (r.dev) DVA.set(r.dev, o);
          for (var i = 0; i < n; i++) { P[(o + i) * 3] = t.wx + sp[i * 3] * s[0] - ox; P[(o + i) * 3 + 1] = sp[i * 3 + 1]; P[(o + i) * 3 + 2] = t.wz + sp[i * 3 + 2] * s[1] - oz; }
          for (var j = 0; j < r.idx.length; j++) I[oi + j] = r.idx[j] + o; o += n; oi += r.idx.length; });
        var tex = new T.DataTexture(data, N, N, T.RGBAFormat, T.UnsignedByteType); tex.magFilter = tex.minFilter = T.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true; if (VX.freeTex) VX.freeTex(tex);
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aDev', new T.BufferAttribute(DVA, 1)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); if (VX.freeGeo) VX.freeGeo(g);
        var m = coverBase.clone(); for (var k in SH) m.uniforms[k] = SH[k]; m.uniforms.uPT = { value: tex }; m.uniforms.uHT = { value: htex }; m.uniforms.uPB = { value: new T.Vector4(cb.x0, cb.z0, 1 / (cb.x1 - cb.x0), 1 / (cb.z1 - cb.z0)) }; m.extensions = { derivatives: true };
        var mesh = new T.Mesh(g, m); mesh.position.set(ox, 0, oz); mesh.renderOrder = 1; mesh.name = 'nature-plants:' + ck; if (ctx.query.get('cover') === '0') mesh.visible = false; if (ctx.query.get('pdbg') === '8') m.depthTest = false; mesh.updateMatrixWorld(true); if (CELLS) VDM.drawCells(mesh, CL); root.add(mesh);
        plantChunks[ck] = { mesh: mesh, tex: tex, htex: htex };
        if (ctx.query.get('pdbg') === '1') { var V = ctx.view, E = ctx.camera.position, same = 0, diff = 0, none = 0, ex2 = [];
          for (var gx = -600; gx <= 600; gx += 37) for (var gz = -600; gz <= 600; gz += 41) { var x = (E.x + V.target.x) / 2 + gx, z = (E.z + V.target.z) / 2 + gz, u = (x - cb.x0) / (cb.x1 - cb.x0), v = (z - cb.z0) / (cb.z1 - cb.z0);
            if (u < 0 || v < 0 || u >= 1 || v >= 1) continue; var ti = Math.floor(u * N), tj = Math.floor(v * N), g = gridAt(x, z), a2 = data[(tj * N + ti) * 4];
            if (!g) none++; else if (g[0] === a2) same++; else { diff++; if (ex2.length < 6) ex2.push(Math.round(gx) + ',' + Math.round(gz) + ':' + a2 + '/' + g[0]); } }
          console.error('PDBG chunk ' + ck + ' same ' + same + ' diff ' + diff + ' none ' + none + ' ' + ex2.join(' ')); }
      }
      var SAVE = !!Q.save;   // phones: no desert plants from the whole-valley view (a plant is a hundredth of a pixel there), a shorter reach nearer
      function plantRange(v) { if (SAVE) return v.dist > 40000 ? -1 : Math.max(4500, Math.min(6000, v.dist * 1.6 + 3000)); return Math.max(5000, Math.min(LOW ? 8000 : 14000, v.dist * 1.6 + 3000)); }
      ctx.tiles.addLayer({ id: 'nature-plants', source: 'omt', zoom: 14, range: plantRange, maxTiles: LOW ? 60 : 170, usesMask: true, maskTags: ['plants'],
        worker: { script: W, fn: 'nature-plants' }, params: { phone: LOW, cells: CELLS },
        onTile: function (tile, d) { var g = ctx.geo.tile(tile.z, tile.x, tile.y);
          var rec = plantTiles[tile.key] = { tile: tile, box: g.box, grid: d.grid, n: d.n, pos: d.position, idx: d.index, cells: d.cells, dev: d.dev, hgt: d.hgt, hn: d.hn }; plantChunkDirty[chunkKey(tile)] = 1; plantsDirty = true;
          var token = new T.Group(); token.name = 'nature-plants-token'; token.userData.rec = rec; return token; },
        onHide: function (tile) { if (!plantTiles[tile.key]) return; delete plantTiles[tile.key]; plantChunkDirty[chunkKey(tile)] = 1; plantsDirty = true; },
        onShow: function (tile, o) { if (!o.userData.rec) return; plantTiles[tile.key] = o.userData.rec; plantChunkDirty[chunkKey(tile)] = 1; plantsDirty = true; },
        onRemove: function (tile, o) { if (!plantTiles[tile.key] || stale(plantTiles, tile, o)) return; delete plantTiles[tile.key]; plantChunkDirty[chunkKey(tile)] = 1; plantsDirty = true; } });

      var treeTiles = {}, treesDirty = true;
      function treeRange(v) { return v.dist > 9000 ? 400 : Math.max(2500, Math.min(LOW ? 3500 : 4600, v.dist * 0.6 + 2600)); }
      ctx.tiles.addLayer({ id: 'nature-trees', source: 'omt', zoom: 14, range: treeRange, maxTiles: LOW ? 14 : 26, usesMask: true, maskTags: ['plants'],
        worker: { script: W, fn: 'nature-trees' }, params: { phone: LOW },
        onTile: function (tile, d) {
          var t = d.trees, n = t.length / 8, w = new Float32Array(t.length), s = kxz(tile);
          for (var i = 0; i < t.length; i += 8) { w[i] = tile.wx + t[i] * s[0]; w[i + 1] = t[i + 1]; w[i + 2] = tile.wz + t[i + 2] * s[1]; for (var j = 3; j < 8; j++) w[i + j] = t[i + j]; }
          var rec = treeTiles[tile.key] = { t: w, n: n, cx: tile.wx, cz: tile.wz, R: tile.size * 0.75 }; treesDirty = true; sunAgain();
          var token = new T.Group(); token.name = 'nature-trees-token'; token.userData.rec = rec; return token;
        },
        onHide: function (tile) { delete treeTiles[tile.key]; treesDirty = true; },
        onShow: function (tile, o) { if (o.userData.rec) { treeTiles[tile.key] = o.userData.rec; treesDirty = true; sunAgain(); } },
        onRemove: function (tile, o) { if (stale(treeTiles, tile, o)) return; delete treeTiles[tile.key]; treesDirty = true; } });

      /* new casters: the Guide redraws its sun maps (whole-Strip, then the near one two frames later); a picture waits for both */
      function sunAgain() { if (ctx.sunDirty) ctx.sunDirty(); if (ctx.shot && VX) { VX.picFrames = Math.max(VX.picFrames || 0, 10); var r = ctx.hold(); setTimeout(r, 300); } }
      var fr = new T.Frustum(), pm = new T.Matrix4(), lastCam = new Float32Array(17);
      function srcOf(key) { return key === '__b' ? bushArr : treeTiles[key].t; }
      function selectTrees() {
        var cam = ctx.camera, e = cam.matrixWorld.elements, same = !treesDirty && lastCam[16] === LU.uViewH.value;
        for (var i = 0; i < 16; i++) if (lastCam[i] !== e[i]) same = false;
        if (same && !plantsDirty) return false; plantsDirty = false; for (var j = 0; j < 16; j++) lastCam[j] = e[j]; lastCam[16] = LU.uViewH.value; treesDirty = false;
        pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); var PL = fr.planes;
        var ex = cam.position.x, ey = cam.position.y, ez = cam.position.z, P = cam.projectionMatrix.elements[5] * LU.uViewH.value * 0.5, BASE = LOW ? 5 : 4;
        var near = [], far = [], nS = 0, gb = GB, cands = [[], [], [], [], []], total = 0;
        for (var key in treeTiles) {
          var tt = treeTiles[key], dx0 = tt.cx - ex, dz0 = tt.cz - ez; if (Math.sqrt(dx0 * dx0 + dz0 * dz0) - tt.R > 4200) continue;
          var tv = true; for (var q = 0; q < 6; q++) { var pl = PL[q]; if (pl.normal.x * tt.cx + pl.normal.z * tt.cz + pl.constant < -tt.R - 50) { tv = false; break; } } if (!tv) continue;
          var a = tt.t;
          for (var b = 0; b < a.length; b += 8) {
            var x = a[b], y = a[b + 1], z = a[b + 2], kind = a[b + 3], h = a[b + 4], r = a[b + 5];
            if (x > gb.x0 && x < gb.x1 && z > gb.z0 && z < gb.z1) continue;
            var dx = x - ex, dy = y - ey, dz = z - ez, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > (kind > 3.5 ? 1750 : 4050)) continue;
            var vis = true, cy = y + h * 0.5, rad = Math.max(h, r) + 2;
            for (var q2 = 0; q2 < 6; q2++) { var p2 = PL[q2]; if (p2.normal.x * x + p2.normal.y * cy + p2.normal.z * z + p2.constant < -rad) { vis = false; break; } }
            if (!vis) continue; total++;
            (d < 2200 ? near : far).push(b, key);
            if (kind < 3.5) { var rpx = r * P / d; if (rpx > BASE) cands[kind].push(rpx, b, key); }
          }
        }
        // the desert's own plants within uRn of the eye, from the plant field (the same bushes the stipple draws farther out)
        var nb = bushes(ex, ey, ez, PL), BA = bushArr;
        for (var bi = 0; bi < nb * 8; bi += 8) { var bk = BA[bi + 3], bdx = BA[bi] - ex, bdy = BA[bi + 1] - ey, bdz = BA[bi + 2] - ez, bd = Math.sqrt(bdx * bdx + bdy * bdy + bdz * bdz);
          near.push(bi, '__b'); total++; var mk = bk === 5 ? 4 : bk < 3.5 ? bk : -1; if (mk >= 0) { var rp2 = BA[bi + 5] * P / bd; if (rp2 > BASE) cands[mk].push(rp2, bi, '__b'); } }
        self.stats.bushes = nb;

        // crowns: the near ones first (they also cast), then the rest, up to the cap
        function pushS(list) { for (var i = 0; i < list.length && nS < MAXS; i += 2) { var a2 = srcOf(list[i + 1]), b2 = list[i];
          sprA[nS * 4] = a2[b2]; sprA[nS * 4 + 1] = a2[b2 + 1]; sprA[nS * 4 + 2] = a2[b2 + 2]; sprA[nS * 4 + 3] = a2[b2 + 4];
          sprB[nS * 4] = a2[b2 + 3]; sprB[nS * 4 + 1] = a2[b2 + 5]; sprB[nS * 4 + 2] = a2[b2 + 6]; sprB[nS * 4 + 3] = a2[b2 + 7]; nS++; } }
        pushS(near); var nNear = nS; pushS(far);
        sA.updateRange.offset = 0; sA.updateRange.count = nS * 4; sA.needsUpdate = true; sB.updateRange.offset = 0; sB.updateRange.count = nS * 4; sB.needsUpdate = true;
        spGeo.instanceCount = nS; csGeo.instanceCount = nNear;
        var thr = [BASE, BASE, BASE, BASE, BASE];
        KINDS.forEach(function (K, kind) {
          var c = cands[kind], n = c.length / 3, idx = [];
          for (var i = 0; i < n; i++) idx.push(i);
          if (n > K.cap) { idx.sort(function (u, v) { return c[v * 3] - c[u * 3]; }); idx.length = K.cap; thr[kind] = c[idx[K.cap - 1] * 3]; }
          for (var j = 0; j < idx.length; j++) { var ii = idx[j] * 3, a3 = srcOf(c[ii + 2]), b3 = c[ii + 1];
            K.ga[j * 4] = a3[b3]; K.ga[j * 4 + 1] = a3[b3 + 1]; K.ga[j * 4 + 2] = a3[b3 + 2]; K.ga[j * 4 + 3] = a3[b3 + 4];
            K.gb[j * 4] = a3[b3 + 3]; K.gb[j * 4 + 1] = a3[b3 + 5]; K.gb[j * 4 + 2] = a3[b3 + 6]; K.gb[j * 4 + 3] = a3[b3 + 7]; }
          K.g.instanceCount = idx.length; K.mesh.visible = idx.length > 0;
          if (idx.length) { K.aA.updateRange.offset = 0; K.aA.updateRange.count = idx.length * 4; K.aA.needsUpdate = true; K.aB.updateRange.offset = 0; K.aB.updateRange.count = idx.length * 4; K.aB.needsUpdate = true; }
        });
        LU.uThr.value.set(thr[0], thr[1], thr[2], thr[3]);
        self.stats.trees = total; self.stats.crowns = nS; self.stats.meshTrees = KINDS.map(function (K) { return K.g.instanceCount; });
        return true;
      }

      /* ---------------- per frame ---------------- */
      var lastRebuild = 0, moved = 0;
      self.frameFn = function () {
        var V = ctx.view; LU.uTarget.value.copy(V.target); LU.uNearR.value = groundRange(V) * 0.985;
        LU.uViewH.value = ctx.renderer ? ctx.renderer.domElement.height : 900;
        if (ctx.fog) LU.uFogD.value = ctx.fog.density;
        if (VX.sunDir) LU.uSunDir.value.copy(VX.sunDir);
        var now = performance.now(), keys = Object.keys(chunkDirty);
        if (keys.length && (ctx.shot || now - lastRebuild > 120)) { (ctx.shot ? keys : keys.slice(0, 1)).forEach(function (ck) { delete chunkDirty[ck]; rebuildChunk(ck); }); lastRebuild = now; ctx.requestFrame(); }
        if (instDirty && (ctx.shot || now - lastRebuild > 60)) { instDirty = false; rebuildInstances(); ctx.requestFrame(); }
        if (ctx.query.get('pdbg') === '5' && !self._mlog && ctx.tiles.busy() === 0) { self._mlog = 1; var tg = {}; ctx.mask.list.forEach(function (m) { var t = m.tag || '-', ar = (m.bbox[2] - m.bbox[0]) * (m.bbox[3] - m.bbox[1]); tg[t] = tg[t] || [0, 0]; tg[t][0]++; tg[t][1] = Math.max(tg[t][1], Math.round(ar)); });
          var pt = 0, pe = 0; for (var kk in plantTiles) { pt++; var G0 = plantTiles[kk].grid, nz = 0; for (var q0 = 0; q0 < G0.length; q0 += 4) if (G0[q0]) nz++; if (!nz) pe++; } console.error('PDBG5 masks ' + JSON.stringify(tg) + ' plantTiles ' + pt + ' allZero ' + pe); }
        if (ctx.query.get('pdbg') === '6' && !self._m6 && ctx.tiles.busy() === 0) { self._m6 = 1; var st = ctx.tiles.stats().layers['nature-plants'], ds = []; for (var k6 in plantTiles) { var r6 = plantTiles[k6]; ds.push(Math.round(Math.hypot(r6.tile.wx - V.target.x, r6.tile.wz - V.target.z))); } ds.sort(function (a, b) { return a - b; });
          var xs = [], ys = [], have = {}; for (var k7 in plantTiles) { var t7 = plantTiles[k7].tile; xs.push(t7.x); ys.push(t7.y); have[t7.x + ',' + t7.y] = 1; } var mx0 = Math.min.apply(0, xs), mx1 = Math.max.apply(0, xs), my0 = Math.min.apply(0, ys), my1 = Math.max.apply(0, ys), miss = []; for (var xx = mx0; xx <= mx1; xx++) for (var yy = my0; yy <= my1; yy++) if (!have[xx + ',' + yy]) miss.push(xx + ',' + yy); var tg7 = ctx.geo.tileAt(14, V.target.x, V.target.z); console.error('PDBG6b' + ' chunks ' + Object.keys(plantChunks).map(function (c) { var m = plantChunks[c].mesh, nt = 0; for (var k8 in plantTiles) if (chunkKey(plantTiles[k8].tile) === c) nt++; return c.replace(/^7\d\d\//,'') + ':' + nt + ':' + Math.round(m.geometry.index.count / 1000); }).join(' ')); console.error('PDBG6 range ' + Math.round(plantRange(V)) + ' dist ' + Math.round(V.dist) + ' stats ' + JSON.stringify(st) + ' tiles ' + ds.join(',')); }
        if (ctx.query.get('pdbg') === '9' && !self._m9 && ctx.tiles.busy() === 0) { self._m9 = 1; var o9 = [];
          [[1200, 700], [1000, 800], [1300, 600], [900, 500], [1100, 450]].forEach(function (sp) { var g9 = VX.cam.groundAt(sp[0], sp[1], new T.Vector3()); if (!g9) return; var gv = gridAt(g9.x, g9.z), tk = ctx.geo.tileAt(14, g9.x, g9.z);
            var ck9 = (tk.x >> 2) + '/' + (tk.y >> 2), c9 = plantChunks[ck9], tv = null; if (c9) { var cb9 = ctx.geo.tile(12, tk.x >> 2, tk.y >> 2).box, u9 = (g9.x - cb9.x0) / (cb9.x1 - cb9.x0), v9 = (g9.z - cb9.z0) / (cb9.z1 - cb9.z0); tv = c9.tex.image.data[(Math.floor(v9 * 1024) * 1024 + Math.floor(u9 * 1024)) * 4]; }
            o9.push(sp.join(',') + '>' + tk.x + ',' + tk.y + ' g' + (gv ? gv[0] : 'none') + ' t' + tv); });
          console.error('PDBG9 ' + o9.join(' | ')); }
        var pk = Object.keys(plantChunkDirty); if (pk.length && (ctx.shot || now - lastRebuild > 120)) { (ctx.shot ? pk : pk.slice(0, 1)).forEach(function (ck) { delete plantChunkDirty[ck]; rebuildPlantChunk(ck); }); lastRebuild = now; ctx.requestFrame(); }
        wireShadow(); LU.uPlantR.value = Math.max(1, plantRange(V));
        if (selectTrees()) { ctx.requestFrame(); if (ctx.shot) sunAgain(); }
        // this layer's share of the frame (approximate: what is in view; the shadow stand-ins draw only in the sun pass)
        // counted twice a second, not every frame (a walk over every mesh: 0.5 to 1 ms a frame on a slow processor; &cuts=0 every frame)
        if (!ctx.shot && ctx.query.get('cuts') !== '0' && now - (self._statT || 0) < 500) return; self._statT = now;
        var calls = 0, tris = 0; pm.multiplyMatrices(ctx.camera.projectionMatrix, ctx.camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
        root.traverse(function (o) { if (!o.isMesh || !o.visible || o === csMesh) return; var g = o.geometry;
          if (g.isInstancedBufferGeometry) { if (g.instanceCount > 0) { calls++; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * g.instanceCount; } }
          else { if (g.boundingSphere) { var s = g.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (!fr.intersectsSphere(s)) return; } calls++; tris += (o.userData.cellSeen != null ? o.userData.cellSeen : g.index.count) / 3; } });
        var fl = ctx.tiles.layer('nature-far'); if (fl) fl.root.traverse(function (o) { if (!o.isMesh) return; var s = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (fr.intersectsSphere(s)) { calls++; tris += o.geometry.index.count / 3; } });
        self.stats.calls = calls; self.stats.tris = tris; self.stats.casterTris = csGeo.instanceCount * 2;
      };
    },
    frame: function (ctx) { if (this.frameFn) this.frameFn(); }
  });
})();
