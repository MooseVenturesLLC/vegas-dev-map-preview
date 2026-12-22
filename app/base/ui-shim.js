/* The two MapLibre classes app/ui/ui.js uses (LngLatBounds, LngLat), for pages on the Guide's engine where MapLibre is not loaded.
   ctx.map (app/engine/core-guide.js) accepts these, plain [lng, lat] arrays and [[w, s], [e, n]] bounds. */
(function () {
  'use strict';
  if (window.maplibregl) return;
  function LngLat(lng, lat) { this.lng = +lng; this.lat = +lat; }
  LngLat.prototype.toArray = function () { return [this.lng, this.lat]; };
  LngLat.convert = function (a) { return a instanceof LngLat ? a : Array.isArray(a) ? new LngLat(a[0], a[1]) : new LngLat(a.lng != null ? a.lng : a.lon, a.lat); };
  function LngLatBounds(sw, ne) { this._sw = null; this._ne = null; if (sw) this.extend(sw); if (ne) this.extend(ne); }
  LngLatBounds.prototype.extend = function (p) {
    if (p instanceof LngLatBounds) { if (p._sw) { this.extend(p._sw); this.extend(p._ne); } return this; }
    if (Array.isArray(p) && Array.isArray(p[0])) { this.extend(p[0]); return this.extend(p[1]); }
    var q = LngLat.convert(p);
    if (!this._sw) { this._sw = new LngLat(q.lng, q.lat); this._ne = new LngLat(q.lng, q.lat); }
    else { this._sw.lng = Math.min(this._sw.lng, q.lng); this._sw.lat = Math.min(this._sw.lat, q.lat); this._ne.lng = Math.max(this._ne.lng, q.lng); this._ne.lat = Math.max(this._ne.lat, q.lat); }
    return this;
  };
  LngLatBounds.prototype.getCenter = function () { return new LngLat((this._sw.lng + this._ne.lng) / 2, (this._sw.lat + this._ne.lat) / 2); };
  LngLatBounds.prototype.getSouthWest = function () { return this._sw; };
  LngLatBounds.prototype.getNorthEast = function () { return this._ne; };
  LngLatBounds.prototype.isEmpty = function () { return !this._sw; };
  LngLatBounds.prototype.toArray = function () { return [this._sw.toArray(), this._ne.toArray()]; };
  window.maplibregl = { LngLat: LngLat, LngLatBounds: LngLatBounds, shim: true };
})();
