// B2 (Steel & Leather) procedural WebAudio cues for 2d12 Roll HUD, Damage Slam HUD, and Trigger Callouts.
// Zero external audio assets; respects twod12.combatSfx and Foundry's core.globalInterfaceVolume (matching impactfx.mjs).

const F = "twod12";
let audioCtx = null, sample = false;
/** v0.1.49: the first sign in window's samples sound even with this player's sounds off. */
export const sampling = on => { sample = !!on; };

function sfxEnabled() {
  if (sample) return true;
  try { return globalThis.game?.settings?.get?.(F, "combatSfx") !== false; }
  catch (e) { return true; }
}

export function interfaceVolume() {
  try {
    const v = Number(globalThis.game?.settings?.get?.("core", "globalInterfaceVolume"));
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.5;
  } catch (e) { return 0.5; }
}

function getCtx() {
  if (!sfxEnabled()) return null;
  const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!AC) return null;
  try {
    if (!audioCtx || audioCtx.state === "closed") audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume?.().catch(() => {});
    return audioCtx;
  } catch (e) { return null; }
}

function noiseBuf(c, sec, power = 2.4) {
  const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * sec)), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, power);
  return b;
}

function rimClick(c, master, { freq = 1700, q = 3.4, dur = 0.025, delay = 0, gain = 0.28 } = {}) {
  const t = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuf(c, dur, 3.0);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(bp); bp.connect(g); g.connect(master);
  src.start(t);
}

function drumHit(c, master, { f0 = 135, f1 = 48, dur = 0.17, delay = 0, gain = 0.46, snap = 0.12, snapHz = 1150 } = {}) {
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.55);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.02);

  if (snap > 0) {
    const n = c.createBufferSource();
    n.buffer = noiseBuf(c, 0.036, 2.6);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = snapHz; bp.Q.value = 1.3;
    const ng = c.createGain();
    ng.gain.setValueAtTime(snap, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.036);
    n.connect(bp); bp.connect(ng); ng.connect(master);
    n.start(t);
  }
}

/** Short, damped iron/anvil strike (inharmonic partials, zero hissy cymbal wash). */
function steelStrike(c, master, { base = 620, dur = 0.24, delay = 0, gain = 0.18 } = {}) {
  const t = c.currentTime + delay;
  const ratios = [1.0, 1.47, 2.13, 2.89];
  ratios.forEach((r, i) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(base * r, t);
    const d = dur / (1 + i * 0.45);
    g.gain.setValueAtTime(gain / (i + 1), t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + d + 0.01);
  });
  rimClick(c, master, { freq: base * 3.2, q: 2.2, dur: 0.02, delay, gain: gain * 0.85 });
}

/**
 * Play a B2 (Steel & Leather) procedural cue.
 * cue: "detach" | "merge" | "boon" | "bane" | "lock" | "explode" | "crit" | "slam" | "dmgTick" | "dmgExplode" | "dmgTotal" | "trigger"
 */
