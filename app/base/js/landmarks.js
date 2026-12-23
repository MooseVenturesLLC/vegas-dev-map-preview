/*
 * landmarks.js - hero landmark models for the bird's-eye Las Vegas Strip.
 *
 * Plain script, three.js r128 global THREE. Defines only window.StripLandmarks.
 * Every model is built at real size in metres, standing on y = 0, centred in plan.
 * Front / entrance faces local +x unless noted. No lights, cameras, renderers or
 * DOM-tree access (canvas textures use detached canvas elements).
 *
 *   StripLandmarks.build(id, dims) -> { group, update(t, dt), setHover(on), bounds: {r, h} }
 */
(function () {
  'use strict';
  var T = window.THREE;
  var PI = Math.PI, TAU = PI * 2;

  /* ------------------------------------------------------------------ *
   *  Shared helpers
   * ------------------------------------------------------------------ */

  function dim(d, k, def) {
    var v = d && d[k];
    return (typeof v === 'number' && isFinite(v) && v > 0) ? v : def;
  }
  // colour scaled above 1 so tone-mapped output stays bright and bloom catches it
  function hdr(hex, k) { return new T.Color(hex).multiplyScalar(k == null ? 1 : k); }

  var _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler();
  var _p = new T.Vector3(), _s = new T.Vector3(), _d = new T.Vector3(), _up = new T.Vector3(0, 1, 0);

  // move / rotate / scale a geometry in place
  function xf(g, x, y, z, rx, ry, rz, sx, sy, sz) {
    _e.set(rx || 0, ry || 0, rz || 0);
    _q.setFromEuler(_e);
    _m.compose(_p.set(x || 0, y || 0, z || 0), _q,
      _s.set(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz));
    return g.applyMatrix4(_m);
  }
  // matrix mapping a unit member (height 1 along y, centred) onto the segment a-b
  function beamMatrix(a, b, w, d, out) {
    _d.subVectors(b, a);
    var len = _d.length();
    _d.multiplyScalar(1 / len);
    _q.setFromUnitVectors(_up, _d);
    _p.addVectors(a, b).multiplyScalar(0.5);
    return (out || new T.Matrix4()).compose(_p, _q, _s.set(w, len, d == null ? w : d));
  }
  function beam(a, b, w, d, geo) {
    return (geo || new T.BoxGeometry(1, 1, 1)).applyMatrix4(beamMatrix(a, b, w, d, new T.Matrix4()));
  }
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function box(w, h, d, x, y, z) { return xf(new T.BoxGeometry(w, h, d), x, y, z); }

  // merge geometries (indexed or not) into one indexed geometry: position, normal, uv, optional color
  function merge(list) {
    var nv = 0, ni = 0, hasCol = false, i, j, g;
    for (i = 0; i < list.length; i++) {
      g = list[i];
      if (!g.attributes.normal) g.computeVertexNormals();
      nv += g.attributes.position.count;
      ni += g.index ? g.index.count : g.attributes.position.count;
      if (g.attributes.color) hasCol = true;
    }
    var pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
    var col = hasCol ? new Float32Array(nv * 3) : null;
    var idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    var vo = 0, io = 0;
    for (i = 0; i < list.length; i++) {
      g = list[i];
      var n = g.attributes.position.count;
      pos.set(g.attributes.position.array, vo * 3);
      nor.set(g.attributes.normal.array, vo * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, vo * 2);
      if (col) {
        if (g.attributes.color) col.set(g.attributes.color.array, vo * 3);
        else for (j = vo * 3; j < (vo + n) * 3; j++) col[j] = 1;
      }
      if (g.index) { var a = g.index.array; for (j = 0; j < a.length; j++) idx[io + j] = a[j] + vo; io += a.length; }
      else { for (j = 0; j < n; j++) idx[io + j] = vo + j; io += n; }
      vo += n;
      g.dispose();
    }
    var out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    if (col) out.setAttribute('color', new T.BufferAttribute(col, 3));
    out.setIndex(new T.BufferAttribute(idx, 1));
    out.computeBoundingSphere();
    return out;
  }
  // per-vertex colour (for merging differently tinted parts into one draw call)
  function paint(g, hex, k) {
    var c = hdr(hex, k), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    return g;
  }
  // flat-shaded copy (for faceted solids such as pyramids)
  function flat(g) { var f = g.index ? g.toNonIndexed() : g; f.computeVertexNormals(); return f; }

  // surface stacked from rings of equal point count (closed around)
  function loft(rings, flipIn) {
    var m = rings[0].length, pos = [], idx = [], r, i;
    for (r = 0; r < rings.length; r++) for (i = 0; i < m; i++) pos.push(rings[r][i].x, rings[r][i].y, rings[r][i].z);
    for (r = 0; r < rings.length - 1; r++) for (i = 0; i < m; i++) {
      var a = r * m + i, b = r * m + (i + 1) % m, c = a + m, d = b + m;
      if (flipIn) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  // square pyramid, faces with own uv (u along base, v up), flat normals
  function pyramidGeo(side, h, y0) {
    var s = side / 2, y = y0 || 0;
    var c = [[s, s], [s, -s], [-s, -s], [-s, s]], pos = [], uv = [];
    for (var k = 0; k < 4; k++) {
      var a = c[k], b = c[(k + 1) % 4];
      pos.push(a[0], y, a[1], b[0], y, b[1], 0, y + h, 0);
      uv.push(0, 0, 1, 0, 0.5, 1);
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  }

  // materials
  function std(hex, o) {
    var m = new T.MeshStandardMaterial({ color: hex, roughness: 0.8, metalness: 0.1 });
    if (o) m.setValues(o);
    return m;
  }
  function basic(hex, k, o) {
    var m = new T.MeshBasicMaterial({ color: hdr(hex, k) });
    if (o) m.setValues(o);
    return m;
  }
  function additive(hex, k, o) {
    var m = basic(hex, k, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
    if (o) m.setValues(o);
    return m;
  }

  // floodlit from below, like the resort facades around them: the material's self-light is brightest at the foot,
  // falls off up the structure, and lifts again under the top (crown wash) instead of glowing evenly all over.
  // H = height of the lit structure (m, world y); o.base / o.mid / o.crown = relative levels; o.fall = falloff height
  function washed(m, H, o) {
    o = o || {}; var f = function (x) { return (+x).toFixed(3); };
    var base = o.base == null ? 1.7 : o.base, mid = o.mid == null ? .45 : o.mid, crown = o.crown == null ? .45 : o.crown, fall = o.fall || H * .3;
    var expr = f(mid) + '+' + f(base - mid) + '/(1.+y*y/' + f(fall * fall) + ')+' + f(crown) + '*smoothstep(' + f(H * .8) + ',' + f(H) + ',y)';
    var q = {}; for (var k in o) q[k] = o[k]; q.wash = expr;
    q.washP = [mid, base - mid, fall * fall, crown, H * .8, H].map(function (x) { return +f(x); });   // the same numbers for a fused mesh (fuse below)
    return sceneLit(m, q);
  }

  /* Every standard material of a landmark sits in the scene's light (phase 4): the sky-glow ambient and the ground
     light map from VX.ground (strip.js owns the values), the light map bouncing up the foot of the structure, an
     optional flood-wash on the emissive, an optional fake sky/city reflection for dark glass, and an optional extra
     GLSL block (o.frag) that may add to totalEmissiveRadiance using vLW (world position) and vLUv (uv).
       o.wash  - GLSL float expression of y (m above ground) scaling the emissive
       o.amb   - ambient fill factor (default .6), o.bounce - ground bounce factor (default .7)
       o.glass - strength of the sky reflection (0 = none) */
  /* BLUE HOUR sky through GROUND's shared functions (VX.sky.glsl from strip.js: skyLight(N) = diffuse sky light for a
     world normal, skyRefl(R) = what a mirror sees along world direction R). Until they exist, a stub with the same
     shape: deep blue zenith, paler horizon, a warm band low in the west (-x), the city glow below the horizon.
     LM_FILL(n) / LM_SKY(d) are the two entry points used here. */
  var SKY_STUB = 'vec3 lmSkyStub(vec3 d){d=normalize(d);float up=max(d.y,0.);' +
    'vec3 c=mix(vec3(.11,.13,.22),vec3(.03,.06,.19),smoothstep(0.,.5,up));' +
    'c+=vec3(.34,.16,.06)*exp(-up*16.)*smoothstep(-.3,1.,-d.x)*step(-.02,d.y);' +
    'return mix(c,vec3(.045,.045,.055),smoothstep(0.,-.15,d.y));}\n' +
    'vec3 lmFillStub(vec3 n){float up=clamp(n.y*.5+.5,0.,1.);return mix(vec3(.035,.04,.055),vec3(.22,.3,.5),up*up*(3.-2.*up))+vec3(.07,.065,.075)*max(dot(n,vec3(-.94,.34,0.)),0.);}\n';
  function skyGLSL(already) {
    var S = window.VX && window.VX.sky, g = S && typeof S.glsl === 'string' ? S.glsl : '';
    var has = /vec3\s+skyRefl\s*\(/.test(g) && /vec3\s+skyLight\s*\(/.test(g);
    if (has) return { glsl: (already && /vec3\s+skyRefl\s*\(/.test(already) ? '' : g + '\n') + '#define LM_SKY(d) skyRefl(d)\n#define LM_FILL(n) skyLight(n)\n', key: 'vx' };
    return { glsl: SKY_STUB + '#define LM_SKY(d) lmSkyStub(d)\n#define LM_FILL(n) lmFillStub(n)\n', key: 'stub' };
  }
  function groundGL() { var g = window.VX && window.VX.ground; return g && g.glsl && g.lm && g.box ? g : null; }
  function sceneLit(m, o) {
    o = o || {};
    var G = groundGL(), f = function (x) { return (+x).toFixed(3); };
    var amb = o.amb == null ? 0.6 : o.amb, bounce = o.bounce == null ? 0.45 : o.bounce, glass = o.glass || 0, fz = o.fused;
    m.userData.lp = { o: o, amb: amb, bounce: bounce, glass: glass };
    // one program per real variant: the key is exactly the generated GLSL that differs between variants
    var key = (fz ? o.map2 ? 'fused2:' : 'fused:' : 'lit:') + skyGLSL().key + (G ? 'g' : '-') + (o.wash || '') + '|' + amb + '|' + bounce + '|' + glass + '|' + (o.uv ? 1 : 0) + '|' + (o.pars || '') + '|' + (o.frag || '');
    m.onBeforeCompile = function (sh) {
      if (G) {
        sh.uniforms.uLM = { value: G.lm }; sh.uniforms.uAO = { value: G.ao }; sh.uniforms.uLMBox = { value: G.box };
        sh.uniforms.uLMS = { value: G.lms }; sh.uniforms.uAmb = { value: G.amb };
      }
      if (o.uniforms) for (var u in o.uniforms) sh.uniforms[u] = o.uniforms[u];
      var SK = skyGLSL(G ? G.glsl : '');
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLW;' + (o.uv ? 'varying vec2 vLUv;' : ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.uv ? 'vLUv=uv;' : '') + '\n#ifdef USE_INSTANCING\nvLW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvLW=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
      var pre = '#include <common>\nvarying vec3 vLW;' + (o.uv ? 'varying vec2 vLUv;' : '') + '\n' + (G ? G.glsl : 'uniform vec3 uAmb;\n') + SK.glsl + (o.pars || '');
      var body = '{float y=max(vLW.y,0.);\n' +
        (o.wash ? 'totalEmissiveRadiance*=' + o.wash + ';\n' : '') +
        (G ? 'vec3 lmA=uAmb;vec3 lmG=gLight(vec2(vLW.x,-vLW.z));\n' : 'vec3 lmA=vec3(.12,.135,.18);vec3 lmG=vec3(0.);\n') +
        // blue-hour sky fill: the scene ambient shaped by the world normal plus the sky seen by that normal (west warm)
        'vec3 lmN=normalize((vec4(normal,0.)*viewMatrix).xyz);' +
        'totalEmissiveRadiance+=diffuseColor.rgb*(LM_FILL(lmN)*' + (fz ? 'vP2.x' : f(amb)) + '+lmG*' + (fz ? 'vP2.y' : f(bounce)) + '*(exp(-y/7.)*.8+.2*exp(-y/40.)));\n' +
        (glass ? 'vec3 lmV=normalize(vViewPosition);vec3 lmRv=reflect(-lmV,normal);vec3 lmR=normalize((vec4(lmRv,0.)*viewMatrix).xyz);' +
          'float lmF=.05+.95*pow(1.-clamp(dot(normal,lmV),0.,1.),5.);' +
          'totalEmissiveRadiance+=' + (fz ? 'vP2.z' : f(glass)) + '*lmF*(LM_SKY(lmR)*2.6+min(lmG,vec3(.35))*.6*smoothstep(.05,-.4,lmR.y));\n' : '') +
        (o.frag || '') + '}\n';
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', pre)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + body);
      if (fz) fusedShader(sh, o.map2);
      if (!G) sh.uniforms.uAmb = { value: new T.Vector3(.12, .135, .18) };
    };
    m.customProgramCacheKey = function () { return key; };
    m.userData.lit = true;
    return m;
  }

  /* FEWER DRAW CALLS (2026-12-23, app/PERFORMANCE.md): the still, solid parts of one landmark are drawn in ONE call. Each part keeps
     its own material object: the builders, the hover light and the animated colours go on writing to it, and sync() copies its
     numbers into a table (uFz, 5 x vec4 a part) that the one mesh reads by its vertices' part number (aM). The shader is
     sceneLit's own with those numbers in place of constants, so each part looks as it did alone. Left alone: see-through parts,
     shader materials, the Sphere's plaza (double-sided and lit), a third picture, and what moves by itself (the wheel turns: it is
     fused inside its own group). &stripcut=0 turns this and the far cut (farCut below) off. */
  var CUT = !/[?&]stripcut=0(&|$)/.test(location.search), FZN = 8;
  function fusedShader(sh, map2) {
    var v2 = map2 ? '\nvarying vec2 vUv2z;' : '';
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aM;uniform vec4 uFz[' + FZN * 5 + '];varying vec4 vP0,vP1,vP2,vP3,vP4;' + v2)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (map2 ? 'vUv2z=uv;' : '') + 'int fzI=int(aM+.5)*5;vP0=uFz[fzI];vP1=uFz[fzI+1];vP2=uFz[fzI+2];vP3=uFz[fzI+3];vP4=uFz[fzI+4];');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vP0,vP1,vP2,vP3,vP4;' + v2 + (map2 ? 'uniform sampler2D uMap2;' : ''))
      .replace('#include <map_fragment>', 'vec3 fzT=vec3(1.);\n#ifdef USE_MAP\nfzT=mix(fzT,mapTexelToLinear(texture2D(map,vUv)).rgb,step(.5,vP3.w));\n#endif\n' +
        (map2 ? 'fzT=mix(fzT,texture2D(uMap2,vUv2z).rgb,step(2.5,vP3.w));\n' : '') +
        'diffuseColor.rgb*=vP0.rgb*fzT;totalEmissiveRadiance*=vP1.rgb*mix(vec3(1.),fzT,step(1.5,vP3.w)*step(vP3.w,2.5));')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor*=vP0.a;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=vP1.a;')
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb,step(.5,vP2.w));\n#include <tonemapping_fragment>');
  }
  // an instanced mesh as plain geometry (its instances' colours as vertex colours), without the points no triangle uses
  function bake(im) {
    var l = [], m = new T.Matrix4(), c = new T.Color(), g = im.geometry;
    if (g.index) {
      var seen = {}, use = [], idx = Array.prototype.map.call(g.index.array, function (v) { if (seen[v] == null) { seen[v] = use.length; use.push(v); } return seen[v]; });
      var g2 = new T.BufferGeometry();
      ['position', 'normal', 'uv'].forEach(function (k) {
        var a = g.attributes[k], z = a.itemSize, out = new Float32Array(use.length * z);
        for (var i = 0; i < use.length; i++) for (var j = 0; j < z; j++) out[i * z + j] = a.array[use[i] * z + j];
        g2.setAttribute(k, new T.BufferAttribute(out, z));
      });
      g2.setIndex(idx); g = g2;
    }
    for (var i = 0; i < im.count; i++) {
      im.getMatrixAt(i, m); var q = g.clone().applyMatrix4(m);
      if (im.instanceColor) { im.getColorAt(i, c); paint(q, c, 1); }
      l.push(q);
    }
    return merge(l);
  }
  // a double-sided part in a one-sided mesh: its triangles a second time, turned over
  function bothSides(g) {
    var a = Array.prototype.slice.call(g.index.array), b = a.slice();
    for (var i = 0; i < a.length; i += 3) b.push(a[i], a[i + 2], a[i + 1]);
    g.setIndex(b); return g;
  }
  function fuse(group) {
    var syncs = [], parents = [], R = window.VX && window.VX.renderer;
    if (R && R.capabilities.maxVaryings < 15) return noop;      // the table needs twelve varyings: a graphics chip with few keeps the parts apart
    group.traverse(function (o) { if (o.isGroup) parents.push(o); });
    parents.forEach(function (par) {
      var map = null, map2 = null, parts = par.children.filter(function (o) {
        var m = o.material;
        if (!o.isMesh || !m || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial) || m.transparent || (m.side !== T.FrontSide && !(m.isMeshBasicMaterial && o.geometry.index)) || o.renderOrder || o.children.length) return false;
        if (o.isInstancedMesh && o.count > 1500) return false;
        if (m.map) { if (!map) map = m.map; else if (m.map !== map) { if (map2 && m.map !== map2 || m.map.encoding !== T.LinearEncoding || m.emissiveMap) return false; map2 = m.map; } }
        return true;
      });
      if (parts.length < 2 || parts.length > FZN) return;
      var geos = [], ids = [], vc = false, frag = '', pars = '', uni = {}, uv = false;
      var tab = new Float32Array(FZN * 20), mats = parts.map(function (o) { return o.material; });
      parts.forEach(function (o, k) {
        var g = o.isInstancedMesh ? bake(o) : o.geometry, lp = o.material.userData.lp, n;
        o.updateMatrix(); g.applyMatrix4(o.matrix);
        if (o.material.side === T.DoubleSide) bothSides(g);
        if (map2 && o.material.map === map2) { map2.updateMatrix(); g.attributes.uv.applyMatrix3(map2.matrix); }
        n = g.attributes.position.count; geos.push(g);
        for (var i = 0; i < n; i++) ids.push(k);
        if (o.material.vertexColors || o.instanceColor) vc = true; else if (g.attributes.color) g.deleteAttribute('color');
        if (lp) {                                            // the part's own piece of shader counts for its own vertices only
          if (lp.o.uv) uv = true;
          if (lp.o.pars) pars += lp.o.pars;
          for (var u in lp.o.uniforms) uni[u] = lp.o.uniforms[u];
          if (lp.o.frag) frag += '{vec3 fzK=totalEmissiveRadiance;{' + lp.o.frag + '}\ntotalEmissiveRadiance=mix(fzK,totalEmissiveRadiance,step(abs(vP4.w-' + k + '.),.5));}\n';
        }
      });
      var geo = merge(geos);
      geo.setAttribute('aM', new T.BufferAttribute(new Float32Array(ids), 1));
      uni.uFz = { value: tab }; if (map2) uni.uMap2 = { value: map2 };
      var mat = std(0xffffff, { roughness: 1, metalness: 1, emissive: 0xffffff, emissiveIntensity: 1, map: map, vertexColors: vc });
      sceneLit(mat, { fused: true, map2: !!map2, glass: 1, uv: uv, uniforms: uni, pars: pars, frag: frag,
        wash: '(vP3.x+vP3.y/(1.+y*y/vP4.x)+vP3.z*smoothstep(vP4.y,vP4.z,y))' });
      var me = mesh(geo, mat, parts.every(function (o) { return o.userData.noPick; }));
      me.userData.parts = parts.length;
      parts.forEach(function (o) { par.remove(o); });
      par.add(me);
      syncs.push(function () {
        for (var k = 0, j = 0; k < mats.length; k++) {
          var m = mats[k], c = m.color, e = m.emissive, b = m.isMeshBasicMaterial, lp = m.userData.lp, w = lp && lp.o.washP, ei = b ? 0 : m.emissiveIntensity;
          tab[j++] = c.r; tab[j++] = c.g; tab[j++] = c.b; tab[j++] = b ? 1 : m.roughness;
          tab[j++] = b ? 0 : e.r * ei; tab[j++] = b ? 0 : e.g * ei; tab[j++] = b ? 0 : e.b * ei; tab[j++] = b ? 0 : m.metalness;
          tab[j++] = lp ? lp.amb : 0; tab[j++] = lp ? lp.bounce : 0; tab[j++] = lp ? lp.glass : 0; tab[j++] = b ? 1 : 0;
          tab[j++] = w ? w[0] : 1; tab[j++] = w ? w[1] : 0; tab[j++] = w ? w[3] : 0; tab[j++] = m.map ? (m.map === map2 ? 3 : m.emissiveMap ? 2 : 1) : 0;
          tab[j++] = w ? w[2] : 1; tab[j++] = w ? w[4] : 0; tab[j++] = w ? w[5] : 1; tab[j++] = k;
        }
      });
    });
    return function () { for (var i = 0; i < syncs.length; i++) syncs[i](); };
  }

  /* THE FAR CUT (2026-12-23): a small part of a landmark is not drawn while it is too small on the screen to change a pixel worth
     the name; the big shapes (the Sphere, the wheel, the towers, the pyramid, the arenas, the fountains' water) always are. A part
     says far(mesh, out, back, flat): left out under `out` device pixels across, drawn again from `back`. flat: it lies on the
     ground, so it counts as much smaller as it is seen aslant. The sizes were measured part by part (app/PERFORMANCE.md).
     Nothing is left out before the first frame: the warm-up behind the opening makes ready only what is visible.
     In the page: VX.stripCut.off = true draws everything. */
  function far(o, out, back, flat) { o.userData.far = { out: out, back: back, flat: !!flat }; return o; }
  function farCut(group) {
    var l = [], X = window.VX, P = new T.Vector3();
    group.traverse(function (o) { if (o.userData.far && o.geometry) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); l.push(o); } });
    if (!CUT || !l.length || !X) return null;
    X.stripCut = X.stripCut || { off: false };
    return function (cam) {
      if (!X.sceneInfo || !cam || !cam.isPerspectiveCamera) return;
      var pr = X.stripDPR ? X.stripDPR() : 1;                  // the sharpness at rest: it drops while the map moves, and nothing may blink with it
      group.getWorldPosition(P);
      var d = Math.max(1, P.distanceTo(cam.position)), K = (X.H || 900) * pr / 2 / Math.tan(cam.fov * PI / 360) / d;
      var low = Math.max(.12, Math.min(1, Math.abs(cam.position.y - P.y) / d));
      for (var i = 0; i < l.length; i++) {
        var o = l[i], f = o.userData.far, px = 2 * o.geometry.boundingSphere.radius * Math.max(group.scale.x, group.scale.y) * K * (f.flat ? low : 1);
        o.visible = X.stripCut.off || px >= (o.visible ? f.out : f.back);
      }
    };
  }

  function noop() {}
  function noPick(o) { o.userData.noPick = true; o.raycast = noop; return o; }
  function mesh(geo, mat, np) { var m = new T.Mesh(geo, mat); if (np) noPick(m); return m; }

  // cached canvas textures (detached canvases, never inserted into the document)
  var texCache = {};
  function canvasTex(key, w, h, draw, setup) {
    if (texCache[key]) return texCache[key];
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c);
    t.anisotropy = 8;
    if (setup) setup(t);
    texCache[key] = t;
    return t;
  }
  // deterministic pseudo random
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // shader helpers: fog-aware ShaderMaterial with tone mapping and output encoding like built-ins
  var FOG_FADE = [
    '#ifdef USE_FOG',
    '  #ifdef FOG_EXP2',
    '    float fogF = 1.0 - exp(-fogDensity * fogDensity * fogDepth * fogDepth);',
    '  #else',
    '    float fogF = smoothstep(fogNear, fogFar, fogDepth);',
    '  #endif',
    '  gl_FragColor.rgb *= 1.0 - fogF;',
    '#endif'].join('\n');
  var FRAG_END = '#include <tonemapping_fragment>\n#include <encodings_fragment>\n';
  function shaderMat(uniforms, vs, fs, o) {
    var m = new T.ShaderMaterial({
      uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, uniforms]),
      vertexShader: vs, fragmentShader: fs, fog: true
    });
    if (o) m.setValues(o);
    return m;
  }
  var NOISE_GLSL = [
    'float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }',
    'float vnoise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),',
    '             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }'
  ].join('\n');

  // Hover: snapshot all materials once, then lift / restore exactly.
  //   standard with emissive -> emissiveIntensity x1.5; standard without -> faint self-light
  //   basic / line -> colour x1.4;  shader with uHover -> 1 / 0;  userData.noHover -> skipped
  function hoverKit(group) {
    var saved = [], seen = [];
    group.traverse(function (o) {
      if (!o.material) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
        if (seen.indexOf(m) >= 0 || m.userData.noHover) return;
        seen.push(m);
        if (m.uniforms && m.uniforms.uHover) saved.push({ m: m, t: 'u' });
        else if (m.isMeshStandardMaterial) saved.push({ m: m, t: 's', e: m.emissive.clone(), ei: m.emissiveIntensity });
        else if (m.color) saved.push({ m: m, t: 'b', c: m.color.clone() });
      });
    });
    return function (on) {
      saved.forEach(function (s) {
        var m = s.m;
        if (s.t === 'u') m.uniforms.uHover.value = on ? 1 : 0;
        else if (s.t === 's') {
          if (!on) { m.emissive.copy(s.e); m.emissiveIntensity = s.ei; }
          else if (s.ei > 0 && s.e.r + s.e.g + s.e.b > 0) m.emissiveIntensity = s.ei * 1.25;
          else { m.emissive.copy(m.color).multiplyScalar(0.08); m.emissiveIntensity = 1; }
        } else m.color.copy(s.c).multiplyScalar(on ? 1.2 : 1);
      });
    };
  }
  // assemble the public result
  /* LEGIBLE OVERVIEW: as the camera pulls back (VX.wide 0..1, set per frame by strip.js; computed from the rig's
     distance until it exists) each landmark grows about its ground centre and sharpens. Per-axis factors at
     VX.wide = 1 in the landmark's local frame [x, y (height), z]; circles (Sphere, wheel) stay round.
     Shared shape: VX.wideScale(id) -> {x, y, s, h} (ground centre in map metres, footprint and height factor);
     landmark ids are answered here, every other id goes to whatever VX.wideScale was before (or after, if a
     later script wraps this one the same way). VX.wideFactors[id] = {s, h} holds the factors at VX.wide = 1. */
  var WIDE = {
    'sphere': [1.5, 1.5, 1.5], 'high-roller': [1.6, 1.6, 1.25], 'eiffel-tower': [1.4, 1.9, 1.4], 'luxor': [1.25, 1.4, 1.25],
    'strat': [1.1, 1.2, 1.1], 'allegiant-stadium': [1.08, 1.15, 1.08], 't-mobile-arena': [1.08, 1.15, 1.08],
    'welcome-sign': [1.3, 1.3, 1.3], 'bellagio-fountains': [1.0, 1.5, 1.0], 'venetian-campanile': [1.3, 1.5, 1.3],
    'statue-of-liberty': [1.5, 1.8, 1.5]
  };
  var curWide = 0, wideGroups = {};
  function wideNow() {
    var X = window.VX;
    if (!X) return 0;
    if (typeof X.wide === 'number' && isFinite(X.wide)) return Math.max(0, Math.min(1, X.wide));
    var d = X.rig && isFinite(X.rig.dist) ? X.rig.dist : 0, u = Math.max(0, Math.min(1, (d - 1700) / 1700));
    return u * u * (3 - 2 * u);
  }
  (function registerWide() {
    var X = window.VX = window.VX || {};
    X.wideFactors = X.wideFactors || {};
    Object.keys(WIDE).forEach(function (id) { X.wideFactors[id] = { s: Math.max(WIDE[id][0], WIDE[id][2]), h: WIDE[id][1] }; });
    var prev = typeof X.wideScale === 'function' ? X.wideScale : null;
    X.wideScale = function (id) {
      var g = wideGroups[id], f = WIDE[id];
      if (g && f) {
        var w = wideNow(), fs = Math.max(f[0], f[2]);
        return { x: g.position.x, y: -g.position.z, s: 1 + (fs - 1) * w, h: 1 + (f[1] - 1) * w };
      }
      return prev ? prev(id) : null;
    };
  })();

  // the far cut for a landmark's one fused mesh, where that is a small thing: [out, back, flat]
  var SMALL = { 'sphere': [3, 4, true], 'high-roller': [1.9, 2.6], 'welcome-sign': [.9, 1.1], 'venetian-campanile': [1.5, 2], 'statue-of-liberty': [1.8, 2.2] };
  function finish(id, group, bounds, update, state) {
    group.name = 'landmark:' + id;
    group.userData.landmark = id;
    group.traverse(function (o) {                 // every plain standard material joins the scene's light
      if (o.material && o.material.isMeshStandardMaterial && !o.material.userData.lit) sceneLit(o.material);
    });
    var kit = hoverKit(group), f = WIDE[id] || [1, 1, 1], upd = update || noop, lastW = -1;
    var small = SMALL[id];
    var sync = CUT ? fuse(group) : noop;       // after hoverKit: the hover light goes on writing to the parts' own materials
    sync();
    if (small) group.children.forEach(function (o) { if (!o.isGroup && !o.userData.far && o.userData.parts) far(o, small[0], small[1], small[2]); });
    wideGroups[id] = group;
    return {
      group: group,
      lod: farCut(group),                       // strip.js calls it every frame with the camera
      bounds: bounds,
      update: function (t, dt) {
        curWide = wideNow();
        if (Math.abs(curWide - lastW) > 1e-4) {
          lastW = curWide;
          group.scale.set(1 + (f[0] - 1) * curWide, 1 + (f[1] - 1) * curWide, 1 + (f[2] - 1) * curWide);
          group.updateMatrixWorld(true);
        }
        upd(t, dt); sync();
      },
      setHover: function (on) { on = !!on; if (state) state.hover = on ? 1 : 0; kit(on); sync(); }
    };
  }

  /* ------------------------------------------------------------------ *
   *  Sphere - LED exosphere on a dark base ring
   * ------------------------------------------------------------------ */
  var SPHERE_VS = [
    'varying vec3 vDir; varying vec3 vN; varying vec3 vV; varying vec3 vW;',
    '#include <fog_pars_vertex>',
    'void main(){',
    '  vDir = position;',
    '  vW = (modelMatrix * vec4(position, 1.0)).xyz;',
    '  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);',
    '  vN = normalize(normalMatrix * normal); vV = -mvPosition.xyz;',
    '  gl_Position = projectionMatrix * mvPosition;',
    '  #include <fog_vertex>',
    '}'].join('\n');
  /* The exosphere is an LED display: crisp, saturated programme content (an original slowly turning planet with
     sharp coasts, cloud and a moving terminator, city lights on the night side), drawn through a lattice of discrete
     pucks on a triangulated structure. Every detail band-limits to its mean once it gets smaller than a pixel. */
  var SPHERE_FS = [
    'uniform float uTime; uniform float uHover; uniform float uR; uniform float uWide;',
    'varying vec3 vDir; varying vec3 vN; varying vec3 vV; varying vec3 vW;',
    '#include <fog_pars_fragment>',
    NOISE_GLSL,
    'float oct(vec3 p, float fp){ return mix(vnoise(p), 0.5, smoothstep(0.25, 0.55, fp)); }',
    // fractal sum; each octave fades to its mean before its cells get smaller than ~2 px (no shimmer)
    'float fbm(vec3 p, float fp){',
    '  float s = 0.5 * oct(p, fp);',
    '  s += 0.25 * oct(p * 2.03 + 3.1, fp * 2.03);',
    '  s += 0.125 * oct(p * 4.01 + 7.7, fp * 4.01);',
    '  s += 0.0625 * oct(p * 8.05 + 1.3, fp * 8.05);',
    '  s += 0.03125 * oct(p * 16.1 + 5.9, fp * 16.1);',
    '#ifdef LITE',
    '  s += 0.0234375;',
    '#else',
    '  s += 0.015625 * oct(p * 32.3 + 2.7, fp * 32.3);',
    '  s += 0.0078125 * oct(p * 64.7 + 9.2, fp * 64.7);',
    '#endif',
    '  return s / 0.9921875;',
    '}',
    'vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }',
    'float hsh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }',
    'float aa(float e, float x, float w){ return smoothstep(e - w, e + w, x); }',
    'void main(){',
    '  vec3 d = normalize(vDir); float t = uTime;',
    '  float fpm = max(max(length(dFdx(vW)), length(dFdy(vW))), 1e-3);',     // metres per pixel
    '  float fpd = fpm / uR;',                                                 // radians per pixel
    // planet on a tilted axis (so the top of the dome is not all ice cap), turning slowly
    '  vec3 dt = vec3(d.x, d.y * 0.8 - d.z * 0.6, d.y * 0.6 + d.z * 0.8);',
    '  vec3 q = rotY(dt, t * 0.05);',
    '  vec3 w = vec3(vnoise(q * 1.3 + 11.0), vnoise(q * 1.3 + 23.0), vnoise(q * 1.3 + 37.0)) - 0.5;',
    '  vec3 pq = q * 1.7 + w * 0.6;',
    '  float n = fbm(pq, fpd * 1.7);',
    '  float n2 = fbm(pq + vec3(0.010, 0.007, -0.004), fpd * 1.7);',             // relief: slope toward a fixed light
    '  float land = aa(0.53, n, max(fwidth(n), 1e-4) * 0.6);',
    '  float shelf = smoothstep(0.47, 0.53, n);',
    '  float lat = abs(q.y);',
    '  float m2 = fbm(q * 3.1 + 17.0, fpd * 3.1);',
    '  vec3 ocean = mix(vec3(0.0015, 0.005, 0.022), vec3(0.004, 0.024, 0.048), shelf * shelf);',
    '  float dv = m2 + (0.22 - abs(lat - 0.3)) * 0.7;',
    '  vec3 landc = mix(vec3(0.046, 0.050, 0.024), vec3(0.068, 0.066, 0.032), smoothstep(0.4, 0.6, m2));',
    '  landc = mix(landc, vec3(0.150, 0.100, 0.046), smoothstep(0.53, 0.62, dv));',           // ochre deserts
    '  landc = mix(landc, vec3(0.115, 0.105, 0.095), smoothstep(0.63, 0.72, n));',            // bare highlands
    '  landc *= clamp(1.0 + (n - n2) * 60.0, 0.5, 1.6);',
    '  vec3 col = mix(ocean, landc, land);',
    '  float iv = lat + (n - 0.5) * 0.35;',
    '  float ice = aa(0.9, iv, max(fwidth(iv), 1e-4) * 0.6);',
    '  col = mix(col, vec3(0.42, 0.46, 0.50), ice);',
    // two cloud layers: broad streaked fronts and fine detail, thin and partly transparent
    '  vec3 qc = rotY(dt, t * 0.075);',
    '  vec2 wc = vec2(vnoise(qc * 2.1 + 5.0), vnoise(qc * 2.1 + 9.0)) - 0.5;',
    '  float c = fbm(qc * vec3(2.4, 5.2, 2.4) + vec3(wc * 1.6, 0.0), fpd * 5.2);',
    '  float cl = smoothstep(0.56, 0.74, c) * 0.85;',
    '  cl += aa(0.70, c, max(fwidth(c), 1e-4)) * 0.15;',
    '  col = mix(col, vec3(0.46, 0.48, 0.52), clamp(cl, 0.0, 1.0));',
    // soft terminator into a night side with city lights
    '  vec3 L = normalize(vec3(cos(t * 0.021 + 1.0), 0.35, sin(t * 0.021 + 1.0)));',
    '  float sl = dot(d, L);',
    '  float day = smoothstep(-0.14, 0.24, sl);',
    '  col *= 0.55 + 0.45 * smoothstep(-0.1, 0.6, sl);',
    '  vec2 cg = vec2((atan(q.z, q.x) / 6.28318 + 0.5) * 512.0, (asin(clamp(q.y, -1.0, 1.0)) / 3.14159 + 0.5) * 256.0);',
    '  float ch = hsh(floor(cg));',
    '  float cdot = step(0.78 - 0.25 * smoothstep(0.5, 0.6, m2), ch) * (1.0 - smoothstep(0.06, 0.2, length(fract(cg) - 0.5)));',
    '  float city = land * (1.0 - ice) * (1.0 - 0.8 * cl) * mix(cdot, 0.035, smoothstep(0.3, 0.7, fpd * 82.0));',
    '  vec3 night = col * 0.035 + vec3(1.0, 0.58, 0.20) * city * 0.9;',
    '  col = mix(night, col, day);',
    '  col += vec3(0.20, 0.09, 0.03) * exp(-pow((sl + 0.02) / 0.06, 2.0)) * 0.04;',            // dusk line
    // LED pucks on staggered rows (pitch P); fades to the mean before a puck gets smaller than ~2 px
    '  float P = 0.5;',
    '  float phi = asin(clamp(d.y, -1.0, 1.0)), lon01 = atan(d.z, d.x) / 6.28318 + 0.5;',
    '  float yr = phi * uR / (P * 0.866), j = floor(yr);',
    '  float N = max(floor(6.28318 * uR * cos((j + 0.5) * P * 0.866 / uR) / P), 1.0);',
    '  vec2 f = vec2(fract(lon01 * N + 0.5 * mod(j, 2.0)), fract(yr)) - 0.5; f.y *= 0.866;',
    '  float px = fpm / P;',
    '  float puck = 1.0 - smoothstep(0.28 - px * 0.5, 0.28 + px * 0.5, length(f));',
    '  float mask = mix(0.05 + 3.3 * puck, 1.0, smoothstep(0.2, 0.5, px));',
    // structural triangle lattice (pitch Q)
    '  float Q = 8.0, h = Q * 0.866;',
    '  float yq = phi * uR / h, jq = floor(yq), fy = fract(yq);',
    '  float Nq = max(floor(6.28318 * uR * cos((jq + 0.5) * h / uR) / Q), 1.0);',
    '  float xq = lon01 * Nq + 0.5 * mod(jq, 2.0);',
    '  float dl = min(min(fy, 1.0 - fy) * h, min(abs(fract(xq - 0.5 * fy + 0.5) - 0.5), abs(fract(xq + 0.5 * fy + 0.5) - 0.5)) * h);',
    '  float lw = 0.2;',
    '  float line = 1.0 - smoothstep(lw - fpm * 0.7, lw + fpm * 0.7, dl);',
    '  line = mix(line, 0.17, smoothstep(0.4, 1.2, fpm / lw));',
    '  float ndv = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);',
    '  col += vec3(0.05, 0.13, 0.36) * pow(1.0 - ndv, 3.0) * (0.25 + 0.75 * day) * 0.6;',      // thin atmosphere at the limb
    '  col *= mask * (1.0 - 0.4 * line) * (0.85 + 0.15 * ndv) * (2.1 + 0.8 * uHover + 0.6 * uWide);',
    // glossy skin: a faint blue sky sheen, strongest on the crown at grazing angles
    '  vec3 rW = normalize((vec4(reflect(-normalize(vV), normalize(vN)), 0.0) * viewMatrix).xyz);',
    '  col += LM_SKY(rW) * (0.04 + 0.96 * pow(1.0 - ndv, 5.0)) * 1.6 * smoothstep(-0.2, 0.7, d.y);',
    '  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);',
    FRAG_END,
    '#include <fog_fragment>',
    '}'].join('\n');
  // soft light the screen throws on the plaza and streets around it (additive, never writes depth)
  var HALO_VS = [
    'varying vec2 vP;',
    '#include <fog_pars_vertex>',
    'void main(){ vP = position.xz; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;',
    '#include <fog_vertex>',
    '}'].join('\n');
  var HALO_FS = [
    'uniform vec3 uCol; uniform float uR0; uniform float uR1; uniform float uHover;',
    'varying vec2 vP;',
    '#include <fog_pars_fragment>',
    'void main(){',
    '  float r = length(vP);',
    '  float k = exp(-max(r - uR0, 0.0) / (0.32 * (uR1 - uR0))) * smoothstep(uR1, uR1 * 0.7, r) * smoothstep(uR0 - 6.0, uR0 + 2.0, r);',
    '  gl_FragColor = vec4(uCol * k * (1.0 + 0.4 * uHover), 1.0);',
    FRAG_END,
    FOG_FADE,
    '}'].join('\n');

  function buildSphere(dm) {
    var d = dim(dm, 'd', 157), h = dim(dm, 'h', 112);
    var r = d / 2, cy = Math.min(h - r, r * 0.95);
    var g = new T.Group();
    var cosT = Math.max(-1, Math.min(1, (-0.6 - cy) / r));
    var thetaMax = Math.acos(cosT);
    var lite = !!(window.VX && window.VX.LITE);
    var mat = shaderMat({ uTime: { value: 0 }, uHover: { value: 0 }, uR: { value: r }, uWide: { value: 0 } }, SPHERE_VS, SPHERE_FS,
      { extensions: { derivatives: true } });
    if (lite) mat.defines = { LITE: 1 };
    mat.onBeforeCompile = function (sh) { var SK = skyGLSL();
      sh.fragmentShader = sh.fragmentShader.replace('void main(){', SK.glsl + 'void main(){'); };
    mat.customProgramCacheKey = function () { return 'sphere:' + skyGLSL().key; };
    var sph = mesh(new T.SphereGeometry(r, lite ? 72 : 96, lite ? 36 : 48, 0, TAU, 0, thetaMax), mat);
    sph.position.y = cy;
    g.add(sph);

    // dark base ring where the sphere meets the ground, with a thin lit lip
    var rg = Math.sqrt(Math.max(r * r - cy * cy, 1));
    var lathe = new T.LatheGeometry([
      new T.Vector2(rg - 6, 0), new T.Vector2(rg + 9, 0),
      new T.Vector2(rg + 9, 2.6), new T.Vector2(rg + 7.5, 4.2), new T.Vector2(rg - 2, 4.6)], 128);
    var trim = new T.TorusGeometry(rg + 8.4, 0.22, 6, 160);
    xf(trim, 0, 3.7, 0, PI / 2);

    // stepped plaza of pale paving around it, lit by the screen above (radial joints, concentric courses)
    var Rp = rg + 30;
    var plaza = flat(new T.LatheGeometry([
      new T.Vector2(Rp, 0), new T.Vector2(Rp, 0.12), new T.Vector2(rg + 24, 0.12), new T.Vector2(rg + 24, 0.55),
      new T.Vector2(rg + 22.6, 0.55), new T.Vector2(rg + 22.6, 1.0), new T.Vector2(rg + 21.2, 1.0), new T.Vector2(rg + 21.2, 1.45),
      new T.Vector2(rg + 8.9, 1.45)], 128));
    var uC = { value: new T.Vector2() }, uSp = { value: new T.Color() };
    g.add(far(mesh(plaza, sceneLit(std(0x1b1c1f, { roughness: 0.85, metalness: 0.0, side: T.DoubleSide }), {
      amb: 0.6, bounce: 0.2, uniforms: { uC: uC, uSp: uSp }, pars: 'uniform vec2 uC; uniform vec3 uSp;\n',
      frag: [
        'vec2 pdp = vLW.xz - uC; float prr = length(pdp), pan = atan(pdp.y, pdp.x);',
        'float pfx = max(length(dFdx(vLW.xz)), length(dFdy(vLW.xz))) / 1.8;',
        'vec2 pg = vec2(pan * prr / 1.8, prr / 1.8);',
        'float pj = max(abs(fract(pg.x) - 0.5), abs(fract(pg.y) - 0.5));',
        'float pjn = (1.0 - smoothstep(0.44 - pfx, 0.47 + pfx, pj)) * 0.4 + 0.6;',
        'pjn = mix(pjn, 0.72, smoothstep(0.25, 0.7, pfx));',
        'float pband = 0.82 + 0.18 * step(0.5, fract(prr / 7.2));',
        'diffuseColor.rgb *= pjn * pband;',
        'totalEmissiveRadiance += diffuseColor.rgb * uSp * exp(-max(prr - ' + (rg + 9).toFixed(1) + ', 0.0) / 30.0);'
      ].join('\n')
    })), 2, 2.6, true));

    // three glazed entrances under the overhang, each with a dark canopy
    var ent = [], cano = [];
    [0.6, 2.7, 4.8].forEach(function (a) {
      var ca = Math.cos(a), sa = Math.sin(a), ry = -a - PI / 2;
      ent.push(xf(new T.BoxGeometry(16, 3.8, 0.4), (rg + 9.4) * ca, 3.35, (rg + 9.4) * sa, 0, ry));
      cano.push(xf(new T.BoxGeometry(20, 0.6, 9), (rg + 13.5) * ca, 5.6, (rg + 13.5) * sa, 0, ry));
      cano.push(xf(new T.BoxGeometry(1.4, 3.9, 1.4), (rg + 17.5) * ca + 8.5 * sa, 3.4, (rg + 17.5) * sa - 8.5 * ca, 0, ry));
      cano.push(xf(new T.BoxGeometry(1.4, 3.9, 1.4), (rg + 17.5) * ca - 8.5 * sa, 3.4, (rg + 17.5) * sa + 8.5 * ca, 0, ry));
    });
    // lit glass and the lip trim in one call (vertex colours); dark ring and canopies in one call
    g.add(mesh(merge([paint(merge(ent), 0xffd8a8, 1.25), paint(trim, 0xc8d6ff, 1.1)]), basic(0xffffff, 1, { vertexColors: true })));
    g.add(mesh(merge([lathe].concat(cano)), std(0x1e2026, { roughness: 0.65, metalness: 0.35 })));

    // light thrown on the ground around it
    var R1 = r * 2.7, halo = new T.RingGeometry(Rp - 2, R1, 96, 1);
    xf(halo, 0, 0.45, 0, -PI / 2);
    var hcol = new T.Color(0.03, 0.04, 0.08);
    var hmat = shaderMat({ uCol: { value: hcol }, uR0: { value: Rp - 2 }, uR1: { value: R1 }, uHover: { value: 0 } }, HALO_VS, HALO_FS,
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    var hm = mesh(halo, hmat, true); hm.renderOrder = 1; g.add(far(hm, 5, 7, true));
    // and into the scene's ground light map, so streets and lots around it pick up its colour (read once, after placement)
    var RK = window.ResortKit;
    if (RK && Array.isArray(RK.spill)) RK.spill.push({
      get x() { return g.position.x; }, get y() { return -g.position.z; }, r: r * 2.4, c: '#7d98ff', k: 0.4
    });

    return finish('sphere', g, { r: Rp, h: h }, function (t) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uWide.value = curWide;
      uC.value.set(g.matrixWorld.elements[12], g.matrixWorld.elements[14]);
      uSp.value.copy(hcol).multiplyScalar(4);
      // the halo follows the programme: brighter while the day side faces round, a touch warmer at dusk
      var s = 0.5 + 0.5 * Math.sin(t * 0.021 + 1.0);
      hcol.setRGB(0.026 + 0.01 * s, 0.036 + 0.006 * s, 0.075);
    });
  }

  /* ------------------------------------------------------------------ *
   *  High Roller - wheel in local x-y plane, axle along z
   * ------------------------------------------------------------------ */
  function buildHighRoller(dm) {
    var d = dim(dm, 'd', 158.5), h = dim(dm, 'h', 167.6);
    var cr = d * 0.027, Rc = d / 2 - cr, R = Rc - cr - 0.9, cy = h - d / 2;
    var hl = d * 0.05;                       // half hub length
    var S = { hover: 0 };
    var g = new T.Group();
    var wheel = new T.Group();
    wheel.position.y = cy;
    g.add(wheel);

    // rim: structural inner ring + ties (grey) and the LED ring
    var steel = washed(std(0xd5dae2, { metalness: 0.4, roughness: 0.4, emissive: 0x8796b8, emissiveIntensity: 0.1 }), h, { base: 2.2, mid: .5, crown: .3, fall: h * .22 });
    var parts = [new T.TorusGeometry(R - 2.4, 0.75, 6, 192)];
    for (var i = 0; i < 56; i++) {
      var a = i / 56 * TAU;
      parts.push(beam(V((R - 2.4) * Math.cos(a), (R - 2.4) * Math.sin(a), 0), V(R * Math.cos(a), R * Math.sin(a), 0), 0.45));
    }
    for (i = 0; i < 28; i++) {               // cabin mounts
      a = (i + 0.5) / 28 * TAU;
      parts.push(beam(V(R * Math.cos(a), R * Math.sin(a), 0), V((Rc - cr * 0.6) * Math.cos(a), (Rc - cr * 0.6) * Math.sin(a), 0), 0.6));
    }
    wheel.add(mesh(merge(parts), steel));
    var rimMat = basic(0xffffff, 2.2, { userData: { noHover: true } });
    wheel.add(mesh(new T.TorusGeometry(R, 1.3, 8, 240), rimMat));

    // cable spokes from both hub flanges
    var sp = [];
    for (i = 0; i < 64; i++) {
      a = i / 64 * TAU;
      var side = (i % 2) ? hl : -hl, a2 = a + PI / 64;
      sp.push(0, 0, side, (R - 2.4) * Math.cos(a2), (R - 2.4) * Math.sin(a2), 0);
    }
    var spGeo = new T.BufferGeometry();
    spGeo.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    wheel.add(noPick(new T.LineSegments(spGeo, new T.LineBasicMaterial({ color: hdr(0xbcd0ff, 1.0), transparent: true, opacity: 0.22 }))));

    // 28 cabins
    var cabMat = sceneLit(std(0x0b0e14, { roughness: 0.3, metalness: 0.2, emissive: 0xffd6a4, emissiveIntensity: 0.035 }), { glass: 0.5, amb: 0.2 });
    var cabins = new T.InstancedMesh(xf(new T.SphereGeometry(cr, 18, 12), 0, 0, 0, 0, 0, 0, 1, 0.92, 1.18), cabMat, 28);
    for (i = 0; i < 28; i++) {
      a = (i + 0.5) / 28 * TAU;
      cabins.setMatrixAt(i, new T.Matrix4().makeTranslation(Rc * Math.cos(a), Rc * Math.sin(a), 0));
    }
    wheel.add(cabins);
    // a thin lit floor band round each pod (one merged mesh)
    var pr = [];
    for (i = 0; i < 28; i++) {
      a = (i + 0.5) / 28 * TAU;
      pr.push(xf(new T.TorusGeometry(cr * 1.0, 0.32, 4, 28), Rc * Math.cos(a), Rc * Math.sin(a) - cr * 0.3, 0, PI / 2, 0, 0, 1, 1.18, 1));
    }
    wheel.add(mesh(merge(pr), basic(0xffe6c4, 1.5), true));

    // hub, axle, A-frame legs, rear brace, boarding station (static)
    var st = [];
    st.push(xf(new T.CylinderGeometry(3.4, 3.4, hl * 2 + 1, 20), 0, cy, 0, PI / 2));
    var zA = -(hl + 4);
    st.push(xf(new T.CylinderGeometry(2.2, 2.2, 5, 12), 0, cy, -(hl + 2), PI / 2));
    var A = V(0, cy, zA);
    var fx = d * 0.2, fz = zA - d * 0.07;
    var footL = V(-fx, 0, fz), footR = V(fx, 0, fz);
    var legGeo = function () { return new T.CylinderGeometry(1.5, 2.6, 1, 12); };
    st.push(beam(footL, A, 1, 1, legGeo()), beam(footR, A, 1, 1, legGeo()));
    var mL = footL.clone().lerp(A, 0.42), mR = footR.clone().lerp(A, 0.42);
    st.push(beam(mL, mR, 1.2));
    st.push(beam(V(0, 0, zA - cy * 0.55), A, 1, 1, new T.CylinderGeometry(1.0, 1.8, 1, 10)));
    st.push(box(1.4, 1.4, 6, -fx, 0.7, fz), box(1.4, 1.4, 6, fx, 0.7, fz));
    g.add(mesh(merge(st), steel));

    var baseY = Math.max(h - d - 1.2, 3);
    var station = mesh(merge([box(cr * 9, baseY, cr * 4.2, 0, baseY / 2, 0)]), std(0x262a33, { roughness: 0.85 }));
    g.add(station);
    g.add(mesh(merge([box(cr * 9 + 0.4, 0.5, 0.4, 0, baseY - 0.4, cr * 2.1 + 0.1), box(cr * 9 + 0.4, 0.5, 0.4, 0, baseY - 0.4, -cr * 2.1 - 0.1)]), basic(0x9fc4ff, 1.6), true));

    var col = new T.Color(), white = new T.Color(1, 1, 1);
    function update(t) {
      wheel.rotation.z = -t * TAU / 300;
      // slow colour wash: deep blue -> violet -> magenta -> cyan, never pure white
      var hu = 0.58 + 0.17 * Math.sin(t * 0.045) + 0.05 * Math.sin(t * 0.11 + 2);
      col.setHSL((hu + 1) % 1, 0.95, 0.5);
      col.lerp(white, 0.03 + 0.03 * Math.sin(t * 0.05 + 1));
      rimMat.color.copy(col).lerp(white, 0.25 * curWide).multiplyScalar(1.15 * (1 + 0.5 * S.hover + 0.9 * curWide));
    }
    update(0);
    return finish('high-roller', g, { r: Math.max(d / 2 + 1, -fz + 2), h: h }, update, S);
  }

  /* ------------------------------------------------------------------ *
   *  Eiffel Tower (Paris Las Vegas) - glowing gold lattice
   * ------------------------------------------------------------------ */
  function latticeTex() {
    return canvasTex('eiffel-lattice', 64, 128, function (c, w, hh) {
      c.clearRect(0, 0, w, hh);
      c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(0, 0, w, hh);
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, 0); c.lineTo(w, hh); c.moveTo(w, 0); c.lineTo(0, hh);
      c.moveTo(0, hh / 2); c.lineTo(w, hh / 2);
      c.stroke();
      c.lineWidth = 5; c.strokeRect(0, 0, w, hh);
    }, function (t) { t.wrapS = t.wrapT = T.RepeatWrapping; });
  }

  // round lamp points: projected size from the camera, kept >= 1.6 px; below that the intensity falls with area
  var LAMP_VS = [
    'uniform float uSize; uniform float uVH; varying float vK;',
    '#include <fog_pars_vertex>',
    'void main(){',
    '  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);',
    '  float ps = uSize * projectionMatrix[1][1] * 0.5 * uVH / max(-mvPosition.z, 1.0);',
    '  vK = min(1.0, (ps * ps) / (1.6 * 1.6));',
    '  gl_PointSize = max(ps, 1.6) * 2.5;',
    '  gl_Position = projectionMatrix * mvPosition;',
    '  #include <fog_vertex>',
    '}'].join('\n');
  var LAMP_FS = [
    'uniform float uHover; varying float vK;',
    '#include <fog_pars_fragment>',
    'void main(){',
    '  vec2 c = gl_PointCoord - 0.5; float r2 = dot(c, c) * 6.25;',
    '  float a = exp(-r2 * 9.0) + 0.12 * exp(-r2 * 2.0);',
    '  gl_FragColor = vec4(vec3(1.0, 0.78, 0.45) * a * vK * 2.4 * (1.0 + 0.4 * uHover), 1.0);',
    FRAG_END,
    FOG_FADE,
    '}'].join('\n');

  function buildEiffel(dm) {
    var B = dim(dm, 'base', 50), H = dim(dm, 'h', 164.6), hb = B / 2;
    var FT = [[0, 1], [0.06, 0.82], [0.12, 0.67], [0.178, 0.56], [0.27, 0.42], [0.357, 0.32], [0.45, 0.25],
      [0.55, 0.195], [0.65, 0.15], [0.75, 0.112], [0.852, 0.08], [0.9, 0.06], [0.95, 0.04]];
    function hw(y) {
      var f = y / H;
      for (var i = 1; i < FT.length; i++) if (f <= FT[i][0]) {
        var u = (f - FT[i - 1][0]) / (FT[i][0] - FT[i - 1][0]);
        return hb * (FT[i - 1][1] + (FT[i][1] - FT[i - 1][1]) * u);
      }
      return hb * 0.04;
    }
    var y1 = 0.178 * H, y2 = 0.357 * H, y3 = 0.852 * H;
    function legW(y) { return hb * (0.40 + (0.32 - 0.40) * Math.min(y / y2, 1)); }

    var g = new T.Group();
    var mats = [];                                         // instance matrices
    var bright = [];                                       // instance brightness
    var cT = Math.max(0.5, B * 0.018), tT = Math.max(0.25, B * 0.007);
    function member(a, b, w, k) { mats.push(beamMatrix(a, b, w, w)); bright.push(k); }
    function glowK(y) { return 0.75 + 0.45 * Math.exp(-y / (0.1 * H)) + 0.3 * Math.exp(-Math.abs(y - y3) / (0.05 * H)); }

    var skinPos = [], skinUv = [];
    function skin(a0, a1, b1, b0, v0) {                    // quad a0-a1 (lower) b1-b0 (upper)
      skinPos.push(a0.x, a0.y, a0.z, a1.x, a1.y, a1.z, b1.x, b1.y, b1.z, a0.x, a0.y, a0.z, b1.x, b1.y, b1.z, b0.x, b0.y, b0.z);
      skinUv.push(0, v0, 1, v0, 1, v0 + 1, 0, v0, 1, v0 + 1, 0, v0 + 1);
    }
    // one storey of a 4-corner lattice column: chords, X bracing, ties, skin
    function storey(lo, hi, v) {
      var k = glowK((lo[0].y + hi[0].y) / 2);
      for (var c = 0; c < 4; c++) {
        var n = (c + 1) % 4;
        member(lo[c], hi[c], cT, k * 1.15);
        member(lo[c], hi[n], tT, k);
        member(lo[n], hi[c], tT, k);
        member(hi[c], hi[n], tT, k);
        skin(lo[c], lo[n], hi[n], hi[c], v);
      }
    }
    // legs (separate up to the second platform, then merged into the shaft)
    var NL = 12, l, s;
    var signs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (s = 0; s < 4; s++) {
      var sx = signs[s][0], sz = signs[s][1];
      var ring = function (y) {
        var a = hw(y), b = a - legW(y);
        return [V(sx * a, y, sz * a), V(sx * b, y, sz * a), V(sx * b, y, sz * b), V(sx * a, y, sz * b)];
      };
      var prev = ring(0);
      for (l = 1; l <= NL; l++) { var cur = ring(y2 * l / NL); storey(prev, cur, l); prev = cur; }
    }
    // shaft
    var NS = 14, sq = function (y) { var a = hw(y); return [V(a, y, a), V(-a, y, a), V(-a, y, -a), V(a, y, -a)]; };
    var pr = sq(y2);
    for (l = 1; l <= NS; l++) { var cu = sq(y2 + (y3 - y2) * l / NS); storey(pr, cu, l); pr = cu; }
    // arches under the first platform, one per face
    for (s = 0; s < 4; s++) {
      var ang = s * PI / 2, ca = Math.cos(ang), sa = Math.sin(ang), last = null;
      for (var k = 0; k <= 20; k++) {
        var u = k / 20, y = y1 * 0.86 * Math.sin(PI * u), off = hw(y);
        var x = -Math.cos(PI * u) * (hw(y) - legW(y) + 0.3);
        var p = V(off * ca - x * sa, y, off * sa + x * ca);   // face plane rotated around y
        if (last) member(last, p, cT * 0.8, glowK(y) * 1.1);
        last = p;
      }
    }
    // lattice beams run along local y: their end caps meet other members and are never seen, so drop them
    var beamG = new T.BoxGeometry(1, 1, 1), bix = Array.prototype.slice.call(beamG.index.array);
    beamG.setIndex(bix.slice(0, 12).concat(bix.slice(24)));
    var inst = new T.InstancedMesh(beamG, washed(std(0x3a2810, { roughness: 0.45, metalness: 0.55, emissive: 0xd06410, emissiveIntensity: 0.7 }), H, { base: 1.6, mid: .75, crown: .5, fall: H * .25 }), mats.length);
    var c3 = new T.Color();
    for (l = 0; l < mats.length; l++) { inst.setMatrixAt(l, mats[l]); inst.setColorAt(l, c3.setScalar(bright[l])); }
    g.add(inst);

    // translucent glowing lattice skin (additive, mipmaps to a soft gold haze from afar)
    var sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.Float32BufferAttribute(skinPos, 3));
    sg.setAttribute('uv', new T.Float32BufferAttribute(skinUv, 2));
    g.add(far(mesh(sg, additive(0xa03a06, 0.25, { map: latticeTex(), side: T.DoubleSide }), true), 4.5, 6));

    // platforms (dark bronze decks) and their light bands
    var deck = [], band = [];
    function platform(y, half, hole, th) {
      if (hole > 0) {
        var wd = half - hole, mid = (half + hole) / 2;
        deck.push(box(half * 2, th, wd, 0, y, mid), box(half * 2, th, wd, 0, y, -mid),
          box(wd, th, hole * 2, mid, y, 0), box(wd, th, hole * 2, -mid, y, 0));
      } else deck.push(box(half * 2, th, half * 2, 0, y, 0));
      var bt = th * 0.35, o = half + 0.12;
      band.push(box(o * 2, bt, 0.3, 0, y, o), box(o * 2, bt, 0.3, 0, y, -o), box(0.3, bt, o * 2, o, y, 0), box(0.3, bt, o * 2, -o, y, 0));
    }
    platform(y1, hw(y1) + B * 0.035, Math.max(hw(y1) - legW(y1), 1), H * 0.024);
    platform(y2, hw(y2) + B * 0.025, 0, H * 0.017);
    platform(y3, hw(y3) * 1.7, 0, H * 0.022);
    // lantern, campanile top and antenna
    var top = hw(y3);
    deck.push(xf(new T.CylinderGeometry(top * 0.55, top * 0.8, H * 0.06, 12), 0, y3 + H * 0.04, 0));
    deck.push(xf(new T.CylinderGeometry(0.25, top * 0.35, H - (y3 + H * 0.07), 8), 0, (H + y3 + H * 0.07) / 2, 0));
    g.add(mesh(merge(deck), std(0x4a3418, { roughness: 0.6, metalness: 0.4, emissive: 0xff8a1e, emissiveIntensity: 0.45 })));
    // the glazed restaurant level just under the first platform: a warm lit band all round
    var rest = [], ry = y1 - H * 0.03, rh = H * 0.022, ro = hw(ry) + B * 0.02;
    rest.push(box(ro * 2, rh, 0.3, 0, ry, ro), box(ro * 2, rh, 0.3, 0, ry, -ro), box(0.3, rh, ro * 2, ro, ry, 0), box(0.3, rh, ro * 2, -ro, ry, 0));
    band.push.apply(band, rest);
    band.push(xf(new T.SphereGeometry(Math.max(0.8, B * 0.022), 10, 8), 0, y3 + H * 0.075, 0));
    g.add(mesh(merge(band), basic(0xffc260, 1.6), true));


    // strings of lamps along the outer corner chords and round the platforms (soft round points that keep a
    // minimum size and trade size for intensity from afar, so they never sparkle)
    var lp = [], yy;
    for (s = 0; s < 4; s++) {
      var qx = signs[s][0], qz = signs[s][1];
      for (yy = 1.5; yy < y3; yy += 2.6) { var aw = hw(yy); lp.push(qx * (aw + 0.25), yy, qz * (aw + 0.25)); }
      if (s === 0) for (var pk = 0; pk < 4; pk++) {           // platform rims
        [y1, y2, y3].forEach(function (py, pi) {
          var ph = pi === 0 ? hw(y1) + B * 0.035 : (pi === 1 ? hw(y2) + B * 0.025 : hw(y3) * 1.7), n = Math.max(4, Math.round(ph * 2 / 2.2));
          for (var q = 0; q <= n; q++) {
            var u = -ph + 2 * ph * q / n, c0 = [[u, ph], [ph, -u], [-u, -ph], [-ph, u]][pk];
            lp.push(c0[0], py + 0.5, c0[1]);
          }
        });
      }
    }
    if (lp.length / 3 > 4000) lp.length = 12000;
    var lg = new T.BufferGeometry();
    lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
    var lmat = shaderMat({ uSize: { value: 0.9 }, uVH: { value: 1000 }, uHover: { value: 0 } }, LAMP_VS, LAMP_FS,
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    var lamps = noPick(new T.Points(lg, lmat));
    lamps.renderOrder = 2;
    g.add(far(lamps, 12, 15));

    return finish('eiffel-tower', g, { r: hb * Math.SQRT2, h: H }, function () {
      lmat.uniforms.uVH.value = (window.innerHeight || 1000) * Math.min(window.devicePixelRatio || 1, 2);
      lmat.uniforms.uSize.value = 0.9 * (1 + 0.8 * curWide);
      inst.material.emissiveIntensity = 0.7 * (1 + 0.7 * curWide);
    });
  }

  /* ------------------------------------------------------------------ *
   *  Luxor - dark glass pyramid, lit edges, sky beam, sphinx at +x
   * ------------------------------------------------------------------ */
  function luxorWindowsTex() {
    return canvasTex('luxor-windows', 512, 512, function (c, w, hh) {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, hh);
      var r = rng(7);
      for (var row = 0; row < 46; row++) {
        var y = 8 + row * 10.8;
        for (var x = 0; x < w; x += 4) {
          var k = r() < 0.3 ? 0.35 + r() * 0.45 : 0.04 + r() * 0.1;
          c.fillStyle = 'rgba(255,' + Math.round(196 + 40 * r()) + ',' + Math.round(130 + 50 * r()) + ',' + k.toFixed(2) + ')';
          c.fillRect(x, y, 3, 3);
        }
      }
    });
  }
  /* sky beam: a camera-facing ribbon along the axis. Across it, a sharp core (kept >= ~1.5 px wide from afar, trading
     width for intensity) inside a soft wide scatter halo; along it, falling off with height and fading out long before
     the end, so it never clips or bands. */
  var BEAM_VS = [
    'uniform float uLen; uniform float uW;',
    'varying float vU; varying float vY; varying float vW; varying float vCW;',
    '#include <fog_pars_vertex>',
    'void main(){',
    '  vec3 base = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;',
    '  float yy = position.y * uLen;',
    '  vec3 P = base + vec3(0.0, yy, 0.0);',
    '  vec3 toC = cameraPosition - P; float dist = max(length(toC), 1.0);',
    '  vec3 sd = cross(vec3(0.0, 1.0, 0.0), toC / dist); float sl = length(sd);',
    '  sd = sl > 1e-3 ? sd / sl : vec3(1.0, 0.0, 0.0);',
    '  float pix = dist * 0.0011;',
    '  float W = max(uW * (1.0 + yy / 500.0), pix * 8.0);',
    '  vCW = max(1.3 + yy * 0.002, pix * 1.4);',
    '  P += sd * position.x * 2.0 * W;',
    '  vU = position.x * 2.0 * W; vY = yy; vW = W;',
    '  vec4 mvPosition = viewMatrix * vec4(P, 1.0);',
    '  gl_Position = projectionMatrix * mvPosition;',
    '  #include <fog_vertex>',
    '}'].join('\n');
  var BEAM_FS = [
    'uniform float uHover; uniform float uLen; uniform float uFall; uniform float uInt; uniform float uTime;',
    'varying float vU; varying float vY; varying float vW; varying float vCW;',
    '#include <fog_pars_fragment>',
    'void main(){',
    '  float c = vU / vCW, hh = vU / (vW * 0.45);',
    '  float core = exp(-c * c) * pow(1.4 / vCW, 0.75);',
    '  float halo = exp(-hh * hh) * 0.05 + exp(-c * c * 0.08) * 0.06 * pow(1.4 / vCW, 0.5);',
    '  float fall = exp(-vY / uFall) * smoothstep(0.0, 3.0, vY) * smoothstep(uLen, uLen * 0.45, vY);',
    '  fall *= 0.9 + 0.1 * sin(vY * 0.01 - uTime * 1.3);',
    '  vec3 col = vec3(0.82, 0.9, 1.0) * (core + halo) * fall * uInt * (1.0 + 0.5 * uHover);',
    '  gl_FragColor = vec4(min(col, vec3(4.0)), 1.0);',
    FRAG_END,
    FOG_FADE,
    '}'].join('\n');

  // Luxor glazing: inclined floors of rooms behind dark glass, fine mullions, a sparse grain of lit rooms that
  // averages out (never blocks) once a room gets smaller than a couple of pixels
  function luxorGlassFrag(side, h) {
    var f = function (x) { return (+x).toFixed(3); };
    return [
      'vec2 lg = vec2((vLUv.x - 0.5) * ' + f(side) + ' / 2.4, vLUv.y * ' + f(h / 3.4) + ');',
      'vec2 lid = floor(lg), lfr = fract(lg), lfw = max(fwidth(lg), vec2(1e-4));',
      'float lfar = smoothstep(0.3, 0.75, max(lfw.x, lfw.y));',
      'float lh = fract(sin(dot(lid, vec2(12.9898, 78.233))) * 43758.5453);',
      'float lon = step(0.85, lh) * (0.5 + 0.5 * fract(lh * 17.0));',
      'float lp = smoothstep(0.18 - lfw.x, 0.18 + lfw.x, lfr.x) * smoothstep(0.82 + lfw.x, 0.82 - lfw.x, lfr.x)',
      '  * smoothstep(0.25 - lfw.y, 0.25 + lfw.y, lfr.y) * smoothstep(0.8 + lfw.y, 0.8 - lfw.y, lfr.y);',
      'float lroom = mix(lon * lp, 0.03, lfar);',
      'float lslab = (1.0 - smoothstep(0.0, lfw.y * 1.5, min(lfr.y, 1.0 - lfr.y))) * (1.0 - lfar);',
      'totalEmissiveRadiance += vec3(1.0, 0.66, 0.34) * lroom * 0.75 + vec3(0.05, 0.05, 0.06) * (lslab * 0.6 + lfar * 0.08);',
      'totalEmissiveRadiance += vec3(0.30, 0.22, 0.14) * exp(-y / 9.0) * 0.35;'
    ].join('\n');
  }

  function buildLuxor(dm) {
    var side = dim(dm, 'base', 183), h = dim(dm, 'h', 107), s = side / 2;
    var g = new T.Group();
    var glass = sceneLit(std(0x0c0907, { roughness: 0.6, metalness: 0.3 }), { glass: 0.4, amb: 0.25, uv: true, frag: luxorGlassFrag(side, h) });
    g.add(mesh(pyramidGeo(side, h), glass));

    // lit hip edges (strings of lamps along the four ridges), base edges, apex lantern
    var apex = V(0, h, 0), edges = [], base = [];
    var cs = [V(s, 0, s), V(s, 0, -s), V(-s, 0, -s), V(-s, 0, s)];
    for (var k = 0; k < 4; k++) {
      edges.push(beam(cs[k], apex, 0.6));
      var a = cs[k].clone().setY(0.6), b = cs[(k + 1) % 4].clone().setY(0.6);
      base.push(beam(a, b, 0.9));
    }
    edges.push(xf(new T.OctahedronGeometry(2.4), 0, h + 0.8, 0));
    var edgeMat = basic(0xfff2dc, 2.4); g.add(mesh(merge(edges), edgeMat, true));
    g.add(mesh(merge(base), basic(0xffc27a, 1.4), true));

    // sky beam
    var Hb = 2400;
    var bmat = shaderMat({ uHover: { value: 0 }, uTime: { value: 0 }, uLen: { value: Hb }, uW: { value: 9 }, uFall: { value: 700 }, uInt: { value: 2.0 } }, BEAM_VS, BEAM_FS, {
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide
    });
    var bgeo = new T.PlaneGeometry(1, 1, 1, 64);
    bgeo.translate(0, 0.5, 0);
    var bm = mesh(bgeo, bmat, true);
    bm.position.y = h + 1;
    bm.renderOrder = 2;
    bm.frustumCulled = false;
    g.add(bm);

    // sphinx facing +x, and an obelisk beside it
    var kk = side / 183, x0 = s + 46 * kk, sp = [];
    function sb(w, hh, d, x, y, z) { sp.push(box(w * kk, hh * kk, d * kk, x0 + x * kk, y * kk, z * kk)); }
    sb(74, 3, 28, -2, 1.5, 0);           // plinth
    sb(42, 14, 18, -14, 10, 0);          // body
    sb(22, 5, 5, 18, 5.5, 6);            // paws
    sb(22, 5, 5, 18, 5.5, -6);
    sb(13, 19, 16, 6, 12.5, 0);          // chest
    sb(10, 14, 17, 5, 25, 0);            // headdress
    sb(10, 11, 11, 9, 27.5, 0);          // face
    sb(8, 2, 8, 30, 1, 46);              // obelisk base
    sp.push(flat(xf(new T.CylinderGeometry(1.9 * kk * Math.SQRT2, 2.8 * kk * Math.SQRT2, 34 * kk, 4, 1), x0 + 30 * kk, 19 * kk, 46 * kk, 0, PI / 4)));
    sp.push(flat(xf(new T.ConeGeometry(1.9 * kk * Math.SQRT2, 3.2 * kk, 4), x0 + 30 * kk, 37.6 * kk, 46 * kk, 0, PI / 4)));
    g.add(mesh(merge(sp), washed(std(0x6e5c40, { roughness: 0.85, emissive: 0xb8742c, emissiveIntensity: 0.35 }), 38 * kk, { base: 2, mid: .5, crown: .25 })));

    return finish('luxor', g, { r: Math.max(s * Math.SQRT2, x0 + 36 * kk), h: h }, function (t) {
      bmat.uniforms.uTime.value = t;
      bmat.uniforms.uInt.value = 1.4 * (1 - 0.7 * curWide); bmat.uniforms.uW.value = 9 * (1 - 0.65 * curWide); bmat.uniforms.uFall.value = 700 * (1 - 0.6 * curWide);
      edgeMat.color.setRGB(1, 0.93, 0.8).multiplyScalar(1.8 * (1 + 0.6 * curWide));
    });
  }

  /* ------------------------------------------------------------------ *
   *  The STRAT - tripod fins, pod, mast, red beacon
   * ------------------------------------------------------------------ */
  function podWindowsTex() {
    return canvasTex('strat-windows', 256, 32, function (c, w, hh) {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh);
      c.fillStyle = 'rgba(40,30,20,0.55)';
      for (var x = 0; x < w; x += 8) c.fillRect(x, 0, 2, hh);
      c.fillRect(0, hh / 2 - 1, w, 2);
    }, function (t) { t.wrapS = T.RepeatWrapping; t.repeat.set(10, 1); });
  }
  function buildStrat(dm) {
    var H = dim(dm, 'h', 350.2), k = H / 350.2;
    var S = { hover: 0 };
    var g = new T.Group();
    var body = [];
    body.push(xf(new T.CylinderGeometry(8.5 * k, 10 * k, 232 * k, 24), 0, 116 * k, 0));
    body.push(xf(new T.CylinderGeometry(36 * k, 38 * k, 4 * k, 48), 0, 2 * k, 0));
    var finTop = 222 * k;
    function rf(y) { return 9 * k + 24 * k * Math.pow(Math.max(0, 1 - y / finTop), 2.1); }
    var ledTubes = [];
    for (var f = 0; f < 3; f++) {
      var ang = f * TAU / 3, shape = new T.Shape();
      shape.moveTo(0, 0);
      var N = 24, i, edge = [];
      for (i = 0; i <= N; i++) { var y = finTop * i / N; shape.lineTo(rf(y), y); edge.push(V(rf(y) + 0.35 * k, y, 0).applyAxisAngle(_up, ang)); }
      shape.lineTo(0, finTop + 6 * k);
      shape.lineTo(0, 0);
      var fg = new T.ExtrudeGeometry(shape, { depth: 7 * k, bevelEnabled: false, curveSegments: 1 });
      fg.translate(0, 0, -3.5 * k);
      fg.rotateY(ang);
      body.push(fg);
      ledTubes.push(new T.TubeGeometry(new T.CatmullRomCurve3(edge), 48, 0.5 * k, 5, false));
    }
    // pod (lathe), dark structure
    var prof = [[9, 212], [12, 222], [17, 230], [22, 236], [24.5, 241], [24.5, 250], [23, 252], [25.5, 255], [25.5, 264],
      [23.5, 266], [22, 270], [22, 276], [16, 280], [6, 281.5], [0.1, 281.5]];
    body.push(new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0] * k, p[1] * k); }), 64));
    // mast + antenna + ride ring
    body.push(xf(new T.CylinderGeometry(3.0 * k, 4.2 * k, 50 * k, 16), 0, 306 * k, 0));
    body.push(xf(new T.CylinderGeometry(0.5 * k, 1.6 * k, H - 331 * k, 8), 0, (H + 331 * k) / 2, 0));
    body.push(xf(new T.CylinderGeometry(7 * k, 7 * k, 2 * k, 24), 0, 300 * k, 0));
    g.add(mesh(merge(body), std(0x1d2028, { roughness: 0.6, metalness: 0.35, emissive: 0xc8b49a, emissiveIntensity: 0.06 })));

    g.add(mesh(merge(ledTubes), basic(0xfff1d6, 1.9), true));
    // pod window bands (bright), underside LED ring, roof ring
    var win = merge([
      xf(new T.CylinderGeometry(24.9 * k, 24.9 * k, 8.5 * k, 64, 1, true), 0, 245.5 * k, 0),
      xf(new T.CylinderGeometry(25.9 * k, 25.9 * k, 8 * k, 64, 1, true), 0, 259.5 * k, 0)]);
    g.add(mesh(win, basic(0xffc47e, 1.05, { map: podWindowsTex() })));
    var ring = new T.TorusGeometry(22.4 * k, 0.8 * k, 6, 96); xf(ring, 0, 236 * k, 0, PI / 2);
    var ring2 = new T.TorusGeometry(22.2 * k, 0.55 * k, 6, 96); xf(ring2, 0, 276.2 * k, 0, PI / 2);
    g.add(mesh(merge([ring, ring2]), basic(0x9a3cff, 1.6), true));
    // red aviation lights
    var redMat = basic(0xff1a1a, 4, { userData: { noHover: true } });
    g.add(mesh(merge([xf(new T.SphereGeometry(1.8 * k, 10, 8), 0, H, 0),
      xf(new T.SphereGeometry(1.2 * k, 8, 6), 4.4 * k, 322 * k, 0), xf(new T.SphereGeometry(1.2 * k, 8, 6), -4.4 * k, 322 * k, 0)]), redMat, true));

    function update(t) {
      var p = 0.55 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2), 3);
      redMat.color.setRGB(1, 0.1, 0.1).multiplyScalar(4.5 * p * (1 + 0.4 * S.hover));
    }
    return finish('strat', g, { r: 38 * k, h: H }, update, S);
  }

  /* ------------------------------------------------------------------ *
   *  Allegiant Stadium - black glass drum, ETFE roof, silver band, lanai at +x
   * ------------------------------------------------------------------ */
  function stadiumRoofTex() {
    return canvasTex('allegiant-roof2', 1024, 1024, function (c, w, hh) {
      var cx = w / 2, cy = hh / 2;
      function se(sc, n) {            // superellipse path at scale sc (1 = roof edge)
        c.beginPath();
        for (var i = 0; i <= 256; i++) {
          var a = i / 256 * TAU, ca = Math.cos(a), sa = Math.sin(a);
          var x = cx + sc * cx * Math.sign(ca) * Math.pow(Math.abs(ca), 2 / n);
          var y = cy + sc * cy * Math.sign(sa) * Math.pow(Math.abs(sa), 2 / n);
          if (i) c.lineTo(x, y); else c.moveTo(x, y);
        }
        c.closePath();
      }
      c.fillStyle = '#24272e'; c.fillRect(0, 0, w, hh);
      // ETFE field: translucent cushions, the stadium's own light glowing through, strongest over the pitch
      var gr = c.createRadialGradient(cx, cy, 10, cx, cy, cx);
      gr.addColorStop(0, '#d9dcd8'); gr.addColorStop(0.35, '#c3c8cd'); gr.addColorStop(0.75, '#9ea6b2'); gr.addColorStop(1, '#8a93a1');
      se(0.985, 2.6); c.fillStyle = gr; c.fill();
      // cable net: thin radial cables with a faint lit edge beside each (the cushion rims), and a few ring cables
      var i, a, ca, sa, ex, ey;
      for (i = 0; i < 72; i++) {
        a = i / 72 * TAU; ca = Math.cos(a); sa = Math.sin(a);
        ex = Math.sign(ca) * Math.pow(Math.abs(ca), 2 / 2.6); ey = Math.sign(sa) * Math.pow(Math.abs(sa), 2 / 2.6);
        c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(cx + ex * cx * 0.31, cy + ey * cy * 0.31); c.lineTo(cx + ex * cx * 0.985, cy + ey * cy * 0.985); c.stroke();
        c.strokeStyle = 'rgba(48,54,66,0.8)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(cx + ex * cx * 0.31, cy + ey * cy * 0.31); c.lineTo(cx + ex * cx * 0.985, cy + ey * cy * 0.985); c.stroke();
      }
      c.lineWidth = 2; c.strokeStyle = 'rgba(48,54,66,0.7)';
      [0.42, 0.55, 0.68, 0.8, 0.9].forEach(function (sc) { se(sc, 2.6); c.stroke(); });
      // inner tension ring and the central field (finer net, a touch warmer)
      c.lineWidth = 5; c.strokeStyle = 'rgba(60,66,78,0.85)'; se(0.31, 2.4); c.stroke();
      c.lineWidth = 1; c.strokeStyle = 'rgba(70,78,92,0.35)';
      for (var x = -0.28; x <= 0.28; x += 0.028) { c.beginPath(); c.moveTo(cx + x * cx, cy - cy * 0.3); c.lineTo(cx + x * cx, cy + cy * 0.3); c.stroke(); }
      // rim: dark gutter just inside the compression ring
      c.lineWidth = 10; c.strokeStyle = 'rgba(40,44,52,0.9)'; se(0.975, 2.6); c.stroke();
    });
  }
  function mullionTex() {
    return canvasTex('mullions', 256, 64, function (c, w, hh) {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh);
      c.fillStyle = 'rgba(30,26,20,0.7)';
      for (var x = 0; x < w; x += 16) c.fillRect(x, 0, 3, hh);
      c.fillRect(0, hh * 0.5, w, 2);
    }, function (t) { t.wrapS = T.RepeatWrapping; });
  }
  function buildAllegiant(dm) {
    var L = dim(dm, 'l', 300), W = dim(dm, 'w', 250), H = dim(dm, 'h', 69);
    var a = L / 2, b = W / 2, n = 2.6, M = 192;
    var S = { hover: 0 };
    var g = new T.Group();
    function se(th, sc, y, off) {
      var ca = Math.cos(th), sa = Math.sin(th);
      var x = Math.sign(ca) * Math.pow(Math.abs(ca), 2 / n), z = Math.sign(sa) * Math.pow(Math.abs(sa), 2 / n);
      var v = V(x * a * sc, y, z * b * sc);
      if (off) { var r = Math.hypot(x, z) || 1; v.x += x / r * off; v.z += z / r * off; }
      return v;
    }
    function ringAt(sc, y, off) { var r = []; for (var i = 0; i < M; i++) r.push(se(i / M * TAU, sc, y, off)); return r; }
    var prof = [[0, 0.9], [0.06, 0.925], [0.18, 0.958], [0.35, 0.988], [0.52, 1.0], [0.66, 0.995], [0.74, 0.985]];
    function sAt(f) {
      for (var i = 1; i < prof.length; i++) if (f <= prof[i][0]) {
        var u = (f - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]);
        return prof[i - 1][1] + (prof[i][1] - prof[i - 1][1]) * u;
      }
      return prof[prof.length - 1][1];
    }
    // black glass wall
    var rings = prof.map(function (p) { return ringAt(p[1], p[0] * H); });
    var auC = { value: new T.Vector2() };
    g.add(mesh(loft(rings), sceneLit(std(0x06070a, { roughness: 0.45, metalness: 0.35 }), { glass: 1.0, amb: 0.35, bounce: 0.25,
      uniforms: { uC: auC }, pars: 'uniform vec2 uC;\n',
      frag: [
        'vec2 acd = vLW.xz - uC; float aan = atan(acd.y, acd.x) * 28.648;',          // ~ one mullion per 2 degrees
        'float afp = max(length(dFdx(vLW.xz)), length(dFdy(vLW.xz))) / 4.6;',
        'float amu = mix(smoothstep(0.08, 0.14 + afp, abs(fract(aan) - 0.5)), 0.8, smoothstep(0.2, 0.6, afp));',
        'float acon = smoothstep(3.0, 5.0, y) * smoothstep(17.0, 13.5, y) + 0.55 * smoothstep(24.0, 26.0, y) * smoothstep(31.0, 28.5, y);',
        'totalEmissiveRadiance += vec3(1.0, 0.7, 0.4) * acon * amu * 0.16;'
      ].join('\n') })));
    // silver band (lit) from 0.74H to 0.84H, curving in to the roof edge
    var yW = 0.84 * H;
    var bandRings = [ringAt(0.985, 0.74 * H, 0.05), ringAt(0.978, 0.79 * H, 0.05), ringAt(0.962, yW, 0)];
    g.add(mesh(loft(bandRings), sceneLit(std(0x15181e, { roughness: 0.4, metalness: 0.5 }), { glass: 0.5, amb: 0.4, bounce: 0.2 })));
    // LED lines framing the band
    var led = [];
    [[0.986, 0.74 * H, 0.12], [0.963, yW + 0.1, 0.18]].forEach(function (q) {
      led.push(new T.TubeGeometry(new T.CatmullRomCurve3(ringAt(q[0], q[1], q[2]), true), 256, 0.35, 4, true));
    });
    g.add(mesh(merge(led), basic(0xe8f0ff, 2.6), true));
    // dark compression ring
    g.add(mesh(loft([ringAt(0.962, yW), ringAt(0.9, yW + 2.2)]), std(0x1d2129, { roughness: 0.7, metalness: 0.3 })));
    // ETFE roof: shallow dome, planar uv over the ellipse
    var K = 16, roofRings = [], yR = yW + 2.2;
    for (var kk = 0; kk < K; kk++) {
      var sc = 0.9 * (1 - kk / K);
      roofRings.push(ringAt(sc, yR + (H - yR) * (1 - Math.pow(sc / 0.9, 2))));
    }
    roofRings.push(ringAt(0.0001, H));
    var roof = loft(roofRings);
    var rp = roof.attributes.position, ruv = new Float32Array(rp.count * 2);
    for (var i = 0; i < rp.count; i++) { ruv[i * 2] = rp.getX(i) / (2 * a * 0.9) + 0.5; ruv[i * 2 + 1] = 0.5 - rp.getZ(i) / (2 * b * 0.9); }
    roof.setAttribute('uv', new T.BufferAttribute(ruv, 2));
    var rt = stadiumRoofTex();
    g.add(mesh(roof, std(0x17191e, { roughness: 0.7, metalness: 0.05, map: rt, emissiveMap: rt, emissive: 0xffe2bc, emissiveIntensity: 0.05 })));

    // lanai doors at +x: lit glass patch on the wall
    var lp = [], luv = [], lidx = [], NU = 28, NV = 6, thL = 1.0, th0 = thL - 0.33, th1 = thL + 0.33, ly0 = 0.03 * H, ly1 = 0.62 * H;
    for (var vv = 0; vv <= NV; vv++) for (var uu = 0; uu <= NU; uu++) {
      var yy = ly0 + (ly1 - ly0) * vv / NV, pt = se(th0 + (th1 - th0) * uu / NU, sAt(yy / H), yy, 0.45);
      lp.push(pt.x, pt.y, pt.z); luv.push(uu / NU * 6, vv / NV);
    }
    for (vv = 0; vv < NV; vv++) for (uu = 0; uu < NU; uu++) {
      var i0 = vv * (NU + 1) + uu, i1 = i0 + 1, i2 = i0 + NU + 1, i3 = i2 + 1;
      lidx.push(i0, i1, i2, i1, i3, i2);
    }
    var lg = new T.BufferGeometry();
    lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
    lg.setAttribute('uv', new T.Float32BufferAttribute(luv, 2));
    lg.setIndex(lidx);
    lg.computeVertexNormals();
    g.add(mesh(lg, basic(0xffd59a, 1.35, { map: mullionTex(), side: T.DoubleSide })));

    // Al Davis memorial torch beside the lanai
    // lanai and torch face the Strip (local +z side of the long axis, toward +x)
    var tp = se(thL, 1, 0, 14), tx = Math.hypot(tp.x, tp.z);
    g.add(mesh(merge([xf(new T.CylinderGeometry(1.1, 2.0, 24, 10), tp.x, 12, tp.z), xf(new T.CylinderGeometry(2.4, 1.2, 2.5, 10), tp.x, 25, tp.z)]),
      std(0xdfe3ea, { roughness: 0.5, metalness: 0.3, emissive: 0x9aa4bf, emissiveIntensity: 0.5 })));
    var flameMat = basic(0xff8a2a, 3.2, { userData: { noHover: true } });
    g.add(mesh(xf(new T.SphereGeometry(1.8, 10, 8), tp.x, 27.4, tp.z, 0, 0, 0, 1, 1.5, 1), flameMat, true));

    function update(t) {
      auC.value.set(g.matrixWorld.elements[12], g.matrixWorld.elements[14]);
      var f = 0.85 + 0.15 * Math.sin(t * 9.0) * Math.sin(t * 5.3);
      flameMat.color.setRGB(1, 0.54, 0.16).multiplyScalar(3.2 * f * (1 + 0.4 * S.hover));
    }
    return finish('allegiant-stadium', g, { r: Math.max(a, b, tx) + 4, h: H }, update, S);
  }

  /* ------------------------------------------------------------------ *
   *  T-Mobile Arena - drum, panelled roof, LED band and plaza canopy at +x
   * ------------------------------------------------------------------ */
  function arenaRoofTex() {
    // white membrane roof seen from above: radiating ribs, a ring beam, a slightly brighter
    // central field and a few abstract (logo-free) curved bands; plant tucked near the rim
    return canvasTex('tmobile-roof2', 1024, 1024, function (c, w, hh) {
      var cx = w / 2, cy = hh / 2, R = w / 2;
      var gr = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      gr.addColorStop(0, '#e9ecef'); gr.addColorStop(0.55, '#dfe2e6'); gr.addColorStop(1, '#c4c8cf');
      c.fillStyle = gr; c.fillRect(0, 0, w, hh);
      // ribs
      c.strokeStyle = 'rgba(120,126,138,0.55)'; c.lineWidth = 3;
      for (var i = 0; i < 40; i++) { var a = i / 40 * TAU; c.beginPath(); c.moveTo(cx + Math.cos(a) * R * 0.2, cy + Math.sin(a) * R * 0.2); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke(); }
      c.lineWidth = 6; c.strokeStyle = 'rgba(110,116,128,0.6)';
      [0.2, 0.62, 0.97].forEach(function (k) { c.beginPath(); c.arc(cx, cy, R * k, 0, TAU); c.stroke(); });
      // abstract sweeping bands
      c.lineWidth = 22; c.strokeStyle = 'rgba(150,158,172,0.35)';
      [[0.3, 0.6, 1.9], [0.45, 2.2, 1.6], [0.78, 4.1, 1.3]].forEach(function (q) { c.beginPath(); c.arc(cx, cy, R * q[0], q[1], q[1] + q[2]); c.stroke(); });
      // central field
      c.fillStyle = 'rgba(250,251,252,0.7)'; c.beginPath(); c.ellipse(cx, cy, R * 0.18, R * 0.12, 0, 0, TAU); c.fill();
      // rooftop plant near the rim on the back (-x) side
      c.fillStyle = '#7b818c';
      [[0.12, 0.44, 0.06, 0.12], [0.18, 0.3, 0.05, 0.06], [0.18, 0.64, 0.05, 0.06]].forEach(function (q) { c.fillRect(q[0] * w, q[1] * hh, q[2] * w, q[3] * hh); });
    }, function (t) { t.encoding = T.sRGBEncoding; });
  }
  // bronze fin facade, floodlit from the base and under the roof edge
  var FIN_VS = [
    'varying vec2 vUv; varying vec3 vP;',
    '#include <fog_pars_vertex>',
    'void main(){ vUv = uv; vP = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;',
    '#include <fog_vertex>',
    '}'].join('\n');
  var FIN_FS = [
    'uniform float uH; uniform float uHover; varying vec2 vUv; varying vec3 vP;',
    '#include <fog_pars_fragment>',
    'void main(){',
    '  float y = vP.y / uH;',
    '  float f = fract(vUv.x * 180.0); float fw = fwidth(vUv.x * 180.0);',
    '  float fin = mix(smoothstep(0.0, 0.25, f) * smoothstep(1.0, 0.7, f), 0.55, clamp(fw * 1.5, 0.0, 1.0));',
    '  float tiers = 0.85 + 0.15 * step(0.5, fract(y * 3.0 + vUv.x * 2.0));',
    '  vec3 bronze = vec3(0.62, 0.34, 0.15);',
    '  float wash = 0.12 + 0.55 * exp(-vP.y / 5.0) + 0.35 * smoothstep(0.8, 1.0, y);',
    '  vec3 col = (bronze * wash + bronze * vec3(0.10, 0.13, 0.24) * 0.9) * (0.45 + 0.55 * fin) * tiers * (1.0 + 0.6 * uHover);',
    '  gl_FragColor = vec4(col, 1.0);',
    FRAG_END,
    '#include <fog_fragment>',
    '}'].join('\n');
  var LED_VS = [
    'varying vec2 vUv;',
    '#include <fog_pars_vertex>',
    'void main(){ vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;',
    '#include <fog_vertex>',
    '}'].join('\n');
  var LED_FS = [
    'uniform float uTime; uniform float uHover; varying vec2 vUv;',
    '#include <fog_pars_fragment>',
    'void main(){',
    '  float t = uTime; vec2 uv = vUv;',
    '  float w = 0.5 + 0.5 * sin(uv.x * 9.0 - t * 0.7 + sin(uv.y * 3.0 + t * 0.3) * 1.5);',
    '  vec3 col = mix(vec3(0.55, 0.16, 0.42), vec3(0.16, 0.26, 0.6), w) * (0.35 + 0.65 * smoothstep(0.1, 0.9, w * (1.0 - uv.y * 0.5)));',
    '  col = mix(col, vec3(1.0, 0.8, 0.55), smoothstep(0.85, 1.0, sin(uv.x * 3.0 + t * 0.45) * 0.5 + 0.5) * 0.5);',
    '  col = mix(vec3(dot(col, vec3(0.3, 0.55, 0.15))), col, 0.75);',
    '  float scan = smoothstep(0.92, 1.0, sin(uv.y * 40.0 - t * 2.0) * 0.5 + 0.5) * 0.4;',
    '  vec2 g = vec2(uv.x * 600.0, uv.y * 120.0); vec2 fw = fwidth(g);',
    '  float grid = 1.0 - smoothstep(0.75, 0.95, max(abs(fract(g.x) - 0.5), abs(fract(g.y) - 0.5)) * 2.0);',
    '  grid = mix(1.0, 0.45 + 0.6 * grid, clamp(1.0 - max(fw.x, fw.y) * 1.5, 0.0, 1.0));',
    '  float edge = smoothstep(0.0, 0.04, uv.x) * smoothstep(1.0, 0.96, uv.x);',
    '  col = (col + scan) * grid * edge * (1.35 + 0.8 * uHover);',
    '  gl_FragColor = vec4(col, 1.0);',
    FRAG_END,
    '#include <fog_fragment>',
    '}'].join('\n');

  function buildTMobile(dm) {
    var d = dim(dm, 'd', 165), H = dim(dm, 'h', 41), R = d / 2;
    var g = new T.Group();
    var finMat = shaderMat({ uH: { value: H }, uHover: { value: 0 } }, FIN_VS, FIN_FS, { extensions: { derivatives: true } });
    var drum = merge([xf(new T.CylinderGeometry(R * 0.99, R, H, 128, 1, true), 0, H / 2, 0)]);
    g.add(mesh(drum, finMat));
    // gently domed white roof (low spherical cap) with ribs
    var capH = 5, sr = (R * R + capH * capH) / (2 * capH), th = Math.asin(R * 0.99 / sr);
    var roof = new T.SphereGeometry(sr, 96, 10, 0, TAU, 0, th);
    roof.translate(0, H + capH - sr, 0);
    // planar uv from above so the texture lies flat
    var pa = roof.attributes.position, uva = roof.attributes.uv;
    for (var k = 0; k < pa.count; k++) uva.setXY(k, 0.5 + pa.getX(k) / (2 * R), 0.5 - pa.getZ(k) / (2 * R));
    g.add(mesh(roof, std(0x34332f, { roughness: 0.9, metalness: 0.0, map: arenaRoofTex(), emissive: 0x070707, emissiveIntensity: 1.0 })));
    var edge = new T.TorusGeometry(R * 0.99, 0.5, 4, 120);
    xf(edge, 0, H, 0, PI / 2);
    g.add(mesh(edge, basic(0xffe2b8, 1.6), true));
    // lit plaza on the +x side (The Park): a warm pool of light on the ground
    var plaza = new T.CircleGeometry(R * 0.75, 48, -0.75, 1.5);
    xf(plaza, R * 0.55, 0.35, 0, -PI / 2);
    g.add(far(mesh(plaza, additive(0xffb874, 0.5, { depthWrite: false }), true), 4.5, 5.7, true));

    // LED mesh band wrapping the front (+x); CylinderGeometry theta 0 is +z, PI/2 is +x
    var span = 1.9, th0 = PI / 2 - span / 2;
    var bandY0 = 0.3 * H, bandY1 = 0.9 * H;
    var bg = new T.CylinderGeometry(R + 0.5, R + 0.5, bandY1 - bandY0, 96, 1, true, th0, span);
    bg.translate(0, (bandY0 + bandY1) / 2, 0);
    var ledMat = shaderMat({ uTime: { value: 0 }, uHover: { value: 0 } }, LED_VS, LED_FS, { extensions: { derivatives: true } });
    g.add(far(mesh(bg, ledMat), 4.5, 5.7));
    // glass lobby at the base of the front
    var lob = new T.CylinderGeometry(R + 0.3, R + 0.3, bandY0 - 1, 96, 1, true, th0 - 0.2, span + 0.4);
    lob.translate(0, (bandY0 - 1) / 2, 0);
    g.add(mesh(lob, basic(0xffcf90, 1.25, { map: mullionTex() })));

    // plaza canopy: cantilevered sector slab at +x
    var cs = 1.3, c0 = -cs / 2, rin = R + 0.6, rout = R + 16, sh = new T.Shape();
    sh.absarc(0, 0, rout, c0, c0 + cs, false);
    sh.absarc(0, 0, rin, c0 + cs, c0, true);
    var cg = new T.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: false, curveSegments: 48 });
    cg.rotateX(-PI / 2);           // shape (x,y) -> (x, 0, -y), extrusion -> +y
    cg.translate(0, 0.2 * H, 0);
    var cols = [];
    for (var i = 0; i < 7; i++) {
      var a = c0 + cs * (i + 0.5) / 7;
      cols.push(xf(new T.CylinderGeometry(0.6, 0.6, 0.2 * H, 8), (rout - 3) * Math.cos(a), 0.1 * H, -(rout - 3) * Math.sin(a)));
    }
    g.add(mesh(merge([cg].concat(cols)), std(0x1c1f26, { roughness: 0.7, metalness: 0.3 })));
    var arc = [];
    for (i = 0; i <= 48; i++) { a = c0 + cs * i / 48; arc.push(V((rout + 0.2) * Math.cos(a), 0.2 * H + 1.4, -(rout + 0.2) * Math.sin(a))); }
    g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arc), 64, 0.35, 4, false), basic(0xe6eeff, 2.4), true));

    var st = { hover: 0 };
    return finish('t-mobile-arena', g, { r: rout + 1, h: H }, function (t) { ledMat.uniforms.uTime.value = t; finMat.uniforms.uHover.value += (st.hover - finMat.uniforms.uHover.value) * 0.2; }, st);
  }

  /* ------------------------------------------------------------------ *
   *  Welcome to Fabulous Las Vegas sign - faces +/-z, width along x
   * ------------------------------------------------------------------ */
  function signOutline(W, Hd) {           // diamond with gently bulging sides
    var hw = W / 2, hh = Hd / 2, sh = new T.Shape();
    sh.moveTo(-hw, 0);
    sh.quadraticCurveTo(-hw * 0.56, hh * 0.66, 0, hh);
    sh.quadraticCurveTo(hw * 0.56, hh * 0.66, hw, 0);
    sh.quadraticCurveTo(hw * 0.56, -hh * 0.66, 0, -hh);
    sh.quadraticCurveTo(-hw * 0.56, -hh * 0.66, -hw, 0);
    return sh;
  }
  function signPath(c, w, hh, inset) {
    var hw = w / 2 - inset, h2 = hh / 2 - inset * hh / w, cx = w / 2, cy = hh / 2;
    c.beginPath();
    c.moveTo(cx - hw, cy);
    c.quadraticCurveTo(cx - hw * 0.56, cy - h2 * 0.66, cx, cy - h2);
    c.quadraticCurveTo(cx + hw * 0.56, cy - h2 * 0.66, cx + hw, cy);
    c.quadraticCurveTo(cx + hw * 0.56, cy + h2 * 0.66, cx, cy + h2);
    c.quadraticCurveTo(cx - hw * 0.56, cy + h2 * 0.66, cx - hw, cy);
    c.closePath();
  }
  function fitText(c, txt, x, y, maxW, font, fill, stroke, lw) {
    c.font = font;
    var m = c.measureText(txt).width, sc = Math.min(1, maxW / m);
    c.save(); c.translate(x, y); c.scale(sc, 1);
    if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(txt, 0, 0); }
    c.fillStyle = fill; c.fillText(txt, 0, 0);
    c.restore();
  }
  function signTex(back) {
    return canvasTex(back ? 'sign-back' : 'sign-front', 1024, 740, function (c, w, hh) {
      c.fillStyle = '#7a1020'; c.fillRect(0, 0, w, hh);
      signPath(c, w, hh, 0); c.fillStyle = '#c8102e'; c.fill();             // red rim
      signPath(c, w, hh, 22); c.fillStyle = '#f6f2e6'; c.fill();            // white field
      c.textAlign = 'center'; c.textBaseline = 'middle';
      var RED = '#d0102a', BLUE = '#1747b0', SANS = 'Arial Black, Arial, Helvetica, sans-serif';
      if (!back) {
        var word = 'WELCOME', cy0 = hh * 0.3, sp = w * 0.078, r0 = w * 0.034;
        for (var i = 0; i < 7; i++) {
          var x = w / 2 + (i - 3) * sp;
          c.beginPath(); c.arc(x, cy0, r0, 0, TAU);
          c.fillStyle = '#ffffff'; c.fill();
          c.lineWidth = 5; c.strokeStyle = '#8c929c'; c.stroke();
          c.font = 'bold ' + Math.round(r0 * 1.35) + 'px ' + SANS; c.fillStyle = RED;
          c.fillText(word[i], x, cy0 + 3);
        }
        fitText(c, 'to  FABULOUS', w / 2, hh * 0.44, w * 0.5, 'italic bold 74px Georgia, "Times New Roman", serif', BLUE);
        fitText(c, 'LAS VEGAS', w / 2, hh * 0.6, w * 0.72, 'bold 170px ' + SANS, RED, '#2a0a10', 10);
        fitText(c, 'NEVADA', w / 2, hh * 0.77, w * 0.28, 'bold 64px ' + SANS, BLUE);
      } else {
        fitText(c, 'DRIVE', w / 2, hh * 0.27, w * 0.34, 'bold 84px ' + SANS, BLUE);
        fitText(c, 'CAREFULLY', w / 2, hh * 0.42, w * 0.64, 'bold 96px ' + SANS, BLUE);
        fitText(c, 'COME BACK', w / 2, hh * 0.6, w * 0.66, 'bold 104px ' + SANS, RED, '#2a0a10', 8);
        fitText(c, 'SOON', w / 2, hh * 0.76, w * 0.3, 'bold 84px ' + SANS, RED, '#2a0a10', 7);
      }
    });
  }
  function starShape(R, rIn, pts) {
    var sh = new T.Shape();
    for (var i = 0; i < pts * 2; i++) {
      var a = PI / 2 + i * PI / pts, r = (i % 2) ? rIn : R;
      if (i) sh.lineTo(r * Math.cos(a), r * Math.sin(a)); else sh.moveTo(r * Math.cos(a), r * Math.sin(a));
    }
    return sh;
  }
  function buildWelcomeSign(dm) {
    var W = dim(dm, 'w', 30), Hh = dim(dm, 'h', 40);
    var Hd = W * 0.72, R = W * 0.13;
    var yStar = Hh - R * 1.2, yTop = yStar - R * 0.45, yc = Math.max(yTop - Hd / 2, Hd / 2 + 2);
    var g = new T.Group();
    var outline = signOutline(W, Hd), th = Math.max(0.6, W * 0.027);

    var body = new T.ExtrudeGeometry(outline, { depth: th, bevelEnabled: false, curveSegments: 16 });
    body.translate(0, yc, -th / 2);
    var posts = [box(W * 0.035, yc, th * 0.9, -W * 0.18, yc / 2, 0), box(W * 0.035, yc, th * 0.9, W * 0.18, yc / 2, 0),
      box(W * 0.5, 0.6, th * 3, 0, 0.3, 0)];
    g.add(mesh(merge([body].concat(posts)), std(0xb8b2a6, { roughness: 0.6, emissive: 0xb8b0a0, emissiveIntensity: 0.3 })));

    function face(back) {
      var f = new T.ShapeGeometry(outline, 24);
      var tex = signTex(back);
      tex.repeat.set(1 / W, 1 / Hd); tex.offset.set(0.5, 0.5);
      if (back) xf(f, 0, yc, -th / 2 - 0.03, 0, PI); else xf(f, 0, yc, th / 2 + 0.03);
      return mesh(f, basic(0xffffff, 0.92, { map: tex }));
    }
    g.add(face(false), face(true));

    // starburst on top, both sides
    var sOut = [], sIn = [];
    [1, -1].forEach(function (sd) {
      var o = new T.ShapeGeometry(starShape(R * 1.2, R * 0.55, 8));
      var i = new T.ShapeGeometry(starShape(R, R * 0.42, 8));
      xf(o, 0, yStar, sd * (th / 2 + 0.06), 0, sd > 0 ? 0 : PI);
      xf(i, 0, yStar, sd * (th / 2 + 0.1), 0, sd > 0 ? 0 : PI);
      sOut.push(o); sIn.push(i);
    });
    var stem = box(W * 0.05, yStar - yTop + Hd * 0.1, th * 0.8, 0, (yStar + yTop - Hd * 0.1) / 2, 0);
    g.add(mesh(merge(sOut.concat([stem])), basic(0xffc21a, 1.2)));
    g.add(mesh(merge(sIn), basic(0xe0101e, 0.95)));

    // chaser bulbs along the rim, both faces
    var pts = outline.getSpacedPoints(64), bulbs = new T.InstancedMesh(new T.IcosahedronGeometry(Math.max(0.18, W * 0.009), 0),
      basic(0xffe9a0, 3.2), pts.length * 2);
    var mtx = new T.Matrix4(), cx = 0.93;
    for (var i = 0; i < pts.length; i++) {
      mtx.makeTranslation(pts[i].x * cx, yc + pts[i].y * cx, th / 2 + 0.15); bulbs.setMatrixAt(i * 2, mtx);
      mtx.makeTranslation(pts[i].x * cx, yc + pts[i].y * cx, -th / 2 - 0.15); bulbs.setMatrixAt(i * 2 + 1, mtx);
    }
    g.add(noPick(bulbs));

    return finish('welcome-sign', g, { r: W / 2 + 0.5, h: Hh });
  }

  /* ------------------------------------------------------------------ *
   *  Bellagio fountains - the showpiece. Jets along an arc of length l on local x
   *  (bulging toward +z), two rings of jets on the concave (-z) side. Everything is
   *  animated in the vertex shader from one time uniform: one instanced draw call for
   *  the water (jets + mist), one for the lit base lines on the water.
   *
   *  Timed like the real show (owner, 2026-12-17: "going way too fast and frequently"):
   *  in the evening a show starts every 15 minutes and lasts one song, 3 to 5 minutes
   *  (feelingvegas.com, updated 2025-02-01); between shows the lake is calm and the jets
   *  are not drawn. One show here is 4 minutes: eight passages of 30 s, 3 s crossfades,
   *    0 travelling wave   1 swaying fans   2 rings   3 sweep, shooters fire as it passes
   *    1 fans              4 chase of short shots    0 wave   5 finale, volleys to 140 m
   *  Heights follow the real nozzles (en.wikipedia.org "Fountains of Bellagio", read
   *  2026-12-17): mini-shooters 100 ft (30 m), super-shooters 240 ft (73 m), extreme-shooters
   *  460 ft (140 m). Shots are ballistic: water leaves at the speed that reaches the height,
   *  rises and falls under gravity, so a 140 m shot takes about 11 s to go up and come down.
   *  Steady rows change no faster than water can rise and fall (periods of 7 s and more).
   * ------------------------------------------------------------------ */
  var SHOW_LEN = 240, SHOW_EVERY = 900, SHOW_TAIL = 12;
  var JET_VS = [
    'attribute vec4 aP;',          // x, z (local), s along arc [-1,1], index parity
    'attribute vec4 aD;',          // row, random, ring angle, max height
    'uniform float uTime; uniform float uLen; uniform float uPhi; uniform float uLite; uniform float uWide;',
    'varying vec2 vQ; varying float vA; varying float vRow; varying float vRnd; varying float vLift; varying float vY; varying float vLen; varying float vSp; varying float vMerge;',
    '#include <fog_pars_vertex>',
    // the running order of one show
    'float order(float i){',
    '  if (i < 0.5) return 0.0; if (i < 1.5) return 1.0; if (i < 2.5) return 2.0; if (i < 3.5) return 3.0;',
    '  if (i < 4.5) return 1.0; if (i < 5.5) return 4.0; if (i < 6.5) return 0.0; return 5.0;',
    '}',
    // steady rows (0 main line, 1 second line, rings, mist): share of max height; the shooters (row 2) only fire shots
    'float pass(float k, float s, float row, float ang, float par, float t){',
    '  bool ring = row > 2.5;',
    '  if (row > 1.5 && !ring) return 0.0;',
    '  if (k < 0.5) {',                                                  // travelling wave, 7 s at each jet
    '    if (ring) return 0.25 + 0.2 * sin(ang * 2.0 - t * 0.6);',
    '    return 0.15 + 0.85 * pow(0.5 + 0.5 * sin(s * 5.0 - t * 0.9 + row * 0.9), 1.6);',
    '  }',
    '  if (k < 1.5) {',                                                  // fans: alternate groups rise and sway, 8 s
    '    if (ring) return 0.35;',
    '    return 0.6 + 0.4 * sin(t * 0.8 + par * 3.14159);',
    '  }',
    '  if (k < 2.5) {',                                                  // rings turn slowly, the lines stay low
    '    if (ring) return 0.55 + 0.45 * sin(ang * 3.0 - t * 0.8);',
    '    return 0.18 + 0.12 * sin(s * 12.0 + t * 0.5);',
    '  }',
    '  if (k < 3.5) {',                                                  // sweep: one way in 10 s
    '    float sw = -1.25 + 2.5 * abs(fract(t / 20.0) * 2.0 - 1.0);',
    '    float f = smoothstep(sw + 0.35, sw - 0.35, s);',
    '    if (ring) return 0.15 + 0.6 * f;',
    '    return 0.12 + 0.88 * f;',
    '  }',
    '  if (k < 4.5) {',                                                  // chase: the main line fires shots, the rest wait low
    '    if (ring) return 0.2 + 0.25 * sin(ang * 2.0 - t * 0.6);',
    '    return row < 0.5 ? 0.06 : 0.25;',
    '  }',
    // finale: everything up and breathing slowly while the shooters fire volleys
    '  if (ring) return 0.8 + 0.2 * sin(ang * 6.0 + t * 0.8);',
    '  if (row > 0.5) return 0.75 + 0.25 * sin(s * 3.0 + t * 0.7);',
    '  return 0.8 + 0.2 * sin(s * 6.0 + t * 0.9);',
    '}',
    'float lean(float k, float s, float row, float ang, float par, float t){',
    '  if (k > 0.5 && k < 1.5) return (par > 0.5 ? 1.0 : -1.0) * 0.45 * sin(t * 0.8);',   // fans
    '  if (k > 4.5) return 0.18 * sin(t * 0.5 + s * 3.0);',
    '  return 0.04 * sin(t * 0.3 + s * 5.0);',
    '}',
    // the last shot a jet fired in a passage that started at p: (show time it fired, share of max height, seconds it fired)
    'vec3 shot(float k, float p, float s, float row, float t){',
    '  vec3 none = vec3(-1e4, 0.0, 1.0); float lt = t - p;',
    '  if (lt < 0.0) return none;',
    '  if (k > 2.5 && k < 3.5 && row > 1.5 && row < 2.5) {',            // sweep: super-shooters fire as it passes left to right
    '    float P = 20.0, lim = min(lt, 29.0), u0 = (s + 1.25) / 2.5, te = floor(lim / P) * P + u0 * P * 0.5;',
    '    if (te > lim) te -= P;',                                         // every 20 s, longer than a 73 m shot is in the air
    '    return te < 0.0 ? none : vec3(p + te, 0.52, 1.0);',
    '  }',
    '  if (k > 3.5 && k < 4.5 && row < 0.5) {',                         // chase: groups of mini-shooters fire short shots in turn
    '    float g = floor((s + 1.0) * 6.0), P = 5.5, o = g * 0.45, lim = min(lt, 26.0);',
    '    if (lim < o) return none;',                                      // every 5.5 s, longer than a 30 m shot is in the air
    '    return vec3(p + floor((lim - o) / P) * P + o, 0.75, 0.5);',
    '  }',
    '  if (k > 4.5 && row > 1.5 && row < 2.5) {',                       // finale: volleys from the centre out, 8 s apart, the last to 140 m
    '    float d = abs(s) * 1.2, te = -1e4, h = 0.52;',
    '    if (lt >= 2.0 + d) te = 2.0; if (lt >= 10.0 + d) te = 10.0; if (lt >= 18.0 + d) te = 18.0;',
    '    if (lt >= 26.0 + d) { te = 26.0; h = 0.52 + 0.48 * (1.0 - s * s); }',
    '    return te < 0.0 ? none : vec3(p + te + d, h, 1.8);',
    '  }',
    '  return none;',
    '}',
    // water fired for d seconds, tau seconds ago, to height H (m): the bottom and top of it now
    'vec2 slug(float tau, float d, float H){',
    '  if (tau < 0.0 || H < 0.5) return vec2(0.0);',
    '  float v = sqrt(19.6 * H), tp = v / 9.8, lo = max(tau - d, 0.0), hi = min(tau, 2.0 * tp);',
    '  if (lo >= hi) return vec2(0.0);',
    '  float xm = clamp(tp, lo, hi);',
    '  float top = v * xm - 4.9 * xm * xm;',
    '  float bot = max(0.0, min(v * lo - 4.9 * lo * lo, v * hi - 4.9 * hi * hi));',
    '  return vec2(bot, top);',
    '}',
    // one jet at show time t: (bottom and top of the water in metres, share of its height, lean)
    'vec4 colAt(float t, float s, float row, float ang, float par, float rnd, float hmax){',
    '  float PL = 30.0, idx = clamp(floor(t / PL), 0.0, 7.0), p = idx * PL, fr = (t - p) / PL;',
    '  float k = order(idx), k2 = order(min(idx + 1.0, 7.0));',
    '  float w = idx < 6.5 ? smoothstep(0.9, 1.0, fr) : 0.0;',
    // the show rises from a calm lake and falls back to it (a 76 m column falls in about 4 s)
    '  float env = smoothstep(0.0, 3.0, t) * (1.0 - smoothstep(uLen - 4.0, uLen, t));',
    '  float qrow = row > 4.5 ? 1.0 : row;',
    '  float hf = mix(pass(k, s, qrow, ang, par, t), pass(k2, s, qrow, ang, par, t), w) * env;',
    '  float ln = mix(lean(k, s, qrow, ang, par, t), lean(k2, s, qrow, ang, par, t), w);',
    '  hf = clamp(hf * (0.97 + 0.03 * sin(t * 1.7 + rnd * 40.0)), 0.0, 1.0);',
    // the centre of the arc stands tallest, each jet a little different
    '  if (row < 2.5) hf *= (0.7 + 0.3 * (1.0 - s * s)) * (0.9 + 0.2 * rnd);',
    '  vec2 ext = vec2(0.0, hmax * hf);',
    // shots: the newest from this passage or the one before, flying on its own after its passage ends
    '  if (row < 0.5 || (row > 1.5 && row < 2.5)) {',
    '    vec3 b = shot(k, p, s, row, t), b0 = shot(order(idx - 1.0), p - PL, s, row, t);',
    '    if (idx > 0.5 && b0.x > b.x) b = b0;',
    '    vec2 sl = slug(t - b.x, b.z, hmax * b.y * (0.9 + 0.2 * rnd));',
    '    if (sl.y > ext.y) { ext = sl; hf = clamp(sl.y / hmax, 0.0, 1.0); }',
    '  }',
    '  return vec4(ext, hf, ln);',
    '}',
    'void main(){',
    '  float row = aD.x, rnd = aD.y, ang = aD.z, hmax = aD.w, s = aP.z, par = aP.w, t = uTime;',
    // what this copy draws: 0 the water itself, 1 its reflection on the lake, 2 the foam where it lands, 3 its spray cloud
    '  float kind = floor(row / 10.0 + 0.01); row -= kind * 10.0;',
    '  bool refl = kind > 0.5 && kind < 1.5, foam = kind > 1.5 && kind < 2.5, cloud = kind > 2.5, mist = row > 4.5;',
    // from afar the dense rows thin out to a subset of brighter jets, so the show reads as separate plumes, not a sheet
    '  vec3 base0 = (modelMatrix * vec4(aP.x, 0.0, aP.y, 1.0)).xyz;',
    '  float farK = smoothstep(350.0, 2200.0, length(cameraPosition - base0));',
    // (faded over a range, not switched, so no jet pops in or out while the camera zooms)
    '  float keep = (row < 1.5 && kind < 2.5) ? smoothstep(rnd - 0.06, rnd + 0.06, mix(0.85, 0.5, farK) * (1.0 - 0.25 * uLite) * (1.0 - 0.45 * uWide)) : (mist && uLite > 0.5 ? 0.0 : 1.0);',
    // neighbours are a little out of step, as real valves and pumps are (up to half a second)
    '  float tl = t - (mist ? 0.0 : 0.45 * rnd);',
    '  vec4 C = colAt(tl, s, row, ang, par, rnd, hmax);',
    '  vec2 ext = C.xy; float hf = C.z, ln = C.w, H = ext.y, L = ext.y - ext.x;',
    '  float v = position.y, u = position.x;',
    // lean direction: along the arc tangent for the lines, radially outward for the rings; a light breeze takes the spray one way
    '  vec3 dir = row > 2.5 ? vec3(cos(ang), 0.0, sin(ang)) : vec3(cos(s * uPhi), 0.0, -sin(s * uPhi));',
    '  vec3 wind = vec3(0.85, 0.0, 0.5);',
    '  float lean2 = row > 2.5 ? 0.25 * hf : ln;',
    // the lines' jets, 1.5 m and 2.4 m apart, touch where their spray widens, so a row reads as a curtain of separate columns
    '  float wid = mist ? 30.0 : (row > 1.5 && row < 2.5 ? 3.6 : (row > 0.5 && row < 1.5 ? 2.4 : (row > 2.5 ? 1.9 : 1.75)));',
    '  vec3 camR = normalize(vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]));',
    '  vec3 camU = normalize(vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]));',
    '  camR = normalize(camR - vec3(0.0, camR.y, 0.0) + vec3(1e-4));',
    '  vec3 local, wp; float halfW, rowCode = row, yy = 0.0, amp = 1.0; vMerge = 0.0;',
    '  if (cloud) {',
    // spray cloud: builds where the water was high in the last three seconds and lingers after it drops, drifting downwind
    '    float hm = max(colAt(tl - 0.6, s, row, ang, par, rnd, hmax).y, max(0.85 * colAt(tl - 1.6, s, row, ang, par, rnd, hmax).y, 0.65 * colAt(tl - 2.8, s, row, ang, par, rnd, hmax).y));',
    '    float r = 3.0 + 0.15 * hm;',
    '    local = vec3(aP.x, 0.72 * hm, aP.y) + wind * (1.5 + 0.07 * hm);',
    '    wp = (modelMatrix * vec4(local, 1.0)).xyz + camR * (u * 2.0 * r) + camU * ((v - 0.5) * 1.5 * r);',
    '    amp = 0.12 * smoothstep(2.0, 14.0, hm); rowCode = 8.0; halfW = r;',
    '  } else if (foam) {',
    // where the water lands the lake churns white: as long as water is arriving, and for a moment after
    '    vec4 C2 = colAt(tl - 0.8, s, row, ang, par, rnd, hmax);',
    '    float land = max(L * (1.0 - smoothstep(1.0, 4.0, ext.x)), 0.6 * (C2.y - C2.x) * (1.0 - smoothstep(1.0, 4.0, C2.x)));',
    '    float fh = 0.6 + 0.035 * land;',
    '    local = vec3(aP.x, v * fh, aP.y) + wind * (0.3 * v);',
    '    wp = (modelMatrix * vec4(local, 1.0)).xyz;',
    '    halfW = wid * (1.3 + 0.025 * land) * keep; amp = 0.45 * smoothstep(0.5, 6.0, land); rowCode = 7.0;',
    '  } else {',
    // the water: narrow and solid at the nozzle, fraying as it rises, the top flaring into a plume that hangs and drifts
    '    float falling = ext.x > 0.5 ? 1.0 : 0.0;',
    '    float prof = mist ? 1.0 : (0.3 + 0.7 * pow(v, 1.4) + 0.45 * smoothstep(0.75, 1.0, v)) * (0.75 + 0.25 * hf) * (1.0 + 0.35 * falling);',
    '    local = vec3(aP.x, 0.0, aP.y) + dir * (lean2 * L * v * v) + wind * (mist ? 0.15 * H * v : 0.035 * L * v * v);',
    '    local.y = mist ? H * (0.15 + 0.75 * v) : ext.x + L * (v - 0.12 * lean2 * lean2 * v * v);',
    '    yy = local.y;',
    '    wp = (modelMatrix * vec4(local, 1.0)).xyz;',
    // up close the columns stand apart; from a few hundred metres their spray merges into one curtain, as it does to the eye
    '    float dK = smoothstep(120.0, 520.0, length(cameraPosition - base0));',
    '    halfW = wid * prof * keep * (1.0 + 0.8 * uWide) * mix(1.0, 1.45, dK); yy = local.y; vMerge = dK;',
    '  }',
    '  if (refl) { vec3 tc = cameraPosition - base0; tc.y = 0.0; tc = normalize(tc + vec3(1e-4)); wp = base0 + tc * (v * ext.y * 0.5); wp.y = 0.18; halfW = wid * 0.9 * keep; }',
    // keep jets at least ~1.5 px wide from far away; trade width for intensity so they glow instead of aliasing
    '  float grow = 1.0;',
    '  if (!cloud) { float minW = length(cameraPosition - wp) * 0.0011; grow = max(1.0, minW / max(halfW, 1e-3)); wp += camR * (u * halfW * grow * 2.0); }',
    '  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);',
    '  if (cloud || foam || refl || mist) vMerge = 0.0;',
    '  vQ = vec2(u * 2.0, v); vRow = rowCode; vRnd = rnd; vLift = smoothstep(0.5, 6.0, ext.x); vY = yy; vLen = max(L, 1.0);',
    '  vSp = sqrt(max(19.6 * (ext.y - yy), 1.0));',
    '  vA = cloud ? amp : smoothstep(0.5, 5.0, mist ? H : L) * (mist ? 0.06 * hf : 1.0) * amp / pow(grow, 0.45) * keep * (row < 1.5 ? mix(1.0, 1.6, farK) : mix(1.0, 1.3, farK));',
    // a reflection is only as bright as the water near the lake (a shot high in the air throws little light down)
    '  if (refl) { vA *= 0.14 * (1.0 - 0.7 * v) * (1.0 - smoothstep(5.0, 40.0, ext.x)); vRow = 6.0; }',
    '  gl_Position = projectionMatrix * mvPosition;',
    '  #include <fog_vertex>',
    '}'].join('\n');
  // The water is drawn as light and as body: colour is added like light, and alpha hides what is behind it (premultiplied), so a
  // column near its nozzle is solid white and the spray higher up thin. Lit from below, brightest at the base.
  var JET_FS = [
    'uniform float uHover; uniform float uInt; uniform float uTime;',
    'varying vec2 vQ; varying float vA; varying float vRow; varying float vRnd; varying float vLift; varying float vY; varying float vLen; varying float vSp; varying float vMerge;',
    NOISE_GLSL,
    '#include <fog_pars_fragment>',
    'void main(){',
    '  float u = vQ.x, v = vQ.y, a = 0.0, occ = 0.0; vec3 tint = vec3(1.0);',
    '  if (vRow > 7.5) {',                                          // spray cloud: soft, rolling, lingering
    '    vec2 q = vec2(u, v * 2.0 - 1.0); float r = dot(q, q); if (r > 1.0) discard;',
    '    float n = vnoise(vec3(q * 2.2, uTime * 0.25 + vRnd * 7.0)) * 0.6 + vnoise(vec3(q * 5.0, uTime * 0.4 + vRnd * 3.0)) * 0.4;',
    '    a = (1.0 - r) * (1.0 - r) * (0.4 + 1.0 * n); occ = a * 0.25; tint = vec3(0.8, 0.85, 0.92);',
    '  } else if (vRow > 6.5) {',                                   // foam where the water lands: churned, its top edge torn
    '    float n = vnoise(vec3(u * 5.0, v * 3.0 - uTime * 1.3, vRnd * 9.0));',
    '    a = exp(-u * u * 2.2) * (1.0 - smoothstep(0.3 + 0.5 * n, 1.0, v)) * (0.7 + 0.6 * n); occ = a * 0.85; tint = vec3(1.0, 0.95, 0.86) * 1.3;',
    '  } else if (vRow > 5.5) {',                                   // reflection streak on the lake
    '    a = exp(-u * u * 6.0) * (1.0 - v) * (0.75 + 0.25 * sin(v * 60.0 - uTime * 3.0 + vRnd * 9.0));',
    '  } else if (vRow > 4.5) {',                                   // mist veil over a row
    '    a = exp(-u * u * 3.0) * sin(3.14159 * v) * (0.6 + 0.8 * vnoise(vec3(u * 3.0, v * 2.0 - uTime * 0.2, vRnd * 5.0))); occ = a * 0.15;',
    '  } else {',                                                    // the water
    '    float y = vY - uTime * vSp;',                                // the pattern moves with the water
    '    float core = exp(-u * u * mix(8.0, mix(3.0, 1.4, vMerge), smoothstep(0.0, 0.85, v)));',
    '    float n1 = vnoise(vec3(u * 3.5, y * 0.45, vRnd * 13.0)), n2 = vnoise(vec3(u * 11.0, y * 1.3, vRnd * 7.0));',
    // solid low down, breaking into clumps and drops above about a third of its height
    '    float brk = smoothstep(0.25, 0.8, v);',
    // the pattern fades to its mean once a clump is under a few pixels, so far off the water reads as a soft curtain, not glitter
    '    float fy = fwidth(y), c1 = 1.0 - smoothstep(0.6, 2.4, fy), c2 = 1.0 - smoothstep(0.25, 0.9, fy);',
    '    float body = core * mix(1.0, mix(0.75, smoothstep(0.3, 0.75, n1 * 0.7 + n2 * 0.3) * 1.5, c1), brk) * (1.0 + 0.7 * (n2 - 0.5) * c2);',
    '    a = body * (1.0 - smoothstep(0.82, 1.0, v)) * smoothstep(0.0, 0.04, v);',
    '    occ = clamp(a * mix(0.8, 0.3, v), 0.0, 0.8);',
    '    float lit = 0.35 + 1.5 * exp(-vY / (6.0 + 0.2 * vLen));',
    '    tint = mix(vec3(1.0, 0.93, 0.8), vec3(0.8, 0.88, 1.0), smoothstep(0.15, 0.8, v)) * lit;',
    '  }',
    '  float k = a * vA * uInt * (1.0 + 0.45 * uHover);',
    '  gl_FragColor = vec4(tint * k * 2.2, clamp(occ * vA, 0.0, 0.95));',
    FRAG_END,
    FOG_FADE,
    '#ifdef USE_FOG\n  gl_FragColor.a *= 1.0 - fogF;\n#endif',
    '}'].join('\n');

  // lit line on the water: sharp bright centre with a soft wide falloff
  function waterLineTex() {
    return canvasTex('water-line', 4, 128, function (c, w, hh) {
      var img = c.createImageData(w, hh);
      for (var y = 0; y < hh; y++) {
        var d = Math.abs(y / (hh - 1) - 0.5) * 2;
        var k = Math.min(1, Math.exp(-d * d * 900) + 0.12 * Math.exp(-d * d * 14));
        for (var x = 0; x < w; x++) { var o = (y * w + x) * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = 255; img.data[o + 3] = Math.round(k * 255); }
      }
      c.putImageData(img, 0, 0);
    });
  }
  // the page opens 35 s into a show (the swaying fans), so the first look, and any frozen frame, has the show on;
  // the next starts 15 minutes after this one began
  var SHOW_START = 35;
  function buildFountains(dm) {
    var l = dim(dm, 'l', 300);
    var Ra = l * 1.25, phi = l / (2 * Ra), zc = -(Ra + Ra * Math.cos(phi)) / 2;
    function arcPt(s, off) {                          // s in [-1,1]; off > 0 toward the concave (-z) side
      var a = s * phi, r = Ra - off;
      return { x: r * Math.sin(a), z: zc + r * Math.cos(a) };
    }
    var aP = [], aD = [], R = rng(11), i, n, p, s;
    function jet(x, z, s2, par, row, ang, hmax) { aP.push(x, z, s2, par); aD.push(row, R(), ang, hmax); }
    n = Math.round(l / 1.5);
    for (i = 0; i < n; i++) { s = -1 + 2 * (i + 0.5) / n; p = arcPt(s, 0); jet(p.x, p.z, s, Math.floor(i / 8) % 2, 0, 0, 40); }
    n = Math.round(l / 2.4);
    for (i = 0; i < n; i++) { s = -0.95 + 1.9 * (i + 0.5) / n; p = arcPt(s, 7); jet(p.x, p.z, s, Math.floor(i / 6) % 2, 1, 0, 76); }
    n = Math.max(8, Math.round(l / 12.5));
    for (i = 0; i < n; i++) { s = -0.92 + 1.84 * (i + 0.5) / n; p = arcPt(s, 3.5); jet(p.x, p.z, s, i % 2, 2, 0, 140); }
    var rings = [[-0.42, 30, 17], [0.32, 28, 13]];
    rings.forEach(function (rd, j) {
      var c = arcPt(rd[0], rd[1]), m = Math.round(TAU * rd[2] / 2.2);
      for (i = 0; i < m; i++) { var a = i / m * TAU; jet(c.x + rd[2] * Math.cos(a), c.z + rd[2] * Math.sin(a), rd[0], i % 2, 3 + j, a, 55); }
    });
    n = Math.round(l / 14);                           // mist veils over the main rows
    for (i = 0; i < n; i++) { s = -0.95 + 1.9 * (i + 0.5) / n; p = arcPt(s, 4); jet(p.x, p.z, s, 0, 5, 0, 70); }

    var nArc = aP.length / 4;
    function copy(i2, add) { aP.push(aP[i2 * 4], aP[i2 * 4 + 1], aP[i2 * 4 + 2], aP[i2 * 4 + 3]); aD.push(aD[i2 * 4] + add, aD[i2 * 4 + 1], aD[i2 * 4 + 2], aD[i2 * 4 + 3]); }
    for (i = 0; i < nArc; i++) { if (aD[i * 4] > 2.5) continue; copy(i, 10); }              // reflections of the lines and shooters
    for (i = 0; i < nArc; i++) { if (aD[i * 4] > 4.5) continue; copy(i, 20); }              // foam where every jet lands
    for (i = 0; i < nArc; i++) { var rw = aD[i * 4]; if (rw > 4.5) continue;               // spray clouds: every shooter, a share of the rest
      if (rw > 1.5 && rw < 2.5 || i % (rw > 2.5 ? 4 : 3) === 0) copy(i, 30); }
    var qg = new T.PlaneGeometry(1, 1, 1, 14);
    qg.translate(0, 0.5, 0);
    var ig = new T.InstancedBufferGeometry();
    ig.index = qg.index;
    ig.setAttribute('position', qg.attributes.position);
    ig.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(aP), 4));
    ig.setAttribute('aD', new T.InstancedBufferAttribute(new Float32Array(aD), 4));
    ig.instanceCount = aP.length / 4;
    ig.boundingSphere = new T.Sphere(new T.Vector3(0, 60, 0), l / 2 + 120);
    var jmat = shaderMat({ uTime: { value: 0 }, uLen: { value: SHOW_LEN }, uHover: { value: 0 }, uInt: { value: 0.33 }, uPhi: { value: phi }, uLite: { value: (window.VX && window.VX.LITE) ? 1 : 0 }, uWide: { value: 0 } }, JET_VS, JET_FS, {
      transparent: true, depthWrite: false, side: T.DoubleSide,
      blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
    });
    jmat.extensions.derivatives = true;
    var g = new T.Group();
    var jets = mesh(ig, jmat, true);
    jets.renderOrder = 3;
    g.add(jets);

    // lit base lines on the water: the two rows and both rings, sharp core + soft glow
    function band(pts, w, closed) {
      var pos = [], uv = [], idx = [], N = pts.length - 1;
      for (var k2 = 0; k2 <= N; k2++) {
        var a = pts[k2], b = pts[Math.min(k2 + 1, N)], c = pts[Math.max(k2 - 1, 0)];
        var tx = b.x - c.x, tz = b.z - c.z, tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
        pos.push(a.x + nx * w / 2, 0.1, a.z + nz * w / 2, a.x - nx * w / 2, 0.1, a.z - nz * w / 2);
        uv.push(k2 / N, 0, k2 / N, 1);
        if (k2 < N) idx.push(k2 * 2, k2 * 2 + 1, k2 * 2 + 2, k2 * 2 + 1, k2 * 2 + 3, k2 * 2 + 2);
      }
      var bg = new T.BufferGeometry();
      bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      bg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      bg.setIndex(idx);
      bg.computeVertexNormals();
      return bg;
    }
    var lines = [];
    [0, 7].forEach(function (off) {
      var pts = [];
      for (i = 0; i <= 160; i++) pts.push(arcPt(-1 + 2 * i / 160, off));
      lines.push(band(pts, 16, false));
    });
    rings.forEach(function (rd) {
      var c = arcPt(rd[0], rd[1]), pts = [];
      for (i = 0; i <= 96; i++) { var a = i / 96 * TAU; pts.push({ x: c.x + rd[2] * Math.cos(a), z: c.z + rd[2] * Math.sin(a) }); }
      lines.push(band(pts, 12, true));
    });
    g.add(mesh(merge(lines), additive(0xe6f0ff, 0.42, { map: waterLineTex(), side: T.DoubleSide }), true));

    var lineMesh = far(g.children[g.children.length - 1], 24, 32), lineCol = lineMesh.material.color.clone(), clock = SHOW_START, last = null, S = { hover: 0 };
    // VX.fountainShow(): start a show now unless one is on (going to the fountains, like the engineer's button);
    // VX.fountainShow(sec): jump to that second of the show cycle (for checks)
    if (window.VX) window.VX.fountainShow = function (sec) {
      if (sec != null) { clock = +sec; return clock; }
      if (clock % SHOW_EVERY > SHOW_LEN - 20) clock = 0;
      return clock;
    };
    return finish('bellagio-fountains', g, { r: l / 2 + 4, h: 140 }, function (t) {
      clock += last == null ? 0 : Math.max(0, t - last); last = t;
      var st = clock % SHOW_EVERY, on = st < SHOW_LEN + SHOW_TAIL;
      jets.visible = on;                                  // between shows the lake is calm: no water drawn
      jmat.uniforms.uTime.value = st; jmat.uniforms.uWide.value = curWide;
      // the lights in the lake come up with the show and dim between shows
      var lk = on ? 1 : 0.25;
      if (on) lk = Math.max(0.25, Math.min(1, st / 3, (SHOW_LEN + 6 - st) / 6));
      lineMesh.material.color.copy(lineCol).multiplyScalar(lk * (1 + 0.2 * S.hover));
    }, S);
  }
  /* ------------------------------------------------------------------ *
   *  Venetian campanile - floodlit brick shaft, belfry, green spire, gold angel
   * ------------------------------------------------------------------ */
  function belfryTex() {
    return canvasTex('belfry', 256, 256, function (c, w, hh) {
      c.fillStyle = '#e8dcc2'; c.fillRect(0, 0, w, hh);
      for (var i = 0; i < 4; i++) {
        var x0 = 16 + i * 58, aw = 44, top = 50;
        c.beginPath();
        c.moveTo(x0, hh - 10); c.lineTo(x0, top + aw / 2);
        c.arc(x0 + aw / 2, top + aw / 2, aw / 2, PI, 0);
        c.lineTo(x0 + aw, hh - 10); c.closePath();
        c.fillStyle = '#ffb44a'; c.fill();
        c.lineWidth = 4; c.strokeStyle = '#9c8866'; c.stroke();
      }
      c.fillStyle = '#b9a57e'; c.fillRect(0, hh - 12, w, 12); c.fillRect(0, 0, w, 10);
    });
  }
  function buildCampanile(dm) {
    var h = dim(dm, 'h', 96), k = h / 98.6, S = 12 * k;
    var g = new T.Group();
    var brick = [], stone = [];
    var yS = 49 * k, yB = 60.5 * k, yA = 68 * k, ySp = 94.5 * k;
    brick.push(box(S, yS, S, 0, yS / 2, 0));
    for (var f = 0; f < 4; f++) {                 // pilaster strips, 5 per face
      for (var j = 0; j < 5; j++) {
        var off = -S / 2 + S * (j + 0.5) / 5, pw = 0.55 * k, pd = 0.35 * k;
        var gg = box(pw, yS - 3 * k, pd, off, (yS - 3 * k) / 2 + 2 * k, S / 2 + pd / 2);
        gg.rotateY(f * PI / 2);
        brick.push(gg);
      }
    }
    brick.push(box(S * 0.94, yA - yB - 0.9 * k, S * 0.94, 0, (yA + yB + 0.9 * k) / 2, 0));   // attic
    stone.push(box(S * 1.16, 2 * k, S * 1.16, 0, 1 * k, 0));                                  // plinth
    stone.push(box(S * 1.08, 0.9 * k, S * 1.08, 0, yS + 0.45 * k, 0));                        // cornices
    stone.push(box(S * 1.08, 0.9 * k, S * 1.08, 0, yB + 0.45 * k, 0));
    stone.push(box(S * 1.02, 0.8 * k, S * 1.02, 0, yA - 0.4 * k, 0));
    for (var c = 0; c < 4; c++) {                                                             // corner pinnacles
      var px = (c & 1 ? 1 : -1) * S * 0.42, pz = (c & 2 ? 1 : -1) * S * 0.42;
      stone.push(xf(new T.ConeGeometry(0.7 * k, 3.2 * k, 6), px, yA + 1.6 * k, pz));
    }
    g.add(mesh(merge(brick), washed(std(0x5a2a1a, { roughness: 0.85, emissive: 0xc8521e, emissiveIntensity: 0.42 }), yA, { base: 1.9, mid: .4, crown: .5 })));
    g.add(mesh(merge(stone), washed(std(0x9a8c74, { roughness: 0.7, emissive: 0xd89a48, emissiveIntensity: 0.4 }), yA, { base: 1.9, mid: .45, crown: .6 })));
    var bt = belfryTex();
    g.add(mesh(box(S * 0.98, yB - yS - 0.9 * k, S * 0.98, 0, (yS + 0.9 * k + yB) / 2, 0),
      std(0x8a8070, { roughness: 0.7, map: bt, emissiveMap: bt, emissive: 0xffc070, emissiveIntensity: 0.6 })));
    g.add(mesh(flat(pyramidGeo(S * 0.86, ySp - yA, yA)),
      std(0x1d4a34, { roughness: 0.55, metalness: 0.2, emissive: 0x1f8a52, emissiveIntensity: 0.35 })));
    g.add(mesh(merge([xf(new T.CylinderGeometry(0.35 * k, 0.6 * k, 2.2 * k, 8), 0, ySp + 1.1 * k, 0),
      xf(new T.ConeGeometry(0.9 * k, 2.2 * k, 6), 0, ySp + 3.0 * k, 0), box(2.6 * k, 0.3 * k, 0.4 * k, 0, ySp + 2.8 * k, 0)]),
      basic(0xffb83a, 1.3)));
    return finish('venetian-campanile', g, { r: S * 0.82, h: h });
  }

  /* ------------------------------------------------------------------ *
   *  Statue of Liberty (New York-New York) - faces +x, torch in her right hand (+z)
   * ------------------------------------------------------------------ */
  function buildLiberty(dm) {
    var h = dim(dm, 'h', 46), k = h / 46;
    var g = new T.Group();
    var ped = [box(15 * k, 3 * k, 15 * k, 0, 1.5 * k, 0)];
    var pg = new T.CylinderGeometry(4.3 * k * Math.SQRT2, 5.1 * k * Math.SQRT2, 15 * k, 4, 1);
    xf(pg, 0, 10.5 * k, 0, 0, PI / 4);
    ped.push(flat(pg));
    ped.push(box(9.6 * k, 1.4 * k, 9.6 * k, 0, 18.7 * k, 0), box(8.4 * k, 1.8 * k, 8.4 * k, 0, 20.3 * k, 0));
    g.add(mesh(merge(ped), washed(std(0x4a463e, { roughness: 0.85, emissive: 0xd09a58, emissiveIntensity: 0.28 }), 21 * k, { base: 2, mid: .55, crown: .4 })));

    var y0 = 21.2 * k, fig = [];
    var robe = [[4.0, 0], [3.7, 1.5], [3.3, 5], [2.9, 9], [2.75, 11], [3.0, 13.5], [2.9, 15], [1.9, 16.2], [1.0, 16.6], [0.01, 16.7]];
    fig.push(new T.LatheGeometry(robe.map(function (p) { return new T.Vector2(p[0] * k, y0 + p[1] * k); }), 20));
    var hy = y0 + 17.9 * k;
    fig.push(xf(new T.SphereGeometry(1.35 * k, 14, 10), 0.15 * k, hy, 0));
    fig.push(xf(new T.CylinderGeometry(1.45 * k, 1.45 * k, 0.5 * k, 14), 0.15 * k, hy + 0.7 * k, 0));
    for (var i = 0; i < 7; i++) {                                    // crown rays fanning to the front
      var a = -PI * 0.42 + i * PI * 0.84 / 6, dir = V(Math.cos(a) * 0.9, 0.45, Math.sin(a) * 0.9).normalize();
      var base = V(0.15 * k + Math.cos(a) * 1.3 * k, hy + 0.8 * k, Math.sin(a) * 1.3 * k);
      fig.push(beam(base, base.clone().addScaledVector(dir, 2.1 * k), 1, 1, new T.CylinderGeometry(0.02 * k, 0.28 * k, 1, 5)));
    }
    // raised right arm (+z) with torch handle
    var sh = V(0.2 * k, y0 + 15.2 * k, 2.3 * k), hand = V(0.5 * k, y0 + 22.2 * k, 3.1 * k);
    fig.push(beam(sh, hand, 1, 1, new T.CylinderGeometry(0.55 * k, 0.8 * k, 1, 8)));
    fig.push(beam(hand, hand.clone().add(V(0.05 * k, 1.3 * k, 0.1 * k)), 1, 1, new T.CylinderGeometry(0.65 * k, 0.4 * k, 1, 8)));
    // left arm holding the tablet
    fig.push(beam(V(0.3 * k, y0 + 14.6 * k, -2.6 * k), V(1.4 * k, y0 + 11.5 * k, -2.7 * k), 0.9 * k));
    var tab = box(0.6 * k, 4.2 * k, 2.4 * k, 1.6 * k, y0 + 12.2 * k, -2.9 * k);
    fig.push(tab);
    // the copper figure is uplit from the pedestal: bright robe hem, falling off to the crown, the torch arm in shadow
    g.add(mesh(merge(fig), washed(std(0x617441, { roughness: 0.75, metalness: 0.05, emissive: 0x648045, emissiveIntensity: 0.2 }), y0 + 24 * k, { base: 1.6, mid: .55, crown: .15, fall: 9 * k })));
    var fy = hand.y + 1.3 * k;
    g.add(mesh(xf(new T.SphereGeometry(0.85 * k, 10, 8), hand.x, fy + 0.7 * k, hand.z, 0, 0, 0, 1, 1.5, 1), basic(0xffa020, 1.9), true));
    return finish('statue-of-liberty', g, { r: 7.6 * k * Math.SQRT2, h: Math.max(h, fy + 1.9 * k) });
  }

  /* ------------------------------------------------------------------ *
   *  Public interface
   * ------------------------------------------------------------------ */
  var BUILDERS = {
    'sphere': buildSphere,
    'high-roller': buildHighRoller,
    'eiffel-tower': buildEiffel,
    'luxor': buildLuxor,
    'strat': buildStrat,
    'allegiant-stadium': buildAllegiant,
    't-mobile-arena': buildTMobile,
    'welcome-sign': buildWelcomeSign,
    'bellagio-fountains': buildFountains,
    'venetian-campanile': buildCampanile,
    'statue-of-liberty': buildLiberty
  };

  window.StripLandmarks = {
    ids: Object.keys(BUILDERS),
    build: function (id, dims) {
      var b = BUILDERS[id];
      if (!b) throw new Error('StripLandmarks: unknown id "' + id + '"');
      var r = b(dims || {});
      return r;
    }
  };
})();
