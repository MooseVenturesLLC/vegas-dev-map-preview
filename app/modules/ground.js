/* Ground and roads (main thread), on the Guide's base (app/base/LOOK.md). Everything flat that lies on the terrain in town,
 * streamed from the map data: land-use tints, roads with verges and paint, clean junctions, raised decks and ramps, parking
 * lots and parked cars, rail and the monorail beam, airport surfaces, street lamps and their light, traffic, airport lights.
 * The geometry is built in app/modules/ground.worker.js. Two levels of detail:
 *   near: zoom 14 tiles round the view target (full detail; paint fades 2.5 to 4 km from the eye, posts and cars by 1.2 km)
 *   mid:  zoom 13 tiles out to 10 km (ribbons, lamp light, lamp heads, traffic); the two meet on a circle round the target and
 *         the mid tiles leave out their cells that lie under it.
 * The roads' and the solid meshes are laid out in 8 x 8 cells a tile and only the cells in view are sent (inView; app/PERFORMANCE.md).
 * Per tile: one ground mesh (drape + roads), one solid structure mesh named context-... (decks, walls, piers: they cast the
 * Guide's shadows), one instanced box mesh (lamp posts, parked cars), one instanced light mesh (traffic, lamp heads,
 * airport lights).
 * Materials draw the sky-lit look only (the Guide's post pass adds the sun and the shadows). Roads use the Guide's own road
 * albedo, wear, verges and paint; at the Guide's box edge our lamp light blends into the Guide's own light map, the way
 * meets the Guide's road with its width, lanes and paint phase, and nothing is drawn inside the box.
 * VDM.groundLook.uniforms holds the light: uAmbOut (sky light on the flat outside the box), uLampK, uHeadK, uLiftK. */
