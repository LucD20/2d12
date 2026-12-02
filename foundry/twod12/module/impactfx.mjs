// v0.0.604: Codex-style procedural collision & hit feel (zero external audio/video assets).
//   - Wall Slam: fast lunge -> wall overshoot + squash/recoil bounce + directional dust & stone chips + 120ms micro-shake + layered stone crash.
//   - Creature Slam: jolt + recoil on both colliding tokens + dust puff + lighter impact crunch.
//   - Hit Slash: brief directional slash + 5px token recoil jolt + 180ms rim flash + single crisp slash/cut sound for all damage.
//   - Heal Swell: organic warm breathy air swell + damped wooden harp fifth.
// Respects Foundry's core.globalInterfaceVolume, client setting "combatSfx", and mapmark.mjs motionOn().
import { motionOn, Z, addOnTop } from "./mapmark.mjs";

const F = "twod12";
const SOCKET = "system.twod12";
let audioCtx = null;

export const sfxOn = () => {
  try { return globalThis.game?.settings?.get?.(F, "combatSfx") !== false; }
  catch (e) { return true; }
};

function interfaceVol() {
  try {
    const v = Number(globalThis.game?.settings?.get?.("core", "globalInterfaceVolume"));
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.5;
  } catch (e) { return 0.5; }
}

function getAudio() {
  if (!sfxOn()) return null;
  const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!AC) return null;
  try {
    if (!audioCtx || audioCtx.state === "closed") audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume?.().catch(() => {});
    return audioCtx;
  } catch (e) { return null; }
}

function makeNoiseBuf(ac, sec, power = 1.8) {
  const buf = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * sec)), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, power);
  return buf;
}

/** Realistic layered stone crash (heavy = wall slam with falling pebbles; light = creature slam / crit weight). */
export function playStoneCrash(heavy = true) {
  const ac = getAudio();
  if (!ac) return;
  const vol = interfaceVol();
  if (vol <= 0) return;
  const now = ac.currentTime;
  const master = ac.createGain();
  master.gain.value = vol;
  master.connect(ac.destination);

  // 1. Brief sub-bass impact impulse
  const osc = ac.createOscillator(), og = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(heavy ? 78 : 95, now);
  osc.frequency.exponentialRampToValueAtTime(24, now + 0.11);
  og.gain.setValueAtTime(heavy ? 0.55 : 0.35, now);
  og.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  osc.connect(og); og.connect(master);
  osc.start(now); osc.stop(now + 0.13);

  // 2. Bandpass mid-low rock crunch
  const n1 = ac.createBufferSource();
  n1.buffer = makeNoiseBuf(ac, heavy ? 0.24 : 0.14, 1.9);
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass"; bp.frequency.setValueAtTime(heavy ? 420 : 580, now); bp.Q.value = 0.7;
  const g1 = ac.createGain();
  g1.gain.setValueAtTime(heavy ? 0.72 : 0.45, now);
  g1.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.24 : 0.14));
  n1.connect(bp); bp.connect(g1); g1.connect(master);
  n1.start(now);

  // 3. Sharp stone crack transient
  const n2 = ac.createBufferSource();
  n2.buffer = makeNoiseBuf(ac, 0.045, 2.8);
  const hp = ac.createBiquadFilter();
  hp.type = "highpass"; hp.frequency.value = 1400;
  const g2 = ac.createGain();
  g2.gain.setValueAtTime(heavy ? 0.45 : 0.25, now);
  g2.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  n2.connect(hp); hp.connect(g2); g2.connect(master);
  n2.start(now);

  // 4. Staggered falling pebbles (wall slam only)
  if (heavy) {
    [0.055, 0.105, 0.165].forEach((delay, idx) => {
      const p = ac.createBufferSource();
      p.buffer = makeNoiseBuf(ac, 0.025, 3.2);
      const f = ac.createBiquadFilter();
      f.type = "bandpass"; f.frequency.value = 1800 + idx * 550; f.Q.value = 2.2;
      const pg = ac.createGain();
      pg.gain.setValueAtTime(0.16 - idx * 0.035, now + delay);
      pg.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.025);
      p.connect(f); f.connect(pg); pg.connect(master);
      p.start(now + delay);
    });
  }
}

