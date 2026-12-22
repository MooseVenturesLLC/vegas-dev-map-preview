/* A's Stadium, the Athletics ballpark (id 1979), Tourism, Under Construction. Hero model, pass 3.
   Research and every source: app/models/notes-hero.md. Reference pictures: _photos/1979/ and _photos/1979/research/.
   What is built here, in the stadium's own frame (u toward the great window, which faces the corner of the Strip and
   Tropicana; v 90 degrees to the left of u, toward the south-west):
   - the roof: five arch trusses that lean like a fan of pennants, a clad shell between each pair, glazed clerestory
     crescents facing north under each arch, the great cable-net window under the lowest arch (finished state);
   - the seating bowl round a real baseball field (home plate to the south-east, centre field toward the window);
   - the concourse ring (glass at plaza level, the silver band, the outfield terrace), the paved apron;
   - under construction (the live status): the concrete bowl complete, four arch trusses up with connecting trusses,
     the fifth (the window arch) still on its shoring towers, red lattice crawler cranes on the field, laydown, hoarding.
   Purpose-built geometry and two purpose-built materials (the skin: cladding, fascia, clerestory glass, roof soffit,
   field, video board; the window: cable net and glass), plus the kit for the bowl, steel and site. Sky-lit only: the
   Guide's last-sun pass adds the sun and the shadows. */
