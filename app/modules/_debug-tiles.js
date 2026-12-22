/* Throwaway debug layers that prove the tile plumbing: buildings, roads and terrain. Not for the real map. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  VDM.use({ id: 'debug-tiles', init: function (ctx) {
    var T = ctx.THREE, W = new URL('_debug-tiles.worker.js', SRC).href, maskAdded = false;
    var bMat = new T.MeshStandardMaterial({ color: 0x9aa0b4, roughness: 0.8, side: T.FrontSide });
    var rMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, emissive: 0x111111, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    function tMat(f) { return new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.FrontSide, polygonOffset: f > 0, polygonOffsetFactor: f, polygonOffsetUnits: f }); }
    var tm = [tMat(0), tMat(2), tMat(4)];
    function mesh(mat) { return function (tile, d) {
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(d.position, 3)); g.setAttribute('normal', new T.BufferAttribute(d.normal, 3));
      if (d.color) g.setAttribute('color', new T.BufferAttribute(d.color, 3)); g.setIndex(new T.BufferAttribute(d.index, 1));
      g.computeBoundingSphere(); return new T.Mesh(g, mat); }; }
    function drop(tile, obj) { obj.geometry.dispose(); }

    var D = window.VDM_DEBUG || { terrain: true, buildings: true, roads: true };
    if (D.terrain) {
    ctx.tiles.addLayer({ id: 'dbg-terrain-near', source: 'dem', zoom: 13, demSize: 65, range: 8000, maxTiles: 30,
      worker: { script: W, fn: 'dbg-terrain' }, params: { drop: 0 }, onTile: mesh(tm[0]), onRemove: drop });
    ctx.tiles.addLayer({ id: 'dbg-terrain-mid', source: 'dem', zoom: 11, demSize: 65, range: 70000, minRange: 8000, maxTiles: 90,
      worker: { script: W, fn: 'dbg-terrain' }, params: { drop: 3 }, onTile: mesh(tm[1]), onRemove: drop });
    ctx.tiles.addLayer({ id: 'dbg-terrain-far', source: 'dem', zoom: 9, demSize: 65, range: 260000, minRange: 70000, maxTiles: 40,
      worker: { script: W, fn: 'dbg-terrain' }, params: { drop: 12 }, onTile: mesh(tm[2]), onRemove: drop });
    }
    /* on the Guide's engine (app/engine/core-guide.js): the buildings in the Guide's own material (app/base/LOOK.md). VDM_DEBUG.look = 'plain' keeps the grey ones */
    var GUIDE = ctx.engine === 'guide' && window.VX && VX.ctxBuildingMat && D.look !== 'plain';
    if (GUIDE) { rMat.color.setScalar(0.16); rMat.emissive.setScalar(0); }   // stand-in roads: dark asphalt, so the Guide's own look is judged, not the debug colours
    if (D.buildings && GUIDE) ctx.tiles.addLayer({ id: 'dbg-buildings', source: 'omt', zoom: 14, range: D.range || 2500, maxTiles: 30, usesMask: true,
      worker: { script: W, fn: 'dbg-buildings-guide' }, onRemove: drop,
      onTile: function (tile, d) {
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(d.position, 3)); g.setAttribute('normal', new T.BufferAttribute(d.normal, 3));
        g.setAttribute('aInfo', new T.BufferAttribute(d.aInfo, 4)); g.setAttribute('aMisc', new T.BufferAttribute(d.aMisc, 3)); g.setIndex(new T.BufferAttribute(d.index, 1));
        g.computeBoundingSphere();
        var m = new T.Mesh(g, VX.ctxBuildingMat()); m.name = 'context-tile';   // a name starting "context" casts the Guide's sun shadows
        m.userData.castsFar = D.castsFar !== false;   // stand-in: the whole tile also casts in the mid map (the buildings module marks only buildings over 25 m)
        return m;
      } });
    else if (D.buildings) ctx.tiles.addLayer({ id: 'dbg-buildings', source: 'omt', zoom: 14, range: 2500, maxTiles: 30, usesMask: true,
      worker: { script: W, fn: 'dbg-buildings' }, onRemove: drop,
      onTile: function (tile, d) {
        // a mask added after the first tiles arrive proves the rebuild: Bellagio's block goes empty
        if (!maskAdded && D.maskTest) { maskAdded = true; ctx.mask.addCircle(-115.1767, 36.1126, 260, 'debug'); }
        return mesh(bMat)(tile, d);
      } });
    /* VDM_DEBUG.center: measure the roads' range from a point 60 percent of the way from the look-at point to the eye
       (on the ground), so a low tilted view loads what is near the camera instead of what is behind the look-at point */
    function between(v) { return { x: v.target.x + (v.eye.x - v.target.x) * 0.6, z: v.target.z + (v.eye.z - v.target.z) * 0.6 }; }
    if (D.roads) ctx.tiles.addLayer({ id: 'dbg-roads', source: 'omt', zoom: 14, range: D.range || 2500, maxTiles: 30, center: D.center ? between : undefined,
      worker: { script: W, fn: 'dbg-roads' }, onTile: mesh(rMat), onRemove: drop });
    /* VDM_DEBUG.align = zoom: the same roads from tiles of that (low) zoom, thin and red, laid over the zoom-14 ones to show
       that a low-zoom tile places its contents exactly (tiles.js / worker.js frame) */
    if (D.align) { var aMat = new T.MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      ctx.tiles.addLayer({ id: 'dbg-roads-z' + D.align, source: 'omt', zoom: D.align, range: 12000, maxTiles: 6,
        worker: { script: W, fn: 'dbg-roads' }, params: { lift: 2.5, width: 0.3, col: [3, 0.1, 0.05] }, onTile: mesh(aMat), onRemove: drop }); }
  } });
})();