/**
 * v0.0.613 (playtest 24, I6: "The taking damage noise is too subtle, and it needs a few different variations"; the audition page
 * foundry/mockups/pt24/sound, set B "the cut with weight", Lucas's pick): five variants, each a low body (a sine falling in pitch and a quieter
 * partial), the cut (bandpassed noise sweeping down) and a click at the start; one picked at random per hit, never the one just before, and each
 * play shifts the pitch by up to 3% and the loudness by up to 5%. HIT_GAIN tunes them all at once. A Critical: longer and lower, plus the stone crash.
 */
export const HIT_GAIN = 1;
export const HIT_SET = [
  { id: "B1", body: { f0: 150, f1: 62, gain: 0.50, dur: 0.11 }, noise: { f0: 2600, f1: 520, q: 1.1, gain: 0.55, dur: 0.13 }, click: { hp: 3000, gain: 0.22, dur: 0.012 } },
  { id: "B2", body: { f0: 175, f1: 70, gain: 0.45, dur: 0.09 }, noise: { f0: 3200, f1: 700, q: 1.4, gain: 0.50, dur: 0.11 }, click: { hp: 3400, gain: 0.24, dur: 0.010 } },
  { id: "B3", body: { f0: 128, f1: 52, gain: 0.55, dur: 0.14 }, noise: { f0: 2100, f1: 420, q: 0.9, gain: 0.58, dur: 0.17 }, click: { hp: 2600, gain: 0.20, dur: 0.014 } },
  { id: "B4", body: { f0: 160, f1: 58, gain: 0.42, dur: 0.12 }, noise: { f0: 2800, f1: 900, q: 1.8, gain: 0.62, dur: 0.15 }, click: { hp: 3000, gain: 0.22, dur: 0.012 } },
  { id: "B5", body: { f0: 115, f1: 46, gain: 0.58, dur: 0.18 }, noise: { f0: 1800, f1: 380, q: 1.0, gain: 0.60, dur: 0.21 }, click: { hp: 2400, gain: 0.20, dur: 0.016 } }
];
const hitMemo = { last: -1 };
/** Pure (rnd injectable): the index of the next variant, never `memo.last` again when there is more than one. */
export function pickVariant(n, memo = hitMemo, rnd = Math.random) {
  if (n <= 1) { memo.last = 0; return 0; }
  let i = Math.min(n - 1, Math.floor(rnd() * n));
  if (i === memo.last) i = (i + 1 + Math.min(n - 2, Math.floor(rnd() * (n - 1)))) % n;   // another one, still at random
  memo.last = i;
  return i;
}
let hitBus = null;
function hitOut(ac) {
  if (hitBus && hitBus.context === ac) return hitBus;
  // a safety limiter (the page's): it only acts above -3 dB, so several tokens hit by one area don't clip
  const lim = ac.createDynamicsCompressor();
  lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
  lim.connect(ac.destination);
  hitBus = lim;
  return lim;
}
export function playSlashHit({ crit = false } = {}) {
  const ac = getAudio();
  if (!ac) return;
  const vol = interfaceVol();
  if (vol <= 0) return;
  const v = HIT_SET[pickVariant(HIT_SET.length)];
  const jit = r => 1 + (Math.random() * 2 - 1) * r;
  const P = (crit ? 0.86 : 1) * jit(0.03), D = crit ? 1.3 : 1, G = (crit ? 1.08 : 1) * jit(0.05) * HIT_GAIN;
  const now = ac.currentTime + 0.005;
  const master = ac.createGain();
  master.gain.value = vol;
  master.connect(hitOut(ac));
  const env = (g, peak, dur) => { g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(peak * G, now + 0.003); g.gain.exponentialRampToValueAtTime(0.001, now + dur); };
  const b = v.body, bd = b.dur * D;
  for (const [ratio, peak] of [[1, b.gain], [2, b.gain * 0.3]]) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(b.f0 * P * ratio, now);
    o.frequency.exponentialRampToValueAtTime(b.f1 * P * ratio, now + bd * 0.8);
    env(g, peak, bd);
    o.connect(g); g.connect(master); o.start(now); o.stop(now + bd + 0.02);
  }
  const nz = v.noise, nd = nz.dur * D, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = makeNoiseBuf(ac, nd, 2);
  f.type = "bandpass"; f.Q.value = nz.q;
  f.frequency.setValueAtTime(nz.f0 * P, now);
  f.frequency.exponentialRampToValueAtTime(nz.f1 * P, now + nd * 0.9);
  g.gain.setValueAtTime(nz.gain * G, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + nd);
  s.connect(f); f.connect(g); g.connect(master); s.start(now);
  const c = v.click, cs = ac.createBufferSource(), cf = ac.createBiquadFilter(), cg = ac.createGain();
  cs.buffer = makeNoiseBuf(ac, c.dur, 3);
  cf.type = "highpass"; cf.frequency.value = c.hp;
  cg.gain.setValueAtTime(c.gain * G, now);
  cg.gain.exponentialRampToValueAtTime(0.001, now + c.dur);
  cs.connect(cf); cf.connect(cg); cg.connect(master); cs.start(now);
  if (crit) playStoneCrash(false);
}