(function () {
'use strict';
var T = window.THREE, PI = Math.PI, TAU = PI * 2;

/* ---------------------------------------------------------------- shared GLSL ---------------------------------------- */
var SKY_STUB = 'vec3 skyLight(vec3 N){float up=clamp(N.y*.5+.5,0.,1.);return mix(vec3(.04,.045,.06),vec3(.32,.43,.7),up*up*(3.-2.*up))+vec3(.11,.11,.14)*max(dot(N,vec3(-.94,.34,0.)),0.);}\n' +
  'vec3 skyRefl(vec3 R){float e=R.y;float west=clamp(-R.x*.5+.5,0.,1.);vec3 c=mix(vec3(.11,.13,.22),vec3(.03,.06,.19),smoothstep(0.,.5,e));' +
  'c+=vec3(.34,.16,.06)*west*west*exp(-abs(e)*16.);c=mix(c,vec3(.045,.045,.055),smoothstep(0.,-.15,e));c+=vec3(1.,.78,.5)*.3*exp(-pow((e+.06)*14.,2.));return c;}\n';
function skyGLSL() {
  var S = window.VX && window.VX.sky, g = S && typeof S.glsl === 'string' ? S.glsl : '';
  return (/vec3\s+skyRefl\s*\(/.test(g) && /vec3\s+skyLight\s*\(/.test(g)) ? g + '\n' : SKY_STUB;
}
var NOISE = 'float hH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}\n' +
  'float hN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hH(i),hH(i+vec2(1,0)),f.x),mix(hH(i+vec2(0,1)),hH(i+vec2(1,1)),f.x),f.y);}\n' +
  'float hL(float d,float w,float fw){return 1.-smoothstep(w,w+fw*1.5+1e-4,abs(d));}\n';

/* The skin material: a MeshStandardMaterial (scene lights = the Guide's sky, fog, tone mapping) whose look is chosen per
   vertex by aH = (mode, u, v, w). Modes: 0 metal shingle cladding, 1 arch fascia (w > 1.5: the name), 2 clerestory and
   curtain glass seen from outside, 3 roof soffit seen from inside, 4 the field (u, v = field metres from home plate,
   w = metres to the field's edge), 5 video board, 6 white steel. */
var SKIN_FRAG = [
  'uniform float uHT;uniform sampler2D uTxt;uniform vec2 uTxtSpan;',
  'varying vec4 vH;varying vec3 vHW;',
  'float hPat;vec2 hId;float hFar;float hRefl;float hSheen;',
  'void heroSurf(out vec3 alb,out float rg,out vec3 E){',
  ' float md=floor(vH.x+.5);vec2 q=vH.yz;alb=vec3(.3);rg=.8;E=vec3(0.);hPat=1.;hId=vec2(0.);hFar=0.;hRefl=0.;hSheen=0.;',
  ' if(md<.5){', // metal shingle cladding: staggered diagonal panels lapped like scales
  '  vec2 r=vec2(q.x*.82+q.y*.57,-q.x*.57+q.y*.82);vec2 g=r/vec2(2.9,1.1);float row=floor(g.y);g.x+=.5*mod(row,2.);',
  '  vec2 id=vec2(floor(g.x),row);vec2 f=fract(g);vec2 fw=fwidth(g);float far=smoothstep(.08,.3,max(fw.x,fw.y));',
  '  float sy=1.-smoothstep(.04,.04+fw.y,min(f.y,1.-f.y));float sx=1.-smoothstep(.02,.02+fw.x,min(f.x,1.-f.x));',
  '  float lap=mix(.84,1.05,smoothstep(0.,.9,f.y));float pv=.9+.2*hH(id+vH.w*7.);',
  '  vec2 cg=r/vec2(11.6,5.5);vec2 cf=fract(cg);vec2 cfw=fwidth(cg);float cfar=smoothstep(.12,.45,max(cfw.x,cfw.y));',
  '  float seam=1.-smoothstep(.006,.006+cfw.x*1.2,min(cf.x,1.-cf.x));float course=1.-smoothstep(.01,.01+cfw.y*1.2,min(cf.y,1.-cf.y));',
  '  float blk=.9+.2*hH(floor(cg)+vH.w*5.);',
  '  float pat=mix(pv*lap*(1.-.32*sy)*(1.-.18*sx),.95,far);',
  '  pat*=mix(blk*(1.-.35*seam)*(1.-.08*course),mix(blk,1.,.5),cfar)*(1.+.1*seam*(1.-cfar));',
  '  float wx=.93+.12*hN(q/27.+vH.w*3.);',
  '  alb=vec3(.25,.26,.278)*pat*wx;rg=.3;hPat=pat;hId=id+vH.w*13.;hFar=far;hRefl=1.35;hSheen=1.;',
  ' }else if(md<1.5){', // fascia: the deep edge band along each arch, smooth brushed metal, vertical joints
  '  float fu=fwidth(q.x);float j=hL(fract(q.x/2.4+.5)-.5,.02,fu/2.4)*(1.-smoothstep(.3,.8,fu));',
  '  alb=vec3(.37,.375,.385)*(1.-.18*j)*(.97+.06*hN(q*vec2(.05,.4)));rg=.25;hRefl=.9;hSheen=1.3;E=alb*vec3(1.,.96,.9)*.1;',
  '  if(vH.w>1.5){float su=(vH.w-2.-uTxtSpan.x)/(uTxtSpan.y-uTxtSpan.x);float sv=q.y;',
  '   if(su>0.&&su<1.&&sv>.12&&sv<.88){float a=texture2D(uTxt,vec2(1.-su,1.-(sv-.12)/.76)).r;E+=vec3(1.,.97,.92)*a*.95;alb*=1.-.8*a;}}',
  ' }else if(md<2.5){', // glass from outside: mullions and transoms, dark glass that mirrors the sky, interior glow
  '  vec2 g=q/vec2(1.8,2.4);vec2 fw=fwidth(g);float far=smoothstep(.25,.7,max(fw.x,fw.y));',
  '  float m=max(1.-smoothstep(.03,.03+fw.x,abs(fract(g.x)-.5)),1.-smoothstep(.022,.022+fw.y,abs(fract(g.y)-.5)));m=mix(m,.1,smoothstep(.06,.3,max(fw.x,fw.y)));',
  '  alb=mix(vec3(.012,.014,.017),vec3(.34,.35,.36),m);rg=mix(.06,.4,m);hRefl=1.6*(1.-m);hSheen=1.6*(1.-m);',
  '  vec2 tq=q/vec2(6.,4.);float tl=(1.-smoothstep(.04,.04+fwidth(tq.x),abs(fract(tq.x+tq.y*.5)-.5)))*(1.-far);',
  '  E=vec3(1.,.9,.78)*(.012+.006*hN(q/9.)+.02*tl)*(1.-m);',
  '  if(vH.w>4.5){vec2 lq=q/7.;vec2 lw=fwidth(lq);float lat=max(1.-smoothstep(.03,.03+lw.x+lw.y,abs(fract(lq.x+lq.y)-.5)),1.-smoothstep(.03,.03+lw.x+lw.y,abs(fract(lq.x-lq.y)-.5)));',
  '   lat=mix(lat,.12,smoothstep(.1,.4,max(lw.x,lw.y)));alb=mix(alb,vec3(.5,.51,.52),lat*.55*(1.-m));E+=vec3(.92,.94,.97)*lat*.07*(1.-m);}',
  ' }else if(md<3.5){', // roof soffit from inside: white panels between a lattice of steel, lit by the bowl lights
  '  vec2 g=q/vec2(7.,5.);vec2 fw=fwidth(g);float far=smoothstep(.2,.6,max(fw.x,fw.y));',
  '  float m=max(hL(fract(g.x)-.5,.04,fw.x),hL(fract(g.y)-.5,.04,fw.y));float dg=hL(fract(g.x+g.y)-.5,.025,fw.x+fw.y)*.6;',
  '  float l=mix(max(m,dg),.16,far);alb=mix(vec3(.5,.5,.49),vec3(.3,.31,.32),l);rg=.8;E=alb*vec3(1.,.95,.88)*.11;',
  ' }else if(md<4.5){', // the field
  '  float d=length(q),th=atan(q.y,q.x);vec2 fw=fwidth(q);float pw=max(fw.x,fw.y);',
  '  float ck=step(.5,fract(q.x/7.6+.25))+step(.5,fract(q.y/7.6+.25));ck=mod(ck,2.);',
  '  float st=mix(mix(.93,1.05,ck),.99,smoothstep(.4,1.5,pw));',
  '  vec3 grass=vec3(.038,.1,.026)*st*(.92+.14*hN(q/4.));',
  '  vec3 dirt=vec3(.30,.135,.06)*(.92+.14*hN(q*1.3));vec3 track=vec3(.21,.1,.05)*(.92+.14*hN(q*1.1));vec3 chalk=vec3(.62,.62,.6);',
  '  float p=(q.x+q.y)*.7071,o=(q.x-q.y)*.7071;',                       // p along the third-base line, o along the first-base line
  '  vec2 md2=q-vec2(18.44,0.);float arc=1.-smoothstep(29.-pw,29.+pw,length(md2));arc*=step(-1.5,min(p,o));',
  '  float gsq=step(.95,p)*step(p,26.4)*step(.95,o)*step(o,26.4);',
  '  float bases=max(max(1.-smoothstep(3.8,4.,length(vec2(p-27.43,o))),1.-smoothstep(3.8,4.,length(vec2(p,o-27.43)))),1.-smoothstep(3.8,4.,length(vec2(p-27.43,o-27.43))));',
  '  float dirtA=max(arc*(1.-gsq),max(bases*step(-.5,min(p,o)),1.-smoothstep(3.9,4.1,d)));',
  '  dirtA=max(dirtA,1.-smoothstep(2.6,2.8,length(md2)));',
  '  dirtA=max(dirtA,step(abs(p),.46)*step(0.,o)*step(o,27.43));dirtA=max(dirtA,step(abs(o),.46)*step(0.,p)*step(p,27.43));',
  '  vec3 c=mix(grass,dirt,dirtA);',
  '  float tr=1.-smoothstep(4.4,4.7,vH.w);c=mix(c,track,tr);',
  '  float fl=max(step(abs(p),.06+pw*.5)*step(0.,o),step(abs(o),.06+pw*.5)*step(0.,p))*(1.-tr*.0);',
  '  float bx=max(max(step(abs(p-27.43),.2)*step(abs(o),.2),step(abs(p),.2)*step(abs(o-27.43),.2)),step(abs(p-27.43),.2)*step(abs(o-27.43),.2));',
  '  float box=max(hL(abs(q.y)-1.6,.04,pw)*step(abs(q.x),1.8)*step(.3,abs(q.y)),hL(abs(q.x)-1.8,.04,pw)*step(abs(q.y),1.6)*step(.3,abs(q.y)));',
  '  c=mix(c,chalk,max(max(fl,bx),max(box*.8,1.-smoothstep(.25,.3,d))));',
  '  alb=c;rg=.9;E=c*vec3(1.,.97,.92)*1.05;',
  ' }else if(md<5.5){', // video board: an A's line-up graphic in green and gold, LED pitch close up
  '  vec2 g=q;float fu=fwidth(g.x);vec3 bg=vec3(.03,.16,.07);',
  '  float pan=step(g.x,.38);float lines=step(.55,fract(g.y*11.))*step(.42,g.x)*step(g.x,.95)*step(.12,g.y)*step(g.y,.86);',
  '  vec3 c=mix(bg,vec3(.05,.3,.12),pan*(.6+.4*hN(g*vec2(9.,7.))));c=mix(c,vec3(.95,.8,.25),lines*step(.5,hH(floor(g*vec2(30.,11.)))));',
  '  c+=vec3(.9,.75,.2)*step(.9,g.y)*.6;float px=mix(.75+.25*step(.3,fract(g.x*900.)),.9,smoothstep(.2,.6,fu*900.));',
  '  alb=vec3(.02);rg=.6;E=c*.9*px;',
  ' }else if(md>7.5&&md<8.5){', // seating: rows on a concrete rake, pale aisles, vomitories; w = rake length (+1000 bare concrete)
  '  float bare=step(999.,vH.w),L=vH.w-1000.*bare;float rr=q.y/.86;float fr=fwidth(rr);float far=smoothstep(.25,.7,fr);',
  '  float seat=1.-smoothstep(.0,fr*1.2,abs(fract(rr)-.45)-.2);float riser=1.-smoothstep(.0,fr*1.2,abs(fract(rr)-.92)-.06);',
  '  float fu=fwidth(q.x);float ai=1.-smoothstep(.65,.65+fu*1.5,abs(fract(q.x/15.+.5)-.5)*15.);ai=mix(ai,1.3/15.,smoothstep(.15,.5,fu));',
  '  float vx=abs(fract((q.x+7.5)/30.+.5)-.5)*30.;float vom=(1.-smoothstep(2.2,2.2+fu*1.5,vx))*step(L*.45,q.y)*step(q.y,L*.45+3.4)*step(10.,L);',
  '  vec3 conc=vec3(.42,.405,.37)*(.92+.12*hN(q/3.));',
  '  if(bare>.5){float pour=1.-smoothstep(.04,.04+fu*1.5,abs(fract(q.x/9.)-.5)*9.-4.45);float tie=step(.82,fract(q.x/.6))*riser*(1.-far);',
  '   vec3 c=conc*mix(.9+.1*seat,.96,far)*(1.-.18*riser*(1.-far))*(1.-.2*pour)*(1.-.35*tie);c*=1.-.6*vom;',
  '   alb=c;rg=.9;E=vec3(1.,.9,.75)*.02*vom;',
  '  }else{vec3 sg=vec3(.022,.1,.055)*(.9+.2*hH(floor(vec2(q.x/.52,rr))));',
  '   vec3 c=mix(conc*.7,sg,mix(seat,.55,far));c=mix(c,conc*1.05,riser*.5*(1.-far));c=mix(c,conc*1.15,ai);c=mix(c,vec3(.01),vom*.9);',
  '   alb=c;rg=.7;E=c*vec3(1.,.95,.86)*1.1+vec3(1.,.8,.55)*.05*vom;}',
  ' }else if(md>8.5&&md<9.5){', // plaza paving: bands radiating from the ballpark, concentric joints, granite strips
  '  float r=length(q),an=atan(q.y,q.x);vec2 pq=vec2(an*r,r);vec2 g=pq/vec2(1.2,1.2);vec2 fw=fwidth(g);float far=smoothstep(.15,.5,max(fw.x,fw.y));',
  '  float j=max(1.-smoothstep(.03,.03+fw.x,abs(fract(g.x)-.5)-.47),1.-smoothstep(.03,.03+fw.y,abs(fract(g.y)-.5)-.47));j=mix(j,.08,far);',
  '  float sa=fract(an/(3.14159/24.)+.5);float band=1.-smoothstep(.0,fwidth(an/(3.14159/24.))*1.5,abs(sa-.5)-(.8/max(r,1.))/(3.14159/24.));',
  '  float ring=1.-smoothstep(.0,fw.y*1.5,abs(fract(r/14.)-.5)*14.-.7);',
  '  vec3 c=vec3(.36,.34,.31)*(.92+.1*hH(floor(g))*(1.-far)+.06*hN(q/7.));c=mix(c,vec3(.16,.155,.15),max(band,ring)*.85);c*=1.-.25*j;',
  '  alb=c;rg=.85;',
  ' }else if(md>9.5){', // the raised letters' faces: white channel letters, lit
  '  alb=vec3(.6,.6,.58);rg=.4;E=vec3(1.,.97,.92)*1.15;',
  ' }else if(md>6.5){', // graded construction fill: compacted dirt, tyre tracks, crane mats, wet patches
  '  float n1=hN(q/9.),n2=hN(q*.9+3.),n3=hN(q/31.+7.);vec2 fw=fwidth(q);float pw=max(fw.x,fw.y);',
  '  vec3 c=vec3(.2,.15,.1)*(.8+.3*n1+.12*n2)*(.9+.2*n3);',
  '  float tk=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 r=q*mat2(cos(fi*1.9),sin(fi*1.9),-sin(fi*1.9),cos(fi*1.9));float y=r.y+8.*sin(r.x/23.+fi*4.)+fi*17.;',
  '   float d=abs(mod(y,46.)-23.);tk=max(tk,(1.-smoothstep(1.,1.+pw*1.5,abs(d-1.2)))*(1.-smoothstep(.15,.6,pw)));}',
  '  c*=1.-.22*tk;float wet=smoothstep(.62,.7,hN(q/14.+11.));c*=1.-.25*wet;',
  '  alb=c;rg=.95;',
  ' }else{', // white steel
  '  alb=vec3(.44,.45,.46);rg=.5;hRefl=.4;',
  ' }',
  '}'
].join('\n');

function skinMaterial(txt) {
  var m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .6, metalness: 0 });
  var U = { uHT: { value: 0 }, uTxt: { value: txt }, uTxtSpan: { value: new T.Vector2(0, 1) } };
  m.userData.u = U; m.extensions = { derivatives: true };
  m.onBeforeCompile = function (sh) {
    Object.keys(U).forEach(function (k) { sh.uniforms[k] = U[k]; });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aH;varying vec4 vH;varying vec3 vHW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=aH;vHW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + skyGLSL() + NOISE + SKIN_FRAG)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 hA;float hR;vec3 hE;heroSurf(hA,hR,hE);diffuseColor.rgb=hA;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=hR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=0.;')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif(floor(vH.x+.5)<.5)gl_FragColor.a=.8;')
      .replace('#include <emissivemap_fragment>', [
        'totalEmissiveRadiance=hE;',
        'if(hRefl>0.){vec3 Nw=normalize(inverseTransformDirection(normal,viewMatrix));',
        ' Nw=normalize(Nw+(vec3(hH(hId),hH(hId+3.1),hH(hId+7.7))-.5)*.09*(1.-hFar));',
        ' vec3 Vw=normalize(vHW-cameraPosition);vec3 Rw=reflect(Vw,Nw);float F=.04+.96*pow(1.-clamp(dot(-Vw,Nw),0.,1.),5.);',
        ' totalEmissiveRadiance+=skyRefl(Rw)*(.18+F*1.1)*hRefl*hPat*.55;',
        ' vec3 SD=normalize(vec3(-.84,.25,-.485));float sp=max(dot(Rw,SD),0.);float lit=smoothstep(-.05,.2,dot(Nw,SD));',
        ' totalEmissiveRadiance+=vec3(1.,.64,.34)*(pow(sp,5.)*.07+pow(sp,36.)*.35+pow(sp,260.)*1.3)*hSheen*lit*(.6+.4*hPat);}'
      ].join('\n'));
  };
  m.customProgramCacheKey = function () { return 'hero-skin-1979-v3' + (window.VX && window.VX.sky ? 'vx' : 'stub'); };
  return m;
}

