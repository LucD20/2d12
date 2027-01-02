// What group G's recipes need on the bench (smoke.mjs) and _bench.mjs hasn't got. recipes-g.mjs loads it only there; it is not in dist.
// Loops that play (a clock, a picture that changes with it), labels that press their own box, sound whose way to the speakers is followed, Actor#reset.
import { El, Ev } from "./_bench-page.mjs";
let dressed = false;
export async function dress() {
  if (dressed) return; dressed = true;
  const P = El.prototype, isV = e => e.localName === "video", def = (k, get, set) => { const was = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(P, k, { configurable: true, get() { return isV(this) ? get.call(this) : was?.get?.call(this) ?? this[`_${k}`]; }, set(v) { if (isV(this) && set) set.call(this, v); else if (was?.set) was.set.call(this, v); else this[`_${k}`] = v; } }); };
  const now = v => (v._at === undefined ? v._was ?? 0 : ((v._was ?? 0) + (performance.now() - v._at) / 1000) % 6);
  def("paused", function () { return this._at === undefined; }); def("readyState", () => 4); def("duration", () => 6); def("videoWidth", () => 480); def("videoHeight", () => 240); def("error", () => null);
  def("currentTime", function () { return now(this); }, function (v) { this._was = v; if (this._at !== undefined) this._at = performance.now(); }); def("loop", function () { return this.hasAttribute("loop"); });
  P.play = async function () { this._at ??= performance.now(); }; P.pause = function () { if (this._at === undefined) return; this._was = now(this); this._at = undefined; };
  // a press on a label presses its box, as a browser does: the box changes, then says so
  const press = box => { if (box.disabled) return; if (box.type === "radio") { if (box.checked) return; for (const o of document.querySelectorAll(`input[name="${box.name}"]`)) o.checked = o === box; } else box.checked = !box.checked; box.dispatchEvent(new Ev("change")); };
  document.addEventListener("click", ev => { const t = ev.target, box = t?.localName === "input" ? t : t?.closest?.("label")?.querySelector("input"); if (box && ["checkbox", "radio"].includes(box.type)) press(box); });
  // Foundry's Actor#reset reads the creature again from its source
  Actor.prototype.reset ??= function () { this.prepare?.(); };
  // sound: each node knows where it goes; a source that starts is heard by what it reaches, by the volume on its way, for a tenth of a second
  const nodes = globalThis.AudioNode = class { constructor(ctx) { this.ctx = ctx; this.to = []; } connect(x) { this.to.push(x); return x; } disconnect() { this.to = []; } };
  const ramp = (v = 0) => ({ value: v, setValueAtTime(x) { this.value = Math.max(this.value === v ? 0 : this.value, x); }, linearRampToValueAtTime(x) { this.value = Math.max(this.value, x); }, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const heard = (n, by = 1, seen = new Set()) => { if (!n || seen.has(n)) return; seen.add(n); const v = by * (n.gain ? n.gain.value : 1); if (n.fftSize) n.last = { at: performance.now(), v }; for (const x of n.to ?? []) heard(x, v, new Set(seen)); };
  const make = (ctx, o) => Object.assign(new nodes(ctx), o), source = (ctx, o) => { const n = make(ctx, o); n.start = () => { heard(n); }; n.stop = () => {}; return n; };
  const RA = await import("../twod12/module/rollaudio.mjs"), before = RA.sharedAudioContext();
  globalThis.AudioContext = class { state = "running"; sampleRate = 44100; destination = make(this, {}); get currentTime() { return performance.now() / 1000; } resume() { return Promise.resolve(); } createBuffer(c, n) { return { getChannelData: () => new Float32Array(Math.min(n, 64)) }; }
    createGain() { return make(this, { gain: ramp(1) }); } createBiquadFilter() { return make(this, { frequency: ramp(), Q: ramp(), type: "" }); } createBufferSource() { return source(this, { buffer: null, playbackRate: ramp(1) }); } createOscillator() { return source(this, { frequency: ramp(), detune: ramp(), type: "" }); } createDynamicsCompressor() { return make(this, {}); }
    createAnalyser() { return make(this, { fftSize: 2048, getFloatTimeDomainData(b) { b.fill(this.last && performance.now() - this.last.at < 100 ? this.last.v : 0); } }); } };  if (before) before.state = "closed";   // the system makes its next one from the class above
  game.settings.register("core", "globalInterfaceVolume", { scope: "client", type: Number, default: 0.5 });
  // the scene controls have Foundry's own classes, so the system's style reaches them
  for (const b of document.querySelectorAll("#scene-controls button")) b.className = "control ui-control tool icon";
}
