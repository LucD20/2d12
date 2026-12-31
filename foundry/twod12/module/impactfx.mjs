// v0.0.604: Codex-style procedural collision & hit feel (zero external audio/video assets).
//   - Wall Slam: fast lunge -> wall overshoot + squash/recoil bounce + directional dust & stone chips + 120ms micro-shake + layered stone crash.
//   - Creature Slam: jolt + recoil on both colliding tokens + dust puff + lighter impact crunch.
//   - Hit Slash: brief directional slash + 5px token recoil jolt + 180ms rim flash + single crisp slash/cut sound for all damage.
//   - Heal Swell: organic warm breathy air swell + damped wooden harp fifth.
// Respects Foundry's core.globalInterfaceVolume, client setting "combatSfx", and mapmark.mjs motionOn().
import { motionOn, Z, addOnTop } from "./mapmark.mjs";
import { classicOn, strikeFrame, strikeTextures, strikeWidth, STRIKE } from "./classicfx.mjs";

const F = "twod12";
const SOCKET = "system.twod12";
export const sfxOn = () => {
  try { return globalThis.game?.settings?.get?.(F, "combatSfx") !== false; }
  catch (e) { return true; }
};

/** v0.0.718 (E2 Option A): heavy forced-movement / impact sounds removed; visual animations remain untouched. */
export function playStoneCrash() {}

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

/** v0.0.718 (E2 Option A): weapon hit sound removed (damage uses rollaudio.mjs crisp tally ticks); visual slash & recoil remain. */
export function playSlashHit() {}

/** v0.0.718 (E2 Option A): heal sound removed; visual heal swirl remains. */
export function playHealSwell() {}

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
export const _test = { meshRel, settleMesh, microShake, activeMeshFx: null };

function runTicker(fn) {
  const tk = globalThis.canvas?.app?.ticker;
  if (!tk) return () => {};
  const t0 = performance.now();
  let stopped = false;
  const stop = () => { if (stopped) return; stopped = true; try { tk.remove(step); } catch (e) { /* gone */ } };
  const step = () => {
    if (stopped) return;
    try {
      if (fn(performance.now() - t0) === false) stop();
    } catch (e) { stop(); }
  };
  tk.add(step);
  return stop;
}

let activeShake = null;
function microShake(amp = 4, ms = 120) {
  const stage = globalThis.canvas?.stage;
  if (!stage || stage.destroyed || !motionOn()) return;
  const now = performance.now();
  if (activeShake) {
    activeShake.amp = Math.max(activeShake.amp, amp);
    activeShake.endAt = Math.max(activeShake.endAt, now + ms);
    activeShake.ms = Math.max(activeShake.ms, ms);
    return;
  }
  const s = { stage, amp, ms, endAt: now + ms, lastDx: 0, lastDy: 0, stop: null };
  activeShake = s;
  s.stop = runTicker(() => {
    if (!s.stage || s.stage.destroyed) { activeShake = null; return false; }
    const rem = s.endAt - performance.now();
    const baseX = s.stage.pivot.x - s.lastDx, baseY = s.stage.pivot.y - s.lastDy;
    if (rem <= 0) {
      s.stage.pivot.set(baseX, baseY);
      s.lastDx = 0; s.lastDy = 0;
      if (activeShake === s) activeShake = null;
      return false;
    }
    const k = Math.min(1, rem / s.ms);
    const dx = (Math.random() - 0.5) * s.amp * 2 * k;
    const dy = (Math.random() - 0.5) * s.amp * 2 * k;
    s.stage.pivot.set(baseX + dx, baseY + dy);
    s.lastDx = dx; s.lastDy = dy;
    return true;
  });
}

const activeMeshFx = new Map();
_test.activeMeshFx = activeMeshFx;
function claimMeshFx(token) {
  const id = token?.id;
  const prev = id ? activeMeshFx.get(id) : null;
  if (prev) prev.restore();
  const mesh = token?.mesh;
  const rel = meshRel(token);
  const sx0 = mesh?.scale?.x ?? 1, sy0 = mesh?.scale?.y ?? 1;
  let done = false;
  const entry = {
    rel, sx0, sy0, stop: null,
    restore() {
      if (done) return;
      done = true;
      entry.stop?.();
      if (id && activeMeshFx.get(id) === entry) activeMeshFx.delete(id);
      if (mesh && !mesh.destroyed) {
        try { mesh.scale?.set?.(sx0, sy0); } catch (e) { /* gone */ }
      }
      settleMesh(token, rel);
    }
  };
  if (id) activeMeshFx.set(id, entry);
  return entry;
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
    const damp = Math.pow(0.9, dt * 60);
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
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= damp; p.vy *= damp;
      const u = el / p.life;
      g.lineStyle(0).beginFill(p.chip ? 0xd6c8b0 : 0xb8a890, (1 - u) * (p.chip ? 0.92 : 0.44)).drawCircle(p.x, p.y, p.r * (p.chip ? 1 - u * 0.35 : 0.8 + u * 0.8)).endFill();
    }
    if (!alive) { g.parent?.removeChild(g); g.destroy(); return false; }
    return true;
  });
}

