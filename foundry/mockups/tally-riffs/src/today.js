/* Today's sounds ("Steel & Leather"): the cue list of module/rollaudio.mjs playRollCue, with the same numbers.
   Here it plays into a node of this page (out) and not straight to the speakers; Foundry's interface volume is the page's slider. */
const TODAY = (() => {
  function noiseBuf(c, sec, power = 2.4) {
    const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * sec)), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, power);
    return b;
  }
  function rimClick(c, out, { freq = 1700, q = 3.4, dur = 0.025, delay = 0, gain = 0.28 } = {}) {
    const t = c.currentTime + delay, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noiseBuf(c, dur, 3.0);
    bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(out); src.start(t);
  }
  function drumHit(c, out, { f0 = 135, f1 = 48, dur = 0.17, delay = 0, gain = 0.46, snap = 0.12, snapHz = 1150 } = {}) {
    const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.55);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
    if (snap > 0) {
      const n = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
      n.buffer = noiseBuf(c, 0.036, 2.6);
      bp.type = "bandpass"; bp.frequency.value = snapHz; bp.Q.value = 1.3;
      ng.gain.setValueAtTime(snap, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.036);
      n.connect(bp); bp.connect(ng); ng.connect(out); n.start(t);
    }
  }
  function steelStrike(c, out, { base = 620, dur = 0.24, delay = 0, gain = 0.18 } = {}) {
    const t = c.currentTime + delay;
    [1.0, 1.47, 2.13, 2.89].forEach((r, i) => {
      const o = c.createOscillator(), g = c.createGain(), d = dur / (1 + i * 0.45);
      o.type = "triangle"; o.frequency.setValueAtTime(base * r, t);
      g.gain.setValueAtTime(gain / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.0005, t + d);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.01);
    });
    rimClick(c, out, { freq: base * 3.2, q: 2.2, dur: 0.02, delay, gain: gain * 0.85 });
  }
  function play(c, out, cue, { step = 0, pool = "body" } = {}) {
    const master = c.createGain(); master.gain.value = 0.85; master.connect(out);
    if (cue === "detach") rimClick(c, master, { freq: 1750, gain: 0.28 });
    else if (cue === "merge") { drumHit(c, master, { f0: 128, f1: 52, dur: 0.14, gain: 0.38, snap: 0.1 }); rimClick(c, master, { freq: 1200, delay: 0.025, gain: 0.24 }); }
    else if (cue === "boon") rimClick(c, master, { freq: 1620 + Math.min(step, 5) * 170, gain: 0.27 });
    else if (cue === "bane") drumHit(c, master, { f0: 102, f1: 42, dur: 0.16, gain: 0.38, snap: 0.06 });
    else if (cue === "explode") { steelStrike(c, master, { base: 740, dur: 0.3, gain: 0.22 }); drumHit(c, master, { f0: 160, f1: 65, dur: 0.16, gain: 0.38, snap: 0.12 }); }
    else if (cue === "crit") {
      drumHit(c, master, { delay: 0.0, f0: 135, f1: 54, dur: 0.15, gain: 0.42, snap: 0.16 });
      drumHit(c, master, { delay: 0.14, f0: 106, f1: 35, dur: 0.42, gain: 0.62, snap: 0.2 });
      steelStrike(c, master, { base: 420, dur: 0.52, delay: 0.14, gain: 0.24 });
    } else if (cue === "dmgTick") {
      const mind = pool === "mind" || pool === "resolve";
      drumHit(c, master, { f0: mind ? 210 : 165, f1: mind ? 120 : 90, dur: 0.07, gain: 0.34, snap: 0.14, snapHz: mind ? 2300 : 1700 });
      rimClick(c, master, { freq: (mind ? 2150 : 1380) + Math.min(step, 5) * (mind ? 140 : 130), q: mind ? 4.2 : 3.6, dur: mind ? 0.03 : 0.032, gain: 0.4 });
    } else if (cue === "dmgTotal") {
      drumHit(c, master, { f0: 150, f1: 70, dur: 0.12, gain: 0.4, snap: 0.14, snapHz: 1500 });
      rimClick(c, master, { freq: 1600, dur: 0.03, gain: 0.38 });
      rimClick(c, master, { freq: 2100, dur: 0.034, delay: 0.06, gain: 0.42 });
    }
  }
  return { play };
})();
