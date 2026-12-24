/* Far view: the land, the sky and the city seen from far away, for the whole region, streamed.
 *
 * The look is the Las Vegas Guide's (js/landscape.js and js/strip.js of the Guide), carried from its modelled box around the
 * Strip to everywhere the map goes:
 *  - terrain: real elevation at three levels (zoom 13 near, 10 middle, 8 far), each tile a coarse height grid plus a fine
 *    normal and cavity texture; the levels join without cracks or doubled ground (a coarser level is cut away where a finer
 *    tile stands, and a finer tile bends its edges onto the coarser surface where its neighbour is missing). Shaded with the
 *    Guide's terrain material: its valley floor tone, city glow and house-light dots, its rock, its haze to its sky.
 *  - the light carpet: the Guide's valley lights (street lights, freeway masts and moving cars, houses, lots and signs, road
 *    glow ribbons) placed on the real streets (zoom 12 road and land-use data), merged into a few draws.
 *  - big water (lakes, the Colorado) in the terrain material: dark, mirroring the sky.
 *  - the Guide's sky and stars.
 * Every value the Guide drives (sky colours, ambient, haze, sun) is a uniform in ctx.farview.U so the engine can wire them.
 */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  /* On the Guide's engine the Guide's invented valley (terrain, mile-grid lights, blocks beyond its box) is replaced by this
     module: tell the Guide's landscape before it is built (app/base/js/landscape.js reads VX.LANDSCAPE_VALLEY). &guideValley=1 keeps it. */
  if (window.VX && !/[?&]guideValley=1/.test(location.search)) window.VX.LANDSCAPE_VALLEY = false;
  var WURL = SRC ? SRC.replace(/farview\.js(\?.*)?$/, 'farview.worker.js') : '../modules/farview.worker.js';

  /* ---------------- GLSL copied from the Guide (js/landscape.js) ---------------- */
  var GL_FOG = ['float lsFog(float d){', '#ifdef USE_FOG', '#ifdef FOG_EXP2', ' return 1.-exp(-fogDensity*fogDensity*d*d);', '#else', ' return smoothstep(fogNear,fogFar,d);', '#endif', '#else', ' return 0.;', '#endif', '}'].join('\n');
  var GL_TM = 'vec3 lsTM(vec3 c){\n#ifdef TONE_MAPPING\n return toneMapping(c);\n#else\n return c;\n#endif\n}';
  var GL_WIDE = 'uniform float uWD;uniform vec4 uBx;\nfloat lsWide(vec2 p){if(uWD<=0.)return 1.;vec2 d=max(vec2(uBx.x-p.x,uBx.y-p.y),vec2(p.x-uBx.z,p.y-uBx.w));float db=length(max(d,0.));' +
    'float g=max(d.x,d.y)<0.?.45:mix(.62,1.,smoothstep(1500.,16000.,db));return mix(1.,g,uWD);}\n';
  var GL_SKY = 'uniform vec3 uZen;uniform vec3 uHor;uniform vec3 uWarm;\nvec3 lsSky(vec3 d){float ee=max(d.y,0.);vec2 h=normalize(d.xz+1e-5);float west=max(0.,-h.x),east=max(0.,h.x);' +
    'vec3 c=mix(uHor*(1.+.5*west*west),uZen,pow(smoothstep(0.,.42,ee),.6));' +
    'c+=uWarm*(pow(west,2.2)*exp(-ee*20.)+(.3+.3*east)*exp(-ee*30.));' +
    'float b=(ee-.045)/.045;c+=vec3(.06,.014,.03)*(.35+.65*east)*exp(-b*b);return c;}\n';
  var GL_HASH = 'float lh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n';
  var GL_VN = 'float bn(vec2 p,float s,float fw);\n' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1,1)),f.x),f.y);}\n' +
    'float lsDots(vec2 p,float s,float r,float fw,float keep,float seed){vec2 c=floor(p/s);vec2 j=(vec2(lh(c+seed),lh(c+seed+7.1))-.5)*s*.5;vec2 f=(fract(p/s)-.5)*s-j;' +
    ' float k=step(1.-keep,lh(c*1.31+seed+3.));float re=max(r,fw*.75);float v=k*exp(-dot(f,f)/(re*re)*2.)*(r*r)/(re*re);' +
    ' float mean=keep*1.5708*r*r/(s*s);return mix(v,mean,smoothstep(.22,.42,fw/s));}\n' +
    'float bn(vec2 p,float s,float fw){return mix(vn(p/s),.5,smoothstep(.15,.5,fw/s));}\n';   // band-limited noise (the Guide's bn)
  /* the one water look (terrain water and any model's water through ctx.farview.water): P world point, deep 0 shallow to 1 deep,
     bank the colour of the shore (mirrored near the horizon), glow.x the shore's lights. Needs GL_SKY, GL_HASH, GL_VN and the
     uniforms uSun, uSunC. Linear colour before tone mapping. The ripple is fixed in space (no shimmer in a still picture). */
  var GL_WATER = 'vec3 fvWater(vec3 P,float deep,vec3 bank,vec2 glow){vec2 p=vec2(P.x,-P.z);vec3 V=normalize(cameraPosition-P);float fw=max(fwidth(p.x),1e-3);' +
    'float rk=1.-smoothstep(1.,8.,fw);float a=(vn(p/5.3)+vn(p/2.1+13.)*.5-.75)*.05*rk,b=(vn(p/4.7+31.)+vn(p/1.9+7.)*.5-.75)*.05*rk;vec3 Nw=normalize(vec3(a,1.,b));' +
    'vec3 R=reflect(-V,Nw);float fr=.03+.97*pow(1.-max(dot(V,Nw),0.),5.);vec3 sky=lsSky(vec3(R.x,max(R.y,.012),R.z));sky=mix(sky,vec3(dot(sky,vec3(.3,.4,.3))),.3);' +
    'sky=mix(sky,bank,smoothstep(.1,.0,R.y)*.6);vec3 body=mix(vec3(.05,.055,.05),vec3(.012,.024,.036),deep);fr=max(fr,.32);vec3 c=body*(1.-fr)+sky*fr*1.25;' +
    'float sd=max(dot(R,normalize(uSun)),0.);c+=uSunC*(pow(sd,90.)*.7+pow(sd,6.)*.08)*(.4+.6*deep);c+=vec3(1.,.62,.32)*glow.x*(.25+.75*fr)*.35;return c;}\n';

  /* the Guide's tone curve on the CPU, for the sky below the horizon (fog colour as it will look on screen) */
  function acesTM(c, out) {
    function f(v) { return Math.max(0, (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081)); }
    var r = c.r / 0.6, g = c.g / 0.6, b = c.b / 0.6, ir = f(0.59719 * r + 0.35458 * g + 0.04823 * b), ig = f(0.076 * r + 0.90834 * g + 0.01566 * b), ib = f(0.0284 * r + 0.13383 * g + 0.83777 * b);
    function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    return out.set(cl(1.60475 * ir - 0.53108 * ig - 0.07367 * ib), cl(-0.10208 * ir + 1.10813 * ig - 0.00605 * ib), cl(-0.00327 * ir - 0.07276 * ig + 1.07602 * ib));
  }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  VDM.use({ id: 'farview', init: function (ctx) {
    var T = ctx.THREE, geo = ctx.geo, Q = ctx.quality, LOW = Q.tier === 'low', self = this;
    var V3 = function (a, b, c) { return new T.Vector3(a, b, c); };
    var VX = window.VX, BASE = ctx.engine === 'guide', LIN = !!geo.linear, CUTS = ctx.query.get('cuts') !== '0';
    /* a tile as its mesh lies in the world (the tile matrix scales X by kx and Z by kz; Y is scaled only in the old mercator frame) */
    function tinfo(t) { return { kx: t.kx || t.k, kz: t.kz || t.k, ky: LIN ? 1 : t.k }; }
    function tileBox(z, x, y) { var g = geo.tile(z, x, y); if (g.box) return g.box; var q = tinfo(g), h = g.size / 2; return { x0: g.wx - h * q.kx, x1: g.wx + h * q.kx, z0: g.wz - h * q.kz, z1: g.wz + h * q.kz }; }   // the exact edges (core-guide gives them)
    /* the box the Guide models, in map metres (x east, y north) and the feather where the real ground meets its flat floor */
    var GB = (VX && VX.strip && VX.strip.bbox) || { x0: -2203, y0: -4107, x1: 2203, y1: 4107 };
    /* the feather where the real ground meets the Guide's flat box floor is the tile system's (ctx.ground.feather, featherAt;
       env.ground in the worker is already feathered); this module only sinks its own mesh further inside the box */
    function featherH(x, z, h) { return ctx.ground && ctx.ground.featherAt ? ctx.ground.featherAt(x, z, h) : h; }

    /* ---------- the uniforms the Guide drives (defaults: the Guide's values from js/strip.js VX.sky / VX.ground) ---------- */
    var U = {
      uZen: { value: V3(0.018, 0.05, 0.2) }, uHor: { value: V3(0.055, 0.085, 0.215) }, uWarm: { value: V3(0.34, 0.16, 0.06) },   // VX.sky
      uAmb: { value: V3(0.32, 0.43, 0.7) },                                  // VX.ground.amb: blue-hour sky light on an up-facing surface
      uHaze: { value: V3(0.035, 0.048, 0.105) }, uHazeW: { value: V3(0.05, 0.05, 0.075) }, uHazeD: { value: 52000 },
      uHazeH: { value: 3000 }, uHazeMix: { value: BASE ? 1 : 0.35 },         // a high camera sees through less haze (1 = the Guide's rule unchanged)
      uNearK: { value: new T.Vector2(2500, 5000) },   // the far view's house-light dots, ground glow and road glow give way to the real city nearer than this
      uLampMean: { value: V3(0.12, 0.08, 0.045) },   // the city's lamp light on open ground in town (the Guide's light map, outside its box)
      uShd: { value: null }, uShdO: { value: new T.Vector4(0, 0, 1, 0) }, uShdK: { value: 0.45 },   // the regional sun shadow (texture, origin, 1/span), and how dark it reads
      uTgt: { value: new T.Vector2() },   // the point looked at (world x, z): haze thins around it as it does round the Guide's box
      uOpenK: { value: +(ctx.query.get('fvopen') || 1.2) },   // open desert is drawn brighter so the sun pass reads its real pale albedo (about 0.25)
      uProj: { value: new T.Matrix4() },   // the camera's projection (the terrain writes the depth of the smooth ground along each pixel's ray)
      uTownSink: { value: +(ctx.query.get('fvsink') || 25) },   // how far a coarser level's depth goes under gentle ground (see the shader)
      uHK: { value: 1 }, uExactBias: { value: +(ctx.query.get('fvbias') || 0.05) },   // the near ground's depth sits this far under env.ground                                                      // the base's haze stretch past 9 km (landscape.js VDM 3): max(1, dist / 9000)
      uGlow: { value: 0.04 }, uDots: { value: 1.1 },
      uSun: { value: V3(-0.84, 0.25, -0.485).normalize() }, uSunC: { value: V3(2.9, 1.68, 0.84) },   // VX.sunDir and the post pass's sun colour (js/core.js)
      uPostSun: { value: BASE ? 0 : 1 },   // 1: this material adds the Guide's "last sun" itself; set 0 once the engine runs the Guide's post pass
      uShade: { value: V3(0.6, 0.7, 0.96) },
      uFogC: { value: new T.Color(0.0044, 0.008, 0.0284) },
      uWD: { value: 0 }, uBx: { value: new T.Vector4(-2203, -4107, 2203, 4107) },   // the Guide's overview factor and its modelled box (map x, y)
      uBox: { value: new T.Vector4(-2203, -4107, 2203, 4107) }, uBoxCut: { value: BASE ? 1 : 0 }, uTerrCut: { value: 0 },  // ribbons and terrain: 1 = draw nothing inside the box: leave the box to the Guide's own ground and lights
      uFade: BASE ? { value: new T.Vector2(0, 0) } : { value: new T.Vector2(7000, 10000) },                          // carpet: nothing nearer than x, full from y (0,0 = always on)
      uTime: ctx.uniforms.uTime, uViewH: { value: 900 }, uDPR: ctx.uniforms.uPixel,
      uMinPx: { value: 1.7 }, uGain: { value: +(ctx.query.get('fvgain') || 1.5) }, uFloor: { value: 0.42 }, uMppRef: { value: +(ctx.query.get('fvmpp') || 60) }, uRibPx: { value: 1.6 }, uRibGain: { value: +(ctx.query.get('fvrib') || 1.05) }
    };
    /* the Guide's ground tone against this module's town ground (ratio, measured from straight-down pictures) and the band over which
       the town eases into it outside the box (&fvtint=r,g,b, &fvband=metres to try others) */
    U.uBoxTint = { value: V3.apply(null, (ctx.query.get('fvtint') || '1,1,1').split(',').map(Number)) };
    U.uFarBox = { value: 0 };   // 0 close in; 1 from about 45 km of eye distance: the far town is drawn across the Guide's box (30 to 45 km fade)
    U.uBoxBand = { value: +(ctx.query.get('fvband') || 1200) };
    U.uBoxGlow = { value: +(ctx.query.get('fvboxglow') || 1) };   // the street glow across the Guide's box from about 8 km of eye distance (&fvboxglow=0 to compare)
    /* built land everywhere: asphalt, lots and roof gravel are grey in life; this pulls the town ground (not the open desert) from
       warm red-brown toward the Guide's purple-grey (&fvtown=r,g,b to try others) */
    U.uTownTint = { value: V3.apply(null, (ctx.query.get('fvtown') || '0.79,1.02,1.32').split(',').map(Number)) };
    U.uBox.value.set(GB.x0, GB.y0, GB.x1, GB.y1); U.uBx.value.set(GB.x0, GB.y0, GB.x1, GB.y1);
    /* the rock where it is not the Guide's grey-blue: zones (lng, lat, radius m) with two rock tints that alternate in beds
       (multipliers on the Guide's rock colour; the sun pass reads the colour back as albedo, so a redder rock lights redder) */
    var ROCK = [
      [-115.435, 36.160, 4200, [2.0, 1.05, 0.65], [1.6, 1.4, 1.1], 0.9],   // Red Rock: the Calico Hills, red and cream Aztec sandstone
      [-115.470, 36.120, 6500, [1.7, 0.95, 0.65], [1.05, 1.0, 0.95], 0.7],  // the escarpment: red sandstone under grey limestone
      [-114.520, 36.430, 7500, [2.5, 0.95, 0.5], [1.9, 1.2, 0.75], 1.0],    // Valley of Fire
      [-114.990, 36.190, 5500, [1.3, 1.05, 0.85], [1.6, 1.0, 0.7], 0.9],    // Frenchman and Sunrise: banded grey, tan and rust
      [-114.920, 36.060, 7000, [1.45, 0.95, 0.75], [1.15, 0.9, 0.8], 0.8],  // River Mountains: dark volcanic brown and rust
      [-114.680, 36.320, 11000, [1.6, 1.05, 0.7], [1.3, 1.1, 0.85], 0.8],  // Muddy Mountains
      [-114.450, 35.250, 26000, [1.5, 0.95, 0.75], [1.2, 0.95, 0.85], 0.8], // Black Mountains at Laughlin: volcanic
      [-114.050, 36.700, 16000, [1.35, 1.05, 0.9], [1.1, 1.05, 1.0], 0.7]   // Virgin Mountains at Mesquite: pink-grey
    ];
    U.uRZ = { value: [] }; U.uRA = { value: [] }; U.uRB = { value: [] };
    ROCK.forEach(function (r) { var w = geo.toWorld(r[0], r[1]); U.uRZ.value.push(new T.Vector4(w.x, w.z, r[2], r[5])); U.uRA.value.push(new T.Vector3(r[3][0], r[3][1], r[3][2])); U.uRB.value.push(new T.Vector3(r[4][0], r[4][1], r[4][2])); });
    var CB = ctx.ground && ctx.ground.canyon, cA = CB && geo.toWorld(CB[0], CB[3]), cB = CB && geo.toWorld(CB[2], CB[1]);   // world x, z of the canyon box (tiles.js), north-west to south-east
    U.uGorge = { value: CB ? new T.Vector4(cA.x, cA.z, cB.x, cB.z) : new T.Vector4(1, 1, 0, 0) };
    var FV = ctx.farview = { U: U, stats: {}, levels: null, feather: featherH };
    /* the water look for models (a marina's lagoon, a fountain lake): the same shading as the river and Lake Mead.
       ctx.farview.water.material({ deep: 0..1, bank: [r, g, b] }) -> a ShaderMaterial for a flat water mesh (world Y = level);
       ctx.farview.water.level(x, z) -> the height to put it at (the ground there: the elevation is flat over water);
       ctx.farview.water.glsl and .uniforms to build it into a material of your own (vec3 fvWater(P, deep, bank, glow)). */
    FV.water = {
      glsl: GL_HASH + GL_SKY + GL_VN + GL_WATER,
      uniforms: function () { return { uZen: U.uZen, uHor: U.uHor, uWarm: U.uWarm, uSun: U.uSun, uSunC: U.uSunC }; },
      level: function (x, z) { return ctx.ground.height(x, z); },
      material: function (o) { o = o || {}; var b = o.bank || [0.05, 0.045, 0.04];
        var u = fogU({ uZen: U.uZen, uHor: U.uHor, uWarm: U.uWarm, uSun: U.uSun, uSunC: U.uSunC, uDeep: { value: o.deep != null ? o.deep : 0.8 }, uBank: { value: V3(b[0], b[1], b[2]) } });
        return new T.ShaderMaterial({ uniforms: u, fog: true, extensions: { derivatives: true },
          vertexShader: ['#include <fog_pars_vertex>', 'varying vec3 vW;', 'void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;', '#include <fog_vertex>', '}'].join('\n'),
          fragmentShader: ['#include <fog_pars_fragment>', 'uniform vec3 uSun;uniform vec3 uSunC;uniform float uDeep;uniform vec3 uBank;varying vec3 vW;', GL_HASH, GL_SKY, GL_VN, GL_WATER,
            'void main(){vec3 c=fvWater(vW,uDeep,uBank,vec2(0.));gl_FragColor=vec4(c,.5);', '#include <fog_fragment>', '#include <tonemapping_fragment>', '}'].join('\n') }); }
    };
    function fogU(extra) { var u = T.UniformsUtils.merge([T.UniformsLib.fog]); for (var k in extra) u[k] = extra[k]; return u; }

    /* ---------- sky: the Guide's dome (lsSky, dithered, the fog colour below the horizon) and its stars ---------- */
    if (!BASE && ctx.sky) {
      ctx.sky.material = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false,
        uniforms: { uZen: U.uZen, uHor: U.uHor, uWarm: U.uWarm, uFogC: U.uFogC },
        vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: ['uniform vec3 uFogC;varying vec3 vD;', GL_SKY,
          'void main(){vec3 d=normalize(vD);float e=d.y;vec3 c=lsSky(d);',
          ' float dn=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);c*=1.+(dn-.5)*.09;',
          ' if(e<0.)c=mix(c,uFogC,smoothstep(.06,.25,-e));gl_FragColor=vec4(c,1.);}'].join('\n') });
    }
    if (!BASE) (function stars() {
      var P = [], B = [], Rs = rng(4242);
      for (var k = 0; k < 1100; k++) { var z = Rs(), e = Math.asin(0.12 + 0.88 * z), az = Rs() * Math.PI * 2, x = Math.cos(e) * Math.cos(az), y = Math.sin(e), zz = Math.cos(e) * Math.sin(az);
        var m = Math.pow(Rs(), 3.2), fade = sstep(0.5, 0.85, y) * 0.75 * (1 - 0.8 * Math.max(0, -x)); if (fade < 0.05) continue; P.push(x, y, zz); B.push((0.35 + 1.3 * m) * fade, Rs()); }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(B, 2));
      var m2 = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false, uniforms: { uDPR: U.uDPR },
        vertexShader: 'uniform float uDPR;attribute vec2 aB;varying vec3 vC;void main(){vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);gl_PointSize=(1.6+aB.x*.7)*uDPR;vC=mix(vec3(.75,.82,1.),vec3(1.,.9,.78),aB.y)*aB.x*.16;}',
        fragmentShader: 'varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q)*4.;if(d>1.)discard;gl_FragColor=vec4(vC*exp(-d*3.)*(1.-d),1.);}' });
      var pts = new T.Points(g, m2); pts.frustumCulled = false; pts.renderOrder = -99; pts.name = 'farview-stars'; ctx.scene.add(pts);
    })();

    /* ---------- the city density texture (from the light tiles; read by the terrain for glow and house-light dots) ---------- */
    var DZ = 12, DC = 32, DS = LOW ? 256 : 512, DTX = 250, DSPAN = DS * DTX, denData = new Uint8Array(DS * DS * 4);   // 250 m texels over 128 km, world-aligned
    var denTex = new T.DataTexture(denData, DS, DS, T.RGBAFormat, T.UnsignedByteType);
    denTex.magFilter = T.LinearFilter; denTex.minFilter = T.LinearMipmapLinearFilter; denTex.generateMipmaps = true; denTex.needsUpdate = true;
    var den = { ox: 0, oz: 0, set: false, dirty: false, tiles: {} };
    /* the built area beyond the near level, about 62 m a texel over 128 km, world-aligned (from the light tiles' closed town shape) */
    var BS = LOW ? 1024 : 2048, BTX = DSPAN / BS, bltData = new Uint8Array(BS * BS), bltTex = new T.DataTexture(bltData, BS, BS, T.RedFormat, T.UnsignedByteType);
    bltTex.magFilter = T.LinearFilter; bltTex.minFilter = T.LinearMipmapLinearFilter; bltTex.generateMipmaps = true;   // mipmaps: the shader reads a wide blur of it as 'how much town is round here'
    bltTex.needsUpdate = true;
    /* the baked valley-wide built-up mask (app/data/farview-built.json, tools/farview-built.py): what the first frame shows
       until the streamed masks arrive */
    var bakeTex = new T.DataTexture(new Uint8Array(1), 1, 1, T.RedFormat, T.UnsignedByteType); bakeTex.needsUpdate = true;
    U.uBake = { value: bakeTex }; U.uBakeO = { value: new T.Vector4(0, 0, 1, 1) }; U.uNow = { value: 0 };
    (function loadBake() { var rel = ctx.hold();
      fetch(new URL('../data/farview-built.json', SRC || location.href).href).then(function (r) { return r.json(); }).then(function (d) {
        var bin = atob(d.data), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function (buf) {
          var a = new Uint8Array(buf), tx2 = new T.DataTexture(a, d.nx, d.ny, T.RedFormat, T.UnsignedByteType); tx2.magFilter = tx2.minFilter = T.LinearFilter; tx2.generateMipmaps = false; tx2.needsUpdate = true;
          var w0 = geo.toWorld(d.west, d.north), w1 = geo.toWorld(d.west + d.nx * d.dlng, d.north - d.ny * d.dlat);
          U.uBake.value = tx2; U.uBakeO.value.set(w0.x, w0.z, 1 / (w1.x - w0.x), 1 / (w1.z - w0.z)); ctx.requestFrame(); });
      }).catch(function (e) { console.warn('farview: no baked built mask (' + (e && e.message || e) + ')'); }).then(function () { setTimeout(rel, 60); });
    })();
    U.uBlt = { value: bltTex }; U.uBltO = { value: new T.Vector4(0, 0, 1 / DSPAN, 0) };
    /* where the streamed town data (den, blt) has arrived, 0..255, on the den grid; written up over 0.45 s as a light tile lands
       (app/engine/tiles.js keeps the order), so a landing tile never shows as a hard rectangle: until then (and under it while it
       fades in) the ground reads the baked town mask, with the typical density of the town as it has arrived so far (uDenMean) */
    var dlData = new Uint8Array(DS * DS), dlTex = new T.DataTexture(dlData, DS, DS, T.RedFormat, T.UnsignedByteType);
    dlTex.magFilter = T.LinearFilter; dlTex.minFilter = T.LinearMipmapLinearFilter; dlTex.generateMipmaps = true; dlTex.needsUpdate = true;
    U.uDL = { value: dlTex }; U.uDenMean = { value: new T.Vector4(0.3, 0.12, 0.05, 0.06) };   // replaced by the measured mean as tiles land
    var denSum = [0, 0, 0, 0, 0], denFades = [], FADE_S = 0.9;
    U.uDen = { value: denTex }; U.uDenO = { value: new T.Vector4(0, 0, 1 / DSPAN, 0) };
    /* each light tile's 32 x 32 grid is resampled into the world-aligned texture over the tile's own world box */
    function denWrite(t, clear, f) {
      if (f == null) f = clear ? 0 : 1; var fv8 = Math.round(f * 255);
      var b = t.box, i0 = Math.max(0, Math.ceil((b.x0 - den.ox) / DTX - 0.5)), i1 = Math.min(DS - 1, Math.floor((b.x1 - den.ox) / DTX - 0.5));
      var j0 = Math.max(0, Math.ceil((b.z0 - den.oz) / DTX - 0.5)), j1 = Math.min(DS - 1, Math.floor((b.z1 - den.oz) / DTX - 0.5));
      for (var j = j0; j <= j1; j++) { var cz = Math.min(DC - 1, Math.floor(((den.oz + (j + 0.5) * DTX) - b.z0) / (b.z1 - b.z0) * DC));
        for (var i = i0; i <= i1; i++) { var cx = Math.min(DC - 1, Math.floor(((den.ox + (i + 0.5) * DTX) - b.x0) / (b.x1 - b.x0) * DC)), o = (j * DS + i) * 4, q = (cz * DC + cx) * 4;
          dlData[j * DS + i] = fv8;
          if (clear) { denData[o] = denData[o + 1] = denData[o + 2] = denData[o + 3] = 0; } else { denData[o] = t.den[q]; denData[o + 1] = t.den[q + 1]; denData[o + 2] = t.den[q + 2]; denData[o + 3] = t.den[q + 3]; } } }
      den.dirty = true;
      if (t.built) { var bn2 = 128, bi0 = Math.max(0, Math.ceil((b.x0 - den.ox) / BTX - 0.5)), bi1 = Math.min(BS - 1, Math.floor((b.x1 - den.ox) / BTX - 0.5)), bj0 = Math.max(0, Math.ceil((b.z0 - den.oz) / BTX - 0.5)), bj1 = Math.min(BS - 1, Math.floor((b.z1 - den.oz) / BTX - 0.5));
        for (var bj = bj0; bj <= bj1; bj++) { var cz2 = Math.min(bn2 - 1, Math.floor(((den.oz + (bj + 0.5) * BTX) - b.z0) / (b.z1 - b.z0) * bn2));
          for (var bi = bi0; bi <= bi1; bi++) { var cx2 = Math.min(bn2 - 1, Math.floor(((den.ox + (bi + 0.5) * BTX) - b.x0) / (b.x1 - b.x0) * bn2)); bltData[bj * BS + bi] = clear ? 0 : Math.max(1, t.built[cz2 * bn2 + cx2]); } } }   // (0 = not loaded yet)
    }
    /* a landing light tile: its data at once, its weight over FADE_S (re-written a few times; the textures go up with the rest) */
    function denBlit(key, fade) { var t = den.tiles[key]; if (!t) return;
      if (fade && !ctx.shot) { t.fadeT0 = performance.now(); denWrite(t, false, 0.05); if (denFades.indexOf(t) < 0) denFades.push(t); FV._fading = true; } else denWrite(t, false, 1);
      if (!t.meanDone && t.built && t.den) { t.meanDone = true;   // the town's typical density, from built cells of the tiles seen so far
        for (var c = 0; c < 32 * 32; c++) { var bx = (c % 32) * 4, bz = ((c / 32) | 0) * 4; if (t.built[bz * 128 + bx] > 128) { denSum[0] += t.den[c * 4]; denSum[1] += t.den[c * 4 + 1]; denSum[2] += t.den[c * 4 + 2]; denSum[3] += t.den[c * 4 + 3]; denSum[4]++; } }
        if (denSum[4] > 200) U.uDenMean.value.set(denSum[0] / denSum[4] / 255, denSum[1] / denSum[4] / 255, denSum[2] / denSum[4] / 255, denSum[3] / denSum[4] / 255); } }
    function denFadeTick(now) {
      if (!denFades.length) return;
      for (var i = denFades.length - 1; i >= 0; i--) { var t = denFades[i], f = Math.min(1, (now - t.fadeT0) / (FADE_S * 1000));
        if (!t.live) { denFades.splice(i, 1); continue; }   // left the view while fading
        denWrite(t, false, f * f * (3 - 2 * f)); if (f >= 1) denFades.splice(i, 1); }
    }
    function denClear(t) { denWrite(t, true); }
    function denCentre(V) {
      var cx = Math.round((V.target.x - DSPAN / 2) / 8000) * 8000, cz = Math.round((V.target.z - DSPAN / 2) / 8000) * 8000;
      if (den.set && Math.abs(cx - den.ox) < DSPAN / 4 && Math.abs(cz - den.oz) < DSPAN / 4) return;
      den.ox = cx; den.oz = cz; den.set = true; denData.fill(0); bltData.fill(0); dlData.fill(0); denFades.length = 0; U.uBltO.value.set(cx, cz, 1 / DSPAN, 0); for (var k in den.tiles) denBlit(k);
      U.uDenO.value.set(cx, cz, 1 / DSPAN, 0); den.dirty = true;
    }
    function denIsLive(t) { for (var k in den.tiles) if (den.tiles[k] === t) return true; return false; }

    /* ---------- terrain levels ---------- */
    var LV = LOW ? [
      { id: 'fv-near', z: 13, G: 33, N: 129, max: 8, sink: 0, exact: 1, range: function (v) { return v.dist < 20000 ? clamp(v.dist * 1.6, 4000, 8000) : 1500; } },
      { id: 'fv-mid', z: 10, G: 49, N: 129, max: 7, sink: 0, range: function (v) { return clamp(v.dist * 1.2 + 20000, 30000, 60000); } },
      { id: 'fv-far', z: 8, G: 33, N: 129, max: 6, sink: 0, range: function () { return 120000; } }
    ] : [
      { id: 'fv-near', z: 13, G: 65, N: 257, max: 12, sink: 0, exact: 1, range: function (v) { return v.dist < 24000 ? clamp(v.dist * 2, 5000, 11000) : 1500; } },
      { id: 'fv-mid', z: 10, G: 97, N: 257, max: 11, sink: 0, range: function (v) { return clamp(v.dist * 1.5 + 25000, 40000, 80000); } },
      { id: 'fv-far', z: 8, G: 65, N: 257, max: 8, sink: 0, range: function () { return 140000; } }
    ];
    FV.levels = LV;
    /* in a tilted view the ground under the camera matters as much as the point looked at: the middle and far levels (and the
       lights) are chosen around the point halfway between the two */
    function midway(v) { return { x: (v.target.x + v.eye.x) / 2, z: (v.target.z + v.eye.z) / 2 }; }
    /* the near level reads the same elevation as the other modules' env.ground (their layers are zoom 14: elevation zoom
       min(13, 14) = 13 today; if the tile system's default ground zoom changes, this follows ctx.tiles.groundZoom) */
    var NEAR_GZ = (ctx.tiles && ctx.tiles.groundZoom) || +(ctx.query.get('nearGZ') || 13);
    var COV = 32, DBG = ctx.query.get('fvdbg');   // &fvdbg=vec3(...) : a debug colour for the terrain (e.g. vec3(.2) or vec3(vM))
    LV.forEach(function (L, i) {
      L.i = i; L.reg = {}; L.dirty = {}; L.changed = true;
      // coverage of the next finer level (cut this level away where a finer tile stands)
      if (i > 0) { L.covData = new Uint8Array(COV * COV * 4); L.covTex = new T.DataTexture(L.covData, COV, COV, T.RGBAFormat, T.UnsignedByteType);
        L.covTex.magFilter = L.covTex.minFilter = T.NearestFilter; L.covTex.generateMipmaps = false; L.covTex.needsUpdate = true;
        L.uCov = { value: L.covTex }; L.uCovO = { value: new T.Vector4(0, 0, 1, COV) }; L.uCovZ = { value: new Array(COV + 1).fill(0) }; }
    });

    /* the height of the ground as it is drawn, fvH(tile-local x, z); the vertex shader of a cut's floor and walls reads the same one */
    var GL_FVH = [
      '#if defined(EXACT)||defined(CUTP)', 'uniform sampler2D uHpx;uniform float uPxN;uniform float uPxOff;uniform float uPxSize;uniform float uExactBias;uniform float uExactMax;uniform float uLvlBias;uniform float uOpenStride;uniform vec2 uTK;uniform mat4 uProj;uniform float uMidStride;uniform float uTownSink;uniform float uSkirtB;',
      'float hpx(vec2 q){return texture2D(uHpx,(q+.5)/uPxSize).r;}',
      'vec4 bsw(float t){float t2=t*t,t3=t2*t;return vec4((1.-t)*(1.-t)*(1.-t),3.*t3-6.*t2+4.,-3.*t3+3.*t2+3.*t+1.,t3)/6.;}',
      'vec4 crw(float t){float t2=t*t,t3=t2*t;return vec4(-t3+2.*t2-t,3.*t3-5.*t2+2.,-3.*t3+4.*t2+t,t3-t2)*.5;}',
      'float fvG(vec2 q){return hpx(clamp(q,vec2(0.),vec2(uPxSize-1.)));}',
      // the ground as a smooth function of tile-local x, z: the coarse levels a cubic B-spline (uTownSink under it); the near level
      // the interpolating Catmull-Rom surface through the same samples env.ground uses, never above env.ground's bilinear one
      // (a smooth minimum, so no crease is made where the two meet)
      'float fvH(vec2 L){vec2 g=(L+uHalf)/(2.*uHalf)*uPxN+uPxOff;vec2 gi=floor(g),gf=g-gi;float h=0.;',
      '#ifdef CUBIC',
      ' vec4 wx=bsw(gf.x),wy=bsw(gf.y);for(int j=0;j<4;j++){float r=0.;for(int i=0;i<4;i++){r+=fvG(gi+vec2(float(i)-1.,float(j)-1.))*wx[i];}h+=r*wy[j];}return h-uTownSink;',
      '#else',
      ' vec4 wx=crw(gf.x),wy=crw(gf.y);for(int j=0;j<4;j++){float r=0.;for(int i=0;i<4;i++){r+=fvG(gi+vec2(float(i)-1.,float(j)-1.))*wx[i];}h+=r*wy[j];}',
      // far from the eye the near level eases to the middle level's detail (a B-spline over about 125 m), so where the near
      // tiles end there is no change of tone in the sun pass
      ' float fd=smoothstep(1800.,4500.,length(vW-cameraPosition));if(fd>0.){float S=uMidStride;vec2 g3=(g-.5)/S;vec2 gj=floor(g3),gq=g3-gj;vec4 bx=bsw(gq.x),by=bsw(gq.y);float hc=0.;',
      '  for(int j=0;j<4;j++){float r=0.;for(int i=0;i<4;i++){r+=fvG((gj+vec2(float(i)-1.,float(j)-1.))*S+.5)*bx[i];}hc+=r*by[j];}h=mix(h,hc,fd);}',
      ' float hb=mix(mix(fvG(gi),fvG(gi+vec2(1.,0.)),gf.x),mix(fvG(gi+vec2(0.,1.)),fvG(gi+vec2(1.,1.)),gf.x),gf.y);',
      ' float k=.6,e=max(k-abs(h-hb),0.)/k;return min(h,hb)-e*e*k*.25;',
      '#endif',
      '}', '#endif'].join('\n');
    /* ground cuts (farview.worker.js cutPatch): is a tile-local point inside one of the rings? The rings' edges one after another, an edge at x = 1e9 ends a ring.
       A strip w metres wide along the inside of the edge does not count (a pixel or so, at most 2.5 m): there both surfaces are drawn, so no pinholes show between them */
    var GL_CUT = ['#ifdef CUTE', 'uniform vec4 uCutE[CUTE];',
      'bool fvCut(vec2 q,float w){bool c=false,a=false;float d=1e9;for(int i=0;i<CUTE;i++){vec4 e=uCutE[i];if(e.x>9e8){a=a||c;c=false;}else if((e.y>q.y)!=(e.w>q.y)&&q.x<(e.z-e.x)*(q.y-e.y)/(e.w-e.y)+e.x)c=!c;if(e.x<9e8){vec2 s=e.zw-e.xy,o=q-e.xy;o-=s*clamp(dot(o,s)/max(dot(s,s),1e-6),0.,1.);d=min(d,dot(o,o));}}return a&&d>w*w;}', '#endif'].join('\n');
    var TERR_VS = ['#include <fog_pars_vertex>', 'uniform float uHalf;uniform float uTexN;varying vec3 vE;varying vec3 vW;varying vec2 vUv;varying vec2 vL;varying vec4 vC0;varying vec4 vCY;',
      '#ifdef CUTP', 'attribute vec2 aT;uniform sampler2D uDevT;uniform float uDevOn;', GL_FVH, '#endif',
      'void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vL=position.xz;vUv=(position.xz/(2.*uHalf)+.5)*(uTexN-1.)/uTexN+.5/uTexN;vec3 position1=position;',
      // a cut's floor and walls: the wall's top on the ground drawn beside it, the rest at the cut's height (aT.y) or on that ground where it is lower
      '#ifdef CUTP', ' {float g=fvH(vL)-uExactBias;position1.y=aT.x>.5?g:min(aT.y,g);position1.y-=uDevOn>.5?4.*texture2D(uDevT,vUv).b:0.;w=modelMatrix*vec4(position1,1.);vW=w.xyz;}', '#endif',
      ' vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;vE=(modelViewMatrix*vec4(position1,1.)).xyz;vC0=gl_Position;vCY=projectionMatrix*viewMatrix*vec4(0.,1.,0.,0.);', '#include <fog_vertex>', '}'].join('\n');
    var TERR_FS = ['#include <fog_pars_fragment>',
      'uniform sampler2D uNrm;uniform sampler2D uDen;uniform vec4 uDenO;uniform sampler2D uCov;uniform vec4 uCovO;uniform float uCovOn;uniform float uCovZ[33];uniform sampler2D uDevT;uniform float uDevOn;uniform sampler2D uDevW;uniform vec2 uDevWk;uniform sampler2D uDevT0;uniform sampler2D uDevW0;uniform vec2 uDevK;uniform sampler2D uWtr;uniform float uWtrOn;uniform sampler2D uBlt;uniform vec4 uBltO;uniform sampler2D uBake;uniform vec4 uBakeO;uniform float uNow;uniform float uBorn;uniform float uHK;uniform sampler2D uDL;uniform vec4 uDenMean;',
      'uniform vec4 uBox;uniform float uFarBox;uniform vec3 uBoxTint;uniform vec3 uTownTint;uniform float uBoxBand;uniform float uTerrCut;uniform float uGlow;uniform float uDots;uniform float uHazeD;uniform float uHazeH;uniform float uHazeMix;',
      'uniform vec3 uHaze;uniform vec3 uHazeW;uniform vec3 uAmb;uniform vec3 uSun;uniform vec3 uSunC;uniform float uPostSun;uniform vec3 uShade;uniform vec2 uFade;uniform vec2 uNearK;uniform float uTime;uniform vec3 uLampMean;uniform vec2 uTgt;uniform float uOpenK;uniform sampler2D uShd;uniform vec4 uShdO;uniform float uShdK;uniform vec4 uRZ[8];uniform vec3 uRA[8];uniform vec3 uRB[8];',
      'varying vec3 vE;varying vec3 vW;varying vec2 vUv;varying vec2 vL;varying vec4 vC0;varying vec4 vCY;',
      'uniform float uHalf;', GL_FVH, GL_CUT, GL_FOG, GL_TM, GL_HASH, GL_WIDE, GL_SKY, GL_VN, GL_WATER,
      'float dlAt(vec2 w,float b){vec2 uv=(w-uDenO.xy)*uDenO.z;if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return 0.;return texture2D(uDL,uv,b).r;}',
      // the city density where its light tile has arrived; elsewhere (and under a tile that is fading in) the baked town with the town's typical density
      'float bakeK(vec2 w){vec2 ku=(w-uBakeO.xy)*uBakeO.zw;return (ku.x>0.&&ku.y>0.&&ku.x<1.&&ku.y<1.)?texture2D(uBake,ku).r:0.;}',
      // the baked cells are 500 m: read as a soft 5-tap average (about 1 km across) so the stand-in never shows as squares
      'vec4 denAt(vec2 w,float b){vec2 uv=(w-uDenO.xy)*uDenO.z;float bk=smoothstep(.1,.8,(bakeK(w)*2.+bakeK(w+vec2(420.,170.))+bakeK(w-vec2(420.,170.))+bakeK(w+vec2(-170.,420.))+bakeK(w+vec2(170.,-420.)))/6.);',
      ' if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return uDenMean*bk;float l=texture2D(uDL,uv,b).r;return mix(uDenMean*bk,texture2D(uDen,uv,b),l);}',
      'uniform vec4 uGorge;float fvHx=-1e4;float fvOw=-1.;',
      'void main(){',
      // a landing tile dissolves in over 0.45 s over the coarser level, which stays under it until the dissolve is done (coverage()
      // waits for e.fadeEnd): no hard rectangle when a far tile lands. The dissolve runs in soft patches fixed on the ground (a few
      // hundred metres), never a per-pixel screen-door: the two levels lie at slightly different depths, and a per-pixel mix of
      // them broke the sun pass's rebuilt facing (core.js: facing from neighbouring depths), so a landing tile showed for half a
      // second as a dark unlit square (the darker squares seen mid-move in the opening, 2026-12-22)
      ' {float fin=clamp((uNow-uBorn)/.45,0.,1.);if(fin<1.){vec2 dq=vec2(vW.x,-vW.z);float ig=clamp((vn(dq/310.+vec2(3.1,7.7))*.75+vn(dq/97.+vec2(11.3,1.9))*.25-.5)*2.2+.5,0.,1.);if(ig>=fin*fin*(3.-2.*fin))discard;}}',
      '#ifdef EXACT',   // the depth of the ground exactly as env.ground gives it (bilinear over the elevation pixels), a few cm down
      // the depth where this pixel's own view ray meets the smooth ground (three fixed-point steps from the mesh point, in tile
      // metres); the sun pass rebuilds the surface from this depth, so its facing is the smooth ground's, not the mesh's
      ' {vec4 dm=uDevOn>.5?texture2D(uDevT,vUv):vec4(1.,1.,0.,1.);fvOw=1.;float sk=4.*dm.b;',
      // vE: this point measured from the eye (the page's own 64-bit numbers); the ray and the depth come from it, never from vW, whose
      // 32-bit steps (about 0.8 cm at Mesquite and Laughlin) the sun pass showed as a woven grain on the ground
      '  vec3 rdW=vE*mat3(viewMatrix);vec3 dL=vec3(rdW.x/uTK.x,min(rdW.y,-1e-3),rdW.z/uTK.y);vec3 P0=vec3(vL.x,vW.y,vL.y),PL=P0;',
      '  for(int it=0;it<3;it++){float h=fvH(PL.xz)-uExactBias-sk;PL+=dL*((h-PL.y)/dL.y);}',
      '#ifdef FVFLAT', '  PL=P0+dL*((FVFLAT-P0.y)/dL.y);', '#endif',
      '  vec3 dd=PL-P0;float m=abs(dd.y);if(m>uExactMax)PL=P0+dd*(uExactMax/m);',   // clamp the correction, never fall back
      '  #ifdef CUTE\n  if(fvCut(PL.xz,clamp(1.2*max(fwidth(vW.x),fwidth(vW.z)),.2,2.5)))discard;\n  #endif',   // inside a ground cut this surface is not there: the cut's own floor and walls are
      '  vec3 dP=vec3((PL.x-P0.x)*uTK.x,PL.y-P0.y,(PL.z-P0.z)*uTK.y),Pw=vW+dP;fvHx=PL.y;',
      '  if(uFarBox>0.&&max(max(uBox.x-Pw.x,Pw.x-uBox.z),max(uBox.y+Pw.z,-Pw.z-uBox.w))<0.&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)<uFarBox)dP.y=max(dP.y,35.-vW.y);',   // over the Guide's floor and its low buildings (its towers still stand through: the Strip's spine); the far lights are lifted over this inside the box   // far off: over the Guide's ground (a screen-door fade)
      '  vec4 cp=uProj*vec4(vE+mat3(viewMatrix)*dP,1.);gl_FragDepthEXT=cp.z/cp.w*.5+.5+uLvlBias;',
      // a tile's skirt lies on the same corrected depth as the ground and was drawn over it, a strip along the edge: just behind it
      '  if(uSkirtB>0.&&max(abs(vL.x),abs(vL.y))>uHalf*.99999)gl_FragDepthEXT+=uSkirtB;}',
      '#endif',
      // the finer level's tiles: columns are even in x; rows come as their edges in z (uCovZ), as the meshes lie
      // a band of a few pixels round each finer tile is drawn by both (the finer one wins the depth test): no hairline crack where the
      // levels meet, which a straight-down view shows as a thin straight line across the land
      ' if(uCovOn>.5){float cx=(vW.x-uCovO.x)*uCovO.z;float row=-1.,rz=0.;for(int i=0;i<32;i++){if(vW.z>=uCovZ[i]&&vW.z<uCovZ[i+1]){row=float(i);rz=min(vW.z-uCovZ[i],uCovZ[i+1]-vW.z);}}',
      '  float mg=3.*max(max(fwidth(vW.x),fwidth(vW.z)),.5);float fx=fract(cx);float rx=min(fx,1.-fx)/uCovO.z;',
      '#ifdef CUTP', '  mg=-1.;', '#endif',   // (a cut's floor and walls: only one level's)
      '  if(cx>=0.&&cx<uCovO.w&&row>=0.&&min(rx,rz)>mg&&texture2D(uCov,vec2(floor(cx)+.5,row+.5)/uCovO.w).r>.5)discard;',
      // in Black Canyon the coarse level cannot follow the narrow gorge and lies far above the finer one: there its part of that
      // band goes behind everything, or it stands over the river as a wall
      '#ifdef EXACT',
      '  if(vW.x>uGorge.x&&vW.x<uGorge.z&&vW.z>uGorge.y&&vW.z<uGorge.w&&cx>=0.&&cx<uCovO.w&&row>=0.&&texture2D(uCov,vec2(floor(cx)+.5,row+.5)/uCovO.w).r>.5)gl_FragDepthEXT=.999999;',
      '#endif', ' }',
      ' vec2 p=vec2(vW.x,-vW.z);',
      ' float dOut=max(max(uBox.x-p.x,p.x-uBox.z),max(uBox.y-p.y,p.y-uBox.w));if(uTerrCut>.5&&dOut<0.)discard;dOut=mix(dOut,max(dOut,3000.),uFarBox);',   // far off: the town carries on across the Guide's box
      // inside the box this is only the floor under the Guide's own ground (its streets, lots and lamps are drawn on it): no city glow
      ' float outK=smoothstep(0.,200.,dOut);',
      ' float db=length(max(vec2(uBox.x-p.x,uBox.y-p.y),max(vec2(p.x-uBox.z,p.y-uBox.w),0.)));',
      ' vec4 tx=texture2D(uNrm,vUv);vec2 nxz=tx.rg*2.-1.;vec3 N=normalize(vec3(nxz.x,sqrt(max(1.-dot(nxz,nxz),0.)),nxz.y));float cav=tx.b*2.-1.;float wa=uWtrOn>.5?texture2D(uWtr,(vL+uHalf)/(2.*uHalf)).r:tx.a;float wat=smoothstep(.25,.75,wa+(lh(floor(p*.7))-.5)*.04);',
      '#ifdef CUTP', ' N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,cameraPosition-vW)<0.)N=-N;cav=0.;wat*=step(.5,N.y);', '#endif',   // its own facing, and no water painted on a wall
      ' vec4 den=denAt(vW.xz,0.);vec4 denW=denAt(vW.xz,4.);float lw=lsWide(p);',
      ' float cd=length(vW-cameraPosition);float carpet=(uFade.y>0.?smoothstep(uFade.x,uFade.y,cd):1.)*smoothstep(uNearK.x,uNearK.y,cd);',
      // the Guide's floor: the scene's ground tone, warmed by the city's light; house and yard lights as a dot field
      // the ground, as the Guide draws its own open ground (strip.js, open ground between everything else): desert gravel where
      // nothing is built, paving where it is, graded pads and vehicle tracks (its scrub and stored trailers are left out: plants are the nature layer's);
      // driven by the real built-up measure (den: residential r, commercial and arterial g, industrial a) and the real relief
      ' float fwg=max(fwidth(p.x),fwidth(p.y));float dev=clamp(max(max(den.r,den.g*1.2),den.a)*1.5,0.,1.)*outK;',
      ' vec2 r1=mat2(.8,.6,-.6,.8)*p,r2=mat2(.5,-.87,.87,.5)*p;',   // rotated layers: value noise alone shows a blotchy cell pattern
      ' float n1=bn(r1,110.,fwg)*.6+bn(r2+vec2(53.,11.),61.,fwg)*.4,n2=bn(r2+vec2(31.,7.),27.,fwg)*.6+bn(r1+vec2(9.,40.),13.,fwg)*.4,n3=bn(p-vec2(7.,19.),7.,fwg),n4=bn(p+vec2(3.,11.),1.8,fwg),nL=vn(p/1400.+3.7);',
      ' float paved=smoothstep(.45,.7,dev*.7+n1*.45+(n2-.5)*.15+den.a*.25+den.g*.15);',
      ' vec3 dirt=mix(vec3(.088,.08,.068),vec3(.11,.1,.084),n2)*(.85+.3*n1)*(.9+.2*nL);',
      ' float trk=bn(vec2(p.x*.12+p.y*.05,p.y*.9-p.x*.3),9.,fwg*.9);dirt*=.95+.12*smoothstep(.55,.8,bn(p+vec2(91.,13.),45.,fwg))-.0*trk;'   /* the Guide's vehicle tracks read as long parallel streaks at our scale: off */,
      ' dirt=mix(dirt,vec3(.13,.118,.098)*(.92+.16*n2),smoothstep(-.25,-.55,cav)*(1.-smoothstep(.01,.05,1.-N.y))*.7);',   // washes: pale sand and cobble in the channels
      ' vec3 pav=mix(vec3(.07,.071,.075),vec3(.1,.099,.096),smoothstep(.4,.62,n2));',
      ' vec3 alb=mix(dirt,pav,paved)*(.9+.2*n3)*(.95+.1*n4);',
      // open land (little or nothing built): Mojave soil at sunset, pale buff and tan; darker varnished stony ground on the
      // rises, pale braided sand in the washes (the concave lines of the real relief), faint
      // tracks. Plants and their shadows are the nature layer's. Noise is rotated and layered so no pattern repeats or blotches.
      ' vec4 dvf=uDevOn>.5?texture2D(uDevT,vUv):vec4(0.);if(uDevK.x<1.)dvf=mix(texture2D(uDevT0,vUv),dvf,uDevK.x);',
      // the baked mask is 500 m cells: read through a wandering offset (about 250 m) so its cells never show as squares
      ' vec2 wob=vec2(bn(p+vec2(311.,57.),420.,fwg)+bn(p+vec2(-91.,5.),160.,fwg)*.5,bn(p+vec2(23.,-211.),420.,fwg)+bn(p+vec2(77.,41.),160.,fwg)*.5)-.75;',
      ' vec2 ku=(vW.xz+wob*vec2(380.,-380.)-uBakeO.xy)*uBakeO.zw;vec2 kq=vW.xz+wob*vec2(380.,-380.);float bake=smoothstep(.15,.85,(bakeK(kq)*2.+bakeK(kq+vec2(300.,120.))+bakeK(kq-vec2(300.,120.))+bakeK(kq+vec2(-120.,300.))+bakeK(kq+vec2(120.,-300.)))/6.);',   /* soft: the 500 m cells never read as squares while the streamed shape is on its way */
      ' vec2 bu=(vW.xz-uBltO.xy)*uBltO.z;float braw=(bu.x>0.&&bu.y>0.&&bu.x<1.&&bu.y<1.)?texture2D(uBlt,bu).r:0.;float blt=mix(bake,braw,dlAt(vW.xz,0.));',   // streamed where it has arrived, the baked mask elsewhere
      // beyond the near level the town shape comes from streets at about 62 m: a solid fill up to a crisp line. A real city edge thins
      // out (part-built lots, graded pads, dirt) over a few hundred metres, irregularly: weigh it by how built the ground round it is
      // (a 250 m average read through a wander), so the edge fades into the desert instead of stopping on a line
      ' vec2 bu2=(vW.xz+wob*vec2(240.,-240.)-uBltO.xy)*uBltO.z;float bl2=(bu2.x>0.&&bu2.y>0.&&bu2.x<1.&&bu2.y<1.)?texture2D(uBlt,bu2,2.).r*.5+texture2D(uBlt,bu2,3.2).r*.5:0.;bl2=mix(bake,bl2,dlAt(vW.xz+wob*vec2(240.,-240.),2.));',
      ' float bltE=blt*smoothstep(.45,.95,bl2+(bn(p+vec2(19.,-63.),110.,fwg)*.6+bn(p+vec2(-7.,31.),37.,fwg)*.4-.5)*.6*(1.-smoothstep(.75,1.,bl2)));',
      ' float devF=uDevOn>.5?mix(bltE,dvf.r,clamp((uNow-uBorn)/.5,0.,1.)):bltE;',   // a near tile's detail fades in over half a second   // near: the closed built footprint (15 m); farther: the closed town shape (62 m)   // near: the real built footprint (15 m); farther: the built-up measure, softly
      // a little grain on the built edge, and beyond the near level a wider wander (about 150 m) so the far town edge breaks up
      // irregularly instead of running along the 62 m texels
      ' float eb=(bn(p+vec2(13.,77.),9.,fwg)-.5)*.12+(bn(p+vec2(-47.,29.),150.,fwg)*.65+bn(p+vec2(5.,-3.),45.,fwg)*.35-.5)*.45*(1.-uDevOn);',   // a little grain on the built edge, well under its width   // built edges broken by noise over 10 to 20 m
      ' float stonyK=0.;float open=(1.-smoothstep(.2,.8,devF+eb))*smoothstep(0.,400.,dOut+(bn(p+vec2(41.,3.),70.,fwg)-.5)*80.);float carpetN=smoothstep(300.,900.,dOut);',
      // an open lot inside town (a vacant parcel among streets) is graded dirt: lighter than the town round it, but not the pale open
      // desert, so from above it reads as a place, not as a bright square
      ' float bw=(bu.x>0.&&bu.y>0.&&bu.x<1.&&bu.y<1.)?texture2D(uBlt,bu,5.).r:0.;float kw=(ku.x>0.&&ku.y>0.&&ku.x<1.&&ku.y<1.)?texture2D(uBake,ku,1.).r:0.;',
      ' float townK=smoothstep(.35,.75,mix(kw,bw,smoothstep(.01,.05,bw)));',
      // only where real built ground is close by (within a few hundred metres, read through the same wander): the wide measure is
      // 2 km texels and alone it paints whole square blocks of desert as town at the city's edge
      ' vec2 bu3=(vW.xz+wob*vec2(260.,-260.)-uBltO.xy)*uBltO.z;float bl3=(bu3.x>0.&&bu3.y>0.&&bu3.x<1.&&bu3.y<1.)?texture2D(uBlt,bu3,3.).r:0.;',
      ' float near3=uDevOn>.5?texture2D(uDevT,vUv,5.5).r*1.5:mix(bake,bl3,smoothstep(0.,1./255.,bl3));',
      // the same average read across the tile's edge (the ground across tile edges, below); from very far off (over about 40 m a pixel) the
      // squares it averages are wider than the margin, and the tile's own is kept
      ' if(uDevWk.x>0.){vec2 wuv=vUv*uDevWk.x+uDevWk.y;float nw=texture2D(uDevW,wuv,5.5).r*1.5;if(uDevK.y<1.)nw=mix(texture2D(uDevW0,wuv,5.5).r*1.5,nw,uDevK.y);near3=mix(nw,near3,smoothstep(30.,44.,fwg));}',
      ' townK*=smoothstep(.06,.32,near3);open*=1.-.7*townK;',
      // streets mapped with no buildings at all near them (dev alpha: building evidence within about 500 m): the lots are drawn as
      // desert yards with the streets through them, not as the dark paved town ground with nothing standing on it, which read
      // as big flat dark rectangles round Bullhead City (QA 2026-12-21). Near level only; the valley's built ground is unchanged.
      ' if(uDevOn>.5){open+=(1.-smoothstep(.05,.6,dvf.a))*(1.-open)*.7;}',

      ' if(open>0.){vec2 q1=mat2(.8,.6,-.6,.8)*p,q2=mat2(.5,-.87,.87,.5)*p;',
      '  float m1=bn(q1+vec2(117.,51.),380.,fwg)*.5+bn(q2+vec2(-33.,8.),150.,fwg)*.3+bn(p+vec2(71.,-9.),55.,fwg)*.2;',
      '  float m2=bn(q2*vec2(1.,.75),17.,fwg)*.5+bn(q1,5.5,fwg)*.5;',
      '  vec3 soil=mix(vec3(.30,.255,.195),vec3(.37,.315,.235),m1)*(.9+.2*m2);',
      '  float stony=clamp(smoothstep(.0,.5,cav)*.8+smoothstep(.003,.04,1.-N.y)*.6,0.,1.)*(.55+.45*bn(q2,40.,fwg));',
      '  soil=mix(soil,vec3(.17,.135,.105)*(.85+.3*m2),stony*.8);stonyK=stony*.6;',   // desert varnish on stony rises and slopes
      '  float wsh=smoothstep(-.12,-.45,cav)*(1.-smoothstep(.01,.06,1.-N.y));float brd=smoothstep(.42,.62,bn(vec2(q1.x*.25,q1.y),11.,fwg)+bn(q2,4.,fwg)*.3);',
      '  soil=mix(soil,vec3(.44,.40,.33)*(.92+.16*m2),wsh*mix(.55,1.,brd));',   // braided pale sand in the washes
      '  soil*=1.+.12*dvf.g;',   // a graded shoulder beside a road across open land: a little paler   // a graded shoulder beside each road: paler and smoother than the desert
      '  float fl2=1.-smoothstep(.01,.06,1.-N.y);soil=mix(soil,vec3(dot(soil,vec3(.3,.55,.15))),.12*fl2);',   // flat soil a little less saturated
      '  float wn=smoothstep(.01,.12,texture2D(uNrm,vUv,4.5).a);soil=mix(soil,soil*vec3(.72,.74,.66),wn*(1.-wat));',   // river land: darker damp soil beside the water
      '  alb=mix(alb,soil,open);',
      // built land that is not street or building (yards, lots between houses) away from the Guide's box: partly desert soil
      '  alb=mix(alb,soil,(1.-open)*(1.-smoothstep(.75,1.,devF))*.45*smoothstep(0.,uBoxBand,dOut)*(1.-.8*townK));}',
      // lit as the Guide lights its ground: the sky light and, in town, the city's lamp light that its light map fades to
      // outside its box (about 0.8 of its mean: a warm wash), so the sun pass reads a warm brown ground, not a blue-grey one
      ' vec3 base=alb*(uAmb*.72*mix(vec3(1.),vec3(1.,.82,.6)*uOpenK,open*(1.-stonyK))+uLampMean*(.3+.7*dev)*outK*(1.-open)+vec3(1.,.72,.42)*.08*dvf.g*carpetN*(1.-open))*(.97+.06*cav);',   // + warm lamp light on the ground beside the streets (near level)
      ' vec3 sod=vec3(1.,.58,.28);float ramp=mix(.22,1.,smoothstep(0.,uBoxBand,dOut));',
      // house and yard lights where the ground is town: the street measure behind them is in 250 m squares, which alone drew the city's
      // edge as square steps of light; near in, where the town shape follows buildings, streets without any keep a few
      ' float res=max(den.r,.5*townK)*(1.-den.b)*outK*mix(smoothstep(.1,.75,1.-open),.35+.65*smoothstep(.1,.75,1.-open),uDevOn);',
      ' vec3 fl=base+sod*(mix(.2,.55,res)*smoothstep(.02,.15,res)+den.g*.9*outK)*uGlow*ramp*lw*carpet;',
      ' float fwp=length(fwidth(p));',
      ' fl+=lsDots(p,36.,1.9,fwp,res*.95,1.)*mix(vec3(1.,.72,.42),vec3(1.,.6,.3),lh(floor(p/36.)+4.))*uDots*ramp*lw*carpet;',
      ' fl+=lsDots(p+18.,61.,2.6,fwp,res*.55+den.g*.6*outK,7.)*vec3(1.,.82,.6)*uDots*1.2*ramp*lw*carpet;',
      // the Guide's rock: cool sky light from above, a trace of the afterglow on west faces, city bounce on low slopes facing the valley
      ' float fw=fwidth(p.x);float tex=mix(vn(p/90.)*.5+vn(p/23.)*.5,.5,smoothstep(8.,40.,fw));',
      ' float sky=.5+.5*N.y;float west=max(0.,dot(N,normalize(vec3(-1.,.25,.1))));float key=max(0.,dot(N,normalize(vec3(-.45,.8,.35))));',
      ' vec3 toC=normalize(vec3(800.-p.x,0.,-(1500.-p.y)));float faceC=max(0.,dot(normalize(vec3(N.x,0.,N.z)+1e-4),toC))*(1.-N.y*.6);',
      ' vec2 nb=texture2D(uNrm,vUv,2.5).rg*2.-1.;\n#ifdef CUTP\n nb=N.xz;\n#endif\n float slB=1.-sqrt(max(1.-dot(nb,nb),0.));float vM=smoothstep(.003,.22,mix(1.-N.y,slB,.6)+.01*smoothstep(400.,1600.,vW.y));',
      ' float crest=smoothstep(.15,.9,vM)*smoothstep(300.,1600.,vW.y);',
      ' vec3 rock=vec3(.018,.03,.06)*(.55+.5*tex)*(.4+.6*sky)*(.82+.36*(cav*.5+.5))+vec3(.05,.07,.13)*key*.18+vec3(.1,.06,.04)*west*.1;',
      ' rock+=vec3(.07,.045,.03)*faceC*.12*(.6+.4*tex);',
      ' rock+=vec3(.03,.034,.05)*crest*sky*.35;',
      ' float low=1.-smoothstep(20.,420.,vW.y);rock+=sod*denW.r*.05*low*max(0.,.6-N.y);',
      // the rock's own colour by zone, in beds that follow height (with a little wander), strongest on steep faces
      ' vec3 tint=vec3(1.);{float bed=sin(vW.y/38.+vn(p/500.)*6.+vn(p/70.)*2.2+vn(p/23.)*.8);float bt=smoothstep(-.7,.7,bed);',
      '  for(int i=0;i<8;i++){float w=uRZ[i].w*(1.-smoothstep(.55,1.,length(vW.xz-uRZ[i].xy)/uRZ[i].z));tint=mix(tint,mix(uRA[i],uRB[i],bt),w);}}',
      ' rock*=tint;rock=mix(rock,base*mix(vec3(1.),tint,.5),.35);',   // the real ground runs from floor to rock without a hard line: rock keeps some of the floor's tone
      ' vec3 c=mix(fl*mix(vec3(1.),tint,.35),rock,vM);',
      // the join with the Guide's box: its ground reads darker and cooler (purple-grey) than the warm town round it; over a wide band
      // (uBoxBand, about 2 km) the town ground eases into the Guide's tone so no straight edge shows from above
      ' float gk=1.-smoothstep(0.,uBoxBand,max(dOut,0.)+(bn(p+vec2(5.,61.),400.,fwg)-.5)*300.);c*=mix(vec3(1.),uBoxTint,gk*gk*(3.-2.*gk)*(1.-vM));',
      ' c*=mix(vec3(1.),uTownTint,(1.-open)*(1.-vM)*(1.-wat)*mix(1.,.3,smoothstep(20000.,55000.,cd)));',   // from far off the Guide's box itself reads warm brown: there only a trace of the grey
      // the mountains' long shadows from the low sun (a regional sweep over the real elevation): the shaded ground keeps its sky
      // light but drawn darker, so the sun pass, which reads albedo from this colour, puts less sun there
      ' {vec2 su=(vW.xz-uShdO.xy)*uShdO.z;if(su.x>0.&&su.y>0.&&su.x<1.&&su.y<1.)c*=1.-uShdK*texture2D(uShd,su).r;}',
      // big water: dark, mirroring the sky (reflected toward the horizon), a faint ripple
      // big water, the one look shared with models (ctx.farview.water): the sky and the far bank mirrored, darker deep water,
      // lighter shallows, a wet bank line, sun glitter, the shore's lights
      ' float bank=smoothstep(.02,.25,tx.a)*(1.-smoothstep(.3,.6,tx.a));c*=1.-.35*bank;',
      ' if(wat>0.){float deep=smoothstep(.55,.98,texture2D(uNrm,vUv,3.).a);vec3 wc=fvWater(vW,deep,base*1.4,vec2(denW.g*1.6+den.g*.8,0.));c=mix(c,wc,wat);}',
      '#ifdef USE_FOG', ' c=mix(c,fogColor,lsFog(fogDepth)*.6*(1.-.65*smoothstep(150.,1300.,vW.y)));', '#endif',
      ' c=lsTM(c);',
      // the Guide's valley haze (after tone mapping): grows with distance and away from its box, warmer over the lit city, and
      // fades into its sky far off. A camera high above the haze looks through less of it (uHazeH, uHazeMix).
      ' float hc=cameraPosition.y,frac=hc<=uHazeH?1.:clamp((uHazeH-vW.y)/max(hc-vW.y,1.),0.,1.);float ce=cd*mix(frac,1.,uHazeMix)/uHK;',
      ' float hz=(1.-exp(-ce*ce/(uHazeD*uHazeD)))*smoothstep(1500.,9000.,min(db,length(vW.xz-uTgt)*.7))*(1.-.88*smoothstep(150.,1800.,vW.y));',   // the Guide keeps its own surroundings clear: so does every town the view is on
      ' vec3 hzc=mix(uHaze,uHazeW,clamp(denW.r*1.4,0.,1.)*(1.-vM*.7));',
      ' float hy=1.-.75*smoothstep(150.,1600.,vW.y);float fz=smoothstep(15000.,46000.,ce);hzc=mix(hzc,lsSky(vec3(vW.x-cameraPosition.x,0.,vW.z-cameraPosition.z)),fz);hz=max(hz,fz*mix(.94*hy,1.,smoothstep(55000.,85000.,ce)));',
      ' c=mix(c,hzc,hz);',
      // the Guide's last sun (js/core.js post pass), here per pixel: albedo read back from the pixel, the deep cool shade, then the
      // low warm sun on what faces it, weaker with distance. No shadow map out here (the Guide's covers only the Strip).
      ' if(uPostSun>.5){float l=dot(c,vec3(.2126,.7152,.0722));vec3 alb=min(c*vec3(3.9,2.75,1.75)+vec3(.016,.013,.01),vec3(.66,.6,.52));float keep=(1.-smoothstep(.26,.72,l))*(1.-wat);',
      '  vec3 Ns=normalize(mix(vec3(0.,1.,0.),N,.35+.65*vM));vec3 sun=alb*uSunC*max(dot(Ns,normalize(uSun)),0.)*keep*exp(-min(ce/40000.,1.)*1.2);c*=mix(uShade,vec3(1.),smoothstep(.02,.24,l));c=1.-(1.-min(c,1.))*exp(-sun);}',
      '#ifdef FVDBG', ' c=FVDBG;', '#endif',
      ' gl_FragColor=vec4(c,.5);}'].join('\n');   // alpha .5 marks real ground for the sun pass (see the report: its roof rule)

    function terrMat(L, tex, half, N, d, tq) {
      var u = fogU({ uNrm: { value: tex }, uHalf: { value: half }, uTexN: { value: N }, uDen: U.uDen, uDenO: U.uDenO,
        uCov: L.uCov || { value: null }, uCovO: L.uCovO || { value: new T.Vector4() }, uCovZ: L.uCovZ || { value: new Array(COV + 1).fill(0) }, uCovOn: { value: L.uCov ? 1 : 0 } });
      ['uHK', 'uPostSun', 'uShade', 'uBox', 'uFarBox', 'uBoxTint', 'uTownTint', 'uBoxBand', 'uTerrCut', 'uGlow', 'uDots', 'uHazeD', 'uHazeH', 'uHazeMix', 'uHaze', 'uHazeW', 'uAmb', 'uSun', 'uSunC', 'uFade', 'uNearK', 'uTime', 'uLampMean', 'uTgt', 'uOpenK', 'uBlt', 'uBltO', 'uBake', 'uBakeO', 'uDL', 'uDenMean', 'uNow', 'uShd', 'uShdO', 'uShdK', 'uRZ', 'uRA', 'uRB', 'uZen', 'uHor', 'uWarm', 'uWD', 'uBx'].forEach(function (k) { u[k] = U[k]; });
      if (d && d.wtr) { var wt2 = new T.DataTexture(d.wtr, d.WN, d.WN, T.RedFormat, T.UnsignedByteType); wt2.magFilter = T.LinearFilter; wt2.minFilter = T.LinearFilter; wt2.generateMipmaps = false; wt2.needsUpdate = true; if (VX && VX.freeTex) VX.freeTex(wt2); u.uWtr = { value: wt2 }; u.uWtrOn = { value: 1 }; }
      else { u.uWtr = { value: null }; u.uWtrOn = { value: 0 }; }
      u.uGorge = U.uGorge;
      u.uBorn = { value: ctx.shot ? -100 : performance.now() / 1000 };
      if (d && d.dev) { var dt = new T.DataTexture(d.dev, d.N, d.N, T.RGBAFormat, T.UnsignedByteType); dt.magFilter = T.LinearFilter; dt.minFilter = T.LinearMipmapLinearFilter; dt.generateMipmaps = true; dt.needsUpdate = true; if (VX && VX.freeTex) VX.freeTex(dt); u.uDevT = { value: dt }; u.uDevOn = { value: 1 }; }
      else { u.uDevT = { value: null }; u.uDevOn = { value: 0 }; }
      u.uDevW = { value: null }; u.uDevWk = { value: new T.Vector2(0, 0) }; u.uDevT0 = { value: null }; u.uDevW0 = { value: null }; u.uDevK = { value: new T.Vector2(1, 1) };   // the ground across tile edges, below
      var ex = !!(d && (d.hpx || d.hgrid)) && ctx.query.get('fvx') !== '0', cubic = !!(d && d.hgrid && !d.hpx);
      if (ex) { var arr = d.hpx || d.hgrid, sz = d.hpx ? d.npx + 2 : d.hgN + 2, ht = new T.DataTexture(arr, sz, sz, T.RedFormat, T.FloatType); ht.magFilter = ht.minFilter = T.NearestFilter; ht.generateMipmaps = false; ht.needsUpdate = true; if (VX && VX.freeTex) VX.freeTex(ht);
        u.uHpx = { value: ht }; u.uPxN = { value: d.hpx ? d.npx : d.hgN - 1 }; u.uPxOff = { value: d.hpx ? 0.5 : 1 }; u.uPxSize = { value: sz };
        u.uExactBias = d.hpx ? U.uExactBias : { value: 0 }; u.uExactMax = { value: d.hpx ? 30 : L.i === 1 ? 200 : 500 }; u.uLvlBias = { value: L.i * 1e-6 }; u.uOpenStride = { value: +(ctx.query.get('fvstride') || 8) }; u.uTownSink = U.uTownSink; u.uSkirtB = { value: d.hpx && ED.on ? 5e-7 : 0 }; u.uMidStride = { value: d.hpx ? Math.max(1, d.npx / 256 * 8) : 1 }; u.uTK = { value: new T.Vector2(tq ? tq.kx : 1, tq ? tq.kz : 1) }; u.uProj = U.uProj; }
      var m = new T.ShaderMaterial({ uniforms: u, vertexShader: TERR_VS, fragmentShader: TERR_FS, fog: true, side: T.FrontSide, extensions: { derivatives: true, fragDepth: ex }, defines: Object.assign(ex ? (cubic ? { EXACT: 1, CUBIC: 1 } : { EXACT: 1 }) : {}, DBG ? { FVDBG: DBG } : {}, ctx.query.get('fvflat') ? { FVFLAT: ctx.query.get('fvflat') } : {}),
        polygonOffset: true, polygonOffsetFactor: 1 + L.i * 2, polygonOffsetUnits: 2 + L.i * 2 });
      if (ex && d.cut) { u.uCutE = { value: d.cut.edges }; m.defines.CUTE = d.cut.edges.length / 4; }
      return m;
    }
    /* a ground cut's floor and walls in this tile (d.cut), drawn with the tile's own material and uniforms */
    function cutMesh(L, d, m, sphere) {
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(d.cut.position, 3)); g.setAttribute('aT', new T.BufferAttribute(d.cut.aT, 2)); g.setIndex(new T.BufferAttribute(d.cut.index, 1)); g.boundingSphere = sphere;
      var df = Object.assign({}, m.defines, { CUTP: 1 }); delete df.EXACT; delete df.CUTE;
      var o = new T.Mesh(g, new T.ShaderMaterial({ uniforms: m.uniforms, vertexShader: TERR_VS, fragmentShader: TERR_FS, fog: true, side: T.DoubleSide, extensions: { derivatives: true }, defines: df, polygonOffset: true, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits }));
      o.name = L.id + '-cut'; o.renderOrder = -30; return o;
    }

    /* ---------- the ground across tile edges (near level, 2026-12-23) ----------
       Where the ground is built on reaches outward: a building counts up to about 550 m off (dev alpha), lots and streets close into
       blocks over about 75 m (dev red). The worker sees one tile's map data, so two tiles disagreed where they meet and the town's
       ground stopped on a dead straight line (Apex, Mesquite, the 215). Each tile therefore also sends what its own data says at each
       texel (raw), and here the reaching parts are worked out again over the tile and a margin taken from the neighbours that have
       arrived: the same steps as fv-terrain's in farview.worker.js (change both together), so nothing changes farther from an edge
       than the reach, and along an edge both tiles get the same number. No tile is asked for that was not asked for before.
       The shader also reads red as a wide average (its small copies, mip levels): those ended at the tile's edge too, a second cut
       on the same line. So a copy of red with a margin of half a tile of the neighbours' (wide) is kept for that read; its small
       copies fall on the same squares of ground in both tiles.
       The town shape of the lights' tiles (zoom 12, blt: the ground beyond the near level, and part of the tone within it) had the
       same fault from its own closing over about 230 m, and is joined the same way (bj...).
       What a neighbour arriving later changes eases in over half a second. The blue channel (the sink inside a model's site) is not
       touched. &edges=0: off, for before and after pictures. */
    var ED = { on: ctx.query.get('edges') !== '0', reg: {}, dirty: {}, n: 0, job: null, ease: null, last: 0, first: 0, stats: { jobs: 0, ms: 0, worst: 0, changed: 0, batches: 0 } };
    FV.edges = ED;
    function edKey(x, y) { return x + '/' + y; }
    function edNear(e, fn) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (dx || dy) fn(ED.reg[edKey(e.x + dx, e.y + dy)], edKey(e.x + dx, e.y + dy)); }
    function edMark(e) { if (e && e.mesh) { var k = edKey(e.x, e.y); if (!ED.dirty[k]) { ED.dirty[k] = 1; if (!ED.n++) ED.first = performance.now(); } } }
    function edAdd(tile, d, mesh) {
      if (!ED.on || !d.raw) return;
      /* a tile built again (a model's site was cleared in it) starts from what the old one showed, so its edges do not jump back */
      var old = ED.reg[edKey(tile.x, tile.y)]; if (old && old.dev && old.N === d.N) for (var i = 0; i < d.dev.length; i += 4) { d.dev[i] = old.dev[i]; d.dev[i + 3] = old.dev[i + 3]; }
      var e = ED.reg[edKey(tile.x, tile.y)] = { x: tile.x, y: tile.y, N: d.N, dsz: tile.size / (d.N - 1), raw: d.raw, rvg: d.rvg, dev: d.dev, mesh: mesh };
      var P = (d.N - 1) / 2, W = d.N - 1 + 2 * P; mesh.material.uniforms.uDevW.value = edWide(e); mesh.material.uniforms.uDevWk.value.set(d.N / W, P / W);
      edMark(e); edNear(e, edMark); ED.last = performance.now(); ctx.requestFrame();
    }
    /* a tile that is thrown away leaves its bytes behind while a tile next to it is still kept: the two sides of that tile's other
       edges must go on being worked out from the same neighbours */
    function edDrop(tile, mesh) {
      var u = mesh.material.uniforms; ['uDevW', 'uDevT0', 'uDevW0'].forEach(function (n) { if (u[n].value) { u[n].value.dispose(); u[n].value = null; } });
      var k = edKey(tile.x, tile.y), e = ED.reg[k]; if (!e || e.mesh !== mesh) return;
      e.mesh = null; if (ED.dirty[k]) { delete ED.dirty[k]; ED.n--; }
      edPrune(e); edNear(e, edPrune);
    }
    /* red with a margin of half a tile round it: the neighbours' own, or where there is none this side mirrored */
    function edWide(e) {
      var N = e.N, n = N - 1, P = n / 2, W = n + 2 * P, a = new Uint8Array(W * W);
      function at(x, y) { return ED.reg[edKey(e.x + x, e.y + y)]; }
      for (var ty = -1; ty <= 1; ty++) for (var tx = -1; tx <= 1; tx++) {
        var t = tx || ty ? at(tx, ty) : e, mx = false, my = false;
        if (!t || t.N !== N) { t = null; var q = [[0, 1], [0, -1], [1, 0], [-1, 0]];
          for (var k = 0; k < 4 && !t; k++) { var ax = tx + q[k][0], ay = ty + q[k][1]; if (Math.abs(ax) > 1 || Math.abs(ay) > 1) continue; t = ax || ay ? at(ax, ay) : e; if (t && t.N !== N) t = null; if (t) { mx = k > 1; my = k < 2; } }
          if (!t) { t = e; mx = my = true; } }
        var x0 = Math.max(0, P + tx * n), x1 = Math.min(W, P + tx * n + n), y0 = Math.max(0, P + ty * n), y1 = Math.min(W, P + ty * n + n);
        for (var y = y0; y < y1; y++) { var j = y - P - ty * n; if (my) j = n - 1 - j; for (var x = x0; x < x1; x++) { var i = x - P - tx * n; if (mx) i = n - 1 - i; a[y * W + x] = t.dev[(j * N + i) * 4]; } }
      }
      return edTex(a, W, T.RedFormat);
    }
    function edTex(a, w, f) { var t = new T.DataTexture(a, w, w, f, T.UnsignedByteType); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; if (VX && VX.freeTex) VX.freeTex(t); return t; }
    function edPrune(e) { if (!e || e.mesh) return; var live = false; edNear(e, function (o) { if (o && o.mesh) live = true; }); if (!live) delete ED.reg[edKey(e.x, e.y)]; }
    /* one tile, in small steps (a generator, as the regional shadow below) */
    function* edSteps(e) {
      var N = e.N, BR = Math.max(2, Math.round(190 / e.dsz)), pad = Math.max(3 * BR, 20), M = N + 2 * pad, MM = M * M, R = new Uint8Array(MM), ok = new Uint8Array(MM), i, j, k, o, x, y;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var t = dx || dy ? ED.reg[edKey(e.x + dx, e.y + dy)] : e; if (!t || t.N !== N) continue;
        var ox = pad + dx * (N - 1), oy = pad + dy * (N - 1);   // neighbours share their edge texels
        for (j = Math.max(0, -oy); j < N && oy + j < M; j++) for (i = Math.max(0, -ox); i < N && ox + i < M; i++) { o = (oy + j) * M + ox + i; R[o] |= t.raw[j * N + i]; ok[o] = 1; }
      }
      yield;
      var A = new Float32Array(MM), B = new Float32Array(MM), D = new Uint8Array(MM), D2 = new Uint8Array(MM), NB = new Uint8Array(MM), S = new Float64Array((M + 1) * (M + 1)), C = new Int32Array((M + 1) * (M + 1));
      var out = new Uint8Array(e.dev), v;
      // buildings nearby (alpha): three box means over the ground that is known
      for (k = 0; k < MM; k++) A[k] = (R[k] & 3) === 1 ? 1 : 0;
      edSum(ok, C, M); yield;
      for (k = 0; k < 3; k++) { edSum(A, S, M); yield; for (v = 0; v < M; v += 32) { edBox(A, S, C, ok, M, BR, v, Math.min(M, v + 32)); yield; } }
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) out[(j * N + i) * 4 + 3] = Math.round(Math.min(1, Math.min(1, A[(j + pad) * M + i + pad] / 0.0012)) * 255);
      yield;
      // built ground (red), in steps 0, 1, 2, 3 for 0, .7, .75, 1 (ED_LV) until it is softened
      for (j = 0; j < M; j++) for (i = 0; i < M; i++) { o = j * M + i; if (!(R[o] & 1)) continue;
        for (y = Math.max(0, j - 1); y <= Math.min(M - 1, j + 1); y++) for (x = Math.max(0, i - 1); x <= Math.min(M - 1, i + 1); x++) { k = y * M + x; if (ok[k]) D[k] = Math.max(D[k], k === o ? 3 : 2); } }
      yield;
      function* morph(src, dst, r, mx) { for (var u = 0; u < 2 * M; u += 32) { edMorph(u < M ? src : D2, u < M ? D2 : dst, ok, M, r, mx, u >= M, u % M, Math.min(M, u % M + 32)); if (u < M && u + 32 >= M) u = M - 32; yield; } }
      yield* morph(D, NB, 5, true);
      for (k = 0; k < MM; k++) { if (R[k] & 4) D[k] = 3; if ((R[k] & 8) && NB[k] > 0 && D[k] < 1) D[k] = 1; }
      yield* morph(D, D, 5, true); yield* morph(D, D, 5, false); yield* morph(D, D, 1, false);
      for (k = 0; k < MM; k++) A[k] = R[k] & 16 ? 0 : ED_LV[D[k]];
      yield; edSoft(A, B, ok, M, 1); edSoft(B, A, ok, M, M); yield; edSoft(A, B, ok, M, 1); edSoft(B, A, ok, M, M); yield;
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) out[(j * N + i) * 4] = Math.round(Math.min(1, A[(j + pad) * M + i + pad]) * 255);
      // the verge beside streets (green) reaches one texel: only the outermost ring of texels can differ
      for (k = 0; k < N; k++) { out[k * 4 + 1] = edVerge(e, k, 0); out[((N - 1) * N + k) * 4 + 1] = edVerge(e, k, N - 1); out[k * N * 4 + 1] = edVerge(e, 0, k); out[(k * N + N - 1) * 4 + 1] = edVerge(e, N - 1, k); }
      return out;
    }
    var ED_LV = new Float32Array([0, 0.7, 0.75, 1]);
    function edSum(a, S, M) { var W = M + 1; for (var j = 0; j < M; j++) { var w = 0; for (var i = 0; i < M; i++) { w += a[j * M + i]; S[(j + 1) * W + i + 1] = S[j * W + i + 1] + w; } } }   // a summed-area table
    function edBox(a, S, C, ok, M, r, j0, j1) { var W = M + 1;
      for (var j = j0; j < j1; j++) { var y0 = Math.max(0, j - r) * W, y1 = (Math.min(M - 1, j + r) + 1) * W;
        for (var i = 0; i < M; i++) { var o = j * M + i, x0 = Math.max(0, i - r), x1 = Math.min(M - 1, i + r) + 1; a[o] = ok[o] ? (S[y1 + x1] - S[y0 + x1] - S[y1 + x0] + S[y0 + x0]) / (C[y1 + x1] - C[y0 + x1] - C[y1 + x0] + C[y0 + x0]) : 0; } } }
    /* the largest (or smallest) step within r along rows (or columns), by a sliding count of each step; ground no tile has told us
       about has no say */
    function edMorph(src, dst, ok, M, r, mx, col, v0, v1) { var st = col ? M : 1, q = new Int32Array(4);
      for (var v = v0; v < v1; v++) { var b = col ? v : v * M, u, p; q.fill(0);
        for (u = 0; u < r && u < M; u++) { p = b + u * st; if (ok[p]) q[src[p]]++; }
        for (u = 0; u < M; u++) { if (u + r < M) { p = b + (u + r) * st; if (ok[p]) q[src[p]]++; } if (u - r > 0) { p = b + (u - r - 1) * st; if (ok[p]) q[src[p]]--; }
          p = b + u * st; dst[p] = !ok[p] ? 0 : mx ? (q[3] ? 3 : q[2] ? 2 : q[1] ? 1 : 0) : (q[0] ? 0 : q[1] ? 1 : q[2] ? 2 : 3); } } }
    function edSoft(a, b, ok, M, st) { for (var j = 0; j < M; j++) for (var i = 0; i < M; i++) { var p = j * M + i, u = st === 1 ? i : j; if (!ok[p]) { b[p] = 0; continue; }
      var c = 0, w = 0; if (u > 0 && ok[p - st]) { c += a[p - st]; w++; } c += a[p]; w++; if (u < M - 1 && ok[p + st]) { c += a[p + st]; w++; } b[p] = c / w; } }
    function edVerge(e, i, j) {
      var N = e.N, c = 0, w = 0;
      for (var y = j - 1; y <= j + 1; y++) for (var x = i - 1; x <= i + 1; x++) { var best = -1, site = false;
        for (var ty = -1; ty <= 1; ty++) for (var tx = -1; tx <= 1; tx++) { var u = x - tx * (N - 1), v = y - ty * (N - 1); if (u < 0 || v < 0 || u >= N || v >= N) continue;
          var t = tx || ty ? ED.reg[edKey(e.x + tx, e.y + ty)] : e; if (!t || t.N !== N) continue; best = Math.max(best, t.rvg[v * N + u]); if (t.raw[v * N + u] & 16) site = true; }
        if (best >= 0) { c += site ? 0 : best; w++; } }
      return Math.round(c / w);
    }
    /* the work goes in rounds: every tile that has a new neighbour is worked out (a few ms of each frame), then the new textures go
       up, one tile a frame, and then all of them ease in together, so both sides of an edge change alike */
    function* edRound(list) {
      var done = [], put = {}, k;
      for (k = 0; k < list.length; k++) { var e = list[k]; if (!e.mesh) continue; var o = yield* edSteps(e); ED.stats.jobs++; done.push([e, o]); }
      for (k = 0; k < done.length; k++) { var a = done[k][0].dev, b = done[k][1], same = true; for (var i = 0; i < b.length && same; i++) if (a[i] !== b[i]) same = false;
        if (!same) { done[k][0].dev = b; ED.stats.changed++; put[edKey(done[k][0].x, done[k][0].y)] = 2; } }
      for (k = 0; k < done.length; k++) { var ke = edKey(done[k][0].x, done[k][0].y); if (!put[ke]) put[ke] = 1; }   // the margin of a tile with a new neighbour changes even where its own ground does not
      yield; var go = [];
      for (k in put) { var t = ED.reg[k]; if (!t || !t.mesh) continue; var nt = put[k] === 2 ? edTex(t.dev, t.N, T.RGBAFormat) : null, nw = edWide(t);
        if (!ctx.shot && ctx.renderer && ctx.renderer.initTexture) { if (nt) ctx.renderer.initTexture(nt); ctx.renderer.initTexture(nw); }
        go.push([t.mesh, nt, nw]); yield 'frame'; }
      return go;
    }
    function edStart(go, now) {   // the new textures in place, the old ones under them until the ease is done
      var on = []; for (var k = 0; k < go.length; k++) { var u = go[k][0].material.uniforms; if (!u.uDevW.value) { if (go[k][1]) go[k][1].dispose(); go[k][2].dispose(); continue; }   // thrown away meanwhile
        u.uDevT0.value = go[k][1] ? u.uDevT.value : null; u.uDevW0.value = u.uDevW.value; if (go[k][1]) u.uDevT.value = go[k][1]; u.uDevW.value = go[k][2]; u.uDevK.value.set(go[k][1] ? 0 : 1, 0); on.push(u); }
      ED.stats.batches++; ED.ease = { t0: now, on: on }; edEase(ctx.shot ? now + 1e4 : now);
    }
    function edEase(now) { var f = clamp((now - ED.ease.t0) / 500, 0, 1), g = f * f * (3 - 2 * f), on = ED.ease.on;
      for (var k = 0; k < on.length; k++) { var u = on[k]; u.uDevK.value.y = g; if (u.uDevT0.value) u.uDevK.value.x = g;
        if (f >= 1) { u.uDevK.value.set(1, 1); if (u.uDevT0.value) u.uDevT0.value.dispose(); if (u.uDevW0.value) u.uDevW0.value.dispose(); u.uDevT0.value = u.uDevW0.value = null; } }
      if (f >= 1) ED.ease = null; }
    function edTick(now) {
      if (!ED.on || !(ED.n || ED.job || ED.ease)) return;
      ctx.requestFrame();
      if (ED.ease) { edEase(now); return; }
      if (!ED.job) { if (ctx.shot ? ctx.tiles.busy() > 0 : now - ED.last < 120 && now - ED.first < 700) return;   // tiles are still landing: wait for a pause, not for long
        var list = []; for (var k in ED.dirty) if (ED.reg[k]) list.push(ED.reg[k]); ED.dirty = {}; ED.n = 0; ED.job = edRound(list); }
      var t0 = performance.now(), r = ED.job.next();
      while (!r.done && (ctx.shot || (r.value !== 'frame' && performance.now() - t0 < 2.5))) r = ED.job.next();
      var ms = performance.now() - t0; ED.stats.ms += ms; ED.stats.worst = Math.max(ED.stats.worst, ms);
      if (r.done) { ED.job = null; edStart(r.value, now); }
    }

    /* the lights' town shape: fv-lights' closing (3 cells, then 1 back), two softenings and dark cut-outs, over the tile and its neighbours */
    var BJ = { reg: {}, dirty: [], ease: [], last: 0, first: 0, t: 0 }; ED.town = BJ;
    function bjNear(r, fn) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (dx || dy) { var o = BJ.reg[edKey(r.x + dx, r.y + dy)]; if (o) fn(o); } }
    function bjMark(r) { if (!r.gone && BJ.dirty.indexOf(r) < 0) { if (!BJ.dirty.length) BJ.first = performance.now(); BJ.dirty.push(r); } }
    function bjAdd(r) { if (!ED.on || !r.braw) return; BJ.reg[edKey(r.x, r.y)] = r; bjMark(r); bjNear(r, bjMark); BJ.last = performance.now(); ctx.requestFrame(); }
    function bjPrune(r) { if (!r.gone) return; var live = false; bjNear(r, function (o) { if (!o.gone) live = true; }); if (!live && BJ.reg[edKey(r.x, r.y)] === r) delete BJ.reg[edKey(r.x, r.y)]; }
    function bjDrop(r) { if (!r || BJ.reg[edKey(r.x, r.y)] !== r) return; r.gone = true; bjPrune(r); bjNear(r, bjPrune); }
    function bjShape(r) {
      var N = 128, pad = 10, M = N + 2 * pad, MM = M * M, R = new Uint8Array(MM), ok = new Uint8Array(MM), D = new Uint8Array(MM), t = new Uint8Array(MM), A = new Float32Array(MM), B = new Float32Array(MM), out = new Uint8Array(N * N), i, j, o;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var q = dx || dy ? BJ.reg[edKey(r.x + dx, r.y + dy)] : r; if (!q) continue;
        var ox = pad + dx * N, oy = pad + dy * N; for (j = Math.max(0, -oy); j < N && oy + j < M; j++) for (i = Math.max(0, -ox); i < N && ox + i < M; i++) { o = (oy + j) * M + ox + i; R[o] = q.braw[j * N + i]; ok[o] = 1; D[o] = R[o] & 1 ? 3 : 0; } }
      [[3, true], [3, false], [1, false]].forEach(function (m) { edMorph(D, t, ok, M, m[0], m[1], false, 0, M); edMorph(t, D, ok, M, m[0], m[1], true, 0, M); });
      for (o = 0; o < MM; o++) A[o] = D[o] ? 1 : 0;
      for (i = 0; i < 2; i++) { edSoft(A, B, ok, M, 1); edSoft(B, A, ok, M, M); }
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { o = (j + pad) * M + i + pad; out[j * N + i] = R[o] & 2 ? 0 : Math.round(A[o] * 255); }
      return out;
    }
    function bjTick(now) {
      if (!BJ.dirty.length && !BJ.ease.length) return; ctx.requestFrame();
      if (BJ.dirty.length && (ctx.shot ? ctx.tiles.busy() === 0 : now - BJ.last > 120 || now - BJ.first > 700)) { var t0 = performance.now();
        while (BJ.dirty.length) { var r = BJ.dirty.shift(); if (r.gone) continue; var to = bjShape(r), same = true, from = r.built; for (var i = 0; i < to.length && same; i++) if (to[i] !== (r.bTo || from)[i]) same = false;
          if (!same) { r.bTo = to; r.bFrom = from; r.bT = now; if (BJ.ease.indexOf(r) < 0) BJ.ease.push(r); }
          if (!ctx.shot && performance.now() - t0 > 2) break; }
        ED.stats.townMs = (ED.stats.townMs || 0) + performance.now() - t0; }
      if (!ctx.shot && now - BJ.t < 70) return; BJ.t = now;
      for (var k = BJ.ease.length - 1; k >= 0; k--) { var e = BJ.ease[k], f = ctx.shot || !e.live ? 1 : Math.min(1, (now - e.bT) / 700), g = f * f * (3 - 2 * f);
        if (f >= 1) { e.built = e.bTo; e.bTo = e.bFrom = null; BJ.ease.splice(k, 1); } else { var c = new Uint8Array(e.bTo.length); for (var n = 0; n < c.length; n++) c[n] = e.bFrom[n] + (e.bTo[n] - e.bFrom[n]) * g + 0.5; e.built = c; }
        if (e.live && denFades.indexOf(e) < 0) denWrite(e, false, 1); }
    }

    LV.forEach(function (L) {
      if (L.i === 0 && (ctx.query.get('fvnear') === '0' || ctx.query.get('fvcold') === '1')) return;   // test: the middle level alone (as while near tiles are still arriving)
      /* base: the ground surface itself, loaded before anything else (app/engine/tiles.js). onHide / onShow: a kept tile
         leaves and rejoins the stitching between neighbours (L.reg) exactly as a removed and a new one would */
      ctx.tiles.addLayer({ id: L.id, base: true, flightKeepOnly: L.i === 0, prefetch: L.i === 1 && !LOW ? { range: 150000, max: 48 } : L.i === 1 ? { range: 120000, max: 30 } : null, source: 'omt', zoom: L.z, usesMask: L.i === 0, groundZoom: L.i === 0 ? NEAR_GZ : L.z, range: L.range, maxTiles: L.max, center: L.i > 0 ? midway : undefined,
        worker: { script: WURL, fn: 'fv-terrain' }, params: { N: L.N, G: L.G, cav1: 3, cav2: 10, exact: L.exact || 0, demZ: L.i === 0 ? NEAR_GZ : 0, depthGrid: L.i > 0 ? 1 : 0, devMask: L.i === 0 ? 1 : 0 },
        onTile: function (tile, d) {
          var tex = new T.DataTexture(d.tex, d.N, d.N, T.RGBAFormat, T.UnsignedByteType);
          tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; if (VX && VX.freeTex) VX.freeTex(tex);
          var g = new T.BufferGeometry(), pa = new T.BufferAttribute(d.position, 3); pa.usage = T.DynamicDrawUsage;
          g.setAttribute('position', pa); g.setIndex(new T.BufferAttribute(d.index, 1));
          var G = d.G, orig = new Float32Array(G * G); for (var i = 0; i < G * G; i++) orig[i] = d.position[i * 3 + 1];
          g.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 0), tile.size * 0.75 + 3000);
          var mesh = new T.Mesh(g, terrMat(L, tex, tile.size / 2, d.N, d, tinfo(tile))); mesh.name = L.id; mesh.renderOrder = -30;   // with the Guide's own terrain: before its ground (-20), which writes no depth mesh.frustumCulled = true;
          if (mesh.material.defines.CUTE) mesh.add(cutMesh(L, d, mesh.material, g.boundingSphere));
          var e = { key: tile.key, z: tile.z, x: tile.x, y: tile.y, info: tile, q: tinfo(tile), G: G, orig: orig, cur: new Float32Array(orig), pos: d.position, attr: pa, border: d.border, mesh: mesh, tex: tex };
          L.reg[tile.key] = e; markAround(L, e); L.changed = true; mesh.userData.fvE = e; e.fadeEnd = ctx.shot ? 0 : performance.now() + 470; FV._fading = true;
          if (L.i === 0) edAdd(tile, d, mesh);
          if (L.i === 0) { var S_ = FV.stats; S_.gapMax = Math.max(S_.gapMax || 0, d.gapMax || 0); S_.overMax = Math.max(S_.overMax || 0, d.overMax || 0); S_.nG = (S_.nG || 0) + (d.nG || 0); S_.nG25 = (S_.nG25 || 0) + (d.nG25 || 0); S_.nG1 = (S_.nG1 || 0) + (d.nG1 || 0); }
          return mesh;
        },
        onHide: function (tile, obj) { var e = L.reg[tile.key]; if (e && e.mesh === obj) { delete L.reg[tile.key]; markAround(L, e); L.changed = true; } },
        onShow: function (tile, obj) { var e = obj.userData.fvE; if (e) { L.reg[tile.key] = e; markAround(L, e); L.changed = true; e.fadeEnd = performance.now() + 470; FV._fading = true; obj.material.uniforms.uBorn.value = performance.now() / 1000; } },
        onRemove: function (tile, obj) {
          var e = L.reg[tile.key]; if (e && e.mesh === obj) { delete L.reg[tile.key]; markAround(L, e); L.changed = true; }
          if (L.i === 0) edDrop(tile, obj);
          obj.children.forEach(function (c) { c.geometry.dispose(); c.material.dispose(); });   // a ground cut's floor and walls
          obj.geometry.dispose(); obj.material.uniforms.uNrm.value.dispose(); if (obj.material.uniforms.uDevT.value) obj.material.uniforms.uDevT.value.dispose(); if (obj.material.uniforms.uWtr.value) obj.material.uniforms.uWtr.value.dispose(); if (obj.material.uniforms.uHpx) obj.material.uniforms.uHpx.value.dispose(); obj.material.dispose();
        } });
    });
    function markAround(L, e) {
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var k = L.z + '/' + (e.x + dx) + '/' + (e.y + dy); if (L.reg[k]) L.dirty[k] = 1; }
      markFinerIn(L, e);
    }
    function markFinerIn(L, e) { if (L.i === 0) return; var F = LV[L.i - 1], sh = F.z - L.z;
      for (var k in F.reg) { var f = F.reg[k]; if ((f.x >> sh) === e.x && (f.y >> sh) === e.y) F.dirty[k] = 1; } }

    /* the displayed height of a level at a world point (world Y), or null where that level has no tile */
    function levelHeight(L, wx, wz) {
      var t = geo.tileAt(L.z, wx, wz), e = L.reg[L.z + '/' + t.x + '/' + t.y]; if (!e) return null;
      var s = e.info.size, G = e.G, cell = s / (G - 1), lx = (wx - e.info.wx) / e.q.kx + s / 2, lz = (wz - e.info.wz) / e.q.kz + s / 2;
      var fx = clamp(lx / cell, 0, G - 1.0001), fz = clamp(lz / cell, 0, G - 1.0001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, H = e.cur;
      var a = H[j * G + i], b = H[j * G + i + 1], c = H[(j + 1) * G + i], d = H[(j + 1) * G + i + 1], h;
      // the triangles are (a, c, b) and (b, c, d): split on the b-c diagonal
      if (u + v <= 1) h = a + (b - a) * u + (c - a) * v; else h = d + (c - d) * (1 - u) + (b - d) * (1 - v);
      return h * e.q.ky;
    }
    /* the height of the land as it is drawn at a world point (the finest level that has a tile there), or null before any has
       arrived: core-guide.js keeps the eye above it */
    FV.surface = function (x, z) { for (var i = 0; i < LV.length; i++) { var h = LV[i].reg ? levelHeight(LV[i], x, z) : null; if (h !== null) { var c = ctx.ground.cuts ? ctx.ground.cutAt(x, z) : null; return c === null ? h : Math.min(h, c); } } return null; };
    /* bend a tile's edges onto the next coarser level where its neighbour at its own level is missing (no crack, no step) */
    function settle(L, e) {
      var G = e.G, band = (G - 1) / 4, C = LV[L.i + 1], P = e.pos, info = e.info, s = info.size, cell = s / (G - 1), q = e.q, sink = L.sink;
      function has(dx, dy) { return !!L.reg[L.z + '/' + (e.x + dx) + '/' + (e.y + dy)]; }
      var W_ = !has(-1, 0), E_ = !has(1, 0), N_ = !has(0, -1), S_ = !has(0, 1), NW = !has(-1, -1), NE = !has(1, -1), SW = !has(-1, 1), SE = !has(1, 1);
      for (var j = 0; j < G; j++) for (var i = 0; i < G; i++) {
        var w = 0, di = i, ei = G - 1 - i, dj = j, ej = G - 1 - j;
        if (C) {
          if (W_) w = Math.max(w, 1 - di / band); if (E_) w = Math.max(w, 1 - ei / band); if (N_) w = Math.max(w, 1 - dj / band); if (S_) w = Math.max(w, 1 - ej / band);
          if (NW) w = Math.max(w, 1 - Math.max(di, dj) / band); if (NE) w = Math.max(w, 1 - Math.max(ei, dj) / band);
          if (SW) w = Math.max(w, 1 - Math.max(di, ej) / band); if (SE) w = Math.max(w, 1 - Math.max(ei, ej) / band);
        }
        var n = j * G + i, h = e.orig[n];
        if (w > 0) { w = w * w * (3 - 2 * w); var ch = levelHeight(C, info.wx + (-s / 2 + i * cell) * q.kx, info.wz + (-s / 2 + j * cell) * q.kz); if (ch === null) w = 0; else h = h + (ch / q.ky - h) * w; }
        e.cur[n] = h; P[n * 3 + 1] = h - sink * (1 - w);
      }
      var nb = e.border.length, depth = Math.max(4, cell * 0.25);
      for (var b = 0; b < nb; b++) P[(G * G + b) * 3 + 1] = P[e.border[b] * 3 + 1] - depth;
      e.attr.needsUpdate = true;
    }
    function coverage(L) {   // L is the coarse level; marks the finer level's tiles
      var F = LV[L.i - 1], V = ctx.view, c = geo.tileAt(F.z, V.target.x, V.target.z), ox = c.x - COV / 2, oy = c.y - COV / 2, d = L.covData; d.fill(0);
      var nowC = performance.now();
      for (var k in F.reg) { var e = F.reg[k], i = e.x - ox, j = e.y - oy; if (e.fadeEnd > nowC) continue;   // still dissolving in: the coarser level stays under it
        if (i >= 0 && j >= 0 && i < COV && j < COV) d[(j * COV + i) * 4] = 255; }
      // columns: even in x (exact in both frames); rows: the edges where the finer level's meshes meet, in world z
      var b0 = tileBox(F.z, ox, oy), b1 = tileBox(F.z, ox + 1, oy), Z = L.uCovZ.value;
      for (var r = 0; r <= COV; r++) { var up = r > 0 ? tileBox(F.z, ox, oy + r - 1).z1 : null, dn = r < COV ? tileBox(F.z, ox, oy + r).z0 : null; Z[r] = up === null ? dn : dn === null ? up : (up + dn) / 2; }
      L.covTex.needsUpdate = true; L.uCovO.value.set(b0.x0, 0, 1 / (b1.x0 - b0.x0), COV); L.covKey = ox + '/' + oy;
    }

    /* ---------- the regional sun shadow: zoom-9 elevation (about 250 m) around the view, swept along the sun ---------- */
    var SH = { n: LOW ? 512 : 768, cell: 200, ox: 0, oz: 0, set: false, dirty: false, tiles: {}, last: 0 };
    SH.data = new Uint8Array(SH.n * SH.n); SH.E = new Float32Array(SH.n * SH.n); SH.S = new Float32Array(SH.n);
    SH.tex = new T.DataTexture(SH.data, SH.n, SH.n, T.RedFormat, T.UnsignedByteType); SH.tex.magFilter = SH.tex.minFilter = T.LinearFilter; SH.tex.generateMipmaps = false; SH.tex.needsUpdate = true;
    U.uShd.value = SH.tex; FV.shadow = { texture: SH.tex, origin: U.uShdO };   // other modules may darken by it too (uv = (world.xz - origin.xy) * origin.z)
    ctx.tiles.addLayer({ id: 'fv-shadow', source: 'dem', zoom: 9, demSize: LOW ? 129 : 257, range: function () { return 90000; }, maxTiles: LOW ? 9 : 14, center: midway,
      worker: { script: WURL, fn: 'fv-shadow' },
      onTile: function (tile, d) { var g = new T.Group(); g.userData.sh = SH.tiles[tile.key] = { info: tile, elev: d.elev, n: d.n }; SH.dirty = true; return g; },
      onHide: function (tile) { delete SH.tiles[tile.key]; SH.dirty = true; },
      onShow: function (tile, obj) { if (obj.userData.sh) { SH.tiles[tile.key] = obj.userData.sh; SH.dirty = true; } },
      onRemove: function (tile) { delete SH.tiles[tile.key]; SH.dirty = true; } });
    function shadowCentre(V) { var span = SH.n * SH.cell, cx = Math.round((V.target.x - span / 2) / 10000) * 10000, cz = Math.round((V.target.z - span / 2) / 10000) * 10000;
      if (SH.set && Math.abs(cx - SH.ox) < span / 5 && Math.abs(cz - SH.oz) < span / 5) return; SH.ox = cx; SH.oz = cz; SH.set = true; SH.dirty = true; }
    /* built in small steps over several frames (about 1.5 ms of each; app/PERFORMANCE.md), from a copy of the tile list and the
       centre at its start; a picture builds it at once */
    function* shadowSteps() {
      var n = SH.n, c = SH.cell, E = SH.E, k, t, i, j, ox = SH.ox, oz = SH.oz, list = []; E.fill(-1e6); SH.dirty = false;
      for (k in SH.tiles) list.push(SH.tiles[k]);
      for (var li = 0; li < list.length; li++) { t = list[li]; yield; var inf = t.info, q = tinfo(inf), hs = inf.size / 2, x0 = inf.wx - hs * q.kx, x1 = inf.wx + hs * q.kx, z0 = inf.wz - hs * q.kz, z1 = inf.wz + hs * q.kz, m = t.n;
        var i0 = Math.max(0, Math.ceil((x0 - ox) / c - 0.5)), i1 = Math.min(n - 1, Math.floor((x1 - ox) / c - 0.5)), j0 = Math.max(0, Math.ceil((z0 - oz) / c - 0.5)), j1 = Math.min(n - 1, Math.floor((z1 - oz) / c - 0.5));
        for (j = j0; j <= j1; j++) { var fz = ((oz + (j + 0.5) * c) - z0) / (z1 - z0) * (m - 1), jz = Math.min(m - 2, fz | 0), tz = fz - jz;
          for (i = i0; i <= i1; i++) { var fx = ((ox + (i + 0.5) * c) - x0) / (x1 - x0) * (m - 1), ix = Math.min(m - 2, fx | 0), tx = fx - ix, o = jz * m + ix, a = t.elev;
            E[j * n + i] = (a[o] * (1 - tx) + a[o + 1] * tx) * (1 - tz) + (a[o + m] * (1 - tx) + a[o + m + 1] * tx) * tz; } } }
      // sweep down the sun: towards the sun is (sx, sz) on the ground; each step moves one cell along the main axis
      var sd = U.uSun.value, hl = Math.hypot(sd.x, sd.z) || 1, sx = sd.x / hl, sz = sd.z / hl, tanE = sd.y / hl, D = SH.D2 || (SH.D2 = new Uint8Array(n * n)), soft = 45;
      var xm = Math.abs(sx) >= Math.abs(sz), r = xm ? Math.abs(sz / sx) : Math.abs(sx / sz), drop = c * Math.sqrt(1 + r * r) * tanE;
      var ua = xm ? (sx < 0 ? -1 : 1) : (sz < 0 ? -1 : 1), ub = xm ? (sz < 0 ? -1 : 1) : (sx < 0 ? -1 : 1);   // upwind steps on the main and the cross axis
      if (!SH.P) { SH.P = new Float32Array(n); SH.Cn = new Float32Array(n); SH.F = new Float32Array(n * n); SH.G2 = new Float32Array(n * n); }   // kept: no garbage per build
      var P = SH.P, Cn = SH.Cn; P.fill(0); Cn.fill(0);
      function at(a, b) { return xm ? E[b * n + a] : E[a * n + b]; }
      for (var s = 0; s < n; s++) {
        var a = ua < 0 ? s : n - 1 - s;   // walk away from the sun
        for (var b = 0; b < n; b++) {
          var h = at(a, b), sh = -1e6;
          if (s > 0) { var bb = b + ub * r, b0 = Math.floor(bb), f = bb - b0; if (b0 >= 0 && b0 + 1 < n) { var pa = a + ua, hp = at(pa, b0) * (1 - f) + at(pa, b0 + 1) * f, sp = P[b0] * (1 - f) + P[b0 + 1] * f; sh = Math.max(hp, sp) - drop; } }
          Cn[b] = sh; var v = h < -1e5 ? 0 : Math.max(0, Math.min(1, (sh - h - 10) / soft));   // a rise must stand 10 m over the ground to shade it: no streaks from the elevation's small bumps D[xm ? b * n + a : a * n + b] = Math.round(v * 255);
        }
        var tmp = P; P = Cn; Cn = tmp; if ((s & 15) === 15) yield;
      }
      // soften: two box passes (about 600 m), so the 200 m cells never show as steps
      var F = SH.F, G2 = SH.G2, it, x, y, k, acc;
      for (i = 0; i < n * n; i++) F[i] = D[i];
      for (it = 0; it < 2; it++) { for (y = 0; y < n; y++) { if ((y & 31) === 31) yield; for (x = 0; x < n; x++) { acc = 0; for (k = -1; k <= 1; k++) acc += F[y * n + Math.min(n - 1, Math.max(0, x + k))]; G2[y * n + x] = acc / 3; } }
        for (y = 0; y < n; y++) { if ((y & 31) === 31) yield; for (x = 0; x < n; x++) { acc = 0; for (k = -1; k <= 1; k++) acc += G2[Math.min(n - 1, Math.max(0, y + k)) * n + x]; F[y * n + x] = acc / 3; } } }
      D = SH.data; for (i = 0; i < n * n; i++) D[i] = Math.round(F[i]);
      SH.tex.needsUpdate = true; U.uShdO.value.set(ox, oz, 1 / (n * c), 0);
    }
    function shadowBuild() { var g = shadowSteps(); while (!g.next().done); }

    /* ---------- the light carpet: z12 tiles merged into buckets (one points draw and one ribbon draw per zoom-10 block) ---------- */
    var PT_VS = ['#include <fog_pars_vertex>', 'uniform float uCars;' /* site controls: moving cars on or off */, 'uniform float uTime;uniform float uViewH;uniform float uDPR;uniform float uMinPx;uniform float uGain;uniform float uFloor;uniform float uMppRef;uniform vec4 uBox;uniform float uBoxCut;uniform float uFarBox;uniform vec2 uFade;uniform vec2 uNearK;',
      GL_WIDE, 'attribute vec3 color;attribute float aSize;attribute vec4 aT;attribute vec4 aM;attribute float aB;uniform float uNow;varying vec3 vC;varying float vK;',
      'void main(){vec3 p=position;float k=1.;float ty=aT.x;vec3 col=color;',
      ' if(ty>.5&&ty<1.5){float ph=fract(uTime/aT.z+aT.y);k=aT.w+(1.-aT.w)*smoothstep(0.,.03,ph)*(1.-smoothstep(.07,.16,ph));}',
      ' else if(ty>1.5&&ty<2.5){float ph=fract(uTime/aT.z-aT.y*.5);k=exp(-ph*28.)*1.5;}',
      ' else if(ty>2.5&&ty<3.5){float s=mod(uTime*aM.z+aT.y*aM.w,aM.w);p.xz+=aM.xy*s;k=uCars*smoothstep(0.,30.,s)*smoothstep(aM.w,aM.w-30.,s);',
      // a car shows its headlights to a camera ahead of it and its tail lights to one behind it
      '  vec3 wp=(modelMatrix*vec4(p,1.)).xyz;float hd=dot(normalize(aM.xy),normalize(cameraPosition.xz-wp.xz+1e-3));col=mix(vec3(1.,.07,.04)*1.2,vec3(1.,.97,.92)*1.1,smoothstep(-.15,.15,hd));}',
      ' vec4 wpos=modelMatrix*vec4(p,1.);if(uFarBox>0.&&uBoxCut>.5&&wpos.x>uBox.x&&wpos.x<uBox.z&&-wpos.z>uBox.y&&-wpos.z<uBox.w)wpos.y+=45.;vec4 mvPosition=viewMatrix*wpos;gl_Position=projectionMatrix*mvPosition;',
      ' float px=aSize*projectionMatrix[1][1]*uViewH*.5/max(1.,-mvPosition.z);float ps=max(px,uMinPx*uDPR);gl_PointSize=ps;float r=px/ps;',
      ' float cd=length(wpos.xyz-cameraPosition);float fd=(uFade.y>0.?smoothstep(uFade.x,uFade.y,cd):1.)*smoothstep(uNearK.x*.6,uNearK.y*.6,cd);',   // the real lamps and windows take over near the camera
      ' float far=aSize<3.3&&ty<.5?mix(1.,.38,smoothstep(9000.,30000.,cd)):1.;',   // house and small lamps thin out from height: arterials and freeways carry the far carpet
      // a light at its minimum size in pixels: as metres per screen pixel grow past uMppRef (the laptop's opening view), more lamps share a
      // pixel, so each is drawn dimmer by the area ratio: the light per screen pixel stays as it is at the laptop view (no white burn when
      // the eye is higher or the window narrower)
      ' float mpp=max(1.,-mvPosition.z)/(projectionMatrix[1][1]*uViewH*.5)*uDPR;float dens=min(1.,pow(uMppRef/mpp,2.));',
      ' vec2 mp=vec2(wpos.x,-wpos.z);if(uBoxCut>.5&&mp.x>uBox.x&&mp.x<uBox.z&&mp.y>uBox.y&&mp.y<uBox.w)k*=uFarBox;',   // inside the Guide's box only from far off
      ' float fin=clamp((uNow-aB)/0.9,0.,1.);',   // a landing light tile fades in (0.9 s: slow enough to read as lights coming on, never as a block)
      ' vK=uGain*k*fd*far*max(r*r,uFloor*dens)*lsWide(vec2(wpos.x,-wpos.z))*fin*fin*(3.-2.*fin);vC=col;if(vK<.002)gl_PointSize=0.;',
      '#include <fog_vertex>', '}'].join('\n');
    var PT_FS = ['#include <fog_pars_fragment>', 'varying vec3 vC;varying float vK;', GL_FOG, GL_TM,
      'void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q)*4.;if(d>1.)discard;float a=exp(-d*3.2)*(1.-d);vec3 c=lsTM(vC*vK*a);',
      '#ifdef USE_FOG', ' c*=1.-lsFog(fogDepth)*.3;', '#endif', ' gl_FragColor=vec4(c,1.);}'].join('\n');
    var RB_VS = ['#include <fog_pars_vertex>', 'uniform float uViewH;uniform float uDPR;uniform float uRibPx;uniform vec4 uBox;uniform float uBoxCut;uniform float uFarBox;uniform vec2 uFade;uniform vec2 uNearK;uniform float uNow;attribute vec2 aN;attribute vec4 aS;attribute vec3 aC;attribute float aB;',
      'varying vec3 vC;varying float vV;varying float vI;varying float vU;varying vec2 vP;varying float vF;varying float vD;',
      'void main(){vec3 c=position;vec3 off=vec3(aN.x,0.,aN.y)*aS.y;',
      ' vec4 ca=projectionMatrix*modelViewMatrix*vec4(c,1.);vec4 cb=projectionMatrix*modelViewMatrix*vec4(c+off,1.);float f=1.;',
      ' if(ca.w>1.&&cb.w>1.){float asp=projectionMatrix[1][1]/projectionMatrix[0][0];vec2 d=(cb.xy/cb.w-ca.xy/ca.w)*.5*vec2(uViewH*asp,uViewH);f=clamp(uRibPx*uDPR*.5/max(length(d),1e-4),1.,40.);}',
      ' vec3 lp=c+off*aS.x*f;vec4 wp=modelMatrix*vec4(lp,1.);if(uFarBox>0.&&uBoxCut>.5&&wp.x>uBox.x&&wp.x<uBox.z&&-wp.z>uBox.y&&-wp.z<uBox.w)wp.y+=45.;vP=vec2(wp.x,-wp.z);vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;',
      ' float cd=length(wp.xyz-cameraPosition);vD=cd;vF=(uFade.y>0.?smoothstep(uFade.x,uFade.y,cd):1.)*smoothstep(uNearK.x,uNearK.y,cd);',
      ' float fin=clamp((uNow-aB)/.9,0.,1.);vF*=fin*fin*(3.-2.*fin);',
      ' vC=aC;vV=aS.x;vI=aS.z/f;vU=aS.w;', '#include <fog_vertex>', '}'].join('\n');
    var RB_FS = ['#include <fog_pars_fragment>', 'uniform float uRibGain;uniform float uFarBox;uniform float uBoxBand;uniform vec4 uBox;uniform float uBoxCut;uniform float uBoxGlow;varying vec3 vC;varying float vV;varying float vI;varying float vU;varying vec2 vP;varying float vF;varying float vD;', GL_FOG, GL_TM, GL_WIDE,
      'void main(){float v2=vV*vV;float g=exp(-v2*3.2)*(1.-v2);',
      ' float fu=fwidth(vU);float pool=exp(-pow((fract(vU/46.)-.5)*46./6.,2.));float m=mix(.62+.9*pool,1.,smoothstep(4.,14.,fu));',
      // the Guide's box: from about 8 km of eye distance out the glow runs on across it along the same streets (only the glow: no
      // points, no ground), so the grid does not stop at the box edge; nearer than about 6 km the Guide's own road lights take over
      ' float gk=smoothstep(6000.,8500.,vD)*uBoxGlow;',
      ' float dOut=max(max(uBox.x-vP.x,vP.x-uBox.z),max(uBox.y-vP.y,vP.y-uBox.w));float inB=1.;if(uBoxCut>.5&&dOut<0.){inB=max(uFarBox,gk);if(inB<=0.)discard;}',
      ' vec3 c=vC*abs(vI)*g*m*uRibGain*lsWide(vP)*vF*inB*mix(mix(.4,1.,smoothstep(0.,uBoxBand,dOut)),1.,max(uFarBox,gk));c=lsTM(c);',   // dimmer toward the Guide's box close in, whose own streets are fainter from above
      '#ifdef USE_FOG', ' c*=1.-lsFog(fogDepth)*.55;', '#endif', ' gl_FragColor=vec4(c,1.);}'].join('\n');
    var ptMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true,
      uniforms: fogU({ uCars: (window.VDMSite && VDMSite.cars) || { value: 1 } /* site controls */, uNow: U.uNow, uTime: U.uTime, uViewH: U.uViewH, uDPR: U.uDPR, uMinPx: U.uMinPx, uGain: U.uGain, uFloor: U.uFloor, uMppRef: U.uMppRef, uBox: U.uBox, uBoxCut: U.uBoxCut, uFarBox: U.uFarBox, uFade: U.uFade, uNearK: U.uNearK, uWD: U.uWD, uBx: U.uBx }),
      vertexShader: PT_VS, fragmentShader: PT_FS });
    var rbMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true, extensions: { derivatives: true },
      uniforms: fogU({ uNow: U.uNow, uViewH: U.uViewH, uDPR: U.uDPR, uRibPx: U.uRibPx, uRibGain: U.uRibGain, uFade: U.uFade, uNearK: U.uNearK, uBox: U.uBox, uFarBox: U.uFarBox, uBoxBand: U.uBoxBand, uBoxCut: U.uBoxCut, uBoxGlow: U.uBoxGlow, uWD: U.uWD, uBx: U.uBx }),
      vertexShader: RB_VS, fragmentShader: RB_FS });
    var BZ = 10, buckets = {}, lightRoot = new T.Group(); lightRoot.name = 'farview-lights'; ctx.scene.add(lightRoot);
    function bucketOf(t) { var sh = DZ - BZ, k = (t.x >> sh) + '/' + (t.y >> sh), b = buckets[k];
      if (!b) { var g = geo.tile(BZ, t.x >> sh, t.y >> sh); b = buckets[k] = { key: k, wx: g.wx, wz: g.wz, tiles: {}, dirty: true, pts: null, rib: null, group: new T.Group() };
        b.group.position.set(g.wx, 0, g.wz); lightRoot.add(b.group); b.group.updateMatrixWorld(true); }
      return b; }
    // &fvcold=1: the first frames before any detailed mask arrives (no lights layer, no near level)
    if (ctx.query.get('fvcold') !== '1') ctx.tiles.addLayer({ id: 'fv-lights', source: 'omt', zoom: DZ, groundZoom: 11, center: midway,   // no masks: development sites still have their streets lit; only the Guide's box is left out (tile.guide)
      maxTiles: LOW ? 100 : 110,   // the light level and phones too: the opening view needs the whole valley lit (QA 2026-12-21: at 40 tiles and 26 km east Henderson and Boulder City were cut off)
      range: function (v) { return Math.min(40000, 12000 + v.dist * 0.9); },
      minRange: function (v) { return Math.max(0, 6500 - v.dist) * 0.8; },
      worker: { script: WURL, fn: 'fv-lights' }, params: { cars: LOW ? 0.5 : 1 },
      onTile: function (tile, d) {
        var b = bucketOf(tile), q = tinfo(tile), ox = tile.wx - b.wx, oz = tile.wz - b.wz;
        function place(a) { if (!a) return null; for (var i = 0; i < a.length; i += 3) { a[i] = ox + a[i] * q.kx; a[i + 1] *= q.ky; a[i + 2] = oz + a[i + 2] * q.kz; } return a; }
        var rec = { built: d.built, braw: d.braw, x: tile.x, y: tile.y, box: tileBox(tile.z, tile.x, tile.y), den: d.den, n: d.n, pos: place(d.pos), col: d.col, size: d.size, aT: d.aT, aM: d.aM, rpos: place(d.rpos), rn: d.rn, rs: d.rs, rc: d.rc, ri: d.ri };
        rec.live = true; rec.born = ctx.shot ? -100 : performance.now() / 1000; ptFadeUntil = performance.now() + 970; FV._fading = !ctx.shot;
        b.tiles[tile.key] = rec; b.dirty = true; den.tiles[tile.key] = rec; denBlit(tile.key, true); bjAdd(rec);
        var h = new T.Group(); h.userData.fv = { b: b, key: tile.key, rec: rec }; return h;   // a handle: the draws live in the bucket
      },
      /* a kept tile leaves its bucket and the density map while hidden, and comes back with the same record */
      onHide: function (tile, obj) { var f = obj.userData.fv; if (!f) return; var b = f.b, r = b.tiles[f.key]; delete b.tiles[f.key]; b.dirty = true; if (f.rec) f.rec.live = false;
        if (r && den.tiles[f.key] === r) { delete den.tiles[f.key]; denClear(r); } },
      onShow: function (tile, obj) { var f = obj.userData.fv; if (!f || !f.rec) return; f.b = bucketOf(tile);   // the bucket may have emptied and gone while the tile was hidden
        f.rec.live = true; f.rec.born = performance.now() / 1000; ptFadeUntil = performance.now() + 970; FV._fading = !ctx.shot;
        f.b.tiles[f.key] = f.rec; f.b.dirty = true; den.tiles[f.key] = f.rec; denBlit(f.key, true); },
      onRemove: function (tile, obj) { var f = obj.userData.fv; if (!f) return; var b = f.b, r = b.tiles[f.key]; delete b.tiles[f.key]; b.dirty = true; if (f.rec) { f.rec.live = false; bjDrop(f.rec); }
        if (r && den.tiles[f.key] === r) { delete den.tiles[f.key]; denClear(r); } } });
    function rebuild(b) {
      var np = 0, nr = 0, ni = 0, k, r;
      for (k in b.tiles) { r = b.tiles[k]; if (r.pos) np += r.pos.length / 3; if (r.ri) { nr += r.rpos.length / 3; ni += r.ri.length; } }
      if (b.pts) { b.group.remove(b.pts); b.pts.geometry.dispose(); b.pts = null; }
      if (b.rib) { b.group.remove(b.rib); b.rib.geometry.dispose(); b.rib = null; }
      if (np) {
        var P = new Float32Array(np * 3), C = new Float32Array(np * 3), S = new Float32Array(np), A = new Float32Array(np * 4), M = new Float32Array(np * 4), BN = new Float32Array(np), o = 0;
        for (k in b.tiles) { r = b.tiles[k]; if (!r.pos) continue; var n = r.pos.length / 3; P.set(r.pos, o * 3); C.set(r.col, o * 3); S.set(r.size, o); A.set(r.aT, o * 4); M.set(r.aM, o * 4); BN.fill(r.born == null ? -100 : r.born, o, o + n); o += n; }
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aSize', new T.BufferAttribute(S, 1));
        g.setAttribute('aT', new T.BufferAttribute(A, 4)); g.setAttribute('aM', new T.BufferAttribute(M, 4)); g.setAttribute('aB', new T.BufferAttribute(BN, 1)); g.computeBoundingSphere(); if (VX && VX.freeGeo) VX.freeGeo(g);
        b.pts = new T.Points(g, ptMat); b.pts.renderOrder = 5; b.pts.frustumCulled = false; b.pts.name = 'farview-points'; b.group.add(b.pts);
      }
      if (ni) {
        var RP = new Float32Array(nr * 3), RN = new Float32Array(nr * 2), RS = new Float32Array(nr * 4), RC = new Float32Array(nr * 3), RI = new Uint32Array(ni), RB = new Float32Array(nr), v = 0, ii = 0;
        for (k in b.tiles) { r = b.tiles[k]; if (!r.ri) continue; var nv = r.rpos.length / 3; RP.set(r.rpos, v * 3); RN.set(r.rn, v * 2); RS.set(r.rs, v * 4); RC.set(r.rc, v * 3); RB.fill(r.born == null ? -100 : r.born, v, v + nv);
          for (var q = 0; q < r.ri.length; q++) RI[ii + q] = r.ri[q] + v; ii += r.ri.length; v += nv; }
        var g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.BufferAttribute(RP, 3)); g2.setAttribute('aN', new T.BufferAttribute(RN, 2)); g2.setAttribute('aS', new T.BufferAttribute(RS, 4));
        g2.setAttribute('aC', new T.BufferAttribute(RC, 3)); g2.setAttribute('aB', new T.BufferAttribute(RB, 1)); g2.setIndex(new T.BufferAttribute(RI, 1)); if (VX && VX.freeGeo) VX.freeGeo(g2);
        b.rib = new T.Mesh(g2, rbMat); b.rib.renderOrder = 4; b.rib.frustumCulled = false; b.rib.name = 'farview-roadglow'; b.group.add(b.rib);
      }
      b.dirty = false; b.np = np; b.nr = nr;
      if (!np && !ni && !Object.keys(b.tiles).length) { lightRoot.remove(b.group); delete buckets[b.key]; }
    }
    (function dbgHide() { var h = ctx.query.get('fvhide'); if (!h) return; h.split(',').forEach(function (n) { ctx.scene.traverse(function (o) { if (o.name === n) { o.visible = false; console.error('fvhide ' + n); } }); }); })();   // debugging: &fvhide=name,name
    var ptFadeUntil = 0, lastFade = 0, lastRebuild = 0, myHold = ctx.hold(), calm = 0, lastVK = '';   // picture mode: hold until the far view's own tiles are all on screen

    /* ---------- every frame ---------- */
    this._frame = function () {
      var V = ctx.view, now = performance.now(), PF = VX && VX.PF, p0 = now;   // PF: the timing aid (core-guide.js, &perf=1)
      if (ctx.camera) U.uProj.value.copy(ctx.camera.projectionMatrix); U.uNow.value = performance.now() / 1000; if (!ctx.shot && FV._fading) ctx.requestFrame();
      if (FV._fading && !ctx.shot) {   // a dissolve has ended: the coarser level under it may now be cut away (coverage)
        var still = denFades.length > 0;
        for (var fl = 0; fl < LV.length; fl++) { var LL = LV[fl]; for (var rk in LL.reg) { var re = LL.reg[rk]; if (re.fadeEnd) { if (re.fadeEnd > now) still = true; else { re.fadeEnd = 0; LL.changed = true; } } } }
        if (!still && !(ptFadeUntil > now)) FV._fading = false; }
      U.uViewH.value = ctx.renderer ? ctx.renderer.getContext().drawingBufferHeight : 900;
      if (BASE && VX) {   // the Guide's own values, every frame
        var K = VX.sky; if (K && K.zenith) { U.uZen.value.set(K.zenith.r, K.zenith.g, K.zenith.b); U.uHor.value.set(K.horizon.r, K.horizon.g, K.horizon.b); U.uWarm.value.set(K.warm.r, K.warm.g, K.warm.b); }
        if (VX.ground && VX.ground.amb) U.uAmb.value.copy(VX.ground.amb);
        if (VX.sunDir) U.uSun.value.copy(VX.sunDir); var sc = ctx.DUSK.sunColor; if (sc) U.uSunC.value.set(sc[0], sc[1], sc[2]);
        var rd = VX.rig && VX.rig.dist != null ? VX.rig.dist : V.dist;
        U.uWD.value = (VX.wide || 0) * (1 - sstep(6000, 9000, rd)); U.uFarBox.value = sstep(30000, 45000, rd); U.uHK.value = Math.max(1, rd / (VX.HAZE_D0 || 9000));
      }
      if (ctx.fog) acesTM(ctx.fog.color, U.uFogC.value);
      // the levels: settle coarse first (a finer tile bends onto it), then the coverage the coarser level cuts away
      for (var li = LV.length - 1; li >= 0; li--) { var L = LV[li], ks = Object.keys(L.dirty); L.dirty = {};
        for (var q = 0; q < ks.length; q++) { var e = L.reg[ks[q]]; if (e) { settle(L, e); markFinerIn(L, e); } } if (ks.length) ctx.requestFrame(); }
      for (var lj = 1; lj < LV.length; lj++) { var Lc = LV[lj], F = LV[lj - 1], c = geo.tileAt(F.z, V.target.x, V.target.z);
        if (F.changed || Lc.covKey !== (c.x - COV / 2) + '/' + (c.y - COV / 2)) coverage(Lc); }
      LV.forEach(function (L2) { L2.changed = false; });
      edTick(now); bjTick(now);
      if (PF) p0 = PF.lap('~fv.levels', p0);
      // the light buckets and the density texture (rebuilt at most every 250 ms while flying; at once for a picture)
      U.uTgt.value.set(V.target.x, V.target.z); denCentre(V); shadowCentre(V);
      /* the regional shadow is a 30 to 50 ms job on a slow processor: it is done in steps of about 1.5 ms a frame, so a flight
         does not stutter (2026-12-21, app/PERFORMANCE.md; &cuts=0 and pictures: at once, as before) */
      if (SH.job) { var sj = performance.now(); while (performance.now() - sj < 1.5) { if (SH.job.next().done) { SH.job = null; break; } } ctx.requestFrame(); }
      else if (SH.dirty && (ctx.shot || now - SH.last > 600)) { SH.last = now; if (ctx.shot || !CUTS) shadowBuild(); else SH.job = shadowSteps(); ctx.requestFrame(); }
      if (PF) p0 = PF.lap('~fv.shadowtex', p0);
      if (denFades.length && now - lastFade > 70) { lastFade = now; denFadeTick(now); denTex.needsUpdate = true; bltTex.needsUpdate = true; dlTex.needsUpdate = true; ctx.requestFrame(); }
      if (ctx.shot || now - lastRebuild > 250) { var any = false;
        for (var k in buckets) if (buckets[k].dirty) { rebuild(buckets[k]); any = true; }
        if (den.dirty) { denTex.needsUpdate = true; bltTex.needsUpdate = true; dlTex.needsUpdate = true; den.dirty = false; any = true; }
        if (any) { lastRebuild = now; ctx.requestFrame(); } }
      if (PF) p0 = PF.lap('~fv.buckets', p0);
      var st = FV.stats; st.near = Object.keys(LV[0].reg).length; st.mid = Object.keys(LV[1].reg).length; st.far = Object.keys(LV[2].reg).length;
      st.buckets = 0; st.points = 0; for (var b in buckets) { st.buckets++; st.points += buckets[b].np || 0; }
      var vk = Math.round(V.target.x) + '/' + Math.round(V.target.z) + '/' + Math.round(V.dist);   // a picture's camera may be set late (the Guide's #shot views): wait for it to stand still
      if (myHold) { calm = (ctx.tiles.busy() === 0 && st.mid > 0 && st.far > 0 && !den.dirty && !SH.dirty && !ED.n && !ED.job && !BJ.dirty.length && vk === lastVK) ? calm + 1 : 0; lastVK = vk; if (calm > 3) { var r0 = myHold; myHold = null; setTimeout(r0, 60); if (ctx.query.get('fvlog')) { var ls = ctx.tiles.stats(); console.error('FVLOG ' + JSON.stringify({ hMid: levelHeight(LV[1], V.target.x, V.target.z), hFar: levelHeight(LV[2], V.target.x, V.target.z), hNear: LV[0].reg ? levelHeight(LV[0], V.target.x, V.target.z) : null, ground: ctx.ground.height(V.target.x, V.target.z), raw: ctx.ground.rawHeight ? ctx.ground.rawHeight(V.target.x, V.target.z) : null, lights: ls.layers['fv-lights'], near: ls.layers['fv-near'], buckets: st.buckets, points: st.points, busy: ctx.tiles.busy(), elev: ls.elevation, jobs: ls.jobs })); } } else ctx.requestFrame(); }
    };
  }, frame: function () { if (this._frame) this._frame(); } });
})();