/** Brief directional hit slash + 5px recoil jolt + 180ms rim flash on a struck token. */
/** v0.0.934 (Lucas: "B"): Classic's hit: 7 held pictures of a painted cut, and the token at a held place in each. */
function paintedStrike(token, { crit = false, pool = "body" } = {}) {
  const gs = canvas.grid?.size ?? 100, size = Math.min(token.w ?? gs, token.h ?? gs), texs = strikeTextures(crit ? "crit" : pool, size / gs);
  const s = new PIXI.Sprite(texs[0]), w = strikeWidth(size, crit), mesh = token.mesh, fx = claimMeshFx(token);
  s.anchor.set(0.5, 0.5); s.eventMode = "none"; s.width = s.height = w;
  addOnTop(s, Z.FLOAT);
  let joltOn = true;
  fx.stop = () => { joltOn = false; };   // the next hit takes the token over; this one's pictures still play out
  runTicker(el => {
    const i = strikeFrame(el, crit);
    if (i < 0 || s.destroyed || token.destroyed) { if (joltOn) fx.restore(); if (!s.destroyed) { s.parent?.removeChild(s); s.destroy(); } return false; }
    if (joltOn && mesh && !mesh.destroyed) { const p = joltAt(token.x ?? 0, token.y ?? 0, fx.rel, STRIKE.jolt[i] * (crit ? 1.4 : 1), 0); mesh.position.set(p.x, p.y); }
    if (s.texture !== texs[i]) { s.texture = texs[i]; s.width = s.height = w; }
    const c = token.center ?? { x: (token.x ?? 0) + size / 2, y: (token.y ?? 0) + size / 2 };
    s.position.set(Math.round(c.x), Math.round(c.y));
    return true;
  });
}
export function playHitSlash(token, { color = 0xe0968f, crit = false, pool = "body" } = {}) {
  if (!token || token.destroyed || !motionOn()) return;
  const host = hostLayer();
  if (!host) return;
  if (classicOn()) return paintedStrike(token, { crit, pool });
  const rad = Math.min(token.w ?? 100, token.h ?? 100) * 0.44;
  const col = hexNum(color);
  const g = new PIXI.Graphics();
  g.eventMode = "none";
  addOnTop(g, Z.FLOAT);   // v0.0.613 (B2)
  const mesh = token.mesh;
  const fx = claimMeshFx(token);
  // v0.0.866 (Lucas, 2026-12-19: "The slash on the token after dealing damage doesn't disappear"): the jolt's end (fx.restore) stopped this
  // ticker too, at 160 ms, so the slash was never removed. Giving the mesh back (here or to the next effect) now only ends the jolt.
  let settled = false, joltOn = true;
  fx.stop = () => { joltOn = false; };
  runTicker(el => {
    if (g.destroyed || token.destroyed) { fx.restore(); if (!g.destroyed) { g.parent?.removeChild(g); g.destroy(); } return false; }
    const dur = crit ? 280 : 220;
    if (el >= dur) {
      if (!settled) { settled = true; fx.restore(); }
      g.parent?.removeChild(g); g.destroy();
      return false;
    }
    const u = el / dur;
    if (joltOn && mesh && !mesh.destroyed && el < 160) {
      const ju = el / 160, p = joltAt(token.x ?? 0, token.y ?? 0, fx.rel, Math.sin(ju * Math.PI * 2) * (crit ? 7 : 5) * (1 - ju), 0);
      mesh.position.set(p.x, p.y);
    } else if (joltOn && mesh && !mesh.destroyed && !settled) { settled = true; fx.restore(); }
    const c = token.center ?? { x: (token.x ?? 0) + (token.w ?? 100) / 2, y: (token.y ?? 0) + (token.h ?? 100) / 2 };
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
  const fx = claimMeshFx(token);
  const push = gs * 0.16;
  fx.stop = runTicker(el => {
    if (mesh.destroyed || token.destroyed) { fx.restore(); return false; }
    if (el >= 220) { fx.restore(); return false; }
    const u = el / 220;
    const bounce = Math.sin(u * Math.PI) * (1 - u);
    const p = joltAt(token.x ?? 0, token.y ?? 0, fx.rel, ux * push * bounce, uy * push * bounce);
    mesh.position.set(p.x, p.y);
    const sq = el < 70 ? Math.sin((el / 70) * Math.PI) * 0.16 : 0;
    mesh.scale.set(fx.sx0 * (1 - Math.abs(ux) * sq + Math.abs(uy) * sq * 0.7), fx.sy0 * (1 - Math.abs(uy) * sq + Math.abs(ux) * sq * 0.7));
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
  const fx = claimMeshFx(hitToken);
  fx.stop = runTicker(el => {
    if (mesh.destroyed || hitToken.destroyed) { fx.restore(); return false; }
    if (el >= 180) { fx.restore(); return false; }
    const u = el / 180;
    const jolt = Math.sin(u * Math.PI) * (1 - u) * gs * 0.12;
    const p = joltAt(hitToken.x ?? 0, hitToken.y ?? 0, fx.rel, ux * jolt, uy * jolt);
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
      name: "Hit and collision sounds",
      hint: "At Foundry's Interface volume. Off also silences the roll sounds and the chime.",
      scope: "client", config: true, type: Boolean, default: true
    });
  } catch (e) { /* already registered */ }
}