/** Organic non-gamey heal: soft warm breathy air swell + damped wooden harp fifth. */
export function playHealSwell() {
  const ac = getAudio();
  if (!ac) return;
  const vol = interfaceVol();
  if (vol <= 0) return;
  const now = ac.currentTime;
  const master = ac.createGain();
  master.gain.value = vol;
  master.connect(ac.destination);

  const air = ac.createBufferSource();
  air.buffer = makeNoiseBuf(ac, 0.45, 0.8);
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass"; bp.frequency.setValueAtTime(520, now); bp.frequency.linearRampToValueAtTime(780, now + 0.25); bp.Q.value = 1.4;
  const ag = ac.createGain();
  ag.gain.setValueAtTime(0.001, now);
  ag.gain.linearRampToValueAtTime(0.14, now + 0.14);
  ag.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
  air.connect(bp); bp.connect(ag); ag.connect(master);
  air.start(now);

  [293.66, 440].forEach((freq, idx) => {
    const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(freq, now + idx * 0.06);
    lp.type = "lowpass"; lp.frequency.setValueAtTime(900, now + idx * 0.06); lp.frequency.exponentialRampToValueAtTime(280, now + 0.5);
    g.gain.setValueAtTime(0.001, now + idx * 0.06);
    g.gain.linearRampToValueAtTime(0.075 / (idx + 1), now + idx * 0.06 + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    o.connect(lp); lp.connect(g); g.connect(master);
    o.start(now + idx * 0.06); o.stop(now + 0.55);
  });
}

/* ------------------------------------------------------------------ Canvas impact animations (PIXI 7/8 on canvas.interface, Z.ACTIVE) */
const hexNum = c => (typeof c === "number" ? c : parseInt(String(c ?? "#e0968f").replace("#", ""), 16) || 0xe0968f);

function hostLayer() {
  const host = globalThis.canvas?.interface ?? globalThis.canvas?.stage;
  if (!host || !globalThis.PIXI) return null;
  host.sortableChildren = true;
  return host;
}

/* v0.0.613 (checklist hit-slam-float: after a collision the picture stayed on its old square, a little off, until the token moved again):
 * a jolt never keeps the mesh's position from its start. The token is often still sliding to its new square when the slam plays, so a
 * position saved at the start is the old square. The jolt is an offset from the token's own position, read every frame (the mesh follows
 * the token as it moves), and at the end Foundry puts the mesh back itself (its position refresh). */
/** Pure: the mesh's position for a jolt of (ox, oy) on a token now at (tx, ty), the mesh `rel` away from the token at the start. */
export function joltAt(tx, ty, rel, ox = 0, oy = 0) { return { x: tx + rel.x + ox, y: ty + rel.y + oy }; }
function meshRel(token) {
  const m = token?.mesh;
  return { x: (m?.x ?? 0) - (token?.x ?? 0), y: (m?.y ?? 0) - (token?.y ?? 0) };
}
/** The jolt is over: let Foundry place the mesh where the token is (its refresh), or place it ourselves on an old canvas. */
function settleMesh(token, rel) {
  const m = token?.mesh;
  if (!m || m.destroyed) return;
  const p = joltAt(token.x ?? 0, token.y ?? 0, rel);
  m.position.set(p.x, p.y);
  try { token.renderFlags?.set?.({ refreshPosition: true, refreshMesh: true }); } catch (e) { /* an old canvas */ }
}
export const _test = { meshRel, settleMesh };

function runTicker(fn) {
  const tk = globalThis.canvas?.app?.ticker;
  if (!tk) return;
  const t0 = performance.now();
  const step = () => {
    try {
      if (fn(performance.now() - t0) === false) tk.remove(step);
    } catch (e) { tk.remove(step); }
  };
  tk.add(step);
}

function microShake(amp = 4, ms = 120) {
  const stage = globalThis.canvas?.stage;
  if (!stage || !motionOn()) return;
  const x0 = stage.pivot.x, y0 = stage.pivot.y;
  runTicker(el => {
    if (el >= ms) { stage.pivot.set(x0, y0); return false; }
    const k = 1 - el / ms;
    stage.pivot.set(x0 + (Math.random() - 0.5) * amp * 2 * k, y0 + (Math.random() - 0.5) * amp * 2 * k);
    return true;
  });
}

function spawnDustBurst(x, y, nx, ny, gs = 100) {
  const host = hostLayer();
  if (!host || !motionOn()) return;
  const g = new PIXI.Graphics();
  g.eventMode = "none";
  addOnTop(g, Z.FLOAT);   // v0.0.613 (B2)
  const parts = Array.from({ length: 10 }, (_, i) => {
    const ang = Math.atan2(ny, nx) + (Math.random() - 0.5) * 1.9;
    const spd = (0.45 + Math.random() * 1.05) * gs;
    return { x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: i < 4 ? gs * 0.08 : gs * 0.032, chip: i >= 4, life: i < 4 ? 420 : 300 };
  });
  let last = 0;
  runTicker(el => {
    if (g.destroyed) return false;
    const dt = Math.min(0.05, Math.max(0.001, (el - last) / 1000));
    last = el;
    g.clear();
    let alive = false;
    if (el < 220) {
      const u = el / 220;
      g.lineStyle(2.5 * (1 - u), 0xefe6d5, 0.85 * (1 - u)).drawCircle(x, y, 4 + gs * 0.34 * u);
      alive = true;
    }
    for (const p of parts) {
      if (el >= p.life) continue;
      alive = true;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9;
      const u = el / p.life;
      g.lineStyle(0).beginFill(p.chip ? 0xd6c8b0 : 0xb8a890, (1 - u) * (p.chip ? 0.92 : 0.44)).drawCircle(p.x, p.y, p.r * (p.chip ? 1 - u * 0.35 : 0.8 + u * 0.8)).endFill();
    }
    if (!alive) { g.parent?.removeChild(g); g.destroy(); return false; }
    return true;
  });
}

/** Brief directional hit slash + 5px recoil jolt + 180ms rim flash on a struck token. */
export function playHitSlash(token, { color = 0xe0968f, crit = false } = {}) {
  if (!token || token.destroyed || !motionOn()) return;
  const host = hostLayer();
  if (!host) return;
  const c = token.center ?? { x: token.x + (token.w ?? 100) / 2, y: token.y + (token.h ?? 100) / 2 };
  const rad = Math.min(token.w ?? 100, token.h ?? 100) * 0.44;
  const col = hexNum(color);
  const g = new PIXI.Graphics();
  g.eventMode = "none";
  addOnTop(g, Z.FLOAT);   // v0.0.613 (B2)
  const mesh = token.mesh, rel = meshRel(token);
  let settled = false;
  runTicker(el => {
    if (g.destroyed) return false;
    const dur = crit ? 280 : 220;
    if (el >= dur) {
      if (!settled) settleMesh(token, rel);
      g.parent?.removeChild(g); g.destroy();
      return false;
    }
    const u = el / dur;
    if (mesh && !mesh.destroyed && el < 160) {
      const ju = el / 160, p = joltAt(token.x ?? 0, token.y ?? 0, rel, Math.sin(ju * Math.PI * 2) * (crit ? 7 : 5) * (1 - ju), 0);
      mesh.position.set(p.x, p.y);
    } else if (mesh && !mesh.destroyed && !settled) { settled = true; settleMesh(token, rel); }
    g.clear();
    const alpha = Math.sin(u * Math.PI);
    const len = rad * (crit ? 1.05 : 0.8) * Math.min(1, u * 2.4);
    g.lineStyle(crit ? 4.5 : 3, col, alpha * 0.95).moveTo(c.x - len * 0.7, c.y - len * 0.7).lineTo(c.x + len * 0.7, c.y + len * 0.7);
    if (el < 180) {
      const fk = 1 - el / 180;
      g.lineStyle(3, col, 0.8 * fk).drawCircle(c.x, c.y, rad + (1 - fk) * 10);
    }
    return true;
  });
}

/** Codex-style wall collision slam: wall overshoot + recoil bounce + dust/chips + micro-shake + stone crash. */
export function playWallSlam(token, { dx = 1, dy = 0, heavy = true } = {}) {
  playStoneCrash(heavy);
  if (!token || token.destroyed || !motionOn()) return;
  const gs = globalThis.canvas?.grid?.size ?? 100;
  const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const c = token.center ?? { x: token.x + (token.w ?? gs) / 2, y: token.y + (token.h ?? gs) / 2 };
  spawnDustBurst(c.x + ux * (token.w ?? gs) * 0.46, c.y + uy * (token.h ?? gs) * 0.46, -ux, -uy, gs);
  microShake(heavy ? 4.5 : 3, heavy ? 130 : 100);
  const mesh = token.mesh;
  if (!mesh || mesh.destroyed) return;
  const rel = meshRel(token), sx0 = mesh.scale.x, sy0 = mesh.scale.y;
  const push = gs * 0.16;
  runTicker(el => {
    if (mesh.destroyed) return false;
    if (el >= 220) { mesh.scale.set(sx0, sy0); settleMesh(token, rel); return false; }
    const u = el / 220;
    const bounce = Math.sin(u * Math.PI) * (1 - u);
    const p = joltAt(token.x ?? 0, token.y ?? 0, rel, ux * push * bounce, uy * push * bounce);
    mesh.position.set(p.x, p.y);
    const sq = el < 70 ? Math.sin((el / 70) * Math.PI) * 0.16 : 0;
    mesh.scale.set(sx0 * (1 - Math.abs(ux) * sq + Math.abs(uy) * sq * 0.7), sy0 * (1 - Math.abs(uy) * sq + Math.abs(ux) * sq * 0.7));
    return true;
  });
}

/** Codex-style creature-to-creature collision slam: jolt both tokens + dust + lighter impact crunch. */
export function playCreatureSlam(mover, hitToken, { dx = 1, dy = 0 } = {}) {
  playWallSlam(mover, { dx, dy, heavy: false });
  if (!hitToken || hitToken.destroyed || !motionOn()) return;
  const gs = globalThis.canvas?.grid?.size ?? 100;
  const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const mesh = hitToken.mesh;
  if (!mesh || mesh.destroyed) return;
  const rel = meshRel(hitToken);
  runTicker(el => {
    if (mesh.destroyed) return false;
    if (el >= 180) { settleMesh(hitToken, rel); return false; }
    const u = el / 180;
    const jolt = Math.sin(u * Math.PI) * (1 - u) * gs * 0.12;
    const p = joltAt(hitToken.x ?? 0, hitToken.y ?? 0, rel, ux * jolt, uy * jolt);
    mesh.position.set(p.x, p.y);
    return true;
  });
}

const tokById = id => (id ? globalThis.canvas?.tokens?.get?.(id) ?? null : null);

/** Play locally and broadcast a collision slam to all connected clients on the scene. */
export function emitImpact({ kind = "wall", tokenId = "", otherId = "", dx = 1, dy = 0 } = {}) {
  const sceneId = globalThis.canvas?.scene?.id ?? "";
  runLocalImpact({ kind, tokenId, otherId, dx, dy, sceneId });
  try { globalThis.game?.socket?.emit?.(SOCKET, { type: "impactFx", kind, tokenId, otherId, dx, dy, sceneId }); }
  catch (e) { /* offline */ }
}

function runLocalImpact(d) {
  if (d.sceneId && globalThis.canvas?.scene?.id && d.sceneId !== globalThis.canvas.scene.id) return;
  const t1 = tokById(d.tokenId), t2 = tokById(d.otherId);
  if (d.kind === "creature") playCreatureSlam(t1, t2, { dx: d.dx, dy: d.dy });
  else playWallSlam(t1, { dx: d.dx, dy: d.dy, heavy: true });
}

export function onImpactSocket(data) {
  if (data?.type === "impactFx") runLocalImpact(data);
}

export function registerImpactFx() {
  try {
    game.settings.register(F, "combatSfx", {
      name: "Combat hit & collision sounds",
      hint: "Procedural slash, healing swell, and stone wall collision sounds (follows Foundry's interface volume).",
      scope: "client", config: true, type: Boolean, default: true
    });
  } catch (e) { /* already registered */ }
}