/* the great window: a cable-net glass wall, transparent, the sky in it at grazing angles */
function windowMaterial() {
  var m = new T.ShaderMaterial({
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {}]), fog: true, transparent: true, depthWrite: false,
    extensions: { derivatives: true },
    vertexShader: ['attribute vec2 aQ;varying vec2 vQ;varying vec3 vW;varying vec3 vN;', '#include <fog_pars_vertex>',
      'void main(){vQ=aQ;vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;vN=normalize(mat3(modelMatrix)*normal);',
      'vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;', '#include <fog_vertex>', '}'].join('\n'),
    fragmentShader: [skyGLSL(), NOISE, 'varying vec2 vQ;varying vec3 vW;varying vec3 vN;', '#include <fog_pars_fragment>',
      'void main(){vec2 g=vQ/vec2(1.5,1.5);vec2 fw=fwidth(g);float mf=max(fw.x,fw.y);',
      ' vec2 d=abs(fract(g)-.5);float c1=1.-smoothstep(.006,.006+fw.x,d.x),c2=1.-smoothstep(.006,.006+fw.y,d.y);',
      ' float node=1.-smoothstep(.05,.05+mf,length(d));float net=mix(max(max(c1,c2)*.5,node*.9),.035,smoothstep(.04,.2,mf));',
      ' vec3 N=normalize(vN);vec3 V=normalize(vW-cameraPosition);if(dot(N,V)>0.)N=-N;vec3 R=reflect(V,N);',
      ' float F=.05+.95*pow(1.-clamp(dot(-V,N),0.,1.),5.);',
      ' vec3 c=skyRefl(R)*1.6;',
      ' float az=atan(R.z,R.x);float tw=hH(vec2(floor(az*90.),3.));float th=.02+.09*tw*tw;',      // the Strip's towers mirrored: lit columns above a bright band
      ' float sk=step(-.02,R.y)*step(R.y,th)*step(.35,tw);vec2 wq=vec2(az*900.,R.y*600.);float win=step(.55,hH(floor(wq)))*sk;',
      ' c=mix(c,vec3(.05,.045,.05)+vec3(1.,.78,.5)*.55*win,sk*.85);c+=vec3(1.,.8,.55)*.35*exp(-pow((R.y+.01)*40.,2.));',
      ' float lu=dot(c,vec3(.3,.55,.15));float a=.035+F*.45+clamp(lu*.9,0.,.35)*(.4+.6*F);',
      ' c=mix(c,vec3(.42,.43,.45),net);a=max(a,net*.75);',
      ' gl_FragColor=vec4(c,clamp(a,0.,.92));', '#include <fog_fragment>', '#include <tonemapping_fragment>', '}'].join('\n')
  });
  return m;
}

/* the name on the window arch, drawn once into a small canvas (white letters, wide tracking, as on the rendering) */
var TXT = null;
function nameTexture() {
  if (TXT) return TXT;
  var c = document.createElement('canvas'); c.width = 1024; c.height = 128; var x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#fff';
  x.font = 'bold 96px Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  var s = 'ATHLETICS', sp = 112, x0 = 512 - sp * (s.length - 1) / 2;
  for (var i = 0; i < s.length; i++) x.fillText(s[i], x0 + i * sp, 66);
  TXT = new T.CanvasTexture(c); TXT.anisotropy = 8; TXT.minFilter = T.LinearMipmapLinearFilter; TXT.flipY = true;
  return TXT;
}

