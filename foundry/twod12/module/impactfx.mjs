// v0.0.604: Codex-style procedural collision & hit feel (zero external audio/video assets).
//   - Wall Slam: fast lunge -> wall overshoot + squash/recoil bounce + directional dust & stone chips + 120ms micro-shake + layered stone crash.
//   - Creature Slam: jolt + recoil on both colliding tokens + dust puff + lighter impact crunch.
//   - Hit Slash: brief directional slash + 5px token recoil jolt + 180ms rim flash + single crisp slash/cut sound for all damage.
//   - Heal Swell: organic warm breathy air swell + damped wooden harp fifth.
// Respects Foundry's core.globalInterfaceVolume, client setting "combatSfx", and mapmark.mjs motionOn().
import { motionOn, Z } from "./mapmark.mjs";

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

/** Single crisp Codex-style slash/cut sound for all damage hits (slightly punchier on Crit). */
export function playSlashHit({ crit = false } = {}) {
  const ac = getAudio();
  if (!ac) return;
  const vol = interfaceVol();
  if (vol <= 0) return;
  const now = ac.currentTime;
  const master = ac.createGain();
  master.gain.value = vol;
  master.connect(ac.destination);

  const n = ac.createBufferSource();
  n.buffer = makeNoiseBuf(ac, crit ? 0.12 : 0.085, 2.3);
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(crit ? 2800 : 2400, now);
  bp.frequency.exponentialRampToValueAtTime(580, now + (crit ? 0.11 : 0.08));
  bp.Q.value = 1.25;
  const g = ac.createGain();
  g.gain.setValueAtTime(crit ? 0.36 : 0.26, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + (crit ? 0.12 : 0.085));
  n.connect(bp); bp.connect(g); g.connect(master);
  n.start(now);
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
  g.zIndex = Z.ACTIVE;
  g.eventMode = "none";
  host.addChild(g);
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
  g.zIndex = Z.ACTIVE;
  g.eventMode = "none";
  host.addChild(g);
  const mesh = token.mesh;
  const bx = mesh?.x ?? 0;
  runTicker(el => {
    if (g.destroyed) return false;
    const dur = crit ? 280 : 220;
    if (el >= dur) {
      if (mesh && !mesh.destroyed) mesh.x = bx;
      g.parent?.removeChild(g); g.destroy();
      return false;
    }
    const u = el / dur;
    if (mesh && !mesh.destroyed && el < 160) {
      const ju = el / 160;
      mesh.x = bx + Math.sin(ju * Math.PI * 2) * (crit ? 7 : 5) * (1 - ju);
    } else if (mesh && !mesh.destroyed) mesh.x = bx;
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
  const bx = mesh.x, by = mesh.y, sx0 = mesh.scale.x, sy0 = mesh.scale.y;
  const push = gs * 0.16;
  runTicker(el => {
    if (mesh.destroyed) return false;
    if (el >= 220) { mesh.position.set(bx, by); mesh.scale.set(sx0, sy0); return false; }
    const u = el / 220;
    const bounce = Math.sin(u * Math.PI) * (1 - u);
    mesh.position.set(bx + ux * push * bounce, by + uy * push * bounce);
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
  const bx = mesh.x, by = mesh.y;
  runTicker(el => {
    if (mesh.destroyed) return false;
    if (el >= 180) { mesh.position.set(bx, by); return false; }
    const u = el / 180;
    const jolt = Math.sin(u * Math.PI) * (1 - u) * gs * 0.12;
    mesh.position.set(bx + ux * jolt, by + uy * jolt);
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