export function playRollCue(cue, { step = 0, pool = "body" } = {}) {
  const c = getCtx();
  if (!c) return;
  const vol = interfaceVolume() * 0.85;
  if (vol <= 0) return;

  try {
    const master = c.createGain();
    master.gain.value = vol;
    master.connect(c.destination);

    if (cue === "detach") {
      rimClick(c, master, { freq: 1750, gain: 0.28 });
    } else if (cue === "merge") {
      drumHit(c, master, { f0: 128, f1: 52, dur: 0.14, gain: 0.38, snap: 0.1 });
      rimClick(c, master, { freq: 1200, delay: 0.025, gain: 0.24 });
    } else if (cue === "boon") {
      rimClick(c, master, { freq: 1620 + Math.min(step, 5) * 170, gain: 0.27 });
    } else if (cue === "bane") {
      drumHit(c, master, { f0: 102, f1: 42, dur: 0.16, gain: 0.38, snap: 0.06 });
    } else if (cue === "lock") {
      rimClick(c, master, { freq: 2200, gain: 0.26 });
      steelStrike(c, master, { base: 860, dur: 0.14, delay: 0.09, gain: 0.2 });
      drumHit(c, master, { delay: 0.11, f0: 135, f1: 45, dur: 0.19, gain: 0.48, snap: 0.18 });
    } else if (cue === "explode") {
      steelStrike(c, master, { base: 740, dur: 0.3, gain: 0.22 });
      drumHit(c, master, { f0: 160, f1: 65, dur: 0.16, gain: 0.38, snap: 0.12 });
    } else if (cue === "crit") {
      drumHit(c, master, { delay: 0.0, f0: 135, f1: 54, dur: 0.15, gain: 0.42, snap: 0.16 });
      drumHit(c, master, { delay: 0.14, f0: 106, f1: 35, dur: 0.42, gain: 0.62, snap: 0.2 });
      steelStrike(c, master, { base: 420, dur: 0.52, delay: 0.14, gain: 0.24 });
    } else if (cue === "dmgTick" || cue === "slam") {
      // v0.0.718 (E2 Option A): crisp tally tick matching the calculation's rimClick family, pitch-stepped by pool
      // v0.0.725 (Lucas on v0.0.724: "I hear no damage dice sounds anymore"): the tick alone was too thin to hear under the 3D dice; each die
      // landing on its tile is a short wooden knock (a light, quick drum, far under v0.0.717's slam) with the tick on top
      const mind = pool === "mind" || pool === "resolve";
      drumHit(c, master, { f0: mind ? 210 : 165, f1: mind ? 120 : 90, dur: 0.07, gain: 0.34, snap: 0.14, snapHz: mind ? 2300 : 1700 });
      rimClick(c, master, { freq: (mind ? 2150 : 1380) + Math.min(step, 5) * (mind ? 140 : 130), q: mind ? 4.2 : 3.6, dur: mind ? 0.03 : 0.032, gain: 0.4 });
    } else if (cue === "dmgExplode") {
      drumHit(c, master, { f0: 190, f1: 100, dur: 0.08, gain: 0.36, snap: 0.16, snapHz: 2000 });
      rimClick(c, master, { freq: 1950, dur: 0.028, gain: 0.4 });
      rimClick(c, master, { freq: 2480, dur: 0.03, delay: 0.055, gain: 0.42 });
    } else if (cue === "dmgTotal") {
      drumHit(c, master, { f0: 150, f1: 70, dur: 0.12, gain: 0.4, snap: 0.14, snapHz: 1500 });
      rimClick(c, master, { freq: 1600, dur: 0.03, gain: 0.38 });
      rimClick(c, master, { freq: 2100, dur: 0.034, delay: 0.06, gain: 0.42 });
    } else if (cue === "trigger") {
      rimClick(c, master, { freq: 1850, dur: 0.022, gain: 0.24 });
      rimClick(c, master, { freq: 2350, dur: 0.024, delay: 0.055, gain: 0.26 });
    } else if (cue === "guardAbsorb") {
      rimClick(c, master, { freq: 2100, q: 4.0, dur: 0.026, gain: 0.22 });
    } else if (cue === "guardGain") {
      steelStrike(c, master, { base: 760, dur: 0.13, gain: 0.12 });
    } else if (cue === "healTick") {
      drumHit(c, master, { f0: 155, f1: 110, dur: 0.09, gain: 0.22, snap: 0.04, snapHz: 1400 });
    } else if (cue === "rxStep") {
      rimClick(c, master, { freq: 1900, q: 3.8, dur: 0.02, gain: 0.18 });
    } else if (cue === "turnTick") {
      rimClick(c, master, { freq: 1450, q: 3.0, dur: 0.022, gain: 0.14 });
    } else if (cue === "stateDrop") {
      drumHit(c, master, { f0: 110, f1: 44, dur: 0.16, gain: 0.28, snap: 0.05, snapHz: 950 });
    }
  } catch (e) { /* audio failure never breaks gameplay */ }
}

/** Shared WebAudio context for 2d12 cues (respects twod12.combatSfx; reused instead of spawning a new context per sound). */
export function sharedAudioContext() {
  return getCtx();
}