(function () {
  'use strict';
  var CFG = window.VDM_GROUND || {};
  VDM.use({ id: 'ground', state: { tiles: 0 },
    init: function (ctx) {
      var T = ctx.THREE, self = this, Q = ctx.quality, LOW = Q.tier === 'low' || !!Q.phone, VX = window.VX;
      var SCRIPT = (CFG.base || '../modules/') + 'ground.worker.js';
      var GB = ctx.guideBox, boxOn = !!GB && ctx.query.get('gbox') !== '0' && CFG.box !== null;
      var GV = (VX && VX.ground) || null;
      function V3(a) { return new T.Vector3(a[0], a[1], a[2]); }
      /* the light: shared uniform objects */
      var U = {
        uTime: ctx.uniforms.uTime, uCam: ctx.uniforms.uCam,
        uTgt: { value: new T.Vector2() },
        uAmbOut: { value: new T.Vector3(0.26, 0.32, 0.46) },          // the Guide's ground light at and beyond its box edge (strip.js)
        uLampK: { value: CFG.lampK != null ? CFG.lampK : 0.7 }, uHeadK: { value: CFG.headK != null ? CFG.headK : 0.45 },
        uLiftK: { value: +(ctx.query.get('lift') || CFG.lift || 1) }, uTintK: { value: CFG.tintK != null ? CFG.tintK : 0 },
        uBox: { value: new T.Vector4(GB ? GB.x0 : 0, GB ? GB.z0 : 0, GB ? GB.x1 : 0, GB ? GB.z1 : 0) }, uBoxOn: { value: boxOn ? 1 : 0 }, uLow: { value: LOW ? 1 : 0 },
        // the far view's street glow, matched on our main roads as they near its distance: (its ribbon gain, its box band, ease in from, full at)
        uRib: { value: new T.Vector4(0, 600, 4000, 7000) },
        uRes: { value: new T.Vector2(1, 1) }, uUp: { value: new T.Vector3(0, 1, 0) }, uRight: { value: new T.Vector3(1, 0, 0) },
        // the Guide's ground light map (its box only), so our light meets its light at the box edge
        uLM: { value: GV ? GV.lm : null }, uAO: { value: GV ? GV.ao : null }, uLMBox: { value: GV ? GV.box : new T.Vector4(0, 0, 1, 1) },
        uLMS: { value: GV ? GV.lms : 3 }, uAmb: { value: GV ? GV.amb : V3(ctx.DUSK.amb) }, uCtxK: { value: 1 }
      };
      VDM.groundLook = { uniforms: U };
      var cutN = { value: new T.Vector2(2600, 1) }, cutM = { value: new T.Vector2(2600, 0) };
      var SKY = (VX && VX.sky && VX.sky.glsl) || 'vec3 skyLight(vec3 N){float up=clamp(N.y*.5+.5,0.,1.);return mix(vec3(.04,.045,.06),vec3(.32,.43,.7),up*up*(3.-2.*up));}\nvec3 skyRefl(vec3 R){return vec3(.1,.12,.2);}\n';
      var GG = GV ? GV.glsl : 'uniform sampler2D uLM;uniform sampler2D uAO;uniform vec4 uLMBox;uniform float uLMS;uniform vec3 uAmb;uniform float uCtxK;vec3 gLight(vec2 p){return vec3(0.);}\n';
      if (!/uCtxK/.test(GG)) GG = 'uniform float uCtxK;\n' + GG;
      function FOGU(u) { var m = T.UniformsUtils.merge([T.UniformsLib.fog, {}]); for (var k in u) m[k] = u[k]; return m; }

      var COMMON = [
        'uniform vec3 uCam;uniform vec2 uTgt;uniform vec3 uAmbOut;uniform float uLampK;uniform float uHeadK;uniform vec4 uBox;uniform float uBoxOn;uniform float uTime;uniform float uLiftK;uniform float uTintK;uniform vec4 uRib;',
        'float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
        'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}',
        'float bn(vec2 p,float s,float fw){return mix(vn(p/s),.5,smoothstep(.15,.5,fw/s));}',
        'float ih(vec2 c,float s){float x=mod(c.x*71.+c.y*233.+s*17.+5.,1021.);x=mod(x*x+c.x*3.+s,1021.);x=mod(x*37.+c.y*11.+7.,1021.);return x/1021.;}',
        'float ln(float d,float w,float fw){float we=max(w,fw);return (1.-smoothstep(we*.4,we,abs(d)))*w/we;}',
        'float rbox(vec2 f,vec2 b,float r){vec2 e=abs(f)-b+r;return length(max(e,0.))+min(max(e.x,e.y),0.)-r;}',
        'float dsh(float u,float on,float per,float fu){return mix(step(fract(u/per),on/per),on/per,clamp(fu/(per*.5),0.,1.));}',
        'bool inGuide(vec3 w){return uBoxOn>.5&&w.x>uBox.x&&w.x<uBox.z&&w.z>uBox.y&&w.z<uBox.w;}',
        'float boxOut(vec3 w){return max(max(uBox.x-w.x,w.x-uBox.z),max(uBox.y-w.z,w.z-uBox.w));}',
        'vec3 tmap(vec3 c){\n#ifdef TONE_MAPPING\nreturn toneMapping(c);\n#else\nreturn c;\n#endif\n}', ''].join('\n');

      /* ---------------- ground: drape, roads, lots, structures, airport surfaces ---------------- */
      var GVS = ['#include <fog_pars_vertex>', COMMON, 'attribute vec4 aA;attribute vec4 aB;attribute vec4 aC;varying vec4 vA;varying vec4 vB;varying vec4 vC;varying vec3 vW;varying vec3 vN;varying vec2 vL;',
        'float liftOf(float c){return c<.5?.13:c<1.5?.125:c<2.5?.12:c<3.5?.115:c<4.5?.11:c<5.5?.1:c<6.5?.09:c<7.5?.06:c<8.5?.07:c<9.5?.1:c<10.5?.085:c<11.5?.05:c<12.5?0.:c<13.5?.1:c<14.5?.03:0.;}',
        'void main(){vA=aA;vB=aB;vC=aC;vL=position.xz;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);',
        ' vec3 tc=uCam-w.xyz;float d=length(tc);float lf=liftOf(floor(aA.w+.5));if(lf>0.){w.y+=lf;w.xyz+=tc/d*d*d*4e-8*uLiftK;}',
        ' vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;',
        '#include <fog_vertex>', '}'].join('\n');
      var GFS = ['#include <fog_pars_fragment>', COMMON, SKY, GG, 'uniform sampler2D uTLM;uniform sampler2D uTint;uniform float uTS;uniform vec2 uCut;uniform float uNowG;uniform float uBornG;',
        'varying vec4 vA;varying vec4 vB;varying vec4 vC;varying vec3 vW;varying vec3 vN;varying vec2 vL;uniform float uLow;',
        'const vec3 PAINT=vec3(.64,.64,.61);const vec3 YEL=vec3(.62,.46,.1);',
        'vec3 carCol(float h){return h<.24?vec3(.5,.5,.49):h<.44?vec3(.3,.31,.32):h<.61?vec3(.13,.135,.14):h<.81?vec3(.025,.025,.028):h<.88?vec3(.03,.05,.11):h<.94?vec3(.22,.03,.025):h<.98?vec3(.3,.26,.2):vec3(.03,.06,.04);}',
        'void main(){',
        ' float hd=length(vW.xz-uTgt);if(uCut.y>.5){if(hd>uCut.x)discard;}else if(hd<uCut.x)discard;',
        ' if(inGuide(vW))discard;',
        ' float dist=length(vW-uCam);float far=1.-smoothstep(7000.,10000.,dist);if(far<=0.)discard;',   // the contract's 7 to 10 km: the far street glow (drawn before the mid tiles) shows through as this goes
        ' float c=floor(vA.w+.5);vec2 luv=vL/uTS+.5;vec4 lm=texture2D(uTLM,luv);vec2 p=vec2(vW.x,-vW.z);vec2 fp=fwidth(p);float fw=max(fp.x,fp.y);',
        // lamp light: this tile's map in the Guide's encoding; at the Guide's box it becomes the Guide's own light there
        ' vec3 Lm=lm.rgb*lm.rgb*3.*1.15*uLampK;',
        ' float dOut=boxOut(vW);if(uBoxOn>.5&&dOut<400.)Lm=mix(max(gLight(p)*1.15,Lm),Lm,smoothstep(0.,400.,dOut));',
        ' Lm*=1.-smoothstep(7000.,10000.,dist);',
        ' vec3 N=normalize(vN);vec3 amb=N.y>.7?uAmbOut:skyLight(N)*.9;',
        ' vec3 alb=vec3(.1);',
        ' if(c>13.5&&c<14.5){', // the drape: a quiet land-use tint, and lamp light on the open ground between everything
        '  vec4 t=texture2D(uTint,luv);float m=lm.a;float n=bn(p,9.,fw)*.5+bn(p+31.,47.,fw)*.5;',
        '  float a=t.a*m*uTintK*(uBoxOn>.5?smoothstep(0.,260.,dOut):1.);vec3 ta=t.rgb/max(4.*t.a,1e-3)*(.8+.4*n);',
        '  gl_FragColor=vec4(ta*(amb+Lm),1.);',
        '  #include <fog_fragment>',
        '  #include <tonemapping_fragment>',
        '  float ff=0.;\n#ifdef USE_FOG\n  ff=1.-exp(-fogDensity*fogDensity*vFogDepthG*vFogDepthG);\n#endif',
        '  vec3 add=tmap(vec3(.1,.095,.086)*Lm*m)*(1.-a)*(1.-ff);',
        '  gl_FragColor=vec4((gl_FragColor.rgb*a+add)*far,a*far);return;}',
        ' float u=vA.x,v=vA.y,hw=vA.z,av=abs(v);float lanes=vB.x,fl=vB.y,jA=vB.z,jB=vB.w;float gc=floor(vC.x+.5);',
        ' float one=mod(fl,2.),cwA=mod(floor(fl/2.),2.),cwB=mod(floor(fl/4.),2.),brg=mod(floor(fl/8.),2.),bulb=mod(floor(fl/32.),2.),blvd=mod(floor(fl/64.),2.),dirt=mod(floor(fl/128.),2.);',
        ' float fv=max(fwidth(v),1e-3),fu=max(fwidth(u),1e-3),fr=max(fu,fv);float jm=min(jA,jB);bool box=jm<0.&&bulb<.5;bool ow=one>.5;',
        ' float pf=1.-smoothstep(2500.,4000.,dist);',
        ' if(c<6.5||c>12.5&&c<13.5){',
        '  if(av>hw&&(!box||bulb>.5)){', // verges: concrete sidewalks with a kerb; the Boulevard's planted median (js/strip.js k=8)
        '   float dv=av-hw;',
        '   if(blvd>.5&&ow&&v>0.){alb=vec3(.035,.042,.03)*(.8+.4*bn(vec2(u,dv),2.2,fr));',
        '    float sh=1.-smoothstep(.6,1.1,length(vec2((fract(u/3.2+.5)-.5)*3.2,dv-2.6+.8*sin(u*.7))));alb=mix(alb,vec3(.025,.045,.022),sh*(1.-smoothstep(.3,.9,fu)));',
        '    alb=mix(alb,vec3(.26,.25,.24),ln(dv-.18,.18,fv));',
        '   }else{',
        '    alb=blvd>.5?vec3(.42,.4,.37):vec3(.38,.37,.355);alb*=.92+.16*bn(vec2(u,dv)*1.3,9.,fr);',
        '    float j=ln(abs(fract(u/1.6+.5)-.5)*1.6,.02,fu);alb*=1.-.3*j*(1.-smoothstep(.2,.6,fu));',
        '    alb=mix(alb,vec3(.1,.1,.104),ln(dv-.02,.04,fv)*.8);alb=mix(alb,vec3(.46,.45,.43),ln(dv-.3,.13,fv));',
        '   }',
        '   if(uBoxOn>.5&&dOut<150.&&!(blvd>.5&&ow&&v>0.)){vec3 ga=blvd>.5?vec3(.24,.225,.205):vec3(.2,.195,.185);ga*=.92+.16*bn(vec2(u,dv)*1.3,9.,fr);ga=mix(ga,vec3(.07,.07,.072),ln(dv-.02,.04,fv)*.8);ga=mix(ga,vec3(.3,.295,.285),ln(dv-.3,.13,fv));alb=mix(ga,alb,smoothstep(0.,150.,dOut));}',
        '   alb=mix(alb,vec3(.14,.137,.132),smoothstep(.12,.7,fv));',   // far off: a verge is a soft edge of the ribbon, not a white line
        '  }else{', // asphalt (js/strip.js k=7): concrete freeways and ramps, resurfaced stretches, crack seal, oil and wheel paths
        '   bool conc=gc<1.5&&gc>-.5;float nearBox=uBoxOn>.5?1.-smoothstep(60.,450.,dOut):0.;alb=conc?mix(vec3(.17,.168,.162),vec3(.13,.128,.125),nearBox):mix(gc>3.5?vec3(.135,.134,.132):vec3(.098,.102,.112),vec3(.088,.088,.092),nearBox);',
        '   alb*=(.9+.2*bn(vec2(u*.25,v),8.,fr))*(.96+.08*bn(vec2(u,v)+7.,1.5,fr));',
        '   if(!box){float sl=40.+90.*hh(vec2(gc,floor(u/2000.)));float si=floor(u/sl);float sh=hh(vec2(si,gc*3.+floor(u/2000.)));',
        '    float tone=sh<.25?.72:sh<.6?1.:sh<.85?1.2:.88;float se=clamp(min(fract(u/sl),1.-fract(u/sl))*sl/max(fu,.01),0.,1.);alb*=mix(1.,tone,mix(.6,1.,se));}',
        '   if(fr<.45){vec2 cq=vec2(u*.06,v*1.1);float cn=bn(cq+vec2(gc*13.,7.),6.,fr*.35);float cline=1.-smoothstep(0.,.035+fr*.12,abs(cn-.5));',
        '    alb*=1.-.45*cline*step(.45,bn(vec2(u,v)*.05+3.,1.,fr*.05))*(1.-smoothstep(.15,.45,fr));}',
        '   float lpd=ow?max(lanes,1.):max(1.,floor(max(lanes,1.)*.5));float lw=ow?2.*hw/lpd:hw/lpd;float off=ow?v+hw:av;float kk=off/lw;float lf=(fract(kk)-.5)*lw;',
        '   if(!box){float wear=(-.13*exp(-lf*lf/.3)+.14*exp(-pow(abs(lf)-.95,2.)/.12))*(1.-smoothstep(.25,1.,fv))+.03*smoothstep(.25,1.,fv);alb*=1.+wear;',
        '    vec2 pc=vec2(floor(u/19.),floor(kk));float ph=hh(pc+gc*7.+11.);',
        '    if(ph>.84&&kk>0.&&kk<lpd){vec2 pf2=vec2((fract(u/19.)-.5)*19.,lf);float pr=rbox(pf2,vec2(2.+5.*hh(pc+1.),lw*.4),.2);alb*=1.-clamp(.5-pr/fr,0.,1.)*(1.-smoothstep(.8,2.5,fr))*(ph>.93?-.1:.2);}}',
        '   if(conc){float jd=abs(fract(u/4.6+.5)-.5)*4.6;alb*=1.-.25*ln(jd,.03,fu);}',
        '   alb=mix(alb,max(alb,vec3(.128,.126,.122)),smoothstep(.45,2.,fv));',   // far off a street is a soft ribbon a little lighter than the ground
        '   if(brg>.5){float jd=abs(fract(u/32.+.5)-.5)*32.;alb*=1.-.35*ln(jd,.06,fu);}',
        '   if(dirt>.5){alb=vec3(.27,.22,.17)*(.88+.24*bn(p,3.,fw))*(.94+.12*bn(p+9.,.9,fw));float rt=abs(abs(v)-.85);alb*=1.-.12*exp(-rt*rt/.05)*(1.-smoothstep(.3,1.,fv));alb=mix(alb,vec3(.24,.2,.16),smoothstep(-.6,0.,av-hw));}',
        '   float m=0.,ym=0.;',
        '   if(!box&&bulb<.5&&dirt<.5){',
        '    if(gc<3.5&&gc>-.5&&hw>4.){m+=ln(av-(hw-.55),.08,fv);',
        '     float dash=dsh(u,3.,12.,fu);float dk=abs(fract(kk+.5)-.5)*lw;float inside=step(.5,kk)*step(kk,lpd-.5);',
        '     m+=ln(dk,.06,fv)*dash*inside;if(!ow)ym=ln(av-.18,.06,fv);}',
        // crossings and stop bars where two signalised streets meet
        '    if(cwA>.5&&jB>8.){float z=step(.4,jA)*step(jA,3.4)*step(av,hw-.2);float bars=ln(abs(fract(v/1.2)-.5)*1.2,.6,fv);m+=z*mix(bars,.5,smoothstep(.3,.8,fv));m+=ln(jA-4.,.45,fu)*(ow?0.:step(0.,v))*step(av,hw-.2);}',
        '    if(cwB>.5&&jA>8.){float z=step(.4,jB)*step(jB,3.4)*step(av,hw-.2);float bars=ln(abs(fract(v/1.2)-.5)*1.2,.6,fv);m+=z*mix(bars,.5,smoothstep(.3,.8,fv));m+=ln(jB-4.,.45,fu)*(ow?1.:step(v,0.))*step(av,hw-.2);}',
        '   }',
        '   if(pf>0.&&(gc<3.5&&gc>-.5||blvd>.5)&&av<hw){',
        '    float uT=vC.z,V=blvd>.5?10.:gc<.5?28.:gc<1.5?16.:gc<2.5?14.:12.,gp=(blvd>.5?24.:gc<.5?48.:gc<1.5?192.:gc<2.5?96.:192.)*(uLow>.5?2.:1.);',
        '    if(uLow<.5||gc<.5||blvd>.5){float lpd2=ow?max(lanes,1.):max(1.,floor(max(lanes,1.)*.5));float lw2=clamp((ow?2.*hw:hw)/lpd2,2.6,3.7);',
        '    float dir=ow?1.:(v<0.?1.:-1.);float o=-dir*v;float l=floor((hw-.3-o)/lw2);',
        '    if(l>=0.&&l<lpd2){float vc=-dir*(hw-lw2*(l+.5)-.3);float di=dir>0.?0.:1.;',
        '     float vl=V*dir*(.92+.16*ih(vec2(l,gc),5.));float ph=ih(vec2(gc*16.+l*2.+di,7.),3.)*gp;',
        '     float k=floor((uT-ph-vl*uTime)/gp+.5);float x=uT-(ph+vl*uTime+k*gp);float id=mod(k,192./gp);',
        '     float tint=ih(vec2(id,di*8.+l),gc);',
        '     if(tint>=.35){vec2 f=vec2(x*dir,v-vc);float cr=max(fr,.02);float sd=rbox(f,vec2(2.25,.88),.4);float cov=clamp(.5-sd/cr,0.,1.);',
        '      vec3 cb=carCol(ih(vec2(id,di*8.+l),gc+5.));vec3 car=mix(cb,vec3(.02,.022,.028),clamp(.5-rbox(f-vec2(-.15,0.),vec2(1.15,.7),.25)/cr,0.,1.));car=mix(car,cb*1.1,clamp(.5-rbox(f-vec2(-.25,0.),vec2(.65,.62),.2)/cr,0.,1.));',
        '      float sh=exp(-max(sd,0.)/.3)*.45*(1.-cov);float kc=(1.-smoothstep(.35,.9,fr))*pf*(uBoxOn>.5?smoothstep(0.,250.,dOut):1.);',
        '      alb*=1.-sh*kc;alb=mix(alb,car,cov*kc);',
        '      alb=mix(alb,alb*mix(1.,.85,4.5/gp),smoothstep(.35,.9,fr)*pf*step(abs(v-vc),.9));}}}',
        '   }',
        '   float wornP=(.8+.2*bn(vec2(u,v)*2.,3.,fr))*mix(.4,1.,pf)*(1.-.85*smoothstep(.35,1.6,fv));',
        '   alb=mix(alb,PAINT,clamp(m*wornP,0.,1.)*.9);alb=mix(alb,YEL,clamp(ym*wornP,0.,1.)*.9);',
        '  }',
        ' }else if(c<7.5){', // parking lot along an aisle (js/strip.js lots): aged asphalt, stalls, parked cars (the same hash as the 3D cars)
        '  float seed=lanes;alb=vec3(.118,.118,.122)*(.88+.24*bn(p+seed*7.,17.,fw))*(.95+.1*bn(p+5.,2.6,fw));',
        '  float cx=floor(u/2.75);float fx=u-(cx+.5)*2.75;float row=av>3.6?1.:0.;',
        '  float jc=min(jA+(cx+.5)*2.75-u,jB-(cx+.5)*2.75+u);float ok=step(3.,jc)*step(0.,jm);',
        '  float pnt=row*ln(abs(fx)-1.375,.05,fu)*step(av,9.)*ok;pnt=mix(pnt,.026*ok*row,smoothstep(.45,1.3,fr));',
        '  alb=mix(alb,PAINT,clamp(pnt,0.,1.)*.85);',
        '  float ai=1.-clamp(av/1.4,0.,1.);alb*=1.-.12*ai*(1.-smoothstep(.8,2.,fr));',
        '  float sdI=v>0.?1.:0.;float occ=.42+.3*hh(vec2(seed,7.));float has=row*ok*step(ih(vec2(cx,sdI),seed),occ);',
        '  vec2 f=vec2(fx,av-6.3);float sdd=rbox(f,vec2(.88,2.2),.35);float cov=clamp(.5-sdd/max(fr,1e-3),0.,1.)*has;',
        '  vec3 cb=carCol(ih(vec2(cx,sdI),seed+3.));vec3 car=mix(cb,vec3(.018,.02,.026),clamp(.5-rbox(f,vec2(.72,1.2),.25)/fr,0.,1.));',
        '  alb*=1.-has*.5*exp(-max(sdd,0.)/.28)*(1.-cov);alb=mix(alb,car,cov);',
        '  float rw=clamp((2.2-abs(av-6.3))/fv+.5,0.,1.);rw=mix(rw,.473,smoothstep(.25,.7,fv/18.6));vec3 cm=mix(vec3(.17,.17,.175),vec3(.09,.085,.08),bn(vec2(u,sdI*3.)+seed,5.,fu));',
        '  alb=mix(alb,mix(alb,cm,clamp(rw*.66*occ,0.,1.)),smoothstep(.45,1.25,fr));',
        ' }else if(c<8.5){', // rail: ballast, sleepers, two rails
        '  alb=vec3(.14,.128,.115)*(.85+.3*bn(p,1.3,fw));float sl=ln(abs(fract(u/.65+.5)-.5)*.65,.24,fu)*step(av,1.3);alb=mix(alb,vec3(.07,.06,.052),sl*.8);',
        '  alb=mix(alb,vec3(.3,.29,.29),ln(av-.72,.08,fv));',
        ' }else if(c<10.5){', // runway and taxiway (the Guide's: .125 concrete, white centreline dashes, edge lines)
        '  alb=vec3(.125,.125,.13)*(.9+.2*bn(p,40.,fw))*(.96+.08*bn(p,4.,fw));',
        '  if(c<9.5){float m=ln(av-(hw-1.),.9,fv)+ln(v,.45,fv)*dsh(u,30.,60.,fu);',
        '   float th=min(jA,jB);m+=step(6.,th)*step(th,51.)*step(av,hw-3.)*step(1.8,av)*ln(abs(fract(av/3.6)-.5)*3.6,1.8,fv);',
        '   m+=step(300.,th)*step(th,345.)*ln(av-9.5,4.5,fv);',
        '   m+=(step(150.,th)*step(th,172.)+step(450.,th)*step(th,472.))*ln(av-7.,2.,fv);',
        '   alb*=1.-.3*exp(-v*v/40.)*smoothstep(150.,300.,th)*(1.-smoothstep(700.,1100.,th))*(.6+.8*bn(p,6.,fw));',
        '   alb=mix(alb,vec3(.55),clamp(m,0.,1.)*.9);alb*=1.+.15*step(hw,av);}',
        '  else{alb=mix(alb,vec3(.5,.42,.1),clamp(ln(v,.2,fv),0.,1.)*.9);alb=mix(alb,vec3(.5,.42,.1),clamp(ln(av-(hw-.3),.15,fv),0.,1.)*.8);alb*=1.+.12*step(hw,av);}',
        ' }else if(c<11.5){', // apron: concrete slabs (the Guide's)
        '  alb=vec3(.15,.15,.148)*(.9+.2*bn(p,40.,fw))*(.96+.08*bn(p,5.,fw));vec2 jd=abs(fract(p/7.5+.5)-.5)*7.5;alb*=1.-.3*max(ln(jd.x,.04,fp.x),ln(jd.y,.04,fp.y));',
        ' }else if(c<12.5){', // walls, parapets, piers, deck undersides: weathered concrete (the Guide's wall albedo)
        '  alb=vec3(.3,.27,.23)*.72*(.85+.3*bn(vec2(u,vW.y)*vec2(.3,1.),4.,fr));if(lanes>2.5)alb*=.6;',
        '  amb=skyLight(N)*.9;',
        ' }else{', // monorail beam
        '  alb=vec3(.3,.29,.28)*(.9+.2*bn(p,3.,fw));amb=skyLight(N)*.9;',
        ' }',
        ' gl_FragColor=vec4(alb*(amb+Lm),1.);',
        ' #include <fog_fragment>',
        ' #include <tonemapping_fragment>',
        // the warm wash of a lit main road seen from a few km: the far view's own street glow ribbon (farview.worker.js ribbon(): the same
        // width, strength and colour by class, its pools averaged), eased in from 4 to 7 km, so by the time these roads fade out (7 to 10 km)
        // and its ribbon shows through, the two are the same light and no line shows where they hand over
        ' if(c<4.5&&uRib.x>0.){float rmp=mod(floor(fl/16.),2.),tone=mod(floor(fl/256.),2.);',
        '  float rh=c<.5?(rmp>.5?9.:tone>.5?18.:30.):c<2.5?16.:9.,ik=c<.5?(rmp>.5?.13:.8):c<2.5?.4:.13;vec3 rc=c<.5&&rmp<.5?vec3(1.,.6,.3):vec3(1.,.58,.28);',
        '  float q=av/rh;float gw=q<1.?exp(-q*q*3.2)*(1.-q*q):0.;float mw=mix(.83,1.,smoothstep(4.,14.,fu));float bw=uBoxOn>.5?mix(.4,1.,smoothstep(0.,uRib.y,dOut)):1.;',
        '  vec3 wc=rc*ik*uRib.x*gw*mw*bw*smoothstep(uRib.z,uRib.w,dist);',
        '  #ifdef USE_FOG\n  wc*=1.-.55*(1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth));\n  #endif',
        '  gl_FragColor.rgb+=tmap(wc);}',
        // a landing tile fades in over half a second (uBornG: when it arrived), never a hard square of roads
        ' float gin=clamp((uNowG-uBornG)/.5,0.,1.);gin*=gin*(3.-2.*gin);if(gin<.01)discard;',   // (not yet begun: no depth either, so the sun pass never sees an unseen road)
        ' gl_FragColor=vec4(gl_FragColor.rgb*far,far)*gin;}'].join('\n');
      // the fog chunk's depth is a varying in r128 ("fogDepth"): read it under another name for the drape's added light
      GFS = GFS.replace(/vFogDepthG/g, 'fogDepth');

      var shared = ['uRib', 'uLow', 'uTime', 'uCam', 'uTgt', 'uAmbOut', 'uLampK', 'uHeadK', 'uLiftK', 'uBox', 'uBoxOn', 'uRes', 'uUp', 'uRight', 'uLM', 'uAO', 'uLMBox', 'uLMS', 'uAmb', 'uCtxK'];
      /* a tile's first appearance: the road surface fades in over half a second from its arrival (and again when a kept tile
         comes back on screen) */
      var NOWG = { value: performance.now() / 1000 }, fadeUntil = 0;
      this.fadeTick = function () { NOWG.value = performance.now() / 1000; if (performance.now() < fadeUntil) ctx.requestFrame(); };
      function refade(g) { if (ctx.shot) return; var t = performance.now() / 1000; g.children.forEach(function (m) { if (m.name !== 'ground') return; (Array.isArray(m.material) ? m.material : [m.material]).forEach(function (x) { if (x.uniforms && x.uniforms.uBornG) x.uniforms.uBornG.value = t; }); }); fadeUntil = performance.now() + 550; ctx.requestFrame(); }
      function withShared(u) { shared.forEach(function (k) { u[k] = U[k]; }); return u; }
      function groundMat(tlm, tint, size, mid, solid) {
        var u = withShared(FOGU({ uTLM: { value: tlm }, uTint: { value: tint }, uTS: { value: size }, uCut: mid ? cutM : cutN, uNowG: NOWG,
          uBornG: { value: solid || ctx.shot ? -100 : performance.now() / 1000 } }));
        if (!solid && !ctx.shot) fadeUntil = performance.now() + 550;
        var o = { uniforms: u, vertexShader: GVS, fragmentShader: GFS, fog: true, side: T.FrontSide, extensions: { derivatives: true } };
        if (solid) { o.transparent = false; o.depthWrite = true; o.side = T.DoubleSide; }
        else { o.transparent = true; o.depthWrite = true; o.blending = T.CustomBlending; o.blendSrc = T.OneFactor; o.blendDst = T.OneMinusSrcAlphaFactor; o.blendSrcAlpha = T.ZeroFactor; o.blendDstAlpha = T.OneFactor; }
        return new T.ShaderMaterial(o);
      }

      /* ---------------- boxes: lamp poles (the Guide's .2 grey), parked cars ---------------- */
      var boxGeo = (function () {
        var P = [], N = [], part = [], I = [];
        function bx(pt, slim) {
          var F = [[[1, 0, 0], [[.5, 0, .5], [.5, 0, -.5], [.5, 1, -.5], [.5, 1, .5]]], [[-1, 0, 0], [[-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5]]],
            [[0, 0, 1], [[-.5, 0, .5], [.5, 0, .5], [.5, 1, .5], [-.5, 1, .5]]], [[0, 0, -1], [[.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, -.5], [.5, 1, -.5]]],
            [[0, 1, 0], [[-.5, 1, .5], [.5, 1, .5], [.5, 1, -.5], [-.5, 1, -.5]]]];
          F.forEach(function (f) { if (slim && f[0][2] !== 0) return; var b = P.length / 3; f[1].forEach(function (v) { P.push(v[0], v[1], v[2]); N.push(f[0][0], f[0][1], f[0][2]); part.push(pt); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); });
        }
        bx(0); bx(1, true);
        var g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
        g.setAttribute('part', new T.Float32BufferAttribute(part, 1)); g.setIndex(I); return g;
      })();
      var boxMat = new T.ShaderMaterial({ uniforms: withShared(FOGU({})), fog: true, extensions: { derivatives: true },
        vertexShader: ['#include <fog_pars_vertex>', COMMON, 'attribute float part;attribute vec4 iP;attribute vec4 iA;attribute vec4 iB;attribute vec4 iO;attribute vec3 iC;',
          'varying vec3 vN;varying vec3 vW;varying vec3 vC;varying float vK;varying float vPart;varying float vY;',
          'void main(){vec3 lp=position;float k=iA.w;',
          ' if(part<.5){lp*=iA.xyz;lp.y+=iO.y;}else{lp*=iB.xyz;lp.y+=iB.w;lp.z+=iO.x;}',
          ' float cr=cos(iP.w),sr=sin(iP.w);vec3 r=vec3(lp.x*cr+lp.z*sr,lp.y,-lp.x*sr+lp.z*cr);vec3 n=vec3(normal.x*cr+normal.z*sr,normal.y,-normal.x*sr+normal.z*cr);',
          ' vec4 w=modelMatrix*vec4(iP.xyz+r,1.);vec4 b=modelMatrix*vec4(iP.xyz,1.);float d=length(b.xyz-uCam);',
          ' float fd=k<.5?1.-smoothstep(350.,500.,d):1.-smoothstep(650.,900.,d);',
          ' if(fd<=0.||inGuide(b.xyz)){gl_Position=vec4(2.,2.,2.,1.);return;}',
          ' w.xyz=mix(b.xyz,w.xyz,fd);w.y+=.06;vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vC=iC;vK=k;vPart=part;vY=lp.y;',
          ' vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;', '#include <fog_vertex>', '}'].join('\n'),
        fragmentShader: ['#include <fog_pars_fragment>', COMMON, SKY, 'varying vec3 vN;varying vec3 vW;varying vec3 vC;varying float vK;varying float vPart;varying float vY;',
          'void main(){vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);float cv=clamp(dot(N,V),0.,1.);float fr=.04+.96*pow(1.-cv,5.);',
          ' vec3 alb=vC;vec3 c;',
          ' if(vK<.5)c=alb*skyLight(vec3(.6,.4,0.))*.8;',   // a pole (js/strip.js lampPoles)
          ' else{bool glass=vPart>.5&&N.y<.5;alb=glass?vec3(.02,.022,.028):vC;c=alb*skyLight(N)*.9+skyRefl(reflect(-V,N))*fr*(glass?.9:.35);}',
          ' gl_FragColor=vec4(c,1.);', '#include <fog_fragment>', '#include <tonemapping_fragment>', '}'].join('\n')
      });

      /* ---------------- lights: traffic (the Guide's car lamps), lamp heads (the Guide's beads), airport lights ---------------- */
      var lightGeo = (function () {
        var P = [], I = [];
        for (var s = 0; s < 3; s++) { var b = P.length / 3; P.push(-1, -1, s, 1, -1, s, 1, 1, s, -1, 1, s); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
        var g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
      })();
      var lightMat = new T.ShaderMaterial({ uniforms: withShared(FOGU({})), fog: true, transparent: true, depthWrite: false, side: T.DoubleSide,
        blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
        vertexShader: ['#include <fog_pars_vertex>', COMMON, 'uniform float fogDensity;uniform float uCars;attribute vec4 tA;attribute vec4 tB;attribute vec4 tC;attribute vec4 tD;uniform vec2 uRes;uniform vec3 uUp;uniform vec3 uRight;',
          'varying vec3 vHC;varying vec3 vTC;varying vec3 vBlob;varying float vSharp;varying vec2 vHW;varying float vBeam;varying vec2 vL;varying float vMode;varying float vR;varying vec3 vCol;',
          'float px1(vec3 w){mat4 VP=projectionMatrix*viewMatrix;vec4 a=VP*vec4(w,1.),b=VP*vec4(w+uUp,1.);return length((b.xy/b.w-a.xy/a.w)*uRes*.5);}',
          'void main(){float slot=position.z;vec2 cn=position.xy;vec4 hide=vec4(2.,2.,2.,1.);vMode=0.;vHC=vTC=vBlob=vCol=vec3(0.);vSharp=0.;vHW=vec2(1.);vBeam=0.;vL=vec2(0.);vR=.5;',
          ' if(tD.w<0.){', // a static light, up to three per instance: the Guide's lamp-head bead (js/strip.js lampHeads)
          '  if(slot>tC.w-.5){gl_Position=hide;return;}',
          '  vec3 P=slot<.5?tA.xyz:slot<1.5?tB.xyz:tC.xyz;vec3 col=tD.rgb*uHeadK;float aS=-tD.w;',
          '  if(tA.w>0.){float ph=fract(uTime/tA.w-tB.w);col*=smoothstep(.0,.02,ph)*(1.-smoothstep(.02,.09,ph));}',
          '  vec4 w=modelMatrix*vec4(P,1.);if(inGuide(w.xyz)){gl_Position=hide;return;}float d=length(uCam-w.xyz);if(d>10000.){gl_Position=hide;return;}',
          '  w.xyz+=(uCam-w.xyz)/d*(.3+d*d*4e-8*uLiftK);',
          '  float pm=px1(w.xyz);float px=aS*pm;float ps=min(max(px*2.4,1.25*2.2),64.);vR=max(px/ps,.42);float a=clamp(px/1.2,0.,1.);float fc=tA.w>0.?2.:tB.w;float K=mix(.85,1.,a)*mix(1.,.55,smoothstep(1400.,5200.,d))*(fc<.5?1.-smoothstep(450.,1100.,d):fc<1.5?mix(1.,.15,smoothstep(700.,3500.,d)):mix(1.,.35,smoothstep(1500.,6000.,d)));if(K<.004){gl_Position=hide;return;}',
          '  vCol=col*K*(1.-smoothstep(0.,1.,1.-exp(-fogDensity*fogDensity*d*d)))*(1.-smoothstep(7000.,10000.,d));vMode=1.;vL=cn;',
          '  vec4 mvPosition=viewMatrix*w;vec4 c0=projectionMatrix*mvPosition;gl_Position=vec4(c0.xy+cn*ps/uRes*c0.w,c0.z,c0.w);',
          '  #include <fog_vertex>',
          '  return;}',
          // a car: positions along a straight chunk in a flow anchored at tile edges, so cars run on across them
          ' if(uCars<.5){gl_Position=hide;return;}',   /* site controls */
          ' float s0=tA.w,s1=tB.w,gap=tC.z,v=tC.y;float L=max(s1-s0,.01);',
          ' float q=s0+mod(tC.w+v*uTime-s0+slot*gap,3.*gap);if(q>s1){gl_Position=hide;return;}',
          ' float id=mod(floor((q-tC.w-v*uTime)/gap+.5),max(tD.x,1.));float tint=ih(vec2(id,tD.z),tD.y);',
          ' if(tint<.35){gl_Position=hide;return;}',
          ' vec3 D=(tB.xyz-tA.xyz)/L;vec3 P=tA.xyz+D*(q-s0);vec3 nL=normalize(vec3(D.z,0.,-D.x));P+=nL*tC.x;',
          ' vec4 wq=modelMatrix*vec4(P,1.);if(inGuide(wq.xyz)){gl_Position=hide;return;}',
          ' vec3 d=normalize(mat3(modelMatrix)*D)*sign(v);vec3 r=vec3(-d.z,0.,d.x);vec3 ip=wq.xyz;',
          ' float D2=length(uCam-ip);if(D2>10000.){gl_Position=hide;return;}',
          ' float pxm=px1(ip);vec3 vd=normalize(ip-uCam);float fs=max(.4,abs(vd.y));',
          ' float minM=1.3/pxm/fs;float HL=max(2.3,minM*.5),HW=max(.95,minM*.5);',
          ' float beam=clamp((pxm-1.)/2.5,0.,1.);float front=HL+11.*beam,wq2=max(HW,1.7*beam);',
          ' float a=cn.x>0.?front:-HL;vec3 wp=ip+d*a+r*cn.y*wq2;vL=vec2(a,cn.y*wq2);vHW=vec2(HL,HW);',
          ' vec2 hz=normalize(vd.xz+1e-5);float f=dot(d.xz,hz);float wh=.05+.95*smoothstep(-.2,.6,-f),wt=.07+.93*smoothstep(-.2,.6,f);',
          ' float al=.75+.5*tint;vHC=vec3(1.,.86,.66)*wh*al*2.;vTC=vec3(1.,.07,.035)*wt*al*2.4;vBeam=beam*al*wh;',
          ' vSharp=smoothstep(2.,5.,pxm)*smoothstep(.45,.95,(2.3*.95)/(HL*HW));float E=.565*(1.+3.*(1.-vSharp));vBlob=(vHC+vTC)*E*2.5/(3.1416*HL*HW);',
          ' float fk=(1.-smoothstep(0.,1.,1.-exp(-fogDensity*fogDensity*D2*D2)))*(1.-smoothstep(7000.,10000.,D2))*(uBoxOn>.5?smoothstep(0.,250.,boxOut(ip)):1.);vHC*=fk;vTC*=fk;vBlob*=fk;vBeam*=fk;',
          ' wp+=(uCam-wp)/max(length(uCam-wp),1.)*(.3+D2*D2*4e-8*uLiftK);',
          ' vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;',
          ' #include <fog_vertex>', '}'].join('\n'),
        fragmentShader: ['#include <fog_pars_fragment>', 'varying vec3 vHC;varying vec3 vTC;varying vec3 vBlob;varying float vSharp;varying vec2 vHW;varying float vBeam;varying vec2 vL;varying float vMode;varying float vR;varying vec3 vCol;',
          'float g(vec2 q,float r){return exp(-dot(q,q)/(r*r));}',
          'void main(){',
          ' if(vMode>.5){vec2 q=vL*.5;float d=length(q)*2.;float r=vR;float core=mix(exp(-d*d*5.5),1.-smoothstep(r*.45,r,d),smoothstep(.43,.6,r));float halo=exp(-d*d*14.)*(1.-d)*.12;',
          '  float a=max(core,halo);if(d>1.)discard;gl_FragColor=vec4(vCol*a,1.);}',
          ' else{vec2 q=vL;vec2 sy=vec2(q.x,abs(q.y));',
          '  vec3 det=vHC*g(sy-vec2(2.3,.66),.28)+vTC*g(sy-vec2(-2.3,.64),.26);',
          '  det+=vec3(1.,.82,.6)*vBeam*.05*smoothstep(2.,4.,q.x)*(1.-smoothstep(5.,13.,q.x))*exp(-q.y*q.y/(.8+q.x*.12));',
          '  vec3 blob=vBlob*exp(-2.5*(q.x*q.x/(vHW.x*vHW.x)+q.y*q.y/(vHW.y*vHW.y)));',
          '  gl_FragColor=vec4(mix(blob,det,vSharp),1.);}',
          ' #include <tonemapping_fragment>', '}'].join('\n')
      });

      /* site controls */ lightMat.uniforms.uCars = (window.VDMSite && VDMSite.cars) || { value: 1 };

      /* ---------------- the Guide's roads at its box edge, for the worker (world metres; 14 numbers a segment) ---------------- */
      var groads = null;
      function guideRoads() {
        if (groads) return groads;
        var S = VX && VX.strip, L = S && S.roadList, b = S && S.bbox; if (!L || !b) return [];
        var out = [];
        L.forEach(function (r) {
          if (!r.p || r.p.length < 2) return;
          for (var i = 1; i < r.p.length; i++) {
            var a = r.p[i - 1], c = r.p[i], near = false;
            [a, c].forEach(function (q) { var dx = Math.min(Math.abs(q[0] - b.x0), Math.abs(q[0] - b.x1)), dy = Math.min(Math.abs(q[1] - b.y0), Math.abs(q[1] - b.y1)); if (dx < 160 || dy < 160) near = true; });
            if (!near) continue;
            out.push(a[0], -a[1], c[0], -c[1], r.cum[i - 1], r.cum[i], r.w, r.lanes, r.oneway ? 1 : 0, r.c, r.blvd ? 1 : 0, r.level || 0, 0, 0);
          }
        });
        return (groads = out);
      }

      function edgeDecks() { var o = []; (ctx.edgeDecks || []).forEach(function (d) { o.push(d.x, d.z, d.height, d.width); }); return o; }
      /* ---------------- tiles ---------------- */
      function tex(data, n) {
        var t = new T.DataTexture(data, n, n, T.RGBAFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true;
        t.anisotropy = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; if (VX && VX.freeTex) VX.freeTex(t); return t;
      }
      function sphere(size) { return new T.Sphere(new T.Vector3(0, 0, 0), size * 0.75 + 60); }
      function geom(d, pre) {
        var g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(d[pre + 'position'], 3)); g.setAttribute('normal', new T.BufferAttribute(d[pre + 'normal'], 3));
        g.setAttribute('aA', new T.BufferAttribute(d[pre + 'aA'], 4)); g.setAttribute('aB', new T.BufferAttribute(d[pre + 'aB'], 4)); g.setAttribute('aC', new T.BufferAttribute(d[pre + 'aC'], 4));
        g.setIndex(new T.BufferAttribute(d[pre + 'index'], 1)); return g;
      }
      /* only the cells of a mesh that are in view are sent (VDM.drawCells, buildings.js), and of those not the ones the shader would throw away
         whole: near cells wholly outside the circle where the near and mid tiles meet, mid ones wholly inside it, anything past 10 km. Other
         cameras (the sun's) leave out only what they do not see. &cells=0 draws whole meshes in the order they were written, to compare */
      function inView(mesh, cells, mid) {
        if (!VDM.drawCells || !cells) return; var main = false, W = null;
        mesh.onBeforeRender = function (r, s, cam) { main = cam === ctx.camera; };
        VDM.drawCells(mesh, cells, function (i, near) {
          if (!main) return 1; if (near > 10010) return 0;
          if (!W) { var e = mesh.matrixWorld.elements, n = cells.length / 9; W = new Float64Array(n * 4); for (var k = 0; k < n; k++) { W[4 * k] = cells[9 * k + 3] * e[0] + e[12]; W[4 * k + 1] = cells[9 * k + 5] * e[10] + e[14]; W[4 * k + 2] = cells[9 * k + 6] * e[0] + e[12]; W[4 * k + 3] = cells[9 * k + 8] * e[10] + e[14]; } }
          var R = cutN.value.x; if (R <= 0) return mid ? 1 : 0;
          var tx = U.uTgt.value.x, tz = U.uTgt.value.y, x0 = W[4 * i] - tx, z0 = W[4 * i + 1] - tz, x1 = W[4 * i + 2] - tx, z1 = W[4 * i + 3] - tz;
          if (mid) return Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1)) < R - 20 ? 0 : 1;
          return Math.hypot(Math.max(x0, 0, -x1), Math.max(z0, 0, -z1)) > R + 20 ? 0 : 1; });
      }
      function build(mid) { return function (tile, d) {
        var g = new T.Group(), sz = tile.size, lm = tex(d.lm, d.lmN), ti = tex(d.tint, d.tN);
        g.userData = { size: sz, tex: [lm, ti], mid: mid };
        if (d.index && d.index.length) {
          var geo = geom(d, ''); geo.boundingSphere = sphere(sz);
          var mat = groundMat(lm, ti, sz, mid, false), m;
          if (mid && d.groups) { m = new T.Mesh(geo, [mat]); m.userData.quads = d.groups; geo.clearGroups(); geo.addGroup(0, d.index.length, 0); }
          else { m = new T.Mesh(geo, mat); inView(m, d.cells, mid); }
          // mid tiles draw after the far view's street glow ribbons (renderOrder 4) and cover them by their alpha, so the glow takes over
          // smoothly as the roads fade out from 7 to 10 km; near tiles keep the old order (the glow is under their opaque roads anyway)
          m.renderOrder = mid ? MIDRO : 2; m.name = 'ground'; g.add(m);
        }
        if (d.s_index && d.s_index.length) {
          var sg = geom(d, 's_'); sg.computeBoundingSphere();
          var sm = new T.Mesh(sg, groundMat(lm, ti, sz, mid, true)); sm.name = 'context-ground-decks'; inView(sm, d.s_cells, mid); g.add(sm);
        }
        if (d.nBox) {
          var bg = new T.InstancedBufferGeometry(); bg.index = boxGeo.index; ['position', 'normal', 'part'].forEach(function (k) { bg.setAttribute(k, boxGeo.attributes[k]); });
          bg.setAttribute('iP', new T.InstancedBufferAttribute(d.bP, 4)); bg.setAttribute('iA', new T.InstancedBufferAttribute(d.bA, 4)); bg.setAttribute('iB', new T.InstancedBufferAttribute(d.bB, 4));
          bg.setAttribute('iO', new T.InstancedBufferAttribute(d.bO, 4)); bg.setAttribute('iC', new T.InstancedBufferAttribute(d.bC, 3)); bg.instanceCount = d.nBox; bg.boundingSphere = sphere(sz);
          bg.userData = { all: d.nBox, cars: d.nBox - (d.nPost || 0) };
          var bm = new T.Mesh(bg, boxMat); bm.name = 'boxes'; g.add(bm);
        }
        if (d.nLight) {
          var lg = new T.InstancedBufferGeometry(); lg.index = lightGeo.index; lg.setAttribute('position', lightGeo.attributes.position);
          ['tA', 'tB', 'tC', 'tD'].forEach(function (k) { lg.setAttribute(k, new T.InstancedBufferAttribute(d[k], 4)); }); lg.instanceCount = d.nLight; lg.boundingSphere = sphere(sz);
          var lmsh = new T.Mesh(lg, lightMat); lmsh.renderOrder = 6; lmsh.name = 'lights'; g.add(lmsh);
        }
        self.state.tiles++;
        if (ctx.sunDirty && d.s_index && d.s_index.length) ctx.sunDirty();
        ctx.requestFrame();
        return g;
      }; }
      function drop(tile, g) {
        g.children.forEach(function (m) { m.geometry.dispose(); if (m.name === 'ground' || m.name === 'context-ground-decks') { (Array.isArray(m.material) ? m.material : [m.material]).forEach(function (x) { x.dispose(); }); } });
        g.userData.tex.forEach(function (t) { t.dispose(); });
        self.state.tiles--;
      }
      var nearR = LOW ? 1100 : 2200, MIDRO = +(ctx.query.get('gro') || 4.5);   // &gro=2: the mid tiles' old draw order (for comparison pictures)
      function P(mode) { return function () { return { mode: mode, tier: LOW ? 'low' : Q.tier, whole: !VDM.drawCells, box: boxOn ? [GB.x0, GB.z0, GB.x1, GB.z1] : null, groads: boxOn ? guideRoads() : [], edecks: boxOn ? edgeDecks() : [] }; }; }
      function nearOn(V) { return V.dist < (LOW ? 2200 : 3300); }
      ctx.tiles.addLayer({ id: 'ground-near', source: 'omt', zoom: 14, groundZoom: CFG.groundZoom || 13, demPad: 0.35, usesMask: true, maxTiles: LOW ? 6 : 16,
        range: function (V) { return nearOn(V) ? nearR + 150 : 0; },
        worker: { script: SCRIPT, fn: 'vdm-ground' }, params: P('near'), onTile: build(false), onRemove: drop, onShow: function (tile, g) { refade(g); } });
      ctx.tiles.addLayer({ id: 'ground-mid', source: 'omt', zoom: 13, groundZoom: CFG.groundZoom || 13, demPad: 0.18, usesMask: true, maxTiles: LOW ? 6 : 16,
        range: function () { return LOW ? 8000 : 10000; }, minRange: function (V) { return nearOn(V) ? nearR : 0; },
        worker: { script: SCRIPT, fn: 'vdm-ground' }, params: P('mid'), onTile: build(true), onRemove: drop, onShow: function (tile, g) { refade(g); } });
      this.nearOn = nearOn; this.nearR = nearR; this.cutN = cutN; this.cutM = cutM; this.U = U; this.v3 = new T.Vector3(); this.v4 = new T.Vector3();
    },
    frame: function (ctx) {
      var U = this.U, V = ctx.view; if (!U) return; if (this.fadeTick) this.fadeTick();
      U.uTgt.value.set(V.target.x, V.target.z);
      var on = this.nearOn(V), R = on ? this.nearR : 0; this.cutN.value.x = R; this.cutM.value.x = R;
      var r = ctx.renderer; if (r) { var sz = r.getDrawingBufferSize ? r.getDrawingBufferSize(this.v4) : null; if (sz) U.uRes.value.set(sz.x, sz.y); }
      U.uUp.value.copy(V.up); U.uRight.value.copy(V.right);
      var FU = ctx.farview && ctx.farview.U; if (FU && FU.uRibGain && ctx.query.get('wash') !== '0') { U.uRib.value.x = FU.uRibGain.value; if (FU.uBoxBand) U.uRib.value.y = FU.uBoxBand.value; } else U.uRib.value.x = 0;
      var cam = V.eye, v3 = this.v3, tx = V.target.x, tz = V.target.z;
      ['ground-near', 'ground-mid'].forEach(function (id) {
        var L = ctx.tiles.layer(id); if (!L) return;
        L.root.children.forEach(function (tg) {
          var g = tg.children[0]; if (!g) return; var e = tg.matrixWorld.elements; v3.setFromMatrixPosition(tg.matrixWorld);
          var hs = (g.userData.size || 2000) / 2, dd = v3.distanceTo(cam) - 1.42 * hs;
          g.children.forEach(function (m) {
            if (m.name === 'boxes') { var ud = m.geometry.userData; m.visible = dd < 900; m.geometry.instanceCount = dd < 500 ? ud.all : ud.cars; }   // cars first, then poles (poles only within 500 m)
            else if (m.name === 'lights') m.visible = dd < 10000;
            else if (m.userData.quads) {   // &cells=0, mid: leave out the quadrants wholly under the near circle
              var qd = m.userData.quads, groups = [], cur = null;
              for (var q = 0; q < 4; q++) {
                var cnt = qd[2 * q + 1]; if (!cnt) continue;
                var qx = (q & 1) ? hs / 2 : -hs / 2, qz = (q & 2) ? hs / 2 : -hs / 2, inside = R > 0;
                for (var c = 0; c < 4 && inside; c++) { var px = e[12] + e[0] * (qx + ((c & 1) ? hs / 2 : -hs / 2)), pz = e[14] + e[10] * (qz + ((c & 2) ? hs / 2 : -hs / 2)); if (Math.hypot(px - tx, pz - tz) > R - 60) inside = false; }
                if (inside) { cur = null; continue; }
                if (cur && cur.start + cur.count === qd[2 * q]) cur.count += cnt; else { cur = { start: qd[2 * q], count: cnt, materialIndex: 0 }; groups.push(cur); }
              }
              m.geometry.groups = groups; m.visible = groups.length > 0;
            }
          });
        });
      });
    }
  });
})();
