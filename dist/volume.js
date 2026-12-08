const Q = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
class Y {
  constructor() {
    this.pending = /* @__PURE__ */ new Map(), this.subscribers = /* @__PURE__ */ new Map(), this.handleMessage = (e) => {
      const t = e.data;
      if (!(!t || typeof t != "object")) {
        if (t.kind === "response") {
          this.handleResponse(t);
          return;
        }
        t.kind === "push" && this.handlePush(t);
      }
    }, self.addEventListener("message", this.handleMessage);
  }
  call(e, t) {
    const s = Q(), n = { kind: "request", id: s, method: e, params: t };
    return new Promise((a, c) => {
      this.pending.set(s, { resolve: a, reject: c }), self.postMessage(n);
    });
  }
  emit(e, t) {
    const s = { kind: "event", method: e, params: t };
    self.postMessage(s);
  }
  subscribe(e, t) {
    let s = this.subscribers.get(e);
    return s || (s = /* @__PURE__ */ new Set(), this.subscribers.set(e, s)), s.add(t), () => {
      s?.delete(t);
    };
  }
  handleResponse(e) {
    const t = this.pending.get(e.id);
    t && (this.pending.delete(e.id), e.ok ? t.resolve(e.result) : t.reject(new Error(e.error ?? "RPC call failed.")));
  }
  handlePush(e) {
    const t = this.subscribers.get(e.channel);
    if (t?.size)
      for (const s of [...t])
        s(e.payload);
  }
}
let S = null;
const Z = () => (S || (S = new Y()), S), ee = (i) => String(i ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), N = /* @__PURE__ */ new Set(), R = (i, e) => {
  try {
    return i.run(e);
  } catch (t) {
    return N.has(i.source) || (N.add(i.source), console.warn(`[DisplayDuck] Template expression failed: {{ ${i.source} }}`, t)), "";
  }
}, _ = (i, e) => {
  let t = "";
  for (const s of i) {
    if (s.type === "text") {
      t += s.value;
      continue;
    }
    if (s.type === "expr") {
      t += ee(R(s, e));
      continue;
    }
    if (s.type === "if") {
      R(s, e) && (t += _(s.children, e));
      continue;
    }
    const n = R(s, e);
    if (Array.isArray(n))
      for (const a of n) {
        const c = Object.create(e);
        c.__item = a, t += _(s.children, c);
      }
  }
  return t;
}, te = (i, e) => _(i, e), ie = (i) => {
  if (typeof i != "function")
    return !1;
  const e = i;
  return e._isSignal === !0 && typeof e.set == "function" && typeof e.subscribe == "function";
}, se = (i) => {
  let e = i;
  const t = /* @__PURE__ */ new Set(), s = (() => e);
  return s._isSignal = !0, s.set = (n) => {
    if (!Object.is(e, n)) {
      e = n;
      for (const a of t)
        a(e);
    }
  }, s.update = (n) => {
    s.set(n(e));
  }, s.subscribe = (n) => (t.add(n), () => t.delete(n)), s;
}, re = /* @__PURE__ */ new Set([
  // Worker/message-channel plumbing the RPC layer itself needs.
  "self",
  "postMessage",
  "addEventListener",
  "removeEventListener",
  "dispatchEvent",
  "onmessage",
  "onmessageerror",
  "onerror",
  "onunhandledrejection",
  "onrejectionhandled",
  "name",
  "close",
  // Timers / scheduling.
  "setTimeout",
  "clearTimeout",
  "setInterval",
  "clearInterval",
  "queueMicrotask",
  // Pure computation / encoding -- no network, no storage, no cross-context reach.
  "crypto",
  "Crypto",
  "CryptoKey",
  "SubtleCrypto",
  "TextEncoder",
  "TextDecoder",
  "structuredClone",
  "atob",
  "btoa",
  "URL",
  "URLSearchParams",
  "AbortController",
  "AbortSignal",
  // Pure string -> detached-tree parsing, no network/storage/rendering side
  // effects (parsed <script> tags are inert) -- safe to keep in a worker.
  "DOMParser",
  "XMLSerializer",
  "console",
  "performance",
  "Performance",
  "PerformanceEntry",
  "PerformanceMark",
  "PerformanceMeasure",
  // Standard ECMAScript built-ins.
  "Object",
  "Array",
  "Function",
  "Boolean",
  "Symbol",
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
  "AggregateError",
  "Number",
  "BigInt",
  "Math",
  "Date",
  "String",
  "RegExp",
  "JSON",
  "Promise",
  "Proxy",
  "Reflect",
  "Map",
  "Set",
  "WeakMap",
  "WeakSet",
  "WeakRef",
  "FinalizationRegistry",
  "ArrayBuffer",
  "SharedArrayBuffer",
  "DataView",
  "Int8Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "Int16Array",
  "Uint16Array",
  "Int32Array",
  "Uint32Array",
  "Float32Array",
  "Float64Array",
  "BigInt64Array",
  "BigUint64Array",
  "globalThis",
  "undefined",
  "NaN",
  "Infinity",
  "parseInt",
  "parseFloat",
  "isNaN",
  "isFinite",
  "encodeURIComponent",
  "decodeURIComponent",
  "encodeURI",
  "decodeURI"
]), ne = () => {
  const i = self;
  for (const e of Object.getOwnPropertyNames(i))
    if (!re.has(e))
      try {
        delete i[e];
      } catch {
      }
};
ne();
const oe = (i, e) => {
  const t = [];
  for (const s of Object.keys(i)) {
    const n = i[s];
    ie(n) && t.push(n.subscribe(() => e()));
  }
  return () => {
    for (const s of t)
      s();
  };
}, ae = (i, e) => new Proxy(
  { payload: e },
  {
    get(t, s) {
      if (typeof s != "string")
        return;
      if (s in t)
        return t[s];
      const n = i[s];
      return typeof n == "function" ? n.bind(i) : n;
    },
    has(t, s) {
      return typeof s != "string" ? !1 : s in t || s in i;
    }
  }
), V = "{{ASSETS}}", le = /\{\{pack-install-path\}\}\/([^"')\s]+)/g, T = (i, e) => {
  const t = e.trim().replace(/^\.\/+/, "").replace(/^\/+/, "");
  return !i || !t ? e : `${i.replace(/\/+$/, "")}/${t}`;
}, U = (i, e) => {
  if (!e)
    return i;
  let t = i;
  return t.includes(V) && (t = t.replaceAll(V, e)), t.replace(le, (s, n) => T(e, n));
};
class ce {
  constructor(e, t) {
    this.rpc = e, this.selector = t;
  }
  setText(e) {
    this.rpc.emit("dom.setText", { selector: this.selector, text: e });
  }
  setAttribute(e, t) {
    this.rpc.emit("dom.setAttribute", { selector: this.selector, name: e, value: t });
  }
  removeAttribute(e) {
    this.rpc.emit("dom.removeAttribute", { selector: this.selector, name: e });
  }
  setStyle(e, t) {
    this.rpc.emit("dom.setStyle", { selector: this.selector, property: e, value: t });
  }
  addClass(...e) {
    this.rpc.emit("dom.addClass", { selector: this.selector, names: e });
  }
  removeClass(...e) {
    this.rpc.emit("dom.removeClass", { selector: this.selector, names: e });
  }
  toggleClass(e, t) {
    this.rpc.emit("dom.toggleClass", { selector: this.selector, name: e, on: t });
  }
  async getRect() {
    return this.rpc.call("dom.getRect", { selector: this.selector });
  }
}
let de = class {
  get config() {
    return this._getConfig();
  }
  /** The full payload the host mounted this widget with (id, name,
   * directory, configuredWidgetId, config) -- most packs only need
   * `config`, but this is available for cases that need the widget's own
   * identity, e.g. distinguishing which manifest entry a shared bundle is
   * running as. */
  get payload() {
    return this._getPayload();
  }
  on(e, t, s) {
    return this._onRegister(e, t, s);
  }
  /** Pushed by the host's real ResizeObserver on the mount element -- a
   * worker can't do a synchronous getBoundingClientRect() read cheaply
   * (every read would be a round-trip), so this is push, not pull. */
  onResize(e) {
    return this._onResizeRegister(e);
  }
  /** Internal: called once by createWidgetClass() right after construction. */
  _attach(e) {
    this.dom = e.dom, this.assets = e.assets, this.network = e.network, this.media = e.media, this.audio = e.audio, this.metrics = e.metrics, this.storage = e.storage, this.permissions = e.permissions, this.app = e.app, this._getConfig = e.getConfig, this._getPayload = e.getPayload, this._onRegister = e.onRegister, this._onResizeRegister = e.onResizeRegister;
  }
};
const ue = (i, e) => {
  const t = Z();
  let s = null, n = {}, a = {}, c = "", k = [], A = [], p = !1, f = !1, M = () => {
  };
  const y = /* @__PURE__ */ new Map();
  let E = null;
  const F = (r, o, l) => {
    let d = y.get(r);
    d || (d = /* @__PURE__ */ new Map(), y.set(r, d));
    let u = d.get(o);
    return u || (u = /* @__PURE__ */ new Set(), d.set(o, u), t.emit("on.register", { eventName: r, selector: o })), u.add(l), E ??= t.subscribe("dom-event", (D) => {
      const h = D, g = y.get(h.eventName)?.get(h.selector);
      if (g)
        for (const X of [...g])
          X(h);
    }), () => {
      u?.delete(l);
    };
  }, b = /* @__PURE__ */ new Set();
  let P = null;
  const j = (r) => (b.add(r), P ??= t.subscribe("resize", (o) => {
    const l = o;
    for (const d of [...b])
      d(l);
  }), () => {
    b.delete(r);
  }), L = {
    fetch: (r) => t.call("network.fetch", { url: r }),
    fetchAsDataUrl: (r) => t.call("network.fetchAsDataUrl", { url: r }),
    checkIframeEmbeddable: (r) => t.call("app.checkIframeEmbeddable", { url: r }),
    request: (r, o) => t.call("network.request", {
      url: r,
      method: o?.method ?? "GET",
      headers: o?.headers,
      body: o?.body
    })
  }, q = {
    get: (r) => t.call("storage.get", { key: r }),
    set: (r, o) => t.call("storage.set", { key: r, value: o }),
    remove: (r) => t.call("storage.remove", { key: r })
  }, w = /* @__PURE__ */ new Map();
  let z = null;
  const H = {
    playHls: (r) => t.call("media.playHls", { url: r }),
    stop: () => t.call("media.stop"),
    setVolume: (r) => t.call("media.setVolume", { volume: r }),
    setMuted: (r) => t.call("media.setMuted", { muted: r }),
    on: (r, o) => {
      let l = w.get(r);
      return l || (l = /* @__PURE__ */ new Set(), w.set(r, l)), l.add(o), z ??= t.subscribe("media-event", (d) => {
        const { eventName: u, detail: D } = d, h = w.get(u);
        if (h)
          for (const g of [...h])
            g(D);
      }), () => {
        l?.delete(o);
      };
    }
  }, W = {
    listDevices: (r) => t.call("audio.listDevices", { vendor: r }),
    setVolume: (r, o, l) => t.call("audio.setVolume", { vendor: r, deviceId: o, volumePercent: l }),
    setMuted: (r, o, l) => t.call("audio.setMuted", { vendor: r, deviceId: o, muted: l })
  };
  let C = null, v = null;
  const B = {
    subscribe: (r, o) => (v = o, C ??= t.subscribe("metrics-update", (l) => {
      v?.(l);
    }), t.call("metrics.subscribe", { intervalMs: r }), () => {
      v = null, t.call("metrics.unsubscribe").catch(() => {
      });
    })
  }, O = {
    has: (r) => k.includes(r),
    get requested() {
      return A;
    }
  }, $ = {
    setLoading: (r) => t.emit("app.setLoading", { loading: r }),
    focusView: () => t.call("app.focusView"),
    setRequireFocus: (r) => t.call("app.setRequireFocus", { required: r }),
    isViewFocused: () => t.call("app.isViewFocused"),
    switchView: (r) => t.call("app.switchView", { viewNumber: r })
  }, G = {
    query: (r) => new ce(t, r)
  }, K = {
    resolve: (r) => T(c, r)
  }, x = () => {
    if (p = !1, !s || f)
      return;
    const r = ae(s, n), o = U(te(e.template, r), c), l = U(e.styles, c);
    t.emit("render", { html: o, styles: l }), s.afterRender?.();
  }, J = () => {
    p || f || (p = !0, queueMicrotask(() => {
      !f && p && x();
    }));
  };
  t.subscribe("init", (r) => {
    const o = r;
    n = o.payload ?? {}, a = o.config ?? {}, c = o.assetsBaseUrl ?? "", k = o.grantedPermissions ?? [], A = o.requestedPermissions ?? [], s = new i(), s._attach({
      dom: G,
      assets: K,
      network: L,
      media: H,
      audio: W,
      metrics: B,
      storage: q,
      permissions: O,
      app: $,
      getConfig: () => a,
      getPayload: () => n,
      onRegister: F,
      onResizeRegister: j
    }), M = oe(s, J), s.onInit?.(), x();
  }), t.subscribe("payload-update", (r) => {
    const o = r;
    n = o.payload ?? {}, a = o.config ?? {}, s?.onUpdate?.(n), x();
  }), t.subscribe("destroy", () => {
    f = !0, p = !1, M(), E?.(), P?.(), z?.(), C?.(), v && (v = null, t.call("metrics.unsubscribe").catch(() => {
    })), s?.onDestroy?.();
  }), t.emit("ready");
};
let he = class extends de {
  constructor() {
    super(...arguments), this.audioDevices = se([]), this.latestDevices = [], this.pollTimer = null, this.previousConfig = {};
  }
  onInit() {
    this.previousConfig = this.config, this.on("input", "[data-volume-device-id]", (e) => {
      const t = e.dataset.volumeDeviceId ?? "";
      this.setVolume(t, e.value ?? "0");
    }), this.on("click", "[data-mute-device-id]", (e) => {
      this.toggleMute(e.dataset.muteDeviceId ?? "");
    }), this.refreshDevices(), this.pollTimer = setInterval(() => {
      this.refreshDevices();
    }, 1e3);
  }
  onUpdate() {
    const e = this.previousConfig, t = this.config;
    this.previousConfig = t, e.vendor !== t.vendor || e.orientation !== t.orientation || e.regexFilter !== t.regexFilter ? this.refreshDevices() : this.setDevices(this.latestDevices);
  }
  onDestroy() {
    this.pollTimer !== null && clearInterval(this.pollTimer);
  }
  async refreshDevices() {
    try {
      const e = await this.audio.listDevices(this.getVendor());
      this.setDevices(e);
    } catch (e) {
      console.error("[DisplayDuck Volume] failed to load audio devices", e), this.audioDevices.set([]);
    }
  }
  setVolume(e, t) {
    if (!e) return;
    const s = typeof t == "string" ? Number.parseInt(t, 10) : t, n = Number.isFinite(s) ? Math.max(0, Math.min(100, Math.round(s))) : 0;
    this.audioDevices.update((a) => a.map((c) => c.id === e ? { ...c, volumePercent: n } : c)), this.audio.setVolume(this.getVendor(), e, n).catch((a) => {
      console.error(`[DisplayDuck Volume] failed to set volume for ${e}`, a), this.refreshDevices();
    });
  }
  async toggleMute(e) {
    const t = this.audioDevices().find((n) => n.id === e);
    if (!t) return;
    const s = !t.isMuted;
    this.audioDevices.update((n) => n.map((a) => a.id === e ? { ...a, isMuted: s } : a));
    try {
      await this.audio.setMuted(this.getVendor(), e, s);
    } catch (n) {
      console.error(`[DisplayDuck Volume] failed to toggle mute for ${e}`, n), this.refreshDevices();
    }
  }
  setDevices(e) {
    this.latestDevices = e;
    const t = this.isMixerVendor() ? null : this.getDeviceRegexFilter(), s = e.filter((n) => this.matchesDeviceFilter(n?.name, t)).map((n) => {
      const a = this.getDisplayDeviceName(n?.name, t), c = this.splitDisplayName(a);
      return {
        id: String(n?.id ?? ""),
        name: a,
        displayName: c.displayName,
        nameBadge: c.badge,
        volumePercent: Number.isFinite(n?.volumePercent) ? Number(n.volumePercent) : 0,
        isMuted: !!n?.isMuted
      };
    }).filter((n) => n.id.length > 0);
    this.audioDevices.set(s);
  }
  getDeviceRegexFilter() {
    const e = String(this.config.regexFilter ?? "").trim();
    if (!e) return null;
    try {
      return new RegExp(e, "i");
    } catch (t) {
      return console.warn(`[DisplayDuck Volume] invalid device regex: ${e}`, t), null;
    }
  }
  matchesDeviceFilter(e, t) {
    return !t || t.test(String(e ?? ""));
  }
  getDisplayDeviceName(e, t) {
    const s = String(e ?? "").trim();
    return !s || !t ? s : s.replace(new RegExp(t.source, "gi"), "").replace(/\s{2,}/g, " ").replace(/^[\s\-:|–—]+|[\s\-:|–—]+$/g, "").trim() || s;
  }
  splitDisplayName(e) {
    const t = e.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
    return t ? { displayName: t[1].trim() || e, badge: t[2].trim() || null } : { displayName: e, badge: null };
  }
  getVendor() {
    return String(this.config.vendor ?? "System").trim();
  }
  isMixerVendor() {
    return this.getVendor().toLowerCase() === "mixer";
  }
};
const m = (i, e) => e in i ? i : globalThis, me = [
  { type: "text", value: `<div class="d-flex h-100 w-100">
  ` },
  { type: "if", source: "audioDevices().length > 0", run: (i) => m(i, "audioDevices").audioDevices().length > 0, children: [
    { type: "text", value: `
    <div class="d-flex audio-devices h-100 layout-` },
    { type: "expr", source: "config.orientation || 'vertical'", run: (i) => m(i, "config").config.orientation || "vertical" },
    { type: "text", value: `">
      ` },
    { type: "each", source: "audioDevices()", run: (i) => m(i, "audioDevices").audioDevices(), children: [
      { type: "text", value: `
        <div class="audio-device d-flex">
          <div class="volume-wrapper ` },
      { type: "expr", source: "config.orientation === 'vertical' ? 'order-2' : ''", run: (i) => m(i, "config").config.orientation === "vertical" ? "order-2" : "" },
      { type: "text", value: `">
            <div class="volume">
              <input type="range" min="0" max="100" data-block-view-swipe="true"
                data-volume-device-id="` },
      { type: "expr", source: "this.id", run: (i) => i.__item.id },
      { type: "text", value: '" value="' },
      { type: "expr", source: "this.volumePercent", run: (i) => i.__item.volumePercent },
      { type: "text", value: `" />
            </div>
          </div>
          <div class="details ` },
      { type: "expr", source: "config.orientation === 'vertical' ? 'order-1' : ''", run: (i) => m(i, "config").config.orientation === "vertical" ? "order-1" : "" },
      { type: "text", value: `">
            <div class="buttons">
              <div class="btn-group" role="group">
                <button class="btn btn-secondary mute-btn" data-mute-device-id="` },
      { type: "expr", source: "this.id", run: (i) => i.__item.id },
      { type: "text", value: `">
                  ` },
      { type: "if", source: "this.isMuted", run: (i) => i.__item.isMuted, children: [
        { type: "text", value: '<i class="fas fa-volume-mute"></i>' }
      ] },
      { type: "text", value: `
                  ` },
      { type: "if", source: "!this.isMuted", run: (i) => !i.__item.isMuted, children: [
        { type: "text", value: '<i class="fas fa-volume-up"></i>' }
      ] },
      { type: "text", value: `
                </button>
              </div>
            </div>
            <div class="name" data-device-id="` },
      { type: "expr", source: "this.id", run: (i) => i.__item.id },
      { type: "text", value: `">
              <span class="name-text">` },
      { type: "expr", source: "this.displayName || this.name", run: (i) => i.__item.displayName || i.__item.name },
      { type: "text", value: `</span>
              ` },
      { type: "if", source: "this.nameBadge", run: (i) => i.__item.nameBadge, children: [
        { type: "text", value: `
                <div class="badge text-bg-primary sublabel name-badge">
                  ` },
        { type: "expr", source: "this.nameBadge", run: (i) => i.__item.nameBadge },
        { type: "text", value: `
                </div>
              ` }
      ] },
      { type: "text", value: `
            </div>
          </div>
        </div>
      ` }
    ] },
    { type: "text", value: `
    </div>
  ` }
  ] },
  { type: "text", value: `
  ` },
  { type: "if", source: "audioDevices().length === 0", run: (i) => m(i, "audioDevices").audioDevices().length === 0, children: [
    { type: "text", value: `
    <div class="no-audio-devices">No audio output devices found.</div>
  ` }
  ] },
  { type: "text", value: `
</div>
` }
], pe = ".audio-devices{--device-min-width: 150px;--device-width: clamp(var(--device-min-width), calc(var(--host-width) / 6), 200px);overflow-y:auto;font-size:clamp(24px,var(--device-width) / 5,200px)}.audio-devices.layout-horizontal{overflow-y:hidden;justify-content:start}.audio-devices.layout-horizontal .audio-device{flex-direction:column;justify-content:center;width:var(--device-width);max-width:var(--device-width);min-width:var(--device-min-width);height:var(--host-height)}.audio-devices.layout-horizontal .audio-device .volume-wrapper{display:flex;justify-content:center;width:100%;flex-grow:1;overflow:hidden}.audio-devices.layout-horizontal .audio-device .volume{position:relative;overflow:hidden;width:calc(var(--device-width) / 3);height:80%}.audio-devices.layout-horizontal .audio-device .details{display:flex;align-items:center;flex-direction:column;font-size:.8em;max-width:100%}.audio-devices.layout-horizontal .audio-device .name{text-align:center;max-width:80%}.audio-devices.layout-vertical{flex-direction:column;width:100%;padding:.5em}.audio-devices.layout-vertical .audio-device{flex-direction:column;justify-content:center;min-height:4.5em}.audio-devices.layout-vertical .details{display:flex;flex-direction:row;align-items:center;justify-content:start;margin-bottom:.5em}.audio-devices.layout-vertical .buttons,.audio-devices.layout-vertical .name{margin-right:.5em}.audio-devices.layout-vertical .name{display:flex;flex:1;min-width:0;align-items:center;justify-content:space-between;overflow:hidden;white-space:nowrap;text-transform:capitalize}.audio-devices.layout-vertical .name-text{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}.audio-devices.layout-vertical .volume-wrapper{flex-grow:1}.audio-devices.layout-vertical .volume{height:2em;width:100%}.audio-devices .volume-wrapper{position:relative}.audio-devices .volume input[type=range]{-webkit-appearance:none;display:block;width:100%;height:100%;margin:0;padding:0;border:0;border-radius:.35em;overflow:hidden;background:#fff3;cursor:row-resize}.audio-devices .layout-horizontal .volume input[type=range]{width:calc(var(--host-height) * .8);height:calc(var(--device-width) / 3);transform:translate(-50%,-50%) rotate(-90deg);position:absolute;top:50%;left:50%;cursor:ns-resize}.audio-devices input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:0;box-shadow:-80rem 0 0 80rem #fff6}.audio-devices .details .btn{font-size:1em}.audio-devices .name-badge{flex-shrink:0}.audio-devices .no-audio-devices{display:flex;align-items:center;justify-content:center;width:100%;height:100%;opacity:.75}", I = ue(he, { template: me, styles: pe }), ve = I, ye = { DisplayDuckWidget: I, Widget: ve };
export {
  I as DisplayDuckWidget,
  ve as Widget,
  ye as default
};