/* ---------------------------------------------------------------- the model ------------------------------------------ */
VDMModels.define('1979', {
  name: "A's Stadium",
  archetype: 'stadium',
  status: 'Under Construction',
  clear: 100,
  rot: 0,
  note: 'Bjarke Ingels Group and HNTB design: a ballpark under five overlapping metal-clad shells, each carried by a ' +
    'freestanding steel arch truss of nearly 700 feet; the arches lean like a fan, lowest over the great cable-net window ' +
    'that faces the corner of the Strip and Tropicana, tallest (290 feet above the field) in the middle, with north-facing ' +
    'glazed crescents between the shells. About 33,000 capacity, nine acres. Placed on the ballpark outline traced in the ' +
    'map data (9.2 acres, centre about 55 m west and 100 m north of the project point), window toward the corner. ' +
    'Assumed (not published): arch lean angles and heights other than the tallest, field dimensions (typical 330, 375, ' +
    '400 feet), seat colour, deck heights. Under construction as reported in October to December 2026: concrete bowl ' +
    'complete, four arch trusses up with connecting trusses, the fifth (taken here to be the window arch) on its shoring ' +
    'towers, crawler cranes inside the bowl, no cladding yet. The finished look shows the clad shells, the window, the field.',
  build: function (K, info) {
    var R = K.begin(info, { color: '#fff1de', material: { podium: '#c9ccd0', stone: '#dcdcd8', light: '#fff4e4', glass: '#232c2a' } });
    var uc = R.status === 'uc', lite = !!(K.cfg && K.cfg.lite);
    // picture switch for the finished look in the live scene: &hero1979=finished (or =uc)
    var qs = (window.location && window.location.search || '').match(/[?&]hero1979=(\w+)/); if (qs) uc = qs[1] === 'uc';

    /* ---- the stadium's frame: centre on the traced outline, u toward the window (the corner), v to its left ---- */
    var C0 = [-52.9, 100.9], AX = 146.8 * PI / 180, ca = Math.cos(AX), sa = Math.sin(AX);
    function P(u, v, h) { return [C0[0] + u * ca - v * sa, C0[1] + u * sa + v * ca, h || 0]; }
    function polar(r, ph, h) { return P(r * Math.cos(ph), r * Math.sin(ph), h); }
    function xy(p) { return [p[0], p[1]]; }

    /* ---- the arches (assumed geometry fitted to the published section and the 290-foot height) ---- */
    var RF = 106, HOME = -58;
    var AR = [{ uA: 36, uB: 52, H: 56, au: 92 }, { uA: 24, uB: 30, H: 84, au: 52 }, { uA: 10, uB: 0, H: 88.4, au: 12 },
      { uA: 0, uB: -24, H: 83, au: -30 }, { uA: -8, uB: -44, H: 66, au: -70 }];
    AR.forEach(function (a) {
      a.A = [a.uA, Math.sqrt(RF * RF - a.uA * a.uA)]; a.B = [a.uB, -Math.sqrt(RF * RF - a.uB * a.uB)];
      var dx = a.B[0] - a.A[0], dy = a.B[1] - a.A[1], l = Math.hypot(dx, dy); a.n = [-dy / l, dx / l];       // in-plane horizontal normal, toward +u
      var cu = (a.A[0] + a.B[0]) / 2; a.d = (a.au - cu) / a.n[0]; a.len = l;
    });
    function rho(s) { return Math.pow(Math.max(0, Math.sin(PI * s)), .62); }
    function archUV(k, s, drop) {          // [u, v, h] on arch k; drop lowers the rise (truss bottom chord, shell back edges)
      var a = AR[k], r = rho(s), f = Math.max(0, r - (drop || 0) / a.H);
      return [a.A[0] + (a.B[0] - a.A[0]) * s + a.n[0] * a.d * f, a.A[1] + (a.B[1] - a.A[1]) * s + a.n[1] * a.d * f, a.H * f];
    }
    function arch(k, s, drop) { var q = archUV(k, s, drop); return P(q[0], q[1], q[2]); }
    // the plane normal of arch k (unit, data space [x, y, h]): horizontal n tilted by the lean
    function planeN(k) { var a = AR[k], L = Math.hypot(a.d, a.H), ch = a.H / L, sh = a.d / L; var nu = a.n[0] * ch, nv = a.n[1] * ch;
      return [nu * ca - nv * sa, nu * sa + nv * ca, -sh]; }
    var GAP = [0, 19, 13, 9, 7.5], FAS = 4.6, FASK = [7.2, 4.6, 4.6, 4.6, 4.6];   // clerestory crescent height under arches 1..4 at the crown; fascia depth

    /* ---- the field outline (foul territory edge and outfield wall), in field metres (a toward centre field, b left) ---- */
    function wallR(th) { return 122 - 21.4 * Math.pow(Math.min(1, Math.abs(th) / (PI / 4)), 1.7); }
    var FP = [], i, j, k;
    for (i = 0; i <= 30; i++) { var th = -PI / 4 + i / 30 * PI / 2; FP.push([Math.cos(th) * wallR(th), Math.sin(th) * wallR(th)]); }
    var off = 18, q45 = Math.SQRT1_2;
    FP.push([100.6 * q45 - off * q45, 100.6 * q45 + off * q45]);
    for (i = 0; i <= 12; i++) { var t2 = 3 * PI / 4 + i / 12 * PI / 2; FP.push([Math.cos(t2) * off, Math.sin(t2) * off]); }
    FP.push([100.6 * q45 - off * q45, -100.6 * q45 - off * q45]);
    var FPuv = FP.map(function (p) { return [p[0] + HOME, p[1]]; });
    function rEdge(ph) {                     // distance from the centre to the field edge along angle ph (uv frame)
      var dx = Math.cos(ph), dy = Math.sin(ph), best = 1e9;
      for (var m = 0; m < FPuv.length; m++) { var a = FPuv[m], b = FPuv[(m + 1) % FPuv.length], ex = b[0] - a[0], ey = b[1] - a[1];
        var den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
        var t = (a[0] * ey - a[1] * ex) / den, s = (a[0] * dy - a[1] * dx) / den; if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6 && t < best) best = t; }
      return best;
    }

    /* ================================================= the skin: custom geometry ================================ */
    var SP = [], SN = [], SH = [], CORE = [], DET = [], nVert = 0;
    function sv(p, n, a) { SP.push(p[0], p[2], -p[1]); SN.push(n[0], n[2], -n[1]); SH.push(a[0], a[1], a[2], a[3]); return nVert++; }
    /* grid surface f(s, t) -> data point [x, y, h]; faces away from `from`; aH = [mode, u (m along s), v (m along t), w] */
    function grid(f, nu, nv, mode, o) {
      o = o || {}; var Pg = [], ii, jj;
      for (ii = 0; ii <= nu; ii++) { Pg.push([]); for (jj = 0; jj <= nv; jj++) Pg[ii].push(f(ii / nu, jj / nv)); }
      var U = [], V = [];
      for (ii = 0; ii <= nu; ii++) { U.push([]); V.push([]); for (jj = 0; jj <= nv; jj++) {
        U[ii].push(ii ? U[ii - 1][jj] + d3(Pg[ii][jj], Pg[ii - 1][jj]) : 0); V[ii].push(jj ? V[ii][jj - 1] + d3(Pg[ii][jj], Pg[ii][jj - 1]) : 0); } }
      var mi = nu >> 1, mj = nv >> 1, nm = nrm(Pg, mi, mj, nu, nv), pm = Pg[mi][mj], fr = o.from;
      var flip = fr ? ((nm[0] * (pm[0] - fr[0]) + nm[1] * (pm[1] - fr[1]) + nm[2] * (pm[2] - fr[2])) < 0) : !!o.flip;
      var ids = [], list = o.detail ? DET : CORE;
      for (ii = 0; ii <= nu; ii++) { ids.push([]); for (jj = 0; jj <= nv; jj++) { var n = nrm(Pg, ii, jj, nu, nv); if (flip) n = [-n[0], -n[1], -n[2]];
        var uu = o.uv ? o.uv(ii / nu, jj / nv) : [U[ii][jj], V[ii][jj]], w = o.w ? o.w(ii / nu, jj / nv) : (o.w0 || 0);
        ids[ii].push(sv(Pg[ii][jj], n, [mode, uu[0], uu[1], w])); } }
      for (ii = 0; ii < nu; ii++) for (jj = 0; jj < nv; jj++) { var a0 = ids[ii][jj], a1 = ids[ii + 1][jj], a2 = ids[ii + 1][jj + 1], a3 = ids[ii][jj + 1];
        if (!flip) list.push(a0, a1, a2, a0, a2, a3); else list.push(a0, a2, a1, a0, a3, a2); }
    }
    function d3(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
    function nrm(Pg, ii, jj, nu, nv) {     // data-space normal from the grid's neighbours: du x dv in [x, y, h] (right-handed x, y, h)
      var a = Pg[Math.min(nu, ii + 1)][jj], b = Pg[Math.max(0, ii - 1)][jj], c = Pg[ii][Math.min(nv, jj + 1)], d = Pg[ii][Math.max(0, jj - 1)];
      var du = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dv = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
      var n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]], l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-9) { // degenerate at a foot: use the neighbours one further in
        var a2 = Pg[Math.min(nu, ii + 2)][jj], b2 = Pg[Math.max(0, ii - 2)][jj]; du = [a2[0] - b2[0], a2[1] - b2[1], a2[2] - b2[2]];
        n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]]; l = Math.hypot(n[0], n[1], n[2]) || 1; }
      // data (x, y, h) to scene (x, h, -y) keeps handedness (determinant +1), so du x dv is the normal in both
      return [n[0] / l, n[1] / l, n[2] / l];
    }
    var NU = lite ? 28 : 44, IN = P(0, 0, -40);

    /* back edge of shell k: under arch k+1 by the crescent, or the rim at the back of the bowl for the last shell */
    var RIMB = { a0: Math.atan2(AR[4].A[1], AR[4].A[0]), a1: Math.atan2(AR[4].B[1], AR[4].B[0]) + TAU };
    function rimBack(s) { var ph = RIMB.a0 + (RIMB.a1 - RIMB.a0) * s; return P(Math.cos(ph) * RF, Math.sin(ph) * RF, 44 * Math.pow(Math.max(0, Math.sin(PI * s)), .3)); }
    function backEdge(k, s) {
      if (k === 4) return rimBack(s);
      // under the next arch: lowered by the crescent and set forward, so the glass leans back and faces the north sky
      var a = AR[k + 1], g = GAP[k + 1] * Math.pow(rho(s), .8), p = arch(k + 1, s), nu = a.n[0], nv = a.n[1];
      return [p[0] + (nu * ca - nv * sa) * g * .4, p[1] + (nu * sa + nv * ca) * g * .4, p[2] - g];
    }
    var OPB = [15, 15, 14, 12], OPA = [8, 9, 7, 6];     // the glazed arched openings where shells 0..3 meet the ground (NE, SW feet)
    function shellPt(k, s, t) {
      if (k === 4) return shRaw(k, s, t);
      var st = Math.sin(PI * t), hB = OPB[k] * st, hA = OPA[k] * st;
      var s0 = hA > .05 ? solveS(k, t, hA, 0) : 0, s1 = hB > .05 ? solveS(k, t, hB, 1) : 1;
      return shRaw(k, s0 + (s1 - s0) * s, t);
    }
    function solveS(k, t, h, end) { var lo = end ? .5 : 0, hi = end ? 1 : .5;
      for (var it = 0; it < 22; it++) { var m = (lo + hi) / 2, hm = shRaw(k, m, t)[2]; if (end) { if (hm > h) lo = m; else hi = m; } else { if (hm > h) hi = m; else lo = m; } }
      return (lo + hi) / 2; }
    function shRaw(k, s, t) {
      var A = arch(k, s), B = backEdge(k, s), bl = (k === 4 ? 7 : 3.2) * Math.sin(PI * t) * Math.pow(rho(s), .7);
      var p = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
      var dx = p[0] - IN[0], dy = p[1] - IN[1], dh = p[2] - IN[2], dl = Math.hypot(dx, dy, dh) || 1;
      return [p[0] + dx / dl * bl, p[1] + dy / dl * bl, p[2] + dh / dl * bl];
    }
    function fasciaPt(k, s, t) { return arch(k, s, FASK[k] * t * Math.min(1, rho(s) * 3)); }   // t 0 = top edge, 1 = bottom edge

    if (!uc) {
      for (k = 0; k < 5; k++) {
        (function (k) {
          var nv = k === 4 ? 10 : 6;
          grid(function (s, t) { return shellPt(k, s, t); }, NU, nv, 0, { from: IN, w0: k });                       // top
          grid(function (s, t) { var p = shellPt(k, s, t); return [p[0], p[1], p[2] - .9]; }, NU, nv, 3, { flip: false, from: [C0[0], C0[1], 400], detail: true });  // soffit
          // the fascia along the arch (the name on the window arch)
          var span = AR[k].len;
          grid(function (s, t) { return fasciaPt(k, s, t); }, NU, 1, 1, { from: P(-200, 0, -60), uv: function (s, t) { return [s * span, t]; },
            w: null });
          grid(function (s, t) { var p = fasciaPt(k, s, t); return [p[0], p[1], p[2]]; }, NU, 1, 6, { from: P(300, 0, 60), detail: true });
          if (k < 4) [[1, AR[k].B, AR[k + 1].B], [0, AR[k].A, AR[k + 1].A]].forEach(function (e) {   // the arched openings at the feet: glass, and the shell's edge
            var f0 = P(e[1][0], e[1][1], 0), f1 = P(e[2][0], e[2][1], 0);
            grid(function (t, z) { var top = shellPt(k, e[0], t), b = [f0[0] + (f1[0] - f0[0]) * t, f0[1] + (f1[1] - f0[1]) * t, 0];
              return [b[0] + (top[0] - b[0]) * z, b[1] + (top[1] - b[1]) * z, top[2] * z]; }, 10, 3, 2, { from: IN });
            grid(function (t, z) { var top = shellPt(k, e[0], t); return [top[0], top[1], top[2] - .9 * z]; }, 10, 1, 1, { from: IN });
          });
          if (k < 4) {   // the clerestory crescent: from this shell's back edge up to the next arch's fascia
            grid(function (s, t) { var lo = backEdge(k, s), hi = fasciaPt(k + 1, s, 1);
              return [lo[0] + (hi[0] - lo[0]) * t, lo[1] + (hi[1] - lo[1]) * t, lo[2] + (hi[2] - lo[2]) * t]; }, NU, 2, 2, { from: P(-300, 0, 0), w0: 5 });
          }
        })(k);
      }
      // curtain glass at the back of the bowl, from the concourse band up to the last shell's rim
      grid(function (s, t) { var p = rimBack(s), h0 = Math.min(15, p[2]); return [p[0], p[1], h0 + (p[2] - h0) * t]; }, NU, 2, 2, { from: P(0, 0, 20) });
    }

    /* ---- the name on the window arch: raised channel letters traced from the font onto the leaning fascia ---- */
    if (!uc) (function () {
      var txt = 'ATHLETICS', fs = 40, cv = document.createElement('canvas'), g = cv.getContext('2d'), font = '600 ' + fs + 'px "Helvetica Neue", Helvetica, Arial, sans-serif';
      var sp = fs * 1.3, tw = Math.ceil(sp * txt.length) + 4, th = Math.ceil(fs * 1.15); cv.width = tw; cv.height = th;
      g.font = font; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center';
      for (var c = 0; c < txt.length; c++) g.fillText(txt[c], 2 + sp * (c + .5), th / 2 + 1);
      var px = g.getImageData(0, 0, tw, th).data, on = function (x, y) { return px[(y * tw + x) * 4 + 3] > 110; }, y0r = th, y1r = 0, x, y;
      for (y = 0; y < th; y++) for (x = 0; x < tw; x++) if (on(x, y)) { if (y < y0r) y0r = y; if (y > y1r) y1r = y; }
      var rects = [], open = {};
      for (y = y0r; y <= y1r + 1; y++) { var runs = {}; x = 0;
        while (y <= y1r && x < tw) { if (on(x, y)) { var a0 = x; while (x < tw && on(x, y)) x++; runs[a0 + ':' + x] = 1; } else x++; }
        Object.keys(open).forEach(function (key) { if (!runs[key]) { rects.push(open[key].concat([y])); delete open[key]; } else delete runs[key]; });
        Object.keys(runs).forEach(function (key) { var p = key.split(':'); open[key] = [+p[0], +p[1], y]; }); }
      var sA = .29, sB = .71, tT = .14, tB = .86, pn = planeN(0), dep = .7;
      function F(px2, py2) { var s2 = sB - px2 / tw * (sB - sA), t2 = tT + (py2 - y0r) / (y1r + 1 - y0r) * (tB - tT); return fasciaPt(0, s2, t2); }
      function up(p) { return [p[0] + pn[0] * dep, p[1] + pn[1] * dep, p[2] + pn[2] * dep]; }
      function quad(a, b, c2, d, n, md) {   // emit with the winding that matches n
        var e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c2[0] - a[0], c2[1] - a[1], c2[2] - a[2]];
        var cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], ok = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0;
        var ia = sv(a, n, [md, 0, 0, 0]), ib = sv(b, n, [md, 0, 0, 0]), ic = sv(c2, n, [md, 0, 0, 0]), id = sv(d, n, [md, 0, 0, 0]);
        if (ok) CORE.push(ia, ib, ic, ia, ic, id); else CORE.push(ia, ic, ib, ia, id, ic); }
      rects.forEach(function (r) {
        var b0 = F(r[0], r[2]), b1 = F(r[1], r[2]), b2 = F(r[1], r[3]), b3 = F(r[0], r[3]), f0 = up(b0), f1 = up(b1), f2 = up(b2), f3 = up(b3);
        quad(f0, f1, f2, f3, pn, 10);
        [[b0, b1, f1, f0], [b1, b2, f2, f1], [b2, b3, f3, f2], [b3, b0, f0, f3]].forEach(function (q) {
          var mx = (q[0][0] + q[1][0]) / 2 - (b0[0] + b2[0]) / 2, my = (q[0][1] + q[1][1]) / 2 - (b0[1] + b2[1]) / 2, mh = (q[0][2] + q[1][2]) / 2 - (b0[2] + b2[2]) / 2, ml = Math.hypot(mx, my, mh) || 1;
          quad(q[0], q[1], q[2], q[3], [mx / ml, my / ml, mh / ml], 6); });
      });
    })();

    /* ---- the field: the outline triangulated as a fan of rings, field coordinates per vertex (finished: turf and
       diamond; under construction: graded fill) ---- */
    {
      var fc = [40, 0], nR = 7, FPd = [];        // a point inside (field metres), rings toward the edge
      for (i = 0; i < FP.length; i++) { var a = FP[i], b = FP[(i + 1) % FP.length], L2 = Math.hypot(b[0] - a[0], b[1] - a[1]), nS = Math.max(1, Math.ceil(L2 / 6));
        for (j = 0; j < nS; j++) FPd.push([a[0] + (b[0] - a[0]) * j / nS, a[1] + (b[1] - a[1]) * j / nS]); }
      var rings = [];
      for (j = 0; j <= nR; j++) { var tt = j / nR, rr = []; FPd.forEach(function (p) { var e = Math.hypot(p[0] - fc[0], p[1] - fc[1]);
        var qa = fc[0] + (p[0] - fc[0]) * tt, qb = fc[1] + (p[1] - fc[1]) * tt; rr.push(sv(P(qa + HOME, qb, uc ? .12 : .3), [0, 0, 1], [uc ? 7 : 4, qa, qb, (1 - tt) * e])); }); rings.push(rr); }
      for (j = 0; j < nR; j++) for (i = 0; i < FPd.length; i++) { var i1 = (i + 1) % FPd.length;
        // CCW seen from above in the uv frame is CCW in data space (a rotation), and up in data is up in the scene
        DET.push(rings[j][i], rings[j + 1][i], rings[j + 1][i1]); DET.push(rings[j][i], rings[j + 1][i1], rings[j][i1]); }
    }

    /* ---- the apron round the building: radial paving (finished) or haul roads in graded fill (under construction) ---- */
    grid(function (s, t) { return polar(109 + t * 17, s * TAU, uc ? .1 : .06); }, lite ? 90 : 144, 3, uc ? 7 : 9,
      { from: [C0[0], C0[1], -200], uv: function (s, t) { var r = 109 + t * 17; return [Math.cos(s * TAU) * r, Math.sin(s * TAU) * r]; }, detail: true });

    /* ---- the video board in right-centre field, facing home plate (finished) ---- */
    if (!uc) {
      var bc = [32, -44], bw = 56, bh = 28, by0 = 36, faceA = Math.atan2(0 - bc[1], HOME - bc[0]);
      var tx = -Math.sin(faceA), ty = Math.cos(faceA);
      grid(function (s, t) { return P(bc[0] + tx * (s - .5) * bw, bc[1] + ty * (s - .5) * bw, by0 + t * bh); }, 4, 2, 5,
        { from: P(bc[0] - Math.cos(faceA) * 50, bc[1] - Math.sin(faceA) * 50, 50), uv: function (s, t) { return [1 - s, t]; }, detail: true });
      grid(function (s, t) { return P(bc[0] + tx * (s - .5) * bw - Math.cos(faceA) * 2, bc[1] + ty * (s - .5) * bw - Math.sin(faceA) * 2, by0 + t * bh); }, 4, 2, 6,
        { from: P(bc[0] + Math.cos(faceA) * 50, bc[1] + Math.sin(faceA) * 50, 50), detail: true });
    }

    /* ================================================= the bowl (kit) ============================================ */
    var NPH = lite ? 90 : 144, phs = [];
    for (i = 0; i < NPH; i++) phs.push(i / NPH * TAU);
    var rE = phs.map(rEdge), rL = rE.map(function (r) { return Math.min(r + 24, 100); });
    function ringPts(rf, h) { return phs.map(function (ph, m) { var p = polar(typeof rf === 'function' ? rf(m, ph) : rf, ph); return [p[0], p[1]]; }); }
    function onArc(ph, a0, a1) { var d = ((ph - a0) % TAU + TAU) % TAU; return d <= ((a1 - a0) % TAU + TAU) % TAU; }
    var seatAlb = uc ? '#b9b4aa' : '#21473a', Lseat = uc ? R.L.seats('#b9b4aa', .05, 400) : R.L.seats('#21473a', 1.1, 18);
    // lower bowl, all the way round (outfield bleachers included)
    grid(function (s, t) { var x = s * NPH, m = Math.floor(x) % NPH, f = x - Math.floor(x), m2 = (m + 1) % NPH, ph = s * TAU;
      var r0 = rE[m] + (rE[m2] - rE[m]) * f, r1 = rL[m] + (rL[m2] - rL[m]) * f; return polar(r0 + .6 + (r1 - r0 - .6) * t, ph, 1.6 + 8.9 * t); },
      NPH, lite ? 3 : 6, 8, { from: P(0, 0, -300), w0: (uc ? 1000 : 0) + 24, detail: true });
    // the field wall (padded, dark green) facing the field, its lit top line
    var edge = ringPts(function (m) { return rE[m] + .4; }).reverse();
    R.walls(edge, 0, 1.6, R.L.concrete(.04, uc ? '#a9a49a' : '#1e3a2c'), 0);
    if (!uc) R.walls(edge, 1.45, 1.6, R.L.light('#fff2c8', .55), 0);
    // the main concourse deck all round at 10.5 m, open to the field; the outfield terrace toward the window
    var conc = ringPts(function (m) { return rL[m]; }), outer = ringPts(106.5);
    R.band(conc, outer, 10.5, 10.5, uc ? R.L.concrete(.03, '#a8a398') : R.L.road(-2, 1000, 0));
    R.walls(conc.slice().reverse(), 10.5, 11.6, uc ? R.L.paint('#e0702a', .05) : R.L.light('#eef4ff', .35), 10.5);     // glass rail (edge protection on site)
    // the upper deck behind home plate: suites under it, a lit ribbon board on its front
    var U0 = 122 * PI / 180, U1 = 238 * PI / 180, nU = lite ? 30 : 48;
    function rAt(ph, arr) { var x = ph / TAU * NPH, m = Math.floor(x) % NPH, f = x - Math.floor(x); return arr[m] + (arr[(m + 1) % NPH] - arr[m]) * f; }
    function uFront(ph) { return Math.max(rAt(ph, rL) - 9, 70); }
    grid(function (s, t) { var ph = U0 + (U1 - U0) * s, r0 = uFront(ph); return polar(r0 + (104 - r0) * t, ph, 23 + 12.5 * t); }, nU, lite ? 3 : 6, 8,
      { from: P(0, 0, -300), w0: (uc ? 1000 : 0) + 36, detail: true });
    // rails along the rows of the upper deck front and the cross aisle, lit in the finished state
    var rl = []; for (i = 0; i <= nU; i++) { var phr = U0 + (U1 - U0) * i / nU; rl.push(xy(polar(uFront(phr) + .3, phr))); }
    R.walls(rl.slice().reverse(), 23, 24.05, uc ? R.L.paint('#d8682a', .05) : R.L.light('#eef2ff', .3), 23, 0, true);
    R.surface(function (s, t) { var ph = U0 + (U1 - U0) * s, r0 = uFront(ph); return polar(r0 + (104 - r0) * t, ph, 19.5 + 9 * t); }, nU, 2,
      R.L.concrete(.05, '#8e8a84'), { from: P(0, 0, 300) });
    var fr = []; for (i = 0; i <= nU; i++) { var ph2 = U0 + (U1 - U0) * i / nU; fr.push(xy(polar(uFront(ph2), ph2))); }
    R.walls(fr.slice().reverse(), 19.5, 23, uc ? R.L.concrete(.03, '#b0aba1') : R.facade('led', { color: '#3fa860', mode: 1, k: .8 }), 19.5, 0, true);
    var su = []; for (i = 0; i <= nU; i++) { var ph3 = U0 + (U1 - U0) * i / nU; su.push(xy(polar(rAt(ph3, rL) + 1.5, ph3))); }
    if (uc) R.walls(su.slice().reverse(), 10.5, 19.5, R.L.frame(4.5, '#aaa59b'), 10.5, 0, true);
    else {   // suites with their balcony rails, a slab edge, the press and club level set back above
      R.walls(su.slice().reverse(), 10.5, 15, R.facade('glass', { H: 4.5, lit: .9, albedo: '#4a5a64', coat: .3, light: '#ffe2c0' }), 10.5, 0, true);
      R.walls(su.slice().reverse(), 15, 15.7, R.L.mat('concrete'), 15, 0, true);
      var pr = []; for (i = 0; i <= nU; i++) { var ph5 = U0 + (U1 - U0) * i / nU; pr.push(xy(polar(rAt(ph5, rL) + 3.2, ph5))); }
      R.walls(pr.slice().reverse(), 15.7, 19.5, R.facade('glass', { H: 3.8, lit: .75, albedo: '#5a6a76', coat: .4, light: '#fff0dc' }), 15.7, 0, true);
      var br = []; for (i = 0; i <= nU; i++) { var ph6 = U0 + (U1 - U0) * i / nU; br.push(xy(polar(rAt(ph6, rL) + .3, ph6))); }
      R.walls(br.slice().reverse(), 10.5, 11.6, R.L.light('#eef2ff', .28), 10.5, 0, true);
      R.cap(K.orient(su.concat(br.slice().reverse()), true), [], 10.55, R.L.paving('#a8a298', .6)); }
    // end walls of the upper deck
    [U0, U1].forEach(function (ph) { var a2 = polar(uFront(ph), ph), b2 = polar(104, ph);
      R.facePoly([[xy(a2), 19.5], [xy(b2), 19.5], [xy(b2), 35.5], [xy(a2), 23]], R.L.concrete(.04, '#a8a49c')); });
    // dugouts along the baselines, bullpens stepped in left field
    if (!uc) [1, -1].forEach(function (sd) {        // sd 1: third-base side (b > 0), -1: first-base side
      var d = [q45, sd * q45], n = [-q45, sd * q45], a0 = [12 * d[0] + 19.5 * n[0], 12 * d[1] + 19.5 * n[1]], a1 = [38 * d[0] + 19.5 * n[0], 38 * d[1] + 19.5 * n[1]];
      var p0 = P(a0[0] + HOME, a0[1]), p1 = P(a1[0] + HOME, a1[1]);
      R.member([p0[0], p0[1], .9], [p1[0], p1[1], .9], 3.8, 1.8, R.L.concrete(.03, '#16261e'));
      R.member([p0[0], p0[1], 1.95], [p1[0], p1[1], 1.95], 4.4, .25, R.L.concrete(.08, '#c8c8c2'));
    });
    if (!uc) for (i = 0; i < 3; i++) { var bth = .5 + i * .07, bd = 112 + i * 5, bp = P(HOME + bd * Math.cos(bth), bd * Math.sin(bth), 0);   // stepped bullpens in left field
      R.box(bp[0], bp[1], 0, 24, 6.5, 1.6 + i * 2.6, AX + bth + PI / 2, R.L.concrete(.04, '#2a4a36'), R.L.turf('#3c8c38', .4)); }

    /* ---- the concourse ring: glass at plaza level, the silver band, the lit soffit ---- */
    var ringO = ringPts(109).map(function (p, m) { return p; });
    if (!uc) {
      var phA0 = Math.atan2(AR[0].A[1], AR[0].A[0]), phB0 = Math.atan2(AR[0].B[1], AR[0].B[0]), phA4 = Math.atan2(AR[4].A[1], AR[4].A[0]), phB4 = Math.atan2(AR[4].B[1], AR[4].B[0]) + TAU;
      [[phB0, phA0], [phA4, phB4]].forEach(function (sec) {
        var arc = function (r) { var o = [], n = Math.max(8, Math.round((sec[1] - sec[0]) / TAU * NPH)); for (var m = 0; m <= n; m++) o.push(xy(polar(r, sec[0] + (sec[1] - sec[0]) * m / n))); return o; };
        R.front = 1; R.walls(arc(108), 0, 9, R.facade('glass', { H: 9, lit: .9, albedo: '#3e4c54', coat: .35, light: '#fff0dc' }), 0, 0, true); R.front = 0;
        R.walls(arc(110), 9.2, 15, R.L.shell('#c9cdd2', .22, 1.4, '#fff4e4'), 9.2, 0, true);
        R.walls(arc(110).reverse(), 9.2, 15, R.L.concrete(.05, '#b8bcc0'), 9.2, 0, true);
        R.walls(arc(109), 8.9, 9.2, R.L.light('#fff6e8', .9), 8.9, 0, true);
        R.cap(K.orient(arc(110).concat(arc(106.5).reverse()), true), [], 15, R.L.concrete(.05, '#c4c6c8'));
        R.walls(arc(109.6), 15, 16.1, R.L.light('#f4f6ff', .4), 15, 0, true);
      });
      // under the shells' feet on the two flanks: the concourse glazed from the plaza to its deck, seen through the arched openings
      [[phA0, phA4], [phB4, phB0 + TAU]].forEach(function (sec) { var o = [], n = Math.max(6, Math.round((sec[1] - sec[0]) / TAU * NPH));
        for (var m = 0; m <= n; m++) o.push(xy(polar(105.5, sec[0] + (sec[1] - sec[0]) * m / n)));
        R.walls(o, 0, 10.5, R.facade('glass', { H: 10.5, lit: .9, albedo: '#3e4c54', coat: .35, light: '#fff0dc' }), 0, 0, true); });
      // concession fronts round the main concourse, lit warm, facing the bowl
      R.front = 1; R.walls(ringPts(106.3).reverse(), 10.5, 14.8, R.facade('podium', { H: 4.3, color: '#ffd2a0' }), 10.5); R.front = 0;
      // the outfield terrace under the window: a deck at 16 m from the band to the window, its rail
      var tA = Math.atan2(AR[0].A[1], AR[0].A[0]), tB = Math.atan2(AR[0].B[1], AR[0].B[0]), ter = [], terI = [];
      for (i = 0; i <= 30; i++) { var phT = tA + (tB - tA) * i / 30; ter.push(xy(polar(106.5, phT))); terI.push(xy(polar(94, phT))); }
      R.cap(K.orient(ter.concat(terI.slice().reverse()), true), [], 10.6, R.L.road(-2, 1000, 0));
      // apron: paving round the building, trees and lamps (the plaza toward the corner is Bally's)
      [[-.4, 1.15], [-.2, 1.6], [0, 2.05], [.2, 2.55], [.4, 3.05], [.6, 3.5], [.8, 4.0], [.5, 4.6], [.3, 5.2]].forEach(function (g, gi) {   // tree groves round the apron
        var gc = polar(119 + g[0] * 4, g[1]); for (var m = 0; m < 6; m++) { var aa = m / 6 * TAU + gi, rr2 = m ? 4.5 + 1.5 * R.rand() : 0;
          R.tree(gc[0] + Math.cos(aa) * rr2, gc[1] + Math.sin(aa) * rr2, { h: 6.5 + 2.5 * R.rand(), r: 2.6 + .8 * R.rand() }); }
        var bb = polar(113.5, g[1] + .06); R.box(bb[0], bb[1], 0, 4, .6, .45, g[1] + PI / 2 + AX, R.L.concrete(.05, '#c8c2b6'), R.L.paint('#6a5a48', .04)); });
      for (i = 0; i < 12; i++) { var ma = 1.05 + i / 12 * (TAU - 2.2), mp = polar(126, ma);       // light masts
        R.member([mp[0], mp[1], 0], [mp[0], mp[1], 14], .28, .28, R.L.paint('#55575c', .03));
        R.box(mp[0], mp[1], 14, 2.2, .5, .35, ma + AX, R.L.paint('#3a3b3e', .03), R.L.light('#fff0dc', 2.4));
        R.glow(mp[0], mp[1], .2, 16, 16, 0, '#ffe2bc', .09); }
      R.glow(C0[0], C0[1], .3, 150, 150, 0, '#ffe6c8', .05);
      var fcen = P(HOME + 55, 0); R.glow(fcen[0], fcen[1], .5, 78, 70, AX, '#fff4e2', .16);   // the bowl lights on the field
      // the window's frame: thin vertical mullion trusses from the terrace to the arch
      R.walls(ter, 10.6, 11.7, R.L.light('#eef2ff', .3), 10.6, 0, true);
    }

    /* ================================================= under construction ======================================= */
    var Lsteel = R.L.concrete(.06, '#d4d6d8'), Lsteel2 = R.L.concrete(.05, '#c2c4c6'), Lshore = R.L.lattice('#1d6a66', .12, 3.2), Lpiece = R.L.lattice('#d4d6d8', .08, 3.6);
    function truss(k, s0, s1, segs) {
      var W = 4.2, D = 6, pn = planeN(k), n = segs || 36, prev = null;
      for (var m = 0; m <= n; m++) {
        var s = s0 + (s1 - s0) * m / n, tp = arch(k, s), bt = arch(k, s, D);
        var q = [[tp[0] + pn[0] * W / 2, tp[1] + pn[1] * W / 2, tp[2] + pn[2] * W / 2], [tp[0] - pn[0] * W / 2, tp[1] - pn[1] * W / 2, tp[2] - pn[2] * W / 2],
          [bt[0] + pn[0] * W / 2, bt[1] + pn[1] * W / 2, bt[2] + pn[2] * W / 2], [bt[0] - pn[0] * W / 2, bt[1] - pn[1] * W / 2, bt[2] - pn[2] * W / 2]];
        if (prev) { for (var c = 0; c < 4; c++) R.member(prev[c], q[c], .95, .95, Lsteel);
          var z = m % 2; R.member(prev[z ? 0 : 2], q[z ? 2 : 0], .35, .35, Lsteel2); R.member(prev[z ? 1 : 3], q[z ? 3 : 1], .35, .35, Lsteel2);
          if (!lite && m % 2 === 0) R.member(q[0], q[1], .3, .3, Lsteel2); }
        if (!lite) { R.member(q[0], q[2], .3, .3, Lsteel2); R.member(q[1], q[3], .3, .3, Lsteel2); }
        prev = q;
      }
    }
    function shore(p, base) {            // a teal shoring tower from the ground to just under a point of an arch
      var h0 = base, h1 = p[2] - 6.4; if (h1 - h0 < 4) return;
      R.member([p[0], p[1], h0], [p[0], p[1], h1], 3.4, 3.4, Lshore);
      R.box(p[0], p[1], h1, 5, 5, .9, AX, R.L.paint('#3a4a4a', .03), R.L.paint('#5a5f60', .03));
      R.box(p[0], p[1], h1 + .9, 1.6, 1.6, 1.6, AX, R.L.paint('#2a2c2e', .03), R.L.paint('#2a2c2e', .03));
    }
    function baseAt(p) { var uu = (p[0] - C0[0]) * ca + (p[1] - C0[1]) * sa, vv = -(p[0] - C0[0]) * sa + (p[1] - C0[1]) * ca, r = Math.hypot(uu, vv), ph = Math.atan2(vv, uu);
      var re = rAt((ph + TAU) % TAU, rE); return r < re ? 0 : r < rAt((ph + TAU) % TAU, rL) ? 1.6 + 8.9 * (r - re) / Math.max(1, rAt((ph + TAU) % TAU, rL) - re) : 10.5; }
    function crawler(x, y, rot, o) {      // red lattice-boom crawler crane: tracks, house, counterweight, boom, luffing jib, mast, hook
      var c = Math.cos(rot), s = Math.sin(rot), Q = function (u, v, h) { return [x + u * c - v * s, y + u * s + v * c, h || 0]; };
      var Lr = R.L.lattice('#b8202a', .1, o.bw || 2.4), Lrj = R.L.lattice('#b8202a', .1, 1.6), red = R.L.paint('#a8202a', .04), dk = R.L.paint('#2a2b2e', .02), wh = R.L.paint('#d8d6d2', .04);
      [-1, 1].forEach(function (sd) { var p = Q(0, sd * 3.6); R.box(p[0], p[1], 0, 13, 1.8, 1.7, rot, dk, dk); });
      var cb = Q(0, 0); R.box(cb[0], cb[1], 1.7, 6, 6, 1.4, rot, dk, dk);
      var hs = Q(-1.8, 0); R.box(hs[0], hs[1], 3.1, 10, 6, 3.8, rot, red, wh);
      var cab = Q(2.6, 2.6); R.box(cab[0], cab[1], 3.3, 2.6, 1.4, 2.4, rot, wh, wh); var cw = Q(3.95, 2.6); R.box(cw[0], cw[1], 4.2, .05, 1.1, 1.0, rot, R.L.light('#ffe2b8', .4));
      var cwt = Q(-8.2, 0); R.box(cwt[0], cwt[1], 3.4, 4.2, 6.6, 4.2, rot, dk, dk);
      var foot = Q(2.4, 0, 5.2), el = o.el, tip = Q(2.4 + Math.cos(el) * o.boom, 0, 5.2 + Math.sin(el) * o.boom);
      var mid = Q(2.4 + Math.cos(el) * o.boom * .55, 0, 5.2 + Math.sin(el) * o.boom * .55);
      R.member(foot, mid, (o.bw || 2.4) * 1.2, (o.bw || 2.4) * 1.2, Lr); R.member(mid, tip, o.bw || 2.4, o.bw || 2.4, Lr);
      var mt = Q(-5, 0, 5.2 + o.boom * .32); R.member(Q(-1.5, 0, 6.9), mt, 1.8, 1.8, Lrj);
      R.member(mt, tip, .12, .12, R.L.paint('#777', .02)); R.member(mt, Q(-8.2, 0, 7.6), .12, .12, R.L.paint('#777', .02));
      var jt = tip;
      if (o.jib) { var je = o.jel; jt = [tip[0] + Math.cos(rot) * Math.cos(je) * o.jib, tip[1] + Math.sin(rot) * Math.cos(je) * o.jib, tip[2] + Math.sin(je) * o.jib];
        R.member(tip, jt, 1.6, 1.6, Lrj); var jm = [tip[0], tip[1], tip[2] + 14]; R.member(tip, jm, 1.2, 1.2, Lrj); R.member(jm, jt, .1, .1, R.L.paint('#777', .02)); }
      var drop = o.drop || 30; R.member(jt, [jt[0], jt[1], jt[2] - drop], .08, .08, R.L.paint('#888', .02));
      R.box(jt[0], jt[1], jt[2] - drop - 2.2, 1.4, 1.4, 2.2, rot, R.L.paint('#e0b020', .08), R.L.paint('#e0b020', .08));
      R.box(jt[0], jt[1], jt[2] + .6, .5, .5, .45, rot, R.L.red(3.2, 1.6), R.L.red(3.2, 1.6));
      if (o.superlift) { var sl = Q(-20, 0); R.box(sl[0], sl[1], 0, 9, 9, 3.6, rot, dk, dk); R.member(mt, Q(-20, 0, 3.6), .12, .12, R.L.paint('#777', .02)); }
      if (o.load) { var Ld = o.load; R.member(Ld[0], Ld[1], 4.2, 6, Lpiece); R.member([jt[0], jt[1], jt[2] - drop - 2.2], [(Ld[0][0] + Ld[1][0]) / 2, (Ld[0][1] + Ld[1][1]) / 2, (Ld[0][2] + Ld[1][2]) / 2 + 2], .06, .06, R.L.paint('#888', .02)); }
    }

    if (uc) {
      // the four arches standing, the window arch rising from both feet on its shoring
      for (k = 1; k < 5; k++) truss(k, 0, 1, lite ? 24 : 40);
      truss(0, 0, .3, lite ? 8 : 12); truss(0, .7, 1, lite ? 8 : 12);
      // connecting trusses between the standing arches (several, not all)
      [[1, [.22, .38, .62]], [2, [.3, .5, .7]], [3, [.26, .5]]].forEach(function (q) { q[1].forEach(function (s) {
        var a = arch(q[0], s, 5), b = arch(q[0] + 1, s, 5); R.member(a, b, 1.6, 2.4, Lsteel2);
        var a2 = arch(q[0], s + .02, 5), b2 = arch(q[0] + 1, s + .02, 5); R.member(a2, b2, .7, .7, Lsteel2); R.member(a, b2, .4, .4, Lsteel2); }); });
      // shoring towers at the splices of every arch
      for (k = 0; k < 5; k++) [.2, .4, .6, .8].forEach(function (s) { if (k === 0 && s > .3 && s < .7) { var p0 = arch(0, s); shore(p0, baseAt(p0)); return; }
        var p = arch(k, s, 6); shore([p[0], p[1], p[2] + 6], baseAt(p)); });
      // a segment of the window arch waiting on the field, one in the air on the big crane
      var seg0 = arch(0, .44), seg1 = arch(0, .56);
      // crawler cranes: the big one in the outfield with its superlift tray, a second behind second base, one outside
      var cp = P(20, 18), cpA = Math.atan2(seg0[1] - cp[1], seg0[0] - cp[0]);
      crawler(cp[0], cp[1], cpA, { boom: 96, el: 72 * PI / 180, jib: 54, jel: 18 * PI / 180, bw: 3, superlift: true, drop: 22,
        load: [[seg0[0], seg0[1], seg0[2] - 8], [seg1[0], seg1[1], seg1[2] - 9]] });
      var cq = P(-30, -30); R.crawlerCrane(cq[0], cq[1], AX + 2.3, { boom: 84, angle: 72, jib: 34, color: '#b8202a' });
      var cr = P(-12, 46); R.crawlerCrane(cr[0], cr[1], AX + 1.2, { boom: 62, angle: 66, color: '#b8202a' });
      var co = P(30, -116); R.crawlerCrane(co[0], co[1], AX - 1.4, { boom: 70, angle: 64, jib: 22, color: '#b8202a' });
      var mc = P(66, -100); R.mobileCrane(mc[0], mc[1], AX + 1.3, { boom: 34, angle: 48, slew: .6 });
      // a village of site cabins, two high, lit windows, by the south-east hoarding
      for (i = 0; i < 8; i++) { var ca2 = 3.55 + i * .045, cb2 = polar(117.5, ca2), cr2 = ca2 + AX + PI / 2, lv = i % 4 === 3 ? 1 : 2;
        for (var lvl = 0; lvl < lv; lvl++) { R.box(cb2[0], cb2[1], lvl * 2.9, 9.6, 3, 2.8, cr2, R.facade('plain', { H: 2.8, color: '#ffd9a8', albedo: '#d8d4ca' }), R.L.roof(.6));
          R.box(cb2[0] - Math.sin(cr2) * 1.52, cb2[1] + Math.cos(cr2) * 1.52, lvl * 2.9 + 1.1, 7, .05, .9, cr2, R.L.light('#ffe2bc', .7)); } }
      // the field: graded dirt, crane mats, laydown of truss pieces and shoring sections
      var fld = FPuv.map(function (p) { return xy(P(p[0], p[1])); });
      R.cap(K.rect(cp[0], cp[1], 26, 18, cpA), [], .2, R.L.concrete(.02, '#5e5244'));
      for (i = 0; i < 7; i++) { var lp = P(-20 + i * 9, -8 + (i % 2) * 6), la = AX + .3 + (i % 3) * .05;
        R.member([lp[0] - Math.cos(la) * 9, lp[1] - Math.sin(la) * 9, 1.3], [lp[0] + Math.cos(la) * 9, lp[1] + Math.sin(la) * 9, 1.3], 4.6, 2.6, Lpiece); }
      for (i = 0; i < 5; i++) { var sp = P(-50 + i * 7, 22); R.box(sp[0], sp[1], 0, 3.4, 12, 3.4, AX, Lshore, Lshore); }
      [[-40, 10, 'loader'], [40, -20, 'truck'], [0, -48, 'excavator'], [-55, -20, 'truck']].forEach(function (q) { var p = P(q[0], q[1]); R.machine(q[2], p[0], p[1], AX + q[0] * .03); });
      // the outer frame: concrete floors open between the slab edges, columns, orange edge protection on top
      R.walls(ringPts(108.5), 0, 15, R.L.frame(5, '#a8a398'), 0);
      for (i = 0; i < NPH; i += 3) { var cpp = polar(108.3, phs[i]); R.member([cpp[0], cpp[1], 0], [cpp[0], cpp[1], 15], .8, .8, R.L.concrete(.03, '#b4afa5')); }
      R.walls(ringPts(108.7), 15, 16.2, R.L.paint('#d8682a', .05), 15);
      var fr2 = []; for (i = 0; i <= nU; i++) { var ph4 = U0 + (U1 - U0) * i / nU; fr2.push(xy(polar(105, ph4))); }
      R.walls(fr2, 15, 35.5, R.L.frame(4.5, '#aaa59b'), 15, 0, true);
      R.walls(fr2.map(function (p, m) { return p; }), 35.5, 36.6, R.L.paint('#d8682a', .05), 35.5, 0, true);
      // site: hoarding, a ring road of packed dirt, trailers, floodlights
      var siteR = ringPts(124.5).concat();
      // rebar standing out of the column tops, safety netting on the upper frame, work lights on along the rim
      for (i = 0; i < NPH; i += 6) { var rb = polar(108.3, phs[i]); for (var b2 = 0; b2 < 4; b2++) R.member([rb[0] + (b2 % 2 - .5) * .5, rb[1] + (b2 > 1 ? .25 : -.25), 15], [rb[0] + (b2 % 2 - .5) * .5, rb[1] + (b2 > 1 ? .25 : -.25), 17.4], .07, .07, R.L.paint('#5a3a26', .01)); }
      R.scaffold(fr2, 27, 36.6, { open: true, off: .7, k: .3, color: '#2b3541' });
      for (i = 0; i < NPH; i += 9) { var wl = polar(104, phs[i]); R.box(wl[0], wl[1], 11.6, 1.2, .5, .7, phs[i] + AX, R.L.paint('#2a2b2e', .02), R.L.light('#fff4e2', 3));
        var wa = polar(86, phs[i]); R.glow(wa[0], wa[1], 1.8, 16, 12, phs[i] + AX, '#fff0dc', .07); }
      R.hoarding(siteR, { h: 2.6, spacing: 14 });
      [[-60, -112], [-48, -114], [-36, -115]].forEach(function (q) { var p = P(q[0], q[1]); R.box(p[0], p[1], 0, 12, 3.2, 3, AX + PI / 2 + q[0] * .008, R.facade('plain', { H: 3, color: '#ffd9a8', albedo: '#d6d2c8' }), R.L.roof(.6));
        R.box(p[0], p[1], 3, 12, 3.2, 3, AX + PI / 2 + q[0] * .008, R.facade('plain', { H: 3, color: '#ffd9a8', albedo: '#d6d2c8' }), R.L.roof(.6));
        var cw2 = Math.cos(AX + PI / 2 + q[0] * .008), sw2 = Math.sin(AX + PI / 2 + q[0] * .008);
        [1.2, 4.2].forEach(function (yy) { R.box(p[0] + sw2 * 1.62, p[1] - cw2 * 1.62, yy, 9, .05, 1.1, AX + PI / 2 + q[0] * .008, R.L.light('#ffe6c2', .75)); }); });
      for (i = 0; i < 6; i++) { var lq = P(50 + (i % 3) * 14, -112 + Math.floor(i / 3) * 6), lr = AX + 1.2;
        R.member([lq[0] - Math.cos(lr) * 8, lq[1] - Math.sin(lr) * 8, 2.1], [lq[0] + Math.cos(lr) * 8, lq[1] + Math.sin(lr) * 8, 2.1], 4.2, 4.2, Lpiece); }
      [[0, 1], [.8, 1], [1.6, 1], [2.4, 1], [3.2, 1], [4.0, 1], [4.8, 1], [5.6, 1]].forEach(function (q) { var p = polar(118, q[0] + .3);
        R.floodlight(p[0], p[1], { h: 18, aim: Math.atan2(C0[1] - p[1], C0[0] - p[0]), k: .06 }); });
      R.site(ringPts(124), { feather: 22, padColor: '#4a4034' });
    } else {
      R.site(ringPts(124), { feather: 22, padColor: '#3a3630' });
    }

    var r = R.finish();
    /* ---- the skin mesh: core first (roof, fascia, glass), detail after (soffit, field, board); a far version draws the core ---- */
    if (nVert) {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(SP, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(SN, 3));
      g.setAttribute('aH', new T.Float32BufferAttribute(SH, 4));
      var idx = CORE.concat(DET); g.setIndex(new T.BufferAttribute(nVert > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
      g.computeBoundingSphere(); g.userData.core = CORE.length; g.userData.all = idx.length;
      var mat = skinMaterial(nameTexture());
      // the name: where it sits along the window arch (s), centred, as on the rendering
      mat.userData.u.uTxtSpan.value.set(.28, .72);
      var skin = new T.Mesh(g, mat); skin.name = 'context-1979-skin'; skin.userData.casts = true;
      var tmp = new T.Vector3();
      skin.onBeforeRender = function (rd, sc, cam) { tmp.copy(g.boundingSphere.center).applyMatrix4(this.matrixWorld);
        g.drawRange.count = tmp.distanceTo(cam.position) - g.boundingSphere.radius > 2000 ? g.userData.core : g.userData.all; };
      r.group.add(skin);
      r.stats.calls += 1; r.stats.tris += idx.length / 3;
    }
    if (!uc) {   // the window
      var WP = [], WN = [], WQ = [], WI = [], nw = lite ? 24 : 40, mw = 8;
      var tA2 = Math.atan2(AR[0].A[1], AR[0].A[0]), tB2 = Math.atan2(AR[0].B[1], AR[0].B[0]);
      var Wg = [], wl = 0;
      for (i = 0; i <= nw; i++) { Wg.push([]); var s5 = i / nw, top2 = fasciaPt(0, s5, 1), bot2 = polar(106.4, tA2 + (tB2 - tA2) * s5), h0 = Math.min(16, top2[2]);
        for (j = 0; j <= mw; j++) { var t5 = j / mw; Wg[i].push([bot2[0] + (top2[0] - bot2[0]) * t5, bot2[1] + (top2[1] - bot2[1]) * t5, h0 + (top2[2] - h0) * t5]); } }
      var acc = [];
      for (i = 0; i <= nw; i++) { if (i) wl += d3(Wg[i][0], Wg[i - 1][0]); acc.push(wl); }
      for (i = 0; i <= nw; i++) for (j = 0; j <= mw; j++) {
        var pq = Wg[i][j], nn = nrm(Wg, i, j, nw, mw), oo = [pq[0] - C0[0], pq[1] - C0[1]]; if (nn[0] * oo[0] + nn[1] * oo[1] < 0) nn = [-nn[0], -nn[1], -nn[2]];
        WP.push(pq[0], pq[2], -pq[1]); WN.push(nn[0], nn[2], -nn[1]); WQ.push(acc[i], pq[2]); }
      var test = nrm(Wg, nw >> 1, mw >> 1, nw, mw), om = Wg[nw >> 1][mw >> 1], outw = (test[0] * (om[0] - C0[0]) + test[1] * (om[1] - C0[1])) > 0;
      for (i = 0; i < nw; i++) for (j = 0; j < mw; j++) { var w0 = i * (mw + 1) + j, w1 = w0 + mw + 1;
        if (outw) WI.push(w0, w1, w1 + 1, w0, w1 + 1, w0 + 1); else WI.push(w0, w1 + 1, w1, w0, w0 + 1, w1 + 1); }
      var wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(WP, 3)); wg.setAttribute('normal', new T.Float32BufferAttribute(WN, 3));
      wg.setAttribute('aQ', new T.Float32BufferAttribute(WQ, 2)); wg.setIndex(WI); wg.computeBoundingSphere();
      var wm = new T.Mesh(wg, windowMaterial()); wm.name = '1979-window'; wm.renderOrder = 3; wm.userData.noPick = true;
      r.group.add(wm); r.stats.calls += 1; r.stats.tris += WI.length / 3;
    }
    r.bounds.h = 90; r.bounds.r = Math.max(r.bounds.r, 125);
    return r;
  }
});
})();
